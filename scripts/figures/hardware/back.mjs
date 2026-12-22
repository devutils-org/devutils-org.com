// Prototype: phase « Le retour et l'affichage » (s26–s31) of the devutils hardware journey,
// the same laptop as ../laptop (same camera), plus the internet box beside it and a cut in the palm rest.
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

// the internet box on the desk to the right of the laptop, and the fibre wall outlet behind it
const BOX = { x: 166, y: -114, w: 92, d: 62, r: 5 };
const BOX_H = 26;
const AP = [[173, -108], [251, -108]]; // antenna hinges
const AP_TOP = 104;
const PTO = { x: 268, y: -168, w: 24, d: 6, r: 1.5 };
const PTO_H = 34;
const POCKET = { x: -146, y: 84, w: 86, d: 24 }; // cut in the palm rest: battery
const BATTERY = { x: -142, y: 87, w: 74, d: 18, r: 1.5 };
const PMIC = { x: -128, y: -31, w: 8, d: 7, r: 0.6 };
const EDP = { x: -16, y: -93, w: 14, d: 3.4, r: 0.6 };

const J = await journey({
  page: "hardware",
  phase: "back",
  fit: [[BOX.x + BOX.w, BOX.y, 0], [BOX.x + BOX.w, BOX.y + BOX.d, 0], [AP[1][0], AP[1][1], AP_TOP], [PTO.x + PTO.w, PTO.y, PTO_H], [PTO.x, PTO.y, PTO_H], [BASE.x, BASE.y, 0], [BASE.x + BASE.w, BASE.y, 0], [BASE.x, BASE.y + BASE.d, 0], [BASE.x + BASE.w, BASE.y + BASE.d, 0], [BASE.x, BASE.y + BASE.d, 14], [LID.x, LID.y, LID_Z1], [LID.x + LID.w, LID.y, LID_Z1], [LID.x + LID.w, LID.y + LID.d, LID_Z0]],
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
  const blocks = [flat(-104, 92, 30, 132, 2), flat(42, 124, 112, 132, 1.5), flat(42, 112, 100, 116, 1), flat(42, 104, 108, 108, 1), flat(42, 96, 90, 100, 1)];
  for (let i = 0; i < 5; i++) blocks.push(flat(-104, 78 - i * 10, -104 + [200, 180, 214, 150, 190][i], 82 - i * 10, 1));
  blocks.push(flat(-104, 30, -40, 40, 2), flat(-30, 30, 34, 40, 2));
  const page = blocks;
  out.push(
    `<g transform="${planeOf(LID_FACE)}">`,
    `<g class="hwf-card" data-card="display"><path class="hwf-glass" d="${glass}"/></g>`,
    `<path class="hwf-chrome" d="${flat(-134, 156, 134, 168, 0)}"/>`,
    `<path class="hwf-url" d="${url}"/>`,
    `<text class="hwf-urltext" x="-98" y="-144" font-size="6.4">devutils-org.com</text>`,
    `<rect class="hwf-caret" x="-30" y="-149.4" width="0.9" height="6.4"/>`,
    `<path class="hwf-load" data-part="load" d="M-134 -153.6H-134"/>`,
    `<g data-part="page" data-stage="0"><path class="hwf-layout" d="${page.join("")}"/><path class="hwf-paint" d="${page.join("")}"/><path class="hwf-paint-hero" d="${page[0]}"/></g>`,
    `<rect class="hwf-scan" data-part="scan" x="-134" y="-168" width="268" height="5" style="opacity:0"/>`,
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
  // eDP connector and flat cable to the panel (it leaves under the back wall, up the hinge)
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
  add(EDP.x + 7, EDP.y + 2, card("display", S(k.slabOf(EDP, PB, 1.8, P, 2, 0.3), { tone: "mid" }) + S(k.slabOf({ x: EDP.x + 1.5, y: BAY.y + 0.2, w: EDP.w - 3, d: EDP.y - BAY.y - 0.2, r: 0.2 }, PB + 1.8, 0.25, P, 1), { tone: "lo", crease: "none" })));
  add(PMIC.x + 4, PMIC.y + 3, card("battery-pmic", chip(PMIC, 1.1, PB, "mid", 4)));
  for (let i = 0; i < 2; i++) add(-116 + i * 8, -28, card("battery-pmic", S(k.slabOf({ x: -118 + i * 8, y: -31, w: 6, d: 6, r: 0.8 }, PB, 3.4, P, 2, 0.4), { tone: "mid" })));
  add(-101, -27, S(k.slabOf({ x: -104, y: -31, w: 6, d: 8, r: 0.6 }, PB, 2.6, P, 2, 0.3), { tone: "lo" }) + L(Array.from({ length: 3 }, (_, i) => k.lineOnTop([-103, -29.5 + i * 2.5], [-99, -29.5 + i * 2.5], PB + 2.6, P)).join(""), { tone: "faint" })); // battery connector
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
  out.push(card("cpu soc", S(k.slabOf(CPU, PB, 1.4, P, 2, 0.4), { tone: "lo" }) + D(k.corners(CPU, 2.4).map(([x, y]) => at([x, y, PB + 1.4])), { size: 0.35, tone: "lo" })));
  out.push(card("cpu soc", S(k.slabOf(DIE, DIE_Z, DIE_TOP - DIE_Z, P, 2, 0.3), { tone: "hi", crease: "lo" })));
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
  out.push(L(Array.from({ length: 4 }, (_, i) => k.lineOnTop([GPU.x, GPU.y + 2.6 * (i + 1)], [GPU.x + GPU.w, GPU.y + 2.6 * (i + 1)], DIE_TOP + 0.35, P)).join(""), { tone: "faint" }));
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
  out.push(D([...Array.from({ length: 12 * 3 }, (_, i) => at([92 + (i % 12) * 3.6, 92 + Math.floor(i / 12) * 3.6, TOP]))], { size: 0.32, tone: "lo" }));
  out.push(D([at([-140, 112, TOP]), at([-135, 112, TOP])], { size: 0.5, tone: "hi" }));
  return out.join("");
}

// ---------- the battery, seen through a cut in the palm rest ----------
function pocket() {
  const out = [];
  const { x, y, w, d } = POCKET;
  const X1 = x + w, Y1 = y + d;
  out.push(`<path class="hwf-bay" d="${poly([[x, y, FLOOR], [X1, y, FLOOR], [X1, Y1, FLOOR], [x, Y1, FLOOR]], true)}"/>`);
  out.push(`<path class="iso-shade" data-shade="1" d="${poly([[x, y, FLOOR], [X1, y, FLOOR], [X1, y, TOP], [x, y, TOP]], true)}"/>`);
  out.push(`<path class="iso-shade" data-shade="2" d="${poly([[x, y, FLOOR], [x, Y1, FLOOR], [x, Y1, TOP], [x, y, TOP]], true)}"/>`);
  out.push(L(poly([[x, y, FLOOR], [x, y, TOP]]), { tone: "faint" }));
  // battery pack: three cells under one wrap, its management board at the right end
  const bat = [];
  bat.push(S(k.slabOf(BATTERY, FLOOR, 6, P, 3, 0.5), { tone: "mid" }));
  bat.push(L([1, 2].map((i) => k.lineOnTop([BATTERY.x + (i * (BATTERY.w - 12)) / 3, BATTERY.y], [BATTERY.x + (i * (BATTERY.w - 12)) / 3, BATTERY.y + BATTERY.d], FLOOR + 6, P)).join(""), { tone: "lo" }));
  const label = { x: BATTERY.x + 4, y: BATTERY.y + 4, w: 22, d: 10, r: 0.8 };
  bat.push(L(k.planOutline(label, FLOOR + 6, P, 2), { tone: "lo" }));
  bat.push(L([0, 1, 2].map((i) => k.lineOnTop([label.x + 2, label.y + 2.5 + i * 2.5], [label.x + 14 - i * 3, label.y + 2.5 + i * 2.5], FLOOR + 6, P)).join(""), { tone: "faint", free: true }));
  const bms = { x: BATTERY.x + BATTERY.w - 11, y: BATTERY.y + 1.5, w: 10, d: 15, r: 0.6 };
  bat.push(S(k.slabOf(bms, FLOOR + 6, 0.6, P, 2), { tone: "lo", crease: "none" }));
  bat.push(chip({ x: bms.x + 2.5, y: bms.y + 4, w: 5, d: 5, r: 0.4 }, 0.8, FLOOR + 6.6, "mid"));
  out.push(card("battery-pmic", bat.join("")));
  // the palm rest in front of and right of the cut hides the near walls
  out.push(`<path class="iso-top" d="${poly([[X1, y, FLOOR], [X1, Y1, FLOOR], [X1, Y1, TOP], [X1, y, TOP]], true)}"/>`);
  out.push(`<path class="iso-top" d="${poly([[x, Y1, FLOOR], [X1, Y1, FLOOR], [X1, Y1, TOP], [x, Y1, TOP]], true)}"/>`);
  out.push(L(poly([[x, y, TOP], [X1, y, TOP], [X1, Y1, TOP], [x, Y1, TOP]], true), { tone: "lo" }));
  return out.join("");
}

// ---------- the internet box beside the laptop ----------
const FIBER = [[280, PTO.y + PTO.d, 14], [280, PTO.y + PTO.d + 6, 1.2], [262, BOX.y - 14, 1.2], [243, BOX.y - 10, 1.2], [243, BOX.y - 7, 4], [243, BOX.y - 4, 8]];
function outlet() {
  const out = [];
  const f = [];
  f.push(S(k.slabOf(PTO, 0, PTO_H, P, 3, 0.6), { tone: "lo" }));
  const face = PTO.y + PTO.d + 0.05;
  f.push(L(poly([[PTO.x + 6, face, 10], [PTO.x + 16, face, 10], [PTO.x + 16, face, 18], [PTO.x + 6, face, 18]], true), { tone: "mid" }));
  f.push(D([at([PTO.x + 3, face, PTO_H - 4]), at([PTO.x + PTO.w - 3, face, PTO_H - 4])], { size: 0.45 }));
  f.push(L(poly(FIBER), { tone: "mid" }));
  f.push(S(k.slabOf({ x: 240, y: BOX.y - 4, w: 6, d: 4, r: 0.6 }, 5, 6, P, 2, 0.3), { tone: "mid" }));
  out.push(card("fiber", f.join("")));
  return out.join("");
}
function box() {
  const out = [`<path class="iso-halo" d="${k.haloOf(BOX, 0, BOX_H, P)}"/>`];
  const antenna = ([x, y]) =>
    S(k.slabOf({ x: x - 3.5, y: y - 3.5, w: 7, d: 7, r: 1.4 }, BOX_H, 5, P, 3), { tone: "mid" }) +
    S(k.cylinder(x, y, 2, BOX_H + 5, AP_TOP - BOX_H - 7, P, 16), { tone: "mid", crease: "none" }) +
    S(k.cylinder(x, y, 2.5, AP_TOP - 2, 2, P, 16), { tone: "mid" }) +
    L([BOX_H + 18, AP_TOP - 14].map((z) => k.sideArc(x, y, 2, z, P, 10)).join(""), { tone: "lo" });
  const body = [];
  body.push(S(k.slabOf(BOX, 0, BOX_H, P, 6, 1), { tone: "mid", inner: L(k.sideSeam(BOX, 6, P, 6), { tone: "lo" }) }));
  body.push(L(k.planOutline(k.insetPlan(BOX, 3), BOX_H, P, 4), { tone: "faint" }));
  // vent slots on the top, left half
  body.push(L(Array.from({ length: 8 }, (_, i) => k.planOutline({ x: BOX.x + 8 + i * 3.6, y: BOX.y + 16, w: 1.6, d: 32, r: 0.8 }, BOX_H, P, 2)).join(""), { tone: "lo" }));
  // status LEDs on the front
  const front = BOX.y + BOX.d + 0.05;
  body.push(D([0, 1, 2, 3].map((i) => at([BOX.x + 10 + i * 6, front, 14])), { size: 0.6, tone: "hi" }));
  body.push(L(poly([[BOX.x + 44, front, 11], [BOX.x + 76, front, 11], [BOX.x + 76, front, 17], [BOX.x + 44, front, 17]], true), { tone: "lo" }));
  out.push(card("internet-box", body.join("")));
  out.push(card("access-point", antenna(AP[0])));
  out.push(card("access-point", antenna(AP[1])));
  // the routing SoC under its heatsink grille
  const hs = { x: 205, y: -102, w: 34, d: 30, r: 1.5 };
  out.push(card("router", S(k.slabOf(hs, BOX_H, 3, P, 3, 0.5), { tone: "mid" }) + L(Array.from({ length: 10 }, (_, i) => k.lineOnTop([hs.x + 3.5 + i * 3, hs.y + 2], [hs.x + 3 + i * 3, hs.y + hs.d - 2], BOX_H + 3, P)).join(""), { tone: "lo" }) + D(k.corners(hs, 1.4).map(([x, y]) => at([x, y, BOX_H + 3])), { size: 0.4 })));
  return out.join("");
}

// ---------- signal paths for each step ----------
const pin = (plan, z) => centre(plan, z);
const dz = DIE_TOP + 0.35;
const coreC = pin(CORES[1], dz);
const mcC = pin(MC, dz);
const l3C = pin(L3, dz);
const uncC = pin(UNCORE, dz);
const gpuC = pin(GPU, dz);
const ramC = (i) => pin(RAM[i].module, PB + 4.9);
const EDGE = CPU.x + CPU.w;
const toRam1 = [mcC, [EDGE, -59, PB], [RAM[1].socket.x, -59, PB], ramC(1)];
const fromRam1 = [...toRam1].reverse();
const PATHS = {
  s26: [...FIBER, [243, BOX.y - 4, 8, "hide"], [222, -87, BOX_H + 3], [AP[0][0], AP[0][1], BOX_H + 5], [AP[0][0], AP[0][1], AP_TOP], [134, LID_FACE, 176], [134, LID_FACE, 171]],
  s27: [[134, LID_FACE, 171], [141.5, LID_FACE, 170], [141.5, LID_FACE, 24], [141.5, BAY.y, PB + 3.6, "hide"], [141.5, -91.5, PB + 3.6], [UFL[1][0], -91.5, PB + 3.6], [UFL[1][0], UFL[1][1], PB + 3.6], [119, WIFI.shield.y + 8, PB + 4], [114, WIFI.socket.y + WIFI.socket.d, PB], [114, -29, PB], [6, -29, PB], [6, -47, PB], [PCH.x + PCH.w, -47, PB], [PCH.x, -50, PB], [EDGE, -50, PB], ...toRam1, ...fromRam1, uncC, coreC],
  s28: [coreC, l3C, mcC, [EDGE, -77, PB], [RAM[0].socket.x, -77, PB], ramC(0), [RAM[0].socket.x, -77, PB], [EDGE, -77, PB], mcC, l3C, pin(CORES[0], dz), pin(CORES[2], dz), pin(CORES[3], dz), coreC],
  s29: [gpuC, ...toRam1, ...fromRam1, gpuC],
  s30: [ramC(1), ...fromRam1, gpuC, [gpuC[0], CPU.y + 3, dz], [-36, CPU.y, PB], [-36, -84, PB], [-12, -84, PB], [-12, EDP.y + EDP.d, PB + 1.8], [-12, BAY.y, PB + 2, "hide"], [-12, LID_FACE, 24], [0, LID_FACE, 80]],
  s31: [[BATTERY.x + 40, BATTERY.y + 9, FLOOR + 6], [BATTERY.x + 40, BATTERY.y + 9, FLOOR + 6, "hide"], [PMIC.x + 4, PMIC.y + 3.5, PB + 1.1], [-112, -28, PB + 3.4], [-89, -28, PB], [-89, -48, PB], [-83, -49, PB + 4], [-83, -76, PB + 4], [-74, -60, PB + 1.4], coreC, [EDGE, -52.8, PB], [0, -52.8, PB], [3.5, -52, PB + 1.4]],
};
const READOUT = {
  s26: "≈ ms · même chemin qu'à l'aller",
  s27: "≈ µs par paquet · DMA puis IRQ",
  s28: "≈ ms à centaines de ms",
  s29: "≈ ms par image",
  s30: "16,7 ms par image à 60 Hz",
  s31: "32 kHz → GHz · en continu",
};

// ---------- assemble ----------
const deckSvg = deck();
const AP_SCREEN = at([AP[0][0], AP[0][1], AP_TOP]);
const die = (p) => [p.x + p.w / 2, p.y + p.d / 2, dz];

J.write({
  en: {"title": "The way back and the display", "readouts": {"s26": "≈ ms · same path as on the way out", "s27": "≈ µs per packet · DMA then IRQ", "s28": "≈ ms to hundreds of ms", "s29": "≈ ms per frame", "s30": "16.7 ms per frame at 60 Hz", "s31": "32 kHz → GHz · all the time"}, "label": "The same laptop as in figure 1, beside the internet box and its fibre outlet. The answer comes in by the fibre, crosses the box and leaves by radio from its antennas to the laptop's; the Wi-Fi chip writes it to RAM, the CPU handles it, the GPU draws the page and the screen shows it. A cut in the palm rest shows the battery.", "caption": "The way back: the fibre, the box and its Wi-Fi access point, then the laptop. The Wi-Fi chip writes the packets to RAM by DMA and raises an interrupt; the CPU decrypts and lays out the page, the GPU fills the image in memory and the display controller sends it to the panel over the eDP cable. All along, the crystal, the battery, the voltage regulators and the fan keep the machine running."},
  file: "back",
  fig: "Fig 6",
  title: "Le retour et l'affichage",
  label:
    "Le même portable que dans la figure 1, posé à côté de la box internet et de sa prise fibre. La réponse arrive par la fibre, traverse la box et repart en radio par ses antennes vers celles du portable ; la puce Wi-Fi l'écrit en RAM, le CPU la traite, le GPU dessine la page et l'écran l'affiche. Une découpe dans le repose-poignets montre la batterie.",
  caption:
    "Le retour : la fibre, la box et son point d'accès Wi-Fi, puis le portable. La puce Wi-Fi écrit les paquets en RAM par DMA et lève une interruption ; le CPU déchiffre et met en page, le GPU remplit l'image en mémoire et le contrôleur d'affichage l'envoie à la dalle par le câble eDP. Pendant tout ce temps, le quartz, la batterie, les régulateurs et le ventilateur font tourner la machine.",
  body: [outlet(), lid(), hinges(), tray(), board(), rightRim(), box(), deckSvg, pocket(), `<g data-part="waves" style="opacity:0">${[0, 1, 2].map(() => `<ellipse class="hwf-wave" cx="0" cy="0" rx="1" ry="1"/>`).join("")}</g>`],
  paths: PATHS,
  readouts: READOUT,
  holds: { s26: 1.6, s30: 3.2 },
  anchors: {
    router: [222, -87, BOX_H + 3],
    "internet-box": [BOX.x + 20, BOX.y + BOX.d - 8, BOX_H],
    "access-point": [AP[1][0], AP[1][1], AP_TOP],
    fiber: [271, -148, 1.2],
    wifi: [WIFI.shield.x + 8, WIFI.shield.y + 8, PB + 4],
    dma: [60, -29, PB],
    pcie: [90, -29, PB],
    ram: [RAM[0].module.x + 32, RAM[0].module.y + 12, PB + 4.9],
    "memory-controller": die(MC),
    "interrupt-controller": die(UNCORE),
    cpu: [CPU.x + 4, CPU.y + CPU.d - 3, PB + 1.4],
    soc: [CPU.x + CPU.w - 3, CPU.y + 3, PB + 1.4],
    "cpu-core": die(CORES[0]),
    "cpu-cache": die(L3),
    sram: [L3.x + L3.w / 2, L3.y + 4, dz],
    "mmu-tlb": die({ x: CORES[1].x + CORES[1].w - 2.4, y: CORES[1].y + CORES[1].d - 2.6, w: 1.8, d: 2 }),
    gpu: die(GPU),
    display: [-60, LID_FACE, 60],
    clock: [3.5, -52, PB + 1.4],
    "battery-pmic": [BATTERY.x + 40, BATTERY.y + 9, FLOOR + 6],
    vrm: [-83, -60, PB + 4],
    cooling: [FAN.c[0], FAN.c[1], PB + 7],
    chipset: [PCH.x + 8, PCH.y + 6, PB + 1.7],
    "embedded-controller": [EC.x + 5, EC.y + 4, PB + 1.2],
    ssd: [SSD.card.x + 24, SSD.card.y + 7, PB + 3.8],
    "firmware-flash": [-1, -33.5, PB + 1.2],
    usb: [BASE.x + BASE.w, -50, 7.2],
    keyboard: ENTER,
  },
  extraLive: `
const AP_SCREEN = ${JSON.stringify(AP_SCREEN)};
const FAN = ${JSON.stringify(FAN)}, FAN_Z = ${PB + 7};
const waves = svg.querySelector('[data-part="waves"]');
const waveEls = [...waves.children];
const fanEl = svg.querySelector('[data-part="fan"]');
const load = svg.querySelector('[data-part="load"]');
const page = svg.querySelector('[data-part="page"]');
const scan = svg.querySelector('[data-part="scan"]');
let spin = 0, wclock = 0;
function phaseShow(index, step) {
  load.setAttribute("d", "M-134 -153.6H" + (-134 + 268 * (step.n / 31)).toFixed(1));
  page.dataset.stage = index < 2 ? "0" : index < 4 ? "1" : "2";
  scan.style.opacity = "0";
}
function phaseFrame({ index, dt, calm, after }) {
  // s26: the access point of the box sends the answer by radio
  waves.style.opacity = index === 0 ? "1" : "0";
  if (index === 0) {
    wclock += calm ? 0 : dt;
    waveEls.forEach((el, i) => {
      const t = calm ? 0.3 + i * 0.25 : (wclock * 0.7 + i / 3) % 1;
      el.setAttribute("cx", AP_SCREEN[0]); el.setAttribute("cy", AP_SCREEN[1]);
      el.setAttribute("rx", (6 + t * 110).toFixed(1)); el.setAttribute("ry", (4 + t * 64).toFixed(1));
      el.style.opacity = ((1 - t) * 0.8).toFixed(2);
    });
  }
  // s30: the panel is refreshed line by line, top to bottom (slowed down here: 1 sweep = 1.2 s, really 16.7 ms)
  if (index === 4) {
    const t = calm ? 0.5 : ((after + 10) / 1.2) % 1;
    scan.setAttribute("y", (-168 + t * 140).toFixed(1));
    scan.style.opacity = calm ? "0" : "0.55";
  }
  if (!calm) { spin += dt * (index === 5 ? 5 : 2.2); fanEl.innerHTML = blades(spin); }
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
.hwf-layout{fill:none;stroke:var(--anatomy-faint);stroke-width:.5px;opacity:0;transition:opacity .5s var(--anatomy-ease)}
.hwf-paint,.hwf-paint-hero{opacity:0;transition:opacity .6s var(--anatomy-ease)}
.hwf-paint{fill:var(--anatomy-lit-top)}
.hwf-paint-hero{fill:var(--anatomy-mid)}
[data-stage="1"] .hwf-layout{opacity:1;stroke:var(--anatomy-mid)}
[data-stage="2"] .hwf-paint{opacity:1}
[data-stage="2"] .hwf-paint-hero{opacity:.55}
.hwf-scan{fill:var(--anatomy-lit);opacity:0;filter:blur(1.5px);mix-blend-mode:overlay}
.hwf-wave{fill:none;stroke:var(--anatomy-lit);stroke-width:.8px}
@keyframes hwf-blink{50%{opacity:0}}
@media (prefers-reduced-motion:reduce){.hwf-caret{animation:none}}
</style>`,
});
