// Phase « Dans le ciel » (g01–g05) of the GPS page journey, drawn with the anatomy skill, framed by ../journey.mjs.
// The scene: a GPS satellite in the foreground, one side opened over its three rubidium clocks, its
// cluster of helical antennas turned to the Earth; the Earth with its coasts and the thin shell of the
// ionosphere; three other satellites; the four paths that end on one phone, in Europe; a control
// station and its dish. The satellites are placed in the plane of the drawing (right, up, toward the viewer).
import { journey } from "../journey.mjs";
import { tools, CSS } from "./parts/kit.js";

const W = 760, H = 560;
const cam = { a: Math.PI / 4, e: Math.PI / 6 };
const right = [Math.sin(cam.a), -Math.cos(cam.a), 0], up = [-Math.cos(cam.a) * Math.sin(cam.e), -Math.sin(cam.a) * Math.sin(cam.e), Math.cos(cam.e)], view = [Math.cos(cam.a) * Math.cos(cam.e), Math.sin(cam.a) * Math.cos(cam.e), Math.sin(cam.e)];
// a point of the drawing (x to the right, y down, d toward the viewer) in world coordinates
const w3 = (x, y, d = 0) => right.map((r, i) => r * (x - W / 2) - up[i] * (y - H / 2) + view[i] * d);
const J = await journey({ page: "gps", phase: "sky", fit: [w3(0, 0), w3(W, 0), w3(0, H), w3(W, H)], azimuth: 45, elevation: 30, width: W, height: H, pad: 0 });
const { k, P, at, L, D, poly, card } = J;
const T = tools(J);
const { range, g, fill, tube, add, mul, sub, dot, cross, unit, VIEW, pt, block, turned, face, faces } = T;
const px = (v) => at(v);

// ---------- the Earth ----------
const E = { x: 566, y: 372, r: 160 };
const C0 = w3(E.x, E.y, 0), RAD = Math.PI / 180;
const LON = 45, LAT = 14, ROLL = 20 * RAD;
// longitude, latitude → offset right, up, toward the viewer, on a unit ball
const geo = ([lon, lat]) => {
  const d = (lon - LON) * RAD, f = lat * RAD, f0 = LAT * RAD;
  const x = Math.cos(f) * Math.sin(d), y = Math.sin(f) * Math.cos(f0) - Math.cos(f) * Math.sin(f0) * Math.cos(d), z = Math.sin(f) * Math.sin(f0) + Math.cos(f) * Math.cos(f0) * Math.cos(d);
  return [x * Math.cos(ROLL) - y * Math.sin(ROLL), x * Math.sin(ROLL) + y * Math.cos(ROLL), z];
};
const onEarth = (ll, h = 1) => { const [x, y, z] = geo(ll); return w3(E.x + x * E.r * h, E.y - y * E.r * h, z * E.r * h); };
const disc = (r, n = 90) => range(n, (i) => { const a = (i / n) * 2 * Math.PI; return [E.x + r * Math.cos(a), E.y + r * Math.sin(a)]; });
const LANDS = [
  [[-6, 36], [-2, 35], [3, 37], [10, 37], [11, 34], [15, 32], [20, 31], [22, 33], [25, 32], [32, 31], [34, 28], [36, 23], [37, 20], [40, 15], [43, 12], [51, 12], [48, 6], [43, 0], [39, -5], [40, -11], [36, -18], [35, -24], [32, -28], [27, -34], [20, -35], [18, -32], [14, -23], [12, -16], [13, -9], [9, -1], [10, 4], [5, 6], [-3, 5], [-8, 4], [-13, 8], [-17, 14], [-17, 21], [-13, 27], [-9, 32]],
  [[-6, 36.5], [-9, 37], [-9, 43], [-2, 43.5], [-1, 46], [-4, 48], [0, 49.5], [4, 52], [8, 54], [8, 57], [10.5, 57.5], [10, 54.5], [14, 54], [20, 54.5], [22, 57.5], [24, 59], [29, 60], [22, 60.5], [21.5, 63], [25, 65.5], [21, 65], [17, 61], [18.5, 60], [16, 57], [13, 55.5], [11, 59], [7, 58], [5, 60], [6, 62.5], [13, 67], [20, 70], [28, 71], [41, 67], [35, 64.5], [40, 64.5], [44, 68], [60, 69], [68, 73], [80, 73], [100, 77], [110, 74], [130, 72], [160, 70], [150, 59], [140, 53], [130, 43], [127, 37], [122, 38], [121, 30], [110, 20], [106, 10], [100, 13], [103, 2], [98, 9], [95, 16], [88, 22], [80, 15], [78, 8], [73, 18], [67, 25], [57, 26], [51, 29], [51, 25], [56, 24], [59, 22], [52, 16], [44, 13], [39, 21], [35, 28], [35, 33], [36, 36.5], [28, 36.5], [26, 40], [29, 41], [35, 42], [41, 41.5], [38, 45], [34, 45], [31, 46.5], [28, 44], [28, 41.3], [24, 40.5], [23, 37], [20, 40], [19, 42], [13, 45.5], [13, 43.5], [18, 40], [16, 38], [12, 42], [9, 44.5], [4, 43.5], [0, 40], [-1, 37]],
  [[-5, 50], [1, 51], [1, 53], [-2, 56], [-2, 57.5], [-5, 58.5], [-6, 56], [-3, 54], [-5, 52]], [[-10, 52], [-6, 52], [-6, 55], [-10, 54]], [[-24, 65.5], [-14, 65.5], [-15, 64], [-22, 63.8]],
  [[-45, 60], [-22, 70], [-20, 80], [-40, 83], [-60, 81], [-55, 70], [-52, 65]], [[44, -25], [47, -25], [50, -15], [44, -17]],
  [[95, 5], [104, -5], [106, -6], [103, 0]], [[8.5, 39], [9.5, 41], [9.3, 42.5], [8.2, 41]], [[80, 9], [82, 7], [80.5, 6]], [[50, 46.5], [54, 45], [53, 41], [54, 37], [50, 37.5], [49, 41], [47, 44]],
];
const land = (pts) => {
  // finer steps, and the far side brought back onto the edge of the disc
  const out = [];
  pts.forEach((a, i) => { const b = pts[(i + 1) % pts.length], n = Math.max(1, Math.ceil(Math.hypot(a[0] - b[0], a[1] - b[1]) / 5)); range(n, (s) => out.push([a[0] + ((b[0] - a[0]) * s) / n, a[1] + ((b[1] - a[1]) * s) / n])); });
  const q = out.map(geo); if (!q.some((v) => v[2] > 0)) return "";
  return poly(q.map(([x, y, z]) => { const s = z < 0 ? 1 / Math.hypot(x, y) : 1; return w3(E.x + x * s * E.r, E.y - y * s * E.r); }), true);
};
const grid = (f, n = 72) => { const runs = []; let run = []; range(n + 1, (i) => { const v = geo(f(i / n)); if (v[2] > 0.01) run.push(w3(E.x + v[0] * E.r, E.y - v[1] * E.r)); else if (run.length) { runs.push(run); run = []; } }); if (run.length) runs.push(run); return runs.filter((r) => r.length > 1).map((r) => poly(r)).join(""); };
const flat = (pts) => poly(pts.map(([x, y]) => w3(x, y)), true);
function earth() {
  const out = [];
  const shell = E.r * 1.115;
  out.push(card("ionosphere", fill("shell", flat(disc(shell))) + L(flat(disc(shell)), { tone: "mid", dashed: true })));
  out.push(`<circle cx="${E.x}" cy="${E.y}" r="${E.r}" class="gp-sea"/>`);
  out.push(`<path class="gp-night" d="${flat(disc(E.r))}"/>`);
  out.push(L([-60, -30, 0, 30, 60].map((lat) => grid((t) => [LON - 180 + t * 360, lat])).join("") + range(12, (i) => grid((t) => [i * 30, -90 + t * 180])).join(""), { tone: "faint" }));
  out.push(`<path class="gp-land" d="${LANDS.map(land).join("")}"/>`);
  // the Caspian is water
  out.push(`<path class="gp-lake" d="${land(LANDS[LANDS.length - 1])}"/>`);
  out.push(L(flat(disc(E.r)), { tone: "hi" }));
  // free electrons in the shell, seen on its rim
  const dots = range(150, (i) => { const a = i * 2.39996, r = E.r * (1.02 + 0.085 * ((i * 0.618) % 1)); return [E.x + r * Math.cos(a), E.y + r * Math.sin(a)]; });
  out.push(card("ionosphere", D(dots, { size: 0.9, tone: "hi" })));
  return out.join("");
}

// ---------- satellites ----------
function frame(x, y, d, s, turn = 0) {
  const o = w3(x, y, d), w = unit(sub(C0, o));
  // the wings: across the direction of the Earth, turned a little for each satellite
  const flatU = unit(cross(w, VIEW)), v0 = unit(cross(w, flatU));
  const u = add(mul(flatU, Math.cos(turn)), mul(v0, Math.sin(turn)));
  let v = unit(cross(w, u)); if (dot(v, VIEW) < 0) v = mul(v, -1);
  return { o, u: mul(u, s), v: mul(v, s), w: mul(w, s) };
}
// a wing: arm, then panels of cells; the panels turn round the wing's axis to face the Sun
function wing(F, side, n, len, wide, gap, tilt) {
  const v = add(mul(F.v, Math.cos(tilt)), mul(F.w, Math.sin(tilt))), w = add(mul(F.w, Math.cos(tilt)), mul(F.v, -Math.sin(tilt)));
  const G = { o: F.o, u: F.u, v, w }, out = [], a0 = 46;
  out.push(tube([pt(G, side * 40, 0, 0), pt(G, side * (a0 + 14), 0, 0)], 3.4 * Math.hypot(...F.u), "metal"));
  for (const c of [-1, 1]) out.push(tube([pt(G, side * a0, 0, 0), pt(G, side * (a0 + 14), 0, c * wide * 0.4)], 1.6 * Math.hypot(...F.u)));
  range(n, (i) => {
    const x0 = a0 + 14 + i * (len + gap), x1 = x0 + len, q = (a, c) => pt(G, side * a, 1.5, c);
    const cells = [];
    for (let j = 1; j < 6; j++) cells.push(poly([q(x0 + (len * j) / 6, -wide / 2), q(x0 + (len * j) / 6, wide / 2)]));
    for (let j = 1; j < 10; j++) cells.push(poly([q(x0, -wide / 2 + (wide * j) / 10), q(x1, -wide / 2 + (wide * j) / 10)]));
    const lo = Math.min(side * x0, side * x1), hi = Math.max(side * x0, side * x1);
    out.push(block(G, [lo, -1.5, -wide / 2], [hi, 1.5, wide / 2], { cls: "solar", tone: "hi", more: { "+v": L(cells.join(""), { tone: "lo" }) } }));
    if (i < n - 1) for (const c of [-0.32, 0.32]) out.push(tube([q(x1, c * wide), q(x1 + gap, c * wide)], 1.4 * Math.hypot(...F.u)));
  });
  return out.join("");
}
// a helical antenna standing on the Earth face
function helix(F, a, b, c, h, r) {
  const n = 5, pts = range(n * 14 + 1, (i) => { const t = (i / 14) * 2 * Math.PI; return pt(F, a + r * Math.cos(t), b + r * Math.sin(t), c + 2 + (h * i) / (n * 14)); });
  return turned(F, a, b, [[c, r + 2.4], [c + 2, r + 2.4]], { cls: "metal", n: 16 }) + tube([pt(F, a, b, c), pt(F, a, b, c + h + 2)], 1.6, "metal") + `<path class="gp-helix" d="${poly(pts)}"/>`;
}
const BIG = frame(214, 236, -120, 1.02);
const B = { u: 42, v: 40, w: 46 };
const CLK = [-27, 0, 27];
function big() {
  const F = BIG, out = [];
  const lower = dot(F.u, VIEW) >= 0 ? -1 : 1;
  out.push(card("satellite", wing(F, lower, 3, 52, 66, 4, -0.42) + wing(F, -lower, 3, 52, 66, 4, -0.42)));
  // the engine and its nozzle, away from the Earth
  out.push(card("satellite", turned(F, 0, 0, [[-B.w - 16, 11], [-B.w - 8, 6], [-B.w, 8]], { cls: "metal", n: 20 })));
  // the box; the open side shows a bay with the clocks
  const v = B.v, q = (a, c, b = v) => pt(F, a, b, c);
  const ribs = L([-1, 1].flatMap((s) => [poly([q(s * B.u, -B.w), q(s * B.u, B.w)])]).join(""), { tone: "mid" });
  out.push(card("satellite", block(F, [-B.u, -B.v, -B.w], [B.u, B.v, B.w], { cls: "foil", tone: "hi", more: { "+v": ribs } })));
  // bay: the opening, its far walls
  const o0 = [-B.u + 5, -B.w + 9], o1 = [B.u - 5, B.w - 9], dep = 26;
  const inn = (a, c) => q(a, c, v - dep);
  const hole = [[o0[0], o0[1]], [o1[0], o0[1]], [o1[0], o1[1]], [o0[0], o1[1]]];
  const wallsOf = hole.map((a, i) => { const b = hole[(i + 1) % 4]; return poly([q(...a), q(...b), inn(...b), inn(...a)], true); });
  const clip = `<clipPath id="gp-bay"><path d="${poly(hole.map((h) => q(...h)), true)}"/></clipPath>`;
  const inside = [fill("deep", poly(hole.map((h) => q(...h)), true)), fill("lite2", wallsOf.join("")), fill("soft", poly(hole.map((h) => inn(...h)), true)), L(poly(hole.map((h) => inn(...h)), true) + hole.map((h) => poly([q(...h), inn(...h)])).join(""), { tone: "mid" })];
  // cables along the bay floor
  inside.push(tube([inn(-30, 30), inn(30, 30)], 1.8), tube([inn(-32, -26), inn(32, -26)], 1.8));
  const clocks = CLK.map((a, i) => {
    const G = { o: pt(F, a, v - dep, 2), u: F.u, v: F.v, w: F.w };
    const top = L(poly([[-7, -18], [7, -18], [7, 18], [-7, 18]].map(([x, c]) => pt(G, x, 15, c)), true), { tone: "mid" }) + D([[-9, -21], [9, -21], [9, 21], [-9, 21]].map(([x, c]) => at(pt(G, x, 15, c))), { size: 0.8, tone: "hi" });
    // physics package: a round can, its lamp window
    const V = { o: G.o, u: F.u, v: F.w, w: F.v };
    return tube([pt(G, 0, 4, 22), pt(G, 0, 4, 30)], 1.8, "gold") + block(G, [-11, 0, -23], [11, 15, 23], { cls: "metal", tone: "hi", more: { "+v": top } }) + turned(V, 0, 8, [[15, 7.4], [21, 7.4]], { cls: "gold", n: 22, tone: "hi" }) + `<path class="gp-lamp${i === 1 ? " gp-lamp-on" : ""}" d="${poly(range(18, (j) => pt(V, 4 * Math.cos((j / 18) * 6.283), 8 + 4 * Math.sin((j / 18) * 6.283), 21.2)), true)}"/>` + block(G, [-6, 15, -17], [6, 18, -8], { cls: "dark", tone: "mid" });
  });
  inside.push(card("atomic-clock relativity", clocks.join("")));
  out.push(clip, card("satellite", `<g clip-path="url(#gp-bay)">${inside.slice(0, 6).join("")}</g>`), inside.slice(6).join(""), L(poly(hole.map((h) => q(...h)), true), { tone: "hi" }));
  // the door, swung open along the edge away from the Earth
  const DF = { o: pt(F, 0, v, -B.w + 9), u: F.u, v: unit(add(mul(F.v, 0.35), mul(F.w, 0.94))).map((x) => x * Math.hypot(...F.v)), w: unit(add(mul(F.v, 0.94), mul(F.w, -0.35))).map((x) => x * Math.hypot(...F.v)) };
  void DF;
  const a = [o0[0], o0[1]], b = [o1[0], o0[1]], open = (p) => add(q(...p), add(mul(F.v, 44), mul(F.w, -34)));
  const door = [q(...a), q(...b), open(b), open(a)];
  const mid = (s, t) => add(mul(add(mul(door[0], 1 - s), mul(door[1], s)), 1 - t), mul(add(mul(door[3], 1 - s), mul(door[2], s)), t));
  out.push(card("satellite", fill("door", poly(door, true)) + L(poly(door, true), { tone: "hi" }) + L(poly([mid(0.06, 0.08), mid(0.94, 0.08), mid(0.94, 0.92), mid(0.06, 0.92)], true) + poly([mid(0.5, 0.08), mid(0.5, 0.92)]) + poly([mid(0.06, 0.5), mid(0.94, 0.5)]), { tone: "mid" }) + D([[0.03, 0.04], [0.97, 0.04], [0.97, 0.96], [0.03, 0.96], [0.5, 0.96]].map((p) => at(mid(...p))), { size: 0.9, tone: "hi" })));
  // the antenna deck: eight helices around four, and two small dishes
  out.push(card("satellite", block(F, [-B.u + 3, -B.v + 3, B.w], [B.u - 3, B.v - 3, B.w + 4], { cls: "metal", tone: "hi" })));
  const hs = [...range(8, (i) => { const t = (i / 8) * 2 * Math.PI + 0.39; return [30 * Math.cos(t), 27 * Math.sin(t)]; }), ...range(4, (i) => { const t = (i / 4) * 2 * Math.PI + 0.78; return [12 * Math.cos(t), 11 * Math.sin(t)]; })];
  hs.sort((p, r) => dot(pt(F, p[0], p[1], 0), VIEW) - dot(pt(F, r[0], r[1], 0), VIEW));
  out.push(card("l1-signal satellite", hs.map(([x, y]) => helix(F, x, y, B.w + 4, 30, 4.2)).join("")));
  return out.join("");
}
// the same satellite, far away
function small(F, ids) {
  const far = dot(F.u, VIEW) >= 0 ? -1 : 1;
  return card(ids, wing(F, far, 2, 60, 66, 5, 0.5) + block(F, [-34, -32, -38], [34, 32, 38], { cls: "foil", tone: "hi", more: { "+v": L(poly([[-22, -26], [22, -26], [22, 26], [-22, 26]].map(([a, c]) => pt(F, a, 32, c)), true), { tone: "mid" }) } }) + wing(F, -far, 2, 60, 66, 5, 0.5) + range(6, (i) => { const t = (i / 6) * 6.283 + 0.3; return turned(F, 20 * Math.cos(t), 18 * Math.sin(t), [[38, 5], [58, 4]], { cls: "metal", n: 10 }); }).join(""));
}
const OTHERS = [{ x: 474, y: 66, d: 60, s: 0.29, turn: 0.35 }, { x: 684, y: 98, d: 300, s: 0.33, turn: -0.5 }, { x: 372, y: 494, d: 260, s: 0.33, turn: 0.2 }].map((o) => ({ ...o, F: frame(o.x, o.y, o.d, o.s, o.turn) }));

// ---------- the phone on the ground, and the four paths ----------
const HERE = onEarth([2.3, 48.8]), here = px(HERE);
function path(from, ids, n, cls = "beam") {
  const [x0, y0] = px(from), [x1, y1] = here, l = Math.hypot(x1 - x0, y1 - y0), u = [(x1 - x0) / l, (y1 - y0) / l], v = [-u[1], u[0]];
  const end = l - 12, arcs = range(n, (i) => { const s = 14 + ((end - 26) * (i + 0.5)) / n, r = 9; return k.pathOf(range(9, (j) => { const a = ((j - 4) / 4) * 0.62; return [x0 + u[0] * (s - r + r * Math.cos(a)) + v[0] * r * Math.sin(a), y0 + u[1] * (s - r + r * Math.cos(a)) + v[1] * r * Math.sin(a)]; })); });
  return card(ids, `<path class="gp-${cls}" d="${k.pathOf([[x0, y0], [x0 + u[0] * end, y0 + u[1] * end]])}"/><path class="gp-front" d="${arcs.join("")}"/>`);
}
const FEED = pt(BIG, 0, 0, B.w + 40);
// where the path of our satellite enters the shell
const CROSS = (() => { const a = px(FEED), R = E.r * 1.115; for (let t = 0; t < 1; t += 0.002) { const x = a[0] + (here[0] - a[0]) * t, y = a[1] + (here[1] - a[1]) * t; if (Math.hypot(x - E.x, y - E.y) < R - 6) return [x, y]; } return here; })();
function phone() {
  const [x, y] = here, s = 1, rect = (a, b, c, d, r) => `M${x + a + r} ${y + b}H${x + c - r}Q${x + c} ${y + b} ${x + c} ${y + b + r}V${y + d - r}Q${x + c} ${y + d} ${x + c - r} ${y + d}H${x + a + r}Q${x + a} ${y + d} ${x + a} ${y + d - r}V${y + b + r}Q${x + a} ${y + b} ${x + a + r} ${y + b}Z`;
  void s;
  return card("received-power", `<circle class="gp-spot" cx="${x}" cy="${y}" r="21"/><g class="gp-metal"><path class="iso-top" d="${rect(-8, -15, 8, 15, 3)}"/></g><path class="gp-deep" d="${rect(-6.4, -13, 6.4, 13, 1.8)}"/>` + L(rect(-8, -15, 8, 15, 3), { tone: "hi" }) + `<path class="iso-line" data-tone="mid" d="M${x - 6} ${y - 4}L${x + 6} ${y - 8}M${x - 3} ${y + 12}L${x + 2} ${y - 12}M${x - 6} ${y + 6}L${x + 6} ${y + 3}"/><circle class="gp-me" cx="${x}" cy="${y}" r="2.4"/>`);
}
// ---------- a control station, much enlarged: a dish on its mount, and a cabinet with a clock ----------
const ST = geo([22, 2]), sx = E.x + ST[0] * E.r, sy = E.y - ST[1] * E.r;
// the back of the dish: the outline of a few nested rings
const bowl = (A) => [[2, 0], [8, 1.6], [13, 4], [17, 6.6]].map(([r, c]) => poly(range(32, (i) => pt(A, r * Math.cos((i / 32) * 6.283), r * Math.sin((i / 32) * 6.283), c)), true)).join("");
function station() {
  const G = { o: w3(sx, sy, ST[2] * E.r), u: [1, 0, 0], v: [0, 1, 0], w: [0, 0, 1] };
  const aim = unit(sub(pt(BIG, 0, 0, 0), G.o)), a1 = unit(cross(aim, [0, 0, 1])), a2 = cross(aim, a1);
  const A = { o: pt(G, 0, 0, 27), u: a1, v: a2, w: unit(add(aim, mul(VIEW, 1.05))) };
  A.u = unit(cross(A.w, [0, 0, 1])); A.v = cross(A.w, A.u);
  const rim = range(40, (i) => pt(A, 19 * Math.cos((i / 40) * 6.283), 19 * Math.sin((i / 40) * 6.283), 8)), ring2 = (r, c) => poly(range(32, (i) => pt(A, r * Math.cos((i / 32) * 6.283), r * Math.sin((i / 32) * 6.283), c)), true);
  const foot = pt(A, 0, 0, 0), horn = pt(A, 0, 0, 24);
  const dish = `<g class="gp-metal"><path class="iso-shade" data-shade="2" d="${bowl(A)}"/><path class="iso-top" d="${poly(rim, true)}"/></g>` + L(ring2(13, 4), { tone: "lo" }) + L(ring2(6, 1), { tone: "lo" }) + L(range(8, (i) => { const c = Math.cos((i / 8) * 6.283), s = Math.sin((i / 8) * 6.283); return poly([pt(A, 3 * c, 3 * s, 0.4), pt(A, 19 * c, 19 * s, 8)]); }).join(""), { tone: "lo" }) + L(poly(rim, true), { tone: "hi" }) + L(range(3, (i) => { const t = (i / 3) * 6.283 + 0.5; return poly([pt(A, 18 * Math.cos(t), 18 * Math.sin(t), 8), horn]); }).join(""), { tone: "hi" }) + `<circle class="gp-pale" cx="${at(horn)[0]}" cy="${at(horn)[1]}" r="2.4"/>`;
  const cab = block(G, [12, -8, 0], [32, 10, 17], { cls: "", tone: "hi", more: { "+u": L(poly([pt(G, 32, -5, 3), pt(G, 32, 7, 3), pt(G, 32, 7, 14), pt(G, 32, -5, 14)], true) + poly([pt(G, 32, 1, 3), pt(G, 32, 1, 14)]), { tone: "mid" }) } });
  return card("control-segment", `<ellipse class="gp-pad" cx="${at(pt(G, 8, 0, 0))[0]}" cy="${at(pt(G, 8, 0, 0))[1]}" rx="33" ry="16"/>` + turned(G, 0, 0, [[0, 8], [3, 8]], { cls: "metal", n: 20, tone: "hi" }) + turned(G, 0, 0, [[3, 3.4], [25, 2.6]], { n: 14, tone: "hi" }) + cab + dish);
}
const uplink = () => { const a = at(w3(sx - 12, sy - 40)), b = at(pt(BIG, 10, 30, B.w)); return card("control-segment", `<path class="gp-up" d="${k.pathOf([a, b])}"/>`); };

// stars, far from everything
const stars = range(70, (i) => [((i * 197.3) % 740) + 10, ((i * 131.7) % 540) + 10, 0.25 + ((i * 7) % 10) / 14]).filter(([x, y]) => Math.hypot(x - E.x, y - E.y) > E.r * 1.2);
const O3 = OTHERS.map((o) => pt(o.F, 0, 0, 58));
J.write({
  file: "sky", fig: "Fig 1", title: "Dans le ciel",
  label: "Un satellite GPS au premier plan : une caisse d'où partent deux longues ailes de panneaux solaires, un côté ouvert sur trois horloges au rubidium, et un bouquet d'antennes en hélice tourné vers la Terre. La Terre, avec l'Afrique, l'Europe et l'Asie, est entourée d'une mince couche en pointillés, l'ionosphère. Trois autres satellites l'entourent. Quatre trajets rejoignent un même téléphone, posé en Europe. En Afrique, une station au sol pointe sa parabole vers le satellite.",
  caption: "Rien n'est à l'échelle : le satellite et le téléphone sont immensément agrandis. À la bonne distance, un satellite GPS serait à plus de trois rayons terrestres au-dessus du sol. Les horloges sont en réalité enfermées et réparties dans la caisse.",
  body: [D(stars, { size: 0.7, tone: "hi" }), earth(), small(OTHERS[0].F, "constellation other-gnss"), station(), uplink(), path(O3[0], "constellation other-gnss", 6), big(), path(FEED, "l1-signal constellation l5-signal received-power", 7),
    card("ionosphere l5-signal", `<ellipse class="gp-hit" cx="${CROSS[0].toFixed(1)}" cy="${CROSS[1].toFixed(1)}" rx="9" ry="15" transform="rotate(20 ${CROSS[0].toFixed(1)} ${CROSS[1].toFixed(1)})"/>` + D(range(16, (i) => [CROSS[0] + 7 * Math.cos(i * 2.4) * ((i % 5) / 5 + 0.2), CROSS[1] + 12 * Math.sin(i * 2.4) * ((i % 5) / 5 + 0.2)]), { size: 0.9, tone: "hi" })),
    path(O3[1], "constellation other-gnss", 6), path(O3[2], "constellation other-gnss", 5), small(OTHERS[1].F, "constellation other-gnss"), small(OTHERS[2].F, "constellation other-gnss"), phone()],
  paths: {
    g01: [pt(BIG, CLK[0], B.v, 0), pt(BIG, CLK[1], B.v, 0), pt(BIG, CLK[2], B.v, 0)],
    g02: [w3(sx - 12, sy - 40), pt(BIG, 10, 30, B.w), pt(BIG, CLK[1], B.v, 10)],
    g03: [pt(BIG, CLK[1], B.v, 10), pt(BIG, 0, 0, B.w + 4), FEED, w3(...CROSS), HERE],
    g04: [O3[0], HERE, [...O3[1], "hide"], HERE, [...O3[2], "hide"], HERE],
    g05: [FEED, w3(...CROSS), HERE],
  },
  readouts: { g01: "1 ns ≈ 30 cm · 1 µs ≈ 300 m", g02: "+ 45,7 − 7,2 = + 38,5 µs par jour", g03: "10,23 MHz × 154 = 1 575,42 MHz", g04: "67 · 72 · 86 ms", g05: "5 m × 1,79 ≈ 9 m · reste ≥ 0,14 fW" },
  holds: { g04: 1.2 },
  anchors: { satellite: pt(BIG, (dot(BIG.u, up) > 0 ? -1 : 1) * 150, 0, 0), "atomic-clock": pt(BIG, CLK[1], B.v - 6, 8), relativity: pt(BIG, CLK[2], B.v - 8, -14), "l1-signal": FEED, constellation: pt(OTHERS[1].F, 0, 0, 0), "other-gnss": pt(OTHERS[2].F, 0, 0, 0), ionosphere: w3(E.x + E.r * 0.77, E.y - E.r * 0.77), "l5-signal": w3(...CROSS), "received-power": HERE, "control-segment": w3(sx, sy - 27) },
  extraCss: CSS + `
.gp-sea{fill:color-mix(in srgb,var(--anatomy-shade-2) 72%,#3f73b8)}
.gp-night{fill:none}
.gp-land{fill:color-mix(in srgb,var(--anatomy-lo) 78%,#6fae8b);stroke:var(--anatomy-mid);stroke-width:.6px}
.gp-lake{fill:color-mix(in srgb,var(--anatomy-shade-2) 72%,#3f73b8);stroke:var(--anatomy-mid);stroke-width:.5px}
.gp-shell{fill:color-mix(in srgb,var(--anatomy-shade-1) 65%,#7f8fe0);opacity:.55}
.gp-foil .iso-top,.gp-foil .iso-shade[data-shade="3"]{fill:color-mix(in srgb,var(--anatomy-faint) 55%,#c39a55)}
.gp-foil .iso-shade[data-shade="2"]{fill:color-mix(in srgb,var(--anatomy-shade-3) 60%,#b0884a)}
.gp-foil .iso-shade[data-shade="1"],.gp-foil .iso-shade[data-shade="0"]{fill:color-mix(in srgb,var(--anatomy-shade-2) 70%,#a27b40)}
.gp-lite2{fill:var(--anatomy-shade-0)}
.gp-door{fill:color-mix(in srgb,var(--anatomy-shade-3) 60%,#8a7650)}
.gp-lamp{fill:var(--anatomy-shade-1);stroke:var(--anatomy-hi);stroke-width:.7px}.gp-lamp-on{fill:#f0a6b8}
.gp-helix{fill:none;stroke:#e0bd78;stroke-width:1.3px;stroke-linejoin:round}
.gp-beam{stroke-width:1.1px;stroke-dasharray:5 4}
.gp-front{fill:none;stroke:var(--anatomy-hi);stroke-width:1.2px;stroke-linecap:round;transition:stroke .45s}
.gp-up{fill:none;stroke:var(--anatomy-mid);stroke-width:1px;stroke-dasharray:1.5 4;stroke-linecap:round}
.gp-spot{fill:var(--anatomy-lit);opacity:.12}
.gp-me{fill:#5aa9ff}
.gp-pad{fill:var(--anatomy-shade-1);opacity:.55}
.gp-hit{fill:#9aa6f2;opacity:.28}
.hwf-card[data-on] .gp-front,.hwf-card[data-on] .gp-up,.hwf-card[data-on] .gp-helix{stroke:var(--anatomy-lit)}
.hwf-card[data-on] .gp-shell{fill:var(--anatomy-lit-top);opacity:.8}
.hwf-card[data-on] .gp-hit{fill:var(--anatomy-lit);opacity:.4}
.hwf-card[data-on] .gp-spot{opacity:.35}
.hwf-card[data-on] .gp-foil .iso-shade,.hwf-card[data-on] .gp-foil .iso-top,.hwf-card[data-on] .gp-door{fill:color-mix(in srgb,var(--anatomy-lit-top) 72%,#d8b36c)}
.hwf-card[data-on] .gp-deep{fill:var(--anatomy-lit-shade)}
`,
  en: {
    title: "In the sky",
    label: "A GPS satellite in the foreground: a box with two long wings of solar panels, one side open over three rubidium clocks, and a cluster of helical antennas turned to the Earth. The Earth, showing Africa, Europe and Asia, is wrapped in a thin dotted layer, the ionosphere. Three other satellites surround it. Four paths meet at a single phone, in Europe. In Africa, a ground station points its dish at the satellite.",
    caption: "Nothing is to scale: the satellite and the phone are hugely enlarged. At the right distance, a GPS satellite would be more than three Earth radii above the ground. The clocks are really enclosed and spread around the box.",
    readouts: { g01: "1 ns ≈ 30 cm · 1 µs ≈ 300 m", g02: "+ 45.7 − 7.2 = + 38.5 µs a day", g03: "10.23 MHz × 154 = 1,575.42 MHz", g04: "67 · 72 · 86 ms", g05: "5 m × 1.79 ≈ 9 m · ≥ 0.14 fW left" },
  },
});
