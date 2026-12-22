// Phase « La souris ouverte » (m01–m05) of the mouse page journey, framed by ../journey.mjs.
// The object: a wired optical mouse, opened. On the left its shell, whole; in the middle the base with
// the board, the wheel, the two switches and the sensor, held above its own sliding feet; on the right,
// enlarged about three times and cut open: a contact switch, an optical switch and the wheel's encoder.
// 1 world unit = 1 mm; x to the right, y from the front of the mouse (cable) to the palm.
import { journey } from "../journey.mjs";
import { scene, baseRing } from "./lib/common.mjs";

const MAT = { x: -134, y: -74, w: 246, d: 150, r: 8 };
const B0 = 15, F = B0 + 2, WALL = 10; // underside of the base, its floor, height of its wall
const BT = F + 5.6; // top of the board
const SX = -90; // the shell, beside
const J = await journey({
  page: "mouse", phase: "mouse",
  fit: [[MAT.x + 4, MAT.y + MAT.d, -3], [MAT.x + MAT.w, MAT.y + MAT.d - 4, -3], [MAT.x + MAT.w, MAT.y + 4, 0], [MAT.x + 4, MAT.y, 0], [SX, -10, 40]],
  azimuth: 60, elevation: 38, width: 760, height: 480, pad: 12,
});
const { k, P, at, L, D, poly, card, write, range, wrap, box, slab, cyl, top, outline, area, onX, onY, extY, tube, curve, painter, drum, shell, CSS } = scene(J);
const { put, flush } = painter("mouse");
const slide = (svg) => `<g data-slide>${svg}</g>`;

// ---------- the mat, with a millimetre rule along its edge ----------
const RY = MAT.y + MAT.d - 9, RX = -30;
function mat() {
  const o = [`<path class="iso-halo" d="${k.haloOf(MAT, -6, 6, P)}"/>`, slab(MAT, -3, 3, "hi", { steps: 6, bevel: 0.8 }), L(outline(k.insetPlan(MAT, 2.4), 0, 6), { tone: "lo" })];
  return o.join("");
}
function rule() {
  const o = [slab(box(RX - 3, RY - 3, 66, 9, 1), 0, 1.4, "hi", { steps: 3 })];
  o.push(L(range(61, (i) => top([[RX + i, RY + 5], [RX + i, RY + (i % 10 === 0 ? 0 : i % 5 === 0 ? 1.6 : 3)]], 1.4)).join(""), { tone: "mid" }));
  o.push(wrap("kb-light", slab(box(RX + 30, RY - 2.4, 5, 2.4, 0), 1.4, 2.2, "hi")));
  return card("mouse-shell", o.join(""));
}

// ---------- feet, left on the mat under the raised base ----------
function feet() {
  const o = [];
  const arc = (y0, y1, a0, a1, r0, r1) => { const p = (r, a) => [r * Math.cos(a) * 0.86, y0 + r * Math.sin(a) * (y1 - y0) / r0]; const n = 14, l = range(n + 1, (i) => a0 + ((a1 - a0) * i) / n); return [...l.map((a) => p(r0, a)), ...l.reverse().map((a) => p(r1, a))]; };
  const put1 = (ring) => o.push(wrap("kb-light", k.solidSvg(k.extrude(ring, 0, 1.2, P, { convex: false }), { tone: "hi", crease: "hi" })));
  put1(arc(22, 58, 0.35, Math.PI - 0.35, 34, 23));
  put1(arc(-24, -56, 0.4, Math.PI - 0.4, 32, 22));
  o.push(wrap("kb-light", k.solidSvg(k.extrude(k.circleRing(0, 2, 9, 32), 0, 1.2, P), { tone: "hi", crease: "hi" })), area("deep", k.ring(0, 2, 5.4, 1.2, P, 28)), L(k.ring(0, 2, 5.4, 1.2, P, 28), { tone: "hi" }));
  return card("mouse-feet", o.join(""));
}

// ---------- the base: floor, wall, ribs, posts ----------
const outer = baseRing(0), inner = baseRing(2.2);
function baseShell() {
  const o = [k.solidSvg(k.extrude(outer, B0, WALL, P), { tone: "hi", crease: "mid" })];
  const mouth = top(inner, B0 + WALL, true);
  o.push(`<clipPath id="mo-in"><path d="${mouth}"/></clipPath>`, `<path class="iso-shade" data-shade="0" d="${mouth}"/>`);
  const f = [`<path class="mo-floor" d="${top(inner, F, true)}"/>`, L(top(inner, F, true), { tone: "lo" })];
  // ribs in the empty palm
  for (const y of [36, 46]) f.push(slab(box(-24, y, 48, 1, 0), F, 3, "mid", { crease: "lo" }));
  for (const x of [-14, 0, 14]) f.push(slab(box(x, 30, 1, 24, 0), F, 3, "mid", { crease: "lo" }));
  o.push(`<g clip-path="url(#mo-in)">${f.join("")}</g>`, L(mouth, { tone: "hi" }));
  return card("mouse-shell", o.join(""));
}
const post = (x, y, h = 9) => put([x - 2.6, x + 2.6, y - 2.6, y + 2.6, F, F + h], card("mouse-shell", cyl(x, y, 2.6, F, h, "hi", { steps: 20 }) + area("hole", k.ring(x, y, 1.2, F + h, P, 14)) + L(k.ring(x, y, 1.2, F + h, P, 14), { tone: "mid" })));

// ---------- the board and its parts ----------
function board() {
  const ring = [[-24, -51], [24, -51], [24, -24], [19, -18], [19, 23], [-19, 23], [-19, -18], [-24, -24]], z = BT;
  const o = [wrap("kb-board", k.solidSvg(k.extrude(ring, F + 4, 1.6, P, { convex: false }), { tone: "hi", crease: "hi" }))];
  const cut = box(-5.4, -46, 10.8, 26, 1);
  o.push(area("hole", outline(cut, z, 3)), L(outline(cut, z, 3), { tone: "mid" }));
  const t = [];
  for (let i = 0; i < 6; i++) t.push(top([[-11, -10 + i * 1.3], [-8.4, -10 + i * 1.3], [-6.2, -4 + i * 2]], z));
  for (let i = 0; i < 4; i++) t.push(top([[-17.2 + i * 1.6, -13], [-17.2 + i * 1.6, -16 - i], [-20 + i * 1.4, -20 - i], [-20 + i * 1.4, -34]], z));
  for (let i = 0; i < 3; i++) t.push(top([[-11, -12.4 - i * 1.4], [6 + i * 2, -12.4 - i * 1.4], [9 + i * 1.4, -16 - i], [9 + i * 1.4, -27]], z), top([[7, 4 + i * 3], [12 + i * 1.6, 4 + i * 3], [12 + i * 1.6, 19]], z));
  t.push(top([[16.8, -8], [16.8, -20], [20, -24], [20, -34]], z));
  o.push(L(t.join(""), { tone: "lo" }));
  o.push(D(range(16, (i) => at([[-17.4, 17.4][i % 2], -14 + i * 2.3, z])), { size: 0.6, tone: "mid" }), area("hole", k.ring(-15.6, 19.6, 1.3, z, P, 14) + k.ring(15.6, 19.6, 1.3, z, P, 14)), L(k.ring(-15.6, 19.6, 1.9, z, P, 14) + k.ring(15.6, 19.6, 1.9, z, P, 14), { tone: "mid" }));
  put([-24, 24, -51, 23, F, BT], card("mouse-board", o.join("")));
}
const chip = (id, p, h, extra = "", tone = "hi") => put([p.x - 0.8, p.x + p.w + 0.8, p.y, p.y + p.d + 0.8, BT, BT + h], card(id, slab(p, BT, h, tone, { bevel: 0.3 }) + extra));
function parts() {
  // two click switches under the buttons
  for (const x of [-20, 20]) {
    const p = box(x - 2.9, -48, 5.8, 12.8, 0.4);
    put([p.x, p.x + p.w, p.y, p.y + p.d, BT, BT + 8.4], card("microswitch", slab(p, BT, 6.5, "hi", { bevel: 0.3, inner: L(k.sideSeam(p, BT + 3.6, P, 2), { tone: "lo" }) }) + wrap("kb-light", slab(box(x - 1.2, -46, 2.4, 3, 0.3), BT + 6.5, 1.7, "hi"))));
  }
  // the wheel in its cut-out, its axle, the encoder on the right, the middle button on the left
  const wy = -33, wz = BT + 6.4;
  put([-12.4, -7, wy - 4, wy + 4, BT, BT + 5], card("scroll-wheel", slab(box(-12.4, wy - 4, 5.4, 8, 0.4), BT, 3.6, "hi") + wrap("kb-light", cyl(-9.7, wy, 1.8, BT + 3.6, 1.2, "hi", { steps: 16 }))));
  put([-9.6, -3.7, wy - 1.2, wy + 1.2, wz - 1.2, wz + 1.2], card("scroll-wheel", wrap("kb-light", drum(-9.6, -3.7, wy, wz, 1.2))));
  const hub = poly(k ? range(28, (i) => [3.7, wy + 7.4 * Math.cos((i / 28) * 2 * Math.PI), wz + 7.4 * Math.sin((i / 28) * 2 * Math.PI)]) : [], true);
  const spokes = range(6, (i) => { const a = (i / 6) * 2 * Math.PI; return poly([[3.7, wy + 2.4 * Math.cos(a), wz + 2.4 * Math.sin(a)], [3.7, wy + 7.4 * Math.cos(a), wz + 7.4 * Math.sin(a)]]); }).join("");
  put([-3.6, 3.7, wy - 11.6, wy + 11.6, BT + 0.05, wz + 11.6], card("scroll-wheel", `<g>${drum(-3.6, 3.7, wy, wz, 11.6, { ribs: 40, face: `<path class="mo-hub" d="${hub}"/>` + L(hub + spokes, { tone: "mid" }) })}</g>`));
  put([3.8, 7.4, wy - 1.2, wy + 1.2, wz - 1.2, wz + 1.2], card("scroll-wheel wheel-encoder", wrap("kb-light", drum(3.8, 7.4, wy, wz, 1.2))));
  const en = box(7.5, wy - 5.2, 5.6, 10.4, 0.4);
  put([en.x, en.x + en.w, en.y, en.y + en.d, BT, BT + 11], card("wheel-encoder", slab(en, BT, 11, "hi", { bevel: 0.3 }) + `<path class="kb-gold" d="${onX(en.x + en.w + 0.02, wy - 4, wy + 4, BT + 0.4, BT + 2)}"/>` + L(k.sideRing([en.x + en.w + 0.02, wy, wz], 2.8, "x", P, 24), { tone: "hi" })));
  // the sensor: a 16-pin package above the window
  const s = box(-5.5, -6, 11, 16.4, 0.6);
  const pins = (x) => range(8, (i) => wrap("kb-metal", slab(box(x, -5 + i * 1.95, 1.4, 0.8, 0), BT, 0.7, "hi", { crease: "none" }))).join("");
  put([-7, 7, -6, 10.4, BT, BT + 3.6], card("sensor-chip", pins(-6.9) + slab(s, BT, 3.4, "hi", { bevel: 0.5 }) + pins(5.5) + L(k.ring(-3.6, -4, 0.8, BT + 3.4, P, 12) + top([[-2.6, 0.4], [2.6, 0.4]], BT + 3.4) + top([[-2.6, 2.4], [1.4, 2.4]], BT + 3.4), { tone: "mid" })));
  // the controller, its crystal, the regulators, small parts
  const c = box(-17.6, -13, 6.6, 6.6, 0.4), z = BT;
  chip("mouse-controller", c, 1.3, L(range(8, (i) => poly([[c.x + 0.7 + i * 0.74, c.y + c.d, z + 0.6], [c.x + 0.7 + i * 0.74, c.y + c.d + 0.6, z]])).join("") + range(8, (i) => poly([[c.x + c.w, c.y + 0.7 + i * 0.74, z + 0.6], [c.x + c.w + 0.6, c.y + 0.7 + i * 0.74, z]])).join("") + k.ring(c.x + 1.3, c.y + 1.3, 0.5, z + 1.3, P, 10) + outline(k.insetPlan(c, 1.8), z + 1.3), { tone: "hi" }));
  chip("mouse-board", box(-17, -2.6, 4, 2.4, 0.3), 0.9);
  for (const [x, y] of [[11, -12], [11, -5]]) chip("mouse-board", box(x, y, 3.4, 3, 0.2), 1.4, range(3, (i) => wrap("kb-metal", slab(box(x + 0.3 + i * 1.1, y + 3, 0.6, 0.8, 0), z, 0.5, "hi", { crease: "none" }))).join(""));
  for (const [x, y, w = 1.2, d = 2, h = 1] of [[8.4, 14], [11, 14], [13.6, 14], [-16.6, 4], [-14, 4], [-16.6, 9], [-14, 9], [-11, 15], [-8.2, 15], [16, -13], [16.4, -4]]) put([x, x + w, y, y + d, BT, BT + h], card("mouse-board", wrap("kb-metal", slab(box(x, y, w, d, 0.1), z, h, "hi", { crease: "lo" }))));
  put([2, 6.4, 14, 18.4, BT, BT + 5], card("mouse-board", wrap("kb-light", cyl(4.2, 16.2, 2.2, z, 4.6, "hi", { steps: 24 })) + L(top([[2.4, 15.2], [6, 17.2]], z + 4.6), { tone: "lo" })));
  // the cable's plug on the board
  const j = box(-17, -28, 7.6, 4.4, 0.3);
  put([j.x, j.x + j.w, j.y - 1, j.y + j.d, BT, BT + 4], card("mouse-cable", wrap("kb-light", slab(j, z, 3.8, "hi")) + area("hole", range(4, (i) => outline(box(j.x + 1 + i * 1.6, j.y + 1.2, 0.8, 1.4), z + 3.8)).join(""))));
}
// ---------- the cable: out through the front, then away to the right ----------
const CB = curve([[-13, -53, F + 6], [-13, -62, F + 5], [-10, -71, F - 2], [4, -80, 4], [34, -82, 2.2], [66, -78, 2.2], [92, -84, 2.2]], 10);
const cable = () => card("mouse-cable", tube([...CB].reverse(), 2, { cls: "kb-dark", tone: "hi" }) + tube(CB.slice(4, 15).reverse(), 2.9, { tone: "hi" }));
const wires = () => card("mouse-cable", range(4, (i) => { const x = -16 + i * 1.6; return tube([[-13.6 + i * 0.4, -53, F + 6.4], [-13.4 + i * 0.5, -48, BT + 3], [x, -36, BT + 2.6], [x, -28, BT + 2]], 0.5, { tone: "hi", cls: i % 2 ? "kb-dark" : "" }); }).join(""));

// ---------- enlarged models on the right ----------
const s3 = 2.7;
function stand(x, y, w, d) { return slab(box(x, y, w, d, 1.6), 0, 2, "hi", { steps: 3, bevel: 0.3 }); }
// a switch cut open from the front (+y): case, cavity, what works inside
function openSwitch(x, y, inside, id, pins = 3) {
  const w = 12.8 * s3, h = 6.5 * s3, d = 5.8 * s3, t = 1.6, z = 4.6, Y = y + d, o = [];
  o.push(stand(x - 4, y - 3, w + 8, d + 7));
  o.push(slab(box(x, y, w, d, 0.6), z, h, "hi", { crease: "mid" }));
  const hole = onY(Y + 0.02, x + t, x + w - t, z + t, z + h - t);
  o.push(`<clipPath id="mo-${id}"><path d="${hole}"/></clipPath>`, area("deep", hole));
  o.push(`<g clip-path="url(#mo-${id})">${area("pad2", onX(x + t, y + 2, Y, z + t, z + h - t)) + area("mid", top([[x + t, y + 2], [x + w, y + 2], [x + w, Y], [x + t, Y]], z + t, true)) + L(poly([[x + t, Y, z + t], [x + t, y + 2, z + t], [x + w, y + 2, z + t]]) + poly([[x + t, y + 2, z + t], [x + t, y + 2, z + h]]), { tone: "lo" })}${inside(x, Y, z, w, h)}</g>`);
  o.push(`<path class="kb-cut" fill-rule="evenodd" d="${onY(Y + 0.02, x, x + w, z, z + h)}${hole}"/>`);
  for (let i = 0; i < pins; i++) o.push(wrap("kb-metal", slab(box(x + 4 + i * ((w - 10) / (pins - 1)), Y - 5, 2, 1, 0), 2, z - 2, "hi", { crease: "none" })));
  o.push(wrap("kb-light", slab(box(x + 6.4, y + d / 2 - 3, 6, 6, 0.8), z + h, 3.6, "hi")));
  return card(id, o.join(""));
}
const X3 = 62, Y3 = [-60, -21, 20];
const contact = () => openSwitch(X3, Y3[0], (x, Y, z, w, h) => {
  const y0 = Y - 9, y1 = Y - 3, b = (pts) => wrap("kb-metal", extY([...pts, ...[...pts].reverse().map(([a, c]) => [a, c - 0.7])], y0, y1, { face: "gold" }));
  return b(range(15, (i) => { const t = i / 14; return [x + 5 + t * 23, z + 8 + 3.6 * Math.sin(t * Math.PI) - t * 1.2]; })) + wrap("kb-metal", extY([[x + 3.6, z + 1.6], [x + 5.8, z + 1.6], [x + 5.8, z + 8.6], [x + 3.6, z + 8.6]], y0, y1)) + wrap("kb-metal", extY([[x + 25, z + 1.6], [x + 27, z + 1.6], [x + 27, z + 4], [x + 30, z + 4], [x + 30, z + 5.2], [x + 25, z + 5.2]], y0, y1)) + wrap("kb-light", extY([[x + 8.4, z + h], [x + 11, z + h], [x + 11, z + 11.6], [x + 8.4, z + 11]], y0 + 1, y1 - 1, { face: "hi" })) + wrap("kb-light", extY([[x + 26.2, z + 5.2], [x + 29, z + 5.2], [x + 28.4, z + 6.2], [x + 26.8, z + 6.2]], y0 + 1, y1, { face: "hi" }));
}, "microswitch");
const optical = () => openSwitch(X3, Y3[1], (x, Y, z, w, h) => {
  const y0 = Y - 9, y1 = Y - 2.6;
  return wrap("kb-cap", extY([[x + 3, z + 1.6], [x + 9.4, z + 1.6], [x + 9.4, z + 9], [x + 3, z + 9]], y0, y1)) + `<path class="mo-beam" d="${poly([[x + 9.4, y1 - 2, z + 4.2], [x + 24, y1 - 2, z + 3.6], [x + 24, y1 - 2, z + 7.2], [x + 9.4, y1 - 2, z + 6.2]], true)}"/>` + wrap("kb-cap", extY([[x + 24, z + 1.6], [x + 30.6, z + 1.6], [x + 30.6, z + 9], [x + 24, z + 9]], y0, y1)) + `<path class="kb-hi" d="${onY(y1 + 0.05, x + 8, x + 9.4, z + 4.4, z + 6)}${onY(y1 + 0.05, x + 24, x + 25.2, z + 3.8, z + 7)}"/>` + wrap("kb-light", extY([[x + 11.4, z + h], [x + 11.4, z + 13], [x + 15, z + 11.4], [x + 15, z + 8.4], [x + 18.6, z + 8.4], [x + 18.6, z + 13], [x + 16, z + h]], y0 + 1.6, y1 - 1, { face: "hi" }));
}, "optical-switch", 4);
// the encoder: a disc with 24 windows between two pairs of brushes
function encoder() {
  const cx = X3 + 17, cy = Y3[2] + 8, z = 17, r = 13, o = [stand(X3 - 4, Y3[2] - 3, 43, 24)];
  o.push(slab(box(cx - 15, cy - 7, 30, 8, 0.8), 2, 14, "hi", { crease: "mid" }));
  const face = cy + 5, ring = (q, y = face) => range(56, (i) => [cx + q * Math.cos((i / 56) * 2 * Math.PI), y, z + q * Math.sin((i / 56) * 2 * Math.PI)]);
  o.push(`<path class="iso-shade" data-shade="1" d="${k.pathOf(hull([...ring(r), ...ring(r, face - 2.6)].map(at)), true)}"/>`, `<path class="iso-top" d="${poly(ring(r), true)}"/>`);
  const win = range(24, (i) => { const a = (i / 24) * 2 * Math.PI, b = a + 0.13; return poly([[8.2, a], [11.6, a], [11.6, b], [8.2, b]].map(([q, t]) => [cx + q * Math.cos(t), face + 0.02, z + q * Math.sin(t)]), true); }).join("");
  o.push(area("hole", win), L(win, { tone: "lo" }), L(poly(ring(6.4), true), { tone: "mid" }), area("deep", poly(range(6, (i) => [cx + 3 * Math.cos(i * Math.PI / 3), face + 0.03, z + 3 * Math.sin(i * Math.PI / 3)]), true)), `<path class="iso-line iso-edge" data-tone="hi" d="${k.pathOf(hull([...ring(r), ...ring(r, face - 2.6)].map(at)), true)}"/>`, L(poly(ring(r), true), { tone: "hi" }));
  // two brushes, a quarter of a step apart
  for (const [dx, zz] of [[8.4, 5], [12.6, 6.6]]) o.push(wrap("kb-metal", extY([[cx + dx, 2], [cx + dx + 1.6, 2], [cx + dx + 1.6 - 2.6, z - zz + 3], [cx + dx - 2.6, z - zz + 3]], face + 0.4, face + 2, { face: "gold" })));
  return card("wheel-encoder", o.join(""));
}
const hull = (pts) => { const q = [...pts].sort((a, b) => a[0] - b[0] || a[1] - b[1]), c = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), h = (l) => { const s = []; for (const p of l) { while (s.length > 1 && c(s[s.length - 2], s[s.length - 1], p) <= 0) s.pop(); s.push(p); } return s.slice(0, -1); }; return [...h(q), ...h(q.reverse())]; };
// the signal of a click: closed, bounces, closed for good
const TX = X3 - 2, TY = 60;
function trace() {
  const o = [slab(box(TX - 2, TY - 2, 40, 9, 1), 0, 1.6, "hi", { steps: 3 })], z = 1.65, hi = TY, lo = TY + 5;
  const p = [[0, lo], [9, lo], [9, hi], [11, hi], [11, lo], [12.4, lo], [12.4, hi], [14, hi], [14, lo], [14.8, lo], [14.8, hi], [36, hi]];
  o.push(`<path class="mo-trace" d="${top(p.map(([x, y]) => [TX + x, y]), z)}"/>`);
  return card("click-debounce", o.join(""));
}

// ---------- assemble ----------
board(); parts(); post(-23, 29); post(23, 29); post(0, 52, 8);
const inside = flush();
const BODY = [
  mat(), slide(cable()), slide(card("mouse-shell", shell([SX, 0, 0.6], 1, { wheel: false }))),
  slide(feet() + baseShell() + wires() + inside), rule(), contact(), trace(), optical(), encoder(),
];
const w = [3.7, -33, BT + 6.4];
const PATHS = {
  m01: [[SX - 26, 20, 34], [SX - 8, 20, 40], [SX + 14, 20, 34], [SX + 14, 20, 34, "hide"], [RX + 30, RY, 4, "hide"], [RX + 30, RY, 4], [RX + 35, RY, 4]],
  m02: [[SX, 0, 38], [SX, 0, 56], [0, 0, 56], [0, 2, BT + 3.4], [-8, -5, BT], [-14, -9.7, BT + 1.3]],
  m03: [[20, -44, BT + 22], [20, -44, BT + 8.4], [20, -44, BT + 8.4, "hide"], [X3 + 9, Y3[0] + 8, 30, "hide"], [X3 + 9, Y3[0] + 8, 26], [X3 + 9, Y3[0] + 12, 15], [X3 + 28, Y3[0] + 12, 11], [X3 + 28, Y3[0] + 12, 11, "hide"], [TX, TY + 5, 1.8, "hide"], [TX + 9, TY + 5, 1.8], [TX + 9, TY, 1.8], [TX + 36, TY, 1.8]],
  m04: [[3.7, -33 + 11, BT + 6.4], [3.7, -33, BT + 18], [3.7, -44, BT + 7], w, [10, -33, BT + 11], [10, -33, BT + 11, "hide"], ...range(9, (i) => [X3 + 17 + 10 * Math.cos(2.4 - i * 0.5), Y3[2] + 13.2, 17 + 10 * Math.sin(2.4 - i * 0.5), ...(i ? [] : ["hide"])])],
  m05: [...[...CB].reverse(), [-14, -46, BT + 3], [-13.4, -26, BT + 3.8], [2, -20, BT], [12.6, -10.5, BT + 1.4], [12.6, -3.5, BT + 1.4], [3, 2, BT + 3.4]],
};
write({
  file: "mouse", fig: "Fig 1", title: "La souris ouverte",
  label: "Une souris d'ordinateur démontée, posée sur un tapis. À gauche, sa coque bombée, avec les deux boutons et la fente de la molette. Au milieu, le fond ouvert : une carte électronique porte la molette, deux petits interrupteurs, le capteur et le contrôleur, et le câble part vers l'arrière ; ses patins sont restés sur le tapis, dessous. À droite, trois pièces agrandies et ouvertes : un interrupteur à lame, un interrupteur à lumière et le disque du codeur de la molette. Devant, une règle graduée en millimètres.",
  caption: "Une souris filaire, à l'échelle. Le fond est soulevé au-dessus de ses patins pour qu'on les voie. Les trois modèles de droite sont agrandis près de trois fois ; la petite plaque, tout devant, montre le signal d'un clic, avec ses rebonds. Le repère clair de la règle mesure 5 mm : tout notre geste.",
  body: [`<g class="kb mo">`, ...BODY, `</g>`],
  paths: PATHS,
  readouts: { m01: "5 mm en 50 ms", m02: "une carte, deux puces principales", m03: "0,6 N · 0,3 mm · clic", m04: "24 crans × 15° = 360°", m05: "5 V → 3,3 V et 2 V" },
  holds: { m01: 1.6, m03: 1.2, m04: 1.2 },
  anchors: {
    "mouse-shell": [SX + 6, 26, 36], "mouse-feet": [16, 51, 1.2], "mouse-board": [-20, -21, BT], "sensor-chip": [0, 4, BT + 3.4], "mouse-controller": [-14.3, -9.7, BT + 1.3],
    microswitch: [X3 + 9, Y3[0] + 8, 25.6], "optical-switch": [X3 + 9, Y3[1] + 8, 25.6], "click-debounce": [TX + 26, TY, 1.8], "scroll-wheel": [0, -33, BT + 18], "wheel-encoder": [X3 + 17, Y3[2] + 13, 30], "mouse-cable": CB[42],
  },
  extraLive: `
const slides = [...svg.querySelectorAll('[data-slide]')], v = axisVector(P, [1, 0, 0]);
const set = (s) => slides.forEach((el) => el.setAttribute('transform', s ? 'translate(' + (v[0] * s).toFixed(2) + ' ' + (v[1] * s).toFixed(2) + ')' : ''));
function phaseShow() { set(0); }
function phaseFrame({ index, d, total, calm }) { if (index) return; const t = Math.max(0, Math.min(1, (d / (total || 1) - 0.5) * 2)); set(calm ? 0 : 5 * t * t * (3 - 2 * t)); }
`,
  extraCss: `<style>${CSS}
.hwf-figure .mo-floor{fill:var(--anatomy-shade-2)}
.hwf-figure .kb-pad2{fill:var(--anatomy-shade-2)}
.hwf-figure .mo-hub{fill:var(--anatomy-top)}
.hwf-figure .mo-beam{fill:var(--anatomy-hi);opacity:.55}
.hwf-figure .mo-trace{fill:none;stroke:var(--anatomy-hi);stroke-width:1.5px;stroke-linejoin:round}
.hwf-figure .hwf-card[data-on] .mo-floor,.hwf-figure .hwf-card[data-on] .kb-pad2{fill:var(--anatomy-lit-shade)}
.hwf-figure .hwf-card[data-on] .mo-hub{fill:var(--anatomy-lit-top)}
.hwf-figure .hwf-card[data-on] .mo-beam,.hwf-figure .hwf-card[data-on] .mo-trace{fill:var(--anatomy-lit)}
.hwf-figure .hwf-card[data-on] .mo-trace{fill:none;stroke:var(--anatomy-lit)}
</style>`,
  en: {
    title: "The mouse, opened",
    label: "A computer mouse taken apart on a mat. On the left, its domed shell, with the two buttons and the slot of the wheel. In the middle, the open base: a circuit board carries the wheel, two small switches, the sensor and the controller, and the cable leaves at the back; its feet have stayed on the mat below. On the right, three parts enlarged and cut open: a blade switch, a light switch and the disc of the wheel's encoder. In front, a rule marked in millimetres.",
    caption: "A wired mouse, to scale. The base is raised above its feet so that they can be seen. The three models on the right are enlarged almost three times; the small plate at the very front shows the signal of a click, with its bounces. The pale mark on the rule is 5 mm long: our whole movement.",
    readouts: { m01: "5 mm in 50 ms", m02: "one board, two main chips", m03: "0.6 N · 0.3 mm · click", m04: "24 notches × 15° = 360°", m05: "5 V → 3.3 V and 2 V" },
  },
});
