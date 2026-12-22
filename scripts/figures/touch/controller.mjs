// Phase « La puce tactile » (e15–e19) of the touchscreen page journey, framed by ../journey.mjs.
// Behind on the left, one round of the grid in relief: sixteen lanes, each with its burst of pulses in turn.
// Behind on the right, the touch chip with its lid off, on its ribbon: output stages, amplifiers, converters,
// memories and logic. In front, the counts of the 49 crossings around the finger, as bars: at rest, measured,
// then the difference with its sums per column and per row and the centre they give; last, the map of a larger
// screen where a palm lies beside two moving fingertips.
import { journey } from "../journey.mjs";
import { scene } from "./lib/common.mjs";

const RX = 0, RY = 0, CX = 118, CY = 2, TY = 90, PT = 5.6, TS = 7 * PT + 4; // raster, chip, trays
const J = await journey({
  page: "touch", phase: "controller",
  fit: [[RX - 4, 60, 0], [RX, RY - 2, 10], [CX + 92, CY - 6, 1], [CX + 92, CY + 68, 0], [234, TY + 2, 6], [234, TY + 56, 0], [0, TY + TS, 0], [0, TY, 30]],
  azimuth: 65, elevation: 36, width: 760, height: 540, pad: 16,
});
const { k, P, at, S, L, D, poly, card, write, range, wrap, box, slab, cyl, top, outline, area, onX, onY, tube, curve, CSS } = scene(J);

// ---------- one round of the grid ----------
const RW = 100, RD = 62, LP = RD / 16;
function raster() {
  const base = slab(box(RX - 3, RY - 3, RW + 6, RD + 6, 3), 0, 2.4, "hi", { steps: 4, crease: "hi" });
  const lanes = [], waves = [], n = 4, H = 8;
  for (let j = 0; j < 16; j++) {
    const y = RY + (j + 0.5) * LP, t0 = RX + (j / 16) * RW, w = RW / 16, q = w / n;
    lanes.push(top([[RX, y], [t0, y]], 2.4), top([[t0 + w, y], [RX + RW, y]], 2.4));
    const prof = range(n, (i) => [[t0 + i * q, 0], [t0 + i * q, H], [t0 + (i + 0.5) * q, H], [t0 + (i + 0.5) * q, 0]]).flat();
    const pts = [...prof, [t0 + w, 0]];
    waves.push(`<path class="ct-wall" d="${poly([...pts, [t0, 0]].map(([x, z]) => [x, y, 2.4 + z]), true)}"/>` + L(poly(pts.map(([x, z]) => [x, y, 2.4 + z])), { tone: "hi" }));
  }
  const ticks = range(17, (i) => top([[RX + (i / 16) * RW, RY + RD + 0.4], [RX + (i / 16) * RW, RY + RD + (i % 4 ? 1.6 : 2.6)]], 2.4)).join("");
  return card("scan-rate", base + L(lanes.join(""), { tone: "mid" }) + L(ticks, { tone: "hi" })) + card("drive-signal", waves.join(""));
}

// ---------- the chip, lid off ----------
function chip() {
  const W = 78, H = 62, z0 = 0, o = [], x = CX, y = CY;
  const flex = wrap("ct-flex", slab(box(x - 12, y - 6, W + 24, H + 12, 2), z0, 1, "hi", { crease: "hi" }));
  const tr = [];
  for (let i = 0; i < 16; i++) tr.push(top([[x - 12, y + 6 + i * 3.3], [x + 1, y + 6 + i * 3.3]], 1));
  for (let i = 0; i < 18; i++) { tr.push(top([[x + 6 + i * 3.9, y - 6], [x + 6 + i * 3.9, y + 1]], 1)); tr.push(top([[x + 6 + i * 3.9, y + H - 1], [x + 6 + i * 3.9, y + H + 6]], 1)); }
  for (let i = 0; i < 6; i++) tr.push(top([[x + W, y + 22 + i * 3.4], [x + W + 12, y + 22 + i * 3.4]], 1));
  o.push(flex, L(tr.join(""), { tone: "mid" }));
  o.push(slab(box(x, y, W, H, 2), 1, 3.4, "hi", { crease: "hi", steps: 3 }));
  const dx = x + 5, dy = y + 5, dw = W - 10, dh = H - 10, z = 5.6;
  o.push(wrap("ct-die", slab(box(dx, dy, dw, dh, 0.6), 4.4, z - 4.4, "hi", { crease: "hi" })));
  // bond pads and wires around the die
  const pads = [...range(16, (i) => [dx + 0.9, dy + 3 + i * 3]), ...range(18, (i) => [dx + 4 + i * 3.5, dy + 0.9]), ...range(18, (i) => [dx + 4 + i * 3.5, dy + dh - 0.9])];
  o.push(D(pads.map(([a, b]) => at([a, b, z])), { size: 0.8, tone: "hi" }));
  // logic: a sea of gates between two memories
  const lg = box(dx + 41, dy + 16, 22, 20, 0.4), hatch = (b, n, m) => L(range(n - 1, (i) => top([[b.x + ((i + 1) * b.w) / n, b.y], [b.x + ((i + 1) * b.w) / n, b.y + b.d]], z + 0.8)).join("") + range(m - 1, (i) => top([[b.x, b.y + ((i + 1) * b.d) / m], [b.x + b.w, b.y + ((i + 1) * b.d) / m]], z + 0.8)).join(""), { tone: "lo" });
  const mem = [box(dx + 29, dy + 16, 10, 9.4, 0.3), box(dx + 29, dy + 26.6, 10, 9.4, 0.3)];
  for (const b of [...mem]) o.push(slab(b, z, 0.8, "hi", { crease: "mid" }), hatch(b, 8, 6));
  o.push(wrap("tc-metal", slab(lg, z, 0.8, "hi", { crease: "hi" })), L(range(9, (i) => top([[lg.x + 1.5, lg.y + 2 + i * 2], [lg.x + 6 + ((i * 7) % 13), lg.y + 2 + i * 2]], z + 0.8) + top([[lg.x + 9 + ((i * 7) % 13), lg.y + 2 + i * 2], [lg.x + 20.5, lg.y + 2 + i * 2]], z + 0.8)).join(""), { tone: "mid" }));
  const drive = [];
  for (let i = 0; i < 16; i++) drive.push(slab(box(dx + 3, dy + 3 + i * 3 - 1.1, 6, 2.2, 0), z, 1.4, "hi", { crease: "mid" }));
  const body = card("touch-controller", o.join("") + drive.join(""));
  // 36 amplifiers: triangles with their capacitor, in two rows; then the converters
  const amp = (b, s) => range(18, (i) => { const a = dx + 12.5 + i * 3.02, r = 1.25, q = [[a - r, b], [a + r, b], [a, b + s * 3.4]]; return S(k.extrude(s > 0 ? q : [...q].reverse(), z, 1.3, P, { convex: true }), { tone: "hi", crease: "hi" }); }).join("");
  const adc = (b) => range(9, (i) => { const a = dx + 11.4 + i * 6.04, w = 5.2; return slab(box(a, b, w, 4.4, 0.2), z, 0.9, "hi", { crease: "mid" }) + L(range(5, (n) => top([[a + 0.7, b + 0.6 + n * 0.8], [a + 0.7 + [4, 3, 2.2, 1.6, 1][n], b + 0.6 + n * 0.8]], z + 0.9)).join(""), { tone: "hi" }); }).join("");
  const front = dy + dh - 3.2;
  return body + card("charge-amplifier", wrap("tc-light", amp(dy + 3.2, 1))) + card("touch-adc", wrap("tc-metal", adc(dy + 9))) + card("touch-adc", wrap("tc-metal", adc(front - 10.2))) + card("charge-amplifier", wrap("tc-light", amp(front, -1)));
}

// ---------- maps of counts ----------
const G = [[0, 0, 1, 1, 1, 0, 0], [0, 3, 14, 23, 11, 1, 0], [1, 14, 79, 128, 60, 8, 0], [1, 23, 130, 209, 98, 13, 1], [1, 11, 62, 100, 47, 6, 0], [0, 2, 9, 14, 6, 1, 0], [0, 0, 0, 1, 0, 0, 0]];
const REST = G.map((r, j) => r.map((_, i) => 2000 + (i === 3 && j === 3 ? 0 : ((i * 37 + j * 53) % 9) * 9 - 36)));
const tray = (x, y, w, d) => slab(box(x, y, w, d, 1.6), 0, 2, "hi", { crease: "hi", steps: 3 });
const ZT = 2;
function map(x, y, val, scale, tint = () => "") {
  const cells = [];
  for (let j = 0; j < 7; j++) for (let i = 0; i < 7; i++) cells.push([i, j]);
  return cells.sort((a, b) => a[0] + a[1] - b[0] - b[1]).map(([i, j]) => { const v = val[j][i], h = Math.max(0.35, v * scale); return wrap(tint(v), slab(box(x + 2 + i * PT + 0.35, y + 2 + j * PT + 0.35, PT - 0.7, PT - 0.7, 0), ZT, h, "hi", { crease: "hi" })); }).join("");
}
const tint = (v) => `ct-h${v > 150 ? 4 : v > 90 ? 3 : v > 40 ? 2 : v > 8 ? 1 : 0}`;
const X = [0, 54, 112], HB = 25 / 2000, HD = 26 / 209;
const raw = REST.map((r, j) => r.map((v, i) => v - G[j][i]));
const rest = card("baseline", tray(X[0], TY, TS, TS) + map(X[0], TY, REST, HB, () => "ct-h1"));
const meas = card("heat-map", tray(X[1], TY, TS, TS) + map(X[1], TY, raw, HB, (v) => `ct-h${v < 1850 ? 4 : v < 1925 ? 3 : 1}`));
const diff = card("heat-map", tray(X[2], TY, TS, TS) + map(X[2], TY, G, HD, tint));
// sums per column and per row, and the centre they give
const mark = (() => {
  const x = X[2], u = x + 2 + (569 / 67.5 - 5) * PT, v = TY + 2 + (1962 / (2400 / 36) - 26) * PT, col = [271, 437, 205], row = [267, 437, 209], s = 13 / 437, o = [];
  const y1 = TY + TS + 3, x1 = x + TS + 3;
  o.push(slab(box(x + 2 + 2 * PT, y1, 3 * PT, 5, 0.6), 0, 1, "mid"), slab(box(x1, TY + 2 + 2 * PT, 5, 3 * PT, 0.6), 0, 1, "mid"));
  const r3 = row.map((q, i) => wrap("tc-light", slab(box(x1 + 0.7, TY + 2 + (2 + i) * PT + 0.6, 3.6, PT - 1.2, 0), 1, q * s, "hi", { crease: "hi" }))).join("");
  const c3 = col.map((q, i) => wrap("tc-light", slab(box(x + 2 + (2 + i) * PT + 0.6, y1 + 0.7, PT - 1.2, 3.6, 0), 1, q * s, "hi", { crease: "hi" }))).join("");
  const zt = ZT + 26, pin = `<path class="ct-dash" d="${poly([[u, v, zt + 12], [u, y1 + 2.5, zt + 12], [u, y1 + 2.5, 1 + 437 * s]])}${poly([[u, v, zt + 12], [x1 + 2.5, v, zt + 12], [x1 + 2.5, v, 1 + 437 * s]])}"/>`;
  const rod = L(poly([[u, v, zt], [u, v, zt + 12]]), { tone: "hi" }), [bx, by] = at([u, v, zt + 12]);
  return { svg: card("centroid", o.join("") + r3 + c3 + pin + rod + `<circle class="ct-ball" cx="${bx.toFixed(1)}" cy="${by.toFixed(1)}" r="3.4"/>`), u, v, zt: zt + 12, y1, x1 };
})();

// ---------- a larger map: a palm and two fingertips ----------
const PX = 178, PC = 2.9, NX = 18, NY = 17;
const palm = (() => {
  const g = (i, j, a, b, s, t, h) => h * Math.exp(-(((i - a) / s) ** 2 + ((j - b) / t) ** 2));
  const val = (i, j) => { const p = Math.max(0, Math.min(11, 15 * Math.exp(-((((i - 11.6) / 4.7) ** 2 + ((j - 11.6) / 4) ** 2) ** 1.5)) + g(i, j, 7.4, 14.6, 2, 1.8, 7) - g(i, j, 12, 11.4, 1.7, 1.4, 5))); return [p, g(i, j, 4.3, 3.2, 1.15, 1.15, 13) + g(i, j, 11, 3.4, 1.15, 1.15, 12)]; };
  const base = tray(PX, TY + 2, NX * PC + 3, NY * PC + 3), hand = [], tips = [], all = [];
  for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) { const [p, f] = val(i + 0.5, j + 0.5), h = Math.max(p, f); if (h > 0.7) all.push([i, j, h, p >= f ? "palm" : "tip"]); }
  const grid = L(range(NX + 1, (i) => top([[PX + 1.5 + i * PC, TY + 3.5], [PX + 1.5 + i * PC, TY + 3.5 + NY * PC]], ZT)).join("") + range(NY + 1, (j) => top([[PX + 1.5, TY + 3.5 + j * PC], [PX + 1.5 + NX * PC, TY + 3.5 + j * PC]], ZT)).join(""), { tone: "lo" });
  for (const [i, j, h, kind] of all.sort((a, b) => a[0] + a[1] - b[0] - b[1])) (kind === "palm" ? hand : tips).push(wrap(kind === "palm" ? "ct-h1" : tint(h * 16), slab(box(PX + 1.5 + i * PC + 0.2, TY + 3.5 + j * PC + 0.2, PC - 0.4, PC - 0.4, 0), ZT, h, "hi", { crease: "mid" })));
  // where each fingertip was in the previous rounds
  const pos = (i, j, z = ZT) => [PX + 1.5 + i * PC, TY + 3.5 + j * PC, z], trail = [[[1, 9.4], [1.4, 7.6], [2.2, 6], [3.2, 4.4]], [[17, 1], [15.8, 1.5], [14.5, 2.1], [13, 2.8]]];
  const tr = trail.map((t) => `<path class="ct-dash" d="${poly(t.map(([i, j]) => pos(i, j)))}"/>` + L(t.map(([i, j]) => k.ring(...pos(i, j).slice(0, 2), 1.5, ZT, P, 14)).join(""), { tone: "hi" })).join("");
  const rings = [[4.3, 3.2], [11, 3.4]].map(([a, b]) => `<path class="ct-ring" d="${k.ring(...pos(a, b).slice(0, 2), 7, ZT + 15.5, P, 30)}"/>`).join("");
  return { base: card("palm-rejection finger-tracking", base + grid), tr: card("finger-tracking", tr), tips: card("finger-tracking", tips.join("") + rings), hand: card("palm-rejection", hand.join("")), top: pos(13, 14.6, ZT + 4), tip: pos(4.3, 3.2, ZT + 15), t2: pos(11, 3.4, ZT + 14), trail: trail[0].map(([i, j]) => pos(i, j)) };
})();

// ---------- the way from one to the next ----------
const link = (pts) => `<path class="ct-dash" d="${poly(pts)}"/>`;
const mid = TY + TS / 2;
const flow = link([[RX + RW + 3, 31, 0], [CX - 12, 31, 0]]) + link([[CX + 39, CY + 68, 0], [CX + 39, 80, 0], [X[1] + TS / 2, 80, 0], [X[1] + TS / 2, TY, 0]]) + link([[X[0] + TS, mid, 0], [X[1], mid, 0]]) + link([[X[1] + TS, mid, 0], [X[2], mid, 0]]) + link([[X[2] + TS + 8, mid, 0], [PX, mid, 0]]);
const halo = [[RX - 3, RY - 3, RW + 6, RD + 6], [CX - 12, CY - 6, 102, 74], ...X.map((x) => [x, TY, TS, TS]), [PX, TY + 2, NX * PC + 3, NY * PC + 3]].map(([x, y, w, d]) => k.haloOf({ x, y, w, d, r: 2 }, 0, 8, P)).join("");
const BODY = [`<path class="iso-halo" d="${halo}"/>`, flow, raster(), chip(), rest, meas, diff, mark.svg, palm.base, palm.tr, palm.tips, palm.hand];
const zd = 7, dxC = CX + 5, dyC = CY + 5;
write({
  file: "controller", fig: "Fig 4", title: "Dans la puce tactile",
  label: "Au fond à gauche, seize couloirs portent chacun un petit train de créneaux, décalés en escalier. Au fond à droite, une puce sans son capot, posée sur un ruban : des rangées de petits triangles et de rectangles rayés entourent des blocs de mémoire et de calcul. Devant, trois plateaux de quarante-neuf barres : le premier est plat, le deuxième est creusé au milieu, le troisième montre un pic surmonté d'un repère, avec trois barres de somme sur deux côtés. À droite, un plateau plus grand montre une large bosse et deux petits pics suivis de leur trace.",
  caption: "Au fond, un tour de grille : les seize lignes émettent l'une après l'autre, et la puce écoute. Devant, les mesures autour du doigt : au repos, sous le doigt, puis leur différence, dessinée avec une échelle plus grande. Les barres sur les côtés sont les sommes par colonne et par rangée, d'où sort le centre. Le dernier plateau est un autre moment : une paume posée et deux doigts qui bougent.",
  body: [`<g class="ct">`, ...BODY, `</g>`],
  paths: {
    e15: [[RX, RY + LP / 2, 9], [RX + RW, RY + 15.5 * LP, 9], [RX + RW + 3, 31, 0], [CX - 12, 31, 1], [CX + 3, 31, 5]],
    e16: [[CX + 45, CY - 6, 1], [CX + 45, CY + 6, 6], [dxC + 40, dyC + 5, zd], [dxC + 40, dyC + 11, zd], [dxC + 50, dyC + 26, zd]],
    e17: [[X[0] + TS / 2, mid, ZT + 24], [X[1] + TS / 2, mid, ZT + 22], [X[2] + TS / 2, mid, ZT + 27]],
    e18: [[mark.x1 + 2.5, mark.v, 14], [mark.x1 + 2.5, mark.v, mark.zt], [mark.u, mark.v, mark.zt], [mark.u, mark.v, mark.zt]],
    e19: [...palm.trail, palm.tip],
  },
  readouts: { e15: "16 lignes en 2,7 ms", e16: "36 lignes écoutées à la fois", e17: "2 000 − 1 791 = 209", e18: "x = 569, y = 1 962", e19: "un numéro par doigt" },
  holds: { e15: 1.5, e17: 1.4 },
  anchors: {
    "scan-rate": [RX + 12, RY + RD - 6, 2.4], "drive-signal": [RX + 56, RY + 8.6 * LP, 8.4], "touch-controller": [dxC + 52, dyC + 26, zd], "charge-amplifier": [dxC + 30, dyC + dhOf() - 5, zd], "touch-adc": [dxC + 14, dyC + 11, zd],
    baseline: [X[0] + TS / 2, mid, ZT + 22], "heat-map": [X[1] + TS / 2, mid, ZT + 22], centroid: [mark.u, mark.v, mark.zt], "palm-rejection": palm.top, "finger-tracking": palm.t2,
  },
  extraCss: `<style>${CSS}
.hwf-figure .ct-wall{fill:color-mix(in srgb,var(--anatomy-top) 45%,var(--anatomy-hi));fill-opacity:.75}
.hwf-figure .ct-flex .iso-top{fill:var(--anatomy-shade-3)}
.hwf-figure .ct-die .iso-top{fill:color-mix(in srgb,var(--anatomy-top) 86%,var(--anatomy-blue))}
.hwf-figure .ct-dash{fill:none;stroke:var(--anatomy-mid);stroke-width:1px;stroke-dasharray:3 3}
.hwf-figure .ct-ball{fill:var(--anatomy-red);stroke:var(--anatomy-hi);stroke-width:.8px}
.hwf-figure .ct-ring{fill:none;stroke:var(--anatomy-hi);stroke-width:1.2px}
${[92, 74, 56, 38, 18].map((n, i) => `.hwf-figure .ct-h${i} .iso-top{fill:color-mix(in srgb,var(--anatomy-top) ${n}%,var(--anatomy-hi))}
.hwf-figure .ct-h${i} .iso-shade[data-shade="2"],.hwf-figure .ct-h${i} .iso-shade[data-shade="3"]{fill:color-mix(in srgb,var(--anatomy-top) ${Math.min(100, n + 18)}%,var(--anatomy-hi))}
.hwf-figure .hwf-card[data-on] .ct-h${i} .iso-top{fill:color-mix(in srgb,var(--anatomy-lit-top) ${n}%,var(--anatomy-lit))}
.hwf-figure .hwf-card[data-on] .ct-h${i} .iso-shade[data-shade="2"],.hwf-figure .hwf-card[data-on] .ct-h${i} .iso-shade[data-shade="3"]{fill:color-mix(in srgb,var(--anatomy-lit-shade) ${Math.min(100, n + 10)}%,var(--anatomy-lit))}`).join("\n")}
.hwf-figure .hwf-card[data-on] .ct-wall{fill:color-mix(in srgb,var(--anatomy-lit-top) 40%,var(--anatomy-lit))}
.hwf-figure .hwf-card[data-on] .ct-die .iso-top{fill:var(--anatomy-lit-shade)}
.hwf-figure .hwf-card[data-on] .ct-dash,.hwf-figure .hwf-card[data-on] .ct-ring{stroke:var(--anatomy-lit)}
</style>`,
  en: {
    title: "Inside the touch chip",
    label: "At the back on the left, sixteen lanes each carry a short train of pulses, stepped like a staircase. At the back on the right, a chip without its lid, on a ribbon: rows of small triangles and striped rectangles surround blocks of memory and logic. In front, three trays of forty-nine bars: the first is flat, the second is hollowed in the middle, the third shows a peak topped by a marker, with three sum bars on two of its sides. On the right, a larger tray shows a wide hump and two small peaks followed by their trail.",
    caption: "At the back, one round of the grid: the sixteen lines transmit one after another, and the chip listens. In front, the measurements around the finger: at rest, under the finger, then their difference, drawn at a larger scale. The bars on the sides are the sums per column and per row, which give the centre. The last tray is another moment: a resting palm and two moving fingers.",
    readouts: { e15: "16 lines in 2.7 ms", e16: "36 lines heard at once", e17: "2,000 − 1,791 = 209", e18: "x = 569, y = 1,962", e19: "one number per finger" },
  },
});
function dhOf() { return 52; }
