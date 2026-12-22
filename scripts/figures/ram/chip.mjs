// Phase « À l'intérieur d'une puce » (r11–r15) of the RAM page journey, drawn with the
// anatomy skill, framed by ../journey.mjs.
// The object: one 16 Gbit DDR5 ×8 DRAM chip with its black moulding cut away. The die lies
// face up on its package substrate and solder balls. On the die: 8 bank groups of 4 banks,
// four groups on each side of a central spine; a row decoder along each bank, a column
// decoder at the end of each bank that faces the spine; in the spine, the command side on
// the left, the ECC engines, the pads with their copper pillars, the mode registers, and
// at the right end the 16-deep output queues, the 8 drivers and the 8 data pads.
// Scale: 1 unit ≈ 33 µm in plan (die ≈ 10 × 7 mm); heights are exaggerated.
// Counts that are real: 32 banks, 8 × 17 ECC lamps (128 + 8 bits), 8 lanes × 16 queue cells.
import { journey } from "../journey.mjs";

// ---------- world (z = 0 is the top of the bare die) ----------
const DIE = { x: -151, y: -117, w: 302, d: 234, r: 1.2 };
const DIE_H = 11;
const PKG = { x: -168, y: -134, w: 332, d: 264, r: 4 };
const SUB_H = 5;
const SUB_Z = -DIE_H - SUB_H;
const BALL_H = 12;
const WALL_T = 12, WALL_Z = 13; // the moulding left on the two far sides

const TRAY = 1; // floor of a bank group
const BANK = { w: 28.4, d: 37, h: 4.6 };
const DEC = 5.4; // width of a decoder
const DEC_H = 6;
const GW = 2 * (BANK.w + DEC) + 0.8; // inner width of a group
const PITCH = 74.2;
const GX = [0, 1, 2, 3].map((i) => -145.6 + i * PITCH); // left of the banks of group i
const SPINE = 26; // half width of the spine
const NEAR = SPINE + 2.4; // |y| where the column decoder of the inner bank starts
const ACT = { g: 1, half: 1, col: 0, row: 1 }; // the bank of the story: front half, outer row

const J = await journey({
  page: "ram",
  phase: "chip",
  fit: [
    [PKG.x, PKG.y, SUB_Z - BALL_H], [PKG.x + PKG.w, PKG.y, SUB_Z - BALL_H], [PKG.x, PKG.y + PKG.d, SUB_Z - BALL_H], [PKG.x + PKG.w, PKG.y + PKG.d, SUB_Z - BALL_H],
    [PKG.x, PKG.y, WALL_Z], [PKG.x + PKG.w, PKG.y, WALL_Z], [PKG.x, PKG.y + PKG.d, WALL_Z],
  ],
  azimuth: 47,
  elevation: 41,
  height: 560,
  pad: 14,
});
const { k, P, at, S, L, D, poly, card } = J;
const dep = (x, y, z = 0) => k.depthOf([x, y, z], P);

// ---------- painter: boxes ordered by separating planes ----------
function paint(items) {
  const n = items.length, e = 1e-6;
  const scr = items.map(({ box: b }) => {
    const pts = [];
    for (const x of [b.x0, b.x1]) for (const y of [b.y0, b.y1]) for (const z of [b.z0, b.z1]) pts.push(at([x, y, z]));
    const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
    return [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  });
  const key = items.map(({ box: b }) => dep((b.x0 + b.x1) / 2, (b.y0 + b.y1) / 2, (b.z0 + b.z1) / 2));
  const behind = (a, b) => a.x1 <= b.x0 + e || a.y1 <= b.y0 + e || a.z1 <= b.z0 + e;
  const after = Array.from({ length: n }, () => []), indeg = new Array(n).fill(0);
  for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) {
    const a = scr[i], b = scr[j];
    if (a[1] < b[0] || b[1] < a[0] || a[3] < b[2] || b[3] < a[2]) continue;
    const ij = behind(items[i].box, items[j].box), ji = behind(items[j].box, items[i].box);
    if (ij && ji) continue;
    if (!ij && !ji) console.warn("overlap", items[i].box, items[j].box);
    if (ij) { after[i].push(j); indeg[j]++; } else { after[j].push(i); indeg[i]++; }
  }
  const done = new Array(n).fill(false), out = [];
  for (let c = 0; c < n; c++) {
    let best = -1;
    for (let i = 0; i < n; i++) if (!done[i] && indeg[i] === 0 && (best < 0 || key[i] < key[best])) best = i;
    if (best < 0) { console.warn("cycle"); for (let i = 0; i < n; i++) if (!done[i] && (best < 0 || key[i] < key[best])) best = i; }
    done[best] = true;
    out.push(items[best].svg);
    for (const j of after[best]) indeg[j]--;
  }
  return out.join("");
}
const boxOf = (x0, y0, x1, y1, z0, z1) => ({ x0, y0, x1, y1, z0, z1 });
const slab = (b, tone = "mid", { bevel = 0, crease = "lo", r = 0.2, steps = 2, inner = "" } = {}) =>
  S(k.slabOf({ x: b.x0, y: b.y0, w: b.x1 - b.x0, d: b.y1 - b.y0, r }, b.z0, b.z1 - b.z0, P, steps, bevel), { tone, crease, inner });
const top = (x0, y0, x1, y1, z) => poly([[x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z]], true);
const lineX = (x0, x1, y, z) => poly([[x0, y, z], [x1, y, z]]);
const lineY = (x, y0, y1, z) => poly([[x, y0, z], [x, y1, z]]);
const range = (n) => Array.from({ length: n }, (_, i) => i);
const mid = (b) => [(b.x0 + b.x1) / 2, (b.y0 + b.y1) / 2, b.z1];
const STORY = ' data-story=""'; // the decoders and the bank of the story shine more than their neighbours
const DECO = ' data-bright=""'; // a lighter top at rest
const PEER = ' data-peer=""'; // same card, but not the one of the story: it answers to the hover only

// ---------- package: balls, substrate, moulding ----------
function packageBase() {
  const out = [`<path class="iso-halo" d="${k.haloOf(PKG, SUB_Z - BALL_H, BALL_H, P)}"/>`];
  // 78 balls in two blocks of 3 rows: only those near the two front edges can be seen
  const balls = [];
  for (let i = 0; i < 13; i++) for (const y of [96, 122.5]) balls.push([-159 + i * 26, y]);
  for (const y of [-114, -90, -66, 46, 70, 94]) balls.push([156, y]);
  balls.sort((a, b) => dep(...a) - dep(...b));
  for (const [x, y] of balls) {
    // a sphere is a circle on screen: its shaded body, the lit part of it, its edge
    const [cx, cy] = at([x, y, SUB_Z - BALL_H / 2]), R = (BALL_H / 2 + 0.6) * k.cameraOf(P).k;
    const disc = (dx, dy, f) => k.pathOf(range(28).map((i) => [cx + dx * R + f * R * Math.cos((i / 14) * Math.PI), cy + dy * R + f * R * Math.sin((i / 14) * Math.PI)]), true);
    out.push(card("dram-chip", `<g class="iso-solid"><path class="iso-shade" data-shade="1" d="${disc(0, 0, 1)}"/><path class="iso-shade" data-shade="3" d="${disc(-0.13, -0.13, 0.8)}"/><path class="iso-top" d="${disc(-0.24, -0.1, 0.5)}"/><path class="iso-line iso-edge" data-tone="hi" d="${disc(0, 0, 1)}"/></g>`, PEER));
  }
  const sub = [S(k.slabOf(PKG, SUB_Z, SUB_H, P, 5, 0.6), { tone: "mid", crease: "lo", inner: L(k.sideSeam(PKG, SUB_Z + 1.7, P, 5) + k.sideSeam(PKG, SUB_Z + 3.4, P, 5), { tone: "faint" }) })];
  // vias and short traces in the margin, from the die edge
  const z = -DIE_H, tr = [], vias = [];
  range(40).forEach((i) => { const x = -146 + i * 7.5, y = DIE.y + DIE.d; const o = i % 2 ? 4.5 : 8; tr.push(lineY(x, y, y + o - 1.1, z)); vias.push([x, y + o]); });
  range(29).forEach((i) => { const y = -108 + i * 7.7, x = DIE.x + DIE.w; const o = i % 2 ? 4.5 : 8; tr.push(lineX(x, x + o - 1.1, y, z)); vias.push([x + o, y]); });
  sub.push(L(tr.join(""), { tone: "faint" }), L(vias.map(([x, y]) => k.ring(x, y, 1.1, z, P, 10)).join(""), { tone: "lo" }));
  out.push(card("dram-chip", sub.join(""), PEER));
  // the moulding left standing at the back: an L, with the cut faces at both ends
  const { x: X, y: Y, w: W, d: DD } = PKG;
  const ring = [[X, Y], [X + W, Y], [X + W, Y + WALL_T], [X + WALL_T, Y + WALL_T], [X + WALL_T, Y + DD], [X, Y + DD]];
  const wall = [S(k.extrude(ring, -DIE_H, WALL_Z + DIE_H, P, { convex: false }), { tone: "hi", crease: "mid" })];
  // stipple of the filler grains on the two cut ends and on the inner faces
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const grains = [];
  range(26).forEach(() => { grains.push(at([X + W, Y + 1 + rnd() * (WALL_T - 2), -DIE_H + 2 + rnd() * (WALL_Z + DIE_H - 4)]), at([X + 1 + rnd() * (WALL_T - 2), Y + DD, -DIE_H + 2 + rnd() * (WALL_Z + DIE_H - 4)])); });
  wall.push(D(grains, { size: 0.45, tone: "mid" }));
  range(230).forEach((i) => { const u = rnd(); grains[i] = i % 2 ? at([X + 2 + u * (W - 4), Y + 2 + rnd() * (WALL_T - 4), WALL_Z]) : at([X + 2 + rnd() * (WALL_T - 4), Y + 2 + u * (DD - 4), WALL_Z]); });
  wall.push(D(grains, { size: 0.4, tone: "lo" }));
  out.push(card("dram-chip", wall.join(""), PEER));
  return out.join("");
}

function die() {
  const seams = [[-3, "mid"], [-4.6, "lo"], [-6.2, "faint"]].map(([z, tone]) => L(k.sideSeam(DIE, z, P, 3), { tone })).join("");
  const out = [S(k.slabOf(DIE, -DIE_H, DIE_H, P, 3, 0.4), { tone: "hi", crease: "mid", inner: seams })];
  // the guard ring round the die
  out.push(L(k.planOutline(k.insetPlan(DIE, 1.7), 0, P, 2), { tone: "lo" }));
  return card("dram-chip", out.join(""));
}

// ---------- the bank groups ----------
const items = [];
const add = (box, svg) => items.push({ box, svg });
// boxes of one bank and its two decoders; half: -1 back, 1 front; row 0 is next to the spine
function bankBoxes(g, half, col, row) {
  const rd = col ? 0.8 + BANK.w + DEC : BANK.w; // the two row decoders stand back to back in the middle
  const bx = GX[g] + (col ? 0.8 + BANK.w + 2 * DEC : 0);
  const step = DEC + BANK.d + 1.6;
  const v = NEAR + row * step; // distance from the centre line
  const span = (a, b) => (half > 0 ? [a, b] : [-b, -a]);
  const [cy0, cy1] = span(v, v + DEC), [by0, by1] = span(v + DEC, v + DEC + BANK.d);
  return {
    bank: boxOf(bx, by0, bx + BANK.w, by1, TRAY, BANK.h),
    rd: boxOf(GX[g] + rd, by0, GX[g] + rd + DEC, by1, TRAY, DEC_H),
    cd: boxOf(bx, cy0, bx + BANK.w, cy1, TRAY, DEC_H),
  };
}
const ROWS = []; // the open rows shown in the first step: one bank per group
const A = bankBoxes(ACT.g, ACT.half, ACT.col, ACT.row);
const RIDGES = 9, RP = BANK.d / RIDGES;
const ROW_Y = A.bank.y0 + RP * 5 + 1.5; // the row of the story
const RIDGE_Z = BANK.h + 0.6;
const rowStrip = (b, y, z) => top(b.x0, y - 0.55, b.x1, y + 0.55, z);

function bankTexture(b) {
  // 8 mats across, 12 along (64 in reality): sense-amplifier stripes between them
  const n = 12, z = b.z1, dy = (b.y1 - b.y0) / n, dx = (b.x1 - b.x0) / 8;
  const mats = [];
  for (let j = 0; j < n; j++) for (let i = 0; i < 8; i++) if ((i + j) % 2) mats.push(top(b.x0 + i * dx, b.y0 + j * dy, b.x0 + (i + 1) * dx, b.y0 + (j + 1) * dy, z));
  return `<path class="chp-mat" d="${mats.join("")}"/>` + L(range(n - 1).map((j) => lineX(b.x0, b.x1, b.y0 + (j + 1) * dy, z)).join(""), { tone: "faint" });
}
function storyBank(b) {
  // the bank of the story, drawn in relief: ridges of mats, grooves of sense amplifiers
  const out = [slab({ ...b, z1: BANK.h - 1.6 }, "hi")];
  for (let j = 0; j < RIDGES; j++) {
    const r = boxOf(b.x0, b.y0 + j * RP + 0.5, b.x1, b.y0 + (j + 1) * RP - 0.5, BANK.h - 1.6, RIDGE_Z);
    out.push(slab(r, "hi", { crease: "lo" }), L(range(7).map((i) => lineY(b.x0 + ((i + 1) * BANK.w) / 8, r.y0, r.y1, r.z1)).join(""), { tone: "lo" }));
  }
  return out.join("");
}
function groups() {
  for (const half of [-1, 1]) for (let g = 0; g < 4; g++) {
    const mine = half === ACT.half && g === ACT.g;
    const y0 = NEAR - 1.4, y1 = NEAR + 2 * (DEC + BANK.d) + 1.6 + 1.4;
    const t = boxOf(GX[g] - 1.4, half > 0 ? y0 : -y1, GX[g] + GW + 1.4, half > 0 ? y1 : -y0, 0, TRAY);
    add(t, card("bank-group", slab(t, mine ? "hi" : "mid", { r: 0.8 }), mine ? "" : PEER));
    for (const row of [0, 1]) for (const col of [0, 1]) {
      const B = bankBoxes(g, half, col, row);
      const act = mine && col === ACT.col && row === ACT.row;
      const peer = act ? "" : PEER;
      let over = "";
      if (!act && (g * 3 + row * 2 + col + (half > 0 ? 1 : 0)) % 4 === 0) {
        const y = B.bank.y0 + BANK.d * (0.2 + 0.6 * ((g * 0.37 + row * 0.51 + (half > 0 ? 0.2 : 0)) % 1));
        ROWS.push(1);
        over = `<path class="chp-open" d="${rowStrip(B.bank, y, B.bank.z1)}"/>`;
      }
      const ids = mine ? "bank bank-group" : "bank";
      if (act) add({ ...B.bank, z1: RIDGE_Z }, card(ids, storyBank(B.bank), ' data-story="bank"') + `<path class="chp-lit chp-row" d="${rowStrip(B.bank, ROW_Y, RIDGE_Z)}"/><path class="chp-lit chp-col" d="${top(COL.x0, ROW_Y - 1.1, COL.x1, ROW_Y + 1.1, RIDGE_Z)}"/>`);
      else {
        // the wires of the outer bank cross the inner one in the top metal
        const gx = B.bank.x0 + BANK.w / 2;
        const wires = row === 0 && !(mine && col === ACT.col) ? L(range(5).map((i) => lineY(gx - 5 + i * 2.5, B.bank.y0, B.bank.y1, B.bank.z1)).join(""), { tone: "lo" }) : "";
        // in the story's group, the three sister banks belong to the group, not to "the" bank
        add(B.bank, mine
          ? card("bank-group", slab(B.bank, "hi", { inner: bankTexture(B.bank) + wires }) + over)
          : card(ids, slab(B.bank, "hi", { inner: bankTexture(B.bank) + wires }) + over, peer));
      }
      // row decoder: one driver per line, drawn as rungs across it
      const rz = B.rd.z1;
      add(B.rd, card("row-decoder", slab(B.rd, "hi", { crease: "mid", inner: L(range(17).map((i) => lineX(B.rd.x0, B.rd.x1, B.rd.y0 + ((i + 1) * BANK.d) / 18, rz)).join(""), { tone: "lo" }) + L(lineY(col ? B.rd.x0 + 1.5 : B.rd.x1 - 1.5, B.rd.y0, B.rd.y1, rz), { tone: "mid" }) }), (act ? STORY : PEER) + DECO) + (act ? `<path class="chp-lit chp-rung" d="${top(B.rd.x0, ROW_Y - 0.7, B.rd.x1, ROW_Y + 0.7, rz)}"/>` : ""));
      const cz = B.cd.z1;
      add(B.cd, card("column-decoder", slab(B.cd, "hi", { crease: "mid", inner: L(range(11).map((i) => lineY(B.cd.x0 + ((i + 1) * BANK.w) / 12, B.cd.y0, B.cd.y1, cz)).join(""), { tone: "lo" }) + L(lineX(B.cd.x0, B.cd.x1, half > 0 ? B.cd.y0 + 1.5 : B.cd.y1 - 1.5, cz), { tone: "mid" }) }), (act ? STORY : PEER) + DECO) + (act ? `<path class="chp-lit chp-sel" d="${top(COL.x0, B.cd.y0, COL.x1, B.cd.y1, cz)}"/>` : ""));
      // the corner where both meet: the bank's control
      const c = boxOf(B.rd.x0, B.cd.y0, B.rd.x1, B.cd.y1, TRAY, TRAY + 2.4);
      add(c, slab(c, "mid", { crease: "faint" }));
    }
  }
}
const COL = { x0: A.bank.x0 + BANK.w * 0.5, x1: A.bank.x0 + BANK.w * 0.625 };

// ---------- the wide internal wires (prefetch) ----------
const WX = range(9).map((i) => A.bank.x0 + BANK.w / 2 - 9 + i * 2.1 + (i === 8 ? 1.2 : 0)); // 8 × 16 data bits, and the 8 check bits
const RIB = { x0: WX[0] - 1.4, x1: WX[8] + 1.4, y0: NEAR, y1: A.cd.y0, z: DEC_H + 1 };
const ribC = (RIB.x0 + RIB.x1) / 2;
function ribbon() {
  const inner = bankBoxes(ACT.g, ACT.half, ACT.col, 0);
  const a = boxOf(RIB.x0, inner.bank.y0, RIB.x1, RIB.y1, BANK.h, RIB.z);
  const b = boxOf(RIB.x0, RIB.y0, RIB.x1, inner.cd.y1, DEC_H, RIB.z);
  const lines = (y0, y1) => L(WX.map((x) => lineY(x, y0, y1, RIB.z)).join(""), { tone: "mid" });
  add(a, card("prefetch", slab(a, "hi", { r: 0, crease: "mid" }) + lines(a.y0, a.y1)));
  add(b, card("prefetch", slab(b, "hi", { r: 0, crease: "mid" }) + lines(b.y0, b.y1)));
}

// ---------- the spine ----------
const FRONT = [9.4, 24.4], BACK = [-24.4, -10.4]; // the two strips of circuits
const PAD_Y = -6.2;
const BUS = { y: -2.3, pitch: 1.3, x0: -64, x1: 80 };
const busY = (i) => BUS.y + i * BUS.pitch;
const BZ = 0.9;
const ECC_W = 31, ECC_H = 5;
const ECCS = [
  ...[-109, ribC - ECC_W / 2, 2, 38].map((x) => ({ x, y: FRONT })),
  ...[-109, -72, -37, 42].map((x) => ({ x, y: BACK })),
];
const ECC = boxOf(ECCS[1].x, FRONT[0], ECCS[1].x + ECC_W, FRONT[1], 0, ECC_H);
const lamp = (b, i, j) => [b.x0 + 1.6 + i * 1.66 + (i === 16 ? 0.8 : 0), b.y0 + 1.6 + j * ((b.y1 - b.y0 - 3.2) / 7), b.z1];
const BAD = [10, 3];
const MR = boxOf(-1, BACK[0], 38, BACK[1], 0, 4.6);
const MR_ROWS = 4, MR_COLS = 12;
// output end: 8 lanes of 16 cells, then the driver, then the data pad
const LANE_Y = range(8).map((i) => -21 + i * 6);
const QX = 85, QP = 2.1, Q_H = 3.6;
const DRX = QX + 16 * QP + 2;
const DQX = 141;
const PILLAR = 4.4;

function logic(b, seed, tone = "mid") {
  // a block of standard cells: rows with a few taller macros
  const rows = Math.max(2, Math.round((b.y1 - b.y0) / 2.6)), out = [];
  for (let r = 1; r < rows; r++) out.push(lineX(b.x0, b.x1, b.y0 + ((b.y1 - b.y0) * r) / rows, b.z1));
  let s = seed;
  for (let r = 0; r < rows; r++) for (let x = b.x0 + 2; x < b.x1 - 1.5; ) { s = (s * 16807) % 2147483647; out.push(lineY(x, b.y0 + ((b.y1 - b.y0) * r) / rows, b.y0 + ((b.y1 - b.y0) * (r + 1)) / rows, b.z1)); x += 2 + (s % 5); }
  add(b, slab(b, tone, { inner: L(out.join(""), { tone: "lo" }) }));
}
function pillar(x, y, ids, lit = "") {
  const pad = boxOf(x - 2.4, y - 2.4, x + 2.4, y + 2.4, 0, 0.7);
  add({ ...pad, z1: PILLAR }, card(ids, slab(pad, "mid", { r: 0.5, crease: "none" }) + S(k.cylinder(x, y, 1.9, 0.7, PILLAR - 0.7, P, 20, 0.3), { tone: "hi", crease: "mid" }) + lit, (ids === "dram-chip" ? PEER : "") + DECO));
}
function spine() {
  // command side: address latches, command decoder, clock
  logic(boxOf(-146, BACK[0], -112, BACK[1], 0, 4), 11);
  logic(CMD, 23, "hi");
  logic(boxOf(-76.5, FRONT[0], RIB.x0 - 6, FRONT[1], 0, 3.4), 31);
  // charge pumps: a tray of reservoir capacitors
  {
    const t = boxOf(-39, FRONT[0], -2, FRONT[1], 0, 1);
    add(t, slab(t, "mid", { r: 0.6 }));
    for (let i = 0; i < 8; i++) for (let j = 0; j < 2; j++) {
      const c = boxOf(t.x0 + 1.4 + i * 4.4, t.y0 + 1.6 + j * 6.4, t.x0 + 4.8 + i * 4.4, t.y0 + 7 + j * 6.4, 1, 4);
      add(c, `<g data-bright="">${slab(c, "hi", { bevel: 0.4 })}</g>`);
    }
  }
  // ECC engines, one per group; the story's one shows its 8 × 17 bits
  for (const e of ECCS) {
    const b = boxOf(e.x, e.y[0], e.x + ECC_W, e.y[1], 0, ECC_H);
    const mine = e === ECCS[1];
    const dots = range(17).flatMap((i) => range(8).map((j) => at(lamp(b, i, j))));
    const sep = L(lineY(b.x0 + 1.6 + 15.75 * 1.66, b.y0, b.y1, b.z1), { tone: "mid" });
    let fx = "";
    if (mine) {
      const [x, y, z] = lamp(b, ...BAD);
      fx = `<path class="chp-lit chp-bad" d="${top(x - 1.3, y - 1.3, x + 1.3, y + 1.3, z)}"/>`;
    }
    add(b, card("on-die-ecc", slab(b, "hi", { crease: "mid", r: 0.5 }) + sep + D(dots, { size: 0.55, tone: "hi" }), mine ? "" : PEER) + fx);
  }
  // mode registers: rows of bits
  {
    const b = MR, z = b.z1, cw = (b.x1 - b.x0 - 3) / MR_COLS, ch = (b.y1 - b.y0 - 2.4) / MR_ROWS, cells = [], set = [];
    for (let r = 0; r < MR_ROWS; r++) for (let c = 0; c < MR_COLS; c++) {
      const x = b.x0 + 1.5 + c * cw, y = b.y0 + 1.2 + r * ch;
      cells.push(top(x + 0.3, y + 0.3, x + cw - 0.3, y + ch - 0.3, z));
      if ((r * 5 + c * 7 + r * c) % 3 === 0) set.push(top(x + 0.3, y + 0.3, x + cw - 0.3, y + ch - 0.3, z));
    }
    add(b, card("mode-registers", slab(b, "hi", { crease: "mid", r: 0.5 }) + `<path class="chp-set" d="${set.join("")}"/>` + L(cells.join(""), { tone: "mid" })));
  }
  // the pads down the middle, with their copper pillars
  for (let i = 0; i < 31; i++) pillar(-143 + i * 7.1, PAD_Y, "dram-chip");
  // the data bus along the spine
  const bus = boxOf(BUS.x0, BUS.y - 0.7, BUS.x1 - 4, busY(7) + 0.7, 0, BZ);
  const drop = boxOf(RIB.x0, bus.y1, RIB.x1, FRONT[0], 0, BZ);
  add(bus, card("prefetch", slab(bus, "hi", { r: 0 }) + `<g style="--anatomy-weight:.35px">${L(range(8).map((i) => lineX(bus.x0, bus.x1, busY(i), BZ)).join(""), { tone: "mid" })}</g>`));
  add(drop, card("prefetch", slab(drop, "mid", { r: 0, crease: "none" }) + L(WX.slice(0, 8).map((x) => lineY(x, drop.y0, drop.y1, BZ)).join(""), { tone: "mid" })));
  // fan-out to the eight queues
  const fan = boxOf(BUS.x1 - 4, -22, QX - 1, 22, 0, 0.3);
  add(fan, card("prefetch", L(LANE_Y.map((y, i) => poly([[fan.x0, busY(i), 0.3], [fan.x1 - 3, y, 0.3], [QX, y, 0.3]])).join(""), { tone: "hi" })));
  // eight lanes: queue of 16 bits, driver, data pad
  LANE_Y.forEach((y, i) => {
    const q = boxOf(QX, y - 2.3, QX + 16 * QP, y + 2.3, 0, Q_H);
    const bits = range(16).map((c) => `<path class="chp-lit chp-bit" data-c="${c}" d="${top(q.x0 + c * QP + 0.35, q.y0 + 0.5, q.x0 + (c + 1) * QP - 0.35, q.y1 - 0.5, Q_H)}"/>`).join("");
    add(q, card("io-circuits", slab(q, "hi", { crease: "mid" }) + L(range(15).map((c) => lineY(q.x0 + (c + 1) * QP, q.y0, q.y1, Q_H)).join(""), { tone: "lo" })) + bits);
    const d = boxOf(DRX, y - 2.3, DRX + 9, y + 2.3, 0, 5);
    const tri = [[d.x0 + 2, y - 1.4], [d.x1 - 1.4, y], [d.x0 + 2, y + 1.4]].map(([a, b]) => [a, b, 5]);
    add(d, card("io-circuits", slab(d, "hi", { crease: "mid" }) + L(poly(tri, true), { tone: "mid" })));
    const w = boxOf(DRX + 9, y - 0.5, DQX - 2.6, y + 0.5, 0, 0.6);
    add(w, card("io-circuits", slab(w, "mid", { crease: "none" })));
    pillar(DQX, y, "io-circuits", `<path class="chp-lit chp-dq" d="${k.ring(DQX, y, 1.9, PILLAR, P, 20)}"/>`);
  });
}
const CMD = boxOf(-146, FRONT[0], -112, FRONT[1], 0, 4.6);

groups();
ribbon();
spine();

// ---------- signal paths ----------
const lane = 4, LY = LANE_Y[lane];
const spineY = busY(4);
const rdX = (A.rd.x0 + A.rd.x1) / 2;
const colX = (COL.x0 + COL.x1) / 2;
const cmdC = mid(CMD);
const gapX = GX[1] - 3.2; // the alley between groups 0 and 1
const PATHS = {
  r11: [[-143, PAD_Y, PILLAR], [-143, spineY, 0], [cmdC[0], FRONT[0], CMD.z1], cmdC, [CMD.x1, cmdC[1], CMD.z1], [CMD.x1 + 2, SPINE, 0], [gapX, SPINE, 0], [gapX, A.bank.y1 - 12, 0], [A.bank.x0, A.bank.y1 - 12, RIDGE_Z], [A.bank.x0 + BANK.w * 0.55, A.bank.y1 - 12, RIDGE_Z]],
  r12: [cmdC, [CMD.x1, cmdC[1], CMD.z1], [CMD.x1 + 2, SPINE, 0], [rdX, SPINE, 0], [rdX, A.rd.y0, DEC_H], [rdX, ROW_Y, DEC_H], [A.bank.x1, ROW_Y, RIDGE_Z], [A.bank.x0, ROW_Y, RIDGE_Z]],
  r13: [[colX, ROW_Y, RIDGE_Z], [colX, A.cd.y1, DEC_H], [colX, A.cd.y0, DEC_H], [colX, A.cd.y0 - 1, RIB.z], [colX, RIB.y0, RIB.z], [colX, FRONT[1], ECC_H]],
  r14: [[ribC, RIB.y1 - 6, RIB.z], [ribC, RIB.y0, RIB.z], lamp(ECC, 1, 7), lamp(ECC, 1, 5), lamp(ECC, 15, 5), lamp(ECC, 16, 3), lamp(ECC, ...BAD)],
  r15: [[ribC, FRONT[0], BZ], [ribC, spineY, BZ], [BUS.x1 - 4, spineY, BZ], [QX - 4, LY, 0.3], [QX, LY, Q_H], [QX + 16 * QP, LY, Q_H], [DRX, LY, 5], [DRX + 9, LY, 5], [DQX, LY, PILLAR]],
};

J.write({
  file: "chip",
  fig: "Fig 3",
  title: "À l'intérieur d'une puce",
  label:
    "Une puce de DRAM dont le boîtier noir est ouvert : la puce de silicium est posée sur son petit circuit et ses billes de soudure, le reste du moulage se dresse à l'arrière. Sa surface est couverte par 8 groupes de 4 banques, quatre de chaque côté d'une bande centrale. Le long de chaque banque court un décodeur de lignes, au bout un décodeur de colonnes. Dans la bande centrale : les commandes à gauche, les circuits de correction, les plots et leurs piliers de cuivre, les registres de mode, puis à droite huit files de 16 bits, huit amplificateurs de sortie et huit plots de données.",
  caption:
    "Une puce DDR5 de 16 Gbit, boîtier ouvert, face active vers le haut (≈ 10 × 7 mm). Les plots sont au milieu, comme sur la plupart des DRAM ; les données sortent par le bout de la bande centrale. Une banque est dessinée en relief : celle de notre lecture. Les hauteurs sont exagérées et la répartition des circuits varie d'un fabricant à l'autre.",
  body: [packageBase(), die(), paint(items)],
  paths: PATHS,
  readouts: {
    r11: "8 groupes × 4 banques = 32",
    r12: "1 ligne sur 65 536 · 1 Ko ouvert",
    r13: "128 bits sur 8 192",
    r14: "128 + 8 bits · 1 bit corrigé",
    r15: "16 × 8 bits · 46 cycles ≈ 16 ns",
  },
  holds: { r11: 1.4, r12: 1.4, r13: 1.2, r14: 2, r15: 2.6 },
  anchors: {
    "dram-chip": [DIE.x + DIE.w - 40, DIE.y + DIE.d, -4],
    "bank-group": [GX[1] + GW - 12, bankBoxes(1, 1, 1, 0).bank.y0 + 12, BANK.h],
    bank: [A.bank.x0 + 2.4, A.bank.y1 - 4, RIDGE_Z],
    "row-decoder": [rdX, A.rd.y0 + 5, DEC_H],
    "column-decoder": [A.cd.x0 + 5, (A.cd.y0 + A.cd.y1) / 2, DEC_H],
    prefetch: [ribC, RIB.y0 + 14, RIB.z],
    "on-die-ecc": [ECC.x0 + ECC_W / 2, ECC.y0 + 2, ECC_H],
    "mode-registers": [29, (MR.y0 + MR.y1) / 2, MR.z1],
    "io-circuits": [DQX, LANE_Y[0], PILLAR],
  },
  en: {
    title: "Inside a chip",
    label:
      "A DRAM chip with its black package opened: the silicon die lies on its small circuit board and solder balls, and what is left of the moulding stands at the back. Its surface is covered by 8 groups of 4 banks, four on each side of a central strip. A row decoder runs along each bank, with a column decoder at its end. In the central strip: the commands on the left, the correction circuits, the pads and their copper pillars, the mode registers, then on the right eight 16-bit queues, eight output drivers and eight data pads.",
    caption:
      "A 16 Gbit DDR5 chip, package opened, active side up (≈ 10 × 7 mm). The pads run down the middle, as on most DRAM; the data leaves at the end of the central strip. One bank is drawn in relief: the one our read goes to. Heights are exaggerated, and the placement of the circuits varies between makers.",
    readouts: {
      r11: "8 groups × 4 banks = 32",
      r12: "1 row out of 65,536 · 1 KB open",
      r13: "128 bits out of 8,192",
      r14: "128 + 8 bits · 1 bit fixed",
      r15: "16 × 8 bits · 46 cycles ≈ 16 ns",
    },
  },
  extraLive: `
const q = (s) => [...svg.querySelectorAll(s)];
const [row, col, rung, sel, bad] = ['.chp-row', '.chp-col', '.chp-rung', '.chp-sel', '.chp-bad'].map((s) => svg.querySelector(s));
const open = q('.chp-open'), bits = q('.chp-bit').map((el) => [el, +el.dataset.c]), dq = q('.chp-dq');
const set = (el, o) => { el.style.opacity = Math.max(0, Math.min(1, o)).toFixed(2); };
const ramp = (p, a, b) => Math.max(0, Math.min(1, (p - a) / (b - a)));
function phaseShow(index) { svg.setAttribute('data-chp', index); }
function phaseFrame({ index, d, total, calm, after, step }) {
  const p = calm ? 1 : Math.min(1, d / (total || 1));
  const late = calm ? 0 : Math.max(0, after);
  const out = calm ? 1 : 1 - ramp(late, step.hold - 0.4, step.hold);
  // other banks keep a row of their own open while ours is addressed
  open.forEach((el, i) => set(el, index === 0 ? (calm ? 0.8 : 0.8 * ramp(p, i * 0.05, i * 0.05 + 0.15) * out) : 0));
  // the row of the story: opened in step 2, still open in step 3
  set(rung, index === 1 ? ramp(p, 0.55, 0.62) * out : 0);
  set(row, index === 0 ? (calm ? 1 : ramp(late, 0, 0.4) * out) : index === 1 ? ramp(p, 0.66, 0.9) * out : index === 2 ? 0.55 : 0);
  set(col, index === 2 ? 1 : 0);
  set(sel, index === 2 ? ramp(p, 0.1, 0.3) * out * 0.8 : 0);
  // one wrong bit, corrected once the check bits have been read
  set(bad, index === 3 ? (calm ? 1 : 1 - ramp(late, 0.3, 0.9)) : 0);
  // 16 transfers: the queues fill at once, then leave by one bit per lane at each beat
  const beat = calm ? 5 : late > 0 ? Math.floor(late / 0.13) : p > 0.55 ? 0 : -1;
  bits.forEach(([el, c]) => set(el, index === 4 && beat >= 0 && c < 16 - beat ? 0.8 : 0));
  dq.forEach((el) => set(el, index === 4 && (calm || (late > 0 && beat < 16)) ? (calm || beat % 2 === 0 ? 1 : 0.35) : 0));
}
`,
  extraCss: `<style>
.hwf-card[data-story=""][data-on] .iso-top{fill:color-mix(in srgb,var(--anatomy-lit-top) 68%,var(--anatomy-lit))}
svg[data-chp="0"] .hwf-card[data-story="bank"][data-on] .iso-top{fill:color-mix(in srgb,var(--anatomy-lit-top) 76%,var(--anatomy-lit))}
[data-bright] .iso-top{fill:color-mix(in srgb,var(--anatomy-top) 74%,var(--anatomy-mid))}
.chp-mat{fill:color-mix(in srgb,var(--anatomy-top) 45%,var(--anatomy-shade-3));stroke:none;transition:fill .45s var(--anatomy-ease)}
.hwf-card[data-on]:not([data-peer]) .chp-mat{fill:var(--anatomy-lit-shade)}
.chp-set{fill:var(--anatomy-mid);stroke:none}
.chp-lit,.chp-open{fill:var(--anatomy-lit);stroke:none;opacity:0;pointer-events:none}
.hwf-card[data-peer][data-on]:not([data-hover]) .iso-top{fill:var(--anatomy-top)}
.hwf-card[data-peer][data-bright][data-on]:not([data-hover]) .iso-top{fill:color-mix(in srgb,var(--anatomy-top) 74%,var(--anatomy-mid))}
.hwf-card[data-peer][data-on] .iso-shade[data-shade="0"]{fill:var(--anatomy-shade-0)}
.hwf-card[data-peer][data-on] .iso-shade[data-shade="1"]{fill:var(--anatomy-shade-1)}
.hwf-card[data-peer][data-on] .iso-shade[data-shade="2"]{fill:var(--anatomy-shade-2)}
.hwf-card[data-peer][data-on] .iso-shade[data-shade="3"]{fill:var(--anatomy-shade-3)}
.hwf-card[data-peer][data-on]:not([data-hover]) .iso-line[data-tone="hi"]{stroke:var(--anatomy-hi)}
.hwf-card[data-peer][data-on]:not([data-hover]) .iso-line[data-tone="mid"]{stroke:var(--anatomy-mid)}
.hwf-card[data-peer][data-on]:not([data-hover]) .iso-line[data-tone="lo"]{stroke:var(--anatomy-lo)}
.hwf-card[data-peer][data-on]:not([data-hover]) .iso-line[data-tone="faint"]{stroke:var(--anatomy-faint)}
</style>`,
});
console.log("items", items.length);
