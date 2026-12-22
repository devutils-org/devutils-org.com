// Phase « La demande et la carte » (h06–h10) of the hard drive page journey, framed by ../journey.mjs.
// The object: the drive's circuit board turned chips up, its controller opened to show the die and the 32 slots of
// the command queue; beside it, two platters on their hub, with the zones and their sectors drawn on the top face:
// the place that the sector number stands for. 1 world unit ≈ 1 mm; the controller is enlarged about twice.
import { journey } from "../journey.mjs";
import { kitOf, CSS, range, rad } from "./lib/common.mjs";

const B = { x0: 50, x1: 162, y0: 6, y1: 82 }, T = 1.8; // the board, top of the board
const C = [0, 40], PZ = 15; // the platters and the height of their top face
const J = await journey({
  page: "hdd", phase: "request",
  fit: [[-46, 40, PZ], [0, 86, 0], [-33, 7, PZ + 6], [0, -6, PZ + 8], [B.x1, B.y1, -3], [B.x1 + 14, B.y0, 0], [B.x1 + 28, 30, -4], [B.x0, B.y1, 0]],
  azimuth: 46, elevation: 44, width: 760, height: 560, pad: 14,
});
const { k, P, L, poly, card, write } = J;
const { box, cyl, prism, pol, arcPts, sectorRing, top, arc, cell, onX, onZ, fill, both, ring, screw, tube, ribbon, chip } = kitOf(J);

// ---------- the platters ----------
const RINGS = [[45, 39.4, 46], [39.4, 33.8, 40], [33.8, 28.2, 34], [28.2, 22.6, 28], [22.6, 18.4, 22]];
const OUR = { r0: 36, r1: 37.6, zone: 1, i: 23 }; // our track, in the second zone
const step = (n) => (2 * Math.PI) / n;
function platters() {
  const out = [`<path class="iso-halo" d="${k.haloOf({ x: C[0] - 40, y: C[1] - 40, w: 80, d: 80, r: 40 }, -5, 3, P)}"/>`];
  // motor foot, lower platter, spacer, upper platter
  out.push(cyl(C[0], C[1], 21, -3, 0, { m: "metal", tone: "hi", crease: "hi", steps: 56, bevel: 0.6 }), cyl(C[0], C[1], 16, 0, 6, { m: "mid", tone: "hi", steps: 48 }));
  out.push(cyl(C[0], C[1], 46.5, 6, 7.2, { m: "mirror", tone: "hi", crease: "hi", steps: 110 }), cyl(C[0], C[1], 16, 7.2, PZ - 1.2, { m: "metal", steps: 48 }));
  out.push(cyl(C[0], C[1], 46.5, PZ - 1.2, PZ, { m: "mirror", tone: "hi", crease: "hi", steps: 110 }));
  return card("platter", out.join(""));
}
function zones() {
  const out = [];
  RINGS.forEach(([r1, r0, n], z) => {
    out.push(fill(z % 2 ? "zb" : "za", `${top(arcPts(C[0], C[1], r1, 0, 2 * Math.PI, 96), PZ)}${top(arcPts(C[0], C[1], r0, 2 * Math.PI, 0, 96), PZ)}`));
    out.push(L(range(n).map((i) => { const a = i * step(n); return top([pol(C[0], C[1], r0, a), pol(C[0], C[1], r1, a)], PZ, false); }).join(""), { tone: "mid" }));
    // three of the thousands of tracks of the zone
    out.push(L([0.25, 0.5, 0.75].map((f) => arc(C[0], C[1], r0 + (r1 - r0) * f, PZ, 0, 2 * Math.PI, 84)).join(""), { tone: "faint" }));
  });
  out.push(L(RINGS.map(([r1]) => arc(C[0], C[1], r1, PZ, 0, 2 * Math.PI, 96)).join("") + arc(C[0], C[1], 18.4, PZ, 0, 2 * Math.PI, 72), { tone: "hi" }));
  return card("zones", out.join(""));
}
// spots the factory crossed out, and the spare sectors kept for later, at the end of a zone
function defects() {
  const out = [], bad = [[43.2, 0.35, 1.2], [41, 0.52, 0.8], [30.6, 1.62, 1.1], [25.6, 2.75, 1.2], [42.4, 2.9, 1], [35.6, 2.2, 0.9], [31.8, 5.4, 1.2]];
  for (const [r, a, s] of bad) { const [x, y] = pol(C[0], C[1], r, a), blob = range(9).map((i) => { const t = (i * 2 * Math.PI) / 9; return [x + s * (1 + 0.35 * Math.sin(3 * t + r)) * Math.cos(t), y + s * (1 + 0.35 * Math.cos(2 * t + a)) * Math.sin(t)]; }); out.push(fill("bad", top(blob, PZ)), L(top(blob, PZ), { tone: "hi" })); }
  for (const i of range(5)) out.push(both("spare", cell(C[0], C[1], 18.9, 21.4, 0.62 + i * 0.13, 0.72 + i * 0.13, PZ, 3), "hi"));
  return card("defects", out.join(""));
}
const A0 = (OUR.i + 0.06) * step(RINGS[1][2]), A1 = (OUR.i + 0.94) * step(RINGS[1][2]);
const spot = pol(C[0], C[1], 36.8, (A0 + A1) / 2);
function address() {
  // our track all the way round, our sector on it, and a marker standing on the sector
  const [x, y] = spot, out = [];
  out.push(`<path class="rq-track" d="${arc(C[0], C[1], 36.8, PZ, 0, 2 * Math.PI, 110)}"/>`);
  out.push(prism(sectorRing(C[0], C[1], 34.4, 39, A0, A1, 6), PZ, PZ + 1.4, { m: "white", tone: "hi", crease: "hi" }));
  out.push(cyl(x, y, 0.5, PZ + 1.4, PZ + 9, { m: "metal", tone: "hi", steps: 12 }), cyl(x, y, 2.6, PZ + 9, PZ + 10.2, { m: "white", tone: "hi", crease: "hi", steps: 28 }), fill("dark", ring(x, y, 1.1, PZ + 10.2, 18)));
  return card("lba", out.join(""));
}
function hub() {
  const out = [cyl(C[0], C[1], 14.4, PZ, PZ + 1.6, { m: "metal", tone: "hi", crease: "hi", steps: 52, bevel: 0.6 })];
  for (const i of range(6)) { const [x, y] = pol(C[0], C[1], 10.6, rad(i * 60 + 20)); out.push(screw(x, y, PZ + 1.6, 1.6)); }
  out.push(cyl(C[0], C[1], 6.2, PZ + 1.6, PZ + 2.4, { m: "bright", tone: "hi", steps: 36 }), fill("dark", ring(C[0], C[1], 2.6, PZ + 2.4, 22)));
  return card("spindle", out.join(""));
}
// the arm, waiting at the edge
const PV = [36, 88];
const lo = (r, a) => pol(PV[0], PV[1], r, a);
function arm() {
  const a = rad(-104), z = PZ + 1.6, out = [];
  out.push(cyl(PV[0], PV[1], 7, -3, PZ + 1, { m: "metal", tone: "hi", steps: 36 }));
  out.push(prism([lo(7.2, a + 1.2), lo(20, a + 0.19), lo(28, a + 0.09), lo(28, a - 0.09), lo(20, a - 0.19), lo(7.2, a - 1.2)], z, z + 1.4, { m: "bright", tone: "hi", crease: "hi", convex: true }));
  out.push(prism([lo(26, a + 0.08), lo(44, a + 0.028), lo(44, a - 0.028), lo(26, a - 0.08)], z + 0.2, z + 0.7, { m: "white", tone: "hi", crease: "hi", convex: true }));
  out.push(prism([lo(41, a + 0.035), lo(43.4, a + 0.035), lo(43.4, a - 0.035), lo(41, a - 0.035)], z + 0.7, z + 1.5, { m: "deep", tone: "hi", convex: true }));
  out.push(cyl(PV[0], PV[1], 5.4, z + 1.4, z + 2.4, { m: "bright", tone: "hi", steps: 32 }), fill("dark", ring(PV[0], PV[1], 1.7, z + 2.4, 6)));
  return card("actuator", out.join(""));
}

// ---------- the board ----------
const run = (...p) => top(p, T, false);
function board() {
  const o = [[B.x0, B.y0], [B.x1, B.y0], [B.x1, B.y1], [74, B.y1], [68, 74], [B.x0, 74]], out = [];
  out.push(`<path class="iso-halo" d="${k.haloOf({ x: B.x0, y: B.y0, w: 112, d: 76, r: 3 }, -5, 3, P)}"/>`, prism(o, 0, T, { m: "pcb", tone: "hi", crease: "hi" }));
  const bus = (n, f) => range(n).map(f).join("");
  // tracks: memory bus, plug to controller, controller to heads, power chip to motor
  out.push(L([
    bus(7, (i) => run([110 + 0, 26 + i * 1.7], [116, 26 + i * 1.7], [118, 25 + i * 1.5], [122, 25 + i * 1.5])),
    bus(4, (i) => run([110, 42 + i * 1.6], [130 + i, 42 + i * 1.6], [140 + i, 34 + i * 1.2], [150, 34 + i * 1.2])),
    bus(6, (i) => run([80, 28 + i * 2], [70, 28 + i * 2], [66, 25 + i * 2], [60, 25 + i * 2])),
    bus(4, (i) => run([90 + i * 2.2, 52], [90 + i * 2.2, 58 + i], [96 + i * 2, 63], [96 + i * 2, 65])),
    bus(3, (i) => run([90 + i * 1.8, 74], [84 + i, 78 - i * 1.2], [76, 78 - i * 1.4])),
  ].join(""), { tone: "lo" }));
  for (const [x, y] of [[156, 77], [156, 11], [55, 11], [79, 78]]) out.push(fill("gold", ring(x, y, 2.6, T, 24)), fill("deep", ring(x, y, 1.3, T, 18)), L(ring(x, y, 2.6, T, 24), { tone: "hi" }));
  return out.join("");
}
const bit = (x, y, w = 1.8, d = 1.1, m = "gold", h = 0.9) => box(x, y, T, x + w, y + d, T + h, { m, tone: "mid" });
// the small parts, the power chip, the start-up flash, the vibration sensors
function parts() {
  const out = [];
  out.push(range(6).map((i) => bit(80 + i * 4, 14)).join(""), range(4).map((i) => bit(122 + i * 4, 20)).join(""));
  out.push(chip(60, 50, 9, 7, T, 1.2), range(4).map((i) => fill("gold", onZ(T, 60.8 + i * 2.1, 61.9 + i * 2.1, 57.2, 58.6))).join("")); // flash
  out.push(chip(94, 63, 15, 14, T, 1.5)); // power chip
  out.push(range(5).map((i) => bit(111, 64 + i * 2.6)).join(""));
  for (const [x, y] of [[118, 62], [128, 62]]) out.push(box(x, y, T, x + 8, y + 8, T + 3.4, { m: "deep", tone: "hi", crease: "hi", r: 1.4 }), cyl(x + 4, y + 4, 2.7, T + 3.4, T + 3.7, { m: "copper", tone: "mid", steps: 26 }), L(ring(x + 4, y + 4, 1.4, T + 3.7, 18), { tone: "lo" }));
  out.push(bit(140, 60, 3, 2), bit(140, 65, 3, 2), bit(140, 70, 3, 2), bit(148, 58, 4, 4, "deep", 1.6), bit(66, 10, 4, 4, "deep", 1.6));
  // motor pads, on the side of the platters
  out.push(range(4).map((i) => both("gold", onZ(T, 70 + i * 0, 74, 64 + i * 2.6 - 1, 65.6 + i * 2.6 - 1), "mid")).join(""));
  return out.join("");
}
const memory = () => card("cache", chip(122, 23, 15, 13, T, 1.7, fill("spk", ring(125.4, 26, 0.7, T + 1.7, 12)) + L(range(3).map((i) => poly([[127, 28.4 + i * 2, T + 1.7], [134.4 - i * 1.6, 28.4 + i * 2, T + 1.7]])).join(""), { tone: "lo" })));

// ---------- the controller, its lid off ----------
const S = { x0: 78, x1: 110, y0: 20, y1: 52 }, SZ = T + 1.4;
function soc() {
  const out = [box(S.x0, S.y0, T, S.x1, S.y1, SZ, { m: "sub", tone: "hi", crease: "hi", r: 0.6 })];
  // what is left of the black moulding, as a frame round the die
  const f = (x0, y0, x1, y1) => box(x0, y0, SZ, x1, y1, SZ + 1.5, { m: "chip", tone: "hi", crease: "mid" });
  out.push(f(S.x0 + 0.6, S.y0 + 0.6, S.x1 - 0.6, S.y0 + 3), f(S.x0 + 0.6, S.y0 + 3, S.x0 + 3, S.y1 - 3));
  out.push(box(S.x0 + 4.4, S.y0 + 4.4, SZ, S.x1 - 4.4, S.y1 - 4.4, SZ + 0.8, { m: "si", tone: "hi", crease: "hi" }));
  const z = SZ + 0.8, X = S.x0 + 4.4, Y = S.y0 + 4.4, bl = (x, y, w, d, c = "die") => both(c, onZ(z, X + x, X + x + w, Y + y, Y + y + d), "mid");
  out.push(bl(1, 1, 6.4, 5.6), bl(8.2, 1, 6.4, 5.6), bl(15.6, 1, 6.6, 9.4), bl(1, 7.6, 13.6, 2.8, "die2"), bl(1, 18.8, 21.2, 3.4, "die2"));
  // regular rows inside the blocks
  out.push(L(range(5).map((i) => poly([[X + 16.4, Y + 2.4 + i * 1.6, z], [X + 21.4, Y + 2.4 + i * 1.6, z]])).join("") + range(12).map((i) => poly([[X + 2 + i * 1.7, Y + 19.4, z], [X + 2 + i * 1.7, Y + 21.6, z]])).join("") + [2, 9.2].map((x) => range(3).map((i) => poly([[X + x, Y + 2.4 + i * 1.4, z], [X + x + 4.4, Y + 2.4 + i * 1.4, z]])).join("")).join(""), { tone: "lo" }));
  return { back: card("controller", out.join("")), front: card("controller", f(S.x1 - 3, S.y0 + 3, S.x1 - 0.6, S.y1 - 3) + f(S.x0 + 0.6, S.y1 - 3, S.x1 - 0.6, S.y1 - 0.6)) };
}
// 32 slots, one of them taken
function queue() {
  const X = S.x0 + 5.4, Y = S.y0 + 15.8, z = SZ + 0.8, out = [both("deep", onZ(z, X - 0.2, X + 21.4, Y - 0.2, Y + 6.7), "hi")];
  for (const j of range(3 + 1)) for (const i of range(8)) out.push(i === 0 && j === 0 ? box(X + 0.3, Y + 0.2, z, X + 2.6, Y + 1.5, z + 1.1, { m: "white", tone: "hi", crease: "hi" }) : both("slot", onZ(z, X + 0.3 + i * 2.65, X + 2.6 + i * 2.65, Y + 0.2 + j * 1.62, Y + 1.5 + j * 1.62), "lo"));
  return card("command-queue", out.join(""));
}
// ---------- plugs ----------
function plug() {
  const x = B.x1, z = T, out = [];
  out.push(box(x - 12, 18, z, x + 2, 56, z + 5.4, { m: "deep", tone: "hi", crease: "hi", r: 0.7 }), L(poly([[x - 9, 18.6, z + 5.4], [x - 9, 55.4, z + 5.4]]), { tone: "lo" }));
  for (const [y0, y1, n] of [[20, 31, 7], [33.6, 54, 15]]) {
    out.push(both("dark", onX(x + 2, y0, y1, z + 1, z + 4.4), "mid"), fill("mid", onX(x + 2, y0 + 1, y1 - 1, z + 2.2, z + 3.2)));
    out.push(range(n).map((i) => fill("gold", onX(x + 2, y0 + 1.4 + (i * (y1 - y0 - 2.9)) / (n - 1) - 0.25, y0 + 1.4 + (i * (y1 - y0 - 2.9)) / (n - 1) + 0.35, z + 2.2, z + 3.2))).join(""));
  }
  const cz = z + 2.6, c = [tube([[x + 13, 25.5, cz], [x + 18, 25.5, cz], [x + 23, 28, cz - 2], [x + 26, 36, cz - 6]], 16, "cable"), box(x + 2.3, 19.8, cz - 2.6, x + 13, 31.2, cz + 2.6, { m: "mid", tone: "hi", crease: "hi", r: 0.8 }), L(range(4).map((i) => poly([[x + 5.4 + i * 1.8, 21, cz + 2.6], [x + 5.4 + i * 1.8, 30, cz + 2.6]])).join(""), { tone: "lo" })];
  return card("sata", out.join("") + c.join(""));
}
// the head connector and its ribbon to the arm
function headPlug() {
  const out = [box(54, 22, T, 60, 42, T + 3, { m: "white", tone: "hi", crease: "hi", r: 0.5 })];
  out.push(range(9).map((i) => fill("gold", onZ(T + 3, 55.4, 58.6, 23.4 + i * 2, 24.4 + i * 2))).join(""));
  return out.join("");
}
const flat = () => { const a = [[66, 66, T + 0.6], [58, 72, T + 4], [50, 80, 6], [43, 86, 8]], b = [[66, 72, T + 0.6], [60, 78, T + 4], [52, 86, 6], [43, 91, 8]]; return ribbon(a, b, "copper", "hi"); };

const c = soc();
const BODY = [platters(), zones(), defects(), hub(), address(), arm(), card("drive-board", board()), card("drive-board", flat() + parts() + headPlug()), memory(), c.back, queue(), c.front, plug()];
const q = [S.x0 + 6.8, S.y0 + 16.6, SZ + 1.9];
write({
  file: "request", fig: "Fig 2", title: "La demande et la carte",
  label: "La carte électronique d'un disque dur, puces vers le haut, avec sa prise SATA et son câble à droite. Le contrôleur est ouvert : on voit sa puce de silicium et une grille de 32 cases dont une seule est occupée. À gauche, deux plateaux sur leur moyeu. Le plateau du dessus est divisé en anneaux qui contiennent de moins en moins de secteurs vers le centre ; un petit repère est planté sur le secteur demandé. Un bras attend au bord.",
  caption: "La carte et, à côté, la face où se trouve notre secteur. Le contrôleur est agrandi deux fois environ et ouvert. Les zones, les secteurs et les défauts sont dessinés beaucoup plus gros qu'en vrai : une face contient plus de 500 000 pistes et un secteur ne mesure qu'un demi-millimètre.",
  body: [`<g class="hd rq">`, ...BODY, `</g>`],
  paths: {
    h06: [[B.x1 + 24, 30, 0], [B.x1 + 13, 25.5, 4], [B.x1 - 8, 25.5, 8], [140, 34, T], [131, 43, T], [111, 43, T], [102, 40, SZ + 1]],
    h07: [[100, 30, SZ + 1], [111, 30, T], [122, 29, T + 1], [130, 30, T + 2], [122, 32, T + 1], [111, 33, T], [100, 34, SZ + 1]],
    h08: [q, [84, 34, SZ + 1], [70, 32, T], [56, 32, T + 3], [40, 40, PZ + 6, "hide"], ...arcPts(C[0], C[1], 36.8, -0.5, (A0 + A1) / 2 - 2 * Math.PI, 16).map(([x, y]) => [x, y, PZ + 1.4]), [...spot, PZ + 10]],
    h09: [...range(4).map((j) => range(8).map((i) => [S.x0 + 6.8 + (j % 2 ? 7 - i : i) * 2.65, S.y0 + 16.6 + j * 1.62, SZ + 1])).flat(), q],
    h10: [...[[43.2, 0.35], [41, 0.52], [30.6, 1.62]].map(([r, a]) => [...pol(C[0], C[1], r, a), PZ]), [56, 34, T + 3, "hide"], [94, 50, SZ], [97, 58, T], [100, 68, T + 1.6], [88, 75, T], [66, 69, T + 1], [50, 83, 6], [PV[0], PV[1], PZ + 4]],
  },
  readouts: { h06: "commande de 20 octets · ≈ 0,1 ms", h07: "1 octet gardé sur 40 000 : absent", h08: "face 7 · 490 secteurs par piste", h09: "32 cases, 1 occupée", h10: "adresse saine · le bras peut partir" },
  anchors: {
    sata: [B.x1 + 8, 25.5, 7.2], controller: [104, 28, SZ + 0.8], cache: [130, 30, T + 1.7], lba: [...pol(C[0], C[1], 36.8, 4.75), PZ], zones: [...pol(C[0], C[1], 31, 5.5), PZ],
    "command-queue": [S.x0 + 12, S.y0 + 20, SZ + 0.8], defects: [...pol(C[0], C[1], 42.4, 2.9), PZ], "drive-board": [101, 70, T + 1.5],
  },
  extraCss: CSS.replace("</style>", `
.rq .f-za{fill:color-mix(in srgb,var(--anatomy-lo),var(--anatomy-mid) 34%);fill-rule:evenodd}.rq .f-zb{fill:color-mix(in srgb,var(--anatomy-lo),var(--anatomy-faint) 30%);fill-rule:evenodd}
.rq .f-bad{fill:var(--anatomy-shade-0);transition:fill .45s}.rq .hwf-card[data-on] .f-bad{fill:var(--anatomy-lit);stroke:var(--anatomy-lit);stroke-width:2.5px}
.rq .f-spare{fill:var(--anatomy-hi)}.rq .f-spk{fill:var(--anatomy-mid)}
.rq .rq-track{fill:none;stroke:var(--anatomy-hi);stroke-width:1.5px;transition:stroke .45s}
.rq .m-sub{--t:color-mix(in srgb,var(--anatomy-top),#2f6a55 40%)}.rq .m-si{--t:color-mix(in srgb,var(--anatomy-faint),#6c74b8 22%)}
.rq .f-die{fill:color-mix(in srgb,var(--anatomy-faint),#7f88c8 34%)}.rq .f-die2{fill:color-mix(in srgb,var(--anatomy-lo),#7f88c8 26%)}.rq .f-slot{fill:var(--anatomy-top)}
.rq .hwf-card[data-on] .f-za{fill:color-mix(in srgb,var(--anatomy-lit-top),var(--anatomy-lit) 24%)}.rq .hwf-card[data-on] .f-zb{fill:var(--anatomy-lit-top)}
.rq .hwf-card[data-on] .f-spare{fill:var(--anatomy-lit)}.rq .hwf-card[data-on] .rq-track{stroke:var(--anatomy-lit);stroke-width:2.2px}
.rq .hwf-card[data-on] .f-die,.rq .hwf-card[data-on] .f-die2{fill:color-mix(in srgb,var(--anatomy-lit-top),var(--anatomy-lit) 16%)}.rq .hwf-card[data-on] .f-slot{fill:var(--anatomy-lit-top)}
</style>`),
  en: {
    title: "The request and the board",
    label: "A hard drive's circuit board, chips facing up, with its SATA socket and cable on the right. The controller is open, showing its silicon and a grid of 32 slots, only one of them taken. On the left, two platters on their hub. The upper platter is divided into rings that hold fewer and fewer sectors towards the centre; a small marker stands on the requested sector. An arm waits at the edge.",
    caption: "The board and, beside it, the face that holds our sector. The controller is enlarged about twice and opened. The zones, sectors and flaws are drawn much larger than life: one face holds more than 500,000 tracks, and a sector is only half a millimetre long.",
    readouts: { h06: "20-byte command · ≈ 0.1 ms of work", h07: "1 byte kept out of 40,000: not there", h08: "face 7 · 490 sectors per track", h09: "32 slots, 1 taken", h10: "sound address · the arm can go" },
  },
});
