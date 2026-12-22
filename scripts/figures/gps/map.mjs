// Phase « Du calcul à la carte » (g21–g24) of the GPS page journey, drawn with the anatomy skill, framed by ../journey.mjs.
// The scene: a phone lying flat, its map standing up out of the screen: streets, a park, a river, buildings with
// their windows. In the street, the blue dot and its circle; four arcs, one per satellite, that cross on it, and the
// same four before the clock is corrected, dotted; a satellite hidden by a building, and its wave coming back off the
// façade opposite; a trail of steps and a Wi-Fi access point; the route laid on the street; the sky view of a GPS app.
// x: up the phone; y: toward the viewer. The street of the dot runs along y.
import { journey } from "../journey.mjs";
import { tools, CSS } from "./parts/kit.js";

const PH = { x: 0, y: 0, w: 390, d: 196, r: 24 }, SC = { x: 8, y: 8, w: 374, d: 180, r: 17 };
const J = await journey({ page: "gps", phase: "map", fit: [[4, 4, 0], [386, 8, 0], [386, 192, -12], [6, 192, -12], [160, 30, 74], [285, 118, 172]], azimuth: 60, elevation: 47, height: 570, pad: 14 });
const { k, P, at, L, D, poly, card, S } = J;
const T = tools(J);
const { range, g, slab, cyl, onX, onY, onZ, fill, line, plan, tube, paint, box } = T;

const DOT = [208, 118, 0];
// ---------- the phone and the flat map ----------
const clipped = (d) => `<g clip-path="url(#gp-screen)">${d}</g>`;
function ground() {
  const out = [`<defs><clipPath id="gp-screen"><path d="${k.planOutline(SC, 0, P, 8)}"/></clipPath></defs>`, `<path class="iso-halo" d="${k.haloOf(PH, -12, 10, P)}"/>`];
  out.push(g("metal", slab(PH, -12, 11.4, "hi", { r: 24, steps: 12, bevel: 1.6 })), L(k.sideSeam(PH, -4, P, 12), { tone: "lo" }));
  // side keys
  out.push(g("metal", S(k.extrude([[236, 196], [276, 196], [276, 198.4], [236, 198.4]], -8, 4, P), { tone: "hi" })), g("metal", S(k.extrude([[292, 196], [312, 196], [312, 198.4], [292, 198.4]], -8, 4, P), { tone: "hi" })));
  out.push(`<path class="gp-land" d="${k.planOutline(SC, 0, P, 8)}"/>`);
  const m = [];
  m.push(fill("river", poly([[8, 60, 0], [40, 52, 0], [64, 34, 0], [78, 8, 0], [118, 8, 0], [100, 42, 0], [66, 72, 0], [8, 88, 0]], true)));
  m.push(fill("park", onZ(0, 262, 20, 340, 74)), fill("park", onZ(0, 24, 142, 82, 180)));
  // streets, pavements first
  const road = (a, b, w) => { const dx = b[0] - a[0], dy = b[1] - a[1], n = Math.hypot(dx, dy), u = [(-dy / n) * w, (dx / n) * w]; return poly([[a[0] + u[0], a[1] + u[1], 0], [b[0] + u[0], b[1] + u[1], 0], [b[0] - u[0], b[1] - u[1], 0], [a[0] - u[0], a[1] - u[1], 0]], true); };
  const net = [[[208, 0], [208, 200], 20], [[0, 118], [186, 84], 9], [[226, 84], [390, 84], 9], [[110, 0], [132, 200], 7], [[340, 0], [340, 200], 7], [[118, 162], [188, 162], 7], [[228, 156], [390, 156], 7]];
  m.push(net.map(([a, b, w]) => fill("road", road(a, b, w))).join(""));
  m.push(`<path class="gp-dash" d="${net.map(([a, b]) => line([a, b], 0)).join("")}"/>`);
  out.push(clipped(m.join("")));
  out.push(L(k.planOutline(SC, 0, P, 8), { tone: "mid" }));
  out.push(fill("void", k.ring(368, 98, 4.4, 0.2, P, 24)), L(k.ring(368, 98, 4.4, 0.2, P, 24), { tone: "mid" }), fill("lite", onZ(0.3, 15, 74, 18, 122)));
  return out.join("");
}
// ---------- buildings ----------
const it = [], put = (x, y, w, d, h, svg, ids = "") => it.push(box(x, y, 0, w, d, h, card(ids, svg)));
function house(x, y, w, d, h, ids = "", more = "") {
  const nx = Math.max(1, Math.round(w / 8)), ny = Math.max(1, Math.round(d / 8)), nz = Math.max(1, Math.floor((h - 3) / 9)), sx = w / nx, sy = d / ny;
  const lit = (a, b, c) => (a * 7 + b * 5 + c * 3 + x) % 5 === 0, win = { lit: [], dim: [] };
  for (let c = 0; c < nz; c++) { const z0 = 4 + c * 9, z1 = z0 + 5; range(nx, (i) => win[lit(i, c, 1) ? "lit" : "dim"].push(onY(y + d, x + (i + 0.25) * sx, z0, x + (i + 0.75) * sx, z1))); range(ny, (i) => win[lit(i, c, 2) ? "lit" : "dim"].push(onX(x + w, y + (i + 0.25) * sy, z0, y + (i + 0.75) * sy, z1))); }
  const roof = w > 24 && d > 20 ? g("wall", slab(plan(x + w * 0.3, y + d * 0.25, w * 0.28, d * 0.3), h, 3.5, "mid", { r: 0 })) : "";
  put(x, y, w, d, h + 4, g("wall", slab(plan(x, y, w, d), 0, h, "hi", { r: 0, crease: "mid" })) + L(k.planOutline(k.insetPlan(plan(x, y, w, d), 1.6), h, P, 0), { tone: "lo" }) + fill("dim", win.dim.join("")) + fill("glow", win.lit.join("")) + roof + more, ids);
}
house(142, 98, 46, 46, 62, "multipath");      // the façade that reflects
house(230, 98, 36, 42, 50, "multipath");      // the one that hides the satellite
house(140, 20, 44, 26, 26); house(142, 50, 42, 26, 34); house(230, 20, 24, 50, 22);
house(356, 20, 20, 50, 20); house(286, 98, 42, 20, 26); house(286, 124, 42, 18, 18); house(354, 100, 22, 40, 16);
house(72, 124, 40, 28, 18); house(90, 86, 24, 12, 15); 
house(142, 174, 40, 12, 12); house(94, 174, 24, 12, 10); house(232, 170, 46, 14, 11); house(290, 170, 40, 14, 9);
house(56, 88, 24, 10, 10);
const real = it.filter((b) => b);
// trees of the park
const tree = (x, y) => put(x - 4, y - 4, 8, 8, 14, tube([[x, y, 0], [x, y, 5]], 1.4, "gold") + `<circle class="gp-tree" cx="${at([x, y, 9])[0].toFixed(1)}" cy="${at([x, y, 9])[1].toFixed(1)}" r="5.6"/>`);
for (const [x, y] of [[272, 30], [288, 26], [306, 34], [324, 28], [280, 48], [300, 54], [320, 50], [276, 66], [312, 67], [34, 172], [50, 168], [68, 174], [60, 154]]) tree(x, y);
// the access point, on its shop roof at the corner of the street
const AP = [252, 176];
it.push({ ...box(AP[0] - 9, AP[1] - 5, 11, 18, 10, 20, card("network-location", g("soft2", slab(plan(AP[0] - 9, AP[1] - 5, 18, 10, 2), 15, 3.6, "hi")) + tube([[AP[0] - 7, AP[1] - 3, 18], [AP[0] - 10, AP[1] - 3, 31]], 1.6, "metal") + tube([[AP[0] + 7, AP[1] - 3, 18], [AP[0] + 10, AP[1] - 3, 31]], 1.6, "metal") + D(range(3, (i) => at([AP[0] - 4 + i * 4, AP[1] + 5, 16.8])), { size: 0.9, tone: "hi" }))) });
const near = (b) => b; void near; void real;

// ---------- on the street ----------
const RAW = [178, 160];
function street() {
  const out = [];
  // the route, then the trail of steps
  out.push(card("map-matching", `<g clip-path="url(#gp-screen)"><path class="gp-route" d="${line([[208, 196], [208, 118], [208, 84]], 0.4)}${line([[226, 84], [340, 84], [340, 8]], 0.4)}${line([[208, 84], [226, 84]], 0.4)}"/></g>`));
  out.push(card("sensor-fusion", fill("foot", range(9, (i) => { const y = 184 - i * 6.2, x = 194 + (i % 2 ? 3 : -3), e = range(12, (j) => { const a = (j / 12) * 6.283; return [x + 1.7 * Math.cos(a), y + 3 * Math.sin(a), 0.5]; }); return poly(e, true); }).join(""))));
  return out.join("");
}
function dot() {
  const out = [];
  // accuracy circle, dot
  const [cx, cy] = at([DOT[0], DOT[1], 0.6]);
  out.push(card("blue-dot", `<path class="gp-acc2" d="${k.ring(DOT[0], DOT[1], 18, 0.6, P, 48)}"/>` + `<circle class="gp-dot0" cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="8"/><circle class="gp-dot" cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="5.8"/>`));
  return out.join("");
}
// ---------- the four arcs: bearing of each satellite, wide circles seen from close by ----------
const AZ = [38, 122, 205, 318].map((a) => (a * Math.PI) / 180), ZA = 0.8, LEN = 62;
const arc = (a, off) => range(17, (i) => { const s = ((i - 8) / 8) * LEN, b = off - (s * s) / 900; return [DOT[0] + Math.cos(a) * b - Math.sin(a) * s, DOT[1] + Math.sin(a) * b + Math.cos(a) * s, ZA]; });
const BIAS = 17;
function arcs() {
  return card("receiver-clock-bias", AZ.map((a) => `<path class="gp-late" d="${poly(arc(a, -BIAS))}"/>`).join("")) +
    card("position-fix", AZ.map((a, i) => `<path class="gp-arc" data-arc="${i}" d="${poly(arc(a, 0))}"/>`).join(""));
}
const shift = AZ.map((a) => { const o = at([0, 0, 0]), q = at([-BIAS * Math.cos(a), -BIAS * Math.sin(a), 0]); return [q[0] - o[0], q[1] - o[1]]; });
// ---------- the sky view of a GPS app, at the foot of the screen ----------
const SKY = [48, 28];
function skyview() {
  const [x, y] = SKY, R = 17, z = 0.7;
  const c = [44, 34]; void c;
  return card("geometry", `<path class="gp-panel" d="${k.ring(x, y, R + 4, z, P, 40)}"/>` + L([R, R * 0.66, R * 0.33].map((r) => k.ring(x, y, r, z, P, 40)).join("") + line([[x - R, y], [x + R, y]], z) + line([[x, y - R], [x, y + R]], z), { tone: "mid" }) +
    AZ.map((a, i) => { const [u, v] = at([x + Math.cos(a) * R * [0.8, 0.45, 0.85, 0.62][i], y + Math.sin(a) * R * [0.8, 0.45, 0.85, 0.62][i], z]); return `<circle class="gp-sv" cx="${u.toFixed(1)}" cy="${v.toFixed(1)}" r="3"/>`; }).join(""));
}
// ---------- the reflected wave ----------
const TAN = 1.75, F = [188, 118, 20 * TAN], IN = [252, 118, F[2] + 64 * TAN], TOPZ = 54, STOP = [DOT[0] + TOPZ / TAN, 118, TOPZ], IN2 = [STOP[0] + (IN[2] - TOPZ) / TAN, 118, IN[2]];
function echo() {
  const [a, b] = at(STOP), m = [(IN[0] + IN2[0]) / 2 + 6, 118, IN[2] + 16], [u, v] = at(m), t = 0.6;
  const wing = (s) => `<g transform="translate(${u.toFixed(1)} ${v.toFixed(1)}) rotate(24)"><path class="gp-pv" d="M${s * 9} -5H${s * 27}V5H${s * 9}Z"/><path class="gp-pvl" d="M${s * 15} -5V5M${s * 21} -5V5M${s * 5} 0H${s * 9}"/></g>`; void t;
  return card("multipath l5-signal", `<path class="gp-ray" d="${poly([IN, F, [DOT[0], DOT[1], 1]])}"/>` + `<circle class="gp-ball" cx="${at(F)[0].toFixed(1)}" cy="${at(F)[1].toFixed(1)}" r="3"/>`) +
    card("multipath", `<path class="gp-block" d="${poly([IN2, STOP])}"/><path class="gp-stop" d="M${(a - 4.5).toFixed(1)} ${(b - 4.5).toFixed(1)}l9 9m0 -9l-9 9"/>`) +
    card("l5-signal", wing(-1) + wing(1) + `<rect class="gp-bus" x="${(u - 6).toFixed(1)}" y="${(v - 6).toFixed(1)}" width="12" height="12" rx="1.5" transform="rotate(24 ${u.toFixed(1)} ${v.toFixed(1)})"/>`);
}
const wifi = () => card("network-location", range(3, (i) => `<path class="gp-waveln" d="${k.pathOf(range(9, (j) => { const [x, y] = at([AP[0], AP[1], 30]), a = -Math.PI / 2 + ((j - 4) / 4) * 0.75, r = 7 + i * 6; return [x + r * Math.cos(a), y + r * Math.sin(a)]; }))}"/>`).join(""));

J.write({
  file: "map", fig: "Fig 5", title: "Du calcul à la carte",
  label: "Un téléphone posé à plat, dont la carte se dresse au-dessus de l'écran : des rues, un parc, une rivière, des immeubles et leurs fenêtres. Au milieu d'une rue, le point bleu et son cercle clair ; quatre arcs s'y croisent, et quatre autres, en pointillés, le manquent. Un rayon descend du ciel, frappe la façade de gauche et rebondit jusqu'au point. Des traces de pas suivent la rue, un tracé épais marque l'itinéraire, et une borne Wi-Fi est posée au coin. En bas de l'écran, un petit cadran montre la place des satellites dans le ciel.",
  caption: "Les arcs en pointillés sont ceux d'avant la correction de l'horloge. Leur décalage est réduit pour tenir dans le quartier : une erreur d'un millionième de seconde ferait déjà 300 mètres. La ville est imaginaire.",
  body: [ground(), street(), skyview(), arcs(), dot(), paint(it), wifi(), echo()],
  paths: {
    g21: [arc(AZ[3], 0)[0], arc(AZ[3], 0)[5], [DOT[0], DOT[1], 1]],
    g22: [IN, F, [DOT[0], DOT[1], 1]],
    g23: [[194, 184, 0.5], [194, 134, 0.5], [DOT[0], DOT[1], 1]],
    g24: [[208, 186, 0.4], [DOT[0], DOT[1], 1]],
  },
  readouts: { g21: "4 distances → x, y, z et l'heure", g22: "+ 30 m de trajet = + 100 ns", g23: "GPS 1 fois/s, capteurs ≈ 100 fois/s", g24: "cercle de 5 m : ≈ 68 %" },
  anchors: { "position-fix": arc(AZ[0], 0)[14], "receiver-clock-bias": arc(AZ[2], -BIAS)[3], geometry: [SKY[0], SKY[1], 1], multipath: F, "l5-signal": [232, 118, F[2] + 44 * TAN], "sensor-fusion": [194, 168, 0.5], "network-location": [AP[0], AP[1], 20], "map-matching": [290, 84, 0.4], "blue-dot": [DOT[0], DOT[1], 1] },
  extraLive: `
const ARCS = [...svg.querySelectorAll("[data-arc]")], SHIFT = ${JSON.stringify(shift.map((s) => s.map((n) => +n.toFixed(2))))};
let was = 0;
const move = (t) => { if (t === was) return; was = t; ARCS.forEach((a, i) => a.setAttribute("transform", "translate(" + (SHIFT[i][0] * t).toFixed(2) + " " + (SHIFT[i][1] * t).toFixed(2) + ")")); };
function phaseShow() { move(0); }
function phaseFrame({ index, d, calm }) { const u = Math.min(1, Math.max(0, (d - 0.5) / 2)); move(calm || index !== 0 ? 0 : 1 - u * u * (3 - 2 * u)); }
`,
  extraCss: CSS + `
.gp-land{fill:color-mix(in srgb,var(--anatomy-shade-3) 45%,var(--anatomy-faint))}
.gp-road{fill:var(--anatomy-lo)}
.gp-dash{fill:none;stroke:var(--anatomy-mid);stroke-width:.7px;stroke-dasharray:4 5}
.gp-river{fill:#3f6a96}.gp-park{fill:#3f6f56}
.gp-tree{fill:#6aa583;stroke:#2f5542;stroke-width:.8px}
.gp-wall .iso-top{fill:color-mix(in srgb,var(--anatomy-mid) 70%,#c9b694)}
.gp-wall .iso-shade{fill:color-mix(in srgb,var(--anatomy-faint) 75%,#a08c6c)}
.gp-dim{fill:var(--anatomy-shade-1);opacity:.75}.gp-glow{fill:#ffe2a6}
.gp-soft2 .iso-top{fill:var(--anatomy-hi)}.gp-soft2 .iso-shade{fill:var(--anatomy-mid)}
.gp-route{fill:none;stroke:#7fb2ff;stroke-width:5px;stroke-linejoin:round;stroke-linecap:round;opacity:.85;transition:stroke .45s,opacity .45s}
.iso-svg .gp-route{vector-effect:none}
.gp-foot{fill:var(--anatomy-hi);opacity:.95;transition:fill .45s}
.gp-acc2{fill:#4d8dff;opacity:.38}
.gp-dot0{fill:#fff}.gp-dot{fill:#2f7bff}
.gp-arc{fill:none;stroke:#ffd48a;stroke-width:1.5px;transition:stroke .45s}
.gp-late{fill:none;stroke:#ffd48a;stroke-width:1.1px;stroke-dasharray:2 3.5;opacity:.75;transition:stroke .45s}
.gp-panel{fill:var(--anatomy-shade-0);stroke:var(--anatomy-mid);stroke-width:1px}
.gp-sv{fill:var(--anatomy-hi);transition:fill .45s}
.gp-ray{fill:none;stroke:var(--anatomy-hi);stroke-width:1.6px;stroke-linejoin:round;transition:stroke .45s}
.gp-block{fill:none;stroke:var(--anatomy-hi);stroke-width:1.2px;stroke-dasharray:3 4;transition:stroke .45s}
.gp-ball{fill:var(--anatomy-hi)}
.gp-stop{fill:none;stroke:#ff8f7a;stroke-width:2.4px;stroke-linecap:round}
.gp-pv{fill:#5f7fc4;stroke:var(--anatomy-hi);stroke-width:.8px}.gp-pvl{fill:none;stroke:var(--anatomy-hi);stroke-width:.8px}
.gp-bus{fill:#c9a560;stroke:var(--anatomy-hi);stroke-width:1px}
.gp-waveln{fill:none;stroke:var(--anatomy-hi);stroke-width:1.3px;stroke-linecap:round;transition:stroke .45s}
.hwf-card[data-on] .gp-arc,.hwf-card[data-on] .gp-late,.hwf-card[data-on] .gp-ray,.hwf-card[data-on] .gp-block,.hwf-card[data-on] .gp-waveln{stroke:var(--anatomy-lit);opacity:1}
.hwf-card[data-on] .gp-arc,.hwf-card[data-on] .gp-ray{stroke-width:2.2px}
.hwf-card[data-on] .gp-route{stroke:var(--anatomy-lit);opacity:1}
.hwf-card[data-on] .gp-foot,.hwf-card[data-on] .gp-sv,.hwf-card[data-on] .gp-ball{fill:var(--anatomy-lit);opacity:1}
.hwf-card[data-on] .gp-acc2{fill:var(--anatomy-lit);opacity:.45}
.hwf-card[data-on] .gp-pv{fill:var(--anatomy-lit-top)}
.hwf-card[data-on] .gp-dot{fill:#2f7bff}
.hwf-card[data-on] .gp-wall .iso-top{fill:color-mix(in srgb,var(--anatomy-lit) 35%,var(--anatomy-lit-top))}
.hwf-card[data-on] .gp-wall .iso-shade,.hwf-card[data-on] .gp-soft2 .iso-shade{fill:var(--anatomy-lit-shade)}
.hwf-card[data-on] .gp-soft2 .iso-top{fill:var(--anatomy-lit)}
`,
  en: {
    title: "From the sums to the map",
    label: "A phone lying flat, its map standing up above the screen: streets, a park, a river, buildings and their windows. In the middle of a street, the blue dot and its pale circle; four arcs cross on it, and four others, dotted, miss it. A ray comes down from the sky, hits the façade on the left and bounces to the dot. Footprints follow the street, a thick line marks the route, and a Wi-Fi access point sits on the corner. At the foot of the screen, a small dial shows where the satellites are in the sky.",
    caption: "The dotted arcs are the ones before the clock correction. Their offset is reduced to fit in the neighbourhood: an error of one millionth of a second would already make 300 metres. The town is imaginary.",
    readouts: { g21: "4 distances → x, y, z and the time", g22: "+ 30 m of path = + 100 ns", g23: "GPS once/s, sensors ≈ 100 times/s", g24: "5 m circle: ≈ 68 %" },
  },
});
