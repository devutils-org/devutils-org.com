// Phase « De la broche à la lumière » (n16–n20): three registers of port A as rows of small keys, the two
// transistors of PA5, its bond wire and lead, then R31 and LD2 on the board. Sizes are not to one scale.
import { journey } from "../journey.mjs";
import { tools, box, range, CSS } from "./parts/common.mjs";

const J = await journey({
  page: "nucleo", phase: "pin",
  fit: [[0, 0, 0], [0, 62, 0], [160, 6, 0], [160, 56, 0], [60, 4, 20], [92, 62, 0]],
  azimuth: 58, elevation: 44, width: 760, height: 520, pad: 16,
});
const T = tools(J), { k, P, S, L, D, at, wrap, slab, top, outline, hole, cyl, tube, curve, put, putPlan, ordered, card, poly } = T;
const ZD = 5, ZB = 1.6, floor = []; // top of the silicon, top of the board

// ---------- silicon on its epoxy base, and the piece of board ----------
floor.push(`<path class="iso-halo" d="${k.haloOf(box(0, 0, 92, 62, 1), 0, 2, P)}"/>`, `<path class="iso-halo" d="${k.haloOf(box(94, 6, 66, 50, 1), 0, 1, P)}"/>`);
floor.push(card("stm32-package", wrap("nu-dark", slab(box(0, 0, 92, 62, 1.4), 0, 3.4, "hi", { steps: 4, crease: "lo", bevel: 0.6 })) + wrap("nu-face", slab(box(2.4, 2.4, 83, 57.2, 0.4), 3.4, 1.6, "hi", { crease: "lo" })) + L(outline(box(3.8, 3.8, 80.2, 54.4, 0), ZD), { tone: "faint" })));
{
  const f = [];
  for (let i = 0; i < 6; i++) f.push(top([[108 + i * 4, 6.6], [108 + i * 4, 12 + i], [112 + i * 5, 16 + i]], ZB), top([[106 + i * 4, 55.4], [106 + i * 4, 48 - i], [111 + i * 5, 43 - i]], ZB));
  floor.push(wrap("nu-pcb", slab(box(94, 6, 66, 50, 1.2), 0, ZB, "hi", { steps: 4, crease: "lo" })) + L(f.join(""), { tone: "faint" }) + D(range(6, (i) => i).flatMap((i) => [[108 + i * 4, 6.6], [112 + i * 5, 16 + i], [106 + i * 4, 55.4], [111 + i * 5, 43 - i]]).map(([x, y]) => at([x, y, ZB])), { size: 1, tone: "lo" }));
  for (const [x, y] of [[112, 13], [120, 50], [140, 12], [155, 48]]) floor.push(`<path class="nu-pad" d="${k.ring(x, y, 1.1, ZB, P, 16)}"/>` + hole(k.ring(x, y, 0.55, ZB, P, 14)));
}

// ---------- the registers: 16 columns, bit 15 at the left; pin 5 is column 10 ----------
const X0 = 6, W = 2.55, col = (b) => X0 + (15 - b) * W, cx = col(5) + W / 2;
const tray = (y, d, ids) => putPlan(box(X0 - 1.2, y, 16 * W + 2.2, d, 0.4), ZD, ZD + 1.4, card(ids, wrap("nu-dark", slab(box(X0 - 1.2, y, 16 * W + 2.2, d, 0.4), ZD, 1.4, "hi", { crease: "lo" })) + L(range(3, (i) => top([[col(3 + i * 4) , y + 0.3], [col(3 + i * 4), y + d - 0.3]], ZD + 1.4)).join(""), { tone: "lo", free: true })));
const ZT = ZD + 1.4;
function key(x, y, w, d, name, h = 1.3) {
  const p = box(x, y, w, d, 0.2);
  putPlan(p, ZT + 0.02, ZT + 3.4, card("gpio-port", `<g${name ? ` data-key="${name}"` : ""}>${wrap(name ? "nu-metal" : "nu-face", slab(p, ZT + 0.02, h, "hi", { crease: "none" }))}</g>`));
}
const Y = { moder: 7, bsrrR: 21, bsrrS: 28.4, odr: 44 };
tray(5.4, 9, "gpio-port");
for (let b = 15; b >= 0; b--) for (let j = 1; j >= 0; j--) key(col(b) + 0.15 + (1 - j) * 1.15, Y.moder, 0.98, 5.6, b === 5 ? "m" + j : "");
tray(19.4, 16.6, "gpio-port");
for (let b = 15; b >= 0; b--) key(col(b) + 0.2, Y.bsrrR, 2.1, 5.8, b === 5 ? "r" : "");
for (let b = 15; b >= 0; b--) key(col(b) + 0.2, Y.bsrrS, 2.1, 5.8, b === 5 ? "s" : "");
tray(42.4, 9, "gpio-port");
for (let b = 15; b >= 0; b--) key(col(b) + 0.2, Y.odr, 2.1, 5.8, b === 5 ? "o" : "");
// the wires from BSRR to ODR, column by column, then from ODR and MODER to the gates
floor.push(card("gpio-port", L(range(16, (b) => top([[col(b) + W / 2, 36], [col(b) + W / 2, 42.4]], ZD)).join(""), { tone: "lo" })));
const GP = [[cx, 51.4], [cx, 54.6], [52, 54.6], [52, 33], [54.6, 33]], GN = [[52, 46], [54.6, 46]], GU = [[52, 33], [52, 18], [54.6, 18]], MO = [[cx, 14.4], [cx, 17], [50.4, 17], [50.4, 33], [52, 33]];
floor.push(card("pin-driver gpio-port", L(top(GP, ZD) + top(GN, ZD) + top(GU, ZD), { tone: "mid" })), card("gpio-port", L(top(MO, ZD), { tone: "lo" })));

// ---------- the two rails and the two transistors ----------
const rail = (y, ids) => putPlan(box(53, y, 30, 3.2, 0.3), ZD, ZD + 2.6, card(ids, wrap("nu-metal", slab(box(53, y, 30, 3.2, 0.3), ZD, 2.6, "hi", { crease: "lo" })) + L(range(5, (i) => k.ring(57 + i * 5.4, y + 1.6, 0.7, ZD + 2.6, P, 12)).join(""), { tone: "mid" })));
rail(5, "pin-driver");
rail(54.8, "pin-driver");
// y order: rail, source, gate, drain toward the output strip in the middle
function mos(y0, dir, name) {
  const off = (a, d) => (dir > 0 ? y0 + a : y0 - a - d), well = box(55, off(0, 15), 24, 15, 0.4), WZ = ZD + 1.6;
  putPlan(well, ZD, WZ, card("pin-driver", wrap("nu-dark", slab(well, ZD, 1.6, "hi", { crease: "lo" })) + L(outline(k.insetPlan(well, 0.9), WZ), { tone: "faint", free: true })));
  for (const [a, d] of [[0.8, 3.6], [10.6, 3.6]]) { const p = box(57, off(a, d), 20, d, 0.2); putPlan(p, WZ + 0.02, WZ + 1.8, card("pin-driver", wrap("nu-metal", slab(p, WZ + 0.02, 1.8, "hi", { crease: "none" })) + L(range(6, (i) => outline(box(58.6 + i * 3, p.y + 1.1, 1.4, 1.4, 0), WZ + 1.8)).join(""), { tone: "lo", free: true }))); }
  const ch = box(57.6, off(4.6, 5.8), 18.8, 5.8, 0), g = box(55.6, off(5.2, 4.6), 22.6, 4.6, 0.3);
  putPlan(g, WZ + 0.02, WZ + 5.6, card("pin-driver", `<path class="nu-chan" data-part="${name}-ch" d="${outline(ch, WZ + 0.02)}"/><g data-part="${name}">${wrap("nu-face", slab(g, WZ + 2, 2.2, "hi", { crease: "lo" }))}${L(top([[57.4, g.y + 2.3], [76.4, g.y + 2.3]], WZ + 4.2), { tone: "lo", free: true })}</g>`));
}
mos(9, 1, "p");
mos(54, -1, "n");
const OUT = box(57, 27.8, 27, 7.4, 0.3);
putPlan(OUT, ZD, ZD + 1.6, card("pin-driver", wrap("nu-metal", slab(OUT, ZD, 1.6, "hi", { crease: "lo" })) + L(outline(box(79.4, 29.4, 4, 4.2, 0), ZD + 1.6), { tone: "mid", free: true })));

// ---------- bond wire, lead and its neighbours ----------
const lead = (y, ids) => {
  const prof = [[86.4, 4.6], [97, 4.6], [100, 1.7], [105, 1.7]], w = 4.4, h = 1;
  const segs = prof.slice(0, -1).map(([x0, z0], i) => { const [x1, z1] = prof[i + 1]; return S({ ...k.slabOf(box(Math.min(x0, x1), y, Math.abs(x1 - x0), w, 0), Math.min(z0, z1), h, P, 2, 0) }, { tone: "hi", crease: "none" }); });
  const q = (x, z) => [[x, y, z], [x, y + w, z]], up = (x0, z0, x1, z1) => poly([...q(x0, z0), ...q(x1, z1).reverse()], true);
  const side = (pts) => poly([...pts.map(([x, z]) => [x, y + w, z + h]), ...[...pts].reverse().map(([x, z]) => [x, y + w, z])], true);
  void segs;
  put([86.4, 105, y, y + w, 1.65, 5.7], card(ids, `<g class="nu-lead"><path class="nu-leadside" d="${side(prof)}"/><path class="nu-leadside" d="${poly([[105, y, 1.7], [105, y + w, 1.7], [105, y + w, 2.7], [105, y, 2.7]], true)}"/>${prof.slice(0, -1).map(([x0, z0], i) => `<path class="nu-leadtop" d="${up(x0, z0 + h, prof[i + 1][0], prof[i + 1][1] + h)}"/>`).join("")}</g>` + L(side(prof) + prof.slice(0, -1).map(([x0, z0], i) => up(x0, z0 + h, prof[i + 1][0], prof[i + 1][1] + h)).join(""), { tone: "hi" })));
};
for (const y of [11.3, 20.3, 38.3, 47.3]) lead(y, "stm32-package");
lead(29.3, "pin-limits stm32-package");
const bond = curve([[81.4, 31.5, ZD + 1.7], [82.4, 31.5, 9.4], [85, 31.5, 10.8], [88, 31.5, 8.4], [90, 31.5, 5.8]], 8);
put([80, 86.39, 30.8, 32.2, ZD + 1.62, 12], card("pin-limits stm32-package", tube(bond, 0.34, { tone: "hi", cut: false })));

// ---------- the board side: track, R31, LD2, ground ----------
const TK1 = [[105, 31.5], [118.6, 31.5]], TK2 = [[129.4, 31.5], [136.6, 31.5]], TK3 = [[149.4, 31.5], [153.6, 31.5]];
const wide = (pts) => { const [[a, y], [b]] = pts; return `<path class="nu-copper" d="${outline(box(a, y - 1.1, b - a, 2.2, 0), ZB)}"/>` + L(outline(box(a, y - 1.1, b - a, 2.2, 0), ZB), { tone: "mid" }); };
floor.push(card("user-led", wide(TK1) + wide(TK2) + wide(TK3) + `<path class="nu-copper" d="${k.ring(155.2, 31.5, 2.2, ZB, P, 28)}"/>` + L(k.ring(155.2, 31.5, 2.2, ZB, P, 28), { tone: "mid" }) + hole(k.ring(155.2, 31.5, 1, ZB, P, 20))));
{
  const y = 27.2, d = 8.6, h = 3.8, zt = ZB + h, parts = [[118, 2.4, "nu-metal"], [120.4, 7.2, "nu-dark"], [127.6, 2.4, "nu-metal"]];
  put([118, 130, y, y + d, ZB, zt], card("user-led", parts.map(([x, w, c]) => wrap(c, slab(box(x, y, w, d, 0.1), ZB, h, "hi", { crease: "none" }))).join("") + L(range(3, (i) => top([[122 + i * 2, y + 2.4], [122 + i * 2, y + 6.2]], zt)).join(""), { tone: "mid", free: true })));
}
{
  const p = box(136.2, 26.4, 13.6, 10.2, 0.3), zt = ZB + 2.6, [gx, gy] = at([143, 31.5, zt + 2]);
  const ends = [[136.2, 2.6], [147.2, 2.6]].map(([x, w]) => wrap("nu-metal", slab(box(x, 26.4, w, 10.2, 0.1), ZB, 1.4, "hi", { crease: "none" })));
  putPlan(p, ZB, zt + 4, card("user-led", ends.join("") + wrap("nu-face", slab(box(138, 26.8, 10, 9.4, 0.2), ZB + 0.2, 2.4, "hi", { crease: "lo" })) + wrap("nu-metal", slab(box(142, 30.4, 2.2, 2.2, 0), zt, 0.6, "hi", { crease: "none" }))
    + `<g data-part="glow" style="opacity:0"><circle class="nu-glow" cx="${gx.toFixed(1)}" cy="${gy.toFixed(1)}" r="34"/><circle class="nu-glow" cx="${gx.toFixed(1)}" cy="${gy.toFixed(1)}" r="17"/></g>` + `<g class="nu-lens">${wrap("", S(k.slabOf(box(138.6, 27.4, 8.8, 8.2, 2.4), zt, 3.4, P, 8, 1.6), { tone: "hi", crease: "faint" }))}</g>`));
}

const z = (pts, h) => pts.map(([x, y]) => [x, y, h]), KT = ZT + 1.4;
const toLed = [[81.4, 31.5, ZD + 1.7], ...bond, [97, 31.5, 5.6], [100, 31.5, 2.7], [105, 31.5, 2.7], [118, 31.5, ZB], [118, 31.5, ZB + 3.8], [130, 31.5, ZB + 3.8], [130, 31.5, ZB], [136.6, 31.5, ZB], [138.4, 31.5, ZB + 2.6], [148, 31.5, ZB + 2.6], [149.8, 31.5, ZB], [155.2, 31.5, ZB]];
const PATHS = {
  n16: [[col(15), 10, KT], [cx, 10, KT], ...z(MO, ZD)],
  n17: [[col(15) + 1, Y.bsrrS + 3, KT], [cx, Y.bsrrS + 3, KT], [cx, 36, ZD], [cx, 42.4, ZD], [cx, Y.odr + 3, KT]],
  n18: [[cx, Y.odr + 3, KT], ...z(GP, ZD), [52, 33, ZD, "hide"], [68, 6.6, ZD + 2.6, "hide"], [68, 10, ZD + 3.4], [68, 21.4, ZD + 3.4], [68, 31.5, ZD + 1.6], [81.4, 31.5, ZD + 1.7], ...bond, [97, 31.5, 5.6], [100, 31.5, 2.7], [104, 31.5, 2.7]],
  n19: [[68, 6.6, ZD + 2.6], [68, 10, ZD + 3.4], [68, 21.4, ZD + 3.4], [68, 31.5, ZD + 1.6], ...toLed],
  n20: [[cx, Y.bsrrR + 3, KT], [cx, 36, ZD], [cx, 42.4, ZD], [cx, Y.odr + 3, KT], ...z(GP, ZD).slice(0, 3), [52, 46, ZD], [54.6, 46, ZD], [62, 46, ZD + 5.8]],
};
J.write({
  file: "pin", fig: "Fig 4", title: "PA5, du registre à la LED",
  label: "À gauche, un morceau de silicium porte trois registres, dessinés comme des rangées de seize petites touches : MODER, avec deux touches par broche, BSRR, sur deux rangées, puis ODR. La colonne de la broche 5 ressort. Au milieu, deux transistors, chacun entre un rail d’alimentation et une même bande de sortie. À droite, un fil fin rejoint une patte pliée, posée sur la carte. De là, une piste va à une résistance, à une LED au dôme transparent, puis à la masse. Chaque étape déplace les touches concernées et montre par où passe le courant.",
  caption: "Trois registres et l’étage de sortie d’après RM0368. Les tailles ne sont pas à la même échelle : un transistor réel est des milliers de fois plus petit que la patte.",
  body: [...floor, ordered()],
  paths: PATHS,
  readouts: { n16: "MODER : la paire de la broche 5", n17: "BSRR → ODR : le bit 5 passe à 1", n18: "PA5 : 0 V → ≈ 3,3 V", n19: "(3,3 − 2) ÷ 510 ≈ 2,5 mA", n20: "PA5 : 3,3 V → 0 V" },
  anchors: { "gpio-port": [cx, Y.bsrrS + 3, KT], "pin-driver": [68, 31.5, ZD + 1.6], "user-led": [143, 31.5, ZB + 6], "pin-limits": [94, 31.5, 5.6] },
  extraLive: `
const q = (s) => svg.querySelector(s), down = axisVector(P, [0, 0, -1]);
const keys = Object.fromEntries(["m1", "m0", "r", "s", "o"].map((n) => [n, q('[data-key="' + n + '"]')]));
const gp = q('[data-part="p"]'), gn = q('[data-part="n"]'), cp = q('[data-part="p-ch"]'), cn = q('[data-part="n-ch"]'), glow = q('[data-part="glow"]');
const pos = { m0: 0, m1: 0, r: 0, s: 0, o: 0, p: 0, n: 0, l: 0 };
let t = 0, was = -1;
const move = (g, e) => g.setAttribute("transform", "translate(" + (-down[0] * e).toFixed(2) + " " + (-down[1] * e).toFixed(2) + ")");
function phaseShow() { t = 0; }
function phaseFrame({ index, dt, calm }) {
  if (index !== was) { was = index; t = 0; }
  t += dt;
  const late = calm || t > 1.4, pulse = !calm && t > 0.3 && t < 1.2;
  // a raised key is a 1; BSRR keeps nothing, so its key falls back
  const bit = (index === 1 && late) || index === 2 || index === 3 || (index === 4 && !late) ? 1 : 0;
  const goal = { m1: 0, m0: index > 0 || late ? 1 : 0, s: index === 1 && (pulse || calm) ? 1 : 0, r: index === 4 && (pulse || calm) ? 1 : 0, o: bit, p: bit, n: index > 0 && !bit ? 1 : 0, l: bit };
  for (const n in pos) pos[n] = calm ? goal[n] : pos[n] + (goal[n] - pos[n]) * Math.min(1, dt * 7);
  for (const n in keys) move(keys[n], pos[n] * 2);
  move(gp, -pos.p * 1.5);
  move(gn, -pos.n * 1.5);
  cp.style.opacity = pos.p.toFixed(2);
  cn.style.opacity = pos.n.toFixed(2);
  glow.style.opacity = pos.l.toFixed(2);
}
`,
  extraCss: CSS + `<style>
.hwf-figure .nu-copper{fill:color-mix(in srgb,var(--anatomy-shade-3) 60%,var(--anatomy-mid))}
.hwf-figure .nu-chan{fill:var(--anatomy-lit)}
.hwf-figure .nu-leadtop{fill:color-mix(in srgb,var(--anatomy-top) 66%,var(--anatomy-hi))}
.hwf-figure .nu-leadside{fill:var(--anatomy-shade-3)}
.hwf-figure .nu-lens{opacity:.72}
.hwf-figure .hwf-card[data-on] .nu-leadtop{fill:color-mix(in srgb,var(--anatomy-lit-top) 70%,var(--anatomy-lit))}
.hwf-figure .hwf-card[data-on] .nu-copper{fill:color-mix(in srgb,var(--anatomy-lit-top) 60%,var(--anatomy-lit))}
.hwf-figure .hwf-card[data-on] [data-key] .iso-top{fill:var(--anatomy-lit)}
</style>`,
  en: {
    title: "PA5, from the register to the LED",
    readouts: { n16: "MODER: the pair of pin 5", n17: "BSRR → ODR: bit 5 goes to 1", n18: "PA5: 0 V → ≈ 3.3 V", n19: "(3.3 − 2) ÷ 510 ≈ 2.5 mA", n20: "PA5: 3.3 V → 0 V" },
    label: "On the left, a piece of silicon carries three registers, drawn as rows of sixteen small keys: MODER, with two keys per pin, BSRR, on two rows, then ODR. The column of pin 5 stands out. In the middle, two transistors, each between a supply rail and one shared output strip. On the right, a thin wire reaches a bent lead resting on the board. From there a track goes to a resistor, to an LED with a clear dome, then to ground. Each step moves the keys concerned and shows where the current runs.",
    caption: "Three registers and the output stage from RM0368. Sizes are not to one scale: a real transistor is thousands of times smaller than the lead.",
  },
});
