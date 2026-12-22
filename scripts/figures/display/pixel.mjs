// Phase « Un pixel en coupe » (d16–d20) of the display page journey, drawn with the anatomy
// skill, framed by ../journey.mjs.
// The object: one pixel, three sub-pixels side by side, cut in steps so that every layer shows.
// From below: the last film of the backlight and its light, first polariser, lower glass with its
// rows, columns, transistors, common plates and comb electrodes, thin orienting layer, liquid
// crystal, orienting layer, colour filters in their black grid, upper glass, second polariser.
// The upper plate is lifted. Beside it, a smaller OLED pixel, cut the same way.
// Widths: 66 units = 78 µm. Heights are not to scale: the glasses are far thinner than drawn
// against the 3 µm of liquid crystal, which is stretched about thirty times.
import { journey } from "../journey.mjs";
import { tools, CSS } from "./parts/lib.mjs";

const SUB = 66, W = 198;
const Yc = { film: 226, pol1: 214, glass1: 204, pi1: 146, lc: 140, pi2: 140, cf: 138, glass2: 88, pol2: 70 };
const Zc = { film: [-46, -40], pol1: [-20, -14], glass1: [-14, 12], pi1: [12, 14], lc: [15, 71], pi2: [72, 74], cf: [74, 83], glass2: [83, 109], pol2: [109, 115] };
const O = { x0: 262, y0: 18, w: 84 }; // the OLED block

const J = await journey({
  page: "display",
  phase: "pixel",
  fit: [[0, Yc.film, -50], [W, Yc.film, -46], [0, 0, 150], [0, 160, 60], [O.x0 + O.w, O.y0, 74], [O.x0 + O.w, O.y0 + 100, -40], [O.x0, O.y0 + 120, -40]],
  azimuth: 57,
  elevation: 31,
  width: 760,
  height: 540,
  pad: 18,
});
const { k, P, at, S, L, D, poly, card } = J;
const { box, slab, X, Y, Z, fill, line, g, can, cable } = tools(J);
const COL = ["ds-red", "ds-green", "ds-blue"];
const px = (d) => `<path class="iso-line px-hair" data-tone="mid" d="${d}"/>`;
const TW = [22.5, 15.8, 12.9]; // the turn of the molecules for 188, 143 and 120

// an arrow of light, straight up
function arrow(x, y, z0, z1, cls, w = 2.2) {
  const [ax, ay] = at([x, y, z0]), [bx, by] = at([x, y, z1]), h = w * 2.6;
  return `<path class="px-ray ${cls}" style="stroke-width:${w}px" d="M${ax.toFixed(1)} ${ay.toFixed(1)}L${bx.toFixed(1)} ${(by + h).toFixed(1)}"/><path class="px-head ${cls}" d="M${bx.toFixed(1)} ${by.toFixed(1)}l${(-h * 0.62).toFixed(1)} ${(h * 1.25).toFixed(1)}h${(h * 1.24).toFixed(1)}z"/>`;
}
const layer = (key, x0 = 0, x1 = W, inner = "", tone = "hi") => slab(box(x0, 0, Zc[key][0], x1, Yc[key], Zc[key][1]), tone, { crease: "mid", inner });

// ---------- below ----------
function light() {
  const z = Zc.film[1], out = [], pr = [];
  for (let x = 6; x < W; x += 6) pr.push(poly([[x, 0, z], [x, Yc.film, z]]));
  out.push(layer("film", 0, W, fill("px-white", Z(z, 0, W, 0, Yc.film)) + L(pr.join(""), { tone: "lo" })));
  const a = [];
  for (let i = 0; i < 9; i++) a.push(arrow(13 + i * 22, Yc.pol1 + 7, z, Zc.pol1[0] - 1, "px-w", 3));
  return { film: card("light-budget", out.join("")), rays: card("light-budget", a.join("")) };
}
function polariser(key) {
  const z = Zc[key][1], y1 = Yc[key], h = [];
  // the direction it lets through: along the columns below, along the rows above
  if (key === "pol1") for (let x = 5; x < W; x += 5) h.push(poly([[x, 0, z], [x, y1, z]]));
  else for (let y = 4; y < y1; y += 5) h.push(poly([[0, y, z], [W, y, z]]));
  const face = key === "pol1" ? Array.from({ length: 39 }, (_, i) => poly([[5 + i * 5, y1, Zc[key][0]], [5 + i * 5, y1, z]])).join("") : Array.from({ length: 13 }, (_, i) => poly([[W, 4 + i * 5, Zc[key][0]], [W, 4 + i * 5, z]])).join("");
  return card("polarizer", layer(key, 0, W, fill("px-pol", Z(z, 0, W, 0, y1)) + px(h.join("") + face)));
}

// ---------- the lower glass and its circuits ----------
const GY = 186; // the row wire
function lower() {
  const z = Zc.glass1[1], out = [card("tft-glass", layer("glass1"))];
  const com = [], comb = [], cols = [], tft = [], gate = [], edge = [];
  for (let i = 0; i < 3; i++) {
    const x = i * SUB;
    com.push(Z(z + 0.1, x + 10, x + 63, 4, GY - 14));
    // the comb: five bent fingers joined at both ends
    const f = (j, y) => x + 14 + j * 9.4 + (y < 88 ? (y / 88) * 6 : 6 - ((y - 88) / 80) * 6);
    for (let j = 0; j < 5; j++) comb.push(poly([[f(j, 8), 8, z + 0.6], [f(j, 88), 88, z + 0.6], [f(j, 164), 164, z + 0.6], [f(j, 164) + 4.6, 164, z + 0.6], [f(j, 88) + 4.6, 88, z + 0.6], [f(j, 8) + 4.6, 8, z + 0.6]], true));
    comb.push(Z(z + 0.6, x + 13, x + 58, 162, 168), Z(z + 0.6, x + 13, x + 58, 5, 9), Z(z + 0.6, x + 22, x + 28, 168, GY - 4));
    cols.push(Z(z + 0.5, x + 2, x + 6, 0, Yc.glass1));
    tft.push(Z(z + 1.2, x + 6, x + 13, GY - 2, GY + 6), Z(z + 1.2, x + 20, x + 28, GY - 6, GY + 6));
    edge.push(Z(z + 0.9, x + 9, x + 24, GY - 3, GY + 7));
  }
  gate.push(Z(z + 0.3, 0, W, GY - 4, GY + 9));
  const lines = card("tft-glass", fill("px-wire", gate.join("")) + L(gate.join(""), { tone: "mid" }) + fill("px-wire", cols.join("")) + L(cols.join(""), { tone: "mid" }) + fill("ds-dark", edge.join("")) + L(edge.join(""), { tone: "mid" }) + fill("ds-light", tft.join("")));
  const el = card("pixel-electrodes", fill("px-com", com.join("")) + L(com.join(""), { tone: "lo" }) + fill("px-comb", comb.slice().join("")) + L(comb.join(""), { tone: "hi" }));
  return out.join("") + el + lines;
}
function orient(key) {
  const z = Zc[key][1], h = [];
  for (let x = 3; x < W; x += 6) h.push(poly([[x, 0, z], [x, Yc[key], z]]));
  const b = box(0, 0, Zc[key][0], W, Yc[key], z);
  return card("alignment-layer", `<g class="${key === "pi1" ? "px-glassy" : ""}">${slab(b, "hi", { crease: "mid", inner: px(h.join("")) })}</g>`);
}

// ---------- the liquid crystal ----------
function crystal() {
  const rods = [], [z0, z1] = Zc.lc, n = 5, len = 7.6;
  for (let l = 0; l < n; l++) for (let c = 0; c < 9; c++) for (let r = 0; r < 3; r++) {
    const s = Math.floor(c / 3), t = l / (n - 1);
    const a = (1.7 * TW[s] * Math.sin(Math.PI * (0.06 + 0.88 * t)) * Math.PI) / 180;
    const x = 12 + c * 21.8, y = Yc.lc - 12 - r * 42, z = z0 + 5 + t * (z1 - z0 - 10);
    const dx = Math.sin(a) * len, dy = Math.cos(a) * len;
    rods.push({ d: k.depthOf([x, y, z], P), s: `<g class="px-rod">${cable([[x - dx, y - dy, z], [x + dx, y + dy, z]], 5.6, { raw: true })}</g>` });
  }
  rods.sort((a, b) => a.d - b.d);
  return rods.map((r) => r.s).join("");
}
const spacer = (x, y) => can(x, y, 4, Zc.lc[0] - 1, Zc.lc[1] - Zc.lc[0] + 1, "mid");

// ---------- the colour filters ----------
function filters() {
  const [z0, z1] = Zc.cf, y1 = Yc.cf, bm = [], cells = [], b = 5;
  for (let i = 0; i < 3; i++) {
    const a = i * SUB + b, c = (i + 1) * SUB - b;
    const top = poly([[a, 6, z1], [c, 6, z1], [c, y1, z1], [a, y1, z1]], true);
    cells.push(card("colour-filter sub-pixel", `<path class="${COL[i]}" d="${top}"/><path class="${COL[i]} px-side" d="${Y(y1, a, c, z0, z1)}"/>` + L(top + Y(y1, a, c, z0, z1), { tone: "mid" })));
  }
  for (let i = 0; i < 4; i++) { const a = Math.max(0, i * SUB - b), c = Math.min(W, i * SUB + b); bm.push(slab(box(a, 0, z0, c, y1, z1 + 0.8), "mid", { crease: "mid" })); }
  return card("black-matrix", slab(box(0, 0, z0, W, 6, z1), "mid")) + cells.join("") + card("black-matrix", `<g class="px-bm">${bm.join("")}</g>`);
}
const upper = () => card("tft-glass", `<g class="px-clear">${layer("glass2")}</g>`);
function out3() {
  const h = [44, 32, 25], z = Zc.pol2[1];
  return [0, 1, 2].map((i) => card("light-budget colour-filter sub-pixel", arrow(i * SUB + 33, 36, z + 1, z + h[i], ["px-r", "px-g", "px-b"][i], [5, 4, 3.4][i]))).join("");
}

// ---------- the OLED pixel ----------
function oled() {
  const { x0, y0, w } = O, out = [], s = w / 3;
  const L0 = (y1, z0, z1, inner = "", tone = "hi") => slab(box(x0, y0, z0, x0 + w, y0 + y1, z1), tone, { crease: "mid", inner });
  const zt = -14;
  // plate with its circuits: two transistors and a capacitor per sub-pixel
  const c = [];
  for (let i = 0; i < 3; i++) { const x = x0 + i * s; c.push(Z(zt, x + 3, x + 11, y0 + 88, y0 + 95), Z(zt, x + 15, x + 23, y0 + 88, y0 + 95)); }
  const lines = [poly([[x0, y0 + 98, zt], [x0 + w, y0 + 98, zt]])];
  for (let i = 0; i < 3; i++) lines.push(poly([[x0 + i * s + 1.5, y0 + 60, zt], [x0 + i * s + 1.5, y0 + 104, zt]]), poly([[x0 + i * s + 11, y0 + 91, zt], [x0 + i * s + 15, y0 + 91, zt]]));
  out.push(L0(104, -40, zt, fill("ds-light", c.join("")) + L(lines.join(""), { tone: "mid" })));
  // anodes
  for (let i = 0; i < 3; i++) out.push(slab(box(x0 + i * s + 2.5, y0, zt, x0 + (i + 1) * s - 2.5, y0 + 80, zt + 4), "hi", { crease: "mid" }));
  // the organic layers, the cathode
  for (let q = 0; q < 5; q++) out.push(`<g class="${q === 2 ? "px-emit" : ""}">${L0(70 - q * 2.2, zt + 4 + q * 3, zt + 7 + q * 3, "", q === 2 ? "hi" : "mid")}</g>`);
  const zc = zt + 19;
  out.push(L0(56, zc, zc + 2.4));
  for (let i = 0; i < 3; i++) { const a = x0 + i * s + 2, b = x0 + (i + 1) * s - 2; out.push(slab(box(x0 + i * s, y0, zc + 2.4, x0 + (i + 1) * s, y0 + 46, zc + 8), "mid", { crease: "none", inner: `<path class="${COL[i]}" d="${Z(zc + 8, a, b, y0, y0 + 46)}"/><path class="${COL[i]}" d="${Y(y0 + 46, a, b, zc + 2.4, zc + 8)}"/>` })); }
  out.push(L0(30, zc + 8, zc + 20));
  for (let i = 0; i < 3; i++) out.push(arrow(x0 + i * s + s / 2, y0 + 14, zc + 21, zc + 21 + [27, 20, 16][i], ["px-r", "px-g", "px-b"][i], [4, 3.2, 2.8][i]));
  return card("oled", out.join(""));
}

const B = light();
const mid = 33, yy = 36;
const crys = crystal();
J.write({
  file: "pixel",
  fig: "Fig 4",
  title: "Un pixel en coupe",
  label:
    "Un pixel LCD coupé en escalier, ses trois sous-pixels côte à côte. De bas en haut : le dernier film du rétroéclairage avec des flèches de lumière, un polariseur rayé dans un sens, un verre qui porte des fils, trois transistors et trois électrodes en peigne, puis des rangées de bâtonnets, les molécules du cristal liquide, plus tournées à gauche qu'à droite. Au-dessus, les filtres rouge, vert et bleu dans leur grille noire, un second verre et un polariseur rayé dans l'autre sens. Trois flèches colorées de longueurs différentes en sortent. À côté, un pixel OLED plus petit, sans rétroéclairage ni cristal liquide.",
  caption:
    "Notre pixel, LCD de type IPS, et à droite un pixel OLED. La plaque du haut est soulevée et les hauteurs ne sont pas à l'échelle : le cristal liquide fait environ 3 µm, le verre plusieurs centaines. Les rayures des polariseurs indiquent la direction qu'ils laissent passer ; en vrai, elles ne se voient pas.",
  body: [`<g class="ds">`, B.film, polariser("pol1"), B.rays, lower(), orient("pi1"), card("liquid-crystal lcd-modes", spacer(4, 12) + spacer(W - 5, 12) + crys + spacer(W - 4, Yc.lc - 4)), orient("pi2"), filters(), upper(), polariser("pol2"), out3(), oled(), `</g>`],
  paths: {
    d16: [[mid, 112, Zc.cf[1]], [mid + SUB, 112, Zc.cf[1]], [mid + 2 * SUB, 112, Zc.cf[1]]],
    d17: [[mid, Yc.pol1 + 4, Zc.film[1]], [mid, Yc.pol1, Zc.pol1[1]], [mid, Yc.glass1, Zc.glass1[1]], [mid, 175, Zc.glass1[1]]],
    d18: [[mid, 170, Zc.glass1[1]], [mid, 150, 24], [mid, Yc.lc + 2, 42], [mid, Yc.lc + 2, 66]],
    d19: [[mid, Yc.cf, 72], [mid, Yc.cf, Zc.cf[1]], [mid, 112, Zc.cf[1]], [mid, Yc.glass2, 100], [mid, Yc.pol2, Zc.pol2[1]], [mid, yy, Zc.pol2[1]], [mid, yy, Zc.pol2[1] + 40]],
    d20: [[W + 4, 100, 40], [O.x0, O.y0 + 74, -4], [O.x0 + 14, O.y0 + 66, 0], [O.x0 + 14, O.y0 + 14, 26], [O.x0 + 14, O.y0 + 14, 52]],
  },
  readouts: {
    d16: "188 · 143 · 120",
    d17: "une seule direction passe",
    d18: "3,3 µm · ≈ 22,5° en moyenne",
    d19: "5 à 10 % de la lumière sort",
    d20: "OLED : pas de rétroéclairage",
  },
  holds: { d18: 1, d20: 1.4 },
  anchors: {
    "sub-pixel": [mid, 100, Zc.cf[1]],
    "colour-filter": [mid + 2 * SUB, 118, Zc.cf[1]],
    "black-matrix": [SUB, 128, Zc.cf[1] + 0.8],
    polarizer: [150, 30, Zc.pol2[1]],
    "tft-glass": [W - 1, 172, 0],
    "liquid-crystal": [100, Yc.lc, 44],
    "alignment-layer": [W, 60, 73],
    "pixel-electrodes": [40, 165, Zc.glass1[1]],
    "light-budget": [mid, yy, Zc.pol2[1] + 30],
    oled: [O.x0 + O.w - 20, O.y0 + 40, 13],
    "lcd-modes": [120, Yc.lc, 40],
  },
  en: {
    title: "A pixel, cut open",
    label:
      "An LCD pixel cut in steps, its three sub-pixels side by side. From bottom to top: the last film of the backlight with arrows of light, a polariser striped one way, a glass carrying wires, three transistors and three comb electrodes, then rows of rods, the liquid crystal molecules, turned more on the left than on the right. Above, the red, green and blue filters in their black grid, a second glass and a polariser striped the other way. Three coloured arrows of different lengths come out. Beside it, a smaller OLED pixel, with no backlight and no liquid crystal.",
    caption:
      "Our pixel, an IPS type LCD, and on the right an OLED pixel. The upper plate is lifted and the heights are not to scale: the liquid crystal is about 3 µm thick, the glass several hundred. The stripes on the polarisers show the direction they let through; in reality they cannot be seen.",
    readouts: { d16: "188 · 143 · 120", d17: "only one direction passes", d18: "3.3 µm · ≈ 22.5° on average", d19: "5 to 10% of the light comes out", d20: "OLED: no backlight" },
  },
  extraLive: `
const rays = [...svg.querySelectorAll('.px-ray')], emit = svg.querySelector('.px-emit');
let time = 0;
function phaseShow() { time = 0; }
function phaseFrame({ index, dt, calm }) {
  if (!calm) time += dt;
  rays.forEach((el) => { el.style.strokeDashoffset = (-time * 12).toFixed(1); });
  emit.style.opacity = index === 4 && !calm ? (0.75 + 0.25 * Math.sin(time * 4)).toFixed(2) : '1';
}
`,
  extraCss: `${CSS}
.px-white{fill:color-mix(in srgb,var(--anatomy-mid),var(--anatomy-hi) 45%)}
.ds .px-hair{stroke-width:.5px;stroke:var(--anatomy-mid)}
.px-pol{fill:color-mix(in srgb,var(--anatomy-faint),var(--anatomy-shade-3) 40%)}
.hwf-card[data-on] .px-pol{fill:var(--anatomy-lit-top)}
.px-wire{fill:var(--anatomy-lo)}
.hwf-card[data-on] .px-wire{fill:color-mix(in srgb,var(--anatomy-lit-top),var(--anatomy-lit) 45%)}
.px-com{fill:var(--anatomy-shade-3)}
.px-comb{fill:color-mix(in srgb,var(--anatomy-lo),var(--anatomy-mid) 45%)}
.hwf-card[data-on] .px-com{fill:var(--anatomy-lit-shade)}
.hwf-card[data-on] .px-comb{fill:color-mix(in srgb,var(--anatomy-lit-top),var(--anatomy-lit) 60%)}
.px-glassy .iso-fill,.px-glassy .iso-top,.px-glassy .iso-shade{fill-opacity:.55}
.px-rod .ds-cable{stroke:color-mix(in srgb,var(--anatomy-lo),var(--anatomy-mid) 35%)}
.px-rod .ds-cable-edge{stroke:var(--anatomy-shade-0)}
.px-rod .ds-cable-hi{stroke:var(--anatomy-hi)}
.hwf-card[data-on] .px-rod .ds-cable{stroke:color-mix(in srgb,var(--anatomy-lit-top),var(--anatomy-lit) 45%)}
.hwf-card[data-on] .px-rod .ds-cable-edge{stroke:var(--anatomy-lit-shade)}
.hwf-card[data-on] .px-rod .ds-cable-hi{stroke:#fff}
.px-side{filter:brightness(.72)}
.ds .px-bm .iso-top{fill:var(--anatomy-shade-0)}
.ds .hwf-card[data-on] .px-bm .iso-top{fill:var(--anatomy-lit-shade)}
.px-ray{fill:none;stroke-dasharray:7 3;transition:none!important}
.px-head{stroke:none}
.px-ray.px-w{stroke:var(--anatomy-lit-shade)}.px-head.px-w{fill:var(--anatomy-lit-shade)}
.px-ray.px-r{stroke:#ff7a7e}.px-head.px-r{fill:#ff7a7e}
.px-ray.px-g{stroke:#5fd898}.px-head.px-g{fill:#5fd898}
.px-ray.px-b{stroke:#7aa2ff}.px-head.px-b{fill:#7aa2ff}
.ds .px-emit .iso-top,.ds .px-emit .iso-shade{fill:var(--anatomy-hi)}
.ds .hwf-card[data-on] .px-emit .iso-top,.ds .hwf-card[data-on] .px-emit .iso-shade{fill:#fff}
`,
});
