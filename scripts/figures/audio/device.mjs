// Phase « La carte son, ouverte » (s01–s05) of the sound card page journey, framed by ../journey.mjs.
// The object: a small USB sound card with its lid off (lying on the right) and its front plate pulled
// forward. Digital side at the back left, converter in the middle, analogue side on the right and in front.
// The headphone plug waits in front of its socket. 1 world unit = 1 mm; z = 0 is the top of the board.
import { journey } from "../journey.mjs";
import { scene } from "./lib/common.mjs";

const W = 104, H = 74; // board
const FP = 95; // where the front plate stands once pulled forward
const LID = { x: 121, y: -8, w: 112, d: 86, r: 2 };

const J = await journey({
  page: "audio", phase: "device",
  fit: [[-5, FP + 4, -8], [LID.x + LID.w, LID.y, -8], [LID.x, LID.y, 18], [LID.x + LID.w, LID.y + LID.d, -8], [-5, -5, 21], [-27, -30, 3], [70, 188, -8], [108, FP + 14, -8]],
  azimuth: 60, elevation: 42, width: 760, height: 500, pad: 14,
});
const { k, P, at, L, D, poly, card, write, range, wrap, box, slab, cyl, top, outline, area, onX, onY, tube, curve, painter, lathe, lie, discY, chip, smd, can, CSS } = scene(J);
const { put, flush } = painter("device");
const B = (x, y, w, d, z0, z1, svg) => put([x, x + w, y, y + d, z0, z1], svg);

// ---------- chassis ----------
const BASE = { x: -4, y: -5, w: W + 8, d: H + 8, r: 1.5 };
const chassis = () => `<path class="iso-halo" d="${k.haloOf(BASE, -10, 4, P)}"/>` + card("enclosure usb-dac", wrap("au-metal", slab(BASE, -8, 1.6, "hi", { steps: 4 })) + L(outline(k.insetPlan(BASE, 2.4), -6.4), { tone: "lo" }));
const walls = () => {
  const m = (s) => card("enclosure usb-dac", wrap("au-metal", s));
  B(-4, -2.6, 2, H + 5.4, -6.4, 4, m(slab(box(-4, -2.6, 2, H + 5.4, 0.2), -6.4, 10.4)));
  B(W + 2, -2.6, 2, H + 5.4, -6.4, 4, m(slab(box(W + 2, -2.6, 2, H + 5.4, 0.2), -6.4, 10.4)));
  // back plate, with the two line sockets and the USB opening showing on its inner side
  B(-4, -5, W + 8, 2.4, -6.4, 20, m(slab(box(-4, -5, W + 8, 2.4, 0.4), -6.4, 26.4, "hi", { inner: L(poly([[-4, -2.6, 17.6], [W + 4, -2.6, 17.6]]), { tone: "faint" }) })));
};
const posts = () => card("enclosure", [[4, 4], [W - 4, 4], [4, H - 4], [W - 4, H - 4]].map(([x, y]) => cyl(x, y, 2.4, -6.4, 4.8, "hi")).join(""));

// ---------- board ----------
const USB = { x: 12, y: -2.6, w: 9, d: 8.4 }, RX = [11, 20, 10], DACP = [47, 21, 8.4], OSC = [[31, 15], [31, 31]];
const OP = [[68, 10], [68, 27]], AMP = [52, 42], POT = { x: 29, y: 56, w: 14, d: 12 }, JK = { x: 74, y: 44, w: 19, d: 29 };
function board() {
  const z = 0, tr = [], fine = [];
  const out = [wrap("au-board", slab({ x: 0, y: 0, w: W, d: H, r: 1.6 }, -1.6, 1.6, "hi", { steps: 4, crease: "mid" }))];
  // ground areas: digital on the left, analogue on the right, split under the converter
  out.push(area("pour", outline({ x: 2, y: 8, w: 40, d: 62, r: 1.4 }, z, 4) + outline({ x: 45.5, y: 8, w: 56, d: 62, r: 1.4 }, z, 4)));
  out.push(L(outline({ x: 2, y: 8, w: 40, d: 62, r: 1.4 }, z, 4) + outline({ x: 45.5, y: 8, w: 56, d: 62, r: 1.4 }, z, 4), { tone: "faint" }));
  // USB pair
  for (const o of [0, 1.1]) tr.push(top([[16 + o, 6], [16 + o, 19]], z));
  // crystals to the receiver, supplies along the back
  for (const [x, y] of OSC) tr.push(top([[31, y + 1.6], [27, y + 1.6], [25, y > 20 ? 28 : 22], [22.4, y > 20 ? 28 : 22]], z));
  for (const y of [9.6, 11]) tr.push(top([[22, y], [64, y]], z));
  tr.push(top([[47, 13], [47, 17], [50, 20]], z), top([[8, 40], [8, 34], [12, 31]], z), top([[26, 46], [44, 46], [51, 46]], z));
  // converter to filters, filters to line sockets and knob
  for (const [i, y] of [[0, 22.6], [1, 24], [2, 26.4], [3, 28]].values()) { const t = i < 2 ? 14 + i * 1.4 : 31 + (i - 2) * 1.4; tr.push(top([[56.4, y], [60 + (i % 2), y], [63 + (i % 2), t], [67, t]], z)); }
  tr.push(top([[74, 13], [77, 13], [77, 9.4]], z), top([[74, 30], [84, 30], [92, 22], [92, 9.4]], z));
  tr.push(top([[78, 13], [80, 13], [80, 38], [62, 38], [44, 52], [40, 56]], z), top([[82, 30], [82, 39.6], [63, 39.6], [47, 53], [42, 56]], z));
  // knob to amplifier, amplifier to relay, relay to socket
  for (const o of [0, 1.4]) tr.push(top([[43, 60 + o], [47, 60 + o], [51, 50 - o], [53 + o, 48.6]], z), top([[60, 44.4 + o], [64, 44.4 + o], [66 - o, 56]], z), top([[70, 61 + o], [74, 61 + o]], z));
  const via = [];
  for (let i = 0; i < 64; i++) { const x = 4 + ((i * 37) % 97), y = 9.6 + ((i * 23) % 59); via.push(at([x, y, z])); }
  for (const [x, y] of [[4, 4], [W - 4, 4], [4, H - 4], [W - 4, H - 4]]) out.push(area("tin", k.ring(x, y, 2.6, z, P, 20)), wrap("au-metal", cyl(x, y, 2, z, 1, "hi", { inner: L(top([[x - 1.2, y], [x + 1.2, y]], z + 1) + top([[x, y - 1.2], [x, y + 1.2]], z + 1), { tone: "lo" }) })));
  out.push(L(tr.join(""), { tone: "lo" }), D(via, { size: 0.55, tone: "lo" }));
  // the few tracks that carry the samples
  out.push(card("i2s-link", `<path class="au-track" d="${range(4, (i) => top([[RX[0] + RX[2] + 0.8, 22 + i * 1.8], [36 + i * 0.6, 22 + i * 1.8], [38 + i * 0.6, 22.4 + i * 1.6], [DACP[0] - 0.8, 22.4 + i * 1.6]], z)).join("")}"/>`));
  return card("usb-dac", out.join(""));
}
const small = (x, y, dir, ids, body = "ceramic", s = 1) => { const [w, d] = dir === "x" ? [2 * s, 1.2 * s] : [1.2 * s, 2 * s]; B(x - w / 2, y - d / 2, w, d, 0, 0.9 * s, card(ids, smd(x, y, 0, dir, s, body))); };
function parts() {
  // USB-C socket: a flattened tube of metal
  B(USB.x, USB.y, USB.w, USB.d, 0, 3.4, card("usb-packet", wrap("au-metal", slab({ ...USB, r: 1.4 }, 0, 3.4, "hi", { steps: 4 })) + area("pad", outline(box(USB.x + 1.6, USB.y + 3, 1.4, 2.2), 3.4) + outline(box(USB.x + 6, USB.y + 3, 1.4, 2.2), 3.4))));
  const mark = (p, h) => L(outline(box(p[0] + 2, p[1] + 2, p[2] - 4, p[2] - 4, 0.4), h), { tone: "lo" });
  B(RX[0] - 1.2, RX[1] - 1.2, RX[2] + 2.4, RX[2] + 2.4, 0, 1.6, card("usb-receiver", chip(RX[0], RX[1], RX[2], RX[2], 0, 1.4, { pins: 14, four: true }) + mark(RX, 1.55)));
  B(DACP[0] - 1.2, DACP[1] - 1.2, DACP[2] + 2.4, DACP[2] + 2.4, 0, 1.6, card("dac-chip", chip(DACP[0], DACP[1], DACP[2], DACP[2], 0, 1.4, { pins: 11, four: true }) + mark(DACP, 1.55)));
  for (const [x, y] of OSC) B(x, y, 6, 4, 0, 1.6, card("clock-crystals", wrap("au-gold", slab(box(x, y, 6, 4, 0.5), 0, 0.5, "hi")) + wrap("au-alu2", slab(box(x + 0.4, y + 0.4, 5.2, 3.2, 0.7), 0.5, 1.1, "hi", { steps: 3 })) + area("pad", k.ring(x + 1.3, y + 1.2, 0.35, 1.6, P, 10))));
  // supplies: pump, three regulators with their tab, two inductors
  for (const x of [36, 47, 58]) B(x, 1.4, 6.6, 7.2, 0, 1.9, card("power-rails", wrap("au-metal", slab(box(x + 1.4, 1.4, 3.6, 1.8, 0.1), 0, 0.5, "hi", { crease: "none" })) + wrap("au-dark", slab(box(x, 3, 6.4, 3.6, 0.2), 0.1, 1.7, "hi", { bevel: 0.3 })) + area("tin", range(3, (i) => poly([[x + 0.6 + i * 2.1, 6.6, 0.8], [x + 1.6 + i * 2.1, 6.6, 0.8], [x + 1.6 + i * 2.1, 8.4, 0.1], [x + 0.6 + i * 2.1, 8.4, 0.1]], true)).join(""))));
  B(25.4, 1.6, 6.4, 6.4, 0, 3.2, card("power-rails", wrap("au-dark", slab(box(25.4, 1.6, 6.4, 6.4, 1), 0, 3.2, "hi", { steps: 3, bevel: 0.4 })) + L(k.ring(28.6, 4.8, 2, 3.2, P, 24), { tone: "lo" })));
  // reservoirs
  for (const [x, y, r, h] of [[8.4, 45, 5.2, 13], [20.4, 45, 5.2, 13], [8.4, 60, 5.2, 13], [20.4, 60, 5.2, 13], [68.2, 64.5, 3.2, 7.5]]) B(x - r * 1.03, y - r * 1.03, r * 2.06, r * 2.06, 0, h, card("smoothing-capacitors", can(x, y, 0, r, h)));
  // filters: a pair of amplifiers, film blocks, resistors
  for (const [x, y] of OP) {
    B(x - 1.2, y, 7.4, 6, 0, 1.8, card("analog-filter", chip(x, y, 5, 6, 0, 1.6, { pins: 4 })));
    for (const j of [0, 1]) B(x + 9, y - 1.4 + j * 5, 5.6, 3.2, 0, 5, card("analog-filter", wrap("au-light", slab(box(x + 9, y - 1.4 + j * 5, 5.6, 3.2, 0.3), 0, 5, "hi", { bevel: 0.3 }))));
    for (const j of [0, 1, 2]) small(x + 1 + j * 2.6, y + 8.6, "y", "analog-filter", j === 1 ? "res" : "ceramic");
  }
  // line sockets on the back plate
  for (const x of [80, 96]) B(x - 5, -2.6, 10, 10, 0, 13, card("line-out", wrap("au-dark", slab(box(x - 5, -2.6, 10, 10, 0.5), 0, 13, "hi", { bevel: 0.4 })) + L(poly([[x - 5, 7.4, 3], [x + 5, 7.4, 3]]), { tone: "lo" })));
  // knob potentiometer: two stacked tracks in a metal shell, the shaft towards the reader
  const cx = POT.x + POT.w / 2;
  B(POT.x, POT.y, POT.w, POT.d, 0, 13, card("volume-pot", range(2, (i) => wrap("au-metal", slab(box(POT.x, POT.y + i * 6, POT.w, 5.6, 0.6), 0.6, 12.4, "hi", { steps: 3, bevel: 0.4 }))).join("") + area("pad", outline(box(POT.x + 3, POT.y + 7, 1.4, 3), 13) + outline(box(POT.x + 9.6, POT.y + 7, 1.4, 3), 13))));
  B(cx - 3.4, POT.y + POT.d, 6.8, 4, 3.6, 10.4, card("volume-pot", lie(cx, 7, [[3.4, POT.y + POT.d], [3.4, POT.y + POT.d + 4]], { cls: "au-iron", n: 28 })));
  B(cx - 2, POT.y + POT.d + 4, 4, 9.6, 5, 9, card("volume-pot", lie(cx, 7, [[2, POT.y + POT.d + 4], [2, POT.y + POT.d + 13.6]], { cls: "au-alu", n: 24 })));
  // amplifier, relay
  B(AMP[0] - 1.2, AMP[1], 9.4, 7, 0, 1.9, card("headphone-amp", chip(AMP[0], AMP[1], 7, 7, 0, 1.7, { pins: 7, inner: "" }) + area("tin", outline(box(AMP[0] + 1.8, AMP[1] + 1.8, 3.4, 3.4, 0.3), 1.85))));
  B(56, 54, 6.4, 9.8, 0, 5.4, card("output-relay", wrap("au-light", slab(box(56, 54, 6.4, 9.8, 0.4), 0, 5.4, "hi", { bevel: 0.4 })) + L(top([[57, 56], [61.4, 56]], 5.4), { tone: "lo" })));
  // headphone socket: a black block, its threaded nose towards the plate
  const jx = JK.x + JK.w / 2;
  B(JK.x, JK.y, JK.w, JK.d, 0, 16, card("headphone-jack", wrap("au-dark", slab(box(JK.x, JK.y, JK.w, JK.d, 0.8), 0, 16, "hi", { steps: 3, bevel: 0.6 })) + range(3, (i) => area("goldf", outline(box(JK.x + 3, JK.y + 4 + i * 8, JK.w - 6, 2.6, 0.4), 16))).join("")));
  B(jx - 5.4, JK.y + JK.d, 10.8, 6, 2.6, 13.4, card("headphone-jack", lie(jx, 8, [[5.4, JK.y + JK.d], [5.4, JK.y + JK.d + 6]], { cls: "au-iron" }) + area("hole", discY(jx, 8, 3.4, JK.y + JK.d + 6)) + L(discY(jx, 8, 3.4, JK.y + JK.d + 6), { tone: "mid" })));
  // small parts
  for (const [x, y, d] of [[8, 22, "y"], [8, 27, "y"], [14, 33.4, "x"], [19, 33.4, "x"], [24.4, 25.4, "y"], [38.6, 17.4, "y"], [38.6, 33, "y"]]) small(x, y, d, "usb-dac");
  for (const [x, y, d] of [[49, 32.8, "x"], [53.4, 32.8, "x"], [49, 18, "x"], [54, 18, "x"]]) small(x, y, d, "usb-dac");
  for (const [x, y, d] of [[49, 44, "y"], [49, 48, "y"], [62.6, 50.6, "x"]]) small(x, y, d, "headphone-amp", "res");
  for (const x of [35.4, 44.6, 55.6, 66]) small(x, 11.6 + (x === 66 ? -5 : 0), "y", "power-rails", "ceramic", 0.9);
}

// ---------- front plate, knob, plug ----------
function front() {
  const y = FP, cx = POT.x + POT.w / 2, jx = JK.x + JK.w / 2;
  const hole = (x, z, r) => area("hole", discY(x, z, r, y + 3)) + L(discY(x, z, r, y + 3), { tone: "mid" });
  const marks = range(11, (i) => { const a = Math.PI * 1.25 - (i / 10) * Math.PI * 1.5; return poly([[cx + 12 * Math.cos(a), y + 3, 7 + 12 * Math.sin(a)], [cx + 13.6 * Math.cos(a), y + 3, 7 + 13.6 * Math.sin(a)]]); }).join("");
  const plate = wrap("au-metal", slab(box(-4, y, W + 8, 3, 0.6), -8, 28, "hi", { bevel: 0.5 }));
  B(-4, y, W + 8, 3, -8, 20.4, card("enclosure usb-dac", plate + L(marks, { tone: "hi" }) + hole(jx, 8, 6) + hole(64, 7, 1.4) + [[0.4, -4], [W - 0.4, -4], [0.4, 16], [W - 0.4, 16]].map(([x, z]) => L(discY(x, z, 1.7, y + 3), { tone: "mid" }) + area("pad", discY(x, z, 0.8, y + 3, 6))).join("")));
  B(cx - 9.6, y + 3, 19.2, 13, -2.6, 16.6, card("volume-pot", lie(cx, 7, [[9.6, y + 3], [9.6, y + 14.6], [8.6, y + 16]], { cls: "au-alu", n: 56 }) + `<path class="au-mark" d="${poly([[cx - 1.6, y + 16, 7.6], [cx - 6.6, y + 16, 10.6]])}"/>`));
}
const jx = JK.x + JK.w / 2;
const plug = () => {
  const y = 113;
  const pr = (list) => list.map(([r, d]) => [r, y + d]);
  return card("headphone-jack", lie(jx, 8, pr([[0.6, 0], [2.6, 1.6], [3.1, 3.4], [2, 5.6], [2.2, 7], [3.17, 7.4], [3.17, 9.4]]), { cls: "au-gold", n: 28 }) + lie(jx, 8, pr([[3.1, 9.4], [3.1, 10.4]]), { cls: "au-g0", n: 28 }) + lie(jx, 8, pr([[3.17, 10.4], [3.17, 15]]), { cls: "au-gold", n: 28 }) + lie(jx, 8, pr([[3.1, 15], [3.1, 16]]), { cls: "au-g0", n: 28 }) + lie(jx, 8, pr([[3.17, 16], [3.17, 30]]), { cls: "au-gold", n: 28 }) + lie(jx, 8, pr([[5, 30], [6, 31], [6, 48], [4, 52]]), { cls: "au-iron", n: 32 }));
};
const HC = curve([[jx, 164, 8], [jx, 176, 4], [jx - 12, 186, -4], [jx - 32, 185, -8], [jx - 50, 174, -8]], 10);

// ---------- lid ----------
function lid() {
  const z0 = -8, slots = range(9, (i) => outline({ x: LID.x + 26 + i * 7.4, y: LID.y + 24, w: 2.4, d: 36, r: 1.2 }, 14, 4)).join("");
  const s = `<path class="iso-halo" d="${k.haloOf(LID, z0 - 2, 4, P)}"/>` + card("enclosure usb-dac", wrap("au-metal", slab(LID, z0, 22, "hi", { steps: 5, bevel: 0.8, inner: L(k.sideSeam(LID, z0 + 3, P, 5), { tone: "lo" }) })) + area("deep", slots) + L(slots, { tone: "mid" }) + k.corners(LID, 7).map(([x, y]) => area("deep", k.ring(x, y, 1.8, 14, P, 18)) + L(k.ring(x, y, 1.8, 14, P, 18), { tone: "mid" })).join(""));
  return s;
}

// ---------- USB cable, outside, behind the back plate ----------
const UX = USB.x + USB.w / 2;
const UC = curve([[-25, -29, 1], [-14, -36, 1], [2, -39, 2], [UX, -34, 2.6], [UX, -24, 2.6]], 10);
const usbCable = () => card("usb-packet", tube([...UC].reverse(), 1.7, { tone: "hi", end: true }) + lie(UX, 2.6, [[3, -24], [3.6, -22], [3.6, -6]], { cls: "au-iron", n: 28 }));

walls(); parts(); front();
const BODY = [usbCable(), lid(), chassis(), posts(), board(), flush(), plug(), card("headphone-jack", tube(HC, 2, { tone: "hi", end: true }))];

const dac = [DACP[0] + 4.2, DACP[1] + 4.2, 1.6], rx = [RX[0] + 5, RX[1] + 5, 1.6], cxp = POT.x + POT.w / 2;
write({
  file: "device", fig: "Fig 1", title: "La carte son, ouverte",
  label: "Une petite carte son USB dont le capot, posé à droite, a été retiré. La façade est avancée : elle porte le bouton de volume et le trou de la prise casque. Sur la carte, à l'arrière, la prise USB-C et la puce de réception, deux petits quartz dorés, puis le convertisseur au milieu. À droite, les filtres et les sorties ligne. À l'avant, quatre condensateurs ronds, le potentiomètre, l'amplificateur, le relais et la grosse prise casque. Une fiche de 6,35 millimètres attend devant.",
  caption: "Un boîtier de bureau d'environ 11 × 8 cm, ouvert. Le numérique est à l'arrière gauche, l'analogique à droite et devant. La façade est écartée de deux centimètres pour montrer la carte. La disposition est typique, sans copier un modèle précis.",
  body: [`<g class="au">`, ...BODY, `</g>`],
  paths: {
    s01: [...UC.map((p) => p), [UX, 2, 3.4], rx, dac, [OP[0][0] + 2.5, OP[0][1] + 3, 2], [cxp, 60, 13], [AMP[0] + 3.5, AMP[1] + 3.5, 2], [59, 58, 5.4], [jx, 58, 16], [jx, FP + 3, 8]],
    s02: [[UX, 3, 3.4], [UX, 9.6, 0], [28.6, 4.8, 3.2], [39, 5, 2], [50, 5, 2], [61, 5, 2], [50, 10, 0], [26, 40, 0], [20.4, 45, 13], [8.4, 45, 13]],
    s03: [[34, 33, 1.6], [28, 32, 0], [21, 28, 1.6], [28, 18, 0], [34, 17, 1.6]],
    s04: [[UX, 3, 3.4], rx, [21.8, 25.6, 0], [36, 25.6, 0], [46, 25.6, 0], dac],
    s05: [[80, 30, 0], [46, 52, 0], [cxp, 62, 13], [cxp + 10, 61, 0], [AMP[0] + 3.5, AMP[1] + 3.5, 2], [59, 58, 5.4], [jx, 60, 16], [jx, JK.y + JK.d + 6, 8], [jx, FP + 3, 8]],
  },
  readouts: { s01: "des nombres entrent, une tension sort", s02: "5 V → ± 4,5 V", s03: "24,576 et 22,5792 MHz", s04: "réception → conversion", s05: "bouton → amplificateur → prise" },
  holds: { s01: 1.2 },
  anchors: {
    "usb-dac": [W / 2, FP + 3, -6], enclosure: [LID.x + 56, LID.y + 40, 14], "power-rails": [50, 5, 2], "smoothing-capacitors": [20.4, 45, 13],
    "clock-crystals": [34, 17, 1.6], "usb-receiver": [RX[0], RX[1] + 4, 1.6], "i2s-link": [36, 24, 0], "dac-chip": dac, "volume-pot": [cxp, FP + 14, 16.6], "headphone-amp": [AMP[0] + 3.5, AMP[1] + 3.5, 2],
    "headphone-jack": [jx, 60, 16], "analog-filter": [80, 26, 5], "line-out": [96, 4, 13], "output-relay": [59, 58, 5.4], "usb-packet": [UX, 2, 3.4],
  },
  extraCss: `<style>${CSS}
.hwf-figure .au-pour{fill:color-mix(in srgb,var(--anatomy-top) 92%,var(--anatomy-hi))}
.hwf-figure .hwf-card[data-on] .au-pour{fill:var(--anatomy-lit-shade)}
.hwf-figure .au-board .iso-top{fill:var(--anatomy-top)}
.hwf-figure .au-track{fill:none;stroke:var(--anatomy-mid);stroke-width:1.3px;stroke-linejoin:round;transition:stroke .45s}
.hwf-figure .hwf-card[data-on] .au-track{stroke:var(--anatomy-lit);stroke-width:1.8px}
.hwf-figure .au-alu2 .iso-top{fill:color-mix(in srgb,var(--anatomy-mid) 75%,var(--anatomy-hi))}
.hwf-figure .au-alu2 .iso-shade[data-shade]{fill:var(--anatomy-lo)}
.hwf-figure .hwf-card[data-on] .au-alu2 .iso-top{fill:color-mix(in srgb,var(--anatomy-lit-top) 30%,var(--anatomy-lit))}
.hwf-figure .au-mark{fill:none;stroke:var(--anatomy-shade-0);stroke-width:2px;stroke-linecap:round}
</style>`,
  en: {
    title: "The sound card, opened",
    label: "A small USB sound card with its lid removed and lying on the right. The front plate is pulled forward: it carries the volume knob and the hole of the headphone socket. On the board, at the back, the USB-C socket and the receiver chip, two small gilded crystals, then the converter in the middle. On the right, the filters and the line outputs. In front, four round capacitors, the potentiometer, the amplifier, the relay and the large headphone socket. A 6.35-millimetre plug waits in front.",
    caption: "A desktop box about 11 × 8 cm, opened. Digital is at the back left, analogue on the right and in front. The front plate is set two centimetres forward to show the board. The layout is typical and does not copy a particular model.",
    readouts: { s01: "numbers in, a voltage out", s02: "5 V → ± 4.5 V", s03: "24.576 and 22.5792 MHz", s04: "receive → convert", s05: "knob → amplifier → socket" },
  },
});
