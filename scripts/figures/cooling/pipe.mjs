// Phase « Dans un caloduc » (r11–r15) of the cooling page journey, framed by ../journey.mjs.
// The object: one U-shaped heat pipe, held in its copper base, with a few fins on each leg. Its left half is
// cut open: wall, porous lining full of water, empty core where the vapour runs. The right half is whole.
// Between the legs, a magnifying glass shows the lining; in front, a small dish holds the pipe's water.
// Not to scale along its length: the pipe is drawn about three times too thick. The cut is the plane y = 0.
import { journey } from "../journey.mjs";
import { scene } from "../keyboard/lib/common.mjs";

const ZC = 15, RO = 10.5, RW = 8.6, RI = 5.4; // centre of the tube in the base; outer, inner wall, inner lining radius
const LX = 60, RB = 17, TOP = 112, MID = 9; // legs at ±LX, bend radius, top of the tube, where the cut stops
const PL = { x: -86, y: -30, w: 172, d: 68, r: 4 };
const FZ = Array.from({ length: 9 }, (_, i) => 54 + i * 6.2), FT = 1.1;
const LENS = { x: 0, z: 74, r: 27 };

const J = await journey({
  page: "cooling", phase: "pipe",
  fit: [[PL.x, PL.y + PL.d, -12], [PL.x + PL.w, PL.y + PL.d, -12], [PL.x + PL.w, PL.y, -7], [PL.x, PL.y, -7], [-LX, 0, TOP + 2], [LX, 0, TOP + 4]],
  azimuth: 70, elevation: 22, width: 760, height: 560, pad: 14,
});
const { k, P, at, L, D, poly, card, write, range, wrap, box, slab, cyl, top, outline, area, onX, onY, CSS } = scene(J);
const xz = (pts, closed = true, y = 0) => poly(pts.map(([x, z]) => [x, y, z]), closed);
const px = k.cameraOf(P).k;

// ---------- the centre line of the left half, from the cut in the middle to the tip ----------
const LINE = [];
for (let x = MID; x > -(LX - RB); x -= 2) LINE.push([x, ZC, 0, 1]); // point, then the outward normal (nx, nz)
for (let i = 0; i <= 16; i++) { const a = (i / 16) * (Math.PI / 2); LINE.push([-(LX - RB) - RB * Math.sin(a), ZC + RB - RB * Math.cos(a), Math.sin(a), Math.cos(a)]); }
for (let z = ZC + RB + 2; z <= TOP - 12; z += 2) LINE.push([-LX, z, 1, 0]);
const off = (r) => LINE.map(([x, z, nx, nz]) => [x + nx * r, z + nz * r]);
const tip = (r, h) => range(13, (i) => { const a = (i / 12) * Math.PI; return [-LX + r * Math.cos(a), TOP - 12 + h * Math.sin(a)]; });
// region inside radius r, closed by a rounded tip
const region = (r, h) => xz([...off(r), ...tip(r, h), ...off(-r).reverse()]);
const len = LINE.length, inBase = (i) => LINE[i][0] > -36 && LINE[i][1] < 16, inFins = (i) => LINE[i][1] > 52;

// ---------- plinth, lid, base ----------
function ground() {
  return [`<path class="iso-halo" d="${k.haloOf(PL, -13, 3, P)}"/>`, slab(PL, -12, 5, "hi", { steps: 6, bevel: 0.6 }), L(outline(k.insetPlan(PL, 3), -7, 6), { tone: "faint" }),
    slab({ x: -30, y: -20, w: 60, d: 26, r: 2 }, -7, 5, "hi", { steps: 4 }), wrap("pi-paste", slab({ x: -28, y: -18, w: 56, d: 19, r: 1 }, -2, 1, "hi", { crease: "none" }))].join("");
}
const BS = [-37, 37];
function base() {
  const back = slab(box(BS[0], -16, BS[1] - BS[0], 16, 0.1), -1, 29, "hi", { crease: "mid" });
  return wrap("pi-cu", back + `<path class="kb-cut" d="${xz([[BS[0], -1], [BS[1], -1], [BS[1], 28], [BS[0], 28]])}"/>`);
}

// ---------- fins ----------
const finL = (z) => wrap("kb-metal", slab({ x: -LX - 19, y: -17, w: 38, d: 17, r: 0.1 }, z, FT, "hi", { crease: "mid" }));
const finR = (z) => wrap("kb-metal", slab({ x: LX - 19, y: -17, w: 38, d: 34, r: 1.2 }, z, FT, "hi", { crease: "mid" })) + L(k.ring(LX, 0, RO + 1.2, z + FT, P, 32), { tone: "mid" });

// ---------- the whole half, on the right ----------
function stroke(pts, r, cls) {
  const d = k.pathOf(pts.map(at)), w = 2 * r * px;
  return `<path class="pi-tube-edge" style="stroke-width:${w.toFixed(1)}px" d="${d}"/><path class="pi-tube ${cls}" style="stroke-width:${(w - 1.5).toFixed(1)}px" d="${d}"/>`;
}
function shine(pts, dx, dy, w) { return `<path class="pi-shine" style="stroke-width:${(w * px).toFixed(1)}px" d="${k.pathOf(pts.map(at).map(([a, b]) => [a + dx * px, b + dy * px]))}"/>`; }
function right() {
  const bend = range(15, (i) => { const a = (i / 14) * (Math.PI / 2); return [LX - RB + RB * Math.sin(a), 0, ZC + RB - RB * Math.cos(a)]; });
  const low = [[MID + 4, 0, ZC], ...bend, [LX, 0, FZ[0]]];
  const out = [card("heat-pipe", stroke(low, RO, "") + shine(low, -RO * 0.25, -RO * 0.42, 2.4))];
  FZ.forEach((z, i) => {
    out.push(card("fin-stack", finR(z)));
    const z1 = FZ[i + 1] ?? TOP - 9;
    out.push(card("heat-pipe", wrap("pi-cyl", cyl(LX, 0, RO, z + FT, z1 - z - FT, "hi", { steps: 32, crease: "none" }))));
  });
  // tip: a dome and its crimp
  const dome = (r, z, h) => { const [a, b] = at([LX, 0, z]), w = r * px, e = w * Math.sin((P.elevation * Math.PI) / 180), u = h * px * Math.cos((P.elevation * Math.PI) / 180); return `M${(a - w).toFixed(1)} ${b.toFixed(1)}C${(a - w).toFixed(1)} ${(b - u - e).toFixed(1)} ${(a + w).toFixed(1)} ${(b - u - e).toFixed(1)} ${(a + w).toFixed(1)} ${b.toFixed(1)}A${w.toFixed(1)} ${e.toFixed(1)} 0 0 1 ${(a - w).toFixed(1)} ${b.toFixed(1)}Z`; };
  out.push(card("heat-pipe", `<path class="pi-dome" d="${dome(RO, TOP - 9, 11)}"/>` + wrap("kb-metal", cyl(LX, 0, 2, TOP - 1.5, 4.5, "hi", { steps: 18 }))));
  // where the cut stops, the near half of the tube begins with a round edge
  const [ox, oy] = at([0, 0, 0]), [ax, ay] = at([1, 0, 0]), nl = Math.hypot(ax - ox, ay - oy), perp = (t) => { const [u, v] = at([0, Math.cos(t), Math.sin(t)]); return ((u - ox) * -(ay - oy) + (v - oy) * (ax - ox)) / nl; };
  const t0 = range(720, (i) => (i / 720) * 2 * Math.PI).reduce((m, t) => (perp(t) > perp(m) ? t : m), 0); // lowest point of the silhouette
  const arc = range(31, (i) => { const a = t0 + (i / 30) * Math.PI; return [MID, RO * Math.cos(a), ZC + RO * Math.sin(a)]; }), end = (q) => [MID + 7, q[1], q[2]];
  out.push(card("heat-pipe", `<path class="pi-near" d="${poly([...arc, end(arc[30]), end(arc[0])], true)}"/>` + L(poly([end(arc[0]), ...arc, end(arc[30])]), { tone: "hi" })));
  return out.join("");
}

// ---------- the open half, on the left ----------
let seed = 7;
const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
function grains(from, to, dry = false) {
  const c = [];
  for (let i = from; i < to; i++) for (const s of [-1, 1]) for (let q = 0; q < 3; q++) {
    const [x, z, nx, nz] = LINE[i], r = s * (RI + 0.7 + q * 0.95), t = (rnd() - 0.5) * 1.5;
    const [a, b] = at([x + nx * r + nz * t, 0, z + nz * r - nx * t]);
    c.push(`<circle cx="${a.toFixed(1)}" cy="${b.toFixed(1)}" r="${(px * (0.42 + rnd() * 0.2)).toFixed(2)}"/>`);
  }
  return `<g class="pi-grains${dry ? " pi-dry" : ""}">${c.join("")}</g>`;
}
function band(from, to, s, r0, r1) {
  const a = LINE.slice(from, to).map(([x, z, nx, nz]) => [x + nx * s * r0, z + nz * s * r0]), b = LINE.slice(from, to).map(([x, z, nx, nz]) => [x + nx * s * r1, z + nz * s * r1]);
  return xz([...a, ...b.reverse()]);
}
const bEnd = LINE.findIndex((_, i) => !inBase(i)), fStart = LINE.findIndex((_, i) => inFins(i));
function left() {
  const out = [];
  // what the cut leaves behind: the far half of the tube
  const behind = LINE.map(([x, z]) => [x, -3.2, z]).concat([[-LX, -3.2, TOP - 6]]);
  out.push(card("heat-pipe", stroke(behind, RO - 0.7, "") + `<path class="kb-cut" d="${region(RO, 12)}"/>`));
  out.push(card("wick working-fluid", `<path class="pi-wick" d="${region(RW, 10)}"/>`));
  out.push(card("vapour-flow", `<path class="pi-core" d="${region(RI, 7)}"/>` + `<path class="pi-core-back" d="${xz([...off(2.6), ...off(-1.2).reverse()])}"/>`));
  out.push(card("wick working-fluid", grains(bEnd, len)));
  // the hot part of the lining, and the vapour that leaves it
  out.push(card("evaporation wick capillary-limit", `<path class="pi-hot" d="${band(0, bEnd, 1, RI, RW)}${band(0, bEnd, -1, RI, RW)}"/>` + grains(0, bEnd)));
  const curls = [];
  for (let i = 3; i < bEnd - 1; i += 4) for (const s of [-1, 1]) { const x = LINE[i][0] + (s > 0 ? 2 : 0); curls.push(xz(range(6, (j) => [x - j * 0.5 + 0.5 * Math.sin(j * 1.9), ZC + s * (RI - 0.2 - j * 0.72)]), false)); }
  out.push(card("evaporation", `<path class="pi-curl" d="${curls.join("")}"/>`));
  // drops on the lining, up in the fins
  const drops = [];
  for (let i = fStart + 1; i < len; i += 2) for (const s of [-1, 1]) { const [x, z] = LINE[i], [a, b] = at([x + s * (RI - 0.5), 0, z + (s > 0 ? 0.8 : 0)]); drops.push(`<circle cx="${a.toFixed(1)}" cy="${b.toFixed(1)}" r="${(px * (0.55 + 0.35 * rnd())).toFixed(2)}"/>`); }
  out.push(card("condensation", `<path class="pi-film" d="${xz(LINE.slice(fStart).map(([x, z]) => [x + RI, z]), false)}${xz(LINE.slice(fStart).map(([x, z]) => [x - RI, z]), false)}"/><g class="pi-drops">${drops.join("")}</g>`));
  // the vapour: specks along the core
  const specks = range(46, (n) => { const f = (n + 0.5) / 46, r = (rnd() - 0.5) * 6.4; return { f, r }; });
  out.push(card("vapour-flow", `<g data-vapour>${specks.map(({ f, r }) => { const [a, b] = along(f, r); return `<circle data-f="${f.toFixed(3)}" data-r="${r.toFixed(2)}" cx="${a.toFixed(1)}" cy="${b.toFixed(1)}" r="1.3"/>`; }).join("")}</g>`));
  return out.join("");
}
function along(f, r) { const t = Math.max(0, Math.min(len - 1.001, f * (len - 1))), i = Math.floor(t), u = t - i, a = LINE[i], b = LINE[i + 1], m = a.map((v, j) => v + (b[j] - v) * u); return at([m[0] + m[2] * r, 0, m[1] + m[3] * r]); }

// ---------- the magnifying glass ----------
function lens() {
  const { x, z, r } = LENS, y = 0, circ = (q, yy = y) => poly(range(60, (i) => [x + q * Math.cos((i / 60) * 2 * Math.PI), yy, z + q * Math.sin((i / 60) * 2 * Math.PI)]), true);
  const out = [];
  out.push(wrap("kb-metal", cyl(x, -8, 6, 28, 2, "hi") + cyl(x, -8, 1.5, 30, z - r - 30 + 2, "hi", { steps: 16 })));
  out.push(`<path class="pi-rim" d="${circ(r + 2.6, -2.4)}"/><path class="pi-rim" d="${circ(r + 2.6)}"/>`);
  const C = `<clipPath id="pi-lens"><path d="${circ(r)}"/></clipPath>`, g = [];
  g.push(`<path class="pi-core" d="${circ(r)}"/>`);
  // copper wall on the left, grains, water between them, its surface curving in between the last grains
  const G = [], W = r * 2;
  const rows = 6;
  for (let a = 0; a < 4; a++) for (let b = -rows; b <= rows; b++) G.push([x - r + 14.5 + a * 7.6 + (b % 2 ? 0.8 : -0.8), z + b * 7.2 + (a % 2 ? 3.6 : 0), 3 + ((a * 5 + b * 3 + 40) % 4) * 0.25]);
  const last = G.filter((_, i) => i >= 3 * (2 * rows + 1)).sort((a, b) => a[1] - b[1]);
  const edge = last.flatMap(([gx, gz, gr], i) => { const n = last[i + 1]; return [[gx + gr * 0.55, gz - gr * 0.1], [gx + gr * 0.62, gz + gr * 0.55], ...(n ? [[(gx + n[0]) / 2 - 1.7, (gz + n[1]) / 2]] : []), ...(n ? [[n[0] + n[2] * 0.62, n[1] - n[2] * 0.55]] : [])]; });
  g.push(`<path class="pi-water" d="${xz([[x - r - 2, z - W], ...edge, [x - r - 2, z + W]])}"/>`, L(xz(edge, false), { tone: "hi" }));
  g.push(`<path class="kb-cut" d="${xz([[x - r - 3, z - W], [x - r + 9, z - W], [x - r + 9, z + W], [x - r - 3, z + W]])}"/>`);
  g.push(G.map(([gx, gz, gr]) => `<path class="pi-grain" d="${poly(range(20, (i) => [gx + gr * Math.cos((i / 20) * 6.2832), y, gz + gr * Math.sin((i / 20) * 6.2832)]), true)}"/>`).join(""));
  // molecules leaving
  g.push(`<g class="pi-mol">${range(11, (i) => at([x + r - 13 + ((i * 7) % 12), 0, z - 20 + i * 4])).map(([a, b]) => `<circle cx="${a.toFixed(1)}" cy="${b.toFixed(1)}" r="1.5"/>`).join("")}</g>`);
  out.push(C, `<g clip-path="url(#pi-lens)">${g.join("")}</g>`, L(circ(r), { tone: "hi" }));
  // glint on the glass
  out.push(L(poly(range(9, (i) => { const a = 0.35 + i * 0.11; return [x + (r - 3) * Math.cos(a), y, z + (r - 3) * Math.sin(a)]; })), { tone: "hi", free: true }));
  return card("wick capillary-limit", out.join(""));
}

// ---------- the pipe's water, in a dish ----------
function dish() {
  const x = -58, y = 25, z = -7;
  return card("working-fluid", wrap("pi-glass", cyl(x, y, 11, z, 1.2, "hi", { steps: 40 })) + `<path class="pi-glassback" d="${k.ring(x, y, 10.4, z + 7, P, 44)}"/>` + `<path class="pi-water" d="${k.ring(x, y, 9.6, z + 3.4, P, 40)}"/>` + L(k.ring(x, y, 9.6, z + 3.4, P, 40), { tone: "hi" })
    + (() => { const [a, b] = at([x, y, z + 1.2]), [, c] = at([x, y, z + 7]), w = 10.6 * px, e = w * Math.sin((P.elevation * Math.PI) / 180); return `<path class="pi-glasswall" d="M${(a - w).toFixed(1)} ${c.toFixed(1)}V${b.toFixed(1)}A${w.toFixed(1)} ${e.toFixed(1)} 0 0 0 ${(a + w).toFixed(1)} ${b.toFixed(1)}V${c.toFixed(1)}A${w.toFixed(1)} ${e.toFixed(1)} 0 0 1 ${(a - w).toFixed(1)} ${c.toFixed(1)}Z"/>`; })()
    + L(k.ring(x, y, 10.6, z + 7, P, 44), { tone: "hi" }));
}

const BODY = [ground(), lens(), ...FZ.map((z) => card("fin-stack", finL(z))), base(), left(), right(), dish()];
const up = (r, a = 0, b = len, s = 1) => LINE.slice(a, b).filter((_, i) => i % 3 === 0).map(([x, z, nx, nz]) => [x + s * nx * r, 0, z + s * nz * r]);
write({
  file: "pipe", fig: "Fig 3", title: "Dans un caloduc",
  label: "Un caloduc plié en U, pris dans une base de cuivre et traversant quelques ailettes de chaque côté. Sa moitié gauche est ouverte : on voit la paroi de cuivre, la garniture de grains gorgée d'eau et le cœur vide où file la vapeur, avec des gouttes dans la partie haute. Sa moitié droite est entière. Au centre, une loupe montre les grains et l'eau entre eux. Devant, une coupelle contient un peu d'eau.",
  caption: "Un seul des six caloducs, dessiné environ trois fois trop épais pour sa longueur, avec neuf ailettes sur cinquante de chaque côté. La loupe grossit la garniture : la paroi à gauche, les grains de cuivre soudés, l'eau qui se creuse entre les derniers. La coupelle montre l'eau d'un caloduc, environ un gramme et demi, hors échelle.",
  body: [`<g class="kb pi">`, ...BODY, `</g>`],
  paths: {
    r11: [[LX, 0, TOP + 3], [LX, 0, 60], [LX, 0, ZC + RB], [LX - RB, 0, ZC], [MID, 0, ZC]],
    r12: [[-18, 0, -1], [-18, 0, ZC - RO], [-18, 0, ZC - RW], [-18, 0, ZC - RI], [-21, 0, ZC]],
    r13: up(0, 14, len - 4),
    r14: [[-LX, 0, 70], [-LX + 3, 0, 74], [-LX + RI, 0, 78], [-LX + RO, 0, 79], [-LX + 19, 0, 79.2]],
    r15: up((RI + RW) / 2, 6, len - 2, -1).reverse(),
  },
  readouts: { r11: "≈ 21 W · ≈ 1,5 g d'eau · 38 °C", r12: "1 J → 0,4 mg → 9 cm³ de vapeur", r13: "≈ 7 m/s · 10 cm en 14 ms", r14: "38 → 36 °C", r15: "≈ 1 mm/s · ≈ 2 min" },
  holds: { r12: 1.6, r14: 1.4 },
  anchors: {
    "heat-pipe": [LX, 0, TOP + 1], "working-fluid": [-58, 25, -3.6], wick: [LENS.x - 6, 0, LENS.z + 14], evaporation: [-18, 0, ZC + 2], "vapour-flow": [-LX, 0, 44],
    condensation: [-LX + RI, 0, 78], "fin-stack": [-LX - 14, 0, FZ[8] + FT], "capillary-limit": [-2, 0, ZC + 7],
  },
  extraLive: `
const LINE = ${JSON.stringify(LINE.map((q) => q.map((v) => +v.toFixed(2))))}, len = LINE.length;
const specks = [...svg.querySelectorAll('[data-vapour] circle')].map((el) => ({ el, f: +el.dataset.f, r: +el.dataset.r }));
let at0 = 0, stepIndex = 0;
function phaseShow(i) { stepIndex = i; }
function phaseFrame({ dt, calm }) {
  if (calm) return;
  at0 += dt * (stepIndex === 2 ? 0.34 : 0.16);
  for (const s of specks) {
    const f = (s.f + at0) % 1, t = Math.min(len - 1.001, f * (len - 1)), i = Math.floor(t), u = t - i, a = LINE[i], b = LINE[i + 1];
    const m = a.map((v, j) => v + (b[j] - v) * u), [x, y] = iso([m[0] + m[2] * s.r, 0, m[1] + m[3] * s.r], P);
    s.el.setAttribute('cx', x.toFixed(1)); s.el.setAttribute('cy', y.toFixed(1));
    s.el.style.opacity = Math.min(1, f * 8, (1 - f) * 2.2).toFixed(2);
  }
}
`,
  extraCss: `<style>${CSS}
.hwf-figure .pi-cu .iso-top{fill:color-mix(in srgb,var(--anatomy-top) 84%,var(--anatomy-hi))}
.hwf-figure .pi-cu .kb-cut{fill:color-mix(in srgb,var(--anatomy-top) 74%,var(--anatomy-mid))}
.hwf-figure .pi-paste .iso-shade[data-shade]{fill:var(--anatomy-lo)}
.hwf-figure .pi .kb-cut{stroke-width:.8px}
.hwf-figure .pi-wick{fill:color-mix(in srgb,var(--anatomy-blue) 58%,var(--anatomy-top));stroke:var(--anatomy-hi);stroke-width:.5px}
.hwf-figure .pi-water{fill:color-mix(in srgb,var(--anatomy-blue) 70%,var(--anatomy-top))}
.hwf-figure .pi-hot{fill:color-mix(in srgb,var(--anatomy-red) 55%,color-mix(in srgb,var(--anatomy-blue) 60%,var(--anatomy-top)))}
.hwf-figure .pi-near{fill:color-mix(in srgb,var(--anatomy-top) 68%,var(--anatomy-hi))}
.hwf-figure .hwf-card[data-on] .pi-near{fill:var(--anatomy-lit-top)}
.hwf-figure .pi-core{fill:var(--anatomy-top);stroke:var(--anatomy-hi);stroke-width:.6px}
.hwf-figure .pi-core-back{fill:color-mix(in srgb,var(--anatomy-top) 84%,var(--anatomy-hi))}
.hwf-figure .pi-grains circle,.hwf-figure .pi-grain{fill:color-mix(in srgb,var(--anatomy-mid) 60%,var(--anatomy-hi))}
.hwf-figure .pi-grain{stroke:var(--anatomy-shade-1);stroke-width:.6px}
.hwf-figure .pi-curl{fill:none;stroke:var(--anatomy-hi);stroke-width:.8px;stroke-linecap:round}
.hwf-figure .pi-film{fill:none;stroke:color-mix(in srgb,var(--anatomy-blue) 60%,var(--anatomy-hi));stroke-width:1.6px}
.hwf-figure .pi-drops circle{fill:color-mix(in srgb,var(--anatomy-blue) 55%,var(--anatomy-hi))}
.hwf-figure [data-vapour] circle,.hwf-figure .pi-mol circle{fill:var(--anatomy-hi)}
.hwf-figure .pi-tube-edge,.hwf-figure .pi-tube,.hwf-figure .pi-shine{vector-effect:none;fill:none;stroke-linejoin:round}
.hwf-figure .pi-tube-edge{stroke:var(--anatomy-hi)}
.hwf-figure .pi-tube{stroke:color-mix(in srgb,var(--anatomy-top) 68%,var(--anatomy-hi))}
.hwf-figure .pi-shine{stroke:color-mix(in srgb,var(--anatomy-top) 45%,var(--anatomy-hi));stroke-linecap:round}
.hwf-figure .pi-cyl .iso-shade[data-shade]{fill:color-mix(in srgb,var(--anatomy-top) 68%,var(--anatomy-hi))}
.hwf-figure .pi-dome{fill:color-mix(in srgb,var(--anatomy-top) 60%,var(--anatomy-hi));stroke:var(--anatomy-hi);stroke-width:.7px}
.hwf-figure .pi-rim{fill:color-mix(in srgb,var(--anatomy-top) 60%,var(--anatomy-hi));stroke:var(--anatomy-hi);stroke-width:.7px}
.hwf-figure .pi-glassback{fill:var(--anatomy-shade-3)}
.hwf-figure .pi-glasswall{fill:color-mix(in srgb,var(--anatomy-hi) 14%,transparent);stroke:var(--anatomy-hi);stroke-width:.7px}
.hwf-figure .hwf-card[data-on] .pi-tube,.hwf-figure .hwf-card[data-on] .pi-cyl .iso-shade[data-shade],.hwf-figure .hwf-card[data-on] .pi-dome{stroke:var(--anatomy-lit-top)}
.hwf-figure .hwf-card[data-on] .pi-cyl .iso-shade[data-shade],.hwf-figure .hwf-card[data-on] .pi-dome{fill:var(--anatomy-lit-top)}
.hwf-figure .hwf-card[data-on] .pi-shine{stroke:color-mix(in srgb,var(--anatomy-lit-top) 60%,var(--anatomy-lit))}
.hwf-figure .hwf-card[data-on] .pi-dome,.hwf-figure .hwf-card[data-on] .pi-tube-edge,.hwf-figure .hwf-card[data-on] .pi-rim{stroke:var(--anatomy-lit)}
.hwf-figure .hwf-card[data-on] .pi-rim,.hwf-figure .hwf-card[data-on] .pi-core{fill:var(--anatomy-lit-top)}
.hwf-figure .hwf-card[data-on] .pi-core-back{fill:color-mix(in srgb,var(--anatomy-lit-top) 80%,var(--anatomy-lit))}
.hwf-figure .hwf-card[data-on] .pi-wick,.hwf-figure .hwf-card[data-on] .pi-water{fill:color-mix(in srgb,var(--anatomy-blue) 80%,var(--anatomy-lit))}
.hwf-figure .hwf-card[data-on] .pi-grains circle,.hwf-figure .hwf-card[data-on] .pi-grain,.hwf-figure .hwf-card[data-on] [data-vapour] circle,.hwf-figure .hwf-card[data-on] .pi-drops circle{fill:var(--anatomy-lit)}
.hwf-figure .hwf-card[data-on] .pi-curl,.hwf-figure .hwf-card[data-on] .pi-film{stroke:var(--anatomy-lit);stroke-width:1.6px}
.hwf-figure .hwf-card[data-on] .pi-hot{fill:color-mix(in srgb,var(--anatomy-red) 70%,var(--anatomy-blue))}
</style>`,
  en: {
    title: "Inside a heat pipe",
    label: "A heat pipe bent into a U, held in a copper base and running through a few fins on each side. Its left half is open: the copper wall, the lining of grains full of water and the empty core where the vapour runs, with drops in the upper part. Its right half is whole. In the centre, a magnifying glass shows the grains and the water between them. In front, a dish holds a little water.",
    caption: "Just one of the six heat pipes, drawn about three times too thick for its length, with nine of the fifty fins on each side. The glass magnifies the lining: the wall on the left, the fused copper grains, the water curving in between the last ones. The dish shows the water of one pipe, about a gram and a half, not to scale.",
    readouts: { r11: "≈ 21 W · ≈ 1.5 g of water · 38 °C", r12: "1 J → 0.4 mg → 9 cm³ of vapour", r13: "≈ 7 m/s · 10 cm in 14 ms", r14: "38 → 36 °C", r15: "≈ 1 mm/s · ≈ 2 min" },
  },
});
