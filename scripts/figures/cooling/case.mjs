// Phase « Le boîtier et la pièce » (r21–r25) of the cooling page journey, framed by ../journey.mjs.
// The object: a tower PC on a desk, its side and top panels removed, front on the right. Two intake fans, one
// behind its dusty filter; motherboard with the tower cooler of the previous figure, memory, regulators under
// their heatsinks, an idle graphics card; exhaust fan at the back; power supply in its own compartment below.
// On the desk a small screen shows the fan curve and the frequency. 1 world unit = 1 mm.
import { journey } from "../journey.mjs";
import { scene } from "../keyboard/lib/common.mjs";

const W = 420, D0 = 210, H = 446, DESK = { x: -66, y: -14, w: 704, d: 268, r: 8 };
const J = await journey({
  page: "cooling", phase: "case",
  fit: [[DESK.x, DESK.y + DESK.d, -10], [DESK.x + DESK.w, DESK.y + DESK.d, -10], [DESK.x + DESK.w, DESK.y, 0], [DESK.x, DESK.y, 0], [0, 0, H], [W, D0, H], [W, 0, H]],
  azimuth: 63, elevation: 20, width: 760, height: 640, pad: 10,
});
const { k, P, at, L, D, poly, card, write, range, wrap, box, slab, cyl, top, outline, area, onX, onY, tube, curve, CSS } = scene(J);
const face = (X, pts, closed = true) => poly(pts.map(([y, z]) => [X, y, z]), closed);
const wall = (Y, pts, closed = true) => poly(pts.map(([x, z]) => [x, Y, z]), closed);
const circ = (X, yc, zc, r, n = 48) => face(X, range(n, (i) => [yc + r * Math.cos((i / n) * 6.28319), zc + r * Math.sin((i / n) * 6.28319)]));
const b = (x0, x1, y0, y1, z0, z1, o = {}) => slab(box(x0, y0, x1 - x0, y1 - y0, o.r ?? 0.4), z0, z1 - z0, o.tone ?? "hi", o);
const arrow = (pts, s = 6) => { const q = pts.map(at), [a, c] = q.slice(-2), u = Math.hypot(c[0] - a[0], c[1] - a[1]), dx = (c[0] - a[0]) / u, dy = (c[1] - a[1]) / u; return k.pathOf(q) + `M${(c[0] - s * dx - s * 0.55 * dy).toFixed(1)} ${(c[1] - s * dy + s * 0.55 * dx).toFixed(1)}L${c[0].toFixed(1)} ${c[1].toFixed(1)}L${(c[0] - s * dx + s * 0.55 * dy).toFixed(1)} ${(c[1] - s * dy - s * 0.55 * dx).toFixed(1)}`; };

// ---------- fans: axis along x, seen from their +x side ----------
const NB = 7;
function bladePts(f, a) {
  const lead = [], trail = [], h = f.r * 0.36, R = f.r - 2;
  for (let j = 0; j <= 4; j++) { const t = j / 4, r = h + t * (R - h), s = 0.42 * t * t; lead.push([f.x - 3, f.y + r * Math.cos(a + s), f.z + r * Math.sin(a + s)]); trail.push([f.x - 12, f.y + r * Math.cos(a + s + 0.66), f.z + r * Math.sin(a + s + 0.66)]); }
  const rim = [1, 2, 3].map((j) => { const q = a + 0.42 + (j / 4) * 0.66; return [f.x - 3 - 9 * (j / 4), f.y + R * Math.cos(q), f.z + R * Math.sin(q)]; });
  return [...lead, ...rim, ...trail.reverse()];
}
const FANS = {};
function fan(id, x0, x1, y, z, half, r, frame = true) {
  const f = (FANS[id] = { x: x1, y, z, r }), c = `ca-c-${id}`, h = half, sq = face(x1, [[y - h, z - h], [y + h, z - h], [y + h, z + h], [y - h, z + h]]);
  const wheel = `<clipPath id="${c}"><path d="${circ(x1, y, z, r)}"/></clipPath><path class="ca-duct" d="${circ(x1, y, z, r)}"/><g data-wheel="${id}" clip-path="url(#${c})">${range(NB, (i) => `<path class="ca-blade" d="${poly(bladePts(f, (i / NB) * 6.28319), true)}"/>`).join("")}</g><path class="ca-hub" d="${circ(x1 - 1, y, z, r * 0.37)}"/>${L(circ(x1 - 1, y, z, r * 0.37), { tone: "hi" })}`;
  const front = `<path class="ca-front" fill-rule="evenodd" d="${sq}${circ(x1, y, z, r)}"/>${L(sq + circ(x1, y, z, r), { tone: "hi" })}`;
  const screws = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([u, v]) => circ(x1, y + u * (h - 7), z + v * (h - 7), 2.4, 16)).join("");
  return (frame ? b(x0, x1, y - h, y + h, z - h, z + h, { r: 2 }) : "") + wheel + front + area("hole", screws);
}

// ---------- desk, air behind ----------
const desk = () => `<path class="iso-halo" d="${k.haloOf(DESK, -12, 4, P)}"/>` + slab(DESK, -10, 10, "hi", { steps: 6, bevel: 1 }) + L(outline(k.insetPlan(DESK, 7), 0, 6), { tone: "faint" });
const wave = (x0, x1, y, z, w = 5) => range(15, (i) => [x0 + ((x1 - x0) * i) / 14, y, z + w * Math.sin(i * 0.62) + (i / 14) * 8]);
const airOut = () => card("case-airflow air-warming room-air", `<path class="ca-air ca-warm" d="${[[60, 405], [95, 372], [130, 340], [150, 392], [70, 335]].map(([y, z]) => arrow(wave(-3, -56, y, z))).join("")}"/>`)
  + card("power-supply room-air", `<path class="ca-air ca-warm" d="${[[60, 34], [110, 62], [140, 30]].map(([y, z]) => arrow(wave(-3, -46, y, z, 3))).join("")}"/>`);

// ---------- the case ----------
function shell() {
  const out = [];
  for (const [x, y] of [[26, 24], [W - 26, 24], [26, D0 - 24], [W - 26, D0 - 24]]) out.push(cyl(x, y, 13, 0, 6, "hi", { steps: 28 }));
  out.push(b(0, W, 0, D0, 6, 9, { r: 2 }));
  // far wall: the tray, with cable holes edged in rubber
  out.push(b(0, W, 0, 3, 9, H, { r: 0.2 }));
  const slot = (x, z0, z1) => wall(3, [...range(9, (i) => [x + 8 * Math.cos((i / 8) * Math.PI), z1 + 8 * Math.sin((i / 8) * Math.PI)]), ...range(9, (i) => [x - 8 * Math.cos((i / 8) * Math.PI), z0 - 8 * Math.sin((i / 8) * Math.PI)])]);
  for (const [z0, z1] of [[150, 200], [300, 350]]) out.push(`<path class="ca-duct" d="${slot(292, z0, z1)}"/>`, L(slot(292, z0, z1), { tone: "hi" }));
  out.push(L(wall(3, [[330, 130], [402, 130], [402, 430], [330, 430]]), { tone: "faint" }));
  // back wall with its slots for cards and the grid of the power supply
  out.push(b(0, 3, 3, D0, 9, H, { r: 0.2 }), L(range(6, (i) => face(3, [[14, 128 + i * 20], [128, 128 + i * 20], [128, 142 + i * 20], [14, 142 + i * 20]])).join(""), { tone: "lo" }));
  return card("pc-case", out.join(""));
}
function psu() {
  const out = [b(5, 155, 18, 168, 12, 98, { r: 1, bevel: 0.6 })];
  out.push(L(wall(168, [[12, 18], [148, 18], [148, 92], [12, 92]]), { tone: "lo" }), `<path class="kb-gold" d="${wall(168, [[40, 40], [120, 40], [120, 70], [40, 70]])}"/>`);
  // modular sockets
  const sock = [[34, 40, 62], [58, 40, 62], [82, 40, 62], [106, 40, 62], [140, 40, 62]];
  out.push(area("hole", sock.map(([y, z0, z1]) => face(155, [[y - 8, z0 - 6], [y + 8, z0 - 6], [y + 8, z1 + 6], [y - 8, z1 + 6]])).join("")), L(sock.map(([y, z0, z1]) => face(155, [[y - 8, z0 - 6], [y + 8, z0 - 6], [y + 8, z1 + 6], [y - 8, z1 + 6]])).join(""), { tone: "mid" }));
  const cab = card("emergency-stop", tube(curve([[156, 140, 48], [190, 146, 42], [240, 142, 38], [280, 110, 40], [296, 60, 60], [294, 16, 104]]), 6.5, { tone: "hi" }));
  return card("power-supply", out.join("")) + cab;
}
const shroud = () => card("pc-case", b(3, W - 34, 3, D0 - 6, 104, 107, { r: 0.4 }) + L(range(9, (i) => top([[190 + i * 14, 60], [190 + i * 14, 150]], 107)).join(""), { tone: "lo" }));

// ---------- motherboard and what it carries ----------
const Y = 10;
function board() {
  const out = [], M = [];
  for (const [x, z] of [[22, 130], [246, 130], [22, 410], [246, 410]]) out.push(b(x - 3, x + 3, 3, 8, z - 3, z + 3));
  out.push(wrap("ca-pcb", b(12, 256, 8, Y, 118, 424)));
  for (let i = 0; i < 7; i++) M.push(wall(Y, [[70 + i * 5, 132], [70 + i * 5, 170 + i * 4], [98 + i * 5, 198 + i * 4]], false));
  for (let i = 0; i < 6; i++) M.push(wall(Y, [[150 + i * 4, 300 + i * 9], [184, 300 + i * 9]], false));
  out.push(L(M.join(""), { tone: "lo" }));
  for (const z of [136, 176]) out.push(b(40, 130, Y, 20, z, z + 7, { tone: "mid" }));
  out.push(wrap("kb-metal", b(178, 226, Y, 18, 168, 200)));                      // chipset heatsink
  for (let i = 0; i < 6; i++) out.push(wrap("kb-light", b(140 + i * 6, 143 + i * 6, Y, 17, 126, 129))); // small parts at the bottom edge
  const a = out.join(""), chip = card("fan-curve", wrap("kb-light", b(206, 226, Y, 13.5, 134, 154) + L(range(8, (i) => wall(13.5, [[208 + i * 2.3, 134], [208 + i * 2.3, 131]], false)).join(""), { tone: "hi" })));
  const io = wrap("kb-metal", b(5, 40, Y, 44, 288, 414, { r: 1 })) + L(range(5, (i) => face(40, [[14, 300 + i * 22], [40, 300 + i * 22]], false)).join(""), { tone: "lo" });
  const vrm = (x0, x1, z0, z1, n, vert) => wrap("kb-metal", range(n, (i) => (vert ? b(x0, x1, Y, 32, z0 + (i * (z1 - z0)) / n, z0 + ((i + 0.62) * (z1 - z0)) / n) : b(x0 + (i * (x1 - x0)) / n, x0 + ((i + 0.62) * (x1 - x0)) / n, Y, 32, z0, z1))).join(""));
  const v = card("power-limit throttling", vrm(48, 66, 286, 376, 9, true) + vrm(70, 160, 398, 416, 9, false));
  return a + chip + io + v;
}
function ram() {
  return range(4, (i) => { const x = 186 + i * 10; return b(x - 2.5, x + 2.5, Y, 16, 282, 418) + wrap("kb-metal", b(x - 1.6, x + 1.6, 16, 46, 284, 416)); }).join("");
}
function plug24() {
  const out = [b(243, 253, Y, 22, 292, 344, { tone: "mid" }), wrap("kb-light", b(243.5, 252.5, 22, 32, 293, 343))];
  const w = range(10, (i) => curve([[248, 32, 298 + i * 4.4], [252, 50, 299 + i * 4], [272, 48, 298 + i * 3], [288, 22, 296 + i * 2.6], [292, 4, 294 + i * 2.6]], 6));
  out.push(w.map((q) => { const d = k.pathOf(q.map(at)); return `<path class="ca-lead" d="${d}"/><path class="ca-core" d="${d}"/>`; }).join(""));
  return card("emergency-stop", out.join(""));
}
// the tower cooler: fins stacked toward the reader
const T = { x0: 86, x1: 136, z0: 268, z1: 388, y0: 52, n: 50, p: 2.2 }, ZC = 328;
function cooler() {
  const out = [], yEnd = T.y0 + (T.n - 1) * T.p + 0.5;
  out.push(wrap("kb-metal", b(93, 129, Y + 4, 24, ZC - 18, ZC + 18)));
  for (const s of [-1, 1]) for (let i = 0; i < 6; i++) { const x = 95 + i * 6.4, z = ZC + s * (i % 2 ? 42 : 29); out.push(tube(curve([[x, 19, ZC + s * 16], [x, 22, z - s * 8], [x, 32, z], [x, T.y0, z]], 5), 3, { tone: "hi" })); }
  out.push(wrap("ca-fin", range(T.n, (i) => b(T.x0, T.x1, T.y0 + i * T.p, T.y0 + i * T.p + 0.5, T.z0, T.z1, { crease: "none", tone: i === T.n - 1 ? "hi" : "mid" })).join("")));
  const tips = [];
  for (const s of [-1, 1]) for (let i = 0; i < 6; i++) { const x = 95 + i * 6.4, z = ZC + s * (i % 2 ? 42 : 29); tips.push(wall(yEnd, range(20, (j) => [x + 3 * Math.cos(j * 0.31416), z + 3 * Math.sin(j * 0.31416)]))); }
  out.push(area("cut", tips.join("")));
  return card("air-warming", out.join("")) + card("fan", fan("cpu", 138, 163, 105, ZC, 60, 56)) + card("fan-signal", signal());
}
function signal() { // four wires from the fan to its socket at the top edge of the board
  const w = range(4, (i) => curve([[150 + i * 1.6, 60, 388], [158 + i * 1.6, 48, 402], [166 + i * 1.8, 34, 409 + i * 0.6], [170 + i * 2, 22, 410]], 6));
  return b(167, 178, Y, 15, 405, 415, { tone: "mid" }) + wrap("kb-light", b(167.6, 177.4, 15, 22, 405.6, 414.4)) + w.map((q) => `<path class="ca-wire" d="${k.pathOf(q.map(at))}"/>`).join("");
}
function gpu() {
  const out = [b(14, 282, 14, 128, 208, 246, { r: 1.5, bevel: 0.6 })];
  out.push(L(top([[24, 22], [272, 22], [272, 120], [24, 120]], 246, true) + range(12, (i) => top([[196 + i * 6, 34], [196 + i * 6, 108]], 246)).join(""), { tone: "lo" }));
  out.push(wrap("kb-light", b(60, 92, 50, 82, 246, 247.4)));
  out.push(L(range(20, (i) => wall(128, [[150 + i * 6, 214], [150 + i * 6, 240]], false)).join("") + wall(128, [[24, 214], [130, 214], [130, 240], [24, 240]]), { tone: "mid" }));
  out.push(area("hole", range(4, (i) => face(282, [[30 + i * 22, 214], [46 + i * 22, 214], [46 + i * 22, 240], [30 + i * 22, 240]])).join("")));
  return out.join("");
}

// ---------- the front of the case: two fans, one filter ----------
const FY = 106;
function front() {
  const out = [], f1 = [FY, 186], f2 = [FY, 332], r = 66;
  out.push(card("pc-case", b(W - 32, W, 3, D0, 9, 112, { r: 0.4 }) + b(W - 32, W, 3, D0, 406, H, { r: 0.4 })));
  out.push(card("pc-case", `<path class="ca-front" d="${face(W, [[3, 112], [D0, 112], [D0, 406], [3, 406]])}"/>` + `<path class="ca-side" d="${onY(D0, W - 32, W, 112, 406)}"/>` + L(face(W, [[3, 112], [D0, 112], [D0, 406], [3, 406]]) + onY(D0, W - 32, W, 112, 406), { tone: "hi" })));
  out.push(card("case-airflow", fan("low", W - 26, W, ...f1, 70, r, false) + fan("high", W - 26, W, ...f2, 70, r, false)));
  // the filter: a frame and its fine mesh, over the lower fan, grey with dust
  const y0 = 30, y1 = 182, z0 = 110, z1 = 262, X = W + 5, g = [];
  g.push(b(W, X, y0, y1, z0, z1, { r: 1 }), `<path class="ca-mesh" d="${face(X, [[y0 + 7, z0 + 7], [y1 - 7, z0 + 7], [y1 - 7, z1 - 7], [y0 + 7, z1 - 7]])}"/>`);
  g.push(L(range(22, (i) => face(X, [[y0 + 7 + i * 6.3, z0 + 7], [y0 + 7 + i * 6.3, z1 - 7]], false)).join("") + range(22, (i) => face(X, [[y0 + 7, z0 + 7 + i * 6.3], [y1 - 7, z0 + 7 + i * 6.3]], false)).join(""), { tone: "lo" }));
  let s = 11; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const lint = range(150, () => { const a = rnd() * 6.283, q = r * Math.sqrt(rnd()) * 0.98, y = FY + q * Math.cos(a), z = 186 + q * Math.sin(a), l = 2 + rnd() * 5, t = rnd() * 6.283; return face(X, [[y, z], [y + l * 0.5 * Math.cos(t), z + l * 0.5 * Math.sin(t)], [y + l * Math.cos(t + 0.9), z + l * Math.sin(t + 0.9)]], false); });
  g.push(`<path class="ca-lint" d="${lint.join("")}"/>`, L(face(X, [[y0, z0], [y1, z0], [y1, z1], [y0, z1]]), { tone: "hi" }), b(X, X + 5, FY - 12, FY + 12, z1 - 5, z1 - 1));
  out.push(card("dust", g.join("")));
  out.push(card("case-airflow", `<path class="ca-air" d="${[[66, 366], [146, 366], [66, 300], [146, 300]].map(([y, z]) => arrow([[W + 54, y, z], [W + 8, y, z]])).join("")}${[[60, 226], [150, 226], [60, 146], [150, 146]].map(([y, z]) => arrow([[W + 54, y, z], [W + 12, y, z]])).join("")}"/>`));
  // open top and side: the rails that remain
  out.push(card("pc-case", b(0, W - 32, D0 - 5, D0, H - 6, H) + b(0, 5, D0 - 5, D0, 9, H - 6) + b(0, W - 32, D0 - 5, D0, 6, 14)));
  return out.join("");
}
const airIn = () => card("case-airflow", `<path class="ca-air" d="${[[150, 372], [150, 300]].map(([y, z]) => arrow([[W - 40, y, z], [330, y, z + 3], [240, y - 14, z + 6]])).join("")}"/>`);
const airMid = () => card("case-airflow air-warming", `<path class="ca-air ca-warm" d="${[[80, 368], [128, 340], [90, 300]].map(([y, z]) => arrow([[82, y, z], [38, y, z + 5]])).join("")}"/>`);

// ---------- on the desk: the screen and the thermometer ----------
const S = { x0: 474, x1: 624, y: 122, z0: 44, z1: 168 };
function screen() {
  const { x0, x1, y, z0, z1 } = S, m = (x0 + x1) / 2, out = [], ch = [];
  out.push(slab({ x: m - 32, y: y - 34, w: 64, d: 52, r: 8 }, 0, 4, "hi", { steps: 6 }), b(m - 7, m + 7, y - 14, y - 9, 4, 80), b(x0, x1, y - 8, y, z0, z1, { r: 2 }));
  const pane = (za, zb) => wall(y, [[x0 + 6, za], [x1 - 6, za], [x1 - 6, zb], [x0 + 6, zb]]);
  const A = { x: x0 + 18, z: z0 + 72, w: x1 - x0 - 36, h: 40 }, B = { x: x0 + 18, z: z0 + 14, w: x1 - x0 - 36, h: 38 };
  const line = (Q, p) => wall(y, p.map(([u, v]) => [Q.x + u * Q.w, Q.z + v * Q.h]), false);
  const axes = (Q) => L(line(Q, [[0, 1.06], [0, 0], [1.02, 0]]), { tone: "mid" }) + L([0.33, 0.66, 1].map((v) => line(Q, [[0, v], [1, v]])).join("") + [0.25, 0.5, 0.75, 1].map((u) => line(Q, [[u, 0], [u, 1]])).join(""), { tone: "lo" });
  const dot = (Q, u, v, id) => { const [a, c] = at([Q.x + u * Q.w, y, Q.z + v * Q.h]); return `<circle class="ca-dot" data-dot="${id}" cx="${a.toFixed(1)}" cy="${c.toFixed(1)}" r="3"/>`; };
  ch.push(card("fan-curve", `<path class="ca-pane" d="${pane(z0 + 64, z1 - 6)}"/>` + axes(A) + `<path class="ca-plot" d="${line(A, [[0, 0.2], [0.25, 0.2], [0.6, 0.55], [0.85, 1], [1, 1]])}"/>` + dot(A, 0.5, 0.45, "a")));
  ch.push(card("throttling", `<path class="ca-pane" d="${pane(z0 + 6, z0 + 61)}"/>` + axes(B) + `<path class="ca-plot ca-plot-hot" d="${line(B, [[0, 0.92], [0.42, 0.92], [0.42, 0.84], [0.5, 0.84], [0.5, 0.76], [0.58, 0.76], [0.58, 0.68], [0.66, 0.68], [0.66, 0.64], [1, 0.64]])}"/>`));
  return out.join("") + ch.join("");
}
function thermo() {
  const x = 498, y = 212, z = 5, HH = 84, out = [], h = (t) => z + 12 + ((t - 10) / 30) * (HH - 20), w = 2;
  out.push(slab({ x: x - 15, y: y - 9, w: 30, d: 18, r: 4 }, 0, 5, "hi", { steps: 4 }), b(x - 11, x + 11, y - 3, y, z, z + HH, { r: 0.3 }));
  out.push(L(range(31, (i) => wall(y, [[x + 4, h(10 + i)], [x + (i % 5 ? 6.5 : 9), h(10 + i)]], false)).join(""), { tone: "hi" }));
  const bulb = wall(y, range(24, (i) => [x - 2 + 4.4 * Math.cos(i * 0.2618), z + 8 + 4.4 * Math.sin(i * 0.2618)])), t = (za, zb, q) => wall(y, [[x - 2 - q, za], [x - 2 + q, za], [x - 2 + q, zb], [x - 2 - q, zb]]);
  out.push(`<path class="ca-duct" d="${t(z + 8, z + HH - 4, w)}"/>`, `<path class="ca-red" d="${bulb}${t(z + 8, h(22), w * 0.65)}"/>`, L(t(z + 11, z + HH - 4, w) + bulb, { tone: "hi" }));
  return card("room-air", out.join(""));
}

const exhaust = () => card("case-airflow", fan("out", 4, 29, 112, 356, 60, 56));
const BODY = [desk(), airOut(), shell(), psu(), shroud(), board(), exhaust(), airMid(), ram(), gpu(), plug24(), cooler(), airIn(), front(), screen(), thermo()];
write({
  file: "case", fig: "Fig 5", title: "Le boîtier et la pièce",
  label: "Un ordinateur de bureau posé sur une table, son panneau latéral et son dessus retirés, l'avant à droite. Deux ventilateurs font entrer l'air par l'avant ; celui du bas est couvert d'un filtre poussiéreux. Au milieu, la carte mère porte le refroidisseur en tour et son ventilateur, la mémoire et une carte graphique. Un ventilateur rejette l'air chaud à l'arrière. En bas, le bloc d'alimentation dans son compartiment. À côté, un petit écran montre deux courbes et un thermomètre donne la température de la pièce.",
  caption: "Panneau latéral et dessus retirés pour voir l'intérieur ; ils sont fermés en usage normal. La façade est ôtée aussi, et le filtre du ventilateur du haut a été retiré pour montrer les pales. Sur l'écran, en haut, la vitesse du ventilateur selon la température ; en bas, la fréquence du processeur qui baisse au fil du temps. À l'étape 24, le ventilateur du processeur ne tourne plus.",
  body: [`<g class="kb ca">`, ...BODY, `</g>`],
  paths: {
    r21: [[W + 40, 106, 332], [W - 40, 120, 340], [240, 120, 345], [163, 110, 345], [84, 110, 345], [29, 112, 356], [-50, 112, 362]],
    r22: [[-4, 112, 356], [-30, 112, 362], [-60, 130, 372]],
    r23: [[S.x0 + 60, S.y, S.z0 + 90], [470, 122, 60], [216, 14, 144], [216, 12, 300], [174, 22, 410], [158, 48, 402], [163, 105, ZC]],
    r24: [[111, 24, ZC], [111, 60, ZC], [111, 160, ZC], [111, 162, ZC]],
    r25: [[111, 24, ZC], [180, 14, 322], [248, 33, 318], [290, 18, 300], [294, 16, 104], [296, 60, 60], [280, 110, 40], [240, 142, 38], [156, 140, 48]],
  },
  readouts: { r21: "181 W · 22 → 28 °C", r22: "≈ 181 + 20 W ≈ 200 W", r23: "1 200 → 1 700 tr/min", r24: "100 °C · ≈ 60 W", r25: "≈ 125 °C" },
  holds: { r22: 1.4, r24: 1.4 },
  anchors: {
    "case-airflow": [W, 80, 372], "pc-case": [120, D0, H], "air-warming": [T.x0 + 6, 160, 376], "room-air": [496, 212, 88], "power-supply": [80, 168, 80], dust: [W + 5, 110, 170],
    "fan-curve": [S.x0 + 80, S.y, S.z1 - 14], "fan-signal": [172, 22, 412], throttling: [S.x0 + 96, S.y, S.z0 + 38], fan: [163, 120, ZC + 38], "power-limit": [57, 32, 370], "emergency-stop": [249, 33, 330],
  },
  extraLive: `
const FANS = ${JSON.stringify(FANS)}, NB = ${NB};
const bladePts = ${bladePts.toString().replace("function bladePts", "function")};
const wheels = [...svg.querySelectorAll('[data-wheel]')].map((g) => ({ f: FANS[g.dataset.wheel], id: g.dataset.wheel, a: 0, v: 1.2, blades: [...g.querySelectorAll('.ca-blade')] }));
let stepIndex = 0;
function phaseShow(i) { stepIndex = i; }
function phaseFrame({ dt, calm }) {
  if (calm) return;
  for (const w of wheels) {
    const want = w.id === 'cpu' && stepIndex >= 3 ? 0 : w.id === 'cpu' && stepIndex === 2 ? 2.4 : 1.2;
    w.v += (want - w.v) * Math.min(1, dt * 2);
    if (w.v < 0.01) continue;
    w.a -= dt * w.v;
    w.blades.forEach((el, i) => el.setAttribute('d', pathOf(bladePts(w.f, (i / NB) * 6.28319 + w.a).map((q) => iso(q, P)), true)));
  }
}
`,
  extraCss: `<style>${CSS}
.hwf-figure .ca .iso-shade[data-shade="2"],.hwf-figure .ca .iso-shade[data-shade="3"]{fill:color-mix(in srgb,var(--anatomy-top) 92%,var(--anatomy-shade-3))}
.hwf-figure .ca .iso-shade[data-shade="0"],.hwf-figure .ca .iso-shade[data-shade="1"]{fill:color-mix(in srgb,var(--anatomy-shade-3) 70%,var(--anatomy-top))}
.hwf-figure .ca .iso-top{fill:color-mix(in srgb,var(--anatomy-top) 88%,var(--anatomy-hi))}
.hwf-figure .ca .ca-pcb .iso-shade[data-shade]{fill:color-mix(in srgb,var(--anatomy-top) 72%,var(--anatomy-mid))}
.hwf-figure .ca .kb-metal .iso-shade[data-shade],.hwf-figure .ca .kb-light .iso-shade[data-shade],.hwf-figure .ca .kb-metal .iso-top,.hwf-figure .ca .kb-light .iso-top{fill:color-mix(in srgb,var(--anatomy-top) 68%,var(--anatomy-hi))}
.hwf-figure .ca .hwf-card[data-on] .iso-shade[data-shade]{fill:var(--anatomy-lit-shade)}
.hwf-figure .ca .hwf-card[data-on] .iso-top,.hwf-figure .ca .hwf-card[data-on] .kb-metal .iso-shade[data-shade],.hwf-figure .ca .hwf-card[data-on] .kb-light .iso-shade[data-shade]{fill:var(--anatomy-lit-top)}
.hwf-figure .ca .iso-line{stroke-width:.65px}
.hwf-figure .ca-fin .iso-line{stroke-width:.4px}
.hwf-figure .ca .ca-fin .iso-top,.hwf-figure .ca .ca-fin .iso-shade[data-shade]{fill:color-mix(in srgb,var(--anatomy-top) 66%,var(--anatomy-hi))}
.hwf-figure .ca-duct{fill:var(--anatomy-shade-2)}
.hwf-figure .ca-front{fill:var(--anatomy-top)}
.hwf-figure .ca-side{fill:var(--anatomy-shade-3)}
.hwf-figure .ca-hub{fill:color-mix(in srgb,var(--anatomy-top) 70%,var(--anatomy-hi))}
.hwf-figure .ca-blade{fill:color-mix(in srgb,var(--anatomy-top) 58%,var(--anatomy-hi));stroke:var(--anatomy-hi);stroke-width:.5px;stroke-linejoin:round}
.hwf-figure .ca-air{fill:none;stroke:color-mix(in srgb,var(--anatomy-blue) 55%,var(--anatomy-hi));stroke-width:1.3px;stroke-linecap:round;stroke-linejoin:round}
.hwf-figure .ca-warm{stroke:color-mix(in srgb,var(--anatomy-red) 62%,var(--anatomy-hi))}
.hwf-figure .ca-mesh{fill:color-mix(in srgb,var(--anatomy-top) 74%,var(--anatomy-mid))}
.hwf-figure .ca-lint{fill:none;stroke:color-mix(in srgb,var(--anatomy-mid) 45%,var(--anatomy-hi));stroke-width:1px;stroke-linecap:round}
.hwf-figure .ca-wire{fill:none;stroke:var(--anatomy-hi);stroke-width:.9px}
.hwf-figure .ca-lead{fill:none;stroke:var(--anatomy-hi);stroke-width:3px}
.hwf-figure .ca-core{fill:none;stroke:color-mix(in srgb,var(--anatomy-top) 72%,var(--anatomy-hi));stroke-width:1.8px}
.hwf-figure .hwf-card[data-on] .ca-core{stroke:var(--anatomy-lit-top)}
.hwf-figure .hwf-card[data-on] .ca-lead{stroke:var(--anatomy-lit)}
.hwf-figure .ca-pane{fill:var(--anatomy-shade-2);stroke:var(--anatomy-mid);stroke-width:.6px}
.hwf-figure .ca-plot{fill:none;stroke:color-mix(in srgb,var(--anatomy-blue) 60%,var(--anatomy-hi));stroke-width:1.8px;stroke-linejoin:round}
.hwf-figure .ca-plot-hot{stroke:color-mix(in srgb,var(--anatomy-red) 70%,var(--anatomy-hi))}
.hwf-figure .ca-dot{fill:var(--anatomy-hi)}
.hwf-figure .ca-red{fill:var(--anatomy-red)}
.hwf-figure .ca .hwf-card[data-on] .ca-fin .iso-top,.hwf-figure .ca .hwf-card[data-on] .ca-fin .iso-shade[data-shade],.hwf-figure .hwf-card[data-on] .ca-front{fill:var(--anatomy-lit-top)}
.hwf-figure .hwf-card[data-on] .ca-side,.hwf-figure .hwf-card[data-on] .ca-duct,.hwf-figure .hwf-card[data-on] .ca-pane{fill:var(--anatomy-lit-shade)}
.hwf-figure .hwf-card[data-on] .ca-hub,.hwf-figure .hwf-card[data-on] .ca-blade,.hwf-figure .hwf-card[data-on] .ca-mesh{fill:color-mix(in srgb,var(--anatomy-lit-top) 62%,var(--anatomy-lit))}
.hwf-figure .hwf-card[data-on] .ca-air{stroke-width:2.2px}
.hwf-figure .hwf-card[data-on] .ca-wire{stroke:var(--anatomy-lit);stroke-width:1.8px}
.hwf-figure .hwf-card[data-on] .ca-plot{stroke-width:2.8px}
</style>`,
  en: {
    title: "The case and the room",
    label: "A desktop computer on a table, its side and top panels removed, its front on the right. Two fans draw air in through the front; the lower one is covered by a dusty filter. In the middle, the motherboard carries the tower cooler and its fan, the memory and a graphics card. A fan pushes the warm air out at the back. At the bottom, the power supply in its compartment. Next to it, a small screen shows two curves and a thermometer gives the temperature of the room.",
    caption: "Side and top panels removed to see inside; they are closed in normal use. The front cover is off too, and the filter of the upper fan has been taken away to show the blades. On the screen, above, the fan speed against temperature; below, the frequency of the processor falling over time. At step 24, the processor's fan no longer turns.",
    readouts: { r21: "181 W · 22 → 28 °C", r22: "≈ 181 + 20 W ≈ 200 W", r23: "1,200 → 1,700 rpm", r24: "100 °C · ≈ 60 W", r25: "≈ 125 °C" },
  },
});
