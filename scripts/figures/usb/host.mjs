// Phase « Le disque se présente, la copie commence » (u21–u25) of the USB page journey, framed by ../journey.mjs.
// The object: the laptop's board with its processor (lid cut to show the USB controller in a corner of the die),
// a memory chip carrying the ring of orders, and the USB-C port; a cable; the open drive. Behind, the three
// descriptors drawn byte by byte (18, 42 and 121 cells). In front, four packets, four rods whose length is the
// speed that remains at each stage, and the key that ejects the drive.
import { journey } from "../journey.mjs";
import { parts, CSS } from "./lib/parts.mjs";

const J = await journey({
  page: "usb", phase: "host",
  fit: [[-118, 48, -3], [-100, -62, 34], [-20, -62, 37], [-100, 98, -2], [0, 104, 0], [70, 100, 0], [164, 42, 0], [160, -4, 10]],
  azimuth: 56, elevation: 37, width: 760, height: 540, pad: 14,
});
const { k, P, at, L, D, poly, card, write, range, m, slab, cyl, onX, onY, onZ, plan, fill, top, rrect, circle, prism, curve, wire, mlcc, resistor, inductor, chip, painter } = parts(J);
const halo = (x, y, w, d, z = 0, h = 4) => `<path class="iso-halo" d="${k.haloOf({ x, y, w, d, r: 3 }, z, h, P)}"/>`;
const { put, flush } = painter("host");
const b3 = (x, y, w, d, z, h) => [x, x + w, y, y + d, z, z + h];

// ---------- the laptop's board ----------
const LB = { x: -118, y: -42, w: 126, d: 88 };
const SOC = { x: -46, y: -34, w: 40, d: 34 }, RAM = { x: -110, y: -26, w: 50, d: 50 };
const RC = [RAM.x + 25, RAM.y + 25], RZ = 5, SLOTS = 20;
function board() {
  const o = [halo(LB.x, LB.y, LB.w, LB.d, -3, 3), m("pcb", slab(LB.x, LB.y, LB.w, LB.d, -3, 3, "hi", { r: 1.2 }))];
  o.push(L(range(9, (i) => top([[RAM.x + RAM.w, -20 + i * 2], [SOC.x, -26 + i * 2.4]], 0.05)).join(""), { tone: "mid" }));
  o.push(L([-1.6, 0, 3, 4.6].map((d) => top([[SOC.x + 26 + d, SOC.y + SOC.d], [SOC.x + 26 + d, 12 - d * 0.6], [-22 - d * 0.2, 22 - d]], 0.05)).join(""), { tone: "hi" }));
  for (const [x, y] of [[-112, 40], [2, -36]]) o.push(fill("tin", k.ring(x, y, 3, 0.06, P, 24)), fill("void", k.ring(x, y, 1.6, 0.07, P, 20)));
  o.push(fill("tin", [[-60, 38], [-66, 34], [-72, 40], [-90, 34], [-58, 6], [-54, 12], [-100, 38]].map(([x, y]) => k.ring(x, y, 0.6, 0.06, P, 12)).join("")));
  return o.join("");
}
function soc() {
  const { x, y, w, d } = SOC, o = [];
  o.push(m("pcb2", slab(x, y, w, d, 0, 2.4, "hi", { r: 0.8 })), fill("goldf", k.planOutline({ x: x + 1, y: y + d - 2.4, w: 2, d: 1.4, r: 0 }, 2.42, P, 1)));
  o.push(range(5, (i) => mlcc(x + 4.5, y + 7 + i * 5, 2.4, 1, "y")).join(""));
  o.push(m("die", slab(x + 9, y + 4, 27, 26, 2.4, 2.2, "hi", { r: 0.3 })));
  const Z = 4.63, X = x + 9, Y = y + 4, B = [[1, 1, 11, 7], [13, 1, 13, 7], [1, 9, 6, 7], [8, 9, 6, 7], [1, 17, 13, 8], [15, 9, 11, 7]];
  o.push(fill("blk", B.map(([a, b, c, e]) => onZ(Z, X + a, Y + b, X + a + c, Y + b + e)).join("")), L(B.map(([a, b, c, e]) => onZ(Z, X + a, Y + b, X + a + c, Y + b + e)).join(""), { tone: "mid" }));
  o.push(card("host-controller", m("gold", slab(X + 15.4, Y + 17, 11, 8.4, Z, 1.2, "hi", { r: 0.2 })) + L([0, 1, 2].map((i) => top([[X + 17.4, Y + 19 + i * 2.1], [X + 24.4, Y + 19 + i * 2.1]], Z + 1.22)).join(""), { tone: "lo" })));
  return o.join("");
}
// one slot of the ring: a wedge between two radii
const slot = (i, r0, r1, z, h, tone) => { const a = ((i + 0.08) / SLOTS) * 2 * Math.PI, b = ((i + 0.92) / SLOTS) * 2 * Math.PI, p = (r, t) => [RC[0] + r * Math.cos(t), RC[1] + r * Math.sin(t)]; return S3([p(r0, a), p(r1, a), p(r1, (a + b) / 2), p(r1, b), p(r0, b)], z, h, tone); };
const S3 = (ring, z, h, tone) => J.S(k.extrude(ring, z, h, P, { convex: true }), { tone, crease: "lo" });
const FULL = [3, 4, 5, 6, 7]; // the orders waiting
function ram() {
  const o = [slab(RAM.x, RAM.y, RAM.w, RAM.d, 0, 4.6, "hi", { r: 0.8, bevel: 0.6 })];
  const base = m("chip", o.join("")) + `<path class="u-pin" d="${k.ring(RAM.x + 4, RAM.y + 4, 1, 4.62, P, 14)}"/>`;
  const order = range(SLOTS).sort((a, b) => { const q = (i) => { const t = ((i + 0.5) / SLOTS) * 2 * Math.PI; return Math.cos(t) * J.P.cos0 + Math.sin(t) * J.P.sin0; }; return q(a) - q(b); });
  const ring = order.map((i) => m(FULL.includes(i) ? "gold" : "metal", slot(i, 13.4, 21, 4.6, FULL.includes(i) ? 5 : 2.4, "hi"))).join("");
  // in the middle, the commands themselves: 32 cells each, stacked
  const cmd = range(3, (n) => { const z = 4.6 + n * 2.6, x = RC[0] - 7.6, y = RC[1] - 4; return m("light", slab(x, y, 15.2, 8, z, 1.8, "hi", { r: 0.3 })) + (n === 2 ? L(range(7, (i) => top([[x + (i + 1) * 1.9, y], [x + (i + 1) * 1.9, y + 8]], z + 1.83)).join("") + range(3, (i) => top([[x, y + (i + 1) * 2], [x + 15.2, y + (i + 1) * 2]], z + 1.83)).join(""), { tone: "lo" }) : ""); }).join("");
  return base + `<g>${splitRing(order, 0)}</g>` + card("uasp", cmd) + `<g>${splitRing(order, 1)}</g>`;
}
P.cos0 = Math.cos((P.azimuth * Math.PI) / 180); P.sin0 = Math.sin((P.azimuth * Math.PI) / 180);
const splitRing = (order, front) => card("transfer-ring", order.filter((_, n) => (n >= SLOTS / 2) === !!front).map((i) => m(FULL.includes(i) ? "gold" : "metal", slot(i, 13.4, 21, 4.6, FULL.includes(i) ? 5 : 2.4, "hi"))).join(""));

const PY = 26, PORT = [-26, 8];
function laptop() {
  put(b3(RAM.x, RAM.y, RAM.w, RAM.d, 0, 12), ram());
  put(b3(SOC.x, SOC.y, SOC.w, SOC.d, 0, 6), soc());
  put([PORT[0], PORT[1], PY - 14, PY + 14, 0, 12.4], m("metal", prism("x", rrect(PY - 14, 0.4, PY + 14, 12, 5, 7), PORT[0], PORT[1], { crease: "none" })));
  // the driver: a module slotted on the board of the system's memory
  put(b3(-52, 16, 17, 15, 0, 6), card("class-driver", m("dark", slab(-52, 16, 17, 15, 0, 1.6, "hi", { r: 0.6 })) + m("light", slab(-50.4, 17.4, 13.8, 12.2, 1.6, 3.6, "hi", { r: 0.8, bevel: 0.4 })) + gear(-43.5, 23.5, 5.25)));
  for (const [x, y] of [[-88, 34], [-82, 34], [-76, 34], [-70, 28], [-50, 4], [-46, 4], [-16, 4], [-12, 4], [-4, 6], [-56, -38], [-62, -38], [-68, -38]]) put([x - 2, x + 2, y - 1.2, y + 1.2, 0, 1.8], mlcc(x, y, 0, 1.7));
  put(b3(-110, 28, 10, 10, 0, 2), chip(-110, 28, 10, 10, 0, 1.8, { n: 5 }));
  return board() + flush();
}
const gear = (x, y, z) => { const n = 8, pts = range(n * 4, (i) => { const t = (i / (n * 4)) * 2 * Math.PI, r = i % 4 < 2 ? 4.4 : 3.3; return [x + r * Math.cos(t), y + r * Math.sin(t)]; }); return fill("deep", top(pts, z, true)) + `<path class="u-pale" d="${k.ring(x, y, 1.5, z + 0.02, P, 16)}"/>`; };

// ---------- the cable and the packets above it ----------
const DX = 76;
const plugAt = (x0, dir) => { const g0 = dir > 0 ? x0 + 6 : x0 - 24, s0 = dir > 0 ? x0 : x0 - 6; const a = m("light", prism("x", rrect(PY - 11.6, 2.2, PY + 11.6, 10.2, 3.8, 7), s0, s0 + 6, { crease: "none" })), b = m("over", prism("x", rrect(PY - 15, -0.8, PY + 15, 13.2, 6.6, 7), g0, g0 + 18, { crease: "none" })); return dir > 0 ? a + b : b + a; };
const cable = () => plugAt(PORT[1], 1) + m("over", prism("x", circle(PY, 6.2, 4, 24), PORT[1] + 24, DX - 24, { crease: "none" })) + plugAt(DX, -1);
const PKX = (i) => 14 + i * 14, PKZ = 21;
const packets = () => card("usb-packet", range(4, (i) => m("gold", slab(PKX(i), PY - 8, 2, 16, PKZ, 6, "hi", { r: 0.2 })) + m("light", slab(PKX(i) + 2.2, PY - 8, 7, 16, PKZ, 6, "hi", { r: 0.2 })) + m("metal", slab(PKX(i) + 9.4, PY - 8, 1.4, 16, PKZ, 6, "hi", { r: 0.2 }))).join(""));

// ---------- the drive, opened ----------
const DR = { x: DX - 1, y: -6, w: 86, d: 46 };
function drive() {
  const { x, y, w, d } = DR, H = 10, o = [halo(x, y, w, d, 0, 8)];
  o.push(m("metal", slab(x, y, w, d, 0, H, "hi", { r: 6, steps: 7 })));
  const q = { x: x + 3, y: y + 3, w: w - 6, d: d - 6 }, ring = plan(q.x, q.y, q.w, q.d, H + 0.02, 4, 6), c = [], bz = 4.6;
  c.push(fill("wallx", onX(q.x, q.y, 2, q.y + q.d, H)) + fill("wally", onY(q.y, q.x, 2, q.x + q.w, H)) + fill("deep", onZ(2, q.x, q.y, q.x + q.w, q.y + q.d)));
  c.push(m("pcb", slab(x + 5, y + 6, w - 11, d - 12, 3.2, 1.4, "mid", { r: 1.2 })));
  c.push(inductor(x + 18, y + 11, bz, 6, 3.4), mlcc(x + 11, y + 10, bz, 1.2, "y"));
  c.push(m("metal", prism("x", rrect(PY - 8, bz, PY + 6, bz + 4.6, 1.8, 5), x + 3, x + 12, { crease: "mid" })));
  c.push(card("bridge-chip", chip(x + 15.4, y + 19, 12, 12, bz, 1.8, { n: 8, mark: L(top([[x + 18.4, y + 24], [x + 24.4, y + 24]], bz + 1.82) + top([[x + 18.4, y + 27], [x + 22.6, y + 27]], bz + 1.82), { tone: "mid", free: true }) })));
  c.push(m("dark", slab(x + 30, y + 9, 5, 28, bz, 4, "hi", { r: 0.5 })));
  const s = { x: x + 34, y: y + 11, w: 45, d: 24, z: 6.6 }, zt = 7.6, n = [];
  n.push(m("pcb2", slab(s.x, s.y, s.w, s.d, s.z, 1, "hi", { r: 0.5 })), fill("goldf", range(13, (i) => onZ(zt + 0.02, s.x + 1.2, s.y + 1.2 + i * 1.7, s.x + 3.4, s.y + 2.1 + i * 1.7)).join("")));
  n.push(m("metal", slab(s.x + 6, s.y + 6, 11, 11, zt, 1.4, "hi", { r: 0.4, bevel: 0.4 })), L(plan(s.x + 7.8, s.y + 7.8, 7.4, 7.4, zt + 1.42, 0.2), { tone: "lo" }), mlcc(s.x + 9, s.y + 20.6, zt, 0.9), mlcc(s.x + 13, s.y + 20.6, zt, 0.9));
  n.push(m("chip", slab(s.x + 20, s.y + 3, 18, 18, zt, 1.8, "hi", { r: 0.4, bevel: 0.4 })), L([5, 8.4, 11.8].map((v, i) => top([[s.x + 23, s.y + v + 3], [s.x + 23 + [11, 8, 12][i], s.y + v + 3]], zt + 1.82)).join(""), { tone: "lo", free: true }));
  n.push(m("light", cyl(s.x + s.w - 2.4, s.y + s.d / 2, 2.4, zt, 0.9, "hi")));
  c.push(card("nvme-ssd", n.join("")));
  o.push(`<clipPath id="u-tray2"><path d="${ring}"/></clipPath><g clip-path="url(#u-tray2)">${c.join("")}</g>`, L(ring, { tone: "hi" }));
  // the number the system gives it: a tag tied to the case
  const t = [x + 20, y + d + 12];
  o.push(card("enumeration", L(poly(curve([[t[0] + 4, t[1] + 5, 1.6], [t[0] - 5, t[1] + 1, 2], [t[0] - 5, y + d + 2, 4], [t[0], y + d, 6]], 8)), { tone: "hi" }) + m("light", S3([[t[0], t[1] + 2.4], [t[0] + 3, t[1] - 2], [t[0] + 25, t[1] - 2], [t[0] + 25, t[1] + 12], [t[0] + 3, t[1] + 12], [t[0], t[1] + 7.6]], 0, 1.4, "hi")) + fill("deep", k.ring(t[0] + 4, t[1] + 5, 1.3, 1.42, P, 16)) + `<path class="u-num" d="${J.k ? num(t[0] + 14, t[1] + 1, 1.44) : ""}"/>`));
  return o.join("");
}
const num = (x, y, z) => top([[x - 1.6, y + 2], [x + 1, y], [x + 1, y + 8]], z) + top([[x - 1.8, y + 8], [x + 3.6, y + 8]], z);

// ---------- behind: the three descriptors, one cell per byte ----------
const PL = [[-92, 9, 18], [-52, 9, 42], [-12, 11, 121]]; // x, cells per row, bytes
function descriptors() {
  const o = [], c = 2.7, y = -58;
  for (const [x, n, bytes] of PL) {
    const rows = Math.ceil(bytes / n), w = n * c + 4, h = 11 * c + 5;
    o.push(halo(x - 2, y - 5, w + 4, 12), m("dark", slab(x - 2, y - 4, w + 4, 9, 0, 2.6, "hi", { r: 1, steps: 3 })), m("light", slab(x, y - 1, w, 2, 2.6, h, "hi", { r: 0.3 })));
    const cell = (i) => { const r = Math.floor(i / n), q = i % n; return onY(y + 1.05, x + 2.3 + q * c, 2.6 + h - 2.5 - (r + 1) * c + 0.4, x + 2.3 + (q + 1) * c - 0.5, 2.6 + h - 2.5 - r * c); };
    o.push(fill("cell", range(bytes, cell).join("")));
  }
  return card("descriptors", o.join(""));
}

// ---------- in front: what remains of the speed, and the eject key ----------
const SP = [10, 9.7, 9.36, 8.4], RX = -92, RY0 = 64, UL = 9.4; // Gb/s; 8.4 Gb/s = 1.05 GB/s
function rods() {
  const o = [halo(RX - 7, RY0 - 7, 10 * UL + 14, 40), m('chip', slab(RX - 6, RY0 - 6, 10 * UL + 12, 38, -2.4, 2.4, 'hi', { r: 1.6, steps: 4 }))];
  o.push(m("dark", slab(RX - 6, RY0 - 6, 6, 38, 0, 9, "hi", { r: 0.8 })));
  o.push(L(range(11, (i) => top([[RX + i * UL, RY0 - 5], [RX + i * UL, RY0 + 31]], 0.02)).join(""), { tone: "lo" }));
  SP.forEach((v, i) => o.push(m(i === 3 ? "gold" : "metal", prism("x", circle(RY0 + i * 8.6, 4.2, 3.2, 24), RX, RX + v * UL, { crease: "none" }))));
  return card("real-throughput", o.join(""));
}
function key() {
  const x = 26, y = 66, w = 32, o = [halo(x, y, w, w, 0, 8)];
  o.push(m("dark", slab(x, y, w, w, 0, 3, "hi", { r: 3.4, steps: 5 })), m("light", slab(x + 2, y + 2, w - 4, w - 4, 3, 7, "hi", { r: 3.4, steps: 5, bevel: 0.9 })));
  const Z = 10.05, c = x + w / 2;
  o.push(fill("deep", top([[c, y + 8.6], [c + 7.4, y + 17.4], [c - 7.4, y + 17.4]], Z, true) + onZ(Z, c - 7.4, y + 19.6, c + 7.4, y + 22.6)));
  return card("safe-removal", o.join(""));
}

const BODY = [descriptors(), laptop(), drive(), cable(), packets(), rods(), key()];
const HC = [SOC.x + 30, SOC.y + 25, 6], sl = (i) => { const t = ((i + 0.5) / SLOTS) * 2 * Math.PI; return [RC[0] + 17 * Math.cos(t), RC[1] + 17 * Math.sin(t), FULL.includes(i) ? 9.8 : 7.2]; };
const line = [[PORT[1], PY, 13], [32, PY, 11], [DX, PY, 13], [DX + 20, PY - 1, 7]], NAND = [DR.x + 63, PY - 9, 9.6];
write({
  file: "host", fig: "Fig 5", title: "La copie commence",
  label: "À gauche, la carte du portable : un processeur dont une petite zone dorée est le contrôleur USB, une puce de mémoire surmontée d'un anneau de cases dont cinq sont remplies, un module marqué d'un engrenage et le port. Un câble la relie au disque ouvert, à droite, avec son pont et son SSD ; une étiquette numérotée y est attachée. Quatre paquets passent au-dessus du câble. Derrière, trois panneaux de cases : 18, 42 et 121. Devant, quatre tiges de longueurs voisines et une touche d'éjection.",
  caption: "Derrière, les trois réponses du disque, une case par octet. Sur la puce de mémoire, l'anneau des demandes ; les cases dorées attendent. Devant, quatre tiges à l'échelle, du débit annoncé à celui des fichiers : 10, 9,7, environ 9,4 et environ 8,4 Gb/s.",
  body: BODY,
  paths: {
    u21: [HC, line[0], line[2], line[3], [line[3][0], line[3][1], 7, "hide"], [-78, -57, 30, "hide"], [-78, -57, 30], [-38, -57, 30], [4, -57, 30]],
    u22: [[4, -57, 24], [-44, -20, 6], [-43.5, 23.5, 5.4]],
    u23: [[-43.5, 23.5, 5.4], sl(7), sl(5), sl(3), HC, line[0], line[2], line[3]],
    u24: [NAND, line[3], line[2], ...[3, 2, 1, 0].map((i) => [PKX(i) + 5, PY, PKZ + 6]), line[0]],
    u25: [line[0], HC, [RC[0] + 7, RC[1], 11.8], [RC[0] + 7, RC[1], 11.8, "hide"], [RX, RY0 + 25.8, 7.4, "hide"], [RX, RY0 + 25.8, 7.4], [RX + 8.4 * UL, RY0 + 25.8, 7.4], [42, 82, 10]],
  },
  readouts: { u21: "18 + 42 + 121 octets", u22: "classe 8, protocole 98", u23: "1 commande de 32 octets", u24: "4 × 1 024 octets, ≈ 3,5 µs", u25: "≈ 1 Go/s" },
  holds: { u21: 1.4, u23: 1.4, u24: 1.3, u25: 1.4 },
  anchors: {
    "host-controller": HC, enumeration: [DR.x + 37, DR.y + DR.d + 18, 1.6], descriptors: [4, -57, 34], "class-driver": [-43.5, 23.5, 5.4], uasp: [RC[0], RC[1], 11.8], "transfer-ring": sl(9), "bridge-chip": [DR.x + 21, DR.y + 25, 6.6], "usb-packet": [PKX(1) + 5, PY, PKZ + 6], "nvme-ssd": NAND, "real-throughput": [RX + 40, RY0 + 25.8, 7.4], "safe-removal": [42, 82, 10],
  },
  extraLive: "",
  extraCss: `<style>${CSS}
.u-over .iso-top{fill:color-mix(in srgb,var(--anatomy-top) 82%,var(--anatomy-lo))}
.u-over .iso-shade[data-shade]{fill:var(--anatomy-top)}
.u-over .iso-shade[data-shade="1"]{fill:var(--anatomy-shade-3)}
.u-pcb2 .iso-top{fill:color-mix(in srgb,var(--anatomy-top) 72%,#3f6f62)}
.u-die .iso-top{fill:color-mix(in srgb,var(--anatomy-top) 60%,#6c7fae)}
.u-blk{fill:color-mix(in srgb,var(--anatomy-top) 45%,#8493bd)}
.u-cell{fill:var(--anatomy-top)}
.hwf-card[data-on] .u-cell{fill:var(--anatomy-lit-shade)}
.u-num{fill:none;stroke:var(--anatomy-shade-0);stroke-width:2.2px;stroke-linecap:round;stroke-linejoin:round}
.u-wallx{fill:color-mix(in srgb,var(--anatomy-shade-3) 80%,var(--anatomy-mid))}.u-wally{fill:color-mix(in srgb,var(--anatomy-shade-3) 68%,var(--anatomy-mid))}
</style>`,
  en: {
    title: "The copy starts",
    label: "On the left, the laptop's board: a processor with a small gold area, the USB controller; a memory chip topped by a ring of slots, five of them filled; a module marked with a gear; and the port. A cable joins it to the open drive, on the right, with its bridge and its SSD; a numbered tag is tied to it. Four packets pass above the cable. Behind, three panels of cells: 18, 42 and 121. In front, four rods of similar lengths and an eject key.",
    caption: "Behind, the drive's three answers, one cell per byte. On the memory chip, the ring of requests; the gold slots are waiting. In front, four rods to scale, from the advertised speed to that of the files: 10, 9.7, about 9.4 and about 8.4 Gb/s.",
    readouts: { u21: "18 + 42 + 121 bytes", u22: "class 8, protocol 98", u23: "1 command of 32 bytes", u24: "4 × 1,024 bytes, ≈ 3.5 µs", u25: "≈ 1 GB/s" },
  },
});
