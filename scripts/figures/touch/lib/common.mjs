// Shared drawing helpers of the touchscreen page figures: solids, cables, soft bodies (the finger),
// a painter's order by separating planes and the material tones.
// Not a figure: scripts/figures/build.mjs only runs the .mjs files of the folder above.

export function scene(J) {
  const { k, P, at, S, L, D, poly } = J;
  const [VX, VY] = k.towardViewer(P);
  const range = (n, f = (i) => i) => Array.from({ length: n }, (_, i) => f(i));
  const wrap = (cls, svg) => `<g class="${cls}">${svg}</g>`;
  const box = (x, y, w, d, r = 0.3) => ({ x, y, w, d, r });
  const slab = (plan, z, h, tone = "hi", { steps = 2, bevel = 0, crease = "lo", inner = "" } = {}) => S(k.slabOf({ r: 0.3, ...plan }, z, h, P, steps, bevel), { tone, crease, inner });
  const cyl = (x, y, r, z, h, tone = "hi", { steps = 28, bevel = 0, crease = "lo", inner = "" } = {}) => S(k.cylinder(x, y, r, z, h, P, steps, bevel), { tone, crease, inner });
  const top = (pts, z, closed = false) => poly(pts.map(([x, y]) => [x, y, z]), closed);
  const outline = (p, z, steps = 2) => k.planOutline({ r: 0, ...p }, z, P, steps);
  const area = (cls, d) => `<path class="tc-${cls}" d="${d}"/>`;
  const onX = (X, y0, y1, z0, z1) => poly([[X, y0, z0], [X, y1, z0], [X, y1, z1], [X, y0, z1]], true);
  const onY = (Y, x0, x1, z0, z1) => poly([[x0, Y, z0], [x1, Y, z0], [x1, Y, z1], [x0, Y, z1]], true);

  function hull(points) {
    const pts = [...points].sort((a, b) => a[0] - b[0] || a[1] - b[1]), cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
    const half = (list) => { const h = []; for (const p of list) { while (h.length >= 2 && cr(h[h.length - 2], h[h.length - 1], p) <= 0) h.pop(); h.push(p); } return h.slice(0, -1); };
    return [...half(pts), ...half(pts.reverse())];
  }

  // a prism whose top ring differs from its base ring (same number of points), convex or not
  function taper(r0, z0, r1, z1, { tone = "hi", crease = "mid", inner = "" } = {}) {
    const n = r0.length;
    let area2 = 0;
    r0.forEach(([x, y], i) => { const [u, v] = r0[(i + 1) % n]; area2 += x * v - u * y; });
    const s = area2 > 0 ? 1 : -1, lx = -Math.sin((P.azimuth * Math.PI) / 180), ly = Math.cos((P.azimuth * Math.PI) / 180);
    const b = r0.map(([x, y]) => at([x, y, z0])), t = r1.map(([x, y]) => at([x, y, z1]));
    const sh = [[], [], [], []], edges = [], face = [];
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n, dx = r0[j][0] - r0[i][0], dy = r0[j][1] - r0[i][1], l = Math.hypot(dx, dy) || 1, nx = (s * dy) / l, ny = (-s * dx) / l;
      face[i] = nx * VX + ny * VY > 1e-6;
      if (!face[i]) continue;
      sh[Math.min(3, Math.max(0, Math.floor(((nx * lx + ny * ly + 1) / 2) * 4)))].push(k.pathOf([b[i], b[j], t[j], t[i]], true));
      edges.push(k.pathOf([b[i], b[j]]));
    }
    for (let i = 0; i < n; i++) if (face[i] !== face[(i + n - 1) % n]) edges.push(k.pathOf([b[i], t[i]]));
    const ring = k.pathOf(t, true);
    return `<g class="iso-solid"><path class="iso-fill" d="${sh.flat().join("")}${ring}"/>${sh.map((d, i) => (d.length ? `<path class="iso-shade" data-shade="${i}" d="${d.join("")}"/>` : "")).join("")}<path class="iso-top" d="${ring}"/>${inner}<path class="iso-line iso-crease" data-tone="${crease}" d="${ring}"/><path class="iso-line iso-edge" data-tone="${tone}" d="${edges.join("")}"/></g>`;
  }

  // a profile in the (x, z) plane, extruded along y from y0 to y1; convex or nearly so
  function extY(pts, y0, y1, { tone = "hi", crease = "mid", face = "" } = {}) {
    const e = (P.elevation * Math.PI) / 180;
    let a2 = 0;
    pts.forEach(([x, z], i) => { const [u, w] = pts[(i + 1) % pts.length]; a2 += x * w - z * u; });
    const s = a2 > 0 ? 1 : -1, side = [];
    pts.forEach(([x, z], i) => {
      const [u, w] = pts[(i + 1) % pts.length], l = Math.hypot(u - x, w - z) || 1, nx = (s * (w - z)) / l, nz = (-s * (u - x)) / l;
      if (nx * VX * Math.cos(e) + nz * Math.sin(e) <= 1e-6) return;
      const d = poly([[x, y0, z], [u, y0, w], [u, y1, w], [x, y1, z]], true);
      side.push(`<path class="${nz > 0.6 ? "iso-top" : "iso-shade"}"${nz > 0.6 ? "" : ` data-shade="${nz > 0.2 ? 3 : 1}"`} d="${d}"/><path class="iso-line iso-crease" data-tone="${crease}" d="${d}"/>`);
    });
    const f = poly(pts.map(([x, z]) => [x, y1, z]), true);
    return `<g class="iso-solid">${side.join("")}<path class="iso-shade${face ? ` tc-${face}` : ""}" data-shade="3" d="${f}"/><path class="iso-line iso-edge" data-tone="${tone}" d="${f}"/></g>`;
  }

  // a round tube along a 3D polyline
  function tube(points, r, { tone = "mid", cls = "", end = false } = {}) {
    const p = points.map(at), w = r * k.cameraOf(P).k, left = [], right = [];
    p.forEach((q, i) => {
      const a = p[Math.max(0, i - 1)], b = p[Math.min(p.length - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1;
      left.push([q[0] - (dy / l) * w, q[1] + (dx / l) * w]);
      right.push([q[0] + (dy / l) * w, q[1] - (dx / l) * w]);
    });
    const body = k.pathOf([...left, ...right.reverse()], true), [ex, ey] = p[p.length - 1];
    const cut = end ? `<circle class="tc-cut" cx="${ex.toFixed(1)}" cy="${ey.toFixed(1)}" r="${w.toFixed(2)}"/>` : "";
    return `<g class="iso-solid tc-wire ${cls}"><path class="iso-top" d="${body}"/><path class="iso-line iso-edge" data-tone="${tone}" d="${body}"/>${cut}</g>`;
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

  // ---------- painter's order: boxes compared by separating planes ----------
  function painter(name = "") {
    const items = [];
    const put = (b, svg) => {
      const c = k.boxCorners({ x: b[0], y: b[2], w: b[1] - b[0], d: b[3] - b[2] }, b[4], b[5]).map(at);
      items.push({ b, svg, s: [Math.min(...c.map((p) => p[0])), Math.max(...c.map((p) => p[0])), Math.min(...c.map((p) => p[1])), Math.max(...c.map((p) => p[1]))] });
    };
    const flush = () => {
      const e = 1e-6, n = items.length, behind = (a, b) => a[1] <= b[0] + e || a[3] <= b[2] + e || a[5] <= b[4] + e;
      const after = items.map(() => []), need = new Array(n).fill(0);
      for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) {
        const a = items[i], b = items[j];
        if (a.s[1] < b.s[0] || b.s[1] < a.s[0] || a.s[3] < b.s[2] || b.s[3] < a.s[2]) continue;
        const ab = behind(a.b, b.b), ba = behind(b.b, a.b);
        if (!ab && !ba) console.warn(`${name} boxes meet:`, a.b.map((v) => +v.toFixed(1)).join(","), "|", b.b.map((v) => +v.toFixed(1)).join(","));
        if (ab === ba) continue;
        if (ab) { after[i].push(j); need[j]++; } else { after[j].push(i); need[i]++; }
      }
      const out = [], done = new Array(n).fill(false);
      while (out.length < n) {
        let i = need.findIndex((v, m) => !done[m] && v === 0);
        if (i < 0) { console.warn(`${name} painter's cycle`, items.filter((_, m) => !done[m]).slice(0, 6).map((q) => q.b.map((v) => +v.toFixed(1)).join(",")).join(" | ")); i = done.indexOf(false); }
        done[i] = true; out.push(items[i].svg);
        for (const j of after[i]) need[j]--;
      }
      items.length = 0;
      return out.join("");
    };
    return { put, flush };
  }

  // ---------- soft bodies: a chain of spheres, smoothly shaded across its axis ----------
  let ids = 0;
  const own = Math.round((P.azimuth * 7 + P.elevation * 131 + at([0, 0, 0])[0] * 17) * 10).toString(36).replace(/[^a-z0-9]/g, ""); // ids stay unique when several figures share the page
  // pts: [x, y, z, r]; up: the direction that catches the light; returns the filled silhouette
  function soft(pts, { cls = "tc-skin", tone = "hi", name = "s" } = {}) {
    const kk = k.cameraOf(P).k, c = pts.map(([x, y, z, r]) => [...at([x, y, z]), r * kk]), id = `tc-${own}-${name}-${++ids}`;
    const parts = [];
    for (let i = 0; i < c.length; i++) {
      const [a, b] = [c[i], c[Math.min(i + 1, c.length - 1)]];
      const ring = (q) => range(28, (n) => [q[0] + q[2] * Math.cos((n / 28) * 2 * Math.PI), q[1] + q[2] * Math.sin((n / 28) * 2 * Math.PI)]);
      parts.push(k.pathOf(hull([...ring(a), ...ring(b)]), true));
    }
    const a = c[0], b = c[c.length - 1], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, R = Math.max(...c.map((q) => q[2]));
    let nx = -dy / l, ny = dx / l;
    if (nx > 0) { nx = -nx; ny = -ny; }
    const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, f = (v) => v.toFixed(1), d = parts.join("");
    return `<g class="${cls}"><linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${f(mx + nx * R)}" y1="${f(my + ny * R)}" x2="${f(mx - nx * R)}" y2="${f(my - ny * R)}"><stop class="g0" offset="0"/><stop class="g1" offset=".3"/><stop class="g2" offset=".72"/><stop class="g3" offset="1"/></linearGradient><path class="tc-rim" data-tone="${tone}" d="${d}"/><path d="${d}" fill="url(#${id})"/></g>`;
  }
  const add = (a, b, s = 1) => [a[0] + b[0] * s, a[1] + b[1] * s, a[2] + b[2] * s];
  const norm = (a) => { const l = Math.hypot(...a) || 1; return a.map((v) => v / l); };
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  // a fingertip resting at `tip` (the contact), pointing back along `dir`; s: scale (1 = millimetres)
  function finger(tip, dir, s = 1, len = 46) {
    const u = norm(dir), r0 = 5.6 * s, c0 = [tip[0], tip[1], tip[2] + r0 * 0.86];
    const spine = [[0, 5.6], [5, 6.8], [11, 7.6], [18, 7.7], [24, 7.4], [32, 8.2], [len, 8.8]].filter(([t]) => t <= len).map(([t, r]) => [...add(c0, u, t * s), r * s]);
    const side = norm(cross(u, [0, 0, 1])), up = norm(cross(side, u));
    const on = (t, a) => { let i = 0; while (i < spine.length - 2 && Math.hypot(...[0, 1, 2].map((q) => spine[i + 1][q] - c0[q])) < t * s) i++; const A = spine[i], B = spine[i + 1], ta = Math.hypot(...[0, 1, 2].map((q) => A[q] - c0[q])), tb = Math.hypot(...[0, 1, 2].map((q) => B[q] - c0[q])), m = Math.max(0, Math.min(1, (t * s - ta) / (tb - ta || 1))), r = A[3] + (B[3] - A[3]) * m, c = add(c0, u, t * s); return add(add(c, up, r * Math.cos(a)), side, r * Math.sin(a)); };
    const nail = poly(range(33, (i) => { const q = (i / 32) * 2 * Math.PI, e = (v) => Math.sign(v) * Math.abs(v) ** 0.7; return on(6.2 + 5.8 * e(Math.cos(q)), 0.6 * e(Math.sin(q))); }), true);
    const lunule = poly(range(11, (i) => { const a = -0.36 + (i / 10) * 0.72; return on(10.4 - 1.6 * Math.cos((a / 0.36) * 1.57), a); }));
    const fold = [22, 24, 26.4].map((t) => poly(range(9, (i) => on(t, -0.7 + (i / 8) * 1.4)))).join("");
    // the far end fades away: the rest of the hand is out of the picture
    const id = `tc-${own}-fade-${++ids}`, m0 = at(spine[spine.length - 1]), m1 = at(add(c0, u, (len - 16) * s)), f = (v) => v.toFixed(1);
    const mask = `<linearGradient id="${id}g" gradientUnits="userSpaceOnUse" x1="${f(m0[0])}" y1="${f(m0[1])}" x2="${f(m1[0])}" y2="${f(m1[1])}"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#fff"/></linearGradient><mask id="${id}" maskUnits="userSpaceOnUse" x="-200" y="-200" width="1200" height="1200"><rect x="-200" y="-200" width="1200" height="1200" fill="url(#${id}g)"/></mask>`;
    return `${mask}<g mask="url(#${id})">` + soft(spine, { name: "finger" }) + `<path class="tc-nail" d="${nail}"/>` + L(nail, { tone: "mid" }) + L(lunule, { tone: "mid" }) + (len > 26 ? L(fold, { tone: "mid" }) : "") + "</g>";
  }

  const CSS = `
.hwf-figure .iso-shade[data-shade="0"]{fill:var(--anatomy-shade-2)}
.hwf-figure .iso-shade[data-shade="1"]{fill:var(--anatomy-shade-3)}
.hwf-figure .tc-hole{fill:var(--anatomy-shade-0)}
.hwf-figure .tc-deep{fill:var(--anatomy-shade-1)}
.hwf-figure .tc-mid{fill:var(--anatomy-face)}
.hwf-figure .tc-pad{fill:var(--anatomy-lo)}
.hwf-figure .tc-gold{fill:var(--anatomy-mid)}
.hwf-figure .tc-hi{fill:var(--anatomy-hi)}
.hwf-figure .tc-cut{fill:color-mix(in srgb,var(--anatomy-top) 45%,var(--anatomy-mid));stroke:var(--anatomy-hi);stroke-width:.6px;stroke-linejoin:round}
.hwf-figure .tc-glass{fill:var(--anatomy-paper)}
.hwf-figure .tc-legend{fill:none;stroke:var(--anatomy-hi);stroke-width:1px;stroke-linecap:round;stroke-linejoin:round}
.hwf-figure .tc-metal .iso-top{fill:color-mix(in srgb,var(--anatomy-top) 70%,var(--anatomy-hi))}
.hwf-figure .tc-metal .iso-shade[data-shade="3"],.hwf-figure .tc-metal .iso-shade[data-shade="2"]{fill:color-mix(in srgb,var(--anatomy-top) 88%,var(--anatomy-hi))}
.hwf-figure .tc-light .iso-top{fill:color-mix(in srgb,var(--anatomy-top) 50%,var(--anatomy-hi))}
.hwf-figure .tc-light .iso-shade[data-shade="3"],.hwf-figure .tc-light .iso-shade[data-shade="2"]{fill:color-mix(in srgb,var(--anatomy-top) 74%,var(--anatomy-hi))}
.hwf-figure .tc-light .iso-shade[data-shade="0"],.hwf-figure .tc-light .iso-shade[data-shade="1"]{fill:color-mix(in srgb,var(--anatomy-shade-3) 86%,var(--anatomy-hi))}
.hwf-figure .tc-cap .iso-top{fill:color-mix(in srgb,var(--anatomy-top) 80%,var(--anatomy-hi))}
.hwf-figure .tc-cap .iso-shade[data-shade]{fill:color-mix(in srgb,var(--anatomy-shade-3) 60%,var(--anatomy-top))}
.hwf-figure .tc-cap .iso-shade[data-shade="0"],.hwf-figure .tc-cap .iso-shade[data-shade="1"]{fill:var(--anatomy-shade-3)}
.hwf-figure .tc-board .iso-top{fill:var(--anatomy-shade-3)}
.hwf-figure .tc-wire .iso-top{fill:color-mix(in srgb,var(--anatomy-top) 78%,var(--anatomy-hi))}
.hwf-figure .tc-dark .iso-top{fill:var(--anatomy-shade-3)}
.hwf-figure .hwf-card[data-on] .iso-top{fill:var(--anatomy-lit-top)}
.hwf-figure .hwf-card[data-on] .iso-shade[data-shade],.hwf-figure .hwf-card[data-on] .tc-cap .iso-shade[data-shade]{fill:var(--anatomy-lit-shade)}
.hwf-figure .hwf-card[data-on] .tc-metal .iso-top,.hwf-figure .hwf-card[data-on] .tc-wire .iso-top,.hwf-figure .hwf-card[data-on] .tc-cap .iso-top{fill:color-mix(in srgb,var(--anatomy-lit-top) 82%,var(--anatomy-lit))}
.hwf-figure .hwf-card[data-on] .tc-light .iso-top{fill:color-mix(in srgb,var(--anatomy-lit-top) 60%,var(--anatomy-lit))}
.hwf-figure .hwf-card[data-on] .tc-light .iso-shade[data-shade],.hwf-figure .hwf-card[data-on] .tc-metal .iso-shade[data-shade]{fill:color-mix(in srgb,var(--anatomy-lit-shade) 60%,var(--anatomy-lit-top))}
.hwf-figure .hwf-card[data-on] .tc-cut,.hwf-figure .hwf-card[data-on] .tc-gold,.hwf-figure .hwf-card[data-on] .tc-pad{fill:color-mix(in srgb,var(--anatomy-lit-top) 55%,var(--anatomy-lit))}
.hwf-figure .hwf-card[data-on] .tc-legend{stroke:var(--anatomy-lit)}

.hwf-figure .tc-rim{fill:none;stroke:var(--anatomy-hi);stroke-width:2.2px;stroke-linejoin:round}
.hwf-figure .tc-skin .g0{stop-color:color-mix(in srgb,var(--anatomy-top) 42%,var(--anatomy-hi))}
.hwf-figure .tc-skin .g1{stop-color:color-mix(in srgb,var(--anatomy-top) 62%,var(--anatomy-hi))}
.hwf-figure .tc-skin .g2{stop-color:color-mix(in srgb,var(--anatomy-top) 88%,var(--anatomy-hi))}
.hwf-figure .tc-skin .g3{stop-color:var(--anatomy-top)}
.hwf-figure .tc-nail{fill:color-mix(in srgb,var(--anatomy-top) 34%,var(--anatomy-hi));fill-opacity:.7}
.hwf-figure .hwf-card[data-on] .tc-skin .g0{stop-color:color-mix(in srgb,var(--anatomy-lit-top) 40%,var(--anatomy-lit))}
.hwf-figure .hwf-card[data-on] .tc-skin .g1{stop-color:color-mix(in srgb,var(--anatomy-lit-top) 66%,var(--anatomy-lit))}
.hwf-figure .hwf-card[data-on] .tc-skin .g2{stop-color:var(--anatomy-lit-top)}
.hwf-figure .hwf-card[data-on] .tc-skin .g3{stop-color:var(--anatomy-lit-shade)}
.hwf-figure .hwf-card[data-on] .tc-rim{stroke:var(--anatomy-lit)}
.hwf-figure .hwf-card[data-on] .tc-nail{fill:color-mix(in srgb,var(--anatomy-lit-top) 40%,var(--anatomy-lit))}
.hwf-figure .tc-clear .iso-fill,.hwf-figure .tc-clear .iso-top,.hwf-figure .tc-clear .iso-shade{fill-opacity:.32}
.hwf-figure .hwf-card[data-on] .tc-clear .iso-fill,.hwf-figure .hwf-card[data-on] .tc-clear .iso-top,.hwf-figure .hwf-card[data-on] .tc-clear .iso-shade{fill-opacity:.5}
`;
  return { ...J, range, wrap, box, slab, cyl, top, outline, area, onX, onY, hull, taper, extY, tube, curve, painter, soft, finger, add, norm, cross, CSS };
}
