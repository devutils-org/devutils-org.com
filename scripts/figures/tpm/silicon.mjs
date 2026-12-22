// Phase « Dans le silicium, contre les intrus » (t15–t19) of the security chip page, framed by ../journey.mjs.
// The object: a cut block of the chip, on a plinth, under test. On the right, the full stack: two permanent
// memory cells in section, three levels of wiring, the mesh on top. The levels are stripped in steps; on the
// left the bare silicon shows a ring of inverters and its flip-flop, four sensors, and two fields of logic.
// Beside it, an oscilloscope and a needle resting on the supply rail: the bench of a test laboratory.
// Scales are mixed on purpose: a memory cell is far smaller than the pitch of the mesh.
import { journey } from "../journey.mjs";
import { kitOf, range, spread, CSS } from "./parts/lib.mjs";

const X = -104, SB = -40, YA = 112, YE = 244; // back, bottom of the silicon, end of the full stack, left end
const J = await journey({
  page: "tpm", phase: "silicon",
  fit: [[-116, -10, SB - 10], [20, -10, SB - 10], [20, 348, SB - 10], [-116, 348, SB - 10], [X, 0, 84], [0, 0, 84]],
  azimuth: 38, elevation: 28, height: 560, pad: 10,
});
const { k, P, at, L, poly, card } = J;
const K = kitOf(J);
const { box, cyl, onX, onY, onZ, fill, seg, ring, dots, tube, paint } = K;
let sd = 11;
const rnd = () => { sd = (sd * 16807) % 2147483647; return sd / 2147483647; };
const line = (d, tone = "mid") => L(d, { tone });
const both = (c, d, tone = "mid") => fill(c, d) + L(d, { tone });
const items = [];
const put = (b, svg) => items.push({ b, svg });

// ---------- the plinth ----------
const plan = { x: -116, y: -10, w: 136, d: 358, r: 6 };
const plinth = `<path class="iso-halo" d="${k.haloOf(plan, SB - 11, 8, P)}"/><g class="m-base">${J.S(k.slabOf(plan, SB - 10, 10, P, 6, 0.8), { tone: "hi", crease: "mid" })}</g>` + line(range(51).map((i) => seg([17, i * 5, SB], [i % 5 ? 14.5 : 12, i * 5, SB])).join(""), "lo");

// ---------- the silicon, one piece ----------
{
  const o = [box(X, 0, SB, 0, YE, 0, { m: "si", tone: "hi", crease: "hi" })];
  o.push(line([-28, -34].map((z) => seg([0, 0, z], [0, YE, z], [X, YE, z])).join(""), "faint"));
  put([X, 0, SB, 0, YE, 0], o.join(""));
}
// ---------- the full stack: oxide, two memory cells in section, wiring ----------
const Z1 = [30, 35], Z2 = [43, 48], Z3 = [56, 61], ZT = 72; // three wiring levels, top of the insulator
const F = (y0, y1, z0, z1) => onX(0, y0, y1, z0, z1);
const cellAt = (n) => (u) => (n ? 108 - u : 4 + u); // the second cell mirrors the first: they share a source
{
  const steps = [[0, YA, ZT], [YA, YA + 11, Z3[0]], [YA + 11, YA + 22, Z2[0]], [YA + 22, YA + 33, Z1[0]]];
  for (const [y0, y1, zt] of steps) {
    const o = [box(X, y0, 0, 0, y1, zt, { m: "oxide", tone: "mid", crease: "mid" })];
    if (y0 === 0) {
      const mem = [], charge = [];
      for (const n of [0, 1]) {
        const c = cellAt(n), G = (a, b, z0, z1) => F(Math.min(c(a), c(b)), Math.max(c(a), c(b)), z0, z1);
        // the doped pockets in the silicon, then the gates above it
        const well = (a, b) => { const p = Math.min(c(a), c(b)), q = Math.max(c(a), c(b)); return poly([[0, p, 0], [0, p + 0.8, -6], [0, p + 3, -8.5], [0, q - 3, -8.5], [0, q - 0.8, -6], [0, q, 0]], true); };
        mem.push(both("dope", well(0, 12) + well(22, 28) + (n ? "" : well(44, 60))));
        mem.push(both("poly", G(12, 22, 2, 17)), both("poly", G(28, 45, 15, 25)), both("thin", G(28, 45, 12.6, 15), "lo"), both("float", G(28, 45, 2.6, 12.6), "hi"), both("thin", G(28, 45, 0, 2.6), "lo"));
        mem.push(both("copper", G(4, 8, 0, Z1[0])));
        // electrons trapped on the island of the first cell only
        if (!n) charge.push(`<g class="d-e">${range(12).map((i) => { const [x, y] = at([0, c(30.4 + (i % 6) * 2.5), 5.4 + Math.floor(i / 6) * 4.2]); return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="2"/>`; }).join("")}</g>`);
        else charge.push(`<g class="d-hole">${range(3).map((i) => { const [x, y] = at([0, c(32 + i * 4.6), 7.6]); return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="2"/>`; }).join("")}</g>`);
      }
      o.push(line(seg([0, 0, 0], [0, YA, 0]), "hi"), card("flash-cell", mem.join("")), card("primary-seed", charge.join("")));
      // the wiring of the array: a line along the cut, and ends of tracks that run away from us
      o.push(card("nv-memory", both("copper", F(3, 109, ...Z1), "hi") + spread(9, 9, 103).map((y) => both("copper", F(y - 3, y + 3, ...Z2))).join("") + [9, 56, 103].map((y) => both("copper", F(y - 1.4, y + 1.4, Z1[1], Z2[0]), "lo")).join("")));
      o.push(both("copper", F(16, 96, ...Z3), "hi"), [32.5, 79.5].map((y) => both("copper", F(y - 1.4, y + 1.4, Z2[1], Z3[0]), "lo")).join(""));
      o.push(card("shield-mesh", both("copper", F(88, 91, Z3[1], ZT), "lo")));
    } else {
      // on each step, the tracks of that level laid bare
      const lv = Math.round((y0 - YA) / 11);
      const t = lv === 1 ? [[y0 + 1, y0 + 4], [y0 + 6.6, y0 + 9.6]] : [];
      if (lv === 1) for (const [a, b] of t) o.push(box(X + 3, a, zt, 0, b, zt + 3, { m: "copper", tone: "hi", crease: "none" }));
      else for (const x of spread(lv === 2 ? 13 : 17, X + 4, -3)) o.push(box(x - 1.5, y0, zt, x + 1.5, y1 - 1.5, zt + 3, { m: "copper", tone: "mid", crease: "none" }));
      o.push(both("copper", [Z1, Z2].slice(0, 3 - lv).map(([a, b]) => F(y0, y1 - 1, a, b)).join("")));
    }
    put([X, y0, 0, 0, y1, zt + 3], o.join(""));
  }
}
// ---------- the mesh: two tracks folded side by side over the whole stack ----------
{
  const o = [], n = 18, xs = spread(n, X + 2.6, -2.2), w = 1.7;
  // lanes 0,3 | 1,2 …: the two tracks turn together, one inside the other
  const turn = (i, j, y0, y1) => box(xs[i] - w, y0, ZT, xs[j] + w, y1, ZT + 4, { m: "gold", tone: "hi", crease: "none" });
  for (let i = 0; i + 3 < n; i += 4) o.push(turn(i, i + 3, 2, 5), turn(i + 1, i + 2, 8, 11));
  for (const [i, x] of xs.entries()) { const m = i % 4, near = m === 0 || m === 3; o.push(box(x - w, near ? 2 : 8, ZT, x + w, i % 4 === 2 || i % 4 === 3 ? (m === 3 ? 104 : 110) : (m === 0 ? 110 : 104), ZT + 4, { m: "gold", tone: "hi", crease: "none" })); }
  for (let i = 2; i + 3 < n; i += 4) o.push(turn(i, i + 3, 107, 110), turn(i + 1, i + 2, 101, 104));
  put([X, 0, ZT + 3, 0, YA, ZT + 7], card("shield-mesh", o.join("")));
}
// ---------- the bare silicon: logic at the back ----------
const Y0 = YA + 36;
const logic = (id, x0, y0, x1, y1, regular) => {
  const o = [box(x0, y0, 0, x1, y1, 2.4, { m: regular ? "eng" : "cpu", tone: "hi", crease: "mid" })], z = 2.4;
  if (regular) {
    const r = 7, c = 8, w = (x1 - x0 - 4) / r, h = (y1 - y0 - 4) / c;
    for (const i of range(r)) for (const j of range(c)) { const a = x0 + 2 + i * w, b = y0 + 2 + j * h; o.push(box(a + 0.5, b + 0.5, z, a + w - 0.8, b + h - 0.8, z + 2.4, { m: "bright", tone: "mid", crease: "none" })); }
  } else {
    const rows = 8, w = (x1 - x0 - 4) / rows;
    for (const i of range(rows)) { let y = y0 + 2; const a = x0 + 2 + i * w; while (y < y1 - 3) { const l = 1.6 + rnd() * 4; if (rnd() > 0.15) o.push(box(a + 0.5, y, z, a + w - 0.8, Math.min(y + l, y1 - 2), z + 1 + rnd() * 1.6, { m: rnd() > 0.5 ? "bright" : "metal", tone: "mid", crease: "none" })); y += l + 0.7; } }
  }
  put([x0, y0, 0, x1, y1, 5], card(id, o.join("")));
};
logic("tpm-processor", X + 3, Y0, -60, Y0 + 44);
logic("public-key-engine", X + 3, Y0 + 49, -60, YE - 3, true);
// the supply rail, where current can be watched
put([-57, Y0, 0, -51, YE - 3, 2.4], card("side-channels", box(-57, Y0, 0, -51, YE - 3, 2.4, { m: "copper", tone: "hi", crease: "mid" }) + line(spread(10, Y0 + 4, YE - 8).map((y) => seg([-56, y, 2.4], [-52, y, 2.4])).join(""), "lo")));
// ---------- the ring of inverters and the flip-flop ----------
{
  const o = [], y0 = Y0, xA = -46, xB = -5, n = 3, p = 12.4;
  o.push(both("tray", onZ(0.2, xA - 1, xB + 1, y0, y0 + 50), "mid"));
  const wire = [];
  for (const i of range(n)) {
    const y = y0 + 3 + i * p;
    o.push(both("dopeA", onZ(0.4, -40, -30, y, y + 9), "lo"), both("dopeB", onZ(0.4, -22, -14, y, y + 9), "lo"));
    o.push(box(-42, y + 3.4, 0.4, -12, y + 5.6, 4, { m: "bright", tone: "hi", crease: "none" }));
    // the output of one drives the gate of the next
    wire.push(box(-35, y + 6.8, 4, -17, y + 8.6, 6, { m: "gold", tone: "hi", crease: "none" }));
    if (i < n - 1) wire.push(box(-27, y + 8.6, 4, -25, y + p + 5.4, 6, { m: "gold", tone: "hi", crease: "none" }));
  }
  const yl = y0 + 3 + 2 * p + 8.6;
  // the way back, from the last to the first
  wire.push(box(-45, y0 + 4.4, 4, -43, yl, 6, { m: "gold", tone: "hi", crease: "none" }), box(-43, yl - 1.8, 4, -35, yl, 6, { m: "gold", tone: "hi", crease: "none" }), box(-43, y0 + 6.4, 4, -39, y0 + 8.4, 6, { m: "gold", tone: "hi", crease: "none" }));
  wire.push(box(-17, yl - 1.8, 4, -9, yl, 6, { m: "gold", tone: "hi", crease: "none" }));
  o.push(wire.join(""));
  // the flip-flop: a small cell with the bits it has caught
  const f0 = y0 + 41.4, f1 = y0 + 49;
  o.push(box(-45, f0, 0.4, -6, f1, 5, { m: "steel", tone: "hi", crease: "hi" }));
  const bits = [1, 0, 0, 1, 1, 0, 1, 0];
  o.push(bits.map((b, i) => both(b ? "bit1" : "bit0", onZ(5, -43 + i * 4.6, -39.6 + i * 4.6, f0 + 2, f1 - 2), "lo")).join(""));
  o.push(both("dopeA", F(y0 + 3, y0 + 38, -7, 0), "lo"));
  put([xA - 1, y0, 0, 0, y0 + 50, 6], card("random-generator", o.join("")));
}
// ---------- the four sensors ----------
{
  const o = [], y0 = Y0 + 54, y1 = YE - 3, ym = (y0 + y1) / 2, z = 1.6;
  const pad = (a, b, c, d) => box(a, b, 0, c, d, z, { m: "steel", tone: "hi", crease: "mid" });
  o.push(pad(-47, y0, -27, ym - 1), pad(-47, ym + 1, -27, y1), pad(-24, y0, -3, ym - 1), pad(-24, ym + 1, -3, y1));
  // light: a wide window of thin silicon
  const lc = [-13.5, (y0 + ym) / 2];
  o.push(both("window", onZ(z, -22, -5, y0 + 2, ym - 3), "hi"), line(spread(5, -19, -8).map((x) => seg([x, y0 + 3.4, z], [x, ym - 4.4, z])).join("") + seg([-22, lc[1], z], [-5, lc[1], z]), "mid"));
  // temperature: a folded resistor; voltage: a ladder; clock: a coil
  const zig = range(13).map((i) => [-44.6 + i * 1.3, i % 4 < 2 ? y0 + 3 : ym - 4, z]);
  o.push(`<path class="ts-wire" d="${poly(zig)}"/>`);
  for (const i of range(5)) { const x = -44.6 + i * 3.4; o.push(box(x, ym + 3, z, x + 2, ym + 6 + i * 2, z + 2, { m: "copper", tone: "hi", crease: "none" })); }
  const cc = [-13.5, (ym + y1) / 2 + 0.6];
  o.push(`<path class="ts-wire" d="${poly(range(50).map((i) => { const a = i * 0.42, r = 1.2 + i * 0.125; return [cc[0] + r * 1.1 * Math.cos(a), cc[1] + r * 0.98 * Math.sin(a), z]; }))}"/>`);
  const j = poly([[0, y0, 0], [0, y0 + 1, -10], [0, y0 + 4, -13], [0, ym - 5, -13], [0, ym - 2, -10], [0, ym - 1, 0]], true);
  o.push(both("dopeB", j, "mid"));
  put([-47, y0, 0, 0, y1, 4], card("environment-sensors", o.join("")));
}
// ---------- the bench: an oscilloscope, a probe, its needle ----------
{
  const x0 = -58, x1 = -8, y0 = 272, y1 = 340, z0 = SB, z1 = 13;
  const o = [box(x0, y0, z0 + 3, x1, y1, z1, { m: "steel", tone: "hi", crease: "hi", r: 1.5, bevel: 0.8 })];
  for (const y of [y0 + 5, y1 - 11]) o.push(box(x1 - 8, y, z0, x1 - 2, y + 6, z0 + 3, { m: "dark", tone: "mid" }));
  o.push(line(range(9).map((i) => seg([x0 + 8 + i * 4, y0 + 14, z1], [x0 + 8 + i * 4, y1 - 14, z1])).join(""), "mid"));
  const a = y0 + 4, b = y1 - 19, c = z0 + 14, d = z1 - 5, G = (p, q, r, s) => onX(x1, p, q, r, s);
  o.push(both("bright", G(a - 1.4, b + 1.4, c - 1.4, d + 1.4), "hi"), fill("screen", G(a, b, c, d)));
  o.push(`<path class="ts-grid" d="${spread(9, a, b).slice(1, -1).map((y) => seg([x1, y, c], [x1, y, d])).join("")}${spread(7, c, d).slice(1, -1).map((z) => seg([x1, a, z], [x1, b, z])).join("")}"/>`);
  for (const [i, z] of [d - 3, d - 12, d - 21].map((z) => z + 1).entries()) o.push(both("knob", poly(range(20).map((q) => { const t = (q / 20) * 6.2832; return [x1, y1 - 9 + 4 * Math.cos(t), z + 4 * Math.sin(t)]; }), true), "hi"), line(seg([x1, y1 - 9, z], [x1, y1 - 9 + 3 * Math.cos(1 + i), z + 3 * Math.sin(1 + i)]), "mid"));
  o.push(both("copper", poly(range(16).map((q) => { const t = (q / 16) * 6.2832; return [x1, y0 + 9 + 2.4 * Math.cos(t), z0 + 8 + 2.4 * Math.sin(t)]; }), true), "hi"));
  o.push(range(4).map((i) => both("knob", G(y0 + 18 + i * 7, y0 + 22 + i * 7, z0 + 6.6, z0 + 9.4), "mid")).join(""));
  // two traces, left to right on the screen = decreasing y: the first gives the work away, the second is level
  const tr = (z, hs) => { const w = (b - a - 4) / hs.length, pts = []; hs.forEach((h, i) => { const y = b - 2 - i * w; pts.push([x1, y, z], [x1, y - 0.6, z + h], [x1, y - w * 0.35, z + h - 0.8], [x1, y - w * 0.7, z + h], [x1, y - w * 0.75, z]); }); return poly(pts); };
  o.push(card("side-channels", `<path class="ts-trace" d="${tr((c + d) / 2 + 2, [7, 12, 7, 7, 12, 12, 7, 12])}"/><path class="ts-trace ts-b" d="${tr(c + 3, Array(8).fill(8))}"/>`));
  put([x0, y0, z0, x1, y1, z1], card("certification", o.join("")));
}
// the probe, painted last: it stands above everything it crosses
const tip = [-54, YE - 12, 2.4];
const probe = card("certification", tube([[-8, 281, SB + 8], [6, 278, SB + 9], [8, 266, SB + 24], [-6, 258, 20], [-26, 251, 39], [-38, 245, 39]], 3, "cable") +
  (() => { const a = [-37, 245.5, 38.5], b = [-49, 236, 14]; return `<path class="ts-arm" d="${seg(a, b)}"/><path class="ts-arm ts-in" d="${seg(a, b)}"/><path class="ts-needle" d="${seg(b, tip)}"/>`; })());

J.write({
  file: "silicon", fig: "Fig 4", title: "Dans le silicium, contre les intrus",
  label: "Un bloc de puce découpé, posé sur un socle de laboratoire. À droite, l'empilement complet : dans la tranche, deux cases de mémoire à îlot isolé, puis trois étages de fils de cuivre, et dessus un serpentin doré de pistes serrées. Les étages descendent en marches vers la gauche, jusqu'au silicium nu, qui porte une boucle de trois inverseurs, quatre capteurs et deux champs de circuits. À gauche, un oscilloscope affiche deux courbes ; sa pointe touche un rail de cuivre.",
  caption: "Les couches du dessus sont retirées à gauche pour montrer ce qu'elles couvrent : sur une vraie puce, le grillage s'étend partout. Les échelles sont mélangées, une case de mémoire est bien plus petite que l'écart entre deux pistes du grillage. Les points brillants sont des électrons : l'îlot de droite en retient, l'autre presque pas. Sur l'écran, la courbe du haut change avec les données, celle du bas reste égale.",
  body: [`<g class="nf ts">`, plinth, paint(items), probe, `</g>`],
  paths: {
    t15: (() => { const y = Y0 + 7.8, r = [[-26, y, 6], [-26, y + 12.4, 6], [-26, y + 24.8, 6], [-26, y + 28, 6], [-44, y + 28, 6], [-44, y, 6], [-40, y, 6]]; return [...r, ...r.slice(0, 4), [-9, y + 28, 6], [-9, Y0 + 45, 5], [-41, Y0 + 45, 5]]; })(),
    t16: [[0, 10, 32], [0, 10, -3], [0, 21, -1], [0, 32, -3], [0, 40, -1], [0, 40, 8], [0, 45, 8], [0, 35, 8]],
    t17: (() => { const xs = spread(18, X + 2.6, -2.2), z = ZT + 4, o = [[xs[17], 9.5, z]]; for (let i = 17; i >= 9; i -= 1) { const m = i % 4; const near = 9.5, far = 105; o.push([xs[i], m % 2 ? near : far, z], [xs[i], m % 2 ? far : near, z]); } return o; })(),
    t18: [[-13.5, Y0 + 58, 30], [-13.5, Y0 + 61, 1.6], [-36, Y0 + 61, 1.6], [-54, Y0 + 50, 2.4], [-80, Y0 + 22, 5]],
    t19: [[-80, YE - 22, 5], [-54, YE - 16, 2.4], tip, [-49, 236, 14], [-37, 245.5, 38.5], [-6, 258, 20], [7, 268, SB + 20], [-8, 281, SB + 8], [-8, 318, -4], [-8, 278, -4]],
  },
  readouts: { t15: "le bruit → 1 0 0 1 1 0 1 0", t16: "isolant ≈ 8 à 10 nm", t17: "une piste coupée = arrêt", t18: "hors limites = remise à zéro", t19: "deux courbes, une seule parle" },
  anchors: {
    "random-generator": [-26, Y0 + 24, 6], "flash-cell": [0, 86, 20], "nv-memory": [0, 103, 45], "primary-seed": [0, 36, 8], "shield-mesh": [-50, 50, ZT + 4],
    "environment-sensors": [-13.5, Y0 + 63, 1.6], "tpm-processor": [-80, Y0 + 20, 5], "public-key-engine": [-84, YE - 30, 5], "side-channels": [-8, 300, 0], certification: [-40, 322, 13],
  },
  en: {
    title: "In the silicon, against intruders",
    label: "A cut block of chip standing on a laboratory plinth. On the right, the full stack: in the section, two memory cells with an insulated island, then three levels of copper wiring, and on top a gold winding of tightly packed tracks. The levels come down in steps towards the left, to the bare silicon, which carries a loop of three inverters, four sensors and two fields of circuits. On the left, an oscilloscope shows two curves; its needle touches a copper rail.",
    caption: "The upper layers are removed on the left to show what they cover: on a real chip the mesh extends everywhere. The scales are mixed: a memory cell is far smaller than the gap between two tracks of the mesh. The bright dots are electrons: the island on the right holds many, the other almost none. On the screen, the upper curve changes with the data, the lower one stays level.",
    readouts: { t15: "noise → 1 0 0 1 1 0 1 0", t16: "insulator ≈ 8 to 10 nm", t17: "one cut track = stop", t18: "out of range = reset", t19: "two curves, only one talks" },
  },
  extraCss: CSS.replace("</style>", `
.ts .m-base{--t:var(--anatomy-shade-3)}.ts .m-steel{--t:color-mix(in srgb,var(--anatomy-top),var(--anatomy-faint) 45%)}
.ts .m-oxide{--t:color-mix(in srgb,var(--anatomy-shade-3),#5f7fa8 26%)}
.ts .m-eng{--t:color-mix(in srgb,var(--anatomy-top),#5fa58c 30%)}.ts .m-cpu{--t:color-mix(in srgb,var(--anatomy-top),#6c74b8 26%)}
.ts .f-dope,.ts .f-dopeA{fill:color-mix(in srgb,var(--anatomy-faint),#6f9fd0 42%)}.ts .f-dopeB{fill:color-mix(in srgb,var(--anatomy-faint),#8a78c8 42%)}
.ts .f-poly{fill:var(--anatomy-lo)}.ts .f-float{fill:color-mix(in srgb,var(--anatomy-faint),#d9b56c 50%)}.ts .f-thin{fill:var(--anatomy-shade-1)}
.ts .f-tray{fill:color-mix(in srgb,var(--anatomy-shade-3),var(--anatomy-top) 60%)}.ts .f-window{fill:color-mix(in srgb,var(--anatomy-faint),#6f9fd0 60%)}
.ts .f-bright{fill:var(--anatomy-lo)}.ts .f-knob{fill:var(--anatomy-faint)}.ts .f-screen{fill:color-mix(in srgb,var(--anatomy-shade-0),#2f6a55 22%)}
.ts .f-bit1{fill:var(--anatomy-hi)}.ts .f-bit0{fill:var(--anatomy-shade-1)}
.ts .d-e circle{fill:var(--anatomy-hi)}.ts .d-hole circle{fill:none;stroke:var(--anatomy-shade-0);stroke-width:1px}
.ts .ts-wire{fill:none;stroke:color-mix(in srgb,var(--anatomy-mid),#d9b56c 55%);stroke-width:1.5px;stroke-linejoin:round}
.ts .ts-grid{fill:none;stroke:var(--anatomy-faint);stroke-width:.5px;opacity:.6}
.ts .ts-trace{fill:none;stroke:#e8c67a;stroke-width:1.5px;stroke-linejoin:round}.ts .ts-b{stroke:#8fd0b4}
.ts .ts-arm{fill:none;stroke:var(--anatomy-mid);stroke-width:9px;stroke-linecap:round}.ts .ts-in{stroke:var(--anatomy-faint);stroke-width:7px}
.ts .ts-needle{fill:none;stroke:var(--anatomy-hi);stroke-width:1.8px;stroke-linecap:round}
.ts .hwf-card[data-on] .f-dope,.ts .hwf-card[data-on] .f-dopeA,.ts .hwf-card[data-on] .f-dopeB,.ts .hwf-card[data-on] .f-tray{fill:var(--anatomy-lit-shade)}
.ts .hwf-card[data-on] .f-poly,.ts .hwf-card[data-on] .f-window,.ts .hwf-card[data-on] .f-bright,.ts .hwf-card[data-on] .f-knob{fill:var(--anatomy-lit-top)}
.ts .hwf-card[data-on] .f-float{fill:color-mix(in srgb,var(--anatomy-lit-top),var(--anatomy-lit) 45%)}
.ts .hwf-card[data-on] .d-e circle{fill:#fff}
.ts .hwf-card[data-on] .ts-wire,.ts .hwf-card[data-on] .ts-needle,.ts .hwf-card[data-on]>.ts-arm:not(.ts-in){stroke:var(--anatomy-lit)}
.ts .hwf-card[data-on] .ts-in{stroke:var(--anatomy-lit-top)}
.ts .hwf-card[data-on] .ts-trace{stroke-width:2.2px}
</style>`),
});
