// Phase « La carte M.2 sur la carte mère » (s01–s04) of the SSD page journey,
// drawn with the anatomy skill, framed by ../journey.mjs.
// The object: an M.2 2280 NVMe SSD (22 × 80 mm) seated in its socket on a piece of motherboard.
// The top lip of the socket is cut away to show the gold fingers under their spring contacts and the
// M key. On the card, from the connector outward: the PMIC and its inductors, the controller under its
// metal lid, the DRAM, two NAND packages, then the empty footprints of the hold-up capacitors that only
// server drives carry. Lifted above: the M2 screw, and the copper heat spreader with its gap pads and
// its printed label. 1 world unit = 1 mm.
import { journey } from "../journey.mjs";

// ---------- world ----------
const BOARD = { x: -19, y: -7.5, w: 108, d: 37, r: 1.5 };
const PB = 1.6; // top of the motherboard
const MZ = PB + 2.4; // underside of the module
const MT = MZ + 0.8; // top of the module (0.8 mm PCB)
const SOCK_TOP = PB + 4.2;
const LIP_CUT = 5.2; // the top lip of the socket is cut away for y > LIP_CUT
const NOTCH = [80, 11]; // half-hole for the screw

const PMIC = { x: 5.6, y: 16.3, w: 4, d: 4, r: 0.3 };
const COILS = [{ x: 10.8, y: 16.1, w: 2.8, d: 2.2, r: 0.3 }, { x: 10.8, y: 18.9, w: 2.8, d: 2.2, r: 0.3 }, { x: 14.9, y: 17.5, w: 3.2, d: 3.2, r: 0.3 }];
const BUCK = { x: 30.4, y: 17.2, w: 2.2, d: 2.2, r: 0.2 };
const BUCK_COIL = { x: 33.6, y: 16.9, w: 2.8, d: 2.8, r: 0.3 };
const CTRL = { x: 14.2, y: 2.3, w: 14, d: 14, r: 0.5 };
const CTRL_TOP = MT + 1.3;
const DRAM = { x: 30.4, y: 3, w: 8, d: 12, r: 0.3 };
const DRAM_TOP = MT + 1;
const NAND = [{ x: 40.8, y: 1.6, w: 12, d: 18, r: 0.4 }, { x: 55.4, y: 1.6, w: 12, d: 18, r: 0.4 }];
const NAND_TOP = MT + 1.2;
const HOLDUP = [3.1, 8.3, 13.7, 18.9]; // centres (y) of the empty capacitor footprints
const HX = 69.2, HW = 7.3, HD = 4.3;

const LZ = 26.5; // underside of the copper plate, lifted
const PLATE = { x: 4.8, y: 0.5, w: 72, d: 21, r: 0.8 };
const PLATE_H = 0.8;
const LABEL = { x: 7.4, y: 1.7, w: 66.8, d: 18.6 };
const LAB_Z = LZ + PLATE_H;
const LAB_T = LAB_Z + 0.2;
const SCREW_Z = MT + 9; // tip of the screw, lifted

const J = await journey({
  page: "ssd",
  phase: "module",
  fit: [
    [BOARD.x, BOARD.y, PB], [BOARD.x + BOARD.w, BOARD.y, PB], [BOARD.x, BOARD.y + BOARD.d, 0], [BOARD.x + BOARD.w, BOARD.y + BOARD.d, 0],
    [PLATE.x, PLATE.y, LAB_T], [PLATE.x + PLATE.w, PLATE.y, LAB_T],
  ],
  azimuth: 60,
  elevation: 37,
  width: 760,
  height: 436,
  pad: 16,
});
const { k, P, at, S, L, D, poly, card } = J;
const depth = (x, y, z = 0) => k.depthOf([x, y, z], P);
const slab = (plan, z, h, tone = "mid", steps = 2, bevel = 0, crease = "faint", inner = "") => S(k.slabOf({ r: 0.2, ...plan }, z, h, P, steps, bevel), { tone, crease, inner });
const line = (pts, z) => poly(pts.map(([x, y]) => [x, y, z]));
const face = (pts, z, cls) => `<path class="${cls}" d="${poly(pts.map(([x, y]) => [x, y, z]), true)}"/>`;
const rect = (x, y, w, d) => [[x, y], [x + w, y], [x + w, y + d], [x, y + d]];
const wrap = (cls, inner) => `<g class="${cls}">${inner}</g>`;
const sorter = () => {
  const items = [];
  return { add: (x, y, svg) => items.push([depth(x, y), svg]), svg: () => items.sort((a, b) => a[0] - b[0]).map((i) => i[1]).join("") };
};

// ---------- contacts and lanes ----------
// top side of an M key edge: odd pins 1…75 at 0.5 mm pitch, minus 59–65 (the key)
const PADS = Array.from({ length: 38 }, (_, i) => ({ i, y: 1.75 + i * 0.5 })).filter(({ i }) => i < 29 || i > 32);
const KEY = [16.45, 17.65];
const padY = (i) => 1.75 + i * 0.5;
// the eight differential pairs sit on the odd pins 5 … 49; one in two goes host → SSD
const PAIRS = Array.from({ length: 8 }, (_, p) => {
  const a = padY(2 + p * 3), mid = a + 0.25, far = 0.2 + p * 2.75;
  const spread = Math.abs(far - mid);
  return { p, y: [a, a + 0.5], mid, far, x1: -8.4, x2: -8.4 - spread * 0.9 };
});
const pairLine = ({ mid, far, x1, x2 }, o) => [[BOARD.x, far + o], [x2, far + o], [x1, mid + o * 0.8], [-4, mid + o * 0.8]];

// ---------- small parts ----------
function mlcc(x, y, z, along = "x", s = 1) {
  const w = 1.1 * s, d = 0.6 * s, h = 0.55 * s;
  const plan = along === "x" ? { x: x - w / 2, y: y - d / 2, w, d, r: 0 } : { x: x - d / 2, y: y - w / 2, w: d, d: w, r: 0 };
  // two metal ends: a line across the body near each end
  const e = 0.26 * s;
  const ends = along === "x"
    ? [plan.x + e, plan.x + w - e].map((u) => poly([[u, plan.y, z + h], [u, plan.y + d, z + h], [u, plan.y + d, z]])).join("")
    : [plan.y + e, plan.y + w - e].map((v) => poly([[plan.x, v, z + h], [plan.x + d, v, z + h], [plan.x + d, v, z]])).join("");
  return wrap("sm-metal", slab(plan, z, h, "mid", 1, 0, "none", L(ends, { tone: "lo" })));
}
function coil(plan, z, h) {
  return wrap("sm-coil", slab(plan, z, h, "hi", 2, 0.25, "lo") + L(k.planOutline(k.insetPlan(plan, 0.6), z + h, P, 2), { tone: "lo" }));
}
function qfn(plan, z, h, n) {
  const pins = [];
  for (let i = 0; i < n; i++) {
    const u = (i + 0.8) / (n + 0.6);
    pins.push(at([plan.x + plan.w * u, plan.y + plan.d + 0.22, z]), at([plan.x + plan.w + 0.22, plan.y + plan.d * u, z]));
  }
  return D(pins, { size: 0.55, tone: "hi" }) + wrap("sm-chip", slab(plan, z, h, "hi", 1, 0.2, "lo") + D([at([plan.x + 0.7, plan.y + 0.7, z + h])], { size: 0.8, tone: "hi" }));
}
const solidCap = (x, y, r, h) => wrap("sm-metal", S(k.cylinder(x, y, r, PB, h, P, 28, 0.3), { tone: "mid" })) + L(k.ring(x, y, r - 0.55, PB + h, P, 24) + k.lineOnTop([x - r * 0.5, y - r * 0.5], [x + r * 0.5, y + r * 0.5], PB + h, P) + k.lineOnTop([x - r * 0.5, y + r * 0.5], [x + r * 0.5, y - r * 0.5], PB + h, P), { tone: "lo" });

// ---------- the motherboard ----------
function board() {
  const out = [`<path class="iso-halo" d="${k.haloOf(BOARD, 0, PB, P)}"/>`];
  out.push(slab(BOARD, 0, PB, "mid", 4, 0.3, "lo", L(k.sideSeam(BOARD, 0.55, P, 4) + k.sideSeam(BOARD, 1.05, P, 4), { tone: "faint" })));
  const z = PB, B = BOARD;
  // silkscreen frame of the 2280 slot
  out.push(L(line([[-5.4, -2], [84.2, -2], [84.2, 24.2], [-5.4, 24.2], [-5.4, -2]], z), { tone: "lo" }));
  // unrelated signals: a few go under the card from the front edge, others from the right edge
  const tr = [], vias = [];
  for (let i = 0; i < 6; i++) {
    const x = 22 + i * 0.9;
    tr.push(line([[x, 13], [x, 25.4 + i * 0.35], [x + 2.4, 27.4 + i * 0.35], [x + 2.4, B.y + B.d]], z));
  }
  for (let i = 0; i < 4; i++) {
    const y = 1.4 + i * 0.9;
    tr.push(line([[76, y], [85.4 - i * 0.5, y], [86.4 - i * 0.5, y + 0.6], [B.x + B.w, y + 0.6]], z));
  }
  for (let i = 0; i < 5; i++) {
    const x = 42 + i * 1.3, e = 25.6 + (i % 2) * 1.3;
    tr.push(line([[x, 13], [x, e]], z));
    vias.push(at([x, e, z]));
  }
  for (let i = 0; i < 7; i++) vias.push(at([4 + i * 1.7, 26, z]), at([4.8 + i * 1.7, 27.4, z]));
  // a plated mounting hole of the motherboard, near the socket
  const [hx, hy] = [-12.6, 25.2];
  out.push(face(k.circleRing(hx, hy, 3.3, 36), z, "sm-gold sm-soft"), `<path class="iso-shade" data-shade="0" d="${k.ring(hx, hy, 1.8, z, P, 28)}"/>`, L(k.ring(hx, hy, 3.3, z, P, 36) + k.ring(hx, hy, 1.8, z, P, 28), { tone: "mid" }));
  out.push(L(tr.join(""), { tone: "lo" }), D(vias, { size: 0.7, tone: "mid" }));
  // the PCI Express lanes, from the processor to the back of the socket, and the reference clock
  out.push(card("pcie-link", L(PAIRS.map((q) => line(pairLine(q, -0.3), z) + line(pairLine(q, 0.3), z)).join(""), { tone: "hi" })));
  const q = sorter();
  // AC coupling capacitors on the host → SSD pairs
  for (const p of PAIRS.filter((_, i) => i % 2)) for (const o of [-0.42, 0.42]) q.add(-15.2, p.far + o, card("pcie-link", mlcc(-15.2, p.far + o, PB, "x", 0.95)));
  // the 3.3 V feed of the slot: a choke, two solid capacitors
  q.add(-12, -4, coil({ x: -14.6, y: -6.5, w: 5, d: 5, r: 0.5 }, PB, 3));
  q.add(-5.6, -4.2, solidCap(-5.8, -4.6, 1.8, 4));
  q.add(-0.6, -4.2, solidCap(-0.8, -4.6, 1.8, 4));
  for (const x of [4, 6.4, 8.8]) q.add(x, -4, mlcc(x, -4.2, PB, "y", 1.4));
  // a small converter in front of the slot
  q.add(32, 26.6, coil({ x: 30.4, y: 25.2, w: 3.6, d: 3, r: 0.3 }, PB, 1.6));
  q.add(36.6, 26.6, qfn({ x: 35.4, y: 25.6, w: 2.4, d: 2.4, r: 0.2 }, PB, 0.8, 4));
  for (const [x, y] of [[39.6, 26], [39.6, 27.6], [53, 26], [53, 27.6], [55.6, 26.8]]) q.add(x, y, mlcc(x, y, PB, "x", 1.4));
  // a small flash chip and passives in front of the slot
  const F = { x: 60, y: 24.9, w: 5, d: 3, r: 0.2 };
  const legs = Array.from({ length: 4 }, (_, i) => slab({ x: F.x + 0.5 + i * 1.2, y: F.y + F.d, w: 0.42, d: 0.7, r: 0 }, PB, 0.2, "hi", 1, 0, "none")).join("");
  q.add(62, 26.5, legs + wrap("sm-chip", slab(F, PB + 0.1, 1.3, "mid", 1, 0.2, "lo") + D([at([F.x + 0.8, F.y + 0.8, PB + 1.4])], { size: 0.8 })));
  for (const [x, y, a] of [[68, 26, "x"], [68, 27.6, "x"], [71, 26.8, "y"], [73, 26.8, "y"], [78, 26.8, "x"]]) q.add(x, y, mlcc(x, y, PB, a, 1.4));
  out.push(q.svg());
  return wrap("sm-board", out.join(""));
}

// ---------- socket: the part behind and under the card ----------
const SK = { x0: -4, x1: 4.4, y0: -1, y1: 23 };
function socketBack() {
  const out = [];
  out.push(slab({ x: SK.x0, y: SK.y0, w: 1.6, d: SK.y1 - SK.y0, r: 0.2 }, PB, SOCK_TOP - PB, "hi", 1, 0.2, "lo"));
  out.push(slab({ x: SK.x0 + 1.6, y: SK.y0, w: SK.x1 - SK.x0 - 1.6, d: SK.y1 - SK.y0, r: 0 }, PB, 1.4, "mid", 1, 0, "lo"));
  out.push(slab({ x: SK.x0 + 1.6, y: SK.y0, w: SK.x1 - SK.x0 - 1.6, d: 1.5, r: 0 }, PB + 1.4, SOCK_TOP - PB - 1.4, "mid", 1, 0, "lo"));
  // lower row of contacts, a glint under the card edge
  return card("edge-connector", wrap("sm-plastic", out.join("")));
}
function socketFront() {
  const out = [];
  // spring contacts: out of the back wall, down onto the fingers
  const spring = (y) => poly([[-2.4, y, MT + 0.45], [-1, y, MT + 0.5], [0.3, y, MT + 0.22], [1, y, MT]]);
  const ys = PADS.map((p) => p.y).filter((y) => y > LIP_CUT + 0.1);
  out.push(L(ys.map(spring).join(""), { tone: "hi" }));
  // near end wall, cut down to the level of the card
  out.push(wrap("sm-plastic", slab({ x: SK.x0 + 1.6, y: 21.5, w: SK.x1 - SK.x0 - 1.6, d: 1.5, r: 0 }, PB + 1.4, MT - PB - 1.4, "hi", 1, 0, "lo")));
  // what is left of the top lip, at the far end
  out.push(wrap("sm-plastic", slab({ x: SK.x0 + 1.6, y: SK.y0, w: SK.x1 - SK.x0 - 1.6, d: LIP_CUT - SK.y0, r: 0 }, SOCK_TOP - 0.7, 0.7, "hi", 1, 0.2, "lo")));
  return card("edge-connector", out.join(""));
}

// ---------- the module ----------
function moduleRing() {
  const [nx, ny] = NOTCH, r = 1.75;
  const arc = Array.from({ length: 13 }, (_, i) => {
    const a = -Math.PI / 2 - (i / 12) * Math.PI;
    return [nx + Math.cos(a) * r, ny + Math.sin(a) * r];
  });
  return [
    [4, 0], [80, 0], ...arc, [80, 22], [4, 22], [4, 20.92], [0, 20.92],
    [0, KEY[1]], [3.4, KEY[1]], [3.4, KEY[0]], [0, KEY[0]], [0, 1.08], [4, 1.08],
  ].reverse();
}
function modulePcb() {
  const out = [];
  const R = moduleRing();
  out.push(card("m2-module", wrap("sm-pcb", S(k.extrude(R, MZ, MT - MZ, P, { convex: false }), { tone: "hi", crease: "lo", inner: L(k.ringSeam(R, MZ + 0.4, P), { tone: "faint" }) })
    // the top face again: it hides the bottom corners of the key and of the half-hole
    + face(R, MT, "iso-top") + L(line([...R, R[0]], MT), { tone: "hi" }))));
  // half-hole for the screw: plated ring on the card
  const [nx, ny] = NOTCH;
  const arc = (r) => Array.from({ length: 17 }, (_, i) => { const a = -Math.PI / 2 - (i / 16) * Math.PI; return [nx + Math.cos(a) * r, ny + Math.sin(a) * r]; });
  out.push(card("m2-module", face([...arc(3), ...arc(1.75).reverse()], MT, "sm-gold sm-soft") + L(line(arc(3), MT), { tone: "mid" })));
  // gold fingers
  out.push(card("edge-connector", `<path class="sm-gold" d="${PADS.map(({ y }) => poly(rect(0.35, y - 0.17, 3.1, 0.34).map(([x, v]) => [x, v, MT]), true)).join("")}"/>`));
  // the lanes on the card, from the fingers to the controller, and the reference clock
  out.push(card("pcie-link", L(PAIRS.map((q) => q.y.map((y) => line([[3.45, y], [CTRL.x, y]], MT)).join("")).join("") + [26, 27].map((i) => line([[3.45, padY(i)], [CTRL.x, padY(i)]], MT)).join(""), { tone: "mid" })));
  // 3.3 V in and its rails: along the near edge to the flash and to the far end
  const rail = line([[3.45, 19.5], [PMIC.x, 19.5]], MT) + line([[3.45, 20], [PMIC.x, 20]], MT) + line([[3.45, 19], [PMIC.x, 19]], MT)
    + line([[7.6, PMIC.y + PMIC.d], [7.6, 21.3], [78.4, 21.3], [78.4, 15.6]], MT) + line([[8.2, PMIC.y + PMIC.d], [8.2, 21.65], [78.8, 21.65], [78.8, 15.6]], MT)
    + [HOLDUP[3]].map((y) => line([[HX + HW - 0.3, y], [78.4, y]], MT)).join("");
  out.push(card("power-supply", L(rail, { tone: "mid" })));
  // flash channels: controller → DRAM side → both packages, along the far edge
  const ch = Array.from({ length: 4 }, (_, i) => line([[25 + i * 0.5, CTRL.y], [25 + i * 0.5, 1.75 - i * 0.4 + 0.1], [44 + i * 0.6, 1.75 - i * 0.4 + 0.1], [44 + i * 0.6, NAND[0].y]], MT)).slice(1);
  out.push(card("nand-package", L(ch.join(""), { tone: "lo" })));
  out.push(card("dram-cache", L(Array.from({ length: 12 }, (_, i) => line([[CTRL.x + CTRL.w, 4 + i * 0.85], [DRAM.x, 4 + i * 0.85]], MT)).join(""), { tone: "lo" })));
  // via stitching
  out.push(D([...Array.from({ length: 6 }, (_, i) => at([5.2 + i * 1.5, 1.2, MT])), ...Array.from({ length: 5 }, (_, i) => at([31 + i * 1.6, 16, MT]))], { size: 0.6, tone: "mid" }));
  return out.join("");
}

function holdupPads() {
  const out = [];
  for (const cy of HOLDUP) {
    const y0 = cy - HD / 2;
    out.push(L(k.planOutline({ x: HX, y: y0, w: HW, d: HD, r: 0.3 }, MT, P, 2) + line([[HX + 2.5, y0], [HX + 2.5, y0 + HD]], MT), { tone: "mid" }));
    out.push(`<path class="sm-gold" d="${[HX + 0.35, HX + HW - 2.05].map((x) => poly(rect(x, cy - 1.25, 1.7, 2.5).map(([u, v]) => [u, v, MT]), true)).join("")}"/>`);
  }
  return card("power-loss-protection", out.join(""));
}

function package_(plan, h, ids, marks) {
  // moulded package: ball field shadow, body, pin-1 dot, laser-marked rule lines
  const z = MT + h;
  const foot = L(k.planOutline(k.insetPlan({ ...plan }, -0.35), MT, P, 2), { tone: "faint" });
  const rules = marks.map(([x, y, w]) => k.lineOnTop([plan.x + x, plan.y + y], [plan.x + x + w, plan.y + y], z, P)).join("");
  return card(ids, foot + wrap("sm-chip", slab(plan, MT + 0.15, h - 0.15, "hi", 2, 0.35, "lo") + L(rules, { tone: "mid", free: true }) + L(k.ring(plan.x + 1.3, plan.y + plan.d - 1.3, 0.45, z, P, 14), { tone: "hi" })));
}

function moduleParts() {
  const q = sorter();
  const put = (x, y, svg, ids) => q.add(x, y, ids ? card(ids, svg) : svg);
  put(PMIC.x + 2, PMIC.y + 2, qfn(PMIC, MT, 0.8, 6), "power-supply");
  for (const c of COILS) put(c.x + c.w / 2, c.y + c.d / 2, coil(c, MT, 1.2), "power-supply");
  put(BUCK.x + 1.1, BUCK.y + 1.1, qfn(BUCK, MT, 0.7, 4), "power-supply");
  put(BUCK_COIL.x + 1.4, BUCK_COIL.y + 1.4, coil(BUCK_COIL, MT, 1.2), "power-supply");
  for (const [x, y] of [[19.6, 17.8], [19.6, 19], [19.6, 20.2], [37.6, 17.6], [37.6, 19]]) put(x, y, mlcc(x, y, MT, "x", 1.15), "power-supply");
  // controller: substrate, then the metal lid that takes the heat
  const lid = { ...k.insetPlan(CTRL, 0.8), r: 0.6 };
  put(CTRL.x + 7, CTRL.y + 7, wrap("sm-chip", slab(CTRL, MT + 0.15, 0.45, "hi", 2, 0, "lo")) + wrap("sm-lid", slab(lid, MT + 0.6, 0.7, "hi", 3, 0.4, "lo") + L(k.planOutline(k.insetPlan(lid, 1.5), CTRL_TOP, P, 3) + k.ring(lid.x + 2.7, lid.y + lid.d - 2.7, 0.5, CTRL_TOP, P, 14), { tone: "lo" }) + L([0, 1, 2].map((i) => k.lineOnTop([lid.x + 3, lid.y + 3.6 + i * 1.5], [lid.x + 3 + [6, 4, 5][i], lid.y + 3.6 + i * 1.5], CTRL_TOP, P)).join(""), { tone: "lo", free: true })), "controller");
  q.add(DRAM.x + 4, DRAM.y + 6, package_(DRAM, DRAM_TOP - MT, "dram-cache", [[2, 3, 4], [2, 4.4, 3], [2, 5.8, 4]]));
  for (const n of NAND) q.add(n.x + 6, n.y + 9, package_(n, NAND_TOP - MT, "nand-package", [[2.4, 4, 7], [2.4, 5.8, 5], [2.4, 7.6, 6.2]]));
  // decoupling capacitors round the packages
  for (let i = 0; i < 7; i++) put(22 + i, 18.2, mlcc(21.8 + i * 1.1, 18.4, MT, "y", 0.95));
  for (let i = 0; i < 5; i++) put(15 + i * 1.7, 1.1, mlcc(15 + i * 1.7, 1.1, MT, "x", 0.95));
  for (let i = 0; i < 6; i++) put(54.1, 3.6 + i * 2.6, mlcc(54.1, 3.6 + i * 2.6, MT, "y", 1));
  for (let i = 0; i < 4; i++) put(39.6, 5 + i * 2.6, mlcc(39.6, 5 + i * 2.6, MT, "y", 0.95));
  for (const x of [42.5, 44.3, 50, 57.2, 59, 64.6]) put(x, 20.5, mlcc(x, 20.45, MT, "x", 0.95));
  return q.svg();
}

// ---------- standoff and screw ----------
function standoff() {
  const [x, y] = NOTCH;
  return card("m2-module", wrap("sm-metal", S(k.extrude(k.circleRing(x, y, 3, 6), PB, 0.7, P), { tone: "mid", crease: "lo" }) + S(k.cylinder(x, y, 2.5, PB + 0.7, MZ - PB - 0.7, P, 28), { tone: "hi", crease: "lo" })) + `<path class="iso-shade" data-shade="0" d="${k.ring(x, y, 1, MZ, P, 18)}"/>` + L(k.ring(x, y, 1, MZ, P, 18), { tone: "hi" }));
}
function screw() {
  const [x, y] = NOTCH, z = SCREW_Z, len = 3.4;
  const threads = Array.from({ length: 6 }, (_, i) => k.sideArc(x, y, 1, z + 0.5 + i * 0.5, P, 12)).join("");
  const c = z + len + 0.9;
  const cross = [[1, 1], [1, -1]].map(([a, b]) => { const n = 0.24, l = 1.15; const ux = a * 0.7071, uy = b * 0.7071; return face([[x - ux * l - uy * n, y - uy * l + ux * n], [x + ux * l - uy * n, y + uy * l + ux * n], [x + ux * l + uy * n, y + uy * l - ux * n], [x - ux * l + uy * n, y - uy * l - ux * n]], c, "sm-ink"); }).join("");
  return card("m2-module", wrap("sm-metal", S(k.cylinder(x, y, 1, z, len, P, 18), { tone: "mid", crease: "none" }) + L(threads, { tone: "lo" }) + S(k.cylinder(x, y, 2.3, z + len, 0.9, P, 30, 0.3), { tone: "hi", crease: "lo" })) + cross);
}

// ---------- heat spreader and label, lifted ----------
function spreader() {
  const out = [];
  // gap pads under the plate, over the controller and the two flash packages
  for (const p of [{ x: 13.6, w: 15 }, { x: 40, w: 28 }]) out.push(wrap("sm-gap", slab({ x: p.x, y: 1.2, w: p.w, d: 19.6, r: 0.3 }, LZ - 1.1, 1.1, "mid", 1, 0, "lo")));
  out.push(wrap("sm-copper", slab(PLATE, LZ, PLATE_H, "hi", 4, 0.35, "lo")));
  // the printed label, its near right corner peeled back
  const { x, y, w, d } = LABEL, X = x + w, Y = y + d, f = 5;
  const ring = [[x, y], [X, y], [X, Y - f], [X - f, Y], [x, Y]].reverse();
  out.push(wrap("sm-label", S(k.extrude(ring, LAB_Z, 0.2, P), { tone: "hi", crease: "none" })));
  const t = LAB_T, ink = [];
  // maker's block, title bars, spec rules
  ink.push(rect(x + 3, y + 2.6, 15, 3.4));
  ink.push(rect(x + 3, y + 7.6, 24, 1.3), rect(x + 3, y + 9.9, 17, 1.3));
  // 2D code: 9 × 9 modules, fixed pattern with its three finders
  const Q = [x + 34, y + 3], m = 0.95;
  const on = (r, c) => { const fd = (a, b) => a >= 0 && a < 3 && b >= 0 && b < 3 ? !(a === 1 && b === 1) : null; for (const v of [fd(r, c), fd(r, c - 7), fd(r - 7, c)]) if (v !== null) return v; return (r * 7 + c * 5 + r * c) % 3 === 0; };
  for (let r = 0; r < 10; r++) for (let c = 0; c < 10; c++) if (on(r, c)) ink.push(rect(Q[0] + c * m, Q[1] + r * m, m * 1.02, m * 1.02));
  // bar code along the far right
  let bx = x + 49;
  for (const [i, b] of [0.5, 0.25, 0.8, 0.3, 0.3, 0.6, 0.25, 0.9, 0.3, 0.5, 0.25, 0.3, 0.7, 0.3, 0.55].entries()) { ink.push(rect(bx, y + 3, b, 5)); bx += b + 0.24 + (i % 3) * 0.1; }
  out.push(`<path class="sm-ink" d="${ink.map((r) => poly(r.map(([u, v]) => [u, v, t]), true)).join("")}"/>`);
  const rules = [0, 1].map((i) => k.lineOnTop([x + 3, y + 13.2 + i * 1.7], [x + [28, 22][i], y + 13.2 + i * 1.7], t, P)).join("") + [0, 1].map((i) => k.lineOnTop([x + 49, y + 10 + i * 1.6], [x + [62, 58][i], y + 10 + i * 1.6], t, P)).join("");
  out.push(`<path class="sm-print" d="${rules}${k.onTop([[x + 1.2, y + 1.2], [X - 1.2, y + 1.2], [X - 1.2, Y - f - 2.4], [X - f - 2.4, Y - 1.2], [x + 1.2, Y - 1.2]], t, P, true)}"/>`);
  out.push(`<path class="sm-print" d="${[0, 1, 2].map((i) => k.ring(x + 35.6 + i * 3.6, y + 15, 1.3, t, P, 20)).join("")}"/>`);
  // the peeled flap: folded back over the label along the cut
  out.push(wrap("sm-flap", `<path class="iso-top" d="${poly([[X, Y - f, t], [X - f, Y, t], [X - f - 0.9, Y - f - 0.4, t + 1.6]], true)}"/>` + `<path class="iso-line iso-edge" data-tone="hi" d="${poly([[X, Y - f, t], [X - f, Y, t], [X - f - 0.9, Y - f - 0.4, t + 1.6]], true)}"/>`));
  return card("thermal", out.join(""));
}

// ---------- heat (seen on its step only) ----------
const HC = [CTRL.x + 7, CTRL.y + 7];
const wisp = (x, i) => k.pathOf(Array.from({ length: 25 }, (_, n) => at([x + 0.4 * Math.sin(n * 0.6 + i * 2), CTRL.y + 1.6, CTRL_TOP + 0.4 + (n / 24) * (LZ - CTRL_TOP - 0.6)])));
const heatUnder = `<g data-part="wisps" class="sm-heat" style="opacity:0">${[-4, 0, 4].map((o, i) => `<path d="${wisp(HC[0] + o, i)}"/>`).join("")}</g>`;
const heatOver = `<clipPath id="sm-plate-clip"><path d="${k.planOutline(PLATE, LAB_T, P, 4)}"/></clipPath><g data-part="rings" class="sm-heat" clip-path="url(#sm-plate-clip)" style="opacity:0">${"<path/>".repeat(4)}</g>`;
const packets = `<g data-part="packets" style="opacity:0">${`<circle class="hwf-dot" r="1.7"/>`.repeat(3)}</g>`;

// ---------- paths for each step ----------
const onCtrl = [HC[0], HC[1], CTRL_TOP];
const lanePath = (q) => [
  ...pairLine(q, 0).map(([x, y]) => [x, y, PB]),
  [-3.9, q.mid, SOCK_TOP], [-2.4, q.mid, MT + 0.8], [1.5, q.mid, MT], [CTRL.x, q.mid, MT], [CTRL.x + 0.8, q.mid, CTRL_TOP], [HC[0], q.mid, CTRL_TOP],
];
const DOWN = [PAIRS[1], PAIRS[3], PAIRS[5], PAIRS[7]]; // host → SSD
const nandC = (n) => [n.x + 6, n.y + 9, NAND_TOP];
const PATHS = {
  s01: lanePath(DOWN[3]),
  // the controller, its working memory, then the flash
  s02: [
    onCtrl, [CTRL.x + CTRL.w, HC[1], MT], [DRAM.x, HC[1], MT], [DRAM.x + 4, HC[1], DRAM_TOP], [DRAM.x + DRAM.w, HC[1] + 1.3, DRAM_TOP], [NAND[0].x, NAND[0].y + 9, NAND_TOP], nandC(NAND[0]), nandC(NAND[1]),
  ],
  // 3.3 V fingers → PMIC → inductor, and the rail along the edge to the flash, the second converter and the empty footprints
  s03: [
    [1.5, 19.5, MT], [PMIC.x, 19.5, MT], [PMIC.x + 2, PMIC.y + 2, MT + 0.8], [COILS[0].x + 1.4, COILS[0].y + 1.1, MT + 1.2], [COILS[2].x + 1.6, COILS[2].y + 1.6, MT + 1.2],
    [19.6, 20.2, MT + 0.6], [21, 21.3, MT], [BUCK.x + 1.1, 21.3, MT], [78.4, 21.3, MT], [78.4, HOLDUP[3], MT], [HX + HW - 1.2, HOLDUP[3], MT],
  ],
  // controller → gap pad → copper plate → along the plate to its far end
  s04: [
    onCtrl, [HC[0], HC[1], LZ - 1.1], [HC[0], HC[1], LZ, "hide"], [HC[0], HC[1], LAB_T], [40, 11, LAB_T], [PLATE.x + PLATE.w - 3, 11, LAB_T],
  ],
};

J.write({
  file: "module",
  fig: "Fig 1",
  title: "La carte M.2 sur la carte mère",
  label:
    "Un SSD M.2 2280 vissé à plat sur un morceau de carte mère, en vue éclatée. À gauche, le connecteur M.2, dont le haut est coupé pour montrer les contacts dorés de la carte sous leurs ressorts, et les paires PCI Express qui y arrivent. Sur la carte, de gauche à droite : le régulateur et ses bobines, le contrôleur sous son capot métallique, la DRAM, deux boîtiers de flash, puis quatre emplacements de condensateurs restés vides. À droite, l'entretoise et sa vis soulevée. Au-dessus, la plaque de cuivre et son étiquette, soulevées. Chaque étape allume les pièces qui travaillent et fait courir les données, le courant ou la chaleur entre elles.",
  caption:
    "Un SSD M.2 2280 (22 × 80 mm) dans son connecteur, coupé en haut pour montrer les contacts dorés. La vis et la plaque de cuivre avec son étiquette sont soulevées. Au bout de la carte, quatre emplacements de condensateurs restent vides : c'est la réserve d'énergie des SSD de serveur, qu'un modèle grand public n'a en général pas.",
  body: [board(), socketBack(), standoff(), modulePcb(), holdupPads(), moduleParts(), socketFront(), packets, screw(), heatUnder, spreader(), heatOver],
  paths: PATHS,
  readouts: {
    s01: "4 Kio ≈ 0,5 µs à 7,9 Go/s",
    s02: "1 contrôleur · 1 DRAM · 2 NAND",
    s03: "3,3 V · ≈ 5 à 10 W en écriture",
    s04: "bridage vers 70 à 85 °C",
  },
  holds: { s04: 1.6 },
  anchors: {
    "pcie-link": [-15.2, PAIRS[1].far, PB + 0.5],
    "edge-connector": [1.8, 13, MT],
    "m2-module": [NOTCH[0] - 2.4, NOTCH[1] + 0.2, MT],
    controller: [CTRL.x + 10.6, CTRL.y + 11.4, CTRL_TOP],
    "dram-cache": [DRAM.x + 4, DRAM.y + 6, DRAM_TOP],
    "nand-package": nandC(NAND[1]),
    "power-supply": [COILS[2].x + 1.6, COILS[2].y + 1.6, MT + 1.2],
    "power-loss-protection": [HX + HW / 2, HOLDUP[2], MT],
    thermal: [52, 11, LAB_T],
  },
  extraLive: `
const LANES = ${JSON.stringify(DOWN.slice(0, 3).map((q) => lanePath(q).map((p) => at(p).map((v) => +v.toFixed(1)))))};
const HC = ${JSON.stringify(HC)}, TOPZ = ${LAB_T};
const part = (n) => svg.querySelector('[data-part="' + n + '"]');
const wisps = part("wisps"), rings = part("rings"), packets = part("packets");
const lens = LANES.map((pts) => pts.reduce((a, p, i) => (i ? [...a, a[i - 1] + Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1])] : [0]), []));
let time = 0;
function phaseShow(index) {
  time = 0;
  packets.style.opacity = index === 0 ? "1" : "0";
  wisps.style.opacity = rings.style.opacity = index === 3 ? "1" : "0";
}
function phaseFrame({ index, d, total, dt, calm }) {
  time += dt;
  // the other three lanes carry their share of the bytes at the same time
  if (index === 0) [...packets.children].forEach((el, i) => {
    const acc = lens[i], end = acc[acc.length - 1], f = calm ? 1 - i * 0.12 : Math.min(1, d / total), s = f * end;
    let j = 1; while (j < acc.length - 1 && acc[j] < s) j++;
    const t = (s - acc[j - 1]) / ((acc[j] - acc[j - 1]) || 1), a = LANES[i][j - 1], b = LANES[i][j];
    el.setAttribute("cx", (a[0] + (b[0] - a[0]) * t).toFixed(1)); el.setAttribute("cy", (a[1] + (b[1] - a[1]) * t).toFixed(1));
    el.style.opacity = calm ? "1" : Math.max(0, Math.min(1, d / 12, 1 - (d - total) / 40)).toFixed(2);
  });
  // the heat spreads in the plate, from above the controller
  if (index === 3) {
    [...rings.children].forEach((el, i) => {
      const t = calm ? 0.12 + i * 0.22 : (time * 0.16 + i / 4) % 1;
      el.setAttribute("d", ring(HC[0], HC[1], 3 + t * 46, TOPZ, P, 56));
      el.style.opacity = (0.95 * Math.min(1, t * 8) * (1 - t)).toFixed(2);
    });
    if (!calm) wisps.style.strokeDashoffset = (-time * 14).toFixed(1);
  }
}
`,
  extraCss: `<style>
.hwf-figure .sm-board{--anatomy-top:color-mix(in srgb,var(--anatomy-mid) 11%,var(--anatomy-shade-2))}
.hwf-figure .sm-pcb{--anatomy-top:color-mix(in srgb,var(--anatomy-mid) 34%,var(--anatomy-shade-3));--anatomy-lit-top:color-mix(in srgb,var(--anatomy-lit) 12%,var(--anatomy-lit-shade))}
.hwf-figure .sm-chip{--anatomy-top:var(--anatomy-shade-3);--anatomy-shade-2:var(--anatomy-shade-1)}
.hwf-figure .sm-plastic{--anatomy-top:color-mix(in srgb,var(--anatomy-mid) 32%,var(--anatomy-shade-3))}
.hwf-figure .sm-lid{--anatomy-top:color-mix(in srgb,var(--anatomy-mid) 78%,var(--anatomy-shade-3));--anatomy-shade-2:var(--anatomy-lo);--anatomy-shade-3:var(--anatomy-lo)}
.hwf-figure .sm-metal{--anatomy-top:color-mix(in srgb,var(--anatomy-mid) 70%,var(--anatomy-shade-3));--anatomy-shade-2:var(--anatomy-faint);--anatomy-shade-3:var(--anatomy-lo)}
.hwf-figure .sm-coil{--anatomy-top:color-mix(in srgb,var(--anatomy-mid) 62%,var(--anatomy-shade-3));--anatomy-shade-2:var(--anatomy-faint);--anatomy-shade-3:var(--anatomy-faint)}
.hwf-figure .sm-copper{--anatomy-top:color-mix(in srgb,var(--anatomy-mid) 60%,var(--anatomy-shade-3));--anatomy-shade-2:var(--anatomy-faint);--anatomy-shade-3:var(--anatomy-lo)}
.hwf-figure .sm-label{--anatomy-top:color-mix(in srgb,var(--anatomy-hi) 30%,var(--anatomy-mid))}
.hwf-figure .sm-flap{--anatomy-top:var(--anatomy-lo)}
.hwf-figure .sm-gold{fill:var(--anatomy-hi);opacity:.85;transition:fill .45s}
.hwf-figure .sm-gold.sm-soft{opacity:.35}
.hwf-figure .hwf-card[data-on] .sm-gold{fill:var(--anatomy-lit);opacity:1}
.hwf-figure .hwf-card[data-on] .sm-gold.sm-soft{opacity:.4}
.hwf-figure .sm-ink{fill:var(--anatomy-shade-1);opacity:.8}
.hwf-figure .sm-print{fill:none;stroke:var(--anatomy-shade-1);stroke-width:.7px;opacity:.7}
.hwf-figure .sm-heat path{fill:none;stroke:var(--anatomy-lit);stroke-width:1px;stroke-linecap:round}
.hwf-figure [data-part="wisps"]{stroke-dasharray:9 5}
</style>`,
  en: {
    title: "The M.2 card on the motherboard",
    readouts: {
      s01: "4 KiB ≈ 0.5 µs at 7.9 GB/s",
      s02: "1 controller · 1 DRAM · 2 NAND",
      s03: "3.3 V · ≈ 5 to 10 W while writing",
      s04: "throttling around 70 to 85 °C",
    },
    label:
      "An M.2 2280 SSD screwed flat onto a piece of motherboard, in an exploded view. On the left, the M.2 connector, its top cut away to show the gold contacts of the card under their springs, and the PCI Express pairs that reach it. On the card, from left to right: the regulator and its inductors, the controller under its metal lid, the DRAM, two flash packages, then four capacitor footprints left empty. On the right, the standoff and its screw, lifted. Above, the copper plate and its label, lifted. Each step lights the parts at work and runs the data, the current or the heat between them.",
    caption:
      "An M.2 2280 SSD (22 × 80 mm) in its connector, cut away at the top to show the gold contacts. The screw and the copper plate with its label are lifted. At the end of the card, four capacitor footprints stay empty: they are the energy reserve of server SSDs, which a consumer model usually does not have.",
  },
});
