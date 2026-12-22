// Phase « La grille au travail » (n14–n18) of the AI accelerator page, drawn with the anatomy skill, framed by
// ../journey.mjs. A systolic array of 8 × 8 cells (the real one has 128 × 128), weight stationary, the
// textbook scheme: weights come down from the back, X enters from the left through a triangle of registers,
// sums go down to the front, through the opposite triangle, into the result queue. The hooks play the wave:
// cell (i, j) works at cycle t when 0 ≤ t − i − j < 8, so the last sum leaves at cycle 3 × 8 − 2 = 22.
import { journey } from "../journey.mjs";
import { kitOf, range, spread, CSS } from "./parts/lib.mjs";

const N = 8, p = 24, c = 19.4, G = N * p; // cells of 19.4 every 24
const Z = 8; // top of the silicon
const RP = 9.4, TRI = 7 * RP + 6; // registers of the two triangles
const MEM = [-TRI - 48, -TRI - 10], FEED = [-50, -12], ACC = [G + TRI + 4, G + TRI + 42];
const lo = (i) => i * p + (p - c) / 2, mid = (i) => i * p + p / 2;
const J = await journey({
  page: "npu", phase: "array",
  fit: [[MEM[0] - 8, -8, 20], [-8, FEED[0] - 8, 20], [G + 8, FEED[0] - 8, 0], [G + 8, ACC[1] + 8, 0], [-8, ACC[1] + 8, 0], [MEM[0] - 8, G + 8, 0]],
  azimuth: 58, elevation: 44, height: 580, pad: 8,
});
const { k, P, L, card } = J;
const K = kitOf(J);
const { box, onX, onY, onZ, fill, seg, dots, paint } = K;
const items = [];
const add = (b, svg) => items.push({ b, svg });

// ---------- a cross-shaped piece of silicon with the wires on it ----------
const base = () => {
  const slab = (x0, y0, x1, y1) => box(x0, y0, 0, x1, y1, Z, { m: "si2", tone: "hi", crease: "mid" });
  const x0 = MEM[0] - 8, y0 = FEED[0] - 8, x1 = G + 8, y1 = ACC[1] + 8, e = 8;
  // the empty corners are cut away: an arm on the left, a long band from the weights to the results
  const halo = (a, b, w, d) => `<path class="iso-halo" d="${k.haloOf({ x: a, y: b, w, d, r: 2 }, 0, 6, P)}"/>`;
  const out = [halo(x0, -e, -e - x0, G + 2 * e), halo(-e, y0, x1 + e, y1 - y0), slab(x0, -e, -e, G + e), slab(-e, y0, x1, y1)];
  out.push(`<g class="m-si2">${fill("patch", onZ(Z, -e - 2, -e + 2, -e + 0.6, G + e - 0.6))}</g>`);
  let a = "", s = "", w = "";
  for (const i of range(N)) for (const o of [-4.5, -1.5, 1.5]) a += seg([MEM[1], mid(i) + o, Z], [G - 2, mid(i) + o, Z]);
  for (const j of range(N)) for (const o of [2, 4, 6, 8]) s += seg([mid(j) + o, 0, Z], [mid(j) + o, ACC[0], Z]);
  for (const j of range(N)) for (const o of [-7.5, -5.5, -3.5]) w += seg([mid(j) + o, FEED[1], Z], [mid(j) + o, G - 3, Z]);
  out.push(card("input-skew", L(a, { tone: "mid" })), card("partial-sum", L(s, { tone: "mid" })), card("weight-loading", L(w, { tone: "mid" })));
  return out.join("");
};
// ---------- one cell ----------
const TH = 5;
const cell = (i, j) => {
  const x = lo(j), y = lo(i), z = Z + TH;
  const out = [];
  out.push(box(x, y, Z, x + c, y + c, z, { m: "bright", tone: "hi", crease: "mid" }), fill("flash", onZ(z, x, x + c, y, y + c), ` data-c="${i}-${j}"`));
  // weight register, multiplier, adder
  out.push(card("weight-loading", box(x + 1.8, y + 1.8, z, x + 7, y + 8.2, z + 3, { m: "gold", tone: "mid" }) + fill("flash", onZ(z + 3, x + 1.8, x + 7, y + 1.8, y + 8.2), ` data-w="${i}-${j}"`)));
  out.push(box(x + 8.6, y + 1.8, z, x + 17.6, y + 9.4, z + 3.6, { m: "si2", tone: "hi" }), dots(range(3).flatMap((u) => range(3).map((v) => [x + 10.4 + u * 2.7, y + 3.3 + v * 2.3, z + 3.6])), 0.75, "dot"));
  out.push(card("partial-sum", box(x + 3.4, y + 11.6, z, x + 17.6, y + 16.6, z + 2.6, { m: "mem", tone: "hi" }) + L(spread(5, x + 5.8, x + 15.2).map((u) => seg([u, y + 12.2, z + 2.6], [u, y + 16, z + 2.6])).join(""), { tone: "lo" })));
  return card(i === 3 && j === 4 ? "systolic-array mac-cell" : "systolic-array", out.join(""));
};
for (const i of range(N)) for (const j of range(N)) add([lo(j), lo(i), Z, lo(j) + c, lo(i) + c, Z + 9], cell(i, j));
// ---------- the two triangles of registers ----------
const reg = (x, y, w, d, m, id, attr) => { const z = Z + 4; add([x, y, Z, x + w, y + d, z], card(id, box(x, y, Z, x + w, y + d, z, { m, tone: "hi" }) + fill("flash", onZ(z, x, x + w, y, y + d), ` ${attr}`))); };
const sx = (i, q) => -4 - (i - q) * RP; // register q of row i, q = 0 the farthest from the grid
for (const i of range(N)) for (const q of range(i)) reg(sx(i, q), mid(i) - 7, 6.4, 11, "gold", "input-skew", `data-s="${i}-${q}"`);
for (const j of range(N)) for (const q of range(N - 1 - j)) reg(mid(j) + 0.4, G + 4 + q * RP, 9.2, 6.4, "mem", "accumulators", `data-q="${j}-${q}"`);
// ---------- input memory, weight queue, result queue ----------
for (const i of range(N)) {
  const y = lo(i), z = Z + 13;
  add([MEM[0], y, Z, MEM[1], y + c, z], card("input-skew", box(MEM[0], y, Z, MEM[1], y + c, z, { m: "mem", tone: "hi", crease: "mid" }) + L(range(7).map((q) => seg([MEM[0] + 4.7 * (q + 1), y + 1, z], [MEM[0] + 4.7 * (q + 1), y + c - 1, z])).join("") + seg([MEM[0] + 1, y + c / 2, z], [MEM[1] - 1, y + c / 2, z]), { tone: "lo" }) + fill("deep", onX(MEM[1], y + 3, y + c - 7, Z + 2, Z + 6)) + range(8).map((q) => fill("flash", onZ(z, MEM[0] + 4.7 * q + 0.5, MEM[0] + 4.7 * (q + 1), y + 1, y + c - 1), ` data-m="${i}-${q}"`)).join("")));
}
for (const j of range(N)) {
  const x = lo(j), z = Z + 13;
  // eight weights waiting for each column
  add([x, FEED[0], Z, x + c, FEED[1], z], card("weight-loading", box(x, FEED[0], Z, x + c, FEED[1], z, { m: "gold", tone: "hi", crease: "mid" }) + L(range(7).map((q) => seg([x + 1, FEED[0] + 4.7 * (q + 1), z], [x + c - 1, FEED[0] + 4.7 * (q + 1), z])).join(""), { tone: "mid" }) + fill("deep", onY(FEED[1], x + 2, x + 9, Z + 2, Z + 6)) + range(8).map((q) => fill("flash", onZ(z, x + 1, x + c - 1, FEED[0] + 4.7 * q + 0.5, FEED[0] + 4.7 * (q + 1)), ` data-f="${q}-${j}"`)).join("")));
  add([x, ACC[0], Z, x + c, ACC[1], z], card("accumulators", box(x, ACC[0], Z, x + c, ACC[1], z, { m: "mem", tone: "hi", crease: "mid", inner: L([1, 2].map((q) => seg([x, ACC[1], Z + q * 4.3], [x + c, ACC[1], Z + q * 4.3])).join(""), { tone: "lo" }) }) + L(range(7).map((q) => seg([x + 1, ACC[0] + 4.7 * (q + 1), z], [x + c - 1, ACC[0] + 4.7 * (q + 1), z])).join(""), { tone: "lo" }) + range(8).map((q) => fill("flash", onZ(z, x + 1, x + c - 1, ACC[0] + 4.7 * q + 0.5, ACC[0] + 4.7 * (q + 1)), ` data-a="${q}-${j}"`)).join("")));
}

// ---------- routes ----------
const zt = Z + TH;
const PATHS = {
  n14: [[mid(3) - 5.5, FEED[0] + 4, Z + 13], [mid(3) - 5.5, FEED[1], Z + 13], [mid(3) - 5.5, FEED[1], Z], [mid(3) - 5.5, 0, Z], ...range(N).map((i) => [mid(3) - 5.5, mid(i) - 5, zt + 3])],
  n15: [[MEM[0] + 4, mid(5), Z + 13], [MEM[1], mid(5), Z + 13], [MEM[1], mid(5) - 1.5, Z + 4], [-4 - 5 * RP, mid(5) - 1.5, Z + 4], [0, mid(5) - 1.5, Z + 4], ...range(N).map((j) => [mid(j), mid(5) - 1.5, zt])],
  n16: [[MEM[1], mid(3), Z + 13], [MEM[1], mid(3) - 1.5, Z + 4], [0, mid(3) - 1.5, Z + 4], ...range(N).map((j) => [mid(j), mid(3) - 1.5, zt])],
  n17: [...range(N).map((i) => [mid(4) + 4, mid(i) + 4, zt + 2.6]), [mid(4) + 5, G + 4, Z + 4], [mid(4) + 5, ACC[0], Z + 4], [mid(4) + 5, ACC[0], Z + 13], [mid(4), ACC[0] + 20, Z + 13]],
  n18: [[MEM[1], mid(0), Z + 13], [MEM[1], mid(0), Z + 2], [mid(0), mid(0), zt], [mid(7), mid(0), zt], [mid(7), mid(7), zt], [mid(7) + 4, G + 6, Z], [mid(7) + 4, ACC[0], Z], [mid(7), ACC[0], Z + 13], [mid(7), ACC[1] - 4, Z + 13]],
};
J.write({
  file: "array", fig: "Fig 4", title: "La grille au travail",
  label: "Une grille de huit cases sur huit posée sur le silicium. Chaque case porte un petit registre doré pour son poids, un multiplieur et un additionneur. À l'arrière, une file de poids attend au-dessus de chaque colonne. À gauche, une mémoire envoie X à travers un triangle de registres, de plus en plus long de ligne en ligne. À l'avant, un triangle inverse réaligne les sommes avant la file des résultats.",
  caption: "La grille dessinée a 8 × 8 cases ; la vraie en a 128 × 128. Le même calcul prend ici 8 + 8 + 8 − 2 = 22 cycles, au lieu de 382. C'est le schéma classique des manuels ; les détails internes du TPU v4 ne sont pas publics. Les cases éclairées sont celles qui calculent à cet instant.",
  body: [`<g class="nf ny">`, base(), paint(items), `</g>`],
  paths: PATHS,
  readouts: { n14: "8 lignes ici · 128 en vrai", n15: "ligne i retardée de i cycles", n16: "1 lecture · 8 usages ici, 128 en vrai", n17: "1 colonne = 1 nombre de Y", n18: "22 cycles ici · 382 en vrai" },
  holds: { n18: 0.6 },
  anchors: {
    "weight-loading": [mid(5), FEED[0] + 18, Z + 13], "systolic-array": [mid(6), mid(1), zt + 3], "input-skew": [sx(6, 0) + 3, mid(6), Z + 4],
    "mac-cell": [mid(4), mid(3), zt + 3], "partial-sum": [mid(2) + 3, mid(6) + 4, zt + 2.6], accumulators: [mid(1), ACC[0] + 18, Z + 13], utilization: [mid(7), mid(7), zt + 2],
  },
  en: {
    title: "The array at work",
    label: "A grid of eight by eight cells laid on the silicon. Each cell carries a small golden register for its weight, a multiplier and an adder. At the back, a queue of weights waits above each column. On the left, a memory sends X through a triangle of registers that grows longer from row to row. At the front, an opposite triangle lines the sums up again before the result queue.",
    caption: "The drawn array has 8 × 8 cells; the real one has 128 × 128. The same calculation takes 8 + 8 + 8 − 2 = 22 cycles here instead of 382. This is the classic textbook scheme; the internal details of TPU v4 are not public. The bright cells are the ones computing at that instant.",
    readouts: { n14: "8 rows here · 128 for real", n15: "row i delayed by i cycles", n16: "1 read · 8 uses here, 128 for real", n17: "1 column = 1 number of Y", n18: "22 cycles here · 382 for real" },
  },
  extraLive: `
const N = 8, by = (a) => { const m = {}; svg.querySelectorAll('[data-' + a + ']').forEach((e) => { m[e.getAttribute('data-' + a)] = e; }); return m; };
const C = by('c'), W = by('w'), S = by('s'), Q = by('q'), M = by('m'), F = by('f'), A = by('a');
const all = [C, W, S, Q, M, F, A].flatMap((m) => Object.values(m));
const clear = () => all.forEach((e) => { e.style.opacity = '0'; });
const on = (m, key, v) => { if (m[key]) m[key].style.opacity = String(v); };
// the state of the whole machine at cycle t (0 = the first number is in cell 0,0)
function wave(t, rows, cols) {
  for (let i = 0; i < N; i++) {
    if (rows && !rows.includes(i)) continue;
    for (let j = 0; j < N; j++) { const r = t - i - j; if (r >= 0 && r < N && (!cols || cols.includes(j))) on(C, i + '-' + j, r === 0 ? 0.95 : 0.6); }
    for (let q = 0; q < i; q++) { const r = t - q; if (r >= 0 && r < N) on(S, i + '-' + q, 0.8); }
    for (let q = 0; q < N; q++) if (q >= t + 1) on(M, i + '-' + q, 0.45);
  }
  for (let j = 0; j < N; j++) {
    if (cols && !cols.includes(j)) continue;
    for (let q = 0; q < N - 1 - j; q++) { const r = t - N - j - q; if (r >= 0 && r < N) on(Q, j + '-' + q, 0.8); }
    for (let q = 0; q < N; q++) if (t - 2 * N + 1 >= q) on(A, q + '-' + j, 0.7);
  }
}
let last = '';
function phaseShow() { last = ''; clear(); }
function phaseFrame({ index, d, total, calm }) {
  const p = calm ? 0.55 : Math.min(1, d / Math.max(1, total));
  let t;
  if (index === 0) t = Math.floor(p * 9);
  else if (index === 1) t = calm ? 5 : Math.floor(p * 14) - 1;
  else if (index === 2) t = calm ? 7 : Math.floor(p * 15);
  else if (index === 3) t = calm ? 17 : 4 + Math.floor(p * 19);
  else t = calm ? 7 : Math.floor(p * 23.5);
  const key = index + ':' + t;
  if (key === last) return;
  last = key; clear();
  if (index === 0) { // the weights come down one row per cycle and stop
    for (let j = 0; j < N; j++) { for (let i = 0; i < Math.min(t, N); i++) on(W, i + '-' + j, 0.95); for (let q = 0; q < N - t; q++) on(F, q + '-' + j, 0.6); }
  } else if (index === 2) { // one number of X, alone, along row 3
    for (let q = 0; q < 3; q++) if (q === t) on(S, '3-' + q, 0.95);
    for (let j = 0; j < N; j++) if (t - 3 >= j) on(C, '3-' + j, t - 3 === j ? 0.95 : 0.35);
  } else if (index === 3) wave(t, null, [4]);
  else wave(t);
}
`,
  extraCss: CSS.replace("</style>", `
.nf.ny .f-patch{fill:var(--t)}
.ny .f-flash{fill:color-mix(in srgb,var(--anatomy-lit),#fff 18%);transition:opacity .16s linear}
</style>`),
});
