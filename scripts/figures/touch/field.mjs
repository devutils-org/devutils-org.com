// Phase « Le champ » (e10–e14) of the touchscreen page journey, framed by ../journey.mjs.
// The screen cut across, its cut face turned to the reader: chassis, panel with its pixels and cathode,
// sealing layers, electrodes seen end-on, adhesive and glass. From left to right: a pair of electrodes left
// alone, a pair under the finger, a pair under a drop of water, and one electrode measured by itself. The
// other hand rests on the frame. On the right, capacitances as cubes of 0.1 pF: ten for a crossing, a
// thousand for the stray capacitance of a line. Heights are enlarged.
import { journey } from "../journey.mjs";
import { scene } from "./lib/common.mjs";

const W = 236, DP = 74, Z = { ch: -13, pn: 0, ca: 12, en: 14.5, el: 21, ad: 22.6, gl: 29, top: 62 };
const Q = 6.4, CX = 262, CY = 4; // the small cube, the place of the big one
const FX = 93, FY = 66;
const J = await journey({
  page: "touch", phase: "field",
  fit: [[-52, DP, Z.ch], [-52, 20, 40], [W, DP, Z.ch], [CX + 10 * Q, CY + 10 * Q + 32, Z.ch], [CX + 10 * Q, CY, Z.ch + 10 * Q], [FX, FY - 78, Z.top + 88]],
  azimuth: 68, elevation: 24, width: 760, height: 540, pad: 16,
});
const { k, P, at, S, L, D, poly, card, write, range, wrap, box, slab, cyl, top, outline, area, onX, onY, tube, curve, hull, finger, soft, CSS } = scene(J);
const F = DP; // the cut face
const on = (pts, y = F) => poly(pts.map(([x, z]) => [x, y, z]));
const layer = (z0, z1, tone = "hi", opt = {}) => slab(box(0, 0, W, DP, 0), z0, z1 - z0, tone, opt);

// ---------- what lies under the electrodes ----------
const chassis = wrap("tc-metal", slab(box(-54, 0, W + 54, DP, 4), Z.ch, Z.pn - Z.ch, "hi", { steps: 4, crease: "hi" }));
function panel() {
  const o = [layer(Z.pn, Z.ca, "hi", { crease: "mid" })], col = { r: [], g: [], b: [] };
  // on the cut face: the glass-like substrate, the drive transistors, then one emitter per pixel
  o.push(L(on([[0, 3.4], [W, 3.4]]), { tone: "lo" }));
  const n = 40, w = W / n;
  for (let i = 0; i < n; i++) {
    const x = i * w + 0.9, c = i % 2 ? "g" : i % 4 ? "b" : "r";
    col[c].push(poly([[x, F, 8.2], [x + w - 1.8, F, 8.2], [x + w - 1.8, F, 11.2], [x, F, 11.2]], true));
    o.push(`<path class="tc-pad" d="${poly([[x + 0.8, F, 4.6], [x + 2.6, F, 4.6], [x + 2.6, F, 6], [x + 0.8, F, 6]], true)}"/>`);
  }
  o.push(...Object.entries(col).map(([c, d]) => `<path class="fd-${c}" d="${d.join("")}"/>`));
  return o.join("");
}
const cathode = wrap("tc-light", layer(Z.ca, Z.en, "hi", { crease: "hi" }));
const seal = wrap("tc-clear", layer(Z.en, Z.el, "mid", { crease: "mid" }));

// ---------- the electrodes, end-on ----------
const PAIRS = [{ t: 8, r: 36 }, { t: 74, r: 102 }, { t: 140, r: 168 }], EW = 20, LONE = 206;
const bar = (x) => slab(box(x, 0, EW, DP, 0), Z.el, Z.ad - Z.el, "hi", { crease: "hi" });
const TXs = wrap("fd-tx", PAIRS.map((p) => bar(p.t)).join("")), RXs = wrap("fd-rx", PAIRS.map((p) => bar(p.r)).join("")), ONE = wrap("fd-tx", bar(LONE));
const glue = wrap("tc-clear", layer(Z.ad, Z.gl, "mid", { crease: "mid" }));
const glass = wrap("tc-clear fd-glass", layer(Z.gl, Z.top, "hi", { crease: "hi" }));
// stray capacitance: short lines from each electrode down to the cathode
const stray = L(PAIRS.flatMap((p) => [p.t, p.r]).map((x) => range(5, (i) => on([[x + 2 + i * 4, Z.el], [x + 2 + i * 4, Z.en]])).join("")).join(""), { tone: "hi" });

// ---------- the field ----------
const arc = (a, b, h, n = 26) => range(n + 1, (i) => { const t = (i / n) * Math.PI, m = (a + b) / 2, w = (b - a) / 2; return [m - w * Math.cos(t), Z.ad + h * Math.sin(t)]; });
const D0 = [1.5, 3.8, 6.6, 9.8, 13.4, 17.4], H0 = [5, 10, 17, 27, 40, 53];
const loops = (p, ds, hs) => ds.map((d, i) => on(arc(p.t + EW - d, p.r + d, hs[i])));
const line = (ds, cls = "") => `<path class="fd-line ${cls}" d="${ds.join("")}"/>`;
const bez = (a, b, c, d, n = 18) => range(n + 1, (i) => { const t = i / n, s = 1 - t; return [0, 1].map((q) => s ** 3 * a[q] + 3 * s * s * t * b[q] + 3 * s * t * t * c[q] + t ** 3 * d[q]); });
const [A, B, C] = PAIRS;
const free = line(loops(A, D0, H0)), kept = line(loops(B, D0.slice(0, 3), H0.slice(0, 3)));
// under the finger the outer loops end on the skin
const stolen = [9.8, 13.4, 17.4].map((d, i) => bez([B.t + EW - d, Z.ad], [B.t + EW - d - 2, Z.ad + 18], [FX + 9 - i * 9, Z.top - 16], [FX + 9 - i * 9, Z.top + 0.5 + i * 0.4]));
const taken = line(stolen.map((p) => on(p)), "fd-strong") + D(stolen.map((p) => at([p[p.length - 1][0], F, Z.top])), { size: 1.9, tone: "hi" });
// under the drop they are helped across
const helped = line([...loops(C, D0.slice(0, 3), H0.slice(0, 3)), ...[9, 12, 15, 18].flatMap((d, i) => [on(bez([C.t + EW - d, Z.ad], [C.t + EW - d, Z.ad + 16], [C.t + EW - d + 3, Z.top - 16], [C.t + EW - d + 3 - i * 0.6, Z.top])), on(bez([C.r + d - 3 + i * 0.6, Z.top], [C.r + d - 3, Z.top - 16], [C.r + d, Z.ad + 16], [C.r + d, Z.ad]))])]);
// one electrode by itself: its field spreads above the glass
const fan = line(range(7, (i) => { const q = (i - 3) / 3, x = LONE + EW / 2 + q * 8; return on(bez([x, Z.ad], [x + q * 3, Z.ad + 20], [x + q * 10, Z.top], [x + q * 17, Z.top + 26 - Math.abs(q) * 9])); }));
const fanEnds = D(range(7, (i) => { const q = (i - 3) / 3; return at([LONE + EW / 2 + q * 25, F, Z.top + 26 - Math.abs(q) * 9]); }), { size: 1.5, tone: "hi" });

// ---------- the drop ----------
function drop() {
  const cx = 164, cy = F - 13, R = 19, H = 13, z = Z.top, ring = (r, h) => range(32, (i) => at([cx + r * Math.cos((i / 32) * 2 * Math.PI), cy + r * 0.62 * Math.sin((i / 32) * 2 * Math.PI), z + h]));
  const all = range(9, (i) => { const a = (i / 8) * (Math.PI / 2); return ring(R * Math.cos(a) ** 0.8, H * Math.sin(a)); });
  const shell = k.pathOf(hull(all.flat()), true), a = at([cx - 8, cy, z + H * 0.72]), b = at([cx - 1, cy - 3, z + H * 0.93]);
  return `<path class="fd-drop" d="${shell}"/><path class="fd-base" d="${k.pathOf(ring(R * 0.93, 0.4), true)}"/>` + L(shell, { tone: "hi" }) + `<path class="fd-glint" d="M${a.map((v) => v.toFixed(1)).join(" ")}Q${(a[0] + 2).toFixed(1)} ${(b[1] - 1).toFixed(1)} ${b.map((v) => v.toFixed(1)).join(" ")}"/>`;
}

// ---------- the finger, the other hand, the way back ----------
const DIR = [0.06, -0.62, 0.72], S1 = 4.9;
const tap = finger([FX, FY, Z.top], DIR, S1, 27);
const patch = `<path class="fd-contact" d="${k.pathOf(range(33, (i) => at([FX + 20 * Math.cos((i / 32) * 2 * Math.PI), FY + 17 * Math.sin((i / 32) * 2 * Math.PI), Z.top])), true)}"/>`;
const T2 = [-30, 44, Z.pn], hand = finger(T2, [-0.42, -0.62, 0.62], 3.6, 22);
const pt = (p, d, t) => { const l = Math.hypot(...d); return p.map((v, i) => v + (d[i] / l) * t); };
const e1 = pt([FX, FY, Z.top + 24], DIR, 104), e2 = pt([T2[0], T2[1], T2[2] + 17], [-0.42, -0.62, 0.62], 58);
const back = curve([e1, [40, -46, 128], [-24, -20, 100], e2], 12);

// ---------- capacitances, as cubes of 0.1 pF ----------
const cubes = (() => {
  const z = Z.ch, s = 10 * Q, g = range(9, (i) => (i + 1) * Q);
  const big = slab(box(CX, CY, s, s, 0), z, s, "hi", { crease: "hi" }) + L(g.map((v) => on([[CX + v, z], [CX + v, z + s]], CY + s) + on([[CX, z + v], [CX + s, z + v]], CY + s) + poly([[CX + s, CY + v, z], [CX + s, CY + v, z + s]]) + poly([[CX + s, CY, z + v], [CX + s, CY + s, z + v]]) + top([[CX + v, CY], [CX + v, CY + s]], z + s) + top([[CX, CY + v], [CX + s, CY + v]], z + s)).join(""), { tone: "mid" });
  const y = CY + s + 24, one = (i, dz = 0, dx = 0) => slab(box(CX + i * Q + dx, y, Q, Q, 0), z + dz, Q, "hi", { crease: "hi" });
  const row = range(9, (i) => one(i)).join(""), ghost = L(poly([[CX + 9 * Q, y + Q, z], [CX + s, y + Q, z], [CX + s, y, z]]) + top([[CX + 9 * Q, y + Q], [CX + s, y + Q], [CX + s, y], [CX + 9 * Q, y]], z, true), { tone: "mid" });
  return { big: wrap("tc-metal", big), row: wrap("tc-light", row), ghost, gone: wrap("tc-light", one(9, 13, 0)), at: [CX + s - Q / 2, y + Q, z + 16], y };
})();

const BODY = [
  `<path class="iso-halo" d="${k.haloOf({ x: -54, y: 0, w: W + 54, d: DP, r: 4 }, Z.ch, 12, P)}"/>`,
  chassis, card("body-return", hand + `<path class="fd-body" d="${poly(back)}"/>`), panel(), card("panel-capacitance", cathode), seal,
  card("transmit-line", TXs), card("receive-line", RXs), card("self-capacitance", ONE), card("panel-capacitance", stray), glue,
  card("cover-glass", glass),
  card("mutual-capacitance", free + kept), card("water-rejection", helped), card("self-capacitance", fan + fanEnds),
  card("fingertip", patch + tap + taken), card("water-rejection", drop()),
  card("panel-capacitance", cubes.big), card("mutual-capacitance", cubes.row + cubes.ghost), card("mutual-capacitance fingertip", cubes.gone),
];
const face = (pts) => pts.map(([x, z]) => [x, F, z]);
write({
  file: "field", fig: "Fig 3", title: "Le champ et le doigt, en coupe",
  label: "Une tranche d'écran agrandie, face coupée vers le lecteur. De bas en haut : le châssis de métal, la dalle avec ses pixels rouges, verts et bleus, des électrodes vues par le bout, puis le verre épais. À gauche, des lignes de champ montent en boucles d'une électrode à sa voisine et dépassent du verre. Au milieu, un doigt posé sur le verre capte les plus hautes. À droite, une goutte d'eau les aide à passer. L'autre main touche le châssis. À côté, un gros cube fait de mille petits, et une rangée de dix dont un est retiré.",
  caption: "Une tranche d'écran, épaisseurs agrandies. De gauche à droite : deux électrodes seules, deux sous le doigt, deux sous une goutte, et une électrode mesurée seule. À droite, chaque petit cube vaut 0,1 picofarad : dix pour un croisement, dont le doigt en retire un, et mille pour le condensateur parasite d'une seule ligne. Le nombre de lignes de champ dessinées est indicatif.",
  body: [`<g class="fd">`, ...BODY, `</g>`],
  paths: {
    e10: face([[A.t + 4, Z.ad], ...arc(A.t + EW - 17.4, A.r + 17.4, 53).filter((_, i) => i % 2 === 0)]),
    e11: face(stolen[1].filter((_, i) => i % 2 === 0)),
    e12: [[cubes.at[0], cubes.at[1], Z.ch + Q], cubes.at, [CX + 5 * Q, cubes.y, Z.ch + Q], [CX + 5 * Q, CY + 10 * Q, Z.ch + 5 * Q]],
    e13: [[FX, FY, Z.top], [FX, FY - 20, Z.top + 40], ...back.filter((_, i) => i % 3 === 0), [T2[0], T2[1], T2[2] + 8], T2, [40, F, -6], [B.t + 10, F, -6]],
    e14: face([...bez([C.t + EW - 12, Z.ad], [C.t + EW - 12, Z.ad + 16], [C.t + EW - 9, Z.top - 16], [C.t + EW - 9, Z.top]).filter((_, i) => i % 3 === 0), [164, Z.top + 6], ...bez([C.r + 9, Z.top], [C.r + 9, Z.top - 16], [C.r + 12, Z.ad + 16], [C.r + 12, Z.ad]).filter((_, i) => i % 3 === 0)]),
  },
  readouts: { e10: "≈ 1 pF", e11: "1 pF → 0,9 pF", e12: "0,1 pF contre ≈ 100 pF", e13: "doigt → corps → châssis", e14: "goutte : la capacité monte" },
  holds: { e10: 1.4, e13: 1.5 },
  anchors: {
    "mutual-capacitance": [32, F, Z.top + 13], "transmit-line": [C.t + 8, F, Z.el + 0.8], "receive-line": [B.r + 12, F, Z.el + 0.8], fingertip: [FX - 6, FY - 14, Z.top + 44], "cover-glass": [W - 6, F, Z.top - 6],
    "panel-capacitance": [CX + 5 * Q, CY + 5 * Q, Z.ch + 10 * Q], "body-return": back[18], "water-rejection": [164, F - 13, Z.top + 12], "self-capacitance": [LONE + 26, F, Z.top + 20],
  },
  extraCss: `<style>${CSS}
.hwf-figure .fd-line{fill:none;stroke:color-mix(in srgb,var(--anatomy-hi) 72%,var(--anatomy-lo));stroke-width:1.1px;stroke-linecap:round}
.hwf-figure .fd-strong{stroke-width:1.6px}
.hwf-figure .fd-tx .iso-top,.hwf-figure .fd-tx .iso-shade[data-shade]{fill:color-mix(in srgb,var(--anatomy-top) 22%,var(--anatomy-hi))}
.hwf-figure .fd-rx .iso-top,.hwf-figure .fd-rx .iso-shade[data-shade]{fill:color-mix(in srgb,var(--anatomy-top) 58%,var(--anatomy-hi))}
.hwf-figure .fd-glass .iso-top,.hwf-figure .fd-glass .iso-fill,.hwf-figure .fd-glass .iso-shade{fill-opacity:.26}
.hwf-figure .fd-r{fill:var(--anatomy-red)}
.hwf-figure .fd-g{fill:var(--anatomy-green)}
.hwf-figure .fd-b{fill:var(--anatomy-blue)}
.hwf-figure .fd-body{fill:none;stroke:var(--anatomy-hi);stroke-width:1.5px;stroke-dasharray:1.5 6;stroke-linecap:round}
.hwf-figure .fd-contact{fill:var(--anatomy-shade-0);fill-opacity:.6}
.hwf-figure .fd-drop{fill:color-mix(in srgb,var(--anatomy-blue) 40%,var(--anatomy-top));fill-opacity:.62}
.hwf-figure .fd-base{fill:none;stroke:var(--anatomy-mid);stroke-width:.6px}
.hwf-figure .fd-glint{fill:none;stroke:var(--anatomy-hi);stroke-width:1.8px;stroke-linecap:round}
.hwf-figure .hwf-card[data-on] .fd-line,.hwf-figure .hwf-card[data-on] .fd-body{stroke:var(--anatomy-lit);stroke-width:1.9px}
.hwf-figure .hwf-card[data-on] .fd-tx .iso-top,.hwf-figure .hwf-card[data-on] .fd-tx .iso-shade[data-shade]{fill:var(--anatomy-lit)}
.hwf-figure .hwf-card[data-on] .fd-rx .iso-top,.hwf-figure .hwf-card[data-on] .fd-rx .iso-shade[data-shade]{fill:color-mix(in srgb,var(--anatomy-lit) 45%,var(--anatomy-lit-top))}
.hwf-figure .hwf-card[data-on] .fd-drop{fill:var(--anatomy-lit-top)}
</style>`,
  en: {
    title: "The field and the finger, cut open",
    label: "A slice of screen enlarged, its cut face turned to the reader. From bottom to top: the metal chassis, the panel with its red, green and blue pixels, electrodes seen end-on, then the thick glass. On the left, field lines rise in loops from one electrode to its neighbour and poke out of the glass. In the middle, a finger resting on the glass catches the highest ones. On the right, a drop of water helps them across. The other hand touches the chassis. Beside it, a large cube made of a thousand small ones, and a row of ten with one removed.",
    caption: "A slice of screen, with heights enlarged. From left to right: two electrodes left alone, two under the finger, two under a drop, and one electrode measured by itself. On the right, each small cube is worth 0.1 picofarad: ten for a crossing, of which the finger removes one, and a thousand for the stray capacitance of a single line. The number of field lines drawn is only indicative.",
    readouts: { e10: "≈ 1 pF", e11: "1 pF → 0.9 pF", e12: "0.1 pF against ≈ 100 pF", e13: "finger → body → chassis", e14: "drop: the capacitance rises" },
  },
});
