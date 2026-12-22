// Phase « La tête en vol » (h16–h19) of the hard drive page journey, framed by ../journey.mjs.
// The object: the slider and the platter under it, both cut along the track. Left: the trailing edge with the heater,
// the reader and the writer; under it, the platter's layers down to the metal; right, a second slider lying on its
// back, showing the rails that shape the gas film. Heights are drawn far larger than lengths, and not all to one scale.
import { journey } from "../journey.mjs";
import { kitOf, CSS, range } from "./lib/common.mjs";

const Y = 58, X1 = 152, BOT = -64; // plane of the cut, length of the platter piece, its underside
const FX = 166, FY = 14, FW = 58, FD = 40, FZ = -52; // the slider on its back
const J = await journey({
  page: "hdd", phase: "head",
  fit: [[0, Y, BOT], [X1, Y, BOT], [0, 0, 0], [12, 6, 66], [176, 30, 78], [FX + FW + 4, FY - 4, FZ], [FX + FW + 4, FY + FD + 4, -64], [FX, FY + FD + 4, -64]],
  azimuth: 63, elevation: 24, width: 760, height: 560, pad: 14,
});
const { k, P, L, poly, card, write } = J;
const { box, cyl, prism, top, onX, onY, onZ, xz, fill, both, ring, extY, dots } = kitOf(J);
const F = (c, pts, tone = "mid") => both(c, xz(Y, pts), tone);
const R = (c, x0, x1, z0, z1, tone = "mid") => both(c, onY(Y, x0, x1, z0, z1), tone);

// ---------- the platter, layer by layer ----------
// z of the top of each layer: lubricant, carbon, data film, ruthenium, soft layer, support
const Z = { lube: 0, carbon: -1.8, film: -5, ru: -20, soft: -30, base: -44 };
let seed = 21; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
// columns of the data film: widths a little irregular, grouped into bits that point up or down
const COLS = []; { let x = 0, up = true, left = 5; while (x < X1 - 0.1) { const w = Math.min(1.9 + rnd() * 1.1, X1 - x); COLS.push([x, x + w, up]); x += w; if (--left === 0) { up = rnd() < 0.3 ? up : !up; left = 4 + Math.floor(rnd() * 2); } } }
function platter() {
  const slab = (z0, z1, m) => box(0, 0, z0, X1, Y, z1, { m, tone: "hi", crease: "mid" });
  const out = { base: card("platter", `<path class="iso-halo" d="${k.haloOf({ x: 4, y: 4, w: X1 - 8, d: Y - 8, r: 2 }, BOT - 5, 3, P)}"/>` + slab(BOT, Z.base, "base") + L(range(9).map((i) => poly([[4 + i * 17, Y, BOT + 3], [14 + i * 17, Y, Z.base - 3]])).join(""), { tone: "lo" })) };
  const film = [slab(Z.base, Z.soft, "soft"), slab(Z.soft, Z.ru, "ru"), slab(Z.ru, Z.film, "film")];
  film.push(L(range(24).map((i) => poly([[3 + i * 6.3, Y, Z.soft], [3 + i * 6.3, Y, Z.ru]])).join(""), { tone: "lo" }));
  film.push(fill("up", COLS.filter((c) => c[2]).map(([a, b]) => onY(Y, a, b, Z.ru, Z.film)).join("")), fill("down", COLS.filter((c) => !c[2]).map(([a, b]) => onY(Y, a, b, Z.ru, Z.film)).join("")));
  film.push(`<path class="hh-seam" d="${COLS.slice(1).map(([a]) => poly([[a, Y, Z.ru], [a, Y, Z.film]])).join("")}"/>`, L(onY(Y, 0, X1, Z.ru, Z.film), { tone: "hi" }));
  // which way each bit points: one small arrowhead per bit
  const marks = []; let i = 0;
  while (i < COLS.length) { let j = i; while (j + 1 < COLS.length && COLS[j + 1][2] === COLS[i][2]) j++; const c = (COLS[i][0] + COLS[j][1]) / 2, s = COLS[i][2] ? 1 : -1, m = (Z.ru + Z.film) / 2; if (COLS[j][1] - COLS[i][0] > 6) marks.push(xz(Y, [[c - 1.5, m + s * 1], [c, m + s * 4.4], [c + 1.5, m + s * 1]]), xz(Y, [[c - 0.4, m - s * 4], [c + 0.4, m - s * 4], [c + 0.4, m + s * 1], [c - 0.4, m + s * 1]])); i = j + 1; }
  film.push(fill("arrow", marks.join("")));
  out.film = card("magnetic-film", film.join(""));
  // carbon, then the lubricant with its small molecules standing on it
  const surf = [slab(Z.film, Z.carbon, "carbon"), slab(Z.carbon, Z.lube, "lube")];
  surf.push(L([8, 18, 28, 38, 48].map((y) => poly([[0, y, 0], [X1, y, 0]])).join(""), { tone: "lo" }));
  surf.push(L(range(50).map((i) => poly([[1.5 + i * 3.04, Y, Z.carbon], [2.1 + i * 3.04 + (i % 3) * 0.3, Y, Z.lube - 0.3]])).join(""), { tone: "lo" }));
  out.surf = card("overcoat", surf.join(""));
  return out;
}

// ---------- the slider ----------
const SX0 = 12, SX1 = 126, SZ = 50, SY = 8;
// underside from the trailing edge (left) to the leading edge: bulge, rear rail, step, deep pocket, front rail, taper
const UNDER = [[SX0, 7], [16, 6.6], [19, 5], [22, 3.2], [26, 2.4], [40, 2.4], [44, 3.4], [47, 5.4], [50, 7.2], [58, 7.6], [58, 10], [68, 10.4], [68, 19], [100, 20], [100, 12.6], [120, 13.6], [SX1, 15.6]];
const bottomAt = (x) => { for (let i = 1; i < UNDER.length; i++) if (x <= UNDER[i][0]) { const [a, p] = UNDER[i - 1], [b, q] = UNDER[i]; return b === a ? q : p + ((q - p) * (x - a)) / (b - a); } return UNDER[UNDER.length - 1][1]; };
const TRAIL = 56; // left of this line, the deposited end; right of it, the ceramic
function slider() {
  const body = [];
  body.push(extY([...UNDER, [SX1, SZ], [SX0, SZ]], SY, Y, { m: "ceramic", tone: "hi", crease: "hi", f: "ceramic" }));
  // the deposited end, a paler insulator
  body.push(fill("oxide", xz(Y, [...UNDER.filter(([x]) => x <= 50), [TRAIL, bottomAt(TRAIL)], [TRAIL, SZ], [SX0, SZ]])), L(poly([[TRAIL, Y, bottomAt(TRAIL)], [TRAIL, Y, SZ], [TRAIL, SY, SZ]]), { tone: "hi" }));
  body.push(fill("oxide2", onZ(SZ, SX0, TRAIL, SY, Y)), L(onZ(SZ, SX0, TRAIL, SY, Y), { tone: "hi" }));
  // hatching of the cut ceramic
  body.push(L(range(8).map((i) => poly([[TRAIL + 6 + i * 8, Y, 26], [TRAIL + 14 + i * 8, Y, 44]])).join(""), { tone: "lo" }));
  // connection pads on the trailing edge, wrapped on the top
  body.push(range(4).map((i) => both("gold", onZ(SZ, SX0 + 3, SX0 + 10, SY + 5 + i * 11, SY + 12 + i * 11), "hi")).join(""));
  // carbon veil under the flying face
  const veil = `<path class="hh-veil" d="${poly(UNDER.map(([x, z]) => [x, Y, z]))}"/>`;
  return card("slider", body.join("")) + card("overcoat", veil);
}
function devices() {
  const out = [];
  // writer, nearest the trailing edge: main pole narrowing to a tip, coil in section, return pole
  const w = [];
  w.push(F("pole", [[25.4, 36], [29, 36], [29, 13], [27.9, 7], [27.9, 2.9], [26.5, 2.9], [26.5, 7], [25.4, 13]], "hi")); // main pole
  w.push(F("pole", [[17, 40], [36.4, 40], [36.4, 3.4], [33.4, 3.4], [33.4, 36], [29, 36], [29, 36.2], [25.4, 36.2], [21, 36], [21, 11], [24.6, 7.6], [24.6, 5], [17.6, 6.6]], "hi")); // yoke, return poles
  w.push(range(4).map((i) => R("copper", 22, 24.3, 14 + i * 5.4, 17.8 + i * 5.4) + R("copper", 30, 32.4, 11 + i * 5.8, 14.8 + i * 5.8)).join(""));
  out.push(card("writer", w.join("")));
  // heater, a small folded resistor above the reader
  const h = range(3).map((i) => R("heat", 40.4 + i * 4, 42.6 + i * 4, 17, 21.4)).join("") + `<path class="hh-warm" d="${xz(Y, [[30, 2.6], [38, 2.6], [46, 5], [52, 12], [52, 22], [46, 27], [40, 27], [37.4, 22], [37.4, 8]])}"/>`;
  out.push(card("clearance", h));
  // reader: thin stack between two shields
  const r = [R("shield", 38, 40.6, 2.6, 13, "hi"), R("shield", 44, 46.6, 5, 13, "hi")];
  r.push(R("fixed", 41.2, 42, 2.9, 11, "hi"), R("barrier", 42, 42.4, 2.9, 11, "hi"), R("free", 42.4, 43.4, 2.9, 11, "hi"));
  out.push(card("reader", r.join("")));
  return out.join("");
}
// ---------- the steel spring that presses on it ----------
function spring() {
  const out = [];
  const p = [[34, SZ + 2.4], [112, SZ + 2.4], [128, SZ + 6], [178, SZ + 22], [178, SZ + 24.4], [127, SZ + 8.4], [111, SZ + 4.8], [34, SZ + 4.8]];
  out.push(cyl(72, 33, 6, SZ, SZ + 2.4, { m: "bright", tone: "hi", steps: 28 }), extY(p, 20, 46, { m: "white", tone: "hi", crease: "hi" }));
  // the dimple seen from above and the opening of the gimbal
  out.push(fill("mid", ring(72, 33, 5, SZ + 4.8, 30)), L(ring(72, 33, 5, SZ + 4.8, 30) + ring(72, 33, 2.4, SZ + 4.8, 24), { tone: "hi" }));
  out.push(both("dark", top([[46, 24], [60, 24], [60, 28], [50, 28], [50, 38], [60, 38], [60, 42], [46, 42]], SZ + 4.8), "mid"), both("dark", top([[86, 26], [104, 26], [104, 40], [86, 40]], SZ + 4.8), "mid"));
  return card("actuator", out.join(""));
}
// ---------- the gas ----------
function gas() {
  const pts = [];
  // more atoms where the film is squeezed: under the rails
  for (const [a, b, n, up] of [[128, 150, 16, 13], [101, 126, 20, 12], [70, 99, 14, 17], [49, 67, 14, 7.6], [20, 47, 13, 0]]) for (const i of range(n)) { const x = a + ((i + 0.5) * (b - a)) / n + (rnd() - 0.5) * 1.6, top0 = up ? (x > SX1 ? 12 : bottomAt(x) - 1.4) : bottomAt(x) - 0.9; pts.push([x, Y, 0.9 + (top0 - 0.9) * rnd(), up ? 1.35 : 1]); }
  for (const i of range(5)) pts.push([1.5 + i * 2.4, Y, 1.5 + rnd() * 5, 1.2]);
  return card("gas-bearing", dots(pts, 1.3, "gas"));
}
const FLOW = () => card("gas-bearing", L([poly([[150, Y, 9], [128, Y, 8.4], [104, Y, 7], [84, Y, 8.6], [66, Y, 5.4], [52, Y, 3.6]]), poly([[150, Y, 4.4], [126, Y, 4], [100, Y, 3.6], [70, Y, 3.6], [52, Y, 1.9]])].join(""), { tone: "mid", dashed: true }));

// ---------- the second slider, on its back ----------
function flipped() {
  const x = FX, y = FY, w = FW, d = FD, z = FZ + 16, t = z + 2.4, out = [];
  out.push(`<path class="iso-halo" d="${k.haloOf({ x: x + 2, y: y + 2, w: w - 4, d: d - 4, r: 3 }, -69, 3, P)}"/>`, box(x - 4, y - 4, -64, x + w + 4, y + d + 4, -58, { m: "cast", tone: "hi", crease: "hi", r: 2 }), box(x + 8, y + 7, -58, x + w - 8, y + d - 7, FZ, { m: "mid", tone: "hi" }));
  out.push(box(x, y, FZ, x + w, y + d, z, { m: "ceramic", tone: "hi", crease: "hi" }));
  // deposited end, on the left as in the cut slider
  out.push(fill("oxide", onY(y + d, x, x + 7, FZ, z)), L(poly([[x + 7, y + d, FZ], [x + 7, y + d, z], [x + 7, y, z]]), { tone: "hi" }), fill("pocket", onZ(z, x + 7.4, x + w - 1, y + 1, y + d - 1)));
  const rail = (pts, h = t) => prism(pts, z, h, { m: "rail", tone: "hi", crease: "hi" });
  const rails = [];
  // front rail across the whole width with two arms, then side pads, then the rear pad that carries the head
  rails.push(rail([[x + 40, y + 2], [x + 54, y + 2], [x + 54, y + d - 2], [x + 40, y + d - 2], [x + 28, y + d - 2], [x + 28, y + d - 6], [x + 41, y + d - 8], [x + 41, y + 8], [x + 28, y + 6], [x + 28, y + 2]]));
  rails.push(rail([[x + 12, y + 3], [x + 20, y + 3], [x + 20, y + 9], [x + 12, y + 9]]), rail([[x + 1.5, y + 15], [x + 7, y + 13], [x + 18, y + 13], [x + 18, y + d - 13], [x + 7, y + d - 13], [x + 1.5, y + d - 15]]), rail([[x + 12, y + d - 9], [x + 20, y + d - 9], [x + 20, y + d - 3], [x + 12, y + d - 3]]));
  // steps in front of the rear pad and on the front rail
  rails.push(both("step", onZ(t, x + 48, x + 54, y + 2, y + d - 2), "mid"), both("step", onZ(t, x + 13, x + 18, y + 13, y + d - 13), "mid"));
  rails.push(card("reader", fill("free", onZ(t, x + 4, x + 5.4, y + d / 2 - 1.4, y + d / 2 + 1.4)) + L(ring(x + 4.7, y + d / 2, 3, t, 24), { tone: "hi" })));
  return card("slider", out.join("")) + card("gas-bearing", rails.join(""));
}

const pl = platter();
const BODY = [pl.base, pl.film, pl.surf, spring(), slider(), devices(), FLOW(), gas(), flipped()];
// the spring rests on the slider: its part above the top must come last
BODY.splice(3, 1); BODY.splice(5, 0, spring());
write({
  file: "head", fig: "Fig 4", title: "La tête en vol",
  label: "Une tête de lecture et le plateau qu'elle survole, coupés dans la longueur. Le patin de céramique est suspendu à une lame d'acier ; son dessous est creusé de rails et de poches, et du gaz circule dessous. Au bout gauche, on voit un électroaimant avec sa bobine, un petit chauffage et le lecteur entre deux écrans. Le plateau montre ses couches : lubrifiant, carbone, film magnétique en colonnes, puis le métal. À droite, un second patin est posé sur le dos.",
  caption: "Une coupe de principe : les épaisseurs sont très exagérées et ne sont pas toutes à la même échelle. En vrai, le patin est long de 0,85 mm et l'espace sous sa pointe mesure environ un nanomètre. Le plateau défile de droite à gauche. À droite, un autre patin retourné montre la face qui vole.",
  body: [`<g class="hd hh">`, ...BODY, `</g>`],
  paths: {
    h16: [[150, Y, 6], [126, Y, 7], [104, Y, 6], [84, Y, 9], [66, Y, 5], [52, Y, 3.4], [40, Y, 1.4], [20, Y, 1.6], [2, Y, 3]],
    h17: [[46, Y, 19], [42, Y, 19], [40, Y, 10], [37, Y, 2.6], [37, Y, 0.4], [37, Y, 2.6]],
    h18: [[112, Y, 0], [112, Y, -3.4], [112, Y, -12], [112, Y, -25], [112, Y, -37], [112, Y, -54]],
    h19: [[60, Y, -12], [43, Y, -12], [42.4, Y, 0], [42.4, Y, 8], [42.4, Y, 13], [27, Y, 13], [27, Y, 3]],
  },
  readouts: { h16: "0,85 mm de long · gaz à 30 m/s", h17: "≈ 10 nm sans chauffage · ≈ 1 nm avec", h18: "film de données ≈ 15 à 20 nm", h19: "lecteur ≈ 40 nm · écrivain au repos" },
  anchors: {
    slider: [104, Y, 38], "gas-bearing": [84, Y, 8], clearance: [46, Y, 19], "magnetic-film": [126, Y, -12], overcoat: [146, 40, 0], platter: [70, Y, -54],
    reader: [42.4, Y, 7], writer: [23, Y, 30],
  },
  extraLive: `
const atoms = [...svg.querySelectorAll('.d-gas circle')], dir = axisVector(P, [-1, 0, 0]);
let t0 = 0;
function phaseFrame({ dt, calm }) {
  if (calm) return;
  t0 += dt;
  atoms.forEach((c, i) => { const s = ((t0 * 5 + i * 1.7) % 5) - 2.5; c.setAttribute('transform', 'translate(' + (dir[0] * s).toFixed(2) + ' ' + (dir[1] * s).toFixed(2) + ')'); c.style.fillOpacity = (1 - Math.abs(s) / 2.6).toFixed(2); });
}
`,
  extraCss: CSS.replace("</style>", `
.hh .m-base{--t:color-mix(in srgb,var(--anatomy-lo),var(--anatomy-mid) 25%)}.hh .m-soft{--t:color-mix(in srgb,var(--anatomy-faint),var(--anatomy-top) 20%)}.hh .m-ru{--t:color-mix(in srgb,var(--anatomy-lo),var(--anatomy-mid) 20%)}.hh .m-film{--t:var(--anatomy-faint)}
.hh .m-carbon{--t:var(--anatomy-shade-1)}.hh .m-lube{--t:color-mix(in srgb,var(--anatomy-mid),#d9b56c 22%)}
.hh .m-ceramic{--t:color-mix(in srgb,var(--anatomy-top),var(--anatomy-faint) 62%)}.hh .m-rail{--t:color-mix(in srgb,var(--anatomy-mid),var(--anatomy-hi) 22%)}
.hh .f-ceramic{fill:color-mix(in srgb,var(--anatomy-shade-3),var(--anatomy-faint) 34%)}.hh .f-oxide{fill:color-mix(in srgb,var(--anatomy-lo),var(--anatomy-mid) 26%)}.hh .f-oxide2{fill:color-mix(in srgb,var(--anatomy-lo),var(--anatomy-mid) 56%)}
.hh .f-pocket{fill:var(--anatomy-shade-1)}.hh .f-step{fill:color-mix(in srgb,var(--anatomy-lo),var(--anatomy-mid) 45%)}
.hh .f-up{fill:color-mix(in srgb,var(--anatomy-mid),var(--anatomy-hi) 30%)}.hh .f-down{fill:color-mix(in srgb,var(--anatomy-faint),var(--anatomy-top) 45%)}.hh .f-arrow{fill:var(--anatomy-shade-0);stroke:var(--anatomy-hi);stroke-width:.5px}
.hh .hh-seam{fill:none;stroke:var(--anatomy-shade-0);stroke-width:.7px}.hh .hh-veil{fill:none;stroke:var(--anatomy-shade-0);stroke-width:2.6px;stroke-linejoin:round;transition:stroke .45s}
.hh .f-pole{fill:color-mix(in srgb,var(--anatomy-shade-3),var(--anatomy-faint) 20%)}.hh .f-shield{fill:var(--anatomy-shade-3)}.hh .f-fixed{fill:var(--anatomy-mid)}.hh .f-barrier{fill:var(--anatomy-shade-0)}.hh .f-free{fill:var(--anatomy-hi)}
.hh .f-heat{fill:color-mix(in srgb,var(--anatomy-lo),#e0795a 70%)}.hh .hh-warm{fill:#e0795a;opacity:.16;transition:opacity .45s;pointer-events:none}
.hh [class^="f-"]{transition:fill .45s}
.hh .hwf-card[data-on] .f-ceramic{fill:var(--anatomy-lit-shade)}.hh .hwf-card[data-on] .f-oxide,.hh .hwf-card[data-on] .f-oxide2{fill:color-mix(in srgb,var(--anatomy-lit-top),var(--anatomy-lit) 12%)}.hh .hwf-card[data-on] .f-pocket{fill:var(--anatomy-lit-shade)}.hh .hwf-card[data-on] .f-step{fill:color-mix(in srgb,var(--anatomy-lit-top),var(--anatomy-lit) 30%)}
.hh .hwf-card[data-on] .f-up{fill:color-mix(in srgb,var(--anatomy-lit-top),var(--anatomy-lit) 60%)}.hh .hwf-card[data-on] .f-down{fill:var(--anatomy-lit-shade)}
.hh .hwf-card[data-on] .hh-veil{stroke:var(--anatomy-lit)}.hh .hwf-card[data-on] .f-pole{fill:color-mix(in srgb,var(--anatomy-lit-top),var(--anatomy-lit) 25%)}.hh .hwf-card[data-on] .f-shield{fill:var(--anatomy-lit-top)}.hh .hwf-card[data-on] .f-free,.hh .hwf-card[data-on] .f-fixed{fill:var(--anatomy-lit)}
.hh .hwf-card[data-on] .f-heat{fill:#ffb08f}.hh .hwf-card[data-on] .hh-warm{opacity:.62}
.hh .hwf-card[data-on] .m-rail .iso-top{fill:color-mix(in srgb,var(--anatomy-lit-top),var(--anatomy-lit) 45%)}
.hh .hwf-card[data-on] .m-lube .iso-top,.hh .hwf-card[data-on] .m-lube .iso-shade[data-shade]{fill:color-mix(in srgb,var(--anatomy-lit-top),var(--anatomy-lit) 35%)}
</style>`),
  en: {
    title: "The head in flight",
    label: "A read head and the platter it flies over, both cut lengthwise. The ceramic slider hangs from a steel spring; its underside is carved into rails and pockets, with gas flowing beneath. At the left end are an electromagnet with its coil, a small heater, and the reader between two shields. The platter shows its layers: lubricant, carbon, a magnetic film made of columns, then the metal. On the right, a second slider lies on its back.",
    caption: "A schematic section: thicknesses are greatly exaggerated and not all to the same scale. In reality the slider is 0.85 mm long and the gap under its tip is about one nanometre. The platter moves from right to left. On the right, another slider turned over shows the face that flies.",
    readouts: { h16: "0.85 mm long · gas dragged at 30 m/s", h17: "≈ 10 nm without heat · ≈ 1 nm with", h18: "data film ≈ 15 to 20 nm", h19: "reader ≈ 40 nm · writer idle" },
  },
});
