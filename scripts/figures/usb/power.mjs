// Phase « Le fil qui commande le courant » (u10–u14) of the USB page journey, framed by ../journey.mjs.
// The object: on the left, the laptop's board behind its USB-C socket, with the port controller and the 5 V
// switch; in the middle, the plug with its grip opened over its own small board and chip; on the right,
// the drive's board with its two resistors and its converters. Behind, a wall charger and a rack of seven
// rods, one per voltage, tall in proportion. The two boards are at the same scale; the rack is a gauge.
import { journey } from "../journey.mjs";
import { parts, CSS } from "./lib/parts.mjs";

const J = await journey({
  page: "usb", phase: "power",
  fit: [[-112, 46, -4], [-112, -40, 0], [-78, -92, 36], [30, 46, -4], [150, 40, -4], [150, -40, 8], [56, -78, 54], [70, -78, 50]],
  azimuth: 58, elevation: 37, width: 760, height: 500, pad: 14,
});
const { k, P, at, L, D, poly, card, write, range, m, slab, cyl, onX, onY, onZ, plan, fill, top, rrect, circle, prism, curve, wire, mlcc, resistor, inductor, chip, painter } = parts(J);
const halo = (x, y, w, d) => `<path class="iso-halo" d="${k.haloOf({ x, y, w, d, r: 3 }, -4, 4, P)}"/>`;
const { put, flush } = painter("power");
const trace = (pts, w, cls, z = 0.05) => `<path class="u-tr u-${cls}" d="${top(pts, z)}" style="stroke-width:${w}px"/>`;
const vias = (pts) => fill("tin", pts.map(([x, y]) => k.ring(x, y, 0.55, 0.06, P, 12)).join(""));

// ---------- the laptop's board ----------
const LB = { x: -112, y: -40, w: 112, d: 86 }, SOCK = { x0: -28, x1: 0, z: 6 };
const PC = { x: -80, y: -20, w: 17, d: 17 }, SW = { x: -72, y: 20 };
function laptopBoard() {
  const o = [halo(LB.x, LB.y, LB.w, LB.d), m("pcb", slab(LB.x, LB.y, LB.w, LB.d, -3, 3, "hi", { r: 1.2 }))];
  // the wide 5 V copper: from its converter, through the switch, to the socket
  o.push(card("power-switch", trace([[-104, 27], [-52, 27]], 9, "rail") + trace([[-54, 27], [-42, 27], [-34, 8], [-27, 8]], 9, "rail")));
  // the two service traces
  o.push(card("cc-contacts port-controller cc-resistors", trace([[-63, -13], [-44, -13], [-39, -8], [-28, -8]], 2, "line") + trace([[-63, -8], [-46, -8], [-40, -2], [-28, -2]], 2, "line")));
  // the fast pairs, on their way to the processor
  const f = (y, q) => top([[-28, y], [-36, y], [-42, y + q], [-58, -30 + (y + 14) * 0.2], [-112, -30 + (y + 14) * 0.2]], 0.05);
  o.push(L([-13, -12, -10.4, -9.4].map((y) => f(y, -8)).join(""), { tone: "mid" }));
  o.push(vias([[-60, 3], [-56, 5], [-52, 3], [-48, 14], [-50, 40], [-44, 40], [-38, 38], [-90, -8], [-94, -4], [-92, 4], [-104, -36], [-6, 40], [-6, -35], [-88, 40], [-96, 38]]));
  for (const [x, y] of [[-106, -34], [-6, 40]]) o.push(fill("tin", k.ring(x, y, 3, 0.06, P, 24)), fill("void", k.ring(x, y, 1.6, 0.07, P, 20)));
  return o.join("");
}
const b3 = (x, y, w, d, z, h) => [x, x + w, y, y + d, z, z + h];
function laptopParts() {
  put(b3(PC.x, PC.y, PC.w, PC.d, 0, 2.6), card("port-controller", chip(PC.x, PC.y, PC.w, PC.d, 0, 2.6, { n: 9, mark: L(top([[PC.x + 5, PC.y + 7], [PC.x + 13, PC.y + 7]], 2.62) + top([[PC.x + 5, PC.y + 10.4], [PC.x + 11, PC.y + 10.4]], 2.62), { tone: "mid", free: true }) })));
  // the source of current of the service wire: two small resistors by the controller
  for (const y of [-13, -8]) put([-55, -51, y - 1.2, y + 1.2, 0, 2], card("cc-resistors", resistor(-53, y, 0, 1.9)));
  // the switch: two transistors back to back, with their large tabs
  for (const [x] of [[-74], [-61]]) put(b3(x, 21, 10, 12, 0, 3), card("power-switch", fill("tin", onZ(0.06, x - 1.6, 21.6, x + 11.6, 32.4)) + m("chip", slab(x, 21, 10, 12, 0, 3, "hi", { r: 0.4, bevel: 0.4 })) + `<path class="u-pin" d="${k.ring(x + 1.8, 23, 0.6, 3.02, P, 12)}"/>`));
  put(b3(-100, 20, 14, 14, 0, 7.6), inductor(-93, 27, 0, 13, 7));
  for (const x of [-48, -43]) put(b3(x - 1.3, 32, 2.6, 5, 0, 2.2), mlcc(x, 34.5, 0, 2.2, "y"));
  for (const [x, y] of [[-86, 10], [-80, 10], [-74, 10], [-90, -14], [-90, -19], [-70, -27]]) put([x - 2, x + 2, y - 1.2, y + 1.2, 0, 1.8], mlcc(x, y, 0, 1.7));
  put(b3(-104, -20, 9, 9, 0, 2), chip(-104, -20, 9, 9, 0, 1.8, { n: 5 }));
  // the socket
  put([SOCK.x0, SOCK.x1, -15, 15, 0, 12.6], card("usb-c-port", fill("tin", [[-24, 14], [-10, 14]].map(([x, y]) => plan(x - 2, y, 6, 3.4, 0.06, 1.6)).join("")) + m("metal", prism("x", rrect(-14.6, 0.4, 14.6, 11.6, 5, 7), SOCK.x0, SOCK.x1, { crease: "none", hole: rrect(-13.4, 1.6, 13.4, 10.4, 4.4, 7) })) + fill("void", poly(rrect(-13.4, 1.6, 13.4, 10.4, 4.4, 7).map(([y, z]) => [0, y, z]), true)) + L(top([[-26, -9.5], [-2, -9.5]], 11.62), { tone: "lo" })));
  return flush();
}

// ---------- the plug, its grip opened ----------
const G0 = 7, G1 = 40, GZ = 6;
function plug() {
  const o = [];
  const lowRing = [...range(9, (i) => { const t = Math.PI + (i / 8) * (Math.PI / 2); return [-9 + 9 * Math.cos(t), GZ + 8.4 * Math.sin(t)]; }), ...range(9, (i) => { const t = 1.5 * Math.PI + (i / 8) * (Math.PI / 2); return [9 + 9 * Math.cos(t), GZ + 8.4 * Math.sin(t)]; })];
  const inn = lowRing.map(([y, z]) => [y * 0.88, GZ + (z - GZ) * 0.8]);
  o.push(card("usb-c-plug usb-c-cable", m("light", prism("x", rrect(-13, 2, 13, 10, 3.9, 7), 0, G0, { crease: "none" }))));
  o.push(card("usb-c-plug usb-c-cable", m("over", prism("x", [...lowRing, ...[...inn].reverse()], G0, G1, { crease: "none" }))));
  // the paddle board and what it carries
  const z = GZ - 1;
  o.push(card("usb-c-plug usb-c-cable", m("pcb", slab(G0 + 1, -12.6, 21, 25.2, z - 1.4, 1.4, "hi", { r: 0.4 })) + fill("goldf", range(8, (i) => onZ(z + 0.04, G0 + 1.4, -11.4 + i * 3, G0 + 4.6, -9.8 + i * 3) + onZ(z + 0.04, G0 + 17.6, -11.4 + i * 3, G0 + 21.4, -9.8 + i * 3)).join(""))));
  o.push(card("e-marker", trace([[G0 + 4.6, -4.6], [G0 + 8, -4.6]], 1.6, "line", z + 0.05) + resistor(G0 + 8, -8.6, z, 1.7) + chip(G0 + 7.6, -4.6, 8, 8, z, 1.7, { n: 5 })));
  o.push(card("cc-contacts usb-c-cable", trace([[G0 + 4.6, 7.4], [G0 + 17.6, 7.4]], 1.6, "line", z + 0.05)), mlcc(G0 + 12, 10, z, 1.4));
  // the wires, from the pads into the cable
  const W = [[-9.8, "red", 0.95], [-6.8, "foil", 1.1], [-3.6, "foil", 1.1], [-0.6, "copper", 0.6], [2.2, "foil", 1.1], [4.9, "foil", 1.1], [7.6, "white", 0.62], [10.4, "red", 0.95]];
  W.forEach(([y, c, r], i) => o.push(card(c === "white" ? "cc-contacts usb-c-cable" : "usb-c-cable", wire(curve([[G0 + 18.6, y, z + 0.8], [G0 + 24, y, z + 1.2], [G0 + 29, y * 0.6, GZ], [G1 + 1, y * 0.36, GZ]], 6), r, c))));
  const lip = lowRing.slice(10);
  o.push(card("usb-c-plug usb-c-cable", m("over", prism("x", [...lip, ...lip.map(([y, q]) => [y * 0.88, GZ + (q - GZ) * 0.8]).reverse()], G0, G1, { crease: "none", only: lip.length - 1 }))));
  o.push(card("usb-c-plug usb-c-cable", m("over", prism("x", [...range(20, (i) => { const t = (i / 20) * 2 * Math.PI, q = Math.cos(t), s = Math.sin(t); return [Math.sign(q) * 9 * Math.abs(q) ** 0.8 + q * 9, GZ + 8.4 * s]; })], G1, G1 + 3, { crease: "none" }))));
  o.push(card("usb-c-cable", m("over", prism("x", circle(0, GZ, 5, 28), G1 + 3, 66, { crease: "none" }))));
  o.push(card("usb-c-cable", m("over", prism("x", rrect(-17, GZ - 8, 17, GZ + 8, 7, 7), 66, 84, { crease: "none" })) + m("light", prism("x", rrect(-13, 2, 13, 10, 3.9, 7), 84, 91, { crease: "none" }))));
  return o.join("");
}

// ---------- the drive's board ----------
const DB = { x: 90, y: -40, w: 62, d: 80 };
function driveBoard() {
  const o = [halo(DB.x, DB.y, DB.w, DB.d), m("pcb", slab(DB.x, DB.y, DB.w, DB.d, -3, 3, "hi", { r: 1.2 }))];
  o.push(card("drive-converter", trace([[112, 9], [116, 9], [119, 22], [124, 22]], 8, "rail") + trace([[132, 22], [152, 22]], 8, "rail")));
  o.push(card("cc-resistors cc-contacts", trace([[112, -9], [117, -9], [121, -13]], 2, "line") + trace([[112, -5], [118, -5], [121, -8]], 2, "line")));
  o.push(L([-1.6, -0.6, 1.4, 2.4].map((y) => top([[112, y], [126, y - 1]], 0.05)).join(""), { tone: "mid" }), vias([[100, 30], [104, 34], [98, -30], [144, -32], [148, -28], [108, 30], [127, -21], [127, -26]]));
  o.push(fill("tin", k.ring(97, -34, 2.8, 0.06, P, 24)), fill("void", k.ring(97, -34, 1.5, 0.07, P, 20)));
  put([90, 112, -15, 15, 0, 12.6], card("usb-c-port", m("metal", prism("x", rrect(-14.6, 0.4, 14.6, 11.6, 5, 7), 91, 112, { crease: "none" }))));
  put([119, 125, -14.4, -11.6, 0, 2.2], card("cc-resistors", resistor(122, -13, 0, 2.4)));
  put([119, 125, -9.4, -6.6, 0, 2.2], card("cc-resistors", resistor(122, -8, 0, 2.4)));
  put(b3(122, 15, 10, 10, 0, 6), card("drive-converter", inductor(127, 20, 0, 10, 5.6)));
  put(b3(120, 28.4, 6, 6, 0, 1.8), card("drive-converter", chip(120, 28.4, 6, 6, 0, 1.7, { n: 4 })));
  for (const x of [130, 135]) put([x - 1.3, x + 1.3, 28.6, 33, 0, 2], card("drive-converter", mlcc(x, 30.8, 0, 2, "y")));
  put(b3(128, -6, 14, 14, 0, 2.4), card("bridge-chip", chip(128, -6, 14, 14, 0, 2.2, { n: 8, mark: L(top([[132, -0.6], [138.6, -0.6]], 2.22) + top([[132, 2.4], [137, 2.4]], 2.22), { tone: "mid", free: true }) })));
  for (const [x, y] of [[132, -12], [138, -12], [137, 12], [131, -30], [137, -30], [106, -22], [106, -27]]) put([x - 2, x + 2, y - 1.2, y + 1.2, 0, 1.8], mlcc(x, y, 0, 1.7));
  put(b3(146, -24, 5.6, 40, 0, 6), m("dark", slab(146, -24, 5.6, 40, 0, 6, "hi", { r: 0.5 })) + fill("goldf", range(13, (i) => onX(151.62, -22 + i * 3, 1.6, -20.6 + i * 3, 4)).join("")));
  o.push(flush());
  return o.join("");
}

// ---------- behind: the charger and the rack of voltages ----------
function charger() {
  const x = -80, y = -94, w = 34, o = [halo(x, y, w, w)];
  o.push(m("light", slab(x, y, w, w, 0, 34, "hi", { r: 5, steps: 6, bevel: 0.8 })));
  o.push(L(k.sideSeam({ x, y, w, d: w, r: 5 }, 7, P, 6), { tone: "lo" }));
  const s = (a, b, r) => poly(rrect(x + 17 - a, 21 - b, x + 17 + a, 21 + b, r, 6).map(([u, z]) => [u, y + w + 0.05, z]), true);
  o.push(fill("void", s(7.4, 2.7, 2.6)), L(s(7.4, 2.7, 2.6), { tone: "hi" }), fill("deep", onY(y + w + 0.06, x + 12, 20.4, x + 22, 21.6)));
  o.push(fill("soft", onY(y + w + 0.05, x + 9, 11, x + 25, 12.4)));
  for (const u of [10, 22]) o.push(m("metal", slab(x + u, y + 14, 2.2, 7, 34, 11, "hi", { r: 0.3 })));
  return card("power-delivery", o.join(""));
}
const V = [5, 9, 15, 20, 28, 36, 48], RX = (i) => -22 + i * 14.2, RY = -76, H = (v) => 5 + v * 0.98;
function rack() {
  const o = [halo(-32, -86, 106, 22)], z = 4;
  o.push(m("dark", slab(-32, -86, 106, 20, 0, z, "hi", { r: 2.4, steps: 5, bevel: 0.5 })));
  // the graduated plate behind the rods, one line every 10 V
  o.push(m("glass", slab(-30, -85, 102, 1.4, z, 51, "mid", { r: 0.2 })));
  o.push(L(range(6, (i) => poly([[-29, -83.5, H(i * 10)], [71, -83.5, H(i * 10)]])).join("") + range(25, (i) => poly([[-29, -83.5, H(i * 2)], [i % 5 ? -26.6 : -24, -83.5, H(i * 2)]])).join(""), { tone: "lo" }));
  V.forEach((v, i) => o.push(m(i < 4 ? "metal" : "gold", cyl(RX(i), RY, 4, z, H(v) - z, "hi", { steps: 26, bevel: 0.6 }))));
  return card("power-delivery", o.join(""));
}

const BODY = [charger(), rack(), laptopBoard(), laptopParts(), driveBoard(), plug()];
write({
  file: "power", fig: "Fig 3", title: "Le fil qui commande le courant",
  label: "Deux petits circuits imprimés reliés par un câble USB-C. À gauche, celui du portable : la prise, une puce de contrôle carrée, deux transistors et une large piste de cuivre pour le 5 V. Au centre, la fiche est ouverte sur son propre circuit et sa puce ; huit fils en partent vers le câble. À droite, le circuit du disque : deux résistances, une bobine de conversion et le pont. Derrière, un chargeur mural et une rangée de sept tiges de plus en plus hautes.",
  caption: "À gauche, le portable ; à droite, le disque ; entre les deux, la fiche ouverte sur la puce du câble. La large piste porte le 5 V, les deux fines sont les fils de service. Derrière, sept tiges de hauteur proportionnelle : 5, 9, 15 et 20 V, puis 28, 36 et 48 V.",
  body: BODY,
  paths: {
    u10: [[PC.x + 8, PC.y + 9, 3], [-53, -8, 2.4], [-28, -2, 1], [-14, 0, 12.4], [G0 + 5, 7.4, 6], [G0 + 20, 7.4, 6.6], [G1 + 2, 2, 12], [66, 0, 14.4], [100, -4, 12], [122, -8, 3]],
    u11: [[-104, 27, 1], [-69, 27, 3.4], [-56, 27, 3.4], [-42, 27, 1], [-34, 8, 1], [-14, 6, 12]],
    u12: [[-63, -13, 1], [-39, -8, 1], [-14, -6, 12], [G0 + 4, -4.6, 6], [G0 + 11, -1, 7.2]],
    u13: [[-53, -8, 2.4], [-14, 0, 12.4], [66, 0, 14.4], [122, -8, 3], [122, -8, 3, "hide"], [112, 9, 1, "hide"], [112, 9, 1], [119, 22, 1], [127, 20, 6], [148, 22, 1]],
    u14: V.map((v, i) => [RX(i), RY, H(v) + 1]),
  },
  readouts: { u10: "0,92 V, puis 100 à 200 ms", u11: "0 V → 5 V", u12: "« 10 Gb/s, 3 A »", u13: "1,5 A × 5 V = 7,5 W", u14: "48 V × 5 A = 240 W" },
  holds: { u10: 1.3, u12: 1.3, u14: 1.5 },
  anchors: {
    "cc-resistors": [122, -8, 2.4], "port-controller": [PC.x + 8, PC.y + 9, 2.8], "cc-contacts": [-42, -6, 0.2], "power-switch": [-56, 27, 3.2], "e-marker": [G0 + 11, -1, 6.8], "usb-c-cable": [54, 0, GZ + 5], "drive-converter": [127, 20, 5.8], "power-delivery": [RX(6), RY, H(48)],
  },
  extraLive: "",
  extraCss: `<style>${CSS}
.u-over .iso-top{fill:color-mix(in srgb,var(--anatomy-top) 82%,var(--anatomy-lo))}
.u-over .iso-shade[data-shade]{fill:var(--anatomy-top)}
.u-over .iso-shade[data-shade="1"]{fill:var(--anatomy-shade-3)}
.u-glass .iso-top,.u-glass .iso-shade[data-shade]{fill:var(--anatomy-shade-3)}
.u-tr{fill:none;stroke-linejoin:round;stroke-linecap:butt;transition:stroke .45s}
.u-rail{stroke:#b27d55}.u-line{stroke:var(--anatomy-hi)}
.hwf-card[data-on] .u-rail{stroke:color-mix(in srgb,var(--anatomy-lit) 55%,#c98a5b)}
.hwf-card[data-on] .u-line{stroke:var(--anatomy-lit)}
</style>`,
  en: {
    title: "The wire that controls the power",
    label: "Two small circuit boards joined by a USB-C cable. On the left, the laptop's: the socket, a square control chip, two transistors and a wide copper track for the 5 V. In the centre, the plug is opened over its own small board and chip; eight wires leave it for the cable. On the right, the drive's board: two resistors, a converter coil and the bridge. Behind, a wall charger and a row of seven rods, each taller than the last.",
    caption: "On the left, the laptop; on the right, the drive; between them, the plug opened over the cable's chip. The wide track carries the 5 V, the two thin ones are the service wires. Behind, seven rods with heights in proportion: 5, 9, 15 and 20 V, then 28, 36 and 48 V.",
    readouts: { u10: "0.92 V, then 100 to 200 ms", u11: "0 V → 5 V", u12: "\"10 Gb/s, 3 A\"", u13: "1.5 A × 5 V = 7.5 W", u14: "48 V × 5 A = 240 W" },
  },
});
