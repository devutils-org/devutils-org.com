// Phase « La carte dans le PC » (g01–g05) of the GPU page journey,
// drawn with the anatomy skill, framed by ../journey.mjs.
// The object: a 304 mm graphics card lying fans up, partly exploded along one oblique axis.
//   board   circuit board, GPU package and bare die, eight GDDR7 chips, a ring of regulator stages,
//           the 12V-2x6 connector with its cable, the x16 edge, the bracket and its four outputs
//   cooler  vapour chamber (cut open at one corner), five heat pipes, two blocks of fins; the fins
//           that stand over the chamber are left out so that it can be seen
//   shroud  the plastic cover and its three fans
// In front of the x16 edge: the edge of a motherboard with its slot, a CPU and a flat memory module.
// 1 world unit = 1 mm. Seen from the fans, bracket on the left: the gold edge is at the bottom, as on a real card.
import { journey } from "../journey.mjs";

// ---------- world ----------
const PCB = { x: -64, y: -95, w: 120, d: 225 };
const T = 1.6; // top of the circuit board
const GX = 0, GY = 36; // centre of the GPU
const PKG = { x: GX - 22.5, y: GY - 22.5, w: 45, d: 45, r: 0.8 };
const PKG_TOP = T + 1.8;
const DIE = { x: GX - 9.72, y: GY - 9.72, w: 19.44, d: 19.44, r: 0.2 }; // 378 mm²
const DIE_TOP = PKG_TOP + 0.9;

const D1 = -84, Z1 = 86; // the cooler: shift along y, height of the underside of the chamber
const CH = { x: -52, y: 2, w: 106, d: 74, r: 4 }; // vapour chamber (before the shift)
const CH_H = 4;
const FIN_Z = Z1 + CH_H + 1;
const FIN_H = 31;
const FIN_TOP = FIN_Z + FIN_H;
const FINS = [{ x: -60, y: -150, w: 120, d: 152 }, { x: -60, y: 76, w: 120, d: 66 }];

const D2 = -148, Z2 = FIN_TOP + 34; // the shroud
const SH = { x: -63, y: -152, w: 126, d: 304, r: 9 };
const SH_H = 17;
const SH_TOP = Z2 + SH_H;
const FANS = [-99, 0, 99].map((y) => [0, y + D2]);
const FAN_R = 45;

const MB_TOP = -4; // the motherboard, in front of the gold edge
const SLOT = { x: 71, y: 1, w: 9, d: 97, r: 0.8 };
const CPU = { x: 95, y: 12, w: 37.5, d: 45, r: 0.8 };
const RAM = { x: 86, y: -30, w: 48, d: 23, r: 0.8 };

const mv = (plan, dy) => ({ ...plan, y: plan.y + dy });
const J = await journey({
  page: "gpu",
  phase: "card",
  fit: [
    [-66, 132, -8], [62, 133, -8], [112, 98, -6], [140, 52, -6], [140, -36, -6],
    [SH.x, SH.y + D2, SH_TOP + 2], [SH.x + SH.w, SH.y + D2, SH_TOP], [SH.x + SH.w, SH.y + D2, Z2], [-118, 92, 6],
  ],
  azimuth: 36,
  elevation: 33,
  width: 760,
  height: 590,
  pad: 24,
});
const { k, P, at, S, L, D, poly, card, planeOf, flat } = J;
const depth = (x, y, z = 0) => k.depthOf([x, y, z], P);

// ---------- helpers ----------
function slab(plan, z, h, tone = "mid", { steps = 2, bevel = 0, crease = "lo", cls, inner } = {}) {
  return S(k.slabOf({ r: 0, ...plan }, z, h, P, steps, bevel), { tone, crease, className: cls, inner });
}
const can = (x, y, r, z, h, tone = "mid", cls) => S(k.cylinder(x, y, r, z, h, P, 18, 0), { tone, crease: "mid", className: cls });
const face = (cls, points) => `<path class="${cls}" d="${poly(points, true)}"/>`;
const trace = (points, z = T + 0.02) => poly(points.map(([x, y]) => [x, y, z]));
const quad = (x, y, w, d, z) => poly([[x, y, z], [x + w, y, z], [x + w, y + d, z], [x, y + d, z]], true);
const range = (n) => Array.from({ length: n }, (_, i) => i);
const sorted = (items) => items.sort((a, b) => a[0] - b[0]).map((i) => i[1]).join("");

// a round cable along 3D points, as one filled outline
function tube(points, r) {
  const width = r * k.cameraOf(P).k;
  const flatPts = points.map(at);
  const left = [], right = [];
  flatPts.forEach(([x, y], i) => {
    const a = flatPts[Math.max(0, i - 1)], b = flatPts[Math.min(flatPts.length - 1, i + 1)];
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    const nx = (-(b[1] - a[1]) / len) * width, ny = ((b[0] - a[0]) / len) * width;
    left.push([x + nx, y + ny]);
    right.push([x - nx, y - ny]);
  });
  return `<g class="iso-solid gc-wire"><path class="iso-top" d="${k.pathOf([...left, ...right.reverse()], true)}"/><path class="iso-line iso-edge" data-tone="mid" d="${k.pathOf(left)}${k.pathOf(right)}"/></g>`;
}
function bezier(p0, p1, p2, p3, n = 18) {
  return range(n + 1).map((i) => {
    const t = i / n, u = 1 - t;
    return p0.map((_, a) => u * u * u * p0[a] + 3 * u * u * t * p1[a] + 3 * u * t * t * p2[a] + t * t * t * p3[a]);
  });
}

// ---------- the power cable: twelve wires, a comb, the plug ----------
const PC_Y = 3; // middle of the 12V-2x6 connector
const CABLE_END = 92;
const cableLine = (i, row) => {
  const o = (i - 2.5) * 2.9, z = row ? 8 : 4.6;
  return bezier([-86, PC_Y + o, z], [-108 + o, PC_Y + o, z], [-108 + o, PC_Y + 22, z], [-108 + o, CABLE_END, z], 20);
};
function cable() {
  const out = [];
  for (const row of [0, 1]) for (const i of range(6)) out.push(tube(cableLine(i, row), 1.25));
  // cut ends of the wires, facing us
  for (const row of [0, 1]) for (const i of range(6)) {
    const c = [-108 + (i - 2.5) * 2.9, CABLE_END, row ? 8 : 4.6];
    out.push(`<path class="gc-copper" d="${k.sideRing(c, 0.85, "y", P, 10)}"/>`);
  }
  // cable comb
  out.push(slab({ x: -117.5, y: 62, w: 19, d: 4, r: 1 }, 2.6, 7.6, "mid", { crease: "lo" }));
  return card("power-connector", out.join(""));
}
function powerPlug() {
  const y0 = PC_Y - 10.5;
  const plug = { x: -87, y: y0 + 0.8, w: 20, d: 19.4, r: 0.8 };
  const head = { x: -68, y: y0, w: 14, d: 21, r: 0.6 };
  const ribs = range(5).map((i) => k.lineOnTop([plug.x, plug.y + 3.2 + i * 3.2], [plug.x + 12, plug.y + 3.2 + i * 3.2], 10.6, P)).join("") + k.lineOnTop([plug.x + 12, plug.y], [plug.x + 12, plug.y + plug.d], 10.6, P);
  return [
    slab(plug, 2.2, 8.4, "hi", { bevel: 0.4 }) + L(ribs, { tone: "lo" }),
    slab(head, T, 10.4, "hi", { bevel: 0.4, cls: "gc-metal" }) + slab({ x: -74, y: PC_Y - 3, w: 13, d: 6, r: 0.6 }, 12, 1.4, "hi"),
    // twelve pins soldered to the board, four small sense pins
    D(range(6).flatMap((i) => [at([-52.6, y0 + 3 + i * 3, T]), at([-50.8, y0 + 3 + i * 3, T])]), { size: 0.5, tone: "hi" }),
  ].map((s) => card("power-connector", s)).join("");
}

// ---------- circuit board ----------
function board() {
  const ring = [[-64, -95], [56, -95], [56, -11], [62, -11], [62, -6], [59, -6], [59, 5], [63.5, 5], [63.5, 80.4], [57.5, 80.4], [57.5, 82.6], [63.5, 82.6], [63.5, 95], [56, 95], [56, 130], [-64, 130]];
  const plate = [[-65, -96.5], [55, -96.5], [55, 128], [-65, 128]];
  const paths = k.extrude(ring, 0, T, P, { convex: false });
  const out = [
    `<path class="iso-halo" d="${k.haloOf({ ...PCB, r: 2 }, -6, 6, P)}"/>`,
    S(k.extrude(plate, -5, 2, P), { tone: "mid", crease: "lo" }),
    card("graphics-card", S(paths, { tone: "hi", crease: "mid", className: "gc-pcb" })),
  ];
  // mounting holes and the four spring screws round the GPU
  const holes = [[-59, -90], [51, -90], [-59, 125], [50, 108], [-30, 5.5], [30, 5.5], [-30, 66.5], [30, 66.5]];
  out.push(card("graphics-card",
    `<path class="iso-line iso-edge" data-tone="hi" d="${poly(ring.map(([x, y]) => [x, y, T]), true)}"/>`
    + L(holes.map(([x, y]) => k.ring(x, y, 2.6, T, P, 16)).join(""), { tone: "mid" }) + D(holes.map(([x, y]) => at([x, y, T])), { size: 0.9, tone: "hi" })));
  return out.join("");
}

const FINGERS = [...range(71).map((i) => 6.2 + i * 1.04), ...range(11).map((i) => 83.4 + i * 1.04)];
const LANES = range(16).map((i) => ({ y0: 9 + i * 4.4, y1: 16.8 + i * 2.15 }));
function pcie() {
  const lanes = LANES.map(({ y0, y1 }) => {
    const bend = 46, end = PKG.x + PKG.w;
    const run = Math.abs(y1 - y0) * 0.7;
    return [0, 0.9].map((o) => trace([[57.5, y0 + o], [bend, y0 + o], [Math.max(end + 2, bend - run), y1 + o], [end, y1 + o]])).join("");
  }).join("");
  const caps = LANES.map(({ y0 }) => slab({ x: 49.5, y: y0 - 0.5, w: 2.4, d: 1.9 }, T, 0.8, "mid", { steps: 1, crease: "none" })).join("");
  return card("pcie-link", `<path class="gc-gold" d="${FINGERS.map((y) => quad(57.8, y, 5.2, 0.68, T + 0.02)).join("")}"/>` + L(lanes, { tone: "lo" }) + caps);
}

// eight memory chips: three on each side along the board, two behind
const CHIPS = [
  ...[-22, 0, 22].map((x) => ({ x: x - 7, y: GY - 39, w: 14, d: 12, side: "back" })),
  ...[-8.5, 8.5].map((o) => ({ x: GX - 39, y: GY + o - 7, w: 12, d: 14, side: "left" })),
  ...[-22, 0, 22].map((x) => ({ x: x - 7, y: GY + 27, w: 14, d: 12, side: "front" })),
];
function memoryWires() {
  // eight wires drawn for each chip, from the edge of the package to the chip
  const d = CHIPS.map((c) => {
    const n = 6;
    return range(n).map((i) => {
      const o = (i - (n - 1) / 2) * 1.6;
      if (c.side === "left") return trace([[c.x + c.w, c.y + 7 + o], [PKG.x, c.y + 7 + o]]);
      const cx = c.x + 7 + o, px = GX + (cx - GX) * 0.8;
      const [a, b] = c.side === "back" ? [c.y + c.d, PKG.y] : [c.y, PKG.y + PKG.d];
      return trace([[cx, a], [px, b]]);
    }).join("");
  }).join("");
  return card("gddr7", L(d, { tone: "mid" }));
}
function chip(c) {
  const z = T + 1.3;
  const plan = { ...c, r: 0.4 };
  const dot = c.side === "left" ? [c.x + 1.6, c.y + 1.6] : [c.x + 1.6, c.y + 1.6];
  const inner = k.insetPlan(plan, 1.1);
  return card("gddr7", slab(plan, T, 1.3, "hi", { bevel: 0.25, crease: "mid", cls: "gc-chip" })
    + L(k.planOutline(inner, z, P, 1), { tone: "faint" })
    + D([at([...dot, z])], { size: 0.55, tone: "hi" })
    + L(range(3).map((i) => k.lineOnTop([c.x + 3, c.y + 4.2 + i * 2.2], [c.x + 3 + [6, 4.4, 5.4][i], c.y + 4.2 + i * 2.2], z, P)).join(""), { tone: "lo", free: true }));
}

// regulator stages: choke, power stage, input capacitor, in a ring round the memory
const PHASES = [
  ...range(8).map((i) => ({ x: -44 + i * 12.6, y: GY - 50, dir: [0, -1] })),
  ...range(4).map((i) => ({ x: -47.5, y: GY - 16.2 + i * 11.6, dir: [-1, 0] })),
  ...range(6).map((i) => ({ x: -44 + i * 12.6, y: GY + 48.5, dir: [0, 1] })),
];
function phase({ x, y, dir }) {
  const [dx, dy] = dir;
  const lying = dx !== 0;
  const items = [];
  const choke = { x: x - 4.4, y: y - 4.4, w: 8.8, d: 8.8, r: 1 };
  items.push([depth(x, y), slab(choke, T, 5.4, "hi", { bevel: 0.4, crease: "mid", steps: 3, cls: "gc-choke" }) + L(k.planOutline(k.insetPlan(choke, 2), T + 5.4, P, 2), { tone: "lo" })]);
  const s = { x: x + dx * 8, y: y + dy * 8 };
  items.push([depth(s.x, s.y), slab(lying ? { x: s.x - 2.4, y: s.y - 3, w: 4.8, d: 6 } : { x: s.x - 3, y: s.y - 2.4, w: 6, d: 4.8 }, T, 1, "mid", { steps: 1 }) + D([at([s.x - 1.3, s.y - 1.3, T + 1])], { size: 0.4 })]);
  if (!lying) {
    const c = [x, y + dy * 15];
    items.push([depth(...c), can(...c, 3.3, T, 6.4, "mid", "gc-metal") + L(k.pathOf([at([c[0] - 2, c[1] - 1.8, T + 6.4]), at([c[0] - 2, c[1] + 1.8, T + 6.4])]), { tone: "lo" })]);
  }
  // output ceramics between the choke and the memory
  const m = [x - dx * 6, y - dy * 6];
  items.push([depth(...m), range(3).map((i) => slab(lying ? { x: m[0] - 0.6, y: m[1] - 3.4 + i * 2.6, w: 1.2, d: 1.8 } : { x: m[0] - 3.4 + i * 2.6, y: m[1] - 0.6, w: 1.8, d: 1.2 }, T, 0.8, "mid", { steps: 1, crease: "none" })).join("")]);
  return items.map(([key, svg]) => [key, card("vrm", svg)]);
}
function powerPlanes() {
  // the 12 V copper from the connector to both banks
  const back = [[-50, -4], [-50, -26], [48, -26], [48, -31], [-56, -31], [-56, -4]];
  const front = [[-61.5, 13.6], [-61.5, 103], [22, 103], [22, 98], [-57.8, 98], [-57.8, 13.6]];
  return card("power-connector vrm", [back, front].map((p) => `<path class="gc-copperplane" d="${trace(p)}Z"/>` + L(trace(p) + "Z", { tone: "lo" })).join(""));
}

function gpu() {
  const out = [];
  out.push(slab(PKG, T, PKG_TOP - T, "hi", { bevel: 0.3, crease: "mid", cls: "gc-sub" }));
  // stiffener frame round the package
  const f = k.insetPlan(PKG, 1), g = k.insetPlan(PKG, 5);
  out.push(`<path class="gc-frame" fill-rule="evenodd" d="${k.planOutline(f, PKG_TOP, P, 2)}${k.planOutline(g, PKG_TOP, P, 2)}"/>`);
  out.push(L(k.planOutline(f, PKG_TOP, P, 2) + k.planOutline(g, PKG_TOP, P, 2), { tone: "mid" }));
  // small capacitors on the substrate round the die
  const caps = [];
  for (const i of range(9)) {
    for (const o of [-14.6, 14.6]) { caps.push([GX - 12 + i * 3, GY + o]); caps.push([GX + o, GY - 12 + i * 3]); }
  }
  out.push(`<path class="gc-gold gc-dim" d="${caps.map(([x, y]) => quad(x - 0.7, y - 0.5, 1.4, 1, PKG_TOP + 0.02)).join("")}"/>`);
  out.push(card("gpu-die", slab(DIE, PKG_TOP, 0.9, "hi", { bevel: 0.2, crease: "hi", cls: "gc-die" })));
  // floor plan showing through: a spine and the compute blocks
  const fp = [];
  for (const i of range(4)) fp.push(quad(DIE.x + 2.6 + i * 3.6, DIE.y + 2.6, 3.1, 5.6, DIE_TOP), quad(DIE.x + 2.6 + i * 3.6, DIE.y + 11.2, 3.1, 5.6, DIE_TOP));
  out.push(card("gpu-die", L(fp.join(""), { tone: "lo", className: "gc-plan" })));
  // eight memory controllers, along the edges that look at the chips
  const mc = CHIPS.map((c, i) => {
    if (c.side === "left") return quad(DIE.x + 0.4, i === 3 ? DIE.y + 2.6 : DIE.y + 10.2, 1.7, 6.6, DIE_TOP + 0.02);
    const n = c.side === "back" ? i : i - 5;
    return quad(DIE.x + 0.5 + n * 6.3, c.side === "back" ? DIE.y + 0.4 : DIE.y + DIE.d - 2.1, 5.8, 1.7, DIE_TOP + 0.02);
  }).join("");
  out.push(card("memory-controller", `<path class="iso-top gc-mc" d="${mc}"/><path class="iso-line iso-edge" data-tone="mid" d="${mc}"/>`));
  return out.join("");
}

// ---------- outputs: shells on the board, bracket, sockets ----------
const PORTS = [[-52, 17.5, "dp"], [-28, 17.5, "dp"], [-4, 17.5, "dp"], [20, 16, "hdmi"]];
const BR_Y = 131.5, BR_T = 1.2;
const portMid = (i) => PORTS[i][0] + PORTS[i][1] / 2;
function outputs() {
  const items = [];
  for (const [x, w] of PORTS) {
    items.push([depth(x + w / 2, 122), card("display-outputs", slab({ x, y: 113, w, d: 18, r: 0.5 }, T, 7.4, "hi", { crease: "mid", cls: "gc-metal" })
      + L(k.planOutline({ x: x + 3, y: 116, w: 3, d: 6, r: 0.4 }, T + 7.4, P, 2) + k.planOutline({ x: x + w - 6, y: 116, w: 3, d: 6, r: 0.4 }, T + 7.4, P, 2), { tone: "lo" }))]);
  }
  return items;
}
// one pair per socket: the outer pair serves the nearest socket, so none of them cross
const displayWire = (i, j) => {
  const n = i * 2 + j, x = 31 + n * 0.8, y = 57.5 - n * 0.7, turn = 104.4 + n * 0.9, tx = portMid(i) - 1 + j * 2;
  return [[PKG.x + PKG.w, y], [24, y], [x, y + x - 24], [x, turn], [tx, turn], [tx, 113]];
};
function displayWires() {
  return card("display-outputs", L(PORTS.map((_, i) => trace(displayWire(i, 0)) + trace(displayWire(i, 1))).join(""), { tone: "lo" }));
}
function bracket() {
  const out = [];
  const X0 = -68, X1 = 60, ZB = -7, ZT = 13.5;
  // tab for the case screw, bent outwards at the top end, then the plate, then the tongue
  out.push(slab({ x: X0 - 1, y: BR_Y, w: 128 + 1, d: BR_T, r: 0.3 }, ZB, ZT - ZB, "hi", { crease: "hi", steps: 1, cls: "gc-metal" }));
  out.push(S(k.extrude([[X1, BR_Y], [X1 + 9, BR_Y], [X1 + 9, BR_Y + BR_T], [X1, BR_Y + BR_T]], ZB + 4, 10, P), { tone: "hi", crease: "mid", className: "gc-metal" }));
  out.push(slab({ x: X0 - 1, y: BR_Y + BR_T, w: 10, d: 9, r: 0.4 }, ZT - 1.4, 1.4, "hi", { crease: "hi", steps: 1, cls: "gc-metal" }));
  out.push(L(k.ring(X0 + 4, BR_Y + BR_T + 5, 2, ZT, P, 14), { tone: "lo" }));
  const y = BR_Y + BR_T;
  const parts = [`<g transform="${planeOf(y)}">`];
  for (const [x, w, kind] of PORTS) {
    const z0 = 2.2, z1 = 8;
    const x0 = x + 0.8, x1 = x + w - 0.8;
    const cut = kind === "dp"
      ? `M${x0} ${-z1}H${x1}V${-(z0)}H${x0 + 2}L${x0} ${-(z0 + 2)}Z`
      : `M${x0} ${-z1}H${x1}V${-(z0 + 2)}L${x1 - 2} ${-(z0 + 1)}V${-z0}H${x0 + 2}V${-(z0 + 1)}L${x0} ${-(z0 + 2)}Z`;
    parts.push(`<path class="gc-shell" d="${flat(x - 0.8, z0 - 1.6, x + w + 0.8, z1 + 1.6, 1)}"/>`);
    parts.push(`<path class="gc-hole" d="${cut}"/>`);
    parts.push(`<path class="gc-gold" d="${flat(x0 + 2.6, 4.7, x1 - 2.6, 5.7, 0.2)}"/>`);
  }
  // vents below and between
  for (const i of range(3)) parts.push(`<path class="gc-hole" d="${flat(PORTS[i][0] + PORTS[i][1] + 2, 1.5, PORTS[i][0] + PORTS[i][1] + 4.4, 8.6, 1.1)}"/>`);
  for (const i of range(14)) parts.push(`<path class="gc-hole" d="${flat(-54 + i * 7.4, -4.6, -49.4 + i * 7.4, -2, 1.2)}"/>`);
  parts.push("</g>");
  return card("display-outputs", out.join("") + parts.join(""));
}

// ---------- everything else that stands on the board ----------
function small() {
  const items = [];
  const add = (x, y, svg) => items.push([depth(x, y), svg]);
  const ic = (x, y, w, d, pins = 6) => {
    const xs = range(pins).map((i) => x + ((i + 0.5) * w) / pins), ys = range(pins).map((i) => y + ((i + 0.5) * d) / pins);
    add(x + w / 2, y + d / 2, D([...xs.map((v) => at([v, y + d + 0.6, T])), ...ys.map((v) => at([x + w + 0.6, v, T]))], { size: 0.4, tone: "mid" })
      + slab({ x, y, w, d, r: 0.3 }, T, 1, "mid", { steps: 1 }) + D([at([x + 1.2, y + 1.2, T + 1])], { size: 0.4, tone: "hi" }));
  };
  ic(-40, -47, 7, 7); // regulator controller
  ic(28, -60, 8, 6, 5); // firmware flash
  ic(10, -72, 6, 6);
  ic(39, -75, 6, 6);
  // second rail (memory supply): two more stages
  for (const i of [0, 1]) add(-16 + i * 13, -52, card("vrm", slab({ x: -20 + i * 13, y: -57, w: 9, d: 9, r: 1 }, T, 5, "mid", { bevel: 0.4, steps: 3, cls: "gc-choke" })));
  // input filter by the connector: choke and cans
  for (const i of range(4)) add(-52 + i * 9, -62, can(-52 + i * 9, -62, 3.4, T, 7, "mid", "gc-metal"));
  // fan and light headers at the far end
  for (const i of [0, 1]) {
    const h = { x: -44 + i * 20, y: -88, w: 13, d: 5, r: 0.3 };
    add(h.x + 6, h.y + 2, slab(h, T, 5, "mid", { steps: 1 }) + D(range(5).map((j) => at([h.x + 2.2 + j * 2.1, h.y + 2.5, T + 5])), { size: 0.45, tone: "hi" }));
  }
  // scattered ceramics in rows
  const rows = [[2, -46, 9, 1], [32, -47, 6, 1], [-6, -84, 8, 1], [22, -88, 9, 1], [-58, -74, 1, 5], [48, -62, 1, 6], [30, -36, 7, 1], [28, 78, 1, 7]];
  for (const [x, y, nx, ny] of rows) for (const i of range(nx)) for (const j of range(ny)) {
    add(x + i * 2.9, y + j * 2.6, slab({ x: x + i * 2.9, y: y + j * 2.6, w: 1.9, d: 1.1 }, T, 0.8, "mid", { steps: 1, crease: "none" }));
  }
  return items;
}
function silk() {
  // quiet copper between the small chips at the far end
  const d = range(4).map((i) => trace([[16, -71.4 + i * 0.9], [39, -71.4 + i * 0.9]]) + trace([[40.4 + i, -69], [40.4 + i, -58.6 + i], [36, -58.6 + i]])).join("");
  return L(d, { tone: "lo" });
}

// ---------- the motherboard edge ----------
const HOST_LANES = range(16).map((i) => ({ y0: 11 + i * 5.2, y1: 15 + i * 2.6 }));
const hostLane = ({ y0, y1 }, o = 0) => [[SLOT.x + SLOT.w, y0 + o], [84, y0 + o], [CPU.x - 1.5, y1 + o], [CPU.x, y1 + o]];
function host() {
  const ring = [[69.5, -36], [140, -36], [140, 62], [118, 99], [69.5, 99]];
  const out = [`<path class="iso-halo" d="${k.extrude(ring, MB_TOP - 4, 3, P).fill}"/>`];
  out.push(S(k.extrude(ring, MB_TOP - 1.8, 1.8, P), { tone: "hi", crease: "mid", className: "gc-pcb" }));
  out.push(card("pcie-link", L(HOST_LANES.map((l) => [0, 0.9].map((o) => trace(hostLane(l, o), MB_TOP)).join("")).join(""), { tone: "lo" })));
  // memory wires between CPU and module
  out.push(L(range(12).map((i) => trace([[99 + i * 2.6, RAM.y + RAM.d], [99 + i * 2.6, CPU.y]], MB_TOP)).join(""), { tone: "lo" }));
  const screws = [[136, -32], [135, 60], [87, 94]];
  out.push(L(screws.map(([x, y]) => k.ring(x, y, 2.2, MB_TOP, P, 14)).join(""), { tone: "mid" }) + D(screws.map(([x, y]) => at([x, y, MB_TOP])), { size: 0.7 }));
  // slot: long body, its mouth towards the card
  const slotSvg = slab(SLOT, MB_TOP, 9.4, "hi", { bevel: 0.4, crease: "mid" })
    + L(k.lineOnTop([SLOT.x + 3, SLOT.y], [SLOT.x + 3, SLOT.y + SLOT.d], MB_TOP + 9.4, P) + range(47).map((i) => k.lineOnTop([SLOT.x + 5, SLOT.y + 3 + i * 1.95], [SLOT.x + 7.4, SLOT.y + 3 + i * 1.95], MB_TOP + 9.4, P)).join(""), { tone: "lo" })
    + slab({ x: SLOT.x - 3, y: SLOT.y - 5, w: 9, d: 4.4, r: 0.6 }, MB_TOP, 7, "mid");
  const items = [[depth(75, 50), card("pcie-link", slotSvg)]];
  // CPU: socket, package, metal lid
  const lid = { x: CPU.x + 4, y: CPU.y + 4, w: CPU.w - 8, d: CPU.d - 8, r: 2 };
  items.push([depth(CPU.x + 19, CPU.y + 22), card("shader-compiler",
    slab({ x: CPU.x - 1.5, y: CPU.y - 2, w: CPU.w + 3, d: CPU.d + 4, r: 0.8 }, MB_TOP, 1.8, "mid")
    + slab(CPU, MB_TOP + 1.8, 1, "mid", { cls: "gc-sub" })
    + slab(lid, MB_TOP + 2.8, 2.4, "hi", { bevel: 0.6, steps: 5, crease: "mid", cls: "gc-metal" })
    + L(range(5).map((i) => k.lineOnTop([lid.x + 6, lid.y + 9 + i * 3.4], [lid.x + 6 + [16, 11, 14, 8, 12][i], lid.y + 9 + i * 3.4], MB_TOP + 5.2, P)).join(""), { tone: "lo", free: true })
    + D([at([CPU.x + 2, CPU.y + CPU.d - 2, MB_TOP + 2.8])], { size: 0.6, tone: "hi" }))]);
  // flat memory module, the command list written in one of its chips
  items.push([depth(RAM.x + 24, RAM.y + 11), slab(RAM, MB_TOP + 0.4, 1.2, "mid", { cls: "gc-sub", bevel: 0.2 })
    + range(4).map((i) => slab({ x: RAM.x + 2 + i * 11.4, y: RAM.y + 4, w: 9.8, d: 14, r: 0.4 }, MB_TOP + 1.6, 1.1, "hi", { cls: "gc-chip", crease: "mid" })).join("")
    + `<path class="gc-gold gc-dim" d="${range(30).map((i) => quad(RAM.x + 2 + i * 1.5, RAM.y + 20.6, 0.8, 1.6, MB_TOP + 1.62)).join("")}"/>`
    + card("draw-call", `<path class="iso-top gc-list" d="${range(6).map((i) => quad(LIST.x, LIST.y + i * 1.9, [7, 5, 7, 4, 6, 7][i], 1.05, MB_TOP + 2.72)).join("")}"/>`)]);
  for (const [x, y] of [[90, 68], [94, 68], [98, 68], [102, 68], [106, 68], [110, 68], [96, 74], [100, 74], [104, 74]]) items.push([depth(x, y), slab({ x, y, w: 2.4, d: 1.5 }, MB_TOP, 1, "mid", { steps: 1, crease: "none" })]);
  for (const [x, y] of [[92, 84], [101, 84], [110, 84]]) items.push([depth(x, y), can(x, y, 3, MB_TOP, 6, "mid", "gc-metal")]);
  // three command packets on the lanes
  items.push([1e6, card("draw-call", range(3).map((i) => `<g data-part="packet">${slab({ x: -1.3, y: -1.3, w: 2.6, d: 2.6, r: 0.4 }, 0, 1.6, "hi", { cls: "gc-packet" }).replace("<g", `<g transform="translate(${PACKETS[i].join(" ")})"`)}</g>`).join(""))]);
  return out.join("") + sorted(items);
}
const LIST = { x: RAM.x + 3.4, y: RAM.y + 5.4 };
// where the packets rest: screen offsets from the world origin
const O = at([0, 0, 0]);
const packetAt = (t) => {
  const pts = hostLane(HOST_LANES[7], 0.4).reverse().map(([x, y]) => at([x, y, MB_TOP]));
  const lens = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]));
  let d = t * lens.reduce((a, b) => a + b, 0), i = 0;
  while (i < lens.length - 1 && d > lens[i]) d -= lens[i++];
  const u = d / lens[i];
  return [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * u - O[0], pts[i][1] + (pts[i + 1][1] - pts[i][1]) * u - O[1]].map((v) => +v.toFixed(1));
};
const PACKETS = [0.18, 0.5, 0.82].map(packetAt);

// ---------- cooler ----------
const PIPES = [-42, -29, -16, -3, 10];
const PIPE_R = 4;
function fins(block) {
  const b = mv(block, D1);
  const n = Math.round(b.d / 2.6);
  const ys = range(n - 1).map((i) => b.y + ((i + 1) * b.d) / n);
  const X1 = b.x + b.w, Y1 = b.y + b.d;
  const top = ys.map((y) => k.lineOnTop([b.x, y], [X1, y], FIN_TOP, P)).join("");
  const side = ys.map((y) => k.segment([X1, y, FIN_Z], [X1, y, FIN_TOP], P)).join("");
  // folded tabs that lock the fins together: two rows along the side, two on top
  const tabs = [FIN_Z + 7, FIN_Z + 24].map((z) => k.segment([X1, b.y, z], [X1, Y1, z], P)).join("") + [b.x + 26, b.x + 94].map((x) => k.lineOnTop([x, b.y], [x, Y1], FIN_TOP, P)).join("");
  const inner = L(top, { tone: "lo", className: "gc-finline" }) + L(side, { tone: "lo", className: "gc-finline" }) + L(tabs, { tone: "mid" });
  return slab(b, FIN_Z, FIN_H, "hi", { steps: 1, crease: "hi", inner, cls: "gc-fins" });
}
function pipeEnds(y) {
  // the heat pipes and their collars on a fin face that looks at us
  return PIPES.map((x) => `<path class="gc-pipeend" d="${k.sideRing([x, y, FIN_Z + PIPE_R + 0.2], PIPE_R, "y", P, 18)}"/><path class="iso-line" data-tone="mid" d="${k.sideRing([x, y, FIN_Z + PIPE_R + 0.2], PIPE_R - 1.2, "y", P, 14)}"/>`).join("");
}
function cooler() {
  const out = [];
  const c = mv(CH, D1), zt = Z1 + CH_H;
  // copper pedestal under the chamber, then the chamber
  out.push(slab({ x: GX - 16, y: GY - 16 + D1, w: 32, d: 32, r: 1 }, Z1 - 2.4, 2.4, "mid"));
  out.push(slab(c, Z1, CH_H, "hi", { bevel: 0.6, steps: 5, crease: "hi", cls: "gc-metal" }));
  // welded rim and the corner cut open: wick floor and support posts
  out.push(L(k.planOutline(k.insetPlan(c, 2), zt, P, 5), { tone: "lo" }));
  const cut = { x: 21, y: c.y + 8, w: 29, d: 62, r: 2 };
  const cx = cut.x, cy = cut.y, fz = Z1 + 0.8;
  out.push(`<clipPath id="gc-cut"><path d="${k.planOutline(cut, zt, P, 3)}"/></clipPath><g clip-path="url(#gc-cut)">`
    + face("gc-wall", [[cx, cy, zt], [cx + cut.w, cy, zt], [cx + cut.w, cy, fz], [cx, cy, fz]])
    + face("gc-wall2", [[cx, cy, zt], [cx, cy + cut.d, zt], [cx, cy + cut.d, fz], [cx, cy, fz]])
    + face("gc-wick", [[cx, cy, fz], [cx + cut.w, cy, fz], [cx + cut.w, cy + cut.d, fz], [cx, cy + cut.d, fz]])
    + L(range(24).map((i) => k.lineOnTop([cx, cy + i * 2.6], [cx + cut.w, cy + i * 2.6], fz, P)).join("") + range(11).map((i) => k.lineOnTop([cx + 1 + i * 2.6, cy], [cx + 1 + i * 2.6, cy + cut.d], fz, P)).join(""), { tone: "faint", className: "gc-mesh" })
    + sorted(range(3).flatMap((i) => range(6).map((j) => { const x = cx + 6 + i * 8.6, y = cy + 6 + j * 10; return [depth(x, y), can(x, y, 1.5, fz, zt - fz, "hi", "gc-metal")]; })))
    + `</g>` + L(k.planOutline(cut, zt, P, 3), { tone: "hi" }));
  // far fins, then the pipes in the open window, then near fins
  out.push(fins(FINS[0]));
  const y0 = FINS[0].y + FINS[0].d + D1, y1 = FINS[1].y + D1;
  for (const x of PIPES) {
    out.push(slab({ x: x - PIPE_R, y: y0, w: PIPE_R * 2, d: y1 - y0 }, zt, PIPE_R * 1.7, "hi", { steps: 1, crease: "none", cls: "gc-pipe", inner: `<path class="gc-shine" d="${quad(x - 1.6, y0, 2, y1 - y0, zt + PIPE_R * 1.7)}"/>` + L(k.lineOnTop([x + 2.2, y0], [x + 2.2, y1], zt + PIPE_R * 1.7, P), { tone: "lo" }) }));
  }
  out.push(fins(FINS[1]));
  out.push(pipeEnds(FINS[1].y + FINS[1].d + D1 + 0.05));
  // mounting screws with springs on the two ears of the chamber
  return card("cooler", out.join(""));
}

// ---------- shroud and fans ----------
const FAN_Z = SH_TOP - 5;
// also runs in the browser: nine swept blades, their ring and nothing else
function bladesOf(cx, cy, z, turn, P, iso, pathOf) {
  let fills = "", lights = "", lines = "";
  for (let i = 0; i < 9; i++) {
    const a = turn + (i / 9) * Math.PI * 2, lead = [], mid = [], trail = [];
    for (let s = 0; s <= 6; s++) {
      const t = s / 6, r = 14 + t * 26.5, b = a + t * t * 0.55 + t * 0.12;
      const p = (o, h) => iso([cx + Math.cos(b + o) * r, cy + Math.sin(b + o) * r, z + h], P);
      lead.push(p(0, -2.4)); mid.push(p(0.27, 0.2)); trail.push(p(0.56 - t * 0.03, 2));
    }
    const tip = (o, h) => iso([cx + Math.cos(a + 0.67 + o) * 40.5, cy + Math.sin(a + 0.67 + o) * 40.5, z + h], P);
    fills += pathOf([...lead, tip(0.14, -1), ...[...mid].reverse()], true);
    lights += pathOf([...mid, tip(0.4, 1.2), ...[...trail].reverse()], true);
    lines += pathOf([...lead, tip(0.14, -1), mid[6], tip(0.4, 1.2), ...[...trail].reverse()], true);
  }
  return '<path class="iso-shade" data-shade="3" d="' + fills + '"/><path class="iso-top gc-blade" d="' + lights + '"/><path class="iso-line" data-tone="mid" d="' + lines + '"/>';
}
function fan([cx, cy], i) {
  const z = SH_TOP + 1.2;
  const out = [];
  out.push(S(k.cylinder(cx, cy, FAN_R + 2.4, SH_TOP, 1.2, P, 72), { tone: "hi", crease: "mid", className: "gc-metal" }));
  out.push(`<clipPath id="gc-fan${i}"><path d="${k.ring(cx, cy, FAN_R, z, P, 72)}"/></clipPath><g clip-path="url(#gc-fan${i})">`);
  out.push(`<path class="gc-well" d="${k.ring(cx, cy, FAN_R, z, P, 72)}"/>`);
  out.push(`<path class="gc-pit" d="${k.ring(cx, cy, FAN_R, SH_TOP - 11, P, 72)}"/>`);
  // struts behind the blades
  out.push(L(range(3).map((j) => { const a = 0.5 + (j * Math.PI * 2) / 3; return k.lineOnTop([cx, cy], [cx + Math.cos(a) * FAN_R, cy + Math.sin(a) * FAN_R], SH_TOP - 11, P); }).join(""), { tone: "lo" }));
  out.push(`<g data-part="fan">${bladesOf(cx, cy, FAN_Z, i * 0.3, P, k.iso, k.pathOf)}</g>`);
  // the ring that ties the blade tips
  out.push(L(k.ring(cx, cy, 40.6, FAN_Z + 1, P, 64) + k.ring(cx, cy, 42.4, FAN_Z + 1, P, 64), { tone: "mid" }));
  out.push(S(k.cylinder(cx, cy, 14.5, FAN_Z - 3, 6, P, 40, 0.8), { tone: "hi", crease: "hi", className: "gc-metal" }));
  out.push(L(k.ring(cx, cy, 10.5, FAN_Z + 3, P, 36) + k.ring(cx, cy, 3, FAN_Z + 3, P, 18), { tone: "lo" }));
  out.push("</g>");
  out.push(L(k.ring(cx, cy, FAN_R, z, P, 72), { tone: "hi" }));
  return out.join("");
}
function shroud() {
  const out = [];
  const b = mv(SH, D2);
  const X1 = b.x + b.w;
  const seam = k.sideSeam(b, Z2 + 5, P, 6);
  // openings in the long side, and the light bar
  const slot = (y0, y1, z0, z1, r) => k.pathOf(k.roundedPlan({ x: y0, y: z0, w: y1 - y0, d: z1 - z0, r }, 3).map(([u, z]) => at([X1, u, z])), true);
  const side = [`<path class="gc-hole" d="${range(3).flatMap((f) => range(5).map((j) => slot(FANS[f][1] - 31 + j * 13, FANS[f][1] - 21 + j * 13, Z2 + 6.6, Z2 + 12.6, 1))).join("")}"/>`,
    L(range(3).flatMap((f) => range(5).map((j) => slot(FANS[f][1] - 31 + j * 13, FANS[f][1] - 21 + j * 13, Z2 + 6.6, Z2 + 12.6, 1))).join(""), { tone: "mid" })].join("");
  out.push(slab(b, Z2, SH_H, "hi", { steps: 6, bevel: 1.4, crease: "hi", inner: L(seam, { tone: "mid" }) + side, cls: "gc-shroud" }));
  out.push(L(k.planOutline(k.insetPlan(b, 3), SH_TOP, P, 6), { tone: "lo" }));
  // raised wedges between the fans and at the four corners
  const items = [];
  for (const y of [-49.5, 49.5]) for (const s of [-1, 1]) {
    const ring = [[s * 58, y - 26], [s * 58, y + 26], [s * 25, y + 1.2], [s * 25, y - 1.2]].map(([x, v]) => [x, v + D2]);
    items.push([depth(s * 45, y + D2), S(k.extrude(ring, SH_TOP, 1.8, P), { tone: "hi", crease: "mid", className: "gc-metal" })
      + L(k.onTop([[s * 54, y - 17 + D2], [s * 54, y + 17 + D2], [s * 33, y + D2]], SH_TOP + 1.8, P, true), { tone: "lo" })]);
  }
  for (const y of [-1, 1]) for (const s of [-1, 1]) {
    const ring = [[s * 58, y * 145], [s * 58, y * 121], [s * 36, y * 147]].map(([x, v]) => [x, v + D2]);
    items.push([depth(s * 52, y * 138 + D2), S(k.extrude(ring, SH_TOP, 1.8, P), { tone: "mid", crease: "mid", className: "gc-metal" })
      + D([at([s * 53.5, y * 140 + D2, SH_TOP + 1.8])], { size: 0.9, tone: "hi" })]);
  }
  FANS.forEach((f, i) => items.push([depth(...f), fan(f, i)]));
  out.push(sorted(items));
  return card("cooler", out.join(""));
}

// ---------- assemble the board ----------
const onBoard = [
  ...CHIPS.map((c) => [depth(c.x + c.w / 2, c.y + c.d / 2), chip(c)]),
  ...PHASES.flatMap(phase),
  ...small(),
  ...outputs(),
  [depth(GX, GY), gpu()],
  [depth(-61, PC_Y), powerPlug()],
];
const heat = range(18).map(() => `<circle r="1.6" class="gc-heat"/>`).join("");

// ---------- pulse routes ----------
const dieC = [GX, GY, DIE_TOP];
const lane = LANES[7], hl = hostLane(HOST_LANES[7], 0.4);
const MC_FRONT = [GX + 6.3, DIE.y + DIE.d - 1.2, DIE_TOP];
const chipC = (i) => [CHIPS[i].x + CHIPS[i].w / 2, CHIPS[i].y + CHIPS[i].d / 2, T + 1.3];
const PATHS = {
  // the CPU writes the list in memory, then warns the card through the slot
  g01: [
    [CPU.x + 19, CPU.y + 20, MB_TOP + 5.2], [112, CPU.y, MB_TOP], [112, RAM.y + RAM.d, MB_TOP], [LIST.x + 4, LIST.y + 6, MB_TOP + 2.7],
    [112, RAM.y + RAM.d, MB_TOP], [112, CPU.y, MB_TOP], [CPU.x + 6, hl[3][1], MB_TOP + 5.2], ...[...hl].reverse().map(([x, y]) => [x, y, MB_TOP]),
    [SLOT.x, lane.y0 + 0.4, T], [57.5, lane.y0 + 0.4, T], [46, lane.y0 + 0.4, T], [PKG.x + PKG.w, lane.y1 + 0.4, T], [PKG.x + PKG.w - 3, lane.y1 + 1, PKG_TOP], dieC,
  ],
  // cable, connector, 12 V copper, input capacitor, power stage, choke, then under the die
  g02: [
    ...cableLine(3, 1).reverse().filter((_, i) => i % 3 === 0 || i === 20), [-67, PC_Y, 12], [-53, PC_Y - 3, T], [-53, -28.5, T], [-6.2, -28.5, T + 6.4],
    [-6.2, -22, T + 1], [-6.2, GY - 50, T + 5.4], [-6.2, -4, T], [-4, PKG.y, T], [-3, PKG.y + 6, PKG_TOP], dieC,
  ],
  // one read: controller, chip and back, then a chip on another side
  g03: [
    dieC, MC_FRONT, [6.3, PKG.y + PKG.d, PKG_TOP], chipC(7), [6.3, PKG.y + PKG.d, PKG_TOP], MC_FRONT, dieC,
    [DIE.x + 1.2, GY + 4, DIE_TOP], [PKG.x, GY + 8.5, PKG_TOP], chipC(4), [PKG.x, GY + 8.5, PKG_TOP], [DIE.x + 1.2, GY + 4, DIE_TOP], dieC,
  ],
  // die, chamber, along a heat pipe into the fins, up through a fan
  g04: [
    dieC, [GX, GY + D1, Z1 - 2.4, "hide"], [30, GY + D1, Z1 + 1, "hide"], [30, 52 + D1, Z1 + 1], [12, 56 + D1, Z1 + 11], [10, 76 + D1, Z1 + 11], [10, 92 + D1, FIN_TOP], [38, 110 + D1, FIN_TOP], [60, 120 + D1, FIN_TOP - 8], [60, 141 + D1, FIN_TOP - 8],
  ],
  g05: [dieC, [PKG.x + PKG.w - 2, 55, PKG_TOP], ...displayWire(1, 0).map(([x, y]) => [x, y, T]), [portMid(1), 114, T + 7.4], [portMid(1), 131, T + 7.4], [portMid(1), BR_Y + BR_T, 13.5], [portMid(1), BR_Y + BR_T, 5.2]],
};
const hr = (a, b) => ({ fr: a, en: b });
const READ = {
  g01: hr("PCIe 5.0 ×16 · ≈ 63 Go/s", "PCIe 5.0 ×16 · ≈ 63 GB/s"),
  g02: hr("12 V → ≈ 1 V · > 300 A", "12 V → ≈ 1 V · > 300 A"),
  g03: hr("256 bits × 30 Gbit/s = 960 Go/s", "256 bits × 30 Gbit/s = 960 GB/s"),
  g04: hr("360 W · ≈ 1 W/mm²", "360 W · ≈ 1 W/mm²"),
  g05: hr("1440p à 120 Hz · ≈ 11 Gbit/s", "1440p at 120 Hz · ≈ 11 Gbit/s"),
};
const readouts = (lang) => Object.fromEntries(Object.entries(READ).map(([id, r]) => [id, r[lang]]));

J.write({
  file: "card",
  fig: "Fig 1",
  title: "La carte dans le PC",
  label:
    "Une grande carte graphique couchée, ventilateurs vers le haut, en vue éclatée sur trois niveaux. En bas, son circuit imprimé : le boîtier du GPU et sa puce nue au centre, huit puces de mémoire GDDR7 autour, une couronne d'étages de régulation, le connecteur 12V-2x6 et son câble, l'équerre avec trois prises DisplayPort et une prise HDMI, et le bord doré à seize voies face au slot d'une carte mère qui porte un processeur et un module de mémoire. Au-dessus, la chambre à vapeur ouverte dans un coin, cinq caloducs et deux blocs d'ailettes. Tout en haut, le capot et ses trois ventilateurs. Chaque étape allume les pièces qui travaillent et fait courir entre elles les commandes, le courant, les données, la chaleur ou l'image.",
  caption:
    "Une carte de la classe RTX 5080 (GPU de 378 mm², huit puces de GDDR7), ouverte en trois niveaux : le circuit, le refroidissement, le capot et ses ventilateurs. Les ailettes du milieu sont retirées et la chambre à vapeur est ouverte dans un coin pour montrer l'intérieur ; l'équerre est coupée à mi-hauteur. Devant le bord doré, le bord d'une carte mère avec son slot, le processeur et la mémoire où le jeu écrit ses commandes.",
  body: [
    cable(), board(), silk(), powerPlanes(), pcie(), memoryWires(), displayWires(),
    sorted(onBoard), bracket(), host(),
    `<g data-part="heat" style="opacity:0">${heat}</g>`,
    cooler(), shroud(),
  ],
  paths: PATHS,
  readouts: readouts("fr"),
  holds: { g04: 1.4 },
  anchors: {
    "graphics-card": [51, -90, T],
    "pcie-link": [SLOT.x + 2, 95, MB_TOP + 9.4],
    "draw-call": [LIST.x + 3, LIST.y + 5, MB_TOP + 2.7],
    "shader-compiler": [CPU.x + 30, CPU.y + 9, MB_TOP + 5.2],
    "power-connector": [-77, PC_Y, 10.6],
    vrm: [PHASES[16].x, PHASES[16].y, T + 5.4],
    gddr7: chipC(3),
    "memory-controller": MC_FRONT,
    cooler: [48, 110 + D1, FIN_TOP],
    "gpu-die": dieC,
    "display-outputs": [portMid(1), BR_Y + BR_T, 9],
  },
  extraLive: `
const O = ${JSON.stringify(O)}, FANS = ${JSON.stringify(FANS)}, FAN_Z = ${FAN_Z};
const LANE = ${JSON.stringify(hostLane(HOST_LANES[7], 0.4).reverse().map(([x, y]) => at([x, y, MB_TOP])))};
const HEAT = ${JSON.stringify(range(18).map((i) => { const o = [GX - 7 + (i % 3) * 7, GY - 7 + (Math.floor(i / 3) % 3) * 7]; const a = at([...o, DIE_TOP]), b = at([o[0], o[1] + D1, Z1]); return [a, [0, 1].map((c) => a[c] + (b[c] - a[c]) * 0.56)]; }))};
const REST = ${JSON.stringify([0.18, 0.5, 0.82])};
const fans = [...svg.querySelectorAll('[data-part="fan"]')];
const packets = [...svg.querySelectorAll('[data-part="packet"] > g')];
const heat = svg.querySelector('[data-part="heat"]');
let turn = 0, rate = 0.5, time = 0;
${bladesOf.toString()}
function along(t) {
  const lens = LANE.slice(1).map((p, i) => Math.hypot(p[0] - LANE[i][0], p[1] - LANE[i][1]));
  let d = t * lens.reduce((a, b) => a + b, 0), i = 0;
  while (i < lens.length - 1 && d > lens[i]) d -= lens[i++];
  const u = d / lens[i];
  return [LANE[i][0] + (LANE[i + 1][0] - LANE[i][0]) * u - O[0], LANE[i][1] + (LANE[i + 1][1] - LANE[i][1]) * u - O[1]];
}
function place(shift) {
  packets.forEach((el, i) => {
    const t = (REST[i] + shift) % 1, [x, y] = along(t);
    el.setAttribute("transform", "translate(" + x.toFixed(1) + " " + y.toFixed(1) + ")");
    el.style.opacity = Math.min(1, t / 0.12, (1 - t) / 0.12).toFixed(2);
  });
}
function heatRise(shift) {
  [...heat.children].forEach((el, i) => {
    const t = (shift + ((i * 7) % 18) / 18) % 1, [a, b] = HEAT[i];
    el.setAttribute("cx", (a[0] + (b[0] - a[0]) * t).toFixed(1)); el.setAttribute("cy", (a[1] + (b[1] - a[1]) * t).toFixed(1));
    el.style.opacity = (Math.min(1, t / 0.15, (1 - t) / 0.2) * 0.8).toFixed(2);
  });
}
function phaseShow(index) {
  time = 0;
  heat.style.opacity = index === 3 ? "1" : "0";
  place(0); heatRise(0.1);
}
function phaseFrame({ index, dt, calm }) {
  if (calm) return;
  time += dt;
  // the fans idle, and speed up while the heat leaves
  rate += ((index === 3 ? 3.2 : 0.5) - rate) * Math.min(1, dt * 1.5);
  turn = (turn + dt * rate) % (Math.PI * 2);
  fans.forEach((el, i) => { const [x, y] = FANS[i]; el.innerHTML = bladesOf(x, y, FAN_Z, turn * (i === 1 ? -1 : 1) + i * 0.3, P, iso, pathOf); });
  if (index === 0) place(time * 0.22);
  if (index === 3) heatRise(0.1 + time * 0.28);
}
`,
  extraCss: `<style>
.gc-pcb>.iso-top{fill:color-mix(in srgb,var(--anatomy-shade-2) 88%,#3f9d78)}
.gc-sub>.iso-top{fill:color-mix(in srgb,var(--anatomy-top) 85%,#3f9d78)}
.gc-metal>.iso-top,.gc-die>.iso-top{fill:color-mix(in srgb,var(--anatomy-top) 80%,var(--anatomy-hi))}
.gc-die>.iso-top{fill:color-mix(in srgb,var(--anatomy-top) 62%,var(--anatomy-hi))}
.gc-choke>.iso-top{fill:color-mix(in srgb,var(--anatomy-top) 88%,var(--anatomy-hi))}
.gc-frame{fill:color-mix(in srgb,var(--anatomy-top) 74%,var(--anatomy-hi))}
.gc-mc{fill:color-mix(in srgb,var(--anatomy-top) 50%,var(--anatomy-hi))}
.gc-list{fill:var(--anatomy-mid)}
.gc-packet>.iso-top{fill:var(--anatomy-mid)}
.gc-gold,.gc-copper{fill:color-mix(in srgb,var(--anatomy-hi) 60%,#d9a441)}
.gc-dim{opacity:.55}
.gc-copperplane{fill:color-mix(in srgb,var(--anatomy-shade-2) 78%,#c98a4b)}
.gc-pipe>.iso-top,.gc-pipeend{fill:color-mix(in srgb,var(--anatomy-top) 74%,#e0a070)}
.gc-pipeend{stroke:var(--anatomy-hi);stroke-width:.6px}
.gc-shine{fill:var(--anatomy-hi);opacity:.28}
.gc-shell{fill:var(--anatomy-top);stroke:var(--anatomy-hi);stroke-width:.6px}
.gc-hole,.gc-pit{fill:var(--anatomy-shade-0)}
.gc-well,.gc-wall{fill:var(--anatomy-shade-1)}
.gc-wall2{fill:var(--anatomy-shade-3)}
.gc-wick{fill:color-mix(in srgb,var(--anatomy-shade-2) 80%,#e0a070)}
.gc-heat{fill:var(--anatomy-red)}
.hwf-card[data-on] .gc-list,.hwf-card[data-on] .gc-packet>.iso-top,.hwf-card[data-on] .gc-mc{fill:var(--anatomy-lit)}
.hwf-card[data-on] .gc-copperplane{fill:var(--anatomy-lit-shade)}
.hwf-card[data-on] .gc-shell{stroke:var(--anatomy-lit)}
.hwf-card[data-on] .gc-pcb>.iso-top{fill:color-mix(in srgb,var(--anatomy-shade-2) 62%,var(--anatomy-lit-top))}
.hwf-card[data-on] .gc-pcb>.iso-edge,.hwf-card[data-on]>.iso-edge{stroke-width:1.1px}
.hwf-card[data-on] .gc-finline{stroke:var(--anatomy-mid)}
.hwf-card[data-on] .gc-mesh{stroke:var(--anatomy-faint)}
.hwf-card[data-on] .gc-plan{stroke:var(--anatomy-lit-shade)}
</style>`,
  en: {
    title: "The card in the PC",
    readouts: readouts("en"),
    label:
      "A large graphics card lying down, fans up, in an exploded view on three levels. At the bottom, its circuit board: the GPU package and its bare die in the middle, eight GDDR7 memory chips around it, a ring of regulator stages, the 12V-2x6 connector and its cable, the bracket with three DisplayPort sockets and one HDMI socket, and the gold sixteen-lane edge facing the slot of a motherboard that carries a processor and a memory module. Above it, the vapour chamber, cut open at one corner, five heat pipes and two blocks of fins. At the top, the shroud and its three fans. Each step lights the parts at work and runs the commands, the current, the data, the heat or the image between them.",
    caption:
      "A card of the RTX 5080 class (378 mm² GPU, eight GDDR7 chips), opened on three levels: the board, the cooler, the shroud and its fans. The middle fins are removed and the vapour chamber is cut open at one corner to show the inside; the bracket is cut at half height. In front of the gold edge, the edge of a motherboard with its slot, the processor and the memory where the game writes its commands.",
  },
});
