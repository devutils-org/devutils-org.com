// Phase « La carte, sans son capot » (w05–w09) of the Wi-Fi page journey, drawn with the anatomy
// skill, framed by ../journey.mjs.
// The object: an M.2 2230 Wi-Fi card (22 × 30 mm), its shielding lid set down behind it. From left
// to right: the half-moon of the screw, two antenna connectors (one cable plugged in, the other
// lifted), and for each antenna a diplexer, a 6 GHz filter and front-end modules; then the main
// chip, half of its package cut away over the die, the crystal, the regulator with its inductors,
// and the gold edge facing a slice of its slot.
// 1 world unit = 0.2 mm. x: from the screw to the slot; y: across the card, toward the viewer.
import { journey } from "../journey.mjs";
import { tools, CSS } from "./parts/kit.js";

const PB = 4, W = 110, LEN = 150;
const CON = [[11, 23], [11, 87]];
const MOON = [0, 55, 9];
const FR = { x: 23, y: 4, w: 112, d: 102 };
const LIDP = { x: 8, y: -128, w: 114, d: 104 };
const SOC = { x: 80, y: 33, w: 44, d: 44 };
const SZ = PB + 5;
const DIE = { x: SOC.x + 7, y: SOC.y + 7, w: 30, d: 30 };
const DZ = PB + 2.4;
const XT = { x: 100, y: 88, w: 11, d: 8.5 };
const KEY = [36, 46];
const SLOT = { x: 160, y: 2, w: 20, d: 106 };
const chainY = [23, 87];

const J = await journey({
  page: "wifi", phase: "card",
  fit: [[LIDP.x, LIDP.y, 8], [LIDP.x + LIDP.w, LIDP.y, 8], [LIDP.x, LIDP.y + 60, 0], [0, W, 0], [-34, 87, 26], [LEN, W, 0], [SLOT.x + 34, SLOT.y - 6, 0], [SLOT.x + 34, SLOT.y + SLOT.d + 6, -6], [SLOT.x, SLOT.y + SLOT.d + 6, -6]],
  azimuth: 43, elevation: 41, height: 540, pad: 14,
});
const { k, P, at, S, L, D, poly, card } = J;
const T = tools(J);
const { range, g, slab, cyl, onX, onY, onZ, fill, shade, line, cable, bend, paint, box, mlcc, chip } = T;

// ---------- the lid, set down behind the card ----------
function lid() {
  const p = LIDP, h = 8, z = 0, out = [`<path class="iso-halo" d="${k.haloOf({ ...p, r: 3 }, 0, h, P)}"/>`];
  out.push(g("metal", slab(p, z, h, "hi", { r: 3, bevel: 0.8 })));
  // pressed step, vent holes, the certification label
  out.push(L(k.planOutline(k.insetPlan({ ...p, r: 3 }, 4), z + h, P, 4), { tone: "mid" }));
  const holes = range(11, (i) => range(3, (j) => k.ring(p.x + 14 + i * 8.6, p.y + 12 + j * 8, 1.7, z + h, P, 14)).join("")).join("");
  out.push(fill("void", holes), L(holes, { tone: "lo" }));
  const lab = { x: p.x + 16, y: p.y + 44, w: 82, d: 46, r: 1.5 };
  out.push(`<path class="wf-label" d="${k.planOutline(lab, z + h, P, 4)}"/>`, L(k.planOutline(lab, z + h, P, 4), { tone: "hi" }));
  out.push(L([[7, 44], [13, 36], [19, 50]].map(([y, w]) => line([[lab.x + 6, lab.y + y], [lab.x + 6 + w, lab.y + y]], z + h)).join(""), { tone: "hi", free: true }));
  out.push(fill("bar", range(22, (i) => (i % 3 === 2 ? "" : onZ(z + h, lab.x + 6 + i * 2.4, lab.y + 27, lab.x + 6 + i * 2.4 + (i % 4 ? 1 : 1.7), lab.y + 40))).join("")), L(k.planOutline({ x: lab.x + 64, y: lab.y + 26, w: 13, d: 13, r: 0.4 }, z + h, P, 1), { tone: "hi" }), fill("bar", range(4, (i) => range(4, (j) => ((i * 7 + j * 5) % 3 ? onZ(z + h, lab.x + 65 + i * 2.9, lab.y + 27 + j * 2.9, lab.x + 67.2 + i * 2.9, lab.y + 29.2 + j * 2.9) : "")).join("")).join("")));
  // small solder feet along the bottom edge
  const feet = [...range(9, (i) => onY(p.y + p.d, p.x + 9 + i * 11, 0, p.x + 14 + i * 11, 2)), ...range(8, (i) => onX(p.x + p.w, p.y + 9 + i * 11.4, 0, p.y + 14 + i * 11.4, 2))].join("");
  out.push(fill("void", feet), L(feet, { tone: "mid" }));
  return card("shield", out.join(""));
}

// ---------- the board: outline, traces, gold edge ----------
function board() {
  const [mx, my, mr] = MOON, E0 = 137;
  const moon = range(15, (i) => { const a = Math.PI / 2 - (i / 14) * Math.PI; return [mx + mr * Math.cos(a), my + mr * Math.sin(a)]; });
  const ring = [[0, 1], [1, 0], [E0, 0], [E0, 3], [LEN - 1, 3], [LEN, 4], [LEN, KEY[0]], [E0 + 1, KEY[0]], [E0 + 1, KEY[1]], [LEN, KEY[1]], [LEN, W - 4], [LEN - 1, W - 3], [E0, W - 3], [E0, W], [1, W], [0, W - 1], ...moon];
  const out = [`<path class="iso-halo" d="${k.haloOf({ x: 0, y: 0, w: LEN, d: W, r: 2 }, -2, 4, P)}"/>`];
  out.push(card("wifi-card", g("pcb", S(k.extrude(ring, 0, PB, P, { convex: false }), { tone: "hi", crease: "mid" })) + L(poly([[0, W, 1.6], [E0, W, 1.6]]) + poly([[LEN, KEY[1], 2], [LEN, W - 4, 2]]), { tone: "faint" })));
  // plated half-moon, stitching vias along the edges
  out.push(card("wifi-card", g("gold", `<path class="iso-top" d="${line([...moon, ...range(15, (i) => { const a = -Math.PI / 2 + (i / 14) * Math.PI; return [mx + (mr + 5) * Math.cos(a), my + (mr + 5) * Math.sin(a)]; })], PB)}Z"/>`) + L(line(range(15, (i) => { const a = -Math.PI / 2 + (i / 14) * Math.PI; return [mx + (mr + 5) * Math.cos(a), my + (mr + 5) * Math.sin(a)]; }), PB), { tone: "mid" })));
  out.push(D([...range(33, (i) => at([4 + i * 4, 2, PB])), ...range(33, (i) => at([4 + i * 4, W - 2, PB]))], { size: 0.6, tone: "mid" }));
  // antenna traces, each between two rows of ground vias
  const rf = [], vias = [];
  chainY.forEach((y, n) => {
    const s = n ? -1 : 1;
    rf.push(line([[15, y], [29, y]], PB), line([[38, y], [43, y]], PB), line([[52, y], [57, y]], PB), line([[73, y + 3 * s], [78, y + 3 * s], [86, y + 11 * s], [86, n ? SOC.y + SOC.d : SOC.y]], PB), line([[34, y + 4 * s], [34, y + 16 * s], [44, y + 16 * s]], PB), line([[57, y + 16 * s], [80, 55 - 13 * s]], PB));
    range(7, (i) => vias.push(at([17 + i * 2, y - 3, PB]), at([17 + i * 2, y + 3, PB])));
    range(4, (i) => vias.push(at([74.5 + i * 2.6, y - 1 + i * 2.6 * s, PB])));
  });
  out.push(card("wifi-card", `<path class="wf-rf" d="${rf.join("")}"/>` + D(vias, { size: 0.6, tone: "mid" })));
  // the PCI Express and USB pairs to the edge, the supply area
  const pairs = range(4, (i) => [0, 1.3].map((o) => { const y0 = 50 + i * 6 + o, y1 = 54 + i * 9 + o; return line([[SOC.x + SOC.w, y0], [126, y0], [132, y1], [E0 + 2, y1]], PB); }).join("")).join("");
  out.push(card("wifi-soc", L(pairs, { tone: "mid" })));
  const area = [[E0 + 2, 8], [112, 8], [112, 28], [E0 + 2, 28]];
  out.push(card("card-power", fill("copper", line(area, PB) + "Z") + L(line([...area.slice(0, 4)], PB), { tone: "mid" }) + L(line([[118, 28], [118, 33]], PB) + line([[114, 28], [114, 33]], PB), { tone: "mid" })));
  // gold contacts
  const f = range(43, (i) => 5.2 + i * 2.4).filter((y) => y < KEY[0] - 1 || y > KEY[1] + 0.6);
  const d = f.filter((y) => y < W - 4).map((y) => onZ(PB, E0 + 3, y - 0.8, LEN - 0.4, y + 0.8)).join("");
  out.push(card("wifi-card", fill("goldf", d) + L(d, { tone: "mid" })));
  return out.join("");
}

// ---------- parts ----------
const leads = (x, y, w, d, n) => fill("tin", range(n, (i) => { const o = ((i + 0.5) * w) / n - 0.7, q = ((i + 0.5) * d) / n - 0.7; return onZ(PB, x + o, y + d, x + o + 1.4, y + d + 1.3) + onZ(PB, x + w, y + q, x + w + 1.3, y + q + 1.4) + onZ(PB, x + o, y - 1.3, x + o + 1.4, y) + onZ(PB, x - 1.3, y + q, x, y + q + 1.4); }).join(""));
function connector([x, y]) {
  return card("antenna-connector", slab({ x: x - 6.5, y: y - 6.5, w: 13, d: 13 }, PB, 1.4, "hi", { r: 1 }) + fill("goldf", onZ(PB, x - 9, y - 3, x - 6.5, y + 3) + onZ(PB, x + 6.5, y - 2, x + 9, y + 2)) +
    g("gold", cyl(x, y, 5, PB + 1.4, 3.4, "hi")) + fill("void", k.ring(x, y, 3.8, PB + 4.8, P, 24)) + L(k.ring(x, y, 3.8, PB + 4.8, P, 24), { tone: "hi" }) + g("gold", cyl(x, y, 1, PB + 2, 3, "hi", "none", 12)));
}
function plug([x, y], z, far) {
  const pts = bend([[x - 1, y, z + 3], [x - 14, y, z + 3], far[0], far[1]], 14, 8);
  return card("coax antenna-connector", cable(pts, 5, "wf-white") + g("gold", slab({ x: x - 9, y: y - 2.6, w: 6, d: 5.2 }, z + 0.6, 4, "hi") + cyl(x, y, 6, z, 4.6, "hi")) + L(k.ring(x, y, 3.6, z + 4.6, P, 24), { tone: "mid" }));
}
function soc() {
  const { x, y, w, d } = SOC, out = [];
  out.push(g("dark", slab(SOC, PB, 2.4, "hi", { r: 0.6 })));
  // the bare half: laminate, bond wires, die
  out.push(fill("soft", onZ(PB + 2.4, x + 1, y + 1, x + w - 1, y + d - 1)));
  out.push(g("metal", slab(DIE, PB + 2.4, 1.2, "hi", { r: 0.2 })));
  const z = PB + 3.6, b = (cls, a, c, e, f) => fill(cls, onZ(z, DIE.x + a, DIE.y + c, DIE.x + a + e, DIE.y + c + f)) + L(onZ(z, DIE.x + a, DIE.y + c, DIE.x + a + e, DIE.y + c + f), { tone: "mid" });
  // logic, memories (the firmware's), radio corner with its coils
  out.push(b("deep", 11, 1, 18, 13), b("deep", 11, 15, 10, 14));
  out.push(L(range(5, (i) => line([[DIE.x + 11, DIE.y + 3.4 + i * 2.3], [DIE.x + 29, DIE.y + 3.4 + i * 2.3]], z)).join(""), { tone: "lo" }));
  const coil = (cx, cy, r) => L(k.pathOf(T.spiral(DIE.x + cx, DIE.y + cy, r, 2, z, 0.9).map(at)), { tone: "hi", free: true });
  out.push(b("lite", 1, 1, 9, 28), coil(5.5, 6, 3.2), coil(5.5, 14.6, 3.2), coil(5.5, 23.4, 3.2));
  const wires = range(12, (i) => { const u = 1.5 + i * 2.45; return poly([[DIE.x + u, DIE.y + DIE.d - 0.6, z], [DIE.x + u, DIE.y + DIE.d + 2.4, z + 1.8], [DIE.x + u, DIE.y + DIE.d + 5, PB + 2.4]]) + poly([[DIE.x + DIE.w - 0.6, DIE.y + u, z], [DIE.x + DIE.w + 2.4, DIE.y + u, z + 1.8], [DIE.x + DIE.w + 5, DIE.y + u, PB + 2.4]]); }).join("");
  const mem = card("wifi-firmware wifi-soc", fill("lite", range(3, (i) => range(4, (j) => onZ(z, DIE.x + 22 + i * 2.4, DIE.y + 15.4 + j * 3.4, DIE.x + 24 + i * 2.4, DIE.y + 18.2 + j * 3.4)).join("")).join("")) + L(onZ(z, DIE.x + 21.6, DIE.y + 15, DIE.x + 29.2, DIE.y + 29), { tone: "hi" }) + L(range(3, (i) => range(4, (j) => onZ(z, DIE.x + 22 + i * 2.4, DIE.y + 15.4 + j * 3.4, DIE.x + 24 + i * 2.4, DIE.y + 18.2 + j * 3.4)).join("")).join(""), { tone: "hi" }));
  // what is left of the moulding: the far corner
  const kept = [[x, y], [x + w, y], [x + w, y + 5], [x + 7, y + 7], [x + 5, y + d], [x, y + d]];
  const wall = S(k.extrude(kept, PB + 2.4, 3, P, { convex: false }), { tone: "hi", crease: "mid" });
  return card("wifi-soc", leads(x, y, w, d, 15) + out.join("") + g("dark", wall)) + mem + card("wifi-soc", `<path class="wf-bond" d="${wires}"/>`);
}
function parts() {
  const it = [];
  CON.forEach((c) => it.push(box(c[0] - 9, c[1] - 6.5, PB, 18, 13, 5, connector(c))));
  // the shield's frame: four walls, open toward the parts
  const wall = (x, y, w, d) => it.push(box(x, y, PB, w, d, 3.4, card("shield", g("metal", slab({ x, y, w, d }, PB, 3.4, "hi", { r: 0, crease: "none" })))));
  const { x, y, w, d } = FR;
  wall(x, y, w, 1.8); wall(x, y + d - 1.8, w, 1.8); wall(x + w - 1.8, y + 1.8, 1.8, d - 3.6);
  wall(x, y + 1.8, 1.8, 13); wall(x, 28, 1.8, 54); wall(x, 92, 1.8, y + d - 1.8 - 92);
  wall(x + 1.8, 54, 50, 1.8); // partition between the two chains
  chainY.forEach((cy, n) => {
    const s = n ? -1 : 1;
    // diplexer, then the 6 GHz filter: small ceramic blocks with end terminations
    const cer = (px, pw, pd, ids) => it.push(box(px, cy - pd / 2, PB, pw, pd, 4, card(ids, g("cer", slab({ x: px, y: cy - pd / 2, w: pw, d: pd }, PB, 4, "hi", { r: 0.4 })) + fill("tin", onZ(PB + 4, px, cy - pd / 2, px + 1.6, cy + pd / 2) + onZ(PB + 4, px + pw - 1.6, cy - pd / 2, px + pw, cy + pd / 2)) + L(onZ(PB + 4, px + 3, cy - pd / 2 + 1.4, px + pw - 3, cy + pd / 2 - 1.4), { tone: "mid" }))));
    cer(29, 9.4, 7.6, "band-filter"); cer(43, 9.4, 7.6, "band-filter");
    // front-end modules: 6 GHz, and the smaller one of the other bands
    const fx = 57, fy = cy - 8 + 3 * s;
    it.push(box(fx - 1.3, fy - 1.3, PB, 18.6, 18.6, 4, card("front-end", leads(fx, fy, 16, 16, 5) + g("dark", slab({ x: fx, y: fy, w: 16, d: 16 }, PB, 4, "hi", { r: 0.5 })) + L(k.planOutline({ x: fx + 2.4, y: fy + 2.4, w: 11.2, d: 11.2, r: 0.6 }, PB + 4, P, 2) + line([[fx + 5, fy + 7], [fx + 11.6, fy + 7]], PB + 4) + line([[fx + 5, fy + 10], [fx + 9.6, fy + 10]], PB + 4), { tone: "mid", free: true }) + D([at([fx + 1.4, fy + 1.4, PB + 4])], { size: 0.8, tone: "hi" }))));
    const oy = cy + 16 * s - 5.5;
    it.push(box(44, oy, PB, 13, 11, 3.6, leads(44, oy, 13, 11, 4) + g("dark", slab({ x: 44, y: oy, w: 13, d: 11 }, PB, 3.6, "hi", { r: 0.4 })) + D([at([45.6, oy + 1.6, PB + 3.6])], { size: 0.8, tone: "hi" })));
    for (const [px, o, a] of [[30, -11, "x"], [37, -11, "x"], [45, -11, "x"], [62, -13, "y"], [68, -13, "y"], [29, 12, "x"], [66, 21, "x"], [66, 25, "x"]]) if (!(px === 30 && n === 0 && o === 12)) it.push(mlcc(px + 1, cy + o * s, PB, a, 2.4));
  });
  it.push(box(SOC.x - 1.3, SOC.y - 1.3, PB, SOC.w + 2.6, SOC.d + 2.6, 6, soc()));
  // the crystal: ceramic base, metal lid
  it.push(box(XT.x, XT.y, PB, XT.w, XT.d, 4.4, card("crystal", slab(XT, PB, 1.8, "hi", { r: 0.8 }) + g("metal", slab(k.insetPlan({ ...XT, r: 1 }, 0.8), PB + 1.8, 2.4, "hi", { r: 1 })) + L(k.planOutline(k.insetPlan({ ...XT, r: 1 }, 2), PB + 4.2, P, 3), { tone: "mid" }))));
  it.push(box(94, 88, PB, 3, 9, 2, card("crystal", mlcc(96, 90, PB, "y", 2).svg + mlcc(96, 94.6, PB, "y", 2).svg)));
  // the regulator, its three inductors and its capacitors
  it.push(chip(97, 10, PB, 11, 11, 3, "")); it[it.length - 1].svg = card("card-power", it[it.length - 1].svg);
  range(2, (i) => { const px = 114 + i * 10, py = 9.5; it.push(box(px, py, PB, 8.4, 8.4, 6, card("card-power", fill("tin", onZ(PB, px - 0.8, py + 1.5, px, py + 7)) + g("coil", slab({ x: px, y: py, w: 8.4, d: 8.4 }, PB, 6, "hi", { r: 1.4 })) + L(k.planOutline({ x: px + 1.8, y: py + 1.8, w: 4.8, d: 4.8, r: 1 }, PB + 6, P, 3), { tone: "mid" })))); });
  for (const [px, py, a] of [[115, 23, "y"], [119, 23, "y"], [123, 23, "y"], [127, 23, "y"], [131, 23, "y"], [101, 25, "x"], [107, 25, "x"]]) { const m = mlcc(px, py, PB, a, 2.5); m.svg = card("card-power", m.svg); it.push(m); }
  // decoupling round the main chip, and a row before the edge
  for (const [px, py, a] of [[128, 38, "y"], [128, 44, "y"], [76, 82, "x"], [83, 82, "x"], [90, 82, "x"], [118, 82, "x"], [125, 82, "x"], [118, 90, "y"], [122, 90, "y"], [126, 90, "y"], [118, 97, "y"], [122, 97, "y"], [84, 98, "x"], [84, 93, "x"], [90, 14, "x"], [90, 19, "x"], [84, 14, "x"], [130, 66, "y"], [130, 72, "y"]]) it.push(mlcc(px, py, PB, a, 2.2));
  return paint(it);
}

// ---------- a slice of the slot and of the motherboard ----------
function slot() {
  const s = SLOT, out = [];
  out.push(g("pcb", slab({ x: s.x - 4, y: s.y - 6, w: 38, d: s.d + 12 }, -8, 3, "mid", { r: 1.5 })));
  out.push(L(range(4, (i) => [0, 1.3].map((o) => line([[s.x + s.w, 54 + i * 9 + o], [s.x + 34, 54 + i * 9 + o]], -5)).join("")).join("") + range(3, (i) => line([[s.x + s.w, 10 + i * 5], [s.x + 34, 10 + i * 5]], -5)).join(""), { tone: "mid" }));
  out.push(g("dark", slab(s, -5, 6, "hi", { r: 0.8 })));
  const pin = range(43, (i) => s.y + 3.2 + i * 2.4).filter((y) => y < KEY[0] - 1 || y > KEY[1] + 0.6);
  out.push(fill("goldf", pin.map((y) => onZ(1, s.x + 1, y - 0.7, s.x + 13, y + 0.7)).join("")));
  // back half of the body, the key rib
  out.push(g("dark", slab({ x: s.x + 11, y: s.y, w: 9, d: s.d }, 1, 8, "hi", { r: 0.8 }) + slab({ x: s.x, y: s.y, w: 11, d: 2.6 }, 1, 8, "hi") + slab({ x: s.x + 1, y: KEY[0] + 2, w: 10, d: 5 }, 1, 5, "hi") + slab({ x: s.x, y: s.y + s.d - 2.6, w: 11, d: 2.6 }, 1, 8, "hi")));
  return card("m2-slot", out.join(""));
}

const c0 = [...CON[0], PB + 5], ff = [65, 26];
J.write({
  file: "card", fig: "Fig 2", title: "La carte, sans son capot",
  label: "Une carte Wi-Fi M.2 posée à plat, son capot métallique troué et étiqueté posé derrière elle. À gauche, la demi-lune de la vis et deux connecteurs dorés : un câble coaxial est clipsé sur l'un, l'autre est soulevé. Un cadre de métal entoure deux rangées semblables de filtres céramiques et de modules d'entrée, une par antenne. Au milieu à droite, la puce principale, dont le boîtier est ouvert sur le silicium ; devant elle le quartz, derrière elle le régulateur et ses bobines. À droite, les contacts dorés face à une tranche de leur slot.",
  caption: "Une carte M.2 2230, 22 × 30 mm, avec une disposition typique : chaque fabricant place ses pièces à sa façon, et certains logent les modules d'entrée dans la puce principale. Le boîtier de la puce est découpé pour montrer le silicium ; un des deux câbles est soulevé.",
  body: [lid(), slot(), board(), parts(), plug(CON[0], PB + 4.8, [[-20, 8, 6], [-46, -14, 2]]), plug(CON[1], PB + 22, [[-24, 92, 22], [-40, 104, 6]])],
  paths: {
    w05: [[-20, 10, 8], [-3, 23, PB + 8], c0, [15, 23, PB], [29, 23, PB + 4]],
    w06: [c0, [15, 23, PB], [29, 23, PB + 4], [38, 23, PB + 4], [43, 23, PB + 4], [52, 23, PB + 4], [57, 25, PB + 4]],
    w07: [[52, 23, PB + 4], [57, 25, PB + 4], [73, 26, PB + 4], [78, 26, PB], [86, 34, PB]],
    w08: [[XT.x + 5, XT.y + 4, PB + 4.2], [XT.x + 5, 78, PB], [XT.x + 4, 70, PB + 3.6]],
    w09: [[73, 26, PB + 4], [78, 26, PB], [86, 34, PB + 2], [DIE.x + 5, DIE.y + 8, PB + 3.6], [DIE.x + 18, DIE.y + 8, PB + 3.6], [DIE.x + 25, DIE.y + 22, PB + 3.6], [SOC.x + SOC.w, 57, PB], [LEN, 63, PB]],
  },
  readouts: { w05: "≈ 15 nW · connecteurs ≈ 2 mm", w06: "≈ 5,9 à 7,1 GHz passent", w07: "recevoir ou émettre · bascule < 1 µs", w08: "20 ppm × 6,185 GHz = 124 kHz", w09: "3,3 V · ≈ 1 à 2 W" },
  anchors: { "antenna-connector": [11, 87, PB + 5], shield: [LIDP.x + 57, LIDP.y + 30, 8], "band-filter": [47, 23, PB + 4], "front-end": [65, 84, PB + 4], crystal: [XT.x + 5.5, XT.y + 4, PB + 4.4], "wifi-soc": [DIE.x + 14, DIE.y + 8, PB + 3.6], "wifi-firmware": [DIE.x + 26, DIE.y + 22, PB + 3.6], "card-power": [128, 13, PB + 6], "m2-slot": [SLOT.x + 15, 90, 9], "wifi-card": [30, 100, PB], coax: [-14, 13, 8] },
  extraCss: CSS + `
.wf-label{fill:color-mix(in srgb,var(--anatomy-mid) 60%,var(--anatomy-hi))}
.wf-label ~ .iso-line:not([data-tone="lo"]){stroke:var(--anatomy-shade-1)}
.wf-bar{fill:var(--anatomy-shade-1)}
.wf-rf{fill:none;stroke:color-mix(in srgb,var(--anatomy-mid) 60%,#d8b36c);stroke-width:1.25px;vector-effect:none!important;stroke-linejoin:round}
.wf-copper{fill:color-mix(in srgb,var(--anatomy-faint) 70%,#d8b36c)}
.hwf-card[data-on] .wf-copper{fill:var(--anatomy-lit-shade)}
.wf-cer .iso-top{fill:color-mix(in srgb,var(--anatomy-mid) 70%,#e8dcc0)}
.wf-cer .iso-shade{fill:color-mix(in srgb,var(--anatomy-lo) 80%,#e8dcc0)}
.hwf-card[data-on] .wf-cer .iso-top,.hwf-card[data-on] .wf-coil .iso-top,.hwf-card[data-on] .wf-dark .iso-top,.hwf-card[data-on] .wf-metal .iso-top{fill:var(--anatomy-lit-top)}
.hwf-card[data-on] .wf-cer .iso-shade,.hwf-card[data-on] .wf-metal .iso-shade.iso-shade{fill:var(--anatomy-lit-shade)}
.wf-coil .iso-top{fill:var(--anatomy-faint)}
.wf-bond{fill:none;stroke:#d8b36c;stroke-width:.4px;vector-effect:none!important}
`,
  en: {
    title: "The card with its lid off",
    label: "An M.2 Wi-Fi card lying flat, its perforated and labelled metal lid set down behind it. On the left, the half-moon for the screw and two gold connectors: one coaxial cable is snapped on, the other is lifted. A metal frame surrounds two similar rows of ceramic filters and front-end modules, one per antenna. Centre right, the main chip, its package opened over the silicon; in front of it the crystal, behind it the regulator and its inductors. On the right, the gold contacts facing a slice of their slot.",
    caption: "An M.2 2230 card, 22 × 30 mm, with a typical layout: each maker places its parts its own way, and some put the front-end modules inside the main chip. The chip's package is cut open to show the silicon; one of the two cables is lifted.",
    readouts: { w05: "≈ 15 nW · connectors ≈ 2 mm", w06: "≈ 5.9 to 7.1 GHz pass", w07: "receive or transmit · flips in < 1 µs", w08: "20 ppm × 6.185 GHz = 124 kHz", w09: "3.3 V · ≈ 1 to 2 W" },
  },
});
