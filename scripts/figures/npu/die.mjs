// Phase « Le plan de la puce » (n09–n13) of the AI accelerator page, drawn with the anatomy skill, framed by
// ../journey.mjs. The compute chip seen from above, its circuits bared, between the two rows of memory stacks
// it is wired to. The arrangement follows the published floorplan of TPU v4i, whose blocks are said to derive
// from TPU v4: a TensorCore is a long band (two matrix units, the vector unit and its memory, two matrix
// units), and the common memory fills the middle. Two bands for the two cores of TPU v4.
// 1 world unit ≈ 0.1 mm on the chip; the stacks are cut by the edge of the interposer.
import { journey } from "../journey.mjs";
import { kitOf, range, spread, CSS } from "./parts/lib.mjs";

const D = 244; // the chip, square
const Z = 14, T = 22; // underside and top of the chip
const SX = 62; // width of the interposer kept on each side
const J = await journey({
  page: "npu", phase: "die",
  fit: [[-SX, -14, 0], [D + SX, -14, 0], [-SX, D + 14, 0], [D + SX, D + 14, 0], [-SX, -14, 34]],
  azimuth: 32, elevation: 50, height: 560, pad: 8,
});
const { k, P, at, L, poly, card } = J;
const K = kitOf(J);
const { mat, box, onX, onY, onZ, fill, seg, ring, dots, paint, item } = K;
const items = [];
const put = (x0, y0, x1, y1, h, o, ids, over) => items.push(item([x0, y0, T, x1, y1, T + h], o, ids, over));
const E = 0.6;
const hx = (x0, y0, x1, y1, z, n) => range(n - 1).map((i) => { const y = y0 + ((i + 1) * (y1 - y0)) / n; return seg([x0 + E, y, z], [x1 - E, y, z]); }).join("");
const hy = (x0, y0, x1, y1, z, n) => range(n - 1).map((i) => { const x = x0 + ((i + 1) * (x1 - x0)) / n; return seg([x, y0 + E, z], [x, y1 - E, z]); }).join("");

// ---------- interposer, stacks, and the wires between them and the chip ----------
const base = () => {
  const out = [`<path class="iso-halo" d="${k.haloOf({ x: -SX, y: -14, w: D + 2 * SX, d: D + 28, r: 0 }, 0, 8, P)}"/>`];
  out.push(box(-SX, -14, 0, D + SX, D + 14, 8, { m: "si2", tone: "hi", crease: "mid", inner: L(k.sideSeam({ x: -SX, y: -14, w: D + 2 * SX, d: D + 28, r: 0 }, 5.4, P, 1), { tone: "lo" }) }));
  let w = "";
  for (const [a, b] of STK) for (const y of spread(34, a + 5, b - 5)) w += seg([-16, y, 8], [-1, y, 8]) + seg([D + 1, y, 8], [D + 16, y, 8]);
  out.push(card("hbm-controller", L(w, { tone: "mid" })));
  // links and power leave by the front and the back
  return out.join("");
};
const STK = [[8, 112], [132, 236]];
const stacks = (side) => STK.map(([a, b]) => {
  const x0 = side ? D + 16 : -SX, x1 = side ? D + SX : -16, out = [];
  out.push(box(x0, a, 8, x1, b, 12, { m: "si2", tone: "hi" }));
  for (const i of range(8)) out.push(box(x0, a, 12 + i * 2.6, x1, b, 14.6 + i * 2.6, { m: "mem", tone: i === 7 ? "hi" : "mid", crease: i === 7 ? "mid" : "none" }));
  const z = 12 + 8 * 2.6;
  out.push(L(onZ(z, x0 + (side ? 3 : 0), x1 - (side ? 0 : 3), a + 3, b - 3), { tone: "lo" }), dots([[side ? x0 + 7 : x1 - 7, b - 7, z]], 1, "mid"));
  return card("hbm-stack", out.join(""));
}).join("");
const chip = () => {
  const out = [mat("dark", box(-1.5, -1.5, 8, D + 1.5, D + 1.5, Z, { tone: "lo", crease: "none" }))];
  const seal = (i) => onZ(T, i, D - i, i, D - i);
  out.push(card("compute-die", box(0, 0, Z, D, D, T, { m: "si", tone: "hi", crease: "hi" }) + L(seal(1.2) + seal(2.2), { tone: "mid" })));
  return out.join("");
};
// ---------- edges: memory controllers left and right, links in front, host behind ----------
for (const s of [0, 1]) for (const [a, b] of STK) for (const c of range(4)) {
  const y0 = a + c * 26 + 0.6, y1 = y0 + 24.6;
  const px = s ? D - 12 : 4, qx = s ? D - 21 : 13; // the pads on the edge, the logic inside
  put(px, y0, px + 8, y1, 1.2, { m: "gold", tone: "mid" }, "hbm-controller", dots(range(3).flatMap((u) => range(8).map((v) => [px + 1.6 + u * 2.4, y0 + 1.8 + v * 3, T + 1.2])), 0.55, "dot"));
  put(qx, y0, qx + 8, y1, 2.2, { m: "si2", tone: "hi" }, "hbm-controller", L(hx(qx, y0, qx + 8, y1, T + 2.2, 7), { tone: "lo" }));
}
const G0 = 24, G1 = D - 24; // the inside, between the controllers
// front edge: six links and their router
const FY = D - 18;
for (const i of range(6)) {
  const x0 = G0 + i * 25 + 0.5, x1 = x0 + 24;
  put(x0, FY + 5, x1, D - 4, 1.2, { m: "gold", tone: "mid" }, "ici-link", L(hy(x0, FY + 5, x1, D - 4, T + 1.2, 5), { tone: "mid" }) + dots(range(4).map((q) => [x0 + 3 + q * 6, D - 7, T + 1.2]), 0.8));
  put(x0, FY - 3, x1, FY + 4, 2, { m: "si2", tone: "hi" }, "ici-link", L(hy(x0, FY - 3, x1, FY + 4, T + 2, 6), { tone: "lo" }));
}
// the rest of the front edge: small controllers and clock
put(G0 + 151, FY - 3, G1, D - 4, 1.8, { m: "si2", tone: "hi" }, undefined, [0, 1].map((q) => L(ring(G0 + 162 + q * 20, FY + 5, 6, T + 1.8) + ring(G0 + 162 + q * 20, FY + 5, 3.4, T + 1.8), { tone: "mid" })).join(""));
// back edge: the host interface
for (const i of range(8)) { const x0 = 60 + i * 15.6; put(x0, 4, x0 + 14.6, 11, 1.2, { m: "gold", tone: "mid" }, "host-link", L(hy(x0, 4, x0 + 14.6, 11, T + 1.2, 4), { tone: "lo" })); }
put(60, 12, 184.2, 17, 2, { m: "si2", tone: "hi" }, "host-link", L(hy(60, 12, 184.2, 17, T + 2, 20), { tone: "lo" }));
put(G0, 4, 58, 17, 1.6, { m: "si2", tone: "mid" }, undefined, L(hx(G0, 4, 58, 17, T + 1.6, 3), { tone: "lo" }));
put(186, 4, G1, 17, 1.6, { m: "si2", tone: "mid" }, undefined, L(hy(186, 4, G1, 17, T + 1.6, 6), { tone: "lo" }));

// ---------- the internal network: a ring of wide buses, crossings at the corners ----------
const NX = [G0 + 0.5, G1 - 9.5], NW = 9; // the two upright trunks
const NY = [[19, 25], [84.6, 90.6], [148, 154], [219 - 0.6, 223.4 - 1]]; // the cross trunks
const trunk = (x0, y0, x1, y1, dir) => put(x0, y0, x1, y1, 0.8, { m: "si", tone: "mid" }, "on-chip-network", L(dir === "y" ? hy(x0, y0, x1, y1, T + 0.8, 8) : hx(x0, y0, x1, y1, T + 0.8, 6), { tone: "mid" }));
for (const x of NX) { const cuts = [19, ...NY.flat().slice(2, 6), 222.4]; for (let i = 0; i < 5; i += 2) trunk(x, cuts[i], x + NW, cuts[i + 1], "y"); }
for (const [a, b] of NY) if (a > 60 && a < 200) {
  trunk(NX[0] + NW, a, NX[1], b, "x");
  for (const x of NX) put(x, a, x + NW, b, 2.2, { m: "bright", tone: "hi" }, "on-chip-network", L(hx(x, a, x + NW, b, T + 2.2, 4) + hy(x, a, x + NW, b, T + 2.2, 5), { tone: "lo" }));
}
const C0 = NX[0] + NW + 1.5, C1 = NX[1] - 1.5; // the columns inside the trunks: ≈ 35 to 209

// ---------- a TensorCore band ----------
const MW = 33, YB = [44, 160]; // side of a matrix unit; back edge of each band
const MX = [C0, C0 + MW + 2, C1 - 2 * MW - 2, C1 - MW];
const VX = [MX[1] + MW + 7.5, MX[2] - 7.5]; // vector unit and memory
function mxu(x, y, id) {
  const z = T + 2.6, x1 = x + MW, y1 = y + MW;
  // the grid of cells: 16 × 16 groups of 64
  put(x, y, x1, y1, 2.6, { m: "bright", tone: "hi", crease: "mid" }, "matrix-unit", L(hx(x, y, x1, y1, z, 16) + hy(x, y, x1, y1, z, 16), { tone: "lo" }) + fill("flash", onZ(z, x, x1, y, y1), ` data-mxu="${id}"`));
  // rows of registers that feed it, and the queue at its foot
  put(x, y - 3.6, x1, y - 0.6, 1.6, { m: "gold", tone: "mid", crease: "none" }, "matrix-unit", L(hy(x, y - 3.6, x1, y - 0.6, T + 1.6, 16), { tone: "lo" }));
  put(x, y1 + 0.6, x1, y1 + 4.4, 1.6, { m: "mem", tone: "mid", crease: "none" }, "matrix-unit", L(hy(x, y1 + 0.6, x1, y1 + 4.4, T + 1.6, 16), { tone: "lo" }));
}
const vm = [];
for (const [b, y] of YB.entries()) {
  MX.forEach((x, i) => mxu(x, y, `${b}${i}`));
  const y0 = y - 3.6, y1 = y + MW + 4.4, w = VX[1] - VX[0];
  // vector memory in two halves, the lanes of the vector unit between them
  const half = (y1 - y0 - 12) / 2;
  for (const [a, c] of [[y0, y0 + half], [y1 - half, y1]]) {
    put(VX[0], a, VX[1], c, 2, { m: "mem", tone: "hi" }, "vector-memory", L(hy(VX[0], a, VX[1], c, T + 2, 12) + hx(VX[0], a, VX[1], c, T + 2, 3), { tone: "lo" }));
    vm.push([(VX[0] + VX[1]) / 2, (a + c) / 2]);
  }
  put(VX[0], y0 + half + 0.8, VX[1], y1 - half - 0.8, 3, { m: "copper", tone: "hi" }, "vector-unit", L(hy(VX[0], y0 + half + 0.8, VX[1], y1 - half - 0.8, T + 3, 32), { tone: "lo" }) + L(seg([VX[0], (y0 + y1) / 2, T + 3], [VX[1], (y0 + y1) / 2, T + 3]), { tone: "mid" }));
  // the units that transpose and shuffle, on each side
  for (const x of [VX[0] - 6.4, VX[1] + 1]) put(x, y0, x + 5.4, y1, 1.8, { m: "si2", tone: "hi" }, "tensorcore", L(range(9).map((i) => seg([x + 0.6, y0 + 2 + i * 4.4, T + 1.8], [x + 4.8, y0 + 5 + i * 4.4, T + 1.8])).join(""), { tone: "mid" }));
  // sequencer with its instruction memory, two SparseCores, copying engines: the strip outside the band
  const sy = b ? [y1 + 1.4, 218.4] : [20, y0 - 1.4], mid = (sy[0] + sy[1]) / 2;
  const qz = T + 2.4;
  put(VX[0], sy[0], VX[0] + w * 0.55, sy[1], 2.4, { m: "si2", tone: "hi" }, "sequencer", L(ring(VX[0] + w * 0.16, mid, 4, qz) + ring(VX[0] + w * 0.16, mid, 1.6, qz), { tone: "hi" }) + L(range(5).map((i) => seg([VX[0] + w * 0.3, sy[0] + 3 + i * 3.4, qz], [VX[0] + w * 0.52, sy[0] + 3 + i * 3.4, qz])).join(""), { tone: "mid" }));
  put(VX[0] + w * 0.55 + 0.8, sy[0], VX[1], sy[1], 1.8, { m: "mem", tone: "hi" }, "sequencer", L(hx(VX[0] + w * 0.55 + 0.8, sy[0], VX[1], sy[1], T + 1.8, 9), { tone: "lo" }));
  for (const s of [0, 1]) {
    const x0 = s ? MX[2] : MX[0], x1 = s ? MX[3] + MW - 12 : MX[1] + MW - 12;
    // sixteen tiles each
    put(x0, sy[0], x1, sy[1], 1.4, { m: "si2", tone: "hi" }, "sparse-core", range(8).flatMap((i) => range(2).map((j) => { const cw = (x1 - x0) / 8, ch = (sy[1] - sy[0]) / 2, a = x0 + i * cw + 0.9, c = sy[0] + j * ch + 0.9; return fill("mid", onZ(T + 1.4, a, a + cw - 1.8, c, c + ch - 1.8)) + L(onZ(T + 1.4, a, a + cw - 1.8, c, c + ch - 1.8) + seg([a, c + (ch - 1.8) / 2, T + 1.4], [a + cw - 1.8, c + (ch - 1.8) / 2, T + 1.4]), { tone: "lo" }); })).join(""));
    put(x1 + 1, sy[0], x1 + 12, sy[1], 2.6, { m: "bright", tone: "hi" }, "tensor-dma", L(ring(x1 + 6.5, mid, 3.6, T + 2.6) + seg([x1 + 3, mid, T + 2.6], [x1 + 10, mid, T + 2.6]) + seg([x1 + 7.6, mid - 2, T + 2.6], [x1 + 10, mid, T + 2.6], [x1 + 7.6, mid + 2, T + 2.6]), { tone: "hi" }));
  }
}
// ---------- the common memory in the middle: rows of identical blocks ----------
const CY = [92, 146.6], CN = 12, CM = 4;
for (const i of range(CN)) for (const j of range(CM)) {
  const cw = (C1 - C0) / CN, ch = (CY[1] - CY[0]) / CM, a = C0 + i * cw + 0.4, c = CY[0] + j * ch + 0.4, x1 = a + cw - 0.8, y1 = c + ch - 0.8;
  put(a, c, x1, y1, 2, { m: "mem", tone: "mid" }, "common-memory", L(hx(a, c, x1, y1, T + 2, 5), { tone: "lo" }) + L(seg([(a + x1) / 2, c + E, T + 2], [(a + x1) / 2, y1 - E, T + 2]), { tone: "mid" }) + (i === 2 && j === 1 ? fill("tile", onZ(T + 2, a + 1, a + 4, c + 1, c + 3.6)) : ""));
}
const tileAt = [C0 + 2 * ((C1 - C0) / CN) + 3, CY[0] + (CY[1] - CY[0]) / 4 + 2.6, T + 2];

// ---------- routes: all in the back core, B = front one ----------
const y0 = YB[1], N1 = NX[0] + 4.5, tz = T + 0.8;
const vmc = [VX[0] + 14, vm[2][1], T + 2];
const dma = [MX[1] + MW - 12 + 6.5, 211, T + 2.6], seqc = [VX[0] + 6, 210, T + 2.4];
const PATHS = {
  n09: [[-40, 160, 32.8], [-16, 160, 12], [-14, 160, 8], [0, 160, 8], [4, 160, T + 1.2], [17, 160, T + 2.2], [N1, 160, tz], [N1, 151, T + 2.2], [tileAt[0], 151, tz], tileAt],
  n10: [tileAt, [tileAt[0], 151, tz], [VX[0] + 14, 151, tz], [VX[0] + 14, y0 - 4, T + 2], vmc],
  n11: [seqc, [VX[0] + 6, y0 + MW + 3, T + 2], [VX[0] + 6, y0 + 17, T + 3], [MX[1] + MW, y0 + 17, T + 2.6], [MX[1] + 16, y0 + 17, T + 2.6], [MX[0] + 16, y0 + 17, T + 2.6]],
  n12: [[MX[0] + 16, YB[0] + 16, T + 2.6], [MX[3] + 16, YB[0] + 16, T + 2.6], [MX[3] + 16, YB[1] + 16, T + 2.6], [MX[0] + 16, YB[1] + 16, T + 2.6]],
  n13: [[MX[1] + 16, y0 + MW + 2.5, T + 1.6], [VX[0] - 3, y0 + MW + 2, T + 1.8], [VX[0] + 4, y0 + 17, T + 3], [VX[1] - 4, y0 + 17, T + 3], [VX[1] - 12, y0 + 17, T + 3], [VX[1] - 12, vm[3][1], T + 2]],
};
J.write({
  file: "die", fig: "Fig 3", title: "Le plan de la puce",
  label: "La puce de calcul vue presque de dessus, circuits apparents, entre deux rangées de piles de mémoire. Deux longues bandes identiques forment les deux cœurs : dans chacune, deux carrés quadrillés de multiplieurs, puis la mémoire vectorielle et l'unité vectorielle au centre, puis deux autres carrés. Entre les bandes, une grande nappe de blocs de mémoire commune. Sur les bords gauche et droit, les contrôleurs des piles ; devant, les six liens vers les autres puces ; derrière, l'interface avec le serveur. De larges bus de fils relient le tout.",
  caption: "Un plan plausible pour une puce de la classe du TPU v4, d'après celui, publié, de sa sœur TPU v4i : le vrai plan du TPU v4 n'est pas public. Le nombre des grands blocs est exact : 2 cœurs, 8 unités matricielles, 4 SparseCores, 6 liens. Leur taille est approchée. Chaque petit carreau d'une unité matricielle représente 8 × 8 = 64 cases.",
  body: [`<g class="nf nd">`, base(), stacks(0), chip(), paint(items), stacks(1), `</g>`],
  paths: PATHS,
  readouts: { n09: "32 Kio dans 128 Mio", n10: "HBM 250–450 pJ · SRAM ≈ 14 pJ", n11: "pousser W · pousser X · retirer Y", n12: "8 × 16 384 = 131 072 cases", n13: "128 nombres de front" },
  anchors: {
    "hbm-controller": [8, 160, T + 1.2], "on-chip-network": [N1, 70, tz], "common-memory": [(C0 + C1) / 2 + 30, 122, T + 2],
    "tensor-dma": dma, "vector-memory": [VX[1] - 10, vm[2][1], T + 2], sequencer: seqc, tensorcore: [MX[2] - 4, y0 + 26, T + 1.8],
    "matrix-unit": [MX[3] + 16, y0 + 16, T + 2.6], "compute-die": [D - 2, D - 3, T], "vector-unit": [VX[0] + 10, y0 + 17, T + 3], "sparse-core": [MX[2] + 20, 211, T + 1.4],
  },
  en: {
    title: "The floorplan of the chip",
    label: "The compute chip seen almost from above, circuits bared, between two rows of memory stacks. Two long identical bands form the two cores: in each, two gridded squares of multipliers, then the vector memory and the vector unit in the centre, then two more squares. Between the bands, a large field of common memory blocks. On the left and right edges, the controllers of the stacks; in front, the six links to the other chips; behind, the interface with the server. Wide buses of wires join everything.",
    caption: "A plausible floorplan for a chip of the TPU v4 class, after the published one of its sister TPU v4i: the real floorplan of TPU v4 is not public. The number of large blocks is exact: 2 cores, 8 matrix units, 4 SparseCores, 6 links. Their size is approximate. Each small square of a matrix unit stands for 8 × 8 = 64 cells.",
    readouts: { n09: "32 KiB in 128 MiB", n10: "HBM 250–450 pJ · SRAM ≈ 14 pJ", n11: "push W · push X · pop Y", n12: "8 × 16,384 = 131,072 cells", n13: "128 numbers side by side" },
  },
  extraLive: `
const mx = [...svg.querySelectorAll('[data-mxu]')];
let time = 0;
function phaseShow(index) {
  time = 0; mx.forEach((m) => { m.style.opacity = '0'; });
  // a core is its whole band: every one of its blocks lights with it
  const band = index === 2 || index === 3;
  if (band) svg.querySelectorAll('[data-card="vector-memory"],[data-card="vector-unit"],[data-card="tensorcore"]').forEach((e) => e.toggleAttribute('data-on', index === 2 || e.dataset.card === 'tensorcore'));
}
function phaseFrame({ index, dt, calm }) {
  if (index !== 3) return;
  if (!calm) time += dt;
  mx.forEach((m, i) => { m.style.opacity = calm ? '.12' : (0.22 * (0.5 + 0.5 * Math.sin(time * 3 - i * 0.8))).toFixed(2); });
}
`,
  extraCss: CSS.replace("</style>", `
.nd .f-tile{fill:var(--anatomy-lit)}
.nf.nd .hwf-card[data-card="compute-die"][data-on] .iso-top{fill:color-mix(in srgb,var(--t),var(--anatomy-lit-top) 45%)}
</style>`),
});
