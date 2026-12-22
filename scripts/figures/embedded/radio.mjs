// Phase « Par la radio » of the embedded journey: the thermostat on the bench, its coin
// cell taken out and replaced by a power analyser wired to the holder, while the radio
// sends its advertising packet from the PCB antenna.
import { journey } from "../journey.mjs";
import { thermostat, bench, wavesSvg, wavesLive, WAVE_CSS, MCU, PB, CELL } from "./parts/thermostat.js";

const BENCH = { x: -124, y: -92, w: 248, d: 262, r: 10 };
const PA = { x: -112, y: 96, w: 150, d: 60, r: 5 }; // power analyser
const PA_H = 16;
const CELL_OUT = { c: [80, 124], r: 32 }; // the coin cell, set aside

const J = await journey({
  page: "embedded",
  phase: "par-la-radio",
  fit: [[BENCH.x, BENCH.y, 0], [BENCH.x + BENCH.w, BENCH.y, 0], [BENCH.x, BENCH.y + BENCH.d, 0], [BENCH.x + BENCH.w, BENCH.y + BENCH.d, 0], [BENCH.x, BENCH.y + BENCH.d, -14], [BENCH.x + BENCH.w, BENCH.y + BENCH.d, -14]],
  azimuth: 50,
  elevation: 42,
});
const { k, P, at, S, L, D, poly, card } = J;
const T = thermostat(J, [0, 0], { mcu: "c-mcu architecture-nrf c-ble data-compact-encoding firmware-watchdog firmware-sleep-wakeup c-low-power", cell: false, cellCards: "applications-battery-life" });

// the current trace: a floor of µA with a wake-up burst (measure, then three radio bursts)
function currentTrace(screen, z) {
  const pts = [];
  const x0 = screen.x + 4, x1 = screen.x + screen.w - 4, base = screen.y + screen.d - 8, top = screen.y + 8;
  const shape = (u) => {
    // u in 0..1 across the screen: two wake-ups, each with a measure step and three TX spikes
    const one = (v) => (v < 0.02 ? 0.18 : v < 0.05 ? 0.4 : v < 0.06 ? 1 : v < 0.065 ? 0.4 : v < 0.075 ? 1 : v < 0.08 ? 0.4 : v < 0.09 ? 1 : v < 0.1 ? 0.15 : 0.02);
    return u < 0.15 ? 0.02 : u < 0.55 ? one((u - 0.15) * 2.5) : one((u - 0.55) * 2.5);
  };
  for (let i = 0; i <= 320; i++) {
    const u = i / 320;
    pts.push([x0 + (x1 - x0) * u, base - (base - top) * shape(u)]);
  }
  return k.pathOf(pts.map(([x, y]) => at([x, y, z])));
}

function analyser() {
  const out = [];
  out.push(`<path class="iso-halo" d="${k.haloOf(PA, 0, PA_H, P)}"/>`);
  out.push(S(k.slabOf(PA, 0, PA_H, P, 8, 1.2), { tone: "mid" }));
  const screen = { x: PA.x + 8, y: PA.y + 8, w: 96, d: 44, r: 2 };
  const z = PA_H + 0.4;
  out.push(S(k.slabOf(screen, PA_H, 0.4, P, 3), { tone: "lo", crease: "none" }));
  const grid = [];
  for (let i = 1; i < 8; i++) grid.push(k.lineOnTop([screen.x + (i * screen.w) / 8, screen.y + 2], [screen.x + (i * screen.w) / 8, screen.y + screen.d - 2], z, P));
  for (let j = 1; j < 4; j++) grid.push(k.lineOnTop([screen.x + 2, screen.y + (j * screen.d) / 4], [screen.x + screen.w - 2, screen.y + (j * screen.d) / 4], z, P));
  out.push(L(grid.join(""), { tone: "faint" }));
  out.push(`<g data-part="trace">${L(currentTrace(screen, z), { tone: "hi", className: "hwf-trace" })}</g>`);
  out.push(k.faceTextSvg(k.topMatrix([screen.x + 3, screen.y + 6], z, P, "x"), "avg 9.8 µA · 30 s", { size: 3.2, tone: "hi" }));
  // knob, two buttons, two banana jacks
  out.push(S(k.cylinder(PA.x + 124, PA.y + 20, 7, PA_H, 3.4, P, 28, 0.5), { tone: "hi" }));
  out.push(L(k.knurl(PA.x + 124, PA.y + 20, 7, PA_H + 0.4, PA_H + 3, 20, P), { tone: "faint" }));
  for (const y of [PA.y + 36, PA.y + 46]) out.push(S(k.slabOf({ x: PA.x + 116, y, w: 16, d: 6, r: 1 }, PA_H, 1.2, P, 2), { tone: "lo" }));
  const jacks = [[PA.x + 140, PA.y + 14], [PA.x + 140, PA.y + 30]];
  for (const [x, y] of jacks) {
    out.push(S(k.cylinder(x, y, 3.4, PA_H, 3, P, 20), { tone: "lo" }));
    out.push(D([at([x, y, PA_H + 3])], { size: 0.9, tone: "hi" }));
  }
  return { svg: out.join(""), jacks };
}

function lead(from, to, lift) {
  const pts = [];
  for (let i = 0; i <= 18; i++) {
    const t = i / 18;
    pts.push([from[0] + (to[0] - from[0]) * t, from[1] + (to[1] - from[1]) * t, from[2] + (to[2] - from[2]) * t + Math.sin(Math.PI * t) * lift]);
  }
  return poly(pts);
}

// the coin cell taken out, lying on the bench
function looseCell() {
  const [cx, cy] = CELL_OUT.c;
  return [
    `<path class="iso-halo" d="${k.haloOf({ x: cx - CELL_OUT.r, y: cy - CELL_OUT.r, w: CELL_OUT.r * 2, d: CELL_OUT.r * 2, r: CELL_OUT.r }, 0, 5.4, P)}"/>`,
    S(k.cylinder(cx, cy, CELL_OUT.r, 0, 5.4, P, 72, 0.6), { tone: "hi", crease: "lo" }),
    L(k.ring(cx, cy, CELL_OUT.r - 3, 5.4, P, 64), { tone: "faint" }),
    k.faceTextSvg(k.topMatrix([cx - 14, cy + 4], 5.4, P, "x"), "CR2477 3V", { size: 4.2, tone: "lo" }),
    L(k.lineOnTop([cx - 4, cy - 8], [cx + 4, cy - 8], 5.4, P) + k.lineOnTop([cx, cy - 12], [cx, cy - 4], 5.4, P), { tone: "lo" }),
  ].join("");
}

const pa = analyser();
const [cx, cy] = CELL.c;
const plus = [cx + 34, cy, PB + 8.6];
const minus = [cx, cy, PB + 2.8];
const leads = L(lead([pa.jacks[0][0], pa.jacks[0][1], PA_H + 3], plus, 30) + lead([pa.jacks[1][0], pa.jacks[1][1], PA_H + 3], minus, 22), { tone: "mid" });
const clips = D([at(plus), at(minus)], { size: 1, tone: "hi" });

const sp = T.spots;
const antTip = at(sp.ant);
const PATHS = {
  encodage: [sp.mcu, [MCU.x + 6, MCU.y + 6, PB + 1.5], [MCU.x + 14, MCU.y + 6, PB + 1.5], [MCU.x + 14, MCU.y + 14, PB + 1.5], [MCU.x + 6, MCU.y + 14, PB + 1.5], sp.mcu],
  emission: T.routes.rf,
  "budget-energie": [[pa.jacks[0][0], pa.jacks[0][1], PA_H + 3], plus, sp.cell, sp.mcu],
  "retour-au-sommeil": [sp.mcu, T.routes.wake[1], sp.xtal32k],
};
const READOUT = {
  encodage: "≈ 10 octets utiles",
  emission: "2,4 GHz · 0 dBm · ≈ 0,3 ms",
  "budget-energie": "≈ 6 mA en pointe · ≈ 10 µA en moyenne",
  "retour-au-sommeil": "≈ 5 ms éveillée sur 30 s",
};

J.write({
  en: {
    title: "Over the radio",
    readouts: { encodage: "≈ 10 useful bytes", emission: "2.4 GHz · 0 dBm · ≈ 0.3 ms", "budget-energie": "≈ 6 mA peak · ≈ 10 µA average", "retour-au-sommeil": "≈ 5 ms awake out of 30 s" },
    label:
      "The thermostat's board on the bench, its coin cell taken out and lying beside it. In its place, two leads run from a power analyser to the empty holder; the analyser's screen shows the current over 30 seconds: a flat floor of microamperes and, at each wake-up, a step for the measurement and three short spikes for the radio. The zigzag antenna on the edge of the board sends the packet. Each step lights the parts at work, with their names, and runs the signal between them.",
    caption:
      "The radio phase measured on the bench: the microcontroller packs about ten bytes, the radio sends them three times through the PCB antenna, and a power analyser in place of the cell shows why the average current, not the peak, sets the battery life.",
  },
  file: "radio",
  fig: "Fig 3",
  title: "Par la radio",
  label:
    "La carte du thermostat sur l'établi, sa pile bouton retirée et posée à côté. À sa place, deux fils relient un analyseur de consommation au support vide ; l'écran de l'analyseur montre le courant sur 30 secondes : un plancher plat de quelques microampères et, à chaque réveil, une marche pour la mesure et trois pics courts pour la radio. L'antenne en zigzag au bord de la carte émet le paquet. Chaque étape allume les composants qui travaillent, avec leur nom, et fait courir le signal entre eux.",
  caption:
    "La phase radio mesurée sur l'établi : le microcontrôleur empaquette une dizaine d'octets, la radio les émet trois fois par l'antenne gravée, et un analyseur de consommation à la place de la pile montre pourquoi c'est le courant moyen, pas le pic, qui fixe l'autonomie.",
  body: [bench(J, BENCH), T.svg, looseCell(), card("c-oscilloscope foundations-power-budget applications-duty-cycling applications-battery-life", pa.svg), leads, clips, wavesSvg(3)],
  paths: PATHS,
  readouts: READOUT,
  holds: { emission: 3.2, "budget-energie": 1.6 },
  anchors: {
    "data-compact-encoding": [MCU.x + 4, MCU.y + 4, PB + 1.5],
    "c-ble": [MCU.x + 16, MCU.y + 4, PB + 1.5],
    "architecture-nrf": [MCU.x + 10, MCU.y + 10, PB + 1.5],
    "c-radio": sp.antFeed,
    "networks-radio-range": sp.ant,
    "applications-battery-life": [PA.x + 40, PA.y + 20, PA_H + 0.4],
    "foundations-power-budget": [PA.x + 20, PA.y + 14, PA_H + 0.4],
    "applications-duty-cycling": [PA.x + 70, PA.y + 30, PA_H + 0.4],
    "c-oscilloscope": [PA.x + 124, PA.y + 20, PA_H + 3.4],
    "firmware-watchdog": [MCU.x + 16, MCU.y + 16, PB + 1.5],
    "firmware-sleep-wakeup": [MCU.x + 4, MCU.y + 16, PB + 1.5],
    "c-low-power": sp.xtal32k,
  },
  extraCss: `${WAVE_CSS}<style>
.hwf-trace{stroke-width:.8px}
</style>`,
  extraLive: `${wavesLive("radioWaves", antTip.map((v) => +v.toFixed(1)), [1], { rx: 120, ry: 70 })}
function phaseFrame(ctx) { radioWaves(ctx); }
`,
});
