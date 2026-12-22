// Phase « Du message à l'image » (e20–e25) of the touchscreen page journey, framed by ../journey.mjs.
// Behind, from left to right: the phone standing, its music player lit and the finger over the button; the
// same screen taken apart into the window, the bar and the button, pierced by the touched point; the pictures
// of the app, the status bar and the navigation bar on their way to being laid over one another. In front:
// the touch chip and its wires to the main board, the driver's event, the haptic motor cut open, and the time
// from contact to picture as a ruler, one unit of length for one millisecond.
import { journey } from "../journey.mjs";
import { scene } from "./lib/common.mjs";

const MS = 6.4, LX = 0, LY = 122, TOTAL = 39.4; // the ruler: length of a millisecond, place
const PH = 124, PW = PH * (1080 / 2400), PX = 2, PY = 0, PT = 5; // the phone's screen
const J = await journey({
  page: "touch", phase: "system",
  fit: [[PX - 5, PY + 5, PH + 8], [PX - 5, LY + 12, 0], [LX + TOTAL * MS + 6, LY + 12, 0], [250, 20, PH * 0.72], [LX + TOTAL * MS + 4, LY - 40, 0]],
  azimuth: 66, elevation: 27, width: 760, height: 540, pad: 15,
});
const { k, P, at, S, L, D, poly, card, write, range, wrap, box, slab, cyl, top, outline, area, onX, onY, tube, curve, finger, CSS } = scene(J);

// ---------- a vertical sheet facing the reader, addressed in pixels of the 1080 × 2400 screen ----------
function face(x, y, z, h) {
  const s = h / 2400, p = (u, v) => [x + u * s, y, z + h - v * s];
  const arcPts = (u, v, r, a, b, n = 8) => range(n + 1, (i) => { const t = a + ((b - a) * i) / n; return p(u + r * Math.cos(t), v + r * Math.sin(t)); });
  const rr = (u0, v0, u1, v1, r = 0) => poly(r ? [...arcPts(u1 - r, v0 + r, r, -Math.PI / 2, 0), ...arcPts(u1 - r, v1 - r, r, 0, Math.PI / 2), ...arcPts(u0 + r, v1 - r, r, Math.PI / 2, Math.PI), ...arcPts(u0 + r, v0 + r, r, Math.PI, 1.5 * Math.PI)] : [p(u0, v0), p(u1, v0), p(u1, v1), p(u0, v1)], true);
  const disc = (u, v, r) => poly(arcPts(u, v, r, 0, 2 * Math.PI, 36), true), tri = (...q) => poly(q.map(([u, v]) => p(u, v)), true);
  return { p, rr, disc, tri, s };
}
const f = (cls, d, extra = "") => `<path class="${cls}" d="${d}"${extra}/>`;
const BU = 540, BV = 1950, TU = 569, TV = 1962, BR = 84 * 1.5; // the button is drawn half as large again
// the player: picture, titles, progress; then the bar with its buttons
const artwork = (F) => f("sy-art", F.rr(130, 330, 950, 1150, 30)) + f("sy-sun", F.disc(690, 590, 130)) + f("sy-hill", F.tri([130, 1120], [130, 940], [340, 740], [540, 960], [710, 850], [950, 1040], [950, 1120])) + L(F.rr(130, 330, 950, 1150, 30), { tone: "hi" });
const titles = (F) => f("sy-txt", F.rr(130, 1270, 700, 1330, 20) + F.rr(130, 1385, 500, 1425, 16)) + f("sy-dim", F.rr(130, 1590, 950, 1612)) + f("sy-txt", F.rr(130, 1586, 430, 1616) + F.disc(430, 1601, 26));
const side = (F) => [[250, -1], [830, 1]].map(([c, d]) => f("sy-txt", F.tri([c - d * 46, BV - 52], [c - d * 46, BV + 52], [c + d * 36, BV]) + F.rr(c + d * 40 - 8, BV - 52, c + d * 40 + 8, BV + 52))).join("");
const button = (F, pressed, pause) => { const r = pressed ? BR * 0.86 : BR; return f(pressed ? "sy-down" : "sy-btn", F.disc(BU, BV, r)) + L(F.disc(BU, BV, r), { tone: "hi" }) + f(pressed ? "sy-inklight" : "sy-ink", pause ? F.rr(BU - 48, BV - 58, BU - 14, BV + 58) + F.rr(BU + 14, BV - 58, BU + 48, BV + 58) : F.tri([BU - 38, BV - 62], [BU - 38, BV + 62], [BU + 66, BV])); };
const status = (F) => f("sy-txt", F.rr(90, 70, 230, 112, 10) + F.rr(860, 74, 990, 108, 10) + F.disc(800, 91, 17));
const nav = (F) => f("sy-txt", F.rr(380, 2322, 700, 2338, 8));
const states = (F, name) => `<g data-${name}="0">${button(F, false, false)}</g><g data-${name}="1" display="none">${button(F, true, false)}</g><g data-${name}="2" display="none">${button(F, false, true)}</g>`;

// ---------- the phone, standing ----------
const ph = face(PX, PY + PT, 4, PH);
function phone() {
  const w = PW + 4, h = PH + 4, r = 6, x0 = PX - 2, z0 = 2;
  // the body: a rounded rectangle in the (x, z) plane, extruded along y
  const ring = (g, y) => { const c = [[x0 + w - r, z0 + h - r, 0], [x0 + r, z0 + h - r, 1], [x0 + r, z0 + r, 2], [x0 + w - r, z0 + r, 3]]; return c.flatMap(([a, b, q]) => range(7, (i) => { const t = ((q + i / 6) * Math.PI) / 2; return [a + (r - g) * Math.cos(t), y, b + (r - g) * Math.sin(t)]; })); };
  const front = ring(0, PY + PT), back = ring(0, PY), sil = [];
  for (let i = 0; i < front.length; i++) { const j = (i + 1) % front.length; sil.push(poly([front[i], front[j], back[j], back[i]], true)); }
  return `<g class="iso-solid"><path class="sy-edge" d="${sil.join("")}"/>${L(poly(back, true), { tone: "hi" })}<path class="sy-frame" d="${poly(front, true)}"/>${L(poly(front, true), { tone: "hi" })}<path class="sy-screen" d="${poly(ring(1.6, PY + PT), true)}"/>${L(poly(ring(1.6, PY + PT), true), { tone: "mid" })}</g>`;
}
const PHONE = card("oled-panel", phone() + status(ph) + artwork(ph) + titles(ph) + side(ph) + states(ph, "phone") + nav(ph));
const tp = ph.p(TU, TV);
const FINGER = card("tap-gesture", `<g data-finger>` + finger([tp[0] + 2.5, tp[1] + 7, tp[2] - 5], [0.62, 0.5, -0.34], 0.82, 40) + `</g>`);

// ---------- the hit test: window, bar, button, pierced by one line ----------
const HX = 82, HH = 92, HZ = 12, gap = 15;
const h0 = face(HX, 2, HZ, HH), h1 = face(HX, 2 + gap, HZ, HH), h2 = face(HX, 2 + 2 * gap, HZ, HH);
const HIT = (() => {
  const w = f("sy-sheet", h0.rr(0, 0, 1080, 2400, 90)) + L([h0.rr(130, 330, 950, 1150, 30), h0.rr(130, 1270, 700, 1330, 20), h0.rr(130, 1385, 500, 1425, 16), h0.rr(0, 1740, 1080, 2210, 40)].join(""), { tone: "mid" }) + L(h0.rr(0, 0, 1080, 2400, 90), { tone: "hi" });
  const b = f("sy-sheet", h1.rr(0, 1740, 1080, 2210, 40)) + L([250, 540, 830].map((u) => h1.disc(u, BV, 110)).join(""), { tone: "mid" }) + L(h1.rr(0, 1740, 1080, 2210, 40), { tone: "hi" });
  const c = f("sy-btn", h2.disc(BU, BV, BR)) + L(h2.disc(BU, BV, BR), { tone: "hi" }) + f("sy-ink", h2.tri([BU - 38, BV - 62], [BU - 38, BV + 62], [BU + 66, BV]));
  const foot = L([h0, h1, h2].map((F, i) => { const y = 2 + i * gap; return poly([[HX, y, 0], [HX + 1080 * F.s, y, 0]]); }).join("") + poly([[HX, 2, 0], [HX, 2 + 2 * gap, 0]]) + poly([[HX + 1080 * h0.s, 2, 0], [HX + 1080 * h0.s, 2 + 2 * gap, 0]]), { tone: "lo" });
  const pin = (a, b2) => `<path class="sy-pin" d="${poly([a, b2])}"/>`, q = [h0, h1, h2].map((F) => F.p(TU, TV)), end = [q[2][0], q[2][1] + 16, q[2][2]];
  const dot = (p) => `<path class="sy-dot" d="${k.pathOf(range(14, (i) => at([p[0] + 1.1 * Math.cos((i / 14) * 2 * Math.PI), p[1], p[2] + 1.1 * Math.sin((i / 14) * 2 * Math.PI)])), true)}"/>`;
  return { svg: card("hit-test", foot + w + pin(q[0], q[1]) + dot(q[0]) + b + pin(q[1], q[2]) + dot(q[1]) + c + pin(q[2], end) + dot(q[2])), q, end };
})();

// ---------- the pictures: the app's, the status bar's, the navigation bar's, then the beat ----------
const AX = 150, a0 = face(AX, 2, HZ, HH), a1 = face(AX, 14, HZ, HH), a2 = face(AX, 26, HZ, HH), AZ = 206, z0 = face(AZ, 2, HZ, HH);
const pic = (F) => f("sy-screen", F.rr(0, 0, 1080, 2400, 90)) + L(F.rr(0, 0, 1080, 2400, 90), { tone: "hi" });
const beat = (() => { const o = [], w = 8.3 * 3.1, y = 34; for (let i = 0; i < 4; i++) o.push([AX + i * w, y, 0], [AX + i * w, y, 7], [AX + i * w + 2.6, y, 7], [AX + i * w + 2.6, y, 0]); o.push([AX + 3 * w + 14, y, 0]); return { d: poly(o), at: (i) => [AX + i * w + 1.3, y, 7] }; })();
const FRAME = card("frame-drawing",
  pic(a0) + artwork(a0) + titles(a0) + side(a0) + states(a0, "app") +
  `<path class="sy-pin" d="${[[0, 0], [1080, 0], [0, 190], [1080, 190]].map(([u, v]) => poly([a0.p(u, v), a1.p(u, v)])).join("") + [[0, 2250], [1080, 2250], [0, 2400], [1080, 2400]].map(([u, v]) => poly([a0.p(u, v), a2.p(u, v)])).join("")}"/>` +
  f("sy-sheet", a1.rr(0, 0, 1080, 190, 60)) + L(a1.rr(0, 0, 1080, 190, 60), { tone: "hi" }) + status(a1) + f("sy-sheet", a2.rr(0, 2250, 1080, 2400, 60)) + L(a2.rr(0, 2250, 1080, 2400, 60), { tone: "hi" }) + nav(a2) +
  pic(z0) + status(z0) + artwork(z0) + titles(z0) + side(z0) + states(z0, "app") + nav(z0) +
  `<path class="sy-beat" d="${beat.d}"/>`);

// ---------- the touch chip, its wires, the main board ----------
const BX = 66, BY = 58, BW = 74, BD = 40;
const chipOn = (x, y, w, d, h, z, cls = "") => wrap(cls, slab(box(x, y, w, d, 0.5), z, h, "hi", { crease: "hi", bevel: 0.3 }));
const TOUCH = card("touch-controller", wrap("sy-flex", slab(box(0, 64, 26, 28, 1.5), 0, 0.8, "hi", { crease: "hi" })) + L(range(8, (i) => top([[0, 67 + i * 3.1], [7, 68.6 + i * 2.7]], 0.8)).join(""), { tone: "mid" }) + chipOn(7, 67, 14, 22, 3.4, 0.8, "tc-light") + L(outline(box(9.4, 69.4, 9.2, 17.2, 0.3), 4.2) + k.ring(9, 69, 0.7, 4.2, P, 10), { tone: "mid" }));
const WIRES = (() => {
  const y = [71, 74.5, 78, 81.5], o = y.map((v) => tube([[21, v, 2], [26, v, 1.6], [BX + 8, v, 1.8]], 0.55, { tone: "hi" })).join("");
  const irq = tube([[21, 86.5, 2.4], [27, 86.5, 2.4], [BX + 8, 86.5, 2.6]], 1.05, { tone: "hi" });
  // sixteen bytes on their way, two by two
  const bytes = range(16, (i) => slab(box(30 + (i % 8) * 3.9, i < 8 ? 70 : 77, 3.1, 4.6, 0.3), 2.4, 2.4, "hi", { crease: "hi" })).join("");
  return card("touch-interrupt", o + wrap("tc-light", bytes) + wrap("sy-irq", irq));
})();
const BOARD = (() => {
  const z = 1.6, o = [wrap("sy-board", slab(box(BX, BY, BW, BD, 2), 0, z, "hi", { crease: "hi" }))];
  o.push(L(range(4, (i) => top([[BX + 8, 71 + i * 3.5], [BX + 16, 71 + i * 3.5], [BX + 20, 72 + i * 2.6]], z)).join("") + range(9, (i) => top([[BX + 48, 66 + i * 2.4], [BX + 54, 66 + i * 2.4]], z)).join("") + top([[BX + 8, 86.5], [BX + 20, 86.5]], z), { tone: "mid" }));
  o.push(wrap("tc-metal", slab(box(BX + 5, 69, 4, 20, 0.4), z, 1.6, "hi", { crease: "hi" })));
  for (const [a, b, w, d, h] of [[54, 62, 15, 17, 2.2], [54, 83, 9, 9, 1.8], [66, 83, 5, 5, 1.6], [10, 60.5, 8, 6, 1.6], [22, 60, 8, 5, 1.4]]) o.push(chipOn(BX + a, b, w, d, h, z));
  for (let i = 0; i < 7; i++) o.push(slab(box(BX + 34 + i * 2.6, 60.4, 1.6, 2.4, 0), z, 1, "mid"));
  for (const [a, b] of [[3, 61], [BW - 3, BY + BD - 3]]) o.push(area("hole", k.ring(BX + a, b < 60 ? b : b, 1.2, z, P, 14)), L(k.ring(BX + a, b, 1.2, z, P, 14), { tone: "hi" }));
  // the processor, its lid cut back over the cores
  const sx = BX + 20, sy = 67, s = 27;
  o.push(slab(box(sx, sy, s, s - 1, 0.8), z, 2, "hi", { crease: "hi" }), wrap("sy-die", slab(box(sx + 3, sy + 3, s - 6, s - 7, 0.3), z + 2, 0.9, "hi", { crease: "hi" })));
  const zc = z + 2.9, cores = range(8, (i) => [sx + 4.4 + (i % 4) * 4.7, sy + 4.4 + Math.floor(i / 4) * 4.6]);
  o.push(cores.slice(0, 7).map(([a, b]) => slab(box(a, b, 3.9, 3.8, 0.2), zc, 0.6, "hi", { crease: "mid" })).join(""), slab(box(sx + 4.4, sy + 14.4, 18, 6.6, 0.2), zc, 0.6, "hi", { crease: "mid" }), L(range(8, (i) => top([[sx + 6.4 + i * 2, sy + 14.4], [sx + 6.4 + i * 2, sy + 21]], zc + 0.6)).join(""), { tone: "lo" }));
  const [cx, cy] = cores[7], core = wrap("tc-light", slab(box(cx, cy, 3.9, 3.8, 0.2), zc, 0.6, "hi", { crease: "hi" }));
  // the event: a small sheet that rises from the core running the driver
  const e = (() => { const w = 26, h = 19, x = cx - 9, y = cy + 1.9, zb = 17, q = (a, b) => [x + a, y, zb + h - b], rect = (a, b, c, d) => poly([q(a, b), q(c, b), q(c, d), q(a, d)], true); return f("sy-sheet sy-event", rect(0, 0, w, h)) + L(rect(0, 0, w, h), { tone: "hi" }) + f("sy-dim", range(5, (i) => rect(2, 2.2 + i * 3.2, 7.5, 3.9 + i * 3.2)).join("")) + f("sy-txt", [6, 4, 11, 13, 5].map((n, i) => rect(10, 2.2 + i * 3.2, 10 + n, 3.9 + i * 3.2)).join("")) + `<path class="sy-pin" d="${poly([[cx + 1, cy + 1.9, zc + 0.6], [x + w / 2 - 3, y, zb]])}${poly([[cx + 3, cy + 1.9, zc + 0.6], [x + w / 2 + 3, y, zb]])}"/>`; })();
  return { svg: card("main-board", o.join("")) + card("touch-driver", core + e), core: [cx + 2, cy + 1.9, zc + 0.6], ev: [cx + 4, cy + 1.9, 36] };
})();

// ---------- the haptic motor, cut open ----------
const MX = 166, MY = 68;
const MOTOR = (() => {
  const w = 58, d = 26, h = 11, o = [], t = 1.6, z = 1.6;
  o.push(wrap("tc-metal", slab(box(MX, MY, w, d, 2), 0, z, "hi", { crease: "hi" })), wrap("tc-metal", slab(box(MX, MY, w, t, 0), z, h - z, "hi", { crease: "hi" })), wrap("tc-metal", slab(box(MX, MY + t, t, d - t, 0), z, h - z, "hi", { crease: "hi" })));
  // the flat coil under the mass, seen at both ends of its travel
  o.push(L(range(5, (i) => outline({ x: MX + 14 + i, y: MY + 5 + i, w: 30 - 2 * i, d: 17 - 2 * i, r: 5 - i * 0.8 }, z + 0.4, 5)).join(""), { tone: "hi" }));
  const spring = (x0, x1, y) => { const n = 7; return L(poly(range(n * 2 + 1, (i) => [x0 + ((x1 - x0) * i) / (n * 2), y + (i % 2 ? 2.6 : -2.6), 6])), { tone: "hi" }); };
  o.push(spring(MX + t, MX + 15, MY + 8), spring(MX + t, MX + 15, MY + 18));
  const mass = wrap("tc-light", slab(box(MX + 15, MY + 3.4, 28, 19, 0.6), 4, 6, "hi", { crease: "hi" })) + wrap("tc-metal", slab(box(MX + 19, MY + 5.6, 8.6, 14.6, 0.3), 10, 0.8, "hi", { crease: "hi" }) + slab(box(MX + 30.4, MY + 5.6, 8.6, 14.6, 0.3), 10, 0.8, "hi", { crease: "hi" }));
  o.push(`<g data-mass>${mass}</g>`, spring(MX + 43, MX + w - t, MY + 8), spring(MX + 43, MX + w - t, MY + 18));
  o.push(wrap("tc-metal", slab(box(MX + w - t, MY + t, t, d - t, 0), z, h - z, "hi", { crease: "hi" })), wrap("tc-metal", slab(box(MX + 6, MY + d, 16, 7, 0.6), 0, 0.8, "hi", { crease: "hi" })), area("pad", outline(box(MX + 8, MY + d + 2.4, 5, 3.4, 0.4), 0.8) + outline(box(MX + 15, MY + d + 2.4, 5, 3.4, 0.4), 0.8)));
  return card("haptic-motor", o.join(""));
})();

// ---------- the ruler: 39.4 ms from contact to picture ----------
const parts = [[2.1, 0, 5], [4.2, 0, 7], [4.2, 0, 7], [0.2, 1, 12], [1, 2, 12], [4.2, 3, 5], [8.3, 3, 9], [8.3, 3, 9], [6.8, 4, 7], [0.1, 4, 11]];
const RULER = (() => {
  const o = [slab(box(LX - 3, LY - 3, TOTAL * MS + 6, 14, 1.6), 0, 2, "hi", { crease: "hi" })], at0 = [];
  let t = 0;
  for (const [ms, g, h] of parts) { at0.push(LX + (t + ms / 2) * MS); o.push(wrap(`sy-t${g}`, slab(box(LX + t * MS + (ms > 1 ? 0.25 : 0), LY, ms * MS - (ms > 1 ? 0.5 : 0), 5.6, 0), 2, h, "hi", { crease: "hi" }))); t = Math.round((t + ms) * 10) / 10; }
  if (t !== TOTAL) console.warn("the ruler adds up to", t);
  o.push(L(range(40, (i) => top([[LX + i * MS, LY + 10.4], [LX + i * MS, LY + (i % 5 ? 9 : 7)]], 2)).join(""), { tone: "hi" }));
  return { svg: card("latency-budget", o.join("")), at0 };
})();

const halo = [[PX - 3, PY, PW + 6, 8], [0, 64, 26, 28], [BX, BY, BW, BD], [MX, MY, 58, 33], [LX - 3, LY - 3, TOTAL * MS + 6, 14]].map(([x, y, w, d]) => k.haloOf({ x, y, w, d, r: 2 }, 0, 8, P)).join("");
const BODY = [`<path class="iso-halo" d="${halo}"/>`, PHONE, HIT.svg, FRAME, FINGER, TOUCH, WIRES, BOARD.svg, MOTOR, RULER.svg];
write({
  file: "system", fig: "Fig 5", title: "Du message à l'image",
  label: "Au fond, un téléphone debout affiche un lecteur de musique, un doigt devant le bouton lecture. À côté, le même écran séparé en trois feuilles, fenêtre, barre et bouton, traversées par une même ligne. Plus à droite, l'image de l'application avec deux bandeaux qui viennent s'y poser, puis l'image finie. Devant, une petite puce reliée par des fils à une carte où un processeur montre ses cœurs, un moteur ouvert avec sa masse entre deux ressorts, et une longue règle faite de blocs de longueurs différentes.",
  caption: "Le trajet du message. Au fond : le téléphone, la recherche du bouton, l'assemblage de l'image. Devant : la puce tactile et ses fils, la carte principale, le moteur haptique. La règle porte 39,4 millisecondes, une graduation par milliseconde : d'abord la détection, puis deux tranches très fines pour le message et la recherche du bouton, l'image, enfin la dalle.",
  body: [`<g class="sy">`, ...BODY, `</g>`],
  paths: {
    e20: [[21, 86.5, 4], [BX + 8, 86.5, 4], [BX + 9, 78, 4], [30, 78, 5], [BX + 8, 78, 4], [BX + 20, 80, 4]],
    e21: [[BX + 20, 80, 5], BOARD.core, [BOARD.core[0], BOARD.core[1], 17], BOARD.ev],
    e22: [HIT.end, HIT.q[2], HIT.q[1], HIT.q[0]],
    e23: [beat.at(0), a0.p(BU, BV), a0.p(540, 1200), a1.p(540, 95), beat.at(1), z0.p(540, 400), z0.p(BU, BV), beat.at(2)],
    e24: [ph.p(540, 40), ph.p(540, 900), ph.p(BU, BV), ph.p(BU, BV)],
    e25: [tp, [tp[0] + 4, tp[1] + 10, tp[2] - 3], [MX + 29, MY + 12, 11], [MX + 25, MY + 12, 11], [MX + 33, MY + 12, 11], [MX + 29, MY + 12, 11]],
  },
  readouts: { e20: "≈ 0,2 ms", e21: "doigt 0, posé, 569, 1 962", e22: "à 31 pixels du centre", e23: "4,2 + 8,3 + 8,3 = 20,8 ms", e24: "total ≈ 39 ms", e25: "au lever du doigt" },
  holds: { e20: 1.3, e23: 1.6 },
  anchors: {
    "touch-controller": [12, 74, 4.2], "touch-interrupt": [46, 80, 5], "main-board": [BX + 62, 70, 3.8], "touch-driver": BOARD.ev, "hit-test": h2.p(BU, BV - BR), "frame-drawing": a0.p(540, 330), "oled-panel": ph.p(540, 700),
    "latency-budget": [RULER.at0[6], LY + 3, 11], "tap-gesture": [tp[0] + 32, tp[1] + 28, tp[2] - 18], "haptic-motor": [MX + 29, MY + 12, 11],
  },
  extraLive: `
const groups = ['phone', 'app'].map((n) => [...svg.querySelectorAll('[data-' + n + ']')].map((g) => [g, Number(g.getAttribute('data-' + n))])), mass = svg.querySelector('[data-mass]'), tip = svg.querySelector('[data-finger]');
// the finger leaves the glass at the last step
const lift = (q) => { if (q > 0) tip.setAttribute('transform', 'translate(' + (q * 20).toFixed(1) + ' ' + (q * 26).toFixed(1) + ')'); else tip.removeAttribute('transform'); };
const now = [0, 0];
const set = (n, v) => { if (now[n] === v) return; now[n] = v; groups[n].forEach(([g, s]) => { if (s === v) g.removeAttribute('display'); else g.setAttribute('display', 'none'); }); };
function phaseShow(index) { set(0, index === 5 ? 2 : index === 4 ? 1 : 0); set(1, index === 5 ? 2 : index >= 3 ? 1 : 0); mass.removeAttribute('transform'); lift(index === 5 ? 1 : 0); }
function phaseFrame({ index, d, total, calm }) {
  if (calm) return phaseShow(index);
  const t = d / (total || 1);
  set(0, index === 5 ? (t < 0.12 ? 1 : 2) : index === 4 && t > 0.55 ? 1 : 0);
  set(1, index === 5 ? 2 : index === 4 || (index === 3 && t > 0.12) ? 1 : 0);
  lift(index === 5 ? Math.min(1, t / 0.2) : 0);
  // three swings of the mass, slowed down about forty times
  const s = index === 5 && t > 0.45 && t < 0.8 ? Math.sin(((t - 0.45) / 0.35) * 6 * Math.PI) * (1 - (t - 0.45) / 0.35) * 5 : 0;
  mass.setAttribute('transform', 'translate(' + (s * ${((at([10, 0, 0])[0] - at([0, 0, 0])[0]) / 10).toFixed(3)}).toFixed(2) + ' ' + (s * ${((at([10, 0, 0])[1] - at([0, 0, 0])[1]) / 10).toFixed(3)}).toFixed(2) + ')');
}
`,
  extraCss: `<style>${CSS}
.hwf-figure .sy-edge{fill:color-mix(in srgb,var(--anatomy-top) 62%,var(--anatomy-hi))}
.hwf-figure .sy-frame{fill:color-mix(in srgb,var(--anatomy-top) 74%,var(--anatomy-hi))}
.hwf-figure .sy-screen{fill:var(--anatomy-top)}
.hwf-figure .sy-art{fill:color-mix(in srgb,var(--anatomy-blue) 62%,var(--anatomy-top))}
.hwf-figure .sy-sun{fill:color-mix(in srgb,var(--anatomy-red) 60%,var(--anatomy-hi))}
.hwf-figure .sy-hill{fill:color-mix(in srgb,var(--anatomy-blue) 34%,var(--anatomy-shade-2))}
.hwf-figure .sy-txt,.hwf-figure .sy-btn,.hwf-figure .sy-inklight{fill:var(--anatomy-hi)}
.hwf-figure .sy-dim{fill:var(--anatomy-lo)}
.hwf-figure .sy-ink{fill:var(--anatomy-shade-0)}
.hwf-figure .sy-down{fill:var(--anatomy-lo)}
.hwf-figure .sy-sheet{fill:color-mix(in srgb,var(--anatomy-top) 60%,var(--anatomy-hi));fill-opacity:.36}
.hwf-figure .sy-event{fill:var(--anatomy-top);fill-opacity:.9}
.hwf-figure .sy-pin{fill:none;stroke:var(--anatomy-mid);stroke-width:1px;stroke-dasharray:2.5 2.5}
.hwf-figure .sy-dot{fill:var(--anatomy-red);stroke:var(--anatomy-hi);stroke-width:.6px}
.hwf-figure .sy-beat{fill:none;stroke:var(--anatomy-hi);stroke-width:1.4px;stroke-linejoin:round}
.hwf-figure .sy-flex .iso-top{fill:color-mix(in srgb,var(--anatomy-top) 84%,var(--anatomy-hi))}
.hwf-figure .sy-board .iso-top{fill:var(--anatomy-shade-3)}
.hwf-figure .sy-die .iso-top{fill:color-mix(in srgb,var(--anatomy-top) 86%,var(--anatomy-blue))}
.hwf-figure .sy-irq .iso-top{fill:color-mix(in srgb,var(--anatomy-top) 20%,var(--anatomy-hi))}
${[["green", 46], ["hi", 80], ["hi", 80], ["blue", 58], ["red", 46]].map(([c, n], i) => `.hwf-figure .sy-t${i} .iso-top,.hwf-figure .sy-t${i} .iso-shade[data-shade]{fill:color-mix(in srgb,var(--anatomy-${c}) ${n}%,var(--anatomy-top))}
.hwf-figure .sy-t${i} .iso-shade[data-shade="0"],.hwf-figure .sy-t${i} .iso-shade[data-shade="1"]{fill:color-mix(in srgb,var(--anatomy-${c}) ${n - 18}%,var(--anatomy-shade-2))}
.hwf-figure .hwf-card[data-on] .sy-t${i} .iso-top,.hwf-figure .hwf-card[data-on] .sy-t${i} .iso-shade[data-shade]{fill:color-mix(in srgb,var(--anatomy-${c}) ${n + 16}%,var(--anatomy-lit-top))}`).join("\n")}
.hwf-figure .hwf-card[data-on] .sy-edge,.hwf-figure .hwf-card[data-on] .sy-frame{fill:var(--anatomy-lit-top)}
.hwf-figure .hwf-card[data-on] .sy-screen{fill:var(--anatomy-lit-shade)}
.hwf-figure .hwf-card[data-on] .sy-sheet{fill:var(--anatomy-lit-top);fill-opacity:.6}
.hwf-figure .hwf-card[data-on] .sy-pin,.hwf-figure .hwf-card[data-on] .sy-beat{stroke:var(--anatomy-lit)}
</style>`,
  en: {
    title: "From the message to the picture",
    label: "At the back, a phone standing up shows a music player, with a finger in front of the play button. Beside it, the same screen separated into three sheets, window, bar and button, pierced by a single line. Further right, the app's picture with two strips about to settle on it, then the finished picture. In front, a small chip joined by wires to a board where a processor shows its cores, an open motor with its mass between two springs, and a long ruler made of blocks of different lengths.",
    caption: "The message on its way. At the back: the phone, the search for the button, the assembly of the picture. In front: the touch chip and its wires, the main board, the haptic motor. The ruler covers 39.4 milliseconds, one mark per millisecond: first detection, then two very thin slices for the message and the search for the button, the picture, and finally the panel.",
    readouts: { e20: "≈ 0.2 ms", e21: "finger 0, down, 569, 1,962", e22: "31 pixels from the centre", e23: "4.2 + 8.3 + 8.3 = 20.8 ms", e24: "total ≈ 39 ms", e25: "when the finger lifts" },
  },
});
