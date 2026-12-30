// Phase « La broche et la LED » (u15–u18) of the Arduino Uno R3 journey.
// The object: the corner of the chip that drives PB5, cut open and enlarged, standing on the board.
// On the silicon, three registers of eight one-bit cells, the gate logic, the two large output
// transistors with their gate fingers between a 5 V bar and a ground bar, the pad. A bond wire goes to
// leg 19, the leg down to the board; a track runs to the hole 13 and to the eight-legged amplifier,
// then through the 1 kΩ resistor and the LED L to ground.
import { journey } from "../journey.mjs";
import { tools, CSS } from "./parts/tools.mjs";

const J = await journey({ page: "uno", phase: "pin", fit: [[0, 0, 26], [214, 6, 6], [214, 64, 0], [0, 92, 0]], azimuth: 60, elevation: 50, width: 760, height: 470, pad: 14 });
const { k, P, at, S, L, D, card } = J;
const T = tools(J);
const { range, wrap, box, slab, prism, cyl, top, outline, ringAt, fill, hole, label, put, putPlan, ordered, smd, chip, socketRow, bond, tile } = T;

const Z = 3; // top of the board
const EDGE = [[0, 4], [4, 0], [210, 0], [214, 5], [210, 22], [214, 40], [210, 62], [170, 65], [118, 62], [104, 78], [98, 90], [50, 92], [4, 90], [0, 86]];
const EPOXY = box(6, 8, 86, 74, 0.6), EZ = Z + 6, ET = EZ + 7; // package, standing on its legs
const SI = box(11, 13, 70, 62, 0.3), SZ = ET + 2.4; // silicon
const cellX = (b) => 26 + (7 - b) * 3.5;
const ROW = [16.6, 24.4, 32.2]; // DDRB, PORTB, PINB
const VCC = box(56, 16, 24, 5, 0.2), GND = box(56, 67, 24, 5, 0.2);
const HI = box(57.5, 23.6, 21, 14, 0.2), LO = box(57.5, 50.4, 21, 14, 0.2);
const PAD = box(64, 40.6, 9, 7, 0.2);
const LOGIC = box(28, 48, 19, 12, 0.2);
const LEGX = 97, LEGY = 44; // where leg 19 meets the board
const OP = box(128, 34, 18, 18, 0.4), RES = [162, 40], LED = [184, 40];
const H13 = [128, 12];

const TR1 = [[LEGX + 5, LEGY], [112, LEGY], [116, 40], [125.4, 40]], TR13 = [[112, LEGY], [112, 24], [120, 16], [H13[0] - 1, 16]];
const TR2 = [[148.6, 40], [156, 40]], TR3 = [[168, 40], [178.6, 40]], TR4 = [[189.4, 40], [198, 40]], LOOP = [[148.6, 46], [152, 46], [152, 30], [122, 30], [122, 36], [125.4, 36]];
const trace = (ids, pts, n = 3) => card(ids, L(range(n, (i) => top(pts.map(([x, y]) => [x, y + (i - (n - 1) / 2) * 0.9]), Z)).join(""), { tone: "mid", className: "uno-trace" }));

function pcb() {
  const out = [`<path class="iso-halo" d="${k.haloOf(box(2, 2, 206, 60, 2), -3, 3, P)}"/>`, wrap("uno-pcb", prism(EDGE, 0, Z, "hi", "lo"))];
  out.push(L(range(5, (i) => top([[116 + i, 57 - i * 1.6], [150, 57 - i * 1.6], [154, 60.5 - i * 1.6], [208, 60.5 - i * 1.6]], Z)).join(""), { tone: "faint" }));
  out.push(D(range(20, (i) => at([146 + (i % 10) * 5.4, 6 + Math.floor(i / 10) * 5, Z])), { size: 0.6, tone: "mid" }));
  out.push(label(190, 33, Z, "L", { size: 5, tone: "hi" }), label(162, 50, Z, "1 kΩ", { size: 3.6, tone: "mid", anchor: "middle" }), label(H13[0], 22, Z, "13", { size: 4, tone: "hi", anchor: "middle" }), label(203, 48, Z, "GND", { size: 3.6, anchor: "middle" }));
  // the plated hole that goes down to the ground plane
  out.push(fill("uno-metalfill", ringAt(200, 40, 3, Z, 24)), hole(ringAt(200, 40, 1.5, Z, 18)));
  return out.join("");
}

// ---------- the silicon ----------
// a large transistor: metal fingers, and between them the gates that open or close the way
function fet(p, ids, part) {
  const n = 9, s = [wrap("uno-block", slab(p, SZ, 0.8, "mid", { crease: "lo" }))], z = SZ + 0.8, st = p.w / n;
  for (let i = 0; i < n; i++) s.push(wrap("uno-metal", slab(box(p.x + i * st + 0.25, p.y + (i % 2 ? 1.6 : 0.3), st * 0.45, p.d - 1.9, 0), z, 0.5, "mid", { crease: "none" })));
  s.push(range(n - 1, (i) => tile(p.x + (i + 0.72) * st, p.y + 0.6, st * 0.3, p.d - 1.2, z, "uno-gate")).join(""));
  return `<g data-part="${part}">${card(ids, s.join(""))}</g>`;
}
function silicon() {
  const s = [wrap("uno-die", slab(SI, ET, 2.4, "hi", { crease: "mid" }))];
  // registers: eight cells, bit 5 is ours
  ["DDRB", "PORTB", "PINB"].forEach((n, r) => {
    const c = [wrap("uno-block", slab(box(13, ROW[r] - 1, 41.6, 6.6, 0.2), SZ, 0.6, "mid", { crease: "lo" })), label(14, ROW[r] + 3.6, SZ + 0.6, n, { size: 3, tone: "hi" })];
    for (let b = 7; b >= 0; b--) c.push(tile(cellX(b), ROW[r], 3, 4.6, SZ + 0.6, "uno-tile", ` data-cell="${r}-${b}"`), `<text class="iso-face-text uno-bit" data-bit="${r}-${b}" transform="${k.topMatrix([cellX(b) + 1.5, ROW[r] + 3.3], SZ + 0.6, P, "x")}" font-size="2.8" text-anchor="middle">0</text>`);
    s.push(card("port-b", c.join("")));
  });
  s.push(label(cellX(5) + 1.5, 15.6, SZ, "5", { size: 2.6, anchor: "middle", tone: "mid" }));
  // from the two cells to the logic, then to the two gates
  const x5 = cellX(5) + 1.5;
  // under PORTB and PINB, in another layer of metal: the wires that come down from the two cells
  s.push(card("port-b", L(top([[x5 - 0.7, 37.8], [x5 - 0.7, 48]], SZ) + top([[x5 + 0.9, 37.8], [x5 + 0.9, 48]], SZ), { tone: "mid", className: "uno-trace" })));
  // the way back: the level of the pad, read by PINB
  s.push(L(top([[64, 45.6], [50, 45.6], [50, 40.4], [x5 + 6, 40.4], [x5 + 6, 37.8]], SZ), { tone: "lo" }));
  // rows of ordinary cells beside the driver
  s.push(L(range(6, (r) => range(9, (i) => ((i * 7 + r * 5) % 4 ? top([[14 + i * 4.4, 63 + r * 1.9], [14 + i * 4.4 + 1.6 + ((i + r) % 3) * 0.9, 63 + r * 1.9]], SZ) : "")).join("")).join(""), { tone: "lo" }));
  s.push(card("output-driver", wrap("uno-block", slab(LOGIC, SZ, 0.6, "mid", { crease: "lo" })) + range(3, (i) => `<path class="uno-tile" d="${top([[31 + i * 5, 51], [33.4 + i * 5, 51], [34.8 + i * 5, 54], [33.4 + i * 5, 57], [31 + i * 5, 57]], SZ + 0.6, true)}"/>`).join("") + L(top([[47, 51], [55.6, 51], [55.6, 30], [57.5, 30]], SZ), { tone: "mid", className: "uno-trace" })));
  s.push(L(top([[47, 56], [52, 56], [52, 58], [57.5, 58]], SZ), { tone: "mid" }));
  // the two bars, the two transistors, the pad between them
  s.push(card("output-driver", wrap("uno-metal", slab(VCC, SZ, 1, "hi", { crease: "lo" })) + label(68, 19.8, SZ + 1, "5 V", { size: 3.2, anchor: "middle", tone: "lo" })));
  s.push(L(range(5, (i) => top([[60 + i * 4, 21], [60 + i * 4, 23.6]], SZ)).join(""), { tone: "hi" }));
  s.push(fet(HI, "output-driver", "high"));
  s.push(L(range(4, (i) => top([[65 + i * 2.2, 37.6], [65 + i * 2.2, 40.6]], SZ)).join("") + range(4, (i) => top([[65 + i * 2.2, 47.6], [65 + i * 2.2, 50.4]], SZ)).join(""), { tone: "hi" }));
  s.push(card("output-driver led-buffer", wrap("uno-bright", slab(PAD, SZ, 0.8, "hi", { crease: "lo" }))));
  s.push(fet(LO, "", "low").replace('data-card=""', 'data-card="low"'));
  s.push(L(range(5, (i) => top([[60 + i * 4, 64.4], [60 + i * 4, 67]], SZ)).join(""), { tone: "hi" }));
  s.push(wrap("uno-metal", slab(GND, SZ, 1, "hi", { crease: "lo" })) + label(68, 70.8, SZ + 1, "0 V", { size: 3.2, anchor: "middle", tone: "lo" }));
  return s.join("");
}
function package_() {
  const s = [];
  s.push(wrap("uno-black", slab(EPOXY, EZ, 7, "hi", { crease: "lo" })));
  s.push(silicon());
  // the shoulder of leg 19, its neighbours, and the bond wire
  for (const y of [18, LEGY, 70]) {
    const on = y === LEGY, g = wrap("uno-metal", slab(box(83.4, y - 3.4, 14, 6.8, 0.2), ET - 0.4, 1.2, "hi", { crease: "lo" }) + slab(box(96.2, y - 3.4, 1.2, 6.8, 0), EZ - 1, 7.6, "hi", { crease: "none" }) + slab(box(96.2, y - 1.4, 1.2, 2.8, 0), Z, EZ - 1 - Z, "hi", { crease: "none" })) + fill("uno-metalfill", outline(box(94, y - 3, 6, 6, 1), Z + 0.05));
    s.push(on ? card("output-driver led-buffer", g) : g);
  }
  s.push(card("output-driver led-buffer", `<path class="uno-bond" d="${bond([70, 44, SZ + 0.8], [87, LEGY, ET + 0.8], 9)}"/>` + D([at([70, 44, SZ + 0.9]), at([87, LEGY, ET + 0.9])], { size: 1.4, tone: "hi" })));
  put([6, 100, 8, 82, Z, SZ + 12], s.join(""));
}

// ---------- on the board ----------
function board() {
  chip(OP, Z, 6, { ny: 4, ids: "led-buffer", reach: 3.4, lw: 1.8, mark: false });
  // the amplifier's triangle, drawn on its lid
  const z = Z + 6;
  put([OP.x + 1, OP.x + OP.w - 1, OP.y + 1, OP.y + OP.d - 1, z, z + 0.1], card("led-buffer", L(top([[131, 37], [131, 47], [142, 42]], z, true) + top([[142, 42], [144, 42], [144, 49], [130, 49], [130, 45], [131, 45]], z) + top([[129.4, 39.4], [131, 39.4]], z), { tone: "hi" }) + label(137, 51, z, "LMV358", { size: 2.3, anchor: "middle" })));
  smd(...RES, Z, { along: "x", l: 13, w: 7, h: 3.6, ids: "led-l" });
  const [x, y] = LED, [gx, gy] = at([x, y, Z + 5]);
  put([x - 6, x + 6, y - 4.6, y + 4.6, Z, Z + 9], card("led-l", wrap("uno-bright", slab(box(x - 6, y - 4.4, 12, 8.8, 0.3), Z, 2, "hi", { crease: "lo" })) + wrap("uno-lens", cyl(x, y, 3.9, Z + 2, 3, "hi", { crease: "mid", bevel: 1.2 })) + D([at([x, y, Z + 5])], { size: 1.6, tone: "faint" }) + `<circle class="uno-glow" data-part="l" cx="${gx.toFixed(1)}" cy="${gy.toFixed(1)}" r="34"/>`));
  socketRow(H13[0] - 14, H13[1] - 2, 5, Z, { g: 7, h: 15, ids: "headers", mark: 2, markIds: "headers" });
}
package_(); board();

const w = (pts, z = Z) => pts.map(([x, y]) => [x, y, z]);
const x5 = cellX(5) + 1.5, C = (r) => [x5, ROW[r] + 2.4, SZ + 0.6];
const legs = [[70, 44, SZ + 0.8], [74, 44, SZ + 7], [80, 44, SZ + 8], [87, LEGY, ET + 0.8], [97, LEGY, ET + 0.6], [97.4, LEGY, Z + 1]];
J.write({
  file: "pin", fig: "Fig 4",
  title: "La broche et la LED",
  label: "Le coin de la puce qui commande la broche PB5, ouvert et très agrandi, posé sur la carte. Sur le silicium : trois registres de huit cases, DDRB, PORTB et PINB, puis deux gros transistors à doigts, l’un sous une barre à 5 V, l’autre contre une barre à 0 V, et entre eux un plot. Un fil fin va du plot à la patte 19, qui descend sur la carte. Une piste rejoint le trou 13 et la petite puce amplificatrice, puis la résistance de 1 kΩ, la LED L et la masse.",
  caption: "Rien n’est à l’échelle ici : le silicium est agrandi des centaines de fois par rapport à la carte. Le chemin est celui du schéma officiel Rev3e. Le transistor du bas reste ouvert tant que la LED est allumée.",
  body: [pcb(), trace("led-buffer", TR1), trace("headers", TR13), trace("led-l led-buffer", TR2), trace("led-l", TR3), trace("led-l", TR4), card("led-buffer", L(top(LOOP, Z), { tone: "mid", className: "uno-trace" })), ordered()],
  paths: {
    u15: [[x5, 14.4, SZ], C(0), C(1), [x5, 40, SZ], [x5, 48, SZ], [38, 54, SZ + 0.6]],
    u16: [[44, 54, SZ + 0.6], [47, 51, SZ], [55.6, 51, SZ], [55.6, 30, SZ], [60, 30, SZ + 1.3], [68, 19, SZ + 1], [68, 30, SZ + 1.3], [68, 44, SZ + 0.8], ...legs.slice(1), ...w([[112, LEGY], ...TR13.slice(1)]), [...[H13[0], H13[1] - 2], Z + 15]],
    u17: [...legs.slice(4), ...w(TR1), [131, 39.4, Z + 6], [142, 42, Z + 6], [144, 42, Z + 6], [148.6, 40, Z + 1], [156, 40, Z]],
    u18: [[144, 42, Z + 6], [148.6, 40, Z + 1], ...w(TR2), [157, 40, Z + 3.6], [167, 40, Z + 3.6], ...w(TR3), [184, 40, Z + 5], ...w(TR4), [200, 40, Z]],
  },
  readouts: { u15: "DDRB bit 5 = 1 · PORTB bit 5 = 1", u16: "PB5 : 0 V → presque 5 V", u17: "entrée < 1 µA · sortie ≈ 3 mA", u18: "(5 − 2) V ÷ 1 kΩ = 3 mA" },
  holds: { u18: 2 },
  anchors: { "port-b": [18, 16, SZ + 0.6], "output-driver": [64, 17, SZ + 1], headers: [H13[0], H13[1] - 2, Z + 15], "led-buffer": [131, 35, Z + 6], "led-l": [184, 40, Z + 5] },
  extraLive: `
const q = (s) => svg.querySelector(s);
const glow = q('[data-part="l"]'), high = q('[data-part="high"]');
const set = (r, on) => { q('[data-cell="' + r + '-5"]').toggleAttribute("data-lit", on); const x = q('[data-bit="' + r + '-5"]'); x.textContent = on ? "1" : "0"; x.toggleAttribute("data-on", on); };
let t = 0;
function phaseShow(index) { t = 0; set(0, index > 0); set(1, index > 0); set(2, index > 1); high.toggleAttribute("data-open", index > 1); glow.style.opacity = "0"; }
function phaseFrame({ index, d, total, dt, calm }) {
  t += dt;
  const s = calm || !total ? 1 : Math.min(1, d / total);
  if (index === 0) { set(0, s > 0.16); set(1, s > 0.46); }
  if (index === 1) { high.toggleAttribute("data-open", s > 0.2); set(2, s > 0.6); }
  if (index === 3) glow.style.opacity = s > 0.7 ? ".6" : "0";
}
`,
  extraCss: CSS.replace("</style>", `.hwf-figure .uno-gate{fill:var(--anatomy-shade-0);stroke:var(--anatomy-lo);stroke-width:.3px}
.hwf-figure [data-part="high"][data-open] .uno-gate{fill:var(--anatomy-lit);stroke:var(--anatomy-lit)}
.hwf-figure .uno-bit{fill:var(--anatomy-text)}
.hwf-figure .uno-glow{filter:blur(10px)}
.hwf-figure .hwf-card[data-on] .uno-bit[data-on],.hwf-figure .uno-bit[data-on]{fill:#0b0b0f;font-weight:700}
</style>`),
  en: {
    title: "The pin and the LED",
    readouts: { u15: "DDRB bit 5 = 1 · PORTB bit 5 = 1", u16: "PB5: 0 V → almost 5 V", u17: "input < 1 µA · output ≈ 3 mA", u18: "(5 − 2) V ÷ 1 kΩ = 3 mA" },
    label: "The corner of the chip that drives the pin PB5, opened and greatly enlarged, standing on the board. On the silicon: three registers of eight cells, DDRB, PORTB and PINB, then two large fingered transistors, one under a 5 V bar, the other against a 0 V bar, and a pad between them. A thin wire goes from the pad to leg 19, which comes down to the board. A track reaches hole 13 and the small amplifier chip, then the 1 kΩ resistor, the LED L and ground.",
    caption: "Nothing is to scale here: the silicon is enlarged hundreds of times compared with the board. The path is that of the official Rev3e schematic. The lower transistor stays open as long as the LED is lit.",
  },
});
