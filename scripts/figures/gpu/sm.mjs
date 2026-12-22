// Phase « À l'intérieur d'un SM » (g15–g20) of the GPU page journey, drawn with the anatomy
// skill, framed by ../journey.mjs.
// The object: one SM cut out of the die, as a relief model on its slice of silicon. Four
// identical partitions in 2 × 2; in each one a register file of 32 columns (one per thread)
// feeds 32 lanes standing in line with those columns, a rack of 12 waiting warps with the
// portal of the scheduler that lifts the chosen one, a broadcast rail in front of the lanes
// and a matrix unit. In front, shared by the four: the L1, four texture units (a tray of
// texels, a filter that goes 4 → 2 → 1) and the ray unit (a tree of nested boxes, triangles,
// a ray). Heights are free; the arrangement follows NVIDIA's published SM diagrams.
import { journey } from "../journey.mjs";

// ---------- world (partition coordinates are local, moved by its offset) ----------
const PITCH = 2.46, LANES = 32, AW = PITCH * LANES; // column A: registers and lanes
const BX = 84, BW = 28; // column B: scheduler and matrix unit
const PW = BX + BW; // 112
const CORR = 14, ROW = 70;
const PARTS = [[0, 0], [PW + CORR, 0], [0, ROW], [PW + CORR, ROW]];
const FOCUS = 3; // the partition that runs our warp: front right
const X1 = PW * 2 + CORR; // 238
const SY = 138, SD = 50; // the shared row
const FR = { x: -9, y: -9, w: X1 + 18, d: SY + SD + 18, r: 3 };
const RF = { y0: 0, y1: 21, h: 12.5 };
const LN = { y0: 26, y1: 46 };
const BUS = { y0: 49.5, y1: 52.5, h: 3 };
const RACK = { y0: 0, y1: 27, h: 5 };
const BAR = { n: 12, pitch: 2, d: 1.5, h: 1.5, step: 0.4, x0: BX + 3, x1: BX + BW - 3, y0: 2.8, lift: 3.6 };
const PICK = 6; // our warp
const TENS = { y0: 30, y1: 53, h: 3 };

const J = await journey({
  page: "gpu",
  phase: "sm",
  fit: [
    [FR.x, FR.y, -12], [FR.x + FR.w, FR.y, -12], [FR.x, FR.y + FR.d, -12], [FR.x + FR.w, FR.y + FR.d, -12],
    [0, 0, RF.h], [FR.x, FR.y, 0],
  ],
  azimuth: 45,
  elevation: 37,
  height: 480,
  pad: 12,
});
const { k, P, at, S, L, D, poly, card } = J;
const dep = (x, y, z = 0) => k.depthOf([x, y, z], P);

// ---------- helpers ----------
const box = (x0, y0, x1, y1, z0, z1, tone = "mid", { r = 0, bevel = 0, crease = "faint", inner = "" } = {}) =>
  S(k.slabOf({ x: x0, y: y0, w: x1 - x0, d: y1 - y0, r }, z0, z1 - z0, P, r ? 3 : 1, bevel), { tone, crease, inner });
const top = (x0, y0, x1, y1, z) => poly([[x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z]], true);
const onY = (Y, x0, x1, z0, z1) => poly([[x0, Y, z0], [x1, Y, z0], [x1, Y, z1], [x0, Y, z1]], true);
const seg = (...pts) => poly(pts);
const range = (n) => Array.from({ length: n }, (_, i) => i);
// lines across a top, at equal steps
const hatchX = (x0, y0, x1, y1, z, n) => range(n - 1).map((i) => seg([x0 + ((i + 1) * (x1 - x0)) / n, y0, z], [x0 + ((i + 1) * (x1 - x0)) / n, y1, z])).join("");
const hatchY = (x0, y0, x1, y1, z, n) => range(n - 1).map((i) => seg([x0, y0 + ((i + 1) * (y1 - y0)) / n, z], [x1, y0 + ((i + 1) * (y1 - y0)) / n, z])).join("");
const byDepth = (items) => items.sort((a, b) => a.key - b.key).map((i) => i.svg).join("");
const tint = (cls, svg) => `<g class="${cls}">${svg}</g>`;

// ---------- the slice of silicon ----------
function slice() {
  const out = [`<path class="iso-halo" d="${k.haloOf(FR, -12, 12, P)}"/>`];
  // cut sides: the silicon below, the metal layers above, seen in section
  const x1 = FR.x + FR.w, y1 = FR.y + FR.d;
  const strata = [-2.4, -3.8, -5.4].map((z) => k.sideSeam(FR, z, P, 3)).join("");
  const vias = [];
  for (let x = FR.x + 5; x < x1 - 4; x += 5) vias.push(seg([x, y1, -2.4], [x, y1, -3.8]), seg([x + 2.5, y1, -3.8], [x + 2.5, y1, -5.4]));
  for (let y = FR.y + 5; y < y1 - 4; y += 5) vias.push(seg([x1, y, -2.4], [x1, y, -3.8]), seg([x1, y + 2.5, -3.8], [x1, y + 2.5, -5.4]));
  out.push(card("sm", tint("sm-floor", S(k.slabOf(FR, -12, 12, P, 3), { tone: "mid", crease: "lo", inner: L(strata, { tone: "lo" }) + L(vias.join(""), { tone: "faint" }) }))));
  // the power grid on the floor, then the beds of the blocks
  const f = { x0: FR.x + 5, y0: FR.y + 5, x1: x1 - 5, y1: y1 - 5 };
  out.push(L(hatchX(f.x0, f.y0, f.x1, f.y1, 0, 44) + hatchY(f.x0, f.y0, f.x1, f.y1, 0, 34), { tone: "faint", className: "sm-grid" }));
  return out.join("");
}
// the raised rim round the block: back sides first, front sides last
function rim(front) {
  const x1 = FR.x + FR.w, y1 = FR.y + FR.d, w = 3, h = 2.4;
  const bolts = (pts) => D(pts.map(([x, y]) => at([x, y, h])), { size: 0.55, tone: "mid" });
  const a = front
    ? [box(FR.x + 1, y1 - 1 - w, x1 - 1, y1 - 1, 0, h, "hi"), box(x1 - 1 - w, FR.y + 1, x1 - 1, y1 - 1 - w, 0, h, "hi"), bolts([...range(9).map((i) => [FR.x + 8 + i * 30, y1 - 2.5]), ...range(7).map((i) => [x1 - 2.5, FR.y + 8 + i * 30])])]
    : [box(FR.x + 1, FR.y + 1, x1 - 1, FR.y + 1 + w, 0, h, "hi"), box(FR.x + 1, FR.y + 1 + w, FR.x + 1 + w, y1 - 1, 0, h, "hi"), bolts([...range(9).map((i) => [FR.x + 8 + i * 30, FR.y + 2.5]), ...range(7).map((i) => [FR.x + 2.5, FR.y + 8 + i * 30])])];
  return card("sm", a.join(""));
}

// ---------- the interconnect: a trunk between the partitions, a cross rail to the shared row ----------
const TRUNK = { x0: PW + 3, x1: PW + CORR - 3, y0: 2, y1: SY - 8, h: 1.4 };
const CROSS = { x0: 2, x1: X1 - 2, y0: SY - 8, y1: SY - 3.5, h: 1.4 };
function wires() {
  const out = [];
  // taps: the lanes' results (behind the broadcast rail) reach the trunk
  for (const [ox, oy] of PARTS) {
    const y = oy + 57;
    const [a, b] = ox ? [TRUNK.x1, ox + 60] : [ox + 60, TRUNK.x0];
    out.push(L(range(4).map((i) => seg([a, y + i * 1.3, 0], [b, y + i * 1.3, 0])).join(""), { tone: "mid" }));
    const e = ox ? b : a;
    out.push(box(e - 2, y - 1.4, e + 2, y + 5.3, 0, 1.4, "mid"));
  }
  out.push(box(TRUNK.x0, TRUNK.y0, TRUNK.x1, TRUNK.y1, 0, TRUNK.h, "mid"));
  out.push(L(hatchX(TRUNK.x0, TRUNK.y0, TRUNK.x1, TRUNK.y1, TRUNK.h, 6), { tone: "lo" }));
  out.push(box(CROSS.x0, CROSS.y0, CROSS.x1, CROSS.y1, 0, CROSS.h, "mid"));
  out.push(L(hatchY(CROSS.x0, CROSS.y0, CROSS.x1, CROSS.y1, CROSS.h, 4), { tone: "lo" }));
  // short links from the cross rail into each shared block
  const l = [];
  for (const [x0, x1] of [[4, 116], [128, 176], [188, 236]]) for (let x = x0; x <= x1; x += 4) l.push(seg([x, CROSS.y1, 0], [x, SY, 0]));
  out.push(L(l.join(""), { tone: "mid" }));
  return out.join("");
}

// ---------- one partition ----------
const OPZ = [10.4, 6.2, 2]; // the rows that hold the three operands
const barY = (i) => BAR.y0 + i * BAR.pitch;
const barZ = (i) => RACK.h + (BAR.n - 1 - i) * BAR.step;
function registers(ox, oy, focus) {
  const out = [];
  const [y0, y1] = [oy + RF.y0, oy + RF.y1];
  const bw = AW / 4, xe = ox + AW - 0.4;
  // its end wall: the row drivers, one band per row
  const side = range(6).map((r) => seg([xe, y0, 2 + r * 2.1], [xe, y1, 2 + r * 2.1])).join("") + range(4).map((i) => seg([xe, y0 + (i + 1) * 4.2, 0], [xe, y0 + (i + 1) * 4.2, RF.h])).join("");
  for (let b = 0; b < 4; b++) {
    const x0 = ox + b * bw + 0.4, x1 = ox + (b + 1) * bw - 0.4;
    const face = [];
    for (let i = 1; i < 8; i++) face.push(seg([ox + (b * 8 + i) * PITCH, y1, 0], [ox + (b * 8 + i) * PITCH, y1, RF.h]));
    const rows = range(5).map((r) => seg([x0, y1, 2 + r * 2.1], [x1, y1, 2 + r * 2.1]));
    out.push(box(x0, y0, x1, y1, 0, RF.h, "hi", { crease: "lo", inner: L(face.join("") + rows.join("") + (b === 3 ? side : ""), { tone: "lo" }) }));
    // top of the bank: two arrays of bit cells either side of the row decoder
    const m = (y0 + y1) / 2;
    const arr = (a, c) => L(hatchX(x0 + 1.2, a, x1 - 1.2, c, RF.h, 8) + hatchY(x0 + 1.2, a, x1 - 1.2, c, RF.h, 5), { tone: "lo" }) + L(top(x0 + 1.2, a, x1 - 1.2, c, RF.h), { tone: "mid" });
    out.push(arr(y0 + 1.2, m - 1.4), arr(m + 1.4, y1 - 1.2));
    out.push(box(x0 + 1.2, m - 0.9, x1 - 1.2, m + 0.9, RF.h, RF.h + 1, "mid", { crease: "none" }));
  }
  if (focus) {
    // the three operands of our warp: three rows of 32 values on the face
    range(3).forEach((o) => {
      const z = OPZ[o] + 0.3;
      out.push(`<path class="sm-op" data-op="${o}" d="${range(LANES).map((i) => onY(y1, ox + i * PITCH + 0.5, ox + (i + 1) * PITCH - 0.4, z, z + 1.5)).join("")}"/>`);
    });
  }
  // read ports: one wire per column, down to its lane
  out.push(L(range(LANES).map((i) => seg([ox + (i + 0.42) * PITCH, y1, 0], [ox + (i + 0.42) * PITCH, oy + LN.y0, 0])).join(""), { tone: "mid" }));
  return card("register-file", tint("sm-t1", out.join("")));
}
const LW = 1.75; // width of one lane
function lanes(ox, oy, focus) {
  const lane = [], cap = [];
  const out = [];
  for (let i = 0; i < LANES; i++) {
    const x0 = ox + i * PITCH + 0.2, x1 = x0 + LW;
    const y = oy + LN.y0;
    // operand latch, multiply-add hump, result latch, on one rail
    const svg = box(x0, y, x1, oy + LN.y1, 0, 2.6, "mid", { crease: "none" })
      + box(x0, y + 1, x1, y + 3.4, 2.6, 4, "mid", { crease: "none" })
      + box(x0, y + 5, x1, y + 13, 2.6, 7, "hi", { crease: "lo" })
      + (focus ? `<path class="sm-flash" d="${top(x0, y + 5, x1, y + 13, 7)}"/>` : "");
    const c = box(x0, oy + LN.y1 - 4, x1, oy + LN.y1 - 1.2, 2.6, 4.4, "hi", { crease: "none" });
    const half = i < LANES / 2 ? 0 : 1;
    out.push(`<g${focus ? ` class="sm-lane" data-half="${half}"` : ""}>${card("simt-lane", svg)}${card("divergence", tint("sm-cap", c))}</g>`);
  }
  return tint("sm-t2", out.join(""));
}
function busOf(ox, oy) {
  const out = [];
  // from the scheduler, down the gap beside the lanes, then along the 32 lanes
  out.push(box(ox + AW + 1.4, oy + 22, ox + AW + 3.8, oy + BUS.y0, 0, 1.4, "mid"));
  out.push(L(range(LANES).map((i) => seg([ox + (i + 0.42) * PITCH, oy + LN.y1, 0], [ox + (i + 0.42) * PITCH, oy + BUS.y0, 0])).join(""), { tone: "mid" }));
  const x0 = ox, x1 = ox + AW + 3.8, y1 = oy + BUS.y1;
  out.push(box(x0, oy + BUS.y0, x1, y1, 0, BUS.h, "hi", { crease: "lo" }));
  out.push(D(range(LANES).map((i) => at([ox + (i + 0.42) * PITCH, (oy + BUS.y0 + y1) / 2, BUS.h])).filter((_, i) => i % 2 === 0), { size: 0.45, tone: "mid" }));
  return card("simt", tint("sm-t1", out.join("")));
}
function rack(ox, oy, n) {
  const out = [];
  const sched = (s, extra = "") => card("warp-scheduler", s, extra);
  const x0 = ox + BX, x1 = ox + PW, y0 = oy + RACK.y0, y1 = oy + RACK.y1;
  // pedestal: the scheduler's logic; its front shows the ready bits, one per warp
  const f = range(BAR.n).map((i) => onY(y1, x0 + 3 + i * 1.9, x0 + 4.3 + i * 1.9, 1.6, 3.6)).join("");
  out.push(sched(box(x0, y0, x1, y1, 0, RACK.h, "hi", { crease: "lo", bevel: 0.4, inner: L(f, { tone: "mid" }) })));
  // rails of the portal
  out.push(sched(box(x0 + 0.5, y0 + 0.6, x0 + 2, y1 - 0.6, RACK.h, RACK.h + 0.8, "mid", { crease: "none" })));
  const legH = RACK.h + 0.8, beamZ = RACK.h + (BAR.n - 1) * BAR.step + BAR.h + BAR.lift + 0.6;
  const cy = oy + barY(PICK) - 1.6;
  out.push(sched(`<g data-crane="${n}">${box(x0 + 0.4, cy - 1.1, x0 + 2.1, cy + 1.1, legH, beamZ, "hi", { crease: "none" })}</g>`));
  // the warps: bars of 32 threads, on steps, the back ones higher
  for (let i = 0; i < BAR.n; i++) {
    const by = oy + barY(i), z = barZ(i);
    if (i < BAR.n - 1) out.push(sched(box(ox + BAR.x0 + 0.6, by, ox + BAR.x1 - 0.6, by + BAR.d, RACK.h, z, "lo", { crease: "none" })));
    const t = z + BAR.h, bx0 = ox + BAR.x0, bx1 = ox + BAR.x1;
    const cells = hatchX(bx0, by, bx1, by + BAR.d, t, 16) + seg([bx0, by + BAR.d / 2, t], [bx1, by + BAR.d / 2, t]);
    const svg = box(bx0, by, bx1, by + BAR.d, z, t, i === PICK ? "hi" : "mid", { crease: "lo" }) + L(cells, { tone: "lo" });
    const up = i === PICK ? ` transform="${k.translateAlong(P, [0, 0, BAR.lift])}"` : "";
    out.push(card(i === PICK ? "warp" : "latency-hiding", `<g data-bar="${n}-${i}"${up}>${svg}</g>`));
  }
  // near side of the portal: rail, leg, beam, head
  out.push(sched(box(x1 - 2, y0 + 0.6, x1 - 0.5, y1 - 0.6, RACK.h, RACK.h + 0.8, "mid", { crease: "none" })));
  out.push(sched(`<g data-crane="${n}">${box(x1 - 2.1, cy - 1.1, x1 - 0.4, cy + 1.1, legH, beamZ, "hi", { crease: "none" })}${box(x0 + 0.4, cy - 1.1, x1 - 0.4, cy + 1.1, beamZ, beamZ + 1.8, "hi", { crease: "lo" })}${box((x0 + x1) / 2 - 3, cy - 1.8, (x0 + x1) / 2 + 3, cy + 1.8, beamZ + 1.8, beamZ + 3.6, "hi", { crease: "lo" })}</g>`));
  return tint("sm-t2", out.join(""));
}
function tensor(ox, oy) {
  const out = [];
  const x0 = ox + BX, x1 = ox + PW, y0 = oy + TENS.y0, y1 = oy + TENS.y1;
  out.push(box(x0, y0, x1, y1, 0, TENS.h, "hi", { crease: "lo", bevel: 0.4 }));
  // operand buffers along the back and the left, then the array of multipliers
  out.push(box(x0 + 5, y0 + 1, x1 - 1.4, y0 + 3.4, TENS.h, TENS.h + 2.4, "mid"), L(hatchX(x0 + 5, y0 + 1, x1 - 1.4, y0 + 3.4, TENS.h + 2.4, 7), { tone: "lo" }));
  out.push(box(x0 + 1.2, y0 + 4.6, x0 + 3.6, y1 - 1.2, TENS.h, TENS.h + 2.4, "mid"), L(hatchY(x0 + 1.2, y0 + 4.6, x0 + 3.6, y1 - 1.2, TENS.h + 2.4, 5), { tone: "lo" }));
  const px = (x1 - 1.4 - (x0 + 5)) / 7, py = (y1 - 1.2 - (y0 + 4.6)) / 5;
  const cells = [];
  for (let j = 0; j < 5; j++) for (let i = 0; i < 7; i++) {
    const a = x0 + 5 + i * px, b = y0 + 4.6 + j * py;
    cells.push({ key: dep(a, b), svg: box(a + 0.35, b + 0.35, a + px - 0.35, b + py - 0.35, TENS.h, TENS.h + 1.7, "hi", { crease: "none" }) });
  }
  out.push(byDepth(cells));
  return card("tensor-core", tint("sm-t2", out.join("")));
}
function partition(n) {
  const [ox, oy] = PARTS[n], focus = n === FOCUS;
  return `<g class="${focus ? "sm-focus" : "sm-other"}">${registers(ox, oy, focus)}${rack(ox, oy, n)}${lanes(ox, oy, focus)}${busOf(ox, oy)}${tensor(ox, oy)}</g>`;
}

// ---------- the shared row ----------
const L1 = { x0: 0, x1: 118, y0: SY, y1: SY + SD, h: 3 };
function l1() {
  const out = [box(L1.x0, L1.y0, L1.x1, L1.y1, 0, L1.h, "hi", { crease: "lo", bevel: 0.4 })];
  const spine = { y0: SY + 22.5, y1: SY + 27.5 };
  const items = [];
  const bw = (L1.x1 - L1.x0 - 3) / 4;
  for (const [y0, y1] of [[SY + 2, spine.y0 - 1], [spine.y1 + 1, SY + SD - 2]]) for (let b = 0; b < 4; b++) {
    const x0 = L1.x0 + 2 + b * bw, x1 = x0 + bw - 1.4, z = L1.h + 4.5;
    // a bank: the data array, its sense amplifiers along one edge
    const amp = y0 < spine.y0 ? [y1 - 3.4, y1 - 0.8] : [y0 + 0.8, y0 + 3.4];
    const d = y0 < spine.y0 ? [y0 + 0.8, y1 - 4.2] : [y0 + 4.2, y1 - 0.8];
    items.push({
      key: dep(x0, y0),
      svg: box(x0, y0, x1, y1, L1.h, z, "hi", { crease: "lo", inner: L(range(9).map((i) => seg([x0 + ((i + 1) * (x1 - x0)) / 10, y1, L1.h], [x0 + ((i + 1) * (x1 - x0)) / 10, y1, z])).join(""), { tone: "faint" }) })
        + L(hatchX(x0 + 0.8, d[0], x1 - 0.8, d[1], z, 12) + hatchY(x0 + 0.8, d[0], x1 - 0.8, d[1], z, 7), { tone: "lo" }) + L(top(x0 + 0.8, d[0], x1 - 0.8, d[1], z) + top(x0 + 0.8, amp[0], x1 - 0.8, amp[1], z) + hatchX(x0 + 0.8, amp[0], x1 - 0.8, amp[1], z, 12), { tone: "mid" }),
    });
  }
  const back = items.slice(0, 4), front = items.slice(4);
  out.push(back.map((i) => i.svg).join(""));
  // the tag row between the two rows of banks
  out.push(box(L1.x0 + 2, spine.y0, L1.x1 - 2.4, spine.y1, L1.h, L1.h + 2.6, "mid"), L(hatchX(L1.x0 + 2, spine.y0, L1.x1 - 2.4, spine.y1, L1.h + 2.6, 32), { tone: "lo" }));
  out.push(front.map((i) => i.svg).join(""));
  return card("l1-cache", tint("sm-t1", out.join("")));
}
const TX = { x0: 126, w: 24, gap: 2.6, d: 23.5 };
const texAt = (u, v) => [TX.x0 + u * (TX.w + TX.gap), SY + v * (TX.d + 3)];
const SAMPLED = [[2, 1], [3, 1], [2, 2], [3, 2]]; // the four nearest texels, in the tray of 6 × 4
const TRAY = { x: 1.6, y: 10.6, s: 3.45, z: 4.4 };
function texture() {
  const out = [];
  for (const v of [0, 1]) for (const u of [0, 1]) {
    const [x, y] = texAt(u, v);
    const o = [box(x, y, x + TX.w, y + TX.d, 0, 3, "hi", { crease: "lo", bevel: 0.4 })];
    // the filter: four inputs, two blends, one result
    const cx = x + TX.w / 2;
    o.push(box(x + 2, y + 1.4, x + TX.w - 2, y + 9, 3, 5.6, "mid", { inner: L([1, 2, 3].map((i) => seg([x + 2 + i * 5, y + 9, 3], [x + 2 + i * 5, y + 9, 5.6])).join(""), { tone: "lo" }) }));
    o.push(box(x + 5, y + 2.4, cx - 0.5, y + 8, 5.6, 8, "mid"), box(cx + 0.5, y + 2.4, x + TX.w - 5, y + 8, 5.6, 8, "mid"));
    o.push(box(cx - 3.2, y + 3, cx + 3.2, y + 7.4, 8, 10.4, "hi", { crease: "lo" }));
    // the tray of texels: a tile of the skin image, light and dark
    const tx = x + TRAY.x, ty = y + TRAY.y, s = TRAY.s;
    o.push(box(tx, ty, tx + s * 6, ty + s * 3.6, 3, TRAY.z, "mid", { crease: "none" }));
    const h = (s * 3.6) / 4, hot = [];
    for (let j = 0; j < 4; j++) for (let i = 0; i < 6; i++) {
      const shade = (i * 5 + j * 3 + ((i * j) % 4)) % 4;
      if (!u && !v && SAMPLED.some(([a, b]) => a === i && b === j)) hot.push(top(tx + i * s, ty + j * h, tx + (i + 1) * s, ty + (j + 1) * h, TRAY.z));
      o.push(`<path class="sm-texel" data-v="${shade}" d="${top(tx + i * s, ty + j * h, tx + (i + 1) * s, ty + (j + 1) * h, TRAY.z)}"/>`);
    }
    o.push(L(top(tx, ty, tx + s * 6, ty + s * 3.6, TRAY.z), { tone: "mid" }), ...hot.map((d) => `<path class="sm-hot" d="${d}"/>`));
    out.push(o.join(""));
  }
  return card("texture-unit", tint("sm-t2", out.join("")));
}
const RY = { x0: 184, x1: X1, y0: SY, y1: SY + SD };
const EMIT = [RY.x0 + 7, SY + SD - 8]; // the ray's origin
const HITB = [RY.x0 + 34, SY + 18]; // the triangle it touches
function ray() {
  const out = [box(RY.x0, RY.y0, RY.x1, RY.y1, 0, 3, "hi", { crease: "lo", bevel: 0.4 })];
  out.push(L(k.planOutline({ x: RY.x0 + 2, y: RY.y0 + 2, w: RY.x1 - RY.x0 - 4, d: SD - 4, r: 0 }, 3, P, 1), { tone: "lo" }));
  // the tree of boxes, as terraces: one box, two inside, four inside those
  out.push(box(RY.x0 + 14, SY + 5, RY.x1 - 4, SY + 40, 3, 5, "mid"));
  const l2 = [[RY.x0 + 16, SY + 7, 16, 31], [RY.x0 + 34, SY + 7, 14, 31]];
  const l3 = [[1.6, 2, 0, 11.5], [1.6, 15.5, 0, 13.5]];
  for (const [bx, by, bw, bd] of l2) {
    out.push(box(bx, by, bx + bw, by + bd, 5, 7, "mid"));
    for (const [dx, dy, , dd] of l3) {
      const a = bx + dx, b = by + dy, w = bw - 3.2;
      out.push(box(a, b, a + w, b + dd, 7, 9, "hi", { crease: "lo" }));
      // triangles of the mesh on each leaf
      const c = [[a + 0.8, b + 0.8], [a + w / 2, b + 0.8], [a + w - 0.8, b + 0.8], [a + 0.8, b + dd - 0.8], [a + w / 2, b + dd - 0.8], [a + w - 0.8, b + dd - 0.8]].map(([x, y]) => [x, y, 9]);
      out.push(L([[0, 1, 3], [1, 4, 3], [1, 2, 4], [2, 5, 4]].map((t) => poly(t.map((i) => c[i]), true)).join(""), { tone: "mid" }));
      if (bx === l2[1][0] && dy === 2) {
        const tri = [c[1], c[4], c[3]].map(([x, y]) => [x, y]);
        const lifted = S(k.extrude(tri, 9, 1.8, P), { tone: "hi", crease: "none" });
        HIT.push((tri[0][0] + tri[1][0] + tri[2][0]) / 3, (tri[0][1] + tri[1][1] + tri[2][1]) / 3, 10.8);
        out.push(tint("sm-hit", lifted));
      }
    }
  }
  // the traversal stack: a row of small memories along the front and the left
  out.push(range(7).map((i) => box(RY.x0 + 3.5, SY + 5 + i * 4.6, RY.x0 + 9, SY + 8.6 + i * 4.6, 3, 5.4, "mid")).join(""));
  out.push(range(8).map((i) => box(RY.x0 + 15 + i * 4.5, SY + 42.6, RY.x0 + 18.4 + i * 4.5, SY + 47, 3, 5.4, "mid")).join(""));
  // the ray generator, and its ray
  const [ex, ey] = EMIT;
  out.push(S(k.cylinder(ex, ey, 4.6, 3, 3, P, 28, 0.4), { tone: "hi", crease: "lo" }), S(k.cylinder(ex, ey, 2.8, 6, 8, P, 24), { tone: "hi", crease: "lo", inner: L(k.sideArc(ex, ey, 2.8, 9, P, 14) + k.sideArc(ex, ey, 2.8, 11.5, P, 14), { tone: "lo" }) }));
  out.push(D([at([ex, ey, 14])], { size: 1, tone: "hi" }));
  out.push(`<path class="sm-ray" d="${seg([ex, ey, 14], HIT)}"/>`);
  return card("ray-core", tint("sm-t2", out.join("")));
}
const HIT = [];

// ---------- assemble ----------
const body = ['<g class="sm-all">', slice(), rim(false), wires(), ...PARTS.map((_, n) => partition(n)), l1(), texture(), ray(), rim(true), "</g>"];

// ---------- paths ----------
const [FX, FY] = PARTS[FOCUS];
const col = (i) => FX + (i + 0.42) * PITCH;
const barMid = [FX + (BAR.x0 + BAR.x1) / 2, FY + barY(PICK) + BAR.d, barZ(PICK) + BAR.h / 2 + BAR.lift];
const drop = [FX + AW + 2.6, FY + 25, 1.4];
const busY = FY + (BUS.y0 + BUS.y1) / 2;
const busIn = [FX + AW + 2.6, busY, BUS.h];
const laneTop = (i) => [col(i), FY + LN.y0 + 9, 7];
const [TXX, TXY] = texAt(0, 0);
const texel = [TXX + TRAY.x + TRAY.s * 3, TXY + TRAY.y + TRAY.s * 1.8, TRAY.z];
const filt = [TXX + TX.w / 2, TXY + 5.2, 10.4];
const tapY = FY + 59;
const trunkX = (TRUNK.x0 + TRUNK.x1) / 2, crossY = (CROSS.y0 + CROSS.y1) / 2;
const l1In = [L1.x1 - 16, SY + 12, L1.h + 4.5];
const PATHS = {
  // a ready warp is picked, its instruction leaves for the lanes
  g15: [[FX + BAR.x0, barMid[1], barMid[2]], [FX + BAR.x1, barMid[1], barMid[2]], [barMid[0], FY + RACK.y1, RACK.h], [barMid[0], FY + RACK.y1, 0], [FX + AW + 2.6, FY + RACK.y1 + 1, 1.4], busIn],
  // the warp's registers, one row of 32 values, then down to the lanes
  g16: [barMid, [FX + BX, FY + 12, RACK.h], [FX + AW, FY + RF.y1, RF.h], [FX + AW, FY + RF.y1, 11.4], [FX, FY + RF.y1, 11.4], [FX, FY + RF.y1, 7.2], [FX + AW, FY + RF.y1, 7.2], [FX + AW, FY + RF.y1, 3], [col(8), FY + RF.y1, 3], [col(8), FY + RF.y1, 0], [col(8), FY + LN.y0, 2.6], laneTop(8)],
  // one instruction along the rail, to every lane
  g17: [[barMid[0], FY + RACK.y1, 2.6], [FX + AW + 2.6, FY + RACK.y1 + 1, 1.4], busIn, [col(0), busY, BUS.h], [col(0), FY + LN.y1, 2.6], laneTop(0)],
  // lanes → trunk → texture unit → L1, and back with one blended colour
  g18: [laneTop(10), [col(10), FY + LN.y1, 2.6], [col(10), tapY, 0], [trunkX, tapY, TRUNK.h], [trunkX, crossY, CROSS.h], [TXX + 10, crossY, CROSS.h], [TXX + 10, SY, 3], filt, [TXX + 10, crossY, CROSS.h], [l1In[0], crossY, CROSS.h], l1In, [l1In[0], crossY, CROSS.h], [TXX + 10, crossY, CROSS.h], [TXX + 2, SY + TRAY.y + 3, 3], texel, filt],
  // the first branch along half of the lanes, the second along the other half
  g19: [busIn, [col(16), busY, BUS.h], busIn, [col(0), busY, BUS.h]],
  // the ray to its triangle; then, elsewhere, the matrix unit
  g20: [[EMIT[0], EMIT[1], 14], HIT, [HIT[0], HIT[1], HIT[2] + 0.1, "hide"], [FX + BX + 3, FY + TENS.y1 - 2, TENS.h + 2.4, "hide"], [FX + BX + 3, FY + TENS.y1 - 2, TENS.h + 2.4], [FX + PW - 2, FY + TENS.y1 - 3, TENS.h + 1.7], [FX + PW - 3, FY + TENS.y0 + 3, TENS.h + 2.4]],
};
PATHS.g20[2] = [...HIT, "hide"];

J.write({
  file: "sm",
  fig: "Fig 4",
  title: "À l'intérieur d'un SM",
  label:
    "Un SM découpé dans la puce et montré en relief sur sa tranche de silicium. Quatre partitions identiques, disposées en deux rangées de deux. Dans chacune : un haut fichier de registres à 32 colonnes, 32 voies de calcul alignées devant ces colonnes, un gradin de douze warps en attente avec le portique de l'ordonnanceur qui soulève celui qui est choisi, un rail qui diffuse l'instruction à toutes les voies, et une unité matricielle. Devant, partagés par les quatre partitions : le cache L1, quatre unités de texture avec leur plateau de texels, et l'unité de lancer de rayons avec ses boîtes emboîtées, ses triangles et son rayon.",
  caption:
    "Un SM de GPU récent, en relief sur sa tranche de silicium ; la disposition suit les schémas publiés par NVIDIA, les hauteurs sont libres. Quatre partitions identiques : 32 colonnes de registres devant 32 voies, douze warps sur leur gradin. Devant, ce que les quatre partagent : L1, textures, rayons.",
  body,
  paths: PATHS,
  readouts: {
    g15: "4 ordonnanceurs · 1 choix par cycle",
    g16: "3 opérandes × 32 fils = 384 octets",
    g17: "1 instruction → 32 résultats",
    g18: "4 texels → 1 couleur",
    g19: "une branche, puis l'autre",
    g20: "rayons · matrices",
  },
  holds: { g15: 0.6, g16: 1.4, g17: 1.6, g18: 1.2, g19: 0.3, g20: 1 },
  anchors: {
    "warp-scheduler": [FX + PW - 1.2, FY + barY(PICK) - 1.6, 16],
    warp: [FX + BAR.x0 + 3, barMid[1], barMid[2]],
    "latency-hiding": [BAR.x1 - 5, barY(6) + 1.2, barZ(6) + BAR.h],
    "register-file": [FX + 24, FY + 8, RF.h],
    "simt-lane": laneTop(21),
    simt: [col(4), busY, BUS.h],
    divergence: [col(20), FY + LN.y1 - 2.6, 4.4],
    "texture-unit": [TXX + TX.w / 2, TXY + 5.2, 10.4],
    "l1-cache": [L1.x0 + 56, SY + 12, L1.h + 4.5],
    "ray-core": HIT,
    "tensor-core": [FX + BX + 17, FY + TENS.y0 + 13, TENS.h + 1.7],
    sm: [FR.x + 60, FR.y + FR.d - 2.5, 2.4],
  },
  en: {
    title: "Inside an SM",
    label:
      "One SM cut out of the die and shown in relief on its slice of silicon. Four identical partitions, in two rows of two. In each: a tall register file with 32 columns, 32 compute lanes lined up in front of those columns, a stepped rack of twelve waiting warps with the scheduler's portal lifting the chosen one, a rail that broadcasts the instruction to every lane, and a matrix unit. In front, shared by the four partitions: the L1 cache, four texture units with their tray of texels, and the ray tracing unit with its nested boxes, its triangles and its ray.",
    caption:
      "One SM of a recent GPU, in relief on its slice of silicon; the arrangement follows NVIDIA's published diagrams, the heights are free. Four identical partitions: 32 columns of registers behind 32 lanes, twelve warps on their rack. In front, what the four share: L1, textures, rays.",
    readouts: {
      g15: "4 schedulers · 1 pick per cycle",
      g16: "3 operands × 32 threads = 384 bytes",
      g17: "1 instruction → 32 results",
      g18: "4 texels → 1 colour",
      g19: "one branch, then the other",
      g20: "rays · matrices",
    },
  },
  extraLive: `
const N = ${BAR.n}, PICK = ${PICK}, PITCH = ${BAR.pitch}, LIFT = ${BAR.lift};
const bars = [0, 1, 2, 3].map((n) => Array.from({ length: N }, (_, i) => svg.querySelector('[data-bar="' + n + '-' + i + '"]')));
const cranes = [0, 1, 2, 3].map((n) => [...svg.querySelectorAll('[data-crane="' + n + '"]')]);
const lanes = [...svg.querySelectorAll('.sm-lane')], flashes = [...svg.querySelectorAll('.sm-flash')];
const ops = [...svg.querySelectorAll('.sm-op')], hot = [...svg.querySelectorAll('.sm-hot')], beam = svg.querySelector('.sm-ray');
const up = axisVector(P, [0, 0, 1]), along = axisVector(P, [0, 1, 0]);
// the order in which each scheduler picks its warps
const ORDER = [[6, 1, 9, 4], [6, 11, 3, 8], [6, 0, 7, 2], [6, 2, 10, 5]];
const pos = [PICK, PICK, PICK, PICK], lift = bars.map((r) => r.map((_, i) => (i === PICK ? 1 : 0)));
let t = 0, now = 0;
const half = (h, state) => lanes.forEach((el) => { if (+el.dataset.half === h || h < 0) { el.toggleAttribute('data-run', state === 1); el.toggleAttribute('data-off', state === -1); } });
function phaseShow(index) {
  now = index; t = 0;
  // one instruction, one warp: only its partition is lit
  svg.toggleAttribute('data-solo', index === 2 || index === 4);
  half(-1, 0);
}
function phaseFrame({ index, d, total, dt, calm, after }) {
  t += dt;
  const p = calm ? 1 : Math.min(1, d / (total || 1));
  const out = calm ? 1 : Math.max(0, 1 - Math.max(0, after) / 1.1);
  bars.forEach((row, n) => {
    // g15: each scheduler moves on; g18: our warp sleeps, the others take turns
    let want = PICK;
    if (index === 0 && !calm) want = ORDER[n][Math.floor(t / 1.5 + n * 0.25) % 4];
    if (index === 3) want = ORDER[n][calm ? 1 : 1 + Math.floor(t / 2 + n * 0.25) % 3];
    const e = calm ? 1 : 1 - Math.exp(-dt * 7);
    pos[n] += (want - pos[n]) * e;
    const y = (pos[n] - PICK) * PITCH;
    cranes[n].forEach((el) => el.setAttribute('transform', 'translate(' + (along[0] * y).toFixed(2) + ' ' + (along[1] * y).toFixed(2) + ')'));
    row.forEach((el, i) => {
      const goal = i === want && Math.abs(pos[n] - want) < 0.25 ? 1 : 0;
      lift[n][i] += (goal - lift[n][i]) * e;
      el.setAttribute('transform', 'translate(' + (up[0] * lift[n][i] * LIFT).toFixed(2) + ' ' + (up[1] * lift[n][i] * LIFT).toFixed(2) + ')');
    });
  });
  // g16: the three operands light up one after the other, 32 values at a time
  ops.forEach((el, i) => { el.style.opacity = index === 1 ? (calm ? 0.8 : Math.min(1, Math.max(0, (p - [0.2, 0.42, 0.64][i]) / 0.08)) * out * 0.8).toFixed(2) : '0'; });
  // g17: the 32 lanes answer together
  const f = index === 2 ? (calm ? 0.55 : Math.min(1, Math.max(0, (p - 0.94) / 0.05)) * out * 0.7) : 0;
  flashes.forEach((el) => { el.style.opacity = f.toFixed(2); });
  // g18: the four nearest texels
  const h = index === 3 ? (calm ? 0.9 : Math.min(1, Math.max(0, (p - 0.86) / 0.05)) * 0.9 * out) : 0;
  hot.forEach((el, i) => { el.style.opacity = h.toFixed(2); });
  // g19: the first branch on one half, the other half off; then the reverse
  if (index === 4) { const first = !calm && p < 0.5; half(1, first ? 1 : -1); half(0, first ? -1 : 1); }
  beam.toggleAttribute('data-hot', index === 5);
}
`,
  extraCss: `<style>
.sm-floor .iso-top{fill:var(--anatomy-shade-1)}
.hwf-card[data-on]>.sm-floor .iso-shade{fill:color-mix(in srgb,var(--anatomy-shade-2) 60%,var(--anatomy-lit-shade))}
.hwf-card[data-on]>.sm-floor .iso-line:not(.iso-edge){stroke:var(--anatomy-lo)}
.hwf-card[data-on]>.sm-floor .iso-top,.hwf-card[data-hover]>.sm-floor .iso-top{fill:color-mix(in srgb,var(--anatomy-shade-1) 70%,var(--anatomy-lit-shade))}
.sm-all{
  --sm-s0:color-mix(in srgb,var(--anatomy-shade-0) 92%,var(--anatomy-hi));--sm-s1:color-mix(in srgb,var(--anatomy-shade-1) 94%,var(--anatomy-hi));
  --sm-top1:color-mix(in srgb,var(--anatomy-top) 86%,var(--anatomy-hi));--sm-front1:color-mix(in srgb,var(--anatomy-shade-3) 93%,var(--anatomy-hi));
  --sm-top2:color-mix(in srgb,var(--anatomy-top) 73%,var(--anatomy-hi));--sm-front2:color-mix(in srgb,var(--anatomy-shade-3) 88%,var(--anatomy-hi));
}
.sm-t1,.sm-t2{--anatomy-shade-0:var(--sm-s0);--anatomy-shade-1:var(--sm-s1)}
.sm-t1{--anatomy-top:var(--sm-top1);--anatomy-shade-3:var(--sm-front1);--anatomy-shade-2:var(--sm-front1)}
.sm-t2{--anatomy-top:var(--sm-top2);--anatomy-shade-3:var(--sm-front2);--anatomy-shade-2:var(--sm-front2)}
.sm-op,.sm-flash,.sm-hot{fill:var(--anatomy-lit);stroke:none;opacity:0;pointer-events:none}
.sm-texel{stroke:none;fill:var(--anatomy-mid)}
.sm-texel[data-v="0"]{opacity:.12}.sm-texel[data-v="1"]{opacity:.34}.sm-texel[data-v="2"]{opacity:.58}.sm-texel[data-v="3"]{opacity:.85}
.sm-ray{fill:none;stroke:var(--anatomy-hi);stroke-width:1px;stroke-linecap:round}
.sm-ray[data-hot]{stroke:var(--anatomy-lit);stroke-width:1.6px}
.sm-lane[data-off]{--anatomy-top:var(--anatomy-shade-1);--anatomy-lit-top:var(--anatomy-shade-1);--anatomy-lit-shade:var(--anatomy-shade-0);--anatomy-lit:var(--anatomy-faint);--anatomy-hi:var(--anatomy-faint);--anatomy-mid:var(--anatomy-faint)}
.sm-lane[data-run] .iso-top{fill:var(--anatomy-lit-top)}
.sm-lane[data-run] .iso-shade{fill:var(--anatomy-lit-shade)}
.sm-lane[data-run] .iso-edge{stroke:var(--anatomy-lit)}
svg[data-solo] .sm-other{--anatomy-lit-top:var(--sm-top2);--anatomy-lit-shade:var(--sm-front2);--anatomy-lit:var(--anatomy-mid)}
svg[data-solo] .sm-other .hwf-card[data-on] .iso-line{stroke:var(--anatomy-mid)}
svg[data-solo] .sm-other .hwf-card[data-on] .iso-line[data-tone="hi"]{stroke:var(--anatomy-hi)}
</style>`,
});
