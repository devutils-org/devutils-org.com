// Phase « De la lumière au courant » (n05–n09) of the NIC page journey, framed by ../journey.mjs.
// The object: an SFP28 optical module in its cage at the edge of a network card, both opened from
// above, a duplex LC plug in its two receptacles. Behind each receptacle a can cut open: at the
// back the receiver (ball lens, photodiode, TIA), in front the transmitter (VCSEL laser). Then the
// flex tails, the module PCB with its limiting amplifier and laser driver, the 20-contact
// connector, the copper pairs on the card, and the controller with its bare die and SerDes lane.
// Above, the receiver head drawn about two and a half times larger, tied to the real one by two lines.
// The long axis is s (s = -y, left to right). 1 unit ≈ 0.3 mm across the module (13.4 mm wide);
// lengths are shortened and the chips inside the cans enlarged.
import { journey } from "../journey.mjs";

const RX = -10.3, TX = 10.3; // LC pitch 6.25 mm
const AX = 13; // height of the optical axes
const BOARD = { x0: -36, x1: 42, s0: 10, s1: 186 };
const CAGE = { x: 25, s0: 12, s1: 114, h: 27 };
const MOD = { x: 21.5, s0: 0, s1: 96 };
const PCB = { x: 18.5, s0: 61, s1: 103, z0: 8, z1: 9.6 };
const PKG = { x0: -24, x1: 24, s0: 136, s1: 182 };
const DIE = { x0: -18, x1: 18, s0: 141, s1: 177 };
const PK_T = 3.2, DT = 5.4; // top of the substrate, top of the die
const MAG = { x: -30, s: 34, z: 65, R: 22 }; // the enlarged receiver head

const J = await journey({
  page: "nic",
  phase: "optics",
  fit: [
    [TX, 40, AX - 3], [RX, 40, AX + 3], [BOARD.x1, -BOARD.s0, -8], [BOARD.x1, -BOARD.s1, -3], [BOARD.x0, -BOARD.s1, 0],
    [MAG.x, -MAG.s, MAG.z + MAG.R + 2],
  ],
  azimuth: 32,
  elevation: 38,
  width: 760,
  height: 476,
  pad: 14,
});
const { k, P, at, S, L, D, card } = J;
const w = (x, s, z) => [x, -s, z];
const pl = (pts, closed = false) => k.pathOf(pts.map(([x, s, z]) => at(w(x, s, z))), closed);
const dots = (pts, size = 0.5, tone = "mid") => D(pts.map(([x, s, z]) => at(w(x, s, z))), { size, tone });
const box = (x0, x1, s0, s1, z0, z1, tone = "mid", { r = 0.3, bevel = 0.3, crease = "lo", steps = 2 } = {}) =>
  S(k.slabOf({ x: x0, y: -s1, w: x1 - x0, d: s1 - s0, r }, z0, z1 - z0, P, steps, bevel), { tone, crease });
const shade = (n, pts) => `<path class="iso-shade" data-shade="${n}" d="${pl(pts, true)}"/>`;
const range = (n, f) => Array.from({ length: n }, (_, i) => f(i));

// ---------- prisms along the s axis ----------
// ring: [x, z] points, counter-clockwise; from s0 (the end that faces the viewer) to s1
const { sinA } = k.cameraOf(P);
const lite = (svg) => `<g class="op-lite">${svg}</g>`; // ceramic, glass, gold: lighter than the rest
const visible = (nx, nz) => k.depthOf([nx, 0, nz], P) > 1e-6;
function tint(nx, nz) {
  if (nz > 0.72) return "top";
  const v = nz * 0.62 + nx * -sinA * 0.5 + 0.42;
  return [1, 0, 2, 3][Math.max(0, Math.min(3, Math.floor(v * 4)))]; // here shade 0 is lighter than 1, see op-root
}
const paint = (t, d) => (t === "top" ? `<path class="iso-top" d="${d}"/>` : `<path class="iso-shade" data-shade="${t}" d="${d}"/>`);
function hull(points) {
  const pts = [...points].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const lo = [], up = [];
  for (const p of pts) { while (lo.length > 1 && cr(lo.at(-2), lo.at(-1), p) <= 0) lo.pop(); lo.push(p); }
  for (const p of pts.reverse()) { while (up.length > 1 && cr(up.at(-2), up.at(-1), p) <= 0) up.pop(); up.push(p); }
  return [...lo.slice(0, -1), ...up.slice(0, -1)];
}
const disc = (cx, cz, r, n = 36) => range(n, (i) => [cx + r * Math.cos((i / n) * 2 * Math.PI), cz + r * Math.sin((i / n) * 2 * Math.PI)]);
// neighbouring facets of one tone make one shape, so no seam shows between them
function strip(runs, t, a, b, c, d) {
  const last = runs.at(-1);
  if (last && last.t === t && last.a.at(-1) === a) { last.a.push(b); last.b.push(d); }
  else runs.push({ t, a: [a, b], b: [c, d] });
}
const paintRuns = (runs) => runs.map((q) => paint(q.t, k.pathOf([...q.a, ...[...q.b].reverse()], true))).join("");
// convex solid between two rings of the same length (a cylinder, a cone, a chip on a vertical face)
function rod(ringA, s0, s1, tone = "mid", { ringB = ringA, crease = "lo", inner = "" } = {}) {
  const A = ringA.map(([x, z]) => at(w(x, s0, z))), B = ringB.map(([x, z]) => at(w(x, s1, z)));
  const h = k.pathOf(hull([...A, ...B]), true), runs = [];
  ringA.forEach(([ax, az], i) => {
    const j = (i + 1) % ringA.length, [bx, bz] = ringA[j], l = Math.hypot(bx - ax, bz - az) || 1;
    const nx = (bz - az) / l, nz = -(bx - ax) / l;
    if (!visible(nx, nz)) return;
    strip(runs, tint(nx, nz), A[i], A[j], B[i], B[j]);
  });
  const cap = k.pathOf(A, true);
  return `<g class="iso-solid"><path class="iso-fill" d="${h}"/>${paintRuns(runs)}${paint(3, cap)}<path class="iso-line iso-crease" data-tone="${crease}" d="${cap}"/>${inner}<path class="iso-line iso-edge" data-tone="${tone}" d="${h}"/></g>`;
}
const cyl = (x, z, r, s0, s1, tone, o = {}) => rod(disc(x, z, r), s0, s1, tone, { ...o, ringB: disc(x, z, o.r1 ?? r) });
const chipY = (x0, x1, z0, z1, s0, s1, tone, o) => rod([[x0, z0], [x1, z0], [x1, z1], [x0, z1]], s0, s1, tone, o);
const faceRing = (x, z, r, s, n = 28) => pl(disc(x, z, r, n).map(([a, b]) => [a, s, b]), true);
// a seam round the visible side of a cylinder
function seam(x, z, r, s) {
  const { sinE, cosE, cosA } = k.cameraOf(P), a0 = Math.atan2(sinE, cosA * cosE);
  return pl(range(19, (i) => { const a = a0 - Math.PI / 2 + (i / 18) * Math.PI; return [x + r * Math.cos(a), s, z + r * Math.sin(a)]; }));
}
// a tube with its top cut away: { back } is drawn before what it holds, { front } after
const DEG = Math.PI / 180;
function trough(x, z, r, ri, s0, s1, far = false, a0 = 138, a1 = 372) {
  const n = 26, arc = (q) => range(n + 1, (i) => { const a = (a0 + ((a1 - a0) * i) / n) * DEG; return [x + q * Math.cos(a), z + q * Math.sin(a), a]; });
  const O = arc(r), I = arc(ri);
  const quad = (p, q) => pl([[p[0], s0, p[1]], [q[0], s0, q[1]], [q[0], s1, q[1]], [p[0], s1, p[1]]], true);
  const ends = (list) => [s0, s1].map((e) => list.map((p) => at(w(p[0], e, p[1])))), [I0, I1] = ends(I), [O0, O1] = ends(O);
  const inside = [], outside = [];
  for (let i = 0; i < n; i++) {
    const a = (O[i][2] + O[i + 1][2]) / 2, c = Math.cos(a), t = Math.sin(a);
    if (visible(-c, -t)) strip(inside, t < -0.55 ? 2 : t < 0 ? 0 : 1, I0[i], I0[i + 1], I1[i], I1[i + 1]);
    if (visible(c, t)) strip(outside, tint(c, t), O0[i], O0[i + 1], O1[i], O1[i + 1]);
  }
  let back = paintRuns(inside), front = paintRuns(outside);
  back += paint("top", quad(I[0], O[0])) + L(pl([[O[0][0], s0, O[0][1]], [O[0][0], s1, O[0][1]]]) + pl([[I[0][0], s0, I[0][1]], [I[0][0], s1, I[0][1]]]) + (far ? pl(I.map((p) => [p[0], s1, p[1]])) : ""), { tone: "mid" });
  const cap = pl([...O, ...[...I].reverse()].map((p) => [p[0], s0, p[1]]), true);
  const low = O.filter((p) => visible(Math.cos(p[2]), Math.sin(p[2])))[0], e = O.at(-1), ei = I.at(-1);
  front += paint("top", quad(ei, e)) + paint(3, cap);
  front += L(cap + pl([[e[0], s0, e[1]], [e[0], s1, e[1]], [ei[0], s1, ei[1]], [ei[0], s0, ei[1]]]) + pl([[low[0], s0, low[1]], [low[0], s1, low[1]]]), { tone: "hi" });
  return { back: `<g class="iso-solid">${back}</g>`, front: `<g class="iso-solid">${front}</g>` };
}
function ball(x, s, z, r) {
  const [cx, cy] = at(w(x, s, z)), R = r * k.cameraOf(P).k, c = (dx, dy, q) => `M${(cx + dx - q).toFixed(1)} ${(cy + dy).toFixed(1)}a${q.toFixed(1)} ${q.toFixed(1)} 0 1 0 ${(2 * q).toFixed(1)} 0a${q.toFixed(1)} ${q.toFixed(1)} 0 1 0 ${(-2 * q).toFixed(1)} 0Z`;
  return `<g class="iso-solid op-lite"><path class="iso-shade" data-shade="3" d="${c(0, 0, R)}"/><path class="iso-top" d="${c(-R * 0.16, -R * 0.2, R * 0.7)}"/><path class="op-shine" d="${c(-R * 0.34, -R * 0.4, R * 0.2)}"/><path class="iso-line iso-edge" data-tone="hi" d="${c(0, 0, R)}"/></g>`;
}
// a light beam between two discs across the axis
const beam = (ids, x, z, sA, rA, sB, rB) => `<path class="op-beam" data-beam="${ids}" d="${k.pathOf(hull([...disc(x, z, rA, 20).map(([a, b]) => at(w(a, sA, b))), ...disc(x, z, rB, 20).map(([a, b]) => at(w(a, sB, b)))]), true)}"/>`;
// a bond wire: an arc that stands off the face it joins
function bond(p, q, off, tone = "hi") {
  return L(pl(range(9, (i) => { const t = i / 8, b = Math.sin(t * Math.PI) * off; return [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t - b, p[2] + (q[2] - p[2]) * t]; })), { tone });
}

// ---------- the network card ----------
function board() {
  const B = BOARD, plan = { x: B.x0, y: -B.s1, w: B.x1 - B.x0, d: B.s1 - B.s0, r: 1 };
  const out = [`<path class="iso-halo" d="${k.haloOf(plan, -3, 3, P)}"/>`, box(B.x0, B.x1, B.s0, B.s1, -3, 0, "mid", { r: 1, bevel: 0.5 })];
  out.push(L(k.sideSeam(plan, -1, P, 2) + k.sideSeam(plan, -2, P, 2), { tone: "faint" }));
  // slow lines along the front edge, each from a via to a via
  const slow = range(5, (i) => [[30 + i * 1.7, 24 + i * 5, 0], [30 + i * 1.7, 150 - i * 3, 0]]);
  out.push(L(slow.map((t) => pl(t)).join(""), { tone: "faint" }), dots(slow.flat(), 0.8, "mid"));
  // stitching vias along the back edge
  out.push(dots(range(28, (i) => [-33.4, 16 + i * 6, 0]), 0.6, "mid"));
  return out.join("");
}
// copper: the receive pair and the transmit pair, from the connector to the controller
const pairRx = (o) => {
  const pts = [[-7 + o, 115.5, 0], [-7 + o, 118.5, 0]];
  for (let i = 0; i < 3; i++) { const s = 119.5 + i * 4.4; pts.push([-4.4 + o, s + 0.2, 0], [-4.4 + o, s + 1.4, 0], [-7 + o, s + 2.4, 0], [-7 + o, s + 3.4, 0]); }
  pts.push([-7 + o, PKG.s0, 0]);
  return pts;
};
const pairTx = (o) => [[9 + o, 115.5, 0], [9 + o, 122, 0], [8 + o, 124, 0], [8 + o, PKG.s0, 0]];
function traces() {
  const out = [];
  const pads = range(10, (i) => -14.4 + i * 3.2);
  out.push(range(10, (i) => box(pads[i] - 0.8, pads[i] + 0.8, 112, 115.5, 0, 0.5, "mid", { r: 0, bevel: 0, crease: "none" })).join(""));
  out.push(L([-13, -15.4, 15.6].map((x) => pl([[x, 115.5, 0], [x, PKG.s0, 0]])).join(""), { tone: "lo" }));
  out.push(`<g class="op-copper" data-copper="tx">${L(pl(pairTx(0)) + pl(pairTx(1.8)), { tone: "mid" })}</g>`);
  out.push(`<g class="op-copper" data-copper="rx">${L(pl(pairRx(0)) + pl(pairRx(1.8)), { tone: "hi" })}</g>`);
  return out.join("");
}
function smd(x, s, along = "s", h = 1.8) {
  const [a, b] = along === "s" ? [1, 1.8] : [1.8, 1], e = 0.6;
  return along === "s"
    ? box(x - a, x + a, s - b, s + b, 0, h, "mid", { r: 0.1, bevel: 0 }) + L(pl([[x - a, s - b + e, h], [x + a, s - b + e, h], [x + a, s - b + e, 0]]) + pl([[x - a, s + b - e, h], [x + a, s + b - e, h], [x + a, s + b - e, 0]]), { tone: "lo" })
    : box(x - a, x + a, s - b, s + b, 0, h, "mid", { r: 0.1, bevel: 0 }) + L(pl([[x - a + e, s + b, h], [x - a + e, s - b, h], [x - a + e, s - b, 0]]) + pl([[x + a - e, s + b, h], [x + a - e, s - b, h], [x + a - e, s - b, 0]]), { tone: "lo" });
}

// ---------- the controller, its die bare ----------
const EQ = { x0: -15.5, x1: 1, s0: 143, s1: 150.6 };
const CDR = { x0: -15.5, x1: 1, s0: 151.6, s1: 159.2 };
const DES = { x0: -15.5, x1: 1, s0: 160.2, s1: 163.4 };
const BUS = range(12, (i) => -14.4 + i * 1.32);
function controller() {
  const p = PKG, d = DIE, out = [];
  // solder balls under the edge, substrate, stiffener ring
  out.push(box(p.x0 + 1, p.x1 - 1, p.s0 + 1, p.s1 - 1, 0, 1, "lo", { r: 0, bevel: 0, crease: "none" }));
  out.push(dots([...range(21, (i) => [p.x0 + 2 + i * 2.2, p.s0 + 1, 0.5]), ...range(20, (i) => [p.x1 - 1, p.s0 + 2 + i * 2.2, 0.5])], 0.9, "hi"));
  out.push(box(p.x0, p.x1, p.s0, p.s1, 1, PK_T, "mid", { r: 0.6 }));
  const ring = [[p.x0 + 0.8, p.x1 - 0.8, p.s1 - 3.6, p.s1 - 0.8], [p.x0 + 0.8, p.x0 + 3.6, p.s0 + 3.6, p.s1 - 3.6]];
  const near = [[p.x1 - 3.6, p.x1 - 0.8, p.s0 + 3.6, p.s1 - 3.6], [p.x0 + 0.8, p.x1 - 0.8, p.s0 + 0.8, p.s0 + 3.6]];
  const bar = ([x0, x1, s0, s1]) => box(x0, x1, s0, s1, PK_T, PK_T + 1, "mid", { r: 0, bevel: 0 });
  out.push(ring.map(bar).join(""));
  out.push(box(d.x0 - 0.7, d.x1 + 0.7, d.s0 - 0.7, d.s1 + 0.7, PK_T, PK_T + 0.4, "lo", { r: 0.6, bevel: 0, crease: "none" }));
  out.push(box(d.x0, d.x1, d.s0, d.s1, PK_T + 0.4, DT, "hi", { r: 0.2 }));
  // the logic that follows: rows of cells and two memory blocks
  const rows = range(6, (i) => 168.4 + i * 1.3);
  out.push(L(rows.map((s) => pl([[-16.6, s, DT], [2, s, DT]])).join("") + pl([[-16.6, rows[0], DT], [2, rows[0], DT], [2, rows[5], DT], [-16.6, rows[5], DT]], true), { tone: "lo" }));
  for (const s of [170.4, 165]) out.push(box(4, 16.4, s, s + 4.6, DT, DT + 0.5, "mid", { r: 0, bevel: 0 }) + L(range(5, (i) => pl([[6 + i * 2.1, s, DT + 0.5], [6 + i * 2.1, s + 4.6, DT + 0.5]])).join(""), { tone: "lo" }));
  // the SerDes macro: a common floor for the receive lane (back) and the transmit lane (front)
  const z = DT + 0.5, zt = z + 0.9;
  const lane = [box(-16.8, 16.8, 141.9, 164.4, DT, z, "mid", { r: 0, bevel: 0 })];
  // transmit lane: serializer, driver, its termination
  lane.push(box(3, 15.6, 157.6, 163.4, z, zt, "mid", { r: 0, bevel: 0 }) + L(range(6, (i) => pl([[4.8 + i * 1.8, 157.6, zt], [4.8 + i * 1.8, 163.4, zt]])).join(""), { tone: "lo" }));
  lane.push(box(3, 15.6, 149.4, 156.2, z, zt, "mid", { r: 0, bevel: 0 }) + spiral(9.3, 152.8, zt, 2.6, "mid"));
  lane.push(box(3, 15.6, 143, 148, z, zt, "mid", { r: 0, bevel: 0 }) + L(range(4, (i) => pl([[5 + i * 2.9, 143.8, zt], [6.8 + i * 2.9, 143.8, zt], [6.8 + i * 2.9, 147.2, zt], [5 + i * 2.9, 147.2, zt]], true)).join(""), { tone: "lo" }));
  // deserializer, and its bus of parallel wires into the logic
  lane.push(box(DES.x0, DES.x1, DES.s0, DES.s1, z, zt, "hi", { r: 0, bevel: 0 }) + L(BUS.slice(1).map((x) => pl([[x - 0.66, DES.s0, zt], [x - 0.66, DES.s1, zt]])).join(""), { tone: "lo" }));
  out.push(card("serdes", lane.join("")));
  // clock recovery: the oscillator's spiral inductor, its varactors, the phase detector
  out.push(card("clock-recovery", box(CDR.x0, CDR.x1, CDR.s0, CDR.s1, z, zt + 0.5, "hi", { r: 0, bevel: 0 }) + spiral(-4, 155.4, zt + 0.5, 3.1, "hi") +
    range(3, (i) => box(-14.4, -9, 152.7 + i * 2.1, 154 + i * 2.1, zt + 0.5, zt + 0.9, "mid", { r: 0, bevel: 0, crease: "none" })).join("")));
  // equaliser: two peaking coils (the analog stage), then the row of taps that subtract echoes
  out.push(card("equalizer", box(EQ.x0, EQ.x1, EQ.s0, EQ.s1, z, zt + 0.5, "hi", { r: 0, bevel: 0 }) + spiral(-12.4, 146.8, zt + 0.5, 2.2, "hi") + spiral(-7.2, 146.8, zt + 0.5, 2.2, "hi") +
    range(4, (i) => box(-3.8 + i * 1.15, -3.1 + i * 1.15, 144, 149.6 - i * 1.2, zt + 0.5, zt + 1.3, "mid", { r: 0, bevel: 0, crease: "none" })).join("")));
  out.push(`<g class="op-bus">${BUS.map((x, i) => `<path class="iso-line" data-wire="${i}" data-tone="mid" d="${pl([[x, 164.4, DT], [x, 168.4, DT]])}"/>`).join("")}</g>`);
  out.push(near.map(bar).join(""));
  // capacitors on the substrate, between the die and the ring
  return out.join("");
}
// an octagonal two-turn inductor drawn on a top face
function spiral(x, s, z, r, tone) {
  const pts = range(17, (i) => { const a = (22.5 + i * 45) * DEG, q = r * (1 - 0.028 * i); return [x + q * Math.cos(a), s + q * Math.sin(a), z]; });
  return L(pl(pts), { tone });
}

// ---------- cage, bracket, connector ----------
function cageBack() {
  const c = CAGE, out = [];
  out.push(box(-c.x, c.x, c.s0, c.s1, 0, 0.8, "mid", { r: 0, bevel: 0 }));
  out.push(box(-c.x - 1, -c.x, c.s0, c.s1, 0, c.h, "mid", { r: 0, bevel: 0, crease: "mid" }));
  // the rows of vent holes, seen on the inner face of the back wall
  const hole = (s, z) => pl(disc(0, 0, 1.5, 14).map(([a, b]) => [-c.x, s + a, z + b]), true);
  const hs = range(13, (i) => 22 + i * 7).flatMap((s) => [hole(s, 23), hole(s + 3.5, 18.6)]);
  out.push(`<path class="op-hole" d="${hs.join("")}"/>` + L(hs.join(""), { tone: "lo" }));
  return card("sfp-cage", out.join(""));
}
function cageFront() {
  const c = CAGE, out = [box(c.x, c.x + 1, c.s0, c.s1, 0, 7, "hi", { r: 0, bevel: 0, crease: "mid" })];
  // press-fit pins into the card, and the slots of the cut wall
  out.push(range(5, (i) => box(c.x + 1, c.x + 2, 22 + i * 21, 24 + i * 21, 0, 2.4, "mid", { r: 0, bevel: 0 })).join(""));
  out.push(L(range(4, (i) => { const s = 31 + i * 21; return pl([[c.x + 1, s, 2.4], [c.x + 1, s + 5, 2.4], [c.x + 1, s + 5, 4.6], [c.x + 1, s, 4.6]], true); }).join(""), { tone: "lo" }));
  return card("sfp-cage", out.join(""));
}
function bracketBack() {
  // steel bracket of the card: the strip under the port and its back part
  return box(-48, 50, 8, 10, -9, 0.6, "mid", { r: 0, bevel: 0 }) + box(-48, -CAGE.x - 1.6, 8, 10, 0.6, 32, "mid", { r: 0, bevel: 0 }) +
    L([0, 1, 2].map((i) => pl([[-44, 8, 6 + i * 7], [-32, 8, 6 + i * 7], [-32, 8, 9.6 + i * 7], [-44, 8, 9.6 + i * 7]], true)).join(""), { tone: "lo" }) +
    // spring fingers of the cage around the module
    card("sfp-cage", range(5, (i) => chipY(-CAGE.x - 1.4, -CAGE.x + 0.6, 3 + i * 4.6, 6.4 + i * 4.6, 6.6, 12, "mid")).join(""));
}
const bracketFront = () => box(CAGE.x + 1.6, 50, 8, 10, 0.6, 9, "mid", { r: 0, bevel: 0 }) + L(faceRing(44, 4, 2, 8, 20), { tone: "lo" }) + dots([[44, 8, 4]], 0.7);
function connector() {
  // base, back block, contact comb
  return box(-19, 19, 97, 112, 0.8, PCB.z0, "mid", { r: 0.4 }) + box(-19, 19, 103.4, 112, PCB.z0, 13, "mid", { r: 0.4 });
}
const connectorTop = () => box(-19, 19, 99, 112, PCB.z1, 13, "mid", { r: 0.4 }) + L(range(10, (i) => { const x = -14.4 + i * 3.2; return pl([[x - 0.7, 100, 13], [x + 0.7, 100, 13], [x + 0.7, 110, 13], [x - 0.7, 110, 13]], true); }).join(""), { tone: "lo" });

// ---------- the module ----------
function shellBack() {
  const m = MOD;
  const out = [box(-m.x, m.x, m.s0, m.s1, 1.4, 3, "mid", { r: 0.4 })];
  out.push(box(-m.x, -m.x + 1.8, m.s0, m.s1, 3, 22, "hi", { r: 0, bevel: 0, crease: "mid" }));
  // ribs of the die-cast wall
  out.push(L(range(6, (i) => pl([[-m.x + 1.8, 62 + i * 6, 11], [-m.x + 1.8, 62 + i * 6, 22]])).join(""), { tone: "lo" }));
  // the cradle that holds the two cans
  out.push(box(-19.7, 19.7, 25, 28, 3, 9, "mid", { r: 0, bevel: 0 }));
  return card("transceiver", out.join(""));
}
const shellFront = () => card("transceiver", box(MOD.x - 1.8, MOD.x, MOD.s0, MOD.s1, 3, 8, "hi", { r: 0, bevel: 0, crease: "mid" }));
// the wall between the two receptacles
const midWall = () => card("transceiver", box(-1, 1, MOD.s0, 24, 3, 18, "mid", { r: 0, bevel: 0 }));
function bail() {
  const arm = (x) => box(x - 0.9, x + 0.9, -9, 5, 1.6, 3.4, "hi", { r: 0.4, bevel: 0 });
  return card("transceiver", arm(-19.6) + arm(19.6) + box(-20.5, 20.5, -11, -8.4, 1.6, 3.4, "hi", { r: 0.8, bevel: 0 }));
}
function fibre(x) {
  const out = [];
  out.push(lite(cyl(x, AX, 2.6, 24, 35, "hi"))); // ceramic ferrule in the sleeve
  // latch arm base, plug body, latch, boot, cable
  out.push(cyl(x, AX, 4.2, 18, 24, "mid"));
  out.push(box(x - 7, x + 7, -8, 18, AX - 7, AX + 6.4, "hi", { r: 0.8, bevel: 0.6, crease: "mid" }));
  out.push(box(x - 2.3, x + 2.3, 0, 15, AX + 6.4, AX + 7.9, "hi", { r: 0.3, bevel: 0 }));
  out.push(box(x - 3.2, x + 3.2, -6, 0, AX + 6.4, AX + 9.4, "hi", { r: 0.4, bevel: 0.3 }));
  out.push(L(pl([[x + 7, 5, AX - 7], [x + 7, 5, AX + 6.4], [x - 7, 5, AX + 6.4]]), { tone: "lo" }));
  out.push(cyl(x, AX, 2.7, -26, -8, "mid", { r1: 4.8 }));
  out.push(L(range(5, (i) => seam(x, AX, 2.7 + (2.1 * (i * 3 + 2)) / 18, -24 + i * 3)).join(""), { tone: "lo" }));
  out.push(cyl(x, AX, 2.1, -40, -26, "hi"));
  out.push(`<path class="op-core" d="${faceRing(x, AX, 0.8, -40, 16)}"/>`);
  return card("fiber", out.join(""));
}
// one can cut open: s 24–36 sleeve, 36–56 body, 56–59 header with its pins
function can(x, kind) {
  const HS = 55.4, out = [];
  const body = trough(x, AX, 9, 7.6, 38, HS, true), lip = trough(x, AX, 9, 4.4, 36, 38), sleeve = trough(x, AX, 4.9, 3.1, 27, 36);
  const T = (svg) => card("transceiver", svg);
  out.push(T(cyl(x, AX, 9.2, HS, 58, "hi")));
  // the head, on the face of the header
  if (kind === "rx") {
    out.push(card("amplifier", chipY(x - 4.4, x + 4.4, AX - 6.6, AX - 2.6, 54.6, HS, "hi")));
    out.push(card("photodiode", chipY(x - 2, x + 2, AX - 2, AX + 2, 54.4, HS, "hi") + `<path class="op-spot" d="${faceRing(x, AX, 1, 54.4, 16)}"/>`));
  } else {
    out.push(card("laser", chipY(x - 4.6, x + 4.6, AX - 5, AX + 5, 54.2, HS, "mid") + chipY(x - 2.7, x + 2.7, AX - 2.7, AX + 2.7, 52.8, 54.2, "hi") + L(faceRing(x, AX, 1.7, 52.8, 20), { tone: "hi" }) + `<path class="op-spot" d="${faceRing(x, AX, 0.9, 52.8, 16)}"/>` + bond([x + 2.2, 52.8, AX + 2.2], [x + 3.9, 54.2, AX + 4.2], 1.4)));
  }
  out.push(T(body.back));
  out.push(beam(kind, x, AX, 47.5, 3, kind === "rx" ? 54.4 : 52.8, 0.7), T(lip.back), card(kind === "rx" ? "photodiode" : "laser", ball(x, 44, AX, 4)), T(body.front));
  out.push(beam(kind, x, AX, 35, 0.9, 40.6, 2.6), T(sleeve.back));
  return { behind: out.join(""), over: T(sleeve.front) + T(lip.front) };
}
function modulePcb() {
  const p = PCB, zt = p.z1, out = [];
  out.push(box(-p.x, p.x, p.s0, p.s1, p.z0, zt, "hi", { r: 0.4, crease: "mid" }));
  // gold fingers, their ends under the connector
  out.push(range(10, (i) => { const x = -14.4 + i * 3.2; return lite(box(x - 1, x + 1, 93, 99, zt, zt + 0.2, "hi", { r: 0, bevel: 0, crease: "none" })); }).join(""));
  // pads and pairs: head → amplifier → fingers, fingers → driver → laser
  const tr = [
    [[-11.3, 66, zt], [-11.3, 72, zt]], [[-9.3, 66, zt], [-9.3, 72, zt]], [[-11.2, 82, zt], [-11.2, 93, zt]], [[-8, 82, zt], [-8, 93, zt]],
    [[9.3, 66, zt], [9.3, 71, zt]], [[11.3, 66, zt], [11.3, 71, zt]], [[8, 79, zt], [8, 93, zt]], [[11.2, 79, zt], [11.2, 93, zt]],
  ];
  out.push(L(tr.map((t) => pl(t)).join(""), { tone: "mid" }));
  return card("transceiver", out.join(""));
}
// a small flat package with its row of leads
function qfn(x0, x1, s0, s1, z, h, n) {
  const sp = (a, b, i) => a + ((i + 0.5) * (b - a)) / n;
  return box(x0 - 0.7, x1 + 0.7, s0 - 0.7, s1 + 0.7, z, z + 0.3, "mid", { r: 0, bevel: 0, crease: "none" }) +
    dots([...range(n, (i) => [sp(x0, x1, i), s0 - 0.4, z + 0.3]), ...range(n, (i) => [x1 + 0.4, sp(s0, s1, i), z + 0.3])], 0.7, "hi") +
    box(x0, x1, s0, s1, z + 0.3, z + h, "hi", { r: 0.3, bevel: 0.4 }) + L(k.ring(x0 + 1.6, -(s0 + 1.6), 0.6, z + h, P, 12), { tone: "mid" });
}
function pcbParts() {
  const z = PCB.z1, out = [], T = (s) => card("transceiver", s);
  const bit = (x, s, a = 0.8, b = 1.4) => box(x - a, x + a, s - b, s + b, z, z + 1.3, "mid", { r: 0.1, bevel: 0 });
  out.push(T(bit(-16.2, 90) + bit(-16.2, 85) + bit(-3.4, 88) + bit(-3.4, 84) + qfn(0, 5.6, 82.4, 88, z, 1.6, 4) + bit(14.8, 90)));
  out.push(card("amplifier", qfn(-15, -5, 72, 82, z, 2.4, 6)));
  out.push(T(bit(-1.6, 78) + bit(-1.6, 73.4) + qfn(5.4, 14.4, 71, 79, z, 2, 5) + bit(16.8, 74) + bit(16.8, 69)));
  // flex tails from the pins of each can down to the board
  for (const x of [RX, TX]) {
    const q = [[x - 5, 58.2, AX], [x + 5, 58.2, AX], [x + 5, 61.4, z + 0.2], [x + 5, 66, z + 0.2], [x - 5, 66, z + 0.2], [x - 5, 61.4, z + 0.2]];
    const lines = range(5, (i) => pl([[x - 4 + i * 2, 58.2, AX], [x - 4 + i * 2, 61.4, z + 0.2], [x - 4 + i * 2, 66, z + 0.2]]));
    out.push(T(`<g class="iso-solid"><path class="iso-top" d="${pl(q, true)}"/>${L(lines.join(""), { tone: "mid" })}<path class="iso-line iso-edge" data-tone="hi" d="${pl(q, true)}"/></g>`));
  }
  return out.join("");
}

// ---------- the receiver head, about two and a half times larger ----------
const M = MAG, FS = M.s; // face of the header
const PINS = [[-13, 9], [13, 9], [-15.4, -5.4], [15.4, -5.4], [0, 16]];
// the two lines that tie it to the real can
function tie() {
  const { x, z, R } = M;
  const A = disc(RX, AX, 9.2, 60).map(([a, b]) => at(w(a, 55.4, b))), B = disc(x, z, R, 60).map(([a, b]) => at(w(a, FS + 2, b)));
  const H = hull([...A, ...B]), ofA = new Set(A), links = [];
  H.forEach((p, i) => { const q = H[(i + 1) % H.length]; if (ofA.has(p) !== ofA.has(q)) links.push([p, q]); });
  return `<path class="op-link" d="${k.pathOf(H, true)}"/>` + L(links.map((l) => k.pathOf(l)).join(""), { tone: "lo" });
}
function magnifier() {
  const { x, z, R } = M, out = [], T = (s) => card("transceiver", s);
  // pins behind, then the header with its rim
  out.push(T(PINS.map(([a, b]) => cyl(x + a, z + b, 1, FS + 5, FS + 17, "mid")).join("")));
  out.push(T(rod(disc(x, z, R, 80), FS + 2, FS + 5, "hi", { crease: "mid" }) + rod(disc(x, z, R - 2.4, 80), FS, FS + 2, "hi", { crease: "mid" })));
  // each pin comes through a glass bead
  out.push(T(PINS.map(([a, b]) => `<path class="op-hole" d="${faceRing(x + a, z + b, 2.3, FS)}"/>` + L(faceRing(x + a, z + b, 2.3, FS), { tone: "mid" }) + cyl(x + a, z + b, 1.1, FS - 2.4, FS, "hi")).join("")));
  // two decoupling capacitors
  out.push(T([-9.4, 9.4].map((a) => chipY(x + a - 1.7, x + a + 1.7, z - 3, z + 3, FS - 2, FS, "mid") + L([-1.6, 1.6].map((b) => pl([[x + a - 1.7, FS - 2, z + b], [x + a + 1.7, FS - 2, z + b]])).join(""), { tone: "lo" })).join("")));
  // transimpedance amplifier: pads and its own circuit blocks
  const F = FS - 1.4, ty = z - 10.8;
  out.push(card("amplifier", chipY(x - 8, x + 8, ty - 4.4, ty + 4.4, F, FS, "hi", { crease: "mid" }) +
    L(pl([[x - 2.8, F, ty - 2], [x + 2.8, F, ty - 2], [x + 2.8, F, ty + 1.8], [x - 2.8, F, ty + 1.8]], true) + pl([[x - 6.4, F, ty - 2], [x - 4.4, F, ty - 2], [x - 4.4, F, ty + 1.8], [x - 6.4, F, ty + 1.8]], true) + pl([[x + 4.4, F, ty - 2], [x + 6.4, F, ty - 2], [x + 6.4, F, ty + 1.8], [x + 4.4, F, ty + 1.8]], true), { tone: "mid" }) +
    dots([...range(6, (i) => [x - 6.75 + i * 2.7, F, ty + 3.2]), ...range(6, (i) => [x - 6.75 + i * 2.7, F, ty - 3.4])], 0.9, "hi")));
  // photodiode: a chip, its ring contact and the sensitive spot
  const G = FS - 1.8;
  out.push(card("photodiode", chipY(x - 5, x + 5, z - 5, z + 5, G, FS, "hi", { crease: "hi" }) + L(faceRing(x, z, 3.4, G), { tone: "hi" }) + `<path class="op-spot" d="${faceRing(x, z, 2.2, G)}"/>` + dots([[x - 3.6, G, z - 3.8], [x + 3.6, G, z - 3.8]], 0.9, "hi")));
  out.push(card("photodiode amplifier", bond([x - 3.6, G, z - 3.8], [x - 1.35, F, ty + 3.2], 2.4) + bond([x + 3.6, G, z - 3.8], [x + 1.35, F, ty + 3.2], 2.4)));
  out.push(card("amplifier", bond([x - 6.75, F, ty + 3.2], [x - 15.4, FS - 2.4, z - 5.4], 2.6) + bond([x + 6.75, F, ty + 3.2], [x + 15.4, FS - 2.4, z - 5.4], 2.6)));
  // light: the end of the fibre, the ball lens, the cone that lands on the spot
  out.push(beam("rx", x, z, FS - 22, 7, G, 1.8));
  out.push(card("photodiode", ball(x, FS - 25, z, 9)));
  out.push(beam("rx", x, z, FS - 44, 1.6, FS - 32, 6));
  out.push(card("fiber", lite(cyl(x, z, 5.4, FS - 60, FS - 44, "hi", { crease: "mid" })) + L(faceRing(x, z, 2.2, FS - 60), { tone: "mid" }) + `<path class="op-core" d="${faceRing(x, z, 1.2, FS - 60, 16)}"/>`));
  out.push(`<g data-part="carriers"></g>`);
  return out.join("");
}

// ---------- assemble ----------
const rx = can(RX, "rx"), tx = can(TX, "tx");
const body = [
  `<g class="op-root">`,
  board(), traces(), controller(),
  smd(29, 136, "x"), smd(29, 142, "x"), qfn(29.5, 37.5, 92, 100, 0, 1.8, 5), smd(33.5, 106, "x"), smd(33.5, 86, "x"), box(30, 38, 72, 77.5, 0, 2, "hi", { r: 1.4, bevel: 0.4 }) + L(k.planOutline({ x: 31, y: -76.5, w: 6, d: 3.5, r: 0.9 }, 2, P, 3), { tone: "lo" }), smd(36.6, 156), smd(36.6, 164), smd(31, 170, "x"), smd(31, 176, "x"), smd(-29, 140, "x"), smd(-29, 150, "x"), smd(-29, 160, "x"),
  cageBack(), bracketBack(), connector(), shellBack(), bail(),
  modulePcb(), card("sfp-cage", connectorTop()), pcbParts(),
  tie(), rx.behind, fibre(RX), rx.over, midWall(), tx.behind, fibre(TX), tx.over,
  shellFront(), cageFront(), smd(36, 128), smd(36, 118), smd(36, 60), smd(36, 52), bracketFront(), magnifier(),
  `</g>`,
];

const pdM = w(M.x, FS - 1.8, M.z), tiaM = w(M.x, FS - 1.4, M.z - 10.8);
const zc = DT + 1.9;
const RXC = -6.1;
const PATHS = {
  n05: [w(RX, -40, AX), w(RX, -8, AX + 3), w(RX, 24, AX), w(RX, 35, AX), w(RX, 44, AX), w(RX, 54.4, AX)],
  n06: [w(M.x, FS - 60, M.z), w(M.x, FS - 44, M.z), w(M.x, FS - 25, M.z), pdM, w(M.x + 3.6, FS - 1.8, M.z - 3.8), w(M.x + 1.5, FS - 1.4, M.z - 7.6)],
  n07: [pdM, w(M.x + 3.6, FS - 1.8, M.z - 3.8), w(M.x + 1.5, FS - 1.4, M.z - 7.6), tiaM, w(M.x + 6.75, FS - 1.4, M.z - 7.6), [...w(M.x + 15.4, FS - 2.4, M.z - 5.4), "hide"], [...w(RX, 58.2, AX), "hide"], w(RX, 61.4, PCB.z1), w(RX, 72, PCB.z1), w(RX, 77, PCB.z1 + 2.4)],
  n08: [w(RX, 77, PCB.z1 + 2.4), w(-9.6, 82, PCB.z1), w(-9.6, 98, PCB.z1), w(-8, 100, 13), w(RXC, 112, 13), w(RXC, 115.5, 0), ...pairRx(0.9).slice(1).map((p) => w(...p)), w(RXC, 137, PK_T + 1), w(RXC, 141, DT), w(-7.2, 146.8, zc), w(-2.2, 146.8, zc)],
  n09: [w(-2.2, 146.8, zc), w(-4, 152.3, zc), w(-7.1, 155.4, zc), w(-4, 158.5, zc), w(-0.9, 155.4, zc), w(-4, 158.5, zc), w(-7.1, 161.8, zc - 0.5), w(-7.1, 164.4, DT), w(-7.1, 171, DT)],
};

J.write({
  file: "optics",
  fig: "Fig 2",
  title: "De la lumière au courant",
  label:
    "Un module optique SFP28 dans sa cage, au bord d'une carte réseau, tous deux ouverts par le dessus. À gauche, deux fibres entrent par une double fiche LC. Derrière chaque prise, un petit boîtier rond découpé : au fond le récepteur, avec sa lentille, sa photodiode et son amplificateur ; devant l'émetteur, avec son laser. Des nappes souples les relient au circuit imprimé du module, qui porte un second amplificateur et le pilote du laser, puis ses contacts dorés entrent dans le connecteur. Des pistes de cuivre rejoignent le contrôleur, dont la puce nue montre l'égaliseur, la récupération d'horloge et le désérialiseur. Au-dessus, la tête du récepteur est dessinée en plus grand. Chaque étape allume les pièces qui travaillent et fait courir le signal.",
  caption:
    "Un module SFP28 ouvert dans sa cage. La lumière arrive par la fibre du fond, traverse une lentille et frappe la photodiode ; l'amplificateur collé à elle en fait une tension, qui passe par le circuit du module, le connecteur et une paire de pistes jusqu'à la puce. Au-dessus, la tête du récepteur est agrandie environ deux fois et demie. Les longueurs sont raccourcies et les puces grossies : la zone sensible de la photodiode ne mesure que 30 micromètres environ.",
  body,
  paths: PATHS,
  readouts: {
    n05: "1 bit = 39 ps ≈ 8 mm de fibre",
    n06: "≈ 0,1 à 1 mW → < 1 mA",
    n07: "≈ 50–500 µA → centaines de mV",
    n08: "quelques cm de cuivre · 25,78 Gbit/s",
    n09: "1 décision toutes les 39 ps",
  },
  holds: { n05: 1.2, n09: 1.6 },
  anchors: {
    fiber: w(RX, -33, AX + 2.1),
    transceiver: w(-MOD.x + 0.9, 84, 22),
    laser: w(TX, 52.8, AX),
    photodiode: pdM,
    amplifier: w(RX, 77, PCB.z1 + 2.4),
    "sfp-cage": w(-CAGE.x - 0.5, 74, CAGE.h - 1.8),
    equalizer: w(-14.8, 145, zc),
    "clock-recovery": w(-14.8, 158, zc),
    serdes: w(14.8, 162.6, DT + 1.4),
  },
  extraCss: `<style>
.hwf-figure .op-beam{fill:var(--anatomy-lit);opacity:.2;transition:opacity .45s var(--anatomy-ease)}
.hwf-figure .op-beam[data-lit]{opacity:.62}
.hwf-figure .op-root{--anatomy-shade-0:color-mix(in srgb,var(--anatomy-shade-1) 35%,var(--anatomy-shade-2))}
.hwf-figure .op-hole{fill:var(--anatomy-paper)}
.hwf-figure .op-link{fill:var(--anatomy-lit);opacity:.05}
.hwf-figure .hwf-card:not([data-on]) .op-lite .iso-top{fill:color-mix(in srgb,var(--anatomy-top) 45%,var(--anatomy-mid))}
.hwf-figure .hwf-card:not([data-on]) .op-lite .iso-shade{fill:color-mix(in srgb,var(--anatomy-top) 80%,var(--anatomy-mid))}
.hwf-figure .hwf-card:not([data-on]) .op-lite .iso-shade[data-shade="3"]{fill:color-mix(in srgb,var(--anatomy-top) 65%,var(--anatomy-mid))}
.hwf-figure .op-spot,.hwf-figure .op-core,.hwf-figure .op-shine{fill:var(--anatomy-hi)}
.hwf-figure .op-shine{opacity:.7}
.hwf-figure .hwf-card[data-on] .op-spot,.hwf-figure .hwf-card[data-on] .op-core{fill:var(--anatomy-lit)}
.hwf-figure .op-copper .iso-line,.hwf-figure .op-bus .iso-line{transition:stroke .45s var(--anatomy-ease)}
.hwf-figure .op-copper[data-lit] .iso-line,.hwf-figure .op-bus .iso-line[data-lit]{stroke:var(--anatomy-lit);stroke-width:1.3px}
.hwf-figure .op-carrier{fill:var(--anatomy-lit)}
</style>`,
  extraLive: `
const beams = [...svg.querySelectorAll("[data-beam]")];
const copper = svg.querySelector('[data-copper="rx"]');
const wires = [...svg.querySelectorAll(".op-bus [data-wire]")];
const carriers = svg.querySelector('[data-part="carriers"]');
const WAY = ${JSON.stringify([[M.x + 3.6, -(FS - 1.8), M.z - 3.8], [M.x + 2.9, -(FS - 3.6), M.z - 5.2], [M.x + 2.2, -(FS - 3.6), M.z - 6.6], [M.x + 1.5, -(FS - 1.4), M.z - 7.6]].map((p) => at(p)))};
carriers.innerHTML = [0, 1, 2].map(() => '<circle class="op-carrier" r="1.1"/>').join("");
const BITS = [1, 0, 1, 1, 0, 1, 0, 0, 1, 1, 1, 0];
let t = 0;
function phaseShow(index) {
  t = 0;
  beams.forEach((b) => { b.toggleAttribute("data-lit", index === 0 || (index === 1 && b.dataset.beam === "rx")); b.style.opacity = ""; });
  copper.toggleAttribute("data-lit", index === 3);
  wires.forEach((x) => x.toggleAttribute("data-lit", index === 4));
  carriers.style.opacity = index === 1 || index === 2 ? "1" : "0";
}
function phaseFrame({ index, dt, calm, after }) {
  if (!calm) t += dt;
  // the light blinks with the bits, slowly enough to be read
  if (index === 0 && !calm) {
    const p = t * 1.6, i = Math.floor(p), f = p - i, e = f * f * (3 - 2 * f);
    const a = BITS[i % 12], b = BITS[(i + 1) % 12];
    beams.forEach((el) => { el.style.opacity = (0.3 + 0.35 * (a + (b - a) * e)).toFixed(2); });
  }
  // the charges freed in the photodiode run down the bond wire
  if (index === 1 || index === 2) [...carriers.children].forEach((c, i) => {
    const q = calm ? (i + 0.5) / 3 : (t * 0.5 + i / 3) % 1, s = q * 3, j = Math.min(2, Math.floor(s)), f = s - j;
    c.setAttribute("cx", (WAY[j][0] + (WAY[j + 1][0] - WAY[j][0]) * f).toFixed(1));
    c.setAttribute("cy", (WAY[j][1] + (WAY[j + 1][1] - WAY[j][1]) * f).toFixed(1));
  });
  // one serial stream in, twelve parallel wires out, each with its own bit
  if (index === 4) wires.forEach((x, i) => x.toggleAttribute("data-lit", calm || after < 0 || BITS[(i * 5 + Math.floor(t * 1.4)) % 12] === 1));
}
`,
  en: {
    title: "From light to current",
    readouts: {
      n05: "1 bit = 39 ps ≈ 8 mm of fibre",
      n06: "≈ 0.1 to 1 mW → < 1 mA",
      n07: "≈ 50–500 µA → hundreds of mV",
      n08: "a few cm of copper · 25.78 Gbit/s",
      n09: "1 decision every 39 ps",
    },
    label:
      "An SFP28 optical module in its cage at the edge of a network card, both opened from above. On the left, two fibres enter through a duplex LC plug. Behind each receptacle, a small round can cut open: at the back the receiver, with its lens, photodiode and amplifier; in front the transmitter, with its laser. Flexible tails link them to the module's circuit board, which carries a second amplifier and the laser driver, then its gold contacts enter the connector. Copper traces lead to the controller, whose bare die shows the equaliser, the clock recovery and the deserialiser. Above, the receiver head is drawn larger. Each step lights the parts at work and runs the signal between them.",
    caption:
      "An SFP28 module opened in its cage. Light comes in through the back fibre, crosses a lens and hits the photodiode; the amplifier right next to it turns the current into a voltage, which goes through the module's board, the connector and a pair of traces to the chip. Above, the receiver head is enlarged about two and a half times. Lengths are shortened and chips enlarged: the sensitive spot of the photodiode is only about 30 micrometres wide.",
  },
});
