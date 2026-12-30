// Shared parts of the four Arduino Uno figures: solids, cables, painter's order,
// small components (chips, resistors, capacitors, headers, LEDs) and their colours.
export function tools(J) {
  const { k, P, at, S, L, D, poly, card } = J;
  const range = (n, f = (i) => i) => Array.from({ length: n }, (_, i) => f(i));
  const wrap = (cls, svg) => `<g class="${cls}">${svg}</g>`;
  const box = (x, y, w, d, r = 0.2) => ({ x, y, w, d, r });
  const slab = (plan, z, h, tone = "mid", { steps = 2, bevel = 0, crease = "faint", inner = "" } = {}) => S(k.slabOf({ r: 0.2, ...plan }, z, h, P, steps, bevel), { tone, crease, inner });
  const prism = (ring, z, h, tone = "hi", crease = "lo") => S(k.extrude(ring, z, h, P), { tone, crease });
  const cyl = (x, y, r, z, h, tone = "hi", { steps = 28, bevel = 0, crease = "faint" } = {}) => S(k.cylinder(x, y, r, z, h, P, steps, bevel), { tone, crease });
  const top = (pts, z, closed = false) => poly(pts.map(([x, y]) => [x, y, z]), closed);
  const outline = (p, z, steps = 2) => k.planOutline({ r: 0, ...p }, z, P, steps);
  const ringAt = (x, y, r, z, n = 24) => k.ring(x, y, r, z, P, n);
  const fill = (cls, d) => `<path class="${cls}" d="${d}"/>`;
  const hole = (d) => fill("uno-hole", d);
  const faceX = (x, y0, z0, y1, z1) => poly([[x, y0, z0], [x, y1, z0], [x, y1, z1], [x, y0, z1]], true);
  const faceY = (y, x0, z0, x1, z1) => poly([[x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1]], true);
  // text lying on a top face, read along x
  const label = (x, y, z, text, { size = 2, tone = "mid", anchor = "start", along = "x" } = {}) => k.faceTextSvg(k.topMatrix([x, y], z, P, along), text, { size, tone, anchor });
  const mid = (p, z) => [p.x + p.w / 2, p.y + p.d / 2, z];

  // a cable: a round tube of constant width along a 3D polyline
  function tube(points, r, { tone = "mid", cls = "" } = {}) {
    const p = points.map(at), w = r * k.cameraOf(P).k, left = [], right = [];
    p.forEach((q, i) => {
      const a = p[Math.max(0, i - 1)], b = p[Math.min(p.length - 1, i + 1)];
      const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1;
      left.push([q[0] - (dy / l) * w, q[1] + (dx / l) * w]);
      right.push([q[0] + (dy / l) * w, q[1] - (dx / l) * w]);
    });
    const body = k.pathOf([...left, ...[...right].reverse()], true);
    const shine = k.pathOf(p.map((q, i) => [q[0] * 0.5 + left[i][0] * 0.25 + right[i][0] * 0.25, q[1] + (right[i][1] - left[i][1] < 0 ? 1 : -1) * w * 0.35]));
    return `<g class="iso-solid uno-wire ${cls}"><path class="iso-top" d="${body}"/><path class="iso-line iso-edge" data-tone="${tone}" d="${body}"/>${w > 2.5 ? L(shine, { tone: "lo" }) : ""}</g>`;
  }
  // a smooth curve through control points (Catmull-Rom)
  function curve(pts, per = 8) {
    const out = [];
    for (let i = 0; i < pts.length - 1; i++) {
      const [a, b, c, d] = [pts[Math.max(0, i - 1)], pts[i], pts[i + 1], pts[Math.min(pts.length - 1, i + 2)]];
      for (let s = 0; s < per; s++) {
        const t = s / per;
        out.push([0, 1, 2].map((j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t ** 3)));
      }
    }
    return [...out, pts[pts.length - 1]];
  }

  // painter's order: every item carries its bounding box, boxes are compared by separation
  const items = [];
  function put([x0, x1, y0, y1, z0, z1], svg) {
    const c = k.boxCorners({ x: x0, y: y0, w: x1 - x0, d: y1 - y0 }, z0, z1).map(at), xs = c.map((p) => p[0]), ys = c.map((p) => p[1]);
    items.push({ b: [x0, x1, y0, y1, z0, z1], svg, s: [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)] });
  }
  const putPlan = (p, z0, z1, svg) => put([p.x, p.x + p.w, p.y, p.y + p.d, z0, z1], svg);
  function ordered() {
    const e = 1e-6, n = items.length, behind = (a, b) => a[1] <= b[0] + e || a[3] <= b[2] + e || a[5] <= b[4] + e;
    const after = items.map(() => []), need = new Array(n).fill(0);
    for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) {
      const a = items[i], b = items[j];
      if (a.s[1] < b.s[0] || b.s[1] < a.s[0] || a.s[3] < b.s[2] || b.s[3] < a.s[2]) continue;
      const ab = behind(a.b, b.b), ba = behind(b.b, a.b);
      if (!ab && !ba) console.warn("boxes meet:", a.b.map((v) => +v.toFixed(1)).join(","), "|", b.b.map((v) => +v.toFixed(1)).join(","));
      if (ab === ba) continue;
      if (ab) { after[i].push(j); need[j]++; } else { after[j].push(i); need[i]++; }
    }
    const out = [], done = new Array(n).fill(false);
    while (out.length < n) {
      let i = need.findIndex((v, m) => !done[m] && v === 0);
      if (i < 0) { console.warn("painter's cycle"); i = done.indexOf(false); }
      done[i] = true;
      out.push(items[i].svg);
      for (const j of after[i]) need[j]--;
    }
    items.length = 0;
    return out.join("");
  }

  const maybe = (ids, svg) => (ids ? card(ids, svg) : svg);
  // a two-pad part: metal ends, body between them
  function smd(x, y, z, { along = "x", s = 1, l = 2, w = 1.2, h = 0.7, ids = "", cls = "uno-black" } = {}) {
    l *= s; w *= s; h *= s;
    const p = along === "x" ? box(x - l / 2, y - w / 2, l, w, 0) : box(x - w / 2, y - l / 2, w, l, 0), e = l * 0.24;
    const a = along === "x" ? box(p.x, p.y, e, w, 0) : box(p.x, p.y, w, e, 0), b = along === "x" ? box(p.x + l - e, p.y, e, w, 0) : box(p.x, p.y + l - e, w, e, 0);
    const m = along === "x" ? box(p.x + e, p.y, l - 2 * e, w, 0) : box(p.x, p.y + e, w, l - 2 * e, 0);
    putPlan(p, z, z + h, maybe(ids, wrap("uno-metal", slab(a, z, h, "mid", { crease: "none" })) + wrap(cls, slab(m, z, h, "mid", { crease: "none" })) + wrap("uno-metal", slab(b, z, h, "mid", { crease: "none" }))));
  }
  // a black chip with gull-wing leads: nx along its two x sides, ny along its two y sides
  function chip(p, z, h, { nx = 0, ny = 0, ids = "", reach = 1, mark = true, lw = 0.4, text = "", size = 1 } = {}) {
    const back = [], front = [];
    const lead = (x, y, dx, dy) => { const a = [x, y, z + h * 0.55], b = [x + dx * 0.45, y + dy * 0.45, z + h * 0.5], c = [x + dx * 0.6, y + dy * 0.6, z + 0.1], e = [x + dx, y + dy, z + 0.1], hw = lw / 2, o = dx ? [0, hw] : [hw, 0]; const q = [a, b, c, e]; return poly([...q.map(([u, v, t]) => [u - o[0], v - o[1], t]), ...q.reverse().map(([u, v, t]) => [u + o[0], v + o[1], t])], true); };
    for (let i = 0; i < nx; i++) { const x = p.x + ((i + 0.5) * p.w) / nx; back.push(lead(x, p.y, 0, -reach)); front.push(lead(x, p.y + p.d, 0, reach)); }
    for (let i = 0; i < ny; i++) { const y = p.y + ((i + 0.5) * p.d) / ny; back.push(lead(p.x, y, -reach, 0)); front.push(lead(p.x + p.w, y, reach, 0)); }
    const zt = z + h, rx = ny ? reach : 0, ry = nx ? reach : 0;
    put([p.x - rx, p.x + p.w + rx, p.y - ry, p.y + p.d + ry, z, zt], maybe(ids, fill("uno-lead", back.join("")) + wrap("uno-black", slab(p, z, h, "hi", { crease: "lo" })) + (mark ? L(ringAt(p.x + p.w * 0.14, p.y + p.d * 0.84, Math.min(p.w, p.d) * 0.06, zt, 12), { tone: "mid" }) : "") + (text ? label(p.x + p.w / 2, p.y + p.d / 2 + size * 0.35, zt, text, { size, anchor: "middle", tone: "mid" }) : "") + fill("uno-lead", front.join(""))));
  }
  // an LED: white base, lens, and a glow that the live code can drive
  function led(x, y, z, { along = "y", s = 1, ids = "", part = "" } = {}) {
    const l = 2 * s, w = 1.25 * s, p = along === "x" ? box(x - l / 2, y - w / 2, l, w, 0) : box(x - w / 2, y - l / 2, w, l, 0), [cx, cy] = at([x, y, z + 0.8 * s]), r = 2.6 * s * k.cameraOf(P).k;
    putPlan(p, z, z + 0.8 * s, maybe(ids, wrap("uno-metal", slab(p, z, 0.35 * s, "hi", { crease: "none" })) + wrap("uno-lens", slab(k.insetPlan({ ...p, r: 0.1 }, 0.15 * s), z + 0.35 * s, 0.45 * s, "hi", { crease: "none" })) + `<circle class="uno-glow"${part ? ` data-part="${part}"` : ""} cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${r.toFixed(1)}"/>`));
  }
  // a female header: one black strip, one square hole per pin
  function socketRow(x, y, n, z, { g = 2.54, h = 8.5, ids = "", mark = -1, markIds = "" } = {}) {
    const p = box(x - g / 2, y - g / 2, n * g, g, 0.1), zt = z + h, o = [];
    o.push(wrap("uno-black", slab(p, z, h, "hi", { crease: "lo" })));
    o.push(L(range(n - 1, (i) => k.segment([p.x + (i + 1) * g, p.y + g, z], [p.x + (i + 1) * g, p.y + g, zt], P)).join(""), { tone: "faint" }));
    for (let i = 0; i < n; i++) { const q = box(p.x + i * g + g * 0.25, p.y + g * 0.25, g * 0.5, g * 0.5, 0); o.push(fill("uno-metalfill", outline(k.insetPlan(q, -g * 0.07), zt)) + hole(outline(q, zt))); }
    putPlan(p, z, zt, maybe(ids, o.join("")) + (mark >= 0 ? card(markIds, `<path class="iso-line iso-edge uno-mark" d="${outline(box(p.x + mark * g + g * 0.1, p.y + g * 0.1, g * 0.8, g * 0.8, 0), zt)}"/>`) : ""));
  }
  // a male header: plastic base and gold pins
  function pins(x, y, nx, ny, z, { g = 2.54, h = 8.5, ids = "" } = {}) {
    const p = box(x - g / 2, y - g / 2, nx * g, ny * g, 0.4), o = [wrap("uno-black", slab(p, z, 2.5, "hi", { crease: "lo" }))];
    for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) o.push(wrap("uno-gold", slab(box(x + i * g - 0.32, y + j * g - 0.32, 0.64, 0.64, 0), z + 2.5, h - 2.5, "hi", { crease: "none" })));
    putPlan(p, z, z + h, maybe(ids, o.join("")));
  }
  // a DIP package with its lid ground away: base, floor, walls, 14 legs a side, legs numbered from the notch (right end).
  // Returns what is behind the die, what is in front of it, and where each leg ends inside.
  function opened(p, z, { base = 6, wall = 3, rim = 8, legs = "", ids = "", drop = 0 } = {}) {
    const zf = z + base, zt = zf + wall, step = p.w / 14, xOf = (n) => (n <= 14 ? p.x + p.w - (n - 0.5) * step : p.x + (n - 14.5) * step);
    const back = [], front = [], leads = [];
    const leg = (n) => {
      const x = xOf(n), s = n <= 14 ? -1 : 1, y = n <= 14 ? p.y : p.y + p.d, a = step * 0.3, b = step * 0.13, out = s * step * 0.34, zl = zf - 0.6;
      return fill("uno-lead", top([[x - a, y], [x + a, y], [x + a, y + out], [x - a, y + out]], zl, true) + faceY(y + out, x - a, z - 1, x + a, zl) + faceY(y + out, x - b, z - drop, x + b, z - 1));
    };
    back.push(range(14, (i) => leg(i + 1)).join(""));
    back.push(wrap("uno-black", slab({ ...p, r: 0.6 }, z, base, "hi", { crease: "lo" })));
    back.push(fill("uno-hole", outline(k.insetPlan({ ...p, r: 0 }, rim), zf)));
    const w = (x, y, ww, d) => wrap("uno-black", slab(box(x, y, ww, d, 0), zf, wall, "hi", { crease: "lo" }));
    back.push(w(p.x, p.y, p.w, rim), w(p.x, p.y + rim, rim, p.d - 2 * rim));
    // the lead frame: one finger per leg, from the wall to the die
    const inner = (n) => { const x = xOf(n), s = n <= 14 ? 1 : -1, y = n <= 14 ? p.y + rim : p.y + p.d - rim; return [Math.min(p.x + p.w - rim - 3, Math.max(p.x + rim + 3, x)), y + s * 1.4, zf + 0.2]; };
    front.push(w(p.x, p.y + p.d - rim, p.w, rim), w(p.x + p.w - rim, p.y + rim, rim, p.d - 2 * rim));
    // the half-moon notch at the end of legs 1 and 28
    const yc = p.y + p.d / 2, xe = p.x + p.w, m = range(15, (i) => [xe - rim * 0.55 * Math.sin((i / 14) * Math.PI), yc - rim * 0.55 * Math.cos((i / 14) * Math.PI)]);
    front.push(hole(top(m, zt, true)), L(top(m, zt), { tone: "hi" }), L(ringAt(xe - rim * 0.5, p.y + rim * 0.5, rim * 0.14, zt, 14), { tone: "mid" }));
    front.push(range(14, (i) => leg(i + 15)).join(""));
    return { back: back.join(""), front: front.join(""), inner, xOf, zf, zt, step };
  }
  // a bond wire: a thin arch from a pad to a finger of the frame
  const bond = (a, b, rise = 5) => poly(range(13, (i) => { const t = i / 12; return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t + Math.sin(Math.PI * t) * rise]; }));
  // a flat tile on a top face
  const tile = (x, y, w, d, z, cls, extra = "") => `<path class="${cls}"${extra} d="${top([[x, y], [x + w, y], [x + w, y + d], [x, y + d]], z, true)}"/>`;
  return { opened, bond, tile, range, wrap, box, slab, prism, cyl, top, outline, ringAt, fill, hole, faceX, faceY, label, mid, tube, curve, put, putPlan, ordered, smd, chip, led, socketRow, pins };
}

const mix = (a, n, b) => `color-mix(in srgb,var(--anatomy-${a}) ${n}%,var(--anatomy-${b}))`;
const F = ".hwf-figure", ON = ".hwf-figure .hwf-card[data-on]";
export const CSS = `<style>
${F} .uno-pcb .iso-top{fill:var(--anatomy-shade-3)}
${F} .uno-hole{fill:var(--anatomy-shade-0)}
${F} .uno-black .iso-top{fill:var(--anatomy-face)}
${F} .iso-shade[data-shade="0"]{fill:var(--anatomy-shade-0)}
${F} .iso-shade[data-shade="1"]{fill:var(--anatomy-shade-1)}
${F} .uno-metal .iso-top{fill:${mix("top", 64, "hi")}}
${F} .uno-metal .iso-shade{fill:${mix("top", 86, "hi")}}
${F} .uno-metal .iso-shade[data-shade="3"]{fill:${mix("top", 76, "hi")}}
${F} .uno-bright .iso-top{fill:${mix("top", 40, "hi")}}
${F} .uno-bright .iso-shade{fill:${mix("top", 66, "hi")}}
${F} .uno-gold .iso-top,${F} .uno-gold .iso-shade{fill:var(--anatomy-mid)}
${F} .uno-lead{fill:var(--anatomy-mid);stroke:none}
${F} .uno-metalfill{fill:var(--anatomy-mid)}
${F} .uno-dim .iso-top{fill:var(--anatomy-shade-2)}
${F} .uno-lens .iso-top{fill:var(--anatomy-hi)}
${F} .uno-wire .iso-top{fill:var(--anatomy-face)}
${F} .uno-glow{fill:var(--anatomy-lit);opacity:0;filter:blur(3px);pointer-events:none}
${F} .uno-mark{stroke:none;fill:none}
${ON} .uno-mark{stroke:var(--anatomy-lit);stroke-width:1.4px}
${ON} .iso-top{fill:var(--anatomy-lit-top)}
${ON} .iso-shade[data-shade]{fill:var(--anatomy-lit-shade)}
${ON} .uno-black .iso-top,${ON} .uno-wire .iso-top{fill:${mix("lit-top", 88, "lit")}}
${ON} .uno-metal .iso-top{fill:${mix("lit-top", 62, "lit")}}
${ON} .uno-metal .iso-shade[data-shade]{fill:${mix("lit-top", 80, "lit")}}
${ON} .uno-bright .iso-top{fill:${mix("lit-top", 42, "lit")}}
${ON} .uno-gold .iso-top,${ON} .uno-gold .iso-shade[data-shade],${ON} .uno-lens .iso-top{fill:var(--anatomy-lit)}
${ON} .uno-lead,${ON} .uno-metalfill{fill:var(--anatomy-hi)}
${F} .uno-tile{fill:var(--anatomy-shade-1);stroke:var(--anatomy-lo);stroke-width:.35px}
${F} .uno-die .iso-top{fill:${mix("top", 88, "hi")}}
${F} .uno-block .iso-top{fill:var(--anatomy-face)}
${ON} .uno-block .iso-top{fill:var(--anatomy-lit-top)}
${ON} .uno-tile{fill:var(--anatomy-lit-shade);stroke:var(--anatomy-lit-top)}
${ON} .uno-tile[data-lit],${F} .uno-tile[data-lit]{fill:var(--anatomy-lit);stroke:var(--anatomy-lit)}
${ON} .uno-tile[data-half],${F} .uno-tile[data-half]{fill:${mix("lit-top", 55, "lit")}}
${F} .uno-bond{fill:none;stroke:var(--anatomy-mid);stroke-width:.7px}
${ON} .uno-bond{stroke:var(--anatomy-lit);stroke-width:1.2px}
${ON} .iso-face-text{fill:var(--anatomy-strong)}
${ON} .uno-trace{stroke:var(--anatomy-lit);stroke-width:1.3px}
</style>`;
