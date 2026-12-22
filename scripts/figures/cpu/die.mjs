// Phase « La puce vue de dessus » (c04–c07) of the CPU anatomy journey, drawn with the
// anatomy skill, framed by ../journey.mjs. A bare desktop die (proportions after an
// 8-core monolithic Intel Core, Rocket Lake class: ring bus, 2 MB of L3 per core,
// 32-EU GPU, 20 PCIe 4.0 lanes, two DDR4 channels) on a sliver of its package substrate,
// with one DDR4 DIMM in its slot behind it, wired to the memory controller.
import { journey } from "../journey.mjs";

// ---------- world (x right-front, y left-front, z up; 1 unit ≈ 70 µm on the die) ----------
const BOARD = { x: -120, y: -150, w: 240, d: 244, r: 4 };
const SUBST = { x: -114, y: -90, w: 228, d: 180, r: 3 };
const SUB = 5; // top of the substrate
const DIE = { x: -100, y: -75, w: 200, d: 150, r: 0.6 };
const DIE_Z = 7.2; // bottom of the die (on its bumps)
const DT = 12; // top of the silicon
const SOCK = { x: -108, y: -140, w: 216, d: 10, r: 1 };
const SOCK_H = 9;
const DIMM = { x: -100, y: -136.3, w: 200, d: 2.6, r: 0 };
const DIMM_Z0 = 5;
const DIMM_Z1 = 52;
const FACE = DIMM.y + DIMM.d; // -154.7: the chip side of the module

const J = await journey({
  page: "cpu",
  phase: "die",
  fit: [
    [BOARD.x, BOARD.y, 0], [BOARD.x + BOARD.w, BOARD.y, 0], [BOARD.x, BOARD.y + BOARD.d, -5], [BOARD.x + BOARD.w, BOARD.y + BOARD.d, -5],
    [DIMM.x, DIMM.y, DIMM_Z1], [DIMM.x + DIMM.w, DIMM.y, DIMM_Z1], [SOCK.x - 8, SOCK.y, 16], [SOCK.x + SOCK.w + 8, SOCK.y, 16],
  ],
  azimuth: 50,
  elevation: 38,
  width: 760,
  height: 500,
});
const { k, P, at, S, L, D, poly, card } = J;
const depth = (x, y, z = 0) => k.depthOf([x, y, z], P);
const box = (plan, z, h, tone = "mid", crease = "faint", bevel = 0) => S(k.slabOf({ r: 0, ...plan }, z, h, P, 1, bevel), { tone, crease });
const top = (x0, y0, x1, y1, z) => k.lineOnTop([x0, y0], [x1, y1], z, P);
const outline = (plan, z) => k.planOutline({ r: 0, ...plan }, z, P, 1);
// rows of lines across a block, each running edge to edge (SRAM word lines, lanes…)
function rows(plan, z, n, axis = "x", inset = 0) {
  const out = [];
  for (let i = 1; i < n; i++) {
    if (axis === "x") { const y = plan.y + (i * plan.d) / n; out.push(top(plan.x + inset, y, plan.x + plan.w - inset, y, z)); }
    else { const x = plan.x + (i * plan.w) / n; out.push(top(x, plan.y + inset, x, plan.y + plan.d - inset, z)); }
  }
  return out.join("");
}

// ---------- the floorplan ----------
const UNIT = 32; // one core + its L2, along x
const UX = (i) => -88 + i * UNIT;
const UC = (i) => UX(i) + 15.6; // ring stop of column i
const ROW = { A: { core: [-62, -32], l3: [-31, -19], lane: [-15.6, -13] }, B: { core: [14, 44], l3: [1, 13], lane: [-5, -2.4] } };
const LANE_Y = { A: -14.3, B: -3.7 };
const RING_X = [-91.5, 46.5];
const CORE_H = 1.6, SUB_H = 0.45, L2_H = 1.2, L3_H = 0.9, STOP_H = 1.3, LANE_H = 0.45;
const ACTIVE = { row: "B", i: 1 }; // the core that runs the loop
const SLICE = { row: "B", i: 3 }; // the L3 slice the line's address hashes to
const IMC = [{ x: 50, y: -62, w: 22, d: 17 }, { x: 74, y: -62, w: 22, d: 17 }];
const SA = { x: 50, y: -43, w: 46, d: 13 };
const PMU = { x: 82, y: -41.5, w: 12, d: 9.5 };
const DISP = { x: 51.5, y: -41.5, w: 18, d: 10 };
const GPU = { x: 50, y: -28, w: 46, d: 90 };
const GFE = { x: 51.4, y: -26.6, w: 8.6, d: 87.2 }; // GPU front end, geometry, its own L3
const IO = { x: -88, y: 47, w: 128, d: 15 };
const PHY_IO = { y: 64, d: 7 };
const PHY_DDR = { y: -71, d: 6.4 };

// a core seen from above: v runs from the ring side outward
function coreUnit(row, i) {
  const ux = UX(i);
  const [y0, y1] = ROW[row].core;
  const ring = row === "A" ? y1 : y0;
  const span = (v0, v1) => (row === "A" ? { y: ring - v1, d: v1 - v0 } : { y: ring + v0, d: v1 - v0 });
  const sub = (u0, u1, v0, v1) => ({ x: ux + u0, w: u1 - u0, ...span(v0, v1) });
  const zc = DT + CORE_H;
  const zs = zc + SUB_H;
  const active = row === ACTIVE.row && i === ACTIVE.i;
  const out = [];
  const tile = box({ x: ux, y: y0, w: 20.5, d: 30, r: 0.4 }, DT, CORE_H, "hi", "lo", 0.4);
  const parts = [];
  const fe = sub(0.8, 12.6, 0.8, 6);
  const l1i = sub(13.4, 19.7, 0.8, 6);
  const ooo = sub(0.8, 19.7, 6.8, 12.2);
  const alu = sub(0.8, 9.6, 13, 20.6);
  const l1d = sub(10.4, 19.7, 13, 20.6);
  const fpu = sub(0.8, 19.7, 21.4, 29.2);
  parts.push(card("fetch decoder", box(fe, zc, SUB_H, "mid", "none") + L(rows(fe, zs, 3, "y"), { tone: "lo" })));
  parts.push(card("l1", box(l1i, zc, SUB_H, "lo", "none") + L(rows(l1i, zs, 4, "x"), { tone: "faint" })));
  parts.push(card("rob rename", box(ooo, zc, SUB_H, "lo", "none") + L(rows(ooo, zs, 12, "y"), { tone: "faint" })));
  parts.push(card("alu", box(alu, zc, SUB_H, "mid", "none") + D([0, 1, 2, 3].map((n) => at([alu.x + 1.6 + n * 1.9, alu.y + alu.d / 2, zs])), { size: 0.38, tone: "lo" })));
  parts.push(card("l1 load-store", box(l1d, zc, SUB_H, "lo", "none") + L(rows(l1d, zs, 5, "x"), { tone: "faint" })));
  parts.push(card("vector-unit", box(fpu, zc, SUB_H, "mid", "none") + L(rows(fpu, zs, 4, "y") + rows(fpu, zs, 2, "x"), { tone: "lo" })));
  out.push(active ? card("core", tile + parts.join("")) : tile + parts.join(""));
  // L2 beside the core, its prefetcher (the stream detector) on the ring side
  const l2 = { x: ux + 21.3, y: y0, w: 9.9, d: 30 };
  const zl = DT + L2_H;
  const pf = { x: l2.x + 0.8, w: l2.w - 1.6, ...span(0.8, 5.4) };
  const banks = [{ x: l2.x + 0.8, w: l2.w - 1.6, ...span(6.2, 17.4) }, { x: l2.x + 0.8, w: l2.w - 1.6, ...span(18.2, 29.2) }];
  const l2svg = box(l2, DT, L2_H, "mid", "lo", 0.3) + L(banks.map((b) => outline(b, zl) + rows(b, zl, 7, "x")).join(""), { tone: "faint" });
  const pfsvg = box(pf, zl, 0.4, "lo", "none") + D([at([pf.x + pf.w / 2, pf.y + pf.d / 2, zl + 0.4])], { size: 0.4, tone: "mid" });
  out.push(active ? card("l2", l2svg) + card("prefetcher", pfsvg) : card("l2", l2svg) + pfsvg);
  return out.join("");
}

function l3Slice(row, i) {
  const [y0, y1] = ROW[row].l3;
  const s = { x: UX(i), y: y0, w: 31.2, d: y1 - y0 };
  const z = DT + L3_H;
  const banks = [0, 1, 2, 3].map((n) => ({ x: s.x + 0.8 + n * 7.5, y: s.y + 0.8, w: 6.9, d: s.d - 4.2 }));
  const tagStrip = { x: s.x + 0.8, y: row === "A" ? s.y + s.d - 2.8 : s.y + s.d - 2.8, w: s.w - 1.6, d: 2 };
  return card("l3", box(s, DT, L3_H, "mid", "lo", 0.3) + L(banks.map((b) => outline(b, z) + rows(b, z, 6, "x")).join(""), { tone: "faint" }) + L(outline(tagStrip, z), { tone: "lo" }));
}

function ringStop(x, y) {
  const s = { x: x - 2.6, y: y - 2.2, w: 5.2, d: 4.4, r: 0.3 };
  return card("interconnect coherence", box(s, DT, STOP_H, "mid", "lo") + D([at([x, y, DT + STOP_H])], { size: 0.45, tone: "hi" }));
}

function ringLanes() {
  // two lanes (one per direction pair of rings) closed by two end bars; flat on the die
  const z = DT + LANE_H;
  const lanes = ["A", "B"].map((r) => ({ x: RING_X[0], y: ROW[r].lane[0], w: RING_X[1] - RING_X[0], d: 2.6 }));
  const ends = RING_X.map((x) => ({ x: x - 1.3, y: ROW.A.lane[0], w: 2.6, d: ROW.B.lane[1] - ROW.A.lane[0] }));
  const out = [...lanes, ...ends].map((p) => box(p, DT, LANE_H, "mid", "none"));
  const wires = lanes.map((p) => top(p.x, p.y + 0.9, p.x + p.w, p.y + 0.9, z) + top(p.x, p.y + 1.7, p.x + p.w, p.y + 1.7, z)).join("");
  // stubs: stops to their slices, the right end up to the system agent, the left end down to the I/O
  const stubs = [];
  for (let i = 0; i < 4; i++) {
    stubs.push({ x: UC(i) - 0.7, y: ROW.A.l3[1], w: 1.4, d: ROW.A.lane[0] - ROW.A.l3[1] });
    stubs.push({ x: UC(i) - 0.7, y: ROW.B.lane[1], w: 1.4, d: ROW.B.l3[0] - ROW.B.lane[1] });
  }
  stubs.push({ x: RING_X[1] - 0.8, y: SA.y + SA.d, w: 1.6, d: ROW.A.lane[0] - SA.y - SA.d });
  stubs.push({ x: RING_X[1] + 1.3, y: -10, w: GPU.x - RING_X[1] - 1.3, d: 1.6 });
  stubs.push({ x: RING_X[0] - 0.8, y: ROW.B.lane[1], w: 1.6, d: IO.y - ROW.B.lane[1] });
  out.push(...stubs.map((p) => box(p, DT, 0.3, "lo", "none")));
  return card("interconnect", out.join("") + L(wires, { tone: "mid" }));
}

function gpu() {
  const out = [box(GPU, DT, 0.4, "mid", "lo", 0.3)];
  const z = DT + 0.4;
  out.push(box(GFE, z, 0.7, "lo", "none") + L(rows(GFE, z + 0.7, 12, "x"), { tone: "faint" }));
  // 32 execution units: 4 across, 8 deep, in two slices with their sampler strip between
  const eus = [];
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 4; c++) {
      const e = { x: 61.6 + c * 8.5, y: -26.4 + r * 10.9 + (r >= 4 ? 1.6 : 0), w: 7.6, d: 8.6, r: 0.3 };
      eus.push({ e, key: depth(e.x + 4, e.y + 4) });
    }
  }
  eus.sort((a, b) => a.key - b.key);
  for (const { e } of eus) out.push(box(e, z, 0.7, "mid", "faint") + L(top(e.x + 1, e.y + e.d / 2, e.x + e.w - 1, e.y + e.d / 2, z + 0.7), { tone: "lo", free: true }) + D([at([e.x + 1.3, e.y + 1.3, z + 0.7])], { size: 0.3, tone: "lo" }));
  out.push(L(top(61.6, -26.4 + 4 * 10.9 - 0.2, 95.2, -26.4 + 4 * 10.9 - 0.2, z), { tone: "lo" }));
  return card("igpu", out.join(""));
}

function systemAgent() {
  const out = [];
  out.push(box(SA, DT, 0.6, "mid", "lo"));
  out.push(box(DISP, DT + 0.6, 0.5, "lo", "none") + L(rows(DISP, DT + 1.1, 4, "y"), { tone: "faint" }));
  out.push(card("power-management", box(PMU, DT + 0.6, 1.2, "hi", "lo", 0.3) + D([at([PMU.x + 2, PMU.y + 2, DT + 1.8]), at([PMU.x + PMU.w - 2, PMU.y + PMU.d - 2, DT + 1.8])], { size: 0.35, tone: "lo" })));
  out.push(L(top(72, SA.y + 1.2, 72, SA.y + SA.d - 1.2, DT + 0.6) + top(76, SA.y + 1.2, 76, SA.y + SA.d - 1.2, DT + 0.6), { tone: "faint" }));
  return out.join("");
}

function imc() {
  const out = [];
  for (const m of IMC) {
    const z = DT + 1.1;
    const queue = { x: m.x + 1.2, y: m.y + 1.2, w: m.w - 2.4, d: 6 };
    out.push(box(m, DT, 1.1, "mid", "lo", 0.3) + L(outline(queue, z) + rows(queue, z, 5, "y"), { tone: "faint" }) + D([at([m.x + m.w / 2, m.y + m.d - 4, z])], { size: 0.5, tone: "lo" }));
  }
  return card("imc", out.join(""));
}

function ddrPhy() {
  // two channels along the back edge: a command/address block and 8 byte lanes each
  const items = [];
  const base = { x: -96, y: PHY_DDR.y, w: 192, d: PHY_DDR.d };
  items.push({ key: -1e9, svg: card("imc", box(base, DT, 0.25, "lo", "none")) });
  for (const [x0, dir] of [[2, 1], [-2, -1]]) {
    const blocks = [{ w: 9, ca: true }, ...Array.from({ length: 8 }, () => ({ w: 10.2 }))];
    let x = x0;
    for (const b of blocks) {
      const p = dir > 0 ? { x, y: PHY_DDR.y + 0.6, w: b.w, d: PHY_DDR.d - 1.2 } : { x: x - b.w, y: PHY_DDR.y + 0.6, w: b.w, d: PHY_DDR.d - 1.2 };
      const z = DT + 0.25 + 0.5;
      const svg = box(p, DT + 0.25, 0.5, b.ca ? "mid" : "lo", "none") + L(rows(p, z, b.ca ? 3 : 5, "y"), { tone: "faint" });
      items.push({ key: depth(p.x + p.w / 2, p.y + p.d / 2), svg: card("imc", svg) });
      x += dir * (b.w + 0.6);
    }
  }
  return items;
}

function ioBlock() {
  const out = [];
  const z = DT + 0.8;
  const subs = [{ x: -86.6, y: 48.4, w: 70, d: 12.2 }, { x: -15, y: 48.4, w: 26, d: 12.2 }, { x: 12.6, y: 48.4, w: 26, d: 12.2 }];
  out.push(box(IO, DT, 0.4, "mid", "lo"));
  subs.forEach((s, n) => out.push(box(s, DT + 0.4, 0.4, n ? "lo" : "mid", "none") + L(rows(s, z, n ? 4 : 9, "y"), { tone: "faint" })));
  return card("io", out.join(""));
}

function ioPhy() {
  // 16 lanes for the graphics slot, 4 for the first SSD, and the 8-lane link to the chipset
  const items = [];
  const base = { x: -96, y: PHY_IO.y, w: 192, d: PHY_IO.d };
  items.push({ key: -1e9, svg: card("io", box(base, DT, 0.25, "lo", "none")) });
  const lane = (x, w, tone) => {
    const p = { x, y: PHY_IO.y + 0.7, w, d: PHY_IO.d - 1.4 };
    const z = DT + 0.75;
    // each lane: a transmit and a receive pair
    const svg = box(p, DT + 0.25, 0.5, tone, "none") + L(top(p.x + p.w / 2, p.y, p.x + p.w / 2, p.y + p.d, z), { tone: "faint" });
    items.push({ key: depth(p.x + p.w / 2, p.y + 3), svg: card("io", svg) });
  };
  for (let i = 0; i < 16; i++) lane(-94 + i * 8.1, 7.3, "mid");
  for (let i = 0; i < 4; i++) lane(38 + i * 7.2, 6.4, "mid");
  for (let i = 0; i < 4; i++) lane(68 + i * 7.2, 6.4, "lo");
  return items;
}

// ---------- the die, its bumps and underfill ----------
function dieBody() {
  const out = [];
  const fillet = { x: DIE.x - 3, y: DIE.y - 3, w: DIE.w + 6, d: DIE.d + 6, r: 3 };
  out.push(`<path class="iso-halo" d="${k.haloOf(fillet, SUB, 0.1, P)}"/>`);
  out.push(S(k.slabOf(fillet, SUB, 0.9, P, 4, 0.6), { tone: "lo", crease: "none" }));
  // C4 bumps peeking between the underfill and the silicon, along the two near edges
  const bumps = [];
  for (let x = DIE.x + 2; x < DIE.x + DIE.w; x += 2.6) bumps.push(at([x, DIE.y + DIE.d + 0.2, SUB + 1.6]));
  for (let y = DIE.y + 2; y < DIE.y + DIE.d; y += 2.6) bumps.push(at([DIE.x + DIE.w + 0.2, y, SUB + 1.6]));
  out.push(D(bumps, { size: 0.42, tone: "mid" }));
  out.push(S(k.slabOf({ x: DIE.x - 0.6, y: DIE.y - 0.6, w: DIE.w + 1.2, d: DIE.d + 1.2, r: 1.2 }, SUB + 0.9, DIE_Z - SUB - 0.9, P, 3), { tone: "lo", crease: "none" }));
  // the silicon, with its seal ring (chamfered corners) and the scribe line
  const seal = (inset, ch) => {
    const x0 = DIE.x + inset, x1 = DIE.x + DIE.w - inset, y0 = DIE.y + inset, y1 = DIE.y + DIE.d - inset;
    return poly([[x0 + ch, y0, DT], [x1 - ch, y0, DT], [x1, y0 + ch, DT], [x1, y1 - ch, DT], [x1 - ch, y1, DT], [x0 + ch, y1, DT], [x0, y1 - ch, DT], [x0, y0 + ch, DT]], true);
  };
  const corners = [[DIE.x + 1.6, DIE.y + 1.6, 1, 1], [DIE.x + DIE.w - 1.6, DIE.y + 1.6, -1, 1], [DIE.x + DIE.w - 1.6, DIE.y + DIE.d - 1.6, -1, -1], [DIE.x + 1.6, DIE.y + DIE.d - 1.6, 1, -1]];
  const stress = corners.map(([x, y, sx, sy]) => poly([[x + sx * 3.2, y, DT], [x, y + sy * 3.2, DT]])).join("");
  out.push(card("die", S(k.slabOf(DIE, DIE_Z, DT - DIE_Z, P, 2, 0.5), { tone: "hi", crease: "lo", inner: "" }) + L(seal(1.4, 4) + seal(2.6, 4.6), { tone: "lo" }) + L(stress, { tone: "faint" }) + L(k.sideSeam(DIE, DIE_Z + 1.4, P, 2), { tone: "faint" })));
  return out.join("");
}

function floorplan() {
  const flats = [ringLanes()];
  const items = [...ddrPhy(), ...ioPhy()];
  const add = (x, y, svg) => items.push({ key: depth(x, y), svg });
  for (const row of ["A", "B"]) {
    for (let i = 0; i < 4; i++) {
      add(UX(i) + 15.6, (ROW[row].core[0] + ROW[row].core[1]) / 2, coreUnit(row, i));
      add(UX(i) + 15.6, (ROW[row].l3[0] + ROW[row].l3[1]) / 2, l3Slice(row, i));
      add(UC(i), LANE_Y[row], ringStop(UC(i), LANE_Y[row]));
    }
  }
  add(RING_X[1], -9, ringStop(RING_X[1], -9));
  add(RING_X[0], -9, ringStop(RING_X[0], -9));
  add(73, 17, gpu());
  add(73, -36.5, systemAgent());
  add(73, -53.5, imc());
  add(-24, 54.5, ioBlock());
  items.sort((a, b) => a.key - b.key);
  return [...flats, ...items.map((i) => i.svg)].join("");
}

// ---------- substrate and board ----------
const SUB_TR = Array.from({ length: 16 }, (_, i) => ({ die: 8 + i * 5.4, edge: 14 + i * 2.6 })); // fan-out: die edge x → substrate edge x
const BOARD_TR = (i) => [[SUB_TR[i].edge, SUBST.y, 0], [SUB_TR[i].edge, -98, 0], [SUB_TR[i].edge - 18, -116, 0], [SUB_TR[i].edge - 18, SOCK.y + SOCK.d, 0]];
const CHB = Array.from({ length: 12 }, (_, i) => -90 + i * 2.6);

function board() {
  const out = [`<path class="iso-halo" d="${k.haloOf(BOARD, -5, 5, P)}"/>`];
  out.push(S(k.slabOf(BOARD, -5, 5, P, 4, 0.6), { tone: "lo", crease: "faint" }));
  out.push(L(k.sideSeam(BOARD, -2.5, P, 4), { tone: "faint" }));
  // silkscreen outline of the package, mounting hole, vias along the memory bus
  out.push(L(k.planOutline({ x: SUBST.x - 4, y: SUBST.y - 4, w: SUBST.w + 8, d: SUBST.d + 8, r: 2 }, 0, P, 2), { tone: "faint" }));
  out.push(L(k.ring(116, -104, 4.2, 0, P, 24) + k.ring(116, -104, 2.2, 0, P, 16), { tone: "lo" }));
  // channel A to the slot drawn here; channel B leaves for the second slot, off the board's edge
  const busA = SUB_TR.map((_, i) => poly(BOARD_TR(i))).join("");
  const busB = CHB.map((x, i) => poly([[x, SUBST.y, 0], [x, -96 - i * 2.6, 0], [BOARD.x, -96 - i * 2.6, 0]])).join("");
  out.push(card("imc", L(busA, { tone: "lo" })));
  out.push(L(busB, { tone: "faint" }));
  const vias = [];
  for (let i = 0; i < 8; i++) vias.push(at([SUB_TR[0].edge - 4, -104 - i * 5, 0]), at([SUB_TR[15].edge + 4, -104 - i * 5, 0]));
  out.push(D(vias, { size: 0.5, tone: "lo" }));
  // decoupling caps near the slot
  for (const x of [-92, -78, 64, 78, 92]) out.push(cap(x, -147.4, 0, "x"));
  return out.join("");
}

function cap(x, y, z, axis = "x") {
  const [w, d] = axis === "x" ? [5, 2.4] : [2.4, 5];
  const body = { x, y, w, d, r: 0.2 };
  const ends = axis === "x" ? [{ x, y, w: 0.9, d }, { x: x + w - 0.9, y, w: 0.9, d }] : [{ x, y, w, d: 0.9 }, { x, y: y + d - 0.9, w, d: 0.9 }];
  return box(body, z, 1.3, "lo", "lo") + ends.map((e) => box(e, z, 1.36, "mid", "none")).join("");
}

function substrate() {
  const out = [];
  out.push(card("chiplets package", S(k.slabOf(SUBST, 0, SUB, P, 3, 0.5), { tone: "mid", crease: "faint" }) + L(k.sideSeam(SUBST, 1.7, P, 3) + k.sideSeam(SUBST, 3.3, P, 3), { tone: "faint" })));
  // fan-out of the memory bus, from the bumps under the PHY to the substrate edge
  const fan = SUB_TR.map(({ die, edge }) => poly([[die, DIE.y - 3, SUB], [die, -86, SUB], [edge, -94, SUB], [edge, SUBST.y, SUB]])).join("");
  const fanB = CHB.map((x, i) => poly([[-82 + i * 6.4, DIE.y - 3, SUB], [-82 + i * 6.4, -86, SUB], [x, -94, SUB], [x, SUBST.y, SUB]])).join("");
  out.push(card("imc", L(fan, { tone: "lo" })) + L(fanB, { tone: "faint" }));
  // pads along the two near edges, pin-1 triangle, fiducials
  const pads = [];
  for (let x = SUBST.x + 4; x < SUBST.x + SUBST.w - 3; x += 3.2) pads.push(at([x, SUBST.y + SUBST.d - 2.2, SUB]));
  for (let y = SUBST.y + 4; y < SUBST.y + SUBST.d - 3; y += 3.2) pads.push(at([SUBST.x + SUBST.w - 2.2, y, SUB]));
  out.push(D(pads, { size: 0.55, tone: "mid" }));
  out.push(L(poly([[SUBST.x + 4, SUBST.y + SUBST.d - 6, SUB], [SUBST.x + 11, SUBST.y + SUBST.d - 6, SUB], [SUBST.x + 4, SUBST.y + SUBST.d - 13, SUB]], true), { tone: "mid" }));
  out.push(L(k.ring(SUBST.x + 8, SUBST.y + 8, 1.8, SUB, P, 16) + k.ring(SUBST.x + SUBST.w - 8, SUBST.y + 8, 1.8, SUB, P, 16), { tone: "lo" }));
  // die-side decoupling capacitors in the margins
  const caps = [];
  for (let n = 0; n < 9; n++) for (const y of [83, 89]) caps.push([-96 + n * 22 + (y === 89 ? 11 : 0), y, "x"]);
  for (let n = 0; n < 7; n++) for (const x of [106, 113]) caps.push([x, -62 + n * 22 + (x === 113 ? 11 : 0), "y"]);
  caps.sort((a, b) => depth(a[0], a[1]) - depth(b[0], b[1]));
  out.push(caps.map(([x, y, axis]) => cap(x, y, SUB, axis)).join(""));
  return out.join("");
}

// ---------- the memory module ----------
const CHIPS = [0, 1, 2, 3].map((i) => -96 + i * 22).concat([0, 1, 2, 3].map((i) => 14 + i * 22));
const CHIP_Z = [17, 35];
const TARGET_CHIP = 5; // the DRAM chip that holds the line
function dimm() {
  const out = [];
  out.push(S(k.slabOf(SOCK, 0, SOCK_H, P, 2, 0.4), { tone: "lo" }));
  out.push(L(k.planOutline({ x: SOCK.x + 3, y: SOCK.y + 3, w: SOCK.w - 6, d: SOCK.d - 6, r: 0.5 }, SOCK_H, P, 1), { tone: "faint" }));
  // contacts of the slot, seen along its front lip
  out.push(L(Array.from({ length: 65 }, (_, i) => poly([[SOCK.x + 5 + i * 3.2, SOCK.y + SOCK.d, SOCK_H - 1.2], [SOCK.x + 4 + i * 3.2, SOCK.y + SOCK.d, SOCK_H - 3.2]])).join(""), { tone: "faint" }));
  // the module
  out.push((S(k.slabOf(DIMM, DIMM_Z0, DIMM_Z1 - DIMM_Z0, P, 1, 0.3), { tone: "mid", crease: "lo" })));
  // gold fingers peeking out of the slot
  out.push(L(Array.from({ length: 58 }, (_, i) => poly([[DIMM.x + 6 + i * 3.3, FACE, SOCK_H + 0.2], [DIMM.x + 4 + i * 3.3, FACE, SOCK_H + 1.8]])).join(""), { tone: "lo" }));
  // termination resistor packs, DRAM chips, SPD chip, label
  const parts = [];
  CHIPS.forEach((x, n) => {
    parts.push({ key: depth(x, FACE), svg: box({ x: x + 2, y: FACE, w: 12, d: 0.6 }, 11, 3, "lo", "none") });
    const chip = box({ x, y: FACE, w: 16, d: 1.2, r: 0.2 }, CHIP_Z[0], CHIP_Z[1] - CHIP_Z[0], "hi", "lo");
    const mark = D([at([x + 2.2, FACE + 1.2, CHIP_Z[1] - 2.2])], { size: 0.5, tone: "lo" }) + L(poly([[x + 3.5, FACE + 1.2, 23], [x + 12.5, FACE + 1.2, 23]]) + poly([[x + 3.5, FACE + 1.2, 20.5], [x + 10, FACE + 1.2, 20.5]]), { tone: "lo", free: true });
    parts.push({ key: depth(x + 8, FACE + 1), svg: chip + mark });
  });
  // 0402 decoupling caps between the chips
  for (const x of [-77, -55, -33, 33, 55, 77]) for (const z of [20, 30]) parts.push({ key: depth(x, FACE), svg: box({ x: x - 1.6, y: FACE, w: 3.2, d: 0.7 }, z, 1.6, "lo", "none") });
  parts.push({ key: depth(0, FACE), svg: box({ x: -5, y: FACE, w: 10, d: 0.8 }, 39, 6, "mid", "none") });
  parts.sort((a, b) => a.key - b.key);
  out.push(...parts.map((p) => p.svg));
  const label = flatOnFace(-92, 39, -28, 49);
  out.push(`<path class="dmf-label" d="${label}"/>`);
  out.push(L(poly([[-88, FACE, 46.5], [-50, FACE, 46.5]]) + poly([[-88, FACE, 44], [-36, FACE, 44]]) + poly([[-88, FACE, 41.5], [-60, FACE, 41.5]]), { tone: "lo", free: true }));
  // the line being read: one row of the target chip, lit when the controller opens it
  const cx = CHIPS[TARGET_CHIP];
  out.push(`<path class="dmf-row" data-part="row" style="opacity:0" d="${poly([[cx + 1.5, FACE + 1.25, 26.2], [cx + 14.5, FACE + 1.25, 26.2], [cx + 14.5, FACE + 1.25, 27.8], [cx + 1.5, FACE + 1.25, 27.8]], true)}"/>`);
  // the two retention latches
  for (const x of [SOCK.x - 8, SOCK.x + SOCK.w]) {
    out.push(S(k.slabOf({ x, y: SOCK.y + 1, w: 8, d: SOCK.d - 2, r: 0.8 }, 0, 12, P, 2, 0.3), { tone: "mid" }));
    out.push(S(k.slabOf({ x: x + (x < 0 ? 4.5 : 0.5), y: SOCK.y + 2.5, w: 3, d: SOCK.d - 5, r: 0.5 }, 12, 5, P, 2), { tone: "mid" }));
  }
  return out.join("");
}
function flatOnFace(x0, z0, x1, z1) {
  return poly([[x0, FACE, z0], [x1, FACE, z0], [x1, FACE, z1], [x0, FACE, z1]], true);
}

// ---------- signal paths ----------
const zr = DT + STOP_H;
const ux = UX(ACTIVE.i);
const fe = [ux + 6.7, ROW.B.core[0] + 3.4, DT + CORE_H + SUB_H];
const l1i = [ux + 16.5, ROW.B.core[0] + 3.4, DT + CORE_H + SUB_H];
const l2c = [ux + 26.2, ROW.B.core[0] + 15, DT + L2_H];
const l2pf = [ux + 26.2, ROW.B.core[0] + 3.1, DT + L2_H + 0.4];
const laneB = (x) => [x, LANE_Y.B, zr];
const laneA = (x) => [x, LANE_Y.A, zr];
const slice = [UC(SLICE.i), (ROW.B.l3[0] + ROW.B.l3[1]) / 2, DT + L3_H];
const saC = [RING_X[1], SA.y + SA.d / 2, DT + 0.6];
const imcC = [IMC[0].x + 11, IMC[0].y + 8, DT + 1.1];
const TR = 9; // the trace the pulse rides
const phyC = [SUB_TR[TR].die, PHY_DDR.y + 3, DT + 0.75];
const chipC = [CHIPS[TARGET_CHIP] + 8, FACE + 1.2, 27];
const toDimm = [
  saC, [imcC[0], saC[1], DT + 1.1], imcC, phyC, [SUB_TR[TR].die, DIE.y, DT], [SUB_TR[TR].die, DIE.y - 3, SUB],
  [SUB_TR[TR].die, -86, SUB], [SUB_TR[TR].edge, -94, SUB], [SUB_TR[TR].edge, SUBST.y, SUB], ...BOARD_TR(TR).slice(1),
  [BOARD_TR(TR)[3][0], SOCK.y + SOCK.d, SOCK_H], [BOARD_TR(TR)[3][0], FACE, SOCK_H + 1], [chipC[0], FACE + 1.2, CHIP_Z[0] + 1], chipC,
];
const ringToSa = [laneB(UC(SLICE.i)), laneB(RING_X[1]), [RING_X[1], -9, zr], [RING_X[1], ROW.A.lane[0], DT + 0.3], saC];
const PATHS = {
  c04: [fe, l1i, [l1i[0], ROW.B.core[0] + 9, DT + CORE_H + SUB_H], [ux + 26.2, ROW.B.core[0] + 9, DT + L2_H], l2c, [ux + 26.2, ROW.B.l3[1], DT + L3_H], [ux + 26.2, LANE_Y.B, zr], laneB(UC(SLICE.i)), slice],
  c05: [slice, ...ringToSa, ...toDimm.slice(1)],
  c06: [...toDimm.slice().reverse(), ...ringToSa.slice().reverse(), slice, laneB(UC(SLICE.i)), [ux + 26.2, LANE_Y.B, zr], [ux + 26.2, ROW.B.l3[1], DT + L3_H], l2c, [ux + 26.2, ROW.B.core[0] + 9, DT + L2_H], [l1i[0], ROW.B.core[0] + 9, DT + CORE_H + SUB_H], l1i],
  c07: [
    laneB(UC(ACTIVE.i)), laneB(RING_X[1]), [RING_X[1], -9, zr], [GPU.x + 4, -9.2, DT + 1.1], [78, 6, DT + 1.1], [GPU.x + 4, -9.2, DT + 1.1], [RING_X[1], -9, zr],
    laneA(RING_X[1]), ...[3, 2, 1, 0].map((i) => laneA(UC(i))), laneA(RING_X[0]), [RING_X[0], -9, zr], laneB(RING_X[0]), [RING_X[0], IO.y, DT + 0.4],
    [-50, IO.y + 7.5, DT + 0.8], [-50, PHY_IO.y + 3.5, DT + 0.75],
  ],
};
// the prefetcher's requests for the next lines, after the line is in
const PF_PATH = [l2pf, [ux + 26.2, ROW.B.l3[1], DT + L3_H], [ux + 26.2, LANE_Y.B, zr], laneB(RING_X[1]), [RING_X[1], -9, zr], [RING_X[1], ROW.A.lane[0], DT + 0.3], saC, [imcC[0], saC[1], DT + 1.1], imcC].map((p) => at(p).map((v) => +v.toFixed(1)));
const STOPS = [...[0, 1, 2, 3].map((i) => laneB(UC(i))), [RING_X[1], -9, zr], ...[3, 2, 1, 0].map((i) => laneA(UC(i))), [RING_X[0], -9, zr]].map((p) => at(p).map((v) => +v.toFixed(1)));

// the miss mark on the L3 slice: a small ring with a cross, lying on the slice
const MISS = (() => {
  const [x, y, z] = slice;
  const ring = poly(k.circleRing(x, y, 3.2, 24).map(([a, b]) => [a, b, z + 0.05]), true);
  const cross = poly([[x - 1.6, y - 1.6, z], [x + 1.6, y + 1.6, z]]) + poly([[x - 1.6, y + 1.6, z], [x + 1.6, y - 1.6, z]]);
  return `<g data-part="miss" style="opacity:0"><path class="dmf-miss" d="${ring}${cross}"/></g>`;
})();

const READOUT = {
  c04: "L1i ✗ · L2 ✗ · L3 ✗ → RAM",
  c05: "DDR4 · ≈ 80–100 ns ≈ 400 cycles",
  c06: "64 o · L3 → L2 → L1i · +2 lignes",
  c07: "MESI · snoop sur l'anneau",
};

J.write({
  file: "die",
  fig: "Fig 2",
  title: "La puce vue de dessus",
  label:
    "La puce nue d'un processeur de bureau, posée sur un morceau de son substrat, et une barrette de RAM DDR4 dans son slot derrière elle. Sur le silicium : huit cœurs en deux rangées, chacun avec son L2, une tranche de cache L3 devant chaque cœur, l'anneau d'interconnexion entre les rangées, le contrôleur mémoire et l'interface DDR sur le bord arrière, le GPU intégré et ses 32 unités d'exécution, l'agent système et la gestion d'énergie, le bloc d'entrées-sorties et ses voies PCI Express sur le bord avant. Un faisceau de pistes relie l'interface mémoire à la barrette. Chaque étape allume les blocs qui travaillent et fait courir la requête entre eux.",
  caption:
    "Une puce monolithique de bureau, aux proportions d'un Core de 11e génération : 8 cœurs, 512 Ko de L2 chacun, 16 Mo de L3 en 8 tranches sur un anneau, GPU de 32 unités, 20 voies PCIe 4.0, deux canaux DDR4. L'adresse de la ligne choisit la tranche de L3, pas forcément celle du cœur. D'autres processeurs (Ryzen, Core Ultra) répartissent ces blocs sur plusieurs chiplets dans le même boîtier.",
  body: [board(), dimm(), substrate(), dieBody(), floorplan(), MISS, `<g data-part="pf" style="opacity:0"><circle class="hwf-glow" r="5"/><circle class="hwf-dot" r="1.4"/></g><g data-part="pf2" style="opacity:0"><circle class="hwf-glow" r="5"/><circle class="hwf-dot" r="1.4"/></g>`, `<g data-part="snoop">${STOPS.map(([x, y]) => `<circle class="dmf-snoop" cx="${x}" cy="${y}" r="3.2" style="opacity:0"/>`).join("")}</g>`],
  paths: PATHS,
  readouts: READOUT,
  holds: { c04: 1.4, c05: 1.4, c06: 2.6, c07: 2.2 },
  anchors: {
    core: [ux + 10, ROW.B.core[0] + 17, DT + CORE_H + SUB_H],
    l2: [ux + 26.2, ROW.B.core[0] + 22, DT + L2_H],
    prefetcher: l2pf,
    l3: slice,
    interconnect: laneB(UC(2)),
    imc: imcC,
    coherence: laneA(UC(1)),
    igpu: [82, 30, DT + 1.1],
    io: [-60, PHY_IO.y + 3.5, DT + 0.75],
    chiplets: [-20, 86, SUB],
    die: [DIE.x + DIE.w - 1.4, -20, DT],
    "power-management": [PMU.x + PMU.w / 2, PMU.y + PMU.d / 2, DT + 1.8],
    l1: l1i,
  },
  en: {
    title: "The chip from above",
    readouts: { c04: "L1i ✗ · L2 ✗ · L3 ✗ → RAM", c05: "DDR4 · ≈ 80–100 ns ≈ 400 cycles", c06: "64 B · L3 → L2 → L1i · +2 lines", c07: "MESI · snoops on the ring" },
    label:
      "The bare die of a desktop processor, on a sliver of its package substrate, with a DDR4 memory module in its slot behind it. On the silicon: eight cores in two rows, each with its L2, an L3 cache slice in front of each core, the ring interconnect between the rows, the memory controller and DDR interface along the back edge, the integrated GPU with its 32 execution units, the system agent and power management, the I/O block with its PCI Express lanes along the front edge. A bundle of traces links the memory interface to the module. Each step lights the blocks at work and runs the request between them.",
    caption:
      "A monolithic desktop die, proportioned after an 11th-gen Core: 8 cores, 512 KB of L2 each, 16 MB of L3 in 8 slices on a ring, a 32-unit GPU, 20 PCIe 4.0 lanes, two DDR4 channels. The line's address picks the L3 slice, not necessarily the core's own. Other processors (Ryzen, Core Ultra) spread these blocks over several chiplets in one package.",
  },
  extraLive: `
const PF = ${JSON.stringify(PF_PATH)};
const miss = svg.querySelector('[data-part="miss"]');
const row = svg.querySelector('[data-part="row"]');
const pfs = [svg.querySelector('[data-part="pf"]'), svg.querySelector('[data-part="pf2"]')];
const snoops = [...svg.querySelectorAll('.dmf-snoop')];
const acc = [0]; for (let i = 1; i < PF.length; i++) acc.push(acc[i - 1] + Math.hypot(PF[i][0] - PF[i - 1][0], PF[i][1] - PF[i - 1][1]));
const along = (s) => { s = Math.max(0, Math.min(acc[acc.length - 1], s)); let i = 1; while (i < acc.length - 1 && acc[i] < s) i++; const t = (s - acc[i - 1]) / ((acc[i] - acc[i - 1]) || 1); return [PF[i - 1][0] + (PF[i][0] - PF[i - 1][0]) * t, PF[i - 1][1] + (PF[i][1] - PF[i - 1][1]) * t]; };
let clock = 0;
function phaseShow() {}
function phaseFrame({ index, dt, calm, after }) {
  clock += dt || 0;
  const done = calm || after >= 0;
  miss.style.opacity = index === 0 && done ? (calm ? "1" : (0.55 + 0.45 * Math.cos(clock * 7)).toFixed(2)) : "0";
  row.style.opacity = index === 1 && done ? (calm ? "1" : (0.6 + 0.4 * Math.cos(clock * 9)).toFixed(2)) : "0";
  pfs.forEach((el, n) => {
    if (index !== 2 || !done || calm) { el.style.opacity = index === 2 && calm && n === 0 ? "1" : "0"; if (calm && index === 2) { const p = along(acc[acc.length - 1] * 0.5); el.setAttribute("transform", "translate(" + p[0] + " " + p[1] + ")"); } return; }
    const t = after * 0.55 - n * 0.32;
    const s = t < 0 ? -1 : (t % 1.2) / 1;
    if (s < 0 || s > 1) { el.style.opacity = "0"; return; }
    const p = along(acc[acc.length - 1] * s);
    el.setAttribute("transform", "translate(" + p[0].toFixed(1) + " " + p[1].toFixed(1) + ")");
    el.style.opacity = Math.min(1, s * 8, (1 - s) * 8).toFixed(2);
  });
  snoops.forEach((el, n) => {
    if (index !== 3) { el.style.opacity = "0"; return; }
    if (calm) { el.style.opacity = "0.5"; return; }
    const ph = ((clock * 1.6 - n / snoops.length) % 1 + 1) % 1;
    el.style.opacity = (Math.max(0, 1 - ph * 4) * 0.9).toFixed(2);
  });
}
`,
  extraCss: `<style>
.dmf-label{fill:var(--anatomy-shade-2)}
.dmf-row{fill:var(--anatomy-lit)}
.dmf-miss{fill:none;stroke:var(--anatomy-lit);stroke-width:.9px;stroke-linecap:round}
.dmf-snoop{fill:none;stroke:var(--anatomy-lit);stroke-width:.8px}
</style>`,
});
