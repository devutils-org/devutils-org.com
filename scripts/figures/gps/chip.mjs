// Phase « Dans la puce de réception » (g10–g14) of the GPS page journey, drawn with the anatomy skill, framed by ../journey.mjs.
// The object: the bare receiver chip on a slice of circuit board, seen as if under a microscope. Left, two radio
// chains with their coils and mixers, L1 behind and L5 in front, and the oscillator between them; then the
// converters; the digital oscillator with its counter and its table shaped like a wave; the two ten-cell registers
// of the code generator, in the real state they go through for satellite 14; the field of correlators, each a column
// as tall as its total, one of them standing out; the processor and its memories. Behind, the signal as a ribbon.
// Not to scale between blocks. x: along the path of the signal; y: toward the viewer.
import { journey } from "../journey.mjs";
import { tools, CSS } from "./parts/kit.js";
import { registers, code, correlate, noise } from "./parts/code.js";

const Z = 12, DIE = { x: 0, y: 0, w: 330, d: 204, r: 1.5 }, SUB = { x: -26, y: -26, w: 382, d: 252, r: 5 };
const J = await journey({ page: "gps", phase: "chip", fit: [[SUB.x, SUB.y, 0], [SUB.x + SUB.w, SUB.y, 0], [SUB.x, SUB.y + SUB.d, -8], [SUB.x + SUB.w, SUB.y + SUB.d, -8], [-20, -18, 52]], azimuth: 58, elevation: 47, height: 540, pad: 14 });
const { k, P, at, L, D, poly, card, S } = J;
const T = tools(J);
const { range, g, slab, onZ, fill, line, plan, wire, paint, box, coil } = T;

const pad = (x, y, z = Z) => g("gold", slab(plan(x - 4, y - 4, 8, 8, 0.6), z, 1, "hi"));
const tr = (ids, pts, w = 1.6, cls = "trace") => card(ids, wire(line(pts, Z), w, cls));
const amp = (x, y, s = 9) => S(k.extrude([[x, y - s / 2], [x + s, y], [x, y + s / 2]], Z, 2.6, P), { tone: "hi", crease: "mid" });
const comb = (x, y, w, d, n) => fill("soft", onZ(Z, x, y, x + w, y + d)) + L(onZ(Z, x, y, x + w, y + d), { tone: "mid" }) + range(n, (i) => g(i % 2 ? "gold" : "metal", slab(plan(x + (i * w) / n + w / n / 5, y + 1, (w / n) * 0.6, d - 2), Z, 2, "mid", { r: 0, crease: "none" }))).join("");
const caps = (x, y, nx, ny, s) => range(ny, (j) => range(nx, (i) => g((i + j) % 2 ? "metal" : "plate", slab(plan(x + i * (s + 1), y + j * (s + 1), s, s), Z, 1.8, "mid", { r: 0, crease: "none" }))).join("")).join("");
function quad(x, y) {
  const s = 15, out = [fill("soft", onZ(Z, x, y, x + s, y + s)), L(onZ(Z, x, y, x + s, y + s), { tone: "hi" })];
  for (const [a, b] of [[0.8, 0.8], [8.6, 0.8], [0.8, 8.6], [8.6, 8.6]]) out.push(g("metal", slab(plan(x + a, y + b, 5.6, 5.6, 0.4), Z, 2, "hi", { crease: "none" })));
  return out.join("") + `<path class="gp-cross" d="${line([[x + 3.6, y + 3.6], [x + 11.4, y + 11.4]], Z + 2)}${line([[x + 11.4, y + 3.6], [x + 3.6, y + 11.4]], Z + 2)}"/>`;
}
const it = [], put = (x, y, w, d, h, ids, svg) => it.push(box(x, y, Z, w, d, h, card(ids, svg)));

// ---------- the two radio chains and the oscillator ----------
const CH = [[38, "mixer"], [160, "gnss-chip"]];
CH.forEach(([y, ids]) => {
  put(4, y - 4, 8, 8, 1, ids, pad(8, y));
  put(16, y - 13, 26, 26, 1, ids, coil(29, y, 12, 2.4, Z + 0.7, 3.6, 2.6));
  put(46, y - 8, 10, 16, 2, ids, comb(46, y - 8, 10, 16, 5));
  for (const s of [-1, 1]) { put(64, y + s * 12 - 7.5, 15, 15, 2, ids, quad(64, y + s * 12 - 7.5)); put(84, y + s * 12 - 7, 17, 14, 2, ids, caps(84, y + s * 12 - 7, 4, 3, 3.4)); }
});
put(18, 82, 62, 36, 1, "mixer", coil(35, 91, 9.5, 1.7, Z + 0.7, 3.7, 3) + coil(35, 109, 9.5, 1.7, Z + 0.7, 3.7, 3) + caps(52, 86, 5, 5, 4.2));
// ---------- the converters: three comparators and a register for each path ----------
const ADX = 108;
CH.forEach(([y], n) => { for (const s of [-1, 1]) { const c = y + s * 12, ids = n ? "gnss-chip" : "adc"; put(ADX, c - 8.5, 20, 17, 2.6, ids, fill("soft", onZ(Z, ADX, c - 8.5, ADX + 20, c + 8.5)) + L(onZ(Z, ADX, c - 8.5, ADX + 20, c + 8.5), { tone: "hi" }) + range(3, (i) => amp(ADX + 2, c - 5.6 + i * 5.6, 5)).join("") + range(2, (i) => g("metal", slab(plan(ADX + 12, c - 6.5 + i * 7, 6, 5.6, 0.3), Z, 2.4, "hi", { crease: "none" }))).join("")); } });
// ---------- the digital oscillator: counter, table, multipliers ----------
const NX = 142, NY = 12, bits = [1, 0, 1, 1, 0, 0, 1, 0, 1, 1, 1, 0, 0, 1, 0, 1];
put(NX, NY, 82, 82, 16, "carrier-wipeoff doppler", fill("deep", onZ(Z, NX, NY, NX + 82, NY + 82)) + L(onZ(Z, NX, NY, NX + 82, NY + 82), { tone: "mid" }) +
  // the table: one swing of a wave, as columns
  range(24, (i) => g("wave", slab(plan(NX + 4 + i * 3.1, NY + 5, 2.5, 26), Z, 8 + 6.5 * Math.sin((i / 24) * 6.283), "mid", { r: 0, crease: "lo" }))).join("") +
  range(16, (i) => g(bits[i] ? "one" : "zero", slab(plan(NX + 4 + i * 4.65, NY + 40, 3.9, 10, 0.3), Z, 2.4, "mid", { crease: "none" }))).join("") + L(line([[NX + 78.4, NY + 45], [NX + 80, NY + 45], [NX + 80, NY + 54], [NX + 3, NY + 54], [NX + 3, NY + 51]], Z), { tone: "hi" }) +
  range(2, (i) => g("metal", slab(plan(NX + 14 + i * 30, NY + 60, 18, 16, 0.6), Z, 3, "hi")) + `<path class="gp-cross" d="${line([[NX + 19 + i * 30, NY + 64], [NX + 27 + i * 30, NY + 72]], Z + 3)}${line([[NX + 27 + i * 30, NY + 64], [NX + 19 + i * 30, NY + 72]], Z + 3)}"/>`).join(""));
// ---------- the code generator: two registers of ten cells ----------
const { states } = registers(420), ST = states[300], GX = 142, GY = 110, CW = 7.2;
const cell = (r, i, b) => `<g data-cell="${r}-${i}" class="gp-${b ? "one" : "zero"}">${slab(plan(GX + 5 + i * CW, GY + 14 + r * 34, CW - 1.1, 12, 0.4), Z, 4, "hi", { crease: "none" })}</g>`;
const loop = (r, taps) => { const y0 = GY + 14 + r * 34, xs = (i) => GX + 5 + (i - 1) * CW + CW / 2; return L(taps.map((i) => line([[xs(i), y0], [xs(i), y0 - 5]], Z)).join("") + line([[xs(10), y0 - 5], [GX + 2.4, y0 - 5], [GX + 2.4, y0 + 6], [GX + 5, y0 + 6]], Z), { tone: "hi" }) + D(taps.slice(0, -1).map((i) => at([xs(i), y0 - 5, Z])), { size: 1.4, tone: "hi" }); };
const xor = (x, y) => g("metal", T.cyl(x, y, 3.6, Z, 2.6, "hi", "none", 18)) + `<path class="gp-cross" d="${line([[x - 2.4, y], [x + 2.4, y]], Z + 2.6)}${line([[x, y - 2.4], [x, y + 2.4]], Z + 2.6)}"/>`;
put(GX, GY, 98, 82, 4, "code-generator", fill("deep", onZ(Z, GX, GY, GX + 98, GY + 82)) + L(onZ(Z, GX, GY, GX + 98, GY + 82), { tone: "mid" }) + loop(0, [3, 10]) + range(10, (i) => cell(0, i, ST[0][i])).join("") + loop(1, [2, 3, 6, 8, 9, 10]) + range(10, (i) => cell(1, i, ST[1][i])).join("") +
  L(line([[GX + 5 + 6.5 * CW, GY + 60], [GX + 5 + 6.5 * CW, GY + 70], [GX + 58, GY + 70]], Z) + line([[GX + 5 + 7.5 * CW, GY + 60], [GX + 5 + 7.5 * CW, GY + 66]], Z) + line([[GX + 63, GY + 70], [GX + 88, GY + 70], [GX + 88, GY + 24]], Z) + line([[GX + 77, GY + 20], [GX + 84, GY + 20]], Z) + line([[GX + 88, GY + 16], [GX + 88, GY + 4], [GX + 98, GY + 4]], Z), { tone: "hi" }) + xor(GX + 60, GY + 70) + xor(GX + 88, GY + 20));
// ---------- the field of correlators ----------
const CX = 240, CY = 12, NCX = 14, NCY = 14, c14 = code([7, 8]), rnd = noise(11);
const PEAK = 7 * NCX + 8;
const field = range(NCY, (j) => range(NCX, (i) => { const n = j * NCX + i, lag = (n - PEAK) * 0.5, v = Math.abs(correlate(c14, lag) / 1023 + rnd() * 0.075); return { i, j, v }; })).flat();
put(CX, CY, 82, 90, 30, "correlator", fill("deep", onZ(Z, CX, CY, CX + 82, CY + 90)) + L(onZ(Z, CX, CY, CX + 82, CY + 90), { tone: "mid" }) + field.sort((a, b) => k.depthOf([a.i, a.j, 0], P) - k.depthOf([b.i, b.j, 0], P)).map(({ i, j, v }) => g(v > 0.8 ? "peak" : "acc", slab(plan(CX + 3.4 + i * 5.5, CY + 3.4 + j * 6.1, 4, 4.6), Z, 1.6 + v * 26, "mid", { r: 0, crease: "lo" }))).join(""));
const [pi, pj] = [PEAK % NCX, Math.floor(PEAK / NCX)], PK = [CX + 5.4 + pi * 5.5, CY + 5.7 + pj * 6.1, Z + 27.6];
// ---------- the processor and its memories ----------
const PX = 252, PY = 112;
put(PX, PY, 70, 80, 5, "receiver-processor", g("metal", slab(plan(PX, PY, 34, 38, 0.8), Z, 3.4, "hi")) + L(k.planOutline(plan(PX + 4, PY + 4, 26, 30, 1), Z + 3.4, P, 2) + range(4, (i) => line([[PX + 7, PY + 9 + i * 6], [PX + [27, 22, 25, 18][i], PY + 9 + i * 6]], Z + 3.4)).join(""), { tone: "lo", free: true }) +
  [[38, 0], [38, 20], [0, 42], [36, 42]].map(([a, b], n) => { const w = n < 2 ? 32 : n === 2 ? 32 : 34, d = n < 2 ? 17 : 38; return g("sram", slab(plan(PX + a, PY + b, w, d, 0.4), Z, 1.8, "hi")) + L(range(Math.floor(w / 4) - 1, (i) => line([[PX + a + 4 + i * 4, PY + b], [PX + a + 4 + i * 4, PY + b + d]], Z + 1.8)).join("") + line([[PX + a, PY + b + d / 2], [PX + a + w, PY + b + d / 2]], Z + 1.8), { tone: "lo" }); }).join(""));
// pads along the edges
for (const [x, y] of [[8, 70], [8, 84], [8, 100], [8, 120], [8, 194], [30, 194], [52, 194], [74, 194], [96, 194], [118, 194], [324, 106], [326, 60]]) if (x < 320) put(x - 4, y - 4, 8, 8, 1, "gnss-chip", pad(x, y));

function base() {
  const out = [`<path class="iso-halo" d="${k.haloOf(SUB, -8, 8, P)}"/>`, g("board", slab(SUB, -8, 8, "hi", { r: 5 })), L(k.sideSeam(SUB, -4, P, 5), { tone: "lo" })];
  out.push(D([...range(29, (i) => at([-16 + i * 13, 216, 0])), ...range(16, (i) => at([346, -14 + i * 14, 0])), ...range(16, (i) => at([-17, -14 + i * 14, 0]))], { size: 1.1, tone: "mid" }));
  out.push(card("mixer", wire(line([[-26, 38], [-8, 38]], 0), 3, "rf")), card("gnss-chip", wire(line([[-26, 160], [-8, 160]], 0), 3, "rf")), card("receiver-processor", wire(range(4, (i) => line([[333, 128 + i * 7], [356, 128 + i * 7]], 0)).join(""), 1.6, "rf")));
  // the chip: silicon, then its layers of metal on the edge
  out.push(card("gnss-chip", g("die", slab(DIE, 0, Z, "hi", { r: 1.5 })) + L([8, 9.4, 10.7].map((h) => k.sideSeam(DIE, h, P, 5)).join(""), { tone: "lo" }) + L(k.planOutline(k.insetPlan(DIE, 2), Z, P, 3), { tone: "mid" })));
  // tracks
  CH.forEach(([y, ids], n) => {
    out.push(tr(ids, [[12, y], [18, y]], 2.4, "rf"), tr(ids, [[40, y], [46, y]], 2.4, "rf"));
    for (const s of [-1, 1]) out.push(tr(ids, [[56, y], [60, y], [60, y + s * 12], [64, y + s * 12]], 2), tr(ids, [[79, y + s * 12], [84, y + s * 12]]), tr(n ? "gnss-chip" : "mixer adc", [[101, y + s * 12], [ADX, y + s * 12]]));
    out.push(tr("mixer", [[71.5, 100], [71.5, y + (n ? -20 : 20)]], 2, "rf"));
  });
  for (const s of [-1, 1]) out.push(tr("adc carrier-wipeoff", [[ADX + 20, 38 + s * 12], [NX, 38 + s * 12]], 1.6), tr("gnss-chip", [[ADX + 20, 160 + s * 12], [NX, 160 + s * 12]], 1.6));
  out.push(tr("carrier-wipeoff correlator", [[NX + 82, 80], [CX, 80]], 2.4), tr("code-generator correlator", [[GX + 98, GY + 4], [246, GY + 4], [246, CY + 90]], 2.4), tr("correlator receiver-processor", [[300, CY + 90], [300, PY]], 2.4), tr("receiver-processor", [[322, 150], [330, 150]], 2.4));
  return out.join("");
}
// ---------- the signal, behind: noise, four levels, then the frequency to remove ----------
function ribbons() {
  const y = -18, z = 34, r = noise(3), out = [], rib = (ids, pts, x0, x1) => out.push(card(ids, fill("wave2", poly([...pts, [x1, y, z], [x0, y, z]], true)) + `<path class="gp-line" d="${poly(pts)}"/>` + L(poly([[x0, y, z], [x1, y, z]]), { tone: "lo" })));
  const smooth = range(150, () => r()).map((v, i, a) => (v + (a[i - 1] ?? 0)) / 1.5);
  rib("received-power mixer", range(131, (i) => [-20 + i * 0.95, y, z + 5 * smooth[i]]), -20, 103.5);
  const st = []; range(18, (i) => { const v = smooth[(i * 7) % 140], q = (v > 0.7 ? 3 : v > 0 ? 1 : v > -0.7 ? -1 : -3) * 4; st.push([ADX + i * 1.7, y, z + q], [ADX + (i + 1) * 1.7, y, z + q]); });
  rib("adc received-power", st, ADX, ADX + 30.6);
  rib("carrier-wipeoff doppler", range(81, (i) => [NX + i, y, z + 11 * Math.sin((i / 80) * 6.283 * 2.5)]), NX, NX + 80);
  return out.join("");
}
const z = Z;
J.write({
  file: "chip", fig: "Fig 3", title: "Dans la puce de réception",
  label: "Une puce nue posée sur un morceau de circuit imprimé, vue comme au microscope. À gauche, deux chaînes radio avec leurs bobines en spirale, et un oscillateur entre elles ; puis des convertisseurs. Au centre, derrière, un compteur et une table en forme d'onde ; devant, deux registres de dix cases. À droite, un champ de petites colonnes dont une seule dépasse nettement les autres, et devant, un processeur et ses mémoires. Au fond, le signal est dessiné comme un ruban : du bruit, puis quatre niveaux, puis une onde régulière.",
  caption: "Les blocs sont redressés, rangés dans l'ordre du signal et sans échelle entre eux ; une vraie puce a des milliers de corrélateurs. Les cases du générateur passent par les vrais états du code du satellite 14. La hauteur d'une colonne donne le total de son corrélateur.",
  body: [ribbons(), base(), paint(it)],
  paths: {
    g10: [[-26, 38, 0], [8, 38, z + 1], [29, 38, z + 1], [51, 38, z + 2], [60, 38, z], [60, 26, z], [71, 26, z + 2], [101, 26, z + 2]],
    g11: [[101, 26, z], [ADX + 4, 26, z + 2.6], [ADX + 15, 26, z + 2.4], [NX, 26, z]],
    g12: [[NX + 4, NY + 45, z + 3], [NX + 76, NY + 45, z + 3], [NX + 60, NY + 18, z + 10], [NX + 53, NY + 68, z + 3], [NX + 82, 80, z], [CX, 80, z]],
    g13: [[GX + 5, GY + 20, z + 4], [GX + 75, GY + 20, z + 4], [GX + 88, GY + 20, z + 3], [GX + 88, GY + 4, z], [246, GY + 4, z], [246, 96, z], PK],
    g14: [PK, [300, 100, z], [300, PY, z], [PX + 17, PY + 19, z + 3.4], [PX + 53, PY + 60, z + 2], [330, 150, z]],
  },
  readouts: { g10: "1 575,42 MHz → quelques MHz, I et Q", g11: "bruit ≈ 300 × le signal", g12: "+ 400 m/s ÷ 0,19 m = + 2 100 Hz", g13: "2¹⁰ − 1 = 1 023 états", g14: "1 position par seconde" },
  anchors: { mixer: [71.5, 26, z + 2], adc: [ADX + 10, 50, z + 2.6], "received-power": [40, -18, 40], "carrier-wipeoff": [NX + 53, NY + 68, z + 3], doppler: [NX + 40, -18, 44], "code-generator": [GX + 5 + 4.5 * CW, GY + 54, z + 4], correlator: PK, "receiver-processor": [PX + 17, PY + 19, z + 3.4], "gnss-chip": [96, 194, z] },
  extraLive: `
let shown = -1;
const cells = [0, 1].map((r) => Array.from({ length: 10 }, (_, i) => svg.querySelector('[data-cell="' + r + '-' + i + '"]')));
const STATES = ${JSON.stringify(states.slice(300, 330).map((s) => s.map((r) => r.join(""))))};
function pose(n) { if (n === shown) return; shown = n; STATES[n].forEach((row, r) => [...row].forEach((b, i) => cells[r][i].setAttribute("class", b === "1" ? "gp-one" : "gp-zero"))); }
function phaseShow() { pose(0); }
function phaseFrame({ index, d, calm }) { pose(!calm && index === 3 ? Math.floor(d / 0.45) % STATES.length : 0); }
`,
  extraCss: CSS + `
.gp-die .iso-top{fill:color-mix(in srgb,var(--anatomy-shade-2) 75%,#6a78b8)}
.gp-die .iso-shade{fill:color-mix(in srgb,var(--anatomy-shade-3) 80%,#6a78b8)}
.gp-cross{fill:none;stroke:var(--anatomy-shade-0);stroke-width:1px;stroke-linecap:round}
.gp-plate .iso-top{fill:var(--anatomy-lo)}.gp-plate .iso-shade{fill:var(--anatomy-faint)}
.gp-sram .iso-top{fill:var(--anatomy-shade-3)}
.gp-one .iso-top{fill:var(--anatomy-hi)}.gp-one .iso-shade{fill:var(--anatomy-mid)}
.gp-zero .iso-top{fill:var(--anatomy-shade-2)}.gp-zero .iso-shade{fill:var(--anatomy-shade-1)}
.gp-wave .iso-top{fill:var(--anatomy-mid)}.gp-wave .iso-shade{fill:var(--anatomy-faint)}
.gp-acc .iso-top{fill:var(--anatomy-lo)}.gp-acc .iso-shade{fill:var(--anatomy-shade-3)}
.gp-peak .iso-top{fill:#ffe2a6}.gp-peak .iso-shade{fill:#c9a560}
.gp-line{fill:none;stroke:var(--anatomy-hi);stroke-width:1px;stroke-linejoin:round;transition:stroke .45s}
.gp-wave2{fill:var(--anatomy-faint);opacity:.35;transition:fill .45s}
.hwf-card[data-on] .gp-line{stroke:var(--anatomy-lit);stroke-width:1.4px}
.hwf-card[data-on] .gp-wave2{fill:var(--anatomy-lit);opacity:.3}
.hwf-card[data-on] .gp-die .iso-top{fill:color-mix(in srgb,var(--anatomy-shade-2) 75%,#6a78b8)}
.hwf-card[data-on] .gp-one .iso-top{fill:var(--anatomy-lit)}
.hwf-card[data-on] .gp-zero .iso-top{fill:var(--anatomy-lit-shade)}
.hwf-card[data-on] .gp-wave .iso-top,.hwf-card[data-on] .gp-plate .iso-top{fill:color-mix(in srgb,var(--anatomy-lit) 50%,var(--anatomy-lit-top))}
.hwf-card[data-on] .gp-sram .iso-top,.hwf-card[data-on] .gp-acc .iso-top{fill:var(--anatomy-lit-top)}
.hwf-card[data-on] .gp-acc .iso-shade{fill:var(--anatomy-lit-shade)}
.hwf-card[data-on] .gp-peak .iso-top{fill:#fff3d6}.hwf-card[data-on] .gp-peak .iso-shade{fill:#e6bd6c}
`,
  en: {
    title: "Inside the receiver chip",
    label: "A bare chip on a piece of circuit board, seen as if under a microscope. On the left, two radio chains with their spiral coils, and an oscillator between them; then converters. In the centre, at the back, a counter and a table shaped like a wave; in front, two registers of ten cells. On the right, a field of small columns, only one of which clearly rises above the rest, and in front, a processor and its memories. At the back the signal is drawn as a ribbon: noise, then four levels, then a regular wave.",
    caption: "The blocks are straightened, set in the order of the signal and not to scale with one another; a real chip has thousands of correlators. The generator's cells go through the real states of satellite 14's code. The height of a column gives its correlator's total.",
    readouts: { g10: "1,575.42 MHz → a few MHz, I and Q", g11: "noise ≈ 300 × the signal", g12: "+ 400 m/s ÷ 0.19 m = + 2,100 Hz", g13: "2¹⁰ − 1 = 1,023 states", g14: "1 position per second" },
  },
});
