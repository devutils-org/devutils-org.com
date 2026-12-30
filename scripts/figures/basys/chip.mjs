// Phase « Dans la puce » (c01–c04): the FPGA's package, opened. In the cavity the die, wired to its
// package: banks of pins on both sides, columns of slices, memories and multipliers, clock
// blocks, the clock spine in the middle. Simplified floorplan: 525 tiles stand for 5,200 slices.
import { journey } from "../journey.mjs";
import { tools, CSS } from "./parts/tools.mjs";

const PKG = { x: -114, y: -114, w: 228, d: 228, r: 4 }, PH = 12;
const DIE = { x: -84, y: -84, w: 168, d: 168, r: 0.8 }, DZ = 5, DT = 9, BZ = DT + 1.2;
const J = await journey({ page: "basys", phase: "chip", fit: [[-114, -114, 0], [114, -114, 0], [-114, 114, -10], [114, 114, -10], [-114, -114, 16]], azimuth: 62, elevation: 52, width: 760, height: 560, pad: 12 });
const { k, P, at, S, L, D: dots, poly, card } = J;
const T = tools(J), { box, slab, wrap, fill, hole, outline, range, top } = T;
const tile = (p, h = BZ - DT, cls = "", tone = "lo") => wrap(cls, S(k.slabOf({ r: 0.2, ...p }, DT, h, P, 1), { tone, crease: "none" }));

// ---------- package: substrate, solder balls, moulding with a cavity ----------
function pkg() {
  const o = [`<path class="iso-halo" d="${k.haloOf(PKG, -8, PH + 8, P)}"/>`], balls = [];
  for (let i = 0; i < 19; i++) balls.push([-103 + i * 11.44, 110, -5], [110, -103 + i * 11.44, -5]);
  balls.sort((a, b) => k.depthOf(a, P) - k.depthOf(b, P));
  o.push(balls.map((b) => { const [x, y] = at(b); return `<circle class="bc-ball" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(3.9 * k.cameraOf(P).k).toFixed(1)}"/>`; }).join(""));
  o.push(wrap("bx-dim", slab(PKG, 0, 4, "hi", { steps: 4, crease: "lo" })));
  o.push(wrap("bx-black", slab({ ...k.insetPlan(PKG, 1) }, 4, PH - 4, "hi", { steps: 4, crease: "lo", bevel: 0.6 })));
  const cav = k.insetPlan(PKG, 14), floor = k.insetPlan(PKG, 18);
  o.push(hole(outline(cav, PH, 3)), L(outline(cav, PH, 3), { tone: "mid" }), wrap("bx-dim", slab(floor, 4, 0.3, "faint", { crease: "none" })));
  o.push(L(T.ringAt(-104, 104, 3, PH), { tone: "mid" }));
  return o.join("");
}
// ---------- bond wires ----------
const NB = 30, along = (i) => -78 + i * (156 / (NB - 1));
const bond = (side, i) => {
  const t = along(i), f = { l: [-94, t * 1.13], r: [94, t * 1.13], t: [t * 1.13, -94], b: [t * 1.13, 94] }[side], a = { l: [-82, t], r: [82, t], t: [t, -82], b: [t, 82] }[side];
  return [a, f, range(9, (s) => { const u = s / 8; return [a[0] + (f[0] - a[0]) * u, a[1] + (f[1] - a[1]) * u, DT + (4.4 - DT) * u + Math.sin(Math.PI * Math.min(1, u * 1.15)) * 6]; })];
};
// the four signals of this circuit: SW0, SW1 and LD0 in bank 14 (left, near), the clock in bank 34 (right, near)
const SIG = { sw0: ["l", 27], sw1: ["l", 25], ld0: ["l", 21], clk: ["r", 23] };
const wires = (keep) => ["l", "t", "r", "b"].flatMap((s) => range(NB, (i) => (keep(s, i) ? poly(bond(s, i)[2]) : ""))).join("");
const isSig = (s, i) => Object.values(SIG).some(([a, b]) => a === s && b === i);

function dieBase() {
  const o = [wrap("bx-pcb", slab(DIE, DZ - 0.5, DT - DZ + 0.5, "hi", { crease: "lo" }))], pads = [];
  for (const s of ["l", "r", "t", "b"]) for (let i = 0; i < NB; i++) pads.push(bond(s, i)[0]);
  o.push(dots(pads.map(([x, y]) => at([x, y, DT])), { size: 0.6, tone: "hi" }));
  return o.join("");
}
// ---------- the fabric: 25 columns × 21 rows of tiles, seven rows per clock region ----------
const ROWS = 21, RH = 7.2, rowY = (r) => -76.6 + r * RH + Math.floor(r / 7) * 1.6;
const COLS = [], span = (a, n) => range(n, (i) => COLS.push(a + i * 4));
span(-67, 4); span(-44.6, 4); span(-22, 4); span(6.4, 5); span(33, 4); span(55, 4);
const BRAM_X = [-50.8, 27], DSP_X = [-28.4, 49.2];
const SL = [10, 16]; // the slice used: column, row
const slX = COLS[SL[0]], slY = rowY(SL[1]);
const field = () => {
  const o = [];
  for (let r = 0; r < ROWS; r++) COLS.forEach((x, c) => { if (c !== SL[0] || r !== SL[1]) o.push([x, r]); });
  const plan = ([x, r]) => box(x, rowY(r), 3.1, RH - 1.1, 0.2);
  return fill("bc-side", o.map((t) => { const p = plan(t); return poly([[p.x, p.y + p.d, DT], [p.x + p.w, p.y + p.d, DT], [p.x + p.w, p.y, DT], [p.x + p.w, p.y, DT + 0.7], [p.x, p.y + p.d, DT + 0.7]], true); }).join("")) + fill("bc-tile", o.map((t) => outline(plan(t), DT + 0.7, 1)).join("")) + L(o.map((t) => { const p = plan(t); return top([[p.x + 0.4, p.y + p.d / 2], [p.x + p.w - 0.4, p.y + p.d / 2]], DT + 0.7); }).join(""), { tone: "faint" });
};
const wiresGrid = () => {
  const g = [];
  for (let r = 0; r <= ROWS; r++) if (r % 7) g.push(top([[-68, rowY(r) - 0.55], [-7, rowY(r) - 0.55]], DT), top([[6, rowY(r) - 0.55], [72, rowY(r) - 0.55]], DT));
  return L(g.join(""), { tone: "faint" });
};
const stack = (x, w, y0, y1, n, id, cls, detail) => range(n, (i) => {
  const h = (y1 - y0) / n, p = box(x, y0 + i * h + 0.35, w, h - 0.7, 0.2);
  return card(id, tile(p, 1.9, cls, "mid") + L(detail(p, DT + 1.9), { tone: "lo" }));
}).join("");
const Y0 = rowY(0), Y1 = rowY(6) + RH - 1.1, Y2 = rowY(7), Y3 = rowY(20) + RH - 1.1;
const cellsOf = (p, z) => range(4, (i) => top([[p.x + 0.5, p.y + ((i + 1) * p.d) / 5], [p.x + p.w - 0.5, p.y + ((i + 1) * p.d) / 5]], z)).join("") + top([[p.x + p.w / 2, p.y + 0.4], [p.x + p.w / 2, p.y + p.d - 0.4]], z);
const crossOf = (p, z) => top([[p.x + 0.6, p.y + 0.6], [p.x + p.w - 0.6, p.y + p.d - 0.6]], z) + top([[p.x + 0.6, p.y + p.d - 0.6], [p.x + p.w - 0.6, p.y + 0.6]], z);
const columns = () => stack(BRAM_X[0], 4.6, Y0, Y3, 30, "block-ram", "bx-metal", cellsOf) + stack(BRAM_X[1], 4.6, Y2, Y3, 20, "block-ram", "bx-metal", cellsOf) + stack(DSP_X[0], 4.8, Y0, Y3, 30, "dsp", "bc-dsp", crossOf) + stack(DSP_X[1], 4.8, Y2, Y3, 15, "dsp", "bc-dsp", crossOf);

// ---------- pin banks: one cell per pin; clock blocks beside them ----------
const regionY = (r) => [rowY(r * 7), rowY(r * 7 + 6) + RH - 1.1];
function banks() {
  const o = [];
  for (const [side, r] of [["l", 0], ["l", 1], ["l", 2], ["r", 0], ["r", 1], ["r", 2]]) {
    const [a, b] = regionY(r), x = side === "l" ? -80.4 : 74.8, gtp = side === "r" && r === 0, n = gtp ? 4 : 10, used = side === "l" && r === 2;
    const id = used ? "io-bank io-buffer" : side === "r" && r === 0 ? "fpga-chip" : side === "l" && r === 1 ? "fpga-chip" : "io-bank";
    for (let i = 0; i < n; i++) { const h = (b - a) / n, p = box(x, a + i * h + 0.4, 5.6, h - 0.8, 0.3); o.push(card(id, tile(p, 1.6, gtp ? "bx-dim" : "bx-metal", "mid") + (gtp ? "" : hole(outline(box(p.x + 0.9, p.y + p.d / 2 - 0.8, 1.6, 1.6, 0.2), DT + 1.6))))); }
  }
  return o.join("");
}
function cmts() {
  const o = [];
  for (const [side, r] of [["l", 0], ["l", 1], ["l", 2], ["r", 1], ["r", 2]]) {
    const [a, b] = regionY(r), x = side === "l" ? -73.8 : 72.2, w = side === "l" ? 5.4 : 2.2, m = (a + b) / 2, p = box(x, a + 0.6, w, m - a - 1.2, 0.4), q = box(x, m + 0.6, w, b - m - 1.2, 0.4);
    for (const z of [p, q]) o.push(card("mmcm", tile(z, 2.4, "bc-cmt", "mid") + L(range(w > 3 ? 3 : 1, (i) => outline(k.insetPlan(z, 0.8 + i * 0.7), DT + 2.4, 1)).join(""), { tone: "lo" })));
  }
  return o.join("");
}
// ---------- the clock: spine, one branch per region, the buffers at the centre ----------
const HR = [0, 1, 2].map((r) => (rowY(r * 7 + 3) + rowY(r * 7 + 3) + RH - 1.1) / 2 + RH / 2);
const CZ = DT + 2.6;
function clock() {
  const o = [], bar = (p, h = 2) => wrap("bc-clk", slab(p, DT, h, "mid", { crease: "none" }));
  HR.forEach((y) => o.push(bar(box(-68, y - 0.45, 65, 0.9, 0), 1.4), bar(box(4, y - 0.45, 67.6, 0.9, 0), 1.4)));
  o.push(bar(box(-1.4, Y0, 2.8, 53 + Y0 - Y0 + 10, 0.2)), bar(box(-1.4, 12, 2.8, Y3 - 12, 0.2)));
  o.push(wrap("bx-bright", slab(box(-4.6, -12, 9.2, 23, 0.8), DT, 2.6, "hi", { crease: "lo" })));
  o.push(fill("bc-tri", range(16, (i) => range(2, (j) => { const x = -3.6 + j * 4, y = -10.8 + i * 1.36; return top([[x, y], [x + 3, y + 0.5], [x, y + 1]], CZ, true); }).join("")).join("")));
  return card("clock-buffer", o.join(""));
}
// configuration block beside the spine
const config = () => tile(box(-6.2, 20, 4, 30, 0.3), 1.6, "bx-dim", "mid") + L(range(7, (i) => top([[-5.6, 23 + i * 4], [-2.8, 23 + i * 4]], DT + 1.6)).join(""), { tone: "lo" });

// ---------- the route of the two inputs, and of the answer ----------
const RZ = DT + 3.4, padL = (n) => [-77.6, along(SIG[n][1]), RZ];
const lane = (r) => rowY(r) - 0.55;
const R1 = [padL("sw0"), [-66.6, along(27), RZ], [-66.6, lane(19), RZ], [-31, lane(19), RZ], [-31, lane(17), RZ], [slX + 0.8, lane(17), RZ], [slX + 0.8, slY + RH - 1, RZ]];
const R2 = [padL("sw1"), [-64.4, along(25), RZ], [-64.4, lane(18), RZ], [-41, lane(18), RZ], [-41, lane(17) + 1.4, RZ], [slX + 2.2, lane(17) + 1.4, RZ], [slX + 2.2, slY + RH - 1, RZ]];
const R3 = [[slX, slY + 2, RZ], [slX - 2, slY + 2, RZ], [slX - 2, lane(15), RZ], [-52, lane(15), RZ], [-52, along(21), RZ], padL("ld0")];
const box3 = (pts) => pts.slice(1, -1);
const routes = () => {
  const o = [`<path class="bc-under" d="${[R1, R2, R3].map((r) => poly(r.map(([x, y]) => [x, y, DT + 0.8]))).join("")}"/>`, `<path class="iso-line bc-route" d="${[R1, R2, R3].map((r) => poly(r)).join("")}"/>`];
  for (const p of [...box3(R1), ...box3(R2), ...box3(R3)]) o.push(wrap("bx-bright", slab(box(p[0] - 1, p[1] - 1, 2, 2, 0.2), RZ - 0.6, 1.2, "hi", { crease: "none" })));
  return card("routing", o.join(""));
};
const theSlice = () => { const p = box(slX - 0.4, slY - 0.5, 4, RH - 0.1, 0.3), z = DT + 5.5; return card("slice", wrap("bx-bright", slab(p, DT, 5.5, "hi", { crease: "lo" })) + L(range(3, (i) => top([[p.x + 0.4, p.y + ((i + 1) * p.d) / 4], [p.x + 2, p.y + ((i + 1) * p.d) / 4]], z)).join("") + top([[p.x + 2.3, p.y + 0.4], [p.x + 2.3, p.y + p.d - 0.4]], z) + range(7, (i) => top([[p.x + 2.3, p.y + ((i + 1) * p.d) / 8], [p.x + 3.6, p.y + ((i + 1) * p.d) / 8]], z)).join(""), { tone: "lo" })); };
const sigWires = card("io-buffer", `<path class="iso-line bc-wire" d="${["sw0", "sw1", "ld0"].map((n) => poly(bond(...SIG[n])[2])).join("")}"/>`) + card("clock-buffer", `<path class="iso-line bc-wire" d="${poly(bond(...SIG.clk)[2])}"/>`);

const wOf = (n) => [...bond(...SIG[n])[2]].reverse(), cy = along(23);
const CK = [[80, cy, DT + 1.6], [73, cy, DT + 2.4], [73, HR[2], DT + 1.4], [1, HR[2], DT + 2], [0, 12, DT + 2], [0, 0, CZ], [0, 12, DT + 2], [0, HR[2], DT + 2], [slX + 1.6, HR[2], DT + 1.4]];
const PATHS = {
  c01: [[-65, rowY(3), DT + 1], [BRAM_X[0] + 2.3, rowY(3), DT + 2], [DSP_X[0] + 2.4, rowY(3), DT + 2], [14, rowY(3), DT + 1], [14, rowY(12), DT + 1], [BRAM_X[1] + 2.3, rowY(12), DT + 2], [DSP_X[1] + 2.4, rowY(12), DT + 2], [66, rowY(12), DT + 1], [66, rowY(18), DT + 1], [8, rowY(18), DT + 1]],
  c02: [...wOf("clk"), ...CK],
  c03: [...wOf("sw0"), padL("sw0"), [...padL("sw0").slice(0, 2), RZ, "hide"], [...wOf("sw1")[0], "hide"], ...wOf("sw1"), padL("sw1")],
  c04: [...R1, [slX + 1.6, slY + 3, DT + 5.5], ...R3, ...bond(...SIG.ld0)[2]],
};
J.write({
  file: "chip", fig: "Fig 3", title: "Dans la puce",
  label: "La puce FPGA, son boîtier ouvert, posée sur ses billes de soudure. Dans la cavité, un carré de silicium relié au boîtier par de fins fils. Il est couvert de centaines de petites tuiles identiques, rangées en colonnes, que coupent des colonnes de blocs mémoire et de multiplicateurs. Sur les deux côtés, les banques de broches ; contre elles, les blocs d’horloge. Une colonne vertébrale traverse le milieu et part en trois branches. Un trajet clair relie trois broches de gauche à une tuile plus haute que les autres, le slice utilisé.",
  caption: "Boîtier de 10 mm de côté, ouvert. Le plan de la puce est simplifié : 525 tuiles pour 5 200 slices, soit environ dix slices par tuile. Les 50 blocs mémoire y sont tous ; les 90 multiplicateurs sont groupés par deux. Le slice utilisé et son trajet sont surélevés pour être vus ; leur place est un exemple.",
  body: [pkg(), card("fpga-chip", dieBase() + wiresGrid() + field()), L(wires((s, i) => (s === "t" || s === "l") && !isSig(s, i)), { tone: "lo" }), columns(), config(), cmts(), banks(), clock(), L(wires((s, i) => (s === "r" || s === "b") && !isSig(s, i)), { tone: "mid" }), sigWires, routes(), theSlice()],
  paths: PATHS,
  readouts: { c01: "un seul slice servira", c02: "W5 → BUFG → toute la puce", c03: "3,3 V dehors · 1,0 V dedans", c04: "V17, V16 → slice → U16" },
  anchors: { slice: [slX + 1.6, slY + 3, DT + 5.5], "block-ram": [BRAM_X[0] + 2.3, rowY(2), DT + 1.9], dsp: [DSP_X[1] + 2.4, rowY(9), DT + 1.9], "fpga-chip": [62, rowY(3), DT + 0.7], "clock-buffer": [0, 0, CZ], mmcm: [-71, rowY(9), DT + 2.4], "io-bank": [77.6, rowY(16), DT + 1.6], "io-buffer": padL("sw1"), routing: [-52, lane(15), RZ] },
  extraLive: ``,
  extraCss: CSS.replace("</style>", `
.hwf-figure .bc-ball{fill:var(--anatomy-top);stroke:var(--anatomy-mid);stroke-width:.8px}
.hwf-figure .bc-tile{fill:color-mix(in srgb,var(--anatomy-top) 82%,var(--anatomy-hi));stroke:var(--anatomy-shade-1);stroke-width:.4px}
.hwf-figure .bc-side{fill:var(--anatomy-shade-1)}
.hwf-figure .bc-dsp .iso-top{fill:var(--anatomy-shade-2)}
.hwf-figure .bc-cmt .iso-top{fill:var(--anatomy-face)}
.hwf-figure .bc-clk .iso-top{fill:var(--anatomy-mid)}
.hwf-figure .bc-tri{fill:var(--anatomy-shade-0)}
.hwf-figure .bc-route{fill:none;stroke:var(--anatomy-hi);stroke-width:1.3px}
.hwf-figure .bc-under{fill:none;stroke:var(--anatomy-shade-0);stroke-width:2.6px;opacity:.7}
.hwf-figure .bc-wire{fill:none;stroke:var(--anatomy-hi);stroke-width:1.2px}
.hwf-figure .hwf-card[data-on] .bc-tile{fill:color-mix(in srgb,var(--anatomy-lit-top) 55%,var(--anatomy-shade-2))}
.hwf-figure .hwf-card[data-on] .bc-clk .iso-top{fill:var(--anatomy-lit)}
.hwf-figure .hwf-card[data-on] .bc-route,.hwf-figure .hwf-card[data-on] .bc-wire{stroke:var(--anatomy-lit);stroke-width:2px}
.hwf-figure .hwf-card[data-card="fpga-chip"][data-on] .bx-pcb .iso-top{fill:color-mix(in srgb,var(--anatomy-lit-top) 26%,var(--anatomy-shade-2))}
</style>`),
  en: {
    title: "Inside the chip",
    readouts: { c01: "only one slice will be used", c02: "W5 → BUFG → the whole chip", c03: "3.3 V outside · 1.0 V inside", c04: "V17, V16 → slice → U16" },
    label: "The FPGA chip, its package opened, standing on its solder balls. In the cavity, a square of silicon joined to the package by fine wires. It is covered with hundreds of small identical tiles, set in columns, cut by columns of memory blocks and multipliers. Along both sides, the banks of pins; against them, the clock blocks. A spine crosses the middle and splits into three branches. A bright route joins three pins on the left to one tile taller than the others, the slice in use.",
    caption: "A 10 mm package, opened. The plan of the chip is simplified: 525 tiles for 5,200 slices, about ten slices per tile. All 50 memory blocks are there; the 90 multipliers are grouped in pairs. The slice in use and its route are raised so as to be seen; their place is an example.",
  },
});
