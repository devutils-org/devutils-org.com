// Phase « Le code et son pic » (g15–g20) of the GPS page journey, drawn with the anatomy skill, framed by ../journey.mjs.
// The objects: a relief model of the search table (delay by Doppler), its heights worked out from the real C/A code
// of satellite 14 with simulated noise; the summit enlarged, a true triangle, with its three measuring rods and the
// carrier wave at its foot; a slide rule whose two scales are the first forty chips of the real code; the message,
// eight bits of twenty codes each, the real eight that open every subframe; a steel rule of 75 codes with its cursor
// at 72 codes and 290 chips. x: delay or time; y: toward the viewer.
import { journey } from "../journey.mjs";
import { tools, CSS } from "./parts/kit.js";
import { registers, code, correlate, noise } from "./parts/code.js";

const J = await journey({ page: "gps", phase: "code", fit: [[0, 0, 26], [-6, 250, 0], [336, 256, 0], [340, 30, 0], [125, 48, 98]], azimuth: 62, elevation: 43, height: 540, pad: 14 });
const { k, P, at, L, D, poly, card, S } = J;
const T = tools(J);
const { range, g, slab, cyl, onX, onY, onZ, fill, line, plan, tube, face, faces } = T;
void face; void faces;

// ---------- the relief ----------
const NX = 42, NY = 20, SX = 5, SY = 5.4, RX = 0, RY = 0, RB = 9, PX0 = 25, PY0 = 9;
const c14 = code([7, 8]), rnd = noise(29), sinc = (v) => (v ? Math.sin(Math.PI * v) / (Math.PI * v) : 1);
const H = range(NY + 1, (j) => range(NX + 1, (i) => {
  const s = (correlate(c14, (i - PX0) * 0.5) / 1023) * sinc((j - PY0) * 0.5);
  return RB + 84 * Math.hypot(s + rnd() * 0.05, rnd() * 0.05);
}));
const v = (i, j) => [RX + i * SX, RY + j * SY, H[j][i]];
function relief() {
  const out = [], base = plan(RX, RY, NX * SX, NY * SY);
  out.push(`<path class="iso-halo" d="${k.haloOf(base, 0, 6, P)}"/>`);
  const q = [];
  for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) {
    const p = [v(i, j), v(i + 1, j), v(i + 1, j + 1), v(i, j + 1)], h = (p[0][2] + p[1][2] + p[2][2] + p[3][2]) / 4 - RB;
    q.push([i * T.VIEW[0] * SX + j * T.VIEW[1] * SY, `<path class="gp-h${h > 34 ? 4 : h > 15 ? 3 : h > 8.2 ? 2 : h > 5 ? 1 : 0}" d="${poly(p, true)}"/>`]);
  }
  out.push(q.sort((a, b) => a[0] - b[0]).map((e) => e[1]).join(""));
  // the two cut walls
  const wx = [...range(NX + 1, (i) => v(i, NY)), [NX * SX, NY * SY, 0], [0, NY * SY, 0]], wy = [...range(NY + 1, (j) => v(NX, j)), [NX * SX, NY * SY, 0], [NX * SX, 0, 0]];
  out.push(fill("wall1", poly(wx, true)), fill("wall2", poly(wy, true)), L(poly(range(NX + 1, (i) => v(i, NY))) + poly(range(NY + 1, (j) => v(NX, j))), { tone: "hi" }), L(poly([[0, NY * SY, 0], [NX * SX, NY * SY, 0], [NX * SX, 0, 0]]) + poly([[NX * SX, NY * SY, 0], v(NX, NY)]), { tone: "mid" }));
  // graduations of both edges
  out.push(L(range(NX / 2 + 1, (i) => poly([[i * 2 * SX, NY * SY, 0], [i * 2 * SX, NY * SY + (i % 5 ? 3 : 6), 0]])).join("") + range(NY + 1, (j) => poly([[NX * SX, j * SY, 0], [NX * SX + (j % 5 ? 3 : 6), j * SY, 0]])).join(""), { tone: "mid" }));
  return out.join("");
}
const SUM = v(PX0, PY0);

// ---------- the summit, enlarged: triangle, rods, wave ----------
const TX = 286, TY = 22, TW = 46, TZ = 66;
const rod = (o, cls) => { const x = TX + o * TW, h = 4 + TZ * (1 - Math.abs(o)); return tube([[x, TY + 20, 0], [x, TY + 20, h]], 2, cls) + L(line([[x, TY + 20], [x, TY + 9]], h), { tone: "hi" }) + `<circle class="gp-ball" cx="${at([x, TY + 20, h])[0].toFixed(1)}" cy="${at([x, TY + 20, h])[1].toFixed(1)}" r="3.4"/>`; };
function summit() {
  const tri = [[TX - TW - 6, 0], [TX - TW - 6, 4], [TX - TW, 4], [TX, 4 + TZ], [TX + TW, 4], [TX + TW + 6, 4], [TX + TW + 6, 0]];
  const F = (y) => poly(tri.map(([x, z]) => [x, y, z]), true), out = [];
  out.push(`<path class="iso-halo" d="${k.haloOf(plan(TX - TW - 6, TY, 2 * TW + 12, 50), 0, 5, P)}"/>`);
  // the slab: its right slope faces us
  out.push(fill("slope", poly([[TX, TY, 4 + TZ], [TX + TW, TY, 4], [TX + TW, TY + 9, 4], [TX, TY + 9, 4 + TZ]], true)), fill("slope2", poly([[TX, TY, 4 + TZ], [TX - TW, TY, 4], [TX - TW, TY + 9, 4], [TX, TY + 9, 4 + TZ]], true)), fill("slope", onZ(4, TX + TW, TY, TX + TW + 6, TY + 9)), fill("slope", onX(TX + TW + 6, TY, 0, TY + 9, 4)));
  out.push(L(poly([[TX, TY, 4 + TZ], [TX + TW, TY, 4], [TX + TW + 6, TY, 4], [TX + TW + 6, TY, 0], [TX + TW + 6, TY + 9, 0]]) + poly([[TX, TY, 4 + TZ], [TX, TY + 9, 4 + TZ]]) + poly([[TX, TY, 4 + TZ], [TX - TW, TY, 4]]) + poly([[TX + TW + 6, TY, 4], [TX + TW + 6, TY + 9, 4]]), { tone: "mid" }));
  out.push(fill("tri", F(TY + 9)), L(F(TY + 9), { tone: "hi" }));
  out.push(L(range(9, (i) => poly([[TX - TW + (i * TW) / 4, TY + 9, 0], [TX - TW + (i * TW) / 4, TY + 9, i % 4 ? 2.5 : 4]])).join(""), { tone: "mid" }));
  return out.join("");
}
function carrier() {
  const y = TY + 52, x0 = TX - TW - 6, n = 120, w = 2 * TW + 12, z = (i) => 11 + 7 * Math.sin((i / n) * 6.2832 * 5), pts = range(n + 1, (i) => [x0 + (i * w) / n, y, z(i)]);
  return fill("wave2", poly([...pts, [x0 + w, y, 0], [x0, y, 0]], true)) + L(poly([[x0, y, 0], [x0 + w, y, 0], [x0 + w, y, z(n)]]) + poly([[x0, y, 0], [x0, y, z(0)]]), { tone: "mid" }) + `<path class="gp-line" d="${poly(pts)}"/>`;
}

// ---------- the slide rule ----------
const CH = 8, N = 40, chips = registers(N).out, LY = 134;
const cells = (y, d, z) => range(N, (i) => g(chips[i] ? "zero" : "one", slab(plan(i * CH + 0.5, y, CH - 1, d, 0.4), z, chips[i] ? 1.4 : 5, "mid", { crease: "none" }))).join("");
function rule() {
  const out = [], body = plan(-6, LY - 6, 332, 42, 2);
  out.push(`<path class="iso-halo" d="${k.haloOf(body, 0, 6, P)}"/>`, g("wood", slab(body, 0, 5, "hi", { r: 2 })));
  out.push(g("wood", slab(plan(-6, LY - 6, 332, 3.4, 0.6), 5, 3.5, "hi")));
  out.push(cells(LY, 13, 5));
  out.push(`<g data-slide>${g("metal", slab(plan(-4, LY + 15, 328, 15, 0.6), 5, 1.6, "hi"))}${cells(LY + 16, 13, 6.6)}</g>`);
  out.push(g("wood", slab(plan(-6, LY + 32, 332, 4, 0.6), 5, 3.5, "hi")));
  out.push(L(range(N + 1, (i) => onY(LY + 36, i * CH, 5, i * CH, i % 10 ? 7 : 8)).join(""), { tone: "mid" }));
  return out.join("");
}
// ---------- the message ----------
const MY = 190, BIT = 40, bits = [1, 0, 0, 0, 1, 0, 1, 1];
function message() {
  const out = [`<path class="iso-halo" d="${k.haloOf(plan(0, MY, 320, 14), 0, 5, P)}"/>`];
  bits.forEach((b, i) => { const x = i * BIT, h = b ? 11 : 3; out.push(g(b ? "one" : "zero", slab(plan(x, MY, BIT, 14), 0, h, "hi", { r: 0, crease: "mid" })), L(range(19, (n) => line([[x + (n + 1) * 2, MY + 9], [x + (n + 1) * 2, MY + 14]], h)).join(""), { tone: b ? "faint" : "lo" })); });
  return out.join("");
}
// ---------- the steel rule ----------
const UY = 224, U = 320 / 75, CUR = (72 + 290.47 / 1023) * U;
function steel() {
  const out = [`<path class="iso-halo" d="${k.haloOf(plan(-6, UY, 332, 24), 0, 5, P)}"/>`, g("metal", slab(plan(-6, UY, 334, 24, 1.5), 0, 3, "hi", { r: 1.5 }))];
  out.push(`<path class="gp-ink" d="${range(76, (i) => line([[i * U, UY + 24], [i * U, UY + (i % 10 ? (i % 5 ? 18 : 15) : 10)]], 3)).join("")}"/>`, fill("void", k.ring(-1, UY + 6, 2, 3, P, 16)));
  // the count so far, then the cursor
  out.push(fill("count", onZ(3, 0, UY + 3, CUR, UY + 7)));
  const w = 13; void w;
  out.push(g("metal", slab(plan(CUR - 9, UY - 3, 18, 5, 0.8), 3, 5, "hi")), `<path class="gp-pane" d="${onZ(6, CUR - 9, UY + 2, CUR + 9, UY + 25)}"/>`, L(onZ(6, CUR - 9, UY + 2, CUR + 9, UY + 25), { tone: "hi" }), g("metal", slab(plan(CUR - 9, UY + 25, 18, 5, 0.8), 0, 8, "hi")), `<path class="gp-hair" d="${line([[CUR, UY + 2], [CUR, UY + 25]], 6)}"/>`);
  return out.join("");
}
const step = at([CH, 0, 0]).map((q, i) => q - at([0, 0, 0])[i]);
J.write({
  file: "code", fig: "Fig 4", title: "Le code et son pic",
  label: "Cinq objets posés l'un devant l'autre. Au fond, un relief : une plaine irrégulière d'où sort un seul sommet pointu. À droite, ce sommet agrandi : un triangle, trois tiges de mesure devant lui, et une onde à son pied. Devant, une règle à calcul dont les deux échelles portent la même suite de cases claires et sombres, l'une décalée par rapport à l'autre. Puis une bande de huit cases longues, hautes ou basses. Au premier plan, une règle en acier graduée et son curseur, arrêté près du bout.",
  caption: "Tout est calculé avec le vrai code du satellite 14 : les quarante premiers éclats sur la règle à calcul, et la forme du relief, dont le bruit est simulé. Le relief montre 21 éclats sur 1 023. Les huit bits de la bande sont ceux qui ouvrent chaque partie du message.",
  body: [card("acquisition correlation doppler", relief()), card("correlation code-tracking", summit()), card("code-tracking", rod(-0.5, "gold") + rod(0, "gold") + rod(0.5, "gold")), card("carrier-tracking", carrier()), card("ca-code", rule()), card("navigation-message", message()), card("pseudorange", steel())],
  paths: {
    g15: [[4, LY + 6, 10], [316, LY + 6, 10]],
    g16: [[150, LY + 22, 12], [150, LY + 6, 11], [SUM[0], LY - 6, 9, "hide"], [SUM[0], NY * SY, 6, "hide"], SUM],
    g17: [v(4, 16), v(20, 16), v(34, 16), v(34, 12), v(14, 12), v(14, PY0), v(PX0 - 3, PY0), SUM],
    g18: [[TX - TW / 2, TY + 20, 4 + TZ / 2], [TX, TY + 20, 4 + TZ], [TX + TW / 2, TY + 20, 4 + TZ / 2], [TX, TY + 20, 4 + TZ]],
    g19: [[0, MY + 7, 11], [40, MY + 7, 11], [40, MY + 7, 3], [160, MY + 7, 3], [160, MY + 7, 11], [200, MY + 7, 11], [200, MY + 7, 3], [240, MY + 7, 3], [240, MY + 7, 11], [320, MY + 7, 11]],
    g20: [[0, UY + 5, 3], [CUR, UY + 5, 3], [CUR, UY + 20, 6]],
  },
  readouts: { g15: "1 023 éclats × 293 m ≈ 300 km", g16: "accord parfait 1 023 ; ailleurs −65, −1 ou 63", g17: "2 046 × 21 = 42 966 cases", g18: "293 m ÷ 100 ≈ 3 m", g19: "20 codes × 1 ms = 1 bit ; 50 bit/s", g20: "72,28 ms × c ≈ 21 670 km" },
  anchors: { "ca-code": [60, LY + 6, 10], correlation: SUM, acquisition: v(8, 13), doppler: [NX * SX, 16 * SY, H[16][NX]], "code-tracking": [TX, TY + 20, 4 + TZ], "carrier-tracking": [TX + 10, TY + 52, 16], "navigation-message": [178, MY + 7, 11], pseudorange: [CUR, UY + 14, 6] },
  extraLive: `
const slide = svg.querySelector("[data-slide]"), STEP = ${JSON.stringify(step)};
let at0 = null;
const put = (n) => { if (n === at0) return; at0 = n; slide.setAttribute("transform", "translate(" + (n * STEP[0]).toFixed(2) + " " + (n * STEP[1]).toFixed(2) + ")"); };
put(3);
function phaseShow(index) { put(index ? 0 : 3); }
function phaseFrame({ index, d, calm }) { put(calm ? (index ? 0 : 3) : index === 0 ? 3 : index === 1 ? Math.max(0, 5 - Math.max(0, d - 0.4) * 2) : 0); }
`,
  extraCss: CSS + `
${["var(--anatomy-faint)", "color-mix(in srgb,var(--anatomy-faint) 45%,var(--anatomy-lo))", "color-mix(in srgb,var(--anatomy-lo) 60%,var(--anatomy-mid))", "var(--anatomy-hi)"].map((c, i) => `.gp-h${i}{fill:${c}}`).join("")}
.gp-h4{fill:#ffe2a6}
.gp-h0,.gp-h1,.gp-h2,.gp-h3,.gp-h4{stroke:var(--anatomy-shade-1);stroke-width:.35px;stroke-linejoin:round;transition:fill .45s}
.gp-wall1{fill:var(--anatomy-shade-3)}.gp-wall2{fill:var(--anatomy-shade-2)}
.gp-tri{fill:#c9a560}.gp-slope{fill:#8d7038}.gp-slope2{fill:#a5834a}
.gp-ball{fill:var(--anatomy-hi);stroke:var(--anatomy-shade-0);stroke-width:.8px}
.gp-wood .iso-top{fill:color-mix(in srgb,var(--anatomy-top) 45%,#a9845a)}
.gp-wood .iso-shade{fill:color-mix(in srgb,var(--anatomy-shade-3) 55%,#7d5c39)}
.gp-one .iso-top{fill:var(--anatomy-hi)}.gp-one .iso-shade{fill:var(--anatomy-mid)}
.gp-zero .iso-top{fill:var(--anatomy-shade-3)}.gp-zero .iso-shade{fill:var(--anatomy-shade-2)}
.gp-ink{fill:none;stroke:var(--anatomy-shade-0);stroke-width:.8px}
.gp-hair{fill:none;stroke:#ff8f7a;stroke-width:1.4px}
.gp-count{fill:var(--anatomy-hi);opacity:.55}
.gp-pane{fill:var(--anatomy-hi);opacity:.16}
.gp-line{fill:none;stroke:var(--anatomy-hi);stroke-width:1.4px;stroke-linejoin:round}
.gp-wave2{fill:var(--anatomy-shade-3)}
${["--anatomy-lit-shade", "--anatomy-lit-shade", "--anatomy-lit-top", "--anatomy-lit"].map((c, i) => `.hwf-card[data-on] .gp-h${i}{fill:var(${c})}`).join("")}
.hwf-card[data-on] .gp-h1{fill:color-mix(in srgb,var(--anatomy-lit-shade) 50%,var(--anatomy-lit-top))}
.hwf-card[data-on] .gp-h4{fill:#fff3d6}
.hwf-card[data-on] .gp-wall1,.hwf-card[data-on] .gp-wave2{fill:var(--anatomy-lit-shade)}
.hwf-card[data-on] .gp-tri{fill:#f0cf8d}
.hwf-card[data-on] .gp-ball,.hwf-card[data-on] .gp-count{fill:var(--anatomy-lit)}
.hwf-card[data-on] .gp-line{stroke:var(--anatomy-lit)}
.hwf-card[data-on] .gp-one .iso-top{fill:var(--anatomy-lit)}
.hwf-card[data-on] .gp-one .iso-shade{fill:var(--anatomy-lit-top)}
.hwf-card[data-on] .gp-zero .iso-top,.hwf-card[data-on] .gp-zero .iso-shade{fill:var(--anatomy-lit-shade)}
.hwf-card[data-on] .gp-wood .iso-top{fill:color-mix(in srgb,var(--anatomy-top) 45%,#a9845a)}
.hwf-card[data-on] .gp-wood .iso-shade{fill:color-mix(in srgb,var(--anatomy-shade-3) 55%,#7d5c39)}
`,
  en: {
    title: "The code and its peak",
    label: "Five objects set one in front of another. At the back, a relief: an uneven plain with a single sharp summit. On the right, that summit enlarged: a triangle, three measuring rods in front of it, and a wave at its foot. In front, a slide rule whose two scales carry the same run of light and dark cells, one shifted against the other. Then a strip of eight long cells, high or low. In the foreground, a graduated steel rule and its cursor, stopped near the end.",
    caption: "Everything is computed with the real code of satellite 14: the first forty chips on the slide rule, and the shape of the relief, whose noise is simulated. The relief shows 21 chips out of 1,023. The eight bits on the strip are the ones that open each part of the message.",
    readouts: { g15: "1,023 chips × 293 m ≈ 300 km", g16: "perfect match 1,023; elsewhere −65, −1 or 63", g17: "2,046 × 21 = 42,966 cells", g18: "293 m ÷ 100 ≈ 3 m", g19: "20 codes × 1 ms = 1 bit; 50 bit/s", g20: "72.28 ms × c ≈ 21,670 km" },
  },
});
