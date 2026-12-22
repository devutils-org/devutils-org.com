// Phase « La chaîne radio » (w10–w15) of the Wi-Fi page journey, drawn with the anatomy skill,
// framed by ../journey.mjs.
// The object: two bare chips on a slice of circuit board, seen under the microscope, for one of the
// two antennas. On the left the front-end chip: antenna switch, low-noise amplifier with its spiral
// coils, power amplifier with its comb transistors. On the right the radio corner of the main chip:
// input coil, two mixers of four crossed transistors, the oscillator and its figure-of-eight coil,
// the filters as fields of capacitors, the adjustable amplifiers, the converters with capacitors in
// proportions 8, 4, 2, 1, and along the front the transmit chain, in the other direction. Over them,
// the signal as a ribbon: fast and faint, fast and strong, slow, then numbers.
// Not to scale between blocks. x: along the reception path; y: toward the viewer.
import { journey } from "../journey.mjs";
import { tools, CSS } from "./parts/kit.js";

const SUB = { x: -22, y: -20, w: 384, d: 160, r: 4 };
// the slice of board: its near right corner is cut off
const EDGE = [[-20, -20], [360, -20], [362, -18], [362, 50], [360, 52], [334, 62], [332, 64], [332, 138], [330, 140], [-20, 140], [-22, 138], [-22, -18]];
const FE = { x: 0, y: 0, w: 92, d: 120, r: 1 }, FZ = 9;
const MC = { x: 124, y: -10, w: 196, d: 140, r: 1 }, MZ = 9;
const RXY = [10, 36]; // I and Q paths
const RXM = 23, TXY = 112;
const PAD = { ant: [6, 56], rx: [86, 22], tx: [86, 98], mrx: [130, 23], mtx: [130, TXY], ref: [250, 124] };

const J = await journey({
  page: "wifi", phase: "radio",
  fit: [[SUB.x, SUB.y, 0], [SUB.x + SUB.w, SUB.y, 24], [SUB.x, SUB.y + SUB.d, -6], [332, SUB.y + SUB.d, -6], [90, -20, 42]],
  azimuth: 56, elevation: 45, height: 520, pad: 12,
});
const { k, P, at, S, L, D, poly, card } = J;
const T = tools(J);
const { range, g, slab, cyl, onX, onY, onZ, fill, shade, line, cable, bend, paint, box, spiral } = T;

const wire = (pts, z, w = 2.2, cls = "tr") => `<path class="wf-${cls}" style="stroke-width:${w * 0.7}px" d="${line(pts, z)}"/>`;
const pad = ([x, y], z) => g("gold", slab({ x: x - 4, y: y - 4, w: 8, d: 8 }, z, 1, "hi", { r: 0.6 }));
const bond = (a, za, b, zb) => { const n = 14; return `<path class="wf-bond" d="${poly(range(n + 1, (i) => { const t = i / n; return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, za + (zb - za) * t + 13 * Math.sin(Math.PI * t) * (1 - t * 0.4)]; }))}"/>`; };
// a coil: a wide flat ribbon of metal
const coil = (cx, cy, r, turns, z, gap = 3.6, w = 2.6) => { const d = k.pathOf(spiral(cx, cy, r, turns, z, gap).map(at)); return `<path class="wf-k0" d="${d}" style="stroke-width:${w * 0.95 + 1}px"/><path class="wf-k1" d="${d}" style="stroke-width:${w * 0.95}px"/>`; };
// a power transistor: fingers between two bars
function comb(x, y, w, d, n, z, h = 2) {
  const out = [fill("soft", onZ(z, x, y, x + w, y + d)), L(onZ(z, x, y, x + w, y + d), { tone: "mid" })], p = w / n;
  out.push(g("metal", slab({ x, y, w, d: 2.4 }, z, h, "hi", { r: 0 })));
  range(n, (i) => out.push(g(i % 2 ? "gold" : "metal", slab({ x: x + i * p + p * 0.22, y: y + 2.4, w: p * 0.56, d: d - 4.8 }, z, h * 0.75, "mid", { r: 0, crease: "none" }))));
  out.push(g("gold", slab({ x, y: y + d - 2.4, w, d: 2.4 }, z, h, "hi", { r: 0 })));
  return out.join("");
}
const caps = (x, y, nx, ny, s, z, gap = 1) => range(ny, (j) => range(nx, (i) => g((i + j) % 2 ? "metal" : "plate", slab({ x: x + i * (s + gap), y: y + j * (s + gap), w: s, d: s }, z, 1.7, "mid", { r: 0, crease: "none" }))).join("")).join("");
// four transistors crossed two by two
function quad(x, y, z) {
  const s = 15, out = [fill("soft", onZ(z, x, y, x + s, y + s)), L(onZ(z, x, y, x + s, y + s), { tone: "hi" })];
  for (const [a, b] of [[0.8, 0.8], [8.6, 0.8], [0.8, 8.6], [8.6, 8.6]]) out.push(g("metal", slab({ x: x + a, y: y + b, w: 5.6, d: 5.6 }, z, 2, "hi", { r: 0.4, crease: "none" })), L(line([[x + a + 1.8, y + b], [x + a + 1.8, y + b + 5.6]], z + 2) + line([[x + a + 3.8, y + b], [x + a + 3.8, y + b + 5.6]], z + 2), { tone: "lo" }));
  out.push(`<path class="wf-cross" d="${line([[x + 3.6, y + 3.6], [x + 11.4, y + 11.4]], z + 2)}${line([[x + 11.4, y + 3.6], [x + 3.6, y + 11.4]], z + 2)}"/>`);
  return out.join("");
}
const amp = (x, y, z, s = 8, dir = 1) => S(k.extrude(dir > 0 ? [[x, y - s / 2], [x + s, y], [x, y + s / 2]] : [[x + s, y - s / 2], [x + s, y + s / 2], [x, y]], z, 2.4, P), { tone: "hi", crease: "mid" });
const logic = (x, y, w, d, z, n = 6) => g("logic", slab({ x, y, w, d }, z, 1, "hi", { r: 0 })) + L(range(n - 1, (i) => line([[x, y + ((i + 1) * d) / n], [x + w, y + ((i + 1) * d) / n]], z + 1)).join(""), { tone: "lo" });

// ---------- the slice of board ----------
function board() {
  const out = [`<path class="iso-halo" d="${k.haloOf({ ...SUB, w: 352 }, -6, 6, P)}"/>`, g("pcb", S(k.extrude(EDGE, -6, 6, P, { convex: false }), { tone: "hi", crease: "mid" }))];
  const w = (pts, ids) => card(ids, `<path class="wf-rf" style="stroke-width:2.8px" d="${line(pts, 0)}"/>`);
  out.push(w([[SUB.x, 56], [-6, 56]], "front-end"), w([[100, 22], [116, 22]], "lna"), w([[100, 98], [116, 108]], "transmit-chain power-amplifier"));
  // solder balls and vias round the chips
  out.push(D([...range(16, (i) => at([-14, 4 + i * 8, 0])), ...range(10, (i) => at([6 + i * 9, 128, 0])), ...range(8, (i) => at([108, -12 + i * 4, 0])), ...range(7, (i) => at([108, 38 + i * 8, 0]))].filter(([, y], i) => i !== 6 && i !== 7), { size: 0.9, tone: "mid" }));
  return out.join("");
}

// ---------- the front-end chip ----------
function frontEnd() {
  const z = FZ, it = [];
  const base = card("wifi-card", slab(FE, 0, FZ, "hi", { r: 1 }) + L(k.sideSeam(FE, 6.5, P, 5), { tone: "lo" }) + L(k.planOutline(k.insetPlan(FE, 2), z, P, 3), { tone: "mid" })) +
    card("front-end", wire([[8, 56], [16, 56]], z, 3) + wire([[31, 44], [36, 40], [36, 26]], z, 3)) + card("lna", wire([[36, 26], [42, 26]], z, 3) + wire([[56, 26], [62, 22], [84, 22]], z, 3)) + card("power-amplifier", wire([[31, 68], [36, 72], [36, 84]], z, 4) + wire([[42, 86], [84, 98]], z, 3));
  for (const p of [[6, 8], [6, 30], [6, 82], [6, 112], [30, 114], [86, 6], [86, 42], [86, 60], [86, 80], [86, 113]]) it.push(box(p[0] - 4, p[1] - 4, z, 8, 8, 1, card("front-end", pad(p, z))));
  it.push(box(2, 52, z, 8, 8, 1, card("front-end", pad(PAD.ant, z))), box(82, 18, z, 8, 8, 1, card("lna", pad(PAD.rx, z))), box(82, 94, z, 8, 8, 1, card("power-amplifier transmit-chain", pad(PAD.tx, z))));
  // the switch: one half toward reception, one toward transmission
  it.push(box(17, 40, z, 14, 14, 2, card("front-end", comb(17, 40, 14, 14, 7, z))), box(17, 58, z, 14, 14, 2, card("front-end", comb(17, 58, 14, 14, 7, z))));
  // the low-noise amplifier: gate coil, source coil, transistor, stacked transistor, load coil
  it.push(box(14, 8, z, 24, 24, 1, card("lna", coil(27, 17, 11.5, 2.6, z + 0.6))));
  it.push(box(42, 20, z, 14, 13, 2, card("lna", comb(42, 20, 14, 12, 8, z))));
  it.push(box(42, 34, z, 14, 13, 1, card("lna", coil(50, 41.5, 6.5, 1.8, z + 0.6, 2.6, 2))));
  it.push(box(58, 4, z, 20, 15, 1, card("lna", coil(69, 11.5, 8.4, 2, z + 0.6, 3))));
  it.push(box(62, 27, z, 14, 13, 2, card("lna", caps(62, 28, 3, 2, 4, z))));
  // the power amplifier: three stages, each wider, right to left, and the output coil
  it.push(box(68, 86, z, 10, 12, 2, card("power-amplifier", comb(70, 84, 8, 12, 5, z))), box(54, 76, z, 14, 22, 2.4, card("power-amplifier", comb(56, 78, 11, 20, 7, z, 2.4))), box(28, 66, z, 26, 38, 3, card("power-amplifier", comb(30, 77, 23, 28, 14, z, 3))));
  it.push(box(36, 52, z, 22, 14, 1, card("power-amplifier", coil(47, 62, 9, 1.7, z + 0.6, 3.4, 3.4))));
  it.push(box(62, 52, z, 14, 20, 2, card("power-amplifier", caps(64, 54, 3, 3, 4, z))));
  return base + paint(it);
}

// ---------- the radio corner of the main chip ----------
const ADX = 262;
function mainChip() {
  const z = MZ, it = [];
  const out = [card("wifi-soc", slab(MC, 0, MZ, "hi", { r: 1 }) + L(k.sideSeam(MC, 6.5, P, 5), { tone: "lo" }))];
  // where the die was cut: its layers on the right face
  out.push(L([3, 6.5, 7.6].map((h) => poly([[MC.x + MC.w, MC.y, h], [MC.x + MC.w, MC.y + MC.d, h]])).join(""), { tone: "lo" }));
  // isolation strip between reception, oscillator and transmission
  for (const y of [51, 95]) out.push(fill("deep", onZ(z, MC.x + 2, y, MC.x + MC.w - 2, y + 2.4)), D(range(38, (i) => at([MC.x + 5 + i * 5, y + 1.2, z])), { size: 0.6, tone: "mid" }));
  const w = (ids, pts, wd = 2.2, cls) => out.push(card(ids, wire(pts, z, wd, cls)));
  w("lna", [[132, 23], [140, 23]], 3);
  w("mixer", [[152, 23], [158, 23], [158, 14], [164, 14]]); w("mixer iq", [[158, 23], [158, 40], [164, 40]]);
  RXY.forEach((y) => { const c = y + 4; w("iq mixer channel-filter", [[179, c], [186, c]]); w("channel-filter gain-control iq", [[220, c], [232, c]]); w("gain-control adc iq", [[250, c], [ADX, c]]); });
  // the local wave, up to the two reception mixers and down to the transmission ones
  w("synthesizer mixer", [[180, 64], [171.5, 64], [171.5, 48]], 2.6, "lo2"); w("synthesizer mixer", [[171.5, 48], [171.5, 21]], 2.6, "lo2"); w("synthesizer transmit-chain", [[190, 84], [190, 104]], 2.6, "lo2");
  w("synthesizer", [[208, 74], [216, 74]]); w("synthesizer", [[238, 74], [246, 74]]); w("synthesizer", [[262, 74], [270, 74]]); w("synthesizer", [[288, 82], [288, 92], [250, 92]]);
  w("transmit-chain", [[132, TXY], [142, TXY]], 3); w("transmit-chain", [[160, TXY], [182, TXY]], 3); w("transmit-chain", [[198, TXY], [212, TXY]]); w("transmit-chain", [[244, TXY], [258, TXY]]);

  it.push(box(126, 19, z, 8, 8, 1, card("lna", pad(PAD.mrx, z))), box(126, TXY - 4, z, 8, 8, 1, card("transmit-chain", pad(PAD.mtx, z))));
  for (const y of [-2, 44, 62, 76, 90]) it.push(box(126, y - 4, z, 8, 8, 1, card("wifi-soc", pad([130, y], z))));
  // second amplifier, inside the chip
  it.push(box(138, 10, z, 14, 26, 1, card("lna", coil(145.5, 9, 7.4, 1.8, z + 0.6, 2.8, 2.2) + comb(140, 19, 12, 9, 6, z))));
  RXY.forEach((y) => {
    const c = y + 4;
    it.push(box(164, c - 7.5, z, 15, 15, 2, card("mixer iq", quad(164, c - 7.5, z))));
    // channel filter: amplifiers and fields of capacitors
    it.push(box(186, c - 11, z, 34, 22, 2.4, card("channel-filter iq", amp(187, c, z, 9) + caps(198, c - 9.5, 4, 4, 4, z))));
    it.push(box(232, c - 6, z, 18, 12, 2.4, card("gain-control iq", amp(232, c, z, 9) + amp(242, c, z, 9) + L(line([[232, c + 7.4], [250, c - 7.4]], z), { tone: "hi", free: true }))));
    // converter: weights 8, 4, 2, 1, 1, comparator, logic
    const parts = []; let x = ADX;
    for (const m of [14, 7, 3.5, 1.8, 1.8]) { parts.push(g(parts.length % 2 ? "metal" : "plate", slab({ x, y: c - 9, w: m, d: 10 }, z, 2, "hi", { r: 0, crease: "none" }))); x += m + 1; }
    it.push(box(ADX, c - 9, z, 34, 18, 2.4, card("adc iq", parts.join("") + range(3, (i) => amp(ADX + 1 + i * 10, c + 6, z, 6)).join(""))));
    it.push(box(300, c - 10, z, 16, 20, 1, card("adc iq", logic(300, c - 9, 16, 19, z, 8))));
  });
  // the oscillator: figure-of-eight coil, switched capacitors; divider, comparator, loop filter
  it.push(box(176, 56, z, 32, 36, 1, card("synthesizer", coil(190, 65, 9, 1.6, z + 0.6, 3.6, 3) + coil(190, 83, 9, 1.6, z + 0.6, 3.6, 3) + comb(204, 70, 6, 9, 4, z))));
  it.push(box(216, 58, z, 22, 34, 2, card("synthesizer", caps(216, 59, 4, 6, 4.2, z))));
  it.push(box(246, 62, z, 16, 24, 1, card("synthesizer", logic(246, 63, 16, 22, z, 7))));
  it.push(box(270, 58, z, 40, 28, 2, card("synthesizer", range(2, (j) => range(7, (i) => g((i + j) % 2 ? "metal" : "plate", slab({ x: 270 + i * 5.4, y: 59 + j * 12.4, w: 4.4, d: 11.2 }, z, 2, "mid", { r: 0, crease: "none" }))).join("")).join(""))));
  // transmission: converter, filter, mixers, driver, from right to left
  it.push(box(142, TXY - 9, z, 18, 18, 2, card("transmit-chain", comb(144, TXY - 8, 15, 16, 8, z))), box(162, TXY - 12, z, 18, 24, 1, card("transmit-chain", coil(171, TXY, 8, 1.8, z + 0.6, 3, 2.4))));
  it.push(box(182, TXY - 7.5, z, 15, 15, 2, card("transmit-chain mixer", quad(182, TXY - 7.5, z))));
  it.push(box(212, TXY - 10, z, 32, 20, 2.4, card("transmit-chain", caps(212, TXY - 9.5, 4, 4, 4, z) + amp(234, TXY, z, 9, -1))));
  it.push(box(258, TXY - 10, z, 58, 20, 2, card("transmit-chain", range(16, (i) => g(i % 2 ? "metal" : "plate", slab({ x: 258 + i * 2.4, y: TXY - 9, w: 1.7, d: 18 }, z, 2, "mid", { r: 0, crease: "none" }))).join("") + logic(300, TXY - 9, 16, 18, z, 7))));
  return out.join("") + paint(it);
}

// ---------- the signal itself ----------
function ribbon(ids, x0, x1, y, z, amp0, amp1, cycles, phase = 0, y1 = y) {
  const N = Math.max(40, Math.round(cycles * 16));
  const p = range(N + 1, (i) => { const t = i / N, a = amp0 + (amp1 - amp0) * t, e = cycles > 5 ? 0.78 + 0.22 * Math.sin(t * 15) : 0.8 + 0.2 * Math.sin(t * 9); return [x0 + (x1 - x0) * t, y + (y1 - y) * t, z + a * e * Math.sin(t * cycles * 2 * Math.PI + phase)]; });
  return card(ids, fill("wave2", poly([...p, [x1, y1, z], [x0, y, z]], true)) + `<path class="wf-wave" d="${poly(p)}"/>`);
}
function samples() {
  // the numbers, as pins standing on the board past the edge of the chip
  const out = [];
  RXY.forEach((y, n) => range(8, (i) => { const x = 326 + i * 4, h = 9 + Math.round(6 * Math.sin(i * 0.8 + n * 1.57)); out.push({ x, y: y + 4, svg: card("adc iq", g("metal", slab({ x, y: y + 2.6, w: 2.2, d: 2.8 }, 0, h, "hi", { r: 0, crease: "none" }))) }); }));
  return out.map((o) => o.svg).join("");
}

const zz = MZ + 2;
J.write({
  file: "radio", fig: "Fig 3", title: "La chaîne radio",
  label: "Deux puces nues sur un morceau de circuit imprimé, vues comme au microscope. La petite, à gauche, est le module d'entrée : un interrupteur, un amplificateur de réception avec ses bobines en spirale, et devant, l'amplificateur de puissance avec ses transistors en peigne. La grande, à droite, est le coin radio de la puce principale : deux mélangeurs, des champs de condensateurs pour les filtres, des amplificateurs, deux convertisseurs, l'oscillateur avec sa bobine en huit, et devant, la chaîne d'émission. Au-dessus, le signal est dessiné comme un ruban : rapide et faible, puis plus fort, puis lent, puis des bâtonnets pour les nombres.",
  caption: "Le chemin d'une seule des deux antennes. Les blocs sont redressés, rangés dans l'ordre du signal et agrandis ; dans une vraie puce, les bobines occupent encore plus de place. Le ruban montre l'allure du signal, sans échelle : l'onde fait en réalité des dizaines d'oscillations pendant une seule des vagues lentes.",
  body: [board(),
    // the ribbons stand along the back edge of the board, each behind the blocks it passes through
    ribbon("lna front-end", -20, 46, -20, 24, 2, 2, 8), ribbon("lna", 52, 156, -20, 24, 12, 12, 13), ribbon("mixer iq channel-filter", 172, 318, -20, 24, 12, 12, 2.6, 1.57), ribbon("mixer iq channel-filter", 172, 318, -20, 24, 12, 12, 2.6),
    frontEnd(), mainChip(), samples(),
    card("lna", bond(PAD.rx, FZ + 1, [101, 22], 0) + bond([115, 22], 0, PAD.mrx, MZ + 1)), card("transmit-chain power-amplifier", bond(PAD.tx, FZ + 1, [101, 98], 0) + bond([115, 108], 0, PAD.mtx, MZ + 1)), card("front-end", bond([-7, 56], 0, PAD.ant, FZ + 1)),],
  paths: {
    w10: [[SUB.x, 56, 0], [6, 56, FZ + 1], [24, 56, zz], [24, 46, zz], [36, 40, FZ], [36, 26, FZ], [49, 26, zz], [62, 22, FZ], [86, 22, FZ + 1], [108, 22, 6], [130, 23, MZ + 1], [146, 23, zz]],
    w11: [[146, 23, zz], [158, 23, MZ], [158, 14, MZ], [171, 14, zz], [186, 14, MZ], [171, 14, zz, "hide"], [158, 23, MZ, "hide"], [158, 40, MZ], [171, 40, zz], [186, 40, MZ]],
    w12: [[262, 74, zz], [246, 74, zz], [226, 74, zz], [190, 65, zz], [171.5, 64, MZ], [171.5, 40, zz], [171.5, 14, zz]],
    w13: [[179, 14, MZ], [206, 14, zz], [232, 14, MZ], [250, 14, zz], [ADX, 14, MZ]],
    w14: [[250, 14, zz], [ADX + 6, 14, zz], [308, 14, zz], [326, 14, 14], [354, 14, 14]],
    w15: [[316, TXY, zz], [258, TXY, zz], [212, TXY, zz], [190, TXY, zz], [152, TXY, zz], [130, TXY, zz], [108, 103, 4], [86, 98, zz], [62, 88, zz], [40, 90, zz], [47, 62, zz], [24, 65, zz], [6, 56, FZ + 1], [SUB.x, 56, 0]],
  },
  readouts: { w10: "× 28 · + 1,9 dB de bruit", w11: "6 185 MHz → 0 ± 80 MHz", w12: "40 MHz × 154,625 = 6 185 MHz", w13: "coupure ≈ 80 MHz · réglé en 8 µs", w14: "4 × 320 M/s × 12 bits ≈ 15,4 Gbit/s", w15: "éteint · ≈ 50 mW quand il parle" },
  holds: { w11: 1.2 },
  anchors: { lna: [49, 26, zz], "front-end": [24, 62, zz], mixer: [171.5, 40, zz], iq: [226, -20, 26], synthesizer: [190, 74, zz], "channel-filter": [208, 12, zz], "gain-control": [246, RXY[1] + 4, zz], adc: [284, 12, zz], "transmit-chain": [225, TXY, zz], "power-amplifier": [41, 92, zz], "wifi-soc": [296, 71, zz] },
  extraCss: CSS + `
.wf-k0,.wf-k1,.wf-tr,.wf-lo2,.wf-rf,.wf-bond,.wf-cross{fill:none;stroke-linejoin:round;stroke-linecap:round;transition:stroke .45s}
.wf-k0,.wf-k1,.wf-tr,.wf-lo2,.wf-rf,.wf-cross{vector-effect:none!important}
.wf-k0{stroke:var(--anatomy-shade-0)}
.wf-k1{stroke:color-mix(in srgb,var(--anatomy-mid) 45%,#d8b36c)}
.wf-tr{stroke:var(--anatomy-lo)}
.wf-lo2{stroke:color-mix(in srgb,var(--anatomy-lo) 60%,#d8b36c)}
.wf-rf{stroke:color-mix(in srgb,var(--anatomy-mid) 50%,#d8b36c);stroke-linecap:butt}
.wf-bond{stroke:#d8b36c;stroke-width:1.3px}
.wf-cross{stroke:var(--anatomy-shade-0);stroke-width:.8px}
.wf-plate .iso-top{fill:var(--anatomy-lo)}
.wf-plate .iso-shade{fill:var(--anatomy-faint)}
.wf-logic .iso-top{fill:var(--anatomy-shade-2)}
.hwf-card[data-on] .wf-k1,.hwf-card[data-on] .wf-bond{stroke:var(--anatomy-lit)}
.hwf-card[data-on] .wf-tr,.hwf-card[data-on] .wf-lo2,.hwf-card[data-on] .wf-rf{stroke:var(--anatomy-lit)}
.hwf-card[data-on] .wf-plate .iso-top,.hwf-card[data-on] .wf-logic .iso-top{fill:var(--anatomy-lit-top)}
.hwf-card[data-on] .wf-metal .iso-top{fill:color-mix(in srgb,var(--anatomy-lit) 45%,var(--anatomy-lit-top))}
.hwf-card[data-on] .wf-plate .iso-shade{fill:var(--anatomy-lit-shade)}
`,
  en: {
    title: "The radio chain",
    label: "Two bare chips on a piece of circuit board, seen as if under a microscope. The small one, on the left, is the front-end module: a switch, a receive amplifier with its spiral coils, and in front, the power amplifier with its comb transistors. The large one, on the right, is the radio corner of the main chip: two mixers, fields of capacitors for the filters, amplifiers, two converters, the oscillator with its figure-of-eight coil, and in front, the transmit chain. Above, the signal is drawn as a ribbon: fast and faint, then stronger, then slow, then sticks for the numbers.",
    caption: "The path of just one of the two antennas. The blocks are straightened, set in the order of the signal and enlarged; in a real chip the coils take up even more room. The ribbon shows the shape of the signal, not to scale: the wave really makes dozens of swings during just one of the slow undulations.",
    readouts: { w10: "× 28 · + 1.9 dB of noise", w11: "6,185 MHz → 0 ± 80 MHz", w12: "40 MHz × 154.625 = 6,185 MHz", w13: "cut-off ≈ 80 MHz · set in 8 µs", w14: "4 × 320 M/s × 12 bits ≈ 15.4 Gbit/s", w15: "off · ≈ 50 mW when it talks" },
  },
});
