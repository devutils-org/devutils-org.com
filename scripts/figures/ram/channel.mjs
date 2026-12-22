// Phase « Du contrôleur aux puces » (r06–r10) of the RAM page journey,
// drawn with the anatomy kit, framed by ../journey.mjs.
// The object: a strip of desktop motherboard. At the back, a DDR5 module (133 mm, eight ×8 chips) standing
// in its slot, whose front wall is cut away over one half to show the gold contacts and their springs.
// In front, the processor with its lid cut away: the edge of the die that faces the memory is enlarged and
// carries the shared address mapper, then for each 32-bit subchannel a request queue with its arbiter, delay
// counters, a 16 × 4-byte read buffer, and the PHY (four byte slices and one command slice).
// Between them the traces: 8 data lanes and a strobe pair per chip, a command bus per subchannel that runs
// past its four chips. 1 world unit = 1 mm for the module and the board; the die is not to scale.
import { journey } from "../journey.mjs";

// ---------- world ----------
const BOARD = { x: -73, y: -8, w: 146, d: 119, r: 2 };
const PB = 1.6; // top of the PCB
const SLOT = { x: -71, y: -3.4, w: 142, d: 6.8 };
const FLOOR = PB + 1.6; // the module stands on this
const WALL = PB + 7;
const DIMM = { x: -66.7, y: -0.65, w: 133.4, d: 1.3, r: 0 };
const FACE = DIMM.y + DIMM.d; // front of the module's PCB
const DTOP = FLOOR + 31.2;
const CW = 10.5, CH = 12, CZ = 13.4, CT = 1.2; // a DRAM package
const CHIP_A = [0, 1, 2, 3].map((g) => -64.5 + g * 14.3);
const CF = FACE + CT;

const SOCK = { x: -69, y: 53, w: 138, d: 57, r: 1.2 };
const SUB = { x: -67, y: 55, w: 134, d: 53, r: 0.8 };
const SZ = PB + 1.2, ST = SZ + 1.2; // package substrate
const DIE = { x: -61, y: 58.4, w: 122, d: 45.4, r: 0.3 };
const DT = ST + 1; // top of the die
const CUT = -47; // the lid is cut away for x > CUT
const PLATE = { x: -46, y: 69.8, w: 106, d: 33, r: 0.4 };
const CT0 = DT + 0.5; // top of the controller block
const mDie = (x) => 14 - x; // subchannel B mirrors A on the die…
const mMod = (x) => -x; // …and on the module

const J = await journey({
  page: "ram",
  phase: "channel",
  fit: [
    [BOARD.x, BOARD.y, 0], [BOARD.x + BOARD.w, BOARD.y, 0], [BOARD.x, BOARD.y + BOARD.d, 0], [BOARD.x + BOARD.w, BOARD.y + BOARD.d, 0],
    [DIMM.x, DIMM.y, DTOP], [DIMM.x + DIMM.w, DIMM.y, DTOP],
  ],
  azimuth: 57,
  elevation: 36,
  width: 760,
  height: 530,
  pad: 14,
});
const { k, P, at, S, L, D, poly, card } = J;
const depth = (x, y, z = 0) => k.depthOf([x, y, z], P);
const slab = (plan, z, h, tone = "mid", steps = 1, bevel = 0, crease = "faint") => S(k.slabOf({ r: 0, ...plan }, z, h, P, steps, bevel), { tone, crease });
const line = (pts, z) => poly(pts.map(([x, y, zz]) => [x, y, zz ?? z]));
const flat = (pts, z, cls) => `<path class="${cls}" d="${poly(pts.map(([x, y]) => [x, y, z]), true)}"/>`;
const range = (n, f) => Array.from({ length: n }, (_, i) => f(i));
const g = (cls, svg) => `<g class="${cls}">${svg}</g>`;
// a rectangle on the front face of the module (or of a chip)
const fr = (x, z, w, h, y) => poly([[x, y, z], [x + w, y, z], [x + w, y, z + h], [x, y, z + h]], true);
const sideB = (svg) => `<g class="ch-b">${svg}</g>`;
const mirror = (p, m) => ({ ...p, x: m(p.x + p.w) });
const sorted = (items) => items.sort((a, b) => a.key - b.key).map((i) => i.svg).join("");

// ---------- routing, for subchannel A ----------
const SLICE_X = [0, 1, 2, 3].map((i) => -44 + i * 10.2);
const SLICE_W = 9.6;
const CA_X = -2.9, CA_W = 8.2, CA_N = 12;
const PHY_Y = 61, PHY_D = 8;
const laneDie = (c, i) => SLICE_X[c] + 0.9 + i * 0.87;
const laneMod = (c, i) => CHIP_A[c] + 0.6 + i * 1.03;
const STROBE = [4, 5];
const DQ = [0, 1, 2, 3, 6, 7, 8, 9];
const caDie = (j) => CA_X + 0.9 + j * 0.58;
const caMod = (j) => -10.4 + j * 0.5;
const caZ = (j) => 27 + (CA_N - 1 - j) * 0.5; // fly-by rows above the chips: the inner riser takes the lowest row
// board route of one wire: straight, 45° fan-out, then the length-matching meander
function boardRoute(xd, xt, periods) {
  const y0 = 51, y1 = y0 - Math.abs(xt - xd);
  const pts = [[xd, 53], [xd, y0], [xt, y1]];
  const amp = 1.3, per = 4.4;
  let y = 8.5 + periods * per;
  for (let n = 0; n < periods; n++, y -= per) pts.push([xt, y], [xt + amp, y - 0.7], [xt + amp, y - 2.2], [xt, y - 2.9]);
  pts.push([xt, 3.4]);
  return pts;
}
const PERIODS = [1, 2, 3, 4];
const mapX = (pts, m) => pts.map(([x, y]) => [m(x), y]);
const routeOf = (side, xd, xt, periods) => (side === "A" ? boardRoute(xd, xt, periods) : mapX(boardRoute(-(mDie(xd)), xt, periods), mMod));

// ---------- the board ----------
function board() {
  const out = [`<path class="iso-halo" d="${k.haloOf(BOARD, 0, PB, P)}"/>`];
  out.push(g("ch-board", slab(BOARD, 0, PB, "mid", 4, 0.4)));
  out.push(L(k.sideSeam(BOARD, 0.55, P, 4) + k.sideSeam(BOARD, 1.05, P, 4), { tone: "lo" }));
  // one copper zone per subchannel, under its wires
  const zone = [[-45, 53], [-45, 50], [-66, 29], [-66, 3.4], [-3.6, 3.4], [-3.6, 43], [5.6, 50.4], [5.6, 53]];
  const zoneB = [[8.4, 53], [8.4, 50.4], [3.6, 45], [3.6, 3.4], [66, 3.4], [66, 45], [59, 51], [59, 53]];
  const z = PB;
  const zoneSvg = (ring) => `<path class="iso-top ch-zone" d="${line(ring, z)}Z"/>` + L(line(ring, z) + "Z", { tone: "lo" });
  out.push(card("channel", zoneSvg(zone)), sideB(card("channel", zoneSvg(zoneB))));
  // stitching vias along the gap and the outer edges
  out.push(D([...range(20, (i) => at([0, 6 + i * 2, z])), ...range(11, (i) => at([-68.6, 6 + i * 2.4, z])), ...range(18, (i) => at([68.6, 6 + i * 2.4, z]))], { size: 0.5, tone: "mid" }));
  for (const side of ["A", "B"]) {
    const s = [];
    let data = "", strobe = "";
    for (let c = 0; c < 4; c++) for (let i = 0; i < 10; i++) {
      const d = line(routeOf(side, laneDie(c, i), laneMod(c, i), PERIODS[c]), z);
      if (STROBE.includes(i)) strobe += d; else data += d;
    }
    s.push(card("data-bus", g("ch-lane", L(data, { tone: "mid" }))));
    s.push(card("strobe", g("ch-lane ch-strobe", L(strobe, { tone: "hi" }))));
    s.push(card("command-bus", g("ch-lane", L(range(CA_N, (j) => line(routeOf(side, caDie(j), caMod(j), 0), z)).join(""), { tone: "mid" }))));
    out.push(side === "A" ? s.join("") : sideB(s.join("")));
  }
  // decoupling capacitors in the two free corners, a mounting hole
  const caps = [[-70, 36], [-70, 40], [-66, 40], [-66, 44], [-62, 44], [-70, 44], [-58, 49], [-62, 49], [-66, 49], [-70, 49]];
  out.push(caps.map(([x, y]) => slab({ x: x - 0.8, y: y - 0.5, w: 1.9, d: 1.1 }, z, 0.9, "hi")).map((c) => g("ch-smd", c)).join(""));
  return out.join("");
}

// ---------- the module in its slot ----------
function latch(x, dir) {
  const b = { x, y: -2.6, w: 3.4, d: 5.2, r: 0.4 };
  return slab(b, PB, 12, "mid", 2, 0.3) + slab({ x: x + (dir > 0 ? 0 : 0.6), y: -1.9, w: 2.8, d: 3.8, r: 0.4 }, PB + 12, 4.6, "hi", 2, 0.3) + L(k.lineOnTop([x + 1, -1.9], [x + 1, 1.9], PB + 16.6, P) + k.lineOnTop([x + 2, -1.9], [x + 2, 1.9], PB + 16.6, P), { tone: "lo" });
}
function chip(x) {
  const out = [slab({ x, y: FACE, w: CW, d: CT }, CZ, CH, "hi", 1, 0, "mid")];
  // mould edge, pin-1 dimple, laser marking (rules standing for print)
  out.push(L(fr(x + 0.7, CZ + 0.7, CW - 1.4, CH - 1.4, CF), { tone: "lo" }));
  const marks = [5.6, 7, 4].map((w, i) => poly([[x + 2, CF, CZ + 8.4 - i * 1.7], [x + 2 + w, CF, CZ + 8.4 - i * 1.7]])).join("");
  out.push(L(marks, { tone: "mid", free: true }));
  out.push(D([at([x + 1.8, CF, CZ + 1.9])], { size: 0.9, tone: "hi" }));
  return card("dram-chip", g("ch-chip", out.join("")));
}
const smd = (x, z, w = 1.1, h = 0.7, tone = "hi") => g("ch-smd", slab({ x, y: FACE, w, d: 0.5 }, z, h, tone, 1, 0, "none"));
function moduleHalf(side) {
  const m = side === "A" ? (x) => x : mMod;
  const out = [];
  // the half of the PCB that belongs to the subchannel
  const hx = [-66.7, -3.6].map(m).sort((a, b) => a - b);
  out.push(card("channel", `<path class="iso-shade ch-half" data-shade="3" d="${fr(hx[0], FLOOR, hx[1] - hx[0], DTOP - FLOOR, FACE)}"/>`));
  // gold contacts
  const xs = range(56, (i) => m(-65.6 + i * 1.03) - 0.32).concat(range(5, (i) => m(-7.9 + i * 0.95) - 0.32));
  if (side === "A") out.push(`<path class="ch-gold" d="${xs.map((x) => fr(x, FLOOR, 0.64, 3.4, FACE)).join("")}"/>`);
  const z0 = side === "A" ? FLOOR + 3.4 : FLOOR + 3;
  let data = "", strobe = "";
  for (let c = 0; c < 4; c++) for (let i = 0; i < 10; i++) {
    const x = m(laneMod(c, i)), d = poly([[x, FACE, z0], [x, FACE, CZ]]);
    if (STROBE.includes(i)) strobe += d; else data += d;
  }
  out.push(card("data-bus", g("ch-lane", L(data, { tone: "mid" }))), card("strobe", g("ch-lane ch-strobe", L(strobe, { tone: "hi" }))));
  // the command bus: up between the last chip and the centre, then past the four chips (fly-by)
  const end = CHIP_A[0] + 2;
  let fly = "", stubs = "";
  const vias = [];
  for (let j = 0; j < CA_N; j++) {
    const x = m(caMod(j)), z = caZ(CA_N - 1 - j);
    fly += poly([[x, FACE, z0], [x, FACE, z], [m(end + j * 0.62), FACE, z]]);
    for (let c = 0; c < 4; c++) {
      const xs2 = m(CHIP_A[c] + 2 + (j * 0.62));
      stubs += poly([[xs2, FACE, z], [xs2, FACE, CZ + CH]]);
      vias.push(at([xs2, FACE, z]));
    }
  }
  out.push(card("command-bus", g("ch-lane", L(stubs, { tone: "lo" }) + L(fly, { tone: "mid" })) + D(vias, { size: 0.55, tone: "hi" })));
  // chips and the small capacitors between them, left to right (right is nearer)
  const items = [];
  CHIP_A.forEach((x0, c) => {
    const x = side === "A" ? x0 : m(x0 + CW);
    items.push({ key: x, svg: chip(x) });
    // none beside the last chip on the centre side: the command bus rises there
    if (side === "A" && c === 3) return;
    for (let n = 0; n < 4; n++) items.push({ key: x + CW + 1, svg: smd(x + CW + 1.3, CZ + 1.5 + n * 2.6) });
  });
  if (side === "A") items.push({ key: -66, svg: smd(-66.2, CZ + 1) + smd(-66.2, CZ + 4) + smd(-66.2, CZ + 7) });
  out.push(sorted(items));
  return side === "A" ? out.join("") : sideB(out.join(""));
}
function moduleSvg() {
  const out = [];
  const back = { x: SLOT.x, y: SLOT.y, w: SLOT.w, d: 2.4 };
  out.push(latch(-72.4, -1));
  out.push(slab({ ...SLOT, x: -68.6, w: 137.2 }, PB, FLOOR - PB, "mid"));
  out.push(slab({ ...back, x: -68.6, w: 137.2 }, FLOOR, WALL - FLOOR, "mid", 1, 0.2));
  out.push(slab(DIMM, FLOOR, DTOP - FLOOR, "hi", 1, 0, "mid"));
  out.push(moduleHalf("A"));
  // centre of the module: SPD hub, power regulator and its inductors
  out.push(g("ch-part", slab({ x: -2.5, y: FACE, w: 5, d: 0.9 }, 12.4, 5, "hi", 1, 0, "mid")) + L(fr(-1.8, 13.1, 3.6, 3.6, FACE + 0.9), { tone: "lo" }));
  for (const x of [-3.1, 0.3]) out.push(g("ch-part", slab({ x, y: FACE, w: 2.8, d: 1.6 }, 19, 3.4, "hi", 1, 0, "mid")) + L(fr(x + 0.6, 19.6, 1.6, 2.2, FACE + 1.6), { tone: "lo" }));
  out.push(g("ch-part", slab({ x: -1.5, y: FACE, w: 3, d: 0.8 }, 26, 2.2, "mid", 1, 0, "lo")));
  for (const z of [30, 31.6]) for (const x of [-2.6, 0, 1.8]) out.push(smd(x, z));
  out.push(moduleHalf("B"));
  out.push(L(k.segment([DIMM.x, FACE, DTOP], [DIMM.x + DIMM.w, FACE, DTOP], P), { tone: "mid" }));
  // the springs that pinch the contacts, seen where the front wall is cut away
  const spring = (x) => poly([[x, 3.4, PB], [x, 3.4, FLOOR], [x, 2.5, FLOOR + 1.1], [x, FACE, FLOOR + 1.7], [x, 1.5, FLOOR + 3]]);
  let data = "", strobe = "";
  for (let c = 0; c < 4; c++) for (let i = 0; i < 10; i++) if (STROBE.includes(i)) strobe += spring(laneMod(c, i)); else data += spring(laneMod(c, i));
  out.push(card("data-bus", g("ch-lane", L(data, { tone: "hi" }))), card("strobe", g("ch-lane ch-strobe", L(strobe, { tone: "hi" }))));
  out.push(card("command-bus", g("ch-lane", L(range(CA_N, (j) => spring(caMod(j))).join(""), { tone: "hi" }))));
  // front wall, kept over subchannel B
  const fw = { x: -3, y: 1.4, w: 71.6, d: 2 };
  out.push(slab(fw, FLOOR, WALL - FLOOR, "hi", 1, 0, "mid"));
  out.push(L(range(66, (i) => k.lineOnTop([-1.6 + i * 1.05, 1.4], [-1.6 + i * 1.05, 2.3], WALL, P)).join(""), { tone: "lo" }));
  out.push(L(k.segment([fw.x, 3.4, FLOOR + 1.2], [fw.x + fw.w, 3.4, FLOOR + 1.2], P), { tone: "lo" }));
  out.push(latch(69, 1));
  return out.join("");
}

// ---------- the processor ----------
function processor() {
  const out = [];
  out.push(slab(SOCK, PB, SZ - PB, "lo", 2, 0.2));
  out.push(g("ch-sub", slab(SUB, SZ, ST - SZ, "mid", 2, 0.2)));
  // substrate capacitors, front and right margins
  const caps = [...range(30, (i) => ({ x: -44 + i * 3.5, y: 105.4, w: 1.9, d: 1 })), ...range(11, (i) => ({ x: 63.2, y: 62 + i * 3.6, w: 1, d: 1.9 }))];
  out.push(caps.map((c) => g("ch-smd", slab(c, ST, 0.7, "hi", 1, 0, "none"))).join(""));
  // die
  out.push(g("ch-die", slab(DIE, ST, DT - ST, "hi", 1, 0, "mid")));
  // what is left of the lid: skirt, top plate, seen in section on the cut
  const lid = { x: -64.6, y: 57, w: CUT + 64.6, d: 49, r: 0 };
  const LT = DT + 0.5;
  out.push(slab({ x: lid.x, y: lid.y, w: lid.w, d: 1.4 }, ST, LT - ST, "mid", 1, 0, "none") + slab({ x: lid.x, y: lid.y, w: 2, d: lid.d }, ST, LT - ST, "mid", 1, 0, "none"));
  out.push(slab({ x: lid.x, y: lid.y + lid.d - 1.8, w: lid.w, d: 1.8 }, ST, LT - ST, "hi", 1, 0, "none"));
  out.push(slab({ x: DIE.x, y: DIE.y, w: CUT - DIE.x, d: DIE.d }, DT, LT - DT, "hi", 1, 0, "none"));
  out.push(slab(lid, LT, 2.6, "hi", 1, 0.4, "mid"));
  const zt = LT + 2.6;
  out.push(L(line([[CUT, lid.y + 2], [lid.x + 2, lid.y + 2], [lid.x + 2, lid.y + lid.d - 2], [CUT, lid.y + lid.d - 2]], zt), { tone: "lo" }));
  out.push(L([30, 22, 26, 14].map((d, i) => k.lineOnTop([-59 + i * 2.4, 66 + 32], [-59 + i * 2.4, 66 + 32 - d], zt, P)).join(""), { tone: "mid", free: true }));
  // the controller block: one plate, shared
  out.push(card("memory-controller", g("ch-plate", slab(PLATE, DT, CT0 - DT, "hi", 1, 0, "mid"))));
  out.push(phy("A"), sideB(phy("B")));
  out.push(control("A"), sideB(control("B")));
  out.push(mapper());
  return out.join("");
}

function phy(side) {
  const m = side === "A" ? (p) => p : (p) => mirror(p, mDie);
  const mx = side === "A" ? (x) => x : mDie;
  const out = [];
  const zp = DT + 0.7;
  const tri = (x, y, dir) => poly([[x - 0.32, y, zp], [x + 0.32, y, zp], [x, y - 1.3 * dir, zp]], true);
  const slices = SLICE_X.map((x, c) => {
    const s = [];
    s.push(card("memory-phy", slab(m({ x, y: PHY_Y, w: SLICE_W, d: PHY_D }), DT, zp - DT, "hi", 1, 0, "mid")));
    // wire ends: pads, then to each receiver
    const wire = (i) => line([[mx(laneDie(c, i)), PHY_Y, zp], [mx(laneDie(c, i)), PHY_Y + PHY_D, zp]]);
    s.push(card("data-bus", g("ch-lane", L(DQ.map(wire).join(""), { tone: "lo" })) + D(DQ.map((i) => at([mx(laneDie(c, i)), PHY_Y + 0.9, zp])), { size: 0.8, tone: "hi" })));
    s.push(card("memory-phy", L(DQ.map((i) => tri(mx(laneDie(c, i)), PHY_Y + 5.8, -1)).join(""), { tone: "hi" })));
    // the resistor that ends each data wire
    s.push(card("termination", g("ch-res", DQ.map((i) => {
      const cx = mx(laneDie(c, i));
      return slab({ x: cx - 0.31, y: PHY_Y + 2, w: 0.62, d: 2.8 }, zp, 0.75, "hi", 1, 0, "none");
    }).join(""))));
    // the strobe receiver and its delay line
    const a = m({ x: laneDie(c, 4) - 0.4, y: PHY_Y + 1.8, w: 1.67, d: 5.2 });
    const zig = range(9, (n) => [a.x + (n % 2 ? 1.35 : 0.32), a.y + 0.5 + n * 0.52]);
    s.push(card("strobe", g("ch-lane ch-strobe", L(STROBE.map(wire).join(""), { tone: "hi" })) + slab(a, zp, 0.9, "hi", 1, 0, "none") + L(line(zig, zp + 0.9), { tone: "hi", free: true })));
    return { key: mx(x), svg: s.join("") };
  });
  // command slice: twelve drivers
  const c = [];
  c.push(card("memory-phy", slab(m({ x: CA_X, y: PHY_Y, w: CA_W, d: PHY_D }), DT, zp - DT, "hi", 1, 0, "mid")));
  c.push(card("command-bus", g("ch-lane", L(range(CA_N, (j) => line([[mx(caDie(j)), PHY_Y, zp], [mx(caDie(j)), PHY_Y + 3.4, zp]])).join(""), { tone: "mid" })) + D(range(CA_N, (j) => at([mx(caDie(j)), PHY_Y + 0.9, zp])), { size: 0.7, tone: "hi" })));
  c.push(card("memory-phy", slab(m({ x: CA_X + 0.6, y: PHY_Y + 3.4, w: CA_W - 1.2, d: 3.6 }), zp, 0.8, "hi", 1, 0, "mid")));
  c.push(card("memory-phy", L(range(CA_N, (j) => line([[mx(caDie(j)), PHY_Y + 3.4, zp + 0.8], [mx(caDie(j)), PHY_Y + 7, zp + 0.8]])).join(""), { tone: "lo" })));
  slices.push({ key: mx(CA_X), svg: c.join("") });
  // from the pads to the edge of the die
  const edge = (x) => line([[x, PHY_Y, DT], [x, DIE.y, DT]]);
  let data = "", strobe = "";
  for (let q = 0; q < 4; q++) for (let i = 0; i < 10; i++) if (STROBE.includes(i)) strobe += edge(mx(laneDie(q, i))); else data += edge(mx(laneDie(q, i)));
  out.push(card("data-bus", g("ch-lane", L(data, { tone: "mid" }))), card("strobe", g("ch-lane ch-strobe", L(strobe, { tone: "hi" }))), card("command-bus", g("ch-lane", L(range(CA_N, (j) => edge(mx(caDie(j)))).join(""), { tone: "mid" }))));
  out.push(sorted(slices));
  return out.join("");
}

const Q = { x: -42, y: 73.2, w: 29, d: 15.4 }; // request queue + arbiter
const QN = [8, 4];
const entryOf = (c, r) => ({ x: Q.x + 0.8 + c * 2.72, y: Q.y + 0.9 + r * 3.55, w: 2.2, d: 2.9 });
const HITS = [3, 13, 22, 9, 28]; // requests whose row is already open
const ARB = { x: Q.x + 23, y: Q.y + 0.9, w: 5.2, d: 13.6 };
const TIM = { x: -11.4, y: 73.2, w: 16.6, d: 15.4 };
const POSTS = [16, 16, 16, 32, 48, 3]; // ns: tRCD, tCL, tRP, tRAS, tRC, burst
const BUF = { x: -45.4, y: 91, w: 19.8, d: 9.8 };
const cellOf = (b, r) => ({ x: BUF.x + 0.7 + b * 1.155, y: BUF.y + 0.8 + r * 2.1, w: 0.95, d: 1.8 });
const PERF = { x: -24.2, y: 91, w: 6, d: 9.8 };
function control(side) {
  const m = side === "A" ? (p) => p : (p) => mirror(p, mDie);
  const mx = side === "A" ? (x) => x : mDie;
  const z = CT0;
  const ln = (pts) => line(pts.map(([x, y]) => [mx(x), y]), z);
  const flatWires = [];
  // read data: the four slices → a 32-bit bus along the corridor → down to the read buffer
  const rd = range(4, (i) => ln([[SLICE_X[i] + 4.8, PHY_Y + PHY_D + 0.8], [SLICE_X[i] + 4.8, 70.6 + i * 0.5], [-45.2 + i * 0.6, 70.6 + i * 0.5], [-45.2 + i * 0.6, BUF.y]])).join("");
  flatWires.push(card("data-bus", g("ch-lane", L(rd, { tone: "mid" }))));
  // commands: arbiter → command slice
  flatWires.push(card("command-bus", g("ch-lane", L(range(4, (i) => ln([[ARB.x + 1.2 + i * 0.8, ARB.y], [ARB.x + 1.2 + i * 0.8, 72.6 - i * 0.45], [-0.8 + i * 1.4, 72.6 - i * 0.45], [-0.8 + i * 1.4, PHY_Y + PHY_D + 0.8]])).join(""), { tone: "mid" }))));
  // counters ↔ arbiter, buffer → cores
  flatWires.push(card("timings", g("ch-lane", L(range(4, (i) => ln([[ARB.x + ARB.w, 77 + i * 2.4], [TIM.x, 77 + i * 2.4]])).join(""), { tone: "mid" }))));
  flatWires.push(L(range(6, (i) => ln([[BUF.x + 2 + i * 3, BUF.y + BUF.d], [BUF.x + 2 + i * 3, PLATE.y + PLATE.d]])).join(""), { tone: "lo" }));

  const items = [];
  const add = (p, svg) => items.push({ key: depth(p.x + p.w / 2, p.y + p.d / 2), svg });
  // the queue: 32 waiting requests in a tray, the arbiter beside it
  const q = m(Q);
  {
    const s = [slab(q, z, 0.4, "hi", 1, 0, "lo")];
    const es = [];
    for (let r = 0; r < QN[1]; r++) for (let c = 0; c < QN[0]; c++) {
      const id = r * QN[0] + c, e = m(entryOf(c, r)), hit = HITS.includes(id);
      if (id === 30 || id === 31 || id === 23) { es.push({ key: depth(e.x, e.y), svg: L(line([[e.x, e.y], [e.x + e.w, e.y], [e.x + e.w, e.y + e.d], [e.x, e.y + e.d]], z + 0.4) + "Z", { tone: "lo" }) }); continue; } // free slot
      const svg = slab(e, z + 0.4, 1, hit ? "hi" : "mid", 1, 0, "faint") + L(k.lineOnTop([e.x + 0.5, e.y + 0.8], [e.x + e.w - 0.5, e.y + 0.8], z + 1.4, P) + k.lineOnTop([e.x + 0.5, e.y + 1.6], [e.x + e.w - 0.9, e.y + 1.6], z + 1.4, P), { tone: hit ? "hi" : "lo", free: true });
      es.push({ key: depth(e.x, e.y), svg: `<g class="ch-req${hit ? " ch-hit" : ""}"${side === "A" ? ` data-q="${id}"` : ""}>${svg}</g>` });
    }
    s.push(sorted(es));
    const a = m(ARB);
    s.push(g("ch-part", slab(a, z + 0.4, 1.8, "hi", 1, 0.2, "mid")));
    // the selection tree on the arbiter: 4 rows in, one out
    const ax = (u) => (side === "A" ? a.x + u : a.x + a.w - u);
    const t = [];
    for (let r = 0; r < 4; r++) t.push(line([[ax(0), a.y + 1.9 + r * 3.3], [ax(1.5), a.y + 1.9 + r * 3.3], [ax(1.5), a.y + 3.55 + Math.floor(r / 2) * 6.6]], z + 2.2));
    for (let r = 0; r < 2; r++) t.push(line([[ax(1.5), a.y + 3.55 + r * 6.6], [ax(3.2), a.y + 3.55 + r * 6.6], [ax(3.2), a.y + 6.85]], z + 2.2));
    t.push(line([[ax(3.2), a.y + 6.85], [ax(a.w), a.y + 6.85]], z + 2.2));
    s.push(L(t.join(""), { tone: "hi" }));
    add(q, card("command-scheduler", s.join("")));
  }
  // the delay counters: columns as tall as the delays are long, and one lamp per bank (8 groups × 4)
  {
    const p = m(TIM);
    const s = [slab(p, z, 0.4, "hi", 1, 0, "lo")];
    const zt = z + 0.4;
    s.push(L(range(6, (i) => k.lineOnTop([p.x + 0.8, p.y + 5.2 + 0], [p.x + p.w - 0.8, p.y + 5.2], zt, P)).slice(0, 1).join(""), { tone: "lo", free: true }));
    POSTS.forEach((ns, i) => {
      const h = ns * 0.115;
      const c = { x: p.x + 1.1 + i * 2.55, y: p.y + 2, w: 1.7, d: 1.7 };
      s.push(g("ch-part", slab(c, zt, h, "hi", 1, 0, "mid")));
      s.push(L(range(Math.floor(ns / 8 - 0.01), (n) => k.sideSeam({ ...c, r: 0 }, zt + (n + 1) * 8 * 0.115, P, 1)).join(""), { tone: "mid" }));
    });
    s.push(`<g class="ch-lamps">${D(range(32, (n) => at([p.x + 2 + (n % 8) * 1.8, p.y + 7 + Math.floor(n / 8) * 2.1, zt])), { size: 1.1, tone: "mid" })}</g>`);
    add(p, card("timings", s.join("")));
  }
  // the read buffer: 16 transfers × 4 bytes
  {
    const p = m(BUF);
    const s = [slab(p, z, 0.4, "hi", 1, 0, "lo")];
    const cs = [];
    for (let b = 0; b < 16; b++) for (let r = 0; r < 4; r++) {
      const c = m(cellOf(b, r));
      cs.push({ key: depth(c.x, c.y), svg: `<g class="ch-cell"${side === "A" ? ` data-b="${b}"` : ""}>${slab(c, z + 0.4, 0.7, "mid", 1, 0, "none")}</g>` });
    }
    add(p, card("burst", s.join("") + sorted(cs)));
  }
  // two bars to one scale: ≈ 35 ns to answer, 2.9 ns for the burst
  {
    const p = m(PERF);
    const s = [slab(p, z, 0.4, "hi", 1, 0, "lo")];
    s.push(g("ch-part", slab({ x: p.x + 0.9, y: p.y + 0.7, w: 1.5, d: 8.4 }, z + 0.4, 1, "hi", 1, 0, "mid")));
    s.push(g("ch-part", slab({ x: p.x + 3.5, y: p.y + 0.7 + 8.4 - 0.7, w: 1.5, d: 0.7 }, z + 0.4, 1, "hi", 1, 0, "mid")));
    s.push(L(range(8, (i) => k.lineOnTop([p.x + p.w, p.y + 0.7 + i * 1.2], [p.x + p.w - (i % 7 ? 0.5 : 0.9), p.y + 0.7 + i * 1.2], z + 0.4, P)).join(""), { tone: "mid" }));
    add(p, card("latency-bandwidth", s.join("")));
  }
  return flatWires.join("") + sorted(items);
}

// the address mapper, shared: 34 address bits in, five coordinates out
const MAP = { x: -17, y: 90.2, w: 48, d: 11.2 };
const BIT = 1.36;
const inX = (i) => MAP.x + 0.9 + i * BIT + 0.55;
const FIELDS = [16, 2, 3, 6, 1]; // row, bank, bank group, column, subchannel
const OUT = [];
{
  let x = MAP.x + 0.9, n = 0;
  for (const w of FIELDS) { OUT.push({ x, w: w * BIT, n, bits: w }); x += w * BIT + 2; n += w; }
}
const outX = (i) => { const f = OUT.find((o) => i >= o.n && i < o.n + o.bits); return f.x + (i - f.n + 0.5) * BIT; };
const ADDR = "1011001110001011010011100101101000";
function mapper() {
  const z = CT0, s = [];
  const zt = z + 0.4;
  s.push(card("address-mapping", slab(MAP, z, 0.4, "hi", 1, 0, "lo")));
  // outputs at the back: five blocks as wide as their bits
  s.push(card("address-mapping", OUT.map((o) => {
    const p = { x: o.x, y: MAP.y + 0.8, w: o.w, d: 2.3 };
    return g("ch-part", slab(p, zt, 1.5, "hi", 1, 0, "mid")) + L(range(o.bits - 1, (i) => k.lineOnTop([o.x + (i + 1) * BIT, p.y], [o.x + (i + 1) * BIT, p.y + p.d], zt + 1.5, P) + k.segment([o.x + (i + 1) * BIT, p.y + p.d, zt], [o.x + (i + 1) * BIT, p.y + p.d, zt + 1.5], P)).join(""), { tone: "lo" });
  }).join("")));
  // wires, with row bits mixed into the bank, group and subchannel bits (exclusive-or gates)
  const y0 = MAP.y + 8.2, y1 = MAP.y + 3.1;
  const w = range(28, (i) => line([[inX(i), y0], [inX(i), y0 - 0.9], [outX(i), y1 + 1.2], [outX(i), y1]], zt)).join("");
  const mix = [[9, 16], [10, 17], [11, 18], [12, 19], [13, 20], [14, 27]].map(([a, b], n) => line([[inX(a), y0 - 0.5], [inX(b), y0 - 0.9 - n * 0.12]], zt)).join("");
  s.push(card("address-mapping", g("ch-lane", L(w, { tone: "mid" }) + L(mix, { tone: "hi" })) + D([16, 17, 18, 19, 20, 27].map((i) => at([inX(i), y0 - 0.9, zt])), { size: 1.2, tone: "hi" })));
  // the address register at the front: a raised cell is a 1
  s.push(card("address-mapping", range(34, (i) => g(ADDR[i] === "1" ? "ch-part" : "", slab({ x: inX(i) - 0.55, y: MAP.y + 8.2, w: 1.1, d: 2.1 }, zt, ADDR[i] === "1" ? 1.5 : 0.5, ADDR[i] === "1" ? "hi" : "mid", 1, 0, "faint"))).join("")));
  // coordinates → the two queues
  const toA = range(4, (i) => line([[-12 + i, MAP.y], [-12 + i, 89.8 - i * 0.3], [-26 + i, 89.8 - i * 0.3], [-26 + i, Q.y + Q.d]], z)).join("");
  const toB = range(4, (i) => line([[mDie(-12 + i), MAP.y], [mDie(-12 + i), 89.8 - i * 0.3], [mDie(-26 + i), 89.8 - i * 0.3], [mDie(-26 + i), Q.y + Q.d]], z)).join("");
  return card("address-mapping", g("ch-lane", L(toA + toB, { tone: "mid" }))) + s.join("");
}

// ---------- pulse paths ----------
const zq = CT0 + 1.4, zp = DT + 0.7;
const hitE = entryOf(HITS[1] % 8, Math.floor(HITS[1] / 8));
const boardPts = (side, xd, xt, per) => routeOf(side, xd, xt, per).map(([x, y]) => [x, y, PB]);
// controller side ← → chip, along one lane (from the chip to the PHY)
function lane(side, c, i) {
  const xd = side === "A" ? laneDie(c, i) : mDie(laneDie(c, i));
  const xt = side === "A" ? laneMod(c, i) : mMod(laneMod(c, i));
  const down = side === "A"
    ? [[xt, FACE, CZ], [xt, FACE, FLOOR + 1.7], [xt, 2.5, FLOOR + 1.1], [xt, 3.4, FLOOR]]
    : [[xt, FACE, CZ], [xt, FACE, WALL], [xt, 3.4, FLOOR, "hide"]];
  return [[xt, CF, CZ + 4], ...down, ...boardPts(side, laneDie(c, i), laneMod(c, i), PERIODS[c]).reverse(), [xd, 55, ST], [xd, DIE.y, DT], [xd, PHY_Y + 1, zp], [xd, PHY_Y + 3.4, zp + 0.7]];
}
const toBuffer = (c, i) => [[laneDie(c, i), PHY_Y + PHY_D, zp], [laneDie(c, i), 71, CT0], [-44.4, 71, CT0], [-44.4, BUF.y, CT0], [BUF.x + 2, BUF.y + 4, CT0 + 1.1]];
const RISE = 6;
const caPath = [
  [ARB.x + 2.4, ARB.y + 6.8, CT0 + 2.2], [ARB.x + 2.4, ARB.y, CT0], [ARB.x + 2.4, 72, CT0], [caDie(RISE), 72, CT0], [caDie(RISE), PHY_Y + 5, zp + 0.8], [caDie(RISE), PHY_Y, zp], [caDie(RISE), DIE.y, DT], [caDie(RISE), 55, ST],
  ...boardPts("A", caDie(RISE), caMod(RISE), 0), [caMod(RISE), 3.4, FLOOR], [caMod(RISE), FACE, FLOOR + 1.7], [caMod(RISE), FACE, caZ(CA_N - 1 - RISE)], [CHIP_A[0] + 2 + RISE * 0.62, FACE, caZ(CA_N - 1 - RISE)], [CHIP_A[0] + 2 + RISE * 0.62, FACE, CZ + CH], [CHIP_A[0] + 2 + RISE * 0.62, CF, CZ + CH - 3],
];
const PATHS = {
  r06: [[inX(9), PLATE.y + PLATE.d, CT0], [inX(9), MAP.y + 9.2, CT0 + 1.9], [inX(9), MAP.y + 7.7, CT0 + 0.4], [inX(16), MAP.y + 7.3, CT0 + 0.4], [outX(16), MAP.y + 4.3, CT0 + 0.4], [outX(16), MAP.y + 2, CT0 + 1.9], [-10.5, MAP.y + 2, CT0 + 1.9], [-10.5, 89.3, CT0], [-24.5, 89.3, CT0], [-24.5, Q.y + Q.d, CT0], [hitE.x + 1.1, hitE.y + 1.5, zq]],
  r07: lane("A", 1, 3).reverse(),
  r08: [[-10.5, 89.3, CT0], [-24.5, 89.3, CT0], [-24.5, Q.y + Q.d, CT0], [hitE.x + 1.1, hitE.y + 1.5, zq], [ARB.x, hitE.y + 1.5, CT0 + 2.2], [ARB.x + ARB.w, ARB.y + 6.8, CT0 + 2.2], [TIM.x + 1, ARB.y + 6.8, CT0 + 0.4], [TIM.x + 3.6, TIM.y + 7, CT0 + 0.4]],
  r09: caPath,
  r10: [...lane("A", 1, 3), ...toBuffer(1, 3)],
};
const flatOf = (pts) => pts.map((p) => [...at(p).map((v) => +v.toFixed(1)), p[3] === "hide" ? 0 : 1]);
const MATES = {
  1: [flatOf(lane("B", 1, 3).reverse())],
  3: [flatOf(caPath)],
  4: [0, 2, 3].map((c) => flatOf([...lane("A", c, 3), ...toBuffer(c, 3)])),
};

J.write({
  file: "channel",
  fig: "Fig 2",
  title: "Du contrôleur aux puces",
  label:
    "Une bande de carte mère de PC. Au fond, une barrette DDR5 debout dans son emplacement, avec ses huit puces : quatre pour chaque sous-canal, le régulateur au milieu. La paroi avant de l'emplacement est coupée sur une moitié et laisse voir les contacts dorés et leurs ressorts. Devant, le processeur, capot découpé : le bord de sa puce, agrandi, porte le contrôleur mémoire avec le découpage de l'adresse, les files de demandes, les compteurs de délais, les tampons de lecture et l'interface physique. Entre les deux courent les pistes : huit fils de données et une paire de cadence par puce, et un bus de commandes par sous-canal qui passe devant ses quatre puces. Chaque étape allume les pièces qui travaillent et fait courir le signal entre elles.",
  caption:
    "Un PC de bureau vu entre le processeur et la barrette DDR5. La barrette est à l'échelle ; le bord de la puce du processeur, devant, est fortement agrandi pour montrer le contrôleur. Tout y est en double, un jeu par sous-canal, sauf le découpage de l'adresse. Les zigzags des pistes égalisent la longueur des fils. Les colonnes des compteurs sont proportionnelles aux délais.",
  body: [board(), moduleSvg(), processor(), `<g data-part="mates">${range(3, () => `<g style="opacity:0"><circle class="hwf-glow" r="6"/><circle class="hwf-dot" r="1.7"/></g>`).join("")}</g>`],
  paths: PATHS,
  readouts: {
    r06: "34 bits → 5 coordonnées",
    r07: "2 × 32 bits · 4 puces chacun",
    r08: "quelques ns → des centaines",
    r09: "ACTIVATE → ≈ 16 ns → READ",
    r10: "16 × 4 octets · ≈ 2,9 ns",
  },
  holds: { r08: 1.6, r09: 1.6, r10: 2.4 },
  anchors: {
    "address-mapping": [outX(8), MAP.y + 2, CT0 + 1.9],
    "memory-controller": [52, 101.5, CT0],
    channel: [-55, 27, PB],
    "data-bus": [laneMod(3, 6), 24, PB],
    "dram-chip": [CHIP_A[2] + CW / 2, CF, CZ + CH - 2],
    "command-scheduler": [ARB.x + 2.6, ARB.y + 4, CT0 + 2.2],
    timings: [TIM.x + 12, TIM.y + 2.8, CT0 + 5.9],
    "command-bus": [-8, 11, PB],
    "memory-phy": [SLICE_X[1] + 5, PHY_Y + 7, DT + 0.7],
    strobe: [laneMod(0, 4) + 0.5, 18, PB],
    burst: [BUF.x + 9, BUF.y + 5, CT0 + 1.1],
    termination: [laneDie(3, 7), PHY_Y + 3.4, DT + 1.4],
    "latency-bandwidth": [PERF.x + 4.4, PERF.y + 9.3, CT0 + 0.4],
  },
  extraLive: `
const MATES = ${JSON.stringify(MATES)}, HITS = ${JSON.stringify(HITS)};
const mates = [...svg.querySelector('[data-part="mates"]').children];
const reqs = HITS.map((n) => svg.querySelector('[data-q="' + n + '"]'));
const cells = [...svg.querySelectorAll('.ch-cell[data-b]')];
const up = axisVector(P, [0, 0, 1]);
const lens = {};
for (const i in MATES) lens[i] = MATES[i].map((p) => { const acc = [0]; for (let n = 1; n < p.length; n++) acc.push(acc[n - 1] + Math.hypot(p[n][0] - p[n - 1][0], p[n][1] - p[n - 1][1])); return acc; });
let time = 0;
// the other subchannel keeps its resting tone: our read uses only one of the two
function phaseShow() {
  time = 0;
  svg.querySelectorAll('.ch-b .hwf-card').forEach((el) => el.removeAttribute('data-on'));
}
function place(el, p, acc, share) {
  if (share <= 0 || share >= 1) { el.style.opacity = "0"; return; }
  const d = share * acc[acc.length - 1];
  let j = 1; while (j < acc.length - 1 && acc[j] < d) j++;
  const t = (d - acc[j - 1]) / ((acc[j] - acc[j - 1]) || 1), a = p[j - 1], b = p[j];
  el.setAttribute("transform", "translate(" + (a[0] + (b[0] - a[0]) * t).toFixed(1) + " " + (a[1] + (b[1] - a[1]) * t).toFixed(1) + ")");
  el.style.opacity = a[2] && b[2] ? Math.min(1, share * 12, (1 - share) * 12).toFixed(2) : "0";
}
function phaseFrame({ index, d, total, dt, calm, after }) {
  time += dt;
  mates.forEach((el, n) => {
    const p = MATES[index] && MATES[index][n];
    if (!p || calm) { el.style.opacity = "0"; return; }
    // r09: READ follows ACTIVATE on the same wires; elsewhere the others travel at the same time
    place(el, p, lens[index][n], d / total - (index === 3 ? 0.45 : 0));
  });
  // r08: the arbiter picks the requests whose row is open, one after the other
  const turn = Math.floor(time / 1.1) % reqs.length, s = calm ? 1 : Math.sin(Math.PI * ((time / 1.1) % 1));
  reqs.forEach((el, n) => {
    const h = index === 2 && n === (calm ? 1 : turn) ? s * 2.2 : 0;
    el.setAttribute("transform", "translate(" + (up[0] * h).toFixed(2) + " " + (up[1] * h).toFixed(2) + ")");
    el.classList.toggle("ch-pick", index === 2 && n === (calm ? 1 : turn));
  });
  // r10: the buffer fills, one column of 4 bytes per transfer
  const beats = index !== 4 ? 0 : calm ? 16 : Math.max(0, Math.min(16, Math.ceil(after / 0.09)));
  cells.forEach((el) => el.classList.toggle("ch-full", +el.dataset.b < beats));
}
`,
  extraCss: `<style>
.hwf-figure{--ch-wire:#86dcf2}
.hwf-figure .ch-zone{fill:var(--anatomy-top)}
.hwf-figure .ch-plate .iso-top{fill:var(--anatomy-shade-2)}
.hwf-figure .ch-req .iso-top,.hwf-figure .ch-cell .iso-top{fill:#575c6a}
.hwf-figure .ch-board .iso-top{fill:var(--anatomy-shade-2)}
.hwf-figure .ch-half{fill:var(--anatomy-shade-3)}
.hwf-figure .ch-chip .iso-shade[data-shade="3"]{fill:#4a4e5a}
.hwf-figure .ch-chip .iso-top{fill:#62677a}
.hwf-figure .ch-sub .iso-top{fill:var(--anatomy-shade-3)}
.hwf-figure .ch-die .iso-top{fill:var(--anatomy-shade-2)}
.hwf-figure .ch-smd .iso-top,.hwf-figure .ch-smd .iso-shade[data-shade="3"]{fill:#7b8194}
.hwf-figure .ch-gold{fill:#b9a878;stroke:none}
.hwf-figure .ch-res .iso-top{fill:#c3c7d2}
.hwf-figure .ch-hit .iso-top{fill:#9aa0b2}
.hwf-figure .ch-part .iso-top{fill:#6d7285}
.hwf-figure .ch-part .iso-shade[data-shade="3"]{fill:#4a4e5a}
.hwf-figure .hwf-card[data-on] .ch-zone,.hwf-figure .hwf-card[data-on] .ch-half{fill:var(--anatomy-lit-shade)}
.hwf-figure .hwf-card[data-on] .ch-chip .iso-shade[data-shade="3"]{fill:var(--anatomy-lit-top)}
.hwf-figure .hwf-card[data-on] .ch-chip .iso-top,.hwf-figure .hwf-card[data-on] .ch-part .iso-top{fill:#4a9ab3}
.hwf-figure .hwf-card[data-on] .ch-part .iso-shade[data-shade="3"]{fill:var(--anatomy-lit-top)}
.hwf-figure .hwf-card[data-on] .ch-plate .iso-top{fill:var(--anatomy-lit-shade)}
.hwf-figure .hwf-card[data-on] .ch-lane .iso-line{stroke:var(--ch-wire);stroke-width:.95px}
.hwf-figure .hwf-card[data-on] .ch-strobe .iso-line{stroke:#ffffff;stroke-width:1.2px}
.hwf-figure .hwf-card[data-on] .ch-res .iso-top{fill:#e4fbff}
.hwf-figure .hwf-card[data-on] .ch-req .iso-top,.hwf-figure .hwf-card[data-on] .ch-cell .iso-top{fill:var(--anatomy-lit-top)}
.hwf-figure .hwf-card[data-on] .ch-hit .iso-top{fill:#4fa3bd}
.hwf-figure .ch-pick .iso-top{fill:#d9f6ff!important}
.hwf-figure .ch-full .iso-top{fill:#bdf0ff!important}
</style>`,
  en: {
    title: "From the controller to the chips",
    readouts: {
      r06: "34 bits → 5 coordinates",
      r07: "2 × 32 bits · 4 chips each",
      r08: "a few ns → hundreds",
      r09: "ACTIVATE → ≈ 16 ns → READ",
      r10: "16 × 4 bytes · ≈ 2.9 ns",
    },
    label:
      "A strip of a PC motherboard. At the back, a DDR5 module standing in its slot with its eight chips: four for each subchannel, the power regulator in the middle. The front wall of the slot is cut away over one half and shows the gold contacts and their springs. In front, the processor with its lid cut away: the edge of its die, enlarged, carries the memory controller with the address mapping, the request queues, the delay counters, the read buffers and the physical interface. Between the two run the traces: eight data wires and one strobe pair per chip, and one command bus per subchannel that passes its four chips. Each step lights the parts at work and runs the signal between them.",
    caption:
      "A desktop PC seen between the processor and the DDR5 module. The module is to scale; the edge of the processor die, in front, is greatly enlarged to show the controller. Everything there comes in pairs, one set per subchannel, except the address mapping. The zigzags in the traces make the wires equally long. The columns of the counters are proportional to the delays.",
  },
});
