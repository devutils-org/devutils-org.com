// Prototype: phase « Sur le portable » (s01–s07) of the devutils hardware journey,
// drawn with the anatomy skill, framed by ./journey.mjs.
import { journey } from "../journey.mjs";

// ---------- world ----------
const BASE = { x: -150, y: -100, w: 300, d: 220, r: 10 };
const TOP = 14; // top of the chassis
const FLOOR = 4; // floor of the open bay
const BAY = { x: -146, y: -96, w: 292, d: 86 }; // cut-away part of the top case
const DECK_Y = BAY.y + BAY.d; // -10: where the keyboard deck starts
const PB = 6.4; // top of the motherboard
const LID = { x: -146, y: -108, w: 292, d: 6, r: 2 };
const LID_Z0 = 6;
const LID_Z1 = 180;
const LID_FACE = LID.y + LID.d; // -102

const J = await journey({
  page: "hardware",
  phase: "client",
  fit: [[BASE.x, BASE.y, 0], [BASE.x + BASE.w, BASE.y, 0], [BASE.x, BASE.y + BASE.d, 0], [BASE.x + BASE.w, BASE.y + BASE.d, 0], [BASE.x, BASE.y + BASE.d, 14], [LID.x, LID.y, LID_Z1], [LID.x + LID.w, LID.y, LID_Z1], [LID.x + LID.w, LID.y + LID.d, LID_Z0]],
  azimuth: 52,
  elevation: 34,
});
const { k, P, at, S, L, D, poly, card, planeOf, flat, centre } = J;
const depth = (x, y) => k.depthOf([x, y, 0], P);

// ---------- parts on the board ----------
const CPU = { x: -74, y: -80, w: 46, d: 42, r: 1.5 };
const DIE = { x: -67, y: -73, w: 32, d: 28, r: 0.6 };
const DIE_Z = PB + 1.4;
const DIE_TOP = DIE_Z + 1.1;
const CORES = [0, 1].flatMap((j) => [0, 1].map((i) => ({ x: -65.5 + i * 9, y: -71 + j * 11.5, w: 8, d: 10.5, r: 0.3 })));
const L3 = { x: -47, y: -71, w: 4.6, d: 22, r: 0.3 };
const GPU = { x: -41.3, y: -71, w: 5, d: 13, r: 0.3 };
const MC = { x: -41.3, y: -56.8, w: 5, d: 7.8, r: 0.3 };
const UNCORE = { x: -65.5, y: -47.6, w: 30, d: 3, r: 0.3 };
const PCH = { x: -20, y: -55, w: 16, d: 12, r: 1 };
const EC = { x: -20, y: -39, w: 10, d: 8, r: 0.6 };
const KBC = { x: -24, y: -28, w: 18, d: 3.6, r: 0.6 }; // keyboard connector
const RIBBON = { x: -21, y: -24.4, w: 12, d: 14.4, r: 0.2 };
const RAM = [-92, -62].map((y) => ({ socket: { x: 30, y, w: 7, d: 26, r: 1 }, module: { x: 36, y: y + 1, w: 64, d: 24, r: 1 } }));
const WIFI = { card: { x: 108, y: -86, w: 22, d: 30, r: 1 }, socket: { x: 105, y: -56, w: 28, d: 5, r: 0.8 }, shield: { x: 110.5, y: -79, w: 17, d: 16, r: 0.6 } };
const UFL = [[113.5, -83], [124.5, -83]];
const SSD = { socket: { x: -86, y: -35, w: 5, d: 16, r: 0.8 }, card: { x: -81, y: -34, w: 48, d: 14, r: 1 } };
const FAN = { c: [-112, -58], plan: { x: -137, y: -86, w: 46, d: 52, r: 6 }, r: 17 };

function trace(points, z = PB) {
  return poly(points.map(([x, y]) => [x, y, z]));
}
function bus(from, to, count, gap, axis, z = PB, dog = null) {
  // parallel straight traces, `axis` = "x" means they run along x and are spread in y
  const out = [];
  for (let i = 0; i < count; i++) {
    const o = i * gap;
    if (axis === "x") out.push(trace([[from[0], from[1] + o], ...(dog ? dog(o) : []), [to[0], to[1] + o]], z));
    else out.push(trace([[from[0] + o, from[1]], ...(dog ? dog(o) : []), [to[0] + o, to[1]]], z));
  }
  return out.join("");
}

function chip(plan, h, z, tone = "mid", pins = 0) {
  const out = [S(k.slabOf(plan, z, h, P, 2, 0.3), { tone, crease: "faint" })];
  out.push(D([at([plan.x + 1.4, plan.y + 1.4, z + h])], { size: 0.4, tone: "lo" }));
  if (pins) {
    const xs = Array.from({ length: pins }, (_, i) => plan.x + ((i + 1) * plan.w) / (pins + 1));
    const ys = Array.from({ length: pins }, (_, i) => plan.y + ((i + 1) * plan.d) / (pins + 1));
    out.push(D([...xs.map((x) => at([x, plan.y + plan.d + 0.7, PB])), ...ys.map((y) => at([plan.x + plan.w + 0.7, y, PB]))], { size: 0.32, tone: "lo" }));
  }
  return out.join("");
}

// ---------- the chassis ----------
function lid() {
  const out = [S(k.slabOf(LID, LID_Z0, LID_Z1 - LID_Z0, P, 4, 0.8), { tone: "mid" })];
  // screen glass and the browser on it, drawn in the plane of the lid front
  const glass = flat(-134, 24, 134, 168, 3);
  const url = flat(-104, 142, 96, 151, 4.5);
  const page = [];
  for (let i = 0; i < 6; i++) page.push(flat(-104, 112 - i * 14, -104 + [150, 174, 120, 170, 90, 140][i], 116 - i * 14, 2));
  out.push(
    `<g transform="${planeOf(LID_FACE)}">`,
    `<g class="hwf-card" data-card="display"><path class="hwf-glass" d="${glass}"/></g>`,
    `<path class="hwf-chrome" d="${flat(-134, 156, 134, 168, 0)}"/>`,
    `<path class="hwf-url" d="${url}"/>`,
    `<text class="hwf-urltext" x="-98" y="-144" font-size="6.4">devutils-org.com</text>`,
    `<rect class="hwf-caret" x="-30" y="-149.4" width="0.9" height="6.4"/>`,
    `<path class="hwf-load" data-part="load" d="M-134 -139.6H-134"/>`,
    `<path class="hwf-page" d="${page.join("")}"/>`,
    `</g>`,
  );
  out.push(L(poly([[-134, LID_FACE, 24], [134, LID_FACE, 24], [134, LID_FACE, 168], [-134, LID_FACE, 168]], true), { tone: "lo" }));
  // webcam in the top bezel
  out.push(D([at([0, LID_FACE, 174])], { size: 0.8, tone: "lo" }));
  out.push(L(poly(k.circleRing(0, 174, 2.2, 16).map(([x, z]) => [x, LID_FACE, z]), true), { tone: "lo" }));
  // Wi-Fi antennas in the top bezel, and their coax down the right bezel (x-ray)
  const ant = [{ x0: 90, x1: 112 }, { x0: 116, x1: 138 }];
  const antennas = ant.map(({ x0, x1 }) => poly([[x0, LID_FACE, 171], [x1, LID_FACE, 171], [x1, LID_FACE, 177], [x0, LID_FACE, 177]], true)).join("");
  const coax = [139.5, 141.5].map((x, i) => poly([[x, LID_FACE, 16], [x, LID_FACE, 168 + i * 0.1], [x, LID_FACE, 170 - i * 0.1], [ant[i].x1 - 4 - i * 0, LID_FACE, 170 - i * 0.1], [ant[i].x1 - 4, LID_FACE, 171]])).join("");
  out.push(card("wifi", L(antennas, { tone: "mid" }) + L(coax, { tone: "lo" }) + D(ant.map(({ x1 }) => at([x1 - 4, LID_FACE, 171])), { size: 0.45 })));
  return out.join("");
}

function hinges() {
  return [-118, 88].map((x) => S(k.slabOf({ x, y: -104, w: 30, d: 5, r: 1.5 }, 2, 12, P, 3), { tone: "lo" })).join("");
}

function tray() {
  const out = [`<path class="iso-halo" d="${k.haloOf(BASE, 0, TOP, P)}"/>`];
  out.push(S(k.slabOf(BASE, 0, TOP, P, 8, 1.2), { tone: "mid" }));
  // the open bay: floor and the two inner walls that face the viewer
  out.push(`<path class="hwf-bay" d="${poly(k.roundedPlan({ ...BAY, r: 0 }, 1).map(([x, y]) => [x, y, FLOOR]), true)}"/>`);
  out.push(`<path class="iso-shade" data-shade="1" d="${poly([[BAY.x, BAY.y, FLOOR], [BAY.x + BAY.w, BAY.y, FLOOR], [BAY.x + BAY.w, BAY.y, TOP], [BAY.x, BAY.y, TOP]], true)}"/>`);
  out.push(`<path class="iso-shade" data-shade="2" d="${poly([[BAY.x, BAY.y, FLOOR], [BAY.x, DECK_Y, FLOOR], [BAY.x, DECK_Y, TOP], [BAY.x, BAY.y, TOP]], true)}"/>`);
  out.push(L(poly([[BAY.x, BAY.y, TOP], [BAY.x + BAY.w, BAY.y, TOP]]) + poly([[BAY.x, BAY.y, TOP], [BAY.x, DECK_Y, TOP]]), { tone: "lo" }));
  out.push(L(poly([[BAY.x, BAY.y, FLOOR], [BAY.x, BAY.y, TOP]]), { tone: "faint" }));
  // rear vents in the back wall, above the fan outlet
  out.push(L(Array.from({ length: 9 }, (_, i) => poly([[-134 + i * 4.2, BAY.y, 6.5], [-134 + i * 4.2, BAY.y, 11.5]])).join(""), { tone: "faint" }));
  return out.join("");
}

function rightRim() {
  // redrawn after the board so that it covers whatever lies behind it
  const rim = { x: BAY.x + BAY.w, y: BASE.y, w: BASE.x + BASE.w - BAY.x - BAY.w, d: DECK_Y - BASE.y, r: 0 };
  const out = [S(k.extrude([[rim.x, rim.y + 6], [rim.x + rim.w, rim.y + 6], [rim.x + rim.w, rim.y + rim.d], [rim.x, rim.y + rim.d]], 0, TOP, P), { tone: "mid", crease: "none" })];
  // USB-C port and LED on the right side
  const side = BASE.x + BASE.w + 0.05;
  const slot = (y0, y1, z0, z1, r) => k.pathOf(k.roundedPlan({ x: y0, y: z0, w: y1 - y0, d: z1 - z0, r }, 4).map(([u, z]) => at([side, u, z])), true);
  out.push(card("usb", L(slot(-56, -44, 5.2, 9.2, 2), { tone: "mid" }) + L(slot(-54.6, -45.4, 6.6, 7.8, 0.6), { tone: "lo" })));
  out.push(L(slot(-36, -24, 5.2, 9.2, 2), { tone: "lo" }));
  out.push(D([at([side, -16, 7.2])], { size: 0.6, tone: "hi" }));
  return out.join("");
}

// ---------- motherboard ----------
function board() {
  const out = [];
  const pcb = { x: -140, y: -94, w: 282, d: 82, r: 3 };
  out.push(S(k.slabOf(pcb, FLOOR + 1, PB - FLOOR - 1, P, 3, 0.4), { tone: "lo", crease: "faint" }));
  // standoff screws
  const screws = [[-134, -88], [136, -88], [-134, -18], [70, -18], [100, -88], [-30, -88]];
  out.push(L(screws.map(([x, y]) => k.ring(x, y, 2.4, PB, P, 16)).join(""), { tone: "lo" }));
  out.push(D(screws.map(([x, y]) => at([x, y, PB])), { size: 0.5 }));

  // traces (drawn first, chips sit on them)
  const traces = [];
  traces.push(card("ram memory-controller", L(bus([CPU.x + CPU.w, -78.5], [RAM[0].socket.x, -78.5], 4, 1.6, "x"), { tone: "faint" })));
  traces.push(card("ram memory-controller", L(bus([CPU.x + CPU.w, -60.5], [RAM[1].socket.x, -60.5], 4, 1.6, "x"), { tone: "faint" })));
  traces.push(card("chipset", L(bus([CPU.x + CPU.w, -51.5], [PCH.x, -51.5], 3, 1.6, "x"), { tone: "faint" }))); // DMI
  traces.push(card("chipset embedded-controller", L(bus([-17, PCH.y + PCH.d], [-17, EC.y], 3, 1.8, "y"), { tone: "faint" }))); // eSPI
  traces.push(card("keyboard embedded-controller", L(bus([-17.5, EC.y + EC.d], [-17.5, KBC.y], 4, 1.6, "y"), { tone: "faint" })));
  traces.push(card("pcie dma", L(bus([PCH.x + PCH.w, -47], [114, WIFI.socket.y + WIFI.socket.d], 2, 1.8, "x", PB, (o) => [[6 + o, -47 + o], [6 + o, -29 + o], [114 + o, -29 + o]]), { tone: "faint" })));
  traces.push(L(bus([-60, CPU.y + CPU.d], [-60, SSD.card.y], 3, 1.8, "y"), { tone: "faint" }));
  out.push(...traces);

  // everything standing on the board, back to front
  const items = [];
  const add = (x, y, svg) => items.push({ key: depth(x, y), svg });

  add(...FAN.c, fan());
  add(CPU.x + CPU.w / 2, CPU.y + CPU.d / 2, cpu());
  for (let i = 0; i < 4; i++) {
    const v = { x: -86, y: -78 + i * 9, w: 6, d: 6, r: 0.8 };
    add(v.x + 3, v.y + 3, card("vrm", S(k.slabOf(v, PB, 4, P, 2, 0.4), { tone: "mid" }) + L(k.planOutline(k.insetPlan(v, 1.4), PB + 4, P, 2), { tone: "faint" })));
    add(-78.6, v.y + 3, S(k.cylinder(-78.6, v.y + 3, 1.3, PB, 2.6, P, 14), { tone: "mid" }) + D([at([-78.6, v.y + 3, PB + 2.6])], { size: 0.3, tone: "lo" }));
  }
  add(PCH.x + 8, PCH.y + 7, card("chipset interrupt-controller", chip(PCH, 1.1, PB, "mid", 0) + S(k.slabOf(k.insetPlan(PCH, 3), PB + 1.1, 0.6, P, 2), { tone: "hi" })));
  add(3, -52, card("clock", S(k.slabOf({ x: 0, y: -53.5, w: 7, d: 3, r: 1.5 }, PB, 1.4, P, 4), { tone: "mid" })));
  add(EC.x + 5, EC.y + 4.5, card("embedded-controller", chip(EC, 1.2, PB, "mid", 5)));
  add(-1, -33, card("firmware-flash", chip({ x: -4, y: -36, w: 6, d: 5, r: 0.5 }, 1.2, PB, "lo", 3)));
  add(KBC.x + 9, KBC.y + 2, card("keyboard", S(k.slabOf(KBC, PB, 1.6, P, 2, 0.3), { tone: "mid" })));
  add(RIBBON.x + 6, RIBBON.y + 3, card("keyboard", S(k.slabOf(RIBBON, PB + 1.6, 0.25, P, 1), { tone: "lo", crease: "none" }) + L(Array.from({ length: 5 }, (_, i) => poly([[RIBBON.x + 2 + i * 2, RIBBON.y, PB + 1.86], [RIBBON.x + 2 + i * 2, RIBBON.y + RIBBON.d, PB + 1.86]])).join(""), { tone: "faint" })));
  RAM.forEach((m, i) => add(m.module.x + 30, m.module.y + 12, card("ram", ram(m, i))));
  add(WIFI.card.x + 11, WIFI.card.y + 15, card("wifi", wifi()));
  add(SSD.card.x + 24, SSD.card.y + 7, card("ssd", ssd()));
  // a few caps scattered where real boards have them
  for (const [x, y] of [[-24, -60], [-6, -58], [24, -40], [26, -46], [-34, -26], [100, -40], [100, -30]]) {
    add(x, y, S(k.slabOf({ x: x - 1, y: y - 0.6, w: 2, d: 1.2, r: 0.2 }, PB, 0.8, P, 1), { tone: "mid", crease: "none" }));
  }
  items.sort((a, b) => a.key - b.key);
  out.push(...items.map((i) => i.svg));

  // antenna coax from the U.FL plugs to the back edge (then under the rim, up the hinge)
  const coax = UFL.map(([x, y], i) => poly([[x, y, PB + 3.6], [x, -90 - i * 1.5, PB + 3.6], [139.5 + i * 2, -90 - i * 1.5, PB + 3.6], [139.5 + i * 2, BAY.y, PB + 3.6]])).join("");
  out.push(card("wifi", L(coax, { tone: "mid" })));
  return out.join("");
}

function fan() {
  const out = [];
  const h = 7;
  out.push(card("cooling", S(k.slabOf(FAN.plan, PB, h, P, 6, 0.6), { tone: "mid" })));
  const [cx, cy] = FAN.c;
  const zt = PB + h;
  out.push(L(k.ring(cx, cy, FAN.r, zt, P, 64), { tone: "lo" }));
  out.push(`<g data-part="fan">${fanBlades(0)}</g>`);
  out.push(S(k.cylinder(cx, cy, 5, zt, 0.8, P, 28), { tone: "mid" }));
  out.push(D([at([cx, cy, zt + 0.8])], { size: 0.5 }));
  // heatsink fins at the outlet, against the back wall
  const fins = { x: FAN.plan.x + 4, y: FAN.plan.y + 1.5, w: FAN.plan.w - 8, d: 5, r: 0.4 };
  out.push(L(Array.from({ length: 14 }, (_, i) => k.lineOnTop([fins.x + 1.5 + i * 2.8, fins.y], [fins.x + 1.5 + i * 2.8, fins.y + fins.d], zt, P)).join("") + k.planOutline(fins, zt, P, 1), { tone: "lo" }));
  out.push(D(k.corners(FAN.plan, 3.5).map(([x, y]) => at([x, y, zt])), { size: 0.45 }));
  return out.join("");
}
function fanBlades(turn) {
  const [cx, cy] = FAN.c;
  const zt = PB + 7;
  const blades = [];
  for (let i = 0; i < 11; i++) {
    const a = turn + (i / 11) * Math.PI * 2;
    const pts = [];
    for (let s = 0; s <= 4; s++) {
      const r = 5.6 + (s / 4) * (FAN.r - 6.4);
      const b = a + (s / 4) * 0.55;
      pts.push([cx + Math.cos(b) * r, cy + Math.sin(b) * r, zt]);
    }
    blades.push(k.pathOf(pts.map(at)));
  }
  return L(blades.join(""), { tone: "faint" });
}

function cpu() {
  const out = [];
  out.push(card("cpu", S(k.slabOf(CPU, PB, 1.4, P, 2, 0.4), { tone: "lo" }) + D(k.corners(CPU, 2.4).map(([x, y]) => at([x, y, PB + 1.4])), { size: 0.35, tone: "lo" })));
  out.push(card("cpu", S(k.slabOf(DIE, DIE_Z, DIE_TOP - DIE_Z, P, 2, 0.3), { tone: "hi", crease: "lo" })));
  const block = (plan, ids, tone = "mid") => card(ids, S(k.slabOf(plan, DIE_TOP, 0.35, P, 1), { tone, crease: "none" }));
  CORES.forEach((c, i) => {
    out.push(block(c, "cpu-core"));
    // L1/L2 strip at the end of each core, and the TLB block beside it
    out.push(block({ x: c.x + 0.6, y: c.y + c.d - 2.6, w: c.w - 3.4, d: 2, r: 0.2 }, "cpu-cache sram", "lo"));
    out.push(block({ x: c.x + c.w - 2.4, y: c.y + c.d - 2.6, w: 1.8, d: 2, r: 0.2 }, "mmu-tlb", "lo"));
  });
  out.push(block(L3, "cpu-cache sram"));
  out.push(L(Array.from({ length: 6 }, (_, i) => k.lineOnTop([L3.x, L3.y + 3 + i * 3.2], [L3.x + L3.w, L3.y + 3 + i * 3.2], DIE_TOP + 0.35, P)).join(""), { tone: "faint" }));
  out.push(block(GPU, "gpu"));
  out.push(block(MC, "memory-controller"));
  out.push(block(UNCORE, "interrupt-controller"));
  return out.join("");
}

function ram({ socket, module }, index) {
  const out = [];
  out.push(S(k.slabOf(socket, PB, 4.4, P, 2, 0.3), { tone: "lo" }));
  for (const y of [socket.y - 2, socket.y + socket.d]) out.push(S(k.slabOf({ x: module.x + module.w - 5, y, w: 4, d: 2, r: 0.4 }, PB, 3.4, P, 2), { tone: "mid" }));
  const z = PB + 3;
  out.push(S(k.slabOf(module, z, 0.9, P, 2, 0.3), { tone: "mid" }));
  for (let i = 0; i < 4; i++) {
    const c = { x: module.x + 3 + i * 15, y: module.y + 4, w: 12, d: 13, r: 0.5 };
    out.push(S(k.slabOf(c, z + 0.9, 1, P, 2, 0.3), { tone: "hi", crease: "lo" }));
  }
  out.push(L(k.lineOnTop([module.x + 3, module.y + 20.5], [module.x + 40, module.y + 20.5], z + 0.9, P), { tone: "faint", free: true }));
  out.push(D([at([module.x + module.w - 3, module.y + 12, z + 0.9])], { size: 0.45, tone: "lo" }));
  return out.join("");
}

function wifi() {
  const out = [];
  const { card: c, socket: s, shield } = WIFI;
  out.push(S(k.slabOf(s, PB, 3, P, 2, 0.3), { tone: "lo" }));
  out.push(S(k.cylinder(c.x + c.w / 2, c.y - 1, 2.2, PB, 2, P, 18), { tone: "mid" }));
  out.push(S(k.slabOf(c, PB + 2, 0.8, P, 2, 0.3), { tone: "mid" }));
  out.push(D([at([c.x + c.w / 2, c.y - 1, PB + 2.8])], { size: 0.5 }));
  out.push(S(k.slabOf(shield, PB + 2.8, 1.2, P, 2, 0.3), { tone: "hi", crease: "lo" }));
  for (const [x, y] of UFL) out.push(S(k.cylinder(x, y, 1.5, PB + 2.8, 0.8, P, 16), { tone: "mid" }));
  return out.join("");
}

function ssd() {
  const out = [];
  const { socket: s, card: c } = SSD;
  out.push(S(k.slabOf(s, PB, 3, P, 2, 0.3), { tone: "lo" }));
  out.push(S(k.slabOf(c, PB + 2, 0.8, P, 2, 0.3), { tone: "mid" }));
  out.push(S(k.slabOf({ x: c.x + 3, y: c.y + 2, w: 9, d: 10, r: 0.5 }, PB + 2.8, 0.9, P, 2), { tone: "mid" }));
  for (let i = 0; i < 2; i++) out.push(S(k.slabOf({ x: c.x + 15 + i * 15, y: c.y + 1.5, w: 13, d: 11, r: 0.5 }, PB + 2.8, 1, P, 2, 0.3), { tone: "hi", crease: "lo" }));
  out.push(S(k.cylinder(c.x + c.w + 2, c.y + c.d / 2, 2.2, PB, 2, P, 18), { tone: "mid" }));
  out.push(D([at([c.x + c.w + 2, c.y + c.d / 2, PB + 2])], { size: 0.5 }));
  return out.join("");
}

// ---------- keyboard deck ----------
const U = 17.6;
const KEYS_X = -132;
const ROW_D = [8, 13.6, 13.6, 13.6, 13.6, 13.6];
const ROWS = [
  Array.from({ length: 14 }, (_, i) => [i === 13 ? "power" : "f" + i, 15 / 14]),
  [...Array.from({ length: 13 }, (_, i) => ["n" + i, 1]), ["bksp", 2]],
  [["tab", 1.5], ...Array.from({ length: 12 }, (_, i) => ["q" + i, 1]), ["bsl", 1.5]],
  [["caps", 1.75], ...Array.from({ length: 11 }, (_, i) => ["a" + i, 1]), ["enter", 2.25]],
  [["shift", 2.25], ...Array.from({ length: 10 }, (_, i) => ["z" + i, 1]), ["rshift", 2.75]],
  [["fn", 1], ["ctrl", 1], ["alt", 1], ["cmd", 1.25], ["space", 5.5], ["rcmd", 1.25], ["ralt", 1], ["left", 1], ["updown", 1], ["right", 1]],
];
let ENTER = null;
function deck() {
  const out = [];
  const ring = [];
  const front = BASE.y + BASE.d;
  ring.push([BASE.x, DECK_Y], [BASE.x + BASE.w, DECK_Y]);
  for (const [cx, a0] of [[BASE.x + BASE.w - BASE.r, 0], [BASE.x + BASE.r, Math.PI / 2]]) {
    for (let s = 0; s <= 8; s++) {
      const a = a0 + (s / 8) * (Math.PI / 2);
      ring.push([cx + Math.cos(a) * BASE.r, front - BASE.r + Math.sin(a) * BASE.r]);
    }
  }
  out.push(S(k.extrude(ring, 0, TOP, P, { bevel: 1.2 }), { tone: "mid" }));
  out.push(L(poly([[BASE.x, DECK_Y, TOP], [BASE.x + BASE.w, DECK_Y, TOP]]), { tone: "mid" }));
  // keyboard well
  const well = { x: KEYS_X - 2, y: -2, w: U * 15 + 4, d: ROW_D.reduce((a, b) => a + b, 0) + 4, r: 2 };
  out.push(card("keyboard", L(k.planOutline(well, TOP, P, 3), { tone: "lo" })));
  let y = 0;
  const keys = [];
  ROWS.forEach((row, r) => {
    let x = KEYS_X;
    for (const [id, w] of row) {
      const plan = { x: x + 0.8, y: y + 0.8, w: w * U - 1.6, d: ROW_D[r] - 1.6, r: 1.2 };
      keys.push({ id, plan });
      x += w * U;
    }
    y += ROW_D[r];
  });
  keys.sort((a, b) => depth(a.plan.x + a.plan.w / 2, a.plan.y + a.plan.d / 2) - depth(b.plan.x + b.plan.w / 2, b.plan.y + b.plan.d / 2));
  for (const { id, plan } of keys) {
    const svg = S(k.slabOf(plan, TOP, 1.6, P, 3, 0.3), { tone: "mid", crease: "faint" });
    if (id === "enter") {
      ENTER = centre(plan, TOP + 1.6);
      out.push(card("keyboard", `<g data-part="enter">${svg}${L(k.planOutline(k.insetPlan(plan, 1.4), TOP + 1.6, P, 3), { tone: "faint" })}</g>`));
    } else out.push(svg);
  }
  // touchpad, speaker grilles, status LEDs
  const pad = { x: -54, y: 88, w: 108, d: 27, r: 3 };
  out.push(L(k.planOutline(pad, TOP, P, 4), { tone: "lo" }));
  out.push(L(k.planOutline(k.insetPlan(pad, 1.2), TOP, P, 4), { tone: "faint" }));
  out.push(D([...Array.from({ length: 12 * 3 }, (_, i) => at([-132 + (i % 12) * 3.6, 92 + Math.floor(i / 12) * 3.6, TOP])), ...Array.from({ length: 12 * 3 }, (_, i) => at([92 + (i % 12) * 3.6, 92 + Math.floor(i / 12) * 3.6, TOP]))], { size: 0.32, tone: "lo" }));
  out.push(D([at([-140, 112, TOP]), at([-135, 112, TOP])], { size: 0.5, tone: "hi" }));
  return out.join("");
}

// ---------- signal paths for each step ----------
const pin = (plan, z) => centre(plan, z);
const coreC = pin(CORES[1], DIE_TOP + 0.35);
const mcC = pin(MC, DIE_TOP + 0.35);
const l3C = pin(L3, DIE_TOP + 0.35);
const uncC = pin(UNCORE, DIE_TOP + 0.35);
const ramC = (i) => pin(RAM[i].module, PB + 4.9);
const PATHS = {
  s01: [ENTER_PLACEHOLDER(), [-15, DECK_Y + 30, TOP], [-15, DECK_Y, TOP], [-15, RIBBON.y + 2, PB + 1.9], [-15, KBC.y + 1.8, PB + 1.6], [-15, EC.y + EC.d, PB], [-15, EC.y + 4.5, PB + 1.2]],
  s02: [[-15, EC.y + 4.5, PB + 1.2], [-15, EC.y, PB], [-15, PCH.y + PCH.d, PB], [-12, PCH.y + 6, PB + 1.7], [PCH.x, -50, PB], [CPU.x + CPU.w, -50, PB], [uncC[0] + 10, uncC[1], uncC[2]], [coreC[0], coreC[1], coreC[2]]],
  s03: [coreC, [CORES[1].x + CORES[1].w - 1.5, CORES[1].y + CORES[1].d - 1.6, DIE_TOP + 0.35], [CORES[0].x + 4, CORES[0].y + 5, DIE_TOP + 0.35], [CORES[2].x + 4, CORES[2].y + 5, DIE_TOP + 0.35], [CORES[3].x + 4, CORES[3].y + 5, DIE_TOP + 0.35], coreC],
  s04: [coreC, l3C, mcC, [CPU.x + CPU.w, -77, PB], [RAM[0].socket.x, -77, PB], ramC(0), [RAM[0].socket.x, -77, PB], [CPU.x + CPU.w, -77, PB], mcC, l3C, coreC],
  s05: [coreC, l3C, mcC, [CPU.x + CPU.w, -59, PB], [RAM[1].socket.x, -59, PB], ramC(1)],
  s06: [ramC(1), [RAM[1].socket.x, -59, PB], [CPU.x + CPU.w, -59, PB], mcC, uncC, [CPU.x + CPU.w, -50, PB], [PCH.x, -50, PB], [PCH.x + PCH.w, -47, PB], [6, -47, PB], [6, -29, PB], [114, -29, PB], [114, WIFI.socket.y + WIFI.socket.d, PB], [119, WIFI.shield.y + 8, PB + 4]],
  s07: [[119, WIFI.shield.y + 8, PB + 4], [UFL[1][0], UFL[1][1], PB + 3.6], [UFL[1][0], -91.5, PB + 3.6], [141.5, -91.5, PB + 3.6], [141.5, BAY.y, PB + 3.6, "hide"], [141.5, LID_FACE, 24, "show"], [141.5, LID_FACE, 170], [134, LID_FACE, 170], [134, LID_FACE, 171]],
};
function ENTER_PLACEHOLDER() { return null; }

const READOUT = {
  s01: "≈ ms · balayage + anti-rebond",
  s02: "≈ µs · interruption",
  s03: "≈ µs · adresses via MMU/TLB",
  s04: "L1 ≈ 1 ns · DRAM ≈ 80 ns",
  s05: "≈ µs de calcul",
  s06: "≈ µs · DMA par PCIe",
  s07: "≈ 50 µs – qq ms · radio",
};

// ---------- assemble ----------
const deckSvg = deck(); // sets ENTER
PATHS.s01[0] = ENTER;
const ANT = at([127, LID_FACE, 176]);
const die = (p) => [p.x + p.w / 2, p.y + p.d / 2, DIE_TOP + 0.35];

J.write({
  en: {"title": "On the laptop", "readouts": {"s01": "≈ ms · scan + debounce", "s02": "≈ µs · interrupt", "s03": "≈ µs · addresses via MMU/TLB", "s04": "L1 ≈ 1 ns · DRAM ≈ 80 ns", "s05": "≈ µs of computing", "s06": "≈ µs · DMA over PCIe", "s07": "≈ 50 µs – a few ms · radio"}, "label": "An open laptop, the top case cut away at the back to show the motherboard: fan, processor and its die with cores and cache, chipset, embedded controller, two RAM modules, a Wi-Fi card wired by two cables to the antennas at the top of the screen, SSD. At the front, the keyboard; the screen shows a browser. Each step lights the parts at work, with their names, and runs the signal between them.", "caption": "A laptop whose top case is cut away at the back to show the motherboard. The Enter key goes to the embedded controller, which tells the chipset and then the CPU; the CPU builds the request in RAM, the Wi-Fi chip fetches it by DMA and sends it out through its two antennas, at the top of the screen."},
  file: "laptop",
  fig: "Fig 1",
  title: "Sur le portable",
  label:
    "Un ordinateur portable ouvert, le capot coupé à l'arrière pour montrer la carte mère : ventilateur, processeur et sa puce avec ses cœurs et son cache, chipset, contrôleur embarqué, deux barrettes de RAM, carte Wi-Fi reliée par deux câbles aux antennes du haut de l'écran, SSD. À l'avant, le clavier ; l'écran affiche un navigateur. Chaque étape allume les composants qui travaillent, avec leur nom, et fait courir le signal entre eux.",
  caption:
    "Un portable dont le capot est coupé à l'arrière pour montrer la carte mère. La touche Entrée part au contrôleur embarqué, qui prévient le chipset puis le CPU ; le CPU prépare la requête en RAM, la puce Wi-Fi la récupère par DMA et l'envoie par ses deux antennes, en haut de l'écran.",
  body: [
    lid(),
    hinges(),
    tray(),
    board(),
    rightRim(),
    deckSvg,
    `<g data-part="waves" style="opacity:0">${[0, 1, 2].map(() => `<ellipse class="hwf-wave" cx="0" cy="0" rx="1" ry="1"/>`).join("")}</g>`,
  ],
  paths: PATHS,
  readouts: READOUT,
  holds: { s07: 3.2 },
  anchors: {
    keyboard: [ENTER[0], ENTER[1], ENTER[2]],
    "embedded-controller": [EC.x + 5, EC.y + 4, PB + 1.2],
    chipset: [PCH.x + 8, PCH.y + 6, PB + 1.7],
    "interrupt-controller": die(UNCORE),
    cpu: [CPU.x + 4, CPU.y + CPU.d - 3, PB + 1.4],
    "cpu-core": die(CORES[0]),
    "mmu-tlb": die({ x: CORES[1].x + CORES[1].w - 2.4, y: CORES[1].y + CORES[1].d - 2.6, w: 1.8, d: 2 }),
    "cpu-cache": die(L3),
    sram: [L3.x + L3.w / 2, L3.y + 4, DIE_TOP + 0.35],
    "memory-controller": die(MC),
    gpu: die(GPU),
    ram: [RAM[0].module.x + 32, RAM[0].module.y + 12, PB + 4.9],
    wifi: [WIFI.shield.x + 8, WIFI.shield.y + 8, PB + 4],
    pcie: [60, -29, PB],
    dma: [100, -29, PB],
    usb: [BASE.x + BASE.w, -50, 7.2],
    ssd: [SSD.card.x + 24, SSD.card.y + 7, PB + 3.8],
    "firmware-flash": [-1, -33.5, PB + 1.2],
    vrm: [-83, -60, PB + 4],
    clock: [3.5, -52, PB + 1.4],
    cooling: [FAN.c[0], FAN.c[1], PB + 7],
    display: [-60, LID_FACE, 60],
  },
  extraLive: `
const ANT = ${JSON.stringify(ANT)};
const FAN = ${JSON.stringify(FAN)}, FAN_Z = ${PB + 7};
const waves = svg.querySelector('[data-part="waves"]');
const waveEls = [...waves.children];
const enter = svg.querySelector('[data-part="enter"]');
const fanEl = svg.querySelector('[data-part="fan"]');
const load = svg.querySelector('[data-part="load"]');
const down = axisVector(P, [0, 0, -1]);
let spin = 0;
function phaseShow(index) {
  load.setAttribute("d", "M-134 -139.6H" + (-134 + 268 * ((index + 1) / 31)).toFixed(1));
}
function phaseFrame({ index, d, total, speed, dt, calm, after }) {
  const press = index === 0 && !calm ? Math.max(0, 1 - Math.abs(d - 6) / 18) : 0;
  enter.setAttribute("transform", "translate(" + (down[0] * press * 1.2).toFixed(2) + " " + (down[1] * press * 1.2).toFixed(2) + ")");
  waves.style.opacity = index === 6 && (after >= 0 || calm) ? "1" : "0";
  if (index === 6) waveEls.forEach((el, i) => {
    const env = calm ? 1 : Math.min(1, after / 0.25, Math.max(0, (3.2 - after) / 0.6));
    const t = calm ? 0.35 + i * 0.25 : ((after * 0.9 + i / 3) % 1 + 1) % 1;
    el.setAttribute("cx", ANT[0]); el.setAttribute("cy", ANT[1]);
    el.setAttribute("rx", (8 + t * 120).toFixed(1)); el.setAttribute("ry", (5 + t * 70).toFixed(1));
    el.style.opacity = ((1 - t) * 0.9 * Math.max(0, env)).toFixed(2);
  });
  if (!calm) { spin += dt * 2.2; fanEl.innerHTML = blades(spin); }
}
function blades(turn) {
  const [cx, cy] = FAN.c; let out = "";
  for (let i = 0; i < 11; i++) {
    const a = turn + (i / 11) * Math.PI * 2; const pts = [];
    for (let s = 0; s <= 4; s++) { const r = 5.6 + (s / 4) * (FAN.r - 6.4); const b = a + (s / 4) * 0.55; pts.push(iso([cx + Math.cos(b) * r, cy + Math.sin(b) * r, FAN_Z], P)); }
    out += pathOf(pts);
  }
  return '<path class="iso-line" data-tone="faint" d="' + out + '"/>';
}
`,
  extraCss: `<style>
.hwf-bay{fill:var(--anatomy-shade-1)}
.hwf-glass{fill:var(--anatomy-shade-0)}
.hwf-chrome{fill:var(--anatomy-shade-2)}
.hwf-url{fill:var(--anatomy-shade-3);stroke:var(--anatomy-lo);stroke-width:.6px}
.hwf-urltext{fill:var(--anatomy-hi);font-family:var(--anatomy-mono)}
.hwf-caret{fill:var(--anatomy-lit);animation:hwf-blink 1.06s steps(1,end) infinite}
.hwf-load{fill:none;stroke:var(--anatomy-lit);stroke-width:1.2px;stroke-linecap:round}
.hwf-page{fill:var(--anatomy-shade-2)}
.hwf-wave{fill:none;stroke:var(--anatomy-lit);stroke-width:.8px}
@keyframes hwf-blink{50%{opacity:0}}
@media (prefers-reduced-motion:reduce){.hwf-caret{animation:none}}
</style>`,
});
