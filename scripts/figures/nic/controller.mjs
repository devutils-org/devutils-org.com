// Phase « Dans le contrôleur Ethernet » (n10–n14) of the network card page journey, drawn with
// the anatomy skill, framed by ../journey.mjs.
// The object: a flip-chip BGA package with its lid off. A substrate on solder balls, a metal
// stiffener ring, decoupling capacitors, and in the window the die, whose floorplan is modelled in
// relief. The packet crosses it from left to right: SerDes, FEC, PCS (64b/66b), the packet bus with
// the frame laid on it, the MAC, the address filter, the checksum adders and the parser reading the
// bus from behind, the RSS hash and table, the RX FIFO in front, then DMA and the 8 PCIe lanes.
// Counts that are true: 66 cells in the line-code block (2 raised), 528 symbols in the FEC
// codeword (14 of parity, raised), a 58-stage descrambler tapped at 39 and 58, 2 × 32 CRC bits,
// 14 / 20 / 32 header bytes in the three parser stages, 128 RSS entries, 8 PCIe lanes.
import { journey } from "../journey.mjs";

// ---------- world: the die's top is z = 0 ----------
const DIE = { x: -160, y: -100, w: 320, d: 200, r: 2 };
const RIN = { x: -176, y: -116, w: 352, d: 232, r: 5 }; // window of the stiffener ring
const ROUT = { x: -189, y: -129, w: 378, d: 258, r: 8 };
const SUB = { x: -194, y: -134, w: 388, d: 268, r: 6 };
const ZS = -10, ZB = -21; // top and bottom of the substrate

const J = await journey({
  page: "nic",
  phase: "controller",
  fit: [
    [SUB.x, SUB.y, ZS], [SUB.x + SUB.w, SUB.y, ZS], [SUB.x, SUB.y + SUB.d, -31], [SUB.x + SUB.w, SUB.y + SUB.d, -31], [SUB.x, SUB.y, 4],
  ],
  azimuth: 49,
  elevation: 41,
  height: 520,
  pad: 12,
});
const { k, P, at, S, L, D, poly, card } = J;
const dep = (x, y, z = 0) => k.depthOf([x, y, z], P);

// ---------- helpers ----------
const box = (x0, y0, x1, y1, z0, z1) => ({ x0, y0, x1, y1, z0, z1 });
const planOf = (b, r = 0.4) => ({ x: b.x0, y: b.y0, w: b.x1 - b.x0, d: b.y1 - b.y0, r });
const slab = (b, tone = "mid", { r = 0.4, steps = 2, bevel = 0, crease = "faint", inner = "" } = {}) =>
  S(k.slabOf(planOf(b, r), b.z0, b.z1 - b.z0, P, steps, bevel), { tone, crease, inner });
const rect = (x0, y0, x1, y1, z) => poly([[x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z]], true);
const seg = (x0, y0, x1, y1, z) => poly([[x0, y0, z], [x1, y1, z]]);
const tex = (d, cls = "") => `<path class="nc-tex ${cls}" d="${d}"/>`;
const oct = (cx, cy, r, z) => poly(Array.from({ length: 8 }, (_, i) => { const a = Math.PI / 8 + (i * Math.PI) / 4; return [cx + r * Math.cos(a), cy + r * Math.sin(a), z]; }), true);
// a planar spiral inductor: octagonal turns, as on every LC oscillator
function coil(cx, cy, r, turns, z) {
  const pts = [];
  for (let i = 0; i <= turns * 8; i++) { const a = Math.PI / 8 + (i * Math.PI) / 4, q = r - (i / (turns * 8)) * r * 0.62; pts.push([cx + q * Math.cos(a), cy + q * Math.sin(a), z]); }
  return poly(pts);
}
// overlays flashed by the hooks: `t` = when (0–1 of the pulse's way), `o` = how bright
const FLASH = [];
function flash(step, t, x0, y0, x1, y1, z, o = 0.6, cls = "") {
  FLASH.push({ step, t, o });
  return `<path class="nc-flash ${cls}" data-flash="${FLASH.length - 1}" d="${rect(x0, y0, x1, y1, z)}"/>`;
}

// painter: disjoint boxes, ordered by separating planes
function paint(items) {
  const n = items.length;
  const scr = items.map(({ box: b }) => {
    const pts = [];
    for (const x of [b.x0, b.x1]) for (const y of [b.y0, b.y1]) for (const z of [b.z0, b.z1]) pts.push(at([x, y, z]));
    const X = pts.map((p) => p[0]), Y = pts.map((p) => p[1]);
    return [Math.min(...X), Math.max(...X), Math.min(...Y), Math.max(...Y)];
  });
  const key = items.map(({ box: b }) => dep((b.x0 + b.x1) / 2, (b.y0 + b.y1) / 2, (b.z0 + b.z1) / 2));
  const behind = (a, b) => a.x1 <= b.x0 + 1e-6 || a.y1 <= b.y0 + 1e-6 || a.z1 <= b.z0 + 1e-6;
  const after = items.map(() => []), indeg = new Array(n).fill(0);
  for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) {
    const a = scr[i], b = scr[j];
    if (a[1] < b[0] || b[1] < a[0] || a[3] < b[2] || b[3] < a[2]) continue;
    const ij = behind(items[i].box, items[j].box), ji = behind(items[j].box, items[i].box);
    if (ij && ji) continue;
    if (!ij && !ji) throw new Error(`parts ${i} and ${j} overlap: ${JSON.stringify([items[i].box, items[j].box])}`);
    if (ij) { after[i].push(j); indeg[j]++; } else { after[j].push(i); indeg[i]++; }
  }
  const done = new Array(n).fill(false), out = [];
  for (let c = 0; c < n; c++) {
    let best = -1;
    for (let i = 0; i < n; i++) if (!done[i] && !indeg[i] && (best < 0 || key[i] < key[best])) best = i;
    if (best < 0) throw new Error("painter cycle");
    done[best] = true; out.push(items[best].svg);
    for (const j of after[best]) indeg[j]--;
  }
  return out.join("");
}

// ---------- the package ----------
function pack() {
  const out = [`<path class="iso-halo" d="${k.haloOf(SUB, -31, 21, P)}"/>`];
  // solder balls: the two rows that show under the front edges
  const balls = [];
  const nx = 27, ny = 18;
  for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) if (i > nx - 3 || j > ny - 3) balls.push([SUB.x + 6 + (i * (SUB.w - 12)) / (nx - 1), SUB.y + 6 + (j * (SUB.d - 12)) / (ny - 1)]);
  balls.sort((a, b) => dep(...a) - dep(...b));
  const rb = 5.2 * P.scale, circle = (cx, cy, r) => `M${(cx - r).toFixed(1)} ${cy.toFixed(1)}a${r.toFixed(1)} ${r.toFixed(1)} 0 1 0 ${(2 * r).toFixed(1)} 0a${r.toFixed(1)} ${r.toFixed(1)} 0 1 0 ${(-2 * r).toFixed(1)} 0Z`;
  out.push(balls.map(([x, y]) => {
    const [cx, cy] = at([x, y, -25.6]);
    return `<path class="iso-shade" data-shade="1" d="${circle(cx, cy, rb)}"/><path class="nc-tex" d="${circle(cx - rb * 0.18, cy + rb * 0.1, rb * 0.62)}"/><path class="nc-tex nc-metal" d="${circle(cx - rb * 0.3, cy + rb * 0.2, rb * 0.26)}"/>` + L(circle(cx, cy, rb), { tone: "mid" });
  }).join(""));
  // the substrate: copper layers show as seams on its edge
  const seams = [-12.6, -14.6, -16.6, -18.8].map((z) => k.sideSeam(SUB, z, P, 4)).join("");
  out.push(`<g class="nc-sub">${S(k.slabOf(SUB, ZB, ZS - ZB, P, 4, 1), { tone: "hi", crease: "lo", inner: L(seams, { tone: "lo" }) })}</g>`);
  return out.join("");
}
// floor of the window: fan-out traces, then the ring in two halves around the die
function windowFloor() {
  const t = [];
  // differential pairs from the two SerDes lanes, 8 PCIe pairs on the other side
  for (const y of [-78, -73, -52, -47, 32, 37, 58, 63]) t.push(seg(RIN.x, y, DIE.x, y, ZS));
  for (let i = 0; i < 8; i++) for (const o of [-4, 4]) { const y = LANE(i) + o; t.push(seg(DIE.x + DIE.w, y, RIN.x + RIN.w, y, ZS)); }
  return L(t.join(""), { tone: "mid" });
}
const LANE = (i) => -84.5 + i * 24.15; // centre of PCIe lane i
const CAPS = [];
for (const x of [-140, -122, -104, -60, -42, -24, 20, 38, 56, 100, 118, 136]) for (const y of [-108.5, 108.5]) CAPS.push([x, y]);
function caps(back) {
  return CAPS.filter(([, y]) => (y < 0) === back).map(([x, y]) => {
    const b = box(x - 5, y - 2.6, x + 5, y + 2.6, ZS, ZS + 4);
    return `<g>${slab(b, "mid", { r: 0.5 })}${tex(rect(b.x0, b.y0, b.x0 + 2.4, b.y1, b.z1) + rect(b.x1 - 2.4, b.y0, b.x1, b.y1, b.z1), "nc-metal")}</g>`;
  }).join("");
}
function ring() {
  // four bars mitred at the corners; back pair before the die, front pair after
  const zr = ZS, h = 7, o = ROUT, i = RIN;
  const O = k.ringOf(o, 6), I = k.ringOf(i, 6);
  // the visible outer sides and top come from one outer slab with its window cut out of the fill
  const top = (z) => k.pathOf(O.map(([x, y]) => at([x, y, z])), true) + k.pathOf([...I].reverse().map(([x, y]) => at([x, y, z])), true);
  const slabO = k.slabOf(o, zr, h, P, 6, 0);
  const inner = [
    // inner walls facing the viewer: back (−y) and left (−x)
    `<path class="iso-shade" data-shade="3" d="${poly([[i.x, i.y, zr], [i.x + i.w, i.y, zr], [i.x + i.w, i.y, zr + h], [i.x, i.y, zr + h]], true)}"/>`,
    `<path class="iso-shade" data-shade="1" d="${poly([[i.x, i.y, zr], [i.x, i.y + i.d, zr], [i.x, i.y + i.d, zr + h], [i.x, i.y, zr + h]], true)}"/>`,
  ].join("");
  const holes = k.corners({ x: (o.x + i.x) / 2, y: (o.y + i.y) / 2, w: (o.w + i.w) / 2, d: (o.d + i.d) / 2, r: 0 }, 1.5);
  return {
    back: card("ethernet-controller", inner),
    front: card("ethernet-controller", [
      `<g class="nc-ring">`,
      slabO.shades.map((d, n) => (d ? `<path class="iso-shade" data-shade="${n}" d="${d}"/>` : "")).join(""),
      `<path class="iso-top" fill-rule="evenodd" d="${top(zr + h)}"/>`,
      L(k.ringSeam(O, zr + h, P), { tone: "mid" }),
      `<path class="iso-line iso-edge" data-tone="hi" d="${slabO.outline}"/>`,
      `<path class="iso-line iso-edge" data-tone="hi" d="${k.pathOf(I.map(([x, y]) => at([x, y, zr + h])), true)}"/>`,
      L(holes.map(([x, y]) => k.ring(x, y, 2.6, zr + h, P, 16)).join(""), { tone: "mid" }),
      `</g>`,
      // pin 1 mark on the front left corner of the ring
      tex(poly([[o.x + 16, o.y + o.d - 3, zr + h], [o.x + 27, o.y + o.d - 3, zr + h], [o.x + 16, o.y + o.d - 10, zr + h]], true), "nc-metal"),
    ].join("")),
  };
}
function die() {
  const under = { x: DIE.x - 3, y: DIE.y - 3, w: DIE.w + 6, d: DIE.d + 6, r: 4 };
  const out = [S(k.slabOf(under, ZS, 2, P, 4), { tone: "lo", crease: "none" })];
  out.push(`<g class="nc-die">${S(k.slabOf(DIE, -8, 8, P, 2, 0), { tone: "hi", crease: "mid", inner: L(k.sideSeam(DIE, -1.6, P, 2), { tone: "lo" }) })}</g>`);
  out.push(L(k.planOutline(k.insetPlan(DIE, 1.6), 0, P, 2), { tone: "mid" })); // seal ring
  return out.join("");
}

// ---------- the floorplan ----------
const items = [];
const put = (b, ids, cls, svg) => items.push({ box: b, svg: ids ? card(ids, `<g class="${cls}">${svg}</g>`) : `<g class="${cls}">${svg}</g>` });
// small raised cells standing on a block's top, drawn far to near
function cells(list) {
  return `<g class="nc-cells">` + [...list].sort((a, b) => dep((a.x0 + a.x1) / 2, (a.y0 + a.y1) / 2) - dep((b.x0 + b.x1) / 2, (b.y0 + b.y1) / 2)).map((b) => slab(b, b.tone ?? "mid", { r: 0.15, steps: 1, crease: "none" }) + (b.over ?? "")).join("") + "</g>";
}
// a bus: a low bright strip on the die
const strip = (x0, y0, x1, y1, ids) => put(box(x0, y0, x1, y1, 0, 1.4), ids, "nc-bus", slab(box(x0, y0, x1, y1, 0, 1.4), "hi", { r: 0.2, crease: "none" }));

// --- SerDes: two receive/transmit lanes, their shared PLL between them
function lane(y0) {
  const b = box(-156, y0, -122, y0 + 60, 0, 5), z = b.z1;
  const taps = [0, 1, 2, 3, 4].map((i) => box(-150 + i * 5, y0 + 46 + 0, -147 + i * 5, y0 + 54 - i * 1.3, z, z + 2.4 - i * 0.3)); // DFE taps, weaker and weaker
  put({ ...b, z1: z + 3 }, "serdes", "nc-ana", slab(b, "hi", { bevel: 0.6 }) +
    L(coil(-147, y0 + 14, 7, 2.4, z) + coil(-147, y0 + 33, 7, 2.4, z), { tone: "hi" }) +
    L(rect(-136, y0 + 5, -126, y0 + 40, z), { tone: "mid" }) +
    tex(Array.from({ length: 9 }, (_, i) => rect(-134.5, y0 + 7 + i * 3.6, -127.5, y0 + 9 + i * 3.6, z)).join("")) +
    cells(taps));
}
lane(-96);
lane(20);
{
  const b = box(-156, -31, -122, 15, 0, 3.4);
  put(b, "serdes", "nc-ana", slab(b, "mid", { bevel: 0.5 }) + L(coil(-139, -8, 14, 3, b.z1), { tone: "hi" }) + L(oct(-139, -8, 16.4, b.z1), { tone: "lo" }));
}
{ // bias and test pads
  const b = box(-156, 85, -122, 96, 0, 2.4);
  put(b, null, "nc-logic", slab(b, "mid") + tex([0, 1, 2, 3].map((i) => rect(-152 + i * 7.4, 88, -147.4 + i * 7.4, 93, b.z1)).join(""), "nc-metal"));
}

// --- FEC: the RS(528,514) codeword, 22 × 24 symbols of 10 bits, the 14 parity symbols raised
const FEC = box(-116, -96, -74, -28, 0, 6);
const FC = { x0: -113, y0: -93, px: 36 / 22, py: 1.86 };
const fecCell = (c, r, h = 0) => box(FC.x0 + c * FC.px, FC.y0 + r * FC.py, FC.x0 + (c + 1) * FC.px, FC.y0 + (r + 1) * FC.py, FEC.z1, FEC.z1 + h);
{
  const z = FEC.z1, g = [];
  for (let c = 0; c <= 22; c++) g.push(seg(FC.x0 + c * FC.px, FC.y0, FC.x0 + c * FC.px, FC.y0 + 24 * FC.py, z));
  for (let r = 0; r <= 24; r++) g.push(seg(FC.x0, FC.y0 + r * FC.py, FC.x0 + 22 * FC.px, FC.y0 + r * FC.py, z));
  const parity = Array.from({ length: 14 }, (_, i) => ({ ...fecCell(8 + i, 23, 2.6), tone: "hi" }));
  const err = fecCell(9, 11), er = [err.x0 - 1, err.y0 - 1, err.x1 + 1, err.y1 + 1];
  const pes = Array.from({ length: 7 }, (_, i) => box(-112.6 + i * 5.3, -43, -109 + i * 5.3, -33, z, z + 2)); // key-equation solver, t = 7
  put({ ...FEC, z1: z + 3 }, "fec", "nc-code", slab(FEC, "hi", { bevel: 0.5 }) + tex(rect(FC.x0, FC.y0, FC.x0 + 22 * FC.px, FC.y0 + 24 * FC.py, z), "nc-pale") + `<path class="nc-grid" d="${g.join("")}"/>` +
    flash(0, 0.4, ...er, z, 0.95, "nc-err") + flash(0, 0.56, ...er, z, 0.95) + cells(parity) + cells(pes));
}

// --- PCS: one 66-bit block laid out as 6 × 11 cells, its 2 sync bits standing; the descrambler
const PCS = box(-116, -22, -74, 34, 0, 6);
{
  const z = PCS.z1, list = [];
  for (let r = 0; r < 11; r++) for (let c = 0; c < 6; c++) {
    const n = r * 6 + c, sync = n < 2, x = -113 + c * 6.1, y = -19 + r * 3.75;
    const b = box(x, y, x + 5.1, y + 2.9, z, z + (sync ? 6 : [1.1, 0.5][(n * 7 + (n >> 2)) % 3 ? 0 : 1]));
    list.push({ ...b, tone: sync ? "hi" : "mid", over: sync ? flash(0, 0.78, b.x0, b.y0, b.x1, b.y1, b.z1, 0.9) : "" });
  }
  const X = (i) => -113 + (i * 36) / 58;
  const reg = rect(-113, 25.5, -77, 29.5, z) + Array.from({ length: 57 }, (_, i) => seg(X(i + 1), 25.5, X(i + 1), 29.5, z)).join("");
  put({ ...PCS, z1: z + 6 }, "line-coding", "nc-code", slab(PCS, "hi", { bevel: 0.5 }) + cells(list) + `<path class="nc-grid" d="${reg}"/>` +
    L([39, 57.4].map((i) => k.ring(X(i), 31.6, 1.2, z, P, 12)).join("") + seg(X(39) + 1.2, 31.6, X(57.4) - 1.2, 31.6, z), { tone: "hi" }));
}
strip(-122, -68, -116, -60, "serdes");
strip(-99, -28, -91, -22, "fec line-coding");

// --- port 1's line logic and the transmit side: standard-cell rows, never named
function rows(b, tone = "mid", seed = 3) {
  const z = b.z1, d = [];
  for (let y = b.y0 + 2, r = 0; y < b.y1 - 2.6; y += 2.6, r++) {
    let x = b.x0 + 2, q = seed + r * 5;
    while (x < b.x1 - 3) { q = (q * 13 + 7) % 31; const w = Math.min(1.2 + (q % 5), b.x1 - 2 - x); if (q % 4) d.push(rect(x, y, x + w, y + 1.6, z)); x += w + 0.7; }
  }
  return slab(b, tone, { bevel: 0.4 }) + tex(d.join(""));
}
{ const b = box(-116, 40, -74, 96, 0, 3.6); put(b, null, "nc-logic", rows(b)); }

// --- the packet bus and the frame lying on it, first bytes to the right
const BUS = box(-74, 1.5, 60, 17, 0, 1.4), BY = 9.25, FZ = 1.4, FT = 5;
put(BUS, "frame", "nc-bus", slab(BUS, "hi", { r: 0.3 }));
const FRAME = [["fcs", -72, -65.5], ["pay", -64.5, -8], ["tcp", -7, 14], ["ip", 15, 30], ["type", 31, 35], ["src", 36, 46], ["dst", 47, 57]];
const segOf = (id) => FRAME.find((f) => f[0] === id);
FRAME.forEach(([id, x0, x1]) => {
  const b = box(x0, 4, x1, 14.5, FZ, FT + (id === "pay" ? -0.8 : id === "fcs" ? 1.2 : 0)), z = b.z1, d = [];
  const n = { fcs: 4, pay: 0, tcp: 8, ip: 5, type: 2, src: 6, dst: 6 }[id];
  for (let i = 1; i < n; i++) d.push(seg(x0 + ((x1 - x0) * i) / n, 4, x0 + ((x1 - x0) * i) / n, 14.5, z));
  if (id === "tcp" || id === "ip") for (let i = 1; i < 4; i++) d.push(seg(x0, 4 + (10.5 * i) / 4, x1, 4 + (10.5 * i) / 4, z)); // 4 bytes per word
  const t = { dst: 0.01, src: 0.04, type: 0.58, ip: 0.64, tcp: 0.7 }[id];
  put(b, "frame", id === "pay" ? "nc-pay" : "nc-head", slab(b, "hi", { r: 0.4, crease: "lo" }) +
    (id === "pay" ? tex(Array.from({ length: 27 }, (_, i) => rect(x0 + 1.6 + i * 2, 5.6, x0 + 2.6 + i * 2, 12.9, z)).join("")) : `<path class="nc-grid" d="${d.join("")}"/>`) +
    (t !== undefined ? flash(2, t, x0, 4, x1, 14.5, z, 0.6) : "") + (id === "fcs" ? flash(1, 0.95, x0, 4, x1, 14.5, z, 0.8) : ""));
});

// --- MAC: start-of-frame detector, CRC-32 XOR tree, the computed and the received sum side by side
const MAC = box(-68, -96, -26, -4, 0, 7);
const crcY = (i) => -93 + i * 2.72;
{
  const z = MAC.z1, list = [], w = [];
  // the XOR tree: 32 inputs folded to 16, 8, 4 (one row per level)
  const LV = [[-64, 16], [-57.5, 8], [-51, 4]];
  const cy = (n, i) => -92.6 + ((i + 0.5) * 86.6) / n;
  LV.forEach(([x, n], l) => {
    for (let i = 0; i < n; i++) {
      const y = cy(n, i), s = 1.5 + l * 0.5;
      list.push({ ...box(x - 1.5, y - s, x + 1.5, y + s, z, z + 1.6 + l * 0.8), tone: "mid" });
      if (l < 2) w.push(poly([[x + 1.5, y, z], [LV[l + 1][0] - 1.5, cy(n / 2, i >> 1), z]]));
      else for (const o of [-8, 0, 8]) w.push(poly([[x + 1.5, y, z], [-42, y + o, z]]));
    }
  });
  const bits = (x, seed, tone, t) => { for (let i = 0; i < 32; i++) { const h = (seed >>> i) & 1 ? 2.4 : 0.8, b = box(x, crcY(i), x + 4.4, crcY(i) + 2.1, z, z + h); list.push({ ...b, tone, over: flash(1, t + i * 0.006, b.x0, b.y0, b.x1, b.y1, b.z1, 0.55) }); } };
  bits(-42, 0xc704dd7b, "mid", 0.32);
  bits(-34, 0xc704dd7b, "hi", 0.54);
  put({ ...MAC, z1: z + 3.4 }, "mac", "nc-mac", slab(MAC, "hi", { bevel: 0.6 }) + L(w.join(""), { tone: "lo" }) + cells(list));
}
strip(-50, -4, -44, 1.5, "mac");

// --- address filter: a CAM, 12 stored addresses, one of them ours
const FIL = box(-20, -96, 12, -54, 0, 5);
{
  const z = FIL.z1, list = [];
  for (let i = 0; i < 12; i++) {
    const y = -93.4 + i * 3.1, ours = i === 7, b = box(-17, y, 4, y + 2.3, z, z + (ours ? 2.6 : 1));
    list.push({ ...b, tone: ours ? "hi" : "mid", over: `<path class="nc-grid" d="${Array.from({ length: 5 }, (_, j) => seg(-17 + (j + 1) * 3.5, y, -17 + (j + 1) * 3.5, y + 2.3, b.z1)).join("")}"/>` + (ours ? flash(2, 0.27, b.x0, b.y0, b.x1, b.y1, b.z1, 0.85) : "") });
    list.push(box(6, y + 0.4, 8.8, y + 1.9, z, z + 0.7)); // match sense amplifiers
  }
  put({ ...FIL, z1: z + 2.6 }, "mac-filter", "nc-cam", slab(FIL, "hi", { bevel: 0.5 }) + cells(list));
}
// --- checksum adders: a stepped carry-save tree, 8 → 4 → 2 → 1
const CSU = box(-20, -48, 12, -4, 0, 4);
const CST = [[-17, 8], [-9.6, 4], [-2.2, 2], [5.2, 1]];
{
  const z = CSU.z1, list = [], w = [], cy = (n, i) => -45.5 + ((i + 0.5) * 39) / n;
  CST.forEach(([x, n], l) => {
    for (let i = 0; i < n; i++) {
      const s = [1.7, 3.2, 5.4, 8][l], y = cy(n, i), b = box(x, y - s, x + 4.6, y + s, z, z + 1.4 + l * 1.5);
      list.push({ ...b, tone: l === 3 ? "hi" : "mid", over: flash(2, 0.9 + l * 0.015, b.x0, b.y0, b.x1, b.y1, b.z1, 0.5) });
      if (l < 3) w.push(poly([[x + 4.6, y, z], [CST[l + 1][0], cy(n / 2, i >> 1) + (i % 2 ? 1 : -1), z]]));
    }
  });
  put({ ...CSU, z1: z + 6 }, "checksum-offload", "nc-sum", slab(CSU, "hi", { bevel: 0.5 }) + L(w.join(""), { tone: "mid" }) + cells(list));
}
strip(14, -88, 18, 1.5, "parser mac-filter");
strip(12, -70, 14, -66, "mac-filter");
strip(12, -28, 14, -24, "checksum-offload");

// --- parser: three stages, each with the bytes of one header: Ethernet 14, IPv4 20, TCP 32
const PX0 = 22, PX1 = 58;
const STAGE = [
  { b: box(PX0, -28, PX1, -4, 0, 5), n: 14, cols: 7, t: 0.58 },
  { b: box(PX0, -59, PX1, -31, 0, 7), n: 20, cols: 5, t: 0.64 },
  { b: box(PX0, -96, PX1, -62, 0, 9), n: 32, cols: 8, t: 0.7 },
];
STAGE.forEach(({ b, n, cols, t }, s) => {
  const z = b.z1, list = [], nr = n / cols, x0 = PX0 + 3, y0 = b.y0 + 9, pw = 30 / cols, ph = (b.y1 - 3 - y0) / nr;
  for (let i = 0; i < n; i++) {
    const c = i % cols, r = nr - 1 - Math.floor(i / cols), x = x0 + c * pw, y = y0 + r * ph;
    // the fields that decide: EtherType; protocol and addresses; ports
    const key = s === 0 ? i >= 12 : s === 1 ? i === 9 || i >= 12 : i < 4;
    const q = box(x, y, x + pw - 0.8, y + ph - 0.9, z, z + (key ? 2.6 : 1));
    list.push({ ...q, tone: key ? "hi" : "mid", over: key ? flash(2, t, q.x0, q.y0, q.x1, q.y1, q.z1, 0.7) + flash(3, 0, q.x0, q.y0, q.x1, q.y1, q.z1, s ? 0.55 : 0) : "" });
  }
  put({ ...b, z1: z + 2.6 }, "parser", "nc-parse", slab(b, "hi", { bevel: 0.5 }) + L(rect(x0, b.y0 + 2.4, x0 + 29.2, b.y0 + 6.6, z), { tone: "mid" }) +
    tex(Array.from({ length: 14 }, (_, i) => rect(x0 + 1 + i * 2, b.y0 + 3.2, x0 + 2.1 + i * 2, b.y0 + 5.8, z)).join("")) + cells(list));
});
strip(36, -4, 44, 1.5, "parser");
strip(36, -31, 44, -28, "parser");
strip(36, -62, 44, -59, "parser");

// --- RSS: the Toeplitz hash at the back, then the 128-entry table, then the queues in front
const HASH = box(66, -96, 102, -66, 0, 7), TAB = box(66, -61, 102, -4, 0, 3);
const PICK = [5, 11]; // the entry our connection hashes to
const tabCell = (c, r, h) => box(68.4 + c * 4, -58.6 + r * 3.28, 71.4 + c * 4, -56.2 + r * 3.28, TAB.z1, TAB.z1 + h);
{
  const z = HASH.z1, list = [], g = [];
  for (let i = 0; i < 10; i++) for (let r = 0; r < 4; r++) list.push(box(68.6 + i * 3.1, -93.4 + r * 3.2, 71 + i * 3.1, -91 + r * 3.2, z, z + 0.6 + ((i * 5 + r * 3) % 4) * 0.5)); // the 40-byte key
  for (let i = 0; i < 16; i++) g.push(poly([[69.6 + i * 1.93, -80, z], [71.5 + i * 1.93, -76, z]]));
  for (let i = 0; i < 16; i++) { const b = box(68.8 + i * 1.93, -75.6, 70.2 + i * 1.93, -69, z, z + ((0x9d3b >> i) & 1 ? 2.6 : 1)); list.push({ ...b, tone: "hi", over: flash(3, 0.18 + i * 0.006, b.x0, b.y0, b.x1, b.y1, b.z1, 0.7) }); }
  put({ ...HASH, z1: z + 2.8 }, "rss", "nc-hash", slab(HASH, "hi", { bevel: 0.5 }) + L(g.join(""), { tone: "mid" }) + cells(list));
  const t = [];
  for (let r = 0; r < 16; r++) for (let c = 0; c < 8; c++) { const on = c === PICK[0] && r === PICK[1], b = tabCell(c, r, on ? 6 : 1.4); t.push({ ...b, tone: on ? "hi" : "mid", over: on ? flash(3, 0.49, b.x0, b.y0, b.x1, b.y1, b.z1, 0.95) : "" }); }
  put({ ...TAB, z1: TAB.z1 + 6 }, "rss", "nc-tab", slab(TAB, "hi", { bevel: 0.4 }) + cells(t));
}
strip(58, -82, 66, -76, "parser rss");
strip(80, -66, 88, -61, "rss");
const QX = 90.6;
strip(QX - 1.6, -4, QX + 1.6, 21, "rss");
// 32 queues: two banks of 16 descriptor lanes
const QU = box(66, 21, 102, 66, 0, 2.6), QPICK = 9;
const qLane = (bk, i) => box(68 + bk * 17, 23 + i * 2.6, 83 + bk * 17, 24.7 + i * 2.6, QU.z1, QU.z1 + 1.3);
{
  const list = [];
  for (let bk = 0; bk < 2; bk++) for (let i = 0; i < 16; i++) { const on = bk === 1 && i === QPICK, b = qLane(bk, i); if (on) b.z1 += 1.4; list.push({ ...b, tone: on ? "hi" : "mid", over: on ? flash(3, 0.8, b.x0, b.y0, b.x1, b.y1, b.z1, 0.95) : "" }); }
  put({ ...QU, z1: QU.z1 + 2.8 }, "rss", "nc-queue", slab(QU, "hi", { bevel: 0.4 }) + cells(list));
}
const QY = (qLane(1, QPICK).y0 + qLane(1, QPICK).y1) / 2;
strip(102, QY - 1.6, 108, QY + 1.6, "rss dma-engine");

// --- RX FIFO: 8 SRAM macros, two bit-cell arrays each around a decoder spine
const FX = (c) => -68 + c * 32, FY = (r) => 23 + r * 37.4;
const MW = 30, MD = 35.6, FH = 5;
const ORDER = [[3, 0], [2, 0], [1, 0], [0, 0], [0, 1], [1, 1], [2, 1], [3, 1]]; // the order they fill in
for (let r = 0; r < 2; r++) for (let c = 0; c < 4; c++) {
  const x = FX(c), y = FY(r), b = box(x, y, x + MW, y + MD, 0, FH), z = FH, out = [];
  const arr = [[x + 1.8, x + 13.2], [x + 16.8, x + 28.2]], ya = y + 2, yb = y + 27.6;
  out.push(slab(b, "hi", { bevel: 0.4 }));
  const n = ORDER.findIndex(([a, bb]) => a === c && bb === r);
  for (const [a, e] of arr) {
    out.push(tex(rect(a, ya, e, yb, z), "nc-bits"));
    const g = [];
    for (let v = ya + 1.6; v < yb - 0.5; v += 1.6) g.push(seg(a, v, e, v, z));
    for (let u = a + 1.9; u < e - 0.5; u += 1.9) g.push(seg(u, ya, u, yb, z));
    out.push(`<path class="nc-grid" d="${g.join("")}"/>`);
    // the level: each array fills from the back, in 4 slices
    for (let q = 0; q < 4; q++) out.push(flash(4, 0.24 + (n + q / 4) * 0.07, a, ya + (q * (yb - ya)) / 4, e, ya + ((q + 1) * (yb - ya)) / 4, z, 0.42));
    out.push(tex(Array.from({ length: 6 }, (_, i) => rect(a + i * 1.95, y + 29.4, a + 1.3 + i * 1.95, y + 33.4, z)).join(""), "nc-metal")); // sense amplifiers
  }
  out.push(slab(box(x + 14, ya, x + 16, y + 33.4, z, z + 1.4), "mid", { r: 0.2, steps: 1, crease: "none" })); // word-line decoder
  put({ ...b, z1: z + 1.4 }, "rx-fifo", "nc-sram", out.join(""));
}
strip(48, 17, 56, 23, "rx-fifo");
strip(58, 67.6, 108, 70.4, "rx-fifo dma-engine");

// --- packet counters beside the FIFO: received, bytes, dropped; one bar per bit
const CNT = box(66, 74, 102, 96, 0, 4);
{
  const z = CNT.z1, list = [];
  for (let r = 0; r < 3; r++) for (let i = 0; i < 12; i++) {
    const b = box(68.6 + i * 2.6, 76.2 + r * 6.3, 70.6 + i * 2.6, 80.6 + r * 6.3, z, z + ([0x5b7, 0xd4d, 0x003][r] >> (11 - i) & 1 ? 2.4 : 0.8));
    list.push({ ...b, tone: r === 2 ? "hi" : "mid", over: r === 2 && i > 9 ? flash(4, 0.84 + (11 - i) * 0.05, b.x0, b.y0, b.x1, b.y1, b.z1, 0.95, "nc-err") : r === 0 && i > 7 ? `<path class="nc-flash" data-bit="${11 - i}" d="${rect(b.x0, b.y0, b.x1, b.y1, b.z1)}"/>` : "" });
  }
  put({ ...CNT, z1: z + 2.6 }, "packet-rate", "nc-cnt", slab(CNT, "hi", { bevel: 0.4 }) + cells(list));
}

// --- DMA engine: channel arbiter, descriptor cache, write queues towards the server
const DMA = box(108, -60, 130, 76, 0, 7);
{
  const z = DMA.z1, g = [], list = [];
  for (let i = 0; i <= 12; i++) g.push(seg(112, 24 + i * 3.6, 126, 24 + i * 3.6, z));
  for (let i = 0; i <= 5; i++) g.push(seg(112 + i * 2.8, 24, 112 + i * 2.8, 67.2, z));
  for (let i = 0; i < 9; i++) list.push(box(112, -54 + i * 4.6, 126, -51 + i * 4.6, z, z + 1.6));
  put({ ...DMA, z1: z + 3.6 }, "dma-engine", "nc-dma", slab(DMA, "hi", { bevel: 0.6 }) + cells(list) + tex(rect(112, 24, 126, 67.2, z), "nc-bits") + `<path class="nc-grid" d="${g.join("")}"/>` +
    S(k.cylinder(119, 4, 8, z, 2.2, P, 32, 0.5), { tone: "hi" }) + L(k.ring(119, 4, 4.6, z + 2.2, P, 24) + [0, 1, 2, 3, 4, 5, 6, 7].map((i) => { const a = (i * Math.PI) / 4; return seg(119 + 4.6 * Math.cos(a), 4 + 4.6 * Math.sin(a), 119 + 8 * Math.cos(a), 4 + 8 * Math.sin(a), z + 2.2); }).join(""), { tone: "mid" }));
}
{ const b = box(108, -96, 130, -65, 0, 4.4); put(b, null, "nc-logic", rows(b, "mid", 5)); }
{ const b = box(108, 81, 130, 96, 0, 3.6); put(b, null, "nc-logic", rows(b, "mid", 9)); }

// --- PCIe: 8 lanes along the right edge, one coil and one pad pair each
for (let i = 0; i < 8; i++) {
  const c = LANE(i), b = box(136, c - 10.9, 157, c + 10.9, 0, 4.4), z = b.z1;
  put(b, "pcie-link", "nc-ana", slab(b, "hi", { bevel: 0.4 }) + L(coil(143, c, 5.4, 2.2, z), { tone: "hi" }) + tex(rect(151, c - 7.4, 155, c - 1.4, z) + rect(151, c + 1.4, 155, c + 7.4, z), "nc-metal"));
}
for (const y of [-40, 8, 56]) strip(130, y - 3, 136, y + 3, "dma-engine pcie-link");

// ---------- the ways ----------
const bz = FT + 0.2;
const pickT = tabCell(...PICK, 6);
const PATHS = {
  n10: [[-194, -64, ZS], [-189, -64, -3], [-176, -64, -3], [-176, -64, ZS], [-160, -64, ZS], [-156, -64, 5], [-122, -64, 5], [-119, -64, 1.4], [-116, -64, 6], [-95, -64, 6], [-95, -28, 6], [-95, -25, 1.4], [-95, -22, 6], [-107, -17.5, 12], [-95, 9, 7], [-74, BY, 6]],
  n11: [[-74, BY, 6], [-47, BY, bz], [-47, -1, 1.4], [-47, -4, 7], [-47, -48, 9], [-40, -48, 9.4], [-32, -48, 9.4], [-32, -4, 9], [-47, -1, 1.4], [-47, BY, bz], [-68.7, BY, FT + 1.4]],
  n12: [[52, BY, bz], [16, BY, bz], [16, -68, 1.4], [12, -68, 5], [-6, -70.5, 7.6], [16, -68, 1.4], [16, BY, bz], [40, BY, bz], [40, -1, 1.4], [40, -16, 7], [40, -45, 9], [40, -74, 11], [40, -45, 9], [40, -1, 1.4], [16, -1, 1.4], [16, -26, 1.4], [7.5, -26, 10]],
  n13: [[40, -74, 11], [58, -79, 9], [62, -79, 1.4], [66, -79, 7], [84, -72, 9], [84, -66, 7], [84, -63, 1.4], [84, -61, 3], [(pickT.x0 + pickT.x1) / 2, (pickT.y0 + pickT.y1) / 2, 9], [QX, -4, 4], [QX, -1, 1.4], [QX, 21, 1.4], [QX, QY, 5.3], [102, QY, 4], [108, QY, 1.4], [119, QY, 7]],
  n14: [[-40, BY, bz], [52, BY, bz], [52, 20, 1.4], [FX(3) + MW / 2, FY(0) + 15, FH + 1], [FX(0) + MW / 2, FY(0) + 15, FH + 1], [FX(0) + MW / 2, FY(1) + 15, FH + 1], [FX(3) + MW / 2, FY(1) + 9, FH + 1], [62, 69, 1.4], [108, 69, 1.4], [119, 69, 7], [119, 56, 7], [133, 56, 1.4], [146, 56, 4.4]],
};

const R = ring();
J.write({
  file: "controller",
  fig: "Fig 3",
  title: "Dans le contrôleur Ethernet",
  label:
    "Un boîtier de puce ouvert, posé sur ses billes de soudure : un substrat, un cadre métallique, des condensateurs, et au milieu la puce de silicium dont les blocs sont montrés en relief. De gauche à droite : deux SerDes avec leurs bobines, le décodeur correcteur d'erreurs, le bloc 64b/66b avec ses 66 cases dont 2 dressées, puis la trame posée sur son bus, découpée en en-têtes, données et somme de contrôle. Derrière le bus, le MAC et ses deux sommes de 32 bits côte à côte, le filtre d'adresses, l'additionneur des sommes de contrôle, l'analyseur en trois étages, le calcul d'empreinte RSS et sa table de 128 cases. Devant le bus, huit blocs de mémoire SRAM, les files de réception et les compteurs. À droite, le moteur DMA et les huit voies PCIe.",
  caption:
    "Plan simplifié d'un contrôleur 2 × 25 GbE, capot retiré, blocs en relief et tournés vers le haut (dans le vrai boîtier, ils regardent la carte) ; les tailles et la place des blocs varient d'un fabricant à l'autre. Les comptes sont vrais : 66 bits par bloc dont 2 de synchronisation, 528 symboles par mot de code dont 14 de parité, 32 bits de CRC, 14, 20 et 32 octets d'en-têtes, 128 cases de table RSS.",
  body: [pack(), windowFloor(), R.back, caps(true), die(), paint(items), caps(false), R.front],
  paths: PATHS,
  readouts: {
    n10: "66 bits reçus → 64 utiles",
    n11: "CRC 32 bits : calculé = reçu",
    n12: "14 + 20 + 32 octets d'en-têtes",
    n13: "empreinte → 1 case → 1 file → 1 cœur",
    n14: "1 Mo plein en ≈ 0,3 ms à 25 Gbit/s",
  },
  holds: { n11: 1.4, n12: 1.2, n13: 1.6, n14: 1.8 },
  anchors: {
    "ethernet-controller": [84, ROUT.y + 6.5, -3],
    serdes: [-139, -8, 3.4],
    fec: [-80, -91, 6],
    "line-coding": [-107, -17.5, 12],
    mac: [-47, -60, 9],
    frame: [-36, BY, FT],
    "mac-filter": [-6, -93, 6],
    "checksum-offload": [-15, -8, 5.4],
    parser: [53, -91, 9],
    rss: [98, -92, 8],
    "rx-fifo": [FX(1) + MW / 2, FY(1) + 6, FH + 1.4],
    "packet-rate": [84, 85, 6],
    "dma-engine": [119, 4, 9.2],
    "pcie-link": [146, LANE(3), 4.4],
  },
  en: {
    title: "Inside the Ethernet controller",
    label:
      "An open chip package standing on its solder balls: a substrate, a metal frame, capacitors, and in the middle the silicon die with its blocks shown in relief. From left to right: two SerDes with their coils, the error-correcting decoder, the 64b/66b block with its 66 cells, 2 of them raised, then the frame lying on its bus, cut into headers, data and checksum. Behind the bus, the MAC with its two 32-bit sums side by side, the address filter, the checksum adder, the three-stage parser, the RSS hash and its 128-entry table. In front of the bus, eight blocks of SRAM memory, the receive queues and the counters. On the right, the DMA engine and the eight PCIe lanes.",
    caption:
      "Simplified floorplan of a 2 × 25 GbE controller, lid removed, blocks in relief and turned upwards (in the real package they face the board); block sizes and places vary between makers. The counts are true: 66 bits per block with 2 for synchronisation, 528 symbols per codeword with 14 of parity, 32 CRC bits, 14, 20 and 32 header bytes, 128 RSS table entries.",
    readouts: {
      n10: "66 bits in → 64 useful",
      n11: "32-bit CRC: computed = received",
      n12: "14 + 20 + 32 bytes of headers",
      n13: "hash → 1 entry → 1 queue → 1 core",
      n14: "1 MB full in ≈ 0.3 ms at 25 Gbit/s",
    },
  },
  extraLive: `
const FL = ${JSON.stringify(FLASH)};
const flashes = [...svg.querySelectorAll('[data-flash]')], bits = [...svg.querySelectorAll('[data-bit]')];
let count = 0, clock = 0;
function phaseShow() { [...flashes, ...bits].forEach((el) => { el.style.opacity = '0'; }); }
function phaseFrame({ index, d, total, dt, calm, after }) {
  const p = calm ? 1 : d / (total || 1);
  const out = calm ? 1 : Math.max(0, 1 - Math.max(0, after - 0.5) / 0.9);
  flashes.forEach((el) => {
    const f = FL[+el.dataset.flash]; // the parts are painted in depth order, not in this list's order
    if (f.step !== index) return;
    let o = Math.min(1, Math.max(0, (p - f.t) / 0.05)) * out * f.o;
    // the wrong FEC symbol: red until the decoder has repaired it
    if (index === 0 && el.classList.contains('nc-err')) o *= 1 - Math.min(1, Math.max(0, (p - 0.53) / 0.05));
    el.style.opacity = o.toFixed(2);
  });
  // the received-packets counter, slowed down
  if (index === 4) { clock += dt; if (!calm && clock > 0.35) { clock = 0; count = (count + 1) % 16; } bits.forEach((el) => { el.style.opacity = ((calm ? 11 : count) >> +el.dataset.bit) & 1 ? '0.6' : '0'; }); }
}
`,
  extraCss: `<style>
.nc-tex{fill:var(--anatomy-lo);stroke:none;transition:fill .45s var(--anatomy-ease)}
.nc-metal{fill:var(--anatomy-mid)}
.nc-pale{fill:var(--anatomy-faint)}
.nc-bits{fill:color-mix(in srgb,var(--anatomy-faint) 50%,var(--anatomy-lo))}
.nc-grid{fill:none;stroke:var(--anatomy-shade-3);stroke-width:.5px;transition:stroke .45s var(--anatomy-ease)}
.nc-die .iso-top{fill:var(--anatomy-shade-2)}
.nc-sub .iso-top{fill:var(--anatomy-shade-3)}
.nc-ring .iso-top{fill:color-mix(in srgb,var(--anatomy-top) 72%,var(--anatomy-mid))}
.nc-bus .iso-top,.nc-head .iso-top{fill:color-mix(in srgb,var(--anatomy-top) 55%,var(--anatomy-mid))}
.nc-sram .iso-top,.nc-pay .iso-top{fill:color-mix(in srgb,var(--anatomy-top) 80%,var(--anatomy-mid))}
.nc-ana .iso-top{fill:color-mix(in srgb,var(--anatomy-top) 86%,var(--anatomy-mid))}
.nc-cells .iso-top{fill:color-mix(in srgb,var(--anatomy-top) 62%,var(--anatomy-mid))}
.nc-logic .iso-top{fill:var(--anatomy-shade-3)}
.hwf-card[data-on] .nc-tex{fill:color-mix(in srgb,var(--anatomy-lit-top) 60%,var(--anatomy-lit))}
.hwf-card[data-on] .nc-pale,.hwf-card[data-on] .nc-bits{fill:var(--anatomy-lit-shade)}
.hwf-card[data-on] .nc-grid{stroke:color-mix(in srgb,var(--anatomy-lit-top) 70%,var(--anatomy-lit))}
.nc-flash{fill:var(--anatomy-lit);stroke:none;opacity:0;pointer-events:none}
.nc-err{fill:var(--anatomy-red)}
</style>`,
});
console.log("parts", items.length + CAPS.length + 6);
if (process.argv.includes("--way")) for (const [id, w] of Object.entries(PATHS)) {
  const q = w.map(at), acc = [0];
  for (let i = 1; i < q.length; i++) acc.push(acc[i - 1] + Math.hypot(q[i][0] - q[i - 1][0], q[i][1] - q[i - 1][1]));
  console.log(id, acc.map((v, i) => `${w[i].slice(0, 2).map(Math.round)}@${(v / acc.at(-1)).toFixed(2)}`).join("  "));
}
