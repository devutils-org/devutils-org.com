// Phase « La puce vue de dessus » (g06–g09) of the GPU anatomy journey, drawn with the
// anatomy skill, framed by ../journey.mjs. The bare back-to-front floorplan of a GB203-class
// GPU (GeForce RTX 5080): 20 × 19 mm ≈ 378 mm², on its package substrate, with a corner of the
// board and two of its eight GDDR7 packages at true scale, opened and cut by the board section.
// On the silicon: 7 GPCs of 12 SMs (every one of the 10,752 lanes is a dot), the crossbar along the
// middle between two rows of L2 slices, 8 memory controllers with their PHYs on two edges, and in
// the eighth slot of the grid the command processor and the display engine, over the PCIe and
// display PHYs of the front edge. 1 world unit = 0.1 mm.
import { journey } from "../journey.mjs";

// ---------- world (x right-front, y left-front, z up) ----------
const BOARD = { x: -20, y: -20, w: 294, d: 230 };
const SUBST = { x: -14, y: -14, w: 228, d: 218, r: 2 };
const SUB0 = 3.4; // underside of the substrate, on its solder balls
const SUB = 9; // its top
const DIE = { x: 0, y: 0, w: 200, d: 190, r: 0.6 };
const DIE_Z = 11;
const DT = 18; // top of the silicon

const J = await journey({
  page: "gpu",
  phase: "die",
  fit: [
    [BOARD.x, BOARD.y, 0], [BOARD.x + BOARD.w, BOARD.y, 8], [BOARD.x, BOARD.y + BOARD.d, 0],
    [BOARD.x + BOARD.w, BOARD.y + BOARD.d, -6], [BOARD.x + BOARD.w, BOARD.y, -6], [SUBST.x, SUBST.y, SUB],
  ],
  azimuth: 50,
  elevation: 46,
  width: 760,
  height: 560,
  pad: 14,
});
const { k, P, at, S, L, D, poly, card } = J;
const box = (plan, z, h, tone = "mid", crease = "faint", bevel = 0) => S(k.slabOf({ r: 0, ...plan }, z, h, P, 1, bevel), { tone, crease });
const top = (x0, y0, x1, y1, z) => k.lineOnTop([x0, y0], [x1, y1], z, P);
const outline = (plan, z) => k.planOutline({ r: 0, ...plan }, z, P, 1);
const mat = (name, svg) => `<g class="gd-${name}">${svg}</g>`;
const IN = 0.5; // keeps the line caps under the edge stroke
// lines across a block, edge to edge: "x" lines run along x
function rows(p, z, n, axis = "x") {
  const out = [];
  for (let i = 1; i < n; i++) {
    if (axis === "x") { const y = p.y + (i * p.d) / n; out.push(top(p.x + IN, y, p.x + p.w - IN, y, z)); }
    else { const x = p.x + (i * p.w) / n; out.push(top(x, p.y + IN, x, p.y + p.d - IN, z)); }
  }
  return out.join("");
}
const range = (n) => Array.from({ length: n }, (_, i) => i);
// back to front for boxes that share a floor and do not overlap in plan
function paint(items) {
  const left = [...items], out = [];
  const before = (a, b) => a.x + a.w <= b.x + 1e-6 || a.y + a.d <= b.y + 1e-6;
  while (left.length) {
    let i = left.findIndex((a) => left.every((b) => a === b || before(a, b) || !before(b, a)));
    if (i < 0) i = 0;
    out.push(left.splice(i, 1)[0].svg);
  }
  return out.join("");
}

// ---------- the floorplan ----------
const COL = 42.5;
const GX = (i) => 15 + i * COL;
const GW = 41.5, GD = 58;
const GY = { A: 3, B: 108 };
const L2Y = { A: 62.5, B: 94.5 };
const L2D = 12;
const XB = { x: 15, y: 76, w: 169.5, d: 17 };
const CX = (i) => GX(i) + GW / 2; // the riser of column i: GPC spine → gap in the L2 → crossbar
const GPCS = [["A", 0], ["A", 1], ["A", 2], ["A", 3], ["B", 0], ["B", 1], ["B", 2]];
const HG = 0.8, HS = 1.5, HL2 = 1.9, HX = 0.5, HSW = 1.5;
const ZG = DT + HG, ZS = ZG + HS, ZL2 = DT + HL2, ZX = DT + HX, ZSW = ZX + HSW;
const SM = { w: 17.6, d: 7.7 };
const FE = { x: GX(3), y: GY.B, w: 20.2, d: GD }; // front end: command processor + its queue
const DE = { x: GX(3) + 21.3, y: GY.B, w: 20.2, d: GD }; // display engine
const CP = { x: FE.x, y: FE.y, w: FE.w, d: 36 };
const Q = { x: FE.x, y: FE.y + 37.5, w: FE.w, d: 20.5 };
const HOST = { x: 36, y: 168, w: 128.7, d: 6.4 };
const PHYF = { y: 176, d: 10.6 };
const MCY = (i) => 3 + i * 40.9;
const MCD = 40;
const zCP = DT + 1.4, zCP2 = zCP + 1.6, zQ = DT + 1, zDE = DT + 1, zDE2 = zDE + 1.1;

// rows of SMs in a GPC: two columns of six, on each side of the spine
const smAt = (row, col, side, n) => ({
  x: GX(col) + (side ? GW - 1 - SM.w : 1),
  y: GY[row] + (row === "A" ? 1 : 8.6) + n * 8.1,
  ...SM,
});

// what one SM carries, drawn once and reused 84 times: 4 partitions × 32 lanes, the L1 strip
const O = at([0, 0, 0]);
function smSymbols() {
  const rel = (x, y) => { const [a, b] = at([x, y, 0]); return `${(a - O[0]).toFixed(2)} ${(b - O[1]).toFixed(2)}`; };
  const seg = (a, b) => `M${rel(...a)}L${rel(...b)}`;
  let lanes = "", frame = seg([0, 5.75], [SM.w, 5.75]);
  for (let q = 0; q < 4; q++) {
    const x0 = q * 4.4;
    if (q) frame += seg([x0, 0], [x0, SM.d]);
    for (let r = 0; r < 8; r++) for (let c = 0; c < 4; c++) lanes += `M${rel(x0 + 0.7 + c * 1, 0.6 + r * 0.66)}h.01`;
  }
  return `<defs><path id="gd-lanes" d="${lanes}"/><path id="gd-frame" d="${frame}"/></defs>`;
}
function smTile(s) {
  const [x, y] = at([s.x, s.y, ZS]);
  const use = (id, cls) => `<use href="#${id}" class="${cls}" x="${(x - 0).toFixed(1)}" y="${y.toFixed(1)}"/>`;
  return card("sm", mat("sm", box(s, ZG, HS, "hi", "lo") + use("gd-frame", "gd-smf") + use("gd-lanes", "gd-sml")));
}

function gpc(row, col) {
  const base = { x: GX(col), y: GY[row], w: GW, d: GD, r: 0.5 };
  const out = [];
  const spine = { x: CX(col) - 1.4, y: base.y, w: 2.8, d: GD };
  // the plate, its spine, then the fixed-function strip on the crossbar side: raster engine, 16 output units
  const strip = { x: base.x + 1, y: row === "A" ? base.y + 50 : base.y + 1, w: GW - 2, d: 6.8 };
  const ras = { x: strip.x, y: strip.y, w: 12, d: strip.d };
  const plate = mat("gpc", box(base, DT, HG, "hi", "lo", 0.4)) + L(top(spine.x, base.y, spine.x, base.y + GD, ZG) + top(spine.x + spine.w, base.y, spine.x + spine.w, base.y + GD, ZG) + top(CX(col), base.y, CX(col), base.y + GD, ZG), { tone: "lo" });
  const rops = [0, 1].map((h) => ({ x: strip.x + (h ? 27 : 13), y: strip.y, w: h ? 12.5 : 13, d: strip.d }));
  const stripSvg = card("gpc", mat("fix", box(ras, ZG, 0.9, "mid", "none") + L(rows(ras, ZG + 0.9, 4, "y") + rows(ras, ZG + 0.9, 3, "x"), { tone: "lo" }) + rops.map((r) => box(r, ZG, 0.9, "mid", "none") + L(rows(r, ZG + 0.9, 4, "y") + rows(r, ZG + 0.9, 2, "x"), { tone: "lo" })).join("")));
  const sms = [];
  for (let n = 0; n < 6; n++) for (const side of [0, 1]) sms.push(smTile(smAt(row, col, side, n)));
  out.push(card("gpc", plate));
  if (row === "B") out.push(stripSvg);
  out.push(sms.join(""));
  if (row === "A") out.push(stripSvg);
  return { ...base, svg: out.join("") };
}

// one L2 partition: 4 slices, two on each side of the riser that carries the GPC to the crossbar
const slicePlan = (row, col, n) => ({ x: GX(col) + (n < 2 ? 0 : 1.5) + n * 10, y: L2Y[row], w: 9.6, d: L2D });
function l2(row, col) {
  const out = [];
  const riser = { x: CX(col) - 0.8, y: L2Y[row] - 1.4, w: 1.6, d: L2D + 2.8 };
  range(4).forEach((n) => {
    if (n === 2) out.push(card("crossbar", mat("xbar", box(riser, DT, 0.4, "mid", "none"))));
    const s = slicePlan(row, col, n);
    const tag = { x: s.x, y: row === "A" ? s.y + s.d - 2.6 : s.y, w: s.w, d: 2.6 };
    const arr = { x: s.x, y: row === "A" ? s.y : s.y + 2.6, w: s.w, d: s.d - 2.6 };
    out.push(card("l2-cache", mat("l2", box(s, DT, HL2, "hi", "lo") + L(rows(arr, ZL2, 9, "x"), { tone: "lo" }) + L(top(s.x + s.w / 2, arr.y, s.x + s.w / 2, arr.y + arr.d, ZL2) + (row === "A" ? top(tag.x, tag.y, tag.x + tag.w, tag.y, ZL2) : top(tag.x, tag.y + tag.d, tag.x + tag.w, tag.y + tag.d, ZL2)), { tone: "mid" }))));
  });
  return { x: GX(col), y: L2Y[row] - 1, w: GW, d: L2D + 2, svg: out.join("") };
}

// the crossbar: 12 lanes along the band, a switch matrix at each column
const LANES = range(12).map((i) => XB.y + 1.6 + i * 1.255);
const SWITCH = (i) => ({ x: CX(i) - 7, y: XB.y + 1, w: 14, d: XB.d - 2, r: 0.3 });
function crossbar() {
  const ends = [{ x: 12.6, y: XB.y + 3, w: 2.4, d: XB.d - 6 }, { x: XB.x + XB.w, y: XB.y + 3, w: 2.6, d: XB.d - 6 }];
  const out = [box(ends[0], DT, 0.4, "mid", "none"), box({ ...XB, r: 0.3 }, DT, HX, "hi", "lo"), box(ends[1], DT, 0.4, "mid", "none")];
  out.push(L(LANES.map((y) => top(XB.x, y, XB.x + XB.w, y, ZX)).join(""), { tone: "mid" }));
  // pipeline repeaters between the switches
  for (let i = 0; i < 3; i++) out.push(box({ x: (CX(i) + CX(i + 1)) / 2 - 1.3, y: XB.y + 1, w: 2.6, d: XB.d - 2 }, ZX, 0.7, "mid", "none"));
  range(4).forEach((i) => {
    const s = SWITCH(i), z = ZSW;
    out.push(box(s, ZX, HSW, "hi", "lo", 0.3));
    out.push(L(rows(s, z, 9, "x") + rows(s, z, 9, "y"), { tone: "lo" }));
    // the closed crosspoints: one per line and per column
    out.push(D(range(8).map((n) => at([s.x + ((n + 1) * s.w) / 9, s.y + ((((n * 3 + i * 2) % 8) + 1) * s.d) / 9, z])), { size: 0.8, tone: "hi" }));
  });
  return { ...XB, x: 12.6, w: 174.5, svg: card("crossbar", mat("xbar", out.join(""))) };
}

// 8 controllers of 32 bits: the logic on the inside, the PHY (4 byte lanes + clock and commands) on the edge
const mcPlan = (side, i) => ({ x: side ? 187 : 3, y: MCY(i), w: 10, d: MCD });
function memctl(side, i) {
  const m = mcPlan(side, i);
  const ctl = { x: side ? m.x : m.x + 6.2, y: m.y, w: 3.8, d: m.d };
  const phy = { x: side ? m.x + 4 : m.x, y: m.y, w: 6, d: m.d };
  const z = DT + 1.7;
  const cs = box(ctl, DT, 1.7, "hi", "lo") + L(rows(ctl, z, 8, "x"), { tone: "lo" });
  const lanes = range(5).map((n) => ({ x: phy.x, y: phy.y + (n < 3 ? n * 7.6 : n * 7.6 + 1.4) + (n === 2 ? 0.7 : 0), w: phy.w, d: 7 }));
  const ps = lanes.map((l, n) => box(l, DT, 1, "mid", "none") + L(rows(l, DT + 1, n === 2 ? 3 : 5, "x"), { tone: "lo" })).join("");
  return { ...m, svg: card("memory-controller", mat("mc", side ? cs + ps : ps + cs)) };
}

// ---------- the eighth slot: front end and display ----------
const QN = 7;
const qSlot = (i) => ({ x: Q.x + 1.6, y: Q.y + 1.2 + i * 2.65, w: Q.w - 3.2, d: 2 });
function frontEnd() {
  const out = [];
  // command processor: a plate, the parser, the state memory, the seven outlets towards the GPCs
  const pars = { x: CP.x + 1.6, y: CP.y + 20, w: CP.w - 3.2, d: 14.4 };
  const state = { x: CP.x + 1.6, y: CP.y + 6.4, w: CP.w - 3.2, d: 12 };
  const cp = [mat("cp", box({ ...CP, r: 0.4 }, DT, 1.4, "hi", "lo", 0.3))];
  range(7).forEach((i) => cp.push(box({ x: CP.x + 1.6 + i * 2.5, y: CP.y + 1.2, w: 1.9, d: 3.6 }, zCP, 1.2, "hi", "none")));
  cp.push(mat("mem", box(state, zCP, 1, "mid", "lo") + L(rows(state, zCP + 1, 6, "x") + rows(state, zCP + 1, 2, "y"), { tone: "lo" })));
  cp.push(mat("cp", box({ ...pars, r: 0.3 }, zCP, 1.6, "hi", "lo", 0.3)));
  const cores = [0, 1].map((i) => ({ x: pars.x + 1.4 + i * 7.3, y: pars.y + 1.6, w: 6.8, d: 11.2 }));
  cp.push(cores.map((c) => box(c, zCP2, 0.7, "hi", "none") + L(rows(c, zCP2 + 0.7, 4, "x") + rows(c, zCP2 + 0.7, 2, "y"), { tone: "lo" })).join(""));
  out.push(card("command-processor", cp.join("")));
  // the command list, waiting in the fetch queue: one entry per command
  const q = [box(Q, DT, 1, "hi", "lo")];
  range(QN).forEach((i) => {
    const s = qSlot(i);
    q.push(mat("cmd", box(s, zQ, 1, "hi", "none") + L(top(s.x + 4, s.y, s.x + 4, s.y + s.d, zQ + 1) + top(s.x + 11, s.y, s.x + 11, s.y + s.d, zQ + 1), { tone: "mid" })));
  });
  out.push(card("draw-call", q.join("")));
  return { ...FE, svg: out.join("") };
}
const LB = { x: DE.x + 1.6, y: DE.y + 2, w: DE.w - 3.2, d: 21 }; // line buffers
function display() {
  const out = [mat("cp", box({ ...DE, r: 0.4 }, DT, 1, "hi", "lo", 0.3))];
  out.push(mat("mem", box(LB, zDE, 1.1, "mid", "lo") + L(rows(LB, zDE2, 10, "x"), { tone: "lo" })));
  // four heads: scaler, colour table, encoder in a chain down to the PHYs
  range(4).forEach((i) => {
    const x = DE.x + 1.6 + i * 4.35;
    const a = { x, y: DE.y + 25, w: 3.7, d: 12 }, b = { x, y: DE.y + 38.4, w: 3.7, d: 7 }, c = { x, y: DE.y + 46.8, w: 3.7, d: 9.6 };
    out.push(box(a, zDE, 1.3, "hi", "none") + L(rows(a, zDE + 1.3, 5, "x"), { tone: "lo" }) + box(b, zDE, 0.8, "mid", "none") + D([at([b.x + 1.85, b.y + 3.5, zDE + 0.8])], { size: 0.7, tone: "hi" }) + box(c, zDE, 1.3, "hi", "none") + L(rows(c, zDE + 1.3, 3, "x"), { tone: "lo" }));
  });
  return { ...DE, svg: card("display-engine", out.join("")) };
}
function frontEdge() {
  const items = [];
  // host interface along the PCIe lanes, up to the queue
  items.push({ ...HOST, svg: mat("mc", box(HOST, DT, 1.2, "mid", "lo") + L(rows(HOST, DT + 1.2, 16, "y") + top(HOST.x, HOST.y + 3.2, HOST.x + HOST.w, HOST.y + 3.2, DT + 1.2), { tone: "lo" })) });
  range(16).forEach((i) => {
    const l = { x: 36 + i * 8.08, y: PHYF.y, w: 7.4, d: PHYF.d };
    items.push({ ...l, svg: mat("phy", box(l, DT, 0.9, "mid", "none") + L(top(l.x + l.w / 2, l.y, l.x + l.w / 2, l.y + l.d, DT + 0.9) + top(l.x, l.y + 3.4, l.x + l.w, l.y + 3.4, DT + 0.9), { tone: "lo" }) + D([1.85, 5.55].map((u) => at([l.x + u, l.y + 7, DT + 0.9])), { size: 0.7, tone: "mid" })) });
  });
  // four display PHYs under the display engine
  range(4).forEach((i) => {
    const l = { x: 166.6 + i * 7.7, y: 168, w: 7, d: 18.6 };
    items.push({ ...l, svg: card("display-engine", mat("mc", box(l, DT, 1.3, "hi", "none") + L(rows({ ...l, y: l.y + 6, d: 12.6 }, DT + 1.3, 4, "y") + top(l.x, l.y + 6, l.x + l.w, l.y + 6, DT + 1.3), { tone: "lo" }))) });
  });
  // video encoders and decoders, then the clock and power block of the corner
  range(3).forEach((i) => {
    const l = { x: 13.6 + i * 7.3, y: 168, w: 6.7, d: 18.6 };
    items.push({ ...l, svg: mat("mem", box(l, DT, 1.2, "mid", "lo") + L(rows(l, DT + 1.2, 7, "x") + rows(l, DT + 1.2, 2, "y"), { tone: "lo" })) });
  });
  items.push({ x: 3, y: 168, w: 9.6, d: 18.6, svg: box({ x: 3, y: 168, w: 9.6, d: 8.8 }, DT, 1.2, "mid", "lo") + L(k.ring(7.8, 172.4, 2.6, DT + 1.2, P, 24), { tone: "mid" }) + box({ x: 3, y: 177.8, w: 9.6, d: 8.8 }, DT, 1.2, "mid", "lo") + L(k.ring(7.8, 182.2, 2.6, DT + 1.2, P, 24), { tone: "mid" }) });
  return items;
}
function floorplan() {
  return paint([
    ...GPCS.map(([r, c]) => gpc(r, c)),
    ...["A", "B"].flatMap((r) => range(4).map((c) => l2(r, c))),
    crossbar(),
    ...[0, 1].flatMap((s) => range(4).map((i) => memctl(s, i))),
    frontEnd(),
    display(),
    ...frontEdge(),
  ]);
}

// ---------- the silicon on its bumps ----------
function dieBody() {
  const out = [];
  const f1 = { x: -3.4, y: -3.4, w: DIE.w + 6.8, d: DIE.d + 6.8, r: 3 };
  out.push(mat("fill", S(k.slabOf(f1, SUB, 1, P, 4, 0.6), { tone: "mid", crease: "none" }) + S(k.slabOf({ x: -1, y: -1, w: DIE.w + 2, d: DIE.d + 2, r: 1.4 }, SUB + 1, 1, P, 3), { tone: "lo", crease: "none" })));
  const seal = (i, c) => {
    const a = i, x1 = DIE.w - i, y1 = DIE.d - i;
    return poly([[a + c, a, DT], [x1 - c, a, DT], [x1, a + c, DT], [x1, y1 - c, DT], [x1 - c, y1, DT], [a + c, y1, DT], [a, y1 - c, DT], [a, a + c, DT]], true);
  };
  out.push(card("gpu-die", mat("si", S(k.slabOf(DIE, DIE_Z, DT - DIE_Z, P, 2, 0.5), { tone: "hi", crease: "mid", inner: L(k.sideSeam(DIE, DIE_Z + 1.6, P, 2), { tone: "faint" }) }) + L(seal(1, 2.4) + seal(1.9, 2.4), { tone: "lo" }))));
  return out.join("");
}

// ---------- substrate, board, memory ----------
const spread = (n, a, b) => range(n).map((i) => a + (i * (b - a)) / (n - 1));
function substrate() {
  const out = [`<path class="iso-halo" d="${k.haloOf(SUBST, 0.2, 1, P)}" style="opacity:.6"/>`];
  // the solder balls of the package, on the two near edges
  const balls = [...spread(29, SUBST.x + 4, SUBST.x + SUBST.w - 4).map((x) => [x, SUBST.y + SUBST.d - 0.4]), ...spread(28, SUBST.y + 4, SUBST.y + SUBST.d - 4).map((y) => [SUBST.x + SUBST.w - 0.4, y])];
  out.push(D(balls.map(([x, y]) => at([x, y, 1.6])), { size: 1.9, tone: "hi" }));
  out.push(mat("sub", box({ ...SUBST, r: 2 }, SUB0, SUB - SUB0, "hi", "mid", 0.4)) + L(k.sideSeam({ ...SUBST, r: 2 }, SUB0 + 1.8, P, 1) + k.sideSeam({ ...SUBST, r: 2 }, SUB0 + 3.8, P, 1), { tone: "lo" }));
  // traces: 40 per memory controller side, PCIe pairs and display pairs at the front
  const mem = (side) => range(4).flatMap((i) => spread(10, MCY(i) + 2, MCY(i) + MCD - 2)).map((y) => {
    const y2 = 95 + (y - 95) * 1.12 + (y > 95 ? 6 : -1) * Math.abs((y - 95) / 95);
    return side ? poly([[203.4, y, SUB], [204.4, y, SUB], [213, y2, SUB], [214, y2, SUB]]) : poly([[-3.4, y, SUB], [-4.4, y, SUB], [-13, y2, SUB], [-14, y2, SUB]]);
  }).join("");
  out.push(card("memory-controller", L(mem(0) + mem(1), { tone: "lo" })));
  const lanes = range(16).flatMap((i) => [36 + i * 8.08 + 2, 36 + i * 8.08 + 5.4]);
  out.push(L(lanes.map((x) => top(x, 193.4, x, 204, SUB)).join(""), { tone: "lo" }));
  out.push(card("display-engine", L(DPX.map((x) => top(x, 193.4, x, 204, SUB)).join(""), { tone: "lo" })));
  // decoupling capacitors along the back edge, and the pin-1 corner
  const caps = range(22).map((i) => ({ x: 2 + i * 9, y: -10.6, w: 6, d: 3.4 }));
  out.push(caps.map((c) => box(c, SUB, 2.4, "hi", "none") + L(outline({ x: c.x + 1.5, y: c.y, w: c.w - 3, d: c.d }, SUB + 2.4), { tone: "mid" })).join(""));
  const caps2 = [...range(3).map((i) => ({ x: 4 + i * 9, y: 196.4, w: 6, d: 3.4 }))];
  out.push(caps2.map((c) => box(c, SUB, 2.4, "hi", "none") + L(outline({ x: c.x + 1.5, y: c.y, w: c.w - 3, d: c.d }, SUB + 2.4), { tone: "mid" })).join(""));
  out.push(`<path class="gd-gold" d="${poly([[-11.6, 201.6, SUB], [-5, 201.6, SUB], [-11.6, 195, SUB]], true)}"/>`);
  return out.join("");
}
const DPX = range(4).flatMap((i) => [166.6 + i * 7.7 + 2, 166.6 + i * 7.7 + 5]);

// GDDR7 packages (12 × 14 mm, true scale), cut by the edge of the board, mould opened over the die
const CHIP_X = 224, CHIP_X1 = BOARD.x + BOARD.w;
const CHIPS = [{ y0: -14, y1: 106 }, { y0: 114, y1: BOARD.y + BOARD.d }];
const MD = { x: CHIP_X + 5, z: 7.4 }; // the memory die: left edge, top
const FBX = { x: MD.x + 2, w: CHIP_X1 - MD.x - 2 };
// the two images: the one being shown, the one being drawn
const FB = [{ x: FBX.x, y: 135, w: FBX.w, d: 33 }, { x: FBX.x, y: 172, w: FBX.w, d: 33 }];
const zFB = MD.z + 0.9;
function board() {
  const B = { ...BOARD, r: 0 };
  const out = [`<path class="iso-halo" d="${k.haloOf(B, -6, 6, P)}"/>`];
  out.push(mat("pcb", box(B, -6, 6, "mid", "mid")) + L(k.sideSeam(B, -1.4, P, 1) + k.sideSeam(B, -3, P, 1) + k.sideSeam(B, -4.6, P, 1), { tone: "lo" }));
  const ys = range(4).flatMap((i) => spread(10, MCY(i) + 2, MCY(i) + MCD - 2)).map((y) => 95 + (y - 95) * 1.12 + (y > 95 ? 6 : -1) * Math.abs((y - 95) / 95)).filter((y) => CHIPS.some((c) => y > c.y0 + 2 && y < c.y1 - 1));
  out.push(card("memory-controller", L(ys.map((y) => top(214, y, CHIP_X, y, 0)).join(""), { tone: "lo" })));
  const lanes = range(16).flatMap((i) => [36 + i * 8.08 + 2, 36 + i * 8.08 + 5.4]);
  out.push(L(lanes.map((x) => top(x, 204, x, 210, 0)).join(""), { tone: "lo" }) + card("display-engine", L(DPX.map((x) => top(x, 204, x, 210, 0)).join(""), { tone: "lo" })));
  return out.join("");
}
function gddr() {
  return CHIPS.map((c, n) => {
    const out = [];
    const w = CHIP_X1 - CHIP_X, d = c.y1 - c.y0, cut = c.y1 >= BOARD.y + BOARD.d;
    const plan = { x: CHIP_X, y: c.y0, w, d };
    out.push(D(spread(10, c.y0 + 6, c.y1 - 6).map((y) => at([CHIP_X1 - 2, y, 0.8])), { size: 1.6, tone: "mid" }));
    out.push(mat("sub", box(plan, 1.6, 1.8, "mid", "none")));
    out.push(mat("mold", box(plan, 3.4, 2, "mid", "none")));
    const die = { x: MD.x, y: c.y0 + 5, w: CHIP_X1 - MD.x, d: d - (cut ? 5 : 10) };
    // mould walls left standing: back, far side, then the die, then the near side
    out.push(mat("mold", box({ x: CHIP_X, y: c.y0, w: 4, d }, 5.4, 6, "hi", "lo") + box({ x: CHIP_X + 4, y: c.y0, w: w - 4, d: 4 }, 5.4, 6, "hi", "lo")));
    out.push(mat("si", box(die, 5.4, MD.z - 5.4, "hi", "lo")));
    // the banks, with their word lines; the two frames take the banks of the second package
    const banks = n === 0 ? range(3).map((i) => ({ x: FBX.x, y: c.y0 + 7 + i * 36.4, w: FBX.w, d: 32.4 })) : [{ x: FBX.x, y: 121, w: FBX.w, d: 11 }];
    const bank = (b, id) => {
      const g = box(b, MD.z, 0.9, "hi", "none") + L(rows(b, zFB, Math.round(b.d / 2.1), "x"), { tone: "lo" }) + L(rows(b, zFB, 3, "y"), { tone: "mid" });
      return id ? card(id, mat("fb", g)) : mat("mem", g);
    };
    out.push(banks.map((b) => bank(b)).join(""));
    if (n === 1) out.push(FB.map((b) => bank(b, "framebuffer")).join(""));
    const pads = n === 0 ? [c.y0 + 7 + 34.4, c.y0 + 7 + 70.8] : [133.5, 170];
    out.push(D(pads.flatMap((y) => spread(15, FBX.x + 1.5, CHIP_X1 - 1.5).map((x) => at([x, y, MD.z]))), { size: 0.75, tone: "hi" }));
    if (!cut) out.push(mat("mold", box({ x: CHIP_X + 4, y: c.y1 - 4, w: w - 4, d: 4 }, 5.4, 6, "hi", "lo")));
    return out.join("");
  }).join("");
}

// ---------- routes ----------
const c2 = (p, z) => [p.x + p.w / 2, p.y + p.d / 2, z];
const LMID = (i) => LANES[i];
const SRC = smAt("B", 1, 0, 2); // the SM that asks
const SL = slicePlan("A", 2, 3); // the slice its address maps to
const HITY = SL.y + SL.d - 1.3;
const mcR = mcPlan(1, 1), mcD = mcPlan(1, 3);
const traceY = (y) => 95 + (y - 95) * 1.12 + (y > 95 ? 6 : -1) * Math.abs((y - 95) / 95);
const TY = MCY(1) + 2 + 4 * 4; // the trace towards the first package
const TD = MCY(3) + 2 + 3 * 4; // the trace from the second package
const outOf = (y) => [[203.4, y, SUB], [204.4, y, SUB], [213, traceY(y), SUB], [214, traceY(y), SUB], [CHIP_X, traceY(y), 0], [CHIP_X + 2, traceY(y), 11.4]];
const smC = (r, c, s, n) => c2(smAt(r, c, s, n), ZS);
const cpC = [CP.x + CP.w / 2, CP.y + 27, zCP2 + 0.7];
const PATHS = {
  g06: [[100.6, 209.5, 0], [100.6, 204, SUB], [100.6, 193.4, SUB], [100.6, 190, DT], [100.6, PHYF.y + 5, DT + 0.9], [100.6, HOST.y + 3.2, DT + 1.2], [Q.x + Q.w / 2, HOST.y + 3.2, DT + 1.2], [Q.x + Q.w / 2, Q.y + Q.d - 1, zQ + 1], [Q.x + Q.w / 2, Q.y, zQ + 1], cpC],
  g07: [smC("B", 0, 0, 5), smC("B", 0, 0, 0), [CX(0), GY.B + 4, ZG + 0.9], smC("B", 0, 1, 0), smC("B", 0, 1, 3), smC("B", 1, 0, 3), smC("B", 1, 1, 3), smC("B", 2, 0, 3), smC("B", 2, 1, 3), smC("B", 2, 1, 0), [GX(2) + 32, L2Y.B, ZL2], [GX(2) + 32, L2Y.A, ZL2], smC("A", 2, 1, 5), smC("A", 2, 1, 2), smC("A", 3, 0, 2), smC("A", 3, 1, 2), smC("A", 3, 0, 2), smC("A", 2, 1, 2), smC("A", 1, 1, 2), smC("A", 1, 0, 2), smC("A", 0, 1, 2), smC("A", 0, 0, 2)],
  g08: [
    c2(SRC, ZS), [CX(1), SRC.y + SRC.d / 2, ZG], [CX(1), L2Y.B, DT + 0.4], [CX(1), LMID(4), ZSW], [CX(2), LMID(4), ZSW], [SL.x + 4.8, LMID(4), ZX], [SL.x + 4.8, HITY, ZL2], [SL.x + 4.8, SL.y + 3, ZL2],
    [SL.x + 4.8, HITY, ZL2], [SL.x + 4.8, LMID(2), ZX], [CX(3), LMID(2), ZSW], [XB.x + XB.w, LMID(2), ZX], [189, LMID(2), DT + 1.7], [189, TY, DT + 1.7], [194, TY, DT + 1], [200, TY, DT], ...outOf(TY), [MD.x + 14, traceY(TY), zFB],
  ],
  g09: [
    c2(FB[0], zFB), [FBX.x + 3, FB[0].y + 20, zFB], [CHIP_X + 2, traceY(TD), 11.4], ...outOf(TD).slice(0, 5).reverse(), [200, TD, DT], [194, TD, DT + 1], [189, TD, DT + 1.7], [DE.x + DE.w - 3, TD, zDE2],
    [LB.x + 3, LB.y + 12, zDE2], [DE.x + 7.8, DE.y + 25, zDE + 1.3], [DE.x + 7.8, DE.y + 57, zDE + 1.3], [177.8, 172, DT + 1.3], [177.8, 190, DT], [177.8, 193.4, SUB], [177.8, 204, SUB], [177.8, 209.8, 0],
  ],
};
// g06: one batch leaves the command processor for each GPC
const flat = (pts) => pts.map((p) => at(p).map((v) => +v.toFixed(1)));
const BATCH = GPCS.map(([r, c], i) => {
  const y = LMID(3 + (i % 6)), x0 = CP.x + 2.5 + i * 2.5;
  return flat([[x0, CP.y + 3, zCP + 1.2], [x0, CP.y, DT + 1.4], [x0, y, ZX], [CX(c), y, ZSW], [CX(c), r === "A" ? L2Y.A : L2Y.B, DT + 0.4], [CX(c), GY[r] + 29, ZG]]);
});
const SMS = GPCS.flatMap(([r, c]) => range(6).flatMap((n) => [0, 1].map((s) => smAt(r, c, s, n))));
const quad = (p, z) => poly([[p.x, p.y, z], [p.x + p.w, p.y, z], [p.x + p.w, p.y + p.d, z], [p.x, p.y + p.d, z]], true);
const small = (id) => `<g data-part="${id}" style="opacity:0"><circle class="hwf-glow" r="5"/><circle class="hwf-dot" r="1.5"/></g>`;
const LIVE = [
  `<g data-part="count">${SMS.map((s) => `<path class="gd-flash" d="${quad(s, ZS)}" style="opacity:0"/>`).join("")}</g>`,
  `<g data-part="cmds">${range(QN).map((i) => `<path class="gd-flash" d="${quad(qSlot(i), zQ + 1)}" style="opacity:0"/>`).join("")}</g>`,
  `<path class="gd-flash" data-part="hit" d="${quad(SL, ZL2)}" style="opacity:0"/>`,
  `<path class="gd-scan" data-part="scan" d="" style="opacity:0"/><path class="gd-scan" data-part="scan2" d="" style="opacity:0"/>`,
  range(7).map((i) => small("b" + i)).join(""),
];

J.write({
  file: "die",
  fig: "Fig 2",
  title: "La puce vue de dessus",
  label:
    "La puce nue d'une carte graphique, posée sur son substrat, vue presque de dessus. Sur le silicium, un motif répété : sept grands groupes de douze blocs de calcul identiques, quatre à l'arrière et trois à l'avant. Entre les deux rangées, un réseau d'interconnexion avec ses quatre matrices de commutation court au centre de la puce, bordé des tranches du cache L2. Les huit contrôleurs mémoire occupent les deux bords latéraux. La huitième case de la grille porte le processeur de commandes, sa file de commandes et le moteur d'affichage, juste derrière les interfaces PCI Express et vidéo du bord avant. À droite, deux boîtiers de mémoire GDDR7 ouverts, coupés par le bord de la carte. Chaque étape allume les blocs qui travaillent et fait courir les données entre eux.",
  caption:
    "Une puce de la classe du GB203 (GeForce RTX 5080), environ 378 mm² : 7 GPC de 12 SM, chaque point clair est l'une des 10 752 voies de calcul. Le plan est simplifié ; les groupes, les SM et les voies sont en nombre exact. Les deux boîtiers de GDDR7 sont à l'échelle, rapprochés de la puce et ouverts ; les six autres sont hors cadre, et une image est en réalité répartie entre les huit.",
  body: [smSymbols(), board(), substrate(), dieBody(), floorplan(), gddr(), ...LIVE],
  paths: PATHS,
  readouts: {
    g06: "1 appel → des lots → 7 GPC",
    g07: "7 × 12 SM × 128 = 10 752 voies",
    g08: "SM → L2 (64 Mo) → GDDR7",
    g09: "2560 × 1440 × 4 o ≈ 15 Mo",
  },
  holds: { g06: 2.4, g07: 0.8, g08: 1.2, g09: 2 },
  anchors: {
    "command-processor": [CP.x + CP.w / 2, CP.y + 4, zCP + 1.2],
    "draw-call": [Q.x + Q.w / 2, Q.y + 18, zQ + 1],
    "gpu-die": [1, 100, DT],
    gpc: [CX(2), GY.A + 54, ZG + 0.9],
    sm: smC("B", 2, 0, 4),
    crossbar: [CX(2), XB.y + XB.d / 2, ZSW],
    "l2-cache": c2(slicePlan("A", 0, 1), ZL2),
    "memory-controller": [189, MCY(2) + 20, DT + 1.7],
    "display-engine": [LB.x + LB.w / 2, LB.y + 10, zDE2],
    framebuffer: c2(FB[0], zFB),
  },
  en: {
    title: "The chip seen from above",
    readouts: {
      g06: "1 call → batches → 7 GPCs",
      g07: "7 × 12 SMs × 128 = 10,752 lanes",
      g08: "SM → L2 (64 MB) → GDDR7",
      g09: "2560 × 1440 × 4 B ≈ 15 MB",
    },
    label:
      "The bare die of a graphics card on its package substrate, seen almost from above. On the silicon, a repeated pattern: seven large clusters of twelve identical compute blocks, four at the back and three at the front. Between the two rows, an interconnect with its four switch matrices runs across the centre of the chip, lined with the slices of the L2 cache. The eight memory controllers sit on the two side edges. The eighth cell of the grid holds the command processor, its command queue and the display engine, just behind the PCI Express and display interfaces of the front edge. On the right, two opened GDDR7 memory packages, cut by the edge of the board. Each step lights the blocks at work and runs the data between them.",
    caption:
      "A GB203-class chip (GeForce RTX 5080), about 378 mm²: 7 GPCs of 12 SMs, and every light dot is one of the 10,752 compute lanes. The floorplan is simplified; the clusters, SMs and lanes are drawn in their true number. The two GDDR7 packages are to scale, moved closer to the chip and opened; the other six are out of frame, and an image is really spread over all eight.",
  },
  extraLive: `
const BATCH = ${JSON.stringify(BATCH)}, FB = ${JSON.stringify(FB)}, LB = ${JSON.stringify(LB)};
const part = (n) => svg.querySelector('[data-part="' + n + '"]');
const sms = [...part("count").children], cmds = [...part("cmds").children], hit = part("hit"), scans = [part("scan"), part("scan2")];
const dots = BATCH.map((_, i) => part("b" + i));
const LEN = BATCH.map((p) => { const a = [0]; for (let i = 1; i < p.length; i++) a.push(a[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1])); return a; });
const along = (n, t) => { const p = BATCH[n], a = LEN[n], s = Math.max(0, Math.min(1, t)) * a[a.length - 1]; let i = 1; while (i < a.length - 1 && a[i] < s) i++; const u = (s - a[i - 1]) / ((a[i] - a[i - 1]) || 1); return [p[i - 1][0] + (p[i][0] - p[i - 1][0]) * u, p[i - 1][1] + (p[i][1] - p[i - 1][1]) * u]; };
const ease = (t) => t * t * (3 - 2 * t);
const line = (p, z, t) => { const y = p.y + p.d * t; return pathOf([iso([p.x, y, z], P), iso([p.x + p.w, y, z], P)]); };
let clock = 0;
function phaseShow() { clock = 0; }
function phaseFrame({ index, d, total, dt, calm, after }) {
  clock += dt || 0;
  // the list is read entry by entry, then one batch leaves for each GPC
  cmds.forEach((el, i) => { const u = calm ? (i === 0 ? 1 : 9) : clock * 4 % (cmds.length + 2) - (cmds.length - 1 - i); el.style.opacity = index === 0 && u >= 0 && u < 2 ? (0.55 * (1 - u / 2)).toFixed(2) : "0"; });
  dots.forEach((el, i) => {
    if (index !== 0 || (!calm && after < 0)) { el.style.opacity = "0"; return; }
    const t = calm ? 1 : (after - i * 0.09) / 1.4;
    const [x, y] = along(i, ease(Math.max(0, Math.min(1, t))));
    el.setAttribute("transform", "translate(" + x.toFixed(1) + " " + y.toFixed(1) + ")");
    el.style.opacity = calm ? "1" : Math.max(0, Math.min(1, t * 8, (2.3 - after) * 3)).toFixed(2);
  });
  // the 84 SMs counted one after the other
  sms.forEach((el, i) => { const u = clock * 26 % 130 - i; el.style.opacity = index === 1 && !calm && u >= 0 && u < 14 ? (0.6 * (1 - u / 14)).toFixed(2) : "0"; });
  // the slice looked up on the way
  const near = Math.max(0, 1 - Math.abs(d / total - 0.5) / 0.14);
  hit.style.opacity = index === 2 ? (calm ? 0.4 : 0.6 * near).toFixed(2) : "0";
  // the image read back line by line, in memory and in the line buffers
  const t = calm ? 0.45 : clock * 0.4 % 1;
  scans.forEach((el, i) => { el.style.opacity = index === 3 ? "1" : "0"; if (index === 3) el.setAttribute("d", i ? line(LB, ${zDE2}, calm ? 0.45 : clock * 1.6 % 1) : line(FB[0], ${zFB}, t)); });
}
`,
  extraCss: `<style>
.gd-smf{fill:none;stroke:var(--anatomy-shade-2);stroke-width:.5;stroke-linecap:round;opacity:.75}
.gd-sml{fill:none;stroke:var(--anatomy-hi);stroke-width:.75;stroke-linecap:round;opacity:.8}
/* materials: mixes of the figure's own tokens, so that neighbouring surfaces separate at rest */
.gd-pcb{--anatomy-top:color-mix(in srgb,var(--anatomy-face) 84%,var(--anatomy-paper))}
.gd-sub{--anatomy-top:color-mix(in srgb,var(--anatomy-face) 94%,var(--anatomy-mid))}
.gd-si{--anatomy-top:color-mix(in srgb,var(--anatomy-face) 82%,var(--anatomy-mid))}
.gd-mold{--anatomy-top:color-mix(in srgb,var(--anatomy-face) 80%,var(--anatomy-mid))}
.gd-fb,.gd-mem{--anatomy-top:color-mix(in srgb,var(--anatomy-face) 74%,var(--anatomy-mid))}
.gd-mc,.gd-phy,.gd-fix{--anatomy-top:color-mix(in srgb,var(--anatomy-face) 88%,var(--anatomy-mid))}
.gd-gpc{--anatomy-top:color-mix(in srgb,var(--anatomy-face) 70%,var(--anatomy-mid))}
.gd-sm{--anatomy-top:color-mix(in srgb,var(--anatomy-face) 46%,var(--anatomy-mid))}
.gd-l2{--anatomy-top:color-mix(in srgb,var(--anatomy-face) 26%,var(--anatomy-mid))}
.gd-cp{--anatomy-top:color-mix(in srgb,var(--anatomy-face) 52%,var(--anatomy-mid))}
.gd-cmd{--anatomy-top:color-mix(in srgb,var(--anatomy-face) 18%,var(--anatomy-mid))}
.gd-gold{fill:var(--anatomy-mid)}
.gd-flash{fill:var(--anatomy-lit);pointer-events:none}
.gd-scan{fill:none;stroke:var(--anatomy-lit);stroke-width:1.6;stroke-linecap:round;pointer-events:none}
.hwf-figure .hwf-card[data-on] .gd-sm .iso-top{fill:color-mix(in srgb,var(--anatomy-lit-top) 78%,var(--anatomy-lit))}
.hwf-figure .hwf-card[data-on] :is(.gd-l2,.gd-xbar,.gd-fb,.gd-mem,.gd-mc,.gd-fix) .iso-line:not(.iso-edge),.hwf-figure .hwf-card[data-on] :is(.gd-l2,.gd-xbar,.gd-fb,.gd-mem,.gd-mc,.gd-fix)>.iso-line{stroke:color-mix(in srgb,var(--anatomy-lit-top) 55%,var(--anatomy-lit))}
.hwf-figure .hwf-card[data-on] .gd-l2 .iso-top{fill:color-mix(in srgb,var(--anatomy-lit-top) 84%,var(--anatomy-lit))}
</style>`,
});
