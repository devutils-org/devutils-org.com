// Phase « La puce photo » (m11–m15) of the mouse page journey, framed by ../journey.mjs.
// The object: the sensor's package, turned over and with its lid off. In the small room, the infrared
// diode in its reflector; in the large one, the chip, with its square of 36 × 36 pixels, the converters
// at its foot, two image memories and the comparison circuits. On the right, four pixels cut out of the
// array and enlarged. In front, a strip of successive pictures and the same picture exposed three ways.
// 1 world unit = 20 µm on the package; the pixels on the right are 24 times larger.
import { journey } from "../journey.mjs";
import { scene } from "./lib/common.mjs";

const J = await journey({
  page: "mouse", phase: "sensor",
  fit: [[-124, 100, -6], [-124, -86, 0], [186, 100, -6], [186, -86, 0], [-90, -80, 30], [130, -60, 78]],
  azimuth: 62, elevation: 36, width: 760, height: 460, pad: 12,
});
const { k, P, at, L, D, poly, card, write, range, wrap, box, slab, cyl, top, outline, area, onX, onY, extY, curve, tube, picture, edge, smooth, CSS } = scene(J);

const G = 4; // top of the bench
const bench = () => { const p = box(-124, -86, 310, 186, 6); return `<path class="iso-halo" d="${k.haloOf(p, -6, G, P)}"/>${slab(p, -6, 6 + G, "hi", { bevel: 0.8 })}${L(outline(k.insetPlan(p, 3), G), { tone: "lo" })}`; };

// ---------- the package ----------
const PK = { x: -112, y: -78, w: 190, d: 112, r: 3 }, H = 26, FL = G + 16; // floor of the two rooms
const ROOM = box(-62, -70, 132, 96, 4), CUP = box(-105, -52, 32, 56, 4);
function pack() {
  const o = [], z = G + H;
  // pins folded up along the near side, eight of them, and their heels on the far side
  o.push(range(8, (i) => wrap("kb-metal", slab(box(-104 + i * 23, PK.y - 4, 9, 6, 0.6), G + 8, 5, "hi"))).join(""));
  o.push(slab(PK, G, H, "hi", { bevel: 0.8 }));
  for (const [r, cls] of [[ROOM, "deep"], [CUP, "deep"]]) {
    const mouth = outline(r, z), id = `se-${r === ROOM ? "a" : "b"}`;
    o.push(`<clipPath id="${id}"><path d="${mouth}"/></clipPath>`, area("hole", mouth), `<g clip-path="url(#${id})">${area("rim", outline(r, FL))}<path class="iso-shade" data-shade="2" d="${poly([[r.x, r.y, FL], [r.x + r.w, r.y, FL], [r.x + r.w, r.y, z], [r.x, r.y, z]], true)}"/><path class="iso-shade" data-shade="1" d="${poly([[r.x, r.y, FL], [r.x, r.y + r.d, FL], [r.x, r.y + r.d, z], [r.x, r.y, z]], true)}"/>${L(outline(r, FL), { tone: "lo" })}</g>`, L(mouth, { tone: "hi" }), L(outline(k.insetPlan(r, -2.4), z), { tone: "lo" }));
  }
  o.push(range(8, (i) => wrap("kb-metal", slab(box(-104 + i * 23, PK.y + PK.d, 9, 7, 0.6), G + 8, 3, "hi") + slab(box(-104 + i * 23, PK.y + PK.d + 5, 9, 2.4, 0.6), G, 9, "hi"))).join(""));
  o.push(L(k.ring(PK.x + 8, PK.y + PK.d - 9, 3, z, P, 18), { tone: "mid" }));
  return card("sensor-chip", o.join(""));
}
// the diode: a small die at the bottom of a shining cup
const led = () => {
  const c = [-89, -24], o = [];
  o.push(wrap("kb-metal", smooth((i, j) => { const a = (i / 36) * 2 * Math.PI, r = 5 + 8.4 * (j / 6), z = FL + 0.2 + 5 * (j / 6) ** 1.6; return [c[0] + r * Math.cos(a), c[1] + r * Math.sin(a), z]; }, 36, 6)));
  o.push(area("pad", k.ring(c[0], c[1], 5, FL + 0.3, P, 24)), L(k.ring(c[0], c[1], 13.4, FL + 5.2, P, 36), { tone: "hi" }));
  o.push(`<path class="se-glow" data-glow d="${k.ring(c[0], c[1], 11.5, FL + 4, P, 32)}"/>`, wrap("kb-light", slab(box(c[0] - 2.6, c[1] - 2.6, 5.2, 5.2, 0.4), FL + 0.4, 2.4, "hi")), L(poly(curve([[c[0], c[1], FL + 3], [c[0] + 2, c[1] + 6, FL + 9], [c[0] + 2, c[1] + 17, FL + 1]], 8)), { tone: "hi" }), area("gold", outline(box(c[0], c[1] + 15, 4, 4, 0.5), FL + 0.1)));
  return card("light-source", o.join(""));
};

// ---------- the chip ----------
const DIE = box(-50, -60, 108, 76, 1), DZ = FL + 6, AR = [-42, -52], S = 1.5; // 54 units of array = 1.08 mm
function die() {
  const o = [slab(DIE, FL, 6, "hi", { bevel: 0.5 }), L(outline(k.insetPlan(DIE, 2.2), DZ), { tone: "lo" })];
  // pads along the two long sides, wires down to the package
  const pads = [], w = [];
  for (let i = 0; i < 8; i++) for (const s of [0, 1]) {
    const x = -44 + i * 13.4, y = s ? 11.6 : -58.6, y2 = s ? 22 : -67;
    pads.push(outline(box(x, y, 3, 3, 0.2), DZ + 0.05));
    if (s) w.push(poly(curve([[x + 1.5, y + 1.5, DZ], [x + 1.5, y + 5, DZ + 4.4], [x + 1.5, y2, FL + 1]], 6)));
    else w.push(poly(curve([[x + 1.5, y + 1.5, DZ], [x + 1.5, y - 3, DZ + 4], [x + 1.5, y2, FL + 1]], 6)));
  }
  // comparison circuits: rows of small standard cells
  const b = box(18, -22, 34, 28, 0.6);
  o.push(area("mid", outline(b, DZ + 0.02)), L(outline(b, DZ + 0.02), { tone: "mid" }));
  o.push(area("pad", range(9, (r) => range(7, (c) => { const x = b.x + 1.4 + c * 4.6, wd = 1.4 + ((r * 7 + c * 5) % 5) * 0.62; return top([[x, b.y + 1.4 + r * 3], [x + wd, b.y + 1.4 + r * 3], [x + wd, b.y + 3.2 + r * 3], [x, b.y + 3.2 + r * 3]], DZ + 0.04, true); }).join("")).join("")));
  o.push(area("gold", pads.join("")), L(pads.join(""), { tone: "mid" }), L(w.join(""), { tone: "hi" }));
  return card("sensor-chip", o.join(""));
}
const array = () => card("pixel-array", area("pad", outline(box(AR[0] - 2, AR[1] - 2, 58, 58, 0.4), DZ + 0.03)) + picture(AR, 36, S, DZ + 0.06) + edge(outline(box(AR[0], AR[1], 54, 54), DZ + 0.07)) + area("mid", range(18, (i) => outline(box(AR[0] - 5.4, AR[1] + 0.4 + i * 3, 2.6, 2.2), DZ + 0.05)).join("")) + `<path class="se-pick" d="${outline(box(AR[0] + 33 * S, AR[1] + 16 * S, 2 * S, 2 * S), DZ + 0.1)}"/>`);
// converters: one narrow column per two columns of pixels
const memory = () => {
  const o = [area("mid", outline(box(AR[0] - 1, AR[1] + 57.6, 56, 5.4, 0.3), DZ + 0.03)), area("gold", range(18, (i) => outline(box(AR[0] + 0.6 + i * 3, AR[1] + 58.4, 1.6, 3.8), DZ + 0.05)).join(""))];
  for (const [i, x] of [[0, 18.4], [1, 37.4]]) {
    o.push(area("pad", outline(box(x - 0.8, -52.8, 16.8, 17.6, 0.4), DZ + 0.03)), picture([x, -52], 36, 0.42, DZ + 0.06, { dx: i / 3 }), edge(outline(box(x, -52, 15.12, 15.12), DZ + 0.07), "hi"), area("mid", range(12, (n) => outline(box(x + 0.4 + n * 1.26, -34, 0.8, 5), DZ + 0.05)).join("")));
  }
  return card("frame-memory", o.join(""));
};
// ---------- four pixels, cut out and enlarged ----------
const Q = [94, -48], W = 36, B = G + 2, SI = B + 30, OX = SI + 6; // corner, side of a pixel, layers
function pixels() {
  const o = [], x0 = Q[0], y0 = Q[1], x1 = x0 + 2 * W, y1 = y0 + 2 * W;
  o.push(slab(box(x0 - 4, y0 - 4, 2 * W + 8, 2 * W + 8, 2), G, 2, "hi", { steps: 3 }));
  o.push(slab(box(x0, y0, 2 * W, 2 * W, 0), B, 30, "hi", { crease: "mid" }));
  // wells and the zone where the electric field collects electrons, on the two cut faces
  const well = (a, d, r) => [[a, 0], [a + W - 14, 0], [a + W - 14 - r, -d], [a + r, -d]];
  const onF = (pts, y) => poly(pts.map(([a, z]) => [x0 + a, y, SI + z]), true), onR = (pts) => poly(pts.map(([a, z]) => [x1 + 0.03, y0 + a, SI + z]), true);
  for (const i of [0, 1]) {
    o.push(area("zone", onF(well(3 + i * W, 19, 5).map(([a, z], n) => [a + (n < 1 || n > 2 ? -2 : 2), z]), y1 + 0.03) + onR(well(3 + i * W, 19, 5).map(([a, z], n) => [a + (n < 1 || n > 2 ? -2 : 2), z]))));
    o.push(area("gold", onF(well(3 + i * W, 8, 2.4), y1 + 0.04) + onR(well(3 + i * W, 8, 2.4))), L(onF(well(3 + i * W, 8, 2.4), y1 + 0.05) + onR(well(3 + i * W, 8, 2.4)), { tone: "hi" }));
  }
  // clear oxide above the silicon, then the metal: a screen around each window, row and column wires
  o.push(`<g class="se-clear">${slab(box(x0, y0, 2 * W, 2 * W, 0), SI, 6, "hi")}</g>`, area("mid", outline(box(x0, y0, 2 * W, 2 * W, 0), SI + 0.05)));
  const V = [0.34, 0.72, 0.5, 0.94]; // what each of the four windows receives
  for (const [i, j, n] of [[0, 0, 0], [1, 0, 1], [0, 1, 2], [1, 1, 3]]) {
    const x = x0 + i * W, y = y0 + j * W, win = outline(box(x + 3, y + 3, W - 14, W - 14, 3), SI + 0.1);
    o.push(`<path class="se-win" style="--v:${V[n]}" d="${win}"/>`, L(win, { tone: "hi" }));
    // three transistors beside the window
    for (const t of [0, 1, 2]) o.push(wrap("kb-metal", slab(box(x + W - 8.6, y + 5 + t * 8.4, 5.4, 4, 0.3), SI + 0.2, 1.8, "hi", { crease: "lo" })));
  }
  for (const i of [0, 1]) o.push(wrap("kb-metal", slab(box(x0, y0 + i * W + W - 8, 2 * W, 2.6, 0), OX, 1.4, "hi", { crease: "lo" })));
  for (const i of [0, 1]) o.push(wrap("kb-light", slab(box(x0 + i * W + W - 3.4, y0, 2.2, 2 * W, 0), OX + 1.4, 1.4, "hi", { crease: "lo" })));
  return o.join("");
}
// light coming down, electrons gathering
function photons() {
  const o = [], z = OX;
  for (const [i, j, n] of [[0, 0, 1], [1, 0, 3], [0, 1, 2], [1, 1, 4]]) for (let t = 0; t < n; t++) {
    const x = Q[0] + i * W + 8 + (t % 2) * 10, y = Q[1] + j * W + 8 + Math.floor(t / 2) * 9, a = 66 + (t % 3) * 5;
    o.push(poly([...range(12, (q) => [x + 0.9 * Math.sin(q * 1.57), y, a - q * ((a - z - 4) / 11)]), [x, y, z + 1]]), poly([[x - 1.6, y, z + 4.4], [x, y, z + 1], [x + 1.6, y, z + 4.4]]));
  }
  const e = range(16, (n) => [Q[0] + 7 + (n % 8) * 2.1 + (n >= 8 ? W : 0), Q[1] + 2 * W + 0.1, SI - 3 - ((n * 7) % 5) * (n >= 8 ? 2.6 : 3.4)]);
  return `<path class="se-ray" d="${o.join("")}"/>` + D(e.map(at), { size: 1, tone: "hi" });
}
const enlarged = () => card("photodiode", pixels() + photons());

// ---------- in front: successive pictures, and three exposures ----------
const FY = 58, FT = 28;
function film() {
  const p = box(-112, FY - 5, 158, FT + 10, 2), o = [slab(p, G, 2, "hi", { steps: 3 })], z = G + 2;
  for (let i = 0; i < 5; i++) o.push(`<g data-frame="${i}">${picture([-108 + i * 31, FY], 20, 1.36, z + 0.05, { dx: i / 3, x0: 6, y0: 8 })}</g>`, edge(outline(box(-108 + i * 31, FY, 27.2, 27.2), z + 0.08), "hi"));
  const h = range(26, (i) => outline(box(-108 + i * 6, FY - 3.4, 2.4, 1.6, 0), z + 0.02) + outline(box(-108 + i * 6, FY + FT + 1.2, 2.4, 1.6, 0), z + 0.02)).join("");
  o.push(area("hole", h));
  return card("frame-rate", o.join(""));
}
function exposures() {
  const x0 = 74, o = [slab(box(x0 - 5, FY - 5, 102, FT + 10, 2), G, 2, "hi", { steps: 3 })], z = G + 2;
  [[0.42, -0.05], [1, 0], [1.2, 0.42]].forEach(([gain, lift], i) => {
    o.push(picture([x0 + i * 32.4, FY], 20, 1.36, z + 0.05, { x0: 6, y0: 8, gain, lift }), edge(outline(box(x0 + i * 32.4, FY, 27.2, 27.2), z + 0.08), "hi"));
    // how long the shutter stayed open
    o.push(area("gold", outline(box(x0 + i * 32.4, FY + FT + 0.8, [4, 12, 27.2][i], 2, 0), z + 0.02)));
  });
  return card("auto-exposure", o.join(""));
}

const c = (i, j) => [AR[0] + (i + 0.5) * S, AR[1] + (j + 0.5) * S, DZ + 0.2];
write({
  file: "sensor", fig: "Fig 3", title: "La puce photo",
  label: "Le boîtier du capteur retourné, sans son couvercle. Dans une petite chambre, une diode au fond d'un réflecteur brillant. Dans la grande, une puce de silicium tenue par des fils d'or : un carré de pixels où l'on reconnaît une image du bureau, une rangée de convertisseurs, deux petites mémoires qui contiennent chacune une image, et des circuits de calcul. À droite, quatre pixels découpés et très agrandis : la lumière traverse une fenêtre et libère des électrons dans le silicium. Devant, une bande de cinq images successives, et la même image trop sombre, bien exposée et trop claire.",
  caption: "Le boîtier ouvert, à l'échelle : le carré de pixels mesure 1,1 mm. Les quatre pixels de droite sont agrandis 24 fois de plus. Devant, cinq images prises à 100 µs d'intervalle : le motif s'y décale d'un tiers de pixel à chaque fois. À côté, trois durées de pose de la même image.",
  body: [`<g class="kb se">`, bench(), pack(), `<g clip-path="url(#se-b)">${led()}</g>`, `<g clip-path="url(#se-a)">${die()}${array()}${memory()}</g>`, enlarged(), film(), exposures(), `</g>`],
  paths: {
    m11: [[AR[0], AR[1], DZ + 0.2], [AR[0] + 54, AR[1], DZ + 0.2], [AR[0] + 54, AR[1] + 54, DZ + 0.2], [AR[0], AR[1] + 54, DZ + 0.2], [AR[0], AR[1], DZ + 0.2]],
    m12: [[Q[0] + W + 14, Q[1] + 2 * W + 0.1, 70], [Q[0] + W + 14, Q[1] + 2 * W + 0.1, SI - 16], [Q[0] + W + 12, Q[1] + 2 * W + 0.1, SI - 4]],
    m13: [[-89, -24, FL + 4], [-89, -24, 46], [-89, -24, 46, "hide"], [-94, FY + 14, G + 2.2, "hide"], ...range(5, (i) => [-94 + i * 31, FY + 14, G + 2.2])],
    m14: [...range(3, (i) => [88 + i * 32.4, FY + 14, G + 2.2]), [88 + 32.4, FY + 14, G + 2.2]],
    m15: [c(20, 12), [c(20, 12)[0], AR[1] + 60, DZ + 0.2], [14, AR[1] + 60, DZ + 0.2], [14, -31, DZ + 0.2], [45, -31, DZ + 0.2], [45, -44, DZ + 0.2]],
  },
  readouts: { m11: "36 × 36 = 1 296 pixels", m12: "20 µs · ≈ 40 000 photons", m13: "1 image toutes les 100 µs", m14: "trop court · juste · trop long", m15: "1 296 valeurs ≈ 1,3 Ko" },
  holds: { m12: 1.2, m13: 1.2 },
  anchors: {
    "sensor-chip": [60, 30, G + H], "pixel-array": [AR[0] + 20, AR[1] + 14, DZ], photodiode: [Q[0] + W + 14, Q[1] + 14, OX], "frame-rate": [22, FY + 6, G + 2], "light-source": [-89, -24, FL + 4], "auto-exposure": [120, FY + 6, G + 2], "frame-memory": [45, -46, DZ],
  },
  extraLive: `
const glow = svg.querySelector('[data-glow]'), frames = [...svg.querySelectorAll('[data-frame]')];
const flash = (on) => glow && glow.toggleAttribute('data-lit', on), mark = (n) => frames.forEach((el, i) => el.setAttribute('opacity', n < 0 || i <= n ? 1 : 0.25));
function phaseShow() { flash(false); mark(-1); }
function phaseFrame({ index, d, total, calm }) {
  if (index !== 2) return;
  if (calm) { flash(true); mark(-1); return; }
  const t = Math.max(0, Math.min(1, d / (total || 1))) * 5; flash(t % 1 < 0.2 || t >= 5); mark(Math.min(4, Math.floor(t)));
}
`,
  extraCss: `<style>${CSS}
.hwf-figure .kb-rim{fill:var(--anatomy-shade-2)}
.hwf-figure .kb-zone{fill:var(--anatomy-mid);fill-opacity:.35}
.hwf-figure .se-clear .iso-top{fill:var(--anatomy-mid);fill-opacity:.18}
.hwf-figure .se-clear .iso-shade{fill:var(--anatomy-shade-3);fill-opacity:1}
.hwf-figure .se-win{fill:color-mix(in srgb,var(--anatomy-hi) calc(var(--v) * 100%),var(--anatomy-face))}
.hwf-figure .se-ray{fill:none;stroke:var(--anatomy-hi);stroke-width:.9px;stroke-linejoin:round;stroke-linecap:round}
.hwf-figure .se-pick{fill:none;stroke:var(--anatomy-hi);stroke-width:1.6px}
.hwf-figure .se-glow{fill:var(--anatomy-hi);opacity:.18;transition:opacity .08s}
.hwf-figure .se-glow[data-lit]{opacity:.8}
.hwf-figure .hwf-card[data-on] .kb-rim{fill:var(--anatomy-lit-shade)}
.hwf-figure .hwf-card[data-on] .kb-zone{fill:var(--anatomy-lit);fill-opacity:.4}
.hwf-figure .hwf-card[data-on] .se-win{fill:color-mix(in srgb,var(--anatomy-lit) calc(var(--v) * 100%),var(--anatomy-lit-shade))}
.hwf-figure .hwf-card[data-on] .se-ray,.hwf-figure .hwf-card[data-on] .se-pick{stroke:var(--anatomy-lit)}
.hwf-figure .hwf-card[data-on] .se-glow{fill:var(--anatomy-lit)}
</style>`,
  en: {
    title: "The camera chip",
    label: "The sensor's package turned over, with its lid off. In a small room, a diode at the bottom of a shiny reflector. In the large one, a silicon chip held by gold wires: a square of pixels in which an image of the desk can be made out, a row of converters, two small memories each holding an image, and calculation circuits. On the right, four pixels cut out and greatly enlarged: light passes through a window and frees electrons in the silicon. In front, a strip of five successive images, and the same image too dark, well exposed and too bright.",
    caption: "The open package, to scale: the square of pixels is 1.1 mm across. The four pixels on the right are enlarged 24 times more. In front, five images taken 100 µs apart: the pattern shifts by a third of a pixel each time. Beside them, three exposure times of the same image.",
    readouts: { m11: "36 × 36 = 1,296 pixels", m12: "20 µs · ≈ 40,000 photons", m13: "1 image every 100 µs", m14: "too short · right · too long", m15: "1,296 values ≈ 1.3 kB" },
  },
});
