// Phase « Dans le noyau, jusqu'au socket » (n19–n24) of the NIC page journey,
// drawn with the anatomy skill, framed by ../journey.mjs.
// The object: a parcel-sorting machine on two decks, folded in a U.
// Upper deck, left to right: the receive ring as a carousel of buffer trays with its alarm bell and
// knife switch, the driver (motor and magazine of empty trays), the NAPI picking gantry with its
// 64-tick budget dial, a roller lane where each tray gets its sk_buff card from a dispenser, the GRO
// comb that couples five packets into one, and a packet-rate gauge. A ramp leads to the lower deck,
// right to left: the IP gate, the TCP lock with its four code wheels, the siding of early packets,
// the socket bin with its level gauge. Beyond a gap, the user-space island: the program's screen
// and its own memory tray, filled by the copy gantry. A closed duct goes straight from the ring to it.
import { journey } from "../journey.mjs";

// ---------- world ----------
const UP = { x: 0, y: 0, w: 340, d: 104, r: 4 }; // upper deck
const UZ = 34;
const LOW = { x: 104, y: 104, w: 236, d: 122, r: 4 }; // lower deck, top at z = 0
const USER = { x: -8, y: 116, w: 98, d: 110, r: 5 }; // user space, its own island
const VZ = 8;
const BOT = -12;
const RC = [58, 52]; // carousel
const RR = 43;
const TZ = UZ + 9; // top of the turntable
const LANE1 = { y: 40, d: 24 };
const LZ1 = UZ + 8; // top of the rollers, upper lane
const LANE2 = { y: 148, d: 24 };
const LZ2 = 8;
const GX = 116; // NAPI gantry
const BIN = { x: 122, y: 130, w: 60, d: 60 };
const BIN_H = 40;
const TRAY = { x: 36, y: 154, w: 46, d: 56 };
const HX = 97; // system-call portal

const J = await journey({
  page: "nic",
  phase: "stack",
  fit: [[15, 13, UZ + 71], [UP.w, 0, UZ], [UP.w, LOW.y + LOW.d, BOT - 5], [LOW.x, LOW.y + LOW.d, BOT - 5], [USER.x, USER.y + USER.d, BOT - 5], [USER.x, USER.y, VZ], [UP.w, 0, BOT]],
  azimuth: 50,
  elevation: 37,
  width: 760,
  height: 586,
  pad: 12,
});
const { k, P, at, S, L, D, poly, card } = J;
const depth = (x, y, z = 0) => k.depthOf([x, y, z], P);
const slab = (plan, z, h, tone = "mid", steps = 2, bevel = 0, crease = "lo") => S(k.slabOf({ r: 0.6, ...plan }, z, h, P, steps, bevel), { tone, crease });
const cyl = (x, y, r, z, h, tone = "mid", steps = 28, crease = "lo") => S(k.cylinder(x, y, r, z, h, P, steps), { tone, crease });
const dots = (pts, size = 0.45, tone = "mid") => D(pts.map(at), { size, tone });
const byDepth = (list) => [...list].sort((a, b) => a[0] - b[0]).map((i) => i[1]).join("");
const hole = (plan, z, steps = 3) => `<path class="iso-shade" data-shade="0" d="${k.planOutline(plan, z, P, steps)}"/>` + L(k.planOutline(plan, z, P, steps), { tone: "lo" });
const fillPoly = (pts, shade) => `<path class="iso-shade" data-shade="${shade}" d="${poly(pts, true)}"/>`;
const wrap = (cls, s) => `<g class="${cls}">${s}</g>`;
const live = (name, s) => `<g data-live="${name}">${s}</g>`;

// a box on any axes: corner o, edges u, v, w, shaded by facing like the kit's slabs
const add3 = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const mul3 = (a, f) => [a[0] * f, a[1] * f, a[2] * f];
const cross3 = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
function hull2(points) {
  const pts = [...points].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const lo = [], up = [];
  for (const p of pts) { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], p) <= 0) lo.pop(); lo.push(p); }
  for (const p of pts.reverse()) { while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], p) <= 0) up.pop(); up.push(p); }
  return [...lo.slice(0, -1), ...up.slice(0, -1)];
}
function box(o, u, v, w, tone = "mid", crease = "lo") {
  const c = (i, j, l) => add3(add3(add3(o, mul3(u, i)), mul3(v, j)), mul3(w, l));
  const centre = c(0.5, 0.5, 0.5);
  const faces = [
    [c(0, 0, 0), c(1, 0, 0), c(1, 1, 0), c(0, 1, 0)], [c(0, 0, 1), c(1, 0, 1), c(1, 1, 1), c(0, 1, 1)],
    [c(0, 0, 0), c(1, 0, 0), c(1, 0, 1), c(0, 0, 1)], [c(0, 1, 0), c(1, 1, 0), c(1, 1, 1), c(0, 1, 1)],
    [c(0, 0, 0), c(0, 1, 0), c(0, 1, 1), c(0, 0, 1)], [c(1, 0, 0), c(1, 1, 0), c(1, 1, 1), c(1, 0, 1)],
  ];
  const { sinA, cosA } = k.cameraOf(P);
  const parts = [], edges = [], all = [];
  for (const f of faces) {
    let n = cross3(add3(f[1], mul3(f[0], -1)), add3(f[3], mul3(f[0], -1)));
    const fc = mul3(add3(add3(f[0], f[1]), add3(f[2], f[3])), 0.25);
    const out = add3(fc, mul3(centre, -1));
    if (n[0] * out[0] + n[1] * out[1] + n[2] * out[2] < 0) n = mul3(n, -1);
    n = mul3(n, 1 / (Math.hypot(...n) || 1));
    all.push(...f);
    if (k.depthOf(n, P) <= 1e-6) continue;
    const d = poly(f, true);
    if (n[2] > 0.6) parts.push(`<path class="iso-top" d="${d}"/>`);
    else parts.push(`<path class="iso-shade" data-shade="${Math.min(3, Math.max(0, Math.floor(((n[0] * -sinA + n[1] * cosA + 1) / 2) * 4)))}" d="${d}"/>`);
    edges.push(d);
  }
  const hull = k.pathOf(hull2(all.map(at)), true);
  return `<g class="iso-solid"><path class="iso-fill" d="${hull}"/>${parts.join("")}<path class="iso-line iso-crease" data-tone="${crease}" d="${edges.join("")}"/><path class="iso-line iso-edge" data-tone="${tone}" d="${hull}"/></g>`;
}
// a round body with a horizontal axis along y, its face toward the viewer
const ringY = (cx, cz, r, y, n = 40) => Array.from({ length: n }, (_, i) => { const a = (i / n) * Math.PI * 2; return [cx + r * Math.cos(a), y, cz + r * Math.sin(a)]; });
function discY(cx, cz, r, y0, y1, tone = "mid") {
  const a = ringY(cx, cz, r, y0), b = ringY(cx, cz, r, y1);
  const hull = k.pathOf(hull2([...a, ...b].map(at)), true);
  return `<g class="iso-solid"><path class="iso-fill" d="${hull}"/><path class="iso-shade" data-shade="1" d="${hull}"/><path class="iso-shade" data-shade="3" d="${poly(b, true)}"/><path class="iso-line iso-crease" data-tone="lo" d="${poly(b, true)}"/><path class="iso-line iso-edge" data-tone="${tone}" d="${hull}"/></g>`;
}

// ---------- the things that travel ----------
const TW = 18, TD = 19; // a buffer tray
function buffer(x, y, z, full = true) {
  // tray with a rim, and the bytes of the packet inside: header slices at the leading end
  const plan = { x, y, w: TW, d: TD, r: 1 };
  return card("packet-buffers", slab(plan, z, 3, "mid", 2) + hole(k.insetPlan(plan, 1.4), z + 3, 1) + (full ? packet(x + 2.4, y + 2.6, z + 3, 13.2, 13.8, 7) : ""));
}
function packet(x, y, z, w, d, h, head = true) {
  const b = slab({ x, y, w: head ? w - 2.6 : w, d, r: 0.4 }, z, h, "hi", 1);
  return wrap("nk-load", b + (head ? slab({ x: x + w - 2.6, y, w: 0.9, d, r: 0.1 }, z, h, "hi", 1) + slab({ x: x + w - 1.7, y, w: 0.9, d, r: 0.1 }, z, h, "hi", 1) + slab({ x: x + w - 0.8, y, w: 0.8, d, r: 0.1 }, z, h, "hi", 1) : ""));
}
// the sk_buff: a stiff card standing in a clip at the back edge of the tray
function skb(x, y, z, w = 14, h = 19) {
  const f = y + 1.1;
  const row = (t, a, b) => poly([[x + 1.8 + a, f, z + h - t], [x + 1.8 + b, f, z + h - t]]);
  const W = w - 3.6;
  const clip = slab({ x: x + w / 2 - 3, y: y - 0.7, w: 6, d: 2.6, r: 0.4 }, z - 1, 3, "mid", 1);
  const paper = slab({ x, y, w, d: 1.1, r: 0.1 }, z, h, "hi", 1, 0, "none");
  const ink = [3, 6, 9].map((t, i) => row(t, 0, W * [1, 0.7, 0.86][i])).join("");
  const eye = poly(ringY(x + w - 2.6, z + h - 2.4, 0.9, f, 14), true);
  return card("sk-buff", wrap("nk-paper", paper + `<path class="nk-ink" d="${ink}${eye}"/>`) + clip);
}

// ---------- decks ----------
function decks() {
  const out = [];
  out.push(`<path class="iso-halo" d="${k.haloOf({ x: USER.x, y: 0, w: 340 - USER.x, d: 226, r: 6 }, BOT - 6, 6, P)}"/>`);
  for (const [x, y] of [[328, 12], [328, 100]]) out.push(cyl(x, y, 6, BOT - 5, 6, "lo"));
  out.push(slab(UP, BOT, UZ - BOT, "mid", 4, 1.4));
  // the cabinet front: panel joints, louvres, a band under the deck
  const Y = UP.y + UP.d;
  out.push(L(k.sideSeam(UP, UZ - 5, P, 4) + k.sideSeam(UP, BOT + 4, P, 4), { tone: "lo" }));
  out.push(L([100, 190, 280].map((x) => poly([[x, Y, BOT + 4], [x, Y, UZ - 5]])).join(""), { tone: "lo" }));
  const louvre = [];
  for (const x0 of [200, 226, 252]) for (let i = 0; i < 5; i++) louvre.push(poly([[x0, Y, 12 + i * 3.2], [x0 + 18, Y, 12 + i * 3.2], [x0 + 18, Y, 13.4 + i * 3.2], [x0, Y, 13.4 + i * 3.2]], true));
  out.push(`<path class="iso-shade" data-shade="0" d="${louvre.join("")}"/>` + L(louvre.join(""), { tone: "lo" }));
  out.push(L([20, 54, 88].map((z) => poly([[340, z, BOT + 4], [340, z, UZ - 5]])).join(""), { tone: "lo" }));
  // deck groove and screws
  out.push(L(k.planOutline(k.insetPlan(UP, 3), UZ, P, 4), { tone: "faint" }));
  out.push(dots([[7, 98, UZ], [120, 98, UZ], [230, 98, UZ], [333, 98, UZ], [333, 7, UZ], [230, 7, UZ]], 0.8));
  return out.join("");
}
function lowDecks() {
  const out = [];
  for (const [x, y] of [[330, 214], [220, 218], [114, 216]]) out.push(cyl(x, y, 6, BOT - 5, 6, "lo"));
  out.push(slab(LOW, BOT, -BOT, "mid", 4, 1.2));
  out.push(L(k.sideSeam(LOW, BOT + 4, P, 4), { tone: "lo" }));
  out.push(L(k.planOutline(k.insetPlan(LOW, 3), 0, P, 4), { tone: "faint" }));
  out.push(dots([[334, 220, 0], [230, 220, 0], [112, 220, 0], [334, 112, 0], [230, 112, 0]], 0.8));
  return out.join("");
}
function userDeck() {
  const out = [];
  for (const [x, y] of [[4, 214], [78, 214]]) out.push(cyl(x, y, 6, BOT - 5, 6, "lo"));
  out.push(slab(USER, BOT, VZ - BOT, "hi", 5, 1.2));
  out.push(L(k.sideSeam(USER, VZ - 4, P, 5), { tone: "lo" }));
  out.push(L(k.planOutline(k.insetPlan(USER, 3), VZ, P, 5), { tone: "faint" }));
  out.push(dots(k.corners(USER, 7).map(([x, y]) => [x, y, VZ]), 0.8));
  return wrap("nk-user", out.join(""));
}

// ---------- the ring ----------
const N = 16;
const angleOf = (i) => (i / N) * Math.PI * 2;
function carousel() {
  const out = [];
  const [cx, cy] = RC;
  let base = cyl(cx, cy, 46, UZ, 4, "mid", 72) + cyl(cx, cy, RR, UZ + 4, 5, "hi", 72);
  base += L(k.knurl(cx, cy, RR, UZ + 4, UZ + 9, 90, P, 0.4), { tone: "lo" });
  base += L(k.ring(cx, cy, 21, TZ, P, 48), { tone: "lo" });
  base += L(Array.from({ length: N }, (_, i) => { const a = angleOf(i + 0.5); return k.lineOnTop([cx + 21 * Math.cos(a), cy + 21 * Math.sin(a)], [cx + RR * Math.cos(a), cy + RR * Math.sin(a)], TZ, P); }).join(""), { tone: "lo" });
  out.push(card("rx-ring driver", base));
  const items = [];
  for (let i = 0; i < N; i++) {
    const a = angleOf(i), u = [Math.cos(a), Math.sin(a), 0], v = [-Math.sin(a), Math.cos(a), 0];
    const o = (r, t, z) => [cx + u[0] * r + v[0] * t, cy + u[1] * r + v[1] * t, z];
    // slots 1 to 4 are already picked and refilled with empty trays
    const full = i === 0 || i > 4;
    let s = box(o(24.5, -4.6, TZ), mul3(u, 15), mul3(v, 9.2), [0, 0, 2.6], "mid");
    const q = [o(25.6, -3.5, TZ + 2.6), o(38.4, -3.5, TZ + 2.6), o(38.4, 3.5, TZ + 2.6), o(25.6, 3.5, TZ + 2.6)];
    s += fillPoly(q, 0) + L(poly(q, true), { tone: "lo" });
    if (full) s += wrap("nk-load", box(o(26.6, -2.9, TZ + 2.6), mul3(u, 10.8), mul3(v, 5.8), [0, 0, 5], "hi"));
    items.push([depth(...o(32, 0, 0)), card("packet-buffers", s)]);
  }
  // hub with its two hands: where the card writes, where the kernel reads
  const hand = (i, tone) => { const a = angleOf(i), u = [Math.cos(a), Math.sin(a), 0], v = [-Math.sin(a), Math.cos(a), 0]; return box(add3([cx, cy, TZ + 5], mul3(v, -0.9)), mul3(u, 20), mul3(v, 1.8), [0, 0, 1.2], tone, "none"); };
  items.push([depth(cx, cy), card("rx-ring driver", cyl(cx, cy, 11, TZ, 5, "mid", 36) + hand(5, "hi") + hand(0, "hi") + cyl(cx, cy, 5, TZ + 5, 4, "hi", 24) + L(k.ring(cx, cy, 2, TZ + 9, P, 16), { tone: "lo" }))]);
  out.push(byDepth(items));
  return out.join("");
}

// ---------- alarm, driver ----------
function bell() {
  const x = 15, y = 13, z = UZ;
  let s = slab({ x: 6, y: 4, w: 18, d: 18, r: 2 }, z, 2.5, "mid", 3);
  s += cyl(x, y, 2, z + 2.5, 13, "mid", 16, "none");
  // the gong: a stack of rings closing to a dome
  let zz = z + 13;
  for (const [r, h] of [[10, 2.2], [9.4, 2], [8.4, 1.9], [7, 1.6], [5, 1.2], [2.6, 0.8]]) { s += S(k.cylinder(x, y, r, zz, h, P, 36), { tone: r === 10 ? "hi" : "mid", crease: "lo" }); zz += h; }
  s += cyl(x, y, 1.3, zz, 2.2, "hi", 14);
  return card("msi-x", live("bell", s));
}
function knife() {
  // the interrupt switch of this queue, open: its blade stands up
  const y = 7, x = 36, z = UZ;
  let s = slab({ x: x - 3, y: y - 4, w: 30, d: 11, r: 1.5 }, z, 2.4, "mid", 3);
  s += slab({ x: x, y: y - 1.4, w: 4, d: 5, r: 0.4 }, z + 2.4, 4, "mid", 1);
  s += slab({ x: x + 19, y: y - 1.4, w: 4, d: 1.6, r: 0.2 }, z + 2.4, 5, "hi", 1) + slab({ x: x + 19, y: y + 2, w: 4, d: 1.6, r: 0.2 }, z + 2.4, 5, "hi", 1);
  const dir = [0.5, 0, 0.866];
  s += box([x + 1, y, z + 5], mul3(dir, 20), [0, 1.8, 0], [-0.866 * 1.6, 0, 0.8], "hi");
  s += box(add3([x + 1, y - 0.9, z + 5], mul3(dir, 20)), mul3(dir, 6), [0, 3.4, 0], [-0.866 * 3, 0, 1.5], "hi");
  return card("msi-x", s);
}
function magazine() {
  // empty trays waiting on four guide rods
  const X = 125, Y = 4, z = UZ;
  let s = slab({ x: X - 3, y: Y - 2, w: 30, d: 23, r: 2 }, z, 3, "mid", 3);
  const rods = [[X, Y], [X + 24, Y], [X, Y + 19], [X + 24, Y + 19]];
  const rod = ([x, y]) => cyl(x, y, 1.1, z + 3, 31, "mid", 12, "none") + cyl(x, y, 1.8, z + 34, 1.4, "hi", 14);
  s += rod(rods[0]);
  for (let i = 0; i < 7; i++) s += slab({ x: X + 2.4, y: Y + 1.4, w: 19, d: 16.4, r: 1 }, z + 3.4 + i * 3.8, 3, "mid", 2);
  s += hole({ x: X + 4, y: Y + 3, w: 15.8, d: 13.2, r: 0.6 }, z + 3.4 + 6 * 3.8 + 3, 2);
  s += rod(rods[1]) + rod(rods[2]) + rod(rods[3]);
  return card("driver", s);
}
function motor() {
  const x = 98, y = 91, z = UZ;
  let s = slab({ x: x - 9, y: y - 9, w: 18, d: 18, r: 2 }, z, 4, "mid", 3) + cyl(x, y, 7.4, z + 4, 13, "mid", 36);
  s += L(k.knurl(x, y, 7.4, z + 5.5, z + 15.5, 26, P, 0), { tone: "lo" }) + L(k.sideArc(x, y, 7.4, z + 5.5, P) + k.sideArc(x, y, 7.4, z + 15.5, P), { tone: "lo" });
  s += cyl(x, y, 5, z + 17, 2.4, "hi", 28) + L(k.ring(x, y, 1.6, z + 19.4, P, 14), { tone: "lo" });
  s += dots([[x - 7, y + 7, z + 4], [x + 7, y + 7, z + 4], [x + 7, y - 7, z + 4]], 0.6);
  return card("driver", s);
}

// ---------- lanes ----------
function lane(x0, x1, L0, z0, zTop) {
  const out = [];
  const y0 = L0.y, y1 = L0.y + L0.d;
  out.push(slab({ x: x0, y: y0 - 2, w: x1 - x0, d: L0.d + 4, r: 0.6 }, z0, zTop - z0 - 3, "mid", 1));
  out.push(slab({ x: x0, y: y0 - 2, w: x1 - x0, d: 2.2, r: 0.4 }, zTop - 3, 4, "mid", 1));
  for (let x = x0 + 2; x < x1 - 3; x += 5.4) out.push(slab({ x, y: y0 + 0.2, w: 3.6, d: L0.d - 0.4, r: 0.2 }, zTop - 3, 3, "lo", 1, 0, "faint"));
  return out.join("");
}
const nearRail = (x0, x1, L0, zTop) => slab({ x: x0, y: L0.y + L0.d, w: x1 - x0, d: 2.2, r: 0.4 }, zTop - 3, 4, "mid", 1) + dots(Array.from({ length: Math.floor((x1 - x0 - 6) / 10.8) + 1 }, (_, i) => [x0 + 4 + i * 10.8, L0.y + L0.d + 2.2, zTop - 1]), 0.4);

// ---------- NAPI ----------
// a column behind the lane carries the boom; the picker hangs over the pocket the ring presents
const BZ = UZ + 46;
const NY = 29;
function gantryBack() {
  return card("napi", slab({ x: GX - 7, y: NY - 7, w: 14, d: 14, r: 2.4 }, UZ, 3, "mid", 3) + cyl(GX, NY, 3.8, UZ + 3, BZ - UZ - 3, "hi", 24, "none") + cyl(GX, NY, 5, UZ + 22, 4, "mid", 24));
}
function gantryFront() {
  let hand = [84.6, 95].map((x) => slab({ x, y: 46, w: 2.4, d: 1.8, r: 0.2 }, UZ + 15, 13, "hi", 1)).join("");
  hand += slab({ x: 83.6, y: 45, w: 14.8, d: 14, r: 1.5 }, UZ + 28, 2.4, "hi", 3);
  hand += cyl(91, 52, 1.6, UZ + 30.4, BZ - UZ - 30.4, "hi", 14, "none");
  hand += [84.6, 95].map((x) => slab({ x, y: 56.4, w: 2.4, d: 1.8, r: 0.2 }, UZ + 15, 13, "hi", 1)).join("");
  let s = live("hand", hand);
  s += slab({ x: 86, y: 49, w: 34, d: 6, r: 1 }, BZ, 4, "hi", 2);
  s += cyl(91, 52, 2.6, BZ + 4, 2.4, "hi", 18);
  s += slab({ x: GX - 3.5, y: NY - 5, w: 7, d: 33, r: 1.5 }, BZ, 5, "hi", 3);
  s += dots([[GX, 57, BZ + 5], [GX, 50, BZ + 5]], 0.7);
  // the budget dial: 64 ticks, one per packet of the pass
  const c = [GX, NY], z = BZ + 5;
  s += cyl(...c, 14, z, 4, "hi", 56);
  s += L(k.knurl(...c, 14, z, z + 4, 64, P, 0.5), { tone: "lo" });
  const t = k.radialTicks(...c, 12.8, 64, 8, z + 4, [2, 4], P);
  s += L(t.minor, { tone: "mid" }) + L(t.major, { tone: "hi" });
  s += `<path data-live="needle" class="iso-line nk-hand" data-tone="hi" d="${k.lineOnTop(c, [c[0] + 9, c[1]], z + 4.1, P)}"/>` + cyl(...c, 1.8, z + 4, 1.4, "hi", 14);
  return card("napi", s);
}

// ---------- the card dispenser ----------
const DX = 166;
function dispenser() {
  const z = UZ;
  let s = slab({ x: DX - 4, y: 6, w: 26, d: 26, r: 2 }, z, 15, "mid", 3, 0.6);
  s += L(k.sideSeam({ x: DX - 4, y: 6, w: 26, d: 26, r: 2 }, z + 4, P, 3), { tone: "lo" });
  s += hole({ x: DX - 1, y: 9, w: 20, d: 19, r: 0.6 }, z + 15, 1);
  // the pack of blank cards standing in it
  let pack = "";
  for (let i = 0; i < 8; i++) pack += slab({ x: DX + 1, y: 10.5 + i * 2.1, w: 15, d: 0.9, r: 0.1 }, z + 11, 17, "hi", 1, 0, "none");
  const f = 10.5 + 7 * 2.1 + 0.9;
  pack += `<path class="nk-ink" d="${[4, 7, 10].map((t, i) => poly([[DX + 3, f, z + 28 - t], [DX + 3 + [11, 8, 9.6][i], f, z + 28 - t]])).join("")}"/>`;
  s += wrap("nk-paper", pack);
  s += slab({ x: DX - 1, y: 28, w: 20, d: 3, r: 0.4 }, z + 15, 5, "mid", 1);
  s += dots([[DX - 1, 32, z + 9], [DX + 19, 32, z + 9]], 0.6);
  return card("sk-buff", s);
}

// ---------- GRO ----------
const G0 = 212, GP = 15.4, GN = 5;
function groBack() {
  let s = "";
  for (const x of [G0 - 2, G0 + GN * GP - 4]) s += slab({ x, y: 23, w: 8, d: 9, r: 1.2 }, UZ, 3, "mid", 2) + slab({ x: x + 1.5, y: 25, w: 5, d: 5, r: 0.8 }, UZ + 3, 34, "mid", 2);
  return card("gro", s);
}
function groTrain() {
  let s = "";
  for (let i = 0; i < GN; i++) {
    const x = G0 + i * GP;
    s += card("gro", slab({ x, y: 42.4, w: GP - 0.6, d: TD, r: 0.8 }, LZ1, 3, "mid", 2));
    if (i === GN - 1) s += skb(x, 43.2, LZ1 + 3, 14, 20);
    s += card("gro", packet(x + (i ? 0 : 0.6), 45.2, LZ1 + 3, GP - (i === GN - 1 ? 1.6 : i ? 0 : 0.6), 13.8, 8, i === GN - 1));
  }
  // coupling links bolted across the joints
  for (let i = 1; i < GN; i++) {
    const x = G0 + i * GP;
    s += card("gro", slab({ x: x - 4.5, y: 49.4, w: 9, d: 5, r: 2.4 }, LZ1 + 11, 1.6, "hi", 5) + dots([[x - 2.4, 51.9, LZ1 + 12.6], [x + 2.4, 51.9, LZ1 + 12.6]], 0.7, "hi"));
  }
  return s;
}
function groComb() {
  let s = slab({ x: G0 - 4, y: 24, w: GN * GP + 6, d: 7, r: 1.4 }, UZ + 37, 5, "mid", 3, 0.5);
  for (let i = 1; i < GN; i++) {
    const x = G0 + i * GP;
    s += slab({ x: x - 2, y: 31, w: 4, d: 24, r: 0.8 }, UZ + 38, 3, "mid", 2);
    s += live(`pin${i}`, cyl(x, 52, 1.3, UZ + 27.6, 10.4, "hi", 12, "none") + cyl(x, 52, 2.3, UZ + 26, 1.8, "hi", 16));
    s += cyl(x, 52, 2.6, UZ + 41, 2.6, "hi", 18);
  }
  s += dots([[G0, 27.5, UZ + 42], [G0 + GN * GP - 2, 27.5, UZ + 42]], 0.7);
  return card("gro", s);
}
// the packet-rate gauge on its stand, facing the reader
const PRX = 176, PRX2 = 262, PRZ = UZ + 20; // packets per second before and after the coupling
const HAND = (X, a) => poly([[X - Math.cos(a) * 2.4, 95.2, PRZ - Math.sin(a) * 2.4], [X + Math.cos(a) * 9.4, 95.2, PRZ + Math.sin(a) * 9.4]]);
function rateGauge(X, a, name) {
  let s = slab({ x: X - 11, y: 84, w: 22, d: 14, r: 2 }, UZ, 3, "mid", 3) + slab({ x: X - 3, y: 88, w: 6, d: 5, r: 1 }, UZ + 3, 6, "mid", 2);
  s += discY(X, PRZ, 13.4, 88, 95, "hi");
  s += L(poly(ringY(X, PRZ, 11.6, 95), true), { tone: "lo" });
  const minor = [], major = [];
  for (let i = 0; i <= 20; i++) { const q = (215 - i * 12.5) * Math.PI / 180, big = i % 5 === 0, r = big ? 7.6 : 9; (big ? major : minor).push(poly([[X + 10.8 * Math.cos(q), 95, PRZ + 10.8 * Math.sin(q)], [X + r * Math.cos(q), 95, PRZ + r * Math.sin(q)]])); }
  s += L(minor.join(""), { tone: "mid" }) + L(major.join(""), { tone: "hi" });
  s += `<path data-live="${name}" class="iso-line nk-hand" data-tone="hi" d="${HAND(X, a)}"/>` + discY(X, PRZ, 1.6, 95, 96.4, "hi");
  return card("packet-rate", s);
}

// ---------- the ramp between the decks ----------
const RX = 304, RW = 26;
const rampZ = (y) => y <= 70 ? LZ1 : y >= 148 ? LZ2 : LZ1 + (LZ2 - LZ1) * ((y - 70) / 78);
function ramp() {
  const seg = (x, w, y0, y1, dz, h, tone) => { const z0 = rampZ(y0), z1 = rampZ(y1); return box([x, y0, z0 + dz], [w, 0, 0], [0, y1 - y0, z1 - z0], [0, 0, h], tone); };
  let s = slab({ x: RX + 3, y: 120, w: RW - 6, d: 5, r: 0.6 }, 0, 13, "mid", 1);
  s += seg(RX, RW, 68, 148, -4, 3, "mid");
  s += seg(RX, 2.2, 68, 148, -1, 3, "mid");
  for (let y = 71; y < 146; y += 5.4) s += seg(RX + 2.4, RW - 4.8, y, y + 3.6, -1, 2, "lo");
  s += seg(RX + RW - 2.2, 2.2, 68, 148, -1, 3, "mid");
  return s;
}
// corner tables with ball casters, where the packets change direction
function corner(y, z0, z, tone = "mid") {
  const plan = { x: RX, y, w: RW + 4, d: 28, r: 3 };
  const pts = [];
  for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) pts.push([RX + 4 + i * 5.4, y + 3.4 + j * 5.3, z]);
  return slab(plan, z0, z - z0, tone, 4) + dots(pts, 1, "mid");
}

// ---------- IP and TCP ----------
const IPX = 264, TCX = 216;
function ipBack() { return card("tcp-ip", slab({ x: IPX - 4, y: 137, w: 9, d: 8, r: 1 }, 0, 40, "mid", 2)); }
function ipFront() {
  let s = slab({ x: IPX - 4, y: 175, w: 9, d: 8, r: 1 }, 0, 40, "mid", 2);
  s += L(k.sideSeam({ x: IPX - 4, y: 175, w: 9, d: 8, r: 1 }, 5, P, 2), { tone: "lo" });
  // the raised portcullis of the firewall, its teeth under the lintel
  for (let i = 0; i < 6; i++) s += slab({ x: IPX - 0.6, y: 147.6 + i * 4.8, w: 2, d: 2, r: 0.2 }, 27, 13, "hi", 1, 0, "faint");
  s += slab({ x: IPX - 0.8, y: 145, w: 2.4, d: 30, r: 0.2 }, 32, 2, "hi", 1, 0, "faint");
  s += slab({ x: IPX - 5, y: 135, w: 11, d: 50, r: 1.4 }, 40, 6, "mid", 3, 0.6);
  s += slab({ x: IPX - 2.6, y: 155, w: 6, d: 10, r: 1 }, 46, 3.4, "hi", 2) + dots([[IPX, 139, 46], [IPX, 181, 46]], 0.8);
  return card("tcp-ip", s);
}
const BIG = { x: 240, n: 5, p: 9.6 };
function bigPacket() {
  const w = BIG.n * BIG.p;
  let s = card("tcp-ip", slab({ x: BIG.x - 2, y: 150, w: w + 4, d: 20, r: 1 }, LZ2, 3, "mid", 2));
  s += skb(BIG.x + w - 15, 151, LZ2 + 3, 14, 19);
  let b = slab({ x: BIG.x, y: 153.4, w, d: 14, r: 0.4 }, LZ2 + 3, 9, "hi", 1);
  b += L(Array.from({ length: BIG.n - 1 }, (_, i) => { const x = BIG.x + (i + 1) * BIG.p; return poly([[x, 153.4, LZ2 + 12], [x, 167.4, LZ2 + 12], [x, 167.4, LZ2 + 3]]); }).join(""), { tone: "lo" });
  return s + card("tcp-ip", wrap("nk-load", b));
}
function tcpBack() { return card("tcp-ip", slab({ x: TCX - 14, y: 137, w: 28, d: 8, r: 1 }, 0, 24, "mid", 2)); }
function tcpLock() {
  let s = slab({ x: TCX - 14, y: 175, w: 28, d: 8, r: 1 }, 0, 24, "mid", 2);
  s += slab({ x: TCX - 16, y: 134, w: 32, d: 52, r: 2.4 }, 24, 14, "mid", 4, 0.8);
  const body = { x: TCX - 16, y: 134, w: 32, d: 52, r: 2.4 };
  s += L(k.sideSeam(body, 28, P, 4), { tone: "lo" });
  // four code wheels: two addresses, two ports
  [[-7, 146], [7, 146], [-7, 168], [7, 168]].forEach(([dx, y], i) => {
    const x = TCX + dx;
    s += cyl(x, y, 6.2, 38, 4, "hi", 36) + L(k.knurl(x, y, 6.2, 38, 42, 30, P, 0.4), { tone: "lo" });
    const t = k.radialTicks(x, y, 5.6, 16, 4, 42, [0.9, 1.7], P);
    s += L(t.minor + t.major, { tone: "lo" });
    const a = [0.4, 1.9, 3.6, 5.2][i];
    s += L(k.lineOnTop([x - Math.cos(a) * 1.6, y - Math.sin(a) * 1.6], [x + Math.cos(a) * 4, y + Math.sin(a) * 4], 42, P), { tone: "hi" });
  });
  s += L(k.lineOnTop([TCX - 16, 157], [TCX + 16, 157], 38, P), { tone: "lo" });
  // the acknowledgement slip leaving through the front slot
  const y = 186;
  s += fillPoly([[TCX - 9, y, 31], [TCX + 9, y, 31], [TCX + 9, y, 33.6], [TCX - 9, y, 33.6]], 0) + L(poly([[TCX - 9, y, 31], [TCX + 9, y, 31], [TCX + 9, y, 33.6], [TCX - 9, y, 33.6]], true), { tone: "mid" });
  s += wrap("nk-paper", live("ack", box([TCX - 6, y, 31.8], [12, 0, 0], [0, 9, -5], [0, 0.3, 0.6], "hi", "none") + `<path class="nk-ink" d="${poly([[TCX - 4, y + 3, 30.9], [TCX + 4, y + 3, 30.9]])}${poly([[TCX - 4, y + 5.6, 29.4], [TCX + 1, y + 5.6, 29.4]])}"/>`));
  return card("tcp-ip", s);
}
// the siding where packets that came too early wait for the missing one
function siding() {
  const y = 198, x0 = 196, x1 = 312;
  let s = slab({ x: x0, y, w: x1 - x0, d: 20, r: 1 }, 0, 2.6, "mid", 2);
  s += slab({ x: x0 + 3, y: y + 2.6, w: x1 - x0 - 6, d: 2, r: 0.4 }, 2.6, 2, "mid", 1) + slab({ x: x0 + 3, y: y + 15.4, w: x1 - x0 - 6, d: 2, r: 0.4 }, 2.6, 2, "mid", 1);
  s += slab({ x: x0 + 2, y: y + 1.6, w: 3, d: 17, r: 0.6 }, 2.6, 10, "hi", 2);
  // the empty place of the missing packet, then the ones that follow
  s += L(k.planOutline({ x: x0 + 10, y: y + 3.4, w: 18, d: 13.4, r: 1 }, 4.6, P, 2), { tone: "hi", dashed: true });
  for (const i of [1, 2, 3]) {
    const x = x0 + 10 + i * 24;
    s += slab({ x, y: y + 1.6, w: 19, d: 17, r: 1 }, 4.6, 2.6, "mid", 2) + packet(x + 1.6, y + 3.6, 7.2, 15.6, 13, 7);
  }
  return card("tcp-ip", s);
}

// ---------- socket bin ----------
function bin() {
  const { x, y, w, d } = BIN, t = 3;
  let s = slab({ x: x - 2, y: y - 2, w: w + 4, d: d + 4, r: 1.4 }, 0, 3, "mid", 2);
  s += slab({ x, y, w, d: t, r: 0.3 }, 3, BIN_H - 3, "hi", 1);
  s += slab({ x, y: y + t, w: t, d: d - t, r: 0.3 }, 3, BIN_H - 3, "hi", 1);
  // level marks on the inner back wall
  const m = [];
  for (let i = 1; i < 12; i++) m.push(poly([[x + w, y + t, 3 + i * 3], [x + w - (i % 3 ? 4 : 8), y + t, 3 + i * 3]]));
  s += L(m.join(""), { tone: "lo" });
  // the bytes, in order
  const blocks = [];
  const c = 3, bw = (w - t * 2) / c, bd = (d - t * 2) / c, bh = 8.4;
  const top = [[3, 3, 2], [3, 2, 2], [2, 2, 2]];
  for (let i = 0; i < c; i++) for (let j = 0; j < c; j++) for (let l = 0; l < top[j][i]; l++) blocks.push([depth(i * 10, j * 10, l * 0.1), slab({ x: x + t + i * bw + 0.5, y: y + t + j * bd + 0.5, w: bw - 1, d: bd - 1, r: 0.5 }, 3 + l * bh, bh - 0.3, "hi", 1)]);
  s += wrap("nk-load", byDepth(blocks));
  // low near walls, so the content stays in view
  s += slab({ x: x + w - t, y: y + t, w: t, d: d - t * 2, r: 0.3 }, 3, 9, "hi", 1);
  s += slab({ x, y: y + d - t, w, d: t, r: 0.3 }, 3, 9, "hi", 1);
  s += L(poly([[x, y + d, 7.5], [x + w, y + d, 7.5]]), { tone: "lo" });
  // the gauge post on the near corner: the room left, which TCP announces
  const px = x + 3, py = y + d + 5;
  s += slab({ x: px - 4, y: py - 3, w: 10, d: 7, r: 1 }, 0, 3, "mid", 2) + slab({ x: px - 2, y: py - 1, w: 6, d: 2.6, r: 0.3 }, 3, 37, "hi", 1);
  const ticks = [];
  for (let i = 0; i <= 16; i++) ticks.push(poly([[px - 2, py + 1.6, 5 + i * 2.1], [px - 2 + (i % 4 ? 2 : 3.6), py + 1.6, 5 + i * 2.1]]));
  s += L(ticks.join(""), { tone: "mid" });
  s += live("level", slab({ x: px - 4, y: py - 2, w: 10, d: 5, r: 0.8 }, 21, 3.4, "hi", 2));
  return card("socket-buffer", s);
}
// lane 2 pours into the bin through a lip
const lip = () => slab({ x: BIN.x + BIN.w + 1, y: LANE2.y + 1, w: 7, d: LANE2.d - 2, r: 0.6 }, LZ2 + 1, 4, "mid", 1);

// ---------- user space ----------
function screen() {
  const x0 = 27, x1 = 83, y = 124, z = VZ;
  let s = slab({ x: 48, y: 119, w: 18, d: 12, r: 2 }, z, 2, "mid", 3) + slab({ x: 54, y: 121.4, w: 6, d: 2.6, r: 0.4 }, z + 2, 11, "mid", 1);
  s += slab({ x: x0, y: 121, w: x1 - x0, d: 3.4, r: 0.8 }, z + 11, 34, "hi", 2);
  const f = 124.4, Z = z + 11;
  const q = (a, b, c, d) => poly([[a, f, b], [c, f, b], [c, f, d], [a, f, d]], true);
  s += `<path class="iso-shade" data-shade="0" d="${q(x0 + 2, Z + 2.4, x1 - 2, Z + 32)}"/>` + L(q(x0 + 2, Z + 2.4, x1 - 2, Z + 32), { tone: "mid" });
  s += L(poly([[x0 + 2, f, Z + 27.6], [x1 - 2, f, Z + 27.6]]), { tone: "mid" });
  s += dots([[x0 + 5, f, Z + 29.8], [x0 + 8, f, Z + 29.8], [x0 + 11, f, Z + 29.8]], 0.8, "hi");
  const rows = [[0, 14, 17, 30], [4, 20], [4, 12, 15, 34], [8, 26], [8, 18, 21, 28], [4, 9]];
  s += `<path class="nk-code" d="${rows.map((r, i) => { let o = ""; for (let j = 0; j < r.length; j += 2) o += poly([[x0 + 5 + r[j], f, Z + 24 - i * 3.6], [x0 + 5 + r[j + 1], f, Z + 24 - i * 3.6]]); return o; }).join("")}"/>`;
  // keyboard
  const kb = { x: 38, y: 133, w: 38, d: 12, r: 1.4 };
  s += slab(kb, z, 1.8, "mid", 3) + dots(Array.from({ length: 48 }, (_, i) => [41 + (i % 12) * 2.9, 135.4 + Math.floor(i / 12) * 2.5, z + 1.8]), 0.7, "mid");
  return card("system-call", s);
}
function userTray() {
  const { x, y, w, d } = TRAY, t = 2.4, z = VZ;
  let s = slab({ x, y, w, d, r: 1.2 }, z, 2, "mid", 2) + slab({ x, y, w, d: t, r: 0.2 }, z + 2, 10, "mid", 1) + slab({ x, y: y + t, w: t, d: d - t, r: 0.2 }, z + 2, 10, "mid", 1);
  const bw = (w - t * 2) / 2, bd = (d - t * 2) / 3;
  const b = [];
  for (let i = 0; i < 2; i++) for (let j = 0; j < 3; j++) if (!(j === 2 && i === 1)) b.push([depth(i * 10, j * 10), slab({ x: x + t + i * bw + 0.8, y: y + t + j * bd + 0.6, w: bw - 1.6, d: bd - 1.2, r: 0.5 }, z + 2, 8, "hi", 1)]);
  s += wrap("nk-load", byDepth(b));
  s += slab({ x: x + w - t, y: y + t, w: t, d: d - t * 2, r: 0.2 }, z + 2, 5, "mid", 1) + slab({ x, y: y + d - t, w, d: t, r: 0.2 }, z + 2, 5, "mid", 1);
  return card("system-call", s);
}
const CY = 166; // the copy beam
const CZ = 49;
function portalBack() {
  // the low wall between the two worlds, and the far post of the hatch
  return card("system-call", slab({ x: 106, y: 108, w: 4, d: 26, r: 0.6 }, 0, 12, "mid", 1) + slab({ x: 104.5, y: 134, w: 7, d: 6, r: 0.8 }, 0, CZ + 5, "mid", 2));
}
function portalFront() {
  // the carriage hangs under the beam and carries one copy at a time
  let c = cyl(CX, CY, 1.5, CZ - 9, 9, "mid", 12, "none");
  c = wrap("nk-load", slab({ x: CX - 7, y: CY - 7, w: 14, d: 14, r: 0.5 }, CZ - 19, 7.6, "hi", 1)) + slab({ x: CX - 8, y: CY - 8, w: 16, d: 16, r: 1.4 }, CZ - 11.4, 2.4, "hi", 3) + c;
  let s = live("copyhang", c);
  s += slab({ x: 60, y: CY - 3, w: 98, d: 6, r: 0.8 }, CZ, 4.4, "hi", 2);
  const t = k.sideTicks(62, 156, 4, 5, CY + 3, CZ + 4.4, [1.4, 2.6], P);
  s += L((t.minor ?? "") + (t.major ?? ""), { tone: "lo" });
  s += live("copycar", slab({ x: CX - 7, y: CY + 3, w: 14, d: 2.6, r: 0.8 }, CZ - 2.6, 7.4, "hi", 3) + dots([[CX - 4, CY + 5.6, CZ + 1.4], [CX + 4, CY + 5.6, CZ + 1.4]], 0.9, "hi"));
  s += slab({ x: 104.5, y: 198, w: 7, d: 6, r: 0.8 }, 0, CZ + 5, "mid", 2) + slab({ x: 106, y: 204, w: 4, d: 19, r: 0.6 }, 0, 12, "mid", 1);
  s += slab({ x: 103.5, y: 131, w: 9, d: 76, r: 1.4 }, CZ + 5, 5, "mid", 3, 0.6) + dots([[108, 137, CZ + 10], [108, 201, CZ + 10], [108, CY - 5, CZ + 10], [108, CY + 5, CZ + 10]], 0.7);
  return card("system-call", s);
}
const CX = 144;

// ---------- the bypass: a closed duct from the ring straight to the program ----------
function bypass() {
  const x = 2, w = 17, h = 10;
  const zA = UZ + 1, zB = VZ + 1;
  let s = slab({ x: x - 1.5, y: 80, w: w + 3, d: 5, r: 0.6 }, UZ, h + 3, "hi", 2);
  s += slab({ x, y: 85, w, d: 25, r: 0.2 }, zA, h, "hi", 1);
  s += box([x, 110, zA], [w, 0, 0], [0, 62, zB - zA], [0, 0, h], "hi");
  const zAt = (y) => zA + (zB - zA) * ((y - 110) / 62);
  for (const y of [110, 152]) s += box([x - 1.4, y, zAt(y) - 1], [w + 2.8, 0, 0], [0, 3.4, ((zB - zA) / 62) * 3.4], [0, 0, h + 2.4], "hi");
  // gate valve and handwheel
  const v = [x + w / 2, 97];
  s += slab({ x: v[0] - 5, y: v[1] - 5, w: 10, d: 10, r: 1.2 }, zA + h, 4, "mid", 2) + cyl(...v, 1.3, zA + h + 4, 5, "mid", 12, "none") + cyl(...v, 7, zA + h + 9, 1.8, "hi", 32);
  const Zv = zA + h + 10.8;
  s += hole({ x: v[0] - 4.8, y: v[1] - 4.8, w: 9.6, d: 9.6, r: 4.8 }, Zv, 6) + L([0.3, 0.3 + 2.094, 0.3 + 4.189].map((a) => k.lineOnTop(v, [v[0] + 4.8 * Math.cos(a), v[1] + 4.8 * Math.sin(a)], Zv, P)).join(""), { tone: "hi" });
  s += slab({ x, y: 172, w, d: 12, r: 0.2 }, zB, h, "hi", 1) + slab({ x: x - 1.5, y: 184, w: w + 3, d: 4, r: 0.6 }, VZ, h + 3, "hi", 2);
  const m = [x + 2.4, x + w - 2.4], f = 188;
  s += fillPoly([[m[0], f, VZ + 2.6], [m[1], f, VZ + 2.6], [m[1], f, VZ + 9.6], [m[0], f, VZ + 9.6]], 0) + L(poly([[m[0], f, VZ + 2.6], [m[1], f, VZ + 2.6], [m[1], f, VZ + 9.6], [m[0], f, VZ + 9.6]], true), { tone: "mid" });
  return card("kernel-bypass", s);
}

// ---------- assembly, back to front ----------
const upper = [
  bell(), knife(), magazine(), carousel(),
  gantryBack(), dispenser(), groBack(),
  lane(106, 304, LANE1, UZ, LZ1), corner(38, UZ, LZ1),
  buffer(121, 42.4, LZ1), skb(123.4, 43, LZ1 + 3),
];
// the tray on the lane: card first (it stands behind the bytes), so rebuild them in order
const wagon = (x, liveCard) => {
  const plan = { x, y: 42.4, w: TW, d: TD, r: 1 };
  const base = card("packet-buffers", slab(plan, LZ1, 3, "mid", 2) + hole(k.insetPlan(plan, 1.4), LZ1 + 3, 1));
  const c = skb(x + 2, 43.6, LZ1 + 3);
  return base + (liveCard ? live("skb", c) : c) + card("packet-buffers", packet(x + 2.4, 46, LZ1 + 3, 13.2, 13, 7));
};
upper.splice(-2, 2, buffer(124, 42.4, LZ1), wagon(167, true), wagon(188.6, false), groTrain(), groComb(), nearRail(106, 304, LANE1, LZ1), gantryFront(), motor(), rateGauge(PRX, 0.5, "rate1"), rateGauge(PRX2, 2.9, "rate2"));

const lower = [
  lowDecks(), ramp(), corner(146, 0, LZ2),
  ipBack(), tcpBack(), lane(190, 304, LANE2, 0, LZ2), bigPacket(), nearRail(190, 304, LANE2, LZ2),
  portalBack(), bin(), lip(), tcpLock(), ipFront(), siding(),
];
const body = [decks(), ...upper, userDeck(), bypass(), screen(), userTray(), ...lower, portalFront()];

// ---------- paths for each step ----------
const yl = 52;
const PATHS = {
  n19: [[15, 13, UZ + 26], [38, 8, UZ + 7], [60, 8, UZ + 5], [GX, NY, BZ + 9], [GX, 52, BZ + 5], [91, 52, BZ + 5], [91, 52, TZ + 8], [91, 52, BZ - 4], [108, 52, LZ1 + 14], [133, 52, LZ1 + 10]],
  n20: [[91, 52, TZ + 8], [133, 52, LZ1 + 10], [176, 52, LZ1 + 10], [175, 24, UZ + 28], [176, 44, LZ1 + 22], [176, 52, LZ1 + 10], [197, 52, LZ1 + 10]],
  n21: [[197, 52, LZ1 + 10], [G0 + 4, 52, LZ1 + 12], [G0 + GP * 4.6, 52, LZ1 + 12], [G0 + GP * 4.4, 44, LZ1 + 22], [RX + 14, 52, LZ1 + 2]],
  n22: [[RX + 14, 56, LZ1 + 2], [RX + 13, 70, LZ1 + 2], [RX + 13, 148, LZ2 + 2], [RX + 13, 160, LZ2 + 2], [BIG.x + 44, 160, LZ2 + 13], [BIG.x, 160, LZ2 + 13], [TCX + 16, 160, LZ2 + 13], [TCX + 7, 168, 42], [TCX - 7, 168, 42], [TCX - 7, 146, 42], [TCX + 7, 146, 42]],
  n23: [[TCX - 16, 160, 20], [BIN.x + BIN.w - 8, 160, LZ2 + 8], [BIN.x + 40, 160, 20], [BIN.x + 14, 170, 28], [BIN.x + 3, 196, 24], [BIN.x + 3, 196, 38], [TCX - 6, 186, 32], [TCX, 192, 28]],
  n24: [[144, CY, 34], [144, CY, CZ + 4], [108, CY, CZ + 4], [74, CY, CZ + 4], [74, CY, VZ + 10], [52, 184, VZ + 10]],
};
const READOUT = {
  n19: "≤ 64 paquets par passage",
  n20: "sk_buff ≈ 256 o · 0 copie",
  n21: "45 × 1 448 o → 1 paquet ≤ 64 Kio",
  n22: "2 adresses + 2 ports",
  n23: "≈ 128 Kio → plusieurs Mio",
  n24: "recv · 1 copie par un cœur",
};

J.write({
  file: "stack",
  fig: "Fig 5",
  title: "Dans le noyau",
  label:
    "Le chemin d'un paquet dans le noyau, dessiné comme une machine de tri à deux étages. En haut, de gauche à droite : l'anneau de réception, un carrousel de bacs, avec sa sonnette d'alarme et son interrupteur ouvert ; le pilote, son moteur et sa réserve de bacs vides ; le portique NAPI et son cadran de 64 graduations ; un convoyeur où chaque bac reçoit une fiche sk_buff ; le peigne GRO qui attelle cinq paquets en un seul, et un compteur de paquets. Une rampe descend vers l'étage du bas : le portique IP et sa herse, le verrou TCP et ses quatre molettes, la voie d'attente des paquets arrivés trop tôt, puis le bac du socket et sa jauge. De l'autre côté d'un vide, l'îlot du programme : son écran, son propre bac rempli par un chariot de copie, et un conduit fermé qui vient tout droit de l'anneau.",
  caption:
    "Le chemin du noyau vu comme une machine de tri. En haut, l'anneau de tampons, la tournée NAPI, la fiche sk_buff posée sur chaque bac et l'attelage GRO ; en bas, le contrôle IP, le verrou TCP à quatre valeurs et le bac du socket. L'îlot de gauche est le programme : un seul chariot y copie les octets, et le conduit qui part de l'anneau montre le raccourci sans noyau. C'est une image : cinq paquets attelés en représentent jusqu'à 45.",
  body,
  paths: PATHS,
  readouts: READOUT,
  holds: { n19: 1.2, n24: 1.4 },
  anchors: {
    "msi-x": [15, 13, UZ + 14],
    driver: [137, 13, UZ + 30],
    "rx-ring": [RC[0], RC[1], TZ + 9],
    napi: [GX, NY, BZ + 10],
    "packet-buffers": [133, 53, LZ1 + 10],
    "sk-buff": [176, 44, LZ1 + 22],
    gro: [G0 + GP * 2, 52, UZ + 43],
    "packet-rate": [PRX2, 95, PRZ],
    "tcp-ip": [TCX, 157, 40],
    "socket-buffer": [BIN.x + BIN.w - 2, BIN.y + 1, BIN_H],
    "system-call": [108, 164, CZ + 10],
    "kernel-bypass": [10.5, 97, UZ + 22],
  },
  extraCss: `
.hwf-figure .nk-user .iso-top{fill:#4a4e5b}
.hwf-figure .nk-load .iso-top{fill:#6d7382}.hwf-figure .nk-load .iso-shade[data-shade="3"]{fill:#565b69}.hwf-figure .nk-load .iso-shade[data-shade="0"]{fill:#363a44}
.hwf-figure .nk-paper .iso-top{fill:#e2e5ee}.hwf-figure .nk-paper .iso-shade[data-shade="3"]{fill:#aeb3c1}.hwf-figure .nk-paper .iso-shade[data-shade="0"]{fill:#7c8191}
.hwf-figure .hwf-card[data-on] .nk-load .iso-top{fill:#52a8c4}.hwf-figure .hwf-card[data-on] .nk-load .iso-shade[data-shade="3"]{fill:#35819a}.hwf-figure .hwf-card[data-on] .nk-load .iso-shade[data-shade="0"]{fill:#235a6d}
.hwf-figure .hwf-card[data-on] .nk-paper .iso-top{fill:#f2fcff}.hwf-figure .hwf-card[data-on] .nk-paper .iso-shade[data-shade="3"]{fill:#b9ecfb}.hwf-figure .hwf-card[data-on] .nk-paper .iso-shade[data-shade="0"]{fill:#7fc3d8}
.nk-ink{fill:none;stroke:#3a3f4c;stroke-width:.8px;stroke-linecap:round}
.nk-code{fill:none;stroke:var(--anatomy-mid);stroke-width:1.3px;stroke-linecap:round}
.hwf-figure .hwf-card[data-on] .nk-code{stroke:var(--anatomy-lit)}
.nk-hand{stroke-width:1.3px!important}
`,
  extraLive: `
const part = (n) => svg.querySelector('[data-live="' + n + '"]');
const O = iso([0, 0, 0], P);
const shift = (el, v) => { if (!el) return; const q = iso(v, P); el.setAttribute("transform", "translate(" + (q[0] - O[0]).toFixed(2) + " " + (q[1] - O[1]).toFixed(2) + ")"); };
const soft = (t) => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); };
const hand = part("hand"), skb = part("skb"), hang = part("copyhang"), car = part("copycar"), level = part("level"), rate = part("rate2"), ack = part("ack");
const pins = [1, 2, 3, 4].map((i) => part("pin" + i));
const rateAt = (a) => { rate.setAttribute("d", pathOf([[${PRX2} - Math.cos(a) * 2.4, 95.2, ${PRZ} - Math.sin(a) * 2.4], [${PRX2} + Math.cos(a) * 9.4, 95.2, ${PRZ} + Math.sin(a) * 9.4]].map((p) => iso(p, P)))); };
function phaseShow(index) {
  shift(hand, [0, 0, 0]); shift(skb, [0, 0, 0]); shift(hang, [0, 0, 0]); shift(car, [0, 0, 0]); shift(level, [0, 0, 0]); shift(ack, [0, 0, 0]);
  pins.forEach((p) => shift(p, [0, 0, 0]));
  rateAt(2.9);
}
// each motion starts and ends at the pose of the still drawing
function phaseFrame({ index, d, total, calm, after }) {
  if (calm) return;
  const t = Math.min(1, d / total);
  const bump = (a, b) => { const q = (t - a) / (b - a); return q <= 0 || q >= 1 ? 0 : soft(q < 0.5 ? q * 2 : 2 - q * 2); };
  if (index === 0) shift(hand, [0, 0, -4.5 * bump(0.55, 0.9)]);
  if (index === 1) shift(skb, [0, 0, 13 * bump(0.25, 0.95)]);
  if (index === 2) { pins.forEach((p, i) => shift(p, [0, 0, -4 * bump(0.12 + i * 0.12, 0.36 + i * 0.12)])); rateAt(0.5 + 2.4 * soft(t * 1.3)); }
  if (index === 3) shift(ack, [0, 0, 0]);
  if (index === 4) shift(level, [0, 0, 8 * bump(0.2, 1)]);
  if (index === 5) { const x = -68 * soft((t - 0.12) / 0.45) * (after > 0 ? 1 - soft(after / 1.2) : 1); shift(hang, [x, 0, 0]); shift(car, [x, 0, 0]); }
}
`,
  en: {
    title: "Inside the kernel",
    readouts: {
      n19: "≤ 64 packets per pass",
      n20: "sk_buff ≈ 256 B · 0 copies",
      n21: "45 × 1,448 B → 1 packet ≤ 64 KiB",
      n22: "2 addresses + 2 ports",
      n23: "≈ 128 KiB → several MiB",
      n24: "recv · 1 copy by a core",
    },
    label:
      "The path of a packet inside the kernel, drawn as a sorting machine on two decks. On the upper deck, left to right: the receive ring, a carousel of trays, with its alarm bell and its open switch; the driver, its motor and its stock of empty trays; the NAPI gantry and its 64-tick dial; a conveyor where each tray gets an sk_buff card; the GRO comb that couples five packets into one, and a packet counter. A ramp goes down to the lower deck: the IP gate and its portcullis, the TCP lock and its four code wheels, the siding for packets that came too early, then the socket bin and its gauge. Across a gap, the program's island: its screen, its own tray filled by a copy carriage, and a closed duct that comes straight from the ring.",
    caption:
      "The kernel path seen as a sorting machine. On the upper deck, the ring of buffers, the NAPI round, the sk_buff card set on each tray and the GRO coupling; on the lower one, the IP check, the TCP lock with its four values and the socket bin. The island on the left is the program: a single carriage copies the bytes into it, and the duct from the ring shows the shortcut without the kernel. It is an image: five coupled packets stand for up to 45.",
  },
});
