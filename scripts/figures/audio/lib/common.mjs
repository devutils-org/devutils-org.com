// Shared drawing helpers of the sound card page figures: solids, turned parts whole or cut in half, chips and
// small parts, cables, a painter's order by separating planes, and the material tones.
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
  const area = (cls, d) => `<path class="au-${cls}" d="${d}"/>`;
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
    return `<g class="iso-solid">${side.join("")}<path class="iso-shade${face ? ` au-${face}` : ""}" data-shade="3" d="${f}"/><path class="iso-line iso-edge" data-tone="${tone}" d="${f}"/></g>`;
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
    const cut = end ? `<circle class="au-cut" cx="${ex.toFixed(1)}" cy="${ey.toFixed(1)}" r="${w.toFixed(2)}"/>` : "";
    return `<g class="iso-solid au-wire ${cls}"><path class="iso-top" d="${body}"/><path class="iso-line iso-edge" data-tone="${tone}" d="${body}"/>${cut}</g>`;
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

  // ---------- parts of an audio board ----------
  // a solid of revolution cut by the vertical plane y = cy; the half behind the cut is kept.
  // prof: closed polygon [r, z] in the section plane, r >= 0. Returns { back, face }: the inner
  // walls and tops seen behind the cut, and the two section faces on the cut itself.
  const half = (cx, cy, r, z, n = 36) => range(n + 1, (i) => { const a = Math.PI + (i / n) * Math.PI; return [cx + r * Math.cos(a), cy + r * Math.sin(a), z]; });
  function turned(cx, cy, prof, { cls = "", face = "cut", n = 36 } = {}) {
    const back = [], m = prof.length;
    let a2 = 0;
    prof.forEach(([r, z], i) => { const [q, w] = prof[(i + 1) % m]; a2 += r * w - q * z; });
    const s = a2 > 0 ? 1 : -1, el = (P.elevation * Math.PI) / 180;
    const strips = [];
    prof.forEach(([r, z], i) => {
      const [q, w] = prof[(i + 1) % m], l = Math.hypot(q - r, w - z) || 1, nr = (s * (w - z)) / l, nz = (-s * (q - r)) / l;
      if (r < 1e-6 && q < 1e-6) return;
      for (let j = 0; j < n; j++) {
        const a = Math.PI + (j / n) * Math.PI, b = Math.PI + ((j + 1) / n) * Math.PI, c = (a + b) / 2;
        const f = nr * (Math.cos(c) * VX + Math.sin(c) * VY) * Math.cos(el) + nz * Math.sin(el);
        if (f <= 1e-6) continue;
        const pt = (R, t, Z) => [cx + R * Math.cos(t), cy + R * Math.sin(t), Z];
        // light: from the upper left of the picture
        const lx = -Math.sin((P.azimuth * Math.PI) / 180), ly = Math.cos((P.azimuth * Math.PI) / 180);
        const side = nr * (Math.cos(c) * lx + Math.sin(c) * ly), g = Math.max(0, Math.min(1, 0.42 + 0.5 * nz + 0.4 * side));
        strips.push({ d: k.depthOf(pt((r + q) / 2, c, (z + w) / 2), P), g, p: poly([pt(r, a, z), pt(r, b, z), pt(q, b, w), pt(q, a, w)], true) });
      }
    });
    strips.sort((a, b) => a.d - b.d);
    back.push(strips.map((t) => `<path class="au-g" style="--g:${Math.round(t.g * 100)}%" d="${t.p}"/>`).join(""));
    const rims = prof.filter(([r]) => r > 0.05).map(([r, z]) => poly(half(cx, cy, r, z)));
    back.push(L(rims.join(""), { tone: "lo" }));
    const sec = (g) => { const d = poly(prof.map(([r, z]) => [cx + g * r, cy, z]), true); return `<path class="au-${face}" d="${d}"/>`; };
    return { back: wrap(cls, back.join("")), face: wrap(cls, sec(-1) + sec(1)) };
  }
  // a whole solid of revolution, same shading; prof from the outside, bottom to top, open: [[r, z], ...]
  function lathe(cx, cy, prof, { cls = "", tone = "hi", n = 48, rims = true } = {}) {
    const el = (P.elevation * Math.PI) / 180, lx = -Math.sin((P.azimuth * Math.PI) / 180), ly = Math.cos((P.azimuth * Math.PI) / 180), strips = [];
    const pt = (R, t, Z) => [cx + R * Math.cos(t), cy + R * Math.sin(t), Z];
    for (let i = 0; i < prof.length - 1; i++) {
      const [r, z] = prof[i], [q, w] = prof[i + 1], l = Math.hypot(q - r, w - z) || 1, nr = (w - z) / l, nz = -(q - r) / l;
      for (let j = 0; j < n; j++) {
        const a = (j / n) * 2 * Math.PI, b = ((j + 1) / n) * 2 * Math.PI, c = (a + b) / 2;
        if (nr * (Math.cos(c) * VX + Math.sin(c) * VY) * Math.cos(el) + nz * Math.sin(el) <= 1e-6) continue;
        const side = nr * (Math.cos(c) * lx + Math.sin(c) * ly), g = Math.max(0, Math.min(1, 0.42 + 0.5 * nz + 0.4 * side));
        strips.push({ d: i * 1e3 + k.depthOf(pt((r + q) / 2, c, 0), P), g, p: poly([pt(r, a, z), pt(r, b, z), pt(q, b, w), pt(q, a, w)], true) });
      }
    }
    strips.sort((a, b) => a.d - b.d);
    const last = prof[prof.length - 1], first = prof[0], a0 = Math.atan2(VY, VX) - Math.PI / 2;
    const edge = poly(range(25, (i) => pt(first[0], a0 + (i / 24) * Math.PI, first[1]))) + poly(prof.map(([r, z]) => pt(r, a0, z))) + poly(prof.map(([r, z]) => pt(r, a0 + Math.PI, z)));
    const inner = rims ? prof.slice(1, -1).filter(([r]) => r > 0.05).map(([r, z]) => k.sideArc(cx, cy, r, z, P, 28)).join("") : "";
    return wrap(cls, `<g class="iso-solid">${strips.map((t) => `<path class="au-g" style="--g:${Math.round(t.g * 100)}%" d="${t.p}"/>`).join("")}${last[0] > 0.05 ? `<path class="iso-top" d="${k.ring(cx, cy, last[0], last[1], P, 40)}"/>` + L(k.ring(cx, cy, last[0], last[1], P, 40), { tone }) : ""}${L(inner, { tone: "lo" })}<path class="iso-line iso-edge" data-tone="${tone}" d="${edge}"/></g>`);
  }
  // a turned part lying along y (axis at x = cx, z = cz); prof: [[r, y], ...] from the back to the front
  function lie(cx, cz, prof, { cls = "", tone = "hi", n = 40, cap = true } = {}) {
    const e = (P.elevation * Math.PI) / 180, ce = Math.cos(e), se = Math.sin(e), lx = -Math.sin((P.azimuth * Math.PI) / 180);
    const pt = (R, t, Y) => [cx + R * Math.cos(t), Y, cz + R * Math.sin(t)], ringAt = (R, Y, m = n) => range(m, (i) => pt(R, (i / m) * 2 * Math.PI, Y));
    const out = [];
    for (let i = 0; i < prof.length - 1; i++) {
      const [r, y] = prof[i], [q, v] = prof[i + 1], l = Math.hypot(q - r, v - y) || 1, nr = (v - y) / l, ny = -(q - r) / l;
      const h = k.pathOf(hull([...ringAt(r, y), ...ringAt(q, v)].map(at)), true);
      out.push(`<path class="iso-line iso-edge" data-tone="${tone}" d="${h}"/>`);
      for (let j = 0; j < n; j++) {
        const a = (j / n) * 2 * Math.PI, b = ((j + 1) / n) * 2 * Math.PI, c = (a + b) / 2;
        if (nr * (Math.cos(c) * VX * ce + Math.sin(c) * se) + ny * VY * ce <= 1e-6) continue;
        const g = Math.max(0, Math.min(1, 0.36 + 0.5 * nr * Math.sin(c) + 0.3 * nr * Math.cos(c) * lx + 0.25 * ny));
        out.push(`<path class="au-g" style="--g:${Math.round(g * 100)}%" d="${poly([pt(r, a, y), pt(r, b, y), pt(q, b, v), pt(q, a, v)], true)}"/>`);
      }
      if (i) out.push(L(poly(range(21, (m) => pt(r, -0.35 + (m / 20) * (Math.PI + 0.35), y))), { tone: "lo" }));
    }
    const [r, y] = prof[prof.length - 1];
    if (cap && r > 0.05) out.push(`<path class="iso-shade" data-shade="3" d="${poly(ringAt(r, y), true)}"/>`, L(poly(ringAt(r, y), true), { tone }));
    return wrap(cls, `<g class="iso-solid">${out.join("")}</g>`);
  }
  const discY = (cx, cz, r, y, n = 32) => poly(range(n, (i) => [cx + r * Math.cos((i / n) * 2 * Math.PI), y, cz + r * Math.sin((i / n) * 2 * Math.PI)]), true);

  // a flat chip with leads along two (x) or four sides
  function chip(x, y, w, d, z, h, { pins = 6, four = false, dark = true, inner = "", bevel = 0.3, dot = true } = {}) {
    const out = [], lead = [], n4 = four ? Math.round((pins * w) / d) : 0, lw = Math.min(0.5, (d / pins) * 0.45);
    for (let i = 0; i < pins; i++) { const v = y + ((i + 0.5) * d) / pins; lead.push(["x", x + w, v], ["x-", x, v]); }
    for (let i = 0; i < n4; i++) { const u = x + ((i + 0.5) * w) / n4; lead.push(["y", u, y + d], ["y-", u, y]); }
    const strip = (t) => {
      const L0 = 1.1, [s, a, b] = t;
      if (s === "x") return poly([[a, b - lw, z + h * 0.45], [a + 0.4, b - lw, z + h * 0.45], [a + 0.5, b - lw, z + 0.1], [a + L0, b - lw, z + 0.1], [a + L0, b + lw, z + 0.1], [a + 0.5, b + lw, z + 0.1], [a + 0.4, b + lw, z + h * 0.45], [a, b + lw, z + h * 0.45]], true);
      if (s === "x-") return poly([[a, b - lw, z + 0.1], [a - L0, b - lw, z + 0.1], [a - L0, b + lw, z + 0.1], [a, b + lw, z + 0.1]], true);
      if (s === "y") return poly([[a - lw, b, z + h * 0.45], [a - lw, b + 0.4, z + h * 0.45], [a - lw, b + 0.5, z + 0.1], [a - lw, b + L0, z + 0.1], [a + lw, b + L0, z + 0.1], [a + lw, b + 0.5, z + 0.1], [a + lw, b + 0.4, z + h * 0.45], [a + lw, b, z + h * 0.45]], true);
      return poly([[a - lw, b, z + 0.1], [a - lw, b - L0, z + 0.1], [a + lw, b - L0, z + 0.1], [a + lw, b, z + 0.1]], true);
    };
    const back = lead.filter((t) => t[0].endsWith("-")), front = lead.filter((t) => !t[0].endsWith("-"));
    out.push(area("tin", back.map(strip).join("")));
    out.push(wrap(dark ? "au-dark" : "au-metal", slab({ x, y, w, d, r: 0.3 }, z + 0.15, h, "hi", { bevel })));
    out.push(area("tin", front.map(strip).join("")));
    if (dot) out.push(area("pad", k.ring(x + 0.16 * Math.min(w, d) + 0.4, y + 0.16 * Math.min(w, d) + 0.4, Math.min(w, d) * 0.06, z + h + 0.15, P, 12)));
    return out.join("") + inner;
  }
  // a small ceramic block with tinned ends, or a resistor (dark body)
  function smd(x, y, z, along = "x", s = 1, body = "ceramic") {
    const [w, d] = along === "x" ? [2 * s, 1.2 * s] : [1.2 * s, 2 * s], h = (body === "ceramic" ? 0.9 : 0.5) * s, c = 0.45 * s, x0 = x - w / 2, y0 = y - d / 2;
    const top4 = (a, b, e, f) => poly([[a, b, z + h], [e, b, z + h], [e, f, z + h], [a, f, z + h]], true);
    const caps = along === "x"
      ? top4(x0, y0, x0 + c, y0 + d) + top4(x0 + w - c, y0, x0 + w, y0 + d) + onX(x0 + w, y0, y0 + d, z, z + h) + onY(y0 + d, x0, x0 + c, z, z + h) + onY(y0 + d, x0 + w - c, x0 + w, z, z + h)
      : top4(x0, y0, x0 + w, y0 + c) + top4(x0, y0 + d - c, x0 + w, y0 + d) + onY(y0 + d, x0, x0 + w, z, z + h) + onX(x0 + w, y0, y0 + c, z, z + h) + onX(x0 + w, y0 + d - c, y0 + d, z, z + h);
    return wrap(body === "ceramic" ? "au-ceramic" : "au-dark", slab({ x: x0, y: y0, w, d, r: 0 }, z, h, "mid", { crease: "none" })) + area("tin", caps);
  }
  // an aluminium electrolytic capacitor on its square base, with the dark sector on its top
  function can(x, y, z, r, h) {
    const t = z + h, sec = [[x, y]], a0 = 2.4;
    const rim = range(9, (i) => { const a = a0 + (i / 8) * 1.1 - 0.55; return [x + 0.84 * r * Math.cos(a), y + 0.84 * r * Math.sin(a), t]; });
    return wrap("au-dark", slab({ x: x - r * 1.02, y: y - r * 1.02, w: r * 2.04, d: r * 2.04, r: r * 0.25 }, z, r * 0.22, "mid", { steps: 3 }))
      + lathe(x, y, [[r * 0.93, z + r * 0.22], [r * 0.93, z + r * 0.42], [r, z + r * 0.55], [r, t - r * 0.12], [r * 0.9, t]], { cls: "au-alu" })
      + area("deep", poly(rim, true)) + L(top([[x - r * 0.4, y - r * 0.4], [x + r * 0.4, y + r * 0.4]], t) + top([[x + r * 0.4, y - r * 0.4], [x - r * 0.4, y + r * 0.4]], t), { tone: "lo" });
  }

  const CSS = `
.hwf-figure .iso-shade[data-shade="0"]{fill:var(--anatomy-shade-2)}
.hwf-figure .iso-shade[data-shade="1"]{fill:var(--anatomy-shade-3)}
.hwf-figure .au-hole{fill:var(--anatomy-shade-0)}
.hwf-figure .au-deep{fill:var(--anatomy-shade-1)}
.hwf-figure .au-mid{fill:var(--anatomy-face)}
.hwf-figure .au-pad{fill:var(--anatomy-lo)}
.hwf-figure .au-hi{fill:var(--anatomy-hi)}
.hwf-figure .au-cut{fill:color-mix(in srgb,var(--anatomy-top) 45%,var(--anatomy-mid));stroke:var(--anatomy-hi);stroke-width:.6px;stroke-linejoin:round}
.hwf-figure .au-glass{fill:var(--anatomy-paper)}
.hwf-figure .au-metal .iso-top{fill:color-mix(in srgb,var(--anatomy-top) 70%,var(--anatomy-hi))}
.hwf-figure .au-metal .iso-shade[data-shade="3"],.hwf-figure .au-metal .iso-shade[data-shade="2"]{fill:color-mix(in srgb,var(--anatomy-top) 88%,var(--anatomy-hi))}
.hwf-figure .au-light .iso-top{fill:color-mix(in srgb,var(--anatomy-top) 50%,var(--anatomy-hi))}
.hwf-figure .au-light .iso-shade[data-shade="3"],.hwf-figure .au-light .iso-shade[data-shade="2"]{fill:color-mix(in srgb,var(--anatomy-top) 74%,var(--anatomy-hi))}
.hwf-figure .au-light .iso-shade[data-shade="0"],.hwf-figure .au-light .iso-shade[data-shade="1"]{fill:color-mix(in srgb,var(--anatomy-shade-3) 86%,var(--anatomy-hi))}
.hwf-figure .au-board .iso-top{fill:var(--anatomy-shade-3)}
.hwf-figure .au-wire .iso-top{fill:color-mix(in srgb,var(--anatomy-top) 78%,var(--anatomy-hi))}
.hwf-figure .au-dark .iso-top{fill:var(--anatomy-shade-3)}
.hwf-figure .hwf-card[data-on] .iso-top{fill:var(--anatomy-lit-top)}
.hwf-figure .hwf-card[data-on] .iso-shade[data-shade]{fill:var(--anatomy-lit-shade)}
.hwf-figure .hwf-card[data-on] .au-metal .iso-top,.hwf-figure .hwf-card[data-on] .au-wire .iso-top{fill:color-mix(in srgb,var(--anatomy-lit-top) 82%,var(--anatomy-lit))}
.hwf-figure .hwf-card[data-on] .au-light .iso-top{fill:color-mix(in srgb,var(--anatomy-lit-top) 60%,var(--anatomy-lit))}
.hwf-figure .hwf-card[data-on] .au-light .iso-shade[data-shade],.hwf-figure .hwf-card[data-on] .au-metal .iso-shade[data-shade]{fill:color-mix(in srgb,var(--anatomy-lit-shade) 60%,var(--anatomy-lit-top))}
.hwf-figure .hwf-card[data-on] .au-cut,.hwf-figure .hwf-card[data-on] .au-gold,.hwf-figure .hwf-card[data-on] .au-pad{fill:color-mix(in srgb,var(--anatomy-lit-top) 55%,var(--anatomy-lit))}
.hwf-figure .au-tin{fill:var(--anatomy-mid)}
.hwf-figure .au-goldf{fill:color-mix(in srgb,var(--anatomy-top) 25%,#d8b36c)}
.hwf-figure .au-gold .iso-top{fill:color-mix(in srgb,var(--anatomy-top) 28%,#d8b36c)}
.hwf-figure .au-gold .iso-shade[data-shade]{fill:color-mix(in srgb,var(--anatomy-shade-3) 42%,#a5834a)}
.hwf-figure .au-ceramic .iso-top{fill:color-mix(in srgb,var(--anatomy-top) 45%,#b79a74)}
.hwf-figure .au-ceramic .iso-shade[data-shade]{fill:color-mix(in srgb,var(--anatomy-shade-3) 55%,#8c7354)}
.hwf-figure .au-dark .iso-shade[data-shade]{fill:var(--anatomy-shade-1)}
.hwf-figure .au-dark .iso-shade[data-shade="3"],.hwf-figure .au-dark .iso-shade[data-shade="2"]{fill:var(--anatomy-shade-2)}
.hwf-figure .au-g{--a:var(--anatomy-shade-2);--b:var(--anatomy-lo);fill:color-mix(in srgb,var(--b) var(--g),var(--a));stroke:color-mix(in srgb,var(--b) var(--g),var(--a));stroke-width:.5px;transition:fill .45s,stroke .45s}
.hwf-figure .au-alu .au-g{--a:var(--anatomy-top);--b:var(--anatomy-hi)}
.hwf-figure .au-alu .iso-top{fill:color-mix(in srgb,var(--anatomy-mid) 80%,var(--anatomy-hi))}
.hwf-figure .au-gold .au-g{--a:#6d552e;--b:#ecd092}
.hwf-figure .au-iron .au-g{--a:var(--anatomy-shade-3);--b:var(--anatomy-mid)}
.hwf-figure .au-copper .au-g{--a:#6b3d26;--b:#e0a27c}
.hwf-figure .hwf-card[data-on] .au-g{--a:var(--anatomy-lit-shade);--b:color-mix(in srgb,var(--anatomy-lit-top) 50%,var(--anatomy-lit))}
.hwf-figure .hwf-card[data-on] .au-tin{fill:color-mix(in srgb,var(--anatomy-lit-top) 40%,var(--anatomy-lit))}
.hwf-figure .hwf-card[data-on] .au-goldf{fill:color-mix(in srgb,var(--anatomy-lit) 55%,#d8b36c)}
.hwf-figure .hwf-card[data-on] :is(.au-gold,.au-ceramic,.au-alu) .iso-top{fill:color-mix(in srgb,var(--anatomy-lit-top) 50%,var(--anatomy-lit))}
.hwf-figure .hwf-card[data-on] :is(.au-gold,.au-ceramic,.au-dark) .iso-shade[data-shade]{fill:var(--anatomy-lit-shade)}
`;
  return { ...J, range, wrap, box, slab, cyl, top, outline, area, onX, onY, hull, taper, extY, tube, curve, painter, half, turned, lathe, lie, discY, chip, smd, can, CSS };
}
