// Phase « Le clavier, couche par couche » (k01–k05) of the keyboard page journey, framed by ../journey.mjs.
// The object: a compact 85-key ISO keyboard, peeled from left to right: keycaps, then bare switches in
// their plate, then the circuit board, the foam and the floor of the case. The A keycap, the Enter key
// and the space bar are lifted, the last one over its stabiliser. The cable leaves at the back right.
// 1 world unit = 1 mm; x runs along the rows, y from the back to the front.
import { journey } from "../journey.mjs";
import { scene } from "./lib/common.mjs";

const U = 19.05;
const W = 16 * U, H = 6 * U; // key field
const CASE = { x: -9, y: -21, w: W + 18, d: H + 30, r: 7 };
const FLOOR = 3, FOAM = 5.6, PCB = 6.4, PT = 8, PL0 = 11.5, PL1 = 13; // floor, foam, board (bottom, top), plate
const FRAME = 21; // top of the case frame
const HT = PL1 + 6.6; // top of a switch housing
const CAP0 = PL1 + 5, CAPH = 9;
const LIFT = { A: 26, space: 6, enter: 13 };
const FWD = 47; // the space bar is also pulled toward the reader, clear of its place

const J = await journey({
  page: "keyboard", phase: "keyboard",
  fit: [[CASE.x, CASE.y + CASE.d, 0], [CASE.x + CASE.w, CASE.y + CASE.d, 0], [CASE.x + CASE.w, CASE.y, 0], [CASE.x, CASE.y, FRAME], [336, 13, 0], [340, -20, 0], [304, -60, 2], [1.5 * U, 2 * U, CAP0 + CAPH + LIFT.A]],
  azimuth: 62, elevation: 40, width: 760, height: 470, pad: 14,
});
const { k, P, at, L, D, poly, card, write, range, wrap, box, slab, cyl, top, outline, area, taper, tube, curve, painter, glyph, CSS } = scene(J);
const { put, flush } = painter("keyboard");
const BASES = []; // low wall, foam and board: under everything else, drawn first

// ---------- the 85 keys: [x, width, legend] in units, row by row ----------
const ROWS = [
  range(16, (i) => [i, 1, i === 0 ? "" : i < 9 ? `F${i}` : ""]),
  [...range(13, (i) => [i, 1, i === 0 ? "" : i < 11 ? String(i % 10) : ""]), [13, 2, "left"], [15, 1, ""]],
  [[0, 1.5, "tab"], ..."AZERTYUIOP".split("").map((c, i) => [1.5 + i, 1, c]), [11.5, 1, ""], [12.5, 1, ""], [15, 1, ""]],
  [[0, 1.75, "caps"], ..."QSDFGHJKLM".split("").map((c, i) => [1.75 + i, 1, c]), [11.75, 1, ""], [12.75, 1, ""], [15, 1, ""]],
  [[0, 1.25, "shift"], [1.25, 1, "<"], ..."WXCVBN".split("").map((c, i) => [2.25 + i, 1, c]), ...range(4, (i) => [8.25 + i, 1, ""]), [12.25, 1.75, "shift"], [14, 1, "up"], [15, 1, ""]],
  [[0, 1.25, ""], [1.25, 1.25, ""], [2.5, 1.25, ""], [3.75, 6.25, "space"], [10, 1, ""], [11, 1, ""], [12, 1, ""], [13, 1, ""], [14, 1, ""], [15, 1, ""]],
];
const CAPS_TO = [9, 9, 8.5, 8.75, 8.25, 10];       // keycaps kept up to here, in each row
const PLATE_TO = [12, 12, 11.5, 11.75, 12.25, 12]; // then the plate stops
const PCB_X = 14.95 * U, FOAM_X = 15.6 * U;
const keys = ROWS.flatMap((r, row) => r.map(([x, w, g]) => ({ x: x * U, y: row * U, w: w * U, row, g, u: x, uw: w })));
const count = keys.length + 1; // + Enter
if (count !== 85) throw new Error(`${count} keys`);

// ---------- keycaps ----------
const plan = (x, y, w, d, r = 1.4) => k.roundedPlan({ x, y, w, d, r }, 3);
function cap(x, y, w, d, z, g, { ids = "", big = false } = {}) {
  const m = 0.55, zt = z + CAPH, a = { x: x + m, y: y + m, w: w - 2 * m, d: d - 2 * m };
  const t = { x: x + 3.1, y: y + 2, w: w - 6.2, d: d - 5.4 };
  const out = [wrap("kb-cap", taper(plan(a.x, a.y, a.w, a.d), z, plan(t.x, t.y, t.w, t.d, 2), zt))];
  out.push(L(outline({ x: t.x + 1.3, y: t.y + 1.1, w: t.w - 2.6, d: t.d - 2.2, r: 2 }, zt, 3), { tone: "faint" }));
  out.push(legend(g, t, zt, big));
  return ids ? card(ids, out.join("")) : out.join("");
}
function legend(g, t, z, big) {
  if (!g || g === "space") return "";
  const s = big ? 1.12 : 0.78, cx = t.x + (t.w > 16 ? 2.4 : t.w / 2 - 2 * s), cy = t.y + (big ? 2.8 : 2.4);
  if (g === "caps") return `<path class="kb-legend" d="${k.ring(t.x + 4, t.y + 5, 1.5, z, P, 14)}"/>`;
  if (/^F\d/.test(g)) { const q = 0.5; return `<path class="kb-legend kb-small" d="${glyph("F", (u, v) => [t.x + t.w / 2 - 3 + u * q, cy + v * q, z])}${glyph(g[1], (u, v) => [t.x + t.w / 2 + 0.6 + u * q, cy + v * q, z])}"/>`; }
  return `<path class="kb-legend${big ? " kb-big" : ""}" d="${glyph(g, (u, v) => [cx + u * s, cy + v * s, z])}"/>`;
}
const putCap = (key, z, ids, big) => put([key.x + 0.5, key.x + key.w - 0.5, key.y + 0.5, key.y + U - 0.5, z, z + CAPH], cap(key.x, key.y, key.w, U, z, key.g, { ids, big }));

// ---------- switches ----------
// the stem: a small platform and the cross that carries the cap
const stem = (x, y, z) => {
  const a = 2, b = 0.65, h = 3.4, arm = (px, py, w, d) => slab(box(px, py, w, d, 0.1), z + 0.9, h, "hi", { crease: "none" });
  return wrap("kb-light", slab(box(x - 3.4, y - 2.6, 6.8, 5.2, 0.4), z, 0.9, "hi", { crease: "none" }) + arm(x - b, y - a, 2 * b, a - b) + arm(x - a, y - b, 2 * a, 2 * b) + arm(x - b, y + b, 2 * b, a - b));
};
function housing(x, y, z) {
  const out = [slab(box(x - 7.8, y - 7.8, 15.6, 15.6, 0.8), z, 1, "hi")];
  const b = plan(x - 7, y - 7, 14, 14, 0.8), t = plan(x - 5.4, y - 5.4, 10.8, 10.8, 0.8);
  out.push(taper(b, z + 1, t, z + 6.6, { crease: "mid" }));
  out.push(area("deep", outline(box(x - 3.9, y + 3.2, 7.8, 1.6), z + 6.6)), L(outline(box(x - 3.9, y + 3.2, 7.8, 1.6), z + 6.6), { tone: "lo" }));
  return out.join("") + stem(x, y, z + 6.6);
}
const sw = (x, y, z, ids) => { put([x - 7.8, x + 7.8, y - 7.8, y + 7.8, z, z + 10.5], card(ids, housing(x, y, z))); };
// the switch pulled out: lower half, centre post and pins below
function loose(x, y, z) {
  const out = [];
  for (const [dx, dy] of [[-3.8, -2.5], [2.5, -5]]) out.push(wrap("kb-metal", slab(box(x + dx - 0.5, y + dy - 0.25, 1, 0.5, 0), z - 8.3, 3.5, "hi", { crease: "none" })));
  out.push(cyl(x, y, 2, z - 8, 3.2, "hi"));
  out.push(slab(box(x - 7, y - 7, 14, 14, 0.8), z - 5, 5, "hi"));
  put([x - 7.8, x + 7.8, y - 7.8, y + 7.8, z - 8.3, z + 10.5], card("key-switch", out.join("") + housing(x, y, z)));
}

// ---------- case ----------
const xPlate = Math.max(...PLATE_TO) * U + 0.9;
function tray() {
  const out = [`<path class="iso-halo" d="${k.haloOf(CASE, -3, 6, P)}"/>`];
  for (const [x, y] of [[CASE.x + 22, CASE.y + CASE.d - 9], [CASE.x + CASE.w - 22, CASE.y + CASE.d - 9]]) out.push(slab(box(x - 12, y - 4, 24, 8, 3), -2, 2, "mid", { steps: 4 }));
  out.push(slab(CASE, 0, FLOOR, "hi", { steps: 6 }));
  // floor of the tray on the bare right side: ribs and screw posts
  out.push(L(range(7, (i) => top([[FOAM_X + 1, 8 + i * 16], [W + 4, 8 + i * 16]], FLOOR)).join(""), { tone: "lo" }));
  return out.join("");
}
// a wall with a rounded outside corner is drawn as straight pieces: back, left, right, front
function walls() {
  const y1 = CASE.y + CASE.d, x1 = CASE.x + CASE.w, id = "keyboard-case";
  const xs = xPlate + 1;
  // full-height frame round the covered part
  put([CASE.x, xs - 22, CASE.y, -1, PL1, FRAME], card(id, slab({ x: CASE.x, y: CASE.y, w: xs - 22 - CASE.x, d: 20, r: 1 }, FLOOR, FRAME - FLOOR, "hi", { bevel: 0.8 }) + L(top([[2, -9], [xs - 30, -9]], FRAME), { tone: "faint", free: true }) + area("hi", range(3, (i) => outline(box(xs - 60 + i * 6, -14.5, 3, 1.4, 0.7), FRAME, 4)).join(""))));
  put([CASE.x, -0.6, -1, y1 - 7.4, FLOOR, FRAME], card(id, slab(box(CASE.x, -1, 8.4, y1 - 6.4, 0.4), FLOOR, FRAME - FLOOR, "hi", { bevel: 0.6 })));
  put([CASE.x, xs, y1 - 7.4, y1, FLOOR, FRAME], card(id, slab(box(CASE.x, y1 - 7.4, xs - CASE.x, 7.4, 1.4), FLOOR, FRAME - FLOOR, "hi", { bevel: 0.8, steps: 4, inner: L(poly([[CASE.x + 1.4, y1, 9], [xs, y1, 9]]), { tone: "faint" }) })));
  // the tray alone round the peeled part: a low wall
  const low = 9;
  BASES.push(card(id, slab(box(xs - 22, CASE.y, x1 - xs + 22, 3, 0.4), FLOOR, low - FLOOR, "hi")));
  put([x1 - 3, x1, CASE.y + 3, y1 - 3, FLOOR, low], card(id, slab(box(x1 - 3, CASE.y + 3, 3, CASE.d - 6, 0.4), FLOOR, low - FLOOR, "hi")));
  put([xs, x1, y1 - 3, y1, FLOOR, low], card(id, slab(box(xs, y1 - 3, x1 - xs, 3, 0.4), FLOOR, low - FLOOR, "hi", { bevel: 0.4 })));
  for (const [x, y] of [[W + 2.6, 10], [W + 2.6, H - 8]]) put([x - 2.6, x + 2.6, y - 2.6, y + 2.6, FLOOR, 7.4], card(id, cyl(x, y, 2.6, FLOOR, 4.4, "hi") + area("hole", k.ring(x, y, 1.2, 7.4, P, 16))));
}

// ---------- foam, board, plate ----------
const strip = (xEnd, y0, y1, z, h, tone, inner = "") => slab({ x: 0, y: y0, w: xEnd, d: y1 - y0, r: 0.4 }, z, h, tone, { inner });
function foam() {
  const d = [];
  for (let i = 0; i < 6; i++) for (let j = 0; j < 44; j++) d.push(at([PCB_X + 1.4 + i * 2.1 + (j % 2), -15 + j * 3, FOAM]));
  BASES.push(card("keyboard-case", strip(FOAM_X, -17, H, FLOOR, FOAM - FLOOR, "mid") + D(d.filter(([x]) => x), { size: 0.5, tone: "lo" })));
}
const MCU = { x: 12.9 * U, y: -13.2, w: 8.4, d: 8.4, r: 0.5 }, REG = { x: 14.15 * U, y: -9, w: 4.4, d: 3, r: 0.2 }, PORT = { x: 13.62 * U, y: -19.6, w: 9, d: 7.2, r: 0.8 };
function board() {
  const z = PT, out = [wrap("kb-board", slab({ x: 0, y: -17, w: PCB_X, d: H + 17, r: 0.6 }, PCB, PT - PCB, "hi", { crease: "mid" }))];
  const holes = [], rings = [], silk = [], tr = [], via = [];
  for (const q of keys) {
    const cx = q.x + q.w / 2, cy = q.y + U / 2;
    if (cx < PLATE_TO[q.row] * U || cx > PCB_X - 6) continue;
    holes.push(k.ring(cx, cy, 2, z, P, 20), k.ring(cx - 5.1, cy, 0.9, z, P, 12), k.ring(cx + 5.1, cy, 0.9, z, P, 12), k.ring(cx - 3.8, cy - 2.5, 1.5, z, P, 16), k.ring(cx + 2.5, cy - 5, 1.5, z, P, 16));
    rings.push(k.ring(cx - 3.8, cy - 2.5, 2, z, P, 16), k.ring(cx + 2.5, cy - 5, 2, z, P, 16));
    silk.push(outline(box(cx - 7, cy - 7, 14, 14), z), outline(box(cx - 2.4, cy + 3.6, 4.8, 2.6), z));
    via.push(at([cx + 6.6, cy + 7.6, z]), at([cx - 7.6, cy + 8.4, z]));
    tr.push(top([[cx + 2.5, cy - 7], [cx + 2.5, cy - 8.6], [cx + 9, cy - 8.6]], z));
  }
  // columns run down the board, rows across
  for (const x of [12.02, 13.03, 14.02]) tr.push(top([[x * U, -3], [x * U, H - 1]], z));
  for (let r = 0; r < 6; r++) tr.push(top([[PLATE_TO[r] * U + 2, r * U + 18.3], [PCB_X - 1.4, r * U + 18.3]], z));
  // the grid gathers at the chip, the USB pair joins the socket
  for (let i = 0; i < 4; i++) tr.push(top([[MCU.x + 1.2 + i * 1.9, MCU.y + MCU.d], [MCU.x + 1.2 + i * 1.9, MCU.y + MCU.d + 1.2 + i * 1.1], [MCU.x - 9 - i, MCU.y + MCU.d + 1.2 + i * 1.1]], z));
  for (const o of [0, 0.8]) tr.push(top([[MCU.x + MCU.w, MCU.y + 2 + o], [PORT.x + 3 + o, MCU.y + 2 + o], [PORT.x + 3 + o, PORT.y + PORT.d]], z));
  out.push(L(tr.join(""), { tone: "lo" }), L(silk.join(""), { tone: "lo" }), area("pad", rings.join("")), area("hole", holes.join("")), L(holes.join(""), { tone: "mid" }), D(via, { size: 0.6, tone: "mid" }));
  BASES.push(card("circuit-board", out.join("")));
}
function chips() {
  const pins = (p, n) => L(range(n, (i) => poly([[p.x + ((i + 0.5) * p.w) / n, p.y + p.d, PT + 0.5], [p.x + ((i + 0.5) * p.w) / n, p.y + p.d + 0.9, PT]])).join("") + range(n, (i) => poly([[p.x + p.w, p.y + ((i + 0.5) * p.d) / n, PT + 0.5], [p.x + p.w + 0.9, p.y + ((i + 0.5) * p.d) / n, PT]])).join(""), { tone: "hi" });
  put([MCU.x, MCU.x + 9.3, MCU.y, MCU.y + 9.3, PT, PT + 1.6], card("microcontroller", slab(MCU, PT, 1.6, "hi", { bevel: 0.3 }) + pins(MCU, 9) + L(k.ring(MCU.x + 1.6, MCU.y + 1.6, 0.6, PT + 1.6, P, 12) + outline(k.insetPlan(MCU, 2.6), PT + 1.6), { tone: "mid" })));
  put([REG.x, REG.x + 4.4, REG.y, REG.y + 4.4, PT, PT + 1.9], card("voltage-regulator", slab(REG, PT, 1.9, "hi") + range(3, (i) => wrap("kb-metal", slab(box(REG.x + 0.5 + i * 1.4, REG.y + 3, 0.7, 1.3, 0), PT, 0.6, "hi", { crease: "none" }))).join("")));
  for (const [x, y] of [[REG.x - 2.8, REG.y + 1], [REG.x + 6, REG.y + 1]]) put([x, x + 1.5, y, y + 2.6, PT, PT + 1.4], card("voltage-regulator", wrap("kb-metal", slab(box(x, y, 1.5, 2.6, 0.1), PT, 1.4, "hi", { crease: "none" }))));
  // quartz crystal and flash beside the chip
  const q = box(MCU.x - 5.4, MCU.y + 1, 3.4, 2.6, 0.4), f = box(MCU.x - 7.4, MCU.y + 5.4, 5.2, 3.6, 0.2);
  put([q.x, q.x + q.w, q.y, q.y + q.d, PT, PT + 0.9], wrap("kb-light", slab(q, PT, 0.9, "hi")));
  put([f.x, f.x + f.w, f.y, f.y + f.d, PT, PT + 1.4], slab(f, PT, 1.4, "hi"));
  put([PORT.x, PORT.x + PORT.w, PORT.y + 2, PORT.y + PORT.d, PT, PT + 3.4], card("usb-cable", wrap("kb-metal", slab({ ...PORT, y: PORT.y + 2, d: PORT.d - 2 }, PT, 3.4, "hi", { steps: 3 }))));
}
// the plate, stepped row by row where it was cut
const SPLIT = 16; // the space bar's own row is drawn like the others
function plate() {
  const ring = [[0, -1], [PLATE_TO[0] * U, -1]];
  PLATE_TO.forEach((e, r) => { ring.push([e * U, r * U], [e * U, (r + 1) * U]); });
  ring.push([0, H]);
  const clean = ring.filter((p, i) => { const q = ring[(i + 1) % ring.length]; return Math.hypot(p[0] - q[0], p[1] - q[1]) > 1e-6; });
  const out = [wrap("kb-metal", k.solidSvg(k.extrude(clean, PL0, PL1 - PL0, P, { convex: false }), { tone: "hi", crease: "hi" }))];
  const h = LOOSE;
  out.push(area("hole", outline(box(h[0] - 7, h[1] - 7, 14, 14), PL1)), L(outline(box(h[0] - 7, h[1] - 7, 14, 14), PL1), { tone: "hi" }));
  // inside of the empty hole: the edge of the plate, and the board below with its holes
  out.push(area("pad", poly([[h[0] - 7, h[1] - 7, PL1], [h[0] - 7, h[1] + 7, PL1], [h[0] - 7, h[1] + 7, PL0], [h[0] - 7, h[1] - 7, PL0]], true)));
  put([0, Math.max(...PLATE_TO) * U, -1, H, PL0, PL1], card("mounting-plate", out.join("")));
}

// ---------- cable ----------
const CX = PORT.x + PORT.w / 2, CZ = PT + 1.7;
const PLUG = [CX + 66, -2];
const CABLE = curve([[CX, -31, CZ], [CX, -38, CZ - 1], [CX + 8, -49, 4], [CX + 28, -57, 2], [CX + 50, -52, 2.4], [CX + 63, -36, 3.6], [PLUG[0], -21, 4]], 10);
// the USB-A plug at the other end, lying beside the keyboard
function plug() {
  const [x, y] = PLUG, z = 0;
  put([x - 6, x + 6, y - 19, y + 1, z, z + 8], card("usb-cable", slab(box(x - 6, y - 19, 12, 20, 1.6), z, 8, "hi", { steps: 4, bevel: 0.6 }) + L(range(4, (i) => top([[x - 3.4, y - 14 + i * 2.2], [x + 3.4, y - 14 + i * 2.2]], z + 8)).join(""), { tone: "mid" })));
  put([x - 5.5, x + 5.5, y + 1, y + 15, z + 1.6, z + 6.4], card("usb-cable", wrap("kb-light", slab(box(x - 5.5, y + 1, 11, 14, 0.3), z + 1.6, 4.8, "hi")) + area("hole", outline(box(x - 3.6, y + 6, 2.4, 2.4), z + 6.4) + outline(box(x + 1.2, y + 6, 2.4, 2.4), z + 6.4)) + area("hole", poly([[x - 4.7, y + 15, z + 3.9], [x + 4.7, y + 15, z + 3.9], [x + 4.7, y + 15, z + 5.9], [x - 4.7, y + 15, z + 5.9]], true))));
}
function cable() {
  const body = box(CX - 5.4, -31, 10.8, 13.6, 1.2);
  put([CX - 5.4, CX + 5.4, -31, -21.1, CZ - 3, CZ + 3], card("usb-cable", slab({ ...body, d: 9.9 }, CZ - 3, 6, "hi", { steps: 4, bevel: 0.6, inner: "" }) + L(outline(box(CX - 3, -29, 6, 5, 1), CZ + 3, 3), { tone: "mid" })));
}

// ---------- assemble ----------
const LOOSE = [10.75 * U + U / 2, 3 * U + U / 2]; // the switch pulled out of the plate
const A = keys.find((q) => q.g === "A"), SPACE = keys.find((q) => q.g === "space");
walls(); foam(); board(); chips(); plate(); cable(); plug();
for (const q of keys) {
  const cx = q.x + q.w / 2, cy = q.y + U / 2;
  const capped = q.u + q.uw <= CAPS_TO[q.row] + 1e-6;
  if (q === A) { sw(cx, cy, PL1, "key-switch hid-usage"); putCap(q, CAP0 + LIFT.A, "keycap key-legend hid-usage", true); }
  else if (q === SPACE) { sw(cx, cy, PL1, "key-switch"); putCap({ ...q, y: q.y + FWD }, CAP0 + LIFT.space, "stabiliser"); }
  else if (capped) putCap(q, CAP0, q.g === "<" ? "physical-layout" : "");
  else if (cx < PLATE_TO[q.row] * U) { if (Math.hypot(cx - LOOSE[0], cy - LOOSE[1]) < 1) loose(cx, cy, PL1 + 21); else sw(cx, cy, PL1, "key-switch"); }
}
// stabiliser of the space bar: two housings and stems, the bent wire along the front
const SC = SPACE.x + SPACE.w / 2, SY = 5 * U + U / 2;
for (const s of [-50, 50]) {
  const x = SC + s;
  put([x - 3.6, x + 3.6, SY - 7, SY + 5.4, PL1, PL1 + 10.4], card("stabiliser", slab(box(x - 3.6, SY - 7, 7.2, 12.4, 0.8), PL1, 5.4, "hi", { bevel: 0.4 }) + stem(x, SY, PL1 + 5.4)));
}
const WZ = PL1 + 1.6, WY = SY - 8.7;
put([SC - 51, SC + 51, SY - 9.4, SY - 7.9, PL1, PL1 + 2.6], card("stabiliser", wrap("kb-light", tube([[SC - 50, SY - 7, WZ], [SC - 50, WY, WZ], [SC + 50, WY, WZ], [SC + 50, SY - 7, WZ]], 0.85, { tone: "hi" }))));
// Enter, lifted: an upside-down L
{
  const x = 13.5 * U, y = 2 * U, z = CAP0 + LIFT.enter, zt = z + CAPH, m = 0.55;
  const ell = (i, f, b) => { const x0 = x + i, x1 = x + 1.5 * U - i, xi = x + 0.25 * U + i, y0 = y + b, ym = y + U - f, y1 = y + 2 * U - f; return [[x0, y0], [x1, y0], [x1, y1], [xi, y1], [xi, ym], [x0, ym]]; };
  const g = `<path class="kb-legend kb-big" d="${glyph("ent", (u, v) => [x + 13 + u * 1.1, y + 5 + v * 1.1, zt])}"/>`;
  put([x + m, x + 1.5 * U - m, y + m, y + 2 * U - m, z, zt], card("physical-layout", wrap("kb-cap", taper(ell(m, m, m), z, ell(3.1, 3.4, 2), zt)) + g));
}
const BODY = [card("usb-cable", tube([...CABLE].reverse(), 2, { cls: "kb-dark", tone: "hi" })), card("keyboard-case", tray()), ...BASES, flush()];

const ax = A.x + U / 2, ay = A.y + U / 2, az = CAP0 + LIFT.A + CAPH;
const mc = [MCU.x + 4.2, MCU.y + 4.2, PT + 1.6];
const PATHS = {
  k01: [[ax, ay + 1, az + 26], [ax, ay + 1, az]],
  k02: [[ax, ay, CAP0 + LIFT.A], [ax, ay, PL1 + 10.2], [ax, ay + 8, PL1], [ax, ay + 8, PL1, "hide"], [LOOSE[0], LOOSE[1] + 7, PL1 + 14, "hide"], [LOOSE[0], LOOSE[1] + 7, PL1], [11.9 * U, 3.9 * U, PL1], [12.3 * U, 3.9 * U, PT], [PCB_X, 4 * U, PT], [FOAM_X, 4 * U, FOAM], [W + 5, 4 * U, FLOOR]],
  k03: [[SC - 56, SY + FWD, CAP0 + LIFT.space + CAPH], [SC - 50, SY + FWD - 9, CAP0 + LIFT.space + 2], [SC - 50, SY + 9, PL1 + 9], [SC - 50, SY, PL1 + 9], [SC - 50, WY, WZ], [SC + 50, WY, WZ], [SC + 50, SY, PL1 + 9]],
  k04: [...[...CABLE].reverse(), [CX, -21, CZ + 3], [CX, -13, PT + 3.4], [REG.x + 2, REG.y + 3, PT + 1.9], [MCU.x + 8.4, REG.y + 2, PT + 1.6], mc],
  k05: [[ax, ay, PL1 + 10.4], [ax, ay, CAP0 + LIFT.A], [ax, ay, az], [ax, ay, az, "hide"], [14.3 * U, 2.6 * U, CAP0 + LIFT.enter + CAPH, "hide"], [14.3 * U, 3.6 * U, CAP0 + LIFT.enter + CAPH]],
};
write({
  file: "keyboard", fig: "Fig 1", title: "Le clavier, couche par couche",
  label: "Un clavier compact de 85 touches, déshabillé de gauche à droite. À gauche, les capuchons avec leurs lettres AZERTY ; au milieu, les interrupteurs nus dans leur plaque de métal ; à droite, le circuit imprimé avec sa puce, puis la mousse et le fond du boîtier. Trois capuchons sont soulevés : le A, la haute touche Entrée et la barre d'espace, au-dessus de sa tige d'acier. Le câble USB part de l'arrière.",
  caption: "Un clavier ISO compact, à l'échelle, dont on a retiré les couches une à une vers la droite. Le A est soulevé au-dessus de son interrupteur. Un interrupteur est sorti de la plaque, avec ses deux broches. Sur la plupart des modèles, la puce se trouve sous le circuit ; elle est ici placée dessus pour qu'on la voie.",
  body: [`<g class="kb">`, ...BODY, `</g>`],
  paths: PATHS,
  readouts: { k01: "le A : une inscription, rien de plus", k02: "85 touches, 85 interrupteurs", k03: "une tige pour deux côtés", k04: "5 V → 3,3 V", k05: "position 0x14" },
  holds: { k01: 1.4, k05: 1.4 },
  anchors: {
    keycap: [ax + 6, ay + 6, az - 1], "key-legend": [ax - 1, ay - 3, az], "hid-usage": [ax, ay + 5, PL1 + 6.6],
    "key-switch": [LOOSE[0], LOOSE[1], PL1 + 31], "mounting-plate": [11.9 * U, 3.98 * U, PL1], "circuit-board": [13.6 * U, 4.6 * U, PT], "keyboard-case": [30, CASE.y + CASE.d, 13],
    stabiliser: [SC + 24, WY, WZ], "physical-layout": [14.3 * U, 3.3 * U, CAP0 + LIFT.enter + CAPH],
    "usb-cable": CABLE[24], "voltage-regulator": [REG.x + 2.2, REG.y + 1.5, PT + 1.9], microcontroller: mc,
  },
  extraCss: `<style>${CSS}
.hwf-figure .kb-small{stroke-width:.8px;stroke:color-mix(in srgb,var(--anatomy-mid),var(--anatomy-hi) 40%)}
.hwf-figure .kb-big{stroke-width:1.5px}
.hwf-figure .hwf-card[data-card="circuit-board"][data-on] .iso-line:not(.iso-edge){stroke:color-mix(in srgb,var(--anatomy-lit-top) 50%,var(--anatomy-mid))}
</style>`,
  en: {
    title: "The keyboard, layer by layer",
    label: "A compact 85-key keyboard, undressed from left to right. On the left, the keycaps with their French AZERTY letters; in the middle, bare switches in their metal plate; on the right, the circuit board with its chip, then the foam and the floor of the case. Three caps are lifted: the A, the tall Enter key and the space bar, above its steel wire. The USB cable leaves from the back.",
    caption: "A compact ISO keyboard, to scale, with its layers removed one by one towards the right. The A is lifted above its switch. One switch has been pulled out of the plate, with its two pins. On most models the chip sits under the board; here it is placed on top so that it can be seen.",
    readouts: { k01: "the A: a legend, nothing more", k02: "85 keys, 85 switches", k03: "one wire for two sides", k04: "5 V → 3.3 V", k05: "position 0x14" },
  },
});
