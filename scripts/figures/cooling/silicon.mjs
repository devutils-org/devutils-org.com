// Phase « Dans le silicium » (r01–r05) of the cooling page journey, framed by ../journey.mjs.
// The object: the processor's chip on its package, seen from above. The back of the silicon is cut away in
// front, down to the layer of circuits: eight large cores, small cores, cache, graphics. The section shows the
// heat of the busiest core spreading as it climbs. In front, two transistors as models, one switching, one idle.
// 1 world unit = 0.1 mm on the plan (die: 23.8 × 10.8 mm); thicknesses are exaggerated.
import { journey } from "../journey.mjs";
import { scene } from "../keyboard/lib/common.mjs";

const DIE = { x: 0, y: 0, w: 238, d: 108, r: 1 };
const T = 30, YC = 54; // silicon thickness (≈ 6 times too thick), cut plane
const SUB = { x: -36, y: -20, w: 306, d: 200, r: 5 };
const Z0 = 8; // circuits: top of the bumps and wires

const J = await journey({
  page: "cooling", phase: "silicon",
  fit: [[SUB.x, SUB.y + SUB.d, -16], [SUB.x + SUB.w, SUB.y + SUB.d, -16], [SUB.x + SUB.w, SUB.y, 0], [SUB.x, SUB.y, 0], [0, 0, Z0 + T + 4], [238, 0, Z0 + T + 12]],
  azimuth: 64, elevation: 40, width: 760, height: 520, pad: 14,
});
const { k, P, at, L, D, poly, card, write, range, wrap, box, slab, cyl, top, outline, area, onX, onY, extY, CSS } = scene(J);
const zone = (cls, d) => `<path class="si-${cls}" d="${d}"/>`;

// ---------- package ----------
function package_() {
  const out = [`<path class="iso-halo" d="${k.haloOf(SUB, -20, 3, P)}"/>`];
  out.push(slab(SUB, -16, 16, "hi", { steps: 5, bevel: 0.6, inner: L([-4, -8, -12].map((z) => k.sideSeam(SUB, z, P, 5)).join(""), { tone: "lo" }) }));
  // copper traces fanning out, and small capacitors round the chip
  const tr = range(13, (i) => top([[8 + i * 18.5, 112], [8 + i * 18.5, 120], [-20 + i * 23.2, 139]], 0)).concat(range(6, (i) => top([[242, 78 + i * 5], [248, 78 + i * 5], [256, 82 + i * 9]], 0)), range(6, (i) => top([[-4, 78 + i * 5], [-10, 78 + i * 5], [-22, 82 + i * 9]], 0)));
  out.push(L(tr.join(""), { tone: "lo" }));
  out.push(D(range(13, (i) => at([-20 + i * 23.2, 139, 0])).concat(range(6, (i) => at([256, 82 + i * 9, 0])), range(6, (i) => at([-22, 82 + i * 9, 0]))), { size: 1.1, tone: "mid" }));
  const cap = (x, y) => wrap("kb-metal", slab(box(x, y, 3, 6, 0.3), 0, 4, "hi", { crease: "none" })) + slab(box(x + 3, y, 5, 6, 0.2), 0, 4, "hi", { crease: "none" }) + wrap("kb-metal", slab(box(x + 8, y, 3, 6, 0.3), 0, 4, "hi", { crease: "none" }));
  for (const [x, y] of [[-31, 0], [-31, 20], [-31, 40], [-31, 60], [254, 0], [254, 20], [254, 40], [254, 60]]) out.push(cap(x, y));
  // golden triangle: corner mark
  out.push(area("gold", top([[SUB.x + 5, SUB.y + SUB.d - 5], [SUB.x + 15, SUB.y + SUB.d - 5], [SUB.x + 5, SUB.y + SUB.d - 15]], 0, true)));
  return out.join("");
}

// ---------- circuits, uncovered in front ----------
const bumps = () => wrap("kb-light", range(26, (i) => cyl(5 + i * 9.1, 105, 2.5, 0, 3.6, "hi", { steps: 14, crease: "none" })).join("") + range(11, (i) => cyl(235, 5 + i * 9.8, 2.5, 0, 3.6, "hi", { steps: 14, crease: "none" })).join(""));
const wires = () => card("silicon-die", slab(DIE, 3.6, Z0 - 3.6, "hi", { steps: 2, inner: L([5, 6.4].map((z) => k.sideSeam(DIE, z, P, 2)).join(""), { tone: "mid" }) }));
// front half of the plan: four large cores, the ring and cache, small cores; the hot core is the second one
const CW = 33, CX = (i) => 33 + i * (CW + 1.4), CY = 70, HOT = 1, HX = CX(HOT) + 16, HY = CY + 15;
function rows(x0, x1, y0, y1, n) { return range(n - 1, (i) => top([[x0, y0 + ((i + 1) * (y1 - y0)) / n], [x1, y0 + ((i + 1) * (y1 - y0)) / n]], Z0)).join(""); }
function core(i) {
  const x = CX(i), out = [zone(i === HOT ? "warm" : "cool", outline(box(x, CY, CW, 36, 0.6), Z0)), L(outline(box(x, CY, CW, 36, 0.6), Z0), { tone: "hi" })];
  // level-2 cache at the back of the core, schedulers, registers and calculation units in front
  const b = [[1.4, 1.4, 13, 13], [16, 1.4, 15.6, 6], [16, 8.6, 15.6, 5.8], [1.4, 16, 9, 9], [1.4, 26.4, 9, 8], [11.8, 16, 19.8, 5.6], [11.8, 23, 9.4, 11.4], [22.4, 23, 9.2, 11.4]];
  out.push(L(b.map(([u, v, w, d]) => outline(box(x + u, CY + v, w, d, 0.3), Z0)).join(""), { tone: "mid" }));
  out.push(L(rows(x + 2.4, x + 13.4, CY + 1.4, CY + 14.4, 6), { tone: "lo" }), L(range(4, (j) => top([[x + 13.6 + j * 2.1, CY + 24], [x + 13.6 + j * 2.1, CY + 33.4]], Z0) + top([[x + 24.2 + j * 2.1, CY + 24], [x + 24.2 + j * 2.1, CY + 33.4]], Z0)).join(""), { tone: "lo" }));
  return out.join("");
}
function plan_() {
  const out = [`<path class="iso-top" d="${outline(box(0, YC, 238, 54), Z0)}"/>`];
  const blocks = [];
  // graphics at the left end, cache and ring in the middle band, small cores, memory and links at the right
  blocks.push(L(outline(box(2, YC + 1, 28, 51, 0.6), Z0), { tone: "mid" }), L(range(3, (i) => range(4, (j) => outline(box(4 + i * 8.6, YC + 4 + j * 12, 6.8, 10, 0.3), Z0)).join("")).join(""), { tone: "lo" }));
  for (let i = 0; i < 4; i++) blocks.push(zone("cache", outline(box(CX(i), YC + 1, CW, 13, 0.5), Z0)), L(outline(box(CX(i), YC + 1, CW, 13, 0.5), Z0), { tone: "mid" }), L(range(8, (j) => top([[CX(i) + 2 + j * 4.1, YC + 2.4], [CX(i) + 2 + j * 4.1, YC + 12.8]], Z0)).join(""), { tone: "lo" }));
  for (let q = 0; q < 2; q++) blocks.push(range(4, (i) => { const x = 172 + (i % 2) * 11.4, y = YC + 2 + q * 26 + (i > 1 ? 12 : 0); return zone("cool", outline(box(x, y, 10.4, 11, 0.4), Z0)) + L(outline(box(x, y, 10.4, 11, 0.4), Z0), { tone: "mid" }) + L(outline(box(x + 1.6, y + 1.6, 4, 4, 0.2), Z0), { tone: "lo" }); }).join(""));
  blocks.push(L(outline(box(197, YC + 1, 39, 51, 0.6), Z0), { tone: "mid" }), L(range(12, (i) => top([[226, YC + 4 + i * 4], [234.6, YC + 4 + i * 4]], Z0)).join("") + outline(box(200, YC + 4, 22, 20, 0.4), Z0) + outline(box(200, YC + 28, 22, 20, 0.4), Z0), { tone: "lo" }));
  out.push(card("silicon-die", blocks.join("")));
  for (const i of [0, 2, 3]) out.push(card("power-density", core(i)));
  out.push(card("hot-spot power-density", core(HOT) + heatPlan()));
  return out.join("");
}
// contours of the hot spot on the circuits: rounded, denser near the centre
const blob = (r, z, sx = 1, y0 = HY, x0 = HX) => k.pathOf(range(48, (i) => { const a = (i / 48) * Math.PI * 2, w = 1 + 0.05 * Math.cos(3 * a + 1) + 0.04 * Math.sin(2 * a); return at([x0 + r * sx * w * Math.cos(a), y0 + r * 0.9 * w * Math.sin(a), z]); }), true);
const heatPlan = () => [15, 10.4, 6].map((r, i) => `<path class="si-heat" data-heat="${i}" d="${blob(r, Z0, 1.02)}"/>`).join("");
// sensors: a small raised cell with its two pads and a trace to the edge
function sensor(x, y, ids) {
  const s = wrap("kb-light", slab(box(x - 2.6, y - 2.2, 5.2, 4.4, 0.4), Z0, 1.6, "hi")) + area("hole", k.ring(x - 1, y, 0.8, Z0 + 1.6, P, 12) + k.ring(x + 1.1, y, 0.8, Z0 + 1.6, P, 12));
  return card(ids, s);
}

// ---------- the silicon above, cut along y = YC ----------
function block() {
  const z1 = Z0 + T, out = [];
  out.push(slab({ x: 0, y: 0, w: 238, d: YC, r: 0.1 }, Z0, T, "hi"));
  const face = onY(YC, 0, 238, Z0, z1);
  out.push(area("cut", face));
  // heat climbing from the hot core: nested domes, wider and wider
  const dome = (r, h) => poly([[HX - r, YC, Z0], ...range(25, (i) => { const a = Math.PI - (i / 24) * Math.PI; return [HX + r * Math.cos(a), YC, Z0 + h * Math.sin(a) ** 0.8]; }), [HX + r, YC, Z0]], true);
  out.push(`<clipPath id="si-sec"><path d="${face}"/></clipPath>`);
  const heat = [[66, 47], [47, 33], [30, 21.5], [16, 12]].map(([r, h], i) => `<path class="si-dome" data-heat="${i}" d="${dome(r, h)}"/>`).join("");
  const line = L(poly([[0, YC, Z0 + 2.2], [238, YC, Z0 + 2.2]]), { tone: "mid" }) + L(face, { tone: "hi" });
  // a square millimetre of the back, standing up as a small tile among its neighbours
  const grid = L(range(23, (i) => top([[(i + 1) * 10 - 1, 0], [(i + 1) * 10 - 1, YC]], z1)).join("") + range(5, (i) => top([[0, (i + 1) * 10 - 6], [238, (i + 1) * 10 - 6]], z1)).join(""), { tone: "lo" });
  return card("silicon-die", out.join("") + grid) + card("hot-spot silicon-die", `<g clip-path="url(#si-sec)">${heat}</g>`) + card("silicon-die", line)
    + card("power-density", wrap("kb-light", slab(box(139, 24, 10, 10, 0.2), z1, 7, "hi")) + L(outline(box(141.4, 26.4, 5.2, 5.2, 0.4), z1 + 7), { tone: "mid" }));
}

// ---------- two transistors, as models on small stands ----------
const Q = 1.45; // size of the models
function fet(cx, cy, on) {
  const out = [], id = on ? "switching-heat" : "leakage";
  const b = (x, y, w, d, z, h, tone = "hi", o = {}) => slab(box(cx + x * Q, cy + y * Q, w * Q, d * Q, 0.3), z * Q, h * Q, tone, o);
  out.push(slab({ x: cx - 26 * Q, y: cy - 14 * Q, w: 52 * Q, d: 28 * Q, r: 3 }, 0, 3 * Q, "hi", { bevel: 0.5, steps: 4 }));
  out.push(b(-22, -10.6, 44, 21.2, 3, 3));
  const fy = [-7.4, -1.3, 4.8];
  for (const v of fy) out.push(wrap("kb-metal", b(-20, v, 14, 2.6, 6, 9)));
  // contact bars across the fins, the gate straddling them in the middle
  out.push(b(-17.5, -9.4, 6, 18.8, 15, 3.4));
  out.push(wrap("kb-light", b(-5, -10.4, 10, 20.8, 6, 13.5)));
  for (const v of fy) out.push(wrap("kb-metal", b(5, v, 15, 2.6, 6, 9)));
  out.push(b(11.5, -9.4, 6, 18.8, 15, 3.4));
  // the charge that flows, or the few that seep through
  const xs = on ? [[-19, 8], [-16, 10], [-13, 8.4], [-10, 10.4], [-7, 8.6], [7, 10], [10, 8.4], [13, 10.4], [16, 8.6], [18.6, 10.6]] : [[-9, 9], [12, 9]];
  const dots = xs.map(([u, w]) => at([cx + u * Q, cy + 7.4 * Q, w * Q]));
  return card(id, out.join("") + `<g class="si-charge">${dots.map(([a, c]) => `<circle cx="${a.toFixed(1)}" cy="${c.toFixed(1)}" r="1.7"/>`).join("")}</g>`);
}

const FA = [52, 153], FB = [156, 153];
const SX = CX(HOT) + 37.6, SY = CY + 29;
const BODY = [
  package_(), bumps(), wires(), plan_(), block(),
  sensor(CX(0) + 5, CY + 20, "thermal-sensor"), sensor(CX(3) + 27, CY + 20, "thermal-sensor"), sensor(SX, SY, "thermal-sensor"),
  sensor(185, YC + 27, "thermal-sensor"),
  fet(...FA, true), fet(...FB, false),
];
const z1 = Z0 + T;
write({
  file: "silicon", fig: "Fig 1", title: "Dans le silicium",
  label: "La puce d'un processeur de bureau posée sur son boîtier, vue de dessus. À l'arrière, le silicium est intact, avec un quadrillage au millimètre ; à l'avant, il est retiré jusqu'aux circuits, où l'on voit quatre grands cœurs, leurs caches et des cœurs plus petits. Un cœur est entouré de contours de chaleur, qui s'élargissent en dômes dans la coupe du silicium. De petits capteurs sont posés près des cœurs. Devant, deux transistors en maquette.",
  caption: "Une puce de 23,8 × 10,8 mm, agrandie. Le silicium est dessiné environ six fois trop épais pour que l'on voie la chaleur s'y étaler, et son avant est retiré pour montrer les circuits, qui sont en réalité dessous. La disposition des blocs est simplifiée. Les deux transistors de devant sont grossis plus de cent mille fois.",
  body: [`<g class="kb si">`, ...BODY, `</g>`],
  paths: {
    r01: [[FA[0] - 29, FA[1] + 10.7, 14], [FA[0] + 29, FA[1] + 10.7, 14], [FA[0] + 29, FA[1], 40]],
    r02: [[HX, HY, Z0], [CX(2) + 16, CY + 15, Z0], [CX(3) + 16, CY + 15, Z0], [144, 29, z1 + 7]],
    r03: [[CX(0) + 8, CY + 6, Z0], [HX, HY, Z0]],
    r04: [[HX, YC, Z0], [HX + 6, YC, Z0 + 12], [HX + 18, YC, z1], [HX + 26, YC - 22, z1], [HX + 26, YC - 22, z1 + 16]],
    r05: [[HX, HY, Z0], [SX, SY, Z0 + 1.6], [SX, SY, Z0 + 18]],
  },
  readouts: { r01: "≈ 1 fJ par bascule", r02: "125 W ÷ 257 mm² ≈ 0,5 W/mm²", r03: "72 °C · moyenne 60 °C", r04: "60 → 58 °C en moyenne", r05: "72 °C · 28 °C de marge" },
  holds: { r01: 1.4, r04: 1.4, r05: 1.4 },
  anchors: {
    "switching-heat": [FA[0], FA[1], 28], leakage: [FB[0], FB[1], 28], "power-density": [144, 29, z1 + 7], "silicon-die": [212, 16, z1],
    "hot-spot": [HX, HY, Z0], "thermal-sensor": [SX, SY, Z0 + 1.6],
  },
  extraLive: `
const heat = [...svg.querySelectorAll('[data-heat]')], charge = svg.querySelectorAll('.si-charge');
let clock = 0;
function phaseFrame({ dt, calm }) {
  if (calm) return;
  clock += dt;
  heat.forEach((el) => { el.style.fillOpacity = (0.72 + 0.28 * Math.sin(clock * 2.2 - (4 - el.dataset.heat) * 0.7)).toFixed(2); });
  charge[0].style.opacity = (0.6 + 0.4 * Math.sin(clock * 7)).toFixed(2);
}
`,
  extraCss: `<style>${CSS}
.hwf-figure .si-cool{fill:color-mix(in srgb,var(--anatomy-top) 88%,var(--anatomy-hi))}
.hwf-figure .si-warm{fill:color-mix(in srgb,var(--anatomy-top) 70%,var(--anatomy-hi))}
.hwf-figure .si-cache{fill:var(--anatomy-shade-3)}
.hwf-figure .si-heat,.hwf-figure .si-dome{fill:color-mix(in srgb,var(--anatomy-red) 34%,var(--anatomy-top));stroke:color-mix(in srgb,var(--anatomy-red) 60%,var(--anatomy-hi));stroke-width:.6px}
.hwf-figure .si-heat[data-heat="1"],.hwf-figure .si-dome[data-heat="1"]{fill:color-mix(in srgb,var(--anatomy-red) 46%,var(--anatomy-top))}
.hwf-figure .si-dome[data-heat="2"]{fill:color-mix(in srgb,var(--anatomy-red) 62%,var(--anatomy-top))}
.hwf-figure .si-heat[data-heat="2"],.hwf-figure .si-dome[data-heat="3"]{fill:color-mix(in srgb,var(--anatomy-red) 84%,var(--anatomy-hi))}
.hwf-figure .si-dome[data-heat="0"]{fill:color-mix(in srgb,var(--anatomy-red) 20%,var(--anatomy-top))}
.hwf-figure .si-charge circle{fill:var(--anatomy-hi)}
.hwf-figure .hwf-card[data-on] .si-warm,.hwf-figure .hwf-card[data-on] .si-cool{fill:var(--anatomy-lit-top)}
.hwf-figure .hwf-card[data-on] .si-cache{fill:var(--anatomy-lit-shade)}
.hwf-figure .hwf-card[data-on] .kb-cut{fill:var(--anatomy-lit-shade)}
</style>`,
  en: {
    title: "In the silicon",
    label: "The chip of a desktop processor on its package, seen from above. At the back the silicon is whole, with a millimetre grid; in front it has been removed down to the circuits, showing four large cores, their caches and some smaller cores. One core is ringed by heat contours, which widen into domes in the section of the silicon. Small sensors sit near the cores. In front, models of two transistors.",
    caption: "A 23.8 × 10.8 mm chip, enlarged. The silicon is drawn about six times too thick so that the heat can be seen spreading, and its front is removed to show the circuits, which are really underneath. The layout of the blocks is simplified. The two transistors in front are enlarged more than a hundred thousand times.",
    readouts: { r01: "≈ 1 fJ per switch", r02: "125 W ÷ 257 mm² ≈ 0.5 W/mm²", r03: "72 °C · average 60 °C", r04: "60 → 58 °C on average", r05: "72 °C · 28 °C to spare" },
  },
});
