// Phase « Le portable ouvert » (b01–b04) of the battery page journey, framed by ../journey.mjs.
// The object: an open laptop whose keyboard deck is off. In front, the pack: four pouch cells side by side
// and their narrow board; behind, the motherboard with its fan, its heat pipe and, by the USB-C port on the
// right, the charging chip, its four transistors and its coil. The charger lies beside, plugged in. On the
// screen, the curves of the charge: the current, flat then falling, and the voltage, rising then flat.
import { journey } from "../journey.mjs";
import { tools, CSS } from "./parts/lib.mjs";

const BASE = { x: -150, y: -100, w: 300, d: 204, r: 10 };
const TOP = 14, FLOOR = 4, PB = 6;
const BAY = { x: -144, y: -95, w: 288, d: 193 };
const LID = { x: -146, y: -108, w: 292, d: 6, r: 3 }, LT = 186, LF = LID.y + LID.d;
const BRICK = { x: 196, y: -34, w: 50, d: 50, r: 6 };
const PY = -62; // the port in use, along the right side

const J = await journey({
  page: "battery", phase: "laptop",
  fit: [[BASE.x, BASE.y + BASE.d, 0], [BASE.x + BASE.w, BASE.y + BASE.d, -2], [LID.x + LID.w, LID.y, LT], [LID.x, LID.y, LT], [BRICK.x + BRICK.w, BRICK.y, 24], [BRICK.x + BRICK.w, BRICK.y + BRICK.d, 0]],
  azimuth: 56, elevation: 34, height: 560, pad: 16,
});
const { k, P, at, S, L, D, poly, card } = J;
const { range, g, slab, cyl, onX, onY, onZ, fill, face, line, cable, bend, paint, box, mlcc, chip } = tools(J);

// ---------- the lid and its curves ----------
const G = { x0: -112, x1: 112, z0: 48, z1: 152 };
const T1 = 47, T2 = 107; // minutes: end of the constant current, end of the charge
const gx = (t) => G.x0 + 14 + (t / 112) * (G.x1 - G.x0 - 26);
const amps = (t) => (t <= T1 ? 1 : Math.max(0.07, Math.exp(-(t - T1) / 23)));
const curve = range(61, (i) => { const t = (i / 60) * T2; return [gx(t), LF, G.z0 + 14 + amps(t) * 66]; });
const volts = range(61, (i) => { const t = (i / 60) * T2; return [gx(t), LF, G.z0 + 14 + (t >= T1 ? 80 : 40 + 40 * (t / T1) ** 0.8)]; });
function lid() {
  const out = [slab(LID, 8, LT - 8, "hi", { r: 3, bevel: 0.8 })];
  out.push(face("deep", onY(LF, -138, 22, 138, 176), "hi"));
  out.push(L(k.sideRing([0, LF, 180.5], 1.6, "y", P), { tone: "mid" }));
  const zb = G.z0 + 14, area = poly([[gx(0), LF, zb], ...curve, [gx(T2), LF, zb]], true);
  out.push(card("cc-cv charge-rate", [
    face("floor", onY(LF, G.x0, G.z0, G.x1, G.z1), "mid"),
    L(range(4, (i) => poly([[gx(0), LF, zb + (i + 1) * 20], [gx(112), LF, zb + (i + 1) * 20]])).join(""), { tone: "lo" }),
    fill("soft", area), `<path class="lp-amps" d="${poly(curve)}"/>`, `<path class="lp-volts" d="${poly(volts)}"/>`,
    L(poly([[gx(T1), LF, zb], [gx(T1), LF, G.z1 - 8]]), { tone: "mid", dashed: true }),
    L(poly([[gx(0), LF, G.z1 - 6], [gx(0), LF, zb], [gx(112), LF, zb]]) + range(8, (i) => poly([[gx(i * 15), LF, zb], [gx(i * 15), LF, zb - 3]])).join(""), { tone: "hi" }),
  ].join("")));
  // the menu bar with a battery icon
  out.push(L(onY(LF, 122, 166, 132, 171) + onY(LF, 132, 167.5, 133.5, 169.5), { tone: "hi" }), fill("tin", onY(LF, 123, 167, 126, 170)));
  return out.join("");
}
const hinges = () => [-128, 102].map((x) => slab({ x, y: -103, w: 26, d: 7 }, 6, 11, "hi", { r: 2.4 })).join("");

// ---------- the case ----------
function tray() {
  const B = [BAY.x, BAY.y, BAY.x + BAY.w, BAY.y + BAY.d], out = [`<path class="iso-halo" d="${k.haloOf(BASE, 0, TOP, P)}"/>`, slab(BASE, 0, TOP, "hi", { r: 10, bevel: 1.2 })];
  out.push(fill("deep", onZ(FLOOR, ...B)), fill("floor", onY(B[1], B[0], FLOOR, B[2], TOP)), fill("soft", onX(B[0], B[1], FLOOR, B[3], TOP)));
  out.push(L(onZ(TOP, ...B), { tone: "hi" }), L(poly([[B[0], B[3], FLOOR], [B[0], B[1], FLOOR], [B[2], B[1], FLOOR]]), { tone: "mid" }));
  return out.join("");
}
function rim() {
  // the right and front walls, redrawn over what lies in the tray
  const x0 = BAY.x + BAY.w, x1 = BASE.x + BASE.w, y0 = BAY.y + BAY.d, y1 = BASE.y + BASE.d;
  const c = k.roundedPlan({ ...BASE }, 5), out = [];
  const corner = c.filter(([x, y]) => x > 100 && y > 80).sort((a, b) => a[1] - b[1] || b[0] - a[0]), left = c.filter(([x, y]) => x < -100 && y > 80).sort((a, b) => b[0] - a[0]);
  const wall = k.slabOf(BASE, 0, TOP, P, 5);
  out.push(...wall.shades.map((d, i) => (d ? `<path class="iso-shade" data-shade="${i}" d="${d}"/>` : "")), L(wall.outline, { tone: "hi" }));
  out.push(`<path class="iso-top" d="${line([[x0, BAY.y], [x1, BAY.y], ...corner, ...left, [BASE.x, BAY.y + 40], [BAY.x, BAY.y + 40], [BAY.x, y0], [x0, y0]], TOP)}Z"/>`);
  out.push(L(line([[BAY.x, y0], [x0, y0], [x0, BAY.y]], TOP), { tone: "hi" }), L(line([[x1, BAY.y], ...corner, ...left, [BASE.x, 60]], TOP), { tone: "hi" }));
  const port = (y) => k.pathOf(k.roundedPlan({ x: y - 7, y: 5, w: 14, d: 5, r: 2.4 }, 4).map(([u, z]) => at([x1, u, z])), true);
  out.push(face("hole", port(PY + 24), "hi"), card("usb-c-charging", face("hole", port(PY), "hi")));
  // screw posts on the rim
  for (const [x, y] of [[-120, 101], [0, 101], [120, 101]]) out.push(L(k.ring(x, y, 1.4, TOP, P, 14), { tone: "mid" }));
  return out.join("");
}

// ---------- the battery ----------
const CW = 66, CY = 17, CD = 78, CZ = FLOOR + 0.4, CH = 6;
const CX = range(4, (i) => -139 + i * (CW + 4.6));
function cellBox(i) {
  const x = CX[i], out = [];
  // terrace with the two tabs, then the body
  out.push(g("foil", slab({ x: x + 1, y: CY - 6, w: CW - 2, d: 7 }, CZ + 1.6, 1, "hi", { r: 0.4 })));
  for (const dx of [12, CW - 22]) out.push(g("metal", slab({ x: x + dx, y: CY - 10, w: 10, d: 8 }, CZ + 2.6, 0.8, "hi", { r: 0.2 })));
  out.push(g("foil", slab({ x, y: CY, w: CW, d: CD }, CZ, CH, "hi", { r: 4, bevel: 1.6 })));
  const t = CZ + CH;
  out.push(L(k.planOutline({ x: x + 3, y: CY + 3, w: CW - 6, d: CD - 6, r: 3 }, t, P, 4), { tone: "lo" }));
  if (i === 1) {
    out.push(face("lite", onZ(t, x + 12, CY + 24, x + 54, CY + 62), "hi"));
    out.push(L(range(4, (n) => line([[x + 17, CY + 30 + n * 5], [x + (n % 2 ? 40 : 48), CY + 30 + n * 5]], t)).join("") + range(12, (n) => line([[x + 17 + n * 2.6 + (n % 3) * 0.6, CY + 51], [x + 17 + n * 2.6 + (n % 3) * 0.6, CY + 58]], t)).join(""), { tone: "hi", free: true }));
  } else out.push(L(range(8, (n) => line([[x + CW - 14 + n * 1.1, CY + CD - 15], [x + CW - 14 + n * 1.1, CY + CD - 9]], t)).join(""), { tone: "hi", free: true }));
  return box(x, CY - 11, CZ, CW, CD + 11, CH, out.join(""));
}
const BD = { x: -140, y: -7, w: 280, d: 12 };
function packBoard() {
  const z = CZ + 1.4, out = [g("pcb", slab(BD, CZ, 1.4, "hi", { r: 1 }))];
  const it = [chip(-20, -6.4, z, 9, 8, 1.6), chip(24, -6, z, 8, 7, 1.8), chip(36, -6, z, 8, 7, 1.8), chip(-74, -5, z, 5, 5, 1.2)];
  it.push(box(52, -6, z, 11, 6, 1.2, g("gold", slab({ x: 52, y: -6, w: 11, d: 6 }, z, 1.2, "hi", { r: 0.2 }))));
  for (let i = 0; i < 12; i++) it.push(mlcc(-60 + i * 6.4 + (i > 5 ? 90 : 0), i % 2 ? -5 : -1, z, i % 2 ? "x" : "y", 2));
  return box(BD.x, BD.y, CZ, BD.w, BD.d - 0.1, 3.4, out.join("") + paint(it));
}
const PLUG = { x: 78, y: -24, w: 26, d: 9 };
function packCable() {
  const wires = range(7, (i) => { const x = PLUG.x + 3 + i * 3.3; return cable(bend([[x, PLUG.y + 6, PB + 3], [x, PLUG.y + 12, PB + 3.4], [x, BD.y + 1, CZ + 3], [x, BD.y + 5, CZ + 1.8]], 2), 1.9, i < 5 ? "bt-pale" : ""); }).join("");
  return box(PLUG.x, PLUG.y, PB, PLUG.w, 26, 5, wires + g("dark", slab(PLUG, PB, 5, "hi", { r: 0.8 })) + D(range(7, (i) => at([PLUG.x + 3 + i * 3.3, PLUG.y + 3, PB + 5])), { size: 1, tone: "hi" }));
}

// ---------- the motherboard ----------
const CHG = { x: 92, y: -70 };
function board() {
  const pcb = { x: -52, y: -91, w: 192, d: 76, r: 2 }, it = [];
  const base = g("pcb", slab(pcb, FLOOR + 0.5, PB - FLOOR - 0.5, "hi")) + L(range(6, (i) => line([[-10, -40 + i * 2], [34, -40 + i * 2], [44, -30 + i * 2], [74, -30 + i * 2]], PB)).join("") + range(4, (i) => line([[20 + i * 3, -88], [20 + i * 3, -80 + i], [60, -74 + i * 3], [84, -74 + i * 3]], PB)).join(""), { tone: "lo" }) + L([[-48, -87], [136, -87], [136, -19], [-48, -19]].map(([x, y]) => k.ring(x, y, 2.2, PB, P, 18)).join(""), { tone: "mid" });
  // fan, fins, heat pipe, processor
  const F = { x: -139, y: -76, w: 62, d: 60, r: 14 }, c = [-108, -46], fz = FLOOR + 7;
  it.push(box(F.x, F.y, FLOOR, F.w, F.d, 7, slab(F, FLOOR, 7, "hi", { r: 14 }) + face("hole", k.ring(...c, 22, fz, P, 44), "hi") + L(range(26, (i) => { const a = (i / 26) * 2 * Math.PI, b = a + 0.35; return line([[c[0] + 8 * Math.cos(a), c[1] + 8 * Math.sin(a)], [c[0] + 21 * Math.cos(b), c[1] + 21 * Math.sin(b)]], fz); }).join(""), { tone: "mid" }) + face("lite", k.ring(...c, 8, fz, P, 24), "hi")));
  range(17, (i) => { const x = -139 + i * 3.6; it.push(box(x, -93, FLOOR, 1.4, 15, 7.5, g("metal", slab({ x, y: -93, w: 1.4, d: 15 }, FLOOR, 7.5, "mid", { r: 0, crease: "none" })))); });
  it.push(box(-46, -70, PB, 38, 36, 4, slab({ x: -46, y: -70, w: 38, d: 36 }, PB, 1.2, "mid") + g("metal", slab({ x: -42, y: -66, w: 30, d: 28 }, PB + 1.2, 1.8, "hi", { r: 1 })) + D([[-39, -63], [-15, -63], [-39, -41], [-15, -41]].map(([x, y]) => at([x, y, PB + 3])), { size: 1.4, tone: "hi" })));
  it.push(box(-137, -90, 11.6, 122, 40, 3, cable(bend([[-134, -86, 12.6], [-76, -86, 12.6], [-52, -53, 11.4], [-16, -53, 10.6]], 14), 6, "bt-pale")));
  for (const y of [-84, -64]) it.push(chip(2, y, PB, 26, 16, 2.4));
  for (let i = 0; i < 4; i++) it.push(box(-40 + i * 10, -30, PB, 7, 7, 4, slab({ x: -40 + i * 10, y: -30, w: 7, d: 7 }, PB, 4, "hi", { r: 0.8 })));
  for (const [x, y, a] of [[36, -84, "y"], [36, -76, "y"], [36, -66, "y"], [6, -34, "x"], [14, -34, "x"], [50, -84, "x"], [58, -84, "x"], [52, -56, "y"], [58, -56, "y"]]) it.push(mlcc(x, y, PB, a, 2.4));
  it.push(chip(44, -74, PB, 14, 12, 1.8));
  // the charging circuit by the port: port shell, chip, four transistors, coil, capacitors
  it.push(box(120, PY - 8, PB, 22, 16, 6, card("usb-c-charging", g("metal", slab({ x: 120, y: PY - 8, w: 23, d: 16 }, PB - 0.6, 6, "hi", { r: 1.6 })))));
  it.push(box(120, PY + 16, PB, 22, 16, 6, g("metal", slab({ x: 120, y: PY + 16, w: 23, d: 16 }, PB - 0.6, 6, "hi", { r: 1.6 }))));
  const co = { x: CHG.x - 24, y: CHG.y + 14, w: 17, d: 17 };
  it.push(box(co.x, co.y, PB, co.w, co.d, 6, card("battery-charger", slab(co, PB, 6, "hi", { r: 2 }) + L(k.ring(co.x + 8.5, co.y + 8.5, 5.4, PB + 6, P, 24) + k.ring(co.x + 8.5, co.y + 8.5, 2.6, PB + 6, P, 18), { tone: "mid" }))));
  const q = chip(CHG.x, CHG.y + 17, PB, 11, 11, 1.8); it.push({ ...q, svg: card("battery-charger", q.svg) });
  for (const [x, y] of [[88, -70], [100, -70], [88, -60], [100, -60]]) { const m = chip(x, y, PB, 8.4, 7, 2); it.push({ ...m, svg: card("battery-charger", m.svg) }); }
  for (const [x, y] of [[114, -76], [114, -69], [114, -40], [114, -33]]) { const m = mlcc(x, y, PB, "x", 3); it.push({ ...m, svg: card("battery-charger", m.svg) }); }
  // the transistor towards the battery, by the pack's plug
  for (const x of [80, 92]) { const m = chip(x, -35, PB, 9, 7, 2); it.push({ ...m, svg: card("power-path", m.svg) }); }
  it.push({ ...box(60, -34, PB, 13, 6, 1.4, ""), svg: card("power-path", g("gold", slab({ x: 60, y: -34, w: 13, d: 6 }, PB, 1.4, "hi"))) });
  return { base, it };
}

// ---------- the charger ----------
function charger() {
  const { x, y, w, d } = BRICK, x1 = BASE.x + BASE.w, out = [`<path class="iso-halo" d="${k.haloOf(BRICK, 0, 6, P)}"/>`];
  const cord = bend([[x1 + 25, PY, 7.5], [x1 + 44, PY, 5], [x + 26, PY + 1, 3], [x + 26, y + 1, 9]], 12);
  out.push(cable(cord, 4.2, "bt-pale"));
  out.push(slab({ x: x1 + 11, y: PY - 7, w: 17, d: 14 }, 3.6, 8, "hi", { r: 2 }), g("metal", slab({ x: x1, y: PY - 5, w: 11, d: 10 }, 5, 5, "hi", { r: 1.6 })));
  const body = slab(BRICK, 0, 24, "hi", { r: 6, bevel: 1.6 });
  // the output socket is behind; prongs on the near side
  const pins = [15, 31].map((o) => g("metal", slab({ x: x + o, y: y + d, w: 4, d: 14 }, 10, 4, "hi", { r: 1.4 }))).join("");
  out.push(body, L(k.sideSeam(BRICK, 16, P, 5), { tone: "lo" }), pins, D([at([x + 38, y + 10, 24])], { size: 1.6, tone: "hi" }), L(range(3, (i) => line([[x + 10, y + 26 + i * 5], [x + (i === 1 ? 26 : 34), y + 26 + i * 5]], 24)).join(""), { tone: "lo", free: true }));
  return card("usb-c-charging", out.join(""));
}

const mb = board(), Z = CZ + CH;
const battery = card("battery-pack watt-hours", paint([packBoard(), packCable(), ...range(4, cellBox)]));
const X1 = BASE.x + BASE.w;
J.write({
  file: "laptop", fig: "Fig 1", title: "Le portable ouvert",
  label: "Un portable ouvert, clavier et repose-poignets retirés. Dans la moitié avant du boîtier, quatre cellules plates côte à côte et leur carte étroite. Derrière, la carte mère avec son ventilateur, son caloduc et, près de la prise USB-C de droite, la puce de charge, quatre transistors et une bobine. Un chargeur est branché. L'écran affiche deux courbes : le courant, stable puis décroissant, et la tension, croissante puis stable.",
  caption: "Un portable de 14 pouces, clavier retiré. Les quatre cellules occupent la moitié avant. À l'écran, la charge de 20 à 100 % : en surface pleine, le courant ; en trait clair, la tension. Le trait pointillé marque le passage de l'un à l'autre, vers 75 %. Les composants du circuit de charge sont dessinés un peu plus grands qu'en vrai.",
  body: [`<g class="lp">`, lid(), tray(), hinges(), mb.base, paint([mb.it]), battery, rim(), charger(), `</g>`],
  paths: {
    b01: [[CX[0] + 33, CY + 40, Z], [CX[1] + 33, CY + 14, Z], [CX[2] + 33, CY + 40, Z], [CX[3] + 33, CY + 40, Z]],
    b02: [[BRICK.x + 26, BRICK.y + 2, 24], [BRICK.x + 26, PY + 2, 6], [X1 + 40, PY, 9], [X1 + 6, PY, 11], [128, PY, 12]],
    b03: [[128, PY, 12], [104, -64, 8], [92, -64, 8], [76, -47, 12], [66, -31, 8], [92, -31, 8], [92, -18, 11], [92, -4, 8], [CX[3] + 33, CY + 30, Z]],
    b04: curve.filter((_, i) => i % 4 === 0),
  },
  readouts: { b01: "20 % de 70 Wh = 14 Wh", b02: "20 V × 3,25 A = 65 W", b03: "3,2 A · 13 à 17,6 V", b04: "47 min + 1 h" },
  holds: { b03: 1.4, b04: 1.6 },
  anchors: { "battery-pack": [CX[1] + 33, CY + 20, Z], "watt-hours": [CX[3] + 33, CY + 60, Z], "usb-c-charging": [BRICK.x + 26, BRICK.y + 20, 24], "battery-charger": [76, -47, 12], "power-path": [86, -31, 8], "cc-cv": [gx(24), LF, G.z0 + 80], "charge-rate": [gx(75), LF, G.z0 + 40] },
  extraCss: CSS + `
.hwf-figure .lp-amps,.hwf-figure .lp-volts{fill:none;stroke-linejoin:round;stroke-linecap:round;transition:stroke .45s}
.hwf-figure .lp-amps{stroke:var(--anatomy-mid);stroke-width:1.6px}
.hwf-figure .lp-volts{stroke:var(--anatomy-hi);stroke-width:1.4px}
.hwf-figure .hwf-card[data-on] .lp-amps{stroke:var(--anatomy-lit);stroke-width:2px}
`,
  en: {
    title: "The open laptop",
    label: "An open laptop with its keyboard and palm rest removed. In the front half of the case, four flat cells side by side and their narrow board. Behind them, the motherboard with its fan, its heat pipe and, near the USB-C port on the right, the charging chip, four transistors and a coil. A charger is plugged in. The screen shows two curves: the current, steady then falling, and the voltage, rising then steady.",
    caption: "A 14-inch laptop with its keyboard removed. The four cells fill the front half. On the screen, the charge from 20 to 100%: the filled area is the current, the light line the voltage. The dashed line marks the hand-over from one to the other, at about 75%. The parts of the charging circuit are drawn slightly larger than life.",
    readouts: { b01: "20% of 70 Wh = 14 Wh", b02: "20 V × 3.25 A = 65 W", b03: "3.2 A · 13 to 17.6 V", b04: "47 min + 1 h" },
  },
});
