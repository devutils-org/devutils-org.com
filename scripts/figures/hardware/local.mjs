// Prototype: phase « Dans la maison » (s08–s11) of the devutils hardware journey,
// drawn with the anatomy skill, framed by ./journey.mjs.
// A fibre internet box on a shelf with its top cover off, the patch cord to the
// wall optical outlet (PTO), and the street cabinet with the passive PON splitter.
import { journey } from "../journey.mjs";

// ---------- world ----------
const PLATE = { x: -146, y: -110, w: 322, d: 166, r: 8 };
const PLATE_Z = -12;
const SHELF = { x: -124, y: -64, w: 206, d: 116, r: 3 };
const BOX = { x: -96, y: -44, w: 150, d: 88, r: 8 };
const BOX_H = 20;
const INNER = { x: -94, y: -42, w: 146, d: 84 };
const FLOOR = 2;
const PB = 4.4; // top of the box's board
const RIGHT = BOX.x + BOX.w; // 54
const FRONT = BOX.y + BOX.d; // 44
const WALL = { x: 36, y: -102, w: 74, d: 10, r: 0 };
const WALL_Z1 = 112;
const WALL_FACE = WALL.y + WALL.d; // -92
const PTO = { x: 62, y: WALL_FACE, w: 26, d: 8, r: 2 };
const PTO_Z = [40, 70];
const CAB = { x: 120, y: -104, w: 46, d: 30, r: 2 };
const CAB_FACE = CAB.y + CAB.d; // -70
const CAB_Z1 = 72;

const J = await journey({
  page: "hardware",
  phase: "local",
  fit: [
    ...[[PLATE.x, PLATE.y], [PLATE.x + PLATE.w, PLATE.y], [PLATE.x, PLATE.y + PLATE.d], [PLATE.x + PLATE.w, PLATE.y + PLATE.d]].map(([x, y]) => [x, y, PLATE_Z - 8]),
    [WALL.x, WALL.y, WALL_Z1], [WALL.x + WALL.w, WALL.y, WALL_Z1], [CAB.x + CAB.w, CAB.y, 104],
  ],
  azimuth: 42,
  elevation: 32,
});
const { k, P, at, S, L, D, poly, card, centre } = J;
const depth = (x, y, z = 0) => k.depthOf([x, y, z], P);

// ---------- helpers ----------
function chip(plan, h, z, tone = "mid", pins = 0) {
  const out = [S(k.slabOf(plan, z, h, P, 2, 0.3), { tone, crease: "faint" })];
  out.push(D([at([plan.x + 1.4, plan.y + 1.4, z + h])], { size: 0.4, tone: "lo" }));
  if (pins) {
    const xs = Array.from({ length: pins }, (_, i) => plan.x + ((i + 1) * plan.w) / (pins + 1));
    const ys = Array.from({ length: pins }, (_, i) => plan.y + ((i + 1) * plan.d) / (pins + 1));
    out.push(D([...xs.map((x) => at([x, plan.y + plan.d + 0.7, PB])), ...ys.map((y) => at([plan.x + plan.w + 0.7, y, PB]))], { size: 0.32, tone: "lo" }));
  }
  return out.join("");
}
const trace = (pts, z = PB) => poly(pts.map(([x, y]) => [x, y, z]));
function bus(points, count, gap, axis = "y") {
  // parallel copies of one polyline, offset in y (axis "y") or x (axis "x")
  return Array.from({ length: count }, (_, i) => trace(points.map(([x, y]) => (axis === "y" ? [x, y + i * gap] : [x + i * gap, y])))).join("");
}

// ---------- bench, shelf, wall ----------
function bench() {
  const out = [`<path class="iso-halo" d="${k.haloOf(PLATE, PLATE_Z - 8, 8, P)}"/>`];
  for (const [x, y] of k.corners(PLATE, 22).sort((a, b) => depth(...a) - depth(...b))) {
    out.push(S(k.cylinder(x, y, 7, PLATE_Z - 8 - 4, 1.6, P, 28), { tone: "lo" }));
    out.push(S(k.cylinder(x, y, 5.4, PLATE_Z - 8 - 2.4, 2.4, P, 28), { tone: "mid" }));
  }
  out.push(S(k.slabOf(PLATE, PLATE_Z - 8, 8, P, 8, 1.4), { tone: "mid" }));
  out.push(L(k.planOutline(k.insetPlan(PLATE, 5), PLATE_Z, P), { tone: "lo" }));
  const screws = k.corners(PLATE, 10);
  out.push(L(screws.map(([x, y]) => k.ring(x, y, 2.2, PLATE_Z, P, 16)).join(""), { tone: "lo" }));
  out.push(D(screws.map(([x, y]) => at([x, y, PLATE_Z])), { size: 0.5 }));
  // ruler strip along the front edge
  const strip = { x: PLATE.x + 18, y: PLATE.y + PLATE.d - 12, w: 120, d: 6, r: 1 };
  out.push(S(k.slabOf(strip, PLATE_Z, 0.6, P, 3), { tone: "lo", crease: "none" }));
  const ticks = k.topTicks(strip.x + 4, strip.x + strip.w - 4, 5, 5, strip.y + 0.8, PLATE_Z + 0.6, [2, 3.6], P);
  out.push(L(ticks.minor, { tone: "lo" }), L(ticks.major, { tone: "mid" }));
  return out.join("");
}

function wall() {
  const out = [S(k.slabOf(WALL, PLATE_Z, WALL_Z1 - PLATE_Z, P, 1, 0.6), { tone: "mid" })];
  // section hatch on the cut top of the wall
  const hatch = [];
  for (let x = WALL.x + 4; x < WALL.x + WALL.w; x += 5) hatch.push(k.lineOnTop([x, WALL.y + 1], [x - 4, WALL.y + WALL.d - 1], WALL_Z1, P));
  out.push(L(hatch.join(""), { tone: "faint" }));
  // skirting board
  out.push(S(k.slabOf({ x: WALL.x, y: WALL_FACE, w: WALL.w, d: 2, r: 0 }, PLATE_Z, 10, P, 1, 0.3), { tone: "lo" }));
  // drop cable up the wall face (drawn before the outlet so the outlet covers its foot)
  out.push(card("fiber", L(poly([[75, WALL_FACE + 0.1, 70], [75, WALL_FACE + 0.1, 92], [78, WALL_FACE + 0.1, 96], [WALL.x + WALL.w, WALL_FACE + 0.1, 96]]), { tone: "mid", className: "hwf-cord" })));
  // cable clips along it
  out.push(D([at([75, WALL_FACE + 0.2, 82]), at([92, WALL_FACE + 0.2, 96]), at([104, WALL_FACE + 0.2, 96])], { size: 0.6, tone: "hi" }));
  // the optical outlet (PTO)
  const pto = [S(k.slabOf(PTO, PTO_Z[0], PTO_Z[1] - PTO_Z[0], P, 3, 0.6), { tone: "hi", crease: "lo" })];
  const face = PTO.y + PTO.d;
  pto.push(L(poly([[PTO.x + 4, face, 62], [PTO.x + PTO.w - 4, face, 62], [PTO.x + PTO.w - 4, face, 66], [PTO.x + 4, face, 66]], true), { tone: "lo" }));
  pto.push(L(poly([[PTO.x + 6, face, 64], [PTO.x + 16, face, 64]]), { tone: "lo", free: true }));
  // SC/APC adapter at the bottom of the outlet face, with the patch cord connector in it
  pto.push(S(k.slabOf({ x: 71, y: face, w: 8, d: 2, r: 0.6 }, 43, 8, P, 2), { tone: "mid" }));
  pto.push(S(k.slabOf({ x: 72, y: face + 2, w: 6, d: 8, r: 0.8 }, 44, 6, P, 2, 0.3), { tone: "mid" }));
  pto.push(S(k.slabOf({ x: 73, y: face + 10, w: 4, d: 4, r: 1 }, 45, 4, P, 3), { tone: "lo" }));
  pto.push(D([at([PTO.x + 3, face, PTO_Z[1] - 3]), at([PTO.x + PTO.w - 3, face, PTO_Z[0] + 3])], { size: 0.5 }));
  out.push(card("fiber", pto.join("")));
  return out.join("");
}

function shelf() {
  const out = [`<path class="iso-halo" d="${k.haloOf(SHELF, -5, 5, P)}"/>`];
  for (const [x, y] of k.corners(SHELF, 9).sort((a, b) => depth(...a) - depth(...b))) out.push(S(k.cylinder(x, y, 2.6, PLATE_Z, 7, P, 20), { tone: "lo" }));
  out.push(S(k.slabOf(SHELF, -5, 5, P, 3, 0.8), { tone: "mid" }));
  out.push(L(k.planOutline(k.insetPlan(SHELF, 4), 0, P, 3), { tone: "faint" }));
  return out.join("");
}

// ---------- the box ----------
const ANT = [
  { plan: { x: -80, y: -40.5, w: 16, d: 1.4, r: 0.2 }, face: "y" },
  { plan: { x: -44, y: -40.5, w: 16, d: 1.4, r: 0.2 }, face: "y" },
  { plan: { x: -92.5, y: -8, w: 1.4, d: 16, r: 0.2 }, face: "x" },
  { plan: { x: -92.5, y: 18, w: 1.4, d: 16, r: 0.2 }, face: "x" },
];
const ANT_H = 14;
const RADIO = [{ x: -78, y: -27, w: 18, d: 15, r: 0.8 }, { x: -78, y: 6, w: 18, d: 15, r: 0.8 }];
const SOC = { x: -46, y: -14, w: 24, d: 24, r: 1.2 };
const DIE = { x: -40, y: -8, w: 12, d: 12, r: 0.5 };
const RAMC = [{ x: -15, y: -16, w: 10, d: 11, r: 0.5 }, { x: -15, y: 4, w: 10, d: 11, r: 0.5 }];
const FLASH = { x: -14, y: 22, w: 8, d: 6, r: 0.5 };
const XTAL = { x: -34, y: 17, w: 7, d: 3, r: 1.5 };
const SW = { x: 4, y: 12, w: 14, d: 14, r: 0.8 };
const MAG = Array.from({ length: 4 }, (_, i) => ({ x: 26, y: 11 + i * 7.6, w: 7, d: 5.4, r: 0.4 }));
const JACK = Array.from({ length: 4 }, (_, i) => ({ x: 38, y: 10 + i * 7.6, w: 16, d: 7, r: 0.4 }));
const ONT = { x: 6, y: -37, w: 26, d: 16, r: 0.8 };
const BOSA = { x: 33, y: -32, w: 10, d: 6, r: 2.4 };
const SC_IN = { x: 44, y: -32.5, w: 10, d: 7, r: 0.6 };
const SC_Z = PB + 4.2; // centre height of the fibre port
const VRM = [{ x: 30, y: -14, w: 6, d: 6, r: 0.8 }, { x: 30, y: -5, w: 6, d: 6, r: 0.8 }];

function boxShell() {
  const out = [`<path class="iso-halo" d="${k.haloOf(BOX, 0, BOX_H, P)}"/>`];
  out.push(card("internet-box", S(k.slabOf(BOX, 0, BOX_H, P, 8, 1.2), { tone: "mid" })));
  out.push(`<path class="hwf-bay" d="${poly(k.roundedPlan({ ...INNER, r: 0 }, 1).map(([x, y]) => [x, y, FLOOR]), true)}"/>`);
  out.push(`<path class="iso-shade" data-shade="1" d="${poly([[INNER.x, INNER.y, FLOOR], [INNER.x + INNER.w, INNER.y, FLOOR], [INNER.x + INNER.w, INNER.y, BOX_H], [INNER.x, INNER.y, BOX_H]], true)}"/>`);
  out.push(`<path class="iso-shade" data-shade="2" d="${poly([[INNER.x, INNER.y, FLOOR], [INNER.x, INNER.y + INNER.d, FLOOR], [INNER.x, INNER.y + INNER.d, BOX_H], [INNER.x, INNER.y, BOX_H]], true)}"/>`);
  out.push(card("internet-box", L(poly([[INNER.x, INNER.y, BOX_H], [INNER.x + INNER.w, INNER.y, BOX_H]]) + poly([[INNER.x, INNER.y, BOX_H], [INNER.x, INNER.y + INNER.d, BOX_H]]), { tone: "lo" })));
  out.push(L(poly([[INNER.x, INNER.y, FLOOR], [INNER.x, INNER.y, BOX_H]]), { tone: "faint" }));
  // ventilation slots in the back wall
  out.push(L(Array.from({ length: 16 }, (_, i) => poly([[-20 + i * 4, INNER.y, 9], [-20 + i * 4, INNER.y, 17]])).join(""), { tone: "faint" }));
  return out.join("");
}

function boxWalls() {
  // front and right walls, redrawn over the board (concave L outline)
  const r = BOX.r;
  const ring = [[RIGHT, BOX.y + r], [RIGHT, FRONT - r]];
  for (let s = 1; s <= 8; s++) { const a = (s / 8) * (Math.PI / 2); ring.push([RIGHT - r + Math.cos(a) * r, FRONT - r + Math.sin(a) * r]); }
  ring.push([BOX.x + r, FRONT]);
  for (let s = 1; s <= 8; s++) { const a = Math.PI / 2 + (s / 8) * (Math.PI / 2); ring.push([BOX.x + r + Math.cos(a) * r, FRONT - r + Math.sin(a) * r]); }
  ring.push([INNER.x, FRONT - r], [INNER.x, INNER.y + INNER.d], [INNER.x + INNER.w, INNER.y + INNER.d], [INNER.x + INNER.w, BOX.y + r]);
  const out = [card("internet-box", S(k.extrude(ring, 0, BOX_H, P, { convex: false, bevel: 1.2 }), { tone: "mid" }))];
  // front: status LEDs, power button, engraved line
  out.push(D([-80, -74, -68, -62].map((x) => at([x, FRONT, 13])), { size: 0.7, tone: "hi" }));
  out.push(L(poly(k.circleRing(36, 13, 3, 20).map(([x, z]) => [x, FRONT, z]), true), { tone: "lo" }));
  out.push(L(poly([[BOX.x + r, FRONT, 6], [RIGHT - r, FRONT, 6]]), { tone: "faint" }));
  // right side: the ports
  const side = RIGHT + 0.05;
  const slot = (y0, y1, z0, z1, rr) => k.pathOf(k.roundedPlan({ x: y0, y: z0, w: y1 - y0, d: z1 - z0, r: rr }, 4).map(([u, z]) => at([side, u, z])), true);
  out.push(L(Array.from({ length: 10 }, (_, i) => poly([[side, -40 + i * 2.2, 13], [side, -40 + i * 2.2, 17]])).join(""), { tone: "faint" }));
  // DC jack
  out.push(card("psu", L(slot(-13, -5, 6, 13, 3.5), { tone: "mid" }) + D([at([side, -9, 9.5])], { size: 0.6 })));
  return out.join("");
}

function portsOutside() {
  const out = [];
  // RJ45 jacks: metal fronts proud of the right wall
  JACK.forEach((j, i) => {
    const front = { x: RIGHT, y: j.y, w: 3, d: j.d, r: 0.3 };
    out.push(card("ethernet-phy", S(k.slabOf(front, PB + 0.4, 8.4, P, 1, 0.2), { tone: "mid" })));
    const fx = RIGHT + 3.05;
    out.push(L(k.pathOf([[j.y + 1, PB + 1.6], [j.y + j.d - 1, PB + 1.6], [j.y + j.d - 1, PB + 6.4], [j.y + j.d / 2 + 1.2, PB + 6.4], [j.y + j.d / 2 + 1.2, PB + 7.6], [j.y + j.d / 2 - 1.2, PB + 7.6], [j.y + j.d / 2 - 1.2, PB + 6.4], [j.y + 1, PB + 6.4]].map(([u, z]) => at([fx, u, z])), true), { tone: "lo" }));
    out.push(D([at([fx, j.y + 1.4, PB + 7.6]), at([fx, j.y + j.d - 1.4, PB + 7.6])], { size: 0.45, tone: i === 0 ? "hi" : "lo" }));
  });
  // SC/APC adapter and the plugged patch cord connector
  out.push(card("fiber", S(k.slabOf({ x: RIGHT, y: SC_IN.y, w: 5, d: SC_IN.d, r: 0.6 }, SC_Z - 4, 8, P, 2, 0.3), { tone: "mid" })));
  out.push(card("fiber", S(k.slabOf({ x: RIGHT + 5, y: SC_IN.y + 0.5, w: 10, d: 6, r: 0.8 }, SC_Z - 3, 6, P, 2, 0.3), { tone: "hi", crease: "lo" }) + S(k.slabOf({ x: RIGHT + 15, y: SC_IN.y + 1.5, w: 6, d: 4, r: 1.6 }, SC_Z - 2, 4, P, 3), { tone: "lo" })));
  return out.join("");
}

function antenna({ plan, face }) {
  const out = [S(k.slabOf(plan, PB, ANT_H, P, 1, 0.2), { tone: "mid", crease: "faint" })];
  // meander trace printed on the side that faces the room
  const pts = [];
  if (face === "y") {
    const y = plan.y + plan.d + 0.05;
    for (let i = 0; i <= 6; i++) { const x = plan.x + 2 + i * 2; pts.push([x, y, PB + (i % 2 ? 3 : 12)], [x + 2 * (i < 6), y, PB + (i % 2 ? 3 : 12)]); }
  } else {
    const x = plan.x + plan.w + 0.05;
    for (let i = 0; i <= 6; i++) { const y = plan.y + 2 + i * 2; pts.push([x, y, PB + (i % 2 ? 3 : 12)], [x, y + 2 * (i < 6), PB + (i % 2 ? 3 : 12)]); }
  }
  out.push(L(poly(pts), { tone: "lo" }));
  return card("access-point", out.join(""));
}

function radio(plan) {
  const out = [chip({ ...plan, r: 0.6 }, 0.6, PB, "lo")];
  out.push(S(k.slabOf(k.insetPlan(plan, 1), PB + 0.6, 1.6, P, 2, 0.3), { tone: "hi", crease: "lo" }));
  out.push(L(Array.from({ length: 3 }, (_, i) => k.lineOnTop([plan.x + 3, plan.y + 4 + i * 3], [plan.x + plan.w - 3, plan.y + 4 + i * 3], PB + 2.2, P)).join(""), { tone: "faint" }));
  out.push(D(k.corners(plan, 2.4).map(([x, y]) => at([x, y, PB + 2.2])), { size: 0.35, tone: "lo" }));
  return card("access-point wifi", out.join(""));
}

function board() {
  const out = [];
  const pcb = { x: -92, y: -40, w: 142, d: 80, r: 2 };
  out.push(S(k.slabOf(pcb, FLOOR + 1, PB - FLOOR - 1, P, 2, 0.4), { tone: "lo", crease: "faint" }));
  const screws = [[-88, -36], [46, -36], [-88, 36], [46, 37], [-20, -36]];
  out.push(L(screws.map(([x, y]) => k.ring(x, y, 2.2, PB, P, 16)).join(""), { tone: "lo" }));
  out.push(D(screws.map(([x, y]) => at([x, y, PB])), { size: 0.45 }));

  // traces
  out.push(card("access-point", L(trace([[-72, -27], [-72, -39]]) + trace([[-64, -27], [-64, -33], [-36, -33], [-36, -39]]) + trace([[-78, 10], [-84, 10], [-84, 0], [-91, 0]]) + trace([[-78, 16], [-84, 16], [-84, 26], [-91, 26]]), { tone: "faint" })));
  out.push(card("router", L(bus([[-60, -12.5], [-46, -12.5]], 2, 1.6) + bus([[-60, 7], [-46, 7]], 2, 1.6), { tone: "faint" })));
  out.push(card("ram", L(bus([[-22, -13], [-15, -13]], 3, 1.8) + bus([[-22, 6], [-15, 6]], 3, 1.8), { tone: "faint" })));
  out.push(card("switch", L(bus([[-22, -2], [-1, -2], [-1, 12]], 2, 1.6, "x") , { tone: "faint" })));
  out.push(card("internet-box", L(bus([[-31, -14], [-31, -29], [ONT.x, -29]], 2, 1.6, "x"), { tone: "faint" })));
  out.push(L(MAG.map((m) => trace([[SW.x + SW.w, m.y + 2.7], [m.x, m.y + 2.7]])).join(""), { tone: "faint" }));

  const items = [];
  const add = (x, y, svg) => items.push({ key: depth(x, y), svg });
  ANT.forEach((a) => add(a.plan.x + a.plan.w / 2, a.plan.y + a.plan.d / 2, antenna(a)));
  RADIO.forEach((r) => add(r.x + 9, r.y + 7, radio(r)));
  add(SOC.x + 12, SOC.y + 12, card("router soc", chip(SOC, 1.2, PB, "lo", 6)) + card("soc router", S(k.slabOf(DIE, PB + 1.2, 1, P, 2, 0.3), { tone: "hi", crease: "lo" }) + L(k.planOutline(k.insetPlan(DIE, 2), PB + 2.2, P, 1), { tone: "faint" })));
  RAMC.forEach((r) => add(r.x + 5, r.y + 5, card("ram", chip(r, 1.2, PB, "mid", 4))));
  add(FLASH.x + 4, FLASH.y + 3, card("nand-flash", chip(FLASH, 1.1, PB, "mid", 3)));
  add(XTAL.x + 3, XTAL.y + 1, card("clock", S(k.slabOf(XTAL, PB, 1.4, P, 4), { tone: "mid" })));
  add(SW.x + 7, SW.y + 7, card("switch", chip(SW, 1.2, PB, "mid", 5) + L(k.planOutline(k.insetPlan(SW, 3), PB + 1.2, P, 1), { tone: "faint" })));
  MAG.forEach((m) => add(m.x + 3, m.y + 3, card("ethernet-phy", S(k.slabOf(m, PB, 3, P, 1, 0.3), { tone: "mid" }))));
  JACK.forEach((j) => add(j.x + 8, j.y + 3, card("ethernet-phy", S(k.slabOf(j, PB, 8.4, P, 1, 0.3), { tone: "mid" }))));
  add(ONT.x + 13, ONT.y + 8, card("internet-box", S(k.slabOf(ONT, PB, 0.8, P, 2), { tone: "lo" }) + S(k.slabOf(k.insetPlan(ONT, 1.2), PB + 0.8, 2.4, P, 2, 0.3), { tone: "hi", crease: "lo" }) + L([0, 1, 2, 3].map((i) => k.lineOnTop([ONT.x + 4 + i * 5, ONT.y + 3], [ONT.x + 4 + i * 5, ONT.y + ONT.d - 3], PB + 3.2, P)).join(""), { tone: "faint" })));
  add(BOSA.x + 5, BOSA.y + 3, card("internet-box fiber", S(k.slabOf(BOSA, PB + 1, 6, P, 4, 0.3), { tone: "mid" }) + `<g data-part="laser">${D([at([BOSA.x + BOSA.w, BOSA.y + 3, PB + 4])], { size: 0.9, tone: "hi" })}</g>`));
  add(SC_IN.x + 5, SC_IN.y + 3, card("fiber", S(k.slabOf(SC_IN, SC_Z - 4, 8, P, 2, 0.3), { tone: "mid" })));
  VRM.forEach((v) => add(v.x + 3, v.y + 3, card("vrm", S(k.slabOf(v, PB, 4, P, 2, 0.4), { tone: "mid" }) + L(k.planOutline(k.insetPlan(v, 1.4), PB + 4, P, 2), { tone: "faint" }))));
  for (const [x, y] of [[40, -13], [40, -9], [40, -5], [-54, -20], [-54, 22], [-4, 20], [22, 30]]) {
    add(x, y, S(k.cylinder(x, y, 1.2, PB, 2.4, P, 14), { tone: "mid" }) + D([at([x, y, PB + 2.4])], { size: 0.3, tone: "lo" }));
  }
  // the DC jack body inside
  add(46, -9, card("psu", S(k.slabOf({ x: 42, y: -14, w: 10, d: 10, r: 0.8 }, PB, 8, P, 2, 0.3), { tone: "lo" })));
  items.sort((a, b) => a.key - b.key);
  out.push(...items.map((i) => i.svg));
  return out.join("");
}

// ---------- outside the box ----------
const CORD = [[RIGHT + 21, -30.5, SC_Z], [RIGHT + 26, -30.5, SC_Z - 0.5], [RIGHT + 28.5, -36, 3], [RIGHT + 28.5, -56, 2.4], [76, -66, 10], [75, -70, 24], [75, -74, 36], [75, WALL_FACE + 14, 44], [75, WALL_FACE + 14, 47]];
function patchCord() {
  return card("fiber", L(poly(CORD), { tone: "mid", className: "hwf-cord" }));
}
function powerBrick() {
  const brick = { x: 60, y: 14, w: 16, d: 26, r: 3 };
  const out = [`<path class="iso-halo" d="${k.haloOf(brick, 0, 9, P)}"/>`];
  out.push(L(poly([[RIGHT + 0.1, -9, 9.5], [RIGHT + 6, -9, 9.5], [RIGHT + 9, -4, 3], [66, 6, 0.8], [68, 14, 0.8]]), { tone: "mid", className: "hwf-cord" }));
  out.push(S(k.slabOf(brick, 0, 9, P, 4, 0.8), { tone: "mid" }));
  out.push(L(k.planOutline(k.insetPlan(brick, 3), 9, P, 3), { tone: "faint" }));
  out.push(L(poly([[brick.x + 4, brick.y + 8, 9], [brick.x + 12, brick.y + 8, 9]]) + poly([[brick.x + 4, brick.y + 11, 9], [brick.x + 9, brick.y + 11, 9]]), { tone: "lo", free: true }));
  // mains lead off the back of the shelf
  out.push(L(poly([[68, brick.y + brick.d, 3], [70, brick.y + brick.d + 6, 1], [78, 50, 0.5], [SHELF.x + SHELF.w, 50, 0.4]]), { tone: "mid", className: "hwf-cord" }));
  return card("psu", out.join(""));
}

function cabinet() {
  const out = [`<path class="iso-halo" d="${k.haloOf(CAB, PLATE_Z, CAB_Z1 - PLATE_Z, P)}"/>`];
  out.push(S(k.slabOf({ ...k.insetPlan(CAB, -2), r: 2 }, PLATE_Z, 4, P, 2, 0.5), { tone: "lo" }));
  out.push(S(k.slabOf(CAB, PLATE_Z + 4, CAB_Z1 - PLATE_Z - 4, P, 3, 0.8), { tone: "mid" }));
  out.push(S(k.slabOf({ ...k.insetPlan(CAB, -1.4), r: 2 }, CAB_Z1, 2.4, P, 3, 0.4), { tone: "mid" }));
  const f = CAB_FACE + 0.05;
  const onFace = (pts, closed) => poly(pts.map(([x, z]) => [x, f, z]), closed);
  // the open frame: cassette rail, splitter cassette, patch panel
  out.push(L(onFace([[CAB.x + 3, PLATE_Z + 8], [CAB.x + CAB.w - 3, PLATE_Z + 8], [CAB.x + CAB.w - 3, CAB_Z1 - 4], [CAB.x + 3, CAB_Z1 - 4]], true), { tone: "lo" }));
  out.push(`<path class="hwf-bay" d="${onFace([[CAB.x + 3.6, PLATE_Z + 8.6], [CAB.x + CAB.w - 3.6, PLATE_Z + 8.6], [CAB.x + CAB.w - 3.6, CAB_Z1 - 4.6], [CAB.x + 3.6, CAB_Z1 - 4.6]], true)}"/>`);
  // the PON splitter cassette and its fan of 32 output fibres down to the patch panel
  const cas = [CAB.x + 12, 40, CAB.x + CAB.w - 12, 50];
  const split = [];
  split.push(`<path class="hwf-cassette" d="${onFace([[cas[0], cas[1]], [cas[2], cas[1]], [cas[2], cas[3]], [cas[0], cas[3]]], true)}"/>`);
  split.push(L(onFace([[cas[0], cas[1]], [cas[2], cas[1]], [cas[2], cas[3]], [cas[0], cas[3]]], true), { tone: "mid" }));
  split.push(L(onFace([[cas[0] + 2, cas[3] - 3], [cas[0] + 10, cas[3] - 3]]), { tone: "lo", free: true }));
  const fan = [];
  for (let i = 0; i < 32; i++) {
    const col = i % 8, row = Math.floor(i / 8);
    const tx = CAB.x + 8 + col * 4.3, tz = 26 - row * 4.4;
    const sx = cas[0] + 2 + (i / 31) * (cas[2] - cas[0] - 4);
    fan.push(onFace([[sx, cas[1]], [sx, cas[1] - 3], [tx, tz + 1.6], [tx, tz + 0.8]]));
  }
  split.push(L(fan.join(""), { tone: "faint" }));
  // input fibre from the top gland into the cassette
  split.push(L(onFace([[CAB.x + 34, CAB_Z1 - 4.6], [CAB.x + 34, 60], [cas[0] + (cas[2] - cas[0]) / 2, cas[3] + 3], [cas[0] + (cas[2] - cas[0]) / 2, cas[3]]]), { tone: "mid" }));
  out.push(card("fiber", split.join("")));
  // patch panel ports (subscribers), the one from this home lit
  const ports = [];
  for (let i = 0; i < 32; i++) { const col = i % 8, row = Math.floor(i / 8); ports.push([CAB.x + 8 + col * 4.3, 26 - row * 4.4]); }
  out.push(L(ports.map(([x, z]) => onFace([[x - 1.4, z - 1.4], [x + 1.4, z - 1.4], [x + 1.4, z + 1.4], [x - 1.4, z + 1.4]], true)).join(""), { tone: "lo" }));
  out.push(card("fiber", D([at([ports[3][0], f, ports[3][1]])], { size: 0.9, tone: "hi" })));
  // drop from the house: top-left gland down to its port
  out.push(card("fiber", L(onFace([[CAB.x + 10, CAB_Z1 - 4.6], [CAB.x + 10, 36], [ports[3][0], 30], [ports[3][0], ports[3][1] + 1.4]]), { tone: "mid" })));
  // glands on the roof
  for (const x of [CAB.x + 10, CAB.x + 34]) {
    out.push(S(k.cylinder(x, CAB.y + CAB.d - 6, 2.6, CAB_Z1 + 2.4, 2.4, P, 18), { tone: "mid" }));
    out.push(L(k.knurl(x, CAB.y + CAB.d - 6, 2.6, CAB_Z1 + 2.4, CAB_Z1 + 4.8, 10, P), { tone: "lo" }));
  }
  // feeder fibre leaving toward the exchange, fading out
  out.push(card("fiber", k.fadeLineSvg([at([CAB.x + 34, CAB.y + CAB.d - 6, CAB_Z1 + 4.8]), at([CAB.x + 34, CAB.y + CAB.d - 6, 90]), at([CAB.x + 40, CAB.y + CAB.d - 10, 100]), at([CAB.x + 52, CAB.y + CAB.d - 18, 104])], { fade: [0, 18], tone: "mid" })));
  // drop arriving from the house over the top-left gland
  out.push(card("fiber", L(poly([[WALL.x + WALL.w, WALL_FACE + 0.1, 96], [CAB.x + 4, CAB.y + CAB.d - 6, 90], [CAB.x + 10, CAB.y + CAB.d - 6, 84], [CAB.x + 10, CAB.y + CAB.d - 6, CAB_Z1 + 4.8]]), { tone: "mid", className: "hwf-cord" })));
  // lock and hinges on the cabinet side
  out.push(D([at([CAB.x + CAB.w, CAB.y + 10, 40]), at([CAB.x + CAB.w, CAB.y + 10, 10])], { size: 0.6 }));
  return out.join("");
}

// ---------- pulse paths ----------
const antTop = (a) => [a.plan.x + a.plan.w / 2 + (a.face === "x" ? 1 : 0), a.plan.y + a.plan.d / 2 + (a.face === "y" ? 1 : 0), PB + 9];
const radioC = (r) => [r.x + 9, r.y + 7.5, PB + 2.2];
const dieC = [DIE.x + 6, DIE.y + 6, PB + 2.2];
const ontC = [ONT.x + 13, ONT.y + 8, PB + 3.2];
const AIR = [-150, 40, 40];
const PATHS = {
  s08: [AIR, [-130, 26, 34], antTop(ANT[3]), [-91, 26, PB], [-84, 26, PB], [-84, 16, PB], radioC(RADIO[1]), [-84, 16, PB], [-84, 26, PB], antTop(ANT[3]), [-130, 26, 34], AIR],
  s09: [radioC(RADIO[1]), [-60, 7, PB], [-46, 7, PB], dieC, [-22, -13, PB], [RAMC[0].x + 5, RAMC[0].y + 5, PB + 1.2], [-22, -13, PB], dieC, [-31, -14, PB], [-31, -29, PB], [ONT.x, -29, PB], ontC],
  s10: [ontC, [BOSA.x + 5, BOSA.y + 3, PB + 7], [BOSA.x + BOSA.w, BOSA.y + 3, PB + 4], [SC_IN.x + 5, -29, SC_Z], [RIGHT + 21, -30.5, SC_Z], ...CORD.slice(1, 4)],
  s11: [...CORD.slice(3), [75, WALL_FACE + 4, 50], [75, WALL_FACE, 70], [75, WALL_FACE + 0.1, 92], [78, WALL_FACE + 0.1, 96], [WALL.x + WALL.w, WALL_FACE + 0.1, 96], [CAB.x + 4, CAB.y + CAB.d - 6, 90], [CAB.x + 10, CAB.y + CAB.d - 6, 84], [CAB.x + 10, CAB.y + CAB.d - 6, CAB_Z1 + 4], [CAB.x + 10, CAB_FACE, CAB_Z1 - 4.6, "hide"], [CAB.x + 10, CAB_FACE, CAB_Z1 - 6, "show"], [CAB.x + 10, CAB_FACE, 36], [CAB.x + 8 + 3 * 4.3, CAB_FACE, 30], [CAB.x + 8 + 3 * 4.3, CAB_FACE, 27.4], [CAB.x + 23, CAB_FACE, 37], [CAB.x + 23, CAB_FACE, 45], [CAB.x + 23, CAB_FACE, 53], [CAB.x + 34, CAB_FACE, 60], [CAB.x + 34, CAB_FACE, CAB_Z1 - 4.6], [CAB.x + 34, CAB.y + CAB.d - 6, 90], [CAB.x + 40, CAB.y + CAB.d - 10, 100]],
};
const READOUT = {
  s08: "≈ dizaines de µs · trame + accusé",
  s09: "≈ µs · routage + NAT",
  s10: "≈ 1 µs + attente du créneau PON",
  s11: "≈ 5 µs par km de fibre",
};

J.write({
  en: {"title": "In the home", "readouts": {"s08": "≈ tens of µs · frame + ack", "s09": "≈ µs · routing + NAT", "s10": "≈ 1 µs + wait for the PON slot", "s11": "≈ 5 µs per km of fibre"}, "label": "A fibre internet box on a shelf, its cover removed: four Wi-Fi antennas standing along the walls and their two radio chips, the SoC that routes and does NAT, the RAM, the flash, the switch and its four RJ45 ports, the ONT module with its laser and SC optical port. A fibre cord runs from the box to the optical wall outlet, the fibre climbs the wall to an open street cabinet where a passive splitter joins 32 homes.", "caption": "A fibre box with its cover removed. The access point catches the Wi-Fi frame and acknowledges it, the SoC routes it and swaps the private address for the public one (NAT), the ONT turns it into laser pulses in the fibre, which runs through the wall outlet and the passive splitter of the street cabinet before leaving for the provider's exchange."},
  file: "local",
  fig: "Fig 2",
  title: "Dans la maison",
  label:
    "Une box fibre posée sur une étagère, le capot retiré : quatre antennes Wi-Fi debout le long des parois et leurs deux puces radio, le SoC qui route et fait le NAT, la RAM, la flash, le switch et ses quatre prises RJ45, le module ONT avec son laser et sa prise optique SC. Un cordon de fibre va de la box à la prise optique murale, la fibre monte le long du mur jusqu'à une armoire de rue ouverte où un coupleur passif réunit 32 logements.",
  caption:
    "Une box fibre dont le capot est retiré. Le point d'accès capte la trame Wi-Fi et l'acquitte, le SoC la route et remplace l'adresse privée par l'adresse publique (NAT), l'ONT la code en impulsions laser dans la fibre, qui passe par la prise murale puis par le coupleur passif de l'armoire de rue avant de partir vers le central du fournisseur.",
  body: [bench(), wall(), shelf(), boxShell(), board(), boxWalls(), portsOutside(), patchCord(), powerBrick(), cabinet(), `<g data-part="waves" style="opacity:0">${[0, 1, 2].map(() => `<ellipse class="hwf-wave" cx="0" cy="0" rx="1" ry="1"/>`).join("")}</g>`],
  paths: PATHS,
  readouts: READOUT,
  holds: { s08: 1.2, s11: 1.2 },
  anchors: {
    "access-point": [ANT[2].plan.x + 0.7, ANT[2].plan.y + 8, PB + ANT_H],
    wifi: radioC(RADIO[0]),
    "internet-box": [BOX.x + 30, FRONT, BOX_H],
    router: [SOC.x + 3, SOC.y + SOC.d - 3, PB + 1.2],
    soc: dieC,
    ram: [RAMC[0].x + 5, RAMC[0].y + 5, PB + 1.2],
    "nand-flash": [FLASH.x + 4, FLASH.y + 3, PB + 1.1],
    clock: [XTAL.x + 3.5, XTAL.y + 1.5, PB + 1.4],
    switch: [SW.x + 7, SW.y + 7, PB + 1.2],
    "ethernet-phy": [RIGHT + 3, JACK[3].y + 3.5, PB + 8.8],
    vrm: [VRM[0].x + 3, VRM[0].y + 3, PB + 4],
    psu: [68, 27, 9],
    fiber: [75, -70, 24],
  },
  extraLive: `
const ANTP = ${JSON.stringify(at(antTop(ANT[3])))};
const waves = svg.querySelector('[data-part="waves"]');
const waveEls = [...waves.children];
const laser = svg.querySelector('[data-part="laser"]');
function phaseShow(index) { laser.toggleAttribute("data-on", index === 2); }
function phaseFrame({ index, d, total, speed, calm }) {
  // step 1: the Wi-Fi frame arrives as rings closing on the antenna, the acknowledgement leaves as rings opening
  const on = index === 0;
  waves.style.opacity = on ? "1" : "0";
  if (!on) return;
  const half = total / 2;
  waveEls.forEach((el, i) => {
    const phase = calm ? 0.4 + i * 0.2 : (((d / speed) * 1.1 + i / 3) % 1);
    const incoming = calm || d < half;
    const t = incoming ? 1 - phase : phase;
    el.setAttribute("cx", ANTP[0]); el.setAttribute("cy", ANTP[1]);
    el.setAttribute("rx", (6 + t * 110).toFixed(1)); el.setAttribute("ry", (4 + t * 64).toFixed(1));
    el.style.opacity = (incoming ? phase : 1 - phase) * 0.8 + "";
  });
}
`,
  extraCss: `<style>
.hwf-bay{fill:var(--anatomy-shade-1)}
.hwf-cassette{fill:var(--anatomy-shade-3)}
.hwf-cord{stroke-width:1.5px}
.hwf-wave{fill:none;stroke:var(--anatomy-lit);stroke-width:.8px}
[data-part="laser"] circle{transition:opacity .3s}
[data-part="laser"][data-on] circle{opacity:1;fill:var(--anatomy-lit);animation:hwf-laser .5s steps(2,end) infinite}
@keyframes hwf-laser{50%{opacity:.25}}
@media (prefers-reduced-motion:reduce){[data-part="laser"][data-on] circle{animation:none}}
</style>`,
});
