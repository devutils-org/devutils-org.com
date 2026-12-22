// Phase « Dans la puce » (t11–t14) of the security chip page, framed by ../journey.mjs.
// The object: the TPM on its board, its resin cut away on the two near sides. In the opening, the silicon die
// glued on its metal pad, gold wires from its edge to the contacts, and on the die the blocks as a designer
// would see them: flash and RAM arrays, the processor, the three engines, the serial interface.
// Real circuits are flat; the blocks are raised a little so that they can be told apart.
import { journey } from "../journey.mjs";
import { kitOf, range, spread, CSS } from "./parts/lib.mjs";

const PK = 122, FL = 9, TOP = 21; // package side, level of the contacts, top of the resin
const J = await journey({
  page: "tpm", phase: "chip",
  fit: [[-10, 132, -8], [144, 132, -8], [144, -10, -8], [0, 0, TOP + 2]],
  azimuth: 45, elevation: 42, height: 560, pad: 8,
});
const { k, P, at, L, poly, card } = J;
const K = kitOf(J);
const { box, cyl, onX, onY, onZ, fill, seg, ring, dots, paint } = K;
let seedN = 7;
const rnd = () => { seedN = (seedN * 16807) % 2147483647; return seedN / 2147483647; };

// ---------- the board under the chip, with the SPI tracks ----------
const SPY = [84, 91, 98, 105]; // the four contacts of the link, on the right side
const board = () => {
  const plan = { x: -10, y: -10, w: 154, d: 142, r: 4 };
  const o = [`<path class="iso-halo" d="${k.haloOf(plan, -10, 8, P)}"/>`, `<g class="m-pcb">${J.S(k.slabOf(plan, -8, 6, P, 5), { tone: "hi", crease: "mid" })}</g>`, L([-4, -6].map((z) => k.sideSeam(plan, z, P, 5)).join(""), { tone: "lo" })];
  const t = [];
  for (const [i, x] of spread(9, 16, 106).entries()) t.push(seg([x, PK + 6, -2], [x + (i - 4) * 0.6, 132, -2]));
  for (const y of spread(9, 16, 72).slice(0, 8)) t.push(seg([PK + 6, y, -2], [132, y, -2], [136, y - 4, -2]));
  o.push(L(t.join(""), { tone: "faint" }), dots(spread(9, 16, 72).slice(0, 8).map((y) => [136, y - 4, -2]), 1.3, "mid"));
  o.push(card("spi-bus", `<path class="tq-spi" d="${SPY.map((y, i) => seg([PK + 6, y, -2], [144, y + i * 1.2, -2])).join("")}"/>`));
    return o.join("");
};
// ---------- the package: contacts, floor, and the resin left standing at the back ----------
const side = spread(8, 14, PK - 14);
const pads = () => {
  const o = [];
  const w = 3.6, R = SPY;
  const right = [14, 27, 40, 53, 66, ...R].slice(0, 9);
  for (const u of side) o.push(box(u - w, PK - 2, -2, u + w, PK + 5, 0.4, { m: "gold", tone: "hi", crease: "none" }));
  for (const u of right.slice(0, 5)) o.push(box(PK - 2, u - 2.4, -2, PK + 5, u + 2.4, 0.4, { m: "gold", tone: "hi", crease: "none" }));
  o.push(card("spi-bus", R.map((u) => box(PK - 2, u - 2.2, -2, PK + 5, u + 2.2, 0.4, { m: "gold", tone: "hi", crease: "none" })).join("")));
  return o.join("");
};
const DX = 19, DS = 86, DZ = FL + 1, DT = FL + 6; // the die
const d = (u) => DX + (u * DS) / 78; // a place on the die, in 78ths of its side
const body = () => {
  const o = [box(0, 0, -1, PK, PK, FL, { m: "resin", tone: "hi", crease: "hi", r: 1.5 })];
  // the resin left at the back, broken along a clean cut
  o.push(box(0, 0, FL, 13, PK - 14, TOP, { m: "resin", tone: "hi", crease: "hi" }), box(13, 0, FL, PK - 14, 13, TOP, { m: "resin", tone: "hi", crease: "hi" }));
  o.push(fill("grain", onY(PK - 14, 0, 13, FL, TOP) + onX(PK - 14, 0, 13, FL, TOP)), L(onY(PK - 14, 0, 13, FL, TOP) + onX(PK - 14, 0, 13, FL, TOP), { tone: "hi" }));
  o.push(L(ring(6.5, 90, 2.4, TOP, 20) + seg([5, 60, TOP], [5, 24, TOP]) + seg([9, 48, TOP], [9, 24, TOP]) + seg([30, 5, TOP], [70, 5, TOP]) + seg([30, 9, TOP], [58, 9, TOP]), { tone: "mid" }));
  // the metal pad under the die
  o.push(fill("deep", onZ(FL, 15, PK - 6, 15, PK - 6)), box(DX - 5, DX - 5, FL - 0.4, DX + DS + 5, DX + DS + 5, FL + 0.6, { m: "metal", tone: "hi", crease: "mid" }));
  return o.join("");
};
// inner contacts and gold wires
const wires = () => {
  const o = [], w = [], f = [], S = [];
  const e = DX + DS;
  const go = (a, b, sig) => { const m = [(a[0] * 2 + b[0]) / 3, (a[1] * 2 + b[1]) / 3, DT + 7]; const pts = range(9).map((i) => { const t = i / 8, q = 1 - t; return [0, 1, 2].map((j) => q * q * a[j] + 2 * q * t * m[j] + t * t * b[j]); }); (sig ? S : w).push(poly(pts)); };
  for (const [i, u] of side.entries()) {
    const c = d(6 + i * 66 / 7);
    f.push(box(u - 3, PK - 9, FL, u + 3, PK - 1, FL + 1, { m: "gold", tone: "hi", crease: "none" }));
    go([c, e - 2, DT], [u, PK - 6, FL + 1]);
  }
  const ys = [14, 27, 40, 53, 66, ...SPY];
  for (const [i, u] of ys.entries()) {
    const c = d(5 + i * 8.5), sig = i > 4;
    const b = box(PK - 9, u - 2.4, FL, PK - 1, u + 2.4, FL + 1, { m: "gold", tone: "hi", crease: "none" });
    f.push(sig ? card("spi-bus", b) : b);
    go([e - 2, c, DT], [PK - 6, u, FL + 1], sig);
  }
  o.push(f.join(""));
  return [o.join(""), `<path class="tq-wire" d="${w.join("")}"/>` + card("spi-bus", `<path class="tq-wire" d="${S.join("")}"/>`)];
};
// ---------- the die ----------
const dieBase = () => {
  const o = [box(DX, DX, DZ, DX + DS, DX + DS, DT, { m: "si", tone: "hi", crease: "hi" })];
  const e = DX + DS, pd = [];
  for (const i of range(8)) pd.push(onZ(DT, d(6 + i * 66 / 7) - 1.6, d(6 + i * 66 / 7) + 1.6, e - 3.6, e - 0.6));
  for (const i of range(9)) pd.push(onZ(DT, e - 3.6, e - 0.6, d(5 + i * 8.5) - 1.6, d(5 + i * 8.5) + 1.6));
  o.push(L(onZ(DT, d(1), d(73.4), d(1), d(73.4)), { tone: "lo" }), fill("gold", pd.join("")));
  // the internal bus: from the processor to each block
  const b = [];
  for (const i of range(5)) { const c = 36.2 + i * 0.8 - 1.4, g = 54 + i * 0.5; b.push(seg([d(6), d(c), DT], [d(72), d(c), DT]), seg([d(g), d(c), DT], [d(g), d(72), DT]), seg([d(42 + i * 0.5), d(c), DT], [d(42 + i * 0.5), d(6), DT])); }
  o.push(L(b.join(""), { tone: "mid" }));
  return o.join("");
};
const items = [];
const block = (id, [x0, y0, x1, y1], h, m, over) => { const b = [d(x0), d(y0), DT, d(x1), d(y1), DT + h]; items.push({ b, svg: card(id, box(...b, { m, tone: "hi", crease: "hi" }) + over(DT + h)) }); };
const R = (z, a, b, c, e) => onZ(z, d(a), d(c), d(b), d(e)); // x0,y0,x1,y1 on the die
const G = (z, x0, y0, x1, y1, n, m) => spread(n + 1, x0, x1).slice(1, -1).map((x) => seg([d(x), d(y0), z], [d(x), d(y1), z])).join("") + spread(m + 1, y0, y1).slice(1, -1).map((y) => seg([d(x0), d(y), z], [d(x1), d(y), z])).join("");

// permanent memory: two dense arrays, their decoders, and the pump that makes the high voltage
block("nv-memory", [6, 6, 40, 33], 3, "flash", (z) => fill("arr", R(z, 11, 8, 38.4, 19) + R(z, 11, 21, 38.4, 31.4)) + L(G(z, 11, 8, 38.4, 19, 26, 5) + G(z, 11, 21, 38.4, 31.4, 26, 5), { tone: "faint" }) + L(R(z, 11, 8, 38.4, 19) + R(z, 11, 21, 38.4, 31.4), { tone: "mid" }) + fill("mid", spread(9, 8.4, 30.6).map((y) => R(z, 7.4, y - 0.8, 9.6, y + 0.8)).join("")));
// what it keeps: three seeds, a root key, the birth certificate
const zn = DT + 3;
const keyAt = (x, y, s) => ring(d(x), d(y), 1.5 * s, zn + 1, 18) + seg([d(x + 1.5 * s), d(y), zn + 1], [d(x + 5.4 * s), d(y), zn + 1], [d(x + 5.4 * s), d(y + 1.4 * s), zn + 1]) + seg([d(x + 4 * s), d(y), zn + 1], [d(x + 4 * s), d(y + 1.2 * s), zn + 1]);
const tile = (id, [x0, y0, x1, y1], over) => { const b = [d(x0), d(y0), zn, d(x1), d(y1), zn + 1]; items.push({ b, svg: card(id, box(...b, { m: "gold", tone: "hi", crease: "hi" }) + over) }); };
tile("primary-seed", [12.4, 9.4, 22.4, 17.6], [[15, 13.4], [17.6, 12], [19.8, 14.6]].map(([x, y]) => fill("deep", k.pathOf(range(16).map((i) => { const a = (i / 16) * 6.283; return at([d(x) + 1.3 * Math.cos(a) + 0.35 * Math.sin(a), d(y) + 0.8 * Math.sin(a), zn + 1]); }), true))).join(""));
tile("storage-root-key", [25, 9.4, 37, 17.6], `<path class="tq-ink" d="${keyAt(28.6, 12.8, 1.05)}"/>`);
tile("endorsement-key", [18, 22.4, 32, 30], `<path class="tq-ink" d="${[24.2, 25.8, 27.4].map((y) => seg([d(19.8), d(y), zn + 1], [d(26), d(y), zn + 1])).join("")}${ring(d(29), d(25.6), 1.7, zn + 1, 18)}${seg([d(28.2), d(27.2), zn + 1], [d(28), d(29), zn + 1])}${seg([d(29.8), d(27.2), zn + 1], [d(30.2), d(29), zn + 1])}"/>`);
// the big-number engine: a wide multiplier, drawn as its staircase of rows, and its own memory
block("public-key-engine", [45, 6, 72, 32], 4, "eng", (z) => {
  const o = [], rows = 11;
  for (const i of range(rows)) { const y = 7.6 + i * 1.7, x = 46.6 + i * 0.75; o.push(fill(i % 2 ? "e1" : "e2", R(z, x, y, x + 15.6, y + 1.3))); }
  return o.join("") + L(range(rows).map((i) => { const y = 7.6 + i * 1.7, x = 46.6 + i * 0.75; return range(12).map((j) => seg([d(x + j * 1.3 + 1.3), d(y), z], [d(x + j * 1.3 + 1.3), d(y + 1.3), z])).join(""); }).join(""), { tone: "faint" }) + fill("arr", R(z, 46.6, 27.6, 70.4, 30.6)) + L(G(z, 46.6, 27.6, 70.4, 30.6, 20, 2) + R(z, 46.6, 27.6, 70.4, 30.6), { tone: "lo" });
});
// working memory: a fine grid, with the 24 registers set apart
block("internal-ram", [6, 41, 28, 72], 3, "sram", (z) => fill("arr", R(z, 8, 43, 26, 54) + R(z, 8, 56, 26, 62)) + L(G(z, 8, 43, 26, 54, 18, 11) + G(z, 8, 56, 26, 62, 18, 6), { tone: "faint" }) + L(R(z, 8, 43, 26, 54) + R(z, 8, 56, 26, 62), { tone: "mid" }));
{
  const b = [d(8), d(63.6), DT + 3, d(26), d(70.6), DT + 3];
  items.push({ b: [b[0], b[1], b[2], b[3], b[4], b[5] + 1.6], svg: card("pcr", range(24).map((i) => { const c = i % 8, r = Math.floor(i / 8), x = 8.4 + c * 2.2, y = 64 + r * 2.2; return box(d(x), d(y), DT + 3, d(x + 1.7), d(y + 1.7), DT + (i === 4 || i === 7 ? 4.8 : 3.9), { m: "bright", tone: "hi", crease: "none" }); }).join("")) });
}
// the processor: rows of standard cells, a register file, a small cache
block("tpm-processor", [32, 41, 51, 60], 4.6, "cpu", (z) => {
  const o = [];
  for (const r of range(9)) { let x = 33.4; const y = 42.6 + r * 1.2; while (x < 48.6) { const w = 0.6 + rnd() * 1.8; if (rnd() > 0.18) o.push([rnd() > 0.5 ? "e1" : "e2", R(z, x, y, Math.min(x + w, 49.6), y + 0.9)]); x += w + 0.25; } }
  return ["e1", "e2"].map((c) => fill(c, o.filter(([q]) => q === c).map(([, p]) => p).join(""))).join("") + fill("arr", R(z, 33.4, 54.6, 41, 58.6) + R(z, 42.4, 54.6, 49.6, 58.6)) + L(G(z, 33.4, 54.6, 41, 58.6, 8, 4) + G(z, 42.4, 54.6, 49.6, 58.6, 4, 6) + R(z, 33.4, 54.6, 41, 58.6) + R(z, 42.4, 54.6, 49.6, 58.6), { tone: "lo" });
});
// the noise source and the sensors: small analogue shapes
{
  const b = [d(32), d(63), DT, d(51), d(72), DT + 2.4], z = DT + 2.4;
  items.push({ b, svg: box(...b, { m: "si2", tone: "hi", crease: "mid" }) + L([[36, 67.4], [41, 67.4], [46, 67.4]].map(([x, y], i) => ring(d(x), d(y), 2.6 - i * 0.4, z, 5 + i * 2) + ring(d(x), d(y), 1.3, z, 5 + i * 2)).join(""), { tone: "mid" }) });
}
// the SHA engine: eight words side by side, a feedback path; the AES engine: sixteen equal boxes
block("hash-engine", [58, 41, 72, 48.4], 3.6, "eng", (z) => fill("e2", range(8).map((i) => R(z, 59 + i * 1.55, 42, 60.1 + i * 1.55, 47.4)).join("")) + L(seg([d(59), d(44.6), z], [d(71), d(44.6), z]), { tone: "lo" }));
block("hash-engine", [58, 50, 72, 60], 3.6, "eng", (z) => fill("e1", range(16).map((i) => { const x = 59.2 + (i % 4) * 3, y = 51 + Math.floor(i / 4) * 2.1; return R(z, x, y, x + 2.4, y + 1.6); }).join("")));
// the counter where commands arrive: a shift register and a buffer, beside the pads
block("command-interface", [58, 62.4, 72, 72], 3, "si2", (z) => fill("e2", range(8).map((i) => R(z, 59.2 + i * 1.5, 63.6, 60.3 + i * 1.5, 65.4)).join("")) + L(seg([d(59.2), d(66.4), z], [d(71), d(66.4), z]) + range(4).map((i) => seg([d(72), d(67.6 + i * 1.1), z], [d(62), d(67.6 + i * 1.1), z])).join(""), { tone: "mid" }) + fill("arr", R(z, 59.2, 67.4, 61.6, 71)));

const [fingers, bonds] = wires();
const ZT = DT + 4, pr = [d(41), d(50), DT + 4.6], ci = [d(66), d(67), DT + 3];
const lead = [[144, 93, -2], [PK + 5, 91, -2], [PK, 91, FL], [PK - 6, 91, FL + 1], [DX + DS - 2, d(56), DT]];
J.write({
  file: "chip", fig: "Fig 3", title: "Dans la puce",
  label: "La puce TPM posée sur sa carte, sa résine coupée sur les deux côtés proches. Au centre, un carré de silicium relié par des fils d'or aux contacts du boîtier. Sur ce silicium, des blocs : au fond un grand réseau de mémoire permanente portant trois petites plaques dorées, à droite un large multiplieur, à gauche la mémoire vive avec 24 petits plots, au milieu le processeur, puis les moteurs de calcul et l'interface près du bord. Quatre pistes de cuivre arrivent par la droite.",
  caption: "Un plan de principe : les fabricants ne publient pas le dessin réel. Les blocs sont ceux que décrit le dossier de certification du SLB 9672, leur place et leurs proportions sont imaginées. Les plaques dorées de la mémoire permanente portent les graines, la clé racine de stockage et le certificat d'identité ; leurs dessins sont des symboles. Les 24 plots de la mémoire vive sont les registres.",
  body: [`<g class="nf tq">`, board(), pads(), body(), fingers, dieBase(), paint(items), bonds, `</g>`],
  paths: {
    t11: [...lead, [d(72), d(67), DT + 3], ci, [d(55), d(67), DT], [d(55), d(56), DT], pr],
    t12: [pr, [d(41), d(37), DT], [d(28), d(37), DT], [d(17), d(48), DT + 3], [d(17), d(67), DT + 4], [d(28), d(60), DT + 3], pr],
    t13: [pr, [d(55), d(50), DT], [d(65), d(44.7), ZT], [d(65), d(55), ZT], [d(55), d(50), DT], [d(55), d(37), DT], [d(58), d(18), ZT]],
    t14: [pr, [d(43), d(37), DT], [d(43), d(28), DT], [d(17.4), d(13.4), zn + 1], [d(31), d(13.4), zn + 1], [d(25), d(26.4), zn + 1]],
  },
  readouts: { t11: "65 octets ≈ 20 µs", t12: "un cœur, 24 registres", t13: "SHA, AES, grands nombres", t14: "3 graines · 51 072 octets" },
  anchors: {
    "spi-bus": [138, 100, -2], "command-interface": ci, "tpm-processor": pr, "internal-ram": [d(17), d(48), DT + 3], pcr: [d(20), d(67), DT + 4], "hash-engine": [d(65), d(55), DT + 3.6], "public-key-engine": [d(60), d(14), DT + 4],
    "nv-memory": [d(39.2), d(31.6), DT + 3], "primary-seed": [d(17.4), d(13.4), zn + 1], "storage-root-key": [d(36), d(10.4), zn + 1], "endorsement-key": [d(19), d(28.6), zn + 1],
  },
  en: {
    title: "Inside the chip",
    label: "The TPM chip on its board, its resin cut away on the two near sides. In the centre, a square of silicon joined by gold wires to the contacts of the package. On this silicon, blocks: at the back a large array of permanent memory carrying three small gold plates, on the right a wide multiplier, on the left the working memory with 24 small studs, in the middle the processor, then the engines and the interface near the edge. Four copper tracks come in from the right.",
    caption: "A plan of the principle: makers do not publish the real layout. The blocks are those described in the certification file of the SLB 9672; their places and proportions are imagined. The gold plates on the permanent memory carry the seeds, the storage root key and the identity certificate; their drawings are symbols. The 24 studs on the working memory are the registers.",
    readouts: { t11: "65 bytes ≈ 20 µs", t12: "one core, 24 registers", t13: "SHA, AES, big numbers", t14: "3 seeds · 51,072 bytes" },
  },
  extraCss: CSS.replace("</style>", `
.tq .m-resin{--t:color-mix(in srgb,var(--anatomy-shade-3),var(--anatomy-top) 50%)}
.tq .m-flash{--t:color-mix(in srgb,var(--anatomy-top),#8a78c8 30%)}.tq .m-sram{--t:color-mix(in srgb,var(--anatomy-top),#5f8fb8 30%)}
.tq .m-eng{--t:color-mix(in srgb,var(--anatomy-top),#5fa58c 30%)}.tq .m-cpu{--t:color-mix(in srgb,var(--anatomy-top),var(--anatomy-lo) 60%)}
.tq .f-arr{fill:var(--anatomy-shade-1);opacity:.55}.tq .f-e1{fill:var(--anatomy-lo)}.tq .f-e2{fill:color-mix(in srgb,var(--anatomy-lo),var(--anatomy-mid) 65%)}
.tq .f-grain{fill:color-mix(in srgb,var(--anatomy-faint),var(--anatomy-lo) 30%)}
.tq .tq-spi{fill:none;stroke:color-mix(in srgb,var(--anatomy-mid),#d9a06c 45%);stroke-width:4px;stroke-linecap:butt}
.tq .tq-wire{fill:none;stroke:color-mix(in srgb,var(--anatomy-hi),#e0b860 55%);stroke-width:1.2px;stroke-linecap:round}
.tq .tq-ink{fill:none;stroke:var(--anatomy-shade-0);stroke-width:1.5px;stroke-linecap:round;stroke-linejoin:round}
.tq .hwf-card[data-on] .tq-spi,.tq .hwf-card[data-on] .tq-wire{stroke:var(--anatomy-lit)}
.tq .hwf-card[data-on] .tq-wire{stroke-width:1.8px}
.tq .hwf-card[data-on] .f-e1,.tq .hwf-card[data-on] .f-e2{fill:color-mix(in srgb,var(--anatomy-lit-top),var(--anatomy-lit) 40%)}
.tq .hwf-card[data-on] .f-arr{fill:var(--anatomy-lit-shade)}
</style>`),
});
