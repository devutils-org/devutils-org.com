// Phase « Un sous-pixel, jusqu'aux molécules » (d21–d25) of the display page journey, drawn with
// the anatomy skill, framed by ../journey.mjs.
// The object: the corner of the red sub-pixel, cut in the middle. On the lower glass: the row wire
// (back), the column wire (left), the thin-film transistor where they meet, the common plate, its
// insulator and the bent comb of the electrode. Above, columns of liquid crystal molecules that
// turn flat, more in the middle than against the walls; then the orienting layer, the red filter,
// the upper glass and the second polariser. A ring with a double arrow shows, level by level, the
// direction in which the light vibrates.
// Not to scale: the transistor is ≈ 6 times too large, the molecules ≈ 1,000 times.
import { journey } from "../journey.mjs";
import { tools, CSS } from "./parts/lib.mjs";

const W = 284, H = 142, UX = 162, UY = 46; // the upper stack starts here
const AX = [222, 121]; // the axis of the light
const Zg = 14, LC = [23, 104];

const J = await journey({
  page: "display",
  phase: "cell",
  fit: [[0, H, -4], [W, H, -66], [UX, H, -64], [W, 0, 20], [W, UY, 197], [UX, UY, 197], [0, 0, 24], [AX[0], AX[1], 216]],
  azimuth: 56,
  elevation: 30,
  width: 760,
  height: 600,
  pad: 14,
});
const { k, P, at, S, L, D, poly, card } = J;
const { box, slab, X, Y, Z, fill, can, cable } = tools(J);
const hair = (d, tone = "mid") => `<path class="iso-line ce-hair" data-tone="${tone}" d="${d}"/>`;
const upper = (z0, z1, inner = "", tone = "hi") => slab(box(UX, UY, z0, W, H, z1), tone, { crease: "mid", inner });
const rad = Math.PI / 180;

// ---------- lower glass ----------
const glass = () => card("tft-glass", slab(box(0, 0, 0, W, H, Zg), "hi", { crease: "mid", halo: true }));
const GATE = { y0: 8, y1: 44 };
function wires() {
  const gate = slab(box(0, GATE.y0, Zg, W, GATE.y1, Zg + 3), "hi", { crease: "mid" });
  const col = slab(box(4, 0, Zg + 5, 15, H, Zg + 8), "hi", { crease: "mid" });
  // the column wire runs over the row wire: thin insulation under it
  const under = slab(box(3, 0, Zg, 16, H, Zg + 5), "mid", { crease: "none" });
  return { gate: card("gate-data-lines", gate), col: card("gate-data-lines overdrive", under + col + `<path class="ds-flash" data-col="1" d="${Z(Zg + 8, 4, 15, 0, H)}"/>`) };
}
function transistor() {
  const z = Zg + 3, out = [];
  out.push(slab(box(20, 5, z, 94, 47, z + 2.4), "mid", { r: 2, crease: "lo" })); // gate insulator
  out.push(slab(box(26, 10, z + 2.4, 88, 42, z + 6), "hi", { r: 2, crease: "mid", inner: fill("ce-si", Z(z + 6, 27, 87, 11, 41)) })); // silicon
  out.push(`<path class="ds-flash" data-channel="1" d="${Z(z + 6.05, 46, 66, 12, 40)}"/>`);
  out.push(slab(box(12, 14, z + 5, 48, 38, z + 9.4), "hi", { crease: "mid" })); // source, from the column
  out.push(slab(box(64, 14, z + 5, 94, 38, z + 9.4), "hi", { crease: "mid" })); // drain
  // the contact down to the electrode
  out.push(slab(box(78, 38, Zg + 3, 94, 62, Zg + 9), "hi", { crease: "mid" }));
  out.push(L(Z(Zg + 9, 81, 91, 48, 58), { tone: "mid" }), fill("ds-dark", Z(Zg + 9, 83, 89, 50, 56)));
  return card("thin-film-transistor", out.join(""));
}
const QS = Array.from({ length: 6 }, (_, i) => `<circle class="ce-q" data-q="${i}" r="2.2"/>`).join("");

// ---------- common plate, insulator, comb ----------
const FX = (i) => 44 + i * 26;
const bend = (y) => (y < 106 ? ((y - 60) / 46) * 6 : 6 - ((y - 106) / (H - 106)) * 6);
function plates() {
  const out = [];
  out.push(card("storage-capacitor", slab(box(22, 66, Zg, W - 2, H, Zg + 2.4), "hi", { crease: "mid", inner: fill("ce-com", Z(Zg + 2.4, 22, W - 2, 66, H)) }) + `<path class="ds-flash" data-cap="1" d="${Z(Zg + 2.4, 22, 34, 66, H)}"/>`));
  out.push(card("storage-capacitor", `<g class="ce-ins">${slab(box(36, 62, Zg + 2.4, W - 2, H, Zg + 5), "mid", { crease: "lo" })}</g>`));
  const z0 = Zg + 5, z1 = Zg + 8, c = [];
  c.push(slab(box(40, 58, z0, W - 6, 68, z1), "hi", { crease: "mid" }));
  for (let i = 0; i < 9; i++) {
    const x = FX(i), ring = [[x + bend(66), 66], [x + bend(106), 106], [x + bend(H), H], [x + 9 + bend(H), H], [x + 9 + bend(106), 106], [x + 9 + bend(66), 66]];
    const top = poly(ring.map(([a, b]) => [a, b, z1]), true), front = Y(H, x, x + 9, z0, z1);
    const side = poly([[x + 9 + bend(66), 66, z0], [x + 9 + 6, 106, z0], [x + 9, H, z0], [x + 9, H, z1], [x + 9 + 6, 106, z1], [x + 9 + bend(66), 66, z1]], true);
    c.push(fill("ce-fs", side), fill("ce-ff", front), fill("ce-ft", top), L(top + front, { tone: "hi" }), `<path class="ds-flash" data-comb="1" d="${top}"/>`);
  }
  out.push(card("pixel-electrodes", c.join("")));
  return out.join("");
}
// the field on the cut face: from each finger, over the gap, down to the plate
function field(back) {
  const d = [], y = back ? 104 : H - 0.5;
  for (let i = 0; i < 9; i++) for (const s of [-1, 1]) for (const q of [0.55, 1]) {
    const x = FX(i) + (s > 0 ? 9 : 0) + (back ? 6 : 0) - s * (q === 1 ? 3 : 1), r = 9.5 * q, pts = [];
    if ((i === 8 && s > 0) || (i === 0 && s < 0)) continue;
    for (let j = 0; j <= 14; j++) { const t = (j / 14) * Math.PI; pts.push([x + s * r * (1 - Math.cos(t)) * 0.62, y, Zg + 8 + Math.sin(t) * 11 * q - (j / 14) * 5]); }
    d.push(poly(pts));
  }
  return card("pixel-electrodes", `<path class="ce-field" d="${d.join("")}"/>`);
}

// ---------- molecules ----------
const U0 = at([0, 0, 0]), UXV = at([1, 0, 0]).map((v, i) => v - U0[i]), UYV = at([0, 1, 0]).map((v, i) => v - U0[i]);
const LEN = 10.5, RODS = [];
for (let l = 0; l < 5; l++) for (let c = 0; c < 5; c++) for (let r = 0; r < 3; r++) {
  const x = 174 + c * 24, y = 58 + r * 32;
  if (r === 2 && Math.abs(x - AX[0]) < 20) continue; // room for the axis of the light
  const t = l / 4;
  RODS.push({ p: [x, y, LC[0] + 9 + t * (LC[1] - LC[0] - 15)], s: +(1.7 * Math.sin(Math.PI * (0.05 + 0.9 * t))).toFixed(3) });
}
RODS.sort((a, b) => k.depthOf(a.p, P) - k.depthOf(b.p, P));
function rods() {
  return RODS.map(({ p, s }, i) => {
    const a = 22.5 * s * rad, dx = Math.sin(a) * LEN, dy = Math.cos(a) * LEN;
    return `<g class="ce-rod" data-rod="${s}">${cable([[p[0] - dx, p[1] - dy, p[2]], [p[0] + dx, p[1] + dy, p[2]]], 7.4, { raw: true })}</g>`;
  }).join("");
}

// ---------- the direction of the light ----------
const R = 17;
function disc(z, psi, amp, cls, key) {
  const [x, y] = AX, ring = k.ring(x, y, R, z, P, 36);
  const v = [Math.sin(psi * rad), Math.cos(psi * rad)], w = [v[1], -v[0]], q = R * 0.94 * amp;
  const pt = (a, b) => [x + v[0] * a + w[0] * b, y + v[1] * a + w[1] * b, z];
  const arrow = [[-q, 0], [-q + 5.4, 4], [-q + 5.4, 1.3], [q - 5.4, 1.3], [q - 5.4, 4], [q, 0], [q - 5.4, -4], [q - 5.4, -1.3], [-q + 5.4, -1.3], [-q + 5.4, -4]];
  return card("polarization", `<path class="ce-ring" d="${ring}"/>` + `<path class="ce-vib ${cls}"${key ? ` data-vib="${key}"` : ""} d="${poly(arrow.map(([a, b]) => pt(a, b)), true)}"/>`);
}
const beam = (z0, z1, cls = "", w = 5) => card("polarization", `<path class="ce-beam ${cls}" style="stroke-width:${w}px" d="${poly([[AX[0], AX[1], z0], [AX[0], AX[1], z1]])}"/>`);
function polariser(z0, z1, along) {
  const h = [], f = [];
  if (along === "y") { for (let x = UX + 5; x < W; x += 5) { h.push(poly([[x, UY, z1], [x, H, z1]])); f.push(poly([[x, H, z0], [x, H, z1]])); } }
  else for (let y = UY + 5; y < H; y += 5) { h.push(poly([[UX, y, z1], [W, y, z1]])); f.push(poly([[W, y, z0], [W, y, z1]])); }
  return card("polarizer", upper(z0, z1, fill("ce-pol", Z(z1, UX, W, UY, H)) + hair(h.join("") + f.join(""))));
}
function orient(z0, z1) {
  const h = [];
  for (let x = UX + 6; x < W; x += 6) h.push(poly([[x, UY, z1], [x, H, z1]]));
  return card("alignment-layer", upper(z0, z1, hair(h.join(""))));
}
// the lower orienting layer lies on the comb: a clear sheet, drawn by its edge and its grooves
function lowerOrient() {
  const h = [], z = LC[0];
  for (let x = UX + 6; x < W - 4; x += 8) h.push(poly([[x, 72, z], [x, H - 2, z]]));
  return card("alignment-layer", `<path class="ce-sheet" d="${Z(z, UX, W - 2, 70, H)}"/>` + hair(h.join("")) + L(Z(z, UX, W - 2, 70, H), { tone: "mid" }));
}
const filter = () => card("colour-filter", upper(107, 116, `<path class="ds-red" d="${Z(116, UX, W, UY, H)}"/><path class="ds-red ce-dk1" d="${Y(H, UX, W, 107, 116)}"/><path class="ds-red ce-dk2" d="${X(W, UY, H, 107, 116)}"/>` + L(poly([[UX, H, 116], [W, H, 116], [W, UY, 116]]), { tone: "mid" })));
const topGlass = () => card("tft-glass", upper(116, 134));

const Wr = wires();
const src = [30, 26, Zg + 12.6], drn = [80, 26, Zg + 12.6];
J.write({
  file: "cell",
  fig: "Fig 5",
  title: "Un sous-pixel, jusqu'aux molécules",
  label:
    "Le coin d'un sous-pixel rouge, coupé et très agrandi. Sur le verre du bas, un fil de ligne passe au fond, un fil de colonne à gauche ; à leur croisement, un transistor plat dont les deux contacts métalliques sont séparés par du silicium. Il alimente une électrode en peigne posée sur une plaque commune, avec des arcs de champ entre les doigts. Au-dessus, des colonnes de bâtonnets, les molécules, tournées à plat, surtout au milieu. Plus haut, le filtre rouge, le verre et le second polariseur. Sur un axe vertical, des anneaux avec une double flèche montrent la vibration de la lumière : dans un sens en bas, tournée de 45 degrés après les molécules, puis plus courte et perpendiculaire à la première à la sortie.",
  caption:
    "Le sous-pixel rouge de notre pixel, coupé en son milieu. Rien n'est à l'échelle : le transistor est agrandi plusieurs fois par rapport au reste, et chaque bâtonnet tient lieu de millions de molécules. La double flèche dans l'anneau donne la direction de vibration de la lumière ; sa longueur, ce qu'il en reste.",
  body: [`<g class="ds">`, polariser(-62, -55, "y"), beam(-55, -32), disc(-32, 0, 1, "ce-white"), beam(-32, -4), glass(), Wr.gate, plates(), field(true), transistor(), Wr.col, QS, lowerOrient(), field(false),
    card("liquid-crystal response-time", rods()), beam(LC[0], 42), disc(42, 24, 1, "ce-white", "mid"), beam(42, 75), disc(75, 45, 1, "ce-white", "top"), beam(75, 103), orient(104, 107), filter(), topGlass(), beam(134, 154, "ce-rb"), disc(154, 45, 1, "ce-rv", "red"), beam(154, 190, "ce-rb"), polariser(190, 197, "x"), beam(197, 214, "ce-rb", 3.5), disc(214, 90, 0.707, "ce-rv", "out"), `</g>`],
  paths: {
    d21: [[9.5, H, Zg + 8], [9.5, 26, Zg + 8], src, [56, 26, Zg + 9], drn, [86, 34, Zg + 12], [86, 52, Zg + 9]],
    d22: [drn, [86, 52, Zg + 9], [86, 63, Zg + 8], [FX(0) + 5, 63, Zg + 8], [FX(0) + 11, 106, Zg + 8], [FX(0) + 5, H, Zg + 8]],
    d23: [[FX(4) + 7, H, Zg + 8], [FX(4) + 12, H, Zg + 17], [FX(4) + 18, H, Zg + 14], [FX(4) + 21, H, Zg + 3]],
    d24: [[9.5, H, Zg + 8], [9.5, 40, Zg + 8]],
    d25: [[AX[0], AX[1], -55], [AX[0], AX[1], -4], [AX[0], AX[1], LC[0]], [AX[0], AX[1], 103], [AX[0], AX[1], 134], [AX[0], AX[1], 190], [AX[0], AX[1], 228]],
  },
  readouts: {
    d21: "grille 28 V · colonne ≈ 10,3 V",
    d22: "≈ 0,5 à 1 pF · 8,3 ms",
    d23: "rotation moyenne ≈ 22,5°",
    d24: "≈ 3 à 6 ms",
    d25: "45° → la moitié passe",
  },
  holds: { d22: 1, d23: 1.6, d24: 3, d25: 2 },
  anchors: {
    "thin-film-transistor": [56, 14, Zg + 9],
    "gate-data-lines": [9.5, 110, Zg + 8],
    "storage-capacitor": [28, 130, Zg + 2.4],
    "pixel-electrodes": [FX(1) + 9, 128, Zg + 8],
    "liquid-crystal": [174, 122, 62],
    "alignment-layer": [W, 90, 105.5],
    "response-time": [W - 12, 120, 60],
    overdrive: [9.5, 60, Zg + 8],
    polarization: [AX[0], AX[1], 154],
    polarizer: [UX + 14, H - 12, -55],
    "colour-filter": [UX + 16, H, 111],
  },
  en: {
    title: "One sub-pixel, down to the molecules",
    label:
      "The corner of a red sub-pixel, cut and greatly enlarged. On the lower glass a row wire runs at the back and a column wire on the left; where they cross, a flat transistor whose two metal contacts are separated by silicon. It feeds a comb-shaped electrode lying over a common plate, with arcs of field between the fingers. Above, columns of rods, the molecules, turned flat, most of all in the middle. Higher up, the red filter, the glass and the second polariser. On a vertical axis, rings with a double arrow show the vibration of the light: one direction at the bottom, turned by 45 degrees after the molecules, then shorter and perpendicular to the first one at the exit.",
    caption:
      "The red sub-pixel of our pixel, cut in the middle. Nothing is to scale: the transistor is enlarged several times against the rest, and each rod stands for millions of molecules. The double arrow in the ring gives the direction in which the light vibrates; its length, what is left of it.",
    readouts: { d21: "gate 28 V · column ≈ 10.3 V", d22: "≈ 0.5 to 1 pF · 8.3 ms", d23: "average rotation ≈ 22.5°", d24: "≈ 3 to 6 ms", d25: "45° → half gets through" },
  },
  extraLive: `
const UX = ${JSON.stringify(UXV)}, UY = ${JSON.stringify(UYV)}, LEN = ${LEN}, R = ${R};
const rods = [...svg.querySelectorAll('.ce-rod')].map((g) => {
  const b = g.querySelector('.ds-cable').getAttribute('d').match(/-?[\\d.]+/g).map(Number), s = +g.dataset.rod, a = 22.5 * s * Math.PI / 180;
  const hx = (Math.sin(a) * UX[0] + Math.cos(a) * UY[0]) * LEN, hy = (Math.sin(a) * UX[1] + Math.cos(a) * UY[1]) * LEN;
  return { s, x: b[0] + hx, y: b[1] + hy, lines: [...g.children] };
});
const vibs = [...svg.querySelectorAll('[data-vib]')].map((el) => {
  const n = el.getAttribute('d').match(/-?[\\d.]+/g).map(Number);
  // the arrow is symmetric: its centre is the middle of points 0 and 5
  return { el, key: el.dataset.vib, c: [(n[0] + n[10]) / 2, (n[1] + n[11]) / 2] };
});
const flash = (name) => [...svg.querySelectorAll('[data-' + name + ']')], col = flash('col'), channel = flash('channel'), cap = flash('cap'), comb = flash('comb');
const qs = [...svg.querySelectorAll('.ce-q')], qp = ${JSON.stringify([src, [56, 26, Zg + 9.4], drn, [86, 34, Zg + 12.4], [86, 50, Zg + 9]].map((p) => at(p).map((v) => +v.toFixed(1))))};
let time = 0, last = -1;
function turn(phi) {
  if (Math.abs(phi - last) < 0.02) return;
  last = phi;
  for (const r of rods) {
    const a = phi * r.s * Math.PI / 180, hx = (Math.sin(a) * UX[0] + Math.cos(a) * UY[0]) * LEN, hy = (Math.sin(a) * UX[1] + Math.cos(a) * UY[1]) * LEN;
    const d = 'M' + (r.x - hx).toFixed(1) + ' ' + (r.y - hy).toFixed(1) + 'L' + (r.x + hx).toFixed(1) + ' ' + (r.y + hy).toFixed(1);
    for (const l of r.lines) l.setAttribute('d', d);
  }
  for (const v of vibs) {
    const deg = v.key === 'mid' ? phi * 1.07 : v.key === 'out' ? 90 : 2 * phi, amp = v.key === 'out' ? Math.max(0.24, Math.sin(2 * phi * Math.PI / 180)) : 1;
    const s = Math.sin(deg * Math.PI / 180), c = Math.cos(deg * Math.PI / 180), q = R * 0.94 * amp, e = Math.min(5.4, q * 0.7), h = e * 0.74, t = Math.min(1.3, h * 0.4);
    const pts = [[-q, 0], [-q + e, h], [-q + e, t], [q - e, t], [q - e, h], [q, 0], [q - e, -h], [q - e, -t], [-q + e, -t], [-q + e, -h]].map(([a, b]) => {
      const x = s * a + c * b, y = c * a - s * b;
      return (v.c[0] + x * UX[0] + y * UY[0]).toFixed(1) + ' ' + (v.c[1] + x * UX[1] + y * UY[1]).toFixed(1);
    });
    v.el.setAttribute('d', 'M' + pts.join('L') + 'Z');
  }
}
const set = (list, v) => list.forEach((el) => { el.style.opacity = v.toFixed(3); });
function phaseShow(index) { time = 0; }
function phaseFrame({ index, dt, calm }) {
  if (!calm) time += dt;
  const open = index === 0 || (index === 1 && time < 1 && !calm);
  set(channel, open ? (calm ? 0.7 : 0.5 + 0.25 * Math.sin(time * 6)) : 0);
  set(col, index === 0 || index === 3 ? 0.55 : 0);
  const load = index === 1 ? (calm ? 1 : Math.min(1, time / 1.2)) : index === 2 ? 1 : 0;
  set(comb, 0.5 * load); set(cap, index === 1 ? 0.6 * load : 0);
  qs.forEach((el, i) => {
    const u = ((calm ? 0.1 : time * 0.45) + i / qs.length) % 1 * (qp.length - 1), a = Math.floor(u), f = u - a;
    el.setAttribute('cx', (qp[a][0] + (qp[a + 1][0] - qp[a][0]) * f).toFixed(1));
    el.setAttribute('cy', (qp[a][1] + (qp[a + 1][1] - qp[a][1]) * f).toFixed(1));
    el.style.opacity = open ? '1' : '0';
  });
  // from 60 (about 6 degrees) to 188 (22.5 degrees), with a sluggish liquid
  let phi = 22.5;
  if (index < 2) phi = 6.1;
  if (index === 2 && !calm) phi = 6.1 + 16.4 * (1 - Math.exp(-Math.max(0, time - 0.5) / 0.7));
  if (index === 3 && !calm) { const t = Math.max(0, (time % 5) - 0.6); phi = 6.1 + 16.4 * (1 - Math.exp(-t / 1.0)); }
  turn(phi);
}
`,
  extraCss: `${CSS}
.ds .ce-hair{stroke-width:.5px;stroke:var(--anatomy-lo)}
.ce-si{fill:var(--anatomy-faint)}
.hwf-card[data-on] .ce-si{fill:var(--anatomy-lit-shade)}
.ce-com{fill:var(--anatomy-faint)}
.hwf-card[data-on] .ce-com{fill:var(--anatomy-lit-top)}
.ce-ins .iso-fill,.ce-ins .iso-top,.ce-ins .iso-shade{fill-opacity:.6}
.ce-ft{fill:color-mix(in srgb,var(--anatomy-lo),var(--anatomy-mid) 40%)}.ce-ff{fill:var(--anatomy-lo)}.ce-fs{fill:var(--anatomy-shade-2)}
.hwf-card[data-on] .ce-ft{fill:color-mix(in srgb,var(--anatomy-lit-top),var(--anatomy-lit) 45%)}.hwf-card[data-on] .ce-ff{fill:var(--anatomy-lit-top)}.hwf-card[data-on] .ce-fs{fill:var(--anatomy-lit-shade)}
.ce-field{fill:none;stroke:var(--anatomy-mid);stroke-width:.8px;stroke-dasharray:3 2}
.hwf-card[data-on] .ce-field{stroke:var(--anatomy-lit);stroke-width:1.2px}
.ce-sheet{fill:var(--anatomy-faint);fill-opacity:.22}
.ce-rod .ds-cable{stroke:color-mix(in srgb,var(--anatomy-lo),var(--anatomy-mid) 35%)}
.ce-rod .ds-cable-edge{stroke:var(--anatomy-shade-0)}
.ce-rod .ds-cable-hi{stroke:var(--anatomy-hi)}
.hwf-card[data-on] .ce-rod .ds-cable{stroke:color-mix(in srgb,var(--anatomy-lit-top),var(--anatomy-lit) 45%)}
.hwf-card[data-on] .ce-rod .ds-cable-edge{stroke:var(--anatomy-lit-shade)}
.hwf-card[data-on] .ce-rod .ds-cable-hi{stroke:#fff}
.ce-pol{fill:color-mix(in srgb,var(--anatomy-faint),var(--anatomy-shade-3) 40%)}
.hwf-card[data-on] .ce-pol{fill:var(--anatomy-lit-top)}
.ce-dk1{filter:brightness(.78)}.ce-dk2{filter:brightness(.6)}
.ce-ring{fill:var(--anatomy-shade-0);fill-opacity:.82;stroke:var(--anatomy-mid);stroke-width:1px}
.hwf-card[data-on] .ce-ring{stroke:var(--anatomy-lit);stroke-width:1.5px}
.ds .ce-vib{fill:var(--anatomy-hi);transition:none}
.ds .ce-rv{fill:#ff7a7e}
.ce-beam{fill:none;stroke:var(--anatomy-hi);opacity:.3;stroke-linecap:butt}
.ce-beam.ce-rb{stroke:#ff7a7e;opacity:.4}
.hwf-card[data-on] .ce-beam{opacity:.62}
.ce-q{fill:#fff;opacity:0}
`,
});
