// Phase « La grille » (e06–e09) of the touchscreen page journey, framed by ../journey.mjs.
// Three sizes of the same thing. Behind: the whole sensor, 16 lines by 36, its border wires and the
// fingertip on it, in millimetres. In front on the left: a few cells enlarged, diamonds cut out of a mesh.
// In front on the right: one crossing, where a pair of straps carries a transmit line over the receive
// line, above the red, green and blue pixels that shine through the mesh.
import { journey } from "../journey.mjs";
import { scene } from "./lib/common.mjs";

const SX = 4, SY = -92, SZ = 24, AL = 145.9, AW = 65.6; // the sensor
const PA = 27, N = 3, PX = -6, PY = 2, PZ = 8; // the enlarged cells: pitch, count, corner, height
const DX = 140, DY = 28, DZ = 11, HX = 47, HY = 40; // the crossing: centre, height of the mesh, half sizes
const J = await journey({
  page: "touch", phase: "grid",
  fit: [[SX - 2, SY + AW, SZ], [SX, SY, SZ + 6], [SX + AL + 14, SY, SZ], [PX - 3, PY + PA * N + 3, 0], [PX - 3, PY, PZ], [DX + HX, DY + HY, -4], [DX + HX, DY - HY, DZ]],
  azimuth: 50, elevation: 36, width: 760, height: 540, pad: 16,
});
const { k, P, at, S, L, D, poly, card, write, range, wrap, box, slab, cyl, top, outline, area, onX, onY, finger, CSS } = scene(J);
const px = AL / 36, py = AW / 16;

// wires of a diagonal mesh inside a region map: runs of the same region, cut where the region changes
function mesh({ cx, cy, x0, x1, y0, y1, pitch, step, region }) {
  const runs = {};
  const R = Math.abs(x1 - x0) + Math.abs(y1 - y0), n = Math.ceil(R / pitch);
  for (const s of [1, -1]) for (let i = -n; i <= n; i++) {
    const c = (i + 0.5) * pitch;
    let cur = null, a = null, b = null;
    const close = () => { if (cur && Math.hypot(b[0] - a[0], b[1] - a[1]) > step * 1.5) (runs[cur] ??= []).push([a, b]); cur = null; };
    for (let t = -R; t <= R; t += step) {
      const x = cx + t, y = cy + s * (c - t), ok = x >= x0 && x <= x1 && y >= y0 && y <= y1, g = ok ? region(x, y) : null;
      if (g !== cur) { close(); if (g) { cur = g; a = [x, y]; } }
      b = [x, y];
    }
    close();
  }
  return runs;
}

// ---------- the whole sensor ----------
function sensor() {
  const z = SZ + 1.2, o = { x: SX - 3, y: SY - 3, w: AL + 6, d: AW + 6, r: 8 }, out = { base: "", tx: [], rx: [], edge: "" };
  out.base = `<path class="iso-halo" d="${k.haloOf(o, 0, 10, P)}"/>` + wrap("gr-plate", slab(o, SZ, 1.2, "hi", { steps: 6, crease: "mid" }));
  const dia = (cx, cy) => top([[cx - px * 0.46, cy], [cx, cy - py * 0.46], [cx + px * 0.46, cy], [cx, cy + py * 0.46]], z, true);
  for (let j = 0; j < 16; j++) out.tx.push(range(37, (i) => dia(SX + Math.max(0.24, Math.min(35.76, i)) * px, SY + (j + 0.5) * py)).join("") + top([[SX, SY + (j + 0.5) * py - 0.25], [SX + AL, SY + (j + 0.5) * py - 0.25], [SX + AL, SY + (j + 0.5) * py + 0.25], [SX, SY + (j + 0.5) * py + 0.25]], z, true));
  for (let i = 0; i < 36; i++) out.rx.push(range(17, (j) => dia(SX + (i + 0.5) * px, SY + Math.max(0.24, Math.min(15.76, j)) * py)).join(""));
  // border wires: the receive lines leave by both sides, the transmit lines by the bottom end
  const e = [], xe = SX + AL;
  for (let n = 0; n < 9; n++) { const x = SX + (n * 4 + 2.5) * px, q = 0.5 + (8 - n) * 0.26; e.push(top([[x, SY + AW], [x, SY + AW + q], [xe + 0.5, SY + AW + q], [xe + 4.5, SY + AW - 14 - n * 0.9], [xe + 12, SY + AW - 14 - n * 0.9]], z)); e.push(top([[x, SY], [x, SY - q], [xe + 0.5, SY - q], [xe + 4.5, SY + 14 + n * 0.9], [xe + 12, SY + 14 + n * 0.9]], z)); }
  for (let j = 0; j < 16; j++) { const y = SY + (j + 0.5) * py, m = SY + AW / 2 + (j - 7.5) * 1.05; e.push(top([[xe, y], [xe + 1.2, y], [xe + 5, m], [xe + 12, m]], z)); }
  const tab = slab({ x: xe + 2, y: SY + 11, w: 11, d: AW - 22, r: 1.5 }, SZ + 0.4, 0.8, "hi", { crease: "mid" });
  out.edge = wrap("gr-flex", tab) + `<g class="gr-wire">${L(e.join(""), { tone: "hi" })}</g>`;
  return out;
}
const sn = sensor(), TIPX = SX + (1960 / 2400) * AL, TIPY = SY + AW - (566 / 1080) * AW, TIPZ = SZ + 1.2;
const near = (n, a) => a.includes(n);
const ell = (r) => k.pathOf(range(33, (i) => at([TIPX + r * Math.cos((i / 32) * 2 * Math.PI), TIPY + r * Math.sin((i / 32) * 2 * Math.PI), TIPZ])), true);

// ---------- a few cells, enlarged ----------
function cells() {
  const W = PA * N, z = PZ, gap = 0.9;
  const reg = (x, y) => { const u = (x - PX) / PA, v = (y - PY) / PA, i = Math.floor(u), j = Math.floor(v), a = (u - i - 0.5) * PA, b = (v - j - 0.5) * PA; if (Math.abs(a) < 1.5 && Math.abs(b) < 8) return "rx"; if (Math.abs(Math.abs(a) - Math.abs(b)) < gap || (Math.abs(a) < 2.4 && Math.abs(b) < 3.4)) return null; return Math.abs(a) > Math.abs(b) ? "tx" : "rx"; };
  const o = { x: PX - 1.5, y: PY - 1.5, w: W + 3, d: W + 3, r: 2 };
  const base = `<path class="iso-halo" d="${k.haloOf(o, 0, 8, P)}"/>` + slab(o, 0, 4.4, "hi", { crease: "mid" }) + wrap("tc-clear", slab(o, 4.4, z - 4.4, "hi", { crease: "hi" }));
  const m = mesh({ cx: PX, cy: PY, x0: PX, x1: PX + W, y0: PY, y1: PY + W, pitch: PA / 9, step: 0.18, region: reg });
  const lines = (r) => r.map(([a, b]) => top([a, b], z)).join("");
  const tri = (cx, cy, a, b, c) => top([a, b, c].map(([x, y]) => [cx + x, cy + y]), z, true);
  const f = { tx: [], rx: [] }, h = PA / 2 - gap, g = gap * 1.6;
  for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
    const cx = PX + (i + 0.5) * PA, cy = PY + (j + 0.5) * PA;
    for (const s of [1, -1]) { f.tx.push(tri(cx, cy, [s * g, 0], [s * PA / 2, h], [s * PA / 2, -h])); f.rx.push(tri(cx, cy, [0, s * g], [h, s * PA / 2], [-h, s * PA / 2])); }
    f.rx.push(top([[cx - 1.5, cy - 4], [cx + 1.5, cy - 4], [cx + 1.5, cy + 4], [cx - 1.5, cy + 4]], z, true));
  }
  const strap = range(N * N, (n) => { const cx = PX + ((n % N) + 0.5) * PA, cy = PY + (Math.floor(n / N) + 0.5) * PA; return slab(box(cx - 4.6, cy - 1.1, 9.2, 2.2, 0.4), z, 0.9, "hi", { crease: "hi" }); });
  return { base, tx: `<path class="gr-tx" d="${f.tx.join("")}"/>` + L(lines(m.tx), { tone: "hi" }), rx: `<path class="gr-rx" d="${f.rx.join("")}"/>` + L(lines(m.rx), { tone: "mid" }), strap: wrap("tc-light", strap.join("")) };
}
const pc = cells();

// ---------- one crossing over the pixels ----------
function crossing() {
  const x0 = DX - HX, x1 = DX + HX, y0 = DY - HY, y1 = DY + HY, o = { x: x0, y: y0, w: 2 * HX, d: 2 * HY, r: 2 };
  const pitch = 13, w = 1.35, half = pitch / Math.SQRT2;
  const panel = [`<path class="iso-halo" d="${k.haloOf(o, -4, 8, P)}"/>`, slab(o, -4, 7, "hi", { crease: "mid" }), L(poly([[x0, y1, 0], [x1, y1, 0], [x1, y0, 0]]), { tone: "mid" })];
  // pixels: one per opening of the mesh; green twice as frequent and smaller, as on a phone
  const col = { r: [], g: [], b: [] };
  for (let i = -8; i <= 8; i++) for (let j = -8; j <= 8; j++) {
    const u = i * pitch, v = j * pitch, x = DX + (u + v) / 2, y = DY + (u - v) / 2;
    if (x < x0 + 4 || x > x1 - 4 || y < y0 + 4 || y > y1 - 4) continue;
    const c = (i + j) & 1 ? "g" : i & 1 ? "r" : "b", a = c === "g" ? 3 : c === "r" ? 3.6 : 4.2;
    col[c].push(k.ring(x, y, a, 3, P, c === "g" ? 14 : 4));
  }
  panel.push(...Object.entries(col).map(([c, d]) => `<path class="gr-${c}" d="${d.join("")}"/>`), L(Object.values(col).flat().join(""), { tone: "hi" }));
  const seal = wrap("tc-clear", slab(o, 3, DZ - 3, "hi", { crease: "hi" }));
  // the mesh: TX left and right of the centre, RX in front and behind, joined through the centre
  const reg = (x, y) => { const a = Math.abs(x - DX), b = Math.abs(y - DY); if (a < 7.4 && b < 12) return "rx"; if (Math.abs(a - b) < 2.2 || (a < 9 && b < 12)) return null; return a > b ? "tx" : "rx"; };
  const m = mesh({ cx: DX, cy: DY, x0: x0 + 1, x1: x1 - 1, y0: y0 + 1, y1: y1 - 1, pitch, step: 0.3, region: reg });
  const bars = (r, tone) => {
    const d = w / 2, tops = [], sides = [];
    for (const [a, b] of r.sort((p, q) => p[0][0] + p[0][1] - q[0][0] - q[0][1])) {
      const l = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = (-(b[1] - a[1]) / l) * d, ny = ((b[0] - a[0]) / l) * d, q = [[a[0] + nx, a[1] + ny], [b[0] + nx, b[1] + ny], [b[0] - nx, b[1] - ny], [a[0] - nx, a[1] - ny]];
      tops.push(top(q, DZ + 1.3, true));
      sides.push(poly([...q.map(([x, y]) => [x, y, DZ])], true), ...q.map((p, i) => poly([[...p, DZ], [...q[(i + 1) % 4], DZ], [...q[(i + 1) % 4], DZ + 1.3], [...p, DZ + 1.3]], true)));
    }
    return `<path class="gr-side" d="${sides.join("")}"/><path class="gr-bar" d="${tops.join("")}"/>` + `<g class="gr-hair">${L(tops.join(""), { tone })}</g>`;
  };
  // two straps: a foot at each end, an insulating pad between them and the line they cross
  const st = [], zt = DZ + 1.3;
  for (const s of [-1, 1]) {
    const y = DY + s * 6.5;
    st.push(slab(box(DX - 17.5, y - 2.2, 6, 4.4, 0.6), zt, 3.2, "hi", { crease: "hi" }), slab(box(DX + 11.5, y - 2.2, 6, 4.4, 0.6), zt, 3.2, "hi", { crease: "hi" }), slab(box(DX - 17.5, y - 2.2, 35, 4.4, 0.6), zt + 3.2, 1.6, "hi", { crease: "hi", steps: 3 }));
  }
  const pad = wrap("tc-clear", slab(box(DX - 10, DY - 11.5, 20, 23, 1.5), zt, 3, "hi", { crease: "hi" }));
  return { panel: panel.join(""), seal, tx: bars(m.tx, "hi"), rx: bars(m.rx, "hi"), bridge: pad + wrap("tc-light", st.join("")) };
}
const dc = crossing();

// zoom lines: from a few cells of the sensor to the enlarged ones, then from one crossing to the next
const cone = (a, b) => a.map((p, i) => poly([p, b[i]])).join("");
const q0 = [SX + 6 * px, SY + 12 * py], za = SZ + 1.2, sq = (x, y, w, d, z) => top([[x, y], [x + w, y], [x + w, y + d], [x, y + d]], z, true);
const zoom = L(sq(q0[0], q0[1], 3 * px, 3 * py, za), { tone: "hi" });
const zoomLines = `<g class="gr-zoom">${L(cone([[q0[0], q0[1] + 3 * py, za], [q0[0] + 3 * px, q0[1] + 3 * py, za]], [[PX - 1.5, PY - 1.5, PZ], [PX + PA * N + 1.5, PY - 1.5, PZ]]), { tone: "mid" })}</g>`;
const c1 = [PX + 2.5 * PA, PY + 1.5 * PA], zoom2 = L(sq(c1[0] - 6, c1[1] - 5, 12, 10, PZ + 1), { tone: "hi" });
const zoomLines2 = `<g class="gr-zoom">${L(cone([[c1[0] + 6, c1[1] - 5, PZ + 1], [c1[0] + 6, c1[1] + 5, PZ + 1]], [[DX - HX, DY - HY, DZ], [DX - HX, DY + HY, DZ]]), { tone: "mid" })}</g>`;

const BODY = [
  card("touch-layer", sn.base),
  card("transmit-line touch-layer", `<path class="gr-tx" d="${sn.tx.join("")}"/>`),
  card("receive-line touch-layer", `<path class="gr-rx" d="${sn.rx.join("")}"/>`),
  card("border-traces", sn.edge), zoom,
  card("fingertip", `<path class="gr-contact" d="${ell(4)}"/>` + finger([TIPX, TIPY, TIPZ], [-0.36, -0.5, 0.7], 1, 38) + `<path class="gr-spread" d="${ell(10)}"/>`),
  zoomLines,
  pc.base, card("receive-line diamond-pattern", pc.rx), card("transmit-line diamond-pattern", pc.tx), card("bridge", pc.strap), zoom2, zoomLines2,
  card("oled-panel", dc.panel), dc.seal, card("metal-mesh", dc.rx), card("metal-mesh", dc.tx), card("bridge", dc.bridge),
];
const zc = DZ + 1.3, zs = SZ + 1.2;
write({
  file: "grid", fig: "Fig 2", title: "Des lignes croisées en grillage",
  label: "Trois agrandissements d'un même objet. Au fond, le capteur entier : une plaque mince couverte de petits losanges en lignes croisées, avec des fils qui longent les bords jusqu'à une languette, et un doigt posé dessus. Devant à gauche, neuf croisements agrandis : des losanges découpés dans un fin grillage. Devant à droite, un seul croisement encore agrandi : le grillage passe entre des pixels rouges, verts et bleus, et deux ponts de métal enjambent la ligne du milieu.",
  caption: "La même grille à trois échelles. Au fond, le capteur entier avec ses 16 × 36 lignes. À gauche, neuf croisements : les losanges clairs émettent, les autres écoutent. À droite, un croisement au-dessus des pixels, avec le double pont qui relie deux losanges émetteurs. Les mailles sont dessinées bien plus grosses qu'en vrai : un losange en contient plusieurs milliers.",
  body: [`<g class="gr">`, ...BODY, `</g>`],
  paths: {
    e06: [[SX, SY + 7.5 * py, zs], [SX + AL, SY + 7.5 * py, zs], [SX + AL + 5, SY + AW / 2, zs], [SX + AL + 12, SY + AW / 2, zs]],
    e07: [[PX, PY + 1.5 * PA, PZ], [PX + PA * 2.35, PY + 1.5 * PA, PZ + 1], [c1[0] + 6, c1[1], PZ + 1], [DX - HX, DY, zc], [DX - 17, DY + 6.5, zc], [DX - 15, DY + 6.5, zc + 5], [DX + 15, DY + 6.5, zc + 5], [DX + 17, DY + 6.5, zc], [DX + HX - 2, DY, zc]],
    e08: [[DX - 6.5, DY + 32.5, 3], [DX - 6.5, DY + 32.5, DZ + 2], [DX - 6.5, DY + 32.5, DZ + 26]],
    e09: [[TIPX - 10, TIPY, zs], [TIPX, TIPY + 10, zs], [TIPX + 10, TIPY, zs], [TIPX, TIPY - 10, zs], [TIPX - 10, TIPY, zs]],
  },
  readouts: { e06: "16 × 36 = 576 croisements", e07: "un losange ≈ 4 mm", e08: "fil ≈ 4 µm, pixel 61 µm", e09: "≈ 9 croisements touchés" },
  holds: { e06: 1.3, e07: 1.6 },
  anchors: {
    "transmit-line": [PX + 1 * PA, PY + 2.5 * PA, PZ], "receive-line": [PX + 1.5 * PA, PY + 1 * PA, PZ], "border-traces": [SX + AL + 8, SY + AW - 18, zs], "diamond-pattern": [PX + 1 * PA, PY + 1.5 * PA, PZ],
    bridge: [DX, DY + 6.5, zc + 4.8], "metal-mesh": [DX + 30, DY + 6.5, zc], "oled-panel": [DX + 10, DY + HY, 0], fingertip: [TIPX - 5, TIPY - 7, TIPZ + 14], "touch-layer": [SX + 40, SY + 20, zs],
  },
  extraCss: `<style>${CSS}
.hwf-figure .gr-tx{fill:color-mix(in srgb,var(--anatomy-top) 40%,var(--anatomy-hi));fill-opacity:.62}
.hwf-figure .gr-rx{fill:color-mix(in srgb,var(--anatomy-top) 80%,var(--anatomy-hi));fill-opacity:.62}
.hwf-figure .gr-plate .iso-top,.hwf-figure .gr-plate .iso-fill{fill:var(--anatomy-shade-2)}
.hwf-figure .gr-flex .iso-top{fill:var(--anatomy-top)}
.hwf-figure .gr-wire .iso-line,.hwf-figure .gr-hair .iso-line{stroke-width:.4px}
.hwf-figure .gr-zoom .iso-line{stroke-dasharray:3 3;stroke-width:.7px}
.hwf-figure .gr-side{fill:var(--anatomy-shade-1)}
.hwf-figure .gr-bar{fill:color-mix(in srgb,var(--anatomy-top) 38%,var(--anatomy-hi))}
.hwf-figure .gr-r{fill:color-mix(in srgb,var(--anatomy-red) 92%,var(--anatomy-top))}
.hwf-figure .gr-g{fill:color-mix(in srgb,var(--anatomy-green) 88%,var(--anatomy-top))}
.hwf-figure .gr-b{fill:color-mix(in srgb,var(--anatomy-blue) 95%,var(--anatomy-top))}
.hwf-figure .gr-contact{fill:var(--anatomy-shade-0);fill-opacity:.7}
.hwf-figure .gr-spread{fill:none;stroke:var(--anatomy-hi);stroke-width:.9px;stroke-dasharray:2.5 2.5}
.hwf-figure .hwf-card[data-on] .gr-tx,.hwf-figure .hwf-card[data-on] .gr-rx,.hwf-figure .hwf-card[data-on] .gr-bar{fill:color-mix(in srgb,var(--anatomy-lit) 82%,var(--anatomy-lit-top));fill-opacity:.8}
.hwf-figure .hwf-card[data-on] .gr-rx{fill:color-mix(in srgb,var(--anatomy-lit) 8%,var(--anatomy-lit-top))}
.hwf-figure .hwf-card[data-on] .gr-side{fill:var(--anatomy-lit-shade)}
.hwf-figure .hwf-card[data-on] .gr-spread{stroke:var(--anatomy-lit)}
</style>`,
  en: {
    title: "Crossed lines made of mesh",
    label: "Three enlargements of one object. At the back, the whole sensor: a thin plate covered with small diamonds in crossed lines, with wires running along the edges to a tab, and a finger resting on it. In front on the left, nine crossings enlarged: diamonds cut out of a fine mesh. In front on the right, a single crossing enlarged further: the mesh runs between red, green and blue pixels, and two metal bridges span the line in the middle.",
    caption: "The same grid at three scales. At the back, the whole sensor with its 16 × 36 lines. On the left, nine crossings: the light diamonds transmit, the others listen. On the right, one crossing above the pixels, with the double bridge that joins two transmitting diamonds. The mesh is drawn far coarser than it is: one diamond holds several thousand openings.",
    readouts: { e06: "16 × 36 = 576 crossings", e07: "one diamond ≈ 4 mm", e08: "wire ≈ 4 µm, pixel 61 µm", e09: "≈ 9 crossings affected" },
  },
});
