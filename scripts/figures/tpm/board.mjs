// Phase « Une petite puce sur la carte mère » (t01–t05) of the security chip page, framed by ../journey.mjs.
// The object: the lower part of a desktop motherboard. At the back the processor in its socket, memory slots
// and power coils; the chipset without its heatsink; in front the SSD, the firmware chip and the TPM, joined by
// a bundle of copper tracks; on a cable, the power button. The TPM and the firmware chip are drawn about twice their size.
import { journey } from "../journey.mjs";
import { kitOf, range, spread, CSS } from "./parts/lib.mjs";

const W = 160, D = 124, T = 4; // x runs to the front right, y to the front left
const J = await journey({
  page: "tpm", phase: "board",
  fit: [[0, D, -4], [W, D, -4], [W, 0, -4], [W + 24, 62, -4], [0, 0, 16]],
  azimuth: 47, elevation: 38, height: 510, pad: 10,
});
const { k, P, at, L, poly, card } = J;
const K = kitOf(J);
const { box, cyl, onX, onY, onZ, fill, seg, ring, dots, tube, paint } = K;
const items = [];
const put = (b, svg) => items.push({ b, svg });

// ---------- the board ----------
const pcb = () => {
  const plan = { x: 0, y: 0, w: W, d: D, r: 3 };
  const out = [`<path class="iso-halo" d="${k.haloOf(plan, -6, 8, P)}"/>`];
  out.push(`<g class="m-pcb">${J.S(k.slabOf(plan, 0, T, P, 6), { tone: "hi", crease: "mid" })}</g>`);
  out.push(L([1.4, 2.6].map((z) => k.sideSeam(plan, z, P, 6)).join(""), { tone: "lo" }));
  // fine tracks: memory to processor, processor to chipset, chipset to the edge
  const t = [];
  for (const i of range(16)) t.push(seg([22 + i * 2.1, 13, T], [22 + i * 2.1, 24, T]));
  for (const i of range(9)) t.push(seg([62, 30 + i * 2, T], [72 + i * 0.6, 30 + i * 2, T], [80, 26 + i * 2.2, T], [92, 26 + i * 2.2, T]));
  for (const i of range(7)) t.push(seg([122, 26 + i * 2.4, T], [134, 26 + i * 2.4, T], [140 + i, 20 + i * 2.4, T], [W - 8, 20 + i * 2.4, T]));
  for (const i of range(8)) t.push(seg([94 + i, 50, T], [94 + i, 56 + i, T], [86 - (7 - i) * 0.6, 64 + i * 1.6, T], [86, 82, T]));
  out.push(L(t.join(""), { tone: "faint" }));
  const v = [];
  for (const [x, y, n, m] of [[64, 14, 8, 3], [128, 56, 5, 2], [70, 40, 4, 3], [14, 74, 7, 2], [140, 104, 4, 3], [104, 110, 6, 2]]) for (const i of range(n)) for (const j of range(m)) v.push([x + i * 2.6, y + j * 2.6, T]);
  out.push(dots(v, 0.7, "lo"));
  for (const [x, y] of [[6, 6], [W - 7, 7], [7, D - 7], [W - 7, D - 7]]) out.push(fill("mid", ring(x, y, 4, T)), fill("deep", ring(x, y, 2.3, T)), L(ring(x, y, 4, T), { tone: "mid" }));
  return out.join("");
};

// ---------- back: memory slots, power coils, processor ----------
for (const y of [4, 11]) put([14, y, T, 96, y + 4.4, T + 9], box(14, y, T, 96, y + 4.4, T + 7, { m: "dark", tone: "hi", crease: "mid", inner: fill("deep", onZ(T + 7, 18, 92, y + 1.4, y + 3)) }) + box(14, y, T, 18, y + 4.4, T + 9, { m: "metal", tone: "hi" }) + box(92, y, T, 96, y + 4.4, T + 9, { m: "metal", tone: "hi" }));
for (const y of spread(6, 24, 60)) put([3, y - 3, T, 10, y + 3, T + 6], box(3, y - 3, T, 10, y + 3, T + 6, { m: "metal", tone: "hi", crease: "mid", r: 0.8 }) + L(seg([4.6, y, T + 6], [8.4, y, T + 6]), { tone: "lo" }));
{
  const x = 16, y = 22, s = 44, z = T;
  const out = [box(x, y, z, x + s, y + s, z + 4, { m: "metal", tone: "hi", crease: "mid", r: 2 })];
  out.push(box(x + 5, y + 5, z + 4, x + s - 5, y + s - 5, z + 5.4, { m: "sub", tone: "mid", crease: "mid" }));
  out.push(box(x + 9, y + 9, z + 5.4, x + s - 9, y + s - 9, z + 9, { m: "bright", tone: "hi", crease: "hi", r: 3, bevel: 0.8 }));
  out.push(L(seg([x + 14, y + 30, z + 9], [x + 24, y + 30, z + 9]) + seg([x + 14, y + 27, z + 9], [x + 29, y + 27, z + 9]), { tone: "lo" }), fill("gold", poly([[x + 6, y + s - 6, z + 5.4], [x + 8.6, y + s - 6, z + 5.4], [x + 6, y + s - 8.6, z + 5.4]], true)));
  out.push(dots([[x + 3, y + 3, z + 4], [x + s - 3, y + 3, z + 4], [x + 3, y + s - 3, z + 4], [x + s - 3, y + s - 3, z + 4]], 2, "mid"));
  put([x, y, z, x + s, y + s, z + 9], card("root-of-measurement", out.join("")));
}
// ---------- the chipset: package, bare silicon, and its small security core ----------
const CH = { x: 94, y: 24, s: 26 }, CZ = T + 3.4;
{
  const { x, y, s } = CH;
  const die = [x + 6, y + 6, CZ, x + s - 6, y + s - 6, CZ + 2.6], zt = die[5];
  const bl = [[die[0] + 1, die[1] + 1, die[0] + 8, die[1] + 6], [die[0] + 9, die[1] + 1, die[3] - 1, die[1] + 8], [die[0] + 1, die[1] + 7, die[0] + 6, die[4] - 1], [die[0] + 7, die[1] + 9, die[3] - 1, die[4] - 1]];
  put([x, y, T, x + s, y + s, zt], card("firmware-tpm", box(x, y, T, x + s, y + s, CZ, { m: "sub", tone: "hi", crease: "mid", r: 0.6 }) + dots([...spread(9, x + 2.6, x + s - 2.6).flatMap((u) => [[u, y + 2.6, CZ], [u, y + s - 2.6, CZ]]), ...spread(7, y + 5, y + s - 5).flatMap((u) => [[x + 2.6, u, CZ], [x + s - 2.6, u, CZ]])], 0.9, "mid")
    + box(...die, { m: "si2", tone: "hi", crease: "hi" }) + L(bl.map(([a, b, c, d]) => onZ(zt, a, c, b, d)).join(""), { tone: "lo" }) + fill("gold", onZ(zt, ...[bl[0][0], bl[0][2]], ...[bl[0][1], bl[0][3]])) + L(onZ(zt, bl[0][0], bl[0][2], bl[0][1], bl[0][3]), { tone: "hi" })));
}
// ---------- the SSD on its slot ----------
const SS = { x0: 10, x1: 92, y0: 86, y1: 110, z: T + 4 };
{
  const { x0, x1, y0, y1, z } = SS, zt = z + 1.6;
  put([x1 - 1, y0 - 3, T, x1 + 7, y1 + 3, T + 8], box(x1 - 1, y0 - 3, T, x1 + 7, y1 + 3, T + 8, { m: "dark", tone: "hi", crease: "mid" }) + L(range(16).map((i) => seg([x1 + 2, y0 + i * 1.6, T + 8], [x1 + 6, y0 + i * 1.6, T + 8])).join(""), { tone: "lo" }));
  put([x0 - 2, (y0 + y1) / 2 - 4, T, x0 + 4, (y0 + y1) / 2 + 4, z], cyl(x0 + 1.5, (y0 + y1) / 2, 3.4, T, z, { m: "metal", tone: "hi" }));
  const s = [box(x0, y0, z, x1 - 1, y1, zt, { m: "pcb", tone: "hi", crease: "hi", r: 0.8 })];
  s.push(L(range(11).map((i) => seg([x1 - 10, y0 + 2 + i * 2, zt], [x1 - 2, y0 + 2 + i * 2, zt])).join(""), { tone: "lo" }));
  s.push(fill("hi", ring(x0 + 1.5, (y0 + y1) / 2, 3, zt)), L(seg([x0 + 0.2, (y0 + y1) / 2, zt], [x0 + 2.8, (y0 + y1) / 2, zt]), { tone: "faint" }));
  const chip = (a, b, c, d, h, m) => box(a, b, zt, c, d, zt + h, { m, tone: "hi", crease: "mid", r: 0.4 });
  s.push(chip(x0 + 7, y0 + 3, x0 + 27, y1 - 3, 3, "dark"), chip(x0 + 30, y0 + 3, x0 + 50, y1 - 3, 3, "dark"));
  s.push(chip(x0 + 54, y0 + 7, x0 + 66, y1 - 5, 2.6, "metal"));
  for (const u of [y0 + 3, y1 - 3.6]) s.push(chip(x0 + 55, u - 0.8, x0 + 58, u + 1, 1, "bright"), chip(x0 + 61, u - 0.8, x0 + 64, u + 1, 1, "bright"));
  s.push(L([x0 + 7, x0 + 54].map((a) => ring(a + 2.4, y1 - (a > 40 ? 7 : 5.4), 0.8, zt + (a > 40 ? 2.6 : 3), 12)).join(""), { tone: "mid" }));
  put([x0, y0, z, x1 - 1, y1, zt + 3], card("encrypted-volume", s.join(""))
    // the sealed envelope: a small folded sheet with its seal, laid on the first memory chip
    + card("sealed-blob", (() => { const a = x0 + 32.5, b = x0 + 47.5, c = y0 + 6.5, d = y1 - 6.5, h = zt + 3; const m = [(a + b) / 2, (c + d) / 2 + 0.6];
      return box(a, c, h, b, d, h + 0.9, { m: "bright", tone: "hi", crease: "hi" }) + L(poly([[a, c, h + 0.9], [...m, h + 0.9], [b, c, h + 0.9]]) + seg([a, d, h + 0.9], [m[0] - 2, m[1] - 1, h + 0.9]) + seg([b, d, h + 0.9], [m[0] + 2, m[1] - 1, h + 0.9]), { tone: "faint" }) + cyl(m[0], m[1], 2, h + 0.9, h + 1.6, { m: "copper", tone: "hi" }); })()));
}
// ---------- the firmware chip: eight legs ----------
const FL = { x0: 126, x1: 142, y0: 58, y1: 70 };
{
  const { x0, x1, y0, y1 } = FL, o = [];
  for (const x of spread(4, x0 + 2.4, x1 - 2.4)) o.push(box(x - 0.9, y0 - 2.6, T, x + 0.9, y0, T + 1.2, { m: "bright", tone: "hi", crease: "none" }));
  o.push(box(x0, y0, T + 0.6, x1, y1, T + 5.4, { m: "dark", tone: "hi", crease: "mid", bevel: 0.5 }));
  for (const x of spread(4, x0 + 2.4, x1 - 2.4)) o.push(box(x - 0.9, y1, T, x + 0.9, y1 + 2.6, T + 1.2, { m: "bright", tone: "hi", crease: "none" }));
  o.push(L(ring(x0 + 2.6, y1 - 2.8, 1, T + 5.4, 14) + seg([x0 + 5, y0 + 4, T + 5.4], [x1 - 3, y0 + 4, T + 5.4]) + seg([x0 + 5, y0 + 6.4, T + 5.4], [x1 - 6, y0 + 6.4, T + 5.4]), { tone: "mid" }));
  put([x0, y0 - 2.6, T, x1, y1 + 2.6, T + 5.4], card("firmware-flash", o.join("")));
}
// ---------- the TPM: a flat square, its contacts flush with its edges ----------
const TP = { x: 120, y: 88, s: 20 }, TZ = T + 4.4;
{
  const { x, y, s } = TP;
  const side = (f, c) => spread(8, c + 2.4, c + s - 2.4).map(f).join("");
  const o = [fill("gold", side((u) => onZ(T + 0.1, x - 2, x, u - 0.7, u + 0.7), y) + side((u) => onZ(T + 0.1, u - 0.7, u + 0.7, y - 2, y), x) + side((u) => onZ(T + 0.1, x + s, x + s + 2, u - 0.7, u + 0.7), y) + side((u) => onZ(T + 0.1, u - 0.7, u + 0.7, y + s, y + s + 2), x))];
  o.push(box(x, y, T, x + s, y + s, TZ, { m: "dark", tone: "hi", crease: "hi", inner: fill("gold", side((u) => onX(x + s, u - 0.7, u + 0.7, T, T + 1.4), y) + side((u) => onY(y + s, u - 0.7, u + 0.7, T, T + 1.4), x)) }));
  const m = [x + s / 2, y + s / 2];
  // laser marking: a keyhole, the maker's dot
  o.push(L(ring(x + 3, y + s - 3, 1.1, TZ, 16) + ring(m[0], m[1] - 1.6, 2.6, TZ) + poly([[m[0] - 1.2, m[1] + 0.8, TZ], [m[0] - 2, m[1] + 6, TZ], [m[0] + 2, m[1] + 6, TZ], [m[0] + 1.2, m[1] + 0.8, TZ]]), { tone: "hi" }));
  put([x - 2, y - 2, T, x + s + 2, y + s + 2, TZ], card("discrete-tpm", o.join("")));
}
// ---------- small things: battery, sequencer chip, connectors, capacitors ----------
put([66, 62, T, 84, 80, T + 6], cyl(75, 71, 9, T, T + 2.4, { m: "dark", tone: "hi" }) + cyl(75, 71, 8, T + 2.4, T + 5, { m: "bright", tone: "hi", crease: "hi", inner: L(ring(75, 71, 6, T + 5) + seg([72.6, 71, T + 5], [77.4, 71, T + 5]) + seg([75, 68.6, T + 5], [75, 73.4, T + 5]), { tone: "lo" }) }));
for (const y of [6, 17, 28, 39]) put([W - 12, y, T, W + 2, y + 9, T + 7], box(W - 12, y, T, W + 2, y + 9, T + 7, { m: "dark", tone: "hi", crease: "mid", inner: fill("deep", onX(W + 2, y + 1.4, y + 7.6, T + 1.6, T + 5)) + L(onX(W + 2, y + 1.4, y + 7.6, T + 1.6, T + 5), { tone: "mid" }) }));
for (const [x, y] of [[104, 8], [111, 8], [118, 8], [125, 8], [64, 50], [70, 50], [14, 72], [22, 72], [30, 72], [46, 74], [54, 74]]) put([x - 2.6, y - 2.6, T, x + 2.6, y + 2.6, T + 6], cyl(x, y, 2.6, T, T + 6, { m: "metal", tone: "hi", crease: "mid", steps: 18 }) + fill("dark", k.pathOf(range(9).map((i) => { const a = 0.3 + (i / 8) * 1.4; return at([x + 2.6 * Math.cos(a), y + 2.6 * Math.sin(a), T + 6]); }), true)));
for (const [x, y] of [[122, 52], [128, 52], [146, 58], [146, 63], [116, 108], [112, 100], [112, 106], [146, 92], [146, 97], [100, 112], [106, 116], [124, 116], [131, 116]]) put([x, y, T, x + 3.4, y + 2, T + 1.4], box(x, y, T, x + 3.4, y + 2, T + 1.4, { m: "bright", tone: "mid", crease: "none", inner: fill("dark", onZ(T + 1.4, x + 0.9, x + 2.5, y, y + 2)) }));

// ---------- the tracks between chipset, firmware chip and TPM ----------
const lane = (i) => 102 + i * 2.2;
const spi = () => {
  const g = [];
  for (const i of range(4)) {
    const x = lane(i), y = TP.y + 3 + i * 2.7;
    g.push(seg([x, CH.y + CH.s, T], [x, y, T], [TP.x - 1, y, T]));
    const yb = 73.4 + i * 1.7, xl = FL.x0 + 2.4 + (3 - i) * 3.7;
    g.push(seg([x, yb, T], [xl, yb, T], [xl, FL.y1 + 2, T]));
  }
  return card("spi-bus", `<path class="tb-spi" d="${g.join("")}"/>` + dots(range(4).map((i) => [lane(i), 73.4 + i * 1.7, T]), 1.7, "gold"));
};
// ---------- the shared reset: button, cable, header, and one track to the three chips ----------
const HX = 151, HY = 74;
const RST = [[HX, HY + 2, T], [HX, 82, T], [90, 82, T], [90, 66, T], [62, 66, T], [62, 62, T], [60, 62, T]];
const reset = () => card("platform-reset", `<path class="tb-rst" d="${poly(RST)}${seg([90, 66, T], [90, 40, T], [CH.x, 40, T])}${seg([134, 82, T], [134, TP.y - 1, T])}"/>` + dots([[90, 66, T], [134, 82, T]], 1.8, "gold"));
put([HX - 3, HY - 6, T, HX + 3, HY + 2, T + 8], card("platform-reset", box(HX - 3, HY - 6, T, HX + 3, HY + 2, T + 3, { m: "dark", tone: "hi", crease: "mid" }) + [[HX - 1.4, HY - 4], [HX + 1.4, HY - 4], [HX - 1.4, HY], [HX + 1.4, HY]].map(([x, y]) => box(x - 0.6, y - 0.6, T + 3, x + 0.6, y + 0.6, T + 8, { m: "gold", tone: "hi", crease: "none" })).join("")));
const BT = [W + 16, 62];
const button = () => card("platform-reset", tube([[HX, HY - 3, T + 8], [HX + 2, HY - 3, T + 14], [W + 6, 72, 12], [W + 12, 70, 0], [BT[0], BT[1] + 6, -1]], 3.4, "hose")
  + box(BT[0] - 9, BT[1] - 9, -6, BT[0] + 9, BT[1] + 9, 0, { m: "metal", tone: "hi", crease: "mid", r: 3 }) + cyl(...BT, 6.4, 0, 1.6, { m: "dark", tone: "hi" }) + cyl(...BT, 5.2, 1.6, 4, { m: "bright", tone: "hi", crease: "hi" })
  + `<path class="tb-pow" d="${k.pathOf(range(19).map((i) => { const a = -Math.PI * 0.75 + 0.55 + (i / 18) * (2 * Math.PI - 1.1); return at([BT[0] + 2.7 * Math.cos(a), BT[1] + 2.7 * Math.sin(a), 4]); }))}${seg([BT[0] - 0.4, BT[1] - 0.4, 4], [BT[0] - 2.4, BT[1] - 2.4, 4])}"/>`);

const Zt = T + 9, fl = [(FL.x0 + FL.x1) / 2, (FL.y0 + FL.y1) / 2, T + 5.4], tp = [TP.x + TP.s / 2, TP.y + TP.s / 2, TZ];
const up = (i) => [[TP.x - 1, TP.y + 3 + i * 2.7, T], [lane(i), TP.y + 3 + i * 2.7, T], [lane(i), CH.y + CH.s, T]];
J.write({
  file: "board", fig: "Fig 1", title: "Une petite puce sur la carte mère",
  label: "Le bas d'une carte mère de bureau. Au fond, le processeur dans son support, deux connecteurs de mémoire et des bobines. À droite, le chipset sans son radiateur. Devant à gauche, un SSD M.2 sur lequel est posée une petite enveloppe à sceau. Devant à droite, la puce du firmware à huit pattes et le TPM, un carré noir marqué d'une serrure, reliés au chipset par quatre pistes de cuivre. Un bouton de mise en marche est branché par un câble.",
  caption: "Le bas d'une carte mère de bureau. Le TPM et la puce du firmware sont dessinés environ deux fois trop grands, et seules quelques pistes sont montrées. L'enveloppe posée sur le SSD représente un petit morceau de données de l'en-tête du disque ; la serrure sur le TPM n'existe pas sur la vraie puce.",
  body: [`<g class="nf tb">`, pcb(), spi(), reset(), paint(items), button(), `</g>`],
  paths: {
    t01: [[88, 98, SS.z + 2], [76, 98, SS.z + 4], [50, 98, SS.z + 5.6], [27, 98, SS.z + 4.6]],
    t02: [[lane(1), CH.y + CH.s, T], ...up(1).slice(0, 2).reverse(), tp, ...up(2), [lane(2), 76.8, T], [FL.x0 + 6, 76.8, T], [FL.x0 + 6, FL.y1 + 2, T], fl],
    t03: [[...BT, 4], [BT[0], BT[1] + 6, -1], [W + 6, 72, 12], [HX, HY - 3, T + 8], ...RST.slice(0, 1), RST[1], [134, 82, T], [134, TP.y, T], tp, [134, 82, T], ...RST.slice(2), [38, 44, Zt]],
    t04: [[38, 44, Zt], [62, 36, T], [94, 34, T], [107, 37, T + 6], [lane(0), 50, T], [lane(0), 73.4, T], [FL.x0 + 10, 73.4, T], fl, [FL.x0 + 10, 73.4, T], [lane(0), 73.4, T], [lane(0), TP.y + 3, T], [TP.x - 1, TP.y + 3, T], tp],
    t05: [tp, ...up(3), [107, 37, T + 6], [103, 33, T + 6]],
  },
  readouts: { t01: "SSD chiffré · clé scellée", t02: "≈ 4 Mo/s à 33 MHz", t03: "registres 0 à 15 = 0", t04: "le premier maillon", t05: "séparé ou intégré" },
  holds: { t03: 1.4 },
  anchors: {
    "encrypted-volume": [24, 98, SS.z + 4.6], "sealed-blob": [50, 98, SS.z + 6], "discrete-tpm": [TP.x + 14, TP.y + 14, TZ], "spi-bus": [lane(1), 78, T], "firmware-flash": fl,
    "platform-reset": [...BT, 4], "root-of-measurement": [38, 44, Zt], "firmware-tpm": [103.5, 33.5, T + 6],
  },
  en: {
    title: "A small chip on the motherboard",
    label: "The lower part of a desktop motherboard. At the back, the processor in its socket, two memory slots and some coils. On the right, the chipset without its heatsink. Front left, an M.2 SSD with a small sealed envelope lying on it. Front right, the eight-legged firmware chip and the TPM, a black square marked with a keyhole, joined to the chipset by four copper tracks. A power button is connected by a cable.",
    caption: "The lower part of a desktop motherboard. The TPM and the firmware chip are drawn about twice their size, and only a few tracks are shown. The envelope on the SSD stands for a small piece of data in the drive's header; the keyhole on the TPM does not exist on the real chip.",
    readouts: { t01: "encrypted SSD · sealed key", t02: "≈ 4 MB/s at 33 MHz", t03: "registers 0 to 15 = 0", t04: "the first link", t05: "separate or built in" },
  },
  extraCss: CSS.replace("</style>", `
.tb .tb-spi,.tb .tb-rst,.tb .tb-pow{fill:none;stroke-linejoin:round;stroke-linecap:round}
.tb .tb-spi{stroke:color-mix(in srgb,var(--anatomy-mid),#d9a06c 45%);stroke-width:1.7px}
.tb .tb-rst{stroke:var(--anatomy-lo);stroke-width:1.4px}
.tb .tb-pow{stroke:var(--anatomy-shade-0);stroke-width:1.6px}
.tb .hwf-card[data-on] .tb-spi,.tb .hwf-card[data-on] .tb-rst{stroke:var(--anatomy-lit);stroke-width:2.1px}
</style>`),
});
