// Phase « La carte qui reçoit l'image » (d06–d11) of the display page journey, drawn with the
// anatomy skill, framed by ../journey.mjs.
// The object: the main board of the monitor seen from above, with the DisplayPort plug in its
// socket, the slow pair and its small memory, the four fast pairs, the scaler with its lid off
// (the die shows its blocks), two memory chips, the LED converter and its wires. A flat cable
// leads to the narrow board at the edge of the panel: timing controller, voltages of the panel,
// then the first ribbons and the edge of the glass.
// 1 unit ≈ 0.6 mm; the chips are ≈ 1.5 times too large, the pairs much too wide.
import { journey } from "../journey.mjs";
import { tools, CSS } from "./parts/lib.mjs";

const B = { x0: 0, y0: 0, x1: 236, y1: 164 }; // main board, top at z = 0
const N = { x0: 276, y0: -52, x1: 346, y1: 156 }; // narrow board
const G = { x0: 378, x1: 436, y0: -60, y1: 164 }; // edge of the glass
const SC = { x0: 88, y0: 26, x1: 160, y1: 98 }; // scaler package
const DIE = { x0: 100, y0: 38, x1: 148, y1: 86, z: 6 };
const DP = { x0: 24, x1: 60 };

const J = await journey({
  page: "display",
  phase: "board",
  fit: [[0, 0, 0], [0, 210, 0], [G.x1, G.y0, 0], [G.x1, G.y1, -8], [N.x0, N.y0, 6], [B.x1 + 40, 200, -6], [90, 0, 16]],
  azimuth: 52,
  elevation: 40,
  width: 760,
  height: 480,
  pad: 14,
});
const { k, P, at, S, L, D, poly, card } = J;
const { box, slab, X, Y, Z, fill, line, g, can, cable, chip, passive, screw } = tools(J);
const flat = (pts, z = 0) => poly(pts.map(([x, y]) => [x, y, z]));
const tr = (pts, cls = "bo-tr") => `<path class="iso-line ${cls} ds-geo" data-tone="mid" d="${pts.map((p) => flat(p, 0.05)).join("")}"/>`;
const coilBox = (x, y, s, h, tone = "hi") => slab(box(x - s, y - s, 0, x + s, y + s, h), tone, { r: s * 0.25, crease: "mid", bevel: 0.6 }) + L(k.ring(x, y, s * 0.62, h, P, 28), { tone: "mid" }) + L(k.ring(x, y, s * 0.2, h, P, 14), { tone: "lo" });
const cap = (x, y, r, h) => can(x, y, r, 0, h, "hi", { bevel: 0.5, crease: "mid" }) + fill("ds-faint", poly([...Array.from({ length: 9 }, (_, i) => { const a = 0.4 + (i / 8) * 1.3; return [x + (r - 0.6) * Math.cos(a), y + (r - 0.6) * Math.sin(a), h]; })], true));

// ---------- bare boards ----------
function boards() {
  const holes = [[9, 9], [227, 9], [9, 155], [227, 155]], out = [];
  out.push(slab(box(B.x0, B.y0, -4, B.x1, B.y1, 0), "hi", { r: 5, crease: "mid", halo: true }));
  // stitching vias along the edges and ground pours
  const v = [];
  for (let x = 20; x < 220; x += 8) v.push(at([x, 4, 0]));
  for (let y = 18; y < 150; y += 8) v.push(at([4.5, y, 0]), at([231.5, y, 0]));
  out.push(D(v, { size: 0.8, tone: "mid" }));
  for (const [x, y] of holes) out.push(screw(x, y, 0, 4.6));
  return card("main-board", out.join("")) ;
}
function narrow() {
  const out = [slab(box(N.x0, N.y0, -4, N.x1, N.y1, 0), "hi", { r: 2, crease: "mid", halo: true })];
  for (const y of [N.y0 + 7, N.y1 - 7]) out.push(screw(N.x0 + 8, y, 0, 3.8));
  return out.join("");
}

// ---------- traces ----------
const PAIR = (i) => 30 + i * 6.4; // x of each fast pair at the socket
const INY = (i) => 86 - i * 9; // y where it enters the scaler
function fastPairs() {
  const out = [];
  for (let i = 0; i < 4; i++) for (const s of [-1.1, 1.1]) {
    const x = PAIR(i) + s, y = INY(i) + s, c = 5;
    out.push(card("main-link", `<g data-lane="${i}">${tr([[[x, 146], [x, y + c], [x + c, y], [SC.x0 - 1, y]]], "bo-fast")}</g>`));
  }
  // the coupling capacitors of the receiver side
  for (let i = 0; i < 4; i++) for (const s of [-1.6, 1.6]) out.push(card("main-link", passive(PAIR(i) + s, 124, 0, "y", 0.9)));
  return out.join("");
}
const EE = { x0: 11, y0: 74, x1: 24, y1: 92 };
function slow() {
  const out = [tr([[[25, 146], [25, 122], [19, 116], [19, 95]], [[27, 146], [27, 121], [21, 115], [21, 95]]], "bo-slow"), tr([[[17, 71], [17, 46], [23, 40], [SC.x0 - 1, 40]], [[20, 71], [20, 48], [25, 43], [SC.x0 - 1, 43]]], "bo-slow"), tr([[[13, 71], [13, 34], [20, 33], [SC.x0 - 1, 33]]], "bo-slow")];
  const chipE = chip(EE.x0, EE.y0, EE.x1, EE.y1, 0, 4, { pitch: 4.2, leg: 2.4, sides: "y" });
  return card("aux-channel", out.join("") + passive(12, 108, 0, "y") + passive(30, 104, 0, "y")) + card("edid", chipE);
}
function otherTraces() {
  const a = [];
  // memory bus, scaler to panel connector, HDMI, power
  for (let i = 0; i < 11; i++) { a.push([[94 + i * 2.6, 26], [94 + i * 2.6, 20]]); a.push([[128 + i * 2.6, 26], [128 + i * 2.6, 20]]); }
  const mem = card("frame-memory", tr(a));
  const o = [];
  for (let i = 0; i < 8; i++) { const y = 42 + i * 5; o.push([[161, y], [214, y]]); }
  const link = card("timing-controller scaler", tr(o));
  const h = [];
  for (let i = 0; i < 6; i++) h.push([[82 + i * 3, 146], [82 + i * 3, 128 - i], [100 + i * 3, 112 - i], [100 + i * 3, 99]]);
  for (let i = 0; i < 2; i++) h.push([[128 + i * 3, 146], [128 + i * 3, 99]]);
  return mem + link + card("main-board", tr(h));
}

// ---------- scaler, lid off ----------
const BLOCKS = [
  // [x0, y0, x1, y1, card, key] on the die, in 0–48
  [1.5, 1.5, 9, 46.5, "scaler main-link", "rx"],
  [11, 1.5, 30, 14, "scaler", "mem"],
  [11, 16, 24, 31, "scaler", "scale"],
  [11, 33, 24, 46.5, "scaler", "cpu"],
  [26, 16, 38, 29, "colour-gamut scaler", "colour"],
  [26, 31, 38, 46.5, "overdrive scaler", "od"],
  [32, 1.5, 38, 14, "scaler", "clk"],
  [40, 1.5, 46.5, 46.5, "scaler", "tx"],
];
function scaler() {
  const out = [];
  out.push(chip(SC.x0, SC.y0, SC.x1, SC.y1, 0, 3.4, { pitch: 3, leg: 3, dot: false }));
  // the cavity and its bond pads
  const cav = Z(3.4, SC.x0 + 5, SC.x1 - 5, SC.y0 + 5, SC.y1 - 5);
  out.push(fill("ds-dark", cav), L(cav, { tone: "mid" }));
  const pads = [], wires = [];
  for (let i = 0; i < 15; i++) {
    const t = i / 14, u = DIE.x0 + 2 + t * 44, uu = SC.x0 + 9 + t * 54, v = DIE.y0 + 2 + t * 44, vv = SC.y0 + 9 + t * 54;
    pads.push(at([uu, SC.y0 + 7, 3.4]), at([uu, SC.y1 - 7, 3.4]), at([SC.x0 + 7, vv, 3.4]), at([SC.x1 - 7, vv, 3.4]));
    wires.push(poly([[u, DIE.y1 - 1, DIE.z], [(u + uu) / 2, DIE.y1 + 2.5, DIE.z + 1.4], [uu, SC.y1 - 7, 3.4]]), poly([[DIE.x1 - 1, v, DIE.z], [DIE.x1 + 2.5, (v + vv) / 2, DIE.z + 1.4], [SC.x1 - 7, vv, 3.4]]));
    wires.push(poly([[u, DIE.y0 + 1, DIE.z], [uu, SC.y0 + 7, 3.4]]), poly([[DIE.x0 + 1, v, DIE.z], [SC.x0 + 7, vv, 3.4]]));
  }
  out.push(D(pads, { size: 0.8, tone: "hi" }));
  out.push(slab(box(DIE.x0, DIE.y0, 3.5, DIE.x1, DIE.y1, DIE.z), "hi", { crease: "mid" }));
  const base = card("scaler", out.join(""));
  const bl = BLOCKS.map(([x0, y0, x1, y1, ids, key]) => {
    const a = DIE.x0 + x0, b = DIE.x0 + x1, c = DIE.y0 + y0, d = DIE.y0 + y1, q = [];
    const r = Z(DIE.z, a, b, c, d);
    const z = DIE.z;
    if (key === "rx") for (let i = 0; i < 4; i++) q.push(Z(z, a + 1, b - 1, INY(i) - 3 > c ? INY(i) - 3 : c + 1, INY(i) + 3 < d ? INY(i) + 3 : d - 1));
    if (key === "mem") for (let i = 0; i < 6; i++) q.push(Z(z, a + 1 + i * 3, a + 3 + i * 3, c + 1.4, d - 1.4));
    if (key === "scale") for (let i = 1; i < 4; i++) q.push(poly([[a + i * 3.2, c, z], [a + i * 3.2, d, z]]), poly([[a, c + i * 3.7, z], [b, c + i * 3.7, z]]));
    if (key === "cpu") q.push(Z(z, a + 2, b - 5, c + 2, d - 5), Z(z, b - 4, b - 1.5, c + 2, d - 2));
    if (key === "colour") for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) q.push(Z(z, a + 1.2 + i * 3.4, a + 4 + i * 3.4, c + 1.6 + j * 3.6, c + 4.4 + j * 3.6));
    if (key === "od") for (let i = 0; i < 6; i++) for (let j = 0; j < 7; j++) q.push(Z(z, a + 1.1 + i * 1.7, a + 2.4 + i * 1.7, c + 1.4 + j * 1.95, c + 2.9 + j * 1.95));
    if (key === "tx") for (let i = 0; i < 7; i++) q.push(Z(z, a + 1, b - 1, c + 2 + i * 6, c + 6 + i * 6));
    return card(ids, fill(["colour", "od", "rx", "tx"].includes(key) ? "ds-pale" : "ds-faint", r) + L(q.join(""), { tone: ["colour", "od"].includes(key) ? "none" : "hi", className: "bo-in" }) + L(r, { tone: "hi" }) + `<path class="ds-flash" data-block="${key}" d="${r}"/>`);
  }).join("");
  return base + bl + card("scaler", `<path class="bo-bond" d="${wires.join("")}"/>`);
}
const dram = () => [[90, 118], [126, 154]].map(([a, b]) => card("frame-memory", chip(a, 3, b, 18, 0, 4.4, { pitch: 2.6, leg: 1.6, sides: "y" }) + L(Z(4.4, a + 5, b - 5, 7, 14), { tone: "lo" }))).join("");

// ---------- sockets and plug ----------
function sockets() {
  const y1 = B.y1 + 3, face = y1;
  const s = (a, b, h, inner) => slab(box(a, 144, 0, b, y1, h), "hi", { crease: "mid", r: 0.8 }) + inner;
  const dpS = card("dp-cable", s(DP.x0, DP.x1, 14, "") + L(Z(14, DP.x0 + 6, DP.x0 + 10, 150, 156) + Z(14, DP.x1 - 10, DP.x1 - 6, 150, 156), { tone: "mid" }));
  const hd = poly([[77, face, 11], [103, face, 11], [103, face, 6], [99, face, 2.6], [81, face, 2.6], [77, face, 6]], true);
  const hdmi = s(74, 106, 13, fill("ds-dark", hd) + L(hd, { tone: "mid" }) + fill("ds-metal", Y(face, 82, 98, 6, 8)));
  const us = Y(face, 122.5, 144.5, 3, 14);
  const usb = s(119, 148, 17, fill("ds-dark", us) + L(us, { tone: "mid" }) + fill("ds-metal", Y(face, 125, 142, 9, 11.4)));
  const c = Array.from({ length: 25 }, (_, i) => [174 + 7 * Math.cos((i / 24) * 2 * Math.PI), face, 9 + 7 * Math.sin((i / 24) * 2 * Math.PI)]);
  const jack = s(162, 186, 18, fill("ds-dark", poly(c, true)) + L(poly(c, true), { tone: "mid" }) + fill("ds-metal", Y(face, 172.4, 175.6, 7.4, 10.6)));
  return dpS + card("main-board", hdmi + usb + jack);
}
function plug() {
  const x = 42, y = B.y1 + 3;
  const path = [[x, y + 38, 6], [x, y + 50, 4], [x - 20, y + 66, 0], [x - 60, y + 74, -3]];
  return card("dp-cable", cable(path, 11) + slab(box(x - 14, y, 2, x + 14, y + 5, 12), "mid") + slab(box(x - 18, y + 5, -2, x + 18, y + 32, 15), "hi", { crease: "mid", r: 3, bevel: 0.8, inner: L([10, 14, 18].map((d) => k.segment([x - 18, y + d, 15], [x + 18, y + d, 15], P)).join(""), { tone: "lo" }) }) + slab(box(x - 6, y + 32, 1, x + 6, y + 41, 11), "mid", { r: 2 }));
}

// ---------- LED converter ----------
function ledDriver() {
  const out = [], card1 = (s) => card("backlight-driver", s);
  out.push(card("backlight-driver", tr([[[176, 143], [176, 134]], [[197, 112], [212, 112], [217, 117], [217, 126]], [[197, 116], [209, 116], [213, 120], [213, 126]]], "bo-pow")));
  out.push(card1(cap(221, 97, 6, 15)));
  out.push(card1(coilBox(186, 113, 12.5, 11)));
  out.push(card1(chip(158, 106, 170, 120, 0, 3.4, { pitch: 2.6, leg: 1.8 })));
  out.push(card1(cap(205, 98, 6, 15)));
  for (const [x, y, a] of [[153, 112, "y"], [160, 128, "x"], [168, 128, "x"], [202, 124, "y"]]) out.push(card1(passive(x, y, 0, a, 1.1)));
  // connector and wires of the strip
  out.push(card1(slab(box(206, 128, 0, 232, 144, 11), "hi", { crease: "mid" }) + L(Array.from({ length: 6 }, (_, i) => Y(144, 208.4 + i * 4, 210.8 + i * 4, 4, 8)).join(""), { tone: "mid" })));
  for (let i = 0; i < 6; i++) { const x = 209.6 + i * 4; out.push(card1(cable([[x, 144.5, 6], [x + 1, 154, 6], [x + 8, 170 - i * 0.6, 0], [x + 24 + i * 2, 190 - i * 2.4, -7], [256 + i * 0.4, 203 - i * 3, -8]], 1.9))); }
  // the plug that goes to the LED strip
  out.push(card1(slab(box(256, 184, -11, 268, 206, -4), "hi", { crease: "mid", r: 1 }) + slab(box(268, 187, -10, 273, 203, -5), "mid", { crease: "lo" })));
  return out.join("");
}
function buck() {
  const o = [coilBox(176, 72, 8, 8), cap(196, 70, 5, 12), chip(170, 24, 182, 36, 0, 3, { pitch: 2.6 }), coilBox(198, 28, 7, 7)];
  for (const [x, y, a] of [[188, 40, "x"], [172, 44, "x"], [78, 104, "x"], [78, 110, "x"], [66, 24, "y"], [72, 24, "y"], [66, 14, "y"], [46, 16, "x"], [54, 16, "x"], [30, 20, "x"], [168, 12, "x"], [180, 12, "x"], [164, 60, "y"], [152, 104, "y"]]) o.push(passive(x, y, 0, a, 1.1));
  o.push(chip(36, 22, 54, 32, 0, 3, { pitch: 3.4, sides: "y", leg: 2 }));
  o.push(slab(box(100, 122, 0, 112, 130, 3.4), "mid", { r: 3 }));
  return card("main-board", o.join(""));
}

// ---------- flat cable and narrow board ----------
const FY = [38, 82];
function flatCable() {
  const prof = Array.from({ length: 15 }, (_, i) => { const t = i / 14; return [226 + t * 60, 4 + 13 * Math.sin(Math.PI * t)]; });
  const face = poly([...prof.map(([x, z]) => [x, FY[0], z]), ...[...prof].reverse().map(([x, z]) => [x, FY[1], z])], true);
  const w = Array.from({ length: 13 }, (_, i) => poly(prof.map(([x, z]) => [x, FY[0] + 2 + i * 3.4, z]))).join("");
  const con = (x0, x1) => slab(box(x0, FY[0] - 3, 0, x1, FY[1] + 3, 6), "hi", { crease: "mid" });
  return card("timing-controller scaler", con(214, 227)) + card("timing-controller", con(284, 297)) + card("timing-controller scaler", fill("bo-ffc", face) + L(w, { tone: "mid" }) + L(face, { tone: "hi" }));
}
function tcon() {
  const o = [], c = (s) => card("timing-controller", s);
  const t = [];
  for (let i = 0; i < 6; i++) { const y = 46 + i * 5; t.push([[297, y], [304, y]]); }
  // one pair to each ribbon
  [[-24, 0], [37, 1], [98, 2]].forEach(([y, n]) => { for (const s of [0, 2]) t.push([[329, 52 + n * 7 + s], [334 + (n === 1 ? 0 : 2) + s, 52 + n * 7 + s], [334 + (n === 1 ? 0 : 2) + s, y + s], [346, y + s]]); });
  o.push(c(tr(t, "bo-fast")));
  o.push(c(chip(304, 44, 326, 76, 0, 4.4, { pitch: 2.8, leg: 2 }) + L(Z(4.4, 308, 322, 49, 71), { tone: "mid" })));
  o.push(c(chip(302, 22, 313, 32, 0, 3, { pitch: 3, sides: "y" })));
  return o.join("");
}
function bias() {
  const c = (s) => card("panel-bias", s), o = [];
  o.push(c(tr([[[297, 80], [300, 84], [300, 96]], [[318, 100], [332, 100], [332, 150]], [[312, 128], [312, 150]], [[322, 128], [322, 150]]], "bo-pow")));
  o.push(c(coilBox(290, 98, 7.4, 7)), c(chip(303, 92, 317, 106, 0, 3.2, { pitch: 2.6 })));
  o.push(c(coilBox(291, 124, 6.4, 6)));
  for (const [x, y, a] of [[306, 114, "x"], [314, 114, "x"], [322, 114, "x"], [304, 122, "x"], [312, 122, "x"], [320, 122, "x"], [304, 130, "x"], [318, 132, "y"], [326, 122, "y"], [326, 132, "y"], [304, 138, "x"], [312, 140, "x"]]) o.push(c(passive(x, y, 0, a, 1.3)));
  return o.join("");
}
function rest() {
  const o = [chip(300, -14, 312, 2, 0, 3, { pitch: 2.6 })];
  for (const [x, y, a] of [[288, -10, "y"], [288, 0, "y"], [320, -10, "y"], [288, 14, "x"], [298, 12, "x"], [320, 6, "y"], [300, -28, "x"], [310, -28, "x"], [320, -28, "x"], [300, -36, "x"], [288, 24, "x"]]) o.push(passive(x, y, 0, a, 1.1));
  return o.join("");
}
function ribbonsAndGlass() {
  const out = [];
  // glass first where it lies behind the ribbons' ends: the ribbons land on top of its rim
  out.push(slab(box(G.x0, G.y0, -5, G.x1, G.y1, -1.6), "hi", { crease: "mid" }));
  out.push(slab(box(G.x0 + 12, G.y0, -1.6, G.x1, G.y1, 1.6), "hi", { crease: "mid" }));
  const m = [];
  for (let y = G.y0 + 4; y < G.y1; y += 4) m.push(poly([[G.x0 + 17, y, 1.6], [G.x1, y, 1.6]]));
  for (let x = G.x0 + 17; x < G.x1; x += 8) m.push(poly([[x, G.y0 + 4, 1.6], [x, G.y1 - 4, 1.6]]));
  out.push(L(m.join(""), { tone: "lo" }));
  for (const y of [-46, 15, 76]) {
    const w = 46, x0 = N.x1 - 4, x1 = G.x0 + 9;
    const pr = Array.from({ length: 9 }, (_, i) => { const t = i / 8; return [x0 + t * (x1 - x0), 0.4 + 4 * Math.sin(Math.PI * t) - t * 1.6]; });
    const f = poly([...pr.map(([x, z]) => [x, y, z]), ...[...pr].reverse().map(([x, z]) => [x, y + w, z])], true);
    const fan = Array.from({ length: 14 }, (_, i) => poly([[x0 + 23, y + 5 + i * 2.7, 4.4], [x1 - 6, y + 2.5 + i * 3.15, 1], [x1, y + 2.5 + i * 3.15, -1.2]])).join("") + Array.from({ length: 7 }, (_, i) => poly([[x0, y + 8 + i * 5, 0.4], [x0 + 15, y + 8 + i * 5, 3.8]])).join("");
    out.push(fill("bo-ffc", f), L(fan, { tone: "mid" }), L(f, { tone: "hi" }), slab(box(x0 + 15, y + 4, 4, x0 + 22, y + w - 4, 7), "hi", { crease: "mid" }));
  }
  return card("lcd-panel", out.join(""));
}

const lane0 = [[PAIR(0), 146, 1], [PAIR(0), INY(0) + 5, 1], [PAIR(0) + 5, INY(0), 1], [SC.x0, INY(0), 2], [DIE.x0 + 5, INY(0) - 4, DIE.z]];
const col = [DIE.x0 + 32, DIE.y0 + 22, DIE.z], od = [DIE.x0 + 32, DIE.y0 + 39, DIE.z], tx = [DIE.x0 + 43, DIE.y0 + 30, DIE.z];
const toN = [[164, 62, 1], [214, 62, 1], [226, 62, 6], [256, 62, 17], [286, 62, 6], [304, 62, 2]];
J.write({
  file: "board",
  fig: "Fig 2",
  title: "La carte qui reçoit l'image",
  label:
    "La carte principale d'un écran vue de dessus. Au bord gauche, la fiche DisplayPort est branchée dans sa prise ; quatre paires de pistes en partent vers la plus grosse puce, le scaler, dont le couvercle est retiré pour montrer les blocs. Une paire plus lente passe par une petite puce de mémoire. Derrière le scaler, deux puces de DRAM. À droite, le convertisseur des LED, avec sa bobine, ses condensateurs et ses fils. Une nappe relie cette carte à une carte étroite, celle de la dalle, avec le contrôleur de timing et les convertisseurs de tension, puis trois rubans souples et le bord du verre.",
  caption:
    "Une carte de moniteur typique, simplifiée. Les puces sont agrandies et les paires très élargies ; la disposition change d'un modèle à l'autre. Le scaler est montré sans son couvercle, avec un plan de blocs indicatif : le carré en damier fait les couleurs, la petite table à côté fait l'overdrive.",
  body: [`<g class="ds">`, boards(), slow(), otherTraces(), fastPairs(), dram(), scaler(), buck(), ledDriver(), sockets(), plug(), narrow(), rest(), tcon(), bias(), flatCable(), ribbonsAndGlass(), `</g>`],
  paths: {
    d06: [[19, 95, 1], [19, 116, 1], [25, 122, 1], [25, 146, 1], [25, 122, 1], [19, 116, 1], [19, 92, 3], [17, 71, 1], [17, 46, 1], [23, 40, 1], [SC.x0, 40, 1]],
    d07: lane0,
    d08: [[DIE.x0 + 5, INY(0) - 4, DIE.z], [DIE.x0 + 17, DIE.y0 + 24, DIE.z], col, [DIE.x0 + 20, DIE.y0 + 8, DIE.z], [104, 22, 1], [104, 10, 5]],
    d09: [[104, 10, 5], [104, 24, 1], [DIE.x0 + 20, DIE.y0 + 8, DIE.z], od, tx],
    d10: [tx, ...toN, [329, 61, 1], [336, 61, 1], [336, 39, 1], [352, 39, 3], [384, 39, 0]],
    d11: [[174, 160, 10], [174, 128, 2], [186, 113, 11], [205, 98, 15], [217, 118, 1], [218, 144, 7], [228, 170, 0], [258, 195, -6]],
  },
  readouts: {
    d06: "fiche EDID : 128 octets",
    d07: "voie 0 · 30 bits · 3,7 ns",
    d08: "rouge 188 · image d'avant : 60",
    d09: "60 → 188 : 210 demandé",
    d10: "valeur 5 280 → 6e puce",
    d11: "28 V · −6 V · ≈ 50 V",
  },
  holds: { d06: 1, d11: 1.2 },
  anchors: {
    "dp-cable": [42, B.y1 + 20, 15],
    "main-link": [PAIR(2), 108, 1],
    "aux-channel": [17, 50, 1],
    edid: [17, 83, 4],
    scaler: [SC.x1 - 3, SC.y0 + 10, 3.4],
    "frame-memory": [98, 10, 4.4],
    "colour-gamut": [DIE.x0 + 35, DIE.y0 + 20, DIE.z],
    overdrive: [DIE.x0 + 34, DIE.y0 + 42, DIE.z],
    "timing-controller": [316, 54, 4.4],
    "panel-bias": [310, 100, 3.4],
    "backlight-driver": [186, 113, 11],
    "main-board": [60, 6, 0],
    "lcd-panel": [420, 40, 1.6],
  },
  en: {
    title: "The board that receives the image",
    label:
      "The main board of a monitor seen from above. At the left edge the DisplayPort plug sits in its socket; four pairs of traces lead from it to the largest chip, the scaler, whose lid is off to show its blocks. A slower pair goes through a small memory chip. Behind the scaler, two DRAM chips. On the right, the LED converter with its coil, capacitors and wires. A flat cable links this board to a narrow one, the panel's, with the timing controller and the voltage converters, then three flexible ribbons and the edge of the glass.",
    caption:
      "A typical monitor board, simplified. The chips are enlarged and the pairs much widened; the layout changes from one model to another. The scaler is shown without its lid, with an indicative plan of blocks: the chequered square does the colours, the small table next to it does the overdrive.",
    readouts: { d06: "EDID sheet: 128 bytes", d07: "lane 0 · 30 bits · 3.7 ns", d08: "red 188 · image before: 60", d09: "60 → 188: 210 requested", d10: "value 5,280 → 6th chip", d11: "28 V · −6 V · ≈ 50 V" },
  },
  extraLive: `
const blocks = Object.fromEntries([...svg.querySelectorAll('[data-block]')].map((el) => [el.dataset.block, el]));
const lanes = [...svg.querySelectorAll('[data-lane]')];
let time = 0;
function phaseShow(index) { time = 0; lanes.forEach((el) => el.classList.toggle('bo-zero', index === 1 && el.dataset.lane === '0')); }
function phaseFrame({ index, d, total, dt, calm }) {
  if (!calm) time += dt;
  const p = calm ? 1 : Math.min(1, d / (total || 1));
  const v = { rx: 0, mem: 0, scale: 0, cpu: 0, colour: 0, od: 0, clk: 0, tx: 0 };
  if (index === 1) v.rx = p > 0.85 ? 0.6 : 0;
  if (index === 2) { v.scale = p > 0.15 && p < 0.4 ? 0.5 : 0; v.colour = calm || (p > 0.35 && p < 0.65) ? 0.6 : 0; v.mem = p > 0.6 ? 0.5 : 0; }
  if (index === 3) { v.mem = p > 0.2 && p < 0.5 ? 0.5 : 0; v.od = calm || (p > 0.5 && p < 0.95) ? 0.7 : 0; v.tx = p > 0.9 ? 0.5 : 0; }
  for (const key in v) blocks[key].style.opacity = v[key];
}
`,
  extraCss: `${CSS}
.bo-tr{stroke-width:.8px}
.ds .bo-tr{stroke:var(--anatomy-lo)}
.ds .bo-fast{stroke:var(--anatomy-mid);stroke-width:1.5px}
.ds .bo-slow{stroke:var(--anatomy-mid);stroke-width:1.1px}
.ds .bo-pow{stroke:var(--anatomy-lo);stroke-width:3px}
.ds .hwf-card[data-on] .bo-tr,.ds .hwf-card[data-on] .bo-fast,.ds .hwf-card[data-on] .bo-slow,.ds .hwf-card[data-on] .bo-pow{stroke:color-mix(in srgb,var(--anatomy-lit-top),var(--anatomy-lit) 55%)}
.ds .bo-zero .bo-fast{stroke:#fff!important;stroke-width:2.4px}
.bo-ffc{fill:color-mix(in srgb,var(--anatomy-faint),var(--anatomy-lo) 40%)}
.hwf-card[data-on] .bo-ffc{fill:var(--anatomy-lit-top)}
.bo-bond{fill:none;stroke:var(--anatomy-mid);stroke-width:.45px}
.ds .bo-in{stroke-width:.5px}
.ds .bo-in[data-tone="none"]{fill:var(--anatomy-shade-1);stroke:none}
`,
});
