// The Basys 3 itself, in millimetres, measured on the official top photo (about 121 × 71 mm).
// x: from SW15 (left) to SW0 (right). y: from the connector edge (0) to the switch edge (70.6).
// turned: the same board turned by half a turn, connectors toward the viewer.
export const W = 120.8, D = 70.6, PB = 1.6;
export const SWX = (i) => 110.6 - i * 6.71, LDX = (i) => 109.6 - i * 6.57;
export const FPGA = { x: 55.3, y: 23.9, w: 10.3, d: 10.3 };

export function basysBoard(J, T, { turned = false, raised = [0, 1], fpga = true, cable = true } = {}) {
  const { k, P, at, L, D: dots, poly, card } = J;
  const { range, wrap, box, slab, cyl, outline, ringAt, fill, hole, put, putPlan, smd, chip, led, socketRow } = T;
  const Z = PB;
  const X = (x) => (turned ? W - x : x), Y = (y) => (turned ? D - y : y);
  const at3 = (x, y, z = Z) => [X(x), Y(y), z];
  const R = (x, y, w, d, r = 0.2) => (turned ? box(W - x - w, D - y - d, w, d, r) : box(x, y, w, d, r));
  const path = (pts, z = Z) => poly(pts.map(([x, y]) => at3(x, y, z)));
  const maybe = (ids, svg) => (ids ? card(ids, svg) : svg);
  const S2 = (x, y, o) => smd(X(x), Y(y), Z, o);
  const CH = (p, h, o) => chip(R(p.x, p.y, p.w, p.d, 0.2), Z, h, o);

  function pcb() {
    const B = { x: 0, y: 0, w: W, d: D, r: 1 }, o = [`<path class="iso-halo" d="${k.haloOf(B, 0, PB, P)}"/>`];
    o.push(wrap("bx-pcb", slab(B, 0, PB, "hi", { steps: 4, crease: "lo" })));
    const t = [];
    // switches and LEDs to the chip: one trace each, fanned toward its two lower corners
    for (let i = 0; i < 16; i++) {
      const right = i < 8, n = right ? i : 15 - i, bend = 38.2 + n * 0.75, xe = right ? 65.6 + 0.2 : 55.1, ye = 24.6 + n * 1.15;
      if (i > 1) t.push(path([[SWX(i) + 1.4, 56.4], [SWX(i) + 1.4, 51.6 - n * 0.22], [right ? 79 - n * 1.1 : 53.4 - 0.35 * n, 51.6 - n * 0.22], [right ? 79 - n * 1.1 : 53.4 - 0.35 * n, bend - 2], [right ? 68 + n * 0.4 : 53.4 - 0.35 * n, ye + 1], [xe, ye]]));
    }
    // FT2232 to the chip, the two video buses, the clock, Pmod signals
    for (let i = 0; i < 6; i++) t.push(path([[36.6, 9.4 + i * 1.1], [44 - i * 0.7, 9.4 + i * 1.1], [47.4 - i * 0.7, 18 + i * 1.1], [51.6 - i * 0.2, 24.6 + i], [55.1, 24.6 + i]]));
    for (let i = 0; i < 14; i++) t.push(path([[49 + i * 1.65, 14.6], [49 + i * 1.65, 16.6 + Math.abs(i - 6.5) * 0.3], [56 + i * 0.66, 22 - Math.abs(i - 6.5) * 0.15], [56 + i * 0.66, 23.7]]));
    for (let i = 0; i < 8; i++) {
      t.push(path([[11, 12 + i * 1.7], [15 - i * 0.2, 12 + i * 1.7], [24 - i * 0.4, 19.6 + i * 0.5], [46 - i * 0.3, 19.6 + i * 0.55], [51, 25.6 + i * 0.6], [55.1, 25.6 + i * 0.6]]));
      t.push(path([[110, 12 + i * 1.7], [106 + i * 0.2, 12 + i * 1.7], [98 + i * 0.3, 28.2 + i * 0.35], [72 + i * 0.4, 28.2 + i * 0.35], [65.8, 25 + i * 0.9]]));
      t.push(path([[110, 35.4 + i * 1.7], [105 + i * 0.2, 35.4 + i * 1.7], [101.8 + i * 0.1, 32.6 - i * 0.3], [74, 31.2 - i * 0.24], [65.8, 26 + i * 0.9]]));
    }
    o.push(L(t.join(""), { tone: "faint" }));
    const v = [];
    for (let i = 0; i < 15; i++) for (let r = 0; r < 2; r++) v.push([27 + i * 1.3, 33.6 + r * 1.4]);
    for (let i = 0; i < 12; i++) v.push([69 + i * 1.6, 22.6 + (i % 2)], [70 + i * 1.7, 40 + (i % 3)], [13 + (i % 3) * 1.2, 30 + i * 1.6]);
    o.push(dots(v.map(([x, y]) => at(at3(x, y))), { size: 0.35, tone: "mid" }));
    // silkscreen: frames, no words
    const silk = [R(1.5, 32.6, 10, 18.8), R(1.5, 9.6, 10, 18.8), R(109.3, 32.6, 10, 18.8), R(109.3, 9.6, 10, 18.8), R(14.8, 38.8, 34.8, 12), R(53.2, 45.6, 24, 4, 1.4), R(24, 20.6, 25, 4.6, 0.6), R(14.6, 0.5, 8.8, 14)];
    o.push(L(silk.map((p) => outline(p, Z, 3)).join(""), { tone: "lo" }));
    for (const [x, y] of [[3.7, 67], [117.2, 67], [3.7, 3.8], [117.2, 3.8]]) o.push(fill("bx-pad", ringAt(X(x), Y(y), 2.7, Z)), hole(ringAt(X(x), Y(y), 1.65, Z)), L(ringAt(X(x), Y(y), 2.7, Z), { tone: "mid" }));
    return o.join("");
  }

  // the two inputs, the answer, the clock: the copper of this circuit
  const TR = {
    sw0: [[SWX(0) + 1.4, 56.4], [SWX(0) + 1.4, 51.8], [79, 51.8], [79, 36.2], [68, 26], [65.8, 26]],
    sw1: [[SWX(1) + 1.4, 56.4], [SWX(1) + 1.4, 51], [77.8, 51], [77.8, 36.8], [68.2, 27.2], [65.8, 27.2]],
    ld0: [[65.8, 28.6], [70, 28.6], [76.6, 37.4], [76.6, 50.2], [106.4, 50.2], [109.6, 51.4], [109.6, 52.2]],
    clk: [[61, 41.4], [61, 36.6], [60.4, 34.4]],
    usb: [[31.2, 7.5], [31.2, 5]],
    jtag: [[36.6, 12.6], [45.8, 12.6], [49.2, 21.2], [51.9, 27.6], [55.1, 27.6]],
  };
  const trace = (id, key) => card(id, `<path class="iso-line bx-trace" data-tone="lo" d="${path(TR[key])}"/>`);

  function parts() {
    // slide switches: body with an open window, the lever at one end
    for (let i = 0; i < 16; i++) {
      const x = SWX(i), p = R(x - 2.9, 56.8, 5.8, 12.2, 0.4), zt = Z + 3.6, up = raised.includes(i), w = R(x - 1.9, 58.8, 3.8, 8.4, 0.2), lv = R(x - 1.6, up ? 59.2 : 63.2, 3.2, 3.6, 0.3);
      const live = "switches";
      put([p.x, p.x + p.w, p.y, p.y + p.d, Z, zt + 4], card(live, wrap("bx-black", slab(p, Z, 3.6, "hi", { crease: "lo" })) + hole(outline(w, zt)) + L(outline(w, zt), { tone: "lo" }) + wrap(i < 2 ? "bx-metal" : "bx-dim", slab(lv, zt - 0.4, 4.2, "hi", { crease: "lo", bevel: 0.3 }))));
      S2(x + 1.4, 55.4, { along: "y", s: 0.7, ids: "switches" });
    }
    for (let i = 0; i < 16; i++) led(X(LDX(i)), Y(53.25), Z, { along: "y", s: 0.95, ids: "leds", part: i ? "" : "ld0" });
    // display
    const d = R(15.5, 39.4, 33.4, 10.8, 0.3), zd = Z + 7, seg = [];
    for (let n = 0; n < 4; n++) {
      const x0 = 19 + n * 8, s = 0.5, a = (x, y) => at3(x0 + x + (y - 45) * -0.1, y, zd), bar = (x1, y1, x2, y2) => { const hx = Math.abs(x2 - x1) > 1 ? 0 : s, hy = hx ? 0 : s; return poly([a(x1 - hx, y1 - hy), a(x2 - hx, y2 - hy), a(x2 + hx, y2 + hy), a(x1 + hx, y1 + hy)], true); };
      seg.push(bar(0.7, 41.4, 3.5, 41.4), bar(0.7, 44.9, 3.5, 44.9), bar(0.7, 48.4, 3.5, 48.4), bar(0.1, 41.9, 0.1, 44.4), bar(4.1, 41.9, 4.1, 44.4), bar(0.1, 45.4, 0.1, 47.9), bar(4.1, 45.4, 4.1, 47.9), k.ring(...at3(x0 + 5.7, 48.4).slice(0, 2), 0.45, zd, P, 10));
    }
    putPlan(d, Z, zd, card("seven-segment", wrap("bx-dim", slab(d, Z, 7, "hi", { crease: "lo" })) + fill("bx-seg", seg.join(""))));
    // push buttons
    const button = (x, y, ids, cls = "bx-black", s = 6) => {
      const p = R(x - s / 2, y - s / 2, s, s, 0.5), [cx, cy] = at3(x, y), feet = [[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b]) => outline(R(x + a * s * 0.36 - 0.5, y + b * (s / 2 + 0.05) - 0.4, 1, 0.8, 0), Z)).join("");
      put([p.x, p.x + p.w, p.y - 0.45, p.y + p.d + 0.45, Z, Z + 5], card(ids, fill("bx-lead", feet) + wrap("bx-black", slab(p, Z, 2.4, "hi", { crease: "lo" })) + wrap("bx-metal", slab(k.insetPlan(p, 0.5), Z + 2.4, 0.5, "hi", { crease: "none" })) + wrap(cls, cyl(cx, cy, s * 0.29, Z + 2.9, 2.1, "hi", { crease: "none" }))));
    };
    for (const [x, y] of [[89.6, 48.1], [89.6, 41.2], [80.8, 41.2], [98.3, 41.2], [89.6, 34.2]]) button(x, y, "buttons");
    button(107.1, 5.5, "prog-done", "bx-bright", 5);
    led(X(112.3), Y(5.5), Z, { ids: "prog-done", part: "done" });
    // Pmod sockets: twelve holes on the outer face, bent pins behind
    for (const [side, y0] of [[0, 34.3], [0, 11], [1, 34.3], [1, 11]]) {
      const x0 = side ? 116 : -4.2, p = R(x0, y0, 8.5, 15.4, 0.2), o = [], zt = Z + 8, fx = turned ? p.x + p.w : p.x + p.w, outer = turned ? !side : side;
      const pin = range(6, (i) => range(2, (j) => { const y = y0 + 1.35 + i * 2.54, xa = side ? 116 : 4.3, xb = side ? 111.6 + j * 2 : 8.7 - j * 2; return poly([at3(xa, y, Z + 2.4 + j * 2.5), at3(xb, y, Z + 2.4 + j * 2.5), at3(xb, y, Z)]); }).join("")).join("");
      const pinSvg = `<path class="iso-line bx-pin" data-tone="mid" d="${pin}"/>`;
      o.push(wrap("bx-black", slab(p, Z - 0.5, 8.5, "hi", { crease: "lo" })));
      if (outer) for (let i = 0; i < 6; i++) for (let j = 0; j < 2; j++) { const y = p.y + 1.35 + i * 2.54; o.push(hole(poly([[fx, y - 0.5, Z + 1.6 + j * 2.5], [fx, y + 0.5, Z + 1.6 + j * 2.5], [fx, y + 0.5, Z + 2.6 + j * 2.5], [fx, y - 0.5, Z + 2.6 + j * 2.5]], true))); }
      o.push(L(range(5, (i) => poly([[p.x, p.y + 2.6 + i * 2.54, zt], [p.x + p.w, p.y + 2.6 + i * 2.54, zt]])).join(""), { tone: "faint" }));
      putPlan(p, Z, zt, card("pmod", o.join("")));
      const q = R(side ? 111 : 4.35, y0, 4.9, 15.4, 0);
      putPlan(q, Z, Z + 5.2, card("pmod", pinSvg));
    }
    // configuration: USB bridge, mode jumper, status lights
    CH({ x: 27, y: 8.4, w: 8.4, d: 8.4 }, 0.9, { nx: 16, ny: 16, ids: "usb-bridge", reach: 0.6, lw: 0.22 });
    led(X(37.6), Y(3), Z, { ids: "usb-bridge", s: 0.8, part: "rx" }); led(X(41.4), Y(3), Z, { ids: "usb-bridge", s: 0.8 });
    led(X(79.2), Y(3.8), Z, { ids: "big-sockets", s: 0.8 });
    led(X(8.2), Y(1.6), Z, { along: "x", ids: "regulators", part: "pwr" });
    const pinRow = (pts, ids, cap) => {
      const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]), p = R(Math.min(...xs) - 1.27, Math.min(...ys) - 1.27, Math.max(...xs) - Math.min(...xs) + 2.54, Math.max(...ys) - Math.min(...ys) + 2.54, 0.3), o = [wrap("bx-black", slab(p, Z, 2.5, "hi", { crease: "lo" }))];
      const order = [...pts].sort((a, b) => k.depthOf(at3(...a), P) - k.depthOf(at3(...b), P));
      for (const [x, y] of order) o.push(wrap("bx-gold", slab(R(x - 0.32, y - 0.32, 0.64, 0.64, 0), Z + 2.5, 5.5, "hi", { crease: "none" })));
      if (cap) o.push(wrap("bx-bright", slab(R(...cap, 0.3), Z + 2.6, 6, "hi", { crease: "lo" })) + hole(outline(R(cap[0] + cap[2] / 2 - 0.5, cap[1] + cap[3] / 2 - 0.5, 1, 1, 0), Z + 8.6)));
      putPlan(p, Z, Z + 8.6, card(ids, o.join("")));
    };
    pinRow([[101.2, 9.9], [101.2, 7.36], [101.2, 4.82], [101.2, 2.28]], "mode-jumper", [100, 1.1, 2.4, 5]);
    pinRow([[10.4, 9.4], [10.4, 6.86], [10.4, 4.32]], "power-input", [9.2, 5.7, 2.4, 4.9]);
    pinRow([[18.2, 18], [20.74, 18]], "power-input");
    // power switch
    const sw = R(15.8, 1.2, 6.3, 12, 0.4), slot = R(17.2, 3.6, 3.5, 7.2, 0.2);
    putPlan(sw, Z, Z + 9, card("power-input", wrap("bx-black", slab(sw, Z, 5.4, "hi", { crease: "lo" })) + hole(outline(slot, Z + 5.4)) + wrap("bx-metal", slab(R(17.5, 7, 2.9, 3.4, 0.2), Z + 5, 4, "hi", { crease: "lo" }))));
    // micro-USB
    const mu = R(27.2, -0.8, 7.6, 5.6, 0.5), face = turned ? mu.y + mu.d : null, muo = [wrap("bx-metal", slab(mu, Z, 2.7, "hi", { crease: "lo" })), L(outline(R(29, 1.6, 1.2, 1.6, 0.1), Z + 2.7) + outline(R(31.8, 1.6, 1.2, 1.6, 0.1), Z + 2.7), { tone: "lo" })];
    if (turned) muo.push(hole(poly([[mu.x + 0.6, face, Z + 0.9], [mu.x + 1.3, face, Z + 0.3], [mu.x + mu.w - 1.3, face, Z + 0.3], [mu.x + mu.w - 0.6, face, Z + 0.9], [mu.x + mu.w - 0.6, face, Z + 2.3], [mu.x + 0.6, face, Z + 2.3]], true)));
    putPlan(mu, Z, Z + 2.7, card("power-input usb-bridge", muo.join("")));
    // VGA
    const vb = R(44.2, -2.2, 31.9, 16.6, 0.5), vs = R(45.4, -3.2, 29.5, 1, 0.2), shell = R(51.8, -8, 16.8, 4.8, 1.6), vf = turned ? shell.y + shell.d : 0;
    putPlan(vb, Z, Z + 12, card("big-sockets", wrap("bx-black", slab(vb, Z, 12, "hi", { crease: "lo" })) + hole(outline(R(46, 6, 4, 7.4, 0.3), Z + 12) + outline(R(70.3, 6, 4, 7.4, 0.3), Z + 12)) + wrap("bx-metal", slab(R(46.8, 7, 2.4, 5, 0.6), Z + 12, 0.5, "hi", { crease: "none" }) + slab(R(71.1, 7, 2.4, 5, 0.6), Z + 12, 0.5, "hi", { crease: "none" }))));
    putPlan(vs, Z, Z + 12, card("big-sockets", wrap("bx-metal", slab(vs, Z, 12, "hi", { crease: "lo" }))));
    const posts = [47.4, 70].map((x) => wrap("bx-metal", slab(R(x, -7.4, 3, 4.2, 0.8), Z + 4.4, 3.4, "hi", { crease: "lo" })));
    let pinsVga = "";
    if (turned) for (let r = 0; r < 3; r++) for (let i = 0; i < 5; i++) pinsVga += k.sideRing([shell.x + 3.6 + i * 2.3 + (r === 1 ? -0.8 : 0), vf, Z + 3.8 + r * 2.2], 0.42, "y", P, 10);
    putPlan(R(47.4, -8, 25.6, 4.8), Z, Z + 11, card("big-sockets", posts[turned ? 1 : 0] + wrap("bx-metal", slab(shell, Z + 2, 8, "hi", { crease: "lo" })) + (turned ? fill("bx-dimfill", poly([[shell.x + 1.4, vf, Z + 2.8], [shell.x + shell.w - 1.4, vf, Z + 2.8], [shell.x + shell.w - 0.8, vf, Z + 9.2], [shell.x + 0.8, vf, Z + 9.2]], true)) + hole(pinsVga) : "") + posts[turned ? 0 : 1]));
    // USB-A host
    const ua = R(83.8, -1, 13.2, 14.6, 0.3), uf = ua.y + ua.d;
    putPlan(ua, Z, Z + 7, card("big-sockets", wrap("bx-metal", slab(ua, Z, 7, "hi", { crease: "lo" })) + L([86, 91.6].map((x) => outline(R(x, 2.6, 3, 6.4, 0.3), Z + 7)).join(""), { tone: "lo" }) + (turned ? hole(poly([[ua.x + 0.6, uf, Z + 0.7], [ua.x + ua.w - 0.6, uf, Z + 0.7], [ua.x + ua.w - 0.6, uf, Z + 6.3], [ua.x + 0.6, uf, Z + 6.3]], true)) + fill("bx-dimfill", poly([[ua.x + 1.4, uf, Z + 3.6], [ua.x + ua.w - 1.4, uf, Z + 3.6], [ua.x + ua.w - 1.4, uf, Z + 5.6], [ua.x + 1.4, uf, Z + 5.6]], true)) : "")));
    CH({ x: 85.4, y: 18.4, w: 8.4, d: 8.4 }, 0.9, { nx: 16, ny: 16, ids: "big-sockets", reach: 0.6, lw: 0.22 });
    // small parts around the chip, the regulators' passives, the rest
    const p2 = [];
    for (const s of [-1, 1]) for (let i = 0; i < 6; i++) p2.push([60.45 + s * (7.2 + (i % 3) * 2), 22.6 + Math.floor(i / 3) * 13, "y"]);
    for (let i = 0; i < 4; i++) p2.push([58 + i * 1.7, 20.4, "x"], [57.4 + i * 2, 37.6, "y"]);
    for (const [x, y, a] of p2) S2(x, y, { along: a, s: 0.72 });
    for (const [x, y] of [[17.6, 28.4], [17.6, 26], [20.4, 29.6], [20.4, 27.2], [20.6, 24.8], [24, 32.4], [26.6, 32.4], [29.2, 29.6], [29.2, 27.2], [31.6, 26], [31.6, 28.6]]) S2(x, y, { s: 0.95, ids: "regulators" });
    for (let i = 0; i < 4; i++) S2(98.6, 18.4 + i * 1.6, { s: 0.72 });
    if (fpga) {
      const f = R(FPGA.x, FPGA.y, 10.3, 10.3, 0.3);
      putPlan(f, Z, Z + 1.3, card("fpga-chip", wrap("bx-dim", slab(f, Z, 0.4, "hi", { crease: "none" })) + wrap("bx-black", slab(k.insetPlan(f, 0.25), Z + 0.4, 0.9, "hi", { crease: "lo", bevel: 0.15 })) + L(ringAt(...at3(56.6, 33).slice(0, 2), 0.4, Z + 1.3, 12) + range(3, (i) => path([[58, 27 + i * 1.5], [63 - i, 27 + i * 1.5]], Z + 1.3)).join(""), { tone: "mid" })));
    }
  }
  // parts under the board, not visible from above: dashed outlines
  const under = (ids, p) => card(ids, `<path class="iso-line bx-under" d="${outline(R(...p), Z)}"/>`);
  const beneath = () => under("regulators", [21.8, 26.4, 5, 4]) + under("regulators", [33.4, 25.6, 3, 3]) + under("oscillator", [59.6, 41.2, 2.8, 3.4]) + under("spi-flash", [69.2, 16.4, 10.3, 7.5]);
  // the USB cable: plug and lead
  const plugLine = turned ? null : T.curve([[31, -11, 3], [31, -18, 3.4], [32.5, -26, 2], [37, -36, 0.8]]);
  const plug = () => card("power-input usb-bridge", wrap("bx-black", slab(R(26, -12, 10, 11, 1), Z - 0.6, 4.6, "hi", { crease: "lo", bevel: 0.4 })));
  return { X, Y, at3, R, pcb, trace, TR, parts, beneath, plug, plugLine, under };
}
