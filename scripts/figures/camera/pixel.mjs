// Phase « Un pixel en coupe » (c16–c20) of the camera page journey, framed by ../journey.mjs.
// The object: one group of cells sawn open. From top to bottom: half of the clear bump, the red resin, the silicon
// with two of the four cells, the gates and the shared island at its foot, the wiring, the copper pads, the second
// chip. That chip sticks out on the right and carries the instruments: two gauges, a staircase of voltage, twelve
// lamps for the twelve bits (1 280 lights the eleventh and the ninth). In front, a tray of pillars: the same count
// taken again many times. 60 world units = 1.2 microns across; heights are not to scale.
import { journey } from "../journey.mjs";
import { scene } from "./lib/common.mjs";

const W = 120, D0 = 58, XR = 246, SI = 62, FT = 72, DH = 26, ZW = -26, ZP = -34, ZB = -56;
const J = await journey({
  page: "camera", phase: "pixel",
  fit: [[0, D0, ZB], [XR, D0 + 54, ZB], [XR, 0, ZB], [0, 0, FT + 14], [30, D0, FT + DH + 26], [132, D0 + 54, ZB]],
  azimuth: 62, elevation: 27, width: 760, height: 540, pad: 14,
});
const { k, P, at, L, poly, card, write, range, wrap, box, slab, cyl, top, onX, onY, path, cutY, ray, ball, hull, CSS } = scene(J);
const F = D0; // the plane of the saw cut
const rr = (x0, x1, z0, z1, r, n = 5) => k.roundedPlan({ x: x0, y: z0, w: x1 - x0, d: z1 - z0, r }, n);

// ---------- the second chip and the layers of pads and wires ----------
function lower() {
  const out = [`<path class="iso-halo" d="${k.haloOf({ x: 0, y: 0, w: XR, d: D0, r: 0 }, ZB, 6, P)}"/>`];
  out.push(card("stacked-sensor", path("logic", onY(F, 0, XR, ZB, ZP)) + path("logic2", onX(XR, 0, F, ZB, ZP)) + path("ledge", top([[W, 0], [XR, 0], [XR, F], [W, F]], ZP, true))
    + L(poly([[0, F, ZB], [XR, F, ZB], [XR, 0, ZB], [XR, 0, ZP], [W, 0, ZP]]) + poly([[XR, 0, ZP], [XR, F, ZP], [W, F, ZP]]) + poly([[XR, F, ZP], [XR, F, ZB]]) + poly([[0, F, ZP], [0, F, ZB]]), { tone: "hi" })));
  // the transistors of the lower chip in the section, and its metal
  const fins = [], m = [];
  for (let i = 0; i < 20; i++) fins.push(onY(F, 5 + i * 12, 11 + i * 12, ZB + 7, ZB + 10));
  for (let i = 0; i < 15; i++) m.push(onY(F, 5 + i * 16, 15 + i * 16, ZB + 13, ZB + 15));
  out.push(card("stacked-sensor", path("poly", fins.join("")) + path("copper", m.join("")) + L(poly([[0, F, ZB + 7], [XR, F, ZB + 7]]), { tone: "mid" })));
  return out.join("");
}
function wiring() {
  const out = [path("bondlayer", onY(F, 0, W, ZP, ZW)) + path("bondlayer2", onX(W, 0, F, ZP, ZW)) + path("wire", onY(F, 0, W, ZW, 0)) + path("wire2", onX(W, 0, F, ZW, 0))];
  const pads = [], side = [];
  for (let i = 0; i < 4; i++) pads.push(onY(F, 9 + i * 30, 21 + i * 30, ZW - 3.7, ZW), onY(F, 9 + i * 30, 21 + i * 30, ZP, ZW - 4.3));
  for (let i = 0; i < 2; i++) side.push(onX(W, 9 + i * 29, 20 + i * 29, ZW - 3.7, ZW), onX(W, 9 + i * 29, 20 + i * 29, ZP, ZW - 4.3));
  const m = [[6, 26, -10], [30, 46, -10], [6, 20, -18], [26, 54, -18], [66, 84, -18]].map(([a, b, z]) => onY(F, a, b, z, z + 3));
  const s = [[6, 22, -10], [30, 52, -10], [10, 48, -18]].map(([a, b, z]) => onX(W, a, b, z, z + 3));
  return [card("stacked-sensor", out[0]), wrap("", path("copper", m.join("") + s.join(""))), card("stacked-sensor", path("copper", pads.join("") + side.join(""))), L([0, ZW, ZP].map((z) => poly([[0, F, z], [W, F, z], [W, 0, z]])).join(""), { tone: "mid" })].join("");
}
// ---------- the silicon ----------
function silicon() {
  const out = [];
  out.push(card("photodiode", path("si", onY(F, 0, W, 0, SI)) + path("si2", onX(W, 0, F, 0, SI))));
  // the wells: collecting layer, and its deeper heart near the gate
  const well = [[8, 53], [67, 112]].map(([a, b]) => cutY(F, rr(a, b, 11, 57, 9), "well")).join("");
  const heart = [[25, 51], [69, 95]].map(([a, b]) => cutY(F, rr(a, b, 12.5, 28, 6), "heart")).join("");
  out.push(card("photodiode full-well", well + heart + path("well", poly(rr(6, 50, 11, 57, 9).map(([y, z]) => [W, y, z]), true))));
  // marks of filling on the wells
  out.push(card("full-well", L(range(8, (i) => [[9.5, 13.5], [106.5, 110.5]].map(([a, b]) => poly([[a, F, 17 + i * 4.8], [b, F, 17 + i * 4.8]])).join("")).join(""), { tone: "hi" })));
  // deep walls: the outer ones go right through, the middle one stops above the island
  const t = [[0, 2.6, 0], [58.7, 61.3, 13], [W - 2.6, W, 0]].map(([a, b, z]) => onY(F, a, b, z, SI)).join("") + onX(W, F - 2.6, F, 0, SI) + onX(W, 0, 2.6, 0, SI);
  out.push(card("deep-trench", path("oxide", t) + L(poly([[58.7, F, SI], [58.7, F, 13], [61.3, F, 13], [61.3, F, SI]]) + poly([[2.6, F, SI], [2.6, F, 0]]) + poly([[W - 2.6, F, SI], [W - 2.6, F, 0]]), { tone: "hi" })));
  out.push(L(poly([[0, F, 0], [0, F, SI], [W, F, SI], [W, 0, SI], [W, 0, ZP]]) + poly([[W, F, SI], [W, F, ZP]]), { tone: "hi" }));
  return out.join("");
}
// ---------- gates, island, follower ----------
function devices() {
  const out = [];
  out.push(card("floating-diffusion", cutY(F, rr(54.5, 65.5, 0, 9, 3), "island")));
  // each transfer gate: a pad under the silicon and a finger that reaches up toward the well
  for (const s of [-1, 1]) { const X = (x) => 60 + s * x; out.push(card("transfer-gate", cutY(F, [[X(5.6), -1.2], [X(5.6), -6], [X(20), -6], [X(20), -1.2], [X(13), -1.2], [X(13), 10], [X(9), 10], [X(9), -1.2]], "gate"))); }
  // follower: two small wells, a gate, and the wire from the island to that gate
  out.push(card("source-follower", cutY(F, rr(84, 92, 0, 6, 2), "sd") + cutY(F, rr(103, 111, 0, 6, 2), "sd") + cutY(F, [[91, -1.2], [104, -1.2], [104, -6], [91, -6]], "gate")));
  out.push(card("floating-diffusion source-follower", path("copper", onY(F, 58.6, 61.4, -11, 0) + onY(F, 58.6, 99, -13.8, -10.8) + onY(F, 96, 99, -11, -6))));
  out.push(card("source-follower", path("copper", onY(F, 105.6, 108.4, -21, 0) + onY(F, 98, 108.4, -21.6, -18.6) + onY(F, 98, 101, ZW, -20))));
  return out.join("");
}
// ---------- the resin and the half bump ----------
function cover() {
  const out = [card("photon", path("red", onY(F, 0, W, SI, FT)) + path("red2", onX(W, 0, F, SI, FT)) + path("redtop", top([[0, 0], [W, 0], [W, F], [0, F]], FT, true)) + L(poly([[0, F, SI], [0, F, FT], [W, F, FT], [W, 0, FT], [W, 0, SI]]) + poly([[W, F, SI], [W, F, FT]]) + poly([[0, F, FT], [0, 0, FT], [W, 0, FT]]), { tone: "hi" }))];
  const lev = (t, y0 = 0) => { const f = Math.sqrt(1 - t * t), w = 118 * f; return k.roundedPlan({ x: 60 - w / 2, y: F - w / 2, w, d: w, r: w * (0.24 + 0.26 * t) }, 10).filter(([, y]) => y <= F + 0.01).map(([x, y]) => at([x, y + y0, FT + DH * t])); };
  const ts = range(14, (i) => i / 13.5), arch = ts.map((t) => { const w = 59 * Math.sqrt(1 - t * t); return [w, FT + DH * t]; });
  const prof = [...arch.map(([w, z]) => [60 - w, z]), ...[...arch].reverse().map(([w, z]) => [60 + w, z])];
  const sil = k.pathOf(hull([...ts.flatMap((t) => lev(t)), ...prof.map(([x, z]) => at([x, F, z]))]), true);
  out.push(card("photon", path("bump", sil) + `<path class="cm-domeedge" d="${sil}"/>` + path("bumpcut", poly(prof.map(([x, z]) => [x, F, z]), true)) + L(poly(prof.map(([x, z]) => [x, F, z]), true), { tone: "hi" }) + `<path class="cm-glint" d="${poly(range(9, (i) => { const a = 0.6 + i * 0.09; return [60 + 40 * Math.cos(a + 0.5), F - 22, FT + 4 + DH * 0.86 * Math.sin(a + 0.4)]; }))}"/>`));
  return out.join("");
}
// ---------- light going in, charge gathering ----------
const HITS = [[18, 30, 34], [33, 38, 46], [47, 43, 24], [73, 78, 38], [90, 84, 30], [104, 92, 50]];
const EL = [];
for (let c = 0; c < 2; c++) for (let i = 0; i < 15; i++) { const row = i < 6 ? 0 : i < 11 ? 1 : 2, col = i - [0, 6, 11][row], x = 28.6 + row * 2 + col * 4; EL.push([c ? 120 - x : x, F, 15.4 + row * 4]); }
function light() {
  const out = [];
  for (const [x, x2, z] of HITS) { const u = (x - 60) / 59, zt = FT + DH * Math.sqrt(1 - u * u); out.push(ray([[x + (x - 60) * 0.06, F, zt + 22], [x, F, zt], [x2 + (x - x2) * 0.3, F, SI], [x2, F, z]], "r", 1.5)); }
  // one that crosses everything without being caught
  out.push(ray([[60, F, FT + DH + 22], [60, F, FT + DH], [55, F, SI], [22, F, 6]].slice(0, 0), "r"));
  const hit = HITS.map(([, x2, z]) => ball([x2, F, z], 3.4, "phr") + ball([x2 + 4.6, F, z - 3.2], 2.6, "el")).join("");
  const drift = HITS.map(([, x2, z]) => { const e = x2 < 60 ? [40, 27] : [80, 27]; return z > 30 ? `<path class="cm-drift" d="${poly([[x2 + 4.6, F, z - 6], [(x2 + 4.6 + e[0]) / 2 + 2, F, (z + e[1]) / 2 - 1], [e[0], F, e[1]]])}"/>` : ""; }).join("");
  return card("photon photodiode quantum-efficiency", out.join("") + drift + hit) + card("full-well transfer-gate quantum-efficiency", EL.map((p, i) => `<g data-el="${i}">${ball(p, 2.7, "el")}</g>`).join(""));
}
// ---------- the instruments on the ledge ----------
const SX = 134, SN = 16, SW = 4.6, SH = 2.6, LEVEL = 5; // 1 280 of 4 096 = 5 steps of 16
function ledge() {
  const out = [];
  // the column wire: from the pads, out on the ledge, to the gauges and the staircase
  out.push(card("column-adc source-follower", `<path class="cm-wireon" d="${poly([[W, 40, ZP + 0.2], [SX - 6, 40, ZP + 0.2], [SX - 6, 24, ZP + 0.2], [SX, 24, ZP + 0.2]])}"/><path class="cm-wireon" d="${poly([[SX - 6, 40, ZP + 0.2], [224, 40, ZP + 0.2], [224, 32, ZP + 0.2]])}"/>`));
  const st = [];
  for (let i = 0; i < SN; i++) st.push(wrap(i < LEVEL ? "cm-reached" : "", slab(box(SX + i * SW, 6, SW, 22, 0), ZP, (i + 1) * SH, "hi", { crease: "none" })));
  out.push(card("column-adc", st.join("")));
  // the level of our pixel, a rod held against the staircase
  const zl = ZP + LEVEL * SH;
  out.push(card("column-adc", cyl(SX - 5, 31, 1.5, ZP, LEVEL * SH + 2, "hi") + `<path class="cm-level" d="${poly([[SX - 5, 31, zl], [SX + LEVEL * SW, 31, zl]])}"/>` + ball([SX + LEVEL * SW, 31, zl], 3.2, "el")));
  // two gauges: the empty island, then the full one
  const gauge = (x, y, h, cls) => { const r = 5.2, H = 34, ring = (z, q = r) => k.circleRing(x, y, q, 32).map(([a, b]) => at([a, b, z])), body = (z0, z1, q = r) => k.pathOf(hull([...ring(z0, q), ...ring(z1, q)]), true);
    return cyl(x, y, 6.6, ZP, 1.8, "hi") + path("glass", body(ZP + 1.8, ZP + H)) + card("double-sampling", path(cls, body(ZP + 2.2, ZP + 2.2 + h, r - 0.8)) + path(`${cls}t`, k.ring(x, y, r - 0.8, ZP + 2.2 + h, P, 32))) + card("read-noise", L(k.ring(x, y, r + 0.3, ZP + 2.2 + h + 0.9, P, 32) + k.ring(x, y, r + 0.3, ZP + 2.2 + h - 0.9, P, 32), { tone: "hi" })) + L(k.ring(x, y, r, ZP + H, P, 32) + body(ZP + 1.8, ZP + H), { tone: "hi" }); };
  out.push(card("double-sampling", gauge(220, 14, 4, "charge") + gauge(234, 22, 25, "charge")));
  // twelve lamps, the highest bit on the left
  const lamps = [slab(box(SX - 2, 45, 104, 10, 1), ZP, 2.4, "hi", { steps: 3 })];
  for (let i = 0; i < 12; i++) { const x = SX + 4 + i * 8.4, on = (1280 >> (11 - i)) & 1; lamps.push(path(on ? "lampon" : "lamp", k.ring(x, 50, 2.9, ZP + 2.4, P, 24)), L(k.ring(x, 50, 2.9, ZP + 2.4, P, 24), { tone: "hi" })); if (on) lamps.push(`<circle class="cm-halo" cx="${at([x, 50, ZP + 2.4])[0].toFixed(1)}" cy="${at([x, 50, ZP + 2.4])[1].toFixed(1)}" r="10"/>`); }
  out.push(card("column-adc", lamps.join("")));
  return out.join("");
}
// ---------- the same count, taken again and again ----------
function tray() {
  const x0 = 134, y0 = F + 14, out = [slab(box(x0, y0, 110, 38, 2), ZB, 3, "hi", { steps: 4 })];
  let s = 7; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647, gauss = () => Math.sqrt(-2 * Math.log(rnd())) * Math.cos(6.283 * rnd());
  for (let i = 0; i < 9; i++) rnd();
  for (let j = 0; j < 4; j++) for (let i = 0; i < 13; i++) { const h = Math.max(5, Math.min(21, 13 + gauss() * 3)); out.push(wrap("cm-pillar", slab(box(x0 + 4 + i * 8, y0 + 3.4 + j * 8.2, 5.4, 5.4, 0.4), ZB + 3, h, "hi", { crease: "none" }))); }
  return card("shot-noise", out.join(""));
}

const BODY = [lower(), wiring(), silicon(), devices(), cover(), light(), ledge(), tray()];
write({
  file: "pixel", fig: "Fig 4", title: "Un pixel en coupe",
  label: "Un groupe de pixels scié par le milieu. En haut, une demi-bosse transparente, puis une couche de résine rouge. Dessous, un bloc de silicium avec deux puits bleutés séparés par de minces murs ; des rayons rouges s'y enfoncent à des profondeurs différentes et de petites billes bleues, les électrons, s'amassent au fond. Au pied du silicium, deux portes en forme de T encadrent un îlot orangé, relié par un fil de cuivre à un transistor. Plus bas, des couches de fils, des plots de cuivre face à face et une seconde puce qui dépasse à droite. Elle porte un escalier, deux tubes gradués et douze voyants, dont deux allumés. Devant, un plateau de petits piliers de hauteurs inégales.",
  caption: "On voit deux des quatre cases du groupe. L'épaisseur des couches et la place des transistors sont simplifiées. Les deux voyants allumés écrivent 1 280 en binaire : 1 024 + 256. Sur le plateau, chaque pilier est le même pixel photographié une fois de plus ; les écarts sont grossis environ dix fois.",
  body: [`<g class="cm">`, ...BODY, `</g>`],
  paths: {
    c16: [[34, F, FT + DH + 20], [33, F, FT + DH * 0.89], [36.5, F, SI], [38, F, 46], [44, F, 36], [40, F, 24]],
    c17: [[14, F, 17], [40, F, 20], [80, F, 20], [106, F, 17]],
    c18: [[42, F, 16], [49, F, 12], [54, F, 6], [60, F, 4]],
    c19: [[60, F, 4], [60, F, -12.3], [97.5, F, -12.3], [97.5, F, -4], [107, F, -4], [107, F, -20], [99.5, F, -20], [99.5, F, ZW - 4], [W, 40, ZP], [224, 40, ZP], [234, 22, ZP + 28]],
    c20: [[99.5, F, ZW], [99.5, F, ZP], [W, 40, ZP], [SX - 5, 31, ZP], [SX - 5, 31, ZP + LEVEL * SH], [SX + LEVEL * SW, 31, ZP + LEVEL * SH], [SX + 12.4, 50, ZP + 3], [SX + 29.2, 50, ZP + 3]],
  },
  readouts: { c16: "≈ 2 eV > 1,1 eV · 2,8 µm", c17: "3 200 × 0,6 = 1 920 ± 44", c18: "1 920 × 0,16 mV = 307 mV", c19: "plein − vide · ± 1,5 e⁻", c20: "1 920 ÷ 1,5 = 1 280" },
  holds: { c17: 1.4, c18: 1.5, c20: 1.5 },
  anchors: {
    photodiode: [22, F, 48], photon: [33, F, FT + DH * 0.89], "deep-trench": [60, F, 44], "quantum-efficiency": [38, F, 46], "full-well": [82, F, 20], "shot-noise": [190, F + 34, ZB + 14],
    "transfer-gate": [45, F, -3.6], "floating-diffusion": [60, F, 4], "source-follower": [97.5, F, -3.6], "double-sampling": [234, 22, ZP + 14], "read-noise": [220, 14, ZP + 6], "column-adc": [SX + 9 * SW, 28, ZP + 6 * SH], "stacked-sensor": [40, F, ZB + 10],
  },
  extraLive: `
const EL = ${JSON.stringify(EL)}, F = ${F}, els = EL.map((_, i) => svg.querySelector('[data-el="' + i + '"]'));
// step c18: the charge leaves the wells for the island, one after the other
function phaseFrame({ index, d, total, calm }) {
  const t = Math.max(0, Math.min(1, d / (total || 1)));
  EL.forEach((p, i) => {
    let q = 0;
    if (index === 2 && !calm) q = Math.max(0, Math.min(1, t * 2.2 - (i % 15) * 0.08));
    const to = [p[0] < 60 ? 57.5 : 62.5, F, 4], a = iso(p, P), b = iso([p[0] + (to[0] - p[0]) * q, F, p[2] + (to[2] - p[2]) * q], P);
    els[i].setAttribute('transform', q ? 'translate(' + (b[0] - a[0]).toFixed(2) + ' ' + (b[1] - a[1]).toFixed(2) + ')' : '');
  });
}
`,
  extraCss: `<style>${CSS}
.hwf-figure .cm-si{fill:color-mix(in srgb,#7e86a8 55%,var(--anatomy-top))}.hwf-figure .cm-si2{fill:color-mix(in srgb,#7e86a8 34%,var(--anatomy-shade-3))}
.hwf-figure .cm-wire{fill:var(--anatomy-top)}.hwf-figure .cm-wire2{fill:var(--anatomy-shade-3)}
.hwf-figure .cm-bondlayer{fill:var(--anatomy-shade-3)}.hwf-figure .cm-bondlayer2{fill:var(--anatomy-shade-2)}
.hwf-figure .cm-logic{fill:color-mix(in srgb,#7e86a8 30%,var(--anatomy-top))}.hwf-figure .cm-logic2{fill:color-mix(in srgb,#7e86a8 16%,var(--anatomy-shade-3))}
.hwf-figure .cm-ledge{fill:color-mix(in srgb,#7e86a8 42%,var(--anatomy-top))}
.hwf-figure .cm-well{fill:color-mix(in srgb,#6fb6d6 50%,var(--anatomy-top));stroke:#a9d9ec;stroke-width:.7px}
.hwf-figure .cm-heart{fill:color-mix(in srgb,#6fb6d6 74%,var(--anatomy-top))}
.hwf-figure .cm-oxide{fill:color-mix(in srgb,var(--anatomy-hi) 70%,var(--anatomy-mid))}
.hwf-figure .cm-island{fill:#e0945a;stroke:#ffe0c2;stroke-width:.8px}
.hwf-figure .cm-sd{fill:#b98a63;stroke:#f0cda9;stroke-width:.6px}
.hwf-figure .cm-gate{fill:#b9a6e0;stroke:#eee6ff;stroke-width:.7px}
.hwf-figure .cm-poly{fill:#9385bd}
.hwf-figure .cm-redtop{fill:#d3666b}
.hwf-figure .cm-bump{fill:color-mix(in srgb,#a9cbe2 42%,var(--anatomy-top))}.hwf-figure .cm-bumpcut{fill:color-mix(in srgb,#a9cbe2 64%,var(--anatomy-top))}
.hwf-figure .cm-domeedge{fill:none;stroke:#eef4fa;stroke-width:.8px}
.hwf-figure .cm-glint{fill:none;stroke:#fff;stroke-width:2px;stroke-linecap:round;opacity:.8}
.hwf-figure .cm-drift{fill:none;stroke:#7fd8f5;stroke-width:1.1px;stroke-dasharray:1.5 3;stroke-linecap:round}
.hwf-figure .cm-wireon{fill:none;stroke:#e0a26c;stroke-width:2px;stroke-linejoin:round}
.hwf-figure .cm-level{fill:none;stroke:#7fd8f5;stroke-width:2.2px;stroke-linecap:round}
.hwf-figure .cm-reached .iso-top{fill:#c98d5a}.hwf-figure .cm-reached .iso-shade[data-shade]{fill:#8a5d38}
.hwf-figure .cm-charge{fill:#5fb4d2}.hwf-figure .cm-charget{fill:#a5e6ff}
.hwf-figure .cm-lamp{fill:var(--anatomy-shade-1)}.hwf-figure .cm-lampon{fill:#ffd58a}.hwf-figure .cm-halo{fill:#ffd58a;opacity:.18}
.hwf-figure .cm-pillar .iso-top{fill:color-mix(in srgb,#7fd8f5 62%,var(--anatomy-top))}.hwf-figure .cm-pillar .iso-shade[data-shade]{fill:color-mix(in srgb,#7fd8f5 26%,var(--anatomy-shade-3))}
.hwf-figure .hwf-card[data-on] :is(.cm-si,.cm-logic,.cm-ledge,.cm-wire,.cm-bondlayer){fill:var(--anatomy-lit-top)}
.hwf-figure .hwf-card[data-on] :is(.cm-si2,.cm-logic2,.cm-wire2,.cm-bondlayer2){fill:var(--anatomy-lit-shade)}
.hwf-figure .hwf-card[data-on] .cm-well{fill:#6cc3e2}.hwf-figure .hwf-card[data-on] .cm-heart{fill:#a5e6ff}
.hwf-figure .hwf-card[data-on] [data-el] .cm-el{fill:#0f5470}
.hwf-figure .hwf-card[data-on] .cm-oxide{fill:#f2fbff}
.hwf-figure .hwf-card[data-on] .cm-island{fill:#ffb877;stroke:#fff}
.hwf-figure .hwf-card[data-on] .cm-gate{fill:#a5e6ff;stroke:#fff}.hwf-figure .hwf-card[data-on] .cm-sd{fill:#ffc894}
.hwf-figure .hwf-card[data-on] .cm-bump{fill:#7cb9d2}.hwf-figure .hwf-card[data-on] .cm-bumpcut{fill:#bfeaff}
.hwf-figure .hwf-card[data-on] .cm-reached .iso-top{fill:#ffcf9c}.hwf-figure .hwf-card[data-on] .cm-reached .iso-shade[data-shade]{fill:#c98d5a}
.hwf-figure .hwf-card[data-on] .cm-charge{fill:#a5e6ff}.hwf-figure .hwf-card[data-on] .cm-charget{fill:#fff}
.hwf-figure .hwf-card[data-on] .cm-wireon{stroke:#ffd9ae;stroke-width:2.8px}
.hwf-figure .hwf-card[data-on] .cm-pillar .iso-top{fill:#d9f6ff}
</style>`,
  en: {
    title: "One pixel in section",
    label: "A group of pixels sawn through the middle. At the top, half a clear bump, then a layer of red resin. Below, a block of silicon with two bluish wells separated by thin walls; red rays go in to different depths and small blue balls, the electrons, gather at the bottom. At the foot of the silicon, two T-shaped gates flank an orange island, joined by a copper wire to a transistor. Lower still, layers of wires, copper pads face to face, and a second chip that sticks out on the right. It carries a staircase, two gauge tubes and twelve lamps, two of them lit. In front, a tray of small pillars of uneven heights.",
    caption: "Two of the four cells of the group are visible. The thickness of the layers and the place of the transistors are simplified. The two lit lamps write 1,280 in binary: 1,024 + 256. On the tray, each pillar is the same pixel photographed one more time; the differences are magnified about ten times.",
    readouts: { c16: "≈ 2 eV > 1.1 eV · 2.8 µm", c17: "3,200 × 0.6 = 1,920 ± 44", c18: "1,920 × 0.16 mV = 307 mV", c19: "full − empty · ± 1.5 e⁻", c20: "1,920 ÷ 1.5 = 1,280" },
  },
});
