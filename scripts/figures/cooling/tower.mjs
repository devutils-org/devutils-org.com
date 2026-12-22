// Phase « La tour : du métal à l'air » (r16–r20) of the cooling page journey, framed by ../journey.mjs.
// The object: a tower cooler with fifty fins, its lower and upper fins whole, the middle ones cut back on one
// side to show the heat pipes that run through them. The fan is pulled away from the stack. Beside it: two
// thermometers in the air (before, after), two fins enlarged with the speed of the air between them, and
// the fan's bearing on its stand. 1 world unit = 1 mm; the air goes from the fan toward −x.
import { journey } from "../journey.mjs";
import { scene } from "../keyboard/lib/common.mjs";

const PL = { x: -74, y: -68, w: 190, d: 176, r: 6 };
const N = 50, F0 = 46, PITCH = 2.2, FT = 0.5, FX = 25, FY = 60, CUT = [13, 35], CY = 18;
const fz = (i) => F0 + i * PITCH, ZTOP = fz(N - 1) + FT;
const PX = Array.from({ length: 6 }, (_, i) => -16.5 + i * 6.6), legY = (i) => (i % 2 ? 42 : 29), PZ = 9, PR = 3;
const FAN = { x0: 62, x1: 87, z: F0 + 55, half: 60, r: 57 };

const J = await journey({
  page: "cooling", phase: "tower",
  fit: [[PL.x, PL.y + PL.d, -6], [PL.x + PL.w, PL.y + PL.d, -6], [PL.x + PL.w, PL.y, 0], [PL.x, PL.y, 0], [-FX, -FY, ZTOP + 8], [FAN.x0, -60, FAN.z + 60], [-FX, FY, ZTOP + 6]],
  azimuth: 42, elevation: 23, width: 760, height: 600, pad: 12,
});
const { k, P, at, L, D, poly, card, write, range, wrap, box, slab, cyl, top, outline, area, onX, onY, CSS } = scene(J);
const px = k.cameraOf(P).k;
const face = (X, pts, closed = true) => poly(pts.map(([y, z]) => [X, y, z]), closed);
const circX = (X, r, n = 72) => face(X, range(n, (i) => [r * Math.cos((i / n) * 2 * Math.PI), FAN.z + r * Math.sin((i / n) * 2 * Math.PI)]));

// ---------- plinth, base, pipes ----------
const plinth = () => `<path class="iso-halo" d="${k.haloOf(PL, -8, 3, P)}"/>` + slab(PL, -6, 6, "hi", { steps: 6, bevel: 0.7 }) + L(outline(k.insetPlan(PL, 4), 0, 6), { tone: "faint" });
function pipeStroke(pts) {
  const d = k.pathOf(pts.map(at)), w = 2 * PR * px, hl = k.pathOf(pts.map(at).map(([a, b]) => [a - w * 0.14, b]));
  return `<path class="to-pipe-edge" style="stroke-width:${w.toFixed(2)}px" d="${d}"/><path class="to-pipe" style="stroke-width:${(w - 1.4).toFixed(2)}px" d="${d}"/><path class="to-shine" style="stroke-width:${(w * 0.24).toFixed(2)}px" d="${hl}"/>`;
}
const leg = (i, s) => {
  const y1 = legY(i), R = 9;
  const pts = [[PX[i], s * 18, PZ], ...range(9, (j) => { const a = (j / 8) * (Math.PI / 2); return [PX[i], s * (y1 - R + R * Math.sin(a)), PZ + R - R * Math.cos(a)]; }), [PX[i], s * y1, F0 + 1]];
  return card("heat-pipe thermal-mass", pipeStroke(pts));
};
function base() {
  const out = [slab({ x: -24, y: -22, w: 48, d: 44, r: 2 }, 0, 3.4, "hi", { steps: 3 }), wrap("to-cu", slab({ x: -21, y: -20, w: 42, d: 40, r: 1 }, 3.4, 11.6, "hi", { bevel: 0.4 }))];
  out.push(wrap("kb-metal", slab({ x: -19, y: -17, w: 38, d: 34, r: 1.4 }, 15, 3, "hi", { bevel: 0.3 })));
  // mounting bar and its two sprung screws
  out.push(wrap("kb-metal", slab({ x: -40, y: -5, w: 80, d: 10, r: 4 }, 18, 2.6, "hi", { steps: 5 })));
  for (const x of [-35, 35]) out.push(wrap("kb-light", cyl(x, 0, 3.6, 20.6, 6, "hi", { steps: 24, inner: L(range(3, (j) => k.sideArc(x, 0, 3.6, 22 + j * 1.4, P, 16)).join(""), { tone: "lo" }) })));
  return card("thermal-mass", out.join(""));
}

// ---------- fins ----------
const fin = (i) => {
  const cut = i >= CUT[0] && i <= CUT[1], y1 = cut ? CY : FY;
  return wrap("to-fin", slab({ x: -FX, y: -FY, w: 2 * FX, d: FY + y1, r: 0.6 }, fz(i), FT, i === 0 || i === N - 1 || i === CUT[0] - 1 ? "hi" : "mid", { crease: "none", steps: 1 }));
};
const F = "fin-stack thermal-mass";
function stack() {
  const low = range(CUT[0], fin).join(""), mid = range(CUT[1] - CUT[0] + 1, (i) => fin(i + CUT[0])).join(""), high = range(N - CUT[1] - 1, (i) => fin(i + CUT[1] + 1)).join("");
  // the legs uncovered by the cut stand in front of the shortened fins
  const z0 = fz(CUT[0] - 1) + FT, z1 = fz(CUT[1] + 1);
  const holes = L(range(6, (i) => k.ring(PX[i], legY(i), PR + 1.1, z0, P, 20)).join(""), { tone: "hi" });
  const legs = [...range(6)].sort((a, b) => k.depthOf([PX[a], legY(a), 0], P) - k.depthOf([PX[b], legY(b), 0], P)).map((i) => wrap("to-leg", cyl(PX[i], legY(i), PR, z0, z1 - z0, "hi", { steps: 24, crease: "none" }))).join("");
  const tips = range(12, (n) => [PX[n % 6], (n < 6 ? -1 : 1) * legY(n % 6)]).sort((a, b) => k.depthOf([...a, 0], P) - k.depthOf([...b, 0], P)).map(([x, y]) => wrap("to-leg", cyl(x, y, PR, ZTOP, 3, "hi", { steps: 20, bevel: 0.4 }) + cyl(x, y, 1.1, ZTOP + 3, 2.4, "hi", { steps: 12 }))).join("");
  return card(F, low + holes) + card(F, mid) + card("heat-pipe thermal-mass", legs) + card(F, high) + card("heat-pipe thermal-mass", tips);
}

// ---------- fan ----------
const NB = 9, HUB = 20;
function bladePts(a) {
  // swept blade: the leading edge is nearer the reader than the trailing one
  const lead = [], trail = [];
  for (let j = 0; j <= 8; j++) { const t = j / 8, r = HUB + t * (FAN.r - 2.4 - HUB), s = 0.42 * t * t; lead.push([FAN.x1 - 5, r * Math.cos(a + s), FAN.z + r * Math.sin(a + s)]); trail.push([FAN.x1 - 17, r * Math.cos(a + s + 0.5 - 0.06 * t), FAN.z + r * Math.sin(a + s + 0.5 - 0.06 * t)]); }
  const R = FAN.r - 2.4, rim = [1, 2, 3, 4].map((j) => { const u = j / 5, q = a + 0.42 + u * 0.44; return [FAN.x1 - 5 - 12 * u, R * Math.cos(q), FAN.z + R * Math.sin(q)]; }); // the outer edge follows the ring
  return [...lead, ...rim, ...trail.reverse()];
}
function fanBack() {
  const X = FAN.x0, out = [];
  // four arms and the motor plate, at the outlet side
  for (const a of [0.5, 0.5 + Math.PI / 2, 0.5 + Math.PI, 0.5 + 1.5 * Math.PI]) {
    const c = Math.cos(a), s = Math.sin(a), n = 2;
    out.push(`<path class="iso-shade" data-shade="2" d="${face(X, [[15 * c - n * s, FAN.z + 15 * s + n * c], [57 * c - n * s, FAN.z + 57 * s + n * c], [57 * c + n * s, FAN.z + 57 * s - n * c], [15 * c + n * s, FAN.z + 15 * s - n * c]])}"/>`, L(face(X, [[15 * c - n * s, FAN.z + 15 * s + n * c], [57 * c - n * s, FAN.z + 57 * s + n * c]], false) + face(X, [[15 * c + n * s, FAN.z + 15 * s - n * c], [57 * c + n * s, FAN.z + 57 * s - n * c]], false), { tone: "mid" }));
  }
  return out.join("");
}
function fan() {
  const { x0, x1, z, half: h, r } = FAN, out = [];
  const sq = (X, q = h) => face(X, [[-q, z - q], [q, z - q], [q, z + q], [-q, z + q]]);
  out.push(fanBack());
  // inside of the ring: what shows between the front and the back circle
  out.push(`<clipPath id="to-ring"><path d="${circX(x1, r)}"/></clipPath><path class="to-duct" clip-path="url(#to-ring)" fill-rule="evenodd" d="${circX(x1, r + 1)}${circX(x0, r)}"/>`, `<g clip-path="url(#to-ring)">${L(circX(x0, r), { tone: "mid" })}</g>`);
  const blades = range(NB, (i) => `<path class="to-blade" data-blade="${i}" d="${poly(bladePts((i / NB) * 2 * Math.PI), true)}"/>`).join("");
  out.push(`<g data-wheel clip-path="url(#to-ring)">${blades}</g>`);
  // hub: a short cylinder along x, its cap toward the reader
  const cap = (X, q) => circX(X, q, 48);
  out.push(`<path class="to-duct" d="${cap(x1 - 16, HUB + 0.5)}"/>`, `<path class="to-hub" d="${cap(x1 - 4, HUB + 0.5)}"/>`, L(cap(x1 - 4, HUB + 0.5), { tone: "hi" }), L(cap(x1 - 4, HUB - 4), { tone: "lo" }));
  const frame = card("fan static-pressure", out.join(""));
  // the square frame, over the wheel: front with its round opening, top, near side
  const f = [`<path class="to-front" fill-rule="evenodd" d="${sq(x1)}${circX(x1, r)}"/>`, L(sq(x1) + circX(x1, r), { tone: "hi" })];
  const topF = poly([[x0, -h, z + h], [x1, -h, z + h], [x1, h, z + h], [x0, h, z + h]], true), side = onY(h, x0, x1, z - h, z + h);
  f.push(`<path class="iso-top" d="${topF}"/>`, L(topF, { tone: "hi" }), `<path class="to-side" d="${side}"/>`, L(side, { tone: "hi" }));
  for (const [a, b] of [[-52, -52], [52, -52], [52, 52], [-52, 52]]) { const c = (q) => face(x1, range(20, (i) => [a + q * Math.cos((i / 20) * 2 * Math.PI), z + b + q * Math.sin((i / 20) * 2 * Math.PI)])); f.push(area("hole", c(2.4)), L(c(2.4) + c(5), { tone: "mid" })); }
  // rails of the near side, rubber corners
  f.push(L(onY(h, x0 + 5, x1 - 5, z - h + 14, z + h - 14), { tone: "lo" }));
  return frame + card("fan static-pressure", f.join(""));
}

// ---------- air: streamlines before, between and after ----------
function air() {
  const ln = (x0, x1, y, z, w = 0) => { const p = range(17, (i) => { const t = i / 16; return [x0 + (x1 - x0) * t, y, z + w * Math.sin(t * 6.3)]; }); const [a, b] = p.slice(-2).map(at), u = Math.hypot(b[0] - a[0], b[1] - a[1]), dx = (b[0] - a[0]) / u, dy = (b[1] - a[1]) / u, s = 6; return k.pathOf(p.map(at)) + `M${(b[0] - s * dx - s * 0.55 * dy).toFixed(1)} ${(b[1] - s * dy + s * 0.55 * dx).toFixed(1)}L${b[0].toFixed(1)} ${b[1].toFixed(1)}L${(b[0] - s * dx + s * 0.55 * dy).toFixed(1)} ${(b[1] - s * dy - s * 0.55 * dx).toFixed(1)}`; };
  const out = [[22, 128], [44, 104], [22, 80], [44, 60]];
  return {
    after: card("air-warming", `<path class="to-air to-warm" d="${[[-36, 134], [-8, 120], [20, 128], [44, 108], [52, 86], [50, 64], [34, 142]].map(([y, z]) => ln(-FX - 3, -FX - 40, y, z, 1.6)).join("")}"/>`),
    before: card("air-warming", `<path class="to-air" d="${[[-40, 134], [40, 134], [-40, 70], [40, 70], [0, 148], [0, 56]].map(([y, z]) => ln(FAN.x1 + 40, FAN.x1 + 8, y, z)).join("")}"/>`),
    mid: card("air-warming static-pressure", `<path class="to-air" d="${out.map(([y, z]) => ln(FAN.x0 - 3, FX + 5, y, z)).join("")}"/>`),
  };
}

// ---------- thermometers ----------
function thermo(x, y, t) {
  const z = 5, H = 74, h = (v) => z + 9 + ((v - 15) / 25) * (H - 14), out = [];
  out.push(cyl(x, y, 8, 0, 2.4, "hi", { steps: 32, bevel: 0.3 }), wrap("kb-metal", cyl(x, y, 5, 2.4, 2.6, "hi", { steps: 28 })));
  // back plate with its scale, facing +x
  out.push(slab(box(x - 2.4, y - 6.5, 1.6, 13, 0.3), z, H + 4, "hi"));
  out.push(L(range(26, (i) => face(x - 0.8, [[4.6 + y - (i % 5 ? 1.8 : 3.4) + 1.6, h(15 + i)], [y + 6.2, h(15 + i)]], false)).join(""), { tone: "hi" }));
  const w = 1.5, tube = [[y - w, z + 5], [y + w, z + 5], [y + w, z + H], [y - w, z + H]];
  const bulb = face(x, range(24, (i) => [y + 3 * Math.cos((i / 24) * 6.2832), z + 5 + 3 * Math.sin((i / 24) * 6.2832)]));
  out.push(`<path class="to-glass" d="${face(x, tube)}"/>`, `<path class="to-red" d="${bulb}${face(x, [[y - w * 0.62, z + 6], [y + w * 0.62, z + 6], [y + w * 0.62, h(t)], [y - w * 0.62, h(t)]])}"/>`, L(face(x, tube) + bulb, { tone: "hi" }));
  return card("air-warming", out.join(""));
}

// ---------- two fins, enlarged, with the air between them ----------
const BL = { x0: -40, x1: 32, y0: 80, y1: 101, z0: 5, z1: 41, t: 4 };
function layer() {
  const { x0, x1, y0, y1, z0, z1, t } = BL, out = [];
  out.push(slab({ x: x0 - 3, y: y0 - 2, w: x1 - x0 + 6, d: y1 - y0 + 4, r: 2 }, 0, 2, "hi", { steps: 4 }));
  out.push(wrap("to-fin", slab(box(x0, y0, x1 - x0, y1 - y0, 0.2), 2, t, "hi")));
  // the air, in the plane of the near face: warm and slow against the metal, fast in the middle
  const a = 2 + t, b = z1, zone = (u, v) => onY(y1, x0, x1, u, v);
  out.push(`<path class="to-bl0" d="${zone(a, b)}"/>`);
  // the layer thickens from the front edge (x1) inward
  const lim = (s) => range(17, (i) => { const f = i / 16; return [x1 - f * (x1 - x0), y1, s > 0 ? a + 11 * Math.sqrt(f) : b - 11 * Math.sqrt(f)]; });
  out.push(`<path class="to-bl1" d="${poly([[x1, y1, a], ...lim(1), [x0, y1, a]], true)}${poly([[x1, y1, b], ...lim(-1), [x0, y1, b]], true)}"/>`);
  const prof = range(9, (i) => { const u = (i + 0.5) / 9, z = a + u * (b - a), v = 4 * u * (1 - u); return { z, v }; });
  for (const X of [x1 - 14, x1 - 46]) {
    const w = (v) => 25 * Math.min(1, X === x1 - 14 ? v * 1.9 : v);
    out.push(L(prof.map(({ z, v }) => poly([[X, y1, z], [X - w(v), y1, z]]) + poly([[X - w(v) + 2, y1, z + 1.1], [X - w(v), y1, z], [X - w(v) + 2, y1, z - 1.1]])).join("") + poly([[X, y1, a], [X, y1, b]]), { tone: "hi" }));
  }
  out.push(wrap("kb-metal", slab(box(x1 - 3, y0, 3, 3, 0.1), a, b - a, "hi", { crease: "none" })));
  out.push(wrap("to-fin", slab(box(x0, y0, x1 - x0, y1 - y0, 0.2), z1, t, "hi")));
  return card("boundary-layer", out.join(""));
}

// ---------- the bearing, on its stand ----------
function bearing() {
  const x = 84, y = 88, out = [];
  out.push(cyl(x, y, 13, 0, 3, "hi", { steps: 44, bevel: 0.4 }));
  const zig = range(9, (j) => { const a = ((-48 + j * 22) * Math.PI) / 180, r = 7.6, p = (u, z) => [x + r * Math.cos(u), y + r * Math.sin(u), z]; return poly([p(a - 0.14, 7), p(a + 0.12, 13), p(a - 0.14, 19)]); }).join("");
  out.push(wrap("to-cu", cyl(x, y, 7.6, 3, 20, "hi", { steps: 40, inner: L(zig, { tone: "hi" }) })));
  out.push(`<path class="kb-cut" d="${k.ring(x, y, 7.6, 23, P, 40)}"/>`, area("hole", k.ring(x, y, 3.9, 23, P, 32)), wrap("kb-light", cyl(x, y, 3.2, 23, 15, "hi", { steps: 30, bevel: 0.3 })));
  return card("fan-bearing", out.join(""));
}

const A = air(), T1 = [-64, 92], T2 = [104, -52];
const BODY = [
  plinth(), A.after, ...range(6, (i) => leg(i, -1)), base(), ...range(6, (i) => leg(i, 1)), stack(), thermo(...T1, 31), layer(), A.mid, fan(), thermo(...T2, 24), A.before, bearing(),
];
write({
  file: "tower", fig: "Fig 4", title: "La tour",
  label: "Un refroidisseur en tour. Cinquante ailettes d'aluminium sont empilées au-dessus d'une base de cuivre ; celles du milieu sont coupées d'un côté et découvrent six caloducs qui les traversent. Le ventilateur, écarté de l'empilement, montre ses neuf pales. Des flèches d'air y entrent et ressortent derrière. Deux thermomètres mesurent l'air avant et après. Devant, deux ailettes agrandies avec la vitesse de l'air entre elles, et le palier du ventilateur sur un socle.",
  caption: "Le ventilateur touche normalement les ailettes ; il est écarté ici de 4 cm. Le thermomètre de droite marque 24 °C, celui de gauche 31 °C. Devant à gauche, l'espace entre deux ailettes est grossi une vingtaine de fois : les flèches les plus longues sont l'air le plus rapide, et la zone teintée est la couche lente, qui s'épaissit depuis le bord.",
  body: [`<g class="kb to">`, ...BODY, `</g>`],
  paths: {
    r16: [[PX[5], 20, PZ], [PX[5], 42, PZ + 9], [PX[5], 42, 90], [PX[5], 42, fz(36)], [FX, FY, fz(40)]],
    r17: [[BL.x0 + 30, BL.y1, BL.z0], [BL.x0 + 30, BL.y1, BL.z0 + 12], [BL.x0 + 22, BL.y1, BL.z0 + 18], [BL.x0 - 12, BL.y1, BL.z0 + 18]],
    r18: [[FAN.x1 + 40, 20, 130], [FAN.x1, 20, 130], [FAN.x0, 22, 128], [FX, 22, 128]],
    r19: [[...T2, 60], [FAN.x1, 0, 150], [FX, 40, 150], [-FX, 50, 150], [-64, 92, 62]],
    r20: [[0, 0, 5], [PX[4], 29, PZ + 6], [PX[4], 29, 90], [PX[4], 29, 125], [0, 0, ZTOP]],
  },
  readouts: { r16: "0,6 m² ÷ 2,57 cm² ≈ 2 300", r17: "36 °C · air à 27,5 °C", r18: "20 tours/s · 15 L/s", r19: "24 → 31 °C", r20: "≈ 400 J/°C · 3 à 4 min" },
  holds: { r17: 1.4, r19: 1.4, r20: 1.4 },
  anchors: {
    "fin-stack": [-FX + 8, FY, fz(42)], "heat-pipe": [PX[5], 42, 94], "boundary-layer": [BL.x0 + 20, BL.y1, BL.z1 + 4], fan: [FAN.x1, 34, FAN.z + 46],
    "static-pressure": [FX + 10, 22, 128], "fan-bearing": [84, 88, 38], "air-warming": [-64, 92, 64], "thermal-mass": [21, 12, 9],
  },
  extraLive: `
const FAN = ${JSON.stringify(FAN)}, NB = ${NB}, HUB = ${HUB};
const bladePts = ${bladePts.toString().replace("function bladePts", "function")};
const blades = [...svg.querySelectorAll('[data-blade]')];
let turn = 0, stepIndex = 0;
function phaseShow(i) { stepIndex = i; }
function phaseFrame({ dt, calm }) {
  if (calm) return;
  turn += dt * (stepIndex === 2 ? 2.6 : 1.3);
  blades.forEach((el, i) => el.setAttribute('d', pathOf(bladePts((i / NB) * 2 * Math.PI - turn).map((q) => iso(q, P)), true)));
}
`,
  extraCss: `<style>${CSS}
.hwf-figure .to-fin .iso-top{fill:color-mix(in srgb,var(--anatomy-top) 74%,var(--anatomy-hi))}
.hwf-figure .to-fin .iso-shade[data-shade]{fill:color-mix(in srgb,var(--anatomy-top) 48%,var(--anatomy-hi))}
.hwf-figure .to-fin .iso-line{stroke-width:.5px}
.hwf-figure .to-cu .iso-top,.hwf-figure .to-cu .iso-shade[data-shade]{fill:color-mix(in srgb,var(--anatomy-top) 78%,var(--anatomy-hi))}
.hwf-figure .to-pipe-edge,.hwf-figure .to-pipe,.hwf-figure .to-shine{vector-effect:none;fill:none;stroke-linejoin:round}
.hwf-figure .to-pipe-edge{stroke:var(--anatomy-hi)}
.hwf-figure .to-pipe{stroke:color-mix(in srgb,var(--anatomy-top) 66%,var(--anatomy-hi))}
.hwf-figure .to-shine{stroke:color-mix(in srgb,var(--anatomy-top) 36%,var(--anatomy-hi))}
.hwf-figure .to-leg .iso-shade[data-shade]{fill:color-mix(in srgb,var(--anatomy-top) 62%,var(--anatomy-hi))}
.hwf-figure .to-leg .iso-shade[data-shade="0"],.hwf-figure .to-leg .iso-shade[data-shade="1"]{fill:color-mix(in srgb,var(--anatomy-top) 84%,var(--anatomy-hi))}
.hwf-figure .to-leg .iso-top{fill:color-mix(in srgb,var(--anatomy-top) 40%,var(--anatomy-hi))}
.hwf-figure .to-duct{fill:var(--anatomy-shade-3)}
.hwf-figure .to-front{fill:var(--anatomy-top)}
.hwf-figure .to-side{fill:var(--anatomy-shade-3)}
.hwf-figure .to-hub{fill:color-mix(in srgb,var(--anatomy-top) 70%,var(--anatomy-hi))}
.hwf-figure .to-blade{fill:color-mix(in srgb,var(--anatomy-top) 58%,var(--anatomy-hi));stroke:var(--anatomy-hi);stroke-width:.7px;stroke-linejoin:round}
.hwf-figure .to-air{fill:none;stroke:color-mix(in srgb,var(--anatomy-blue) 55%,var(--anatomy-hi));stroke-width:1.3px;stroke-linecap:round;stroke-linejoin:round}
.hwf-figure .to-warm{stroke:color-mix(in srgb,var(--anatomy-red) 62%,var(--anatomy-hi))}
.hwf-figure .to-glass{fill:var(--anatomy-shade-3)}
.hwf-figure .to-red{fill:var(--anatomy-red)}
.hwf-figure .to-bl0{fill:color-mix(in srgb,var(--anatomy-blue) 34%,var(--anatomy-top))}
.hwf-figure .to-bl1{fill:color-mix(in srgb,var(--anatomy-red) 52%,var(--anatomy-top))}
.hwf-figure .hwf-card[data-on] .to-fin .iso-top{fill:var(--anatomy-lit-top)}
.hwf-figure .hwf-card[data-on] .to-fin .iso-shade[data-shade]{fill:color-mix(in srgb,var(--anatomy-lit-top) 60%,var(--anatomy-lit))}
.hwf-figure .hwf-card[data-on] .to-leg .iso-shade[data-shade],.hwf-figure .hwf-card[data-on] .to-front,.hwf-figure .hwf-card[data-on] .to-cu .iso-top,.hwf-figure .hwf-card[data-on] .to-cu .iso-shade[data-shade]{fill:var(--anatomy-lit-top)}
.hwf-figure .hwf-card[data-on] .to-side,.hwf-figure .hwf-card[data-on] .to-duct{fill:var(--anatomy-lit-shade)}
.hwf-figure .hwf-card[data-on] .to-hub,.hwf-figure .hwf-card[data-on] .to-blade{fill:color-mix(in srgb,var(--anatomy-lit-top) 62%,var(--anatomy-lit))}
.hwf-figure .hwf-card[data-on] .to-pipe{stroke:var(--anatomy-lit-top)}
.hwf-figure .hwf-card[data-on] .to-shine,.hwf-figure .hwf-card[data-on] .to-pipe-edge{stroke:var(--anatomy-lit)}
.hwf-figure .hwf-card[data-on] .to-air{stroke-width:2.2px}
</style>`,
  en: {
    title: "The tower",
    label: "A tower cooler. Fifty aluminium fins are stacked above a copper base; those in the middle are cut back on one side and uncover six heat pipes running through them. The fan, moved away from the stack, shows its nine blades. Arrows of air go in and come out behind. Two thermometers measure the air before and after. In front, two enlarged fins with the speed of the air between them, and the fan's bearing on a stand.",
    caption: "The fan normally touches the fins; here it is moved 4 cm away. The thermometer on the right reads 24 °C, the one on the left 31 °C. In front on the left, the gap between two fins is enlarged about twenty times: the longest arrows are the fastest air, and the tinted zone is the slow layer, which thickens from the edge.",
    readouts: { r16: "0.6 m² ÷ 2.57 cm² ≈ 2,300", r17: "36 °C · air at 27.5 °C", r18: "20 turns/s · 15 L/s", r19: "24 → 31 °C", r20: "≈ 400 J/°C · 3 to 4 min" },
  },
});
