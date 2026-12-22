// Phase « La lumière et le bureau » (m06–m10) of the mouse page journey, framed by ../journey.mjs.
// The object: the bottom of the mouse sawn through the middle of its window, standing on the desk.
// From bottom to top: the desk, the two feet, the base and its window, the clear moulding that is both
// light guide and lens, the board, and the package with its two dies: the infrared diode and the sensor.
// On the right, a millimetre gauge; then the patch of desk the lens sees, enlarged five times, and a pane
// of glass. Heights and angles are true: 10 world units = 1 mm; the beam is 18 degrees above the desk.
import { journey } from "../journey.mjs";
import { scene } from "./lib/common.mjs";

const J = await journey({
  page: "mouse", phase: "light",
  fit: [[-116, 30, -14], [-116, -52, 98], [184, 46, -14], [184, -62, 6], [30, -44, 100]],
  azimuth: 62, elevation: 27, width: 760, height: 500, pad: 14,
});
const { k, P, L, D, poly, card, write, range, wrap, box, slab, top, outline, area, onX, onY, extY, mesh, smooth, picture, relief, edge, hullOf, CSS } = scene(J);

const T = Math.tan((18.4 * Math.PI) / 180), X0 = -60; // the beam's slope; the diode's axis
const zAt = (x, x1 = 0) => (x1 - x) * T; // height of the central ray before it lands at x1
const lift = (svg) => `<g data-lift>${svg}</g>`;
const cut = (pts, y0 = -26, o = {}) => extY(pts, y0, 0, { face: "cut", ...o });
const rect = (x0, x1, z0, z1) => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];

// ---------- the desk ----------
const desk = () => {
  const p = box(-116, -56, 300, 104, 5), o = [`<path class="iso-halo" d="${k.haloOf(p, -14, 0, P)}"/>`, slab(p, -14, 14, "hi", { bevel: 0.8 })];
  // the grain of the wood, cut by the front edge
  o.push(L(range(11, (i) => top(range(31, (j) => [-114 + j * 9.9, -52 + i * 9.4 + 1.6 * Math.sin(j * 0.55 + i * 1.7) + 1.1 * Math.sin(j * 0.21 + i)]), 0)).join(""), { tone: "lo" }));
  return card("desk-texture", o.join(""));
};
// the square the lens sees: 36 × 36 pixels of 30 µm, at true size, inside the pool of light
const spot = () => card("desk-texture", `<path class="li-pool" data-pool d="${poly(k.circleRing(0, 0, 1, 36).map(([x, y]) => [x * 12, y * 9, 0.05]), true)}"/>` + picture([-5.4, -5.4], 36, 0.3, 0.1) + edge(outline(box(-5.4, -5.4, 10.8, 10.8), 0.12)));

// ---------- the mouse, cut ----------
const foot = (x, w) => card("mouse-feet", wrap("kb-light", cut(rect(x, x + w, 0, 7), -44)));
const base = () => [
  card("mouse-shell", extY(rect(-36, 20, 7, 27), -46, -30)),
  card("mouse-shell", cut([[-108, 7], [-36, 7], [-36, 27], [-72, 27], [-72, 31], [-76, 31], [-76, 27], [-108, 27]], -46)),
];
const baseRight = () => card("mouse-shell", cut([[20, 7], [62, 7], [62, 27], [30, 27], [30, 31], [26, 31], [26, 27], [20, 27]], -46));
// the clear moulding: dome, column, slanted wall, foot of the guide; then the flange that carries the lens
const G = [[X0 - 7, 54], [X0 - 7, 20 + 7 * 1.387], [X0 + 5, 13.1], [X0 + 33, 4.6], [X0 + 37.4, 18], [X0 + 8, 28], [X0 + 7, 54]];
const dome = range(9, (i) => { const a = (i / 8) * Math.PI; return [X0 + 7 * Math.cos(a), 54 + 4.4 * Math.sin(a)]; });
const guide = () => card("light-guide", `<g class="li-clear">${extY([...G.slice(1, 6), ...dome], -13, 0)}</g>`);
const R = 10, F0 = 42;
function lens() {
  const o = [], prof = (t) => 6 * (1 - t * t) + 0.8; // half thickness across the radius
  // the flange behind and beside the lens
  o.push(`<g class="li-clear">${extY(rect(X0 + 7, -R, 40.6, 43.4), -18, 0)}${extY([[R, 40.6], [R + 9, 40.6], [R + 9, 27], [R + 13, 27], [R + 13, 43.4], [R, 43.4]], -18, 0)}</g>`);
  const cap = (s) => smooth((i, j) => { const a = Math.PI + (i / 24) * Math.PI, t = j / 8; return [R * t * Math.cos(a), R * t * Math.sin(a), F0 + s * prof(t)]; }, 24, 8);
  o.push(`<g class="li-lens">${cap(1)}</g>`);
  const face = [...range(21, (i) => { const t = -1 + i / 10; return [R * t, 0, F0 + prof(Math.abs(t))]; }), ...range(21, (i) => { const t = 1 - i / 10; return [R * t, 0, F0 - prof(Math.abs(t))]; })];
  o.push(`<path class="li-face" d="${poly(face, true)}"/>`, edge(poly(face, true)));
  return card("imaging-lens", o.join(""));
}
const board = () => [
  card("mouse-board", wrap("kb-board", extY(rect(-76, 18, 62, 67), -46, -28))),
  card("mouse-board", wrap("kb-board", cut(rect(-108, -76, 62, 67), -46))),
];
const boardRight = () => card("mouse-board", wrap("kb-board", cut(rect(18, 62, 62, 67), -46)) + [28, 38, 48].map((x) => wrap("kb-metal", slab(box(x, -20, 5, 10, 0.3), 67, 4, "hi", { crease: "lo" }))).join(""));
// the package: two rooms open downwards, one die in each
function pack() {
  const y0 = -30, o = [], z0 = 68, z1 = 95;
  const ring = [[-80, z0], [X0 - 9, z0], [X0 - 9, 86], [X0 + 9, 86], [X0 + 9, z0], [-13, z0], [-13, 90], [13, 90], [13, z0], [24, z0], [24, z1], [-80, z1]];
  // the inside of the two rooms, then the cut section over it
  for (const [a, b, h] of [[X0 - 9, X0 + 9, 86], [-13, 13, 90]]) o.push(area("deep", onY(-14, a, b, z0, h)), `<path class="iso-shade" data-shade="2" d="${poly([[a, -14, z0], [a, 0, z0], [a, 0, h], [a, -14, h]], true)}"/>`, L(onY(-14, a, b, z0, h), { tone: "lo" }));
  o.push(extY(ring, y0, 0, { face: "cut" }));
  // the lid of the sensor's room, with its pinhole
  o.push(wrap("kb-dark", cut(rect(-13, -1.6, 70, 72), -14) + cut(rect(1.6, 13, 70, 72), -14)));
  return card("sensor-chip", o.join("") + wrap("kb-metal", cut(rect(-9.5, 9.5, 84.6, 87.6), -12)) + `<path class="kb-hi" d="${onY(0.05, -5.4, 5.4, 84.2, 85.4)}"/>` + wrap("kb-gold", L(poly([[-9, 0, 86], [-12, 0, 88.8]]) + poly([[9, 0, 86], [12, 0, 88.8]]), { tone: "hi" })) + L(top([[-70, -20], [-40, -20]], z1) + top([[-70, -15], [-52, -15]], z1) + k.ring(18, -25, 2, z1, P, 16), { tone: "mid" }));
}
const led = () => card("light-source", wrap("kb-light", cut([[X0 - 6, 86], [X0 - 4, 80.4], [X0 + 4, 80.4], [X0 + 6, 86]], -10)) + `<path class="kb-hi" d="${onY(0.05, X0 - 2, X0 + 2, 79, 81)}"/>` + wrap("kb-metal", cut(rect(X0 - 2, X0 + 2, 79, 81.6), -4)));

// ---------- light ----------
// from the diode down to the slanted wall, along the guide, out onto the desk
const beamIn = [[X0 - 2, 79], [X0 - 5, 57.6], [X0 - 3.4, 24.7], [X0 + 3.4, 15.3], [X0 + 5, 57.6], [X0 + 2, 79]];
const beamGuide = [[X0 - 3.4, 24.7], [X0 + 3.4, 15.3], [X0 + 33.6, 6], [X0 + 37, 16.2]];
const beamOut = (h) => [[X0 + 33.6, 6 + h], [X0 + 37, 16.2 + h], [10.5 + h / T, 0], [-10 + h / T, 0]]; // h: how far the mouse is lifted
const flat = (pts, cls, y = 0.1) => `<path class="${cls}" d="${poly(pts.map(([x, z]) => [x, y, z]), true)}"/>`;
const beams = () => card("light-source", flat(beamIn, "li-beam")) + card("grazing-light", flat(beamGuide, "li-beam") + `<g data-beam="0">${flat(beamOut(0), "li-beam")}</g>`);
const beamUp = () => card("grazing-light lift-off", `<g data-beam="1" display="none">${flat(beamOut(20), "li-beam")}</g>`);
// what the lens gathers: one sharp point per grain, or a blurred patch when the desk is out of reach
const image = () => card("imaging-lens", `<g data-beam="0">${flat([[-5.4, 0.2], [5.4, 0.2], [9, F0 - 1], [-9, F0 - 1]], "li-ray")}</g><g data-beam="1" display="none">${flat([[-9.2, 0.2], [9.2, 0.2], [5.4, 20], [9, F0 + 19], [-9, F0 + 19], [-5.4, 20]], "li-ray")}</g>`);
const imageUp = () => card("imaging-lens", flat([[-9, F0 + 1], [9, F0 + 1], [1.6, 71], [5.4, 84.2], [-5.4, 84.2], [-1.6, 71]], "li-ray") + L(poly([[-5.4, 0.12, 0.2], [0, 0.12, F0], [5.4, 0.12, 84.2]]) + poly([[5.4, 0.12, 0.2], [0, 0.12, F0], [-5.4, 0.12, 84.2]]), { tone: "hi" }));

// ---------- the gauge: one step per millimetre ----------
function gauge() {
  const o = [], x = 66;
  for (const i of [3, 2, 1, 0]) o.push(slab(box(x, -40 + (3 - i) * 5, 13, 5, 0.2), 0, i * 10 + 10, "hi", { crease: "mid" }));
  return card("lift-off", o.join(""));
}
// ---------- the patch of desk, five times larger, and a pane of glass ----------
const PX = [104, -54], PS = 1.72;
const patch = () => card("desk-texture", slab(box(PX[0] - 4, PX[1] - 4, 36 * PS + 8, 36 * PS + 8, 2), 0, 4, "hi", { steps: 3 }) + relief(PX, 36, PS, 9, 9, { step: 0.75, base: 4 }));
const arrows = () => card("grazing-light", range(4, (i) => { const y = PX[1] + 8 + i * 15; return `<path class="li-arrow" d="${poly([[PX[0] - 18, y, 26 - 4 * T], [PX[0] + 10, y, 26 - 32 * T]])}${poly([[PX[0] + 4, y - 2.4, 26 - 26 * T + 0.6], [PX[0] + 10, y, 26 - 32 * T], [PX[0] + 4, y + 2.4, 26 - 26 * T + 0.6]])}"/>`; }).join(""));
function pane() {
  const p = box(106, 20, 62, 20, 1), y = 40.1, o = [`<g class="li-clear">${slab(p, 0, 12, "hi", { steps: 3 })}</g>`];
  // light: in at a slant, most of it through, a little off the mirror-flat top and away
  const s = 0.55;
  o.push(`<path class="li-arrow" d="${poly([[112, 30, 12 + 24 * s], [136, 30, 12], [164, 30, 12 + 28 * s]])}${poly([[158, 28, 12 + 21 * s], [164, 30, 12 + 28 * s], [156.6, 32, 12 + 24 * s]])}"/>`);
  o.push(`<path class="li-arrow li-soft" d="${poly([[136, 30, 12], [150, 40, 2]])}"/>`);
  o.push(area("hole", ""), D([[121, 30], [127, 25], [146, 34], [155, 27]].map(([a, b]) => J.at([a, b, 12])), { size: 0.9, tone: "hi" }));
  return card("glass-surface", o.join(""));
}

const BODY = [
  desk(), spot(), patch(), arrows(),
  lift([foot(-104, 22), ...base(), foot(36, 22), baseRight()].join("")),
  gauge(), beamUp(),
  image(),
  lift([guide(), lens(), ...board(), boardRight(), pack(), led(), beams(), imageUp()].join("")),
  pane(),
];
write({
  file: "light", fig: "Fig 2", title: "La lumière et le bureau",
  label: "Le bas d'une souris, scié en son milieu et posé sur un bureau. Au-dessus du trou du fond se trouve une pièce de plastique transparent, à la fois guide de lumière et lentille, puis la carte électronique, puis un boîtier noir contenant deux puces. La lumière de la diode descend dans le guide, se réfléchit sur une paroi inclinée et arrive presque à plat sur le bureau. La lentille renvoie l'image du bureau vers le capteur. À droite, une cale à quatre marches d'un millimètre, le petit carré observé agrandi avec ses reliefs, et une plaque de verre.",
  caption: "Une coupe à l'échelle : la lentille est à environ 4 mm du bureau, le repère de sa monture à 2,4 mm, le capteur au-dessus de 8 mm. Le faisceau arrive à 18 degrés. La cale compte 1, 2, 3 et 4 mm. Le carré de bureau vu par la puce, 1,1 mm de côté, est refait à droite presque six fois plus grand, avec un relief exagéré.",
  body: [`<g class="kb li">`, ...BODY, `</g>`],
  paths: {
    m06: [[X0, 0, 86], [X0, 0, 79], [X0, 0, 58], [X0, 0, 20]],
    m07: [[X0, 0, 58], [X0, 0, 20], [X0 + 35, 0, 11], [0, 0, 0.2]],
    m08: [[PX[0] - 22, PX[1] + 38, 26], [PX[0] + 14, PX[1] + 38, 26 - 36 * T], ...range(12, (i) => [PX[0] + 14 + i * 4, PX[1] + 38, 16 + 3 * Math.sin(i * 1.3)])],
    m09: [[-5.4, 0, 0.2], [0, 0, F0], [5.4, 0, 84.2], [5.4, 0, 84.2, "hide"], [5.4, 0, 0.2, "hide"], [5.4, 0, 0.2], [0, 0, F0], [-5.4, 0, 84.2]],
    m10: [[X0 + 35, 0, 31], [51 + 10, 0, 0.2], [61, 0, 0.2, "hide"], [112, 30, 25, "hide"], [112, 30, 25], [136, 30, 12], [164, 30, 27]],
  },
  readouts: { m06: "850 nm · allumée 20 µs sur 100", m07: "18° au-dessus du bureau", m08: "des reliefs de 5 à 500 µm", m09: "image à l'échelle 1 · 2,4 mm", m10: "2 mm plus haut : 6 mm à côté" },
  holds: { m07: 1.2, m10: 1.6 },
  anchors: {
    "light-source": [X0, 0, 80], "sensor-chip": [6, -14, 95], "light-guide": [X0 + 24, 0, 14], "grazing-light": [PX[0] - 16, PX[1] + 23, 25], "desk-texture": [PX[0] + 36, PX[1] + 30, 22],
    "imaging-lens": [0, 0, F0 + 2], "lift-off": [72, -38, 40], "glass-surface": [160, 30, 12],
  },
  extraLive: `
const lifts = [...svg.querySelectorAll('[data-lift]')], beams = [...svg.querySelectorAll('[data-beam]')], pools = [...svg.querySelectorAll('[data-pool]')];
const up = axisVector(P, [0, 0, 1]);
function raise(h) {
  lifts.forEach((el) => el.setAttribute('transform', h ? 'translate(' + (up[0] * h).toFixed(2) + ' ' + (up[1] * h).toFixed(2) + ')' : ''));
  beams.forEach((el) => { const far = el.dataset.beam === '1', show = far ? h > 19.5 : h < 0.5; if (show) el.removeAttribute('display'); else el.setAttribute('display', 'none'); });
  pools.forEach((el) => el.setAttribute('opacity', h > 0.5 ? 0.15 : 1));
}
function phaseShow(index) { raise(index === 4 ? 20 : 0); }
function phaseFrame({ index, d, total, calm }) { if (index !== 4) return; const t = calm ? 1 : Math.max(0, Math.min(1, (d / (total || 1)) * 3)); raise(20 * t * t * (3 - 2 * t)); }
`,
  extraCss: `<style>${CSS}
.hwf-figure .li-clear .iso-top,.hwf-figure .li-clear .iso-shade{fill:var(--anatomy-mid);fill-opacity:.3}
.hwf-figure .li-clear .iso-top{fill:var(--anatomy-mid);fill-opacity:.55}
.hwf-figure .li-lens{opacity:.8}
.hwf-figure .li-face{fill:var(--anatomy-hi);fill-opacity:.4}
.hwf-figure .li-beam{fill:var(--anatomy-hi);opacity:.34}
.hwf-figure .li-ray{fill:var(--anatomy-hi);opacity:.16}
.hwf-figure .li-pool{fill:var(--anatomy-hi);fill-opacity:.4}
.hwf-figure .li-arrow{fill:none;stroke:var(--anatomy-hi);stroke-width:1.3px;stroke-linejoin:round;stroke-linecap:round}
.hwf-figure .li-soft{opacity:.5}
.hwf-figure .hwf-card[data-on] .li-clear .iso-top,.hwf-figure .hwf-card[data-on] .li-clear .iso-shade{fill:var(--anatomy-lit);fill-opacity:.42}
.hwf-figure .hwf-card[data-on] .li-face,.hwf-figure .hwf-card[data-on] .li-pool{fill:var(--anatomy-lit);fill-opacity:.6}
.hwf-figure .hwf-card[data-on] .li-beam{fill:var(--anatomy-lit);opacity:.6}
.hwf-figure .hwf-card[data-on] .li-ray{fill:var(--anatomy-lit);opacity:.4}
.hwf-figure .hwf-card[data-on] .li-arrow{stroke:var(--anatomy-lit)}
</style>`,
  en: {
    title: "The light and the desk",
    label: "The bottom of a mouse, sawn through the middle and standing on a desk. Above the hole in the base sits a piece of clear plastic, both light guide and lens, then the circuit board, then a dark package with two chips inside. The diode's light goes down into the guide, reflects off a slanted wall and reaches the desk almost flat. The lens sends the image of the desk up to the sensor. On the right, a gauge with four steps of one millimetre, the small square being watched, enlarged with its relief, and a pane of glass.",
    caption: "A cutaway to scale: the lens is about 4 mm above the desk, the reference of its mount 2.4 mm, the sensor more than 8 mm. The beam comes in at 18 degrees. The gauge counts 1, 2, 3 and 4 mm. The square of desk the chip sees, 1.1 mm across, is remade on the right almost six times larger, with its relief exaggerated.",
    readouts: { m06: "850 nm · lit for 20 µs out of 100", m07: "18° above the desk", m08: "relief from 5 to 500 µm", m09: "1:1 image · 2.4 mm", m10: "2 mm higher: 6 mm off target" },
  },
});
