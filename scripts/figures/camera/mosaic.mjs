// Phase « La surface du capteur » (c11–c15) of the camera page journey, framed by ../journey.mjs.
// The object: a corner of the sensor, enlarged several thousand times and peeled in steps. At the back, the
// clear bumps, one over each group of four cells; then the coloured resins; then the bare silicon with its walls.
// The front face is a section: cells, wiring, copper pads and the second chip. One bump is lifted, with two beams
// that cross in it. On the right, the whole sensor in small, read row by row while a fan turns, and a dish with four
// small cells beside one large. 20 world units = 2.4 microns; heights are not to scale.
import { journey } from "../journey.mjs";
import { scene } from "./lib/common.mjs";

const G = 20, NX = 6, NY = 4, W = NX * G, DY = NY * G, ZB = -44;
const MX = 140, MW = 74;
const J = await journey({
  page: "camera", phase: "mosaic",
  fit: [[0, DY + 14, ZB], [W, DY + 14, ZB], [0, 0, 10], [MX + MW, DY + 4, ZB], [MX + MW, -6, ZB + 6], [G * 1.5, DY - 10, 66]],
  azimuth: 57, elevation: 36, width: 760, height: 540, pad: 14,
});
const { k, P, at, L, D, poly, card, write, range, wrap, box, slab, cyl, top, outline, area, onX, onY, path, ray, ball, hull, CSS } = scene(J);
const COL = (i, j) => (i % 2 === 0 && j % 2 === 0 ? "red" : i % 2 && j % 2 ? "blue" : "green");
const ZF = 4, sq = (x, y, w, d, z) => top([[x, y], [x + w, y], [x + w, y + d], [x, y + d]], z, true);

// ---------- the silicon and what lies under it ----------
function silicon() {
  const out = [`<path class="iso-halo" d="${k.haloOf({ x: 0, y: 0, w: W, d: DY, r: 0 }, ZB, 6, P)}"/>`];
  const S0 = -17, S1 = -24, S2 = -29; // foot of the cells, of the wiring, of the pads
  // front face, layer by layer
  const f = [path("si", onY(DY, 0, W, S0, 0)), path("wire", onY(DY, 0, W, S1, S0)), path("bondlayer", onY(DY, 0, W, S2, S1)), path("logic", onY(DY, 0, W, ZB, S2))];
  const r = [path("si2", onX(W, 0, DY, S0, 0)), path("wire2", onX(W, 0, DY, S1, S0)), path("bondlayer2", onX(W, 0, DY, S2, S1)), path("logic2", onX(W, 0, DY, ZB, S2))];
  out.push(card("quad-bayer", f[0] + r[0]), card("column-adc", f.slice(1).join("") + r.slice(1).join("")));
  // the well of each cell, the walls between them
  const n = NX * 2, c = G / 2, well = [], wall = [];
  for (let i = 0; i < n; i++) well.push(poly(k.roundedPlan({ x: i * c + 1.6, y: 1.6, w: c - 3.2, d: 11.5, r: 1.6 }, 3).map(([x, z]) => [x, DY, -z]), true));
  for (let i = 0; i < NY * 2; i++) well.push(poly(k.roundedPlan({ x: i * c + 1.6, y: 1.6, w: c - 3.2, d: 11.5, r: 1.6 }, 3).map(([y, z]) => [W, y, -z]), true));
  for (let i = 1; i < n; i++) wall.push(onY(DY, i * c - (i % 2 ? 0.45 : 0.75), i * c + (i % 2 ? 0.45 : 0.75), S0, 0));
  for (let i = 1; i < NY * 2; i++) wall.push(onX(W, i * c - (i % 2 ? 0.45 : 0.75), i * c + (i % 2 ? 0.45 : 0.75), S0, 0));
  out.push(card("quad-bayer", path("well", well.join("")) + path("trench", wall.join(""))));
  // wiring: three rows of metal, then the facing pads, then the converters of the lower chip
  const m = [], pads = [], adc = [], fins = [];
  for (let l = 0; l < 3; l++) for (let i = 0; i < 24 - l * 6; i++) { const w = 2.4 + l * 1.2, p = W / (24 - l * 6); m.push(onY(DY, i * p + (p - w) / 2, i * p + (p + w) / 2, S0 - 2 - l * 2.1, S0 - 0.9 - l * 2.1)); }
  for (let i = 0; i < NX * 2; i++) pads.push(onY(DY, i * 10 + 3, i * 10 + 7, S1 - 2.3, S1), onY(DY, i * 10 + 3, i * 10 + 7, S2, S1 - 2.7));
  for (let i = 0; i < NX; i++) { adc.push(onY(DY, i * G + 2, i * G + G - 2, ZB + 3, S2 - 3)); for (let j = 0; j < 7; j++) fins.push(poly([[i * G + 4 + j * 2, DY, ZB + 3], [i * G + 4 + j * 2, DY, ZB + 4 + j * 1.1]])); }
  for (let i = 0; i < NY * 2; i++) pads.push(onX(W, i * 10 + 3, i * 10 + 7, S1 - 2.3, S1), onX(W, i * 10 + 3, i * 10 + 7, S2, S1 - 2.7));
  out.push(card("column-adc", path("copper", m.join("") + pads.join("")) + path("adc", adc.join("")) + L(adc.join(""), { tone: "mid" }) + `<path class="cm-fin" d="${fins.join("")}"/>`));
  out.push(L([S0, S1, S2].map((z) => poly([[0, DY, z], [W, DY, z], [W, 0, z]])).join(""), { tone: "mid" }), L(poly([[0, DY, 0], [0, DY, ZB], [W, DY, ZB], [W, 0, ZB], [W, 0, 0]]) + poly([[W, DY, 0], [W, DY, ZB]]), { tone: "hi" }));
  // top of the bare silicon, front row
  const cells = [], glow = [];
  const y0 = 3 * G;
  for (let i = 0; i < n; i++) for (let j = 0; j < 2; j++) { cells.push(top(k.roundedPlan({ x: i * c + 0.75, y: y0 + j * c + 0.75, w: c - 1.5, d: c - 1.5, r: 1.2 }, 3), 0, true)); glow.push(top(k.roundedPlan({ x: i * c + 2.4, y: y0 + j * c + 2.4, w: c - 4.8, d: c - 4.8, r: 1 }, 3), 0, true)); }
  out.push(card("quad-bayer pixel-pitch", path("trench", sq(0, y0, W, G, 0)) + path("silicon", cells.join("")) + path("well", glow.join("")) + L(sq(0, y0, W, G, 0), { tone: "hi" })));
  return out.join("");
}
// ---------- the resins ----------
function filters() {
  const y1 = 3 * G, out = [];
  for (let i = 0; i < NX; i++) out.push(card("colour-filters quad-bayer", path(COL(i, 2), sq(i * G + 0.7, 2 * G, G - 1.4, G, ZF)) + path(`${COL(i, 2)}2`, onY(y1, i * G + 0.7, i * G + G - 0.7, 0, ZF)) + L(poly([[i * G + G / 2, 2 * G, ZF], [i * G + G / 2, y1, ZF]]) + poly([[i * G, 2.5 * G, ZF], [i * G + G, 2.5 * G, ZF]]), { tone: "lo" })));
  const bars = range(NX + 1, (i) => { const a = Math.max(0, i * G - 0.7), b = Math.min(W, i * G + 0.7); return sq(a, 2 * G, b - a, G, ZF) + onY(y1, a, b, 0, ZF); }).join("");
  out.push(card("colour-filters", path("frame", bars) + path("red2", "")));
  const ed = range(3, (j) => path(`${COL(NX - 1, j)}2`, onX(W, j * G + 0.6, j * G + G - 0.6, 0, ZF))).join("");
  out.push(card("colour-filters", ed + L(poly([[0, y1, ZF], [W, y1, ZF], [W, 0, ZF]]) + poly([[0, y1, 0], [0, y1, ZF]]) + poly([[W, y1, 0], [W, y1, ZF]]), { tone: "hi" })));
  return out.join("");
}
// ---------- the bumps ----------
function dome(x, y, z, cls, h = 7.5, inset = 0.5) {
  const ringAt = (t) => { const f = Math.sqrt(1 - t * t), w = (G - inset * 2) * f, r = w * (0.24 + 0.26 * t); return k.roundedPlan({ x: x + G / 2 - w / 2, y: y + G / 2 - w / 2, w, d: w, r }, 6).map(([a, b]) => at([a, b, z + h * t])); };
  const lv = [0, 0.2, 0.4, 0.6, 0.8, 0.93].map(ringAt), sil = k.pathOf(hull(lv.flat()), true);
  const tops = [0.45, 0.7, 0.88].map((t, i) => `<path class="cm-sheen" style="opacity:${[0.14, 0.18, 0.24][i]}" d="${k.pathOf(ringAt(t).map(([a, b]) => [a - 0.9 * (i + 1), b - 0.4 * (i + 1)]), true)}"/>`).join("");
  const g = at([x + G * 0.36, y + G * 0.36, z + h * 0.94]);
  return path(cls, sil) + tops + `<path class="cm-domeedge" d="${sil}"/><ellipse class="cm-spark" cx="${g[0].toFixed(1)}" cy="${g[1].toFixed(1)}" rx="3" ry="1.5"/>`;
}
function bumps() {
  const out = [];
  for (let j = 0; j < 2; j++) for (let i = 0; i < NX; i++) out.push(card("microlens", dome(i * G, j * G, ZF, `d${COL(i, j)}`)));
  return out.join("");
}
// ---------- one bump lifted, two beams that cross ----------
const LI = 1, cx = LI * G + G / 2, cy = 3 * G + G / 2, LZ = 25;
function lifted() {
  const out = [];
  const beam = (s, cls) => [-3, 0, 3].map((v) => ray([[cx + s * (17 + v), cy, 60], [cx + s * (4 + v), cy, LZ + 3], [cx - s * 5 + v * 0.15, cy + 2.5, 0.4]], cls, 1.2)).join("");
  // two cells on each side, in the colour of the beam that reaches them
  const cell = (dx, cls) => path(cls, range(2, (j) => top(k.roundedPlan({ x: LI * G + dx + 1.4, y: 3 * G + j * 10 + 1.4, w: 7.2, d: 7.2, r: 1 }, 3), 0.1, true)).join(""));
  out.push(card("phase-detection", cell(0, "pdl") + cell(10, "pdr")));
  out.push(card("phase-detection", beam(-1, "") + beam(1, "b")));
  out.push(card("microlens phase-detection", dome(LI * G, 3 * G, LZ, "dclear", 8, 0.2)));
  out.push(card("phase-detection", [-1, 1].map((s) => [-3, 0, 3].map((v) => ray([[cx + s * (17 + v), cy, 60], [cx + s * (4 + v), cy, LZ + 8]], s < 0 ? "" : "b", 1.2)).join("")).join("")));
  return out.join("");
}
// ---------- photons over the red resin: red goes through, green and blue stay on top ----------
function sorted() {
  const x = 4 * G, y = 2 * G, out = [], b = (q, cls, r = 3) => ball(q, r, cls);
  for (const [dx, dy, h] of [[5, 5, 30], [14, 8, 24], [8, 15, 36]]) out.push(ray([[x + dx, y + dy, h], [x + dx, y + dy, ZF]], "r", 1.2), b([x + dx, y + dy, h], "phr"));
  out.push(ray([[x + 16, y + 15, 26], [x + 16, y + 15, ZF + 1.5]], "g", 1.1), b([x + 16, y + 15, ZF + 1.5], "phg"), ray([[x + 3.4, y + 11, 22], [x + 3.4, y + 11, ZF + 1.5]], "b", 1.1), b([x + 3.4, y + 11, ZF + 1.5], "phb"));
  return card("colour-filters", out.join(""));
}
// ---------- a ruler along the front edge: one mark per cell ----------
function ruler() {
  const y = DY + 5, z = ZB, out = [slab(box(0, y, W, 9, 0.6), z, 3, "hi")];
  out.push(L(range(13, (i) => poly([[Math.min(W - 0.6, Math.max(0.6, i * 10)), y, z + 3], [Math.min(W - 0.6, Math.max(0.6, i * 10)), y + (i % 2 ? 3.4 : 6.4), z + 3]])).join(""), { tone: "hi" }), L(range(61, (i) => (i % 5 ? poly([[i * 2, y, z + 3], [i * 2, y + 1.6, z + 3]]) : "")).join(""), { tone: "lo" }));
  return card("pixel-pitch", out.join(""));
}
// ---------- the whole sensor in small, with a fan caught row by row ----------
const CZ = ZB + 7, AXX = { x: MX + 12, y: 4, w: 54, d: 40.5 };
function chip() {
  const b = box(MX, -8, MW, 66, 1.5), a = AXX, out = [slab(b, ZB, 4, "hi", { steps: 3, bevel: 0.5 }), slab(box(MX + 5, -3, MW - 8, 56, 0.6), ZB + 4, 3, "hi")];
  const parts = [card("rolling-shutter", out.join(""))];
  const face = sq(a.x, a.y, a.w, a.d, CZ);
  // the fan: at row v the blades have turned by a little more
  const fx = a.x + a.w / 2, fy = a.y + a.d / 2, R = 18.5, inside = [];
  const N = 54, rows = range(N, (j) => {
    const v = a.y + ((j + 0.5) * a.d) / N, turn = 0.5 + (j / N) * 2.6, segs = [];
    let from = null;
    for (let x = a.x; x <= a.x + a.w; x += 0.5) {
      const r = Math.hypot(x - fx, v - fy), q = Math.atan2(v - fy, x - fx), on = r < 3 || (r < R && Math.cos(3 * (q - turn)) > 0.35 + r * 0.012);
      if (on && from === null) from = x;
      if (!on && from !== null) { segs.push([from, x]); from = null; }
    }
    return segs.map(([p, q]) => sq(p, a.y + (j * a.d) / N, q - p, a.d / N + 0.06, CZ)).join("");
  });
  inside.push(path("sky", face), path("fan", rows.join("")), L(range(26, (j) => top([[a.x, a.y + (j + 1) * (a.d / 27)], [a.x + a.w, a.y + (j + 1) * (a.d / 27)]], CZ)).join(""), { tone: "faint" }), L(face, { tone: "hi" }));
  inside.push(`<g data-rowbar>${path("rowbar", sq(a.x, a.y, a.w, 1.5, CZ))}</g>`);
  parts.push(card("rolling-shutter", inside.join("")));
  // on the left the row circuit, in front the converters
  parts.push(card("rolling-shutter", range(18, (i) => slab(box(a.x - 5, a.y + i * 2.25 + 0.3, 3.4, 1.5, 0.05), CZ, 0.9, "mid", { crease: "none" })).join("")));
  parts.push(card("column-adc", range(27, (i) => slab(box(a.x + i * 2 + 0.3, a.y + a.d + 1.6, 1.4, 5, 0.05), CZ, 0.9, "mid", { crease: "none" })).join("")));
  return parts.join("");
}
// ---------- four small cells beside one large ----------
function dish() {
  const y = 72, z = ZB, out = [slab(box(MX, y, MW, 22, 1.5), z, 3, "hi", { steps: 3 })], cub = (x, yy, w, h) => wrap("cm-redbox", slab(box(x, yy, w, w, 0.5), z + 3, h, "hi", { crease: "mid" }));
  const s = 7.4;
  for (const [i, j] of [[0, 0], [1, 0], [0, 1], [1, 1]]) out.push(cub(MX + 9 + i * 9, y + 2.4 + j * 9, s, 7));
  // an arrow, then the sum
  const ax = MX + 33;
  out.push(path("arrow", top([[ax, y + 9.6], [ax + 6, y + 9.6], [ax + 6, y + 7], [ax + 11, y + 11], [ax + 6, y + 15], [ax + 6, y + 12.4], [ax, y + 12.4]], z + 3, true)));
  out.push(cub(MX + 50, y + 3, 16.2, 7));
  return card("quad-bayer", out.join(""));
}

const BODY = [silicon(), filters(), bumps(), sorted(), lifted(), ruler(), chip(), dish()];
const Mid = (i, j, z) => [i * G + G / 2, j * G + G / 2, z];
write({
  file: "mosaic", fig: "Fig 3", title: "La surface du capteur",
  label: "Un coin de capteur très agrandi et épluché par marches. Au fond, des rangées de bosses transparentes teintées de rouge, de vert et de bleu. Puis une rangée de carreaux de résine colorée, sur laquelle arrivent des grains de lumière. Devant, le silicium nu, divisé en petites cases par des murs. La tranche montre les puits, les fils de cuivre et une seconde puce dessous. Une bosse est soulevée ; deux faisceaux s'y croisent et tombent sur des cases différentes. À droite, le capteur entier, en petit, où un ventilateur apparaît tordu, et un plateau avec quatre petits cubes rouges et un gros.",
  caption: "Un morceau de 14 microns sur 10, agrandi plusieurs milliers de fois ; les hauteurs ne sont pas à l'échelle. Sur la petite puce, chaque ligne du ventilateur est dessinée à l'instant où elle est lue. Les graduations de la réglette sont espacées de 1,2 micron.",
  body: [`<g class="cm">`, ...BODY, `</g>`],
  paths: {
    c11: [[cx, cy, 60], [cx, cy, LZ + 8], [cx, cy, 0.4]],
    c12: [[4 * G + 8, 2 * G + 15, 36], [4 * G + 8, 2 * G + 15, ZF], [4 * G + 8, DY, -8]],
    c13: [[cx - 17, cy, 60], [cx - 4, cy, LZ + 6], [cx + 5, cy, 0.4], [cx + 17, cy, 60, "hide"], [cx + 4, cy, LZ + 6], [cx - 5, cy, 0.4]],
    c14: [[MX + 13, 78, ZB + 10], [MX + 22, 78, ZB + 10], [MX + 22, 87, ZB + 10], [MX + 13, 87, ZB + 10], [MX + 33, 83, ZB + 3], [MX + 58, 83, ZB + 10]],
    c15: [[AXX.x - 3, AXX.y, CZ + 1], [AXX.x - 3, AXX.y + 15, CZ + 1], [AXX.x + AXX.w * 0.6875, AXX.y + 15, CZ], [AXX.x + AXX.w * 0.6875, AXX.y + AXX.d + 5, CZ + 1]],
  },
  readouts: { c11: "2,4 µm · 12,6 M × 4 = 50,3 M", c12: "rouge passe · vert, bleu absorbés", c13: "écart ≈ 11 µm → + 47 µm", c14: "4 × 1,2 µm → 1 × 2,4 µm", c15: "1 152 × 3,26 µs = 3,75 ms" },
  holds: { c13: 1.4, c15: 1.6 },
  anchors: {
    microlens: Mid(2, 0, ZF + 7), "pixel-pitch": [70, DY + 9, ZB + 3], "colour-filters": Mid(3, 2, ZF), "quad-bayer": [MX + 58, 83, ZB + 10],
    "phase-detection": [cx + 5, cy + 5, 0.1], focus: [cx - 15, cy, 56], "rolling-shutter": [AXX.x + 30, AXX.y + 10, CZ], "column-adc": [AXX.x + 28, AXX.y + AXX.d + 4, CZ + 1],
  },
  extraLive: `
const bar = svg.querySelector('[data-rowbar]'), down = axisVector(P, [0, 1, 0]);
function phaseFrame({ index, d, total, calm }) {
  const t = index === 4 && !calm ? Math.max(0, Math.min(1, d / (total || 1))) : 0.375;
  bar.setAttribute('transform', 'translate(' + (down[0] * t * ${AXX.d - 1.5}).toFixed(2) + ' ' + (down[1] * t * ${AXX.d - 1.5}).toFixed(2) + ')');
}
`,
  extraCss: `<style>${CSS}
.hwf-figure .cm-si{fill:color-mix(in srgb,#7e86a8 55%,var(--anatomy-top))}.hwf-figure .cm-si2{fill:color-mix(in srgb,#7e86a8 34%,var(--anatomy-shade-3))}
.hwf-figure .cm-wire{fill:var(--anatomy-top)}.hwf-figure .cm-wire2{fill:var(--anatomy-shade-3)}
.hwf-figure .cm-bondlayer{fill:var(--anatomy-shade-3)}.hwf-figure .cm-bondlayer2{fill:var(--anatomy-shade-2)}
.hwf-figure .cm-logic{fill:color-mix(in srgb,#7e86a8 30%,var(--anatomy-top))}.hwf-figure .cm-logic2{fill:color-mix(in srgb,#7e86a8 16%,var(--anatomy-shade-3))}
.hwf-figure .cm-adc{fill:var(--anatomy-shade-2)}
.hwf-figure .cm-fin{fill:none;stroke:#e0a26c;stroke-width:1.6px}
.hwf-figure .cm-well{fill:color-mix(in srgb,#6fb6d6 60%,var(--anatomy-top))}
.hwf-figure .cm-trench{fill:var(--anatomy-shade-0)}
.hwf-figure .cm-frame{fill:var(--anatomy-shade-1)}
.hwf-figure .cm-dred{fill:#b8616a}.hwf-figure .cm-dgreen{fill:#65a07c}.hwf-figure .cm-dblue{fill:#6684c4}.hwf-figure .cm-dclear{fill:color-mix(in srgb,#a9cbe2 60%,var(--anatomy-top));opacity:.72}
.hwf-figure .cm-sheen{fill:#fff}.hwf-figure .cm-spark{fill:#fff;opacity:.9}
.hwf-figure .cm-domeedge{fill:none;stroke:#eef4fa;stroke-width:.7px}
.hwf-figure .cm-phg{fill:#8fe0a4}.hwf-figure .cm-phb{fill:#8fb0ff}
.hwf-figure .cm-pdl{fill:#8fb0ff}.hwf-figure .cm-pdr{fill:#ffe3a6}
.hwf-figure .cm-sky{fill:color-mix(in srgb,#8fb7d8 34%,var(--anatomy-top))}
.hwf-figure .cm-fan{fill:var(--anatomy-hi)}
.hwf-figure .cm-rowbar{fill:#ffb36b}
.hwf-figure .cm-redbox .iso-top{fill:#c8565c}.hwf-figure .cm-redbox .iso-shade[data-shade]{fill:#8f3f46}
.hwf-figure .cm-arrow{fill:var(--anatomy-hi)}
.hwf-figure .hwf-card[data-on] .cm-redbox .iso-top{fill:#ff7a7c}.hwf-figure .hwf-card[data-on] .cm-redbox .iso-shade[data-shade]{fill:#c8565c}
.hwf-figure .hwf-card[data-on] :is(.cm-dred){fill:#ff8f92}.hwf-figure .hwf-card[data-on] .cm-dgreen{fill:#8ff0ac}.hwf-figure .hwf-card[data-on] .cm-dblue{fill:#9db9ff}.hwf-figure .hwf-card[data-on] .cm-dclear{fill:#bfeaff}
.hwf-figure .hwf-card[data-on] .cm-domeedge{stroke:#fff;stroke-width:1.1px}
.hwf-figure .hwf-card[data-on] .cm-si,.hwf-figure .hwf-card[data-on] .cm-wire,.hwf-figure .hwf-card[data-on] .cm-logic{fill:var(--anatomy-lit-top)}
.hwf-figure .hwf-card[data-on] .cm-si2,.hwf-figure .hwf-card[data-on] .cm-wire2,.hwf-figure .hwf-card[data-on] .cm-logic2{fill:var(--anatomy-lit-shade)}
.hwf-figure .hwf-card[data-on] .cm-well{fill:#a5e6ff}
.hwf-figure .hwf-card[data-on] .cm-sky{fill:var(--anatomy-lit-top)}.hwf-figure .hwf-card[data-on] .cm-fan{fill:#f2fbff}
</style>`,
  en: {
    title: "The surface of the sensor",
    label: "A corner of the sensor, greatly enlarged and peeled in steps. At the back, rows of clear bumps tinted red, green and blue. Then a row of coloured resin tiles, with grains of light arriving on them. In front, the bare silicon, divided into small cells by walls. The cut edge shows the wells, the copper wires and a second chip below. One bump is lifted; two beams cross in it and fall on different cells. On the right, the whole sensor in small, on which a fan appears bent, and a dish with four small red cubes and one large.",
    caption: "A piece 14 microns by 10, enlarged several thousand times; heights are not to scale. On the small chip, each row of the fan is drawn at the instant it is read. The marks on the ruler are 1.2 microns apart.",
    readouts: { c11: "2.4 µm · 12.6 M × 4 = 50.3 M", c12: "red passes · green, blue absorbed", c13: "offset ≈ 11 µm → + 47 µm", c14: "4 × 1.2 µm → 1 × 2.4 µm", c15: "1,152 × 3.26 µs = 3.75 ms" },
  },
});
