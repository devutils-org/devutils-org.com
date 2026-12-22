// Phase « Dans la puce de conversion » (s11–s15) of the sound card page journey, framed by ../journey.mjs.
// The object: the converter chip on its board, the upper half of its black case removed: lead frame, gold wires
// and the die, whose left and right halves are mirror images. On the right, three metal combs carry the
// same turn of the note at three stages: samples, eight times finer, then the 32-level fringe.
import { journey } from "../journey.mjs";
import { scene } from "./lib/common.mjs";

const K = 128, ZT = 6; // case side, height of the open face
const DIE = { x: 25, y: 25, w: 78, d: 78, r: 0.6 }, ZD = ZT + 3.4;
const CB = { x: 176, w: 122, t: 6, y: [-8, 50, 108] }, U = 1.6, FOOT = 5;

const J = await journey({
  page: "audio", phase: "converter",
  fit: [[-16, 144, -4], [-16, -16, 0], [144, 144, -4], [CB.x + CB.w, CB.y[2] + 12, 0], [CB.x + CB.w, CB.y[0], 46], [CB.x, CB.y[0], 46]],
  azimuth: 60, elevation: 44, width: 760, height: 470, pad: 14,
});
const { k, P, at, L, D, poly, card, write, range, wrap, box, slab, cyl, top, outline, area, extY, onX, onY, painter, smd, CSS } = scene(J);

// ---------- board, tracks, case ----------
const NP = 14, pitch = 8, p0 = (K - (NP - 1) * pitch) / 2, pv = (i) => p0 + i * pitch, LW = 1.7;
const IN = [3, 4, 5], OUT = [2, 4, 9, 11]; // leads: samples at the back, outputs at the front
const PCB = { x: -16, y: -16, w: 160, d: 160, r: 2 };
function board() {
  const fine = [], tin = [];
  for (let i = 0; i < NP; i++) {
    const v = pv(i);
    tin.push(outline(box(v - 2.1, -9, 4.2, 9, 0), 0), outline(box(v - 2.1, K, 4.2, 9, 0), 0), outline(box(-9, v - 2.1, 9, 4.2, 0), 0), outline(box(K, v - 2.1, 9, 4.2, 0), 0));
    if (i % 3 !== 1) fine.push(top([[K + 9, v], [K + 16, v]], 0), top([[-16, v], [-9, v]], 0));
    if (OUT.includes(i)) fine.push(top([[v, K + 9], [v, K + 16]], 0));
  }
  const tr = IN.map((i) => top([[pv(i), -16], [pv(i), -9]], 0)).join("");
  return `<path class="iso-halo" d="${k.haloOf(PCB, -8, 5, P)}"/>` + card("dac-chip", wrap("au-board", slab(PCB, -4, 4, "hi", { steps: 4, crease: "mid" })) + area("tin", tin.join("")) + L(fine.join(""), { tone: "lo" })) + card("i2s-link", `<path class="au-track" d="${tr}"/>`);
}
// one lead: flat on its pad, bent up to the split plane of the case
const lead = (side, i) => {
  const v = pv(i), prof = [[8, 0.3], [4.6, 0.3], [3.4, ZT - 0.6], [0, ZT - 0.6]], s = side === "x" || side === "y" ? 1 : -1, b = s > 0 ? K : 0;
  const pt = (u, z, o) => (side[0] === "x" ? [b + s * u, v + o, z] : [v + o, b + s * u, z]);
  return prof.slice(0, -1).map(([u, z], j) => { const [q, w] = prof[j + 1], d = poly([pt(u, z, -LW), pt(u, z, LW), pt(q, w, LW), pt(q, w, -LW)], true); return `<path class="au-lead${j === 1 ? " b" : ""}" d="${d}"/>`; }).join("");
};
const caseBody = () => {
  const back = range(NP, (i) => IN.includes(i) ? "" : lead("y-", i)).join("") + range(NP, (i) => lead("x-", i)).join("");
  const front = range(NP, (i) => lead("x", i)).join("") + range(NP, (i) => lead("y", i)).join("");
  const plan = { x: 0, y: 0, w: K, d: K, r: 2 };
  return card("dac-chip", back) + card("i2s-link", IN.map((i) => lead("y-", i)).join("")) + card("dac-chip", wrap("au-case", slab(plan, 1, ZT - 1, "hi", { steps: 4, bevel: 0.6 })) + front);
};
// inside the case: lead fingers converge towards the die, the metal plate that carries it
const inner = (v) => 64 + (v - 64) * 0.74;
function frame() {
  const f = (side, i) => {
    const v = pv(i), u = inner(v), a = side[1] === "-" ? 0 : K, b = side[1] === "-" ? 15 : K - 15, m = side[1] === "-" ? 6 : K - 6;
    const q = (along, o) => (side[0] === "x" ? [along, o] : [o, along]);
    return top([q(a, v - LW), q(m, v - LW), q(b, u - 1.3), q(b, u + 1.3), q(m, v + LW), q(a, v + LW)], ZT, true);
  };
  const all = ["x-", "x", "y"].flatMap((s) => range(NP, (i) => f(s, i))).join("") + range(NP, (i) => IN.includes(i) ? "" : f("y-", i)).join("");
  return card("dac-chip", `<path class="au-finger" d="${all}"/>` + wrap("au-metal", slab(box(20, 20, 88, 88, 1.5), ZT, 0.8, "hi", { steps: 3 }))) + card("i2s-link", `<path class="au-finger" d="${IN.map((i) => f("y-", i)).join("")}"/>`);
}

// ---------- the die ----------
const mir = (b) => ({ ...b, x: 128 - b.x - b.w });
const both = (b, fn) => fn(b, 0) + fn(mir(b), 1);
const ZB = ZD + 1; // top of the reliefs
const EL = range(31, (i) => ({ x: 30.6 + (i % 8) * 3.9, y: 74 + Math.floor(i / 8) * 5.2, w: 2.9, d: 3.8, r: 0.2, i }));
const ORDER = range(31, (i) => (i * 12) % 31); // which ones pour first: spread over the bank
function die() {
  const out = [card("dac-chip", wrap("au-die", slab(DIE, ZT + 0.8, ZD - ZT - 0.8, "hi", { steps: 2 })) + L(outline(k.insetPlan(DIE, 3.6), ZD), { tone: "lo" }))];
  // pads all round
  const pads = [];
  for (let i = 0; i < NP; i++) { const v = 64 + (pv(i) - 64) * 0.66; pads.push(outline(box(v - 1, 26, 2, 2, 0), ZD), outline(box(v - 1, 100, 2, 2, 0), ZD), outline(box(26, v - 1, 2, 2, 0), ZD), outline(box(100, v - 1, 2, 2, 0), ZD)); }
  out.push(card("dac-chip", area("goldf", pads.join(""))));
  // receiver of the three signals, in the middle at the back
  out.push(card("i2s-link", wrap("au-metal", slab(box(42, 31, 16, 7), ZD, 1, "hi")) + L(range(5, (i) => top([[44.4 + i * 2.8, 32], [44.4 + i * 2.8, 37]], ZB)).join(""), { tone: "lo" })));
  // digital filter: two memories with their rows and columns, a multiplier between them
  const mem = (b) => wrap("au-light", slab(b, ZD, 1, "hi")) + L(range(9, (i) => top([[b.x + ((i + 1) * b.w) / 10, b.y + 0.7], [b.x + ((i + 1) * b.w) / 10, b.y + b.d - 0.7]], ZB)).join("") + range(4, (i) => top([[b.x + 0.7, b.y + ((i + 1) * b.d) / 5], [b.x + b.w - 0.7, b.y + ((i + 1) * b.d) / 5]], ZB)).join(""), { tone: "lo" });
  out.push(card("digital-filter", mem(box(62, 31, 35, 8)) + both(box(31, 41, 21, 12), mem) + wrap("au-metal", slab(box(54.4, 41, 19.2, 12), ZD, 1, "hi")) + L(range(7, (i) => top([[55.6 + i * 2.4, 42], [57.6 + i * 2.4, 52]], ZB)).join(""), { tone: "mid" })));
  // modulators: a loop engraved in a block, one for each ear
  out.push(card("delta-sigma noise-shaping", both(box(31, 56, 31, 13), (b) => wrap("au-metal", slab(b, ZD, 1, "hi")) + range(3, (i) => L(outline(box(b.x + 2 + i * 9.6, b.y + 2, 7.6, 5.4, 1.4), ZB, 3), { tone: "hi" })).join("") + L(top([[b.x + 28.6, b.y + 7.6], [b.x + 28.6, b.y + 10.6], [b.x + 3, b.y + 10.6], [b.x + 3, b.y + 7.6]], ZB), { tone: "mid" }))));
  // buses going forward
  out.push(L(both({ x: 40, y: 0, w: 0 }, (b) => range(5, (i) => top([[b.x + i * 1.4 - 3, 53], [b.x + i * 1.4 - 3, 56]], ZD) + top([[b.x + i * 1.4 - 3, 69], [b.x + i * 1.4 - 3, 73]], ZD)).join("")), { tone: "mid" }));
  // the 31 elements of each ear, and the rail where they all pour
  out.push(card("switched-elements", both({ x: 0, y: 0, w: 0 }, (_, m) => {
    const els = EL.map((e) => (m ? mir(e) : e)).sort((a, b) => a.y - b.y || a.x - b.x);
    const rail = area("goldf", range(4, (j) => outline(m ? mir(box(30.2, 78.1 + j * 5.2, 31.4, 0.7, 0)) : box(30.2, 78.1 + j * 5.2, 31.4, 0.7, 0), ZD)).join("") + outline(m ? mir(box(61, 73.6, 1, 21, 0)) : box(61, 73.6, 1, 21, 0), ZD));
    return rail + els.map((e) => `<g data-el="${ORDER[e.i]}" class="au-el">` + slab({ x: e.x, y: e.y, w: e.w, d: e.d, r: 0.2 }, ZD, 1.5, "mid", { crease: "lo" }) + `<path class="tap" d="${outline(box(e.x + 0.3, e.y + 0.3, e.w - 0.6, e.d - 0.6, 0.2), ZD + 1.5)}"/></g>`).join("");
  })));
  return out.join("");
}
// gold wires from the die to the fingers
function wires(front) {
  const one = (side, i) => {
    const v = pv(i), a = 64 + (v - 64) * 0.66, b = inner(v), neg = side[1] === "-", da = neg ? 27 : 101, fa = neg ? 12.4 : K - 12.4;
    const q = (al, o, z) => (side[0] === "x" ? [al, o, z] : [o, al, z]);
    return poly(range(11, (t) => { const s = t / 10; return q(da + (fa - da) * s, a + (b - a) * s, ZD + (ZT - ZD) * s + 6 * Math.sin(Math.PI * Math.pow(s, 0.75))); }));
  };
  const w = (cls, list) => `<path class="au-we" d="${list.join("")}"/><path class="au-w" d="${list.join("")}"/>`;
  if (!front) return card("dac-chip", w("", [...range(NP, (i) => one("x-", i)), ...range(NP, (i) => IN.includes(i) ? "" : one("y-", i))])) + card("i2s-link", w("", IN.map((i) => one("y-", i))));
  return card("dac-chip", w("", [...range(NP, (i) => one("x", i)), ...range(NP, (i) => OUT.includes(i) ? "" : one("y", i))])) + card("switched-elements", w("", OUT.map((i) => one("y", i))));
}

// ---------- three combs: one turn of the note ----------
const level = (t) => 15.5 + 7.75 * Math.sin(2 * Math.PI * t);
const fringe = (n) => { let e1 = 0.3, e2 = -0.2; return range(n, (i) => { const u = level((i + 0.5) / n) - 2 * e1 + e2, y = Math.max(0, Math.min(31, Math.round(u))), e = y - u; e2 = e1; e1 = e; return y; }).map((y) => y); };
const COMB = [range(14, (i) => level((i + 0.5) / 14)), range(112, (i) => level((i + 0.5) / 112)), fringe(224)];
const zL = (l) => FOOT + l * U;
function comb(n, ids, mat) {
  const y = CB.y[n], v = COMB[n], w = CB.w / v.length, base = box(CB.x - 3, y - 4, CB.w + 6, CB.t + 8, 1.5);
  const pts = [[CB.x, FOOT]]; v.forEach((l, i) => pts.push([CB.x + i * w, zL(l)], [CB.x + (i + 1) * w, zL(l)])); pts.push([CB.x + CB.w, FOOT]);
  // slots between the teeth, engraved on the face; the finest comb is left plain
  const step = n === 0 ? 1 : n === 1 ? 1 : 0, cuts = step ? range(v.length - 1, (i) => { const x = CB.x + (i + 1) * w; return poly([[x, y + CB.t, FOOT + 5], [x, y + CB.t, zL(Math.min(v[i], v[i + 1])) - 0.4]]); }).join("") : "";
  const slits = n === 2 ? range(v.length - 1, (i) => { const x = CB.x + (i + 1) * w; return poly([[x, y + CB.t, zL(5)], [x, y + CB.t, zL(Math.min(v[i], v[i + 1]))]]); }).join("") : "";
  return card(ids, `<path class="iso-halo" d="${k.haloOf(base, -3, 4, P)}"/>` + wrap("au-metal", slab(base, 0, FOOT, "hi", { steps: 3, bevel: 0.6 })) + wrap(mat, extY(pts, y, y + CB.t, { tone: n === 2 ? "mid" : "hi", crease: n === 0 ? "mid" : "lo" })) + `<path class="au-slit s${n}" d="${cuts || slits}"/>`);
}
const crest = (n, m = 28) => range(m + 1, (i) => { const t = i / m; return [CB.x + CB.w * t, CB.y[n] + CB.t, zL(level(t))]; });

const BODY = [board(), caseBody(), frame(), wires(false), die(), wires(true), comb(0, "i2s-link", "au-light"), comb(1, "digital-filter", "au-light"), comb(2, "delta-sigma noise-shaping", "au-gold")];
const inX = pv(4), out = [pv(4), K + 9, 0.4];
write({
  file: "converter", fig: "Fig 3", title: "Dans la puce de conversion",
  label: "La puce de conversion sur sa carte, la moitié supérieure de son boîtier noir retirée. Des pattes de métal entrent de tous les côtés, reliées par des fils d'or au carré de silicium. Dans ce carré, au fond, les mémoires du filtre ; au milieu, deux modulateurs ; devant, deux groupes de trente et un petits éléments, un par oreille. À droite, trois peignes de métal montrent le même tour d'onde : quatorze larges marches, puis des marches huit fois plus fines, puis une frange serrée.",
  caption: "Le plan du silicium est schématique : chaque fabricant a le sien. À droite, un tour de la note à trois étapes. Une dent du premier peigne vaut huit échantillons ; celles du deuxième sont huit fois plus fines. La frange du troisième compte 224 valeurs sur 32 niveaux, au lieu de 14 000.",
  body: [`<g class="au">`, ...BODY, `</g>`],
  paths: {
    s11: [[inX, -16, 0], [inX, -5, 0.4], [inX, 2, ZT], [64 + (inX - 64) * 0.74, 12, ZT], [64 + (inX - 64) * 0.7, 20, ZD + 5], [64 + (inX - 64) * 0.66, 27, ZD], [50, 34, ZB]],
    s12: crest(1),
    s13: crest(2),
    s14: [[40, 62, ZB], [40, 74, ZD + 1.5], [56, 79, ZD + 1.5], [32, 84, ZD + 1.5], [58, 90, ZD + 1.5], [61.5, 94, ZD]],
    s15: [[61.5, 76, ZD], [61.5, 94.6, ZD], [64 + (pv(4) - 64) * 0.66, 101, ZD], [64 + (pv(4) - 64) * 0.7, 108, ZD + 5], [inner(pv(4)), K - 12.4, ZT], [pv(4), K, ZT], out, [pv(4), K + 16, 0]],
  },
  readouts: { s11: "64 bits par paire, 48 000 fois par seconde", s12: "48 → 384 kHz", s13: "32 niveaux, 6,144 MHz", s14: "niveau 19 : 19 allumés, 12 éteints", s15: "un courant qui monte et descend" },
  holds: { s14: 1.6 },
  anchors: {
    "i2s-link": [inX, -9, 0.3], "dac-chip": [K, 20, ZT], "digital-filter": [CB.x + 34, CB.y[1] + 3, zL(23)], "delta-sigma": [CB.x + 31, CB.y[2] + 3, zL(24)],
    "noise-shaping": [CB.x + 92, CB.y[2] + 6, zL(9)], "switched-elements": [46, 84, ZD + 1.5],
  },
  extraLive: `
const els = [...svg.querySelectorAll('[data-el]')].map((el) => [el, +el.dataset.el]);
let beat = -1, clock = 0, idx = 0;
// level 19: nineteen taps pour; the next beat starts where the last one stopped
function pour(level) { for (const [el, i] of els) el.toggleAttribute('data-off', ((i - beat * 19) % 31 + 31 * 40) % 31 >= level); }
function phaseShow(index) { idx = index; beat = 0; clock = 0; pour(19); }
function phaseFrame({ dt, calm }) {
  if (calm || idx < 3) return;
  clock += dt;
  const b = Math.floor(clock / 0.45) % 1240;
  if (b !== beat) { beat = b; pour(idx === 3 ? 19 : Math.round(15.5 + 7.75 * Math.sin(clock * 1.1))); }
}
`,
  extraCss: `<style>${CSS}
.hwf-figure .au-track{fill:none;stroke:var(--anatomy-mid);stroke-width:3px;transition:stroke .45s}
.hwf-figure .hwf-card[data-on] .au-track{stroke:var(--anatomy-lit)}
.hwf-figure .au-lead{fill:var(--anatomy-mid);stroke:var(--anatomy-shade-1);stroke-width:.4px;transition:fill .45s}
.hwf-figure .au-lead.b{fill:var(--anatomy-lo)}
.hwf-figure .au-finger{fill:color-mix(in srgb,var(--anatomy-top) 30%,var(--anatomy-mid));transition:fill .45s}
.hwf-figure .hwf-card[data-on] :is(.au-lead,.au-finger){fill:color-mix(in srgb,var(--anatomy-lit-top) 45%,var(--anatomy-lit))}
.hwf-figure .au-case .iso-top{fill:var(--anatomy-shade-2)}
.hwf-figure .au-case .iso-shade[data-shade]{fill:var(--anatomy-shade-1)}
.hwf-figure .hwf-card[data-on] .au-case .iso-top{fill:var(--anatomy-lit-shade)}
.hwf-figure .hwf-card[data-on] .au-case .iso-shade[data-shade]{fill:var(--anatomy-lit-shade)}
.hwf-figure .au-die .iso-top{fill:var(--anatomy-top)}
.hwf-figure .hwf-card[data-on] .au-die .iso-top{fill:var(--anatomy-lit-shade)}
.hwf-figure .au-we,.hwf-figure .au-w{fill:none;stroke-linecap:round}
.hwf-figure .au-we{stroke:var(--anatomy-shade-0);stroke-width:1.9px}
.hwf-figure .au-w{stroke:#d8b36c;stroke-width:1.1px;transition:stroke .45s}
.hwf-figure .hwf-card[data-on] .au-w{stroke:var(--anatomy-lit)}
.hwf-figure .au-el .tap{fill:var(--anatomy-hi);transition:fill .2s}
.hwf-figure .au-el[data-off] .tap{fill:var(--anatomy-shade-2)}
.hwf-figure .hwf-card[data-on] .au-el .tap{fill:var(--anatomy-lit)}
.hwf-figure .hwf-card[data-on] .au-el[data-off] .tap{fill:var(--anatomy-shade-1)}
.hwf-figure .au-slit{fill:none;stroke:var(--anatomy-shade-1);stroke-width:.9px}
.hwf-figure .au-slit.s1{stroke-width:.5px}
.hwf-figure .au-slit.s2{stroke-width:.35px}
</style>`,
  en: {
    title: "Inside the converter chip",
    label: "The converter chip on its board, with the upper half of its black case removed. Metal leads come in from every side, joined by gold wires to the square of silicon. In that square, at the back, the filter memories; in the middle, two modulators; in front, two groups of thirty-one small elements, one for each ear. On the right, three metal combs show the same turn of the wave: fourteen wide steps, then steps eight times finer, then a tight fringe.",
    caption: "The layout of the silicon is schematic: every maker has its own. On the right, one turn of the note at three stages. A tooth of the first comb stands for eight samples; those of the second are eight times finer. The fringe of the third has 224 values on 32 levels, instead of 14,000.",
    readouts: { s11: "64 bits per pair, 48,000 times a second", s12: "48 → 384 kHz", s13: "32 levels, 6.144 MHz", s14: "level 19: 19 on, 12 off", s15: "a current that rises and falls" },
  },
});
