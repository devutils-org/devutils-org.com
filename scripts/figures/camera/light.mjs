// Phase « Le trajet de la lumière » (c06–c10) of the camera page journey, framed by ../journey.mjs.
// The object: an optical bench. On its rails, from left to right: a plaster head, the subject; a plate with an iris of
// seven blades; a lens in its barrel with a copper coil around it; a ground glass in the place of the sensor, where the
// upside-down image shows, as on old view cameras. In front: a ruler with the depth that stays sharp, a stopwatch,
// three glass tubes with the photons of each colour, and a disc that shows the spot of light over the pixels.
// Drawn proportions: iris 22 wide, lens 40 before the glass, so f/1.8. The lens slides on step c07 and the rays follow.
import { journey } from "../journey.mjs";
import { scene } from "./lib/common.mjs";

const BASE = { x: -8, y: -17, w: 136, d: 54, r: 4 };
const AX = 23; // height of the optical axis
const J = await journey({
  page: "camera", phase: "light",
  fit: [[BASE.x, BASE.y + BASE.d, -6], [BASE.x + BASE.w, BASE.y + BASE.d, -6], [BASE.x + BASE.w, BASE.y, 0], [BASE.x, BASE.y, 0], [6, 0, 42]],
  azimuth: 58, elevation: 25, width: 760, height: 500, pad: 12,
});
const { k, P, at, L, D, poly, card, write, range, wrap, box, slab, cyl, top, outline, area, onX, onY, path, ray, ball, circleX, hull, CSS } = scene(J);
const e = (P.elevation * Math.PI) / 180, [VX, VY] = k.towardViewer(P), VIEW = [VX * Math.cos(e), VY * Math.cos(e), Math.sin(e)];
const LIGHT = (() => { const v = [0.35, 0.25, 0.9], l = Math.hypot(...v); return v.map((q) => q / l); })();

// ---------- the bench ----------
function bench() {
  const out = [`<path class="iso-halo" d="${k.haloOf(BASE, -8, 8, P)}"/>`, slab(BASE, -5, 5, "hi", { steps: 5, bevel: 0.7 })];
  for (const [x, y] of k.corners(BASE, 3.6)) out.push(area("hole", k.ring(x, y, 1.1, 0, P, 18)), L(k.ring(x, y, 1.1, 0, P, 18), { tone: "mid" }));
  for (const y of [-7.5, 4.5]) out.push(slab(box(-3, y, 126, 3, 0.4), 0, 2, "hi"));
  const t = k.topTicks(0, 120, 2, 5, 7.5, 2, [-1.1, -2.2], P);
  out.push(L(t.minor, { tone: "lo" }), L(t.major, { tone: "mid" }));
  return out.join("");
}
// a carriage on the rails, with a post up to z1
function carriage(x, z1, w = 9) {
  const out = [slab(box(x - w / 2, -9.5, w, 19, 1), 2, 2.4, "hi", { steps: 3 })];
  for (const y of [-7, 7]) out.push(area("hole", k.ring(x + w / 2 - 1.6, y, 0.6, 4.4, P, 12)));
  if (z1) out.push(cyl(x, 0, 2.6, 4.4, 1.6, "hi"), cyl(x, 0, 1.6, 6, z1 - 6, "hi"));
  return out.join("");
}

// ---------- the plaster head: horizontal slices, shaded from their own slope ----------
const HX = 6, HZ = 14, HEAD = [
  // height from the chin, front, back, half width
  [-9, 6.5, 6.5, 11.5], [-7.4, 6.2, 6.2, 11], [-6.4, 5, 5.4, 8], [-5.2, 4.2, 4.8, 5], [-3.6, 3.9, 4.6, 4.3], [-0.6, 3.8, 5, 4.2], [0, 6.2, 5.2, 3.6], [1.4, 7, 5.8, 4.8], [3, 7, 6.8, 5.8], [5, 7.2, 8, 6.7], [8, 7.3, 9, 7.2], [11, 7.1, 9.6, 7.5], [14, 7.8, 9.9, 7.7], [17, 7.1, 9.4, 7.2], [19.5, 5.4, 7.8, 5.9], [21.2, 3.4, 5.4, 4], [22.2, 1.4, 2.6, 1.9], [22.5, 0.3, 0.6, 0.4],
];
const bump = (v, c, w) => Math.exp(-(((v - c) / w) ** 2));
function headR(z) {
  let i = 0; while (i < HEAD.length - 2 && HEAD[i + 1][0] < z) i++;
  const [a, b] = [HEAD[i], HEAD[i + 1]], u = Math.max(0, Math.min(1, (z - a[0]) / (b[0] - a[0])));
  if (z < 1.4) return [1, 2, 3].map((j) => a[j] + (b[j] - a[j]) * u);
  // a smooth curve through the sections (Hermite, slopes from the neighbours)
  const p = HEAD[Math.max(0, i - 1)], n = HEAD[Math.min(HEAD.length - 1, i + 2)], h = b[0] - a[0];
  return [1, 2, 3].map((j) => {
    const ma = ((b[j] - p[j]) / (b[0] - p[0])) * h, mb = ((n[j] - a[j]) / (n[0] - a[0])) * h;
    return Math.max(0.1, (2 * u ** 3 - 3 * u ** 2 + 1) * a[j] + (u ** 3 - 2 * u ** 2 + u) * ma + (-2 * u ** 3 + 3 * u ** 2) * b[j] + (u ** 3 - u ** 2) * mb);
  });
}
function headPoint(z, a) {
  const [f, b, w] = headR(z), c = Math.cos(a), s = Math.sin(a);
  let x = (c > 0 ? f : b) * c, y = w * s;
  if (z > 0.4) {
    const da = Math.atan2(Math.sin(a), Math.cos(a));
    const nose = z > 6.4 && z < 13.6 ? 2.7 * Math.max(0, 1 - Math.max(0, z - 7.6) / 6) * Math.min(1, (z - 6.4) / 0.9) * bump(da, 0, 0.2) : 0;
    const lips = 0.55 * (bump(z, 4.9, 0.45) + bump(z, 3.7, 0.5)) * bump(da, 0, 0.36), chin = 0.5 * bump(z, 1.3, 0.9) * bump(da, 0, 0.4);
    const eyes = -0.9 * bump(z, 11.2, 1.1) * (bump(da, 0.46, 0.2) + bump(da, -0.46, 0.2));
    const ears = 1.3 * bump(z, 10, 2) * (bump(da, 1.75, 0.13) + bump(da, -1.75, 0.13));
    const q = nose + lips + chin + eyes; x += q * c; y += q * s + ears * Math.sign(s);
  }
  return [HX + x, y, HZ + z];
}
function head() {
  const N = 72, dz = 0.45, out = [], sub = (p, q) => p.map((v, i) => v - q[i]);
  for (let z = -9; z < 22.4; z += dz) {
    const levels = {};
    for (let i = 0; i < N; i++) {
      const a = (i / N) * 2 * Math.PI, b = ((i + 1) / N) * 2 * Math.PI, p = [headPoint(z, a), headPoint(z, b), headPoint(z + dz, b), headPoint(z + dz, a)];
      const u = sub(p[1], p[0]), v = sub(p[3], p[0]), n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], l = Math.hypot(...n) || 1;
      if ((n[0] * VIEW[0] + n[1] * VIEW[1] + n[2] * VIEW[2]) / l <= -0.02) continue;
      const lit = Math.max(0, (n[0] * LIGHT[0] + n[1] * LIGHT[1] + n[2] * LIGHT[2]) / l), g = Math.round((0.16 + 0.84 * lit) * 20);
      (levels[g] ??= []).push(poly(p, true));
    }
    for (const g in levels) out.push(`<path class="cm-plaster" style="--g:${((g / 20) * 100).toFixed(0)}%" d="${levels[g].join("")}"/>`);
  }
  out.push(`<path class="cm-plaster" style="--g:92%" d="${poly(range(24, (i) => headPoint(22.3, (i / 24) * 2 * Math.PI)), true)}"/>`);
  return out.join("");
}
const A = headPoint(6.6, 0.78); // the point on the cheek

// ---------- bodies turned about the optical axis ----------
const VA = Math.atan2(VIEW[2], VIEW[1]);
const arcX = (x, r, cy = 0, cz = AX) => circleX(x, r, cy, cz, 30, VA - Math.PI / 2, VA + Math.PI / 2);
function drum(x0, x1, r, cy = 0, cz = AX, cls = "drum") {
  const a = circleX(x0, r, cy, cz), b = circleX(x1, r, cy, cz), h = k.pathOf(hull([...a, ...b].map(at)), true);
  return path(cls, h) + L(h, { tone: "hi" }) + path(`${cls}face`, poly(b, true)) + L(poly(b, true), { tone: "hi" });
}

// ---------- the iris ----------
const IX = 46, IR = 11;
function iris() {
  const out = [slab(box(IX - 1.6, -15, 3.2, 30, 0.4), 6.5, 33, "hi")], X = IX + 1.6;
  out.push(path("iris", poly(circleX(X, 14.4, 0, AX), true)), L(poly(circleX(X, 14.4, 0, AX), true), { tone: "hi" }));
  // seven blades: each edge runs from the rim to the hole, turning
  const bl = range(7, (i) => { const a = (i / 7) * 2 * Math.PI; return poly(range(11, (j) => { const u = j / 10, r = 14.4 + (IR - 14.4) * u, q = a + u * 1.5; return [X, r * Math.cos(q), AX + r * Math.sin(q)]; })); });
  out.push(L(bl.join(""), { tone: "hi" }));
  out.push(path("void", poly(circleX(X, IR, 0, AX), true)), L(poly(circleX(X, IR, 0, AX), true), { tone: "hi" }));
  for (const [y, z] of [[-12.8, 9], [12.8, 9], [-12.8, 37], [12.8, 37]]) out.push(area("hole", poly(circleX(X, 0.8, y, z, 14), true)));
  return card("aperture", out.join(""));
}

// ---------- the lens and its coil ----------
const LX = 66, GX = 106;
function lens() {
  const out = [card("voice-coil", carriage(LX, 10, 12)), card("lens-elements", drum(LX - 6, LX + 5, 13.4))];
  const c = [path("coilbody", k.pathOf(hull([...circleX(LX - 4, 14.6, 0, AX), ...circleX(LX + 2, 14.6, 0, AX)].map(at)), true)), path("drumface", poly(circleX(LX + 2, 14.6, 0, AX), true))];
  c.push(range(11, (i) => `<path class="cm-turn" d="${poly(arcX(LX - 4 + i * 0.6, 14.6))}"/>`).join(""));
  out.push(card("voice-coil", c.join("")), card("lens-elements", drum(LX + 2, LX + 5, 13.4)));
  const X = LX + 5;
  out.push(card("lens-elements", path("void", poly(circleX(X, 12, 0, AX), true)) + path("lens", poly(circleX(X, 11.4, 0, AX), true)) + L(poly(circleX(X, 8.6, 0, AX), true) + poly(circleX(X, 5, 0, AX), true), { tone: "mid" }) + path("glint", poly(circleX(X, 9.8, 0, AX, 14, 1.1, 2.1))) + path("glint", poly(circleX(X, 9.8, 0, AX, 6, 2.3, 2.5)))));
  // the two leads of the coil, down to the carriage
  out.push(card("voice-coil", `<path class="cm-turn" d="${poly([[LX - 1, 13, AX - 7], [LX - 1, 10.5, 9], [LX - 1, 8.4, 4.6]])}"/><path class="cm-turn" d="${poly([[LX + 1, 13, AX - 7], [LX + 1, 10.5, 9], [LX + 1, 8.4, 4.6]])}"/>`));
  return out.join("");
}

// ---------- the ground glass with the upside-down image ----------
const MAG = 0.84, GW = 13.4, GH = 10.6, GF = GX + 0.8, hz = 25; // image of the head, centred on hz
const img = (y, z) => [GF, -y * MAG, AX - (HZ + z - hz) * MAG];
const B = img(A[1], A[2] - HZ);
function glass() {
  const out = [card("image-sensor", carriage(GX, 12) + slab(box(GX - 1.4, -GW - 2.4, 2.2, 2 * GW + 4.8, 0.5), AX - GH - 2.4, 2 * GH + 4.8, "hi"))];
  const face = onX(GF, -GW, GW, AX - GH, AX + GH), g = [];
  for (let i = 1; i < 16; i++) g.push(poly([[GF, -GW + (i * 2 * GW) / 16, AX - GH], [GF, -GW + (i * 2 * GW) / 16, AX + GH]]));
  for (let i = 1; i < 12; i++) g.push(poly([[GF, -GW, AX - GH + (i * 2 * GH) / 12], [GF, GW, AX - GH + (i * 2 * GH) / 12]]));
  const side = (s) => range(60, (i) => { const z = -8 + (i * 30.4) / 59, [, , w] = headR(z); return img(s * (w + (z > 0.4 ? 1.2 * bump(z, 10, 2) : 0)), z); });
  const face2 = poly([...side(1), ...side(-1).reverse()], true);
  const f = [];
  for (const s of [-1, 1]) f.push(poly(range(9, (i) => { const a = (i / 8) * Math.PI; return img(s * 3 + 1.2 * Math.cos(a), 11 + 0.6 * Math.sin(a)); })), poly([img(s * 1.6, 13.1), img(s * 3, 13.7), img(s * 4.5, 13)]));
  f.push(poly([img(0.4, 12), img(1.2, 7.6), img(0, 7), img(-1.2, 7.6)]), poly([img(-2, 4.5), img(0, 4.1), img(2, 4.5)]));
  out.push(card("image-sensor", path("screen", face) + `<clipPath id="cm-scr"><path d="${face}"/></clipPath><g clip-path="url(#cm-scr)">${path("imgskin", face2)}<path class="cm-imgline" d="${f.join("")}"/></g>` + L(g.join(""), { tone: "lo" }) + L(face, { tone: "hi" })));
  out.push(card("focal-length image-sensor", `<g data-spot>${path("spot", poly(circleX(GF, 0.8, B[1], B[2], 24), true))}</g>`));
  return out.join("");
}

// ---------- the rays; the numbers are repeated in the live code ----------
const FAN = [[-7.4, -3], [-3.7, 7], [0, 0], [4, -7.4], [7.4, 3]].map(([y, z]) => [y, AX + z]);
const rays1 = FAN.map((q) => ray([A, [IX, q[0] * 0.95, AX + (q[1] - AX) * 0.95]], "", 1));
const cardLight = "focal-length focus photon-budget";
const seg = (a, b, i, s) => `<g data-ray="${s}${i}">${ray([a, b], "", 1)}</g>`;

// ---------- the ruler of the sharp depth ----------
function ruler() {
  const y = 13, out = [slab(box(-5, y, 30, 5, 0.5), 0, 1.4, "hi")], t = k.topTicks(-4, 24, 1, 5, y + 5, 1.4, [-1.1, -2.2], P);
  out.push(path("zone", top([[HX - 5.5, y + 0.6], [HX + 9.5, y + 0.6], [HX + 9.5, y + 2.4], [HX - 5.5, y + 2.4]], 1.4, true)), L(t.minor, { tone: "lo" }), L(t.major, { tone: "hi" }));
  for (const x of [HX - 5.5, HX + 9.5]) out.push(slab(box(x - 0.6, y + 0.4, 1.2, 4.2, 0.2), 1.4, 6.5, "hi", { crease: "mid" }));
  return card("depth-of-field", out.join(""));
}
// ---------- the stopwatch ----------
function watch() {
  const x = 38, y = 25, r = 8.4, z = 4, out = [slab(box(x - 1.3, y - r - 3.6, 2.6, 4.4, 0.6), 0.8, 2.4, "hi"), cyl(x, y, r, 0, z, "hi", { steps: 60, bevel: 0.5 }), L(k.ring(x, y, r - 1.1, z, P, 56), { tone: "hi" }), path("dial", k.ring(x, y, r - 1.3, z, P, 56))];
  const t = k.radialTicks(x, y, r - 1.7, 100, 10, z, [0.9, 2], P);
  out.push(L(t.minor, { tone: "mid" }), L(t.major, { tone: "hi" }), path("hand", poly([[x - 1.6, y + 0.7, z], [x + 5.4, y - 2.6, z]])), `<circle class="kb-hi" cx="${at([x, y, z])[0].toFixed(1)}" cy="${at([x, y, z])[1].toFixed(1)}" r="2.2"/>`);
  return card("exposure", out.join(""));
}
// ---------- three tubes: 3 200, 2 000 and 600 photons, 200 to the unit of height ----------
function tubes() {
  const x0 = 58, y = 25, out = [slab(box(x0 - 5, y - 5.4, 31, 10.8, 1.2), 0, 2, "hi", { steps: 4 })];
  [["red", 3200], ["green", 2000], ["blue", 600]].forEach(([c, n], i) => {
    const x = x0 + i * 10.5, r = 3.5, H = 18.5, h = n / 200, side = (z0, z1) => k.pathOf(hull([...k.circleRing(x, y, r - 0.4, 36).map(([a, b]) => at([a, b, z0])), ...k.circleRing(x, y, r - 0.4, 36).map(([a, b]) => at([a, b, z1]))]), true);
    out.push(path("glass", k.pathOf(hull([...k.circleRing(x, y, r, 36).map(([a, b]) => at([a, b, 2])), ...k.circleRing(x, y, r, 36).map(([a, b]) => at([a, b, 2 + H]))]), true)));
    out.push(path(c, side(2.4, 2.4 + h)), path(`${c}2`, k.ring(x, y, r - 0.4, 2.4 + h, P, 36)));
    out.push(D(range(Math.round(n / 34), (j) => { const a = ((j * 0.618) % 1) * 2.4 + 0.1 - 0.3, u = (j * 0.414 + 0.13) % 1; return at([x + (r - 0.7) * Math.cos(a), y + (r - 0.7) * Math.sin(a), 2.9 + u * (h - 0.9)]); }), { size: 0.7, tone: "hi" }));
    const marks = range(9, (j) => k.sideArc(x, y, r, 4.4 + j * 2, P, 6)).join("");
    out.push(L(k.ring(x, y, r, 2 + H, P, 36) + k.sideArc(x, y, r, 2, P, 24), { tone: "hi" }));
    const [ex, ey] = [Math.sin((P.azimuth * Math.PI) / 180), -Math.cos((P.azimuth * Math.PI) / 180)];
    for (const s of [-1, 1]) out.push(L(poly([[x + s * r * ex, y + s * r * ey, 2], [x + s * r * ex, y + s * r * ey, 2 + H]]), { tone: "hi" }));
    out.push(L(range(8, (j) => poly([[x + 0.2, y + r, 4.4 + j * 2], [x + 0.2 + (j % 2 ? 1.6 : 0.9), y + r - 0.2, 4.4 + j * 2]])).join(""), { tone: "hi" }));
    void marks;
  });
  return card("photon-budget", out.join(""));
}
// ---------- the spot over the pixels: 4.6 units for 2.4 microns ----------
function spot() {
  const x = 108, y = 25, z = 13.5, R = 10.5, u = 4.6 / 2.4, X = x + 1.4, out = [slab(box(x - 5, y - 6, 10, 12, 1.2), 0, 2, "hi", { steps: 4 }), cyl(x, y, 1.5, 2, 3, "hi"), drum(x - 1.4, X, R, y, z)];
  const face = poly(circleX(X, R - 1.2, y, z), true), g = [];
  for (let i = -3; i < 3; i++) g.push(poly([[X, y + (i + 0.5) * 4.6, z - R], [X, y + (i + 0.5) * 4.6, z + R]]), poly([[X, y - R, z + (i + 0.5) * 4.6], [X, y + R, z + (i + 0.5) * 4.6]]));
  const c = (r) => poly(circleX(X, r * u, y, z), true);
  out.push(path("screen", face) + `<clipPath id="cm-loupe"><path d="${face}"/></clipPath><g clip-path="url(#cm-loupe)">${L(g.join(""), { tone: "mid" })}${path("airy3", c(3.4))}${path("screen", c(2.62))}${path("airy2", c(2.3))}${path("screen", c(1.5))}${path("airy1", c(1.36))}${path("airy0", c(0.8))}${L(g.join(""), { tone: "lo" })}</g>` + L(face, { tone: "hi" }));
  return card("diffraction", out.join(""));
}

const BODY = [
  bench(), wrap("", carriage(HX, 0, 14)), card("photon-budget focal-length", head()), ruler(),
  card(cardLight, rays1.join("") + ball(A, 2.6)),
  wrap("", carriage(IX, 7)), iris(),
  `<g data-lens>${lens().replace(/^/, "")}</g>`,
  card(cardLight, FAN.map((q, i) => seg([LX + 5, q[0] * 1.02, AX + (q[1] - AX) * 1.02], [GX - 1.4, B[1], B[2]], i, "b")).join("")),
  glass(), watch(), tubes(), spot(),
];
write({
  file: "light", fig: "Fig 2", title: "Le trajet de la lumière",
  label: "Un banc d'optique. À gauche, une tête en plâtre. D'un point de sa joue part un éventail de rayons qui traverse une plaque percée d'un diaphragme à sept lamelles, puis une grosse lentille entourée d'une bobine de cuivre. Les rayons se rejoignent en un point sur une vitre dépolie, où le visage apparaît à l'envers. Devant, une réglette marque la zone nette autour de la tête ; plus loin, un chronomètre, trois tubes de verre remplis à des hauteurs différentes en rouge, vert et bleu, et un disque qui montre une tache de lumière entourée d'anneaux sur une grille de pixels.",
  caption: "Un montage d'atelier qui refait en grand le trajet dans le module. La vitre dépolie tient la place du capteur, pour que l'image se voie par l'arrière. La largeur du trou et la distance de la lentille à la vitre sont dans le rapport de f/1,8 ; le sujet, lui, est dessiné bien trop près. Dans les tubes, un cran vaut 400 photons.",
  body: [`<g class="cm">`, ...BODY, `</g>`],
  paths: {
    c06: [A, [IX, 0, AX], [LX, 0, AX], [GX, B[1], B[2]]],
    c07: [[GX, B[1], B[2]], [LX + 5, 7, AX + 3], [LX, 9, 6], [LX - 5, 9, 6], [LX + 5, 7, AX + 3], [GX, B[1], B[2]]],
    c08: [A, ...range(13, (i) => { const a = (i / 12) * 2 * Math.PI; return [IX + 1.6, IR * Math.cos(a), AX + IR * Math.sin(a)]; })],
    c09: [[LX + 5, 0, AX], [GX, B[1], B[2]], [109.4, 25, 13.5]],
    c10: [[33, 26, 4], [43, 22.5, 4], [58, 25, 18], [68.5, 25, 12], [79, 25, 5]],
  },
  readouts: { c06: "0,35 mm → 2,4 µm · ÷ 146", c07: "+ 47 µm · tache 26 → 2,4 µm", c08: "6,8 mm ÷ 1,8 = 3,8 mm", c09: "2,44 × 0,62 µm × 1,8 = 2,7 µm", c10: "3 200 + 2 000 + 600 = 5 800" },
  holds: { c06: 1.4, c07: 1.6 },
  anchors: {
    "focal-length": [88, 0, AX + 1], "image-sensor": [GF, 9, AX + 8], focus: [92, B[1], AX], "voice-coil": [LX - 1, 9.5, AX + 10.4], "depth-of-field": [HX + 2, 17, 1.4],
    aperture: [IX + 1.6, 4, AX + 11.6], diffraction: [109.4, 25, 13.5], "lens-elements": [LX + 5, 0, AX + 8], exposure: [38, 25, 4], "photon-budget": [68.5, 25, 14],
  },
  extraLive: `
const A = ${JSON.stringify(A)}, B = ${JSON.stringify(B)}, FAN = ${JSON.stringify(FAN)}, AX = ${AX}, LX = ${LX}, GX = ${GX}, GF = ${GF};
const lens = svg.querySelector('[data-lens]'), spot = svg.querySelector('[data-spot] path');
const after = FAN.map((_, i) => [...svg.querySelectorAll('[data-ray="b' + i + '"] path')]);
const along = axisVector(P, [1, 0, 0]);
let shown = -1;
// s: how far the lens still is from its place, toward the glass; the rays then cross behind the glass
function pose(s) {
  if (Math.abs(s - shown) < 0.004) return;
  shown = s;
  lens.setAttribute('transform', 'translate(' + (along[0] * s).toFixed(2) + ' ' + (along[1] * s).toFixed(2) + ')');
  const x0 = LX + 5 + s, xc = GX - 1.4 + s * 4, t = (GX - 1.4 - x0) / (xc - x0);
  FAN.forEach((q, i) => {
    const a = [x0, q[0] * 1.02, AX + (q[1] - AX) * 1.02], b = [GX - 1.4, a[1] + (B[1] - a[1]) * t, a[2] + (B[2] - a[2]) * t];
    after[i].forEach((p) => p.setAttribute('d', pathOf([iso(a, P), iso(b, P)])));
  });
  const r = 0.8 + (1 - t) * 8, pts = [];
  for (let i = 0; i < 28; i++) { const a = (i / 28) * 2 * Math.PI; pts.push(iso([GF, B[1] + r * Math.cos(a), B[2] + r * Math.sin(a)], P)); }
  spot.setAttribute('d', pathOf(pts, true));
}
function phaseShow() { shown = -1; }
function phaseFrame({ index, d, total, calm }) {
  const t = Math.max(0, Math.min(1, d / (total || 1))), e = t * t * (3 - 2 * t);
  pose(index === 1 && !calm ? 5 * (1 - e) : 0);
}
`,
  extraCss: `<style>${CSS}
.hwf-figure .cm-plaster{fill:color-mix(in srgb,var(--pa,#e9dccf) var(--g),var(--pb,#1d1b20));stroke:color-mix(in srgb,var(--pa,#e9dccf) var(--g),var(--pb,#1d1b20));stroke-width:.7px;transition:fill .45s,stroke .45s}
.hwf-figure .hwf-card[data-on] .cm-plaster{--pa:#c9f0fb;--pb:#123844}
.hwf-figure .cm-drum{fill:var(--anatomy-shade-3)}.hwf-figure .cm-drumface{fill:var(--anatomy-top)}
.hwf-figure .hwf-card[data-on] .cm-drum{fill:var(--anatomy-lit-shade)}.hwf-figure .hwf-card[data-on] .cm-drumface{fill:var(--anatomy-lit-top)}
.hwf-figure .cm-iris{fill:color-mix(in srgb,var(--anatomy-top) 72%,var(--anatomy-mid))}
.hwf-figure .hwf-card[data-on] .cm-iris{fill:color-mix(in srgb,var(--anatomy-lit-top) 60%,var(--anatomy-lit))}
.hwf-figure .cm-coilbody{fill:#8a5d38}
.hwf-figure .cm-turn{fill:none;stroke:#e0a26c;stroke-width:1.7px;stroke-linecap:round}
.hwf-figure .hwf-card[data-on] .cm-turn{stroke:#ffd9ae}
.hwf-figure .cm-glint{fill:none;stroke:#f3f9ff;stroke-width:2.2px;stroke-linecap:round}
.hwf-figure .cm-screen{fill:color-mix(in srgb,#8fb7d8 16%,var(--anatomy-shade-2))}
.hwf-figure .hwf-card[data-on] .cm-screen{fill:color-mix(in srgb,#8fb7d8 22%,var(--anatomy-lit-shade))}
.hwf-figure .cm-imgskin{fill:#bc8f78;opacity:.92}
.hwf-figure .cm-imgline{fill:none;stroke:#4a2f27;stroke-width:1.1px;stroke-linecap:round;stroke-linejoin:round}
.hwf-figure .cm-spot{fill:#ffe3a6;opacity:.85}
.hwf-figure .cm-zone{fill:#e2c07a}
.hwf-figure .cm-dial{fill:color-mix(in srgb,var(--anatomy-top) 80%,var(--anatomy-hi))}
.hwf-figure .hwf-card[data-on] .cm-dial{fill:color-mix(in srgb,var(--anatomy-lit-top) 75%,var(--anatomy-lit))}
.hwf-figure .cm-hand{fill:none;stroke:#ffb36b;stroke-width:2px;stroke-linecap:round}
.hwf-figure .cm-airy0{fill:#ffd9d4}.hwf-figure .cm-airy1{fill:#ff7f7c;opacity:.85}.hwf-figure .cm-airy2{fill:#c8565c;opacity:.45}.hwf-figure .cm-airy3{fill:#c8565c;opacity:.22}
</style>`,
  en: {
    title: "The path of the light",
    label: "An optical bench. On the left, a plaster head. From a point on its cheek a fan of rays leaves, crosses a plate pierced by an iris with seven blades, then a large lens wrapped in a copper coil. The rays meet at a point on a ground glass, where the face appears upside down. In front, a small ruler marks the sharp zone around the head; further on, a stopwatch, three glass tubes filled to different heights in red, green and blue, and a disc showing a spot of light ringed with circles over a grid of pixels.",
    caption: "A workshop set-up that redoes the path inside the module at a large scale. The ground glass stands in for the sensor, so that the image can be seen from behind. The width of the hole and the distance from the lens to the glass are in the ratio of f/1.8; the subject is drawn far too close. In the tubes, one mark is worth 400 photons.",
    readouts: { c06: "0.35 mm → 2.4 µm · ÷ 146", c07: "+ 47 µm · spot 26 → 2.4 µm", c08: "6.8 mm ÷ 1.8 = 3.8 mm", c09: "2.44 × 0.62 µm × 1.8 = 2.7 µm", c10: "3,200 + 2,000 + 600 = 5,800" },
  },
});
