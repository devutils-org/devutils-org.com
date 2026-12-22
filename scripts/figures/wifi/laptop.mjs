// Phase « Dans le portable » (w01–w04) of the Wi-Fi page journey, drawn with the anatomy skill,
// framed by ../journey.mjs.
// The object: an open laptop, its rear deck removed. The top bezel of the screen is off: two folded
// metal antennas with their long and short arms, and their coaxial cables running down the edge of
// the lid, through the hinge, to an M.2 card held by one screw. Behind, on its shelf, the router,
// and the wave between the two, drawn as a ribbon that gets weaker as it goes.
import { journey } from "../journey.mjs";
import { tools, CSS } from "./parts/kit.js";

const BASE = { x: -150, y: -100, w: 300, d: 204, r: 10 };
const TOP = 14, FLOOR = 4, PB = 6;
const BAY = { x: -145, y: -96, w: 290, d: 92 };
const DECK = BAY.y + BAY.d;
const LID = { x: -146, y: -108, w: 292, d: 6, r: 3 };
const LT = 176, LF = LID.y + LID.d;
const ANT = [{ x: -84 }, { x: 50 }];
const AW = 64, AZ = 154; // drawn ≈ 1.5 times too large
const ROUTER = { x: -330, y: -150, w: 74, d: 46, r: 6 }, RZ = 96;
const W = { x: 52, y: -84, w: 36, d: 50 }; // the card, drawn ≈ 1.6 times too large
const WZ = 9.5;

const J = await journey({
  page: "wifi", phase: "laptop",
  fit: [[BASE.x, BASE.y + BASE.d, 0], [BASE.x + BASE.w, BASE.y + BASE.d, -2], [BASE.x + BASE.w, BASE.y, 0], [LID.x + LID.w, LID.y, LT], [LID.x, LID.y, LT], [ROUTER.x - 6, ROUTER.y + 40, RZ - 10], [ROUTER.x, ROUTER.y, RZ + 72], [ROUTER.x + 74, ROUTER.y, RZ + 72]],
  azimuth: 57, elevation: 31, height: 520, pad: 14,
});
const { k, P, at, S, L, D, poly, card } = J;
const T = tools(J);
const { range, g, slab, cyl, onX, onY, onZ, fill, shade, line, cable, bend, paint, box, mlcc, chip } = T;

// ---------- the router on its shelf ----------
const TIP = [ROUTER.x + 62, ROUTER.y + 8, RZ + 62];
function router() {
  const { x, y, w, d } = ROUTER, out = [];
  const shelf = { x: x - 10, y: y - 6, w: w + 20, d: d + 18, r: 2 };
  // brackets under the shelf, then the shelf
  for (const bx of [x + 8, x + 60]) out.push(slab({ x: bx, y: y - 4, w: 4, d: 40 }, RZ - 22, 17, "mid", { r: 0.5 }));
  out.push(slab(shelf, RZ - 5, 5, "mid", { r: 2, bevel: 0.6 }));
  const rod = (rx) => cyl(rx, y + 8, 3.4, RZ + 10, 8, "hi") + slab({ x: rx - 2.6, y: y + 6, w: 5.2, d: 4 }, RZ + 18, 46, "hi", { r: 1.6, steps: 4 });
  const ants = [12, 62].map((o) => rod(x + o)).join("");
  const body = slab(ROUTER, RZ, 15, "hi", { r: 6, bevel: 1.2 });
  const vents = L(range(9, (i) => line([[x + 14 + i * 5.6, y + 20], [x + 14 + i * 5.6, y + 38]], RZ + 15)).join(""), { tone: "lo", free: true });
  const leds = D(range(4, (i) => at([x + 12 + i * 7, y + d, RZ + 7])), { size: 1.3, tone: "hi" });
  out.push(body, vents, leds, ants);
  return card("access-point radio-wave", out.join(""));
}

// ---------- the wave, a ribbon standing on its axis ----------
function wave() {
  const out = [];
  ANT.forEach((a, n) => {
    const A = [TIP[0] + 4, TIP[1] + 2 + n * 2, TIP[2] - 12 - n * 16], B = [a.x + 8, LF + 3, AZ + 12];
    const N = 260, cycles = n ? 11 : 8;
    const p = (t) => A.map((v, i) => v + (B[i] - v) * t);
    const amp = (t) => 15 * (1 - t) ** 1.5 + 2.4;
    const up = range(N + 1, (i) => { const t = i / N, q = p(t); return [q[0], q[1], q[2] + amp(t) * Math.sin(t * cycles * 2 * Math.PI)]; });
    out.push(fill("wave2", poly([...up, ...range(N + 1, (i) => p(1 - i / N))], true)), `<path class="wf-wave" d="${poly(up)}"/>`, L(poly([A, B]), { tone: "faint" }));
  });
  return card("radio-wave", out.join(""));
}

// ---------- the lid ----------
function antenna({ x }) {
  const y = LF, z = AZ, t = 2;
  const plate = (x0, z0, w, h, tone = "hi") => g("metal", slab({ x: x + x0, y, w, d: t }, z + z0, h, tone, { r: 0, crease: "none" }));
  // ground foil, feed post, short arm (5 and 6 GHz), long arm folded back (2.4 GHz)
  const foil = onY(y + 0.1, x - 4, z - 14, x + AW + 4, z - 0.5);
  return [
    fill("foil", foil), L(foil, { tone: "hi" }), D(range(9, (i) => at([x + 2 + i * 7.5, y, z - 12])), { size: 0.7, tone: "hi" }),
    plate(0, -3, 4.4, 17), plate(14, -1, 3, 12), plate(14, 3.4, 15, 3), plate(4.4, 11, AW - 4.4, 3), plate(AW - 3.2, 3.6, 3.2, 7.4), plate(34, 3.6, AW - 37.2, 2.6),
    D([at([x + 15.5, y + t, z])], { size: 1.6, tone: "hi" }),
  ].join("");
}
const EDGE = [139, 142.6]; // the two cables along the right edge of the screen
function lidCable(n) {
  const x = ANT[n].x + 15.5, z = n ? 144 : 137.5, y = LF + 1;
  return bend([[x, y, AZ], [x, y, z], [EDGE[n ? 0 : 1], y, z], [EDGE[n ? 0 : 1], y, 20]], 5);
}
function lid() {
  const out = [slab(LID, 8, LT - 8, "hi", { r: 3, bevel: 0.8 })];
  // the panel: glass, a window with a download bar
  const glass = onY(LF, -136, 24, 132, 131);
  out.push(fill("glass", glass), L(glass, { tone: "mid" }));
  out.push(fill("soft", onY(LF, -92, 50, 84, 112)), L(onY(LF, -92, 50, 84, 112), { tone: "mid" }), L(poly([[-92, LF, 102], [84, LF, 102]]), { tone: "mid" }), D([at([-86, LF, 107]), at([-80, LF, 107]), at([-74, LF, 107])], { size: 1.2, tone: "hi" }));
  out.push(fill("void", onY(LF, -78, 73, 70, 80)), `<path class="wf-bar" d="${onY(LF, -78, 73, 18, 80)}"/>`, L(poly([[-78, LF, 90], [-10, LF, 90]]) + poly([[-78, LF, 63], [-34, LF, 63]]), { tone: "hi", free: true }));
  // the open top bezel: a recess, screw bosses, webcam
  out.push(fill("deep", onY(LF, -141, 133.5, 144, 172.5)), L(onY(LF, -141, 133.5, 144, 172.5), { tone: "mid" }));
  out.push(slab({ x: 4, y: LF, w: 24, d: 1.6 }, 158, 9, "mid", { r: 0 }), L(k.sideRing([16, LF + 1.6, 162.5], 3, "y", P), { tone: "hi" }), D([at([16, LF + 1.6, 162.5])], { size: 1, tone: "hi" }));
  for (const x of [-134, -102, 124]) out.push(L(k.sideRing([x, LF, 165], 2.4, "y", P) + k.sideRing([x, LF, 165], 1, "y", P), { tone: "mid" }));
  ANT.forEach((a) => out.push(card("antenna mimo", antenna(a))));
  out.push(card("coax", cable(lidCable(0), 2.6) + cable(lidCable(1), 2.6, "wf-white")));
  return out.join("");
}

// ---------- the base ----------
const HX = 116; // right hinge
function tray() {
  const out = [`<path class="iso-halo" d="${k.haloOf(BASE, 0, TOP, P)}"/>`, slab(BASE, 0, TOP, "hi", { r: 10, bevel: 1.2 }), L(k.sideSeam({ ...BASE }, 5, P, 5), { tone: "lo" })];
  const B = [BAY.x, BAY.y, BAY.x + BAY.w, DECK];
  out.push(fill("deep", onZ(FLOOR, ...B)), shade(onY(BAY.y, B[0], FLOOR, B[2], TOP), 2), shade(onX(BAY.x, B[1], FLOOR, B[3], TOP), 3));
  out.push(L(onZ(TOP, ...B) + poly([[B[0], B[1], FLOOR], [B[0], B[1], TOP]]) + poly([[B[0], B[3], FLOOR], [B[0], B[1], FLOOR], [B[2], B[1], FLOOR]]), { tone: "mid" }));
  return out.join("");
}
function keyboard() {
  const out = [], z = TOP;
  out.push(fill("deep", onZ(z, -122, 2, 122, 54)), L(onZ(z, -122, 2, 122, 54), { tone: "mid" }));
  const keys = [];
  const rows = [[14, 0], [13, 5], [12, 9], [11, 14]];
  rows.forEach(([n, o], r) => { const y = 3.6 + r * 10, w = (238 - 2 * o) / n; range(n, (i) => keys.push([-119 + o + i * w, y, w - 2])); if (o) { keys.push([-119, y, o - 1.8]); keys.push([119 - o + 0.2, y, o - 1.8]); } });
  keys.push([-119, 43.6, 20], [-97, 43.6, 16], [-79, 43.6, 16], [-61, 43.6, 100], [41, 43.6, 16], [59, 43.6, 16], [77, 43.6, 42]);
  keys.sort((a, b) => T.dep(a[0], a[1]) - T.dep(b[0], b[1]));
  for (const [x, y, w] of keys) out.push(slab({ x, y, w, d: 8 }, z, 1.6, "mid", { r: 0.8, crease: "none" }));
  const pad = { x: -44, y: 60, w: 88, d: 38, r: 3 };
  out.push(L(k.planOutline(pad, z, P, 4), { tone: "mid" }));
  return out.join("");
}
function rim() {
  const x0 = BAY.x + BAY.w, x1 = BASE.x + BASE.w;
  // the right edge of the case, then the keyboard deck over the front of the open bay
  const top = `<path class="iso-top" d="${line([[x0, BAY.y], [x1 - 3, -98], [x1, -90], [x1, DECK], [x0, DECK]], TOP)}Z"/>`;
  const front = k.roundedPlan({ x: BASE.x + 1, y: DECK - 20, w: BASE.w - 2, d: BASE.y + BASE.d - DECK + 19, r: 9 }, 5).filter(([, y]) => y > DECK);
  const deck = `<path class="iso-top" d="${line([[BASE.x + 1, DECK], [x1 - 1, DECK], ...front.slice(0, 0), ...front], TOP)}Z"/>`;
  const out = [top, shade(onX(x1, -90, 0, DECK + 16, TOP), 1), deck, L(line([[BAY.x, DECK], [x0, DECK], [x0, BAY.y]], TOP), { tone: "hi" }), L(poly([[x1, -90, TOP], [x1, DECK, TOP]]) + poly([[x1, -90, 0], [x1, DECK, 0]]), { tone: "hi", className: "iso-edge" })];
  const port = (y0, y1) => k.pathOf(k.roundedPlan({ x: y0, y: 5, w: y1 - y0, d: 4, r: 2 }, 4).map(([u, z]) => at([x1, u, z])), true);
  out.push(fill("void", port(-70, -58) + port(-50, -38)), L(port(-70, -58) + port(-50, -38), { tone: "hi" }), L(poly([[x1, -90, 5], [x1, DECK, 5]]), { tone: "lo" }));
  return out.join("");
}

// ---------- in the open bay ----------
const CONN = [[W.x + 9, W.y + 6], [W.x + 27, W.y + 6]];
const HOLE = [W.x + W.w / 2, W.y + 1];
function baseCable(n) {
  const [cx, cy] = CONN[n], e = EDGE[n ? 0 : 1];
  return bend([[e, LF + 1, 20], [e, BAY.y + 4, 16], [e - 2, BAY.y + (n ? 5 : 9), WZ + 3], [cx + 16 - n * 2, BAY.y + (n ? 5 : 9), WZ + 3], [cx, cy + 0.5, WZ + 3.4]], 6);
}
function bay() {
  const it = [];
  const pcb = { x: -52, y: -92, w: 192, d: 84 };
  const base = g("pcb", slab(pcb, FLOOR + 0.5, PB - FLOOR - 0.5, "hi", { r: 2 })) +
    L(range(7, (i) => line([[-14, -58 + i * 2], [6, -58 + i * 2], [12, -52 + i * 2], [40, -52 + i * 2]], PB)).join("") + range(4, (i) => line([[W.x + 12 + i * 3, W.y + W.d + 8], [W.x + 12 + i * 3, -20 + i * 2], [6, -20 + i * 2], [-8, -34 + i * 2]], PB)).join(""), { tone: "lo" }) +
    L([[-48, -88], [136, -88], [136, -12], [-48, -12]].map(([x, y]) => k.ring(x, y, 2.4, PB, P, 18)).join(""), { tone: "mid" });
  // fan with its blades, fins against the back wall, heat pipe to the processor
  const F = { x: -138, y: -76, w: 62, d: 60, r: 14 }, c = [-107, -45];
  it.push(box(F.x, F.y, FLOOR, F.w, F.d, 7, g("dark", slab(F, FLOOR, 7, "hi", { r: 14 })) + fill("void", k.ring(...c, 22, 11, P, 44)) + L(k.ring(...c, 22, 11, P, 44) + k.ring(...c, 8, 11, P, 24), { tone: "hi" }) +
    L(range(26, (i) => { const a = (i / 26) * 2 * Math.PI, b = a + 0.35; return line([[c[0] + 8 * Math.cos(a), c[1] + 8 * Math.sin(a)], [c[0] + 21.5 * Math.cos(b), c[1] + 21.5 * Math.sin(b)]], 11); }).join(""), { tone: "mid" })));
  range(17, (i) => { const x = -138 + i * 3.6; it.push(box(x, -93, FLOOR, 1.4, 15, 7.5, g("metal", slab({ x, y: -93, w: 1.4, d: 15 }, FLOOR, 7.5, "mid", { r: 0, crease: "none" })))); });
  // processor under its cold plate, heat pipe above
  it.push(box(-48, -70, PB, 36, 34, 5.6, slab({ x: -48, y: -70, w: 36, d: 34 }, PB, 1.2, "mid") + g("metal", slab({ x: -44, y: -66, w: 28, d: 26 }, PB + 1.2, 1.6, "hi", { r: 1 })) + D([[-41, -63], [-19, -63], [-41, -43], [-19, -43]].map(([x, y]) => at([x, y, PB + 2.8])), { size: 1.4, tone: "hi" })));
  it.push(box(-137, -90, 11.6, 122, 40, 3, cable(bend([[-134, -86, 12.6], [-76, -86, 12.6], [-52, -53, 11], [-18, -53, 10]], 14), 6, "wf-white")));
  // memory packages, an SSD, inductors
  for (const y of [-84, -62]) it.push(chip(0, y, PB, 26, 16, 2.2));
  for (let i = 0; i < 4; i++) it.push(box(-44 + i * 10, -32, PB, 7, 7, 4, g("dark", slab({ x: -44 + i * 10, y: -32, w: 7, d: 7 }, PB, 4, "hi", { r: 0.8 }))));
  it.push(box(104, -86, PB, 24, 70, 3, g("pcb", slab({ x: 104, y: -86, w: 24, d: 66 }, PB + 1.4, 1, "hi")) + chip(107, -80, PB + 2.4, 18, 16, 1.6).svg + chip(107, -58, PB + 2.4, 18, 22, 1.8).svg + g("dark", slab({ x: 102, y: -21, w: 28, d: 6 }, PB, 5, "hi"))));
  for (const [x, y, a] of [[34, -80, "y"], [34, -72, "y"], [34, -64, "y"], [44, -40, "y"], [44, -32, "y"], [-4, -26, "x"], [4, -26, "x"], [12, -26, "x"], [20, -36, "y"], [26, -36, "y"], [96, -60, "y"], [96, -50, "y"]]) it.push(mlcc(x, y, PB, a, 2));
  // the Wi-Fi card: slot, board with its half-moon, shield, connectors, screw
  const S0 = { x: W.x - 2, y: W.y + W.d - 2, w: W.w + 4, d: 7 };
  it.push(box(S0.x, S0.y, PB, S0.w, S0.d, 6, card("m2-slot", g("dark", slab(S0, PB, 6, "hi", { r: 0.6 })) + D(range(15, (i) => at([S0.x + 4 + i * 2.3, S0.y + S0.d - 1.4, PB + 6])), { size: 0.7, tone: "hi" }))));
  const ring = [[W.x, W.y], [HOLE[0] - 4, W.y], ...range(9, (i) => { const a = Math.PI - (i / 8) * Math.PI; return [HOLE[0] + 4 * Math.cos(a), W.y + 4 * Math.sin(a)]; }), [HOLE[0] + 4, W.y], [W.x + W.w, W.y], [W.x + W.w, W.y + W.d], [W.x, W.y + W.d]];
  const sh = { x: W.x + 2, y: W.y + 12, w: W.w - 4, d: 30 };
  it.push(box(W.x, W.y, PB + 2, W.w, W.d - 2.1, 5, [
    card("m2-slot", cyl(HOLE[0], W.y - 0.5, 4.6, PB, WZ - PB - 1, "mid")),
    card("wifi-card", g("pcb", S(k.extrude(ring, WZ - 1, 1, P, { convex: false }), { tone: "hi", crease: "mid" })) + g("metal", slab(sh, WZ, 2.6, "hi", { r: 1.4, bevel: 0.4 })) + L(k.planOutline({ x: sh.x + 5, y: sh.y + 6, w: sh.w - 10, d: 17, r: 0.6 }, WZ + 2.6, P, 2) + line([[sh.x + 8, sh.y + 11], [sh.x + 22, sh.y + 11]], WZ + 2.6) + line([[sh.x + 8, sh.y + 15], [sh.x + 17, sh.y + 15]], WZ + 2.6), { tone: "lo", free: true })),
    card("m2-slot", g("metal", cyl(HOLE[0], W.y - 0.5, 4, WZ, 1.4, "hi")) + L(line([[HOLE[0] - 2.4, W.y - 2], [HOLE[0] + 2.4, W.y + 1]], WZ + 1.4) + line([[HOLE[0] - 2, W.y + 1.4], [HOLE[0] + 2, W.y - 2.4]], WZ + 1.4), { tone: "lo", free: true })),
    card("wifi-card coax", CONN.map(([x, y]) => g("gold", cyl(x, y, 3.2, WZ, 1.4, "hi"))).join("")),
    card("coax", cable(baseCable(0), 2.8) + cable(baseCable(1), 2.8, "wf-white") + CONN.map(([x, y]) => g("gold", cyl(x, y, 3.6, WZ + 1.6, 1.8, "hi"))).join("")),
  ].join("")));
  return base + paint(it);
}
function hinges() {
  return [-128, HX].map((x) => { const out = [slab({ x, y: -103, w: 26, d: 7 }, 6, 11, "mid", { r: 2.4 })]; out.push(L(range(3, (i) => poly([[x + 6 + i * 7, -96, 7], [x + 6 + i * 7, -96, 16]])).join(""), { tone: "lo" })); return out.join(""); }).join("");
}

const B0 = ANT[0].x + 8, AT = AZ + 12;
const cab = (n) => [...lidCable(n), ...baseCable(n)];
const thin = (pts) => pts.filter((_, i) => i % 3 === 0 || i === pts.length - 1);
J.write({
  file: "laptop", fig: "Fig 1", title: "Dans le portable",
  label: "Un portable ouvert, dont le cadre supérieur de l'écran et l'arrière du boîtier sont retirés. En haut de l'écran, deux petites antennes de métal plié ; leurs deux câbles coaxiaux descendent le long du bord, passent près de la charnière et rejoignent une carte Wi-Fi tenue par une vis dans son slot M.2, entre la mémoire et le SSD. En haut à gauche, une box Wi-Fi sur une étagère ; l'onde entre elle et les antennes est dessinée comme un ruban qui s'aplatit.",
  caption: "Un portable ouvert et une box. Le haut du cadre et l'arrière du capot sont retirés ; la carte Wi-Fi est dessinée environ une fois et demie trop grande. L'onde n'est pas à l'échelle : une centaine de vagues tiennent en réalité sur cinq mètres, et elles faiblissent des millions de fois. La box est rapprochée.",
  body: [router(), lid(), wave(), tray(), hinges(), bay(), rim(), keyboard()],
  paths: {
    w01: [TIP, [TIP[0] + 60, TIP[1], TIP[2] - 10], [B0, LF + 3, AT]],
    w02: [[B0, LF + 3, AT], [ANT[0].x + 40, LF + 2, AT], [ANT[1].x + 8, LF + 3, AT], [ANT[1].x + 40, LF + 2, AT]],
    w03: thin(cab(0)),
    w04: [[...CONN[0], WZ + 3], [W.x + 18, W.y + 26, WZ + 2.6], [W.x + 18, W.y + W.d, WZ], [W.x + 18, W.y + W.d + 8, PB], [W.x + 18, -20, PB], [6, -20, PB], [-8, -34, PB], [-28, -53, PB + 3]],
  },
  readouts: { w01: "200 mW → ≈ 30 nW · 5 m = 17 ns", w02: "λ/4 ≈ 12 mm · 2 antennes", w03: "≈ 5,4 dB/m à 6 GHz", w04: "22 × 30 mm · 1 voie PCIe" },
  holds: { w03: 1.6 },
  anchors: { "radio-wave": [-205, -130, RZ + 52], antenna: [ANT[0].x + 30, LF + 2, AT], mimo: [ANT[1].x + 30, LF + 2, AT], coax: [EDGE[1], LF + 1, 80], "wifi-card": [W.x + 18, W.y + 24, WZ + 2.6], "m2-slot": [W.x + 26, W.y + W.d + 3, PB + 6], "wifi-channel": [-120, -125, 172] },
  extraCss: CSS + `
.wf-glass{fill:color-mix(in srgb,var(--anatomy-shade-1),#24405a 40%)}
.wf-foil{fill:color-mix(in srgb,var(--anatomy-faint),var(--anatomy-lo) 60%)}
.hwf-card[data-on] .wf-foil{fill:var(--anatomy-lit-shade)}
.wf-bar{fill:var(--anatomy-mid)}
`,
  en: {
    title: "Inside the laptop",
    label: "An open laptop with the top bezel of the screen and the rear of its case removed. At the top of the screen, two small antennas of folded metal; their two coaxial cables run down the edge, pass by the hinge and reach a Wi-Fi card held by one screw in its M.2 slot, between the memory and the SSD. Top left, a Wi-Fi router on a shelf; the wave between it and the antennas is drawn as a ribbon that flattens out.",
    caption: "An open laptop and a router. The top of the bezel and the rear of the case are removed; the Wi-Fi card is drawn about one and a half times too large. The wave is not to scale: about a hundred crests really fit in five metres, and they weaken millions of times over. The router is brought closer.",
    readouts: { w01: "200 mW → ≈ 30 nW · 5 m = 17 ns", w02: "λ/4 ≈ 12 mm · 2 antennas", w03: "≈ 5.4 dB/m at 6 GHz", w04: "22 × 30 mm · 1 PCIe lane" },
  },
});
