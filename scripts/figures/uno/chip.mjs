// Phase « Dans la puce » (u11–u14) of the Arduino Uno R3 journey.
// The object: the ATmega328P with its lid ground away, seen close. On the die, block by block: the
// clock and the three timers, the AVR core with its 32 registers, the flash with its 256 pages, port B
// with its three registers of eight bits, the serial block, the ADC, the SRAM and the EEPROM, all
// hanging on the eight wires of the data bus. Block sizes and places are chosen for reading.
import { journey, LANG } from "../journey.mjs";
import { tools, CSS } from "./parts/tools.mjs";

const J = await journey({ page: "uno", phase: "chip", fit: [[0, 0, 4], [190, 0, 14], [190, 106, 0], [0, 110, -4]], azimuth: 58, elevation: 56, width: 760, height: 540, pad: 14 });
const { k, P, at, S, L, D, card } = J;
const T = tools(J);
const { range, wrap, box, slab, top, outline, ringAt, fill, hole, label, opened, bond, tile } = T;
const fr = LANG !== "en", t = (e, f) => (fr ? f : e);

const DIP = box(0, 0, 190, 106, 1);
const o = opened(DIP, 0, { base: 8, wall: 4, rim: 14, drop: 5 });
const DIE = box(24, 22, 142, 62, 0.4), dz = o.zf, Z = dz + 2; // top of the silicon
const H = 0.7, B = Z + H; // blocks stand a little proud of it

const CLK = box(29, 26, 24, 9, 0.2), TIM = box(29, 37, 24, 12.6, 0.2);
const CORE = box(58, 26, 42, 23.6, 0.2);
const FLASH = { x: 106, y: 26.4, w: 54, d: 22.4 }, CW = FLASH.w / 32, CD = FLASH.d / 8;
const BUSY = 53.4, BUSP = 0.75; // eight wires along x
const PORT = box(29, 62, 27, 18, 0.2), UART = box(60, 62, 16, 18, 0.2), ADC = box(79, 62, 16, 18, 0.2);
const SRAM = { x: 99, y: 62.4, w: 32, d: 17 }, EE = { x: 135, y: 62.4, w: 24, d: 17 };
const FUSE = { x: 62, y: 45.4 };
const REG = { x: 60, y: 28.4 };
const page = (i) => [FLASH.x + (i % 32) * CW, FLASH.y + Math.floor(i / 32) * CD];
const cell = (row, bit) => [PORT.x + 9.4 + (7 - bit) * 2.05, PORT.y + 2.2 + row * 5.2]; // rows: DDRB, PORTB, PINB

const name = (p, text, size = 2.6, dy = 0) => label(p.x + p.w / 2, p.y + p.d / 2 + size * 0.36 + dy, B, text, { size, anchor: "middle", tone: "hi" });
const block = (p, inner = "") => wrap("uno-block", slab(p, Z, H, "mid", { crease: "lo" })) + inner;
// rows of standard cells, as they look on a real die
const cells = (p, n, seed = 1) => L(range(n, (r) => { const y = p.y + 0.8 + (r * (p.d - 1.6)) / (n - 1), out = []; let x = p.x + 0.8, i = seed * 7 + r * 13; while (x < p.x + p.w - 2) { const w = 1 + ((i * 37) % 9) * 0.55; if ((i * 11) % 4) out.push(top([[x, y], [Math.min(p.x + p.w - 0.8, x + w), y]], B)); x += w + 0.7; i++; } return out.join(""); }).join(""), { tone: "lo" });

function clock() {
  return card("clock", block(CLK) + label(CLK.x + 1.6, CLK.y + 5.6, B, t("clock", "horloge"), { size: 2.5, tone: "hi" }) + `<g data-part="ticks">${range(4, (i) => tile(CLK.x + 14 + i * 2.2, CLK.y + 3, 1.6, 3, B, "uno-tile", ` data-tick="${i}"`)).join("")}</g>`);
}
function timers() {
  const rows = [["T0", 8], ["T1", 16], ["T2", 8]].map(([n, b], r) => label(TIM.x + 1.4, TIM.y + 3.6 + r * 3.9, B, n, { size: 2.1 }) + range(b, (i) => tile(TIM.x + 5.4 + (16 - b + i) * 1.12, TIM.y + 1.7 + r * 3.9, 0.92, 2.3, B, "uno-tile")).join(""));
  return card("timers", block(TIM, rows.join("")));
}
function core() {
  const s = [block(CORE)];
  s.push(range(32, (i) => tile(REG.x + (i % 8) * 2.1, REG.y + 3 + Math.floor(i / 8) * 2.6, 1.8, 2.2, B, "uno-tile", ` data-reg="${i}"`)).join(""), label(REG.x, REG.y + 1.4, B, "r0 – r31", { size: 1.9 }));
  // the calculating unit, program counter and state register
  const x = 80, y = 28.6;
  s.push(`<path class="uno-tile" d="${top([[x, y], [x + 6, y], [x + 7.4, y + 2.4], [x + 8.8, y], [x + 14.8, y], [x + 11.4, y + 7], [x + 3.4, y + 7]], B, true)}"/>`, label(x + 7.4, y + 5.8, B, "ALU", { size: 2, anchor: "middle", tone: "hi" }));
  s.push(range(14, (i) => tile(78.6 + i * 1.42, 38, 1.2, 2, B, "uno-tile")).join(""), label(78.6, 43, B, "PC", { size: 1.9 }), range(8, (i) => tile(89.9 + i * 1.15, 41.4, 0.95, 2, B, "uno-tile")).join(""), label(89.6, 46.4, B, "SREG", { size: 1.9 }));
  s.push(label(70, 47.4, B, t("AVR core", "cœur AVR"), { size: 2.5, tone: "hi", anchor: "start" }));
  return card("avr-core", s.join(""));
}
const fuses = () => card("fuses", range(4, (i) => tile(FUSE.x - 1.6 + i * 1.7, FUSE.y - 1, 1.4, 2, B, "uno-tile")).join(""));
function flash() {
  const f = [], b = [], v = [];
  for (let i = 1; i < 256; i++) { const [x, y] = page(i); (i > 251 ? b : f).push(tile(x + 0.12, y + 0.16, CW - 0.24, CD - 0.32, Z, "uno-tile")); }
  // page 0: the 26 places of the vector table take 104 of its 128 bytes
  const [x, y] = page(0);
  v.push(tile(x + 0.12, y + 0.16, CW - 0.24, CD - 0.32, Z, "uno-tile", ' data-part="v0"'));
  return card("flash", wrap("uno-block", slab(box(FLASH.x - 0.6, FLASH.y - 0.6, FLASH.w + 1.2, FLASH.d + 1.2), Z - 0.3, 0.3, "mid")) + f.join("")) + card("bootloader", b.join("")) + card("vectors", v.join("") + `<path class="iso-line iso-edge uno-mark" d="${outline(box(x - 0.3, y - 0.3, CW + 0.6, CD + 0.6, 0), Z)}"/>`);
}
// the eight wires of the bus, and a branch of eight towards each block
const spine = range(8, (i) => top([[30, BUSY + i * BUSP], [159, BUSY + i * BUSP]], Z));
const branch = (x, y0, y1) => range(8, (i) => top([[x + i * 0.62, y0], [x + i * 0.62, y1]], Z)).join("");
function bus() {
  const s = [L(spine.join(""), { tone: "mid", className: "uno-trace" })];
  const up = [[38, TIM.y + TIM.d], [86, CORE.y + CORE.d], [130, FLASH.y + FLASH.d + 0.8]], down = [40, 66, 85, 113, 145];
  s.push(L(up.map(([x, y]) => branch(x, y, BUSY + 5.2)).join("") + down.map((x) => branch(x, BUSY, 62)).join(""), { tone: "lo" }));
  s.push(D([...up.map(([x]) => x), ...down].flatMap((x) => range(8, (i) => at([x + i * 0.62, BUSY + i * BUSP, Z]))), { size: 0.7, tone: "hi" }));
  return card("data-bus", s.join(""));
}
function port() {
  const s = [block(PORT)];
  ["DDRB", "PORTB", "PINB"].forEach((n, r) => { const [, y] = cell(r, 0); s.push(label(PORT.x + 1, y + 2.4, B, n, { size: 2, tone: "hi" })); for (let b = 7; b >= 0; b--) { const [x] = cell(r, b); s.push(tile(x, y, 1.75, 3.2, B, "uno-tile", ` data-cell="${r}-${b}"`)); } });
  s.push(label(cell(0, 5)[0] + 0.9, PORT.y + 17.4, B, "5", { size: 1.7, anchor: "middle" }));
  return card("port-b", s.join(""));
}
const small = (id, p, text, seed) => card(id, block(p, cells({ ...p, d: 9 }, 5, seed)) + label(p.x + p.w / 2, p.y + 14.6, B, text, { size: 2.8, anchor: "middle", tone: "hi" }));
function memory(id, m, cols, rows, text, mark = false) {
  const w = m.w / cols, d = (m.d - 5) / rows, s = [wrap("uno-block", slab(box(m.x - 0.6, m.y - 0.6, m.w + 1.2, m.d + 1.2), Z - 0.3, 0.3, "mid"))];
  for (let i = 0; i < cols * rows; i++) s.push(tile(m.x + (i % cols) * w + 0.08, m.y + Math.floor(i / cols) * d + 0.1, w - 0.16, d - 0.2, Z, "uno-tile", mark && i === cols * rows - 1 ? ' data-stack=""' : ""));
  s.push(label(m.x + m.w / 2, m.y + m.d - 1, Z, text, { size: 2.6, anchor: "middle", tone: "hi" }));
  return card(id, s.join(""));
}
function die() {
  const s = [], pads = range(28, (i) => { const n = i + 1, [x, y] = o.inner(n), px = 27 + ((o.xOf(n) - 6) / 178) * 136; return [n, [px, n <= 14 ? DIE.y + 1.3 : DIE.y + DIE.d - 1.3, Z], [x, y, dz + 0.2]]; });
  s.push(fill("uno-lead", pads.map(([, , [x, y]]) => outline(box(x - 2.4, y - 1.6, 4.8, 3.2, 0), dz + 0.1)).join("")));
  s.push(wrap("uno-die", slab(DIE, dz, 2, "hi", { crease: "mid" })));
  s.push(fill("uno-metalfill", pads.map(([, [x, y]]) => outline(box(x - 0.9, y - 0.7, 1.8, 1.4, 0), Z)).join("")));
  s.push(clock(), timers(), core(), fuses(), flash(), bus(), port(), small("usart", UART, "USART", 2), small("adc", ADC, "ADC", 5), memory("sram", SRAM, 64, 8, "SRAM", true), memory("eeprom", EE, 32, 8, "EEPROM"));
  // from bit 5 of port B to its leg, and from the clock to legs 9 and 10
  const [, p19] = pads[18];
  s.push(card("port-b", L(top([[cell(2, 5)[0] + 0.9, PORT.y + PORT.d], [p19[0], PORT.y + PORT.d + 1.6], [p19[0], p19[1]]], Z), { tone: "mid", className: "uno-trace" })));
  s.push(L(pads.filter(([n]) => ![9, 10, 19].includes(n)).map(([, a, b]) => bond(a, b, 4)).join(""), { tone: "mid" }));
  s.push(card("clock resonator", [9, 10].map((n) => `<path class="uno-bond" d="${bond(pads[n - 1][1], pads[n - 1][2], 4)}"/>`).join("") + L([9, 10].map((n, i) => top([[pads[n - 1][1][0], 24], [pads[n - 1][1][0], 24.8 + i * 0.5], [CLK.x + 20 - i * 2, 24.8 + i * 0.5], [CLK.x + 20 - i * 2, CLK.y]], Z)).join(""), { tone: "mid", className: "uno-trace" })));
  s.push(card("port-b", `<path class="uno-bond" d="${bond(p19, pads[18][2], 4)}"/>`));
  return s.join("");
}
const halo = `<path class="iso-halo" d="${k.haloOf(DIP, -4, 4, P)}"/>`;
const print = label(95, DIP.d - 4.6, o.zt, "ATMEGA328P-PU", { size: 5, anchor: "middle", tone: "mid" });

const c = (p, z = B) => [p.x + p.w / 2, p.y + p.d / 2, z];
const V0 = [page(0)[0] + CW / 2, page(0)[1] + CD / 2, Z], onBus = (x) => [x, BUSY + 2.6, Z];
const TOPS = [SRAM.x + SRAM.w - 0.6, SRAM.y + 11.4, Z];
const bit = (r) => { const [x, y] = cell(r, 5); return [x + 0.9, y + 1.6, B]; };
J.write({
  file: "chip", fig: "Fig 3",
  title: "Dans la puce",
  label: "La puce ATmega328P au couvercle ôté, vue de près : 14 pattes de chaque côté, et au fond de la cavité le silicium relié à elles par des fils fins. Sur le silicium : l’horloge et les trois timers, le cœur AVR avec ses 32 registres, la flash et ses 256 pages, le port B avec ses trois registres de huit bits, la liaison série, l’ADC, la SRAM et l’EEPROM. Huit fils parallèles, le bus de données, les relient tous. Chaque étape allume les blocs qui travaillent.",
  caption: "Le silicium est agrandi dans son boîtier, et les blocs sont placés pour la lecture : ce n’est pas le plan réel de la puce. Les nombres sont vrais : 32 registres, 256 pages de flash, trois registres de huit bits par port. Une case de la SRAM vaut ici 4 octets.",
  body: [halo, card("atmega328p", o.back), die(), card("atmega328p", o.front), print],
  paths: {
    u11: [V0, [130, 45, Z], [132, BUSY - 2.4, Z], [104, BUSY - 2.4, Z], [90, 48, B], [86, 39, B], [87, 33, B]],
    u12: [[CLK.x + 15, CLK.y + 4.5, B], [CLK.x + 23, CLK.y + 4.5, B], [CORE.x, CLK.y + 4.5, B], [REG.x + 8, REG.y + 6, B], [84, 32, B], [94, 32, B]],
    u13: [[84, 39, B], [88, 49, B], onBus(88), onBus(115), [115, 62, Z], [TOPS[0] - 6, 68, Z], TOPS],
    u14: [[REG.x + 12, REG.y + 9, B], [88, 47, B], onBus(88), onBus(42), [42, 62, Z], bit(0), bit(1), [bit(1)[0], PORT.y + PORT.d, B], [47, 81.4, Z]],
  },
  readouts: { u11: "mot 0x0000 : jmp vers le démarrage", u12: "16 millions de cycles par seconde · 62,5 ns", u13: "0x08FF puis 0x08FE : l’adresse de retour", u14: "DDRB 0x04 (0x24) · PORTB 0x05 (0x25)" },
  holds: { u12: 1.4, u14: 1.4 },
  anchors: {
    vectors: V0, flash: [FLASH.x + 40, FLASH.y + 11, Z], bootloader: [page(253)[0] + CW, page(253)[1] + 1.5, Z], "avr-core": [66, 26.6, B], clock: c(CLK), timers: c(TIM), resonator: [70, 24, Z], sram: [SRAM.x + 6, SRAM.y + 1, Z], eeprom: [EE.x + 12, EE.y + 6, Z], "data-bus": onBus(126), "port-b": [PORT.x + 3, PORT.y + 1, B], usart: c(UART), adc: c(ADC), fuses: [FUSE.x + 2, FUSE.y, B], atmega328p: [95, DIP.d - 6, o.zt],
  },
  extraLive: `
const q = (s) => [...svg.querySelectorAll(s)];
const ticks = q("[data-tick]"), stack = q("[data-stack]"), v0 = svg.querySelector('[data-part="v0"]');
const cell = (r) => svg.querySelector('[data-cell="' + r + '-5"]');
const ddr = cell(0), port = cell(1), pin = cell(2);
const lit = (el, on) => el.toggleAttribute("data-lit", on);
let t = 0;
function phaseShow(index) {
  t = 0;
  ticks.forEach((e, i) => lit(e, false)); lit(v0, index === 0);
  // the last cell holds the two bytes of the return address, from the call onwards
  stack.forEach((e) => lit(e, index === 3)); [ddr, port, pin].forEach((e) => lit(e, false));
}
function phaseFrame({ index, d, total, dt, calm }) {
  t += dt;
  const s = calm || !total ? 1 : Math.min(1, d / total);
  if (index === 1) ticks.forEach((e, i) => lit(e, calm ? i === 0 : Math.floor(t * 5) % 4 === i));
  if (index === 2) lit(stack[0], s > 0.97);
  if (index === 3) { lit(ddr, s > 0.72); lit(port, s > 0.8); lit(pin, s > 0.86); }
}
`,
  extraCss: CSS,
  en: {
    title: "Inside the chip",
    readouts: { u11: "word 0x0000: jmp to the startup", u12: "16 million cycles per second · 62.5 ns", u13: "0x08FF then 0x08FE: the return address", u14: "DDRB 0x04 (0x24) · PORTB 0x05 (0x25)" },
    label: "The ATmega328P with its lid removed, seen close: 14 legs on each side, and at the bottom of the cavity the silicon joined to them by thin wires. On the silicon: the clock and the three timers, the AVR core with its 32 registers, the flash and its 256 pages, port B with its three registers of eight bits, the serial block, the ADC, the SRAM and the EEPROM. Eight parallel wires, the data bus, join them all. Each step lights the blocks at work.",
    caption: "The silicon is enlarged in its package, and the blocks are placed for reading: this is not the real plan of the chip. The counts are true: 32 registers, 256 flash pages, three registers of eight bits per port. One cell of the SRAM stands for 4 bytes here.",
  },
});
