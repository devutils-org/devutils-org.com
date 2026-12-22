// Phase « La carte et son port » (n01–n04) of the NIC page journey,
// drawn with the anatomy skill, framed by ../journey.mjs.
// The object: a low-profile two-port SFP28 card, PCIe x8, lying component side up (≈ 142 × 69 mm).
// Bracket and ports toward the viewer on the left, gold edge on the right, facing an x8 slot on a slice
// of motherboard (the top half of the slot is cut away over its contacts). An optical module is half
// inserted in one cage, whose roof is cut away; two LC fibres leave it. The heatsink is lifted over the
// Ethernet controller. Apart, at the same scale: a desktop's RJ45 jack and its small network chip.
// 1 world unit = 1 mm. x: from the top of the card to the slot; y: from the far end to the bracket.
import { journey } from "../journey.mjs";

// ---------- world ----------
const PB = 1.6; // top of the PCB
const CARD_X = 61, EDGE_X = 69, CARD_Y = 142;
const KEY = [84.2, 86.2]; // the key notch in the gold edge
const TAB = [45.5, 98.6];
const ASIC = { x: 21, y: 51, w: 26, d: 26, r: 0.8 };
const ASIC_H = 1.3;
const DIE = { x: 26, y: 56, w: 16, d: 16, r: 0.2 };
const DIE_Z = PB + ASIC_H;
const DIE_TOP = DIE_Z + 0.8;
const BLK = DIE_TOP + 0.4;
const SINK = { x: 14, y: 44, w: 40, d: 40, r: 1 };
const SINK_Z = 37;
const SINK_BASE = 2.6;
const FIN_H = 10;
const PINS = [[49, 40], [19, 88]]; // heatsink push pins, one per diagonal corner
const CAGE_W = 15, CAGE_Y = 95, CAGE_H = 9.8;
const CAGE_A = 6, CAGE_B = 27.5; // x of the two cages; the module is in A
const CZ = PB + CAGE_H;
const MOUTH = 145; // front of the cage noses
const BR = { x: -6, y: 142, w: 80, d: 1 };
const BR_Z = -3, BR_H = 18.4;
const MOD = { x: CAGE_A + 0.9, w: CAGE_W - 1.8, z: PB + 1, h: 8.2, y0: 117, y1: 173 }; // SFP28: 13.2 × 8.2 × 56 mm
const LC = [MOD.x + 3.5, MOD.x + 9.7]; // duplex LC, 6.25 mm apart
const LCZ = MOD.z + 3.8;
const SLOT = { x: 79, y: 42, w: 11, d: 60 };
const MB = { x: 90, y: 38, w: 1.6, d: 68 };
const MB_Z = [-19, 9];
const PC = { x: -79, y: 40, w: 40, d: 42 }; // slice of a desktop motherboard
const JACK = { x: -70, y: 61, w: 16, d: 21.5, r: 0.5 };
const JACK_H = 13.4;

const J = await journey({
  page: "nic",
  phase: "card",
  fit: [
    [PC.x, PC.y, 0], [PC.x, PC.y + PC.d, 0], [JACK.x, JACK.y, JACK_H + PB], [SINK.x, SINK.y, SINK_Z + 13],
    [-36, 180, 6], [LC[1], 200, 0], [MB.x + MB.w, MB.y, 0], [MB.x + MB.w, MB.y + MB.d, MB_Z[0]], [CARD_X, 0, 0],
  ],
  azimuth: 55,
  elevation: 38,
  width: 760,
  height: 480,
  pad: 13,
});
const { k, P, at, S, L, D, poly, card } = J;
const depth = (x, y, z = 0) => k.depthOf([x, y, z], P);
const slab = (plan, z, h, tone = "mid", steps = 2, bevel = 0.2, crease = "faint") => S(k.slabOf({ r: 0.2, ...plan }, z, h, P, steps, bevel), { tone, crease });
const cyl = (x, y, r, z, h, tone = "mid", crease = "faint") => S(k.cylinder(x, y, r, z, h, P, 24), { tone, crease });
const line2 = (pts, z = PB) => poly(pts.map(([x, y]) => [x, y, z]));
const face = (pts, shade) => `<path class="iso-shade" data-shade="${shade}" d="${poly(pts, true)}"/>`;
const rectY = (x0, x1, z0, z1, y) => [[x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1]]; // on a +y face
const rectX = (y0, y1, z0, z1, x) => [[x, y0, z0], [x, y1, z0], [x, y1, z1], [x, y0, z1]]; // on a +x face
const roundY = (x0, x1, z0, z1, y, r) => k.pathOf(k.roundedPlan({ x: x0, y: z0, w: x1 - x0, d: z1 - z0, r }, 4).map(([x, z]) => at([x, y, z])), true);
const hollow = (d) => `<path class="iso-shade nc-void" data-shade="0" d="${d}"/>`; // stays dark when its part is lit
const metal = (inner) => `<g class="nc-metal">${inner}</g>`;
const gold = (inner) => `<g class="nc-gold">${inner}</g>`;
const dark = (inner) => `<g class="nc-dark">${inner}</g>`;
const range = (n, f) => Array.from({ length: n }, (_, i) => f(i));

const mlcc = (cx, cy, along = "x", big = 1, z = PB) => {
  const [w, d] = along === "x" ? [1.6 * big, 0.9 * big] : [0.9 * big, 1.6 * big];
  return metal(slab({ x: cx - w / 2, y: cy - d / 2, w, d, r: 0 }, z, 0.8 * big, "mid", 1, 0, "none"));
};
// a small leaded chip: pins along its two y faces or two x faces, a pin-1 dot
function soic(p, h, n, side = "x", z = PB) {
  const pins = [];
  for (let i = 0; i < n; i++) {
    if (side === "x") { const y = p.y + ((i + 0.5) * p.d) / n - 0.22; pins.push({ x: p.x - 1, y, w: 1.1, d: 0.45 }, { x: p.x + p.w - 0.1, y, w: 1.1, d: 0.45 }); }
    else { const x = p.x + ((i + 0.5) * p.w) / n - 0.22; pins.push({ x, y: p.y - 1, w: 0.45, d: 1.1 }, { x, y: p.y + p.d - 0.1, w: 0.45, d: 1.1 }); }
  }
  const back = pins.filter((q) => (side === "x" ? q.x < p.x : q.y < p.y)), front = pins.filter((q) => !back.includes(q));
  const pin = (q) => metal(slab({ ...q, r: 0 }, z, 0.4, "mid", 1, 0, "none"));
  return back.map(pin).join("") + dark(slab(p, z + 0.15, h, "hi", 2, 0.25, "lo")) + front.map(pin).join("") + D([at([p.x + 1, p.y + 1, z + 0.15 + h])], { size: 0.8, tone: "hi" });
}

// ---------- the card: PCB, traces, gold edge ----------
const FINGERS = [...range(38, (i) => TAB[0] + 0.9 + i * 1), ...range(11, (i) => KEY[1] + 0.9 + i * 1)]; // 49 contacts per side
function laneY(i, tx) { return 48 + i * 4.4 + (tx ? 0 : 2.1); } // on the edge
function padY(i, tx) { return 53.2 + i * 2.8 + (tx ? 0 : 1.35); } // on the controller
function pcb() {
  const ring = [[0, 0], [CARD_X, 0], [CARD_X, TAB[0]], [EDGE_X - 0.8, TAB[0]], [EDGE_X, TAB[0] + 0.8], [EDGE_X, KEY[0] - 0.3], [CARD_X + 1, KEY[0]], [CARD_X + 1, KEY[1]], [EDGE_X, KEY[1] + 0.3], [EDGE_X, TAB[1] - 0.8], [EDGE_X - 0.8, TAB[1]], [CARD_X, TAB[1]], [CARD_X, CARD_Y], [0, CARD_Y]];
  const out = [`<path class="iso-halo" d="${k.haloOf({ x: 0, y: 0, w: CARD_X, d: CARD_Y, r: 1 }, -2, 2, P)}"/>`];
  out.push(card("nic-card", `<g class="nc-pcb">${S(k.extrude(ring, 0, PB, P, { convex: false }), { tone: "hi", crease: "mid" })}</g>` + L(poly([[CARD_X, 0, 0.8], [CARD_X, TAB[0], 0.8]]) + poly([[CARD_X, TAB[1], 0.8], [CARD_X, CARD_Y, 0.8]]), { tone: "faint" })));
  // mounting holes of the heatsink and tooling holes, ground stitching along the edges
  const holes = [...PINS, [4, 4], [57, 4]];
  out.push(L(holes.map(([x, y]) => k.ring(x, y, 2.3, PB, P, 24)).join(""), { tone: "mid" }), hollow(holes.map(([x, y]) => k.ring(x, y, 1.4, PB, P, 20)).join("")));
  out.push(D([...range(44, (i) => at([1.4, 9 + i * 3, PB])), ...range(17, (i) => at([8 + i * 2.8, 1.4, PB])), ...range(13, (i) => at([59.6, 8 + i * 2.8, PB]))], { size: 0.5, tone: "lo" }));
  // power plane outline around the regulators
  out.push(L(line2([[60, 99.5], [44.4, 99.5], [44.4, 139], [60, 139]]), { tone: "faint" }));
  // differential pairs: each cage to the controller (transmit and receive)
  const ser = [];
  [[CAGE_A + 7.5, 26], [CAGE_B + 7.5, CAGE_B + 7.5]].forEach(([x, xc]) => [-1.8, 1.8].forEach((o) => [-0.45, 0.45].forEach((g) => {
    const a = x + o + g, b = xc + o + g, y = 81.6 + o + g;
    ser.push(line2(a === b ? [[a, CAGE_Y], [a, ASIC.y + ASIC.d]] : [[a, CAGE_Y], [a, y + 1.5], [a + 1.5, y], [b - 1.5, y], [b, y - 1.5], [b, ASIC.y + ASIC.d]]));
  })));
  out.push(card("ethernet-controller", L(ser.join(""), { tone: "mid" })));
  // PCIe: 8 lanes, 2 pairs each, controller to the gold edge
  const pcie = [];
  for (let i = 0; i < 8; i++) for (const tx of [1, 0]) for (const g of [-0.3, 0.3]) {
    const a = padY(i, tx) + g, b = laneY(i, tx) + g;
    pcie.push(line2([[ASIC.x + ASIC.w, a], [49 , a], [55.6, b], [CARD_X + 1, b]]));
  }
  out.push(card("pcie-link", L(pcie.join(""), { tone: "mid" })));
  // 12 V: from the short section of the edge to the regulators, then to the controller
  out.push(card("card-power", range(3, (i) => `<path class="iso-top" d="${line2([[CARD_X + 1, 95 + i], [57 - i * 1.4, 95 + i], [57 - i * 1.4, 103], [56.2 - i * 1.4, 103], [56.2 - i * 1.4, 94.3 + i], [CARD_X + 1, 94.3 + i]])}Z"/>`).join("") + L(range(3, (i) => line2([[CARD_X + 1, 95 + i], [57 - i * 1.4, 95 + i], [57 - i * 1.4, 103]])).join("") + range(3, (i) => line2([[46.6 - i, 106], [46.6 - i, 84 + i], [43.6 - i, 81 + i], [43.6 - i, 77]])).join(""), { tone: "mid" })));
  // SPI bus: flash to controller
  out.push(card("nic-firmware", L(range(4, (i) => line2([[45, 27.6 + i * 1.27], [42.5 - i * 0.9, 27.6 + i * 1.27], [42.5 - i * 0.9, 51]])).join(""), { tone: "mid" })));
  // gold contacts on the edge
  const f = FINGERS.map((y) => ({ x: CARD_X + 1.6, y: y - 0.36, w: EDGE_X - CARD_X - 2.2, d: 0.72 }));
  out.push(card("edge-connector", gold(`<path class="iso-top" d="${f.map((p) => k.planOutline({ ...p, r: 0 }, PB, P, 1)).join("")}"/>` + L(f.map((p) => k.planOutline({ ...p, r: 0 }, PB, P, 1)).join(""), { tone: "mid" })) + L(poly([[EDGE_X, TAB[0] + 0.8, PB], [EDGE_X, KEY[0] - 0.3, PB]]) + poly([[EDGE_X, KEY[1] + 0.3, PB], [EDGE_X, TAB[1] - 0.8, PB]]), { tone: "hi", className: "iso-edge" })));
  return out.join("");
}

// ---------- parts standing on the card ----------
function controller() {
  const out = [];
  out.push(card("ethernet-controller", slab(ASIC, PB, 0.4, "lo", 2, 0, "none") + `<g class="nc-sub">${slab(ASIC, PB + 0.4, ASIC_H - 0.4, "hi", 2, 0.3, "lo")}</g>` + D([at([ASIC.x + 1.6, ASIC.y + ASIC.d - 1.6, DIE_Z])], { size: 1, tone: "hi" })));
  // decoupling on the package around the die
  const caps = [];
  for (let i = 0; i < 6; i++) caps.push([28.5 + i * 2.2, 53, "y"], [28.5 + i * 2.2, 75, "y"], [23, 58 + i * 2.2, "x"], [44.8, 58 + i * 2.2, "x"]);
  caps.sort((a, b) => depth(a[0], a[1]) - depth(b[0], b[1]));
  const near = ([x, y]) => x > 42 || y > 73;
  const cap = ([x, y, a]) => mlcc(x, y, a, 0.8, DIE_Z);
  out.push(card("ethernet-controller", caps.filter((c) => !near(c)).map(cap).join("")));
  out.push(card("ethernet-controller", metal(slab(DIE, DIE_Z, 0.8, "hi", 1, 0.2, "lo"))));
  // the blocks of the die the steps speak of, seen through the silicon
  const b = (x, y, w, d, ids, z = 0.4) => card(ids, slab({ x: DIE.x + x, y: DIE.y + y, w, d, r: 0.1 }, DIE_TOP, z, "mid", 1, 0, "faint"));
  out.push(b(0.8, 0.8, 5, 6.2, "ethernet-controller"));
  out.push(b(6.4, 0.8, 5.4, 6.2, "sr-iov ethernet-controller"));
  out.push(b(0.8, 7.6, 5, 5, "ethernet-controller"));
  out.push(b(6.4, 7.6, 5.4, 5, "mac-filter ethernet-controller"));
  out.push(card("sr-iov ethernet-controller", L(range(3, (i) => line2([[DIE.x + 6.4, DIE.y + 2.35 + i * 1.55], [DIE.x + 11.8, DIE.y + 2.35 + i * 1.55]], BLK)).join(""), { tone: "lo" })));
  out.push(card("mac-filter ethernet-controller", L(range(4, (i) => line2([[DIE.x + 7.5 + i * 1.08, DIE.y + 7.6], [DIE.x + 7.5 + i * 1.08, DIE.y + 12.6]], BLK)).join("") + range(3, (i) => line2([[DIE.x + 6.4, DIE.y + 8.85 + i * 1.25], [DIE.x + 11.8, DIE.y + 8.85 + i * 1.25]], BLK)).join(""), { tone: "lo" })));
  out.push(range(8, (i) => b(12.6, 0.8 + i * 1.5, 2.6, 1.1, "pcie-link ethernet-controller", 0.3)).join("")); // one PCIe lane each
  out.push(range(4, (i) => b(0.8 + i * 2.85, 13.4, 2.4, 1.8, "ethernet-controller", 0.3)).join("")); // port SerDes
  out.push(card("ethernet-controller", caps.filter(near).map(cap).join("")));
  return out.join("");
}
function choke(x, y) {
  const p = { x: x - 3.6, y: y - 3.6, w: 7.2, d: 7.2, r: 0.8 };
  return metal(slab({ x: x - 1.4, y: y - 4.1, w: 2.8, d: 8.2, r: 0 }, PB, 1.2, "mid", 1, 0, "none")) + slab(p, PB, 4.6, "hi", 3, 0.4, "lo") + L(k.planOutline(k.insetPlan(p, 1.3), PB + 4.6, P, 3), { tone: "lo" });
}
function canCap(x, y, r = 2.4, h = 5.2) {
  return slab({ x: x - r - 0.2, y: y - r - 0.2, w: 2 * r + 0.4, d: 2 * r + 0.4, r: 0.6 }, PB, 0.6, "lo", 2, 0, "none") + metal(cyl(x, y, r, PB + 0.6, h, "hi", "lo")) + L(k.ring(x, y, r - 0.5, PB + 0.6 + h, P, 22) + line2([[x - 1.2, y], [x + 1.2, y]], PB + 0.6 + h) + line2([[x, y - 1.2], [x, y + 1.2]], PB + 0.6 + h), { tone: "lo", free: true });
}
function cage(x, open) {
  const p = { x, y: CAGE_Y, w: CAGE_W, d: BR.y - CAGE_Y, r: 0 };
  const out = [];
  out.push(metal(S(k.slabOf(p, PB, CAGE_H, P, 1, 0.3), { tone: "hi", crease: "mid" })));
  // folded side: seam, press-fit pins, ventilation holes
  const X = x + CAGE_W;
  out.push(L(poly([[X, CAGE_Y, PB + 2], [X, BR.y, PB + 2]]), { tone: "lo" }));
  out.push(range(6, (i) => { const y = CAGE_Y + 5 + i * 7; return hollow(k.pathOf(k.circleRing(y, PB + 6, 1.3, 14).map(([u, z]) => at([X, u, z])), true)) + L(k.pathOf(k.circleRing(y, PB + 6, 1.3, 14).map(([u, z]) => at([X, u, z])), true), { tone: "lo" }); }).join(""));
  if (!open) {
    // roof: rows of ventilation holes, the stamped retaining spring
    const holes = [];
    for (let r = 0; r < 8; r++) for (let c = 0; c < 4; c++) holes.push([x + 3 + c * 3, CAGE_Y + 5 + r * 3]);
    out.push(hollow(holes.map(([a, b]) => k.ring(a, b, 0.9, CZ, P, 12)).join("")));
    out.push(L(k.planOutline({ x: x + 3.6, y: 126, w: 7.8, d: 12, r: 0.8 }, CZ, P, 3) + line2([[x + 6, 126], [x + 6, 135], [x + 9, 135], [x + 9, 126]], CZ), { tone: "mid" }));
    return out.join("");
  }
  // roof cut away: the 20-contact connector at the back, the end of the module arriving
  const h = { x: x + 1.4, y: CAGE_Y + 1.6, w: CAGE_W - 2.8, d: 39 };
  const hole = k.planOutline({ ...h, r: 0 }, CZ, P, 1);
  const x0 = x + 0.5, x1 = X - 0.5, y0 = CAGE_Y + 0.5, zf = PB + 0.5;
  const inside = [
    face([[x0, y0, zf], [x1, y0, zf], [x1, BR.y, zf], [x0, BR.y, zf]], 2),
    face(rectX(y0, BR.y, zf, CZ, x0), 0), face(rectY(x0, x1, zf, CZ, y0), 3),
    L(poly([[x0, y0, zf], [x0, y0, CZ]]) + poly([[x0, y0, zf], [x0, BR.y, zf]]) + poly([[x0, y0, zf], [x1, y0, zf]]), { tone: "lo" }),
    slab({ x: x + 2, y: CAGE_Y + 3, w: 11, d: 8, r: 0.3 }, zf, 5.6, "hi", 1, 0.2, "lo"),
    gold(range(10, (i) => slab({ x: x + 2.8 + i * 1, y: CAGE_Y + 4.5, w: 0.5, d: 6.5, r: 0 }, zf + 5.6, 0.3, "mid", 1, 0, "none")).join("")),
    face(rectY(x + 3, x + 12, zf + 2.2, zf + 3.8, CAGE_Y + 11), 0),
  ];
  const rear = [
    gold(slab({ x: MOD.x + 2, y: MOD.y0 - 5, w: 9.2, d: 5.2, r: 0 }, MOD.z + 2.6, 1, "hi", 1, 0, "lo") + L(range(9, (i) => line2([[MOD.x + 2.6 + i, MOD.y0 - 5], [MOD.x + 2.6 + i, MOD.y0]], MOD.z + 3.6)).join(""), { tone: "mid" })),
    metal(slab({ x: MOD.x, y: MOD.y0, w: MOD.w, d: MOD.y1 - MOD.y0, r: 0.6 }, MOD.z, MOD.h, "hi", 2, 0.3, "mid")),
    L(line2([[MOD.x + 1.6, MOD.y0], [MOD.x + 1.6, 142]], MOD.z + MOD.h) + line2([[MOD.x + MOD.w - 1.6, MOD.y0], [MOD.x + MOD.w - 1.6, 142]], MOD.z + MOD.h), { tone: "lo" }),
  ];
  return out.join("") + `<clipPath id="nc-hole"><path d="${hole}"/></clipPath><g clip-path="url(#nc-hole)">${inside.join("")}</g>` + `</g>` +
    card("transceiver", `<g clip-path="url(#nc-hole)"><g data-part="mod-in">${rear.join("")}</g></g>`) + `<g class="hwf-card" data-card="sfp-cage">` + L(hole, { tone: "mid", className: "iso-edge" });
}
function parts() {
  const items = [];
  const add = (x, y, svg) => items.push({ key: depth(x, y), svg });
  add(34, 64, controller());
  add(CAGE_A + 7, 120, card("sfp-cage", cage(CAGE_A, true)));
  add(CAGE_B + 7, 120, card("sfp-cage", cage(CAGE_B, false)));
  // regulators, beside the 12 V contacts: input cap, two phases
  add(55, 105.5, card("card-power", dark(slab({ x: 52.4, y: 103, w: 5.4, d: 5, r: 0.2 }, PB, 1, "hi", 1, 0.2, "lo")) + D([at([53.4, 104, PB + 1])], { size: 0.7, tone: "hi" })));
  add(48.4, 105.5, card("card-power", mlcc(48, 104, "x", 1.5) + mlcc(48, 107, "x", 1.5)));
  add(55, 113.5, card("card-power", choke(55.4, 113.5)));
  add(47.8, 113.5, card("card-power", canCap(47.8, 113.5)));
  add(55, 124, card("card-power", choke(55.4, 123.5)));
  add(47.8, 123.5, card("card-power", canCap(47.8, 123.5)));
  add(55, 132, card("card-power", dark(slab({ x: 52.4, y: 129.4, w: 5.4, d: 5, r: 0.2 }, PB, 1, "hi", 1, 0.2, "lo")) + D([at([53.4, 130.4, PB + 1])], { size: 0.7, tone: "hi" })));
  add(48, 131, card("card-power", mlcc(48, 130, "x", 1.5) + mlcc(48, 133, "x", 1.5)));
  // the firmware flash and its two small neighbours
  add(50, 29.5, card("nic-firmware", soic({ x: 46.2, y: 26.6, w: 6, d: 6, r: 0.2 }, 2, 4)));
  add(56, 28, card("nic-firmware", mlcc(56.6, 27.5, "y") + mlcc(56.6, 31, "y")));
  // reference crystal, board management chip, debug header, a few passives at the far end
  add(39, 12, metal(slab({ x: 35, y: 9, w: 5, d: 3.2, r: 0.5 }, PB, 1, "hi", 2, 0.2, "lo")));
  add(35, 14.4, mlcc(35.4, 15) + mlcc(38.8, 15));
  add(48, 14, dark(slab({ x: 44.5, y: 8, w: 8, d: 8, r: 0.3 }, PB + 0.1, 1, "hi", 1, 0.2, "lo")) + D([...range(7, (i) => at([53.3, 9 + i, PB])), ...range(7, (i) => at([45.5 + i, 16.8, PB])), at([45.8, 9.3, PB + 1.1])], { size: 0.7, tone: "mid" }));
  add(57.5, 14, slab({ x: 55.6, y: 9, w: 3, d: 13, r: 0.2 }, PB, 2, "mid", 1, 0.1) + gold(range(5, (i) => slab({ x: 56.8, y: 10.3 + i * 2.54, w: 0.64, d: 0.64, r: 0 }, PB + 2, 3.4, "hi", 1, 0, "none")).join("")));
  for (const [x, y, a] of [[30, 20, "x"], [30, 23, "x"], [30, 26, "x"], [36, 22, "y"], [39, 22, "y"], [47, 20, "x"], [50, 20, "x"], [53, 20.5, "x"], [55, 38, "y"], [57.4, 38, "y"], [52, 38, "y"], [53, 45.5, "y"]]) add(x, y, mlcc(x, y, a));
  for (const [x, y, a] of [[17, 53, "x"], [17, 56, "x"], [17, 59, "x"], [17, 65, "x"], [17, 68, "x"], [17, 71, "x"], [13, 58, "y"], [13, 62, "y"], [13, 66, "y"], [9, 78, "x"], [9, 81, "x"], [9, 84, "x"]]) add(x, y, mlcc(x, y, a, 1.2));
  add(7, 72, dark(slab({ x: 4.6, y: 68, w: 5, d: 5, r: 0.2 }, PB, 1, "hi", 1, 0.2, "lo")));
  // the AC coupling capacitors of the 8 transmit lanes
  for (let i = 0; i < 8; i++) for (const g of [-0.55, 0.55]) add(58, laneY(i, 1) + g, card("pcie-link", metal(slab({ x: 57.2, y: laneY(i, 1) + g - 0.35, w: 1.4, d: 0.7, r: 0 }, PB, 0.6, "mid", 1, 0, "none"))));
  items.sort((a, b) => a.key - b.key);
  return items.map((i) => i.svg).join("");
}

// ---------- bracket and the cage noses in front of it ----------
const LEDS = [[24.3, 5], [24.3, 9]];
function bracket() {
  const out = [], Y = BR.y + BR.d;
  const Z1 = BR_Z + BR_H;
  // the tongue that enters the case, on the slot side
  const plate = metal(slab({ x: BR.x + BR.w - 0.2, y: BR.y, w: 7, d: BR.d, r: 0 }, BR_Z + 4, 10, "hi", 1, 0, "mid") + slab({ ...BR, r: 0 }, BR_Z, BR_H, "hi", 1, 0, "mid"));
  out.push(plate);
  // the flange that is screwed to the case, folded outward
  // ventilation slots
  const slots = [];
  for (let i = 0; i < 5; i++) for (const [a, b] of [[-0.4, 5.2], [7, 12.6]]) slots.push([47 + i * 4.2, 49.2 + i * 4.2, a, b]);
  out.push(hollow(slots.map(([x0, x1, z0, z1]) => roundY(x0, x1, z0, z1, Y, 1.1)).join("")) + L(slots.map(([x0, x1, z0, z1]) => roundY(x0, x1, z0, z1, Y, 1.1)).join(""), { tone: "mid" }));
  // screws of the bracket into the card tabs
  out.push([[70.6, 6]].map(([x, z]) => L(roundY(x - 1.7, x + 1.7, z - 1.7, z + 1.7, Y, 1.7), { tone: "mid" }) + L(poly([[x - 1, Y, z - 1], [x + 1, Y, z + 1]]), { tone: "mid", free: true })).join(""));
  return card("nic-card", out.join("")) + `<g class="nc-led" data-part="led">${LEDS.map(([x, z]) => `<path d="${roundY(x - 0.9, x + 0.9, z - 0.9, z + 0.9, Y, 0.9)}"/>`).join("")}</g>`;
}
function flange() {
  const Y = BR.y + BR.d, x = BR.x;
  return card("nic-card", metal(slab({ x, y: Y - 0.1, w: 1, d: 11, r: 0 }, BR_Z, BR_H, "hi", 1, 0, "mid") + hollow(poly(k.roundedPlan({ x: Y + 4.4, y: BR_Z + 6.6, w: 5, d: 5, r: 2.5 }, 6).map(([u, z]) => [x + 1, u, z]), true)) + L(poly(k.roundedPlan({ x: Y + 4.4, y: BR_Z + 6.6, w: 5, d: 5, r: 2.5 }, 6).map(([u, z]) => [x + 1, u, z]), true), { tone: "mid" })));
}
function nose(x, id) {
  const out = [];
  const p = { x: x - 0.4, y: BR.y + BR.d, w: CAGE_W + 0.8, d: MOUTH - BR.y - BR.d, r: 0 };
  const z0 = PB - 0.4, z1 = CZ + 0.4;
  out.push(metal(slab(p, z0, z1 - z0, "hi", 1, 0, "mid")));
  // EMI spring fingers around the nose
  out.push(L(range(8, (i) => poly([[p.x + 1.4 + i * 1.86, p.y + 0.15, z1], [p.x + 1.4 + i * 1.86, MOUTH - 0.15, z1]])).join("") + range(4, (i) => poly([[p.x + p.w, p.y + 0.2, z0 + 2 + i * 2.1], [p.x + p.w, MOUTH - 0.2, z0 + 2 + i * 2.1]])).join(""), { tone: "lo" }));
  // the opening: floor and the wall that face the viewer, the connector at the back
  const a = x + 0.5, b = x + CAGE_W - 0.5, c = PB + 0.6, d = CZ - 0.5, back = 112;
  const o = poly(rectY(a, b, c, d, MOUTH), true);
  out.push(`<clipPath id="nc-m${id}"><path d="${o}"/></clipPath><g clip-path="url(#nc-m${id})">${face(rectY(a, b, c, d, MOUTH), 0)}${face([[a, back, c], [b, back, c], [b, MOUTH, c], [a, MOUTH, c]], 3)}${face(rectX(back, MOUTH, c, d, a), 1)}${L(poly([[a, back, c], [a, MOUTH, c]]) + range(5, (i) => poly([[a + 2.3 * (i + 1), back, c], [a + 2.3 * (i + 1), MOUTH, c]])).join(""), { tone: "lo" })}</g>`);
  out.push(L(o, { tone: "hi", className: "iso-edge" }));
  return card("sfp-cage", out.join(""));
}

// ---------- the optical module, half inserted, and its fibres ----------
const SLIDE = 6; // travel of the insertion shown on the first step
function moduleOut() {
  const zt = MOD.z + MOD.h, X = MOD.x + MOD.w;
  const body = [];
  body.push(metal(slab({ x: MOD.x, y: MOUTH - 14, w: MOD.w, d: MOD.y1 - MOUTH + 14, r: 0.5 }, MOD.z, MOD.h, "hi", 2, 0.3, "mid")));
  // printed label on the top, side groove
  body.push(L(k.planOutline({ x: MOD.x + 1.6, y: MOUTH - 12, w: MOD.w - 3.2, d: 30, r: 0.4 }, zt, P, 2), { tone: "mid" }) + L(range(4, (i) => line2([[MOD.x + 3.2 + i * 1.9, MOUTH + 3], [MOD.x + 3.2 + i * 1.9, MOUTH + [14, 10, 14, 7][i]]], zt)).join(""), { tone: "lo", free: true }));
  body.push(L(poly([[X, MOUTH - 14, MOD.z + 2.4], [X, MOD.y1 - 6, MOD.z + 2.4], [X, MOD.y1 - 6, zt]]), { tone: "lo" }));
  // the bail latch: arms on the sides and a bar over the front
  body.push(slab({ x: MOD.x - 0.3, y: MOD.y1 - 5.4, w: MOD.w + 0.6, d: 2.6, r: 0.4 }, zt, 1, "hi", 2, 0.2, "lo") + slab({ x: X, y: MOD.y1 - 5.4, w: 0.7, d: 2.6, r: 0 }, MOD.z + 1.4, zt - MOD.z - 0.4, "hi", 1, 0, "lo") + D([at([X + 0.7, MOD.y1 - 4.1, MOD.z + 2.8])], { size: 0.9, tone: "hi" }));
  const Y = MOD.y1;
  body.push(LC.map((x) => hollow(poly(rectY(x - 2.7, x + 2.7, MOD.z + 0.9, MOD.z + 7.2, Y), true)) + L(poly(rectY(x - 2.7, x + 2.7, MOD.z + 0.9, MOD.z + 7.2, Y), true), { tone: "mid" })).join(""));
  const clip = k.pathOf(hull([MOD.x - 1, X + 1].flatMap((x) => [MOUTH, Y + 30].flatMap((y) => [MOD.z, zt + (y > MOUTH ? 2 : 0)].map((z) => at([Math.min(Math.max(x, y > MOUTH ? -99 : MOD.x), y > MOUTH ? 99 : X), y, z])))), 0), true);
  const plugs = LC.map((x) => {
    const y = Y - 0.1;
    const seg = (w, h, y0, d, tone = "hi") => slab({ x: x - w / 2, y: y0, w, d, r: 0.3 }, LCZ - h / 2, h, tone, 2, 0.15, "lo");
    return seg(4.6, 5, y, 9.5) + slab({ x: x - 1, y: y + 0.6, w: 2, d: 7, r: 0.2 }, LCZ + 2.5, 0.9, "mid", 1, 0.1) + seg(3.6, 3.8, y + 9.5, 1.6, "mid") + seg(3, 3, y + 11.1, 2) + seg(2.8, 2.8, y + 13.3, 1.8) + seg(2.6, 2.6, y + 15.3, 1.8);
  });
  return card("transceiver", `<clipPath id="nc-mouth"><path d="${clip}"/></clipPath><g clip-path="url(#nc-mouth)"><g data-part="mod-out">${body.join("")}</g></g>`) +
    card("fiber", `<g data-part="fibre">${[0, 1].map((i) => plugs[i] + fibre(i)).join("")}</g>`);
}
function hull(points) {
  const pts = [...points].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const half = (list) => { const h = []; for (const p of list) { while (h.length >= 2 && cr(h[h.length - 2], h[h.length - 1], p) <= 0) h.pop(); h.push(p); } return h.slice(0, -1); };
  return [...half(pts), ...half(pts.reverse())];
}
// centre line of a fibre: straight out of its boot, then a wide bend back toward the left
function fibreLine(i) {
  const x = LC[i], y = MOD.y1 + 17, R = 13 + (i ? 6.2 : 0), pts = [[x, y - 1, LCZ]];
  for (let s = 0; s <= 14; s++) { const a = (s / 14) * (Math.PI / 2); pts.push([x - R + R * Math.cos(a), y + R * Math.sin(a), LCZ]); }
  const [, ey] = pts[pts.length - 1], R2 = 24;
  const RR = R2 + (i ? 6.2 : 0);
  for (let s = 0; s <= 14; s++) { const a = (s / 14) * (Math.PI * 0.55); pts.push([-7 - RR * Math.sin(a), ey - RR + RR * Math.cos(a), LCZ]); }
  return pts;
}
function fibre(i) {
  const c = fibreLine(i).map(at), r = 1.0 * Math.abs(at([0, 0, 1])[1] - at([0, 0, 0])[1]) * 1.15;
  const side = (s) => c.map((p, j) => { const a = c[Math.max(0, j - 1)], b = c[Math.min(c.length - 1, j + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [p[0] - ((b[1] - a[1]) / l) * r * s, p[1] + ((b[0] - a[0]) / l) * r * s]; });
  const A = side(1), B = side(-1);
  return `<g mask="url(#nc-fade)"><path class="iso-top" d="${k.pathOf([...A, ...[...B].reverse()], true)}"/>${L(k.pathOf(A) + k.pathOf(B), { tone: "hi", className: "iso-edge" })}${L(k.pathOf(side(0.35)), { tone: "lo" })}</g>`;
}
function fadeMask() {
  const [a, b] = [0, 1].map((i) => fibreLine(i).map(at).pop()), e = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  return `<defs><radialGradient id="nc-fadeg" gradientUnits="userSpaceOnUse" cx="${e[0].toFixed(1)}" cy="${e[1].toFixed(1)}" r="70"><stop offset="0.17" stop-color="#000"/><stop offset="1" stop-color="#fff"/></radialGradient><mask id="nc-fade" maskUnits="userSpaceOnUse" x="-60" y="-60" width="900" height="720"><rect x="-60" y="-60" width="900" height="720" fill="url(#nc-fadeg)"/></mask></defs>`;
}

// ---------- the slot and its slice of motherboard ----------
function slot() {
  const out = [];
  const X = MB.x + MB.w;
  const zl = -3.2, zm = -0.1, zt = 4.8;
  const ids = "pcie-link";
  // lower half of the slot, its spring contacts, then what is left of the upper half
  out.push(slab({ ...SLOT, r: 0.3 }, zl, zm - zl, "hi", 1, 0, "lo"));
  const cts = FINGERS.map((y) => slab({ x: SLOT.x + 1.6, y: y - 0.33, w: 8.6, d: 0.66, r: 0 }, zm, 0.7, "mid", 1, 0, "none"));
  out.push(gold(cts.slice(0, 38).join("")));
  out.push(slab({ x: SLOT.x, y: SLOT.y, w: SLOT.w, d: 3, r: 0.3 }, zm, zt - zm, "hi", 1, 0.2, "lo"));
  const up = { x: SLOT.x, y: KEY[0], w: SLOT.w, d: SLOT.y + SLOT.d - KEY[0], r: 0.3 };
  out.push(slab(up, zm, zt - zm, "hi", 1, 0.2, "lo") + L(range(11, (i) => line2([[SLOT.x + 3, KEY[1] + 0.9 + i], [SLOT.x + 9, KEY[1] + 0.9 + i]], zt)).join(""), { tone: "lo", free: true }));
  // the board stands behind it: we see its back, with the solder tails and the lanes leaving for the processor
  const b = [];
  b.push(`<g class="nc-pcb nc-back">${slab({ ...MB, r: 0 }, MB_Z[0], MB_Z[1] - MB_Z[0], "hi", 1, 0, "mid")}</g>`);
  b.push(D(FINGERS.flatMap((y) => [at([X, y, -1.6]), at([X, y, 3.2])]), { size: 0.75, tone: "hi" }));
  const tr = [];
  for (let i = 0; i < 8; i++) for (const tx of [1, 0]) for (const g of [-0.32, 0.32]) {
    const y = laneY(i, tx) + g, y2 = 50 + i * 4 + (tx ? 0 : 1.8) + g;
    tr.push(poly([[X, y, -2.4], [X, y, -7], [X, y2, -11], [X, y2, MB_Z[0]]]));
  }
  b.push(L(tr.join(""), { tone: "mid" }));
  out.push(b.join(""));
  // the 12 V plane that feeds the short section
  return card(ids, out.join("")) + card("card-power", `<path class="iso-top" d="${poly(rectX(93.4, 97.6, MB_Z[0], -3, X), true)}"/>` + L(poly([[X, 93.4, MB_Z[0]], [X, 93.4, -3], [X, 97.6, -3], [X, 97.6, MB_Z[0]]]), { tone: "mid" }));
}

// ---------- the heatsink, lifted ----------
function heatsink() {
  const out = [], z = SINK_Z;
  const ear = ([x, y], front) => {
    const p = front ? { x: x - 4, y: SINK.y + SINK.d - 0.2, w: 8, d: y + 4 - SINK.y - SINK.d, r: 1.4 } : { x: x - 4, y: y - 4, w: 8, d: SINK.y - y + 4.2, r: 1.4 };
    const spring = L(range(4, (i) => k.sideArc(x, y, 1.8, z + SINK_BASE + 0.8 + i * 1.1, P, 12)).join(""), { tone: "hi" });
    return cyl(x, y, 1, z - 9, 9, "mid", "none") + cyl(x, y, 1.5, z - 9, 2, "mid", "none") + slab(p, z, SINK_BASE, "hi", 3, 0.2, "lo") + cyl(x, y, 1, z + SINK_BASE, 5, "mid", "none") + spring + cyl(x, y, 2.7, z + SINK_BASE + 5, 1.4, "hi", "lo") + L(k.ring(x, y, 1.3, z + SINK_BASE + 6.4, P, 16), { tone: "lo" });
  };
  out.push(ear(PINS[0], false));
  out.push(slab(SINK, z, SINK_BASE, "hi", 2, 0.2, "lo"));
  const n = 14, step = (SINK.w - 1.2) / (n - 1);
  for (let i = 0; i < n; i++) out.push(metal(slab({ x: SINK.x + i * step, y: SINK.y + 0.6, w: 1.2, d: SINK.d - 1.2, r: 0 }, z + SINK_BASE, FIN_H, "hi", 1, 0, "lo")));
  out.push(ear(PINS[1], true));
  const guides = L(PINS.map(([x, y]) => poly([[x, y, PB], [x, y, z - 9]])).join(""), { tone: "hi", dotted: true });
  return card("card-power", guides + out.join(""));
}

// ---------- apart: the network port of a desktop, same scale ----------
const LOM = { x: -64, y: 47, w: 7, d: 7, r: 0.3 };
function desktop() {
  const { x, y, w, d } = PC, out = [];
  const ring = [[x, y + 4], [x + 9, y], [x + 17, y + 3], [x + 26, y - 1], [x + w, y + 3], [x + w - 2, y + 14], [x + w + 1, y + 26], [x + w - 1, y + d], [x, y + d]];
  out.push(`<g class="nc-pcb">${S(k.extrude(ring, 0, PB, P, { convex: false }), { tone: "hi", crease: "mid" })}</g>`);
  // four pairs from the chip to the jack
  out.push(L(range(4, (i) => [-0.35, 0.35].map((g) => line2([[LOM.x + 1 + i * 1.7 + g, LOM.y + 7], [LOM.x + 1 + i * 1.7 + g, 57], [JACK.x + 3.4 + i * 3 + g, 59.5], [JACK.x + 3.4 + i * 3 + g, JACK.y]])).join("")).join("") + range(3, (i) => line2([[LOM.x + 7, 49 + i * 1.4], [x + w - 1.6, 49 + i * 1.4]])).join(""), { tone: "mid" }));
  out.push(mlcc(-68, 48) + mlcc(-68, 51));
  out.push(dark(slab(LOM, PB, 1, "hi", 1, 0.2, "lo")) + D([at([LOM.x + 1.2, LOM.y + 1.2, PB + 1]), ...range(6, (i) => at([LOM.x + 7.6, LOM.y + 1 + i, PB])), ...range(6, (i) => at([LOM.x + 1 + i, LOM.y + 7.6, PB]))], { size: 0.7, tone: "mid" }));
  out.push(metal(slab({ x: -53, y: 52, w: 5, d: 3.2, r: 0.5 }, PB, 1, "hi", 2, 0.2, "lo")));
  // the shielded jack
  const z = PB + JACK_H, Y = JACK.y + JACK.d;
  out.push(metal(S(k.slabOf(JACK, PB, JACK_H, P, 1, 0.3), { tone: "hi", crease: "mid" })));
  out.push(L(k.planOutline({ x: JACK.x + 5, y: JACK.y + 9, w: 6, d: 8, r: 0.5 }, z, P, 2) + line2([[JACK.x + 6.6, 78], [JACK.x + 6.6, 72], [JACK.x + 9.4, 72], [JACK.x + 9.4, 78]], z), { tone: "mid" }));
  const X = JACK.x + JACK.w;
  out.push(L(poly([[X, JACK.y + 12, PB + 3], [X, JACK.y + 12, PB + 9], [X, JACK.y + 16, PB + 9], [X, JACK.y + 16, PB + 3]], true) + poly([[X, JACK.y, PB + 1.6], [X, Y, PB + 1.6]]), { tone: "lo" }));
  // the mouth, with the notch for the latch and the 8 contacts
  const cx = JACK.x + JACK.w / 2, m = [[-5.9, 3], [5.9, 3], [5.9, 9.6], [3.2, 9.6], [3.2, 11], [1.6, 11], [1.6, 12.2], [-1.6, 12.2], [-1.6, 11], [-3.2, 11], [-3.2, 9.6], [-5.9, 9.6]].map(([u, v]) => [cx + u, Y, PB - 1.4 + v]);
  const mouth = poly(m, true);
  const f = PB + 0.4;
  out.push(`<clipPath id="nc-rj"><path d="${mouth}"/></clipPath>${hollow(mouth)}<g clip-path="url(#nc-rj)">${face([[cx - 6, Y - 12, f + 1.2], [cx + 6, Y - 12, f + 1.2], [cx + 6, Y, f + 1.2], [cx - 6, Y, f + 1.2]], 2)}${gold(range(8, (i) => slab({ x: cx - 3.9 + i * 1.02, y: Y - 7, w: 0.5, d: 6, r: 0 }, f + 2.6, 0.3, "hi", 1, 0, "none")).join(""))}</g>` + L(mouth, { tone: "hi", className: "iso-edge" }));
  // its two lamps
  out.push(L([[-7, -4.6], [4.6, 7]].map(([a, b]) => poly(rectY(cx + a, cx + b, PB + 10.4, PB + 12.4, Y), true)).join(""), { tone: "mid" }));
  return card("copper-port", out.join(""));
}

// ---------- paths for each step ----------
const MODC = MOD.x + MOD.w / 2, MT = MOD.z + MOD.h;
const PATHS = {
  // fibre → LC plug → module → its electrical end → the connector of the cage
  n01: [...fibreLine(1).slice(3).reverse(), [LC[1], MOD.y1 + 9, LCZ + 2.5], [LC[1], MOD.y1, MT], [MODC, MOUTH, MT], [MODC, 137, MT], [MODC, MOD.y0, MT], [MODC, MOD.y0 - 5, MOD.z + 3.6], [MODC, CAGE_Y + 8, PB + 6.4]],
  // cage connector → differential pair → controller
  n02: [[MODC, CAGE_Y + 8, PB + 6.4], [MODC + 1.8, CAGE_Y, PB], [MODC + 1.8, 84.9, PB], [MODC + 3.3, 83.4, PB], [26.3, 83.4, PB], [27.8, 81.9, PB], [27.8, 77, PB], [27.8, 76, DIE_Z], [28.3, 70.4, BLK], [34, 64, BLK]],
  // 12 V: slot → edge → regulator → controller; then the data: controller → lanes → edge → slot → motherboard
  n03: [[MB.x + MB.w, 95.5, -14], [MB.x + MB.w, 95.5, 2, "hide"], [EDGE_X, 95.5, PB], [57, 95.5, PB], [55.4, 103, PB], [55.4, 113.5, PB + 4.6], [47.8, 113.5, PB + 5.8], [45.6, 104, PB], [45.6, 85, PB], [42.6, 81, PB], [42.6, 77, DIE_Z], [40.4, 66, BLK], [47, padY(5, 1), PB], [49, padY(5, 1), PB], [55.6, laneY(5, 1), PB], [EDGE_X, laneY(5, 1), PB], [SLOT.x + 1.6, laneY(5, 1), 0.6], [SLOT.x + 9, laneY(5, 1), 0.6], [MB.x + MB.w, laneY(5, 1), -2, "hide"], [MB.x + MB.w, laneY(5, 1), -7], [MB.x + MB.w, 70, -11], [MB.x + MB.w, 70, MB_Z[0]]],
  // flash → SPI → controller: the filters, then the virtual cards
  n04: [[49.2, 29.6, PB + 2.2], [45, 29.6, PB], [41, 29.6, PB], [41, 51, PB], [40.6, 54, DIE_Z], [39, 58, BLK], [35.1, 60, BLK], [35.1, 66, BLK]],
};
J.write({
  file: "card",
  fig: "Fig 1",
  title: "La carte et son port",
  label:
    "Une carte réseau à deux ports SFP28 posée à plat, composants vers le haut. À gauche, son équerre métallique et ses deux cages : l'une est vide, l'autre reçoit un module optique à moitié enfoncé, d'où partent deux fibres. Au milieu, le contrôleur Ethernet, son radiateur à ailettes soulevé au-dessus de lui. À côté, les régulateurs et la mémoire flash. À droite, le bord doré PCI Express face à son slot, dont le dessus est coupé pour montrer les contacts, sur une tranche de carte mère. À part, à la même échelle, la prise RJ45 et la petite puce réseau d'un PC de bureau. Chaque étape allume les pièces qui travaillent et fait courir le signal ou le courant entre elles.",
  caption:
    "Une carte 2 × 25 Gbit/s au format court, d'environ 142 × 69 mm. Le module optique est à moitié sorti de sa cage, dont le toit est coupé ; le radiateur est soulevé et la carte est sortie de son slot. La puce est montrée nue, avec un découpage en blocs simplifié. En haut à gauche, à la même échelle, la prise RJ45 et la puce réseau d'un PC de bureau.",
  body: [fadeMask(), desktop(), pcb(), parts(), flange(), bracket(), nose(CAGE_A, "a"), nose(CAGE_B, "b"), moduleOut(), slot(), heatsink()],
  paths: PATHS,
  readouts: {
    n01: "≈ 5 ns/m · 20 m → 100 ns",
    n02: "2 ports × 25 Gbit/s",
    n03: "12 V · ≈ 15,8 Go/s > 6,25",
    n04: "MAC : 48 bits, une par port",
  },
  holds: { n01: 2.2 },
  anchors: {
    fiber: fibreLine(0)[12],
    transceiver: [MODC, 160, MT],
    "sfp-cage": [CAGE_B + 7.5, 118, CZ],
    "nic-card": [66, BR.y + 1, BR_Z + BR_H],
    "ethernet-controller": [DIE.x + 3, DIE.y + 10, BLK],
    "copper-port": [JACK.x + 8, JACK.y + 6, PB + JACK_H],
    "card-power": [55.4, 118, PB + 4.6],
    "edge-connector": [EDGE_X - 3, 52, PB],
    "pcie-link": [MB.x + MB.w, 60, -9],
    "nic-firmware": [49.2, 29.6, PB + 2.2],
    "mac-filter": [DIE.x + 9.1, DIE.y + 10, BLK],
    "sr-iov": [DIE.x + 9.1, DIE.y + 4, BLK],
  },
  extraLive: `
const modIn = svg.querySelector('[data-part="mod-in"]'), modOut = svg.querySelector('[data-part="mod-out"]'), fib = svg.querySelector('[data-part="fibre"]');
const led = svg.querySelector('[data-part="led"]');
const axis = axisVector(P, [0, 1, 0]);
let out = 0, time = 0;
const ease = (t) => { t = Math.min(1, Math.max(0, t)); return t * t * (3 - 2 * t); };
// step 1: the module slides into its cage before the light arrives; it comes back out a little at the end of the loop
function phaseFrame({ index, d, total, speed, dt, calm, after }) {
  const t = d / speed;
  out = calm || index !== 0 ? (calm ? 0 : out * Math.max(0, 1 - dt * 6)) : after > 1.2 ? ${SLIDE} * ease((after - 1.2) / 0.9) : ${SLIDE} * (1 - ease(t / 0.7));
  const move = "translate(" + (axis[0] * out).toFixed(2) + " " + (axis[1] * out).toFixed(2) + ")";
  modIn.setAttribute("transform", move); modOut.setAttribute("transform", move); fib.setAttribute("transform", move);
  time += dt;
  // the activity lamp follows the traffic
  led.style.opacity = calm ? "1" : (index === 0 && after < 0 ? 0.35 : 0.68 + 0.32 * Math.sin(time * 5)).toFixed(2);
}
`,
  extraCss: `<style>
.nc-pcb .iso-top{fill:color-mix(in srgb,var(--anatomy-shade-3) 60%,var(--anatomy-top))}
.nc-back .iso-shade:where([data-shade="0"]){fill:var(--anatomy-shade-3)}
.hwf-card[data-on] .nc-pcb .iso-top{fill:color-mix(in srgb,var(--anatomy-lit-shade) 70%,var(--anatomy-shade-2))}
.nc-sub .iso-top{fill:var(--anatomy-shade-2)}
.nc-dark .iso-top{fill:var(--anatomy-shade-1)}
.nc-metal .iso-top{fill:color-mix(in srgb,var(--anatomy-top) 60%,var(--anatomy-mid))}
.nc-metal .iso-shade:where([data-shade="3"]){fill:color-mix(in srgb,var(--anatomy-shade-3) 72%,var(--anatomy-mid))}
.nc-metal .iso-shade:where([data-shade="0"]){fill:var(--anatomy-shade-3)}
.hwf-figure .nc-void.nc-void{fill:var(--anatomy-shade-0)}
.nc-gold .iso-top{fill:color-mix(in srgb,var(--anatomy-top) 35%,#d8b36c)}
.nc-led path{fill:var(--anatomy-green);stroke:none}
</style>`,
  en: {
    title: "The card and its port",
    readouts: { n01: "≈ 5 ns/m · 20 m → 100 ns", n02: "2 ports × 25 Gbit/s", n03: "12 V · ≈ 15.8 GB/s > 6.25", n04: "MAC: 48 bits, one per port" },
    label:
      "A network card with two SFP28 ports lying flat, components up. On the left, its metal bracket and its two cages: one is empty, the other holds an optical module pushed halfway in, with two fibres leaving it. In the middle, the Ethernet controller, its finned heatsink lifted above it. Beside it, the regulators and the flash memory. On the right, the gold PCI Express edge facing its slot, cut open to show the contacts, on a slice of motherboard. Apart, at the same scale, the RJ45 jack and the small network chip of a desktop PC. Each step lights the parts at work and runs the signal or the current between them.",
    caption:
      "A 2 × 25 Gbit/s low-profile card, about 142 × 69 mm. The optical module is halfway out of its cage, whose roof is cut away; the heatsink is lifted and the card is out of its slot. The chip is shown bare, with a simplified block layout. Top left, at the same scale, the RJ45 jack and the network chip of a desktop PC.",
  },
});
