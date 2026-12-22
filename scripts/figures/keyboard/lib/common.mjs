// Shared drawing helpers of the keyboard page figures: solids, tapered keycaps, cables, a painter's
// order by separating planes, single-stroke legends and the material tones.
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
  const area = (cls, d) => `<path class="kb-${cls}" d="${d}"/>`;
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
    return `<g class="iso-solid">${side.join("")}<path class="iso-shade${face ? ` kb-${face}` : ""}" data-shade="3" d="${f}"/><path class="iso-line iso-edge" data-tone="${tone}" d="${f}"/></g>`;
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
    const cut = end ? `<circle class="kb-cut" cx="${ex.toFixed(1)}" cy="${ey.toFixed(1)}" r="${w.toFixed(2)}"/>` : "";
    return `<g class="iso-solid kb-wire ${cls}"><path class="iso-top" d="${body}"/><path class="iso-line iso-edge" data-tone="${tone}" d="${body}"/>${cut}</g>`;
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

  // ---------- legends: single-stroke glyphs on a 4 × 6 grid, y down ----------
  const G = {
    A: [[0, 6, 2, 0, 4, 6], [0.7, 4, 3.3, 4]], Z: [[0, 0, 4, 0, 0, 6, 4, 6]], E: [[4, 0, 0, 0, 0, 6, 4, 6], [0, 3, 3, 3]],
    R: [[0, 6, 0, 0, 3, 0, 4, 1, 4, 2, 3, 3, 0, 3], [2, 3, 4, 6]], T: [[0, 0, 4, 0], [2, 0, 2, 6]], Y: [[0, 0, 2, 3, 4, 0], [2, 3, 2, 6]],
    U: [[0, 0, 0, 5, 1, 6, 3, 6, 4, 5, 4, 0]], I: [[2, 0, 2, 6]], O: [[1, 0, 3, 0, 4, 1, 4, 5, 3, 6, 1, 6, 0, 5, 0, 1, 1, 0]],
    P: [[0, 6, 0, 0, 3, 0, 4, 1, 4, 2, 3, 3, 0, 3]], Q: [[1, 0, 3, 0, 4, 1, 4, 5, 3, 6, 1, 6, 0, 5, 0, 1, 1, 0], [2.6, 4.4, 4.2, 6.4]],
    S: [[4, 0.8, 3, 0, 1, 0, 0, 1, 0, 2, 1, 3, 3, 3, 4, 4, 4, 5, 3, 6, 1, 6, 0, 5.2]], D: [[0, 0, 0, 6, 2.6, 6, 4, 4.6, 4, 1.4, 2.6, 0, 0, 0]],
    F: [[4, 0, 0, 0, 0, 6], [0, 3, 3, 3]], G: [[4, 1, 3, 0, 1, 0, 0, 1, 0, 5, 1, 6, 3, 6, 4, 5, 4, 3, 2.4, 3]], H: [[0, 0, 0, 6], [4, 0, 4, 6], [0, 3, 4, 3]],
    J: [[4, 0, 4, 5, 3, 6, 1, 6, 0, 5]], K: [[0, 0, 0, 6], [4, 0, 0, 3.4], [1.4, 2.4, 4, 6]], L: [[0, 0, 0, 6, 4, 6]], M: [[0, 6, 0, 0, 2, 3, 4, 0, 4, 6]],
    W: [[0, 0, 1, 6, 2, 2, 3, 6, 4, 0]], X: [[0, 0, 4, 6], [4, 0, 0, 6]], C: [[4, 1, 3, 0, 1, 0, 0, 1, 0, 5, 1, 6, 3, 6, 4, 5]], V: [[0, 0, 2, 6, 4, 0]],
    B: [[0, 0, 0, 6, 3, 6, 4, 5, 4, 4, 3, 3, 0, 3], [3, 3, 3.7, 2, 3.7, 1, 3, 0, 0, 0]], N: [[0, 6, 0, 0, 4, 6, 4, 0]],
    1: [[1, 1.2, 2.4, 0, 2.4, 6]], 2: [[0, 1, 1, 0, 3, 0, 4, 1, 4, 2.2, 0, 6, 4, 6]], 3: [[0, 0, 4, 0, 2, 2.4, 3.2, 2.6, 4, 3.6, 4, 5, 3, 6, 1, 6, 0, 5]],
    4: [[3, 6, 3, 0, 0, 4, 4, 4]], 5: [[4, 0, 0, 0, 0, 2.6, 3, 2.6, 4, 3.6, 4, 5, 3, 6, 0, 6]], 6: [[3.6, 0, 1, 0.4, 0, 2.4, 0, 5, 1, 6, 3, 6, 4, 5, 4, 3.8, 3, 2.9, 0, 3.4]],
    7: [[0, 0, 4, 0, 1.4, 6]], 8: [[1, 2.9, 0.3, 2, 0.3, 0.8, 1.2, 0, 2.8, 0, 3.7, 0.8, 3.7, 2, 3, 2.9, 1, 2.9, 0, 3.9, 0, 5, 1, 6, 3, 6, 4, 5, 4, 3.9, 3, 2.9]],
    9: [[0.4, 6, 3, 5.6, 4, 3.6, 4, 1, 3, 0, 1, 0, 0, 1, 0, 2.2, 1, 3.1, 4, 2.6]], 0: [[1, 0, 3, 0, 4, 1, 4, 5, 3, 6, 1, 6, 0, 5, 0, 1, 1, 0]],
    "<": [[4, 1, 0, 3, 4, 5]], up: [[2, 6, 2, 0], [0, 2, 2, 0, 4, 2]], left: [[4, 3, 0, 3], [1.6, 1.4, 0, 3, 1.6, 4.6]],
    tab: [[0, 3, 4, 3], [2.4, 1.4, 4, 3, 2.4, 4.6], [4.8, 1, 4.8, 5]], ent: [[4, 0.6, 4, 3.6, 0, 3.6], [1.4, 2.2, 0, 3.6, 1.4, 5]],
    shift: [[2, 0, 0, 2.6, 1.2, 2.6, 1.2, 5.4, 2.8, 5.4, 2.8, 2.6, 4, 2.6, 2, 0]],
    a: [[0.4, 2.6, 1.2, 2, 2.8, 2, 3.6, 2.8, 3.6, 6], [3.6, 3.7, 1.2, 3.7, 0.3, 4.3, 0.3, 5.4, 1.1, 6, 2.6, 6, 3.6, 5.2]],
  };
  // place maps (u, v) of the grid to a 3D point
  const glyph = (name, place) => (G[name] || []).map((f) => poly(range(f.length / 2, (i) => place(f[i * 2], f[i * 2 + 1])))).join("");

  const CSS = `
.hwf-figure .iso-shade[data-shade="0"]{fill:var(--anatomy-shade-2)}
.hwf-figure .iso-shade[data-shade="1"]{fill:var(--anatomy-shade-3)}
.hwf-figure .kb-hole{fill:var(--anatomy-shade-0)}
.hwf-figure .kb-deep{fill:var(--anatomy-shade-1)}
.hwf-figure .kb-mid{fill:var(--anatomy-face)}
.hwf-figure .kb-pad{fill:var(--anatomy-lo)}
.hwf-figure .kb-gold{fill:var(--anatomy-mid)}
.hwf-figure .kb-hi{fill:var(--anatomy-hi)}
.hwf-figure .kb-cut{fill:color-mix(in srgb,var(--anatomy-top) 45%,var(--anatomy-mid));stroke:var(--anatomy-hi);stroke-width:.6px;stroke-linejoin:round}
.hwf-figure .kb-glass{fill:var(--anatomy-paper)}
.hwf-figure .kb-legend{fill:none;stroke:var(--anatomy-hi);stroke-width:1px;stroke-linecap:round;stroke-linejoin:round}
.hwf-figure .kb-metal .iso-top{fill:color-mix(in srgb,var(--anatomy-top) 70%,var(--anatomy-hi))}
.hwf-figure .kb-metal .iso-shade[data-shade="3"],.hwf-figure .kb-metal .iso-shade[data-shade="2"]{fill:color-mix(in srgb,var(--anatomy-top) 88%,var(--anatomy-hi))}
.hwf-figure .kb-light .iso-top{fill:color-mix(in srgb,var(--anatomy-top) 50%,var(--anatomy-hi))}
.hwf-figure .kb-light .iso-shade[data-shade="3"],.hwf-figure .kb-light .iso-shade[data-shade="2"]{fill:color-mix(in srgb,var(--anatomy-top) 74%,var(--anatomy-hi))}
.hwf-figure .kb-light .iso-shade[data-shade="0"],.hwf-figure .kb-light .iso-shade[data-shade="1"]{fill:color-mix(in srgb,var(--anatomy-shade-3) 86%,var(--anatomy-hi))}
.hwf-figure .kb-cap .iso-top{fill:color-mix(in srgb,var(--anatomy-top) 80%,var(--anatomy-hi))}
.hwf-figure .kb-cap .iso-shade[data-shade]{fill:color-mix(in srgb,var(--anatomy-shade-3) 60%,var(--anatomy-top))}
.hwf-figure .kb-cap .iso-shade[data-shade="0"],.hwf-figure .kb-cap .iso-shade[data-shade="1"]{fill:var(--anatomy-shade-3)}
.hwf-figure .kb-board .iso-top{fill:var(--anatomy-shade-3)}
.hwf-figure .kb-wire .iso-top{fill:color-mix(in srgb,var(--anatomy-top) 78%,var(--anatomy-hi))}
.hwf-figure .kb-dark .iso-top{fill:var(--anatomy-shade-3)}
.hwf-figure .hwf-card[data-on] .iso-top{fill:var(--anatomy-lit-top)}
.hwf-figure .hwf-card[data-on] .iso-shade[data-shade],.hwf-figure .hwf-card[data-on] .kb-cap .iso-shade[data-shade]{fill:var(--anatomy-lit-shade)}
.hwf-figure .hwf-card[data-on] .kb-metal .iso-top,.hwf-figure .hwf-card[data-on] .kb-wire .iso-top,.hwf-figure .hwf-card[data-on] .kb-cap .iso-top{fill:color-mix(in srgb,var(--anatomy-lit-top) 82%,var(--anatomy-lit))}
.hwf-figure .hwf-card[data-on] .kb-light .iso-top{fill:color-mix(in srgb,var(--anatomy-lit-top) 60%,var(--anatomy-lit))}
.hwf-figure .hwf-card[data-on] .kb-light .iso-shade[data-shade],.hwf-figure .hwf-card[data-on] .kb-metal .iso-shade[data-shade]{fill:color-mix(in srgb,var(--anatomy-lit-shade) 60%,var(--anatomy-lit-top))}
.hwf-figure .hwf-card[data-on] .kb-cut,.hwf-figure .hwf-card[data-on] .kb-gold,.hwf-figure .hwf-card[data-on] .kb-pad{fill:color-mix(in srgb,var(--anatomy-lit-top) 55%,var(--anatomy-lit))}
.hwf-figure .hwf-card[data-on] .kb-legend{stroke:var(--anatomy-lit)}
`;
  return { ...J, range, wrap, box, slab, cyl, top, outline, area, onX, onY, hull, taper, extY, tube, curve, painter, glyph, CSS };
}
