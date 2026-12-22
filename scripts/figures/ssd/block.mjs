// Phase « Dans un bloc, couche par couche » (s15–s19) of the SSD page journey, drawn with
// the anatomy skill, framed by ../journey.mjs.
// The object: a cutaway model of a 3D NAND array on a plinth. At the back, two blocks side
// by side, separated by a slit: word line plates and oxide stacked in turn, pierced by
// vertical strings, bit lines running over both blocks at right angles to the word lines, and
// at the right end the staircase, one tread and one contact per word line. The front block is
// cut through the axis of its first row of strings, and a notch lays bare the word line being
// written: its cells are one page. In front, two smaller specimens: the threshold-voltage
// profiles of a cell (2 states in SLC, 8 in TLC) and a rack of seven whole blocks seen in
// section, one bar per page (SLC cache, TLC blocks with stale pages, spare blocks).
// Not to scale: 18 word lines are drawn where a 2024-class die has 200 to 300.
import { journey } from "../journey.mjs";

// ---------- world ----------
const N = 18, PZ = 5, OX = 1.6; // word lines, layer pitch, oxide share of the pitch
const Z0 = 3; // top of the source plate
const TOP = Z0 + N * PZ;
const AX0 = -134, AX1 = 48; // the array
const T = 6.6; // tread of the staircase
const END = AX1 + N * T;
const FY = -6; // cut face of the front block: the axis of its first row of strings
const ROW = 7.5, COL = 12, R = 3;
const FB = { y0: FY - 5.5 * ROW, y1: FY }; // front block
const SLIT = 6.5;
const RB = { y0: FB.y0 - SLIT - 6 * ROW, y1: FB.y0 - SLIT }; // rear block
const SEL = 7; // the word line being written
const NX0 = -30, NX1 = 36, NY = FY - 1.5 * ROW; // the notch that uncovers it: one slice deep
const zTop = (i) => Z0 + (i + 1) * PZ;
const xEnd = (i) => AX1 + (N - i) * T;
const PL = { x: -146, y: RB.y0 - 12, w: END + 158, d: 62 - RB.y0 + 12, r: 9 };
const BZ = -9; // top of the plinth
const BL_Z = TOP + 5; // underside of the bit lines
const PIN = TOP + 7; // top of the word line contacts

const J = await journey({
  page: "ssd",
  phase: "block",
  fit: [
    [PL.x, PL.y, BZ - 12], [PL.x + PL.w, PL.y, BZ - 12], [PL.x, PL.y + PL.d, BZ - 12], [PL.x + PL.w, PL.y + PL.d, BZ - 12],
    [AX0, RB.y0, BL_Z + 3], [AX1, RB.y0, TOP],
  ],
  azimuth: 53,
  elevation: 31,
  height: 540,
  pad: 10,
});
const { k, P, at, S, L, D, poly, card } = J;

const slab = (x0, y0, x1, y1, z0, z1, tone = "mid", { r = 0, bevel = 0, crease = "lo", inner = "" } = {}) =>
  S(k.slabOf({ x: x0, y: y0, w: x1 - x0, d: y1 - y0, r }, z0, z1 - z0, P, r ? 4 : 1, bevel), { tone, crease, inner });
const onX = (X, y0, y1, z0, z1) => poly([[X, y0, z0], [X, y1, z0], [X, y1, z1], [X, y0, z1]], true);
const onY = (Y, x0, x1, z0, z1) => poly([[x0, Y, z0], [x1, Y, z0], [x1, Y, z1], [x0, Y, z1]], true);
const onZ = (Z, x0, y0, x1, y1) => poly([[x0, y0, Z], [x1, y0, Z], [x1, y1, Z], [x0, y1, Z]], true);
const fill = (cls, d) => `<path class="${cls}" d="${d}"/>`;
const RAD = Math.PI / 180;
// visible part of a string standing half out of a cut face (y = its axis), or free
const HALF = [0, 143], FREE = [-37, 143];
const arcPts = (x, y, r, z, [a, b]) => Array.from({ length: 11 }, (_, i) => { const t = (a + ((b - a) * i) / 10) * RAD; return [x + r * Math.cos(t), y + r * Math.sin(t), z]; });
const band = (x, y, r, z0, z1, span) => poly([...arcPts(x, y, r, z0, span), ...arcPts(x, y, r, z1, span).reverse()], true);

// ---------- strings ----------
const rowsOf = (B) => Array.from({ length: 6 }, (_, j) => B.y1 - j * ROW - (B === RB ? ROW / 2 : 0));
const colsOf = (j) => Array.from({ length: 15 }, (_, c) => AX0 + 5 + c * COL + (j % 2 ? COL / 2 : 0)).filter((x) => x < AX1 - 3);
const inNotch = (x) => x > NX0 + 1 && x < NX1;
function string(x, y, z0, z1, half) {
  const span = half ? HALF : FREE;
  const ringPts = half
    ? Array.from({ length: 17 }, (_, i) => [x + R * Math.cos((i / 16) * Math.PI), y + R * Math.sin((i / 16) * Math.PI)])
    : k.circleRing(x, y, R, 28);
  let arcs = "";
  for (let i = 0; i < N; i++) {
    const a = Z0 + i * PZ + OX, b = zTop(i);
    if (a < z0 - 0.1 || b > z1 + 0.1) continue;
    arcs += band(x, y, R, a, b, span);
  }
  return S(k.extrude(ringPts, z0, z1 - z0, P), { tone: "hi", crease: "mid", inner: fill("blk-ring", arcs) });
}
// the cut end of a string: memory film, channel, oxide core
function cutEnd(x, y, z, half) {
  const c = (r) => (half ? poly(Array.from({ length: 13 }, (_, i) => [x + r * Math.cos((i / 12) * Math.PI), y + r * Math.sin((i / 12) * Math.PI), z]), true) : k.ring(x, y, r, z, P, 24));
  return `${fill("blk-film", c(R))}${fill("blk-core", c(R * 0.5))}${L(c(R), { tone: "hi" })}`;
}
const pageBand = (x, y, span) => fill("blk-cell", band(x, y, R + 0.25, zTop(SEL) - PZ + OX, zTop(SEL), span));

// ---------- plinth ----------
function plinth() {
  const out = [`<path class="iso-halo" d="${k.haloOf(PL, BZ - 12, 12, P)}"/>`];
  const seam = k.sideSeam(PL, BZ - 8.5, P, 8);
  out.push(S(k.slabOf(PL, BZ - 12, 12, P, 8, 1.4), { tone: "mid", crease: "lo", inner: L(seam, { tone: "faint" }) }));
  out.push(L(k.planOutline(k.insetPlan(PL, 4), BZ, P), { tone: "faint" }));
  for (const [x, y] of k.corners(PL, 9)) out.push(L(k.ring(x, y, 2, BZ, P, 16), { tone: "lo" }), D([at([x, y, BZ])], { size: 0.6 }));
  return out.join("");
}
// silicon wafer and, on it, the source plate every string stands on
function base() {
  const x0 = AX0 - 5, x1 = END + 5, y0 = RB.y0 - 4, y1 = FY + 6;
  return slab(x0, y0, x1, y1, BZ, 0, "mid", { crease: "lo", inner: L(poly([[x0, y1, -5], [x1, y1, -5], [x1, y0, -5]]), { tone: "faint" }) })
    + card("block", slab(x0 + 2, y0 + 2, x1 - 2, y1 - 2, 0, Z0, "hi", { crease: "mid" }));
}

// ---------- the two blocks ----------
function layer(B, i, front) {
  const xe = xEnd(i), z0 = Z0 + i * PZ, z1 = z0 + PZ, zo = z0 + OX;
  const cut = front && i > SEL;
  const { y0, y1 } = B;
  const plan = cut
    ? [[AX0, y0], [xe, y0], [xe, y1], [NX1, y1], [NX1, NY], [NX0, NY], [NX0, y1], [AX0, y1]]
    : [[AX0, y0], [xe, y0], [xe, y1], [AX0, y1]];
  const ox = cut
    ? fill("blk-ox", onY(NY, NX0, NX1, z0, zo)) + fill("blk-ox blk-ox-x", onX(NX0, NY, y1, z0, zo)) + `<path class="iso-shade" data-shade="3" d="${onY(y1, NX1, xe, z0, z1)}"/>`
      + fill("blk-ox", onY(y1, AX0, NX0, z0, zo) + onY(y1, NX1, xe, z0, zo))
    : front ? fill("blk-ox", onY(y1, AX0, xe, z0, zo))
    : `<path class="iso-shade" data-shade="0" d="${onY(y1, AX0, xe, z0, z1)}"/>`; // down in the slit, in shadow
  const inner = ox + fill("blk-ox blk-ox-x", onX(xe, y0, y1, z0, zo));
  return S(k.extrude(plan, z0, PZ, P, { convex: !cut }), { tone: "mid", crease: "mid", inner });
}
const contact = (x, y, z) =>
  S(k.cylinder(x, y, 1.25, z, PIN - z, P, 14), { tone: "mid", crease: "none" }) + S(k.cylinder(x, y, 2.1, PIN, 1.4, P, 18), { tone: "hi", crease: "lo" });
function blockOf(B, front) {
  const out = [];
  const [yc, dy] = [(B.y0 + B.y1) / 2, 9];
  for (let i = 0; i < N; i++) {
    const sel = front && i === SEL;
    const l = layer(B, i, front);
    out.push(front ? card(sel ? "wordline block" : "block", l) : l);
    // the tread left bare by the layer above, with its landing pad
    const x0 = i === N - 1 ? AX1 : xEnd(i + 1), x1 = xEnd(i);
    const tread = `<path class="iso-top blk-tread" d="${onZ(zTop(i), x0, B.y0, x1, B.y1)}"/>` + L(onZ(zTop(i), x0, B.y0, x1, B.y1), { tone: "mid" });
    out.push(front ? card(sel ? "wordline block" : "staircase block", tread) : tread);
    if (sel) {
      // floor of the notch: the page, cut across its cells
      const floor = [];
      rowsOf(B).slice(0, 2).reverse().forEach((y, r) => colsOf(1 - r).filter(inNotch).forEach((x) => floor.push(cutEnd(x, y, zTop(SEL), r === 1))));
      out.push(card("page", floor.join("")));
    }
  }
  if (front) out.push(card("block", `<path class="iso-top" d="${onZ(TOP, NX1, NY, AX1 - 0.3, B.y1)}"/>` + L(poly([[NX1, NY, TOP], [NX1, B.y1, TOP]]), { tone: "mid" })));
  // top face: the mouths of the strings, and the shallow cuts between slices
  const holes = [];
  rowsOf(B).forEach((y, j) => colsOf(j).forEach((x) => {
    if (front && j < 2 && inNotch(x)) return;
    if (front && j === 0) return;
    holes.push(cutEnd(x, y, TOP, false));
  }));
  const cuts = [2, 4].map((j) => B.y1 - j * ROW + (front ? ROW / 2 : 0));
  const cutBar = (y, x0, x1) => fill("blk-cut", onZ(TOP, x0, y - 0.6, x1, y + 0.6));
  const slices = cuts.map((y) => (front && y > NY - 0.5 ? cutBar(y, AX0, NX0) + cutBar(y, NX1, AX1) : cutBar(y, AX0, AX1))).join("");
  out.push(slices, front ? card("string", holes.join("")) : holes.join(""));
  if (front) {
    const rows = rowsOf(B);
    // the strings left standing in the notch, then those of the cut face
    out.push(card("string", colsOf(1).filter((x) => x > NX0 + R + 1 && x < NX1 - 8).map((x) => string(x, rows[1], zTop(SEL), TOP, false) + cutEnd(x, rows[1], TOP, false)).join("")));
    for (const x of colsOf(0)) {
      const low = inNotch(x), z1 = low ? zTop(SEL) : TOP;
      out.push(card("string", string(x, FY, Z0, z1, true) + cutEnd(x, FY, z1, true)));
      out.push(card("page", pageBand(x, FY, HALF)));
    }
  }
  // contacts, one per tread
  for (let i = N - 1; i >= 0; i--) {
    const c = contact(xEnd(i) - T / 2, yc + (i % 2 ? dy : -dy), zTop(i));
    out.push(front ? card(i === SEL ? "wordline" : "staircase", c) : c);
  }
  return out.join("");
}
// bit lines: over both blocks, at right angles to the word lines, on their plugs
function bitlines() {
  const out = [];
  for (let c = 0; c < 6; c++) {
    const x = AX0 + 5 + c * COL;
    for (const y of [RB.y1 - 2.5 * ROW, FB.y1 - 4 * ROW, FB.y1 - 2 * ROW]) out.push(S(k.cylinder(x, y, 1.1, TOP, BL_Z - TOP, P, 12), { tone: "mid", crease: "none" }));
    out.push(slab(x - 1.7, RB.y0 - 1, x + 1.7, FY - ROW, BL_Z, BL_Z + 2.6, "hi", { crease: "mid" }));
  }
  return out.join("");
}

// ---------- specimens in front ----------
const SY0 = 26, SY1 = 48; // rack, front face at SY1
const HB = 38, WB = 19, GAP = 4; // a block of the rack
const RX = -29;
const bx = (n) => RX + n * (WB + GAP) + (n > 1 ? 5 : 0) + (n > 4 ? 5 : 0);
const RZ = BZ + 3;
// slot j of `of` pages on the front face of block n
const slotBox = (n, j, of) => { const h = (HB - 4) / of, z = RZ + 2 + j * h; return [bx(n) + 2, bx(n) + WB - 2, z + h * 0.16, z + h * 0.84]; };
const slotMid = (n, j, of) => { const [a, b, c, d] = slotBox(n, j, of); return [(a + b) / 2, SY1, (c + d) / 2]; };
const valid = (n, j, of, extra = "") => { const [a, b, c, d] = slotBox(n, j, of); return `<path class="blk-page"${extra} d="${onY(SY1, a, b, c, d)}"/>`; };
const stale = (n, j, of) => { const [a, b, c, d] = slotBox(n, j, of); return fill("blk-stale", onY(SY1, a, b, c, d)) + L(onY(SY1, a, b, c, d), { tone: "mid" }) + L(poly([[a, SY1, c], [b, SY1, d]]), { tone: "mid" }); };
const empty = (n, j, of) => { const [a, b, c, d] = slotBox(n, j, of); return L(onY(SY1, a, b, c, d), { tone: "faint" }); };
const PAGES = 9;
const MAP = { 2: "vvvvvvvvv", 3: "sssvsvssv", 4: "vsvvvsvvv", 5: "cccn.....", 6: "........." };
const rackBlock = (n) => slab(bx(n), SY0, bx(n) + WB, SY1, RZ, RZ + HB, "hi", { crease: "mid", inner: L(onZ(RZ + HB, bx(n) + 2, SY0 + 2, bx(n) + WB - 2, SY1 - 2), { tone: "lo" }) });
function rack() {
  const out = [slab(RX - 4, SY0 - 4, bx(6) + WB + 4, SY1 + 4, BZ, RZ, "mid", { r: 1.5, crease: "lo" })];
  for (let n = 0; n < 7; n++) {
    const b = rackBlock(n);
    if (n < 2) { out.push(card("slc-cache", b + [0, 1, 2].map((j) => valid(n, j, 3)).join(""))); continue; }
    out.push(n === 3 ? card("garbage-collection", b) : n > 4 ? card("over-provisioning", b) : b);
    [...MAP[n]].forEach((c, j) => {
      if (c === "v") out.push(n === 3 ? card("garbage-collection", valid(n, j, PAGES)) : n === 2 ? card("bits-per-cell", valid(n, j, PAGES)) : valid(n, j, PAGES));
      if (c === "s") out.push(card("trim", stale(n, j, PAGES)));
      if (c === "." || c === "c" || c === "n") out.push(empty(n, j, PAGES));
      if (c === "c" || c === "n") out.push(card("write-amplification", valid(n, j, PAGES, ` data-copy="${j}"`)));
    });
  }
  return out.join("");
}
// threshold-voltage profiles of a cell, cut in plate: 2 wide states, then 8 narrow ones
const VX = [-134, -84], VW = 44, VH = 25, VY = 40, VT = 5;
function profile(n, states) {
  const x0 = VX[n], z = BZ + 4;
  const sigma = VW / states / (states === 2 ? 6.4 : 5.2);
  const h = (u) => { let v = 0; for (let s = 0; s < states; s++) v = Math.max(v, Math.exp(-(((u - ((s + 0.5) * VW) / states) / sigma) ** 2) / 2)); return z + 3 + v * VH; };
  const M = 120;
  const pts = Array.from({ length: M + 1 }, (_, i) => [x0 + (i / M) * VW, h((i / M) * VW)]);
  const y0 = VY, y1 = VY + VT;
  const face = poly([[x0, y1, z], ...pts.map(([x, zz]) => [x, y1, zz]), [x0 + VW, y1, z]], true);
  const strips = [];
  // the thickness: every facet of the upper edge, far (left) to near (right)
  for (let i = 0; i < M; i++) {
    const [a, za] = pts[i], [b, zb] = pts[i + 1];
    const down = za - zb > 0.25;
    strips.push(`<path class="${down ? "iso-shade" : "iso-top"}"${down ? ' data-shade="0"' : ""} d="${poly([[a, y0, za], [b, y0, zb], [b, y1, zb], [a, y1, za]], true)}"/>`);
  }
  const back = L(poly(pts.map(([x, zz]) => [x, y0, zz])), { tone: "mid" });
  return slab(x0 - 3, VY - 6, x0 + VW + 3, VY + VT + 5, BZ, z, "mid", { r: 1.5, crease: "lo" })
    + back + strips.join("") + `<path class="iso-shade" data-shade="0" d="${onX(x0 + VW, y0, y1, z, pts[M][1])}"/>`
    + `<path class="iso-shade" data-shade="3" d="${face}"/><path class="iso-line iso-edge" data-tone="hi" d="${face}"/>`;
}

// ---------- signal paths ----------
const selX = xEnd(SEL) - T / 2, selY = (FB.y0 + FB.y1) / 2 + (SEL % 2 ? 9 : -9), selZ = zTop(SEL);
const s15 = [];
for (let i = 0; i < N; i++) { s15.push([xEnd(i) - 1.5, FY - 5, zTop(i)]); s15.push([(i === N - 1 ? AX1 : xEnd(i + 1)), FY - 5, zTop(i)]); }
s15.push([AX0 + 5 + 6 * COL, FY - 1, TOP], [AX0 + 5 + 6 * COL, FY + R, TOP], [AX0 + 5 + 6 * COL, FY + R, Z0]);
const s16 = [[selX, selY, PIN + 1.4], [selX, selY, selZ], [selX, FY, selZ - 1.7], [NX1, FY, selZ - 1.7], [AX0, FY, selZ - 1.7]];
const over = (a, b, lift = 12) => [a, [a[0], SY1, RZ + HB + lift], [b[0], SY1, RZ + HB + lift], b];
const s17 = [[bx(0) + WB / 2, SY1, RZ + HB + 24], slotMid(0, 2, 3), slotMid(0, 0, 3), slotMid(0, 2, 3), ...over(slotMid(0, 2, 3), slotMid(2, 8, PAGES)).slice(1), slotMid(2, 0, PAGES)];
const s18 = [[NX0 - 8, FY, selZ - 1.7], [AX0, FY, selZ - 1.7], [AX0, FY, Z0], [END, FY, Z0]];
for (let i = 0; i < N; i++) s18.push([xEnd(i), FY, zTop(i)], [i === N - 1 ? NX1 : xEnd(i + 1), FY, zTop(i)]);
const s19 = [];
const moved = [...MAP[3]].map((c, j) => (c === "v" ? j : -1)).filter((j) => j >= 0);
moved.forEach((j, n) => { const leg = over(slotMid(3, j, PAGES), slotMid(5, n, PAGES), 8); s19.push(...leg); if (n < moved.length - 1) s19.push([...slotMid(5, n, PAGES), "hide"], [...slotMid(3, moved[n + 1], PAGES), "hide"]); });
const PATHS = { s15, s16, s17, s18, s19 };
// share of the s19 route at which each copy lands
const len = [0];
s19.map((p) => at(p)).forEach((q, i, a) => { if (i) len.push(len[i - 1] + Math.hypot(q[0] - a[i - 1][0], q[1] - a[i - 1][1])); });
const LAND = moved.map((_, n) => +(len[n * 6 + 3] / len[len.length - 1]).toFixed(3));

J.write({
  file: "block",
  fig: "Fig 4",
  title: "Un bloc de NAND 3D, en coupe",
  label:
    "Une maquette en coupe sur un socle. À l'arrière, deux blocs de NAND 3D séparés par une tranchée : des plaques conductrices et isolantes empilées, traversées par des colonnes verticales de cellules, avec un escalier à droite où chaque couche reçoit son contact, et des lignes de bits au-dessus. Le bloc avant est ouvert : une entaille met à nu la couche en cours d'écriture et ses cellules, qui forment une page. Devant, à gauche, deux plaques découpées montrent les états d'une cellule : 2 bosses en SLC, 8 en TLC. À droite, une rangée de sept blocs entiers en coupe : deux en SLC, trois en TLC avec des pages valides ou périmées, deux de réserve.",
  caption:
    "Maquette hors échelle : 18 couches sont dessinées, une vraie puce en compte 200 à 300. Devant, les états possibles d'une cellule (2 en SLC, 8 en TLC) et sept blocs en réduction, une barre par page : pleine si elle est valide, barrée si elle est périmée.",
  body: [plinth(), base(), blockOf(RB, false), blockOf(FB, true), bitlines(), card("bits-per-cell", profile(0, 2) + profile(1, 8)), rack()],
  paths: PATHS,
  readouts: {
    s15: "≈ 200 à 300 couches empilées",
    s16: "1 couche, 1 tranche → 16 Kio",
    s17: "SLC : 2 états · TLC : 8 états",
    s18: "écrire : 1 page · effacer : 1 bloc",
    s19: "1 demandée + 3 copiées = 4 écrites",
  },
  holds: { s16: 1.6, s19: 1.6 },
  anchors: {
    block: [AX0 + 100, FB.y0 + 8, TOP],
    string: [colsOf(1).find((x) => x > NX0 + R + 1), FY - ROW, TOP],
    wordline: [selX, selY, PIN + 1.4],
    staircase: [xEnd(2) - T / 2, FY - 6, zTop(2)],
    page: [AX0 + 5 + 3 * COL, FY + R, selZ - 1.7],
    "slc-cache": [bx(0) + WB, SY0 + 6, RZ + HB],
    "bits-per-cell": [VX[0] + VW * 0.75, VY + VT / 2, BZ + 7 + VH],
    trim: slotMid(3, 6, PAGES),
    "garbage-collection": [bx(3) + WB / 2, SY0 + 8, RZ + HB],
    "write-amplification": slotMid(5, 0, PAGES),
    "over-provisioning": [bx(6) + WB / 2, SY0 + 8, RZ + HB],
  },
  en: {
    title: "A 3D NAND block, cut open",
    label:
      "A cutaway model on a plinth. At the back, two 3D NAND blocks separated by a trench: conducting and insulating plates stacked in turn, pierced by vertical columns of cells, with a staircase on the right where each layer gets its contact, and bit lines above. The front block is open: a notch lays bare the layer being written and its cells, which form one page. In front, on the left, two cut plates show the states of a cell: 2 humps in SLC, 8 in TLC. On the right, a row of seven whole blocks in section: two in SLC mode, three in TLC with valid or stale pages, two spare.",
    caption:
      "Model not to scale: 18 layers are drawn, a real die has 200 to 300. In front, the possible states of a cell (2 in SLC, 8 in TLC) and seven blocks in miniature, one bar per page: solid when valid, struck through when stale.",
    readouts: {
      s15: "≈ 200 to 300 stacked layers",
      s16: "1 layer, 1 slice → 16 KiB",
      s17: "SLC: 2 states · TLC: 8 states",
      s18: "write: 1 page · erase: 1 block",
      s19: "1 requested + 3 copied = 4 written",
    },
  },
  extraLive: `
const LAND = ${JSON.stringify(LAND)};
const copies = [...svg.querySelectorAll('[data-copy]')];
const cells = [...svg.querySelectorAll('.blk-cell')];
function phaseShow() { copies.concat(cells).forEach((el) => { el.style.opacity = ''; }); }
function phaseFrame({ index, d, total, calm }) {
  if (calm) return;
  const p = d / (total || 1);
  // the cells of the page take their bit together, once the word line is up
  if (index === 1) { const o = (0.25 + 0.75 * Math.min(1, Math.max(0, (p - 0.45) / 0.15))).toFixed(2); cells.forEach((el) => { el.style.opacity = o; }); }
  // each valid page appears in the spare block when its copy lands; the new page comes last
  if (index === 4) copies.forEach((el, i) => { const t = LAND[i] ?? 1.02; el.style.opacity = Math.min(1, Math.max(0, (p - t) / 0.03)).toFixed(2); });
}
`,
  extraCss: `
.blk-ox{fill:var(--anatomy-shade-0);stroke:none}
.blk-ring{fill:var(--anatomy-faint);stroke:none}
.blk-film{fill:var(--anatomy-lo);stroke:none}
.blk-core{fill:var(--anatomy-shade-0);stroke:none}
.blk-cut{fill:var(--anatomy-shade-0);stroke:none}
.blk-cell{fill:var(--anatomy-mid);stroke:none}
.blk-page{fill:var(--anatomy-mid);stroke:none}
.blk-stale{fill:var(--anatomy-shade-0);stroke:none}
.hwf-card[data-on] .blk-ring{fill:color-mix(in srgb,var(--anatomy-lit) 45%,var(--anatomy-lit-top))}
.hwf-card[data-card="string"][data-on]+.hwf-card[data-card="page"]:not([data-on]) .blk-cell{opacity:0}
.hwf-card[data-on] .blk-film,.hwf-card[data-on] .blk-cell,.hwf-card[data-on] .blk-page{fill:var(--anatomy-lit)}
.hwf-card[data-on] .blk-stale{fill:var(--anatomy-lit-top)}
`,
});
