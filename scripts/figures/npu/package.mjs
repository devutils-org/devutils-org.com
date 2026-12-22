// Phase « Dans le boîtier » (n05–n08) of the AI accelerator page, drawn with the anatomy skill, framed by
// ../journey.mjs. The package without its cold plate, sawn along a line that crosses two memory stacks and
// the compute chip. On the cut, from bottom to top: board balls, layered substrate, solder bumps, thin
// interposer with its vertical conductors, microbumps, then the silicon. In front of the cut, the substrate
// goes on, with the bare bumps where the interposer was removed. Heights are stretched, up to ≈ 20 times.
import { journey } from "../journey.mjs";
import { kitOf, range, spread, CSS } from "./parts/lib.mjs";

// x runs to the front right (the cut faces +x), y to the front left
const W = 330; // width of the package, along y
const CUT = 150, FRONT = 208; // the sawn silicon, the sawn substrate
const Z = { ball: -15, sub: 0, subT: 24, inter: 34, interT: 44, chip: 52, top: 112 };
const DIE = [109, 221], HB = [[31, 85], [245, 299]]; // spans along y
const BACK = [14, 74], CUTROW = [84, CUT]; // the two rows of stacks, along x
const IY = [26, 304], IX = [8, CUT];
const J = await journey({
  page: "npu", phase: "package",
  fit: [[-4, -4, Z.ball], [FRONT, -4, Z.ball], [-4, W + 4, Z.ball], [FRONT, W + 4, Z.ball], [0, 0, Z.top], [0, W, Z.top], [CUT, DIE[0], Z.top]],
  azimuth: 34, elevation: 31, height: 560, pad: 10,
});
const { k, P, at, L, poly, card } = J;
const K = kitOf(J);
const { mat, box, onX, onY, onZ, fill, seg, ring, dots, paint, item } = K;

// ---------- balls and substrate ----------
const balls = () => {
  const out = [];
  const b = (x, y) => { const [cx, cy] = at([x, y, (Z.ball + Z.sub) / 2]); const r = 7.4 * P.scale; return `<circle class="np-ball" cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${r.toFixed(2)}"/><circle class="np-shine" cx="${(cx - r * 0.3).toFixed(1)}" cy="${(cy - r * 0.34).toFixed(1)}" r="${(r * 0.3).toFixed(2)}"/>`; };
  for (const x of spread(11, 8, FRONT - 26)) out.push(b(x, W - 8));
  for (const y of spread(17, 8, W - 8)) out.push(b(FRONT - 8, y));
  return card("package-substrate", out.join(""));
};
const LAY = [3, 6, 9, 15, 18, 21]; // copper layers in the build-up, above and below the core
const substrate = () => {
  const out = [`<path class="iso-halo" d="${k.haloOf({ x: 0, y: 0, w: FRONT, d: W, r: 3 }, Z.ball - 4, 8, P)}"/>`];
  out.push(balls());
  const face = [fill("core", onX(FRONT, 0, W, 9.6, 14.4))];
  for (const z of LAY) face.push(fill("copper", onX(FRONT, 0, W, z - 0.7, z + 0.7)));
  // gaps in the planes, and the stacked vias that carry current up
  const vias = spread(24, 12, W - 12);
  for (const [i, y] of vias.entries()) { face.push(fill("core", onX(FRONT, y + 4, y + 7, LAY[i % 2 ? 1 : 4] - 0.8, LAY[i % 2 ? 1 : 4] + 0.8)), fill("copper", onX(FRONT, y - 1.3, y + 1.3, 1, 23))); }
  out.push(card("package-substrate", box(0, 0, Z.sub, FRONT, W, Z.subT, { m: "sub", tone: "hi", crease: "mid", r: 0, inner: face.join("") + L(LAY.map((z) => seg([0, W, z], [FRONT, W, z])).join(""), { tone: "lo" }) })));
  return out.join("");
};
// ---------- on the substrate in front of the cut: bare bumps, capacitors, links that leave ----------
const bump = (x, y, z, r, c = "np-ball") => { const [cx, cy] = at([x, y, z]); const q = r * P.scale; return `<circle class="${c}" cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${q.toFixed(2)}"/>`; };
const CYS = spread(27, IY[0] + 6, IY[1] - 6);
const apron = () => {
  const out = [];
  // traces to the edge: the external links
  out.push(card("package-substrate", L(CYS.slice(5, 22).map((y, i) => { const e = 165 + (y - 165) * 1.35; return poly([[CUT + 34, y, Z.subT], [CUT + 44, e, Z.subT], [FRONT, e, Z.subT]]); }).join(""), { tone: "mid" })));
  const rows = [CUT + 10, CUT + 20, CUT + 30];
  out.push(card("package-substrate", rows.map((x) => CYS.map((y) => bump(x, y, Z.subT + 2.4, 3.1)).join("")).join("")));
  for (const y of [12, 26, 40, 54, 276, 290, 304, 318]) out.push(box(CUT + 40, y - 5, Z.subT, CUT + 50, y + 5, Z.subT + 6, { m: "bright", tone: "hi", crease: "none" }) + L(seg([CUT + 40, y - 2.5, Z.subT + 6], [CUT + 50, y - 2.5, Z.subT + 6]) + seg([CUT + 40, y + 2.5, Z.subT + 6], [CUT + 50, y + 2.5, Z.subT + 6]), { tone: "mid" }));
  return out.join("");
};
// ---------- the metal frame, sawn at the front ----------
const FZ = [Z.subT, 86];
const frame = (part) => {
  const o = { m: "metal", tone: "hi", crease: "mid" };
  if (part === "back") return card("tpu-package", box(0, 0, FZ[0], 6, W, FZ[1], o) + box(6, 0, FZ[0], CUT, 14, FZ[1], o) + fill("hi", onX(CUT, 0, 14, ...FZ)) + L(onX(CUT, 0, 14, ...FZ), { tone: "hi" }));
  return card("tpu-package", box(6, W - 14, FZ[0], CUT, W, FZ[1], { ...o, inner: fill("hi", onX(CUT, W - 14, W, ...FZ)) + L(onX(CUT, W - 14, W, ...FZ), { tone: "hi" }) }));
};
// ---------- interposer: a thin slice, wires on its top, copper holes through it ----------
const interposer = () => {
  const out = [];
  // the solder bumps under it, on the cut and on the left side
  out.push(card("package-substrate", box(IX[0] + 1, IY[0] + 1, Z.subT, CUT - 1.5, IY[1] - 1, Z.inter, { m: "dark", tone: "lo", crease: "none" }) + CYS.map((y) => bump(CUT - 1, y, Z.subT + 5, 4.3)).join("") + spread(13, IX[0] + 6, CUT - 12).map((x) => bump(x, IY[1] - 1, Z.subT + 5, 4.3)).join("")));
  const f = CYS.map((y) => fill("copper", onX(CUT, y - 1.2, y + 1.2, Z.inter, Z.interT - 2.6))).join("") + fill("lo", onX(CUT, IY[0], IY[1], Z.interT - 2.6, Z.interT));
  out.push(card("interposer", box(IX[0], IY[0], Z.inter, CUT, IY[1], Z.interT, { m: "si2", tone: "hi", crease: "hi", inner: f })));
  // its wires: seen from above in the two gaps between memory and chip, on both rows
  const wires = [];
  for (const [a, b] of [[HB[0][1], DIE[0]], [DIE[1], HB[1][0]]]) for (const [x0, x1] of [BACK, CUTROW]) for (const x of spread(Math.round((x1 - x0) / 2.1), x0 + 2, x1 - 1)) wires.push(seg([x, a - 1, Z.interT], [x, b + 1, Z.interT]));
  out.push(card("interposer", `<g data-part="wires">${L(wires.join(""), { tone: "mid" })}</g>`));
  return out.join("");
};
// ---------- microbumps under a piece of silicon ----------
const micro = (y0, y1, x0, x1, side) => {
  const z = [Z.interT, Z.chip];
  const n = Math.round((y1 - y0) / 4.6), m = Math.round((x1 - x0) / 4.6);
  let s = mat("dark", box(x0 + 1, y0 + 1, z[0], x1 - 1, y1 - 1, z[1], { tone: "lo", crease: "none" }));
  const X = x1 - 0.4;
  s += spread(n, y0 + 2.4, y1 - 2.4).map((y) => fill("copper", onX(X, y - 1.2, y + 1.2, z[0] + 3.4, z[1])) + fill("hi", onX(X, y - 1.3, y + 1.3, z[0], z[0] + 3.4))).join("");
  if (side) s += spread(m, x0 + 2.4, x1 - 2.4).map((x) => fill("copper", onY(y1 - 0.4, x - 1.2, x + 1.2, z[0] + 3.4, z[1])) + fill("hi", onY(y1 - 0.4, x - 1.3, x + 1.3, z[0], z[0] + 3.4))).join("");
  return card("micro-bump", s);
};
// ---------- a memory stack: base chip, eight layers, a mould cap on top ----------
const LZ = (i) => (i === 0 ? [Z.chip, Z.chip + 8] : [Z.chip + 8 + (i - 1) * 6, Z.chip + 8 + i * 6]);
const stack = ([x0, x1], [y0, y1], cut, n) => {
  const out = [];
  const tv = spread(9, y0 + 16, y1 - 16);
  for (let i = 0; i <= 8; i++) {
    const [z0, z1] = LZ(i), top = i === 8;
    let inner = "";
    if (cut) {
      inner += fill(i ? "cutmem" : "cutsi", onX(x1, y0, y1, z0, z1));
      inner += fill("glue", onX(x1, y0, y1, z0, z0 + 1.1));
      if (i) inner += fill("cells", onX(x1, y0 + 3, y0 + 13, z0 + 2.2, z0 + 4.2) + onX(x1, y1 - 13, y1 - 3, z0 + 2.2, z0 + 4.2));
      else inner += fill("lo", onX(x1, y0 + 4, y1 - 4, z0 + 1.6, z0 + 3.4));
      if (!top) inner += tv.map((y) => fill("copper", onX(x1, y - 0.8, y + 0.8, z0, z1))).join("");
      else inner += tv.map((y) => fill("copper", onX(x1, y - 0.8, y + 0.8, z0, z0 + 2.6))).join("");
    }
    const g = box(x0, y0, z0, x1, y1, z1, { m: i ? "mem" : "si2", tone: i === 8 || i === 0 ? "hi" : "mid", crease: top ? "mid" : "none", inner });
    out.push(`<g data-layer="${n}-${i}">${g}</g>`);
  }
  const [z] = [LZ(8)[1]];
  out.push(L(onZ(z, x0 + 3, x1 - 3, y0 + 3, y1 - 3), { tone: "lo" }), dots([[x0 + 7, y1 - 7, z]], 1.1, "mid"));
  return card("hbm-stack", out.join(""));
};
// ---------- the compute chip: circuits at the bottom, bare silicon above ----------
const compute = () => {
  const x0 = BACK[0], [y0, y1] = DIE, x1 = CUT;
  const face = [fill("cutsi", onX(x1, y0, y1, Z.chip, Z.top - 4)), fill("lo", onX(x1, y0, y1, Z.chip, Z.chip + 7))];
  // metal layers, getting finer towards the transistors
  for (const [z, h, step] of [[Z.chip + 0.8, 1.3, 9], [Z.chip + 2.9, 0.9, 5.5], [Z.chip + 4.6, 0.6, 3.4]]) for (let y = y0 + 2; y < y1 - 3; y += step) face.push(fill("copper", onX(x1, y, y + step * 0.6, z, z + h)));
  face.push(fill("active", onX(x1, y0, y1, Z.chip + 6, Z.chip + 7.4)));
  const top = Z.top - 4;
  const marks = [[x0 + 8, y0 + 8], [x0 + 8, y1 - 8], [x1 - 10, y0 + 8]].map(([x, y]) => seg([x - 3, y, top], [x + 3, y, top]) + seg([x, y - 3, top], [x, y + 3, top])).join("");
  return card("compute-die", box(x0, y0, Z.chip, x1, y1, top, { m: "si", tone: "hi", crease: "mid", inner: face.join("") }) + L(onZ(top, x0 + 3, x1 - 2, y0 + 3, y1 - 3), { tone: "lo" }) + L(marks, { tone: "mid" }));
};
const silicon = () => {
  const out = [];
  const rows = [BACK, CUTROW];
  const items = [];
  for (const [r, row] of rows.entries()) for (const [c, span] of HB.entries())
    items.push({ b: [row[0], span[0], Z.interT, row[1], span[1], Z.top], svg: micro(span[0], span[1], row[0], row[1], true) + stack(row, span, r === 1, `${r}${c}`) });
  items.push({ b: [BACK[0], DIE[0], Z.interT, CUT, DIE[1], Z.top], svg: micro(DIE[0], DIE[1], BACK[0], CUT, true) + compute() });
  out.push(paint(items));
  return out.join("");
};

// ---------- routes ----------
const hy = HB[1][0] + 27, tvY = spread(9, HB[1][0] + 16, HB[1][1] - 16)[2], dy = DIE[1] - 12;
const X = CUT, wz = Z.interT - 1.3;
const down = (i) => [[X, HB[1][1] - 8, LZ(i)[0] + 3.2], [X, tvY, LZ(i)[0] + 3.2], [X, tvY, Z.chip + 2.5], [X, tvY, wz]];
const PATHS = {
  n05: [[X, HB[1][0] + 27, Z.top - 8], [40, HB[1][0] + 27, Z.top], [40, 165, Z.top - 4], [40, HB[0][0] + 27, Z.top], [X - 30, HB[0][0] + 27, Z.top], [X - 30, 165, Z.top - 4], [X, 165, Z.top - 4], [X, 165, 39]],
  n06: [...down(7), [X, dy, wz]],
  n07: [[X, tvY, Z.chip + 2.5], [X, tvY, wz], [X, dy, wz], [X, dy, Z.chip + 6.8], [X, dy - 40, Z.chip + 6.8]],
  n08: [[FRONT, vias0(), 1], [FRONT, vias0(), 23], [CUT + 30, CYS[16], Z.subT + 2], [CUT, CYS[16], Z.subT + 5], [CUT, CYS[16], Z.interT - 2.6], [CUT, CYS[16], Z.chip + 6.8]],
};
function vias0() { return spread(24, 12, W - 12)[14]; }

J.write({
  file: "package", fig: "Fig 2", title: "Dans le boîtier",
  label: "Un boîtier d'accélérateur ouvert et scié en deux. Au centre, la puce de calcul ; de chaque côté, deux piles de mémoire. La coupe traverse deux piles et la puce : on voit les neuf étages de chaque pile et les conducteurs verticaux qui les relient, les microbilles, la fine tranche de l'interposeur avec ses fils et ses trous de cuivre, les billes de soudure, puis le substrat à plusieurs couches et ses grosses billes. Un cadre de métal entoure le tout, scié lui aussi. Devant la coupe, des billes nues montrent où l'interposeur se posait.",
  caption: "Un boîtier de la classe du TPU v4 : une puce de calcul et quatre piles HBM2 dessinées avec huit étages. Les hauteurs sont très étirées, jusqu'à une vingtaine de fois : en vrai, les piles et la puce font moins d'un millimètre d'épaisseur. Billes, fils et conducteurs sont bien plus nombreux et plus fins. La colle entre les pièces est montrée en sombre.",
  body: [`<g class="nf np">`, substrate(), apron(), frame("back"), interposer(), silicon(), frame("front"), `</g>`],
  paths: PATHS,
  readouts: { n05: "1 puce de calcul · 4 piles", n06: "8 Gio par pile", n07: "4 × 1 024 fils · 1 200 Go/s", n08: "≈ 170 W montent par ici" },
  holds: { n07: 0.5 },
  anchors: {
    "tpu-package": [70, W - 7, FZ[1]], "compute-die": [70, 165, Z.top - 4], "hbm-stack": [CUT - 30, HB[1][0] + 27, Z.top],
    interposer: [CUT, IY[0] + 90, Z.interT - 5], "micro-bump": [CUT, DIE[0] + 20, Z.chip - 4], "package-substrate": [FRONT, 226, 12],
  },
  en: {
    title: "Inside the package",
    label: "An accelerator package opened and sawn in two. In the middle, the compute chip; on each side, two stacks of memory. The cut goes through two stacks and the chip: it shows the nine levels of each stack and the vertical conductors joining them, the microbumps, the thin slice of the interposer with its wires and copper holes, the solder bumps, then the layered substrate and its large balls. A metal frame surrounds everything, sawn too. In front of the cut, bare bumps show where the interposer used to sit.",
    caption: "A package of the TPU v4 class: one compute chip and four HBM2 stacks, drawn with eight layers. Heights are greatly stretched, up to about twenty times: in reality the stacks and the chip are less than a millimetre thick. Bumps, wires and conductors are far more numerous and finer. The glue between the parts is shown dark.",
    readouts: { n05: "1 compute chip · 4 stacks", n06: "8 GiB per stack", n07: "4 × 1,024 wires · 1,200 GB/s", n08: "≈ 170 W come up this way" },
  },
  extraCss: CSS.replace("</style>", `
.np .np-ball{fill:var(--anatomy-lo);stroke:var(--anatomy-mid);stroke-width:.6px}
.np .np-shine{fill:var(--anatomy-mid);opacity:.7}
.np .hwf-card[data-on] .np-ball{fill:var(--anatomy-lit-top);stroke:var(--anatomy-lit)}
.np .f-core{fill:color-mix(in srgb,var(--anatomy-shade-3),#2f6a55 30%)}
.np .f-glue{fill:var(--anatomy-shade-0)}
.np .f-cutsi{fill:color-mix(in srgb,var(--anatomy-top),var(--anatomy-shade-2) 45%)}.np .f-cutmem{fill:color-mix(in srgb,var(--anatomy-shade-3),#6c74b8 16%)}
.np .hwf-card[data-on] .f-cutsi,.np .hwf-card[data-on] .f-cutmem{fill:var(--anatomy-lit-shade)}
.np .f-cells{fill:var(--anatomy-lo)}
.np .f-active{fill:var(--anatomy-hi)}
.np .hwf-card[data-on] .f-cells{fill:color-mix(in srgb,var(--anatomy-lit-top),var(--anatomy-lit) 35%)}
.np .hwf-card[data-on] .f-core{fill:var(--anatomy-lit-shade)}
</style>`),
});
