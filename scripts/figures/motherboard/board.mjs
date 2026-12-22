// Phase « La carte et ses connecteurs » (m01–m04) of the motherboard page journey,
// drawn with the anatomy skill, framed by ../journey.mjs.
// The object: a whole ATX board (305 × 244 mm), rear panel toward the viewer. x runs from the top edge
// of the board (EPS) to its bottom edge (front-panel header), y from the right edge (24-pin) to the
// rear panel. On it: the socket with its processor and load plate, four DIMM slots, two VRM banks (one
// under its heatsink), the PCI Express slots, two M.2 places (one bare, one under its cover), the
// finned chipset heatsink, the coin cell, the super I/O, the firmware flash, the audio corner, the
// SATA and internal headers, the rear connectors; the power cables plugged in, and the case button
// at the end of its two wires.
// 1 world unit = 1 mm.
import { journey } from "../journey.mjs";

// ---------- world ----------
const BOARD = { x: 0, y: 0, w: 305, d: 244, r: 4 };
const PB = 1.6; // top of the PCB
const FACE = 247; // plane of the rear connectors, just past the board edge
const ILM = { x: 50, y: 111, w: 76, d: 62, r: 3 };
const IHS = { x: 69.5, y: 128, w: 37, d: 29, r: 2 };
const DIMM_Y = [76.5, 67.2, 57.9, 48.6];
const DIMM = { x: 20, w: 128, d: 6.6 };
const X16 = [{ x: 170, y0: 112, y1: 201, steel: true }, { x: 231, y0: 112, y1: 201 }, { x: 272, y0: 112, y1: 201 }];
const X1 = [{ x: 211, y0: 176, y1: 201 }, { x: 251.5, y0: 176, y1: 201 }];
const M2A = { x: 133, y: 107, w: 22, d: 80, r: 0.8 };
const M2B = { x: 180, y: 112, w: 22, d: 84, r: 1.5 };
const PCH = { x: 192, y: 21, w: 50, d: 50, r: 2 };
const SIO = { x: 262, y: 46, w: 16, d: 20, r: 0.6 };
const FLASH = { x: 262, y: 82, w: 6, d: 5, r: 0.3 };
const CELL = [172.5, 50];
const ATX = { x: 58, y: 1.6, w: 52, d: 10, r: 0.8 };
const EPS = [{ x: 2, y: 194, w: 10, d: 19.4, r: 0.8 }, { x: 2, y: 172, w: 10, d: 19.4, r: 0.8 }];
const FP = { x: 295, y: 14 }; // front-panel header, 2 × 5 pins
const PANEL = { x: 328, y: 88, w: 34, d: 34, r: 6 };
const BTN = [345, 105];
const Z0 = -1; // the ground the panel rests on

const J = await journey({
  page: "motherboard",
  phase: "board",
  fit: [
    [0, 0, 0], [305, 0, 0], [0, 247, 0], [305, 244, 0], [305, 244, -1], [12, FACE, 24], [PANEL.x + PANEL.w, PANEL.y + 6, -1],
    [ATX.x, -30, 42],
  ],
  azimuth: 45,
  elevation: 39,
  width: 760,
  height: 500,
  pad: 14,
});
const { k, P, at, S, L, D, poly, card } = J;
const wrap = (cls, svg) => `<g class="${cls}">${svg}</g>`;
const slab = (plan, z, h, tone = "mid", { steps = 2, bevel = 0, crease = "faint", inner = "" } = {}) => S(k.slabOf({ r: 0.3, ...plan }, z, h, P, steps, bevel), { tone, crease, inner });
const box = (x, y, w, d, r = 0.3) => ({ x, y, w, d, r });
const top = (pts, z, closed = false) => poly(pts.map(([x, y]) => [x, y, z]), closed);
const outline = (p, z, steps = 2) => k.planOutline({ r: 0, ...p }, z, P, steps);
const shade = (d, n = 0) => `<path class="iso-shade" data-shade="${n}" d="${d}"/>`;
const hole = (d) => `<path class="mb-hole" d="${d}"/>`;
const range = (n, f = (i) => i) => Array.from({ length: n }, (_, i) => f(i));

// a cable: a round tube of constant width along a 3D polyline
function tube(points, r, { tone = "mid", cls = "", end = true } = {}) {
  const p = points.map(at), w = r * k.cameraOf(P).k;
  const left = [], right = [];
  p.forEach((q, i) => {
    const a = p[Math.max(0, i - 1)], b = p[Math.min(p.length - 1, i + 1)];
    const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1;
    left.push([q[0] - (dy / l) * w, q[1] + (dx / l) * w]);
    right.push([q[0] + (dy / l) * w, q[1] - (dx / l) * w]);
  });
  const body = k.pathOf([...left, ...right.reverse()], true);
  const [ex, ey] = p[p.length - 1];
  const cut = end ? `<circle class="mb-cut" cx="${ex.toFixed(1)}" cy="${ey.toFixed(1)}" r="${w.toFixed(2)}"/>` : "";
  return `<g class="iso-solid mb-wire ${cls}"><path class="iso-top" d="${body}"/><path class="iso-line iso-edge" data-tone="${tone}" d="${body}"/>${cut}</g>`;
}
// a smooth curve through control points (Catmull-Rom)
function curve(pts, per = 8) {
  const out = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const [a, b, c, d] = [pts[Math.max(0, i - 1)], pts[i], pts[i + 1], pts[Math.min(pts.length - 1, i + 2)]];
    for (let s = 0; s < per; s++) {
      const t = s / per;
      out.push([0, 1, 2].map((j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t ** 3)));
    }
  }
  return [...out, pts[pts.length - 1]];
}

// ---------- painter's order: every item carries its bounding box, boxes are compared by separation ----------
const items = [];
function put(b, svg) {
  const [x0, x1, y0, y1, z0, z1] = b;
  const c = k.boxCorners({ x: x0, y: y0, w: x1 - x0, d: y1 - y0 }, z0, z1).map(at);
  items.push({ b, svg, s: [Math.min(...c.map((p) => p[0])), Math.max(...c.map((p) => p[0])), Math.min(...c.map((p) => p[1])), Math.max(...c.map((p) => p[1]))] });
}
const putPlan = (p, z1, svg, z0 = PB) => put([p.x, p.x + p.w, p.y, p.y + p.d, z0, z1], svg);
function ordered() {
  const e = 1e-6, n = items.length;
  const behind = (a, b) => a[1] <= b[0] + e || a[3] <= b[2] + e || a[5] <= b[4] + e;
  const after = items.map(() => []), need = new Array(n).fill(0);
  for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) {
    const a = items[i], b = items[j];
    if (a.s[1] < b.s[0] || b.s[1] < a.s[0] || a.s[3] < b.s[2] || b.s[3] < a.s[2]) continue;
    const ab = behind(a.b, b.b), ba = behind(b.b, a.b);
    if (!ab && !ba) console.warn("boxes meet:", a.b.map((v) => +v.toFixed(1)).join(","), "|", b.b.map((v) => +v.toFixed(1)).join(","));
    if (ab === ba) continue;
    if (ab) { after[i].push(j); need[j]++; } else { after[j].push(i); need[i]++; }
  }
  const out = [], done = new Array(n).fill(false);
  while (out.length < n) {
    let i = need.findIndex((v, m) => !done[m] && v === 0);
    if (i < 0) { console.warn("painter's cycle"); i = done.indexOf(false); }
    done[i] = true;
    out.push(items[i].svg);
    for (const j of after[i]) need[j]--;
  }
  return out.join("");
}

// ---------- the board ----------
const HOLES = [[10, 7], [165, 7], [297, 5.5], [9, 84], [165, 84], [297, 84], [9, 238], [165, 236], [296, 236]];
function pcb() {
  const out = [`<path class="iso-halo" d="${k.haloOf(BOARD, -1, 1, P)}"/>`];
  const z = PB;
  out.push(wrap("mb-pcb", slab(BOARD, 0, PB, "hi", { steps: 8, crease: "lo" })));
  const t = [];
  // memory bus: 40 traces from the socket to the slots, some with length-matching waves
  for (let i = 0; i < 34; i++) {
    const x = 54 + i * 2.05, xe = 32 + i * 3.1;
    const pts = [[x, ILM.y], [x, 106 - Math.abs(i - 16.5) * 0.2]];
    if (i % 3 !== 1) for (let s = 0; s < 5; s++) pts.push([x + (s % 2 ? 0 : 0.95), 105 - s * 1.1 - Math.abs(i - 16.5) * 0.2]);
    pts.push([xe, 97 - Math.abs(i - 16.5) * 0.7], [xe, 81]);
    t.push(top(pts, z));
  }
  // PCI Express lanes: pairs from the socket, round the M.2 place, down to the first slot
  for (let i = 0; i < 9; i++) for (const o of [0, 0.75]) t.push(top([[126, 114 + i * 2.6 + o], [130.5, 114 + i * 2.6 + o]], z), top([[157, 114 + i * 8.4 + o], [165.5, 114 + i * 8.4 + o]], z));
  // processor to chipset link
  for (let i = 0; i < 8; i++) t.push(top([[126, 112 - i * 1.4], [129.5 - i * 0.2, 112 - i * 1.4], [131 + (i % 8) * 0.1, 103 - i * 1.6], [158 - i * 1.1, 103 - i * 1.6], [158 - i * 1.1, 74 - i * 0.6], [185, 62 - i * 2.4], [PCH.x, 62 - i * 2.4]], z));
  // chipset to the lower slots and to the rear panel
  for (let i = 0; i < 6; i++) t.push(top([[227 + i * 1.8, 71], [227 + i * 1.8, 87 - i * 0.7], [237 + i * 1.8, 97 - i * 0.7], [237 + i * 1.8, 205]], z));
  for (let i = 0; i < 8; i++) t.push(top([[197 + i * 2, 71], [197 + i * 2, 100 - i * 0.8], [205 + i * 0.7, 108 - i * 0.8 + i * 1.3], [205 + i * 0.7, 176]], z));
  for (let i = 0; i < 6; i++) t.push(top([[160 - i * 0.1, 205 + i * 1.9], [205 + i * 2, 205 + i * 1.9], [216 + i * 2, 208 + i * 1.9], [286, 208 + i * 1.9]], z));
  // memory slots to the right edge, SATA to the chipset
  for (let i = 0; i < 8; i++) t.push(top([[196 + i * 5, 15], [196 + i * 5, PCH.y]], z));
  // internal headers along the bottom edge
  for (let i = 0; i < 6; i++) t.push(top([[284 - i * 1.2, 70 + i], [284 - i * 1.2, 104 + i * 9], [292, 111 + i * 9]], z));
  out.push(L(t.join(""), { tone: "faint" }));
  // vias
  const v = [];
  for (let i = 0; i < 34; i++) v.push(at([32 + i * 3.1, 82.4 + (i % 2) * 1.4, z]));
  for (let r = 0; r < 3; r++) for (let i = 0; i < 26; i++) v.push(at([52 + i * 2.9, 174.6 + r * 0, z]));
  for (let i = 0; i < 60; i++) v.push(at([160 + (i % 20) * 2.1, 206.5 + Math.floor(i / 20) * 14, z]));
  for (let i = 0; i < 40; i++) v.push(at([116 + (i % 8) * 3.4, 20 + Math.floor(i / 8) * 5, z]));
  for (let i = 0; i < 36; i++) v.push(at([246 + (i % 6) * 2.6, 106 + Math.floor(i / 6) * 11, z]));
  out.push(D(v, { size: 0.45, tone: "mid" }));
  // the audio zone, cut off from the rest of the copper by a line of bare board
  out.push(L(top([[222, 244], [222, 215], [228, 207], [288, 207], [288, 226]], z), { tone: "lo" }));
  // silkscreen frames
  const silk = [box(ATX.x - 2, 0.6, ATX.w + 4, 13), box(127, 4, 26, 16), box(SIO.x - 3, SIO.y - 3, SIO.w + 6, SIO.d + 6), box(FP.x - 2.4, FP.y - 2.4, 8.2, 15.2), box(M2A.x - 1.5, M2A.y - 7, M2A.w + 3, 95)];
  out.push(L(silk.map((p) => outline(p, z)).join(""), { tone: "lo" }));
  // mounting holes with their plated ring, on the ATX grid
  for (const [x, y] of HOLES) {
    out.push(`<path class="mb-pad" d="${k.ring(x, y, 4, z, P, 28)}"/>`, hole(k.ring(x, y, 2, z, P, 22)));
    out.push(L(k.ring(x, y, 4, z, P, 28), { tone: "mid" }) + D(k.circleRing(x, y, 3, 8).map(([a, b]) => at([a, b, z])), { size: 0.45, tone: "hi" }));
  }
  return card("atx-board", out.join(""));
}

// ---------- small parts ----------
function smd(x, y, along = "x", s = 1, tone = "mid", ids = "") {
  const p = along === "x" ? box(x - 1.1 * s, y - 0.6 * s, 2.2 * s, 1.2 * s, 0) : box(x - 0.6 * s, y - 1.1 * s, 1.2 * s, 2.2 * s, 0);
  const svg = slab(p, PB, 0.9 * s, tone, { crease: "none" });
  putPlan(p, PB + 0.9 * s, ids ? card(ids, svg) : svg);
}
function can(x, y, r, h, ids, cls = "mb-metal") {
  const zt = PB + h;
  const c = r * 0.55;
  const svg = wrap(cls, S(k.cylinder(x, y, r, PB, h, P, 28), { tone: "hi" })) + L(k.ring(x, y, r * 0.78, zt, P, 24) + top([[x - c, y - c], [x + c, y + c]], zt) + top([[x - c, y + c], [x + c, y - c]], zt), { tone: "lo" });
  put([x - r, x + r, y - r, y + r, PB, zt], ids ? card(ids, svg) : svg);
}
// a chip with leads on its two visible sides
function chip(p, h, ids, { nx = 0, ny = 0, tone = "hi", mark = true } = {}) {
  const zt = PB + h, leads = [];
  for (let i = 0; i < nx; i++) { const x = p.x + ((i + 0.5) * p.w) / nx; leads.push(poly([[x, p.y + p.d, PB + h * 0.5], [x, p.y + p.d + 0.8, PB + h * 0.4], [x, p.y + p.d + 1.4, PB]])); }
  for (let i = 0; i < ny; i++) { const y = p.y + ((i + 0.5) * p.d) / ny; leads.push(poly([[p.x + p.w, y, PB + h * 0.5], [p.x + p.w + 0.8, y, PB + h * 0.4], [p.x + p.w + 1.4, y, PB]])); }
  const svg = slab(p, PB, h, tone, { crease: "lo", bevel: 0.3 }) + L(leads.join(""), { tone: "hi" }) + (mark ? L(k.ring(p.x + 2, p.y + 2, 0.7, zt, P, 12), { tone: "mid" }) : "");
  put([p.x, p.x + p.w + (ny ? 1.4 : 0), p.y, p.y + p.d + (nx ? 1.4 : 0), PB, zt], ids ? card(ids, svg) : svg);
}
// a bare pin header: base strip and gold pins; skip = missing pins (the key)
function header(x, y, nx, ny, ids, { h = 8, skip = [], shroud = false } = {}) {
  const g = 2.54, p = box(x - 1.27, y - 1.27, nx * g, ny * g);
  const out = [slab(p, PB, 2.4, "mid")];
  for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) if (!skip.includes(`${i},${j}`)) out.push(wrap("mb-gold", slab(box(x + i * g - 0.45, y + j * g - 0.45, 0.9, 0.9, 0), PB + 2.4, h - 2.4, "hi", { crease: "none" })));
  putPlan(p, PB + h, ids ? card(ids, out.join("")) : out.join(""));
}

// ---------- socket ----------
function socket() {
  const out = [], z = PB;
  out.push(wrap("mb-metal", slab(ILM, z, 1.8, "hi", { steps: 4, bevel: 0.5, crease: "lo" })));
  const zi = z + 1.8;
  // the window of the load plate, the plastic body of the socket, the processor in it
  const win = { x: ILM.x + 12, y: ILM.y + 9, w: 52, d: 44, r: 3 };
  out.push(hole(outline(win, zi, 4)), L(outline(win, zi, 4), { tone: "mid" }));
  out.push(slab(box(66, 123.5, 45, 37.5, 0.8), zi - 0.6, 1.5, "mid", { crease: "lo" }));
  const caps = [];
  for (let i = 0; i < 9; i++) caps.push([72 + i * 4, 125.3], [72 + i * 4, 159.3]);
  out.push(D(caps.map(([x, y]) => at([x, y, zi + 0.9])), { size: 0.7, tone: "hi" }));
  out.push(wrap("mb-ihs", slab(IHS, zi + 0.9, 2.4, "hi", { steps: 4, bevel: 0.7, crease: "mid" })));
  const zt = zi + 3.3;
  out.push(L(outline(k.insetPlan(IHS, 2.6), zt, 3), { tone: "mid" }));
  out.push(L(range(4, (i) => top([[76, 134 + i * 3.4], [76 + [21, 15, 19, 9][i], 134 + i * 3.4]], zt)).join(""), { tone: "mid", free: true }));
  // clamping tabs pressing on the lid, hinge and screws of the frame
  out.push(wrap("mb-metal", slab(box(83, 119, 10, 10.5, 1), zi, 2.6, "hi") ), wrap("mb-metal", slab(box(83, 155.5, 10, 10.5, 1), zi, 2.6, "hi")));
  for (const [x, y] of [[55.5, 116], [120.5, 116], [55.5, 168], [120.5, 168]]) out.push(wrap("mb-metal", S(k.cylinder(x, y, 2.8, zi, 1.4, P, 20), { tone: "hi" })) + L(top([[x - 1.5, y - 1.5], [x + 1.5, y + 1.5]], zi + 1.4), { tone: "lo" }));
  // the lever, folded down along the frame, with its hook
  out.push(wrap("mb-ihs", slab(box(60, 169.4, 56, 1.8, 0.8), zi, 1.8, "hi", { crease: "none" }) + slab(box(110, 171.2, 9, 4.6, 1.2), zi, 1.8, "hi")));
  put([ILM.x, ILM.x + ILM.w, ILM.y, ILM.y + ILM.d + 3, PB, zt], card("socket", out.join("")));
  // cooler holes around it
  // decoupling along the frame
  for (let i = 0; i < 9; i++) smd(58 + i * 7.4, 107.8, "x", 0.8);
}

// ---------- memory slots ----------
function dimms() {
  DIMM_Y.forEach((yc, n) => {
    const out = [], y = yc - DIMM.d / 2, zt = PB + 8;
    const latch = (x, open) => slab(box(x, y - 0.3, 6.5, DIMM.d + 0.6, 0.8), PB, 13, "hi", { crease: "lo", bevel: 0.4 }) + hole(outline(box(x + 1.4, yc - 1, 3.7, 2, 0.4), PB + 13));
    out.push(latch(DIMM.x - 6.5));
    out.push(wrap(n % 2 ? "mb-slot-b" : "mb-slot-a", slab(box(DIMM.x, y, DIMM.w, DIMM.d, 0.4), PB, 8, "hi", { crease: "lo" })));
    // the groove, its key, the two rows of gold contacts
    const key = DIMM.x + 62;
    for (const [a, b] of [[DIMM.x + 2, key], [key + 3, DIMM.x + DIMM.w - 2]]) {
      out.push(hole(outline(box(a, yc - 1.4, b - a, 2.8, 0.3), zt)));
      out.push(L(range(Math.floor((b - a) / 1.7), (i) => top([[a + 1 + i * 1.7, yc - 1.4], [a + 1 + i * 1.7, yc + 1.4]], zt)).join(""), { tone: "mid" }));
    }
    out.push(latch(DIMM.x + DIMM.w));
    put([DIMM.x - 6.5, DIMM.x + DIMM.w + 6.5, y - 0.3, y + DIMM.d + 0.3, PB, PB + 13], card("dimm-slots", out.join("")));
  });
}

// ---------- processor power ----------
function choke(x, y, ids = "vrm") {
  const p = box(x - 4.4, y - 4.4, 8.8, 8.8, 0.8), zt = PB + 8;
  putPlan(p, zt, card(ids, slab(p, PB, 8, "hi", { crease: "lo", bevel: 0.5 }) + L(outline(k.insetPlan(p, 1.8), zt), { tone: "mid" }) + D([at([x, y, zt])], { size: 0.8, tone: "mid" })));
}
function vrm() {
  // left bank, bare: caps, chokes, power stages from the socket outward
  for (let i = 0; i < 8; i++) {
    const x = 48 + i * 10.4;
    can(x, 180.4, 3, 8, "vrm");
    choke(x, 189.4);
    const p = box(x - 3, 197, 6, 5.4, 0.3);
    putPlan(p, PB + 1.2, card("vrm", slab(p, PB, 1.2, "hi", { crease: "lo" }) + D([at([x - 1.8, 198.2, PB + 1.2])], { size: 0.6, tone: "hi" })));
    smd(x, 205, "x", 0.8, "mid", "vrm");
  }
  // top bank: chokes and caps in front of the finned heatsink that covers its power stages
  for (let i = 0; i < 6; i++) { choke(37, 113 + i * 10.4); can(45, 113 + i * 10.4, 2.6, 7, "vrm"); }
  const sink = [], hx = 15, hw = 15, hy = 107, hd = 62;
  sink.push(slab(box(hx, hy, hw, hd, 0.8), PB, 5, "hi", { crease: "lo" }));
  for (let i = 0; i < 5; i++) sink.push(wrap("mb-metal", slab(box(hx + 0.6 + i * 3, hy, 1.7, hd, 0.2), PB + 5, 12, "hi", { crease: "lo" })));
  put([hx, hx + hw, hy, hy + hd, PB, PB + 17], card("vrm", sink.join("")));
  // phase controller
  chip(box(130.5, 192, 7, 7), 1.1, "vrm", { nx: 7, ny: 7 });
}

// ---------- power connectors ----------
// nx × ny cells of 4.2 mm; the plug sits on the header, its wires leave toward `dir`
function cells(p, nx, ny, z) {
  const gx = p.w / nx, gy = p.d / ny, out = [];
  for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) out.push(box(p.x + i * gx + 0.75, p.y + j * gy + 0.75, gx - 1.5, gy - 1.5, 0.7));
  return { holes: hole(out.map((c) => outline(c, z)).join("")), rims: out.map((c) => outline(c, z)).join(""), mid: out.map((c) => [c.x + c.w / 2, c.y + c.d / 2]) };
}
const HEAD_H = 10, PLUG_H = 9;
const WIRE = {
  atx: (i, j) => { const x = ATX.x + (i + 0.5) * (ATX.w / 12), y = ATX.y + (j + 0.5) * 5; const lift = j ? 9 : 5; const zt = PB + HEAD_H + PLUG_H; return curve([[x, y, zt - 0.5], [x, y - 0.6, zt + lift * 0.6], [x, y - 7 - j * 3, zt + lift + 3], [x, -17, zt + 3.4 + j * 2.6], [x, -31, zt - 4 + j * 2.6]]); },
  eps: (j, i) => { const x = EPS[0].x + (i + 0.5) * 5, y = EPS[0].y + (j + 0.5) * (EPS[0].d / 4); const lift = i ? 9 : 5; const zt = PB + HEAD_H + PLUG_H; return curve([[x, y, zt - 0.5], [x - 0.6, y, zt + lift * 0.6], [x - 7 - i * 3, y, zt + lift + 3], [-17, y, zt + 3.4 + i * 2.6], [-31, y, zt - 4 + i * 2.6]]); },
};
const VSB = 8; // the 5 V standby wire: pin 9, in the row that faces the board (the clip is on the outer side)
function atx() {
  const out = [], b = (svg) => out.push(card("atx-connector", svg));
  b(slab(ATX, PB, HEAD_H, "hi", { crease: "lo" }) + L(range(11, (i) => k.segment([ATX.x + (i + 1) * (ATX.w / 12), ATX.y + ATX.d, PB], [ATX.x + (i + 1) * (ATX.w / 12), ATX.y + ATX.d, PB + HEAD_H], P)).join(""), { tone: "faint" }));
  const plug = { x: ATX.x + 0.6, y: ATX.y + 0.6, w: ATX.w - 1.2, d: ATX.d - 1.2, r: 0.6 }, zp = PB + HEAD_H, zt = zp + PLUG_H;
  b(wrap("mb-plug", slab(plug, zp, PLUG_H, "hi", { crease: "lo" })));
  const c = cells(ATX, 12, 2, zt);
  b(c.holes + L(c.rims, { tone: "lo" }));
  b(L(k.sideSeam(plug, zp + 2.4, P, 2), { tone: "faint" }));
  for (const j of [0, 1]) for (let i = 0; i < 12; i++) {
    const sb = j === 1 && i === VSB;
    out.push(card(sb ? "standby-power" : "atx-connector", tube(WIRE.atx(i, j), 1.25, { cls: sb ? "mb-vsb" : i % 3 === 1 ? "mb-dark" : "" })));
  }
  put([ATX.x, ATX.x + ATX.w, -34, ATX.y + ATX.d, PB, 42], out.join(""));
}
function eps() {
  // the first connector carries its plug, the second (optional) is empty
  const [a, b] = EPS, out = [], zt = PB + HEAD_H + PLUG_H;
  out.push(slab(a, PB, HEAD_H, "hi", { crease: "lo" }));
  out.push(wrap("mb-plug", slab({ x: a.x + 0.6, y: a.y + 0.6, w: a.w - 1.2, d: a.d - 1.2, r: 0.6 }, PB + HEAD_H, PLUG_H, "hi", { crease: "lo" })));
  const c = cells(a, 2, 4, zt);
  out.push(c.holes + L(c.rims, { tone: "lo" }), slab(box(a.x + a.w, a.y + 6, 2.2, 7.4, 0.5), PB + 5, 13, "hi", { crease: "lo" }));
  for (const i of [0, 1]) for (let j = 0; j < 4; j++) out.push(tube(WIRE.eps(j, i), 1.25, { cls: i ? "" : "mb-dark" }));
  put([-34, a.x + a.w + 2.2, a.y, a.y + a.d, PB, 42], card("eps-connector", out.join("")));
  const e = cells(b, 2, 4, PB + HEAD_H);
  put([b.x, b.x + b.w + 2, b.y, b.y + b.d, PB, PB + HEAD_H], card("eps-connector", slab(b, PB, HEAD_H, "hi", { crease: "lo" }) + e.holes + L(e.rims, { tone: "mid" }) + D(e.mid.map(([x, y]) => at([x, y, PB + HEAD_H])), { size: 0.9, tone: "hi" }) + slab(box(b.x + b.w, b.y + 7, 2, 5.4, 0.4), PB + 6, 4, "hi")));
}

// ---------- standby supply: regulator, coil, caps and the light that glows while the PC is plugged in ----------
const LED = [150, 16];
function standby() {
  const reg = box(131, 7, 8, 7, 0.4), id = "standby-power";
  put([128, 139, 7, 14, PB, PB + 2.4], card(id, wrap("mb-metal", slab(box(128, 7.6, 3, 5.8, 0.2), PB, 0.8, "hi", { crease: "none" })) + slab(reg, PB, 2.4, "hi", { crease: "lo", bevel: 0.4 }) + L(k.ring(133.4, 9.4, 0.8, PB + 2.4, P, 12), { tone: "mid" })));
  putPlan(box(142, 5.6, 7, 7), PB + 4, card(id, slab(box(142, 5.6, 7, 7, 1), PB, 4, "hi", { crease: "lo" }) + L(k.ring(145.5, 9.1, 2.4, PB + 4, P, 20), { tone: "mid" })));
  for (const [x, y] of [[131, 17.4], [135, 17.4], [139, 17.4]]) smd(x, y, "x", 1, "hi", id);
  const [x, y] = LED;
  putPlan(box(x - 1.8, y - 1.1, 3.6, 2.2), PB + 1.4, card(id, `<g data-part="glow"><circle class="mb-glow" cx="${at([x, y, 3])[0].toFixed(1)}" cy="${at([x, y, 3])[1].toFixed(1)}" r="8"/></g>` + wrap("mb-led", slab(box(x - 1.8, y - 1.1, 3.6, 2.2, 0.3), PB, 1.4, "hi", { crease: "none" }))));
}
// the standby rail: from pin 9 to the regulator, then to the chipset and the super I/O
const RAIL = [[ATX.x + (VSB + 0.5) * (ATX.w / 12), 11.6], [ATX.x + (VSB + 0.5) * (ATX.w / 12), 18.5], [124, 18.5], [128, 14], [128, 10.5]];
const RAIL2 = [[149, 9], [154, 9], [160, 17.6], [246, 17.6], [252, 23], [252, 52], [SIO.x, 52]];
const FPT = [[FP.x - 1.2, 16.5], [285, 16.5], [285, 52], [SIO.x + SIO.w + 1.4, 52]];
const SIOT = [[SIO.x, 58], [248, 58], [246, 56], [PCH.x + PCH.w, 56]];
function rails() {
  const z = PB, off = (pts, d) => pts.map(([x, y]) => [x + d, y + d]);
  const strip = (pts, tone = "lo") => L([0, 1.1, 2.2].map((d) => top(off(pts, d), z)).join(""), { tone });
  return card("standby-power", strip(RAIL) + strip(RAIL2)) + card("front-panel", L([0, 1.4].map((d) => top([[FP.x - 1.2, 16.5 + d], [285 - d, 16.5 + d], [285 - d, 52 + d], [SIO.x + SIO.w + 1.4, 52 + d]], z)).join(""), { tone: "lo" })) + card("super-io", L([0, 1.4, 2.8].map((d) => top([[SIO.x, 58 + d], [248 - d, 58 + d], [246 - d, 56 + d], [PCH.x + PCH.w, 56 + d]], z)).join(""), { tone: "lo" }));
}

// ---------- expansion slots ----------
function pcie() {
  const slot = ({ x, y0, y1, steel }) => {
    const zt = PB + 11, h = 11, w = 7.4, out = [], gold = [];
    out.push(wrap(steel ? "mb-metal" : "mb-slot-a", slab(box(x - w / 2, y0, w, y1 - y0, 0.6), PB, h, "hi", { crease: "lo" })));
    // groove, key bar 11 mm from the end that faces the rear panel, contacts
    const key = y1 - 13.5;
    for (const [a, b] of [[y0 + 1.6, key], [key + 1.9, y1 - 1.6]]) {
      out.push(hole(outline(box(x - 1.5, a, 3, b - a, 0.3), zt)));
      for (let i = 0; i < Math.floor((b - a) / 1.6); i++) gold.push(top([[x - 1.5, a + 0.9 + i * 1.6], [x + 1.5, a + 0.9 + i * 1.6]], zt));
    }
    out.push(L(gold.join(""), { tone: "mid" }));
    // steel armour: rivets and folds along the side; plain slots: moulded ribs
    const sx = x + w / 2;
    out.push(L(range(steel ? 7 : Math.floor((y1 - y0) / 8), (i) => { const y = y0 + (i + 1) * ((y1 - y0) / (steel ? 8 : Math.floor((y1 - y0) / 8) + 1)); return k.segment([sx, y, PB], [sx, y, zt], P); }).join(""), { tone: "faint" }));
    if (y1 - y0 > 40) {
      // the retention latch at the inner end
      out.unshift(slab(box(x - 3, y0 - 5, 6, 5, 0.6), PB, 13.5, "hi", { crease: "lo" }) + slab(box(x - 4.6, y0 - 8, 9.2, 3, 0.8), PB + 6, 3, "hi"));
      put([x - w / 2 - 0.9, x + w / 2 + 0.9, y0 - 8, y1, PB, PB + 13.5], card("pcie-slot", out.join("")));
    } else put([x - w / 2, x + w / 2, y0, y1, PB, zt], card("pcie-slot", out.join("")));
  };
  X16.forEach(slot);
  X1.forEach(slot);
}

// ---------- M.2 ----------
function m2() {
  // a bare drive in the first place: socket, controller, memory packages, its screw
  const out = [], z = PB + 3, { x, y, w, d } = M2A;
  out.push(slab(box(x, y - 6, w, 7, 0.5), PB, 4.2, "hi", { crease: "lo" }), L(range(17, (i) => top([[x + 1.5 + i * 1.2, y - 2.4], [x + 1.5 + i * 1.2, y + 1]], PB + 4.2)).join(""), { tone: "mid" }));
  out.push(S(k.cylinder(x + w / 2, y + d, 3.2, PB, 1.4, P, 20), { tone: "mid" }));
  out.push(wrap("mb-card", slab({ ...M2A, y: y + 1, d: d - 1 }, z, 0.8, "hi")));
  const chips = [[4, 7, 14, 13], [3, 25, 8, 9], [2.5, 38, 17, 14], [2.5, 55, 17, 14]];
  chips.forEach(([a, b, cw, cd], i) => out.push(wrap(i === 0 ? "mb-metal" : "", slab(box(x + a, y + b, cw, cd, 0.4), z + 0.8, 1.2, "hi", { crease: "lo" })) + L(range(3, (n) => top([[x + a + 2, y + b + 3 + n * 2], [x + a + cw * [0.8, 0.6, 0.7][n], y + b + 3 + n * 2]], z + 2)).join(""), { tone: "faint", free: true })));
  out.push(wrap("mb-metal", S(k.cylinder(x + w / 2, y + d - 0.6, 2.8, z + 0.8, 1, P, 20), { tone: "hi" })) + L(top([[x + w / 2 - 1.5, y + d - 0.6], [x + w / 2 + 1.5, y + d - 0.6]], z + 1.8), { tone: "lo" }));
  put([x, x + w, y - 6, y + d + 3.2, PB, z + 2], card("m2-slot", out.join("")));
  // the second under its aluminium cover
  const c = [], h = 7.5, zt = PB + h;
  c.push(wrap("mb-metal", slab(M2B, PB, h, "hi", { steps: 4, crease: "lo", bevel: 0.6 })));
  for (let i = 0; i < 6; i++) c.push(hole(outline(box(M2B.x + 3.2 + i * 2.8, M2B.y + 14, 1.1, M2B.d - 28, 0.5), zt, 3)));
  for (const yy of [M2B.y + 6, M2B.y + M2B.d - 6]) c.push(L(k.ring(M2B.x + 11, yy, 2.4, zt, P, 20) + top([[M2B.x + 9.6, yy - 1.4], [M2B.x + 12.4, yy + 1.4]], zt), { tone: "mid" }));
  putPlan(M2B, zt, card("m2-slot", c.join("")));
}

// ---------- chipset ----------
function chipset() {
  const out = [], { x, y, w, d } = PCH;
  out.push(wrap("mb-metal", slab(PCH, PB + 0.8, 4.4, "hi", { steps: 4, bevel: 0.5, crease: "lo" })));
  const n = 9, g = (w - 4) / n;
  for (let i = 0; i < n; i++) {
    const fx = x + 2 + i * g;
    // the fins stop around the two spring screws, on opposite corners
    const a = i >= n - 2 ? y + 2 : i < 2 ? y + 12 : y + 2, b = i >= n - 2 ? y + d - 12 : y + d - 2;
    out.push(wrap("mb-metal", slab(box(fx, a, g * 0.52, b - a, 0.3), PB + 5.2, 7.5, "hi", { crease: "lo" })));
    if (i === 1) out.push(screw(x + 6, y + 6));
  }
  out.push(screw(x + w - 6, y + d - 6));
  function screw(cx, cy) { return S(k.cylinder(cx, cy, 2.8, PB + 5.2, 3, P, 22), { tone: "hi" }) + L(top([[cx - 1.6, cy - 1.6], [cx + 1.6, cy + 1.6]], PB + 8.2) + top([[cx - 1.6, cy + 1.6], [cx + 1.6, cy - 1.6]], PB + 8.2), { tone: "lo" }); }
  putPlan(PCH, PB + 12.7, card("chipset", out.join("")));
}

// ---------- coin cell, controllers, internal headers ----------
function logic() {
  const [cx, cy] = CELL, zc = PB + 1.6;
  const out = [slab(box(cx - 12, cy - 11.5, 24, 23, 5), PB, 2.4, "mid", { steps: 5, crease: "lo" })];
  out.push(wrap("mb-ihs", S(k.cylinder(cx, cy, 10, zc, 3.2, P, 56, 0.6), { tone: "hi", crease: "mid" })));
  const zt = zc + 3.2;
  out.push(L(k.ring(cx, cy, 8.4, zt, P, 48), { tone: "mid" }) + L(top([[cx - 5, cy + 0.6], [cx + 1, cy + 0.6]], zt) + top([[cx - 2, cy - 2.4], [cx - 2, cy + 3.6]], zt), { tone: "lo", free: true }));
  // the clip that holds it, and the contact spring opposite
  out.push(wrap("mb-metal", slab(box(cx + 7.4, cy - 3, 4.4, 6, 0.6), PB + 2.4, 3.6, "hi")));
  put([cx - 12, cx + 12, cy - 11.5, cy + 11.5, PB, zt + 1.2], card("cmos-battery", out.join("")));

  chip(SIO, 1.6, "super-io", { nx: 13, ny: 17 });
  chip(FLASH, 1.8, "spi-flash", { nx: 4 });
  for (let i = 0; i < 4; i++) smd(264 + i * 4, 72, "x", 0.8, "mid", "super-io");
  smd(258, 70, "y", 0.8, "mid", "super-io");
  // crystal beside the chipset
  putPlan(box(246, 28, 3, 9, 1.4), PB + 2.4, wrap("mb-metal", slab(box(246, 28, 3, 9, 1.4), PB, 2.4, "hi", { steps: 5 })));

  // SATA: two double right-angle blocks on the right edge
  for (const x of [192, 218]) {
    const p = box(x, -1, 22, 13, 0.8);
    putPlan(p, PB + 9, slab(p, PB, 9, "hi", { crease: "lo" }) + L(top([[x + 11, -1], [x + 11, 12]], PB + 9) + outline(box(x + 3, 1.5, 5, 4, 0.5), PB + 9) + outline(box(x + 14, 1.5, 5, 4, 0.5), PB + 9), { tone: "mid" }));
  }
  // front USB header with its shroud, on the right edge
  const u = box(168, 1.4, 18, 8, 0.8);
  putPlan(u, PB + 9, slab(u, PB, 9, "hi", { crease: "lo" }) + hole(outline(k.insetPlan(u, 1.2), PB + 9)) + D(range(20, (i) => at([170.4 + (i % 10) * 1.5, 4.2 + Math.floor(i / 10) * 2.4, PB + 9])), { size: 0.55, tone: "hi" }));
  // fan headers
  for (const [x, y] of [[20, 30], [38, 30], [252, 5]]) {
    const p = box(x, y, 11, 6, 0.4);
    putPlan(p, PB + 8, slab(p, PB, 2, "mid") + slab(box(x, y, 11, 1.2, 0.2), PB + 2, 6, "hi") + range(4, (i) => wrap("mb-gold", slab(box(x + 1.6 + i * 2.4, y + 3.2, 0.9, 0.9, 0), PB + 2, 5.4, "hi", { crease: "none" }))).join(""));
  }
  // memory supply between the slots and the power connector: coil, caps, chip
  for (const x of [66, 92]) { const p = box(x, 27, 8, 8, 1); putPlan(p, PB + 5, slab(p, PB, 5, "hi", { crease: "lo" }) + L(outline(k.insetPlan(p, 1.8), PB + 5), { tone: "mid" })); }
  for (const x of [80, 106]) can(x, 31, 3, 7, "");
  chip(box(116, 28, 7, 6, 0.3), 1.2, "", { nx: 5, ny: 4 });
  // diagnostic lights by the right edge
  for (let i = 0; i < 4; i++) smd(24 + i * 5, 6, "y", 1, "hi");
  // headers of the bottom edge
  header(296, 100, 2, 5, "", { skip: ["1,4"] });
  header(296, 122, 2, 5, "", { skip: ["1,4"] });
  header(296, 146, 2, 5, "", { skip: ["0,3"] });
  header(296, 176, 1, 4, "", {});
  header(296, 204, 2, 5, "", { skip: ["1,3"] });
}
function audio() {
  // the codec under its can, gold caps on both sides
  const p = box(250, 222, 14, 13, 1);
  putPlan(p, PB + 2.6, wrap("mb-metal", slab(p, PB, 2.6, "hi", { crease: "lo", bevel: 0.4 })) + L(outline(k.insetPlan(p, 2), PB + 2.6), { tone: "lo" }));
  for (const [x, y] of [[230, 216], [230, 226], [240, 216], [240, 226], [272, 216], [272, 226], [282, 216], [282, 226]]) can(x, y, 3.4, 8, "", "mb-goldcan");
}
function scatter() {
  for (const [x, y, a] of [[56, 22, "x"], [62, 22, "x"], [90, 40, "x"], [96, 40, "x"], [118, 38, "x"], [124, 38, "x"], [34, 40, "x"], [42, 20, "x"], [172, 86, "y"], [176, 86, "y"], [180, 86, "y"], [186, 80, "x"], [186, 76, "x"], [160, 100, "y"], [160, 95, "y"], [150, 96, "x"], [218, 78, "x"], [222, 78, "x"], [218, 96, "x"], [222, 96, "x"], [252, 78, "x"], [252, 84, "x"], [276, 88, "x"], [282, 88, "x"], [258, 100, "x"], [264, 100, "x"], [200, 206, "x"], [178, 212, "y"], [184, 212, "y"], [190, 212, "y"], [188, 226, "x"], [194, 226, "x"], [204, 226, "x"], [210, 226, "x"], [250, 212, "x"], [256, 212, "x"], [262, 212, "x"], [284, 40, "y"].slice(0, 3), [270, 30, "x"], [264, 30, "x"], [258, 36, "y"], [276, 30, "x"]]) smd(x, y, a);
  // a network controller and a USB hub behind the rear panel, a clock chip by the first slot
  chip(box(196, 214, 9, 9), 1.1, "", { nx: 8, ny: 8 });
  chip(box(176, 218, 6, 6), 1, "", { nx: 5, ny: 5 });
  chip(box(176, 94, 8, 8), 1.1, "", { nx: 7, ny: 7 });
  chip(box(216, 84, 7, 7), 1.1, "", { nx: 6, ny: 6 });
}

// ---------- rear panel ----------
const face = (x0, z0, x1, z1, r = 0.6, y = FACE) => poly(k.roundedPlan({ x: x0, y: z0, w: x1 - x0, d: z1 - z0, r }, 3).map(([u, z]) => [u, y, z]), true);
function rear() {
  const id = "rear-io";
  const shell = (x0, x1, y0, h, inner, cls = "mb-metal", ribs = true) => {
    const zt = PB + h;
    const svg = wrap(cls, slab(box(x0, y0, x1 - x0, FACE - y0, 0.4), PB, h, "hi", { crease: "lo" })) + (!ribs ? L(top([[(x0 + x1) / 2, y0], [(x0 + x1) / 2, FACE]], zt) + top([[x0, y0 + 5], [x1, y0 + 5]], zt) + k.segment([x1, y0 + 5, PB], [x1, y0 + 5, zt], P) + poly([[x1, y0 + 5, PB + 10], [x1, FACE, PB + 10]]) + poly([[x1, y0 + 5, PB + 20], [x1, FACE, PB + 20]]), { tone: "faint" }) : "") + (ribs ? L(outline(box(x0 + 3, y0 + 4, x1 - x0 - 6, 3, 0.5), zt) + top([[x0, FACE - 3], [x1, FACE - 3]], zt), { tone: "lo" }) : "") + inner;
    put([x0, x1, y0, FACE, PB, zt], card(id, svg));
  };
  const usb = (x, z) => hole(face(x, z, x + 12.6, z + 5.4)) + `<path class="mb-tongue" d="${face(x + 1, z + 2.7, x + 11.6, z + 4.7, 0.2)}"/>` + L(face(x, z, x + 12.6, z + 5.4), { tone: "hi" }) + L(range(4, (i) => poly([[x + 2.4 + i * 2.6, FACE, z + 2.7], [x + 2.4 + i * 2.6, FACE, z + 4.7]])).join(""), { tone: "lo" });
  const trap = (x, z, w, h, c) => poly([[x, FACE, z + h], [x + w, FACE, z + h], [x + w, FACE, z + c], [x + w - c, FACE, z], [x + c, FACE, z], [x, FACE, z + c]], true);
  // HDMI above DisplayPort
  const v = (x, z, d) => hole(d) + L(d, { tone: "hi" }) + `<path class="mb-tongue" d="${face(x + 3, z + 2.2, x + 12.4, z + 3.4, 0.2)}"/>`;
  shell(13, 31, 226, 17, v(14.6, 10.4, trap(14.6, 10.4, 15, 5.4, 1.8)) + v(14.6, 3, poly([[14.6, FACE, 3], [29.6, FACE, 3], [29.6, FACE, 8.4], [16.6, FACE, 8.4], [14.6, FACE, 6.4]], true)));
  // two pairs of USB
  shell(35, 50, 228, 16.4, usb(36.2, 3) + usb(36.2, 11));
  // network socket over two USB
  const RJ = 73, rj = poly([[RJ + 1.6, FACE, 20], [RJ + 13.4, FACE, 20], [RJ + 13.4, FACE, 27.4], [RJ + 10.6, FACE, 27.4], [RJ + 10.6, FACE, 29.6], [RJ + 4.4, FACE, 29.6], [RJ + 4.4, FACE, 27.4], [RJ + 1.6, FACE, 27.4]], true);
  shell(54, 69, 228, 16.4, usb(55.2, 3) + usb(55.2, 11));
  shell(RJ, RJ + 15, 224, 30, usb(RJ + 1.2, 3) + usb(RJ + 1.2, 10.6) + hole(rj) + L(rj, { tone: "hi" }) + L(range(8, (i) => poly([[RJ + 3 + i * 1.28, FACE, 20], [RJ + 3 + i * 1.28, FACE, 23]])).join(""), { tone: "hi" }) + `<path class="mb-led-face" d="${face(RJ + 1.4, 28.4, RJ + 3.6, 30, 0.2)}${face(RJ + 11.4, 28.4, RJ + 13.6, 30, 0.2)}"/>`);
  // USB-C over USB-A
  shell(92, 107, 228, 14.5, usb(93.2, 3) + hole(face(95, 11, 104, 14.2, 1.6)) + L(face(95, 11, 104, 14.2, 1.6), { tone: "hi" }) + `<path class="mb-tongue" d="${face(96.8, 12.2, 102.2, 13, 0.3)}"/>`);
  // antenna posts
  for (const x of [113, 121]) {
    put([x - 3, x + 3, 236, FACE + 5, PB, PB + 10], card(id, wrap("mb-metal", slab(box(x - 3, 236, 6, 10, 0.3), PB, 9, "hi", { crease: "lo" })) + wrap("mb-goldcan", post(x, 6.6))));
  }
  function post(x, z) {
    const ringAt = (y, r) => range(20, (i) => [x + r * Math.cos((i / 20) * 2 * Math.PI), y, z + r * Math.sin((i / 20) * 2 * Math.PI)]);
    const a = ringAt(246, 2.3), b = ringAt(FACE + 4.6, 2.3), hull = k.pathOf(hullOf([...a, ...b].map(at)), true);
    return `<g class="iso-solid"><path class="iso-shade" data-shade="2" d="${hull}"/><path class="iso-top" d="${poly(b, true)}"/><path class="iso-line iso-edge" data-tone="hi" d="${hull}"/></g>` + hole(poly(ringAt(FACE + 4.6, 1.1), true)) + L(range(3, (i) => poly(ringAt(247.4 + i, 2.3).filter(([px, , pz]) => pz - z > -(px - x) - 0.4))).join(""), { tone: "lo" });
  }
  // audio: five jacks and the optical output
  const jack = (x, z) => { const c = (r) => k.sideRing([x, FACE, z], r, "y", P, 24); return `<path class="mb-tongue" d="${c(3.6)}"/>` + L(c(3.6), { tone: "hi" }) + hole(c(1.9)) + L(c(1.9), { tone: "mid" }); };
  let jacks = "";
  for (const x of [134.5, 146.5]) for (const z of [7, 16.6, 26.2]) jacks += x === 134.5 && z === 26.2 ? hole(face(x - 3.4, z - 3.4, x + 3.4, z + 3.4, 1)) + L(face(x - 3.4, z - 3.4, x + 3.4, z + 3.4, 1), { tone: "hi" }) + `<path class="mb-tongue" d="${face(x - 1.4, z - 1.4, x + 1.4, z + 1.4, 1.2)}"/>` : jack(x, z);
  shell(128, 153, 223, 30, jacks, "mb-slot-a", false);
}
function hullOf(points) {
  const pts = [...points].sort((a, b) => a[0] - b[0] || a[1] - b[1]), cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const half = (list) => { const h = []; for (const p of list) { while (h.length >= 2 && cr(h[h.length - 2], h[h.length - 1], p) <= 0) h.pop(); h.push(p); } return h.slice(0, -1); };
  return [...half(pts), ...half(pts.reverse())];
}

// ---------- front panel: header, two wires, the case button ----------
const LEAD = (i) => curve([[FP.x + 0.4, FP.y + 2 + i * 2.5, PB + 13], [FP.x + 1.5, FP.y + 2.4 + i * 2.5, PB + 19], [307 + i * 0.6, 21 + i * 2, PB + 16], [313 + i * 1.2, 31 + i * 1, 7], [321 + i * 1.8, 48, 0.4], [331 + i * 2, 68, 0], [342 + i * 2, 90, 0]]);
function front() {
  header(FP.x + 2.56, FP.y, 1, 5, "front-panel", {});
  header(FP.x, FP.y + 5.08, 1, 3, "front-panel", {});
  const pl = box(FP.x - 1.27, FP.y - 1.27, 2.5, 5);
  putPlan(pl, PB + 13.5, card("front-panel", slab(pl, PB, 2.4, "mid") + wrap("mb-metal", slab(pl, PB + 2.4, 11, "hi", { crease: "lo" }))));
}
function button() {
  const [cx, cy] = BTN, zt = 5;
  const out = [`<path class="iso-halo" d="${k.haloOf(PANEL, Z0, 5, P)}"/>`];
  out.push(slab(PANEL, Z0, zt - Z0, "hi", { steps: 6, bevel: 0.8, crease: "lo" }));
  out.push(L(k.corners(PANEL, 5).map(([x, y]) => k.ring(x, y, 1.3, zt, P, 16)).join(""), { tone: "mid" }));
  out.push(hole(k.ring(cx, cy, 12, zt, P, 48)), L(k.ring(cx, cy, 12, zt, P, 48), { tone: "mid" }));
  const arc = range(25, (i) => { const a = -Math.PI / 4 - Math.PI / 2 + 0.6 + (i / 24) * (2 * Math.PI - 1.2) - Math.PI / 2 + Math.PI / 2; return [cx + 4.6 * Math.cos(a), cy + 4.6 * Math.sin(a)]; });
  const u = [-Math.SQRT1_2, -Math.SQRT1_2];
  out.push(`<g data-part="button">${wrap("mb-ihs", S(k.cylinder(cx, cy, 10.4, zt - 1, 5, P, 56, 0.7), { tone: "hi", crease: "mid" }))}<path class="mb-power" d="${top(arc, zt + 4)}${top([[cx + u[0] * 1, cy + u[1] * 1], [cx + u[0] * 6, cy + u[1] * 6]], zt + 4)}"/></g>`);
  return card("front-panel", out.join(""));
}
const leads = () => card("front-panel", [0, 1].map((i) => tube(LEAD(i), 0.75, { end: false, cls: i ? "" : "mb-dark" })).join(""));

socket(); dimms(); vrm(); atx(); eps(); standby(); pcie(); m2(); chipset(); logic(); audio(); scatter(); rear(); front();
const BODY = [pcb(), rails(), ordered(), leads(), button()];

// ---------- paths for each step ----------
const vsb = WIRE.atx(VSB, 1);
const p3 = (pts, z = PB) => pts.map(([x, y]) => [x, y, z]);
const IHS_Z = PB + 5.1, SLOT = X16[0];
const epsWire = WIRE.eps(3, 1);
const PATHS = {
  // pin 9 of the plugged cable → standby regulator → along the edge → super I/O
  m01: [...[...vsb].reverse(), [vsb[0][0], ATX.y + ATX.d, PB + HEAD_H, "hide"], ...p3(RAIL), [135, 10.5, PB + 2.4], [145.5, 9, PB + 4], ...p3(RAIL2), [SIO.x + 8, SIO.y + 10, PB + 1.6]],
  // memory → processor → first slot: short; then the long way round to the rear sockets
  m02: [[84, DIMM_Y[0], PB + 8], [84, 81, PB], [84, 110, PB], [84, 128, IHS_Z], [88, 142, IHS_Z], [107, 142, IHS_Z], [128, 142, PB + 2], [165, 142, PB + 5], [SLOT.x, 150, PB + 11], [SLOT.x, 201, PB + 11], [SLOT.x, 209, PB], [160, 209, PB], [146, 212, PB], [140, 223, PB + 30], [140, FACE, PB + 30], [146.5, FACE, 16.6]],
  // button → two wires → header → super I/O → chipset
  m03: [[BTN[0], BTN[1], 9], [BTN[0] - 3, PANEL.y, 5], ...[...LEAD(0)].reverse(), [FP.x, FP.y + 2, PB + 5], ...p3(FPT), [SIO.x + 8, SIO.y + 9, PB + 1.6], ...p3(SIOT), [PCH.x + PCH.w - 6, 56, PB + 5], [PCH.x + 25, 46, PB + 12.7]],
  // 12 V: EPS cable → power stage → choke → capacitor → socket
  m04: [...[...epsWire].reverse(), [EPS[0].x + 10, 205, PB + 10], [22, 204, PB], [58.4, 204, PB], [58.4, 199, PB + 1.2], [58.4, 189.4, PB + 8], [58.4, 180.4, PB + 8], [62, 174, PB], [72, 160, IHS_Z - 2], [80, 146, IHS_Z]],
};

J.write({
  file: "board",
  fig: "Fig 1",
  title: "La carte et ses connecteurs",
  label:
    "Une carte mère ATX entière, panneau arrière vers l'avant. En haut, les gros connecteurs d'alimentation et leurs câbles : 24 broches pour la carte, 8 broches pour le processeur. Au centre, le socket et son processeur sous leur cadre en acier, entourés des bobines et condensateurs du régulateur, avec quatre emplacements mémoire juste à côté. Plus bas, les slots PCI Express, un SSD M.2 nu et un autre sous son capot, la pile bouton, le radiateur à ailettes du chipset et le petit contrôleur de la carte. Sur le bord, les prises USB, vidéo, réseau et audio. À droite, le bouton de façade, relié à la carte par deux fils. Chaque étape allume les pièces concernées et fait courir le courant ou le signal entre elles.",
  caption:
    "Une carte ATX de 305 × 244 mm, à l'échelle, vue côté panneau arrière. Les câbles d'alimentation sont branchés mais seul le fil de veille porte une tension. Le deuxième connecteur du processeur, facultatif, est resté vide. Le bouton de façade est posé à droite, au bout de ses deux fils.",
  body: BODY,
  paths: PATHS,
  readouts: {
    m01: "5 V de veille · le reste à 0 V",
    m02: "305 × 244 mm · rapide = court",
    m03: "un contact, puis une demande",
    m04: "24 + 8 broches · 12 V encore absent",
  },
  holds: { m03: 1.3 },
  anchors: {
    "atx-board": [303, 242, PB],
    socket: [88, 142, IHS_Z],
    "dimm-slots": [44, DIMM_Y[1], PB + 8],
    "pcie-slot": [SLOT.x, 176, PB + 11],
    "m2-slot": [M2A.x + 11, M2A.y + 62, PB + 5],
    "rear-io": [RJ45(), FACE, 26],
    "front-panel": [BTN[0] + 9.5, BTN[1] + 9.5, 5],
    "atx-connector": WIRE.atx(5, 1)[14],
    "eps-connector": [EPS[0].x + 5, EPS[0].y + 14, PB + HEAD_H + PLUG_H],
    "standby-power": [LED[0], LED[1], PB + 1.4],
    vrm: [99.8, 189.4, PB + 8],
    chipset: [PCH.x + 25, PCH.y + 25, PB + 12.7],
    "super-io": [SIO.x + 14.5, SIO.y + 18.5, PB + 1.6],
    "cmos-battery": [CELL[0], CELL[1], PB + 4.8],
    "spi-flash": [FLASH.x + 3, FLASH.y + 2.5, PB + 1.8],
  },
  extraLive: `
const button = svg.querySelector('[data-part="button"]');
const glow = svg.querySelector('[data-part="glow"]');
const down = axisVector(P, [0, 0, -1]);
let t = 0;
function phaseShow() { t = 0; }
function phaseFrame({ index, d, dt, calm }) {
  // the button goes down for a fraction of a second as the request leaves
  const press = index === 2 && !calm ? Math.max(0, 1 - Math.abs(d - 30) / 30) : 0;
  const e = press * press * (3 - 2 * press) * 2.6;
  button.setAttribute("transform", "translate(" + (down[0] * e).toFixed(2) + " " + (down[1] * e).toFixed(2) + ")");
  // the standby light breathes: it never goes out
  t += dt;
  glow.style.opacity = calm ? ".8" : (0.65 + 0.35 * Math.sin(t * 2.2)).toFixed(2);
}
`,
  extraCss: `<style>
.hwf-figure .mb-pcb .iso-top{fill:var(--anatomy-shade-3)}
.hwf-figure .mb-hole{fill:var(--anatomy-shade-0)}
.hwf-figure .iso-shade[data-shade="0"]{fill:var(--anatomy-shade-2)}
.hwf-figure .iso-shade[data-shade="1"]{fill:var(--anatomy-shade-3)}
.hwf-figure .mb-pad{fill:var(--anatomy-lo)}
.hwf-figure .mb-metal .iso-top{fill:color-mix(in srgb,var(--anatomy-top) 72%,var(--anatomy-hi))}
.hwf-figure .mb-metal .iso-shade[data-shade="3"],.hwf-figure .mb-metal .iso-shade[data-shade="2"]{fill:color-mix(in srgb,var(--anatomy-top) 90%,var(--anatomy-hi))}
.hwf-figure .mb-ihs .iso-top{fill:color-mix(in srgb,var(--anatomy-top) 48%,var(--anatomy-hi))}
.hwf-figure .mb-ihs .iso-shade[data-shade="3"],.hwf-figure .mb-ihs .iso-shade[data-shade="2"]{fill:color-mix(in srgb,var(--anatomy-top) 72%,var(--anatomy-hi))}
.hwf-figure .mb-goldcan .iso-top,.hwf-figure .mb-gold .iso-top{fill:var(--anatomy-mid)}
.hwf-figure .mb-slot-b .iso-top{fill:color-mix(in srgb,var(--anatomy-top) 80%,var(--anatomy-hi))}
.hwf-figure .mb-card .iso-top{fill:var(--anatomy-shade-3)}
.hwf-figure .mb-plug .iso-top{fill:var(--anatomy-face)}
.hwf-figure .mb-wire .iso-top{fill:color-mix(in srgb,var(--anatomy-top) 80%,var(--anatomy-hi))}
.hwf-figure .mb-dark .iso-top{fill:var(--anatomy-shade-3)}
.hwf-figure .mb-cut{fill:var(--anatomy-mid);stroke:var(--anatomy-hi);stroke-width:.6px}
.hwf-figure .mb-tongue{fill:var(--anatomy-lo)}
.hwf-figure .mb-led .iso-top,.hwf-figure .mb-led-face{fill:var(--anatomy-hi)}
.hwf-figure .mb-glow{fill:var(--anatomy-lit);opacity:.3;filter:blur(3px)}
.hwf-figure .mb-power{fill:none;stroke:var(--anatomy-shade-0);stroke-width:1.5px;stroke-linecap:round}
.hwf-figure .hwf-card[data-on] .iso-top{fill:var(--anatomy-lit-top)}
.hwf-figure .hwf-card[data-on] .iso-shade[data-shade]{fill:var(--anatomy-lit-shade)}
.hwf-figure .hwf-card[data-on] .mb-metal .iso-top,.hwf-figure .hwf-card[data-on] .mb-wire .iso-top{fill:color-mix(in srgb,var(--anatomy-lit-top) 82%,var(--anatomy-lit))}
.hwf-figure .hwf-card[data-on] .mb-ihs .iso-top{fill:color-mix(in srgb,var(--anatomy-lit-top) 62%,var(--anatomy-lit))}
.hwf-figure .hwf-card[data-on] .mb-pcb .iso-top{fill:color-mix(in srgb,var(--anatomy-lit-top) 34%,var(--anatomy-shade-2))}
.hwf-figure .hwf-card[data-on] .mb-gold .iso-top,.hwf-figure .hwf-card[data-on] .mb-led .iso-top{fill:var(--anatomy-lit)}
.hwf-figure .hwf-card[data-card="atx-board"][data-on] .iso-line:not(.iso-edge){stroke:color-mix(in srgb,var(--anatomy-lit-top) 60%,var(--anatomy-mid))}
.hwf-figure .hwf-card[data-on] .mb-glow{opacity:.75}
</style>`,
  en: {
    title: "The board and its connectors",
    readouts: {
      m01: "5 V standby · everything else at 0 V",
      m02: "305 × 244 mm · faster = shorter",
      m03: "one contact, then a request",
      m04: "24 + 8 pins · no 12 V yet",
    },
    label:
      "A whole ATX motherboard, rear panel toward the front. At the top, the large power connectors and their cables: 24 pins for the board, 8 pins for the processor. In the centre, the socket and its processor under their steel frame, surrounded by the coils and capacitors of the regulator, with four memory slots right beside it. Below, the PCI Express slots, one bare M.2 drive and another under its cover, the coin cell, the finned chipset heatsink and the small board controller. Along the edge, the USB, video, network and audio sockets. On the right, the front button, joined to the board by two wires. Each step lights the parts concerned and runs the current or the signal between them.",
    caption:
      "A 305 × 244 mm ATX board, to scale, seen from the rear-panel side. The power cables are plugged in but only the standby wire carries a voltage. The second processor connector, optional, is left empty. The front button lies on the right, at the end of its two wires.",
  },
});
function RJ45() { return 80; }
