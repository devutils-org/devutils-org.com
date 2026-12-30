// Shared frame for the journey figures of the Library pages (hardware, infra, embedded…):
// one isometric figure per phase of a page's journey. Each phase script
// (scripts/figures/<page>/<file>.mjs) draws its figure with the anatomy kit (./kit, MIT)
// and calls J.write(); this module turns it into:
//   public/library/<page>/figures/<file>.<lang>.json   svg + steps + name tags, fetched when the phase scrolls near
//   public/library/<page>/figures/<file>.hooks.js      the phase's own animations (phaseShow / phaseFrame)
//   public/library/<page>/figures/kit.js               the kit, imported by the hooks
//   src/<src>/figures.json                             phase → file and size, read by the page's render.ts
// The browser side is src/figures/figures.ts; src/figures/insert.ts puts the slots in the page.
//
// Run: node scripts/figures/build.mjs [page]   (every phase of every page, or of one page, both languages)
import { readFileSync, writeFileSync, mkdirSync, copyFileSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const REPO = join(HERE, "../..");
export const k = await import(join(HERE, "kit/iso-kit.mjs"));
// page → its source folder (data and manifest) and its URL folder
export const PAGES = { hardware: "hardware", infra: "infra", embedded: "embedded", cpu: "cpu", ram: "ram", ssd: "ssd", nic: "nic", gpu: "gpu", motherboard: "motherboard", display: "display", psu: "psu", wifi: "wifi", keyboard: "keyboard", npu: "npu", audio: "audio", mouse: "mouse", hdd: "hdd", cooling: "cooling", tpm: "tpm", camera: "camera", usb: "usb", battery: "battery", touch: "touch", gps: "gps", uno: "uno", nucleo: "nucleo", basys: "basys" };
// page → its URL folder under /library/, when it differs
const URLS = { cpu: "hardware/cpu", ram: "hardware/ram", ssd: "hardware/ssd", nic: "hardware/nic", gpu: "hardware/gpu", motherboard: "hardware/motherboard", display: "hardware/display", psu: "hardware/psu", wifi: "hardware/wifi", keyboard: "hardware/keyboard", npu: "hardware/npu", audio: "hardware/audio", mouse: "hardware/mouse", hdd: "hardware/hdd", cooling: "hardware/cooling", tpm: "hardware/tpm", camera: "hardware/camera", usb: "hardware/usb", battery: "hardware/battery", touch: "hardware/touch", gps: "hardware/gps", uno: "boards/arduino-uno", nucleo: "boards/nucleo-f401re", basys: "boards/basys-3" };

const langArg = process.argv.indexOf("--lang");
export const LANG = langArg > 0 ? process.argv[langArg + 1] : "fr";

export async function journey({ page = "hardware", phase, fit, azimuth = 45, elevation = 30, width = 760, height = 560, pad = 26 }) {
  const src = PAGES[page];
  if (!src) throw new Error(`unknown page ${page}`);
  const OUT = join(REPO, `public/library/${URLS[page] ?? page}/figures`);
  const MANIFEST = join(REPO, `src/${src}/figures.json`);
  const DATA = JSON.parse(readFileSync(join(REPO, `src/${src}/data.${LANG}.json`), "utf8"));
  // a doc page names its cards, a lens page labels its nodes
  const NAMES = Object.fromEntries([...(DATA.cards ?? []).map((c) => [c.id, c.name]), ...(DATA.nodes ?? []).map((n) => [n.id, n.label])]);
  if (!DATA.journey) throw new Error(`src/${src}/data.${LANG}.json has no journey`);
  const P = k.fitProjection(fit, width, height, { pad, azimuth, elevation });
  const at = (p) => k.iso(p, P);
  const S = (paths, style) => k.solidSvg(paths, style);
  const L = (d, style) => k.lineSvg(d, style);
  const D = (points, style) => k.dotsSvg(points, style);
  const poly = (pts, closed = false) => k.pathOf(pts.map(at), closed);
  const depth = (x, y, z = 0) => k.depthOf([x, y, z], P);
  const card = (ids, inner, extra = "") => `<g class="hwf-card" data-card="${ids}"${extra}>${inner}</g>`;
  const planeOf = (y) => k.sideMatrix([0, y], 0, P, "left");
  const flat = (x0, z0, x1, z1, r, steps = 6) =>
    k.pathOf(k.roundedPlan({ x: x0, y: z0, w: x1 - x0, d: z1 - z0, r }, steps).map(([u, z]) => [u, -z]), true);
  const centre = (p, z) => [p.x + p.w / 2, p.y + p.d / 2, z];
  const stepText = DATA.journey.steps.filter((s) => s.phase === phase);

  function write({ file, fig, title, body, paths, readouts, anchors, label, caption, holds = {}, extraLive = "", extraCss = "", en }) {
    if (LANG === "en") {
      if (!en) throw new Error(`${file}: missing the "en" words`);
      ({ title, label, caption, readouts } = { title, label, caption, readouts, ...en });
    }
    for (const s of stepText) {
      if (!paths[s.id]) throw new Error(`missing path for ${s.id}`);
      if (!readouts[s.id]) console.warn(`warning: no readout for ${s.id} (${LANG})`);
      for (const id of s.cards) if (!anchors[id]) console.warn(`warning: no anchor for card "${id}" (step ${s.id})`);
    }
    const tags = Object.entries(anchors).map(([id, p]) => ({ id, name: NAMES[id] || id, at: at(p).map((v) => +v.toFixed(1)) }));
    const svg = k.figureSvg({
      width,
      height,
      label,
      body: [
        ...body,
        `<g data-part="pulse" style="opacity:0"><circle class="hwf-glow" r="7"/><circle class="hwf-dot" r="1.9"/></g>`,
        `<g class="hwf-tags" aria-hidden="true">${tags
          .map((t) => `<g class="hwf-tag" data-tag="${t.id}"><path class="hwf-tag-stem"/><circle class="hwf-tag-pin" r="1.3" cx="${t.at[0]}" cy="${t.at[1]}"/><rect class="hwf-tag-box" rx="3"/><text class="hwf-tag-text" font-size="9.5">${t.name}</text></g>`)
          .join("")}</g>`,
      ],
    });
    const steps = stepText.map((s) => ({
      id: s.id,
      n: DATA.journey.steps.indexOf(s) + 1,
      cards: s.cards,
      read: readouts[s.id] || "",
      hold: holds[s.id] ?? 0.9,
      path: paths[s.id].map((p) => [...at(p).map((v) => +v.toFixed(1)), p[3] === "hide" ? 0 : 1]),
    }));
    mkdirSync(OUT, { recursive: true });
    writeFileSync(join(OUT, `${file}.${LANG}.json`), JSON.stringify({ phase, fig, title, caption, svg, css: extraCss.replace(/<\/?style>/g, ""), P, steps, tags }));
    // the hooks: the phase's live code, with every kit function in scope
    const names = Object.keys(k).filter((n) => typeof k[n] === "function");
    writeFileSync(
      join(OUT, `${file}.hooks.js`),
      `// generated by scripts/hardware-figures (${file}.mjs): the phase's own animations\nimport * as K from "./kit.js";\nexport default function hooks(svg, stage, P, STEPS) {\nconst { ${names.join(", ")} } = K;\n${extraLive}\nreturn { phaseShow: typeof phaseShow === "function" ? phaseShow : null, phaseFrame: typeof phaseFrame === "function" ? phaseFrame : null };\n}\n`,
    );
    copyFileSync(join(HERE, "kit/iso-kit.mjs"), join(OUT, "kit.js"));
    const manifest = existsSync(MANIFEST) ? JSON.parse(readFileSync(MANIFEST, "utf8")) : {};
    manifest[phase] = { file, width, height };
    writeFileSync(MANIFEST, JSON.stringify(manifest, null, 2) + "\n");
    console.log(`wrote ${file}.${LANG}.json`);
  }

  return { k, P, DATA, NAMES, at, S, L, D, poly, depth, card, planeOf, flat, centre, stepText, write, width, height, theme: "dark", lang: LANG };
}
