// Phase « La prise, le câble et le disque » (u01–u04) of the USB page journey, framed by ../journey.mjs.
// The object: a laptop seen from the side of its ports, a USB-C plug about to enter one of them, the cable,
// and the external drive with its lid off: USB socket, bridge chip, converters, an M.2 SSD held by its screw.
// In front, two cut cables: a charging one with five wires, a full one with its shielded pairs.
// The plug and the port are drawn about twice too large beside the laptop.
import { journey } from "../journey.mjs";
import { parts, CSS } from "./lib/parts.mjs";

const J = await journey({
  page: "usb", phase: "plug",
  fit: [[-106, -94, 63], [-106, 0, 0], [-66, 76, 0], [-40, 84, 0], [152, -60, 0], [124, 78, 0], [70, 104, 0], [-101, -94, 63]],
  azimuth: 56, elevation: 33, width: 760, height: 520, pad: 12,
});
const { k, P, at, L, D, poly, card, write, range, m, slab, cyl, onX, onY, onZ, plan, fill, top, rrect, circle, prism, curve, wire, mlcc, resistor, inductor, chip, glyph } = parts(J);
const halo = (x, y, w, d, h) => `<path class="iso-halo" d="${k.haloOf({ x, y, w, d, r: 4 }, 0, h, P)}"/>`;

// ---------- the laptop ----------
const PX = [-62, -32], PZ = 5.2; // the two ports
function laptop() {
  const o = [halo(-104, -94, 94, 94, 6)];
  // screen, behind
  o.push(m("metal", slab(-105, -93, 3.4, 92, 9, 56, "hi", { r: 1, steps: 3 })));
  const X = -101.5;
  o.push(fill("deep", onX(X, -90, 13, -4, 62)), L(onX(X, -90, 13, -4, 62), { tone: "mid" }));
  // a window with a list of files, and the icon of the drive that is about to appear
  o.push(fill("panel", onX(X, -82, 20, -34, 56)), fill("bar", onX(X, -82, 52, -34, 56)), L(onX(X, -82, 20, -34, 56), { tone: "mid" }));
  o.push(fill("soft", range(5, (i) => onX(X, -66, 46.4 - i * 5.4, -66 + [26, 20, 28, 16, 23][i], 48 - i * 5.4)).join("") + range(5, (i) => onX(X, -78, 46 - i * 5.4, -74, 48.4 - i * 5.4)).join("")));
  o.push(L(poly([[X, -24, 44], [X, -12, 44], [X, -12, 52], [X, -24, 52]], true) + poly([[X, -24, 47], [X, -12, 47]]), { tone: "hi" }), fill("soft", onX(X, -23, 39, -13, 40.4)));
  // hinge and base
  o.push(m("dark", slab(-103, -86, 5, 78, 6, 4, "mid")));
  const body = prism("y", rrect(-101, 0.8, -8, 10, 2.4, 4), -94, 0, { crease: "mid" });
  o.push(m("metal", body));
  const z = 10.02;
  o.push(fill("deep", plan(-94, -88, 42, 82, z, 1.4)), L(plan(-94, -88, 42, 82, z, 1.4), { tone: "mid" }));
  const keys = [];
  for (let r = 0; r < 6; r++) {
    const x = -92.6 + r * 6.7, dx = r === 0 ? 4 : 5.7, x0 = r === 0 ? x + 1.2 : x;
    if (r < 5) for (let c = 0; c < 13; c++) keys.push([x0, -86.6 + c * 6.15, dx, 5.3]);
    else { for (const c of [0, 1, 2, 10, 11, 12]) keys.push([x0, -86.6 + c * 6.15, dx, 5.3]); keys.push([x0, -86.6 + 18.45, dx, 42.2]); }
  }
  o.push(...keys.map(([x, y, w, d]) => m("key", slab(x, y, w, d, z, 0.7, "mid", { r: 0.7, steps: 2, crease: "none" }))));
  o.push(fill("inlay", plan(-46, -66, 31, 40, z, 1.6)), L(plan(-46, -66, 31, 40, z, 1.6), { tone: "mid" }));
  return o.join("");
}
// the ports, cut in the side that faces us
function ports() {
  const o = [];
  for (const x of PX) {
    const ring = (gx, gz, r) => poly(rrect(x - gx, PZ - gz, x + gx, PZ + gz, r, 6).map(([u, w]) => [u, 0.05, w]), true);
    o.push(card("usb-c-port", fill("void", ring(7.6, 2.7, 2.7)) + fill("tin", ring(7.6, 2.7, 2.7) + ring(6.7, 1.9, 1.9)) + fill("deep", onY(0.06, x - 4.8, PZ - 0.55, x + 4.8, PZ + 0.55)) + fill("goldf", range(9, (i) => onY(0.07, x - 4.3 + i, PZ + 0.35, x - 3.8 + i, PZ + 0.75)).join("")) + L(ring(7.6, 2.7, 2.7), { tone: "hi" })));
  }
  // the mark beside the first port: a 10 and the trident
  const g = (s, u0, v0) => (u, v) => [u0 + u * s, 0.07, v0 - v * s];
  const a = g(0.62, -78.4, 7), b = g(0.62, -75.2, 7), T = (pts) => poly(pts.map(([u, w]) => [-49 + u, 0.07, PZ + w]));
  o.push(card("usb-names", `<path class="u-ink" d="${glyph("1", a)}${glyph("0", b)}${T([[-2.6, 0], [4, 0]])}${T([[-1, 0], [0.6, 1.7], [2, 1.7]])}${T([[0, 0], [1.4, -1.6], [2.6, -1.6]])}${T([[3.3, -0.8], [4.6, 0], [3.3, 0.8]])}"/>` + `<path class="u-pale" d="${poly(circle(-52.2, PZ, 0.85, 14).map(([u, w]) => [u, 0.07, w]), true)}"/>`));
  o.push(fill("void", range(9, (i) => onY(0.05, -24 + i * 1.5, 3, -23.3 + i * 1.5, 7.4)).join("")));
  return o.join("");
}

// ---------- the plug in front of the port, and its twin already in the drive ----------
const plugY = (x, z, y0) => {
  const o = [];
  o.push(m("light", prism("y", rrect(x - 6.4, z - 1.75, x + 6.4, z + 1.75, 1.7, 6), y0, y0 + 11, { crease: "mid" })));
  o.push(m("over", prism("y", rrect(x - 9, z - 3.9, x + 9, z + 3.9, 3.4, 6), y0 + 11, y0 + 33)));
  o.push(L(range(4, (i) => top([[x - 5.4, y0 + 24 + i * 2], [x + 5.4, y0 + 24 + i * 2]], z + 3.95)).join(""), { tone: "lo" }));
  const T = (pts) => top(pts.map(([u, v]) => [x + u, y0 + 18 + v]), z + 3.95);
  o.push(`<path class="u-ink" d="${T([[-3.6, 0], [3.4, 0]])}${T([[-1.8, 0], [-0.2, -1.8], [1.2, -1.8]])}${T([[-0.8, 0], [0.8, 1.8], [2, 1.8]])}"/>`);
  o.push(m("over", prism("y", circle(x, z, 3, 20), y0 + 33, y0 + 40)));
  return o.join("");
};
const DRIVE = { x: 42, y: -14, w: 108, d: 46 }, BY = 9, BZ = 6.6;
const plugX = (x1) => m("over", prism("x", circle(BY, BZ, 2.8, 20), x1 - 38, x1 - 31)) + m("over", prism("x", rrect(BY - 8.6, BZ - 3.8, BY + 8.6, BZ + 3.8, 3.3, 6), x1 - 31, x1 - 9)) + m("light", prism("x", rrect(BY - 6.2, BZ - 1.7, BY + 6.2, BZ + 1.7, 1.6, 6), x1 - 9, x1)) + L(range(4, (i) => top([[x1 - 24 + i * 2, BY - 5.4], [x1 - 24 + i * 2, BY + 5.4]], BZ + 3.85)).join(""), { tone: "lo" });
const Y0 = 13;
const CABLE = curve([[PX[0], Y0 + 39, PZ], [PX[0], Y0 + 50, 4], [-48, 80, 2.4], [-20, 78, 2.4], [-7, 54, 2.4], [-18, 28, 2.4], [-14, 13, 3.4], [2, BY, BZ], [6, BY, BZ]], 10);

// ---------- the drive, opened ----------
function lid() {
  const x = 48, y = -66, w = 104, d = 42;
  const o = [halo(x, y, w, d, 4), m("metal", slab(x, y, w, d, 0, 4.4, "hi", { r: 6, steps: 7, bevel: 0.9 }))];
  o.push(L(plan(x + 5, y + 5, w - 10, d - 10, 4.42, 3.4, 5), { tone: "mid" }));
  const T = (pts) => top(pts.map(([u, v]) => [x + w - 21 + u, y + 21 + v]), 4.42);
  o.push(`<path class="u-ink" d="${T([[-7, 0], [7, 0]])}${T([[-3.4, 0], [-0.4, -4], [2.4, -4]])}${T([[-1.4, 0], [1.6, 4], [4, 4]])}"/>`);
  return card("drive-enclosure", o.join(""));
}
const SSD = { x: 76, y: -4, w: 66, d: 22, z: 6.6 };
function drive() {
  const { x, y, w, d } = DRIVE, o = [halo(x, y, w, d, 8)], H = 10;
  const enc = (s) => card("drive-enclosure", s);
  // tray: floor, then the two far walls
  o.push(enc(m("metal", slab(x, y, w, d, 0, H, "hi", { r: 6, steps: 7 }))));
  const inner = { x: x + 3, y: y + 3, w: w - 6, d: d - 6 }, ring = plan(inner.x, inner.y, inner.w, inner.d, H + 0.02, 4, 6);
  o.push(`<clipPath id="u-tray"><path d="${ring}"/></clipPath>`, enc(fill("deep", ring)));
  const c = [];
  c.push(enc(fill("wallx", onX(inner.x, inner.y, 2, inner.y + inner.d, H)) + fill("wally", onY(inner.y, inner.x, 2, inner.x + inner.w, H)) + fill("floor", onZ(2, inner.x, inner.y, inner.x + inner.w, inner.y + inner.d)) + L(poly([[inner.x, inner.y, H], [inner.x, inner.y, 2], [inner.x + inner.w, inner.y, 2]]) + poly([[inner.x, inner.y, 2], [inner.x, inner.y + inner.d, 2]]), { tone: "lo" })));
  // board
  const bz = 4.6, bx = x + 5, by = y + 6;
  c.push(m("pcb", slab(bx, by, w - 12, d - 12, 3.2, bz - 3.2, "mid", { r: 1.4 })));
  c.push(L(range(5, (i) => top([[61, 3 + i * 1.7], [70, 2 + i * 2.2]], bz)).join("") + top([[52, 5], [56, 5]], bz) + top([[52, 8], [56, 7]], bz) + top([[52, 18], [54, 21], [58, 21]], bz), { tone: "lo" }));
  c.push(cyl(47.8, -5.4, 0.9, bz, 0.8, "hi", { steps: 14 }));
  // converters at the back, then the bridge and the socket
  c.push(card("drive-converter", inductor(59, -4.4, bz, 6.4, 3.6) + inductor(67.2, -4.4, bz, 5.2, 3) + mlcc(53.4, -5, bz, 1.2, "y") + mlcc(53.4, -1.2, bz, 1.2, "y")));
  c.push(card("usb-c-port", m("metal", prism("x", rrect(BY - 6.8, bz, BY + 6.8, bz + 4.6, 1.8, 5), x + 3, 53.4, { crease: "mid" }))));
  c.push(card("bridge-chip", chip(57.6, 3, 10.6, 10.6, bz, 1.6, { n: 8, mark: L(top([[60.4, 6.8], [65.4, 6.8]], bz + 1.62) + top([[60.4, 9.4], [64, 9.4]], bz + 1.62), { tone: "mid", free: true }) })));
  c.push(resistor(58, 18.4, bz, 1), mlcc(62, 18.4, bz, 1), mlcc(66, 18.4, bz, 1), resistor(54, 20, bz, 1, "y"));
  // M.2 connector and the SSD
  c.push(m("dark", slab(72.4, SSD.y - 2, 5.6, SSD.d + 4, bz, 4, "hi", { r: 0.6 })));
  const s = SSD, zt = s.z + 1, n = [];
  n.push(cyl(s.x + s.w - 0.6, s.y + s.d / 2, 3, bz, s.z - bz, "mid"), m("pcb2", slab(s.x + 2, s.y, s.w - 2, s.d, s.z, 1, "hi", { r: 0.6 })));
  n.push(fill("goldf", range(12, (i) => onZ(zt + 0.02, s.x + 2.2, s.y + 1.2 + i * 1.7, s.x + 4.4, s.y + 2.1 + i * 1.7)).join("")));
  n.push(m("metal", slab(s.x + 8, s.y + 5, 11, 11, zt, 1.4, "hi", { r: 0.4, bevel: 0.4 })), L(plan(s.x + 9.8, s.y + 6.8, 7.4, 7.4, zt + 1.42, 0.2), { tone: "lo" }));
  n.push(mlcc(s.x + 10, s.y + 2.4, zt, 0.9), mlcc(s.x + 14, s.y + 2.4, zt, 0.9), mlcc(s.x + 10, s.y + 19, zt, 0.9), mlcc(s.x + 14, s.y + 19, zt, 0.9), mlcc(s.x + 18, s.y + 19, zt, 0.9));
  for (const u of [23, 41]) n.push(m("chip", slab(s.x + u, s.y + 3, 15.6, 16, zt, 1.7, "hi", { r: 0.4, bevel: 0.4 })), L([5, 8, 11].map((v, i) => top([[s.x + u + 3, s.y + v + 2], [s.x + u + [11, 9, 12][i], s.y + v + 2]], zt + 1.72)).join(""), { tone: "lo", free: true }));
  n.push(m("light", cyl(s.x + s.w - 1.6, s.y + s.d / 2, 2.6, zt, 0.9, "hi")), `<path class="u-void" d="${k.ring(s.x + s.w - 1.6, s.y + s.d / 2, 1, zt + 0.92, P, 6)}"/>`);
  c.push(card("nvme-ssd", n.join("")));
  o.push(`<g clip-path="url(#u-tray)">${c.join("")}</g>`, enc(L(ring, { tone: "hi" })));
  return o.join("");
}

// ---------- two cut cables ----------
function stubs() {
  const o = [];
  // the charging cable: five wires
  const a = { y: 68, z: 3.9, x0: 88, x1: 120 };
  o.push(m("over", prism("x", circle(a.y, a.z, 3.6, 24), a.x0, a.x1)));
  const five = [[-1.8, 1.4, "red", 0.95], [1.8, 1.4, "copper", 0.95], [-2, -1.1, "white", 0.62], [0, -1.8, "wire", 0.62], [2, -1, "white", 0.62]];
  o.push(...five.map(([dy, dz, c, r], i) => wire(curve([[a.x1 - 0.4, a.y + dy * 0.8, a.z + dz * 0.8], [a.x1 + 9, a.y + dy * 1.2, a.z + dz], [a.x1 + 21 + (i % 3) * 2.4, a.y + dy * 2.8, a.z + dz * 1.2]], 6), r, c)));
  // the full cable: jacket, braid, foil, then the pairs
  const b = { y: 90, z: 6.4, x0: 22, x1: 62 };
  o.push(m("over", prism("x", circle(b.y, b.z, 6.2, 32), b.x0, b.x1)));
  o.push(m("metal", prism("x", circle(b.y, b.z, 5.4, 32), b.x1, b.x1 + 13)));
  const net = [];
  for (let s = 0; s < 14; s++) for (const dir of [1, -1]) { let run = []; for (let i = 0; i <= 10; i++) { const t = (s / 14) * 2 * Math.PI + (dir * i * Math.PI) / 11; if (Math.cos(t - 0.85) > 0) run.push([b.x1 + i * 1.3, b.y + 5.43 * Math.cos(t), b.z + 5.43 * Math.sin(t)]); else { if (run.length > 1) net.push(poly(run)); run = []; } } if (run.length > 1) net.push(poly(run)); }
  o.push(L(net.join(""), { tone: "hi" }));
  const w = [];
  const pairs = [[-3.4, 2.1], [0.5, 3.6], [-3.1, -2], [1, -3.2]];
  for (const [dy, dz] of pairs) { const p = [[b.x1 + 12, b.y + dy, b.z + dz], [b.x1 + 25, b.y + dy * 1.3, b.z + dz * 1.1], [b.x1 + 38, b.y + dy * 2.3, Math.max(1.2, b.z + dz * 1.5)]], c = curve(p, 6), e = c[c.length - 1]; w.push([dy * 0.8 + dz * 0.5, wire(c, 1.7, "foil", { cap: "butt" }) + wire([e, [e[0] + 6, e[1] - 0.8, e[2] + 0.3]], 0.62, "white") + wire([e, [e[0] + 6, e[1] + 1.2, e[2] - 0.3]], 0.62, "copper")]); }
  for (const [dy, dz, c, r] of [[3.8, 1.3, "red", 1.35], [3.5, -1.9, "copper", 1.35], [-0.9, 0.1, "white", 0.66], [1.2, 0.4, "wire", 0.66]]) w.push([dy * 0.8 + dz * 0.5, wire(curve([[b.x1 + 12, b.y + dy, b.z + dz], [b.x1 + 25, b.y + dy * 1.3, b.z + dz], [b.x1 + 42, b.y + dy * 2.2, Math.max(1, b.z + dz)]], 6), r, c)]);
  o.push(...w.sort((p, q) => p[0] - q[0]).map((q) => q[1]));
  return card("cable-kinds", o.join(""));
}

const plugA = card("usb-c-plug", plugY(PX[0], PZ, Y0));
const cable = card("usb-c-cable", wire(CABLE, 2.4, "jacket"));
const BODY = [laptop(), ports(), lid(), card("usb-c-plug", plugX(DRIVE.x + 1)), drive(), cable, plugA, stubs()];
const mid = CABLE[36];
write({
  file: "plug", fig: "Fig 1", title: "La prise, le câble et le disque",
  label: "Un ordinateur portable ouvert, vu du côté de ses deux ports USB-C. Une fiche est sur le point d'entrer dans le premier, marqué d'un 10 et d'un trident. Son câble rejoint, à droite, un disque externe ouvert : on y voit la prise, la puce qui fait le pont, deux bobines de conversion et un SSD M.2 tenu par une vis. Le couvercle d'aluminium est posé derrière. Devant, deux câbles coupés : l'un n'a que cinq fils, l'autre contient en plus quatre paires blindées.",
  caption: "Le disque est ouvert pour montrer le pont, à gauche, et le SSD, à droite. Devant, deux câbles qui ont la même fiche : celui de charge, avec cinq fils, et le câble complet, avec ses quatre paires blindées. Les fiches et les ports sont agrandis par rapport au portable.",
  body: BODY,
  paths: {
    u01: [[PX[0], Y0 + 30, PZ + 5], [PX[0], Y0 + 2, PZ + 2], [PX[0], 0, PZ]],
    u02: [...CABLE.filter((_, i) => i % 4 === 0).map(([x, y, z]) => [x, y, z + 2]), [112, 68, 8, "hide"], [112, 68, 8], [70, 90, 13]],
    u03: [[24, BY, BZ + 4], [52, BY, 9.4], [63, 8, 7], [84, 7, 9.4], [106, 7, 9.6], [126, 7, 9.6]],
    u04: [[-78, 0, PZ], [-72, 0, PZ], [PX[0], 0, PZ], [-52, 0, PZ], [-45, 0, PZ]],
  },
  readouts: { u01: "même forme, 480 Mb/s à 80 Gb/s", u02: "5 fils ou une quinzaine", u03: "USB ↔ PCI Express", u04: "USB 10Gbps = 3.2 Gen 2×1" },
  holds: { u01: 1.2, u03: 1.2 },
  anchors: {
    "usb-c-port": [PX[1] + 3, 0, PZ + 1], "usb-c-plug": [PX[0] + 4, Y0 + 22, PZ + 3.9], "usb-c-cable": [mid[0], mid[1], mid[2] + 2], "cable-kinds": [44, 90, 12.6], "drive-enclosure": [118, -45, 4.4], "bridge-chip": [63, 8, 6.2], "nvme-ssd": [124, 9, 9.4], "usb-names": [-76, 0, PZ],
  },
  extraLive: "",
  extraCss: `<style>${CSS}
.u-over .iso-top{fill:color-mix(in srgb,var(--anatomy-top) 82%,var(--anatomy-lo))}
.u-over .iso-shade[data-shade]{fill:var(--anatomy-top)}
.u-over .iso-shade[data-shade="1"]{fill:var(--anatomy-shade-3)}
.u-key .iso-top{fill:color-mix(in srgb,var(--anatomy-top) 80%,var(--anatomy-lo))}
.u-panel{fill:var(--anatomy-shade-3)}.u-bar{fill:var(--anatomy-top)}
.u-inlay{fill:color-mix(in srgb,var(--anatomy-top) 70%,var(--anatomy-mid))}
.u-wallx{fill:color-mix(in srgb,var(--anatomy-shade-3) 80%,var(--anatomy-mid))}.u-wally{fill:color-mix(in srgb,var(--anatomy-shade-3) 68%,var(--anatomy-mid))}.u-floor{fill:var(--anatomy-shade-2)}
.u-pcb2 .iso-top{fill:color-mix(in srgb,var(--anatomy-top) 72%,#3f6f62)}
</style>`,
  en: {
    title: "The port, the cable and the drive",
    label: "An open laptop seen from the side of its two USB-C ports. A plug is about to enter the first, marked with a 10 and a trident. Its cable runs, on the right, to an opened external drive: the socket, the bridge chip, two converter coils and an M.2 SSD held by a screw can be seen. The aluminium lid lies behind. In front, two cut cables: one has only five wires, the other holds four shielded pairs as well.",
    caption: "The drive is open to show the bridge, on the left, and the SSD, on the right. In front, two cables with the same plug: the charging one, with five wires, and the full one, with its four shielded pairs. The plugs and ports are enlarged relative to the laptop.",
    readouts: { u01: "one shape, 480 Mb/s to 80 Gb/s", u02: "5 wires, or about fifteen", u03: "USB ↔ PCI Express", u04: "USB 10Gbps = 3.2 Gen 2×1" },
  },
});
