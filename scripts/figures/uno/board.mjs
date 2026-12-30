// Phase « La carte, pièce par pièce » (u01–u05) of the Arduino Uno R3 journey.
// The object: a whole Uno R3, USB cable plugged in at the left, round socket empty beside it, at
// scale. Positions read on Arduino's official pinout drawing of the board. x runs along the board
// from the USB edge to the far end, y across it from the digital header to the power header.
// 1 world unit = 1 mm.
import { journey } from "../journey.mjs";
import { tools, CSS } from "./parts/tools.mjs";

const J = await journey({ page: "uno", phase: "board", fit: [[-30, 14, 0], [68, 0, 0], [70, 55, 0], [0, 57, -1], [-24, 26, 0], [0, 0, 14]], azimuth: 62, elevation: 50, width: 760, height: 480, pad: 12 });
const { k, P, at, S, L, D, card } = J;
const T = tools(J);
const { range, wrap, box, slab, prism, cyl, top, outline, ringAt, fill, hole, label, tube, curve, put, putPlan, ordered, smd, chip, led, socketRow, pins } = T;

const Z = 1.6; // top of the board
const EDGE = [[1, 0], [65.1, 0], [66.1, 1], [66.1, 12.7], [68.6, 15.2], [68.6, 48.1], [66.1, 50.7], [66.1, 52.3], [65.1, 53.3], [1, 53.3], [0, 52.3], [0, 1]];
const DIP = box(28.3, 33.1, 36, 7.3, 0.3);
const DIPZ = Z + 8; // top of the chip on its socket
const LEG = (n) => (n <= 14 ? [63 - (n - 1) * 2.54, 32.6] : [63 - (28 - n) * 2.54, 41]); // legs 1–14 on the digital side
const TOP_PINS = range(10, (i) => 18.85 + i * 2.54), D_PINS = range(8, (i) => 45.8 + i * 2.54);
const D13 = [TOP_PINS[4], 2.5];
const LEDL = [28, 10.2], TX = [28, 16.5], RX = [28, 19.2], ON = [58.5, 16.7];

// ---------- the board, its tracks, its prints ----------
const PB5 = [[LEG(19)[0], 42], [LEG(19)[0], 44.6], [26, 44.6], [24.6, 43.2], [24.6, 31.6], [26.4, 29.8], [26.4, 12.8], [29.01, 10.2], [29.01, 3.6]];
const PB5B = [[LEG(19)[0], 44.6], [58, 44.6], [61.2, 41.6], [61.2, 26.6], [63.8, 25.3]];
const VUSB = [[6.2, 21.2], [4.1, 22.6], [4.1, 23.2]], VFUSE = [[4.1, 30.3], [4.1, 31.4], [6.4, 31.4], [7.2, 30.4], [7.2, 27.6]], V5 = [[10, 26.8], [12.4, 26.8], [12.4, 33], [15.6, 36.2], [15.6, 41]];
function pcb() {
  const o = [`<path class="iso-halo" d="${k.haloOf(box(0, 0, 68, 53, 1), -1, 1, P)}"/>`, wrap("uno-pcb", prism(EDGE, 0, Z, "hi", "lo"))];
  const t = [];
  // the two serial tracks, the RESET track, the digital side fan-out, the supply rails
  for (const [i, x] of [TOP_PINS[9], ...D_PINS].entries()) { const [lx] = LEG(i < 4 ? 14 - i : 10 - i); t.push(top([[lx, 32], [lx, 20.4], [x, 8.6], [x, 7]], Z)); }
  for (let i = 0; i < 6; i++) { const [lx] = LEG(23 + i); t.push(top([[lx, 42], [lx, 46], [50.9 + i * 2.54, 48], [50.9 + i * 2.54, 49.4]], Z)); }
  for (let i = 0; i < 2; i++) t.push(top([[22.8, 17.4 + i * 1], [25, 17.4 + i], [25 + i * 0.5, 21.5 + i], [44 + i * 3, 22 + i], [LEG(2 + i)[0], 27 + i * 0.7], [LEG(2 + i)[0], 32]], Z));
  t.push(top([[9, 17], [13, 17.6], [17, 17.6]], Z), top([[9, 18.4], [13, 19], [17, 19]], Z));
  o.push(L(t.join(""), { tone: "faint" }));
  const v = [];
  for (let i = 0; i < 26; i++) v.push([32 + (i % 13) * 2.4, 24.6 + Math.floor(i / 13) * 1.5]);
  for (let i = 0; i < 14; i++) v.push([12.6 + (i % 7) * 1.5, 12 - Math.floor(i / 7) * 9.2]);
  o.push(D(v.map(([x, y]) => at([x, y, Z])), { size: 0.4, tone: "mid" }));
  for (const [x, y] of [[14, 50.7], [14.9, 2.5], [66.1, 45.7], [66.1, 17.7]]) o.push(hole(ringAt(x, y, 1.6, Z, 26)), L(ringAt(x, y, 1.6, Z, 26), { tone: "hi" }));
  // prints
  const s = (x, y, text, size = 1.5, tone = "mid", anchor = "middle") => o.push(label(x, y, Z, text, { size, tone, anchor }));
  ["", "", "GND", "13", "12", "~11", "~10", "~9", "8"].forEach((n, i) => n && s(TOP_PINS[i + 1], 6, n, 1.35));
  ["7", "~6", "~5", "4", "~3", "2", "1", "0"].forEach((n, i) => s(D_PINS[i], 6, n, 1.35));
  s(49, 12.6, "UNO", 4.4, "hi"); s(47, 17.4, "DIGITAL (PWM~)", 1.5); s(31.4, 10.7, "L", 1.5, "hi"); s(31.4, 17, "TX", 1.4); s(31.4, 19.7, "RX", 1.4); s(61.6, 17.2, "ON", 1.4);
  // solder jumper RESET-EN, the four bare pads of the bridge
  o.push(fill("uno-metalfill", outline(box(26.9, 25.4, 1.1, 1.6, 0), Z) + outline(box(28.4, 25.4, 1.1, 1.6, 0), Z)));
  for (const x of [18.5, 21]) for (const y of [11.6, 14.1]) o.push(fill("uno-metalfill", ringAt(x, y, 0.8, Z, 8)), hole(ringAt(x, y, 0.42, Z, 12)));
  return o.join("");
}
const trace = (ids, pts, w = 1) => card(ids, L(range(w, (i) => top(pts.map(([x, y]) => [x + i * 0.5, y + i * 0.5]), Z)).join(""), { tone: "lo", className: "uno-trace" }));

// ---------- USB socket, its cable ----------
const USB = box(-6.2, 9.3, 15.2, 11.8, 0.4), UZ = Z + 10.8;
function usb() {
  const o = [wrap("uno-bright", slab(USB, Z, 10.8, "hi", { crease: "mid" }))];
  o.push(L(range(3, (i) => top([[-3 + i * 1.6, 9.3], [-3 + i * 1.6, 21.1]], UZ)).join(""), { tone: "lo" }));
  for (const y of [12, 17]) o.push(hole(outline(box(1.5, y, 4.6, 1.6, 0.2), UZ)), L(outline(box(1.5, y, 4.6, 1.6, 0.2), UZ), { tone: "mid" }));
  o.push(hole(T.faceY(21.1, 0, 5, 4.4, 9)), L(T.faceY(21.1, 0, 5, 4.4, 9), { tone: "mid" }));
  put([-6.2, 9, 9.3, 21.1, Z, UZ], card("usb-socket", o.join("")));
}
const PLUG = box(-19.5, 9.5, 13.2, 11.4, 1.4);
const CORD = curve([[-19.4, 15.2, 6.8], [-22, 15.2, 6.4], [-25, 15.8, 4.6], [-28, 17.4, 2.2], [-31, 20.4, 0], [-36, 25, -1]]);
const cable = () => card("usb-socket", tube([...CORD].reverse(), 2, { tone: "hi" }) + wrap("uno-black", cyl(-19.6, 15.2, 2.9, 4, 5.6, "mid") + slab(PLUG, Z, 10.4, "hi", { steps: 5, bevel: 0.6, crease: "lo" })) + L(range(5, (i) => top([[-17 + i * 1.5, 11.6], [-17 + i * 1.5, 18.8]], Z + 10.4)).join(""), { tone: "mid" }));

// ---------- round socket ----------
function jack() {
  const o = [], h = 10.9;
  o.push(wrap("uno-black", slab(box(1.2, 41.9, 10.5, 8, 0.4), Z, h - 1.4, "hi", { crease: "lo" })));
  put([1.2, 11.7, 41.9, 49.9, Z, Z + h], card("regulator-5v", o.join("") + wrap("uno-black", slab(box(1.2, 42.9, 10.5, 6, 0.4), Z + h - 1.4, 1.4, "hi", { crease: "lo" }))));
  put([-2.3, 1.2, 40.8, 51, Z, Z + h], card("regulator-5v", wrap("uno-black", slab(box(-2.3, 40.8, 3.5, 10.2, 0.4), Z, h, "hi", { crease: "lo" }))));
}

// ---------- 5 V regulator and its two reserves ----------
function regulator() {
  const p = box(5.7, 32.6, 4.5, 6.6, 0.3);
  const o = [wrap("uno-metal", slab(box(4.2, 34, 1.6, 3.8, 0), Z, 0.6, "hi", { crease: "none" })), wrap("uno-black", slab(p, Z, 1.7, "hi", { crease: "lo" })), fill("uno-lead", range(3, (i) => outline(box(10.2, 33.2 + i * 2.3, 1.5, 0.9, 0), Z + 0.2)).join(""))];
  put([4.2, 11.7, 32.6, 39.2, Z, Z + 1.7], card("regulator-5v", o.join("")));
  for (const x of [18.4, 25.5]) {
    const y = 44.1, h = 5.6, zt = Z + 0.7 + h;
    put([x - 3.1, x + 3.1, y - 3.1, y + 3.1, Z, zt], card("regulator-5v", wrap("uno-black", slab(box(x - 3.1, y - 3.1, 6.2, 6.2, 0.8), Z, 0.7, "mid")) + wrap("uno-bright", cyl(x, y, 3, Z + 0.7, h, "hi", { bevel: 0.3, crease: "mid" })) + fill("uno-hole", top([...range(9, (i) => [x + 3 * Math.cos(2.2 + i * 0.19), y + 3 * Math.sin(2.2 + i * 0.19)])], zt, true)) + label(x + 0.4, y + 0.5, zt, "47", { size: 1.6, anchor: "middle", tone: "lo" })));
  }
  smd(21.6, 50.8, Z, { l: 6.2, w: 2.4, h: 2.1, ids: "regulator-5v" }); // D1
}

// ---------- the chip on its socket ----------
function dip() {
  const base = box(28.1, 32.3, 36.4, 8.7, 0.2), o = [wrap("uno-black", slab(base, Z, 4, "mid", { crease: "lo" }))];
  const leg = (n) => { const [x] = LEG(n), y = n <= 14 ? 33.1 : 40.4, s = n <= 14 ? -1 : 1; return T.fill("uno-lead", [T.faceY(y + s * 0.55, x - 0.7, Z + 4.4, x + 0.7, Z + 6), T.faceY(y + s * 0.55, x - 0.28, Z + 3.4, x + 0.28, Z + 4.4), top([[x - 0.7, y], [x + 0.7, y], [x + 0.7, y + s * 0.55], [x - 0.7, y + s * 0.55]], Z + 6, true)].join("")); };
  o.push(range(14, (i) => leg(i + 1)).join(""));
  o.push(wrap("uno-black", slab(DIP, Z + 4.4, 3.6, "hi", { crease: "mid", bevel: 0.3 })));
  o.push(range(14, (i) => leg(i + 15)).join(""));
  const xe = DIP.x + DIP.w, yc = DIP.y + DIP.d / 2;
  o.push(hole(top(range(13, (i) => [xe - 1.5 * Math.sin((i / 12) * Math.PI), yc - 1.5 * Math.cos((i / 12) * Math.PI)]), DIPZ, true)), L(top(range(13, (i) => [xe - 1.5 * Math.sin((i / 12) * Math.PI), yc - 1.5 * Math.cos((i / 12) * Math.PI)]), DIPZ), { tone: "hi" }));
  o.push(L(ringAt(xe - 2.6, DIP.y + 1.3, 0.5, DIPZ, 12), { tone: "mid" }));
  o.push(label(45.4, yc + 0.2, DIPZ, "ATMEGA328P-PU", { size: 2.3, tone: "hi", anchor: "middle" }), label(45.4, yc + 2.7, DIPZ, "AVR · 8 bits", { size: 1.3, anchor: "middle" }));
  putPlan(base, Z, DIPZ, card("atmega328p", o.join("")));
}

// ---------- everything else ----------
function parts() {
  // fuse, power transistor, comparator, 3.3 V regulator, their small parts
  smd(4.1, 26.7, Z, { along: "y", l: 7.2, w: 3.1, h: 1, ids: "polyfuse" });
  chip(box(7.7, 25.4, 1.5, 2.8, 0.1), Z, 1, { ny: 2, ids: "power-switch", mark: false, reach: 0.9 });
  chip(box(18.4, 31.3, 3.2, 3.2, 0.1), Z, 1.2, { ny: 4, ids: "power-switch led-buffer", reach: 1.1, lw: 0.35 });
  chip(box(21, 36.2, 2, 2.9, 0.1), Z, 1.1, { ny: 3, ids: "regulator-3v3", reach: 0.9, mark: false });
  smd(28, 29.4, Z, { along: "y", l: 2.8, w: 1.7, h: 0.6, ids: "power-switch" }); // RN1
  for (const x of [18.4, 25.6]) smd(x, 37.6 + (x > 20 ? 0.2 : 0), Z, { along: "y", l: 2.4, w: 1.1, ids: "regulator-3v3" });
  // crystal of the bridge, the bridge, its small parts
  const Y = box(14.3, 24.7, 11.4, 4.6, 2.3);
  putPlan(Y, Z, Z + 3.6, card("resonator", wrap("uno-metal", slab(Y, Z, 0.6, "hi", { steps: 8, crease: "none" })) + wrap("uno-bright", slab(k.insetPlan(Y, 0.5), Z + 0.6, 3, "hi", { steps: 8, bevel: 0.4, crease: "mid" })) + label(20, 27.4, Z + 3.6, "16.000", { size: 1.6, tone: "lo", anchor: "middle" })));
  chip(box(17.6, 16.1, 5, 5, 0.1), Z, 0.9, { nx: 8, ny: 8, ids: "usb-bridge", reach: 0.35, lw: 0.3, text: "16U2", size: 1.4 });
  for (const [x, y, a] of [[12.7, 23.4, "x"], [12.7, 20.1, "x"], [12.7, 13.9, "x"], [12.7, 11.4, "x"], [16.4, 23.4, "x"], [19.9, 23.4, "x"], [23.4, 23.4, "x"], [28, 23.4, "x"], [28, 21.3, "x"], [28, 7.6, "x"], [7.3, 8, "x"]]) smd(x, y, Z, { along: a, l: 2, w: 1.1, h: 0.7, ids: x === 23.4 ? "auto-reset" : "" });
  chip(box(12, 15.6, 1.4, 2.8, 0), Z, 0.5, { ny: 4, reach: 0.5, mark: false, lw: 0.35 });
  chip(box(27.4, 11.9, 1.3, 2.8, 0), Z, 0.5, { ny: 4, reach: 0.5, mark: false, lw: 0.35, ids: "led-l" });
  smd(12.7, 7.4, Z, { along: "y", l: 4.6, w: 2, h: 1.6 });
  led(...LEDL, Z, { ids: "led-l", part: "l" }); led(...TX, Z, { ids: "usb-bridge" }); led(...RX, Z, { ids: "usb-bridge" }); led(...ON, Z, { part: "on" });
  // resonator of the chip, with its resistor
  smd(41.3, 27.7, Z, { l: 3.4, w: 1.8, h: 1, ids: "resonator", cls: "uno-metal" }); smd(41.3, 30.3, Z, { l: 2.2, w: 1.1, ids: "resonator" });
  smd(59.4, 26, Z, { along: "y", l: 4.6, w: 2, h: 1.6 });
  chip(box(57.9, 18.8, 1.3, 2.8, 0), Z, 0.5, { ny: 4, reach: 0.5, mark: false, lw: 0.35 });
  // reset button
  const [bx, by] = [6.2, 3.3];
  put([bx - 3.1, bx + 3.1, by - 3.1, by + 3.1, Z, Z + 4.2], card("reset-button", fill("uno-lead", [-2.3, 2.3].flatMap((d) => [outline(box(bx - 4.4, by + d - 0.4, 8.8, 0.8, 0), Z + 0.1)]).join("")) + wrap("uno-metal", slab(box(bx - 3, by - 3, 6, 6, 0.3), Z, 3, "hi", { crease: "mid" })) + L(k.corners(box(bx - 3, by - 3, 6, 6), 0.8).map(([x, y]) => ringAt(x, y, 0.35, Z + 3, 10)).join(""), { tone: "lo" }) + wrap("uno-black", cyl(bx, by, 1.7, Z + 3, 1.2, "hi", { crease: "mid" }))));
  // headers
  socketRow(TOP_PINS[0], 2.5, 10, Z, { ids: "headers", mark: 4, markIds: "headers icsp led-l" });
  socketRow(D_PINS[0], 2.5, 8, Z, { ids: "headers" });
  socketRow(28, 50.8, 8, Z, { ids: "headers" }); socketRow(50.9, 50.8, 6, Z, { ids: "headers" });
  pins(15.9, 6.1 + 0.05, 3, 2, Z, { ids: "" }); pins(63.7, 22.8, 2, 3, Z, { ids: "icsp" });
}

usb(); jack(); regulator(); dip(); parts();
const w = (pts, z = Z) => pts.map(([x, y]) => [x, y, z]);
const SW = [8.4, 26.8, Z + 1], F1 = [4.1, 26.7, Z + 1];
J.write({
  file: "board", fig: "Fig 1",
  title: "La carte, pièce par pièce",
  label: "Une carte Arduino Uno R3 entière, câble USB branché à gauche. Sur le bord gauche : la prise USB carrée, la prise ronde noire, vide, et le bouton reset. Derrière elles : le fusible, le régulateur, deux condensateurs ronds, le quartz ovale et la petite puce carrée du pont USB. Au milieu, la longue puce ATmega328P à 28 pattes sur son support, avec un minuscule résonateur à côté. Le long des deux grands bords, les connecteurs de broches ; au bout de la carte, un connecteur à six picots. Chaque étape allume les pièces dont elle parle.",
  caption: "Une Uno R3 à l’échelle, d’après le dessin et le schéma officiels d’Arduino. Le câble USB est branché, la prise ronde est vide. Les pistes sont simplifiées ; celle qui relie PB5 à la broche 13 s’allume à la dernière étape.",
  body: [cable(), pcb(), trace("polyfuse usb-socket", VUSB, 3), trace("polyfuse", VFUSE, 3), trace("power-switch regulator-5v", V5, 3), trace("headers icsp led-l", PB5), trace("headers icsp led-l", PB5B), ordered()],
  paths: {
    u01: [...[...CORD].reverse(), [-13, 15.2, Z + 10.4], [-6, 15.2, UZ], [2, 15.2, UZ], [6.4, 21.1, Z], [4.1, 23.4, Z + 1], F1, [4.1, 29.4, Z + 1], [4.1, 31.4, Z], [6.4, 31.4, Z], [7.2, 27.6, Z]],
    u02: [[1.5, 45.9, 12.5], [8, 45.9, 12.5], [8, 39.2, Z + 1.7], [8, 36, Z + 1.7], [18.4, 37.6, Z + 0.7], [22, 37.6, Z + 1.1], [20, 34.5, Z + 1.2], [20, 32.9, Z + 1.2], [13, 30.5, Z], SW],
    u03: [[20, 18.6, Z + 0.9], [25, 18, Z], [27, 22.6, Z], [46, 23, Z], [LEG(2)[0], 28, Z], [LEG(2)[0], 32.2, Z + 6], [50, 36.8, DIPZ], [34, 36.8, DIPZ]],
    u04: [[15.5, 27, Z + 3.6], [24.6, 27, Z + 3.6], [27, 26.4, Z], [39.8, 27.7, Z + 1], [42.8, 27.7, Z + 1], [LEG(9)[0], 30.4, Z], [LEG(9)[0], 32.6, Z + 6]],
    u05: [[LEG(19)[0], 41, Z + 5], ...w(PB5), [D13[0], 3.8, Z], [...D13, Z + 8.5]],
  },
  readouts: { u01: "5 V · 500 mA au plus à travers F1", u02: "VIN ÷ 2 < 3,3 V → l’USB alimente", u03: "ATmega328P : 28 pattes · ATmega16U2 : 32 plots", u04: "16 MHz de chaque côté · 62,5 ns", u05: "broche 13 = SCK = PB5 = patte 19" },
  anchors: {
    "usb-socket": [2, 15, UZ], polyfuse: F1, "power-switch": SW, "regulator-5v": [7, 49.9, Z + 6], "regulator-3v3": [22, 37.6, Z + 1.1],
    atmega328p: [50, 36.7, DIPZ], "usb-bridge": [20.1, 18.6, Z + 0.9], resonator: [41.3, 27.7, Z + 1], headers: [...D13, Z + 8.5], icsp: [65, 25.3, Z + 8.5], "led-l": [...LEDL, Z + 0.8], "reset-button": [6.2, 3.3, Z + 4.2], "auto-reset": [23.4, 23.4, Z + 0.7],
  },
  extraLive: `
const on = svg.querySelector('[data-part="on"]'), l = svg.querySelector('[data-part="l"]');
function phaseShow() { on.style.opacity = ".75"; l.style.opacity = "0"; }
`,
  extraCss: CSS,
  en: {
    title: "The board, part by part",
    readouts: { u01: "5 V · 500 mA at most through F1", u02: "VIN ÷ 2 < 3.3 V → USB feeds the board", u03: "ATmega328P: 28 legs · ATmega16U2: 32 pads", u04: "16 MHz on each side · 62.5 ns", u05: "pin 13 = SCK = PB5 = leg 19" },
    label: "A whole Arduino Uno R3, USB cable plugged in at the left. On the left edge: the square USB socket, the black round socket, empty, and the reset button. Behind them: the fuse, the regulator, two round capacitors, the oval crystal and the small square chip of the USB bridge. In the middle, the long ATmega328P with 28 legs on its socket, with a tiny resonator beside it. Along both long edges, the pin headers; at the end of the board, a connector with six pins. Each step lights the parts it speaks of.",
    caption: "An Uno R3 to scale, after Arduino’s official drawing and schematic. The USB cable is plugged in, the round socket is empty. The tracks are simplified; the one that joins PB5 to pin 13 lights up at the last step.",
  },
});
