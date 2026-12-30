// Phase « Dans la puce » (n11–n15): the STM32F401 with its lid off. The blocks of the die are raised
// tiles joined by flat copper ribbons; their placing is schematic, what joins what is not.
import { journey } from "../journey.mjs";
import { tools, box, range, CSS } from "./parts/common.mjs";

const J = await journey({
  page: "nucleo", phase: "chip",
  fit: [[-5, -5, 0], [105, -5, 0], [-5, 105, 0], [105, 105, 0], [40, 20, 16]],
  azimuth: 47, elevation: 46, width: 760, height: 580, pad: 14,
});
const T = tools(J), { k, P, S, L, D, at, wrap, slab, top, outline, hole, cyl, put, putPlan, ordered, card, poly } = T;
const ZP = 7, Z = 3.4, floor = []; // top of the package, top of the die

// ---------- package, cavity, die, leads and bond wires ----------
{
  const body = box(0, 0, 100, 100, 2), cav = box(8, 8, 84, 84, 1), die = box(13, 13, 74, 74, 0.4), l = [], w = [];
  for (let i = 0; i < 16; i++) {
    const c = 9 + i * 5.47;
    l.push(slab(box(c - 0.9, 99.9, 1.8, 5, 0), 2.6, 0.8, "hi", { crease: "none" }));
    w.push(slab(box(99.9, c - 0.9, 5, 1.8, 0), 2.6, 0.8, "hi", { crease: "none" }));
  }
  floor.push(`<path class="iso-halo" d="${k.haloOf(body, 0, 4, P)}"/>`);
  floor.push(card("stm32-package", wrap("nu-dark", slab(body, 0, ZP, "hi", { steps: 5, crease: "lo", bevel: 0.8 })) + hole(outline(cav, ZP, 3)) + L(outline(cav, ZP, 3), { tone: "hi" }) + wrap("nu-metal", [...l, ...w].join("")) + L(k.ring(4.2, 95.8, 1.5, ZP, P, 24), { tone: "mid" })
    + wrap("nu-face", slab(die, 1.4, 2, "hi", { crease: "lo" })) + L(outline(box(14.6, 14.6, 70.8, 70.8, 0), Z), { tone: "faint" })));
  const b = [];
  for (let i = 0; i < 16; i++) {
    const c = 11 + i * 5.2, d = 16.4 + i * 4.5;
    for (const f of [(a, q, z) => [a, q, z], (a, q, z) => [q, a, z]]) b.push(poly([f(c, 7, ZP), f(c * 0.8 + d * 0.2, 8.6, ZP + 1.6), f(d, 13.8, Z)]), poly([f(c, 93, ZP), f(c * 0.8 + d * 0.2, 91.4, ZP + 1.6), f(d, 86.2, Z)]));
    b.push(outline(box(d - 0.7, 84.8, 1.4, 1.4, 0), Z), outline(box(84.8, d - 0.7, 1.4, 1.4, 0), Z), outline(box(d - 0.7, 13.6, 1.4, 1.4, 0), Z), outline(box(13.6, d - 0.7, 1.4, 1.4, 0), Z));
  }
  const feet = range(16, (i) => 11 + i * 5.2).flatMap((c) => [[c, 7], [c, 93], [7, c], [93, c]]);
  floor.push(card("stm32-package", L(b.join(""), { tone: "mid" }) + D(feet.map(([x, y]) => at([x, y, ZP])), { size: 1, tone: "mid" })));
}

// ---------- the ribbons that join the blocks ----------
const ribbon = (ids, pts, n = 4, gap = 0.55, tone = "lo") => {
  const along = (i) => pts.map(([x, y], j) => {
    const a = pts[Math.max(0, j - 1)], b = pts[Math.min(pts.length - 1, j + 1)], o = (i - (n - 1) / 2) * gap;
    const s = (d) => Math.sign(d), n1 = [-s(y - a[1]), s(x - a[0])], n2 = [-s(b[1] - y), s(b[0] - x)];
    return [x + o * (n1[0] || n2[0]), y + o * (n1[1] || n2[1])];
  });
  floor.push(card(ids, L(range(n, (i) => top(along(i), Z)).join(""), { tone })));
};
const BUS = { flash: [[42, 47], [48, 47]], core: [[56, 38], [56, 44]], sys: [[64, 38], [64, 44]], sram: [[42, 68], [45, 68], [45, 55], [48, 55]], ahb: [[70, 50], [75, 50], [75, 60]], ahbRcc: [[75, 50], [75, 42]], apb: [[59, 58], [59, 66]] };
ribbon("bus-matrix flash", BUS.flash, 6);
ribbon("bus-matrix cortex-m4", BUS.core, 5);
ribbon("bus-matrix cortex-m4", BUS.sys, 5);
ribbon("bus-matrix sram", BUS.sram, 5);
ribbon("bus-matrix", BUS.ahb, 5);
ribbon("bus-matrix rcc", BUS.ahbRcc, 4);
ribbon("bus-matrix timers", BUS.apb, 5);
const CLK = { osc: [[77, 22.4], [77, 25]], core: [[71, 32], [68.2, 32]], port: [[82.6, 40], [82.6, 58]], flash: [[71, 28.6], [69.4, 28.6], [69.4, 16], [44.6, 16], [44.6, 24], [42, 24]] };
floor.push(card("rcc hsi", L(top(CLK.osc, Z), { tone: "mid" })), card("rcc", L(top(CLK.core, Z) + top(CLK.flash, Z), { tone: "mid" })), card("rcc gpio-port", L(top(CLK.port, Z), { tone: "mid" })));

// ---------- flash: eight sectors in proportion, the first two words standing out ----------
const tile = (p, h, ids, inner = "", cls = "nu-face", tone = "hi") => putPlan(p, Z, Z + h, card(ids, wrap(cls, slab(p, Z, h, tone, { crease: "lo" })) + inner));
const F = box(17, 21, 25, 36, 0), HF = 4, FZ = Z + HF;
{
  const s = []; let y = F.y;
  for (const kb of [16, 16, 16, 16, 64, 128, 128, 128]) { const d = (kb / 512) * F.d; s.push(top([[F.x, y + d], [F.x + F.w, y + d]], FZ)); if (kb > 16) range(Math.round(d / 1.2) - 1, (i) => s.push(top([[F.x + 1.4, y + (i + 1) * 1.2], [F.x + F.w - 1.4, y + (i + 1) * 1.2]], FZ))); y += d; }
  const sec = L(s.map((d) => d).join(""), { tone: "lo", free: true }), edge = []; y = F.y;
  for (const kb of [16, 16, 16, 16, 64, 128, 128]) { y += (kb / 512) * F.d; edge.push(top([[F.x, y], [F.x + F.w, y]], FZ)); }
  tile(F, HF, "flash", sec + L(edge.join(""), { tone: "mid" }));
  // the vector table: the first cells of sector 0, enlarged so that they can be seen
  for (let i = 0; i < 8; i++) { const p = box(F.x + 0.6 + i * 3, F.y + 0.3, 2.6, 2.6, 0.2), h = i < 2 ? 2.4 : 0.7; putPlan(p, FZ + 0.02, FZ + h, card(i < 2 ? "vector-table" : "flash", wrap(i < 2 ? "nu-metal" : "nu-dark", slab(p, FZ + 0.02, h, i < 2 ? "hi" : "mid", { crease: "lo" })))); }
}
// ---------- SRAM: a field of cells, the top of the stack at its end ----------
const R = box(17, 62, 25, 21, 0), HR = 3.2, RZ = Z + HR;
{
  const c = [];
  for (let r = 0; r < 7; r++) for (let i = 0; i < 10; i++) c.push(outline(box(R.x + 0.8 + i * 2.38, R.y + 0.8 + r * 2.8, 1.9, 2.2, 0), RZ));
  tile(R, HR, "sram", L(c.join(""), { tone: "lo", free: true }));
  const p = box(R.x + R.w - 3.1, R.y + 17.4, 2.4, 2.6, 0.2);
  putPlan(p, RZ + 0.02, RZ + 2.4, card("sram", wrap("nu-metal", slab(p, RZ + 0.02, 2.4, "hi"))));
}
// ---------- the core: its registers in a row, the last ones are SP, LR and PC ----------
const M = box(48, 20, 20, 18, 0.3), HM = 6.4, MZ = Z + HM;
{
  const g = [outline(box(49.4, 21.4, 17.2, 5.6, 0), MZ), outline(box(49.4, 28.4, 5, 3.2, 0), MZ), outline(box(55.4, 28.4, 5, 3.2, 0), MZ), outline(box(61.4, 28.4, 5.2, 3.2, 0), MZ)];
  range(4, (i) => g.push(top([[50.4, 22.6 + i * 1.1], [59 + (i % 2) * 6, 22.6 + i * 1.1]], MZ)));
  tile(M, HM, "cortex-m4", L(g.join(""), { tone: "lo", free: true }), "nu-dark");
  range(16, (i) => { const p = box(49.2 + i * 1.12, 33.2, 0.85, 3.6, 0), h = i === 13 || i === 15 ? 2.2 : 0.9; putPlan(p, MZ + 0.02, MZ + h, card("cortex-m4", wrap(i === 13 || i === 15 ? "nu-metal" : "nu-face", slab(p, MZ + 0.02, h, "hi", { crease: "none" })))); });
}
// ---------- the bus matrix: a grid with a crossing at each allowed pair ----------
const X = box(48, 44, 22, 14, 0.3), XZ = Z + 2;
{
  const g = [];
  range(6, (i) => g.push(top([[50 + i * 3.6, 45.2], [50 + i * 3.6, 56.8]], XZ)));
  range(5, (i) => g.push(top([[49.2, 46.4 + i * 2.3], [68.8, 46.4 + i * 2.3]], XZ)));
  tile(X, 2, "bus-matrix", L(g.join(""), { tone: "mid", free: true }));
  for (const [i, j] of [[0, 0], [1, 0], [1, 1], [2, 1], [0, 2], [1, 2], [2, 2], [3, 2], [4, 2], [2, 3], [3, 3], [4, 3], [5, 3], [2, 4], [4, 4]]) { const x = 50 + i * 3.6, y = 46.4 + j * 2.3; putPlan(box(x - 0.7, y - 0.7, 1.4, 1.4), XZ + 0.02, XZ + 1, card("bus-matrix", wrap("nu-metal", slab(box(x - 0.7, y - 0.7, 1.4, 1.4, 0), XZ + 0.02, 1, "hi", { crease: "none" })))); }
}
// ---------- the internal oscillator, and RCC with one valve per peripheral ----------
const H = box(71, 15.4, 12, 7, 0.3), C = box(71, 25, 12, 17, 0.3), CZ = Z + 4;
{
  const wave = range(25, (i) => [72 + i * 0.4, 18.9 + (Math.floor(i / 2) % 2 ? 1.6 : -1.6), Z + 3]);
  tile(H, 3, "hsi", `<g data-part="wave">${L(poly(wave), { tone: "hi", free: true })}</g>`);
  tile(C, 4, "rcc", L(outline(box(72, 26, 10, 5.6, 0), CZ) + range(4, (i) => top([[73, 27.2 + i * 1.1], [81, 27.2 + i * 1.1]], CZ)).join(""), { tone: "lo", free: true }));
  range(6, (i) => {
    const x = 73.6 + (i % 3) * 3.4, y = 34.4 + Math.floor(i / 3) * 4, on = i === 5;
    putPlan(box(x - 1.3, y - 1.3, 2.6, 2.6), CZ + 0.02, CZ + 1.6, card("rcc", `<g${on ? ' data-part="valve"' : ""}>${wrap(on ? "nu-metal" : "nu-dark", cyl(x, y, 1.3, CZ + 0.02, 1.4, "hi", 24))}</g>` + `<g${on ? ' data-part="mark"' : ""}>${L(top([[x - 0.9, y], [x + 0.9, y]], CZ + 1.42), { tone: "hi", free: true })}</g>` + (on ? `<g data-part="markon" style="opacity:0">${L(top([[x, y - 0.9], [x, y + 0.9]], CZ + 1.42), { tone: "hi", free: true })}</g>` : "")));
  });
}
// ---------- port A, its registers as a stack of rows, then the other ports ----------
const A = box(72, 60, 12, 11, 0.3), AZ = Z + 3.4;
{
  tile(A, 3.4, "gpio-port", L(range(6, (r) => outline(box(73, 61 + r * 1.6, 10, 1.1, 0), AZ) + range(7, (i) => top([[74.25 + i * 1.25, 61 + r * 1.6], [74.25 + i * 1.25, 62.1 + r * 1.6]], AZ)).join("")).join(""), { tone: "mid", free: true }));
  range(4, (i) => tile(box(72 + (i % 2) * 6.3, 73 + Math.floor(i / 2) * 5, 5.7, 4.2, 0.2), 2.4, "gpio-port", L(range(3, (r) => top([[73 + (i % 2) * 6.3, 74 + Math.floor(i / 2) * 5 + r], [76.6 + (i % 2) * 6.3, 74 + Math.floor(i / 2) * 5 + r]], Z + 2.4)).join(""), { tone: "lo", free: true }), "nu-dark"));
}
// ---------- the other peripherals, asleep during this story ----------
{
  const face = (p, h) => L(outline(k.insetPlan(p, 0.8), Z + h) + range(Math.floor(p.w / 1.6) - 1, (i) => top([[p.x + 1.6 + i * 1.6, p.y + 1.6], [p.x + 1.6 + i * 1.6, p.y + p.d - 1.6]], Z + h)).join(""), { tone: "lo", free: true });
  for (const [x, y, w, d, id] of [[47, 66, 7, 7, "timers"], [55, 66, 7, 7, "timers"], [63, 66, 7, 7, "usart2"], [47, 75.4, 7, 7.6, "adc1"], [55, 75.4, 7, 7.6, "exti"], [63, 75.4, 7, 7.6, ""]]) { const p = box(x, y, w, d, 0.2); putPlan(p, Z, Z + 2.4, (id ? card(id, wrap("nu-dark", slab(p, Z, 2.4, "hi", { crease: "lo" })) + face(p, 2.4)) : wrap("nu-dark", slab(p, Z, 2.4, "hi", { crease: "lo" })) + face(p, 2.4))); }
}

const z = (pts) => pts.map(([x, y]) => [x, y, Z]), rev = (a) => [...a].reverse();
const PATHS = {
  // two words: from the table through the matrix to SP, then to PC
  n11: [[F.x + 2, 22.6, FZ + 2.4], [30, 30, FZ], [40, 47, FZ], ...z(BUS.flash), [50, 46.4, XZ + 1], [56, 46, XZ + 1], ...z(rev(BUS.core)), [64.2, 35, MZ + 2.2], [64.2, 35, MZ + 2.2, "hide"], [F.x + 5, 22.6, FZ + 2.4, "hide"], [32, 30, FZ], [40, 47, FZ], ...z(BUS.flash), [50, 46.4, XZ + 1], [56, 46, XZ + 1], ...z(rev(BUS.core)), [66.4, 35, MZ + 2.2]],
  n12: [[72, 18.9, Z + 3], [77, 20, Z + 3], ...z(CLK.osc), [77, 28, CZ], [72.4, 32, CZ], ...z(CLK.core), [67, 32, MZ], [58, 32, MZ]],
  n13: [[64.6, 35, MZ + 1], ...z(BUS.core), [53.6, 46.4, XZ + 1], [50, 46.4, XZ + 1], ...z(rev(BUS.flash)), [38, 47, FZ], [38, 36, FZ], [24, 24, FZ + 0.7], [38, 36, FZ], [40, 47, FZ], ...z(BUS.flash), [50, 46.4, XZ + 1], [56, 46, XZ + 1], ...z(rev(BUS.core)), [56, 30, MZ]],
  n14: [[64, 34, MZ], ...z(BUS.sys), [64.4, 53.3, XZ + 1], [68, 53.3, XZ + 1], [70, 50, Z], [75, 50, Z], ...z(BUS.ahbRcc), [80.4, 38.4, CZ + 1.4], ...z(CLK.port), [80, 62, AZ]],
  n15: [[64, 34, MZ], ...z(BUS.sys), [64.4, 53.3, XZ + 1], [68, 53.3, XZ + 1], ...z(BUS.ahb), [76, 62, AZ], [82, 65, AZ]],
};
J.write({
  file: "chip", fig: "Fig 3", title: "Le STM32F401, couvercle ôté",
  label: "La puce ouverte, avec ses pattes et ses fils de liaison. Sur le silicium, des blocs en relief. À gauche, la flash et ses huit secteurs, avec deux cases surélevées au tout début, puis la SRAM quadrillée. Au centre, le cœur et sa rangée de seize registres, au-dessus d’une grille de croisements : la matrice de bus. À droite, l’oscillateur, le bloc RCC et ses petits robinets, puis le port A et les autres ports. Chaque étape allume les blocs concernés et fait courir une donnée ou l’horloge entre eux.",
  caption: "Blocs et liaisons d’après RM0368 ; leur place sur le silicium est schématique. Les secteurs de la flash sont en proportion de leur taille, sauf les huit premières cases, agrandies.",
  body: [...floor, ordered()],
  paths: PATHS,
  readouts: { n11: "SP ← 0x20018000 · PC ← départ", n12: "16 MHz · 62,5 ns par cycle", n13: "128 bits par lecture", n14: "un bit de RCC_AHB1ENR", n15: "0x4002… → AHB1 → port A" },
  holds: { n11: 1.2 },
  anchors: {
    "vector-table": [F.x + 3.4, 22.6, FZ + 2.4], "cortex-m4": [55, 24, MZ], sram: [30, 72, RZ], hsi: [77, 18.9, Z + 3], rcc: [77, 29, CZ], flash: [29, 46, FZ], "bus-matrix": [58, 51, XZ], "gpio-port": [78, 66, AZ],
  },
  extraLive: `
const wave = svg.querySelector('[data-part="wave"]'), mark = svg.querySelector('[data-part="mark"]'), on = svg.querySelector('[data-part="markon"]');
let t = 0, was = -1;
function phaseShow() { t = 0; }
function phaseFrame({ index, dt, calm }) {
  if (index !== was) { was = index; t = 0; }
  t += dt;
  wave.style.opacity = calm ? "1" : (0.65 + 0.35 * Math.sin(t * 9)).toFixed(2);
  // the valve of port A turns a quarter when its bit is set, and stays open afterwards
  const open = index === 4 || (index === 3 && (calm || t > 1.2));
  mark.style.opacity = open ? "0" : "1";
  on.style.opacity = open ? "1" : "0";
}
`,
  extraCss: CSS,
  en: {
    title: "The STM32F401, lid off",
    readouts: { n11: "SP ← 0x20018000 · PC ← start", n12: "16 MHz · 62.5 ns per cycle", n13: "128 bits per read", n14: "one bit of RCC_AHB1ENR", n15: "0x4002… → AHB1 → port A" },
    label: "The open chip, with its leads and bond wires. On the silicon, raised blocks. On the left, the flash and its eight sectors, with two raised cells at the very start, then the SRAM with its grid. In the middle, the core and its row of sixteen registers, above a grid of crossings: the bus matrix. On the right, the oscillator, the RCC block and its small taps, then port A and the other ports. Each step lights the blocks concerned and runs data or the clock between them.",
    caption: "Blocks and links from RM0368; their place on the silicon is schematic. The flash sectors are in proportion to their size, except the first eight cells, which are enlarged.",
  },
});
