// Phase « La carte » of the Basys 3 journey (b01–b05): the whole board, to scale, switches toward
// the viewer, its USB cable plugged in. 1 world unit = 1 mm.
import { journey } from "../journey.mjs";
import { tools, CSS } from "./parts/tools.mjs";
import { basysBoard, W, D, PB, SWX, LDX } from "./parts/board.mjs";

const J = await journey({ page: "basys", phase: "board", fit: [[-4.2, 34, 0], [0, D, 0], [W, D, 0], [W + 4, 11, 0], [0, 0, 6], [38, -40, 3], [84, -1, 9]], azimuth: 63, elevation: 57, width: 760, height: 560, pad: 14 });
const T = tools(J), B = basysBoard(J, T);
B.parts();
T.put([26, 36, -12, -1, PB - 0.6, PB + 4], B.plug());
const lead = B.plugLine;
const body = [J.card("power-input usb-bridge", T.tube([...lead].reverse(), 1.5)), B.pcb(), B.beneath(), B.trace("switches", "sw0"), B.trace("switches", "sw1"), B.trace("leds", "ld0"), B.trace("oscillator", "clk"), T.ordered()];
const g = (key, z = PB) => B.TR[key].map(([x, y]) => [x, y, z]);
const usbIn = [...[...lead].reverse(), [31, -6, PB + 4], [31, 2, PB + 2.7]];
const paths = {
  b01: [...usbIn, [31, 6, PB], [24, 8, PB], [19, 7, PB + 8.5], [13.5, 8, PB], [10.4, 8, PB + 8.6]],
  b02: [[19, 9, PB + 9], [19, 15, PB], [21, 21, PB], [24.3, 28.4, PB], [34.9, 27, PB], [44, 25, PB], [55, 28, PB], [60.4, 29, PB + 1.3]],
  b03: [[55.6, 24.2, PB + 1.3], [65.3, 24.2, PB + 1.3], [65.3, 33.9, PB + 1.3], [55.6, 33.9, PB + 1.3], [55.6, 24.2, PB + 1.3], [60.4, 29, PB + 1.3]],
  b04: [[SWX(0), 61, PB + 8], ...g("sw0"), [62, 28, PB + 1.3], [62, 28.6, PB + 1.3], ...g("ld0"), [LDX(0), 53.2, PB + 0.8]],
  b05: [[61, 43, PB], ...g("clk"), [60.4, 29, PB + 1.3]],
};
J.write({
  file: "board", fig: "Fig 1", title: "La carte entière",
  label: "Une carte Basys 3 vue de trois quarts, les switchs vers l’avant. Au bord avant, seize switchs, les deux de droite levés, et une LED derrière chacun. Au milieu à gauche, l’afficheur à quatre chiffres ; au centre, la puce FPGA carrée ; à droite, cinq boutons en croix. Sur les côtés, quatre connecteurs Pmod noirs. Au bord arrière, de gauche à droite : le jumper d’alimentation, l’interrupteur, la prise micro-USB avec son câble, la grosse prise VGA, la prise USB carrée, le jumper de mode et le bouton PROG. Chaque étape allume les pièces dont elle parle et fait courir le courant ou le signal entre elles.",
  caption: "La carte à l’échelle, d’après la photo officielle : environ 121 × 71 mm. Les régulateurs, l’oscillateur et la mémoire flash ne se voient pas sur cette photo : ils sont en pointillé, à une place approximative. Les pistes sont simplifiées.",
  body, paths,
  readouts: { b01: "5 V et les données, par J4", b02: "5 V → 1,0 · 1,8 · 3,3 V", b03: "xc7a35t · boîtier de 10 × 10 mm", b04: "V17 et V16 → puce → U16", b05: "100 MHz · 10 ns · W5" },
  anchors: { "power-input": [19, 9, PB + 9], "usb-bridge": [31.2, 12.6, PB + 0.9], regulators: [24.3, 28.4, PB], "fpga-chip": [60.4, 29, PB + 1.3], switches: [SWX(3), 62, PB + 6], leds: [LDX(0), 53.2, PB + 1], oscillator: [61, 43, PB] },
  extraLive: `
const pwr = svg.querySelector('[data-part="pwr"]');
function phaseShow(i) { }
function phaseFrame({ index }) { pwr.style.opacity = index >= 1 ? ".9" : "0"; }
`,
  extraCss: CSS,
  en: {
    title: "The whole board",
    readouts: { b01: "5 V and data, through J4", b02: "5 V → 1.0 · 1.8 · 3.3 V", b03: "xc7a35t · 10 × 10 mm package", b04: "V17 and V16 → chip → U16", b05: "100 MHz · 10 ns · W5" },
    label: "A Basys 3 board seen at an angle, switches toward the front. Along the front edge, sixteen switches, the two on the right raised, with an LED behind each. In the middle left, the four-digit display; at the centre, the square FPGA chip; on the right, five buttons in a cross. On the sides, four black Pmod connectors. Along the back edge, from left to right: the power jumper, the power switch, the micro-USB socket with its cable, the large VGA socket, the square USB socket, the mode jumper and the PROG button. Each step lights the parts it talks about and runs the current or the signal between them.",
    caption: "The board to scale, from the official photo: about 121 × 71 mm. The regulators, the oscillator and the flash memory do not show on that photo: they are dashed, at an approximate place. The traces are simplified.",
  },
});
