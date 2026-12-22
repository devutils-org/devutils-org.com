// Phase "The mains side" (p06-p10) of the power supply page, framed by ../journey.mjs.
// The object: the right-hand half of the main circuit board, laid out along the current. From left to right:
// terminal, fuse and surge disc, two wound rings and box capacitors, bridge on its heatsink, correction
// transistors and diode, large copper ring, large capacitor. Above the back edge, the voltage at each stage.
import { journey } from "../journey.mjs";
import { kit } from "./lib.mjs";

const BX = 212, BY = 84, B = 1.6; // the board; 1 unit = 1 mm
const J = await journey({
  page: "psu", phase: "primary",
  fit: [[0, BY, 0], [BX, BY, 0], [0, 0, 86], [BX, 0, 86], [BX, 0, 0], [-16, 50, 0], [206, 50, 56]],
  azimuth: 63, elevation: 34, width: 760, height: 520, pad: 16,
});
const { k, P, at, L, poly, card } = J;
const T = kit(J);
const { range, face, line, lines, dots, onZ, onX, onY, circle, box, cyl, rod, curve, wire, toroid, can, chip, add, cls } = T;

// ---------- board ----------
const pour = (x0, y0, x1, y1) => `<path class="ps-pour" d="${poly(onZ(B, x0, y0, x1, y1), true)}"/>` + line(onZ(B, x0, y0, x1, y1), "lo", true);
const board = `<path class="iso-halo" d="${k.haloOf({ x: 0, y: 0, w: BX, d: BY, r: 2 }, -3, 2, P)}"/>` + box(0, 0, 0, BX, BY, B, { name: "ps-pcb", r: 2 }) +
  pour(4, 26, 30, 34) + pour(4, 50, 34, 82) + pour(36, 34, 66, 40) + pour(36, 77, 80, 82) + pour(80, 26, 114, 32) + pour(108, 24, 134, 34) + pour(138, 24, 168, 32) + pour(162, 30, 209, 70) +
  lines([[[166, 80, B], [150, 80, B], [118, 80, B], [114, 76, B], [114, 40, B], [119, 26, B]], [[180, 80, B], [198, 80, B], [204, 74, B]], [[172, 72, B], [172, 70, B]]], "lo") +
  dots([...range(18, (i) => [140 + i * 1.5, 28, B]), ...range(10, (i) => [84 + i * 3, 29, B]), ...range(8, (i) => [8 + i * 3, 79, B])], 0.5, "mid") +
  dots([[4, 4, B], [BX - 4, 4, B], [4, BY - 4, B], [BX - 4, BY - 4, B]], 2, "hi");

// ---------- arrival: wires, terminal, protections ----------
const inlet = card("mains-wave", [[42, 0], [51, 1]].map(([y]) => wire(curve([[-17, y + 9, 3], [-11, y + 5, 7], [-3, y + 1, 12], [5, y, 12]]), 1.7)).join(""));
add("mains-wave", [4, 36, B, 14, 58, 18], box(4, 36, B, 10, 21, 13, { name: "ps-epoxy", r: 0.6 }) + [41.5, 51.5].map((y) => cls("ps-metal", box(6.4, y - 2.6, B + 13, 5.2, 5.2, 0.8, { r: 1 })) + line([[7.4, y, B + 13.9], [10.6, y, B + 13.9]], "hi")).join(""));
add("input-protection", [17, 60, B, 26, 82, 11], [61.5, 75.5].map((y) => cls("ps-metal", box(18.5, y, B, 6, 3.4, 3, { r: 0 }))).join("") + rod("y", 21.5, B + 5, 2.9, 61, 80, { name: "ps-sleeve" }) + cls("ps-metal", rod("y", 21.5, B + 5, 3.1, 75, 80, { name: "ps-metal" })));
const disc = (ids, x, y, r, th = 3.6) => add(ids, [x, y - r, B, x + th + 1, y + r, B + 4 + 2 * r], lines([[[x + th / 2, y - r * 0.5, B], [x + th / 2, y - r * 0.4, B + 5]], [[x + th / 2, y + r * 0.5, B], [x + th / 2, y + r * 0.4, B + 5]]], "hi") + rod("x", y, B + 4 + r, r, x, x + th, { name: "ps-sleeve", steps: 30 }) + line(circle([x + th, y, B + 4 + r], r * 0.78, "x", 28), "mid", true));
disc("input-protection", 20, 47, 7.5);
disc("input-protection", 30, 47, 6, 4.6);
add("input-protection", [17, 8, B, 36, 27, 19], box(17, 8, B, 18, 18, 16, { name: "ps-plastic", r: 0.8, bevel: 0.8 }) + lines([[[20, 11, B + 16], [32, 11, B + 16]]], "lo"));

// ---------- interference filter ----------
const choke = (cx, cy, r) => [[cx - r - 1, cy - r - 1, B, cx + r + 1, cy + r + 1, B + 17], box(cx - r, cy - r, B, 2 * r, 2 * r, 1.4, { name: "ps-epoxy", r: 3 }) + toroid(cx, cy, B + 1.4, r - 1, (r - 1) * 0.5, 13, 28, { gaps: [[76, 104], [256, 284]] })];
add("emi-filter", ...choke(54, 60, 15));
add("emi-filter", ...choke(97, 60, 14));
const film = (ids, x, y, w, d, h) => add(ids, [x, y, B, x + w, y + d, B + h + 1], box(x, y, B, w, d, h, { name: "ps-plastic", r: 0.8, bevel: 0.8 }) + line(onX(x + w, y + 2.4, B + 3, y + d - 2.4, B + h - 3), "lo", true) + lines([[[x + w * 0.5, y + 3, B + h], [x + w * 0.5, y + d - 3, B + h]]], "lo"));
film("emi-filter", 71, 46, 10, 27, 20);
film("emi-filter", 44, 10, 26, 11, 19);
for (const [x, y] of [[40, 32], [50, 32], [60, 32]]) disc("emi-filter", x, y, 3.8, 2.6);

// ---------- upright heatsinks with the parts screwed to them, facing the reader ----------
function sink(ids, x0, x1, h) {
  const n = Math.floor((x1 - x0 - 1) / 4);
  add(ids, [x0, 4, B, x1, 16, B + h + 8], box(x0, 13, B, x1 - x0, 3, h, { name: "ps-alu", r: 0 }) + box(x0, 4, B + h, x1 - x0, 12, 1.6, { name: "ps-alu", r: 0 }) + range(n, (i) => box(x0 + 0.6 + i * 4, 4, B + h + 1.6, 1.3, 12, 6, { name: "ps-alu", r: 0, crease: "none" })).join(""));
}
sink("", 78, 106, 32);
{
  const x = 81, y = 16.2, z = B + 7;
  add("bridge-rectifier", [x, y, B, x + 23, y + 5, z + 20], lines(range(4, (i) => [[x + 3 + i * 5.6, y + 2, B], [x + 3 + i * 5.6, y + 2, z]]), "hi") + box(x, y, z, 22, 3.8, 18.6, { name: "ps-epoxy", r: 0.3 }) +
    line(circle([x + 11, y + 3.8, z + 13.4], 2, "y", 18), "hi", true) + cls("ps-metal", face(circle([x + 11, y + 3.8, z + 13.4], 1.7, "y", 18), "top")) +
    lines([[[x + 2, y + 3.8, z + 3], [x + 4, y + 3.8, z + 3]], [[x + 3, y + 3.8, z + 2], [x + 3, y + 3.8, z + 4]], [[x + 18, y + 3.8, z + 3], [x + 20, y + 3.8, z + 3]]], "hi"));
}
sink("", 112, 156, 40);
const pack = (ids, x, legs) => { const y = 16.2, z = B + 7, c = [x + 5, y + 1.3, z + 12.6]; add(ids, [x, y, B, x + 10, y + 5, z + 16], lines(range(legs, (i) => { const u = x + 5 + (i - (legs - 1) / 2) * (legs === 3 ? 2.6 : 5); return [[u, y + 2.4, B], [u, y + 2.4, z]]; }), "hi") + box(x, y, z, 10, 1.3, 15.6, { name: "ps-metal", r: 0 }) + box(x, y + 1.3, z, 10, 3.2, 9.4, { name: "ps-epoxy", r: 0.2 }) + line(circle(c, 1.9, "y", 18), "hi", true) + line([[c[0] - 1.2, c[1], c[2] - 1.2], [c[0] + 1.2, c[1], c[2] + 1.2]], "mid")); };
pack("pfc-switch", 115, 3); pack("pfc-switch", 128, 3); pack("boost-diode", 142, 2);

// ---------- correction stage: ring, film capacitor, controller; then the reservoir ----------
film("", 118, 30, 11, 5, 9);
add("pfc-inductor", [120, 37, B, 160, 77, B + 21], box(121, 38, B, 38, 38, 1.4, { name: "ps-epoxy", r: 5 }) + toroid(140, 57, B + 1.4, 18.6, 9, 17, 36, { gaps: [[80, 100]] }));
add("power-factor", [166, 73, B, 176, 81, 5], chip(166, 74.4, B, 9, 5, 2, 8, { along: "x", leg: 1.3 }));
for (const [x, y] of [[180, 76], [184, 76], [188, 76], [159, 80]]) add("", [x, y, B, x + 3, y + 1.6, 3], box(x, y, B, 3, 1.5, 1, { name: "ps-ferrite", r: 0 }) + cls("ps-metal", box(x, y, B, 0.7, 1.5, 1, { r: 0 }) + box(x + 2.3, y, B, 0.7, 1.5, 1, { r: 0 })));
const C = [191.5, 50, 17.5];
add("bulk-capacitor", [173.5, 32, B, 209.5, 68, 55], can(...C, B, 52));
for (const y of [6, 12]) add("bulk-capacitor", [184, y, B, 202, y + 4, 7], rod("x", y + 2, B + 3, 1.7, 187, 199, { name: "ps-sleeve", steps: 14 }) + lines([[[187, y + 2, B + 3], [184.4, y + 2, B + 3], [184.4, y + 2, B]], [[199, y + 2, B + 3], [201.6, y + 2, B + 3], [201.6, y + 2, B]]], "hi"));

// ---------- the voltage at each stage, drawn above the back edge ----------
const Y = 2, Z0 = 67, A = 14, cut = [6, 62, 108, 158, 208];
const tr = (id, pts, extra = "") => `<path class="iso-line ps-trace" data-tone="hi" ${id ? `data-trace="${id}"` : ""} ${extra} d="${poly(pts)}"/>`;
const axis = (a, b) => L(poly([[a, Y, Z0], [b, Y, Z0]]), { tone: "mid" }) + lines(range(5, (i) => { const x = a + ((b - a) * i) / 4; return [[x, Y, Z0 - 1.2], [x, Y, Z0 + 1.2]]; }), "mid");
const wave = (a, b, f, n = 72) => range(n + 1, (i) => [a + ((b - a) * i) / n, Y, Z0 + f(i / n)]);
const area = (pts, a, b) => `<path class="ps-area" d="${poly([[a, Y, Z0], ...pts, [b, Y, Z0]], true)}"/>`;
const bump = (t) => Math.abs(Math.sin(2 * Math.PI * t)), G = 5;
const s1 = wave(cut[0], cut[1] - G, (t) => A * Math.sin(2 * Math.PI * t)), s2 = wave(cut[1] + G, cut[2] - G, (t) => A * bump(t));
const s3 = wave(cut[2] + G, cut[3] - G, (t) => A * bump(t)), saw = [];
for (let i = 0; i <= 36; i++) { const t = i / 36, x = cut[2] + G + (cut[3] - cut[2] - 2 * G) * t, h = 8 * bump(t); saw.push([x, Y, Z0 + h * 0.72], [x + 0.5, Y, Z0 + h * 1.12]); }
saw.pop();
const s4 = wave(cut[3] + G, cut[4], (t) => A * 1.23 + 0.6 * Math.sin(4 * Math.PI * t - 2));
const waves = card("mains-wave", area(s1, s1[0][0], s1.at(-1)[0]) + axis(s1[0][0], s1.at(-1)[0]) + tr("a", s1) + area(s2, s2[0][0], s2.at(-1)[0]) + axis(s2[0][0], s2.at(-1)[0]) + tr("b", s2)) +
  card("power-factor", axis(s3[0][0], s3.at(-1)[0]) + tr("c", s3) + area(saw, saw[0][0], saw.at(-1)[0]) + L(poly(saw), { tone: "hi" })) +
  card("hold-up", area(s4, s4[0][0], s4.at(-1)[0]) + axis(s4[0][0], s4.at(-1)[0]) + tr("d", s4));

const ZW = B + 0.4, pt = (l, i) => l[Math.round((l.length - 1) * i)];
J.write({
  file: "primary", fig: "Fig 2", title: "Le côté secteur",
  label: "La moitié secteur du circuit principal, rangée dans le sens du courant. À gauche, deux fils arrivent sur un bornier, suivis d'un fusible, de deux disques et d'un relais. Viennent deux anneaux bobinés et des condensateurs en boîte, puis un pont de diodes à quatre pattes vissé sur un radiateur, deux transistors et une diode sur un second radiateur, un gros anneau de cuivre et un très gros condensateur. Au-dessus, quatre courbes montrent la tension à chaque étape.",
  caption: "La moitié secteur du circuit, étalée dans le sens du courant ; dans un vrai boîtier, les mêmes pièces sont plus serrées. Au-dessus, la tension à chaque étape pendant une période de 20 ms : l'onde du secteur, l'onde redressée, le courant haché qui suit cette onde, puis les ≈ 400 V du gros condensateur. Les courbes sont un schéma, sans échelle commune.",
  body: [waves, board, inlet, T.settle(), `<circle class="ps-bead" r="3"/>`],
  paths: {
    p06: [[-17, 51, 3], [-3, 43, 12], [9, 42, B + 14], [21.5, 62, B + 8], [21.5, 78, B + 8], [40, 70, ZW], [54, 72, B + 15], [70, 74, ZW], [76, 60, B + 20], [84, 62, ZW], [97, 71, B + 15]],
    p07: [[97, 46, B + 15], [89.6, 26, ZW], [89.6, 18, B + 7], [92, 20, B + 20], [100.8, 20, B + 9], [100.8, 18, B], [112, 28, ZW], [122, 38, ZW]],
    p08: [[122, 50, ZW], [124, 64, B + 19], [140, 72, B + 19], [156, 60, B + 19], [152, 44, B + 19], [140, 30, ZW], [133, 18.6, ZW], [133, 18.6, B + 10]],
    p09: [[140, 72, B + 19], [156, 60, B + 19], [152, 44, B + 19], [146, 28, ZW], [144.5, 18.6, ZW], [146, 20.8, B + 13], [149.5, 18.6, B + 7], [149.5, 18.6, ZW], [166, 34, ZW], [176, 62, ZW]],
    p10: [[166, 34, ZW], [172, 62, ZW], [191.5, 67.5, ZW], [191.5, 67.5, 30], [191.5, 60, 53.6], [191.5, 50, 53.6]],
  },
  readouts: { p06: "50 Hz passe, 150 kHz et plus s'arrête", p07: "2 bosses de 10 ms, 0 à 325 V", p08: "≈ 65 000 gorgées par seconde", p09: "325 V de crête → ≈ 400 V", p10: "560 µF · ≈ 400 V · ≈ 45 J" },
  anchors: {
    "emi-filter": [54, 60, B + 16], "input-protection": [22, 47, B + 19], "bridge-rectifier": [92, 20, B + 25], "mains-wave": pt(s1, 0.25),
    "pfc-switch": [120, 18, B + 22], "pfc-inductor": [140, 57, B + 19], "boost-diode": [147, 18, B + 22], "power-factor": pt(s3, 0.25),
    "bulk-capacitor": [C[0], C[1], 53.6], "hold-up": pt(s4, 0.5),
  },
  extraLive: `
const traces = {}; svg.querySelectorAll("[data-trace]").forEach((p) => { traces[p.dataset.trace] = { p, n: p.getTotalLength() }; });
const bead = svg.querySelector(".ps-bead"), plan = [[], ["a", "b"], [], ["c"], ["d"]];
let t = 0;
function phaseShow() { t = 0; bead.style.opacity = 0; }
function phaseFrame({ index, dt, calm }) {
  const list = plan[index];
  if (calm || !list || !list.length) { bead.style.opacity = 0; return; }
  t = (t + dt / (list.length * 2.4)) % 1;
  const u = t * list.length, i = Math.min(list.length - 1, Math.floor(u)), { p, n } = traces[list[i]], q = p.getPointAtLength(n * (u - i));
  bead.setAttribute("transform", "translate(" + q.x.toFixed(1) + " " + q.y.toFixed(1) + ")");
  bead.style.opacity = 1;
}`,
  extraCss: T.css + `
.ps-trace{stroke-width:1.3px;stroke:var(--anatomy-hi)}
.hwf-card[data-on] .ps-trace{stroke:var(--anatomy-lit);stroke-width:1.8px}
.ps-area{fill:var(--anatomy-faint);opacity:.55}
.hwf-card[data-on] .ps-area{fill:var(--anatomy-lit-shade);opacity:.9}
.ps-bead{fill:var(--anatomy-lit);opacity:0}`,
  en: {
    title: "The mains side",
    readouts: { p06: "50 Hz passes, 150 kHz and up is stopped", p07: "2 bumps of 10 ms, 0 to 325 V", p08: "≈ 65,000 sips per second", p09: "325 V peak → ≈ 400 V", p10: "560 µF · ≈ 400 V · ≈ 45 J" },
    label: "The mains half of the main circuit board, laid out along the current. On the left, two wires reach a terminal block, followed by a fuse, two discs and a relay. Then come two wound rings and box capacitors, a four-legged diode bridge screwed to a heatsink, two transistors and a diode on a second heatsink, a large copper ring and a very large capacitor. Above, four curves show the voltage at each stage.",
    caption: "The mains half of the board, spread out along the current; in a real box the same parts sit closer together. Above, the voltage at each stage over one 20 ms period: the mains wave, the rectified wave, the chopped current that follows this wave, then the ≈ 400 V of the large capacitor. The curves are a sketch, with no common scale.",
  },
});
