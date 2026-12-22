// Phase « Jusqu'au transistor » (c20–c24) of the CPU page journey, drawn with the anatomy
// skill, framed by ../journey.mjs.
// The object: a museum cross-section model on a plinth. On the left, a cutaway block of a
// die, cut open in terraces: the silicon substrate with its FinFETs (fins, gates wrapping
// them, source/drain epitaxy, contacts), then the copper interconnect stack, thin dense
// wires at the bottom, thick ones at the top, each layer at right angles to the one below,
// shown in section on the two cut faces. On the right, four specimens at a larger scale:
// a 16-bit slice of the 64-bit prefix adder, a CMOS NAND gate (4 transistors), a row of
// flip-flops on its clock line beside a register file macro, and a 6T SRAM cell of the L1.
// Scale: 1 unit ≈ 3.2 nm in the block (gate pitch 15 u = 48 nm, TSMC N3-class).
import { journey } from "../journey.mjs";

// ---------- world ----------
const PL = { x: -192, y: -108, w: 384, d: 214, r: 8 }; // plinth top at z = 0
const BX0 = -172, BX1 = -52; // the block
const F = [76, 36, 14, -8, -30, -52]; // front face (y) of each body; body k spans y [BY0, F[k]]
const BY0 = -88;
const Z = [4, 24, 38, 46, 58, 72, 90]; // body k spans z [Z[k], Z[k+1]]
const TOPZ = Z[6];
// wires of the layer that stands on body k (k = 1..5), standing on its top Z[k+1]
const WIRES = [
  null,
  { along: "x", pitch: 3.2, w: 1.6, h: 1.2, off: 0.6 }, // M1 on body 1
  { along: "y", pitch: 3.2, w: 1.6, h: 1.2, off: 1.2 }, // M2 on body 2
  { along: "x", pitch: 5, w: 2.6, h: 1.8, off: 1.5 }, // M3–M6 on body 3
  { along: "y", pitch: 8, w: 4, h: 2.4, off: 2 }, // M7–M12 on body 4
  { along: "x", pitch: 14, w: 9, h: 3.5, off: 3 }, // top thick layers on body 5
];
const FINS = [44, 52, 60, 68]; // fin centre lines (y) on the FEOL terrace
const FIN_W = 2, FIN_H = 4;
const GATE_X = Array.from({ length: 8 }, (_, g) => -166 + 15 * g); // gate pitch 15 u = 48 nm
const GATE_W = 3.6, GATE_H = 6.2;
const SUB = Z[1]; // top of the substrate = floor of the transistors

const J = await journey({
  page: "cpu",
  phase: "silicon",
  fit: [
    [PL.x, PL.y, -18], [PL.x + PL.w, PL.y, -18], [PL.x, PL.y + PL.d, -18], [PL.x + PL.w, PL.y + PL.d, -18],
    [BX0, BY0, TOPZ + 8], [BX1, BY0, TOPZ + 8], [BX0, F[0], TOPZ], [-48, -92, 98],
  ],
  azimuth: 45,
  elevation: 32,
  height: 580,
  pad: 12,
});
const { k, P, at, S, L, D, poly, card, flat } = J;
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
        // boxes that interpenetrate (a strap crossing a gate): the taller one is drawn last
        if (A.z1 !== B.z1) ij = A.z1 < B.z1, ji = !ij;
        else ij = key[i] <= key[j], ji = !ij;
      }
      if (ij) { after[i].push(j); indeg[j]++; } else { after[j].push(i); indeg[i]++; }
    }
  }
  const done = new Array(n).fill(false);
  const out = [];
  for (let c = 0; c < n; c++) {
    let best = -1;
    for (let i = 0; i < n; i++) if (!done[i] && indeg[i] === 0 && (best < 0 || key[i] < key[best])) best = i;
    if (best < 0) for (let i = 0; i < n; i++) if (!done[i] && (best < 0 || key[i] < key[best])) best = i; // a cycle: break it by depth
    done[best] = true;
    out.push(items[best].svg);
    for (const j of after[best]) indeg[j]--;
  }
  return out.join("");
}
const boxOf = (x0, y0, x1, y1, z0, z1) => ({ x0, y0, x1, y1, z0, z1 });
const planOf = (x0, y0, x1, y1, r = 0.2) => ({ x: x0, y: y0, w: x1 - x0, d: y1 - y0, r });
const slab = (b, tone = "mid", { steps = 2, bevel = 0, crease = "faint", r = 0.2, inner = "" } = {}) =>
  S(k.slabOf(planOf(b.x0, b.y0, b.x1, b.y1, r), b.z0, b.z1 - b.z0, P, steps, bevel), { tone, crease, inner });
// a rectangle drawn on a +x face (x = X) or a +y face (y = Y)
const onX = (X, y0, y1, z0, z1) => poly([[X, y0, z0], [X, y1, z0], [X, y1, z1], [X, y0, z1]], true);
const onY = (Y, x0, x1, z0, z1) => poly([[x0, Y, z0], [x1, Y, z0], [x1, Y, z1], [x0, Y, z1]], true);
// a lit overlay on the top of a box, flashed by the hooks when the pulse reaches it
const FLASH = [];
function flash(b, stepIndex, point) {
  FLASH.push({ step: stepIndex, at: point });
  const d = poly([[b.x0, b.y0, b.z1], [b.x1, b.y0, b.z1], [b.x1, b.y1, b.z1], [b.x0, b.y1, b.z1]], true);
  return `<path class="slc-flash" data-flash="${FLASH.length - 1}" d="${d}"/>`;
}

// ---------- the plinth ----------
function plinth() {
  const out = [`<path class="iso-halo" d="${k.haloOf(PL, -18, 18, P)}"/>`];
  const feet = k.corners(PL, 20).sort((a, b) => dep(...a) - dep(...b));
  for (const [x, y] of feet) {
    out.push(S(k.cylinder(x, y, 8, -18, 1.4, P, 28), { tone: "lo" }));
    out.push(S(k.cylinder(x, y, 6, -16.6, 2.6, P, 28), { tone: "lo" }));
  }
  out.push(S(k.slabOf(PL, -14, 14, P, 8, 1.6), { tone: "mid", inner: L(k.sideSeam(PL, -7, P, 8), { tone: "faint" }) }));
  out.push(L(k.planOutline(k.insetPlan(PL, 5), 0, P, 6), { tone: "faint" }));
  const screws = k.corners(PL, 10);
  out.push(L(screws.map(([x, y]) => k.ring(x, y, 2.2, 0, P, 16)).join(""), { tone: "lo" }));
  out.push(D(screws.map(([x, y]) => at([x, y, 0])), { size: 0.5 }));
  return out.join("");
}
function plinthFront() {
  const out = [];
  // the long ruler along the front edge: 1 tick = 10 u
  const strip = { x: -176, y: 88, w: 352, d: 8, r: 1 };
  out.push(S(k.slabOf(strip, 0, 0.6, P, 3), { tone: "lo", crease: "none" }));
  const t = k.topTicks(strip.x + 4, strip.x + strip.w - 4, 4, 5, strip.y + 0.6, 0.6, [2.2, 4], P);
  out.push(L(t.minor, { tone: "lo" }), L(t.major, { tone: "mid" }));
  // label plate of the model, in front of the flip-flops
  const plate = { x: -22, y: 60, w: 84, d: 20, r: 2 };
  out.push(S(k.slabOf(plate, 0, 1, P, 4, 0.4), { tone: "mid" }));
  out.push(L(k.planOutline(k.insetPlan(plate, 1.8), 1, P, 4), { tone: "faint" }));
  out.push(L([[-14, 65.5, 52], [-14, 70, 36], [-14, 74.5, 44]].map(([x, y, w]) => k.lineOnTop([x, y], [x + w, y], 1, P)).join(""), { tone: "lo", free: true }));
  out.push(D([at([plate.x + 4, plate.y + plate.d / 2, 1]), at([plate.x + plate.w - 4, plate.y + plate.d / 2, 1])], { size: 0.5 }));
  return out.join("");
}

// ---------- the cutaway block ----------
const BASE = { x: -180, y: -96, w: 136, d: 182, r: 3 };
function blockBase() {
  const out = [S(k.slabOf(BASE, 0, Z[0], P, 4, 0.6), { tone: "lo" })];
  const sc = k.corners(BASE, 3.6);
  out.push(L(sc.map(([x, y]) => k.ring(x, y, 1.6, Z[0], P, 14)).join(""), { tone: "lo" }), D(sc.map(([x, y]) => at([x, y, Z[0]])), { size: 0.45 }));
  return out.join("");
}
// the nm ruler on the base plate, in front of the transistors: minor tick 3 u ≈ 10 nm, major 15 u = 48 nm (one gate pitch)
const RULER = { x: BX0, y: 78.5, w: BX1 - BX0, d: 5, r: 0.6 };
function blockRuler() {
  const out = [S(k.slabOf(RULER, Z[0], 0.6, P, 2), { tone: "mid", crease: "none" })];
  const t = k.topTicks(BX0 + 6 + GATE_W / 2 - 15, BX1, 3, 5, RULER.y + 0.4, Z[0] + 0.6, [1.4, 2.8], P);
  out.push(L(t.minor, { tone: "lo" }), L(t.major, { tone: "hi" }));
  return card("process-node", out.join(""));
}
// the height gauge at the back right corner: one tick per layer boundary
const GAUGE = { x: -49, y: -94, w: 3.4, d: 5, r: 0.4 };
function gauge() {
  const out = [S(k.slabOf(GAUGE, Z[0], TOPZ + 2 - Z[0], P, 2, 0.3), { tone: "mid" })];
  const X = GAUGE.x + GAUGE.w;
  const ticks = [];
  for (let z = Z[0] + 2; z <= TOPZ; z += 2) ticks.push(poly([[X, GAUGE.y, z], [X, GAUGE.y + (Z.includes(z) ? 3.4 : 1.6), z]]));
  out.push(L(ticks.join(""), { tone: "lo" }));
  out.push(L(Z.slice(1).map((z) => poly([[X, GAUGE.y, z], [X, GAUGE.y + 3.4, z]])).join(""), { tone: "mid" }));
  return card("process-node", out.join(""));
}

function wirePositions(lo, hi, pitch, off) {
  const out = [];
  for (let p = lo + off; p + 0.5 < hi; p += pitch) out.push(p);
  return out;
}
const XW = (layer) => wirePositions(BX0, BX1, layer.pitch, layer.off); // x of wires along y
const YW = (layer) => wirePositions(BY0, BY0 + 166, layer.pitch, layer.off); // y of wires along x

function block() {
  const items = [];
  // bodies, with the sections of the wires below them on their cut faces
  for (let kb = 0; kb < 6; kb++) {
    const b = boxOf(BX0, BY0, BX1, F[kb], Z[kb], Z[kb + 1]);
    const sec = [];
    const under = WIRES[kb - 1 + 0] && kb >= 2 ? WIRES[kb - 1] : null; // the layer standing at this body's floor
    if (kb === 0) {
      // substrate: STI bottom and the wells, a seam round the two cut faces
      sec.push(L(poly([[BX0, F[0], 17], [BX1, F[0], 17], [BX1, BY0, 17]]), { tone: "faint" }));
      sec.push(L(poly([[BX0, F[0], 10], [BX1, F[0], 10], [BX1, BY0, 10]]), { tone: "faint" }));
    } else if (kb === 1) {
      // the transistor level, buried: gates cut on the +y face, fins cut on the +x face
      const r = [];
      for (const gx of GATE_X) r.push(onY(F[1], gx, gx + GATE_W, SUB, SUB + GATE_H));
      for (let i = 0; i + 1 < GATE_X.length; i++) {
        const cx = (GATE_X[i] + GATE_W + GATE_X[i + 1]) / 2;
        r.push(onY(F[1], cx - 1.5, cx + 1.5, SUB + 5, SUB + 7.6));
      }
      for (let y = FINS[0] - 8 * 16; y < F[1] - 1; y += 8) if (y - FIN_W / 2 > BY0) r.push(onX(BX1, y - FIN_W / 2, y + FIN_W / 2, SUB, SUB + FIN_H));
      sec.push(`<path class="slc-cu" d="${r.join("")}"/>`);
    } else if (under) {
      const r = [];
      if (under.along === "x") for (const y of YW(under)) { if (y + under.w < F[kb] - 0.3) r.push(onX(BX1, y, y + under.w, Z[kb], Z[kb] + under.h)); }
      else for (const x of XW(under)) r.push(onY(F[kb], x, x + under.w, Z[kb], Z[kb] + under.h));
      // vias down to the layer below, every other wire
      const v = [];
      if (under.along === "x") YW(under).forEach((y, i) => { if (i % 3 === 1 && y + under.w < F[kb] - 0.3) v.push(onX(BX1, y + under.w * 0.25, y + under.w * 0.75, Z[kb] - under.h * 0.8, Z[kb])); });
      else XW(under).forEach((x, i) => { if (i % 3 === 1) v.push(onY(F[kb], x + under.w * 0.25, x + under.w * 0.75, Z[kb] - under.h * 0.8, Z[kb])); });
      sec.push(`<path class="slc-cu" d="${r.join("")}"/>`, `<path class="slc-via" d="${v.join("")}"/>`);
    }
    items.push({ box: b, svg: card("die", slab(b, "mid", { crease: "faint", inner: sec.join("") })) });
  }
  // wires on each terrace (and on the top), with via stubs
  for (let kb = 1; kb < 6; kb++) {
    const W = WIRES[kb];
    const z0 = Z[kb + 1];
    const yFront = F[kb], yBack = kb < 5 ? F[kb + 1] : BY0;
    if (W.along === "x") {
      for (const y of YW(W)) {
        if (y < yBack || y + W.w > yFront) continue;
        const b = boxOf(BX0, y, BX1, y + W.w, z0, z0 + W.h);
        const vias = [];
        for (let x = BX0 + 9 + ((y * 7) % 11 + 11) % 11; x < BX1 - 4; x += 23 + W.pitch * 2) vias.push([x, y + W.w / 2]);
        const vs = vias.map(([x, yy]) => S(k.slabOf(planOf(x - W.w * 0.3, yy - W.w * 0.3, x + W.w * 0.3, yy + W.w * 0.3, 0.1), z0 + W.h, Math.min(1.2, W.h * 0.6), P, 1), { tone: "lo", crease: "none" })).join("");
        items.push({ box: boxOf(BX0, y, BX1, y + W.w, z0, z0 + W.h + 1.2), svg: card("die", slab(b, "mid", { crease: "faint" }) + vs) });
      }
    } else {
      for (const x of XW(W)) {
        const b = boxOf(x, yBack, x + W.w, yFront, z0, z0 + W.h);
        const vy = yBack + 5 + ((x * 3) % 9 + 9) % 9;
        const vs = S(k.slabOf(planOf(x + W.w * 0.2, vy, x + W.w * 0.8, vy + W.w * 0.6, 0.1), z0 + W.h, Math.min(1.2, W.h * 0.5), P, 1), { tone: "lo", crease: "none" });
        items.push({ box: boxOf(x, yBack, x + W.w, yFront, z0, z0 + W.h + 1.2), svg: card("die", slab(b, "mid", { crease: "faint" }) + vs) });
      }
    }
  }
  // C4 bumps on the top pads
  for (const [x, y] of [[-150, -80.5], [-112, -80.5], [-74, -80.5], [-131, -66.5], [-93, -66.5]]) {
    const z0 = TOPZ + WIRES[5].h;
    items.push({ box: boxOf(x - 4, y - 4, x + 4, y + 4, z0, z0 + 4), svg: card("die", S(k.cylinder(x, y, 4, z0, 4, P, 24, 0.6), { tone: "mid" }) + D([at([x, y, z0 + 4])], { size: 0.4, tone: "lo" })) });
  }
  // the transistors on the front terrace
  const y0 = F[1], y1 = F[0];
  const fz = SUB + FIN_H;
  const gaps = [[BX0, GATE_X[0]]];
  for (let i = 0; i + 1 < GATE_X.length; i++) gaps.push([GATE_X[i] + GATE_W, GATE_X[i + 1]]);
  gaps.push([GATE_X[GATE_X.length - 1] + GATE_W, BX1]);
  gaps.forEach(([a, b], gi) => {
    const inner = gi > 0 && gi < gaps.length - 1;
    for (const fy of FINS) {
      const fy0 = fy - FIN_W / 2, fy1 = fy + FIN_W / 2;
      if (!inner) {
        items.push({ box: boxOf(a, fy0, b, fy1, SUB, fz), svg: card("transistor", slab(boxOf(a, fy0, b, fy1, SUB, fz), "mid", { crease: "faint" })) });
        continue;
      }
      const e0 = a + 1.6, e1 = b - 1.6;
      items.push({ box: boxOf(a, fy0, e0, fy1, SUB, fz), svg: card("transistor", slab(boxOf(a, fy0, e0, fy1, SUB, fz), "mid", { crease: "none" })) });
      items.push({ box: boxOf(e1, fy0, b, fy1, SUB, fz), svg: card("transistor", slab(boxOf(e1, fy0, b, fy1, SUB, fz), "mid", { crease: "none" })) });
      const epi = boxOf(e0, fy - 2.6, e1, fy + 2.6, SUB, SUB + 5);
      const cx = (a + b) / 2;
      const con = boxOf(cx - 1.6, fy - 1.6, cx + 1.6, fy + 1.6, epi.z1, SUB + 7.6);
      items.push({ box: boxOf(e0, fy - 2.6, e1, fy + 2.6, SUB, SUB + 7.6), svg: card("transistor", slab(epi, "mid", { bevel: 0.8, crease: "faint", steps: 2 }) + slab(con, "lo", { crease: "none" })) });
    }
  });
  GATE_X.forEach((gx, gi) => {
    const g = boxOf(gx, y0, gx + GATE_W, y1, SUB, SUB + GATE_H);
    const cap = gi === 4 ? `<path class="slc-gate" d="${poly([[gx, y0, g.z1], [gx + GATE_W, y0, g.z1], [gx + GATE_W, y1, g.z1], [gx, y1, g.z1]], true)}"/>` : "";
    // the gate wraps each fin: a seam where the gate's sides meet the fin
    const wraps = FINS.map((fy) => poly([[gx + GATE_W, fy - FIN_W / 2 - 0.6, SUB], [gx + GATE_W, fy - FIN_W / 2 - 0.6, fz + 0.8], [gx + GATE_W, fy + FIN_W / 2 + 0.6, fz + 0.8], [gx + GATE_W, fy + FIN_W / 2 + 0.6, SUB]])).join("");
    items.push({ box: g, svg: card("transistor", slab(g, "mid", { crease: "faint", inner: L(wraps, { tone: "lo" }) }) + cap) });
  });
  return paint(items);
}

// ---------- the specimens: a tile with a silicon plate and a nm ruler ----------
const TB = 8; // height of a specimen's pedestal
const ZP = TB + 2; // top of its silicon plate
function tile(T, ids, plateIds = ids) {
  const out = [`<path class="iso-halo" d="${k.haloOf(T, 0, TB, P)}"/>`];
  out.push(card(ids, S(k.slabOf(T, 0, TB, P, 4, 0.8), { tone: "lo", inner: L(k.sideSeam(T, 2.4, P, 4), { tone: "faint" }) })));
  const plate = { x: T.x + 4, y: T.y + 4, w: T.w - 8, d: T.d - 13, r: 0.8 };
  out.push(card(plateIds, S(k.slabOf(plate, TB, 2, P, 2, 0.3), { tone: "mid", crease: "faint" })));
  const strip = { x: T.x + 6, y: T.y + T.d - 7.5, w: T.w - 12, d: 4.6, r: 0.5 };
  out.push(S(k.slabOf(strip, TB, 0.5, P, 2), { tone: "mid", crease: "none" }));
  const t = k.topTicks(strip.x + 2, strip.x + strip.w - 2, 2, 5, strip.y + 0.3, TB + 0.5, [1.2, 2.4], P);
  out.push(L(t.minor, { tone: "lo" }), L(t.major, { tone: "mid" }));
  const sc = [[T.x + 2, T.y + 2], [T.x + T.w - 2, T.y + 2], [T.x + 2, T.y + T.d - 2], [T.x + T.w - 2, T.y + T.d - 2]];
  out.push(D(sc.map(([x, y]) => at([x, y, TB])), { size: 0.45 }));
  return { svg: out.join(""), plate };
}
const H1 = 3, HP = 1.6, H2 = 5.6; // heights: metal 1, poly, metal 2 above the plate
const metalSlab = (b, tone = "mid") => slab(b, tone, { crease: "faint" });
function ring2(pts, z0, h, tone = "mid") {
  return S(k.extrude(pts, z0, h, P, { convex: false }), { tone, crease: "faint" });
}
const bbox = (pts) => ({ x0: Math.min(...pts.map((p) => p[0])), x1: Math.max(...pts.map((p) => p[0])), y0: Math.min(...pts.map((p) => p[1])), y1: Math.max(...pts.map((p) => p[1])) });
// a contact or via mark on a metal top: a small square with a dot
function mark(x, y, z, s = 1.6) {
  return L(poly([[x - s, y - s, z], [x + s, y - s, z], [x + s, y + s, z], [x - s, y + s, z]], true), { tone: "lo" }) + D([at([x, y, z])], { size: 0.35, tone: "lo" });
}

// --- adder: a 16-bit slice of the 64-bit Kogge–Stone adder (PG row, 4 prefix levels, sum row)
const AT = { x: -30, y: -98, w: 100, d: 86, r: 2 };
const ADD = { x0: -24, pitch: 5.6, y0: -91, row: 11.4, cw: 4.2, cd: 6 };
const cellBox = (r, i, small) => {
  const cx = ADD.x0 + ADD.pitch * (i + 0.5), cy = ADD.y0 + ADD.row * r + ADD.cd / 2;
  const w = small ? 2.4 : ADD.cw, d = small ? 3.2 : ADD.cd, h = small ? 1.4 : 2.4;
  return boxOf(cx - w / 2, cy - d / 2, cx + w / 2, cy + d / 2, ZP, ZP + h);
};
const isPrefix = (r, i) => r === 0 || r === 5 || i >= 2 ** (r - 1);
const CARRY = [[0, 0], [1, 1], [2, 3], [3, 7], [4, 15], [5, 15]];
function adder() {
  const { svg, plate } = tile(AT, "alu", "alu");
  const out = [svg];
  // wires between the levels, on the plate: straight down, and the diagonal from i − 2^(l−1)
  const wires = [];
  const lit = [];
  for (let r = 0; r < 5; r++) {
    for (let i = 0; i < 16; i++) {
      const a = cellBox(r, i, !isPrefix(r, i)), b = cellBox(r + 1, i, !isPrefix(r + 1, i));
      const xa = (a.x0 + a.x1) / 2;
      wires.push(poly([[xa, a.y1, ZP], [xa, b.y0, ZP]]));
      if (r < 4 && i >= 2 ** r) {
        const s = cellBox(r, i - 2 ** r, !isPrefix(r, i - 2 ** r));
        const seg = poly([[(s.x0 + s.x1) / 2 + 0.8, s.y1, ZP], [xa - 0.8, b.y0, ZP]]);
        (CARRY.some(([cr, ci], n) => cr === r && ci === i - 2 ** r && CARRY[n + 1]?.[1] === i) ? lit : wires).push(seg);
      }
    }
  }
  out.push(card("adder", L(wires.join(""), { tone: "faint" }) + L(lit.join(""), { tone: "lo" })));
  const cells = [];
  for (let r = 0; r < 6; r++) {
    for (let i = 0; i < 16; i++) {
      const small = !isPrefix(r, i);
      const b = cellBox(r, i, small);
      const onPath = CARRY.findIndex(([cr, ci]) => cr === r && ci === i);
      const deco = !small ? L(k.planOutline(planOf(b.x0 + 0.8, b.y0 + 0.8, b.x1 - 0.8, b.y1 - 0.8, 0.2), b.z1, P, 1), { tone: "faint" }) : "";
      const fl = onPath >= 0 ? flash(b, 0, [(b.x0 + b.x1) / 2, (b.y0 + b.y1) / 2, b.z1]) : "";
      cells.push(card("adder", slab(b, r === 0 || r === 5 ? "mid" : small ? "lo" : "hi", { crease: "faint" }) + deco + fl));
    }
  }
  out.push(cells.join(""));
  return out.join("");
}
const cellTop = (r, i) => { const b = cellBox(r, i, !isPrefix(r, i)); return [(b.x0 + b.x1) / 2, (b.y0 + b.y1) / 2, b.z1]; };

// --- flip-flops on their clock line, and the register file macro
const FT = { x: -30, y: -4, w: 100, d: 56, r: 2 };
const FF_X = Array.from({ length: 6 }, (_, i) => -14 + i * 9.4);
const FF = { w: 7.2, y0: 6, y1: 22, h: 3.2 };
const SPINE = { y0: 30, y1: 32 };
const DRV = boxOf(-24, 27, -17, 35, ZP, ZP + 2.6);
const RF = boxOf(44, 4, 64, 39, ZP, ZP + 2.8);
function flops() {
  const { svg } = tile(FT, "flip-flop register-file clock", "flip-flop register-file clock");
  const items = [];
  // D inputs from the adder, along y, from the plate's back edge to each flop
  const din = FF_X.map((x) => poly([[x + FF.w / 2, 0, ZP], [x + FF.w / 2, FF.y0, ZP]])).join("");
  const ffs = FF_X.map((x, i) => {
    const b = boxOf(x, FF.y0, x + FF.w, FF.y1, ZP, ZP + FF.h);
    const top = b.z1;
    // master and slave latches: a seam across the top, and the clock pin
    const deco = L(poly([[x, (FF.y0 + FF.y1) / 2, top], [x + FF.w, (FF.y0 + FF.y1) / 2, top]]), { tone: "lo" }) + D([at([x + FF.w / 2, FF.y1 - 2, top]), at([x + FF.w / 2, FF.y0 + 2, top])], { size: 0.45, tone: "lo" });
    return { box: b, svg: card("flip-flop", slab(b, "hi", { crease: "faint" }) + deco + flash(b, 2, [x + FF.w / 2, (SPINE.y0 + SPINE.y1) / 2, ZP + 0.8])) };
  });
  items.push(...ffs);
  // the clock: a driver, a spine along x, a branch up to each flop and one to the register file
  items.push({ box: DRV, svg: card("clock", slab(DRV, "mid", { bevel: 0.4 }) + D([at([(DRV.x0 + DRV.x1) / 2, (DRV.y0 + DRV.y1) / 2, DRV.z1])], { size: 0.5 })) });
  const spine = boxOf(DRV.x1, SPINE.y0, RF.x0, SPINE.y1, ZP, ZP + 0.9);
  items.push({ box: spine, svg: card("clock", slab(spine, "mid", { crease: "none" })) });
  FF_X.forEach((x) => {
    const br = boxOf(x + FF.w / 2 - 0.6, FF.y1, x + FF.w / 2 + 0.6, SPINE.y0, ZP, ZP + 0.9);
    items.push({ box: br, svg: card("clock", slab(br, "mid", { crease: "none" })) });
  });
  // register file: an array of bit cells, word lines across, bit lines down, port drivers at the edge
  const rfTop = RF.z1;
  const grid = [];
  for (let y = RF.y0 + 3; y < RF.y1 - 4; y += 2.6) grid.push(poly([[RF.x0 + 3.5, y, rfTop], [RF.x1, y, rfTop]]));
  for (let x = RF.x0 + 3.5; x <= RF.x1 - 1; x += 2.75) grid.push(poly([[x, RF.y0 + 3, rfTop], [x, RF.y1, rfTop]]));
  const ports = [];
  for (let y = RF.y0 + 3; y < RF.y1 - 4; y += 2.6) ports.push(at([RF.x0 + 1.8, y + 1.3, rfTop]));
  items.push({ box: RF, svg: card("register-file", slab(RF, "mid", { crease: "faint", inner: "" }) + L(grid.join(""), { tone: "faint" }) + L(poly([[RF.x0, RF.y0 + 3, rfTop], [RF.x1, RF.y0 + 3, rfTop]]) + poly([[RF.x0 + 3.5, RF.y0, rfTop], [RF.x0 + 3.5, RF.y1, rfTop]]), { tone: "lo" }) + D(ports, { size: 0.35, tone: "mid" })) });
  // Q outputs: from each flop to the register file's write port row along the back
  return svg + card("flip-flop", L(din, { tone: "lo" })) + paint(items);
}

// --- NAND gate: 2 PMOS in parallel to VDD, 2 NMOS in series to GND
const NT = { x: 80, y: -98, w: 104, d: 86, r: 2 };
const NO = [86, -92]; // layout origin on the plate
const nx = (u) => NO[0] + u, ny = (v) => NO[1] + v;
const nb = (u0, v0, u1, v1, z0, z1) => boxOf(nx(u0), ny(v0), nx(u1), ny(v1), z0, z1);
function nand() {
  const { svg } = tile(NT, "logic-gate");
  const out = [svg];
  // diffusions, drawn flush on the plate
  const diff = [[18, 12, 74, 24], [18, 40, 74, 52]].map(([u0, v0, u1, v1]) => flat0(nx(u0), ny(v0), nx(u1), ny(v1)));
  out.push(card("transistor logic-gate", `<path class="slc-diff" d="${diff.join("")}"/>` + L(diff.join(""), { tone: "lo" })));
  const items = [];
  // poly gates A and B, with their input pads
  for (const [u, pad] of [[33, [30, 26, 40, 31]], [53, [50, 26, 60, 31]]]) {
    const g = nb(u, 9, u + 4, 60, ZP, ZP + HP);
    items.push({ box: g, svg: card("transistor logic-gate", slab(g, "hi", { crease: "faint" })) });
    const p = nb(pad[0], pad[1], pad[2], pad[3], ZP, ZP + HP + 0.01);
    items.push({ box: p, svg: card("logic-gate", slab(p, "hi", { crease: "faint" }) + mark(nx((pad[0] + pad[2]) / 2), ny((pad[1] + pad[3]) / 2), p.z1, 1.2)) });
  }
  // metal 1: VDD rail, GND rail, straps, the output, the two inputs
  const m = (u0, v0, u1, v1, ids = "logic-gate", marks = []) => {
    const b = nb(u0, v0, u1, v1, ZP, ZP + H1);
    items.push({ box: b, svg: card(ids, metalSlab(b) + marks.map(([u, v]) => mark(nx(u), ny(v), b.z1)).join("")) });
  };
  m(2, 3, 90, 8);
  m(23.5, 8, 27.5, 20, "logic-gate", [[25.5, 18]]);
  m(63.5, 8, 67.5, 20, "logic-gate", [[65.5, 18]]);
  m(2, 63, 90, 68);
  m(23.5, 44, 27.5, 63, "logic-gate", [[25.5, 46]]);
  m(0, 28, 30, 30.6);
  m(60, 28, 92, 30.6);
  const outRing = [[43, 16], [47, 16], [47, 33], [88, 33], [88, 37], [67.5, 37], [67.5, 48], [63.5, 48], [63.5, 37], [43, 37]].map(([u, v]) => [nx(u), ny(v)]);
  const ob = bbox(outRing);
  items.push({ box: { ...ob, z0: ZP, z1: ZP + H1 + 0.01 }, svg: card("logic-gate", ring2(outRing, ZP, H1 + 0.01, "hi") + mark(nx(45), ny(18), ZP + H1 + 0.01) + mark(nx(65.5), ny(46), ZP + H1 + 0.01)) });
  out.push(paint(items));
  return out.join("");
}
function flat0(x0, y0, x1, y1) {
  return poly([[x0, y0, ZP], [x1, y0, ZP], [x1, y1, ZP], [x0, y1, ZP]], true);
}

// --- 6T SRAM cell: two cross-coupled inverters, two access transistors, word line, bit lines
const ST = { x: 80, y: -4, w: 104, d: 90, r: 2 };
const SO = [86, 2], SK = 0.92;
const sx = (u) => SO[0] + u * SK, sy = (v) => SO[1] + v * SK;
const sb = (u0, v0, u1, v1, z0, z1) => boxOf(sx(u0), sy(v0), sx(u1), sy(v1), z0, z1);
function sram() {
  const { svg } = tile(ST, "l1");
  const out = [svg];
  // neighbour cells of the array, mirrored: their boundaries on the plate
  const bound = [sx(0), sy(0), sx(100), sy(76)];
  out.push(card("l1", L(poly([[bound[0], bound[1], ZP], [bound[2], bound[1], ZP], [bound[2], bound[3], ZP], [bound[0], bound[3], ZP]], true), { tone: "faint" })));
  const diff = [[16, 4, 26, 62], [74, 4, 84, 62], [36, 18, 42, 52], [58, 18, 64, 52]].map(([u0, v0, u1, v1]) => flat0(sx(u0), sy(v0), sx(u1), sy(v1)));
  out.push(card("sram-cell", `<path class="slc-diff" d="${diff.join("")}"/>` + L(diff.join(""), { tone: "lo" })));
  const items = [];
  // word line (poly) across both access transistors, the two inverter gates
  const wl = sb(10, 12, 90, 16, ZP, ZP + HP);
  items.push({ box: wl, svg: card("sram-cell", slab(wl, "hi", { crease: "faint" }) + `<path class="slc-wl" d="${poly([[wl.x0, wl.y0, wl.z1], [wl.x1, wl.y0, wl.z1], [wl.x1, wl.y1, wl.z1], [wl.x0, wl.y1, wl.z1]], true)}"/>`) });
  for (const [u0, u1] of [[12, 46], [54, 88]]) {
    const g = sb(u0, 34, u1, 38, ZP, ZP + HP);
    items.push({ box: g, svg: card("sram-cell", slab(g, "mid", { crease: "faint" })) });
  }
  // metal 1: storage node Q (to gate R), node Q̄, VDD, GND, bit line jogs
  const m1 = (ring, marks, tone = "mid") => {
    const pts = ring.map(([u, v]) => [sx(u), sy(v)]);
    items.push({ box: { ...bbox(pts), z0: ZP, z1: ZP + H1 }, svg: card("sram-cell", ring2(pts, ZP, H1, tone) + marks.map(([u, v]) => mark(sx(u), sy(v), ZP + H1, 1.2)).join("")) });
  };
  m1([[17, 21], [58, 21], [58, 38], [54, 38], [54, 27], [17, 27]], [[21, 24], [39, 24], [56, 36]], "hi");
  m1([[60, 21], [83, 21], [83, 27], [60, 27]], [[61, 24], [79, 24]], "hi");
  m1([[34, 43], [66, 43], [66, 49], [34, 49]], [[39, 46], [61, 46]]);
  m1([[14, 53], [86, 53], [86, 59], [14, 59]], [[21, 56], [79, 56]]);
  m1([[9, 5], [24, 5], [24, 11], [9, 11]], [[21, 8]]);
  m1([[76, 5], [91, 5], [91, 11], [76, 11]], [[79, 8]]);
  // metal 2: the bridge from Q̄ to the left gate, and the two bit lines
  const m2 = (ring, marks, tone = "mid") => {
    const pts = ring.map(([u, v]) => [sx(u), sy(v)]);
    items.push({ box: { ...bbox(pts), z0: ZP, z1: ZP + H2 }, svg: card("sram-cell", ring2(pts, ZP + H2 - 1.2, 1.2, tone) + marks.map(([u, v]) => mark(sx(u), sy(v), ZP + H2, 1.1)).join("")) });
  };
  m2([[59, 22], [63, 22], [63, 32], [46, 32], [46, 38], [42, 38], [42, 28], [59, 28]], [[61, 24.5], [44, 35.5]], "hi");
  for (const [u0, u1] of [[4, 10], [90, 96]]) {
    const b = sb(u0, 0, u1, 76, ZP + H2 - 1.4, ZP + H2);
    // a bit line stands on its vias: drawn as a bar raised over the plate on posts
    const posts = [8, 40, 70].map((v) => S(k.slabOf(planOf(sx(u0 + 2), sy(v), sx(u1 - 2), sy(v + 2.4), 0.1), ZP, H2 - 1.4, P, 1), { tone: "lo", crease: "none" })).join("");
    items.push({ box: { ...b, z0: ZP }, svg: card("sram-cell", posts + slab(b, "mid", { crease: "faint" }) + `<path class="slc-bl" d="${poly([[b.x0, b.y0, b.z1], [b.x1, b.y0, b.z1], [b.x1, b.y1, b.z1], [b.x0, b.y1, b.z1]], true)}"/>`) });
  }
  out.push(paint(items));
  return out.join("");
}

// ---------- signal paths ----------
const c20 = [];
CARRY.forEach(([r, i], n) => {
  const t = cellTop(r, i);
  if (n > 0) {
    const [pr, pi] = CARRY[n - 1];
    const a = cellBox(pr, pi, !isPrefix(pr, pi)), b = cellBox(r, i, !isPrefix(r, i));
    const xa = (a.x0 + a.x1) / 2 + (pi !== i ? 0.8 : 0), xb = (b.x0 + b.x1) / 2 - (pi !== i ? 0.8 : 0);
    c20.push([xa, a.y1, ZP], [xb, b.y0, ZP]);
  }
  c20.push(t);
});
const c21 = [
  [nx(10), ny(5.5), ZP + H1], [nx(25.5), ny(5.5), ZP + H1], [nx(25.5), ny(18), ZP + H1], [nx(25.5), ny(18), ZP],
  [nx(45), ny(18), ZP], [nx(45), ny(18), ZP + H1], [nx(45), ny(35), ZP + H1], [nx(65.5), ny(35), ZP + H1], [nx(65.5), ny(46), ZP + H1], [nx(65.5), ny(46), ZP],
  [nx(25.5), ny(46), ZP], [nx(25.5), ny(46), ZP + H1], [nx(25.5), ny(65.5), ZP + H1], [nx(10), ny(65.5), ZP + H1],
];
const spineZ = ZP + 0.9, spineY = (SPINE.y0 + SPINE.y1) / 2;
const c22 = [[(DRV.x0 + DRV.x1) / 2, (DRV.y0 + DRV.y1) / 2, DRV.z1], [DRV.x1, spineY, spineZ]];
FF_X.forEach((x) => { const cx = x + FF.w / 2; c22.push([cx, spineY, spineZ], [cx, FF.y1, spineZ], [cx, (FF.y0 + FF.y1) / 2, ZP + FF.h], [cx, FF.y1, spineZ], [cx, spineY, spineZ]); });
c22.push([RF.x0, spineY, spineZ], [RF.x0 + 3.5, spineY, RF.z1]);
const c23 = [
  [sx(10), sy(14), ZP + HP], [sx(21), sy(14), ZP + HP], [sx(21), sy(24), ZP + H1], [sx(21), sy(14), ZP + HP], [sx(21), sy(8), ZP + H1],
  [sx(7), sy(8), ZP + H2], [sx(7), sy(76), ZP + H2],
];
const FIN_Y = FINS[1];
const gx = GATE_X[4];
const c24 = [
  [gx - 5.7, FIN_Y, SUB + 7.6], [gx - 5.7, FIN_Y, SUB + 5], [gx - 1, FIN_Y, SUB + FIN_H], [gx + GATE_W / 2, FIN_Y, SUB + GATE_H],
  [gx + GATE_W + 1, FIN_Y, SUB + FIN_H], [gx + GATE_W + 5.7, FIN_Y, SUB + 5], [gx + GATE_W + 5.7, FIN_Y, SUB + 7.6],
  // up through the stack: the terraces' risers, one layer at a time
  [gx + GATE_W + 5.7, F[1], Z[2]], [gx + GATE_W + 5.7, F[2] + 2, Z[3]], [gx + GATE_W + 5.7, F[3] + 2, Z[4]], [gx + GATE_W + 5.7, F[4] + 2, Z[5]],
  [gx + GATE_W + 5.7, F[5] + 2, Z[6]], [-93, -66.5, TOPZ + WIRES[5].h + 4],
];

// flash thresholds: fraction of the screen path at which the pulse reaches each overlay
const PATHS = { c20, c21, c22, c23, c24 };
const ORDER = ["c20", "c21", "c22", "c23", "c24"];
function fractions() {
  return FLASH.map(({ step, at: p }) => {
    const pts = PATHS[ORDER[step]].map((q) => at(q));
    const s = at(p);
    let acc = 0, best = 0, bestD = Infinity;
    const lens = [0];
    for (let i = 1; i < pts.length; i++) { acc += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); lens.push(acc); }
    pts.forEach((q, i) => { const d = Math.hypot(q[0] - s[0], q[1] - s[1]); if (d < bestD) { bestD = d; best = i; } });
    return { step, t: +(lens[best] / (acc || 1)).toFixed(3) };
  });
}

// ---------- assemble ----------
const bodySvg = [plinth(), blockBase(), gauge(), block(), blockRuler(), adder(), flops(), nand(), sram(), plinthFront()];
const FR = fractions();
const topOf = (b) => [(b.x0 + b.x1) / 2, (b.y0 + b.y1) / 2, b.z1];

J.write({
  file: "silicon",
  fig: "Fig 5",
  title: "Jusqu'au transistor",
  label:
    "Une maquette en coupe sur un socle, comme dans un musée. À gauche, un bloc de silicium découpé en gradins : en bas le substrat et ses transistors FinFET (ailettes de silicium, grilles qui les enveloppent, épitaxies de source et de drain, contacts), au-dessus l'empilement des couches de cuivre, fines et serrées en bas, épaisses en haut, chacune perpendiculaire à la précédente, visibles en coupe sur les deux faces. À droite, quatre échantillons agrandis : une tranche de 16 bits de l'additionneur, une porte NAND CMOS de quatre transistors, une rangée de bascules sur leur ligne d'horloge à côté du fichier de registres, et une cellule SRAM à six transistors. Des règles graduées donnent l'échelle.",
  caption:
    "Maquette en coupe d'une puce gravée en procédé « 3 nm » (classe TSMC N3, celle des cœurs de CPU de bureau récents) : sur la règle du bloc, un grand trait tous les 48 nm, le pas des grilles. Les échantillons sont agrandis : une tranche de 16 bits de l'additionneur à retenue anticipée (4 niveaux ici, 6 pour 64 bits), une NAND, des bascules, une cellule SRAM 6T d'environ 0,02 µm².",
  body: bodySvg,
  paths: PATHS,
  readouts: {
    c20: "64 bits · 6 niveaux de retenue",
    c21: "2 PMOS en parallèle · 2 NMOS en série",
    c22: "4 GHz → un front toutes les 250 ps",
    c23: "6 transistors · ≈ 0,02 µm² par bit",
    c24: "pas de grille ≈ 48 nm · ≈ 0,7 V",
  },
  holds: { c22: 1.6, c23: 1.4, c24: 1.4 },
  anchors: {
    adder: cellTop(3, 9),
    alu: [AT.x + 6, AT.y + AT.d - 2, TB],
    "logic-gate": [nx(70), ny(35), ZP + H1],
    transistor: [gx + GATE_W / 2, (F[0] + F[1]) / 2 + 12, SUB + GATE_H],
    "flip-flop": [FF_X[2] + FF.w / 2, FF.y0 + 4, ZP + FF.h],
    "register-file": topOf(RF),
    clock: topOf(DRV),
    "sram-cell": [sx(50), sy(14), ZP + HP],
    l1: [ST.x + ST.w - 6, ST.y + ST.d - 2, TB],
    "process-node": [RULER.x + 20, RULER.y + RULER.d / 2, Z[0] + 0.6],
    die: [-120, -84, TOPZ + WIRES[5].h],
  },
  en: {
    title: "Down to the transistor",
    label:
      "A cross-section model on a plinth, as in a museum. On the left, a block of silicon cut open in terraces: at the bottom the substrate and its FinFET transistors (silicon fins, gates wrapped around them, source and drain epitaxy, contacts), above it the stack of copper layers, thin and dense at the bottom, thick at the top, each at right angles to the one below, seen in section on the two cut faces. On the right, four enlarged specimens: a 16-bit slice of the adder, a 4-transistor CMOS NAND gate, a row of flip-flops on their clock line beside the register file, and a 6-transistor SRAM cell. Rulers give the scale.",
    caption:
      "Cross-section model of a chip made on a \"3 nm\" process (TSMC N3 class, used by recent desktop CPU cores): on the block's ruler, a long tick every 48 nm, the gate pitch. The specimens are enlarged: a 16-bit slice of the carry-lookahead adder (4 levels here, 6 for 64 bits), a NAND, flip-flops, a 6T SRAM cell of about 0.02 µm².",
    readouts: {
      c20: "64 bits · 6 carry levels",
      c21: "2 PMOS in parallel · 2 NMOS in series",
      c22: "4 GHz → one edge every 250 ps",
      c23: "6 transistors · ≈ 0.02 µm² per bit",
      c24: "gate pitch ≈ 48 nm · ≈ 0.7 V",
    },
  },
  extraLive: `
const FR = ${JSON.stringify(FR)};
const flashes = [...svg.querySelectorAll('[data-flash]')];
const wl = svg.querySelector('.slc-wl'), bls = [...svg.querySelectorAll('.slc-bl')], gate = svg.querySelector('.slc-gate');
function phaseShow() { flashes.forEach((el) => { el.style.opacity = '0'; }); }
function phaseFrame({ index, d, total, speed, calm, after }) {
  const p = calm ? 1 : d / (total || 1);
  const out = calm ? 1 : Math.max(0, 1 - Math.max(0, after) / 1.2);
  flashes.forEach((el, i) => {
    const f = FR[i];
    let o = 0;
    if (f.step === index) {
      // the flip-flops all capture together, on the edge, once the clock has reached the last one
      const t = index === 2 ? 0.97 : f.t;
      o = Math.min(1, Math.max(0, (p - t) / 0.04)) * out * (index === 2 ? 0.75 : 0.55);
    }
    el.style.opacity = o.toFixed(2);
  });
  wl.style.opacity = index === 3 ? (calm ? 0.6 : (Math.min(1, p / 0.08) * out * 0.6)).toFixed(2) : '0';
  bls.forEach((el, i) => { el.style.opacity = index === 3 ? (calm ? 0.4 : (i === 0 ? Math.min(1, Math.max(0, (p - 0.55) / 0.2)) * 0.5 * out : 0.25 * out)).toFixed(2) : '0'; });
  gate.style.opacity = index === 4 ? (calm ? 0.6 : (Math.min(1, p / 0.06) * Math.max(0.3, out) * 0.6)).toFixed(2) : '0';
}
`,
  extraCss: `<style>
.slc-cu{fill:var(--anatomy-lo);stroke:none}
.slc-via{fill:var(--anatomy-mid);stroke:none;opacity:.6}
.hwf-card[data-on] .slc-cu{fill:var(--anatomy-mid)}
.slc-diff{fill:var(--anatomy-lit-top);stroke:none}
.slc-flash,.slc-wl,.slc-bl,.slc-gate{fill:var(--anatomy-lit);stroke:none;opacity:0;pointer-events:none}
</style>`,
});
