// Phase « Le trajet du programme » (n06–n10): laptop, USB cable, the probe strip, the two CN2 jumpers,
// the target chip with its lid off, and sector 0 of the flash laid out in front, enlarged.
// The board is turned a quarter turn (USB edge at the left); parts are enlarged, distances shortened.
import { journey } from "../journey.mjs";
import { tools, box, range, CSS } from "./parts/common.mjs";

const J = await journey({
  page: "nucleo", phase: "program",
  fit: [[0, 0, 0], [0, 34, 0], [0, 0, 32], [152, 0, 0], [152, 54, 0], [110, 82, 0], [150, 82, 0]],
  azimuth: 60, elevation: 40, width: 760, height: 520, pad: 14,
});
const T = tools(J), { k, P, S, L, wrap, slab, top, outline, hole, cyl, tube, curve, put, putPlan, ordered, card, poly } = T;
const PB = 1.6, floor = [];

// ---------- the computer ----------
{
  const base = box(0, 0, 46, 33, 1.6), keys = [];
  for (let r = 0; r < 5; r++) for (let i = 0; i < 13; i++) keys.push(outline(box(3.6 + i * 3, 4.4 + r * 3, 2.4, 2.4, 0.3), 2.4));
  keys.push(outline(box(13, 19.4, 18, 2.4, 0.3), 2.4), outline(box(15, 23.4, 16, 8, 0.8), 2.4));
  putPlan(base, 0, 2.4, card("usb-connector", wrap("nu-face", slab(base, 0, 2.4, "hi", { steps: 5, crease: "lo" })) + L(keys.join(""), { tone: "mid" })));
  // the lid and its screen: rows of bars stand for the ELF file
  const face = (x0, x1, z0, z1) => poly([[x0, 0, z0], [x1, 0, z0], [x1, 0, z1], [x0, 0, z1]], true);
  const rows = [];
  range(8, (r) => range(8, (i) => { if (r < 6 || i < 5) rows.push(poly([[7 + i * 4.2, 0, 26.8 - r * 2.7], [9.9 + i * 4.2, 0, 26.8 - r * 2.7]])); }));
  put([0, 46, -1.6, 0, 2.4, 32], card("usb-connector", wrap("nu-dark", slab(box(0, -1.6, 46, 1.6, 0), 2.4, 29.6, "hi", { crease: "lo" })) + `<path class="nu-screen" d="${face(1.6, 44.4, 4.6, 30.4)}"/>` + L(face(1.6, 44.4, 4.6, 30.4), { tone: "lo" }) + L(rows.join(""), { tone: "mid", free: true }) + L(poly([[4, 0, 27.4], [4, 0, 8]]), { tone: "faint", free: true })));
}

// ---------- the two halves of the board ----------
const TR = {
  usb: [[77.6, 15], [80, 15], [81.4, 21.6]],
  ld1: [[84, 19], [84, 13], [77, 7]],
  clkA: [[92, 28.6], [95, 28.6], [95, 34], [91.6, 37], [91.6, 38.4]],
  clkB: [[97.4, 38.4], [101, 38.4], [103, 36.4], [107, 36.4], [109.4, 34], [109.4, 19], [112.4, 17]],
  ioA: [[90, 31.2], [90, 33], [87.6, 35.4], [87.6, 47.4], [90, 47.4]],
  ioB: [[97.4, 47.4], [103, 47.4], [111.4, 38], [111.4, 12.4], [113, 10.6], [117, 10.6], [117, 12.6]],
  rst: [[88, 19], [88, 14.4], [93, 9.4], [115.4, 9.4], [118.8, 6]],
  rstB: [[129.4, 6], [146, 6], [148.6, 8.6], [148.6, 27], [146.8, 28]],
};
const strip = (n, tone = "lo") => L(top(TR[n], PB), { tone });
{
  const half = (x0, x1) => box(x0, 0, x1 - x0, 54, 1.4), dots = [];
  floor.push(`<path class="iso-halo" d="${k.haloOf(box(70, 0, 82, 54, 1.4), 0, 1, P)}"/>`);
  const a = [wrap("nu-pcb", slab(half(70, 103), 0, PB, "hi", { steps: 4, crease: "lo" }))];
  for (const y of [4, 19, 34, 47]) a.push(wrap("nu-pcb", slab(box(102.9, y, 2.4, 3.6, 0), 0, PB, "lo", { crease: "none" })));
  for (let i = 0; i < 9; i++) dots.push(top([[92, 21 + i * 0.8], [95 + i * 0.35, 21 + i * 0.8], [97.6 + (i % 3), 18.4 + i * 1.2]], PB));
  for (let i = 0; i < 6; i++) dots.push(top([[74.6, 25 + i * 3], [78, 25 + i * 3], [81.6, 22.4 + i]], PB));
  a.push(L(dots.join(""), { tone: "faint" }), L(outline(box(88.6, 35.6, 11.2, 14.8, 0), PB), { tone: "faint" }));
  for (const [x, y] of [[73, 50.6], [76, 50.6], [97, 3], [100, 3]]) a.push(hole(k.ring(x, y, 0.7, PB, P, 14)), L(k.ring(x, y, 0.7, PB, P, 14), { tone: "lo" }));
  floor.push(card("st-link", a.join("")));
  const b = [wrap("nu-pcb", slab(half(105.2, 152), 0, PB, "hi", { steps: 4, crease: "lo" }))], f = [];
  for (let i = 0; i < 14; i++) { f.push(top([[145.6, 16 + i * 2], [148 + (i % 3), 16 + i * 2]], PB)); if (i > 2) f.push(top([[115.6 + i * 2.1, 46.6], [115.6 + i * 2.1, 49 + (i % 4)]], PB)); }
  b.push(L(f.join(""), { tone: "faint" }), hole(k.ring(108.6, 49.6, 1.7, PB, P, 24)), L(k.ring(108.6, 49.6, 1.7, PB, P, 24), { tone: "mid" }));
  floor.push(card("stm32-package", b.join("")));
  floor.push(card("usb-connector", strip("usb") + L(top(TR.usb.map(([x, y]) => [x, y + 1]), PB), { tone: "lo" })), card("status-leds", strip("ld1")), card("cn2-jumpers", ["clkA", "clkB", "ioA", "ioB"].map((n) => strip(n, "mid")).join("")), card("reset-button", strip("rst", "mid") + strip("rstB", "mid")));
}

// ---------- the cable and the socket ----------
const cable = curve([[46.4, 12, 1.6], [50, 12, 1.6], [54, 13.4, 1.3], [57.6, 15.6, 1.8], [60.4, 16, 3.4]], 8);
put([46, 48.6, 10, 14, 0.4, 2.4], card("usb-connector", wrap("nu-metal", slab(box(46, 10.4, 2.4, 3.2, 0.2), 0.8, 1.5, "hi"))));
put([48.7, 60.4, 10, 18.4, 0.2, 5], card("usb-connector", tube(cable.slice(5), 1.15, { cls: "nu-dark", cut: false })));
const plug = box(60.4, 11.8, 8, 8.6, 1.2);
putPlan(plug, 0.4, 5.8, card("usb-connector", wrap("nu-face", slab(plug, 0.4, 5.4, "hi", { steps: 5, crease: "lo", bevel: 0.4 })) + L(outline(k.insetPlan(plug, 1.6), 5.8, 5), { tone: "lo" })));
putPlan(box(68.5, 11.4, 9, 9.4, 0.3), PB, PB + 3.9, card("usb-connector", wrap("nu-metal", slab(box(68.5, 12, 9, 8.2, 0.3), PB, 3.9, "hi", { crease: "lo", bevel: 0.3 })) + L(outline(box(71, 13.6, 3.6, 1.5, 0.2), PB + 3.9) + outline(box(71, 17, 3.6, 1.5, 0.2), PB + 3.9), { tone: "mid" })));

// ---------- the parts of the strip ----------
const smd = (x, y, along, ids) => {
  const p = along === "x" ? box(x, y, 2, 1, 0) : box(x, y, 1, 2, 0);
  putPlan(p, PB, PB + 0.8, card(ids, wrap("nu-dark", slab(p, PB, 0.8, "mid", { crease: "none" }))));
};
const gull = (p, h, n) => {
  const w = [];
  for (let i = 0; i < n; i++) {
    const x = p.x + ((i + 0.5) * p.w) / n, y = p.y + ((i + 0.5) * p.d) / n;
    w.push(poly([[x, p.y + p.d, PB + h / 2], [x, p.y + p.d + 0.6, PB + h * 0.45], [x, p.y + p.d + 0.9, PB], [x, p.y + p.d + 1.7, PB]]), poly([[p.x + p.w, y, PB + h / 2], [p.x + p.w + 0.6, y, PB + h * 0.45], [p.x + p.w + 0.9, y, PB], [p.x + p.w + 1.7, y, PB]]), top([[x, p.y - 1.6], [x, p.y]], PB), top([[p.x - 1.6, y], [p.x, y]], PB));
  }
  return L(w.join(""), { tone: "hi" });
};
const U2 = box(81.8, 20.6, 9, 9, 0.3), Z2 = PB + 2;
put([80.2, 92.5, 19, 31.3, PB, Z2], card("st-link", gull(U2, 2, 12) + wrap("nu-dark", slab(U2, PB, 2, "hi", { crease: "lo", bevel: 0.3 })) + L(k.ring(83.2, 28.2, 0.6, Z2, P, 14), { tone: "mid" }) + L(range(3, (i) => top([[84.4, 23 + i * 1.7], [88.8 - i * 0.8, 23 + i * 1.7]], Z2)).join(""), { tone: "lo", free: true })));
const X1 = box(93, 11.6, 8, 3.6, 1.8);
putPlan(X1, PB, PB + 3.4, card("mco-hse", wrap("nu-metal", slab(X1, PB, 3.4, "hi", { steps: 8, crease: "mid", bevel: 0.3 }))));
{
  const p = box(74.4, 4, 3.4, 3, 0.2), [gx, gy] = T.at([76.1, 5.5, PB + 1]);
  putPlan(p, PB, PB + 1, card("status-leds", `<g data-part="ld1"><circle class="nu-glow" cx="${gx.toFixed(1)}" cy="${gy.toFixed(1)}" r="12"/></g>` + wrap("nu-led", slab(p, PB, 1, "hi", { crease: "none" }))));
}
for (const [x, y, o] of [[79, 9, "x"], [79, 11, "x"], [73, 24, "x"], [73, 27, "x"], [73, 30, "x"], [76.4, 33, "y"], [78.4, 33, "y"], [80.4, 34, "y"], [82.4, 34, "y"], [96.4, 20, "y"], [98.4, 21, "y"], [100.2, 25, "y"], [97.6, 29, "x"], [97.6, 31, "x"], [74, 40, "x"], [74, 42, "x"]]) smd(x, y, o, "st-link");
for (let i = 0; i < 6; i++) { // CN4, unused here
  const c = [73.4 + i * 2.54, 46.6], p = box(c[0] - 1.27, c[1] - 1.27, 2.54, 2.54, 0.2);
  putPlan(p, PB, PB + 7.6, card("st-link", wrap("nu-dark", slab(p, PB, 2.4, "mid")) + wrap("nu-gold", slab(box(c[0] - 0.35, c[1] - 0.35, 0.7, 0.7, 0), PB + 2.4, 5.2, "hi", { crease: "none" }))));
}
// the two jumpers of CN2, one lifted view of the metal strip inside through the holes on top
const JT = PB + 8.6;
for (const y of [38.4, 47.4]) {
  const p = box(90.4, y - 1.9, 8, 3.8, 0.4), c = [92.4, 96.4].map((x) => outline(box(x - 0.7, y - 0.7, 1.4, 1.4, 0.1), JT)).join("");
  putPlan(p, PB, JT, card("cn2-jumpers", wrap("nu-dark", slab(k.insetPlan(p, 0.1), PB, 2.4, "mid")) + wrap("nu-face", slab(p, PB + 2.4, 6.2, "hi", { crease: "mid", bevel: 0.3 })) + hole(c) + L(c, { tone: "mid" })));
}

// ---------- the black button and the wire it pulls down ----------
{
  const [x, y] = [124, 6], p = box(119.2, 1.4, 9.4, 9.2, 0.5);
  putPlan(p, PB, PB + 9.6, card("reset-button", wrap("nu-metal", slab(p, PB, 3.6, "hi", { crease: "lo" })) + L([[-3.6, -3.4], [3.6, -3.4], [-3.6, 3.4], [3.6, 3.4]].map(([a, b]) => k.ring(x + a, y + b, 0.5, PB + 3.6, P, 10)).join(""), { tone: "mid" }) + `<g data-part="b2">${wrap("nu-face", cyl(x, y, 3.5, PB + 3.6, 6, "hi", 40, 0.5))}</g>`));
  for (const a of [133, 136, 139]) smd(a, 2.6, "y", "reset-button");
}

// ---------- the target chip, lid off ----------
const U5 = box(114, 14, 31, 31, 0.6), DZ = PB + 1.4;
const SECT = [16, 16, 16, 16, 64, 128, 128, 128], FL = box(120, 31.6, 19, 7, 0);
{
  const cav = box(117.4, 17.4, 24.2, 24.2, 0.4), die = box(118.8, 18.8, 21.4, 21.4, 0.1), zt = PB + 3, g = [gull(U5, 3, 16)];
  g.push(wrap("nu-dark", slab(U5, PB, 3, "hi", { crease: "lo", bevel: 0.3 })), `<path class="nu-hole" d="${outline(cav, zt)}"/>`, L(outline(cav, zt), { tone: "hi" }));
  g.push(wrap("nu-face", slab(die, PB + 0.5, 0.9, "hi", { crease: "lo" })));
  const cells = [];
  for (const [x, y, w, d] of [[120, 20, 7, 6], [128, 20, 5, 3], [128, 24, 5, 5], [134, 20, 5, 9], [120, 27, 3.4, 3.4], [124.2, 27, 3, 3.4], [128, 30, 11, 0.8]]) cells.push(outline(box(x, y, w, d, 0), DZ));
  range(6, (i) => cells.push(top([[134, 21.4 + i * 1.4], [139, 21.4 + i * 1.4]], DZ)));
  range(5, (i) => cells.push(top([[121.2 + i * 1.2, 20], [121.2 + i * 1.2, 26]], DZ)));
  g.push(L(cells.join(""), { tone: "lo", free: true }));
  const wires = range(12, (i) => poly([[115.4, 19 + i * 2, zt], [117, 19 + i * 2, zt + 0.7], [119.3, 19.8 + i * 1.8, DZ]])).join("") + range(12, (i) => poly([[119 + i * 2, 43.6, zt], [119 + i * 2, 42.2, zt + 0.7], [119.6 + i * 1.8, 39.8, DZ]])).join("") + range(12, (i) => poly([[143.6, 19 + i * 2, zt], [142.2, 19 + i * 2, zt + 0.7], [139.8, 19.8 + i * 1.8, DZ]])).join("") + range(12, (i) => poly([[119 + i * 2, 15.4, zt], [119 + i * 2, 17, zt + 0.7], [119.6 + i * 1.8, 19.2, DZ]])).join("");
  g.push(L(wires, { tone: "mid" }));
  putPlan(box(112.4, 12.4, 34.4, 34.4), PB, zt, card("stm32-package", g.join("")));
  // the flash on the die, its eight sectors drawn in proportion to their sizes
  const s = []; let x = FL.x;
  for (const kb of SECT) { const w = (kb / 512) * FL.w; s.push(wrap("nu-metal", slab(box(x + 0.04, FL.y, w - 0.08, FL.d, 0), zt + 0.02, 0.5, "hi", { crease: "none" }))); x += w; }
  putPlan(FL, zt + 0.02, zt + 0.52, card("flash", s.join("")));
}

// ---------- sector 0, laid out in front ----------
const TY = box(112, 60, 38, 21, 0.8), CW = 2.1, CD = 2.1, cells = [];
{
  floor.push(`<path class="iso-halo" d="${k.haloOf(TY, 0, 1, P)}"/>`);
  const a = [[FL.x, FL.y + FL.d, PB + 3.5], [FL.x + FL.w / 32, FL.y + FL.d, PB + 3.5]], b = [[TY.x, TY.y, 2.4], [TY.x + TY.w, TY.y, 2.4]];
  put([112, 150, 54.1, 59.9, 0, 0.1], `<path class="nu-guide" d="${a.map((p, i) => poly([p, b[i]])).join("")}"/>`);
  const g = [wrap("nu-face", slab(TY, 0, 2.4, "hi", { steps: 3, crease: "lo" }))];
  for (let r = 0; r < 8; r++) for (let i = 0; i < 16; i++) { const p = box(TY.x + 1.6 + i * 2.2, TY.y + 1.7 + r * 2.25, CW - 0.2, CD - 0.2, 0.15); cells.push(p); g.push(`<path class="nu-cell" data-cell="${r * 16 + i}" d="${outline(p, 2.4)}"/>`); }
  g.push(L(cells.map((p) => outline(p, 2.4)).join(""), { tone: "mid" }));
  putPlan(TY, 0, 2.4, card("flash", g.join("")));
}

const z = (pts) => pts.map(([x, y]) => [x, y, PB]), ZT = PB + 3;
const PATHS = {
  n06: [[8, 0, 26], [38, 0, 26], [40, 0, 4], [41, 6, 2.4], [45, 12, 2.4], ...cable, [64, 16, 5.8], [73, 16, PB + 3.9], ...z(TR.usb), [86.3, 25, Z2]],
  n07: [[73, 16, PB + 3.9], ...z(TR.usb), [86.3, 25, Z2], ...z(TR.clkA)],
  n08: [...z(TR.clkA), [92.4, 38.4, JT], [96.4, 38.4, JT], ...z(TR.clkB), [115.4, 17.4, ZT], [115.4, 17.4, ZT, "hide"], [90, 31.2, PB, "hide"], ...z(TR.ioA), [92.4, 47.4, JT], [96.4, 47.4, JT], ...z(TR.ioB), [117.4, 15.4, ZT]],
  n09: [[115.4, 17.4, ZT], [119.3, 20, DZ], [127.6, 23, DZ], [127.6, 30, DZ], [120.3, 32, ZT + 0.5], [120.3, 38.6, ZT + 0.5], [113, 60.6, 2.4], ...range(3, (r) => [[TY.x + 2.6, TY.y + 2.7 + r * 2.25, 2.4], [TY.x + 35.6, TY.y + 2.7 + r * 2.25, 2.4]]).flat()],
  n10: [[86.3, 25, Z2], ...z(TR.rst), [120, 6, PB + 3.6], [128, 6, PB + 3.6], ...z(TR.rstB), [143.6, 28, ZT], [139.8, 27, DZ]],
};
J.write({
  file: "program", fig: "Fig 2", title: "Du fichier à la flash",
  label: "Un ordinateur portable ouvert, à gauche, montre un fichier fait de petits blocs. Un câble le relie à la prise USB d’une carte coupée en deux par des fentes. Sur la première moitié : la puce de la sonde, son quartz, un voyant et deux cavaliers côte à côte. Deux pistes passent d’une moitié à l’autre et rejoignent la puce visée, dont le couvercle est ôté. Dessus, la mémoire flash en huit secteurs de tailles inégales. Devant, le premier secteur est agrandi en une grille de cases qui se remplissent.",
  caption: "Le trajet réel, pièces agrandies et distances raccourcies ; la carte est tournée d’un quart de tour. Les huit secteurs de la flash sont dessinés en proportion de leur taille. La disposition des blocs sur la puce est schématique.",
  body: [...floor, ordered()],
  paths: PATHS,
  readouts: { n06: "fichier ELF → USB", n07: "USB → SWD", n08: "SWCLK → PA14 · SWDIO → PA13", n09: "0x08000000 · ≈ 0,3 s puis 16 µs par mot", n10: "NRST : 0 V → 3,3 V" },
  holds: { n09: 1.4 },
  anchors: { "usb-connector": [73, 16, PB + 3.9], "st-link": [86.3, 25, Z2], "status-leds": [76.1, 5.5, PB + 1], "cn2-jumpers": [94.4, 38.4, JT], flash: [131, 70, 2.4], "reset-button": [124, 6, PB + 9.6], "stm32-package": [130, 23, DZ] },
  extraLive: `
const ld1 = svg.querySelector('[data-part="ld1"]'), b2 = svg.querySelector('[data-part="b2"]'), cells = [...svg.querySelectorAll("[data-cell]")], down = axisVector(P, [0, 0, -1]);
let t = 0, was = -1;
function phaseShow() { t = 0; }
function phaseFrame({ index, dt, calm }) {
  if (index !== was) { was = index; t = 0; }
  t += dt;
  ld1.style.opacity = index >= 1 && index <= 3 && !calm ? (Math.sin(t * 7) > 0 ? "1" : ".25") : ".7";
  // step 4: the sector is wiped, then the words come in one after another
  const n = index < 3 ? 0 : index > 3 || calm ? 44 : t < 1 ? 0 : Math.min(44, Math.floor((t - 1) * 16));
  cells.forEach((c, i) => { c.style.opacity = i < n ? "1" : "0"; });
  const press = index === 4 && !calm ? Math.max(0, 1 - Math.abs(t - 0.7) / 0.6) * 1.6 : 0;
  b2.setAttribute("transform", "translate(" + (down[0] * press).toFixed(2) + " " + (down[1] * press).toFixed(2) + ")");
}
`,
  extraCss: CSS + `<style>.hwf-figure .nu-screen{fill:var(--anatomy-shade-0)}.hwf-figure .nu-cell{fill:var(--anatomy-lit);opacity:0}</style>`,
  en: {
    title: "From the file to the flash",
    readouts: { n06: "ELF file → USB", n07: "USB → SWD", n08: "SWCLK → PA14 · SWDIO → PA13", n09: "0x08000000 · ≈ 0.3 s, then 16 µs per word", n10: "NRST: 0 V → 3.3 V" },
    label: "An open laptop on the left shows a file made of small blocks. A cable ties it to the USB socket of a board cut in two by slots. On the first half: the probe’s chip, its crystal, a light and two jumpers side by side. Two tracks cross from one half to the other and reach the target chip, whose lid is off. On it, the flash memory in eight sectors of unequal sizes. In front, the first sector is enlarged into a grid of cells that fill up.",
    caption: "The real path, with parts enlarged and distances shortened; the board is turned a quarter turn. The eight flash sectors are drawn in proportion to their size. The placing of the blocks on the chip is schematic.",
  },
});
