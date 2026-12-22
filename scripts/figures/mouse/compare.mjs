// Phase « La comparaison » (m16–m20) of the mouse page journey, framed by ../journey.mjs.
// The object: the calculation built as a model. On the left, the reference image and, held above it on
// four rods, the new one, a third of a pixel further. In the middle, one column for each of the 25 shifts
// tried, as tall as the two images match, and the curve through the three that matter. In front, a rule:
// twenty images of 10 µm above the counts they make. On the right, three ways to be misled.
// Column heights are the scores used in the page's text: 12, 57 and 48 on the middle row.
import { journey } from "../journey.mjs";
import { scene } from "./lib/common.mjs";

const J = await journey({
  page: "mouse", phase: "compare",
  fit: [[-134, 88, -6], [-134, -90, 0], [154, 88, -6], [154, -90, 0], [-118, -78, 40], [24, -34, 70]],
  azimuth: 62, elevation: 36, width: 760, height: 470, pad: 12,
});
const { k, P, L, poly, card, write, range, wrap, box, slab, cyl, top, outline, area, tube, picture, edge, drum, CSS } = scene(J);

const G = 4;
const bench = () => { const p = box(-134, -90, 288, 178, 6); return `<path class="iso-halo" d="${k.haloOf(p, -6, G, P)}"/>${slab(p, -6, 6 + G, "hi", { bevel: 0.8 })}${L(outline(k.insetPlan(p, 3), G), { tone: "lo" })}`; };

// ---------- the two images ----------
const N = 36, S = 2, A = [-120, -74], UP = 38;
const plate = (z, dx, id, soft = "") => card(id, slab(box(A[0] - 4, A[1] - 4, N * S + 8, N * S + 8, 2), z, 3, "hi", { steps: 4, bevel: 0.4 }) + `<g${soft}>${picture(A, N, S, z + 3.05, { dx })}</g>` + edge(outline(box(A[0], A[1], N * S, N * S), z + 3.08)) + `<path class="co-win" d="${outline(box(A[0] + 2 * S, A[1] + 2 * S, 32 * S, 32 * S), z + 3.1)}"/>`);
const rods = (list) => list.map(([i, j]) => card("frame-memory", wrap("kb-light", cyl(A[0] - 1 + i * (N * S + 2), A[1] - 1 + j * (N * S + 2), 1.3, G + 3, UP - 3, "mid", { steps: 14 })))).join("");
const images = () => [plate(G, 0, "reference-image"), rods([[0, 0], [1, 0], [0, 1], [1, 1]]), `<g data-new>${plate(G + UP, 1 / 3, "frame-memory")}</g>`];

// ---------- the 25 scores ----------
const C = [22, -34], PITCH = 17, W = 13, Z0 = G + 3, K = 1; // centre of the relief, spacing, width
const gap = (x, y) => { const q = 27 * ((x - 1 / 3) ** 2 + y * y); return q < 50 ? q : 58 - 8 * Math.exp(-(q - 50) / 8); };
const score = (x, y) => 60 - gap(x, y);
function relief() {
  const o = [card("image-comparison", slab(box(C[0] - 2.5 * PITCH - 3, C[1] - 2.5 * PITCH - 3, 5 * PITCH + 6, 5 * PITCH + 6, 3), G, 3, "hi", { steps: 4, bevel: 0.4 }))];
  let n = 0;
  const cols = [];
  for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) cols.push([i, j, n++]);
  for (const [i, j, m] of cols) {
    const near = j === 0 && Math.abs(i) <= 1;
    o.push(`<g data-col="${m}">${card(near ? "image-comparison sub-pixel" : "image-comparison", wrap(near ? "kb-light" : "kb-metal", slab(box(C[0] + i * PITCH - W / 2, C[1] + j * PITCH - W / 2, W, W, 1), Z0, score(i, j) * K, near ? "hi" : "mid", { steps: 3, bevel: near ? 0.6 : 0 })))}</g>`);
    if (j === 0 && i === 2) o.push(curve());
  }
  return o.join("");
}
// the parabola through the three middle scores, and a pin at its top
function curve() {
  const f = (x) => 60 - 27 * (x - 1 / 3) ** 2, at = (x, z) => [C[0] + x * PITCH, C[1], Z0 + z * K];
  const list = range(41, (i) => -1.1 + i * (2.87 / 40)), px = C[0] + PITCH / 3;
  return card("sub-pixel", `<path class="co-curve" d="${poly(list.map((x) => at(x, f(x))))}"/>` + wrap("kb-light", cyl(px, C[1], 0.8, Z0 + 57, 13, "hi", { steps: 10 }) + slab(box(px - 2, C[1] - 2, 4, 4, 1), Z0 + 70, 3, "hi")) + [-1, 0, 1].map((i) => wrap("kb-light", cyl(C[0] + i * PITCH, C[1], 1.5, Z0 + score(i, 0), 1.2, "hi", { steps: 12 }))).join(""));
}

// ---------- the rule: 20 images, 200 µm, 2 ms ----------
const R0 = [-120, 38], U = 1.27, HB = 3; // world units per micrometre
function rule() {
  const o = [slab(box(R0[0] - 6, R0[1] - 5, 266, 46, 3), G, HB, "hi", { steps: 4, bevel: 0.4 })], z = G + HB, r = (x, y, w, d, h, tone = "hi") => slab(box(R0[0] + x, R0[1] + y, w, d, 0.6), z, h, tone, { crease: "mid" });
  const out = [card("motion-counts", o.join("") + wrap("kb-board", range(20, (i) => r(i * 10 * U + 0.5, 0, 10 * U - 1, 9, 7, "mid")).join("")))];
  out.push(card("motion-counts", range(7, (i) => wrap(i % 2 ? "" : "kb-metal", r(i * 25.4 * U + 0.5, 13, 25.4 * U - 1, 11, 5))).join("") + L(top([[R0[0] + 7 * 25.4 * U + 0.5, R0[1] + 24], [R0[0] + 7 * 25.4 * U + 0.5, R0[1] + 13], [R0[0] + 254, R0[1] + 13], [R0[0] + 254, R0[1] + 24]], z + 0.05, true), { tone: "mid" })));
  out.push(card("sensor-resolution", range(31, (i) => wrap(i % 2 ? "" : "kb-light", r(i * 6.35 * U + 0.3, 28, 6.35 * U - 0.6, 8, 2))).join("")));
  return out.join("");
}

// ---------- three ways to be misled ----------
const X = 88;
function limits() {
  const o = [slab(box(X, -84, 58, 34, 2), G, 3, "hi", { steps: 3 })], z = G + 3, q = 1.3;
  // too fast: two pictures that hardly share anything
  o.push(picture([X + 4, -78], 16, q, z + 0.05, { x0: 4, y0: 6 }), edge(outline(box(X + 4, -78, 16 * q, 16 * q), z + 0.08), "mid"));
  o.push(slab(box(X + 21, -73, 16 * q + 2, 16 * q + 2, 0.4), z + 5, 1, "hi", { crease: "none" }), picture([X + 22, -72], 16, q, z + 6.05, { x0: 17.8, y0: 10.6 }), edge(outline(box(X + 22, -72, 16 * q, 16 * q), z + 6.08)));
  return card("tracking-limits", o.join(""));
}
function plain() {
  const o = [slab(box(X, -44, 58, 32, 2), G, 3, "hi", { steps: 3 })], z = G + 3, q = 1.3;
  // too smooth: a grey picture, and 25 scores that all look alike
  const tile = card("desk-texture", slab(box(X + 2, -41, 16 * q + 4, 16 * q + 4, 0.6), z - 0.9, 0.9, "hi", { crease: "none" }) + picture([X + 4, -39], 16, q, z + 0.05, { gain: 0.1, lift: 0.46 }) + edge(outline(box(X + 4, -39, 16 * q, 16 * q), z + 0.08), "hi"));
  const bars = range(25, (n) => { const i = n % 5, j = Math.floor(n / 5); return slab(box(X + 31 + i * 4.6, -40 + j * 4.6, 3.6, 3.6, 0.2), z, 7 + ((n * 7) % 4) * 0.7, "mid", { crease: "none" }); }).join("");
  return card("tracking-limits", o.join("")) + tile + card("tracking-limits", bars);
}
function filter() {
  const z = G + 3, x = X + 5, o = [slab(box(X, -6, 58, 30, 2), G, 3, "hi", { steps: 3 })];
  const shake = range(49, (i) => [x + i, 2 + 2.6 * Math.sin(i * 1.9) * Math.cos(i * 0.63) + 1.2 * Math.sin(i * 0.31)]);
  const calm = range(49, (i) => [x + i, 10 + 1.2 * Math.sin(i * 0.31)]);
  o.push(`<path class="co-trace" d="${top(shake, z + 0.05)}"/>`, `<path class="co-trace" d="${top(calm, z + 0.05)}"/>`, `<path class="co-trace" d="${top([[x, 18], [x + 48, 18]], z + 0.05)}"/>`);
  return card("motion-filter", o.join(""));
}

const col = (i, j = 0) => [C[0] + i * PITCH, C[1] + j * PITCH, Z0 + score(i, j)];
write({
  file: "compare", fig: "Fig 4", title: "La comparaison",
  label: "Le calcul de la puce, construit comme une maquette. À gauche, deux plaques portent la même image du bureau, l'une au-dessus de l'autre, à peine décalées. Au milieu, vingt-cinq colonnes, une par décalage essayé : la plus haute est au centre, sa voisine de droite est presque aussi haute, celle de gauche bien plus basse ; une courbe passe par leurs trois sommets et une épingle marque son point le plus haut. Devant, une règle : une rangée de vingt images, une rangée de points à 1 000 par pouce, une rangée de points à 4 000. À droite, deux images qui ne se recouvrent presque plus, une surface unie avec ses colonnes toutes égales, et trois tracés, du plus tremblé au plus droit.",
  caption: "Plus une colonne est haute, plus les deux images se ressemblent à ce décalage : 12, 57 et 48 sur la rangée du milieu. L'épingle est à un tiers de pixel vers la droite. La règle couvre 200 µm, soit vingt images : 7 points et une fraction à 1 000 points par pouce, 31 à 4 000.",
  body: [`<g class="kb co">`, bench(), ...images(), relief(), limits(), plain(), filter(), rule(), `</g>`],
  paths: {
    m16: [[A[0] + 20, A[1] + 72, G + 3.2], [A[0] + 50, A[1] + 72, G + 3.2], [A[0] + 50, A[1] + 72, G + 3.2, "hide"], [A[0] + 20 - 0.7, A[1] + 40, G + UP + 3.2, "hide"], [A[0] + 20 - 0.7, A[1] + 40, G + UP + 3.2], [A[0] + 50, A[1] + 40, G + UP + 3.2]],
    m17: range(25, (n) => { const j = Math.floor(n / 5) - 2, i = (n % 5) - 2; return col(i, j); }).concat([col(0)]),
    m18: range(24, (n) => { const x = -1.1 + n * (1.4333 / 23); return [C[0] + x * PITCH, C[1], Z0 + 60 - 27 * (x - 1 / 3) ** 2]; }).concat([[C[0] + PITCH / 3, C[1], Z0 + 73]]),
    m19: range(9, (n) => [R0[0] + n * 32.26 * 0.97, R0[1] + 18, G + HB + 5]),
    m20: [[X + 14, -68, G + 4], [X + 32, -62, G + 9], [X + 32, -62, G + 9, "hide"], [X + 14, -29, G + 3, "hide"], [X + 14, -29, G + 3], [X + 42, -29, G + 12], [X + 42, -29, G + 12, "hide"], [X + 5, 10, G + 3, "hide"], [X + 5, 10, G + 3], [X + 53, 10, G + 3]],
  },
  readouts: { m16: "99 % de surface commune", m17: "25 essais × 1 024 pixels", m18: "+ 1/3 de pixel = 10 µm", m19: "1 point = 25,4 µm", m20: "notes égales : pas de réponse" },
  holds: { m17: 1.6, m18: 1.4, m19: 1.4 },
  anchors: {
    "reference-image": [A[0] + 72, A[1] + 74, G + 3], "frame-memory": [A[0] + 14, A[1] + 26, G + UP + 3], "image-comparison": [C[0] - PITCH, C[1] + 2 * PITCH, Z0 + 3], "sub-pixel": [C[0] + PITCH / 3, C[1], Z0 + 73],
    "motion-counts": [R0[0] + 48, R0[1] + 18, G + HB + 5], "sensor-resolution": [R0[0] + 200, R0[1] + 32, G + HB + 2], "tracking-limits": [X + 36, -62, G + 10], "motion-filter": [X + 40, 10, G + 3], "desk-texture": [X + 12, -30, G + 3],
  },
  extraLive: `
const sheet = svg.querySelector('[data-new]'), cols = [...svg.querySelectorAll('[data-col]')].sort((a, b) => a.dataset.col - b.dataset.col);
const ex = axisVector(P, [1, 0, 0]), ey = axisVector(P, [0, 1, 0]);
const slide = (x, y) => sheet.setAttribute('transform', x || y ? 'translate(' + (ex[0] * x + ey[0] * y).toFixed(2) + ' ' + (ex[1] * x + ey[1] * y).toFixed(2) + ')' : '');
const seen = (n) => cols.forEach((el, i) => { if (i <= n) el.removeAttribute('opacity'); else el.setAttribute('opacity', 0.22); });
function phaseShow() { slide(0, 0); seen(25); }
function phaseFrame({ index, d, total, calm }) {
  if (index !== 1) return;
  const n = calm ? 25 : Math.floor(Math.max(0, d / (total || 1)) * 25);
  if (n >= 25) { slide(0, 0); seen(25); return; }
  slide(-(n % 5 - 2) * 2, -(Math.floor(n / 5) - 2) * 2); seen(n);
}
`,
  extraCss: `<style>${CSS}
.hwf-figure .co-win{fill:none;stroke:var(--anatomy-hi);stroke-width:.8px;stroke-dasharray:3 2}
.hwf-figure .co-curve,.hwf-figure .co-trace{fill:none;stroke:var(--anatomy-hi);stroke-width:1.8px;stroke-linejoin:round;stroke-linecap:round}
.hwf-figure .co-trace{stroke-width:1.2px}
.hwf-figure .hwf-card[data-on] .co-curve,.hwf-figure .hwf-card[data-on] .co-trace,.hwf-figure .hwf-card[data-on] .co-win{stroke:var(--anatomy-lit)}
</style>`,
  en: {
    title: "The comparison",
    label: "The chip's calculation, built as a model. On the left, two plates carry the same image of the desk, one above the other, barely shifted. In the middle, twenty-five columns, one for each shift tried: the tallest is in the centre, its right-hand neighbour is almost as tall, the left-hand one much lower; a curve runs through their three tops and a pin marks its highest point. In front, a rule: a row of twenty images, a row of counts at 1,000 per inch, a row of counts at 4,000. On the right, two images that hardly overlap any more, a plain surface with its columns all alike, and three traces, from the shakiest to the straightest.",
    caption: "The taller a column, the better the two images match at that shift: 12, 57 and 48 on the middle row. The pin stands a third of a pixel to the right. The rule covers 200 µm, or twenty images: 7 counts and a fraction at 1,000 counts per inch, 31 at 4,000.",
    readouts: { m16: "99% of the surface shared", m17: "25 trials × 1,024 pixels", m18: "+ 1/3 of a pixel = 10 µm", m19: "1 count = 25.4 µm", m20: "equal scores: no answer" },
  },
});
