// Phase « Une voie, jusqu'au signal » (m20–m24) of the motherboard page journey, drawn with
// the anatomy skill, framed by ../journey.mjs.
// The object: a piece of motherboard on a bench, its front edge cut in terraces. On the left the
// processor in its socket, half its lid cut away, with the SerDes macros on the edge of the die.
// Two differential pairs run over a copper plane to the slot, whose front wall is open around the
// contacts; the outgoing pair crosses two AC-coupling capacitors. In the slot a bare graphics card
// stands upright, its chip open on the receiver. Behind, an oscilloscope probes the receiver.
// The voltage is drawn as relief on the outgoing pair: one block per bit, on one wire or the other,
// lower and lower along the way. Scale of the route: 12.5 u = 5 mm = one bit at 32 GT/s, so about
// 12 cm from the processor to the slot. Widths and parts are enlarged.
import { journey } from "../journey.mjs";

// ---------- world: board top at z = 0 ----------
const BENCH = { x: -190, y: -112, w: 380, d: 226, r: 7 };
const BZ = -20; // top of the bench
const BX0 = -180, BX1 = 180, BY0 = -64;
const Y1 = 77, Y2 = 92, Y3 = 106; // front of the resin, of the plane, of the core
const ZD = -4, ZP = -5.4, ZC = -16; // under the resin, under the plane, bottom of the core
const CF = -41; // front face of the card
const CARD = { x0: -12, x1: 168, z0: 1, z1: 104 };
const PK = { x0: 64, x1: 138, z0: 31, z1: 95 }; // GPU package
const DI = { x0: 74, x1: 130, z0: 38, z1: 88 }; // its die
const PF = CF + 3, DF = PF + 2, MF = DF + 1.8; // fronts of package, die, macros
const SC = { x0: -178, x1: -66, y0: -107, y1: -72, z1: 78 };
const SCR = { x0: -170, x1: -102, z0: 14, z1: 68 };

const J = await journey({
  page: "motherboard",
  phase: "lane",
  fit: [
    ...[[0, 0], [1, 0], [0, 1], [1, 1]].map(([a, b]) => [BENCH.x + a * BENCH.w, BENCH.y + b * BENCH.d, BZ - 9]),
    [SC.x0, SC.y0, SC.z1 + 9], [SC.x1, SC.y0, SC.z1], [CARD.x0, CF, CARD.z1], [CARD.x1, CF, 112],
  ],
  azimuth: 57,
  elevation: 33,
  pad: 14,
});
const { k, P, at, S, L, D, poly, card } = J;
const dep = (x, y, z = 0) => k.depthOf([x, y, z], P);

// ---------- painter: boxes ordered by separating planes ----------
function paint(items) {
  const n = items.length;
  const scr = items.map(({ box: b }) => {
    const pts = [];
    for (const x of [b.x0, b.x1]) for (const y of [b.y0, b.y1]) for (const z of [b.z0, b.z1]) pts.push(at([x, y, z]));
    const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
    return [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  });
  const key = items.map(({ box: b }) => dep((b.x0 + b.x1) / 2, (b.y0 + b.y1) / 2, (b.z0 + b.z1) / 2));
  const e = 1e-6;
  const behind = (a, b) => a.x1 <= b.x0 + e || a.y1 <= b.y0 + e || a.z1 <= b.z0 + e;
  const after = items.map(() => []), indeg = new Array(n).fill(0);
  for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) {
    const a = scr[i], b = scr[j];
    if (a[1] < b[0] || b[1] < a[0] || a[3] < b[2] || b[3] < a[2]) continue;
    let ij = behind(items[i].box, items[j].box), ji = behind(items[j].box, items[i].box);
    if (ij && ji) continue;
    if (!ij && !ji) ij = key[i] <= key[j];
    if (ij) { after[i].push(j); indeg[j]++; } else { after[j].push(i); indeg[i]++; }
  }
  const done = new Array(n).fill(false), out = [];
  for (let c = 0; c < n; c++) {
    let best = -1;
    for (let i = 0; i < n; i++) if (!done[i] && indeg[i] === 0 && (best < 0 || key[i] < key[best])) best = i;
    if (best < 0) for (let i = 0; i < n; i++) if (!done[i] && (best < 0 || key[i] < key[best])) best = i;
    done[best] = true;
    out.push(items[best].svg);
    for (const j of after[best]) indeg[j]--;
  }
  return out.join("");
}
const box = (x0, y0, x1, y1, z0, z1) => ({ x0, y0, x1, y1, z0, z1 });
const slab = (b, tone = "mid", { r = 0.3, steps = 2, bevel = 0, crease = "lo", inner = "", cls } = {}) =>
  S(k.slabOf({ x: b.x0, y: b.y0, w: b.x1 - b.x0, d: b.y1 - b.y0, r }, b.z0, b.z1 - b.z0, P, steps, bevel), { tone, crease, inner, className: cls });
const onX = (X, y0, y1, z0, z1) => poly([[X, y0, z0], [X, y1, z0], [X, y1, z1], [X, y0, z1]], true);
const onY = (Y, x0, x1, z0, z1) => poly([[x0, Y, z0], [x1, Y, z0], [x1, Y, z1], [x0, Y, z1]], true);
const onZ = (z, x0, x1, y0, y1) => poly([[x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z]], true);
const hlY = (Y, x0, x1, z) => poly([[x0, Y, z], [x1, Y, z]]);
const vlY = (Y, x, z0, z1) => poly([[x, Y, z0], [x, Y, z1]]);
const range = (n) => Array.from({ length: n }, (_, i) => i);
const items = [];
const put = (b, svg) => items.push({ box: b, svg });
// a round part whose axis is along y (knob, connector) on a vertical face
const ringY = (x, y, z, r, n = 28) => k.circleRing(x, z, r, n).map(([u, v]) => at([u, y, v]));
function hull(points) {
  const s = [...points].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const half = (l) => { const h = []; for (const p of l) { while (h.length > 1 && cr(h[h.length - 2], h[h.length - 1], p) <= 0) h.pop(); h.push(p); } return h.slice(0, -1); };
  return [...half(s), ...half(s.reverse())];
}
function cylY(x, z, r, y0, len, tone = "mid") {
  const a = ringY(x, y0, z, r), b = ringY(x, y0 + len, z, r), h = k.pathOf(hull([...a, ...b]), true), f = k.pathOf(b, true);
  return `<g class="iso-solid"><path class="iso-shade" data-shade="1" d="${h}"/><path class="iso-top" d="${f}"/><path class="iso-line" data-tone="lo" d="${f}"/><path class="iso-line iso-edge" data-tone="${tone}" d="${h}"/></g>`;
}

// ---------- the bench ----------
function bench() {
  const out = [`<path class="iso-halo" d="${k.haloOf(BENCH, BZ - 9, 9, P)}"/>`];
  out.push(S(k.slabOf(BENCH, BZ - 8, 8, P, 8, 1.4), { tone: "mid", crease: "lo", className: "ln-bench", inner: L(k.sideSeam(BENCH, BZ - 5, P, 8), { tone: "faint" }) }));
  const sc = k.corners(BENCH, 6);
  out.push(L(sc.map(([x, y]) => k.ring(x, y, 2.4, BZ, P, 16)).join(""), { tone: "lo" }), D(sc.map(([x, y]) => at([x, y, BZ])), { size: 0.7 }));
  return out.join("");
}

// ---------- the oscilloscope ----------
const F = SC.y1; // its front face
const KN = { x: -84, z: 58 }, BNC = { x: -90, z: 13 };
function scope() {
  const out = [];
  // on the right side: vent slots
  const vents = range(9).map((i) => onX(SC.x1, -101 + i * 2.9, -99.8 + i * 2.9, 28, 62)).join("");
  out.push(slab(box(SC.x0, SC.y0, SC.x1, SC.y1, BZ + 2, SC.z1), "hi", { r: 2.5, steps: 4, bevel: 1, crease: "mid", inner: L(vents, { tone: "faint" }) }));
  // carrying handle
  out.push(slab(box(-160, -92, -156, -86, SC.z1, SC.z1 + 7), "mid"), slab(box(-92, -92, -88, -86, SC.z1, SC.z1 + 7), "mid"), slab(box(-161, -93, -87, -85, SC.z1 + 6, SC.z1 + 9), "hi", { r: 1.2, steps: 3 }));
  // front panel: bezel, screen, keys
  const f = J.flat;
  const m = [];
  m.push(`<path class="iso-shade" data-shade="2" d="${f(SCR.x0 - 4, SCR.z0 - 4, SCR.x1 + 4, SCR.z1 + 4, 2.5)}"/><path class="iso-line" data-tone="mid" d="${f(SCR.x0 - 4, SCR.z0 - 4, SCR.x1 + 4, SCR.z1 + 4, 2.5)}"/>`);
  m.push(`<path class="ln-glass" d="${f(SCR.x0, SCR.z0, SCR.x1, SCR.z1, 1)}"/>`);
  const g = [];
  for (let i = 1; i < 8; i++) g.push(`M${SCR.x0 + (i * 68) / 8} ${-SCR.z0}V${-SCR.z1}`);
  for (let i = 1; i < 6; i++) g.push(`M${SCR.x0} ${-(SCR.z0 + i * 9)}H${SCR.x1}`);
  m.push(L(g.join(""), { tone: "faint", className: "ln-grid" }));
  m.push(`<path class="iso-line" data-tone="lo" d="M${SCR.x0} -41H${SCR.x1}M${-136} ${-SCR.z0}V${-SCR.z1}"/>`);
  m.push(`<g data-part="eye"><path class="ln-eye" d="${eyePath(1)}"/><path class="ln-slicer" d="M-136 -45.5L-132 -41L-136 -36.5L-140 -41Z"/></g>`);
  m.push(`<path class="ln-wave" data-part="wa" d=""/><path class="ln-wave ln-wave-b" data-part="wb" d=""/>`);
  m.push(`<path class="iso-line" data-tone="mid" d="${f(SCR.x0, SCR.z0, SCR.x1, SCR.z1, 1)}"/>`);
  // two columns of keys between the knobs
  const keys = range(6).map((i) => f(-94 + (i % 3) * 7, 40 - Math.floor(i / 3) * 5, -89 + (i % 3) * 7, 43 - Math.floor(i / 3) * 5, 0.8)).join("");
  m.push(`<path class="iso-top" d="${keys}"/><path class="iso-line" data-tone="mid" d="${keys}"/>`);
  out.push(card("eye-diagram", `<g transform="${J.planeOf(F)}">${m.join("")}</g>`));
  // knobs and inputs
  out.push(cylY(KN.x, KN.z, 7, F, 5, "hi"), L(poly([[KN.x, F + 5, KN.z + 1.5], [KN.x + 3.6, F + 5, KN.z + 5]]), { tone: "hi" }));
  for (const x of [-91, -78]) out.push(cylY(x, 27, 3.6, F, 4, "mid"), L(poly([[x, F + 4, 27.6], [x, F + 4, 30]]), { tone: "hi" }));
  for (const x of [BNC.x, -77]) out.push(cylY(x, BNC.z, 3.8, F, 1.4, "mid"), cylY(x, BNC.z, 2.4, F + 1.4, 4, "mid"));
  return out.join("");
}
// The eye: all 5-bit patterns laid over each other. A pulse response with a tail (what the copper
// does) that the equaliser removes when open goes from 0 to 1. Shared with the hooks.
function eyePath(open) {
  const post = 0.62 * (1 - open) + 0.05, pre = 0.24 * (1 - open) + 0.02, post2 = 0.34 * (1 - open) + 0.03;
  const gain = 0.62 + 0.38 * open;
  const step = (t) => { const u = Math.max(0, Math.min(1, t / 0.62 + 0.5)); return u * u * (3 - 2 * u); };
  const out = [];
  for (let p = 0; p < 64; p += 1) {
    const b = (i) => ((p >> Math.max(0, Math.min(5, i + 2))) & 1 ? 1 : -1);
    const lv = (i) => (b(i) + pre * b(i + 1) + post * b(i - 1) + post2 * b(i - 2)) / (1 + pre + post + post2);
    let d = "";
    for (let s = 0; s <= 24; s++) {
      const t = -1 + s / 12; // unit intervals round the sampling instant
      const v = lv(-1) + (lv(0) - lv(-1)) * step(t + 0.5) + (lv(1) - lv(0)) * step(t - 0.5);
      d += (s ? "L" : "M") + (-136 + t * 34).toFixed(1) + " " + (-41 - v * 21 * gain).toFixed(1);
    }
    out.push(d);
  }
  return out.join("");
}

// ---------- the board, cut in terraces ----------
function board() {
  const out = [];
  for (const [x, y] of [[-170, 98], [0, 98], [170, 98], [170, -52]]) out.push(S(k.cylinder(x, y, 4.5, BZ, 4, P, 20), { tone: "mid" }));
  // the core, its buried copper layers in section
  const inn = [-8.6, -11.4, -14].map((z) => poly([[BX0, Y3, z], [BX1, Y3, z], [BX1, BY0, z]])).join("");
  out.push(slab(box(BX0, BY0, BX1, Y3, ZC, ZP), "mid", { r: 0, cls: "ln-pcb", inner: L(inn, { tone: "lo" }) }));
  // inner signal traces on the lowest terrace
  out.push(L(range(26).map((i) => poly([[-172 + i * 13.6, Y2, ZP], [-172 + i * 13.6, 97 + (i % 3) * 2, ZP], [-168 + i * 13.6, 101 + (i % 3) * 2, ZP], [-168 + i * 13.6, Y3, ZP]])).join(""), { tone: "lo" }));
  // the reference plane: a full copper sheet, with the holes left round the vias
  const holes = range(17).map((i) => k.ring(-168 + i * 21, 84.5, 2.6, ZD, P, 16)).join("");
  const vias = range(17).map((i) => k.ring(-168 + i * 21, 84.5, 1.2, ZD, P, 12)).join("");
  out.push(card("impedance", slab(box(BX0, BY0, BX1, Y2, ZP, ZD), "hi", { r: 0, crease: "mid", cls: "ln-cu" }) + `<path class="ln-hole" d="${holes}"/>` + L(vias, { tone: "hi" })));
  // the resin the traces lie on: its thickness sets the impedance
  const top = slab(box(BX0, BY0, BX1, Y1, ZD, 0), "hi", { r: 0, crease: "mid", cls: "ln-pcb" });
  out.push(card("impedance", top.replace(/<path class="iso-top"[^>]*>/, "")), `<path class="ln-mask" d="${onZ(0, BX0, BX1, BY0, Y1)}"/>`, L(poly([[BX0, Y1, 0], [BX1, Y1, 0], [BX1, BY0, 0]]), { tone: "mid" }));
  // ground stitching vias along the pairs, and mounting holes
  const st = [];
  for (let x = -12; x <= 92; x += 13) st.push([x, 70.5]);
  for (let y = 46; y > -30; y -= 12.5) st.push([124, y]);
  for (let x = -8; x <= 70; x += 13) st.push([x, 32]);
  out.push(L(st.map(([x, y]) => k.ring(x, y, 1.6, 0, P, 12)).join(""), { tone: "lo" }), D(st.map(([x, y]) => at([x, y, 0])), { size: 0.7 }));
  for (const [x, y] of [[-172, -56], [172, 68]]) out.push(L(k.ring(x, y, 4.6, 0, P, 24) + k.ring(x, y, 2.8, 0, P, 20), { tone: "mid" }));
  // a few ordinary traces: memory bus stubs behind the socket, power to the regulator
  out.push(L(range(8).map((i) => poly([[-70 + i * 3, -60, 0], [-70 + i * 3, -42 + i * 1.5, 0], [-76, -36 + i * 4.5 - i * 1.5, 0]])).join(""), { tone: "faint" }));
  return out.join("");
}

// ---------- the two pairs ----------
const TX = [[-79, 20], [-62, 20], [-22, 60], [98, 60], [110, 48], [110, -37]];
const RX = [[88, -37], [88, 34], [80, 42], [-14, 42], [-54, 2], [-79, 2]];
const GAP = 3.6, TW = 3.2; // half distance between the wires, width of a wire
function offset(pts, by) {
  const nrm = pts.slice(1).map(([x, y], i) => { const dx = x - pts[i][0], dy = y - pts[i][1], l = Math.hypot(dx, dy); return [-dy / l, dx / l]; });
  return pts.map(([x, y], i) => {
    const a = nrm[Math.max(0, i - 1)], b = nrm[Math.min(nrm.length - 1, i)];
    const m = [a[0] + b[0], a[1] + b[1]], s = (2 * by) / (m[0] ** 2 + m[1] ** 2);
    return [x + m[0] * s, y + m[1] * s];
  });
}
const CAPY = [-8, 12];
const wire = (sgn) => {
  const w = offset(TX, sgn * GAP), last = w.pop();
  const X = last[0], xc = 110 + Math.sign(X - 110) * 8.5;
  return [...w, [X, 25], [xc, 19], [xc, -15], [X, -21], last];
};
const WP = wire(1), WN = wire(-1);
function cut(pts, s0, s1) {
  const out = [];
  let acc = 0;
  for (let i = 1; i < pts.length; i++) {
    const [a, b] = [pts[i - 1], pts[i]], l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const q = (s) => [a[0] + ((b[0] - a[0]) * (s - acc)) / l, a[1] + ((b[1] - a[1]) * (s - acc)) / l];
    if (s0 >= acc && s0 < acc + l) out.push(q(s0));
    if (acc + l > s0 && acc + l < s1 - 1e-6) out.push(b);
    if (s1 > acc && s1 <= acc + l) out.push(q(s1));
    acc += l;
  }
  return out;
}
const lenOf = (pts) => pts.slice(1).reduce((s, p, i) => s + Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]), 0);
const ribbon = (pts, w) => [...offset(pts, w / 2), ...offset(pts, -w / 2).reverse()];
const strip = (pts, z, h, tone, cls, w = TW) => S(k.extrude(ribbon(pts, w), z, h, P, { convex: false }), { tone, crease: "none", className: cls });
const BITS = "10110010111001001101001011".split("").map(Number);
const BIT = 12.5;
const TOPS = []; // the top of each block, for the hooks
function pairs() {
  const out = [];
  // copper: the outgoing pair is the subject, the return pair next to it
  out.push(card("trace", [WP, WN].map((w) => strip(w, 0, 0.8, "hi", "ln-cu")).join("")));
  out.push(card("trace differential-pair", [1, -1].map((s) => strip(offset(RX, s * GAP), 0, 0.8, "hi", "ln-cu")).join("")));
  // one block per bit, on the wire that is high; its height is the voltage left
  const blocks = [];
  BITS.forEach((b, i) => {
    const w = b ? WP : WN, s0 = 3 + i * BIT, s1 = s0 + BIT - 1.1;
    if (s1 > lenOf(w) - 1) return;
    const pts = cut(w, s0, s1), mid = cut(w, (s0 + s1) / 2, (s0 + s1) / 2 + 0.1)[0];
    if (pts.some(([x, y]) => x > 100 && y < CAPY[1] + 5 && y > CAPY[0] - 5)) return;
    const h = 7.5 * Math.exp(-i / 14);
    TOPS.push(i);
    const topD = k.pathOf(ribbon(pts, TW).map(([x, y]) => at([x, y, 0.8 + h])), true);
    blocks.push({ y: dep(mid[0], mid[1]), svg: card("differential-pair", strip(pts, 0.8, h, "hi", "ln-bit") + `<path class="ln-flash" data-bit="${i}" d="${topD}"/>`) });
  });
  blocks.sort((a, b) => a.y - b.y);
  out.push(blocks.map((b) => b.svg).join(""));
  return out.join("");
}

// ---------- the AC-coupling capacitors ----------
function caps() {
  const w = 5.4;
  for (const s of [-1, 1]) {
    const x = 110 + s * 8.5, [a, b] = CAPY, h = 11;
    const g = [];
    for (const y of [a - 3, b - 1]) g.push(L(onZ(0.8, x - w - 0.8, x + w + 0.8, y, y + 4), { tone: "hi" }));
    // the ceramic block, its side cut: interleaved plates, one comb from each end
    const plates = range(7).map((i) => poly([[x + w - 0.4, a + (i % 2 ? 4 : 6.5), 2.4 + i * 1.25], [x + w - 0.4, b - (i % 2 ? 6.5 : 4), 2.4 + i * 1.25]])).join("");
    g.push(slab(box(x - w, a, x + w, a + 5, 0.8, h + 0.6), "hi", { r: 0.8, crease: "mid", cls: "ln-metal" }));
    g.push(slab(box(x - w + 0.4, a + 4, x + w - 0.4, b - 4, 0.8, h), "mid", { inner: L(plates, { tone: "hi", free: true }) }));
    g.push(slab(box(x - w, b - 5, x + w, b, 0.8, h + 0.6), "hi", { r: 0.8, crease: "mid", cls: "ln-metal" }));
    put(box(x - w, a, x + w, b, 0, h + 1), card("ac-coupling", g.join("")));
  }
}

// ---------- the processor in its socket ----------
const CP = box(-170, -46, -80, 46, 0, 8); // socket
const SUBZ = 11, DZ = 14.5;
const DIE = box(-150, -34, -90, 36, SUBZ, DZ);
const SERX = [-116, -93];
function processor() {
  const lit = [];
  // the socket and its retention frame
  const g = [];
  g.push(slab(CP, "hi", { r: 2, steps: 3, bevel: 0.6, crease: "mid", inner: L(k.sideSeam({ x: CP.x0, y: CP.y0, w: 90, d: 92, r: 2 }, 3, P, 3), { tone: "lo" }) }));
  g.push(L(k.planOutline({ x: -167, y: -43, w: 84, d: 86, r: 1 }, 8, P, 2), { tone: "lo" }));
  g.push(slab(box(-165, -41, -84, 41, 8, SUBZ), "mid", { r: 0.8, cls: "ln-pcb" }));
  // decoupling capacitors on the substrate, in front of the die
  g.push(range(9).map((i) => slab(box(-126 + i * 4.4, 37.4, -123.6 + i * 4.4, 39.6, SUBZ, SUBZ + 1.2), "mid", { crease: "none" })).join(""));
  g.push(slab(DIE, "hi", { crease: "mid" }));
  // cores and cache of the die, up to the cut of the lid
  const cores = [];
  for (let j = 0; j < 4; j++) {
    cores.push(slab(box(-140, -32 + j * 16.8, -121, -17 + j * 16.8, DZ, DZ + 0.8), "mid", { crease: "none" }));
    cores.push(L(poly([[-134, -32 + j * 16.8, DZ + 0.8], [-134, -17 + j * 16.8, DZ + 0.8]]) + range(4).map((i) => poly([[-134, -29 + i * 3 + j * 16.8, DZ + 0.8], [-121, -29 + i * 3 + j * 16.8, DZ + 0.8]])).join(""), { tone: "faint" }));
  }
  g.push(cores.join(""));
  put(box(CP.x0, CP.y0, CP.x1, CP.y1, 0, DZ + 0.8), g.join(""));
  // SerDes macros on the edge of the die: serialiser (8 parallel bits into 1), taps, driver
  const macro = (y0, y1, on, tx) => {
    const c = (y0 + y1) / 2, z = DZ + 1.6, [a, b] = SERX, o = [];
    o.push(slab(box(a, y0, b, y1, DZ, z), on ? "hi" : "mid", { crease: "lo" }));
    const tree = [];
    for (let l = 0; l < 3; l++) for (let i = 0; i < 8 >> l; i++) {
      const st = (y1 - y0 - 3) / 8, yy = (i2, ll) => c + (i2 - ((8 >> ll) - 1) / 2) * st * (1 << ll);
      tree.push(poly([[a + 1 + l * 3, yy(i, l), z], [a + 3 + l * 3, yy(i, l), z], [a + 4 + l * 3, yy(i >> 1, l + 1), z]]));
    }
    o.push(L(tree.join(""), { tone: on ? "mid" : "lo" }));
    const svg = card(on ? "serdes" : "cpu-serdes", o.join(""));
    put(box(a, y0, b, y1, DZ + 0.8, z), svg);
    if (!on) return;
    if (tx) range(3).forEach((i) => { const t = box(a + 11.4 + i * 3.4, c - 4.6, a + 13.9 + i * 3.4, c + 4.6, z, z + [1.4, 4, 2.2][i]); put(t, card("equalization", slab(t, "hi", { crease: "mid" }))); });
    else { const t = box(a + 12, c - 4, b - 2, c + 4, z, z + 1.6); put(t, card("serdes", slab(t, "hi", { crease: "mid" }))); }
  };
  macro(-32, -16, false);
  macro(-14, 10, true, false);
  macro(12, 34, true, true);
  // the lid, cut: what is left of it, with the thermal paste line over the die
  const lid = box(-162, -38, -141, 38, SUBZ, 25);
  const sec = `<path class="ln-hole" d="${onX(-141, -34, 36, DZ, 19)}"/>` + L(onX(-141, -34, 36, DZ, 19), { tone: "mid" });
  put(box(-162, -38, -141, 38, DZ + 0.8, 25), slab(lid, "hi", { r: 2, steps: 3, bevel: 1, crease: "mid", cls: "ln-metal", inner: "" }) + sec);
  return lit;
}

// ---------- the slot and the card ----------
const WIN = [80, 124];
const SL = { x0: -4, x1: 160, y0: -51, y1: -31, h: 13 };
function slotAndCard() {
  // back wall and floor, then the card, then what is left of the front wall
  const back = box(SL.x0, SL.y0, SL.x1, -45.5, 0, SL.h);
  put(back, card("pcie-link", slab(back, "mid", { cls: "ln-slot" })));
  const pcb = box(CARD.x0, CF - 3, CARD.x1, CF, CARD.z0, CARD.z1);
  // gold fingers, traces, silk lines and solder dots on the card's face
  const Y = CF, face = [];
  const xs = []; for (let x = 0; x < 156; x += 4.4) xs.push(x + 0.6);
  const gold = xs.map((x) => onY(Y, x, x + 2.8, 2, 15.5)).join("");
  const cap2 = [84.4, 91.6].map((x) => slab(box(x - 2.4, Y, x + 2.4, Y + 3, 20.5, 26.5), "hi", { crease: "mid", cls: "ln-metal" })).join("");
  const wires = [[84.4], [91.6], [106.4], [113.6]].map(([x]) => onY(Y, x - 1.5, x + 1.5, 15.5, PK.z0)).join("");
  const other = [];
  range(9).forEach((i) => other.push(poly([[4 + i * 6.6, Y, 15.5], [4 + i * 6.6, Y, 20 + i * 0.9], [62, Y, 36 + i * 1.2 - 8]])));
  range(4).forEach((i) => { for (const [xa, xb] of [[60, PK.x0], [PK.x1, 144]]) for (const z of [42, 74]) other.push(hlY(Y, xa, xb, z + i * 3)); });
  put(pcb, slab(pcb, "hi", { r: 0, crease: "mid", cls: "ln-card" })
    + L(other.join(""), { tone: "faint" })
    + card("pcie-link", `<path class="ln-gold" d="${gold}"/>`)
    + card("trace differential-pair", `<path class="ln-gold" d="${wires}"/>`)
    + L(onY(Y, CARD.x0 + 3, CARD.x1 - 3, 97, 101), { tone: "faint" })
    + D([[-6, 98], [-6, 22], [162, 22]].map(([x, z]) => at([x, Y, z])), { size: 1 }));
  put(box(82, Y, 94, Y + 3, 20, 27), card("ac-coupling", cap2));
  // memory packages, power stage
  const chip = (x0, x1, z0, z1, d = 3) => {
    const b = box(x0, Y, x1, Y + d, z0, z1);
    put(b, slab(b, "hi", { crease: "mid", cls: "ln-chip" }) + L(onY(b.y1, x0 + 1.6, x1 - 1.6, z0 + 1.6, z1 - 1.6), { tone: "faint" }) + D([at([x0 + 3.4, b.y1, z1 - 3.6])], { size: 0.8 }));
  };
  chip(42, 60, 38, 62); chip(42, 60, 67, 91); chip(144, 162, 38, 62); chip(144, 162, 67, 91);
  range(4).forEach((i) => {
    const b = box(17, Y, 31, Y + 6, 30 + i * 16, 42 + i * 16);
    put(b, slab(b, "mid", { crease: "lo", r: 0.8 }) + L(k.pathOf(ringY(24, b.y1, 36 + i * 16, 3.6), true), { tone: "lo" }));
    const c = box(-5, Y, 10, Y + 2, 32 + i * 16, 40 + i * 16);
    put(c, slab(c, "mid", { crease: "lo" }) + L(range(4).map((q) => vlY(c.y1, -2 + q * 3, 32 + i * 16, 34 + i * 16)).join(""), { tone: "lo" }));
  });
  // the chip: package, die, receiver
  const pk = box(PK.x0, Y, PK.x1, PF, PK.z0, PK.z1);
  const wires2 = [84.4, 91.6, 106.4, 113.6].map((x) => onY(PF, x - 1.5, x + 1.5, PK.z0, DI.z0)).join("");
  put(pk, slab(pk, "hi", { crease: "mid", cls: "ln-chip" }) + L(onY(PF, PK.x0 + 2, PK.x1 - 2, PK.z0 + 2, PK.z1 - 2), { tone: "faint" })
    + card("trace differential-pair", `<path class="ln-gold" d="${wires2}"/>`)
    + D([...range(8).map((i) => at([PK.x0 + 5, PF, 38 + i * 7])), ...range(8).map((i) => at([PK.x1 - 4, PF, 38 + i * 7]))], { size: 0.8 }));
  const di = box(DI.x0, PF, DI.x1, DF, DI.z0, DI.z1);
  // wires between the blocks of the receiver
  const net = [vlY(DF, 110, 50, 53), vlY(DF, 110, 61, 64), poly([[105, DF, 57], [77, DF, 57]]), poly([[102, DF, 67], [101, DF, 67], [101, DF, 62], [79, DF, 62], [79, DF, 60]]), vlY(DF, 88, 50, 69), hlY(DF, 98, 103, 74)].join("");
  put(di, slab(di, "hi", { crease: "mid" }) + card("equalization", L(net, { tone: "mid" })));
  const mac = (ids, x0, x1, z0, z1, deco = "", d = 1.8, tone = "hi") => { const b = box(x0, DF, x1, DF + d, z0, z1); put(b, card(ids, slab(b, tone, { crease: "mid" }) + deco)); };
  const M = MF;
  // amplifier (a triangle), summing node + taps, sampler and deserialiser
  mac("equalization", 102, 118, 40, 50, L(poly([[105.5, M, 42], [114.5, M, 42], [110, M, 48.4]], true), { tone: "hi" }));
  mac("equalization", 105, 115, 53, 61, L(k.pathOf(ringY(110, M, 57, 2.8), true) + hlY(M, 107.2, 112.8, 57) + vlY(M, 110, 54.2, 59.8), { tone: "hi" }));
  range(4).forEach((i) => mac("equalization", 80 + i * 6, 84.4 + i * 6, 54, 60, L(hlY(DF + 2.4, 80.8 + i * 6, 83.6 + i * 6, 55.5 + i), { tone: "hi" }), 2.4));
  mac("serdes", 103, 127, 64, 85, L(range(8).map((i) => poly([[115, M, 65.6], [115, M, 67.5], [105.5 + i * 2.7, M, 72], [105.5 + i * 2.7, M, 85]])).join(""), { tone: "lo" }));
  mac("serdes", 80, 96, 40, 50, L(poly([[83.5, M, 48], [92.5, M, 48], [88, M, 41.8]], true), { tone: "hi" }));
  // the card's configuration registers: rows of four bytes, the first one holds the identity
  const regs = range(5).map((r) => range(4).map((c) => onY(M, 78.6 + c * 4.9, 82.6 + c * 4.9, 81.6 - r * 3, 83.6 - r * 3)).join("")).join("");
  mac("enumeration", 77.4, 98.6, 68, 85, L(regs, { tone: "lo" }) + `<path class="ln-id" d="${range(4).map((c) => onY(M, 78.6 + c * 4.9, 82.6 + c * 4.9, 81.6, 83.6)).join("")}"/>`);
  // front wall of the slot, opened round the lane; its contacts
  for (const [a, b] of [[SL.x0, WIN[0]], [WIN[1], SL.x1]]) {
    const w = box(a, CF + 1, b, SL.y1, 0, SL.h);
    put(w, card("pcie-link", slab(w, "hi", { crease: "mid", cls: "ln-slot", inner: L(range(Math.floor((b - a) / 4.4)).map((i) => vlY(SL.y1, a + 2.4 + i * 4.4, 2, SL.h - 2)).join(""), { tone: "faint", free: true }) }) + L(range(Math.floor((b - a) / 4.4)).map((i) => poly([[a + 2.4 + i * 4.4, CF + 1, SL.h], [a + 2.4 + i * 4.4, CF + 5, SL.h]])).join(""), { tone: "lo", free: true })));
  }
  for (const x of [84.4, 91.6, 98.9, 106.4, 113.6]) {
    const c = box(x - 1.5, CF + 0.6, x + 1.5, -37, 0.8, 8);
    put(c, card("pcie-link", slab(c, "hi", { crease: "mid", cls: "ln-cu" })));
  }
  // the bracket at the end of the card
  const br = box(CARD.x1, -58, CARD.x1 + 2, -24, 0.5, 110);
  put(br, slab(br, "hi", { crease: "mid", cls: "ln-metal" }) + L([[36, 46], [54, 64], [72, 82]].map(([a, b]) => onX(CARD.x1 + 2, -50, -32, a, b)).join(""), { tone: "mid" }));
}

// ---------- the rest of the board: POST display, flash, small parts ----------
const SEG = box(-170, 55, -136, 73, 0, 6);
const FL = box(-124, 55, -106, 69, 0, 4);
const DIGIT = { 9: "abcdfg", 4: "bcfg", 7: "abc" };
function digit(x, y, ch) {
  const w = 8, h = 12, q = { a: [0, 0, w, 0], b: [w, 0, w, h / 2], c: [w, h / 2, w, h], d: [0, h, w, h], e: [0, h / 2, 0, h], f: [0, 0, 0, h / 2], g: [0, h / 2, w, h / 2] };
  const seg = (c) => { const [a, b, u, v] = q[c], i = 0.9, dx = Math.sign(u - a) * i, dy = Math.sign(v - b) * i; return poly([[x + a + dx, y + b + dy, 6], [x + u - dx, y + v - dy, 6]]); };
  return `<path class="ln-seg" d="${"abcdefg".split("").map(seg).join("")}"/><path class="ln-seg-on" d="${DIGIT[ch].split("").map(seg).join("")}"/>`;
}
function smallParts() {
  put(SEG, card("post", slab(SEG, "hi", { crease: "mid", r: 0.8 }) + `<path class="ln-glass" d="${onZ(6, -168.5, -137.5, 56.5, 71.5)}"/>`
    + digit(-164, 58, 9) + `<g data-part="d4">${digit(-150, 58, 4)}</g><g data-part="d7" style="opacity:0"><path class="ln-glass" d="${onZ(6, -151.5, -140.5, 57, 71)}"/>${digit(-150, 58, 7)}</g>`));
  const legs = range(4).map((i) => [slab(box(FL.x0 - 2, 56.6 + i * 3.3, FL.x0, 58 + i * 3.3, 0, 1), "hi", { crease: "none" }), slab(box(FL.x1, 56.6 + i * 3.3, FL.x1 + 2, 58 + i * 3.3, 0, 1), "hi", { crease: "none" })]);
  put({ ...FL, x0: FL.x0 - 2, x1: FL.x1 + 2 }, card("post", legs.map((l) => l[0]).join("") + slab(FL, "hi", { crease: "mid", cls: "ln-chip" }) + D([at([-121, 58, 4])], { size: 0.9 }) + legs.map((l) => l[1]).join("")));
  // solid capacitors, a regulator and its inductor at the right
  for (const [x, y] of [[148, -12], [166, -12], [148, 7], [166, 7]]) put(box(x - 6.5, y - 6.5, x + 6.5, y + 6.5, 0, 15), S(k.cylinder(x, y, 7.4, 0, 1.4, P, 28), { tone: "mid" }) + S(k.cylinder(x, y, 6.5, 1.4, 13.6, P, 32, 0.7), { tone: "hi", crease: "mid", className: "ln-metal" }) + L(k.pathOf(k.circleRing(x, y, 6.5, 32).slice(9, 16).map(([a, b]) => at([a, b, 15])), true), { tone: "mid" }));
  const ind = box(140, 28, 158, 46, 0, 9);
  put(ind, slab(ind, "hi", { r: 2, steps: 4, bevel: 0.8, crease: "mid" }) + L(k.ring(149, 37, 6, 9, P, 28), { tone: "lo" }));
  range(4).forEach((i) => { const c = box(163, 28 + i * 5, 169, 31 + i * 5, 0, 2.4); put(c, slab(c, "mid", { crease: "lo", cls: "ln-metal" })); });
  // the clock crystal
  const xt = { x: 28, y: 4, w: 24, d: 10, r: 5 };
  put(box(28, 4, 52, 14, 0, 6), S(k.slabOf({ ...xt, x: 26.5, y: 2.5, w: 27, d: 13, r: 6 }, 0, 1, P, 6), { tone: "mid" }) + S(k.slabOf(xt, 1, 5, P, 8, 0.8), { tone: "hi", crease: "mid", className: "ln-metal" }));
  // a control chip and passives in the middle
  const ch = box(-26, -22, 2, 4, 0, 4);
  const pins = range(7).map((i) => slab(box(-24 + i * 3.7, 4, -22.4 + i * 3.7, 6, 0, 1), "hi", { crease: "none" }) + slab(box(2, -20.4 + i * 3.5, 4, -19 + i * 3.5, 0, 1), "hi", { crease: "none" })).join("");
  put(box(-26, -22, 4, 6, 0, 4), slab(ch, "hi", { crease: "mid", cls: "ln-chip" }) + pins + L(k.planOutline({ x: -23.4, y: -19.4, w: 22.8, d: 20.8, r: 1 }, 4, P, 2), { tone: "faint" }) + D([at([-20.5, -16.5, 4])], { size: 0.9 }));
  for (const [x, y] of [[-44, -20], [-44, -13], [-44, -6], [14, -20], [22, -20], [30, -20], [66, -20], [66, -12], [66, -4]]) { const c = box(x, y, x + 5, y + 2.8, 0, 2.2); put(c, slab(c, "mid", { crease: "none", cls: "ln-metal" })); }
}
function postTraces() {
  return card("post", L(range(3).map((i) => poly([[-160 + i * 4, 46, 0], [-160 + i * 4, 55, 0]]) + poly([[-120 + i * 4, 46, 0], [-120 + i * 4, 55, 0]])).join(""), { tone: "mid" }));
}
// the packet on its way back to the processor: frame, 3 header words, 1 data word, check
const CARS = [[-4, 3.5], [0.6, 11], [12.6, 11], [24.6, 11], [37, 11], [49.4, 6]];
function packet() {
  const g = CARS.slice().map(([x, w], i) => {
    const b = box(x, 42 - 6.4, x + w, 42 + 6.4, 0.8, i === 4 ? 6 : 3.4);
    const bytes = w > 8 ? L([1, 2, 3].map((q) => poly([[x + (q * w) / 4, 35.6, b.z1], [x + (q * w) / 4, 48.4, b.z1]])).join(""), { tone: "lo" }) : "";
    return slab(b, "hi", { crease: "mid", cls: i === 4 ? "ln-metal" : undefined }) + bytes;
  });
  return `<g data-part="packet">${card("tlp", g.join(""))}</g>`;
}

// ---------- the probe: from the scope's input to the receiver ----------
const TIP = [77, MF, 57];
const bez = (a, b, c, d, n) => range(n + 1).map((i) => { const t = i / n, u = 1 - t; return [0, 1, 2].map((q) => u ** 3 * a[q] + 3 * u * u * t * b[q] + 3 * u * t * t * c[q] + t ** 3 * d[q]); });
const CABLE = bez([BNC.x, F + 7, BNC.z], [BNC.x + 4, -40, BNC.z - 4], [-14, -28, -4], [46, -31, 54], 30);
function probe() {
  const d = poly(CABLE), out = [];
  out.push(`<path class="ln-cable-edge" d="${d}"/><path class="ln-cable" d="${d}"/>`);
  out.push(slab(box(44, -33.5, 66, -29.5, 51.6, 56.4), "hi", { r: 1, crease: "mid" }));
  out.push(L(vlY(-29.5, 49, 51.6, 56.4) + vlY(-29.5, 51, 51.6, 56.4), { tone: "mid" }));
  out.push(`<path class="ln-tip" d="${poly([[66, -31, 54.4], [TIP[0], TIP[1], TIP[2]]])}"/>`, D([at(TIP)], { size: 1.4, tone: "hi" }));
  return card("eye-diagram", out.join(""));
}

// ---------- signal paths ----------
const up = (pts, z) => pts.map(([x, y]) => [x, y, z]);
const serTx = [[SERX[0] + 2, 23, DZ + 1.6], [SERX[1] - 6, 23, DZ + 5], [-90, 23, DZ], [-79.5, 23, 8.2]];
const cardIn = [[113.6, CF + 1, 8], [113.6, CF, 16], [113.6, PF, 34], [110, MF, 45]];
const wp = WP[WP.length - 1][0] > 110 ? WP : WN; // the right-hand wire
const inEye = [[110, MF, 57], [110, MF, 66]];
const PATHS = {
  m20: [...serTx, ...up(wp, 1), ...cardIn, ...inEye],
  m21: [...serTx, ...up(wp, 1)],
  m22: [[40, 60 + (wp === WP ? GAP : -GAP) * 0, 1], ...up(wp.slice(3), 1).flatMap((p, i) => (p[1] === 19 ? [p, [p[0], CAPY[1], 11], [p[0], CAPY[0], 11]] : [p])), ...cardIn.slice(0, 3)],
  m23: [...cardIn, [110, MF, 57], [82, MF, 57], TIP, [66, -29.5, 54], ...CABLE.slice().reverse(), [-90, F, 24], [-102, F, 41], [-136, F, 41]],
  m24: [[88, MF, 82.6], [88, MF, 45], [91.6, PF, 34], [91.6, CF + 3, 23], [91.6, CF + 1, 8], ...up(offset(RX, -GAP), 1), [-79.5, 2, 8.2], [-90, 2, DZ], [SERX[0] + 4, 0, DZ + 1.6], [-116, 40, SUBZ], [-116, 46, 8], [-116, 55, 0], [-116, 62, 4], [-116, 46, 0], [-156, 46, 0], [-156, 55, 0], [-153, 64, 6]],
};

// ---------- assemble ----------
processor(); slotAndCard(); caps(); smallParts();
const body = [bench(), scope(), board(), postTraces(), `<g data-part="pairs">${pairs()}</g>`, packet(), paint(items), probe()];
const mid = (w, s) => cut(w, s, s + 0.1)[0];

J.write({
  file: "lane",
  fig: "Fig 5",
  title: "Une voie, jusqu'au signal",
  label:
    "Un morceau de carte mère posé sur un établi, son bord avant découpé en gradins qui montrent la résine, le plan de cuivre et les couches internes. À gauche, le processeur dans son socket, capot coupé, avec ses blocs SerDes au bord de la puce. Deux paires de pistes en partent vers le slot. Sur la paire aller, un bloc en relief par bit, tantôt sur un fil, tantôt sur l'autre, de plus en plus bas ; deux condensateurs, coupés pour montrer leurs plaques, la traversent. Dans le slot ouvert se dresse une carte graphique nue, dont la puce montre son récepteur : amplificateur, prises de correction, registres. À l'arrière, un oscilloscope relié au récepteur par une sonde affiche un diagramme de l'œil. À l'avant gauche, l'afficheur de code POST et la mémoire du firmware.",
  caption:
    "Une voie PCIe 5.0 de bout en bout. Sur la paire aller, chaque bloc est un bit de 5 mm : il est posé sur le fil au potentiel haut, et sa hauteur montre la tension qui reste (la baisse est adoucie : au pire autorisé, il n'en reste qu'un soixantième). Le trajet mesure environ 12 cm à cette échelle ; la largeur des pistes, les condensateurs et les circuits des puces sont très agrandis.",
  body,
  paths: PATHS,
  readouts: {
    m20: "un fil monte, l'autre descend",
    m21: "31 ps par bit ≈ 5 mm de piste",
    m22: "≈ 220 nF · le continu est bloqué",
    m23: "− 36 dB au pire ≈ 1/60 de l'amplitude",
    m24: "0x10DE → NVIDIA · ≈ 1 µs",
  },
  holds: { m23: 1.8, m24: 1.6 },
  anchors: {
    serdes: [SERX[0] + 5, 14, DZ + 1.6],
    "differential-pair": [...mid(WN, 158), 4],
    trace: [...mid(WP, 44), 5],
    "ac-coupling": [118.5, 2, 11],
    impedance: [136, 84.5, ZD],
    equalization: [98, MF, 60],
    "eye-diagram": [-105, F, 67],
    tlp: [2, 42, 3.4],
    "pcie-link": [150, -35, SL.h],
    enumeration: [88, MF, 83],
    post: [-153, 60, 6],
  },
  en: {
    title: "One lane, down to the signal",
    label:
      "A piece of motherboard on a bench, its front edge cut in terraces that show the resin, the copper plane and the inner layers. On the left, the processor in its socket, its lid cut away, with the SerDes blocks on the edge of the die. Two pairs of traces run from it to the slot. On the outgoing pair, one raised block per bit, now on one wire, now on the other, lower and lower; two capacitors, cut to show their plates, sit across it. In the opened slot stands a bare graphics card whose chip shows its receiver: amplifier, correction taps, registers. At the back, an oscilloscope connected to the receiver by a probe shows an eye diagram. At the front left, the POST code display and the firmware memory.",
    caption:
      "One PCIe 5.0 lane from end to end. On the outgoing pair, each block is one bit, 5 mm long: it sits on the wire at the higher voltage, and its height shows the voltage left (the drop is softened: in the worst case allowed, only a sixtieth remains). The route is about 12 cm at this scale; the trace width, the capacitors and the circuits on the chips are greatly enlarged.",
    readouts: {
      m20: "one wire rises, the other falls",
      m21: "31 ps per bit ≈ 5 mm of trace",
      m22: "≈ 220 nF · steady current blocked",
      m23: "− 36 dB at worst ≈ 1/60 of the swing",
      m24: "0x10DE → NVIDIA · ≈ 1 µs",
    },
  },
  extraLive: `
${eyePath.toString()}
const q = (n) => svg.querySelector('[data-part="' + n + '"]');
const eye = q('eye'), eyeLine = eye.firstElementChild, slicer = eye.lastElementChild, wa = q('wa'), wb = q('wb'), packet = q('packet'), d4 = q('d4'), d7 = q('d7');
const flashes = [...svg.querySelectorAll('[data-bit]')];
const BITS = ${JSON.stringify(BITS)}, NBITS = ${JSON.stringify(TOPS.length)};
let time = 0, lastOpen = 1;
// a bit pattern on the screen: sgn flips it, mid lifts it off the zero line, amp its height
function wave(shift, sgn, mid, amp, n) {
  let d = '';
  const v = (i) => (BITS[((i % 26) + 26) % 26] ? 1 : -1) * sgn;
  for (let s = 0; s <= 96; s++) {
    const t = (s / 96) * n + shift, i = Math.floor(t), f = t - i, u = Math.min(1, f / 0.3), e = u * u * (3 - 2 * u);
    d += (s ? 'L' : 'M') + (-170 + (s / 96) * 68).toFixed(1) + ' ' + (-(41 + mid + amp * (v(i - 1) + (v(i) - v(i - 1)) * e))).toFixed(1);
  }
  return d;
}
function setEye(o) { if (Math.abs(o - lastOpen) > 0.004) { eyeLine.setAttribute('d', eyePath(o)); lastOpen = o; } slicer.style.opacity = Math.max(0, (o - 0.7) / 0.3).toFixed(2); }
function phaseShow(index) {
  eye.style.opacity = index < 3 ? '0' : '1';
  wa.style.opacity = index < 3 ? '1' : '0';
  wb.style.opacity = index === 0 || index === 2 ? '1' : '0';
  setEye(1);
  packet.removeAttribute('transform');
  d4.style.opacity = '1'; d7.style.opacity = '0';
  flashes.forEach((el) => { el.style.opacity = '0'; });
}
function phaseFrame({ index, d, total, dt, calm }) {
  const p = calm ? 1 : Math.min(1, d / (total || 1));
  if (!calm) time += dt;
  if (index === 0) { wa.setAttribute('d', wave(-time * 0.7, 1, 0, 14, 6)); wb.setAttribute('d', wave(-time * 0.7, -1, 0, 14, 6)); }
  if (index === 1) wa.setAttribute('d', wave(-time * 1.4, 1, 0, 16, 20));
  if (index === 2) { wa.setAttribute('d', wave(-time * 0.7, 1, -9, 8, 8)); wb.setAttribute('d', wave(-time * 0.7, 1, 14, 8, 8)); }
  // the blocks brighten under the pulse, then all along the pair when several bits travel at once
  if (index < 2) flashes.forEach((el) => {
    const i = +el.dataset.bit;
    const o = index === 1 ? (calm ? (i % 2 ? 0.75 : 0.2) : 0.2 + 0.7 * Math.pow(0.5 + 0.5 * Math.cos((i / 4 - time * 0.8) * Math.PI * 2), 2)) : calm ? 0.3 : Math.max(0, 1 - Math.abs(p * (NBITS + 7) - 2.5 - i) / 1.6);
    el.style.opacity = o.toFixed(2);
  });
  if (index === 3) { const u = calm ? 1 : Math.max(0, Math.min(1, (p - 0.12) / 0.8)); setEye(u * u * (3 - 2 * u)); }
  if (index === 4) {
    const u = calm ? 0.5 : Math.max(0, Math.min(1, (p - 0.2) / 0.45)), e = u * u * (3 - 2 * u);
    packet.setAttribute('transform', translateAlong(P, [16 - 26 * e, 0, 0]));
    const on = p > 0.96; d7.style.opacity = on ? '1' : '0'; d4.style.opacity = on ? '0' : '1';
  }
}
`,
  extraCss: `<style>
.ln-bench>.iso-top{fill:var(--anatomy-shade-2)}
.ln-pcb>.iso-top,.ln-mask{fill:var(--anatomy-shade-3)}
.ln-card>.iso-shade[data-shade="3"]{fill:var(--anatomy-face)}
.ln-chip>.iso-shade[data-shade="3"]{fill:var(--anatomy-shade-1)}
.ln-slot>.iso-shade[data-shade="3"]{fill:var(--anatomy-top)}
.ln-cu>.iso-top,.ln-gold{fill:var(--anatomy-lo)}
.ln-metal>.iso-top{fill:var(--anatomy-faint)}
.ln-bit>.iso-top{fill:var(--anatomy-mid)}
.ln-hole,.ln-glass{fill:var(--anatomy-shade-0)}
.ln-gold{stroke:var(--anatomy-mid);stroke-width:.5px}
.ln-id{fill:var(--anatomy-mid)}
.ln-grid{opacity:.6}
.ln-eye{fill:none;stroke:var(--anatomy-hi);stroke-width:.8px;opacity:.6;stroke-linejoin:round}
.ln-slicer{fill:none;stroke:var(--anatomy-lit);stroke-width:1.2px}
.ln-wave{fill:none;stroke:var(--anatomy-hi);stroke-width:1.3px;stroke-linejoin:round}
.ln-wave-b{stroke:var(--anatomy-mid)}
.ln-cable-edge{fill:none;stroke:var(--anatomy-shade-0);stroke-width:5px;stroke-linecap:round}
.ln-cable{fill:none;stroke:var(--anatomy-mid);stroke-width:2.6px;stroke-linecap:round}
.ln-tip{fill:none;stroke:var(--anatomy-hi);stroke-width:1.6px;stroke-linecap:round}
.ln-seg{fill:none;stroke:var(--anatomy-shade-3);stroke-width:1.6px;stroke-linecap:round}
.ln-seg-on{fill:none;stroke:var(--anatomy-hi);stroke-width:2px;stroke-linecap:round}
.ln-flash{fill:var(--anatomy-lit);stroke:none;opacity:0;pointer-events:none}
.hwf-card[data-on] .ln-cu>.iso-top,.hwf-card[data-on] .ln-gold,.hwf-card[data-on] .ln-metal>.iso-top{fill:color-mix(in srgb,var(--anatomy-lit-top) 62%,var(--anatomy-lit))}
.hwf-card[data-on] .ln-bit>.iso-top{fill:color-mix(in srgb,var(--anatomy-lit-top) 30%,var(--anatomy-lit))}
.hwf-card[data-on] .ln-chip>.iso-shade,.hwf-card[data-on] .ln-slot>.iso-shade{fill:var(--anatomy-lit-shade)}
.hwf-card[data-on] .ln-eye,.hwf-card[data-on] .ln-cable,.hwf-card[data-on] .ln-seg-on,.hwf-card[data-on] .ln-tip{stroke:var(--anatomy-lit)}
.hwf-card[data-on] .ln-id{fill:var(--anatomy-lit)}
</style>`,
});
