// The NUCLEO-F401RE itself (MB1136 rev C), part by part. Positions are read off figure 5 of UM1724
// (mechanical dimensions): x from the CN7 edge to the CN10 edge (70 mm), y from the USB edge to the
// bottom edge (82.5 mm), 1 unit = 1 mm.
import { box, range } from "./common.mjs";

export const PB = 1.6; // top of the PCB
export const U5 = box(27.5, 53.4, 10, 10, 0.3), U5_TOP = PB + 1.5;
export const U2 = box(31.5, 11.7, 7, 7, 0.3), U2_TOP = PB + 1.5;
export const CN1 = box(43.3, -1.4, 7.7, 9.2, 0.4);
export const CN2 = { x: 22.3, y: 2.6 }, CN4 = { x: 8.4, y: 8.9 }, CN3 = { x: 12.1, y: 19.7 };
export const JP1 = { x: 33, y: 2.5 }, JP5 = { x: 43.2, y: 34.8 }, JP6 = { x: 33, y: 41.2 };
export const B1 = [26.7, 29.1], B2 = [43.2, 29.1];
export const LD1 = [60.3, 6.4], LD2 = [44.6, 43.1], R31 = [47.7, 43.1], LD3 = [22.8, 44.3];
export const U3 = box(27.4, 33.4, 3.5, 6.5, 0.2), U4 = box(44.2, 37.6, 3, 3, 0.15), T2 = box(58.6, 17.6, 5, 4, 0.2);
export const G = 2.54;
// lead n of U5: pin 1 is at the lower left corner, then along the bottom, up the right side, back along the top, down the left
export function lead(n) {
  const cx = 32.5, cy = 58.4, i = (n - 1) % 16, s = Math.floor((n - 1) / 16), o = -3.75 + i * 0.5;
  return [[cx + o, cy + 6], [cx + 6, cy - o], [cx - o, cy - 6], [cx - 6, cy + o]][s];
}
const D13 = [59.2, 42.8], M11 = [64.1, 44.4];

// the copper tracks the story follows, as plan polylines
export const TRACK = {
  // USB 5 V: socket → T2 → JP5
  usb5v: [[45, 8.4], [45, 10.6], [55.4, 10.6], [57.4, 12.6], [57.4, 22.2], [50.2, 24.6], [50.2, 32], [48.28, 33.6]],
  five: [[45.7, 36.4], [45.7, 37.4]],
  led3: [[45, 36.8], [39.4, 36.8], [39.4, 44.3], [31.4, 44.3], [25, 44.3], [23.6, 44.3]],
  three: [[44, 39.8], [40.6, 39.8], [37.6, 41.2]],
  vdd: [[31.6, 41.2], [31, 42.4], [31, 48], [29.25, 50], [29.25, 52]],
  pa5: [lead(21), [43, lead(21)[1]], [52.4, 51], [54.6, 48.8], [54.6, 43.8], [55.6, 42.8], D13],
  morpho: [D13, [61.4, 42.8], [62.6, 44.4], M11],
  led2: [[54.6, 44.8], [53, 43.1], [48.6, 43.1]],
  ledgnd: [[43.7, 43.1], [42.2, 43.1]],
  dp: [[47, 8.6], [47, 9.6], [44, 12.6], [39.5, 12.6]],
  swclkA: [[31, 13.4], [28.4, 13.4], [28.4, 11.4], [24.6, 3.9], [23.6, 2.6]],
  swclkB: [[21, 5.14], [18.6, 6.4], [18.6, 23], [20.4, 25], [20.4, 32], [17.2, 35], [17.2, 50], [21, lead(49)[1]], lead(49)],
  swdioA: [[31, 14.6], [27.9, 14.6], [27.6, 11.8], [23.6, 7.68]],
  swdioB: [[21, 10.22], [19.8, 11.4], [19.8, 24.4], [21.6, 26], [21.6, 32.4], [18.6, 35.6], [18.6, 49], [22, 50.6], [lead(46)[0], 50.6], lead(46)],
  nrst: [[43.2, 32.6], [41.4, 34], [41.4, 48], [40.6, 50], [40.6, 65.6], [lead(7)[0], 66.4], lead(7)],
  pc13: [[23.6, 31.2], [23, 33], [15.6, 40], [15.6, 65], [18, 67.4], [28.4, 67.4], [lead(2)[0], 66.4], lead(2)],
};
export const run = (name, z = PB) => TRACK[name].map(([x, y]) => [x, y, z]);

export function drawBoard(T) {
  const { k, P, at, S, L, D, wrap, slab, top, outline, hole, cyl, put, putPlan, card } = T;
  const strip = (name, tone = "lo") => L(top(TRACK[name], PB), { tone });

  // ---------- the two halves of the PCB, their tabs, the copper and the silkscreen ----------
  function pcb() {
    const probe = box(0, 0, 70, 24.4, 1.6), out = [];
    out.push(`<path class="iso-halo" d="${k.haloOf(box(0, 0, 70, 80.2, 1.6), 0, 1, P)}"/>`);
    const sp = [];
    sp.push(wrap("nu-pcb", slab(probe, 0, PB, "hi", { steps: 5, crease: "lo" })));
    for (const [a, b] of [[16, 18.5], [38.5, 42.1], [50.4, 53.5]]) sp.push(wrap("nu-pcb", slab(box(a, 24.3, b - a, 1.2, 0), 0, PB, "lo", { crease: "none" })));
    // small tracks between the probe's parts
    const t = [];
    for (let i = 0; i < 9; i++) t.push(top([[39.6, 12.8 + i * 0.6], [43 + i * 0.2, 12.8 + i * 0.6], [46 + (i % 3) * 1.4, 15.6 + i * 0.4]], PB));
    for (let i = 0; i < 6; i++) t.push(top([[9.6, 8.9 + i * G], [13 + (i % 2), 8.9 + i * G]], PB));
    for (let i = 0; i < 5; i++) t.push(top([[32.4 + i * 0.9, 19.6], [32.4 + i * 0.9, 21.4], [30.6 + i * 1.8, 22.8]], PB));
    sp.push(L(t.join(""), { tone: "faint" }) + D([...range(9, (i) => [46 + (i % 3) * 1.4, 15.6 + i * 0.4]), ...range(6, (i) => [13 + (i % 2), 8.9 + i * G]), ...range(5, (i) => [30.6 + i * 1.8, 22.8])].map(([x, y]) => at([x, y, PB])), { size: 0.7, tone: "lo" }));
    for (const [x, y] of [[3.2, 3.8], [3.2, 6.3], [66.7, 3.8], [66.7, 6.3], [3.2, 19], [3.2, 21.5]]) sp.push(`<path class="nu-pad" d="${k.ring(x, y, 0.8, PB, P, 14)}"/>`, hole(k.ring(x, y, 0.45, PB, P, 12)));
    sp.push(L([box(6.9, 7.4, 3, 15.6), box(20.6, 1.1, 3.4, 10.6), box(31.6, 1.1, 5.4, 2.8)].map((p) => outline(p, PB)).join(""), { tone: "faint" }));
    sp.push(D(range(22, (i) => at([12 + i * 2.55, 23.2 - (i % 3) * 0.7, PB])), { size: 0.4, tone: "lo" }));
    out.push(card("st-link", sp.join("")));

    const main = [], ring = [[1.2, 25.4], [68.8, 25.4], [70, 26.6], [70, 79], [68.8, 80.2], [48.6, 80.2], [46.5, 82.4], [13.6, 82.4], [11.5, 80.2], [1.2, 80.2], [0, 79], [0, 26.6]];
    main.push(wrap("nu-pcb", S(k.extrude(ring, 0, PB, P, { convex: false }), { tone: "hi", crease: "lo" })));
    // fan-out of the chip toward the two pairs of connectors
    const f = [];
    for (let i = 0; i < 14; i++) if (i !== 4) f.push(top([lead(17 + i), [41 + i * 0.5, lead(17 + i)[1]], [52 - i * 0.2, 73 - i * 2.4], [57.6, 73 - i * 2.4]], PB));
    for (let i = 0; i < 15; i++) f.push(top([lead(50 + Math.min(i, 14)), [24.6 - i * 0.4, 54.9 + i * 0.5], [14 + i * 0.12, 47 + i * 2], [7.2, 47 + i * 2]], PB));
    for (let i = 0; i < 11; i++) f.push(top([lead(5 + i), [lead(5 + i)[0], 66.2 + (i % 4) * 0.5]], PB));
    main.push(L(f.join(""), { tone: "faint" }));
    main.push(D(range(40, (i) => at([13.4 + (i % 10) * 0.9, 50 + Math.floor(i / 10) * 5.1 + (i % 2) * 0.6, PB])), { size: 0.4, tone: "lo" }));
    main.push(D(range(30, (i) => at([51.6 + (i % 5) * 0.9, 56 + Math.floor(i / 5) * 3.4, PB])), { size: 0.4, tone: "lo" }));
    for (const [x, y] of [[10.9, 27.9], [59.1, 29.2], [43.8, 79.9]]) main.push(hole(k.ring(x, y, 1.6, PB, P, 26)), L(k.ring(x, y, 1.6, PB, P, 26), { tone: "mid" }));
    // the empty place of the X3 crystal: outline and two plated holes
    main.push(card("mco-hse", L(outline(box(25.8, 70.8, 10.7, 4.3, 2.1), PB, 6), { tone: "mid" }) + [28.1, 33.1].map((x) => `<path class="nu-pad" d="${k.ring(x, 72.9, 0.85, PB, P, 14)}"/>` + hole(k.ring(x, 72.9, 0.45, PB, P, 12))).join("")));
    main.push(L([box(9.3, 40.4, 3.2, 20.6), box(9.3, 63.3, 3.2, 15.4), box(57.6, 31.3, 3.2, 25.6), box(57.6, 58.1, 3.2, 20.6), box(1.7, 30.3, 5.5, 48.5), box(62.7, 30.3, 5.5, 48.5)].map((p) => outline(p, PB)).join(""), { tone: "faint" }));
    out.push(card("stm32-package", main.join("")));
    // the tracks of the story
    out.push(card("usb-connector", strip("dp") + L(top(TRACK.dp.map(([x, y]) => [x + 0.7, y + 0.7]), PB), { tone: "lo" }) + strip("usb5v")), card("power-jumpers", strip("five")), card("status-leds", strip("led3")), card("regulators", strip("three") + strip("vdd")));
    out.push(card("cn2-jumpers", ["swclkA", "swclkB", "swdioA", "swdioB"].map((n) => strip(n)).join("")), card("reset-button", strip("nrst")), card("user-button", strip("pc13")));
    out.push(card("user-led", strip("pa5", "mid") + strip("led2", "mid") + strip("ledgnd")), card("headers", strip("morpho", "mid")));
    return out.join("");
  }

  // ---------- small parts ----------
  const both = (ids, svg) => (ids ? card(ids, svg) : svg);
  function smd(x, y, along = "x", s = 1, ids = "", cls = "") {
    const [w, d] = along === "x" ? [1.6 * s, 0.8 * s] : [0.8 * s, 1.6 * s], p = box(x - w / 2, y - d / 2, w, d, 0), h = 0.6 * s;
    const ends = along === "x" ? [box(p.x, p.y, 0.35 * s, d, 0), box(p.x + w - 0.35 * s, p.y, 0.35 * s, d, 0)] : [box(p.x, p.y, w, 0.35 * s, 0), box(p.x, p.y + d - 0.35 * s, w, 0.35 * s, 0)];
    putPlan(p, PB, PB + h, both(ids, wrap(cls || "nu-dark", slab(p, PB, h, "mid", { crease: "none" })) + L(ends.map((e) => outline(e, PB + h)).join(""), { tone: "mid" })));
  }
  // a chip with gull-wing leads on its two visible sides; the hidden ones are not drawn
  function chip(p, h, ids, { nx = 0, ny = 0, dot = null, l = 1, print = 0 } = {}) {
    const zt = PB + h, w = [];
    for (let i = 0; i < nx; i++) { const x = p.x + ((i + 0.5) * p.w) / nx; w.push(T.poly([[x, p.y + p.d, PB + h * 0.5], [x, p.y + p.d + l * 0.4, PB + h * 0.45], [x, p.y + p.d + l * 0.55, PB], [x, p.y + p.d + l, PB]])); }
    for (let i = 0; i < ny; i++) { const y = p.y + ((i + 0.5) * p.d) / ny; w.push(T.poly([[p.x + p.w, y, PB + h * 0.5], [p.x + p.w + l * 0.4, y, PB + h * 0.45], [p.x + p.w + l * 0.55, y, PB], [p.x + p.w + l, y, PB]])); }
    // the tips of the leads on the far sides
    for (let i = 0; i < nx; i++) { const x = p.x + ((i + 0.5) * p.w) / nx; w.push(top([[x, p.y - l], [x, p.y]], PB)); }
    for (let i = 0; i < ny; i++) { const y = p.y + ((i + 0.5) * p.d) / ny; w.push(top([[p.x - l, y], [p.x, y]], PB)); }
    const text = range(print, (i) => top([[p.x + p.w * 0.24, p.y + p.d * (0.36 + i * 0.13)], [p.x + p.w * (0.24 + [0.5, 0.42, 0.3, 0.46][i % 4]), p.y + p.d * (0.36 + i * 0.13)]], zt)).join("");
    putPlan(box(p.x - (ny ? l : 0), p.y - (nx ? l : 0), p.w + (ny ? 2 * l : 0), p.d + (nx ? 2 * l : 0)), PB, zt, both(ids, L(w.join(""), { tone: "hi" }) + wrap("nu-dark", slab(p, PB, h, "hi", { crease: "lo", bevel: 0.25 })) + (dot ? L(k.ring(dot[0], dot[1], 0.55, zt, P, 14), { tone: "mid" }) : "") + (text ? L(text, { tone: "lo", free: true }) : "")));
  }
  // a row (or two) of square pins in their black base
  function pins(x, y, nx, ny, ids, { h = 8.4 } = {}) {
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
      const c = [x + i * G, y + j * G], p = box(c[0] - G / 2, c[1] - G / 2, G, G, 0.25);
      putPlan(p, PB, PB + h, both(ids, wrap("nu-dark", slab(p, PB, 2.5, "mid")) + wrap("nu-gold", slab(box(c[0] - 0.32, c[1] - 0.32, 0.64, 0.64, 0), PB + 2.5, h - 2.5, "hi", { crease: "none" }))));
    }
  }
  // pins that carry a jumper: the cap covers two of them
  function jumper(x, y, along, ids) {
    const p = along === "x" ? box(x - 1.2, y - 1.2, G + 2.4, 2.4, 0.3) : box(x - 1.2, y - 1.2, 2.4, G + 2.4, 0.3);
    const base = k.insetPlan(p, 0.05), zt = PB + 8.6;
    const c = along === "x" ? [[x, y], [x + G, y]] : [[x, y], [x, y + G]];
    putPlan(p, PB, zt, card(ids, wrap("nu-dark", slab(base, PB, 2.4, "mid")) + wrap("nu-face", slab(p, PB + 2.4, 6.2, "hi", { crease: "mid", bevel: 0.25 })) + hole(c.map(([a, b]) => outline(box(a - 0.5, b - 0.5, 1, 1, 0.1), zt)).join("")) + L(c.map(([a, b]) => outline(box(a - 0.5, b - 0.5, 1, 1, 0.1), zt)).join(""), { tone: "mid" })));
  }
  // a female socket strip
  function socket(x, y, n, ids) {
    const p = box(x - 1.25, y - 1.27, 2.5, n * G, 0.2), zt = PB + 8.5, c = range(n, (i) => box(x - 0.5, y + i * G - 0.5, 1, 1, 0.1));
    putPlan(p, PB, zt, card(ids, wrap("nu-face", slab(p, PB, 8.5, "hi", { crease: "lo" })) + hole(c.map((q) => outline(q, zt)).join("")) + L(c.map((q) => outline(q, zt)).join(""), { tone: "mid" }) + L(range(n - 1, (i) => k.segment([p.x + p.w, y + (i + 0.5) * G, PB], [p.x + p.w, y + (i + 0.5) * G, zt], P)).join(""), { tone: "faint" })));
  }
  function button([x, y], ids, part) {
    const p = box(x - 3.2, y - 3.2, 6.4, 6.4, 0.4), legs = [box(x - 5, y - 2.6, 1.9, 0.8, 0), box(x - 5, y + 1.8, 1.9, 0.8, 0), box(x + 3.1, y - 2.6, 1.9, 0.8, 0), box(x + 3.1, y + 1.8, 1.9, 0.8, 0)];
    const l = legs.map((q) => wrap("nu-metal", slab(q, PB, 0.4, "hi", { crease: "none" })));
    put([x - 5, x + 5, y - 3.2, y + 3.2, PB, PB + 9], card(ids, l[0] + l[1] + wrap("nu-metal", slab(p, PB, 3.4, "hi", { crease: "lo" })) + L(range(4, (i) => k.ring(x + [-2.5, 2.5, -2.5, 2.5][i], y + [-2.5, -2.5, 2.5, 2.5][i], 0.35, PB + 3.4, P, 10)).join(""), { tone: "mid" }) + l[2] + l[3]
      + `<g data-part="${part}">${wrap("nu-face", cyl(x, y, 2.6, PB + 3.4, 4.8, "hi", 36, 0.4))}${L(k.ring(x, y, 2, PB + 8.2, P, 30), { tone: "lo" })}</g>`));
  }
  function light([x, y], ids, part, w = 1.6, d = 0.9) {
    const p = box(x - w / 2, y - d / 2, w, d, 0.1), [gx, gy] = at([x, y, PB + 0.8]);
    putPlan(p, PB, PB + 0.8, card(ids, `<g data-part="${part}"><circle class="nu-glow" cx="${gx.toFixed(1)}" cy="${gy.toFixed(1)}" r="9"/></g>` + wrap("nu-led", slab(p, PB, 0.8, "hi", { crease: "none" }))));
  }

  // ---------- the probe half ----------
  function probe() {
    // Mini-B socket: a folded steel shell with its two pairs of legs
    const zt = PB + 3.9, { x, y, w, d } = CN1;
    const legs = [[x - 1.6, 0.6], [x - 1.6, 5.8]].map(([a, b]) => wrap("nu-metal", slab(box(a, b, 1.7, 2, 0.1), PB, 0.3, "hi", { crease: "none" }))).join(""), legsR = [0.6, 5.8].map((b) => wrap("nu-metal", slab(box(x + w - 0.1, b, 1.7, 2, 0.1), PB, 0.3, "hi", { crease: "none" }))).join("");
    put([x - 1.6, x + w + 1.6, y, y + d, PB, zt], card("usb-connector", legs + wrap("nu-metal", slab(CN1, PB, 3.9, "hi", { crease: "lo", bevel: 0.3 })) + L(outline(box(x + 1.6, y + 2, 1.5, 3.4, 0.2), zt) + outline(box(x + w - 3.1, y + 2, 1.5, 3.4, 0.2), zt) + top([[x + 0.2, y + d - 1.6], [x + w - 0.2, y + d - 1.6]], zt), { tone: "mid" }) + legsR));
    jumper(CN2.x, CN2.y, "y", "cn2-jumpers");
    jumper(CN2.x, CN2.y + 2 * G, "y", "cn2-jumpers");
    pins(CN4.x, CN4.y, 1, 6, "st-link");
    pins(CN3.x, CN3.y, 1, 2, "virtual-com-port");
    pins(JP1.x, JP1.y, 2, 1, "power-jumpers");
    chip(U2, 1.5, "st-link", { nx: 12, ny: 12, dot: [32.6, 12.8], print: 3 });
    const X1 = box(23.4, 11.5, 4, 10.8, 2);
    putPlan(X1, PB, PB + 3.6, card("mco-hse", wrap("nu-metal", slab(X1, PB, 3.6, "hi", { steps: 8, crease: "mid", bevel: 0.35 })) + L(outline(k.insetPlan(X1, 0.7), PB + 3.6, 8), { tone: "mid" })));
    light(LD1, "status-leds", "ld1", 2.8, 4.2);
    chip(T2, 1.5, "power-jumpers", { nx: 4, dot: [59.3, 18.3], l: 0.9 });
    chip(box(50.2, 15.4, 2.6, 1.6, 0.1), 1.1, "st-link", { nx: 3, l: 0.6 });
    chip(box(54.8, 15.2, 2, 1.4, 0.1), 1, "st-link", { nx: 2, l: 0.6 });
    for (const [a, b] of [[12.7, 7], [12.7, 9], [12.7, 11], [12.7, 13], [12.7, 15], [17.2, 13.4], [17.2, 15.4], [17.2, 17.4]]) if (Math.abs(b - 19.7) > 1) smd(a, b, "x", 0.9, "st-link");
    for (const [a, b] of [[28.8, 5.6], [30.4, 5.6], [34.2, 7.4], [35.8, 7.4], [37.4, 7.4], [28.9, 16.8], [29.2, 21.6], [41.6, 12.2], [43.4, 12.2], [48.3, 12.4], [49.9, 12.4], [43.6, 18.2], [45.2, 18.2], [47.4, 19.4], [49, 19.4], [51, 20.8], [52.6, 20.8], [54.6, 12.6], [56, 20.2], [59.4, 12], [61, 12], [62.6, 12], [55.4, 9]]) smd(a, b, "y", 0.85, "st-link");
  }

  // ---------- the target half ----------
  function target() {
    button(B1, "user-button", "b1");
    button(B2, "reset-button", "b2");
    for (const [a, b] of [[34.9, 26.9], [34.9, 28.9], [34.9, 30.9], [34.9, 32.6]]) smd(a, b, "x", 0.9, a ? "user-button" : "");
    // VIN regulator with its tab, its diode, its capacitors
    const zt = PB + 1.8, legs = range(3, (i) => wrap("nu-metal", slab(box(U3.x - 1.7, U3.y + 0.7 + i * 2.3, 1.8, 0.7, 0), PB, 0.5, "hi", { crease: "none" }))).join("");
    put([U3.x - 1.7, U3.x + U3.w + 1.7, U3.y, U3.y + U3.d, PB, zt], card("regulators", legs + wrap("nu-metal", slab(box(U3.x + U3.w - 0.2, U3.y + 1.7, 1.9, 3.1, 0), PB, 0.5, "hi", { crease: "none" })) + wrap("nu-dark", slab(U3, PB, 1.8, "hi", { crease: "lo", bevel: 0.2 })) + L(top([[29, 35], [29, 38.2]], zt) + top([[30, 35], [30, 37]], zt), { tone: "lo", free: true })));
    const block = (p, h, ids, mark) => putPlan(p, PB, PB + h, card(ids, wrap("nu-dark", slab(p, PB, h, "hi", { crease: "lo" })) + L(top([[p.x + mark, p.y + 0.1], [p.x + mark, p.y + p.d - 0.1]], PB + h), { tone: "mid" })));
    block(box(18.8, 33.7, 4.4, 2.5), 2.1, "regulators", 1);
    block(box(18.8, 37.1, 4.6, 3.2), 2.2, "regulators", 1.1);
    block(box(34.7, 35.2, 1.8, 3.4), 1.7, "regulators", 0.9);
    chip(U4, 0.8, "regulators", { ny: 3, l: 0.4, dot: [44.8, 38.2] });
    for (const [a, b] of [[41.9, 38.2], [41.9, 40.6], [50.2, 38], [50.2, 40.4]]) smd(a, b, "y", 0.95, "regulators");
    pins(JP5.x, JP5.y, 1, 1, "power-jumpers");
    jumper(JP5.x + G, JP5.y, "x", "power-jumpers");
    jumper(JP6.x, JP6.y, "x", "power-jumpers");
    light(LD3, "status-leds", "ld3");
    smd(23, 47.5, "x", 0.95, "status-leds");
    light(LD2, "user-led", "ld2");
    smd(R31[0], R31[1], "x", 1, "user-led");
    chip(U5, 1.5, "stm32-package", { nx: 16, ny: 16, dot: [28.7, 62.2], print: 4 });
    block(box(28, 45, 1.8, 3), 1.4, "stm32-package", 0.9);
    for (const [a, b] of [[43.6, 53.9], [43.6, 56.4]]) block(box(a, b - 0.9, 3, 1.7), 1.4, "stm32-package", 1.5);
    for (const [a, b, o] of [[26, 47.4, "y"], [43.4, 51.8, "x"], [21.6, 61.4, "y"], [23.6, 61.4, "y"], [43.9, 62.2, "x"], [43.9, 63.6, "x"], [23.8, 69, "x"], [35.3, 67.8, "x"], [24.2, 77.1, "x"], [29.2, 77.3, "y"], [31.2, 77.3, "y"]]) smd(a, b, o, 0.95, "stm32-package");
    for (let i = 0; i < 5; i++) for (let j = 0; j < 2; j++) smd(27.2 + i * 1.35, 67.9 + j * 1.8, "y", 0.75, "stm32-package");
    const X2 = box(17.2, 71.9, 6.8, 3.6, 0.5);
    putPlan(X2, PB, PB + 2.2, card("mco-hse", wrap("nu-face", slab(X2, PB, 2.2, "hi", { steps: 3, crease: "lo", bevel: 0.3 })) + L(k.ring(18.4, 74.4, 0.4, PB + 2.2, P, 10), { tone: "mid" })));
    // connectors
    pins(3.2, 31.7, 2, 19, "headers");
    pins(64.1, 31.7, 2, 19, "headers");
    socket(10.9, 41.8, 8, "headers");
    socket(10.9, 64.7, 6, "headers");
    socket(59.2, 32.7, 10, "headers");
    socket(59.2, 59.5, 8, "headers");
  }
  return { pcb, probe, target, smd, chip, pins, light };
}
