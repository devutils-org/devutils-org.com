// Prototype: phase « Dans le datacenter » (s16–s19) of the devutils hardware journey,
// drawn with the anatomy skill, framed by ./journey.mjs.
// A slice of a datacenter hall as a cut-away model: operator fibres through the back wall
// into the meet-me cage (patch panel + edge routers), a network rack with spine switches and
// a load balancer slid out on its rails (SmartNIC, PSUs), a row of five server racks with
// top-of-rack switches and copper cables, raised floor with perforated tiles, a CRAC unit,
// UPS battery cabinets, an overhead fibre tray and busway, and a generator outside.
import { journey } from "../journey.mjs";

// ---------- world ----------
const FLOOR = { x: -210, y: -110, w: 400, d: 220, r: 0 };
const PLENUM = 9; // raised floor height (tiles at z = 0, slab at z = -PLENUM)
const WALL_H = 112;
const BACK = { x: -222, y: -122, w: 412, d: 12, r: 0 };
const LEFT = { x: -222, y: -110, w: 12, d: 220, r: 0 };
const GEN_PAD = { x: 206, y: -96, w: 58, d: 96, r: 2 };
const GEN = { x: 212, y: -88, w: 44, d: 78, r: 2 };
const GEN_H = 38;

const J = await journey({
  page: "hardware",
  phase: "datacenter",
  fit: [
    [FLOOR.x, FLOOR.y + FLOOR.d, -PLENUM - 2],
    [FLOOR.x + FLOOR.w, FLOOR.y + FLOOR.d, -PLENUM - 2],
    [GEN_PAD.x + GEN_PAD.w, GEN_PAD.y + GEN_PAD.d, -PLENUM],
    [GEN_PAD.x + GEN_PAD.w, GEN_PAD.y, -PLENUM],
    [BACK.x, BACK.y, WALL_H],
    [BACK.x + BACK.w, BACK.y, WALL_H],
    [LEFT.x, LEFT.y + LEFT.d, WALL_H],
    [244, -30, GEN_H + 26],
  ],
  azimuth: 58,
  elevation: 32,
  pad: 22,
});
const { k, P, at, S, L, D, poly, card } = J;
const depth = (x, y, z = 0) => k.depthOf([x, y, z], P);
const vline = (x, y, z0, z1) => poly([[x, y, z0], [x, y, z1]]);
const hline = (x0, x1, y, z) => poly([[x0, y, z], [x1, y, z]]);

// ---------- racks ----------
const RACK_H = 88;
const NET = { x: -150, y: 8, w: 26, d: 36, r: 0.6 }; // network rack (spines + load balancer)
const EDGE = { x: -206, y: -100, w: 26, d: 36, r: 0.6 }; // edge routers in the meet-me cage
const ROW = Array.from({ length: 5 }, (_, i) => ({ x: -78 + i * 30, y: -20, w: 28, d: 40, r: 0.6 }));
const MAIN = 2; // the rack that receives the packet
const UPS = Array.from({ length: 5 }, (_, i) => ({ x: 52 + i * 24, y: -106, w: 22, d: 20, r: 0.6 }));
const UPS_H = 66;
const CRAC = { x: -206, y: -18, w: 26, d: 62, r: 1 };
const CRAC_H = 84;
const ODF = { x: -164, y: -110, w: 26, d: 4, r: 0.4 };
const CONDUITS = [-204, -194];
const TRAY_Z = 100;
const BUS_Z = 106;

function frame(r, h, tone = "mid") {
  // a rack cabinet: frame, open front with rails and holes, top with cable slots
  const out = [`<path class="iso-halo" d="${k.haloOf(r, 0, 4, P)}"/>`];
  out.push(S(k.slabOf(r, 0, h, P, 2, 0.6), { tone }));
  const yF = r.y + r.d;
  out.push(L(poly([[r.x + 2, yF, 3], [r.x + r.w - 2, yF, 3], [r.x + r.w - 2, yF, h - 3], [r.x + 2, yF, h - 3]], true), { tone: "lo" }));
  out.push(D(Array.from({ length: 20 }, (_, i) => [at([r.x + 3, yF, 6 + i * 4]), at([r.x + r.w - 3, yF, 6 + i * 4])]).flat(), { size: 0.28, tone: "lo" }));
  out.push(L(k.planOutline({ x: r.x + 4, y: r.y + 4, w: r.w - 8, d: 6, r: 1 }, h, P, 2), { tone: "lo" }));
  out.push(L(k.planOutline({ x: r.x + 4, y: r.y + r.d - 10, w: r.w - 8, d: 6, r: 1 }, h, P, 2), { tone: "lo" }));
  // leveling feet
  out.push(D(k.corners(r, 2).map(([x, y]) => at([x, y, 0])), { size: 0.45 }));
  return out.join("");
}

// one rack-mount unit protruding from the front: tone, height in z, details
function unit(r, z, h, kind) {
  const yF = r.y + r.d;
  const plan = { x: r.x + 3.4, y: yF - 0.4, w: r.w - 6.8, d: 1.6, r: 0.2 };
  const out = [S(k.slabOf(plan, z, h, P, 1), { tone: kind === "switch" ? "hi" : "mid", crease: "faint" })];
  const yy = yF + 1.2;
  if (kind === "switch") {
    // 2 rows of ports, uplinks at the right
    const pts = [];
    for (let i = 0; i < 12; i++) for (let j = 0; j < 2; j++) pts.push(at([plan.x + 1.6 + i * 1.25, yy, z + 0.9 + j * 1.2]));
    out.push(D(pts, { size: 0.32, tone: "lo" }));
    out.push(L(poly([[plan.x + plan.w - 4.6, yy, z + 0.6], [plan.x + plan.w - 1, yy, z + 0.6], [plan.x + plan.w - 1, yy, z + h - 0.6], [plan.x + plan.w - 4.6, yy, z + h - 0.6]], true), { tone: "lo" }));
  } else if (kind === "router") {
    // line cards: horizontal slots with transceivers
    for (let s = 0; s < 4; s++) {
      const zz = z + 1.2 + s * ((h - 2.4) / 4);
      out.push(L(hline(plan.x + 1, plan.x + plan.w - 1, yy, zz), { tone: "lo" }));
      out.push(D(Array.from({ length: 8 }, (_, i) => at([plan.x + 2.2 + i * 2.2, yy, zz + 1.4])), { size: 0.34, tone: "mid" }));
    }
    out.push(L(hline(plan.x + 1, plan.x + plan.w - 1, yy, z + h - 1.2), { tone: "lo" }));
  } else {
    // server: drive bays, LED, NIC port at the right
    out.push(L([0.33, 0.66].map((f) => vline(plan.x + plan.w * f, yy, z + 0.5, z + h - 0.5)).join(""), { tone: "faint" }));
    out.push(D([at([plan.x + 1.2, yy, z + h / 2])], { size: 0.38, tone: "hi" }));
    out.push(D([at([plan.x + plan.w - 1.4, yy, z + h / 2])], { size: 0.34, tone: "lo" }));
  }
  return out.join("");
}

function serverRack(r, index) {
  const out = [frame(r, RACK_H)];
  const tor = card("switch", unit(r, RACK_H - 9, 2.6, "switch"));
  out.push(tor);
  const servers = [];
  const zs = [];
  for (let i = 0; i < 15; i++) {
    const z = 5 + i * 4.9;
    zs.push(z);
    servers.push(unit(r, z, 4, "server"));
  }
  out.push(card("server", servers.join("")));
  // patch panel under the ToR
  out.push(S(k.slabOf({ x: r.x + 3.4, y: r.y + r.d - 0.4, w: r.w - 6.8, d: 1, r: 0.2 }, RACK_H - 12.6, 2, P, 1), { tone: "lo", crease: "none" }));
  // copper DAC cables from the ToR down the right cable manager to each server's NIC port
  const yC = r.y + r.d + 1.5;
  const xs = (i) => r.x + r.w - 4.2 + (i % 3) * 0.35;
  const cables = zs.map((z, i) => poly([[r.x + r.w - 5 - (i % 5) * 1.1, yC - 0.3, RACK_H - 8.2], [xs(i), yC, RACK_H - 10], [xs(i), yC, z + 2], [r.x + r.w - 4.8, yC - 0.3, z + 2]])).join("");
  const copper = L(cables, { tone: "lo" });
  out.push(index === MAIN ? card("copper-cable", copper) : copper);
  // fibre uplinks from the ToR up into the tray
  out.push(card("fiber", L([0, 1].map((i) => poly([[r.x + r.w - 5.6 - i, r.y + r.d + 0.8, RACK_H - 6.4], [r.x + r.w - 5.6 - i, r.y + r.d - 2, RACK_H + 0.2]])).join(""), { tone: "faint" })));
  return out.join("");
}

function edgeRack() {
  const r = EDGE;
  const out = [frame(r, RACK_H)];
  out.push(card("router", unit(r, 69, 14, "router") + unit(r, 53, 14, "router")));
  out.push(unit(r, 46, 2.6, "switch"));
  out.push(S(k.slabOf({ x: r.x + 3.4, y: r.y + r.d - 0.4, w: r.w - 6.8, d: 1, r: 0.2 }, 42, 2, P, 1), { tone: "lo", crease: "none" }));
  return out.join("");
}

function netRack() {
  const r = NET;
  const out = [frame(r, RACK_H)];
  out.push(card("switch", unit(r, 74, 2.6, "switch") + unit(r, 69.6, 2.6, "switch")));
  for (let i = 0; i < 4; i++) out.push(unit(r, 6 + i * 4.9, 4, "server"));
  out.push(S(k.slabOf({ x: r.x + 3.4, y: r.y + r.d - 0.4, w: r.w - 6.8, d: 1, r: 0.2 }, 64.6, 2, P, 1), { tone: "lo", crease: "none" }));
  return out.join("");
}

// the load balancer, slid out of the network rack on its rails, lid off
const LB = { x: NET.x + 3, y: NET.y + NET.d, w: NET.w - 6, d: 30, r: 0.4 };
const LB_Z = 40;
function loadBalancer() {
  const out = [];
  // rails
  for (const x of [LB.x - 0.8, LB.x + LB.w]) out.push(S(k.slabOf({ x, y: LB.y - 2, w: 0.8, d: LB.d - 1, r: 0.1 }, LB_Z + 0.4, 1.6, P, 1), { tone: "lo" }));
  out.push(`<path class="iso-halo" d="${k.haloOf(LB, LB_Z - 6, 2, P)}" style="filter:blur(5px)"/>`);
  // chassis: floor and walls (lid off)
  out.push(S(k.slabOf(LB, LB_Z, 0.8, P, 1), { tone: "mid" }));
  const wall = (plan) => S(k.slabOf(plan, LB_Z + 0.8, 3.2, P, 1), { tone: "mid", crease: "none" });
  out.push(wall({ x: LB.x, y: LB.y, w: 0.7, d: LB.d, r: 0 }));
  const zt = LB_Z + 0.8;
  // PSUs at the rear corner
  out.push(card("psu", [0, 1].map((i) => S(k.slabOf({ x: LB.x + LB.w - 6.2, y: LB.y + 0.6 + i * 6.6, w: 5.4, d: 6, r: 0.3 }, zt, 3, P, 1, 0.2), { tone: "hi", crease: "lo" }) + D([at([LB.x + LB.w - 3.5, LB.y + 3.6 + i * 6.6, zt + 3])], { size: 0.3, tone: "lo" })).join("")));
  // fan wall
  for (let i = 0; i < 4; i++) {
    const f = { x: LB.x + 1.2 + i * 3.4, y: LB.y + 14, w: 3, d: 2.6, r: 0.3 };
    out.push(card("cooling", S(k.slabOf(f, zt, 2.8, P, 1), { tone: "mid" }) + L(k.ring(f.x + 1.5, f.y + 1.3, 1, zt + 2.8, P, 12), { tone: "lo" })));
  }
  // two CPU heatsinks + DIMMs
  for (let i = 0; i < 2; i++) {
    const h = { x: LB.x + 1.6 + i * 7.6, y: LB.y + 3, w: 5.6, d: 8, r: 0.3 };
    out.push(card("cpu", S(k.slabOf(h, zt, 2.2, P, 1), { tone: "mid" }) + L(Array.from({ length: 6 }, (_, j) => k.lineOnTop([h.x + 0.5 + j * 0.92, h.y], [h.x + 0.5 + j * 0.92, h.y + h.d], zt + 2.2, P)).join(""), { tone: "lo" })));
  }
  out.push(card("ram", L(Array.from({ length: 6 }, (_, j) => k.lineOnTop([LB.x + 1.6 + j * 2.4, LB.y + 11.6], [LB.x + 1.6 + j * 2.4, LB.y + 12.8], zt, P)).join(""), { tone: "mid" })));
  // SmartNIC / DPU in its riser near the front, with SFP cages
  const nic = { x: LB.x + 2, y: LB.y + 19, w: LB.w - 6, d: 7, r: 0.3 };
  out.push(S(k.slabOf({ x: nic.x + nic.w, y: nic.y + 1, w: 1.2, d: 5, r: 0.2 }, zt, 2.4, P, 1), { tone: "lo" }));
  out.push(card("smartnic", S(k.slabOf(nic, zt + 1.4, 0.5, P, 1), { tone: "mid" }) +
    S(k.slabOf({ x: nic.x + 1.5, y: nic.y + 1.2, w: 6, d: 4.6, r: 0.2 }, zt + 1.9, 1.4, P, 1), { tone: "hi", crease: "lo" }) +
    L(Array.from({ length: 5 }, (_, j) => k.lineOnTop([nic.x + 2 + j * 1.25, nic.y + 1.2], [nic.x + 2 + j * 1.25, nic.y + 5.8], zt + 3.3, P)).join(""), { tone: "lo" }) +
    S(k.slabOf({ x: nic.x + 9, y: nic.y + 1.6, w: 5, d: 3.6, r: 0.2 }, zt + 1.9, 0.8, P, 1), { tone: "mid" })));
  // front walls and ears, drawn last (nearest)
  out.push(wall({ x: LB.x + LB.w - 0.7, y: LB.y, w: 0.7, d: LB.d, r: 0 }));
  const front = { x: LB.x - 1.4, y: LB.y + LB.d - 1, w: LB.w + 2.8, d: 1, r: 0.2 };
  out.push(S(k.slabOf(front, LB_Z, 4, P, 1), { tone: "mid" }));
  out.push(D([at([front.x + 1, front.y + 1, LB_Z + 2]), at([front.x + front.w - 1, front.y + 1, LB_Z + 2])], { size: 0.36 }));
  out.push(D([at([front.x + 3, front.y + 1, LB_Z + 2])], { size: 0.38, tone: "hi" }));
  return out.join("");
}

// ---------- room ----------
function room() {
  const out = [];
  // walls (cut, no ceiling)
  out.push(S(k.slabOf(BACK, -PLENUM - 2, WALL_H + PLENUM + 2, P, 1, 0.8), { tone: "lo" }));
  out.push(S(k.slabOf(LEFT, -PLENUM - 2, WALL_H + PLENUM + 2, P, 1, 0.8), { tone: "lo" }));
  // wall panel seams on the back wall face
  const yW = BACK.y + BACK.d;
  out.push(L(Array.from({ length: 9 }, (_, i) => vline(-170 + i * 44, yW, 0, WALL_H)).join(""), { tone: "faint" }));
  const xW = LEFT.x + LEFT.w;
  out.push(L(Array.from({ length: 4 }, (_, i) => poly([[xW, -66 + i * 44, 0], [xW, -66 + i * 44, WALL_H]])).join(""), { tone: "faint" }));
  // raised floor: concrete slab, pedestals along the cut edges, tile layer
  out.push(`<path class="iso-halo" d="${k.haloOf(FLOOR, -PLENUM - 2, 2, P)}"/>`);
  out.push(S(k.slabOf(FLOOR, -PLENUM - 2, 2, P, 1), { tone: "lo" }));
  const peds = [];
  for (let x = FLOOR.x + 10; x < FLOOR.x + FLOOR.w; x += 20) peds.push([x, FLOOR.y + FLOOR.d - 3]);
  for (let y = FLOOR.y + 10; y < FLOOR.y + FLOOR.d - 10; y += 20) peds.push([FLOOR.x + FLOOR.w - 3, y]);
  peds.sort((a, b) => depth(...a) - depth(...b));
  for (const [x, y] of peds) out.push(S(k.cylinder(x, y, 0.9, -PLENUM, PLENUM - 1.6, P, 10), { tone: "mid", crease: "none" }));
  // a few cables in the plenum, seen through the cut
  out.push(L(poly([[FLOOR.x + 2, FLOOR.y + FLOOR.d - 8, -PLENUM + 1.2], [FLOOR.x + FLOOR.w - 8, FLOOR.y + FLOOR.d - 8, -PLENUM + 1.2], [FLOOR.x + FLOOR.w - 8, FLOOR.y + 2, -PLENUM + 1.2]]), { tone: "faint" }));
  out.push(S(k.slabOf(FLOOR, -1.6, 1.6, P, 1, 0.5), { tone: "mid" }));
  // tile grid
  const grid = [];
  for (let x = FLOOR.x + 20; x < FLOOR.x + FLOOR.w; x += 20) grid.push(k.lineOnTop([x, FLOOR.y], [x, FLOOR.y + FLOOR.d], 0, P));
  for (let y = FLOOR.y + 20; y < FLOOR.y + FLOOR.d; y += 20) grid.push(k.lineOnTop([FLOOR.x, y], [FLOOR.x + FLOOR.w, y], 0, P));
  out.push(L(grid.join(""), { tone: "faint" }));
  // tile seams on the cut faces
  out.push(L(Array.from({ length: 19 }, (_, i) => vline(FLOOR.x + 20 + i * 20, FLOOR.y + FLOOR.d, -1.6, 0)).join(""), { tone: "faint" }));
  // perforated tiles in the cold aisle (in front of the row)
  const perf = [];
  for (let i = 0; i < 8; i++) {
    const tx = -70 + i * 20;
    const ty = 30;
    for (let a = 0; a < 5; a++) for (let b = 0; b < 5; b++) perf.push(at([tx + 3 + a * 3.5, ty + 3 + b * 3.5, 0]));
  }
  out.push(card("cooling", D(perf, { size: 0.3, tone: "lo" })));
  // yellow-line style aisle marks
  out.push(L(k.lineOnTop([-82, 26], [78, 26], 0, P) + k.lineOnTop([-82, 54], [78, 54], 0, P), { tone: "lo" }));
  return out.join("");
}

// meet-me: conduits through the back wall, patch panel (ODF) and the cage fence
function meetMe() {
  const out = [];
  const yW = BACK.y + BACK.d;
  const fibres = [];
  for (const x of CONDUITS) {
    out.push(card("fiber", S(k.slabOf({ x: x - 3, y: yW, w: 6, d: 5, r: 0.8 }, 56, 6, P, 4, 0.3), { tone: "mid" }) + L(k.planOutline({ x: x - 2.2, y: yW + 0.8, w: 4.4, d: 3.4, r: 0.6 }, 62, P, 3), { tone: "lo" })));
  }
  // ODF on the wall
  out.push(card("fiber", S(k.slabOf(ODF, 48, 30, P, 1, 0.4), { tone: "mid" }) +
    D(Array.from({ length: 36 }, (_, i) => at([ODF.x + 3 + (i % 12) * 1.8, ODF.y + ODF.d, 52 + Math.floor(i / 12) * 8])), { size: 0.3, tone: "lo" }) +
    L([56, 64, 72].map((z) => hline(ODF.x + 1.5, ODF.x + ODF.w - 1.5, ODF.y + ODF.d, z - 2.4)).join(""), { tone: "faint" })));
  // operator fibres: from the conduits along the wall into the ODF
  for (const [i, x] of CONDUITS.entries()) fibres.push(poly([[x, yW + 5, 58 + i], [x + 4, yW + 3, 58 + i], [ODF.x, yW + 3, 58 + i]]));
  // ODF to the edge routers: down the wall face, across a small overhead ladder, into the router rack
  for (let i = 0; i < 3; i++) fibres.push(poly([[ODF.x + 4 + i * 1.5, ODF.y + ODF.d + 0.6, 78], [ODF.x + 4 + i * 1.5, ODF.y + ODF.d + 0.6, 92], [EDGE.x + 13 + i, ODF.y + ODF.d + 0.6, 92], [EDGE.x + 13 + i, EDGE.y + EDGE.d - 3, 92], [EDGE.x + 13 + i, EDGE.y + EDGE.d + 1, RACK_H]]));
  // edge routers to the spine rack: a short overhead run
  fibres.push(poly([[EDGE.x + 20, EDGE.y + EDGE.d - 6, RACK_H], [EDGE.x + 20, EDGE.y + EDGE.d - 6, 95], [EDGE.x + 20, NET.y + 18, 95], [NET.x + 5, NET.y + 18, 95], [NET.x + 5, NET.y + 18, RACK_H]]));
  out.push(card("fiber", L(fibres.join(""), { tone: "mid" })));
  return out.join("");
}
function cage() {
  // mesh fence around the meet-me corner, front and right sides only (left and back are walls)
  const c = { x0: LEFT.x + LEFT.w, x1: -130, y0: BACK.y + BACK.d, y1: -56 };
  const H = 70;
  const lines = [];
  for (let x = c.x0 + 6; x < c.x1; x += 6) lines.push(vline(x, c.y1, 0, H));
  for (let y = c.y0 + 6; y < c.y1; y += 6) lines.push(poly([[c.x1, y, 0], [c.x1, y, H]]));
  for (let z = 10; z < H; z += 10) lines.push(poly([[c.x0, c.y1, z], [c.x1, c.y1, z], [c.x1, c.y0, z]]));
  const out = [L(lines.join(""), { tone: "faint" })];
  out.push(L(poly([[c.x0, c.y1, H], [c.x1, c.y1, H], [c.x1, c.y0, H]]), { tone: "lo" }));
  for (const [x, y] of [[c.x1, c.y1], [c.x1, c.y0 + 1], [c.x0 + 1, c.y1]]) out.push(S(k.cylinder(x, y, 0.9, 0, H, P, 10), { tone: "mid", crease: "none" }));
  // door outline
  out.push(L(poly([[c.x0 + 18, c.y1, 0], [c.x0 + 18, c.y1, 52], [c.x0 + 36, c.y1, 52], [c.x0 + 36, c.y1, 0]]), { tone: "lo" }));
  return out.join("");
}

function ups() {
  const out = [];
  UPS.forEach((u, i) => {
    out.push(`<path class="iso-halo" d="${k.haloOf(u, 0, 4, P)}"/>`);
    out.push(S(k.slabOf(u, 0, UPS_H, P, 2, 0.6), { tone: i === 0 ? "hi" : "mid" }));
    const yF = u.y + u.d;
    if (i === 0) {
      // the UPS itself: display, status LEDs, louvres
      out.push(L(poly([[u.x + 4, yF, 50], [u.x + 14, yF, 50], [u.x + 14, yF, 58], [u.x + 4, yF, 58]], true), { tone: "mid" }));
      out.push(D([at([u.x + 16.5, yF, 56]), at([u.x + 16.5, yF, 53])], { size: 0.45, tone: "hi" }));
      out.push(L(Array.from({ length: 8 }, (_, j) => hline(u.x + 3, u.x + u.w - 3, yF, 8 + j * 3)).join(""), { tone: "faint" }));
    } else {
      // battery cabinets: shelves of battery blocks behind a mesh door
      for (let s = 0; s < 5; s++) {
        const z = 6 + s * 11.6;
        out.push(L(hline(u.x + 2, u.x + u.w - 2, yF, z), { tone: "lo" }));
        out.push(L(Array.from({ length: 4 }, (_, j) => poly([[u.x + 3 + j * 4.2, yF, z + 1.2], [u.x + 6.4 + j * 4.2, yF, z + 1.2], [u.x + 6.4 + j * 4.2, yF, z + 8.4], [u.x + 3 + j * 4.2, yF, z + 8.4]], true)).join(""), { tone: "faint" }));
      }
    }
    out.push(D([at([u.x + u.w - 2.5, yF, 34])], { size: 0.4 }));
  });
  return card("ups", out.join(""));
}

const CRAC_FANS = [[CRAC.x + 13, CRAC.y + 14], [CRAC.x + 13, CRAC.y + 31], [CRAC.x + 13, CRAC.y + 48]];
function crac() {
  const out = [`<path class="iso-halo" d="${k.haloOf(CRAC, 0, 4, P)}"/>`];
  out.push(S(k.slabOf(CRAC, 0, CRAC_H, P, 3, 0.8), { tone: "mid" }));
  const xF = CRAC.x + CRAC.w;
  // filter grille on the side facing the room (+x) and the control panel
  out.push(L(Array.from({ length: 14 }, (_, i) => poly([[xF, CRAC.y + 4, 8 + i * 4.6], [xF, CRAC.y + CRAC.d - 4, 8 + i * 4.6]])).join(""), { tone: "faint" }));
  out.push(L(poly([[xF, CRAC.y + 4, 6], [xF, CRAC.y + CRAC.d - 4, 6], [xF, CRAC.y + CRAC.d - 4, 72], [xF, CRAC.y + 4, 72]], true), { tone: "lo" }));
  out.push(L(poly([[CRAC.x + 6, CRAC.y + CRAC.d, 70], [CRAC.x + 18, CRAC.y + CRAC.d, 70], [CRAC.x + 18, CRAC.y + CRAC.d, 78], [CRAC.x + 6, CRAC.y + CRAC.d, 78]], true), { tone: "mid" }));
  out.push(D([at([CRAC.x + 21, CRAC.y + CRAC.d, 76])], { size: 0.45, tone: "hi" }));
  // return-air fans on top
  for (const [x, y] of CRAC_FANS) {
    out.push(L(k.ring(x, y, 7, CRAC_H, P, 36), { tone: "lo" }));
    out.push(S(k.cylinder(x, y, 1.6, CRAC_H, 0.6, P, 14), { tone: "mid" }));
  }
  out.push(`<g data-part="crac-blades">${blades(CRAC_FANS, 7, CRAC_H, 0)}</g>`);
  return card("cooling", out.join(""));
}
function blades(centres, r, z, turn) {
  const out = [];
  for (const [cx, cy] of centres) {
    for (let i = 0; i < 6; i++) {
      const a = turn + (i / 6) * Math.PI * 2;
      out.push(k.pathOf([0, 1, 2, 3].map((s) => { const rr = 1.8 + (s / 3) * (r - 2.4); const b = a + (s / 3) * 0.5; return at([cx + Math.cos(b) * rr, cy + Math.sin(b) * rr, z]); })));
    }
  }
  return L(out.join(""), { tone: "faint" });
}

// overhead: fibre ladder tray and power busway
function overhead() {
  const out = [];
  const trayY = -2;
  const trunk = { x: NET.x + 9, y: trayY, w: 8, d: NET.y + 8 - trayY, r: 0 };
  const run = { x: NET.x + 9, y: trayY, w: ROW[4].x + ROW[4].w - NET.x - 9, d: 8, r: 0 };
  // hangers from the ceiling (cut) for the run
  for (const x of [ROW[0].x + 4, ROW[2].x + 4, ROW[4].x + 20]) out.push(L(vline(x, trayY + 4, TRAY_Z + 2, BUS_Z + 10), { tone: "lo" }));
  for (const t of [trunk, run]) {
    out.push(S(k.slabOf(t, TRAY_Z, 1.2, P, 1), { tone: "mid", crease: "faint" }));
    out.push(L(k.planOutline(k.insetPlan(t, 1), TRAY_Z + 1.2, P, 1), { tone: "faint" }));
  }
  // fibres in the tray: from the spine rack top to each ToR
  const fib = [];
  for (let i = 0; i < 3; i++) fib.push(poly([[NET.x + 11 + i * 1.6, NET.y + NET.d - 6, RACK_H], [NET.x + 11 + i * 1.6, NET.y + 6, TRAY_Z + 1.3], [NET.x + 11 + i * 1.6, trayY + 2 + i * 1.6, TRAY_Z + 1.3], [ROW[4].x + 22, trayY + 2 + i * 1.6, TRAY_Z + 1.3]]));
  out.push(card("fiber", L(fib.join(""), { tone: "mid" })));
  // busway: from the UPS up the wall, along to the row; tap-off boxes down to each rack
  const busUp = { x: UPS[0].x + 9, y: UPS[0].y + 6, w: 4, d: 4, r: 0.4 };
  const busRun = { x: busUp.x, y: busUp.y, w: 4, d: -18 - busUp.y, r: 0 };
  const busRow = { x: ROW[0].x, y: -18, w: busUp.x + 4 - ROW[0].x, d: 4, r: 0 };
  const bus = [S(k.slabOf(busUp, UPS_H, BUS_Z - UPS_H, P, 2), { tone: "mid", crease: "none" }), S(k.slabOf(busRun, BUS_Z, 3, P, 1), { tone: "mid" }), S(k.slabOf(busRow, BUS_Z, 3, P, 1), { tone: "mid" })];
  for (const r of ROW) bus.push(S(k.slabOf({ x: r.x + 12, y: -17.5, w: 5, d: 3, r: 0.3 }, BUS_Z - 4, 4, P, 1), { tone: "lo" }), L(vline(r.x + 14.5, -16, RACK_H, BUS_Z - 4), { tone: "lo" }));
  out.push(card("ups", bus.join("")));
  return out.join("");
}

// generator outside, on its pad, with radiator fan and exhaust
const GEN_FAN = [GEN.x + 22, GEN.y + 18];
function generator() {
  const out = [];
  out.push(S(k.slabOf(GEN_PAD, -PLENUM - 2, 3, P, 2, 0.6), { tone: "lo" }));
  out.push(`<path class="iso-halo" d="${k.haloOf(GEN, -PLENUM + 1, 4, P)}"/>`);
  const z0 = -PLENUM + 1;
  out.push(S(k.slabOf(GEN, z0, GEN_H, P, 3, 0.8), { tone: "mid" }));
  const zt = z0 + GEN_H;
  // louvres on the long side (+x) and doors
  const xF = GEN.x + GEN.w;
  out.push(L(Array.from({ length: 6 }, (_, i) => poly([[xF, GEN.y + 40, z0 + 8 + i * 4], [xF, GEN.y + 72, z0 + 8 + i * 4]])).join(""), { tone: "faint" }));
  out.push(L([GEN.y + 6, GEN.y + 22, GEN.y + 38].map((y) => poly([[xF, y, z0 + 3], [xF, y, zt - 3], [xF, y + 14, zt - 3], [xF, y + 14, z0 + 3]], true)).join(""), { tone: "lo" }));
  out.push(D([GEN.y + 17, GEN.y + 33].map((y) => at([xF, y, z0 + 18])), { size: 0.4 }));
  // radiator fan grille on top
  out.push(L(k.ring(GEN_FAN[0], GEN_FAN[1], 13, zt, P, 48), { tone: "lo" }));
  out.push(L(k.ring(GEN_FAN[0], GEN_FAN[1], 9, zt, P, 40), { tone: "faint" }));
  out.push(`<g data-part="gen-blades">${blades([GEN_FAN], 13, zt, 0)}</g>`);
  out.push(S(k.cylinder(GEN_FAN[0], GEN_FAN[1], 2.4, zt, 0.8, P, 16), { tone: "mid" }));
  // exhaust stack
  out.push(S(k.cylinder(GEN.x + 26, GEN.y + 58, 3.2, zt, 18, P, 20), { tone: "mid" }));
  out.push(S(k.cylinder(GEN.x + 26, GEN.y + 58, 3.8, zt + 18, 2, P, 20), { tone: "mid" }));
  out.push(L(k.sideArc(GEN.x + 26, GEN.y + 58, 3.2, zt + 8, P, 16), { tone: "faint" }));
  // fuel tank base line
  out.push(L(k.sideSeam ? poly([[GEN.x, GEN.y + GEN.d, z0 + 6], [xF, GEN.y + GEN.d, z0 + 6], [xF, GEN.y, z0 + 6]]) : "", { tone: "lo" }));
  return card("ups", out.join(""));
}

// power feed from the generator into the hall (in a trench, then up to the UPS)
function feeder() {
  const y = -40;
  return card("ups", L(poly([[GEN.x, y, -2], [FLOOR.x + FLOOR.w, y, -2]]) + poly([[UPS[0].x + 11, UPS[0].y + UPS[0].d + 0.2, 0.2], [UPS[0].x + 11, y, 0.2], [FLOOR.x + FLOOR.w, y, 0.2]]), { tone: "mid" }));
}

// airflow (shown on s19): cold air up from the perforated tiles, hot air back over the row to the CRAC
function airflow(part) {
  const out = [];
  if (part === "cold") for (let i = 0; i < 6; i++) {
    const x = -60 + i * 26;
    out.push(poly([[x, 40, 1], [x, 40, 22], [x, 36, 34], [x, 22, 40]]));
  }
  if (part === "hot") for (let i = 0; i < 3; i++) {
    const x = -40 + i * 50;
    out.push(poly([[x, -26, 70], [x, -28, RACK_H + 6], [x - 20, -30, RACK_H + 9], [CRAC.x + 18, -30 + i * 6, RACK_H + 9], [CRAC.x + 13, CRAC.y + 14 + i * 17, CRAC_H + 3]]));
  }
  return `<path class="hwf-air" d="${out.join("")}"/>`;
}

// ---------- assemble ----------
const items = [];
const add = (x, y, svg) => items.push({ key: depth(x, y), svg });
add(EDGE.x + 13, EDGE.y + 18, edgeRack());
add(NET.x + 13, NET.y + 18, netRack());
add(NET.x + 13, NET.y + 40, loadBalancer());
add(UPS[0].x + 60, UPS[0].y + 10, ups());
add(CRAC.x + 13, CRAC.y + 31, crac());
ROW.forEach((r, i) => add(r.x + 14, r.y + 20, serverRack(r, i)));
add(0, -40, `<g data-part="air" style="opacity:0">${airflow("hot")}</g>`);
items.sort((a, b) => a.key - b.key);

const MR = ROW[MAIN];
const yF = MR.y + MR.d;
const PATHS = {
  s16: [[CONDUITS[1], BACK.y + BACK.d + 2, 59], [CONDUITS[1] + 4, BACK.y + BACK.d + 3, 59], [ODF.x, BACK.y + BACK.d + 3, 59], [ODF.x + 5, ODF.y + ODF.d + 0.6, 78], [ODF.x + 5, ODF.y + ODF.d + 0.6, 92], [EDGE.x + 14, ODF.y + ODF.d + 0.6, 92], [EDGE.x + 14, EDGE.y + EDGE.d - 3, 92], [EDGE.x + 14, EDGE.y + EDGE.d + 1, RACK_H], [EDGE.x + 14, EDGE.y + EDGE.d + 1.2, 62]],
  s17: [[EDGE.x + 14, EDGE.y + EDGE.d + 1.2, 62], [EDGE.x + 14, EDGE.y + EDGE.d + 1.2, 80, "hide"], [EDGE.x + 20, EDGE.y + EDGE.d - 6, RACK_H, "show"], [EDGE.x + 20, EDGE.y + EDGE.d - 6, 95], [EDGE.x + 20, NET.y + 18, 95], [NET.x + 5, NET.y + 18, 95], [NET.x + 5, NET.y + 18, RACK_H, "hide"], [NET.x + 12, NET.y + NET.d + 1.2, 75.3, "show"], [NET.x + 12, LB.y + 22, LB_Z + 3.3], [NET.x + 12, NET.y + NET.d + 1.2, 75.3], [NET.x + 12, NET.y + NET.d - 6, RACK_H], [NET.x + 12, NET.y + 6, TRAY_Z + 1.3], [NET.x + 12, -0.4, TRAY_Z + 1.3], [MR.x + MR.w - 5.6, -0.4, TRAY_Z + 1.3], [MR.x + MR.w - 5.6, yF - 2, RACK_H + 0.2], [MR.x + MR.w - 5.6, yF + 0.8, RACK_H - 6.4]],
  s18: [[MR.x + 12, yF + 1.2, RACK_H - 7.7], [MR.x + MR.w - 5, yF + 1.2, RACK_H - 8.2], [MR.x + MR.w - 4.2, yF + 1.5, RACK_H - 10], [MR.x + MR.w - 4.2, yF + 1.5, 5 + 8 * 4.9 + 2], [MR.x + MR.w - 4.8, yF + 1.2, 5 + 8 * 4.9 + 2]],
  s19: [[GEN.x + 22, GEN.y + 40, -PLENUM + 1 + GEN_H], [GEN.x + 22, -40, -PLENUM + 1 + GEN_H], [GEN.x, -40, -2], [FLOOR.x + FLOOR.w, -40, 0.2], [UPS[0].x + 11, -40, 0.2], [UPS[0].x + 11, UPS[0].y + UPS[0].d + 0.2, 0.2], [UPS[0].x + 11, UPS[0].y + UPS[0].d + 0.2, UPS_H], [UPS[0].x + 11, UPS[0].y + 8, BUS_Z + 3], [UPS[0].x + 11, -16, BUS_Z + 3], [MR.x + 14.5, -16, BUS_Z + 3], [MR.x + 14.5, -16, BUS_Z - 4], [MR.x + 14.5, -16, RACK_H]],
};
const READOUT = {
  s16: "≈ µs · fibre → routeur de bordure",
  s17: "≈ 1 µs par switch",
  s18: "≈ 5 ns par mètre de câble",
  s19: "24 h/24 · secteur, onduleur, froid",
};

J.write({
  en: {"title": "In the datacenter", "readouts": {"s16": "≈ µs · fibre → edge router", "s17": "≈ 1 µs per switch", "s18": "≈ 5 ns per metre of cable", "s19": "24/7 · mains, UPS, cooling"}, "label": "A slice of a datacenter hall as a cut-away model: at the back on the left, the operators' fibres cross the wall to a patch panel and the edge routers, in a wire cage; in the middle, a network rack with the spine switches and a load balancer pulled out on its rails, lid open, showing its SmartNIC and power supplies; in front, a row of five server racks with their top-of-rack switch and copper cables; a raised floor with perforated tiles, a cooling unit, UPS and battery cabinets, a cable tray and a power busway under the ceiling, and a generator outside.", "caption": "The operator's fibre comes through the wall, runs through the patch panel and lands on an edge router. The packet goes down to the spine switches, the load balancer picks a server, then the top-of-rack switch sends it down a short cable. Meanwhile the UPS, the generator and the cooling run all the time."},
  file: "datacenter",
  fig: "Fig 4",
  title: "Dans le datacenter",
  label:
    "Une tranche de salle de datacenter en maquette coupée : à gauche au fond, les fibres des opérateurs traversent le mur jusqu'à un panneau de brassage et aux routeurs de bordure, dans une cage grillagée ; au centre, une baie réseau avec les switchs spine et un répartiteur de charge sorti sur ses rails, capot ouvert, montrant sa SmartNIC et ses alimentations ; devant, une rangée de cinq baies de serveurs avec leur switch en haut de baie et leurs câbles cuivre ; un faux plancher à dalles perforées, une armoire de climatisation, des armoires d'onduleur et de batteries, un chemin de câbles et une gaine électrique au plafond, et un groupe électrogène dehors.",
  caption:
    "La fibre de l'opérateur entre par le mur, passe par le panneau de brassage et arrive sur un routeur de bordure. Le paquet descend vers les switchs spine, le répartiteur de charge choisit un serveur, puis le switch en haut de la baie l'envoie par un câble court. Pendant ce temps, onduleur, groupe électrogène et climatisation tournent en continu.",
  body: [room(), meetMe(), cage(), feeder(), ...items.map((i) => i.svg), overhead(), generator(), `<g data-part="air" style="opacity:0">${airflow("cold")}</g>`],
  paths: PATHS,
  readouts: READOUT,
  holds: { s19: 3.4 },
  anchors: {
    datacenter: [BACK.x + 300, BACK.y + BACK.d, 96],
    fiber: [ODF.x + 13, ODF.y + ODF.d, 78],
    router: [EDGE.x + 13, EDGE.y + EDGE.d + 1.2, 76],
    switch: [MR.x + 14, yF + 1.2, RACK_H - 6.4],
    server: [MR.x + 14, yF + 1.2, 40],
    smartnic: [LB.x + 6, LB.y + 22, LB_Z + 3.3],
    rack: [ROW[4].x + 14, ROW[4].y + 20, RACK_H],
    "copper-cable": [MR.x + MR.w - 4.2, yF + 1.5, 24],
    psu: [LB.x + LB.w - 3.5, LB.y + 4, LB_Z + 3.8],
    ups: [UPS[0].x + 11, UPS[0].y + UPS[0].d, 58],
    cooling: [CRAC.x + 13, CRAC.y + 31, CRAC_H],
    cpu: [LB.x + 4.4, LB.y + 7, LB_Z + 3],
    ram: [LB.x + 8, LB.y + 12.2, LB_Z + 0.8],
  },
  extraLive: `
const crB = svg.querySelector('[data-part="crac-blades"]');
const genB = svg.querySelector('[data-part="gen-blades"]');
const airs = [...svg.querySelectorAll('[data-part="air"]')];
const CRAC_FANS = ${JSON.stringify(CRAC_FANS)}, CRAC_Z = ${CRAC_H};
const GEN_FAN = ${JSON.stringify(GEN_FAN)}, GEN_Z = ${-PLENUM + 1 + GEN_H};
let spinC = 0, spinG = 0;
function bladesAt(centres, r, z, turn) {
  let out = "";
  for (const [cx, cy] of centres) for (let i = 0; i < 6; i++) {
    const a = turn + (i / 6) * Math.PI * 2; const pts = [];
    for (let s = 0; s <= 3; s++) { const rr = 1.8 + (s / 3) * (r - 2.4); const b = a + (s / 3) * 0.5; pts.push(iso([cx + Math.cos(b) * rr, cy + Math.sin(b) * rr, z], P)); }
    out += pathOf(pts);
  }
  return '<path class="iso-line" data-tone="faint" d="' + out + '"/>';
}
function phaseShow(index) {
  airs.forEach((a) => (a.style.opacity = index === 3 ? "1" : "0"));
  svg.toggleAttribute("data-air", index === 3);
}
function phaseFrame({ index, dt, calm }) {
  if (calm) return;
  spinC += dt * 3.2;
  spinG += dt * (index === 3 ? 6 : 0.4);
  crB.innerHTML = bladesAt(CRAC_FANS, 7, CRAC_Z, spinC);
  genB.innerHTML = bladesAt([GEN_FAN], 13, GEN_Z, spinG);
}
`,
  extraCss: `<style>
.hwf-air{fill:none;stroke:var(--anatomy-mid);stroke-width:.9px;stroke-linecap:round;stroke-linejoin:round;stroke-dasharray:2 5;transition:opacity .5s var(--anatomy-ease)}
svg[data-air] .hwf-air{animation:hwf-air 1.4s linear infinite}
[data-part="air"]{transition:opacity .5s var(--anatomy-ease)}
@keyframes hwf-air{to{stroke-dashoffset:-14}}
@media (prefers-reduced-motion:reduce){svg[data-air] .hwf-air{animation:none}}
</style>`,
});
