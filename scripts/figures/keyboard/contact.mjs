// Phase « À l'endroit où les métaux se touchent » (k11–k14) of the keyboard page journey.
// The object: the two contact leaves of the switch laid flat on a test bench and enlarged. The upper leaf
// is cut in front of its gold bar, so that the point where the two crossed bars meet is in plain view.
// Behind, an oscilloscope clipped to the leaves; in front, a worn bar and a block showing the roughness.
// 1 world unit is about 0.1 mm for the leaves; the oscilloscope and the clips are not to scale.
import { journey } from "../journey.mjs";
import { scene } from "./lib/common.mjs";

const BASE = { x: -54, y: -35, w: 109, d: 80, r: 5 };
const J = await journey({
  page: "keyboard", phase: "contact",
  fit: [[-54, 45, -5], [55, 45, -5], [55, -35, 0], [-54, -35, 0], [12, -33, 38], [-50, -14, 36]],
  azimuth: 64, elevation: 27, width: 760, height: 490, pad: 14,
});
const { k, P, at, L, poly, card, write, range, wrap, box, slab, cyl, top, outline, area, onX, onY, extY, tube, curve, CSS } = scene(J);
const xz = (pts, y) => poly(pts.map(([x, z]) => [x, y, z]), true);
const face = (cls, pts, y) => `<path class="ct-${cls}" d="${xz(pts, y)}"/>`;

const LZ = 11, LT = 2.2;            // lower leaf: bottom, thickness
const R = 7.6, RW = 8;              // height and half-width of a bar
const ZC = LZ + LT + R;             // the point where the two edges meet
const UZ = ZC + R, UT = 2;          // upper leaf: bottom, thickness

// ---------- bench ----------
function bench() {
  const out = [`<path class="iso-halo" d="${k.haloOf(BASE, -6, 5, P)}"/>`, slab(BASE, -5, 5, "hi", { steps: 6, bevel: 0.8 })];
  for (const [x, y] of k.corners(BASE, 5)) out.push(area("hole", k.ring(x, y, 1.7, 0, P, 20)), L(k.ring(x, y, 2.6, 0, P, 20), { tone: "mid" }));
  return out.join("");
}
const screw = (x, y, z) => wrap("kb-metal", cyl(x, y, 2.6, z, 1.4, "hi")) + L(top([[x - 1.7, y - 0.6], [x + 1.7, y + 0.6]], z + 1.4), { tone: "mid", free: true });

// ---------- lower, fixed leaf ----------
function lower() {
  const out = [slab(box(-8, -7, 16, 14, 1), 0, LZ, "mid", { bevel: 0 })];
  out.push(slab(box(37, -15, 15, 30, 1.4), 0, LZ, "hi", { steps: 4 }));
  const leaf = wrap("ct-copper", slab(box(-15, -11, 62, 22, 0.6), LZ, LT, "hi", { crease: "hi" }));
  const clamp = slab(box(37, -15, 15, 30, 1.4), LZ + LT, 4, "hi", { steps: 4, bevel: 0.6 }) + screw(44.5, -8, LZ + LT + 4) + screw(44.5, 8, LZ + LT + 4);
  return card("contact-leaves", out.join("") + leaf + clamp);
}
// the lower bar: a roof whose ridge runs along x
function roof(x0, x1, y, z, h, w, cls = "ct-gold", flat = 0) {
  const s1 = poly([[x0, y + w, z], [x1, y + w, z], [x1, y + flat, z + h], [x0, y + flat, z + h]], true), end = poly([[x1, y - w, z], [x1, y + w, z], [x1, y + flat, z + h], [x1, y - flat, z + h]], true);
  const t = flat ? poly([[x0, y - flat, z + h], [x1, y - flat, z + h], [x1, y + flat, z + h], [x0, y + flat, z + h]], true) : "";
  return `<g class="${cls}"><path class="ct-g2" d="${s1}"/><path class="ct-g0" d="${end}"/>${t ? `<path class="ct-g3" d="${t}"/>` : ""}</g>${L(s1 + end + t, { tone: "hi" })}`;
}
const tri = (t) => { const q = t; return [[-RW + q * 1.6, 0], [RW - q * 1.6, 0], [0, -R + q * 1.45]]; }; // the section of the upper bar, shrunk by t

// ---------- upper, moving leaf; u: how far its tip is lifted ----------
const ROOT = -35, TIP = 12;
function upper(u) {
  const dz = (x) => (x <= ROOT ? 0 : u * ((x - ROOT) / (0 - ROOT)) ** 1.6), xs = range(18, (i) => ROOT + (i * (TIP - ROOT)) / 17);
  const strip = (from, to) => { const q = [from, ...xs.filter((x) => x > from + 0.5 && x < to - 0.5), to]; return [...q.map((x) => [x, UZ + UT + dz(x)]), ...[...q].reverse().map((x) => [x, UZ + dz(x)])]; };
  const leaf = (from, to, y0, y1) => {
    const p = strip(from, to), n = p.length / 2, t = poly([...p.slice(0, n).map(([x, z]) => [x, y0, z]), ...p.slice(0, n).reverse().map(([x, z]) => [x, y1, z])], true), f = xz(p, y1);
    const e = onX(to, y0, y1, UZ + dz(to), UZ + UT + dz(to));
    return `<g class="ct-copper iso-solid"><path class="iso-shade" data-shade="3" d="${f}"/><path class="iso-shade" data-shade="1" d="${e}"/><path class="iso-top" d="${t}"/></g>${L(f + e + t, { tone: "hi" })}`;
  };
  const z = UZ + dz(0), sec = (t) => tri(t).map(([x, h]) => [x, z + h]);
  // the bar behind the cut: its right flank, then the cut face with its three metals
  const flank = poly([[RW, -9, z], [RW, 0, z], [0, 0, z - R], [0, -9, z - R]], true);
  const bar = `<g class="ct-gold"><path class="ct-g1" d="${flank}"/></g>${L(flank, { tone: "hi" })}${face("au", sec(0), 0)}${face("ni", sec(0.8), 0)}${face("cu", sec(1.6), 0)}${L(xz(sec(0), 0) + xz(sec(0.8), 0) + xz(sec(1.6), 0), { tone: "hi" })}`;
  const cutFace = strip(-19, TIP);
  return card("gold-crosspoint", bar) + card("contact-leaves", leaf(-19, TIP, -11, 0) + face("cut", cutFace, 0) + L(xz(cutFace, 0), { tone: "hi" })) + card("contact-leaves", leaf(ROOT - 1, -19, -11, 11));
}
function post() {
  const h = UZ;
  return card("contact-leaves", slab(box(-50, -15, 15, 30, 1.4), 0, h, "hi", { steps: 4, inner: L(poly([[-48, 15, 4], [-37, 15, 4]]) + poly([[-48, 15, h - 4], [-37, 15, h - 4]]), { tone: "faint" }) }) + wrap("ct-copper", slab(box(-50, -11, 15, 22, 0.4), h, UT, "hi")));
}
const postTop = () => card("contact-leaves", slab(box(-50, -15, 15, 30, 1.4), UZ + UT, 4, "hi", { steps: 4, bevel: 0.6 }) + screw(-42.5, -8, UZ + UT + 4) + screw(-42.5, 8, UZ + UT + 4));

// ---------- oscilloscope ----------
const SC = { x: 9, y: -33, w: 44, d: 14, z: 3, h: 34 }, FY = SC.y + SC.d;
const SX = SC.x + 3.5, SW = 27, SZ = SC.z + 9, SH = 21; // screen
const scr = (u, v) => [SX + u * SW, FY + 0.1, SZ + v * SH];
// the voltage read while the contact bounces: high (open), then short closures, then low
const TRACE = [[0.04, 0.8], [0.26, 0.8], [0.27, 0.2], [0.31, 0.2], [0.315, 0.8], [0.38, 0.8], [0.385, 0.2], [0.43, 0.2], [0.435, 0.8], [0.475, 0.8], [0.48, 0.2], [0.54, 0.2], [0.545, 0.72], [0.565, 0.72], [0.57, 0.2], [0.96, 0.2]];
function scope() {
  const out = [];
  for (const x of [SC.x + 5, SC.x + SC.w - 5]) out.push(slab(box(x - 3, SC.y + 3, 6, SC.d - 4, 0.6), 0, SC.z, "mid"));
  out.push(slab({ ...SC, r: 1.6 }, SC.z, SC.h, "hi", { steps: 5, bevel: 0.8 }));
  // carrying handle and air slots on the top
  out.push(L(range(6, (i) => top([[SC.x + 8 + i * 3, SC.y + 4], [SC.x + 8 + i * 3, SC.y + 9]], SC.z + SC.h)).join(""), { tone: "lo" }));
  out.push(area("hole", poly([scr(-0.03, -0.04), scr(1.03, -0.04), scr(1.03, 1.04), scr(-0.03, 1.04)], true)), `<path class="ct-screen" d="${poly([scr(0, 0), scr(1, 0), scr(1, 1), scr(0, 1)], true)}"/>`);
  out.push(L(range(9, (i) => poly([scr((i + 1) / 10, 0), scr((i + 1) / 10, 1)])).join("") + range(5, (i) => poly([scr(0, (i + 1) / 6), scr(1, (i + 1) / 6)])).join(""), { tone: "faint" }), L(poly([scr(0, 0), scr(1, 0), scr(1, 1), scr(0, 1)], true), { tone: "mid" }));
  out.push(`<path class="ct-trace" d="${poly(TRACE.map(([u, v]) => scr(u, v)))}"/>`);
  // knobs and keys on the right of the screen, two sockets below
  const disc = (x, z, r, cls) => `<path class="kb-${cls}" d="${k.sideRing([x, FY + 0.1, z], r, "y", P, 24)}"/>`;
  for (const [x, z, r] of [[37.5, 32, 2.6], [37.5, 25, 1.9]]) out.push(disc(SC.x + x, z, r, "gold"), L(k.sideRing([SC.x + x, FY + 0.1, z], r, "y", P, 24), { tone: "hi" }), L(poly([[SC.x + x, FY + 0.1, z], [SC.x + x + r * 0.7, FY + 0.1, z + r * 0.7]]), { tone: "faint" }));
  for (let i = 0; i < 6; i++) { const x = SC.x + 34.4 + (i % 3) * 2.6, z = 19.4 - Math.floor(i / 3) * 2.6; out.push(area("pad", onY(FY + 0.1, x, x + 1.8, z, z + 1.5))); }
  for (const x of [6, 14]) out.push(disc(SC.x + x, SC.z + 4.2, 2.1, "gold"), disc(SC.x + x, SC.z + 4.2, 1, "hole"), L(k.sideRing([SC.x + x, FY + 0.1, SC.z + 4.2], 2.1, "y", P, 24), { tone: "hi" }));
  return card("contact-bounce", out.join(""));
}
// a lead from a socket to a crocodile clip on the back edge of a leaf
const clip = (x, y, z) => wrap("kb-light", slab(box(x - 1.4, y - 5, 2.8, 7, 0.4), z, 2.2, "hi", { crease: "mid" }));
const leads = () => card("contact-bounce", [
  tube(curve([[SC.x + 14, FY + 0.6, SC.z + 4.2], [26.5, -17.6, LZ - 2], [29.4, -15.6, LZ + 2.4], [30.4, -13.2, LZ + 3.2]], 8), 0.7, { tone: "hi" }), clip(30.4, -9.6, LZ + LT),
].join(""));
const lead2 = () => card("contact-bounce", [
  tube(curve([[SC.x + 6, FY + 0.6, SC.z + 4.2], [SC.x + 2, FY + 2, 12], [-2, -19, UZ + 5], [-16, -20, UZ + 10], [-25, -17, UZ + 7], [-28, -13, UZ + UT + 1.2]], 8), 0.7, { tone: "hi" }),
].join(""));
const clip2 = () => card("contact-bounce", clip(-28, -9.8, UZ + UT));

// ---------- a worn bar ----------
function worn() {
  const X = -32, Y = 34, out = [slab(box(X - 15, Y - 8, 32, 16, 1.4), 0, 3, "hi", { steps: 4 }), wrap("ct-copper", slab(box(X - 12, Y - 6.4, 26, 12.8, 0.4), 3, 1.8, "hi", { crease: "hi" }))];
  const h = 3.1, z = 4.8, f = 1.75;
  out.push(roof(X - 9, X + 9, Y, z, h, RW, "ct-gold", f));
  // the flat rubbed on the ridge: nickel shows through, then the copper alloy
  const T = z + h, blob = (cx, cy, a, b, w) => poly(range(18, (i) => { const t = (i / 18) * 2 * Math.PI, q = 1 + w * Math.sin(3 * t + cx); return [cx + a * q * Math.cos(t), cy + b * q * Math.sin(t), T]; }), true);
  out.push(`<path class="ct-ni" d="${blob(X + 0.4, Y, 6, 1.4, 0.12)}"/>`, `<path class="ct-cu" d="${blob(X + 0.8, Y, 3.2, 0.85, 0.2)}"/>`, L(blob(X + 0.4, Y, 6, 1.4, 0.12) + blob(X + 0.8, Y, 3.2, 0.85, 0.2), { tone: "mid" }));
  // debris pushed aside
  for (const [x, y, r] of [[-4, 5.6, 0.6], [2, 5.9, 0.8], [6.4, 5.5, 0.5]]) out.push(wrap("ct-gold", slab(box(X + x, Y + y - r, r * 2, r, 0.1), 4.8, r, "mid", { crease: "none" })));
  return card("contact-wear", out.join(""));
}

// ---------- the touching point, enlarged again: two rough surfaces ----------
function rough() {
  const X0 = 9, X1 = 47, Y0 = 27, Y1 = 39, Z = 11.4, n = 27;
  const lo = [0.3, 0.9, 0.4, 1.7, 0.7, 2.6, 1.2, 0.4, 1.4, 0.6, 2.6, 1.3, 0.5, 1.5, 0.2, 1, 0.5, 1.8, 0.8, 2.6, 1, 0.3, 1.1, 0.5, 1.6, 0.4, 0.8];
  const up = [3.6, 4.2, 3.4, 4.4, 3.6, 2.6, 4, 4.6, 3.7, 4.3, 2.6, 3.8, 4.7, 3.9, 4.4, 3.5, 4.6, 3.8, 4.2, 2.6, 3.9, 4.5, 3.6, 4.4, 3.8, 4.6, 3.9];
  const x = (i) => X0 + (i * (X1 - X0)) / (n - 1), z = (v) => Z - 2.6 + v;
  const low = [[X0, 3], ...lo.map((v, i) => [x(i), z(v)]), [X1, 3]], high = [[X0, 20], [X1, 20], ...[...up].map((v, i) => [x(i), z(v)]).reverse()];
  const gilt = (pts, d) => [...pts, ...[...pts].reverse().map(([a, b]) => [a, b + d])];
  const out = [slab(box(X0 - 3, Y0 - 2, X1 - X0 + 6, Y1 - Y0 + 4, 1.4), 0, 3, "hi", { steps: 4 })];
  const lp = lo.map((v, i) => [x(i), z(v)]), upp = up.map((v, i) => [x(i), z(v)]);
  out.push(wrap("ct-copper", extY(low, Y0, Y1, { crease: "faint" })), face("au", gilt(lp, -1.5), Y1), face("ni", gilt(lp.map(([a, b]) => [a, b - 1.5]), -1), Y1), L(xz(low, Y1), { tone: "hi" }));
  out.push(wrap("ct-copper", extY(high, Y0, Y1, { crease: "faint" })), face("au", gilt(upp, 1.5), Y1), face("ni", gilt(upp.map(([a, b]) => [a, b + 1.5]), 1), Y1), L(xz(high, Y1), { tone: "hi" }));
  // the current squeezes through the three summits that touch
  const peaks = [5, 10, 19].map(x), flow = [];
  for (const p of peaks) for (const s of [-2, 0, 2]) flow.push(poly([[p + s * 1.5, Y1, 20], [p + s * 1.2, Y1, 16], [p + s * 0.45, Y1, 13], [p, Y1, Z], [p + s * 0.45, Y1, 9.6], [p + s * 1.2, Y1, 6.6], [p + s * 1.5, Y1, 3]]));
  out.push(`<path class="ct-flow" d="${flow.join("")}"/>`);
  return card("gold-crosspoint", out.join(""));
}
// a speck of dust pushed off the ridge
const dust = () => slab({ x: 15, y: 5, w: 2.6, d: 2.2, r: 0.8 }, LZ + LT, 1.7, "mid", { steps: 1, bevel: 0.5 });

// ---------- assemble ----------
const POSES = [0, 1.2, 2.6, 5.5];
const poses = POSES.map((u, i) => `<g data-pose="${i}"${i ? ' display="none"' : ""}>${upper(u)}</g>`).join("");
const BODY = [bench(), scope(), lead2(), post(), lower(), leads(), dust(), card("gold-crosspoint", roof(-11, 11, 0, LZ + LT, R, RW)), poses, postTop(), clip2(), worn(), rough()];

const C = [0, 0, ZC];
const PATHS = {
  k11: [[-34, 0, UZ + UT], [-19, 0, UZ + UT], [-7, 0, UZ + 1], C, [6, 0, ZC], C, C],
  k12: TRACE.map(([u, v]) => scr(u, v)),
  k13: [[-35, 11, UZ + 1], [-19, 11, UZ + 1], [-17, 0, UZ + 1], [-2, 0, UZ + 1], C, [0, 8, LZ + LT], [20, 9, LZ + LT], [37, 9, LZ + LT]],
  k14: [[-43, 34, 5], [-41, 34, 7.9], [-32, 34, 7.9], [-23, 34, 7.9]],
};
write({
  file: "contact", fig: "Fig 3", title: "À l'endroit où les métaux se touchent",
  label: "Les deux lames de contact, très agrandies et couchées sur un banc d'essai. La lame du haut est coupée devant sa barre dorée triangulaire, dont la pointe touche l'arête de la barre du bas, posée en travers. Derrière, un oscilloscope relié aux deux lames montre une tension qui oscille puis se stabilise. Devant, à gauche, une barre usée ; à droite, un bloc en coupe où deux surfaces rugueuses se touchent par trois sommets.",
  caption: "Les deux lames de la figure précédente, couchées à plat et très agrandies. La lame du haut est coupée : on voit l'or, le nickel et l'alliage de cuivre. À droite, le point de contact grossi encore une fois. L'épaisseur des couches et la hauteur des rebonds sont exagérées ; l'oscilloscope n'est pas à l'échelle.",
  body: [`<g class="kb ct">`, ...BODY, `</g>`],
  paths: PATHS,
  readouts: { k11: "quelques µm de contact réel", k12: "≈ 1 ms de rebonds", k13: "≈ 60 µA", k14: "50 à 100 millions d'appuis" },
  holds: { k11: 1.6, k12: 1.8, k13: 1.2, k14: 1.4 },
  anchors: { "contact-leaves": [-26, 6, UZ + UT], "gold-crosspoint": [30, 39, 16], "contact-bounce": scr(0.4, 0.8), "contact-wear": [-32, 34, 7.9] },
  extraLive: `
const poses = [...svg.querySelectorAll('[data-pose]')], trace = svg.querySelector('.ct-trace');
let shown = 0;
const pose = (n) => { if (n === shown) return; shown = n; poses.forEach((g, i) => { if (i === n) g.removeAttribute('display'); else g.setAttribute('display', 'none'); }); };
const TRACE = ${JSON.stringify(TRACE)};
function phaseShow() { pose(0); trace.style.strokeDasharray = ''; }
function phaseFrame({ index, d, total, calm }) {
  const t = Math.max(0, Math.min(1, d / (total || 1)));
  if (calm) { pose(0); return; }
  if (index === 0) pose(t < 0.12 ? 3 : t < 0.2 ? 2 : t < 0.28 ? 1 : 0);
  else if (index === 1) {
    // the leaf follows the trace: low is closed, high is open
    const u = 0.04 + t * 0.92; let v = 0.8;
    for (const [a, b] of TRACE) { if (a > u) break; v = b; }
    pose(v < 0.5 ? 0 : u < 0.2 ? 3 : u < 0.36 ? 2 : 1);
  } else pose(0);
}
`,
  extraCss: `<style>${CSS}
.hwf-figure .ct-copper .iso-top{fill:color-mix(in srgb,var(--anatomy-top) 74%,var(--anatomy-hi))}
.hwf-figure .ct-copper .iso-shade[data-shade]{fill:color-mix(in srgb,var(--anatomy-shade-3) 50%,var(--anatomy-top))}
.hwf-figure .ct-g0{fill:color-mix(in srgb,var(--anatomy-mid) 70%,var(--anatomy-top))}
.hwf-figure .ct-g1{fill:color-mix(in srgb,var(--anatomy-mid) 55%,var(--anatomy-top))}
.hwf-figure .ct-g2{fill:color-mix(in srgb,var(--anatomy-mid) 60%,var(--anatomy-hi))}
.hwf-figure .ct-g3{fill:color-mix(in srgb,var(--anatomy-mid) 35%,var(--anatomy-hi))}
.hwf-figure .ct-gold .iso-top,.hwf-figure .ct-gold .iso-shade[data-shade]{fill:color-mix(in srgb,var(--anatomy-mid) 60%,var(--anatomy-hi))}
.hwf-figure .ct-au{fill:color-mix(in srgb,var(--anatomy-mid) 30%,var(--anatomy-hi))}
.hwf-figure .ct-ni{fill:var(--anatomy-lo)}
.hwf-figure .ct-cu,.hwf-figure .ct-cut{fill:color-mix(in srgb,var(--anatomy-top) 60%,var(--anatomy-mid))}
.hwf-figure .ct-screen{fill:var(--anatomy-paper)}
.hwf-figure .ct-trace{fill:none;stroke:var(--anatomy-hi);stroke-width:1.6px;stroke-linejoin:round;stroke-linecap:round}
.hwf-figure .ct-flow{fill:none;stroke:var(--anatomy-hi);stroke-width:1px;stroke-linejoin:round;opacity:.75}
.hwf-figure .hwf-card[data-on] .ct-copper .iso-top{fill:color-mix(in srgb,var(--anatomy-lit-top) 82%,var(--anatomy-lit))}
.hwf-figure .hwf-card[data-on] .ct-copper .iso-shade[data-shade]{fill:var(--anatomy-lit-shade)}
.hwf-figure .hwf-card[data-on] .ct-g0,.hwf-figure .hwf-card[data-on] .ct-g1{fill:color-mix(in srgb,var(--anatomy-lit-top) 70%,var(--anatomy-lit))}
.hwf-figure .hwf-card[data-on] .ct-g2{fill:color-mix(in srgb,var(--anatomy-lit-top) 45%,var(--anatomy-lit))}
.hwf-figure .hwf-card[data-on] .ct-g3,.hwf-figure .hwf-card[data-on] .ct-au,.hwf-figure .hwf-card[data-on] .ct-gold .iso-top{fill:color-mix(in srgb,var(--anatomy-lit-top) 20%,var(--anatomy-lit))}
.hwf-figure .hwf-card[data-on] .ct-ni{fill:var(--anatomy-lit-shade)}
.hwf-figure .hwf-card[data-on] .ct-cu,.hwf-figure .hwf-card[data-on] .ct-cut{fill:var(--anatomy-lit-top)}
.hwf-figure .hwf-card[data-on] .ct-trace{stroke:var(--anatomy-lit);stroke-width:2px}
</style>`,
  en: {
    title: "Where the metals touch",
    label: "The two contact leaves, greatly enlarged and laid flat on a test bench. The upper leaf is cut in front of its triangular gold bar, whose tip touches the edge of the lower bar, set crosswise. Behind, an oscilloscope connected to both leaves shows a voltage that swings and then settles. In front, on the left, a worn bar; on the right, a block in section where two rough surfaces touch at three summits.",
    caption: "The two leaves of the previous figure, laid flat and greatly enlarged. The upper one is cut: gold, nickel and copper alloy can be seen. On the right, the point of contact enlarged once more. The thickness of the layers and the height of the bounces are exaggerated; the oscilloscope is not to scale.",
    readouts: { k11: "a few µm of real contact", k12: "≈ 1 ms of bouncing", k13: "≈ 60 µA", k14: "50 to 100 million presses" },
  },
});
