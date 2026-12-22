// Phase « Entre les atomes » (b20–b25) of the battery page journey, framed by ../journey.mjs.
// The object: the two ends of the ion's trip, atom by atom, laid out in the same order as the previous
// figure. On the left, the layered oxide against its aluminium foil; on the right, sheets of graphite against
// their copper foil, with the skin on their edge; the liquid between them. In front, two silicon grains, empty
// and full, and the wire that takes the electron through the processor.
// Inside both crystals 26 units = 1 nm: spacings between atoms and between layers are true. The gap, the skin,
// the silicon grains, the foils and the processor are not at that scale.
import { journey } from "../journey.mjs";
import { tools, CSS } from "./parts/lib.mjs";

const NM = 26, D0 = 46; // depth of both crystals
const AL = { x: 0, w: 6 }, OX = { x: 8, w: 48 }, SKIN = { x: 90, w: 10 }, GR = { x: 100, w: 50 }, CU = { x: 152, w: 6 };
const LAY = 0.47 * NM, GAPZ = 0.36 * NM, HF = 60;
const CPU = { x: 44, y: 88, w: 44, d: 36, r: 1.5 };

const J = await journey({
  page: "battery", phase: "atoms",
  fit: [[AL.x - 6, D0 + 4, -3], [AL.x, 0, HF], [CU.x + 8, 0, HF - 6], [CU.x + 12, D0, -3], [CPU.x, CPU.y + CPU.d + 4, -2], [CPU.x + CPU.w, CPU.y + CPU.d + 5, -2], [156, 112, 0], [2, 112, 0], [CU.x + 14, -6, -4]],
  azimuth: 60, elevation: 27, height: 530, pad: 12,
});
const { k, P, at, L, D, poly, card } = J;
const { range, g, slab, onX, onY, onZ, fill, line, cable, bend, ball, random } = tools(J);
const [VX, VY] = k.towardViewer(P), EL = (P.elevation * Math.PI) / 180;
const near = ([x, y, z]) => (x * VX + y * VY) * Math.cos(EL) + z * Math.sin(EL); // larger is closer to the viewer

const base = { x: -6, y: -5, w: CU.x + CU.w + 12, d: D0 + 11, r: 2 };
const plinth = () => `<path class="iso-halo" d="${k.haloOf(base, -5, 4, P)}"/>` + slab(base, -4.4, 3.4, "hi", { r: 2 });

// ---------- the layered oxide ----------
// oxygen, cobalt, oxygen, then the floor kept for lithium; triangular rows (the small sideways shifts between floors are left out)
const A = 0.282 * NM, ROW = A * 0.866, NL = 4;
function oxide() {
  const rnd = random(19), balls = [], nx = Math.floor((OX.w - 4) / A), ny = Math.floor((D0 - 4) / ROW), top = NL * LAY - 6.4;
  const put = (z, shift, r, kind, keep = 1) => {
    for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) {
      const x = OX.x + 3 + i * A + (((j + shift) % 2) * A) / 2, y = D0 - 2.6 - j * ROW;
      if (x > OX.x + OX.w - 1.5) continue;
      const seen = j === 0 || x > OX.x + OX.w - 1.5 - A || z > top - 5;
      if (seen && rnd() < keep) balls.push({ p: [x, y, z], r, kind });
    }
  };
  range(NL, (n) => { const z = 2.6 + n * LAY; put(z, 0, 2.5, "ox"); put(z + 2.65, 1, 1.9, "co"); put(z + 5.3, 0, 2.5, "ox"); if (n < NL - 1) put(z + 8.75, 1, 1.9, "li", 0.55); });
  const core = `<g class="at-core">${slab({ x: OX.x + 2, y: 2, w: OX.w - 6, d: D0 - 6 }, 0, top + 0.4, "none", { r: 0 })}</g>`;
  balls.sort((a, b) => near(a.p) - near(b.p));
  const id = { ox: "layered-oxide", co: "layered-oxide recycling", li: "lithium-ion" };
  // consecutive balls of one kind share a card
  let out = card("layered-oxide", core), run = null;
  for (const b of balls) { if (!run || run.kind !== b.kind) { if (run) out += card(id[run.kind], run.s); run = { kind: b.kind, s: "" }; } run.s += ball(b.p, b.r, b.kind); }
  return out + card(id[run.kind], run.s);
}

// ---------- graphite: sheets one atom thick ----------
const CC = 0.142 * NM, NS = 6, STEP = 5.2; // each sheet stops a little further back, to show what lies on the one below
const depthOf = (n) => D0 - n * STEP;
const zS = (n) => 1.4 + n * GAPZ;
function sheet(n) {
  const x0 = GR.x, x1 = GR.x + GR.w, d = depthOf(n), z = zS(n), a = CC * Math.sqrt(3), shift = n % 2 ? CC : 0, atoms = new Map(), bonds = [];
  const ok = (x, y) => x > x0 + 0.5 && x < x1 - 0.5 && y > 0.6 && y < d - 0.6, key = (x, y) => `${Math.round(x * 20)},${Math.round(y * 20)}`;
  for (let i = -2; i < 14; i++) for (let j = -2; j < 11; j++) {
    const cx = x0 + shift + i * a + ((j % 2 + 2) % 2) * (a / 2), cy = j * CC * 1.5;
    const v = range(6, (q) => { const t = Math.PI / 6 + q * Math.PI / 3; return [cx + CC * Math.cos(t), cy + CC * Math.sin(t)]; });
    v.forEach(([x, y], q) => { if (ok(x, y)) atoms.set(key(x, y), [x, y]); const w = v[(q + 1) % 6]; if (q < 3 && ok(x, y) && ok(...w)) bonds.push(poly([[x, y, z], [...w, z]])); });
  }
  const R = 0.95 * k.cameraOf(P).k, plate = [[x0, 0, z], [x1, 0, z], [x1, d, z], [x0, d, z]];
  const dots = [...atoms.values()].map(([x, y]) => { const [u, v] = at([x, y, z]); return `M${(u - R).toFixed(1)} ${v.toFixed(1)}a${R.toFixed(1)} ${R.toFixed(1)} 0 1 0 ${(2 * R).toFixed(1)} 0a${R.toFixed(1)} ${R.toFixed(1)} 0 1 0 ${(-2 * R).toFixed(1)} 0`; }).join("");
  return card("graphite", `<path class="at-sheet" d="${poly(plate, true)}"/><path class="at-bond" d="${bonds.join("")}"/><path class="at-c" d="${dots}"/>`);
}
// one lithium for six carbons: the lower floors are full, the upper ones are filling up
function guests(n) {
  const rnd = random(41 + n), a = CC * 3, out = [], fillRate = [1, 1, 0.75, 0.5, 0.25][n] ?? 0;
  for (let j = 0; j < 8; j++) for (let i = 0; i < 8; i++) { const x = GR.x + 4 + i * a + (j % 2) * (a / 2), y = depthOf(n) - 3.4 - j * a * 0.866; if (x < GR.x + GR.w - 2 && y > 2 && rnd() < fillRate) out.push([x, y, zS(n) + GAPZ / 2 - 0.4]); }
  out.sort((p, q) => near(p) - near(q));
  return out.length ? card("lithium-ion", out.map((p) => ball(p, 2, "li")).join("")) : "";
}
const graphite = () => range(NS, (n) => sheet(n) + (n < NS - 1 ? guests(n) : "")).join("");

// ---------- the skin on the edge of the sheets ----------
const SH = zS(NS - 1) + 3;
const TRAP = [[92.5, 9], [97, 20], [93.2, 31], [96.6, 41], [92.6, 47]];
function skin() {
  const { x, w } = SKIN, rnd = random(9), y1 = D0 + 0.6, out = [`<g class="at-skin">${slab({ x, y: 0, w, d: y1 }, 0, SH, "hi", { r: 0 })}</g>`];
  // a mosaic of small mineral grains near the graphite, looser matter towards the liquid
  const cell = (f, u, v, ru, rv) => { const a = rnd() * 6.283; return poly(range(6, (i) => { const t = a + (i / 6) * 6.283, m = 0.8 + rnd() * 0.28; return f(u + ru * m * Math.cos(t), v + rv * m * Math.sin(t)); }), true); };
  const dense = [], loose = [];
  for (let z = 2.4; z < SH - 1; z += 4.4) { dense.push(cell((u, v) => [u, y1, v], x + 7.9, z, 1.9, 2)); loose.push(cell((u, v) => [u, y1, v], x + 2.6 + rnd() * 1.4, z + rnd(), 1.6 + rnd() * 0.8, 1.5)); }
  for (let y = 2.4; y < y1 - 1; y += 4.4) { dense.push(cell((u, v) => [u, v, SH], x + 7.9, y, 1.9, 2)); loose.push(cell((u, v) => [u, v, SH], x + 2.6 + rnd() * 1.4, y + rnd(), 1.6 + rnd() * 0.8, 1.5)); }
  out.push(fill("dense", dense.join("")), fill("loose", loose.join("")));
  return card("sei-film aging", out.join("")) + card("sei-film aging", TRAP.map(([u, v]) => ball([u, y1, v], 1.8, "li")).join("") + [[93, 12], [97, 28]].map(([u, v]) => ball([u, v, SH + 0.4], 1.8, "li")).join(""));
}

// ---------- the liquid: each ion with four solvent molecules ----------
const SOLV = [[65, 41, 9], [74, 14, 47], [81, 43, 21], [62, 6, 60], [80, 42, 43], [76, 45, 2]];
function liquid() {
  const pool = { x: OX.x + OX.w + 1, y: 0, w: SKIN.x - OX.x - OX.w - 2, d: D0 };
  const back = `<path class="at-pool" d="${onZ(0, pool.x, 0, pool.x + pool.w, pool.d)}"/>`;
  const one = (p) => { const [u, v] = at(p), R = k.cameraOf(P).k; return range(4, (i) => { const t = 0.5 + i * 1.571, X = u + 3.9 * R * Math.cos(t), Y = v + 3.7 * R * Math.sin(t); return `<path class="at-stem" d="M${u.toFixed(1)} ${v.toFixed(1)}L${X.toFixed(1)} ${Y.toFixed(1)}"/><circle class="at-solv" cx="${X.toFixed(1)}" cy="${Y.toFixed(1)}" r="${(2 * R).toFixed(1)}"/><circle class="at-solv2" cx="${(X + 1.9 * R * Math.cos(t + 0.7)).toFixed(1)}" cy="${(Y + 1.9 * R * Math.sin(t + 0.7)).toFixed(1)}" r="${(1.3 * R).toFixed(1)}"/>`; }).join("") + ball(p, 2, "li"); };
  return card("electrolyte", back) + card("lithium-ion", [...SOLV].sort((a, b) => near(a) - near(b)).map(one).join(""));
}

// ---------- two silicon grains, empty and full: their volumes are as 1 to 3.8 ----------
const R0 = 7, R1 = R0 * Math.cbrt(3.8), S0 = [104, 70], S1 = [130, 72];
function silicon() {
  const K = k.cameraOf(P).k, out = [];
  const grain = ([x, y], r, full) => {
    const [u, v] = at([x, y, r - 3]), R = r * K, pt = (a, q) => `${(u + R * q * Math.cos(a)).toFixed(1)} ${(v + R * q * Math.sin(a)).toFixed(1)}`;
    const rim = range(30, (i) => pt((i / 30) * 6.283, 1 + 0.022 * Math.sin(i * 2.1) + 0.018 * Math.sin(i * 3.7)));
    const edge = `M${rim.join("L")}Z`, sh = range(30, (i) => { const t = (i / 30) * 6.283; return `${(u - R * 0.2 + R * 0.7 * Math.cos(t)).toFixed(1)} ${(v - R * 0.22 + R * 0.68 * Math.sin(t)).toFixed(1)}`; });
    let s = `<ellipse class="iso-halo" cx="${u.toFixed(1)}" cy="${(v + R * 0.8).toFixed(1)}" rx="${(R * 1.05).toFixed(1)}" ry="${(R * 0.45).toFixed(1)}"/><path class="at-si" d="${edge}"/><path class="at-si2" d="M${sh.join("L")}Z"/>`;
    if (full) {
      const crack = [[[-2.5, 0.99], [-2.3, 0.62], [-1.5, 0.36], [0.2, 0.2], [0.7, 0.55], [0.5, 0.99]], [[-1.5, 0.36], [-1.25, 0.68], [-1.4, 0.99]], [[0.2, 0.2], [1.6, 0.4], [1.75, 0.7], [1.6, 0.99]], [[1.6, 0.4], [2.5, 0.55], [2.75, 0.98]]];
      s += `<path class="at-crack" d="${crack.map((c) => `M${c.map(([a, q]) => pt(a, q)).join("L")}`).join("")}"/>` + range(11, (i) => { const a = i * 2.4, q = 0.22 + 0.62 * Math.sqrt(i / 11), [X, Y] = pt(a, q).split(" "); return `<circle class="at-dot" cx="${X}" cy="${Y}" r="${(1.1 * K).toFixed(1)}"/>`; }).join("");
    }
    return s + `<path class="iso-line" data-tone="hi" d="${edge}"/>`;
  };
  out.push(grain(S0, R0, false), grain(S1, R1, true));
  return card("silicon-anode", out.join(""));
}

// ---------- foils, wire, processor ----------
const foil = (f, m, ids) => card(ids, g(m, slab({ x: f.x, y: 0, w: f.w, d: D0 + 1.4 }, -1, HF - 6, "hi", { r: 0 })));
const WZ = 1.6, CY = CPU.y + 18;
const W1 = bend([[155, D0 + 1.4, 12], [155, D0 + 9, 9], [155, D0 + 20, WZ], [155, CY, WZ], [CPU.x + CPU.w - 1, CY, WZ + 0.6]], 14);
const W2 = bend([[CPU.x + 1, CY, WZ + 0.6], [3, CY, WZ], [3, D0 + 20, WZ], [3, D0 + 9, 9], [3, D0 + 1.4, 12]], 14);
function circuit() {
  const { x, y, w, d } = CPU, z = 2.4, out = [`<path class="iso-halo" d="${k.haloOf(CPU, -3, 4, P)}"/>`];
  const clip = (cx) => g("metal", slab({ x: cx - 5, y: D0 + 1.4, w: 10, d: 3 }, 7, 10, "hi", { r: 1 }));
  out.push(clip(155), clip(3), cable(W2, 2.6, "bt-pale"));
  out.push(g("pcb", slab({ ...CPU }, -3, z + 3, "hi", { r: 1.5 })));
  out.push(fill("goldf", range(9, (i) => onZ(z, x + 3.4 + i * 4.3, y + 1.6, x + 5.6 + i * 4.3, y + 3.6) + onZ(z, x + 3.4 + i * 4.3, y + d - 3.6, x + 5.6 + i * 4.3, y + d - 1.6)).join("")));
  out.push(g("metal", slab({ x: x + 6, y: y + 6, w: w - 12, d: d - 12 }, z, 1.6, "hi", { r: 2 })), g("foil", slab({ x: x + 10, y: y + 9, w: w - 20, d: d - 18 }, z + 1.6, 2, "hi", { r: 1.5 })));
  // the cores and the cache show through the polished die
  const zt = z + 3.6;
  out.push(L(range(2, (j) => range(4, (i) => onZ(zt, x + 12 + i * 5.2, y + 11 + j * 9.4, x + 16.2 + i * 5.2, y + 15.4 + j * 9.4)).join("")).join("") + onZ(zt, x + 12, y + 16.6, x + 31.8, y + 19.2), { tone: "mid" }));
  out.push(D([at([x + 3, y + d - 5.4, z])], { size: 1.3, tone: "hi" }), cable(W1, 2.6, "bt-pale"));
  return card("electron-path watt-hours", out.join(""));
}

const IN = D0 - 2.2, G2 = zS(2) + GAPZ / 2, LO = 2.6 + 1 * LAY + 8.75; // the floor of the graphite and the floor of the oxide that the ion uses
J.write({
  file: "atoms", fig: "Fig 5", title: "Entre les atomes",
  label: "Deux cristaux face à face, dessinés atome par atome. À gauche, contre une feuille d'aluminium, l'oxyde : des étages de grosses billes d'oxygène et de petites billes de cobalt, séparés par des étages de lithium. À droite, contre une feuille de cuivre, six feuilles de graphite à mailles hexagonales, avec du lithium entre elles et une peau mince sur leur bord. Entre les deux, des ions entourés de quatre molécules. Devant, deux grains de silicium, un petit et un gros fissuré, et un fil qui relie les deux feuilles à travers un processeur.",
  caption: "Dans les deux cristaux, les distances entre atomes et entre étages sont vraies : 0,36 nanomètre entre deux feuilles de graphite, 0,47 entre deux étages d'oxyde. Le reste est à une autre échelle : la peau et la distance entre les cristaux sont très raccourcies. Les deux grains de silicium montrent le même grain vide et plein, dans le bon rapport de volume.",
  body: [`<g class="at">`, plinth(), foil(AL, "foil", "electron-path recycling"), oxide(), liquid(), skin(), graphite(), foil(CU, "cu", "electron-path recycling"), silicon(), circuit(), `</g>`],
  paths: {
    b20: [[81, 43, 21], [88, IN, G2], [95, IN, G2], [GR.x + 3, IN - 8, G2]],
    b21: [[GR.x - 1, IN - 10, G2], [GR.x + 14, IN - 10, G2], [GR.x + 25, IN - 10, G2]],
    b22: [[S0[0], S0[1], R0 - 3], [S1[0], S1[1], R1 - 3]],
    b23: [[GR.x + 40, IN, zS(1)], [155, D0 + 1.4, 12], ...W1.filter((_, i) => i % 3 === 0), [CPU.x + 22, CY, 6], ...W2.filter((_, i) => i % 3 === 0), [3, D0 + 1.4, 12], [OX.x + 10, D0, 2.6 + LAY + 2.65]],
    b24: [[65, 41, 9], [OX.x + OX.w + 2, D0 - 4, LO], [OX.x + OX.w - 8, D0, LO], [OX.x + 22, D0, LO]],
    b25: [[81, 43, 21], [90, D0 + 1, 24], [TRAP[2][0], D0 + 1, TRAP[2][1]]],
  },
  readouts: { b20: "peau : ≈ 10 à 50 nm", b21: "LiC₆ · 0,335 → 0,370 nm", b22: "volume × 3,8", b23: "9 W ÷ 15,4 V ≈ 0,58 A", b24: "Li⁺ + e⁻ + oxyde", b25: "80 % après 500 à 1 000 cycles" },
  holds: { b23: 1.2 },
  anchors: {
    "sei-film": [SKIN.x + 5, 30, SH], "lithium-ion": [80, 42, 43], graphite: [GR.x + 30, 8, zS(NS - 1)], "silicon-anode": [S1[0], S1[1], R1 * 1.5 - 3], "electron-path": [124, CY, WZ + 1], "watt-hours": [CPU.x + 22, CY, 6],
    "layered-oxide": [OX.x + 24, 18, NL * LAY - 4], aging: [TRAP[3][0], D0 + 1, 14], recycling: [OX.x + 20, D0, 2.6 + LAY + 2.65],
  },
  extraCss: CSS + `
.hwf-figure .at-core .iso-top,.hwf-figure .at-core .iso-shade[data-shade]{fill:var(--anatomy-shade-3)}
.hwf-figure .at .bt-b1{stroke:var(--anatomy-shade-0);stroke-width:.5px;transition:fill .45s}
.hwf-figure .at .bt-ox .bt-b1{fill:color-mix(in srgb,var(--anatomy-mid) 78%,var(--anatomy-lo))}
.hwf-figure .at .bt-ox .bt-b2{fill:var(--anatomy-hi);opacity:.55}
.hwf-figure .at .bt-co .bt-b1{fill:#5b7fd6}
.hwf-figure .at .bt-co .bt-b2{fill:#b9caf5;opacity:.8}
.hwf-figure .at .bt-li .bt-b1{fill:#f2efe6}
.hwf-figure .at .bt-li .bt-b2{fill:#fff;opacity:.9}
.hwf-figure .at-sheet{fill:color-mix(in srgb,var(--anatomy-lo) 58%,var(--anatomy-top));stroke:var(--anatomy-hi);stroke-width:.8px;stroke-linejoin:round;transition:fill .45s}
.hwf-figure .at-bond{fill:none;stroke:var(--anatomy-hi);stroke-width:.9px;transition:stroke .45s}
.hwf-figure .at-c{fill:var(--anatomy-shade-0);stroke:var(--anatomy-mid);stroke-width:.5px;transition:fill .45s}
.hwf-figure .at-skin .iso-top{fill:color-mix(in srgb,#b98f4e 58%,var(--anatomy-mid))}
.hwf-figure .at-skin .iso-shade[data-shade]{fill:color-mix(in srgb,#8f6d3b 66%,var(--anatomy-lo))}
.hwf-figure .bt-dense{fill:#d9bd88;opacity:.8;transition:fill .45s}
.hwf-figure .bt-loose{fill:#c9a566;opacity:.42;transition:fill .45s}
.hwf-figure .at-pool{fill:#5b8ca8;opacity:.3;transition:opacity .45s}
.hwf-figure .at-stem{fill:none;stroke:#7fb2cc;stroke-width:1px}
.hwf-figure .at-solv{fill:#7fb2cc;stroke:var(--anatomy-shade-0);stroke-width:.5px;transition:fill .45s}
.hwf-figure .at-solv2{fill:#557f97;stroke:var(--anatomy-shade-0);stroke-width:.5px;transition:fill .45s}
.hwf-figure .at-si{fill:var(--anatomy-top);transition:fill .45s}
.hwf-figure .at-si2{fill:color-mix(in srgb,var(--anatomy-lo) 80%,var(--anatomy-mid));opacity:.6;transition:fill .45s}
.hwf-figure .at-crack{fill:none;stroke:var(--anatomy-shade-0);stroke-width:2.2px;stroke-linejoin:round;stroke-linecap:round}
.hwf-figure .at-dot{fill:#f2efe6}
.hwf-figure .hwf-card[data-on] .at-core .iso-top,.hwf-figure .hwf-card[data-on] .at-core .iso-shade[data-shade]{fill:var(--anatomy-lit-shade)}
.hwf-figure .at .hwf-card[data-on] .bt-ox .bt-b1{fill:var(--anatomy-lit-top)}
.hwf-figure .at .hwf-card[data-on] .bt-ox .bt-b2{fill:var(--anatomy-lit)}
.hwf-figure .at .hwf-card[data-on] .bt-co .bt-b1{fill:#86a6ff}
.hwf-figure .at .hwf-card[data-on] .bt-li .bt-b1{fill:#fff;stroke:var(--anatomy-lit);stroke-width:1.6px}
.hwf-figure .hwf-card[data-on] .at-sheet{fill:var(--anatomy-lit-shade);stroke:var(--anatomy-lit)}
.hwf-figure .hwf-card[data-on] .at-bond{stroke:var(--anatomy-lit)}
.hwf-figure .hwf-card[data-on] .at-c{fill:var(--anatomy-lit-top);stroke:var(--anatomy-lit)}
.hwf-figure .hwf-card[data-on] .at-skin .iso-top{fill:var(--anatomy-lit-top)}
.hwf-figure .hwf-card[data-on] .at-skin .iso-shade[data-shade]{fill:var(--anatomy-lit-shade)}
.hwf-figure .hwf-card[data-on] .bt-dense,.hwf-figure .hwf-card[data-on] .bt-loose{fill:var(--anatomy-lit)}
.hwf-figure .hwf-card[data-on] .at-solv{fill:var(--anatomy-lit)}
.hwf-figure .hwf-card[data-on] .at-solv2{fill:var(--anatomy-lit-top)}
.hwf-figure .hwf-card[data-on] .at-si{fill:var(--anatomy-lit-shade)}
.hwf-figure .hwf-card[data-on] .at-si2{fill:var(--anatomy-lit-top);opacity:1}
`,
  en: {
    title: "Between the atoms",
    label: "Two crystals face to face, drawn atom by atom. On the left, against an aluminium foil, the oxide: floors of large oxygen balls and small cobalt balls, separated by floors of lithium. On the right, against a copper foil, six sheets of graphite with a hexagonal mesh, lithium between them and a thin skin on their edge. Between the two, ions each surrounded by four molecules. In front, two silicon grains, one small and one large and cracked, and a wire linking the two foils through a processor.",
    caption: "Inside both crystals, the distances between atoms and between floors are true: 0.36 nanometre between two graphite sheets, 0.47 between two floors of oxide. The rest is at another scale: the skin and the distance between the crystals are greatly shortened. The two silicon grains show the same grain empty and full, in the right ratio of volume.",
    readouts: { b20: "skin: ≈ 10 to 50 nm", b21: "LiC₆ · 0.335 → 0.370 nm", b22: "volume × 3.8", b23: "9 W ÷ 15.4 V ≈ 0.58 A", b24: "Li⁺ + e⁻ + oxide", b25: "80% after 500 to 1,000 cycles" },
  },
});
