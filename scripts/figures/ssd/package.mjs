// Phase « Dans un boîtier de flash » (s11–s14) of the SSD page journey,
// drawn with the anatomy skill, framed by ../journey.mjs.
// The object: one 11.5 × 13.5 mm BGA package of TLC NAND, its black moulding cut away on two sides.
// Bottom to top: solder balls, the substrate with its traces, bond fingers and capacitors, then four
// 1 Tbit dies stacked like stairs so the pads of each stay free, joined by gold wires (the eight data
// wires hop from die to die: the dies share one channel; the others go straight to the substrate).
// The top die shows its four planes (cell arrays with their word-line stairs), a page register along
// each, the row decoders between them; the front plane is cut open on the circuits under the array:
// sense amplifiers, logic and the charge pump with its row of capacitors.
// 1 world unit = 0.1 mm in plan. Thicknesses are exaggerated (a real die is ≈ 0.05 mm thick).
import { journey } from "../journey.mjs";

// ---------- world ----------
const PKG = { x: 0, y: 0, w: 135, d: 115, r: 1.2 };
const SUB_H = 4.4;
const MOLD_X = 14, MOLD_Y = 30; // the moulding is cut away for x > MOLD_X, y > MOLD_Y
const MOLD_TOP = 35;
const DIE_H = 4.4, DAF_H = 1.1, PITCH = DIE_H + DAF_H;
const STEP = 6.2; // stair offset between two dies
const DIE_Y1 = 94;
const DIES = [0, 1, 2, 3].map((j) => {
  const x1 = 118.6 - j * STEP;
  const x0 = Math.max(MOLD_X, x1 - 92);
  return { j, x0, x1, z: SUB_H + j * PITCH + DAF_H, top: SUB_H + (j + 1) * PITCH };
});
const TOP = DIES[3]; // x 14 → 100
const ZT = TOP.top;
const PADS = Array.from({ length: 18 }, (_, i) => 33 + i * 3.4);
const DQ = [5, 6, 7, 8, 9, 10, 11, 12]; // the shared data wires
const FINGER = { x: 123.4, w: 4.4 };

// top die floorplan
const PX = [16, 57.5], PW = 33.5; // plane columns
const PY = [32, 63], PD = 22.8; // plane rows
const REG_D = 4.4, REG_H = 0.8;
const ARR = 3; // height of a cell array
const DEC = { x: 50.6, w: 3.2 };
const CUT_X = 66.5; // the front right plane is cut from here
const PUMP = { x: 68.6, y: 75.4, n: 6, w: 2.9, gap: 0.85, d: 7.4, h: 1.1 };
const regOf = (c, r) => ({ x: PX[c], y: PY[r] + PD + 0.6, w: PW, d: REG_D, r: 0.1 });

const J = await journey({
  page: "ssd",
  phase: "package",
  fit: [[0, 0, MOLD_TOP], [135, 0, MOLD_TOP], [0, 115, MOLD_TOP], [0, 115, -5], [135, 0, -5], [135, 115, -5.4]],
  azimuth: 47,
  elevation: 37,
  width: 760,
  height: 570,
  pad: 16,
});
const { k, P, at, S, L, D, poly, card } = J;
const depth = (x, y, z = 0) => k.depthOf([x, y, z], P);
const slab = (plan, z, h, tone = "mid", crease = "faint", bevel = 0, steps = 1) => S(k.slabOf({ r: 0.1, ...plan }, z, h, P, steps, bevel), { tone, crease });
const face = (pts, cls, extra = "") => `<path class="${cls}"${extra} d="${poly(pts, true)}"/>`;
const quad = ({ x, y, w, d }, z) => [[x, y, z], [x + w, y, z], [x + w, y + d, z], [x, y + d, z]];
const px = k.cameraOf(P).k; // drawing units per world unit
// a small repeatable random, for the moulding grain
let seed = 7;
const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

// ---------- solder balls, under the substrate ----------
function balls() {
  const list = [];
  for (let i = 0; i < 13; i++) for (const y of [110, 100]) list.push([7.5 + i * 10, y]);
  for (let i = 0; i < 9; i++) for (const x of [127.5 + 2.5, 120]) list.push([x, 8 + i * 10]);
  list.sort((a, b) => depth(...a) - depth(...b));
  const R = 2.9;
  return card("nand-package", list.map(([x, y]) => {
    const [cx, cy] = at([x, y, -2.6]);
    const r = R * px;
    const c = (dx, dy, q) => `M${(cx + dx - q).toFixed(1)} ${(cy + dy).toFixed(1)}a${q.toFixed(1)} ${q.toFixed(1)} 0 1 0 ${(2 * q).toFixed(1)} 0a${q.toFixed(1)} ${q.toFixed(1)} 0 1 0 ${(-2 * q).toFixed(1)} 0Z`;
    return `<g class="pk-ball"><path class="iso-shade" data-shade="2" d="${c(0, 0, r)}"/><path class="iso-top" d="${c(-r * 0.22, r * 0.1, r * 0.62)}"/><path class="iso-line iso-edge" data-tone="mid" d="${c(0, 0, r)}"/></g>`;
  }).join(""));
}

// ---------- substrate ----------
function substrate() {
  const out = [];
  out.push(card("nand-package", slab(PKG, 0, SUB_H, "hi", "lo", 0.3, 4) + L([1.1, 2.2, 3.3].map((z) => k.sideSeam(PKG, z, P, 4)).join(""), { tone: "lo" })));
  const z = SUB_H, tr = [], via = [], pth = (pts) => poly(pts.map(([x, y]) => [x, y, z]));
  const X = FINGER.x + FINGER.w;
  PADS.forEach((y, i) => {
    if (i < 10) {
      const vx = i % 2 ? 130.2 : 132.4;
      tr.push(pth([[X, y], [vx, y]])); via.push([vx, y]);
    } else {
      const n = 17 - i;
      const cx = 128.7 + n * 0.72, cy = 96.6 + n * 2.1, ex = 116 - n * 7.4;
      tr.push(pth([[X, y], [cx - 0.5, y], [cx, y + 0.5], [cx, cy - 1], [cx - 1, cy], [ex, cy]])); via.push([ex, cy]);
    }
  });
  // short stubs from the front row of vias toward the ball rows
  const wire = L(tr.join(""), { tone: "mid" }) + L(via.map(([x, y]) => k.ring(x, y, 0.85, z, P, 14)).join(""), { tone: "hi" }) + D(via.map(([x, y]) => at([x, y, z])), { size: 0.6, tone: "mid" });
  const fingers = PADS.map((y) => slab({ x: FINGER.x, y: y - 0.95, w: FINGER.w, d: 1.9 }, z, 0.25, "hi", "none")).join("");
  out.push(card("flash-interface nand-package", `<g class="pk-gold">${wire}${fingers}</g>`));
  // decoupling capacitors on the front strip, and the corner mark
  const caps = [[21, 100.5], [30, 100.5], [39, 100.5]].map(([x, y]) => {
    const p = { x, y, w: 5.6, d: 3 };
    return slab({ ...p, w: 1.3 }, z, 2.6, "hi", "lo") + slab({ x: x + 1.3, y: y + 0.1, w: 3, d: 2.8 }, z, 2.5, "mid", "lo") + slab({ ...p, x: x + 4.3, w: 1.3 }, z, 2.6, "hi", "lo");
  }).join("");
  out.push(card("nand-package", caps + L([[21, 109], [30, 109], [39, 109]].map(([x, y]) => k.planOutline({ x, y, w: 5.6, d: 2, r: 0.3 }, z, P, 2)).join(""), { tone: "lo" })));
  return out.join("");
}

// ---------- the moulding that is left: the back and the left side ----------
function moulding() {
  const X = PKG.w, Y = PKG.d, x = MOLD_X, y = MOLD_Y, z0 = SUB_H, z1 = MOLD_TOP;
  const ring = [[0.6, 0.6], [X - 0.6, 0.6], [X - 0.6, y], [x, y], [x, Y - 0.6], [0.6, Y - 0.6]].reverse();
  const out = [S(k.extrude(ring, z0, z1 - z0, P, { convex: false }), { tone: "hi", crease: "mid" })];
  // the two cut faces show the grain of the filled resin
  out.push(face([[x, y, z0], [X - 0.6, y, z0], [X - 0.6, y, z1], [x, y, z1]], "pk-cut", ' data-face="x"'));
  out.push(face([[x, y, z0], [x, Y - 0.6, z0], [x, Y - 0.6, z1], [x, y, z1]], "pk-cut pk-cut-side"));
  const g = [];
  for (let i = 0; i < 330; i++) g.push(at([x + 1 + rnd() * (X - x - 2.6), y, z0 + 1 + rnd() * (z1 - z0 - 2)]));
  for (let i = 0; i < 190; i++) g.push(at([x, y + 1 + rnd() * (Y - y - 2.6), z0 + 1 + rnd() * (z1 - z0 - 2)]));
  out.push(D(g.filter((_, i) => i % 3), { size: 0.55, tone: "mid" }), D(g.filter((_, i) => i % 3 === 0), { size: 0.9, tone: "mid" }));
  out.push(L(poly([[x, y, z0], [x, y, z1]]), { tone: "mid" }));
  // top: pin 1 dimple and the laser marking (rule lines, no words)
  out.push(face(k.circleRing(7.2, 107, 2.6, 28).map(([a, b]) => [a, b, z1]), "iso-shade", ' data-shade="1"') + L(k.ring(7.2, 107, 2.6, z1, P, 28), { tone: "mid" }));
  out.push(L([[30, 9, 34], [30, 14, 52], [30, 19, 24]].map(([a, b, w]) => k.lineOnTop([a, b], [a + w, b], z1, P)).join(""), { tone: "mid", free: true }));
  const code = [];
  for (let i = 0; i < 12; i++) for (let j = 0; j < 12; j++) if (i === 0 || j === 11 || (j === 0 && i % 2 === 0) || (i === 11 && j % 2) || (i > 0 && i < 11 && j > 0 && rnd() > 0.52)) code.push({ x: 110 + i, y: 9 + j, w: 1, d: 1, r: 0 });
  out.push(code.map((c) => face(quad(c, z1), "pk-code")).join(""));
  return card("nand-package", `<g class="pk-mold">${out.join("")}</g>`);
}

// ---------- the dies ----------
function pads(die) {
  const list = PADS.map((y) => ({ x: die.x1 - 4.3, y: y - 0.95, w: 2.9, d: 1.9 }));
  return card("flash-interface nand-die", `<g class="pk-gold pk-pads" data-die="${die.j}">${list.map((p) => slab(p, die.top, 0.2, "hi", "none")).join("")}</g>`);
}
function dieBody(die) {
  const plan = { x: die.x0, y: MOLD_Y, w: die.x1 - die.x0, d: DIE_Y1 - MOLD_Y, r: 0.2 };
  const glue = { ...plan, x: plan.x + (die.j < 3 ? 0.3 : 0), w: plan.w - (die.j < 3 ? 0.6 : 0.3), d: plan.d - 0.3 };
  return `<g class="pk-glue">${slab(glue, die.z - DAF_H, DAF_H, "lo", "none")}</g>` +
    `<g class="pk-si" data-die="${die.j}">${slab(plan, die.z, DIE_H, "hi", "mid", 0.35)}${L(k.sideSeam(plan, die.top - 1.1, P, 1), { tone: "faint" })}` +
    // the seal ring just inside the saw edge
    L(poly([[die.x1 - 0.8, MOLD_Y, die.top], [die.x1 - 0.8, DIE_Y1 - 0.8, die.top], [plan.x, DIE_Y1 - 0.8, die.top]]), { tone: "lo" }) + `</g>`;
}
function lowerDies() {
  return DIES.slice(0, 3).map((die) => card("nand-die", dieBody(die), ` data-low="${die.j}"`) + pads(die)).join("");
}

// ---------- the top die ----------
function cellArray(c, r) {
  const x = PX[c], y = PY[r], open = c === 1 && r === 1;
  const out = [], steps = 3, h = ARR / steps;
  for (let s = 0; s < steps; s++) {
    // word-line stairs at both ends of the array
    const x0 = x + s * 0.95, x1 = open ? CUT_X : x + PW - s * 0.95;
    out.push(slab({ x: x0, y, w: x1 - x0, d: PD }, ZT + s * h, h, s === steps - 1 ? "hi" : "mid", s === steps - 1 ? "mid" : "none"));
  }
  const xa = x + 1.9, xb = open ? CUT_X : x + PW - 1.9, z = ZT + ARR;
  // the slits between blocks, along the word lines
  const slit = [];
  for (let i = 1; i < 12; i++) slit.push(k.lineOnTop([xa + 0.3, y + (i * PD) / 12], [xb - 0.3, y + (i * PD) / 12], z, P));
  out.push(L(slit.join(""), { tone: "lo" }));
  if (open) out.push(L([0.5, 1, 1.5, 2, 2.5].map((q) => poly([[CUT_X, y, ZT + q], [CUT_X, y + PD, ZT + q]])).join(""), { tone: "mid" }));
  return card("plane", `<g class="pk-array">${out.join("")}</g>`) + `<g class="pk-live pk-wl" data-wl="${c}${r}">${face(quad({ x: xa, y: y + (7 * PD) / 12, w: xb - xa, d: PD / 12 }, z), "pk-glow")}</g>`;
}
function register(c, r) {
  const p = regOf(c, r), z = ZT + REG_H;
  const out = [slab(p, ZT, REG_H, "hi", "mid")];
  const fine = [], big = [];
  for (let i = 1; i < 32; i++) (i % 8 ? fine : big).push(k.lineOnTop([p.x + (i * p.w) / 32, p.y + 0.25], [p.x + (i * p.w) / 32, p.y + p.d - 0.25], z, P));
  fine.push(k.lineOnTop([p.x + 0.25, p.y + p.d / 2], [p.x + p.w - 0.25, p.y + p.d / 2], z, P));
  out.push(L(fine.join(""), { tone: "lo" }), L(big.join(""), { tone: "hi" }));
  const q = [0, 1, 2, 3].map((i) => face(quad({ x: p.x + (i * p.w) / 4 + 0.25, y: p.y + 0.3, w: p.w / 4 - 0.5, d: p.d - 0.6 }, z), "pk-glow", ` data-q="${3 - i}"`)).join("");
  return card("page-register", `<g class="pk-reg">${out.join("")}</g>`) + `<g class="pk-live pk-fill" data-reg="${c}${r}">${q}</g>`;
}
function decoder(r) {
  const y = PY[r], n = 13, out = [];
  for (let i = 0; i < n; i++) out.push(slab({ x: DEC.x, y: y + (i * PD) / n + 0.15, w: DEC.w, d: PD / n - 0.35 }, ZT, 0.7, "mid", "none"));
  return card("peripheral-circuits", `<g class="pk-cmos">${out.join("")}</g>`);
}
function underArray() {
  const z = ZT, out = [], x0 = CUT_X + 1.6, x1 = PX[1] + PW;
  // the footprint of the array that was removed
  out.push(L(k.planOutline({ x: CUT_X, y: PY[1], w: x1 - CUT_X, d: PD, r: 0 }, z, P, 1), { tone: "lo", dashed: false }));
  // sense amplifiers: two rows of narrow cells; then blocks of logic
  for (const y of [PY[1] + 0.8, PY[1] + 3.6]) {
    for (let i = 0; i < 15; i++) out.push(slab({ x: x0 + i * 1.5, y, w: 1.05, d: 2.2 }, z, 0.6, "mid", "none"));
  }
  const blocks = [[0, 6.4, 5.4, 4], [6.2, 6.4, 3.6, 4], [10.6, 6.4, 6.8, 4], [18.2, 6.4, 4.1, 4]];
  for (const [bx, by, w, d] of blocks) {
    out.push(slab({ x: x0 + bx, y: PY[1] + by, w, d }, z, 0.8, "mid", "none"));
    const rows = [];
    for (let i = 1; i < 4; i++) rows.push(k.lineOnTop([x0 + bx, PY[1] + by + (i * d) / 4], [x0 + bx + w, PY[1] + by + (i * d) / 4], z + 0.8, P));
    out.push(L(rows.join(""), { tone: "lo" }));
  }
  const cmos = card("peripheral-circuits", `<g class="pk-cmos">${out.join("")}</g>`);
  // the charge pump: six stages, each a capacitor and its switch, chained by a metal line
  const pump = [], live = [];
  const cx = (i) => PUMP.x + i * (PUMP.w + PUMP.gap);
  for (let i = PUMP.n - 1; i >= 0; i--) {
    const c = { x: cx(i), y: PUMP.y, w: PUMP.w, d: PUMP.d };
    pump.unshift(slab(c, z, PUMP.h, "hi", "mid") + L(k.planOutline({ x: c.x + 0.6, y: c.y + 0.6, w: c.w - 1.2, d: c.d - 1.2, r: 0.1 }, z + PUMP.h, P, 1), { tone: "mid" }));
    live.unshift(face(quad({ x: c.x + 0.6, y: c.y + 0.6, w: c.w - 1.2, d: c.d - 1.2 }, z + PUMP.h), "pk-glow", ` data-stage="${5 - i}"`));
  }
  const sw = Array.from({ length: PUMP.n }, (_, i) => slab({ x: cx(i) + 0.7, y: PUMP.y + PUMP.d + 0.8, w: 1.5, d: 1.3 }, z, 0.5, "hi", "none")).join("");
  // metal: supply pad → switches → the edge of the array; and a stub from each capacitor to its switch
  const ys = PUMP.y + PUMP.d + 1.45;
  const chain = L(poly([[TOP.x1 - 4.3, PADS[17], z], [93.6, PADS[17], z], [93.6, ys, z], [CUT_X, ys, z]]) + Array.from({ length: PUMP.n }, (_, i) => k.lineOnTop([cx(i) + 1.45, PUMP.y + PUMP.d], [cx(i) + 1.45, ys], z, P)).join(""), { tone: "hi" });
  return cmos + card("charge-pump", `<g class="pk-pump">${pump.join("")}${chain}${sw}</g>`) + `<g class="pk-live pk-stages">${live.join("")}</g>`;
}
function topDie() {
  const out = [card("nand-die", dieBody(TOP))];
  // back row, then front row; in each, left to right: every part is behind the next
  out.push(cellArray(0, 0), decoder(0), cellArray(1, 0), register(0, 0), register(1, 0));
  out.push(cellArray(0, 1), decoder(1), cellArray(1, 1), underArray(), register(0, 1), register(1, 1));
  // input and output buffers along the pads
  const io = [];
  for (const i of DQ) io.push(slab({ x: 92.3, y: PADS[i] - 1.3, w: 2.1, d: 2.6 }, ZT, 0.7, "mid", "none"));
  out.push(card("flash-interface", `<g class="pk-cmos">${io.join("")}</g>`), pads(TOP));
  return out.join("");
}

// ---------- bond wires ----------
const padAt = (j, i) => [DIES[j].x1 - 2.8, PADS[i], DIES[j].top + 0.2];
const fingerAt = (i) => [FINGER.x + 2, PADS[i], SUB_H + 0.25];
// a loop that leaves the upper pad straight up, bends, and comes down on the lower one
function loop(a, b, rise, n = 16) {
  const [x0, y, z0] = a, [x1, , z1] = b;
  const p1 = [x0 + (x1 - x0) * 0.1, z0 + rise], p2 = [x1 - (x1 - x0) * 0.12, z0 + rise * 0.9];
  return Array.from({ length: n + 1 }, (_, i) => {
    const t = i / n, u = 1 - t;
    const f = (q0, q1, q2, q3) => u * u * u * q0 + 3 * u * u * t * q1 + 3 * u * t * t * q2 + t * t * t * q3;
    return [f(x0, p1[0], p2[0], x1), y, f(z0, p1[1], p2[1], z1)];
  });
}
const hop = (j, i) => (j ? loop(padAt(j, i), padAt(j - 1, i), 3.4) : loop(padAt(0, i), fingerAt(i), 3.4));
const directDie = (i) => (i >= 1 && i <= 4 ? 4 - i : i >= 13 && i <= 16 ? i - 13 : -1);
function wires() {
  const out = [];
  PADS.forEach((_, i) => {
    const lines = [], ends = [];
    const add = (pts) => { lines.push(poly(pts)); ends.push(at(pts[0]), at(pts[pts.length - 1])); };
    const d = directDie(i);
    if (d >= 0) add(loop(padAt(d, i), fingerAt(i), 4 + d * 1.2, 24));
    else for (const j of [0, 1, 2, 3]) add(hop(j, i));
    const ids = DQ.includes(i) ? "flash-interface nand-package" : "nand-package";
    out.push(card(ids, `<g class="pk-wire">${L(lines.join(""), { tone: "hi" })}${D(ends, { size: 1.25, tone: "hi" })}</g>`));
  });
  return out.join("");
}

// ---------- paths ----------
const I = 8; // the data wire that is followed
const back = (pts) => [...pts].reverse();
const entry = [[130, 68, -2.6], [135, 68, 0.6], [135, PADS[I], SUB_H], [130.2, PADS[I], SUB_H], fingerAt(I)];
const climb = (to) => Array.from({ length: to + 1 }, (_, j) => back(hop(j, I))).flat();
const REG = regOf(1, 0);
const pumpZ = ZT + PUMP.h;
const PATHS = {
  // down the stairs: from the moulding, over the top die, along one wire per die, to a ball
  s11: [[60, MOLD_Y, MOLD_TOP], [60, MOLD_Y, ZT + ARR], [93, 46, ZT + ARR], padAt(3, 4), ...[3, 2, 1, 0].flatMap((j) => hop(j, 5)), [130.2, PADS[5], SUB_H], [135, PADS[5], SUB_H], [135, PADS[5], 0.6]],
  // ball → finger → up the shared wires → top die pad → input buffer → register of the back plane
  s12: [...entry, ...climb(3), [93, PADS[I], ZT + 0.7], [92.2, REG.y + 2.2, ZT + REG_H], [REG.x + REG.w * 0.875, REG.y + 2.2, ZT + REG_H]],
  // supply pad → pump, stage after stage → out along the front plane → row decoder → a word line
  s13: [padAt(3, 17), [93.6, PADS[17], ZT], [93.6, PUMP.y + PUMP.d + 1.45, ZT], [PUMP.x + 5 * 3.75 + 1.45, PUMP.y + PUMP.d + 1.45, ZT + 0.5], [PUMP.x + 5 * 3.75 + 1.45, PUMP.y + 3.7, pumpZ], [PUMP.x + 1.45, PUMP.y + 3.7, pumpZ], [CUT_X, PUMP.y + 3.7, ZT + 0.4], [CUT_X, PUMP.y + 3.7, ZT + ARR], [58, PUMP.y + 3.7, ZT + ARR], [DEC.x + 1.6, PUMP.y + 3.7, ZT + 0.7]],
  // the same channel, but the page now goes to the next die down
  s14: [...entry, ...climb(2)],
};

J.write({
  file: "package",
  fig: "Fig 3",
  title: "Dans un boîtier de flash",
  label:
    "Un boîtier de mémoire flash NAND, sa résine noire découpée à l'avant et à droite. Sous le substrat, les billes de soudure. Sur le substrat, des pistes de cuivre, une rangée de contacts dorés et trois condensateurs. Au centre, quatre puces de silicium empilées en escalier : le bord de chacune dépasse et porte une rangée de plots, reliés par de très fins fils d'or de puce en puce puis au substrat. La puce du dessus montre ses quatre plans de cellules, un registre de page le long de chacun, les décodeurs de lignes au milieu. Le plan de devant est ouvert : on voit dessous les amplificateurs de lecture, la logique et la pompe de charge avec ses six condensateurs. Chaque étape allume les pièces qui travaillent et fait courir les données ou la tension entre elles.",
  caption:
    "Un boîtier BGA de 11,5 × 13,5 mm, sa résine coupée sur deux côtés. Les quatre puces d'un térabit sont décalées pour laisser leurs plots libres ; les huit fils de données passent de l'une à l'autre, car elles partagent le même canal. Sur la puce du dessus, un plan est ouvert pour montrer les circuits logés sous les cellules. Les épaisseurs sont exagérées : une vraie puce fait environ 0,05 mm.",
  body: [`<path class="iso-halo" d="${k.haloOf(PKG, -5, 3, P)}"/>`, balls(), substrate(), moulding(), lowerDies(), topDie(), wires()],
  paths: PATHS,
  readouts: {
    s11: "4 × 1 Tbit = 512 Go par boîtier",
    s12: "4 Kio sur les 16 du registre",
    s13: "≈ 3 V → ≈ 20 V",
    s14: "≈ 0,1 ms SLC · 0,5 à 1,5 ms TLC",
  },
  holds: { s12: 1.6, s13: 1.2, s14: 1.2 },
  extraCss: `<style>
.hwf-figure .pk-si{--anatomy-top:#454a57;--anatomy-shade-0:#2b2e37;--anatomy-shade-2:#3a3e4a;--anatomy-shade-3:#3a3e4a}
.hwf-figure .pk-array{--anatomy-top:#5d6474;--anatomy-lo:#3f4450;--anatomy-shade-0:#343843;--anatomy-shade-2:#464b58}
.hwf-figure .pk-reg{--anatomy-top:#727a8c;--anatomy-lo:#474c59}
.hwf-figure .pk-cmos{--anatomy-top:#5d6474;--anatomy-lo:#3f4450}
.hwf-figure .pk-pump{--anatomy-top:#727a8c}
.hwf-figure .pk-ball{--anatomy-top:#7b8191;--anatomy-shade-2:#4a4e5a}
.hwf-figure .pk-mold{--anatomy-shade-0:#22242b}
.hwf-figure .pk-gold{--anatomy-top:#a89a76;--anatomy-hi:#e9dcb9}
.hwf-figure .pk-wire{--anatomy-hi:#f1e0b2}
.hwf-figure .pk-wire .iso-line{stroke-width:1.15px;transition:stroke .45s,stroke-width .45s}
.hwf-figure .hwf-card[data-on] .pk-wire .iso-line{stroke:var(--anatomy-lit);stroke-width:1.5px}
.hwf-figure .hwf-card[data-on] .pk-cut{fill:var(--anatomy-lit-top);opacity:.45}
.hwf-figure .pk-glow{fill:var(--anatomy-lit);stroke:none;opacity:0}
.hwf-figure .pk-live{pointer-events:none}
.hwf-figure .pk-cut{fill:var(--anatomy-faint);opacity:.55}
.hwf-figure .pk-cut-side{opacity:.8}
.hwf-figure .pk-code{fill:var(--anatomy-mid);opacity:.7}
</style>`,
  // s12: our 4 KiB fill the first quarter of one register, then the other writes fill the rest.
  // s13: the pump's capacitors light one after the other. s14: the programmed word line breathes
  // in the four planes of the busy die while the pulse feeds the die below.
  extraLive: `
const quarters = [...svg.querySelectorAll('[data-reg="10"] [data-q]')];
const others = [...svg.querySelectorAll('[data-reg]:not([data-reg="10"]) [data-q]')];
const stages = [...svg.querySelectorAll("[data-stage]")];
const lines = [...svg.querySelectorAll("[data-wl] .pk-glow")];
const low = [...svg.querySelectorAll("[data-low]")];
const padsOf = [...svg.querySelectorAll(".pk-pads")];
const clamp = (v) => Math.max(0, Math.min(1, v));
const set = (el, v) => { el.style.opacity = v.toFixed(2); };
let time = 0;
function phaseShow(index) {
  time = 0;
  for (const el of [...quarters, ...others, ...stages, ...lines]) set(el, 0);
  // only the dies the step talks about: the top one while its register fills, then also the next one
  const keep = index === 1 ? [] : index === 3 ? ["2"] : ["0", "1", "2"];
  if (index !== 2) for (const el of low) el.toggleAttribute("data-on", keep.includes(el.dataset.low));
  if (index === 1) for (const el of padsOf) el.parentNode.toggleAttribute("data-on", el.dataset.die === "3");
}
function phaseFrame({ index, d, total, after, dt, calm }) {
  time += dt;
  if (index === 1) {
    quarters.forEach((el) => { const q = +el.dataset.q; set(el, calm ? (q ? 0.22 : 0.95) : q ? 0.4 * clamp((after - 0.25 - q * 0.25) / 0.3) : 0.95 * clamp((after + 0.1) / 0.3)); });
  } else if (index === 2) {
    stages.forEach((el) => { const s = +el.dataset.stage; set(el, calm ? 0.25 + s * 0.13 : (0.25 + s * 0.13) * clamp((d / total - 0.2 - s * 0.055) / 0.06)); });
  } else if (index === 3) {
    const v = calm ? 0.7 : 0.5 + 0.35 * Math.sin(time * 2.2);
    lines.forEach((el) => set(el, v));
  }
}`,
  anchors: {
    "nand-package": [74, 14, MOLD_TOP],
    "nand-die": [24, DIE_Y1, TOP.z + 2.4],
    plane: [33, 40, ZT + ARR],
    "page-register": [REG.x + REG.w * 0.55, REG.y + 2.2, ZT + REG_H],
    "charge-pump": [PUMP.x + 9, PUMP.y + 4, pumpZ],
    "peripheral-circuits": [CUT_X + 15.6, PY[1] + 8.4, ZT + 0.8],
    "flash-interface": [FINGER.x + 2.4, PADS[12], SUB_H + 0.25],
  },
  en: {
    title: "Inside a flash package",
    readouts: { s11: "4 × 1 Tbit = 512 GB per package", s12: "4 of the register's 16 KiB", s13: "≈ 3 V → ≈ 20 V", s14: "≈ 0.1 ms SLC · 0.5 to 1.5 ms TLC" },
    label:
      "A NAND flash package, its black resin cut away at the front and on the right. Under the substrate, the solder balls. On the substrate, copper traces, a row of gold contacts and three capacitors. In the middle, four silicon dies stacked like stairs: the edge of each one sticks out and carries a row of pads, joined by very thin gold wires from die to die and then to the substrate. The top die shows its four planes of cells, a page register along each, and the row decoders in the middle. The front plane is open: under it are the sense amplifiers, the logic and the charge pump with its six capacitors. Each step lights the parts at work and runs the data or the voltage between them.",
    caption:
      "An 11.5 × 13.5 mm BGA package, its resin cut away on two sides. The four one-terabit dies are offset to leave their pads free; the eight data wires go from one to the next, because the dies share one channel. On the top die, one plane is open to show the circuits housed under the cells. Thicknesses are exaggerated: a real die is about 0.05 mm thick.",
  },
});
