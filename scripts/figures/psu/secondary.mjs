// Phase "The 12 V side" (p15-p20) of the power supply page, framed by ../journey.mjs.
// The object: the left-hand half of the main circuit board, laid out along the current. From left to right:
// transformer and its copper straps, six flat transistors, rows of capacitors, an upright board with two coils
// behind them, the supervisor in front, a thick copper bar, the upright socket board and two cables.
import { journey } from "../journey.mjs";
import { kit } from "./lib.mjs";

const BX = 146, BY = 94, B = 1.6;
const J = await journey({
  page: "psu", phase: "secondary",
  fit: [[0, BY, 0], [120, BY, 0], [0, 2, 84], [140, 2, 84], [206, 112, 0], [206, 30, 0]],
  azimuth: 54, elevation: 34, width: 760, height: 540, pad: 14,
});
const { k, P, at, L, poly, card } = J;
const T = kit(J);
const { range, face, line, lines, dots, onZ, onX, onY, circle, box, toroid, curve, wire, can, chip, housing, add, cls } = T;

const pour = (x0, y0, x1, y1) => `<path class="ps-pour" d="${poly(onZ(B, x0, y0, x1, y1), true)}"/>` + line(onZ(B, x0, y0, x1, y1), "lo", true);
const board = `<path class="iso-halo" d="${k.haloOf({ x: 0, y: 0, w: BX, d: BY, r: 2 }, -3, 2, P)}"/>` + box(0, 0, 0, BX, BY, B, { name: "ps-pcb", r: 2 }) +
  pour(38, 26, 84, 74) + pour(88, 24, 137, 74) + pour(60, 3, 128, 16) +
  lines([[[94, 80, B], [84, 80, B], [84, 76, B]], [[112, 84, B], [126, 84, B], [132, 78, B], [138, 78, B]], [[112, 87, B], [128, 87, B], [134, 81, B], [138, 81, B]], [[56, 84, B], [66, 84, B], [72, 78, B], [90, 78, B]], [[38, 82, B], [30, 82, B], [24, 86, B], [8, 86, B]], [[38, 85, B], [31, 85, B], [25, 89, B], [8, 89, B]]], "lo") +
  dots([...range(14, (i) => [92 + i * 3.2, 71, B]), ...range(14, (i) => [92 + i * 3.2, 27, B]), ...range(12, (i) => [42 + i * 3.4, 72, B])], 0.5, "mid") + dots([[4, 4, B], [BX - 12, BY - 4, B], [4, BY - 4, B]], 2, "hi");
const smd = (ids, x, y) => add(ids, [x, y, B, x + 3.4, y + 1.8, 3], box(x, y, B, 3.4, 1.8, 1.2, { name: "ps-ferrite", r: 0 }) + cls("ps-metal", box(x, y, B, 0.8, 1.8, 1.2, { r: 0 }) + box(x + 2.6, y, B, 0.8, 1.8, 1.2, { r: 0 })));

// ---------- transformer (closed) and its three straps ----------
{
  const x = 4, y = 26, z = B + 3;
  add("", [x, y, B, x + 30, y + 46, z + 38], box(x, y, B, 30, 46, 3, { name: "ps-epoxy", r: 1 }) + box(x + 4, y + 1, z, 22, 44, 5, { name: "ps-ferrite", r: 0.4 }) + box(x + 4, y + 1, z + 5, 22, 5, 27, { name: "ps-ferrite", r: 0 }) +
    cls("ps-tape", box(x, y + 6.4, z + 5.4, 30, 33.2, 26, { name: "ps-sleeve", r: 9, steps: 8, inner: [12, 18, 24].map((h) => L(k.sideSeam({ x, y: y + 6.4, w: 30, d: 33.2, r: 9 }, z + h, P, 8), { tone: "lo" })).join("") })) +
    box(x + 4, y + 40, z + 5, 22, 5, 27, { name: "ps-ferrite", r: 0 }) + box(x + 4, y + 1, z + 32, 22, 44, 5, { name: "ps-ferrite", r: 0.4, bevel: 0.8 }));
}
for (const y of [31, 46, 61]) add("", [34.2, y, B, 45, y + 7, 12], cls("ps-copper", box(34.2, y, B + 8, 8, 7, 1, { name: "ps-copper", r: 0 }) + box(41.2, y, B, 1, 7, 8, { name: "ps-copper", r: 0 }) + box(41.2, y, B, 3.6, 7, 0.7, { name: "ps-copper", r: 0 })));

// ---------- six transistors that rectify, and the copper bars that help them carry the current ----------
for (const x of [50, 67]) for (const y of [30, 45, 60]) add("sync-rectifier", [x - 1.6, y, B, x + 13.4, y + 11, 5], range(4, (i) => cls("ps-metal", box(x + 11, y + 0.8 + i * 2.7, B, 2.2, 1.5, 0.7, { r: 0 }))).join("") + cls("ps-metal", box(x - 1.5, y + 0.6, B, 1.6, 9.8, 0.7, { r: 0 })) + box(x, y, B, 11, 11, 2.4, { name: "ps-epoxy", r: 0.3 }) + dots([[x + 2, y + 2, B + 2.5]], 1, "hi") + lines([[[x + 3, y + 7.5, B + 2.5], [x + 8, y + 7.5, B + 2.5]]], "mid"));
for (const y of [42, 57]) add("", [48, y, B, 81, y + 2, 9], box(48, y, B, 33, 1.8, 6.4, { name: "ps-copper", r: 0 }));

// ---------- output capacitors ----------
for (const y of [31, 42.4, 53.8, 65.2]) add("output-capacitors", [87, y - 4.2, B, 95.4, y + 4.2, B + 13], can(91.2, y, 4, B, 12, { sleeve: false, stripe: false, marks: "" }));
for (const x of [102, 114]) for (const y of [31, 43, 55, 67]) add("output-capacitors", [x - 5.2, y - 5.2, B, x + 5.2, y + 5.2, B + 22], can(x, y, 5, B, 21, { marks: "k" }));

// ---------- upright board that makes 5 V and 3.3 V ----------
{
  const y = 9, z = B, o = [box(64, y, z, 60, 1.6, 35, { name: "ps-pcb", r: 0 })], yf = y + 1.6;
  o.push(lines([[[68, yf, z + 4], [68, yf, z + 30], [90, yf, z + 30]], [[96, yf, z + 4], [96, yf, z + 30], [120, yf, z + 30]]], "lo"));
  for (const x of [71, 98]) {
    for (const [a, b] of [[0, 21], [9, 21]]) o.push(box(x + a, yf, z + b, 6.4, 1.8, 6.6, { name: "ps-epoxy", r: 0 }));
    o.push(cls("ps-metal", range(3, (i) => box(x + i * 4.4, yf, z + 30, 2.6, 1.4, 1.8, { r: 0 })).join("")));
    o.push(box(x, yf, z + 5, 13, 7, 13, { name: "ps-ferrite", r: 0.4 }) + line(circle([x + 6.5, yf + 7, z + 11.5], 4.6, "y", 26), "mid", true) + lines([[[x + 3, yf + 7, z + 11.5], [x + 10, yf + 7, z + 11.5]]], "mid"));
  }
  o.push(box(88, yf, z + 21, 5, 1.6, 5, { name: "ps-epoxy", r: 0 }), box(115.6, yf, z + 8, 5, 1.6, 5, { name: "ps-epoxy", r: 0 }));
  add("dc-dc", [64, y, B, 124, y + 9.5, z + 35], o.join(""));
}

// ---------- small signals in front: the supervisor; the comparator and its optocoupler ----------
add("supervisor", [94, 77, B, 112, 91, 5], chip(96, 79.4, B, 14, 8.4, 2.2, 8, { along: "x", leg: 1.7 }));
for (const [x, y] of [[115, 78.6], [115, 81.4], [86, 83], [86, 86]]) smd("supervisor", x, y);
add("feedback-loop", [56, 79, B, 68, 91, 5], chip(58, 81, B, 8, 7, 2, 4, { along: "x", leg: 1.4 }));
add("feedback-loop", [35.6, 77.4, B, 50, 90, 8], chip(38.4, 80, B, 9, 7.4, 4.6, 2, { along: "y", leg: 2.6 }));
for (const [x, y] of [[70, 82], [70, 85], [70, 88]]) smd("feedback-loop", x, y);

// ---------- thick copper bar, upright socket board ----------
add("modular-board", [122, 38, B, 140, 60, 12], cls("ps-copper", box(123, 38, B, 3, 22, 7, { name: "ps-copper", r: 0 }) + box(123, 38, B + 7, 17, 22, 1.4, { name: "ps-copper", r: 0 })) + [42.5, 55.5].map((y) => cls("ps-metal", box(129, y - 2.4, B + 8.4, 4.8, 4.8, 1.4, { r: 2.2 })) + line([[130, y, B + 9.9], [133, y, B + 9.9]], "hi")).join(""));
const MX = 140, MF = 141.6;
add("modular-board", [MX, 1, B, MF, 93, 60], box(MX, 1, B, 1.6, 92, 58, { name: "ps-pcb", r: 0 }) + lines(range(6, (i) => [[MF, 6 + i * 17, B + 4], [MF, 6 + i * 17, B + 54]]), "lo") + dots(range(30, (i) => [MF, 4 + i * 2.95, B + 55]), 0.6, "mid"));
const soc = (ids, y, z, c) => add(ids, [MF, y, z, MF + 6, y + c * 4.2 + 1.6, z + 10], housing(MF, y, z, 5, c * 4.2 + 1.6, 10, c, 2, "x"));
soc("modular-board", 63, 40, 4); soc("modular-board", 6, 14, 4); soc("modular-board", 28, 14, 4);
const plug = (ids, y, z, d, h, l) => add(ids, [MF, y, z, MF + l + 3, y + d, z + h + 2], box(MF, y, z, 5, d, h, { name: "ps-plastic", r: 0.4 }) + box(MF + 5, y + 0.8, z + 0.8, l - 5, d - 1.6, h - 1.6, { name: "ps-plastic", r: 0.8 }) + box(MF + 3, y + d / 2 - 3, z + h, l - 6, 6, 1.6, { name: "ps-plastic", r: 0 }));
plug("atx-cables power-good", 5, 38, 52, 10, 17);
plug("connector-12v2x6", 63, 14, 21, 9, 17);

// ---------- cables ----------
const ATX = [...range(12, (i) => { const y = 9 + i * 4, s = (i - 5.5) * 0.5; return wire(curve([[MF + 17, y, 43], [MF + 24, y + s * 0.4, 41], [MF + 34, y + s, 22], [MF + 44, y + s, 6], [MF + 60, y + s, 3]], 9), 1.7); })];
const cabA = card("atx-cables", ATX.filter((_, i) => i !== 8).join("")) + card("atx-cables power-good", ATX[8]);
const G = [186, 92];
const cabG = card("connector-12v2x6", range(6, (i) => wire(curve([[MF + 17, 66 + i * 3, 18], [MF + 22, 66.6 + i * 3, 16.6], [MF + 28, 74 + i * 3, 7], [MF + 34, 86 + i * 2.9, 4], [G[0], G[1] + 2.4 + i * 3.1, 4]], 9), 1.35)).join("") +
  housing(G[0], G[1], 0, 16, 20.6, 9, 6, 2, "x") + box(G[0] + 4, G[1] + 5, 9, 12, 10.6, 3, { name: "ps-plastic", r: 0 }) + range(4, (i) => { const q = onX(G[0] + 16, G[1] + 6 + i * 2.3, 9.7, G[1] + 7.6 + i * 2.3, 11.3); return face(q, 0) + line(q, "hi", true); }).join(""));

// ---------- five curves above the back edge ----------
const YB = 2, Z0 = 65;
const tr = (id, pts, c = "") => `<path class="iso-line ps-trace ${c}" data-tone="hi" ${id ? `data-trace="${id}"` : ""} d="${poly(pts)}"/>`;
const axis = (a, b) => L(poly([[a, YB, Z0], [b, YB, Z0]]), { tone: "mid" }) + lines([a, (a + b) / 2, b].map((x) => [[x, YB, Z0 - 1.2], [x, YB, Z0 + 1.2]]), "mid");
const fill = (pts) => `<path class="ps-area" d="${poly([[pts[0][0], YB, Z0], ...pts, [pts.at(-1)[0], YB, Z0]], true)}"/>`;
const fn = (a, b, f, n = 60) => range(n + 1, (i) => [a + ((b - a) * i) / n, YB, Z0 + f(i / n)]);
const pl = (list) => list.map(([x, z]) => [x, YB, Z0 + z]);
const c1 = fn(2, 26, (t) => 13 * Math.abs(Math.sin(4 * Math.PI * t))), c2 = fn(31, 53, (t) => 10 + 0.8 * Math.sin(8 * Math.PI * t));
const c3 = pl(range(3).flatMap((i) => { const x = 58 + i * 8; return [[x, 0], [x, 12], [x + 3.4, 12], [x + 3.4, 0]]; }).concat([[82, 0]])), m3 = pl([[58, 5], [82, 5]]);
const c4 = fn(87, 109, (t) => (t < 0.08 ? 0 : t < 0.26 ? 10 * ((t - 0.08) / 0.18) : 10)), p4 = pl([[87, 0], [103, 0], [103.4, 6], [109, 6]]);
const c5 = fn(114, 138, (t) => (t < 0.3 ? 11 : 11 - 3.6 * Math.exp(-(t - 0.3) * 5.5) * Math.min(1, (t - 0.3) * 16))), i5 = pl([[114, 3], [121.2, 3], [121.6, 6.4], [138, 6.4]]);
const traces = card("sync-rectifier", fill(c1) + axis(2, 26) + tr("a", c1)) + card("output-capacitors", fill(c2) + axis(31, 53) + tr("b", c2)) + card("dc-dc", fill(c3) + axis(58, 82) + tr("c", c3) + tr("", m3, "ps-dash")) +
  card("power-good", axis(87, 109) + fill(c4) + tr("", c4) + tr("d", p4, "ps-dash")) + card("load-step", fill(c5) + axis(114, 138) + tr("e", c5) + tr("", i5, "ps-dash"));

const ZW = B + 0.4;
J.write({
  file: "secondary", fig: "Fig 4", title: "Le côté 12 V",
  label: "La moitié basse tension du circuit principal. À gauche, le transformateur et trois lames de cuivre, puis six transistors plats, douze condensateurs, une petite carte debout portant deux bobines, une puce de surveillance, un optocoupleur, et une barre de cuivre épaisse qui rejoint la carte des prises. À droite, le câble de la carte mère et le câble 12V-2x6 de la carte graphique, dont la prise montre ses douze contacts et quatre petits. Au-dessus, cinq courbes.",
  caption: "La moitié basse tension, étalée dans le sens du courant ; la paroi des prises est à droite, sans son capot. Au-dessus, de gauche à droite : les bosses redressées, le 12 V lissé, les impulsions qui font le 5 V (moyenne en pointillé), PWR_OK (pointillé) qui monte après le 12 V, puis le 12 V qui creuse quand le courant (pointillé) double. Schéma sans échelle.",
  body: [traces, board, T.settle(), cabA, cabG, `<circle class="ps-bead" r="3"/>`],
  paths: {
    p15: [[30, 49, B + 9.4], [42.2, 49, B + 9.4], [42.2, 49, ZW], [50, 50.5, B + 2.6], [61, 50.5, B + 2.6], [67, 50.5, B + 2.6], [78, 50.5, B + 2.6], [86, 48, ZW]],
    p16: [[78, 50.5, B + 2.6], [87, 60, ZW], [91.2, 69.2, B + 3], [91.2, 65.2, B + 12.4], [97, 72, ZW], [102, 72, B + 4], [102, 67, B + 21.6], [114, 67, B + 21.6], [120, 66, ZW]],
    p17: [[96, 22, ZW], [84, 18, ZW], [77, 18, B + 6], [77.5, 17.8, B + 12], [84, 17.8, B + 12], [90, 12, B + 24], [104, 17.8, B + 12], [122, 14, ZW], [138, 20, ZW], [MX, 30, 43, "hide"], [MF + 17, 29, 44], [MF + 34, 29, 24], [MF + 60, 29, 4]],
    p18: [[96, 74, ZW], [98, 78, ZW], [103, 83, B + 2.4], [112, 84, ZW], [126, 84, ZW], [132, 78, ZW], [138, 78, ZW], [MX, 60, 43, "hide"], [MF + 17, 41, 44.6], [MF + 34, 42, 24], [MF + 60, 42, 5]],
    p19: [[119, 50, ZW], [124, 60, B + 8.6], [131, 49, B + 8.6], [140, 49, B + 8.6], [MF, 80, 24, "hide"], [MF + 17, 75, 20], [MF + 22, 75, 18], [MF + 28, 83, 9], [MF + 34, 95, 6], [G[0], G[1] + 11, 9], [G[0] + 16, G[1] + 11, 5]],
    p20: [[G[0], G[1] + 11, 9], [MF + 28, 83, 9], [MF + 17, 75, 20], [MF, 80, 24, "hide"], [120, 66, ZW], [114, 72, B + 6], [97, 74, ZW], [84, 79, ZW], [72, 78, ZW], [62, 84, B + 2.2], [56, 84, ZW], [43, 84, B + 4.8], [34, 82, ZW], [24, 86, ZW], [8, 86, ZW]],
  },
  readouts: { p15: "≈ 42 A · ≈ 1 mΩ par transistor", p16: "ondulation < 120 mV", p17: "42 % du temps → 5 V · 28 % → 3,3 V", p18: "PWR_OK après ≈ 100 à 150 ms", p19: "25 A · 6 contacts · ≈ 4 A chacun", p20: "300 → 600 W · 12 V ≥ 11,2 V" },
  anchors: {
    "sync-rectifier": [72, 65, B + 2.6], "output-capacitors": [102, 43, B + 21.6], "dc-dc": [94, 10, B + 35], "atx-cables": [MF + 36, 24, 24],
    supervisor: [103, 83, B + 2.4], "power-good": p4[2], "connector-12v2x6": [G[0] + 10, G[1] + 10, 12], "modular-board": [MF, 72, B + 57],
    "load-step": c5[24], "feedback-loop": [62, 84, B + 2.2],
  },
  extraLive: `
const traces = {}; svg.querySelectorAll("[data-trace]").forEach((p) => { traces[p.dataset.trace] = { p, n: p.getTotalLength() }; });
const bead = svg.querySelector(".ps-bead"), plan = ["a", "b", "c", "d", null, "e"];
let t = 0;
function phaseShow() { t = 0; bead.style.opacity = 0; }
function phaseFrame({ index, dt, calm }) {
  const c = plan[index] && traces[plan[index]];
  if (calm || !c) { bead.style.opacity = 0; return; }
  t = (t + dt / 2.8) % 1;
  const q = c.p.getPointAtLength(c.n * t);
  bead.setAttribute("transform", "translate(" + q.x.toFixed(1) + " " + q.y.toFixed(1) + ")");
  bead.style.opacity = 1;
}`,
  extraCss: T.css + `
.ps-trace{stroke-width:1.3px;stroke:var(--anatomy-hi)}
.ps-dash{stroke-dasharray:3 2.4}
.hwf-card[data-on] .ps-trace{stroke:var(--anatomy-lit);stroke-width:1.8px}
.ps-area{fill:var(--anatomy-faint);opacity:.55}
.hwf-card[data-on] .ps-area{fill:var(--anatomy-lit-shade);opacity:.9}
.ps-bead{fill:var(--anatomy-lit);opacity:0}`,
  en: {
    title: "The 12 V side",
    readouts: { p15: "≈ 42 A · ≈ 1 mΩ per transistor", p16: "ripple < 120 mV", p17: "42% of the time → 5 V · 28% → 3.3 V", p18: "PWR_OK after ≈ 100 to 150 ms", p19: "25 A · 6 contacts · ≈ 4 A each", p20: "300 → 600 W · 12 V ≥ 11.2 V" },
    label: "The low-voltage half of the main circuit board. On the left, the transformer and three copper straps, then six flat transistors, twelve capacitors, a small upright board carrying two coils, a supervisor chip, an optocoupler, and a thick copper bar that joins the socket board. On the right, the motherboard cable and the 12V-2x6 cable of the graphics card, whose plug shows its twelve contacts and four small ones. Above, five curves.",
    caption: "The low-voltage half, spread out along the current; the wall of sockets is on the right, without its metal cover. Above, from left to right: the rectified bumps, the smoothed 12 V, the pulses that make 5 V (average dashed), PWR_OK (dashed) rising after the 12 V, then the 12 V dipping when the current (dashed) doubles. A sketch, not to scale.",
  },
});
