// Phase « Des triangles aux pixels » (g10–g14) of the GPU page journey,
// drawn with the anatomy skill, framed by ../journey.mjs.
// The object: one graphics cluster (GPC) as a machine on its plate. Along the back, twelve SM blocks in
// six pairs, with two program cartridges plugged in (vertices: a 4 × 4 matrix; pixels: lines of code).
// In front of them a rail where warps of 8 × (2 × 2) pixels travel. In the middle, left to right: a
// low-poly bust (the triangles), the rasteriser table (a triangle held on three posts over 3 × 3 tiles of
// 4 × 4 pixels, exactly 25 of them raised), the depth buffer as a pin relief of the same bust with an arm in
// front, and its reject tray. On the front edge, sixteen output heads (7 clusters × 16 = 112 pixels per
// cycle) over the image, which sits outside the cluster between the L2 slices, on a lower step.
import { journey } from "../journey.mjs";

// ---------- world ----------
const W = 302;
const DIE = { x: 0, y: 0, w: W, d: 290, r: 3 };
const GPC = { x: 0, y: 0, w: W, d: 208, r: 3 };
const SH = -7; // top of the lower step (outside the cluster)
const J = await journey({
  page: "gpu",
  phase: "cluster",
  fit: [[0, 0, 24], [W, 0, 34], [0, 290, -16], [W, 290, -16], [W, 0, 0], [0, 290, 0], [40, 8, 60]],
  azimuth: 52,
  elevation: 37,
  height: 532,
  pad: 11,
});
const { k, P, at, S, L, D, poly, card, planeOf, flat } = J;
const depth = (x, y, z = 0) => k.depthOf([x, y, z], P);
const box = (x, y, w, d, z, h, tone = "mid", r = 0, bevel = 0, crease = "faint") =>
  S(k.slabOf({ x, y, w, d, r }, z, h, P, r ? 3 : 1, bevel), { tone, crease });
const cyl = (x, y, r, z, h, tone = "mid", n = 20, crease = "faint") => S(k.cylinder(x, y, r, z, h, P, n), { tone, crease });
const quad = (x, y, w, d, z) => k.onTop([[x, y], [x + w, y], [x + w, y + d], [x, y + d]], z, P, true);
const fill = (d, cls) => (d ? `<path class="${cls}" d="${d}"/>` : "");
const onFront = (y, inner) => `<g transform="${planeOf(y)}">${inner}</g>`;

// ---------- the character: one shape, used by the depth pins and by the image ----------
// u: across, 0 = axis; v: 0 = top, 1 = bottom. Returns the nearness, 0 = background.
const cap = (u, v, [ax, ay], [bx, by], r) => {
  const t = Math.max(0, Math.min(1, ((u - ax) * (bx - ax) + (v - ay) * (by - ay)) / ((bx - ax) ** 2 + (by - ay) ** 2)));
  const q = Math.hypot(u - ax - t * (bx - ax), v - ay - t * (by - ay)) / r;
  return q < 1 ? Math.sqrt(1 - q * q) : 0;
};
function body(u, v) {
  let z = 0;
  const head = Math.hypot(u / 0.17, (v - 0.25) / 0.21);
  if (head < 1) z = Math.max(z, 0.3 + 0.32 * Math.sqrt(1 - head * head));
  if (Math.abs(u) < 0.08 && v > 0.4 && v < 0.6) z = Math.max(z, 0.34);
  const half = v < 0.52 ? 0 : 0.46 * Math.min(1, Math.sqrt((v - 0.52) / 0.12)) - Math.max(0, v - 0.7) * 0.25;
  if (half && Math.abs(u) < half) z = Math.max(z, 0.2 + 0.32 * Math.sqrt(1 - (u / half) ** 2));
  const arm = Math.max(cap(u, v, [0.44, 0.7], [0.34, 0.9], 0.11), cap(u, v, [0.32, 0.9], [-0.24, 0.7], 0.1));
  if (arm) z = Math.max(z, 0.72 + 0.28 * arm);
  return z;
}

// ---------- plate ----------
function plate() {
  const out = [];
  out.push(`<path class="iso-halo" d="${k.haloOf(DIE, -20, 12, P)}"/>`);
  out.push(S(k.slabOf(DIE, -18, 11, P, 4, 0.8), { tone: "mid", inner: L(k.sideSeam(DIE, -12, P, 4), { tone: "faint" }) }));
  // the lower step: fine wiring between the L2 slices and the cluster
  let wires = "";
  for (let i = 0; i < 46; i++) wires += k.lineOnTop([10 + i * 6.2, 208], [10 + i * 6.2, 215], SH, P);
  out.push(L(wires, { tone: "faint" }));
  // the cluster itself
  const RIM = 3.2, RH = 3;
  out.push(card("gpc",
    `<g class="cl-floor">${S(k.slabOf(GPC, SH, -SH, P, 4, 0.6), { tone: "hi" })}</g>` +
    box(0.8, 0.8, W - 1.6, RIM, 0, RH, "mid") + box(0.8, 4, RIM, GPC.d - 8, 0, RH, "mid")));
  return out.join("");
}
function rimFront() {
  return card("gpc", box(W - 4, 4, 3.2, GPC.d - 8, 0, 3, "mid") + box(0.8, GPC.d - 4, W - 1.6, 3.2, 0, 3, "mid"));
}

// a bundle of flat conductors along an orthogonal route
function bus(pts, n, pitch = 2.4, w = 1.3, tone = "lo") {
  const off = (o) => pts.map((p, i) => {
    const d1 = i ? dir(pts[i - 1], p) : dir(p, pts[i + 1]);
    const d2 = i < pts.length - 1 ? dir(p, pts[i + 1]) : d1;
    const n1 = [-d1[1], d1[0]], n2 = [-d2[1], d2[0]];
    const same = n1[0] === n2[0] && n1[1] === n2[1];
    return [p[0] + o * (same ? n1[0] : n1[0] + n2[0]), p[1] + o * (same ? n1[1] : n1[1] + n2[1])];
  });
  let s = "";
  for (let i = 0; i < n; i++) {
    const o = (i - (n - 1) / 2) * pitch;
    s += S(k.extrude([...off(o - w / 2), ...off(o + w / 2).reverse()], 0, 0.8, P, { convex: false }), { tone, crease: "none" });
  }
  return s;
}
const dir = (a, b) => [Math.sign(b[0] - a[0]), Math.sign(b[1] - a[1])];

// ---------- the twelve SM ----------
const SMY = 8, SMD = 46, SMH = 34, SMW = 20.6;
const smX = (i) => 11 + Math.floor(i / 2) * 47 + (i % 2) * (SMW + 1.2);
function sms() {
  const out = [];
  for (let t = 0; t < 6; t++) {
    let s = "";
    for (const i of [t * 2, t * 2 + 1]) {
      const x = smX(i), front = SMY + SMD;
      s += box(x - 0.4, SMY - 0.6, SMW + 0.8, SMD + 1.8, 0, 3, "lo");
      s += box(x, SMY, SMW, SMD, 3, SMH - 3, "hi", 0.8, 0.5);
      // front face: the mouth where a warp enters, two rows of ports, a seam
      s += onFront(front,
        fill(flat(x + 3, 6, x + SMW - 3, 13, 0.8), "cl-dark") + L(flat(x + 3, 6, x + SMW - 3, 13, 0.8), { tone: "mid" }) +
        [0, 1, 2, 3].map((n) => fill(flat(x + 3 + n * 3.85, 17, x + 6 + n * 3.85, 25, 0.4), "cl-port") + L(flat(x + 3 + n * 3.85, 17, x + 6 + n * 3.85, 25, 0.4), { tone: "lo" })).join("") +
        L(`M${x} -28H${x + SMW}`, { tone: "faint" }));
      // top: four partitions with their lanes, then the shared L1 at the front
      for (const j of [0, 1]) for (const q of [0, 1]) {
        const px = x + 1.4 + q * 9.2, py = SMY + 1.6 + j * 18;
        s += `<g class="cl-lanes">${box(px, py, 8.6, 16.8, SMH, 2.6, "mid")}</g>`;
        let lanes = "";
        for (let n = 1; n < 8; n++) lanes += k.lineOnTop([px, py + n * 2.1], [px + 8.6, py + n * 2.1], SMH + 2.6, P);
        s += L(lanes, { tone: "lo", className: "cl-lane" });
      }
      s += box(x + 1.4, SMY + 38, SMW - 2.8, 6.2, SMH, 1.6, "mid") + L(k.lineOnTop([x + SMW / 2, SMY + 38], [x + SMW / 2, SMY + 44.2], SMH + 1.6, P), { tone: "lo" });
    }
    out.push(card("sm", s));
    if (t === 1) out.push(cartridge(smX(2), "vertex-shader"));
    if (t === 4) out.push(cartridge(smX(8), "pixel-shader"));
  }
  return out.join("");
}
const CY = SMY + 17.2, CT = 7, CZ = SMH + 1.5, CH = 33;
function cartridge(x0, id) {
  const x = x0 + 3, w = 36, f = CY + CT;
  let s = box(x - 1.6, CY - 1.6, w + 3.2, CT + 3.2, CZ, 3, "mid", 0.6);
  s += box(x, CY, w, CT, CZ + 3, CH, "hi", 0.8, 0.5);
  const z0 = CZ + 3;
  if (id === "vertex-shader") {
    // the 4 × 4 matrix
    let c = "";
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {
      const a = flat(x + 4.6 + i * 6.9, z0 + 3 + j * 6.9, x + 10.6 + i * 6.9, z0 + 9 + j * 6.9, 0.7);
      c += fill(a, i === 3 - j ? "cl-on" : "cl-port") + L(a, { tone: "hi" });
    }
    s += onFront(f, c);
  } else {
    // lines of code
    let c = L(flat(x + 3, z0 + 3, x + w - 3, z0 + CH - 3, 1), { tone: "mid" });
    [[0, 17], [3, 21], [3, 14], [6, 18], [3, 23], [0, 12]].forEach(([a, b], i) => {
      const z = z0 + CH - 7.4 - i * 4.2;
      c += fill(flat(x + 6 + a, z - 0.9, x + 6 + a + b * 0.45, z + 0.9, 0.5), "cl-on") + fill(flat(x + 7.4 + a + b * 0.45, z - 0.9, x + 6 + a + b, z + 0.9, 0.5), "cl-code");
    });
    s += onFront(f, c);
  }
  // grip on top
  let g = "";
  for (let i = 0; i < 9; i++) g += k.lineOnTop([x + 8 + i * 2.5, CY], [x + 8 + i * 2.5, CY + CT], z0 + CH, P);
  return card(id, s + L(g, { tone: "lo" }));
}

// ---------- the rail of warps ----------
const RY = 62, WARP_W = 31, WARP_D = 17, OURS = 202, WZ = 4;
function warpAt(x, fine) {
  let s = box(x, RY + 1.5, WARP_W, WARP_D, WZ, 2.2, "hi", 1, 0.4);
  for (let j = 0; j < 2; j++) for (let i = 0; i < 4; i++) {
    const qx = x + 1.7 + i * 7.1, qy = RY + 3.1 + j * 7.1;
    if (fine) for (let b = 0; b < 2; b++) for (let a = 0; a < 2; a++) {
      const mine = i === 2 && j === 1 && a === 0 && b === 1;
      const px = box(qx + a * 3.2, qy + b * 3.2, 2.9, 2.9, WZ + 2.2, mine ? 5 : 2, "hi");
      s += mine ? `<g class="cl-mine">${px}</g>` : px;
    }
    else s += box(qx, qy, 6.2, 6.2, WZ + 2.2, 2, "mid") + L(k.lineOnTop([qx + 3.1, qy], [qx + 3.1, qy + 6.2], WZ + 4.2, P) + k.lineOnTop([qx, qy + 3.1], [qx + 6.2, qy + 3.1], WZ + 4.2, P), { tone: "lo" });
  }
  return s;
}
function rail() {
  const out = [];
  for (let i = 0; i < 24; i++) out.push(box(12 + i * 11.8, RY, 4, 20, 0, 1.2, "lo", 0, 0, "none"));
  out.push(box(8, RY + 2.6, 286, 2.6, 1.2, 2.8, "mid"), box(8, RY + 14.6, 286, 2.6, 1.2, 2.8, "mid"));
  for (const x of [90, 126, 162]) out.push(card("warp", warpAt(x, false)));
  out.push(card("warp", `<g data-part="warp">${warpAt(OURS, true)}</g>`));
  out.push(card("warp", warpAt(258, false)));
  return out.join("");
}

// ---------- the triangles: a low-poly bust ----------
const BC = [40, 122];
// each part of the bust: its axis and its rings [z, rx, ry]
const MESH = [
  { cx: -21.5, n: 7, rings: [[0, 3.6, 4], [13, 4.8, 5.2], [24, 6, 6.4], [31, 5, 5.6], [34, 1.6, 2]] }, // far arm
  { cx: 0, n: 10, rings: [[0, 14, 9], [11, 16.5, 10], [22, 19, 11.5], [30, 20, 10], [35, 11, 7.5], [38, 5, 5.4], [42, 5, 5.6], [46, 7.6, 8.6], [54, 9.4, 10.4], [61, 7, 7.8], [64, 2.4, 2.6]] },
  { cx: 21.5, n: 7, rings: [[0, 3.6, 4], [13, 4.8, 5.2], [24, 6, 6.4], [31, 5, 5.6], [34, 1.6, 2]] }, // near arm
];
const vert = (r, i, m = MESH[1]) => {
  const [z, rx, ry] = m.rings[r], a = ((i + (r % 2) / 2) / m.n) * Math.PI * 2;
  return [BC[0] + m.cx + rx * Math.cos(a), BC[1] + ry * Math.sin(a), 6 + z];
};
function bust() {
  const [cx, cy] = BC;
  let s = box(cx - 34, cy - 18, 68, 36, 0, 3, "mid", 3, 0.6) + box(cx - 31, cy - 14, 62, 28, 3, 3, "hi", 8, 0.5);
  return card("vertex-shader", s + MESH.map(mesh).join(""));
}
function mesh(m) {
  let s = "";
  const tris = [], N = m.n, last = m.rings.length - 1;
  for (let r = 0; r < last; r++) for (let i = 0; i < N; i++) {
    const a = vert(r, i, m), b = vert(r, i + 1, m), c = vert(r + 1, i, m), d = vert(r + 1, i + 1, m);
    if (r % 2 === 0) tris.push([a, b, c], [b, d, c]); else tris.push([a, b, d], [a, d, c]);
  }
  tris.push(Array.from({ length: N }, (_, i) => vert(last, i, m)));
  const seen = tris.map((t) => {
    const u = t[1].map((v, i) => v - t[0][i]), w = t[2].map((v, i) => v - t[0][i]);
    let n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]];
    const l = Math.hypot(...n); n = n.map((v) => v / l);
    const c = [0, 1, 2].map((i) => t.reduce((q, p) => q + p[i], 0) / t.length);
    return { t, n, face: k.depthOf(n, P), z: k.depthOf(c, P) };
  }).filter((f) => f.face > 0.01).sort((a, b) => a.z - b.z);
  for (const { t, n } of seen) {
    const lit = Math.max(0, (n[0] * -0.45 + n[1] * 0.5 + n[2] * 0.74 + 0.35) / 1.35);
    s += `<path class="cl-f${Math.min(4, Math.floor(lit * 5))} cl-tri" d="${poly(t, true)}"/>`;
  }
  const pts = new Map();
  for (const { t } of seen) for (const p of t) if (p[2] < 40 || p[2] > 51) pts.set(p.map((v) => v.toFixed(2)).join(), at(p));
  return s + D([...pts.values()], { size: 0.85, tone: "hi" });
}

// ---------- the screen shared between the clusters: one tile in seven is ours ----------
const SCR = { x: 11, y: 158, w: 62, d: 37 };
function share() {
  let s = box(SCR.x, SCR.y, SCR.w, SCR.d, 0, 3, "hi", 1.4, 0.5);
  const t = 4.15, x0 = SCR.x + 2, y0 = SCR.y + 1.9;
  let a = "", b = "";
  for (let j = 0; j < 8; j++) for (let i = 0; i < 14; i++) {
    if ((i + j * 3) % 7 === 0) b += box(x0 + i * t + 0.2, y0 + j * t + 0.2, t - 0.4, t - 0.4, 3, 2.4, "hi", 0, 0, "none");
    else a += quad(x0 + i * t + 0.35, y0 + j * t + 0.35, t - 0.7, t - 0.7, 3);
  }
  s += fill(a, "cl-cell") + `<g class="cl-bright">${b}</g>`;
  return card("gpc", s);
}

// ---------- the rasteriser ----------
const R = { x: 94, y: 90, w: 102, d: 102 }, PX = 7.8, RX = R.x + 4.2, RYY = R.y + 4.2;
const TRI = [[2.35, 1.3], [10.4, 4.6], [4.1, 8.2]]; // in pixels
const side = (a, b, p) => (b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]);
const inside = (p) => [0, 1, 2].every((i) => side(TRI[i], TRI[(i + 1) % 3], p) >= 0);
const COVER = [];
for (let j = 0; j < 12; j++) for (let i = 0; i < 12; i++) if (inside([i + 0.5, j + 0.5])) COVER.push([i, j]);
if (COVER.length !== 25) throw new Error(`the triangle covers ${COVER.length} pixels, not 25`); // as in the text
const TZ = 30; // height of the triangle above the table
const rp = ([u, v], z) => [RX + u * PX, RYY + v * PX, z];
function raster() {
  const out = [box(R.x, R.y, R.w, R.d, 0, 4, "hi", 2, 0.6)];
  out.push(L(k.planOutline({ x: RX - 1.4, y: RYY - 1.4, w: PX * 12 + 2.8, d: PX * 12 + 2.8, r: 0 }, 4, P, 1), { tone: "lo" }));
  const touched = new Set(COVER.map(([i, j]) => (i >> 2) + 3 * (j >> 2)));
  const tiles = [];
  for (let b = 0; b < 3; b++) for (let a = 0; a < 3; a++) tiles.push([a, b]);
  tiles.sort((p, q) => depth(...p) - depth(...q));
  for (const [a, b] of tiles) {
    const x = RX + a * 4 * PX + 0.6, y = RYY + b * 4 * PX + 0.6, s = 4 * PX - 1.2, on = touched.has(a + 3 * b), h = on ? 4 : 1;
    let g = "";
    for (let n = 1; n < 4; n++) g += k.lineOnTop([x + (n * s) / 4, y], [x + (n * s) / 4, y + s], 4 + h, P) + k.lineOnTop([x, y + (n * s) / 4], [x + s, y + (n * s) / 4], 4 + h, P);
    const tile = box(x, y, s, s, 4, h, on ? "hi" : "lo") + L(g, { tone: on ? "mid" : "faint" });
    out.push(on ? tile : `<g class="cl-off">${tile}</g>`);
  }
  out.push(L(k.onTop(TRI.map((v) => rp(v, 0).slice(0, 2)), 8, P, true), { tone: "hi" }));
  const items = COVER.map(([i, j], n) => ({ z: depth(RX + (i + 0.5) * PX, RYY + (j + 0.5) * PX), svg: `<g data-px="${(i >> 2) + 3 * (j >> 2)}">${box(RX + i * PX + 0.9, RYY + j * PX + 0.9, PX - 1.8, PX - 1.8, 8, 3.4, "hi")}</g>` }));
  for (const v of TRI) { const [x, y] = rp(v, 0); items.push({ z: depth(x, y), svg: cyl(x, y, 2, 8, 1.4, "mid", 16, "none") + cyl(x, y, 0.9, 9.4, TZ - 9.4, "hi", 12, "none") }); }
  out.push(`<g class="cl-px">${items.sort((a, b) => a.z - b.z).map((o) => o.svg).join("")}</g>`);
  // the triangle, a thin pane held by its three vertices
  const ring = TRI.map((v) => rp(v, 0).slice(0, 2));
  out.push(fill(k.onTop(ring, TZ, P, true), "cl-pane") + `<path class="iso-line iso-edge cl-rim" data-tone="hi" d="${k.onTop(ring, TZ, P, true)}"/>`);
  for (const [x, y] of [...ring].sort((a, b) => depth(...a) - depth(...b))) out.push(cyl(x, y, 2.3, TZ - 0.8, 2.4, "hi", 20));
  return card("rasterizer", out.join(""));
}

// ---------- the depth buffer ----------
const Z = { x: 212, y: 92, w: 80, d: 68 }, ZN = 14, ZM = 12, ZP = 5.3;
const zx = Z.x + 2.9, zy = Z.y + 2.2;
const pinH = (i, j) => 1.6 + 22 * body(((i + 0.5) / ZN - 0.5) * 1.12, 0.03 + ((j + 0.5) / ZM) * 0.97);
function depthBuffer() {
  const out = [box(Z.x, Z.y, Z.w, Z.d, 0, 4, "hi", 1.6, 0.6)];
  const pins = [];
  for (let j = 0; j < ZM; j++) for (let i = 0; i < ZN; i++) pins.push([i, j]);
  pins.sort((a, b) => depth(...a) - depth(...b));
  for (const [i, j] of pins) {
    const h = pinH(i, j), b = body(((i + 0.5) / ZN - 0.5) * 1.12, 0.03 + ((j + 0.5) / ZM) * 0.97);
    const s = box(zx + i * ZP + 0.35, zy + j * ZP + 0.35, ZP - 0.7, ZP - 0.7, 4, h, b ? "hi" : "lo", 0, 0, b ? "mid" : "none");
    out.push(b > 0.7 ? `<g class="cl-near">${s}</g>` : b ? s : `<g class="cl-off">${s}</g>`);
  }
  return card("depth-test", out.join(""));
}
// the reject tray: fragments found behind what is already drawn
const T = { x: 212, y: 167, w: 80, d: 27 };
const scrap = (x, y, a, z = 2.4) => {
  const c = Math.cos(a) * 2.5, s = Math.sin(a) * 2.5;
  return S(k.extrude([[x - c + s, y - s - c], [x + c + s, y + s - c], [x + c - s, y + s + c], [x - c - s, y - s + c]], z, 1.6, P), { tone: "hi", crease: "none" });
};
function tray() {
  let s = box(T.x, T.y, T.w, T.d, 0, 2.4, "mid") + box(T.x, T.y, T.w, 2, 2.4, 5, "hi") + box(T.x, T.y + 2, 2, T.d - 4, 2.4, 5, "hi");
  s += fill(quad(T.x + 2, T.y + 2, T.w - 4, T.d - 4, 2.4), "cl-dark");
  const bits = [[8, 8, 0.3], [17, 14, 1], [22, 7, 0.1], [31, 16, 0.6], [38, 8, 1.2], [46, 15, 0.2], [53, 8, 0.8], [61, 16, 0.4], [68, 9, 1.1], [71, 19, 0.2], [11, 19, 0.9], [25, 20, 1.3], [52, 20, 0.5]];
  s += bits.sort((a, b) => depth(a[0], a[1]) - depth(b[0], b[1])).map(([x, y, a]) => scrap(T.x + x, T.y + y, a)).join("");
  s += box(T.x + T.w - 2, T.y + 2, 2, T.d - 4, 2.4, 5, "hi") + box(T.x, T.y + T.d - 2, T.w, 2, 2.4, 5, "hi");
  return card("depth-test", s);
}
function fallingQuad() {
  let s = "";
  for (const [a, b] of [[0, 0], [1, 0], [0, 1], [1, 1]]) s += S(k.slabOf({ x: a * 5, y: b * 5, w: 4.4, d: 4.4, r: 0 }, 0, 1.8, P, 1), { tone: "hi", lit: true });
  return `<g data-part="frag" style="opacity:0">${s}</g>`;
}

// ---------- the image, outside the cluster ----------
const FB = { x: 82, y: 218, w: 119, d: 68 }, FN = 32, FM = 18, FP = 3.6;
const fx = FB.x + 1.9, fy = FB.y + 1.6, FZ = SH + 4;
function image() {
  const tones = ["", "", "", "", "", ""];
  for (let j = 0; j < FM; j++) for (let i = 0; i < FN; i++) {
    const u = ((i + 0.5 - FN / 2) / FM) , v = 0.02 + (j + 0.5) / FM, e = 0.03;
    const z = body(u, v);
    let t = (i + j) % 7 === 0 ? 0 : 1;
    if (z) {
      const gx = body(u + e, v) - body(u - e, v), gy = body(u, v + e) - body(u, v - e);
      t = Math.max(2, Math.min(5, Math.round(3.4 + (gx + gy) * 2.6 + (z > 0.7 ? 1 : 0))));
    }
    tones[t] += quad(fx + i * FP + 0.15, fy + j * FP + 0.15, FP - 0.3, FP - 0.3, FZ);
  }
  let fresh = "";
  for (let i = 0; i < 16; i++) fresh += `<path class="cl-fresh" d="${quad(fx + i * 2 * FP, fy, 2 * FP - 0.3, 2 * FP - 0.3, FZ)}"/>`;
  return card("framebuffer", box(FB.x, FB.y, FB.w, FB.d, SH, 4, "hi", 1, 0.5) + tones.map((d, i) => fill(d, `cl-i${i}`)).join("") + `<g data-part="fresh">${fresh}</g>`);
}

// ---------- the sixteen output units ----------
const BM = { x: 78, y: 200, w: 127, d: 9 }, BZ = 15, HP = 7.2;
const headX = (i) => fx + i * HP + 0.7;
function rops() {
  let s = "";
  for (const x of [BM.x, BM.x + BM.w - 5]) s += box(x - 1.4, BM.y - 0.8, 7.8, 8, 0, 2, "mid", 0.6) + box(x, BM.y, 5, 6, 2, BZ - 2, "hi", 0.4);
  s += box(BM.x, BM.y, BM.w, BM.d, BZ, 7, "hi", 0.8, 0.6);
  s += L(k.lineOnTop([BM.x, BM.y + 3], [BM.x + BM.w, BM.y + 3], BZ + 7, P), { tone: "lo" });
  for (let i = 0; i < 16; i++) {
    const x = headX(i), y = BM.y + BM.d;
    s += box(x + 1.4, y + 1.6, 3, 3, BZ - 9, 4, "mid", 0, 0, "none") + box(x, y, 5.8, 6.4, BZ - 5, 13, "hi", 0.4, 0.3);
    s += onFront(y + 6.4, fill(flat(x + 1.3, BZ + 1, x + 4.5, BZ + 5.4, 0.4), "cl-on"));
    s += L(k.lineOnTop([x + 2.9, y - 6], [x + 2.9, y], BZ + 7, P), { tone: "mid" });
  }
  return card("rop", s);
}

// ---------- the L2 slices, outside the cluster ----------
function slice(x, w) {
  let s = box(x, 218, w, 68, SH, 5, "hi", 0.8, 0.5);
  for (let j = 0; j < 5; j++) for (let i = 0; i < 2; i++) {
    const mw = (w - 4.2) / 2, mx = x + 1.5 + i * (mw + 1.2), my = 220 + j * 13;
    s += `<g class="cl-sram">${box(mx, my, mw, 11.6, SH + 5, 4.5, "mid")}</g>`;
    let g = "";
    for (let n = 1; n < 5; n++) g += k.lineOnTop([mx, my + n * 2.32], [mx + mw, my + n * 2.32], SH + 9.5, P);
    s += L(g, { tone: "lo" });
  }
  return card("l2-cache", s);
}

// ---------- wiring on the cluster ----------
function wiring() {
  return [
    bus([[60, 82], [60, 98]], 5), // SM → triangles
    bus([[67, 122], [94, 122]], 6), // vertices → rasteriser
    bus([[73, 176], [94, 176]], 5), // screen share → rasteriser
    bus([[196, 126], [212, 126]], 7), // rasteriser → depth
    bus([[250, 82], [250, 92]], 9), // depth → rail
    bus([[84, 82], [84, 200]], 4), // SM → output units
    bus([[204, 82], [204, 197]], 3), // SM → output units
    bus([[252, 160], [252, 167]], 9), // depth → tray
  ].join("");
}

// ---------- routes ----------
const v0 = vert(3, 2), port = (i) => [smX(i) + SMW / 2, SMY + SMD, 10];
const pc = ([i, j], z = 11.4) => rp([i + 0.5, j + 0.5], z);
const OC = [OURS + 1.7 + 2 * 7.1 + 1.5, RY + 3.1 + 7.1 + 4.7, WZ + 7.2];
const near = [zx + 7.5 * ZP, zy + 9.4 * ZP, 27];
const PATHS = {
  g10: [v0, [60, 106, 0.8], [60, 84, 0.8], [smX(2) + 8, 64, 4], port(2), [smX(2) + 8, CY + CT, CZ + 8], [smX(2) + 32, CY + CT, CZ + 30], [84, 60, 4], [84, 122, 0.8], [94, 122, 4], rp(TRI[0], TZ + 1.6)],
  g11: [rp(TRI[0], TZ + 1.6), rp(TRI[1], TZ + 1.6), rp(TRI[2], TZ + 1.6), rp(TRI[0], TZ + 1.6), rp(TRI[0], 9), pc([3, 2]), pc([6, 3]), pc([9, 4]), pc([5, 4]), pc([5, 6]), pc([4, 7])],
  g12: [pc([8, 4]), [196, 126, 4], [212, 126, 4], [zx + 3 * ZP, near[1], 26], near, [near[0], 160, 22], [near[0], 178, 5]],
  g13: [[250, 100, 6], [250, 86, 1], [250, 76, 5], [OC[0], OC[1], OC[2]], [OURS + 8, 60, 8], port(8), [smX(8) + 14, CY + CT, CZ + 10], [smX(8) + 22, CY + CT, CZ + 26]],
  g14: [port(8), [204, 64, 4], [204, 84, 0.8], [204, 197, 0.8], [BM.x + BM.w - 3, 203, BZ + 7], [headX(9) + 3, 206, BZ + 7], [headX(9) + 3, 215.4, BZ - 4], [headX(9) + 3, 222, FZ], [headX(9) + 12, 250, FZ], [201, 250, FZ], [212, 250, SH + 9.5], [240, 250, SH + 9.5]],
};

J.write({
  file: "cluster",
  fig: "Fig 3",
  title: "Des triangles aux pixels",
  label:
    "Un groupe du GPU dessiné comme une machine posée sur sa plaque. Au fond, douze blocs SM alignés par paires, avec deux cartouches de programme enfichées : celle des sommets porte une matrice de 4 × 4 cases, celle des pixels des lignes de code. Devant eux, un rail où circulent des plateaux de huit carrés de 2 × 2 pixels, les warps. Au milieu, de gauche à droite : un buste fait de triangles, et devant lui un écran miniature dont une case sur sept revient à ce groupe ; la table du rastériseur, où un triangle tenu par trois tiges surplombe neuf tuiles de 4 × 4 pixels, dont 25 pixels relevés ; un relief d'aiguilles qui garde la profondeur du buste, un bras passant devant le torse, et un bac de fragments abandonnés. Au bord avant, seize têtes de sortie écrivent dans l'image, posée hors du groupe entre les tranches du cache L2. Chaque étape allume les pièces qui travaillent et fait courir la donnée de l'une à l'autre.",
  caption:
    "Un groupe (GPC) vu comme une machine, sans respecter l'échelle : douze SM au fond, le rastériseur au centre avec un triangle de 25 pixels, le tampon de profondeur en relief, et seize unités de sortie au bord (7 groupes × 16 = 112 pixels par cycle). L'image et le cache L2 sont hors du groupe, sur la marche du bas.",
  body: [plate(), wiring(), sms(), rail(), bust(), share(), raster(), depthBuffer(), tray(), rimFront(), slice(7, 34), slice(43, 34), image(), rops(), slice(206, 29), slice(237, 29), slice(268, 29), fallingQuad()],
  paths: PATHS,
  readouts: {
    g10: "sommet × matrice 4 × 4",
    g11: "1 triangle → 25 pixels",
    g12: "derrière le bras → abandonné",
    g13: "8 × (2 × 2) = 32 fils",
    g14: "7 × 16 = 112 pixels/cycle",
  },
  holds: { g11: 1.6, g12: 1.6, g14: 1.6 },
  anchors: {
    "vertex-shader": [BC[0], BC[1] + 9, 58],
    sm: [smX(11) + 10.3, SMY + SMD, 29],
    rasterizer: [R.x + R.w - 3, R.y + 5, 4],
    gpc: [252, 206, 3],
    "depth-test": [zx + 7 * ZP, zy + 3.2 * ZP, 18],
    "pixel-shader": [smX(8) + 21, CY + 3, CZ + 3 + CH],
    warp: [132, RY + 10, WZ + 4.2],
    rop: [headX(11) + 3, BM.y + 4, BZ + 7],
    framebuffer: [fx + 3 * FP, fy + 15 * FP, FZ],
    "l2-cache": [283, 246, SH + 9.5],
  },
  extraCss: `<style>
.hwf-figure .cl-dark{fill:var(--anatomy-shade-0)}
.hwf-figure .cl-port{fill:var(--anatomy-shade-1)}
.hwf-figure .cl-on{fill:var(--anatomy-hi)}
.hwf-figure .cl-code{fill:var(--anatomy-lo)}
.hwf-figure .cl-cell{fill:var(--anatomy-shade-1)}
.hwf-figure .cl-bright .iso-top,.hwf-figure .cl-px .iso-top{fill:var(--anatomy-mid)}
.hwf-figure .cl-near .iso-top{fill:var(--anatomy-hi)}
.hwf-figure .cl-mine .iso-top{fill:#fff}
.hwf-figure .cl-off .iso-top{fill:var(--anatomy-shade-2)}
.hwf-figure .cl-pane{fill:var(--anatomy-hi);fill-opacity:.2}
.hwf-figure .cl-rim{stroke-width:1.3px}
.hwf-figure .cl-tri{stroke:var(--anatomy-hi);stroke-width:.5px;stroke-linejoin:round}
.hwf-figure .cl-f0{fill:var(--anatomy-shade-0)}.hwf-figure .cl-f1{fill:var(--anatomy-shade-2)}.hwf-figure .cl-f2{fill:var(--anatomy-top)}.hwf-figure .cl-f3{fill:var(--anatomy-faint)}.hwf-figure .cl-f4{fill:var(--anatomy-lo)}
.hwf-figure .cl-i0{fill:var(--anatomy-shade-1)}.hwf-figure .cl-i1{fill:var(--anatomy-shade-2)}.hwf-figure .cl-i2{fill:var(--anatomy-faint)}.hwf-figure .cl-i3{fill:var(--anatomy-lo)}.hwf-figure .cl-i4{fill:var(--anatomy-mid)}.hwf-figure .cl-i5{fill:var(--anatomy-hi)}
.hwf-figure .cl-lanes .iso-top{fill:color-mix(in srgb,var(--anatomy-top) 35%,var(--anatomy-faint))}
.hwf-figure .cl-sram .iso-top{fill:color-mix(in srgb,var(--anatomy-top) 65%,var(--anatomy-faint))}
.hwf-figure .hwf-card[data-on] .cl-lanes .iso-top,.hwf-figure .hwf-card[data-on] .cl-sram .iso-top{fill:var(--anatomy-lit-top)}
.hwf-figure .hwf-card[data-on] .cl-floor .iso-top{fill:color-mix(in srgb,var(--anatomy-shade-1) 45%,var(--anatomy-lit-shade))}
.hwf-figure .cl-fresh{fill:var(--anatomy-lit);opacity:0}
.hwf-figure [class^="cl-"]{transition:fill .45s var(--anatomy-ease)}
.hwf-figure .hwf-card[data-on] .cl-dark{fill:var(--anatomy-shade-0)}
.hwf-figure .hwf-card[data-on] .cl-bright .iso-top,.hwf-figure .hwf-card[data-on] .cl-px .iso-top,.hwf-figure .hwf-card[data-on] .cl-near .iso-top{fill:var(--anatomy-lit)}
.hwf-figure .hwf-card[data-on] .cl-mine .iso-top{fill:#fff}
.hwf-figure .hwf-card[data-on] .cl-off .iso-top{fill:var(--anatomy-lit-shade)}
.hwf-figure .hwf-card[data-on] .cl-pane{fill:var(--anatomy-lit);fill-opacity:.3}
.hwf-figure .hwf-card[data-on] .cl-f1{fill:var(--anatomy-lit-shade)}.hwf-figure .hwf-card[data-on] .cl-f2{fill:color-mix(in srgb,var(--anatomy-lit-shade),var(--anatomy-lit-top))}.hwf-figure .hwf-card[data-on] .cl-f3{fill:var(--anatomy-lit-top)}.hwf-figure .hwf-card[data-on] .cl-f4{fill:color-mix(in srgb,var(--anatomy-lit-top) 70%,var(--anatomy-lit))}
.hwf-figure .hwf-card[data-on] .cl-i0{fill:color-mix(in srgb,var(--anatomy-shade-0) 35%,var(--anatomy-lit-shade))}.hwf-figure .hwf-card[data-on] .cl-i1{fill:var(--anatomy-lit-shade)}.hwf-figure .hwf-card[data-on] .cl-i2{fill:var(--anatomy-lit-top)}.hwf-figure .hwf-card[data-on] .cl-i3{fill:color-mix(in srgb,var(--anatomy-lit-top) 70%,var(--anatomy-lit))}.hwf-figure .hwf-card[data-on] .cl-i4{fill:color-mix(in srgb,var(--anatomy-lit-top) 35%,var(--anatomy-lit))}.hwf-figure .hwf-card[data-on] .cl-i5{fill:var(--anatomy-lit)}
</style>`,
  extraLive: `
const warp = svg.querySelector('[data-part="warp"]');
const frag = svg.querySelector('[data-part="frag"]');
const fresh = [...svg.querySelectorAll('.cl-fresh')];
const pixels = [...svg.querySelectorAll('[data-px]')];
const tiles = [...new Set(pixels.map((e) => +e.dataset.px))].sort((a, b) => a - b);
const DROP = ${JSON.stringify([[near[0] - 38, near[1] - 5, 34], [near[0] - 5, near[1] - 5, 34], [near[0] - 5, near[1] + 12, 30], [near[0] - 5, 175, 5]])};
const ease = (t) => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); };
function rest() {
  warp.removeAttribute("transform");
  frag.style.opacity = "0";
  fresh.forEach((e) => { e.style.opacity = "0"; });
  pixels.forEach((e) => { e.style.opacity = "1"; });
}
function phaseShow() { rest(); }
function phaseFrame({ index, d, total, calm, after }) {
  if (calm) return;
  const t = total ? d / total : 1;
  if (index === 1) {
    // tile by tile, the covered pixels come up
    const on = ease((t - 0.5) / 0.45) * tiles.length;
    pixels.forEach((e) => { e.style.opacity = Math.max(0, Math.min(1, on - tiles.indexOf(+e.dataset.px))).toFixed(2); });
  }
  if (index === 2) {
    // a fragment slides in, meets the arm that is nearer, and is dropped
    const u = Math.max(0, Math.min(1, (t - 0.35) / 0.6)) * 3, i = Math.min(2, Math.floor(u)), f = ease(u - i);
    const p = [0, 1, 2].map((n) => DROP[i][n] + (DROP[i + 1][n] - DROP[i][n]) * f);
    frag.setAttribute("transform", translateAlong(P, p));
    frag.style.opacity = (Math.min(1, Math.max(0, (t - 0.35) * 10)) * (after > 0.6 ? Math.max(0, 1 - (after - 0.6) * 1.5) : 1)).toFixed(2);
  }
  if (index === 3) warp.setAttribute("transform", translateAlong(P, [22 * (1 - ease(t / 0.4)), 0, 0]));
  if (index === 4) {
    // the sixteen heads write one row of blocks
    const on = Math.max(0, (t - 0.55) / 0.2) * 16;
    const out = after > 0.6 ? Math.max(0, 1 - (after - 0.6)) : 1;
    fresh.forEach((e, i) => { e.style.opacity = (Math.max(0, Math.min(1, on - Math.abs(i - 9))) * 0.8 * out).toFixed(2); });
  }
}
`,
  en: {
    title: "From triangles to pixels",
    readouts: {
      g10: "vertex × 4 × 4 matrix",
      g11: "1 triangle → 25 pixels",
      g12: "behind the arm → dropped",
      g13: "8 × (2 × 2) = 32 threads",
      g14: "7 × 16 = 112 pixels/cycle",
    },
    label:
      "One GPU cluster drawn as a machine on its plate. At the back, twelve SM blocks lined up in pairs, with two program cartridges plugged in: the vertex one carries a 4 × 4 matrix, the pixel one lines of code. In front of them, a rail carries trays of eight 2 × 2 pixel squares, the warps. In the middle, from left to right: a bust made of triangles, and in front of it a miniature screen where one tile in seven belongs to this cluster; the rasteriser table, where a triangle held on three posts hangs over nine tiles of 4 × 4 pixels, 25 of them raised; a pin relief that keeps the depth of the bust, an arm passing in front of the torso, and a tray of dropped fragments. On the front edge, sixteen output heads write into the image, which sits outside the cluster between the slices of L2 cache. Each step lights the parts at work and runs the data from one to the next.",
    caption:
      "One cluster (GPC) seen as a machine, not to scale: twelve SMs at the back, the rasteriser in the centre with a 25-pixel triangle, the depth buffer as a relief, and sixteen output units on the edge (7 clusters × 16 = 112 pixels per cycle). The image and the L2 cache are outside the cluster, on the lower step.",
  },
});
