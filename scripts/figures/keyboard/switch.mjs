// Phase « Dans un interrupteur » (k06–k10) of the keyboard page journey, framed by ../journey.mjs.
// The object: one mechanical switch in its plate, on its board, cut open from the front: housing, stem,
// spring, the two contact leaves and the keycap in section. Beside it, a whole switch; in front, the
// stems of the three families (linear, tactile, clicky); on the left, a height gauge in millimetres.
// 1 world unit = 1 mm; z = 0 is the top of the plate; the cut is the plane y = YC.
import { journey } from "../journey.mjs";
import { scene } from "./lib/common.mjs";

const YC = 3;
const NX = 19.05;
const BASE = { x: -15.5, y: -12, w: 47.5, d: 39, r: 2.4 }, BZ = -13;

const J = await journey({
  page: "keyboard", phase: "switch",
  fit: [[BASE.x, BASE.y + BASE.d, BZ - 2.4], [BASE.x + BASE.w, BASE.y + BASE.d, BZ - 2.4], [BASE.x + BASE.w, BASE.y, BZ], [BASE.x, BASE.y, BZ], [0, -6, 15], [-6, -6, 14.6]],
  azimuth: 62, elevation: 24, width: 760, height: 570, pad: 14,
});
const { k, P, at, L, D, poly, card, write, range, wrap, box, slab, cyl, top, outline, area, onX, onY, taper, extY, CSS } = scene(J);
const xz = (pts, y = YC) => poly(pts.map(([x, z]) => [x, y, z]), true);
const cut = (pts, y = YC) => `<path class="kb-cut" d="${xz(pts, y)}"/>`;
const plan = (x, y, w, d, r = 1.2) => k.roundedPlan({ x, y, w, d, r }, 3);

// ---------- plinth, board, plate ----------
const Lshape = (x0, x1, y0) => [[x0, y0], [x1, y0], [x1, 9.5], [NX - 9.5, 9.5], [NX - 9.5, YC], [x0, YC]];
function plinth() {
  const out = [`<path class="iso-halo" d="${k.haloOf(BASE, BZ - 3, 3, P)}"/>`, slab(BASE, BZ - 2.4, 2.4, "hi", { steps: 5, bevel: 0.4 })];
  for (const [x, y] of k.corners(BASE, 2.2)) out.push(area("hole", k.ring(x, y, 0.8, BZ, P, 16)), L(k.ring(x, y, 0.8, BZ, P, 16), { tone: "mid" }));
  // the tray that holds the three stems
  const t = box(-11, 14.6, 38.6, 9.6, 1.2);
  out.push(area("deep", outline(t, BZ, 4)), L(outline(t, BZ, 4), { tone: "mid" }));
  return out.join("");
}
const posts = () => [[-11.5, -9.6], [29, -9.6], [-11.5, 0.4], [29, 7]].map(([x, y]) => cyl(x, y, 1.3, BZ, 13 - 6.6, "hi", { steps: 20 }));
function board() {
  const ring = Lshape(-13.5, 31, -11), z = -5;
  const out = [wrap("kb-board", k.solidSvg(k.extrude(ring, -6.6, 1.6, P, { convex: false }), { tone: "hi", crease: "mid" }))];
  const t = [top([[-13.5, -8.8], [NX - 12, -8.8], [NX - 10.5, -7.6], [31, -7.6]], z), top([[-13.5, 1.6], [-8, 1.6]], z), top([[9.6, 1.8], [NX - 8, 8.4], [31, 8.4]], z)];
  out.push(L(t.join(""), { tone: "lo" }), L(poly([[-13.5, YC, -5.8], [NX - 9.5, YC, -5.8]]) + poly([[NX - 9.5, 9.5, -5.8], [31, 9.5, -5.8]]), { tone: "faint" }));
  return card("circuit-board", out.join(""));
}
// hot-swap sockets, soldered under the board
const socket = (x, y, ids) => card(ids, slab(box(x - 1, y - 6, 8.4, 5.6, 0.6), -8.5, 1.9, "hi") + slab(box(x + 1.6, y - 0.4, 6.6, 3.2, 0.6), -8.5, 1.9, "hi") + wrap("kb-light", slab(box(x + 8.2, y + 0.4, 1.4, 1.8, 0.1), -7.4, 0.8, "hi", { crease: "none" })));
function plate() {
  const ring = Lshape(-13.5, 31, -11);
  const out = [wrap("kb-metal", k.solidSvg(k.extrude(ring, -1.5, 1.5, P, { convex: false }), { tone: "hi", crease: "hi" }))];
  return card("mounting-plate", out.join(""));
}

// ---------- the housing in section ----------
const CAV = [[-6.4, -4.2], [6.4, -4.2], [6.4, 1.4], [5, 5.9], [3.8, 5.9], [3.8, 6.6], [-3.8, 6.6], [-3.8, 5.9], [-5, 5.9], [-6.4, 1.4]];
function housingBack() {
  // outer right side and roof, behind the cut
  const low = `<path class="iso-shade" data-shade="1" d="${onX(7, -7, YC, -5, 0)}"/>` + L(onX(7, -7, YC, -5, 0), { tone: "mid" });
  return { low: card("key-switch", low) };
}
function housing(inside) {
  const out = [], yb = -6.4;
  // flange, sloping right side, roof
  out.push(slab({ x: -7.8, y: -7.8, w: 15.6, d: 7.8 + YC, r: 0.1 }, 0, 1, "hi"));
  const side = poly([[7, YC, 1], [7, -7, 1], [5.4, -5.4, 6.6], [5.4, YC, 6.6]], true);
  out.push(`<path class="iso-shade" data-shade="1" d="${side}"/>`, L(side, { tone: "hi" }));
  const roof = top([[-5.4, -5.4], [5.4, -5.4], [5.4, YC], [-5.4, YC]], 6.6, true);
  out.push(`<path class="iso-top" d="${roof}"/>`, L(roof, { tone: "hi" }));
  const slot = top([[-3.8, -3.2], [3.8, -3.2], [3.8, YC], [-3.8, YC]], 6.6, true);
  out.push(area("hole", slot), L(slot, { tone: "mid" }));
  // the cavity: back wall, left wall, floor
  const cav = xz(CAV);
  out.push(`<clipPath id="kb-cav"><path d="${cav}"/></clipPath>`);
  const inner = [area("deep", cav)];
  inner.push(area("wall", onX(-6.4, yb, YC, -4.2, 1.4)), area("wall", poly([[-6.4, yb, 1.4], [-6.4, YC, 1.4], [-5, YC, 5.9], [-5, yb, 5.9]], true)), area("floor", top([[-6.4, yb], [6.4, yb], [6.4, YC], [-6.4, YC]], -4.2, true)));
  inner.push(L(poly([[-6.4, YC, -4.2], [-6.4, yb, -4.2], [6.4, yb, -4.2]]) + poly([[-6.4, yb, -4.2], [-6.4, yb, 1.4], [-5, yb, 5.9]]), { tone: "mid" }));
  // guide rails on the back wall
  for (const x of [-3.4, 0.6]) inner.push(L(poly([[x, yb, -4.2], [x, yb, 5.9]]), { tone: "lo" }));
  out.push(`<g clip-path="url(#kb-cav)">${inner.join("")}</g>`);
  const shell = out.join("");
  // section faces: lower half, upper half
  const lower = [[-7, -5], [7, -5], [7, 0], [7.8, 0], [7.8, 1], [6.4, 1], [6.4, -4.2], [-6.4, -4.2], [-6.4, 1], [-7.8, 1], [-7.8, 0], [-7, 0]];
  const up = (s) => [[6.4 * s, 1], [7 * s, 1], [5.4 * s, 6.6], [3.8 * s, 6.6], [3.8 * s, 5.9], [5 * s, 5.9], [6.4 * s, 1.4]];
  const faces = cut(lower) + cut(up(-1)) + cut(up(1));
  return card("key-switch", shell) + `<g clip-path="url(#kb-cav)">${inside}</g>` + card("key-switch", faces);
}

// ---------- inside: leaves, post, spring, stem ----------
const LEAF_Y = [-0.8, 1.7];
const mir = (pts) => pts.map(([x, z]) => [-x, z]); // the leaves stand on the left of the stem, in plain view
const REST = 0.75; // how far the ramps hold the moving leaf away
// profile of the moving leaf, dx = 0 closed; the bar it carries points to the stem
const movingLeaf = (dx) => {
  const top0 = 4.9 + dx, w = 0.28;
  return extY(mir([[5.9, -4], [5.9 + w, -4], [5.9 + w * 1.1 + dx * 0.4, 0.4], [top0 + w, 1.8], [top0 + w, 4.6], [top0, 4.6], [top0, 1.7], [5.9 + dx * 0.4, 0.2]]), ...LEAF_Y, { face: "gold" }) + wrap("kb-light", extY(mir([[top0, 2.9], [top0 - 0.42, 3.35], [top0, 3.8]]), -0.6, 1.7, { face: "hi" }));
};
const fixedLeaf = () => extY(mir([[4.0, -4], [4.3, -4], [4.3, 4.2], [4.0, 4.2]]), -0.3, 1.7, { face: "gold" }) + wrap("kb-light", extY(mir([[4.3, 2.9], [4.6, 2.9], [4.6, 3.8], [4.3, 3.8]]), 0.9, 1.7, { face: "hi" }));
const pins = () => card("contact-leaves", wrap("kb-metal", extY(mir([[5.6, -8], [6.4, -8], [6.4, -5], [5.6, -5]]), 1.4, 1.9) + extY(mir([[3.7, -8], [4.5, -8], [4.5, -5], [3.7, -5]]), 1.4, 1.9)));
const post = () => cyl(0, 0, 2, -4.2, 3.2, "hi", { steps: 32 }) + area("hole", k.ring(0, 0, 1.45, -1, P, 24));
const SP = { z0: -4.1, z1: 2.5, r: 2.75, n: 7 };
function spring(z1, half) {
  // a coil seen from the side: one ring per half turn, front or back
  const pts = [], N = 26, a0 = Math.atan2(k.towardViewer(P)[1], k.towardViewer(P)[0]) - Math.PI / 2;
  const paths = [];
  for (let t = 0; t < SP.n; t++) {
    const seg = range(N + 1, (i) => { const f = (i / N) * Math.PI + (half ? 0 : Math.PI), z = SP.z0 + ((t + (half ? 0 : 0.5) + (i / N) * 0.5) / SP.n) * (z1 - SP.z0); return [SP.r * Math.cos(a0 + f), SP.r * Math.sin(a0 + f), z]; });
    paths.push(poly(seg));
  }
  const d = paths.join("");
  return `<path class="sw-coil-edge" d="${d}"/><path class="sw-coil" d="${d}"/>`;
}
// the stem: pole, shoulders, two ramps, cross. kind: linear, tactile or clicky; o is its origin
const ramp = (kind) => (kind === "tactile" ? [[2.6, 5.4], [4, 5.4], [4, 3.4], [4.35, 2.9], [4.35, 2.4], [5.2, 1.9], [5.75, 1.4], [5.75, 0.3], [5.2, -0.4], [2.6, -0.4]] : [[2.6, 5.4], [4, 5.4], [4, 2.7], [5.62, 1.6], [5.62, 0.3], [5.1, -0.4], [2.6, -0.4]]);
function stemLow(kind = "linear", [X, Y, Z] = [0, 0, 0], s = 1) {
  const f = kind === "main" ? -1 : 1, m = (pts) => pts.map(([x, z]) => [X + f * x * s, Z + z * s]), y = (v) => Y + v * s, out = [];
  out.push(extY(m(ramp(kind)), y(-2.6), y(-1.8)));
  out.push(cyl(X, Y, 1.25 * s, Z - 1.4 * s, 4 * s, "hi", { steps: 24 }));
  return { back: out.join(""), body: slab(box(X - 3.5 * s, Y - 2.6 * s, 7 * s, 5.2 * s, 0.4 * s), Z + 2.5 * s, 3.7 * s, "hi", { crease: "mid" }), front: extY(m(ramp(kind)), y(1.8), y(2.6)) };
}
function crossTop([X, Y, Z] = [0, 0, 0], s = 1) {
  const a = 2, b = 0.62, arm = (px, py, w, d) => slab(box(X + px * s, Y + py * s, w * s, d * s, 0.08), Z + 6.2 * s, 3.8 * s, "hi", { crease: "mid" });
  return arm(-b, -a, 2 * b, a - b) + arm(-a, -b, 2 * a, 2 * b) + arm(-b, b, 2 * b, a - b);
}

// ---------- keycap in section ----------
const CB = 4.9, CT = 14; // bottom and top of the cap at rest
const xo = (z) => 9 - ((z - CB) / (CT - CB)) * 2.7; // outer half-width at a height
function capBack() {
  const out = [], z0 = CB, z1 = CT, base = 9, tp = 6.3;
  const side = poly([[base, YC, z0], [base, -9, z0], [tp, -6.4, z1], [tp, YC, z1]], true);
  const roof = top([[-tp, YC], [-tp, -6.4], [-tp + 0.8, -7.2], [tp - 0.8, -7.2], [tp, -6.4], [tp, YC]], z1, true);
  out.push(`<path class="iso-shade" data-shade="1" d="${side}"/>`, L(side, { tone: "hi" }), `<path class="iso-top" d="${roof}"/>`, L(roof, { tone: "hi" }));
  out.push(L(top([[-tp + 1.2, YC], [-tp + 1.2, -5], [-tp + 2.2, -6], [tp - 2.2, -6], [tp - 1.2, -5], [tp - 1.2, YC]], z1), { tone: "lo" }));
  // the letter, on the half that is left
  const g = (u, v) => [-3.6 + u, -5 + v * 0.98, z1];
  out.push(`<path class="kb-legend sw-a" d="${poly([g(0, 6), g(2, 0), g(4, 6)])}${poly([g(0.7, 4), g(3.3, 4)])}"/>`);
  // the hollow inside
  const cav = [[-(xo(z0) - 1.3), z0], [xo(z0) - 1.3, z0], [xo(z1 - 1.6) - 1.3, z1 - 1.6], [-(xo(z1 - 1.6) - 1.3), z1 - 1.6]];
  out.push(`<clipPath id="kb-capcav"><path d="${xz(cav)}"/></clipPath><g clip-path="url(#kb-capcav)">${area("deep", xz(cav))}${area("wall", poly([[cav[0][0], YC, z0], [cav[0][0], -8, z0], [cav[3][0], -6.6, z1 - 1.6], [cav[3][0], YC, z1 - 1.6]], true))}${L(poly([[cav[0][0], -8, z0], [cav[3][0], -6.6, z1 - 1.6], [cav[2][0], -6.6, z1 - 1.6]]), { tone: "lo" })}</g>`);
  return wrap("kb-cap", out.join(""));
}
function capFront() {
  const i = (z) => xo(z) - 1.3, zi = CT - 1.6;
  const shell = [[-xo(CB), CB], [-xo(CT), CT], [xo(CT), CT], [xo(CB), CB], [i(CB), CB], [i(zi), zi], [-i(zi), zi], [-i(CB), CB]];
  // the tube that grips the cross, cut through its middle
  const tube = (s) => [[2.05 * s, 6.9], [2.85 * s, 6.9], [2.85 * s, zi], [2.05 * s, zi]];
  return { tube: cut(tube(-1), 0.7) + cut(tube(1), 0.7), shell: cut(shell) };
}

// ---------- the whole switch beside it ----------
function whole(x, y) {
  const out = [];
  const lower = slab(box(x - 7, y - 7, 14, 14, 0.8), -5, 3.5, "hi");
  out.push(slab(box(x - 7.8, y - 7.8, 15.6, 15.6, 0.8), 0, 1, "hi"));
  out.push(taper(plan(x - 7, y - 7, 14, 14, 0.8), 1, plan(x - 5.4, y - 5.4, 10.8, 10.8, 0.8), 6.6));
  const win = box(x - 4.4, y + 3.5, 8.8, 1.3, 0.4);
  out.push(area("hole", outline(win, 6.6)), L(outline(win, 6.6), { tone: "mid" }));
  // clips on the front face
  for (const dx of [-4.4, 2.4]) out.push(area("deep", poly([[x + dx, y + 6.75, 1.9], [x + dx + 2, y + 6.75, 1.9], [x + dx + 2, y + 6.25, 3.7], [x + dx, y + 6.25, 3.7]], true)), L(poly([[x + dx, y + 6.75, 1.9], [x + dx + 2, y + 6.75, 1.9], [x + dx + 2, y + 6.25, 3.7], [x + dx, y + 6.25, 3.7]], true), { tone: "mid" }));
  const st = slab(box(x - 3.5, y - 2.6, 7, 5.2, 0.4), 6.6, 0.5, "hi") + wrap("kb-light", crossTop([x, y, 0.8]));
  return { lower: card("key-switch", lower), upper: card("key-switch", out.join("") + st) };
}

// ---------- the three stems ----------
const SS = 0.92, TY = 19.6, TX = [-6.4, 7, 20.4], TZ = BZ + 1.5;
function sample(kind, x) {
  const o = [x, TY, TZ + 1.2 * SS], q = stemLow(kind, o, SS), out = [];
  // a peg of the tray carries it
  out.push(cyl(x, TY, 2.1 * SS, BZ, 0.9, "mid", { steps: 24 }));
  out.push(wrap("sw-stem", q.back));
  if (kind === "clicky") {
    // the loose collar: a separate light piece around the lower half
    const c = (y0, y1) => slab(box(x - 3 * SS, TY + y0 * SS, 6.4 * SS, (y1 - y0) * SS, 0.2), o[2] - 0.9 * SS, 2.2 * SS, "hi", { crease: "mid" });
    const bump = (y0, y1) => extY([[x + 3.4 * SS, o[2] - 0.9 * SS], [x + 5.2 * SS, o[2] - 0.4 * SS], [x + 5.75 * SS, o[2] + 0.4 * SS], [x + 4.6 * SS, o[2] + 1.3 * SS], [x + 3.4 * SS, o[2] + 1.3 * SS]], TY + y0 * SS, TY + y1 * SS);
    return card("switch-types", [cyl(x, TY, 2.1 * SS, BZ, 0.9, "mid"), cyl(x, TY, 1.25 * SS, TZ, 4, "hi", { steps: 24 }), wrap("sw-collar", bump(-2.6, -1.8) + c(-2.6, 2.6) + bump(1.8, 2.6)), wrap("sw-stem", q.body + crossTop(o, SS))].join(""));
  }
  return card("switch-types", out.join("") + wrap("sw-stem", q.body + q.front + crossTop(o, SS)));
}

// ---------- height gauge ----------
const GX = -14.2, GZ = CB;
function gauge() {
  const out = [slab(box(GX - 1, YC - 1.2, 2.4, 2, 0.3), BZ, 1.6, "hi"), slab(box(GX - 0.5, YC - 0.8, 1.4, 1, 0.1), BZ + 1.6, CB + 3 - BZ, "hi")];
  // ticks on the front face, one per millimetre of travel, long at rest, contact and bottom
  const t = range(9, (i) => { const z = GZ - i * 0.5, big = i % 4 === 0; return poly([[GX - 0.5, YC + 0.2, z], [GX - 0.5 + (big ? 1.4 : i % 2 ? 0.45 : 0.8), YC + 0.2, z]]); });
  out.push(L(t.join(""), { tone: "hi" }));
  return card("key-travel", out.join(""));
}
const pointer = () => card("key-travel", wrap("kb-light", extY([[GX + 1.2, CB + 0.05], [GX + 2.1, CB + 0.35], [-9, CB + 0.35], [-9, CB - 0.15], [GX + 2.1, CB - 0.15]], YC - 0.1, YC + 0.3)));

// ---------- assemble ----------
const st = stemLow("main"), cf = capFront(), nb = whole(NX, 0);
const move = (svg) => `<g data-move>${svg}</g>`;
const PO = posts();
const inside = [
  card("spring", `<g data-coil="back">${spring(SP.z1, false)}</g>`),
  card("key-switch", post()),
  move(card("stem", wrap("sw-stem", st.back))),
  card("spring", `<g data-coil="front">${spring(SP.z1, true)}</g>`),
  move(card("stem", wrap("sw-stem", st.body))),
  card("contact-leaves", `<g data-leaf>${movingLeaf(REST)}</g>`),
  card("contact-leaves", fixedLeaf()),
  move(card("stem", wrap("sw-stem", st.front))),
].join("");
const BODY = [
  plinth(), PO[0], PO[1],
  socket(NX, 0, ""), pins(), socket(0, 0, ""), PO[2], PO[3],
  board(), housingBack().low, nb.lower, plate(), gauge(), nb.upper,
  move(card("keycap", capBack())), housing(inside),
  move(card("stem", wrap("sw-stem", crossTop())) + card("keycap", cf.tube + cf.shell)), move(pointer()),
  ...["linear", "tactile", "clicky"].map((q, i) => sample(q, TX[i])),
];

const CP = [-4.7, 1.7, 3.35];
const PATHS = {
  k06: [[0, 0, CT + 5], [0, 0, CT], [0, 0, 7], [0, 1, 3]],
  k07: [[0, 2.7, 2.2], [2.4, 1.6, 1.4], [-2.4, 1.6, 0.2], [2.4, 1.6, -1], [-2.4, 1.6, -2.4], [0, 2.7, -4]],
  k08: [[-5.6, 2.6, -0.4], [-5.5, 1.7, 1.4], [-5.2, 1.7, 2.6], CP, [-4.15, 1.7, 2.4], [-4.15, 1.7, -4], [-4.1, 1.7, -8]],
  k09: TX.map((x) => [x + 5.5 * SS, TY + 2.6 * SS, TZ + 2.2]),
  k10: [[0, 0, CT], [0, 1, 0], [-6.6, YC, -4.6], [-7.4, YC, 0.4], [-13, YC, -0.7]],
};
write({
  file: "switch", fig: "Fig 2", title: "Dans un interrupteur",
  label: "Un interrupteur mécanique coupé en deux, monté dans sa plaque et posé sur son circuit imprimé. Sous le capuchon, en coupe lui aussi, on voit le piston en croix, le ressort autour de l'axe central et, à gauche, les deux lames de contact dont les broches traversent le circuit. À côté, un interrupteur entier, sans capuchon. Devant, trois pistons : lisse, à bosse, et à manchon mobile. À gauche, une réglette mesure la course.",
  caption: "Un interrupteur de type MX, agrandi environ quinze fois et ouvert par l'avant, au repos. La réglette, à gauche, compte la course par demi-millimètre. Les lames sont redessinées un peu plus écartées qu'en vrai pour que l'espace entre elles se voie. Les trois pistons de devant sont ceux des familles linéaire, tactile et sonore.",
  body: [`<g class="kb sw">`, ...BODY, `</g>`],
  paths: PATHS,
  readouts: { k06: "4 mm · contact à 2 mm · ≈ 10 ms", k07: "30 → 45 cN en 2 mm", k08: "la lame se referme seule", k09: "lisse · bosse · manchon", k10: "4 mm · ≈ 20 ms" },
  holds: { k06: 1.4, k07: 1.4, k08: 1.6, k10: 1.4 },
  anchors: {
    stem: [2, 2.6, 4.4], "key-travel": [GX + 0.4, YC, CB + 2.6], keycap: [4.6, -3, CT], "key-switch": [NX, 6.4, 3], spring: [-2.2, 1.6, -1.6],
    "contact-leaves": [-5.6, 1.7, 4.4], "switch-types": [TX[1] + 2, TY + 2, TZ + 4.6], "mounting-plate": [-11, YC, -0.7], "circuit-board": [-11, YC, -5.8],
  },
  extraLive: `
const YC = ${YC}, SP = ${JSON.stringify(SP)}, LEAF_Y = ${JSON.stringify(LEAF_Y)}, REST = ${REST};
const movers = [...svg.querySelectorAll('[data-move]')], leaf = svg.querySelector('[data-leaf]');
const coils = [...svg.querySelectorAll('[data-coil]')];
const down = axisVector(P, [0, 0, -1]), out = axisVector(P, [1, 0, 0]);
const a0 = Math.atan2(towardViewer(P)[1], towardViewer(P)[0]) - Math.PI / 2;
let shown = -1;
function coilD(z1, half) {
  let d = '';
  for (let t = 0; t < SP.n; t++) { const seg = []; for (let i = 0; i <= 26; i++) { const f = (i / 26) * Math.PI + (half ? 0 : Math.PI), z = SP.z0 + ((t + (half ? 0 : 0.5) + (i / 26) * 0.5) / SP.n) * (z1 - SP.z0); seg.push(iso([SP.r * Math.cos(a0 + f), SP.r * Math.sin(a0 + f), z], P)); } d += pathOf(seg); }
  return d;
}
// s: how far the key is pressed, in millimetres
function pose(s) {
  if (Math.abs(s - shown) < 0.004) return;
  shown = s;
  movers.forEach((el) => el.setAttribute('transform', 'translate(' + (down[0] * s).toFixed(2) + ' ' + (down[1] * s).toFixed(2) + ')'));
  coils.forEach((el) => { const d = coilD(SP.z1 - s, el.dataset.coil === 'front'); el.querySelectorAll('path').forEach((p) => p.setAttribute('d', d)); });
  // the ramps let the leaf go between 1.2 and 2 mm
  const free = Math.max(0, Math.min(1, (s - 1.2) / 0.8)) * 0.44;
  leaf.setAttribute('transform', 'translate(' + (out[0] * free).toFixed(2) + ' ' + (out[1] * free).toFixed(2) + ')');
}
const ease = (t) => t * t * (3 - 2 * t);
function phaseShow() { shown = -1; }
function phaseFrame({ index, d, total, calm }) {
  const t = Math.max(0, Math.min(1, d / (total || 1)));
  const s = [[0, 2], [0, 2], [1, 2.4], [0, 0], [2, 4]][index];
  pose(calm ? s[1] : s[0] + (s[1] - s[0]) * ease(t));
}
`,
  extraCss: `<style>${CSS}
.hwf-figure .sw-stem .iso-top{fill:color-mix(in srgb,var(--anatomy-top) 62%,var(--anatomy-hi))}
.hwf-figure .sw-stem .iso-shade[data-shade]{fill:color-mix(in srgb,var(--anatomy-shade-3) 55%,var(--anatomy-top))}
.hwf-figure .sw-stem .iso-shade[data-shade="0"],.hwf-figure .sw-stem .iso-shade[data-shade="1"]{fill:var(--anatomy-top)}
.hwf-figure .hwf-card[data-on] .sw-stem .iso-top{fill:color-mix(in srgb,var(--anatomy-lit-top) 70%,var(--anatomy-lit))}
.hwf-figure .hwf-card[data-on] .sw-stem .iso-shade[data-shade]{fill:var(--anatomy-lit-shade)}
.hwf-figure .sw .kb-wall{fill:var(--anatomy-shade-3)}
.hwf-figure .sw .kb-floor{fill:var(--anatomy-top)}
.hwf-figure .sw-coil,.hwf-figure .sw-coil-edge{fill:none;stroke-linecap:round;stroke-linejoin:round}
.hwf-figure .sw-coil-edge{stroke:var(--anatomy-shade-0);stroke-width:5px}
.hwf-figure .sw-coil{stroke:var(--anatomy-mid);stroke-width:3.4px}
.hwf-figure [data-coil="back"] .sw-coil{stroke:var(--anatomy-lo)}
.hwf-figure .hwf-card[data-on] .sw-coil{stroke:color-mix(in srgb,var(--anatomy-lit-top) 45%,var(--anatomy-lit))}
.hwf-figure .hwf-card[data-on] [data-coil="back"] .sw-coil{stroke:var(--anatomy-lit-top)}
.hwf-figure .sw-a{stroke-width:2.4px}
.hwf-figure .sw .iso-shade.kb-gold{fill:var(--anatomy-mid)}
.hwf-figure .sw .iso-shade.kb-hi{fill:var(--anatomy-hi)}
.hwf-figure .sw .hwf-card[data-on] .iso-shade.kb-gold{fill:color-mix(in srgb,var(--anatomy-lit-top) 50%,var(--anatomy-lit))}
.hwf-figure .sw .hwf-card[data-on] .iso-shade.kb-hi{fill:var(--anatomy-lit)}
.hwf-figure .sw-collar .iso-shade[data-shade],.hwf-figure .sw-collar .iso-top{fill:color-mix(in srgb,var(--anatomy-mid) 70%,var(--anatomy-hi))}
.hwf-figure .hwf-card[data-on] .sw-collar .iso-shade[data-shade]{fill:color-mix(in srgb,var(--anatomy-lit-top) 45%,var(--anatomy-lit))}
</style>`,
  en: {
    title: "Inside one switch",
    label: "A mechanical switch cut in half, mounted in its plate and standing on its circuit board. Under the keycap, also in section, are the cross-shaped stem, the spring around the central post and, on the left, the two contact leaves whose pins go through the board. Beside it, a whole switch without its cap. In front, three stems: smooth, with a bump, and with a loose collar. On the left, a small scale measures the travel.",
    caption: "An MX-type switch, enlarged about fifteen times and opened from the front, at rest. The scale on the left counts the travel in half millimetres. The leaves are drawn slightly further apart than in reality so that the gap between them can be seen. The three stems in front belong to the linear, tactile and clicky families.",
    readouts: { k06: "4 mm · contact at 2 mm · ≈ 10 ms", k07: "30 → 45 cN over 2 mm", k08: "the leaf closes by itself", k09: "smooth · bump · collar", k10: "4 mm · ≈ 20 ms" },
  },
});
