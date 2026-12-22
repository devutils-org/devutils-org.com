// Phase « Le pipeline, cycle par cycle » (c16–c19) of the CPU page journey, drawn with the
// anatomy skill (MIT), framed by ../journey.mjs.
// The object: an assembly line on a bench. Eight stations stand behind a conveyor four lanes
// wide (superscalar); instruction tokens sit on every station at once and advance in lockstep,
// one station per cycle. Two hoppers feed the line (SMT), a fork gate on the fetch station is
// the branch predictor, a reject trough along the front takes the wrong-path tokens on a
// flush, the retire station carries the reorder buffer as a ring of slots, a tray with eight
// grooves is the 256-bit vector unit and a dial counts the cycles.
import { journey } from "../journey.mjs";

// ---------- world ----------
const BENCH = { x: -366, y: -100, w: 712, d: 204, r: 8 };
const BT = 14; // bench top
const PITCH = 72;
const SX = (s) => -252 + s * PITCH; // station s (0..7) centre on x; slot -1 is under the hoppers
const LANES = [-22.5, -7.5, 7.5, 22.5];
const RAILS = [-30, -15, 0, 15, 30];
const BELT = { x: -350, y: -31, w: 686, d: 62, r: 1.5 };
const BZ = 24.6; // belt surface
const TOK = 11; // token plan size
const TOK_H = 7;
const ST = { y: -84, d: 46, w: 60 }; // station housings, behind the belt
const ST_Z = 44; // housing top
const TROUGH = { x: -298, y: 37, w: 362, d: 16 }; // reject trough, front of stations 0..3
const TR_Z = 23.5; // trough wall top
const VEC = { x: 84, y: 58, w: 108, d: 42, r: 2 }; // vector tray, in front of execute
const DIAL = { c: [262, 76], r: 19 }; // cycle counter
const HOP = { x: -324, ys: [-17, 17], z0: 50, z1: 74 }; // SMT hoppers

const J = await journey({
  page: "cpu",
  phase: "pipeline",
  fit: [
    [BENCH.x, BENCH.y, 0], [BENCH.x + BENCH.w, BENCH.y, 0], [BENCH.x, BENCH.y + BENCH.d, 0], [BENCH.x + BENCH.w, BENCH.y + BENCH.d, 0],
    [HOP.x - 16, -34, HOP.z1 + 2], [HOP.x + 16, -34, HOP.z1 + 2], [SX(1), ST.y, 74], [SX(7), ST.y, 66],
  ],
  azimuth: 44,
  elevation: 36,
  width: 760,
  height: 470,
  pad: 22,
});
const { k, P, at, S, L, D, poly, card } = J;
const depth = (x, y, z = 0) => k.depthOf([x, y, z], P);
const box = (plan, z, h, tone = "mid", bevel = 0.4, opts = {}) => S(k.slabOf({ r: 0.6, ...plan }, z, h, P, 3, bevel), { tone, ...opts });
const cyl = (cx, cy, r, z, h, tone = "mid", opts = {}) => S(k.cylinder(cx, cy, r, z, h, P, Math.max(14, Math.round(r * 5))), { tone, ...opts });
const ringL = (cx, cy, r, z, tone = "lo") => L(k.ring(cx, cy, r, z, P, Math.max(16, Math.round(r * 6))), { tone });
const screws = (plan, z, inset = 2.4, size = 0.5) => D(k.corners(plan, inset).map(([x, y]) => at([x, y, z])), { size, tone: "mid" });
// a line on the front face (y = const) of a part
const onY = (y, pts) => poly(pts.map(([x, z]) => [x, y, z]));
const onX = (x, pts) => poly(pts.map(([y, z]) => [x, y, z]));

// ---------- bench ----------
function bench() {
  const out = [`<path class="iso-halo" d="${k.haloOf(BENCH, 0, BT, P)}"/>`];
  for (const [x, y] of k.corners(BENCH, 14)) out.push(box({ x: x - 7, y: y - 7, w: 14, d: 14, r: 2 }, 0, 4, "lo", 0.4));
  out.push(S(k.slabOf(BENCH, 4, BT - 4, P, 8, 1.2), { tone: "mid" }));
  // groove along the top, 4 in from the edge, and corner screws
  out.push(L(k.planOutline(k.insetPlan(BENCH, 4), BT, P, 8), { tone: "faint" }));
  out.push(screws(BENCH, BT, 9, 0.55));
  // the ruler on the front face: a tick every 9, a major one under every station (one cycle of travel)
  const F = BENCH.y + BENCH.d;
  const minor = [], major = [];
  for (let x = SX(-1) - 4 * 9; x <= SX(8) + 2 * 9; x += 9) {
    const big = Math.round((x - SX(0)) / 9) % 8 === 0;
    (big ? major : minor).push(onY(F, [[x, 12.6], [x, big ? 7.4 : 10]]));
  }
  out.push(L(onY(F, [[SX(-1) - 4 * 9, 12.6], [SX(8) + 2 * 9, 12.6]]), { tone: "lo" }));
  out.push(L(minor.join(""), { tone: "lo" }) + L(major.join(""), { tone: "mid" }));
  out.push(D(Array.from({ length: 8 }, (_, s) => at([SX(s), F, 5.6])), { size: 0.45, tone: "mid" }));
  // label plate with three rule lines, on the right of the front face
  const lp = onY(F, [[296, 11.4], [336, 11.4], [336, 5.2], [296, 5.2]]);
  out.push(L(lp + "Z", { tone: "lo" }));
  out.push(L([10, 8.4, 6.8].map((z, i) => onY(F, [[299, z], [333 - i * 8, z]])).join(""), { tone: "faint", free: true }));
  return out.join("");
}

// ---------- stations ----------
function housing(s, h = ST_Z - BT, ids = "pipeline") {
  const cx = SX(s);
  const plan = { x: cx - ST.w / 2, y: ST.y, w: ST.w, d: ST.d, r: 2.4 };
  const front = ST.y + ST.d;
  const out = [box({ ...plan, r: 3 }, BT, 2, "lo", 0.3), box(plan, BT + 2, h - 2, "mid", 1)];
  // seams wrapping the front and side faces, a ventilation row and a status lamp
  out.push(L(k.sideSeam(plan, BT + 8, P, 3), { tone: "faint" }));
  out.push(L(Array.from({ length: 7 }, (_, i) => onY(front, [[cx - 18 + i * 4, BT + 4.6], [cx - 18 + i * 4, BT + 6.6]])).join(""), { tone: "lo" }));
  out.push(cyl(cx + ST.w / 2 - 5, front - 4, 1.6, BT + h, 1.4, "lo") + D([at([cx + ST.w / 2 - 5, front - 4, BT + h + 1.4])], { size: 0.7, tone: "hi" }));
  out.push(screws(plan, BT + h, 3));
  // small engraved plate on the front face (rule lines stand for the stage name)
  out.push(L(onY(front, [[cx - 20, BT + 22], [cx - 2, BT + 22], [cx - 2, BT + 13], [cx - 20, BT + 13]]) + "Z", { tone: "lo" }));
  out.push(L([19.4, 16.4].map((z, i) => onY(front, [[cx - 17.6, BT + z], [cx - 6 - i * 4, BT + z]])).join(""), { tone: "faint", free: true }));
  out.push(D([at([cx + 8, front, BT + 17.5])], { size: 0.5, tone: "lo" }));
  return card(ids, out.join(""));
}

// 0 fetch: the fork gate (predictor) is a Y chute on top, with the branch history as pegs
const GATE = { c: [SX(0) + 6, ST.y + 24], z: ST_Z + 3.2 };
function fetchHead() {
  const cx = SX(0), z = ST_Z;
  const out = [];
  const plate = { x: cx - 22, y: ST.y + 4, w: 44, d: 36, r: 2 };
  out.push(box(plate, z, 2, "mid", 0.3));
  // two inlet chutes (taken / fall-through) converging into one outlet toward the belt
  const zt = z + 2;
  const bar = (a, b, wdt) => {
    const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy), nx = (-dy / l) * wdt, ny = (dx / l) * wdt;
    return k.extrude([[a[0] + nx, a[1] + ny], [b[0] + nx, b[1] + ny], [b[0] - nx, b[1] - ny], [a[0] - nx, a[1] - ny]], zt, 1.2, P);
  };
  const [gx, gy] = GATE.c;
  const walls = [
    bar([cx - 18, ST.y + 8], [gx - 3, gy - 4], 0.8),
    bar([cx - 18, ST.y + 22], [gx - 4, gy - 0.5], 0.8),
    bar([cx - 6, ST.y + 8], [gx + 1, gy - 5], 0.8),
    bar([gx + 3, gy + 1], [gx + 12, gy + 12], 0.8),
    bar([gx - 3, gy + 3], [gx + 6, gy + 14], 0.8),
  ];
  out.push(card("branch-predictor", walls.map((w) => S(w, { tone: "mid", crease: "none" })).join("")));
  out.push(card("branch-predictor", cyl(gx, gy, 1.6, zt, 2.4, "hi") + `<path class="iso-line cpf-flap" data-tone="lit" data-part="flap"/>`));
  // the pattern history: eight pegs, the taken ones raised
  const hist = [1, 1, 1, 1, 1, 1, 1, 0];
  const pegs = hist.map((t, i) => cyl(cx - 18 + i * 4.6, ST.y + 34, 1.3, zt, t ? 2.6 : 0.8, t ? "hi" : "lo")).join("");
  out.push(card("branch-predictor", L(k.planOutline({ x: cx - 21, y: ST.y + 31.6, w: 37, d: 4.8, r: 1 }, zt, P, 2), { tone: "lo" }) + pegs));
  return out.join("");
}
// 1 decode: a small press, column at the back, arm forward, plunger over a die block
function decodeHead() {
  const cx = SX(1), z = ST_Z, out = [];
  out.push(box({ x: cx - 16, y: ST.y + 18, w: 30, d: 20, r: 1 }, z, 3, "lo", 0.3));
  out.push(box({ x: cx - 9, y: ST.y + 23, w: 16, d: 10, r: 0.6 }, z + 3, 2.2, "hi", 0.3));
  out.push(box({ x: cx - 6, y: ST.y + 4, w: 10, d: 10, r: 1 }, z, 26, "mid", 0.6));
  out.push(box({ x: cx - 7, y: ST.y + 3, w: 12, d: 30, r: 1.2 }, z + 22, 5, "mid", 0.6));
  out.push(cyl(cx - 1, ST.y + 28, 2.4, z + 9, 13, "mid"));
  out.push(cyl(cx - 1, ST.y + 28, 4, z + 7, 2.2, "hi"));
  out.push(screws({ x: cx - 7, y: ST.y + 3, w: 12, d: 30 }, z + 27, 2));
  return out.join("");
}
// 2 rename: two spools of physical-register tags and a tag table
function renameHead() {
  const cx = SX(2), z = ST_Z, out = [];
  out.push(box({ x: cx - 22, y: ST.y + 4, w: 44, d: 14, r: 1.4 }, z, 2.4, "lo", 0.3));
  out.push(L(k.planOutline({ x: cx - 19, y: ST.y + 6.6, w: 38, d: 9, r: 0.4 }, z + 2.4, P, 1), { tone: "faint" }));
  out.push(D(Array.from({ length: 16 }, (_, i) => at([cx - 16.5 + (i % 8) * 4.7, ST.y + 9 + Math.floor(i / 8) * 4.2, z + 2.4])), { size: 0.55, tone: "hi" }));
  for (const dx of [-10, 10]) {
    out.push(cyl(cx + dx, ST.y + 30, 8, z, 1.2, "lo"));
    out.push(cyl(cx + dx, ST.y + 30, 6.4, z + 1.2, 6, "hi"));
    out.push(cyl(cx + dx, ST.y + 30, 8, z + 7.2, 1.2, "mid"));
    out.push(ringL(cx + dx, ST.y + 30, 3, z + 8.4, "lo") + D([at([cx + dx, ST.y + 30, z + 8.4])], { size: 0.6 }));
  }
  return out.join("");
}
// 3 schedule: the reservation station, a rack of cups where micro-ops wait for their operands
function scheduleHead() {
  const cx = SX(3), z = ST_Z, out = [];
  const rack = { x: cx - 22, y: ST.y + 5, w: 44, d: 34, r: 1.6 };
  out.push(box(rack, z, 5, "mid", 0.4));
  const cups = [];
  for (let j = 0; j < 4; j++) for (let i = 0; i < 6; i++) cups.push([cx - 17.5 + i * 7, ST.y + 10.5 + j * 7.6]);
  out.push(L(cups.map(([x, y]) => k.ring(x, y, 2.4, z + 5, P, 16)).join(""), { tone: "lo" }));
  const waiting = [1, 3, 4, 8, 9, 13, 17, 18, 22];
  out.push(waiting.map((i) => box({ x: cups[i][0] - 1.6, y: cups[i][1] - 1.6, w: 3.2, d: 3.2, r: 0.3 }, z + 5, 1.6, "hi", 0)).join(""));
  return out.join("");
}
// 4 execute: the ALUs, four pistons on a manifold (one per execution port)
const PISTONS = [0, 1, 2, 3].map((i) => [SX(4) - 15 + i * 10, ST.y + 24]);
function executeHead() {
  const cx = SX(4), z = ST_Z, out = [];
  out.push(box({ x: cx - 22, y: ST.y + 16, w: 44, d: 16, r: 1.4 }, z, 6, "mid", 0.5));
  out.push(L(k.sideSeam({ x: cx - 22, y: ST.y + 16, w: 44, d: 16, r: 1.4 }, z + 3, P, 3), { tone: "faint" }));
  for (const [x, y] of PISTONS) {
    out.push(cyl(x, y, 3.8, z + 6, 1.2, "lo"));
    out.push(`<g data-part="piston">${cyl(x, y, 2.4, z + 7.2, 9, "hi") + cyl(x, y, 3.4, z + 16.2, 1.6, "mid")}</g>`);
  }
  // the branch unit's lamp: lights when a jump is checked
  out.push(cyl(cx - 16, ST.y + 8, 3, z, 2, "lo"));
  out.push(`<g data-part="checklamp" class="cpf-lamp">${cyl(cx - 16, ST.y + 8, 2, z + 2, 1.4, "hi")}</g>`);
  out.push(box({ x: cx + 4, y: ST.y + 4, w: 16, d: 8, r: 1 }, z, 4, "lo", 0.3));
  return out.join("");
}
// 5 memory: the load/store unit as a cabinet of drawers
function memoryHead() {
  const cx = SX(5), z = ST_Z, out = [];
  const cab = { x: cx - 20, y: ST.y + 10, w: 40, d: 28, r: 1.2 };
  out.push(box(cab, z, 16, "mid", 0.6));
  const f = cab.y + cab.d;
  for (let i = 0; i < 3; i++) {
    const z0 = z + 1.6 + i * 4.8;
    out.push(L(onY(f, [[cab.x + 2, z0], [cab.x + cab.w - 2, z0], [cab.x + cab.w - 2, z0 + 3.8], [cab.x + 2, z0 + 3.8]]) + "Z", { tone: "lo" }));
    out.push(D([at([cx, f, z0 + 1.9])], { size: 0.6, tone: "hi" }));
  }
  // one drawer pulled out a little: the load queue
  out.push(box({ x: cx - 18, y: f, w: 36, d: 6, r: 0.4 }, z + 11.2, 3.8, "hi", 0.3));
  out.push(screws(cab, z + 16, 2.4));
  return out.join("");
}
// 6 writeback: the register file, two rows of sixteen pegs
function writebackHead() {
  const cx = SX(6), z = ST_Z, out = [];
  const blk = { x: cx - 22, y: ST.y + 10, w: 44, d: 22, r: 1.4 };
  out.push(box(blk, z, 6, "mid", 0.5));
  const pegs = [];
  for (let j = 0; j < 2; j++) for (let i = 0; i < 8; i++) pegs.push([cx - 18.2 + i * 5.2, ST.y + 16 + j * 9, [0, 3, 5, 6, 10, 12].includes(i + j * 8)]);
  out.push(pegs.map(([x, y, up]) => cyl(x, y, 1.5, z + 6, up ? 4 : 1.4, up ? "hi" : "lo")).join(""));
  return out.join("");
}
// 7 retire: the reorder buffer as a ring of slots, read in order by a pointer arm
const ROB = { c: [SX(7), ST.y + 22], r: 15, n: 24, z: ST_Z + 3.6 };
function retireHead() {
  const [cx, cy] = ROB.c, z = ST_Z, out = [];
  out.push(cyl(cx, cy, 19, z, 2, "lo"));
  out.push(cyl(cx, cy, 18, z + 2, 1.6, "mid"));
  out.push(L(k.knurl(cx, cy, 19, z, z + 2, 48, P, 0.3), { tone: "faint" }));
  const slots = Array.from({ length: ROB.n }, (_, i) => {
    const a = (i / ROB.n) * Math.PI * 2;
    return [cx + Math.cos(a) * ROB.r, cy + Math.sin(a) * ROB.r];
  });
  out.push(L(slots.map(([x, y]) => k.ring(x, y, 1.5, ROB.z, P, 12)).join(""), { tone: "lo" }));
  out.push(`<g data-part="robpegs"></g>`);
  out.push(cyl(cx, cy, 4, ROB.z, 3, "hi"));
  out.push(`<path class="iso-line cpf-arm" data-tone="hi" data-part="robarm"/>`);
  out.push(D([at([cx, cy, ROB.z + 3])], { size: 0.7 }));
  return card("rob", out.join(""));
}

function stations() {
  const heads = [fetchHead, decodeHead, renameHead, scheduleHead, executeHead, memoryHead, writebackHead, retireHead];
  return heads.map((h, s) => housing(s) + h()).join("");
}

// ---------- the conveyor ----------
function conveyorBack() {
  const out = [];
  const frame = { x: BELT.x - 4, y: -34, w: BELT.w + 8, d: 68, r: 3 };
  out.push(box(frame, BT, 9, "lo", 0.6));
  out.push(L(k.sideSeam(frame, BT + 4.5, P, 3), { tone: "faint" }));
  // the drum axles at both ends, seen on the front of the frame
  for (const x of [BELT.x + 4, BELT.x + BELT.w - 4]) {
    out.push(`<path class="iso-shade" data-shade="2" d="${k.sideRing([x, 34.05, BT + 5.6], 3.4, "y", P, 20)}"/>` + L(k.sideRing([x, 34.05, BT + 5.6], 3.4, "y", P, 20), { tone: "mid" }) + D([at([x, 34.05, BT + 5.6])], { size: 0.6 }));
  }
  // bolts along the front of the frame
  out.push(D(Array.from({ length: 20 }, (_, i) => at([BELT.x + 14 + i * 34.6, 34, BT + 4.5])), { size: 0.5, tone: "mid" }));
  out.push(card("superscalar", S(k.slabOf(BELT, BT + 9, BZ - BT - 9, P, 2, 0.2), { tone: "mid", crease: "none" })));
  // belt slats: moved with the tokens, clipped to the belt
  const top = k.pathOf(k.roundedPlan(BELT, 2).map(([x, y]) => at([x, y, BZ])), true);
  const slats = [];
  for (let x = BELT.x - PITCH; x <= BELT.x + BELT.w; x += PITCH / 4) slats.push(poly([[x, BELT.y, BZ], [x, BELT.y + BELT.d, BZ]]));
  out.push(`<clipPath id="cpf-belt"><path d="${top}"/></clipPath><g clip-path="url(#cpf-belt)"><g data-part="slats">${L(slats.join(""), { tone: "faint" })}</g></g>`);
  return out.join("");
}
const rail = (y) => card("superscalar", box({ x: BELT.x, y: y - 0.7, w: BELT.w, d: 1.4, r: 0.4 }, BZ, 2, "mid", 0));
function lanes() {
  // rail, lane, rail, lane… back to front: each lane's tokens sit behind the next rail
  const out = [rail(RAILS[0])];
  LANES.forEach((_, j) => out.push(`<g data-part="lane" data-lane="${j}"></g>`, rail(RAILS[j + 1])));
  return out.join("");
}

// ---------- hoppers (SMT) ----------
function frustum(cx, cy, b, t, z0, z1, tone = "mid", cls = "") {
  // an open square hopper: bottom b × b at z0, top t × t at z1
  const B = [[-b, -b], [b, -b], [b, b], [-b, b]].map(([x, y]) => [cx + x, cy + y, z0]);
  const T = [[-t, -t], [t, -t], [t, t], [-t, t]].map(([x, y]) => [cx + x, cy + y, z1]);
  const pts = [...B, ...T].map(at);
  const hull = [...pts].sort((p, q) => p[0] - q[0] || p[1] - q[1]);
  const cross = (o, a, c) => (a[0] - o[0]) * (c[1] - o[1]) - (a[1] - o[1]) * (c[0] - o[0]);
  const lower = [], upper = [];
  for (const p of hull) { while (lower.length > 1 && cross(lower.at(-2), lower.at(-1), p) <= 0) lower.pop(); lower.push(p); }
  for (const p of [...hull].reverse()) { while (upper.length > 1 && cross(upper.at(-2), upper.at(-1), p) <= 0) upper.pop(); upper.push(p); }
  const outline = [...lower.slice(0, -1), ...upper.slice(0, -1)];
  const [vx, vy] = k.towardViewer(P);
  const { sinA, cosA } = { sinA: Math.sin((P.azimuth * Math.PI) / 180), cosA: Math.cos((P.azimuth * Math.PI) / 180) };
  const sides = [[0, 1, [0, -1]], [1, 2, [1, 0]], [2, 3, [0, 1]], [3, 0, [-1, 0]]];
  const out = [`<path class="iso-fill" d="${k.pathOf(outline, true)}"/>`];
  // inside: the far walls seen through the open top
  const inner = [];
  for (const [i, j, n] of sides) {
    const facing = n[0] * vx + n[1] * vy > 0;
    const face = k.pathOf([B[i], B[j], T[j], T[i]].map(at), true);
    if (!facing) inner.push(`<path class="iso-shade" data-shade="0" d="${face}"/>`);
  }
  out.push(...inner);
  // a few tokens waiting inside, seen through the open top
  out.push(`<g class="${cls}">${[[-4, -3], [3, -5], [-1, 3]].map(([dx, dy]) => S(k.slabOf({ x: cx + dx - 2.6 - 3, y: cy + dy - 2.6 - 3, w: 5.2, d: 5.2, r: 0.4 }, z1 - 4, 2.4, P, 1), { tone: "hi" })).join("")}</g>`);
  for (const [i, j, n] of sides) {
    if (!(n[0] * vx + n[1] * vy > 0)) continue;
    const lit = (n[0] * -sinA + n[1] * cosA + 1) / 2;
    const shade = Math.min(3, Math.max(0, Math.floor(lit * 4)));
    out.push(`<path class="iso-shade" data-shade="${shade}" d="${k.pathOf([B[i], B[j], T[j], T[i]].map(at), true)}"/>`);
  }
  const rim = k.pathOf(T.map(at), true);
  out.push(`<path class="iso-line" data-tone="mid" d="${rim}"/>`);
  const edges = [];
  for (const [i, j, n] of sides) if (n[0] * vx + n[1] * vy > 0) edges.push(k.pathOf([B[i], B[j]].map(at)));
  // vertical edges only where a seen side meets another side
  for (let i = 0; i < 4; i++) {
    const seen = sides.filter(([a, b]) => a === i || b === i).some(([, , n]) => n[0] * vx + n[1] * vy > 0);
    if (seen) edges.push(k.pathOf([B[i], T[i]].map(at)));
  }
  out.push(`<path class="iso-line iso-edge" data-tone="${tone}" d="${edges.join("")}"/>`);
  return `<g class="iso-solid">${out.join("")}</g>`;
}
function hopperFrame(back) {
  // a portal over the belt entrance: four posts, two cross bars, a plate, then the hoppers
  const out = [];
  const posts = [[HOP.x - 18, -40], [HOP.x + 18, -40], [HOP.x - 18, 40], [HOP.x + 18, 40]].filter(([, y]) => (back ? y < 0 : y > 0));
  for (const [x, y] of posts) {
    out.push(box({ x: x - 2.5, y: y - 2.5, w: 5, d: 5, r: 0.6 }, BT, 3, "lo", 0.2));
    out.push(box({ x: x - 1.6, y: y - 1.6, w: 3.2, d: 3.2, r: 0.4 }, BT + 3, HOP.z0 - 4 - BT - 3, "mid", 0));
  }
  if (back) return out.join("");
  const plate = { x: HOP.x - 20, y: -42, w: 40, d: 84, r: 1.6 };
  out.push(box(plate, HOP.z0 - 4, 2.6, "mid", 0.4));
  out.push(screws(plate, HOP.z0 - 1.4, 2.4));
  const hop = [];
  HOP.ys.forEach((y, t) => {
    hop.push(cyl(HOP.x, y, 3.6, HOP.z0 - 4 - 7, 7, "mid"));
    hop.push(cyl(HOP.x, y, 5, HOP.z0 - 1.4, 1.4, "lo"));
    hop.push(frustum(HOP.x, y, 5, 14, HOP.z0, HOP.z1, "hi", t ? "cpt cpt-b" : "cpt"));
  });
  out.push(card("smt", hop.join("")));
  return out.join("");
}

// ---------- reject trough (flush) ----------
function troughBack() {
  const out = [];
  out.push(box({ x: TROUGH.x, y: TROUGH.y, w: TROUGH.w, d: TROUGH.d, r: 1 }, BT, 1, "lo", 0));
  out.push(`<path class="hwf-bay cpf-trough-floor" d="${poly([[TROUGH.x + 1.2, TROUGH.y + 1.2, BT + 1], [TROUGH.x + TROUGH.w - 1.2, TROUGH.y + 1.2, BT + 1], [TROUGH.x + TROUGH.w - 1.2, TROUGH.y + TROUGH.d - 1.2, BT + 1], [TROUGH.x + 1.2, TROUGH.y + TROUGH.d - 1.2, BT + 1]], true)}"/>`);
  out.push(box({ x: TROUGH.x, y: TROUGH.y, w: TROUGH.w, d: 1.2, r: 0 }, BT + 1, TR_Z - BT - 1, "lo", 0));
  out.push(box({ x: TROUGH.x, y: TROUGH.y, w: 1.2, d: TROUGH.d, r: 0 }, BT + 1, TR_Z - BT - 1, "lo", 0));
  // the lip: a sloped plate from the belt edge down into the trough
  const lip = poly([[TROUGH.x + 2, 34, BZ - 0.4], [TROUGH.x + TROUGH.w - 2, 34, BZ - 0.4], [TROUGH.x + TROUGH.w - 2, TROUGH.y + 1.2, TR_Z], [TROUGH.x + 2, TROUGH.y + 1.2, TR_Z]], true);
  out.push(`<path class="iso-shade" data-shade="3" d="${lip}"/>` + L(lip, { tone: "lo" }));
  // old rejects lying in the trough
  const old = [[-270, 44], [-246, 48], [-196, 43], [-120, 46], [-70, 48], [-52, 42], [22, 45]];
  out.push(old.map(([x, y]) => S(k.slabOf({ x: x - 4, y: y - 4, w: 8, d: 8, r: 0.6 }, BT + 1, 5, P, 2, 0.3), { tone: "lo" })).join(""));
  return card("speculation", out.join(""));
}
function troughFront() {
  const out = [];
  out.push(box({ x: TROUGH.x, y: TROUGH.y + TROUGH.d - 1.2, w: TROUGH.w, d: 1.2, r: 0 }, BT + 1, TR_Z - BT - 1, "mid", 0));
  out.push(box({ x: TROUGH.x + TROUGH.w - 1.2, y: TROUGH.y, w: 1.2, d: TROUGH.d, r: 0 }, BT + 1, TR_Z - BT - 1, "mid", 0));
  out.push(L(onY(TROUGH.y + TROUGH.d, [[TROUGH.x + 2, BT + 5], [TROUGH.x + TROUGH.w - 2, BT + 5]]), { tone: "faint" }));
  out.push(D([TROUGH.x + 8, TROUGH.x + TROUGH.w / 2, TROUGH.x + TROUGH.w - 8].map((x) => at([x, TROUGH.y + TROUGH.d, BT + 7.5])), { size: 0.5, tone: "mid" }));
  return card("speculation", out.join(""));
}

// ---------- vector unit ----------
const GROOVE = (i) => VEC.x + 12 + i * 11.6; // centre x of lane i
const VSEG = { y0: VEC.y + 4, y1: VEC.y + 24, d: 8, w: 10.4, z: BT + 5 };
function vectorTray() {
  const out = [];
  out.push(box(VEC, BT, 4, "lo", 0.5));
  out.push(box({ x: VEC.x + 3, y: VEC.y + 2, w: VEC.w - 6, d: 12, r: 1 }, BT + 4, 1, "mid", 0.2)); // loading plate
  const z = BT + 4;
  const grooves = [];
  for (let i = 0; i < 8; i++) {
    const g = { x: GROOVE(i) - 5.6, y: VEC.y + 15, w: 11.2, d: 22 };
    grooves.push(`<path class="iso-shade" data-shade="0" d="${poly([[g.x + 0.6, g.y, z], [g.x + g.w - 0.6, g.y, z], [g.x + g.w - 0.6, g.y + g.d, z], [g.x + 0.6, g.y + g.d, z]], true)}"/>`);
    grooves.push(L(poly([[g.x + 0.6, g.y, z], [g.x + 0.6, g.y + g.d, z]]) + poly([[g.x + g.w - 0.6, g.y, z], [g.x + g.w - 0.6, g.y + g.d, z]]), { tone: "lo" }));
  }
  out.push(grooves.join(""));
  // a 32-bit adder at the end of each lane
  const adders = [];
  for (let i = 0; i < 8; i++) {
    const a = { x: GROOVE(i) - 4.6, y: VEC.y + 37.5, w: 9.2, d: 5, r: 0.6 };
    adders.push(box(a, z, 4, "mid", 0.3) + D([at([GROOVE(i), a.y + 2.5, z + 4])], { size: 0.45, tone: "mid" }));
  }
  out.push(adders.join(""));
  out.push(screws(VEC, z, 2.2));
  // the 256-bit register strap over the loading plate
  out.push(box({ x: VEC.x + 5, y: VEC.y + 2.6, w: VEC.w - 10, d: 1.6, r: 0.3 }, z + 1, 3, "mid", 0));
  return card("vector-unit", out.join("") + `<g data-part="vec"></g>`);
}

// ---------- drive motor, back right ----------
function motor() {
  const out = [];
  const plate = { x: 292, y: -94, w: 46, d: 50, r: 2 };
  out.push(box(plate, BT, 2, "lo", 0.3));
  out.push(screws(plate, BT + 2, 3));
  out.push(cyl(314, -78, 12, BT + 2, 2, "lo"));
  out.push(cyl(314, -78, 11, BT + 4, 22, "mid"));
  out.push(L(k.knurl(314, -78, 11, BT + 6, BT + 24, 40, P, 0.6), { tone: "faint" }));
  out.push(cyl(314, -78, 8, BT + 26, 3, "lo") + D([at([314, -78, BT + 29])], { size: 0.6 }));
  out.push(box({ x: 302, y: -62, w: 24, d: 16, r: 1.4 }, BT + 2, 12, "mid", 0.5));
  out.push(cyl(314, -54, 4, BT + 14, 2, "hi"));
  // the drive belt from the gearbox pulley to the conveyor drum
  out.push(L(poly([[318, -46, BT + 8], [330, -34.5, BT + 8]]) + poly([[310, -46, BT + 8], [322, -34.5, BT + 8]]), { tone: "lo" }));
  return out.join("");
}

// ---------- cycle dial ----------
function dial() {
  const [cx, cy] = DIAL.c, out = [];
  const base = { x: cx - 30, y: cy - 22, w: 64, d: 44, r: 3 };
  out.push(box(base, BT, 3, "lo", 0.4));
  out.push(screws(base, BT + 3, 3));
  out.push(cyl(cx, cy, DIAL.r + 1.5, BT + 3, 6, "mid"));
  out.push(L(k.knurl(cx, cy, DIAL.r + 1.5, BT + 3.6, BT + 8.4, 64, P), { tone: "faint" }));
  out.push(cyl(cx, cy, DIAL.r, BT + 9, 0.6, "lo", { crease: "none" }));
  const t = k.radialTicks(cx, cy, DIAL.r - 1.6, 20, 5, BT + 9.6, [1.6, 3.2], P);
  out.push(L(t.minor, { tone: "lo" }) + L(t.major, { tone: "mid" }));
  out.push(L(k.radialTicks(cx, cy, DIAL.r - 1.6, 20, 20, BT + 9.6, [1.6, 3.4], P).major, { tone: "hi" }));
  out.push(`<path class="iso-line cpf-needle" data-tone="lit" data-part="needle"/>`);
  out.push(cyl(cx, cy, 1.6, BT + 9.6, 1, "hi") + D([at([cx, cy, BT + 10.6])], { size: 0.5 }));
  // small sub-dial counting the laps (×20)
  const [sx, sy] = [cx + 24, cy + 12];
  out.push(cyl(sx, sy, 5, BT + 3, 2.4, "mid"));
  out.push(L(k.radialTicks(sx, sy, 4.2, 10, 5, BT + 5.4, [0.8, 1.6], P).major, { tone: "lo" }));
  out.push(`<path class="iso-line" data-tone="hi" data-part="subneedle"/>`);
  // reset button
  out.push(cyl(cx - 24, cy - 14, 2.4, BT + 3, 1.6, "lo") + cyl(cx - 24, cy - 14, 1.6, BT + 4.6, 1.2, "hi"));
  return out.join("");
}

// ---------- assemble ----------
// back to front: station machines (sorted on x) and hopper back posts, conveyor, lanes,
// trough back + dump layer + trough front, hopper portal front, vector tray, dial.
const body = [
  bench(),
  hopperFrame(true),
  stations(),
  motor(),
  conveyorBack(),
  troughBack(),
  lanes(),
  `<g data-part="dump"></g>`,
  troughFront(),
  hopperFrame(false),
  vectorTray(),
  dial(),
];

// ---------- steps ----------
const SZ = BZ + TOK_H + 2;
const mid = (s, y = 0) => [SX(s), y, SZ];
const PATHS = {
  c16: [[SX(-1), 0, HOP.z0 - 6], mid(-1), mid(0), mid(1), mid(2), mid(3), mid(4), mid(5), mid(6), mid(7), [SX(7), ST.y + ST.d, ST_Z], [ROB.c[0], ROB.c[1], ROB.z + 3]],
  c17: [[GATE.c[0], GATE.c[1], GATE.z], [SX(0), ST.y + ST.d, ST_Z], mid(0, 7.5), mid(1, 7.5), mid(2, 7.5), mid(3, 7.5), mid(4, 7.5), [SX(4), ST.y + ST.d, ST_Z], [SX(5), ST.y + ST.d, ST_Z], [SX(7) - 20, ST.y + ST.d, ST_Z], [ROB.c[0], ROB.c[1], ROB.z + 3]],
  c18: [[PISTONS[1][0], PISTONS[1][1], ST_Z + 17.8], [SX(4), ST.y + ST.d, ST_Z], mid(4, 7.5), mid(3, 7.5), [SX(3), 46, BT + 4], [SX(0), 46, BT + 4], [SX(0), 30, BZ], [SX(0), ST.y + ST.d, ST_Z], [GATE.c[0], GATE.c[1], GATE.z]],
  c19: [[HOP.x, HOP.ys[0], HOP.z1], [HOP.x, HOP.ys[0], HOP.z0 - 6], mid(-1, -7.5), mid(0, -7.5), mid(1, -7.5), mid(2, -7.5), mid(3, -7.5), mid(4, 22.5), [SX(4) + 30, 34, BZ], [GROOVE(0), VEC.y + 6, BT + 10], [GROOVE(7), VEC.y + 6, BT + 10], [GROOVE(7), VEC.y + 30, BT + 9]],
};
const READOUT = {
  c16: "8 étages × 4 voies · 1 étage par cycle",
  c17: "saut prédit pris · résultats provisoires",
  c18: "mal prédit · ≈ 15 à 20 cycles perdus",
  c19: "256 bits = 8 × 32 bits · 2 fils",
};

const LIVE = {
  SX: Array.from({ length: 10 }, (_, i) => SX(i - 1)),
  LANES, BZ, TOK, TOK_H, PITCH,
  TROUGH: { y: TROUGH.y + TROUGH.d / 2, z: BT + 1, x0: TROUGH.x + 8, x1: TROUGH.x + TROUGH.w - 8 },
  GATE, ROB, DIAL: { c: DIAL.c, r: DIAL.r, z: BT + 9.6 }, SUB: { c: [DIAL.c[0] + 24, DIAL.c[1] + 12], z: BT + 5.4 },
  VEC: { xs: Array.from({ length: 8 }, (_, i) => GROOVE(i)), ...VSEG },
  PISTON_DZ: 2.2,
};

J.write({
  file: "pipeline",
  fig: "Fig 4",
  title: "Le pipeline, cycle par cycle",
  label:
    "Une chaîne de montage sur un établi. Huit postes alignés derrière un convoyeur à quatre voies : chargement, décodage, renommage, ordonnancement, exécution, mémoire, écriture, retrait. Des jetons d'instruction occupent tous les postes à la fois et avancent d'un poste par cycle. À l'entrée, deux trémies alimentent la chaîne ; sur le poste de chargement, un aiguillage en Y prédit les sauts ; devant la chaîne, une goulotte de rebut reçoit les jetons jetés ; au dernier poste, un anneau de cases garde les résultats dans l'ordre ; devant l'exécution, un plateau à huit rainures fait huit additions d'un coup ; un cadran compte les cycles.",
  caption:
    "Le cœur vu comme une chaîne de montage. Le vrai pipeline d'un cœur récent compte 15 à 20 étages, regroupés ici en 8 postes, et fait avancer 4 à 8 instructions côte à côte. Les jetons pâles sont spéculatifs : lancés après un saut pas encore vérifié, ils finissent dans la goulotte si la prédiction était fausse.",
  en: {
    title: "The pipeline, cycle by cycle",
    label:
      "An assembly line on a bench. Eight stations stand in a row behind a four-lane conveyor: fetch, decode, rename, schedule, execute, memory, writeback, retire. Instruction tokens sit on every station at once and move one station per cycle. At the entrance two hoppers feed the line; on the fetch station a Y-shaped gate predicts the jumps; in front of the line a reject trough takes the discarded tokens; on the last station a ring of slots keeps the results in order; in front of execute a tray with eight grooves does eight additions at once; a dial counts the cycles.",
    caption:
      "The core seen as an assembly line. The real pipeline of a recent core has 15 to 20 stages, grouped here into 8 stations, and moves 4 to 8 instructions side by side. The pale tokens are speculative: issued after a jump not yet checked, they end up in the trough if the guess was wrong.",
    readouts: {
      c16: "8 stages × 4 lanes · 1 stage per cycle",
      c17: "jump predicted taken · results provisional",
      c18: "mispredicted · ≈ 15 to 20 cycles lost",
      c19: "256 bits = 8 × 32 bits · 2 threads",
    },
  },
  body,
  paths: PATHS,
  readouts: READOUT,
  holds: { c18: 1.6, c19: 1.2 },
  anchors: {
    pipeline: [SX(2), ST.y + ST.d, ST_Z - 4],
    superscalar: [SX(1) + 20, RAILS[4], BZ + 2],
    speculation: [SX(1) - 30, TROUGH.y + 8, BT + 4],
    "branch-predictor": [GATE.c[0], GATE.c[1], GATE.z],
    rob: [ROB.c[0], ROB.c[1] + ROB.r, ROB.z],
    "vector-unit": [VEC.x + 4, VEC.y + VEC.d - 4, BT + 4],
    smt: [HOP.x + 9, HOP.ys[1] + 9, HOP.z0 + 12],
  },
  extraLive: `
const W = ${JSON.stringify(LIVE)};
const laneEls = [...svg.querySelectorAll('[data-part="lane"]')];
const dumpEl = svg.querySelector('[data-part="dump"]');
const slats = svg.querySelector('[data-part="slats"]');
const flap = svg.querySelector('[data-part="flap"]');
const needle = svg.querySelector('[data-part="needle"]');
const subneedle = svg.querySelector('[data-part="subneedle"]');
const robarm = svg.querySelector('[data-part="robarm"]');
const robpegs = svg.querySelector('[data-part="robpegs"]');
const vecEl = svg.querySelector('[data-part="vec"]');
const lamp = svg.querySelector('[data-part="checklamp"]');
const pistons = [...svg.querySelectorAll('[data-part="piston"]')];
const X = axisVector(P, [W.PITCH, 0, 0]);
const UP = axisVector(P, [0, 0, 1]);
const CYCLE = 1.15, MOVE = 0.42;
const ease = (t) => t <= 0 ? 0 : t >= 1 ? 1 : 1 - Math.pow(1 - t, 3);
let step = 0, pipe = [], n = 0, clk = 0, cycles = 0, gate = 1, gateShown = 1, check = 0, dumping = [], rejects = [], uid = 0;

function tokenSvg(t, x, y, z = W.BZ) {
  const h = W.TOK / 2;
  const s = solidSvg(slabOf({ x: x - h, y: y - h, w: W.TOK, d: W.TOK, r: 0.8 }, z, W.TOK_H, P, 2, 0.5), { tone: "hi", crease: "lo" });
  const mark = t.br ? '<path class="iso-line cpt-notch" data-tone="lo" d="' + pathOf([iso([x - h + 2, y, z + W.TOK_H], P), iso([x + h - 2, y, z + W.TOK_H], P)]) + '"/>' : "";
  return '<g class="cpt' + (t.th ? " cpt-b" : "") + (t.br ? " cpt-br" : "") + (t.spec ? " cpt-spec" : "") + '" data-uid="' + t.id + '">' + s + mark + '</g>';
}
function group(kind) {
  // one fetch group: up to four tokens, one per lane
  const g = [0, 1, 2, 3].map(() => ({ id: uid++, th: 0, spec: false, br: false }));
  if (kind && kind.short) g[3] = null;
  return g;
}
function reset() {
  pipe = []; dumping = []; rejects = []; n = 0; clk = 0; gate = 1;
  for (let i = 0; i < 10; i++) {
    const g = group(i % 4 === 1 ? { short: true } : null);
    if (step === 3) g.forEach((t) => t && (t.th = i % 2));
    pipe.push(g);
  }
  pipe[9] = [null, null, null, null];
  render();
}
function branchAt() { for (let i = 0; i < pipe.length; i++) for (const t of pipe[i]) if (t && t.br) return i; return -1; }
function advance() {
  n++; cycles++;
  // what leaves at the end and what the hoppers drop in
  pipe.pop();
  const g = group(n % 5 === 2 ? { short: true } : null);
  if (step === 3) g.forEach((t) => t && (t.th = n % 2));
  const period = step === 2 ? 12 : 8;
  if ((step === 1 || step === 2) && n % period === 1) { g[1].br = true; g[2] && (g[2].spec = true); g[3] && (g[3].spec = true); gate = 1; }
  else if ((step === 1 || step === 2) && branchAt() >= 0 && branchAt() < 5) g.forEach((t) => t && (t.spec = true));
  pipe.unshift(g);
  dumping = [];
  // the branch reaches execute (slot 4 = index 5): checked
  const b = branchAt();
  if (b === 5 && (step === 1 || step === 2)) {
    check = 1;
    if (step === 1) for (const row of pipe) for (const t of row) if (t) t.spec = false;
    if (step === 2) {
      for (let i = 0; i <= 5; i++) pipe[i].forEach((t, j) => {
        if (!t || !t.spec) return;
        // where it lands in the trough: in front of its station, a little scattered
        const tx = Math.min(W.TROUGH.x1, Math.max(W.TROUGH.x0, W.SX[i] + ((t.id * 7) % 5) - 2 + (j - 1.5) * 11));
        const ty = W.TROUGH.y + ((t.id * 5) % 5) - 2;
        dumping.push({ t, i, j, tx, ty }); pipe[i][j] = null;
      });
      gate = 0;
    }
    pipe[5].forEach((t) => t && t.br && (t.br = false));
  }
  rejects = rejects.map((r) => ({ ...r, age: r.age + 1 })).filter((r) => r.age < 3);
  render();
}
function render() {
  laneEls.forEach((el, j) => {
    let html = "";
    for (let i = 0; i < pipe.length; i++) { const t = pipe[i][j]; if (t) html += '<g data-i="' + i + '">' + tokenSvg(t, W.SX[i], W.LANES[j]) + '</g>'; }
    el.innerHTML = html;
  });
  // landed rejects first (lower, in the trough), then the ones falling, back lane first
  dumpEl.innerHTML =
    rejects.slice().sort((a, b) => a.ty - b.ty || a.tx - b.tx).map((d) => '<g data-age="' + d.age + '">' + tokenSvg(d.t, d.tx, d.ty, W.TROUGH.z) + '</g>').join("") +
    dumping.slice().sort((a, b) => a.j - b.j || a.i - b.i).map((d) => '<g data-age="-1" data-dx="' + (d.tx - W.SX[d.i]) + '" data-dy="' + (d.ty - W.LANES[d.j]) + '">' + tokenSvg(d.t, W.SX[d.i], W.LANES[d.j]) + '</g>').join("");
  robpegs.innerHTML = robPegs();
}
function robPegs() {
  // occupied slots of the ring between the oldest (head) and the newest (tail)
  const [cx, cy] = W.ROB.c; let out = "";
  const head = cycles % W.ROB.n;
  let provisional = 0; for (const row of pipe) for (const t of row) if (t && t.spec) provisional++;
  for (let k = 0; k < 16; k++) {
    const i = (head + k) % W.ROB.n, a = (i / W.ROB.n) * Math.PI * 2;
    const x = cx + Math.cos(a) * W.ROB.r, y = cy + Math.sin(a) * W.ROB.r;
    const spec = k >= 16 - Math.min(10, Math.ceil(provisional / 2));
    out += '<g class="' + (spec ? "cpt-spec" : "") + '">' + solidSvg(cylinder(x, y, 1.2, W.ROB.z, 2.2, P, 12), { tone: "hi" }) + '</g>';
  }
  return out;
}
function pointer(c, r, z, a) {
  const p0 = iso([c[0], c[1], z], P), p1 = iso([c[0] + Math.sin(a) * r, c[1] - Math.cos(a) * r, z], P);
  return "M" + p0[0].toFixed(1) + " " + p0[1].toFixed(1) + "L" + p1[0].toFixed(1) + " " + p1[1].toFixed(1);
}
function drawVec(u) {
  // the 256-bit operand: eight 32-bit pieces leave the loading plate down their lanes, then come back
  let out = "";
  const lift = Math.sin(Math.PI * Math.min(1, u)) ;
  for (let i = 0; i < 8; i++) {
    const y = W.VEC.y0 + (W.VEC.y1 - W.VEC.y0) * lift;
    out += '<g class="cpt' + (step === 3 && lift > 0.6 ? " cpt-br" : "") + '">' + solidSvg(slabOf({ x: W.VEC.xs[i] - W.VEC.w / 2, y, w: W.VEC.w, d: W.VEC.d, r: 0.6 }, W.VEC.z, 4, P, 2, 0.3), { tone: "hi", crease: "lo" }) + '</g>';
  }
  vecEl.innerHTML = out;
}
function phaseShow(index) {
  step = index; cycles = 0; check = 0; gateShown = gate = 1;
  reset(); frame(0);
  drawVec(0);
}
function frame(e) {
  for (const el of laneEls) for (const g of el.children) {
    const i = +g.dataset.i;
    g.setAttribute("transform", "translate(" + (X[0] * e).toFixed(2) + " " + (X[1] * e).toFixed(2) + ")");
    g.style.opacity = i === 9 ? String(1 - e) : i === 0 ? String(0.25 + 0.75 * e) : "";
  }
  for (const g of dumpEl.children) {
    const age = +g.dataset.age;
    if (age >= 0) { g.style.opacity = String(Math.max(0, 1 - (age + e) / 3) * 0.7); continue; }
    // pushed off the belt toward the viewer, over the lip, then down into the trough
    const dz = -(W.BZ - W.TROUGH.z) * Math.min(1, Math.max(0, (e - 0.35) / 0.65)) ** 1.6;
    const v = axisVector(P, [+g.dataset.dx * e, +g.dataset.dy * Math.min(1, e * 1.4), dz]);
    g.setAttribute("transform", "translate(" + v[0].toFixed(2) + " " + v[1].toFixed(2) + ")");
  }
  slats.setAttribute("transform", "translate(" + (X[0] * e).toFixed(2) + " " + (X[1] * e).toFixed(2) + ")");
}
function phaseFrame({ index, dt, calm }) {
  if (index !== step) phaseShow(index);
  if (calm) { frame(0); setDial(0); setGate(); return; }
  clk += dt;
  if (clk >= CYCLE) {
    clk -= CYCLE;
    // land the dumped tokens before the next shift
    rejects.push(...dumping.map((d) => ({ ...d, age: 0 })));
    advance();
  }
  const e = ease(clk / MOVE);
  frame(e);
  setDial(e);
  gateShown += (gate - gateShown) * Math.min(1, dt * 8);
  setGate();
  check = Math.max(0, check - dt * 0.9);
  lamp.style.opacity = (0.35 + 0.65 * check).toFixed(2);
  pistons.forEach((p, i) => {
    const s = Math.max(0, Math.sin(Math.PI * Math.min(1, Math.max(0, (clk - 0.12 * i) / 0.5)))) * W.PISTON_DZ;
    p.setAttribute("transform", "translate(" + (-UP[0] * s).toFixed(2) + " " + (-UP[1] * s).toFixed(2) + ")");
  });
  if (step === 3) drawVec(((cycles + clk / CYCLE) % 2) / 2 * 1.4);
}
function setDial(e) {
  const c = cycles + e;
  needle.setAttribute("d", pointer(W.DIAL.c, W.DIAL.r - 3, W.DIAL.z + 0.6, (c / 20) * Math.PI * 2));
  subneedle.setAttribute("d", pointer(W.SUB.c, 3.6, W.SUB.z + 0.2, (c / 200) * Math.PI * 2));
  robarm.setAttribute("d", pointer(W.ROB.c, W.ROB.r - 2.6, W.ROB.z + 3, ((cycles % W.ROB.n) / W.ROB.n) * Math.PI * 2 + Math.PI / 2));
}
function setGate() {
  // the flap swings to the inlet it lets through: taken (loop back) or fall-through
  const a = -0.25 * Math.PI + gateShown * 0.5 * Math.PI;
  flap.setAttribute("d", pointer(W.GATE.c, 6, W.GATE.z + 1, a + Math.PI));
}
`,
  extraCss: `<style>
.cpt{transition:opacity .5s var(--anatomy-ease)}
.cpt .iso-top{fill:#7c7c7c}.cpt .iso-shade[data-shade="0"]{fill:#2e2e2e}.cpt .iso-shade[data-shade="1"]{fill:#363636}.cpt .iso-shade[data-shade="2"]{fill:#404040}.cpt .iso-shade[data-shade="3"]{fill:#4a4a4a}
.cpt-b .iso-top{fill:#474747}.cpt-b .iso-shade[data-shade="0"]{fill:#1e1e1e}.cpt-b .iso-shade[data-shade="1"]{fill:#232323}.cpt-b .iso-shade[data-shade="2"]{fill:#292929}.cpt-b .iso-shade[data-shade="3"]{fill:#2f2f2f}
.cpt-br .iso-top{fill:#ededed}.cpt-br .iso-edge{stroke:var(--anatomy-lit)}
.cpt-spec{opacity:.32}
.cpt-notch{stroke-width:1.4px}
.cpf-b .iso-top{fill:#474747}
.cpf-flap{stroke-width:1.6px}
.cpf-needle{stroke-width:1.1px}
.cpf-arm{stroke-width:1.2px}
.cpf-lamp{opacity:.35}
.hwf-bay{fill:var(--anatomy-shade-1)}
</style>`,
});
