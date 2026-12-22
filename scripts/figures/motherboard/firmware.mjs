// Phase « Le premier code » (m10–m14) of the motherboard page journey,
// drawn with the anatomy skill, framed by ../journey.mjs.
// The object: the working half of a desktop motherboard, seen from the side of its rear ports.
// At the back, four memory slots with two DDR5 modules; in the middle, the processor in its socket, its lid
// cut at one corner to show the cache used as memory; on the right, the chipset with its heatsink lifted,
// and the firmware flash with its package opened on the regions it stores (management engine, UEFI, and the
// last 16 bytes: the reset vector). At the front: M.2 SSD, coin cell, buzzer, two-digit code display, LEDs.
// 1 world unit = 1 mm, distances between parts tightened; the flash is drawn at about twice its size.
import { journey } from "../journey.mjs";

// ---------- world ----------
const BOARD = { x: 0, y: 0, w: 212, d: 204, r: 4 };
const PB = 2; // top of the PCB
const DIMM_X = [150, 159.5, 169, 178.5]; // slot axes; modules in the 2nd and 4th, as manuals ask
const DIMM_Y = 5, DIMM_D = 138;
const MOD_TOP = PB + 34;
const CPU = [92, 60];
const PLATE = { x: 65, y: 26, w: 54, d: 68 };
const OPEN = { x: 75.5, y: 38.5, w: 33, d: 43 };
const SUB_Z = PB + 3.4;
const LID = { x: 77.5, y: 41.5, w: 29, d: 37 };
const LID_TOP = SUB_Z + 4;
const CUT = [97, 52]; // the lid is cut away for x < CUT[0], y > CUT[1]
const DIE = { x: 84, y: 52, w: 13, d: 22 };
const DIE_TOP = SUB_Z + 1.2;
const PCH = { x: 132, y: 150, w: 31, d: 29, r: 1 };
const PDIE = { x: 138, y: 155.5, w: 19, d: 18 };
const PD_Z = PB + 2.2, PD_TOP = PD_Z + 1;
const FL = { x: 177, y: 167, w: 19, d: 30, r: 0.8 };
const FL_Z = PB + 1, FL_TOP = FL_Z + 4.6;
const WIN = { x: 180, y: 170, w: 13, d: 24 };
const FD_Z = FL_Z + 2.6; // floor of the opened package: the flash die
const M2 = { x: 32, y: 138, w: 80, d: 22 };
const SINK_Z = 47, OFF = [19, 9];
const SINK = { x: PCH.x - 7 + OFF[0], y: PCH.y - 6 + OFF[1], w: 45, d: 41, r: 2 };
const DISP = { x: 82, y: 183, w: 26, d: 16, r: 0.8 };
const DISP_TOP = PB + 6;

const J = await journey({
  page: "motherboard",
  phase: "firmware",
  fit: [
    [-6, 8, 0], [0, 0, 0], [BOARD.w, 0, 0], [BOARD.w, BOARD.d, 0], [0, BOARD.d, -1], [DIMM_X[3], DIMM_Y, MOD_TOP], [SINK.x + SINK.w, SINK.y, SINK_Z + 8],
  ],
  azimuth: 133,
  elevation: 38,
  width: 760,
  height: 510,
  pad: 10,
});
const { k, P, at, S, L, D, poly, card } = J;
const slab = (plan, z, h, tone = "mid", bevel = 0.3, crease = "lo", steps = 2) => S(k.slabOf({ r: 0.3, ...plan }, z, h, P, steps, bevel), { tone, crease });
const cyl = (x, y, r, z, h, tone = "mid", crease = "lo") => S(k.cylinder(x, y, r, z, h, P, 28, 0.2), { tone, crease });
const shade = (d, n) => `<path class="iso-shade${n ? "" : " fw-hole"}" data-shade="${n}" d="${d}"/>`;
const top = (plan, z) => k.planOutline({ r: 0, ...plan }, z, P, 2);
const path = (pts, z = PB) => poly(pts.map(([x, y]) => [x, y, z]));
const wrap = (cls, svg) => `<g class="${cls}">${svg}</g>`;
const range = (n, f) => Array.from({ length: n }, (_, i) => f(i));
// shapes in the planes x = const (facing the rear ports) and y = const (facing the front edge)
const faceX = (x, y0, y1, z0, z1, r = 0.4) => k.pathOf(k.roundedPlan({ x: y0, y: z0, w: y1 - y0, d: z1 - z0, r }, 4).map(([u, z]) => at([x, u, z])), true);
const faceY = (y, x0, x1, z0, z1, r = 0.4) => k.pathOf(k.roundedPlan({ x: x0, y: z0, w: x1 - x0, d: z1 - z0, r }, 4).map(([u, z]) => at([u, y, z])), true);
const discX = (x, y, z, r) => k.pathOf(range(24, (i) => at([x, y + r * Math.cos((i * Math.PI) / 12), z + r * Math.sin((i * Math.PI) / 12)])), true);

// ---------- painter's order: exact for boxes that do not intersect ----------
const items = [];
const add = (plan, z0, z1, svg) => items.push({ b: [plan.x, plan.y, plan.x + plan.w, plan.y + plan.d, z0, z1], svg });
function ordered() {
  const e = 1e-6, n = items.length;
  // the viewer is on the side of small x and large y
  const hides = (a, b) => !(a[0] >= b[2] - e || a[3] <= b[1] + e || a[5] <= b[4] + e); // a may hide b
  const after = items.map(() => []), wait = items.map(() => 0);
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
    if (i === j) continue;
    if (hides(items[i].b, items[j].b)) {
      if (hides(items[j].b, items[i].b)) { if (i < j) console.warn("intersecting boxes", items[i].b, items[j].b); continue; }
      after[j].push(i); wait[i]++;
    }
  }
  const depth = ({ b }) => k.depthOf([(b[0] + b[2]) / 2, (b[1] + b[3]) / 2, 0], P);
  const out = [], ready = items.map((_, i) => i).filter((i) => !wait[i]);
  while (ready.length) {
    ready.sort((a, b) => depth(items[a]) - depth(items[b]));
    const i = ready.shift();
    out.push(items[i].svg);
    for (const j of after[i]) if (!--wait[j]) ready.push(j);
  }
  if (out.length !== n) throw new Error("painter's cycle");
  return out.join("");
}

// ---------- circuit board and traces ----------
// the link to the chipset: 8 differential pairs, processor → 45° → chipset
const dmi = (i, o = 0) => { const x = 106 + i * 1.9 + o; return [[x, PLATE.y + PLATE.d], [x, 121], [x + 27, 148], [x + 27, PCH.y]]; };
// the bundle toward the rear ports, under the M.2 slot and along the edge
const rear = (i) => [[PCH.x, 173.5 - i * 1.5], [15 + i * 1.5 - 9, 173.5 - i * 1.5], [15 + i * 1.5 - 9, 128]];
const SX = PCH.x + PCH.w;
const spi = (i) => [[SX, 160 + i * 2.2], [167.5 - i * 0.7, 160 + i * 2.2], [175.4 - i * 0.7 - 0.4, FL.y + 6.3 + i * 3.45], [FL.x - 2, FL.y + 6.3 + i * 3.45]];
const WIRES = range(4, (g) => range(6, (i) => ({ y: 31 + g * 15.6 + i * 1.9, g, i }))).flat();
const mem = ({ y, i }) => {
  // each wire carries a different number of folds, so that all end up the same length
  const x0 = PLATE.x + PLATE.w, folds = 1 + ((i * 2 + 1) % 4), pts = [[x0, y], [124, y]];
  for (let f = 0; f < folds; f++) pts.push([125 + f * 2.6, y], [125 + f * 2.6, y - 1.1], [126.3 + f * 2.6, y - 1.1], [126.3 + f * 2.6, y]);
  pts.push([DIMM_X[0] - 3.6, y]);
  return pts;
};
function pcb() {
  const out = [`<path class="iso-halo" d="${k.haloOf(BOARD, 0, PB, P)}"/>`, slab(BOARD, 0, PB, "hi", 0.4, "mid", 6)];
  out.push(`<path class="fw-pcb" d="${k.planOutline(k.insetPlan(BOARD, 0.5), PB, P, 6)}"/>`);
  out.push(L(k.sideSeam(BOARD, 0.7, P, 6) + k.sideSeam(BOARD, 1.3, P, 6), { tone: "faint" }));
  // copper pour outlines, printed frames
  out.push(L(top({ x: 124, y: 26, w: 21, d: 68 }, PB) + top({ x: 128, y: 146, w: 39, d: 37 }, PB) + top({ x: 28, y: 135.5, w: 92, d: 27 }, PB) + top({ x: 171, y: 164.5, w: 31, d: 35.5 }, PB), { tone: "faint" }));
  // plated mounting holes
  const holes = [[7, 197], [205, 197], [205, 7], [7, 5]];
  out.push(holes.map(([x, y]) => shade(k.ring(x, y, 1.9, PB, P, 20), 0)).join(""), L(holes.map(([x, y]) => k.ring(x, y, 3.6, PB, P, 26) + k.ring(x, y, 1.9, PB, P, 20)).join(""), { tone: "mid" }));
  // cooler holes around the socket
  const cool = [[60, 21], [125, 21], [60, 99], [125, 99]];
  out.push(cool.map(([x, y]) => shade(k.ring(x, y, 2, PB, P, 20), 0)).join(""), L(cool.map(([x, y]) => k.ring(x, y, 2, PB, P, 20) + k.ring(x, y, 3, PB, P, 20)).join(""), { tone: "lo" }));
  // heatsink holes of the chipset
  const pins = [[129.5, 184], [165.8, 146]];
  out.push(L(pins.map(([x, y]) => k.ring(x, y, 1.6, PB, P, 18)).join(""), { tone: "mid" }));
  // memory wires, with their length-matching folds
  out.push(card("memory-training", wrap("fw-dmi", L(WIRES.map((w) => path(mem(w))).join(""), { tone: "mid" }))));
  out.push(card("dmi-link", wrap("fw-dmi", L(range(8, (i) => path(dmi(i)) + path(dmi(i, 0.7))).join(""), { tone: "mid" }))));
  out.push(card("rear-io", L(range(4, (i) => path(rear(i))).join(""), { tone: "mid" })));
  out.push(card("spi-flash", L(range(6, (i) => path(spi(i))).join(""), { tone: "hi" })));
  out.push(card("m2-slot", L(range(5, (i) => path([[PCH.x, 152 + i * 1.8], [127, 152 + i * 1.8], [123, 148 + i * 1.8], [118, 148 + i * 1.8]])).join(""), { tone: "mid" })));
  out.push(card("post", L(range(4, (i) => path([[138 + i * 1.6, PCH.y + PCH.d], [138 + i * 1.6, 186 + i * 1.6], [DISP.x + DISP.w, 186 + i * 1.6]])).join(""), { tone: "lo" })));
  // vias where bundles change layer
  out.push(D([...range(8, (i) => at([106.3 + i * 1.9, 98, PB])), ...range(24, (i) => at([64 + i * 2.2, 103, PB])), ...range(24, (i) => at([64 + i * 2.2, 105.4, PB])), ...range(20, (i) => at([24 + i * 4.4, 131, PB])), ...range(9, (i) => at([168.4, 184 + i * 1.7, PB]))], { size: 0.45, tone: "mid" }));
  return out.join("");
}

// ---------- processor and socket ----------
function socket() {
  const out = [slab({ x: PLATE.x + 1, y: PLATE.y + 1, w: PLATE.w - 2, d: PLATE.d - 2, r: 1 }, PB, 2.6, "mid", 0.2)];
  const z = PB + 2.6, h = 1.8;
  const right = OPEN.x + OPEN.w, front = OPEN.y + OPEN.d;
  const bar = (x0, y0, x1, y1) => wrap("fw-plate", slab({ x: x0, y: y0, w: x1 - x0, d: y1 - y0, r: 0 }, z, h, "hi", 0.2, "mid", 1));
  out.push(bar(PLATE.x, PLATE.y, PLATE.x + PLATE.w, OPEN.y), bar(right, OPEN.y, PLATE.x + PLATE.w, front));
  out.push(slab({ ...OPEN, r: 0 }, z, SUB_Z - z, "lo", 0, "none", 1));
  // land-side capacitors around the die, then the lid (cut at the near corner) and the bare die
  const [cx, cy] = CUT, { x, y, w, d } = LID;
  const lid = [[x, y], [x + w, y], [x + w, y + d], [cx, y + d], [cx, cy], [x, cy]];
  out.push(wrap("fw-steel", S(k.extrude(lid, SUB_Z, LID_TOP - SUB_Z, P, { convex: false }), { tone: "hi", crease: "mid" })));
  out.push(L(k.onTop([[x + 1.8, y + 1.8], [x + w - 1.8, y + 1.8], [x + w - 1.8, y + d - 1.8], [cx + 1.8, y + d - 1.8], [cx + 1.8, cy - 1.8], [x + 1.8, cy - 1.8]], LID_TOP, P, true), { tone: "lo" }));
  out.push(L(range(3, (i) => k.lineOnTop([x + 5, y + 4 + i * 1.7], [x + [19, 23, 14][i], y + 4 + i * 1.7], LID_TOP, P)).join(""), { tone: "lo", free: true }));
  const main = card("socket", out.join(""));
  // the die: two columns of cores, the shared cache between them
  const die = [];
  die.push(card("socket", slab({ ...DIE, r: 0 }, SUB_Z, DIE_TOP - SUB_Z, "hi", 0, "mid", 1)));
  const cores = [];
  for (let r = 0; r < 4; r++) for (const cxx of [DIE.x + 0.7, DIE.x + 8.6]) cores.push(top({ x: cxx, y: DIE.y + 1 + r * 5.2, w: 3.7, d: 4.5 }, DIE_TOP));
  die.push(card("socket", shade(cores.join(""), 1) + L(cores.join(""), { tone: "mid" })));
  const cache = { x: DIE.x + 5, y: DIE.y + 1, w: 3, d: 20 };
  die.push(card("uefi", wrap("fw-key", slab({ ...cache, r: 0 }, DIE_TOP, 0.35, "hi", 0, "none", 1)) + L(range(7, (i) => k.lineOnTop([cache.x, cache.y + 2.5 + i * 2.5], [cache.x + cache.w, cache.y + 2.5 + i * 2.5], DIE_TOP + 0.35, P)).join(""), { tone: "lo" })));
  die.push(card("socket", range(5, (i) => slab({ x: 79, y: 54 + i * 4.4, w: 1.3, d: 2.4, r: 0 }, SUB_Z, 0.7, "hi", 0, "none", 1)).reverse().join("")));
  // near bars of the load plate, screws, lever
  const f = [bar(PLATE.x, OPEN.y, OPEN.x, front), bar(PLATE.x, front, PLATE.x + PLATE.w, PLATE.y + PLATE.d)];
  for (const [sx, sy] of [[115, 30], [69, 30], [115, 90], [69, 90]]) f.push(cyl(sx, sy, 2, z + h, 1, "hi") + L(k.lineOnTop([sx - 1.1, sy - 1.1], [sx + 1.1, sy + 1.1], z + h + 1, P), { tone: "mid" }));
  f.push(L(k.lineOnTop([70, 41], [70, 80], z + h, P) + k.lineOnTop([74, 86], [110, 86], z + h, P), { tone: "lo", free: true }));
  const lever = slab({ x: 61.6, y: 28, w: 1.5, d: 66, r: 0.5 }, PB + 1.6, 1.5, "hi", 0.2) + slab({ x: 57.6, y: 92.5, w: 5.5, d: 1.5, r: 0.5 }, PB + 1.6, 1.5, "hi", 0.2) + slab({ x: 60.6, y: 58, w: 4.4, d: 5, r: 0.4 }, PB, 4.4, "mid", 0.2);
  return main + die.join("") + card("socket", f.join("") + lever);
}

// ---------- memory ----------
function dimms() {
  DIMM_X.forEach((x, n) => {
    const out = [];
    const slot = { x: x - 3.3, y: DIMM_Y + 4, w: 6.6, d: DIMM_D - 8, r: 0.4 };
    const latch = (y) => slab({ x: x - 2.4, y, w: 4.8, d: 4.4, r: 0.8 }, PB, 11, "hi", 0.3);
    out.push(latch(DIMM_Y - 0.4));
    if (n % 2 === 0) {
      // an empty slot: its groove, the key and the rows of contacts
      out.push(slab(slot, PB, 6, "hi", 0.3, "mid"));
      const g = { x: x - 0.9, y: slot.y + 2, w: 1.8, d: slot.d - 4 };
      out.push(shade(top(g, PB + 6), 0), L(top(g, PB + 6), { tone: "mid" }));
      out.push(D([...range(62, (i) => at([x - 1.9, slot.y + 3 + i * 2, PB + 6])), ...range(62, (i) => at([x + 1.9, slot.y + 3 + i * 2, PB + 6]))], { size: 0.32, tone: "hi" }));
      out.push(slab({ x: x - 0.9, y: slot.y + 66, w: 1.8, d: 2.6, r: 0 }, PB + 5.4, 0.6, "mid", 0, "none", 1));
    } else {
      out.push(slab(slot, PB, 6, "hi", 0.3, "mid"));
      const m = { x: x - 0.7, y: DIMM_Y + 3, w: 1.4, d: DIMM_D - 6, r: 0 };
      const mz = PB + 6;
      out.push(slab(m, mz, MOD_TOP - mz, "hi", 0, "mid", 1));
      const fx = m.x;
      // memory chips on the visible face, power chip and identity chip in the middle, small parts below
      const chip = (y, d, z0, z1, t = 1, tone = "hi") => slab({ x: fx - t, y, w: t, d, r: 0 }, z0, z1 - z0, tone, 0, "mid", 1);
      const chips = [...range(4, (i) => m.y + 5 + i * 13.6), ...range(4, (i) => m.y + 74.5 + i * 13.6)];
      for (const y of chips) out.push(chip(y, 10.4, mz + 9, mz + 23, 1.1) + D([at([fx - 1.1, y + 1.4, mz + 21.6])], { size: 0.5, tone: "hi" }));
      out.push(chip(m.y + 61.5, 6, mz + 15, mz + 21, 0.9), chip(m.y + 63, 3.4, mz + 8.4, mz + 11.6, 0.8), chip(m.y + 69, 3, mz + 14, mz + 20, 1.6, "mid"));
      out.push(D([...range(56, (i) => at([fx, m.y + 5 + i * 2.2, mz + 4.6]))], { size: 0.42, tone: "mid" }));
      out.push(L(poly([[fx, m.y, mz + 2.4], [fx, m.y + m.d, mz + 2.4]]), { tone: "lo" }));
      // the label
      out.push(L(faceX(fx, m.y + 8, m.y + 46, mz + 24.4, mz + 27, 0.3), { tone: "lo" }));
    }
    out.push(latch(DIMM_Y + DIMM_D - 4));
    add({ x: x - 3.4, y: DIMM_Y - 1, w: 6.8, d: DIMM_D + 2 }, PB, MOD_TOP, card("dimm-slots", out.join("")));
  });
}

// ---------- chipset ----------
function chipset() {
  const a = [slab(PCH, PB, 1.2, "hi", 0.3, "mid")];
  const zt = PB + 1.2;
  // balls seen along the near edges, small capacitors on the package
  a.push(D([...range(16, (i) => at([PCH.x, PCH.y + 1.6 + i * 1.75, PB + 0.1])), ...range(17, (i) => at([PCH.x + 1.6 + i * 1.75, PCH.y + PCH.d, PB + 0.1]))], { size: 0.4, tone: "hi" }));
  a.push(range(6, (i) => slab({ x: 139 + i * 3, y: 151.8, w: 1.6, d: 1, r: 0 }, zt, 0.7, "hi", 0, "none", 1)).join(""));
  a.push(slab({ ...PDIE, r: 0 }, zt, PD_TOP - zt, "hi", 0, "mid", 1));
  // controllers on the die: USB, SATA, PCI Express, network; and the management engine, a block of its own
  const { x, y } = PDIE;
  const blocks = [{ x: x + 0.8, y: y + 0.8, w: 17.4, d: 3 }, { x: x + 0.8, y: y + 4.5, w: 4, d: 12.7 }, { x: x + 5.6, y: y + 4.5, w: 5, d: 5 }, { x: x + 11.4, y: y + 4.5, w: 6.8, d: 5 }];
  const lanes = range(8, (i) => k.lineOnTop([x + 2.8 + i * 2, y + 0.8], [x + 2.8 + i * 2, y + 3.8], PD_TOP, P)).join("") + range(5, (i) => k.lineOnTop([x + 0.8, y + 6.6 + i * 2.1], [x + 4.8, y + 6.6 + i * 2.1], PD_TOP, P)).join("");
  a.push(shade(blocks.map((b) => top(b, PD_TOP)).join(""), 2), L(blocks.map((b) => top(b, PD_TOP)).join("") + lanes, { tone: "mid" }));
  a.push(range(3, (i) => slab({ x: 139 + i * 5, y: 175.6, w: 1.6, d: 1, r: 0 }, zt, 0.7, "hi", 0, "none", 1)).join(""));
  a.push(L(k.onTop([[PCH.x + 1, PCH.y + PCH.d - 1], [PCH.x + 3.4, PCH.y + PCH.d - 1], [PCH.x + 1, PCH.y + PCH.d - 3.4]], zt, P, true), { tone: "mid" }));
  const me = { x: x + 5.8, y: y + 10.4, w: 12.4, d: 6.8 };
  const b = [wrap("fw-key", slab({ ...me, r: 0 }, PD_TOP, 0.8, "hi", 0, "mid", 1))];
  const zm = PD_TOP + 0.8;
  b.push(L(top({ x: me.x + 1, y: me.y + 1.2, w: 4.4, d: 4.4 }, zm) + top({ x: me.x + 2.2, y: me.y + 2.4, w: 2, d: 2 }, zm) + top({ x: me.x + 6.4, y: me.y + 1.2, w: 5, d: 4.4 }, zm) + range(3, (i) => k.lineOnTop([me.x + 7.65 + i * 1.25, me.y + 1.2], [me.x + 7.65 + i * 1.25, me.y + 5.6], zm, P)).join(""), { tone: "mid" }));
  add(PCH, PB, zm, card("chipset", a.join("")) + card("management-engine", b.join("")));
}
function heatsink() {
  const { x, y, w, d } = SINK, out = [];
  const zb = SINK_Z;
  // two spring pins below, the thermal pad, the base, then the fins one by one from the back
  const pin = (px, py) => cyl(px, py, 0.9, zb - 9, 9, "hi", "none") + range(4, (i) => cyl(px, py, 1.7, zb - 6.8 + i * 1.7, 0.6, "mid", "none")).join("");
  out.push(pin(x + w - 5, y + 4));
  out.push(slab({ x: PDIE.x + OFF[0] - 1, y: PDIE.y + OFF[1] - 1, w: 21, d: 20, r: 0.3 }, zb - 1, 1, "hi", 0));
  out.push(wrap("fw-steel", slab(SINK, zb, 2.6, "hi", 0.3, "mid", 4)));
  const n = 9, pitch = (w - 1.8) / (n - 1);
  for (let i = n - 1; i >= 0; i--) out.push(wrap("fw-steel", slab({ x: x + i * pitch, y: y + (i > n - 3 ? 8 : 0.6), w: 1.8, d: d - 1.2 - (i > n - 3 ? 7.4 : 0) - (i < 2 ? 7.4 : 0), r: 0 }, zb + 2.6, 5.6, "hi", 0, "mid", 1)));
  out.push(cyl(x + w - 5, y + 4, 2.2, zb + 2.6, 1.2, "hi"), pinHead(x + 5, y + d - 4, zb + 2.6));
  out.push("");
  return card("chipset", out.join(""));
}
const pinHead = (x, y, z) => cyl(x, y, 2.2, z, 1.2, "hi") + L(k.lineOnTop([x - 1.3, y], [x + 1.3, y], z + 1.2, P), { tone: "mid" });

// ---------- firmware flash, package opened ----------
const R = { me: { x: WIN.x + 1, y: WIN.y + 1, w: 11, d: 6.4 }, uefi: { x: WIN.x + 1, y: WIN.y + 8.2, w: 11, d: 11.6 }, vec: { x: WIN.x + 1, y: WIN.y + 20.6, w: 11, d: 2.4 } };
function flash() {
  const out = [];
  const lead = (x0, dir, y) => slab({ x: dir < 0 ? x0 - 2.4 : x0, y, w: 2.4, d: 1.7, r: 0 }, PB, 0.6, "hi", 0, "none", 1) + slab({ x: dir < 0 ? x0 - 0.9 : x0, y, w: 0.9, d: 1.7, r: 0 }, PB + 0.6, 2, "hi", 0, "none", 1);
  out.push(range(8, (i) => lead(FL.x + FL.w, 1, FL.y + 2 + i * 3.45)).join(""));
  out.push(slab(FL, FL_Z, FL_TOP - FL_Z, "hi", 0.4, "mid"));
  out.push(shade(top(WIN, FL_TOP), 0));
  // the floor of the opening, clipped by its rim, then the two far walls
  const clip = `<clipPath id="fw-win"><path d="${top(WIN, FL_TOP)}"/></clipPath>`;
  const { x, y, w, d } = WIN;
  const inside = shade(top(WIN, FD_Z), 1) + shade(poly([[x + w, y, FD_Z], [x + w, y + d, FD_Z], [x + w, y + d, FL_TOP], [x + w, y, FL_TOP]], true), 3) + shade(poly([[x, y, FD_Z], [x + w, y, FD_Z], [x + w, y, FL_TOP], [x, y, FL_TOP]], true), 2);
  out.push(clip, `<g clip-path="url(#fw-win)">${inside}${L(poly([[x, y, FD_Z], [x + w, y, FD_Z], [x + w, y + d, FD_Z]]) + poly([[x + w, y, FD_Z], [x + w, y, FL_TOP]]), { tone: "lo" })}</g>`);
  const body = card("spi-flash", out.join(""));
  // regions of the memory, in order of address: descriptor and engine, UEFI volumes, last bytes
  const region = (p, inner) => wrap("fw-key", slab({ ...p, r: 0 }, FD_Z, 1.2, "hi", 0, "mid", 1)) + L(inner, { tone: "mid" });
  const zt = FD_Z + 1.2;
  const rows = (p, n) => range(n - 1, (i) => k.lineOnTop([p.x, p.y + ((i + 1) * p.d) / n], [p.x + p.w, p.y + ((i + 1) * p.d) / n], zt, P)).join("");
  const parts = card("management-engine", region(R.me, rows(R.me, 3) + k.lineOnTop([R.me.x + 5.5, R.me.y], [R.me.x + 5.5, R.me.y + R.me.d], zt, P)))
    + card("uefi", region(R.uefi, rows(R.uefi, 6) + range(3, (i) => k.lineOnTop([R.uefi.x + 2.75 * (i + 1), R.uefi.y], [R.uefi.x + 2.75 * (i + 1), R.uefi.y + R.uefi.d], zt, P)).join("")))
    + card("reset-vector", wrap("fw-vec", slab({ ...R.vec, r: 0 }, FD_Z, 1.6, "hi", 0, "mid", 1)) + L(range(7, (i) => k.lineOnTop([R.vec.x + 1.375 * (i + 1), R.vec.y], [R.vec.x + 1.375 * (i + 1), R.vec.y + R.vec.d], FD_Z + 1.6, P)).join(""), { tone: "lo" }));
  const front = card("spi-flash", range(8, (i) => lead(FL.x, -1, FL.y + 2 + i * 3.45)).join("") + L(k.ring(FL.x + 1.5, FL.y + 1.6, 0.8, FL_TOP, P, 14), { tone: "hi" }));
  add({ x: FL.x - 2.5, y: FL.y, w: FL.w + 5, d: FL.d }, PB, FL_TOP, body + parts + front);
}

// ---------- M.2 slot and its SSD ----------
function m2() {
  const out = [], z = PB + 3.2;
  const conn = { x: M2.x + M2.w - 1, y: M2.y, w: 7.4, d: M2.d, r: 0.5 };
  out.push(slab({ x: conn.x + 4, y: conn.y, w: 3.4, d: conn.d, r: 0.3 }, PB, 5.4, "hi", 0.2, "mid"));
  // standoffs of the longer and shorter formats
  out.push(cyl(M2.x + 20, 149, 2.2, PB, 1, "mid"));
  out.push(slab({ ...M2, r: 0.4 }, z, 0.9, "hi", 0, "mid"));
  const zt = z + 0.9;
  out.push(slab({ x: M2.x + 60, y: M2.y + 4, w: 11, d: 12, r: 0.3 }, zt, 1.3, "hi", 0.2, "mid"));
  out.push(slab({ x: M2.x + 48.5, y: M2.y + 5, w: 8, d: 11, r: 0.3 }, zt, 1.1, "hi", 0.2, "mid"));
  out.push(slab({ x: M2.x + 27, y: M2.y + 3, w: 18, d: 14, r: 0.3 }, zt, 1.5, "hi", 0.2, "mid"), slab({ x: M2.x + 6, y: M2.y + 3, w: 18, d: 14, r: 0.3 }, zt, 1.5, "hi", 0.2, "mid"));
  out.push(D([[70, 5], [55.4, 6.2], [44, 4.2], [23, 4.2]].map(([a, b]) => at([M2.x + a, M2.y + b, zt + 1.4])), { size: 0.5, tone: "hi" }));
  out.push(range(5, (i) => slab({ x: M2.x + 48 + i * 4.4, y: M2.y + 18.6, w: 2.2, d: 1.2, r: 0 }, zt, 0.7, "hi", 0, "none", 1)).reverse().join(""));
  out.push(D(range(26, (i) => at([M2.x + M2.w - 1.6, M2.y + 2 + i * 0.7, zt])), { size: 0.3, tone: "hi" }));
  out.push(slab({ x: conn.x, y: conn.y, w: 4, d: conn.d, r: 0.3 }, PB + 4.1, 1.3, "hi", 0.2, "mid"));
  // half-moon notch and hold-down screw
  out.push(cyl(M2.x - 0.4, 149, 2.6, PB, 4.4, "mid"), cyl(M2.x - 0.4, 149, 2.9, zt, 1.2, "hi"), L(k.lineOnTop([M2.x - 1.8, 149], [M2.x + 1, 149], zt + 1.2, P) + k.lineOnTop([M2.x - 0.4, 147.6], [M2.x - 0.4, 150.4], zt + 1.2, P), { tone: "mid" }));
  add({ x: M2.x - 4, y: M2.y, w: M2.w + 11, d: M2.d }, PB, PB + 6, card("m2-slot", out.join("")));
}

// ---------- rear ports ----------
const PX = -6;
function ports() {
  const deep = 22;
  const shell = (y, d, h, tone = "hi") => wrap("fw-steel", slab({ x: PX, y, w: deep, d, r: 0.4 }, PB, h, tone, 0.2, "mid"));
  const hole = (y0, y1, z0, z1, r = 0.4) => shade(faceX(PX, y0, y1, z0, z1, r), 0) + L(faceX(PX, y0, y1, z0, z1, r), { tone: "hi" });
  const usbA = (y, z) => hole(y - 6.4, y + 6.4, z, z + 5.4, 0.3) + `<path class="iso-top" d="${faceX(PX, y - 5.2, y + 5.2, z + 2.9, z + 4.6, 0.1)}"/>` + L(faceX(PX, y - 5.2, y + 5.2, z + 2.9, z + 4.6, 0.1), { tone: "mid" }) + D(range(4, (i) => at([PX, y - 3.6 + i * 2.4, z + 3.6])), { size: 0.5, tone: "hi" });
  const seams = (y, d, h) => L(range(3, (i) => k.lineOnTop([PX + 5 + i * 5.5, y + 0.4], [PX + 5 + i * 5.5, y + d - 0.4], PB + h, P)).join(""), { tone: "lo" });
  const port = (y, d, h, inner) => add({ x: PX, y, w: deep, d }, PB, PB + h, card("rear-io", shell(y, d, h) + seams(y, d, h) + inner));
  // HDMI over DisplayPort
  port(8, 18, 22, hole(10, 24, PB + 3, PB + 8, 1) + L(faceX(PX, 12, 22, PB + 4.8, PB + 6, 0.2), { tone: "hi" }) + hole(10, 24, PB + 13, PB + 18, 1.4) + L(faceX(PX, 12, 22, PB + 15, PB + 16.2, 0.2), { tone: "hi" }));
  port(28, 15.5, 17, usbA(35.75, PB + 2.2) + usbA(35.75, PB + 9.8));
  port(45.5, 15.5, 17, usbA(53.25, PB + 2.2) + usbA(53.25, PB + 9.8));
  // network socket over two USB
  const ny = 63;
  const rj = [[ny + 2.4, 18.4], [ny + 5, 18.4], [ny + 5, 17], [ny + 12, 17], [ny + 12, 18.4], [ny + 14.6, 18.4], [ny + 14.6, 26.4], [ny + 2.4, 26.4]].map(([y, z]) => [PX, y, PB + z]);
  port(ny, 17, 29.5, usbA(ny + 8.5, PB + 2) + usbA(ny + 8.5, PB + 9.4) + shade(poly(rj, true), 0) + L(poly(rj, true), { tone: "hi" }) + L(range(8, (i) => poly([[PX, ny + 4.6 + i * 1.1, PB + 23.4], [PX, ny + 4.6 + i * 1.1, PB + 26.4]])).join(""), { tone: "hi" }) + L(faceX(PX, ny + 1.4, ny + 4, PB + 27.2, PB + 28.6, 0.2) + faceX(PX, ny + 13, ny + 15.6, PB + 27.2, PB + 28.6, 0.2), { tone: "hi" }));
  port(82, 15.5, 17, usbA(89.75, PB + 2.2) + hole(84.8, 94.7, PB + 10.4, PB + 13.8, 1.6) + L(faceX(PX, 86.6, 92.9, PB + 11.7, PB + 12.5, 0.3), { tone: "hi" }));
  // audio jacks
  const ay = 99.5, jacks = range(2, (c) => range(3, (r) => [ay + 6.6 + c * 12.4, PB + 5.4 + r * 9.2])).flat();
  port(ay, 25.6, 29, jacks.map(([y, z]) => `<path class="iso-top" d="${discX(PX, y, z, 3.8)}"/>` + shade(discX(PX, y, z, 1.9), 0) + L(discX(PX, y, z, 3.8) + discX(PX, y, z, 1.9), { tone: "hi" })).join("") + L(poly([[PX, ay + 12.8, PB], [PX, ay + 12.8, PB + 29]]), { tone: "lo" }));
}

// ---------- everything around ----------
function around() {
  // processor power stages: finned heatsink, chokes, capacitors
  const fins = [];
  fins.push(slab({ x: 26, y: 26, w: 15, d: 70, r: 1 }, PB + 1, 13, "mid", 0.3, "mid"));
  fins.push(range(12, (i) => slab({ x: 26, y: 27 + i * 5.7, w: 15, d: 3.6, r: 0 }, PB + 14, 5, "mid", 0, "mid", 1)).join(""));
  add({ x: 26, y: 26, w: 15, d: 70 }, PB, PB + 19, wrap("fw-steel", fins.join("")));
  const choke = (x, y) => add({ x, y, w: 8.6, d: 8.6 }, PB, PB + 6, slab({ x, y, w: 8.6, d: 8.6, r: 0.6 }, PB, 6, "mid", 0.4, "mid") + L(top({ x: x + 1.5, y: y + 1.5, w: 5.6, d: 5.6 }, PB + 6), { tone: "lo" }));
  const cap = (x, y, r = 2.6, h = 7) => add({ x: x - r, y: y - r, w: r * 2, d: r * 2 }, PB, PB + h, cyl(x, y, r, PB, h, "mid", "mid") + L(k.ring(x, y, r - 0.7, PB + h, P, 20) + k.lineOnTop([x - 1.3, y - 1.3], [x + 1.3, y + 1.3], PB + h, P), { tone: "lo" }));
  for (let i = 0; i < 6; i++) choke(45, 28 + i * 11.4);
  for (let i = 0; i < 5; i++) choke(66 + i * 11.4, 8);
  for (let i = 0; i < 4; i++) cap(71 + i * 11.4, 21, 2.4, 6);
  // 8-pin processor connector at the edge
  const e = { x: 36, y: 5, w: 21, d: 11, r: 0.5 }, ez = PB + 12;
  const cav = range(8, (i) => top({ x: e.x + 1.6 + (i % 4) * 4.7, y: e.y + 1 + (i >> 2) * 4.7, w: 3.7, d: 3.7 }, ez)).join("");
  add(e, PB, ez, slab(e, PB, 12, "mid", 0.3, "mid") + shade(cav, 0) + L(cav, { tone: "mid" }));
  // PCI Express slot
  const s = { x: 17, y: 111, w: 83, d: 8, r: 0.5 }, sz = PB + 11;
  const g = [{ x: s.x + 3, y: s.y + 2.9, w: 11, d: 2.2 }, { x: s.x + 16, y: s.y + 2.9, w: 64, d: 2.2 }];
  add({ x: s.x, y: s.y, w: s.w + 6, d: s.d }, PB, sz, slab({ x: s.x + s.w, y: s.y + 1.6, w: 5.6, d: 4.8, r: 0.6 }, PB, 7, "mid", 0.2, "mid") + slab(s, PB, 11, "hi", 0.3, "mid") + shade(g.map((p) => top(p, sz)).join(""), 0) + L(g.map((p) => top(p, sz)).join(""), { tone: "mid" })
    + D([...range(8, (i) => at([s.x + 4 + i * 1.35, s.y + 2, sz])), ...range(45, (i) => at([s.x + 17 + i * 1.4, s.y + 2, sz])), ...range(45, (i) => at([s.x + 17 + i * 1.4, s.y + 6, sz]))], { size: 0.32, tone: "hi" })
    + L(poly([[s.x, s.y + s.d, PB + 3], [s.x + s.w, s.y + s.d, PB + 3]]) + range(5, (i) => faceY(s.y + s.d, s.x + 8 + i * 15.5, s.x + 14 + i * 15.5, PB + 5, PB + 8, 0.6)).join(""), { tone: "lo" }));
  // audio capacitors near the jacks
  for (const [x, y] of [[19, 137], [19, 146], [19, 155]]) cap(x, y, 3, 7);
  // coin cell in its holder
  const bx = 40, by = 187;
  add({ x: bx - 12, y: by - 11.5, w: 24, d: 23 }, PB, PB + 6, cyl(bx, by, 11.4, PB, 2.6, "mid", "mid") + wrap("fw-steel", cyl(bx, by, 10, PB + 2.6, 2, "hi", "mid")) + L(k.ring(bx, by, 8.4, PB + 4.6, P, 40) + k.lineOnTop([bx - 2.4, by], [bx + 2.4, by], PB + 4.6, P) + k.lineOnTop([bx, by - 2.4], [bx, by + 2.4], PB + 4.6, P), { tone: "mid" }) + slab({ x: bx + 6.5, y: by - 2.5, w: 5, d: 5, r: 0.4 }, PB + 4.6, 0.7, "hi", 0.1));
  // SATA sockets on the front edge
  for (const x of [147]) {
    const p = { x, y: 191, w: 19, d: 16, r: 0.5 }, f = p.y + p.d;
    const l = (z) => shade(faceY(f, x + 2, x + 17, z, z + 3.2, 0.3), 0) + L(faceY(f, x + 2, x + 17, z, z + 3.2, 0.3) + poly([[x + 4, f, z + 1.4], [x + 14.5, f, z + 1.4], [x + 14.5, f, z + 2.6]]), { tone: "hi" });
    add(p, PB, PB + 13, slab(p, PB, 13, "mid", 0.3, "mid") + l(PB + 1.8) + l(PB + 7.8));
  }
  // front panel header, bare pins on their base
  add({ x: 122, y: 193, w: 21.5, d: 6 }, PB, PB + 7, slab({ x: 122, y: 193, w: 21.5, d: 6, r: 0.3 }, PB, 2, "mid", 0, "mid") + range(16, (i) => [122 + 1.6 + (7 - (i % 8)) * 2.5, 194.2 + (i > 7 ? 2.6 : 0)]).map(([x, y]) => slab({ x, y, w: 0.8, d: 0.8, r: 0 }, PB + 2, 4.6, "hi", 0, "none", 1)).join(""));
  // small ceramic capacitors
  for (const [x, y] of [[126, 108], [131, 108], [136, 108], [141, 108], [120, 170], [122, 178], [104, 178], [172, 152], [177, 152], [182, 152], [62, 168], [66, 168], [70, 168]]) add({ x, y, w: 2.4, d: 1.4 }, PB, PB + 1, slab({ x, y, w: 2.4, d: 1.4, r: 0 }, PB, 1, "hi", 0, "none", 1));
}

// ---------- start-up tests: code display, LEDs, buzzer ----------
const DIGITS = [DISP.x + 3.4, DISP.x + 14.4];
const SEG = { a: [1.4, 0.4, 7.6, 1.6], b: [7.4, 1.6, 8.6, 5.6], c: [7.4, 7, 8.6, 11], d: [1.4, 11, 7.6, 12.2], e: [0.4, 7, 1.6, 11], f: [0.4, 1.6, 1.6, 5.6], g: [1.4, 5.7, 7.6, 6.9] };
const LEDS = range(4, (i) => ({ x: 114.2, y: 184 + i * 3.7, w: 3.4, d: 2, r: 0.2 }));
function post() {
  const out = [slab(DISP, PB, 6, "hi", 0.4, "mid")];
  out.push(shade(top({ x: DISP.x + 1.6, y: DISP.y + 1, w: DISP.w - 3.2, d: DISP.d - 2 }, DISP_TOP), 0));
  out.push(DIGITS.map((x0, n) => Object.entries(SEG).map(([s, [a, b, c, d]]) => `<path class="fw-seg" data-seg="${n}${s}" d="${top({ x: x0 + a, y: DISP.y + 1.7 + b, w: c - a, d: d - b }, DISP_TOP)}"/>`).join("")).join(""));
  add(DISP, PB, DISP_TOP, card("post", out.join("")));
  const leds = LEDS.map((l, i) => slab(l, PB, 1, "hi", 0, "none", 1) + `<path class="fw-seg" data-led="${i}" d="${top({ x: l.x + 0.7, y: l.y + 0.3, w: 2, d: 1.4 }, PB + 1)}"/>`).join("");
  add({ x: 114.2, y: 184, w: 3.4, d: 13.2 }, PB, PB + 1, card("post", leds));
  add({ x: 60, y: 180, w: 16, d: 16 }, PB, PB + 9, card("post", cyl(68, 188, 7.6, PB, 8.4, "hi", "mid") + shade(k.ring(68, 188, 1.6, PB + 8.4, P, 18), 0) + L(k.ring(68, 188, 1.6, PB + 8.4, P, 18) + k.ring(68, 188, 5.8, PB + 8.4, P, 30), { tone: "mid" }) + L(k.sideArc(68, 188, 7.6, PB + 2.4, P, 20), { tone: "lo" })));
}

add({ x: 57, y: 26, w: 62, d: 68 }, PB, LID_TOP, socket());
dimms(); chipset(); flash(); m2(); ports(); around(); post();

// ---------- paths for each step ----------
const ME = [PDIE.x + 12, PDIE.y + 13.8, PD_TOP + 0.8];
const mid = (p, z) => [p.x + p.w / 2, p.y + p.d / 2, z];
const F_TOP = FD_Z + 1.2;
const toFlash = [...spi(3).map(([x, y]) => [x, y, PB]), [FL.x, 183.6, FL_TOP]];
const CACHE = [DIE.x + 6.5, DIE.y + 12, DIE_TOP + 0.35];
const down = [[116, 84, SUB_Z + 1], ...dmi(4).map(([x, y]) => [x, y, PB]), [PDIE.x + 5, PDIE.y + 2, PD_TOP]];
const up = [...down].reverse();
const D1 = DIMM_X[1] - 1.8;
const PATHS = {
  m10: [ME, ...toFlash, mid(R.me, F_TOP), ...[...toFlash].reverse(), ME],
  m11: [CACHE, ...down, ...toFlash, mid(R.vec, FD_Z + 1.6), ...[...toFlash].reverse(), ...up, CACHE],
  m12: [mid(R.uefi, F_TOP), ...[...toFlash].reverse(), ...up, CACHE, ...down, [140, PCH.y + PCH.d, PB], [140, 188, PB], [DISP.x + DISP.w, 188, PB], [DISP.x + DISP.w - 0.8, 188, DISP_TOP]],
  m13: [CACHE, [PLATE.x + PLATE.w, 65.9, PB], [DIMM_X[0] - 3.4, 65.9, PB], [D1, 69.7, PB + 10], [D1, 60, PB + 20], [D1, 34, PB + 22], [D1, 34, PB + 8], [DIMM_X[0] - 3.4, 50.3, PB], [PLATE.x + PLATE.w, 50.3, PB], CACHE, ...down, ...toFlash, mid(R.uefi, F_TOP)],
  m14: [CACHE, ...down, [PCH.x, 156, PB], [127, 156, PB], [123, 152, PB], [118, 152, PB + 4], [M2.x + 65, 148, PB + 5.4], [M2.x + 36, 148, PB + 5.6], [M2.x + 36, 148, PB + 5.6, "hide"], [PDIE.x + 3, 170, PD_TOP, "hide"], [PDIE.x + 3, 170, PD_TOP], [PCH.x, 170.5, PB], [9, 170.5, PB], [9, 126, PB], [PX, 112, PB + 16], [PX, 72, PB + 22], [PX, 53, PB + 12]],
};

J.write({
  file: "firmware",
  fig: "Fig 3",
  title: "Le premier code",
  label:
    "Une carte mère de PC de bureau vue du côté de ses prises arrière. Au fond, quatre emplacements mémoire dont deux portent une barrette. Au centre, le processeur dans son socket, son capot coupé dans un coin pour montrer les cœurs et le cache. À droite, le chipset, son dissipateur soulevé, avec le bloc du moteur de gestion sur sa puce ; à côté, la puce du firmware ouverte sur ses zones : moteur de gestion, UEFI et vecteur de reset. À gauche, les prises vidéo, USB, réseau et audio. Devant, un SSD M.2, la pile, le buzzer, l'afficheur à deux chiffres et ses diodes. Chaque étape allume les pièces qui travaillent et fait courir la demande entre elles.",
  caption:
    "Une carte de PC de bureau, distances resserrées. Le dissipateur du chipset est soulevé et la puce du firmware, dessinée environ deux fois trop grande, est ouverte sur ce qu'elle contient : la zone du moteur de gestion, le firmware UEFI et, tout au bout, les 16 octets du vecteur de reset. Le capot du processeur est coupé pour montrer le cache qui sert de première mémoire.",
  body: [pcb(), `<path class="iso-halo fw-soft" d="${k.haloOf({ x: PCH.x - 5, y: PCH.y - 5, w: 41, d: 39, r: 2 }, PB, 0, P)}"/>`, ordered(), `<g data-part="train" class="fw-train" style="opacity:0"></g>`, heatsink()],
  paths: PATHS,
  readouts: {
    m10: "signature vérifiée avant le CPU",
    m11: "0xFFFFFFF0 → 1 saut",
    m12: "cache = mémoire provisoire",
    m13: "fils réglés, puis notés en flash",
    m14: "1 lien ≈ 16 Go/s pour tous",
  },
  holds: { m12: 1.4, m13: 1.2 },
  extraCss: `
.hwf-figure .fw-pcb{fill:var(--anatomy-shade-2)}
.hwf-figure .fw-steel .iso-top{fill:color-mix(in srgb,var(--anatomy-top) 76%,var(--anatomy-hi))}
.hwf-figure .fw-steel .iso-shade[data-shade="2"],.hwf-figure .fw-steel .iso-shade[data-shade="3"]{fill:color-mix(in srgb,var(--anatomy-shade-3) 84%,var(--anatomy-hi))}
.hwf-figure .fw-steel .iso-shade[data-shade="0"],.hwf-figure .fw-steel .iso-shade[data-shade="1"]{fill:var(--anatomy-shade-3)}
.hwf-figure .fw-plate .iso-top{fill:color-mix(in srgb,var(--anatomy-top) 92%,var(--anatomy-hi))}
.hwf-figure .hwf-card[data-on] .fw-plate .iso-top{fill:var(--anatomy-lit-top)}
.hwf-figure .fw-vec .iso-top{fill:var(--anatomy-mid)}
.hwf-figure .hwf-card[data-on] .fw-steel .iso-top{fill:color-mix(in srgb,var(--anatomy-lit-top) 84%,var(--anatomy-hi))}
.hwf-figure .hwf-card[data-on] .fw-steel .iso-shade{fill:var(--anatomy-lit-shade)}
.hwf-figure .hwf-card[data-on] .fw-vec .iso-top{fill:var(--anatomy-lit)}
.hwf-figure .hwf-card[data-on] .fw-dmi .iso-line{stroke:var(--anatomy-lit);stroke-width:1px}
.hwf-figure .hwf-card[data-on] .fw-key .iso-top{fill:color-mix(in srgb,var(--anatomy-lit-top) 45%,var(--anatomy-lit))}
.hwf-figure .hwf-card[data-on] .fw-key ~ .iso-line{stroke:var(--anatomy-lit-shade)}
.hwf-figure .hwf-card[data-on] .iso-shade.fw-hole[data-shade]{fill:var(--anatomy-shade-0)}
.hwf-figure .fw-soft{opacity:.45}
.hwf-figure .fw-seg{fill:var(--anatomy-shade-3);transition:fill .15s linear}
.hwf-figure .fw-seg[data-lit]{fill:var(--anatomy-red)}
.hwf-figure .fw-train circle{fill:var(--anatomy-lit)}`,
  anchors: {
    "management-engine": ME,
    "spi-flash": [FL.x + FL.w - 1.4, FL.y + FL.d - 1.6, FL_TOP],
    chipset: [PCH.x + 1.5, PCH.y + 1.5, PB + 1.2],
    "reset-vector": mid(R.vec, FD_Z + 1.6),
    "dmi-link": [dmi(4)[2][0] - 12, dmi(4)[2][1] - 12, PB],
    socket: [LID.x + 8, LID.y + 6, LID_TOP],
    uefi: mid(R.uefi, F_TOP),
    post: [LEDS[3].x + 1.7, LEDS[3].y + 1, PB + 1],
    "memory-training": [132, 62.5, PB],
    "dimm-slots": [D1, 100, PB + 24],
    "m2-slot": [M2.x + 36, 148, PB + 5.6],
    "rear-io": [PX, 71.5, PB + 24],
  },
  extraLive: `
const GLYPH = { 0: "abcdef", 1: "bc", 2: "abged", 3: "abgcd", 4: "fgbc", 5: "afgcd", 6: "afgedc", 7: "abc", 8: "abcdefg", 9: "abcdfg", A: "abcefg", b: "cdefg", C: "adef", d: "bcdeg", E: "adefg", F: "aefg" };
// checkpoint codes of a common UEFI: before memory, memory start-up, then buses and USB
const CODES = [["00"], ["01"], ["15", "19"], ["2b", "2C", "2d", "2E", "2F"], ["92", "9A", "A2"]];
const LED = [-1, 0, 0, 1, 3];
const segs = [...svg.querySelectorAll("[data-seg]")], leds = [...svg.querySelectorAll("[data-led]")];
let shown = "";
function code(text) {
  if (text === shown) return;
  shown = text;
  for (const el of segs) el.toggleAttribute("data-lit", GLYPH[text[+el.dataset.seg[0]]].includes(el.dataset.seg[1]));
}
// training: one sampling point per wire, off at first, brought into line try after try
const WIRES = ${JSON.stringify(WIRES.map(({ y, i, g }) => [y, (((i * 5 + g * 3) % 7) - 3) * 1.5]))};
const train = svg.querySelector('[data-part="train"]');
train.innerHTML = WIRES.map(() => '<circle r="1.3"/>').join("");
const dots = [...train.children];
let time = 0;
function place(error) { WIRES.forEach(([y, off], i) => { const [x, yy] = iso([139.5 + off * error, y, ${PB}], P); dots[i].setAttribute("cx", x.toFixed(1)); dots[i].setAttribute("cy", yy.toFixed(1)); }); }
function phaseShow(index) {
  time = 0;
  code(CODES[index][0]);
  leds.forEach((el, i) => el.toggleAttribute("data-lit", i === LED[index]));
  train.style.opacity = index === 3 ? "1" : "0";
  place(0);
}
function phaseFrame({ index, dt, calm }) {
  if (calm) return;
  time += dt;
  const list = CODES[index];
  code(list[Math.min(list.length - 1, Math.floor(time / 1.1))]);
  if (index === 3) { const s = Math.floor(time / 0.55), t = Math.min(1, (time / 0.55 - s) * 2.5), e = (n) => Math.pow(-0.62, n); place(e(s) + (e(s + 1) - e(s)) * t * t * (3 - 2 * t)); }
}
`,
  en: {
    title: "The first code",
    readouts: {
      m10: "signature checked before the CPU",
      m11: "0xFFFFFFF0 → 1 jump",
      m12: "cache = temporary memory",
      m13: "wires tuned, then saved in flash",
      m14: "1 link ≈ 16 GB/s for all",
    },
    label:
      "A desktop PC motherboard seen from the side of its rear ports. At the back, four memory slots, two of them holding a module. In the centre, the processor in its socket, its lid cut away at one corner to show the cores and the cache. On the right, the chipset, its heatsink lifted, with the management engine block on its die; next to it, the firmware chip opened to show its regions: management engine, UEFI and reset vector. On the left, the video, USB, network and audio ports. In front, an M.2 SSD, the coin cell, the buzzer, the two-digit display and its LEDs. Each step lights the parts at work and runs the request between them.",
    caption:
      "A desktop PC board, distances tightened. The chipset heatsink is lifted and the firmware chip, drawn about twice its size, is opened to show what it holds: the management engine region, the UEFI firmware and, at the very end, the 16 bytes of the reset vector. The processor's lid is cut away to show the cache that serves as the first memory.",
  },
});
