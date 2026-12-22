// Phase « La barrette sur la carte mère » (r01–r05) of the RAM page journey,
// drawn with the anatomy skill, framed by ../journey.mjs.
// The object: a DDR5 UDIMM lifted just above its slot, on a piece of desktop motherboard.
// The module: 133.35 × 31.25 mm board, eight x8 DRAM packages, PMIC with its three inductors,
// SPD hub (drawn larger than real, half its lid removed over its 16 blocks of memory), 144 gold
// fingers on the visible side, key notch, latch notches. On the board: the slot, its front wall
// opened over the contact springs, a second empty slot behind, the length-matched traces, and the
// processor with its heat spreader cut away over the die, the memory controller along the die's edge.
// 1 world unit = 1 mm. The module stands in the plane y = 0; the processor is in front (y > 0).
import { journey } from "../journey.mjs";

// ---------- world ----------
const BOARD = { x: -77, y: -20, w: 154, d: 104, r: 3 };
const PB = 1.6; // top of the motherboard
const SLOT_H = 7.4;
const ZS = PB + SLOT_H; // top of the slot
const M = { x0: -66.7, x1: 66.7, z0: 15.5, h: 31.25, y0: -0.65, y1: 0.65 };
const MZ = M.z0;
const MT = MZ + M.h;
const KEY = { x: 1.6, w: 2.2, h: 4.2 }; // key notch, just off centre
const LATCH = { x: 72, tilt: 24 };
const TRACE_Y0 = 3.6; // front face of the slot
const TRACE_Y1 = 31; // back edge of the processor frame

const J = await journey({
  page: "ram",
  phase: "module",
  fit: [
    [BOARD.x, BOARD.y, 0], [BOARD.x + BOARD.w, BOARD.y, 0], [BOARD.x, BOARD.y + BOARD.d, 0], [BOARD.x + BOARD.w, BOARD.y + BOARD.d, 0],
    [M.x0, 0, MT], [M.x1, 0, MT],
  ],
  azimuth: 62,
  elevation: 31,
  width: 760,
  height: 490,
  pad: 10,
});
const { k, P, at, S, L, D, poly, card } = J;
const depth = (x, y, z = 0) => k.depthOf([x, y, z], P);
const slab = (plan, z, h, tone = "mid", steps = 2, bevel = 0.3, crease = "lo") => S(k.slabOf({ r: 0.3, ...plan }, z, h, P, steps, bevel), { tone, crease });
const line = (pts, z) => poly(pts.map(([x, y]) => [x, y, z]));
const onM = (pts, y = M.y1, closed = false) => poly(pts.map(([x, z]) => [x, y, MZ + z]), closed); // a line on the module's face
const rectM = (x, z, w, h) => [[x, z], [x + w, z], [x + w, z + h], [x, z + h]];
const face = (d, shade) => `<path class="iso-shade" data-shade="${shade}" d="${d}"/>`;
const g = (cls, inner, extra = "") => `<g class="${cls}"${extra}>${inner}</g>`;
const byDepth = (items) => items.sort((a, b) => a.key - b.key).map((i) => i.svg).join("");

// a plate standing in the x–z plane: outline [x, z] counter-clockwise, extruded from y0 to y1
function plate(ring, y0, y1, tone = "mid") {
  const { sinA, cosA, sinE, cosE } = k.cameraOf(P);
  const walls = [], creases = [];
  const seen = ring.map(([ax, az], i) => { const [bx, bz] = ring[(i + 1) % ring.length]; return (bz - az) * cosA * cosE - (bx - ax) * sinE > 1e-6; });
  ring.forEach(([x, z], i) => { if (seen[i] !== seen[(i + ring.length - 1) % ring.length]) creases.push(poly([[x, y0, z], [x, y1, z]])); });
  ring.forEach(([ax, az], i) => {
    const [bx, bz] = ring[(i + 1) % ring.length];
    const len = Math.hypot(bx - ax, bz - az) || 1;
    const nx = (bz - az) / len, nz = -(bx - ax) / len;
    if (!seen[i]) return;
    const d = poly([[ax, y0, az], [bx, y0, bz], [bx, y1, bz], [ax, y1, az]], true);
    walls.push(nz > 0.6 ? `<path class="iso-top" d="${d}"/>` : face(d, Math.min(3, Math.max(0, Math.floor(((nx * -sinA + 1) / 2) * 4)))));
    creases.push(poly([[ax, y0, az], [bx, y0, bz]]));
  });
  const front = poly(ring.map(([x, z]) => [x, y1, z]), true);
  return `<g class="iso-solid">${walls.join("")}${L(creases.join(""), { tone })}${face(front, 2)}<path class="iso-line iso-edge" data-tone="${tone}" d="${front}"/></g>`;
}

// a small part soldered on the module's face: x, z (from the bottom of the module), width, height, thickness
const onFace = (x, z, w, h, t, tone = "mid", crease = "lo", y = M.y1) => S(k.slabOf({ x, y, w, d: t, r: 0 }, MZ + z, h, P, 1, 0), { tone, crease });

// a box leaning in the x–z plane, for the latches
function leaning(x, y, z, w, d, h, deg, hook, tone) {
  const a = (deg * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a);
  const p = (u, v) => [x + u * c + v * s, z - u * s + v * c];
  // the hook that holds the module's side notch points inward
  const ring = [[-w / 2, 0], [w / 2, 0], [w / 2, h * 0.62], [w / 2 + 0.9, h * 0.7], [w / 2 + 0.9, h], [-w / 2, h]];
  const own = hook > 0 ? ring : ring.map(([u, v]) => [-u, v]).reverse();
  return plate(own.map(([u, v]) => p(u, v)), y - d / 2, y + d / 2, tone);
}

// ---------- the motherboard ----------
function board() {
  const out = [`<path class="iso-halo" d="${k.haloOf(BOARD, 0, 1.6, P)}"/>`];
  out.push(g("rm-board", slab(BOARD, 0, PB, "mid", 6, 0.5)));
  out.push(L(k.sideSeam(BOARD, 0.55, P, 6) + k.sideSeam(BOARD, 1.05, P, 6), { tone: "faint" }));
  // plated mounting holes
  for (const [x, y] of [[-70.5, 77.5], [48, 78.2]]) {
    out.push(L(k.ring(x, y, 3.3, PB, P, 28), { tone: "mid" }) + face(k.ring(x, y, 1.9, PB, P, 22), 0) + L(k.ring(x, y, 1.9, PB, P, 22), { tone: "mid" }));
    out.push(D(k.circleRing(x, y, 2.6, 8).map(([a, b]) => at([a, b, PB])), { size: 0.35, tone: "mid" }));
  }
  // silkscreen outline of the slots and of the processor keep-out
  out.push(L(k.planOutline({ x: -76, y: -15.6, w: 152, d: 20.2, r: 1 }, PB, P, 3), { tone: "faint" }));
  out.push(L([-1, 1].map((sx) => line([[sx * 35, 77], [sx * 35, 83], [sx * 29, 83]], PB)).join(""), { tone: "lo" }));
  return out.join("");
}

// ---------- the memory slots ----------
const SPRING = { x0: 24, x1: 50 }; // where the front wall is opened over the contact springs
function slotBody(y, open) {
  const b = { x: -71, y: y - 3.4, w: 142, d: 6.8, r: 0.5 };
  const out = [g("rm-slot", slab(b, PB, SLOT_H, "hi", 2, 0.4, "mid"))];
  // the groove, its two rows of contacts, the key rib
  const gr = [[-67.4, y - 1.1], [67.4, y - 1.1], [67.4, y + 1.1], [-67.4, y + 1.1]].map(([a, c]) => [a, c, ZS]);
  out.push(face(poly(gr, true), 0));
  const pins = [];
  for (const x of FINGERS) pins.push(at([x, y - 1.75, ZS]), at([x, y + 1.75, ZS]));
  out.push(D(pins, { size: 0.42, tone: "mid" }));
  out.push(L(poly(gr, true), { tone: "mid" }));
  out.push(slab({ x: KEY.x + 0.3, y: y - 1.1, w: KEY.w - 0.6, d: 2.2, r: 0 }, ZS - 0.1, 0.5, "hi", 1, 0, "none"));
  if (!open) return out.join("");
  // front wall: moulded ribs, then the opening with the springs that grip the fingers
  const f = y + 3.4;
  const ribs = [];
  for (let x = -66; x < 68; x += 6) if (x < SPRING.x0 - 1 || x > SPRING.x1 + 1) ribs.push(poly([[x, f, PB], [x, f, ZS - 1.2]]));
  out.push(L(ribs.join("") + poly([[-70.5, f, ZS - 1.2], [SPRING.x0, f, ZS - 1.2]]) + poly([[SPRING.x1, f, ZS - 1.2], [70.5, f, ZS - 1.2]]), { tone: "lo" }));
  const win = [[SPRING.x0, PB + 0.8], [SPRING.x1, PB + 0.8], [SPRING.x1, ZS], [SPRING.x0, ZS]];
  out.push(face(poly(win.map(([x, z]) => [x, f, z]), true), 0));
  // the thickness of the cut wall, seen on the left and at the bottom, then the springs, all seen through the opening
  const winD = poly(win.map(([x, z]) => [x, f, z]), true);
  out.push(`<clipPath id="rm-win"><path d="${winD}"/></clipPath><g clip-path="url(#rm-win)">`);
  out.push(face(poly([[SPRING.x0, f, PB + 0.8], [SPRING.x0, f - 1.6, PB + 0.8], [SPRING.x0, f - 1.6, ZS], [SPRING.x0, f, ZS]], true), 1));
  out.push(`<path class="iso-top" d="${poly([[SPRING.x0, f, PB + 0.8], [SPRING.x1, f, PB + 0.8], [SPRING.x1, f - 1.6, PB + 0.8], [SPRING.x0, f - 1.6, PB + 0.8]], true)}"/>`);
  out.push(springs(), "</g>", L(winD, { tone: "hi" }));
  return out.join("");
}
const FINGERS = (() => {
  // 144 fingers on this side, 0.85 mm pitch, on both sides of the key
  const left = [], right = [];
  for (let i = 0; i < 75; i++) left.push(KEY.x - 0.75 - i * 0.85);
  for (let i = 0; i < 69; i++) right.push(KEY.x + KEY.w + 0.75 + i * 0.85);
  return [...left.reverse(), ...right];
})();
function springs() {
  // bowed contact springs, one per finger, seen through the opened wall
  const f = 3.4 - 1.6;
  const d = FINGERS.filter((x) => x > SPRING.x0 + 0.5 && x < SPRING.x1 - 0.3)
    .map((x) => poly([[x, f + 0.4, PB + 0.8], [x, f, PB + 2.6], [x, f - 0.5, PB + 4.6], [x, f - 0.1, PB + 6], [x, f + 0.5, ZS - 0.2]])).join("");
  return g("rm-spring", L(d, { tone: "hi" }));
}
const tower = (x, y) => slab({ x: x - 3, y: y - 3.4, w: 6, d: 1.6, r: 0.2 }, PB, 11, "mid", 1, 0.2) + slab({ x: x - 3, y: y + 1.8, w: 6, d: 1.6, r: 0.2 }, PB, 11, "hi", 1, 0.2, "mid");
function latch(side, y, open) {
  const x = side * LATCH.x;
  const back = slab({ x: x - 3, y: y - 3.4, w: 6, d: 1.6, r: 0.2 }, PB, 11, "mid", 1, 0.2);
  const front = slab({ x: x - 3, y: y + 1.8, w: 6, d: 1.6, r: 0.2 }, PB, 11, "hi", 1, 0.2, "mid") + L(k.sideRing([x, y + 3.4, PB + 3], 0.8, "x", P), { tone: "mid" });
  return back + leaning(x, y, PB + 1, 3.4, 3.2, 16, open ? side * LATCH.tilt : 0, -side, "hi") + front;
}

// ---------- the traces between the processor and the slot ----------
// eight byte lanes fan out to the slot; the command and address group runs in the middle
const LANE_X = [-50, -38.5, -27, -15.5, 15.5, 27, 38.5, 50]; // at the slot
const LANE_F = [-28, -21, -14, -7.6, 7.6, 14, 21, 28]; // at the processor frame
const WIRES = 6, GAP = 0.95;
const SER = [6.5, 15]; // the meanders, between these y
function lanePoint(i, w, y) {
  // straight out of the slot, meanders, then a slanted run to the processor
  const xs = LANE_X[i] + (w - (WIRES - 1) / 2) * GAP * 1.6, xf = LANE_F[i] + (w - (WIRES - 1) / 2) * GAP * 0.95;
  if (y <= SER[1]) return xs;
  const t = Math.min(1, (y - SER[1]) / (TRACE_Y1 - 1 - SER[1]));
  return xs + (xf - xs) * t;
}
function traces() {
  const straight = [], meander = [], ends = [];
  LANE_X.forEach((_, i) => {
    for (let w = 0; w < WIRES; w++) {
      const x = lanePoint(i, w, 0);
      straight.push(line([[x, TRACE_Y0], [x, SER[0]]], PB) + line([[x, SER[1]], [lanePoint(i, w, TRACE_Y1 - 1), TRACE_Y1 - 1], [lanePoint(i, w, TRACE_Y1), TRACE_Y1 + 0.4]], PB));
      ends.push(at([x, TRACE_Y0 + 0.5, PB]));
      // meanders: more of them on the wires that would otherwise be too short
      const n = 2 + ((w * 2 + i) % 3), a = 0.95, pts = [[x, SER[0]]], room = SER[1] - SER[0], pitch = 1.9;
      const start = SER[0] + (room - n * pitch) / 2;
      for (let m = 0; m < n; m++) pts.push([x, start + m * pitch], [x + a, start + m * pitch], [x + a, start + (m + 0.5) * pitch], [x, start + (m + 0.5) * pitch]);
      pts.push([x, SER[1]]);
      meander.push(line(pts, PB));
    }
  });
  const ca = [];
  for (let w = 0; w < 8; w++) {
    const x = -5.6 + w * 1.1 + (w > 3 ? 3.4 : 0);
    const xf = -4 + w * 1.1;
    ca.push(line([[x, TRACE_Y0], [x, 17], [xf, 22], [xf, TRACE_Y1 + 0.4]], PB));
  }
  return (
    card("data-bus", g("rm-wire", L(straight.join(""), { tone: "mid" })) + D(ends, { size: 0.45, tone: "hi" })) +
    card("training data-bus", g("rm-wire", L(meander.join(""), { tone: "mid" }))) +
    card("command-bus", g("rm-wire", L(ca.join(""), { tone: "mid" })), ' data-part="ca"') +
    // the two-wire management bus to the SPD hub, along the right of the lanes
    card("spd", g("rm-wire", L(line([[SPD_BUS, TRACE_Y0], [SPD_BUS, 23], [31.5, 34]], PB) + line([[SPD_BUS + 1.2, TRACE_Y0], [SPD_BUS + 1.2, 23.7], [31.5, 35.3]], PB), { tone: "mid" }))) +
    // the 5 V supply, from the edge of the board to the end of the slot
    card("module-pmic", g("rm-wire", [0, 1, 2].map((i) => L(line([[BOARD.x, 13 + i * 1.1], [-66 + i * 1.1, 13 + i * 1.1], [-66 + i * 1.1, TRACE_Y0]], PB), { tone: "mid" })).join("")))
  );
}
const SPD_BUS = 62;

// ---------- the module ----------
const CHIP_W = 10, CHIP_H = 11.4, CHIP_Z = 12.2, CHIP_T = 1.1;
const CHIPS = [-63.6, -51, -38.4, -25.8, 15.8, 28.4, 41, 53.6];
const PMIC = { x: -2.6, z: 22.8, w: 5.2, h: 5.2 };
const COILS = [-9.6, -2.2, 5.2].map((x) => ({ x, z: 15.4, w: 4.4, h: 4.2 }));
const SPD = { x: -3.4, z: 6.3, w: 7.2, h: 5.4, t: 0.9 };
function moduleRing() {
  // counter-clockwise in x–z: bottom edge with the key notch, right edge, top, left edge, latch notches
  const { x0, x1 } = M, z = MZ, notch = (x, zc, r, dir) => {
    const pts = [];
    for (let i = 0; i <= 8; i++) { const a = -Math.PI / 2 + (i / 8) * Math.PI; pts.push([x - dir * Math.cos(a) * r, zc + dir * Math.sin(a) * r]); }
    return pts;
  };
  return [
    [x0 + 0.8, z], [KEY.x, z], [KEY.x, z + KEY.h - 0.8], [KEY.x + 0.6, z + KEY.h], [KEY.x + KEY.w - 0.6, z + KEY.h], [KEY.x + KEY.w, z + KEY.h - 0.8], [KEY.x + KEY.w, z],
    [x1 - 0.8, z], [x1, z + 0.8], ...notch(x1, z + 14.5, 1.5, 1), [x1, MT - 0.5], [x1 - 0.5, MT], [x0 + 0.5, MT], [x0, MT - 0.5], ...notch(x0, z + 14.5, 1.5, -1), [x0, z + 0.8],
  ];
}
function dimm() {
  const out = [];
  const pcb = [plate(moduleRing(), M.y0, M.y1, "hi")];
  // ground stitching vias along the top edge
  const vias = [];
  for (let x = -64; x <= 64; x += 2) vias.push(at([x, M.y1, MT - 0.9]));
  pcb.push(D(vias, { size: 0.3, tone: "mid" }));
  // data lines from each package to the fingers, through the series resistors
  const dq = [], res = [];
  CHIPS.forEach((cx) => {
    for (let i = 0; i < 8; i++) {
      const x = cx + 1 + i * 1.14;
      dq.push(onM([[x, CHIP_Z], [x, 4.4]]));
    }
    for (let i = 0; i < 4; i++) res.push([cx + 0.75 + i * 2.28, 7.4]);
  });
  pcb.push(L(dq.join(""), { tone: "lo" }));
  // the command bus, passed from package to package on each side of the centre
  const fly = [];
  for (let i = 0; i < 3; i++) {
    fly.push(onM([[-5 - i * 0.7, 4.4], [-5 - i * 0.7, 10.2 + i * 0.6], [-63.6, 10.2 + i * 0.6]]));
    fly.push(onM([[6.6 + i * 0.7, 4.4], [6.6 + i * 0.7, 10.2 + i * 0.6], [64.4, 10.2 + i * 0.6]]));
  }
  pcb.push(L(fly.join(""), { tone: "faint" }));
  out.push(card("dimm", g("rm-pcb", pcb.join(""))));
  // resistor packs and capacitors
  const small = [];
  const cap = (x, z, w = 1.5, h = 0.9) => small.push({ key: depth(x, 1, z), svg: onFace(x, z, w, h, 0.6, "mid", "none") });
  res.forEach(([x, z]) => cap(x, z, 1.7, 1));
  CHIPS.forEach((cx) => { for (let i = 0; i < 4; i++) cap(cx + 0.6 + i * 2.45, 25.4, 1.5, 0.9); });
  for (const x of [-12.8, 11.4]) for (const z of [14, 16, 18, 20]) cap(x, z, 1.5, 0.9);
  for (const x of [-65.6, 64.4]) for (const z of [19.5, 21.5]) cap(x, z, 0.9, 1.4);
  // bus terminations at both ends, a temperature sensor and its capacitors near the regulator
  cap(-64.4, 9.8, 0.9, 2); cap(64.4, 9.8, 0.9, 2); cap(6.2, 22.4, 2.6, 2.2); cap(6.2, 26, 1.5, 0.9); cap(6.4, 12.8, 1.5, 0.9); cap(9, 12.8, 1.5, 0.9); cap(-8.4, 22, 1.5, 0.9); cap(-8.4, 23.8, 1.5, 0.9); cap(-8.4, 25.6, 1.5, 0.9); cap(-9, 12.8, 1.5, 0.9);
  out.push(card("dimm", g("rm-small", byDepth(small))));
  // power: 5 V up from the end of the contacts, the made voltages out along the top to every package
  const rail = [];
  for (let i = 0; i < 2; i++) rail.push(onM([[-65.6 + i * 0.7, 4.4], [-65.6 + i * 0.7, 9.4 - i * 0.7], [-3.95 - i * 0.7, 9.4 - i * 0.7], [-3.95 - i * 0.7, 25 + i * 0.8], [PMIC.x, 25 + i * 0.8]]));
  const zr = 27.6;
  rail.push(onM([[COILS[0].x, 17.5], [-10.7, 17.5], [-10.7, zr], [CHIPS[0] + 0.2, zr]]), onM([[COILS[2].x + 4.4, 17.5], [10.6, 17.5], [10.6, zr], [CHIPS[7] + 0.2, zr]]));
  for (const cx of CHIPS) rail.push(onM([[cx + 0.2, zr], [cx + 0.2, CHIP_Z + CHIP_H]]));
  for (const c of COILS) { const xc = c.x + 2.2, xp = Math.max(PMIC.x + 0.8, Math.min(PMIC.x + 4.4, xc)); rail.push(onM([[xc, c.z + c.h], [xc, 21], [xp, 21], [xp, PMIC.z]])); }
  out.push(card("module-pmic", g("rm-wire", L(rail.join(""), { tone: "mid" }))));
  // the management bus, from the fingers to the SPD hub
  out.push(card("spd", g("rm-wire", L(onM([[SPD_BUS + 0.6, 4.4], [SPD_BUS + 0.6, 5.6], [5.2, 5.6], [5.2, 8], [SPD.x + SPD.w, 8]]), { tone: "lo" }))));
  out.push(centreParts());
  CHIPS.forEach((cx, i) => out.push(card("dram-chip", chip(cx), ` data-part="chip" data-i="${i}"`)));
  // 144 gold fingers
  const fingers = FINGERS.map((x) => onM(rectM(x - 0.29, 0.35, 0.58, 3.5), M.y1, true)).join("");
  out.push(card("contacts", `<path class="rm-gold" d="${fingers}"/>` + L(onM([[M.x0 + 0.6, 4.4], [KEY.x - 0.4, 4.4]]) + onM([[KEY.x + KEY.w + 0.4, 4.4], [M.x1 - 0.6, 4.4]]), { tone: "mid" })));
  return out.join("");
}
function chip(x) {
  const y = M.y1 + CHIP_T;
  const out = [g("rm-chip", onFace(x, CHIP_Z, CHIP_W, CHIP_H, CHIP_T, "hi", "mid"))];
  out.push(L(onM(rectM(x + 0.5, CHIP_Z + 0.5, CHIP_W - 1, CHIP_H - 1), y, true), { tone: "lo" }));
  // laser marking and the pin-1 dot
  out.push(L([[9.2, 5.6], [7.4, 6.6], [5.6, 4.2]].map(([z, w]) => onM([[x + 1.7, CHIP_Z + z], [x + 1.7 + w, CHIP_Z + z]], y)).join(""), { tone: "mid", free: true }));
  out.push(D([at([x + 1.5, y, MZ + CHIP_Z + 1.5])], { size: 0.8, tone: "hi" }));
  return out.join("");
}
function centreParts() {
  const out = [];
  // PMIC: a QFN with its exposed leads
  const leads = [];
  for (let i = 0; i < 7; i++) {
    const t = 0.65 + i * 0.65;
    leads.push(onM([[PMIC.x - 0.6, PMIC.z + t], [PMIC.x, PMIC.z + t]]), onM([[PMIC.x + PMIC.w, PMIC.z + t], [PMIC.x + PMIC.w + 0.6, PMIC.z + t]]));
    leads.push(onM([[PMIC.x + t, PMIC.z - 0.6], [PMIC.x + t, PMIC.z]]));
  }
  const y = M.y1 + 0.9;
  out.push(card("module-pmic", L(leads.join(""), { tone: "hi" }) + g("rm-chip", onFace(PMIC.x, PMIC.z, PMIC.w, PMIC.h, 0.9, "hi", "mid")) +
    L(onM(rectM(PMIC.x + 0.8, PMIC.z + 0.8, PMIC.w - 1.6, PMIC.h - 1.6), y, true), { tone: "mid" }) + D([at([PMIC.x + 1.5, y, MZ + PMIC.z + PMIC.h - 1.5])], { size: 0.7, tone: "hi" })));
  // the three power inductors: moulded cubes with their terminals
  COILS.forEach((c, i) => {
    const yc = M.y1 + 2;
    const cx = c.x + c.w / 2, cz = c.z + c.h / 2;
    const ring = (r) => poly(k.circleRing(cx, cz, r, 26).map(([a, b]) => [a, yc, MZ + b]), true);
    out.push(card("module-pmic", g("rm-coil", onFace(c.x - 0.5, c.z + 0.8, c.w + 1, c.h - 1.6, 0.5, "hi", "none") + onFace(c.x, c.z, c.w, c.h, 2, "hi", "mid") + L(ring(1.55) + ring(1), { tone: "mid" })), ` data-part="coil" data-i="${i}"`));
  });
  // SPD hub: the lid is kept on the left half; on the right, its die and its 16 blocks of memory
  const ys = M.y1 + SPD.t;
  const pins = [];
  for (let i = 0; i < 5; i++) pins.push(onM([[SPD.x + 0.9 + i * 1.35, SPD.z - 0.6], [SPD.x + 0.9 + i * 1.35, SPD.z]]), onM([[SPD.x + 0.9 + i * 1.35, SPD.z + SPD.h], [SPD.x + 0.9 + i * 1.35, SPD.z + SPD.h + 0.6]]));
  out.push(card("spd", L(pins.join(""), { tone: "hi" }) + g("rm-chip", onFace(SPD.x, SPD.z, SPD.w, SPD.h, SPD.t, "hi", "mid")) + D([at([SPD.x + 0.9, ys, MZ + SPD.z + 0.9])], { size: 0.6, tone: "hi" }) +
    L(onM([[SPD.x + 0.8, SPD.z + 4.2], [SPD.x + 2.4, SPD.z + 4.2]], ys) + onM([[SPD.x + 0.8, SPD.z + 3.2], [SPD.x + 2, SPD.z + 3.2]], ys), { tone: "mid", free: true }) +
    face(onM(rectM(SPD.x + 2.9, SPD.z + 0.5, 3.9, 4.4), ys, true), 0) + L(onM(rectM(SPD.x + 2.9, SPD.z + 0.5, 3.9, 4.4), ys, true), { tone: "mid" })));
  const cell = (c, r) => onM(rectM(SPD.x + 3.15 + c * 0.88, SPD.z + 0.75 + r * 1, 0.7, 0.84), ys, true);
  const all = [], prof = [];
  for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) (r < 1 || (r === 1 && c > 2) ? prof : all).push(cell(c, r));
  out.push(card("spd", `<path class="rm-cell" d="${all.join("")}"/>`));
  out.push(card("memory-profiles", `<path class="rm-cell rm-prof" d="${prof.join("")}"/>`));
  return out.join("");
}

// ---------- the processor ----------
const C = [0, 56.5];
const FRAME = { x: -32, y: TRACE_Y1, w: 64, d: 51 };
const PKG = { x: -22.5, y: C[1] - 18.75, w: 45, d: 37.5, r: 0.8 };
const PK_Z = PB + 2.6, PK_T = PK_Z + 1.4;
const DIE = { x: -9, y: C[1] - 7.4, w: 25, d: 12, r: 0.2 };
const DIE_T = PK_T + 0.9;
const IMC = { x: DIE.x + 0.6, y: DIE.y + 0.5, w: DIE.w - 1.2, d: 2.2 };
const CUT = -5.6; // the heat spreader is kept for x < CUT
function processor() {
  const out = [];
  const inner = { x: -24, y: C[1] - 20.3, w: 48, d: 40.6 };
  const bar = (p) => slab({ ...p, r: 0.2 }, PB, 2.2, "hi", 1, 0.3, "mid");
  const fx1 = FRAME.x + FRAME.w, fy1 = FRAME.y + FRAME.d, ix1 = inner.x + inner.w, iy1 = inner.y + inner.d;
  out.push(bar({ x: FRAME.x, y: FRAME.y, w: FRAME.w, d: inner.y - FRAME.y }), bar({ x: FRAME.x, y: inner.y, w: inner.x - FRAME.x, d: inner.d }));
  // socket floor, then the package
  out.push(slab({ ...inner, r: 0 }, PB, 1, "lo", 1, 0, "none"));
  out.push(g("rm-pkg", slab(PKG, PK_Z - 1.6, 3, "hi", 2, 0.3, "mid")));
  const caps = [];
  for (let i = 0; i < 9; i++) for (const y of [PKG.y + 1.4, PKG.y + PKG.d - 2.4]) caps.push({ x: -3 + i * 2.5, y, w: 1.4, d: 0.9 });
  for (let i = 0; i < 7; i++) caps.push({ x: PKG.x + PKG.w - 2.4, y: C[1] - 9 + i * 2.7, w: 0.9, d: 1.4 });
  out.push(caps.sort((a, b) => depth(a.x, a.y) - depth(b.x, b.y)).map((c) => slab({ ...c, r: 0 }, PK_T, 0.5, "mid", 1, 0, "none")).join(""));
  // the glue bead left by the removed part of the heat spreader
  const H = { x: PKG.x + 3.6, y: PKG.y + 3.4, w: PKG.w - 7.2, d: PKG.d - 6.8 };
  out.push(L(line([[CUT, H.y], [H.x + H.w, H.y], [H.x + H.w, H.y + H.d], [CUT, H.y + H.d]], PK_T) + line([[CUT, H.y + 1.5], [H.x + H.w - 1.5, H.y + 1.5], [H.x + H.w - 1.5, H.y + H.d - 1.5], [CUT, H.y + H.d - 1.5]], PK_T), { tone: "lo" }));
  // the die and its blocks: controller along the edge that faces the memory, cores, cache, graphics
  out.push(slab({ ...DIE, x: DIE.x - 0.5, y: DIE.y - 0.5, w: DIE.w + 1, d: DIE.d + 1 }, PK_T, 0.2, "lo", 1, 0, "none"));
  out.push(g("rm-die", slab(DIE, PK_T + 0.2, 0.7, "hi", 1, 0, "mid")));
  const block = (p, tone = "mid") => L(k.planOutline({ r: 0.15, ...p }, DIE_T, P, 1), { tone });
  for (let i = 0; i < 4; i++) for (const y of [DIE.y + 3.2, DIE.y + 8.2]) out.push(block({ x: DIE.x + 0.6 + i * 4.6, y, w: 4.2, d: 3.3 }) + L(k.lineOnTop([DIE.x + 0.6 + i * 4.6, y + 1.2], [DIE.x + 4.8 + i * 4.6, y + 1.2], DIE_T, P), { tone: "lo" }));
  out.push(block({ x: DIE.x + 0.6, y: DIE.y + 6.8, w: 18, d: 1.1 }), block({ x: DIE.x + 19.4, y: DIE.y + 3.2, w: 5, d: 8.3 }));
  out.push(card("memory-controller", g("rm-imc", slab({ ...IMC, r: 0.1 }, DIE_T, 0.35, "hi", 1, 0, "mid")) + L(Array.from({ length: 11 }, (_, i) => k.lineOnTop([IMC.x + 2 + i * 2, IMC.y], [IMC.x + 2 + i * 2, IMC.y + IMC.d], DIE_T + 0.35, P)).join(""), { tone: "mid" })));
  // the kept part of the heat spreader: skirt on three sides, thick top, its cut face toward us
  const w = CUT - H.x;
  out.push(slab({ x: H.x, y: H.y, w, d: 2, r: 0 }, PK_T, 1.9, "mid", 1, 0, "none"), slab({ x: H.x, y: H.y + 2, w: 2, d: H.d - 4, r: 0 }, PK_T, 1.9, "mid", 1, 0, "none"));
  out.push(slab({ x: H.x, y: H.y + H.d - 2, w, d: 2, r: 0 }, PK_T, 1.9, "mid", 1, 0, "none"));
  out.push(g("rm-ihs", slab({ x: H.x, y: H.y, w, d: H.d, r: 0.4 }, PK_T + 1.9, 1.9, "hi", 2, 0.4, "mid")));
  const zt = PK_T + 3.8;
  out.push(L([[6, 7.5], [8.4, 9], [10.8, 5]].map(([y, l]) => k.lineOnTop([H.x + 2.6, H.y + y], [H.x + 2.6 + l, H.y + y], zt, P)).join(""), { tone: "mid", free: true }));
  // right and front bars of the frame, screws, lever
  out.push(bar({ x: ix1, y: inner.y, w: fx1 - ix1, d: inner.d }));
  out.push(slab({ x: fx1 - 4, y: FRAME.y + 6, w: 1.3, d: FRAME.d - 9, r: 0.5 }, PB + 2.2, 1.2, "hi", 2, 0));
  out.push(bar({ x: FRAME.x, y: iy1, w: FRAME.w, d: fy1 - iy1 }));
  for (const [x, y] of [[-28.2, FRAME.y + 3], [28.2, FRAME.y + 3], [-28.2, fy1 - 3], [27, fy1 - 2.6]].sort((a, b) => depth(...a) - depth(...b)))
    out.push(S(k.cylinder(x, y, 1.7, PB + 2.2, 1, P, 20, 0.2), { tone: "hi" }) + L(k.lineOnTop([x - 1, y + 0.6], [x + 1, y - 0.6], PB + 3.2, P), { tone: "mid" }));
  return out.join("");
}

// ---------- the rest of the board ----------
const PCIE = { x: 65, y: 42, w: 7.6, d: 38 };
function choke(x, y) {
  const p = { x: x - 4, y: y - 4, w: 8, d: 8, r: 0.6 };
  return slab(p, PB, 5.4, "hi", 2, 0.4, "mid") + L(k.ring(x, y, 2.4, PB + 5.4, P, 24), { tone: "lo" });
}
function solidCap(x, y, r = 2.7, h = 7) {
  return S(k.cylinder(x, y, r, PB, h, P, 28, 0.3), { tone: "hi", crease: "mid" }) + L(k.ring(x, y, r - 0.6, PB + h, P, 24) + k.lineOnTop([x - 1.3, y - 1.3], [x + 1.3, y + 1.3], PB + h, P) + k.lineOnTop([x - 1.3, y + 1.3], [x + 1.3, y - 1.3], PB + h, P), { tone: "lo" });
}
function mosfet(x, y) {
  const legs = Array.from({ length: 4 }, (_, i) => k.lineOnTop([x - 2.1 + i * 1.4, y + 2.4], [x - 2.1 + i * 1.4, y + 3.2], PB, P)).join("");
  return L(legs, { tone: "hi" }) + slab({ x: x - 3, y: y - 2.4, w: 6, d: 4.8 }, PB, 1.1, "mid", 1, 0.2) + D([at([x - 2, y - 1.5, PB + 1.1])], { size: 0.5, tone: "hi" });
}
function mlcc(x, y, along = "x") {
  return slab(along === "x" ? { x: x - 0.9, y: y - 0.5, w: 1.8, d: 1, r: 0 } : { x: x - 0.5, y: y - 0.9, w: 1, d: 1.8, r: 0 }, PB, 0.8, "mid", 1, 0, "none");
}
function surroundings() {
  const items = [];
  const add = (x, y, svg) => items.push({ key: depth(x, y), svg });
  add(-71, 19.5, card("module-pmic", solidCap(-71, 19.5, 2.4, 6)));
  // processor supply: chokes, power stages, output capacitors
  for (let i = 0; i < 4; i++) {
    const y = 35 + i * 10.4;
    add(-66, y, choke(-66, y)); add(-55.5, y, mosfet(-55.5, y)); add(-44, y, solidCap(-44, y));
    add(-37.5, y - 1.5, mlcc(-37.5, y - 1.5, "y")); add(-37.5, y + 1.5, mlcc(-37.5, y + 1.5, "y"));
  }
  // firmware flash (SOIC-8), a crystal, the clock battery in its holder
  const legs = (x, y) => Array.from({ length: 4 }, (_, i) => k.lineOnTop([x + 0.7 + i * 1.27, y - 1], [x + 0.7 + i * 1.27, y], PB, P) + k.lineOnTop([x + 0.7 + i * 1.27, y + 4], [x + 0.7 + i * 1.27, y + 5], PB, P)).join("");
  add(46, 41, L(legs(43.4, 39), { tone: "hi" }) + slab({ x: 43.4, y: 39, w: 5.2, d: 4 }, PB, 1.6, "hi", 1, 0.2, "mid") + D([at([44.4, 42, PB + 1.6])], { size: 0.6, tone: "hi" }));
  add(55.5, 41.6, slab({ x: 53.5, y: 40, w: 4, d: 2.6, r: 0.9 }, PB, 1.2, "hi", 3, 0.2));
  for (const [x, y] of [[39.6, 38.6], [39.6, 41], [39.6, 43.4]]) add(x, y, mlcc(x, y));
  const bx = 46.4, by = 60;
  add(bx, by, S(k.cylinder(bx, by, 10.6, PB, 2, P, 56, 0), { tone: "mid" }) + S(k.cylinder(bx, by, 9.6, PB + 2, 1.4, P, 56, 0.4), { tone: "hi", crease: "mid" }) + L(k.ring(bx, by, 7.6, PB + 3.4, P, 48), { tone: "mid" }) +
    L(k.lineOnTop([bx - 2.4, by], [bx + 2.4, by], PB + 3.4, P) + k.lineOnTop([bx, by - 2.4], [bx, by + 2.4], PB + 3.4, P), { tone: "mid", free: true }) + slab({ x: bx + 7, y: by - 2, w: 4.6, d: 4, r: 0.3 }, PB, 4.4, "hi", 1, 0.2, "mid"));
  for (const [x, y] of [[58, 74], [58, 77]]) add(x, y, mlcc(x, y, "y"));
  // a PCIe slot runs across, at right angles to the memory
  const zt = PB + 9, xm = PCIE.x + PCIE.w / 2;
  const pins = [];
  for (let y = PCIE.y + 2; y < PCIE.y + PCIE.d - 1.5; y += 1) if (Math.abs(y - PCIE.y - 9.5) > 1.2) pins.push(at([xm - 1.7, y, zt]), at([xm + 1.7, y, zt]));
  const gr = [[xm - 0.9, PCIE.y + 1.4], [xm + 0.9, PCIE.y + 1.4], [xm + 0.9, PCIE.y + PCIE.d - 1.4], [xm - 0.9, PCIE.y + PCIE.d - 1.4]].map(([a, b]) => [a, b, zt]);
  add(xm, PCIE.y + PCIE.d / 2, g("rm-slot", slab(PCIE, PB, 9, "hi", 2, 0.4, "mid")) + face(poly(gr, true), 0) + L(poly(gr, true), { tone: "mid" }) + D(pins, { size: 0.4, tone: "mid" }) + slab({ x: xm - 0.9, y: PCIE.y + 8.7, w: 1.8, d: 1.6, r: 0 }, zt - 0.1, 0.4, "hi", 1, 0, "none"));
  add(...C, processor());
  return byDepth(items);
}

// ---------- paths for each step ----------
const zM = (z) => MZ + z;
const mc = [IMC.x + 9, IMC.y + 1.1, DIE_T + 0.35];
const yF = M.y1, yC = M.y1 + CHIP_T;
const laneMid = (i, y) => [(lanePoint(i, 2, y) + lanePoint(i, 3, y)) / 2, y, PB];
const railZ = zM(27.6);
const PATHS = {
  // controller → package → command traces → slot → fingers → command bus of the module → a package
  r01: [mc, [0, PKG.y, PK_T], [0, TRACE_Y1, PB + 2.2], [-0.5, 22, PB], [-3.4, 17, PB], [-3.4, TRACE_Y0, PB], [-3.4, 3.4, ZS], [-5, yF, zM(0.4)], [-5, yF, zM(10.6)], [-20.8, yF, zM(10.6)], [-20.8, yC, zM(18)]],
  // along the eight packages
  r02: [[-5, yF, zM(0.4)], [-5, yF, zM(10.8)], [CHIPS[0] + 5, yF, zM(10.8)], [CHIPS[0] + 5, yC, zM(18)], [CHIPS[3] + 5, yC, zM(18)], [CHIPS[4] + 5, yC, zM(18)], [CHIPS[7] + 5, yC, zM(18)]],
  // 5 V in at the end of the slot → PMIC → inductor → rail → a package
  r03: [[BOARD.x, 14.1, PB], [-65, 14.1, PB], [-65, TRACE_Y0, PB], [-65, 3.4, ZS], [-65.3, yF, zM(0.4)], [-65.3, yF, zM(9)], [-4.3, yF, zM(9)], [-4.3, yF, zM(25.4)], [0, M.y1 + 0.9, zM(25.4)], [1.8, yF, zM(21)], [7.4, yF, zM(21)], [7.4, M.y1 + 2, zM(17.5)], [10.6, yF, zM(17.5)], [10.6, yF, railZ], [CHIPS[5] + 0.2, yF, railZ], [CHIPS[5] + 5, yC, zM(18)]],
  // management bus to the SPD hub and back
  r04: [[31.5, 34.6, PB + 2.2], [SPD_BUS + 0.6, 23.3, PB], [SPD_BUS + 0.6, TRACE_Y0, PB], [SPD_BUS + 0.6, 3.4, ZS], [SPD_BUS + 0.6, yF, zM(0.4)], [SPD_BUS + 0.6, yF, zM(5.6)], [5.2, yF, zM(5.6)], [5.2, yF, zM(8)], [SPD.x + 5, M.y1 + 0.9, zM(SPD.z + 2.7)]],
  // a package → its data lines → fingers → slot → matched traces → controller
  r05: [[CHIPS[5] + 5, yC, zM(18)], [CHIPS[5] + 5, yF, zM(CHIP_Z)], [CHIPS[5] + 5, yF, zM(0.4)], [laneMid(5, 0)[0], 3.4, ZS], laneMid(5, TRACE_Y0), laneMid(5, SER[1]), laneMid(5, TRACE_Y1), [LANE_F[5], PKG.y, PK_T], [IMC.x + IMC.w - 2, IMC.y + 1.1, DIE_T + 0.35]],
};
const READOUT = {
  r01: "1 lecture = 64 octets",
  r02: "8 × 16 Gbit = 16 Go",
  r03: "5 V → 1,1 V et 1,8 V",
  r04: "SPD lue, puis lien entraîné",
  r05: "288 contacts, 144 par face",
};

// the companions of the pulse: one dot per package of a subchannel (r05), one per byte lane (r04), the left rail (r03)
const flat = (pts) => pts.map((p) => at(p).map((v) => +v.toFixed(1)));
const LIVE = {
  r05: [4, 6, 7].map((i) => flat([[CHIPS[i] + 5, yC, zM(18)], [CHIPS[i] + 5, yF, zM(0.4)], [laneMid(i, 0)[0], 3.4, ZS], laneMid(i, TRACE_Y0), laneMid(i, SER[1]), laneMid(i, TRACE_Y1)])),
  r04: LANE_X.map((_, i) => flat([laneMid(i, TRACE_Y1), laneMid(i, SER[1]), laneMid(i, TRACE_Y0)])),
  r03: [flat([[COILS[0].x + 2.2, M.y1 + 2, zM(17.5)], [-10.7, yF, zM(17.5)], [-10.7, yF, railZ], [CHIPS[2] + 0.2, yF, railZ], [CHIPS[2] + 5, yC, zM(18)]])],
};

J.write({
  file: "module",
  fig: "Fig 1",
  title: "La barrette sur la carte mère",
  label:
    "Une barrette DDR5 debout, soulevée juste au-dessus de son emplacement, sur un morceau de carte mère de PC de bureau. Sur la barrette : huit puces de DRAM en ligne, au centre un régulateur PMIC et ses trois bobines, plus bas la puce SPD ouverte sur ses blocs de mémoire, et le long du bord inférieur 144 contacts dorés séparés par une encoche de détrompage. L'emplacement, aux loquets ouverts, a sa paroi avant découpée pour montrer les ressorts. Devant, des pistes à méandres rejoignent le processeur, dont le capot est coupé pour montrer la puce et son contrôleur mémoire. Autour : selfs et condensateurs, mémoire du firmware, pile et emplacement PCIe. Chaque étape allume les pièces qui travaillent et fait courir la demande, le courant ou les données entre elles.",
  caption:
    "Une barrette DDR5 de 133 mm, soulevée au-dessus de son emplacement. Les méandres des pistes égalisent la longueur des fils entre le processeur et la barrette. La paroi de l'emplacement est découpée pour montrer ses ressorts, le capot du processeur est coupé pour montrer le contrôleur mémoire, au bord de la puce. La puce SPD est agrandie environ deux fois et ouverte : une partie de ses 16 blocs de mémoire contient les profils XMP ou EXPO.",
  body: [
    board(),
    latch(-1, -11, false), slotBody(-11, false), latch(1, -11, false),
    traces(),
    card("slot", latch(-1, 0, true) + slotBody(0, true)),
    dimm(),
    card("slot", latch(1, 0, true)),
    surroundings(),
    `<g data-part="mates">${Array.from({ length: 8 }, () => `<g style="opacity:0"><circle class="hwf-glow" r="5"/><circle class="hwf-dot" r="1.6"/></g>`).join("")}</g>`,
  ],
  paths: PATHS,
  readouts: READOUT,
  holds: { r04: 1.6 },
  anchors: {
    dimm: [M.x1 - 7, M.y1, MT - 0.6],
    "dram-chip": [CHIPS[2] + 5, yC, zM(CHIP_Z + CHIP_H - 1)],
    "module-pmic": [0, M.y1 + 0.9, zM(PMIC.z + 2.6)],
    spd: [SPD.x + 1.2, M.y1 + 0.9, zM(SPD.z + 3)],
    "memory-profiles": [SPD.x + 5.4, M.y1 + 0.9, zM(SPD.z + 1.2)],
    contacts: [46.3, M.y1, zM(2)],
    slot: [-68, 3.4, ZS],
    "data-bus": [LANE_X[1], 13, PB],
    training: [LANE_X[2], 13.6, PB],
    "command-bus": [0, 19, PB],
    "memory-controller": [IMC.x + IMC.w - 3, IMC.y + 1.1, DIE_T + 0.35],
  },
  extraLive: `
const ROUTES = ${JSON.stringify(LIVE)};
const mates = [...svg.querySelector('[data-part="mates"]').children];
const chips = [...svg.querySelectorAll('[data-part="chip"]')];
const ca = svg.querySelector('[data-part="ca"]');
function along(pts, t) {
  const len = [0];
  for (let i = 1; i < pts.length; i++) len.push(len[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const d = Math.max(0, Math.min(1, t)) * len[len.length - 1];
  let j = 1;
  while (j < pts.length - 1 && len[j] < d) j++;
  const f = (d - len[j - 1]) / ((len[j] - len[j - 1]) || 1);
  return [pts[j - 1][0] + (pts[j][0] - pts[j - 1][0]) * f, pts[j - 1][1] + (pts[j][1] - pts[j - 1][1]) * f];
}
function place(el, pts, t, alpha) {
  const [x, y] = along(pts, t);
  el.setAttribute("transform", "translate(" + x.toFixed(1) + " " + y.toFixed(1) + ")");
  el.style.opacity = alpha.toFixed(2);
}
let clock = 0;
function phaseShow(index) {
  clock = 0;
  if (index === 0) ca.setAttribute("data-on", "");
  mates.forEach((el) => { el.style.opacity = "0"; });
  chips.forEach((el) => { el.style.opacity = ""; });
}
function phaseFrame({ index, step, d, total, dt, calm }) {
  clock += dt;
  const t = calm ? 1 : d / total;
  const ends = (v) => Math.max(0, Math.min(1, v * 8, (1.12 - v) * 8));
  if (index === 1) {
    // the eight packages answer one after the other as the pulse passes, then stay lit
    const s = step.path, x = pulseX(s, d);
    chips.forEach((el, i) => { el.style.opacity = calm ? "1" : (0.72 + 0.28 * Math.exp(-(((x - s[3][0]) / (s[6][0] - s[3][0]) * 7 - i) ** 2) / 1.2)).toFixed(2); });
  }
  if (index === 2) ROUTES.r03.forEach((pts, i) => { const v = (t - 0.78) / 0.22; place(mates[i], pts, v, calm ? 1 : v <= 0 ? 0 : ends(v)); });
  if (index === 3) {
    // training: the lanes start out of step, each pass brings them closer, the last one is aligned
    const pass = calm ? 3 : Math.min(3, Math.floor(clock / 1.5)), v = calm ? 0.55 : Math.min(1.3, (clock / 1.5 - pass) * 1.3);
    const cycle = clock > 7 ? 0 : 1;
    ROUTES.r04.forEach((pts, i) => { const late = [0.3, 0.05, 0.22, 0.38, 0.12, 0.33, 0, 0.18][i] * (1 - pass / 3), w = v - late; place(mates[i], pts, w, calm ? 1 : w <= 0 || w >= 1 ? 0 : cycle * Math.min(1, w * 6, (1 - w) * 6)); });
  }
  if (index === 4) ROUTES.r05.forEach((pts, i) => { const v = t / 0.86; place(mates[i], pts, v, calm ? 1 : v > 1.12 ? 0 : ends(v)); });
}
function pulseX(s, d) {
  let acc = 0;
  for (let i = 1; i < s.length; i++) {
    const l = Math.hypot(s[i][0] - s[i - 1][0], s[i][1] - s[i - 1][1]);
    if (acc + l >= d) return i <= 3 ? -1e4 : s[i - 1][0] + (s[i][0] - s[i - 1][0]) * ((d - acc) / (l || 1));
    acc += l;
  }
  return 1e4;
}
`,
  extraCss: `<style>
.hwf-figure .rm-board .iso-top{fill:var(--anatomy-shade-3)}
.hwf-figure .rm-pcb .iso-shade[data-shade="2"]{fill:var(--anatomy-top)}
.hwf-figure .rm-chip .iso-shade[data-shade="2"],.hwf-figure .rm-coil .iso-shade[data-shade="2"]{fill:color-mix(in srgb,var(--anatomy-top) 66%,var(--anatomy-mid))}
.hwf-figure .rm-small .iso-shade[data-shade="2"]{fill:var(--anatomy-lo)}
.hwf-figure .rm-ihs .iso-top{fill:color-mix(in srgb,var(--anatomy-top) 74%,var(--anatomy-mid))}
.hwf-figure .rm-slot .iso-top,.hwf-figure .rm-pkg .iso-top{fill:color-mix(in srgb,var(--anatomy-top) 86%,var(--anatomy-mid))}
.hwf-figure .rm-slot .iso-shade[data-shade="2"]{fill:var(--anatomy-top)}
.hwf-figure .hwf-card[data-on] .rm-slot .iso-top{fill:var(--anatomy-lit-top)}
.hwf-figure .hwf-card[data-on] .rm-slot .iso-shade[data-shade="2"]{fill:var(--anatomy-lit-shade)}
.hwf-figure .hwf-card[data-on] .rm-wire .iso-line{stroke:color-mix(in srgb,var(--anatomy-lit) 55%,#38b6dd);stroke-width:1.15px}
@media (max-width:560px){.hwf-figure .hwf-card[data-on] .rm-wire .iso-line{stroke-width:.7px}}
.hwf-figure .rm-imc .iso-top{fill:var(--anatomy-lo)}
.hwf-figure .rm-gold{fill:color-mix(in srgb,var(--anatomy-mid) 45%,var(--anatomy-hi));transition:fill .45s var(--anatomy-ease)}
.hwf-figure .rm-cell{fill:var(--anatomy-lo);transition:fill .45s var(--anatomy-ease)}
.hwf-figure .rm-prof{fill:var(--anatomy-mid)}
.hwf-figure .hwf-card[data-on] .rm-pcb .iso-shade[data-shade="2"]{fill:var(--anatomy-lit-shade)}
.hwf-figure .hwf-card[data-on] .rm-chip .iso-shade[data-shade="2"],.hwf-figure .hwf-card[data-on] .rm-coil .iso-shade[data-shade="2"],.hwf-figure .hwf-card[data-on] .rm-small .iso-shade[data-shade="2"]{fill:var(--anatomy-lit-top)}
.hwf-figure .hwf-card[data-on] .rm-imc .iso-top{fill:color-mix(in srgb,var(--anatomy-lit-top) 60%,var(--anatomy-lit))}
.hwf-figure .hwf-card[data-on] .rm-gold{fill:var(--anatomy-lit)}
.hwf-figure .hwf-card[data-on] .rm-cell{fill:var(--anatomy-lit-top)}
.hwf-figure .hwf-card[data-on] .rm-prof{fill:var(--anatomy-lit)}
</style>`,
  en: {
    title: "The module on the motherboard",
    readouts: { r01: "1 read = 64 bytes", r02: "8 × 16 Gbit = 16 GB", r03: "5 V → 1.1 V and 1.8 V", r04: "SPD read, then link trained", r05: "288 contacts, 144 per side" },
    label:
      "A DDR5 module standing just above its slot, on a piece of desktop motherboard. On the module: eight DRAM chips in a row, a PMIC regulator and its three inductors in the middle, the SPD chip below them, opened over its blocks of memory, and along the lower edge 144 gold contacts split by a key notch. The slot, its latches open, has part of its front wall cut away to show the springs. In front, meandering traces run to the processor, whose lid is cut away to show the die and its memory controller. Around them: inductors and capacitors, the firmware flash, a battery and a PCIe slot. Each step lights the parts at work and runs the request, the current or the data between them.",
    caption:
      "A 133 mm DDR5 module lifted above its slot. The meanders in the traces even out the length of the wires between the processor and the module. The slot wall is cut away to show its springs, and the processor lid is cut away to show the memory controller, at the edge of the die. The SPD chip is drawn about twice its real size and opened: some of its 16 blocks of memory hold the XMP or EXPO profiles.",
  },
});
