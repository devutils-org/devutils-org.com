// Phase « Le trajet de la configuration » (p01–p05): the same board, turned with its connectors toward
// the viewer, its cable going to a (reduced) laptop. The chip's configuration memory is lifted
// and enlarged above it; the flash memory, under the board, is lifted too. 1 unit = 1 mm (board).
import { journey } from "../journey.mjs";
import { tools, CSS } from "./parts/tools.mjs";
import { basysBoard, W, D, PB, FPGA } from "./parts/board.mjs";

const DIE = { x: 30, y: 6, w: 44, d: 44, r: 0.8 }, DZ = 40, DT = 42.4;
const LAP = { x: 146, y: 16, w: 66, d: 46, r: 2 }, LZ = 3, SCREEN = { x0: 147, x1: 211, z0: 4.4, z1: 44 };
const J = await journey({ page: "basys", phase: "program", fit: [[0, 0, 0], [-4, 34, 0], [0, D, 0], [LAP.x + LAP.w, LAP.y, 44], [LAP.x + LAP.w, LAP.y + LAP.d, 0], [W - 37, D + 26, 0], [DIE.x, DIE.y, DT]], azimuth: 60, elevation: 46, width: 760, height: 540, pad: 14 });
const { k, P, at, L, D: dots, poly, card } = J;
const T = tools(J), B = basysBoard(J, T, { turned: true });
const { box, slab, wrap, fill, hole, outline, range, put, putPlan, tube, curve } = T;
B.parts();
const [ux, uy] = B.at3(31, -1);
put([ux - 5, ux + 5, uy, uy + 11, PB - 0.6, PB + 4], B.plug());

// ---------- the configuration memory: 16 × 16 groups of cells, filled row by row ----------
const N = 16, g = (DIE.w - 5) / N, cell = (r, c) => ({ x: DIE.x + 2.5 + c * g + g * 0.13, y: DIE.y + 2.5 + r * g + g * 0.13, w: g * 0.74, d: g * 0.74, r: 0.2 });
const cells = range(N, (r) => range(N, (c) => outline(cell(r, c), DT)).join(""));
putPlan(DIE, DZ, DT, card("config-memory", wrap("bx-dim", slab(DIE, DZ, DT - DZ, "hi", { crease: "lo", bevel: 0.3 })) + L(outline(k.insetPlan(DIE, 1.4), DT), { tone: "lo" }) + hole(cells.join("")) + L(cells.join(""), { tone: "faint" }) + cells.map((d, r) => `<path class="bp-row" data-row="${r}" d="${d}"/>`).join("")));
// ---------- the flash memory, lifted from under the board ----------
const FB = B.R(69.2, 16.4, 10.3, 7.5, 0.2), FZ = 20;
T.chip(FB, FZ, 2.2, { nx: 8, ids: "spi-flash", reach: 1.4, lw: 0.6 });
const drop = (a, z0, z1) => poly([[...a, z0], [...a, z1]]);
const corners = (p) => [[p.x, p.y + p.d], [p.x + p.w, p.y + p.d], [p.x + p.w, p.y]];
const F0 = B.R(FPGA.x, FPGA.y, 10.3, 10.3, 0);
const lifts = card("config-memory", `<path class="iso-line bx-under" d="${corners(F0).map((c, i) => poly([[...c, PB + 1.3], [...corners(DIE)[i], DZ]])).join("")}"/>`);
const liftF = card("spi-flash", `<path class="iso-line bx-under" d="${corners(FB).map((c) => drop(c, PB, FZ)).join("")}"/>`);

// ---------- the laptop, reduced ----------
const base = [`<path class="iso-halo" d="${k.haloOf(LAP, 0, LZ, P)}"/>`, wrap("bx-metal", slab(LAP, 0, LZ, "hi", { steps: 5, crease: "lo", bevel: 0.3 }))];
const well = box(LAP.x + 5, LAP.y + 7, 56, 19, 1), pad = box(LAP.x + 22, LAP.y + 29.5, 22, 13.5, 0.8), keys = [];
for (let r = 0; r < 5; r++) for (let c = 0; c < 14; c++) if (!(r === 4 && c > 3 && c < 9)) keys.push(outline(box(well.x + 0.8 + c * 3.92, well.y + 0.8 + r * 3.56, 3.3, 3, 0.4), LZ));
keys.push(outline(box(well.x + 0.8 + 4 * 3.92, well.y + 0.8 + 4 * 3.56, 3.92 * 4 + 3.3, 3, 0.4), LZ));
base.push(hole(outline(well, LZ, 3)), fill("bx-dimfill", keys.join("")), L(outline(pad, LZ, 3), { tone: "lo" }), hole(poly([[LAP.x + LAP.w, LAP.y + 14, 1], [LAP.x + LAP.w, LAP.y + 18, 1], [LAP.x + LAP.w, LAP.y + 18, 2.2], [LAP.x + LAP.w, LAP.y + 14, 2.2]], true)));
putPlan(LAP, 0, LZ, card("bitstream", base.join("")));
const sy = LAP.y + 3, onScreen = (x, z) => [x, sy, z], rect = (x0, z0, x1, z1) => poly([onScreen(x0, z0), onScreen(x1, z0), onScreen(x1, z1), onScreen(x0, z1)], true);
const scr = [wrap("bx-metal", slab(box(SCREEN.x0, sy - 1.6, 64, 1.6, 0.4), LZ, SCREEN.z1 - LZ, "hi", { crease: "lo" })), hole(rect(SCREEN.x0 + 2, SCREEN.z0 + 2.6, SCREEN.x1 - 2, SCREEN.z1 - 2))];
// a terminal: the description on the left, the bits of the file on the right
const txt = [], WID = [18, 13, 22, 16, 9, 20, 0, 14, 18, 7];
WID.forEach((w, i) => w && txt.push(poly([onScreen(SCREEN.x0 + 5 + (i % 4 === 1 || i % 4 === 2 ? 3 : 0), 38.6 - i * 3.1), onScreen(SCREEN.x0 + 5 + w * 0.95, 38.6 - i * 3.1)])));
const bits = { 0: [], 1: [] };
for (let r = 0; r < 12; r++) for (let c = 0; c < 14; c++) { const v = (r * 7 + c * 5 + ((r * c) % 3)) % 5 < 2 ? 1 : 0, x = SCREEN.x0 + 31 + c * 2.1, z = 38.2 - r * 2.5; bits[v].push(rect(x, z, x + 1.3, z + 1.5)); }
scr.push(`<path class="iso-line bp-text" d="${txt.join("")}"/>`, L(poly([onScreen(SCREEN.x0 + 28, 40), onScreen(SCREEN.x0 + 28, 9)]), { tone: "lo" }), fill("bp-bit0", bits[0].join("")), fill("bp-bit1", bits[1].join("")));
put([SCREEN.x0, SCREEN.x1, sy - 1.6, sy, LZ, SCREEN.z1], card("bitstream", scr.join("")));
// ---------- the cable ----------
const wire = curve([[ux, uy + 10, 3], [ux, uy + 16, 3], [ux + 6, uy + 24, 1.5], [ux + 24, uy + 26, 1.5], [128, uy + 14, 1.5], [137, uy - 8, 1.5], [141, 40, 1.6], [143.5, 38, 1.6]]);
const A = box(139.5, 35, 6.5, 6, 0.5);
putPlan(A, 0, 3.4, card("usb-bridge", wrap("bx-black", slab(A, 0.2, 3, "hi", { crease: "lo" }))));
const lead = card("usb-bridge", tube(wire, 1.5));

const g3 = (key) => B.TR[key].map(([x, y]) => B.at3(x, y));
const done = [[55.3, 25], [50.6, 20.6], [81.6, 16.8], [98, 14.6], [110, 12], [112.3, 9], [112.3, 6.4]];
const jp = [[101.2, 10.6], [98.8, 13.6], [80.6, 22.4], [65.8, 25.6]], fl = [[69.2, 20.2], [67.6, 22], [65.8, 27]];
const tr = (id, pts) => card(id, `<path class="iso-line bx-trace" data-tone="lo" d="${poly(pts.map(([x, y]) => B.at3(x, y)))}"/>`);
const fc = [60.4, 29], chipTop = B.at3(...fc, PB + 1.3);
const rowAt = (r, s) => [s ? DIE.x + DIE.w - 3 : DIE.x + 3, DIE.y + 2.5 + (r + 0.5) * g, DT];
const PATHS = {
  p01: [onScreen(SCREEN.x0 + 5, 38.6), onScreen(SCREEN.x0 + 22, 32.4), onScreen(SCREEN.x0 + 6, 20), onScreen(SCREEN.x0 + 31, 38.9), onScreen(SCREEN.x0 + 58, 38.9), onScreen(SCREEN.x0 + 31, 26), onScreen(SCREEN.x0 + 58, 26), onScreen(SCREEN.x0 + 31, 11.5), onScreen(SCREEN.x0 + 58, 11.5)],
  p02: [[LAP.x + 2, 38, LZ], ...[...wire].reverse(), [ux, uy + 5, PB + 4], [ux, uy - 3, PB + 2.7], ...g3("usb").reverse(), B.at3(31.2, 12.6, PB + 0.9), ...g3("jtag"), chipTop],
  p03: [chipTop, [DIE.x + DIE.w, DIE.y + DIE.d, DZ], rowAt(15, 1), rowAt(15, 0), rowAt(11, 0), rowAt(11, 1), rowAt(7, 1), rowAt(7, 0), rowAt(3, 0), rowAt(3, 1), rowAt(0, 1), rowAt(0, 0)],
  p04: [chipTop, ...done.map(([x, y]) => B.at3(x, y)), B.at3(112.3, 5.5, PB + 1)],
  p05: [B.at3(101.2, 3.4, PB + 8.6), ...jp.map(([x, y]) => B.at3(x, y)), B.at3(65.8, 25.6), B.at3(69.2, 20.2), [FB.x + FB.w, FB.y + FB.d, FZ], [FB.x + 5, FB.y + 4, FZ + 2.2], [FB.x + FB.w, FB.y + FB.d, FZ], B.at3(69.2, 20.2), ...fl.map(([x, y]) => B.at3(x, y)), chipTop, [DIE.x + DIE.w, DIE.y + DIE.d, DZ], rowAt(15, 1), rowAt(15, 0)],
};
J.write({
  file: "program", fig: "Fig 2", title: "Du fichier à la puce",
  label: "La même carte, tournée, ses prises vers l’avant. À droite, un ordinateur portable réduit montre un texte et une grille de bits ; son câble USB rejoint la petite prise de la carte. Derrière cette prise, la puce carrée du pont USB, puis des pistes jusqu’au FPGA. Au-dessus du FPGA, agrandie et soulevée, sa mémoire de configuration : une plaque de cases qui se remplissent rangée par rangée. Plus bas, la mémoire flash, soulevée elle aussi. À gauche, le jumper de mode, le bouton PROG et le témoin DONE, qui s’allume une fois la mémoire pleine.",
  caption: "La carte est à l’échelle ; l’ordinateur est réduit. La mémoire de configuration est agrandie : chaque case dessinée en représente environ 68 500 vraies. La mémoire flash, invisible du dessus, est soulevée de sa place approximative.",
  body: [B.pcb(), B.beneath(), card("usb-bridge", `<path class="iso-line bx-trace" data-tone="lo" d="${poly(g3("jtag"))}${poly(g3("usb"))}"/>`), tr("prog-done", done), tr("mode-jumper", jp), tr("spi-flash", fl), liftF, lead, lifts, T.ordered()],
  paths: PATHS,
  readouts: { p01: "17 536 096 bits, toujours", p02: "USB → JTAG · ≈ 5 s", p03: "rangée par rangée, puis contrôle", p04: "DONE : LD19 allumée", p05: "JP1 sur QSPI · flash de 32 Mbit" },
  holds: { p03: 1.4 },
  anchors: { bitstream: onScreen(SCREEN.x0 + 44, 40), "usb-bridge": B.at3(31.2, 12.6, PB + 0.9), "config-memory": [DIE.x + DIE.w / 2, DIE.y + DIE.d / 2, DT], "fpga-chip": chipTop, "prog-done": B.at3(112.3, 5.5, PB + 1), "mode-jumper": B.at3(101.2, 3.4, PB + 8.6), "spi-flash": [FB.x + 5, FB.y + 4, FZ + 2.2] },
  extraLive: `
const rows = [...svg.querySelectorAll(".bp-row")].reverse(), pwr = svg.querySelector('[data-part="pwr"]'), done = svg.querySelector('[data-part="done"]'), rx = svg.querySelector('[data-part="rx"]');
let t = 0;
function phaseFrame({ index, d, total, dt, calm }) {
  t += dt;
  pwr.style.opacity = ".9";
  // rows fill in p03 with the pulse; full afterwards
  const u = index < 2 ? 0 : index > 2 || calm ? 1 : Math.min(1, Math.max(0, (d / total - 0.2) / 0.78));
  rows.forEach((el, i) => { el.style.opacity = Math.min(1, Math.max(0, u * rows.length - i)).toFixed(2); });
  done.style.opacity = index === 3 ? (calm ? "1" : Math.min(1, Math.max(0, (d / total - 0.9) * 10)).toFixed(2)) : index > 3 ? "1" : "0";
  rx.style.opacity = index === 1 && !calm ? (Math.sin(t * 26) > 0 ? ".9" : ".1") : "0";
}
`,
  extraCss: CSS.replace("</style>", `
.hwf-figure .bp-row{fill:var(--anatomy-lit);opacity:0}
.hwf-figure .bp-text{fill:none;stroke:var(--anatomy-mid);stroke-width:1.3px}
.hwf-figure .bp-bit0{fill:var(--anatomy-lo)}
.hwf-figure .bp-bit1{fill:var(--anatomy-hi)}
.hwf-figure .hwf-card[data-on] .bp-bit1{fill:var(--anatomy-lit)}
</style>`),
  en: {
    title: "From the file to the chip",
    readouts: { p01: "17,536,096 bits, always", p02: "USB → JTAG · ≈ 5 s", p03: "row by row, then a check", p04: "DONE: LD19 lit", p05: "JP1 on QSPI · 32 Mbit flash" },
    label: "The same board, turned round, its sockets toward the front. On the right, a reduced laptop shows some text and a grid of bits; its USB cable joins the board’s small socket. Behind that socket, the square chip of the USB bridge, then traces up to the FPGA. Above the FPGA, enlarged and lifted, its configuration memory: a plate of cells that fill up row by row. Lower down, the flash memory, lifted too. On the left, the mode jumper, the PROG button and the DONE light, which comes on once the memory is full.",
    caption: "The board is to scale; the computer is reduced. The configuration memory is enlarged: each cell drawn stands for about 68,500 real ones. The flash memory, hidden from above, is lifted from its approximate place.",
  },
});
