// Phase "Across the insulation" (p11-p14) of the power supply page, framed by ../journey.mjs.
// The object: the middle of the main circuit board. Left, the mains side: two transistors on a heatsink, a small
// coil, a capacitor, the controller. Centre, the transformer with a quarter cut away (32 turns of wire near the
// core, four copper foils outside). Right, the 12 V side. A bare strip and a slot separate the two; only the
// transformer and an optocoupler (enlarged, cut open) stand across it.
import { journey } from "../journey.mjs";
import { kit } from "./lib.mjs";

const BX = 156, BY = 112, B = 1.6;
const J = await journey({
  page: "psu", phase: "isolation",
  fit: [[0, BY, 0], [BX, BY, 0], [0, 0, 80], [104, 0, 84], [BX, 0, 0], [-14, 40, 0]],
  azimuth: 62, elevation: 33, width: 760, height: 540, pad: 16,
});
const { k, P, at, S, L, poly, card } = J;
const T = kit(J);
const { range, face, line, lines, dots, onZ, onX, onY, circle, box, rod, curve, wire, can, chip, add, cls } = T;

// ---------- board: two copper worlds and the bare strip between them ----------
const BAR = [81, 93], SLOT = [85.4, 88.6];
const pour = (x0, y0, x1, y1) => `<path class="ps-pour" d="${poly(onZ(B, x0, y0, x1, y1), true)}"/>` + line(onZ(B, x0, y0, x1, y1), "lo", true);
const slot = (y0, y1) => { const q = onZ(B, SLOT[0], y0, SLOT[1], y1); return face(q, 0) + face(onY(y0, SLOT[0], 0.1, SLOT[1], B), 2) + face(onX(SLOT[0], y0, 0.1, y1, B), 1) + line(q, "hi", true); };
const board = `<path class="iso-halo" d="${k.haloOf({ x: 0, y: 0, w: BX, d: BY, r: 2 }, -3, 2, P)}"/>` + box(0, 0, 0, BX, BY, B, { name: "ps-pcb", r: 2 }) +
  pour(4, 24, 46, 34) + pour(4, 38, 12, 64) + pour(42, 40, 78, 70) + pour(16, 72, 78, 76) + pour(96, 6, 152, 30) + pour(96, 34, 152, 72) + pour(96, 86, 126, 96) +
  lines([[[30, 84, B], [40, 84, B], [52, 88, B], [74, 88, B]], [[30, 87, B], [38, 87, B], [50, 92, B], [74, 92, B]], [[18, 80, B], [10, 74, B], [10, 68, B], [14, 34, B]], [[21, 80, B], [21, 70, B], [30, 66, B], [30, 34, B]], [[100, 84, B], [112, 84, B], [116, 80, B]]], "lo") +
  dots([...range(12, (i) => [8 + i * 3, 29, B]), ...range(16, (i) => [100 + i * 3.2, 68, B]), ...range(16, (i) => [100 + i * 3.2, 10, B])], 0.5, "mid") + dots([[4, 4, B], [BX - 4, 4, B], [4, BY - 4, B], [BX - 4, BY - 4, B]], 2, "hi") +
  card("isolation-barrier", `<path class="ps-bare" d="${poly(onZ(B, BAR[0], 0.6, BAR[1], BY - 0.6), true)}"/>` + lines([[[BAR[0], 0.6, B], [BAR[0], BY - 0.6, B]], [[BAR[1], 0.6, B], [BAR[1], BY - 0.6, B]]], "hi") + slot(3, 15) + slot(72, 109));

// ---------- mains side ----------
const inlet = [30, 40].map((y) => wire(curve([[-15, y + 10, 2], [-9, y + 6, 5], [-2, y + 2, 9], [6, y, 9]]), 1.7)).join("");
add("", [3, 26, B, 12, 46, 14], box(3, 26, B, 9, 18, 10, { name: "ps-epoxy", r: 0.6 }) + [30.5, 39.5].map((y) => cls("ps-metal", box(5, y - 2.3, B + 10, 5, 4.6, 0.8, { r: 1 })) + line([[5.8, y, B + 10.9], [9.2, y, B + 10.9]], "hi")).join(""));
add("", [6, 4, B, 48, 16, B + 42], box(6, 13, B, 42, 3, 32, { name: "ps-alu", r: 0 }) + box(6, 4, B + 32, 42, 12, 1.6, { name: "ps-alu", r: 0 }) + range(10, (i) => box(6.8 + i * 4.1, 4, B + 33.6, 1.3, 12, 6, { name: "ps-alu", r: 0, crease: "none" })).join(""));
const pack = (ids, x) => { const y = 16.2, z = B + 6, w = 13, c = [x + w / 2, y + 1.4, z + 16]; add(ids, [x, y, B, x + w, y + 6, z + 20], lines(range(3, (i) => [[x + w / 2 + (i - 1) * 3.4, y + 3, B], [x + w / 2 + (i - 1) * 3.4, y + 3, z]]), "hi") + box(x, y, z, w, 1.4, 19.6, { name: "ps-metal", r: 0 }) + box(x, y + 1.4, z, w, 4, 12, { name: "ps-epoxy", r: 0.2 }) + line(circle(c, 2.2, "y", 18), "hi", true) + line([[c[0] - 1.4, c[1], c[2] - 1.4], [c[0] + 1.4, c[1], c[2] + 1.4]], "mid")); };
pack("half-bridge", 11); pack("half-bridge", 29);
add("llc-controller", [16, 78, B, 32, 92, 5], chip(17, 80, B, 13, 9, 2.4, 8, { along: "x", leg: 1.8 }));
for (const [x, y] of [[36, 78], [41, 78], [46, 78], [8, 82], [8, 87]]) add("llc-controller", [x, y, B, x + 3.4, y + 2, 3], box(x, y, B, 3.4, 1.8, 1.2, { name: "ps-ferrite", r: 0 }) + cls("ps-metal", box(x, y, B, 0.8, 1.8, 1.2, { r: 0 }) + box(x + 2.6, y, B, 0.8, 1.8, 1.2, { r: 0 })));
// the small coil: two ferrite halves, wire in between, a gap drawn as a line
{
  const x = 17, y = 44, z = B;
  add("resonant-tank", [x, y - 1, z, x + 22, y + 21, z + 20], box(x, y + 2, z, 22, 15, 4, { name: "ps-ferrite" }) + box(x, y + 2, z + 4, 4, 15, 10, { name: "ps-ferrite", r: 0 }) + box(x + 4.6, y - 0.6, z + 4.4, 12.8, 20.6, 9.4, { name: "ps-copper", r: 5, steps: 6, inner: range(5, (i) => L(k.sideSeam({ x: x + 4.6, y: y - 0.6, w: 12.8, d: 20.6, r: 5 }, z + 6 + i * 1.7, P, 6), { tone: "hi" })).join("") }) + box(x + 18, y + 2, z + 4, 4, 15, 10, { name: "ps-ferrite", r: 0 }) + box(x, y + 2, z + 14, 22, 15, 4, { name: "ps-ferrite", bevel: 0.6 }));
}
add("resonant-tank", [44, 44, B, 55, 68, B + 21], box(44, 44, B, 10, 23, 19, { name: "ps-plastic", r: 0.8, bevel: 0.8 }) + line(onX(54, 46.4, B + 3, 64.6, B + 16), "lo", true) + lines([[[49, 47, B + 19], [49, 64, B + 19]]], "lo"));

// ---------- the transformer, front right quarter removed ----------
const TX = 87, TY = 42, Z = B + 5; // axis of the core, underside of the core
{
  const o = [], X = (a) => TX + a, Y = (a) => TY + a, H = 40, y = 6, W = 27, D = 11, R = 20.6, E = 21.4; // core height, yoke, half width, half depth, winding extents
  const core = "ps-ferrite";
  o.push(card("transformer", range(5, (i) => lines([[[X(-24), Y(-14 + i * 7), B], [X(-24), Y(-14 + i * 7), Z - 3]], [[X(24), Y(-14 + i * 7), B], [X(24), Y(-14 + i * 7), Z - 3]]], "hi")).join("") + box(X(-27), Y(-20), Z - 3, 54, 42, 3, { name: "ps-epoxy", r: 1 })));
  o.push(card("windings", box(X(-R), Y(-E), Z + y, 2 * R, E - D, H - 2 * y, { name: "ps-sleeve", r: 6, steps: 5 })));
  // back half of the core and its cut face
  o.push(card("ferrite-core transformer", box(X(-W), Y(-D), Z, 2 * W, D, H, { name: core, r: 0.4, bevel: 0.6 }) + cls("ps-cut", face(onY(TY, X(0), Z, X(W), Z + H), 3) + line(onY(TY, X(0), Z, X(W), Z + H), "hi", true))));
  const win = onY(TY, X(8), Z + y, X(21), Z + H - y);
  o.push(card("windings transformer", face(win, 0) + line(win, "hi", true)));
  const sect = (p, q) => { // p(u, z) places a point at distance u from the inner side of the winding
    const s = [];
    for (let c = 0; c < 2; c++) for (let r = 0; r < 16; r++) { const m = p(1.3 + c * 1.8, Z + y + 1.1 + r * 1.72), ring = range(12, (i) => { const t = (i / 12) * 2 * Math.PI; return q(m, 0.78 * Math.cos(t), 0.78 * Math.sin(t)); }); s.push(cls("ps-wirecut", face(ring, "top"))); }
    for (const u of [4.6, 5.2]) s.push(line([p(u, Z + y + 0.4), p(u, Z + H - y - 0.4)], "hi"));
    for (let f = 0; f < 4; f++) { const u = 6.2 + f * 1.55; s.push(cls("ps-foil", face([p(u, Z + y + 1.4), p(u + 0.95, Z + y + 1.4), p(u + 0.95, Z + H - y - 1.4), p(u, Z + H - y - 1.4)], "top"))); }
    return s.join("");
  };
  o.push(card("windings", sect((u, z) => [X(8.2) + u, TY, z], (m, a, b) => [m[0] + a, m[1], m[2] + b])));
  // front left quarter: yokes, leg, wrapped winding, then its cut face
  o.push(card("ferrite-core transformer", box(X(-W), Y(0), Z, W, D, y, { name: core, r: 0 }) + box(X(-W), Y(0), Z + y, 6, D, H - 2 * y, { name: core, r: 0 })));
  const arc = range(9, (i) => { const t = Math.PI / 2 + (i / 8) * (Math.PI / 2); return [X(-R + 9) + 9 * Math.cos(t), Y(E - 9) + 9 * Math.sin(t)]; });
  const ring = [[X(0), Y(0)], [X(0), Y(E)], ...arc, [X(-R), Y(0)]];
  const seam = (z) => L(poly([[X(0), Y(E), z], ...arc.map(([a, b]) => [a, b, z])]), { tone: "lo" });
  o.push(card("windings transformer", cls("ps-tape", S(k.extrude(ring, Z + y, H - 2 * y, P, { convex: true }), { tone: "hi", crease: "none", inner: [7, 14, 21].map((h) => seam(Z + y + h)).join("") }))));
  o.push(card("ferrite-core transformer", box(X(-W), Y(0), Z + H - y, W, D, y, { name: core, r: 0, bevel: 0.6 }) + cls("ps-cut", [onX(TX, Y(0), Z, Y(D), Z + H)].map((q) => face(q, 2) + line(q, "hi", true)).join(""))));
  const w2 = onX(TX, Y(D), Z + y, Y(E), Z + H - y);
  o.push(card("windings", face(w2, 0) + line(w2, "hi", true) + sect((u, z) => [TX, Y(D - 0.6) + u * 0.86, z], (m, a, b) => [m[0], m[1] + a, m[2] + b])));
  // the loop of the magnetic field, on the cut face
  const fl = [[3.6, 3], [24, 3], [24, H - 3], [3.6, H - 3]].map(([a, b]) => [X(a), TY, Z + b]);
  o.push(card("ferrite-core", `<path class="iso-line ps-flux" data-tone="hi" d="${poly(fl, true)}"/>`));
  add("", [X(-W) - 0.4, Y(-E), B, X(W) + 0.4, Y(22), Z + H], o.join(""));
}

// ---------- the optocoupler, front half cut away: light-emitting chip, clear plastic, sensor ----------
{
  const x = 77, y = 76, w = 20, d = 9, z = B + 2.6, h = 11, yc = y + d, o = [];
  o.push(range(2, (i) => cls("ps-metal", box(x - 5.4, y + 1.2 + i * 5, B, 5.4, 1.8, 0.7, { r: 0 }) + box(x - 1.2, y + 1.2 + i * 5, B, 1.2, 1.8, 7, { r: 0 }))).join(""));
  o.push(box(x, y, z, w, d, h, { name: "ps-epoxy", r: 0 }));
  const q = [[x + 2.6, z + 2], [x + w - 2.6, z + 2], [x + w - 2.6, z + h - 2], [x + 2.6, z + h - 2]].map(([a, b]) => [a, yc, b]);
  o.push(cls("ps-clear", face(q, 3)) + line(q, "mid", true));
  const led = [[x, z + 4.6], [x + 6, z + 4.6], [x + 6, z + 5.6], [x, z + 5.6]].map(([a, b]) => [a, yc, b]), sen = led.map(([a, , b]) => [2 * x + w - a, yc, b]);
  o.push(cls("ps-metal", face(led, "top") + face(sen, "top")) + line(led, "hi", true) + line(sen, "hi", true));
  const die = (a) => { const r = onY(yc, a, z + 5.6, a + 2.2, z + 7.2); return cls("ps-foil", face(r, "top")) + line(r, "hi", true); };
  o.push(die(x + 3.4), die(x + w - 5.6));
  o.push(lines(range(3, (i) => [[x + 6.6, yc, z + 5.4 + i * 1.1], [x + 13.4, yc, z + 5.4 + i * 1.1]]), "hi").replace("iso-line", "iso-line ps-light") + lines([[[x + 12.2, yc, z + 5.6], [x + 13.4, yc, z + 6.5], [x + 12.2, yc, z + 7.4]]], "hi"));
  o.push(range(2, (i) => cls("ps-metal", box(x + w, y + 1.2 + i * 5, B + 0.6, 1.2, 1.8, 6.4, { r: 0 }) + box(x + w, y + 1.2 + i * 5, B, 5.4, 1.8, 0.7, { r: 0 }))).join(""));
  add("optocoupler", [x - 5.4, y, B, x + w + 5.4, yc, z + h], o.join(""));
}

// ---------- 12 V side ----------
for (const y of [38, 54]) add("", [118, y, B, 131, y + 12, 6], range(4, (i) => cls("ps-metal", box(129, y + 1 + i * 2.7, B, 2, 1.6, 0.7, { r: 0 }))).join("") + box(118, y, B, 11, 11, 2, { name: "ps-epoxy", r: 0.3 }) + dots([[120, y + 2, B + 2.1]], 1, "hi"));
for (const [x, y] of [[142, 15], [142, 28], [142, 41], [142, 54]]) add("", [x - 5.5, y - 5.5, B, x + 5.5, y + 5.5, B + 20], can(x, y, 5.2, B, 18, { sleeve: false, stripe: false, marks: "y" }));
add("", [112, 78, B, 126, 90, 5], chip(114, 80, B, 8, 6, 2, 4, { along: "x", leg: 1.4 }));
for (const [x, y] of [[103, 88], [107.6, 88], [103, 92]]) add("", [x, y, B, x + 3.4, y + 2, 3], box(x, y, B, 3.4, 1.8, 1.2, { name: "ps-ferrite", r: 0 }) + cls("ps-metal", box(x, y, B, 0.8, 1.8, 1.2, { r: 0 }) + box(x + 2.6, y, B, 0.8, 1.8, 1.2, { r: 0 })));

// ---------- three curves above the back edge ----------
const YB = 2, Z0 = 64;
const tr = (id, pts) => `<path class="iso-line ps-trace" data-tone="hi" ${id ? `data-trace="${id}"` : ""} d="${poly(pts)}"/>`;
const axis = (a, b) => L(poly([[a, YB, Z0], [b, YB, Z0]]), { tone: "mid" }) + lines([a, (a + b) / 2, b].map((x) => [[x, YB, Z0 - 1.2], [x, YB, Z0 + 1.2]]), "mid");
const fill = (pts) => `<path class="ps-area" d="${poly([[pts[0][0], YB, Z0], ...pts, [pts.at(-1)[0], YB, Z0]], true)}"/>`;
const sq = [[8, 0], [8, 13], [15.5, 13], [16.5, 0], [23.5, 0], [24.5, 13], [31.5, 13], [32.5, 0], [39, 0]].map(([x, z]) => [x, YB, Z0 + z]);
const si = range(61, (i) => [47 + (i / 60) * 32, YB, Z0 + 9 * Math.sin((i / 60) * 4 * Math.PI)]);
const vd = range(31, (i) => { const u = i / 30; return [87 + u * 18, YB, Z0 + 13 * (u < 0.35 ? 1 : u > 0.85 ? 0 : 0.5 + 0.5 * Math.cos(((u - 0.35) / 0.5) * Math.PI))]; });
const vg = [[87, 0], [109, 0], [110, 9], [119, 9]].map(([x, z]) => [x, YB, Z0 + z]);
const traces = card("half-bridge", fill(sq) + axis(8, 39) + tr("a", sq)) + card("resonant-tank", fill(si) + axis(47, 79) + tr("b", si)) + card("zero-voltage-switching", fill(vd) + axis(87, 119) + tr("c", vd) + tr("", vg).replace("ps-trace", "ps-trace ps-dash"));

const ZW = B + 0.4;
J.write({
  file: "isolation", fig: "Fig 3", title: "À travers l'isolation",
  label: "Le milieu du circuit principal. À gauche, deux transistors vissés sur un radiateur, une petite bobine, un condensateur en boîte et une puce de commande. Au centre, un transformateur dont un quart est retiré : on voit la ferrite, 32 petits fils ronds près du centre et quatre feuilles de cuivre à l'extérieur. Une bande nue et une fente coupent le circuit en deux. Devant, un optocoupleur ouvert laisse voir la diode, le plastique transparent et le capteur. À droite, quatre condensateurs du côté 12 V.",
  caption: "La frontière entre le secteur (à gauche) et la basse tension (à droite) : une bande sans cuivre, percée d'une fente. Seuls le transformateur, ouvert sur un quart, et l'optocoupleur, agrandi et coupé, l'enjambent. Au-dessus : la tension hachée, le courant arrondi, puis la tension d'un transistor (trait plein) qui tombe à zéro avant l'ordre de fermeture (pointillé).",
  body: [traces, board, inlet, T.settle(), `<circle class="ps-bead" r="3"/>`],
  paths: {
    p11: [[-15, 40, 2], [-2, 32, 9], [7.5, 30.5, B + 12], [12, 28, ZW], [17.5, 22, ZW], [17.5, 22, B + 16], [35.5, 22, B + 16], [35.5, 22, ZW], [30, 32, ZW], [26, 42, ZW]],
    p12: [[26, 42, ZW], [28, 64.6, B + 6], [28, 64.6, B + 13], [40, 58, ZW], [49, 67.4, B + 4], [49, 60, B + 19.4], [49, 48, B + 19.4], [56, 56, ZW], [60, 50, ZW]],
    p13: [[62, 56, ZW], [TX - 14, TY + 21.6, Z + 12], [TX, TY + 14, Z + 20], [TX + 3.6, TY, Z + 20], [TX + 3.6, TY, Z + 37], [TX + 24, TY, Z + 37], [TX + 24, TY, Z + 3], [TX + 3.6, TY, Z + 3], [TX + 3.6, TY, Z + 20], [TX + 17, TY, Z + 20], [TX + 17, TY + 4, Z + 2], [TX + 32, TY + 6, ZW], [123, 44, B + 2.4]],
    p14: [[118, 82, B + 2.4], [106, 80, ZW], [98.4, 78, B + 6], [94, 85, B + 7.6], [83, 85, B + 8.4], [76, 78, B + 6], [70, 78, ZW], [50, 90, ZW], [31, 86, ZW], [24, 85, B + 2.8]],
  },
  readouts: { p11: "≈ 100 000 coupures par seconde", p12: "bobine + condensateur ≈ 100 kHz", p13: "32 spires contre 2 · 200 V → 12,5 V", p14: "≈ 6 à 8 mm sans cuivre" },
  anchors: {
    "half-bridge": [35.5, 18, B + 25], "llc-controller": [24, 84, B + 2.6], "resonant-tank": [28, 53, B + 18], "zero-voltage-switching": vd[10],
    transformer: [TX - 12, TY - 2, Z + 40], "ferrite-core": [TX + 24, TY, Z + 22], windings: [TX, TY + 15, Z + 31],
    "isolation-barrier": [91.5, 108, B], optocoupler: [80, 78, B + 13.8],
  },
  extraLive: `
const traces = {}; svg.querySelectorAll("[data-trace]").forEach((p) => { traces[p.dataset.trace] = { p, n: p.getTotalLength() }; });
const bead = svg.querySelector(".ps-bead"), flux = svg.querySelector(".ps-flux"), light = svg.querySelector(".ps-light"), plan = ["a", ["b", "c"], null, null];
let t = 0;
function phaseShow() { t = 0; bead.style.opacity = 0; flux.style.strokeDashoffset = 0; light.style.opacity = 1; }
function phaseFrame({ index, dt, calm }) {
  if (calm) { bead.style.opacity = 0; return; }
  t += dt;
  if (index === 2) flux.style.strokeDashoffset = (9 * Math.sin(t * 2.6)).toFixed(1);
  if (index === 3) light.style.opacity = (0.55 + 0.45 * Math.sin(t * 5)).toFixed(2);
  const list = plan[index] ? [].concat(plan[index]) : null;
  if (!list) { bead.style.opacity = 0; return; }
  const u = (t / 2.6) % list.length, i = Math.floor(u), { p, n } = traces[list[i]], q = p.getPointAtLength(n * (u - i));
  bead.setAttribute("transform", "translate(" + q.x.toFixed(1) + " " + q.y.toFixed(1) + ")");
  bead.style.opacity = 1;
}`,
  extraCss: T.css + `
.ps-trace{stroke-width:1.3px;stroke:var(--anatomy-hi)}
.ps-dash{stroke-dasharray:3 2.4}
.hwf-card[data-on] .ps-trace{stroke:var(--anatomy-lit);stroke-width:1.8px}
.ps-area{fill:var(--anatomy-faint);opacity:.55}
.hwf-card[data-on] .ps-area{fill:var(--anatomy-lit-shade);opacity:.9}
.ps-bead{fill:var(--anatomy-lit);opacity:0}
.ps-bare{fill:var(--anatomy-lo);opacity:.55}
.hwf-card[data-on] .ps-bare{fill:var(--anatomy-lit-top);opacity:1}
.ps-cut .iso-shade{fill:color-mix(in srgb,var(--anatomy-faint) 60%,var(--anatomy-lo))}
.ps-wirecut .iso-top,.ps-foil .iso-top{fill:var(--anatomy-hi)}
.ps-clear .iso-shade{fill:var(--anatomy-lo)}
.hwf-card[data-on] .ps-cut .iso-shade{fill:var(--anatomy-lit-top)}
.hwf-card[data-on] .ps-wirecut .iso-top,.hwf-card[data-on] .ps-foil .iso-top{fill:var(--anatomy-lit)}
.hwf-card[data-on] .ps-clear .iso-shade{fill:var(--anatomy-lit-top)}
.ps-flux{stroke-dasharray:5 4;stroke-width:1.2px}
.hwf-card[data-on] .ps-flux{stroke:var(--anatomy-lit);stroke-width:1.8px}`,
  en: {
    title: "Across the insulation",
    readouts: { p11: "≈ 100,000 switchings per second", p12: "coil + capacitor ≈ 100 kHz", p13: "32 turns against 2 · 200 V → 12.5 V", p14: "≈ 6 to 8 mm without copper" },
    label: "The middle of the main circuit board. On the left, two transistors screwed to a heatsink, a small coil, a box capacitor and a control chip. In the centre, a transformer with a quarter removed: the ferrite, 32 small round wires near the centre and four copper foils outside are visible. A bare strip and a slot cut the board in two. In front, an opened optocoupler shows its diode, the clear plastic and the sensor. On the right, four capacitors of the 12 V side.",
    caption: "The border between the mains (left) and the low voltage (right): a strip without copper, cut by a slot. Only the transformer, with a quarter removed, and the optocoupler, enlarged and cut open, stand across it. Above: the chopped voltage, the rounded current, then a transistor's voltage (solid line) falling to zero before the order to close (dashed).",
  },
});
