// Phase « Le bord de la dalle » (d12–d15) of the display page journey, drawn with the anatomy
// skill, framed by ../journey.mjs.
// The object: the bare panel lying on its back, ribbons unfolded. Behind it, the long narrow
// board with its gamma chip; eight ribbons with one driver chip each, bonded to the rim of the
// lower glass; on the left and right rims, the gate circuits, one stage per row. The upper glass
// shows the picture; its front corner is cut away to show rows, columns, transistors and pads.
// The picture is drawn as 32 × 18 tiles (one tile = 80 × 80 pixels); the pads of the open corner
// are far larger still.
import { journey } from "../journey.mjs";
import { tools, CSS } from "./parts/lib.mjs";

const W = 250, H = 151; // lower glass
const V = { x0: 15, y0: 13, x1: 235, y1: 136.75 }; // picture area, 220 × 123.75
const CX = V.x0 + 22 * 6.875, CY = V.y0 + 6.875 * 12; // corner cut away from here
const T = 6.875, ZT = 4.4;
const PX = [V.x0 + (1760 / 2560) * 220, V.y0 + (540 / 1440) * 123.75];
const PCB = { x0: 2, x1: 262, y0: -66, y1: -34, z: 2 };

const J = await journey({
  page: "display",
  phase: "matrix",
  fit: [[0, H, -6], [W, H, -6], [W, 0, 0], [PCB.x1, PCB.y0, 6], [PCB.x0, PCB.y0, 12], [0, 0, 0]],
  azimuth: 63,
  elevation: 40,
  width: 760,
  height: 520,
  pad: 16,
});
const { k, P, at, S, L, D, poly, card } = J;
const { box, slab, X, Y, Z, fill, line, g, can, chip, passive, screw } = tools(J);
const geo = (cls, d) => `<path class="iso-line ${cls}" data-tone="mid" d="${d}"/>`;

// ---------- the narrow board ----------
const RX = (i) => 9 + i * 29.6; // left side of each ribbon
const RW = 25;
function pcb() {
  const { x0, x1, y0, y1, z } = PCB, out = [];
  out.push(slab(box(x0, y0, z - 3, x1, y1, z), "hi", { r: 2, crease: "mid", halo: true }));
  for (const x of [x0 + 5, 167, x1 - 5]) out.push(screw(x, y0 + 5, z, 2.6));
  const tr = [];
  for (let i = 0; i < 4; i++) tr.push(poly([[x0 + 12, -47 + i * 2, z], [x1 - 8, -47 + i * 2, z]]));
  for (let i = 0; i < 8; i++) for (const s of [6, 9]) tr.push(poly([[RX(i) + s, -47 + (i % 4) * 2, z], [RX(i) + s, y1, z]]));
  out.push(L(tr.join(""), { tone: "lo" }));
  // connector of the flat cable, small parts
  out.push(slab(box(174, y0 + 2, z, 206, y0 + 9, z + 5), "hi", { crease: "mid" }));
  for (const [x, y] of [[22, -58], [30, -58], [40, -57], [50, -58], [60, -52], [214, -57], [222, -57], [232, -52], [240, -57], [248, -57], [144, -58], [152, -58], [160, -57]]) out.push(passive(x, y, z, "x", 1.1));
  const gam = [];
  gam.push(chip(84, -61, 100, -51, z, 3.2, { pitch: 2.6, leg: 1.4 }));
  for (let i = 0; i < 7; i++) gam.push(passive(107 + i * 4.6, -56, z, "y", 1.1));
  gam.push(geo("mx-gam", poly([[101, -56, z], [138, -56, z]])));
  return out.join("") + card("gamma-reference", [gam[gam.length - 1], ...gam.slice(0, -1)].join(""));
}

// ---------- the ribbons ----------
const PR = (t) => [-37 + t * 43, PCB.z + 7.5 * Math.sin(Math.PI * t) - t * 1.6];
const prof = Array.from({ length: 13 }, (_, i) => PR(i / 12));
function ribbon(i) {
  const a = RX(i), b = a + RW, out = [];
  const f = poly([...prof.map(([y, z]) => [a, y, z]), ...[...prof].reverse().map(([y, z]) => [b, y, z])], true);
  const w = [];
  const c0 = PR(0.42), c1 = PR(0.58);
  for (let q = 0; q < 8; q++) { const x = a + 4 + q * 2.4; w.push(poly([[x, ...PR(0.02)], [x, ...PR(0.2)], [x, ...c0]])); }
  for (let q = 0; q < 17; q++) { const xc = a + 4 + q * 1.06, x = a + 1.4 + q * 1.39; w.push(poly([[xc, ...c1], [x, ...PR(0.78)], [x, ...PR(1)]])); }
  // sprocket-like alignment holes at the corners
  const holes = [[a + 2, 0.12], [b - 2, 0.12]].map(([x, t]) => k.pathOf(Array.from({ length: 11 }, (_, j) => { const [y, z] = PR(t); return at([x + 0.8 * Math.cos(j / 10 * 6.283), y + 1.4 * Math.sin(j / 10 * 6.283), z + 0.2]); }), true)).join("");
  out.push(`<g data-rib="${i}">${fill("mx-ffc", f)}${geo("mx-w", w.join(""))}${L(f, { tone: "hi" })}${fill("ds-dark", holes)}</g>`);
  const ch = slab(box(a + 2.6, c0[0], c0[1], b - 2.6, c1[0], c0[1] + 2.8), "hi", { crease: "mid", inner: i === 5 ? `<path class="ds-flash" data-src="1" d="${Z(c0[1] + 2.8, a + 2.6, b - 2.6, c0[0], c1[0])}"/>` : "" });
  return card("chip-on-film", out.join("")) + card("source-driver", ch);
}

// ---------- the lower glass, the gate circuits ----------
const rowY = (r) => V.y0 + (r + 0.5) * T;
function lower() {
  const out = [slab(box(0, 0, -5, W, H, 0), "hi", { crease: "mid", halo: true })];
  const fan = [];
  // fan-out of the columns under each ribbon
  for (let i = 0; i < 8; i++) for (let q = 0; q < 14; q++) { const x = RX(i) + 1.4 + q * 1.7, t = V.x0 + (i + (q + 0.5) / 14) * 27.5; fan.push(poly([[x, 6.5, 0], [x, 7.6, 0], [t, 12.4, 0], [t, 13, 0]])); }
  // the frame of sealant and the common line
  out.push(L(Z(0, 12.6, W - 12.6, 11.8, H - 11.8), { tone: "faint" }));
  return out.join("") + card("gate-data-lines", geo("mx-fan", fan.join("")));
}
function gates(side) {
  const out = [], a = side ? W - 11 : 2.6, b = side ? W - 2.6 : 11;
  const bus = [];
  for (const d of [0.2, 1.5]) { const x = side ? b - d : a + d; bus.push(poly([[x, 7, 0], [x, V.y1, 0]])); }
  const d = [], st = [];
  for (let r = 0; r < 18; r++) {
    const y = rowY(r), u = side ? a : a + 2.6, v = side ? b - 2.6 : b;
    st.push(slab(box(u, y - 2.5, 0, v, y + 2.5, 1), "mid", { crease: "none" }));
    d.push(poly([[u + 1, y - 1.2, 1], [u + 2.6, y - 1.2, 1], [u + 2.6, y + 1.2, 1], [v - 1, y + 1.2, 1]]), poly([[side ? a : b, y, 0.6], [side ? V.x1 : V.x0, y, 0]]), poly([[(u + v) / 2 + 0.8, y - 1.6, 1], [(u + v) / 2 + 0.8, y, 1], [v - 1, y, 1]]));
  }
  const p = Z(1, side ? a : a + 2.6, side ? b - 2.6 : b, rowY(6) - 2.5, rowY(6) + 2.5);
  return card("gate-driver", geo("mx-bus", bus.join("")) + st.join("") + L(d.join(""), { tone: "mid" }) + `<path class="ds-flash" data-gate="1" d="${p}"/>`);
}
// the start pulse: from the board, through the edge of the first and last ribbons, to the first stage
function start() {
  const o = [];
  for (const s of [0, 1]) { const x = s ? RX(7) + RW - 0.8 : RX(0) + 0.8, e = s ? W - 6 : 6; o.push(poly([[x, -40, PCB.z], ...prof.map(([y, z]) => [x, y, z + 0.2]), [e, 8, 0], [e, rowY(0) - 2.5, 0]])); }
  return card("variable-refresh", geo("mx-start", o.join("")));
}

// ---------- the open corner ----------
const SW = 4.4, SHH = 8.25; // enlarged sub-pixel
function corner() {
  const out = [], pads = ["", "", ""], alt = [], tft = [], rows = [], cols = [];
  const nx = Math.floor((V.x1 - CX) / SW), ny = Math.floor((V.y1 - CY) / SHH);
  out.push(fill("mx-floor", Z(0.05, CX, V.x1, CY, V.y1)));
  for (let r = 0; r < ny; r++) for (let c = 0; c < nx; c++) {
    const x = CX + 1 + c * SW, y = CY + 0.8 + r * SHH;
    const pad = Z(0.1, x + 1.1, x + SW - 0.3, y + 2, y + SHH - 0.5);
    pads[c % 3] += pad;
    if ((c + r) % 2 === 0) alt.push(pad);
    tft.push(Z(0.15, x + 0.3, x + 2, y + 0.3, y + 1.6));
  }
  for (let r = 0; r <= ny; r++) rows.push(poly([[CX, CY + 0.8 + r * SHH, 0.1], [V.x1, CY + 0.8 + r * SHH, 0.1]]));
  for (let c = 0; c <= nx; c++) cols.push(poly([[CX + 1 + c * SW, CY, 0.1], [CX + 1 + c * SW, V.y1, 0.1]]));
  return out.join("") + pads.map((d) => fill("mx-pad", d)).join("") + card("polarity-inversion", fill("mx-alt", alt.join(""))) + card("gate-data-lines", geo("mx-row", rows.join("")) + geo("mx-col", cols.join("")) + fill("ds-light", tft.join("")));
}

// ---------- the upper glass and the picture ----------
// brightness of a tile, 0 to 5; dx moves the character (the image before)
function level(c, r, dx) {
  const x = c + 0.5 + dx, y = r + 0.5;
  const e = (cx, cy, rx, ry) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 < 1;
  if (e(22.2, 6.9, 1.7, 2.4)) return 5;
  if (e(22, 6.2, 2.8, 3.7)) return 0;
  if (y > 9.2 && Math.abs(x - 22) < 0.9 + (y > 10 ? Math.min(4.2, (y - 9.6) * 2.4) : 0)) return 3;
  const X = c + 0.5;
  if (((X - 7) / 1.6) ** 2 + ((y - 4.6) / 1.6) ** 2 < 1) return 5;
  if (y > 7.4 - 2.4 * Math.max(0, 1 - Math.abs(X - 10) / 5) - 1.6 * Math.max(0, 1 - Math.abs(X - 17) / 4) && y < 10) return 1;
  if (y >= 10) return Math.abs(X - 11) < (y - 9) * 0.62 ? 3 : 1;
  return y < 3 ? 2 : y < 6 ? 3 : 4;
}
function picture(dx, name) {
  const rows = [];
  for (let r = 0; r < 18; r++) {
    const d = {};
    for (let c = 0; c < 32; c++) {
      const x = V.x0 + c * T, y = V.y0 + r * T;
      if (x > CX - 1 && y > CY - 1) continue;
      const l = level(c, r, dx);
      (d[l] ??= []).push(Z(ZT, x + 0.35, x + T - 0.35, y + 0.35, y + T - 0.35));
    }
    rows.push(`<g data-${name}="${r}">${Object.entries(d).map(([l, p]) => `<path class="mx-t${l}" d="${p.join("")}"/>`).join("")}</g>`);
  }
  return rows.join("");
}
function upper() {
  const x0 = 12.6, x1 = W - 12.6, y0 = 11.8, y1 = H - 11.8;
  const top = poly([[x0, y0, ZT], [x1, y0, ZT], [x1, CY, ZT], [CX, CY, ZT], [CX, y1, ZT], [x0, y1, ZT]], true);
  // side faces of the cut, with the thin colour-filter layer at the bottom of the upper glass
  const sides = [Y(CY, CX, x1, 0, ZT), X(x1, y0, CY, 0, ZT)], front = [X(CX, CY, y1, 0, ZT), Y(y1, x0, CX, 0, ZT)];
  const all = [...sides, ...front];
  const thin = poly([[CX, CY, 1.1], [x1, CY, 1.1]]) + poly([[CX, CY, 1.1], [CX, y1, 1.1], [x0, y1, 1.1]]);
  const cf = []; // the strip of colour filters seen in the cut
  for (let i = 0; i < 27; i++) { const a = CX + i * ((x1 - CX) / 27); cf.push(`<path class="${["ds-red", "ds-green", "ds-blue"][i % 3]}" d="${Y(CY, a, a + (x1 - CX) / 27, 0.35, 1.1)}"/>`); }
  const solid = fill("mx-top", top) + fill("mx-sy", Y(CY, CX, x1, 0, ZT) + Y(y1, x0, CX, 0, ZT)) + fill("mx-sx", X(x1, y0, CY, 0, ZT) + X(CX, CY, y1, 0, ZT)) + cf.join("");
  return solid + picture(3, "old") + picture(0, "new") + L(thin, { tone: "lo" }) + L(top, { tone: "hi" }) + L(all.join(""), { tone: "hi" });
}
const rowLines = Array.from({ length: 18 }, (_, r) => {
  const cut = V.y0 + r * T > CY - 1;
  return `<path class="mx-scan" data-scan="${r}" d="${Z(ZT + 0.05, V.x0, cut ? CX : V.x1, V.y0 + r * T, V.y0 + (r + 1) * T)}"/>`;
}).join("");
const scan = () => card("scanning", `<g>${rowLines}</g>` + `<path class="mx-edge" d="${poly([[V.x0 - 2.4, V.y0, ZT], [V.x0 - 2.4, CY + 48, ZT]])}${poly([[V.x0 - 4, CY + 45, ZT], [V.x0 - 2.4, CY + 48.5, ZT], [V.x0 - 0.8, CY + 45, ZT]])}"/>`);
function address() {
  const [x, y] = PX, d = (6.875 - 1) / 2, cy = rowY(6);
  return card("gate-data-lines", geo("mx-ours", poly([[V.x0, cy, ZT], [V.x1, cy, ZT]]) + poly([[x, V.y0, ZT], [x, V.y1, ZT]]))) +
    card("sub-pixel", `<path class="mx-px" d="${Z(ZT + 0.1, x - d, x + d, cy - d, cy + d)}"/>`);
}

const py = rowY(6), rx = PX[0], r5 = RX(5) + 13;
const over = (x, a = 0, b = 1) => [0, 0.25, 0.5, 0.75, 1].map((t) => { const [y, z] = PR(a + (b - a) * t); return [x, y, z + (t > 0.3 && t < 0.7 ? 2.8 : 0.4)]; });
J.write({
  file: "matrix",
  fig: "Fig 3",
  title: "Le bord de la dalle",
  label:
    "La dalle d'un écran posée à plat, rubans dépliés. Au fond, une longue carte étroite porte la puce des tensions gamma. Huit rubans souples la relient au bord du verre, avec une puce longue et mince sur chacun. Sur les bords gauche et droit du verre, une colonne de petits circuits, un par ligne. L'image du jeu est dessinée en gros carreaux ; notre pixel est marqué au croisement de sa ligne et de sa colonne. Le coin avant du verre supérieur est coupé et montre la grille des lignes et des colonnes, avec un transistor et une plaque par sous-pixel.",
  caption:
    "La dalle seule, sans ses films. L'image est dessinée en 32 × 18 carreaux, un pour 80 × 80 pixels ; les sous-pixels du coin ouvert sont agrandis encore bien plus. Dans le moniteur, les rubans sont repliés derrière la dalle. Le nombre de rubans change d'un modèle à l'autre.",
  body: [`<g class="ds">`, pcb(), lower(), gates(0), gates(1), ...Array.from({ length: 8 }, (_, i) => ribbon(i)), start(), corner(), upper(), scan(), address(), `</g>`],
  paths: {
    d12: [[188, PCB.y0 + 6, 7], [188, -44, 3], [r5, -42, 3], ...over(r5, 0, 0.5)],
    d13: [[124, -56, 5], [146, -44, 3], [r5, -40, 3], ...over(r5, 0, 1), [rx, 13, ZT], [rx, py, ZT]],
    d14: [[6, 9, 1], [6, py, 1.4], [V.x0, py, ZT], [rx, py, ZT]],
    d15: [[RX(0) + 0.8, -40, 3], ...prof.map(([y, z]) => [RX(0) + 0.8, y, z + 0.4]), [6, 8, 0.5], [6, V.y1 - 4, 1.4]],
  },
  readouts: {
    d12: "6e puce sur 8 · sortie 481",
    d13: "210 → ≈ 10,3 V",
    d14: "28 V pendant 4,6 µs",
    d15: "balayage 6,6 ms · attente 1,7 ms",
  },
  holds: { d13: 1, d15: 2.4 },
  anchors: {
    "chip-on-film": [RX(2) + 12, ...PR(0.8)],
    "source-driver": [r5, PR(0.5)[0], PR(0.5)[1] + 2.4],
    "gate-data-lines": [V.x1 - 14, V.y1 - 12, 0.2],
    "gamma-reference": [92, -56, 5.2],
    "polarity-inversion": [CX + 24, V.y1 - 10, 0.2],
    "gate-driver": [6.6, rowY(11), 1],
    "sub-pixel": [rx, py, ZT],
    scanning: [70, rowY(9), ZT],
    "variable-refresh": [RX(0) + 0.8, ...PR(0.5)],
  },
  en: {
    title: "The edge of the panel",
    label:
      "A monitor's panel lying flat, its ribbons unfolded. At the back, a long narrow board carries the gamma voltage chip. Eight flexible ribbons link it to the edge of the glass, with a long thin chip on each. On the left and right edges of the glass, a column of small circuits, one per row. The game image is drawn in large tiles; our pixel is marked where its row and its column cross. The front corner of the upper glass is cut away and shows the grid of rows and columns, with one transistor and one plate per sub-pixel.",
    caption:
      "The panel alone, without its films. The image is drawn as 32 × 18 tiles, one for 80 × 80 pixels; the sub-pixels in the open corner are enlarged far more. In the monitor, the ribbons are folded behind the panel. The number of ribbons changes from one model to another.",
    readouts: { d12: "6th chip of 8 · output 481", d13: "210 → ≈ 10.3 V", d14: "28 V for 4.6 µs", d15: "scan 6.6 ms · wait 1.7 ms" },
  },
  extraLive: `
const old = [...svg.querySelectorAll('[data-old]')], fresh = [...svg.querySelectorAll('[data-new]')], bands = [...svg.querySelectorAll('[data-scan]')];
const gate = [...svg.querySelectorAll('[data-gate]')], src = svg.querySelector('[data-src]');
let time = 0;
function paint(upTo, line) {
  fresh.forEach((el, r) => { el.style.opacity = r <= upTo ? '1' : '0'; });
  old.forEach((el, r) => { el.style.opacity = r <= upTo ? '0' : '1'; });
  bands.forEach((el, r) => { el.style.opacity = r === line ? '.85' : r < line ? '.1' : '0'; });
}
function phaseShow() { time = 0; paint(99, -1); }
function phaseFrame({ index, dt, calm }) {
  if (!calm) time += dt;
  const beat = calm ? 1 : 0.55 + 0.45 * Math.sin(time * 5);
  gate.forEach((el) => { el.style.opacity = index === 2 ? beat : 0; });
  src.style.opacity = index === 0 || index === 1 ? 0.6 * beat : 0;
  if (index === 2) paint(99, 6);
  if (index === 3) {
    if (calm) { paint(9, 9); return; }
    // one frame: 6.6 ms of scan, 1.7 ms of wait, drawn 480 times slower
    const t = time % 4, line = Math.floor((t / 3.18) * 18);
    if (line < 18) paint(line, line); else paint(99, -1);
  }
}
`,
  extraCss: `${CSS}
.mx-top{fill:var(--anatomy-shade-2)}.mx-sy{fill:color-mix(in srgb,var(--anatomy-faint),var(--anatomy-lo) 30%)}.mx-sx{fill:var(--anatomy-shade-3)}
.mx-t0{fill:var(--anatomy-shade-0)}.mx-t1{fill:color-mix(in srgb,var(--anatomy-shade-3),var(--anatomy-faint) 25%)}.mx-t2{fill:var(--anatomy-faint)}.mx-t3{fill:color-mix(in srgb,var(--anatomy-faint),var(--anatomy-lo) 45%)}.mx-t4{fill:var(--anatomy-lo)}.mx-t5{fill:color-mix(in srgb,var(--anatomy-mid),var(--anatomy-hi) 40%)}
.mx-ffc{fill:color-mix(in srgb,var(--anatomy-faint),var(--anatomy-lo) 40%)}
.hwf-card[data-on] .mx-ffc{fill:var(--anatomy-lit-top)}
.ds .mx-w{stroke-width:.6px}
.ds .mx-fan{stroke-width:.5px}.ds .mx-bus{stroke-width:1px}
.ds .mx-gam{stroke-width:1.6px;stroke:var(--anatomy-lo)}
.ds .mx-start{stroke-width:1.2px;stroke:var(--anatomy-hi)}
.ds .hwf-card[data-on] .mx-start{stroke:#fff;stroke-width:2.2px}
.mx-floor{fill:var(--anatomy-shade-1)}
.mx-pad{fill:color-mix(in srgb,var(--anatomy-faint),var(--anatomy-lo) 35%)}
.mx-alt{fill:var(--anatomy-lo)}
.hwf-card[data-on] .mx-alt{fill:var(--anatomy-lit)}
.ds .mx-row,.ds .mx-col{stroke-width:.8px}
.mx-scan{fill:var(--anatomy-lit);opacity:0;transition:none!important}
.ds [data-old]{opacity:0}
.mx-edge{fill:none;stroke:var(--anatomy-mid);stroke-width:1px}
.hwf-card[data-on] .mx-edge{stroke:var(--anatomy-lit);stroke-width:1.6px}
.ds .mx-ours{stroke:var(--anatomy-lit);stroke-width:.8px;stroke-dasharray:3 3;opacity:.7}
.ds .hwf-card[data-on] .mx-ours{stroke:#fff;stroke-width:1.5px;stroke-dasharray:none;opacity:1}
.mx-px{fill:var(--anatomy-lit);stroke:var(--anatomy-shade-0);stroke-width:1px}
.hwf-card[data-on] .mx-px{fill:#fff}
`,
});
