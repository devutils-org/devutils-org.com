// Prototype: phase « À travers Internet » (s12–s15) of the devutils hardware journey,
// drawn with the anatomy skill, framed by ./journey.mjs.
// The object: a backbone bench. The home fibre arrives on the left at the ISP's OLT, a core
// router (lid off: forwarding ASIC, line card, QSFP transceivers) sends it either to the
// DNS resolver (1U server, lid off: CPU, RAM, NIC) or onto an 80 km spool of long-haul
// fibre, then through an Internet-exchange switch to a far router, toward the datacenter.
import { journey } from "../journey.mjs";

// ---------- world ----------
const BENCH = { x: -215, y: -76, w: 430, d: 156, r: 8 };
const OLT = { x: -198, y: -52, w: 62, d: 44, r: 1.5 };
const OLT_H = 20;
const RT = { x: -122, y: -62, w: 102, d: 76, r: 1.5 }; // core router, open top
const RT_H = 18;
const RT_FLOOR = 3;
const DNS = { x: 0, y: -66, w: 82, d: 50, r: 1.5 }; // 1U resolver, open top
const DNS_H = 12;
const DNS_FLOOR = 2.5;
const SW = { x: 104, y: -66, w: 72, d: 40, r: 1.5 }; // IX switch
const SW_H = 9;
const FR = { x: 124, y: 8, w: 68, d: 40, r: 1.5 }; // far router
const FR_H = 18;
const SPOOL = { c: [40, 44], r: 26, coil: 21 };
const LANE = 0.6; // fibres lie on the bench at this height

const J = await journey({
  page: "hardware",
  phase: "internet",
  fit: [
    [BENCH.x, BENCH.y, -14], [BENCH.x + BENCH.w, BENCH.y, -14], [BENCH.x, BENCH.y + BENCH.d, -14], [BENCH.x + BENCH.w, BENCH.y + BENCH.d, -14],
    [BENCH.x, BENCH.y, 22], [BENCH.x + BENCH.w, BENCH.y, 22], [BENCH.x + BENCH.w, BENCH.y + BENCH.d, 0],
  ],
  azimuth: 70,
  elevation: 44,
  height: 450,
});
const { k, P, at, S, L, D, poly, card, centre } = J;
const depth = (x, y, z = 0) => k.depthOf([x, y, z], P);
const front = (b) => b.y + b.d;

function chip(plan, h, z, tone = "mid") {
  return S(k.slabOf(plan, z, h, P, 2, 0.3), { tone, crease: "faint" }) + D([at([plan.x + 1.4, plan.y + 1.4, z + h])], { size: 0.4, tone: "lo" });
}

// ---------- ports (world points at the face of each port) ----------
const OLT_PORT = (i) => [OLT.x + 6 + i * 7 + 2.6, front(OLT) + 2.2, 7.6];
const RT_PORT = (i) => [RT.x + 8 + i * 11.5 + 4.5, front(RT) + 8.6, 9.6];
const NIC_PORT = [DNS.x + 64, front(DNS) + 3.2, 6.2];
const SW_PORT = (i, row = 0) => [SW.x + 6 + i * 5.4 + 2.1, front(SW) + 1.5, row ? 6.2 : 2.9];
const FR_PORT = (i) => [FR.x + 8 + i * 13 + 5, front(FR) + 8.6, 9.6];
const HOME = [BENCH.x, 2, LANE];
const AWAY = [BENCH.x + BENCH.w, 64, LANE];
const lane = (p, y) => [p[0], y, LANE];

// ---------- fibres: a run on the bench, and a drop up to the port ----------
const F = {
  home: [HOME, [OLT_PORT(0)[0], 2, LANE], lane(OLT_PORT(0), front(OLT) + 3), [OLT_PORT(0)[0], front(OLT) + 3, OLT_PORT(0)[2]], OLT_PORT(0)],
  uplink: [OLT_PORT(7), [OLT_PORT(7)[0], front(OLT) + 3.4, OLT_PORT(7)[2]], lane(OLT_PORT(7), front(OLT) + 3.4), lane(OLT_PORT(7), 28), lane(RT_PORT(0), 28), [RT_PORT(0)[0], 28, RT_PORT(0)[2]], RT_PORT(0)],
  dns: [RT_PORT(1), [RT_PORT(1)[0], 25, RT_PORT(1)[2]], lane(RT_PORT(1), 25), [-10, 25, LANE], [-10, -4, LANE], [NIC_PORT[0], -4, LANE], [NIC_PORT[0], -4, NIC_PORT[2]], NIC_PORT],
  longhaul: [RT_PORT(3), [RT_PORT(3)[0], 30, RT_PORT(3)[2]], lane(RT_PORT(3), 30), [RT_PORT(3)[0], 44, LANE], [SPOOL.c[0] - SPOOL.coil - 6, 44, LANE], [SPOOL.c[0] - SPOOL.coil, 44, 8]],
};
const OUT_A = 0.25; // where the fibre leaves the coil (radians, from +x toward +y)
const coilOut = [SPOOL.c[0] + Math.cos(OUT_A) * SPOOL.coil, SPOOL.c[1] + Math.sin(OUT_A) * SPOOL.coil, 8];
F.ix = [coilOut, [coilOut[0] + 6, coilOut[1] + 1.5, 3], [92, coilOut[1] + 1.5, LANE], [92, front(SW) + 4, LANE], lane(SW_PORT(2), front(SW) + 4), [SW_PORT(2)[0], front(SW) + 4, SW_PORT(2)[2]], SW_PORT(2)];
F.far = [SW_PORT(9, 1), [SW_PORT(9, 1)[0], front(SW) + 3, SW_PORT(9, 1)[2]], lane(SW_PORT(9, 1), front(SW) + 3), lane(SW_PORT(9, 1), 0), [112, 0, LANE], [112, 58, LANE], lane(FR_PORT(0), 58), [FR_PORT(0)[0], 58, FR_PORT(0)[2]], FR_PORT(0)];
F.dc = [FR_PORT(3), [FR_PORT(3)[0], 64, FR_PORT(3)[2]], lane(FR_PORT(3), 64), AWAY];

// split a fibre into the part on the bench (drawn under the machines) and the rest (drawn over)
function fibre(points, tone = "mid") {
  const isLane = (p) => p[2] <= LANE + 0.01;
  const runs = [], drops = [];
  for (let i = 1; i < points.length; i++) (isLane(points[i - 1]) && isLane(points[i]) ? runs : drops).push(poly([points[i - 1], points[i]]));
  return { run: L(runs.join(""), { tone, className: "hwf-fibre" }), drop: L(drops.join(""), { tone, className: "hwf-fibre" }) };
}

// ---------- bench ----------
function bench() {
  const out = [`<path class="iso-halo" d="${k.haloOf(BENCH, -14, 14, P)}"/>`];
  for (const [x, y] of k.corners(BENCH, 20).sort((a, b) => depth(...a) - depth(...b))) {
    out.push(S(k.cylinder(x, y, 7, -14, 1.6, P, 24), { tone: "lo" }));
    out.push(S(k.cylinder(x, y, 5.4, -12.4, 4.4, P, 24), { tone: "mid" }));
  }
  out.push(S(k.slabOf(BENCH, -8, 8, P, 8, 1.4), { tone: "mid" }));
  out.push(L(k.planOutline(k.insetPlan(BENCH, 5), 0, P), { tone: "lo" }));
  const screws = k.corners(BENCH, 10);
  out.push(L(screws.map(([x, y]) => k.ring(x, y, 2.2, 0, P, 16)).join(""), { tone: "lo" }));
  out.push(D(screws.map(([x, y]) => at([x, y, 0])), { size: 0.5 }));
  // ruler strip along the front edge
  const strip = { x: -150, y: front(BENCH) - 14, w: 300, d: 7, r: 1 };
  out.push(S(k.slabOf(strip, 0, 0.6, P, 3), { tone: "lo", crease: "none" }));
  const ticks = k.topTicks(strip.x + 4, strip.x + strip.w - 4, 5, 5, strip.y + 0.8, 0.6, [2, 3.6], P);
  out.push(L(ticks.minor, { tone: "lo" }), L(ticks.major, { tone: "mid" }));
  out.push(D([at([strip.x + 2, strip.y + 3.5, 0.6]), at([strip.x + strip.w - 2, strip.y + 3.5, 0.6])], { size: 0.45 }));
  // label plates at the two ends: where the fibre comes from and where it goes
  for (const x of [BENCH.x + 10, BENCH.x + BENCH.w - 50]) {
    const plate = { x, y: front(BENCH) - 16, w: 40, d: 9, r: 1.2 };
    out.push(S(k.slabOf(plate, 0, 0.8, P, 3), { tone: "lo", crease: "none" }));
    out.push(L([30, 22].map((w, i) => k.lineOnTop([plate.x + 4, plate.y + 3 + i * 3], [plate.x + 4 + w, plate.y + 3 + i * 3], 0.8, P)).join(""), { tone: "lo", free: true }));
  }
  // cable clips holding the fibres at the bench edges
  for (const p of [[HOME[0] + 6, HOME[1]], [AWAY[0] - 6, AWAY[1]]]) out.push(S(k.slabOf({ x: p[0] - 2, y: p[1] - 2.5, w: 4, d: 5, r: 1 }, 0, 1.6, P, 3), { tone: "mid" }));
  return out.join("");
}

// ---------- open-top chassis (back/left rims, bay, contents, then right/front walls) ----------
function openBox(id, plan, h, floor, wall, contents, frontDetail = "") {
  const inn = { x: plan.x + wall, y: plan.y + wall, w: plan.w - 2 * wall, d: plan.d - 2 * wall };
  const out = [`<path class="iso-halo" d="${k.haloOf(plan, 0, h, P)}"/>`];
  out.push(S(k.slabOf(plan, 0, h, P, 3, 0.5), { tone: "mid" }));
  out.push(`<path class="hwf-bay" d="${poly([[inn.x, inn.y, floor], [inn.x + inn.w, inn.y, floor], [inn.x + inn.w, inn.y + inn.d, floor], [inn.x, inn.y + inn.d, floor]], true)}"/>`);
  out.push(`<path class="iso-shade" data-shade="1" d="${poly([[inn.x, inn.y, floor], [inn.x + inn.w, inn.y, floor], [inn.x + inn.w, inn.y, h], [inn.x, inn.y, h]], true)}"/>`);
  out.push(`<path class="iso-shade" data-shade="2" d="${poly([[inn.x, inn.y, floor], [inn.x, inn.y + inn.d, floor], [inn.x, inn.y + inn.d, h], [inn.x, inn.y, h]], true)}"/>`);
  out.push(L(poly([[inn.x, inn.y + inn.d, h], [inn.x, inn.y, h], [inn.x + inn.w, inn.y, h]]), { tone: "lo" }));
  out.push(L(poly([[inn.x, inn.y, floor], [inn.x, inn.y, h]]), { tone: "faint" }));
  const shellBack = card(id, out.splice(1).join(""));
  out.push(shellBack, contents);
  const shell = [];
  const right = [[inn.x + inn.w, plan.y + wall], [plan.x + plan.w, plan.y + wall], [plan.x + plan.w, plan.y + plan.d], [inn.x + inn.w, plan.y + plan.d]];
  shell.push(S(k.extrude(right, 0, h, P), { tone: "mid", crease: "none" }));
  const fr = [[plan.x, inn.y + inn.d], [plan.x + plan.w, inn.y + inn.d], [plan.x + plan.w, plan.y + plan.d], [plan.x, plan.y + plan.d]];
  shell.push(S(k.extrude(fr, 0, h, P, { bevel: 0.4 }), { tone: "mid", crease: "faint" }));
  shell.push(L(poly([[inn.x + inn.w, inn.y, h], [inn.x + inn.w, inn.y + inn.d, h], [inn.x, inn.y + inn.d, h]]), { tone: "lo" }));
  out.push(card(id, shell.join("")));
  out.push(frontDetail);
  return out.join("");
}

// a cage on a front face (protruding in +y), optionally with a transceiver and its pull tab
function cage(x, y, z, w, h, d, withModule, tabLen = 4) {
  const out = [S(k.slabOf({ x, y, w, d, r: 0.3 }, z, h, P, 1, 0.2), { tone: "lo" })];
  if (withModule) {
    const m = { x: x + 0.8, y: y + d, w: w - 1.6, d: 3, r: 0.4 };
    out.push(S(k.slabOf(m, z + 0.8, h - 1.6, P, 2, 0.2), { tone: "hi", crease: "lo" }));
    out.push(S(k.slabOf({ x: m.x + m.w / 2 - 0.8, y: m.y + m.d, w: 1.6, d: tabLen, r: 0.5 }, z + h / 2 - 0.4, 0.8, P, 2), { tone: "mid", crease: "none" }));
  }
  return out.join("");
}

// ---------- OLT ----------
function olt() {
  const out = [`<path class="iso-halo" d="${k.haloOf(OLT, 0, OLT_H, P)}"/>`];
  out.push(S(k.slabOf(OLT, 0, OLT_H, P, 3, 0.6), { tone: "mid" }));
  // vents and label plate on top
  out.push(L(Array.from({ length: 10 }, (_, i) => k.planOutline({ x: OLT.x + 6 + i * 3.6, y: OLT.y + 6, w: 1.4, d: 18, r: 0.7 }, OLT_H, P, 2)).join(""), { tone: "faint" }));
  const plate = { x: OLT.x + 46, y: OLT.y + 6, w: 12, d: 18, r: 1 };
  out.push(S(k.slabOf(plate, OLT_H, 0.5, P, 2), { tone: "lo", crease: "none" }));
  out.push(D(k.corners(OLT, 3).map(([x, y]) => at([x, y, OLT_H])), { size: 0.45 }));
  // ear brackets on the front
  for (const x of [OLT.x - 3, OLT.x + OLT.w]) out.push(S(k.slabOf({ x, y: front(OLT) - 2, w: 3, d: 2, r: 0.3 }, 2, 16, P, 1), { tone: "lo" }));
  // eight PON ports with their SFPs (port 0: the home fibre, port 7: the uplink)
  const cages = [];
  for (let i = 0; i < 8; i++) cages.push(cage(OLT.x + 6 + i * 7, front(OLT), 5, 5.2, 5.2, 1.4, i === 0 || i === 7 || i === 3));
  out.push(card("fiber", cages.join("")));
  out.push(D(Array.from({ length: 8 }, (_, i) => at([OLT.x + 8.6 + i * 7, front(OLT), 13])), { size: 0.55, tone: "hi" }));
  return out.join("");
}

// ---------- core router ----------
function router() {
  const items = [];
  const add = (x, y, svg) => items.push({ key: depth(x, y), svg });
  const pcb = { x: RT.x + 5, y: RT.y + 14, w: RT.w - 10, d: RT.d - 20, r: 1 };
  const PB = RT_FLOOR + 1.4;
  items.push({ key: -1e9, svg: S(k.slabOf(pcb, RT_FLOOR, 1.4, P, 2, 0.3), { tone: "lo", crease: "faint" }) });
  // SerDes lanes from the ASIC to every cage
  const asic = { x: RT.x + 30, y: RT.y + 30, w: 28, d: 22, r: 0.8 };
  const lanes = [];
  for (let i = 0; i < 8; i++) {
    const x = RT_PORT(i)[0];
    for (const o of [-1, 1]) lanes.push(poly([[asic.x + asic.w / 2 + o * 0.9 + (i - 3.5) * 2.4, asic.y + asic.d, PB], [asic.x + asic.w / 2 + o * 0.9 + (i - 3.5) * 2.4, asic.y + asic.d + 4, PB], [x + o * 0.9, front(RT) - 8, PB], [x + o * 0.9, front(RT) - 2, PB]]));
  }
  items.push({ key: -1e9 + 1, svg: L(lanes.join(""), { tone: "faint" }) });
  // forwarding ASIC under its heatsink
  let sink = S(k.slabOf(asic, PB, 1.2, P, 2, 0.3), { tone: "lo" });
  const base = k.insetPlan(asic, -1.5);
  sink += S(k.slabOf(base, PB + 1.2, 1.4, P, 2, 0.3), { tone: "mid" });
  const fins = [];
  for (let i = 0; i < 11; i++) fins.push(S(k.slabOf({ x: base.x + 1 + i * ((base.w - 3) / 10), y: base.y + 1, w: 1, d: base.d - 2, r: 0.2 }, PB + 2.6, 8, P, 1), { tone: "hi", crease: "lo" }));
  sink += fins.join("");
  add(asic.x + asic.w / 2, asic.y + asic.d / 2, card("router", sink));
  // control-plane CPU and its RAM, clock, caps
  add(RT.x + 14, RT.y + 24, chip({ x: RT.x + 9, y: RT.y + 19, w: 12, d: 12, r: 0.6 }, 1.2, PB));
  for (let i = 0; i < 2; i++) add(RT.x + 11 + i * 4, RT.y + 42, S(k.slabOf({ x: RT.x + 9 + i * 4.2, y: RT.y + 35, w: 1.2, d: 16, r: 0.2 }, PB, 5, P, 1), { tone: "mid", crease: "none" }));
  for (const [x, y] of [[RT.x + 64, RT.y + 34], [RT.x + 64, RT.y + 40], [RT.x + 26, RT.y + 56], [RT.x + 62, RT.y + 56]]) add(x, y, S(k.slabOf({ x: x - 1, y: y - 0.6, w: 2, d: 1.2, r: 0.2 }, PB, 0.8, P, 1), { tone: "mid", crease: "none" }));
  // fan tray along the back
  const fans = [];
  for (let i = 0; i < 4; i++) {
    const f = { x: RT.x + 5 + i * 17, y: RT.y + 3, w: 15, d: 8, r: 0.8 };
    let s = S(k.slabOf(f, RT_FLOOR, 13, P, 2, 0.3), { tone: "mid" });
    const cx = f.x + f.w / 2, cz = RT_FLOOR + 6.5, y = f.y + f.d + 0.05;
    s += L(poly(k.circleRing(cx, cz, 5.6, 28).map(([x, z]) => [x, y, z]), true) + poly(k.circleRing(cx, cz, 1.8, 14).map(([x, z]) => [x, y, z]), true), { tone: "lo" });
    s += L(Array.from({ length: 6 }, (_, j) => { const a = (j / 6) * Math.PI * 2; return poly([[cx + Math.cos(a) * 1.8, y, cz + Math.sin(a) * 1.8], [cx + Math.cos(a + 0.5) * 5.6, y, cz + Math.sin(a + 0.5) * 5.6]]); }).join(""), { tone: "faint" });
    fans.push({ x: cx, y: f.y + 4, svg: s });
  }
  for (const f of fans) add(f.x, f.y, card("cooling", f.svg));
  // two power supplies, back right
  for (let i = 0; i < 2; i++) {
    const p = { x: RT.x + 74, y: RT.y + 3 + i * 0, w: 11 + 0, d: 22, r: 0.8 };
    p.x += i * 12;
    let s = S(k.slabOf(p, RT_FLOOR, 12, P, 2, 0.4), { tone: "mid" });
    s += L(Array.from({ length: 4 }, (_, j) => k.lineOnTop([p.x + 2 + j * 2.4, p.y + 3], [p.x + 2 + j * 2.4, p.y + p.d - 3], RT_FLOOR + 12, P)).join(""), { tone: "faint" });
    add(p.x + p.w / 2, p.y + p.d / 2, card("psu", s));
  }
  items.sort((a, b) => a.key - b.key);
  // front: eight QSFP cages, five with modules; LEDs; ears
  let fr = "";
  for (const x of [RT.x - 3, RT.x + RT.w]) fr += S(k.slabOf({ x, y: front(RT) - 2, w: 3, d: 2, r: 0.3 }, 2, 14, P, 1), { tone: "lo" });
  const cages = [];
  for (let i = 0; i < 8; i++) cages.push(cage(RT.x + 8 + i * 11.5, front(RT), 6, 9, 7.2, 1.8, [0, 1, 3, 5, 6].includes(i), 3.2));
  fr += card("fiber", cages.join(""));
  fr += D(Array.from({ length: 8 }, (_, i) => at([RT.x + 12.5 + i * 11.5, front(RT), 15])), { size: 0.5, tone: "hi" });
  return openBox("router", RT, RT_H, RT_FLOOR, 2, items.map((i) => i.svg).join(""), fr);
}

// ---------- DNS resolver (1U server) ----------
function resolver() {
  const items = [];
  const add = (x, y, svg) => items.push({ key: depth(x, y), svg });
  const PB = DNS_FLOOR + 1.2;
  items.push({ key: -1e9, svg: S(k.slabOf({ x: DNS.x + 4, y: DNS.y + 4, w: DNS.w - 8, d: DNS.d - 10, r: 1 }, DNS_FLOOR, 1.2, P, 2, 0.3), { tone: "lo", crease: "faint" }) });
  // PSU at the back left
  const psu = { x: DNS.x + 4, y: DNS.y + 4, w: 16, d: 24, r: 0.8 };
  add(psu.x + 8, psu.y + 12, card("psu", S(k.slabOf(psu, PB, 7.5, P, 2, 0.4), { tone: "mid" }) + L(Array.from({ length: 4 }, (_, j) => k.lineOnTop([psu.x + 2.5 + j * 3.4, psu.y + 3], [psu.x + 2.5 + j * 3.4, psu.y + psu.d - 3], PB + 7.5, P)).join(""), { tone: "faint" })));
  // CPU with its heatsink
  const sock = { x: DNS.x + 26, y: DNS.y + 6, w: 18, d: 18, r: 0.6 };
  let cpu = S(k.slabOf(sock, PB, 1, P, 2, 0.3), { tone: "lo" });
  for (let i = 0; i < 9; i++) cpu += S(k.slabOf({ x: sock.x + 0.6 + i * 2.05, y: sock.y + 0.5, w: 0.9, d: sock.d - 1, r: 0.2 }, PB + 1, 6, P, 1), { tone: "hi", crease: "lo" });
  add(sock.x + 9, sock.y + 9, card("cpu", cpu));
  // RAM sticks
  let ram = "";
  for (let i = 0; i < 6; i++) ram += S(k.slabOf({ x: DNS.x + 50 + i * 3.6, y: DNS.y + 5, w: 1.2, d: 22, r: 0.2 }, PB, 6.5, P, 1), { tone: "mid", crease: "none" });
  add(DNS.x + 59, DNS.y + 16, card("ram", ram));
  // fan wall
  for (let i = 0; i < 5; i++) {
    const f = { x: DNS.x + 4 + i * 15, y: DNS.y + 29, w: 13, d: 4, r: 0.6 };
    let s = S(k.slabOf(f, PB, 7, P, 2, 0.3), { tone: "mid" });
    const cx = f.x + f.w / 2, cz = PB + 3.5, y = f.y + f.d + 0.05;
    s += L(poly(k.circleRing(cx, cz, 3, 20).map(([x, z]) => [x, y, z]), true), { tone: "lo" });
    add(cx, f.y + 2, card("cooling", s));
  }
  // NIC on a riser, its SFP cage pokes through the front
  const nic = { x: DNS.x + 46, y: DNS.y + 36, w: 30, d: 11, r: 0.6 };
  let n = S(k.slabOf({ x: nic.x + 2, y: nic.y + 2, w: 3, d: 7, r: 0.3 }, PB, 4.6, P, 1), { tone: "lo" });
  n += S(k.slabOf(nic, PB + 4.6, 0.8, P, 2, 0.3), { tone: "mid" });
  n += S(k.slabOf({ x: nic.x + 8, y: nic.y + 2.5, w: 7, d: 6, r: 0.4 }, PB + 5.4, 1, P, 2, 0.3), { tone: "hi", crease: "lo" });
  add(nic.x + 15, nic.y + 5, card("nic", n));
  items.sort((a, b) => a.key - b.key);
  let fr = "";
  fr += card("nic", cage(NIC_PORT[0] - 2.6, front(DNS), 4, 5.2, 4.6, 1.4, true, 1.8));
  fr += D([at([DNS.x + 6, front(DNS), 8]), at([DNS.x + 9, front(DNS), 8])], { size: 0.55, tone: "hi" });
  fr += L(Array.from({ length: 6 }, (_, i) => poly([[DNS.x + 16 + i * 3, front(DNS), 3.5], [DNS.x + 16 + i * 3, front(DNS), 8.5]])).join(""), { tone: "faint" });
  return openBox("server", DNS, DNS_H, DNS_FLOOR, 1.6, items.map((i) => i.svg).join(""), fr);
}

// ---------- spool of long-haul fibre ----------
function spool() {
  const [cx, cy] = SPOOL.c;
  const out = [`<path class="iso-halo" d="${k.haloOf({ x: cx - SPOOL.r, y: cy - SPOOL.r, w: SPOOL.r * 2, d: SPOOL.r * 2, r: SPOOL.r }, 0, 4, P)}"/>`];
  out.push(S(k.cylinder(cx, cy, SPOOL.r, 0, 2, P, 64, 0.5), { tone: "mid" }));
  let coil = S(k.cylinder(cx, cy, SPOOL.coil, 2, 14, P, 64), { tone: "hi", crease: "lo" });
  coil += L(Array.from({ length: 12 }, (_, i) => k.sideArc(cx, cy, SPOOL.coil, 3 + i * 1.1, P, 48)).join(""), { tone: "faint" });
  out.push(coil);
  out.push(S(k.cylinder(cx, cy, SPOOL.r, 16, 2, P, 64, 0.6), { tone: "mid" }));
  out.push(L(k.ring(cx, cy, SPOOL.r - 3, 18, P, 64), { tone: "lo" }));
  const holes = Array.from({ length: 6 }, (_, i) => { const a = (i / 6) * Math.PI * 2 + 0.3; return k.ring(cx + Math.cos(a) * 15, cy + Math.sin(a) * 15, 3, 18, P, 18); }).join("");
  out.push(L(holes, { tone: "lo" }));
  out.push(S(k.cylinder(cx, cy, 6, 18, 2.4, P, 32, 0.3), { tone: "mid" }));
  out.push(L(k.ring(cx, cy, 2.4, 20.4, P, 20), { tone: "lo" }));
  out.push(k.faceTextSvg(k.topMatrix([cx - 5.5, cy + 10.5], 18, P, "x"), "80 km", { size: 3.4, tone: "mid" }));
  return card("fiber", out.join(""));
}

// ---------- Internet-exchange switch ----------
function ixSwitch() {
  const out = [`<path class="iso-halo" d="${k.haloOf(SW, 0, SW_H, P)}"/>`];
  out.push(S(k.slabOf(SW, 0, SW_H, P, 3, 0.5), { tone: "mid" }));
  out.push(L(Array.from({ length: 14 }, (_, i) => k.planOutline({ x: SW.x + 6 + i * 3.4, y: SW.y + 5, w: 1.3, d: 14, r: 0.6 }, SW_H, P, 2)).join(""), { tone: "faint" }));
  out.push(D(k.corners(SW, 3).map(([x, y]) => at([x, y, SW_H])), { size: 0.45 }));
  const plate = { x: SW.x + 56, y: SW.y + 5, w: 11, d: 14, r: 1 };
  out.push(S(k.slabOf(plate, SW_H, 0.5, P, 2), { tone: "lo", crease: "none" }));
  for (const x of [SW.x - 3, SW.x + SW.w]) out.push(S(k.slabOf({ x, y: front(SW) - 2, w: 3, d: 2, r: 0.3 }, 1, 7, P, 1), { tone: "lo" }));
  const ports = [];
  for (let row = 0; row < 2; row++) for (let i = 0; i < 12; i++) ports.push(cage(SW.x + 6 + i * 5.4, front(SW), row ? 4.9 : 1.6, 4.2, 2.6, 1.2, (row === 0 && [2, 5, 7].includes(i)) || (row === 1 && [1, 9].includes(i)), 1.6));
  out.push(ports.join(""));
  out.push(D(Array.from({ length: 4 }, (_, i) => at([SW.x + 72 - 6 + (i % 2) * 2, front(SW), 2.5 + Math.floor(i / 2) * 3])), { size: 0.5, tone: "hi" }));
  return card("switch", out.join(""));
}

// ---------- far router ----------
function farRouter() {
  const out = [`<path class="iso-halo" d="${k.haloOf(FR, 0, FR_H, P)}"/>`];
  out.push(S(k.slabOf(FR, 0, FR_H, P, 3, 0.6), { tone: "mid" }));
  out.push(L(Array.from({ length: 12 }, (_, i) => k.planOutline({ x: FR.x + 6 + i * 3.6, y: FR.y + 6, w: 1.4, d: 16, r: 0.7 }, FR_H, P, 2)).join(""), { tone: "faint" }));
  out.push(L(k.lineOnTop([FR.x, FR.y + FR.d - 12], [FR.x + FR.w, FR.y + FR.d - 12], FR_H, P), { tone: "lo" }));
  out.push(D(k.corners(FR, 3).map(([x, y]) => at([x, y, FR_H])), { size: 0.45 }));
  for (const x of [FR.x - 3, FR.x + FR.w]) out.push(S(k.slabOf({ x, y: front(FR) - 2, w: 3, d: 2, r: 0.3 }, 2, 14, P, 1), { tone: "lo" }));
  const cages = [];
  for (let i = 0; i < 4; i++) cages.push(cage(FR.x + 8 + i * 13, front(FR), 6, 10, 7.2, 1.8, i === 0 || i === 3, 3.2));
  out.push(card("fiber", cages.join("")));
  out.push(S(k.slabOf({ x: FR.x + 61, y: front(FR), w: 4, d: 1, r: 0.3 }, 8, 3, P, 1), { tone: "lo" }));
  out.push(D(Array.from({ length: 4 }, (_, i) => at([FR.x + 13 + i * 13, front(FR), 15])), { size: 0.5, tone: "hi" }));
  return card("router", out.join(""));
}

// ---------- pulse paths ----------
const rtTop = (p) => [p[0], front(RT) - 3, RT_FLOOR + 3];
const asicTop = [RT.x + 44, RT.y + 41, RT_FLOOR + 1.4 + 10.6];
const nicChip = [DNS.x + 57.5, DNS.y + 41.5, DNS_FLOOR + 1.2 + 6.4];
const cpuTop = [DNS.x + 35, DNS.y + 15, DNS_FLOOR + 1.2 + 7];
const rev = (a) => [...a].reverse();
const insideOlt = [[...OLT_PORT(0), "hide"], [...OLT_PORT(7), "hide"]];
const toRouter = [...F.home, ...insideOlt, ...F.uplink];
const throughAsic = (inPort, outPort) => [rtTop(inPort), asicTop, rtTop(outPort)];
const spoolTurn = (() => {
  const [cx, cy] = SPOOL.c, z = 18, r = SPOOL.r - 1.5, pts = [];
  for (let a = Math.PI; a <= Math.PI * 3 + OUT_A + 0.001; a += 0.2) pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r, z]);
  return pts;
})();
const longHaul = [...F.longhaul, [...F.longhaul[F.longhaul.length - 1], "hide"], [...spoolTurn[0], "hide"], ...spoolTurn, ...F.ix, [SW.x + 20, SW.y + 22, SW_H], [SW.x + 50, SW.y + 22, SW_H], ...F.far, [FR.x + 20, FR.y + 20, FR_H], [FR.x + 50, FR.y + 20, FR_H], ...F.dc];
const toDns = [...F.dns, nicChip, cpuTop];
const PATHS = {
  s12: [...toRouter, ...throughAsic(RT_PORT(0), RT_PORT(1)), ...toDns, ...rev(toDns), ...rev(throughAsic(RT_PORT(0), RT_PORT(1))), ...rev(F.uplink), [...OLT_PORT(7), "hide"], [...OLT_PORT(0), "hide"], ...rev(F.home)],
  s13: [...toRouter, ...throughAsic(RT_PORT(0), RT_PORT(3)), ...F.longhaul],
  s14: [RT_PORT(3), ...longHaul],
};
const full = [...toRouter, ...throughAsic(RT_PORT(0), RT_PORT(3)), ...longHaul];
const fullBack = rev(full).map((p) => p); // hidden flags stay on the same points
PATHS.s15 = [...full, ...fullBack, ...full, ...fullBack];

const READOUT = {
  s12: "≈ qq ms · aller-retour DNS",
  s13: "≈ µs par routeur",
  s14: "80 km × 5 µs/km ≈ 0,4 ms",
  s15: "2 allers-retours · TCP puis TLS",
};

// ---------- assemble ----------
const fib = Object.fromEntries(Object.entries(F).map(([key, pts]) => [key, fibre(pts)]));
const runs = card("fiber", Object.values(fib).map((f) => f.run).join(""));
const drops = card("fiber", Object.values(fib).map((f) => f.drop).join(""));
// clips on the long runs
const clips = [[-125, 28], [-30, 44], [-10, 10], [92, 20], [112, 30]].map(([x, y]) => S(k.slabOf({ x: x - 1.8, y: y - 1.8, w: 3.6, d: 3.6, r: 0.8 }, 0, 1.3, P, 2), { tone: "lo" })).join("");

const machines = [
  { key: depth(OLT.x + OLT.w, front(OLT)), svg: olt() },
  { key: depth(RT.x + RT.w, front(RT)), svg: router() },
  { key: depth(DNS.x + DNS.w, front(DNS)), svg: resolver() },
  { key: depth(SW.x + SW.w, front(SW)), svg: ixSwitch() },
  { key: depth(SPOOL.c[0] + 18, SPOOL.c[1] + 18), svg: spool() },
  { key: depth(FR.x + FR.w, front(FR)), svg: farRouter() },
].sort((a, b) => a.key - b.key);

J.write({
  en: {"title": "Across the Internet", "readouts": {"s12": "≈ a few ms · DNS round trip", "s13": "≈ µs per router", "s14": "80 km × 5 µs/km ≈ 0.4 ms", "s15": "2 round trips · TCP then TLS"}, "label": "An internet provider's network on a bench. On the left the fibre from the home arrives on the OLT, the optical line terminal. It goes on to an open core router: its routing chip under a heatsink, its fans, its power supplies and eight QSFP cages at the front. One fibre leads to the DNS resolver, an open 1U server with CPU, RAM and network card. Another goes onto an 80 km spool of long-haul fibre, then to the switch of an Internet exchange and a distant router, from which the fibre carries on to the datacenter.", "caption": "A provider's network in miniature. The spool stands for the tens or thousands of kilometres of fibre between two routers: the distance, at about 5 µs per kilometre, makes most of the delay, not the routers themselves."},
  file: "internet",
  fig: "Fig 3",
  title: "À travers Internet",
  label:
    "Un établi de réseau de fournisseur d'accès. À gauche arrive la fibre de la maison, branchée sur l'OLT, l'équipement de terminaison optique. Elle repart vers un routeur de cœur de réseau ouvert : sa puce de routage sous un radiateur, ses ventilateurs, ses alimentations et huit cages QSFP en façade. Une fibre mène au résolveur DNS, un serveur 1U ouvert avec CPU, RAM et carte réseau. Une autre part sur une bobine de 80 km de fibre longue distance, puis vers le switch d'un point d'échange Internet et un routeur lointain, d'où la fibre continue vers le datacenter.",
  caption:
    "Le réseau d'un fournisseur en miniature. La bobine représente les dizaines ou milliers de kilomètres de fibre entre deux routeurs : c'est la distance, à environ 5 µs par kilomètre, qui fait l'essentiel du délai, pas les routeurs eux-mêmes.",
  body: [bench(), runs, clips, ...machines.map((m) => m.svg), drops],
  paths: PATHS,
  readouts: READOUT,
  holds: { s15: 0.6 },
  anchors: {
    fiber: [SPOOL.c[0] - 8, SPOOL.c[1] - 10, 18],
    router: asicTop,
    server: [DNS.x + 6, DNS.y + 44, DNS_H],
    cpu: cpuTop,
    nic: nicChip,
    ram: [DNS.x + 59, DNS.y + 10, DNS_FLOOR + 1.2 + 6.5],
    psu: [RT.x + 80, RT.y + 14, RT_FLOOR + 12],
    cooling: [RT.x + 21, RT.y + 7, RT_FLOOR + 13],
    switch: [SW.x + 30, SW.y + 20, SW_H],
  },
  // s15 lists cpu and nic: the CPUs doing the handshake are the laptop's and the web server's,
  // drawn in figures 1 and 5. Here only the path (routers, fibre) is lit, so the resolver's CPU
  // is not mistaken for one of them.
  extraLive: `
STEPS[3].cards = STEPS[3].cards.filter((c) => c === "router").concat(["fiber"]);
`,
  extraCss: `<style>
.hwf-bay{fill:var(--anatomy-shade-1)}
.hwf-fibre{stroke-width:1px}
</style>`,
});
