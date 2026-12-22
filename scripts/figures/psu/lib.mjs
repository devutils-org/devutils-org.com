// Shared drawing helpers of the five power supply figures (no figure of its own: running it writes nothing).
// kit(J) takes the frame of ../journey.mjs and returns solids, round parts, cables and the painter's order.
export function kit(J) {
  const { k, P, at, S, L, D, poly, card } = J;
  const cam = k.cameraOf(P);
  const V = [cam.cosA * cam.cosE, cam.sinA * cam.cosE, cam.sinE]; // towards the viewer
  const px = (n) => n * cam.k; // world units to drawing units
  const range = (n, f = (i) => i) => Array.from({ length: n }, (_, i) => f(i));
  const cls = (name, svg) => (name ? `<g class="${name}">${svg}</g>` : svg);
  const face = (pts, shade) => `<path class="${shade === "top" ? "iso-top" : `iso-shade" data-shade="${shade}`}" d="${poly(pts, true)}"/>`;
  const line = (pts, tone = "mid", closed = false) => L(poly(pts, closed), { tone });
  const lines = (list, tone = "mid") => L(list.map((p) => poly(p)).join(""), { tone });
  const dots = (pts, size = 0.6, tone = "hi") => D(pts.map(at), { size, tone });
  // rectangles on the three planes
  const onZ = (z, x0, y0, x1, y1) => [[x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z]];
  const onX = (x, y0, z0, y1, z1) => [[x, y0, z0], [x, y1, z0], [x, y1, z1], [x, y0, z1]];
  const onY = (y, x0, z0, x1, z1) => [[x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1]];
  const circle = (c, r, plane, n = 28, a0 = 0, a1 = 2 * Math.PI) => range(a1 - a0 >= 6.28 ? n : n + 1, (i) => {
    const t = a0 + ((a1 - a0) * i) / n, u = r * Math.cos(t), v = r * Math.sin(t);
    return plane === "z" ? [c[0] + u, c[1] + v, c[2]] : plane === "x" ? [c[0], c[1] + u, c[2] + v] : [c[0] + u, c[1], c[2] + v];
  });

  const box = (x, y, z, w, d, h, { r = 0.4, tone = "hi", crease = "mid", bevel = 0, name = "", inner = "", steps = 2 } = {}) =>
    cls(name, S(k.slabOf({ x, y, w, d, r }, z, h, P, steps, bevel), { tone, crease, inner }));
  const cyl = (cx, cy, r, z, h, { tone = "hi", crease = "mid", bevel = 0, name = "", inner = "", steps = 32 } = {}) =>
    cls(name, S(k.cylinder(cx, cy, r, z, h, P, steps, bevel), { tone, crease, inner }));

  function hull(points) {
    const s = [...points].sort((a, b) => a[0] - b[0] || a[1] - b[1]), c = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
    const half = (list) => { const o = []; for (const p of list) { while (o.length > 1 && c(o[o.length - 2], o[o.length - 1], p) <= 0) o.pop(); o.push(p); } o.pop(); return o; };
    return [...half(s), ...half(s.reverse())];
  }
  // a prism lying along x or y: ring in (u, z), where u is the other floor axis
  function prism(axis, ring, a0, a1, { tone = "hi", name = "", inner = "", edges = false, convex = true, cap = null } = {}) {
    const p = ([u, z], a) => (axis === "x" ? [a, u, z] : [u, a, z]);
    let area = 0;
    ring.forEach(([u, z], i) => { const [v, w] = ring[(i + 1) % ring.length]; area += u * w - v * z; });
    const s = area > 0 ? 1 : -1, facets = [];
    ring.forEach((q, i) => {
      const w = ring[(i + 1) % ring.length], du = w[0] - q[0], dz = w[1] - q[1], len = Math.hypot(du, dz) || 1;
      const nu = (s * dz) / len, nz = (-s * du) / len, n = axis === "x" ? [0, nu, nz] : [nu, 0, nz];
      if (n[0] * V[0] + n[1] * V[1] + n[2] * V[2] <= 1e-6) return;
      const lit = (n[0] * -cam.sinA + n[1] * cam.cosA + 1) / 2;
      const shade = nz > 0.8 ? "top" : Math.max(0, Math.min(3, Math.floor(lit * 2.6 + Math.max(0, nz) * 2)));
      facets.push({ depth: k.depthOf(p([(q[0] + w[0]) / 2, (q[1] + w[1]) / 2], (a0 + a1) / 2), P), svg: face([p(q, a0), p(w, a0), p(w, a1), p(q, a1)], shade), edge: [p(q, a0), p(q, a1)] });
    });
    facets.sort((a, b) => a.depth - b.depth);
    const near = V[axis === "x" ? 0 : 1] > 0 ? Math.max(a0, a1) : Math.min(a0, a1);
    const end = ring.map((q) => p(q, near)), all = [...ring.map((q) => at(p(q, a0))), ...ring.map((q) => at(p(q, a1)))];
    const out = convex ? k.pathOf(hull(all), true) : "";
    return cls(name, `<g class="iso-solid">${facets.map((f) => f.svg + (edges ? line(f.edge, "mid") : "")).join("")}${face(end, cap ?? (axis === "x" ? 1 : 2))}${inner}${line(end, tone, true)}${out ? `<path class="iso-line iso-edge" data-tone="${tone}" d="${out}"/>` : ""}</g>`);
  }
  // a cylinder lying along x or y, centred on (u, z)
  const rod = (axis, u, z, r, a0, a1, o = {}) => prism(axis, range(o.steps ?? 22, (i) => { const t = (i / (o.steps ?? 22)) * 2 * Math.PI; return [u + r * Math.cos(t), z + r * Math.sin(t)]; }), a0, a1, o);

  // a smooth curve through 3D points
  function curve(pts, n = 10) {
    const out = [];
    for (let i = 0; i < pts.length - 1; i++) {
      const [a, b, c, d] = [pts[Math.max(0, i - 1)], pts[i], pts[i + 1], pts[Math.min(pts.length - 1, i + 2)]];
      for (let j = 0; j < n; j++) {
        const t = j / n, t2 = t * t, t3 = t2 * t;
        out.push([0, 1, 2].map((q) => 0.5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t2 + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t3)));
      }
    }
    return [...out, pts[pts.length - 1]];
  }
  // a round cable or wire of radius r along 3D points: rim, body, highlight
  function wire(pts, r, name = "") {
    const d = poly(pts), w = px(2 * r);
    return cls(name, `<path class="ps-w0" style="stroke-width:${(w + 0.9).toFixed(2)}px" d="${d}"/><path class="ps-w1" style="stroke-width:${Math.max(0.3, w - 0.3).toFixed(2)}px" d="${d}"/>${w > 2.2 ? `<path class="ps-w2" style="stroke-width:${(w * 0.28).toFixed(2)}px" d="${d}" transform="translate(${(-w * 0.12).toFixed(2)} ${(-w * 0.16).toFixed(2)})"/>` : ""}`);
  }
  // a wound ring lying flat: core, then its turns over the top and down the outside
  function toroid(cx, cy, z, ro, ri, h, turns, { gaps = [], thick = 1, core = "" } = {}) {
    const zt = z + h, o = [], hole = circle([cx, cy, zt], ri, "z", 36);
    o.push(cyl(cx, cy, ro, z, h, { steps: 44, name: core || "ps-ferrite", crease: "lo" }));
    o.push(`<g class="iso-solid">${face(hole, 0)}</g>`);
    const wall = range(19, (i) => { const t = Math.atan2(V[1], V[0]) + Math.PI - 1.45 + (i / 18) * 2.9; return [cx + ri * Math.cos(t), cy + ri * Math.sin(t)]; });
    o.push(face([...wall.map(([x, y]) => [x, y, zt]), ...wall.map(([x, y]) => [x + V[0] * 0, y, zt - Math.min(h, ri * 0.9)]).reverse()], 1), line(hole, "mid", true));
    const w = px((2 * Math.PI * ri) / turns) * 0.86 * thick;
    for (let i = 0; i < turns; i++) {
      const t = ((i + 0.5) / turns) * 2 * Math.PI, deg = (t * 180) / Math.PI;
      if (gaps.some(([a, b]) => deg > a && deg < b)) continue;
      const c = Math.cos(t), s = Math.sin(t), q = 0.7, seen = c * V[0] + s * V[1] > -0.05;
      const pts = [[cx + (ri - 0.2) * c, cy + (ri - 0.2) * s, zt - 1.4], [cx + ri * c, cy + ri * s, zt + q], [cx + (ro + q) * c, cy + (ro + q) * s, zt + q]];
      if (seen) pts.push([cx + (ro + q) * c, cy + (ro + q) * s, z + 0.4]);
      const d = poly(pts);
      o.push(`<path class="ps-c0" style="stroke-width:${(w + 0.7).toFixed(2)}px" d="${d}"/><path class="ps-c1" style="stroke-width:${Math.max(0.4, w - 0.5).toFixed(2)}px" d="${d}"/>`);
    }
    return o.join("");
  }
  // an aluminium can: sleeve, bevelled top with its relief marks, polarity stripe
  function can(cx, cy, r, z, h, { sleeve = true, marks = "k", stripe = true } = {}) {
    const zt = z + h, a = r * 0.62, t0 = Math.atan2(V[1], V[0]);
    let s = cyl(cx, cy, r, z, h, { name: sleeve ? "ps-sleeve" : "ps-can", bevel: 0, steps: 36, crease: "hi", inner: L(k.sideArc(cx, cy, r, z + h * 0.07, P, 18) + (sleeve ? k.sideArc(cx, cy, r, zt - h * 0.05, P, 18) : ""), { tone: "lo" }) });
    if (stripe) {
      const arc = range(5, (i) => t0 + 0.5 + i * 0.09), f = [...arc.map((t) => [cx + r * Math.cos(t), cy + r * Math.sin(t), z + h * 0.08]), ...arc.reverse().map((t) => [cx + r * Math.cos(t), cy + r * Math.sin(t), zt - h * 0.06])];
      s += cls("ps-stripe", face(f, 3));
    }
    s += cls("ps-lid", face(circle([cx, cy, zt], r * 0.86, "z", 32), "top")) + line(circle([cx, cy, zt], r * 0.86, "z", 32), "mid", true);
    if (marks === "k") s += lines([[[cx - a, cy, zt], [cx + a, cy, zt]], [[cx, cy - a, zt], [cx, cy + a, zt]]], "mid");
    if (marks === "y") s += lines([0, 2.09, 4.19].map((t) => [[cx, cy, zt], [cx + a * Math.cos(t), cy + a * Math.sin(t), zt]]), "mid");
    return s;
  }
  // a three-legged power package standing against a plate on its -x side: legs, body, tab, screw
  function to220(x, y, z, { screw = true, w = 10, legs = 3 } = {}) {
    const zb = z + 6;
    return lines(range(legs, (i) => [[x + 2.4, y + w / 2 + (i - (legs - 1) / 2) * (w / (legs + 1)), z], [x + 2.4, y + w / 2 + (i - (legs - 1) / 2) * (w / (legs + 1)), zb]]), "hi") +
      box(x, y, zb, 1.3, w, 15.5, { r: 0, name: "ps-metal" }) + box(x + 1.3, y + 0.1, zb, 3.2, w - 0.2, 9, { r: 0.2, name: "ps-epoxy" }) +
      (screw ? cls("ps-metal", face(circle([x + 1.35, y + w / 2, zb + 12.4], 1.9, "x", 16), "top")) + line(circle([x + 1.35, y + w / 2, zb + 12.4], 1.9, "x", 16), "hi", true) : "");
  }
  // a moulded chip lying flat with its legs along two sides
  function chip(x, y, z, w, d, h, n = 4, { along = "y", name = "ps-epoxy", leg = 1 } = {}) {
    const o = [];
    for (let i = 0; i < n; i++) {
      const u = (i + 0.5) / n;
      if (along === "y") o.push([[x + w, y + u * d, z + h * 0.4], [x + w + leg * 0.6, y + u * d, z], [x + w + leg, y + u * d, z]], [[x, y + u * d, z + h * 0.4], [x - leg, y + u * d, z]]);
      else o.push([[x + u * w, y + d, z + h * 0.4], [x + u * w, y + d + leg * 0.6, z], [x + u * w, y + d + leg, z]], [[x + u * w, y, z + h * 0.4], [x + u * w, y - leg, z]]);
    }
    return lines(o, "hi") + box(x, y, z + 0.1, w, d, h, { name, r: 0.2 }) + dots([[x + w * 0.2, y + d * 0.2, z + h + 0.1]], Math.max(0.5, px(0.35)), "hi");
  }
  // a multi-pin housing: body, dark cavities on the face "y" (+y) or "x" (+x) or "z", with their metal pins
  function housing(x, y, z, w, d, h, cols, rows, plane = "y", { name = "ps-plastic", pin = true } = {}) {
    const o = [box(x, y, z, w, d, h, { name, r: 0.3 })];
    const U = plane === "x" ? d : w, W = plane === "z" ? d : h, m = 0.8, cu = (U - 2 * m) / cols, cw = (W - 2 * m) / rows, g = Math.min(cu, cw) * 0.12;
    for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) {
      const u0 = m + i * cu + g, u1 = m + (i + 1) * cu - g, w0 = m + j * cw + g, w1 = m + (j + 1) * cw - g;
      const q = plane === "y" ? onY(y + d, x + u0, z + w0, x + u1, z + w1) : plane === "x" ? onX(x + w, y + u0, z + w0, y + u1, z + w1) : onZ(z + h, x + u0, y + w0, x + u1, y + w1);
      o.push(face(q, 0), line(q, "mid", true));
      if (pin) { const c = [0, 1, 2].map((a) => (q[0][a] + q[2][a]) / 2); o.push(dots([c], px(Math.min(cu, cw) * 0.16), "hi")); }
    }
    return o.join("");
  }

  // painter's order: boxes separated along x, y or z, compared only where they overlap on screen
  const items = [];
  function put(b, svg) {
    const [x0, y0, z0, x1, y1, z1] = b, c = [];
    for (const x of [x0, x1]) for (const y of [y0, y1]) for (const z of [z0, z1]) c.push(at([x, y, z]));
    items.push({ b, svg, hull: hull(c), key: k.depthOf([(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], P) });
  }
  const apart = (A, B) => {
    for (const [p, q] of [[A, B], [B, A]]) for (let i = 0; i < p.length; i++) {
      const a = p[i], b = p[(i + 1) % p.length], nx = b[1] - a[1], ny = a[0] - b[0];
      const pr = (s) => s.map((v) => v[0] * nx + v[1] * ny), pa = pr(p), pb = pr(q);
      if (Math.max(...pa) <= Math.min(...pb) + 0.05 || Math.max(...pb) <= Math.min(...pa) + 0.05) return true;
    }
    return false;
  };
  function settle() {
    const e = 1e-6, n = items.length, next = range(n, () => []), deg = Array(n).fill(0);
    const behind = (a, b) => a[3] <= b[0] + e || a[4] <= b[1] + e || a[5] <= b[2] + e;
    for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) {
      const a = items[i], c = items[j];
      if (apart(a.hull, c.hull)) continue;
      const ab = behind(a.b, c.b), ba = behind(c.b, a.b);
      if (!ab && !ba) console.warn("overlap", a.b.map((v) => +v.toFixed(1)).join(), "|", c.b.map((v) => +v.toFixed(1)).join());
      if (ab && !ba) { next[i].push(j); deg[j]++; } else if (ba && !ab) { next[j].push(i); deg[i]++; }
    }
    const out = [], left = new Set(range(n));
    while (left.size) {
      const free = [...left].filter((i) => !deg[i]);
      if (!free.length) console.warn("order cycle,", left.size, "left");
      const pick = (free.length ? free : [...left]).reduce((m, i) => (items[i].key < items[m].key ? i : m));
      left.delete(pick); out.push(items[pick].svg);
      for (const j of next[pick]) deg[j]--;
    }
    return out.join("");
  }
  const add = (ids, b, svg) => put(b, ids ? card(ids, svg) : svg);

  const css = `
.ps-metal .iso-top,.ps-lid .iso-top{fill:color-mix(in srgb,var(--anatomy-top) 35%,var(--anatomy-mid))}
.ps-metal .iso-shade:not(:where([data-shade="0"],[data-shade="1"])){fill:var(--anatomy-faint)}
.ps-metal .iso-shade:not(:where([data-shade="2"],[data-shade="3"])){fill:color-mix(in srgb,var(--anatomy-faint) 70%,var(--anatomy-shade-2))}
.ps-alu .iso-top{fill:color-mix(in srgb,var(--anatomy-top) 55%,var(--anatomy-lo))}
.ps-alu .iso-shade:not(:where([data-shade="2"],[data-shade="3"])){fill:color-mix(in srgb,var(--anatomy-faint) 55%,var(--anatomy-shade-2))}
.ps-alu .iso-shade:not(:where([data-shade="0"],[data-shade="1"])){fill:color-mix(in srgb,var(--anatomy-faint) 85%,var(--anatomy-shade-3))}
.ps-can .iso-top{fill:color-mix(in srgb,var(--anatomy-top) 40%,var(--anatomy-mid))}
.ps-can .iso-shade[data-shade="1"]{fill:color-mix(in srgb,var(--anatomy-faint) 60%,var(--anatomy-shade-2))}
.ps-can .iso-shade[data-shade="2"]{fill:var(--anatomy-faint)}
.ps-can .iso-shade[data-shade="3"]{fill:color-mix(in srgb,var(--anatomy-faint) 60%,var(--anatomy-lo))}
.ps-stripe .iso-shade{fill:var(--anatomy-lo)}
.ps-pcb .iso-top{fill:color-mix(in srgb,var(--anatomy-shade-1) 45%,var(--anatomy-shade-3))}
.ps-pour{fill:var(--anatomy-top)}
.ps-copper .iso-top{fill:color-mix(in srgb,var(--anatomy-lo) 60%,var(--anatomy-mid))}
.ps-copper .iso-shade{fill:var(--anatomy-lo)}
.ps-ferrite .iso-top{fill:color-mix(in srgb,var(--anatomy-top) 80%,var(--anatomy-faint))}
.ps-w0,.ps-w1,.ps-w2,.ps-c0,.ps-c1{fill:none;stroke-linecap:round;stroke-linejoin:round}
.ps-w0,.ps-w1,.ps-w2,.ps-c0,.ps-c1{vector-effect:none!important}
.ps-w0{stroke:var(--anatomy-mid)}.ps-w1{stroke:var(--anatomy-shade-2)}.ps-w2{stroke:var(--anatomy-lo)}
.ps-c0{stroke:var(--anatomy-shade-0);stroke-linecap:butt}.ps-c1{stroke:var(--anatomy-lo);stroke-linecap:butt}
.hwf-card[data-on] .ps-w0{stroke:var(--anatomy-lit)}.hwf-card[data-on] .ps-w1{stroke:var(--anatomy-lit-shade)}.hwf-card[data-on] .ps-w2{stroke:var(--anatomy-lit-top)}
.hwf-card[data-on] .ps-c0{stroke:var(--anatomy-lit-shade)}.hwf-card[data-on] .ps-c1{stroke:color-mix(in srgb,var(--anatomy-lit-top) 55%,var(--anatomy-lit))}
.hwf-card[data-on] .ps-pour{fill:var(--anatomy-lit-shade)}
.hwf-card[data-on] .ps-copper .iso-top{fill:color-mix(in srgb,var(--anatomy-lit-top) 60%,var(--anatomy-lit))}
.hwf-card[data-on] .ps-copper .iso-shade{fill:color-mix(in srgb,var(--anatomy-lit-top) 80%,var(--anatomy-lit))}
`;
  return { V, px, range, cls, face, line, lines, dots, onZ, onX, onY, circle, box, cyl, prism, rod, curve, wire, toroid, can, to220, chip, housing, put, add, settle, css, hull };
}
