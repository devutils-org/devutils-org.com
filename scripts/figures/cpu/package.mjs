// Phase « Le boîtier sur la carte mère » (c01–c03) of the CPU page journey,
// drawn with the anatomy skill, framed by ../journey.mjs.
// The object: a corner of a desktop motherboard around an LGA1700 socket, slightly exploded.
// On the board: the socket (1700 gold contacts, steel retention frame, load plate open, lever up),
// two banks of VRM phases (solid caps, power stages, chokes) fed from the 8-pin EPS connector by a
// PWM controller, and the clock generator with its crystal. Lifted above the socket: the CPU package
// (green substrate with top-side capacitors, heat spreader cut away at one corner to show the die,
// its underfill and the indium solder TIM), a dab of thermal paste on the IHS. Lifted above it all:
// a tower cooler (copper cold plate, base, mounting bar with spring screws, four heat pipes, fins).
// 1 world unit = 1 mm.
import { journey } from "../journey.mjs";

// ---------- world ----------
const BOARD = { x: -66, y: -54, w: 142, d: 128, r: 3 };
const PB = 1.6; // top of the PCB
const HOUSING = { x: -23, y: -28, w: 46, d: 56, r: 1 }; // socket body
const HOUSING_H = 2.4;
const CAVITY = { x: -19.5, y: -23.5, w: 39, d: 47 }; // where the package sits, contacts on its floor
const CAV_Z = PB + 0.9;
const ILM = { x: -30, y: -36, w: 60, d: 72 }; // steel retention frame
const ILM_H = 0.8;
const PLATE_Y = -36.6; // load plate, hinged at the back edge, standing open
const PLATE_H = 50;
const LEVER_X = 25.6;

const PKG = { x: -18.75, y: -22.5, w: 37.5, d: 45, r: 0.8 }; // LGA1700: 37.5 × 45 mm
const PKG_Z = 16; // lifted
const SUB_H = 1.2;
const SUB_TOP = PKG_Z + SUB_H;
const IHS = { x: -14.5, y: -18.5, w: 29, d: 37, r: 1.2 };
const CUT = [-4.5, -6]; // the IHS is cut away for x > CUT[0], y > CUT[1]
const DIE = { x: -5.3, y: -12.2, w: 10.6, d: 24.4, r: 0.2 }; // ≈ 257 mm²
const TIM_CUT = [-1.6, -2.6]; // and the TIM for x > TIM_CUT[0], y > TIM_CUT[1]
const UF_H = 0.15; // bumps + underfill
const DIE_Z = SUB_TOP + UF_H;
const DIE_H = 0.65;
const TIM_Z = DIE_Z + DIE_H;
const TIM_H = 0.4;
const LID_Z = TIM_Z + TIM_H; // underside of the IHS top
const LID_H = 1.8;
const IHS_TOP = LID_Z + LID_H;

const COOL_Z = 50; // underside of the cold plate, lifted
const OFF = [-10, 10]; // the cooler is lifted along a slightly tilted axis, to keep the package in view
const COLD = { x: OFF[0] - 19, y: OFF[1] - 19, w: 38, d: 38, r: 1.5 };
const COLD_H = 2.6;
const BASE = { x: OFF[0] - 22, y: OFF[1] - 20, w: 44, d: 40, r: 1.2 };
const BASE_Z = COOL_Z + COLD_H;
const BASE_H = 6;
const BASE_TOP = BASE_Z + BASE_H;
const PIPES = [-14, -4.7, 4.7, 14].map((x) => [OFF[0] + x, OFF[1]]);
const PIPE_R = 2.6;
const FINS = { x: OFF[0] - 31, y: OFF[1] - 12.5, w: 62, d: 25, r: 1 };
const FIN_Z0 = 70;
const FIN_N = 10;
const FIN_PITCH = 2.4;
const FIN_T = 0.5;
const PIPE_TOP = FIN_Z0 + (FIN_N - 1) * FIN_PITCH + FIN_T + 2.4;

const J = await journey({
  page: "cpu",
  phase: "package",
  fit: [
    [BOARD.x, BOARD.y, 0], [BOARD.x + BOARD.w, BOARD.y, 0], [BOARD.x, BOARD.y + BOARD.d, 0], [BOARD.x + BOARD.w, BOARD.y + BOARD.d, 0],
    [BOARD.x + BOARD.w, BOARD.y + BOARD.d, -1.6],
    [FINS.x, FINS.y, PIPE_TOP], [FINS.x + FINS.w, FINS.y, PIPE_TOP], [FINS.x, FINS.y + FINS.d, PIPE_TOP],
  ],
  azimuth: 45,
  elevation: 31,
  width: 760,
  height: 600,
  pad: 18,
});
const { k, P, at, S, L, D, poly, card } = J;
const depth = (x, y, z = 0) => k.depthOf([x, y, z], P);
const slab = (plan, z, h, tone = "mid", steps = 2, bevel = 0.3, crease = "faint") => S(k.slabOf({ r: 0.4, ...plan }, z, h, P, steps, bevel), { tone, crease });
const flatPoly = (pts, z, cls) => `<path class="${cls}" d="${poly(pts.map(([x, y]) => [x, y, z]), true)}"/>`;
const rect = ({ x, y, w, d }) => [[x, y], [x + w, y], [x + w, y + d], [x, y + d]];
const line2 = (pts, z) => poly(pts.map(([x, y]) => [x, y, z]));

// ---------- VRM layout ----------
const XB = Array.from({ length: 6 }, (_, i) => -27.5 + i * 11); // right bank, phases along y
const YB = Array.from({ length: 6 }, (_, i) => -32.5 + i * 11); // front bank, phases along x
const PWM = { x: 45.5, y: 45.5, w: 7, d: 7, r: 0.5 };
const EPS = { x: 62, y: 38, w: 10.5, d: 21, r: 0.8 };
const EPS_H = 9;
const CLK = { x: -60, y: -9, w: 6, d: 6, r: 0.4 };
const XTAL = { x: -59.6, y: -19, w: 5.2, d: 3.4, r: 0.6 };
const FAN_H = { x: -60, y: 50, w: 10.4, d: 5, r: 0.4 };
const HOLES = [[-39, -39], [39, -39], [-39, 39], [39, 39]];

// ---------- the board ----------
function pcb() {
  const out = [`<path class="iso-halo" d="${k.haloOf(BOARD, -1.6, 1.6, P)}"/>`];
  out.push(card("socket", slab(BOARD, 0, PB, "lo", 6, 0.4)));
  // inner copper layers seen on the board edge
  out.push(L(k.sideSeam(BOARD, 0.55, P, 6) + k.sideSeam(BOARD, 1.05, P, 6), { tone: "faint" }));
  const z = PB;
  const tr = [];
  // 12 V input plane from the EPS connector, behind the right bank and along the front bank
  tr.push(line2([[EPS.x, 44], [60.5, 44], [60.5, -33]], z), line2([[EPS.x, 46.5], [58.8, 46.5], [58.8, -33]], z));
  tr.push(line2([[60.5, 60.5], [-40, 60.5]], z), line2([[EPS.x, 56], [62, 58.8], [-40, 58.8]], z));
  // PWM lines from the controller to each power stage (thin, fanned)
  for (let i = 0; i < 6; i++) tr.push(line2([[PWM.x + 1 + i * 0.9, PWM.y], [PWM.x + 1 + i * 0.9, PWM.y - 2 - i * 0.6], [44, PWM.y - 2 - i * 0.6], [44, XB[5 - i] + 3]], z));
  for (let i = 0; i < 6; i++) tr.push(line2([[PWM.x, PWM.y + 1 + i * 0.9], [PWM.x - 2 - i * 0.6, PWM.y + 1 + i * 0.9], [PWM.x - 2 - i * 0.6, 44], [YB[5 - i] + 3, 44]], z));
  out.push(card("power-delivery", L(tr.join(""), { tone: "faint" })));
  // via farms between the caps and the socket: the Vcore plane drops into the inner layers here
  const vias = [];
  for (let c = 0; c < 2; c++) for (let r = 0; r < 34; r++) vias.push(at([31.6 + c * 1.4, -30 + r * 1.8, z]));
  for (let c = 0; c < 2; c++) for (let r = 0; r < 33; r++) vias.push(at([-37 + r * 1.8, 37.4 + c * 1.4, z]));
  out.push(card("power-delivery", D(vias, { size: 0.32, tone: "lo" })));
  // the clock differential pair, from the clock generator to the socket (under the frame)
  out.push(card("clock", L(line2([[CLK.x + CLK.w, -6.6], [-44, -6.6], [-42, -8.2], [ILM.x, -8.2]], z) + line2([[CLK.x + CLK.w, -5.4], [-44.5, -5.4], [-42.5, -7], [ILM.x, -7]], z), { tone: "lo" })));
  out.push(L(line2([[XTAL.x + XTAL.w / 2, XTAL.y + XTAL.d], [XTAL.x + XTAL.w / 2, CLK.y]], z), { tone: "faint" }));
  // cooler mounting holes (78 mm square, plated) and a board mounting hole at the corner
  out.push(L(HOLES.map(([x, y]) => k.ring(x, y, 3.2, z, P, 24) + k.ring(x, y, 2, z, P, 20)).join(""), { tone: "lo" }));
  out.push(HOLES.map(([x, y]) => `<path class="iso-shade" data-shade="0" d="${k.ring(x, y, 2, z, P, 20)}"/>`).join(""));
  const MH = [68, 66];
  out.push(`<path class="iso-shade" data-shade="0" d="${k.ring(MH[0], MH[1], 1.8, z, P, 20)}"/>`);
  out.push(L(k.ring(MH[0], MH[1], 3.4, z, P, 28) + k.ring(MH[0], MH[1], 1.8, z, P, 20), { tone: "lo" }));
  out.push(D(k.circleRing(MH[0], MH[1], 2.6, 8).map(([x, y]) => at([x, y, z])), { size: 0.3, tone: "lo" }));
  // silkscreen corner marks around the socket keep-out
  const sk = [];
  for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
    const cx = sx * 34, cy = sy * 40;
    sk.push(line2([[cx, cy - sy * 4], [cx, cy], [cx - sx * 4, cy]], z));
  }
  out.push(L(sk.join(""), { tone: "faint" }));
  return out.join("");
}

function choke(cx, cy) {
  const plan = { x: cx - 4.25, y: cy - 4.25, w: 8.5, d: 8.5, r: 0.6 };
  return slab(plan, PB, 5.2, "mid", 2, 0.4) + L(k.planOutline(k.insetPlan(plan, 1.3), PB + 5.2, P, 2), { tone: "faint" }) + D([at([plan.x + 1.5, plan.y + 1.5, PB + 5.2])], { size: 0.3, tone: "lo" });
}
function stage(cx, cy, along) {
  const plan = along === "y" ? { x: cx - 2.5, y: cy - 3, w: 5, d: 6, r: 0.3 } : { x: cx - 3, y: cy - 2.5, w: 6, d: 5, r: 0.3 };
  return slab(plan, PB, 1, "lo", 1, 0.2) + D([at([plan.x + 0.9, plan.y + 0.9, PB + 1])], { size: 0.28, tone: "lo" });
}
function solidCap(cx, cy) {
  const r = 2.2, h = 6;
  return S(k.cylinder(cx, cy, r, PB, h, P, 26, 0.3), { tone: "mid" }) + L(k.ring(cx, cy, r - 0.5, PB + h, P, 22) + k.lineOnTop([cx - 1.1, cy - 1.1], [cx + 1.1, cy + 1.1], PB + h, P) + k.lineOnTop([cx - 1.1, cy + 1.1], [cx + 1.1, cy - 1.1], PB + h, P), { tone: "faint" });
}
function mlcc(cx, cy, along = "x", tone = "mid") {
  const plan = along === "x" ? { x: cx - 0.8, y: cy - 0.45, w: 1.6, d: 0.9, r: 0.1 } : { x: cx - 0.45, y: cy - 0.8, w: 0.9, d: 1.6, r: 0.1 };
  return slab(plan, PB, 0.8, tone, 1, 0, "none");
}

function boardParts() {
  const items = [];
  const add = (x, y, svg) => items.push({ key: depth(x, y), svg });
  // right bank (phases along y): cap, power stage, choke from the socket outward
  XB.forEach((y) => {
    add(37.5, y, card("power-delivery", solidCap(37.5, y)));
    add(44, y, card("power-delivery", stage(44, y, "y")));
    add(52.2, y, card("power-delivery", choke(52.2, y)));
  });
  // front bank (phases along x)
  YB.forEach((x) => {
    add(x, 41.5, card("power-delivery", solidCap(x, 41.5)));
    add(x, 48, card("power-delivery", stage(x, 48, "x")));
    add(x, 56.2, card("power-delivery", choke(x, 56.2)));
  });
  // PWM controller (QFN with its pins), its decoupling
  add(PWM.x + 3.5, PWM.y + 3.5, card("power-delivery", slab(PWM, PB, 0.9, "mid", 1, 0.2) + D([at([PWM.x + 1, PWM.y + 1, PB + 0.9])], { size: 0.3, tone: "hi" }) + D([...Array.from({ length: 6 }, (_, i) => at([PWM.x + PWM.w + 0.5, PWM.y + 0.9 + i * 1.04, PB])), ...Array.from({ length: 6 }, (_, i) => at([PWM.x + 0.9 + i * 1.04, PWM.y + PWM.d + 0.5, PB]))], { size: 0.22, tone: "mid" })));
  add(55, 50, mlcc(55, 50, "y"));
  add(50, 55.5, mlcc(50, 55.5));
  // 8-pin EPS connector at the board corner (pins face up, latch on the outside)
  add(EPS.x + 5, EPS.y + 10, card("power-delivery", eps()));
  // clock generator and its 25 MHz crystal, with load caps
  add(CLK.x + 3, CLK.y + 3, card("clock", slab(CLK, PB, 0.9, "mid", 1, 0.2) + D([at([CLK.x + 1, CLK.y + 1, PB + 0.9])], { size: 0.3, tone: "hi" }) + D([...Array.from({ length: 5 }, (_, i) => at([CLK.x + CLK.w + 0.5, CLK.y + 1 + i * 1, PB])), ...Array.from({ length: 5 }, (_, i) => at([CLK.x + 1 + i * 1, CLK.y + CLK.d + 0.5, PB]))], { size: 0.22, tone: "mid" })));
  add(XTAL.x + 2.6, XTAL.y + 1.7, card("clock", slab(XTAL, PB, 0.4, "lo", 1, 0, "none") + slab(k.insetPlan(XTAL, 0.35), PB + 0.4, 0.5, "hi", 2, 0.15) + L(k.planOutline(k.insetPlan(XTAL, 0.9), PB + 0.9, P, 2), { tone: "faint" })));
  add(-61.6, -17.3, mlcc(-61.6, -17.3, "y", "lo"));
  add(-52.4, -17.3, mlcc(-52.4, -17.3, "y", "lo"));
  add(-51.6, -11, mlcc(-51.6, -11, "x", "lo"));
  // two auxiliary phases on the left (system agent and graphics rails), with their caps
  for (const y of [6, 17]) {
    add(-55, y, card("power-delivery", choke(-55, y)));
    add(-46.4, y, card("power-delivery", stage(-46.4, y, "y")));
    add(-40.6, y, card("power-delivery", solidCap(-40.6, y)));
  }
  // the CPU fan header: a 4-pin shrouded header with its polarising wall
  add(FAN_H.x + 4, FAN_H.y + 2, fanHeader());
  for (const [x, y] of [[-50, 44], [-50, 47], [-58, 40]]) add(x, y, mlcc(x, y, "x", "lo"));
  // a few decoupling caps near the corner of the frame
  for (const [x, y] of [[-36, -44], [-33, -44], [-30, -44], [36, -44]]) add(x, y, mlcc(x, y, "x", "lo"));
  // the socket assembly
  add(0, 0, socket());
  items.sort((a, b) => a.key - b.key);
  return items.map((i) => i.svg).join("");
}

function fanHeader() {
  const out = [slab(FAN_H, PB, 0.6, "lo", 1, 0, "none")];
  // three walls of the shroud and the 4 pins inside
  out.push(slab({ x: FAN_H.x, y: FAN_H.y, w: FAN_H.w, d: 0.8, r: 0.1 }, PB + 0.6, 5.4, "mid", 1, 0.1));
  out.push(slab({ x: FAN_H.x, y: FAN_H.y + 0.8, w: 0.8, d: FAN_H.d - 0.8, r: 0.1 }, PB + 0.6, 5.4, "mid", 1, 0.1));
  for (let i = 0; i < 4; i++) out.push(slab({ x: FAN_H.x + 1.9 + i * 2.54, y: FAN_H.y + 2.3, w: 0.64, d: 0.64, r: 0 }, PB + 0.6, 5.2, "hi", 1, 0, "none"));
  out.push(slab({ x: FAN_H.x + FAN_H.w - 0.8, y: FAN_H.y + 0.8, w: 0.8, d: FAN_H.d - 0.8, r: 0.1 }, PB + 0.6, 5.4, "mid", 1, 0.1));
  return out.join("");
}

function eps() {
  const out = [slab(EPS, PB, EPS_H, "lo", 2, 0.4)];
  const zt = PB + EPS_H;
  // 2 × 4 square cavities on top
  const cav = [];
  for (let c = 0; c < 2; c++) for (let r = 0; r < 4; r++) cav.push({ x: EPS.x + 1.4 + c * 4.4, y: EPS.y + 1.6 + r * 4.6, w: 3.4, d: 3.8, r: 0.6 });
  out.push(cav.map((p) => `<path class="iso-shade" data-shade="0" d="${k.planOutline(p, zt, P, 2)}"/>`).join(""));
  out.push(L(cav.map((p) => k.planOutline(p, zt, P, 2)).join(""), { tone: "lo" }));
  out.push(D(cav.map((p) => at([p.x + p.w / 2, p.y + p.d / 2, zt])), { size: 0.35, tone: "mid" }));
  // the latch on the outer side
  out.push(slab({ x: EPS.x + EPS.w, y: EPS.y + 8, w: 1.2, d: 5, r: 0.2 }, PB + 3, EPS_H - 2, "mid", 1, 0.2));
  return out.join("");
}

// ---------- the socket ----------
function socket() {
  const out = [];
  // retention frame (steel), back and left bars, behind the housing
  const bars = {
    back: { x: ILM.x, y: ILM.y, w: ILM.w, d: HOUSING.y - ILM.y },
    left: { x: ILM.x, y: HOUSING.y, w: HOUSING.x - ILM.x, d: HOUSING.d },
    right: { x: HOUSING.x + HOUSING.w, y: HOUSING.y, w: ILM.x + ILM.w - HOUSING.x - HOUSING.w, d: HOUSING.d },
    front: { x: ILM.x, y: HOUSING.y + HOUSING.d, w: ILM.w, d: ILM.y + ILM.d - HOUSING.y - HOUSING.d },
  };
  const bar = (p) => slab({ ...p, r: 0.2 }, PB, ILM_H, "mid", 1, 0.2);
  out.push(bar(bars.back), bar(bars.left));
  // hinge knuckles at the back, and the open load plate standing on them
  out.push(loadPlate());
  // plastic housing with its cavity and the 1700 contacts
  out.push(slab(HOUSING, PB, HOUSING_H, "lo", 2, 0.3));
  const zt = PB + HOUSING_H;
  out.push(flatPoly(rect(CAVITY), CAV_Z, "iso-shade\" data-shade=\"0"));
  const cx0 = CAVITY.x, cy0 = CAVITY.y;
  out.push(`<path class="iso-shade" data-shade="1" d="${poly([[cx0, cy0, CAV_Z], [cx0 + CAVITY.w, cy0, CAV_Z], [cx0 + CAVITY.w, cy0, zt], [cx0, cy0, zt]], true)}"/>`);
  out.push(`<path class="iso-shade" data-shade="2" d="${poly([[cx0, cy0, CAV_Z], [cx0, cy0 + CAVITY.d, CAV_Z], [cx0, cy0 + CAVITY.d, zt], [cx0, cy0, zt]], true)}"/>`);
  out.push(L(k.planOutline({ ...CAVITY, r: 0 }, zt, P, 1), { tone: "lo" }));
  out.push(L(poly([[cx0, cy0, CAV_Z], [cx0, cy0, zt]]), { tone: "faint" }));
  // contacts: 38 × 46 at 1 mm minus a 6 × 8 central void = 1700
  const pins = [];
  for (let c = 0; c < 38; c++) for (let r = 0; r < 46; r++) {
    if (c >= 16 && c < 22 && r >= 19 && r < 27) continue;
    pins.push(at([cx0 + 1 + c * 1.0, cy0 + 1 + r * 1.0, CAV_Z]));
  }
  out.push(D(pins, { size: 0.26, tone: "mid" }));
  // central void outline and the two orientation keys on the long walls
  out.push(L(k.planOutline({ x: cx0 + 16.5, y: cy0 + 19.5, w: 6, d: 8, r: 0 }, CAV_Z, P, 1), { tone: "faint" }));
  for (const y of [cy0 + 12, cy0 + 34]) {
    out.push(slab({ x: cx0, y, w: 1.2, d: 2, r: 0.2 }, CAV_Z, HOUSING_H - 0.9, "lo", 1, 0, "none"));
  }
  out.push(slab({ x: cx0 + CAVITY.w - 1.2, y: cy0 + 12, w: 1.2, d: 2, r: 0.2 }, CAV_Z, HOUSING_H - 0.9, "lo", 1, 0, "none"));
  // right and front bars, in front of the housing
  out.push(bar(bars.right), bar(bars.front));
  // four screws into the backplate under the board
  const screws = [[-27.5, -33.5], [27.5, -33.5], [-27.5, 33.5], [27.5, 33.5]];
  for (const [x, y] of screws) out.push(S(k.cylinder(x, y, 1.6, PB + ILM_H, 0.9, P, 18, 0.2), { tone: "mid" }) + L(k.lineOnTop([x - 0.9, y + 0.9], [x + 0.9, y - 0.9], PB + ILM_H + 0.9, P), { tone: "lo" }));
  // the lever: a rod along the long side, a latch hook at the front, the handle raised at the back
  out.push(slab({ x: LEVER_X + 1.6, y: 24, w: 2.4, d: 4, r: 0.3 }, PB + ILM_H, 1.6, "mid", 1, 0.2));
  out.push(slab({ x: LEVER_X, y: -30, w: 1.2, d: 58, r: 0.4 }, PB + ILM_H, 1.2, "hi", 1, 0.2));
  // handle raised and swung outward, with its grip
  const PHI = (40 * Math.PI) / 180, LEN = 22;
  const hd = [Math.sin(PHI), 0, Math.cos(PHI)];
  const h0 = [LEVER_X, -31.2, PB + ILM_H];
  out.push(box(h0, [1.2, 0, 0], [0, 1.2, 0], mul3(hd, LEN), "hi"));
  const g0 = add3(h0, mul3(hd, LEN));
  out.push(box(add3(g0, [-0.2, -1.6, 0]), [1.8, 0, -1.8 * 0], [0, 4.4, 0], mul3(hd, 5), "mid"));
  return card("socket", out.join(""));
}

// a box on any axes: corner o, edges u, v, w (world vectors), shaded by facing like the kit's slabs
const add3 = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const mul3 = (a, f) => [a[0] * f, a[1] * f, a[2] * f];
const cross3 = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
function box(o, u, v, w, tone = "mid") {
  const c = (i, j, l) => add3(add3(add3(o, mul3(u, i)), mul3(v, j)), mul3(w, l));
  const centre = c(0.5, 0.5, 0.5);
  const faces = [
    [c(0, 0, 0), c(1, 0, 0), c(1, 1, 0), c(0, 1, 0)], [c(0, 0, 1), c(1, 0, 1), c(1, 1, 1), c(0, 1, 1)],
    [c(0, 0, 0), c(1, 0, 0), c(1, 0, 1), c(0, 0, 1)], [c(0, 1, 0), c(1, 1, 0), c(1, 1, 1), c(0, 1, 1)],
    [c(0, 0, 0), c(0, 1, 0), c(0, 1, 1), c(0, 0, 1)], [c(1, 0, 0), c(1, 1, 0), c(1, 1, 1), c(1, 0, 1)],
  ];
  const { sinA, cosA } = k.cameraOf(P);
  const parts = [], edges = [];
  const all = [];
  for (const f of faces) {
    let n = cross3(add3(f[1], mul3(f[0], -1)), add3(f[3], mul3(f[0], -1)));
    const fc = mul3(add3(add3(f[0], f[1]), add3(f[2], f[3])), 0.25);
    const out = add3(fc, mul3(centre, -1));
    if (n[0] * out[0] + n[1] * out[1] + n[2] * out[2] < 0) n = mul3(n, -1);
    const len = Math.hypot(...n) || 1;
    n = mul3(n, 1 / len);
    all.push(...f);
    if (k.depthOf(n, P) <= 1e-6) continue;
    const d = poly(f, true);
    if (n[2] > 0.6) parts.push(`<path class="iso-top" d="${d}"/>`);
    else {
      const lit = (n[0] * -sinA + n[1] * cosA + 1) / 2;
      parts.push(`<path class="iso-shade" data-shade="${Math.min(3, Math.max(0, Math.floor(lit * 4)))}" d="${d}"/>`);
    }
    edges.push(d);
  }
  const hull = hull2(all.map(at));
  return `<g class="iso-solid"><path class="iso-fill" d="${k.pathOf(hull, true)}"/>${parts.join("")}<path class="iso-line iso-crease" data-tone="faint" d="${edges.join("")}"/><path class="iso-line iso-edge" data-tone="${tone}" d="${k.pathOf(hull, true)}"/></g>`;
}
function hull2(points) {
  const pts = [...points].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const lo = [], up = [];
  for (const p of pts) { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], p) <= 0) lo.pop(); lo.push(p); }
  for (const p of pts.reverse()) { while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], p) <= 0) up.pop(); up.push(p); }
  return [...lo.slice(0, -1), ...up.slice(0, -1)];
}

// the load plate, opened past vertical and leaning back on its hinge
const LEAN = (28 * Math.PI) / 180;
const PL_DIR = [0, -Math.sin(LEAN), Math.cos(LEAN)]; // along the plate, from the hinge
const PL_N = [0, Math.cos(LEAN), Math.sin(LEAN)]; // its thickness, toward the viewer
const PL_O = [0, PLATE_Y + 0.4, PB + ILM_H + 1.2]; // hinge line
const plateAt = (x, t, n = 0) => add3(add3(add3(PL_O, [x, 0, 0]), mul3(PL_DIR, t)), mul3(PL_N, n));
function loadPlate() {
  const out = [];
  const thk = 0.9;
  // hinge knuckles on the back bar of the frame
  for (const x of [-17, 13]) out.push(slab({ x, y: PLATE_Y - 0.6, w: 4, d: 2.4, r: 1 }, PB + ILM_H, 2.4, "mid", 3, 0.2));
  const bar = (x0, x1, t0, t1) => box(plateAt(x0, t0), [x1 - x0, 0, 0], mul3(PL_DIR, t1 - t0), mul3(PL_N, thk), "mid");
  out.push(bar(-22, 22, 0, 5)); // hinge rail
  out.push(bar(-22, -17, 5, PLATE_H - 5), bar(17, 22, 5, PLATE_H - 5)); // side rails
  out.push(bar(-22, 22, PLATE_H - 5, PLATE_H)); // front edge
  out.push(bar(-6, 6, PLATE_H, PLATE_H + 3.6)); // tongue that hooks under the frame screw
  // embossed ribs along the side rails, and the two rivets of the tongue
  out.push(L([-19.5, 19.5].map((x) => poly([plateAt(x, 6, thk), plateAt(x, PLATE_H - 6, thk)])).join(""), { tone: "faint" }));
  out.push(D([plateAt(-3, PLATE_H + 1.8, thk), plateAt(3, PLATE_H + 1.8, thk)].map(at), { size: 0.3, tone: "lo" }));
  return out.join("");
}

// ---------- the package, lifted ----------
function substrateRing() {
  const { x, y, w, d } = PKG;
  // a rectangle with an orientation notch on each long side
  return [[x, y], [x + w, y], [x + w, -6], [x + w - 1.4, -6], [x + w - 1.4, -9.5], [x + w, -9.5], [x + w, y + d], [x, y + d], [x, -9.5], [x + 1.4, -9.5], [x + 1.4, -6], [x, -6]].reverse();
}
function cpuPackage() {
  const out = [];
  out.push(`<path class="iso-halo" d="${k.haloOf(PKG, PB + HOUSING_H, 0, P)}" style="opacity:.55"/>`);
  // substrate: green build-up layers, seen as seams on its edge
  out.push(card("package", S(k.extrude(substrateRing(), PKG_Z, SUB_H, P, { convex: false }), { tone: "mid", inner: "" }) + L(k.ringSeam(substrateRing(), PKG_Z + 0.4, P) + k.ringSeam(substrateRing(), PKG_Z + 0.8, P), { tone: "faint" })));
  // gold land pads seen along the underside edge
  out.push(card("package", D([...Array.from({ length: 34 }, (_, i) => at([PKG.x + 1.2 + i * 1.07, PKG.y + PKG.d, PKG_Z + 0.12])), ...Array.from({ length: 41 }, (_, i) => at([PKG.x + PKG.w, PKG.y + 1.2 + i * 1.04, PKG_Z + 0.12]))], { size: 0.2, tone: "mid" })));
  // top-side capacitors along both short edges, and the pin-1 triangle
  const caps = [];
  for (let i = 0; i < 11; i++) for (const yy of [PKG.y + 1.6, PKG.y + PKG.d - 2.4]) caps.push({ x: -12.5 + i * 2.4, y: yy, w: 1.2, d: 0.8 });
  for (let i = 0; i < 6; i++) caps.push({ x: PKG.x + 1.2, y: -2 + i * 2.6, w: 0.8, d: 1.2 }, { x: PKG.x + PKG.w - 2, y: 0 + i * 2.6, w: 0.8, d: 1.2 });
  caps.sort((a, b) => depth(a.x, a.y) - depth(b.x, b.y));
  out.push(card("package", caps.map((c) => slab({ ...c, r: 0.1 }, SUB_TOP, 0.5, "hi", 1, 0, "none")).join("")));
  out.push(card("package", `<path class="iso-line" data-tone="mid" d="${poly([[PKG.x + 1, PKG.y + PKG.d - 1, SUB_TOP], [PKG.x + 4, PKG.y + PKG.d - 1, SUB_TOP], [PKG.x + 1, PKG.y + PKG.d - 4, SUB_TOP]], true)}"/>`));
  // the cavity under the heat spreader
  // the shadow of the lid on the substrate, along the cut edges
  out.push(flatPoly([[CUT[0], CUT[1]], [IHS.x + IHS.w - 1.6, CUT[1]], [IHS.x + IHS.w - 1.6, CUT[1] + 1.6], [CUT[0] + 1.6, CUT[1] + 1.6], [CUT[0] + 1.6, IHS.y + IHS.d - 1.6], [CUT[0], IHS.y + IHS.d - 1.6]], SUB_TOP, "iso-shade\" data-shade=\"0"));
  // underfill fillet, die (flip-chip: we see its back), indium solder TIM
  out.push(card("package power-management", slab({ ...DIE, x: DIE.x - 0.5, y: DIE.y - 0.5, w: DIE.w + 1, d: DIE.d + 1, r: 0.6 }, SUB_TOP, UF_H, "lo", 2, 0, "none") + `<g class="cp-die">${slab(DIE, DIE_Z, DIE_H, "hi", 1, 0.15, "lo")}</g>`));
  // the solder TIM, itself cut back a step further so the bare back of the die shows
  const [tx, ty] = TIM_CUT;
  const timRing = [[DIE.x, DIE.y], [DIE.x + DIE.w, DIE.y], [DIE.x + DIE.w, ty], [tx, ty], [tx, DIE.y + DIE.d], [DIE.x, DIE.y + DIE.d]].reverse();
  out.push(card("thermal package", `<g class="cp-tim">${S(k.extrude(timRing, TIM_Z, TIM_H, P, { convex: false }), { tone: "mid" })}</g>`));
  // heat spreader: skirt on the outer edge, then the top plate, both cut away at the front corner
  const [cx, cy] = CUT;
  const sk = 1.6;
  const skirts = [
    { x: IHS.x, y: IHS.y, w: IHS.w, d: sk },
    { x: IHS.x, y: IHS.y + sk, w: sk, d: IHS.d - sk },
    { x: IHS.x + IHS.w - sk, y: IHS.y + sk, w: sk, d: cy - IHS.y - sk },
    { x: IHS.x + sk, y: IHS.y + IHS.d - sk, w: cx - IHS.x - sk, d: sk },
  ];
  const lidRing = [[IHS.x, IHS.y], [IHS.x + IHS.w, IHS.y], [IHS.x + IHS.w, cy], [cx, cy], [cx, IHS.y + IHS.d], [IHS.x, IHS.y + IHS.d]].reverse();
  const lid =
    skirts.map((p) => slab({ ...p, r: 0 }, SUB_TOP, LID_Z - SUB_TOP, "mid", 1, 0, "none")).join("") +
    S(k.extrude(lidRing, LID_Z, LID_H, P, { convex: false, bevel: 0.3 }), { tone: "mid" });
  // engraved outline and the rule lines of the laser marking
  const eng = k.onTop([[IHS.x + 2.4, cy - 1.4], [IHS.x + 2.4, IHS.y + 2.4], [IHS.x + IHS.w - 2.4, IHS.y + 2.4], [IHS.x + IHS.w - 2.4, cy - 1.4], [cx - 1.4, cy - 1.4], [cx - 1.4, IHS.y + IHS.d - 2.4], [IHS.x + 2.4, IHS.y + IHS.d - 2.4]], IHS_TOP, P, true);
  const marks = [0, 1, 2].map((i) => k.lineOnTop([IHS.x + 4.5, IHS.y + 5 + i * 2.2], [IHS.x + 4.5 + [12, 17, 9][i], IHS.y + 5 + i * 2.2], IHS_TOP, P)).join("");
  out.push(card("package", lid + L(eng, { tone: "faint" }) + L(marks, { tone: "faint", free: true })));
  // a dab of thermal paste on the heat spreader
  const PASTE = [-7.5, 8];
  out.push(card("thermal", `<g class="cp-paste">` + S(k.extrude(blob(PASTE[0], PASTE[1], 3.4, 28), IHS_TOP, 0.55, P), { tone: "hi", crease: "none" }) + S(k.extrude(blob(PASTE[0] - 0.3, PASTE[1] - 0.2, 1.8, 20, 1.7), IHS_TOP + 0.55, 0.4, P), { tone: "hi", crease: "none" }) + `</g>`));
  return out.join("");
}
function blob(cx, cy, r, n, seed = 0) {
  return Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2;
    const rr = r * (1 + 0.08 * Math.sin(a * 3 + seed) + 0.05 * Math.cos(a * 5 + seed));
    return [cx + Math.cos(a) * rr, cy + Math.sin(a) * rr];
  });
}

// ---------- the cooler, lifted ----------
function cooler() {
  const out = [];
  out.push(S(k.slabOf(COLD, COOL_Z, COLD_H, P, 4, 0.3), { tone: "hi", crease: "faint" }));
  out.push(slab(BASE, BASE_Z, BASE_H, "mid", 2, 0.4));
  out.push(L(k.sideSeam(BASE, BASE_Z + 2.2, P, 2), { tone: "faint" }));
  // pipe ends seen in the base: the pipes run flat through it (direct-contact grooves under the plate)
  const back = PIPES.filter(([x, y]) => x + y < OFF[0] + OFF[1]), front = PIPES.filter(([x, y]) => x + y >= OFF[0] + OFF[1]);
  const seg = (list, z0, z1) => list.sort((a, b) => depth(...a) - depth(...b)).map(([x, y]) => S(k.cylinder(x, y, PIPE_R, z0, z1 - z0, P, 28), { tone: "hi", crease: "none" })).join("");
  out.push(seg(back, BASE_TOP, FIN_Z0));
  // mounting bar across the base, diagonal, with spring screws at both ends
  const A = [OFF[0] - 29, OFF[1] + 29], B = [OFF[0] + 29, OFF[1] - 29], hw = 2.6;
  const nx = 0.7071 * hw, ny = 0.7071 * hw;
  const barRing = [[A[0] - nx, A[1] - ny], [B[0] - nx, B[1] - ny], [B[0] + nx, B[1] + ny], [A[0] + nx, A[1] + ny]];
  out.push(S(k.extrude(barRing, BASE_TOP, 1.4, P, { bevel: 0.2 }), { tone: "mid" }));
  out.push(seg(front, BASE_TOP, FIN_Z0));
  for (const [x, y] of [A, B]) {
    out.push(S(k.cylinder(x, y, 0.7, BASE_TOP - 8, 8, P, 12), { tone: "lo", crease: "none" }));
    out.push(springZ(x, y, BASE_TOP + 1.4, BASE_TOP + 5.4, 1.5, 4.5));
    out.push(S(k.cylinder(x, y, 2.2, BASE_TOP + 5.4, 1.4, P, 22, 0.3), { tone: "mid" }) + L(k.lineOnTop([x - 1.2, y + 1.2], [x + 1.2, y - 1.2], BASE_TOP + 6.8, P), { tone: "lo" }));
  }
  // fin stack, the pipes passing through every fin
  for (let i = 0; i < FIN_N; i++) {
    const z = FIN_Z0 + i * FIN_PITCH;
    out.push(S(k.slabOf(FINS, z, FIN_T, P, 2, 0), { tone: i === FIN_N - 1 ? "mid" : "lo", crease: "none" }));
    if (i === FIN_N - 1) {
      // the top fin: pipe collars, a fold line along each long edge
      out.push(L(k.lineOnTop([FINS.x + 1.6, FINS.y + 1.6], [FINS.x + FINS.w - 1.6, FINS.y + 1.6], z + FIN_T, P) + k.lineOnTop([FINS.x + 1.6, FINS.y + FINS.d - 1.6], [FINS.x + FINS.w - 1.6, FINS.y + FINS.d - 1.6], z + FIN_T, P), { tone: "faint" }));
    }
    const top = z + FIN_T;
    const next = i === FIN_N - 1 ? PIPE_TOP : FIN_Z0 + (i + 1) * FIN_PITCH;
    out.push(seg([...PIPES], top, next));
    out.push(L(PIPES.map(([x, y]) => k.ring(x, y, PIPE_R + 0.6, top, P, 24)).join(""), { tone: "faint" }));
  }
  // crimped pipe ends
  out.push(D(PIPES.map(([x, y]) => at([x, y, PIPE_TOP])), { size: 0.55, tone: "mid" }));
  return card("thermal", out.join(""));
}
function springZ(x, y, z0, z1, r, turns) {
  const n = Math.round(turns * 18);
  const back = [], front = [];
  let run = [], near = null;
  for (let i = 0; i <= n; i++) {
    const a = (i / n) * turns * Math.PI * 2;
    const p = [x + r * Math.cos(a), y + r * Math.sin(a), z0 + (z1 - z0) * (i / n)];
    const facing = Math.cos(a) * 0.7071 + Math.sin(a) * 0.7071 > 0;
    const pt = at(p);
    if (near === null) near = facing;
    if (facing !== near) { run.push(pt); (near ? front : back).push(k.pathOf(run)); run = [pt]; near = facing; continue; }
    run.push(pt);
  }
  if (run.length > 1) (near ? front : back).push(k.pathOf(run));
  return L(back.join(""), { tone: "faint" }) + L(front.join(""), { tone: "mid" });
}

// ---------- paths for each step ----------
const DIE_SEEN = [2.2, 5, TIM_Z]; // on the bare back of the die
const PATHS = {
  // 12 V in at the EPS connector → plane → power stage → choke → cap → via farm → contacts → substrate → die
  c01: [
    [EPS.x + 3.6, EPS.y + 6, PB + EPS_H], [EPS.x + 3.6, EPS.y + 6, PB], [60.5, 44, PB], [60.5, XB[4], PB], [56.4, XB[4], PB + 5.2], [52.2, XB[4], PB + 5.2],
    [44, XB[4], PB + 1], [37.5, XB[4], PB + 6], [32.3, XB[4], PB], [HOUSING.x + HOUSING.w, XB[4], PB + HOUSING_H], [15, 12, CAV_Z],
    [15, 12, PKG_Z - 0.5, "hide"], [15, 12, PKG_Z + 0.2], [12, 10, SUB_TOP], [DIE.x + DIE.w, 8, DIE_Z + 0.2], DIE_SEEN,
  ],
  // crystal → clock generator → differential pair → contacts → package → PLL on the die
  c02: [
    [XTAL.x + 2.6, XTAL.y + 1.7, PB + 0.9], [CLK.x + 3, CLK.y + 3, PB + 0.9], [CLK.x + CLK.w, -6, PB], [-44.3, -6, PB], [-42.3, -7.6, PB], [ILM.x, -7.6, PB],
    [HOUSING.x, -7.6, PB + HOUSING_H], [-16, -7.6, CAV_Z], [-16, -7.6, PKG_Z - 0.5, "hide"], [-16, -7.6, PKG_Z + 0.2], [-14, -9, SUB_TOP],
    [CUT[0] + 0.6, CUT[1] + 0.6, TIM_Z + TIM_H], DIE_SEEN,
  ],
  // die → TIM → IHS → paste → cold plate → base → heat pipe → fins
  c03: [
    DIE_SEEN, [TIM_CUT[0], 5, TIM_Z + TIM_H], [CUT[0], 4, LID_Z + 0.4], [-4, 5, IHS_TOP], [-7.5, 8, IHS_TOP + 0.95],
    [-7.5, 8, COOL_Z - 0.4, "hide"], [COLD.x + COLD.w, 16, COOL_Z + 1.3], [BASE.x + BASE.w, 14, BASE_Z + 3], [PIPES[3][0], PIPES[3][1] + 2.6, BASE_TOP],
    [PIPES[3][0], PIPES[3][1] + 2.6, PIPE_TOP], [PIPES[3][0], FINS.y + FINS.d, FIN_Z0 + (FIN_N - 1) * FIN_PITCH + FIN_T], [FINS.x + FINS.w, FINS.y + FINS.d, FIN_Z0 + (FIN_N - 1) * FIN_PITCH + FIN_T],
  ],
};
const READOUT = {
  c01: "12 V → ≈ 1 V · > 100 A",
  c02: "100 MHz × 40 = 4 GHz",
  c03: "≈ 125 W · Tj < 100 °C",
};

J.write({
  file: "package",
  fig: "Fig 1",
  title: "Le boîtier sur la carte mère",
  label:
    "Un coin de carte mère de PC de bureau autour d'un socket LGA1700, en vue éclatée. Sur la carte : le socket et ses 1700 contacts dorés, son cadre de maintien en acier, sa plaque de charge ouverte et son levier relevé ; deux rangées d'étages VRM (condensateurs, étages de puissance, selfs) alimentées par le connecteur 8 broches et pilotées par un contrôleur PWM ; le générateur d'horloge et son quartz. Au-dessus du socket, le processeur soulevé : son substrat vert avec ses condensateurs, son capot métallique découpé dans un coin pour montrer la puce de silicium et la soudure à l'indium qui la couvre, une noisette de pâte thermique. Tout en haut, le ventirad soulevé : semelle en cuivre, base, barre de fixation à vis à ressort, quatre caloducs et leurs ailettes. Chaque étape allume les pièces qui travaillent et fait courir le courant, l'horloge ou la chaleur entre elles.",
  caption:
    "Un coin de carte mère autour d'un socket LGA1700 (Intel Core de 12e à 14e génération), en vue éclatée : le boîtier de 37,5 × 45 mm est soulevé au-dessus de ses 1700 contacts, son capot coupé dans un coin pour montrer la puce d'environ 257 mm², et le ventirad est soulevé au-dessus. Le courant arrive par les douze phases du VRM, l'horloge de 100 MHz par le générateur et son quartz, la chaleur repart par le capot, la pâte et les caloducs.",
  body: [pcb(), boardParts(), cpuPackage(), cooler()],
  paths: PATHS,
  readouts: READOUT,
  holds: { c03: 1.4 },
  extraCss: `<style>
.hwf-figure .cp-die .iso-top{fill:#303036}
.hwf-figure .hwf-card[data-on] .cp-die .iso-top{fill:#4a4a52}
.hwf-figure .cp-tim .iso-top{fill:#262626}
.hwf-figure .hwf-card[data-on] .cp-tim .iso-top{fill:#363636}
.hwf-figure .cp-paste .iso-top{fill:#3a3a3a}
.hwf-figure .hwf-card[data-on] .cp-paste .iso-top{fill:#5a5a5a}
</style>`,
  anchors: {
    "power-delivery": [52.2, XB[2], PB + 5.2],
    socket: [CAVITY.x + 6, CAVITY.y + CAVITY.d - 4, CAV_Z],
    package: [PKG.x + 2, PKG.y + PKG.d - 6, SUB_TOP],
    clock: [CLK.x + 3, CLK.y + 3, PB + 0.9],
    "power-management": [3, 9, TIM_Z],
    thermal: [FINS.x + 6, FINS.y + FINS.d, FIN_Z0 + 12],
  },
  en: {
    title: "The package on the motherboard",
    readouts: { c01: "12 V → ≈ 1 V · > 100 A", c02: "100 MHz × 40 = 4 GHz", c03: "≈ 125 W · Tj < 100 °C" },
    label:
      "A corner of a desktop motherboard around an LGA1700 socket, in an exploded view. On the board: the socket with its 1700 gold contacts, its steel retention frame, its load plate open and its lever raised; two rows of VRM stages (capacitors, power stages, chokes) fed by the 8-pin connector and driven by a PWM controller; the clock generator and its crystal. Above the socket, the processor lifted: its green substrate with its capacitors, its metal lid cut away at one corner to show the silicon die and the indium solder on it, a dab of thermal paste. At the top, the cooler lifted: copper cold plate, base, mounting bar with spring screws, four heat pipes and their fins. Each step lights the parts at work and runs the current, the clock or the heat between them.",
    caption:
      "A corner of a motherboard around an LGA1700 socket (Intel Core 12th to 14th gen), exploded: the 37.5 × 45 mm package is lifted above its 1700 contacts, its lid cut away at one corner to show the ≈ 257 mm² die, and the cooler is lifted above it. Power comes in through the twelve VRM phases, the 100 MHz clock from the generator and its crystal, and the heat leaves through the lid, the paste and the heat pipes.",
  },
});
