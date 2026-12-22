// The connected thermostat of the embedded journey, front cover off: its back
// shell, the PCB, a coin cell, an nRF52-class microcontroller, its two crystals,
// the buck inductor, the sensor on an isolated tongue with its I2C pull-ups, the
// switched battery divider, the meandered PCB antenna and the SWD pads.
// Shared by the phase figures (scripts/figures/embedded/*.mjs); `o` shifts it on the bench.

export const SHELL = { x: -112, y: -78, w: 224, d: 156, r: 16 };
export const SHELL_H = 7;
export const PCB = { x: -106, y: -72, w: 212, d: 144, r: 12 };
export const PB = SHELL_H + 1.6; // top of the board

export const MCU = { x: 4, y: -28, w: 20, d: 20, r: 1 };
export const XTAL32M = { x: 32, y: -34, w: 9, d: 7, r: 1 };
export const XTAL32K = { x: 32, y: -20, w: 10, d: 4, r: 2 };
export const INDUCTOR = { x: -8, y: -6, w: 8, d: 8, r: 1.2 };
export const LDO = { x: -20, y: -36, w: 7, d: 5, r: 0.5 };
export const SENSOR = { x: 82, y: -58, w: 9, d: 9, r: 0.6 };
export const PULLUPS = [{ x: 48, y: -50, w: 6, d: 3, r: 0.4 }, { x: 48, y: -44, w: 6, d: 3, r: 0.4 }];
export const DIVIDER = [{ x: -14, y: 28, w: 6, d: 3, r: 0.4 }, { x: -14, y: 36, w: 6, d: 3, r: 0.4 }];
export const SWITCH = { x: -4, y: 30, w: 6, d: 7, r: 0.5 };
export const CELL = { c: [-56, 16], r: 32 };
export const ANT = { x: 66, y: 4, w: 32, d: 58 };
export const CAPS = [[2, -32], [26, -24], [10, -4], [-2, -16], [28, -8], [-18, -26], [-4, 6]];

export function thermostat(J, o = [0, 0], { mcu = "c-mcu architecture-nrf", cell = true, cellCards = "applications-battery-life" } = {}) {
  const { k, P, at, S, L, D, card } = J;
  const [ox, oy] = o;
  const sh = (p) => ({ ...p, x: p.x + ox, y: p.y + oy });
  const pt = (x, y, z) => [x + ox, y + oy, z];
  const poly = (pts, closed = false) => k.pathOf(pts.map((p) => at(pt(...p))), closed);
  const depth = (x, y) => k.depthOf([x + ox, y + oy, 0], P);
  const out = [];

  // back shell and its wall-plate bosses
  out.push(`<path class="iso-halo" d="${k.haloOf(sh(SHELL), 0, SHELL_H, P)}"/>`);
  out.push(S(k.slabOf(sh(SHELL), 0, SHELL_H, P, 8, 1), { tone: "lo" }));
  out.push(L(k.planOutline(sh(k.insetPlan(SHELL, 1.6)), SHELL_H, P, 8), { tone: "faint" }));
  // the board
  out.push(S(k.slabOf(sh(PCB), SHELL_H, PB - SHELL_H, P, 8, 0.4), { tone: "mid", crease: "faint" }));
  const holes = k.corners(PCB, 9).map(([x, y]) => [x + ox, y + oy]);
  out.push(L(holes.map(([x, y]) => k.ring(x, y, 3.2, PB, P, 18)).join(""), { tone: "lo" }));
  out.push(D(holes.map(([x, y]) => at([x, y, PB])), { size: 0.55 }));
  // the sensor sits on a tongue cut out of the board, so the MCU's heat does not reach it
  out.push(L(poly([[74, -66, PB], [74, -38, PB], [100, -38, PB]]) + poly([[71, -66, PB], [71, -35, PB], [100, -35, PB]]), { tone: "lo" }));
  // ground pour edge around the antenna keep-out
  out.push(L(poly([[ANT.x - 4, ANT.y - 4, PB], [ANT.x - 4, ANT.y + ANT.d + 4, PB], [ANT.x + ANT.w + 4, ANT.y + ANT.d + 4, PB]]), { tone: "faint" }));

  // traces
  const tr = (pts) => poly(pts.map(([x, y]) => [x, y, PB]));
  const i2c = [0, 1].map((i) => tr([[MCU.x + MCU.w, MCU.y + 4 + i * 2.4], [44 - i * 2.4, MCU.y + 4 + i * 2.4], [44 - i * 2.4, -47 + i * 3], [60, -47 + i * 3], [78, -47 + i * 3], [78 + i * 2.4, SENSOR.y + SENSOR.d]])).join("");
  out.push(card("c-i2c", L(i2c, { tone: "lo" })));
  out.push(L(tr([[MCU.x + MCU.w, MCU.y + 12], [ANT.x + 2, MCU.y + 12], [ANT.x + 2, ANT.y]]), { tone: "lo" })); // RF feed
  out.push(L(tr([[XTAL32K.x, XTAL32K.y + 2], [MCU.x + MCU.w, XTAL32K.y + 2]]) + tr([[XTAL32M.x, XTAL32M.y + 3.5], [MCU.x + MCU.w, XTAL32M.y + 3.5]]), { tone: "faint" }));
  out.push(card("circuits-voltage-divider", L(tr([[CELL.c[0] + 20, CELL.c[1] + 20], [DIVIDER[0].x, DIVIDER[1].y + 1.5]]) + tr([[DIVIDER[0].x + 6, DIVIDER[0].y + 1.5], [MCU.x + 4, DIVIDER[0].y + 1.5], [MCU.x + 4, MCU.y + MCU.d]]), { tone: "faint" })));
  out.push(L(tr([[CELL.c[0] + 26, CELL.c[1] - 14], [INDUCTOR.x, INDUCTOR.y + 4]]) + tr([[INDUCTOR.x + 4, INDUCTOR.y], [INDUCTOR.x + 4, MCU.y + MCU.d]]) + tr([[LDO.x + 3.5, LDO.y + LDO.d], [LDO.x + 3.5, CELL.c[1] - 26]]), { tone: "faint" }));

  const items = [];
  const add = (x, y, svg) => items.push({ key: depth(x, y), svg });
  const chip = (plan, h, tone = "mid", pins = 0) => {
    const p = sh(plan);
    const s = [S(k.slabOf(p, PB, h, P, 2, 0.3), { tone, crease: "faint" }), D([at([p.x + 1.4, p.y + 1.4, PB + h])], { size: 0.4, tone: "lo" })];
    if (pins) {
      const xs = Array.from({ length: pins }, (_, i) => p.x + ((i + 1) * p.w) / (pins + 1));
      const ys = Array.from({ length: pins }, (_, i) => p.y + ((i + 1) * p.d) / (pins + 1));
      s.push(D([...xs.map((x) => at([x, p.y + p.d + 0.8, PB])), ...ys.map((y) => at([p.x + p.w + 0.8, y, PB]))], { size: 0.3, tone: "lo" }));
    }
    return s.join("");
  };
  const smd = (plan, tone = "mid") => { const p = sh(plan); return S(k.slabOf(p, PB, 1, P, 1), { tone, crease: "none" }) + D([at([p.x + 0.8, p.y + p.d / 2, PB + 1]), at([p.x + p.w - 0.8, p.y + p.d / 2, PB + 1])], { size: 0.28, tone: "lo" }); };

  // coin cell in its holder
  const [cx, cy] = CELL.c;
  add(cx, cy, card(cellCards, [
    S(k.slabOf(sh({ x: cx - 36, y: cy - 30, w: 72, d: 60, r: 6 }), PB, 2.4, P, 6, 0.4), { tone: "lo" }),
    ...(cell ? [] : [L(k.ring(cx + ox, cy + oy, CELL.r, PB + 2.4, P, 64), { tone: "mid" }), S(k.slabOf(sh({ x: cx - 4, y: cy - 4, w: 8, d: 8, r: 4 }), PB + 2.4, 0.4, P, 4), { tone: "hi", crease: "none" })]),
    ...(cell ? [
    S(k.cylinder(cx + ox, cy + oy, CELL.r, PB + 2.4, 5.4, P, 72, 0.6), { tone: "hi", crease: "lo" }),
    L(k.ring(cx + ox, cy + oy, CELL.r - 3, PB + 7.8, P, 64), { tone: "faint" }),
    L(k.lineOnTop([cx + ox - 4, cy + oy], [cx + ox + 4, cy + oy], PB + 7.8, P) + k.lineOnTop([cx + ox, cy + oy - 4], [cx + ox, cy + oy + 4], PB + 7.8, P), { tone: "lo" }),
    ] : []),
    S(k.slabOf(sh({ x: cx + 18, y: cy - 8, w: 22, d: 16, r: 2 }), PB + 7.8, 0.8, P, 2, 0.3), { tone: "mid" }),
    D([at(pt(cx + 34, cy, PB + 8.6))], { size: 0.5 }),
  ].join("")));
  add(MCU.x + 10, MCU.y + 10, card(mcu, [
    chip(MCU, 1.3, "mid", 7),
    S(k.slabOf(sh(k.insetPlan(MCU, 4)), PB + 1.3, 0.2, P, 1), { tone: "mid", crease: "none" }),
    k.faceTextSvg(k.topMatrix(pt(MCU.x + 10, MCU.y + 12, PB + 1.5), PB + 1.5, P, "x"), "N52840", { size: 2.4, tone: "lo", anchor: "middle" }),
  ].join("")));
  add(XTAL32M.x + 4, XTAL32M.y + 3, card("architecture-clock-tree", S(k.slabOf(sh(XTAL32M), PB, 1.6, P, 2, 0.3), { tone: "hi", crease: "lo" })));
  add(XTAL32K.x + 5, XTAL32K.y + 2, card("devices-quartz", S(k.slabOf(sh(XTAL32K), PB, 1.6, P, 4, 0.3), { tone: "hi", crease: "lo" })));
  add(INDUCTOR.x + 4, INDUCTOR.y + 4, card("circuits-buck-boost", S(k.slabOf(sh(INDUCTOR), PB, 4, P, 3, 0.4), { tone: "mid" }) + L(k.ring(INDUCTOR.x + 4 + ox, INDUCTOR.y + 4 + oy, 2.4, PB + 4, P, 18), { tone: "lo" })));
  add(LDO.x + 3, LDO.y + 2, card("circuits-ldo", chip(LDO, 1.2, "mid", 2)));
  for (const [x, y] of CAPS) add(x, y, card("circuits-decoupling", smd({ x: x - 1.6, y: y - 0.9, w: 3.2, d: 1.8, r: 0.2 })));
  add(SENSOR.x + 4, SENSOR.y + 4, card("c-sensor", chip(SENSOR, 1.1, "hi", 0) + L(k.ring(SENSOR.x + 4.5 + ox, SENSOR.y + 4.5 + oy, 1.6, PB + 1.1, P, 14), { tone: "lo" })));
  PULLUPS.forEach((r) => add(r.x + 3, r.y + 1, card("circuits-pull-up", smd(r))));
  DIVIDER.forEach((r) => add(r.x + 3, r.y + 1, card("circuits-voltage-divider", smd(r))));
  add(SWITCH.x + 3, SWITCH.y + 3, card("devices-mosfet-switch", chip(SWITCH, 1.1, "mid", 2)));
  // the antenna: a meander etched in copper, and its matching network
  const meander = [];
  const ax = ANT.x + ox, ay = ANT.y + oy;
  let up = true;
  meander.push([ax + 2, ay]);
  for (let i = 0; i < 7; i++) {
    const x = ax + 2 + i * 4.4;
    meander.push([x, up ? ay + ANT.d : ay + 6], [x + 4.4, up ? ay + ANT.d : ay + 6]);
    up = !up;
  }
  out.push(card("c-radio networks-radio-range", L(k.pathOf(meander.map(([x, y]) => at([x, y, PB]))), { tone: "mid" })));
  for (const [x, y] of [[52, -16], [56, -16], [60, -16]]) add(x, y, smd({ x: x - 1.4, y: y - 0.8, w: 2.8, d: 1.6, r: 0.2 }));
  // the display's flat-cable connector, a push button, spare passives and silkscreen
  const FPC = { x: -44, y: 50, w: 64, d: 9, r: 0.6 };
  add(FPC.x + 32, FPC.y + 4, S(k.slabOf(sh(FPC), PB, 2.6, P, 2, 0.3), { tone: "lo" }) + S(k.slabOf(sh({ x: FPC.x + 2, y: FPC.y - 1.6, w: FPC.w - 4, d: 2.2, r: 0.3 }), PB + 2.6, 0.6, P, 1), { tone: "mid", crease: "none" }) + D(Array.from({ length: 24 }, (_, i) => at(pt(FPC.x + 4 + i * 2.43, FPC.y + FPC.d + 0.9, PB))), { size: 0.25, tone: "lo" }));
  const BTN = { x: -98, y: 44, w: 10, d: 10, r: 1 };
  add(BTN.x + 5, BTN.y + 5, S(k.slabOf(sh(BTN), PB, 2.4, P, 2, 0.3), { tone: "mid" }) + S(k.cylinder(BTN.x + 5 + ox, BTN.y + 5 + oy, 2.8, PB + 2.4, 1.2, P, 20), { tone: "hi" }));
  for (const [x, y, w, d] of [[-30, -48, 3.2, 1.8], [-30, -44, 3.2, 1.8], [-36, -8, 1.8, 3.2], [-40, -8, 1.8, 3.2], [16, 14, 3.2, 1.8], [22, 14, 3.2, 1.8], [40, 24, 1.8, 3.2], [-60, 52, 3.2, 1.8], [-70, -50, 3.2, 1.8], [-66, -46, 3.2, 1.8], [36, -58, 3.2, 1.8], [100, 28, 1.8, 3.2]]) add(x, y, smd({ x: x - w / 2, y: y - d / 2, w, d, r: 0.2 }));
  const silk = (x, y, txt, size = 2.6) => k.faceTextSvg(k.topMatrix(pt(x, y, PB), PB, P, "x"), txt, { size, tone: "faint" });
  out.push(silk(-96, -40, "SWD"), silk(-98, 62, "RST"), silk(-40, 66, "J2 EPD"), silk(76, -28, "U3"), silk(66, 68, "ANT1"), silk(-100, 6, "BT1 CR2477"), silk(8, -32, "U1"), silk(-24, 22, "R7 R8"), silk(40, -66, "thermo v2.1", 3.2));
  // SWD pads and an LED
  out.push(card("c-debugger", L([0, 1, 2].flatMap((i) => [0, 1].map((j) => k.ring(-90 + ox + i * 5, -58 + oy + j * 5, 1.6, PB, P, 12))).join(""), { tone: "lo" })));
  add(60, 50, smd({ x: 57, y: 49, w: 4, d: 2, r: 0.3 }, "hi"));

  items.sort((a, b) => a.key - b.key);
  out.push(...items.map((i) => i.svg));

  const mid = (p, z) => pt(p.x + p.w / 2, p.y + p.d / 2, z);
  return {
    svg: out.join(""),
    pt,
    mid,
    at3: (x, y, z) => pt(x, y, z),
    spots: {
      mcu: mid(MCU, PB + 1.5),
      mcuRight: pt(MCU.x + MCU.w, MCU.y + 6, PB + 0.6),
      xtal32k: mid(XTAL32K, PB + 1.6),
      xtal32m: mid(XTAL32M, PB + 1.6),
      cell: pt(cx, cy, PB + 7.8),
      cellTab: pt(cx + 30, cy, PB + 8.6),
      inductor: mid(INDUCTOR, PB + 4),
      ldo: mid(LDO, PB + 1.2),
      cap: pt(CAPS[0][0], CAPS[0][1], PB + 1),
      sensor: mid(SENSOR, PB + 1.1),
      pullup: mid(PULLUPS[0], PB + 1),
      divider: mid(DIVIDER[1], PB + 1),
      ant: pt(ANT.x + ANT.w / 2, ANT.y + ANT.d, PB),
      antFeed: pt(ANT.x + 2, ANT.y, PB),
      swd: pt(-85, -55, PB),
      i2c: pt(60, -47, PB),
    },
    // pulse routes, in world points
    routes: {
      wake: [mid(XTAL32K, PB + 1.6), pt(MCU.x + MCU.w, XTAL32K.y + 2, PB), mid(MCU, PB + 1.5)],
      power: [pt(cx, cy, PB + 7.8), pt(cx + 26, cy - 14, PB), pt(INDUCTOR.x, INDUCTOR.y + 4, PB), mid(INDUCTOR, PB + 4), pt(INDUCTOR.x + 4, MCU.y + MCU.d, PB), pt(CAPS[0][0], CAPS[0][1], PB + 1), mid(MCU, PB + 1.5)],
      i2cOut: [mid(MCU, PB + 1.5), pt(MCU.x + MCU.w, MCU.y + 4, PB), pt(44, MCU.y + 4, PB), pt(44, -47, PB), pt(78, -47, PB), pt(78, SENSOR.y + SENSOR.d, PB), mid(SENSOR, PB + 1.1)],
      adc: [pt(cx, cy, PB + 7.8), pt(cx + 20, cy + 20, PB), pt(DIVIDER[0].x, DIVIDER[1].y + 1.5, PB), mid(DIVIDER[1], PB + 1), pt(DIVIDER[0].x + 6, DIVIDER[0].y + 1.5, PB), pt(MCU.x + 4, DIVIDER[0].y + 1.5, PB), pt(MCU.x + 4, MCU.y + MCU.d, PB), mid(MCU, PB + 1.5)],
      rf: [mid(MCU, PB + 1.5), pt(MCU.x + MCU.w, MCU.y + 12, PB), pt(ANT.x + 2, MCU.y + 12, PB), pt(ANT.x + 2, ANT.y, PB), pt(ANT.x + 6.4, ANT.y + ANT.d, PB), pt(ANT.x + 15, ANT.y + 6, PB), pt(ANT.x + 24, ANT.y + ANT.d, PB)],
    },
  };
}

// a bench plate with feet, a ruler strip and corner screws
export function bench(J, plan, label = "") {
  const { k, P, at, S, L, D } = J;
  const out = [`<path class="iso-halo" d="${k.haloOf(plan, -14, 10, P)}"/>`];
  const byDepth = (pts) => [...pts].sort((a, b) => k.depthOf([a[0], a[1], 0], P) - k.depthOf([b[0], b[1], 0], P));
  for (const [x, y] of byDepth(k.corners(plan, 20))) {
    out.push(S(k.cylinder(x, y, 7, -14, 1.6, P, 28), { tone: "lo" }));
    out.push(S(k.cylinder(x, y, 5.4, -12.4, 2.4, P, 28), { tone: "mid" }));
  }
  out.push(S(k.slabOf(plan, -10, 10, P, 8, 1.6), { tone: "mid" }));
  out.push(L(k.planOutline(k.insetPlan(plan, 5), 0, P), { tone: "lo" }));
  const screws = k.corners(plan, 10);
  out.push(L(screws.map(([x, y]) => k.ring(x, y, 2.2, 0, P, 16)).join(""), { tone: "lo" }));
  out.push(D(screws.map(([x, y]) => at([x, y, 0])), { size: 0.5 }));
  const strip = { x: plan.x + 18, y: plan.y + plan.d - 14, w: plan.w - 36, d: 7, r: 1 };
  out.push(S(k.slabOf(strip, 0, 0.6, P, 3), { tone: "lo", crease: "none" }));
  const ticks = k.topTicks(strip.x + 4, strip.x + strip.w - 4, 5, 5, strip.y + 0.8, 0.6, [2, 3.6], P);
  out.push(L(ticks.minor, { tone: "lo" }), L(ticks.major, { tone: "mid" }));
  if (label) out.push(k.faceTextSvg(k.topMatrix([plan.x + 22, plan.y + plan.d - 20], 0, P, "x"), label, { size: 4, tone: "lo" }));
  return out.join("");
}

// radio rings in screen space around a world point, animated by the hooks (data-part="waves")
export const wavesSvg = (n = 3, part = "waves") => `<g data-part="${part}" style="opacity:0">${Array.from({ length: n }, () => `<ellipse class="hwf-wave" cx="0" cy="0" rx="1" ry="1"/>`).join("")}</g>`;
export const WAVE_CSS = `<style>.hwf-wave{fill:none;stroke:var(--anatomy-lit);stroke-width:.8px}</style>`;
// hooks source defining `function <name>(ctx)` that animates the rings of data-part=<part>
// at screen point A while ctx.index is in `steps`; the figure's own phaseFrame calls it
export const wavesLive = (name, A, steps, { part = "waves", inward = false, rx = 110, ry = 64 } = {}) => `
const ${name}G = svg.querySelector('[data-part="${part}"]');
function ${name}(ctx) {
  const on = ${JSON.stringify(steps)}.includes(ctx.index);
  ${name}G.style.opacity = on ? "1" : "0";
  if (!on) return;
  const els = [...${name}G.children];
  const tt = ctx.calm ? 0 : ctx.d / Math.max(ctx.speed, 1);
  els.forEach((el, i) => {
    let t = ctx.calm ? 0.3 + i * 0.25 : (tt * 0.8 + i / els.length) % 1;
    if (${inward}) t = 1 - t;
    el.setAttribute("cx", ${JSON.stringify(A)}[0]); el.setAttribute("cy", ${JSON.stringify(A)}[1]);
    el.setAttribute("rx", (6 + t * ${rx}).toFixed(1)); el.setAttribute("ry", (4 + t * ${ry}).toFixed(1));
    el.style.opacity = ((1 - t) * 0.85).toFixed(2);
  });
}
`;
