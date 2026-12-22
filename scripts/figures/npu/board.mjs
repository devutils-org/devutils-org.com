// Phase « La carte et ses quatre puces » (n01–n04) of the AI accelerator page, drawn with the anatomy
// skill, framed by ../journey.mjs. After the published photograph of the TPU v4 board: four packages in
// a row between their power stages, a coolant manifold along the back edge with a pair of hoses per cold
// plate, four PCI Express connectors on top of the front panel and sixteen link cages under it.
// The nearest cold plate is lifted off its package. 1 world unit ≈ 1.4 mm.
import { journey } from "../journey.mjs";
import { kitOf, range, spread, CSS } from "./parts/lib.mjs";

const BX = 262, BY = 372; // the board
const Z = 20, T = 23; // its underside and its top
const PY = [50, 140, 230, 322]; // the four packages
const PX = 128;
const LIFT = 80;
const J = await journey({
  page: "npu", phase: "board",
  fit: [[-14, -10, 0], [BX + 12, -10, 0], [-14, BY + 10, 0], [BX + 12, BY + 10, 0], [-14, -10, 62], [BX + 66, PY[1], 20], [PX, PY[3], LIFT + 56]],
  azimuth: 50, elevation: 38, height: 560, pad: 16,
});
const { P, at, L, poly, card } = J;
const K = kitOf(J);
const { box, cyl, onX, onY, onZ, fill, seg, ring, dots, tube, paint, item } = K;

// ---------- tray ----------
const tray = () => {
  const x0 = -12, y0 = -8, x1 = BX + 6, y1 = BY + 8;
  return `<path class="iso-halo" d="${J.k.haloOf({ x: x0, y: y0, w: x1 - x0, d: y1 - y0, r: 2 }, 0, 6, P)}"/>` +
    box(x0, y0, 0, x1, y1, 3, { m: "metal", tone: "hi", r: 2 }) +
    box(x0, y0, 3, x0 + 2, y1, 30, { m: "metal" }) + box(x0 + 2, y0, 3, x1, y0 + 2, 30, { m: "metal" }) +
    // flutes pressed into the sheet, seen along the front
    L([40, 90, 140, 190].map((x) => seg([x, y0 + 6, 3], [x, y1 - 6, 3])).join(""), { tone: "lo" });
};
// ---------- under the board: sixteen cages, one row ----------
const CY = spread(16, 14, BY - 14);
const cages = () => {
  const out = [];
  for (const [n, y] of CY.entries()) {
    const w = 9.4, x1 = BX + 9;
    const mouth = fill("deep", onX(x1, y - w + 1.6, y + w - 1.6, 6.4, 16.6)) + L(onX(x1, y - w + 1.6, y + w - 1.6, 6.4, 16.6), { tone: "mid" }) + fill("gold", onX(x1, y - w + 4, y + w - 4, 10.4, 11.8)) + L(seg([x1, y - 3, 18], [x1, y + 3, 18]), { tone: "hi" });
    out.push(card("ici-link", box(BX - 52, y - w, 4.4, x1, y + w, 19, { m: "bright", tone: "hi", inner: mouth })));
    // three links leave by a cable
    if (n % 4 === 1 && n < 12) out.push(card("ici-link pod", box(x1, y - 7, 6.6, x1 + 12, y + 7, 16.4, { m: "metal", tone: "hi" }) + tube([[x1 + 12, y, 11.5], [x1 + 34, y, 11], [x1 + 58, y + 3, 6]], 7, "cable")));
  }
  return out.join("");
};
// ---------- the board ----------
const board = () => box(0, 0, Z, BX, BY, T, { m: "pcb", tone: "hi", crease: "mid", r: 3, inner: L(J.k.sideSeam({ x: 0, y: 0, w: BX, d: BY, r: 3 }, Z + 1.5, P, 4), { tone: "lo" }) });
const bundle = (pts, n, gap, dir) => L(range(n).map((i) => { const o = (i - (n - 1) / 2) * gap; return poly(pts.map(([x, y, s = 1]) => (dir === "x" ? [x + o * s, y, T] : [x, y + o * s, T]))); }).join(""), { tone: "mid" });
const traces = () => {
  const out = [];
  // the four links that join the packages in a square
  const near = (a, b) => bundle([[PX + 20, PY[a] + 26], [PX + 20, PY[b] - 26]], 8, 2.4, "x");
  const far = (a, b, x) => { let d = ""; for (const i of range(8)) { const o = i * 2.3; d += poly([[PX + 28, PY[a] + 4 + o, T], [x + o, PY[a] + 4 + o, T], [x + o, PY[b] - 4 - o, T], [PX + 28, PY[b] - 4 - o, T]]); } return L(d, { tone: "mid" }); };
  out.push(card("ici-link", near(0, 1) + near(2, 3) + far(0, 2, 176) + far(1, 3, 198)));
  // from each package to its four cages: fans that dive at the edge
  for (const [i, y] of PY.entries()) {
    const ys = spread(16, y - 20, y + 20);
    out.push(card("ici-link", L(ys.map((v) => seg([219, v, T], [237, v, T])).join(""), { tone: "mid" }) + dots(ys.flatMap((v) => [[218, v, T], [238, v, T]]), 0.9, "mid")));
  }
  // holes and small vias
  const hole = [[6, 6], [6, BY - 6], [BX - 8, 6], [BX - 8, BY - 6], [6, BY / 2]];
  out.push(hole.map(([x, y]) => fill("deep", ring(x, y, 2.6, T)) + L(ring(x, y, 3.8, T) + ring(x, y, 2.6, T), { tone: "mid" })).join(""));
  return out.join("");
};
const items = [];
const put = (b, o, ids, over) => items.push(item([b[0], b[1], b[2] ?? T, b[3], b[4], b[5]], o, ids, over));
// ---------- the package under the lifted plate ----------
function pack(y) {
  const x = PX, z = T + 1, out = [];
  out.push(box(x - 27, y - 24, z, x + 27, y + 24, z + 3, { m: "sub", tone: "hi", r: 1.5 }));
  out.push(box(x - 26, y - 23, z + 3, x + 26, y + 23, z + 5, { m: "metal", tone: "hi", r: 1.5 }));
  const f = z + 5;
  out.push(fill("deep", onZ(f, x - 20, x + 20, y - 18, y + 18)), L(onZ(f, x - 20, x + 20, y - 18, y + 18), { tone: "mid" }));
  const g = z + 5.2;
  for (const s of [-1, 1]) for (const u of [-1, 1]) { const cx = x + s * 14.2, cy = y + u * 8.4; out.push(box(cx - 4.6, cy - 7.4, g - 1, cx + 4.6, cy + 7.4, g + 1.4, { m: "mem", tone: "hi" })); }
  out.push(card("tpu-package", box(x - 8.6, y - 15.6, g - 1, x + 8.6, y + 15.6, g + 1.4, { m: "si2", tone: "hi" })));
  out.push(dots(spread(9, x - 9, x + 9).map((q) => [q, y + 20.5, f]), 0.8, "gold"));
  return card("tpu-package", out.join(""));
}
// ---------- a cold plate, its bracket, spring screws, fittings ----------
function plate(y, z, lifted) {
  const x = PX, out = [];
  const ids = "cold-plate";
  out.push(box(x - 18, y - 16, z, x + 18, y + 16, z + 3, { m: "copper", tone: "hi" }));
  out.push(box(x - 31, y - 29, z + 3, x + 31, y + 29, z + 6, { m: "bright", tone: "hi", r: 3 }));
  out.push(box(x - 24, y - 21, z + 6, x + 24, y + 21, z + 14, { m: "bright", tone: "hi", r: 2, bevel: 1.2 }));
  out.push(L(onZ(z + 14, x - 20, x + 20, y - 17, y + 17), { tone: "lo" }) + L(range(9).map((i) => seg([x - 14 + i * 3.5, y - 8, z + 14], [x - 14 + i * 3.5, y + 8, z + 14])).join(""), { tone: "lo" }));
  for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
    const cx = x + sx * 27.4, cy = y + sy * 25;
    out.push(cyl(cx, cy, 2.6, z + 6, z + 12, { m: "metal", steps: 16, tone: "hi" }));
    if (lifted) out.push(L(seg([cx, cy, z + 3], [cx, cy, T]), { tone: "mid", dashed: true }));
  }
  for (const s of [-1, 1]) out.push(cyl(x - 14, y + s * 12, 4.4, z + 14, z + 20, { m: "metal", tone: "hi", steps: 20 }), cyl(x - 14, y + s * 12, 3.2, z + 20, z + 25, { m: "dark", tone: "hi", steps: 18 }));
  return card(ids, out.join(""));
}
for (const [i, y] of PY.entries()) {
  const last = i === 3;
  items.push({ b: [PX - 32, y - 30, T, PX + 32, y + 30, T + 34], svg: (last ? card("tpu-package", L(onZ(T, PX - 31, PX + 31, y - 29, y + 29), { tone: "mid" }) + [[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b]) => { const c = ring(PX + a * 27.4, y + b * 25, 2.4, T); return fill("deep", c) + L(c, { tone: "hi" }); }).join("")) + pack(y) : card("tpu-package", box(PX - 27, y - 24, T, PX + 27, y + 24, T + 7, { m: "sub", tone: "hi", r: 1.5 })) + plate(y, T + 6, false)) });
  // power stages: inductors in two rows on each side, their switches outside
  const ps = (x, w) => { for (const q of range(6)) { const c = y - 27.5 + q * 11; put([x, c - 4.4, T, x + w, c + 4.4, T + 8], { m: "metal", tone: "hi" }, "power-stages", L(ring(x + w / 2, c, 2.2, T + 8, 14), { tone: "lo" })); } };
  const sw = (x) => { for (const q of range(6)) { const c = y - 27.5 + q * 11; put([x, c - 3.4, T, x + 6, c + 3.4, T + 1.8], { m: "dark", tone: "mid" }, "power-stages", dots([[x + 1.2, c + 2.2, T + 1.8]], 0.6)); } };
  ps(PX - 48, 9); sw(PX - 57); ps(PX + 79 - 40, 9); sw(PX + 51);
  // bulk capacitors behind the switches
  for (const q of range(3)) { const c = y - 20 + q * 20; items.push({ b: [PX - 72, c - 5, T, PX - 62, c + 5, T + 12], svg: card("power-stages", cyl(PX - 67, c, 4.6, T, T + 12, { m: "bright", tone: "hi", steps: 20, inner: L(ring(PX - 67, c, 3.2, T + 12), { tone: "lo" }) })) }); }
  // a side chip under its small finned heatsink
  const hx = 36, hw = 12;
  const fins = [box(hx - hw, y - hw, T, hx + hw, y + hw, T + 4, { m: "metal", tone: "hi" })];
  for (const q of range(8)) { const u = hx - hw + q * 3.2; fins.push(box(u, y - hw, T + 4, u + 1.6, y + hw, T + 14, { m: "metal", tone: "mid", crease: "none" })); }
  items.push({ b: [hx - hw, y - hw, T, hx + hw, y + hw, T + 14], svg: fins.join("") });
  // front panel: the PCI Express connector of this chip
  const x0 = BX - 20, x1 = BX + 8, z1 = T + 15;
  const m = fill("deep", onX(x1, y - 19, y + 19, T + 3.4, z1 - 3)) + L(onX(x1, y - 19, y + 19, T + 3.4, z1 - 3), { tone: "mid" }) + range(4).map((q) => fill("gold", onX(x1, y - 16.4 + q * 8.6, y - 9.6 + q * 8.6, T + 6.6, T + 8.2))).join("");
  put([x0, y - 22, T, x1, y + 22, z1], { m: "bright", tone: "hi", inner: m }, "host-link");
  // passives in the free spaces
  for (const [dx, dy] of [[-104, -22], [-104, -10], [62, 34], [70, 34], [78, 34], [104, 30], [104, 36], [-92, 20]]) if (y + dy + 4 < BY) put([PX + dx, y + dy, T, PX + dx + 4.4, y + dy + 2.6, T + 1.8], { m: "bright", tone: "mid", crease: "none" });
}
// small chips between the connectors: board management, clocks, flash
for (const [x, y, w, d] of [[206, 90, 16, 16], [208, 186, 10, 12], [208, 274, 14, 10], [92, 95, 9, 9], [92, 276, 9, 9]]) put([x - w / 2, y - d / 2, T, x + w / 2, y + d / 2, T + 2.4], { m: "dark", tone: "hi" }, undefined, dots([[x - w / 2 + 1.8, y + d / 2 - 1.8, T + 2.4]], 0.7));
// input power: two bolted bus blocks at the back
for (const y of [92, 278]) { put([22, y - 9, T, 46, y + 9, T + 9], { m: "copper", tone: "hi" }, "power-stages", [28, 40].map((x) => L(ring(x, y, 3.4, T + 9, 16) + ring(x, y, 1.6, T + 9, 12), { tone: "hi" })).join("")); }
// ---------- coolant: manifold along the back edge, its quick coupler, two hoses per plate ----------
const MX = 4, MZ = 46;
const hoses = () => {
  const out = [];
  const man = [box(MX - 5, 14, MZ - 5, MX + 5, BY - 14, MZ + 5, { m: "bright", tone: "hi", r: 3, bevel: 1.4 })];
  for (const y of [22, 190, BY - 22]) man.unshift(box(MX - 3, y - 4, T, MX + 3, y + 4, MZ - 5, { m: "metal" }));
  out.push(card("cold-plate", man.join("")));
  for (const [i, y] of PY.entries()) for (const s of [-1, 1]) {
    const pz = i === 3 ? LIFT + 25 : T + 31, px = PX - 14, py = y + s * 12, my = y + s * 26;
    out.push(card("cold-plate", cyl(MX + 1, my, 3.6, MZ + 5, MZ + 9, { m: "metal", tone: "hi", steps: 16 }) + tube([[MX + 1, my, MZ + 9], [MX + 10, my, MZ + 21], [MX + 46, y + s * 22, i === 3 ? MZ + 50 : MZ + 24], [px - 20, py + s * 3, pz + 15], [px - 3, py, pz + 9], [px, py, pz - 1]], 6.6)));
  }
  return out.join("");
};

// ---------- routes ----------
const y4 = PY[3], y1 = PY[0], core = [PX, y4, T + 7.6];
const PATHS = {
  n01: [[BX + 60, y4, T + 9], [BX + 8, y4, T + 9], [BX - 20, y4, T + 15], [BX - 20, y4, T], [PX + 40, y4, T], [PX + 27, y4, T + 4], core],
  n02: [[34, 278, T + 9], [34, y4 - 14, T], [PX - 67, y4, T + 12], [PX - 54, y4, T + 2], [PX - 43, y4, T + 8], [PX - 27, y4, T + 6], core],
  n03: [[MX, y4 + 40, MZ + 5], [MX + 1, y4 + 26, MZ + 9], [MX + 10, y4 + 26, MZ + 21], [MX + 46, y4 + 22, MZ + 50], [PX - 34, y4 + 15, LIFT + 40], [PX - 14, y4 + 12, LIFT + 24], [PX, y4 + 8, LIFT + 14], [PX, y4 - 8, LIFT + 14], [PX - 14, y4 - 12, LIFT + 24], [PX - 34, y4 - 15, LIFT + 40], [MX + 46, y4 - 22, MZ + 50], [MX + 10, y4 - 26, MZ + 21], [MX + 1, y4 - 26, MZ + 9]],
  n04: [[PX + 20, PY[2] + 20, T], [PX + 20, y4 - 22, T], [PX + 28, y4 + 4, T], [206, y4 - 4, T], [206, PY[1] + 12, T], [PX + 28, PY[1] + 12, T], [PX + 28, PY[1] + 12, T, "hide"], [222, PY[1], T, "hide"], [222, PY[1], T], [234, CY[5], T], [BX + 9, CY[5], 11.5], [BX + 58, CY[5] + 3, 6]],
};
const hostCable = () => { // a flat ribbon from the host, plugged into the nearest connector
  const y = y4, x = BX + 8, out = [];
  out.push(box(x, y - 17, T + 3.6, x + 13, y + 17, T + 12, { m: "dark", tone: "hi" }));
  for (const q of range(6)) { const o = y - 12.5 + q * 5; out.push(tube([[x + 13, o, T + 8], [x + 30, o, T + 8], [x + 46, o + 1, T + 2], [x + 58, o + 2, T - 10]], 3.4, "cable")); }
  return card("host-link", out.join(""));
};

J.write({
  file: "board", fig: "Fig 1", title: "La carte et ses quatre puces",
  label: "Une carte d'accélérateurs de centre de données, posée dans son plateau de tôle. Quatre boîtiers sont alignés au milieu, chacun entre deux rangées de petites bobines d'alimentation. Trois portent leur plaque froide ; la quatrième, à l'avant, est soulevée et laisse voir la puce et ses quatre piles de mémoire dans leur cadre. Des tuyaux souples relient chaque plaque à un collecteur d'eau le long du bord arrière. En façade, quatre connecteurs PCI Express sur la carte, et seize cages pour les liens entre puces en dessous, avec quelques câbles branchés.",
  caption: "D'après la photographie publiée du plateau TPU v4 : quatre puces, quatre connecteurs PCI Express, seize prises pour les liens. Les proportions sont approchées, les petits composants et le tracé des pistes sont simplifiés. Une plaque froide est soulevée pour montrer le boîtier. Les liens entre les quatre puces sont dessinés sur la face visible ; les vrais courent dans l'épaisseur de la carte.",
  body: [`<g class="nf nb">`, tray(), cages(), card("accelerator-board", board()), traces(), paint(items), plate(y4, LIFT, true), hoses(), hostCable(), `</g>`],
  paths: PATHS,
  readouts: { n01: "32 Kio ≈ 2 µs à 16 Go/s", n02: "170 W en moyenne par puce", n03: "4 × 192 W ≈ 770 W", n04: "6 liens × 50 Go/s = 300 Go/s" },
  holds: { n03: 0.4 },
  anchors: {
    "host-link": [BX + 14, y4, T + 12], "accelerator-board": [BX - 30, 184, T], "tpu-package": [PX, y4, T + 7.6],
    "power-stages": [PX + 44, PY[2], T + 8], "cold-plate": [PX, PY[3], LIFT + 14], "ici-link": [BX + 9, CY[7], 16], pod: [BX + 56, CY[5] + 3, 6],
  },
  en: {
    title: "The board and its four chips",
    label: "A datacentre accelerator board in its sheet-metal tray. Four packages stand in line in the middle, each between two rows of small power inductors. Three wear their cold plate; the fourth, at the front, is lifted and reveals the chip and its four memory stacks in their frame. Flexible hoses join each plate to a water manifold along the back edge. On the front panel, four PCI Express connectors on the board and sixteen cages for the chip-to-chip links below it, with a few cables plugged in.",
    caption: "After the published photograph of the TPU v4 tray: four chips, four PCI Express connectors, sixteen sockets for the links. Proportions are approximate; small components and trace layout are simplified. One cold plate is lifted to show the package. The links between the four chips are drawn on the visible face; the real ones run inside the thickness of the board.",
    readouts: { n01: "32 KiB ≈ 2 µs at 16 GB/s", n02: "170 W on average per chip", n03: "4 × 192 W ≈ 770 W", n04: "6 links × 50 GB/s = 300 GB/s" },
  },
  extraCss: CSS.replace("</style>", `.nf .hwf-card[data-card="accelerator-board"][data-on] .iso-top{fill:color-mix(in srgb,var(--t),var(--anatomy-lit-top) 45%)}</style>`),
});
