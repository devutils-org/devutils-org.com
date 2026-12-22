// Phase « Du convertisseur à la prise » (s16–s20) of the sound card page journey, framed by ../journey.mjs.
// The object: the analogue corner of the board, enlarged and opened: the filter at the back, the potentiometer
// without its front cover (carbon horseshoe, collector, wiper), the amplifier, the relay without its cover,
// the headphone socket cut at mid-height with the plug lying in it. On the right, an oscilloscope probes the
// output of the filter; its screen shows a detail magnified until the last bits appear.
import { journey } from "../journey.mjs";
import { scene } from "./lib/common.mjs";

const W = 150, H = 112;
const SO = { x: 178, y: 0, w: 104, d: 44, z: 66 }; // oscilloscope
const J = await journey({
  page: "audio", phase: "analog",
  fit: [[-3, H + 2, -6], [-3, -3, 0], [SO.x + SO.w + 2, SO.y + SO.d, -4], [SO.x + SO.w, SO.y, SO.z + 6], [SO.x, SO.y, SO.z + 6], [112, 176, -6]],
  azimuth: 60, elevation: 40, width: 760, height: 478, pad: 14,
});
const { k, P, at, S, L, D, poly, card, write, range, wrap, box, slab, cyl, top, outline, area, onX, onY, tube, curve, painter, lathe, lie, discY, chip, smd, can, CSS } = scene(J);
const { put, flush } = painter("analog");
const B = (x, y, w, d, z0, z1, svg) => put([x, x + w, y, y + d, z0, z1], svg);
const arcY = (cx, cz, r, y, a, b, n = 40) => range(n + 1, (i) => { const t = a + ((b - a) * i) / n; return [cx + r * Math.cos(t), y, cz + r * Math.sin(t)]; });

// ---------- board ----------
const OPA = { x: 32, y: 10, w: 15, d: 17 }, LOOP = [82, 20], POT = { x: 36, z: 24, r: 21, y: 84 }, AMP = [71, 48, 15], REL = { x: 66, y: 76, w: 24, d: 26 };
const JX = 118, JZ = 15, JK = { x: 98, y: 32, w: 40, d: 76 };
function board() {
  const pcb = { x: 0, y: 0, w: W, d: H, r: 2.5 }, tr = [], sig = [];
  for (const y of [15, 21]) sig.push(top([[0, y], [31, y]], 0));
  sig.push(top([[48, 18], [55, 18]], 0), top([[70, 20], [82, 20], [82, 34], [60, 40], [54, 48], [50, 62]], 0));
  sig.push(top([[36, 88], [36, 100], [62, 100], [62, 58], [70, 58]], 0), top([[87, 53], [92, 53], [92, 72], [80, 74], [80, 78]], 0), top([[90, 92], [94, 92], [94, 54], [98, 54]], 0));
  for (const i of range(4)) tr.push(top([[104 + i * 3, 0], [104 + i * 3, 8 + i * 2], [146 - i * 2, 8 + i * 2 + 6], [146 - i * 2, 30]], 0));
  tr.push(top([[0, 36], [22, 36], [26, 40], [58, 40]], 0), top([[142, 40], [142, 104]], 0), top([[145, 40], [145, 104]], 0));
  const via = range(46, (i) => at([4 + ((i * 41) % 143), 4 + ((i * 29) % 105), 0]));
  const holes = [[6, 6], [W - 6, 6]].map(([x, y]) => area("tin", k.ring(x, y, 4, 0, P, 22)) + area("hole", k.ring(x, y, 2.2, 0, P, 18))).join("");
  return `<path class="iso-halo" d="${k.haloOf(pcb, -10, 5, P)}"/>` + wrap("au-board", slab(pcb, -4, 4, "hi", { steps: 5, crease: "mid" })) + L(tr.join(""), { tone: "lo" }) + D(via, { size: 0.7, tone: "lo" }) + `<path class="au-track" d="${sig.join("")}"/>` + holes;
}

// ---------- filter ----------
function filter() {
  const c = (s) => card("analog-filter", s);
  B(OPA.x - 1.2, OPA.y - 0.2, OPA.w + 2.4, OPA.d + 0.4, 0, 5, c(chip(OPA.x, OPA.y, OPA.w, OPA.d, 0, 4.4, { pins: 4, bevel: 0.7 })));
  for (const y of [15, 21]) B(16, y - 2, 7, 4, 0, 2, c(smd(19.5, y, 0, "x", 3.2, "res")));
  B(34, 2, 8, 5, 0, 3, c(smd(38, 4.4, 0, "x", 3.6)));
  B(34, 30, 8, 5, 0, 3, c(smd(38, 32.4, 0, "x", 3.6)));
  for (const y of [6, 19]) B(55, y, 15, 9, 0, 13, c(wrap("au-light", slab(box(55, y, 15, 9, 0.8), 0, 13, "hi", { bevel: 0.8 })) + L(poly([[55, y + 9, 2.4], [70, y + 9, 2.4]]), { tone: "lo" })));
  for (const [x, y, q, h] of [[7.4, 92, 7.1, 20], [24.5, 103, 5.6, 15]]) B(x - q * 1.03, y - q * 1.03, q * 2.06, q * 2.06, 0, h, card("smoothing-capacitors", can(x, y, 0, q, h)));
  // test loop where the probe hangs
  B(LOOP[0] - 3, LOOP[1] - 1, 6, 2, 0, 7, c(`<path class="au-we2" d="${poly(range(13, (i) => [LOOP[0] - 2.6 * Math.cos((i / 12) * Math.PI), LOOP[1], 6.4 * Math.sin((i / 12) * Math.PI)]))}"/><path class="au-w2" d="${poly(range(13, (i) => [LOOP[0] - 2.6 * Math.cos((i / 12) * Math.PI), LOOP[1], 6.4 * Math.sin((i / 12) * Math.PI)]))}"/>`));
}

// ---------- potentiometer, front cover removed ----------
const A_LOW = (150 * Math.PI) / 180, A_MAX = (-45 * Math.PI) / 180, A_MIN = (225 * Math.PI) / 180;
const WIPER_SRC = `(a, at) => {
  const c = Math.cos(a), s = Math.sin(a), Y = ${POT.y + 1.6}, pt = (r, o) => at([${POT.x} + r * c - o * s, Y, ${POT.z} + r * s + o * c]);
  const j = (l) => 'M' + l.map((p) => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join('L') + 'Z';
  return '<path class="au-wiper" d="' + j([pt(3, -3.4), pt(11.6, -2.2), pt(11.6, -3.4), pt(18.4, -3.4), pt(18.4, 3.4), pt(11.6, 3.4), pt(11.6, 2.2), pt(3, 3.4)]) + '"/><path class="au-wslot" d="' + j([pt(12.4, -0.5), pt(18.4, -0.5), pt(18.4, 0.5), pt(12.4, 0.5)]) + '"/>';
}`;
const wiper = new Function("return " + WIPER_SRC)();
function pot() {
  const { x, z, r, y } = POT, c = (s) => card("volume-pot", s);
  const band = (r0, r1, a, b) => poly([...arcY(x, z, r1, y, a, b), ...arcY(x, z, r0, y, b, a)], true);
  const foot = (u, i) => area("tin", poly([[u - 1.6, y + 0.5, 6], [u + 1.6, y + 0.5, 6], [u + 1.6, y + 0.5, 0], [u - 1.6, y + 0.5, 0]], true));
  B(x - r, y - 24, 2 * r, 24, 0, z + r, c(
    lie(x, z, [[r, y - 24], [r, y - 14]], { cls: "au-iron", n: 60 }) + lie(x, z, [[r - 3, y - 14], [r - 3, y - 11]], { cls: "au-iron", n: 48 }) + lie(x, z, [[r, y - 11], [r, y]], { cls: "au-iron", n: 60 })
    + area("plate", discY(x, z, r - 1.6, y, 60)) + L(discY(x, z, r - 1.6, y, 60), { tone: "mid" })
    + `<path class="au-carbon" d="${band(12.6, 17.4, A_MIN, A_MAX)}"/>` + area("tin", band(6.4, 8.6, 0, 2 * Math.PI - 0.001))
    + area("tin", band(12.4, 17.6, A_MIN, A_MIN - 0.16) + band(12.4, 17.6, A_MAX + 0.16, A_MAX)) + [x - 11, x, x + 11].map(foot).join("")
    + `<g data-wiper="">${wiper(A_LOW, at)}</g>`));
  B(x - 4, y, 8, 15, z - 4, z + 4, c(lie(x, z, [[4, y + 1.6], [4, y + 14], [3.4, y + 15]], { cls: "au-alu", n: 32 }) + L(poly([[x, y + 15, z - 3.4], [x, y + 15, z + 3.4]]), { tone: "lo" })));
}

// ---------- amplifier, relay ----------
function amp() {
  const [x, y, s] = AMP;
  B(x - 1.2, y - 0.2, s + 2.4, s + 0.4, 0, 4, card("headphone-amp", chip(x, y, s, s, 0, 3.4, { pins: 7, bevel: 0.6 }) + area("tin", outline(box(x + 4, y + 4, s - 8, s - 8, 0.6), 3.55))));
  for (const v of [44, 51]) B(88.6, v - 2, 5, 4, 0, 2, card("output-impedance headphone-amp", smd(91, v, 0, "x", 2.2, "res")));
  for (const u of [68, 74, 80]) B(u - 1.6, 39, 3.2, 5, 0, 2.4, card("headphone-amp", smd(u, 41.4, 0, "y", 2.2)));
}
function relay() {
  const { x, y, w, d } = REL, cx = x + 8.6, cy = y + d / 2, c = (s) => card("output-relay", s);
  const base = wrap("au-dark", slab({ ...REL, r: 1 }, 0, 4, "hi", { steps: 3, bevel: 0.5 }));
  const yoke = wrap("au-metal", slab(box(x + 1, y + 2, w - 3, 2.2, 0.2), 4, 19, "hi"));
  const coil = lathe(cx, cy + 1, [[7.8, 4], [7.8, 5.4]], { cls: "au-light2", n: 36 }) + lathe(cx, cy + 1, [[6.6, 5.4], [6.6, 18]], { cls: "au-copper", n: 40 }) + L(range(10, (i) => k.sideArc(cx, cy + 1, 6.6, 6.6 + i * 1.2, P, 26)).join(""), { tone: "lo" }) + lathe(cx, cy + 1, [[7.8, 18], [7.8, 19.2]], { cls: "au-light2", n: 36 }) + lathe(cx, cy + 1, [[2.6, 19.2], [2.6, 20.4]], { cls: "au-alu", n: 24 });
  const fixed = [cy - 3, cy + 5].map((v) => wrap("au-gold", slab(box(x + 18.4, v - 1.6, 3.2, 3.2, 0.3), 4, 14, "hi") + cyl(x + 20, v, 1.4, 18, 1, "hi", { steps: 14 }))).join("");
  const arm = `<g data-arm="" transform="translate(0 -3)">` + wrap("au-metal", slab(box(x + 1, y + 2, 15, d - 5, 0.6), 21.6, 1.4, "hi", { steps: 3 })) + [cy - 3, cy + 5].map((v) => wrap("au-gold", slab(box(x + 14, v - 1.5, 8.4, 3, 0.8), 21.4, 0.7, "hi", { steps: 3 }))).join("") + "</g>";
  B(x, y, w, d, 0, 25, c(base + yoke + coil + fixed + arm));
}

// ---------- socket cut at mid-height, plug ----------
const PS = 2.35, PY = 41, py = (d) => PY + d * PS, pr = (l) => l.map(([r, d]) => [r * PS, py(d)]);
const strip = (pts, z, h) => { // a thin blade bent in plan, stood on its edge
  const seg = pts.slice(0, -1).map((p, i) => [p, pts[i + 1]]).sort((a, b) => k.depthOf([(a[0][0] + a[1][0]) / 2, (a[0][1] + a[1][1]) / 2, 0], P) - k.depthOf([(b[0][0] + b[1][0]) / 2, (b[0][1] + b[1][1]) / 2, 0], P));
  const rim = top(pts, z + h);
  return seg.map(([p, q]) => `<path class="au-blade" d="${poly([[...p, z], [...q, z], [...q, z + h], [...p, z + h]], true)}"/>`).join("") + `<path class="au-we2" d="${rim}"/><path class="au-w2" d="${rim}"/>`;
};
function socket() {
  const { x, y, w, d } = JK, c = (s) => card("headphone-jack", s), dark = (s) => wrap("au-shell", s);
  const inX = [x + 3.4, x + w - 3.4], blade = (side, v, reach) => { const e = side < 0 ? inX[0] + 1 : inX[1] - 1, m = -side, to = JX + side * reach; return strip([[e, v - 11], [e, v - 8], [e + (to - e) * 0.6, v - 3.4], [to, v], [e + (to - e) * 0.62, v + 3.2]], 5, 13); };
  const plug = lie(JX, JZ, pr([[0.6, 0], [2.6, 1.6], [3.1, 3.4], [2, 5.6], [2.2, 7], [3.17, 7.4], [3.17, 9.4]]), { cls: "au-gold", n: 36 }) + lie(JX, JZ, pr([[3.1, 9.4], [3.1, 10.4]]), { cls: "au-g0", n: 36 }) + lie(JX, JZ, pr([[3.17, 10.4], [3.17, 15]]), { cls: "au-gold", n: 36 }) + lie(JX, JZ, pr([[3.1, 15], [3.1, 16]]), { cls: "au-g0", n: 36 }) + lie(JX, JZ, pr([[3.17, 16], [3.17, 31]]), { cls: "au-gold", n: 36 });
  const floor = dark(slab(box(x, y, w, d, 0.6), 0, 3, "hi")), backW = dark(slab(box(x, y, w, 4, 0.4), 3, JZ - 3, "hi")), left = dark(slab(box(x, y + 4, 3.4, d - 4, 0.2), 3, JZ - 3, "hi")), right = dark(slab(box(x + w - 3.4, y + 4, 3.4, d - 4, 0.2), 3, JZ - 3, "hi"));
  const front = dark(slab(box(x + 3.4, y + d - 4, 8.6, 4, 0.1), 3, JZ - 3, "hi") + slab(box(x + w - 12, y + d - 4, 8.6, 4, 0.1), 3, JZ - 3, "hi"));
  // the lower half of the threaded nose
  const nose = range(3, (i) => { const y0 = y + d + i * 2, R = i % 2 ? 11.6 : 12.4, a = arcY(JX, JZ, R, y0 + 2, Math.PI, 2 * Math.PI, 24), b = arcY(JX, JZ, R, y0, 2 * Math.PI, Math.PI, 24); return `<path class="au-nose" d="${poly([...a, ...b], true)}"/>`; }).join("") + `<path class="au-nose f" d="${poly([...arcY(JX, JZ, 12.4, y + d + 6, Math.PI, 2 * Math.PI, 24), ...arcY(JX, JZ, 8.2, y + d + 6, 2 * Math.PI, Math.PI, 24)], true)}"/>`;
  const handle = lie(JX, JZ, [[8.6, 116], [11, 117.5], [11, 120], [10.4, 120.6], [10.4, 150], [7.4, 158]], { cls: "au-iron", n: 48 });
  const cable = tube(curve([[JX, 157, JZ], [JX - 1, 168, 11], [JX - 12, 178, 3], [JX - 34, 178, -4], [JX - 56, 166, -4]], 10), 3.4, { tone: "hi", end: true });
  B(x, y, w, d + 60, 0, 28, c(floor + backW + left + blade(-1, py(6), 5.2) + blade(-1, py(24), 8.2)) + c(nose + plug + front + blade(1, py(12.6), 8.2) + right + handle + cable));
}

// ---------- oscilloscope and its probe ----------
const SC = { x0: SO.x + 7, x1: SO.x + 71, z0: 14, z1: 58, y: SO.y + SO.d }, sx = (t) => SC.x0 + 1.5 + t * (SC.x1 - SC.x0 - 3), STEP = 1.28, zc = (SC.z0 + SC.z1) / 2;
const NSTEP = 12, stair = [];
range(NSTEP + 1, (i) => { const t0 = i / (NSTEP + 1), t1 = (i + 1) / (NSTEP + 1), z = zc + (i - NSTEP / 2) * STEP; stair.push([sx(t0), SC.y, z], [sx(t1), SC.y, z]); });
const rnd = ((s) => () => (s = (s * 16807) % 2147483647) / 2147483647)(4177), gauss = () => { let v = 0; for (let i = 0; i < 6; i++) v += rnd(); return (v - 3) * 1.41; };
const NOISE = range(3, () => range(150, (i) => gauss()));
const trace = (n) => poly(range(150, (i) => { const t = i / 149; return [sx(t), SC.y, Math.max(SC.z0 + 1, Math.min(SC.z1 - 1, zc + (t - 0.5) * NSTEP * STEP + NOISE[n][i] * 5.9 * STEP))]; }));
function scope() {
  const { x, y, w, d, z } = SO, Y = y + d, plan = { x, y, w, d, r: 3 };
  const grid = range(7, (i) => { const u = SC.x0 + ((i + 1) * (SC.x1 - SC.x0)) / 8; return poly([[u, Y, SC.z0], [u, Y, SC.z1]]); }).join("") + range(5, (i) => { const v = SC.z0 + ((i + 1) * (SC.z1 - SC.z0)) / 6; return poly([[SC.x0, Y, v], [SC.x1, Y, v]]); }).join("");
  const knob = (u, v, r) => lie(u, v, [[r, Y], [r, Y + 4], [r - 0.8, Y + 5]], { cls: "au-alu", n: 32 });
  const btn = range(8, (i) => onY(Y, x + 75.5 + (i % 4) * 6.4, x + 80 + (i % 4) * 6.4, 26 + Math.floor(i / 4) * 5, 29 + Math.floor(i / 4) * 5)).join("");
  const c = (s) => card("noise-floor bit-depth", s);
  return `<path class="iso-halo" d="${k.haloOf(plan, -8, 5, P)}"/>` + [[x + 8, Y - 8], [x + w - 14, Y - 8]].map(([u, v]) => wrap("au-dark", slab(box(u, v, 7, 5, 1), -4, 5, "mid"))).join("")
    + c(wrap("au-light", slab(plan, 1, z - 1, "hi", { steps: 5, bevel: 1 })) + `<path class="au-screen" d="${onY(Y, SC.x0, SC.x1, SC.z0, SC.z1)}"/>` + L(grid, { tone: "faint" }))
    + card("noise-floor", `<path class="au-trace" data-trace="" d="${trace(0)}"/>`) + card("bit-depth", `<path class="au-stair e" d="${poly(stair)}"/><path class="au-stair" d="${poly(stair)}"/>`)
    + c(area("pad", btn) + knob(x + 81, 50, 4.6) + knob(x + 95, 50, 4.6) + knob(x + 81, 15, 3.6) + knob(x + 95, 15, 3.6) + wrap("au-dark", slab({ x: x + 26, y: y + 14, w: 52, d: 8, r: 3 }, z, 3.4, "hi", { steps: 4, bevel: 0.8 })) + lie(x + 16, 7.4, [[3.4, Y], [3.4, Y + 3]], { cls: "au-iron", n: 24 }));
}
const PC = curve([[SO.x + 16, SO.y + SO.d + 2, 7.4], [SO.x + 14, SO.y + SO.d + 16, 2], [SO.x - 4, SO.y + SO.d + 14, -3], [164, 40, 0], [146, 24, 16], [120, 14, 24], [99, 17, 19]], 9);
const probe = () => tube(PC, 1.5, { tone: "hi" }) + tube([[100, 17, 19.4], [88, 19.3, 11]], 2.5, { tone: "hi", cls: "au-pen" }) + tube([[88, 19.3, 11], [82.6, 20, 6]], 0.8, { tone: "mid" });

filter(); pot(); amp(); relay(); socket();
B(84, 6, 60, 25, 8, 40, card("noise-floor", probe()));
const BODY = [scope(), board(), flush()];
const wp = [POT.x + 15 * Math.cos(A_LOW), POT.y + 1.6, POT.z + 15 * Math.sin(A_LOW)];
write({
  file: "analog", fig: "Fig 4", title: "Du convertisseur à la prise",
  label: "Le coin analogique de la carte, agrandi et ouvert. Au fond, un petit amplificateur entouré de condensateurs : le filtre. À gauche, le potentiomètre sans son couvercle, avec sa piste de carbone en fer à cheval et son curseur. Au centre, la puce amplificatrice, puis un relais ouvert avec sa bobine de cuivre. À droite, la prise casque coupée à mi-hauteur, une fiche dorée couchée dedans, serrée par trois lames. À côté, un oscilloscope affiche un escalier fin noyé dans un trait agité.",
  caption: "Les pièces sont agrandies, et leurs capots retirés. L'écran montre un détail très amplifié : l'escalier est celui du 24e bit, le trait agité est le bruit. À cette échelle, l'onde entière mesurerait plusieurs kilomètres de haut.",
  body: [`<g class="au">`, ...BODY, `</g>`],
  paths: {
    s16: [[0, 18, 0], [19, 18, 1.6], [32, 18, 4.4], [47, 18, 4.4], [55, 18, 0], [62, 12, 13], [72, 20, 0], [82, 20, 6.4]],
    s17: stair,
    s18: [...range(25, (i) => { const a = A_MAX + ((A_LOW - A_MAX) * i) / 24; return [POT.x + 15 * Math.cos(a), POT.y + 0.4, POT.z + 15 * Math.sin(a)]; }), [POT.x + 7.5 * Math.cos(A_LOW), POT.y + 1.6, POT.z + 7.5 * Math.sin(A_LOW)]],
    s19: [[36, 100, 0], [62, 100, 0], [62, 58, 0], [71, 56, 3.4], [78, 55, 3.5], [87, 53, 0.4], [92, 53, 1.4], [92, 72, 0]],
    s20: [[80, 76, 4], [REL.x + 18, REL.y + 10, 22], [REL.x + 20, REL.y + 18, 20], [94, 92, 0], [94, 54, 0], [98, 54, 15], [111, 54, 21], [JX, 60, 22], [JX, 100, 22], [JX, 120, 26], [JX, 156, 22], [JX - 12, 178, 5]],
  },
  readouts: { s16: "passe 20 kHz, arrête ≈ 100 kHz et plus", s17: "bruit ≈ 6 fois le dernier bit", s18: "1 V → 18 mV", s19: "18 mV, 0,56 mA dans 32 Ω", s20: "pointe, anneau, corps" },
  holds: { s17: 1.2, s18: 1.2 },
  anchors: {
    "analog-filter": [62, 24, 13], "smoothing-capacitors": [7.4, 92, 20], "noise-floor": [sx(0.75), SC.y, zc + 12], "bit-depth": [sx(0.2), SC.y, zc - 5], "volume-pot": [POT.x, POT.y, POT.z + POT.r - 1],
    "headphone-amp": [78, 55, 3.6], "output-impedance": [91, 51, 1.2], "output-relay": [REL.x + 9, REL.y + 12, 24], "headphone-jack": [JX, 104, 22],
  },
  extraLive: `
const wiperEl = svg.querySelector('[data-wiper]'), armEl = svg.querySelector('[data-arm]'), traceEl = svg.querySelector('[data-trace]');
const wiper = ${WIPER_SRC};
const TR = ${JSON.stringify([trace(0), trace(1), trace(2)])};
const at = (p) => iso(p, P), LOW = ${A_LOW}, MAX = ${A_MAX}, ease = (t) => t * t * (3 - 2 * t);
let clock = 0, last = LOW;
const turn = (a) => { if (a !== last) { wiperEl.innerHTML = wiper(a, at); last = a; } };
const click = (on) => armEl.setAttribute('transform', 'translate(0 ' + (on ? 0 : -3) + ')');
function phaseShow(index) { clock = 0; turn(LOW); click(index > 4 || index < 0); traceEl.setAttribute('d', TR[0]); }
function phaseFrame({ index, dt, d, total, calm }) {
  if (calm) { turn(LOW); click(index === 4); return; }
  clock += dt;
  const t = Math.min(1, d / (total || 1));
  if (index === 1) traceEl.setAttribute('d', TR[Math.floor(clock * 9) % 3]);
  if (index === 2) turn(MAX + (LOW - MAX) * ease(t));
  if (index === 4) click(t > 0.12);
}
`,
  extraCss: `<style>${CSS}
.hwf-figure .au-track{fill:none;stroke:var(--anatomy-lo);stroke-width:2px;stroke-linejoin:round}
.hwf-figure .au-board .iso-top{fill:var(--anatomy-shade-3)}
.hwf-figure .au-we2,.hwf-figure .au-w2{fill:none;stroke-linecap:round}
.hwf-figure .au-we2{stroke:var(--anatomy-shade-0);stroke-width:4px}
.hwf-figure .au-w2{stroke:#d8b36c;stroke-width:2.4px}
.hwf-figure .hwf-card[data-on] .au-w2{stroke:var(--anatomy-lit)}
.hwf-figure .au-blade{fill:#a5834a;stroke:#6d552e;stroke-width:.5px;transition:fill .45s}
.hwf-figure .hwf-card[data-on] .au-blade{fill:var(--anatomy-lit-top)}
.hwf-figure .au-plate{fill:var(--anatomy-top)}
.hwf-figure .hwf-card[data-on] .au-plate{fill:var(--anatomy-lit-shade)}
.hwf-figure .au-carbon{fill:var(--anatomy-shade-0);stroke:var(--anatomy-mid);stroke-width:.8px}
.hwf-figure .hwf-card[data-on] .au-carbon{stroke:var(--anatomy-lit)}
.hwf-figure .au-wiper{fill:#d8b36c;stroke:var(--anatomy-shade-0);stroke-width:.8px}
.hwf-figure .au-wslot{fill:var(--anatomy-shade-0)}
.hwf-figure .hwf-card[data-on] .au-wiper{fill:var(--anatomy-lit)}
.hwf-figure .au-light2 .au-g{--a:var(--anatomy-top);--b:var(--anatomy-mid)}
.hwf-figure .au-shell .iso-top{fill:var(--anatomy-top)}
.hwf-figure .au-shell .iso-shade[data-shade]{fill:var(--anatomy-shade-2)}
.hwf-figure .hwf-card[data-on] .au-shell .iso-top{fill:var(--anatomy-lit-top)}
.hwf-figure .hwf-card[data-on] .au-shell .iso-shade[data-shade]{fill:var(--anatomy-lit-shade)}
.hwf-figure .au-nose{fill:var(--anatomy-top);stroke:var(--anatomy-lo);stroke-width:.6px}
.hwf-figure .au-nose.f{fill:var(--anatomy-lo);stroke:var(--anatomy-hi)}
.hwf-figure .hwf-card[data-on] .au-nose{fill:var(--anatomy-lit-shade)}
.hwf-figure .hwf-card[data-on] .au-nose.f{fill:var(--anatomy-lit-top)}
.hwf-figure .au-screen{fill:var(--anatomy-shade-1);stroke:var(--anatomy-hi);stroke-width:1px}
.hwf-figure .au-trace{fill:none;stroke:var(--anatomy-lo);stroke-width:.9px;stroke-linejoin:round;transition:stroke .45s}
.hwf-figure .hwf-card[data-on] .au-trace{stroke:var(--anatomy-lit-top)}
.hwf-figure .au-stair{fill:none;stroke:var(--anatomy-hi);stroke-width:1.5px}
.hwf-figure .au-stair.e{stroke:var(--anatomy-shade-0);stroke-width:3.4px}
.hwf-figure .hwf-card[data-on] .au-stair:not(.e){stroke:var(--anatomy-lit)}
.hwf-figure .au-pen .iso-top{fill:var(--anatomy-lo)}
</style>`,
  en: {
    title: "From the converter to the socket",
    label: "The analogue corner of the board, enlarged and opened. At the back, a small amplifier surrounded by capacitors: the filter. On the left, the potentiometer without its cover, with its horseshoe track of carbon and its wiper. In the centre, the amplifier chip, then an open relay with its copper coil. On the right, the headphone socket cut at mid-height, a gilded plug lying in it, held by three blades. Beside it, an oscilloscope shows a fine staircase buried in a restless trace.",
    caption: "The parts are enlarged and their covers removed. The screen shows a greatly amplified detail: the staircase is that of the 24th bit, the restless trace is the noise. At this scale, the whole wave would stand several kilometres high.",
    readouts: { s16: "passes 20 kHz, stops ≈ 100 kHz and above", s17: "noise ≈ 6 times the last bit", s18: "1 V → 18 mV", s19: "18 mV, 0.56 mA into 32 Ω", s20: "tip, ring, sleeve" },
  },
});
