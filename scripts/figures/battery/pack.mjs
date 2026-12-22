// Phase « Dans le bloc batterie » (b05–b09) of the battery page journey, framed by ../journey.mjs.
// The object: the pack out of the laptop. Four pouch cells in a plastic frame, joined in series by nickel
// strips; in front of them the protection board, drawn about three times too wide: sensing resistor on the left,
// the gauge in the middle, bleed resistors at each junction, fuse and two transistors on the right, then the
// cable and its plug. Two temperature beads are taped to the cells. 1 unit ≈ 1 mm for the cells.
import { journey } from "../journey.mjs";
import { tools, CSS } from "./parts/lib.mjs";

const CW = 55, GAP = 4, CD = 76, CH = 6.4;
const CX = [0, 1, 2, 3].map((i) => i * (CW + GAP));
const W = CX[3] + CW;
const FR = { x: -6, y: -7, w: W + 12, d: 143, r: 4 }; // the frame
const BD = { x: 0, y: 87, w: W, d: 45, r: 1.6 }, BZ = 0.6, BT = 2.4;

const J = await journey({
  page: "battery", phase: "pack",
  fit: [[FR.x - 6, FR.y + FR.d, -3], [FR.x, FR.y, 6], [FR.x + FR.w + 6, FR.y, 6], [FR.x + FR.w, FR.y + FR.d, -3], [168, 176, -3], [212, 176, -3]],
  azimuth: 52, elevation: 42, height: 560, pad: 20,
});
const { k, P, at, S, L, D, poly, card } = J;
const { range, g, slab, cyl, onX, onY, onZ, fill, face, line, cable, bend, paint, box, mlcc, chip } = tools(J);

// ---------- the frame ----------
function frame() {
  const out = [`<path class="iso-halo" d="${k.haloOf(FR, -3, 3, P)}"/>`];
  // screw ears, then the tray and its low walls
  const ears = [[FR.x, 20], [FR.x, 112], [FR.x + FR.w, 20], [FR.x + FR.w, 112]].map(([x, y]) => cyl(x, y, 7, -2.6, 4, "hi") + face("hole", k.ring(x + (x < 0 ? -2.4 : 2.4), y, 2.2, 1.4, P, 18), "hi"));
  out.push(ears.join(""), slab(FR, -2.6, 2.6, "hi", { r: 4 }));
  out.push(slab({ x: FR.x, y: FR.y, w: FR.w, d: 3.4 }, 0, 4, "hi", { r: 1 }), slab({ x: FR.x, y: FR.y + 3.4, w: 3, d: FR.d - 3.4 }, 0, 4, "hi", { r: 0.6 }));
  return card("battery-pack", out.join(""));
}
const rightWall = () => card("battery-pack", slab({ x: FR.x + FR.w - 3, y: FR.y + 3.4, w: 3, d: FR.d - 6.6 }, 0, 4, "hi", { r: 0.6 }));

// ---------- the four cells ----------
const PLUS = (i) => CX[i] + 9, MINUS = (i) => CX[i] + CW - 19; // left edge of each tab, 10 wide; cell 0 is the minus end
function cellAt(i) {
  const x = CX[i], out = [];
  out.push(g("foil", slab({ x: x + 1.5, y: CD - 2, w: CW - 3, d: 8 }, 2.2, 0.9, "hi", { r: 0.6 })));
  for (const e of [x + 8, x + CW - 20]) out.push(fill("white", onZ(3.1, e, CD + 2.6, e + 12, CD + 6)));
  out.push(g("foil", slab({ x, y: 0, w: CW, d: CD }, 0, CH, "hi", { r: 4.5, bevel: 1.8 })));
  out.push(L(k.planOutline({ x: x + 3, y: 3, w: CW - 6, d: CD - 6, r: 3 }, CH, P, 4), { tone: "lo" }));
  if (i === 2) out.push(face("lite", onZ(CH, x + 9, 14, x + 46, 54), "hi"), L(range(5, (n) => line([[x + 13, 20 + n * 5], [x + 13 + [28, 20, 25, 14, 22][n], 20 + n * 5]], CH)).join("") + range(13, (n) => line([[x + 13 + n * 2.1 + (n % 3) * 0.5, 44], [x + 13 + n * 2.1 + (n % 3) * 0.5, 51]], CH)).join(""), { tone: "hi", free: true }));
  else out.push(L(range(9, (n) => line([[x + CW - 16 + n * 1.1, CD - 15], [x + CW - 16 + n * 1.1, CD - 9]], CH)).join("") + line([[x + 8, CD - 12], [x + 20, CD - 12]], CH), { tone: "hi", free: true }));
  return card("pouch-cell series-cells battery-pack", out.join(""));
}
// tabs over the board, and the nickel strips that join a plus to the next minus
function links() {
  const tab = (x) => g("metal", S(k.extrude([[x, CD + 3], [x + 10, CD + 3], [x + 10, BD.y + 7.4], [x, BD.y + 7.4]], BT, 0.7, P), { tone: "hi", crease: "mid" })) + D([[2.6, 4], [7.4, 4], [2.6, 6.2], [7.4, 6.2]].map(([u, v]) => at([x + u, BD.y + v - 0.6, BT + 0.7])), { size: 0.8, tone: "hi" });
  const strips = [0, 1, 2].map((i) => g("metal", slab({ x: MINUS(i) - 1, y: BD.y + 2.4, w: PLUS(i + 1) + 11 - MINUS(i) + 1, d: 6.4 }, BZ + 1.2, 0.6, "hi", { r: 0.4 })));
  const ends = [slab({ x: PLUS(0) - 1, y: BD.y + 2.4, w: 12, d: 6.4 }, BZ + 1.2, 0.6, "hi", { r: 0.4 }), slab({ x: MINUS(3) - 1, y: BD.y + 2.4, w: 12, d: 6.4 }, BZ + 1.2, 0.6, "hi", { r: 0.4 })].map((s) => g("metal", s));
  return card("series-cells", [...strips, ...ends].join("") + [0, 1, 2, 3].map((i) => tab(PLUS(i)) + tab(MINUS(i))).join("")) + card("open-circuit-voltage", TAPS.map((x) => face("goldf", k.ring(x, Y0 + 5.6, 2.2, BT, P, 18), "hi")).join(""));
}
// tape across the cells, and the temperature beads under it
const tapes = () => [0, 2].map((i) => face("tape", onZ(CH + 0.1, CX[i] + 36, 3.6, CX[i + 1] + 19, 11), "mid")).join("");
const BEADS = [[CX[0] + 27, 46], [CX[1] + 27, 46]];
function sensors() {
  return BEADS.map(([x, y], i) => {
    const wires = [-1, 1].map((s) => cable(bend([[x + s * 0.9, y + 3, CH + 1], [x + s * 1.2, CD - 1, CH + 0.8], [x + s * 1.2, CD + 6, 4.4], [x + s * 1.4, BD.y + 12.6, BT + 0.4]], 3), 1.1, "bt-pale")).join("");
    const bead = g("dark", cyl(x, y, 3, CH, 2.4, "hi")) + face("tape", onZ(CH + 2.6, x - 9, y - 5.4, x + 9, y + 4), "mid");
    return card("thermistor", wires + `<g>${bead}</g>` + face("goldf", onZ(BT, x - 3, BD.y + 11.6, x - 0.4, BD.y + 14.6), "mid") + face("goldf", onZ(BT, x + 0.4, BD.y + 11.6, x + 3, BD.y + 14.6), "mid"));
  }).join("");
}

// ---------- the board ----------
const Y0 = BD.y;
const GA = { x: 92, y: Y0 + 19, w: 19, d: 18 }; // the gauge
const SH = { x: 5, y: Y0 + 17, w: 32, d: 17 }; // the sensing resistor
const FET = [137, 160], FU = { x: 186, y: Y0 + 16, w: 20, d: 12 };
const part = (ids, b) => ({ ...b, svg: card(ids, b.svg) });
const TAPS = [0, 1, 2].map((i) => (MINUS(i) + PLUS(i + 1) + 10) / 2);
function board() {
  const out = [card("protection-board battery-pack", g("pcb", slab(BD, BZ, BT - BZ, "hi")) + L([[4, 41], [70, 41], [W - 5, 40]].map(([x, v]) => k.ring(x, Y0 + v, 1.6, BT, P, 16)).join(""), { tone: "mid" }) + face("floor", onZ(BT, 10, Y0 + 38.4, 166, Y0 + 42.4), "lo") + face("floor", onZ(BT, 156, Y0 + 12, 226, Y0 + 15), "lo"))];
  // sensing traces: from each junction to the gauge, and from the resistor to the gauge
  const tap = TAPS.map((x, i) => { const tx = GA.x + 4 + i * 5; return Math.abs(x - tx) < 6 ? line([[x, Y0 + 9], [tx, GA.y]], BT) : line([[x, Y0 + 9], [x + (x < tx ? 1.4 : -1.4), Y0 + 11 + i * 1.6], [tx - (x < tx ? 2 : -2), Y0 + 11 + i * 1.6], [tx, GA.y]], BT); }).join("");
  out.push(card("open-circuit-voltage", `<path class="pk-trace" d="${tap}"/>`));
  out.push(card("sense-resistor", `<path class="pk-trace" d="${line([[SH.x + 9, SH.y + SH.d], [SH.x + 11, Y0 + 36.4], [66, Y0 + 36.4], [72, Y0 + 32], [GA.x, Y0 + 32]], BT)}${line([[SH.x + 23, SH.y + SH.d], [SH.x + 24, Y0 + 35], [65, Y0 + 35], [70, Y0 + 30], [GA.x, Y0 + 30]], BT)}"/>`));
  const it = [];
  // the resistor: two wide terminals and the alloy strip between them
  it.push(part("sense-resistor", box(SH.x, SH.y, BT, SH.w, SH.d, 3, g("metal", slab({ x: SH.x, y: SH.y, w: 8, d: SH.d }, BT, 3, "hi", { r: 0.3 }) + slab({ x: SH.x + SH.w - 8, y: SH.y, w: 8, d: SH.d }, BT, 3, "hi", { r: 0.3 })) + slab({ x: SH.x + 8, y: SH.y + 1.4, w: SH.w - 16, d: SH.d - 2.8 }, BT, 2.4, "hi", { r: 0 }))));
  // the gauge, with its pins
  const pins = range(9, (i) => slab({ x: GA.x + 1.8 + i * 1.8, y: GA.y + GA.d, w: 0.8, d: 1 }, BT, 0.4, "mid", { r: 0 })).join("") + range(8, (i) => slab({ x: GA.x + GA.w, y: GA.y + 1.8 + i * 1.8, w: 1, d: 0.8 }, BT, 0.4, "mid", { r: 0 })).join("");
  it.push(part("fuel-gauge", box(GA.x, GA.y, BT, GA.w + 1, GA.d + 1, 3, pins + chip(GA.x, GA.y, BT, GA.w, GA.d, 3).svg + L(range(3, (i) => line([[GA.x + 5, GA.y + 6 + i * 3], [GA.x + [15, 12, 13][i], GA.y + 6 + i * 3]], BT + 3)).join(""), { tone: "lo", free: true }))));
  // the second, independent protection
  it.push(part("protection-board battery-pack", chip(120, Y0 + 20, BT, 10, 9, 2.2)));
  // bleed resistors and their small transistors, at each junction
  [[50, 21], [70, 21], [116, 32]].forEach(([X, Y]) => {
    it.push(part("cell-balancing", box(X, Y0 + Y, BT, 4.6, 8, 1.4, slab({ x: X, y: Y0 + Y, w: 4.6, d: 8 }, BT, 1.4, "hi", { r: 0 }) + fill("tin", onZ(BT + 1.4, X, Y0 + Y, X + 4.6, Y0 + Y + 1.8) + onZ(BT + 1.4, X, Y0 + Y + 6.2, X + 4.6, Y0 + Y + 8)))));
    it.push(part("cell-balancing", box(X + 6.4, Y0 + Y + 1, BT, 5.6, 6, 2, g("dark", slab({ x: X + 6.4, y: Y0 + Y + 1, w: 5.6, d: 6 }, BT, 2, "hi")) + D([at([X + 7.6, Y0 + Y + 2.2, BT + 2])], { size: 0.8, tone: "hi" }))));
  });
  // two transistors back to back, then the fuse
  FET.forEach((x, n) => it.push(part("protection-switches", box(x, Y0 + 16, BT, 19, 18, 3.6, range(4, (i) => g("metal", slab({ x: x + 1.8 + i * 4.2, y: n ? Y0 + 16 : Y0 + 32, w: 2.4, d: 2 }, BT, 0.8, "mid", { r: 0 }))).join("") + g("dark", slab({ x, y: Y0 + 17.6, w: 19, d: 14.8 }, BT, 3.6, "hi", { r: 0.6 })) + D([at([x + 3, Y0 + (n ? 20.6 : 29.4), BT + 3.6])], { size: 1.3, tone: "hi" }) + L(line([[x + 6.6, Y0 + 23], [x + 15, Y0 + 23]], BT + 3.6) + line([[x + 6.6, Y0 + 27], [x + 12.6, Y0 + 27]], BT + 3.6), { tone: "lo", free: true })))));
  it.push(part("protection-switches", box(FU.x, FU.y, BT, FU.w, FU.d, 3.2, g("gold", slab({ x: FU.x, y: FU.y, w: 4, d: FU.d }, BT, 2.2, "hi", { r: 0 }) + slab({ x: FU.x + FU.w - 4, y: FU.y, w: 4, d: FU.d }, BT, 2.2, "hi", { r: 0 })) + slab({ x: FU.x + 4, y: FU.y, w: FU.w - 8, d: FU.d }, BT, 3.2, "hi", { r: 0.3 }) + face("white", onZ(BT + 3.2, FU.x + 7, FU.y + 3, FU.x + FU.w - 7, FU.y + FU.d - 3), "mid"))));
  for (const [x, v, a] of [[44, 26, "y"], [44, 31, "y"], [86, 22, "y"], [86, 27, "y"], [98, 41, "x"], [104, 41, "x"], [110, 41, "x"], [134, 24, "y"], [134, 30, "y"], [182.6, 22, "y"], [212, 20, "y"], [216, 20, "y"], [220, 20, "y"]]) it.push(part("protection-board battery-pack", mlcc(x, Y0 + v, BT, a, 2.3)));
  out.push(paint(it));
  return out.join("");
}
// ---------- the cable and its plug ----------
const PLX = 172, PLY = 158, NW = 9;
function plug() {
  const wires = range(NW, (i) => { const x = 174 + i * 4, u = PLX + 4 + i * 4; return cable(bend([[x, Y0 + 38, BT + 0.6], [x, Y0 + 46, BT + 2.6], [x, Y0 + 53, 1], [u, PLY - 6, -1], [u, PLY + 2, 0]], 4), 2.6, i < 3 || i > 5 ? "bt-pale" : ""); }).join("");
  const pads = range(NW, (i) => fill("goldf", onZ(BT, 172.6 + i * 4, Y0 + 36, 175.4 + i * 4, Y0 + 41))).join("");
  const B = { x: PLX, y: PLY, w: 40, d: 11, r: 0.8 };
  return card("pack-connector", `<path class="iso-halo" d="${k.haloOf(B, -3, 1, P)}"/>` + pads + wires + g("dark", slab(B, -2.6, 5.4, "hi", { r: 0.8 })) + L(range(NW, (i) => onY(PLY + 11, PLX + 2.8 + i * 4, -1.4, PLX + 5.4 + i * 4, 1.2)).join(""), { tone: "hi" }) + L(line([[PLX + 10, PLY + 2.6], [PLX + 27, PLY + 2.6]], 2.8), { tone: "mid" }));
}

const mid = (i, y) => [CX[i] + CW / 2, y, CH];
const T = (x) => [x + 5, BD.y + 3, BT + 1];
J.write({
  file: "pack", fig: "Fig 2", title: "Dans le bloc batterie",
  label: "Un bloc batterie de portable, hors de la machine. Quatre cellules plates et argentées sont côte à côte dans un cadre de plastique à pattes de vissage. Devant elles, une carte électronique étroite : à gauche une barrette de mesure du courant, au centre la jauge, à droite deux transistors de puissance et un fusible. Des rubans de nickel relient chaque cellule à la suivante. Deux capteurs de température sont collés aux cellules, et un faisceau de neuf fils se termine par une prise.",
  caption: "Un bloc de 70 Wh, quatre cellules en série. Les cellules sont un peu raccourcies ; la carte est dessinée environ trois fois trop large pour que ses composants se voient, et ses pistes sont simplifiées. Un film et une étiquette recouvrent normalement l'ensemble. La vue est celle d'un bloc démonté par un atelier : il ne s'ouvre pas à la maison.",
  body: [`<g class="pk">`, frame(), [0, 1, 2, 3].map(cellAt).join(""), tapes(), rightWall(), board(), links(), sensors(), plug(), `</g>`],
  paths: {
    b05: [0, 1, 2, 3].flatMap((i) => [T(PLUS(i)), mid(i, 60), mid(i, 26), mid(i, 60), T(MINUS(i))]).reverse(),
    b06: [[PLX + 34, PLY + 5, 3], [206, PLY - 8, 1], [206, Y0 + 38, 3.4], [196, FU.y + 6, 5.4], [FET[1] + 9, Y0 + 25, 6], [FET[0] + 9, Y0 + 25, 6], [FET[1] + 6, Y0 + 13.5, BT], T(MINUS(3))],
    b07: [T(PLUS(0)), [SH.x + 4, SH.y + 8, 5.4], [SH.x + 28, SH.y + 8, 5.4], [SH.x + 24, Y0 + 35, BT], [65, Y0 + 35, BT], [71, Y0 + 31, BT], [GA.x + 9, GA.y + 9, BT + 3]],
    b08: [[TAPS[0], Y0 + 5.6, 3], [TAPS[0] + 1.4, Y0 + 11, BT], [GA.x + 2, Y0 + 11, BT], [GA.x + 9, GA.y + 9, BT + 3], [GA.x + 16, Y0 + 14.2, BT], [TAPS[2] - 1.4, Y0 + 14.2, BT], [TAPS[2], Y0 + 5.6, 3]],
    b09: [[...BEADS[1], CH + 3], [BEADS[1][0], CD, CH + 1], [BEADS[1][0], BD.y + 13, 3], [GA.x + 2, GA.y, BT], [GA.x + 9, GA.y + 9, 6]],
  },
  readouts: { b05: "4 × 3,85 V = 15,4 V", b06: "charge · décharge · fusible", b07: "3,2 A × 1 mΩ = 3,2 mV", b08: "10 mV ≈ 2 à 3 points", b09: "0 à 45 °C en charge" },
  holds: { b05: 1.6 },
  anchors: {
    "series-cells": [TAPS[1], Y0 + 5.6, 3], "pouch-cell": mid(3, 24), "cell-balancing": [54, Y0 + 25, 4], "protection-board": [112, Y0 + 43.6, BT], "protection-switches": [FET[0] + 9, Y0 + 25, 6],
    "pack-connector": [PLX + 20, PLY + 5, 2.8], "sense-resistor": [SH.x + 16, SH.y + 8, 5], "fuel-gauge": [GA.x + 9.5, GA.y + 9, 5.4], "open-circuit-voltage": [TAPS[0], Y0 + 5.6, 3], thermistor: [...BEADS[0], CH + 2.6],
  },
  extraCss: CSS + `
.hwf-figure .pk-trace{fill:none;stroke:var(--anatomy-mid);stroke-width:.9px;stroke-linejoin:round;transition:stroke .45s}
.hwf-figure .hwf-card[data-on] .pk-trace{stroke:var(--anatomy-lit);stroke-width:1.3px}
.hwf-figure .bt-tape{fill:color-mix(in srgb,#c9964a 38%,var(--anatomy-top));opacity:.86}
.hwf-figure .hwf-card[data-on] .bt-tape{fill:color-mix(in srgb,var(--anatomy-lit) 45%,var(--anatomy-lit-top))}
`,
  en: {
    title: "Inside the battery pack",
    label: "A laptop battery pack out of the machine. Four flat silvery cells lie side by side in a plastic frame with screw ears. In front of them is a narrow circuit board: on the left a strip that measures current, in the middle the gauge, on the right two power transistors and a fuse. Nickel strips join each cell to the next. Two temperature sensors are taped to the cells, and a bundle of nine wires ends in a plug.",
    caption: "A 70 Wh pack, four cells in series. The cells are slightly shortened; the board is drawn about three times too wide so that its parts can be seen, and its traces are simplified. Film and a label normally cover the whole thing. This is a pack dismantled by a workshop: it is not to be opened at home.",
    readouts: { b05: "4 × 3.85 V = 15.4 V", b06: "charge · discharge · fuse", b07: "3.2 A × 1 mΩ = 3.2 mV", b08: "10 mV ≈ 2 to 3 points", b09: "0 to 45 °C while charging" },
  },
});
