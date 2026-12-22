// Phase « Entre les grains » (b15–b19) of the battery page journey, framed by ../journey.mjs.
// The object: a polished block cut out of one stage of the ribbon, at true proportions: 1 unit = 1 µm.
// From left to right: aluminium foil (10), oxide grains with their carbon beads (56), separator (9), graphite
// flakes (70), copper foil (6). The liquid fills the gaps. In front, on the table, the electrons' way round:
// two wires and the charger. Two accidents are shown on purpose: metallic lithium on the graphite, and a
// spot where the separator has melted.
import { journey } from "../journey.mjs";
import { tools, CSS } from "./parts/lib.mjs";

const X = { al: 0, ca: 10, se: 66, an: 75, cu: 145, end: 151 };
const Y = 58, H = 62;
const CH = { x: 58, y: 106, w: 40, d: 26, r: 4 }, CHZ = 13; // the charger

const J = await journey({
  page: "battery", phase: "layers",
  fit: [[X.al - 6, Y + 4, -2], [X.al, 0, H + 8], [X.end + 2, 0, H + 8], [X.end + 4, Y, -2], [CH.x, CH.y + CH.d + 8, -1], [CH.x + CH.w, CH.y + CH.d + 4, -1], [152, CH.y + 15, 0], [0, CH.y + 15, 0]],
  azimuth: 60, elevation: 30, height: 580, pad: 16,
});
const { k, P, at, L, D, poly, card } = J;
const { range, g, slab, cyl, onX, onY, onZ, fill, face, line, cable, bend, random } = tools(J);

// ---------- packing: grains that touch without crossing ----------
function packing(w, h, sizes, seed) {
  const rnd = random(seed), out = [];
  for (const [r0, r1, tries] of sizes) for (let i = 0; i < tries; i++) {
    const r = r0 + rnd() * (r1 - r0), x = rnd() * w, y = rnd() * h;
    if (out.every((c) => Math.hypot(c.x - x, c.y - y) > (c.r + r) * 1.03)) out.push({ x, y, r, a: rnd() * 6.283, s: rnd() });
  }
  return out;
}
const F = 0.62; // graphite flakes are flattened towards the foil
const OX = [[7.4, 9.4, 1500], [5, 7, 2500], [2.8, 4.4, 5000], [1.5, 2.4, 6000]], GR = [[9.5, 13, 1500], [6.5, 9, 2500], [4, 6, 5000], [2.4, 3.4, 5000]];
const caF = packing(X.se - X.ca, H, OX, 91).map((c) => ({ ...c, x: c.x + X.ca, rx: c.r, rz: c.r }));
const anF = packing((X.cu - X.an) / F, H, GR, 37).map((c) => ({ ...c, x: c.x * F + X.an, rx: c.r * F, rz: c.r }));
const caT = packing(X.se - X.ca, Y, OX.slice(0, 3), 17).map((c) => ({ ...c, x: c.x + X.ca, rx: c.r, rz: c.r }));
const anT = packing((X.cu - X.an) / F, Y, GR.slice(0, 3), 53).map((c) => ({ ...c, x: c.x * F + X.an, rx: c.r * F, rz: c.r }));
// a slightly uneven outline around a grain, in its plane
const rock = (c, q = 1, n = 26) => range(n, (i) => { const t = (i / n) * 2 * Math.PI, m = 1 + 0.05 * Math.sin(3 * t + c.a) + 0.035 * Math.sin(5 * t + c.a * 2); return [c.x + c.rx * q * m * Math.cos(t), c.y + c.rz * q * m * Math.sin(t)]; });
const onFront = (pts) => poly(pts.map(([x, z]) => [x, Y, z]), true), onTop = (pts, z = H) => poly(pts.map(([x, y]) => [x, y, z]), true);

// ---------- foils ----------
const alFoil = () => card("current-collectors", g("foil", slab({ x: X.al, y: 0, w: X.ca - X.al, d: Y + 1.4 }, -1, H + 7, "hi", { r: 0 })));
const cuFoil = () => card("current-collectors", g("cu", slab({ x: X.cu, y: 0, w: X.end - X.cu, d: Y + 1.4 }, -1, H + 7, "hi", { r: 0 })));

// ---------- the two electrodes ----------
function electrode(grains, tops, x0, x1, kind, ids) {
  const out = [], cid = `ly-${kind}`;
  out.push(card("electrolyte", fill("liquid", onZ(H, x0, 0, x1, Y)) + fill("liquid", onY(Y, x0, 0, x1, H)) + L(onZ(H, x0, 0, x1, Y) + onY(Y, x0, 0, x1, H), { tone: "mid" })));
  out.push(`<clipPath id="${cid}t"><path d="${onZ(H, x0, 0, x1, Y)}"/></clipPath><clipPath id="${cid}f"><path d="${onY(Y, x0, 0, x1, H)}"/></clipPath>`);
  // on top, rounded grains lit from above; on the polished front, flat sections
  const above = [...tops].sort((a, b) => k.depthOf([a.x, a.y, 0], P) - k.depthOf([b.x, b.y, 0], P)).map((c) => `<path class="ly-g ly-${kind}" d="${onTop(rock(c))}"/><path class="ly-g2 ly-${kind}2" d="${onTop(rock({ ...c, x: c.x - c.rx * 0.12, y: c.y - c.rz * 0.16 }, 0.66))}"/>`).join("");
  const front = grains.map((c) => {
    const inner = kind === "gr"
      ? range(Math.max(1, Math.round(c.rx / 1.5)), (i, n = Math.max(1, Math.round(c.rx / 1.5))) => { const u = ((i + 0.5) / n) * 2 - 1, h = c.rz * Math.sqrt(1 - u * u) * 0.8; return poly(range(5, (j) => [c.x + u * c.rx * 0.86 + 0.5 * Math.sin(j * 1.3 + c.a), Y, c.y - h + (j / 4) * 2 * h])); }).join("")
      : c.r > 4 ? range(3, (i) => { const a = c.a + i * 2.1; return poly([[c.x, Y, c.y], [c.x + c.rx * 0.5 * Math.cos(a), Y, c.y + c.rz * 0.5 * Math.sin(a)], [c.x + c.rx * 0.86 * Math.cos(a + 0.3), Y, c.y + c.rz * 0.86 * Math.sin(a + 0.3)]]); }).join("") : "";
    return `<path class="ly-g ly-${kind}" d="${onFront(rock(c))}"/>${inner ? L(inner, { tone: kind === "gr" ? "lo" : "mid" }) : ""}`;
  }).join("");
  out.push(card(ids, `<g clip-path="url(#${cid}t)">${above}</g><g clip-path="url(#${cid}f)">${front}</g>` + L(poly([[x0, Y, H], [x1, Y, H]]), { tone: "hi" })));
  return out.join("");
}
const free = (x, z, m = 0.5) => (x < X.se ? caF : anF).every((c) => ((x - c.x) / (c.rx + m)) ** 2 + ((z - c.y) / (c.rz + m)) ** 2 > 1);
// carbon beads: chains in the gaps of the oxide
function carbon() {
  const rnd = random(5), pts = [], tp = [];
  for (let i = 0; i < 5200 && pts.length < 330; i++) { const x = X.ca + 0.8 + rnd() * (X.se - X.ca - 1.6), z = 0.8 + rnd() * (H - 1.6); if (free(x, z, 0.1) && !free(x, z, 1.5) && pts.every((q) => Math.hypot(q[0] - x, q[2] - z) > 1.05)) pts.push([x, Y, z]); }
  for (let i = 0; i < 2600 && tp.length < 170; i++) { const x = X.ca + 1 + rnd() * (X.se - X.ca - 2), y = 1 + rnd() * (Y - 2); if (caT.every((c) => Math.hypot(c.x - x, c.y - y) > c.r + 0.2) && tp.every((q) => Math.hypot(q[0] - x, q[1] - y) > 1.2)) tp.push([x, y, H]); }
  return card("conductive-binder", `<path class="ly-c" d="${[...pts, ...tp].map((p) => { const [x, y] = at(p); return `M${(x - 1.35).toFixed(1)} ${y.toFixed(1)}a1.35 1.35 0 1 0 2.7 0a1.35 1.35 0 1 0 -2.7 0`; }).join("")}"/>`);
}

// ---------- the separator ----------
const BURN = { y0: 12, y1: 30, z: 40 }; // where it has melted
function separator() {
  const zt = H + 9, y1 = Y + 1.6, w = X.an - X.se, out = [], rnd = random(77);
  const body = [];
  // drawn in three pieces so that the melted notch is a real gap
  const piece = (y0, yb, z) => `<g class="ly-sep">${slab({ x: X.se, y: y0, w, d: yb - y0 }, -1, z + 1, "hi", { r: 0 })}</g>`;
  body.push(piece(0, BURN.y0, zt), piece(BURN.y0, BURN.y1, BURN.z), piece(BURN.y1, y1, zt));
  // pores on the polished edge and on top
  const pores = [];
  for (let i = 0; i < 900 && pores.length < 105; i++) { const x = X.se + 0.8 + rnd() * (w - 1.6), z = 1 + rnd() * (zt - 3), a = 0.35 + rnd() * 0.75, b = 0.4 + rnd() * 1.5; if (pores.every((q) => Math.abs(q[0] - x) > a + q[2] + 0.25 || Math.abs(q[1] - z) > b + q[3] + 0.3)) pores.push([x, z, a, b]); }
  const tops = [];
  for (let i = 0; i < 700 && tops.length < 60; i++) { const x = X.se + 0.9 + rnd() * (w - 1.8), y = 1 + rnd() * (y1 - 2), a = 0.4 + rnd() * 0.7, b = 0.4 + rnd() * 1; if ((y < BURN.y0 - 2 || y > BURN.y1 + 2) && tops.every((q) => Math.abs(q[0] - x) > a + q[2] + 0.3 || Math.abs(q[1] - y) > b + q[3] + 0.3)) tops.push([x, y, a, b]); }
  const el = (f, [x, v, a, b]) => poly(range(9, (i) => { const t = (i / 9) * 6.283; return f(x + a * Math.cos(t), v + b * Math.sin(t)); }), true);
  out.push(card("separator", body.join("") + `<path class="ly-pore" d="${pores.map((p) => el((x, z) => [x, y1, z], p)).join("")}${tops.map((p) => el((x, y) => [x, y, zt], p)).join("")}"/>` + L(poly([[X.se + 6.4, y1, -1], [X.se + 6.4, y1, zt], [X.se + 6.4, BURN.y1, zt]]), { tone: "mid" })));
  // the melted edge, and the glow where the electrodes can meet
  const edge = [[BURN.y0 - 1.4, zt], [BURN.y0 + 0.8, zt - 6], [BURN.y0 + 3, H - 1], [BURN.y0 + 7, H - 7], [BURN.y0 + 11, H - 5], [BURN.y1 - 2.4, H - 0.5], [BURN.y1 - 0.6, zt - 5], [BURN.y1 + 1.4, zt]];
  const hot = poly([...range(13, (i) => { const t = (i / 12) * Math.PI; return [X.se + 4.5 - 11 * Math.cos(t), (BURN.y0 + BURN.y1) / 2 - 8.5 * Math.sin(t), H + 0.4]; }), ...range(13, (i) => { const t = (i / 12) * Math.PI; return [X.se + 4.5 + 11 * Math.cos(t), (BURN.y0 + BURN.y1) / 2 + 8.5 * Math.sin(t), H + 0.4]; })], true);
  const bits = range(9, (i) => at([X.se - 5 + i * 2.4, BURN.y0 + 4 + ((i * 5) % 11), H + 1]));
  const melt = card("thermal-runaway", `<path class="ly-hot" d="${hot}"/>` + `<path class="ly-melt" d="${poly(edge.map(([y, z]) => [X.an, y, z]))}"/><path class="ly-melt" d="${poly(edge.map(([y, z]) => [X.se, y, z]))}"/>` + D(bits, { size: 1.2, tone: "hi" }));
  return [out.join(""), melt];
}

// ---------- metallic lithium on the graphite ----------
const PLZ = [50, 56]; // on the front, just behind the separator
function plating() {
  const rnd = random(23), out = [], sp = range(17, (i) => { const x = X.an + 1.4 + (i % 6) * 2.1 + rnd() * 1.4, z = 36 + (i / 17) * 23 + rnd() * 2, a = 2.4 + rnd() * 1.3, l = 3 + rnd() * 4; return poly([[x + 0.7, Y + 0.3, z - 0.7], [x + Math.cos(a) * l, Y + 0.3, z + Math.sin(a) * l], [x - 0.6, Y + 0.3, z + 0.8]], true); });
  const moss = range(26, () => { const x = X.an + 1 + rnd() * 12, z = 36 + rnd() * 24, r = 0.8 + rnd() * 1.2; return poly(range(8, (i) => [x + r * Math.cos(i * 0.785), Y + 0.2, z + r * Math.sin(i * 0.785)]), true); });
  out.push(`<g clip-path="url(#ly-grf)"><path class="ly-li" d="${moss.join("")}"/><path class="ly-li" d="${sp.join("")}"/></g>`);
  return card("lithium-plating", out.join(""));
}

// ---------- the ion's way: a shortest path through the gaps of the front face ----------
function route(a, b) {
  const s = 1, nx = Math.round((X.cu - X.ca) / s), nz = Math.round(H / s), id = (i, j) => i * (nz + 1) + j, open = (i, j) => { const x = X.ca + i * s, z = j * s; return j > 1 && j < nz - 1 && ((x > X.se - 0.6 && x < X.an + 0.6) || free(x, z, 0.35)); };
  const near = (p) => { let m = null, e = 1e9; for (let i = 0; i <= nx; i++) for (let j = 0; j <= nz; j++) if (open(i, j)) { const q = Math.hypot(X.ca + i - p[0], j - p[1]); if (q < e) { e = q; m = [i, j]; } } return m; };
  const S0 = near(a), S1 = near(b), from = new Map([[id(...S0), null]]), queue = [S0];
  while (queue.length) { const [i, j] = queue.shift(); if (i === S1[0] && j === S1[1]) break; for (const [u, v] of [[1, 0], [0, 1], [0, -1], [-1, 0], [1, 1], [1, -1], [-1, 1], [-1, -1]]) { const p = i + u, q = j + v; if (p < 0 || q < 0 || p > nx || q > nz || !open(p, q) || from.has(id(p, q))) continue; from.set(id(p, q), [i, j]); queue.push([p, q]); } }
  const out = []; let c = from.has(id(...S1)) ? S1 : null;
  if (!c) console.warn("layers: no way through the grains");
  while (c) { out.unshift([X.ca + c[0], Y + 0.6, c[1]]); c = from.get(id(...c)); }
  return out;
}
const big = (list, x, z) => [...list].filter((c) => c.r > 5).sort((a, b) => Math.hypot(a.x - x, a.y - z) - Math.hypot(b.x - x, b.y - z))[0];
const G0 = big(caF, 40, 34), G1 = big(anF, 112, 30);
const WAY = route([G0.x + G0.rx, G0.y], [G1.x - G1.rx, G1.y]);
const OWN = Math.max(2, WAY.findIndex((p) => p[0] > X.se - 4)); // where the followed ion is drawn
// ions on their way, each with its four solvent molecules
function ions() {
  const rnd = random(311), spots = [];
  for (let i = 0; i < 6000 && spots.length < 15; i++) { const x = X.ca + 3 + rnd() * (X.cu - X.ca - 6), z = 3 + rnd() * (H - 6); if ((x < X.se - 1 || x > X.an + 1) && !(x > X.an && x < X.an + 16 && z > 32) && free(x, z, 1.1) && spots.every((q) => Math.hypot(q[0] - x, q[1] - z) > 11)) spots.push([x, z]); }
  const own = WAY[OWN];
  const one = ([x, z], s = 1) => { const [u, v] = at([x, Y + 0.5, z]); return range(4, (i) => { const t = 0.6 + i * 1.571; return `<circle class="ly-solv" cx="${(u + 4.1 * s * Math.cos(t)).toFixed(1)}" cy="${(v + 4.1 * s * Math.sin(t)).toFixed(1)}" r="${(2.3 * s).toFixed(1)}"/>`; }).join("") + `<circle class="ly-ion" cx="${u.toFixed(1)}" cy="${v.toFixed(1)}" r="${(2.5 * s).toFixed(1)}"/>`; };
  return card("lithium-ion", spots.map((p) => one(p)).join("") + one([own[0], own[2]], 1.35));
}

// ---------- the way round: wires and charger, on the table ----------
const WZ = 3.2;
const W1 = bend([[5, Y + 1, 12], [5, Y + 9, 10], [5, Y + 20, WZ], [5, CH.y + 12, WZ], [CH.x + 2, CH.y + 12, 6]], 14);
const W2 = bend([[CH.x + CH.w - 2, CH.y + 12, 6], [148, CH.y + 12, WZ], [148, Y + 20, WZ], [148, Y + 9, 10], [148, Y + 1, 12]], 14);
function circuit() {
  const { x, y, w, d } = CH, out = [`<path class="iso-halo" d="${k.haloOf(CH, -1, 4, P)}"/>`];
  const clip = (cx) => g("metal", slab({ x: cx - 6, y: Y + 1.4, w: 12, d: 3 }, 7, 10, "hi", { r: 1 }));
  out.push(clip(5), clip(148), cable(W1, 3, "bt-pale"));
  out.push(g("metal", slab({ ...CH }, -1, CHZ + 1, "hi", { r: 4, bevel: 1.2 })));
  out.push(L(k.sideSeam(CH, 8, P, 5), { tone: "lo" }), D([at([x + 34, y + 6, CHZ])], { size: 1.8, tone: "hi" }), L(range(3, (i) => line([[x + 8, y + 9 + i * 4], [x + (i === 1 ? 20 : 27), y + 9 + i * 4]], CHZ)).join(""), { tone: "lo", free: true }));
  out.push([11, 25].map((o) => g("metal", slab({ x: x + o, y: y + d, w: 3, d: 9 }, 4.4, 3, "hi", { r: 1 }))).join(""));
  out.push(cable(W2, 3, "bt-pale"));
  return card("electron-path charge-rate", out.join(""));
}

const [SEP, MELT] = separator();
const base = { x: X.al - 5, y: -5, w: X.end + 10, d: Y + 12, r: 2 };
const plinth = () => `<path class="iso-halo" d="${k.haloOf(base, -5, 4, P)}"/>` + slab(base, -4.4, 3.4, "hi", { r: 2 });
const bead = (x, z) => [x, Y + 0.4, z];
J.write({
  file: "layers", fig: "Fig 4", title: "Entre les grains",
  label: "Un bloc découpé dans un étage du ruban, face avant polie. De gauche à droite : une feuille d'aluminium, un tas de grains ronds d'oxyde entourés de minuscules billes de carbone, un film blanc percé de pores, un lit de grains de graphite aplatis et feuilletés, une feuille de cuivre. Des ions entourés de quatre molécules flottent dans les interstices. Devant, deux fils relient les feuilles à un chargeur posé sur la table.",
  caption: "Un étage du ruban aux vraies proportions, 151 micromètres de large, un peu plus qu'un cheveu épais. Les ions sont dessinés des milliers de fois trop gros. Deux accidents sont montrés exprès : du lithium métallique hérissé sur le graphite, à droite du film, et une zone fondue en haut du film. Une cellule saine n'a ni l'un ni l'autre.",
  body: [`<g class="ly">`, plinth(), alFoil(), electrode(caF, caT, X.ca, X.se, "ox", "layered-oxide"), carbon(), SEP, electrode(anF, anT, X.an, X.cu, "gr", "graphite"), MELT, cuFoil(), plating(), ions(), circuit(), `</g>`],
  paths: {
    b15: [bead(G0.x - G0.rx * 0.3, G0.y - 1), bead(G0.x + G0.rx * 0.5, G0.y), ...WAY.slice(0, OWN + 1)],
    b16: WAY,
    b17: [bead(G0.x, G0.y), bead(G0.x - G0.rx, G0.y - 2), bead(26, 24), bead(14, 18), [5, Y + 1.4, 14], ...W1.filter((_, i) => i % 3 === 0), [CH.x + 20, CH.y + 12, CHZ], ...W2.filter((_, i) => i % 3 === 0), [148, Y + 1.4, 14], bead(140, 18), bead(G1.x, G1.y)],
    b18: [WAY[Math.floor(WAY.length * 0.52)], bead(X.se + 5, 44), bead(X.an + 4, 47), bead(X.an + 9, 52)],
    b19: [[X.se - 14, 21, H + 1], [X.se + 4, 21, H + 1], [X.an + 12, 21, H + 1]],
  },
  readouts: { b15: "Li → Li⁺ + e⁻", b16: "9 µm : ≈ 10 s de dérive", b17: "≈ 2 × 10¹⁹ par seconde", b18: "marge ≈ 0,1 V", b19: "≈ 130 °C · ≈ 180 °C · > 600 °C" },
  holds: { b16: 1.2, b17: 1.2 },
  anchors: {
    "layered-oxide": [28, 26, H], "lithium-ion": WAY[OWN], "conductive-binder": bead(14, 8), electrolyte: [55, 46, H], separator: bead(X.se + 4.5, 15), "electron-path": [148, CH.y - 4, WZ + 1], "current-collectors": [X.cu + 3, 20, H + 6],
    graphite: [115, 26, H], "lithium-plating": bead(X.an + 8, 50), "charge-rate": [CH.x + 20, CH.y + 12, CHZ], "thermal-runaway": [X.se + 5, 21, H],
  },
  extraCss: CSS + `
.hwf-figure .bt-liquid{fill:color-mix(in srgb,#5b8ca8 34%,var(--anatomy-shade-1))}
.hwf-figure .ly-g{stroke-width:.7px;stroke-linejoin:round;transition:fill .45s,stroke .45s}
.hwf-figure .ly-ox{fill:color-mix(in srgb,var(--anatomy-top) 58%,var(--anatomy-lo));stroke:var(--anatomy-hi)}
.hwf-figure .ly-ox2{fill:color-mix(in srgb,var(--anatomy-lo) 72%,var(--anatomy-mid));opacity:.7;transition:fill .45s}
.hwf-figure .ly-gr{fill:var(--anatomy-shade-3);stroke:var(--anatomy-mid)}
.hwf-figure .ly-gr2{fill:var(--anatomy-face);transition:fill .45s}
.hwf-figure .ly-c{fill:var(--anatomy-shade-0);stroke:var(--anatomy-mid);stroke-width:.4px;transition:fill .45s,stroke .45s}
.hwf-figure .ly-sep .iso-top{fill:color-mix(in srgb,var(--anatomy-hi) 74%,var(--anatomy-lo))}
.hwf-figure .ly-sep .iso-shade[data-shade]{fill:color-mix(in srgb,var(--anatomy-hi) 58%,var(--anatomy-lo))}
.hwf-figure .ly-sep .iso-shade[data-shade="0"],.hwf-figure .ly-sep .iso-shade[data-shade="1"]{fill:var(--anatomy-mid)}
.hwf-figure .ly-pore{fill:var(--anatomy-faint);transition:fill .45s}
.hwf-figure .ly-hot{fill:#e2703a;opacity:.42;filter:blur(3px);transition:opacity .45s}
.hwf-figure .ly-melt{fill:none;stroke:#f0a070;stroke-width:1.6px;stroke-linejoin:round;stroke-linecap:round}
.hwf-figure .ly-li{fill:var(--anatomy-hi);stroke:var(--anatomy-shade-1);stroke-width:.4px;transition:fill .45s}
.hwf-figure .ly-solv{fill:#7fb2cc;stroke:var(--anatomy-shade-0);stroke-width:.4px;opacity:.9;transition:fill .45s}
.hwf-figure .ly-ion{fill:var(--anatomy-hi);stroke:var(--anatomy-shade-0);stroke-width:.6px;transition:fill .45s}
.hwf-figure .hwf-card[data-on] .bt-liquid{fill:color-mix(in srgb,var(--anatomy-lit) 38%,var(--anatomy-lit-shade))}
.hwf-figure .hwf-card[data-on] .ly-ox{fill:var(--anatomy-lit-top);stroke:var(--anatomy-lit)}
.hwf-figure .hwf-card[data-on] .ly-ox2{fill:color-mix(in srgb,var(--anatomy-lit-top) 64%,var(--anatomy-lit))}
.hwf-figure .hwf-card[data-on] .ly-gr{fill:var(--anatomy-lit-shade);stroke:var(--anatomy-lit)}
.hwf-figure .hwf-card[data-on] .ly-gr2{fill:var(--anatomy-lit-top)}
.hwf-figure .hwf-card[data-on] .ly-c{fill:var(--anatomy-lit);stroke:var(--anatomy-lit-shade)}
.hwf-figure .hwf-card[data-on] .ly-sep .iso-top{fill:color-mix(in srgb,var(--anatomy-lit) 82%,var(--anatomy-lit-top))}
.hwf-figure .hwf-card[data-on] .ly-sep .iso-shade[data-shade]{fill:color-mix(in srgb,var(--anatomy-lit) 60%,var(--anatomy-lit-top))}
.hwf-figure .hwf-card[data-on] .ly-hot{opacity:.95}
.hwf-figure .hwf-card[data-on] .ly-li,.hwf-figure .hwf-card[data-on] .ly-ion{fill:#fff}
.hwf-figure .hwf-card[data-on] .ly-solv{fill:var(--anatomy-lit)}
`,
  en: {
    title: "Between the grains",
    label: "A block cut from one stage of the ribbon, its front face polished. From left to right: an aluminium foil, a heap of round oxide grains surrounded by tiny carbon beads, a white film full of pores, a bed of flattened, sheeted graphite grains, a copper foil. Ions, each surrounded by four molecules, float in the gaps. In front, two wires link the foils to a charger lying on the table.",
    caption: "One stage of the ribbon in true proportion, 151 micrometres across, a little more than a thick hair. The ions are drawn thousands of times too large. Two accidents are shown on purpose: spiky lithium metal on the graphite, to the right of the film, and a melted patch at the top of the film. A healthy cell has neither.",
    readouts: { b15: "Li → Li⁺ + e⁻", b16: "9 µm: ≈ 10 s of drift", b17: "≈ 2 × 10¹⁹ per second", b18: "margin ≈ 0.1 V", b19: "≈ 130 °C · ≈ 180 °C · > 600 °C" },
  },
});
