// Phase « L'arrivée du courant » (m05–m09) of the motherboard page journey, framed by ../journey.mjs.
// The object: the power corner of an ATX board, heatsinks removed, seen from its top-rear corner so that
// the regulator stands in front. From the viewer inward: the 8-pin EPS connector, the 12 V copper pour, the
// twelve power stages (one opened: driver, high-side and low-side dies), twelve chokes (one cut open: its
// flat copper winding), the solid capacitors, the socket with its processor clamped in. Behind: two memory
// slots, the 24-pin connector, the sequencer with the small regulators it enables, the chipset, the clock
// generator and its crystal, the reset gate and a PCIe slot.
// 1 world unit = 1 mm; parts at their real size, the chipset and the slot brought closer.
import { journey } from "../journey.mjs";

const W = 148, DD = 140, PB = 1.6;
const BOARD = { x: 0, y: 0, w: W, d: DD, r: 2.5 };
const J = await journey({
  page: "motherboard",
  phase: "power",
  fit: [[2, 2, PB + 16], [W, 0, PB], [0, DD, PB], [W, DD, -1.2], [W, 0, 0], [0, DD, 0], [1.5, 57, 14.5], [3, 4, 5]],
  azimuth: 45,
  elevation: 37,
  width: 760,
  height: 504,
  pad: 14,
});
const { k, P, at, S, L, D, poly, card } = J;

// ---------- helpers ----------
const slab = (plan, z, h, tone = "mid", steps = 2, bevel = 0.3, crease = "lo") => S(k.slabOf({ r: 0.3, ...plan }, z, h, P, steps, bevel), { tone, crease });
const cls = (name, svg) => `<g class="${name}">${svg}</g>`;
const face = (pts, z, c) => `<path class="${c}" d="${poly(pts.map(([x, y]) => [x, y, z]), true)}"/>`;
const sh = (n) => `iso-shade" data-shade="${n}`;
const rect = ({ x, y, w, d }) => [[x, y], [x + w, y], [x + w, y + d], [x, y + d]];
const ln = (pts, z = PB) => poly(pts.map(([x, y]) => [x, y, z]));
const range = (n, f = (i) => i) => Array.from({ length: n }, (_, i) => f(i));
// a deep square hole in a top face: its two far walls, meeting on the diagonal
const hole = ({ x, y, w, d }, z) => {
  const m = Math.min(w, d);
  return face([[x, y], [x, y + d], [x + m, y + d], [x + m, y + m]], z, sh(0)) + face([[x, y], [x + w, y], [x + w, y + m], [x + m, y + m]], z, sh(1));
};

// painter's order for boxes standing on the board, from their footprints
const items = [];
const put = (x0, y0, x1, y1, svg) => items.push({ x0, y0, x1, y1, svg });
const putP = (p, svg) => put(p.x, p.y, p.x + p.w, p.y + p.d, svg);
function settle(list) {
  const e = 1e-6, n = list.length;
  const before = (a, b) => {
    const ab = a.x1 <= b.x0 + e || a.y1 <= b.y0 + e, ba = b.x1 <= a.x0 + e || b.y1 <= a.y0 + e;
    if (!ab && !ba) console.warn("footprints overlap", [a.x0, a.y0, a.x1, a.y1].map((v) => +v.toFixed(1)), [b.x0, b.y0, b.x1, b.y1].map((v) => +v.toFixed(1)));
    return ab && !ba;
  };
  const next = range(n, () => []), deg = Array(n).fill(0);
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if (i < j) {
    if (before(list[i], list[j])) { next[i].push(j); deg[j]++; }
    else if (before(list[j], list[i])) { next[j].push(i); deg[i]++; }
  }
  const out = [], ready = range(n).filter((i) => !deg[i]);
  while (ready.length) { const i = ready.shift(); out.push(list[i].svg); for (const j of next[i]) if (!--deg[j]) ready.push(j); }
  if (out.length !== n) throw new Error("painter's order has a cycle");
  return out;
}

// ---------- layout ----------
const ATX = { x: 1.5, y: 57, w: 9.6, d: 51.6 };
const ATX_H = 12.8;
const SEQ = { x: 13.6, y: 52, w: 7, d: 7 };
const DIMM = [28, 36.2].map((x) => ({ x, y: 0.4, w: 6.4, d: 126 }));
const SOCK = { x: 55, y: 34, w: 58, d: 70, r: 1 };
const CX = 84, CY = 69;
const PCH = { x: 54, y: 4.5, w: 25, d: 24, r: 0.5 };
const CLK = { x: 85, y: 17, w: 6, d: 6 };
const XTAL = { x: 85.4, y: 8.6, w: 5.2, d: 3.4, r: 0.6 };
const RST = { x: 97, y: 19.6, w: 3, d: 2.4 };
const PCIE = { x: 100, y: 3.4, w: 39, d: 7.6 };
const FX = range(6, (i) => 53.4 + i * 10.4); // front bank: phases along x
const RY = range(6, (i) => 39.4 + i * 10.4); // right bank: phases along y
const CAPV = 108.6, CHV = 118.6, STV = 128.2; // front bank rows (y)
const CAPU = 118.2, CHU = 128.2, STU = 137.8; // right bank rows (x)
const PWM = { x: 112, y: 107, w: 7, d: 7 };
const EPS = { x: 126.4, y: 127.6, w: 17.8, d: 9.6 };
const REG = (i) => 64.6 + i * 9.6; // the three small regulators (y)
const LEDS = range(4, (i) => ({ x: 14.4 + i * 1.3, y: 91.8 + i * 3, w: 2.2, d: 1.6 }));
const HOLES = [[45.4, 30], [123, 30], [45.4, 108], [123, 108]];
const CH = 4.4, CHH = 6.6; // choke half width, height
const OPEN = 2; // front-bank phase shown opened: stage and choke

// ---------- the board ----------
function pcb() {
  const o = [`<path class="iso-halo" d="${k.haloOf(BOARD, -1.6, 1.6, P)}"/>`];
  o.push(card("atx-board", cls("mb-pcb", S(k.slabOf(BOARD, 0, PB, P, 6, 0.5), { tone: "mid", crease: "mid", inner: L(k.sideSeam(BOARD, 0.55, P, 6) + k.sideSeam(BOARD, 1.05, P, 6), { tone: "lo" }) }))));
  const z = PB;
  // copper pours: 12 V from the EPS connector to the stages; core voltage under the caps to the socket
  const v12 = [[48.4, 125.4], [125, 125.4], [134.4, 116], [134.4, 34.6], [145.6, 34.6], [145.6, 137.6], [48.4, 137.6]];
  o.push(card("eps-connector", cls("mb-pour", face(v12, z, "iso-top") + `<path class="iso-line" data-tone="lo" d="${poly(v12.map(([x, y]) => [x, y, z]), true)}"/>`)));
  const vf = [[49, 104.6], [109.6, 104.6], [109.6, 122.9], [49, 122.9]], vr = [[113.6, 35.2], [132.6, 35.2], [132.6, 95.6], [113.6, 95.6]];
  o.push(card("capacitors vrm", cls("mb-pour", [vf, vr].map((v) => face(v, z, "iso-top") + `<path class="iso-line" data-tone="lo" d="${poly(v.map(([x, y]) => [x, y, z]), true)}"/>`).join(""))));
  // via farm where the core voltage dives under the socket
  o.push(card("capacitors vrm", D([...range(30, (i) => at([50.4 + i * 2, 105.6, z])), ...range(29, (i) => at([114.4, 37 + i * 2, z]))], { size: 0.42, tone: "hi" })));
  // one PWM line per stage, fanned from the controller
  const pw = [];
  for (let i = 0; i < 6; i++) {
    const y = 123.2 + i * 0.32, x0 = PWM.x + 0.8 + (5 - i) * 0.5;
    pw.push(ln([[x0, PWM.y + PWM.d], [x0, y - 1], [x0 - 1, y], [FX[i] + 1.2, y], [FX[i] + 1.2, STV - 3]]));
    const x = 132.9 + i * 0.28, y0 = PWM.y + 0.8 + (5 - i) * 0.5;
    pw.push(ln([[PWM.x + PWM.w, y0], [121, y0], [123.6, y0 - 2.6 - 0 * i], [123.6, y0 - 2.6], [x - 1, y0 - 2.6], [x, y0 - 3.6], [x, RY[i] + 1.2], [STU - 3, RY[i] + 1.2]]));
  }
  o.push(card("pwm-controller vrm", cls("mb-tr", L(pw.join(""), { tone: "mid" }))));
  // the dedicated voltage-order link, processor to controller (three lines)
  o.push(card("pwm-controller", cls("mb-tr", L(range(3, (i) => ln([[SOCK.x + SOCK.w - 4 + i, SOCK.y + SOCK.d], [SOCK.x + SOCK.w - 4 + i, 105.4 + (2 - i) * 0.6], [PWM.x + 0.2, 108.6 + (2 - i) * 0.6 ]])).join(""), { tone: "mid" }))));
  // power sequence: enable lines from the sequencer to each small regulator, and the PS_ON# / PWR_OK pair
  const en = [];
  range(3, (i) => en.push(ln([[SEQ.x + SEQ.w, 54 + i * 1.2], [22 + i * 0.6, 54 + i * 1.2], [22 + i * 0.6, REG(i) + 2.5], [20.4, REG(i) + 2.5]])));
  range(4, (i) => en.push(ln([[SEQ.x + SEQ.w, 57.4 + i * 0.4], [23.8 + i * 0.5, 57.4 + i * 0.4], [23.8 + i * 0.5, 92.6 + i * 3], [LEDS[i].x + 2.2, 92.6 + i * 3]])));
  // PS_ON# and PWR_OK, along the foot of the 24-pin connector
  en.push(ln([[11.1, 71], [11.7, 71], [11.7, 56.4], [SEQ.x, 56.4]]), ln([[11.1, 88.6], [12.3, 88.6], [12.3, 57.4], [SEQ.x, 57.4]]));
  // sequencer to chipset, passing under the memory slots
  range(3, (i) => en.push(ln([[SEQ.x + SEQ.w, 53 - i * 0.3], [24.4 + i * 0.8, 53 - i * 0.3], [24.4 + i * 0.8, 21 + i * 1.2], [PCH.x, 21 + i * 1.2]])));
  o.push(card("power-sequence", cls("mb-tr", L(en.join(""), { tone: "mid" }))));
  // chipset ↔ processor lanes
  o.push(card("dmi-link", L(range(8, (i) => ln([[58 + i * 1.5 + (i % 2) * -0.5, PCH.y + PCH.d], [58 + i * 1.5 + (i % 2) * -0.5, SOCK.y]])).join(""), { tone: "lo" })));
  // memory bus, fanned from the socket to the slots
  o.push(L(range(30, (i) => ln([[SOCK.x, 44 + i * 1.7], [50.5, 44 + i * 1.7], [47, 38 + i * 2.1], [42.6, 38 + i * 2.1]])).join(""), { tone: "faint" }));
  // clock pair and crystal legs
  o.push(card("clock-generator", cls("mb-tr", L(ln([[87.4, 23], [87.4, 34]]) + ln([[88.6, 23], [88.6, 34]]) + ln([[86.8, 12], [86.8, 17]]) + ln([[89.2, 12], [89.2, 17]]), { tone: "mid" }))));
  // reset: chipset → gate → slot and processor
  o.push(card("reset-signal", cls("mb-tr", L(ln([[79, 14.6], [93.6, 14.6], [96, 17], [96, 20.8], [97, 20.8]]) + ln([[98.5, 22], [98.5, 34]]) + ln([[100, 20.8], [104, 20.8], [107, 17.8], [107, 11]]), { tone: "hi" }))));
  // cooler holes, board holes
  for (const [x, y, r] of [...HOLES.map((h) => [...h, 2]), [6, 133, 1.9], [143, 20, 1.9]]) {
    o.push(cls("mb-pad", face(k.circleRing(x, y, r + 1.5, 26), z, "iso-top")) + face(k.circleRing(x, y, r, 22), z, sh(0)) + L(k.ring(x, y, r + 1.5, z, P, 26) + k.ring(x, y, r, z, P, 22), { tone: "mid" }));
  }
  // silkscreen: a box around the socket corner, phase brackets, slot bracket
  o.push(L([[[51.5, 33], [51.5, 31.6], [55, 31.6]]].map((p) => ln(p)).join(""), { tone: "lo", free: true }));
  // stitching vias along the two real edges
  o.push(D([...range(22, (i) => at([10 + i * 6, DD - 1.2, z])), ...range(21, (i) => at([W - 1.2, 8 + i * 6, z]))], { size: 0.4, tone: "mid" }));
  return o.join("");
}

// ---------- small parts ----------
const mlcc = (cx, cy, along = "x", s = 1) => {
  const a = 1.0 * s, b = 0.6 * s;
  const p = along === "x" ? { x: cx - a, y: cy - b, w: 2 * a, d: 2 * b } : { x: cx - b, y: cy - a, w: 2 * b, d: 2 * a };
  const h = 0.9 * s, t = 0.45 * s;
  const ends = along === "x" ? [{ ...p, w: t }, { ...p, x: p.x + p.w - t, w: t }] : [{ ...p, d: t }, { ...p, y: p.y + p.d - t, d: t }];
  return [p, slab({ ...p, r: 0 }, PB, h, "lo", 1, 0, "none") + cls("mb-metal", ends.map((e) => face(rect(e), PB + h, "iso-top")).join(""))];
};
const addMlcc = (ids, cx, cy, along, s) => { const [p, svg] = mlcc(cx, cy, along, s); putP(p, ids ? card(ids, svg) : svg); };

function chip(p, h, legs = 6, tone = "hi") {
  const q = [];
  for (let i = 0; i < legs; i++) {
    const u = 0.9 + (i * (p.d - 1.8)) / (legs - 1), v = 0.9 + (i * (p.w - 1.8)) / (legs - 1);
    q.push(ln([[p.x + p.w, p.y + u], [p.x + p.w + 0.7, p.y + u]]), ln([[p.x + v, p.y + p.d], [p.x + v, p.y + p.d + 0.7]]), ln([[p.x - 0.7, p.y + u], [p.x, p.y + u]]), ln([[p.x + v, p.y - 0.7], [p.x + v, p.y]]));
  }
  return L(q.join(""), { tone: "hi" }) + slab(p, PB, h, tone, 2, 0.25) + L(k.planOutline({ r: 0.2, ...k.insetPlan({ r: 0.3, ...p }, 0.9) }, PB + h, P, 2), { tone: "lo" }) + D([at([p.x + 1.7, p.y + 1.7, PB + h])], { size: 0.7, tone: "hi" });
}
const grow = (p, g) => ({ x: p.x - g, y: p.y - g, w: p.w + 2 * g, d: p.d + 2 * g });

function solidCap(ids, cx, cy, r = 3.1, h = 7.4) {
  const zt = PB + h, a = r * 0.62;
  const svg = slab({ x: cx - r, y: cy - r, w: 2 * r, d: 2 * r, r: 0.9 }, PB, 0.7, "lo", 2, 0, "none") +
    cls("mb-can", S(k.cylinder(cx, cy, r - 0.15, PB + 0.7, h - 0.7, P, 30, 0.4), { tone: "hi", crease: "lo", inner: L(k.sideArc(cx, cy, r - 0.15, PB + 1.9, P, 16), { tone: "lo" }) })) +
    // the dark polarity mark on one side of the top
    face(range(13, (i) => { const t = Math.PI * (0.75 + i / 12 * 0.5) ; return [cx + (r - 0.5) * Math.cos(t), cy + (r - 0.5) * Math.sin(t)]; }), zt, sh(1)) +
    L(k.lineOnTop([cx - a * 0.7, cy], [cx + a, cy], zt, P) + k.lineOnTop([cx, cy - a], [cx, cy + a], zt, P), { tone: "mid", free: true });
  put(cx - r, cy - r, cx + r, cy + r, card(ids, svg));
}

function choke(cx, cy, along) {
  const p = { x: cx - CH, y: cy - CH, w: 2 * CH, d: 2 * CH, r: 0.7 };
  const lug = along === "x" ? { x: cx - 2, y: cy + CH, w: 4, d: 0.5 } : { x: cx + CH, y: cy - 2, w: 0.5, d: 4 };
  const zt = PB + CHH;
  const mark = along === "x" ? [[cx - 2.2, cy - 0.7, cx + 2.2, cy - 0.7], [cx - 2.2, cy + 0.9, cx + 0.8, cy + 0.9]] : [[cx - 0.7, cy - 2.2, cx - 0.7, cy + 2.2], [cx + 0.9, cy - 2.2, cx + 0.9, cy + 0.8]];
  const svg = cls("mb-ferrite", slab(p, PB, CHH, "hi", 3, 0.6)) + L(k.planOutline(k.insetPlan(p, 1.2), zt, P, 3), { tone: "lo" }) +
    L(mark.map(([a, b, c, d]) => k.lineOnTop([a, b], [c, d], zt, P)).join(""), { tone: "mid", free: true }) +
    cls("mb-metal", slab({ ...lug, r: 0 }, PB, 1.5, "hi", 1, 0, "none"));
  put(p.x, p.y, p.x + p.w + (along === "x" ? 0 : 0.5), p.y + p.d + (along === "x" ? 0.5 : 0), card("inductor vrm", svg));
}
// a choke with its near corner sawn off: the flat copper wire wound around its core
function chokeCut(cx, cy) {
  const p = { x: cx - CH, y: cy - CH, w: 2 * CH, d: 2 * CH, r: 0.7 }, x1 = p.x + p.w, y1 = p.y + p.d, zf = PB + 1.2, H = CHH - 1.2;
  const wedge = (r) => [[cx, cy], ...range(13, (i) => [cx + r * Math.cos((i / 12) * Math.PI / 2), cy + r * Math.sin((i / 12) * Math.PI / 2)])];
  const Lr = [[p.x, p.y], [x1, p.y], [x1, cy], [cx, cy], [cx, y1], [p.x, y1]];
  let s = cls("mb-ferrite", slab(p, PB, 1.2, "hi", 3, 0) + S(k.extrude(Lr, zf, H, P, { convex: false }), { tone: "hi", crease: "mid" }));
  const turns = 4, th = (H - 1.2) / turns;
  for (let i = 0; i < turns; i++) s += cls("mb-copper", S(k.extrude(wedge(3.7), zf + 0.4 + i * th, th * 0.74, P), { tone: "hi", crease: "mid" }));
  s += cls("mb-ferrite", S(k.extrude(wedge(1.7), zf + 0.4 + turns * th - 0.2, H - 0.4 - turns * th + 0.2, P), { tone: "mid", crease: "mid" }));
  s += cls("mb-metal", slab({ x: cx - 2, y: y1, w: 4, d: 0.5, r: 0 }, PB, 1.2, "hi", 1, 0, "none"));
  put(p.x, p.y, x1, y1 + 0.5, card("inductor vrm", s));
}

const HS = { x: FX[OPEN] - 2, y: STV - 2.4, w: 1.7, d: 2 }; // high-side die of the opened stage
function stage(cx, cy, along, n) {
  const p = along === "x" ? { x: cx - 2.5, y: cy - 3, w: 5, d: 6 } : { x: cx - 3, y: cy - 2.5, w: 6, d: 5 };
  const pads = along === "x"
    ? range(6, (i) => ln([[p.x + 0.6 + i * 0.76, p.y + p.d], [p.x + 0.6 + i * 0.76, p.y + p.d + 0.6]]))
    : range(6, (i) => ln([[p.x + p.w, p.y + 0.6 + i * 0.76], [p.x + p.w + 0.6, p.y + 0.6 + i * 0.76]]));
  let s = L(pads.join(""), { tone: "hi" });
  if (along === "x" && n === OPEN) {
    // moulding ground away: lead frame, driver, small high-side die, large low-side die
    s += cls("mb-metal", slab(p, PB, 0.5, "hi", 1, 0));
    const die = (q) => slab({ ...q, r: 0 }, PB + 0.5, 0.45, "hi", 1, 0, "mid");
    s += die(HS) + die({ x: cx + 0.5, y: cy - 2.4, w: 1.5, d: 1.5 }) + die({ x: cx - 2, y: cy + 0.2, w: 4, d: 2.3 });
    s += face(rect(HS), PB + 0.95, `mb-on" data-ph="${n}`);
  } else {
    s += slab(p, PB, 1.1, "hi", 2, 0.25) + D([at([p.x + 1, p.y + 1, PB + 1.1])], { size: 0.55, tone: "hi" });
    s += face(rect({ x: p.x + 0.4, y: p.y + 0.4, w: p.w - 0.8, d: p.d - 0.8 }), PB + 1.1, `mb-on" data-ph="${n}`);
  }
  put(p.x, p.y, p.x + p.w + 0.6, p.y + p.d + 0.6, card("power-stage vrm", s));
}

// a Mini-Fit header: 2 rows of cavities, keyed corners, latch ramp on one long side
function header(p, H, n, along, latch) {
  const zt = PB + H, pitch = 4.2, o = [];
  const long = along === "x" ? p.w : p.d, short = along === "x" ? p.d : p.w;
  const m = (long - n * pitch) / 2 + 0.35, ms = (short - 2 * pitch) / 2 + 0.35, c = 3.5;
  o.push(slab({ ...p, r: 0.4 }, PB, H, "hi", 2, 0.35, "mid"));
  const cells = [];
  for (let r = 0; r < 2; r++) for (let i = 0; i < n; i++) {
    const u = m + i * pitch, v = ms + r * pitch;
    cells.push({ x: p.x + (along === "x" ? u : v), y: p.y + (along === "x" ? v : u), w: c, d: c, key: (i + r) % 3 !== 0 });
  }
  for (const q of cells) {
    o.push(hole(q, zt));
    o.push(L(k.planOutline({ ...q, r: q.key ? 0.9 : 0.1 }, zt, P, 2), { tone: "mid" }));
    // the metal pin, a little below the rim
    o.push(cls("mb-metal", slab({ x: q.x + 1.15, y: q.y + 1.15, w: 1.2, d: 1.2, r: 0 }, zt - 0.5, 0.5, "hi", 1, 0, "none")));
  }
  // moulded grooves between the cavities, seam round the housing, latch
  o.push(L(range(n - 1, (i) => { const u = m + (i + 1) * pitch - 0.35; return along === "x" ? k.segment([p.x + u, p.y + p.d, PB + 1.6], [p.x + u, p.y + p.d, zt], P) : k.segment([p.x + p.w, p.y + u, PB + 1.6], [p.x + p.w, p.y + u, zt], P); }).join(""), { tone: "faint" }));
  o.push(L(k.sideSeam({ ...p, r: 0.4 }, PB + 1.6, P, 2), { tone: "lo" }));
  if (latch) o.push(slab({ ...latch, r: 0.2 }, PB + H - 5.4, 3.2, "hi", 1, 0.2, "mid"));
  return { svg: o.join(""), cells, zt };
}

function memorySlot(p) {
  const H = 6.6, zt = PB + H, o = [];
  const y0 = p.y, y1 = p.y + p.d - 7, key = y0 + 60;
  o.push(slab({ x: p.x, y: y0, w: p.w, d: y1 - y0, r: 0.2 }, PB, H, "mid", 1, 0.3));
  for (const [a, b] of [[y0 + 0.2, key - 1], [key + 1, y1 - 1.4]]) {
    const g = { x: p.x + 2.2, y: a, w: 2, d: b - a };
    o.push(face(rect(g), zt, sh(0)) + L(k.planOutline({ ...g, r: 0 }, zt, P, 1), { tone: "mid" }));
    const n = Math.floor((b - a - 1) / 1.5);
    o.push(L(range(n, (i) => k.lineOnTop([p.x + 1.3, a + 1 + i * 1.5], [p.x + 2.2, a + 1 + i * 1.5], zt, P) + k.lineOnTop([p.x + 4.2, a + 1 + i * 1.5], [p.x + 5.1, a + 1 + i * 1.5], zt, P)).join(""), { tone: "lo" }));
  }
  // moulded ribs on the long side
  o.push(L(range(19, (i) => k.segment([p.x + p.w, y0 + 3 + i * 6.2, PB], [p.x + p.w, y0 + 3 + i * 6.2, zt], P)).join(""), { tone: "faint" }));
  // end tower and its ejector latch, open
  o.push(slab({ x: p.x - 0.0, y: y1, w: p.w, d: 4, r: 0.3 }, PB, 11, "mid", 1, 0.3));
  o.push(cls("mb-can", slab({ x: p.x + 1.2, y: y1 + 4, w: p.w - 2.4, d: 3, r: 0.4 }, PB, 12.4, "hi", 2, 0.4)));
  putP(p, card("dimm-slots", o.join("")));
}

function socket() {
  const o = [], q = (x0, y0, x1, y1, r = 0.3) => ({ x: x0, y: y0, w: x1 - x0, d: y1 - y0, r });
  // steel frame on its four screws, then the plastic body
  o.push(slab({ ...SOCK, r: 1.6 }, PB, 1, "mid", 4, 0.3));
  for (const sx of [-1, 1]) for (const sy of [-1, 1]) {
    const x = CX + sx * 26, y = CY + sy * 32;
    o.push(cls("mb-can", S(k.cylinder(x, y, 1.9, PB + 1, 1, P, 20, 0.25), { tone: "hi", crease: "lo" })) + L(k.lineOnTop([x - 1, y - 1], [x + 1, y + 1], PB + 2, P) + k.lineOnTop([x - 1, y + 1], [x + 1, y - 1], PB + 2, P), { tone: "mid" }));
  }
  o.push(slab(q(CX - 23, CY - 28, CX + 23, CY + 28, 0.6), PB + 1, 2, "lo", 2, 0));
  // load plate, closed: hinge at the back, tongue at the front
  for (const x of [CX - 15, CX + 9]) o.push(slab({ x, y: CY - 32.4, w: 6, d: 4, r: 1 }, PB + 1, 2.6, "mid", 3, 0.3));
  o.push(slab(q(CX - 6, CY + 28.4, CX + 6, CY + 32.4, 0.6), PB + 1, 1.6, "mid", 2, 0.3));
  const PZ = PB + 3, plate = q(CX - 22, CY - 29.4, CX + 22, CY + 29, 2);
  o.push(cls("mb-plate", slab(plate, PZ, 1.3, "hi", 4, 0.4)));
  const pt = PZ + 1.3;
  o.push(L(k.planOutline(k.insetPlan(plate, 1.6), pt, P, 4), { tone: "lo" }));
  // the window, the green substrate in it with its little capacitors
  const win = q(CX - 17.6, CY - 23.4, CX + 17.6, CY + 23.4, 1);
  o.push(face(k.ringOf(win, 3), pt, sh(0)) + L(k.planOutline(win, pt, P, 3), { tone: "mid" }));
  o.push(cls("mb-pad", face(rect(q(CX - 16.4, CY - 22, CX + 17, CY + 23)), pt, "iso-top")));
  // heat spreader: wide foot, then the raised top
  o.push(cls("mb-ihs", slab(q(CX - 15.6, CY - 20.4, CX + 15.6, CY + 20.4, 1.6), pt, 0.7, "mid", 4, 0) + slab(q(CX - 14, CY - 18.8, CX + 14, CY + 18.8, 1.4), pt + 0.7, 2, "hi", 4, 0.5)));
  const zt = pt + 2.7;
  o.push(L(k.planOutline(q(CX - 12.2, CY - 17, CX + 12.2, CY + 17, 0.8), zt, P, 3), { tone: "lo" }));
  o.push(L([[-10, 17], [-7.6, 12], [-5.2, 15], [-2.8, 8]].map(([y, w]) => k.lineOnTop([CX - 9.6, CY + y], [CX - 9.6 + w, CY + y], zt, P)).join(""), { tone: "mid", free: true }));
  // data-matrix square and pin-1 triangle
  const dm = [];
  for (let i = 0; i < 11; i++) for (let j = 0; j < 11; j++) if (i === 0 || j === 10 || (i * 7 + j * 5 + ((i * j) % 5) * 3) % 7 < 3) dm.push(poly(rect({ x: CX + 5 + i * 0.44, y: CY + 9 + j * 0.44, w: 0.44, d: 0.44 }).map(([x, y]) => [x, y, zt]), true));
  o.push(`<path class="${sh(1)}" d="${dm.join("")}"/>`);
  o.push(L(k.onTop([[CX - 11, CY + 15.8], [CX - 8.8, CY + 15.8], [CX - 11, CY + 13.6]], zt, P, true), { tone: "mid" }));
  // the locking lever along the right side, hooked under its tab
  o.push(cls("mb-can", slab(q(CX + 24.4, CY - 30, CX + 25.8, CY + 26, 0.5), PB + 1, 1.4, "hi", 2, 0.2)));
  o.push(slab(q(CX + 23.8, CY + 12, CX + 28, CY + 16, 0.4), PB + 1, 2.6, "mid", 2, 0.3));
  putP(SOCK, card("socket", o.join("")));
  return zt;
}

// ---------- place everything ----------
const IHS_Z = socket();
FX.forEach((x, i) => { solidCap("capacitors vrm", x, CAPV); (i === OPEN ? chokeCut : (a, b) => choke(a, b, "x"))(x, CHV); stage(x, STV, "x", i); });
RY.forEach((y, i) => { solidCap("capacitors vrm", CAPU, y); choke(CHU, y, "y"); stage(STU, y, "y", 11 - i); });
// input ceramics, between the stages and the board's edge
FX.forEach((x) => { addMlcc("capacitors vrm", x - 1.5, 134.4, "y"); addMlcc("capacitors vrm", x + 1.1, 134.4, "y"); });
RY.forEach((y) => { addMlcc("capacitors vrm", 144, y - 1.5, "x"); addMlcc("capacitors vrm", 144, y + 1.1, "x"); });
// bulk input capacitors by the connector
solidCap("capacitors vrm", 117.4, 131.4, 3.6, 8.4);
solidCap("capacitors vrm", 140.4, 103.6, 3.6, 8.4);
solidCap("capacitors vrm", 140.4, 112.4, 3.6, 8.4);
// PWM controller and its ceramics
putP(grow(PWM, 0.7), card("pwm-controller vrm", chip(PWM, 1.1, 7)));
for (const x of [113.2, 116]) addMlcc("pwm-controller vrm", x, 117.4, "x", 0.8);
// EPS connector
const eps = header(EPS, 12.8, 4, "x", { x: EPS.x + 6, y: EPS.y + EPS.d, w: 5.8, d: 1.2 });
put(EPS.x, EPS.y, EPS.x + EPS.w, EPS.y + EPS.d + 1.2, card("eps-connector", eps.svg));
// auxiliary phase by the slot
choke(131.6, 25, "y"); stage(141, 27.2, "y", 99);
// memory slots
DIMM.forEach(memorySlot);
// 24-pin connector
const atx = header(ATX, ATX_H, 12, "y", null);
putP(ATX, card("atx-connector", atx.svg + slab({ x: ATX.x + ATX.w, y: ATX.y + 22, w: 1.2, d: 6, r: 0.2 }, PB + 7.4, 3.2, "hi", 1, 0.2, "mid")));
// the sequencer, the three small regulators it wakes in turn, and its status lights
putP(grow(SEQ, 0.7), card("power-sequence", chip(SEQ, 1.1, 6)));
range(3, (i) => {
  const y = REG(i), q = { x: 12.8, y, w: 5.4, d: 5.4, r: 0.6 };
  putP(q, card("power-sequence", cls("mb-ferrite", slab(q, PB, 3, "hi", 3, 0.4)) + L(k.planOutline(k.insetPlan(q, 1), PB + 3, P, 3), { tone: "lo" })));
  const c = { x: 18.9, y: y + 1, w: 2.4, d: 3 };
  putP(c, card("power-sequence", slab(c, PB, 0.8, "hi", 1, 0) + D([at([c.x + 0.7, c.y + 0.7, PB + 0.8])], { size: 0.4, tone: "hi" })));
});
LEDS.forEach((q, i) => putP(q, card("power-sequence", slab({ ...q, r: 0 }, PB, 0.8, "hi", 1, 0) + face(rect({ x: q.x + 0.4, y: q.y + 0.3, w: 1.4, d: 1 }), PB + 0.8, `mb-on" data-led="${i}`))));
// chipset: bare die on its substrate, ringed with ceramics
{
  const zt = PB + 1.2, die = { x: PCH.x + 6.5, y: PCH.y + 7, w: 12, d: 10, r: 0.2 }, o = [];
  o.push(slab(PCH, PB, 1.2, "hi", 2, 0.3));
  const q = [];
  for (let i = 0; i < 7; i++) q.push({ x: PCH.x + 5 + i * 2.2, y: PCH.y + 2.6, w: 1.2, d: 0.7 });
  for (let i = 0; i < 5; i++) q.push({ x: PCH.x + 2.6, y: PCH.y + 7 + i * 2.2, w: 0.7, d: 1.2 });
  o.push(cls("mb-metal", q.map((c) => slab({ ...c, r: 0 }, zt, 0.5, "mid", 1, 0, "none")).join("")));
  o.push(cls("mb-pad", face(k.ringOf({ ...k.insetPlan(die, -0.7), r: 1 }, 3), zt, "iso-top")));
  o.push(cls("mb-ihs", slab(die, zt, 0.9, "hi", 1, 0.2)) + L(k.planOutline(k.insetPlan(die, 1), zt + 0.9, P, 1), { tone: "lo" }));
  for (let i = 0; i < 7; i++) o.push(cls("mb-metal", slab({ x: PCH.x + 5 + i * 2.2, y: PCH.y + 20.2, w: 1.2, d: 0.7, r: 0 }, zt, 0.5, "mid", 1, 0, "none")));
  o.push(L(k.onTop([[PCH.x + 1.2, PCH.y + 22.8], [PCH.x + 3.6, PCH.y + 22.8], [PCH.x + 1.2, PCH.y + 20.4]], zt, P, true), { tone: "hi" }));
  putP(PCH, card("chipset", o.join("")));
}
// clock generator, crystal can, reset gate, firmware flash
putP(grow(CLK, 0.7), card("clock-generator", chip(CLK, 1, 5)));
putP(XTAL, card("clock-generator", cls("mb-can", slab(XTAL, PB, 1.3, "hi", 3, 0.3)) + L(k.planOutline(k.insetPlan(XTAL, 0.8), PB + 1.3, P, 3), { tone: "mid" })));
put(RST.x, RST.y - 0.6, RST.x + RST.w, RST.y + RST.d + 0.6, card("reset-signal", L([0.5, 1.5, 2.5].map((u) => ln([[RST.x + u, RST.y + RST.d], [RST.x + u, RST.y + RST.d + 0.6]])).join("") + ln([[RST.x + 0.5, RST.y - 0.6], [RST.x + 0.5, RST.y]]) + ln([[RST.x + 2.5, RST.y - 0.6], [RST.x + 2.5, RST.y]]), { tone: "hi" }) + slab(RST, PB, 1.2, "hi", 1, 0.2) + D([at([RST.x + 0.8, RST.y + 0.8, PB + 1.2])], { size: 0.5, tone: "hi" })));
{
  const f = { x: 111, y: 18.4, w: 5.2, d: 5.2 };
  putP(grow(f, 0.7), card("spi-flash", chip(f, 1.7, 4)));
}
// PCIe slot (×4)
{
  const H = 11, zt = PB + H, key = PCIE.x + 12.6, o = [slab(PCIE, PB, H, "mid", 1, 0.3, "mid")];
  for (const [a, b] of [[PCIE.x + 1.2, key - 0.8], [key + 0.8, PCIE.x + PCIE.w - 1.2]]) {
    const g = { x: a, y: PCIE.y + 2.8, w: b - a, d: 2, r: 0 };
    o.push(face(rect(g), zt, sh(0)) + L(k.planOutline(g, zt, P, 1), { tone: "mid" }));
    o.push(L(range(Math.floor((b - a) / 1), (i) => k.lineOnTop([a + 0.5 + i, g.y + 2], [a + 0.5 + i, g.y + 3], zt, P) + k.lineOnTop([a + 0.5 + i, g.y - 1], [a + 0.5 + i, g.y], zt, P)).join(""), { tone: "lo" }));
  }
  o.push(L(k.sideSeam({ ...PCIE, r: 0.3 }, PB + 1.6, P, 1), { tone: "lo" }));
  putP(PCIE, card("pcie-slot", o.join("")));
}
// coin cell in its holder, USB header, fan headers: the neighbours at the back and at the edge
{
  const o = [S(k.cylinder(13, 14, 11, PB, 2, P, 48, 0.3), { tone: "mid", crease: "lo" }), cls("mb-can", S(k.cylinder(13, 14, 9.8, PB + 2, 1.8, P, 48, 0.5), { tone: "hi", crease: "mid" }))];
  o.push(L(k.ring(13, 14, 8, PB + 3.8, P, 44), { tone: "mid" }), L(k.lineOnTop([11, 14], [15, 14], PB + 3.8, P) + k.lineOnTop([13, 12], [13, 16], PB + 3.8, P), { tone: "hi", free: true }));
  o.push(cls("mb-metal", slab({ x: 21.6, y: 12.4, w: 2.4, d: 3.2, r: 0.2 }, PB, 4.4, "hi", 1, 0.2)));
  put(2, 3, 24, 25, card("cmos-battery", o.join("")));
}
function pinHeader(p, H, nx, ny) {
  const o = [slab({ ...p, r: 0.3 }, PB, H, "mid", 1, 0.3, "mid")], zt = PB + H, g = { x: p.x + 0.9, y: p.y + 0.9, w: p.w - 1.8, d: p.d - 1.8 };
  o.push(hole(g, zt) + L(k.planOutline({ ...g, r: 0 }, zt, P, 1), { tone: "mid" }));
  const pins = [];
  for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) pins.push({ x: g.x + ((i + 0.5) * g.w) / nx - 0.35, y: g.y + ((j + 0.5) * g.d) / ny - 0.35, w: 0.7, d: 0.7, r: 0 });
  o.push(cls("mb-metal", pins.map((q) => slab(q, zt - 1, 1, "hi", 1, 0, "none")).join("")));
  putP(p, card("atx-board", o.join("")));
}
pinHeader({ x: 2, y: 28.4, w: 7, d: 21 }, 8, 2, 10);
pinHeader({ x: 13, y: 130.4, w: 10.4, d: 5 }, 6, 4, 1);
pinHeader({ x: 31, y: 131.6, w: 10.4, d: 5 }, 6, 4, 1);
// loose ceramics and resistors
for (let i = 0; i < 9; i++) addMlcc("", 53, 40 + i * 6.6, "y", 0.8);
for (const [x, y, a] of [[82, 19, "y"], [82, 22.2, "y"], [93.4, 9.2, "y"], [93.4, 12, "y"], [104.4, 24.6, "x"], [104.4, 27.4, "x"], [108, 29.6, "x"], [111.4, 29.6, "x"], [114.8, 29.6, "x"], [120.6, 17.6, "y"], [120.6, 21, "y"], [125, 20, "y"], [22.8, 97, "y"], [22.8, 101, "y"], [22.8, 105, "y"], [14, 114, "x"], [17.4, 114, "x"], [20.8, 114, "x"], [6, 114, "x"], [6, 117, "x"], [14, 120, "y"], [17, 120, "y"], [20, 120, "y"], [6, 122.6, "x"], [130, 104, "x"], [130, 107, "x"], [133.6, 104, "x"], [12.6, 28.6, "x"], [12.6, 31.4, "x"], [17, 28.6, "x"], [17, 31.4, "x"], [13, 40, "y"], [16, 40, "y"], [19, 40, "y"]]) addMlcc("", x, y, a);

// ---------- paths ----------
const Z = PB, PSON = atx.cells[12 + 3], PWROK = atx.cells[7];
const inCell = (q) => [q.x + 1.75, q.y + 1.75, atx.zt];
const SEQC = [SEQ.x + 3.5, SEQ.y + 3.5, PB + 1.1], PCHC = [PCH.x + 12.5, PCH.y + 12, PB + 2.1];
const CPU = [CX + 6, CY + 8, IHS_Z];
const F = FX[OPEN], F2 = FX[4];
const under = [[PCH.x, 22, Z], [49, 22, Z], [38, 22, Z, "hide"], [25.2, 22, Z]];
const PATHS = {
  // chipset → sequencer → PS_ON# pin of the 24-pin connector
  m05: [PCHC, ...under, [25.2, 52.7, Z], [SEQ.x + SEQ.w, 52.7, Z], SEQC, [SEQ.x, 56.4, Z], [11.7, 56.4, Z], [11.7, PSON.y + 1.75, Z], [11.1, PSON.y + 1.75, atx.zt], inCell(PSON)],
  // processor → controller → stage → choke → capacitor → processor
  m06: [CPU, [110, SOCK.y + SOCK.d - 4, PB + 1], [PWM.x + 3.5, PWM.y + 3.5, PB + 1.1], [PWM.x + 2, PWM.y + PWM.d, Z], [PWM.x + 1, 124, Z], [F2 + 1.2, 124, Z], [F2, STV, PB + 1.1], [F2, CHV + CH, PB + 1.5], [F2, CHV, PB + CHH], [F2, CAPV, PB + 7.4], [F2, SOCK.y + SOCK.d, PB], [F2 - 6, CY + 16, IHS_Z], CPU],
  // 12 V: connector → copper pour → opened stage, high-side die → low-side die
  m07: [[EPS.x + 3, EPS.y + 7, PB + 12.8], [EPS.x, EPS.y + 9, PB + 6], [EPS.x - 1, 136, Z], [F - 1.2, 136, Z], [HS.x + 0.8, STV + 3, Z], [HS.x + 0.8, HS.y + 1, PB + 0.95], [F + 1.2, STV + 1.3, PB + 0.95], [F, STV - 3, PB + 0.5]],
  // opened stage → winding of the cut choke → capacitor → vias → processor
  m08: [[HS.x + 0.8, HS.y + 1, PB + 0.95], [F, CHV + CH + 0.4, PB + 1], [F + 0.6, CHV + 3.7, PB + 2.4], [F + 2.7, CHV + 2.7, PB + 3.4], [F + 3.7, CHV + 0.4, PB + 4.6], [F + 1, CHV - 1, PB + CHH], [F, CAPV, PB + 7.4], [F, 105.6, Z], [F, SOCK.y + SOCK.d, PB + 1], [F, CY + 20, IHS_Z - 2], [CX, CY + 6, IHS_Z]],
  // PWR_OK → sequencer → chipset → reset gate → processor
  m09: [inCell(PWROK), [11.1, PWROK.y + 1.75, atx.zt], [12.3, PWROK.y + 1.75, Z], [12.3, 57.4, Z], [SEQ.x, 57.4, Z], SEQC, [SEQ.x + SEQ.w, 52.7, Z], [25.2, 52.7, Z], ...[...under].reverse(), PCHC, [79, 14.6, Z], [93.6, 14.6, Z], [96, 17, Z], [97, 20.8, PB + 1.2], [98.5, 22, Z], [98.5, 34, Z], [98.5, 40, PB + 4], [CX + 8, CY - 10, IHS_Z]],
};

J.write({
  file: "power",
  fig: "Fig 2",
  title: "L'arrivée du courant",
  label:
    "Le coin d'alimentation d'une carte mère ATX, radiateurs retirés, vu depuis l'angle où se branche le processeur. Au premier plan : le connecteur 8 broches, le cuivre du 12 V, douze étages de puissance dont un ouvert sur ses puces, douze bobines grises dont une coupée pour montrer son fil de cuivre plat, les condensateurs cylindriques et le petit contrôleur de phases. Au centre, le socket avec le processeur serré dedans. Derrière : deux emplacements mémoire, le grand connecteur 24 broches, la puce qui règle l'ordre de démarrage avec ses petits régulateurs et ses voyants, le chipset, le générateur d'horloge et son quartz, et un slot PCI Express. Chaque étape allume les pièces qui travaillent et fait courir l'ordre ou le courant entre elles.",
  caption:
    "Le tour du processeur, radiateurs retirés, à l'échelle ; le chipset et le slot sont rapprochés. Le 12 V entre par le connecteur 8 broches, au premier plan, et traverse douze phases en parallèle : étage de puissance, bobine, condensateur. Un étage et une bobine sont ouverts. Derrière, le connecteur 24 broches et la puce qui règle l'ordre d'allumage.",
  body: [pcb(), ...settle(items)],
  paths: PATHS,
  readouts: {
    m05: "PS_ON# = 0 V · quelques ms",
    m06: "12 V → ≈ 1,1 V · pas de 5 à 10 mV",
    m07: "≈ 300 kHz à 1 MHz · allumé ≈ 9 %",
    m08: "ondulation ≈ 10 mV",
    m09: "PWR_OK · 100 MHz · reset relâché",
  },
  holds: { m07: 1.4 },
  anchors: {
    "atx-connector": [ATX.x + 3, ATX.y + 10, atx.zt],
    "power-sequence": SEQC,
    chipset: PCHC,
    "pwm-controller": [PWM.x + 3.5, PWM.y + 3.5, PB + 1.1],
    vrm: [CHU, RY[2], PB + CHH],
    "eps-connector": [EPS.x + EPS.w, EPS.y + EPS.d - 1, PB + 3],
    "power-stage": [STU, RY[1], PB + 1.1],
    inductor: [F - 1.5, CHV - 1.5, PB + CHH],
    capacitors: [CAPU, RY[5], PB + 7.4],
    "clock-generator": [CLK.x + 3, CLK.y + 3, PB + 1],
    "reset-signal": [107, 14, PB],
    socket: [CX - 6, CY + 14, IHS_Z],
    "dimm-slots": [DIMM[1].x + 3.2, 100, PB + 6.6],
    "pcie-slot": [PCIE.x + 26, PCIE.y + 4, PB + 11],
  },
  extraLive: `
const phases = [...svg.querySelectorAll("[data-ph]")].filter((e) => +e.dataset.ph < 12);
const leds = [...svg.querySelectorAll("[data-led]")];
let t = 0;
function phaseShow() { t = 0; }
function phaseFrame({ index, dt, calm }) {
  if (!calm) t += dt;
  // twelve phases taking turns: each on for about a twelfth of the cycle (slowed down)
  const turn = (t / 3.6 * 12) % 12;
  phases.forEach((el) => {
    let o = 0;
    if (index === 2) {
      if (calm) o = +el.dataset.ph === ${OPEN} ? 0.85 : 0;
      else { const a = (turn - +el.dataset.ph + 12) % 12; o = 0.85 * Math.min(1, a / 0.2) * Math.max(0, Math.min(1, (1.3 - a) / 0.3)); }
    }
    el.style.opacity = o.toFixed(2);
  });
  // the rails come up one after the other; at the last step all are good
  leds.forEach((el, i) => {
    const o = index === 4 ? 1 : index === 0 ? (calm ? 1 : Math.max(0, Math.min(1, (t - 1.6 - i * 0.7) / 0.35))) : 0;
    el.style.opacity = o.toFixed(2);
  });
}
`,
  extraCss: `<style>
:where(.iso-solid)>.iso-shade[data-shade="0"]{fill:var(--anatomy-shade-1)}
:where(.iso-solid)>.iso-shade[data-shade="1"]{fill:var(--anatomy-shade-2)}
.mb-pcb .iso-top{fill:color-mix(in srgb,var(--anatomy-shade-1) 60%,var(--anatomy-shade-2))}
.mb-pour .iso-top{fill:var(--anatomy-shade-3)}
.mb-pad .iso-top{fill:var(--anatomy-faint)}
.mb-ferrite .iso-top{fill:color-mix(in srgb,var(--anatomy-top) 72%,var(--anatomy-mid))}
.mb-plate .iso-top{fill:color-mix(in srgb,var(--anatomy-top) 80%,var(--anatomy-mid))}
.mb-can .iso-top,.mb-ihs .iso-top{fill:color-mix(in srgb,var(--anatomy-top) 45%,var(--anatomy-mid))}
.mb-can .iso-shade:not(:where([data-shade="0"])){fill:var(--anatomy-shade-3)}
.mb-can .iso-shade:not(:where([data-shade="0"],[data-shade="1"])){fill:color-mix(in srgb,var(--anatomy-top) 60%,var(--anatomy-faint))}
.mb-can .iso-shade:not(:where([data-shade="0"],[data-shade="1"],[data-shade="2"])){fill:var(--anatomy-faint)}
.mb-metal .iso-top,.mb-copper .iso-top{fill:var(--anatomy-mid)}
.mb-copper .iso-shade{fill:var(--anatomy-lo)}
.hwf-card[data-on] .mb-tr .iso-line{stroke:color-mix(in srgb,var(--anatomy-lit-top) 45%,var(--anatomy-lit));stroke-width:1.1px}
.hwf-card[data-on] .mb-pour .iso-top{fill:color-mix(in srgb,var(--anatomy-lit-shade) 75%,var(--anatomy-shade-1))}
.hwf-card[data-on] .mb-copper .iso-top{fill:color-mix(in srgb,var(--anatomy-lit-top) 45%,var(--anatomy-lit))}
.mb-on{fill:var(--anatomy-lit);opacity:0}
</style>`,
  en: {
    title: "Power comes up",
    readouts: {
      m05: "PS_ON# = 0 V · a few ms",
      m06: "12 V → ≈ 1.1 V · steps of 5 to 10 mV",
      m07: "≈ 300 kHz to 1 MHz · on ≈ 9 %",
      m08: "ripple ≈ 10 mV",
      m09: "PWR_OK · 100 MHz · reset released",
    },
    label:
      "The power corner of an ATX motherboard with its heatsinks removed, seen from the corner where the processor's power plugs in. In front: the 8-pin connector, the 12 V copper, twelve power stages with one opened to show its dies, twelve grey inductors with one cut to show its flat copper wire, the round capacitors and the small phase controller. In the middle, the socket with the processor clamped in. Behind: two memory slots, the large 24-pin connector, the chip that sets the start-up order with its small regulators and status lights, the chipset, the clock generator and its crystal, and a PCI Express slot. Each step lights the parts at work and runs the order or the current between them.",
    caption:
      "The surroundings of the processor, heatsinks removed, to scale; the chipset and the slot are brought closer. The 12 V comes in through the 8-pin connector, in front, and goes through twelve phases in parallel: power stage, inductor, capacitor. One stage and one inductor are opened. Behind, the 24-pin connector and the chip that sets the switch-on order.",
  },
});
console.log("items", items.length);
