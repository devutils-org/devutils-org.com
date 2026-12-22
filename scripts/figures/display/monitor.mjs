// Phase « L'écran ouvert » (d01–d05) of the display page journey, drawn with the anatomy
// skill, framed by ../journey.mjs.
// The object: a 27-inch monitor on its stand, taken apart from the front. The sheets are moved
// forward one by one and cut on the right so that each shows: metal sheet, reflector, light guide,
// diffuser, two prism films, reflective polariser, panel. The LED strip is pulled down under the
// guide. The panel's ribbons and their circuit strip are unfolded above it. The main board is out
// on the desk, still linked by its flat cable, with the DisplayPort cable plugged in.
// 1 unit = 1 mm for the panel (597 × 336); the board is drawn ≈ 1.3 times too large, the sheets too thick.
import { journey } from "../journey.mjs";
import { tools, CSS } from "./parts/lib.mjs";

const W = 600, ZB = 120, ZT = 456; // the active area
const PXL = [411, 330]; // our pixel: 41 cm from the left, 12.6 cm from the top
const Yp = { sheet: 0, refl: 17, guide: 32, diff: 54, ph: 71, pv: 88, dbef: 105, panel: 126 };
const CUT = { panel: 440, dbef: 457, pv: 474, ph: 491, diff: 508, guide: 566, refl: 583, sheet: W };
const BRD = { x0: -92, y0: 208, x1: 112, y1: 318, z: 8 };

const J = await journey({
  page: "display",
  phase: "monitor",
  fit: [[-8, Yp.panel, 494], [608, -46, 466], [608, 0, 112], [BRD.x0 - 30, BRD.y1 + 78, 0], [BRD.x1, BRD.y1 + 40, 0], [430, 110, 0]],
  azimuth: 60,
  elevation: 21,
  width: 760,
  height: 560,
  pad: 18,
});
const { k, P, at, S, L, D, poly, card } = J;
const { box, slab, X, Y, Z, fill, line, g, can, cable, chip, passive, screw } = tools(J);

// ---------- stand and shell ----------
function stand() {
  const base = { x: 176, y: -150, w: 250, d: 262, r: 20 };
  return card("monitor", S(k.slabOf(base, 0, 7, P, 8, 1.4), { tone: "hi", crease: "lo", halo: true }) + L(k.planOutline(k.insetPlan(base, 9), 7, P, 8), { tone: "faint" }) +
    slab(box(262, -98, 7, 340, -56, 14), "mid", { r: 4 }) + slab(box(274, -90, 14, 328, -64, 330), "hi", { r: 6, crease: "lo" }) + L(poly([[286, -64, 16], [286, -64, 116]]) + poly([[316, -64, 16], [316, -64, 116]]), { tone: "lo" }));
}
function shell() {
  const b = box(-8, -46, 108, 608, -20, 467);
  const vents = Array.from({ length: 9 }, (_, i) => X(608, -40, -26, 210 + i * 14, 215 + i * 14)).join("");
  return card("monitor", slab(b, "hi", { crease: "mid", r: 5 }) + fill("ds-dark", vents) + L(vents, { tone: "lo" }));
}

// ---------- the stack ----------
const sheetOf = (y, x1, th, tone = "hi", inner = "", z0 = ZB, z1 = ZT) => slab(box(0, y - th, z0, x1, y, z1), tone, { crease: "mid", inner });
function sheet() {
  const y = Yp.sheet, ribs = [];
  for (const z of [170, 290, 410]) ribs.push(poly([[540, y, z], [590, y, z]]) + poly([[540, y, z - 6], [590, y, z - 6]]));
  const holes = [[592, 450], [592, 350], [592, 230], [592, 128]].map(([x, z]) => k.pathOf(Array.from({ length: 17 }, (_, i) => at([x + 3 * Math.cos((i / 16) * 2 * Math.PI), y, z + 3 * Math.sin((i / 16) * 2 * Math.PI)])), true)).join("");
  return card("monitor", sheetOf(y, W, 4, "hi", L(ribs.join(""), { tone: "lo" }) + fill("ds-dark", holes) + L(holes, { tone: "mid" }), ZB - 4, ZT + 4));
}
function guide() {
  const y = Yp.guide, dots = [];
  // the dots grow and get closer away from the LEDs
  for (let r = 0, z = ZB + 8; z < ZT - 4; r++) {
    const t = (z - ZB) / (ZT - ZB), step = 15 - 8 * t;
    for (let x = 490 + (r % 2) * step * 0.5; x < CUT.guide - 3; x += step) dots.push(`<circle cx="${at([x, y, z])[0].toFixed(1)}" cy="${at([x, y, z])[1].toFixed(1)}" r="${(0.55 + 1.05 * t).toFixed(2)}"/>`);
    z += step;
  }
  return card("light-guide", sheetOf(Yp.refl, CUT.refl, 1.2, "mid", fill("mo-white", Y(Yp.refl, 0, CUT.refl, ZB, ZT)))) +
    card("light-guide", sheetOf(y, CUT.guide, 5, "hi", fill("mo-guide", Y(y, 0, CUT.guide, ZB, ZT)) + `<g class="mo-dots">${dots.join("")}</g><path class="ds-flash" data-glow="guide" d="${Y(y, 0, CUT.guide, ZB, ZT)}"/>`));
}
const LEDZ = ZB - 46;
function ledBar() {
  const y0 = 22, y1 = 40, out = [slab(box(0, y0, LEDZ - 7, W, y1, LEDZ), "hi", { crease: "mid" })];
  const face = [];
  for (let i = 0; i < 40; i++) {
    const x = 7 + i * 15;
    out.push(slab(box(x, 27, LEDZ, x + 8, 34, LEDZ + 3.4), "mid", { crease: "none" }));
    face.push(Z(LEDZ + 3.4, x + 1.2, x + 6.8, 28.2, 32.8));
  }
  out.push(fill("ds-light", face.join("")), `<path class="ds-flash" data-glow="led" d="${face.join("")}"/>`);
  // the plug at the end of the strip
  out.push(slab(box(-13, 26, LEDZ - 5, 0, 36, LEDZ + 3), "mid"));
  return card("led-bar", out.join(""));
}
const rays = () => card("led-bar light-guide", Array.from({ length: 6 }, (_, i) => `<path class="mo-ray" d="${poly([[499 + i * 11, 30, LEDZ + 6], [499 + i * 11, 30, ZB - 2]])}"/>`).join(""));
function films() {
  const film = (y, x1, ids, cls, lines, tone = "hi") => card(ids, sheetOf(y, x1, 1.4, tone, fill(cls, Y(y, 0, x1, ZB, ZT)) + L(lines, { tone: "lo" }) + `<path class="ds-flash" data-glow="film" d="${Y(y, 0, x1, ZB, ZT)}"/>`));
  const horiz = [], vert = [], sheen = [];
  for (let z = ZB + 6; z < ZT; z += 6) horiz.push(poly([[Math.max(0, CUT.pv - 14), Yp.ph, z], [CUT.ph, Yp.ph, z]]));
  for (let x = CUT.dbef - 12; x < CUT.pv; x += 4) vert.push(poly([[x, Yp.pv, ZB], [x, Yp.pv, ZT]]));
  for (let z = ZB - 10; z < ZT; z += 24) sheen.push(poly([[CUT.panel - 14, Yp.dbef, Math.max(ZB, z)], [CUT.dbef, Yp.dbef, Math.min(ZT, z + 26)]]));
  return film(Yp.diff, CUT.diff, "optical-films", "mo-diff", "") + film(Yp.ph, CUT.ph, "optical-films", "mo-prism", horiz.join("")) + film(Yp.pv, CUT.pv, "optical-films", "mo-prism", vert.join("")) + film(Yp.dbef, CUT.dbef, "reflective-polarizer", "mo-dbef", sheen.join(""));
}

// ---------- the panel and its picture ----------
const yF = Yp.panel;
const pic = (pts, cls) => fill(cls, poly(pts.map(([x, z]) => [Math.max(7, Math.min(CUT.panel, x)), yF, z]), true));
const oval = (cx, cz, rx, rz, a0 = 0, a1 = 2 * Math.PI, n = 36) => Array.from({ length: n + 1 }, (_, i) => { const a = a0 + ((a1 - a0) * i) / n; return [cx + rx * Math.cos(a), cz + rz * Math.sin(a)]; });
function picture() {
  const lo = ZB + 9, hi = ZT - 6;
  const out = [];
  // sky in bands, a low sun, two mountain ranges, a plain and its road
  [["mo-sky1", hi], ["mo-sky2", 392], ["mo-sky3", 340], ["mo-sky4", 300]].forEach(([c, z]) => out.push(pic([[7, lo], [CUT.panel, lo], [CUT.panel, z], [7, z]], c)));
  out.push(pic(oval(118, 336, 25, 25), "mo-sun"));
  out.push(pic([[7, 292], [40, 318], [72, 300], [128, 352], [168, 316], [196, 330], [246, 290], [290, 312], [330, 280], [440, 300], [440, 240], [7, 240]], "mo-far"));
  out.push(pic([[7, 262], [60, 282], [110, 254], [170, 288], [236, 250], [300, 268], [440, 236], [440, 200], [7, 200]], "mo-near"));
  out.push(pic([[7, 238], [150, 228], [300, 232], [440, 220], [440, lo], [7, lo]], "mo-plain"));
  out.push(pic([[176, 229], [184, 229], [250, lo], [120, lo]], "mo-road"));
  // the character: cloak, neck, head, hair
  const H = 17; // the cheek comes at the height of our pixel
  const up = (pts) => pts.map(([x, z]) => [x + 3, z + H]);
  out.push(pic(up([[312, lo - H], [320, 200], [342, 254], [376, 276], [412, 276], [434, 262], [437, 260], [437, lo - H]]), "mo-cloak"));
  out.push(L(poly([[347, yF, 270], [368, yF, 206], [374, yF, lo]]) + poly([[414, yF, 292], [400, yF, 240], [404, yF, lo]]), { tone: "mid" }));
  out.push(pic(up([[380, 300], [380, 276], [394, 264], [408, 277], [408, 300]]), "mo-skin2"));
  out.push(pic(up(oval(393, 336, 38, 46)), "mo-hair"));
  out.push(pic(up([...oval(394, 328, 27, 33, Math.PI, 2 * Math.PI), [419, 344], [402, 356], [378, 350], [369, 338]]), "mo-skin"));
  const e = (a) => poly(up(a).map(([x, z]) => [x, yF, z]));
  out.push(L(e([[379, 335], [387, 335]]) + e([[400, 335], [408, 335]]) + e([[394, 331], [392, 320], [396, 319]]) + e([[387, 309], [394, 307], [401, 309]]), { tone: "none", className: "mo-face" }));
  return out.join("");
}
function panel() {
  const out = [];
  const edge = [poly([[0, yF - 3, ZT], [CUT.panel, yF - 3, ZT]]), poly([[CUT.panel, yF - 3, ZB], [CUT.panel, yF - 3, ZT]])].join("");
  out.push(slab(box(0, yF - 6, ZB, CUT.panel, yF, ZT), "hi", { crease: "mid", inner: fill("ds-dark", Y(yF, 0, CUT.panel, ZB, ZT)) + picture() + L(edge, { tone: "mid" }) }));
  const [x, z] = PXL;
  out.push(`<path class="mo-addr" d="${poly([[7, yF, z], [x - 6, yF, z]])}${poly([[x, yF, z + 6], [x, yF, ZT - 6]])}"/>`);
  return card("lcd-panel", out.join("")) + card("sub-pixel", `<path class="mo-px" d="${Y(yF, x - 5, x + 5, z - 5, z + 5)}"/>`);
}
// the ribbons and their circuit strip, unfolded above the glass
function ribbons() {
  const y = yF - 3, out = [];
  out.push(slab(box(6, y - 2, ZT + 19, CUT.panel - 4, y, ZT + 36), "hi", { crease: "mid", inner: L([14, 60, 128, 205, 282, 350, 420].map((x) => poly([[x, y, ZT + 31], [x + 12, y, ZT + 31], [x + 12, y, ZT + 27], [x + 26, y, ZT + 27]])).join(""), { tone: "lo" }) }));
  for (let i = 0; i < 6; i++) {
    const x = 18 + i * 74.6 - (i === 5 ? 6 : 0);
    const w = 38;
    const face = Y(y + 0.4, x, x + w, ZT - 1, ZT + 21);
    out.push(fill("ds-faint", face), L(Array.from({ length: 9 }, (_, q) => poly([[x + 3 + q * 4, y + 0.4, ZT], [x + 3 + q * 4, y + 0.4, ZT + 7]])).join(""), { tone: "mid" }), L(face, { tone: "hi" }));
    out.push(slab(box(x + 6, y + 0.4, ZT + 9, x + w - 6, y + 2.6, ZT + 14), "hi", { crease: "none" }));
  }
  return card("lcd-panel", out.join(""));
}
const FFC = { x: -20, y0: 107, y1: 125 };
function flat() {
  const z = ZT + 22, zt = ZT + 34, y = yF - 4;
  // from the strip, over the side, down to the desk, then flat to the board
  const over = poly([[8, y, z], [8, y, zt], [FFC.x + 4, y, zt], [FFC.x, y - 1, zt - 4], [FFC.x, y - 1, z]], true);
  const down = poly([[FFC.x, FFC.y0, z + 4], [FFC.x, FFC.y1, z + 4], [FFC.x, FFC.y1, 22], [FFC.x, FFC.y0, 22]], true);
  const lie = poly([[FFC.x - 9, FFC.y1, 20], [FFC.x + 9, FFC.y1, 20], [FFC.x + 9, BRD.y0 + 3, 16], [FFC.x - 9, BRD.y0 + 3, 16]], true);
  const fold = poly([[FFC.x, FFC.y0, 22], [FFC.x, FFC.y1, 22], [FFC.x + 9, FFC.y1, 20], [FFC.x - 9, FFC.y1, 20]], true);
  const n = 5, stripes = Array.from({ length: n }, (_, i) => { const t = (i + 1) / (n + 1), yy = FFC.y0 + (FFC.y1 - FFC.y0) * t; return poly([[FFC.x, yy, z + 4], [FFC.x, yy, 22]]) + poly([[FFC.x - 9 + 18 * t, FFC.y1, 20], [FFC.x - 9 + 18 * t, BRD.y0 + 3, 16]]); }).join("");
  return card("main-board", fill("ds-faint", down) + fill("ds-faint", fold) + fill("ds-faint", lie) + L(down + fold + lie, { tone: "hi" }) + L(stripes, { tone: "mid" }) + fill("ds-faint", over) + L(over, { tone: "hi" }));
}

// ---------- the main board, on the desk ----------
function board() {
  const { x0, y0, x1, y1, z } = BRD, t = z + 3, out = [];
  for (const [x, y] of [[x0 + 8, y0 + 8], [x1 - 8, y0 + 8], [x0 + 8, y1 - 8], [x1 - 8, y1 - 8]]) out.push(can(x, y, 4, 0, z, "mid"));
  out.push(slab(box(x0, y0, z, x1, y1, t), "hi", { crease: "mid", r: 3, halo: true }));
  // traces between the sockets, the scaler and the panel connector
  const tr = [];
  for (let i = 0; i < 8; i++) { const s = i * 1.7; tr.push(poly([[-2 + s, y1 - 20, t], [-2 + s, y1 - 32 - s * 0.4, t], [2 + s * 0.8, 272, t]])); tr.push(poly([[-26 + s, y0 + 10, t], [-26 + s, 232, t], [-4 + s, 244, t]])); }
  for (let i = 0; i < 5; i++) tr.push(poly([[42, 250 + i * 3, t], [66, 250 + i * 3, t], [74, 242 + i * 3, t]]));
  out.push(L(tr.join(""), { tone: "lo" }));
  for (const [x, y] of [[x0 + 8, y0 + 8], [x1 - 8, y0 + 8], [x0 + 8, y1 - 8], [x1 - 8, y1 - 8]]) out.push(screw(x, y, t, 4));
  // back to front: panel connector, converters, scaler, memory, sockets
  out.push(slab(box(-34, y0 + 2, t, 0, y0 + 11, t + 7), "hi", { crease: "mid" }));
  out.push(can(34, 220, 6, t, 13, "hi", { bevel: 0.6 }), can(50, 220, 6, t, 13, "hi", { bevel: 0.6 }));
  out.push(slab(box(70, 216, t, 92, 236, t + 10), "hi", { r: 2, crease: "mid" }), L(k.ring(81, 226, 7, t + 10, P, 24), { tone: "mid" }));
  out.push(slab(box(-84, 224, t, -60, 246, t + 10), "hi", { r: 2, crease: "mid" }), L(k.ring(-72, 235, 7.4, t + 10, P, 24), { tone: "mid" }));
  out.push(chip(-52, 228, -38, 240, t, 2.4));
  out.push(chip(-4, 242, 36, 280, t, 4, { pitch: 3.2, leg: 2.4 }), L(Z(t + 4, 3, 29, 249, 273), { tone: "mid" }));
  out.push(chip(52, 246, 64, 270, t, 3, { sides: "x" }), chip(72, 246, 84, 270, t, 3, { sides: "x" }));
  for (const [x, y, a] of [[-12, 252, "y"], [-12, 262, "y"], [-12, 272, "y"], [44, 246, "y"], [44, 276, "y"], [92, 250, "y"], [92, 262, "y"], [-50, 252, "x"], [-42, 258, "x"], [-52, 264, "x"], [-28, 268, "x"], [60, 282, "x"], [72, 284, "x"], [-66, 266, "y"], [-74, 266, "y"]]) out.push(passive(x, y, t, a, 1.5));
  out.push(can(-78, 282, 5, t, 11, "hi", { bevel: 0.6 }), can(-64, 282, 5, t, 11, "hi", { bevel: 0.6 }));
  // the sockets on the front edge
  const socket = (a, b, h, inner) => { const bx = box(a, y1 - 22, t, b, y1 + 3, t + h); return slab(bx, "hi", { crease: "mid", r: 0.6 }) + inner(y1 + 3); };
  out.push(socket(-86, -66, 14, (y) => { const c = Array.from({ length: 21 }, (_, i) => [-76 + 5 * Math.cos((i / 20) * 2 * Math.PI), y, t + 7 + 5 * Math.sin((i / 20) * 2 * Math.PI)]); return fill("ds-dark", poly(c, true)) + L(poly(c, true), { tone: "mid" }) + fill("ds-metal", Y(y, -77.4, -74.6, t + 5.6, t + 8.4)); }));
  out.push(socket(-56, -30, 9, (y) => { const c = poly([[-54, y, t + 7.4], [-32, y, t + 7.4], [-32, y, t + 4], [-35, y, t + 1.8], [-51, y, t + 1.8], [-54, y, t + 4]], true); return fill("ds-dark", c) + L(c, { tone: "mid" }) + fill("ds-metal", Y(y, -50, -36, t + 4.2, t + 5.4)); }));
  out.push(socket(-20, 10, 10, (y) => fill("ds-dark", Y(y, -17, 7, t + 2, t + 8))));
  for (const a of [26, 60]) out.push(socket(a, a + 26, 13, (y) => { const c = Y(y, a + 2.5, a + 23.5, t + 2.4, t + 10.6); return fill("ds-dark", c) + L(c, { tone: "mid" }) + fill("ds-metal", Y(y, a + 4, a + 22, t + 6, t + 7.6)); }));
  return card("main-board", out.join(""));
}
const PLUG = [-5, BRD.y1 + 3, BRD.z + 8];
function dp() {
  const [x, y, z] = PLUG;
  const path = [[x, y + 34, z], [x, y + 48, z - 2], [x - 22, y + 66, 5], [x - 62, y + 70, 4], [x - 110, y + 58, 4]];
  return card("dp-cable", cable(path, 6.4) + slab(box(x - 13, y, z - 5, x + 13, y + 7, z + 4), "hi", { crease: "mid" }) + slab(box(x - 16, y + 7, z - 7, x + 16, y + 28, z + 6), "hi", { crease: "mid", r: 2.4, bevel: 0.6 }) + slab(box(x - 5, y + 28, z - 4, x + 5, y + 36, z + 3), "mid", { r: 1.4 }));
}
// two thin wires from the board to the LED strip
const wires = () => card("led-bar", cable([[-13, 31, LEDZ - 1], [-34, 40, 60], [-52, 90, 14], [-66, 160, 8], [-74, 214, 12]], 1.5) + cable([[-13, 35, LEDZ - 3], [-30, 44, 56], [-46, 92, 10], [-60, 160, 5], [-68, 214, 12]], 1.5));

const zc = PLUG[2];
J.write({
  file: "monitor",
  fig: "Fig 1",
  title: "L'écran ouvert",
  label:
    "Un écran de bureau sur son pied, démonté par l'avant. La dalle montre une image de jeu, un personnage devant des montagnes, avec notre pixel marqué sur sa joue. Vers la droite, les feuilles sont coupées une à une et avancées pour qu'on voie chacune : polariseur réfléchissant, deux films à prismes, diffuseur, plaque lumineuse couverte de points, réflecteur, tôle. La réglette de LED est descendue sous la plaque. Des rubans souples et leur bande de circuit dépassent en haut de la dalle. La carte principale est posée sur le bureau, à gauche, avec le câble DisplayPort branché et une nappe qui monte vers la dalle.",
  caption:
    "Un moniteur LCD de 27 pouces ouvert. Les feuilles sont écartées et épaissies : en vrai, tout le bloc, dalle comprise, tient dans un à deux centimètres. La carte est posée devant, un peu agrandie ; d'habitude, elle est vissée derrière la tôle. Le carré clair marque la place de notre pixel, environ quarante fois trop grand.",
  body: [`<g class="ds">`, stand(), shell(), sheet(), wires(), ledBar(), rays(), guide(), films(), flat(), ribbons(), panel(), board(), dp(), `</g>`],
  paths: {
    d01: [[PLUG[0] - 110, PLUG[1] + 58, 6], [PLUG[0] - 62, PLUG[1] + 70, 7], [PLUG[0] - 22, PLUG[1] + 66, 8], [PLUG[0], PLUG[1] + 46, zc], [PLUG[0], PLUG[1], zc + 4], [2, 290, 12], [14, 262, 15]],
    d02: [[14, 262, 15], [-16, 232, 12], [-20, 212, 16], [FFC.x, 125, 21], [FFC.x, 118, 120], [FFC.x, 118, ZT + 26], [8, 122, ZT + 30], [240, 123, ZT + 30]],
    d03: [[529, 30, LEDZ + 4], [529, 32, ZB + 10], [545, 32, 200], [520, 32, 290], [540, 32, 360], [540, 90, 372]],
    d04: [[530, 32, 300], [500, 54, 300], [484, 71, 300], [466, 88, 300], [450, 105, 300], [430, 160, 300]],
    d05: [[7, yF, PXL[1]], [PXL[0], yF, PXL[1]]],
  },
  readouts: {
    d01: "3 nombres : 188 · 143 · 120",
    d02: "un bloc de 1 à 2 cm",
    d03: "≈ 50 à 80 LED",
    d04: "3 à 4 films",
    d05: "colonne 1 760 · ligne 540",
  },
  holds: { d03: 1.2, d05: 1.4 },
  anchors: {
    monitor: [604, -30, 440],
    "main-board": [80, 226, 24],
    "dp-cable": [PLUG[0], PLUG[1] + 18, zc + 6],
    "lcd-panel": [220, yF, 300],
    "led-bar": [330, 32, LEDZ + 2],
    "light-guide": [540, Yp.guide, 236],
    "optical-films": [500, Yp.diff, 400],
    "reflective-polarizer": [450, Yp.dbef, 210],
    "sub-pixel": [PXL[0], yF, PXL[1]],
  },
  en: {
    title: "The monitor, opened up",
    label:
      "A desktop monitor on its stand, taken apart from the front. The panel shows a game image, a character in front of mountains, with our pixel marked on the cheek. Towards the right, the sheets are cut one by one and moved forward so that each can be seen: reflective polariser, two prism films, diffuser, light plate covered in dots, reflector, metal sheet. The LED strip is pulled down below the plate. Flexible ribbons and their circuit strip stand above the panel. The main board lies on the desk, on the left, with the DisplayPort cable plugged in and a flat cable going up to the panel.",
    caption:
      "A 27-inch LCD monitor opened up. The sheets are spread apart and thickened: in reality the whole block, panel included, fits in one to two centimetres. The board lies in front, slightly enlarged; it is normally screwed behind the metal sheet. The bright square marks the place of our pixel, about forty times too large.",
    readouts: { d01: "3 numbers: 188 · 143 · 120", d02: "one block of 1 to 2 cm", d03: "≈ 50 to 80 LEDs", d04: "3 to 4 films", d05: "column 1,760 · row 540" },
  },
  extraLive: `
const led = [...svg.querySelectorAll('[data-glow="led"]')], guide = [...svg.querySelectorAll('[data-glow="guide"]')], film = [...svg.querySelectorAll('[data-glow="film"]')], ray = [...svg.querySelectorAll('.mo-ray')];
let time = 0;
function phaseShow(index) { time = 0; film.forEach((el) => { el.style.opacity = '0'; }); }
function phaseFrame({ index, dt, calm }) {
  if (!calm) time += dt;
  const on = index === 2 ? (calm ? 1 : Math.min(1, time / 0.5)) : index === 3 ? 0.7 : 0.25;
  led.forEach((el) => { el.style.opacity = on.toFixed(2); });
  guide.forEach((el) => { el.style.opacity = (index === 2 ? 0.34 * (calm ? 1 : Math.min(1, Math.max(0, time - 0.4) / 0.8)) : index === 3 ? 0.2 : 0).toFixed(3); });
  ray.forEach((el, i) => { el.style.strokeDashoffset = (-time * 9).toFixed(1); el.style.opacity = index === 2 ? '1' : '.35'; });
  film.forEach((el, i) => { el.style.opacity = index === 3 ? (calm ? 0.16 : 0.05 + 0.24 * Math.max(0, Math.sin(time * 2.2 - i * 0.9))).toFixed(3) : '0'; });
}
`,
  extraCss: `${CSS}
.mo-white{fill:color-mix(in srgb,var(--anatomy-mid),var(--anatomy-hi) 35%)}
.mo-guide{fill:color-mix(in srgb,var(--anatomy-lo),var(--anatomy-mid) 40%)}
.mo-dots circle{fill:var(--anatomy-hi)}
.mo-diff{fill:var(--anatomy-mid)}
.mo-prism{fill:var(--anatomy-lo)}
.mo-dbef{fill:color-mix(in srgb,var(--anatomy-faint),var(--anatomy-lo) 45%)}
.hwf-card[data-on] .mo-guide{fill:color-mix(in srgb,var(--anatomy-lit-top),var(--anatomy-lit) 42%)}
.hwf-card[data-on] .mo-diff{fill:color-mix(in srgb,var(--anatomy-lit-top),var(--anatomy-lit) 40%)}
.hwf-card[data-on] .mo-prism{fill:color-mix(in srgb,var(--anatomy-lit-top),var(--anatomy-lit) 18%)}
.hwf-card[data-on] .mo-dbef{fill:var(--anatomy-lit-top)}
.mo-ray{fill:none;stroke:var(--anatomy-hi);stroke-width:.9px;stroke-dasharray:3 3;stroke-linecap:round;opacity:.35;transition:none!important}
.mo-sky1{fill:color-mix(in srgb,var(--anatomy-shade-3),var(--anatomy-faint) 30%)}.mo-sky2{fill:color-mix(in srgb,var(--anatomy-faint),var(--anatomy-shade-3) 35%)}.mo-sky3{fill:color-mix(in srgb,var(--anatomy-faint),var(--anatomy-lo) 25%)}.mo-sky4{fill:color-mix(in srgb,var(--anatomy-faint),var(--anatomy-lo) 60%)}
.hwf-card[data-on] .mo-sky1,.hwf-card[data-on] .mo-plain{fill:var(--anatomy-lit-shade)}.hwf-card[data-on] .mo-sky2,.hwf-card[data-on] .mo-near{fill:color-mix(in srgb,var(--anatomy-lit-shade),var(--anatomy-lit-top) 45%)}.hwf-card[data-on] .mo-sky3,.hwf-card[data-on] .mo-far{fill:color-mix(in srgb,var(--anatomy-lit-shade),var(--anatomy-lit-top) 80%)}.hwf-card[data-on] .mo-sky4,.hwf-card[data-on] .mo-road{fill:color-mix(in srgb,var(--anatomy-lit-top),var(--anatomy-lit) 14%)}.hwf-card[data-on] .mo-cloak{fill:var(--anatomy-lit-top)}
.mo-sun{fill:var(--anatomy-hi)}
.mo-far{fill:color-mix(in srgb,var(--anatomy-faint),var(--anatomy-shade-3) 25%);stroke:var(--anatomy-lo);stroke-width:.5px}
.mo-near{fill:color-mix(in srgb,var(--anatomy-shade-3),var(--anatomy-faint) 30%);stroke:var(--anatomy-faint);stroke-width:.5px}
.mo-plain{fill:color-mix(in srgb,var(--anatomy-shade-2),var(--anatomy-shade-3))}
.mo-road{fill:var(--anatomy-faint)}
.mo-cloak{fill:color-mix(in srgb,var(--anatomy-shade-3),var(--anatomy-faint) 55%);stroke:var(--anatomy-mid);stroke-width:.6px}
.mo-skin{fill:color-mix(in srgb,var(--anatomy-mid),var(--anatomy-hi) 20%)}
.mo-skin2{fill:var(--anatomy-lo)}
.mo-hair{fill:var(--anatomy-shade-0)}
.ds .mo-face{stroke:var(--anatomy-shade-1);stroke-width:1px}
.mo-addr{fill:none;stroke:var(--anatomy-lit);stroke-width:.8px;stroke-dasharray:2.5 2.5;opacity:.75}
.mo-px{fill:var(--anatomy-lit);stroke:var(--anatomy-shade-0);stroke-width:1px}
.hwf-card[data-on] .mo-px{fill:#fff}
`,
});
