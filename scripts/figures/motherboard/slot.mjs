// Phase « À travers le circuit, vers le slot » (m15–m19) of the motherboard page journey,
// drawn with the anatomy skill, framed by ../journey.mjs.
// The object: a piece of motherboard sawn out between the processor and the PCIe x16 slot, seen
// from the processor's side. In front of the slot the board is peeled in steps, one copper layer
// after the other (signal, ground, signal, ground, power, signal), and the cut stops on a wall that
// runs through the row of vias at the foot of the slot. On the left, the processor with its lid cut
// away: the die, the packet buffer and the sixteen lane transceivers. Eleven pairs run on the top
// layer, five dive to the third one. The front wall of the slot is opened to show the spring contacts
// and the gold fingers of the graphics card on its way in (we see the back of the card, as in a PC).
// 1 world unit = 1 mm for the slot, the card and the pin pitch. The board's thickness is drawn about
// nine times too big, the traces about four times too wide, the way from the processor is shortened.
import { journey } from "../journey.mjs";

// ---------- world ----------
const X0 = -67, X1 = 56, Y0 = -33, Y1 = 41; // the sawn piece of board, top at z = 0
const WALL = -13; // the cut stops here, through the vias
const PITCH = 2.8; // copper to copper
const CU = 0.42; // copper thickness
const LAYERS = 6;
const zOf = (n) => -(n - 1) * PITCH; // top of copper layer n (1…6)
const BOTTOM = zOf(LAYERS) - CU - 0.5;
const STEP = [0, 14.5, 20, 39.5, 45, 50.6, X1]; // right end of layer n in front of the wall

const SLOT = { x: -35, w: 89.5, y0: -27, y1: -19.5, h: 11.2 };
const MID = -23.25; // middle of the slit
const SLIT = 1.9;
const OPEN = [2.5, 37]; // the front wall is cut away between these
const SILL = 2.4;
const pinX = (p) => 52 - p - (p > 11 ? 2 : 0); // contact 1…82, key after 11, 1 mm pitch
const B_LANE = [14, 19, 23, 27, 33, 37, 41, 45, 50, 54, 58, 62, 66, 70, 74, 78]; // first contact of each lane
const laneX = (l) => pinX(B_LANE[l]) - 0.5;

const LIFT = 3.6; // the card is not fully home: the top of its fingers still shows
const CARD_T = 1.57;
const CARD_Y1 = MID + CARD_T / 2;
const CARD_Y0 = MID - CARD_T / 2;
const CZ = 1.4 + LIFT; // bottom of the card edge
const CARD_TOP = CZ + 43;
const BRK_X = 57.4; // the steel bracket, against the edge of the board

const J = await journey({
  page: "motherboard",
  phase: "slot",
  fit: [
    [X0, Y1, BOTTOM], [X1, Y1, BOTTOM], [X1, Y1, zOf(6)], [X0, Y0, 0], [X0, Y1, 0], [-62, CARD_Y0, CARD_TOP], [BRK_X + 1, CARD_Y0, CARD_TOP], [BRK_X + 1, -32, CARD_TOP + 1],
  ],
  azimuth: 55,
  elevation: 35,
  width: 760,
  height: 600,
  pad: 16,
});
const { k, P, at, S, L, D, poly, card } = J;
const depth = (x, y, z = 0) => k.depthOf([x, y, z], P);
const slab = (plan, z, h, tone = "mid", steps = 1, bevel = 0, crease = "lo") => S(k.slabOf({ r: 0, ...plan }, z, h, P, steps, bevel), { tone, crease });
const fillPoly = (pts, cls, extra = "") => `<path class="${cls}"${extra} d="${poly(pts, true)}"/>`;
const shade = (pts, n) => fillPoly(pts, "iso-shade", ` data-shade="${n}"`);
const flat2 = (pts, z) => poly(pts.map(([x, y]) => [x, y, z]));
const trace = (d, cls = "") => (d ? `<path class="iso-line sl-tr ${cls}" data-tone="hi" d="${d}"/>` : "");
const g = (cls, inner) => `<g class="${cls}">${inner}</g>`;

// a plate standing in the xz plane: ring of [x, z], from y0 (back) to y1 (front, seen)
function plateY(ring, y0, y1, tone = "mid", inner = "") {
  let area = 0;
  ring.forEach(([ax, az], i) => { const [bx, bz] = ring[(i + 1) % ring.length]; area += ax * bz - bx * az; });
  const r = area > 0 ? ring : [...ring].reverse();
  const { cosA, sinE, cosE } = k.cameraOf(P);
  const sides = [];
  r.forEach(([ax, az], i) => {
    const [bx, bz] = r[(i + 1) % r.length];
    const len = Math.hypot(bx - ax, bz - az) || 1, nx = (bz - az) / len, nz = -(bx - ax) / len;
    if (nx * cosA * cosE + nz * sinE <= 1e-6) return;
    const q = [[ax, y1, az], [bx, y1, bz], [bx, y0, bz], [ax, y0, az]];
    sides.push((nz > 0.6 ? fillPoly(q, "iso-top") : shade(q, 0)) + `<path class="iso-line iso-edge" data-tone="${tone}" d="${poly(q, true)}"/>`);
  });
  const face = r.map(([x, z]) => [x, y1, z]);
  return `<g class="iso-solid">${sides.join("")}${shade(face, 3)}${inner}<path class="iso-line iso-edge" data-tone="${tone}" d="${poly(face, true)}"/></g>`;
}
// a plate standing in the yz plane: ring of [y, z], from x0 to x1 (the seen face)
function plateX(ring, x0, x1, tone = "mid", inner = "") {
  let area = 0;
  ring.forEach(([ay, az], i) => { const [by, bz] = ring[(i + 1) % ring.length]; area += ay * bz - by * az; });
  const r = area > 0 ? ring : [...ring].reverse();
  const { sinA, sinE, cosE } = k.cameraOf(P);
  const sides = [];
  r.forEach(([ay, az], i) => {
    const [by, bz] = r[(i + 1) % r.length];
    const len = Math.hypot(by - ay, bz - az) || 1, ny = (bz - az) / len, nz = -(by - ay) / len;
    if (ny * sinA * cosE + nz * sinE <= 1e-6) return;
    const q = [[x1, ay, az], [x1, by, bz], [x0, by, bz], [x0, ay, az]];
    sides.push((nz > 0.6 ? fillPoly(q, "iso-top") : shade(q, 3)) + `<path class="iso-line iso-edge" data-tone="${tone}" d="${poly(q, true)}"/>`);
  });
  const face = r.map(([y, z]) => [x1, y, z]);
  return `<g class="iso-solid">${sides.join("")}${shade(face, 1)}${inner}<path class="iso-line iso-edge" data-tone="${tone}" d="${poly(face, true)}"/></g>`;
}
const boxRing = (a0, z0, a1, z1) => [[a0, z0], [a1, z0], [a1, z1], [a0, z1]];

// ---------- the pairs ----------
const HALF = 0.55; // half the distance between the two wires of a pair
const EDGE = -38; // right edge of the processor socket
const TOP_LANES = [15, 14, 13, 12, 11, 10, 9, 8, 7, 6, 5]; // stay on the top layer
const DEEP = [4, 3, 2, 1, 0]; // dive to the third layer
const exitY = (l) => (l >= 5 ? 0.2 + (15 - l) * 2.45 : 27.6 + (4 - l) * 2.55);
const CH = 3; // corner cut at 45°
const runX = (l) => laneX(l) + (l === 5 ? -0.4 : 0);
const VIA_X = { 4: 22.4, 3: 25.8, 2: 29.2, 1: 32.6, 0: 36 }; // where the deep pairs meet the wall
const deepY = (l) => 9 + (4 - l) * 5.2; // height at which they come out on the third layer
const DIVE = (l) => [-26 + (4 - l) * 2.2, exitY(l)];
const RST = { chip: [5, 35.6], via: [11.6, 36.4], y: 35.6, x: 38.2 };

// corner geometry for one wire of a pair, offset o from the centre line (+: outside of the bend)
const bend = (x0, y, x, o, yEnd) => {
  const c = CH + o * 0.6;
  return [[x0, y + o], [x + o - c, y + o], [x + o, y + o - c], [x + o, yEnd]];
};
const WIG_N = 4, WIG_P = 2.05, WIG_A = 1.15;
const wigTop = (l) => exitY(l) - CH - 0.6;
// the inside wire gets the wiggles, just after the bend
const wiggle = (l) => {
  const x = runX(l) - HALF, y = wigTop(l), out = [[x, y]];
  for (let i = 0; i < WIG_N; i++) {
    const a = y - i * WIG_P;
    out.push([x, a - 0.2], [x - WIG_A, a - 0.5], [x - WIG_A, a - 1.2], [x, a - 1.5]);
  }
  out.push([x, y - WIG_N * WIG_P]);
  return out;
};
const CAP_Y = -12.4;
const LAND = SLOT.y1 - 0.6; // the pads under the foot of the slot

// ---------- the board, layer by layer from the bottom ----------
const lshape = (n, by = 0, wall = WALL) => {
  const x = STEP[n] - by;
  if (x >= X1 - by - 1e-6) return [[X0, Y0], [x, Y0], [x, Y1], [X0, Y1]];
  return [[X0, Y0], [X1, Y0], [X1, wall], [x, wall], [x, Y1], [X0, Y1]];
};
const lslab = (ring, z, h, tone, crease = "lo") => S(k.extrude(ring, z, h, P, { convex: ring.length === 4 }), { tone, crease });
// glass cloth seen on the bare resin
function weave(x0, x1, y0, y1, z, gap = 1.5) {
  const out = [];
  for (let x = x0 + gap; x < x1 - 0.1; x += gap) out.push(flat2([[x, y0], [x, y1]], z));
  for (let y = y0 + gap; y < y1 - 0.1; y += gap) out.push(flat2([[x0, y], [x1, y]], z));
  return g("sl-weave", L(out.join(""), { tone: "faint" }));
}
function board() {
  const out = [`<path class="iso-halo" d="${k.haloOf({ x: X0, y: Y0, w: X1 - X0, d: Y1 - Y0, r: 0 }, BOTTOM, 4, P)}"/>`];
  // solder mask under the last layer
  out.push(lslab(lshape(6), BOTTOM, 0.5, "mid"));
  for (let n = LAYERS; n >= 1; n--) {
    const z = zOf(n), signal = n === 1 || n === 3 || n === 6, xl = n > 1 ? STEP[n - 1] : 0;
    // resin and glass between this layer and the next one
    if (n < LAYERS) out.push(card("pcb-layers", lslab(lshape(n), zOf(n + 1), PITCH - CU, "mid", "faint")));
    if (n === 1) {
      out.push(g("sl-mask", lslab(lshape(1), z - CU, CU, "hi", "mid")));
      continue;
    }
    if (signal) {
      out.push(card("pcb-layers", g("sl-resin", lslab(lshape(n), z - CU, CU, "mid", "faint")) + weave(xl, STEP[n], WALL, Y1, z)));
      if (n === 3) out.push(layer3());
      if (n === 6) out.push(layer6());
    } else {
      out.push(card("copper-plane", g("sl-cu", lslab(lshape(n), z - CU, CU, "hi", "mid")) + planeDetail(n, xl, STEP[n], z)));
    }
  }
  return out.join("");
}
function planeDetail(n, x0, x1, z) {
  const out = [], mid = (x0 + x1) / 2;
  // stitching vias, a clearance ring around each hole that must not touch the plane
  for (let y = 38; y > -11; y -= 5.4) {
    const x = mid + (Math.round(y) % 2 ? 1 : -1) * 0.8;
    out.push(fillPoly(k.circleRing(x, y, 0.62, 18).map(([a, b]) => [a, b, z]), "iso-shade", ' data-shade="0"'), L(k.ring(x, y, 0.62, z, P, 18), { tone: "lo" }));
  }
  if (n === 5) {
    // the power layer is cut into islands: 12 V on one side, 3.3 V on the other
    const gap = [[x0, 20.4], [mid - 0.4, 20.4], [mid + 0.8, 19.2], [x1, 19.2]];
    out.push(fillPoly([...gap, ...gap.map(([x, y]) => [x, y - 1.1]).reverse()].map(([x, y]) => [x, y, z]), "iso-shade", ' data-shade="0"'));
    out.push(L(flat2(gap, z) + flat2(gap.map(([x, y]) => [x, y - 1.1]), z), { tone: "lo" }));
  }
  return out.join("");
}
function layer3() {
  const z = zOf(3), out = [];
  for (const l of DEEP) for (const o of [-HALF, HALF]) out.push(trace(flat2(bend(12, deepY(l), VIA_X[l], o, WALL), z)));
  const lanes = card("trace pcie-link", out.join(""));
  const rst = card("reset-signal", trace(flat2([[12, RST.y], [RST.x - CH, RST.y], [RST.x, RST.y - CH], [RST.x, WALL]], z)));
  // ground pads of the stitching vias between the pairs
  const dots = [];
  for (const l of [4, 3, 2, 1]) for (let y = deepY(l) - 5; y > -10; y -= 4.4) dots.push(at([VIA_X[l] + 1.7, y, z]));
  return lanes + rst + card("copper-plane", D(dots, { size: 1.1, tone: "mid" }));
}
function layer6() {
  const z = zOf(6), out = [];
  // slow signals of the bottom layer, coming from the edge of the piece
  for (let i = 0; i < 3; i++) out.push(flat2([[51.8 + i * 1.2, Y1], [51.8 + i * 1.2, 12 - i * 1.2], [51.6 + i * 0.9, 10 - i * 1.2], [51.6 + i * 0.9, WALL]], z));
  return card("trace", g("sl-toptr", trace(out.join(""), "sl-thin")));
}

// ---------- the wall: vias cut in half ----------
const wallRect = (x0, x1, z0, z1) => [[x0, WALL, z0], [x1, WALL, z0], [x1, WALL, z1], [x0, WALL, z1]];
function barrel(x, zEnd, lands, r = 0.52, t = 0.24) {
  const out = [];
  out.push(shade(wallRect(x - r, x + r, zEnd, 0), 0));
  for (const z of lands) out.push(`<path class="sl-metal" d="${poly(wallRect(x - r - 0.5, x + r + 0.5, z - CU, z), true)}"/>`);
  out.push(shade(wallRect(x - r + t, x + r - t, zEnd + (lands.length ? 0 : 0), 0), 0));
  out.push(`<path class="sl-metal" d="${poly(wallRect(x - r - t / 2, x - r + t, zEnd, 0), true)}${poly(wallRect(x + r - t, x + r + t / 2, zEnd, 0), true)}"/>`);
  // the half pad left on top of the board, behind the cut
  const pad = r + 0.36;
  const half = Array.from({ length: 13 }, (_, i) => { const a = Math.PI + (i / 12) * Math.PI; return [Math.cos(a), Math.sin(a)]; });
  out.push(`<path class="sl-metal" d="${poly([...half.map(([c, s]) => [x + c * pad, WALL + s * pad, 0]), ...half.map(([c, s]) => [x + c * r * 0.7, WALL + s * r * 0.7, 0]).reverse()], true)}"/>`);
  return out.join("");
}
function wall() {
  const out = [];
  // clearances: the ground plane stops short of the signal vias
  const clear = [];
  for (const l of DEEP) clear.push(shade(wallRect(VIA_X[l] - 1.55, VIA_X[l] + 1.55, zOf(2) - CU, zOf(2)), 0) + L(poly(wallRect(VIA_X[l] - 1.55, VIA_X[l] + 1.55, zOf(2) - CU, zOf(2)), true), { tone: "lo" }));
  out.push(card("impedance", clear.join("")));
  // ground vias around the pairs
  const gnd = [20.7, 24.1, 27.5, 30.9, 34.3];
  out.push(card("impedance", g("sl-gnd", gnd.map((x) => barrel(x, zOf(3), [zOf(2)], 0.26, 0.15)).join(""))));
  for (const l of DEEP) out.push(card("via", [-1, 1].map((s) => barrel(VIA_X[l] + s * HALF, zOf(3), [], 0.34, 0.17)).join("")));
  out.push(card("reset-signal", barrel(RST.x, zOf(3), [], 0.34, 0.17)));
  // ground to layer 4, 12 V to layer 5, slow signals to layer 6
  out.push(card("copper-plane", [41.2, 43.4].map((x) => barrel(x, zOf(4), [zOf(2)], 0.5)).join("") + [46.4, 48.8].map((x) => barrel(x, zOf(5), [], 0.5)).join("")));
  out.push([51.6, 52.5, 53.4].map((x) => barrel(x, zOf(6), [], 0.26, 0.16)).join(""));
  return out.join("");
}

// ---------- the top layer ----------
function topLayer() {
  const z = 0, out = [], plain = [], foot = [], wig = [];
  for (const l of TOP_LANES) {
    const x = runX(l), y = exitY(l);
    plain.push(flat2(bend(EDGE, y, x, HALF, LAND), z));
    const inner = bend(EDGE, y, x, -HALF, wigTop(l));
    plain.push(flat2(inner, z), flat2([[x - HALF, wigTop(l) - WIG_N * WIG_P], [x - HALF, LAND]], z));
    wig.push(flat2(wiggle(l), z));
  }
  const dive = [];
  for (const l of DEEP) {
    const [dx, dy] = DIVE(l);
    for (const o of [-HALF, HALF]) { plain.push(flat2([[EDGE, dy + o], [dx, dy + o]], z)); dive.push([dx, dy + o * 1.2]); }
    // out of the via, across the foot of the slot
    for (const o of [-HALF, HALF]) { const vx = VIA_X[l] + o, tx = laneX(l) + o, m = WALL - 1 + o * 0.41; foot.push(flat2([[vx, WALL - 0.4], [vx, m], [tx, m - Math.abs(vx - tx)], [tx, LAND]], z)); }
  }
  // ground vias sewn between the pairs
  const stitch = [];
  for (const l of TOP_LANES.slice(0, -1)) for (let y = exitY(l) - 3; y > -10.5; y -= 3.6) stitch.push(at([runX(l) + 2, y, z]));
  out.push(D(stitch, { size: 0.95, tone: "mid" }));
  out.push(card("pcie-link trace", g("sl-toptr", trace(plain.join("")))), card("pcie-link trace", trace(foot.join(""))));
  out.push(card("length-matching pcie-link trace", g("sl-wig sl-toptr", trace(wig.join("")))));
  out.push(card("via", dive.map(([x, y]) => `<path class="sl-metal" d="${k.ring(x, y, 0.72, z, P, 18)}"/><path class="iso-shade" data-shade="0" d="${k.ring(x, y, 0.36, z, P, 14)}"/>`).join("")));
  // reset line: chip, short run, via; and on the other side, from the via to contact 11
  const [cx, cy] = RST.chip, [vx, vy] = RST.via;
  out.push(card("reset-signal", trace(flat2([[cx + 2, vy], [vx, vy]], z) + flat2([[RST.x, WALL - 0.4], [RST.x, WALL - 1.6], [pinX(11), WALL - 1.6 - (pinX(11) - RST.x)], [pinX(11), LAND]], z)) + `<path class="sl-metal" d="${k.ring(vx, vy, 0.72, z, P, 18)}"/><path class="iso-shade" data-shade="0" d="${k.ring(vx, vy, 0.36, z, P, 14)}"/>`));
  // 12 V pour at the foot of the slot
  out.push(card("copper-plane", `<path class="sl-metal sl-pour" d="${poly([[45.4, WALL - 1, 0], [51.6, WALL - 1, 0], [51.6, LAND, 0], [45.4, LAND, 0]], true)}"/>`));
  // flash chip lines
  const [fx, fy] = FLASH;
  const spi = [];
  for (let i = 0; i < 4; i++) spi.push(flat2([[fx - 1.9 + i * 1.27, fy + 3.6], [fx - 1.9 + i * 1.27, Y1]], z));
  out.push(card("uefi", trace(spi.join(""), "sl-thin")));
  return out.join("");
}
const FLASH = [-7.5, 32.4];
function gullPack(cx, cy, w, d, h, pins, pitch, id, along = "x") {
  // legs on the two long sides, body with its bevel and pin-1 dot
  const out = [];
  const leg = (i, s) => {
    const u = (i - (pins - 1) / 2) * pitch;
    return along === "x" ? { x: cx + u - 0.24, y: s < 0 ? cy - d / 2 - 1 : cy + d / 2, w: 0.48, d: 1 } : { x: s < 0 ? cx - w / 2 - 1 : cx + w / 2, y: cy + u - 0.24, w: 1, d: 0.48 };
  };
  for (let i = 0; i < pins; i++) out.push(g("sl-gold", slab(leg(i, -1), 0, 0.35, "hi", 1, 0, "none")));
  out.push(slab({ x: cx - w / 2, y: cy - d / 2, w, d, r: 0.25 }, 0.25, h, "hi", 2, 0.35, "mid"));
  for (let i = 0; i < pins; i++) out.push(g("sl-gold", slab(leg(i, 1), 0, 0.35, "hi", 1, 0, "none")));
  out.push(L(k.ring(cx - w / 2 + 1, cy + d / 2 - 1, 0.42, h + 0.25, P, 16), { tone: "mid" }));
  return card(id, out.join(""));
}
const chipCap = (x, y, w, d, h = 0.7) => {
  // ceramic capacitor: body and its two metal ends
  const alongY = d > w, e = 0.3;
  const ends = alongY ? [{ x, y, w, d: e }, { x, y: y + d - e, w, d: e }] : [{ x, y, w: e, d }, { x: x + w - e, y, w: e, d }];
  return g("sl-gold", slab(ends[0], 0, h, "mid", 1, 0, "none")) + slab(alongY ? { x, y: y + e, w, d: d - 2 * e } : { x: x + e, y, w: w - 2 * e, d }, 0, h, "mid", 1, 0, "none") + g("sl-gold", slab(ends[1], 0, h, "mid", 1, 0, "none"));
};
function topParts() {
  const items = [], add = (x, y, svg) => items.push({ key: depth(x, y), svg });
  // the two coupling capacitors of each pair, close to the slot
  for (const l of TOP_LANES) for (const s of [-1, 1]) { const x = runX(l) + s * 0.62; add(x, CAP_Y, card("pcie-link", chipCap(x - 0.46, CAP_Y - 1, 0.92, 2))); }
  add(FLASH[0], FLASH[1], gullPack(FLASH[0], FLASH[1], 5.4, 5.2, 1.7, 4, 1.27, "uefi"));
  add(RST.chip[0], RST.chip[1], gullPack(RST.chip[0], RST.chip[1], 2.9, 3, 1.1, 3, 0.95, "reset-signal"));
  for (const [x, y] of [[-13, 29], [-13, 32], [0, 29.6], [9.4, 31]]) add(x, y, chipCap(x - 0.9, y - 0.5, 1.8, 1));
  // polymer capacitors of the processor's supply
  for (const x of [-62.4, -56.4, -50.4]) add(x, -14, S(k.cylinder(x, -14, 2.3, 0, 5.4, P, 30, 0.3), { tone: "hi", crease: "mid" }) + g("sl-steel", `<path class="iso-top" d="${k.ring(x, -14, 1.85, 5.4, P, 28)}"/>`) + L(k.lineOnTop([x - 1.3, -15.3], [x + 1.3, -12.7], 5.4, P) + k.lineOnTop([x - 1.3, -12.7], [x + 1.3, -15.3], 5.4, P), { tone: "lo" }));
  for (const [x, y] of [[-43.6, -26], [-43.6, -23], [-44.6, -15], [-44.6, -12]]) add(x, y, chipCap(x - 0.9, y - 0.5, 1.8, 1));
  items.sort((a, b) => a.key - b.key);
  return items.map((i) => i.svg).join("");
}

// two coils of the processor's supply: they stand under the card, so they are drawn before it
function coils() {
  let out = "";
  for (const x of [-61, -51.6]) {
    const p = { x: x - 3.6, y: -28.6, w: 7.2, d: 7.2, r: 0.7 };
    out += slab(p, 0, 4.6, "hi", 3, 0.4, "mid") + L(k.planOutline(k.insetPlan(p, 1.3), 4.6, P, 3), { tone: "lo" });
  }
  return out;
}

// ---------- the processor ----------
const SOC = { x: X0 + 1, y: -4, w: EDGE - X0 - 1, d: 44 };
const PKG = { x: SOC.x + 1.4, y: SOC.y + 1.5, w: SOC.w - 2.8, d: SOC.d - 3 };
const PKG_Z = 2, PKG_H = 1.3, SUB = PKG_Z + PKG_H;
const DIE = { x: -57, y: 1.4, w: 13.4, d: 33.2 };
const DIE_H = 0.9, DT = SUB + DIE_H;
const LID_CUT = -56; // the lid is cut away to the right of this
const phyY = (i) => DIE.y + 0.9 + i * 1.98; // i: 0 = lane 15 … 15 = lane 0
const BYTE = (t) => ({ x: -54.6 + (t % 4) * 1.75, y: 9 + Math.floor(t / 4) * 2.7 + (t >= 12 ? 1.2 : 0), w: 1.35, d: 2.1 });
function cpu() {
  const out = [];
  // socket: frame, then the package in it
  out.push(slab({ ...SOC, r: 0.8 }, 0, 2, "mid", 3, 0.3));
  out.push(slab({ ...PKG, r: 0.5 }, PKG_Z, PKG_H, "hi", 2, 0));
  out.push(L(k.sideSeam({ ...PKG, r: 0.5 }, PKG_Z + 0.65, P, 2), { tone: "lo" }));
  // the pairs across the package, from the die to its edge
  const fan = [];
  for (let i = 0; i < 16; i++) for (const o of [-0.35, 0.35]) { const y = exitY(15 - i); fan.push(flat2([[DIE.x + DIE.w, phyY(i) + 0.75 + o], [DIE.x + DIE.w + 0.8, phyY(i) + 0.75 + o], [PKG.x + PKG.w - 0.7, y + o], [PKG.x + PKG.w, y + o]], SUB)); }
  const caps = [];
  for (let i = 0; i < 5; i++) caps.push(slab({ x: -54 + i * 2.6, y: 36.4, w: 1.4, d: 0.8 }, SUB, 0.5, "mid", 1, 0, "none"));
  out.push(card("pcie-link", trace(fan.join(""), "sl-thin")));
  // the bare die
  out.push(slab({ ...DIE, r: 0.2 }, SUB, DIE_H, "hi", 1, 0));
  const lines = [flat2([[DIE.x, 7.6], [-47.2, 7.6]], DT), flat2([[DIE.x, 26], [-47.2, 26]], DT), flat2([[-47.2, DIE.y], [-47.2, DIE.y + DIE.d]], DT)];
  for (let i = 1; i < 4; i++) lines.push(flat2([[DIE.x, 26 + i * 2.15], [-47.2, 26 + i * 2.15]], DT));
  out.push(L(lines.join(""), { tone: "lo" }));
  // sixteen transceivers on the edge of the die
  for (let i = 0; i < 16; i++) out.push(card("link-training", `<g class="sl-phy" data-lane="${15 - i}">${slab({ x: -46.6, y: phyY(i), w: 2.6, d: 1.5 }, DT, 0.7, "hi", 1, 0, "none")}</g>`));
  // the packet: 12 bytes of header, 8 of number and check, in the send buffer
  out.push(card("tlp", L(flat2([[-55.2, 8.4], [-47.7, 8.4], [-47.7, 23.7], [-55.2, 23.7], [-55.2, 8.4]], DT), { tone: "mid" })));
  for (let t = 0; t < 20; t++) out.push(card("tlp", `<g class="sl-byte" data-byte="${t}">${slab(BYTE(t), DT, 0.6, "hi", 1, 0, "none")}</g>`));
  out.push(caps.join(""));
  // the metal lid, cut away over the rest of the die
  const lid = { x: PKG.x + 1.2, y: PKG.y + 1.4, w: LID_CUT - PKG.x - 1.2, d: PKG.d - 2.8 };
  out.push(slab({ ...lid, w: 1.6 }, SUB, 1.4, "mid"), g("sl-steel", slab(lid, SUB + 1.4, 1.7, "hi", 1, 0.35, "mid")));
  out.push(L(flat2([[lid.x + 1.6, lid.y + lid.d], [lid.x + 1.6, lid.y]].map(([a, b]) => [a, b]), SUB + 3.1), { tone: "lo" }));
  out.push(L([[8, 24], [11, 19]].map(([a, b], i) => flat2([[lid.x + 3.6 + i * 2, a], [lid.x + 3.6 + i * 2, b]], SUB + 3.1)).join(""), { tone: "lo", free: true }));
  return out.join("");
}

// ---------- the slot ----------
const FRONT = MID + SLIT / 2, BACK = MID - SLIT / 2;
function slotBack() {
  const out = [];
  // floor, far wall with its inside face, then the far row of contacts
  out.push(slab({ x: SLOT.x, y: SLOT.y0, w: SLOT.w, d: SLOT.y1 - SLOT.y0 }, 0, 1.2, "mid"));
  out.push(slab({ x: SLOT.x, y: SLOT.y0, w: SLOT.w, d: BACK - SLOT.y0 }, 1.2, SLOT.h - 1.2, "hi", 1, 0, "mid"));
  const far = [];
  for (let p = 1; p <= 82; p++) far.push(poly([[pinX(p), BACK, 1.6], [pinX(p), BACK, SLOT.h - 0.6]]));
  out.push(L(far.join(""), { tone: "lo" }));
  out.push(slotTeeth(SLOT.y0 + 1.1, SLOT.x, SLOT.x + SLOT.w));
  // latch at the far end
  out.push(slab({ x: SLOT.x - 5.4, y: MID - 2.6, w: 5.4, d: 5.2, r: 0.3 }, 0, 3.4, "mid", 2));
  out.push(slab({ x: SLOT.x - 4.6, y: MID - 1.9, w: 2.4, d: 3.8, r: 0.3 }, 3.4, 9.4, "hi", 2, 0.3));
  return card("pcie-slot", out.join(""));
}
// the small openings above the contacts, along the top of a wall
function slotTeeth(y, x0, x1) {
  const out = [], z = SLOT.h;
  for (let p = 1; p <= 82; p++) {
    const x = pinX(p);
    if (x < x0 + 0.4 || x > x1 - 0.4) continue;
    out.push(poly([[x - 0.3, y, z], [x + 0.3, y, z], [x + 0.3, y + 1.3, z], [x - 0.3, y + 1.3, z]], true));
  }
  return `<path class="iso-shade" data-shade="0" d="${out.join("")}"/>`;
}
const springOf = (p) => { const x = pinX(p); return [[x, SLOT.y1 - 0.9, 0.9], [x, SLOT.y1 - 0.9, 2.6], [x, FRONT + 0.05, 6.4], [x, FRONT + 0.2, 7.2], [x, FRONT + 1.2, 9.2]]; };
function slotFront() {
  const out = [];
  const D0 = SLOT.y1 - FRONT;
  const wallPart = (x0, x1, z0, h) => slab({ x: x0, y: FRONT, w: x1 - x0, d: D0 }, z0, h, "hi", 1, 0, "mid");
  // left part, whole
  out.push(wallPart(SLOT.x, OPEN[0], 0, SLOT.h), slotTeeth(FRONT + 0.6, SLOT.x, OPEN[0]));
  // the sill left under the opening and the contacts standing in it
  const end = SLOT.x + SLOT.w;
  out.push(wallPart(OPEN[0], OPEN[1], 0, SILL));
  const inn = [], hi = [];
  for (let p = 82; p >= 1; p--) {
    const x = pinX(p);
    if (x < OPEN[0] + 0.3 || x > OPEN[1] - 0.3) continue;
    hi.push(poly(springOf(p)));
  }
  out.push(trace(hi.join(""), "sl-spring"));
  // the key that fills the notch of the card
  out.push(wallPart(OPEN[1], end, 0, SLOT.h), slotTeeth(FRONT + 0.6, OPEN[1], end));
  // ribs moulded on the outside of the wall
  for (let x = SLOT.x + 4; x < end - 1; x += 4) if (x < OPEN[0] - 1 || x > OPEN[1] + 1) inn.push(poly([[x, SLOT.y1, 1.4], [x, SLOT.y1, SLOT.h - 1.6]]));
  inn.push(poly([[SLOT.x, SLOT.y1, 1.4], [OPEN[0], SLOT.y1, 1.4]]), poly([[SLOT.x, SLOT.y1, SLOT.h - 1.6], [OPEN[0], SLOT.y1, SLOT.h - 1.6]]), poly([[OPEN[1], SLOT.y1, 1.4], [end, SLOT.y1, 1.4]]), poly([[OPEN[1], SLOT.y1, SLOT.h - 1.6], [end, SLOT.y1, SLOT.h - 1.6]]));
  out.push(L(inn.join(""), { tone: "lo" }));
  return card("pcie-slot", out.join(""));
}

// ---------- the graphics card, from the back ----------
const GPU = { x: 1, z: CZ + 17, w: 22, h: 22 };
const face = (x0, z0, x1, z1) => [[x0, CARD_Y1, z0], [x1, CARD_Y1, z0], [x1, CARD_Y1, z1], [x0, CARD_Y1, z1]];
const onCard = (x, z) => [x, CARD_Y1, z];
const ringCard = (x, z, r) => poly(Array.from({ length: 20 }, (_, i) => onCard(x + r * Math.cos((i / 20) * 2 * Math.PI), z + r * Math.sin((i / 20) * 2 * Math.PI))), true);
function bump(x0, z0, x1, z1, t, tone = "mid") { return plateY(boxRing(x0, z0, x1, z1), CARD_Y1, CARD_Y1 + t, tone); }
function gfx() {
  const z = CZ, out = [];
  const ring = [
    [-62, z + 12], [-42.6, z + 12], [-42.6, z + 7.4], [-39.6, z + 6.2], [-39.6, z + 10], [-37.4, z + 11.2], [-33.4, z + 11.2], [-33.4, z + 0.6], [-32.8, z],
    [38.7, z], [38.7, z + 7.6], [40.3, z + 7.6], [40.3, z], [52.4, z], [53, z + 0.6], [53, z + 11.2], [55.4, z + 11.2], [55.4, CARD_TOP], [-62, CARD_TOP],
  ];
  out.push(g("sl-card", plateY(ring, CARD_Y0, CARD_Y1, "hi")));
  // gold fingers
  const f = [];
  for (let p = 1; p <= 82; p++) f.push(poly(face(pinX(p) - 0.36, z + (p === 1 || p === 81 ? 2.2 : 0.8), pinX(p) + 0.36, z + 7.2), true));
  out.push(card("pcie-slot", `<path class="sl-metal" d="${f.join("")}"/>`));
  // each pair: finger, capacitor, then a via down to an inner layer of the card
  const t = [], caps = [], vias = [];
  for (let l = 0; l < 16; l++) for (const o of [-0.5, 0.5]) {
    const x = laneX(l) + o, top = z + 11.6 + (l % 2) * 1.3;
    t.push(poly([onCard(x, z + 7.2), onCard(x, top)]));
    caps.push([x, z + 9.3]);
    vias.push([x, top]);
  }
  out.push(card("pcie-link", L(t.join(""), { tone: "hi" })));
  out.push(caps.map(([x, cz]) => `<path class="sl-metal" d="${poly(face(x - 0.36, cz - 0.7, x + 0.36, cz + 0.7), true)}"/>`).join(""));
  out.push(vias.map(([x, vz]) => `<path class="sl-metal" d="${ringCard(x, vz, 0.46)}"/><path class="iso-shade" data-shade="0" d="${ringCard(x, vz, 0.2)}"/>`).join(""));
  out.push(gpuBack());
  // memory chips are on the other side: their capacitors and vias show here
  for (const [mx, mz] of [[-21, z + 21], [-21, z + 34], [33, z + 21], [33, z + 34]]) {
    out.push(L(poly(face(mx - 5, mz - 4.4, mx + 5, mz + 4.4), true), { tone: "lo" }));
    const d = []; for (let c = 0; c < 9; c++) for (let r = 0; r < 6; r++) if (r < 2 || r > 3) d.push(at(onCard(mx - 4 + c, mz - 3 + r * 1.2)));
    out.push(D(d, { size: 0.75, tone: "mid" }));
    for (let i = 0; i < 4; i++) out.push(bump(mx - 3.4 + i * 1.9, mz - 0.5, mx - 2.2 + i * 1.9, mz + 0.4, 0.5));
  }
  // power stage pins at the far end, big solder joints and polymer capacitors
  for (let r = 0; r < 4; r++) for (let c = 0; c < 2; c++) out.push(L(ringCard(-52 + c * 5.4, z + 18 + r * 6, 1.5), { tone: "mid" }), `<path class="sl-metal" d="${ringCard(-52 + c * 5.4, z + 18 + r * 6, 0.8)}"/>`);
  for (let r = 0; r < 4; r++) out.push(bump(-41, z + 16.6 + r * 6, -37.6, z + 19 + r * 6, 0.9, "hi"));
  // screws in the corners
  for (const [x, zz] of [[-59, z + 15], [-59, CARD_TOP - 3], [51.5, z + 15], [51.5, CARD_TOP - 3]]) out.push(`<path class="iso-shade" data-shade="0" d="${ringCard(x, zz, 1)}"/>`, L(ringCard(x, zz, 1.7) + ringCard(x, zz, 1), { tone: "mid" }));
  out.push(bracket());
  return `<g class="sl-gfx">${out.join("")}</g>`;
}
function gpuBack() {
  const { x, z, w, h } = GPU, out = [];
  // the back of the chip: a field of capacitors under its thousands of balls, framed by the heatsink's spring plate
  out.push(L(poly(face(x, z, x + w, z + h), true), { tone: "hi" }));
  const d = []; for (let c = 0; c < 20; c++) for (let r = 0; r < 20; r++) if (c < 4 || c > 15 || r < 4 || r > 15) d.push(at(onCard(x + 1.5 + c, z + 1.5 + r)));
  out.push(D(d, { size: 0.8, tone: "mid" }));
  for (let r = 0; r < 6; r++) for (let c = 0; c < 6; c++) out.push(bump(x + 5.9 + c * 1.75, z + 5.8 + r * 1.8, x + 7.1 + c * 1.75, z + 6.7 + r * 1.8, 0.5, "hi"));
  const screws = [];
  for (const [sx, sz] of [[-2.4, -2.4], [w + 2.4, -2.4], [-2.4, h + 2], [w + 2.4, h + 2]]) screws.push(`<path class="sl-metal" d="${ringCard(x + sx, z + sz, 1.5)}"/>`, L(ringCard(x + sx, z + sz, 1.5) + poly([onCard(x + sx - 0.8, z + sz), onCard(x + sx + 0.8, z + sz)]) + poly([onCard(x + sx, z + sz - 0.8), onCard(x + sx, z + sz + 0.8)]), { tone: "lo" }));
  return screws.join("") + card("enumeration", out.join(""));
}
function bracket() {
  const y0 = -34, y1 = -15.6, z0 = CZ - 6, z1 = CARD_TOP + 1.4, x = BRK_X;
  const inner = [];
  const hole = (a, b, c, d) => { const q = [[a + 1, b], [c - 1, b], [c, b + 1.2], [c, d], [a, d], [a, b + 1.2]].map(([y, z]) => [x, y, z]); return shade(q, 0) + L(poly(q, true), { tone: "hi" }) + L(poly([[x, a + 1.4, (b + d) / 2], [x, c - 1.4, (b + d) / 2]]), { tone: "mid" }); };
  // three video outputs, then a grille
  for (let i = 0; i < 3; i++) inner.push(hole(-30, CZ + 11 + i * 10.4, -23.6, CZ + 18.6 + i * 10.4));
  const slits = [];
  for (let i = 0; i < 8; i++) slits.push(poly([[x, -20.6, CZ + 11.4 + i * 3.6], [x, -17.8, CZ + 11.4 + i * 3.6], [x, -17.8, CZ + 13.2 + i * 3.6], [x, -20.6, CZ + 13.2 + i * 3.6]], true));
  inner.push(`<path class="iso-shade" data-shade="0" d="${slits.join("")}"/>`, L(slits.join(""), { tone: "lo" }));
  return g("sl-steel", plateX([[y0 + 3, z0], [y1 - 3, z0], [y1 - 3, z0 + 5], [y1, z0 + 7], [y1, z1], [y0, z1], [y0, z0 + 7], [y0 + 3, z0 + 5]], x - 0.9, x, "hi", inner.join("")));
}

// ---------- pulse routes ----------
const finger = (p, z = CZ + 5) => [pinX(p), CARD_Y1, z];
const phyAt = (l) => [-45.3, phyY(15 - l) + 0.75, DT + 0.7];
const fromDie = (l) => [phyAt(l), [DIE.x + DIE.w, phyY(15 - l) + 0.75, SUB], [PKG.x + PKG.w, exitY(l), SUB], [EDGE, exitY(l), 0]];
const topRun = (l) => { const x = runX(l), y = exitY(l); return [[EDGE, y, 0], [x - CH, y, 0], [x, y - CH, 0], [x, LAND, 0]]; };
const intoCard = (l) => {
  const x = laneX(l) + 0.5, top = CZ + 11.6 + (l % 2) * 1.3;
  return [[x, SLOT.y1, 1, "hide"], [x, CARD_Y1, CZ + 7.2, "hide"], [x, CARD_Y1, CZ + 7.4], [x, CARD_Y1, top], [x, CARD_Y1, top + 0.6, "hide"], [GPU.x + 3, CARD_Y1, GPU.z + 6, "hide"], [GPU.x + 5, CARD_Y1, GPU.z + 7], [GPU.x + 11, CARD_Y1, GPU.z + 11]];
};
const deepRun = (l) => [[STEP[2], deepY(l), zOf(3)], [VIA_X[l] - CH, deepY(l), zOf(3)], [VIA_X[l], deepY(l) - CH, zOf(3)], [VIA_X[l], WALL, zOf(3)]];
const climb = (l) => [[VIA_X[l], WALL, 0], [VIA_X[l], WALL - 0.8, 0], [laneX(l), WALL - 0.8 - Math.abs(VIA_X[l] - laneX(l)), 0], [laneX(l), LAND, 0]];
const dive = (l) => [[EDGE, exitY(l), 0], [...DIVE(l), 0], [...DIVE(l), -0.6, "hide"], [STEP[2] - 1, deepY(l), zOf(3), "hide"]];
const w19 = 8;
const PATHS = {
  // the reset line is released up to contact 11, then the lane answers back to the processor
  m15: [
    [RST.chip[0] + 1.5, RST.chip[1], 1.3], [RST.via[0], RST.via[1], 0], [RST.via[0], RST.via[1], -0.6, "hide"], [STEP[2] - 1, RST.y, zOf(3), "hide"], [STEP[2], RST.y, zOf(3)], [RST.x - CH, RST.y, zOf(3)], [RST.x, RST.y - CH, zOf(3)], [RST.x, WALL, zOf(3)], [RST.x, WALL, 0], [pinX(11), WALL - 4.4, 0], [pinX(11), LAND, 0],
    [pinX(11), SLOT.y1, 3, "hide"], [runX(9), SLOT.y1, 3, "hide"], [runX(9), LAND, 0], ...topRun(9).reverse().slice(1), ...fromDie(9).reverse().slice(1),
  ],
  // the packet leaves its buffer, one lane among the sixteen
  m16: [[-51, 15, DT + 0.6], ...fromDie(10), ...topRun(10).slice(1), ...intoCard(10)],
  // top layer, down a via, along the third layer, always over a plane
  m17: [...fromDie(2).slice(2), ...dive(2).slice(1), ...deepRun(2)],
  // third layer, up the via in the wall, foot of the slot
  m18: [...deepRun(3), ...climb(3)],
  // the inside wire of a pair, through its wiggles, up to the contact and the card
  m19: [
    ...bend(EDGE, exitY(w19), runX(w19), -HALF, wigTop(w19)).map(([x, y]) => [x, y, 0]), ...wiggle(w19).map(([x, y]) => [x, y, 0]), [runX(w19) - HALF, LAND, 0], ...intoCard(w19).slice(0, 4),
  ],
};

J.write({
  file: "slot",
  fig: "Fig 4",
  title: "À travers la carte, vers le slot",
  label:
    "Un morceau de carte mère découpé entre le processeur et le slot PCIe x16, vu du côté du processeur. À gauche, le processeur, capot en partie retiré : la puce, les vingt octets du paquet dans leur tampon et les seize émetteurs de voies. De là partent seize paires de pistes ; onze restent en surface, avec de petits zigzags après le virage, cinq plongent par des vias. À droite, la carte est pelée en marches : signaux, masse, signaux, masse, alimentation, signaux. La coupe s'arrête sur un mur qui tranche les vias au pied du slot. La paroi avant du slot est ouverte sur ses contacts à ressort et sur les doigts dorés de la carte graphique qui y entre, vue de dos, avec son équerre en acier.",
  caption: "Un morceau de carte pelé couche par couche. Le slot et la carte graphique (vue de dos) sont à l'échelle ; l'épaisseur de la carte mère et la largeur des pistes sont très agrandies, le trajet depuis le processeur est raccourci.",
  body: [board(), topLayer(), wall(), coils(), slotBack(), gfx(), slotFront(), topParts(), cpu(), `<g class="sl-echo" style="opacity:0"><circle class="hwf-glow" r="5"/><circle class="hwf-dot" r="1.4"/></g>`],
  paths: PATHS,
  readouts: {
    m15: "2,5 → 32 GT/s par voie",
    m16: "20 octets sur 16 voies ≈ 0,3 ns",
    m17: "6 couches ici · 1,6 mm",
    m18: "paire à 85 Ω · un via, un écho",
    m19: "1 mm d'écart ≈ 7 ps",
  },
  anchors: {
    "link-training": [-45.3, phyY(2) + 0.7, DT + 0.7],
    "pcie-slot": [-20, SLOT.y1 - 1, SLOT.h],
    "reset-signal": [RST.x, 22, zOf(3)],
    enumeration: [GPU.x + GPU.w / 2, CARD_Y1, GPU.z + GPU.h - 4],
    tlp: [-51, 20, DT + 0.6],
    "pcie-link": [runX(7), 1, 0],
    uefi: [FLASH[0], FLASH[1], 1.95],
    "pcb-layers": [-6, Y1, zOf(3) - 1.4],
    trace: [VIA_X[1], 17, zOf(3)],
    "copper-plane": [42.2, 34, zOf(4)],
    via: [VIA_X[3], WALL, zOf(2) + 0.8],
    impedance: [34.3, WALL, zOf(2)],
    "length-matching": [runX(12) - HALF - 0.5, wigTop(12) - 4, 0],
  },
  extraCss: `
.iso-svg .sl-tr { vector-effect: none; stroke-width: 1.7px; stroke-linecap: butt; stroke: color-mix(in srgb, var(--anatomy-hi) 45%, var(--anatomy-mid)); }
.iso-svg .sl-thin { stroke-width: 1.1px; }
.iso-svg .sl-spring { stroke-width: 2px; stroke-linecap: round; }
.sl-metal { fill: color-mix(in srgb, var(--anatomy-hi) 78%, var(--anatomy-top)); stroke: none; transition: fill .45s; }
.sl-pour { fill: color-mix(in srgb, var(--anatomy-mid) 60%, var(--anatomy-top)); }
.sl-cu .iso-top { fill: color-mix(in srgb, var(--anatomy-mid) 62%, var(--anatomy-top)); }
.sl-cu .iso-shade { fill: color-mix(in srgb, var(--anatomy-hi) 60%, var(--anatomy-top)); }
.sl-gold .iso-top, .sl-gold .iso-shade { fill: color-mix(in srgb, var(--anatomy-mid) 80%, var(--anatomy-top)); }
.sl-steel .iso-top, .sl-steel .iso-shade[data-shade="3"] { fill: color-mix(in srgb, var(--anatomy-mid) 42%, var(--anatomy-top)); }
.sl-steel .iso-shade[data-shade="1"] { fill: color-mix(in srgb, var(--anatomy-mid) 22%, var(--anatomy-top)); }
.iso-svg .sl-weave path { stroke-width: .5px; }
.iso-svg .hwf-card[data-on] .sl-tr { stroke: var(--anatomy-lit); stroke-width: 2px; }
.iso-svg .hwf-card[data-on] .sl-thin { stroke-width: 1.3px; }
.iso-svg .hwf-card[data-on] .sl-weave .iso-line { stroke: color-mix(in srgb, var(--anatomy-lit) 14%, var(--anatomy-lit-top)); }
.iso-svg .hwf-card[data-on] .sl-resin .iso-top { fill: var(--anatomy-lit-shade); }
.iso-svg .hwf-card[data-on] .sl-cu .iso-top { fill: color-mix(in srgb, var(--anatomy-lit) 34%, var(--anatomy-lit-top)); }
.iso-svg[data-sl="3"] .sl-toptr { opacity: .5; }
.sl-toptr { transition: opacity .45s; }
.sl-gnd .sl-metal { fill: color-mix(in srgb, var(--anatomy-mid) 75%, var(--anatomy-top)); }
.iso-svg .hwf-card[data-on] .sl-gnd .sl-metal { fill: color-mix(in srgb, var(--anatomy-lit) 40%, var(--anatomy-lit-top)); }
.hwf-card[data-on] .sl-metal { fill: var(--anatomy-lit); }
.sl-gfx { transition: transform 1.1s cubic-bezier(.32,.72,0,1); }
.sl-gfx[data-jump] { transition: none; }
.iso-svg[data-sl="4"] .sl-wig .sl-tr { stroke-width: 2.3px; }
@media (prefers-reduced-motion: reduce) { .sl-gfx { transition: none; } }
`,
  extraLive: `
const gfx = svg.querySelector(".sl-gfx");
const echo = svg.querySelector(".sl-echo");
const phys = [...svg.querySelectorAll(".sl-phy")];
const bytes = [...svg.querySelectorAll(".sl-byte")];
const home = ${JSON.stringify(Array.from({ length: 20 }, (_, t) => { const b = BYTE(t); return [b.x, b.y]; }))};
const lanes = ${JSON.stringify(Array.from({ length: 16 }, (_, l) => +(phyY(15 - l) - 0.3).toFixed(2)))};
const quiet = matchMedia("(prefers-reduced-motion: reduce)");
let shown = -1;
const ease = (t) => t * t * (3 - 2 * t);
const clamp = (t) => Math.max(0, Math.min(1, t));
function rest() {
  phys.forEach((p) => (p.style.opacity = ""));
  bytes.forEach((b) => b.removeAttribute("transform"));
  echo.style.opacity = 0;
}
function phaseShow(index) {
  svg.dataset.sl = index;
  rest();
  // the card comes down into the slot when the two ends discover each other
  if (index === 0 && shown !== 0 && !quiet.matches) {
    const [dx, dy] = axisVector(P, [0, 0, 3.8]);
    gfx.dataset.jump = "";
    gfx.style.transform = "translate(" + dx + "px," + dy + "px)";
    gfx.getBoundingClientRect();
    delete gfx.dataset.jump;
  }
  gfx.style.transform = "translate(0px,0px)";
  shown = index;
}
function phaseFrame({ index, d, total, calm }) {
  if (calm) return;
  const u = clamp(d / total);
  if (index === 0) {
    // the lanes report one after the other
    phys.forEach((p) => { p.style.opacity = (0.35 + 0.65 * clamp(u * 24 - (15 - p.dataset.lane) - 2)).toFixed(2); });
  } else if (index === 1) {
    // the twenty bytes are dealt out to the sixteen lanes
    bytes.forEach((b, t) => {
      const go = ease(clamp(u * 3.4 - t * 0.05)) * (1 - ease(clamp((d - total) / 60)));
      b.setAttribute("transform", translateAlong(P, [(-48.6 - (t >= 16 ? 1.8 : 0) - home[t][0]) * go, (lanes[t % 16] - home[t][1]) * go, 0.6 * Math.sin(Math.PI * go)]));
    });
  } else if (index === 3) {
    // part of the wave comes back from the via
    const from = iso(${JSON.stringify([VIA_X[3], WALL, zOf(3)])}, P), to = iso(${JSON.stringify([VIA_X[3], deepY(3) - CH, zOf(3)])}, P);
    const e = clamp((u - 0.66) / 0.34);
    echo.setAttribute("transform", "translate(" + (from[0] + (to[0] - from[0]) * e) + " " + (from[1] + (to[1] - from[1]) * e) + ")");
    echo.style.opacity = e > 0 && e < 1 ? (0.75 * (1 - e)).toFixed(2) : 0;
  }
}
`,
  en: {
    title: "Through the board, to the slot",
    label:
      "A piece of motherboard sawn out between the processor and the PCIe x16 slot, seen from the processor's side. On the left, the processor with part of its lid removed: the die, the twenty bytes of the packet in their buffer and the sixteen lane transmitters. Sixteen pairs of traces leave from there; eleven stay on the surface, with small wiggles after the bend, five dive through vias. On the right, the board is peeled in steps: signals, ground, signals, ground, power, signals. The cut stops on a wall that slices the vias at the foot of the slot. The front wall of the slot is opened on its spring contacts and on the gold fingers of the graphics card on its way in, seen from the back, with its steel bracket.",
    caption: "A piece of board peeled layer by layer. The slot and the graphics card (seen from the back) are to scale; the thickness of the motherboard and the width of the traces are greatly enlarged, and the way from the processor is shortened.",
    readouts: {
      m15: "2.5 → 32 GT/s per lane",
      m16: "20 bytes over 16 lanes ≈ 0.3 ns",
      m17: "6 layers here · 1.6 mm",
      m18: "85 Ω pair · one via, one echo",
      m19: "1 mm of difference ≈ 7 ps",
    },
  },
});
