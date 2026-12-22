// Phase « Une voie, jusqu'au transistor » (g21–g25) of the GPU page journey, drawn with the
// anatomy skill, framed by ../journey.mjs.
// The object: one lane of the GPU drawn as a staircase the numbers run down, from the back to
// the front. At the top the register file and the three 32-bit operands (their real bits, a
// raised key = 1); then the 13 Booth rows of the multiplier, each shifted by two columns; the
// compressor tree, one step per level, with the full adders a real 3:2 reduction needs in each
// column; the wide adder, the normaliser, the rounder and the result register. On the right,
// two specimens: the whole die with its 84 SMs, and one full adder of the tree
// opened up: 14 gates crossing two strips of fins = 28 transistors.
import { journey } from "../journey.mjs";

// ---------- world ----------
const p = 3.4; // one bit column
const COLS = 49;
const CX0 = -176, CX1 = CX0 + COLS * p; // the datapath columns
const TX0 = -190, TX1 = 26; // the lane
const RX0 = -4, RX1 = 23; // the exponent channel, on the right
const cx = (c) => CX1 - (c + 0.5) * p; // column 0 (lowest weight) on the right, as on paper
const GROUND = -8;

// ---------- the numbers of the story ----------
const A = 0x3f4ccccd, B = 0x3f000000, C = 0x3dcccccd, R = 0x3f000000; // 0.8, 0.5, 0.1, 0.5
const bitsOf = (v) => Array.from({ length: 32 }, (_, i) => (v >>> (31 - i)) & 1); // sign first
const MA = 0xcccccd, MB = 0x800000; // the two 24-bit mantissas
const bit = (v, i) => (i < 0 ? 0 : Math.floor(v / 2 ** i) % 2);
// radix-4 Booth: 13 rows, each worth −2…+2 times the multiplicand, in 25 bits
const ROWS = Array.from({ length: 13 }, (_, i) => {
  const digit = -2 * bit(MA, 2 * i + 1) + bit(MA, 2 * i) + bit(MA, 2 * i - 1);
  const mag = Math.abs(digit) * MB;
  return { lo: 2 * i, bits: Array.from({ length: 25 }, (_, b) => (digit < 0 ? 1 - bit(mag, b) : bit(mag, b))) };
});
// the 3:2 reduction, column by column: 13 rows + the aligned third operand
let heights = Array.from({ length: COLS }, (_, c) => 1 + ROWS.filter((r) => c >= r.lo && c < r.lo + 25).length);
const LEVELS = [];
for (const most of [10, 7, 5, 4, 3, 2]) {
  // Dadda's way: just enough adders in each column to get down to `most` bits, carries included
  const fa = [];
  let carry = 0;
  heights = heights.map((h) => {
    let left = h + carry, n = 0;
    while (left > most) { left -= left === most + 1 ? 1 : 2; n++; }
    fa.push(n);
    carry = n;
    return left;
  });
  LEVELS.push(fa);
}

// ---------- the staircase ----------
const RP = 4.7; // pitch of the partial-product rows
const FP = 4.4, FD = 3.5; // full-adder rows
const T = []; // terraces: { y0, y1, z }
let Y = -128;
const terrace = (d, z) => { T.push({ y0: Y, y1: Y + d, z }); Y += d; return T[T.length - 1]; };
const TOP = terrace(51, 45);
const MUL = terrace(13 * RP + 9.5, 38);
const TREE = LEVELS.map((fa, i) => terrace(Math.max(...fa) * FP + 2.4 + (i === 0 ? 5 : 0), 33 - i * (23 / LEVELS.length)));
const ADD = terrace(33, 9);
const OUT = terrace(31, 5);
const TY0 = T[0].y0, TY1 = Y;

const SX0 = 44, SX1 = 156; // the specimens
const FA = { x: SX0, y: -24, w: SX1 - SX0, d: TY1 + 24, r: 3 };
const DIE = { x: SX0, y: TY0, w: SX1 - SX0, d: 90, r: 3 };
const ZF = 8; // top of the specimen plates

const J = await journey({
  page: "gpu",
  phase: "alu",
  fit: [
    [TX0 - 22, TY1, GROUND], [TX0 - 22, TY0, 45], [TX0, TY0, 58], [SX1, TY0, GROUND], [SX1, TY1, GROUND], [TX0, TY1, GROUND], [SX1, TY0, ZF + 6],
  ],
  azimuth: 45,
  elevation: 35,
  height: 560,
  pad: 14,
});
const { k, P, at, S, L, D, poly, card } = J;
const dep = (x, y, z = 0) => k.depthOf([x, y, z], P);

// ---------- painter: items with true boxes, ordered by separating planes ----------
function paint(items) {
  const n = items.length;
  const scr = items.map(({ box: b }) => {
    const pts = [];
    for (const x of [b.x0, b.x1]) for (const y of [b.y0, b.y1]) for (const z of [b.z0, b.z1]) pts.push(at([x, y, z]));
    return [Math.min(...pts.map((q) => q[0])), Math.max(...pts.map((q) => q[0])), Math.min(...pts.map((q) => q[1])), Math.max(...pts.map((q) => q[1]))];
  });
  const key = items.map(({ box: b }) => dep((b.x0 + b.x1) / 2, (b.y0 + b.y1) / 2, (b.z0 + b.z1) / 2));
  const e = 1e-6;
  const behind = (a, b) => a.x1 <= b.x0 + e || a.y1 <= b.y0 + e || a.z1 <= b.z0 + e;
  const after = Array.from({ length: n }, () => []);
  const indeg = new Array(n).fill(0);
  for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) {
    const [a, b] = [scr[i], scr[j]];
    if (a[1] < b[0] || b[1] < a[0] || a[3] < b[2] || b[3] < a[2]) continue;
    const ij = behind(items[i].box, items[j].box), ji = behind(items[j].box, items[i].box);
    if (ij && ji) continue;
    const first = ij === ji ? key[i] <= key[j] : ij;
    if (first) { after[i].push(j); indeg[j]++; } else { after[j].push(i); indeg[i]++; }
  }
  const done = new Array(n).fill(false);
  const out = [];
  for (let c = 0; c < n; c++) {
    let best = -1;
    for (let i = 0; i < n; i++) if (!done[i] && indeg[i] === 0 && (best < 0 || key[i] < key[best])) best = i;
    if (best < 0) { console.warn("painter: cycle"); for (let i = 0; i < n; i++) if (!done[i] && (best < 0 || key[i] < key[best])) best = i; }
    done[best] = true;
    out.push(items[best].svg);
    for (const j of after[best]) indeg[j]--;
  }
  return out.join("");
}
const boxOf = (x0, y0, x1, y1, z0, z1) => ({ x0, y0, x1, y1, z0, z1 });
const slab = (b, tone = "mid", { bevel = 0, crease = "lo", r = 0.2, inner = "" } = {}) =>
  S(k.slabOf({ x: b.x0, y: b.y0, w: b.x1 - b.x0, d: b.y1 - b.y0, r }, b.z0, b.z1 - b.z0, P, r > 1 ? 5 : 1, bevel), { tone, crease, inner });
const rectTop = (x0, y0, x1, y1, z) => poly([[x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z]], true);
const ln = (a, b) => poly([a, b]);
// a part lit on chosen steps only (0-based), whatever its cards say
const on = (steps, ids, inner) => card(ids, inner, ` data-steps="${steps.join(" ")}"`);
// overlays flashed by the hooks when the pulse passes: { step, y } in the order of the flow
const FLASH = [];
const flash = (step, order, d) => { FLASH.push({ step, order }); return `<path class="alu-flash" data-flash="${FLASH.length - 1}" d="${d}"/>`; };
const ones = (d) => (d ? `<path class="alu-one" d="${d}"/>` : "");

const items = [];
const put = (box, svg) => items.push({ box, svg });

// a row of bit cells: a slab whose top and front are cut in cells, the 1s bright
function bitRow(x0, x1, y0, y1, z, h, n, { tone = "mid", set = () => 0, extra = "", crease = "lo" } = {}) {
  const w = (x1 - x0) / n, b = boxOf(x0, y0, x1, y1, z, z + h);
  const cuts = [], lit = [];
  for (let i = 1; i < n; i++) cuts.push(poly([[x0 + i * w, y0, z + h], [x0 + i * w, y1, z + h], [x0 + i * w, y1, z]]));
  for (let i = 0; i < n; i++) if (set(i)) lit.push(rectTop(x0 + i * w + w * 0.24, y0 + (y1 - y0) * 0.24, x0 + (i + 1) * w - w * 0.24, y1 - (y1 - y0) * 0.24, z + h));
  return { box: b, svg: slab(b, tone, { crease, inner: L(cuts.join(""), { tone: "faint" }) }) + ones(lit.join("")) + extra };
}

// ---------- the terraces, with what is printed on their treads and risers ----------
const EXPX = Array.from({ length: 8 }, (_, i) => 9 + i * 1.7); // the 8 exponent wires
const RETX = Array.from({ length: 5 }, (_, i) => TX0 + 3 + i * 1.8); // the result's way back
const ADX = Array.from({ length: 6 }, (_, i) => -2 + i * 1.6); // the third operand
T.forEach((t, i) => {
  const b = boxOf(TX0, t.y0, TX1, t.y1, 0, t.z);
  const next = T[i + 1];
  const nz = next ? next.z : 0;
  // wires in the riser, one per column of bits
  const riser = [];
  if (i > 0 && next) for (let c = 0; c < COLS; c++) riser.push(ln([cx(c), t.y1, t.z], [cx(c), t.y1, nz]));
  // metal layers in section on the right-hand face
  const strata = [];
  for (let z = 4; z < t.z - 2; z += z < 18 ? 3.4 : 6.5) strata.push(ln([TX1, t.y0, z], [TX1, t.y1, z]));
  const face = L(strata.join(""), { tone: "faint" }) + L(riser.join(""), { tone: "lo" });
  // the bit columns, printed on the treads where bits travel
  const col = [];
  if (i > 0 && i < T.length - 1) for (let c = 0; c < COLS; c++) col.push(ln([cx(c), t.y0, t.z], [cx(c), t.y1, t.z]));
  let svg = on([-1], "simt-lane", slab(b, "mid", { crease: "hi", inner: face + L(col.join(""), { tone: "faint" }) }));
  // the way back of the result, up the left-hand edge
  const back = RETX.map((x, n) => {
    if (i === 0) return poly([[x, TOP.y1, t.z], [x, -112 + n * 1.6, t.z], [CX0, -112 + n * 1.6, t.z]]);
    if (!next) return poly([[x, t.y0, t.z], [x, TY1 - 5 - n * 0.9, t.z], [CX0, TY1 - 5 - n * 0.9, t.z]]);
    return ln([x, t.y0, t.z], [x, t.y1, t.z]);
  });
  if (next) RETX.forEach((x) => back.push(ln([x, t.y1, t.z], [x, t.y1, nz])));
  svg += on([3], "fma", L(back.join(""), { tone: "lo" }));
  // the exponent bus, down the right-hand edge
  const ex = EXPX.map((x, n) => (i === 0 ? poly([[RX0 - 6, t.y1 - 1.5 - n * 0.6, t.z], [x, t.y1 - 1.5 - n * 0.6, t.z], [x, t.y1, t.z]]) : ln([x, t.y0, t.z], [x, t.y1, t.z])));
  if (next) EXPX.forEach((x) => ex.push(ln([x, t.y1, t.z], [x, t.y1, nz])));
  svg += on([0, 1, 3], "fma", L(ex.join(""), { tone: "lo" }));
  put(b, svg);
});
// the lane's floor plate, with the lanes next to it: same staircase, seen on edge
const PLATE = { x: TX0 - 22, y: TY0 - 2, w: TX1 - TX0 + 24, d: TY1 - TY0 + 4, r: 2 };
const plate = boxOf(PLATE.x, PLATE.y, PLATE.x + PLATE.w, PLATE.y + PLATE.d, GROUND, 0);
put(plate, `<path class="iso-halo" d="${k.haloOf(PLATE, GROUND, 8, P)}"/>` + card("simt-lane", slab(plate, "hi", { r: 2, bevel: 0.8, inner: L(k.sideSeam(PLATE, GROUND + 3, P, 5) + k.sideSeam(PLATE, GROUND + 5, P, 5), { tone: "lo" }) })));
for (const x of [TX0 - 20, TX0 - 10.5]) {
  T.forEach((t) => {
    const b = boxOf(x, t.y0, x + 7, t.y1, 0, t.z);
    const tick = [];
    for (let y = t.y0 + 3; y < t.y1 - 1; y += 4.5) tick.push(ln([x + 1.4, y, t.z], [x + 5.6, y, t.z]));
    put(b, card("simt-lane", slab(b, "lo", { crease: "lo" }) + L(tick.join(""), { tone: "faint" })));
  });
}

// ---------- register file ----------
const RF = boxOf(CX0, -125, CX1, -104, TOP.z, TOP.z + 11);
{
  const z = RF.z1, g = [], rows = [], cells = [];
  for (let i = 0; i <= 32; i++) { const x = RF.x0 + 8 + ((RF.x1 - RF.x0 - 8) * i) / 32; g.push(poly([[x, RF.y0, z], [x, RF.y1, z], [x, RF.y1, z - 4]])); }
  for (let y = RF.y0 + 3; y < RF.y1; y += 3) rows.push(ln([RF.x0, y, z], [RF.x1, y, z]));
  for (let r = 0; r < 7; r++) for (let i = 0; i < 32; i++) if ((r * 7 + i * i * 3 + i * r) % 5 < 2) {
    const w = (RF.x1 - RF.x0 - 8) / 32, x = RF.x0 + 8 + w * i, y = RF.y0 + 3 * r;
    cells.push(rectTop(x + 1.4, y + 0.8, x + w - 1.4, y + 2.2, z));
  }
  put(RF, card("register-file", slab(RF, "hi", { bevel: 0.5, crease: "mid", inner: L(ln([RF.x0, RF.y1, z - 4], [RF.x1, RF.y1, z - 4]), { tone: "lo" }) }) + L(g.join("") + rows.join(""), { tone: "faint" }) + ones(cells.join(""))));
  // its port and decoder block, in the right-hand channel
  const dec = boxOf(RX0, -125, RX1, -104, TOP.z, TOP.z + 7);
  const f = [];
  for (let y = -122; y < -105; y += 3) f.push(poly([[RX0 + 2, y, dec.z1], [RX1, y, dec.z1], [RX1, y, dec.z1 - 5]]));
  put(dec, card("register-file", slab(dec, "mid") + L(f.join(""), { tone: "lo" })));
}

// ---------- the three operands and the result: sign, exponent, mantissa ----------
const BW = (CX1 - CX0 - 6) / 32;
const bitX = (i) => CX0 + i * BW + (i > 0 ? 3 : 0) + (i > 8 ? 3 : 0); // left edge of bit i, sign first
function number(v, y0, z, wrap) {
  const bits = bitsOf(v);
  for (const [a, b, h] of [[0, 1, 4.4], [1, 9, 3.2], [9, 32, 2.2]]) {
    const r = bitRow(bitX(a), bitX(b - 1) + BW, y0, y0 + 5.4, z, h, b - a, { tone: "hi" });
    put(r.box, wrap(r.svg));
    for (let i = a; i < b; i++) if (bits[i]) {
      const key = boxOf(bitX(i) + 0.9, y0 + 0.9, bitX(i) + BW - 0.9, y0 + 4.5, z + h, z + h + 1.8);
      put(key, wrap(slab(key, "hi", { crease: "none" }) + ones(rectTop(key.x0, key.y0, key.x1, key.y1, key.z1))));
    }
  }
}
const OPY = [-100.5, -93, -85.5];
[A, B, C].forEach((v, i) => number(v, OPY[i], TOP.z, (s) => card("floating-point", s)));

// ---------- multiplier: 13 rows, each two columns further left ----------
const rowY = (i) => MUL.y0 + 2 + i * RP;
ROWS.forEach((r, i) => {
  const x0 = cx(r.lo + 24) - p / 2, x1 = cx(r.lo) + p / 2, y0 = rowY(i), y1 = y0 + 3.7;
  const s = bitRow(x0, x1, y0, y1, MUL.z, 3, 25, { tone: "hi", set: (n) => r.bits[24 - n] });
  put(s.box, card("multiplier", s.svg + flash(1, i / 13, rectTop(x0, y0, x1, y1, MUL.z + 3))));
  // the Booth recoder of the row: it reads three bits of the other mantissa
  const e = boxOf(x1 + 1.2, y0 + 0.3, x1 + 5.4, y0 + 3.4, MUL.z, MUL.z + 2);
  if (e.x1 < RX0) put(e, card("multiplier", slab(e, "mid", { crease: "lo" }) + D([at([x1 + 3.3, y0 + 1.8, e.z1])], { size: 0.6, tone: "hi" })));
});

// ---------- pipeline registers: a row of flip-flops at the foot of each stage ----------
const PIPES = [];
function pipe(y0, z) {
  const r = bitRow(CX0, CX1, y0, y0 + 3.6, z, 5, COLS, { tone: "hi", crease: "mid" });
  const seam = L(ln([CX0, y0 + 1.8, z + 5], [CX1, y0 + 1.8, z + 5]) + ln([CX0, y0 + 3.6, z + 2.4], [CX1, y0 + 3.6, z + 2.4]), { tone: "mid" });
  put(r.box, card("pipeline-register", r.svg + seam + flash(3, 2, rectTop(CX0, y0, CX1, y0 + 3.6, z + 5))));
  // its clock driver
  const d = boxOf(RX0, y0 - 0.2, RX0 + 8, y0 + 3.8, z, z + 5);
  put(d, card("pipeline-register", slab(d, "hi", { crease: "mid" }) + D([at([RX0 + 4, y0 + 1.8, z + 5])], { size: 0.9, tone: "hi" })));
  PIPES.push([y0, z]);
}
pipe(MUL.y1 - 4.4, MUL.z);

// ---------- the exponent adder and the aligner of the third operand ----------
const EXA = boxOf(RX0, MUL.y0 + 3, RX1, MUL.y0 + 32, MUL.z, MUL.z + 8);
{
  const z = EXA.z1, g = [], c = [];
  for (let i = 0; i < 8; i++) {
    const y = EXA.y0 + 1.5 + i * 3.3;
    g.push(rectTop(RX0 + 2, y, RX0 + 8, y + 2.4, z), rectTop(RX0 + 10, y, RX0 + 16, y + 2.4, z), rectTop(RX0 + 19, y, RX0 + 25, y + 2.4, z));
    c.push(ln([RX0 + 8, y + 1.2, z], [RX0 + 10, y + 1.2, z]), ln([RX0 + 16, y + 1.2, z], [RX0 + 19, y + 1.2, z]));
    if (i < 7) c.push(ln([RX0 + 17.5, y + 1.2, z], [RX0 + 17.5, y + 4.5, z]));
    c.push(ln([RX1, y + 1.2, z], [RX1, y + 1.2, z - 5]));
  }
  put(EXA, on([0, 1, 3], "fma", slab(EXA, "hi", { bevel: 0.5, crease: "mid" }) + L(c.join(""), { tone: "lo" }) + L(g.join(""), { tone: "mid" })));
}
const ALI = boxOf(RX0, MUL.y0 + 36, RX1, MUL.y1 - 7, MUL.z, MUL.z + 5);
{
  const g = [], z = ALI.z1;
  for (let i = 0; i < 9; i++) for (const s of [0, 1, 2]) { const x = RX0 + 2 + i * 2.6, y = ALI.y0 + 2 + s * 7.3; g.push(ln([x, y, z], [Math.min(RX1 - 1, x + 2.6 * (s + 1) * 0.8), y + 6, z])); }
  const bars = [0, 1, 2, 3].map((s) => ln([RX0, ALI.y0 + 1.4 + s * 7.3, z], [RX1, ALI.y0 + 1.4 + s * 7.3, z])).join("");
  put(ALI, on([0, 2], "fma", slab(ALI, "mid", { bevel: 0.4 }) + L(g.join(""), { tone: "lo" }) + L(bars, { tone: "mid" })));
}

// ---------- the compressor tree ----------
const nRows = LEVELS.reduce((s, fa) => s + Math.max(...fa), 0);
let seen = 0;
const LINK = { level: 1, row: 1 }; // the full adder opened up on the right
let cell = null;
{
  // the third operand, aligned on the product: 0.1 enters here
  const y = TREE[0].y0 + 1.6, z = TREE[0].z;
  const r = bitRow(CX0, CX1, y, y + 3.4, z, 1.8, COLS, { tone: "mid", set: (n) => { const c = COLS - 1 - n - 21; return c >= 0 && c < 24 && bit(0xcccccd, c); } });
  put(r.box, on([0, 2], "fma", r.svg));
}
LEVELS.forEach((fa, l) => {
  const t = TREE[l], z = t.z, n = Math.max(...fa);
  for (let r = 0; r < n; r++) {
    const y0 = t.y0 + 1.4 + (l === 0 ? 5 : 0) + r * FP, y1 = y0 + FD;
    let run = null;
    for (let c = 0; c <= COLS; c++) {
      if (c < COLS && fa[c] > r) { if (run === null) run = c; continue; }
      if (run === null) continue;
      const x0 = cx(c - 1) - p / 2, x1 = cx(run) + p / 2;
      const s = bitRow(x0, x1, y0, y1, z, 3.4, c - run, { tone: "hi" });
      const dots = [];
      for (let q = run; q < c; q++) dots.push(at([cx(q), y0 + 1.1, z + 3.4]), at([cx(q) - 0.7, y0 + 2.5, z + 3.4]), at([cx(q) + 0.7, y0 + 2.5, z + 3.4]));
      put(s.box, card("compressor-tree", s.svg + D(dots, { size: 0.42, tone: "mid" }) + flash(2, (seen + r) / nRows, rectTop(x0, y0, x1, y1, z + 3.4))));
      if (l === LINK.level && r === LINK.row && !cell) cell = boxOf(x1 - p, y0, x1, y1, z + 3.4, z + 6.4);
      run = null;
    }
  }
  seen += n;
});
put(cell, card("full-adder", slab(cell, "hi", { crease: "hi" }) + ones(rectTop(cell.x0, cell.y0, cell.x1, cell.y1, cell.z1))));

// ---------- the wide adder ----------
pipe(ADD.y0 + 2, ADD.z);
const WA = boxOf(CX0, ADD.y0 + 9, CX1, ADD.y0 + 26, ADD.z, ADD.z + 5);
{
  const z = WA.z1, lines = [], nodes = [], lv = 6, dy = (WA.y1 - WA.y0 - 3) / lv;
  const yy = (l) => WA.y0 + 1.5 + l * dy;
  for (let c = 0; c < COLS; c++) lines.push(ln([cx(c), yy(0), z], [cx(c), yy(lv), z]));
  const diag = [];
  for (let l = 0; l < lv; l++) {
    const s = 2 ** l; // Sklansky: every column of the upper half takes the carry of the lower half
    for (let c = 0; c < COLS; c++) if (Math.floor(c / s) % 2 === 1) {
      nodes.push(at([cx(c), yy(l + 1), z]));
      if (c % s === 0) diag.push(poly([[cx(c - 1), yy(l), z], [cx(c), yy(l + 1), z], [cx(Math.min(COLS - 1, c + s - 1)), yy(l + 1), z]]));
    }
  }
  const front = [];
  for (let c = 1; c < COLS; c++) front.push(ln([CX1 - c * p, WA.y1, z], [CX1 - c * p, WA.y1, z - 5]));
  put(WA, on([0, 2], "fma", slab(WA, "hi", { crease: "mid", bevel: 0.3, inner: L(front.join(""), { tone: "faint" }) }) + L(lines.join(""), { tone: "faint" }) + L(diag.join(""), { tone: "mid" }) + D(nodes, { size: 0.7, tone: "hi" })));
}
pipe(ADD.y1 - 4.6, ADD.z);

// ---------- normaliser, rounder, result ----------
const NO = boxOf(CX0, OUT.y0 + 1.6, CX1, OUT.y0 + 14.6, OUT.z, OUT.z + 5);
{
  const z = NO.z1, d = [], bars = [], h = (NO.y1 - NO.y0) / 3;
  for (let s = 0; s < 3; s++) {
    const sh = [4, 2, 1][s] * p, y = NO.y0 + s * h;
    if (s) bars.push(ln([CX0, y, z], [CX1, y, z]));
    for (let c = 0; c < COLS; c += 1) if (cx(c) - sh > CX0) d.push(ln([cx(c), y + 0.6, z], [cx(c) - sh, y + h - 0.6, z]));
  }
  put(NO, on([0, 3], "fma", slab(NO, "hi", { crease: "mid", bevel: 0.3 }) + L(d.join(""), { tone: "lo" }) + L(bars.join(""), { tone: "mid" })));
  const x0 = bitX(9);
  const ro = bitRow(x0, CX1, OUT.y0 + 16.6, OUT.y0 + 20.4, OUT.z, 3.4, 24, { tone: "hi" });
  put(ro.box, on([0, 3], "fma", ro.svg + D(Array.from({ length: 24 }, (_, i) => at([x0 + ((CX1 - x0) * (i + 0.5)) / 24, OUT.y0 + 18.5, OUT.z + 3.4])), { size: 0.5, tone: "mid" })));
  // the exponent corrected by the shift
  const ea = boxOf(RX0, OUT.y0 + 4, RX1, OUT.y0 + 20, OUT.z, OUT.z + 6);
  const g = Array.from({ length: 8 }, (_, i) => rectTop(RX0 + 2 + i * 3, OUT.y0 + 6, RX0 + 4.2 + i * 3, OUT.y0 + 18, ea.z1));
  put(ea, on([0, 3], "fma", slab(ea, "hi", { crease: "mid", bevel: 0.4 }) + L(g.join(""), { tone: "mid" })));
}
const RY = OUT.y0 + 23.2;
number(R, RY, OUT.z, (s) => card("pipeline-register", s));

// ---------- specimen 1: the whole die ----------
function pedestal(T0, z1, ids) {
  const b = boxOf(T0.x, T0.y, T0.x + T0.w, T0.y + T0.d, GROUND, z1 - 3);
  const scr = k.corners(T0, 4);
  const svg = slab(b, "hi", { r: 3, bevel: 0.8, crease: "mid", inner: L(k.sideSeam(T0, GROUND + 4, P, 5), { tone: "lo" }) }) + L(scr.map(([x, y]) => k.ring(x, y, 1.5, b.z1, P, 14)).join(""), { tone: "mid" }) + D(scr.map(([x, y]) => at([x, y, b.z1])), { size: 0.5 });
  put(b, `<path class="iso-halo" d="${k.haloOf(T0, GROUND, z1, P)}"/>` + on([-1], ids, svg));
}
pedestal(DIE, ZF, "gpu-die");
const DB = boxOf(DIE.x + 7, DIE.y + 7, DIE.x + DIE.w - 7, DIE.y + DIE.d - 7, ZF - 3, ZF + 1);
let SM = null;
{
  put(DB, card("gpu-die", slab(DB, "hi", { crease: "hi", r: 0.4 })));
  const z = DB.z1, x0 = DB.x0, y0 = DB.y0, w = DB.x1 - x0, d = DB.y1 - y0;
  // memory interfaces on two sides, the host link on a third
  const phy = [];
  for (let i = 0; i < 8; i++) for (const xx of [x0 + 1.4, x0 + w - 6.4]) phy.push([xx, y0 + 3 + i * ((d - 6) / 8), 5, (d - 6) / 8 - 1]);
  for (const [x, y, ww, dd] of phy) { const b = boxOf(x, y, x + ww, y + dd, z, z + 1.2); put(b, card("gpu-die", slab(b, "mid", { crease: "lo" }) + L([1, 2, 3].map((i) => ln([x, y + (dd * i) / 4, b.z1], [x + ww, y + (dd * i) / 4, b.z1])).join(""), { tone: "faint" }))); }
  // seven clusters of twelve stream processors: 84 of them, 10,752 lanes
  const gx = x0 + 8.4, gw = (w - 16.8) / 4, gd = (d - 13) / 2;
  for (let g = 0; g < 8; g++) {
    const X = gx + (g % 4) * gw + 0.7, Yg = y0 + 2 + (g > 3 ? gd + 9 : 0), W = gw - 1.4;
    const b = boxOf(X, Yg, X + W, Yg + gd, z, z + 2.2), t = b.z1, c = [];
    if (g === 7) {
      for (let i = 1; i < 5; i++) c.push(ln([X, Yg + (gd * i) / 5, t], [X + W, Yg + (gd * i) / 5, t]));
      put(b, card("gpu-die", slab(b, "mid", { crease: "lo" }) + L(c.join(""), { tone: "lo" })));
      continue;
    }
    for (let r = 0; r < 6; r++) for (let q = 0; q < 2; q++) {
      const a = [X + 1 + q * (W / 2 - 0.3), Yg + 1 + (r * (gd - 1.4)) / 6];
      const e = [a[0] + W / 2 - 1.7, a[1] + (gd - 1.4) / 6 - 1];
      c.push(rectTop(a[0], a[1], e[0], e[1], t));
      if (g === 4 && r === 3 && q === 0) SM = boxOf(a[0], a[1], e[0], e[1], t, t + 2.4);
    }
    put(b, card("gpu-die", slab(b, "hi", { crease: "mid" }) + `<path class="alu-sm" d="${c.join("")}"/>` + L(c.join(""), { tone: "mid" })));
  }
  put(SM, on([0, 4], "gpu-die", slab(SM, "hi", { crease: "hi" }) + ones(rectTop(SM.x0, SM.y0, SM.x1, SM.y1, SM.z1))));
  // the shared cache and crossbar between the two rows
  const l2 = boxOf(gx + 0.7, y0 + 2 + gd + 1.4, x0 + w - 9.1, y0 + 2 + gd + 7.6, z, z + 1.6), c = [];
  for (let x = l2.x0 + 3; x < l2.x1; x += 3) c.push(ln([x, l2.y0, l2.z1], [x, l2.y1, l2.z1]));
  put(l2, card("gpu-die", slab(l2, "mid") + L(c.join("") + ln([l2.x0, (l2.y0 + l2.y1) / 2, l2.z1], [l2.x1, (l2.y0 + l2.y1) / 2, l2.z1]), { tone: "lo" })));
}

// ---------- specimen 2: one full adder, 28 transistors ----------
pedestal(FA, ZF, "full-adder");
const FP0 = boxOf(FA.x + 7, FA.y + 6, FA.x + FA.w - 7, FA.y + FA.d - 6, ZF - 3, ZF);
put(FP0, card("full-adder", slab(FP0, "mid", { crease: "lo", r: 0.4 })));
const GP = (FP0.y1 - FP0.y0 - 6) / 15.6; // gate pitch
// gates of a mirror adder, back to front: which signal each one carries
const GATES = ["A", "B", "C", "B", "A", "A", "B", "C", "K", "C", "B", "A", "S", "K"];
const gy = (i) => FP0.y0 + 3 + GP * (i + (i === 13 ? 2 : 1)); // centre of gate i; a break before the last
const gapY = (i) => (i === 13 ? gy(12) + GP / 2 : i === 14 ? gy(13) - GP / 2 : i === 15 ? gy(13) + GP / 2 : gy(0) + GP * (i - 0.5));
const FX = (o) => FP0.x0 + o; // 98 wide
const PFIN = [16, 22, 28], NFIN = [70, 76, 82];
const FH = 3.2, GH = 5, M1 = [6, 7.4], M2 = [9.4, 11];
const TRACK = { A: 40, B: 45.5, C: 51, K: 56.5, S: 62 };
// wells under the two strips
for (const [a, b, c] of [[12, 32, "alu-well"], [66, 86, "alu-well"]]) items[items.length - 1].svg += card("full-adder", `<path class="${c}" d="${rectTop(FX(a), FP0.y0 + 2, FX(b), FP0.y1 - 2, ZF)}"/>` + L(rectTop(FX(a), FP0.y0 + 2, FX(b), FP0.y1 - 2, ZF), { tone: "lo" }));
const GW = 2.8;
const gb = [];
GATES.forEach((s, i) => {
  const b = boxOf(FX(12.5), gy(i) - GW / 2, FX(85.5), gy(i) + GW / 2, ZF, ZF + GH);
  // the gate wraps each fin
  const wraps = [...PFIN, ...NFIN].map((f) => poly([[FX(f - 1.7), b.y1, ZF], [FX(f - 1.7), b.y1, ZF + FH + 0.9], [FX(f + 1.7), b.y1, ZF + FH + 0.9], [FX(f + 1.7), b.y1, ZF]])).join("");
  gb.push(b);
  // the two channels it controls: 14 × 2 = 28
  const ch = [[13.5, 30.5], [67.5, 84.5]].map(([a, c]) => rectTop(FX(a), b.y0 + 0.5, FX(c), b.y1 - 0.5, b.z1)).join("");
  put(b, card("transistor", slab(b, "hi", { crease: "mid", inner: L(wraps, { tone: "mid" }) }) + ones(ch) + (i === 3 ? flash(4, 0.45, rectTop(b.x0, b.y0, b.x1, b.y1, b.z1)) : "")));
});
// fins between the gates
const edges = [[gy(0) - GP * 0.8, gb[0].y0]];
for (let i = 0; i < 13; i++) {
  if (i === 12) { edges.push([gb[12].y1, gy(12) + GP * 0.8], [gy(13) - GP * 0.8, gb[13].y0]); } else edges.push([gb[i].y1, gb[i + 1].y0]);
}
edges.push([gb[13].y1, gy(13) + GP * 0.8]);
for (const [a, b] of edges) for (const f of [...PFIN, ...NFIN]) {
  const q = boxOf(FX(f - 1.1), a, FX(f + 1.1), b, ZF, ZF + FH);
  put(q, card("transistor", slab(q, "mid", { crease: "lo" })));
}
// metal: rails, straps to the rails, output bars crossing between the two strips
const metal = (a, y0, b, y1, z = M1, tone = "hi", inner = "") => { const q = boxOf(FX(a), y0, FX(b), y1, ZF + z[0], ZF + z[1]); put(q, card("full-adder", slab(q, tone, { crease: "mid" }) + inner)); return q; };
const post = (x, y, z0, z1, s = 0.9) => { const q = boxOf(FX(x) - s, y - s, FX(x) + s, y + s, ZF + z0, ZF + z1); put(q, card("full-adder", slab(q, "mid", { crease: "none" }))); };
for (const [a, b] of [[1.5, 8], [90, 96.5]]) {
  const q = boxOf(FX(a), FP0.y0 + 1.5, FX(b), FP0.y1 - 1.5, ZF, ZF + M1[1]);
  put(q, card("full-adder", slab(q, "hi", { crease: "hi", bevel: 0.5 })));
}
for (const g of [1, 5, 7, 12, 15]) {
  const y = gapY(g);
  metal(8, y - 0.9, 29.5, y + 0.9); metal(68.5, y - 0.9, 90, y + 0.9);
  for (const f of [...PFIN, ...NFIN]) post(f, y, FH, M1[0], 0.8);
}
for (const g of [3, 9, 13, 14]) {
  const y = gapY(g);
  metal(14.5, y - 0.9, 83.5, y + 0.9);
  for (const f of [...PFIN, ...NFIN]) post(f, y, FH, M1[0], 0.8);
}
// the input tracks A, B, C and the inner carry and sum, with a via down to each gate they drive
const mids = Object.entries(TRACK).map(([s, x]) => {
  const ys = GATES.flatMap((g, i) => (g === s ? [gy(i)] : []));
  if (s === "K") ys.push(gapY(3));
  if (s === "S") ys.push(gapY(9));
  for (const y of ys) post(x, y, GATES.some((g, i) => g === s && gy(i) === y) ? GH : M1[1], M2[0]);
  const y0 = "ABC".includes(s) ? FP0.y0 : Math.min(...ys) - 2, y1 = Math.max(...ys) + 2;
  const marks = ys.map((y) => rectTop(FX(x) - 0.9, y - 0.9, FX(x) + 0.9, y + 0.9, ZF + M2[1])).join("");
  return metal(x - 1.6, y0, x + 1.6, y1, M2, "hi", ones(marks));
});

// ---------- the two zooms: lane ← stream processor, full adder → specimen ----------
function beam(from, to, ids, steps) {
  const f = from.map(at), t = to.map(at);
  const quad = k.pathOf([f[0], f[1], t[1], t[0]], true);
  return on(steps, ids, `<path class="alu-beam" d="${quad}"/>` + L(k.pathOf([f[0], t[0]]) + k.pathOf([f[1], t[1]]), { tone: "mid", dashed: true }));
}
const zoomFA = beam([[cell.x1, cell.y0, cell.z1], [cell.x1, cell.y1, cell.z1]], [[FA.x + 1, FA.y + 1, ZF - 3], [FA.x + 1, FA.y + FA.d - 1, ZF - 3]], "full-adder", [2, 4]);

// ---------- paths of the pulse ----------
const mid = (b) => [(b.x0 + b.x1) / 2, (b.y0 + b.y1) / 2, b.z1];
const stairs = (x, from, to) => T.slice(from, to).flatMap((t) => [[x, t.y0, t.z + 0.1], [x, t.y1, t.z + 0.1]]);
const xm = cx(24);
const g21 = [[xm, RF.y1 - 3, RF.z1], [xm, RF.y1, RF.z1], [xm, RF.y1, TOP.z], [xm, OPY[0] + 2.7, TOP.z + 2.2], [xm, OPY[2] + 2.7, TOP.z + 2.2], ...stairs(xm, 1, T.length - 1), [xm, OUT.y0, OUT.z], [xm, RY + 2.7, OUT.z + 2.2]];
const g22 = [[bitX(20), OPY[1] + 2.7, TOP.z + 2.2], [bitX(20), TOP.y1, TOP.z], [bitX(20), TOP.y1, MUL.z]];
ROWS.forEach((r, i) => g22.push([cx(r.lo + (i % 2 ? 4 : 20)), rowY(i) + 1.8, MUL.z + 3]));
g22.push([cx(30), MUL.y1 - 2.6, MUL.z + 5]);
const g23 = [[xm, MUL.y1 - 2.6, MUL.z + 5], [xm, MUL.y1, MUL.z]];
TREE.forEach((t, i) => { const x = xm + (i % 2 ? 1 : -1) * (28 - i * 4); g23.push([x, t.y0, t.z], [x, t.y0 + 2, t.z + 3.4], [x, t.y1 - 1, t.z + 3.4], [x, t.y1, t.z]); });
g23.push([xm, ADD.y0, ADD.z], [xm, ADD.y0 + 3.8, ADD.z + 5], [cx(8), WA.y0 + 1.5, WA.z1], [cx(44), WA.y1 - 1.5, WA.z1]);
const lx = RETX[2];
const g24 = [[cx(40), WA.y1 - 3, WA.z1], [cx(40), ADD.y1 - 2.8, ADD.z + 5], [cx(40), ADD.y1, OUT.z], [cx(40), NO.y0, NO.z1], [cx(44), NO.y1, NO.z1], [cx(38), OUT.y0 + 18, OUT.z + 3.4], [cx(38), RY + 2.7, OUT.z + 2.2], [CX0, RY + 2.7, OUT.z + 2.2], [lx, RY + 2.7, OUT.z],
  ...T.slice(1).reverse().flatMap((t) => [[lx, t.y1, t.z], [lx, t.y0, t.z]]).slice(1), [lx, TOP.y1, TOP.z], [lx, -110, TOP.z], [CX0, -110, TOP.z], [CX0, -110, RF.z1], [CX0 + 30, -113, RF.z1]];
const tB = FX(TRACK.B), yK = gapY(3);
const g25 = [[tB, FP0.y0, ZF + M2[1]], [tB, gy(3), ZF + M2[1]], [tB, gy(3), ZF + GH], [FX(28), gy(3), ZF + GH],
  [FX(28), yK, ZF + M1[1]], [FX(TRACK.K), yK, ZF + M1[1]], [FX(TRACK.K), yK, ZF + M2[1]], [FX(TRACK.K), gy(13), ZF + M2[1]], [FX(TRACK.K), gy(13), ZF + GH], [FX(76), gy(13), ZF + GH], [FX(76), gapY(14), ZF + M1[1]], [FX(83.5), gapY(14), ZF + M1[1]]];

J.write({
  file: "alu",
  fig: "Fig 5",
  title: "Une voie, jusqu'au transistor",
  label:
    "Une voie du GPU, dessinée comme un escalier que les nombres descendent. En haut, le fichier de registres et les trois opérandes de 32 bits, avec leurs vrais bits en relief. Puis les 13 lignes décalées du multiplieur, avec l'additionneur d'exposants à côté. Puis l'arbre de compression, une marche par étage, avec de moins en moins de rangées, l'additionneur large, le recalage, l'arrondi et le résultat, qui remonte par le bord gauche. À droite, deux échantillons : la puce entière avec ses 84 SM, et un additionneur complet de l'arbre, ouvert : 14 grilles qui croisent deux bandes d'ailettes, soit 28 transistors.",
  caption:
    "Schéma en volume d'une unité FMA 32 bits : les blocs suivent le trajet du calcul, pas le plan exact de la puce. Les bits en relief sont les vrais : 0,8, 0,5 et 0,1 en haut, 0,5 en bas. Chaque marche de l'arbre porte les additionneurs complets nécessaires dans chacune des 49 colonnes. À droite, une puce de classe GB203 et un additionneur classique à 28 transistors.",
  body: [paint(items), zoomFA],
  paths: { g21, g22, g23, g24, g25 },
  readouts: {
    g21: "0,8 × 0,5 + 0,1 = 0,5 · 32 bits",
    g22: "24 × 24 bits → 13 lignes",
    g23: "3 bits → 2 · 13 lignes → 2",
    g24: "≈ 4 cycles ≈ 1,5 ns à 2,6 GHz",
    g25: "14 grilles × 2 = 28 transistors",
  },
  holds: { g25: 1.3 },
  anchors: {
    "floating-point": [bitX(12) + BW / 2, OPY[2] + 2.7, TOP.z + 4],
    fma: [RX1 - 3, EXA.y0 + 6, EXA.z1],
    "simt-lane": [TX0 - 16.5, 84, T.find((t) => t.y1 > 84).z],
    multiplier: [cx(40), rowY(10) + 1.8, MUL.z + 3],
    "compressor-tree": [cx(34), TREE[1].y0 + 5, TREE[1].z + 3.4],
    "full-adder": [FX(5), gy(9), ZF + M1[1]],
    "pipeline-register": [cx(20), ADD.y0 + 3.8, ADD.z + 5],
    "register-file": [cx(20), -114, RF.z1],
    transistor: [FX(76), gy(6), ZF + GH],
    "gpu-die": [DB.x1 - 22, DB.y0 + 12, DB.z1 + 2.2],
  },
  en: {
    title: "One lane, down to the transistor",
    label:
      "One lane of the GPU, drawn as a staircase the numbers walk down. At the top, the register file and the three 32-bit operands, with their real bits raised. Then the 13 shifted rows of the multiplier, with the exponent adder beside them. Then the compressor tree, one step per level, with fewer and fewer rows, the wide adder, the normaliser, the rounder and the result, which climbs back up along the left edge. On the right, two specimens: the whole chip with its 84 SMs, and one full adder of the tree, opened up: 14 gates crossing two strips of fins, 28 transistors in all.",
    caption:
      "A 32-bit FMA unit drawn in volume: the blocks follow the path of the calculation, not the exact floor plan of the chip. The raised bits are the real ones: 0.8, 0.5 and 0.1 at the top, 0.5 at the bottom. Each step of the tree carries the full adders needed in each of the 49 columns. On the right, a GB203-class chip and a classic 28-transistor adder.",
    readouts: {
      g21: "0.8 × 0.5 + 0.1 = 0.5 · 32 bits",
      g22: "24 × 24 bits → 13 rows",
      g23: "3 bits → 2 · 13 rows → 2",
      g24: "≈ 4 cycles ≈ 1.5 ns at 2.6 GHz",
      g25: "14 gates × 2 = 28 transistors",
    },
  },
  extraLive: `
const FL = ${JSON.stringify(FLASH.map((f) => [f.step, +f.order.toFixed(3)]))};
const flashes = [...svg.querySelectorAll('[data-flash]')].sort((a, b) => a.dataset.flash - b.dataset.flash);
const chosen = [...svg.querySelectorAll('[data-steps]')].map((el) => [el, el.dataset.steps.split(' ').map(Number)]);
function phaseShow(index) {
  chosen.forEach(([el, s]) => el.toggleAttribute('data-on', s.includes(index)));
  flashes.forEach((el) => { el.style.opacity = '0'; });
}
// the rows light up one after the other as the pulse reaches them; the registers tick together
function phaseFrame({ index, d, total, calm, after }) {
  const t = d / (total || 1);
  const span = [null, [0.1, 0.92], [0.05, 0.62], null, [0, 1]][index];
  flashes.forEach((el, i) => {
    const [step, order] = FL[i];
    let o = 0;
    if (step === index && !calm) {
      if (order > 1) o = 0.55 * Math.max(0, 1 - ((t * 4) % 1) * 2.2) * (after > 0 ? 0 : 1);
      else {
        const at = span[0] + order * (span[1] - span[0]);
        o = 0.6 * Math.min(1, Math.max(0, (t - at) / 0.03)) * Math.max(0, 1 - Math.max(0, t - at - 0.05) / 0.22);
      }
    }
    el.style.opacity = o.toFixed(2);
  });
}
`,
  extraCss: `<style>
.alu-one{fill:var(--anatomy-hi);stroke:none;opacity:.82}
.alu-well{fill:var(--anatomy-top);stroke:none;opacity:.8}
.alu-sm{fill:var(--anatomy-faint);stroke:none}
.hwf-card[data-on] .alu-sm{fill:var(--anatomy-lit-shade)}
.alu-beam{fill:var(--anatomy-hi);stroke:none;opacity:.05}
.hwf-card[data-on] .alu-one{fill:var(--anatomy-lit);opacity:1}
.hwf-card[data-on] .alu-beam{fill:var(--anatomy-lit);opacity:.12}
.alu-flash{fill:var(--anatomy-lit);stroke:none;opacity:0;pointer-events:none}
</style>`,
});
console.log(`levels ${LEVELS.length} rows ${LEVELS.map((f) => Math.max(...f))} max ${Math.max(...heights)} items ${items.length} depth ${TY0}..${TY1}`);
