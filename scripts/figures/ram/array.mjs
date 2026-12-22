// Phase « Dans une banque, la matrice » (r16–r20) of the RAM page journey, drawn with the
// anatomy skill, framed by ../journey.mjs.
// The object: a chunk cut out of a DRAM die, peeled open in terraces. At the back, the mat
// with its forest of cell capacitors, half of it still cast in the plate electrode; in front
// of the last row (the open row) the oxide is gone: wordlines along x, slanted silicon
// islands (access transistors) under them, bitlines along y above. Then the sense amplifier
// strip, one amplifier for every other bitline, between this mat and a slice of the next one
// (open-bitline layout: the reference is the bitline of the neighbouring mat). On the left
// the wordline drivers, on the right the data lines that leave the bank.
// Scale: 11 u = one bitline pitch. A real mat has about 1,000 × 1,000 cells, and its
// capacitors are about ten times taller for their width.
import { journey } from "../journey.mjs";

// ---------- world ----------
const BASE = { x: -120, y: -112, w: 250, d: 232, r: 1.5 }; // silicon, top at z = 0
const BZ = -17;
const NB = 17, PITCH = 11;
const bx = (i) => -82 + PITCH * i; // bitline axis
const MX0 = -92, MX1 = 103; // the mat
const MY0 = -108, MY1 = 47;
const Z0 = 4; // floor of the cells
const ZI = 7; // top of the silicon islands
const ZW = 9; // top of the wordlines
const ZB0 = 12.4, ZB1 = 15.4; // bitlines
const BW = 1.25; // half width of a bitline
const ZC = 61; // top of the capacitors
const CUT = -11; // the oxide under the forest is cut here
const PLATE_Y = -71; // front of the plate electrode
const R = 3.8;
const ROWS = [-63.5, -48.5, -33.5, -18.5]; // capacitor rows behind the open one
const OPEN_Y = -3.5;
const capX = (i, row) => bx(i) + (row % 2 ? -2.75 : 2.75); // honeycomb; the open row is row 4
const ISLANDS = [4, 34]; // island centres (y) on the terrace
const WL_OFF = [[-7, -3], [3, 7]]; // the two wordlines of an island
const SY0 = 63, SY1 = 88; // the amplifiers
const NY0 = 99, NY1 = 118; // slice of the next mat
const BITS = [1, 0, 1, 1, 0, 0, 1, 0, 1, 1, 0, 1, 0, 1, 1, 0, 1]; // what the open row holds
const AMPS = Array.from({ length: 9 }, (_, n) => 2 * n); // bitlines served by this strip

const J = await journey({
  page: "ram",
  phase: "array",
  fit: [
    [BASE.x, BASE.y, 0], [BASE.x + BASE.w, BASE.y, BZ], [BASE.x, BASE.y + BASE.d, BZ], [BASE.x + BASE.w, BASE.y + BASE.d, BZ],
    [MX0, MY0, ZC + 8], [MX1, MY0, ZC + 8],
  ],
  azimuth: 47,
  elevation: 36,
  height: 530,
  pad: 14,
});
const { k, P, at, S, L, D, poly, card } = J;
const dep = (x, y, z = 0) => k.depthOf([x, y, z], P);

// ---------- painter: items with true boxes, ordered by separating planes ----------
function paint(items) {
  const n = items.length;
  const scr = items.map(({ box: b }) => {
    const pts = [];
    for (const x of [b.x0, b.x1]) for (const y of [b.y0, b.y1]) for (const z of [b.z0, b.z1]) pts.push(at([x, y, z]));
    return [Math.min(...pts.map((p) => p[0])), Math.max(...pts.map((p) => p[0])), Math.min(...pts.map((p) => p[1])), Math.max(...pts.map((p) => p[1]))];
  });
  const key = items.map(({ box: b }) => dep((b.x0 + b.x1) / 2, (b.y0 + b.y1) / 2, (b.z0 + b.z1) / 2));
  const e = 1e-6;
  const behind = (a, b) => a.x1 <= b.x0 + e || a.y1 <= b.y0 + e || a.z1 <= b.z0 + e;
  const after = Array.from({ length: n }, () => []);
  const indeg = new Array(n).fill(0);
  for (let i = 0; i < n; i++) {
    for (let j = i + 1; j < n; j++) {
      const [a, b] = [scr[i], scr[j]];
      if (a[1] < b[0] || b[1] < a[0] || a[3] < b[2] || b[3] < a[2]) continue;
      const A = items[i].box, B = items[j].box;
      let ij = behind(A, B), ji = behind(B, A);
      if (ij && ji) continue;
      if (!ij && !ji) {
        if (A.z1 !== B.z1) ij = A.z1 < B.z1, ji = !ij;
        else ij = key[i] <= key[j], ji = !ij;
      }
      if (ij) { after[i].push(j); indeg[j]++; } else { after[j].push(i); indeg[i]++; }
    }
  }
  const done = new Array(n).fill(false);
  const out = [];
  let cycles = 0;
  for (let c = 0; c < n; c++) {
    let best = -1;
    for (let i = 0; i < n; i++) if (!done[i] && indeg[i] === 0 && (best < 0 || key[i] < key[best])) best = i;
    if (best < 0) {
      cycles++; for (let i = 0; i < n; i++) if (!done[i] && (best < 0 || key[i] < key[best])) best = i; }
    done[best] = true;
    out.push(items[best].svg);
    for (const j of after[best]) indeg[j]--;
  }
  if (cycles) console.warn(`painter: ${cycles} cycle(s) broken by depth`);
  return out.join("");
}
const items = [];
const boxOf = (x0, y0, x1, y1, z0, z1) => ({ x0, y0, x1, y1, z0, z1 });
const slab = (b, tone = "mid", { steps = 2, bevel = 0, crease = "lo", r = 0.2, inner = "", className } = {}) =>
  S(k.slabOf({ x: b.x0, y: b.y0, w: b.x1 - b.x0, d: b.y1 - b.y0, r }, b.z0, b.z1 - b.z0, P, steps, bevel), { tone, crease, inner, className });
const METAL = "arr-metal"; // copper, tungsten: a lighter top
const onX = (X, y0, y1, z0, z1) => poly([[X, y0, z0], [X, y1, z0], [X, y1, z1], [X, y0, z1]], true);
const onY = (Y, x0, x1, z0, z1) => poly([[x0, Y, z0], [x1, Y, z0], [x1, Y, z1], [x0, Y, z1]], true);
const topOf = (b, z = b.z1) => poly([[b.x0, b.y0, z], [b.x1, b.y0, z], [b.x1, b.y1, z], [b.x0, b.y1, z]], true);
const wrap = (ids, svg) => (ids ? card(ids, svg) : svg);
// a box as a part; `over` is drawn on it, inside the same card
function put(ids, b, tone, opt = {}, over = "") { items.push({ box: b, svg: wrap(ids, slab(b, tone, opt) + over) }); return b; }
// a flat bar whose plan is any convex quadrilateral
function bar(ids, pts, z0, z1, tone, className) {
  const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
  items.push({ box: boxOf(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), z0, z1), svg: wrap(ids, S(k.extrude(pts, z0, z1 - z0, P), { tone, crease: "lo", className })) });
}
const glow = (cls, d, data = "") => `<path class="arr-glow ${cls}" ${data} d="${d}"/>`;
const sect = (cls, d) => `<path class="${cls}" d="${d}"/>`;

// ---------- the silicon chunk ----------
function chunk() {
  const X = BASE.x + BASE.w, Y = BASE.y + BASE.d;
  const out = [`<path class="iso-halo" d="${k.haloOf(BASE, BZ, -BZ, P)}"/>`];
  // wells and trenches seen on the two cut faces
  const wells = [];
  const tr = [];
  for (let x = BASE.x + 14; x < X - 4; x += 22) tr.push(onY(Y, x, x + 5, -4, 0));
  for (let y = BASE.y + 12; y < Y - 4; y += 22) tr.push(onX(X, y, y + 5, -4, 0));
  wells.push(k.sideSeam(BASE, -9, P, 3));
  out.push(S(k.slabOf(BASE, BZ, -BZ, P, 3, 0), { tone: "hi", crease: "mid", inner: sect("arr-ox", tr.join("")) + L(tr.join(""), { tone: "faint" }) + L(wells.join(""), { tone: "faint" }) }));
  return out.join("");
}

// ---------- the mat ----------
// oxide floor under every cell
{
  const b = boxOf(MX0, MY0, MX1, MY1, 0, Z0);
  put("mat", b, "mid", { crease: "mid" });
}
// the oxide that still buries wordlines and bitlines under the forest, with the wordlines in
// section on its right face and the bitlines in section on its front face
{
  const b = boxOf(MX0, MY0, MX1, CUT, Z0, ZB1);
  const w = [];
  for (let c = ISLANDS[0] - 30; c > MY0 + 6; c -= 30) for (const [a, z] of WL_OFF) w.push(onX(MX1, c + a, c + z, Z0, ZW));
  const v = Array.from({ length: NB }, (_, i) => onY(CUT, bx(i) - BW, bx(i) + BW, ZB0, ZB1)).join("");
  put("mat", b, "mid", { crease: "lo", inner: sect("arr-cu", w.join("") + v) });
}
// the plate electrode that fills the space between the capacitors, still in place at the back
{
  const b = boxOf(MX0, MY0, MX1, PLATE_Y, ZB1, ZC + 4);
  const sec = [], rim = [];
  for (const y of [-78.5, -93.5]) { sec.push(onX(MX1, y - R, y + R, ZB1, ZC)); rim.push(onX(MX1, y - R + 1.3, y + R - 1.3, ZB1 + 1.5, ZC)); }
  put("mat", b, "hi", { crease: "mid", inner: sect("arr-cu", sec.join("")) + L(sec.join("") + rim.join(""), { tone: "lo" }) + L(poly([[MX0, PLATE_Y, ZC], [MX1, PLATE_Y, ZC], [MX1, MY0, ZC]]), { tone: "faint" }) });
  // metal straps on top: main wordlines, on their vias
  for (let n = 0; n < 4; n++) {
    const y = MY0 + 4 + n * 8.6;
    const s = boxOf(MX0, y, MX1, y + 4.4, b.z1, b.z1 + 2.6);
    const vias = Array.from({ length: 8 }, (_, i) => at([MX0 + 14 + i * 23 + (n % 2) * 11, y + 2.2, s.z1]));
    put("mat", s, "mid", { crease: "lo", className: METAL }, D(vias, { size: 0.8, tone: "mid" }));
  }
}
// one capacitor: a deep cup, its two support rings, the dielectric ring on top
function capacitor(ids, x, y, z0, z1, tone, extra = "") {
  const rings = [0.36, 0.7].map((t) => k.sideArc(x, y, R, z0 + (z1 - z0) * t, P, 14)).join("");
  const svg = S(k.cylinder(x, y, R, z0, z1 - z0, P, 22), { tone, crease: "mid", className: "arr-cup", inner: L(rings, { tone: "lo" }) }) + sect("arr-ox", k.ring(x, y, R - 1.5, z1, P, 16)) + L(k.ring(x, y, R - 1.5, z1, P, 16), { tone: "lo" });
  items.push({ box: boxOf(x - R, y - R, x + R, y + R, z0, z1), svg: wrap(ids, svg + extra) });
}
ROWS.forEach((y, r) => { for (let i = 0; i < NB; i++) capacitor("mat", capX(i, r), y, ZB1, ZC, "mid"); });
for (let i = 0; i < NB; i++) {
  const x = capX(i, 4);
  capacitor("capacitor", x, OPEN_Y, ZB1, ZC, "hi", glow("arr-cap", k.cylinder(x, OPEN_Y, R, ZB1, ZC - ZB1, P, 22).fill, `data-bit="${BITS[i]}"`));
}

// the terrace: islands, wordlines, contacts
const isX = (i, c, y) => bx(i) - 0.4 * (y - c); // axis of a slanted island
function islandPart(ids, i, c, y0, y1, tone) {
  const h = 2.5;
  bar(ids, [[isX(i, c, y0) - h, y0], [isX(i, c, y0) + h, y0], [isX(i, c, y1) + h, y1], [isX(i, c, y1) - h, y1]], Z0, ZI, tone);
}
ISLANDS.forEach((c, n) => {
  for (let i = 0; i < NB; i++) {
    const open = n === 0;
    islandPart(open ? "access-transistor" : "mat", i, c, c - 13, c + WL_OFF[0][0], open ? "hi" : "mid");
    islandPart(open ? "access-transistor" : "mat", i, c, c + WL_OFF[0][1], c + WL_OFF[1][0], open ? "hi" : "mid");
    islandPart("mat", i, c, c + WL_OFF[1][1], c + 13, "mid");
    // contacts: up to the bitline in the middle, up to the capacitor at the ends
    put(open ? "access-transistor" : "mat", boxOf(bx(i) - 1.2, c - 1.4, bx(i) + 1.2, c + 1.4, ZI, ZB0), "mid", { crease: "none" });
    const stem = (ids, y, z1) => items.push({ box: boxOf(isX(i, c, y) - 1.7, y - 1.7, isX(i, c, y) + 1.7, y + 1.7, ZI, z1), svg: card(ids, S(k.cylinder(isX(i, c, y), y, 1.7, ZI, z1 - ZI, P, 14), { tone: "mid", crease: "lo" })) });
    if (open) stem("capacitor", c - 9.5, ZB1);
    else stem("mat", c - 10.5, ZI + 1.6);
    stem("mat", c + 10.5, ZI + 1.6);
  }
});
// wordlines, from the drivers to the far edge of the mat, and their drivers
const DX0 = -117, DX1 = -96;
const wlY = [];
for (const c of [-86, -56, -26, ...ISLANDS]) for (const [a, b] of WL_OFF) wlY.push([c + a, c + b]);
const OPEN_WL = [ISLANDS[0] + WL_OFF[0][0], ISLANDS[0] + WL_OFF[0][1]];
put("", boxOf(DX0, MY0, DX1, MY1, 0, 2), "mid", { crease: "lo" });
wlY.forEach(([y0, y1], n) => {
  const open = y0 === OPEN_WL[0];
  const ids = open ? "wordline" : "";
  const buried = y1 < CUT;
  const tone = open ? "hi" : "mid";
  const wl = boxOf(DX1 - 2, y0 + 0.4, buried ? MX0 : MX1, y1 - 0.4, Z0, ZW);
  put(ids, wl, tone, { crease: open ? "mid" : "lo", className: METAL }, open ? glow("arr-wl", topOf(wl)) : "");
  // the driver: a wide PMOS and an NMOS on their pad, under one gate
  const d = boxOf(DX0 + 2, y0 - 1.6, DX1 - 2, y1 + 1.6, 2, 6);
  put(ids, d, tone, { r: 0.6, crease: "lo" });
  put(ids, boxOf(DX0 + 4, y0 - 0.4, DX0 + 12, y1 + 0.4, 6, 9), tone, { crease: "lo" }, open ? glow("arr-drv", topOf(boxOf(DX0 + 4, y0 - 0.4, DX0 + 12, y1 + 0.4, 6, 9))) : "");
  put(ids, boxOf(DX0 + 14, y0 + 0.2, DX0 + 18, y1 - 0.2, 6, 8), tone, { crease: "lo" });
});
// the gates of the open row: the wordline thickens over each island
for (let i = 0; i < NB; i++) {
  const x = isX(i, ISLANDS[0], (OPEN_WL[0] + OPEN_WL[1]) / 2);
  const g = boxOf(x - 2.9, OPEN_WL[0], x + 2.9, OPEN_WL[1], Z0, ZW + 1.4);
  put("access-transistor wordline", g, "hi", { crease: "mid" }, glow("arr-gate", topOf(g), `data-x="${((x - DX0) / (MX1 - DX0)).toFixed(3)}"`));
}

// ---------- bitlines ----------
for (let i = 0; i < NB; i++) {
  const even = i % 2 === 0;
  // cut in two where it passes between a capacitor contact and the open wordline: the three
  // interlock, so no single drawing order would be right
  const cut = OPEN_WL[0], x0 = bx(i) - BW, x1 = bx(i) + BW;
  const far = boxOf(x0, CUT, x1, cut, ZB0, ZB1), near = boxOf(x0, cut, x1, even ? SY0 + 4.5 : MY1, ZB0, ZB1);
  const lit = (b) => glow("arr-bl", topOf(b), `data-bit="${BITS[i]}"`);
  put("bitline", far, "hi", { crease: "lo", className: METAL }, lit(far));
  const body = k.slabOf({ x: x0, y: near.y0, w: x1 - x0, d: near.y1 - near.y0, r: 0 }, ZB0, ZB1 - ZB0, P, 1);
  body.outline = poly([[x0, cut, ZB1], [x0, near.y1, ZB1], [x0, near.y1, ZB0], [x1, near.y1, ZB0], [x1, cut, ZB0]]);
  items.push({ box: near, svg: card("bitline", S(body, { tone: "hi", crease: "lo", className: METAL }) + lit(near)) });
  // the same column in the next mat: the reference of the amplifier
  const n = boxOf(bx(i) - BW, even ? SY1 - 4.5 : NY0, bx(i) + BW, NY1, ZB0, ZB1);
  put("bitline", n, "hi", { crease: "lo", className: METAL }, glow("arr-ref", topOf(n), even ? 'data-amp=""' : ""));
}

// ---------- the strip: precharge, amplifiers, row buffer, data lines ----------
// precharge: two rails along the strip, and a switch under each bitline
const PC = { y0: 50.5, y1: 59.5 };
put("precharge", boxOf(MX0, PC.y0 - 1, MX1, PC.y1 + 0.5, 0, 1.6), "mid", { crease: "lo" });
for (const y of [PC.y0, PC.y1 - 2]) put("precharge", boxOf(MX0, y, MX1, y + 1.8, 1.6, 4.4), "hi", { crease: "lo" }, glow("arr-eq", topOf(boxOf(MX0, y, MX1, y + 1.8, 1.6, 4.4))));
for (const i of AMPS) {
  put("precharge", boxOf(bx(i) - 5, PC.y0 - 0.4, bx(i) + 5, PC.y1, 1.6, 7.4), "hi", { r: 0.8, crease: "mid" },
    L(poly([[bx(i) - 5, 55, 7.4], [bx(i) + 5, 55, 7.4]]), { tone: "lo" }));
  put("precharge", boxOf(bx(i) - 1.3, 53.7, bx(i) + 1.3, 56.3, 7.4, ZB0), "mid", { crease: "none" });
}
// the row buffer: the tray that carries every amplifier of the row
put("row-buffer", boxOf(MX0, SY0 - 1.5, MX1 + 2, SY1 + 1.5, 0, 3), "hi", { crease: "mid", r: 1 });
const AH = 6.4, AT = AH + 3.6;
for (const i of AMPS) {
  const x = bx(i), ids = "sense-amplifier row-buffer";
  put(ids, boxOf(x - 8.6, SY0, x + 8.6, SY1, 3, AH), "hi", { r: 1, crease: "mid" });
  // the two nodes: posts that carry the two bitlines, back and front
  const post = (y0, y1, node) => {
    const b = boxOf(x - 2.4, y0, x + 2.4, y1, AH, ZB0);
    put(ids, b, "mid", { crease: "lo" });
  };
  post(SY0 + 0.6, SY0 + 4.6, "a");
  post(SY1 - 4.6, SY1 - 0.6, "b");
  // two inverters: a pair of transistors on each side
  for (const [sx, node] of [[-1, "a"], [1, "b"]]) {
    for (const y of [SY0 + 6.6, SY1 - 11.6]) {
      const t = boxOf(x + sx * 5.6 - 2.2, y, x + sx * 5.6 + 2.2, y + 5, AH, AH + 1.3);
      put(ids, t, "hi", { crease: "lo" }, L(poly([[t.x0, y + 2.5, t.z1], [t.x1, y + 2.5, t.z1]]), { tone: "lo" }) + glow("arr-latch", topOf(t), `data-node="${node}" data-bit="${BITS[i]}"`));
    }
  }
  // the loop: two straps that cross, one above the other
  const ya = SY0 + 7.6, yb = SY1 - 7.6, w = 1.5;
  const e = 6.4, z1 = AH + 1.3;
  bar(ids, [[x - e, ya], [x - e, ya + 2 * w], [x + e, yb], [x + e, yb - 2 * w]], z1, z1 + 1, "mid", METAL);
  bar(ids, [[x + e, ya], [x + e, ya + 2 * w], [x - e, yb], [x - e, yb - 2 * w]], z1 + 1, AT, "hi", METAL);
}
// local data lines in front of the amplifiers, out to the data bus of the bank
const IOY = [91, 94.6];
const BUS = { x0: 108, x1: 127 };
for (const y of IOY) put("latency-bandwidth", boxOf(MX0, y, BUS.x0, y + 2, 0, 4.4), "hi", { crease: "lo" }, glow("arr-io", topOf(boxOf(MX0, y, BUS.x0, y + 2, 0, 4.4))));
put("latency-bandwidth", boxOf(BUS.x0, BASE.y + 1, BUS.x1, BASE.y + BASE.d - 1, 0, 1.6), "mid", { crease: "lo" });
for (let n = 0; n < 4; n++) {
  const x = BUS.x0 + 2.4 + n * 4.2;
  const b = boxOf(x, BASE.y + 1, x + 2.6, BASE.y + BASE.d - 1, 1.6, 4.4);
  put("latency-bandwidth", b, "hi", { crease: "lo", className: METAL }, glow("arr-io", topOf(b)));
}
// the switch where the local lines join the bus
put("latency-bandwidth", boxOf(BUS.x0 + 0.6, 88, BUS.x1 - 0.8, 99.6, 4.4, 8), "hi", { r: 1, crease: "mid", bevel: 0.6 },
  D([[BUS.x0 + 3, 90.5], [BUS.x1 - 3, 90.5], [BUS.x0 + 3, 97], [BUS.x1 - 3, 97]].map(([x, y]) => at([x, y, 8])), { size: 0.7 }));

// the corner block: the delay chain that times the row (activate, sense, precharge)
const TB = boxOf(DX0, 50, DX1, 97, 0, 3);
put("timings", TB, "hi", { crease: "mid", r: 1 });
for (let n = 0; n < 7; n++) {
  const y = TB.y0 + 2.5 + n * 6.2;
  put("timings", boxOf(DX0 + 2.5, y, DX0 + 11, y + 4.2, 3, 7.5), "hi", { crease: "mid" }, glow("arr-delay", topOf(boxOf(DX0 + 2.5, y, DX0 + 11, y + 4.2, 3, 7.5)), `data-n="${n}"`));
  put("timings", boxOf(DX0 + 13, y + 0.6, DX0 + 18.4, y + 3.6, 3, 5.4), "mid", { crease: "lo" });
}

// ---------- the slice of the next mat, peeled down to its bitlines ----------
put("", boxOf(MX0, NY0, MX1, NY1, 0, Z0), "mid", { crease: "mid" });
{
  const c = 108.5;
  for (let i = 0; i < NB; i++) {
    islandPart("", i, c, NY0 + 0.6, c + WL_OFF[0][0], "mid");
    islandPart("", i, c, c + WL_OFF[0][1], c + WL_OFF[1][0], "mid");
    islandPart("", i, c, c + WL_OFF[1][1], NY1 - 0.3, "mid");
    put("", boxOf(bx(i) - 1.2, c - 1.4, bx(i) + 1.2, c + 1.4, ZI, ZB0), "mid", { crease: "none" });
  }
  put("", boxOf(DX0, NY0, DX1, NY1, 0, 2), "mid", { crease: "lo" });
  for (const [a, b] of WL_OFF) {
    put("", boxOf(DX0 + 2, c + a - 1.6, DX1 - 2, c + b + 1.6, 2, 6), "mid", { r: 0.6, crease: "lo" });
    put("", boxOf(DX0 + 4, c + a - 0.4, DX0 + 12, c + b + 0.4, 6, 9), "mid", { crease: "lo" });
    put("", boxOf(DX0 + 14, c + a + 0.2, DX0 + 18, c + b - 0.2, 6, 8), "mid", { crease: "lo" });
  }
  for (const [a, b] of WL_OFF) put("", boxOf(DX1 - 2, c + a + 0.4, MX1, c + b - 0.4, Z0, ZW), "mid", { crease: "lo", className: METAL });
}

// ---------- signal paths ----------
const I = 8, X = bx(I), CX = capX(I, 4), C0 = ISLANDS[0];
const wy = (OPEN_WL[0] + OPEN_WL[1]) / 2;
const paths = {
  r16: [[DX0 + 7, 54, 7.5], [DX1, 58.4, 4.4], [X - 5, 58.4, 4.4], [X, 55, 7.4], [X, 55, ZB1], [X, 6, ZB1]],
  r17: [[DX0 + 8, wy, 9], [DX1, wy, ZW], [MX1, wy, ZW]],
  r18: [[CX, OPEN_Y, ZC], [CX, OPEN_Y, ZB1], [isX(I, C0, C0 - 9.5), C0 - 9.5, ZI], [X, C0, ZI], [X, C0, ZB1], [X, SY0 + 2.6, ZB1], [X, SY0 + 2.6, AH]],
  r19: [[X, SY0 + 2.6, ZB1], [X + 5.6, SY0 + 9, AT], [X - 5.6, SY1 - 9, AT], [X, SY1 - 2.6, ZB1], [X + 5.6, SY1 - 9, AT], [X - 5.6, SY0 + 9, AT], [X, SY0 + 2.6, ZB1], [X, C0, ZB1], [CX, OPEN_Y, ZB1], [CX, OPEN_Y, ZC]],
  r20: [[X, 75.5, AT], [X, 92, 4.4], [BUS.x0 + 8, 92, 8], [BUS.x0 + 8, BASE.y + 1, 4.4]],
};

const A = (id) => ({
  mat: [-20, -92, ZC + 6.6],
  bitline: [bx(3), 28, ZB1],
  precharge: [bx(12), 55, 7.4],
  wordline: [DX0 + 8, wy, 9],
  "access-transistor": [isX(11, C0, wy), wy, ZW + 1.4],
  capacitor: [capX(12, 4), OPEN_Y, ZC],
  "sense-amplifier": [bx(4), 75.5, AT],
  "row-buffer": [MX1, SY1 + 1, 3],
  timings: [DX0 + 7, 78, 7.5],
  "latency-bandwidth": [BUS.x0 + 9, -45, 4.4],
})[id];
const anchors = Object.fromEntries(["mat", "bitline", "precharge", "wordline", "access-transistor", "capacitor", "sense-amplifier", "row-buffer", "timings", "latency-bandwidth"].map((id) => [id, A(id)]));

console.log(`parts: ${items.length}`);
J.write({
  file: "array",
  fig: "Fig 4",
  title: "Dans une banque, la matrice",
  label:
    "Un morceau découpé dans une puce de DRAM, ouvert en gradins. Au fond, la forêt des condensateurs, de fins piliers en quinconce, dont les derniers rangs sont encore pris dans leur électrode commune. Devant le premier rang, l'isolant est retiré : les lignes de mot courent dans un sens, les lignes de bit dans l'autre, au-dessus, et de petits îlots de silicium obliques forment les transistors d'accès. Plus près, une bande porte la précharge et neuf amplificateurs de lecture, chacun fait de deux inverseurs croisés, puis commence la sous-matrice voisine. À gauche, les pilotes des lignes de mot et le bloc de temporisation ; à droite, les fils de données qui sortent de la banque.",
  caption:
    "Coin de carreau, ouvert couche par couche : 17 colonnes dessinées sur un millier. Une ligne de bit sur deux aboutit à cette bande d'amplificateurs, les autres à la bande opposée ; chaque amplificateur compare sa ligne à celle du carreau d'en face. Les condensateurs réels sont bien plus élancés.",
  body: [chunk(), paint(items)],
  paths,
  readouts: {
    r16: "colonnes à mi-tension, par paires",
    r17: "8 192 transistors ouverts",
    r18: "écart ≈ 50 à 150 mV",
    r19: "8 192 bits retenus = 1 Ko",
    r20: "ligne ouverte ≈ 19 ns · sinon ≈ 51 ns",
  },
  holds: { r16: 1.4, r17: 1.6, r18: 1.6, r19: 1.8, r20: 1.4 },
  anchors,
  en: {
    title: "In a bank, the array",
    label:
      "A chunk cut out of a DRAM chip, opened in terraces. At the back, the forest of capacitors, thin staggered pillars, the last rows still cast in their common electrode. In front of the first row the insulator is gone: wordlines run one way, bitlines the other way above them, and small slanted silicon islands form the access transistors. Closer, a strip carries the precharge and nine sense amplifiers, each made of two crossed inverters, then the neighbouring subarray begins. On the left, the wordline drivers and the timing block; on the right, the data wires that leave the bank.",
    caption:
      "Corner of an array tile, opened layer by layer: 17 columns drawn out of about a thousand. Every other bitline ends at this strip of amplifiers, the rest at the opposite strip; each amplifier compares its line with the one of the tile across from it. Real capacitors are far more slender.",
    readouts: {
      r16: "columns at half voltage, in pairs",
      r17: "8,192 transistors open",
      r18: "shift ≈ 50 to 150 mV",
      r19: "8,192 bits held = 1 KB",
      r20: "open row ≈ 19 ns · otherwise ≈ 51 ns",
    },
  },
  extraLive: `
const all = (c) => [...svg.querySelectorAll(c)];
const G = { bl: all('.arr-bl'), ref: all('.arr-ref'), cap: all('.arr-cap'), wl: all('.arr-wl, .arr-drv'), gate: all('.arr-gate'), eq: all('.arr-eq'), latch: all('.arr-latch'), io: all('.arr-io'), delay: all('.arr-delay') };
const set = (list, f) => list.forEach((el, i) => { const v = typeof f === 'function' ? f(el, i) : f; el.style.opacity = v.toFixed(2); });
const ease = (t) => { t = Math.min(1, Math.max(0, t)); return t * t * (3 - 2 * t); };
const bit = (el) => el.dataset.bit === '1';
const HALF = 0.34;
function phaseShow() { Object.values(G).forEach((l) => set(l, 0)); }
// the glow of a bitline is its voltage: none = 0, HALF = half voltage, full = 1
function phaseFrame({ index, d, total, calm }) {
  const p = calm ? 1 : Math.min(1, d / (total || 1));
  if (index === 0) {
    // every column settles at the same half voltage, whatever it held before
    const t = ease((p - 0.35) / 0.5);
    set(G.eq, 0.7 * ease(p / 0.3));
    set(G.bl, (el) => (bit(el) ? 0.85 : 0) * (1 - t) + HALF * t);
    set(G.ref, (el, i) => (i % 2 ? 0.85 : 0) * (1 - t) + HALF * t);
  } else if (index === 1) {
    // the wordline rises, then the gates open along it
    set(G.wl, 0.8 * ease(p / 0.25));
    set(G.gate, (el) => 0.95 * ease((p - Number(el.dataset.x) + 0.05) / 0.1));
  } else if (index === 2) {
    // the charge leaves the cells that held a 1; the columns move a little, up or down
    const t = ease((p - 0.15) / 0.6);
    set(G.cap, (el) => (bit(el) ? 0.6 - 0.38 * t : 0.22 * t));
    set(G.bl, (el) => HALF + (bit(el) ? 0.16 : -0.16) * t);
    set(G.ref, HALF);
  } else if (index === 3) {
    // the loop tips: one side to the maximum, the other to 0, and the cells are written back
    const t = ease((p - 0.1) / 0.45);
    set(G.bl, (el) => (bit(el) ? HALF + 0.16 + 0.45 * t : (HALF - 0.16) * (1 - t)));
    set(G.ref, (el, i) => (el.dataset.amp === undefined ? HALF : HALF * (1 - t)));
    set(G.latch, (el) => ((el.dataset.node === 'a') === bit(el) ? 0.9 * t : 0));
    set(G.cap, (el) => (bit(el) ? 0.22 + 0.38 * ease((p - 0.6) / 0.4) : 0.22 * (1 - ease((p - 0.6) / 0.4))));
  } else {
    // the values stay latched; they leave by the data lines while the delays run
    set(G.latch, (el) => ((el.dataset.node === 'a') === bit(el) ? 0.9 : 0));
    set(G.wl, 0.5); // the row is still open
    set(G.io, 0.5 * ease((p - 0.15) / 0.4));
    set(G.delay, (el) => 0.85 * ease(p * 8 - Number(el.dataset.n)));
  }
}
`,
  extraCss: `<style>
.arr-cu{fill:var(--anatomy-lo);stroke:none;opacity:.75}
.arr-ox{fill:var(--anatomy-shade-0);stroke:none}
.arr-glow{fill:var(--anatomy-lit);stroke:none;opacity:0;pointer-events:none}
.arr-metal>.iso-top{fill:var(--anatomy-lo)}
.arr-cup>.iso-top{fill:var(--anatomy-mid)}
.hwf-card:not([data-on]) .arr-cup>.iso-shade[data-shade="0"]{fill:var(--anatomy-shade-1)}
.hwf-card:not([data-on]) .arr-cup>.iso-shade[data-shade="1"]{fill:var(--anatomy-shade-3)}
.hwf-card:not([data-on]) .arr-cup>.iso-shade[data-shade="2"]{fill:var(--anatomy-top)}
.hwf-card:not([data-on]) .arr-cup>.iso-shade[data-shade="3"]{fill:var(--anatomy-faint)}
.arr-cap{mix-blend-mode:screen}
</style>`,
});
