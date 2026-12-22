// Phase « Vers la mémoire, puis la réponse » (w21–w25) of the Wi-Fi page journey, drawn with the
// anatomy skill, framed by ../journey.mjs.
// The object: a slice of the laptop's circuit board. On the left the Wi-Fi card in its slot, one
// cable plugged in, its main chip opened and enlarged: radio corner, frame splitter, the ten rounds
// of the AES circuit and its key, the memory-access engine, the 8 × 8 grid of the reply, the waiting
// counter. Behind the card, on a rail, the 64 frames of the transmission; the eighteenth is torn,
// the twentieth is ours. On the right the processor, then two memory packages with their tops off:
// in one the ring and its buffers, in the other the row where frames wait, with one empty place.
import { journey } from "../journey.mjs";
import { tools, CSS } from "./parts/kit.js";

const B = { x: -16, y: -16, w: 396, d: 178 }, PT = 0;
const C = { x: 0, y: 30, w: 146, d: 116 }, CZ = 7; // the card
const CHIP = { x: 46, y: 36, w: 92, d: 100 }, DZ = CZ + 3;
const SLOT = { x: 146, y: 28, w: 16, d: 120 };
const CPU = { x: 190, y: 50, w: 70, d: 82 };
const M1 = { x: 288, y: -8, w: 84, d: 88 }, M2 = { x: 288, y: 92, w: 84, d: 62 };
const MH = 9; // height of the walls of an opened package
const RAILY = 4, FW = 2.75, F0 = 178; // the frames, the first one nearest to the end of the rail
const fx = (i) => F0 - i * FW; // i = 0 for the first frame

const J = await journey({
  page: "wifi", phase: "memory",
  fit: [[B.x, B.y, 14], [B.x + B.w, B.y, 12], [B.x, B.y + B.d, -6], [B.x + B.w, B.y + B.d, -6], [-30, 60, 24]],
  azimuth: 54, elevation: 43, height: 520, pad: 12,
});
const { k, P, at, S, L, D, poly, card } = J;
const T = tools(J);
const { range, g, slab, cyl, onX, onY, onZ, fill, shade, line, cable, bend, paint, box, mlcc, spiral } = T;
const tr = (ids, pts, z, w = 1.4, cls = "tr") => card(ids, `<path class="wf-${cls}" style="stroke-width:${w}px" d="${line(pts, z)}"/>`);
const outline = (p, z, tone = "mid") => L(k.planOutline(p, z, P, 2), { tone });

// ---------- the slice of board ----------
function board() {
  const { x, y, w, d } = B, x1 = x + w, y1 = y + d;
  // the near left and far right edges are broken, the board goes on
  const ring = [[x, y + 3], [x + 3, y], [x1 - 3, y], [x1, y + 3], [x1, y1 - 3], [x1 - 3, y1], [x + 3, y1], [x, y1 - 3]];
  const out = [`<path class="iso-halo" d="${k.haloOf({ ...B, r: 3 }, -6, 6, P)}"/>`, g("pcb", S(k.extrude(ring, -6, 6, P), { tone: "hi", crease: "mid" })), L(poly([[x + 3, y1, -3], [x1 - 3, y1, -3]]) + poly([[x1, y + 3, -3], [x1, y1 - 3, -3]]), { tone: "lo" })];
  // memory bus from the processor to the two packages, power planes, vias
  const bus = range(9, (i) => line([[260, 56 + i * 3], [270 + i * 1.4, 56 + i * 3], [280 - i * 0.2, 34 + i * 4], [M1.x, 34 + i * 4]], 0)).join("") + range(9, (i) => line([[260, 100 + i * 3], [272, 100 + i * 3], [280, 106 + i * 3.6], [M2.x, 106 + i * 3.6]], 0)).join("");
  out.push(L(bus, { tone: "lo" }), D([...range(20, (i) => at([192 + i * 4, 142, 0])), ...range(20, (i) => at([192 + i * 4, 40, 0])), ...range(12, (i) => at([276, -10 + i * 3, 0]))], { size: 0.7, tone: "mid" }));
  return out.join("");
}

// ---------- the 64 frames on their rail ----------
function frames() {
  const it = [], x0 = fx(63) - 3, x1 = F0 + 8;
  const rail = card("aggregation", slab({ x: x0, y: RAILY - 5, w: x1 - x0, d: 10, r: 1 }, 0, 2, "hi", { r: 1 }) + L(line([[x0 + 1, RAILY - 3.4], [x1 - 1, RAILY - 3.4]], 2) + line([[x0 + 1, RAILY + 3.4], [x1 - 1, RAILY + 3.4]], 2), { tone: "mid" }));
  range(64, (i) => {
    const x = fx(i), y = RAILY - 3, h = 9;
    if (i === 17) {
      // the eighteenth: broken across, its upper half slipped
      it.push(box(x, y, 2, 2, 6, h, card("aggregation mac-block", S(k.extrude([[x, y], [x + 1.9, y], [x + 1.9, y + 6], [x, y + 6]], 2, 3.4, P), { tone: "mid", crease: "none" }) + `<path class="iso-top" d="${poly([[x - 1.6, y + 1.6, 7], [x - 1.6, y + 7.2, 6.2], [x - 0.4, y + 7.2, 11.4], [x - 0.4, y + 1.6, 12.2]], true)}"/>` + L(poly([[x - 1.6, y + 1.6, 7], [x - 1.6, y + 3.4, 8.2], [x - 1.6, y + 5.2, 5.8], [x - 1.6, y + 7.2, 6.2], [x - 0.4, y + 7.2, 11.4], [x - 0.4, y + 1.6, 12.2]], true), { tone: "hi" }))));
      return;
    }
    const ours = i === 19, H = ours ? h + 4 : h;
    it.push(box(x, y, 2, 2, 6, H, card(ours ? "wifi-frame aggregation" : "aggregation", g(ours ? "gold" : "pin", slab({ x, y, w: 1.9, d: 6 }, 2, H, ours ? "hi" : "mid", { r: 0, crease: "none" })) + (ours ? L(poly([[x + 1.9, y + 1, 2 + H - 3], [x + 1.9, y + 5, 2 + H - 3]]) + poly([[x + 1.9, y + 1, 2 + H - 5], [x + 1.9, y + 4, 2 + H - 5]]), { tone: "lo" }) : ""))));
  });
  return rail + paint(it);
}

// ---------- the card ----------
function theCard() {
  const { x, y, w, d } = C, my = y + d / 2, out = [];
  const moon = range(13, (i) => { const a = Math.PI / 2 - (i / 12) * Math.PI; return [x + 9 * Math.cos(a), my + 9 * Math.sin(a)]; });
  const ring = [[x, y + 1], [x + 1, y], [x + w - 1, y], [x + w, y + 1], [x + w, y + d - 1], [x + w - 1, y + d], [x + 1, y + d], [x, y + d - 1], ...moon];
  out.push(card("wifi-card", g("pcb", S(k.extrude(ring, CZ - 3, 3, P, { convex: false }), { tone: "hi", crease: "mid" }))));
  // the screw and its standoff
  out.push(card("wifi-card", g("metal", cyl(x + 0.5, my, 8, CZ, 2.4, "hi")) + L(line([[x - 4, my - 3], [x + 5, my + 3]], CZ + 2.4) + line([[x - 3, my + 4], [x + 4, my - 4]], CZ + 2.4), { tone: "mid", free: true })));
  const it = [];
  [48, 128].forEach((cy, n) => {
    out.push(tr("antenna-connector front-end", [[18, cy], [30, cy], [30, n ? 122 : 54], [46, n ? 118 : 60]], CZ, 2, "rf"));
    it.push(box(6, cy - 6, CZ, 12, 12, 6, card("antenna-connector", slab({ x: 6, y: cy - 6, w: 12, d: 12 }, CZ, 1.2, "hi", { r: 1 }) + g("gold", cyl(12, cy, 4.8, CZ + 1.2, 3, "hi")))));
    const fy = n ? 116 : 48;
    it.push(box(25, fy, CZ, 13, 13, 3.4, card("front-end", g("dark", slab({ x: 25, y: fy, w: 13, d: 13 }, CZ, 3.4, "hi", { r: 0.5 })) + outline({ x: 27, y: fy + 2, w: 9, d: 9, r: 0.6 }, CZ + 3.4))));
  });
  for (const [px, py, a] of [[26, 68, "x"], [33, 68, "x"], [26, 73, "x"], [33, 73, "x"], [26, 104, "x"], [33, 104, "x"], [27, 86, "y"], [32, 86, "y"], [37, 86, "y"], [27, 93, "y"], [32, 93, "y"], [37, 93, "y"], [28, 138, "x"], [36, 138, "x"], [28, 38, "x"], [36, 38, "x"]]) it.push(mlcc(px, py, CZ, a, 2.2));
  return out.join("") + paint(it);
}

// ---------- its main chip, opened ----------
const Z = DZ + 0.01;
function chip() {
  const c = CHIP, out = [], it = [];
  out.push(card("wifi-soc", g("dark", slab({ ...c }, CZ, 3, "hi", { r: 1 })) + fill("soft", onZ(DZ, c.x + 2.5, c.y + 2.5, c.x + c.w - 2.5, c.y + c.d - 2.5)) + outline({ x: c.x + 2.5, y: c.y + 2.5, w: c.w - 5, d: c.d - 5, r: 0.5 }, DZ)));
  const zone = (ids, x, y, w, d) => out.push(card(ids, fill("deep", onZ(Z, x, y, x + w, y + d)) + L(onZ(Z, x, y, x + w, y + d), { tone: "mid" })));
  // radio and signal processing, already seen
  zone("wifi-soc", 51, 41, 24, 62);
  range(3, (i) => { const d = k.pathOf(spiral(58, 49 + i * 13, 5, 2, Z, 1.8).map(at)); out.push(card("wifi-soc", `<path class="wf-k1" d="${d}"/>`)); });
  out.push(card("wifi-soc", L(range(9, (i) => line([[66, 44 + i * 4], [73, 44 + i * 4]], Z)).join("") + range(6, (i) => line([[54, 84 + i * 3], [73, 84 + i * 3]], Z)).join(""), { tone: "lo" })));
  // the frame splitter: a hopper with blades, and four lanes with a checksum gate at each end
  zone("mac-block", 79, 41, 54, 26);
  it.push(box(82, 43, DZ, 12, 22, 5, card("mac-block", g("metal", S(k.extrude([[82, 44], [92, 49], [92, 59], [82, 64]], DZ, 5, P), { tone: "hi", crease: "none" })) + L(range(4, (i) => line([[84, 47 + i * 4.6], [91, 50.4 + i * 2.4]], DZ + 5)).join(""), { tone: "lo" }))));
  range(4, (i) => { const y = 43.4 + i * 5.7; it.push(box(95, y, DZ, 28, 4.2, 2, card("mac-block", slab({ x: 95, y, w: 28, d: 4.2 }, DZ, 1, "hi", { r: 0.3 }) + range(3, (j) => (i === 2 && j === 1 ? "" : g("pin", slab({ x: 97 + j * 8.4, y: y + 0.8, w: 6, d: 2.6 }, DZ + 1, 1.2, "mid", { r: 0.2, crease: "none" })))).join(""))), box(125, y, DZ, 5, 4.2, 4, card("mac-block", g("gold", slab({ x: 125, y, w: 1.6, d: 4.2 }, DZ, 4, "hi", { r: 0, crease: "none" }) + slab({ x: 128, y, w: 1.6, d: 4.2 }, DZ, 4, "hi", { r: 0, crease: "none" }))))); });
  // AES: ten rounds, steps of 4 × 4 bytes, and the key
  zone("decryption", 79, 71, 54, 25);
  range(10, (i) => { const x = 82 + i * 4.8, h = 1.2 + (i % 2) * 0.8; it.push(box(x, 74, DZ, 3.8, 12.4, h, card("decryption", g(i % 2 ? "metal" : "pin", slab({ x, y: 74, w: 3.8, d: 12.4 }, DZ, h, "hi", { r: 0.2, crease: "none" })) + L(range(3, (j) => line([[x, 77.1 + j * 3.1], [x + 3.8, 77.1 + j * 3.1]], DZ + h)).join("") + line([[x + 1.9, 74], [x + 1.9, 86.4]], DZ + h), { tone: "lo" })))); });
  it.push(box(82, 88.5, DZ, 48, 6, 2, card("decryption", g("gold", S(k.extrude(range(18, (i) => { const a = (i / 18) * 2 * Math.PI; return [86 + 3 * Math.cos(a), 91.4 + 3 * Math.sin(a)]; }), DZ, 1.6, P), { tone: "hi", crease: "none" }) + S(k.extrude([[88.6, 90.6], [128, 90.6], [128, 94], [126, 94], [126, 92.2], [124, 92.2], [124, 94.4], [122, 94.4], [122, 92.2], [119.6, 92.2], [119.6, 93.6], [118, 93.6], [118, 92.2], [88.6, 92.2]], DZ, 1.6, P, { convex: false }), { tone: "hi", crease: "none" })) + fill("void", k.ring(86, 91.4, 1.3, DZ + 1.6, P, 14)))));
  // the memory-access engine: a queue and an arm that writes addresses
  zone("dma-engine", 105, 100, 28, 31);
  range(5, (i) => it.push(box(108, 103 + i * 5.2, DZ, 13, 3.8, 1.6, card("dma-engine", g(i % 2 ? "metal" : "pin", slab({ x: 108, y: 103 + i * 5.2, w: 13, d: 3.8 }, DZ, 1.6, "hi", { r: 0.2, crease: "none" })) + D(range(4, (j) => at([110 + j * 3, 104.9 + i * 5.2, DZ + 1.6])), { size: 0.6, tone: "lo" })))));
  it.push(box(124, 103, DZ, 7, 25, 3, card("dma-engine", g("metal", S(k.extrude([[124, 109], [128, 109], [128, 105], [132, 115.5], [128, 126], [128, 122], [124, 122]], DZ, 2.4, P, { convex: false }), { tone: "hi", crease: "none" })))));
  // the waiting counter: bars, each step nine microseconds, the first one higher: sixteen
  zone("medium-access", 79, 100, 22, 31);
  range(6, (i) => it.push(box(82 + i * 3, 104, DZ, 2, 12, i ? 2 : 5.5, card("medium-access", g(i ? "pin" : "gold", slab({ x: 82 + i * 3, y: 104, w: 2, d: 12 }, DZ, i ? 1.8 : 5.5, "hi", { r: 0, crease: "none" }))))));
  out.push(card("medium-access", L(k.ring(90, 123.6, 5.4, Z, P, 28) + line([[90, 123.6], [90, 119.4]], Z) + line([[90, 123.6], [93, 125.2]], Z) + k.radialTicks(90, 123.6, 5.4, 12, 1, Z, [1, 1], P).major, { tone: "hi" })));
  // the grid of the reply: 64 bits, one down
  zone("block-ack", 51, 107, 24, 24);
  range(64, (i) => { const x = 52.4 + (i % 8) * 2.7, y = 108.4 + (i >> 3) * 2.7; it.push(box(x, y, DZ, 2, 2, 2, i === 17 ? card("block-ack", fill("void", onZ(Z, x, y, x + 2, y + 2)) + L(onZ(Z, x, y, x + 2, y + 2), { tone: "hi" })) : card("block-ack", g("pin", slab({ x, y, w: 2, d: 2 }, DZ, 1.8, "mid", { r: 0, crease: "none" }))))); });
  // links between blocks
  const l = (ids, p) => out.push(tr(ids, p, Z, 1.2));
  l("mac-block", [[73, 54], [82, 54]]); l("mac-block decryption", [[131, 64], [131, 74]]); l("decryption dma-engine", [[119, 96], [119, 103]]); l("medium-access block-ack", [[79, 119], [75, 119]]);
  return out.join("") + paint(it);
}

// ---------- the slot and the lane ----------
function slot() {
  const s = SLOT;
  const pins = range(38, (i) => s.y + 4 + i * 3).filter((y) => y < 66 || y > 76);
  return card("m2-slot", g("dark", slab(s, 0, 13, "hi", { r: 0.8 })) + D(pins.map((y) => at([s.x + s.w - 2.6, y, 13])), { size: 0.7, tone: "hi" }) + fill("tin", pins.map((y) => onZ(0.01, s.x + s.w, y - 0.8, s.x + s.w + 3, y + 0.8)).join("")));
}
function lane() {
  const pair = (y0, y1) => [0, 1.8].map((o) => [[SLOT.x + SLOT.w + 3, y0 + o], [174, y0 + o], [180, y1 + o], [CPU.x, y1 + o]]);
  const out = [...pair(94, 88), ...pair(106, 98)].map((p) => tr("dma-engine", p, 0, 1.3, "lane"));
  // coupling capacitors on one pair
  out.push(paint([mlcc(171, 94.4, 0, "x", 1.5), mlcc(171, 97.4, 0, "x", 1.5)]));
  // the alert: a small message on the same lane
  out.push(card("interrupt", tr("interrupt", [[SLOT.x + SLOT.w + 3, 82], [CPU.x, 82]], 0, 1.3, "lane") + g("gold", S(k.extrude([[169, 80.2], [178, 80.2], [178, 77], [187, 82], [178, 87], [178, 83.8], [169, 83.8]], 0.4, 2.2, P, { convex: false }), { tone: "hi", crease: "none" }))));
  return out.join("");
}

// ---------- the processor ----------
function cpu() {
  const c = CPU, it = [], z = 5, out = [];
  out.push(slab(c, 0, 3, "hi", { r: 1.5 }), outline(k.insetPlan({ ...c, r: 1.5 }, 2), 3), D(range(12, (i) => at([c.x + 5 + i * 5.4, c.y + 4, 3])), { size: 0.8, tone: "mid" }));
  const die = { x: c.x + 9, y: c.y + 10, w: c.w - 18, d: c.d - 20 };
  out.push(g("metal", slab(die, 3, 2, "hi", { r: 0.4 })));
  // eight cores round a cache; the one the driver runs on
  range(8, (i) => {
    const col = i % 2, row = i >> 1, x = die.x + 3 + col * 31, y = die.y + 3 + row * 14.4, me = i === 0;
    const id = me ? "driver interrupt" : "none";
    const svg = g(me ? "pin" : "logic", slab({ x, y, w: 15, d: 12 }, z, me ? 2.4 : 1.2, "hi", { r: 0.4 })) + L(line([[x + 5, y], [x + 5, y + 12]], z + (me ? 2.4 : 1.2)) + line([[x + 5, y + 6], [x + 15, y + 6]], z + (me ? 2.4 : 1.2)), { tone: "lo" });
    it.push(box(x, y, z, 15, 12, 3, me ? card(id, svg) : svg));
  });
  range(6, (i) => it.push(box(die.x + 20, die.y + 3 + i * 9.4, z, 12, 8, 1, g("deepb", slab({ x: die.x + 20, y: die.y + 3 + i * 9.4, w: 12, d: 8 }, z, 0.8, "mid", { r: 0.2, crease: "none" })) + L(range(3, (j) => line([[die.x + 20, die.y + 5 + j * 2 + i * 9.4], [die.x + 32, die.y + 5 + j * 2 + i * 9.4]], z + 0.8)).join(""), { tone: "faint" }))));
  return out.join("") + paint(it) + paint([[196, 32], [204, 32], [212, 32], [228, 32], [236, 32], [244, 32], [196, 24], [204, 24], [236, 24], [244, 24]].map(([x, y]) => mlcc(x, y, 0, "y", 3)).concat(range(5, (i) => mlcc(200 + i * 12, 150, 0, "x", 3.4))));
}

// ---------- an opened memory package: floor and four walls ----------
function pack(m, inside) {
  const t = 3, h = MH, f = 2.4, { x, y, w, d } = m;
  const a = g("dark", slab({ x, y, w, d }, 0, f, "hi", { r: 0.4 })) + fill("soft", onZ(f, x + t, y + t, x + w - t, y + d - t));
  const back = g("dark", slab({ x, y, w, d: t }, f, h - f, "hi", { r: 0 }) + slab({ x, y: y + t, w: t, d: d - t }, f, h - f, "hi", { r: 0, crease: "none" }));
  const front = g("dark", slab({ x: x + w - t, y: y + t, w: t, d: d - t }, f, 1.4, "hi", { r: 0, crease: "none" }) + slab({ x: x + t, y: y + d - t, w: w - 2 * t, d: t }, f, 1.4, "hi", { r: 0, crease: "none" }));
  const balls = D([...range(Math.floor(w / 5), (i) => at([x + 3 + i * 5, y + d + 0.6, 0.4])), ...range(Math.floor(d / 5), (i) => at([x + w + 0.6, y + 3 + i * 5, 0.4]))], { size: 1.1, tone: "mid" });
  return balls + a + back + inside(f) + front;
}
// the ring: a closed track of 36 address slots; each filled one has its buffer in the middle
function ringMemory() {
  const m = M1;
  return pack(m, (z) => {
    const it = [], out = [], x0 = m.x + 8, y0 = m.y + 8, s = 6.6;
    const cells = [...range(10, (i) => [x0 + i * s, y0]), ...range(9, (i) => [x0 + 9 * s, y0 + (i + 1) * s]), ...range(9, (i) => [x0 + (8 - i) * s, y0 + 9 * s]), ...range(8, (i) => [x0, y0 + (8 - i) * s])];
    const track = { x: x0 - 1.4, y: y0 - 1.4, w: 10 * s + 1.8, d: 10 * s + 1.8, r: 4 };
    out.push(card("rx-ring", fill("deep", k.planOutline(track, z, P, 5)) + outline(track, z, "hi")));
    cells.forEach(([x, y], i) => { const full = i >= 2 && i < 14, me = i === 9; it.push(box(x, y, z, 5.4, 5.4, 2.4, card("rx-ring", g(me ? "gold" : full ? "pin" : "logic", slab({ x, y, w: 5.4, d: 5.4 }, z, full ? 2 : 0.8, "hi", { r: 0.8, crease: "none" })) + L(line([[x + 1.2, y + 2], [x + 4.2, y + 2]], z + (full ? 2 : 0.8)) + line([[x + 1.2, y + 3.6], [x + 3.2, y + 3.6]], z + (full ? 2 : 0.8)), { tone: "lo" })))); });
    // buffers, trays in two columns, some with a frame in them
    const ix = x0 + s + 3, iy = y0 + s + 2.6;
    out.push(card("rx-ring", fill("soft", onZ(z, ix - 2, iy - 1.6, ix + 49, iy + 48)) + L(onZ(z, ix - 2, iy - 1.6, ix + 49, iy + 48), { tone: "mid" })));
    range(12, (i) => { const x = ix + (i % 2) * 25, y = iy + (i >> 1) * 7.9, full = i < 8, me = i === 5; it.push(box(x, y, z, 22, 6, 3, card("rx-ring", slab({ x, y, w: 22, d: 6 }, z, 1, "mid", { r: 0.5, crease: "none" }) + (full ? g(me ? "gold" : "pin", slab({ x: x + 1.4, y: y + 1.2, w: 16, d: 3.6 }, z + 1, 1.6, "hi", { r: 0.2, crease: "none" })) : fill("deep", onZ(z + 1.01, x + 1.4, y + 1.2, x + 20.6, y + 4.8)))))); });
    // the hand of the card, on the next free slot
    const [hx, hy] = cells[14]; it.push(box(hx + 0.5, hy + 0.5, z + 1, 4, 4, 7, card("rx-ring", g("gold", cyl(hx + 2.7, hy + 2.7, 1.2, z + 0.8, 6, "hi", "none", 12)))));
    return out.join("") + paint(it);
  });
}
// the waiting row: 16 places, frames 15 to 29; the eighteenth is missing
function waiting() {
  const m = M2;
  return pack(m, (z) => {
    const it = [], out = [], n = 15, p = 4.8, x0 = m.x + 7;
    out.push(card("reorder-buffer", fill("deep", onZ(z, x0 - 1.6, m.y + 7, x0 + n * p, m.y + 40)) + L(onZ(z, x0 - 1.6, m.y + 7, x0 + n * p, m.y + 40), { tone: "hi" })));
    range(n, (i) => {
      const x = x0 + i * p, y = m.y + 10, me = i === 5;
      out.push(card("reorder-buffer", L(line([[x - 0.9, m.y + 7], [x - 0.9, m.y + 40]], z), { tone: "mid" })));
      if (i === 3) { out.push(card("reorder-buffer", `<path class="wf-gap" d="${onZ(z, x + 0.1, y, x + 2.9, y + 27)}"/>` + L(onZ(z, x + 0.1, y, x + 2.9, y + 27), { tone: "hi", dotted: true }))); return; }
      if (i < 3 || i > 13) return; // the older ones are already delivered
      const h = me ? 13 : 10;
      it.push(box(x, y, z, 2.8, 27, h, card("reorder-buffer", g(me ? "gold" : "pin", slab({ x, y, w: 2.8, d: 27 }, z, h, "hi", { r: 0, crease: "none" })) + L(poly([[x + 2.8, y + 3, z + h - 3], [x + 2.8, y + 16, z + h - 3]]) + poly([[x + 2.8, y + 3, z + h - 5.4], [x + 2.8, y + 11, z + h - 5.4]]), { tone: "lo" }))));
    });
    // the driver's own lines, below
    out.push(card("driver", fill("soft", onZ(z, x0 - 1.6, m.y + 44, x0 + n * p, m.y + 56)) + L(onZ(z, x0 - 1.6, m.y + 44, x0 + n * p, m.y + 56), { tone: "mid" }) + L(range(4, (j) => range(4, (c) => line([[x0 + 1 + c * 18, m.y + 46.4 + j * 2.6], [x0 + 1 + c * 18 + [13, 8, 11, 6][(j + c) % 4], m.y + 46.4 + j * 2.6]], z)).join("")).join(""), { tone: "hi" })));
    return out.join("") + paint(it);
  });
}
// the cables: one plugged, seen up to its bend
const wire = (cy, far) => card("antenna-connector", cable(bend([[11, cy, CZ + 7], [-6, cy, CZ + 7], far[0], far[1]], 12, 8), 4.6, "wf-white") + g("gold", cyl(12, cy, 5.8, CZ + 4.4, 4, "hi")) + L(k.ring(12, cy, 3.4, CZ + 8.4, P, 20), { tone: "mid" }));

const Q = DZ + 2.5;
J.write({
  file: "memory", fig: "Fig 5", title: "Vers la mémoire, puis la réponse",
  label: "Une tranche du circuit imprimé du portable. À gauche, la carte Wi-Fi dans son slot, deux câbles branchés, sa puce ouverte : on y voit un trieur à quatre couloirs, dix étages de chiffrement et une clé, une file d'adresses, une grille de 64 petits carrés dont un est baissé. Derrière la carte, sur un rail, une file de 64 plaquettes, les trames : la dix-huitième est cassée, la vingtième est dorée. Des pistes mènent au processeur et à ses huit cœurs, puis à deux boîtiers de mémoire ouverts : l'un contient un anneau de cases autour de bacs, l'autre une rangée de trames debout avec une place vide.",
  caption: "Une tranche du portable ; la puce de la carte et l'intérieur des mémoires sont très agrandis. L'anneau est réduit à 36 cases et la file d'attente à 15 places. Les objets rangés dans la mémoire sont des représentations : une vraie mémoire n'a que des charges dans des cellules identiques. La réponse, à l'étape 25, part avant que les étapes 23 et 24 soient finies.",
  body: [board(), frames(), tr("mac-block aggregation", [[F0 + 5, 9], [F0 + 5, 20], [142, 24], [142, 30]], 0, 2, "rf"),
    slot(), theCard(), chip(), tr("mac-block", [[142, 30], [142, 44], [136, 48]], CZ, 2, "rf"), wire(48, [[-22, 40, 12], [-34, 24, 8]]), wire(128, [[-20, 126, 14], [-36, 112, 8]]), lane(), cpu(), card("rx-ring", ringMemory()), waiting()],
  paths: {
    w21: [[fx(40), RAILY, 14], [fx(19), RAILY, 16], [F0 + 5, RAILY, 6], [F0 + 5, 20, 1], [142, 26, CZ], [136, 48, Q], [88, 54, Q + 3], [110, 51, Q], [128, 51, Q + 2]],
    w22: [[131, 66, Q], [128, 80, Q], [84, 80, Q], [119, 91, Q], [119, 98, Q]],
    w23: [[114, 104, Q], [130, 115, Q], [146, 104, 13], [166, 94, 1], [180, 88, 1], [CPU.x, 88, 3], [260, 68, 4], [282, 50, 1], [M1.x + 71, M1.y + 44, 6], [M1.x + 54, M1.y + 38, 6], [M1.x + 54, M1.y + 38, 6], [M2.x + 32, M2.y + 24, 16]],
    w24: [[166, 82, 1], [178, 82, 3], [CPU.x + 19, CPU.y + 19, 8], [CPU.x + 19, CPU.y + 19, 8], [272, 108, 1], [M2.x + 32, M2.y + 24, 16], [M2.x + 32, M2.y + 50, 3]],
    w25: [[90, 122, Q], [85, 108, Q + 3], [75, 119, Q], [63, 119, Q], [46, 118, CZ + 1], [31, 122, CZ + 4], [18, 128, CZ + 8], [-6, 128, CZ + 7], [-30, 118, 9]],
  },
  readouts: { w21: "1 560 octets ≈ 5,2 µs · 64 trames", w22: "95 blocs de 16 octets", w23: "≈ 3 µs · 1 voie PCIe 2.0", w24: "1 interruption · des dizaines de trames", w25: "silence 16 µs · 32 octets · 64 bits" },
  anchors: { aggregation: [fx(45), RAILY, 12], "wifi-frame": [fx(19) + 1, RAILY, 15], "mac-block": [108, 52, Q], decryption: [106, 80, Q], "dma-engine": [116, 115, Q], "rx-ring": [M1.x + 54, M1.y + 40, 6], "reorder-buffer": [M2.x + 22, M2.y + 24, 4], interrupt: [178, 82, 2.6], driver: [CPU.x + 19, CPU.y + 19, 7.5], "block-ack": [63, 119, Q], "medium-access": [90, 108, Q], "antenna-connector": [12, 128, CZ + 8], "m2-slot": [154, 130, 13] },
  extraCss: CSS + `
.wf-tr,.wf-rf,.wf-lane,.wf-k1{fill:none;stroke-linejoin:round;stroke-linecap:round;vector-effect:none!important;transition:stroke .45s}
.wf-tr{stroke:var(--anatomy-mid)}.wf-lane{stroke:color-mix(in srgb,var(--anatomy-mid) 60%,#d8b36c)}
.wf-rf{stroke:color-mix(in srgb,var(--anatomy-mid) 50%,#d8b36c)}
.wf-k1{stroke:color-mix(in srgb,var(--anatomy-mid) 45%,#d8b36c);stroke-width:.9px}
.wf-gap{fill:color-mix(in srgb,var(--anatomy-shade-0) 80%,#d8b36c)}
.wf-logic .iso-top{fill:var(--anatomy-shade-2)}
.wf-deepb .iso-top{fill:var(--anatomy-shade-1)}
.wf-pin .iso-top{fill:var(--anatomy-mid)}
.wf-pin .iso-shade:where([data-shade="2"],[data-shade="3"]){fill:var(--anatomy-lo)}
.wf-pin .iso-shade:where([data-shade="0"],[data-shade="1"]){fill:var(--anatomy-faint)}
.hwf-card[data-on] .wf-pin .iso-top{fill:color-mix(in srgb,var(--anatomy-lit) 75%,var(--anatomy-lit-top))}
.hwf-card[data-on] .wf-pin .iso-shade:where([data-shade="0"],[data-shade="1"],[data-shade="2"],[data-shade="3"]){fill:var(--anatomy-lit-top)}
.hwf-card[data-on] .wf-metal .iso-top,.hwf-card[data-on] .wf-logic .iso-top{fill:var(--anatomy-lit-top)}
.hwf-card[data-on] .wf-tr,.hwf-card[data-on] .wf-rf,.hwf-card[data-on] .wf-lane{stroke:var(--anatomy-lit)}
`,
  en: {
    title: "To memory, then the reply",
    label: "A slice of the laptop's circuit board. On the left, the Wi-Fi card in its slot, two cables plugged in, its chip opened: a sorter with four lanes, ten stages of decryption and a key, a queue of addresses, a grid of 64 small squares, one of them down. Behind the card, on a rail, a line of 64 plates, the frames: the eighteenth is broken, the twentieth is gold. Traces lead to the processor and its eight cores, then to two opened memory packages: one holds a ring of slots around trays, the other a row of upright frames with one empty place.",
    caption: "A slice of the laptop; the card's chip and the inside of the memories are greatly enlarged. The ring is reduced to 36 slots and the waiting row to 15 places. The objects stored in memory are representations: real memory holds only charges in identical cells. The reply, in step 25, leaves before steps 23 and 24 are finished.",
    readouts: { w21: "1,560 bytes ≈ 5.2 µs · 64 frames", w22: "95 blocks of 16 bytes", w23: "≈ 3 µs · 1 PCIe 2.0 lane", w24: "1 interrupt · dozens of frames", w25: "16 µs of silence · 32 bytes · 64 bits" },
  },
});
