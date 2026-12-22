// Phase "The opened box" (p01-p05) of the power supply page, framed by ../journey.mjs.
// The object: a modular ATX power supply, its lid (fan, grille, label) lifted off, seen from its long open side.
// Right: the mains socket and its cord. Then, towards the left: interference filter, rectifier and correction
// stage on a heatsink, wound ring, large capacitor, chopper, transformer, output capacitors, modular socket wall
// with three cables plugged in. 1 unit = 1 mm; the parts are at their real size.
import { journey } from "../journey.mjs";
import { kit } from "./lib.mjs";

const W = 150, LN = 160, H = 86, UP = 152; // box, and how far the lid is lifted
const J = await journey({
  page: "psu", phase: "box",
  fit: [[0, 0, UP + H], [W, 0, UP + H], [0, LN, UP + H], [W, 262, 0], [250, 120, 0], [215, 180, 0], [205, -36, 20], [W, LN, 0]],
  azimuth: 27, elevation: 33, width: 760, height: 600, pad: 12,
});
const { k, P, at, L, poly, card } = J;
const T = kit(J);
const { range, face, line, lines, dots, onZ, onX, onY, circle, box, cyl, prism, rod, curve, wire, toroid, can, to220, chip, housing, add, cls } = T;

// ---------- the steel tray: floor, socket wall (right), modular wall (left) ----------
const Z = 7.6; // top of the circuit board
const floor = card("psu-box", `<path class="iso-halo" d="${k.haloOf({ x: 0, y: 0, w: W, d: LN, r: 2 }, -2, 2, P)}"/>` + box(0, 0, 0, W, LN, 1, { r: 1, crease: "mid" }) +
  lines([[[3, 3, 1], [W - 3, 3, 1], [W - 3, LN - 3, 1], [3, LN - 3, 1], [3, 3, 1]]], "lo"));
{
  // the wall of the mains socket, seen from inside: honeycomb, socket body, switch
  const o = [box(0, 0, 1, W, 1.2, H - 1, { r: 0 })], hex = [];
  for (let r = 0; r < 11; r++) for (let c = 0; c < 13; c++) {
    const x = 9 + c * 6.6 + (r % 2) * 3.3, z = 13 + r * 6;
    if (x < 88) hex.push(range(6, (i) => { const t = (i * Math.PI) / 3 + Math.PI / 6; return [x + 3 * Math.cos(t), 1.2, z + 3 * Math.sin(t)]; }));
  }
  o.push(hex.map((h) => face(h, 0)).join(""), L(hex.map((h) => poly(h, true)).join(""), { tone: "lo" }));
  add("psu-box", [0, 0, 1, W, 1.2, H], o.join(""));
  add("ac-inlet", [108, 1.2, 42, 140, 20, 74], box(108, 1.2, 42, 32, 14, 32, { name: "ps-epoxy", r: 1 }) +
    [[116, 66], [132, 66], [124, 50]].map(([x, z]) => cls("ps-metal", box(x - 2.4, 15.2, z, 4.8, 4.6, 1, { r: 0 }))).join(""));
  add("ac-inlet", [94, 1.2, 50, 104, 13, 66], box(94, 1.2, 50, 10, 11, 16, { name: "ps-epoxy", r: 0.6 }));
}
{
  // the modular wall and its circuit board
  add("modular-board", [6, 151, Z, 144, 153, 80], box(6, 151, Z, 138, 1.6, 72, { name: "ps-pcb", r: 0.4 }) + lines(range(8, (i) => [[16 + i * 16, 152.6, 14], [16 + i * 16, 152.6, 74]]), "lo") +
    dots(range(40, (i) => [12 + (i % 20) * 6.6, 151, i < 20 ? 26 : 60]), 0.6, "hi"));
  add("psu-box modular-board", [0, LN - 1.2, 1, W, LN, H], box(0, LN - 1.2, 1, W, 1.2, H - 1, { r: 0 }));
}
// ---------- the main circuit board ----------
add("", [5, 5, 1, 145, 149, Z], [[10, 10], [140, 10], [140, 144], [10, 144]].map(([x, y]) => cyl(x, y, 2.4, 1, 5, { name: "ps-metal" })).join("") + box(5, 5, 6, 140, 144, 1.6, { name: "ps-pcb", r: 1, crease: "mid" }) +
  `<path class="ps-pour" d="${poly(onZ(Z, 8, 128, 142, 146), true)}"/><path class="ps-pour" d="${poly(onZ(Z, 24, 52, 142, 110), true)}"/>` +
  lines([[[8, 119, Z], [142, 119, Z]], [[8, 125, Z], [142, 125, Z]]], "mid") + dots(range(46, (i) => [12 + i * 2.8, 147, Z]), 0.5, "mid"));

// filter: fuse, surge disc, box capacitors, two rings, small discs, relay
add("", [128, 10, Z, 135, 34, 17], rod("y", 131.5, Z + 4, 3, 11, 33, { name: "ps-sleeve" }) + lines([[[131.5, 11, Z], [131.5, 11, Z + 4]], [[134, 33, Z], [134, 33, Z + 3]]], "hi"));
add("", [16, 14, Z, 46, 44, 28], toroid(31, 29, Z + 1, 13, 6.4, 13, 26, { gaps: [[78, 102], [258, 282]] }));
add("", [54, 14, Z, 84, 44, 28], toroid(69, 29, Z + 1, 13, 6.4, 13, 26, { gaps: [[78, 102], [258, 282]] }));
add("", [92, 14, Z, 104, 40, 30], box(92, 14, Z, 11, 26, 20, { name: "ps-plastic", r: 0.6, bevel: 0.6 }) + line(onX(103, 17, Z + 4, 37, Z + 16), "lo", true));
add("", [110, 17, Z, 118, 36, 26], box(110, 17, Z, 8, 19, 15, { name: "ps-plastic", r: 0.6, bevel: 0.6 }));
for (const y of [38, 46]) add("", [134, y, Z, 137, y + 6, 18], rod("x", y + 3, Z + 6, 3, 134, 136.4, { name: "ps-sleeve" }) + lines([[[136, y + 1, Z], [136, y + 1.6, Z + 4]], [[136, y + 5, Z], [136, y + 4.4, Z + 4]]], "hi"));
add("", [108, 42, Z, 112, 54, 24], rod("x", 48, Z + 9, 6, 108, 111.4, { name: "ps-sleeve" }) + lines([[[111, 45, Z], [111, 46, Z + 4]], [[111, 51, Z], [111, 50, Z + 4]]], "hi"));
add("", [118, 42, Z, 131, 60, 24], box(118, 42, Z, 13, 17, 15, { name: "ps-plastic", r: 0.6, bevel: 0.6 }) + lines([[[121, 45, Z + 15], [121, 56, Z + 15]]], "lo"));

// heatsinks along the far side, with a comb of fins, and what is screwed to them
function comb(ids, y0, y1, h) {
  const fins = range(Math.floor((y1 - y0 - 2) / 4.2), (i) => y0 + 1 + i * 4.2);
  add(ids, [9, y0, Z, 20, y1, Z + h + 9], box(15, y0, Z, 3, y1 - y0, h, { name: "ps-alu", r: 0 }) + box(9, y0, Z + h, 11, y1 - y0, 1.6, { name: "ps-alu", r: 0 }) + fins.map((y) => box(9, y, Z + h + 1.6, 11, 1.4, 7, { name: "ps-alu", r: 0, crease: "none" })).join(""));
}
comb("heatsink", 50, 104, 42);
add("heatsink", [20, 52, Z, 27, 74, 42], box(20.4, 52, Z + 7, 4.4, 21, 17, { name: "ps-epoxy", r: 0.4 }) + lines(range(4, (i) => [[22.6, 55 + i * 5, Z], [22.6, 55 + i * 5, Z + 7]]), "hi") + line(circle([24.8, 62.5, Z + 18], 2, "x", 16), "hi", true));
for (const y of [77, 90]) add("heatsink", [20, y, Z, 27, y + 11, 34], to220(20.4, y, Z));
comb("heatsink", 108, 142, 34);
for (const y of [110, 123]) add("heatsink", [20, y, Z, 27, y + 11, 34], to220(20.4, y, Z));

// wound ring of the correction stage, the large capacitor
add("", [94, 60, Z, 134, 100, 27], toroid(114, 80, Z + 1, 19, 9.2, 17, 34, { gaps: [[262, 278]] }));
const CAP = [55, 82, 17.5, 52];
add("bulk-capacitor residual-charge", [37, 64, Z, 73, 100, 62], can(CAP[0], CAP[1], CAP[2], Z, CAP[3]));
// resonant capacitor and small coil, standby transformer, three optocouplers over the bare strip
add("", [34, 102.5, Z, 52, 109, 24], box(34, 102.5, Z, 18, 6, 14, { name: "ps-plastic", r: 0.6, bevel: 0.6 }));
{
  const x = 121.5, y = 102;
  add("standby-converter", [x, y, Z, x + 19, y + 20, 28], [box(x + 0.5, y + 1, Z, 18, 18, 3, { name: "ps-epoxy" }), box(x + 0.5, y + 3.6, Z + 3, 18, 12.6, 4, { name: "ps-ferrite" }), box(x + 4, y + 0.6, Z + 5, 11, 18.8, 10, { name: "ps-sleeve", r: 2.4, steps: 5 }),
    box(x + 0.5, y + 3.6, Z + 7, 3.4, 12.6, 9, { name: "ps-ferrite" }), box(x + 15.1, y + 3.6, Z + 7, 3.4, 12.6, 9, { name: "ps-ferrite" }), box(x + 0.5, y + 3.6, Z + 16, 18, 12.6, 4, { name: "ps-ferrite", bevel: 0.6 })].join(""));
}
for (const x of [44, 54, 64]) add("", [x, 117, Z, x + 6, 127, 13], chip(x, 119, Z, 5, 6, 3.6, 2, { along: "x", leg: 1.6 }));
add("standby-converter", [126, 125.5, Z, 136, 135.5, 24], can(131, 130.5, 4.6, Z, 13));
// main transformer
{
  const x = 75, y = 103.5, o = [];
  o.push(box(x, y, Z, 42, 30, 4, { name: "ps-epoxy", r: 0.6 }));
  o.push(box(x + 1, y + 4, Z + 4, 40, 22, 5, { name: "ps-ferrite", r: 0.4 }));
  o.push(cls("ps-tape", box(x + 6, y - 0.6, Z + 6, 30, 31.2, 19, { r: 8, steps: 7, name: "ps-sleeve", inner: "" })) + L([Z + 11, Z + 16, Z + 21].map((z) => k.sideSeam({ x: x + 6, y: y - 0.6, w: 30, d: 31.2, r: 8 }, z, P, 7)).join(""), { tone: "lo" }));
  o.push(box(x + 1, y + 4, Z + 9, 5, 22, 17, { name: "ps-ferrite", r: 0.3 }), box(x + 36, y + 4, Z + 9, 5, 22, 17, { name: "ps-ferrite", r: 0.3 }), box(x + 1, y + 4, Z + 26, 40, 22, 6, { name: "ps-ferrite", r: 0.4, bevel: 0.8 }));
  o.push(lines([[[x + 6, y + 15, Z + 32], [x + 36, y + 15, Z + 32]]], "lo"));
  add("", [x, y - 1, Z, x + 42, y + 31, Z + 32], o.join(""));
}
// output side: rows of capacitors, an upright board with its two coils
for (const [x, y, h] of [[62, 142, 16], [73, 142, 16], [84, 143, 18], [95, 143, 18]]) add("", [x - 4.4, y - 4.4, Z, x + 4.4, y + 4.4, Z + h], can(x, y, 4.2, Z, h, { sleeve: false, stripe: false, marks: "" }));
for (const [x, y, h] of [[137, 141.6, 22], [126.4, 142.6, 22], [115.8, 142.6, 22], [105.4, 142.6, 22]]) add("", [x - 4.6, y - 4.6, Z, x + 4.6, y + 4.6, Z + h], can(x, y, 4.5, Z, h));

// ---------- lid ----------
const Zl = UP, Zt = UP + H;
function lid() {
  const o = [];
  // the open end: dark inside, far side sheet, fan body
  o.push(cls("iso-solid", `<path class="iso-fill" d="${poly(onY(LN, 0, Zl, W, Zt), true)}"/>` + face(onX(0.8, 0, Zl, LN, Zt), 1) + line(onX(0.8, 0, Zl, LN, Zt), "lo", true)));
  o.push(card("fan", box(8, 12, Zt - 27, 134, 134, 26, { name: "ps-epoxy", r: 5, steps: 5 })));
  // side sheet with its label, warning sign, efficiency badge and air slots
  const side = [box(W - 0.9, 0, Zl, 0.9, LN, H, { r: 0, crease: "hi" })];
  o.push(card("psu-box", side.join("") + lines([[[W, 2.4, Zl + 2.4], [W, LN - 2.4, Zl + 2.4], [W, LN - 2.4, Zt - 2.4], [W, 2.4, Zt - 2.4], [W, 2.4, Zl + 2.4]]], "lo") + dots([[W, 6, Zl + 6], [W, LN - 6, Zl + 6]], 1.6, "hi")));
  const lab = (y0, z0, y1, z1, sh) => face(onX(W, y0, Zl + z0, y1, Zl + z1), sh) + line(onX(W, y0, Zl + z0, y1, Zl + z1), "hi", true);
  const rows = range(7, (i) => 18 + i * 7);
  o.push(card("power-rating", cls("ps-metal", lab(46, 14, 122, 72, 1)) +
    lines([...rows.map((z) => [[W, 50, Zl + z], [W, 118, Zl + z]]), ...[50, 74, 88, 103, 118].map((y) => [[W, y, Zl + 18], [W, y, Zl + 60]])], "mid") +
    lines(rows.slice(0, 6).flatMap((z) => [[[W, 115, Zl + z + 3.5], [W, 106, Zl + z + 3.5]], [[W, 100, Zl + z + 3.5], [W, 94, Zl + z + 3.5]], [[W, 85, Zl + z + 3.5], [W, 78, Zl + z + 3.5]], [[W, 71, Zl + z + 3.5], [W, 56, Zl + z + 3.5]]]), "hi") +
    lines([[[W, 118, Zl + 66], [W, 88, Zl + 66]], [[W, 84, Zl + 66], [W, 74, Zl + 66]]], "hi")));
  const c = [W, 30, Zl + 54];
  o.push(card("efficiency", cls("ps-metal", face(circle(c, 11, "x", 36), "top")) + line(circle(c, 11, "x", 36), "hi", true) + line(circle(c, 8.6, "x", 32), "mid", true) + line([[W, 35, Zl + 54], [W, 31, Zl + 49], [W, 24.6, Zl + 60]], "hi")));
  const tri = [[W, 41, Zl + 14], [W, 19, Zl + 14], [W, 30, Zl + 33]];
  o.push(card("residual-charge", cls("ps-metal", face(tri, "top")) + line(tri, "hi", true) + line([[W, 29, Zl + 28], [W, 33, Zl + 21.4], [W, 28.4, Zl + 21.6], [W, 31, Zl + 15.6]], "hi")));
  const slots = range(8, (i) => range(3, (j) => onX(W, 130 + j * 9 - 1, Zl + 15 + i * 7, 136 + j * 9 - 1, Zl + 18 + i * 7))).flat();
  o.push(card("psu-box", slots.map((s) => face(s, 0)).join("") + L(slots.map((s) => poly(s, true)).join(""), { tone: "lo" })));
  // the top sheet, the round opening, the blades, the wire grille
  const cx = 75, cy = 79, R = 63;
  o.push(card("psu-box", box(0, 0, Zt, W, LN, 0.9, { r: 1.2, crease: "hi" }) + dots([[6, 6], [144, 6], [6, 154], [144, 154], [16, 20], [134, 20], [16, 138], [134, 138]].map(([x, y]) => [x, y, Zt + 0.9]), 1.7, "hi")));
  const zt = Zt + 0.9, fan = [face(circle([cx, cy, zt], R, "z", 72), 0)];
  for (let i = 0; i < 9; i++) {
    const b = range(9, (j) => { const r = 20 + (j / 8) * 40, t = (i / 9) * 2 * Math.PI + (j / 8) * 0.55; return [r, t]; });
    const w = (r) => 0.3 + 0.16 * (r / 60), p = [...b.map(([r, t]) => [cx + r * Math.cos(t), cy + r * Math.sin(t), zt - 2]), ...[...b].reverse().map(([r, t]) => [cx + r * Math.cos(t + w(r)), cy + r * Math.sin(t + w(r)), zt - 2])];
    fan.push(face(p, 3), line(p, "mid", true));
  }
  fan.push(face(circle([cx, cy, zt], 20, "z", 40), "top"), line(circle([cx, cy, zt], 20, "z", 40), "hi", true), line(circle([cx, cy, zt], 15, "z", 40), "lo", true));
  o.push(card("fan", `<g class="iso-solid">${fan.join("")}</g>` + line(circle([cx, cy, zt], R, "z", 72), "hi", true)));
  const zg = zt + 2;
  o.push(card("fan", L([24, 31, 38, 45, 52, 59, 66].map((r) => poly(circle([cx, cy, zg], r, "z", 64), true)).join("") + range(4, (i) => { const t = Math.PI / 4 + (i * Math.PI) / 2; return poly([[cx + 14 * Math.cos(t), cy + 14 * Math.sin(t), zg], [cx + 72 * Math.cos(t), cy + 72 * Math.sin(t), zg]]); }).join(""), { tone: "hi" }) + line(circle([cx, cy, zg], 14, "z", 32), "hi", true) + dots(range(4, (i) => { const t = Math.PI / 4 + (i * Math.PI) / 2; return [cx + 72 * Math.cos(t), cy + 72 * Math.sin(t), zg]; }), 2.2, "hi")));
  return o.join("");
}

// ---------- cables ----------
// sockets on the outside of the modular wall
const soc = (ids, x, z, c, r = 2, p = 4.2) => add(ids, [x, LN, z, x + c * p + 1.6, LN + 5, z + r * p + 1.6], housing(x, LN, z, c * p + 1.6, 4, r * p + 1.6, c, r, "y"));
soc("modular-board", 84, 66, 4); soc("modular-board", 106, 66, 4); soc("modular-board", 128, 66, 4);
soc("modular-board", 106, 44, 4); soc("modular-board", 128, 44, 4);
soc("modular-board", 8, 20, 6); soc("modular-board", 40, 20, 6);
const plug = (ids, x, z, c, rows = 2, p = 4.2, l = 15) => add(ids, [x, LN, z, x + c * p + 1.6, LN + l, z + rows * p + 1.6], box(x, LN, z, c * p + 1.6, l, rows * p + 1.6, { name: "ps-plastic", r: 0.6 }));
plug("atx-cables power-good", 8, 62, 12); plug("atx-cables", 84, 44, 4); plug("connector-12v2x6", 112, 20, 6, 2, 3, 14);
// a flat ribbon of wires between two rows of points
function ribbon(ids, n, a, r, thin = []) {
  const o = [];
  for (let i = 0; i < n; i++) o.push(wire(curve(a.map((q) => [q[0] + q[3] * (i - (n - 1) / 2), q[1] + q[4] * (i - (n - 1) / 2), q[2] + (q[5] ?? 0) * (i - (n - 1) / 2)]), 9), r));
  return card(ids, o.join(""));
}
const front = [];
front.push(ribbon("atx-cables power-good", 10, [[34, 175, 67, 4.6, 0], [40, 196, 66, 4.4, 1], [70, 216, 40, 2.6, 3], [116, 222, 8, 1.2, 3.4], [150, 224, 4, 0.4, 3.6], [168, 224, 5, 0, 3.8]], 1.5));
front.push(ribbon("atx-cables", 5, [[93, 175, 49, 3.6, 0], [97, 192, 46, 3.2, 1.2], [116, 200, 22, 2, 2.6], [146, 198, 6, 0.6, 3], [172, 192, 5, 0, 3.2]], 1.5));
front.push(ribbon("connector-12v2x6", 6, [[122, 174, 24, 2.6, 0], [125, 182, 22, 2.4, 0.8], [140, 180, 9, 1.4, 1.9], [160, 170, 4, 0.5, 2.4], [186, 158, 4, 0, 2.6]], 1.25));
// their plugs, lying on the bench, contacts towards the viewer
const P24 = [168, 198.6, 0], PEPS = [172, 183, 0], PGPU = [186, 148, 0];
front.push(card("connector-12v2x6", housing(PGPU[0], PGPU[1], 0, 15, 20, 7.6, 6, 2, "x") + box(PGPU[0] + 3, PGPU[1] + 6, 7.6, 11, 7, 2, { name: "ps-plastic" })));
front.push(card("atx-cables", housing(PEPS[0], PEPS[1] - 1, 0, 16, 17.8, 9.6, 4, 2, "x") + box(PEPS[0] + 3, PEPS[1] + 5, 9.6, 12, 5, 2, { name: "ps-plastic" })));
front.push(card("atx-cables power-good", housing(P24[0], P24[1] + 3, 0, 16, 51.6, 9.6, 12, 2, "x") + box(P24[0] + 3, P24[1] + 26, 9.6, 12, 6, 2.4, { name: "ps-plastic" })));

// the mains cord, behind the socket wall and round to the right
const cord = curve([[124, -20, 58], [124, -36, 56], [130, -50, 38], [150, -54, 10], [182, -42, 3], [204, -10, 3], [212, 24, 3], [208, 46, 3]], 10);
const back = card("ac-inlet mains-wave", box(111, -20, 47, 26, 20, 22, { name: "ps-epoxy", r: 2, steps: 3 }) ) + card("ac-inlet mains-wave", wire(cord, 3.4));
const EP = [208, 46, 0];
const mains = card("ac-inlet mains-wave", rod("y", 208, 9, 4.4, 44, 54, { name: "ps-epoxy" }) + rod("y", 208, 13, 13, 54, 74, { name: "ps-epoxy", steps: 36, inner: "" }) +
  line(circle([208, 74, 13], 10.4, "y", 32), "mid", true) + rod("y", 201, 13, 2.4, 74, 92, { name: "ps-metal", steps: 16 }) + rod("y", 215, 13, 2.4, 74, 92, { name: "ps-metal", steps: 16 }));

const guides = L([[W, LN], [W, 0], [0, LN]].map(([x, y]) => poly([[x, y, H + 1], [x, y, Zl - 1]])).join(""), { tone: "mid", dashed: true });

// ---------- paths ----------
const PATHS = {
  p01: [[CAP[0], CAP[1], Z + CAP[3]], [CAP[0] + 12, CAP[1] + 12, Z + 30], [CAP[0] + 12, CAP[1] + 12, Z + 6]],
  p02: [[208, 60, 26], ...[...cord].reverse().filter((_, i) => i % 3 === 0), [124, -10, 69]],
  p03: [[30, 152, 40], [30, 160, 40], [122, 160, 24], [122, 174, 24], [125, 182, 22], [140, 180, 9], [160, 170, 4], [186, 158, 4], [201, 158, 4]],
  p04: [[131, 112, Z + 20], [131, 130, Z + 13], [131, 150, 50], [34, 160, 67, "hide"], [34, 175, 67], [40, 196, 66], [70, 216, 40], [116, 222, 8], [150, 224, 4], [184, 227, 5]],
  p05: [[25, 82, Z + 18], [16, 82, Z + 44], [16, 82, Z + 60], [40, 82, Zl - 10, "hide"], [75, 79, Zt + 1]],
};
J.write({
  file: "box", fig: "Fig 1", title: "Le boîtier ouvert",
  label: "Une alimentation ATX modulaire, capot soulevé. En haut, le capot avec la grille ronde du ventilateur, l'étiquette des puissances, le badge de rendement et le triangle de danger. Dessous, le bac ouvert : à droite la prise secteur et son cordon, puis les anneaux bobinés du filtre, deux radiateurs à peigne, un gros anneau de cuivre, le gros condensateur, le transformateur et les petits condensateurs de sortie. À gauche, la paroi des prises modulaires, d'où partent trois câbles.",
  caption: "Une alimentation ATX modulaire d'environ 850 W, à l'échelle, capot soulevé. Le courant va de droite à gauche : prise, filtre, radiateur et anneau de cuivre, gros condensateur, transformateur, petits condensateurs, prises des câbles. La bande nue entre les deux lignes du circuit sépare le côté secteur du côté basse tension.",
  body: [back, floor, T.settle(), front[0], front[1], front[2], front[3], front[4], front[5], mains, guides, lid()],
  paths: PATHS,
  readouts: { p01: "≈ 400 V, même débranchée", p02: "230 V · 50 Hz · 20 ms", p03: "500 W × 20 ms = 10 J", p04: "5 V de veille · ≈ 3 A au plus", p05: "≈ 0,9 J perdu par période · ≈ 43 W" },
  anchors: {
    "psu-box": [W, LN, 40], "bulk-capacitor": [CAP[0], CAP[1], Z + CAP[3]], "residual-charge": [W, 30, Zl + 24],
    "ac-inlet": [124, 12, 74], "mains-wave": [204, -10, 5], "power-rating": [W, 84, Zl + 50], "modular-board": [136, 164, 72],
    "connector-12v2x6": [194, 158, 9], "standby-converter": [131, 112, Z + 20], "power-good": [176, 246, 11], "atx-cables": [180, 214, 10],
    efficiency: [W, 30, Zl + 54], fan: [75, 79, Zt + 1], heatsink: [15, 77, Z + 50],
  },
  extraCss: T.css,
  en: {
    title: "The opened box",
    readouts: { p01: "≈ 400 V, even unplugged", p02: "230 V · 50 Hz · 20 ms", p03: "500 W × 20 ms = 10 J", p04: "5 V standby · ≈ 3 A at most", p05: "≈ 0.9 J lost per period · ≈ 43 W" },
    label: "A modular ATX power supply with its lid lifted. Above, the lid with the round fan grille, the power label, the efficiency badge and the danger triangle. Below, the open tray: on the right the mains socket and its cord, then the wound rings of the filter, two finned heatsinks, a large copper ring, the large capacitor, the transformer and the small output capacitors. On the left, the wall of modular sockets, from which three cables leave.",
    caption: "A modular ATX power supply of about 850 W, to scale, lid lifted. The current goes from right to left: socket, filter, heatsink and copper ring, large capacitor, transformer, small capacitors, cable sockets. The bare strip between the two lines on the circuit board separates the mains side from the low-voltage side.",
  },
});
