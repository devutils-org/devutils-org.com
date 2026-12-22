// Phase « Une seule case » (n19–n24) of the AI accelerator page, drawn with the anatomy skill, framed by
// ../journey.mjs. One multiply-accumulate cell laid flat: x comes in on the left, the weight and the running
// sum from the back; the product is formed in the middle, added on the right, and the new sum leaves by the
// front. Every register shows its real bits, a tall peg for 1 and a flat pad for 0, largest bit first:
// x = 1.5 = 0x3FC0, w = −0.75 = 0xBF40, sum in = 2 = 0x40000000, sum out = 0.875 = 0x3F600000.
import { journey } from "../journey.mjs";
import { kitOf, range, spread, CSS } from "./parts/lib.mjs";

const W = 306, H = 224, Z = 8;
const NB = 34, GAP = 12; // slivers of the neighbours
const Q0 = H + GAP + NB + GAP; // the piece of the result queue
const J = await journey({
  page: "npu", phase: "cell",
  fit: [[0, 0, 14], [W + GAP + NB, 0, 14], [W + GAP + NB, H, 0], [0, H, 0], [0, H + GAP + NB, 0], [W, H + GAP + NB, 0], [178, Q0 + 34, 0], [W, Q0 + 34, 0]],
  azimuth: 56, elevation: 46, height: 580, pad: 8,
});
const { k, P, L, card } = J;
const K = kitOf(J);
const { box, cyl, onX, onY, onZ, fill, seg, ring, paint } = K;
const items = [];
const add = (b, ids, svg) => items.push({ b, svg: ids ? card(ids, svg) : svg });
const flat = [];
const wire = (ids, lines) => flat.push(card(ids, L(lines.join(""), { tone: "mid" })));

// ---------- the plate and the slivers of its neighbours ----------
const plate = (x0, y0, x1, y1, ids) => { const s = box(x0, y0, 0, x1, y1, Z, { m: "si2", tone: "hi", crease: "mid" }) + L(onZ(Z, x0 + 2.5, x1 - 2.5, y0 + 2.5, y1 - 2.5), { tone: "lo" }); return ids ? card(ids, s) : s; };
const base = [`<path class="iso-halo" d="${k.haloOf({ x: 0, y: 0, w: W, d: H, r: 2 }, 0, 6, P)}"/>`, plate(0, 0, W, H, "mac-cell"), plate(W + GAP, 0, W + GAP + NB, H), plate(0, H + GAP, W, H + GAP + NB)].join("");

// ---------- a register: one pad per bit on a tray ----------
// dir "x": largest bit on the left; dir "y": largest bit at the back. groups: [count, material]
const HI = 9, LO = 1.6;
function register(bits, x, y, dir, step, size, groups, ids, tag) {
  let n = 0, at0 = 0;
  const len = bits.length * step + (groups.length - 1) * 4, z = Z + 2;
  const tray = dir === "x" ? [x - 2, y - 2, x + len + 1, y + size + 2] : [x - 2, y - 2, x + size + 2, y + len + 1];
  let svg = box(tray[0], tray[1], Z, tray[2], tray[3], z, { m: "bright", tone: "hi" });
  for (const [count, m] of groups) {
    for (const _ of range(count)) {
      const one = bits[n] === "1", h = one ? HI : LO, w = step - 1.5;
      const [a, b, c, d] = dir === "x" ? [x + at0, y, x + at0 + w, y + size] : [x, y + at0, x + size, y + at0 + w];
      svg += box(a, b, z, c, d, z + h, { m, tone: one ? "hi" : "mid" }) + (tag ? fill("flash", onZ(z + h, a, c, b, d), ` data-r="${tag}"`) : "");
      n += 1; at0 += step;
    }
    at0 += 4;
  }
  add([tray[0], tray[1], Z, tray[2], tray[3], z + HI], ids, svg);
}
const BF = [[1, "gold"], [8, "bright"], [7, "mem"]];
const X = "0011111111000000", WT = "1011111101000000";
const bin = (v) => v.toString(2).padStart(32, "0");
const S0 = bin(0x40000000), S1 = bin(0x3f600000);

const RX = 14; // x, along the left edge
register(X, RX, 40, "y", 7.6, 15, BF, "pipeline-register bfloat16", "x");
const RWX = 44; // w, along the back edge
register(WT, RWX, 10, "x", 7.6, 15, BF, "pipeline-register bfloat16", "w");
const SX = 192, SW = 6.2;
const HG = [[1, "gold"], [8, "bright"], [7, "mem"]], LG = [[16, "mem"]];
register(S0.slice(0, 16), SX, 8, "x", SW, 9, HG, "pipeline-register partial-sum", "s0");
register(S0.slice(16), SX, 23, "x", SW + 0.5, 9, LG, "pipeline-register partial-sum", "s0");
register(S1.slice(0, 16), SX, 180, "x", SW, 9, HG, "pipeline-register partial-sum", "s1");
register(S1.slice(16), SX, 195, "x", SW + 0.5, 9, LG, "pipeline-register partial-sum", "s1");

// ---------- the multiplier: 8 × 8 points, one per pair of bits ----------
const M = [52, 48, 138, 134], mp = (i) => 6 + i * 10.6;
{
  const z = Z + 4;
  let svg = box(M[0], M[1], Z, M[2], M[3], z, { m: "bright", tone: "hi", crease: "mid" });
  // the slanted wires that carry partial sums from row to row
  svg += L(range(7).flatMap((i) => range(7).map((j) => seg([M[0] + mp(j) + 9.4, M[1] + mp(i) + 1.2, z], [M[0] + mp(j) + 1.6, M[1] + mp(i) + 10, z]))).join("") + range(8).map((i) => seg([M[0] + 1, M[1] + mp(i), z], [M[2] - 1, M[1] + mp(i), z])).join(""), { tone: "lo" });
  const a = "11000000"; // 192: the hidden 1, then the seven mantissa bits
  for (const i of range(8)) for (const j of range(8)) {
    const one = a[i] === "1" && a[j] === "1", cx = M[0] + mp(j) + 1.2, cy = M[1] + mp(i) + 1, h = one ? 9 : 2.6;
    svg += cyl(cx, cy, 3.3, z, z + h, { m: one ? "gold" : "si2", tone: one ? "hi" : "mid", steps: 14 }) + (one ? fill("flash", ring(cx, cy, 3.3, z + h, 14), ` data-r="dot"`) : "");
  }
  add([M[0], M[1], Z, M[2], M[3], z + 9], "small-multiplier", svg);
}
// last addition, then the product on 16 bits: 36,864
{
  const [x0, x1] = [M[0], M[2]], y = 139, z = Z + 5;
  add([x0, y, Z, x1, y + 9, z], "small-multiplier", box(x0, y, Z, x1, y + 9, z, { m: "copper", tone: "hi" }) + L(range(15).map((i) => seg([x0 + (i + 1) * 5.37, y + 1, z], [x0 + (i + 1) * 5.37, y + 8, z])).join(""), { tone: "lo" }));
}
register("1001000000000000", M[0] + 2, 155, "x", 5.2, 9, [[16, "mem"]], "small-multiplier", "p");
// exponents: 127 + 126 − 127 = 126; and the sign gate
{
  const [x0, y0, x1, y1] = [147, 48, 177, 88], z = Z + 6;
  add([x0, y0, Z, x1, y1, z], "small-multiplier", box(x0, y0, Z, x1, y1, z, { m: "copper", tone: "hi" }) + L(range(7).map((i) => seg([x0 + 2, y0 + 5 * (i + 1), z], [x1 - 2, y0 + 5 * (i + 1), z])).join(""), { tone: "lo" }) + L(seg([x0 + 15, y0 + 2, z], [x0 + 15, y1 - 2, z]), { tone: "mid" }));
  add([151, 98, Z, 173, 114, Z + 7], "small-multiplier", box(151, 98, Z, 173, 114, Z + 7, { m: "gold", tone: "hi", r: 3 }) + L(ring(162, 106, 5, Z + 7, 18) + seg([157, 106, Z + 7], [167, 106, Z + 7]) + seg([162, 101, Z + 7], [162, 111, Z + 7]), { tone: "hi" }));
}
// ---------- the wide adder: align, add, put back in form ----------
const A0 = SX - 2, A1 = 302 - 4;
const block = (y0, y1, h, m, ids, deco) => { const z = Z + h; add([A0, y0, Z, A1, y1, z], ids, box(A0, y0, Z, A1, y1, z, { m, tone: "hi", crease: "mid" }) + deco(z)); };
const slant = (y0, y1, s) => (z) => L([0, 1, 2].map((r) => { const h = (y1 - y0) / 3, a = y0 + r * h; return range(16).map((i) => { const x = A0 + 5 + i * 6.3; return seg([x, a + 1.4, z], [Math.max(A0 + 2, Math.min(A1 - 2, x + s * (3 << r) * 1.3)), a + h - 1.4, z]); }).join("") + (r ? seg([A0 + 1, a, z], [A1 - 1, a, z]) : ""); }).join(""), { tone: "mid" });
block(48, 78, 5, "bright", "wide-adder", slant(48, 78, 1));
block(88, 122, 8, "copper", "wide-adder", (z) => {
  // thirty-two bits side by side, and the carries that skip ahead
  const w = (A1 - A0 - 4) / 32;
  return L(range(31).map((i) => seg([A0 + 2 + (i + 1) * w, 90, z], [A0 + 2 + (i + 1) * w, 120, z])).join(""), { tone: "lo" }) + L([8, 4, 2].map((g, r) => range(32 / g).map((i) => seg([A0 + 2 + i * g * w + w, 97 + r * 7, z], [A0 + 2 + (i + 1) * g * w - w * 0.4, 97 + r * 7, z])).join("")).join(""), { tone: "hi" });
});
block(132, 162, 5, "bright", "wide-adder", slant(132, 162, -1));

// ---------- the same two numbers as 8-bit integers ----------
register("01001011", 48, 190, "x", 6.8, 13, [[1, "gold"], [7, "mem"]], "int8-quantization", "i");
register("10110101", 116, 190, "x", 6.8, 13, [[1, "gold"], [7, "mem"]], "int8-quantization", "i");

// ---------- neighbours: the registers that wait for the next tick ----------
register("0".repeat(16), W + GAP + 10, 40, "y", 7.6, 15, BF, "pipeline-register", "nx");
register("0".repeat(16), SX, H + GAP + 6, "x", SW, 9, HG, "pipeline-register", "ns");
register("0".repeat(16), SX, H + GAP + 21, "x", SW + 0.5, 9, LG, "pipeline-register", "ns");
// ---------- a piece of the result queue at the foot of the column ----------
{
  const [x0, x1] = [178, W], z = 18;
  add([x0, Q0, 0, x1, Q0 + 34, z], "accumulators", box(x0, Q0, 0, x1, Q0 + 34, z, { m: "mem", tone: "hi", crease: "mid", inner: L([6, 12].map((h) => seg([x0, Q0 + 34, h], [x1, Q0 + 34, h])).join(""), { tone: "lo" }) }) + L([1, 2, 3].map((q) => seg([x0 + 1, Q0 + q * 8.5, z], [x1 - 1, Q0 + q * 8.5, z])).join(""), { tone: "mid" }) + L(range(31).map((i) => seg([x0 + 4 * (i + 1), Q0 + 1, z], [x0 + 4 * (i + 1), Q0 + 33, z])).join(""), { tone: "lo" }) + fill("flash", onZ(z, x0 + 1, x1 - 1, Q0 + 0.6, Q0 + 8), ` data-r="q"`));
}

// ---------- wires on the plate, and across the gaps ----------
const mrow = range(8).map((i) => M[1] + mp(i) + 1), mcol = range(8).map((j) => M[0] + mp(j) + 1.2);
wire("small-multiplier", mrow.map((y, i) => seg([RX + 17, 40 + 8 + 9 * 7.6 + (i - 1) * 7.6 + 3, Z], [RX + 24, 40 + 8 + 9 * 7.6 + (i - 1) * 7.6 + 3, Z], [M[0] - 6, y, Z], [M[0], y, Z])));
wire("small-multiplier", mcol.map((x, i) => { const s = RWX + 8 + 9 * 7.6 + (i - 1) * 7.6 + 3; return seg([s, 27, Z], [s, 30, Z], [x, 43, Z], [x, M[1], Z]); }));
wire("small-multiplier", [seg([RX + 17, 43, Z], [38, 43, Z], [38, 36, Z], [180, 36, Z], [180, 106, Z], [173, 106, Z]), seg([RX + 17, 55, Z], [41, 55, Z], [41, 38.5, Z], [156, 38.5, Z], [156, 48, Z]), seg([RWX + 40, 27, Z], [RWX + 40, 34, Z], [166, 34, Z], [166, 48, Z])]);
wire("wide-adder", [...range(6).map((i) => seg([M[2] + 2, 157 + i * 1.4, Z], [181 + i * 1.4, 157 + i * 1.4, Z], [181 + i * 1.4, 54 + i * 3, Z], [A0, 54 + i * 3, Z])), ...spread(12, A0 + 6, A1 - 6).flatMap((x) => [seg([x, 78, Z], [x, 88, Z]), seg([x, 122, Z], [x, 132, Z])])]);
wire("partial-sum", spread(16, A0 + 6, A1 - 6).flatMap((x) => [seg([x, 0, Z], [x, 6, Z]), seg([x, 34, Z], [x, 48, Z]), seg([x, 162, Z], [x, 178, Z]), seg([x, 206, Z], [x, H, Z])]));
wire("pipeline-register", range(8).map((i) => seg([RX + 4 + i * 1.7, 40 + 131, Z], [RX + 4 + i * 1.7, 220 - i * 1.7, Z], [W, 220 - i * 1.7, Z])));
const gaps = card("pipeline-register", L(range(8).map((i) => seg([W, 220 - i * 1.7, Z], [W + GAP, 220 - i * 1.7, Z], [W + GAP + 6 - i * 0.4, 220 - i * 1.7, Z], [W + GAP + 12 + (7 - i) * 1.4, 173, Z])).join(""), { tone: "mid" })) + card("partial-sum", L(spread(16, A0 + 6, A1 - 6).map((x) => seg([x, H, Z], [x, H + GAP + 4, Z]) + seg([x, H + GAP + NB, Z], [x, Q0, Z])).join(""), { tone: "mid" }));

// ---------- routes ----------
const rz = Z + 6, xm = 40 + 8 + 9 * 7.6;
const PATHS = {
  n19: [[RX + 7, 0, Z + 4], [RX + 7, 44, Z + 11], [RX + 7, xm, rz], [M[0], 60, Z + 4], [95, 90, Z + 8], [95, 145, Z + 5], [150, 159, Z], [184, 159, Z], [184, 66, Z], [244, 66, Z + 5], [244, 105, Z + 8], [244, 185, rz], [244, H, Z]],
  n20: [[RX + 7, 43, rz], [RX + 7, 80, rz + 4], [RX + 7, 166, rz], [RX + 7, 34, Z], [RWX + 3, 17, rz + 4], [RWX + 60, 17, rz + 4], [RWX + 126, 17, rz]],
  n21: [[RX + 17, xm, Z], [M[0] - 6, mrow[0], Z], [mcol[0], mrow[0], Z + 13], [mcol[1], mrow[0], Z + 13], [mcol[1], mrow[1], Z + 13], [mcol[0], mrow[1], Z + 13], [mcol[0], 143, Z + 5], [M[0] + 5, 159, rz + 4], [M[0] + 20, 159, rz + 4], [162, 106, Z + 7], [162, 68, Z + 6]],
  n22: [[SX + 10, 0, Z], [SX + 10, 12, rz + 4], [SX + 10, 48, Z + 5], [M[2] + 2, 159, Z], [184, 159, Z], [184, 60, Z], [A0 + 8, 60, Z + 5], [A0 + 28, 78, Z + 5], [A0 + 28, 105, Z + 8], [A0 + 28, 132, Z + 5], [A0 + 14, 162, Z + 5], [A0 + 14, 184, rz + 4], [A0 + 60, 184, rz]],
  n23: [[50, 196, rz], [100, 196, rz + 4], [118, 196, rz + 4], [168, 196, rz + 4], [168, 180, Z], [110, 172, Z], [95, 143, Z + 5], [95, 90, Z + 8]],
  n24: [[RX + 9, 166, rz], [RX + 9, 214, Z], [W, 214, Z], [W + GAP + 6, 214, Z], [W + GAP + 17, 160, Z + 4], [W + GAP + 17, 60, Z + 4], [W + GAP + 17, 60, Z + 4, "hide"], [244, 185, rz, "hide"], [244, 185, rz], [244, H, Z], [244, H + GAP + 10, Z + 4], [244, Q0, Z], [244, Q0 + 4, 18]],
};
J.write({
  file: "cell", fig: "Fig 5", title: "Une seule case",
  label: "Une case de calcul posée à plat. Sur le bord gauche et sur le bord arrière, deux registres de seize bits, dont chaque bit est un petit plot : haut pour un, plat pour zéro. Au centre, un damier de huit points sur huit forme le produit. À côté, un petit additionneur d'exposants et une porte de signe. À droite, un registre de trente-deux bits reçoit la somme, puis trois blocs l'alignent, l'additionnent et la remettent en forme. On devine les cases voisines à droite et devant, et un bout de la file des résultats.",
  caption: "Un plan de principe : les détails internes d'une case du TPU v4 ne sont pas publics. Les bits sont exacts, le plus fort en premier : plot haut = 1, plot plat = 0 ; doré = signe, clair = exposant, violet = chiffres. Les sommes de 32 bits tiennent sur deux rangées. Les deux petites rangées de 8 bits, à l'avant, montrent les mêmes nombres en INT8 ; une vraie case les mettrait dans les mêmes registres.",
  body: [`<g class="nf nc">`, base, flat.join(""), gaps, paint(items), `</g>`],
  paths: PATHS,
  readouts: { n19: "2 + 1,5 × (−0,75) = 0,875", n20: "0x3FC0 · 0xBF40", n21: "192 × 192 = 36 864", n22: "2 − 1,125 = 0,875", n23: "75 × (−75) = −5 625", n24: "1 cycle ≈ 0,95 ns" },
  anchors: {
    "mac-cell": [160, 134, Z], "pipeline-register": [RX + 7, 150, rz], bfloat16: [RWX + 50, 17, rz + 4], "small-multiplier": [110, 90, Z + 8],
    "wide-adder": [262, 105, Z + 8], "partial-sum": [270, 185, rz], "int8-quantization": [90, 196, rz + 3], accumulators: [240, Q0 + 18, 18],
  },
  en: {
    title: "A single cell",
    label: "One compute cell laid flat. On the left edge and on the back edge, two sixteen-bit registers in which every bit is a small peg: tall for one, flat for zero. In the centre, a grid of eight by eight points forms the product. Beside it, a small exponent adder and a sign gate. On the right, a thirty-two-bit register receives the sum, then three blocks align it, add it and put it back in form. The neighbouring cells show on the right and in front, with a piece of the result queue.",
    caption: "A layout in principle: the internal details of a TPU v4 cell are not public. The bits are exact, largest first: tall peg = 1, flat pad = 0; gold = sign, light = exponent, violet = digits. The 32-bit sums take two rows. The two small 8-bit rows at the front show the same numbers in INT8; a real cell would put them in the same registers.",
    readouts: { n19: "2 + 1.5 × (−0.75) = 0.875", n20: "0x3FC0 · 0xBF40", n21: "192 × 192 = 36,864", n22: "2 − 1.125 = 0.875", n23: "75 × (−75) = −5,625", n24: "1 cycle ≈ 0.95 ns" },
  },
  extraLive: `
const R = {};
svg.querySelectorAll('[data-r]').forEach((e) => { (R[e.getAttribute('data-r')] ||= []).push(e); });
const set = (t, v) => (R[t] || []).forEach((e) => { e.style.opacity = String(v); });
// the bits that the pegs of the neighbours take at the next tick
const NX = '${X}', NS = '${S1}';
const up = (t, bits, v) => (R[t] || []).forEach((e, i) => { e.style.opacity = bits[i] === '1' ? String(v) : '0'; });
function phaseShow() { Object.keys(R).forEach((t) => set(t, 0)); }
function phaseFrame({ index, d, total, calm }) {
  const p = calm ? 1 : Math.min(1, d / Math.max(1, total));
  if (index === 2) { const n = Math.floor(p * 9) - 1; (R.dot || []).forEach((e, i) => { e.style.opacity = n >= i || calm ? '.95' : '0'; }); up('p', '1001000000000000', p > 0.62 ? 0.9 : 0); }
  if (index === 3) { up('s0', '${S0}', 0.8); up('s1', NS, p > 0.85 ? 0.95 : 0); }
  if (index === 5) { up('nx', NX, p > 0.42 ? 0.95 : 0); up('ns', NS, p > 0.72 ? 0.95 : 0); set('q', p > 0.97 ? 0.8 : 0); }
}
`,
  extraCss: CSS.replace("</style>", `
.nc .f-flash{fill:color-mix(in srgb,var(--anatomy-lit),#fff 18%);transition:opacity .25s linear}
.nf.nc .hwf-card[data-card="mac-cell"][data-on] .iso-top{fill:color-mix(in srgb,var(--t),var(--anatomy-lit-top) 45%)}
</style>`),
});
