// Phase « L'image calculée » (c21–c25) of the camera page journey, framed by ../journey.mjs.
// The object: a piece of the phone's main board. The ribbon of the camera arrives on the left. At the back, the
// picture at each stage, as slides in holders: the raw mosaic, the eight frames one behind the other, the picture in
// full colour, and the screen of the phone. In front: three gain faders, the image processor with its lid off, a
// sample half grainy and half smoothed, the tone curve cut in a solid, and the 8 by 8 coefficients of a JPEG square.
// The portrait is drawn by a function; our pixel sits at column 2 816, row 1 152 of 4 096 by 3 072.
import { journey } from "../journey.mjs";
import { scene } from "./lib/common.mjs";

const BASE = { x: 0, y: 0, w: 252, d: 98, r: 5 };
const J = await journey({
  page: "camera", phase: "picture",
  fit: [[-34, 62, -8], [0, 98, -7], [252, 98, -7], [252, 0, 0], [96, 0, 48], [246, 30, 50]],
  azimuth: 62, elevation: 34, width: 760, height: 480, pad: 12,
});
const { k, P, at, L, D, poly, card, write, range, wrap, box, slab, cyl, top, area, onX, onY, path, ball, CSS } = scene(J);
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), bump = (v, c, w) => Math.exp(-(((v - c) / w) ** 2));
const srgb = (v) => (v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055);

// ---------- the portrait, in linear light ----------
const UP = 22.5 / 32, VP = 9.5 / 24; // the middle of its cell in the coarse drawing
function photo(u, v) {
  const x = (u - 0.592) * 3.8, y = (v - 0.335) * 2.85; // units: quarter of the width
  let c = [0.42 + 0.12 * (1 - v), 0.5 + 0.1 * (1 - v), 0.6 + 0.1 * (1 - v)]; // wall
  if (u < 0.3 && u > 0.06 && v > 0.12 && v < 0.62) c = Math.abs(u - 0.18) < 0.016 || Math.abs(v - 0.37) < 0.021 ? [0.6, 0.6, 0.58] : [0.72, 0.84, 0.98]; // a window
  const sh = y > 0.98 && Math.abs(x) < 0.34 + Math.sqrt(clamp((y - 0.98) / 0.7)) * 0.95;
  const skin = [0.5, 0.275, 0.188], shade = 1 - 0.32 * clamp((-x - 0.05) / 0.6) + 0.1 * bump(x, 0.35, 0.3);
  if ((x / 0.72) ** 2 + ((y + 0.12) / 0.88) ** 2 < 1 && !(y > 0.55)) c = [0.075, 0.04, 0.025]; // hair
  if (Math.abs(x) < 0.27 && y > 0.4 && y < 1.15) c = skin.map((s) => s * 0.72);
  if (sh && !(Math.abs(x) < 0.27 - (y - 0.98) * 0.6)) c = [0.1, 0.27, 0.36];
  if ((x / 0.57) ** 2 + ((y - 0.04) / 0.76) ** 2 < 1 && y > -0.42 + 0.25 * x) {
    c = skin.map((s) => s * shade);
    for (const e of [-0.24, 0.24]) { if (((x - e) / 0.12) ** 2 + ((y + 0.13) / 0.065) ** 2 < 1) c = [0.03, 0.03, 0.04]; if (Math.abs(x - e) < 0.15 && Math.abs(y + 0.29) < 0.036) c = [0.1, 0.05, 0.035]; }
    if (Math.abs(x + 0.03) < 0.055 && y > 0.02 && y < 0.24) c = skin.map((s) => s * 0.66);
    if (((x) / 0.21) ** 2 + ((y - 0.45) / 0.062) ** 2 < 1) c = [0.36, 0.1, 0.1];
  }
  return c;
}
const hex = (c) => "#" + c.map((v) => Math.round(Math.round(clamp(v) * 28) * 255 / 28)).map((v) => v.toString(16).padStart(2, "0")).join("");
// cells of a picture on the plane y = Y, grouped by colour
function pixels(Y, x0, z0, w, h, nx, ny, color) {
  const by = {};
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx;) {
    const c = color(i, j); let e = i + 1;
    while (e < nx && color(e, j) === c) e++; // equal neighbours make one strip
    if (c) (by[c] ??= []).push(onY(Y, x0 + (i * w) / nx, x0 + (e * w) / nx + (e < nx ? 0.06 : 0), z0 + h - ((j + 1) * h) / ny - (j < ny - 1 ? 0.06 : 0), z0 + h - (j * h) / ny));
    i = e;
  }
  return Object.entries(by).map(([c, d]) => `<path style="fill:${c}" d="${d.join("")}"/>`).join("");
}
const NX = 32, NY = 24, W = 44, H = 33;
const full = (nx, ny) => (i, j) => hex(photo((i + 0.5) / nx, (j + 0.5) / ny).map(srgb));
const raw = (i, j) => { const c = photo((i + 0.5) / NX, (j + 0.5) / NY), ch = i % 2 === 0 && j % 2 ? 0 : i % 2 && j % 2 === 0 ? 2 : 1, v = 0.12 + 0.88 * srgb(c[ch] * [0.8, 1, 0.45][ch]), o = [0.24 * v, 0.24 * v, 0.24 * v]; o[ch] = v * [0.9, 0.82, 0.98][ch]; return "#" + o.map((q) => Math.round(q * 15) * 17).map((q) => q.toString(16).padStart(2, "0")).join(""); };

// a slide in its holder: front plane at y
function slide(x, y, z0, inner, { foot = true, w = W, h = H } = {}) {
  return (foot ? slab(box(x + 3, y - 5, w - 6, 8, 0.8), 0, z0 - 0.6, "hi", { crease: "mid" }) : "") + slab(box(x - 1.6, y - 1.6, w + 3.2, 1.6, 0.2), z0, h + 3.2, "hi", { crease: "none" }) + (inner ? inner(y + 0.02, x, z0 + 1.6) + L(onY(y, x, x + w, z0 + 1.6, z0 + 1.6 + h), { tone: "hi" }) : "");
}
const mark = (Y, x0, z0, w, h, r = 1.4) => { const cx = x0 + UP * w, cz = z0 + (1 - VP) * h; return `<path class="cm-mark" d="${onY(Y, cx - r, cx + r, cz - r, cz + r)}"/>`; };
const spotOf = (x, y, z, w = W, h = H) => [x + UP * w, y, z + (1 - VP) * h];

// ---------- the board ----------
function board() {
  const out = [`<path class="iso-halo" d="${k.haloOf(BASE, -8, 6, P)}"/>`, wrap("cm-pcb", slab(BASE, -6, 6, "hi", { steps: 5, bevel: 0.7 }))];
  for (const [x, y] of k.corners(BASE, 5)) out.push(path("copper", k.ring(x, y, 2.6, 0, P, 20)), area("hole", k.ring(x, y, 1.4, 0, P, 16)));
  const t = [];
  for (let i = 0; i < 9; i++) t.push(top([[13, 54 + i * 1.7 + Math.floor(i / 3)], [17 + i * 0.4, 54 + i * 1.7 + Math.floor(i / 3)], [17 + i * 0.4, 47 - i * 0.9], [64 + i * 2, 47 - i * 0.9], [64 + i * 2, 54]], 0));
  for (let i = 0; i < 7; i++) t.push(top([[108, 60 + i * 3], [119 + i, 60 + i * 3], [119 + i, 44 - i * 1.1], [206 + i * 3, 44 - i * 1.1], [206 + i * 3, 34]], 0));
  out.push(`<path class="cm-trace" d="${t.join("")}"/>`);
  for (let i = 0; i < 26; i++) { const x = 118 + ((i * 37) % 124), y = 48 + ((i * 5) % 7); if (y < 52 && x < 200) continue; out.push(slab(box(x, y - 3, 2.2, 1.3, 0.1), 0, 0.9, "mid", { crease: "none" })); }
  for (let i = 0; i < 6; i++) out.push(slab(box(56, 60 + i * 5, 3, 1.8, 0.1), 0, 1.1, "hi", { crease: "none" }));
  return out.join("");
}
// ---------- the ribbon and its connector ----------
function link() {
  const prof = [[-34, -7], [-26, -6.6], [-16, -3], [-8, 2.4], [0, 4.4], [8, 4.4]], y0 = 51, y1 = 73, out = [];
  const strip = (a, b) => poly([...prof.map(([x, z]) => [x, a, z]), ...[...prof].reverse().map(([x, z]) => [x, b, z])], true);
  out.push(path("ribbonedge", poly([...prof.map(([x, z]) => [x, y1, z]), ...[...prof].reverse().map(([x, z]) => [x, y1, z - 1.2])], true)), path("ribbon", strip(y0, y1)), L(strip(y0, y1), { tone: "hi" }));
  const w = []; for (let i = 0; i < 9; i++) { const y = 54 + i * 1.7 + Math.floor(i / 3); w.push(poly(prof.map(([x, z]) => [x, y, z + 0.1]))); }
  out.push(`<path class="cm-turn" d="${w.join("")}"/>`, slab(box(3, 49, 10, 26, 0.8), 0, 5.4, "hi", { steps: 3, bevel: 0.5 }));
  out.push(range(9, (i) => slab(box(12.6, 53.5 + i * 1.7 + Math.floor(i / 3), 1.8, 0.9, 0), 0, 0.8, "none", { crease: "none" })).join(""));
  return card("sensor-link", out.join(""));
}
// ---------- the slides at the back ----------
const RX = 24, BX = 80, DX = 134, SY = 34, Z0 = 4;
const slides = () => [
  card("raw-image colour-filters", slide(RX, SY, Z0, (Y, x, z) => pixels(Y, x, z, W, H, NX, NY, raw) + mark(Y, x, z, W, H))),
  card("burst-merge", range(8, (i) => { const d = 7 - i, j = [[0, 0], [1.3, 0.7], [0.4, 1.6], [2, 1.1], [1, 2.4], [2.6, 1.8], [1.5, 3], [3, 2.6]][d]; return slide(BX + j[0], SY - d * 4.2, Z0 + j[1], d ? (Y, x, z) => pixels(Y, x, z, W, H, 16, 12, (a, b) => (b < 2 || a > 13 ? raw(a * 2 + (b % 2), b * 2 + (a % 2)) : null)) : (Y, x, z) => pixels(Y, x, z, W, H, NX, NY, raw) + mark(Y, x, z, W, H), { foot: !d }); }).join("")),
  card("demosaicing", slide(DX, SY, Z0, (Y, x, z) => pixels(Y, x, z, W, H, NX, NY, full(NX, NY)) + mark(Y, x, z, W, H))),
];
// ---------- the phone ----------
const PX = 188, PW = 58, PZ = 5;
function phone() {
  const out = [slab(box(PX + 12, SY - 8, PW - 24, 13, 1), 0, 4.4, "hi", { crease: "mid" }), slab(box(PX - 4, SY - 3.4, PW + 8, 3.4, 1.4), PZ, 41, "hi", { steps: 5, bevel: 0.4 })];
  const x = PX + 5, z = PZ + 2.6, w = 48, h = 36;
  out.push(path("glassface", onY(SY + 0.01, PX - 2.2, PX + PW + 2.2, PZ + 1.8, PZ + 39.4)), pixels(SY + 0.03, x, z, w, h, 48, 36, full(48, 36)), L(onY(SY, PX - 2.2, PX + PW + 2.2, PZ + 1.8, PZ + 39.4), { tone: "hi" }), mark(SY + 0.04, x, z, w, h, 1.5));
  const p = at([PX + 1.4, SY, PZ + 20.6]); out.push(`<circle class="cm-void" cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="2.2"/><circle class="cm-shine" cx="${(p[0] - 0.5).toFixed(1)}" cy="${(p[1] - 0.6).toFixed(1)}" r=".7"/>`);
  return card("compression tone-curve", out.join(""));
}
// ---------- three gain faders: red 1.25, green 1, blue 2.5 ----------
function faders() {
  const b = box(18, 60, 34, 32, 1.4), out = [slab(b, 0, 4, "hi", { steps: 4, bevel: 0.6 })];
  const Y = (g) => 89 - g * 8.4;
  [["red", 1.25], ["green", 1], ["blue", 2.5]].forEach(([c, g], i) => {
    const x = 24.5 + i * 10.5;
    out.push(area("hole", top([[x - 0.9, Y(0)], [x + 0.9, Y(0)], [x + 0.9, Y(3.1)], [x - 0.9, Y(3.1)]], 4, true)), L(range(13, (n) => top([[x + 1.8, Y(n / 4)], [x + (n % 4 ? 3 : 4.2), Y(n / 4)]], 4)).join(""), { tone: "mid" }));
    out.push(path(c, top([[x - 0.9, Y(0)], [x + 0.9, Y(0)], [x + 0.9, Y(g)], [x - 0.9, Y(g)]], 4.05, true)), wrap(`cm-knob-${c}`, slab(box(x - 3.4, Y(g) - 1.9, 6.8, 3.8, 0.6), 4, 4.4, "hi", { crease: "none" })), L(poly([[x - 3.2, Y(g), 8.4], [x + 3.2, Y(g), 8.4]]), { tone: "hi" }));
  });
  return card("white-balance", out.join(""));
}
// ---------- the image processor, lid off ----------
function processor() {
  const out = [wrap("cm-pcb", slab(box(62, 54, 46, 38, 1), 0, 2.4, "hi", { steps: 3 }))];
  for (let i = 0; i < 20; i++) for (const y of [56, 90]) out.push(path("copper", top([[64.6 + i * 2.1, y - 0.5], [65.8 + i * 2.1, y - 0.5], [65.8 + i * 2.1, y + 0.5], [64.6 + i * 2.1, y + 0.5]], 2.4, true)));
  out.push(slab(box(67, 58.6, 36, 28.6, 0.5), 2.4, 2, "hi", { crease: "none" }), path("die", top([[67, 58.6], [103, 58.6], [103, 87.2], [67, 87.2]], 4.4, true)));
  const r = (x, y, w, d) => top([[x, y], [x + w, y], [x + w, y + d], [x, y + d]], 4.4, true);
  const blocks = [[68, 59.6, 9, 8], [78, 59.6, 9, 8], [68, 68.6, 9, 6], [78, 68.6, 9, 6], [88, 59.6, 14, 15], [68, 75.6, 7, 10.6], [96, 75.6, 6, 10.6]];
  out.push(path("block", blocks.map((q) => r(...q)).join("")), L(blocks.map((q) => r(...q)).join(""), { tone: "mid" }));
  out.push(L(range(6, (i) => top([[88 + 2.3 * (i + 0.6), 59.6], [88 + 2.3 * (i + 0.6), 74.6]], 4.4)).join("") + range(4, (i) => top([[68, 77 + i * 2.4], [75, 77 + i * 2.4]], 4.4)).join(""), { tone: "lo" }));
  // the image part: a grid of small units
  out.push(path("isp", r(76, 75.6, 19, 10.6)), L(range(7, (i) => top([[76 + i * 2.7, 75.6], [76 + i * 2.7, 86.2]], 4.4)).join("") + range(3, (i) => top([[76, 78.2 + i * 2.7], [95, 78.2 + i * 2.7]], 4.4)).join("") + r(76, 75.6, 19, 10.6), { tone: "hi" }));
  return card("image-processor", out.join(""));
}
// ---------- the sample: grain on the left, smoothed on the right ----------
function sample() {
  let s = 11; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647; range(9, rnd); const NOISE = range(480, rnd);
  return card("noise-reduction", slide(120, 88, 3.4, (Y, x, z) => pixels(Y, x, z, 24, 20, 24, 20, (i, j) => { const v = 1.03 - 0.02 * Math.floor(j / 4), g = i < 12 ? 1 + (NOISE[j * 24 + i] - 0.5) * 0.7 : 1; return hex([0.737, 0.561, 0.47].map((c) => c * v * g)); }) + `<path class="cm-mark" d="${poly([[x + 12, Y, z], [x + 12, Y, z + 20]])}"/>`, { w: 24, h: 20 }));
}
// ---------- the tone curve, cut in a solid ----------
const TX = 153, TY = 88, TW = 38, TH = 25, TD = 18;
function curve() {
  const n = 26, pts = range(n + 1, (i) => { const u = (i / n) ** 1.6; return [TX + TW * u, 1 + TH * srgb(u)]; }), out = [slab(box(TX - 2, TY - TD - 2, TW + 4, TD + 4, 1), 0, 1, "hi", { crease: "none" })];
  for (let i = 0; i < n; i++) { const [a, za] = pts[i], [b, zb] = pts[i + 1], g = 34 + 46 * (1 - Math.min(1, (zb - za) / (b - a) / 3)); out.push(`<path class="cm-slope" style="--g:${g.toFixed(0)}%" d="${poly([[a, TY - TD, za], [b, TY - TD, zb], [b, TY, zb], [a, TY, za]], true)}"/>`); }
  const end = pts[n], face = poly([[TX, TY, 1], ...pts.map(([x, z]) => [x, TY, z]), [end[0], TY, 1]], true);
  out.push(path("curveend", onX(end[0], TY - TD, TY, 1, end[1])), path("curveface", face));
  const g = range(3, (i) => poly([[TX + (TW * (i + 1)) / 4, TY, 1], [TX + (TW * (i + 1)) / 4, TY, 1 + TH * srgb((i + 1) / 4)]])).join("");
  out.push(L(g, { tone: "mid" }), L(poly([[TX, TY, 1], [TX + TW, TY, 1 + TH]]), { tone: "mid" }));
  out.push(`<path class="cm-level" d="${poly([[TX + TW / 2, TY, 1], [TX + TW / 2, TY, 1 + TH * srgb(0.5)], [TX, TY, 1 + TH * srgb(0.5)]].slice(0, 2))}"/>`, ball([TX + TW / 2, TY, 1 + TH * srgb(0.5)], 3, "phr"));
  out.push(L(face + poly([...pts.map(([x, z]) => [x, TY - TD, z]), [end[0], TY, end[1]]]) + poly([[TX, TY, 1], [TX, TY - TD, 1]]) + onX(end[0], TY - TD, TY, 1, end[1]), { tone: "hi" }));
  return card("tone-curve", out.join(""));
}
// ---------- the 8 by 8 square: a few big coefficients in the corner, the rest near zero ----------
function dct() {
  const x0 = 206, y0 = 58, s = 3.9, out = [slab(box(x0 - 2, y0 - 2, 8 * s + 4, 8 * s + 4, 1), 0, 2, "hi", { steps: 3 })];
  for (let j = 0; j < 8; j++) for (let i = 0; i < 8; i++) { const w = i + j, h = w > 6 ? 0.5 : 0.8 + 17 * Math.exp(-w * 0.62) * (0.75 + 0.25 * Math.cos(i * 2.1 + j * 1.3)); out.push(wrap(w > 6 ? "cm-zero" : "cm-coef", slab(box(x0 + i * s + 0.3, y0 + j * s + 0.3, s - 0.6, s - 0.6, 0.2), 2, h, "hi", { crease: "none" }))); }
  return card("compression", out.join(""));
}

const BODY = [board(), link(), ...slides(), phone(), faders(), processor(), sample(), curve(), dct()];
const RS = spotOf(RX, SY, Z0 + 1.6), BS = spotOf(BX, SY, Z0 + 1.6), DS = spotOf(DX, SY, Z0 + 1.6), FS = spotOf(PX + 5, SY, PZ + 2.6, 48, 36);
write({
  file: "picture", fig: "Fig 5", title: "L'image calculée",
  label: "Un morceau de carte mère de téléphone. À gauche, la nappe de la caméra arrive dans son connecteur. Au fond, quatre images dressées : un portrait en mosaïque de cases rouges, vertes et bleues ; huit images presque identiques l'une derrière l'autre ; le portrait en couleurs ; le même portrait sur l'écran d'un téléphone. Devant, trois curseurs rouge, vert et bleu ; une grande puce ouverte ; un échantillon de peau granuleux d'un côté et lisse de l'autre ; un bloc dont le dessus suit une courbe ; un carré de huit colonnes sur huit, hautes dans un coin et presque plates ailleurs.",
  caption: "Les images sont dessinées avec 32 cases de large au lieu de 4 096. Le petit cadre suit notre pixel d'une étape à l'autre. Dans la réalité, tout se passe dans la puce et dans sa mémoire. Sur le bloc courbe, la bille est à la moitié de la lumière et presque aux trois quarts de la hauteur.",
  body: [`<g class="cm">`, ...BODY, `</g>`],
  paths: {
    c21: [[-30, 62, -6.5], [-8, 62, 2.6], [8, 62, 5.4], [17, 60, 0], [18, 46, 0], RS],
    c22: [[BS[0] + 3, SY - 29, BS[2] + 2.6], BS, [BS[0], 50, 0], [85, 80, 4.4]],
    c23: [[85, 80, 4.4], [56, 82, 0], [24.5, 89, 5], [24.5, 78.5, 8.4]],
    c24: [RS, [RS[0], 46, 0], [DS[0], 46, 0], DS],
    c25: [[132, 88, 14], [TX + TW / 2, TY, 1], [TX + TW / 2, TY, 1 + TH * srgb(0.5)], [208, 60, 18], FS],
  },
  readouts: { c21: "151 Mbit en 10 ms ≈ 15 Gbit/s", c22: "8 × 1 920 = 15 360 ± 124", c23: "1 280 × 1,25 = 1 600", c24: "1 mesurée + 2 déduites", c25: "0,5 → 188 · 38 Mo → ≈ 4 Mo" },
  holds: { c22: 1.4, c25: 1.7 },
  anchors: {
    "sensor-link": [-6, 60, 3], "raw-image": [RX + 14, SY, 30], "burst-merge": [BX + 24, SY - 29, 40], "image-processor": [85, 80, 4.4], "white-balance": [35, 80, 4],
    demosaicing: [DX + 14, SY, 30], "colour-filters": [RX + 14, SY, 30], "tone-curve": [TX + TW / 2, TY - 9, 1 + TH * srgb(0.5)], "noise-reduction": [132, 88, 20], compression: [208, 60, 19],
  },
  extraCss: `<style>${CSS}
.hwf-figure .cm-pcb .iso-top{fill:color-mix(in srgb,#4f8f86 26%,var(--anatomy-top))}
.hwf-figure .cm-trace{fill:none;stroke:color-mix(in srgb,#e0a26c 55%,var(--anatomy-top));stroke-width:.9px;stroke-linejoin:round}
.hwf-figure .cm-turn{fill:none;stroke:#e0a26c;stroke-width:1.2px}
.hwf-figure .cm-ribbon{fill:#a9713f}.hwf-figure .cm-ribbonedge{fill:#6d482b}
.hwf-figure .cm-mark{fill:none;stroke:#fff;stroke-width:1.5px}
.hwf-figure .cm-glassface{fill:var(--anatomy-shade-1)}
.hwf-figure .cm-block{fill:color-mix(in srgb,#8f8ac0 30%,var(--anatomy-top))}.hwf-figure .cm-isp{fill:color-mix(in srgb,#8f8ac0 80%,var(--anatomy-top))}
.hwf-figure .cm-knob-red .iso-top{fill:#c8565c}.hwf-figure .cm-knob-green .iso-top{fill:#5da673}.hwf-figure .cm-knob-blue .iso-top{fill:#5b7fd0}
.hwf-figure .cm-slope{fill:color-mix(in srgb,var(--anatomy-hi) var(--g),var(--anatomy-shade-3));stroke:none}
.hwf-figure .cm-curveface{fill:color-mix(in srgb,var(--anatomy-top) 80%,var(--anatomy-mid))}.hwf-figure .cm-curveend{fill:var(--anatomy-shade-3)}
.hwf-figure .cm-level{fill:none;stroke:#ff8a86;stroke-width:1.8px}
.hwf-figure .cm-coef .iso-top{fill:color-mix(in srgb,#e2c07a 70%,var(--anatomy-top))}
.hwf-figure .hwf-card[data-on] .cm-pcb .iso-top{fill:var(--anatomy-lit-top)}
.hwf-figure .hwf-card[data-on] .cm-block{fill:color-mix(in srgb,#8fd3f0 45%,var(--anatomy-lit-shade))}.hwf-figure .hwf-card[data-on] .cm-isp{fill:#d9f6ff}
.hwf-figure .hwf-card[data-on] .cm-ribbon{fill:#e0a26c}.hwf-figure .hwf-card[data-on] .cm-turn{stroke:#fff0dc}
.hwf-figure .hwf-card[data-on] .cm-curveface{fill:var(--anatomy-lit-top)}.hwf-figure .hwf-card[data-on] .cm-curveend{fill:var(--anatomy-lit-shade)}
.hwf-figure .hwf-card[data-on] .cm-slope{fill:color-mix(in srgb,#c9f0fb var(--g),var(--anatomy-lit-shade))}
.hwf-figure .hwf-card[data-on] .cm-coef .iso-top{fill:#ffe3a6}
.hwf-figure .hwf-card[data-on] .cm-knob-red .iso-top{fill:#ff7a7c}.hwf-figure .hwf-card[data-on] .cm-knob-green .iso-top{fill:#7fdc99}.hwf-figure .hwf-card[data-on] .cm-knob-blue .iso-top{fill:#83a6ff}
</style>`,
  en: {
    title: "The computed picture",
    label: "A piece of a phone's main board. On the left, the camera's ribbon arrives in its connector. At the back, four upright pictures: a portrait as a mosaic of red, green and blue cells; eight nearly identical pictures one behind the other; the portrait in colour; the same portrait on the screen of a phone. In front, three sliders in red, green and blue; a large open chip; a skin sample grainy on one side and smooth on the other; a block whose top follows a curve; a square of eight columns by eight, tall in one corner and almost flat elsewhere.",
    caption: "The pictures are drawn 32 cells wide instead of 4,096. The small frame follows our pixel from one stage to the next. In reality everything happens inside the chip and its memory. On the curved block, the ball is at half the light and almost three quarters of the height.",
    readouts: { c21: "151 Mbit in 10 ms ≈ 15 Gbit/s", c22: "8 × 1,920 = 15,360 ± 124", c23: "1,280 × 1.25 = 1,600", c24: "1 measured + 2 deduced", c25: "0.5 → 188 · 38 MB → ≈ 4 MB" },
  },
});
