// Phase « Le module ouvert » (c01–c05) of the camera page journey, framed by ../journey.mjs.
// The object: the main camera module of a phone, cut in half through the axis of its lens. In the section: seven
// lenses in their black barrel, the carrier with its coil, the magnets, the sideways coils and suspension wires,
// the infrared filter, and the sensor, left whole on its plate. Beside it, a closed module; in front, the seven
// lenses in a tray, and the flexible ribbon with its connector. 1 world unit = 1 mm; the cut is the plane y = 0.
import { journey } from "../journey.mjs";
import { scene } from "./lib/common.mjs";

const BASE = { x: -11.4, y: -11.4, w: 37, d: 32.6, r: 2 }, BZ = -1.6;
const J = await journey({
  page: "camera", phase: "module",
  fit: [[BASE.x, BASE.y + BASE.d, BZ - 2], [BASE.x + BASE.w, BASE.y + BASE.d, BZ - 2], [BASE.x + BASE.w, BASE.y, BZ], [BASE.x, BASE.y, BZ], [-4, -4, 17]],
  azimuth: 64, elevation: 27, width: 760, height: 540, pad: 14,
});
const { k, P, at, L, D, poly, card, write, range, wrap, box, slab, cyl, top, outline, area, onX, onY, tube, path, cutY, ray, ball, CSS } = scene(J);

// ---------- plinth ----------
function plinth() {
  const out = [`<path class="iso-halo" d="${k.haloOf(BASE, BZ - 2.2, 2.2, P)}"/>`, slab(BASE, BZ - 1.8, 1.8, "hi", { steps: 5, bevel: 0.4 })];
  for (const [x, y] of k.corners(BASE, 1.8)) out.push(area("hole", k.ring(x, y, 0.55, BZ, P, 16)), L(k.ring(x, y, 0.55, BZ, P, 16), { tone: "mid" }));
  return out.join("");
}

// ---------- the lenses, as section profiles: [half width, z of the top, z of the bottom] ----------
const LENS = [
  [2.1, (x) => 8.3 - 0.21 * x * x, (x) => 7.3 - 0.05 * x * x],
  [2.25, (x) => 7.02 - 0.03 * x * x, (x) => 6.72 - 0.08 * x * x],
  [2.5, (x) => 6.22 - 0.02 * x * x, (x) => 5.78 - 0.03 * x * x],
  [2.8, (x) => 5.42 - 0.03 * x * x, (x) => 5.02 - 0.06 * x * x],
  [3.2, (x) => 4.62 - 0.05 * x * x, (x) => 4.22 - 0.06 * x * x],
  [3.8, (x) => 3.85 - 0.09 * x * x + 0.0045 * x ** 4, (x) => 3.38 - 0.11 * x * x + 0.0055 * x ** 4],
  [4.35, (x) => 2.9 - 0.12 * x * x + 0.0075 * x ** 4, (x) => 2.42 - 0.075 * x * x + 0.0042 * x ** 4],
];
const inner = (i) => LENS[i][0] + 0.42; // radius of the barrel at that lens
function lensCuts() {
  return LENS.map(([r, a, b], i) => {
    const xs = range(29, (j) => -r + (2 * r * j) / 28), R = inner(i), m = (a(r) + b(r)) / 2, h = Math.min(0.17, (a(r) - b(r)) / 2);
    return cutY(0, [[-R, m + h], ...xs.map((x) => [x, a(x)]), [R, m + h], [R, m - h], ...[...xs].reverse().map((x) => [x, b(x)]), [-R, m - h]], "lens");
  }).join("");
}
function barrelCut(s) {
  // stepped inside, sloped outside
  const zs = [8.5, 7.15, 6.45, 5.6, 4.75, 3.9, 3.05, 1.95], ins = [];
  range(7, (i) => ins.push([s * (i ? inner(i) : 2.2), zs[i]], [s * inner(i), zs[i + 1]]));
  ins[0] = [s * 2.05, 8.5];
  return cutY(0, [...ins, [s * 5.2, 1.95], [s * 5.2, 4.9], [s * 4.1, 6.6], [s * 3.3, 8.5]], "black");
}

// ---------- the opened module ----------
const Z0 = 1.05, ZT = 7.3; // top of the holder's foot, underside of the cover
const sensor = { x: -5.6, y: -4.4, w: 11.2, d: 8.8, r: 0.1 }, act = { x: -4.915, y: -3.685, w: 9.83, d: 7.37, r: 0 };
function floorParts() {
  const plate = box(-10, -10, 20, 20, 0.5), out = [];
  out.push(card("camera-module", slab(plate, BZ, 1.6, "hi", { steps: 3 }) + L(k.sideSeam(plate, BZ + 0.8, P, 3), { tone: "lo" })));
  // gold pads around the die, small parts along the front
  const pads = [];
  for (let i = 0; i < 17; i++) { const x = -5 + i * 0.625; pads.push(top([[x - 0.16, 5.3], [x + 0.16, 5.3], [x + 0.16, 5.9], [x - 0.16, 5.9]], 0, true)); }
  for (let i = 0; i < 7; i++) { const y = -0.2 + i * 0.625; for (const s of [-1, 1]) pads.push(top([[s * 6.5, y - 0.16], [s * 7.1, y - 0.16], [s * 7.1, y + 0.16], [s * 6.5, y + 0.16]], 0, true)); }
  out.push(card("camera-module", path("copper", pads.join(""))));
  const caps = [];
  for (const [x, y, w] of [[-8.6, 7.4, 1.4], [-6.4, 7.4, 1.4], [-4.2, 7.4, 1.4], [6.8, 7.2, 1.8]]) caps.push(slab(box(x, y, w, 0.8, 0.05), 0, 0.6, "mid"), wrap("kb-light", slab(box(x, y, 0.3, 0.8, 0.02), 0, 0.62, "hi", { crease: "none" }) + slab(box(x + w - 0.3, y, 0.3, 0.8, 0.02), 0, 0.62, "hi", { crease: "none" })));
  caps.push(slab(box(-1.4, 7, 3.2, 2, 0.1), 0, 0.7, "hi"), D([at([-0.9, 7.5, 0.7])], { size: 0.8, tone: "hi" }));
  out.push(card("camera-module", caps.join("")));
  return out.join("");
}
function sensorPart() {
  const z = 0.5, out = [slab(sensor, 0, z, "hi"), path("die", outline(act, z, 1)), L(outline(act, z, 1), { tone: "hi" })];
  const g = [];
  for (let i = 1; i < 14; i++) g.push(top([[act.x + (act.w * i) / 14, act.y], [act.x + (act.w * i) / 14, act.y + act.d]], z));
  for (let i = 1; i < 11; i++) g.push(top([[act.x, act.y + (act.d * i) / 11], [act.x + act.w, act.y + (act.d * i) / 11]], z));
  out.push(L(g.join(""), { tone: "lo" }));
  const w = [], arc = (a, b) => poly(range(9, (i) => { const t = i / 8; return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, z * (1 - t) + 0.45 * Math.sin(Math.PI * t)]; }));
  for (let i = 0; i < 17; i++) { const x = -5 + i * 0.625; w.push(arc([x, 4.2], [x, 5.6])); }
  for (let i = 0; i < 7; i++) { const y = -0.2 + i * 0.625; w.push(arc([5.4, y], [6.8, y]), arc([-5.4, y], [-6.8, y])); }
  out.push(path("bond", w.join("")));
  // only the half in front of the cut
  return card("image-sensor", `<clipPath id="cm-front"><path d="${poly([[-12, 0, 0], [12, 0, 0], [12, 12, 0], [-12, 12, 0]], true)}${poly([[-12, 0, 0], [12, 0, 0], [12, 0, 0.5], [-12, 0, 0.5]], true)}"/></clipPath><g clip-path="url(#cm-front)">${out.join("")}</g>`);
}
function housing() {
  const out = [], can = box(-10, -10, 20, 10, 0.2);
  // the back half of the can: outside faces and roof
  out.push(card("camera-module", slab(can, 0, 7.7, "hi", { steps: 1 }) + L(poly([[10, 0, 1.0], [10, -10, 1.0]]), { tone: "lo" })));
  // the hollow
  const H = [[-9.5, 0], [9.5, 0], [9.5, ZT], [-9.5, ZT]], hd = poly(H.map(([x, z]) => [x, 0, z]), true);
  const c = [path("back", hd), path("wall", onX(-9.5, -9.5, 0, 0, ZT)), path("floor", top([[-9.5, -9.5], [9.5, -9.5], [9.5, 0], [-9.5, 0]], 0, true)), L(poly([[-9.5, 0, 0], [-9.5, -9.5, 0], [9.5, -9.5, 0]]) + poly([[-9.5, -9.5, 0], [-9.5, -9.5, ZT]]), { tone: "lo" })];
  out.push(`<clipPath id="cm-hollow"><path d="${hd}"/></clipPath><g clip-path="url(#cm-hollow)">${card("camera-module", c.join(""))}`);
  // seen inside: back part of the sensor, the suspension wires in the far corners
  out.push(card("image-sensor", path("die", top([[-5.6, -1.4], [5.6, -1.4], [5.6, 0], [-5.6, 0]], 0.5, true))));
  out.push(card("stabilisation", [-8.9, 8.7].map((x) => tube([[x, -8.8, 0.6], [x, -8.8, ZT]], 0.09, { tone: "hi" })).join("")));
  out.push("</g>");
  return out.join("");
}
function section() {
  const out = [];
  for (const s of [-1, 1]) {
    // can wall and cover
    out.push(card("camera-module", cutY(0, [[s * 9.5, 0], [s * 10, 0], [s * 10, 7.7], [s * 5.7, 7.7], [s * 5.7, ZT], [s * 9.5, ZT]])));
    // the foot that holds the filter
    out.push(card("infrared-filter", cutY(0, [[s * 6.2, 0], [s * 9.4, 0], [s * 9.4, Z0], [s * 5.7, Z0], [s * 5.7, 1.62], [s * 5.3, 1.62], [s * 5.3, 0.95], [s * 6.2, 0.95]], "black")));
    // sideways coil, lying flat, and the magnet above it
    out.push(card("stabilisation", cutY(0, [[s * 7.2, 1.2], [s * 7.85, 1.2], [s * 7.85, 1.8], [s * 7.2, 1.8]], "copper") + cutY(0, [[s * 8.55, 1.2], [s * 9.2, 1.2], [s * 9.2, 1.8], [s * 8.55, 1.8]], "copper") + cutY(0, [[s * 7.05, 1.05], [s * 9.4, 1.05], [s * 9.4, 1.2], [s * 7.05, 1.2]])));
    out.push(card("voice-coil stabilisation", cutY(0, [[s * 7.65, 2.3], [s * 9.05, 2.3], [s * 9.05, 4.35], [s * 7.65, 4.35]], "magnet") + cutY(0, [[s * 7.65, 4.35], [s * 9.05, 4.35], [s * 9.05, 6.4], [s * 7.65, 6.4]], "magnet2")));
    // carrier with its winding
    out.push(card("voice-coil", cutY(0, [[s * 5.2, 2.1], [s * 7.3, 2.1], [s * 7.3, 2.7], [s * 6.35, 2.7], [s * 6.35, 5.9], [s * 7.3, 5.9], [s * 7.3, 6.5], [s * 5.2, 6.5]])));
    const w = [];
    for (let i = 0; i < 6; i++) for (let j = 0; j < 2; j++) { const [cx, cy] = at([s * (6.62 + j * 0.42), 0, 3 + i * 0.52]); w.push(`<circle class="cm-copper" cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="2.1"/>`); }
    out.push(card("voice-coil", w.join("")));
    // flat springs, folded in a zigzag
    const zig = (z) => poly(range(9, (i) => [s * (7.3 + i * 0.275), 0, z + (i % 2 ? 0.16 : -0.02)]));
    out.push(card("voice-coil", `<path class="cm-spring" d="${zig(6.72)}"/><path class="cm-spring" d="${zig(2.02)}"/>`));
  }
  out.push(card("infrared-filter", cutY(0, [[-5.3, 1.2], [5.3, 1.2], [5.3, 1.5], [-5.3, 1.5]], "filter")));
  // air between the lenses, then barrel and lenses
  out.push(card("lens-elements", cutY(0, [[-5.2, 1.95], [-5.2, 4.9], [-4.1, 6.6], [-3.3, 8.5], [3.3, 8.5], [4.1, 6.6], [5.2, 4.9], [5.2, 1.95]], "void") + barrelCut(-1) + barrelCut(1) + lensCuts()));
  return out.join("");
}
// half rings behind the cut, above the cover: the barrel's nose and the first lens
const halfRing = (r, z) => range(25, (i) => { const a = Math.PI + (Math.PI * i) / 24; return [r * Math.cos(a), r * Math.sin(a), z]; });
function nose() {
  const cover = path("void", poly(halfRing(5.7, 7.7), true)) + L(poly(halfRing(5.7, 7.7)), { tone: "hi" });
  const body = path("noseside", poly([...halfRing(3.75, 7.5), ...halfRing(3.3, 8.5).reverse()], true)) + path("nosetop", poly(halfRing(3.3, 8.5), true)) + L(poly(halfRing(3.3, 8.5)) + poly(halfRing(2.8, 8.5)), { tone: "hi" });
  const dome = path("lens", poly([...halfRing(2.05, 8.45)], true)) + L(poly(halfRing(1.3, 8.48)), { tone: "mid" });
  return card("camera-module", cover) + card("lens-elements", body + dome);
}

// ---------- the closed module, at two thirds of the scale ----------
const WX = 18.2, WY = -4.4, WS = 0.62;
function whole() {
  const m = WS, x = WX, y = WY, z0 = BZ + 1.6 * m, h = z0 + 7.7 * m, out = [], R = (r, z, n = 44) => k.ring(x, y, r * m, z, P, n);
  out.push(slab(box(x - 10 * m, y - 10 * m, 20 * m, 20 * m, 0.5 * m), BZ, 1.6 * m, "hi", { steps: 3 }));
  out.push(slab(box(x - 9.6 * m, y - 9.6 * m, 19.2 * m, 19.2 * m, 0.7 * m), z0, h - z0, "hi", { steps: 4, bevel: 0.25 }));
  // clips along the foot of the can
  const c = [];
  for (const d of [-7, 0, 7]) c.push(onY(y + 9.6 * m, x + (d - 1) * m, x + (d + 1) * m, z0 + 0.4 * m, z0 + 1.3 * m), onX(x + 9.6 * m, y + (d - 1) * m, y + (d + 1) * m, z0 + 0.4 * m, z0 + 1.3 * m));
  out.push(area("deep", c.join("")), L(c.join(""), { tone: "mid" }));
  for (const [px, py] of k.corners({ x: x - 9.6 * m, y: y - 9.6 * m, w: 19.2 * m, d: 19.2 * m }, 1.5 * m)) out.push(area("hole", k.ring(px, py, 0.5 * m, h, P, 14)), L(k.ring(px, py, 0.5 * m, h, P, 14), { tone: "mid" }));
  out.push(area("hole", R(5.9, h)), L(R(5.9, h), { tone: "hi" }));
  const zt = h + 1.1 * m, lens = [cyl(x, y, 5.1 * m, h - 0.1 * m, 0.35 * m, "hi", { steps: 48 }), cyl(x, y, 3.9 * m, h + 0.25 * m, 0.85 * m, "hi", { steps: 44 }), L(R(3.3, zt), { tone: "lo" }), area("hole", R(2.7, zt)), path("lens", R(2.15, zt)), path("glint", poly(range(12, (i) => { const a = 3.5 + i * 0.13; return [x + 1.5 * m * Math.cos(a), y + 1.5 * m * Math.sin(a), zt]; })))];
  return card("camera-module", out.join("")) + card("lens-elements", lens.join(""));
}

// ---------- the seven lenses in a tray ----------
function tray() {
  const t = box(1, 13, 22.6, 5.8, 1), out = [card("lens-elements", slab(t, BZ, 0.9, "hi", { steps: 4 }))], z = BZ + 0.9;
  let x = 2.1;
  LENS.forEach(([r], i) => {
    const R = (r + 0.42) * 0.37, cx = x + R, cy = 15.9, h = 0.4;
    x += 2 * R + 0.42;
    const o = [area("hole", k.ring(cx, cy, R + 0.25, z, P, 36)), L(k.ring(cx, cy, R + 0.25, z, P, 36), { tone: "mid" }), wrap("cm-disc", cyl(cx, cy, R, z, 0.3, "hi", { steps: 36 })), path("lens", k.ring(cx, cy, R * 0.8, z + 0.3, P, 36))];
    o.push(L(k.ring(cx, cy, R * 0.45, z + 0.3 + h * 0.3, P, 30), { tone: "hi" }), path("glint", poly(range(9, (j) => { const a = 3.6 + j * 0.14; return [cx + R * 0.62 * Math.cos(a), cy + R * 0.62 * Math.sin(a), z + 0.3]; }))));
    out.push(card("lens-elements", o.join("")));
  });
  return out.join("");
}

// ---------- the ribbon ----------
function ribbon() {
  const x0 = -8, x1 = -2.6, z = BZ + 0.75;
  const prof = [[9.6, z], [11, z], [12, BZ + 0.25], [18.6, BZ + 0.25]];
  const out = [], n = prof.length;
  for (let i = 0; i < n - 1; i++) out.push(path("flex", poly([[x0, prof[i][0], prof[i][1]], [x1, prof[i][0], prof[i][1]], [x1, prof[i + 1][0], prof[i + 1][1]], [x0, prof[i + 1][0], prof[i + 1][1]]], true)));
  out.push(L(range(10, (j) => { const x = x0 + 0.45 + j * 0.5; return poly(prof.map(([y, w]) => [x, y, w])); }).join(""), { tone: "mid" }));
  out.push(L(poly(prof.map(([y, w]) => [x0, y, w])) + poly(prof.map(([y, w]) => [x1, y, w])), { tone: "hi" }));
  // the plug, two rows of contacts
  const b = box(-9.4, 18, 8.2, 3.6, 0.4), zb = BZ;
  out.push(slab(b, zb, 0.7, "hi", { steps: 3 }), slab(box(-8.7, 18.7, 6.8, 2.2, 0.2), zb + 0.7, 0.7, "hi"), area("hole", outline(box(-8.1, 19.35, 5.6, 0.9, 0.1), zb + 1.4)));
  out.push(path("copper", range(12, (i) => { const x = -8.3 + i * 0.52; return top([[x, 18.75], [x + 0.26, 18.75], [x + 0.26, 19.2], [x, 19.2]], zb + 1.4, true) + top([[x, 20.4], [x + 0.26, 20.4], [x + 0.26, 20.85], [x, 20.85]], zb + 1.4, true); }).join("")));
  return card("sensor-link", out.join(""));
}

// ---------- the light: a slim beam from one point far above, closing on the sensor ----------
const HIT = [1.9, 0, 0.5];
function light() {
  const src = [-7, 0, 40], out = [];
  for (const u of [-1.7, -0.85, 0, 0.85, 1.7]) {
    const a = [u, 0, LENS[0][1](u)], up = (t) => [a[0] + (src[0] - a[0]) * t, 0, a[2] + (src[2] - a[2]) * t];
    const mid = [u * 1.05 + 0.25, 0, 5.2], low = [u * 0.75 + 1.05, 0, 2.7];
    out.push(ray([up(0.235), a, mid, low, HIT], "", 1), ball(up(0.1 + 0.03 * (u + 1.7)), 2));
  }
  out.push(ball(HIT, 2.2));
  return card("photon", out.join(""));
}

const BODY = [plinth(), whole(), floorParts(), housing(), nose(), section(), sensorPart(), light(), ribbon(), tray()];
write({
  file: "module", fig: "Fig 1", title: "Le module ouvert",
  label: "Le module caméra d'un téléphone, coupé en deux par l'axe de l'objectif. Au centre, sept lentilles superposées dans un tube noir, traversées par un fin faisceau de lumière. De chaque côté, une bobine de cuivre et des aimants. Dessous, une lame de verre teintée puis le capteur, entier, avec ses fils d'or. Un ruban souple sort vers l'avant et finit par un connecteur. À droite, le même module fermé, une boîte carrée avec un objectif rond. Devant, un plateau avec les sept lentilles alignées, de la plus petite à la plus grande.",
  caption: "Un module principal agrandi environ dix fois. Le boîtier, le moteur et l'objectif sont coupés ; le capteur et sa plaque sont laissés entiers. Le faisceau est celui d'un seul point de la scène. L'espace entre les lentilles est un peu ouvert pour qu'on les distingue ; le module fermé et le plateau sont dessinés plus petits.",
  body: [`<g class="cm">`, ...BODY, `</g>`],
  paths: {
    c01: [[-2.5, 0, 17], [0, 0, 8.3], [0.3, 0, 5.2], [1.05, 0, 2.7], HIT],
    c02: [[10, -5, 7.7], [-10, 0, 4], [-8, 9.6, -0.8], [-5.3, 12, BZ + 0.25], [-5.3, 19, BZ + 1.4]],
    c03: [[0, 0, 8.3], [0, 0, 7], [0, 0, 6], [0, 0, 5.2], [0, 0, 4.4], [0, 0, 3.6], [0, 0, 2.6]],
    c04: [[6.8, 0, 3], [6.8, 0, 5.6], [8.3, 0, 5.4], [8.3, 0, 1.5], [-8.3, 0, 1.5], [-6.8, 0, 3], [-6.8, 0, 5.6]],
    c05: [[0, 0, 2.4], [0, 0, 1.35], HIT, [-3, 2.4, 0.5], [3.5, 2.8, 0.5]],
  },
  readouts: { c01: "1,8 milliard → 6 600 photons", c02: "≈ 20 × 20 × 8 mm", c03: "14 surfaces · ≈ 93 % transmis", c04: "course ≈ 0,5 mm · ± 1°", c05: "6 600 → 5 800 photons" },
  holds: { c01: 1.4, c03: 1.4 },
  anchors: {
    photon: [-3.2, 0, 15], "lens-elements": [-2.2, 0, 6.2], "camera-module": [WX + 2, WY + 9.6 * WS, 1.6], "sensor-link": [-5.3, 15, BZ + 0.25],
    "voice-coil": [6.83, 0, 5.2], stabilisation: [-8.2, 0, 1.5], "infrared-filter": [-3.8, 0, 1.4], "image-sensor": [2.6, 2.6, 0.5],
  },
  extraCss: `<style>${CSS}
.hwf-figure .cm-bond{fill:none;stroke:#e3b877;stroke-width:.8px}
.hwf-figure .cm-magnet2{fill:color-mix(in srgb,var(--anatomy-mid) 88%,var(--anatomy-top));stroke:var(--anatomy-hi);stroke-width:.6px}
.hwf-figure .hwf-card[data-on] .cm-magnet2{fill:color-mix(in srgb,var(--anatomy-lit-top) 78%,var(--anatomy-lit));stroke:var(--anatomy-lit)}
.hwf-figure .cm-spring{fill:none;stroke:#f0cda9;stroke-width:1.2px;stroke-linejoin:round}
.hwf-figure .cm-noseside{fill:var(--anatomy-shade-3)}.hwf-figure .cm-nosetop{fill:var(--anatomy-top)}
.hwf-figure .cm-glint{fill:none;stroke:#f3f9ff;stroke-width:1.5px;stroke-linecap:round}
.hwf-figure .cm-flex{fill:color-mix(in srgb,#c98d5a 42%,var(--anatomy-top));stroke:none}
.hwf-figure .hwf-card[data-on] .cm-flex{fill:color-mix(in srgb,#8fd3f0 45%,var(--anatomy-lit-top))}
</style>`,
  en: {
    title: "The module, opened",
    label: "A phone's camera module, cut in half through the axis of the lens. In the middle, seven stacked lenses in a black barrel, crossed by a slim beam of light. On each side, a copper coil and magnets. Below, a tinted sheet of glass, then the sensor, left whole, with its gold wires. A flexible ribbon comes out at the front and ends in a connector. On the right, the same module closed, a square box with a round lens. In front, a tray with the seven lenses in a row, from smallest to largest.",
    caption: "A main module enlarged about ten times. The housing, motor and lens are cut; the sensor and its plate are left whole. The beam is that of a single point in the scene. The gaps between the lenses are opened slightly so they can be told apart; the closed module and the tray are drawn smaller.",
    readouts: { c01: "1.8 billion → 6,600 photons", c02: "≈ 20 × 20 × 8 mm", c03: "14 surfaces · ≈ 93% passed", c04: "travel ≈ 0.5 mm · ± 1°", c05: "6,600 → 5,800 photons" },
  },
});
