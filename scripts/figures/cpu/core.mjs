// Phase « À l'intérieur d'un cœur » (c08–c15) of the CPU page journey, drawn with the anatomy
// skill, framed by ../journey.mjs.
// The object: one core cut out of the die, as a raised floorplan block of silicon. Each unit stands
// on the metal stack like a block of machinery, laid out the way a die shot of a recent x86 core
// (Zen 4 class) shows it: the front-end along the back edge, the reorder buffer and the schedulers in
// the middle, the execution ports, load/store and L1 data in front, the 1 MB L2 along the left edge.
// 1 unit ≈ 6 µm (the core with its L2 is about 2,5 × 1,6 mm).
import { journey } from "../journey.mjs";

// ---------- world ----------
const BASE = { x: -206, y: -132, w: 412, d: 264, r: 3 };
const Z0 = 10; // top of the metal stack, where the units stand

const J = await journey({
  page: "cpu",
  phase: "core",
  fit: [
    [BASE.x, BASE.y, 0], [BASE.x + BASE.w, BASE.y, 0], [BASE.x, BASE.y + BASE.d, 0], [BASE.x + BASE.w, BASE.y + BASE.d, 0],
    [BASE.x, BASE.y, Z0 + 16], [BASE.x + BASE.w, BASE.y, Z0 + 16], [BASE.x, BASE.y + BASE.d, Z0 + 16],
  ],
  azimuth: 54,
  elevation: 36,
  height: 480,
  pad: 16,
});
const { k, P, at, S, L, D, poly, card } = J;
const dep = (x, y, z = 0) => k.depthOf([x, y, z], P);

// ---------- drawing helpers ----------
const slab = (plan, z, h, tone = "mid", o = {}) =>
  S(k.slabOf({ r: 0.5, ...plan }, z, h, P, o.steps ?? 2, o.bevel ?? 0.3), { tone, crease: o.crease ?? "faint", lit: o.lit, inner: o.inner });
const inset = (p, by) => ({ x: p.x + by, y: p.y + by, w: p.w - by * 2, d: p.d - by * 2, r: 0.3 });
const linesX = (p, z, step, from = 0) => {
  // lines along x, spread in y, edge to edge of the plan p
  const out = [];
  for (let y = p.y + step + from; y < p.y + p.d - 0.4; y += step) out.push(k.lineOnTop([p.x, y], [p.x + p.w, y], z, P));
  return out.join("");
};
const linesY = (p, z, step) => {
  const out = [];
  for (let x = p.x + step; x < p.x + p.w - 0.4; x += step) out.push(k.lineOnTop([x, p.y], [x, p.y + p.d], z, P));
  return out.join("");
};
const byDepth = (list, f) => [...list].sort((a, b) => f(a) - f(b));
const tileDepth = (t) => dep(t.x + t.w / 2, t.y + t.d / 2);

// SRAM macro: tiled sub-arrays (bit lines across each tile), a row-decoder spine between the
// two halves and a sense-amp strip along the near edge.
function sram(plan, z, { cols, rows, along = "x", spine = true, gap = 1.4 }) {
  const out = [];
  const half = spine ? 3.2 : 0; // spine width
  const inner = inset(plan, 2);
  const sense = { x: inner.x, y: inner.y + inner.d - 2.2, w: inner.w, d: 2.2, r: 0.2 };
  const area = { ...inner, d: inner.d - 3.2 };
  const tiles = [];
  const cw = (area.w - half - gap * (cols - 1)) / cols;
  const rh = (area.d - gap * (rows - 1)) / rows;
  for (let c = 0; c < cols; c++)
    for (let r = 0; r < rows; r++) {
      const shift = spine && c >= cols / 2 ? half : 0;
      tiles.push({ x: area.x + c * (cw + gap) + shift, y: area.y + r * (rh + gap), w: cw, d: rh, r: 0.2 });
    }
  if (spine) {
    const sx = area.x + (cols / 2) * (cw + gap) - gap / 2 - (half - gap) / 2 - 0.4;
    out.push(slab({ x: sx, y: area.y, w: half - 0.4, d: area.d, r: 0.2 }, z, 1.1, "mid", { crease: "none" }));
  }
  for (const t of byDepth(tiles, tileDepth)) {
    out.push(slab(t, z, 0.7, "lo", { crease: "none", bevel: 0 }));
    out.push(L(along === "x" ? linesX(t, z + 0.7, 1.25) : linesY(t, z + 0.7, 1.25), { tone: "faint" }));
  }
  out.push(slab(sense, z, 0.9, "mid", { crease: "none", bevel: 0 }));
  out.push(L(linesY(sense, z + 0.9, 2.4), { tone: "lo" }));
  return out.join("");
}

// standard-cell logic: a ring of power rail, cell rows across, a few vias
function logic(plan, z, rowStep = 2.6, vias = 3) {
  const out = [];
  const inner = inset(plan, 1.8);
  out.push(L(k.planOutline(inner, z, P, 1), { tone: "lo" }));
  out.push(L(linesX(inner, z, rowStep), { tone: "faint" }));
  const dots = [];
  for (let i = 0; i < vias; i++) dots.push(at([inner.x + inner.w * (0.2 + 0.6 * ((i * 0.618) % 1)), inner.y + inner.d * (0.25 + 0.5 * ((i * 0.382) % 1)), z]));
  out.push(D(dots, { size: 0.42, tone: "mid" }));
  return out.join("");
}

// a queue of entries: small slot blocks in a grid
function slotsOf(plan, z, nx, ny, h = 0.6, gap = 0.7) {
  const w = (plan.w - gap * (nx + 1)) / nx;
  const d = (plan.d - gap * (ny + 1)) / ny;
  const out = [];
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) out.push({ x: plan.x + gap + i * (w + gap), y: plan.y + gap + j * (d + gap), w, d, r: 0.2 });
  return { list: out, svg: byDepth(out, tileDepth).map((s) => slab(s, z, h, "lo", { crease: "none", bevel: 0 })).join("") };
}

// register file: dense word-line rows, read-port mux columns at both ends
function regfile(plan, z, step = 1.1) {
  const out = [];
  const inner = inset(plan, 1.6);
  const mux = 4.2;
  const core = { x: inner.x + mux + 0.8, y: inner.y, w: inner.w - 2 * (mux + 0.8), d: inner.d, r: 0.2 };
  out.push(slab(core, z, 0.5, "lo", { crease: "none", bevel: 0 }));
  out.push(L(linesX(core, z + 0.5, step), { tone: "lo" }));
  out.push(L(linesY(core, z + 0.5, 8), { tone: "faint" }));
  for (const x of [inner.x, inner.x + inner.w - mux]) {
    const m = { x, y: inner.y, w: mux, d: inner.d, r: 0.2 };
    out.push(slab(m, z, 1.2, "mid", { crease: "none", bevel: 0.2 }));
    out.push(L(linesX(m, z + 1.2, 2.2), { tone: "faint" }));
  }
  return out.join("");
}

const tok = (steps, plan, z, h = 1.6) => `<g class="cpu-tok" data-tok="${steps}">${slab({ r: 0.4, ...plan }, z, h, "hi", { lit: true, crease: "none", bevel: 0.2 })}</g>`;

// ---------- the units (plan, height, card, texture) ----------
const U = [];
const unit = (name, plan, h, cardIds, texture, extra = "") => {
  const u = { name, plan: { r: 0.8, ...plan }, h, card: cardIds, texture, extra };
  U.push(u);
  return u;
};
const T = (u) => Z0 + u.h; // top of a unit

// back row: the front-end
const BPU = unit("bpu", { x: -128, y: -126, w: 66, d: 54 }, 9, "branch-predictor", (p, z) => {
  // three prediction tables (BTB L1, BTB L2, TAGE) and the predictor logic in front
  const out = [];
  out.push(sram({ x: p.x, y: p.y, w: p.w, d: 23 }, z, { cols: 4, rows: 2 }));
  out.push(sram({ x: p.x, y: p.y + 22, w: 34, d: 18 }, z, { cols: 2, rows: 1 }));
  out.push(logic({ x: p.x + 35, y: p.y + 23, w: p.w - 37, d: 15 }, z, 2.2, 3));
  out.push(slab({ x: p.x + 3, y: p.y + 42, w: p.w - 6, d: 9.5, r: 0.4 }, z, 1.4, "mid"));
  out.push(L(linesY({ x: p.x + 3, y: p.y + 42, w: p.w - 6, d: 9.5 }, z + 1.4, 4), { tone: "lo" }));
  return out.join("");
});
const ITLB = unit("itlb", { x: -56, y: -108, w: 18, d: 30 }, 7, "tlb", (p, z) =>
  sram(p, z, { cols: 1, rows: 3, spine: false }) + "");
const L1I = unit("l1i", { x: -32, y: -126, w: 72, d: 54 }, 8, "l1", (p, z) => sram(p, z, { cols: 4, rows: 2 }));
const FETCH = unit("fetch", { x: 46, y: -118, w: 26, d: 44 }, 11, "fetch", (p, z) => {
  const out = [logic({ ...p, d: 22 }, z, 2.4, 2)];
  // the fetch buffer: 4 lines of 32 bytes in front
  const buf = { x: p.x + 2.5, y: p.y + 23, w: p.w - 5, d: 18, r: 0.4 };
  out.push(slab(buf, z, 0.8, "mid", { crease: "none" }));
  out.push(slotsOf({ ...buf, y: buf.y + 0.6, d: buf.d - 1.2 }, z + 0.8, 1, 4, 0.5).svg);
  return out.join("");
});
const ISA = { x: 78, y: -126, w: 62, d: 10 }; // pre-decode / instruction-length strip, inside the decoder block
const DEC = unit("dec", { x: 78, y: -126, w: 62, d: 54 }, 10, "decoder", (p, z) => {
  const out = [];
  out.push(card("isa", slab({ ...ISA, x: ISA.x + 2, y: ISA.y + 2, w: ISA.w - 4, d: ISA.d - 3, r: 0.4 }, z, 1.6, "mid") +
    L(linesY({ x: ISA.x + 2, y: ISA.y + 2, w: ISA.w - 4, d: ISA.d - 3 }, z + 1.6, 3.6), { tone: "lo" })));
  // four decoder slices
  const slices = Array.from({ length: 4 }, (_, i) => ({ x: p.x + 2 + i * 14.6, y: p.y + 12, w: 13, d: 39, r: 0.4 }));
  for (const s of byDepth(slices, tileDepth)) {
    out.push(slab(s, z, 1.4, "mid"));
    out.push(L(linesX(inset(s, 1.4), z + 1.4, 2.1), { tone: "faint" }));
    out.push(D([at([s.x + s.w / 2, s.y + s.d - 2.6, z + 1.4])], { size: 0.5, tone: "hi" }));
  }
  return out.join("");
});
const UOPC = unit("uopc", { x: 146, y: -126, w: 54, d: 54 }, 8, "uop-cache", (p, z) => sram(p, z, { cols: 2, rows: 3 }));
const UOPQ = unit("uopq", { x: 46, y: -64, w: 154, d: 10 }, 4, "", (p, z) => slotsOf(inset(p, 0.8), z, 24, 1, 0.6).svg);

// middle: ROB, rename, schedulers
const ROB_PLAN = { x: -128, y: -46, w: 264, d: 16 };
const ROB_SLOTS = slotsOf(inset(ROB_PLAN, 1.2), Z0 + 5, 44, 2, 0.7, 0.8);
const RETIRE_COLS = 4; // 4 columns × 2 rows = 8 entries retired per cycle
const RETIRE_RUN = ROB_SLOTS.list[ROB_ENTRY_I()].x - ROB_SLOTS.list[0].x - (RETIRE_COLS - 1) * (ROB_SLOTS.list[1].x - ROB_SLOTS.list[0].x);
function ROB_ENTRY_I() { return 31; }
const retireSvg = () => {
  const pitch = ROB_SLOTS.list[1].x - ROB_SLOTS.list[0].x;
  const s0 = ROB_SLOTS.list[0], s1 = ROB_SLOTS.list[44];
  const win = { x: s0.x - 0.3, y: s0.y - 0.3, w: pitch * (RETIRE_COLS - 1) + s0.w + 0.6, d: s1.y + s1.d - s0.y + 0.6, r: 0.3 };
  return `<g class="cpu-retire" data-part="retire" style="opacity:0">${slab(win, Z0 + 5, 0.9, "hi", { lit: true, crease: "none", bevel: 0.2 })}</g>`;
};
const ROB = unit("rob", ROB_PLAN, 5, "rob", () => ROB_SLOTS.svg + retireSvg());
const REN = unit("ren", { x: 144, y: -46, w: 56, d: 94 }, 10, "rename", (p, z) => {
  const out = [];
  // register alias table (SRAM), the free list (a queue), then allocate logic
  out.push(sram({ x: p.x, y: p.y, w: p.w, d: 36 }, z, { cols: 2, rows: 2 }));
  const free = { x: p.x + 3, y: p.y + 38, w: p.w - 6, d: 14, r: 0.4 };
  out.push(slab(free, z, 0.8, "mid", { crease: "none" }));
  out.push(slotsOf({ ...free, x: free.x + 0.6, w: free.w - 1.2 }, z + 0.8, 10, 2, 0.5).svg);
  out.push(logic({ x: p.x, y: p.y + 54, w: p.w, d: 40 }, z, 2.6, 4));
  return out.join("");
});
const schedPlan = (x, w) => ({ x, y: -22, w, d: 28 });
const SCHED = [
  unit("sfp", schedPlan(-128, 68), 7, "scheduler out-of-order", (p, z) => slotsOf(inset(p, 2), z, 8, 4, 0.6).svg),
  unit("sls", schedPlan(-52, 92), 7, "scheduler out-of-order", (p, z) => slotsOf(inset(p, 2), z, 12, 4, 0.6).svg),
  ...Array.from({ length: 4 }, (_, i) => unit("sint" + i, schedPlan(48 + i * 22.5, 20.5), 7, "scheduler out-of-order", (p, z) => slotsOf(inset(p, 1.6), z, 2, 6, 0.6).svg)),
];

// execution and memory
const VRF = unit("vrf", { x: -128, y: 14, w: 68, d: 34 }, 9, "register-file", (p, z) => regfile(p, z, 1.05));
const fpu = (x, y, w, d, wide) => (p, z) => {
  const out = [logic({ x: p.x, y: p.y, w: p.w, d: p.d * 0.35 }, z, 2.2, 2)];
  // the datapath: lanes as raised ribs (a wide FMA has 8 lanes)
  const lanes = wide ? 8 : 4;
  const lw = (p.w - 4 - (lanes - 1) * 0.8) / lanes;
  const ls = Array.from({ length: lanes }, (_, i) => ({ x: p.x + 2 + i * (lw + 0.8), y: p.y + p.d * 0.38, w: lw, d: p.d * 0.62 - 2, r: 0.2 }));
  for (const l of byDepth(ls, tileDepth)) out.push(slab(l, z, 1.3, "mid", { crease: "none", bevel: 0.2 }));
  return out.join("");
};
const FMA = [-128, -94].map((x, i) => unit("fma" + i, { x, y: 56, w: 32, d: 40 }, 14, "vector-unit", fpu(0, 0, 0, 0, true)));
const FADD = [-128, -94].map((x, i) => unit("fadd" + i, { x, y: 100, w: 32, d: 26 }, 11, "vector-unit", fpu(0, 0, 0, 0, false)));
const AGU = Array.from({ length: 3 }, (_, i) =>
  unit("agu" + i, { x: -52 + i * 31, y: 14, w: 29, d: 34 }, 11, "load-store", (p, z) => {
    const out = [logic(p, z, 2.4, 2)];
    out.push(slab({ x: p.x + 4, y: p.y + 6, w: p.w - 8, d: 9, r: 0.4 }, z, 1.2, "mid")); // the address adder
    out.push(L(linesY({ x: p.x + 4, y: p.y + 6, w: p.w - 8, d: 9 }, z + 1.2, 2.6), { tone: "lo" }));
    return out.join("");
  }),
);
const LQ = unit("lq", { x: -52, y: 54, w: 92, d: 12 }, 4.5, "load-store", (p, z) => slotsOf(inset(p, 0.9), z, 22, 2, 0.5).svg);
const SQ = unit("sq", { x: -52, y: 70, w: 92, d: 12 }, 4.5, "load-store", (p, z) => slotsOf(inset(p, 0.9), z, 16, 2, 0.5).svg);
const ALU = Array.from({ length: 5 }, (_, i) =>
  unit(i < 4 ? "alu" + i : "bru", { x: 48 + i * 17.8, y: 14, w: 16, d: 34 }, 12, i < 4 ? "alu" : "", (p, z) => {
    const out = [logic(p, z, 2.2, 1)];
    const add = { x: p.x + 2.6, y: p.y + 8, w: p.w - 5.2, d: i < 4 ? 15 : 10, r: 0.4 };
    out.push(slab(add, z, 1.4, i < 4 ? "mid" : "lo"));
    out.push(L(linesX(add, z + 1.4, 1.6), { tone: "faint" }));
    return out.join("");
  }),
);
const DTLB = unit("dtlb", { x: 48, y: 54, w: 36, d: 28 }, 7, "tlb", (p, z) => sram(p, z, { cols: 2, rows: 2 }));
const IRF = unit("irf", { x: 90, y: 54, w: 110, d: 28 }, 9, "register-file", (p, z) => regfile(p, z, 1.05));
const L1D = unit("l1d", { x: -52, y: 88, w: 152, d: 38 }, 8, "l1", (p, z) => sram(p, z, { cols: 6, rows: 2 }));
const PF = unit("pf", { x: 106, y: 88, w: 46, d: 38 }, 8, "prefetcher", (p, z) => {
  const out = [logic({ ...p, d: 18 }, z, 2.4, 3)];
  out.push(slotsOf({ x: p.x + 2, y: p.y + 20, w: p.w - 4, d: 16 }, z, 6, 2, 0.6).svg); // stream table
  return out.join("");
});
const FILL = unit("fill", { x: 158, y: 88, w: 42, d: 38 }, 6.5, "", (p, z) => {
  // miss buffers between L1d and L2
  const out = [logic({ ...p, d: 12 }, z, 2.4, 2)];
  out.push(slotsOf({ x: p.x + 2, y: p.y + 14, w: p.w - 4, d: 22 }, z, 4, 3, 0.6).svg);
  return out.join("");
});
// the same card on two units: each lights only on its own step
const only = (list, steps) => list.forEach((u) => (u.only = steps));
const L2 = unit("l2", { x: -200, y: -126, w: 64, d: 252 }, 7, "l2", (p, z) => sram(p, z, { cols: 2, rows: 8, along: "x" }));

only([ITLB, L1I], "c09");
only([DTLB, L1D], "c13");
only([VRF], "-");

// ---------- tokens (µops), shown by step ----------
const fetchBuf = { x: FETCH.plan.x + 2.5, y: FETCH.plan.y + 23, w: FETCH.plan.w - 5, d: 18 };
const slotN = (i) => ROB_SLOTS.list[i]; // the add's ROB entry
const ROB_ENTRY = ROB_ENTRY_I(); // row 0, slot 31
const TOK = {
  fetch: [tok("c09", { x: fetchBuf.x + 0.9, y: fetchBuf.y + 5.2, w: fetchBuf.w - 1.8, d: 3.2 }, T(FETCH) + 0.8, 1.1)],
  dec: [tok("c10", { x: DEC.plan.x + 33.2, y: DEC.plan.y + 30, w: 5, d: 5 }, T(DEC) + 1.4), tok("c10", { x: DEC.plan.x + 33.2, y: DEC.plan.y + 40, w: 5, d: 5 }, T(DEC) + 1.4)],
  uopc: [tok("c10", { x: UOPC.plan.x + 32, y: UOPC.plan.y + 18, w: 6, d: 4 }, T(UOPC) + 0.7, 1.1)],
  rob: [tok("c11 c12 c13 c14 c15", { ...slotN(ROB_ENTRY), r: 0.2 }, T(ROB) + 0.7, 0.9), tok("c11 c12 c13 c14", { ...slotN(ROB_ENTRY - 1), r: 0.2 }, T(ROB) + 0.7, 0.9)],
  ren: [tok("c11", { x: REN.plan.x + 16, y: REN.plan.y + 41, w: 5, d: 5 }, T(REN) + 1.3)],
  sls: [tok("c12", { x: SCHED[1].plan.x + 40, y: SCHED[1].plan.y + 13, w: 5, d: 5 }, T(SCHED[1]) + 0.6)],
  sint1: [tok("c12 c13", { x: SCHED[3].plan.x + 7.7, y: SCHED[3].plan.y + 10, w: 5, d: 5 }, T(SCHED[3]) + 0.6)],
  agu1: [tok("c13", { x: AGU[1].plan.x + 12, y: AGU[1].plan.y + 20, w: 5, d: 5 }, T(AGU[1]))],
  l1d: [tok("c13", { x: L1D.plan.x + 62, y: L1D.plan.y + 10, w: 14, d: 2.4 }, T(L1D) + 0.7, 0.8)],
  alu0: [tok("c12", { x: ALU[0].plan.x + 5.5, y: ALU[0].plan.y + 25, w: 5, d: 5 }, T(ALU[0]))],
  sint0: [tok("c12", { x: SCHED[2].plan.x + 7.7, y: SCHED[2].plan.y + 4, w: 5, d: 5 }, T(SCHED[2]) + 0.6)],
  sint3: [tok("c12", { x: SCHED[5].plan.x + 7.7, y: SCHED[5].plan.y + 16, w: 5, d: 5 }, T(SCHED[5]) + 0.6)],
  alu1: [tok("c14", { x: ALU[1].plan.x + 5.5, y: ALU[1].plan.y + 25, w: 5, d: 5 }, T(ALU[1]))],
  irf: [tok("c14 c15", { x: IRF.plan.x + 40, y: IRF.plan.y + 12.3, w: 30, d: 1.4 }, T(IRF) + 0.5, 0.6)],
};

// ---------- the die block ----------
function base() {
  const out = [`<path class="iso-halo" d="${k.haloOf(BASE, 0, Z0, P)}"/>`];
  // silicon substrate below, the copper metal stack on top (seams between the layer groups)
  const seams = [6.2, 7.6, 8.8].map((z) => k.sideSeam(BASE, z, P, 2)).join("");
  out.push(S(k.slabOf(BASE, 0, Z0, P, 2, 0.6), { tone: "lo", crease: "faint", inner: L(seams, { tone: "faint" }) }));
  // the scribe ring: a groove all round the top, 3 units in
  out.push(L(k.planOutline(k.insetPlan(BASE, 2.6), Z0, P, 2), { tone: "faint" }));
  // fiducials at the corners
  for (const [x, y] of k.corners(BASE, 1.3).map(([x, y]) => [x, y])) {
    const cx = x < 0 ? BASE.x + 2.6 : BASE.x + BASE.w - 2.6;
    const cy = y < 0 ? BASE.y + 2.6 : BASE.y + BASE.d - 2.6;
    out.push(D([at([cx, cy, Z0])], { size: 0.6, tone: "mid" }));
  }
  // scale bar along the front edge: 0 to 1 mm, a tick every 50 µm
  const strip = { x: 40, y: BASE.y + BASE.d - 5.6, w: 1000 / 6 + 6, d: 3, r: 0.4 };
  out.push(S(k.slabOf(strip, Z0, 0.4, P, 2), { tone: "lo", crease: "none" }));
  const t = k.topTicks(strip.x + 3, strip.x + 3 + 1000 / 6 + 0.01, 50 / 6, 10, strip.y, Z0 + 0.4, [1.2, 2.4], P);
  out.push(L(t.minor, { tone: "lo" }), L(t.major, { tone: "mid" }));
  return out.join("");
}

// wiring channels: buses on the metal stack between the units, each running from one unit's face to another's
function channels() {
  const out = [];
  const bus = (a, b, n, gap, axis) => {
    const list = [];
    for (let i = 0; i < n; i++) {
      const o = i * gap;
      list.push(axis === "x" ? poly([[a[0], a[1] + o, Z0], [b[0], b[1] + o, Z0]]) : poly([[a[0] + o, a[1], Z0], [b[0] + o, b[1], Z0]]));
    }
    return list.join("");
  };
  // front-end → uop queue / ROB (along x, between the rows)
  out.push(card("fetch branch-predictor", L(bus([-136, -70.5], [146, -70.5], 3, 1.6, "x"), { tone: "faint" })));
  out.push(L(bus([-136, -51.6], [46, -51.6], 3, 1.6, "x"), { tone: "faint" }));
  out.push(L(bus([-136, -27.6], [144, -27.6], 3, 1.5, "x"), { tone: "faint" }));
  // the bypass network: in front of the schedulers, over the execution ports
  out.push(card("alu register-file", L(bus([-136, 7.8], [144, 7.8], 4, 1.4, "x"), { tone: "faint" })));
  out.push(L(bus([-60, 49.4], [200, 49.4], 3, 1.4, "x"), { tone: "faint" }));
  out.push(card("load-store l1", L(bus([-52, 83.6], [200, 83.6], 3, 1.3, "x"), { tone: "faint" })));
  // the vertical spines between the columns
  out.push(L(bus([-59.2, -30], [-59.2, 126], 4, 1.6, "y"), { tone: "faint" }));
  out.push(L(bus([41.3, -30], [41.3, 54], 4, 1.4, "y"), { tone: "faint" }));
  out.push(L(bus([137.3, -30], [137.3, 48], 4, 1.4, "y"), { tone: "faint" }));
  out.push(card("l2", L(bus([-134.6, -126], [-134.6, 126], 4, 1.4, "y"), { tone: "faint" })));
  out.push(L(bus([41.5, -72], [41.5, -64], 3, 1.4, "y"), { tone: "faint" }));
  return out.join("");
}

// ---------- painter's order: a topological sort of the footprints ----------
function order(units) {
  const box = (u) => ({ x0: u.plan.x, x1: u.plan.x + u.plan.w, y0: u.plan.y, y1: u.plan.y + u.plan.d });
  const before = (a, b) => {
    const A = box(a), B = box(b);
    const ox = A.x0 < B.x1 && B.x0 < A.x1, oy = A.y0 < B.y1 && B.y0 < A.y1;
    return (A.y1 <= B.y0 && ox) || (A.x1 <= B.x0 && oy) || (A.x1 <= B.x0 && A.y1 <= B.y0);
  };
  const left = [...units];
  const out = [];
  while (left.length) {
    const free = left.filter((u) => !left.some((v) => v !== u && before(v, u)));
    const pick = (free.length ? free : left).sort((a, b) => dep(a.plan.x + a.plan.w / 2, a.plan.y + a.plan.d / 2) - dep(b.plan.x + b.plan.w / 2, b.plan.y + b.plan.d / 2))[0];
    out.push(pick);
    left.splice(left.indexOf(pick), 1);
  }
  return out;
}

function units() {
  return order(U)
    .map((u) => {
      const z = T(u);
      const body = slab(u.plan, Z0, u.h, "mid", { steps: 2, bevel: 0.5 }) + u.texture(u.plan, z);
      const toks = (TOK[u.name] ?? []).join("");
      return (u.card ? card(u.card, body, u.only ? ` data-only="${u.only}"` : "") : body) + toks;
    })
    .join("");
}

// ---------- paths for each step ----------
const top = (u, fx = 0.5, fy = 0.5, dz = 1.5) => [u.plan.x + u.plan.w * fx, u.plan.y + u.plan.d * fy, T(u) + dz];
const ch = (x, y) => [x, y, Z0 + 0.2];
const PATHS = {
  c08: [top(BPU, 0.6, 0.35), top(BPU, 0.6, 0.85), ch(-95, -70), ch(59, -70), top(FETCH, 0.5, 0.25)],
  c09: [top(FETCH, 0.5, 0.25), ch(59, -70), ch(-47, -70), top(ITLB, 0.5, 0.5), ch(-47, -70), ch(4, -70), top(L1I, 0.5, 0.6), ch(4, -70), ch(59, -70), top(FETCH, 0.5, 0.7)],
  c10: [top(FETCH, 0.5, 0.7), ch(75, -96), top(DEC, 0.1, 0.12), top(DEC, 0.6, 0.6), ch(143, -96), top(UOPC, 0.62, 0.4), ch(173, -68), top(UOPQ, 0.4, 0.5, 0.8), top(UOPQ, 0.98, 0.5, 0.8)],
  c11: [top(UOPQ, 0.98, 0.5, 0.8), top(REN, 0.3, 0.45), top(REN, 0.3, 0.1), ch(141, -36), [slotN(ROB_ENTRY).x + 1, slotN(ROB_ENTRY).y + 2, T(ROB) + 1.6], ch(137, -27), ch(137, 50), top(IRF, 0.45, 0.5, 0.6)],
  c12: [top(REN, 0.3, 0.75), ch(141, 7), top(SCHED[3], 0.5, 0.45), ch(46, 7), top(SCHED[1], 0.48, 0.55)],
  c13: [top(SCHED[1], 0.48, 0.55), top(AGU[1], 0.5, 0.65), ch(-6, 50), ch(66, 50), top(DTLB, 0.5, 0.5), ch(66, 85), top(L1D, 0.45, 0.32), ch(2, 85), ch(2, 50), top(AGU[1], 0.5, 0.3), ch(30, 9), ch(56, 9), top(ALU[1], 0.5, 0.8)],
  c14: [top(ALU[1], 0.5, 0.8), top(ALU[1], 0.5, 0.35), ch(56, 50), top(IRF, 0.45, 0.5, 0.6)],
  c15: [[ROB_PLAN.x + 6, ROB_PLAN.y + 8, T(ROB) + 1.6], [slotN(ROB_ENTRY).x + 2.5, ROB_PLAN.y + 8, T(ROB) + 1.6], ch(slotN(ROB_ENTRY).x + 2.5, -28.2), ch(140.5, -28.2), ch(140.5, 50), top(IRF, 0.45, 0.5, 0.6)],
};

const READOUT = {
  c08: "saut pris · prédit à plus de 95 %",
  c09: "iTLB → L1i · 32 octets par cycle",
  c10: "1 instruction → 2 µops",
  c11: "rax → p87 · ROB de 320 places",
  c12: "load prêt · add attend son opérande",
  c13: "rbx+8 → dTLB → L1d · 4 à 5 cycles",
  c14: "add · 1 cycle · résultat dans p87",
  c15: "retrait dans l'ordre · jusqu'à 8 par cycle",
};

J.write({
  file: "core",
  fig: "Fig 3",
  title: "À l'intérieur d'un cœur",
  label:
    "Un cœur de processeur découpé dans la puce, dessiné comme un bloc de silicium où chaque unité est un îlot en relief. Au fond, le front-end : prédicteur de branchement et ses tables, TLB et cache L1 d'instructions, fetch, quatre décodeurs, cache de micro-opérations, puis la file de micro-opérations. Au milieu, le tampon de réordonnancement, une longue rangée de places, le renommage et les ordonnanceurs. Devant, les unités vectorielles, les fichiers de registres, les quatre ALU et l'unité de branchement, les trois unités load-store avec leurs files, le TLB de données, le cache L1 de données et le préchargeur. Le long du bord gauche, le cache L2. Chaque étape allume les unités qui travaillent et fait courir la micro-opération entre elles.",
  caption:
    "Un cœur x86 récent (classe Zen 4, ≈ 2,5 × 1,6 mm avec son L2 de 1 Mo), à l'échelle de sa photo de puce. Les caches et les tables sont des matrices de SRAM, les files sont des rangées de places, les fichiers de registres des lignes serrées ; entre les blocs courent les bus. L'instruction suit le bord du fond, descend au milieu, s'exécute devant, puis est retirée dans l'ordre par le ROB.",
  body: [base(), channels(), units()],
  paths: PATHS,
  readouts: READOUT,
  holds: { c15: 1.4 },
  anchors: {
    "branch-predictor": top(BPU, 0.35, 0.3, 0.8),
    fetch: top(FETCH, 0.5, 0.25, 0),
    l1: top(L1I, 0.3, 0.3, 0.8),
    tlb: top(ITLB, 0.5, 0.4, 0.8),
    decoder: top(DEC, 0.55, 0.6, 1.4),
    isa: [ISA.x + 12, ISA.y + 5, T(DEC) + 1.6],
    "uop-cache": top(UOPC, 0.5, 0.3, 0.8),
    rename: top(REN, 0.5, 0.85, 0),
    "register-file": top(IRF, 0.6, 0.5, 0.5),
    rob: [ROB_PLAN.x + 60, ROB_PLAN.y + 8, T(ROB) + 0.7],
    scheduler: top(SCHED[4], 0.5, 0.5, 0.6),
    "out-of-order": top(SCHED[0], 0.5, 0.5, 0.6),
    "load-store": top(AGU[0], 0.5, 0.5, 0),
    alu: top(ALU[2], 0.5, 0.5, 1.4),
    "vector-unit": top(FMA[0], 0.5, 0.7, 1.3),
    l2: top(L2, 0.5, 0.45, 0.7),
    prefetcher: top(PF, 0.5, 0.3, 0),
  },
  extraLive: `
const toks = [...svg.querySelectorAll(".cpu-tok")];
const solo = [...svg.querySelectorAll("[data-only]")];
const retire = svg.querySelector('[data-part="retire"]');
const alongX = axisVector(P, [1, 0, 0]);
const RETIRE_RUN = ${RETIRE_RUN.toFixed(2)};
function phaseShow(index) {
  const id = STEPS[index] && STEPS[index].id;
  toks.forEach((t) => t.toggleAttribute("data-show", t.dataset.tok.split(" ").includes(id)));
  solo.forEach((g) => { if (!g.dataset.only.split(" ").includes(id)) g.removeAttribute("data-on"); });
  retire.style.opacity = id === "c15" ? "1" : "0";
}
function phaseFrame({ index, d, total, calm }) {
  if (!STEPS[index] || STEPS[index].id !== "c15") return;
  // the retire window walks from the head of the ROB up to our entry, oldest first
  const t = calm ? 1 : Math.min(1, d / Math.max(1, total * 0.35));
  const e = t * t * (3 - 2 * t);
  retire.setAttribute("transform", "translate(" + (alongX[0] * RETIRE_RUN * e).toFixed(2) + " " + (alongX[1] * RETIRE_RUN * e).toFixed(2) + ")");
}
`,
  extraCss: `<style>
.cpu-tok{opacity:0;transition:opacity .45s var(--anatomy-ease)}
.cpu-tok[data-show]{opacity:1}
.cpu-tok .iso-solid[data-lit]>.iso-fill,.cpu-retire .iso-solid[data-lit]>.iso-fill{fill:#a8a8a8}
.cpu-tok .iso-solid[data-lit]>.iso-shade,.cpu-retire .iso-solid[data-lit]>.iso-shade{fill:#c8c8c8}
.cpu-tok .iso-solid[data-lit]>.iso-top,.cpu-retire .iso-solid[data-lit]>.iso-top{fill:#f2f2f2}
.cpu-retire{transition:opacity .45s var(--anatomy-ease)}
</style>`,
  en: {
    title: "Inside a core",
    label:
      "A processor core cut out of the die, drawn as a block of silicon where every unit is a raised island. At the back, the front-end: branch predictor and its tables, instruction TLB and L1 instruction cache, fetch, four decoders, micro-op cache, then the micro-op queue. In the middle, the reorder buffer, a long row of slots, the rename unit and the schedulers. In front, the vector units, the register files, the four ALUs and the branch unit, the three load-store units with their queues, the data TLB, the L1 data cache and the prefetcher. Along the left edge, the L2 cache. Each step lights the units at work and runs the micro-op between them.",
    caption:
      "A recent x86 core (Zen 4 class, ≈ 2.5 × 1.6 mm with its 1 MB L2), laid out like its die shot. Caches and tables are SRAM arrays, queues are rows of slots, register files are dense rows; buses run between the blocks. The instruction follows the back edge, comes down the middle, executes in front, then the ROB retires it in order.",
    readouts: {
      c08: "branch taken · predicted over 95 %",
      c09: "iTLB → L1i · 32 bytes per cycle",
      c10: "1 instruction → 2 µops",
      c11: "rax → p87 · 320-entry ROB",
      c12: "load ready · add waits for its operand",
      c13: "rbx+8 → dTLB → L1d · 4 to 5 cycles",
      c14: "add · 1 cycle · result in p87",
      c15: "in-order retirement · up to 8 per cycle",
    },
  },
});
