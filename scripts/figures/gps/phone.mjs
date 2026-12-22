// Phase « Le téléphone, ouvert » (g06–g09) of the GPS page journey, drawn with the anatomy skill, framed by ../journey.mjs.
// The object: the top half of a phone lying on its screen, back removed. The metal frame with its plastic
// joints; the stretch of frame that serves as the satellite antenna, lifted in tone, with its spring; the
// logic board with one shield can taken off and set down on the battery; the filter, the amplifier, the
// receiver chip, the compensated crystal, the mobile modem; three cameras, the flash, the battery.
// 1 world unit = 0.25 mm for the phone; the filter, the amplifier and the crystal are drawn 2 to 3 times too big.
// x: from the cut to the top of the phone, y: across, toward the viewer.
import { journey } from "../journey.mjs";
import { tools, CSS } from "./parts/kit.js";

const LX = 400, W = 296, R = 44, TH = 6, TOP = 24, FL = 5;
const BZ = 11; // top of the board
const J = await journey({ page: "gps", phase: "phone", fit: [[0, 0, TOP], [LX, 0, TOP], [0, W, 0], [LX - 10, W - 10, 0], [LX, 60, 0], [170, W, 0]], azimuth: 57, elevation: 50, height: 560, pad: 16 });
const { k, P, at, L, D, poly, card, S } = J;
const T = tools(J);
const { range, g, slab, cyl, onX, onY, onZ, fill, line, plan, tube, wire, bend, paint, box, mlcc, chip, coil } = T;

// ---------- the frame, as a path round the top of the phone ----------
const walk = (() => {
  const p = [], arc = (cx, cy, a0, a1) => range(13, (i) => { const a = ((a0 + ((a1 - a0) * i) / 12) * Math.PI) / 180; p.push([cx + R * Math.cos(a), cy + R * Math.sin(a), Math.cos(a), Math.sin(a)]); });
  p.push([0, W, 0, 1]); arc(LX - R, W - R, 90, 0); arc(LX - R, R, 0, -90); p.push([0, 0, 0, -1]);
  return p;
})();
const dist = walk.reduce((a, q, i) => [...a, i ? a[i - 1] + Math.hypot(q[0] - walk[i - 1][0], q[1] - walk[i - 1][1]) : 0], []);
const TOTAL = dist[dist.length - 1];
const pick = (s) => { let i = 1; while (i < dist.length - 1 && dist[i] < s) i++; const t = (s - dist[i - 1]) / (dist[i] - dist[i - 1]); return walk[i - 1].map((v, j) => v + (walk[i][j] - v) * t); };
const cutOf = (a, b) => [pick(a), ...walk.filter((_, i) => dist[i] > a + 0.01 && dist[i] < b - 0.01), pick(b)];
const strip = (a, b, o = 0, th = TH) => { const c = cutOf(a, b); return [...c.map(([x, y, nx, ny]) => [x - nx * o, y - ny * o]), ...c.map(([x, y, nx, ny]) => [x - nx * (o + th), y - ny * (o + th)]).reverse()]; };
const J1 = 318, J2 = 318 + 210, J3 = dist[14] + 60; // plastic joints: the antenna runs from J1 to J2
const SIDE = dist[dist.length - 2] - 20; // where the far wall begins
const rail = (a, b, cls, ids) => card(ids, g(cls, S(k.extrude(strip(a, b), 0, TOP, P, { convex: false }), { tone: "hi", crease: "mid" })) + L(poly(cutOf(a, b).filter(([, , nx, ny]) => nx * T.VIEW[0] + ny * T.VIEW[1] > 0).map(([x, y]) => [x, y, 6])), { tone: "lo" }));
void J3;

// ---------- the floor: back of the screen, graphite, the cut ----------
function floor() {
  const body = [[0, W], ...cutOf(0, TOTAL).slice(1, -1).map(([x, y]) => [x, y]), [0, 0]];
  const out = [`<path class="iso-halo" d="${k.haloOf(plan(0, 0, LX, W, R), -4, 8, P)}"/>`];
  out.push(g("glass", S(k.extrude(body, -2, FL + 2, P, { convex: true }), { tone: "mid", crease: "none" })));
  out.push(`<path class="gp-bay" d="${line([[0, TH], ...cutOf(0, TOTAL).slice(1, -1).reverse().map(([x, y, nx, ny]) => [x - nx * TH, y - ny * TH]), [0, W - TH]], FL)}Z"/>`);
  // graphite sheet, screws, the ribbon of the screen
  return out.join("");
}
// ---------- the battery, cut across ----------
function battery() {
  const b = plan(0, 26, 178, W - 52, 5), out = [];
  out.push(g("cell", slab(b, FL, 13, "hi", { r: 5, bevel: 1.2 })));
  const z = FL + 13;
  out.push(L(k.planOutline(k.insetPlan(b, 7), z, P, 4), { tone: "lo" }));
  // printed label: rules and a square code
  out.push(L(range(6, (i) => line([[22, 190 + i * 9], [22 + [72, 90, 60, 84, 50, 76][i], 190 + i * 9]], z)).join(""), { tone: "mid", free: true }));
  out.push(L(k.planOutline(plan(124, 200, 32, 32, 1), z, P, 2), { tone: "mid" }), fill("lite", range(6, (i) => range(6, (j) => ((i * 5 + j * 3 + i * j) % 3 ? "" : onZ(z, 126 + i * 4.8, 202 + j * 4.8, 130 + i * 4.8, 206 + j * 4.8))).join("")).join("")));
  // pull tabs, and the flat cable toward the board
  out.push(fill("lite", onZ(z, 164, 60, 178, 84) + onZ(z, 164, 236, 178, 250)));
  out.push(g("gold", S(k.extrude([[178, 120], [214, 120], [214, 136], [178, 136]], FL + 5, 1.4, P), { tone: "mid" })));
  return out.join("");
}
// the shield can that was lifted off, upside up, on the battery
const CAN = plan(34, 48, 104, 104, 5);
function lid() {
  const z = FL + 13, out = [];
  out.push(g("metal", slab(CAN, z, 7, "hi", { r: 5, bevel: 1 })));
  out.push(L(k.planOutline(k.insetPlan(CAN, 6), z + 7, P, 4), { tone: "lo" }));
  const holes = range(7, (i) => range(4, (j) => k.ring(CAN.x + 20 + i * 11, CAN.y + 18 + j * 10, 2.2, z + 7, P, 14)).join("")).join("");
  out.push(fill("void", holes), L(holes, { tone: "lo" }));
  out.push(fill("void", range(9, (i) => onY(CAN.y + CAN.d, CAN.x + 8 + i * 10.4, z, CAN.x + 13 + i * 10.4, z + 2)).join("") + range(9, (i) => onX(CAN.x + CAN.w, CAN.y + 8 + i * 10.4, z, CAN.y + 13 + i * 10.4, z + 2)).join("")));
  return out.join("");
}

// ---------- the board ----------
const FIL = [338, 208], LNA = [312, 208], CHIP = { x: 254, y: 186, w: 34, d: 34 }, TC = { x: 254, y: 238, w: 20, d: 15 }, MODEM = { x: 206, y: 146, w: 36, d: 44 }, SPR = [372, 208];
function board() {
  const ring = [[190, 140], [234, 140], [240, 134], [346, 134], [352, 140], [386, 140], [386, 262], [376, 276], [196, 276], [190, 270]];
  const out = [card("", g("board", S(k.extrude(ring, FL + 2, BZ - FL - 2, P, { convex: false }), { tone: "hi", crease: "mid" })))];
  const z = BZ;
  // the band of the signal: antenna spring, filter, amplifier, chip
  out.push(card("gnss-antenna saw-filter", wire(line([[SPR[0] - 6, 208], [FIL[0] + 8, 208]], z), 2.2, "rf")));
  out.push(card("saw-filter lna", wire(line([[FIL[0] - 8, 208], [LNA[0] + 6, 208]], z), 2.2, "rf")));
  out.push(card("lna gnss-chip", wire(line([[LNA[0] - 6, 208], [CHIP.x + CHIP.w, 208]], z), 2.2, "rf")));
  // ground vias on both sides of it
  out.push(D(range(18, (i) => [-6, 6].map((o) => at([366 - i * 4.4, 208 + o, z]))).flat(), { size: 0.7, tone: "mid" }));
  out.push(card("tcxo", wire(line([[TC.x + 10, TC.y], [TC.x + 10, CHIP.y + CHIP.d]], z), 1.6, "rf")));
  // serial link to the modem
  out.push(card("assistance gnss-chip", wire(range(4, (i) => line([[MODEM.x + MODEM.w, 170 + i * 5], [CHIP.x - 9 + (3 - i) * 1.6, 170 + i * 5], [CHIP.x - 9 + (3 - i) * 1.6, 191 + i * 4], [CHIP.x, 191 + i * 4]], z)).join(""), 1)));
  // other tracks
  out.push(wire(range(5, (i) => line([[MODEM.x + 4 + i * 5, MODEM.y + MODEM.d], [MODEM.x + 4 + i * 5, 206 + i * 3], [204 + i * 5, 214 + i * 3], [204 + i * 5, 250]], z)).join(""), 0.8), wire(range(4, (i) => line([[300 + i * 5, 246], [300 + i * 5, 258 + i * 3], [340 + i * 4, 258 + i * 3]], z)).join(""), 0.8));
  out.push(D([...range(30, (i) => at([198 + i * 6, 271, z])), ...range(18, (i) => at([381, 146 + i * 6.4, z])), ...range(17, (i) => at([243 + i * 6, 138, z]))], { size: 0.7, tone: "mid" }));
  // the frame the shield can was soldered to
  return out.join("");
}
const leads = (x, y, w, d, n) => fill("tin", range(n, (i) => { const o = ((i + 0.5) * w) / n - 0.9, q = ((i + 0.5) * d) / n - 0.9; return onZ(BZ, x + o, y + d, x + o + 1.8, y + d + 1.8) + onZ(BZ, x + w, y + q, x + w + 1.8, y + q + 1.8); }).join(""));
function parts() {
  const it = [], z = BZ, wall = (x, y, w, d) => it.push(box(x, y, z, w, d, 3, g("metal", slab(plan(x, y, w, d), z, 3, "hi", { r: 0, crease: "none" }))));
  wall(198, 141, 126, 2); wall(198, 262, 126, 2); wall(198, 143, 2, 119); wall(322, 143, 2, 56); wall(322, 217, 2, 45);
  // filter: a ceramic case and its sealed lid, with the two combs showing
  const [fx, fy] = FIL, fz = z + 5;
  const comb = range(9, (i) => line([[fx - 5.4 + i * 1.35, fy - 3.4 + (i % 2)], [fx - 5.4 + i * 1.35, fy + 2.4 + (i % 2)]], fz)).join("") + line([[fx - 6, fy - 3.4], [fx + 6, fy - 3.4]], fz) + line([[fx - 6, fy + 3.4], [fx + 6, fy + 3.4]], fz);
  it.push(box(fx - 9, fy - 7, z, 18, 14, 5, card("saw-filter", g("cer", slab(plan(fx - 9, fy - 7, 18, 14, 1), z, 5, "hi")) + fill("void", onZ(fz, fx - 7, fy - 5, fx + 7, fy + 5)) + `<path class="gp-comb" d="${comb}"/>`)));
  // amplifier
  const [ax, ay] = LNA;
  it.push(box(ax - 7, ay - 7, z, 14, 14, 4.4, card("lna", leads(ax - 7, ay - 7, 14, 14, 3) + g("dark", slab(plan(ax - 7, ay - 7, 14, 14, 0.8), z, 4.4, "hi")) + D([at([ax - 4.6, ay - 4.6, z + 4.4])], { size: 1, tone: "hi" }) + L(line([[ax - 3.5, ay - 2.5], [ax - 3.5, ay + 3.5], [ax + 4, ay + 0.5]], z + 4.4) + "Z", { tone: "hi" }))));
  it.push(mlcc(ax + 1, ay + 16, z, "x", 4)); it[it.length - 1].svg = card("lna", it[it.length - 1].svg);
  it.push(box(ax - 5, ay - 25, z, 10, 9, 4, card("lna", g("cer", slab(plan(ax - 5, ay - 25, 10, 9, 1), z, 4, "hi")) + coil(ax, ay - 20.5, 3.6, 1.6, z + 4, 1.6, 0.9))));
  // receiver chip, bare on top
  const c = CHIP, cz = z + 5;
  it.push(box(c.x - 1, c.y - 1, z, c.w + 3, c.d + 3, 5, card("gnss-chip", leads(c.x, c.y, c.w, c.d, 8) + g("dark", slab(plan(c.x, c.y, c.w, c.d, 1), z, 2, "hi")) + g("metal", slab(plan(c.x + 3, c.y + 3, c.w - 6, c.d - 6, 0.6), z + 2, 3, "hi")) + L(k.planOutline(plan(c.x + 6, c.y + 6, c.w - 12, c.d - 12, 1), cz, P, 2), { tone: "lo" }) + `<path class="gp-sat" d="${line([[c.x + 11, c.y + 17], [c.x + 17, c.y + 11], [c.x + 23, c.y + 17], [c.x + 17, c.y + 23]], cz)}Z"/>` + D([at([c.x + 5, c.y + 5, cz])], { size: 1, tone: "hi" }))));
  // the compensated crystal
  it.push(box(TC.x, TC.y, z, TC.w, TC.d, 7, card("tcxo", slab(plan(TC.x, TC.y, TC.w, TC.d, 1.6), z, 3, "hi") + g("metal", slab(plan(TC.x + 1.4, TC.y + 1.4, TC.w - 2.8, TC.d - 2.8, 2), z + 3, 4, "hi", { bevel: 0.6 })) + L(k.planOutline(plan(TC.x + 4, TC.y + 4, TC.w - 8, TC.d - 8, 1.4), z + 7, P, 3), { tone: "lo" }))));
  // the mobile modem and its memory
  const m = MODEM;
  it.push(box(m.x, m.y, z, m.w, m.d, 6, card("assistance", g("dark", slab(plan(m.x, m.y, m.w, m.d, 1), z, 6, "hi")) + L(k.planOutline(plan(m.x + 4, m.y + 4, m.w - 8, m.d - 8, 1), z + 6, P, 2) + range(3, (i) => line([[m.x + 9, m.y + 14 + i * 7], [m.x + [27, 24, 20][i], m.y + 14 + i * 7]], z + 6)).join(""), { tone: "mid", free: true }) + D([at([m.x + 6.5, m.y + 6.5, z + 6])], { size: 1, tone: "hi" }))));
  it.push(chip(206, 214, z, 30, 36, 5)); it.push(chip(286, 240, z, 26, 16, 4)); it.push(chip(296, 150, z, 20, 26, 4));
  it.push(chip(346, 150, z, 26, 28, 4)); it.push(chip(344, 236, z, 28, 22, 4));
  for (const [x, y, a] of [[246, 152, "y"], [252, 152, "y"], [258, 152, "y"], [264, 152, "y"], [274, 156, "x"], [284, 156, "x"], [272, 164, "x"], [282, 164, "x"], [262, 176, "x"], [272, 176, "x"], [244, 228, "y"], [244, 238, "y"], [244, 248, "y"], [280, 229, "x"], [290, 229, "x"], [300, 232, "x"], [331, 230, "y"], [331, 242, "y"], [331, 254, "y"], [331, 160, "y"], [331, 172, "y"], [331, 184, "y"], [342, 190, "x"], [352, 190, "x"], [362, 190, "x"], [352, 226, "x"], [362, 226, "x"]]) it.push(mlcc(x, y, z, a, 3.4));
  // the gold spring that touches the frame
  const [sx, sy] = SPR;
  it.push(box(sx - 6, sy - 5, z, 20, 10, 9, card("gnss-antenna", g("gold", slab(plan(sx - 6, sy - 5, 12, 10, 1), z, 1.6, "hi")) + tube(bend([[sx - 3, sy, z + 2], [sx + 4, sy, z + 2], [sx - 1, sy, z + 7], [sx + 14, sy, z + 8]], 4), 3.4, "gold"))));
  return paint(it);
}

// ---------- the cameras, the flash, small things of the top ----------
function cameras() {
  const it = [], base = FL, lens = (x, y, r, h) => {
    const z = base + h, out = [g("metal", slab(plan(x - r - 6, y - r - 6, 2 * r + 12, 2 * r + 12, 6), base, h - 4, "hi", { bevel: 1 }))];
    out.push(D(k.corners(plan(x - r - 6, y - r - 6, 2 * r + 12, 2 * r + 12), 4.5).map(([a, b]) => at([a, b, z - 4])), { size: 0.9, tone: "hi" }));
    out.push(cyl(x, y, r + 1, z - 4, 4, "hi", "mid", 40), fill("void", k.ring(x, y, r - 3, z, P, 40)), L(k.ring(x, y, r - 3, z, P, 40), { tone: "mid" }));
    out.push(`<path class="gp-lens" d="${k.ring(x, y, r * 0.62, z, P, 36)}"/>`, L(k.ring(x, y, r * 0.62, z, P, 36) + k.ring(x, y, r * 0.36, z, P, 28), { tone: "mid" }), `<path class="gp-glint" d="${k.ring(x - r * 0.22, y - r * 0.2, r * 0.12, z, P, 12)}"/>`);
    return box(x - r - 6, y - r - 6, base, 2 * r + 12, 2 * r + 12, h, out.join(""));
  };
  it.push(lens(238, 58, 24, 17), lens(312, 58, 24, 17), lens(362, 104, 15, 13));
  // flash and microphone
  it.push(box(352, 46, base, 20, 20, 6, slab(plan(352, 46, 20, 20, 3), base, 4, "hi") + g("gold", cyl(362, 56, 6.4, base + 4, 2, "hi", "mid", 24)) + L(k.ring(362, 56, 3.4, base + 6, P, 18), { tone: "mid" })));
  // flexible cables of the cameras, folded toward the board
  const flex = (x, w, y0, y1) => it.push(box(x, y0, base, w, y1 - y0, 3, g("gold", S(k.extrude([[x, y0], [x + w, y0], [x + w, y1], [x, y1]], base + 1, 1.2, P), { tone: "mid" })) + L(range(4, (i) => line([[x + ((i + 1) * w) / 5, y0], [x + ((i + 1) * w) / 5, y1]], base + 2.2)).join(""), { tone: "lo" })));
  flex(226, 20, 89, 139); flex(300, 20, 89, 133);
  // screws
  for (const [x, y] of [[198, 24], [274, 104], [384, 74], [366, 24]]) it.push(box(x - 5, y - 5, base, 10, 10, 3, g("metal", cyl(x, y, 5, base, 3, "hi", "mid", 20)) + L(line([[x - 2.6, y], [x + 2.6, y]], base + 3) + line([[x, y - 2.6], [x, y + 2.6]], base + 3), { tone: "lo" })));
  return paint(it);
}
// the wave coming down to the antenna
const ANT = [LX, 208, 14];
function wave() {
  const [x1, y1] = at(ANT), a = -0.12, u = [Math.cos(a), Math.sin(a)], v = [-u[1], u[0]], out = [];
  range(9, (i) => { const s = 12 + i * 11.5, r = 22 + i * 3; out.push(k.pathOf(range(11, (j) => { const b = ((j - 5) / 5) * 0.5; return [x1 + u[0] * (s + r - r * Math.cos(b)) + v[0] * r * Math.sin(b), y1 + u[1] * (s + r - r * Math.cos(b)) + v[1] * r * Math.sin(b)]; }))); });
  return card("received-power gnss-antenna", out.map((d, i) => `<path class="gp-front" style="opacity:${(1 - i * 0.085).toFixed(2)}" d="${d}"/>`).join(""));
}
// a break in the phone: two wavy lines across its cut end
const cut = () => { const w = (o) => poly(range(31, (i) => [o + 3 * Math.sin(i * 0.9), (W * i) / 30, FL + (i > 2 && i < 28 ? 13 : i < 1 || i > 29 ? 19 : 0)])); void w; return ""; };

const z = BZ;
J.write({
  file: "phone", fig: "Fig 2", title: "Le téléphone, ouvert",
  label: "La moitié haute d'un téléphone posé sur son écran, dos retiré. À gauche la batterie, sur laquelle est posé un capot métallique percé de trous. En haut à droite, trois appareils photo et le flash. Au centre, la carte électronique : une file de petites pièces part d'un ressort doré qui touche le cadre, passe par un filtre et un amplificateur, et arrive à la puce de réception ; à côté, le quartz et le modem mobile. Une portion du cadre, dorée ici, est isolée par deux joints en plastique : c'est l'antenne. L'onde y arrive par la droite.",
  caption: "Une disposition typique : chaque modèle range ses pièces à sa façon. La portion de cadre qui sert d'antenne est teintée ; le filtre, l'amplificateur et le quartz sont dessinés deux à trois fois trop grands. Un capot de blindage a été retiré et posé sur la batterie.",
  body: [floor(), rail(SIDE, TOTAL, "metal", ""), battery(), lid(), cameras(), board(), parts(),
    rail(J2 + 7, SIDE, "metal", ""), rail(J2, J2 + 7, "joint", "gnss-antenna"), rail(J1, J2, "gold", "gnss-antenna"), rail(J1 - 7, J1, "joint", "gnss-antenna"), rail(0, J1 - 7, "metal", ""), cut(), wave()],
  paths: {
    g06: [[LX + 62, 118, 62], ANT, [SPR[0] + 12, 208, z + 8], [SPR[0] - 4, 208, z + 2]],
    g07: [[SPR[0] - 6, 208, z], [FIL[0], 208, z + 5], [LNA[0] + 7, 208, z], [LNA[0], 208, z + 5], [CHIP.x + CHIP.w, 208, z]],
    g08: [[TC.x + 10, TC.y + 7, z + 7], [TC.x + 10, TC.y, z], [TC.x + 10, CHIP.y + CHIP.d, z], [CHIP.x + 14, CHIP.y + 18, z + 5]],
    g09: [[MODEM.x + 18, MODEM.y + 22, z + 6], [MODEM.x + MODEM.w, 175, z], [CHIP.x - 6, 175, z], [CHIP.x - 6, 195, z], [CHIP.x, 195, z], [CHIP.x + 17, CHIP.y + 17, z + 5]],
  },
  readouts: { g06: "0,14 fW dans l'air → ≈ 0,03 fW captés", g07: "200 mW ÷ 0,03 fW ≈ 7 × 10¹⁵", g08: "0,5 µs par seconde × c = 150 m/s", g09: "900 bits ÷ 50 bit/s = 18 s" },
  anchors: { "gnss-antenna": [LX - 3, 180, TOP], "received-power": [LX + 40, 165, 8], "saw-filter": [...FIL, z + 5], lna: [...LNA, z + 4.4], tcxo: [TC.x + 10, TC.y + 7, z + 7], "gnss-chip": [CHIP.x + 17, CHIP.y + 17, z + 5], assistance: [MODEM.x + 18, MODEM.y + 22, z + 6] },
  extraCss: CSS + `
.gp-bay{fill:var(--anatomy-shade-1)}
.gp-cell .iso-top{fill:color-mix(in srgb,var(--anatomy-shade-3) 85%,var(--anatomy-lo))}
.gp-cer .iso-top{fill:color-mix(in srgb,var(--anatomy-mid) 60%,#e8dcc0)}
.gp-cer .iso-shade{fill:color-mix(in srgb,var(--anatomy-lo) 80%,#e8dcc0)}
.gp-joint .iso-top,.gp-joint .iso-shade{fill:var(--anatomy-hi)}
.gp-comb{fill:none;stroke:#e0bd78;stroke-width:.7px}
.gp-sat{fill:none;stroke:var(--anatomy-shade-0);stroke-width:1.2px}
.gp-lens{fill:color-mix(in srgb,var(--anatomy-shade-1) 60%,#3b5a9a)}
.gp-glint{fill:var(--anatomy-hi)}
.gp-front{fill:none;stroke:var(--anatomy-hi);stroke-width:1.4px;stroke-linecap:round;transition:stroke .45s}
.hwf-card[data-on] .gp-front{stroke:var(--anatomy-lit);stroke-width:1.8px}
.hwf-card[data-on] .gp-cer .iso-top{fill:color-mix(in srgb,var(--anatomy-lit) 45%,var(--anatomy-lit-top))}
.hwf-card[data-on] .gp-cer .iso-shade{fill:var(--anatomy-lit-top)}
`,
  en: {
    title: "The phone, opened",
    label: "The top half of a phone lying on its screen, back removed. On the left the battery, with a perforated metal shield set down on it. Top right, three cameras and the flash. In the centre, the circuit board: a line of small parts starts at a gold spring touching the frame, goes through a filter and an amplifier, and reaches the receiver chip; beside it, the crystal and the mobile modem. A stretch of the frame, gold here, is isolated by two plastic joints: that is the antenna. The wave arrives from the right.",
    caption: "A typical layout: each model arranges its parts its own way. The stretch of frame that serves as the antenna is tinted; the filter, the amplifier and the crystal are drawn two to three times too big. A shield can has been taken off and set down on the battery.",
    readouts: { g06: "0.14 fW in the air → ≈ 0.03 fW caught", g07: "200 mW ÷ 0.03 fW ≈ 7 × 10¹⁵", g08: "0.5 µs per second × c = 150 m/s", g09: "900 bits ÷ 50 bit/s = 18 s" },
  },
});
