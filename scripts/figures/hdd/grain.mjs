// Phase « Des grains aux octets » (h20–h25) of the hard drive page journey, framed by ../journey.mjs.
// The object: a piece of the magnetic film enlarged about a million times, a carpet of irregular metal columns that
// point up or down, with one bit pulled out of it and the reader over the track. Behind, the voltage it gives, lined
// up with the bits; on the right, the way back: preamplifier, check bits, controller, cable. In front, the energy
// valley of a grain, the read as a ruler of 12.3 ms, and the 3 MB tape a straight read delivers in the same time.
import { journey } from "../journey.mjs";
import { kitOf, CSS, range } from "./lib/common.mjs";

// 1 world unit ≈ 2 nm in the film: grains every 4, bits 6 × 25, three tracks
const FX = 96, FY = 75, H = 9, TW = 25, BL = 6;
const RU = { x: 62, y: 98, len: 112 };
const J = await journey({
  page: "hdd", phase: "grain",
  fit: [[0, -12, 46], [0, FY, -4], [-6, 104, -4], [RU.x, 122, -4], [RU.x + RU.len + 4, 122, -4], [204, 24, -6], [150, -14, 4]],
  azimuth: 48, elevation: 42, width: 760, height: 590, pad: 14,
});
const { k, P, L, poly, card, write } = J;
const { box, cyl, prism, top, onX, onY, onZ, xz, fill, both, ring, extY, tube, ribbon, chip, dots, ruler } = kitOf(J);

let seed = 11; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
// ---------- the grains: cells of a jittered triangular lattice ----------
const PITCH = 4.1, seeds = [];
for (const j of range(24)) for (const i of range(27)) seeds.push([(i - 1 + (j % 2) / 2) * PITCH + (rnd() - 0.5) * 1.9, (j - 1.5) * PITCH * 0.866 + (rnd() - 0.5) * 1.9]);
const clip = (pts, nx, ny, c) => { // keep nx·x + ny·y <= c
  const out = [];
  pts.forEach((a, i) => { const b = pts[(i + 1) % pts.length], da = nx * a[0] + ny * a[1] - c, db = nx * b[0] + ny * b[1] - c; if (da <= 0) out.push(a); if (da * db < 0) { const t = da / (da - db); out.push([a[0] + t * (b[0] - a[0]), a[1] + t * (b[1] - a[1])]); } });
  return out;
};
const GAP = 0.26;
const GRAINS = seeds.map(([x, y]) => {
  let p = [[0, 0], [FX, 0], [FX, FY], [0, FY]];
  for (const [u, v] of seeds) { const dx = u - x, dy = v - y, d = Math.hypot(dx, dy); if (d < 0.01 || d > 12 || !p.length) continue; p = clip(p, dx / d, dy / d, (dx * (x + u) / 2 + dy * (y + v) / 2) / d - GAP); }
  return { x, y, p };
}).filter((g) => g.p.length > 2);
// what is written on the three tracks; ours is the middle one
const BITS = ["1101001011001011", "1100101100110100", "0100110100101101"].map((s) => [...s].map(Number));
const bitOf = (g) => ({ t: Math.max(0, Math.min(2, Math.floor(g.y / TW))), b: Math.max(0, Math.min(15, Math.floor(g.x / BL))) });
// one grain in a hundred or so points the wrong way
const upOf = (g, i) => { const { t, b } = bitOf(g); return (BITS[t][b] === 1) !== (i % 83 === 41); };
const PICK = { t: 1, b: 4 }, LIFT = 15;
const picked = (g) => { const { t, b } = bitOf(g); return t === PICK.t && b === PICK.b; };
const BITC = [(PICK.b + 0.5) * BL, (PICK.t + 0.5) * TW];

function film() {
  const out = [`<path class="iso-halo" d="${k.haloOf({ x: 0, y: 0, w: FX, d: FY, r: 1 }, -9, 3, P)}"/>`, box(0, 0, -4, FX, FY, 0, { m: "ru", tone: "hi", crease: "hi" }), box(0, 0, 0, FX, FY, H, { m: "oxide", tone: "hi", crease: "mid" })];
  const d = { up: "", down: "", upS: "", downS: "" };
  GRAINS.forEach((g, i) => {
    if (picked(g)) return;
    const u = upOf(g, i) ? "up" : "down";
    d[u] += top(g.p, H);
    // the columns cut by the two visible sides
    g.p.forEach((a, n) => { const b = g.p[(n + 1) % g.p.length]; if ((a[1] > FY - 0.01 && b[1] > FY - 0.01) || (a[0] > FX - 0.01 && b[0] > FX - 0.01)) d[u + "S"] += poly([[a[0], a[1], 0.3], [b[0], b[1], 0.3], [b[0], b[1], H], [a[0], a[1], H]], true); });
  });
  out.push(fill("downS", d.downS), fill("upS", d.upS), fill("down", d.down), fill("up", d.up));
  // the hole left by the bit
  out.push(fill("deep", GRAINS.filter(picked).map((g) => top(g.p, H)).join("")));
  // the edges of our track
  out.push(`<path class="gr-edge" d="${[TW, 2 * TW].map((y) => poly([[0, y, H], [FX, y, H]])).join("")}"/>`);
  return card("grain", out.join(""));
}
// the bit, its ten or so grains pulled up out of the film
function bit() {
  const list = GRAINS.map((g, i) => ({ ...g, i })).filter(picked).sort((a, b) => a.x + a.y - b.x - b.y);
  const z = H + LIFT, col = list.map((g) => prism(g.p, z - 7, z, { m: "bitg", tone: "hi", crease: "mid", convex: true })).join("");
  const [x, y] = BITC, a = z + 2;
  const arrow = `<path class="gr-arrow" d="${poly([[x, y, a], [x, y, a + 8]])}"/>` + fill("hi", poly([[x - 1.9, y, a + 7], [x + 1.9, y, a + 7], [x, y, a + 12]], true));
  const guide = L([[x - 3, y + 11], [x + 3, y + 11], [x + 3, y - 11]].map(([u, v]) => poly([[u, v, H], [u, v, z - 7]])).join(""), { tone: "mid", dashed: true });
  return card("magnetic-bit", guide + col + arrow);
}
// ---------- the reader over the track ----------
const RX = 69, RY = 1.5 * TW;
function reader() {
  const z0 = H + 2.6, z1 = 34, w = 10, out = [];
  out.push(box(RX - 7, RY - w - 3, z0, RX - 2, RY + w + 3, z1, { m: "shield", tone: "hi", crease: "hi" }));
  out.push(box(RX - 2, RY - w, z0, RX - 0.8, RY + w, z1, { m: "metal", tone: "hi" }), box(RX - 0.8, RY - w, z0, RX - 0.2, RY + w, z1, { m: "deep", tone: "hi" }), box(RX - 0.2, RY - w, z0, RX + 1.4, RY + w, z1, { m: "white", tone: "hi", crease: "hi" }));
  out.push(box(RX + 1.4, RY - w - 3, z0, RX + 6.4, RY + w + 3, z1, { m: "shield", tone: "hi", crease: "hi" }));
  out.push(box(RX - 9, RY - w - 5, z1, RX + 8.4, RY + w + 5, z1 + 5, { m: "bright", tone: "hi", crease: "hi" }));
  for (const y of [RY - 9, RY + 4]) out.push(both("gold", onZ(z1 + 5, RX - 4, RX + 4, y, y + 5), "hi"));
  return card("read-signal reader", out.join(""));
}
// ---------- the voltage, lined up with the bits of our track ----------
const PY = -12, WZ = 32, wave = (x) => { let s = 0; BITS[1].forEach((b, i) => { const c = (i + 0.5) * BL; s += (b ? 1 : -1) * Math.exp(-(((x - c) / 4.6) ** 2)); }); return s * 6.4 + Math.sin(x * 2.9) * 0.45 + Math.sin(x * 5.3 + 1) * 0.35; };
const WAVE = range(193).map((i) => [i / 2, PY + 1.6, WZ + wave(i / 2)]);
function screen() {
  const out = [];
  for (const x of [6, FX - 10]) out.push(box(x, PY - 3, -4, x + 4, PY + 4, 8, { m: "cast", tone: "mid" }));
  out.push(box(-2, PY, 8, FX + 2, PY + 1.6, 46, { m: "panel", tone: "hi", crease: "hi" }));
  out.push(L(range(17).map((i) => poly([[i * BL, PY + 1.6, 19], [i * BL, PY + 1.6, 44]])).join("") + poly([[0, PY + 1.6, WZ], [FX, PY + 1.6, WZ]]), { tone: "lo" }));
  out.push(`<path class="gr-wave" d="${poly(WAVE)}"/>`, dots(range(16).map((i) => [(i + 0.5) * BL, PY + 1.7, WZ + wave((i + 0.5) * BL)]), 2, "dot"));
  return card("read-signal", out.join(""));
}
function decoded() {
  const Y = PY + 1.7, out = [];
  BITS[1].forEach((b, i) => out.push(both(b ? "up" : "down", onY(Y, i * BL + 0.6, (i + 1) * BL - 0.6, 10.5, 16.5), i === 11 ? "hi" : "mid")));
  // the doubtful one
  out.push(`<path class="gr-doubt" d="${onY(Y, 11 * BL - 0.3, 12 * BL + 0.3, 9.5, 17.5)}"/>`);
  return card("read-channel", out.join(""));
}
// ---------- the way back ----------
function preamp() {
  const x = 104, y = 52, out = [`<path class="iso-halo" d="${k.haloOf({ x, y, w: 18, d: 22, r: 1 }, -7, 3, P)}"/>`];
  out.push(box(x, y, -4, x + 18, y + 22, 5, { m: "bright", tone: "hi", crease: "hi", r: 1 }), box(x + 1.5, y + 1.5, 5, x + 16.5, y + 20.5, 5.6, { m: "copper", tone: "hi" }));
  out.push(chip(x + 4.5, y + 6, 9, 10, 5.6, 2), range(4).map((i) => fill("gold", onZ(5.6, x + 4.8 + i * 2.3, x + 5.8 + i * 2.3, y + 16.4, y + 19) + onZ(5.6, x + 4.8 + i * 2.3, x + 5.8 + i * 2.3, y + 2.6, y + 5.4))).join(""));
  return card("preamp", out.join(""));
}
const wires = () => card("preamp", [0, 3].map((o) => tube([[RX + 4, RY - 6 + o * 3, 39.6], [RX + 14, RY - 4 + o * 2, 43], [RX + 28, RY + 6 + o, 30], [109, 57 + o, 12], [112, 56 + o, 6]], 2.6, "copper")).join(""));
const B = { x0: 128, x1: 186, y0: -14, y1: 40 };
function board() {
  const out = [`<path class="iso-halo" d="${k.haloOf({ x: B.x0, y: B.y0, w: 58, d: 54, r: 1 }, -9, 3, P)}"/>`, box(B.x0, B.y0, -4, B.x1, B.y1, -2, { m: "pcb", tone: "hi", crease: "hi", r: 1.5 })];
  out.push(L([...range(6).map((i) => top([[160, 2 + i * 2.6], [168, 2 + i * 2.6], [172, 6 + i * 2.4], [178, 6 + i * 2.4]], -2, false)), ...range(4).map((i) => top([[128, 30 + i * 1.8], [138, 30 + i * 1.8], [144 + i * 2, 24]], -2, false))].join(""), { tone: "lo" }));
  out.push(range(5).map((i) => box(136 + i * 5, 33, -2, 138.4 + i * 5, 35, -0.6, { m: "gold", tone: "mid" })).join(""));
  for (const [x, y] of [[132, -10], [132, 36]]) out.push(fill("gold", ring(x, y, 2.4, -2)), fill("deep", ring(x, y, 1.2, -2)));
  return card("drive-board", out.join("")) + card("controller", chip(136, -6, 26, 26, -2, 2.6, L(onZ(0.6, 140, 158, -2, 16), { tone: "lo" })));
}
function plug() {
  const x = B.x1, out = [box(x - 10, -8, -2, x + 2, 34, 4, { m: "deep", tone: "hi", crease: "hi", r: 0.7 })];
  out.push(both("dark", onX(x + 2, 12, 32, -1, 3), "mid"), range(11).map((i) => fill("gold", onX(x + 2, 13.4 + i * 1.7, 14.2 + i * 1.7, 0.2, 1.6))).join(""));
  out.push(tube([[x + 12, 1, 1], [x + 16, 1, 1], [x + 20, 5, -1], [x + 22, 14, -5]], 13, "cable"), box(x + 2.3, -5, -1.8, x + 12, 7, 3.8, { m: "mid", tone: "hi", crease: "hi", r: 0.8 }));
  return card("sata", out.join(""));
}
// the sector as a sheet of bits, its check bits along two sides, and the wrong one put right
const E = { x: 130, y: 52, c: 4, nx: 11, ny: 7 };
function checks() {
  const { x, y, c, nx, ny } = E, out = [`<path class="iso-halo" d="${k.haloOf({ x, y, w: nx * c, d: ny * c, r: 1 }, -7, 3, P)}"/>`, box(x - 1.2, y - 1.2, -4, x + nx * c + 1.2, y + ny * c + 1.2, 0, { m: "cast", tone: "hi", crease: "hi", r: 0.8 })], d = { up: "", down: "", gold: "" };
  for (const j of range(ny)) for (const i of range(nx)) { const chk = i > nx - 3 || j === ny - 1; d[chk ? "gold" : (i * 7 + j * 5 + ((i * j) % 3)) % 2 ? "up" : "down"] += onZ(0, x + i * c + 0.4, x + (i + 1) * c - 0.4, y + j * c + 0.4, y + (j + 1) * c - 0.4); }
  out.push(fill("down", d.down), fill("up", d.up), fill("gold", d.gold));
  const X = x + 4 * c, Y = y + 2 * c;
  out.push(L(poly([[X + c, Y + c / 2, 0.1], [x + (nx - 2) * c, Y + c / 2, 0.1]]) + poly([[X + c / 2, Y + c, 0.1], [X + c / 2, y + (ny - 1) * c, 0.1]]), { tone: "hi" }), box(X + 0.3, Y + 0.3, 0, X + c - 0.3, Y + c - 0.3, 3.6, { m: "white", tone: "hi", crease: "hi" }));
  return card("ecc", out.join(""));
}
// ---------- the two valleys of a grain: up, down, and the pass between them ----------
const T = { x: -4, y0: 90, y1: 104, w: 50 };
const valley = (u) => 8 + 7.5 * (1 + Math.cos(4 * Math.PI * u)); // high at 0, ½ and 1; low at ¼ and ¾
function energy() {
  const pts = range(41).map((i) => [T.x + (T.w * i) / 40, valley(i / 40)]);
  const out = [`<path class="iso-halo" d="${k.haloOf({ x: T.x, y: T.y0, w: T.w, d: 14, r: 1 }, -7, 3, P)}"/>`, extY([[T.x, -4], ...pts, [T.x + T.w, -4]], T.y0, T.y1, { m: "bright", tone: "hi", crease: "faint", f: "hillf" })];
  // which way the grain points in each valley
  const ar = (x, s) => { const m = 1.5; return fill("dark", xz(T.y1, [[x - 2, m + s * 0.8], [x + 2, m + s * 0.8], [x, m + s * 4.6]]) + xz(T.y1, [[x - 0.6, m - s * 3.8], [x + 0.6, m - s * 3.8], [x + 0.6, m + s], [x - 0.6, m + s]])); };
  out.push(ar(T.x + T.w / 4, 1), ar(T.x + (3 * T.w) / 4, -1));
  const [bx, by] = J.at([T.x + T.w / 4, (T.y0 + T.y1) / 2, 11.6]);
  out.push(`<g data-ball><circle class="gr-ball" cx="${bx.toFixed(1)}" cy="${by.toFixed(1)}" r="8"/><circle class="gr-glint" cx="${(bx - 2.6).toFixed(1)}" cy="${(by - 2.8).toFixed(1)}" r="2"/></g>`);
  return card("thermal-stability", out.join(""));
}
// ---------- the time, and what a straight read delivers in it ----------
function time() {
  const { x, y, len } = RU;
  const tape = [box(x, y + 13, -4, x + len, y + 21, -1.6, { m: "mirror", tone: "hi", crease: "hi" })];
  tape.push(L(range(55).map((i) => poly([[x + 2 + i * 2.04, y + 13, -1.6], [x + 2 + i * 2.04, y + 21, -1.6]])).join(""), { tone: "lo" }), box(x, y + 13, -1.6, x + 0.7, y + 21, 1.4, { m: "white", tone: "hi", crease: "hi" }));
  return card("latency-budget", ruler(x, y, -4, len, 6, 5)) + card("sequential", tape.join(""));
}

const BODY = [screen(), decoded(), film(), bit(), reader(), board(), plug(), preamp(), wires(), checks(), energy(), time()];
const u = RU.len / 12.317, C = [150, 7, 0.6];
write({
  file: "grain", fig: "Fig 5", title: "Des grains aux octets",
  label: "Un morceau de film magnétique très agrandi : un tapis de petites colonnes irrégulières, claires ou sombres selon leur sens. Une dizaine de colonnes, qui forment un bit, sont soulevées au-dessus des autres. Un lecteur pris entre deux écrans surplombe la piste du milieu. Derrière, un panneau montre une courbe arrondie et, dessous, les bits retrouvés. À droite, un amplificateur, une grille de bits de contrôle et la carte avec son câble. Devant, une bille au fond d'une vallée, une réglette de temps et un long ruban de données.",
  caption: "Le film est agrandi environ un million de fois ; clair, l'aimantation pointe vers le haut, sombre, vers le bas. La courbe est calculée à partir des bits dessinés sur la piste du milieu. Sur la réglette, un trait par milliseconde ; le ruban, à côté, montre les 3 Mo qu'une lecture à la suite livre dans le même temps, et la petite pièce claire, à gauche, représente un secteur de 4 Kio, dessiné quatre fois trop large.",
  body: [`<g class="hd gr">`, ...BODY, `</g>`],
  paths: {
    h20: [[4, RY, H], [18, RY, H], [BITC[0], RY, H], [BITC[0], RY, H + LIFT + 2]],
    h21: [[BITC[0], FY, H, "hide"], ...range(13).map((i) => { const q = 0.25 + 0.14 * Math.sin((i / 12) * 2 * Math.PI); return [T.x + T.w * q, 97, valley(q) + 3.6]; })],
    h22: [...WAVE.filter((_, i) => i % 4 === 0 && i <= 138), [RX, RY, 39, "hide"], [RX + 14, RY - 2, 43], [RX + 28, RY + 7, 30], [112, 58, 7]],
    h23: [...range(16).map((i) => [(i + 0.5) * BL, PY + 1.7, 13.5]), [E.x, E.y + 10, 0.4, "hide"], [E.x + 18, E.y + 10, 3.8], [E.x + 38, E.y + 10, 0.4]],
    h24: [[E.x + 20, E.y, 0], [150, 36, -2], C, [168, 6, -2], [180, 3, 4], [B.x1 + 10, 1, 4], [B.x1 + 20, 6, 0]],
    h25: [[RU.x, 101, 2.4], [RU.x + 8.1 * u, 101, 2.4], [RU.x + RU.len, 101, 2.4], [RU.x, 115, -1.4, "hide"], [RU.x + RU.len, 115, -1.4]],
  },
  readouts: { h20: "≈ 10 grains de ≈ 8 nm par bit", h21: "≈ 60 fois l'agitation thermique", h22: "quelques mV · 0,4 ns par bit", h23: "≈ 1 bit faux sur 100, corrigé", h24: "4 096 octets · 7 µs à 600 Mo/s", h25: "12,3 ms · 81 lectures/s · 0,33 Mo/s" },
  anchors: {
    grain: [10, 62, H], "magnetic-bit": [...BITC, H + LIFT + 13], "thermal-stability": [T.x + T.w * 0.5, T.y1, 14], "read-signal": [27, PY + 1.6, 38], preamp: [113, 63, 7.6],
    "read-channel": [21, PY + 1.6, 13.5], ecc: [E.x + 18, E.y + 10, 3.6], sata: [B.x1 + 7, 1, 3.8], controller: C, "latency-budget": [RU.x + 4 * u, 101, 2.4], sequential: [RU.x + 82, 115, -1.6],
  },
  extraLive: `
const ball = svg.querySelector('[data-ball]');
const V = (u) => 8 + 7.5 * (1 + Math.cos(4 * Math.PI * u)), O = iso([${T.x + T.w / 4}, 97, 8], P);
let tt = 0;
function phaseFrame({ index, dt, calm }) {
  if (calm || index !== 1) { ball.removeAttribute('transform'); return; }
  tt += dt;
  const u = 0.25 + 0.05 * Math.sin(tt * 5) * (0.6 + 0.4 * Math.sin(tt * 1.7)), q = iso([${T.x} + ${T.w} * u, 97, V(u)], P);
  ball.setAttribute('transform', 'translate(' + (q[0] - O[0]).toFixed(2) + ' ' + (q[1] - O[1]).toFixed(2) + ')');
}
`,
  extraCss: CSS.replace("</style>", `
.gr .m-ru{--t:color-mix(in srgb,var(--anatomy-lo),var(--anatomy-mid) 20%)}.gr .m-oxide{--t:var(--anatomy-shade-1)}.gr .m-bitg{--t:color-mix(in srgb,var(--anatomy-mid),var(--anatomy-hi) 40%)}.gr .m-shield{--t:color-mix(in srgb,var(--anatomy-top),var(--anatomy-faint) 70%)}
.gr .m-panel{--t:color-mix(in srgb,var(--anatomy-top),var(--anatomy-faint) 30%)}
.gr .f-up{fill:color-mix(in srgb,var(--anatomy-mid),var(--anatomy-hi) 22%)}.gr .f-down{fill:color-mix(in srgb,var(--anatomy-faint),var(--anatomy-lo) 12%)}.gr .f-upS{fill:color-mix(in srgb,var(--anatomy-mid),var(--anatomy-lo) 45%)}.gr .f-downS{fill:color-mix(in srgb,var(--anatomy-faint),var(--anatomy-shade-1) 35%)}
.gr .f-hillf{fill:color-mix(in srgb,var(--anatomy-lo),var(--anatomy-mid) 18%)}
.gr [class^="f-"]{transition:fill .45s}
.gr .gr-edge{fill:none;stroke:var(--anatomy-hi);stroke-width:1.3px;stroke-dasharray:5 4}
.gr .gr-arrow{fill:none;stroke:var(--anatomy-mid);stroke-width:2.6px}
.gr .gr-wave{fill:none;stroke:var(--anatomy-hi);stroke-width:2px;stroke-linejoin:round;transition:stroke .45s}.gr .gr-doubt{fill:none;stroke:#e0a35a;stroke-width:1.8px}
.gr .gr-ball{fill:var(--anatomy-mid);stroke:var(--anatomy-hi);stroke-width:1.2px;transition:fill .45s}.gr .gr-glint{fill:var(--anatomy-hi)}
.gr .hwf-card[data-on] .f-up{fill:color-mix(in srgb,var(--anatomy-lit-top),var(--anatomy-lit) 66%)}.gr .hwf-card[data-on] .f-down{fill:color-mix(in srgb,var(--anatomy-lit-top),var(--anatomy-lit-shade) 35%)}.gr .hwf-card[data-on] .f-upS{fill:color-mix(in srgb,var(--anatomy-lit-top),var(--anatomy-lit) 25%)}.gr .hwf-card[data-on] .f-downS{fill:var(--anatomy-lit-shade)}
.gr .hwf-card[data-on] .f-hillf{fill:color-mix(in srgb,var(--anatomy-lit-top),var(--anatomy-lit) 15%)}.gr .hwf-card[data-on] .gr-wave,.gr .hwf-card[data-on] .gr-arrow{stroke:var(--anatomy-lit)}.gr .hwf-card[data-on] .gr-ball,.gr .hwf-card[data-on] .m-bitg .iso-top{fill:var(--anatomy-lit)}
</style>`),
  en: {
    title: "From grains to bytes",
    label: "A greatly enlarged piece of magnetic film: a carpet of small irregular columns, light or dark depending on their direction. Ten or so columns, forming one bit, are raised above the rest. A reader held between two shields hangs over the middle track. Behind, a panel shows a rounded curve and, below it, the recovered bits. On the right are an amplifier, a grid of check bits, and the board with its cable. In front, a ball sits in a valley beside a time ruler and a long tape of data.",
    caption: "The film is enlarged about a million times; light columns are magnetised upwards, dark ones downwards. The curve is computed from the bits drawn on the middle track. On the ruler, one tick per millisecond; the tape beside it shows the 3 MB that a straight read delivers in the same time, and the small light piece at its left end stands for one 4 KiB sector, drawn four times too wide.",
    readouts: { h20: "≈ 10 grains of ≈ 8 nm per bit", h21: "barrier ≈ 60 times the thermal energy", h22: "a few mV · 0.4 ns per bit", h23: "≈ 1 wrong bit in 100, corrected", h24: "4,096 bytes · 7 µs at 600 MB/s", h25: "12.3 ms · 81 reads/s · 0.33 MB/s" },
  },
});
