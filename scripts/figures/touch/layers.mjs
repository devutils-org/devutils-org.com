// Phase « Le téléphone, couche par couche » (e01–e05) of the touchscreen page journey, framed by ../journey.mjs.
// The object: a phone taken apart, screen side up, as a staircase of layers in millimetres. In front, the
// body with its battery, board, camera modules, haptic motor and fingerprint reader; then the lit OLED panel
// with its ribbon folded under it, the sealing layers that carry the touch grid, the sheet of adhesive and
// the cover glass, on which a fingertip rests. Thicknesses are enlarged.
import { journey } from "../journey.mjs";
import { scene } from "./lib/common.mjs";

const LP = 150, WP = 71, STEP = [15, -39, 19];
const lay = (n) => ({ x: STEP[0] * n, y: STEP[1] * n, z: 12 + STEP[2] * n });
const OL = lay(1), TL = lay(2), AD = { ...lay(3), z: lay(3).z - 4 }, GL = { ...lay(3), z: lay(3).z + 5 };
const J = await journey({
  page: "touch", phase: "layers",
  fit: [[0, WP, -1], [LP, WP, -1], [0, 0, 6], [0, WP, 6], [GL.x, GL.y, GL.z + 2], [GL.x + LP, GL.y, GL.z], [GL.x + LP, GL.y + WP, GL.z], [GL.x + 120, GL.y + 20, GL.z + 50]],
  azimuth: 60, elevation: 30, width: 760, height: 540, pad: 14,
});
const { k, P, at, S, L, D, poly, card, write, range, wrap, box, slab, cyl, top, outline, area, onX, onY, tube, curve, finger, CSS } = scene(J);
const AW = 65.6, AL = 145.9, IX = (LP - AL) / 2, IY = (WP - AW) / 2;
const plate = (o, h, tone = "hi", opt = {}) => slab({ x: o.x, y: o.y, w: LP, d: WP, r: 9 }, o.z, h, tone, { steps: 6, crease: "mid", ...opt });
const ellipse = (cx, cy, r, z, a = 0, b = 2 * Math.PI, n = 28) => range(n + 1, (i) => [cx + r * Math.cos(a + ((b - a) * i) / n), cy + r * Math.sin(a + ((b - a) * i) / n), z]);

// ---------- the body ----------
function body() {
  const o = [`<path class="iso-halo" d="${k.haloOf({ x: 0, y: 0, w: LP, d: WP, r: 9 }, -2, 8, P)}"/>`];
  o.push(wrap("tc-light", slab({ x: 0, y: 0, w: LP, d: WP, r: 10 }, -1, 7, "hi", { steps: 8, crease: "hi" })));
  const F = { x: 2.2, y: 2.2, w: LP - 4.4, d: WP - 4.4, r: 8 };
  o.push(area("deep", outline(F, 6, 8)), L(outline(F, 6, 8), { tone: "mid" }));
  // buttons on the near edge, screws
  o.push(wrap("tc-metal", slab(box(46, WP, 12, 0.9, 0.3), 1.4, 2.2, "hi")), wrap("tc-metal", slab(box(64, WP, 22, 0.9, 0.3), 1.4, 2.2, "hi")));
  // main board, over the whole width at the top of the phone
  const z = 6.2, B = [];
  B.push(wrap("tc-board", slab(box(24, 6, 34, 59, 1.2), z, 1.1, "hi", { crease: "mid" })), wrap("tc-board", slab(box(5, 34, 19, 31, 1.2), z, 1.1, "hi", { crease: "mid" })));
  const zb = z + 1.1;
  const tr = [];
  for (let i = 0; i < 7; i++) tr.push(top([[27 + i * 1.3, 53], [27 + i * 1.3, 49.5 + i * 0.4], [45, 47.5 + i * 0.4]], zb));
  B.push(L(tr.join(""), { tone: "lo" }));
  const chip = (x, y, w, d, h, cls = "", extra = "") => { const s = slab(box(x, y, w, d, 0.5), zb, h, "hi", { crease: "mid", bevel: 0.3 }) + extra; return cls ? wrap(cls, s) : s; };
  B.push(chip(28, 9, 14, 14, 1.6, "tc-metal"), chip(44, 9, 11, 13, 1.4));
  B.push(chip(27, 27, 15, 15, 2, "tc-light", L(outline(box(29.5, 29.5, 10, 10, 0.4), zb + 2) + k.ring(30.8, 30.8, 0.6, zb + 2, P, 12), { tone: "mid" })));
  B.push(chip(45, 26, 10, 12, 1.4), chip(45, 40.5, 5, 5, 1.2), chip(51.5, 41, 4, 4, 1));
  for (let i = 0; i < 6; i++) B.push(slab(box(29 + i * 2.6, 44.2, 1.6, 0.9, 0), zb, 0.7, "mid"));
  B.push(chip(7, 37, 13, 11, 1.4, "tc-metal"), chip(7.5, 51, 6, 9, 1.2), chip(16, 51, 5, 5, 1.1));
  for (const [x, y] of [[26, 62.6], [55.6, 62.6], [7.4, 62.4], [55.6, 8.4]]) B.push(area("pad", k.ring(x, y, 1.1, zb, P, 14)), L(k.ring(x, y, 1.1, zb, P, 14) + top([[x - 0.7, y], [x + 0.7, y]], zb), { tone: "hi" }));
  // cameras
  const cams = [];
  for (const y of [9, 22]) cams.push(slab(box(6, y - 4.6, 14, 11.6, 1), z, 2.4, "hi", { crease: "mid" }), cyl(13, y + 1.2, 4.4, z + 2.4, 1.6, "hi"), area("deep", k.ring(13, y + 1.2, 3, z + 4, P, 24)), L(k.ring(13, y + 1.2, 3, z + 4, P, 24), { tone: "hi" }), `<path class="tc-hi" d="${k.ring(12.2, y + 0.6, 0.6, z + 4, P, 12)}"/>`);
  o.push(cams.join(""), card("main-board", B.join("")));
  // battery
  o.push(slab(box(61, 6, 52, 58, 1.6), z - 0.2, 3, "hi", { steps: 3, crease: "mid", bevel: 0.5 }), L(top([[64, 8.6], [110, 8.6]], z + 2.8) + top([[64, 61.4], [92, 61.4]], z + 2.8), { tone: "mid" }), `<path class="tc-pad" d="${top([[66, 52], [78, 52], [78, 53.2], [66, 53.2]], z + 2.8, true)}${top([[66, 55], [86, 55], [86, 56], [66, 56]], z + 2.8, true)}"/>`);
  // bottom: small board, speaker, haptic motor, socket
  o.push(wrap("tc-board", slab(box(117, 6, 28, 59, 1.4), z, 1, "hi", { crease: "mid" })));
  o.push(wrap("tc-metal", slab(box(140, 28, 7.6, 9, 1), z + 1, 2.4, "hi")));
  o.push(slab(box(119, 8, 18, 17, 1.4), z + 1, 2.6, "hi", { crease: "mid", steps: 3 }), D(range(12, (i) => at([122 + (i % 4) * 3.4, 12 + Math.floor(i / 4) * 3.4, z + 3.6])), { size: 0.7, tone: "hi" }));
  return o.join("");
}
const reader = () => { const x = 99, y = 50.5, z = 9.2; return card("under-display-fingerprint", slab(box(x - 1.6, y - 1.6, 11.2, 11.2, 0.8), z, 0.6, "mid") + wrap("tc-metal", slab(box(x, y, 8, 8, 0.4), z + 0.6, 0.8, "hi", { crease: "hi" })) + L(range(4, (i) => k.pathOf(ellipse(x + 4, y + 4.6, 0.9 + i * 0.9, z + 1.4, Math.PI * 0.95, Math.PI * 2.05, 14).map(at))).join(""), { tone: "hi" })); };

// ---------- the panel's ribbon with the touch chip ----------
const FY = [42, 62]; // its width along y, over the body
function ribbon() {
  const z = 8.2, xe = OL.x + LP - 1, o = [], w0 = FY[0], w1 = FY[1];
  // under the panel: flat on the body, then the bend up to the panel's end
  o.push(wrap("tc-flex", slab(box(117, w0, 31, w1 - w0, 0.6), z, 0.5, "hi")));
  const tail = [[117.5, 52], [116, 52], [116, 58.5], [60, 63], [57, 60.5]];
  o.push(wrap("tc-flex", S(k.extrude([[118, 58.6], [118, 61.8], [112, 63.6], [58, 63.6], [55, 63.6], [55, 57], [58, 57], [58, 60.4], [111, 60.4]].map((p) => p), 9.4, 0.35, P, { convex: false }), { tone: "hi", crease: "mid" })));
  o.push(slab(box(50, 56, 8, 7.4, 0.5), 7.4, 2.6, "hi", { crease: "mid" }), D(range(8, (i) => at([51 + (i % 4) * 2, i < 4 ? 57.4 : 62, 10])), { size: 0.55, tone: "hi" }));
  const lines = range(9, (i) => top([[136.5, w0 + 2.6 + i * 1.9], [147.5, w0 + 2.6 + i * 1.9]], z + 0.5)).join("") + range(5, (i) => top([[117.6, 49 + i * 1.7], [124, 49 + i * 1.7]], z + 0.5)).join("");
  o.push(L(lines, { tone: "mid" }));
  const chip = card("touch-controller", wrap("tc-light", slab(box(124.5, 45.6, 11, 13, 0.5), z + 0.5, 1.8, "hi", { crease: "hi", bevel: 0.4 })) + L(outline(box(126.5, 47.6, 7, 9, 0.3), z + 2.3) + k.ring(126.4, 47.4, 0.5, z + 2.3, P, 10), { tone: "mid" }));
  return { low: card("touch-flex", o.join("")), chip };
}
// the bend: a curved sheet from the ribbon up to the end of a layer
function bend(xa, za, xb, zb, ya0, ya1, yb0, yb1, cls = "") {
  const n = 14, c = range(n + 1, (i) => { const t = i / n, e = t * t * (3 - 2 * t), x = (1 - t) ** 3 * xa + 3 * (1 - t) ** 2 * t * (xa + 13) + 3 * (1 - t) * t * t * (xb + 13) + t ** 3 * xb; return [x, ya0 + (yb0 - ya0) * e, ya1 + (yb1 - ya1) * e, za + (zb - za) * (3 * t * t - 2 * t * t * t)]; });
  const a = c.map(([x, y0, , z]) => [x, y0, z]), b = c.map(([x, , y1, z]) => [x, y1, z]);
  const rib = range(7, (q) => poly(c.map(([x, y0, y1, z]) => [x, y0 + ((y1 - y0) * (q + 1)) / 8, z]))).join("");
  return `<g class="iso-solid ${cls}"><path class="iso-top" d="${poly([...a, ...b.reverse()], true)}"/>${L(rib, { tone: "mid" })}<path class="iso-line iso-edge" data-tone="hi" d="${poly([...a, ...b], true)}"/></g>`;
}

// ---------- the panel, lit: a music player ----------
// (u, v): pixels across and down the screen, 1080 × 2400
const scr = (o, z) => (u, v) => [o.x + IX + (v / 2400) * AL, o.y + WP - IY - (u / 1080) * AW, z];
function panel() {
  const z = OL.z + 1.6, p = scr(OL, z), o = [plate(OL, 1.6)];
  const A = box(OL.x + IX, OL.y + IY, AL, AW, 7), quad = (u0, v0, u1, v1) => poly([p(u0, v0), p(u1, v0), p(u1, v1), p(u0, v1)], true);
  const disc = (u, v, r, a = 0, b = 2 * Math.PI) => poly(range(37, (i) => p(u + r * Math.cos(a + ((b - a) * i) / 36), v + r * Math.sin(a + ((b - a) * i) / 36))), true);
  o.push(`<path class="ly-screen" d="${outline(A, z, 6)}"/>`, L(outline(A, z, 6), { tone: "hi" }));
  const s = [];
  s.push(`<path class="ly-art" d="${quad(130, 380, 950, 1200)}"/>`, `<path class="ly-sun" d="${disc(660, 640, 150)}"/>`, `<path class="ly-hill" d="${poly([p(130, 1200), p(130, 950), p(330, 760), p(520, 980), p(700, 860), p(950, 1060), p(950, 1200)], true)}"/>`, L(quad(130, 380, 950, 1200), { tone: "hi" }));
  s.push(`<path class="ly-txt" d="${quad(130, 1320, 720, 1380)}${quad(130, 1440, 520, 1480)}${quad(90, 70, 220, 110)}${quad(840, 70, 990, 110)}"/>`);
  s.push(`<path class="ly-dim" d="${quad(130, 1640, 950, 1660)}"/><path class="ly-txt" d="${quad(130, 1636, 440, 1664)}${disc(440, 1650, 24)}"/>`);
  s.push(`<path class="ly-btn" d="${disc(540, 1950, 84 * 1.35)}"/><path class="ly-ink" d="${poly([p(505, 1885), p(505, 2015), p(612, 1950)], true)}"/>`);
  for (const [c, d] of [[260, -1], [820, 1]]) s.push(`<path class="ly-txt" d="${poly([p(c - d * 45, 1900), p(c - d * 45, 2000), p(c + d * 35, 1950)], true)}${quad(c + d * 38 - 7, 1900, c + d * 38 + 7, 2000)}"/>`);
  return card("oled-panel", o.join("") + s.join(""));
}

// ---------- the sealing layers and the touch grid ----------
function grid() {
  const z = TL.z + 1.4, x0 = TL.x + IX, y0 = TL.y + IY, px = AL / 36, py = AW / 16, dia = [], alt = [];
  for (let i = 0; i < 36; i++) for (let j = 0; j < 16; j++) {
    const cx = x0 + (i + 0.5) * px, cy = y0 + (j + 0.5) * py, a = px * 0.46, b = py * 0.46;
    dia.push(top([[cx - a, cy], [cx, cy - b], [cx + a, cy], [cx, cy + b]], z, true));
  }
  const tx = range(16, (j) => top([[x0, y0 + (j + 0.5) * py], [x0 + AL, y0 + (j + 0.5) * py]], z)).join("");
  const rx = range(36, (i) => top([[x0 + (i + 0.5) * px, y0], [x0 + (i + 0.5) * px, y0 + AW]], z)).join("");
  const edge = range(3, (n) => top([[x0 + 20 + n * 26, y0 + AW + 0.6 + n * 0.55], [x0 + AL - 4, y0 + AW + 0.6 + n * 0.55], [x0 + AL + 1, y0 + AW - 6 - n]], z)).join("");
  const base = card("encapsulation", wrap("tc-clear ly-seal", plate(TL, 1.4)));
  return base + card("touch-layer", `<path class="ly-dia" d="${dia.join("")}"/>` + `<g class="ly-hair">${L(tx + rx, { tone: "mid" })}</g>` + L(edge + outline(box(x0 - 0.4, y0 - 0.4, AL + 0.8, AW + 0.8, 6.4), z, 5), { tone: "hi" }));
}

// ---------- the adhesive, the glass, the finger ----------
function adhesive() {
  const o = AD, c = 12; // the near left corner is peeled up
  const z = o.z, r = 8, pts = k.roundedPlan({ x: o.x + 1, y: o.y + 1, w: LP - 2, d: WP - 2, r }, 5).filter(([x, y]) => !(x < o.x + c && y > o.y + WP - c));
  const cut = [[o.x + c + 1, o.y + WP - 1], [o.x + 1, o.y + WP - c - 1]];
  const i = pts.findIndex(([x, y], n) => { const q = pts[(n + 1) % pts.length]; return Math.abs(y - (o.y + WP - 1)) < 0.5 && Math.abs(q[0] - (o.x + 1)) < 0.5; });
  const ring = [...pts.slice(0, i + 1), ...cut, ...pts.slice(i + 1)];
  const curl = [cut[0], cut[1]].map(([x, y]) => [x, y, z + 0.1]);
  const tip = [o.x + c * 0.86, o.y + WP - c * 0.86, z + 4.5];
  return card("optical-adhesive", `<g class="iso-solid ly-glue"><path class="iso-top" d="${poly(ring.map(([x, y]) => [x, y, z]), true)}"/><path class="iso-line iso-edge" data-tone="hi" d="${poly(ring.map(([x, y]) => [x, y, z]), true)}"/></g><path class="ly-curl" d="${poly([curl[0], ...range(7, (n) => { const t = (n + 1) / 8; return [curl[0][0] * (1 - t) ** 2 + 2 * t * (1 - t) * (o.x + c * 1.15) + tip[0] * t * t, curl[0][1] * (1 - t) ** 2 + 2 * t * (1 - t) * (o.y + WP - 3) + tip[1] * t * t, z + tip[2] * 0 + (tip[2] - z) * t]; }), tip, ...range(7, (n) => { const t = (n + 1) / 8; return [tip[0] * (1 - t) ** 2 + 2 * t * (1 - t) * (o.x + 3) + curl[1][0] * t * t, tip[1] * (1 - t) ** 2 + 2 * t * (1 - t) * (o.y + WP - c * 1.15) + curl[1][1] * t * t, tip[2] + (z - tip[2]) * t]; }), curl[1]], true)}"/>`);
}
const TIP = scr(GL, GL.z + 2.4)(566, 1960);
function glass() {
  const z = GL.z + 2.4, a = box(GL.x + IX, GL.y + IY, AL, AW, 7), p = scr(GL, z);
  const rim = outline({ x: GL.x, y: GL.y, w: LP, d: WP, r: 9 }, z, 6) + outline(a, z, 6);
  const shine = [[380, 0.7], [560, 0.35]].map(([v, w]) => poly([p(0, v), p(0, v + w * 160), p(1080, v + w * 160 - 420), p(1080, v - 420)], true)).join("");
  const cam = k.ring(...p(540, 70).slice(0, 2), 1.7, z, P, 18);
  return card("cover-glass", wrap("tc-clear ly-glass", plate(GL, 2.4, "hi", { crease: "hi" })) + `<path class="ly-rim" fill-rule="evenodd" d="${rim}"/><path class="ly-shine" d="${shine}"/>` + L(outline(a, z, 6), { tone: "mid" }) + L(cam, { tone: "hi" }));
}
const contact = `<path class="ly-contact" d="${k.pathOf(ellipse(TIP[0], TIP[1], 4.6, TIP[2]).map(at), true)}"/>`;
const F = card("fingertip", contact + finger(TIP, [-0.42, -0.42, 0.62], 1.06, 49));

const rb = ribbon();
const xe = OL.x + LP;
const BODY = [
  body(), reader(), rb.low,
  card("touch-flex", bend(147.5, 8.7, xe - 1, OL.z + 0.4, FY[0], FY[1], OL.y + 24, OL.y + 47, "tc-flex")), rb.chip,
  panel(),
  card("touch-flex", bend(xe - 1.4, OL.z + 1.7, TL.x + LP - 1, TL.z + 0.6, OL.y + 24, OL.y + 47, TL.y + 24, TL.y + 47, "tc-flex tc-clear")),
  grid(), adhesive(), glass(), F,
];
const chipAt = [130, 52, 10.6], tg = (u, v) => scr(TL, TL.z + 1.4)(u, v), ol = (u, v) => scr(OL, OL.z + 1.6)(u, v), gl = (u, v) => scr(GL, GL.z + 2.4)(u, v);
write({
  file: "layers", fig: "Fig 1", title: "Le téléphone, couche par couche",
  label: "Un téléphone démonté, écran vers le haut, en escalier. Devant, le corps ouvert : la carte principale avec ses puces, deux appareils photo, la batterie, un petit lecteur d'empreintes carré. Au-dessus, la dalle OLED allumée montre un lecteur de musique avec un bouton rond ; un ruban souple part de son extrémité, passe dessous et porte une puce. Plus haut, une plaque fine couverte d'une grille de losanges, puis un film de colle au coin décollé, enfin le verre de protection, sur lequel un doigt est posé.",
  caption: "Les couches d'un téléphone, écartées et décalées pour qu'on les voie toutes. En vrai, tout ce qui se trouve entre le verre et la dalle tient dans moins d'un dixième de l'épaisseur du téléphone. Les épaisseurs des couches fines sont donc très agrandies ; les largeurs sont justes.",
  body: [`<g class="ly">`, ...BODY, `</g>`],
  paths: {
    e01: [[...TIP.slice(0, 2), TIP[2] + 16], TIP, TIP],
    e02: [TIP, [TIP[0], TIP[1], GL.z], [TIP[0], TIP[1], AD.z], [AD.x + 40, AD.y + 60, AD.z]],
    e03: [tg(566, 2350), tg(566, 1200), tg(566, 60), tg(1000, 60), tg(1000, 2300)],
    e04: [ol(300, 300), ol(860, 700), ol(300, 1200), ol(300, 1650), ol(540, 1950), [103, 54.5, 10.6]],
    e05: [tg(700, 2380), [TL.x + LP + 7, TL.y + 38, TL.z - 6], [xe - 1, OL.y + 38, OL.z + 1], [xe + 5, OL.y + 40, OL.z - 8], [147, 52, 8.8], chipAt, [112, 62, 9.8], [58, 61, 9.8], [42, 36, 9.4]],
  },
  readouts: { e01: "contact ≈ 8 mm", e02: "verre ≈ 0,6 mm", e03: "≈ 0,8 mm sous la peau", e04: "1 080 × 2 400 pixels", e05: "52 fils → une puce" },
  holds: { e01: 1.4, e05: 1.4 },
  anchors: {
    fingertip: [TIP[0] - 9, TIP[1] - 2, TIP[2] + 17], "cover-glass": gl(250, 500), "optical-adhesive": [AD.x + 17, AD.y + WP - 17, AD.z + 6], "touch-layer": tg(250, 1100), encapsulation: [TL.x + 30, TL.y + WP, TL.z + 0.7],
    "oled-panel": ol(300, 900), "under-display-fingerprint": [103, 54.5, 10.6], "touch-flex": [152, 52, 12], "touch-controller": chipAt, "main-board": [34, 35, 9.4],
  },
  extraCss: `<style>${CSS}
.hwf-figure .ly-screen{fill:var(--anatomy-top)}
.hwf-figure .hwf-card[data-on] .ly-screen{fill:var(--anatomy-lit-shade)}
.hwf-figure .ly-art{fill:color-mix(in srgb,var(--anatomy-blue) 62%,var(--anatomy-top))}
.hwf-figure .ly-sun{fill:color-mix(in srgb,var(--anatomy-red) 60%,var(--anatomy-hi))}
.hwf-figure .ly-hill{fill:color-mix(in srgb,var(--anatomy-blue) 34%,var(--anatomy-shade-2))}
.hwf-figure .ly-txt,.hwf-figure .ly-btn{fill:var(--anatomy-hi)}
.hwf-figure .ly-dim{fill:var(--anatomy-lo)}
.hwf-figure .ly-ink{fill:var(--anatomy-shade-0)}
.hwf-figure .ly-dia{fill:color-mix(in srgb,var(--anatomy-mid) 38%,transparent)}
.hwf-figure .ly-hair .iso-line{stroke-width:.35px}
.hwf-figure .ly-seal .iso-top,.hwf-figure .ly-seal .iso-fill{fill-opacity:.62}
.hwf-figure .ly-glue .iso-top{fill:var(--anatomy-top);fill-opacity:.3}
.hwf-figure .ly-curl{fill:color-mix(in srgb,var(--anatomy-top) 45%,var(--anatomy-hi));stroke:var(--anatomy-hi);stroke-width:.6px;stroke-linejoin:round}
.hwf-figure .ly-rim{fill:var(--anatomy-shade-1);fill-opacity:.8}
.hwf-figure .ly-shine{fill:var(--anatomy-hi);fill-opacity:.1}
.hwf-figure .ly-contact{fill:var(--anatomy-shade-0);fill-opacity:.7}
.hwf-figure .tc-flex .iso-top{fill:color-mix(in srgb,var(--anatomy-top) 72%,var(--anatomy-hi))}
.hwf-figure .hwf-card[data-on] .ly-dia{fill:color-mix(in srgb,var(--anatomy-lit) 55%,transparent)}
.hwf-figure .hwf-card[data-on] .ly-glue .iso-top{fill:var(--anatomy-lit-top);fill-opacity:.7}
.hwf-figure .hwf-card[data-on] .ly-curl{fill:color-mix(in srgb,var(--anatomy-lit-top) 40%,var(--anatomy-lit))}
.hwf-figure .hwf-card[data-on] .ly-rim{fill:var(--anatomy-lit-shade)}
.hwf-figure .hwf-card[data-on] .tc-flex .iso-top{fill:color-mix(in srgb,var(--anatomy-lit-top) 75%,var(--anatomy-lit))}
</style>`,
  en: {
    title: "The phone, layer by layer",
    label: "A phone taken apart, screen side up, as a staircase. In front, the open body: the main board with its chips, two cameras, the battery, a small square fingerprint reader. Above it, the lit OLED panel shows a music player with a round button; a flexible ribbon leaves its end, passes underneath and carries a chip. Higher up, a thin plate covered with a grid of diamonds, then a film of adhesive with one corner peeled back, and finally the cover glass, with a finger resting on it.",
    caption: "The layers of a phone, spread out and shifted so that all of them can be seen. In reality everything between the glass and the panel takes up less than a tenth of the phone's thickness. The thin layers are therefore drawn much thicker than they are; the widths are right.",
    readouts: { e01: "contact ≈ 8 mm", e02: "glass ≈ 0.6 mm", e03: "≈ 0.8 mm below the skin", e04: "1,080 × 2,400 pixels", e05: "52 wires → one chip" },
  },
});
