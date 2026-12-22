// Phase « De l'onde aux bits » (w16–w20) of the Wi-Fi page journey, drawn with the anatomy skill,
// framed by ../journey.mjs.
// The object: a museum model of what the main chip computes, on its plinth, read as a loop. Along
// the back, from left to right: the samples of the two antennas as metal pins on two rails (the
// repeated pattern of the preamble, the guard, one symbol), a standing board strung with the wires
// of a fast Fourier transform, and the tones that come out as two combs of rods, one with a dip. At
// the right end the equaliser: four adjustable weights crossed two by two. Then back toward the
// left along the front: the combs made level, the two constellation boards (32 × 32 places each,
// one marker), and the parity board of the error-correcting code, 24 columns by 4 rows.
import { journey } from "../journey.mjs";
import { tools, CSS } from "./parts/kit.js";

const PL = { x: -14, y: -16, w: 388, d: 172, r: 8 }, PT = 8;
const RAIL = [2, 24]; // the two antennas
const FFT = { x: 172, y: 10, w: 84, h: 66 };
const TON = { x: 272, n: 26, p: 3.2 };
const EQ = { x: 318, y: 58 };
const CO = [{ x: 206, y: 122 }, { x: 130, y: 122 }], CS = 62;
const LD = { x: -2, y: 122, w: 118, h: 50 };

const J = await journey({
  page: "wifi", phase: "baseband",
  fit: [[PL.x, PL.y, 0], [PL.x + PL.w, PL.y, 0], [PL.x, PL.y + PL.d, -10], [PL.x + PL.w, PL.y + PL.d, -10], [0, 0, 46], [FFT.x, FFT.y, 90], [FFT.x + FFT.w, FFT.y, 88]],
  azimuth: 57, elevation: 38, height: 540, pad: 12,
});
const { k, P, at, S, L, D, poly, card } = J;
const T = tools(J);
const { range, g, slab, cyl, onX, onY, onZ, fill, shade, line, cable, bend, paint, box } = T;

const plinth = () => [
  `<path class="iso-halo" d="${k.haloOf(PL, -10, PT, P)}"/>`,
  S(k.slabOf({ ...PL, r: 8 }, -10, 8, P, 6), { tone: "mid", crease: "lo" }),
  S(k.slabOf(k.insetPlan(PL, 3), -2, PT + 2, P, 6, 1.4), { tone: "hi", crease: "lo" }),
  L(k.planOutline(k.insetPlan(PL, 9), PT, P, 6), { tone: "mid" }),
  D([[2, -10], [358, -10], [2, 150], [358, 150]].map(([x, y]) => at([x - 6 + (x > 9 ? 6 : 0), y, PT])), { size: 1.2, tone: "mid" }),
].join("");

// a groove engraved in the plinth, that the light follows
const groove = (ids, pts) => card(ids, `<path class="wf-gr0" d="${line(pts, PT)}"/><path class="wf-gr1" d="${line(pts, PT)}"/>`);

// ---------- the samples ----------
const PRE = 24, GU = 5, SY = 26, SP = 2.9;
const short = [0.2, 0.9, 0.55, -0.6, -0.95, -0.1];
const sym = (i, n) => 0.45 * Math.sin(i * 0.9 + n) + 0.35 * Math.sin(i * 2.1 + 2 * n) + 0.28 * Math.sin(i * 0.37 + 1 + n);
function samples() {
  const it = [];
  RAIL.forEach((y, n) => {
    const total = PRE + GU + SY, x0 = 2;
    it.push(box(x0 - 3, y - 4, PT, total * SP + 6, 8, 3, slab({ x: x0 - 3, y: y - 4, w: total * SP + 6, d: 8, r: 1 }, PT, 3, "hi", { r: 1 })));
    const zone = (a, b, cls, ids) => card(ids, fill(cls, onZ(PT + 3, x0 + a * SP - 0.6, y - 3, x0 + b * SP - 0.8, y + 3)) + L(onZ(PT + 3, x0 + a * SP - 0.6, y - 3, x0 + b * SP - 0.8, y + 3), { tone: "mid" }));
    it.push(box(x0 - 3, y - 4, PT + 3, total * SP + 6, 8, 0.01, zone(0, PRE, "deep", "preamble") + zone(PRE, PRE + GU, "goldf", "guard-interval") + zone(PRE + GU, total, "deep", "ofdm fft")));
    range(total, (i) => {
      const s = i - PRE - GU;
      const v = i < PRE ? (n ? 0.8 : 1) * (i < 14 ? short[i % 6] : [0.7, -0.3, 0.2, -0.8, 0.9][i % 5]) : sym(s < 0 ? SY + s : s, n * 1.3);
      const h = 15 + 13 * v, x = x0 + i * SP;
      const ids = i < PRE ? "preamble" : s < 0 ? "guard-interval" : "ofdm fft";
      it.push(box(x, y - 1, PT + 3.01, 1.7, 2, 30, card(ids, g(s < 0 && i >= PRE ? "gold" : "pin", slab({ x, y: y - 1, w: 1.7, d: 2 }, PT + 3, h, "hi", { r: 0, crease: "none" })))));
    });
  });
  // the copy: a brass bracket from the end of the symbol to the guard
  const y = RAIL[1] + 8, a = 2 + (PRE + 2.5) * SP, b = 2 + (PRE + GU + SY - 2.5) * SP;
  const br = card("guard-interval", `<path class="wf-brass" d="${line([[a, y - 3], [a, y + 4], [b, y + 4], [b, y - 3]], PT)}"/>` + D([at([a, y - 3, PT]), at([b, y - 3, PT])], { size: 1.6, tone: "hi" }));
  return br + paint(it);
}

// ---------- the Fourier transform board ----------
function fft() {
  const { x, y, w, h } = FFT, z = PT, f = y + 5, N = 16, st = 4;
  const px = (s) => x + 9 + (s * (w - 18)) / st, pz = (i) => z + 8 + (i * (h - 12)) / (N - 1);
  const out = [slab({ x: x - 4, y: y - 5, w: w + 8, d: 16, r: 1.5 }, z, 3, "hi", { r: 1.5 }), slab({ x, y, w, d: 5 }, z + 3, h, "hi", { r: 0.6, bevel: 0.5 })];
  out.push(fill("deep", onY(f, x + 3, z + 5, x + w - 3, z + h)), L(onY(f, x + 3, z + 5, x + w - 3, z + h), { tone: "mid" }));
  const st1 = [], st2 = [];
  range(st, (s) => range(N, (i) => { const d = 1 << (st - 1 - s), j = i ^ d; const l = poly([[px(s), f, pz(i)], [px(s + 1), f, pz(j)]]); (i < j ? st1 : st2).push(l); st1.push(poly([[px(s), f, pz(i)], [px(s + 1), f, pz(i)]])); }));
  out.push(`<path class="wf-th" d="${st1.join("")}"/><path class="wf-th wf-th2" d="${st2.join("")}"/>`);
  out.push(D(range(st + 1, (s) => range(N, (i) => at([px(s), f, pz(i)]))).flat(), { size: 1.05, tone: "hi" }));
  for (const [a, b] of [[x + 1.6, z + 5], [x + w - 1.6, z + 5], [x + 1.6, z + h + 0.6], [x + w - 1.6, z + h + 0.6]]) out.push(D([at([a, f, b])], { size: 0.8, tone: "mid" }));
  return card("fft", out.join(""));
}

// ---------- the tones ----------
const PIL = [4, 11, 18, 24];
const dip = (i, n) => (n ? 0.75 + 0.25 * Math.sin(i * 0.35 + 2) : 1 - 0.8 * Math.exp(-((i - 15) ** 2) / 14) - 0.1 * Math.sin(i * 0.5));
function comb(x0, y, h, ids, pid) {
  const it = [], len = TON.n * TON.p;
  it.push(box(x0 - 3, y - 4, PT, len + 5, 8, 3, slab({ x: x0 - 3, y: y - 4, w: len + 5, d: 8 }, PT, 3, "hi", { r: 1 })));
  range(TON.n, (i) => { const x = x0 + i * TON.p, p = PIL.includes(i); it.push(box(x - 1, y - 1, PT + 3, 2, 2, 60, card(p ? pid : ids, g(p ? "gold" : "pin", cyl(x, y, 1, PT + 3, h(i), "hi", "none", 10) + (p ? cyl(x, y, 1.8, PT + 3 + h(i), 2.6, "hi", "none", 14) : ""))))); });
  return paint(it);
}
function tones() {
  // the channel curve, a wire that follows the tops of the pilots
  const curve = (n) => card("channel-estimation", `<path class="wf-brass" d="${poly(range(61, (j) => { const i = (j / 60) * (TON.n - 1); return [TON.x + i * TON.p, RAIL[n], PT + 5.6 + 40 * dip(i, n)]; }))}"/>`);
  return RAIL.map((y, n) => comb(TON.x, y, (i) => 40 * dip(i, n), "ofdm", "ofdm channel-estimation") + curve(n)).join("");
}

// ---------- the equaliser: four weights, crossed two by two ----------
function equalizer() {
  const { x, y } = EQ, z = PT, it = [];
  const base = slab({ x: x - 14, y: y - 8, w: 60, d: 46, r: 2 }, z, 3, "hi", { r: 2 });
  const X = [x - 6, x + 36], Yin = y - 2, Yout = y + 32;
  const wires = [0, 1].map((a) => [0, 1].map((b) => poly(range(13, (i) => { const t = i / 12; return [X[a] + (X[b] - X[a]) * t, Yin + (Yout - Yin) * t, z + 7 + (a !== b ? 7 * Math.sin(Math.PI * t) * (a ? 1 : 0.5) : 0)]; }))).join("")).join("");
  const post = (px, py) => it.push(box(px - 3, py - 3, z + 3, 6, 6, 6, g("gold", cyl(px, py, 3, z + 3, 5, "hi"))));
  X.forEach((px) => { post(px, Yin); post(px, Yout); });
  // the knobs, with their graduated dials
  [[X[0], 0.5], [X[1], 0.5]].forEach(([px]) => { const kx = px, ky = y + 15; it.push(box(kx - 6, ky - 6, z + 3, 12, 12, 9, cyl(kx, ky, 6.4, z + 3, 1, "mid") + g("dark", cyl(kx, ky, 4.4, z + 4, 6, "hi")) + L(poly([[kx, ky, z + 10], [kx + 2.6, ky + 2.6, z + 10]]) + k.radialTicks(kx, ky, 6.2, 16, 1, z + 4, [1.2, 1.2], P).major, { tone: "hi" }))); });
  [[x + 9, y + 11], [x + 21, y + 11]].forEach(([kx, ky], n) => it.push(box(kx - 5, ky - 5, z + 3, 10, 10, 9, cyl(kx, ky, 5.2, z + 3, 1, "mid") + g("dark", cyl(kx, ky, 3.6, z + 4, 6, "hi")) + L(poly([[kx, ky, z + 10], [kx + (n ? -2.4 : 2.4), ky + 1.6, z + 10]]) + k.radialTicks(kx, ky, 5, 14, 1, z + 4, [1.1, 1.1], P).major, { tone: "hi" }))));
  return card("equalizer mimo", base + `<path class="wf-w0" d="${wires}"/><path class="wf-w1" d="${wires}"/>` + paint(it));
}
// the same tones, made level, standing before the constellation boards
function level() {
  return [0, 1].map((n) => comb(280 - 4, 116 + n * 22, () => 20, "equalizer", "equalizer")).join("");
}

// ---------- the two constellation boards ----------
const MARK = [[21, 9], [6, 24]];
function board({ x, y }, n) {
  const z = PT, f = y + 4, s = CS, a = x + 4, b = z + 7, p = (s - 8) / 31;
  const out = [slab({ x: x - 3, y: y - 6, w: s + 6, d: 16, r: 1.5 }, z, 3, "hi", { r: 1.5 }), slab({ x, y, w: s, d: 4 }, z + 3, s, "hi", { r: 0.6, bevel: 0.4 })];
  out.push(fill("deep", onY(f, x + 2, z + 5, x + s - 2, z + s + 1)), L(onY(f, x + 2, z + 5, x + s - 2, z + s + 1), { tone: "mid" }));
  const dots = range(32, (i) => range(32, (j) => at([a + i * p, f, b + j * p]))).flat();
  out.push(`<path class="wf-pt" d="${dots.map(([u, v]) => `M${u.toFixed(1)} ${v.toFixed(1)}h.01`).join("")}"/>`);
  out.push(L(poly([[a + 15.5 * p, f, z + 5], [a + 15.5 * p, f, z + s + 1]]) + poly([[x + 2, f, b + 15.5 * p], [x + s - 2, f, b + 15.5 * p]]), { tone: "hi" }));
  const [i, j] = MARK[n], c = [a + i * p, f, b + j * p];
  // the marker: a pin with its shadow lines to the two axes, and the square that rounds it
  out.push(L(poly([[c[0], f, b + 15.5 * p], c, [a + 15.5 * p, f, c[2]]]), { tone: "hi", dotted: true }), L(k.sideRing([c[0], f, c[2]], 3.6, "y", P), { tone: "hi" }), D([at(c)], { size: 2.4, tone: "hi" }));
  return card("constellation", out.join(""));
}

// ---------- the parity board: 24 columns × 4 rows of blocks, each a shifted diagonal ----------
function parity() {
  const { x, y, w, h } = LD, z = PT, f = y + 4, out = [];
  out.push(slab({ x: x - 3, y: y - 6, w: w + 6, d: 20, r: 1.5 }, z, 3, "hi", { r: 1.5 }), slab({ x, y, w, d: 4 }, z + 3, h, "hi", { r: 0.6, bevel: 0.4 }));
  const x0 = x + 3, cw = (w - 6) / 24, z0 = z + 6, ch = 5.4, H = ch * 4;
  out.push(fill("deep", onY(f, x0, z0, x0 + 24 * cw, z0 + H)));
  const grid = range(25, (i) => poly([[x0 + i * cw, f, z0], [x0 + i * cw, f, z0 + H]])).join("") + range(5, (j) => poly([[x0, f, z0 + j * ch], [x0 + 24 * cw, f, z0 + j * ch]])).join("");
  out.push(L(grid, { tone: "lo" }));
  const diag = [];
  range(24, (c) => range(4, (r) => {
    // the last three columns form the staircase of the parity bits; every other block is full
    if (c >= 21 && !(r === c - 21 || r === c - 20)) return;
    const sh = c >= 21 ? 0 : ((c * 7 + r * 11) % 9) / 9, X = x0 + c * cw, Z = z0 + (3 - r) * ch;
    diag.push(poly([[X + sh * cw, f, Z + ch], [X + cw, f, Z + sh * ch]]));
    if (sh) diag.push(poly([[X, f, Z + sh * ch], [X + sh * cw, f, Z]]));
  }));
  out.push(`<path class="wf-dg" d="${diag.join("")}"/>`);
  // the bits above, one bead per column, threads down to one check
  const bz = z0 + H + 14, cz = z0 + H + 3;
  const chk = range(8, (i) => x0 + (i + 0.5) * 3 * cw), th = [];
  range(24, (i) => [0, 3, 6].forEach((o) => th.push(poly([[x0 + (i + 0.5) * cw, f, bz], [chk[(i * 3 + o * (i % 3 + 1)) % 8], f, cz]]))));
  out.push(`<path class="wf-th" d="${th.join("")}"/>`, D(range(20, (i) => at([x0 + (i + 0.5) * cw, f, bz])), { size: 1.5, tone: "hi" }));
  out.push(range(4, (i) => { const [u, v] = at([x0 + (20.5 + i) * cw, f, bz]); return `<circle class="wf-bead" cx="${u.toFixed(1)}" cy="${v.toFixed(1)}" r="1.7"/>`; }).join(""));
  out.push(fill("tin", chk.map((c) => onY(f, c - 1.3, cz - 1.2, c + 1.3, cz + 1.2)).join("")));
  return card("ldpc", out.join(""));
}
// the corrected bits, small raised and flat tiles, leaving at the front
function bits() {
  const w = [1, 0, 1, 1, 0, 0, 1, 0, 1, 1, 1, 0, 1, 0, 0, 1, 1, 0, 1, 0];
  return card("ldpc", w.map((b, i) => slab({ x: LD.x + 4 + i * 5.6, y: LD.y + 9, w: 3.8, d: 3.8 }, PT + 3, b ? 3 : 0.7, b ? "hi" : "mid", { r: 0.3, crease: "none" })).join(""));
}

const xe = 2 + 55 * SP;
const midz = PT + 40, M0 = [CO[0].x + 4 + MARK[0][0] * (CS - 8) / 31, CO[0].y + 4, PT + 7 + MARK[0][1] * (CS - 8) / 31], M1 = [CO[1].x + 4 + MARK[1][0] * (CS - 8) / 31, CO[1].y + 4, PT + 7 + MARK[1][1] * (CS - 8) / 31];
J.write({
  file: "baseband", fig: "Fig 4", title: "De l'onde aux bits",
  label: "Une maquette de musée sur un socle, qui montre ce que calcule la puce. Au fond, de gauche à droite : deux rangées de tiges métalliques de hauteurs variées, les échantillons des deux antennes, avec un motif répété au début et une courte zone dorée ; un panneau debout couvert de fils croisés, la transformée de Fourier ; deux peignes de tiges, les porteuses, dont l'un a un creux. À droite, quatre boutons gradués reliés par des fils croisés. Devant, de droite à gauche : deux peignes de hauteur égale, deux panneaux de 32 points sur 32 avec un repère chacun, et un panneau quadrillé de diagonales décalées, le code correcteur.",
  caption: "Une maquette des calculs, pas une vue de la puce : dans le silicium, tout cela est une surface de transistors sans forme visible. Les quantités sont réduites : 26 porteuses au lieu de 2 048, une transformée de 16 points, une vingtaine de bits. Les constellations et les 24 × 4 blocs du code sont au complet.",
  body: [plinth(),
    groove("preamble ofdm fft", [[xe, RAIL[0]], [FFT.x - 6, RAIL[0] + 8]]), groove("ofdm fft", [[xe, RAIL[1]], [FFT.x - 6, RAIL[1] - 8]]),
    groove("fft ofdm", [[FFT.x + FFT.w + 5, 12], [TON.x - 4, RAIL[0]]]), groove("fft ofdm", [[FFT.x + FFT.w + 5, 16], [TON.x - 4, RAIL[1]]]),
    groove("equalizer channel-estimation", [[EQ.x - 6, 34], [EQ.x - 6, EQ.y - 9]]), groove("equalizer channel-estimation", [[EQ.x + 36, 34], [EQ.x + 36, EQ.y - 9]]),
    groove("equalizer", [[EQ.x - 6, EQ.y + 40], [EQ.x - 6, 111]]), groove("equalizer", [[EQ.x + 36, EQ.y + 40], [EQ.x + 36, 111]]),
    samples(), fft(), tones(), equalizer(), parity(), bits(), board(CO[1], 1), board(CO[0], 0), level()],
  paths: {
    w16: [[2, RAIL[0], midz], [2 + 14 * SP, RAIL[0], midz], [2 + PRE * SP, RAIL[0], midz]],
    w17: [[2 + PRE * SP, RAIL[1], midz], [xe, RAIL[1], midz], [FFT.x + 8, FFT.y + 5, PT + 40], [FFT.x + FFT.w - 8, FFT.y + 5, PT + 40], [TON.x, RAIL[1], midz], [TON.x + 80, RAIL[1], midz]],
    w18: [[TON.x, RAIL[0], PT + 45], [TON.x + 48, RAIL[0], PT + 16], [TON.x + 80, RAIL[0], PT + 44], [EQ.x + 36, 36, PT], [EQ.x + 36, EQ.y - 2, PT + 8], [EQ.x + 15, EQ.y + 15, PT + 12], [EQ.x - 6, EQ.y + 32, PT + 8], [EQ.x - 6, 114, PT + 6]],
    w19: [[276 + 40, 116, PT + 23], [276, 116, PT + 23], M0, M0, M1],
    w20: [M1, [LD.x + LD.w - 6, LD.y + 4, PT + 42], [LD.x + 60, LD.y + 4, PT + 42], [LD.x + 6, LD.y + 4, PT + 42], [LD.x + 6, LD.y + 11, PT + 6], [LD.x + LD.w - 6, LD.y + 11, PT + 6]],
  },
  readouts: { w16: "≈ 50 µs · horloge à ± 250 kHz près", w17: "0,8 + 12,8 µs · 2 048 porteuses", w18: "4 nombres par porteuse", w19: "1 024 points = 10 bits", w20: "1 944 = 1 620 + 324 bits" },
  holds: { w19: 1.4 },
  anchors: { preamble: [2 + 10 * SP, RAIL[1], PT + 30], "guard-interval": [2 + (PRE + 2.3) * SP, RAIL[1] + 1, PT + 14], ofdm: [TON.x + 58, RAIL[1], PT + 34], fft: [FFT.x + 42, FFT.y + 5, PT + 50], "channel-estimation": [TON.x + 48, RAIL[0], PT + 18], equalizer: [EQ.x + 36, EQ.y + 15, PT + 10], mimo: [EQ.x + 8, EQ.y + 11, PT + 10], constellation: M0, ldpc: [LD.x + 50, LD.y + 4, PT + 18] },
  extraCss: CSS + `
.wf-gr0,.wf-gr1,.wf-brass,.wf-w0,.wf-w1,.wf-th,.wf-dg,.wf-pt{fill:none;stroke-linejoin:round;stroke-linecap:round;transition:stroke .45s}
.wf-gr0,.wf-gr1,.wf-brass,.wf-w0,.wf-w1,.wf-th,.wf-dg,.wf-pt{vector-effect:none!important}
.wf-gr0{stroke:var(--anatomy-shade-0);stroke-width:2.6px}.wf-gr1{stroke:var(--anatomy-lo);stroke-width:1px}
.wf-brass{stroke:#d8b36c;stroke-width:1.1px}
.wf-w0{stroke:var(--anatomy-shade-0);stroke-width:2.2px}.wf-w1{stroke:var(--anatomy-mid);stroke-width:1.2px}
.wf-th{stroke:var(--anatomy-mid);stroke-width:.4px}.wf-th2{stroke:color-mix(in srgb,var(--anatomy-mid) 40%,#d8b36c)}
.wf-dg{stroke:var(--anatomy-hi);stroke-width:.7px}
.wf-pt{stroke:var(--anatomy-mid);stroke-width:.75px}
.wf-bead{fill:#d8b36c}
.wf-pin .iso-top{fill:var(--anatomy-mid)}
.wf-pin .iso-shade:where([data-shade="2"],[data-shade="3"]){fill:var(--anatomy-lo)}
.wf-pin .iso-shade:where([data-shade="0"],[data-shade="1"]){fill:var(--anatomy-faint)}
.hwf-card[data-on] .wf-pin .iso-top{fill:var(--anatomy-lit)}
.hwf-card[data-on] .wf-pin .iso-shade:where([data-shade="0"],[data-shade="1"],[data-shade="2"],[data-shade="3"]){fill:var(--anatomy-lit-top)}
.hwf-card[data-on] .wf-gr1,.hwf-card[data-on] .wf-w1,.hwf-card[data-on] .wf-brass,.hwf-card[data-on] .wf-th,.hwf-card[data-on] .wf-pt,.hwf-card[data-on] .wf-dg{stroke:var(--anatomy-lit)}
`,
  en: {
    title: "From wave to bits",
    label: "A museum model on a plinth, showing what the chip computes. At the back, from left to right: two rows of metal pins of varying heights, the samples of the two antennas, with a repeated pattern at the start and a short gold zone; an upright board covered in crossed wires, the Fourier transform; two combs of rods, the carriers, one of which has a dip. On the right, four graduated knobs joined by crossed wires. In front, from right to left: two combs of equal height, two boards of 32 by 32 dots with one marker each, and a grid of shifted diagonals, the error-correcting code.",
    caption: "A model of the computations, not a view of the chip: in silicon, all of this is an area of transistors with no visible shape. Quantities are reduced: 26 carriers instead of 2,048, a 16-point transform, about twenty bits. The constellations and the 24 × 4 blocks of the code are complete.",
    readouts: { w16: "≈ 50 µs · clock within ± 250 kHz", w17: "0.8 + 12.8 µs · 2,048 carriers", w18: "4 numbers per carrier", w19: "1,024 points = 10 bits", w20: "1,944 = 1,620 + 324 bits" },
  },
});
