// Phase « La carte entière » (n01–n05) of the NUCLEO-F401RE page: the whole board to scale, USB edge
// at the back, plugged in, with its factory jumpers.
import { journey } from "../journey.mjs";
import { tools, box, CSS } from "./parts/common.mjs";
import { drawBoard, run, lead, PB, U5, U5_TOP, U2, U2_TOP, CN1, JP5, JP6, B1, B2, LD2, R31, LD3, U4, T2, U3, G } from "./parts/nucleo-board.mjs";

const J = await journey({
  page: "nucleo", phase: "board",
  fit: [[0, 0, 0], [70, 0, 0], [0, 80, 0], [70, 80, 0], [0, 32, 10], [53, -26.5, 3], [30, 82.4, 0]],
  azimuth: 48, elevation: 48, width: 760, height: 560, pad: 16,
});
const T = tools(J), { slab, wrap, tube, curve, put, L, outline, card, k, P } = T;
const B = drawBoard(T);
B.probe();
B.target();

// the cable: moulded Mini-B plug, strain relief, then the cable leaving to the back
const cx = CN1.x + CN1.w / 2, zc = PB + 2;
const cable = curve([[cx, -14, zc], [cx, -17.5, zc], [cx + 1.5, -21.5, zc - 0.4], [cx + 5, -25, 1.8]], 8);
const plug = box(cx - 5, -12, 10, 10.5, 1.4);
put([cx - 5, cx + 8, -28, -1.45, 0.1, 5.6], card("usb-connector", tube(cable, 1.5, { cls: "nu-dark" })
  + wrap("nu-dark", slab(box(cx - 2.2, -15.5, 4.4, 3.6, 1), PB, 3.4, "hi", { steps: 4 })) + wrap("nu-face", slab(plug, 0.1, 5.4, "hi", { steps: 5, crease: "lo", bevel: 0.5 })) + L(outline(k.insetPlan(plug, 1.8), 5.5, 5), { tone: "lo" })));

const top3 = (x, y, z) => [x, y, z];
const J5 = PB + 8.6;
const PATHS = {
  // the probe, across the tabs, to the chip it programs
  n01: [[4, 12, PB], [20, 20, PB], [35, 15.2, U2_TOP], [40.2, 22, PB], [40.2, 26, PB], [39.4, 44, PB], [38, 50, PB], [32.5, 58.4, U5_TOP]],
  n02: [...[...cable].reverse(), [cx, -7, 5.5], [cx, 2, PB + 3.9], ...run("usb5v").slice(0, 4), [T2.x + 2.5, T2.y + 2, PB + 1.5], ...run("usb5v").slice(4), top3(JP5.x + 2 * G, JP5.y, J5), top3(JP5.x + G, JP5.y, J5), ...run("led3"), [LD3[0], LD3[1], PB + 0.8]],
  n03: [[JP5.x + G, JP5.y, J5], ...run("five"), [U4.x + 1.5, U4.y + 1.5, PB + 0.8], ...run("three"), [JP6.x + G, JP6.y, J5], [JP6.x, JP6.y, J5], ...run("vdd"), [32.5, 58.4, U5_TOP]],
  n04: [[B2[0], B2[1], PB + 8.2], ...run("nrst"), [32.5, 60, U5_TOP, "hide"], [B1[0], B1[1], PB + 8.2, "hide"], ...run("pc13"), [31, 61, U5_TOP]],
  n05: [[32.5, 58.4, U5_TOP], ...run("pa5"), [59.2, 42.8, PB + 8.5], ...run("morpho"), [59.2, 42.8, PB, "hide"], [54.6, 44.8, PB, "hide"], ...run("led2"), [R31[0], R31[1], PB + 0.6], [LD2[0], LD2[1], PB + 0.8], ...run("ledgnd")],
};
J.write({
  file: "board", fig: "Fig 1", title: "La NUCLEO-F401RE, pièce par pièce",
  label: "Une carte NUCLEO-F401RE vue de trois quarts, prise USB vers l’arrière, câble branché. La bande du fond porte la sonde ST-LINK : prise Mini-B, puce carrée, quartz métallique, deux cavaliers. Des fentes la séparent de la grande partie. Celle-ci porte deux boutons ronds, les régulateurs, trois cavaliers, les petites LED, et au centre la puce STM32F401 avec ses 64 pattes. De chaque côté, une rangée de prises noires et une double rangée de broches. Chaque étape allume les pièces concernées et fait courir le courant ou le signal entre elles.",
  caption: "La carte MB1136 révision C, à l’échelle : 70 × 82,5 mm. Position des pièces d’après la figure 5 de UM1724 ; le tracé des pistes est simplifié.",
  body: [B.pcb(), T.ordered()],
  paths: PATHS,
  readouts: { n01: "la sonde en haut · la cible en bas", n02: "5 V · 300 mA au plus", n03: "5 V → 3,3 V → JP6 → la puce", n04: "B2 = reset · B1 appuyé = 0", n05: "PA5 = D13 = LD2" },
  holds: { n04: 1.2 },
  anchors: {
    "st-link": [U2.x + 5.5, U2.y + 1.5, U2_TOP], "stm32-package": [U5.x + 5, U5.y + 5, U5_TOP], "usb-connector": [cx, 2, PB + 3.9],
    "power-jumpers": [JP5.x + 1.5 * G, JP5.y, J5], "status-leds": [LD3[0], LD3[1], PB + 0.8], regulators: [U4.x + 1.5, U4.y + 1.5, PB + 0.8],
    "user-button": [B1[0], B1[1], PB + 8.2], "reset-button": [B2[0], B2[1], PB + 8.2], "user-led": [LD2[0], LD2[1], PB + 0.8], headers: [59.2, 42.8, PB + 8.5],
  },
  extraLive: `
const part = (n) => svg.querySelector('[data-part="' + n + '"]');
const ld1 = part("ld1"), ld2 = part("ld2"), ld3 = part("ld3"), b1 = part("b1"), b2 = part("b2"), down = axisVector(P, [0, 0, -1]);
const press = (g, e) => g.setAttribute("transform", "translate(" + (down[0] * e).toFixed(2) + " " + (down[1] * e).toFixed(2) + ")");
let t = 0;
function phaseShow() { t = 0; }
function phaseFrame({ index, d, dt, calm }) {
  t += dt;
  ld1.style.opacity = ".7";
  ld3.style.opacity = ".9";
  ld2.style.opacity = index === 4 ? (calm ? "1" : (0.5 + 0.5 * Math.min(1, t)).toFixed(2)) : "0";
  if (index !== 4) t = 0;
  const near = (c) => (index === 3 && !calm ? Math.max(0, 1 - Math.abs(d - c) / 26) : 0);
  press(b2, near(24) * 1.4);
  press(b1, 0);
}
`,
  extraCss: CSS,
  en: {
    title: "The NUCLEO-F401RE, part by part",
    readouts: { n01: "the probe on top · the target below", n02: "5 V · 300 mA at most", n03: "5 V → 3.3 V → JP6 → the chip", n04: "B2 = reset · B1 pressed = 0", n05: "PA5 = D13 = LD2" },
    label: "A NUCLEO-F401RE board seen at an angle, USB socket at the back, cable plugged in. The strip at the back carries the ST-LINK probe: Mini-B socket, square chip, metal crystal, two jumpers. Slots separate it from the larger part. That one carries two round buttons, the regulators, three jumpers, the small LEDs, and in the middle the STM32F401 chip with its 64 leads. On each side, a row of black sockets and a double row of pins. Each step lights the parts concerned and runs the current or the signal between them.",
    caption: "The MB1136 board, revision C, to scale: 70 × 82.5 mm. Positions of the parts from figure 5 of UM1724; the routing of the tracks is simplified.",
  },
});
