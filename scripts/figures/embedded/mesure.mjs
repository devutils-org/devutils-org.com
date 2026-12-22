// Phase « La mesure » of the embedded journey: the thermostat open on the bench,
// with a small two-channel scope clipped on the I2C bus. Drawn with the anatomy kit.
import { journey } from "../journey.mjs";
import { thermostat, bench, MCU, PB, XTAL32K, PULLUPS, SENSOR, DIVIDER, CELL, LDO, INDUCTOR, CAPS } from "./parts/thermostat.js";

const BENCH = { x: -124, y: -92, w: 248, d: 262, r: 10 };
const SCOPE = { x: -30, y: 96, w: 110, d: 58, r: 5 };
const SCOPE_H = 14;

const J = await journey({
  page: "embedded",
  phase: "la-mesure",
  fit: [[BENCH.x, BENCH.y, 0], [BENCH.x + BENCH.w, BENCH.y, 0], [BENCH.x, BENCH.y + BENCH.d, 0], [BENCH.x + BENCH.w, BENCH.y + BENCH.d, 0], [BENCH.x, BENCH.y + BENCH.d, -14], [BENCH.x + BENCH.w, BENCH.y + BENCH.d, -14] ],
  azimuth: 50,
  elevation: 42,
});
const { k, P, at, S, L, D, poly, card } = J;
const T = thermostat(J, [0, 0], { mcu: "c-mcu architecture-nrf c-low-power firmware-sleep-wakeup c-timers c-driver architecture-adc c-sampling data-oversampling" });

// a palm-sized two-channel scope with its screen on top, two probes hooked on SDA and SCL
function scope() {
  const out = [];
  out.push(S(k.slabOf(SCOPE, 0, SCOPE_H, P, 8, 1.2), { tone: "mid" }));
  const screen = { x: SCOPE.x + 6, y: SCOPE.y + 6, w: 66, d: 46, r: 2 };
  out.push(S(k.slabOf(screen, SCOPE_H, 0.4, P, 3), { tone: "lo", crease: "none" }));
  // grid on the screen
  const gz = SCOPE_H + 0.4;
  const grid = [];
  for (let i = 1; i < 5; i++) grid.push(k.lineOnTop([screen.x + (i * screen.w) / 5, screen.y + 2], [screen.x + (i * screen.w) / 5, screen.y + screen.d - 2], gz, P));
  grid.push(k.lineOnTop([screen.x + 2, screen.y + screen.d / 2], [screen.x + screen.w - 2, screen.y + screen.d / 2], gz, P));
  out.push(L(grid.join(""), { tone: "faint" }));
  // SCL: a regular clock; SDA: data bits changing while SCL is low
  const traceAt = (y0, bits) => {
    const pts = [];
    const n = bits.length, dx = (screen.w - 6) / n;
    let lvl = bits[0];
    pts.push([screen.x + 3, y0 - lvl * 9]);
    bits.forEach((b, i) => {
      const x = screen.x + 3 + i * dx;
      if (b !== lvl) { pts.push([x, y0 - lvl * 9], [x, y0 - b * 9]); lvl = b; }
    });
    pts.push([screen.x + screen.w - 3, y0 - lvl * 9]);
    return k.pathOf(pts.map(([x, y]) => at([x, y, gz])));
  };
  const scl = [1, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 1, 1];
  const sda = [1, 0, 0, 1, 1, 0, 0, 0, 0, 1, 1, 1, 1, 0, 0, 0, 0, 0, 0, 1];
  out.push(`<g data-part="traces">${L(traceAt(screen.y + 19, scl), { tone: "hi", className: "hwf-trace" })}${L(traceAt(screen.y + 41, sda), { tone: "hi", className: "hwf-trace" })}</g>`);
  // knobs and buttons
  for (const [x, y] of [[SCOPE.x + 84, SCOPE.y + 16], [SCOPE.x + 84, SCOPE.y + 38]]) {
    out.push(S(k.cylinder(x, y, 5, SCOPE_H, 3, P, 24, 0.4), { tone: "hi" }));
    out.push(L(k.knurl(x, y, 5, SCOPE_H + 0.4, SCOPE_H + 2.6, 16, P), { tone: "faint" }));
  }
  out.push(S(k.slabOf({ x: SCOPE.x + 96, y: SCOPE.y + 10, w: 7, d: 10, r: 1 }, SCOPE_H, 1.2, P, 2), { tone: "lo" }));
  out.push(S(k.slabOf({ x: SCOPE.x + 96, y: SCOPE.y + 26, w: 7, d: 10, r: 1 }, SCOPE_H, 1.2, P, 2), { tone: "lo" }));
  return { svg: out.join("") };
}

// probe leads: from the scope's left edge over the bench to the pull-up pads
function lead(from, to, lift = 18) {
  const mid = [(from[0] + to[0]) / 2, (from[1] + to[1]) / 2];
  const pts = [];
  for (let i = 0; i <= 16; i++) {
    const t = i / 16;
    const x = from[0] + (to[0] - from[0]) * t, y = from[1] + (to[1] - from[1]) * t;
    const z = from[2] + (to[2] - from[2]) * t + Math.sin(Math.PI * t) * lift;
    pts.push([x, y, z]);
  }
  void mid;
  return poly(pts);
}

const sc = scope();
const pad0 = [PULLUPS[0].x + 6.4, PULLUPS[0].y + 1.5, PB + 1];
const pad1 = [PULLUPS[1].x + 6.4, PULLUPS[1].y + 1.5, PB + 1];
const leads = L(lead([SCOPE.x + 90, SCOPE.y, 9], pad0, 34) + lead([SCOPE.x + 100, SCOPE.y, 9], pad1, 28), { tone: "mid" });
const hooks = D([at(pad0), at(pad1)], { size: 0.9, tone: "hi" });

const sp = T.spots;
const PATHS = {
  "reveil-rtc": T.routes.wake,
  alimentation: T.routes.power,
  "lecture-i2c": [...T.routes.i2cOut, ...[...T.routes.i2cOut].reverse().slice(1)],
  "tension-pile": T.routes.adc,
};
const READOUT = {
  "reveil-rtc": "32 768 Hz · ≈ 2 µA en veille",
  alimentation: "3 V · pic de quelques mA",
  "lecture-i2c": "400 kHz · 6 octets",
  "tension-pile": "12 bits · 8 échantillons",
};
const mcuAt = (dx, dy) => [MCU.x + dx, MCU.y + dy, PB + 1.5];

J.write({
  en: {
    title: "The measurement",
    readouts: { "reveil-rtc": "32,768 Hz · ≈ 2 µA asleep", alimentation: "3 V · a few mA peak", "lecture-i2c": "400 kHz · 6 bytes", "tension-pile": "12 bits · 8 samples" },
    label:
      "The thermostat's board out of its shell, on the bench: a coin cell in its holder, the microcontroller with its two crystals, the buck inductor and a regulator, small decoupling capacitors, the temperature and humidity sensor on a tongue cut out of the board, two I2C pull-up resistors, a switched battery divider and the zigzag antenna. A small two-channel scope is clipped to the I2C wires and shows the clock and data lines. Each step lights the parts at work, with their names, and runs the signal between them.",
    caption:
      "The thermostat opened on the bench. The 32 kHz crystal wakes the microcontroller, the coin cell and its regulator feed it, the sensor answers on the two I2C wires that the scope shows, and the ADC reads the cell through a divider.",
  },
  file: "mesure",
  fig: "Fig 1",
  title: "La mesure",
  label:
    "La carte du thermostat sortie de son boîtier, posée sur l'établi : une pile bouton dans son support, le microcontrôleur et ses deux quartz, l'inductance du convertisseur et un régulateur, de petits condensateurs de découplage, le capteur de température et d'humidité sur une languette découpée dans la carte, deux résistances de pull-up I2C, un pont diviseur commuté pour la pile et l'antenne en zigzag. Un petit oscilloscope à deux voies est accroché aux fils I2C et montre l'horloge et les données. Chaque étape allume les composants qui travaillent, avec leur nom, et fait courir le signal entre eux.",
  caption:
    "Le thermostat ouvert sur l'établi. Le quartz de 32 kHz réveille le microcontrôleur, la pile et son régulateur l'alimentent, le capteur répond sur les deux fils I2C que montre l'oscilloscope, et l'ADC lit la pile à travers un pont diviseur.",
  body: [bench(J, BENCH), T.svg, card("c-i2c", sc.svg), leads, hooks],
  paths: PATHS,
  readouts: READOUT,
  holds: { "lecture-i2c": 1.6 },
  anchors: {
    "devices-quartz": sp.xtal32k,
    "c-timers": mcuAt(18, 4),
    "c-low-power": mcuAt(4, 4),
    "firmware-sleep-wakeup": mcuAt(10, 16),
    "circuits-buck-boost": sp.inductor,
    "circuits-ldo": sp.ldo,
    "circuits-decoupling": [CAPS[3][0], CAPS[3][1], PB + 1],
    "c-sensor": sp.sensor,
    "c-i2c": [SCOPE.x + 40, SCOPE.y + 25, SCOPE_H + 0.4],
    "circuits-pull-up": sp.pullup,
    "c-driver": mcuAt(16, 10),
    "circuits-voltage-divider": sp.divider,
    "architecture-adc": mcuAt(4, 18),
    "c-sampling": mcuAt(12, 19),
    "data-oversampling": mcuAt(18, 18),
    "c-mcu": mcuAt(10, 10),
  },
  extraCss: `<style>
.hwf-trace{stroke-width:.9px}
[data-part="traces"]{opacity:.55;transition:opacity .3s}
[data-part="traces"][data-on]{opacity:1}
</style>`,
  extraLive: `
const traces = svg.querySelector('[data-part="traces"]');
function phaseShow(index) { traces.toggleAttribute("data-on", index === 2); }
`,
});
void [XTAL32K, SENSOR, DIVIDER, CELL, LDO, INDUCTOR];
