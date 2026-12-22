// Phase « Le disque, capot retiré » (h01–h05) of the hard drive page journey, framed by ../journey.mjs.
// The object: a 3.5-inch helium drive with its lid off and the front wall cut down, so that the nine platters
// show their edges; the comb of arms, the coil between its magnets, the ramp; below, the circuit board, let down
// from the case, with the data and power plugs. 1 world unit = 1 mm; z = 0 is the underside of the case.
import { journey } from "../journey.mjs";
import { kitOf, CSS, range, rad } from "./lib/common.mjs";

const W = 147, D = 102, H = 26, BZ = -24;
const J = await journey({
  page: "hdd", phase: "drive",
  fit: [[0, D, BZ], [W, D, BZ - 2], [W, 0, BZ], [0, 0, H], [W, 0, H], [0, D, 0], [W + 26, 40, BZ]],
  azimuth: 50, elevation: 42, width: 760, height: 580, pad: 16,
});
const { k, P, at, L, poly, card, write } = J;
const { box, cyl, prism, pol, arcPts, sectorRing, top, arc, cell, onX, onY, onZ, fill, both, ring, dots, screw, tube, ribbon, chip } = kitOf(J);

const C = [51, 51], R = 48.4, PV = [106, 62], ARM = 46;
const plate = (i) => 3.6 + i * 2.15; // underside of platter i
const TOPZ = plate(8) + 0.63;
const PHI = rad(236); // the arm, head at 40 mm from the centre

// ---------- the case ----------
const th = rad(50);
const cavity = [...arcPts(C[0], C[1], 49.4, th, 2 * Math.PI - th, 72), [90, 7], [137, 7], [140, 10], [140, 92], [137, 95], [90, 95]];
const base = () => {
  const out = [`<path class="iso-halo" d="${k.haloOf({ x: 4, y: 4, w: W - 8, d: D - 8, r: 4 }, BZ - 6, 4, P)}"/>`];
  return out.join("");
};
function shell() {
  const out = [box(0, 0, 0, W, D, 2.6, { m: "cast", tone: "hi", crease: "hi", r: 3 })];
  // mounting holes on the two long faces and seams of the casting
  out.push(fill("deep", k.sideRing([W, 24, 1.4], 0.9, "x", P)), fill("deep", k.sideRing([W, 78, 1.4], 0.9, "x", P)), fill("deep", k.sideRing([30, D, 1.4], 0.9, "y", P)), fill("deep", k.sideRing([108, D, 1.4], 0.9, "y", P)));
  // cavity floor
  out.push(fill("floor", top(cavity, 2.6)), L(top(cavity, 2.6), { tone: "lo" }));
  return card("enclosure", out.join(""));
}
// inner faces of the back walls, as strips that follow the cavity
function backWalls() {
  const [vx, vy] = k.towardViewer(P), out = [], n = cavity.length;
  const strips = [];
  cavity.forEach((a, i) => {
    const b = cavity[(i + 1) % n], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1;
    const nx = dy / l, ny = -dx / l; // the ring turns anticlockwise in (x, y): this normal points out, the face looks in
    const f = -(nx * vx + ny * vy);
    if (f > 0.02 && !(a[0] < 40 && a[1] > 59.9)) strips.push([a, b, f]);
  });
  for (const [a, b, f] of strips) out.push(`<path style="fill:color-mix(in srgb,var(--anatomy-shade-2),var(--anatomy-faint) ${Math.round(f * 70)}%);stroke:color-mix(in srgb,var(--anatomy-shade-2),var(--anatomy-faint) ${Math.round(f * 70)}%);stroke-width:.6" d="${poly([[...a, 2.6], [...b, 2.6], [...b, H], [...a, H]], true)}"/>`);
  return card("enclosure", out.join(""));
}
// the top rim, whole at the back and on the right, stopped where the front wall is cut away
const CUT = 93; // the right wall stops at this y
const outer = [[0, 60], [0, 3], [0.9, 0.9], [3, 0], [144, 0], [146.1, 0.9], [W, 3], [W, CUT]];
const inner = (() => { // back along the cavity, from the cut to the left wall
  const a = arcPts(C[0], C[1], 49.4, 2 * Math.PI - th, Math.PI - rad(10.5), 60);
  return [[140, CUT], [140, 10], [137, 7], [90, 7], ...a];
})();
const RIM = [...outer, ...inner];
function rimBack() {
  const out = [fill("rim", top(RIM, H)), L(top(RIM, H), { tone: "hi" })];
  // the ledge of the inner cover and the weld line of the outer one
  const weld = [[2, 60], [2, 3.6], [3.6, 2], [143.4, 2], [145, 3.6], [145, CUT]];
  out.push(L(top(weld, H, false), { tone: "mid" }));
  return card("enclosure helium", out.join(""));
}
const rimScrews = () => card("enclosure", [[5, 5], [60, 3.6 - 1.2], [97, 4.2], [118, 4.2], [142.6, 5.4], [143.4, 34], [143.4, 66], [143.4, 88]].map(([x, y]) => fill("deep", ring(x, y, 1, H, 16)) + L(ring(x, y, 1, H, 16), { tone: "mid" })).join(""));
// the outside of the walls that stay: right end (x = W) and the front right block
function outside() {
  const out = [];
  const right = onX(W, 3, CUT, 4.2, H), end = onY(CUT, 140, W, 4.2, H);
  out.push(fill("sideR", right), fill("cut", end), L(right + end, { tone: "hi" }));
  // casting recesses
  for (const [y0, y1] of [[8, 34], [38, 62], [66, 88]]) out.push(both("rec", onX(W, y0, y1, 8, 21), "lo"));
  // the label on the right end
  return card("enclosure", out.join(""));
}
// the wall cut down in front: a low lip with a bright section
const lip = () => {
  const r = [[0, 60], ...arcPts(C[0], C[1], 49.4, Math.PI - rad(10.5), th, 40), [90, 95], [137, 95], [140, 92], [W, 92], [W, 99], [146.1, 101.1], [144, D], [3, D], [0.9, 101.1], [0, 99]];
  const end = poly([[0, 60, 4.2], [1.6, 60, 4.2], [1.6, 60, H], [0, 60, H]], true);
  return card("enclosure", prism(r, 2.6, 4.2, { m: "cut", tone: "hi", crease: "hi" }) + both("cut", end, "hi"));
};

// ---------- the pack ----------
const local = (r, a) => pol(PV[0], PV[1], r, a);
// one arm of the comb: a tapered aluminium finger, then the steel spring
const finger = [local(7, PHI + 1.15), local(16, PHI + 0.42), local(31, PHI + 0.075), local(31, PHI - 0.075), local(16, PHI - 0.42), local(7, PHI - 1.15)];
const spring = [local(29, PHI + 0.06), local(44, PHI + 0.028), local(47, PHI + 0.02), local(47, PHI - 0.02), local(44, PHI - 0.028), local(29, PHI - 0.06)];
function arm(i) {
  const z = i === 0 ? plate(0) - 1.5 : plate(i - 1) + 0.63 + 0.34, out = [];
  out.push(prism(finger, z, z + 0.85, { m: "bright", tone: "hi", crease: "hi", convex: true }));
  if (i === 9) {
    // lightening hole and rivet of the top finger
    out.push(fill("dark", top([local(14, PHI + 0.16), local(24, PHI + 0.07), local(24, PHI - 0.07), local(14, PHI - 0.16)], z + 0.85)), L(top([local(14, PHI + 0.16), local(24, PHI + 0.07), local(24, PHI - 0.07), local(14, PHI - 0.16)], z + 0.85), { tone: "mid" }));
    out.push(prism(spring, z + 0.1, z + 0.4, { m: "white", tone: "hi", crease: "hi", convex: true }), cyl(...local(29.5, PHI), 1, z + 0.85, z + 1.1, { m: "white", steps: 16 }));
    out.push(prism([local(43.6, PHI + 0.02), local(45.2, PHI + 0.02), local(45.2, PHI - 0.02), local(43.6, PHI - 0.02)], z + 0.4, z + 0.8, { m: "deep", tone: "hi", convex: true }));
  } else out.push(prism(spring, z + 0.1, z + 0.4, { m: "white", tone: "mid", convex: true }));
  return card("actuator", out.join(""));
}
function platter(i) {
  const z = plate(i), last = i === 8;
  const out = [cyl(C[0], C[1], R, z, z + 0.63, { m: "mirror", tone: "hi", crease: "hi", steps: 120 })];
  if (last) {
    const t = z + 0.63;
    // light on the polished face: soft opposite sectors, then a few fine circles
    for (const [a0, a1, c] of [[0.72, 1.16, "a"], [0.84, 1.02, "a"], [3.86, 4.3, "a"], [3.98, 4.16, "a"], [2.3, 2.62, "b"], [5.44, 5.76, "b"]]) out.push(`<path class="hd-sheen-${c}" d="${cell(C[0], C[1], 17.4, 47.6, a0, a1, t, 14)}"/>`);
    out.push(L([46.8, 40, 31, 22, 17.6].map((r) => arc(C[0], C[1], r, t, 0, 2 * Math.PI, 96)).join(""), { tone: "lo" }));
  } else out.push(cyl(C[0], C[1], 16.6, z + 0.63, z + 2.15, { m: "metal", tone: "mid", steps: 40 }));
  return card("platter", out.join(""));
}
function clamp() {
  const z = TOPZ, out = [cyl(C[0], C[1], 16.6, z, z + 1.1, { m: "metal", tone: "hi", crease: "hi", steps: 56, bevel: 0.6 })];
  for (const i of range(6)) { const [x, y] = pol(C[0], C[1], 12, rad(i * 60 + 12)); out.push(screw(x, y, z + 1.1, 1.7)); }
  for (const i of range(6)) { const [x, y] = pol(C[0], C[1], 12, rad(i * 60 + 42)); out.push(fill("dark", ring(x, y, 0.9, z + 1.1, 14))); }
  out.push(cyl(C[0], C[1], 7.4, z + 1.1, z + 1.7, { m: "bright", tone: "hi", steps: 40 }), fill("dark", ring(C[0], C[1], 3, z + 1.7, 24)), L(ring(C[0], C[1], 3, z + 1.7, 24) + ring(C[0], C[1], 5, z + 1.7, 28), { tone: "hi" }));
  return card("spindle", out.join(""));
}
// ---------- pivot, coil, magnets ----------
const block = () => card("actuator", prism([local(8.4, PHI + 1.5), local(9, PHI + 0.7), local(9, PHI - 0.7), local(8.4, PHI - 1.5), local(12, PHI + Math.PI + 0.5), local(12, PHI + Math.PI - 0.5)], 3, TOPZ + 1.2, { m: "metal", tone: "hi", convex: true }));
const pivot = () => { const z = TOPZ + 1.2; return card("actuator", cyl(PV[0], PV[1], 6, z, z + 0.8, { m: "bright", tone: "hi", steps: 36 }) + cyl(PV[0], PV[1], 3.4, z + 0.8, z + 1.4, { m: "metal", tone: "hi", steps: 28 }) + fill("dark", ring(PV[0], PV[1], 1.3, z + 1.4, 6))); };
const back = PHI - Math.PI; // direction of the coil
const mag = (z0, z1, a0, a1, m) => prism(sectorRing(PV[0], PV[1], 13.5, 33, a0, a1, 18), z0, z1, { m, tone: "hi", crease: "mid" });
const lowMagnet = () => card("voice-coil", mag(2.6, 5, back - 0.95, back + 0.62, "metal") + mag(5, 7.6, back - 0.85, back + 0.54, "magnet"));
function coil() {
  const c = (r0, r1, w, z) => { const a = w; return [...arcPts(PV[0], PV[1], r1, back - a, back + a, 12), ...arcPts(PV[0], PV[1], r0, back + a * 0.86, back - a * 0.86, 8)]; };
  const out = [prism(c(11, 31, 0.36), 10, 13.4, { m: "copper", tone: "hi", crease: "hi" })];
  for (const [r0, r1, w] of [[12, 30, 0.32], [13, 29, 0.28], [14, 28, 0.24], [15, 27, 0.2]]) out.push(L(top(c(r0, r1, w), 13.4), { tone: "mid" }));
  out.push(fill("deep", top(c(16.4, 25.6, 0.14), 13.4)), L(top(c(16.4, 25.6, 0.14), 13.4), { tone: "hi" }));
  return card("voice-coil", out.join(""));
}
const highMagnet = () => card("voice-coil", mag(15.4, 17.4, back - 0.95, back - 0.44, "magnet") + mag(17.4, 20.4, back - 1.02, back - 0.44, "metal") + screw(...local(30, back - 0.9), 20.4, 1.7) + screw(...local(17, back - 0.72), 20.4, 1.2));
const posts = () => card("voice-coil", cyl(134.6, 88, 2.4, 2.6, 20.4, { m: "metal", steps: 20 }) + screw(134.6, 88, 20.4, 1.7));
// ---------- ramp, flex cable, filter ----------
function rampPart() {
  const [x, y] = local(49, rad(251)), a = rad(251), u = [Math.cos(a + Math.PI / 2), Math.sin(a + Math.PI / 2)], v = [Math.cos(a), Math.sin(a)];
  const q = (s, t) => [x + u[0] * s + v[0] * t, y + u[1] * s + v[1] * t];
  const out = [prism([q(-3.2, -3), q(4.4, -3), q(4.4, 2.4), q(-3.2, 2.4)], 2.6, TOPZ + 1.6, { m: "white", tone: "hi", crease: "hi", convex: true })];
  // one slot per platter, seen on the near side
  for (const i of range(9)) out.push(L(poly([[...q(4.4, 2.4), plate(i) + 1], [...q(-3.2, 2.4), plate(i) + 1]]), { tone: "lo" }));
  out.push(fill("mid", top([q(-1.6, -3), q(1.4, -3), q(1.4, 2.4), q(-1.6, 2.4)], TOPZ + 1.6)), cyl(...q(3, -0.4), 0.9, TOPZ + 1.6, TOPZ + 2, { m: "metal", steps: 14 }));
  return card("ramp", out.join(""));
}
function flex() {
  const z1 = 17, a = [[111, 53, z1], [118, 46, 15], [124, 34, 12], [124, 22, 8]], up = a.map(([x, y, z]) => [x, y, z - 6]);
  up[3] = [124, 22, 3];
  return box(114, 11, 2.6, 135, 24, 7.6, { m: "deep", tone: "mid", r: 1 }) + range(8).map((i) => fill("gold", onZ(7.6, 116 + i * 2.2, 117.2 + i * 2.2, 13, 21))).join("") + ribbon(a, up, "copper", "mid") + box(108.6, 50.4, 11, 114, 53, 16, { m: "chip", tone: "mid" });
}
const filter = () => box(9, 9, 2.6, 15, 15, 16, { m: "white", tone: "mid", r: 1 });
// helium atoms, drifting round with the platters
const gas = () => {
  let s = 11; const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647), pts = [];
  while (pts.length < 34) { const r = 18 + rnd() * 30, a = rnd() * 6.283, z = TOPZ + 1.5 + rnd() * 4.5; const [x, y] = pol(C[0], C[1], r, a); if (Math.hypot(x - 86, y - 34) > 14 && !(x > 74 && y > 16 && y < 66)) pts.push([x, y, z]); }
  for (const [x, y] of [[128, 40], [132, 58], [120, 60], [100, 86], [97, 14], [132, 30]]) pts.push([x, y, 19]);
  return card("helium", dots(pts, 1.5, "gas"));
};

// ---------- the board, let down under the case ----------
const B = { x0: 34, x1: 145, y0: 4, y1: 100 };
function board() {
  const z = BZ, t = z + 1.4, out = [];
  const outline = [[B.x0, B.y0], [B.x1, B.y0], [B.x1, B.y1], [62, B.y1], [58, 88], [B.x0, 80]];
  out.push(prism(outline, z, t, { m: "pcb", tone: "hi", crease: "hi" }));
  // copper runs
  const run = (...p) => top(p, t, false);
  out.push(L([run([70, 98], [76, 92], [84, 92]), run([70, 96], [75, 90], [84, 90]), run([106, 90], [114, 90]), run([106, 88], [112, 88]), run([106, 86], [114, 80]), run([140, 60], [134, 66], [134, 78]), run([138, 56], [131, 64], [131, 78]), run([128, 90], [132, 94], [140, 94])].join(""), { tone: "lo" }));
  // parts along the two edges the case leaves in view
  out.push(chip(86, 80, 18, 16, t, 1.6), chip(114, 84, 12, 13, t, 1.3), chip(68, 88, 9, 7, t, 1.1), chip(124, 60, 12, 12, t, 1.6));
  out.push(range(5).map((i) => box(80, 82 + i * 3, t, 82, 83.4 + i * 3, t + 1, { m: "gold", tone: "mid" })).join(""), box(131, 82, t, 139, 90, t + 3, { m: "deep", tone: "hi", r: 1 }), cyl(135, 86, 2.6, t + 3, t + 3.2, { m: "metal", steps: 20 }));
  out.push(box(124, 48, t, 130, 53, t + 1.6, { m: "gold" }), range(6).map((i) => box(108 + i * 3, 98 - 0.6, t, 109.6 + i * 3, 99.2, t + 0.8, { m: "gold", tone: "lo" })).join(""));
  // screw eyes
  for (const [x, y] of [[141, 97], [141, 7], [66, 97.4]]) out.push(fill("gold", ring(x, y, 2, t, 20)), fill("deep", ring(x, y, 1, t, 16)), L(ring(x, y, 2, t, 20), { tone: "mid" }));
  return card("drive-board", out.join(""));
}
// the four long screws that show where the board goes
const bolts = (list) => card("drive-board", list.map(([x, y]) => L(poly([[x, y, BZ + 1.8], [x, y, 0]]), { tone: "mid", dashed: true })).join(""));
function plugs() {
  const z = BZ + 1.4, out = [];
  // the connector block on the short edge: 7 contacts for data, 15 for power
  out.push(box(139, 12, z, 149, 46, z + 5.4, { m: "deep", tone: "hi", crease: "hi", r: 0.6 }));
  out.push(both("dark", onX(149, 14, 24, z + 1.1, z + 4.3), "mid"), both("dark", onX(149, 26, 44, z + 1.1, z + 4.3), "mid"));
  out.push(fill("mid", onX(149, 15, 23, z + 2.2, z + 3.1)), fill("mid", onX(149, 27, 43, z + 2.2, z + 3.1)));
  out.push(range(15).map((i) => fill("gold", onX(149, 27.4 + i * 1.04, 28 + i * 1.04, z + 2.2, z + 3.1))).join(""));
  return out.join("");
}
function cable() {
  const z = BZ + 4.1, out = [];
  out.push(tube([[160, 19, z], [168, 19, z - 1], [174, 24, z - 6], [178, 34, z - 14]], 13, "cable"));
  out.push(box(149.2, 13.6, z - 2.4, 160, 24.4, z + 2.4, { m: "mid", tone: "hi", crease: "hi", r: 0.8 }), L(range(4).map((i) => poly([[152.4 + i * 1.8, 14.6, z + 2.4], [152.4 + i * 1.8, 23.4, z + 2.4]])).join(""), { tone: "lo" }));
  return out.join("");
}

const pack = range(9).map((i) => arm(i) + platter(i)).join("");
const BODY = [
  base(), board(), bolts([[141, 7]]), card("sata", plugs() + cable()), bolts([[66, 97.4], [141, 97]]),
  shell(), backWalls(), filter(), rampPart(), flex(), lowMagnet(),
  pack, clamp(), block(), coil(), arm(9), pivot(), posts(), highMagnet(),
  lip(), rimBack(), rimScrews(), outside(), gas(),
];
const head = [...local(44.5, PHI), TOPZ + 1.5];
write({
  file: "drive", fig: "Fig 1", title: "Le disque, capot retiré",
  label: "Un disque dur de 3,5 pouces ouvert. Neuf plateaux brillants sont empilés sur un même moyeu ; la paroi de devant est coupée presque à ras pour montrer leurs tranches. Un peigne de bras passe entre eux et pivote à droite, devant une bobine de cuivre prise entre des aimants. Une rampe blanche attend les têtes au bord des plateaux. Dessous, la carte électronique est descendue, avec sa prise et son câble SATA.",
  caption: "Un disque de serveur à neuf plateaux, rempli d'hélium. Le capot est retiré et la paroi de devant est coupée. La carte, normalement vissée contre le fond, est descendue de deux centimètres. La moitié de l'aimant supérieur est enlevée pour montrer la bobine. Les points clairs représentent l'hélium.",
  body: [`<g class="hd dr">`, ...BODY, `</g>`],
  paths: {
    h01: [[178, 34, BZ - 10], [168, 19, BZ + 3], [150, 19, BZ + 4], [140, 19, BZ + 6]],
    h02: arcPts(C[0], C[1], 40, rad(150), rad(-60), 24).map(([x, y]) => [x, y, TOPZ]),
    h03: [[PV[0], PV[1], TOPZ + 2.4], [...local(20, PHI), TOPZ + 1.6], head, [...local(47, rad(249)), TOPZ + 1.6]],
    h04: arcPts(C[0], C[1], 32, rad(20), rad(330), 24).map(([x, y]) => [x, y, TOPZ + 4]),
    h05: [[95, 88, BZ + 3], [120, 90, BZ + 3], [141, 97, BZ + 2], [141, 97, 0], [...local(24, back), 13.4]],
  },
  readouts: { h01: "4 096 octets à l'adresse 1 234 567 890", h02: "7 200 tr/min · un tour en 8,33 ms", h03: "18 têtes, une seule au travail", h04: "9 plateaux au lieu de 5 ou 6", h05: "5 V : puces · 12 V : moteurs · ≈ 6 W" },
  anchors: {
    enclosure: [W, 60, 20], sata: [155, 19, BZ + 6.4], platter: [30, 74, TOPZ], spindle: [C[0], C[1], TOPZ + 1.7], actuator: [...local(10, PHI), TOPZ + 1.6],
    ramp: [...local(49, rad(251)), TOPZ + 1.6], helium: [22, 34, TOPZ + 4], "drive-board": [95, 88, BZ + 3], "voice-coil": [...local(24, back), 13.4],
  },
  extraLive: `
const gas = [...svg.querySelectorAll('.d-gas circle')], cx = ${at([C[0], C[1], TOPZ + 3])[0].toFixed(1)}, cy = ${at([C[0], C[1], TOPZ + 3])[1].toFixed(1)}, q = ${Math.sin(rad(42)).toFixed(4)};
const home = gas.slice(0, 34).map((c) => { const x = +c.getAttribute('cx') - cx, y = (+c.getAttribute('cy') - cy) / q; return [Math.hypot(x, y), Math.atan2(y, x)]; });
let turn = 0;
function phaseFrame({ dt, calm }) {
  if (calm) return;
  turn += dt * 0.35;
  home.forEach(([r, a], i) => { gas[i].setAttribute('cx', (cx + r * Math.cos(a - turn)).toFixed(1)); gas[i].setAttribute('cy', (cy + q * r * Math.sin(a - turn)).toFixed(1)); });
}
`,
  extraCss: CSS.replace("</style>", `
.dr .f-rim{fill:color-mix(in srgb,var(--anatomy-faint),var(--anatomy-lo) 70%)}
.dr .f-sideR{fill:color-mix(in srgb,var(--anatomy-top),var(--anatomy-faint) 55%)}
.dr .f-sideC{fill:color-mix(in srgb,var(--anatomy-top),var(--anatomy-faint) 25%)}
.dr .f-sideF{fill:var(--anatomy-shade-3)}
.dr .f-rec{fill:var(--anatomy-shade-2)}
.dr .m-cut{--t:color-mix(in srgb,var(--anatomy-lo),var(--anatomy-mid) 70%)}
.dr .hwf-card[data-on] .d-gas circle{stroke:var(--anatomy-lit);stroke-opacity:.35;stroke-width:3.4px}
.dr .hd-sheen-a{fill:var(--anatomy-hi);opacity:.2}.dr .hd-sheen-b{fill:var(--anatomy-shade-0);opacity:.16}
.dr .hwf-card[data-on] .f-rim{fill:color-mix(in srgb,var(--anatomy-lit-top),var(--anatomy-lit) 22%)}
.dr .hwf-card[data-on] .f-sideR{fill:var(--anatomy-lit-top)}.dr .hwf-card[data-on] .f-sideF,.dr .hwf-card[data-on] .f-sideC,.dr .hwf-card[data-on] .f-rec{fill:var(--anatomy-lit-shade)}
</style>`),
  en: {
    title: "The drive with its lid off",
    label: "An open 3.5-inch hard drive. Nine shiny platters are stacked on one hub; the front wall is cut away to show their edges. A comb of arms reaches between them and pivots on the right, in front of a copper coil held between magnets. A white ramp waits for the heads at the edge of the platters. Below, the circuit board has been lowered, with its socket and SATA cable.",
    caption: "A nine-platter server drive filled with helium. The lid is off and the front wall is cut away. The board, normally screwed against the base, is lowered by two centimetres. Half of the upper magnet is removed to show the coil. The pale dots stand for helium.",
    readouts: { h01: "4,096 bytes at address 1,234,567,890", h02: "7,200 rpm · 8.33 ms per turn · 30 m/s", h03: "18 heads, only one at work", h04: "9 platters instead of 5 or 6", h05: "5 V: chips · 12 V: motors · ≈ 6 W" },
  },
});
