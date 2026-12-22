// Phase « L'anneau en mémoire » (n15–n18) of the NIC page journey, framed by ../journey.mjs.
// Three boards in a row, the way the data crosses them:
//  · the card (left): the Ethernet controller, opened, with the machines of its host side: a DMA
//    engine (carriage on rails, lead screw), a press that stamps the result of the checks, the
//    timer that holds interrupts back, the MSI-X table and the tail register (10 levers, 10 bits);
//  · the PCIe link: 8 lanes through the slot, a packet cut into 6 pieces riding on them;
//  · the motherboard with the processor (8 cores, L3, one core with a bell on it);
//  · the RAM module lying in its socket: the ring of 32 descriptors (out of 1,024) with a flag on
//    each and two hands, the card's and the kernel's, and the rack of 32 buffers, one per descriptor.
import { journey } from "../journey.mjs";

const TAU = Math.PI * 2;
// ---------- world ----------
const PB = 3; // top of the card and of the motherboard
const CARD = { x: -186, y: -84, w: 114, d: 156, r: 5 };
const CHIP = { x: -179, y: -77, w: 84, d: 142, r: 2.5 };
const CZ = PB + 3; // top of the controller's floor
const HOST = { x: -62, y: -78, w: 100, d: 150, r: 4 };
const ZL = 9; // the deck of the link
const LINK = { x: -98, y: -19, w: 62, d: 38 };
const SLOT = { x: -74, w: 12, y0: -58, y1: 48, h: 12 };
const CPU = { x: -40, y: -46, w: 54, d: 88, r: 2 };
const CPU_T = PB + 3;
const DIE_T = CPU_T + 1.6;
const RAM = { x: 28, y: -106, w: 132, d: 212, r: 4 };
const RB = 5, RT = 8; // underside and top of the module
const RC = [97, 43]; // centre of the ring
const R0 = 61;
const TRAY_Z = RT + 9, TRAY_H = 2.6, TT = TRAY_Z + TRAY_H;
const RACK = { x: 38, y: -101, w: 116, d: 24 };
const RACK_F = RACK.y + RACK.d;
const RACK_H = 64;
const N = 32;
const K0 = 1, H = 5, BATCH = 6; // kernel's place, card's place, packets announced at once (n18)

const J = await journey({
  page: "nic",
  phase: "ring",
  fit: [
    [CARD.x, CARD.y, 0], [CARD.x, CARD.y + CARD.d, 0], [CARD.x + CARD.w, CARD.y + CARD.d, 0], [RAM.x, RAM.y + RAM.d, RB],
    [RAM.x + RAM.w, RAM.y + RAM.d, RB], [RAM.x + RAM.w, RAM.y, RT], [RACK.x + RACK.w, RACK.y, RT + RACK_H], [RACK.x, RACK.y, RT + RACK_H],
    [-156, -48, 58], // room for the name of the press above it
  ],
  azimuth: 45,
  elevation: 36,
  width: 760,
  height: 516,
  pad: 16,
});
const { k, P, at, S, L, D, poly, card } = J;
const slab = (p, z, h, tone = "mid", steps = 2, bevel = 0.4, crease = "faint", more = {}) => S(k.slabOf({ r: 0.4, ...p }, z, h, P, steps, bevel), { tone, crease, ...more });
const cyl = (x, y, r, z, h, tone = "mid", n = 28, bevel = 0, crease = "faint") => S(k.cylinder(x, y, r, z, h, P, n, bevel), { tone, crease });
const line = (pts, z) => poly(pts.map(([x, y]) => [x, y, z]));
const shade = (pts, s) => `<path class="iso-shade" data-shade="${s}" d="${poly(pts, true)}"/>`;
const topOf = (pts) => `<path class="iso-top" d="${poly(pts, true)}"/>`;
const part = (name, inner, extra = "") => `<g data-part="${name}"${extra}>${inner}</g>`;
function hull(points) {
  const s = [...points].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const c = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const half = (list) => { const out = []; for (const p of list) { while (out.length > 1 && c(out[out.length - 2], out[out.length - 1], p) <= 0) out.pop(); out.push(p); } return out.slice(0, -1); };
  return [...half(s), ...half(s.reverse())];
}
// a disc whose axis is y (its face looks at +y)
const circY = (cx, y, cz, r, n = 40) => Array.from({ length: n }, (_, i) => [cx + r * Math.cos((i / n) * TAU), y, cz + r * Math.sin((i / n) * TAU)]);
function discY(cx, y0, y1, cz, r, tone = "mid") {
  const f = circY(cx, y1, cz, r), b = circY(cx, y0, cz, r);
  const h = k.pathOf(hull([...f, ...b].map(at)), true);
  return `<g class="iso-solid"><path class="iso-fill" d="${h}"/><path class="iso-shade" data-shade="1" d="${h}"/>${topOf(f)}<path class="iso-line iso-crease" data-tone="lo" d="${poly(f, true)}"/><path class="iso-line iso-edge" data-tone="${tone}" d="${h}"/></g>`;
}
// a disc whose axis is x (its face looks at +x)
function discX(x0, x1, cy, cz, r, tone = "mid") {
  const c = (x) => Array.from({ length: 28 }, (_, i) => [x, cy + r * Math.cos((i / 28) * TAU), cz + r * Math.sin((i / 28) * TAU)]);
  const f = c(x1), h = k.pathOf(hull([...f, ...c(x0)].map(at)), true);
  return `<g class="iso-solid"><path class="iso-fill" d="${h}"/><path class="iso-shade" data-shade="3" d="${h}"/><path class="iso-shade" data-shade="1" d="${poly(f, true)}"/><path class="iso-line iso-crease" data-tone="lo" d="${poly(f, true)}"/><path class="iso-line iso-edge" data-tone="${tone}" d="${h}"/></g>`;
}
const screw = (x, y, z, r = 1.7) => cyl(x, y, r, z, 0.8, "lo", 16) + L(k.lineOnTop([x - r * 0.6, y + r * 0.6], [x + r * 0.6, y - r * 0.6], z + 0.8, P), { tone: "lo" });
const mlcc = (x, y, z, along = "x") => slab(along === "x" ? { x: x - 1.8, y: y - 1, w: 3.6, d: 2 } : { x: x - 1, y: y - 1.8, w: 2, d: 3.6 }, z, 1.6, "mid", 1, 0, "none");

// ---------- the three boards ----------
function boards() {
  const out = [];
  for (const [p, z, h] of [[CARD, 0, PB], [HOST, 0, PB], [RAM, RB, RT - RB]]) out.push(`<path class="iso-halo" d="${k.haloOf(p, z - 2, h, P)}"/>`);
  out.push(slab(CARD, 0, PB, "mid", 5, 0.5, "faint", { className: "nr-board" }), L(k.sideSeam(CARD, 1.1, P, 5) + k.sideSeam(CARD, 2, P, 5), { tone: "faint" }));
  // the card's gold tongue, going into the slot
  const tongue = { x: CARD.x + CARD.w - 0.5, y: SLOT.y0 + 6, w: 4, d: SLOT.y1 - SLOT.y0 - 12 };
  out.push(slab(tongue, 0.8, 1.6, "mid", 1, 0));
  out.push(slab(HOST, 0, PB, "mid", 5, 0.5, "faint", { className: "nr-board" }), L(k.sideSeam(HOST, 1.1, P, 5) + k.sideSeam(HOST, 2, P, 5), { tone: "faint" }));
  // copper on the card, around the controller; on the motherboard, from the processor to the memory
  const tr = [];
  for (let i = 0; i < 9; i++) tr.push(line([[CPU.x + CPU.w, CPU.y + 6 + i * 9], [20, CPU.y + 6 + i * 9], [23, CPU.y + 2 + i * 10]], PB), line([[CPU.x + CPU.w, CPU.y + 8.4 + i * 9], [19, CPU.y + 8.4 + i * 9], [23, CPU.y + 6 + i * 10]], PB));
  out.push(L(tr.join(""), { tone: "lo" }));
  out.push([[-181.5, -79.5], [-181.5, 67.5], [-77, -79.5], [-77, 67.5]].map(([x, y]) => screw(x, y, PB)).join(""));
  out.push([[-86, -66], [-86, -58], [-86, -50], [-86, 34], [-86, 42], [-86, 50], [-86, 58]].map(([x, y]) => mlcc(x, y, PB)).join(""));
  return out.join("");
}

// ---------- the controller, opened ----------
function chipFloor() {
  const out = [slab(CHIP, PB, CZ - PB, "hi", 3, 0.5)];
  const inn = k.insetPlan(CHIP, 2.6);
  out.push(L(k.planOutline(inn, CZ, P, 2), { tone: "lo" }));
  // the bus that joins the blocks, and the floor's grid of vias
  out.push(L([-26, -24.4, 26, 27.6].map((y) => line([[inn.x, y], [inn.x + inn.w, y]], CZ)).join(""), { tone: "lo" }));
  out.push(D([...k.dotGrid(-172, -72.5, 26, 2, 2.9, CZ, P), ...k.dotGrid(-172, 60, 26, 1, 2.9, CZ, P)], { size: 0.45, tone: "mid" }));
  return out.join("");
}
// the press that stamps the verdict of the checks on the report
const PR = [-156, -48];
function press() {
  const [x, y] = PR, out = [];
  out.push(slab({ x: x - 16, y: y - 13, w: 32, d: 26, r: 1.5 }, CZ, 4, "mid", 2, 0.6));
  out.push(D(k.corners({ x: x - 16, y: y - 13, w: 32, d: 26 }, 2.2).map(([a, b]) => at([a, b, CZ + 4])), { size: 0.6, tone: "hi" }));
  const z = CZ + 4;
  out.push(slab({ x: x - 7, y: y - 8, w: 14, d: 16, r: 0.6 }, z, 1.4, "hi", 1, 0.3), L([-4, -1, 2, 5].map((d) => line([[x - 5, y + d], [x + 5, y + d]], z + 1.4)).join(""), { tone: "lo" }));
  out.push(cyl(x - 12, y, 2, z, 16, "mid", 20));
  out.push(part("stamp", slab({ x: x - 6, y: y - 6, w: 12, d: 12, r: 0.8 }, z + 7, 3, "hi", 2, 0.4) + cyl(x, y, 2.4, z + 10, 6, "mid", 20)));
  out.push(cyl(x + 12, y, 2, z, 16, "mid", 20));
  const head = { x: x - 16, y: y - 6, w: 32, d: 12, r: 1.2 };
  out.push(slab(head, z + 16, 8, "hi", 2, 0.5), cyl(x, y, 3.6, z + 24, 2.4, "mid", 22), D([at([x - 12, y, z + 24]), at([x + 12, y, z + 24])], { size: 0.8, tone: "hi" }));
  // a tick mark on the head: this block checks
  out.push(`<path class="iso-line nr-bold" data-tone="hi" d="${poly([[x - 3.6, y + 6, z + 20], [x - 1.2, y + 6, z + 17.4], [x + 3.4, y + 6, z + 23]])}"/>`);
  return card("checksum-offload", out.join(""));
}
// the timer that holds interrupts back
const TM = [-116, -50, CZ + 19.5];
const TM_R = 13.5;
const needle = (a) => poly([[TM[0] - Math.sin(a) * 3, TM[1] + 5, TM[2] - Math.cos(a) * 3], [TM[0] + Math.sin(a) * 9.4, TM[1] + 5, TM[2] + Math.cos(a) * 9.4]]);
function timer() {
  const [x, y, z] = TM, out = [];
  out.push(slab({ x: x - 13, y: y - 9, w: 28, d: 18, r: 1.5 }, CZ, 3, "mid", 2, 0.5));
  out.push(slab({ x: x - 5, y: y - 4, w: 10, d: 7, r: 0.6 }, CZ + 3, 5, "mid", 1, 0.2));
  out.push(cyl(x, y + 0.5, 2, z + TM_R - 1, 4, "mid", 18), cyl(x, y + 0.5, 3.2, z + TM_R + 3, 2.4, "hi", 20));
  out.push(discY(x, y - 4, y + 5, z, TM_R, "hi"));
  const f = y + 5;
  out.push(L(poly(circY(x, f, z, TM_R - 1.8), true), { tone: "lo" }));
  const tick = (a, r0, r1) => poly([[x + Math.sin(a) * r0, f, z + Math.cos(a) * r0], [x + Math.sin(a) * r1, f, z + Math.cos(a) * r1]]);
  out.push(L(Array.from({ length: 30 }, (_, i) => tick((i / 30) * TAU, i % 5 ? 10.6 : 9.2, TM_R - 1.8)).join(""), { tone: "mid" }));
  out.push(`<path class="iso-line nr-bold" data-tone="hi" data-part="needle" d="${needle(0.9)}"/>`, D([at([x, f, z])], { size: 1.3, tone: "hi" }));
  return card("interrupt-moderation", out.join(""));
}
// the DMA engine: motor, lead screw, rails and the carriage that pushes the packet out
const BED = { x: -175, y: -20, w: 77, d: 40, r: 1 };
const CAR_X = -146;
function dma() {
  const out = [slab(BED, CZ, ZL - CZ, "mid", 2, 0.4)];
  out.push(D(k.corners(BED, 2).map(([a, b]) => at([a, b, ZL])), { size: 0.6, tone: "hi" }));
  for (const y of [-16, 13]) out.push(slab({ x: -158, y, w: 60, d: 3, r: 0.4 }, ZL, 2, "mid", 1, 0.2));
  // motor
  out.push(slab({ x: -174, y: -9, w: 5, d: 18, r: 1 }, ZL, 15, "mid", 2, 0.4), discX(-169, -158, 0, ZL + 7.5, 7, "hi"));
  // lead screw
  out.push(discX(-158, -110, 0, ZL + 3.5, 1.7, "mid"), L(Array.from({ length: 20 }, (_, i) => poly([[-157 + i * 2.2, 1.5, ZL + 2.4], [-156 + i * 2.2, -0.6, ZL + 5]])).join(""), { tone: "lo" }));
  const c = [];
  c.push(slab({ x: CAR_X, y: -18, w: 15, d: 36, r: 1 }, ZL + 2, 5, "hi", 2, 0.4));
  c.push(slab({ x: CAR_X + 1, y: -7, w: 11, d: 14, r: 0.8 }, ZL + 7, 5, "hi", 2, 0.4), cyl(CAR_X + 6.5, 0, 3, ZL + 12, 1.4, "mid", 20));
  c.push(slab({ x: CAR_X + 14, y: -17, w: 3, d: 34, r: 0.4 }, ZL + 0.6, 9.4, "hi", 1, 0.2));
  c.push([[-14], [14]].map(([y]) => screw(CAR_X + 4, y, ZL + 7, 1.4) + screw(CAR_X + 10, y, ZL + 7, 1.4)).join(""));
  out.push(part("carriage", c.join("")));
  return card("dma-engine", out.join(""));
}
// the MSI-X table (one line per queue) and the tail register: 10 levers for 10 bits
const DB = { x: -172, y: 44, w: 70, d: 14, r: 1.2 };
const BITS = [1, 1, 1, 1, 1, 1, 0, 1, 1, 0];
function lever(i, up) {
  const x = DB.x + 5 + i * 6.65, y = DB.y + 7, z = CZ + 5;
  const y1 = up ? y - 4 : y + 4;
  return L(poly([[x, y, z + 0.4], [x, y1, z + 6]]), { tone: "hi", className: "nr-stick" }) + D([at([x, y1, z + 6])], { size: 1.7, tone: "hi" });
}
function registers() {
  const out = [];
  const T = { x: -172, y: 30, w: 70, d: 10, r: 0.8 };
  const t = [slab(T, CZ, 2, "mid", 1, 0.3)];
  for (let i = 0; i < 8; i++) t.push(slab({ x: T.x + 2.4 + i * 8.3, y: T.y + 2, w: 6.6, d: 6, r: 0.4 }, CZ + 2, 1.2, i === 2 ? "hi" : "mid", 1, 0.2, "none"));
  t.push(D(Array.from({ length: 8 }, (_, i) => at([T.x + 5.7 + i * 8.3, T.y + 5, CZ + 3.2])), { size: 0.7, tone: "hi" }));
  out.push(card("msi-x", t.join("")));
  const d = [slab(DB, CZ, 5, "hi", 2, 0.5)];
  for (let i = 0; i < 10; i++) {
    const x = DB.x + 5 + i * 6.65;
    const s = { x: x - 1.5, y: DB.y + 2.4, w: 3, d: 9.2, r: 1.4 };
    d.push(`<path class="iso-shade" data-shade="0" d="${k.planOutline(s, CZ + 5, P, 4)}"/>`, L(k.planOutline(s, CZ + 5, P, 4), { tone: "mid" }));
    d.push(part(`bit${i}a`, lever(i, !BITS[i]), ' style="display:none"'), part(`bit${i}b`, lever(i, !!BITS[i])));
  }
  out.push(card("doorbell", d.join("")));
  return out.join("");
}

// ---------- the PCIe link ----------
const CHUNK_N = 6, CHUNK_X = -126.5, PITCH = 14.6;
function link() {
  const out = [];
  const sl = (y0, y1, h) => slab({ x: SLOT.x, y: y0, w: SLOT.w, d: y1 - y0, r: 0.8 }, PB - 0.5, h, "mid", 2, 0.4);
  // slot: back end block, low middle, then the lanes, then the front end block
  const y0 = LINK.y - 1, y1 = LINK.y + LINK.d + 1;
  out.push(sl(SLOT.y0, y0, SLOT.h));
  const groove = (a, b) => `<path class="iso-shade" data-shade="0" d="${line([[SLOT.x + 4.4, a], [SLOT.x + 7.6, a], [SLOT.x + 7.6, b], [SLOT.x + 4.4, b]], PB - 0.5 + SLOT.h)}Z"/>` + D(Array.from({ length: Math.floor((b - a) / 2.4) }, (_, i) => at([SLOT.x + 6, a + 1.4 + i * 2.4, PB - 0.5 + SLOT.h])), { size: 0.7, tone: "hi" });
  out.push(groove(SLOT.y0 + 4, y0 - 3));
  out.push(sl(y0, y1, 3));
  const deck = [slab({ ...LINK, r: 0.3 }, ZL - 3, 3, "mid", 1, 0)];
  // 8 lanes, each a pair of conductors
  const w = 34 / 8;
  deck.push(L(Array.from({ length: 8 }, (_, i) => [1.1, 2.7].map((o) => line([[LINK.x, -17 + i * w + o], [LINK.x + LINK.w, -17 + i * w + o]], ZL)).join("")).join(""), { tone: "hi" }));
  deck.push(slab({ x: LINK.x, y: LINK.y, w: LINK.w, d: 1.6, r: 0 }, ZL, 2, "mid", 1, 0));
  out.push(deck.join(""));
  // the packet, cut into 6 pieces (256 bytes each, the last one a little shorter)
  const ch = [];
  for (let i = 0; i < CHUNK_N; i++) {
    const p = { x: CHUNK_X + i * PITCH, y: -13, w: 10.4, d: 26, r: 0.8 };
    ch.push(part("chunk", slab(p, ZL + 0.2, 4.6, "hi", 2, 0.4) + L(line([[p.x + 2.6, p.y], [p.x + 2.6, p.y + p.d]], ZL + 4.8) + poly([[p.x + 2.6, p.y + p.d, ZL + 4.8], [p.x + 2.6, p.y + p.d, ZL + 0.2]]), { tone: "lo" })));
  }
  out.push(ch.reverse().reverse().join(""));
  out.push(slab({ x: LINK.x, y: LINK.y + LINK.d - 1.6, w: LINK.w, d: 1.6, r: 0 }, ZL, 2, "mid", 1, 0));
  out.push(sl(y1, SLOT.y1, SLOT.h), groove(y1 + 3, SLOT.y1 - 4));
  return card("pcie-link", out.join(""));
}

// ---------- the processor ----------
const CORES = Array.from({ length: 8 }, (_, i) => ({ x: i % 2 ? -1.6 : -25, y: -39 + Math.floor(i / 2) * 19.4, w: 11.4, d: 17.4, r: 0.6 }));
const BELL_CORE = 7;
const BELL = [CORES[BELL_CORE].x + 5.7, CORES[BELL_CORE].y + 8.7];
function cpu() {
  const out = [slab(CPU, PB, CPU_T - PB, "mid", 3, 0.5)];
  out.push(D(k.corners(CPU, 2.2).map(([x, y]) => at([x, y, CPU_T])), { size: 0.6, tone: "mid" }));
  const die = { x: -36, y: -42, w: 48, d: 80, r: 0.6 };
  out.push(slab(die, CPU_T, 1.6, "hi", 1, 0.3));
  CORES.forEach((c, i) => {
    const s = slab(c, DIE_T, 1.2, "mid", 1, 0.2) + L([4, 7.6, 11.2].map((y) => line([[c.x, c.y + y], [c.x + c.w, c.y + y]], DIE_T + 1.2)).join("") + line([[c.x + 6, c.y], [c.x + 6, c.y + 4]], DIE_T + 1.2), { tone: "faint" });
    if (i !== BELL_CORE) out.push(s);
  });
  // the shared L3 cache between the two columns of cores
  const l3 = { x: -11.8, y: -39, w: 8.4, d: 75.6, r: 0.4 };
  out.push(slab(l3, DIE_T, 1.2, "mid", 1, 0.2) + L(Array.from({ length: 24 }, (_, i) => line([[l3.x, l3.y + 3 + i * 3], [l3.x + l3.w, l3.y + 3 + i * 3]], DIE_T + 1.2)).join(""), { tone: "lo" }));
  const c = CORES[BELL_CORE];
  out.push(card("msi-x", slab(c, DIE_T, 1.2, "hi", 1, 0.2) + bell()));
  return out.join("");
}
// the port where the lanes enter the processor: it covers the end of the deck
const rootPort = () => card("pcie-link", slab({ x: -38, y: -21, w: 9.6, d: 42, r: 1 }, DIE_T, 9, "hi", 2, 0.5) + L([-12, -4, 4, 12].map((y) => line([[-38, y], [-28.4, y]], DIE_T + 9)).join(""), { tone: "lo" }));
function bell() {
  const [x, y] = BELL, z = DIE_T + 1.2, out = [];
  out.push(cyl(x, y, 8.4, z, 1.6, "mid", 32, 0.3));
  const R = 7.4, zb = z + 2.2;
  const lat = (t) => k.circleRing(x, y, R * Math.cos(t), 36).map(([a, b]) => [a, b, zb + R * 0.92 * Math.sin(t)]);
  const all = Array.from({ length: 12 }, (_, i) => lat((i / 12) * (Math.PI / 2))).flat();
  const h = k.pathOf(hull(all.map(at)), true);
  const shine = lat(0.62).map(([a, b, c]) => [a * 0.86 + (x - 0.8) * 0.14, b * 0.86 + (y + 1) * 0.14, c + 0.4]);
  out.push(part("bell", `<g class="iso-solid"><path class="iso-fill" d="${h}"/><path class="iso-shade" data-shade="3" d="${h}"/>${topOf(shine)}<path class="iso-line iso-edge" data-tone="hi" d="${h}"/></g>` + L(k.sideArc(x, y, R * Math.cos(0.2), zb + R * 0.92 * Math.sin(0.2), P), { tone: "mid" }) + cyl(x, y, 1.5, zb + R * 0.9, 2.6, "hi", 16)));
  return out.join("");
}
function hostParts() {
  const out = [];
  // coils and capacitors of the processor's supply, behind it
  for (let i = 0; i < 5; i++) {
    const x = -50 + i * 16;
    out.push(slab({ x: x - 6, y: -74, w: 12, d: 11, r: 1.4 }, PB, 7, "mid", 3, 0.6) + L(k.planOutline({ x: x - 3.6, y: -71.6, w: 7.2, d: 6.2, r: 1 }, PB + 7, P, 2), { tone: "lo" }));
    out.push(cyl(x, -55.6, 3.6, PB, 6, "mid", 24, 0.4) + L(k.lineOnTop([x - 2.4, -58], [x + 2.4, -53.2], PB + 6, P), { tone: "lo" }));
  }
  return out.join("");
}
function hostFront() {
  const out = [];
  for (let i = 0; i < 4; i++) out.push(cyl(-50 + i * 14, 52, 4, PB, 8, "mid", 26, 0.5) + L(k.lineOnTop([-52.6 + i * 14, 49.4], [-47.4 + i * 14, 54.6], PB + 8, P), { tone: "lo" }));
  for (let i = 0; i < 7; i++) out.push(mlcc(-52 + i * 8, 62, PB));
  out.push(screw(-57, 67, PB, 2), screw(16, 66, PB, 2));
  return out.join("");
}

// ---------- the memory module in its socket ----------
function ramBoard() {
  const out = [];
  out.push(slab({ x: 21, y: -108, w: 12, d: 216, r: 1 }, PB, 3.2, "mid", 2, 0.4));
  out.push(slab(RAM, RB, RT - RB, "hi", 5, 0.5, "faint", { className: "nr-board" }), L(k.sideSeam(RAM, RB + 1, P, 5) + k.sideSeam(RAM, RB + 2, P, 5), { tone: "faint" }));
  // gold fingers, with the key notch, then the upper jaw of the socket
  const f = [];
  for (let i = 0; i < 82; i++) if (i !== 50 && i !== 51) { const y = RAM.y + 6 + i * 2.45; f.push(line([[33, y], [37, y]], RT)); }
  out.push(L(f.join(""), { tone: "hi", className: "nr-gold" }));
  out.push(slab({ x: 23, y: -104, w: 9, d: 208, r: 1 }, RT, 3.4, "mid", 2, 0.4));
  for (const y of [-109, 105]) out.push(slab({ x: 21, y, w: 26, d: 4, r: 1 }, PB, 8, "mid", 2, 0.3));
  // traces that go from the ring to the rack: every descriptor holds the address of one buffer
  out.push(L(Array.from({ length: 28 }, (_, i) => line([[44 + i * 3.9, RACK_F], [44 + i * 3.9, RC[1] - Math.sqrt(R0 * R0 - (44 + i * 3.9 - RC[0]) ** 2)]], RT)).join(""), { tone: "faint" }));
  // DRAM chips
  for (let i = 0; i < 4; i++) {
    const c = { x: 43 + i * 28, y: -65, w: 23, d: 30, r: 0.8 };
    out.push(slab(c, RT, 3.4, "hi", 2, 0.5) + L([6, 9.4, 12.8].map((y, j) => line([[c.x + 5, c.y + y], [c.x + [18, 15, 12][j], c.y + y]], RT + 3.4)).join(""), { tone: "mid" }) + D([at([c.x + 2.6, c.y + c.d - 2.8, RT + 3.4])], { size: 0.9, tone: "hi" }));
  }
  out.push(slab({ x: 41, y: 92, w: 9, d: 7, r: 0.4 }, RT, 2, "mid", 1, 0.2), [[42, 86], [54, 100], [147, 97], [153, 90]].map(([x, y]) => mlcc(x, y, RT)).join(""));
  return out.join("");
}

// ---------- the rack of buffers ----------
const COLS = 8, ROWS = 4;
const HW = (RACK.w - 4) / COLS, HH = (RACK_H - 6) / ROWS;
const holeOf = (i) => ({ x0: RACK.x + 2 + (i % COLS) * HW + 0.8, x1: RACK.x + 2 + ((i % COLS) + 1) * HW - 0.8, z0: RT + 3 + (ROWS - 1 - Math.floor(i / COLS)) * HH + 0.8, z1: RT + 3 + (ROWS - Math.floor(i / COLS)) * HH - 0.8 });
// what is d behind the front of the rack shows, in the plane of the front, shifted right and up
const RISE = Math.tan((36 * Math.PI) / 180) / Math.SQRT1_2;
const seen = (x, d, z) => [x + d, z + d * RISE];
function clip(pts, { x0, x1, z0, z1 }) {
  const cut = (list, inside, cross) => list.flatMap((p, i) => { const q = list[(i + 1) % list.length]; const a = inside(p), b = inside(q); return a && b ? [q] : a ? [cross(p, q)] : b ? [cross(p, q), q] : []; });
  const mix = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
  let out = pts;
  for (const [ax, v, s] of [[0, x0, 1], [0, x1, -1], [1, z0, 1], [1, z1, -1]]) out = cut(out, (p) => (p[ax] - v) * s >= 0, (p, q) => mix(p, q, (v - p[ax]) / (q[ax] - p[ax])));
  return out;
}
const onFront = (pts) => pts.map(([x, z]) => [x, RACK_F, z]);
function packetIn(h) {
  // the packet lying in its buffer: 6 pieces side by side, seen through the opening
  const a = h.x0 + 1, b = h.x1 - 1.4, zt = h.z0 + 7.6, d = 16;
  const top = clip([seen(a, 0, zt), seen(b, 0, zt), seen(b, d, zt), seen(a, d, zt)], h);
  const front = onFront([[a, h.z0], [b, h.z0], [b, zt], [a, zt]]);
  const cuts = Array.from({ length: 5 }, (_, i) => a + ((i + 1) / 6) * (b - a));
  return topOf(onFront(top)) + shade(front, 3) + L(cuts.map((x) => poly(onFront([[x, h.z0], [x, zt]]))).join(""), { tone: "mid" }) + `<path class="iso-line iso-edge" data-tone="hi" d="${poly(onFront(top), true)}${poly(front, true)}"/>`;
}
function rack() {
  const out = [];
  out.push(`<path class="iso-halo" d="${k.haloOf({ ...RACK, r: 1 }, RT, 2, P)}"/>`);
  out.push(slab({ ...RACK, r: 0.6 }, RT, RACK_H, "hi", 1, 0.5));
  for (let i = 0; i < COLS * ROWS; i++) {
    const h = holeOf(i), w = h.x1 - h.x0, g = [];
    const box = [[h.x0, h.z0], [h.x1, h.z0], [h.x1, h.z1], [h.x0, h.z1]];
    g.push(shade(onFront(box), 0));
    // floor and left wall of the hole, 9 deep
    const floor = clip([seen(h.x0, 0, h.z0), seen(h.x1, 0, h.z0), seen(h.x1, 9, h.z0), seen(h.x0, 9, h.z0)], h);
    const wall = clip([seen(h.x0, 0, h.z0), seen(h.x0, 9, h.z0), seen(h.x0, 9, h.z1), seen(h.x0, 0, h.z1)], h);
    g.push(topOf(onFront(floor)), shade(onFront(wall), 1), L(poly(onFront(floor), true), { tone: "faint" }));
    const full = i >= K0 && i < H, live = i >= H && i < H + BATCH;
    if (full) g.push(packetIn(h));
    if (live) g.push(part(`buf${i - H}`, packetIn(h), ' style="opacity:0"'));
    g.push(L(poly(onFront(box), true), { tone: "mid" }));
    // the lip that closes the bottom of the bin
    g.push(slab({ x: h.x0, y: RACK_F, w, d: 1.4, r: 0 }, h.z0 - 0.4, 2.6, "mid", 1, 0, "none"));
    out.push(card("packet-buffers", g.join("")));
  }
  // top plate: screws and a rib
  const zt = RT + RACK_H;
  out.push(L(k.planOutline(k.insetPlan({ ...RACK, r: 1 }, 3), zt, P, 2), { tone: "lo" }), D(k.corners(RACK, 5).map(([x, y]) => at([x, y, zt])), { size: 0.7, tone: "hi" }));
  // side plate
  out.push(L(poly([[RACK.x + RACK.w, RACK.y + 4, RT + 5], [RACK.x + RACK.w, RACK_F - 4, RT + 5], [RACK.x + RACK.w, RACK_F - 4, zt - 5], [RACK.x + RACK.w, RACK.y + 4, zt - 5]], true), { tone: "lo" }));
  return card("packet-buffers", out.join(""));
}

// ---------- the ring ----------
const [CX, CY] = RC;
const STEP = TAU / N;
const angle = (i) => (i + 0.5) * STEP;
const pol = (r, a) => [CX + r * Math.cos(a), CY + r * Math.sin(a)];
const R_IN = 34, R_OUT = 55;
function flag(i, up) {
  const a = angle(i), [x, y] = pol(R_OUT - 3.4, a);
  if (!up) {
    // folded down on the tray
    const t = 0.05;
    return S(k.extrude([pol(R_OUT - 5.4, a - t), pol(R_OUT - 2, a - t), pol(R_OUT - 2, a + t), pol(R_OUT - 5.4, a + t)], TT, 0.9, P), { tone: "mid", crease: "none" });
  }
  const z = TT + 11;
  return cyl(x, y, 0.7, TT, 11.4, "hi", 10, 0, "none") + `<g class="iso-solid nr-flag"><path class="iso-top" d="${poly([[x, y, z], [x + 5, y - 5, z - 0.6], [x + 5, y - 5, z - 5.6], [x, y, z - 5]], true)}"/><path class="iso-line iso-edge" data-tone="hi" d="${poly([[x, y, z], [x + 5, y - 5, z - 0.6], [x + 5, y - 5, z - 5.6], [x, y, z - 5]], true)}"/></g>`;
}
function tray(i) {
  const a = angle(i), g = STEP * 0.42;
  const pts = [pol(R_IN, a - g), pol(R_OUT, a - g), pol(R_OUT + 0.25, a), pol(R_OUT, a + g), pol(R_IN, a + g)];
  const done = i >= K0 && i < H, live = i >= H && i < H + BATCH;
  const out = [S(k.extrude(pts, TRAY_Z, TRAY_H, P, { bevel: 0.3 }), { tone: done ? "hi" : "mid" })];
  // what the descriptor holds: the address of the buffer, then the report
  const rule = (r0, r1, o) => k.pathOf([pol(r0, a + o), pol(r1, a + o)].map(([x, y]) => at([x, y, TT])));
  out.push(L(rule(R_IN + 3, R_IN + 12, -0.028) + rule(R_IN + 3, R_IN + 9, 0.028), { tone: "lo" }));
  if (live) out.push(part(`down${i - H}`, flag(i, false)), part(`up${i - H}`, flag(i, true), ' style="display:none"'));
  else out.push(flag(i, done));
  return out.join("");
}
function hand(i, who) {
  const a = i * STEP + STEP / 2, z = who === "card" ? TT + 5.6 : TT + 1.6;
  const dir = (r, o) => { const [x, y] = [Math.cos(a), Math.sin(a)]; return [CX + x * r - y * o, CY + y * r + x * o]; };
  const pts = who === "card" ? [dir(-9, 1.8), dir(-9, -1.8), dir(29, -1.8), dir(38, 0), dir(29, 1.8)] : [dir(-7, 2.4), dir(-7, -2.4), dir(33, -2.4), dir(33, 2.4)];
  const out = [S(k.extrude(pts, z, 1.8, P, { bevel: 0.3 }), { tone: "hi" })];
  if (who === "card") {
    // the card's hand carries a little chip, the kernel's a round knob
    const q = [dir(16, 4.6), dir(16, -4.6), dir(25.2, -4.6), dir(25.2, 4.6)];
    out.push(S(k.extrude(q, z + 1.8, 1.8, P, { bevel: 0.4 }), { tone: "hi" }));
    out.push(D([-3, 0, 3].flatMap((o) => [dir(17.4, o), dir(23.8, o)]).map(([x, y]) => at([x, y, z + 3.6])), { size: 0.6, tone: "hi" }));
  } else {
    const [x, y] = dir(26, 0);
    out.push(cyl(x, y, 4.4, z + 1.8, 3.4, "hi", 24, 0.5) + L(k.knurl(x, y, 4.4, z + 1.8, z + 5.2, 22, P), { tone: "lo" }));
  }
  return `<g class="nr-hand">${out.join("")}</g>`;
}
function ring() {
  const out = [`<path class="iso-halo" d="${k.cylinder(CX, CY, R0, RT, 2, P).fill}"/>`];
  out.push(cyl(CX, CY, R0, RT, 4, "hi", 72, 0.6));
  const t = k.radialTicks(CX, CY, R0 - 0.6, 128, 4, RT + 4, [1.6, 3], P);
  out.push(L(t.minor, { tone: "lo" }), L(t.major, { tone: "mid" }));
  out.push(cyl(CX, CY, R0 - 4, RT + 4, 5, "hi", 72, 0.5), L(k.knurl(CX, CY, R0 - 4, RT + 4, RT + 9, 128, P, 0.8), { tone: "lo" }));
  // the floor of the disc: bolt circle, and two arcs with chevrons that give the direction
  const z = TRAY_Z;
  out.push(L(k.ring(CX, CY, R_IN - 2.4, z, P, 64) + k.ring(CX, CY, 14, z, P, 40), { tone: "lo" }));
  out.push(D(k.circleRing(CX, CY, 17.6, 12).map(([x, y]) => at([x, y, z])), { size: 0.7, tone: "mid" }));
  const chev = [];
  for (let i = 0; i < 16; i++) { const a = (i / 16) * TAU; chev.push(k.pathOf([pol(25.4, a - 0.07), pol(27.6, a), pol(29.8, a - 0.07)].map(([x, y]) => at([x, y, z])))); }
  out.push(L(chev.join(""), { tone: "mid" }));
  const base = card("rx-ring", out.join(""));
  const order = [...Array(N).keys()].sort((a, b) => k.depthOf([...pol(45, angle(a)), 0], P) - k.depthOf([...pol(45, angle(b)), 0], P));
  // the hub and the hands stand inside the trays: after the back half, before the front half
  const back = order.filter((i) => Math.cos(angle(i) - Math.PI / 4) < 0), front = order.filter((i) => !back.includes(i));
  const hub = [cyl(CX, CY, 10.5, TRAY_Z, 3, "mid", 40, 0.5), cyl(CX, CY, 5.4, TRAY_Z + 3, TT + 1.6 - TRAY_Z - 3, "mid", 28)];
  hub.push(hand(K0, "kernel"), cyl(CX, CY, 4.6, TT + 3.4, 2.2, "mid", 26));
  hub.push(part("handA", hand(H, "card")), part("handB", hand(H + BATCH, "card"), ' style="display:none"'));
  hub.push(cyl(CX, CY, 4, TT + 7.4, 2.6, "hi", 26, 0.4) + D([at([CX, CY, TT + 10])], { size: 0.9, tone: "hi" }));
  return base + back.map((i) => card("descriptor", tray(i))).join("") + front.map((i) => card("descriptor", tray(i))).join("") + card("rx-ring", hub.join(""));
}

// ---------- paths ----------
const cardH = holeOf(H);
const HOLE = [(cardH.x0 + cardH.x1) / 2, RACK_F, cardH.z0 + 6];
const DESC = [...pol(44, angle(H)), TT];
const FLAG = [...pol(R_OUT - 3.4, angle(H)), TT];
const DOOR = [DB.x + DB.w - 6, DB.y + 7, CZ + 6];
const LK = (x) => [x, 0, ZL + 5];
const BELL_AT = [BELL[0], BELL[1], DIE_T + 12];
const L3_AT = [-7.6, 0, DIE_T + 1.2];
const EDGE = [26, 0, RT + 3.4];
const PATHS = {
  // the kernel: buffers, then their addresses in the ring, then the number in the card's register
  n15: [[4, 0, DIE_T + 1.2], EDGE, [36, -32, RT], [HOLE[0], -32, RT], [HOLE[0], RACK_F, RT], HOLE, [HOLE[0], RACK_F, RT], [HOLE[0], -14, RT], [...pol(44, angle(26)), TT], [36, 0, RT], EDGE, L3_AT, LK(-34), LK(-100), [-108, 0, ZL + 5], [-108, 27, CZ], DOOR],
  n16: [[CAR_X + 8, 0, ZL + 12], LK(-126), LK(-34), L3_AT, EDGE, [36, -32, RT], [HOLE[0], -32, RT], [HOLE[0], RACK_F, RT], HOLE],
  n17: [[PR[0], PR[1], CZ + 6], [PR[0] + 10, -25, CZ], [-104, -25, CZ], [-104, 0, ZL + 5], LK(-34), L3_AT, EDGE, [36, 60, RT], [...pol(R0, angle(12)), RT + 4], [...pol(44, angle(9)), TT], DESC, FLAG],
  n18: [[TM[0], TM[1] + 5, TM[2]], [-104, TM[1] + 5, CZ + 3], [-104, 0, ZL + 5], LK(-34), [-20, 14, DIE_T + 1.2], [-7.6, 20, DIE_T + 1.2], BELL_AT],
};

J.write({
  file: "ring",
  fig: "Fig 4",
  title: "L'anneau en mémoire",
  label:
    "Trois cartes côte à côte. À gauche, la carte réseau et son contrôleur ouvert : le moteur DMA, un chariot sur rails poussé par une vis ; la presse qui tamponne le résultat des vérifications ; le minuteur qui retient les interruptions ; la table MSI-X et le registre de queue, dix leviers. Au milieu, les huit voies PCI Express traversent le slot avec un paquet découpé en six morceaux, jusqu'au processeur et ses huit cœurs, dont l'un porte une sonnette. À droite, la barrette de RAM couchée dans son connecteur : un plateau rond de 32 descripteurs, chacun avec son drapeau, deux aiguilles, celle de la carte et celle du noyau, et derrière, un casier de 32 tampons. Chaque étape allume les pièces qui travaillent.",
  caption:
    "La carte réseau à gauche, le processeur au milieu, la RAM à droite. L'anneau montre 32 descripteurs sur 1 024, et le casier un tampon de 2 Kio pour chacun. L'aiguille qui porte une puce est la place de la carte, celle qui porte un bouton rond, la place du noyau : entre les deux, les drapeaux levés marquent les paquets arrivés et pas encore lus. Chariot, presse, minuteur et sonnette sont des images : dans la puce, ce sont des circuits.",
  body: [boards(), chipFloor(), press(), timer(), dma(), hostParts(), cpu(), link(), rootPort(), registers(), hostFront(), ramBoard(), rack(), ring(), `<g data-part="waves" style="opacity:0">${[0, 1, 2].map(() => `<path class="nr-wave"/>`).join("")}</g>`],
  paths: PATHS,
  readouts: {
    n15: "1 024 places × 2 Kio = 2 Mio",
    n16: "1 514 o en 6 paquets PCIe · ≈ 0,1 µs",
    n17: "16 à 32 o · bit « terminé » = 1",
    n18: "1 interruption par lot de paquets",
  },
  holds: { n15: 1, n16: 1.2, n17: 1.4, n18: 1.8 },
  anchors: {
    "rx-ring": [...pol(R0, 2.75), RT + 4],
    descriptor: [...pol(R_OUT - 4, angle(28)), TT],
    "packet-buffers": [RACK.x + RACK.w - 30, RACK.y + 12, RT + RACK_H],
    doorbell: [DB.x + 5 + 3 * 6.65, DB.y + 3, CZ + 11],
    "dma-engine": [CAR_X + 6.5, 0, ZL + 13.4],
    "pcie-link": [-82, 12, ZL + 5],
    "checksum-offload": [PR[0], PR[1], CZ + 30.4],
    "msi-x": BELL_AT,
    "interrupt-moderation": [TM[0], TM[1], TM[2] + TM_R + 5],
  },
  extraCss: `
.hwf-figure .nr-board>.iso-top{fill:var(--anatomy-shade-2)}
.hwf-figure .nr-bold{stroke-width:1.3px}
.hwf-figure .nr-stick{stroke-width:1.5px}
.hwf-figure .nr-flag .iso-top{fill:var(--anatomy-hi)}
.hwf-figure .nr-hand .iso-top{fill:var(--anatomy-mid)}
.hwf-figure .nr-hand .iso-shade{fill:var(--anatomy-faint)}
.hwf-figure .nr-wave{fill:none;stroke:var(--anatomy-lit);stroke-width:1px}
`,
  extraLive: `
const $ = (n) => svg.querySelector('[data-part="' + n + '"]');
const chunks = [...svg.querySelectorAll('[data-part="chunk"]')];
const waves = $("waves"), waveEls = [...waves.children], bellEl = $("bell"), needleEl = $("needle"), stamp = $("stamp"), carriage = $("carriage");
const TM = ${JSON.stringify(TM)}, BELL = ${JSON.stringify(BELL_AT)}, BITS = ${JSON.stringify(BITS)};
const PITCH = ${PITCH}, BATCH = ${BATCH};
const along = axisVector(P, [1, 0, 0]), down = axisVector(P, [0, 0, -1]);
const move = (el, v, by) => el.setAttribute("transform", "translate(" + (v[0] * by).toFixed(2) + " " + (v[1] * by).toFixed(2) + ")");
const vis = (n, on) => { $(n).style.display = on ? "" : "none"; };
function needleAt(a) {
  const p = (r) => iso([TM[0] + Math.sin(a) * r, TM[1] + 5, TM[2] + Math.cos(a) * r], P);
  needleEl.setAttribute("d", pathOf([p(-3), p(9.4)]));
}
let shown = -1;
function setFlags(n) { for (let i = 0; i < BATCH; i++) { vis("up" + i, i < n); vis("down" + i, i >= n); } }
function setBuf(i, o) { $("buf" + i).style.opacity = o; }
function phaseShow(index) {
  shown = index;
  setFlags(index === 3 ? BATCH : 0);
  for (let i = 0; i < BATCH; i++) setBuf(i, index === 3 || (index === 2 && i === 0) ? 1 : 0);
  vis("handA", index !== 3); vis("handB", index === 3);
}
function phaseFrame({ index, d, total, speed, calm, after }) {
  const arrived = calm || d >= total - 4;
  // the levers of the tail register flip when the kernel's write arrives
  for (let i = 0; i < 10; i++) { const on = index !== 0 || arrived; vis("bit" + i + "a", !on); vis("bit" + i + "b", on); }
  // the packet leaves in pieces: they ride the lanes one place further, again and again
  const run = index === 1 && !calm ? (Math.min(d, total) / total * 5) % 1 : 0;
  chunks.forEach((el, i) => { move(el, along, run * PITCH); el.style.opacity = i === 0 && index === 1 && !calm ? Math.min(1, run * 4).toFixed(2) : "1"; });
  move(carriage, along, index === 1 && !calm ? Math.sin(Math.PI * run) * 2.4 : 0);
  if (index === 1) setBuf(0, arrived ? 1 : 0);
  // the stamp comes down, then the flag goes up when the report lands
  move(stamp, down, index === 2 && !calm ? Math.max(0, 1 - Math.abs(d - 14) / 22) * 5 : 0);
  if (index === 2) setFlags(arrived ? 1 : 0);
  // the timer runs out, then the bell rings
  needleAt(index === 3 && !calm ? 0.9 + Math.min(1, d / (total * 0.35)) * 5.38 : index === 3 ? 6.28 : 0.9);
  const ringing = index === 3 && (calm || after >= 0);
  waves.style.opacity = ringing ? "1" : "0";
  move(bellEl, along, ringing && !calm && after < 0.7 ? Math.sin(after * 60) * 0.5 * (1 - after / 0.7) : 0);
  if (ringing) {
    const b = iso([BELL[0], BELL[1], BELL[2] - 4], P);
    waveEls.forEach((el, i) => {
      const t = calm ? 0.2 + i * 0.28 : (after * 0.9 + i / 3) % 1, r = 16 + t * 20;
      const arc = (s) => { const pts = []; for (let j = 0; j <= 12; j++) { const a = -0.6 + (j / 12) * 1.2; pts.push([b[0] + s * Math.cos(a) * r, b[1] + Math.sin(a) * r]); } return pathOf(pts); };
      el.setAttribute("d", arc(1) + arc(-1));
      el.style.opacity = ((1 - t) * (calm ? 1 : Math.max(0, Math.min(1, (1.7 - after) / 0.5)))).toFixed(2);
    });
  }
}
`,
  en: {
    title: "The ring in memory",
    readouts: {
      n15: "1,024 places × 2 KiB = 2 MiB",
      n16: "1,514 B in 6 PCIe packets · ≈ 0.1 µs",
      n17: "16 to 32 bytes · done bit = 1",
      n18: "1 interrupt per batch of packets",
    },
    label:
      "Three boards side by side. On the left, the network card and its opened controller: the DMA engine, a carriage on rails driven by a screw; the press that stamps the result of the checks; the timer that holds interrupts back; the MSI-X table and the tail register, ten levers. In the middle, the eight PCI Express lanes cross the slot with a packet cut into six pieces, up to the processor and its eight cores, one of which carries a bell. On the right, the RAM module lying in its socket: a round plate of 32 descriptors, each with its flag, two hands, the card's and the kernel's, and behind it a rack of 32 buffers. Each step lights the parts at work.",
    caption:
      "The network card on the left, the processor in the middle, the RAM on the right. The ring shows 32 descriptors out of 1,024, and the rack one 2 KiB buffer for each. The hand that carries a chip marks the card's place, the one with a round knob the kernel's: between the two, raised flags mark the packets that have arrived and are not read yet. The carriage, press, timer and bell are images: in the chip, they are circuits.",
  },
});
