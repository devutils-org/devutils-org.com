// Prototype: phase « Dans le serveur » (s20–s25) of the devutils hardware journey,
// drawn with the anatomy skill, framed by ./journey.mjs.
// The object: a 1U rack server slid out of its rack on rails, lid off, the right side
// panel cut low. Above and behind it, in the rack, the top-of-rack switch and the router.
import { journey } from "../journey.mjs";

// ---------- world (1 unit ≈ 2 mm) ----------
const CH = { x: -110, y: -170, w: 220, d: 340, r: 2 }; // chassis
const H = 22; // 1U
const FLOOR = 2.4;
const PB = 4.2; // top of the motherboard
const CUT = 5; // right side panel cut down to this height
const RACK_Y = -206; // front posts of the rack
const SW = { x: -110, y: -262, w: 220, d: 56, r: 1.5 };
const SW_Z = [30, 44];
const RT = { x: -110, y: -262, w: 220, d: 56, r: 1.5 };
const RT_Z = [48, 70];

const J = await journey({
  page: "hardware",
  phase: "server",
  fit: [...cornersOf(CH, 0, H), ...cornersOf({ x: -118, y: -270, w: 236, d: 70 }, 0, 74)],
  azimuth: 64,
  elevation: 40,
  height: 600,
});
const { k, P, at, S, L, D, poly, card } = J;
const depth = (x, y, z = 0) => k.depthOf([x, y, z], P);
function cornersOf(p, z0, z1) {
  const out = [];
  for (const x of [p.x, p.x + p.w]) for (const y of [p.y, p.y + p.d]) for (const z of [z0, z1]) out.push([x, y, z]);
  return out;
}
const slab = (plan, z, h, tone = "mid", steps = 2, bevel = 0.4, crease = "faint") => S(k.slabOf({ r: 0.6, ...plan }, z, h, P, steps, bevel), { tone, crease });
const face = (y, x0, x1, z0, z1) => poly([[x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1]], true); // rectangle on a +y face
const sideFace = (x, y0, y1, z0, z1) => poly([[x, y0, z0], [x, y1, z0], [x, y1, z1], [x, y0, z1]], true); // on a +x face

// ---------- parts ----------
const PSU = [-108, -72].map((x) => ({ x, y: -168, w: 35, d: 96, r: 1 }));
const BOARD_RING = [[-106, -68], [-34, -68], [-34, -168], [106, -168], [106, 96], [-106, 96]];
const FANS = Array.from({ length: 6 }, (_, i) => ({ x: -104 + i * 35.2, y: 98, w: 32, d: 24, r: 1.5 }));
const CPU0 = { c: [-52, 12] };
const CPU1 = { c: [52, 12] };
const SOCKET1 = { x: 28, y: -16, w: 48, d: 56, r: 1.5 };
const PKG = { x: 31, y: -13, w: 42, d: 50, r: 1 };
const PKG_Z = PB + 2.6;
const DIE_Z = PKG_Z + 1.4; // top of the package
const DIE_H = 0.9;
const IOD = { x: 44, y: -1, w: 16, d: 26, r: 0.4 };
const CCDS = [[33.5, -10], [33.5, 22], [60.5, -10], [60.5, 22]].map(([x, y]) => ({ x, y, w: 9, d: 13, r: 0.4 }));
const DIMM_X = { a: [-98, -94.4, -90.8, -87.2], b: [-18.4, -14.8, -11.2, -7.6], c: [6.6, 10.2, 13.8, 17.4], d: [86, 89.6, 93.2, 96.8] };
const DIMM_Y = [-24, 52];
const DIMM_H = 15;
const NIC = { x: 22, y: -168, w: 76, d: 52, r: 1 };
const NIC_Z = 9;
const NIC_CONN = { x: 26, y: -118, w: 68, d: 4, r: 0.6 };
const CAGES = [{ x: 62, y: -172, w: 14, d: 20 }, { x: 80, y: -172, w: 14, d: 20 }];
const PHY = { x: 66, y: -146, w: 10, d: 9, r: 0.5 };
const CTRL = { x: 32, y: -152, w: 22, d: 22, r: 0.8 };
const BAYS = Array.from({ length: 8 }, (_, i) => ({ x: -106 + i * 26.5, y: 128, w: 24.5, d: 42, r: 0.8 }));
const ACTIVE = 5; // the drive that is opened
const DRIVE = BAYS[ACTIVE];
const BMC = { x: -22, y: -152, w: 12, d: 12, r: 0.6 };

function chip(plan, z, h, tone = "mid", ids = null, extra = "") {
  const svg = slab(plan, z, h, tone, 2, 0.3) + D([at([plan.x + 1.2, plan.y + 1.2, z + h])], { size: 0.35, tone: "lo" }) + extra;
  return ids ? card(ids, svg) : svg;
}

// ---------- the rack, switch and router ----------
function rack() {
  const out = [];
  // back posts first, then the boxes, then front posts
  for (const x of [-118, 112]) out.push(card("rack", slab({ x, y: -270, w: 6, d: 6 }, 0, 74, "lo", 2, 0.3)));
  out.push(tor(), router());
  return out.join("");
}
function frontPosts() {
  const out = [];
  for (const x of [-118, 112]) {
    out.push(card("rack", slab({ x, y: RACK_Y - 6, w: 6, d: 6 }, 0, 74, "mid", 2, 0.3) + D(Array.from({ length: 14 }, (_, i) => at([x + 3, RACK_Y, 3 + i * 5])), { size: 0.35, tone: "lo" })));
  }
  // slide rails from the posts to the server sides
  for (const x of [-114, 110]) out.push(slab({ x, y: RACK_Y, w: 4, d: 120 }, 8, 4, "lo", 1, 0.3));
  return out.join("");
}
function tor() {
  const [z0, z1] = SW_Z;
  const fy = SW.y + SW.d;
  const out = [slab(SW, z0, z1 - z0, "mid", 2, 0.6)];
  // 2 × 16 SFP28 ports and 4 QSFP uplinks on the front face
  const ports = [];
  for (let r = 0; r < 2; r++) for (let i = 0; i < 16; i++) { const x = -96 + i * 8.6 + Math.floor(i / 4) * 1.6; ports.push(face(fy, x, x + 7, z0 + 2.4 + r * 5.6, z0 + 6.6 + r * 5.6)); }
  out.push(L(ports.join(""), { tone: "lo" }));
  const up = [];
  for (let i = 0; i < 4; i++) up.push(face(fy, 64 + i * 10, 72 + i * 10, z0 + 4, z0 + 10));
  out.push(L(up.join(""), { tone: "mid" }));
  out.push(D(Array.from({ length: 16 }, (_, i) => at([-95 + i * 8.6 + Math.floor(i / 4) * 1.6, fy, z1 - 1.6])), { size: 0.4, tone: "hi" }));
  out.push(L(face(fy, -106, -100, z0 + 3, z0 + 11), { tone: "lo" }));
  return card("switch", out.join(""));
}
function router() {
  const [z0, z1] = RT_Z;
  const fy = RT.y + RT.d;
  const out = [slab(RT, z0, z1 - z0, "mid", 2, 0.6)];
  // two line cards with QSFP-DD ports, a route processor
  const lines = [];
  for (const zz of [z0 + 2, z0 + 11.5]) {
    lines.push(face(fy, -100, 60, zz, zz + 8.5));
    for (let i = 0; i < 12; i++) lines.push(face(fy, -96 + i * 12.6, -86 + i * 12.6, zz + 2, zz + 6.5));
  }
  lines.push(face(fy, 66, 104, z0 + 2, z1 - 2));
  out.push(L(lines.join(""), { tone: "lo" }));
  out.push(D([at([70, fy, z1 - 5]), at([74, fy, z1 - 5]), at([78, fy, z1 - 5])], { size: 0.45, tone: "hi" }));
  return card("router", out.join(""));
}
function jumpers() {
  // fibre jumpers between the switch uplinks and the router line card
  const fyS = SW.y + SW.d, fyR = RT.y + RT.d;
  const out = [];
  for (let i = 0; i < 2; i++) {
    const x0 = 68 + i * 10, x1 = 30.4 + i * 12.6;
    out.push(poly([[x0, fyS, SW_Z[0] + 7], [x0, fyS + 6, SW_Z[0] + 7], [x0 - 10, fyS + 9, SW_Z[1] + 2], [x1 + 4, fyR + 8, RT_Z[0] + 6], [x1 + 5, fyR, RT_Z[0] + 6.2]]));
  }
  return card("fiber", L(out.join(""), { tone: "mid" }));
}
const DAC_PTS = [[69, -172, NIC_Z + 3.4], [69, -186, NIC_Z + 3.4], [66, -196, 20], [60, -204, SW_Z[0] - 1], [52.5, RACK_Y + 4, SW_Z[0] + 4], [52.5, SW.y + SW.d, SW_Z[0] + 4.5]];
function dac() {
  return card("copper-cable", L(poly(DAC_PTS), { tone: "hi" }) + L(poly(DAC_PTS.map(([x, y, z]) => [x + 1.2, y, z + 0.6])), { tone: "mid" }));
}

// ---------- chassis ----------
function chassisBack() {
  const out = [`<path class="iso-halo" d="${k.haloOf(CH, 0, H, P)}"/>`];
  out.push(slab(CH, 0, FLOOR, "lo", 2, 0.4));
  // back wall and left wall (far side)
  out.push(slab({ x: CH.x, y: CH.y, w: CH.w, d: 2 }, FLOOR, H - FLOOR, "mid", 1, 0.3));
  out.push(slab({ x: CH.x, y: CH.y, w: 2, d: CH.d }, FLOOR, H - FLOOR, "mid", 1, 0.3));
  // motherboard
  out.push(card("motherboard", S(k.extrude(BOARD_RING, FLOOR, PB - FLOOR, P, { convex: false }), { tone: "lo", crease: "faint" })));
  const screws = [[-100, 90], [100, 90], [100, -160], [-28, -160], [-100, -62], [0, -60], [0, 60]];
  out.push(L(screws.map(([x, y]) => k.ring(x, y, 2, PB, P, 14)).join(""), { tone: "lo" }) + D(screws.map(([x, y]) => at([x, y, PB])), { size: 0.45 }));
  return out.join("");
}

function psu(p, i) {
  const out = [slab(p, FLOOR, 19, "mid", 2, 0.5)];
  const top = FLOOR + 19;
  // grille near the back, label plate, latch and handle at the back end
  out.push(L(Array.from({ length: 10 }, (_, j) => k.lineOnTop([p.x + 4, p.y + 8 + j * 2.2], [p.x + p.w - 4, p.y + 8 + j * 2.2], top, P)).join(""), { tone: "faint" }));
  const plate = { x: p.x + 5, y: p.y + 40, w: p.w - 10, d: 22, r: 0.6 };
  out.push(L(k.planOutline(plate, top, P, 2), { tone: "lo" }));
  out.push(L([0, 1, 2].map((j) => k.lineOnTop([plate.x + 3, plate.y + 5 + j * 5], [plate.x + 3 + [20, 14, 18][j], plate.y + 5 + j * 5], top, P)).join(""), { tone: "lo", free: true }));
  out.push(D([at([p.x + 3, p.y + p.d - 4, top]), at([p.x + p.w - 3, p.y + p.d - 4, top])], { size: 0.45 }));
  // power connector to the board
  out.push(slab({ x: p.x + 8, y: p.y + p.d, w: 18, d: 3 }, PB, 5, "lo", 1, 0.2));
  return card("psu", out.join(""));
}

function fan(f) {
  const out = [slab(f, FLOOR, 20, "mid", 3, 0.5)];
  const fy = f.y + f.d;
  const cx = f.x + f.w / 2, cz = FLOOR + 10;
  out.push(`<path class="iso-shade" data-shade="0" d="${poly(k.circleRing(cx, cz, 13, 40).map(([x, z]) => [x, fy, z]), true)}"/>`);
  out.push(L(k.sideRing([cx, fy, cz], 13, "y", P, 40), { tone: "lo" }));
  out.push(`<g class="sv-blades" data-cx="${cx}" data-cz="${cz}" data-fy="${fy}">${blades(cx, cz, fy, 0)}</g>`);
  out.push(`<path class="iso-top" d="${poly(k.circleRing(cx, cz, 4.4, 24).map(([x, z]) => [x, fy + 0.1, z]), true)}"/>`);
  out.push(L(k.sideRing([cx, fy + 0.1, cz], 4.4, "y", P, 24), { tone: "mid" }));
  // corner screws of the fan frame
  out.push(D([[f.x + 2.5, FLOOR + 2.5], [f.x + f.w - 2.5, FLOOR + 2.5], [f.x + 2.5, FLOOR + 17.5], [f.x + f.w - 2.5, FLOOR + 17.5]].map(([x, z]) => at([x, fy, z])), { size: 0.45 }));
  // cable to the board header
  out.push(L(poly([[f.x + f.w - 4, f.y, FLOOR + 3], [f.x + f.w - 4, f.y - 4, PB + 0.6]]), { tone: "lo" }));
  return card("cooling", out.join(""));
}
function blades(cx, cz, fy, turn) {
  const pts = [];
  for (let i = 0; i < 7; i++) {
    const a = turn + (i / 7) * Math.PI * 2;
    const seg = [];
    for (let s = 0; s <= 4; s++) {
      const r = 4.6 + (s / 4) * 7.8;
      const b = a + (s / 4) * 0.7;
      seg.push(at([cx + Math.cos(b) * r, fy + 0.05, cz + Math.sin(b) * r]));
    }
    pts.push(k.pathOf(seg));
  }
  return `<path class="iso-line" data-tone="mid" d="${pts.join("")}"/>`;
}

function dimms(bank, ids) {
  const out = [];
  const [y0, y1] = DIMM_Y;
  for (const x of DIMM_X[bank]) {
    const m = [];
    // slot with latches, module standing in it
    m.push(slab({ x: x - 0.4, y: y0 - 3, w: 2.4, d: y1 - y0 + 6, r: 0.3 }, PB, 2.4, "lo", 1, 0.2));
    m.push(S(k.slabOf({ x, y: y0, w: 1.6, d: y1 - y0, r: 0.2 }, PB + 1.2, DIMM_H, P, 1), { tone: "hi", crease: "lo" }));
    // chips on the visible side of the module
    const sx = x + 1.6;
    m.push(L(Array.from({ length: 5 }, (_, i) => sideFace(sx, y0 + 3 + i * 14.6, y0 + 13.6 + i * 14.6, PB + 5, PB + 12)).join(""), { tone: "lo" }));
    m.push(L(poly([[sx, y0 + 1, PB + 3.2], [sx, y1 - 1, PB + 3.2]]), { tone: "faint" }));
    for (const y of [y0 - 3, y1 + 1]) m.push(slab({ x: x - 0.6, y, w: 2.8, d: 2, r: 0.3 }, PB, 7, "mid", 1, 0.2));
    out.push({ key: depth(x, (y0 + y1) / 2), svg: card(ids, m.join("")) });
  }
  return out;
}

function vrms(cx) {
  const out = [];
  for (let i = 0; i < 6; i++) {
    const x = cx - 21 + i * 7.4;
    const v = { x, y: -38, w: 6, d: 6, r: 0.8 };
    out.push(slab(v, PB, 4.5, "mid", 2, 0.4) + L(k.planOutline(k.insetPlan(v, 1.4), PB + 4.5, P, 2), { tone: "faint" }));
    out.push(S(k.cylinder(x + 3, -27.5, 1.2, PB, 2.6, P, 12), { tone: "mid" }));
  }
  return card("vrm", out.join(""));
}

function heatsink() {
  const [cx, cy] = CPU0.c;
  const base = { x: cx - 22, y: cy - 26, w: 44, d: 52, r: 1 };
  const out = [slab({ ...k.insetPlan(base, -2), r: 1.5 }, PB, 2.4, "lo", 2, 0.3)];
  out.push(slab(base, PB + 2.4, 3, "mid", 2, 0.4));
  out.push(slab({ ...base, x: base.x + 1, w: base.w - 2 }, PB + 5.4, 12, "mid", 2, 0.6));
  const top = PB + 17.4;
  out.push(L(Array.from({ length: 15 }, (_, i) => k.lineOnTop([base.x + 2.6 + i * 2.8, base.y], [base.x + 2.6 + i * 2.8, base.y + base.d], top, P)).join(""), { tone: "lo" }));
  // four captive screws
  out.push(L(k.corners(base, 3).map(([x, y]) => k.ring(x, y, 1.6, top, P, 14)).join(""), { tone: "mid" }) + D(k.corners(base, 3).map(([x, y]) => at([x, y, top])), { size: 0.5 }));
  return card("cooling cpu", out.join(""));
}

function cpuOpen() {
  const out = [];
  out.push(card("cpu", slab(SOCKET1, PB, 2.6, "lo", 2, 0.4) + L(k.planOutline(k.insetPlan(SOCKET1, 1.4), PB + 2.6, P, 2), { tone: "faint" }) + D(k.corners(SOCKET1, 2).map(([x, y]) => at([x, y, PB + 2.6])), { size: 0.45 })));
  out.push(card("cpu", slab(PKG, PKG_Z, 1.4, "mid", 2, 0.4) + D([at([PKG.x + 2, PKG.y + 2, DIE_Z])], { size: 0.5, tone: "hi" })));
  const top = DIE_Z + DIE_H;
  const blk = (plan, ids, tone = "mid") => card(ids, S(k.slabOf({ r: 0.2, ...plan }, top, 0.3, P, 1), { tone, crease: "none" }));
  // IO die: memory controllers on both long sides, PCIe at the back, interrupt/uncore at the front
  out.push(card("cpu", S(k.slabOf(IOD, DIE_Z, DIE_H, P, 1), { tone: "hi", crease: "lo" })));
  out.push(blk({ x: IOD.x + 0.8, y: IOD.y + 1, w: 3, d: IOD.d - 2 }, "memory-controller"));
  out.push(blk({ x: IOD.x + IOD.w - 3.8, y: IOD.y + 1, w: 3, d: IOD.d - 2 }, "memory-controller"));
  out.push(blk({ x: IOD.x + 4.6, y: IOD.y + 1, w: IOD.w - 9.2, d: 7 }, "pcie dma"));
  out.push(blk({ x: IOD.x + 4.6, y: IOD.y + IOD.d - 6, w: IOD.w - 9.2, d: 5 }, "interrupt-controller"));
  out.push(L(k.lineOnTop([IOD.x + 4.6, IOD.y + 13], [IOD.x + IOD.w - 4.6, IOD.y + 13], top, P), { tone: "faint" }));
  // four core dies: 2 × 4 cores either side of the L3
  CCDS.forEach((c, n) => {
    out.push(card("cpu", S(k.slabOf(c, DIE_Z, DIE_H, P, 1), { tone: "hi", crease: "lo" })));
    out.push(blk({ x: c.x + 3.6, y: c.y + 0.6, w: 1.8, d: c.d - 1.2 }, "cpu-cache sram", "lo"));
    for (const col of [0, 1]) for (let r = 0; r < 4; r++) out.push(blk({ x: c.x + 0.6 + col * 5.2, y: c.y + 0.6 + r * 3, w: 2.6, d: 2.6 }, n === 1 ? "cpu-core" : "cpu-core-other"));
  });
  // ribbon of traces from the IO die to its DIMM banks and the riser (under the package, shown on the board)
  return out.join("");
}

function nic() {
  const out = [];
  out.push(slab(NIC_CONN, PB, NIC_Z - PB, "lo", 1, 0.3));
  out.push(card("nic", slab(NIC, NIC_Z, 1.4, "mid", 2, 0.4) + D(k.corners(NIC, 2.4).map(([x, y]) => at([x, y, NIC_Z + 1.4])), { size: 0.4 })));
  const zt = NIC_Z + 1.4;
  // controller with a finned heatsink
  const fins = { x: CTRL.x - 2, y: CTRL.y - 2, w: CTRL.w + 4, d: CTRL.d + 4, r: 0.8 };
  out.push(card("nic dma", slab(fins, zt, 1.2, "lo", 2, 0.3) + slab(k.insetPlan(fins, 0.5), zt + 1.2, 5, "mid", 2, 0.5) + L(Array.from({ length: 8 }, (_, i) => k.lineOnTop([fins.x + 2 + i * 3.1, fins.y + 0.5], [fins.x + 2 + i * 3.1, fins.y + fins.d - 0.5], zt + 6.2, P)).join(""), { tone: "lo" })));
  out.push(chip(PHY, zt, 1.2, "hi", "ethernet-phy"));
  out.push(chip({ x: 82, y: -134, w: 8, d: 6, r: 0.4 }, zt, 1, "mid")); // flash
  out.push(chip({ x: 40, y: -128, w: 12, d: 5, r: 0.4 }, zt, 1, "mid")); // regulator
  // traces controller → PHY → cages
  out.push(card("ethernet-phy", L([0, 1].map((i) => poly([[CTRL.x + CTRL.w + 2, -142 + i * 2, zt], [PHY.x, -142 + i * 2, zt]])).join("") + [0, 1].map((i) => poly([[PHY.x + 3 + i * 2, PHY.y, zt], [PHY.x + 3 + i * 2, CAGES[0].y + CAGES[0].d, zt]])).join(""), { tone: "faint" })));
  // SFP28 cages at the back bracket, the DAC plugged into the first one
  for (const [i, c] of CAGES.entries()) {
    out.push(card(i === 0 ? "nic ethernet-phy" : "nic", slab(c, zt, 6.4, "mid", 1, 0.3) + L(Array.from({ length: 4 }, (_, j) => k.lineOnTop([c.x + 1, c.y + 4 + j * 3.4], [c.x + c.w - 1, c.y + 4 + j * 3.4], zt + 6.4, P)).join(""), { tone: "faint" })));
  }
  // back bracket
  out.push(slab({ x: NIC.x, y: NIC.y - 3, w: NIC.w, d: 1.2 }, PB, 14, "lo", 1, 0.2));
  return out.join("");
}

function bmcArea() {
  const out = [];
  out.push(chip(BMC, PB, 1.3, "mid", "bmc"));
  out.push(chip({ x: -4, y: -150, w: 6, d: 5, r: 0.4 }, PB, 1.1, "lo", "uefi firmware-flash"));
  // management RJ45 and VGA at the back
  out.push(card("bmc", slab({ x: -30, y: -168, w: 16, d: 14 }, PB, 13, "mid", 1, 0.4) + L(k.planOutline({ x: -27, y: -165, w: 10, d: 8, r: 0.5 }, PB + 13, P, 1), { tone: "faint" })));
  out.push(slab({ x: -12, y: -168, w: 22, d: 8 }, PB, 9, "lo", 1, 0.3));
  // TPM module on its header
  out.push(card("tpm", slab({ x: -26, y: -96, w: 12, d: 3 }, PB, 2.2, "lo", 1, 0.2) + slab({ x: -26, y: -98.5, w: 12, d: 1.2 }, PB + 2.2, 12, "mid", 1, 0.2)));
  return out.join("");
}

function traces() {
  const out = [];
  const z = PB;
  // IO die → DIMM banks c/d (CPU1), CPU0 → a/b ; xGMI between sockets
  const bus = (pts, n, gap, axis) => Array.from({ length: n }, (_, i) => poly(pts.map(([x, y]) => (axis === "x" ? [x, y + i * gap, z] : [x + i * gap, y, z])))).join("");
  out.push(card("ram memory-controller", L(bus([[SOCKET1.x, 4], [DIMM_X.c[3] + 2.6, 4]], 4, 1.6, "x") + bus([[SOCKET1.x + SOCKET1.w, 4], [DIMM_X.d[0] - 0.6, 4]], 4, 1.6, "x"), { tone: "faint" })));
  out.push(L(bus([[-30, 10], [-6, 10]], 3, 1.6, "x") + bus([[-74, 10], [-86, 10]], 3, 1.6, "x"), { tone: "faint" }));
  out.push(L(bus([[DIMM_X.b[3] + 2.2, 30], [DIMM_X.c[0] - 0.6, 30]], 3, 1.6, "x"), { tone: "faint" }));
  // PCIe from the socket to the NIC connector and to the drive backplane cable header
  out.push(card("pcie dma", L(bus([[50, SOCKET1.y], [50, -60], [34, -76], [34, NIC_CONN.y + NIC_CONN.d]], 3, 1.8, "y"), { tone: "faint" })));
  out.push(card("pcie dma", L(bus([[62, SOCKET1.y + SOCKET1.d], [62, 64]], 3, 1.8, "y"), { tone: "faint" })));
  return out.join("");
}

function backplaneCable() {
  // slimline PCIe cable from the board header to the drive backplane, passing between fans 4 and 5
  const hdr = { x: 60, y: 64, w: 10, d: 5 };
  const out = [slab(hdr, PB, 3.4, "lo", 1, 0.3)];
  const gx = FANS[4].x - 1.6;
  out.push(L(poly([[65, 69, PB + 2], [65, 76, PB + 5], [gx, 88, PB + 5], [gx, 124, PB + 5], [DRIVE.x + 10, 126, PB + 5]]) + poly([[66.4, 69, PB + 2], [66.4, 76, PB + 5.6], [gx + 0.9, 88, PB + 5.6], [gx + 0.9, 124.6, PB + 5.6], [DRIVE.x + 10, 126.6, PB + 5.6]]), { tone: "mid" }));
  return card("pcie", out.join(""));
}

function drives() {
  const out = [];
  // backplane board behind the bays
  out.push(slab({ x: -106, y: 124, w: 212, d: 3 }, FLOOR, 16, "lo", 1, 0.3));
  for (const [i, b] of BAYS.entries()) {
    if (i === ACTIVE) continue;
    const top = FLOOR + 16;
    const svg = slab(b, FLOOR, 16, "mid", 2, 0.4) + L(k.planOutline(k.insetPlan(b, 2.4), top, P, 2), { tone: "faint" }) + L(Array.from({ length: 4 }, (_, j) => k.lineOnTop([b.x + 4, b.y + 24 + j * 3], [b.x + b.w - 4, b.y + 24 + j * 3], top, P)).join(""), { tone: "faint" }) + D([at([b.x + b.w / 2, b.y + b.d - 2, top])], { size: 0.5, tone: "hi" });
    out.push({ key: depth(b.x + b.w / 2, b.y + b.d / 2), svg: card("ssd-other", svg) });
  }
  // the active drive: carrier walls kept, top cover off, its PCB visible
  const d = DRIVE;
  const parts = [];
  parts.push(slab(d, FLOOR, 2, "lo", 2, 0.3));
  parts.push(slab({ x: d.x, y: d.y, w: 1.4, d: d.d }, FLOOR + 2, 14, "mid", 1, 0.2));
  parts.push(slab({ x: d.x, y: d.y, w: d.w, d: 1.4 }, FLOOR + 2, 14, "mid", 1, 0.2));
  const pcb = { x: d.x + 2, y: d.y + 2, w: d.w - 4, d: d.d - 6, r: 0.5 };
  const zp = FLOOR + 6;
  parts.push(slab(pcb, FLOOR + 2, 4, "lo", 1, 0.3));
  const ctrl = { x: pcb.x + 2.5, y: pcb.y + 2, w: 9, d: 9, r: 0.5 };
  parts.push(chip(ctrl, zp, 1.2, "hi", "ssd"));
  parts.push(chip({ x: pcb.x + 13, y: pcb.y + 2.5, w: 5.5, d: 8, r: 0.4 }, zp, 1, "mid", "ssd")); // DRAM cache
  for (let j = 0; j < 3; j++) for (let i = 0; i < 2; i++) parts.push(chip({ x: pcb.x + 2 + i * 9.6, y: pcb.y + 13.5 + j * 7.6, w: 8.6, d: 6.6, r: 0.4 }, zp, 1, "hi", "nand-flash"));
  // carrier front: front walls and the latch
  parts.push(slab({ x: d.x + d.w - 1.4, y: d.y, w: 1.4, d: d.d }, FLOOR + 2, 14, "mid", 1, 0.2));
  parts.push(slab({ x: d.x, y: d.y + d.d - 3, w: d.w, d: 3 }, FLOOR + 2, 14, "mid", 1, 0.3) + D([at([d.x + d.w / 2, d.y + d.d - 1.5, FLOOR + 16])], { size: 0.5, tone: "hi" }));
  out.push({ key: depth(d.x + d.w / 2, d.y + d.d / 2), svg: card("ssd", parts.join("")) });
  return out;
}

function chassisFront() {
  const out = [];
  // right side panel, cut down low so the inside shows
  out.push(slab({ x: CH.x + CH.w - 2, y: CH.y, w: 2, d: CH.d }, FLOOR, CUT - FLOOR, "mid", 1, 0.3));
  // front ears with the rack handles and the server label
  for (const x of [CH.x - 8, CH.x + CH.w]) out.push(slab({ x, y: CH.y + CH.d - 2, w: 8, d: 2 }, 0, H, "mid", 1, 0.3) + D([at([x + 4, CH.y + CH.d, 5]), at([x + 4, CH.y + CH.d, 17])], { size: 0.5 }));
  out.push(card("server", L(face(CH.y + CH.d, CH.x - 6, CH.x - 2, 8, 14), { tone: "lo" }) + D([at([CH.x + CH.w + 4, CH.y + CH.d, 11])], { size: 0.7, tone: "hi" })));
  // side-panel cut edge marks
  out.push(L(poly([[CH.x + CH.w, CH.y, CUT], [CH.x + CH.w, CH.y + CH.d, CUT]]), { tone: "mid" }));
  return out.join("");
}

// ---------- assemble ----------
const items = [];
const add = (x, y, svg, z = 0) => items.push({ key: depth(x, y, z), svg });
PSU.forEach((p, i) => add(p.x + p.w / 2, p.y + p.d / 2, psu(p, i)));
FANS.forEach((f) => add(f.x + f.w / 2, f.y + f.d / 2, fan(f)));
add(CPU0.c[0], CPU0.c[1], heatsink());
add(CPU1.c[0], CPU1.c[1], cpuOpen());
add(-52, -36, vrms(-52));
add(52, -36, vrms(52));
add(60, -142, nic());
add(-16, -140, bmcArea());
add(65, 66, backplaneCable());
items.push(...dimms("a", "ram-other"), ...dimms("b", "ram-other"), ...dimms("c", "ram"), ...dimms("d", "ram"));
items.push(...drives());
items.sort((a, b) => a.key - b.key);

// pulse waypoints
const top1 = DIE_Z + DIE_H + 0.3;
const iodPcie = [IOD.x + IOD.w / 2, IOD.y + 4, top1];
const iodApic = [IOD.x + IOD.w / 2, IOD.y + IOD.d - 3.5, top1];
const iodMc = [IOD.x + IOD.w - 2.3, IOD.y + 12, top1];
const core = [CCDS[1].x + 1.9, CCDS[1].y + 1.9, top1];
const l3 = [CCDS[1].x + 4.5, CCDS[1].y + 6.5, top1];
const dimmC = [DIMM_X.c[1] + 0.8, 14, PB + DIMM_H + 1.2];
const dimmD = [DIMM_X.d[1] + 0.8, 14, PB + DIMM_H + 1.2];
const zt = NIC_Z + 1.4;
const ctrlC = [CTRL.x + CTRL.w / 2, CTRL.y + CTRL.d / 2, zt + 6.2];
const phyC = [PHY.x + PHY.w / 2, PHY.y + PHY.d / 2, zt + 1.2];
const cageC = [69, CAGES[0].y + 10, zt + 6.4];
const swPort = DAC_PTS[DAC_PTS.length - 1];
const pcieDown = [[50, SOCKET1.y, PB], [50, -60, PB], [34, -76, PB], [34, NIC_CONN.y + NIC_CONN.d, PB], [36, -128, zt]];
const nand = [DRIVE.x + 2 + 2 + 4.3, DRIVE.y + 2 + 13.5 + 3.3 + 7.6, FLOOR + 7];
const ssdCtrl = [DRIVE.x + 4.5 + 4.5, DRIVE.y + 4 + 4.5, FLOOR + 7.2];
const gx = FANS[4].x - 1.6;

const PATHS = {
  s20: [swPort, ...[...DAC_PTS].reverse().slice(1), cageC, phyC, ctrlC, ...[...pcieDown].reverse(), iodPcie, iodMc, [SOCKET1.x + SOCKET1.w, 4, PB], [DIMM_X.d[0] - 0.6, 4, PB], dimmD],
  s21: [ctrlC, ...[...pcieDown].reverse(), iodPcie, iodApic, [IOD.x + 2, IOD.y + IOD.d - 3, top1], [CCDS[1].x + 7, CCDS[1].y + 4, top1], core],
  s22: [core, l3, [CCDS[1].x + 9, CCDS[1].y + 6.5, top1], iodMc, [SOCKET1.x, 4, PB], [DIMM_X.c[3] + 2.6, 4, PB], dimmC, [DIMM_X.c[3] + 2.6, 4, PB], [SOCKET1.x, 4, PB], iodMc, l3, core],
  s23: [dimmC, [DIMM_X.c[3] + 2.6, 5, PB], [SOCKET1.x, 5, PB], iodMc, iodPcie, [62, SOCKET1.y + SOCKET1.d, PB], [62, 64, PB], [65, 69, PB + 2], [65, 76, PB + 5], [gx, 88, PB + 5], [gx, 124, PB + 5], [DRIVE.x + 10, 126, PB + 5], ssdCtrl, nand, ssdCtrl, [DRIVE.x + 10, 126, PB + 5], [gx, 124, PB + 5], [gx, 88, PB + 5], [65, 76, PB + 5], [65, 69, PB + 2], [62, 64, PB], [62, SOCKET1.y + SOCKET1.d, PB], iodPcie, iodMc, [SOCKET1.x, 5, PB], [DIMM_X.c[3] + 2.6, 5, PB], dimmC],
  s24: [core, [CCDS[1].x + 1.9, CCDS[1].y + 4.9, top1], [CCDS[1].x + 1.9, CCDS[1].y + 7.9, top1], [CCDS[1].x + 1.9, CCDS[1].y + 10.9, top1], l3, [CCDS[1].x + 1.9, CCDS[1].y + 10.9, top1], [CCDS[1].x + 1.9, CCDS[1].y + 4.9, top1], core],
  s25: [dimmD, [DIMM_X.d[0] - 0.6, 4, PB], [SOCKET1.x + SOCKET1.w, 4, PB], iodMc, iodPcie, ...pcieDown, ctrlC, phyC, cageC, ...DAC_PTS.slice(1), [68, SW.y + SW.d, SW_Z[0] + 7], [68, SW.y + SW.d + 6, SW_Z[0] + 7], [58, SW.y + SW.d + 9, SW_Z[1] + 2], [34.4, RT.y + RT.d + 8, RT_Z[0] + 6], [35.4, RT.y + RT.d, RT_Z[0] + 6.2]],
};

const READOUT = {
  s20: "≈ µs · PHY → NIC → RAM par DMA",
  s21: "≈ µs · interruption MSI-X",
  s22: "L1 ≈ 1 ns · RAM ≈ 100 ns",
  s23: "RAM ≈ 100 ns · NAND ≈ 50–100 µs",
  s24: "AES-NI ≈ qq Go/s par cœur",
  s25: "≈ µs pour quitter le serveur",
};

J.write({
  en: {"title": "In the server", "readouts": {"s20": "≈ µs · PHY → NIC → RAM by DMA", "s21": "≈ µs · MSI-X interrupt", "s22": "L1 ≈ 1 ns · RAM ≈ 100 ns", "s23": "RAM ≈ 100 ns · NAND ≈ 50–100 µs", "s24": "AES-NI ≈ a few GB/s per core", "s25": "≈ µs to leave the server"}, "label": "A 1U rack server slid out of its rack on its rails, lid off and right side cut away: two power supplies at the back, the OCP network card with its controller, its PHY and its SFP28 cages where a DAC cable from the top-of-rack switch arrives, two processors, one without its heatsink showing its dies (four core dies and an I/O die), sixteen standing RAM modules, a row of six fans, and at the front eight NVMe drives, one of them open on its controller and NAND flash chips. Above, in the rack, the switch and the router.", "caption": "A 1U server pulled out of its rack for maintenance. The packet comes from the switch down the DAC cable; the PHY and the network controller write it to RAM by DMA over PCI Express; a CPU core handles it with its caches and the RAM, fetches the page from an NVMe SSD if needed, encrypts the answer and sends it back the same way to the switch and the router."},
  file: "server",
  fig: "Fig 5",
  title: "Dans le serveur",
  label:
    "Un serveur rack 1U sorti de sa baie sur ses glissières, capot retiré et flanc droit découpé : deux alimentations à l'arrière, la carte réseau OCP avec son contrôleur, son PHY et ses cages SFP28 où arrive un câble DAC du switch top of rack, deux processeurs dont l'un sans radiateur montre ses puces (quatre puces de cœurs et une puce d'entrées-sorties), seize barrettes de RAM debout, une rangée de six ventilateurs, et à l'avant huit disques NVMe dont un ouvert montre son contrôleur et ses puces de flash NAND. Au-dessus, dans la baie, le switch et le routeur.",
  caption:
    "Un serveur 1U tiré hors de sa baie pour la maintenance. Le paquet arrive du switch par le câble DAC, le PHY et le contrôleur de la carte réseau l'écrivent en RAM par DMA à travers le PCI Express ; un cœur du CPU le traite en s'appuyant sur ses caches et la RAM, va chercher la page sur un SSD NVMe si besoin, chiffre la réponse et la renvoie par le même chemin vers le switch et le routeur.",
  body: [rack(), jumpers(), dac(), frontPosts(), chassisBack(), traces(), ...items.map((i) => i.svg), chassisFront()],
  paths: PATHS,
  readouts: READOUT,
  anchors: {
    nic: [NIC.x + 6, NIC.y + 44, NIC_Z + 1.4],
    "ethernet-phy": phyC,
    pcie: [50, -50, PB],
    dma: [CTRL.x + 4, CTRL.y + 4, zt + 6.2],
    ram: dimmD,
    "interrupt-controller": iodApic,
    cpu: [PKG.x + 2, PKG.y + PKG.d - 2, DIE_Z],
    "cpu-core": core,
    "cpu-cache": l3,
    "memory-controller": iodMc,
    ssd: ssdCtrl,
    "nand-flash": nand,
    switch: [-20, SW.y + SW.d, SW_Z[1]],
    router: [-80, RT.y + RT.d, RT_Z[1]],
    psu: [PSU[1].x + 18, PSU[1].y + 30, FLOOR + 19],
    cooling: [FANS[1].x + 16, FANS[1].y + 12, FLOOR + 20],
    bmc: [BMC.x + 6, BMC.y + 6, PB + 1.3],
    "firmware-flash": [-1, -147.5, PB + 1.1],
    tpm: [-20, -98, PB + 14],
    vrm: [-52, -35, PB + 4.5],
    motherboard: [-90, 70, PB],
    rack: [-115, RACK_Y - 3, 74],
    "copper-cable": [64, -200, 25],
    fiber: [64, -199, 44],
    server: [CH.x - 4, CH.y + CH.d, 20],
  },
  extraLive: `
const fans = [...svg.querySelectorAll(".sv-blades")].map((el) => ({ el, cx: +el.dataset.cx, cz: +el.dataset.cz, fy: +el.dataset.fy }));
let spin = 0;
function fanBlades(cx, cz, fy, turn) {
  const pts = [];
  for (let i = 0; i < 7; i++) {
    const a = turn + (i / 7) * Math.PI * 2; const seg = [];
    for (let s = 0; s <= 4; s++) { const r = 4.6 + (s / 4) * 7.8; const b = a + (s / 4) * 0.7; seg.push(iso([cx + Math.cos(b) * r, fy + 0.05, cz + Math.sin(b) * r], P)); }
    pts.push(pathOf(seg));
  }
  return '<path class="iso-line" data-tone="mid" d="' + pts.join("") + '"/>';
}
function phaseFrame({ dt, calm }) {
  if (calm) return;
  spin += dt * 3.2;
  fans.forEach((f, i) => { f.el.innerHTML = fanBlades(f.cx, f.cz, f.fy, spin + i * 0.7); });
}
`,
});
