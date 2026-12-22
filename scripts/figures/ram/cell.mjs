// Phase « Jusqu'à la cellule » (r21–r25) of the RAM page journey, drawn with the anatomy
// skill, framed by ../journey.mjs.
// The object: a cross-section model of a DRAM array on a plinth, cut along the bitline
// through the middle of a row of cells. From right to left on the cut face: the sense
// amplifiers, four finished cells (buried wordlines in the silicon, contacts, landing pads,
// tall cylinder capacitors held by two lattices, cut open to show cup, dielectric and core),
// the same capacitors being made (holes in the mould: lined, empty, half etched), then the bare
// silicon with its active areas. In front, the wordline drivers and the refresh counter.
// Beside the block, the whole chip with a mark where the block comes from.
// Scale: 1 unit ≈ 1.25 nm across (cell pitch ≈ 45 nm); the capacitors are shortened ≈ 4–5 times.
import { journey } from "../journey.mjs";

// ---------- world ----------
const WP = 24; // wordline pitch
const XB = -80, YR = -88, YL = 262; // block: x in [XB, 0], cut face at x = 0
const SUBZ = -60; // plinth top
const ARR_R = -22, MOLD_R = 121, MOLD_L = 192;
const SLAB = [37, 40];
const LAT = [[116, 120], [198, 202]]; // the two support lattices
const CZ0 = 40, CZ1 = 206; // capacitors
const R = 13, RI = 10.6, RC = 5.2; // cup, inner wall, core
const ROWS = [0, -31, -62];
const BLX = [-12, -43, -74]; // bitlines, beside the rows
const CAPS = [-6, 30, 66, 102]; // finished capacitors of the cut row
const TARGET = 30, WL_T = 1; // the cell of the story and its wordline (y = 24)
const PLX = { x: -94, y: -102, w: 154, d: 462, r: 5 };
const DIE = { x: -62, y: 284, w: 104, d: 62, r: 0.8 };
const DRVX = [20, 46], DRVZ = -44;
const TOPZ = 214;

const J = await journey({
  page: "ram",
  phase: "cell",
  fit: [
    [PLX.x, PLX.y, -72], [PLX.x + PLX.w, PLX.y, -72], [PLX.x, PLX.y + PLX.d, -72], [PLX.x + PLX.w, PLX.y + PLX.d, -72],
    [XB, ARR_R, TOPZ], [XB, MOLD_L, LAT[1][1]], [0, ARR_R, CZ1],
  ],
  azimuth: 36,
  elevation: 26,
  height: 600,
  pad: 12,
});
const { k, P, at, S, L, D, poly, card } = J;
const dep = (x, y, z = 0) => k.depthOf([x, y, z], P);
const [VX, VY] = k.towardViewer(P);

// ---------- helpers ----------
const box = (x0, y0, x1, y1, z0, z1) => ({ x0, y0, x1, y1, z0, z1 });
const slab = (b, tone = "mid", { crease = "lo", r = 0.2, inner = "", className } = {}) =>
  S(k.slabOf({ x: b.x0, y: b.y0, w: b.x1 - b.x0, d: b.y1 - b.y0, r }, b.z0, b.z1 - b.z0, P, r > 0.5 ? 4 : 1), { tone, crease, inner, className });
const onX = (X, y0, y1, z0, z1) => poly([[X, y0, z0], [X, y1, z0], [X, y1, z1], [X, y0, z1]], true);
const onY = (Y, x0, x1, z0, z1) => poly([[x0, Y, z0], [x1, Y, z0], [x1, Y, z1], [x0, Y, z1]], true);
const onZ = (Z, x0, x1, y0, y1) => poly([[x0, y0, Z], [x1, y0, Z], [x1, y1, Z], [x0, y1, Z]], true);
const area = (cls, d) => `<path class="cel-${cls}" d="${d}"/>`;
// a smooth curved strip: m = share of the dark ink
const strip = (d, m) => `<path class="cel-g" style="--m:${Math.round(m * 100)}%" d="${d}"/>`;

// boxes ordered by separating planes (no part of the scene interpenetrates)
function paint(items) {
  const left = items.map((it) => ({ ...it, key: dep((it.box.x0 + it.box.x1) / 2, (it.box.y0 + it.box.y1) / 2, (it.box.z0 + it.box.z1) / 2) }));
  const e = 1e-6, out = [];
  const behind = (a, b) => a.x1 <= b.x0 + e || a.y1 <= b.y0 + e || a.z1 <= b.z0 + e;
  while (left.length) {
    const free = left.filter((a) => left.every((b) => a === b || behind(a.box, b.box) || !behind(b.box, a.box)));
    const pick = (free.length ? free : left).reduce((m, i) => (i.key < m.key ? i : m));
    out.push(pick.svg);
    left.splice(left.indexOf(pick), 1);
  }
  return out.join("");
}

// a standing cylinder, softly shaded
function rod(cx, cy, r, z0, z1, { tone = "mid", hole = 0, steps = 20 } = {}) {
  const a0 = Math.atan2(VY, VX) - Math.PI / 2;
  const out = [];
  const p = (a, z, q = r) => [cx + q * Math.cos(a), cy + q * Math.sin(a), z];
  for (let i = 0; i < steps; i++) {
    const a = a0 + (i / steps) * Math.PI, b = a0 + ((i + 1) / steps) * Math.PI, t = (i + 0.5) / steps;
    // light from the left: a bright band at a third, the right side in shade
    out.push(strip(poly([p(a, z0), p(b, z0), p(b, z1), p(a, z1)], true), Math.min(1, 0.08 + Math.abs(t - 0.68) * 1.35)));
  }
  const edge = k.pathOf([at(p(a0, z1)), at(p(a0, z0))]) + k.pathOf(Array.from({ length: 13 }, (_, i) => at(p(a0 + (i / 12) * Math.PI, z0)))) + k.pathOf([at(p(a0 + Math.PI, z0)), at(p(a0 + Math.PI, z1))]);
  out.push(area("top", k.ring(cx, cy, r, z1, P, 32)));
  if (hole) out.push(area("deep", k.ring(cx, cy, hole, z1, P, 28)), L(k.ring(cx, cy, hole, z1, P, 28), { tone: "lo" }));
  out.push(L(k.ring(cx, cy, r, z1, P, 32), { tone }), `<path class="iso-line iso-edge" data-tone="${tone}" d="${edge}"/>`);
  return out.join("");
}

// the inside of a half cylinder seen through a cut: plane +x (axis "x") or +y (axis "y")
let clips = 0;
function hollow(axis, c, plane, r, z0, z1, { dark = 0 } = {}) {
  const p = (f, z) => (axis === "x" ? [plane - r * Math.cos(f), c + r * Math.sin(f), z] : [c + r * Math.sin(f), plane - r * Math.cos(f), z]);
  const H = Math.PI / 2, n = 16;
  const arc = Array.from({ length: 21 }, (_, i) => p(-H + (i / 20) * Math.PI, z1));
  const id = `cel-clip-${++clips}`;
  const mouth = poly([p(-H, z0), ...arc, p(H, z0)], true);
  const out = [area("floor", mouth)];
  for (let i = 0; i < n; i++) {
    const a = -H + (i / n) * Math.PI, b = -H + ((i + 1) / n) * Math.PI, m = (a + b) / 2;
    const facing = axis === "x" ? Math.cos(m) * VX - Math.sin(m) * VY : -Math.sin(m) * VX + Math.cos(m) * VY;
    if (facing <= 0) continue;
    const s = Math.sin(m) * (axis === "x" ? 1 : -1);
    out.push(strip(poly([p(a, z0), p(b, z0), p(b, z1), p(a, z1)], true), Math.min(1, 0.62 + dark + s * 0.38)));
  }
  return `<clipPath id="${id}"><path d="${mouth}"/></clipPath><g clip-path="url(#${id})">${out.join("")}</g>` + L(poly(arc), { tone: "mid" });
}

// ---------- plinth ----------
function plinth() {
  const front = PLX.x + PLX.w, left = PLX.y + PLX.d;
  const inner = L(k.sideSeam(PLX, -63, P, 4), { tone: "lo" });
  const marks = k.topTicks(YR, YL, WP / 2, 6, front - 1.5, SUBZ, [-3, -6], P, "y");
  return (
    S(k.slabOf(PLX, -72, 12, P, 4, 0.8), { tone: "hi", crease: "lo", halo: true, inner }) +
    L(marks.minor, { tone: "lo" }) + L(marks.major, { tone: "mid" }) +
    [[front - 6, PLX.y + 7], [front - 6, left - 7], [PLX.x + 7, left - 7]].map(([x, y]) => area("deep", k.ring(x, y, 2.6, SUBZ, P, 20)) + L(k.ring(x, y, 2.6, SUBZ, P, 20) + poly([[x - 1.6, y, SUBZ], [x + 1.6, y, SUBZ]]), { tone: "mid" })).join("")
  );
}

// ---------- silicon: substrate, trenches, buried wordlines in section ----------
const WLS = Array.from({ length: 12 }, (_, i) => i - 1); // y = 24 i, from -24 to 240
const isPass = (i) => ((i % 3) + 3) % 3 === 2;
const ACT = [0, 1, 2, 3].map((n) => ({ n, c: 72 * n + 12 }));
const wlIds = (i) => (i === WL_T ? "wordline access-transistor cell" : i === 0 || i === 3 ? "rowhammer wordline" : "wordline");
function silicon() {
  const out = [];
  out.push(slab(box(XB, YR, 0, YL, SUBZ, 0), "hi", { crease: "mid" }));
  // the +x cut face: well boundary, isolation trenches, junctions, wordlines
  out.push(area("sil", onX(0, YR, YL, -50, 0)), area("well", onX(0, YR, YL, SUBZ, -50)), L(poly([[0, YR, -50], [0, YL, -50], [XB, YL, -50]]), { tone: "lo" }));
  for (const i of WLS.filter(isPass)) {
    const y = i * WP;
    if (y < -20) continue;
    const y0 = y - 6, y1 = Math.min(y + 6, YL);
    out.push(area("oxide", poly([[0, y0 + 1.6, -46], [0, y1 - 1.6, -46], [0, y1, 0], [0, y0, 0]], true)), L(poly([[0, y0, 0], [0, y0 + 1.6, -46], [0, y1 - 1.6, -46], [0, y1, 0]]), { tone: "mid" }));
  }
  out.push(area("oxide", onX(0, -34, -18, -46, 0)), L(poly([[0, -34, 0], [0, -34, -46], [0, -18, -46], [0, -18, 0]]), { tone: "mid" }));
  for (const { n, c } of ACT) {
    // bitline junction in the middle, storage junctions on both sides
    const j = (a, b, z) => poly([[0, a, 0], [0, a + 0.6, z + 2], [0, a + 3, z], [0, b - 3, z], [0, b - 0.6, z + 2], [0, b, 0]], true);
    const bj = j(c - 8, c + 8, -9);
    out.push(card(n === 0 ? "access-transistor cell" : "bitline", area("junction", bj) + L(bj, { tone: "mid" })));
    for (const s of [-1, 1]) {
      const y = c + 24 * s, sj = j(y - 7.6, y + 5.4 + (s < 0 ? 2.2 : 0), -12);
      const ids = y === 36 ? "access-transistor cell leakage" : y === -12 || y === 60 ? "leakage rowhammer" : "leakage";
      out.push(card(ids, area("junction", sj) + L(sj, { tone: "mid" })));
    }
  }
  for (const i of WLS) {
    const y = i * WP;
    const trench = poly([[0, y - 5, 0], [0, y - 5, -31], [0, y - 3, -36], [0, y + 3, -36], [0, y + 5, -31], [0, y + 5, 0]], true);
    const metal = poly([[0, y - 3.7, -15], [0, y - 3.7, -30.4], [0, y - 2.2, -34], [0, y + 2.2, -34], [0, y + 3.7, -30.4], [0, y + 3.7, -15]], true);
    out.push(card(wlIds(i), area("nitride", trench) + L(trench, { tone: "mid" }) + area("metal", metal) + L(metal, { tone: "hi" }), ` data-wli="${i}"`));
  }
  // the channel under the open gate: a U round the buried wordline
  const y = WL_T * WP;
  out.push(card("access-transistor cell", `<path class="cel-channel" d="${poly([[0, y - 7, -9], [0, y - 7, -32], [0, y - 4, -38.5], [0, y + 4, -38.5], [0, y + 7, -32], [0, y + 7, -12]])}"/>`));
  // leaks: charge seeping from the storage junctions into the silicon
  for (const [n, [ly, gap]] of [[36, 0], [-12, 0], [180, 0], [108, 0]].entries()) {
    const d = [0, 1, 2].map((q) => poly([[0, ly - 2 + q * 2.6, -14], [0, ly - 2 + q * 2.6 + (q - 1) * 1.5, -26 - (q % 2) * 5]])).join("");
    out.push(card("leakage", L(d, { tone: "mid" }) + `<g data-leak="${n}">${D([0, 1, 2].map((q) => at([0, ly - 2 + q * 2.6 + (q - 1) * 1.5, -28 - (q % 2) * 5])), { size: 1, tone: "hi" })}</g>`));
  }
  // the bare silicon on the left: isolation field, active islands, wordlines running back under nitride
  out.push(area("oxide", onZ(0, XB, 0, MOLD_L, YL)));
  for (const x of ROWS) {
    const isl = onZ(0, Math.max(x - 9, XB), Math.min(x + 9, 0), 196, 260);
    out.push(area("active", isl), L(isl, { tone: "mid" }));
  }
  for (const i of [8, 9, 10]) {
    const wy = i * WP, d = onZ(0, XB, 0, Math.max(MOLD_L, wy - 5), wy + 5);
    out.push(area("nitride", d), L(d, { tone: "mid" }), L(poly([[XB, wy - 1.8, 0], [0, wy - 1.8, 0]]) + poly([[XB, wy + 1.8, 0], [0, wy + 1.8, 0]]), { tone: "lo" }));
  }
  return out.join("");
}

// ---------- contacts, landing pads, bitlines ----------
const contacts = (y, x, ids) => {
  // storage contact standing on the junction, then its pad shifted under the capacitor
  const s = [36, 108, 180, 252].includes(y) ? -1 : 1, cap = y + 6 * s;
  const cut = x === 0, x1 = cut ? 0 : x + 4.5;
  return [
    { box: box(x - 4.5, y - 4.5, x1, y + 4.5, 0, 31), svg: card(ids, slab(box(x - 4.5, y - 4.5, x1, y + 4.5, 0, 31), cut ? "hi" : "mid")) },
    { box: box(x - 6, Math.min(cap - 7, y - 5), x1 + (cut ? 0 : 1.5), Math.max(cap + 7, y + 5), 31, 37), svg: card(ids, slab(box(x - 6, Math.min(cap - 7, y - 5), x1 + (cut ? 0 : 1.5), Math.max(cap + 7, y + 5), 31, 37), cut ? "hi" : "mid")) },
  ];
};
const storageIds = (y, x) => (x !== 0 ? "none" : y === 36 ? "cell" : y === -12 || y === 60 ? "rowhammer" : "none");
function bitlinePart(y0, y1, ys) {
  const items = [];
  for (const [r, x] of ROWS.entries()) {
    for (const y of ys) items.push(...contacts(y, x, storageIds(y, x)));
    for (const { n, c } of ACT) {
      if (c < y0 || c > y1) continue;
      // bitline contact: from the shared junction to the bitline beside the row
      const b = box(BLX[r] - 3, c - 4, r ? x + 4 : 0, c + 4, 0, 10);
      items.push({ box: b, svg: card(n === 0 && !r ? "cell bitline" : "bitline", slab(b, r ? "mid" : "hi")) });
    }
    const b = box(BLX[r] - 4, y0, BLX[r] + 4, y1, 10, 22);
    if (b.x0 < XB) b.x0 = XB;
    items.push({ box: b, svg: card(r ? "bitline" : "bitline sense-amplifier", slab(b, "hi", { inner: area("bl", onX(b.x1, y0, y1, 10, 22)) })) });
  }
  return paint(items);
}

// ---------- sense amplifiers: two cross-coupled inverters per bitline ----------
function senseAmp() {
  const items = [];
  const put = (b, tone, ids = "sense-amplifier", opt) => items.push({ box: b, svg: card(ids, slab(b, tone, opt)) });
  const floor = [];
  for (const [n, X] of [[0, 0], [1, -40]]) {
    for (const [a, b] of [[-82, -65], [-60, -43]]) {
      const d = onZ(0, X - 37, X - 3, a, b);
      floor.push(card("sense-amplifier", area("active", d) + L(d, { tone: "mid" })));
    }
    // two gates, each across both transistors of its inverter
    for (const gx of [-29, -13]) put(box(X + gx - 2, -84, X + gx + 2, -41, 0, 7), "hi");
    // supply rails with their contacts
    for (const [ya, yb] of [[-84, -80], [-45, -41]]) put(box(X - 38, ya, X - 2, yb, 10, 13), "mid");
    // the two output nodes, and the straps that cross them to the opposite gate
    put(box(X - 23.5, -79, X - 18.5, -46, 10, 13), "hi");
    put(box(X - 8, -79, X - 3, -46, 10, 13), "hi");
    put(box(X - 18.4, -73, X - 11, -69, 10, 13), "mid");
    put(box(X - 31, -56, X - 23.6, -52, 10, 13), "mid");
    for (const [cx, cy] of [[-21, -73], [-21, -51], [-5.5, -73], [-5.5, -51], [-13, -71], [-29, -54]]) {
      const cz = cx === -13 || cx === -29 ? 7 : 0;
      put(box(X + cx - 1.6, cy - 1.6, X + cx + 1.6, cy + 1.6, cz, 9.9), "mid", "sense-amplifier", { crease: "none" });
      floor.push("");
    }
  }
  return floor.join("") + paint(items);
}

// ---------- capacitors ----------
const backCaps = [];
for (const [r, x] of ROWS.entries()) if (r) for (let n = 0; n < 5; n++) { const y = -6 + 36 * n + (r === 1 ? 18 : 0); if (y < 110) backCaps.push([x, y]); }
backCaps.sort((a, b) => dep(...a) - dep(...b));
const whole = (z0, z1, end) => backCaps.map(([x, y]) => card("none", rod(x, y, R, z0, z1, { tone: "mid", hole: end ? RI : 0 }), ` data-back="1"`)).join("");
function lattice([z0, z1]) {
  const b = box(XB + 2, ARR_R, 0, MOLD_R, z0, z1);
  // openings of the lattice, where the mould was dissolved out
  const holes = [];
  for (const [x, y] of [[-15.5, 12 - 18], [-15.5, 48], [-15.5, 84 + 36], [-46, 30], [-46, 66 + 36]]) if (y > ARR_R + 6 && y < MOLD_R - 4) holes.push(k.ring(x, y, 3.4, z1, P, 20));
  return slab(b, "hi", { crease: "mid" }) + area("deep", holes.join("")) + L(holes.join(""), { tone: "lo" });
}
// one capacitor cut in half: cup wall, dielectric, core, and the charge on the wall
const CHARGE = [];
function openCap(y, { core = true, ids, clip = CZ1 } = {}) {
  const out = [hollow("x", y, 0, RI, CZ0 + 3, clip)];
  const half = (q, z) => Array.from({ length: 17 }, (_, i) => { const f = -Math.PI / 2 + (i / 16) * Math.PI; return [-q * Math.cos(f), y + q * Math.sin(f), z]; });
  if (clip > LAT[1][1]) { const rim = poly([...half(R, clip), ...half(RI, clip).reverse()], true); out.push(area("cut", rim), L(rim, { tone: "hi" })); }
  // the wall in section: a thin U
  const u = poly([[0, y - R, clip], [0, y - R, CZ0], [0, y + R, CZ0], [0, y + R, clip], [0, y + RI, clip], [0, y + RI, CZ0 + 3], [0, y - RI, CZ0 + 3], [0, y - RI, clip]], true);
  out.push(area("cut", u), `<path class="iso-line iso-edge" data-tone="hi" d="${u}"/>`);
  if (core) {
    const g = RI - 1.7;
    out.push(`<path class="cel-diel" d="${poly([[0, y - g, clip], [0, y - g, CZ0 + 4.7], [0, y + g, CZ0 + 4.7], [0, y + g, clip]])}"/>`);
    out.push(`<path class="cel-charge" data-glow="${y}" d="${onX(0, y - RI, y - RC, CZ0 + 3, clip - 2)}${onX(0, y + RC, y + RI, CZ0 + 3, clip - 2)}"/>`);
    out.push(rod(0, y, RC, CZ0 + 8, CZ1 + 5, { tone: "hi", steps: 16 }));
    const dots = [];
    for (let i = 0; i < 26; i++) for (const s of [-1, 1]) dots.push(at([0, y + s * (RI - 0.6 - ((i * 7) % 3) * 0.7), CZ0 + 9 + i * 6.1 + (s > 0 ? 3 : 0)]));
    out.push(`<g class="cel-electrons" data-charge="${y}">${D(dots, { size: 0.95, tone: "hi" })}</g>`);
    CHARGE.push(y);
  }
  return card(ids, out.join(""), ` data-cap="${y}"`);
}
function capacitors() {
  const out = [];
  out.push(card("none", slab(box(XB, ARR_R, 0, MOLD_L, ...SLAB), "hi", { crease: "mid" })));
  out.push(whole(CZ0, LAT[0][0]), lattice(LAT[0]), whole(LAT[0][1], LAT[1][0]), lattice(LAT[1]), whole(LAT[1][1], CZ1, true));
  // cores of the back rows, joined by the common plate over the last row
  for (const [x, y] of backCaps) if (x > -48) out.push(rod(x, y, RC, CZ1, CZ1 + 5, { tone: "mid", steps: 14 }));
  const plate = box(XB + 2, ARR_R, -48, MOLD_R - 2, LAT[1][1], CZ1 + 9); // rests on the lattice and wraps the last row
  out.push(card("none", slab(plate, "hi", { crease: "mid", r: 1.2 })));
  for (const y of CAPS) out.push(openCap(y, { ids: y === TARGET ? "cell capacitor" : y === 102 ? "capacitor" : "capacitor rowhammer" }));
  return out.join("");
}

// ---------- the mould: the same capacitors being made ----------
const HOLE_EMPTY = 174, HOLE_LINED = 138;
function mould() {
  const top = LAT[1][1];
  const out = [];
  const b = box(XB, MOLD_R, 0, MOLD_L, CZ0, top);
  out.push(slab(b, "hi", { crease: "mid" }));
  out.push(area("ox1", onX(0, MOLD_R, MOLD_L, CZ0, top)));
  // layers: oxide, lattice nitride, oxide, lattice nitride
  for (const [z0, z1] of LAT) {
    out.push(area("nitride", onX(0, MOLD_R, MOLD_L, z0, z1)), area("nitride2", onY(MOLD_L, XB, 0, z0, z1)));
    out.push(L(poly([[0, MOLD_R, z0], [0, MOLD_L, z0], [XB, MOLD_L, z0]]) + (z1 < top ? poly([[0, MOLD_R, z1], [0, MOLD_L, z1], [XB, MOLD_L, z1]]) : ""), { tone: "mid" }));
  }
  // holes on the top, rows behind
  const rings = [[-31, 156], [-62, 138], [-62, 174]];
  for (const [x, y] of rings) out.push(area("deep", k.ring(x, y, R, top, P, 32)), `<path class="cel-lip" d="${k.pathOf(Array.from({ length: 13 }, (_, i) => { const a = Math.atan2(VY, VX) + Math.PI - 1.1 + (i / 12) * 2.2; return at([x + (R - 1.6) * Math.cos(a), y + (R - 1.6) * Math.sin(a), top - 0]); }))}"/>`, L(k.ring(x, y, R, top, P, 32), { tone: "hi" }));
  // cut row: one hole lined with its electrode, one empty; on the side, one half etched
  const rimX = (y) => `<path class="iso-line iso-edge" data-tone="hi" d="${poly([[0, y - R, top], [0, y - R, CZ0], [0, y + R, CZ0], [0, y + R, top]])}"/>`;
  out.push(openCap(HOLE_LINED, { core: false, ids: "none", clip: top }));
  out.push(hollow("x", HOLE_EMPTY, 0, R, CZ0, top, { dark: 0.1 }), rimX(HOLE_EMPTY));
  const hx = -31, hz = 88;
  out.push(hollow("y", hx, MOLD_L, R, hz, top, { dark: 0.1 }), `<path class="iso-line iso-edge" data-tone="hi" d="${poly([[hx - R, MOLD_L, top], [hx - R, MOLD_L, hz], [hx + R, MOLD_L, hz], [hx + R, MOLD_L, top]])}"/>`);
  return card("dram-process", out.join(""));
}

// ---------- in front: wordline drivers and refresh counter ----------
const COUNT = { x0: 14, y0: -84, x1: 50, y1: -42, z1: -34 };
function drivers() {
  const items = [];
  const rail = box(DRVX[0], -36, DRVX[1], 256, SUBZ, DRVZ);
  items.push({ box: rail, svg: card("row-decoder", slab(rail, "hi", { crease: "mid" }) + L(poly([[DRVX[0] + 17, -36, DRVZ], [DRVX[0] + 17, 256, DRVZ]]), { tone: "lo" })) });
  for (const i of WLS) {
    const y = i * WP, odd = Math.abs(i) % 2 === 1;
    if (!odd) {
      // the even rows are driven from the other side of the array: only a filler cell here
      const d = onZ(DRVZ, DRVX[0] + 4, DRVX[0] + 14, y - 5, y + 5);
      items.push({ box: box(DRVX[0], y - 5, DRVX[1], y + 5, DRVZ, DRVZ + 0.1), svg: L(d, { tone: "lo" }) });
      continue;
    }
    const ids = i === WL_T ? "wordline row-decoder" : "row-decoder";
    // the wordline comes out of the silicon and lands on its driver
    const bar = box(0, y - 3.7, 32, y + 3.7, -32, -16), post = box(26, y - 2.6, 31, y + 2.6, DRVZ + 0.1, -32);
    items.push({ box: post, svg: card(ids, slab(post, "mid")) });
    items.push({ box: bar, svg: card(ids, slab(bar, "hi", { crease: "mid", r: 0.8 }) + (i === WL_T ? `<path class="cel-flash" data-wl d="${onZ(-16, 0, 31.4, y - 3.4, y + 3.4)}${onX(32, y - 3.2, y + 3.2, -31.6, -16)}"/>` : "")) });
    const fin = box(38, y - 6, 44, y + 6, DRVZ + 0.1, DRVZ + 4);
    items.push({ box: fin, svg: card(ids + " refresh", slab(fin, "hi", { crease: "lo" }) + `<path class="cel-flash" data-drv="${i}" d="${onZ(DRVZ + 4, 38, 44, y - 6, y + 6)}"/>`) });
  }
  // the refresh counter: a block with one window per bit of the row address
  const cb = box(COUNT.x0, COUNT.y0, COUNT.x1, COUNT.y1, SUBZ, COUNT.z1);
  const bits = [];
  for (let n = 0; n < 8; n++) {
    const y0 = COUNT.y0 + 3 + n * 4.7, d = onZ(COUNT.z1, COUNT.x0 + 5, COUNT.x0 + 15, y0, y0 + 3.4);
    bits.push(area("deep", d), `<path class="cel-flash" data-bit="${n}" d="${d}"/>`, L(d, { tone: "mid" }));
    bits.push(L(poly([[COUNT.x0 + 15, y0 + 1.7, COUNT.z1], [COUNT.x0 + 21, y0 + 1.7, COUNT.z1]]), { tone: "lo" }));
  }
  const adder = onZ(COUNT.z1, COUNT.x0 + 21, COUNT.x0 + 31, COUNT.y0 + 3, COUNT.y1 - 2.3);
  items.push({ box: cb, svg: card("refresh", slab(cb, "hi", { crease: "mid", r: 1 }) + bits.join("") + area("active", adder) + L(adder, { tone: "mid" })) });
  const bus = box(39, COUNT.y1, 43, -36, SUBZ, DRVZ + 0.5);
  items.push({ box: bus, svg: card("refresh", slab(bus, "mid")) });
  return paint(items);
}

// ---------- the whole chip, beside the block ----------
const DZ = SUBZ + 5;
const DMARK = [DIE.x + 29, DIE.y + 17];
function die() {
  const out = [slab(box(DIE.x, DIE.y, DIE.x + DIE.w, DIE.y + DIE.d, SUBZ, DZ), "hi", { crease: "mid", r: 0.8 })];
  // 32 banks: eight across, four deep, a pad row down the middle, decoders between
  for (let c = 0; c < 8; c++) for (let r = 0; r < 4; r++) {
    const x = DIE.x + 3 + c * 12.4 + (c > 3 ? 0 : -0.6), y = DIE.y + 3 + r * 13.2 + (r > 1 ? 5 : 0);
    const d = onZ(DZ, x, x + 11, y, y + 11.6);
    out.push(area("active", d), L(d, { tone: "mid" }), L([1, 2, 3].map((q) => poly([[x + q * 2.75, y, DZ], [x + q * 2.75, y + 11.6, DZ]])).join(""), { tone: "lo" }));
  }
  const my = DIE.y + DIE.d / 2;
  out.push(D(Array.from({ length: 30 }, (_, i) => at([DIE.x + 5 + i * 3.25, my, DZ])), { size: 0.8, tone: "hi" }));
  const m = onZ(DZ, DMARK[0] - 1.8, DMARK[0] + 1.8, DMARK[1] - 1.8, DMARK[1] + 1.8);
  out.push(`<path class="cel-mark" d="${m}"/>`);
  return card("dram-chip", out.join(""));
}

// ---------- signal paths ----------
const capTop = [0, TARGET, CZ1 + 5], wall = (z) => [0, TARGET + 8, z];
const down = [wall(CZ1), wall(CZ0 + 4), [0, 34, 34], [0, 36, 12], [0, 36, -9], [0, 31, -22], [0, 28, -38.5], [0, 20, -38.5], [0, 17, -22], [0, 12, -5], [0, 12, 6], [-8, 12, 16]];
const SAQ = [-5.5, -62, 13];
const PATHS = {
  r21: [...down, [-8, -20, 16]],
  r22: [SAQ, [-5.5, -50, 13], [-8, -44, 16], ...[...down].reverse()],
  r23: [wall(130), wall(CZ0 + 4), [0, 36, 10], [0, 36, -12], [0, 37, -32], [0, 37, -34, "hide"], [COUNT.x0 + 10, COUNT.y0 + 6, COUNT.z1, "hide"], [COUNT.x0 + 10, COUNT.y1 - 3, COUNT.z1], [41, COUNT.y1, DRVZ + 4], [41, 240, DRVZ + 4]],
  r24: [[41, 24, DRVZ + 4], [29, 24, DRVZ], [29, 24, -16], [0, 24, -24], [0, 8, -42], [0, -10, -42], [0, -12, -12], [0, -12, 30], [0, -8, 42], [0, 2, 70]],
  r25: [[DMARK[0], DMARK[1], DZ], [DMARK[0], DMARK[1], DZ + 1, "hide"], [-31, MOLD_L, 200, "hide"], [-31, MOLD_L, 92], [-31, MOLD_L, 200], [0, HOLE_EMPTY, 202], [0, HOLE_EMPTY, 46], [0, HOLE_EMPTY, 202], [0, HOLE_LINED, 202], [0, 102, CZ1 + 5], [0, 66, CZ1 + 5], capTop],
};

// ---------- assemble ----------
J.write({
  file: "cell",
  fig: "Fig 5",
  title: "Jusqu'à la cellule",
  label:
    "Une maquette en coupe d'une matrice de DRAM, posée sur un socle. La coupe passe au milieu d'une rangée de cellules : en bas le silicium avec les lignes de mot enterrées dans leurs tranchées, au-dessus les contacts et les lignes de bit, puis de hauts condensateurs cylindriques, ouverts en deux pour montrer leur paroi, leur isolant et leur cœur, tenus par deux treillis. À gauche, les mêmes condensateurs en cours de fabrication : un trou à moitié gravé, un trou vide, un trou tapissé. À droite, les amplificateurs de lecture ; devant, les pilotes de lignes et le compteur de rafraîchissement ; à côté, la puce entière.",
  caption:
    "Coupe dans une matrice de DRAM récente, le long d'une ligne de bit (pas des cellules ≈ 40 à 45 nm). Le tracé est simplifié et redressé, et les condensateurs sont raccourcis : les vrais sont encore quatre à cinq fois plus hauts pour la même largeur. L'isolant entre les pièces est retiré. Les points clairs sur les parois figurent la charge : le premier condensateur fini, à côté du moule, est vide (0), les trois autres sont chargés (1). La puce entière, à gauche, n'est pas à la même échelle.",
  body: [`<g class="cel">`, plinth(), silicon(), senseAmp(), bitlinePart(-50, MOLD_L, [-12, 36, 60, 108, 132, 180]), capacitors(), mould(), bitlinePart(MOLD_L, 233, [204]), drivers(), die(), `</g>`],
  paths: PATHS,
  readouts: {
    r21: "1 bit · ≈ 5 à 10 fF",
    r22: "ligne ouverte au moins ≈ 32 ns",
    r23: "toutes les lignes en 32 ms",
    r24: "des milliers d'ouvertures",
    r25: "16 Gbit = 17 179 869 184 cellules",
  },
  holds: { r21: 1.4, r22: 1.6, r23: 1.2, r24: 1.6, r25: 1.6 },
  anchors: {
    cell: [0, TARGET + 11, 95],
    capacitor: [0, TARGET, 181],
    "access-transistor": [0, 32, -3],
    "sense-amplifier": [-5.5, -62, 13],
    leakage: [0, 36, -30],
    refresh: [COUNT.x0 + 10, COUNT.y0 + 20, COUNT.z1],
    rowhammer: [0, -6, 90],
    wordline: [32, 24, -20],
    "dram-process": [0, HOLE_EMPTY, 120],
    "dram-chip": [DMARK[0], DMARK[1], DZ],
    bitline: [-8, 222, 22],
    "row-decoder": [41, 168, DRVZ + 4],
  },
  en: {
    title: "Down to the cell",
    label:
      "A cross-section model of a DRAM array on a plinth. The cut runs through the middle of a row of cells: at the bottom the silicon with the wordlines buried in their trenches, above it the contacts and the bitlines, then tall cylinder capacitors, split open to show their wall, insulator and core, held by two lattices. On the left, the same capacitors being made: a half-etched hole, an empty hole, a lined hole. On the right, the sense amplifiers; in front, the row drivers and the refresh counter; beside the block, the whole chip.",
    caption:
      "A cut through a recent DRAM array, along a bitline (cell pitch ≈ 40 to 45 nm). The layout is simplified and straightened, and the capacitors are shortened: real ones are another four to five times taller for the same width. The insulator between the parts is removed. The bright dots on the walls stand for the charge: the first finished capacitor, next to the mould, is empty (0), the other three are charged (1). The whole chip, on the left, is not at the same scale.",
    readouts: {
      r21: "1 bit · ≈ 5 to 10 fF",
      r22: "row open for at least ≈ 32 ns",
      r23: "every row within 32 ms",
      r24: "thousands of openings",
      r25: "16 Gbit = 17,179,869,184 cells",
    },
  },
  extraLive: `
const TARGET = ${TARGET};
const caps = [...svg.querySelectorAll('[data-cap]')];
const backs = [...svg.querySelectorAll('[data-back]')];
const charges = [...svg.querySelectorAll('[data-charge]')].map((el) => ({ y: +el.dataset.charge, dots: [...el.querySelectorAll('circle')], glow: svg.querySelector('[data-glow="' + el.dataset.charge + '"]') }));
const wls = [...svg.querySelectorAll('[data-wli]')];
const wl = svg.querySelector('[data-wl]');
const drvs = [...svg.querySelectorAll('[data-drv]')], bits = [...svg.querySelectorAll('[data-bit]')], leaks = [...svg.querySelectorAll('[data-leak]')];
const drop = axisVector(P, [0, 0, -9]);
let time = 0;
// how full a capacitor is, 0 to 1: its electrons thin out evenly along the wall
function level(c, v) {
  c.dots.forEach((el, i) => { el.style.opacity = ((i * 31) % 52) / 52 < v ? '' : '0'; });
  c.glow.style.opacity = (v * 0.3).toFixed(2);
}
const held = (y) => (y === 102 ? 0.06 : 1);
function phaseShow(index) {
  time = 0;
  // steps 1 and 2 tell the story of one cell; the last step repeats it everywhere
  caps.forEach((el) => {
    const y = +el.dataset.cap;
    if (index < 2) el.toggleAttribute('data-on', y === TARGET);
    if (index === 4) el.toggleAttribute('data-on', y <= 102 || el.closest('[data-card="dram-process"]') !== null);
  });
  if (index === 3) wls.forEach((el) => el.toggleAttribute('data-on', el.dataset.wli === '1' || el.dataset.wli === '0' || el.dataset.wli === '3'));
  backs.forEach((el) => el.toggleAttribute('data-on', index === 4));
  charges.forEach((c) => level(c, held(c.y)));
}
function phaseFrame({ index, d, total, dt, calm, after }) {
  if (!calm) time += dt;
  const p = calm ? 1 : Math.min(1, d / (total || 1));
  let count = 5, drv = -9, open = 0;
  if (index === 0) open = calm ? 0.6 : Math.min(1, p / 0.2) * 0.6;
  if (index === 1) {
    // emptied by the read, filled again once the amplifier's charge arrives
    charges.forEach((c) => { if (c.y === TARGET) level(c, calm ? 1 : 0.35 + 0.65 * Math.max(0, Math.min(1, (p - 0.65) / 0.35))); });
    open = 0.6;
  }
  if (index === 2) {
    // every charge fades, then the refresh sweep writes it back
    const v = calm ? 0.6 : 1 - 0.5 * Math.min(1, p / 0.6) + 0.5 * Math.max(0, Math.min(1, (p - 0.7) / 0.3));
    charges.forEach((c) => level(c, held(c.y) * v));
    count = calm ? 5 : Math.floor(time * 4) % 256;
    drv = calm ? 1 : p > 0.55 ? Math.floor((p - 0.55) / 0.45 * 12) - 1 : -9;
  }
  if (index === 3) {
    // the same wordline opens again and again; its neighbours lose charge
    open = calm ? 0.7 : 0.15 + 0.6 * (0.5 - 0.5 * Math.cos(time * 5));
    charges.forEach((c) => { if (c.y === -6 || c.y === 66) level(c, calm ? 0.5 : Math.max(0.4, 1 - time * 0.12)); });
  }
  wl.style.opacity = open.toFixed(2);
  bits.forEach((el, i) => { el.style.opacity = (count >> i) & 1 ? (index === 2 || index === 3 ? '.9' : '.35') : '0'; });
  drvs.forEach((el) => { const n = +el.dataset.drv; el.style.opacity = index === 2 && (n === drv || n === drv - 1) ? '.8' : index === 3 && n === 1 ? open.toFixed(2) : '0'; });
  leaks.forEach((el, i) => {
    const t = calm || index !== 2 ? 0.2 : (time * 0.45 + i * 0.27) % 1;
    el.setAttribute('transform', 'translate(' + (drop[0] * t).toFixed(2) + ' ' + (drop[1] * t).toFixed(2) + ')');
    el.style.opacity = index === 2 ? (calm ? 1 : Math.min(1, t / 0.15, (1 - t) / 0.3)).toFixed(2) : '.5';
  });
}
`,
  extraCss: `<style>
.cel{--cel-dark:var(--anatomy-shade-1);--cel-light:color-mix(in srgb,var(--anatomy-lo),var(--anatomy-mid) 35%)}
.cel .iso-shade[data-shade="0"],.cel .iso-shade[data-shade="1"]{fill:var(--anatomy-shade-2)}
.cel .iso-shade[data-shade="2"],.cel .iso-shade[data-shade="3"]{fill:color-mix(in srgb,var(--anatomy-shade-3),var(--anatomy-top))}
.cel .iso-top{fill:color-mix(in srgb,var(--anatomy-top),var(--anatomy-faint) 35%)}
.cel .hwf-card[data-on] .iso-top{fill:color-mix(in srgb,var(--anatomy-lit-top),var(--anatomy-lit) 12%)}
.cel .hwf-card[data-on] .iso-shade{fill:var(--anatomy-lit-shade)}
.cel-sil{fill:var(--anatomy-shade-3)}
.cel-ox1{fill:var(--anatomy-top)}
.cel-bl{fill:var(--anatomy-lo)}
.cel-g{fill:color-mix(in srgb,var(--cel-dark) var(--m),var(--cel-light));stroke:color-mix(in srgb,var(--cel-dark) var(--m),var(--cel-light));stroke-width:.5px;transition:fill .45s,stroke .45s}
.cel-top{fill:var(--anatomy-lo)}
.cel-cut{fill:var(--anatomy-mid)}
.cel-metal{fill:var(--anatomy-mid)}
.cel-deep{fill:var(--anatomy-shade-0)}
.cel-floor{fill:var(--anatomy-shade-2)}
.cel-oxide{fill:var(--anatomy-shade-0)}
.cel-nitride{fill:var(--anatomy-faint)}
.cel-nitride2{fill:var(--anatomy-lo)}
.cel-active{fill:var(--anatomy-faint)}
.cel-junction{fill:var(--anatomy-lo)}
.cel-well{fill:var(--anatomy-shade-1)}
.cel-lip{fill:none;stroke:var(--anatomy-lo);stroke-width:1.6px}
.cel-diel{fill:none;stroke:var(--anatomy-hi);stroke-width:.6px;stroke-linejoin:round}
.cel-channel{fill:none;stroke:var(--anatomy-hi);stroke-width:1px;stroke-dasharray:2 2}
.cel-charge{fill:var(--anatomy-lit);opacity:.3;pointer-events:none}
.cel-electrons circle{fill:var(--anatomy-lit);opacity:.95!important;transition:opacity .3s}
.cel-electrons circle[style*="opacity: 0"]{opacity:0!important}
.cel-flash{fill:var(--anatomy-lit);opacity:0;pointer-events:none}
.cel .hwf-card[data-card="dram-chip"][data-on] .iso-line[data-tone="lo"]{stroke:var(--anatomy-lit-shade)}
.cel-mark{fill:var(--anatomy-lit);stroke:var(--anatomy-shade-0);stroke-width:.6px}
.cel .hwf-card[data-on]{--cel-dark:var(--anatomy-lit-shade);--cel-light:color-mix(in srgb,var(--anatomy-lit-top),var(--anatomy-lit) 28%)}
.hwf-card[data-on] .cel-top,.hwf-card[data-on] .cel-active,.hwf-card[data-on] .cel-ox1,.hwf-card[data-on] .cel-nitride,.hwf-card[data-on] .cel-nitride2{fill:var(--anatomy-lit-top)}
.hwf-card[data-on] .cel-cut,.hwf-card[data-on] .cel-metal,.hwf-card[data-on] .cel-junction,.hwf-card[data-on] .cel-bl{fill:color-mix(in srgb,var(--anatomy-lit-top),var(--anatomy-lit) 45%)}
.hwf-card[data-on] .cel-channel{stroke:var(--anatomy-lit);stroke-width:1.8px;stroke-dasharray:none}
</style>`,
});
