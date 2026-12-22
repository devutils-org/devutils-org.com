// What the five Wi-Fi figures share: solids, faces, cables, small electronic parts, a painter
// that orders boxes by separating planes, and the materials (gold, metal, dark plastic, board).
export function tools(J) {
  const { k, P, at, S, L, D, poly, card } = J;
  const range = (n, f) => Array.from({ length: n }, (_, i) => f(i));
  const dep = (x, y, z = 0) => k.depthOf([x, y, z], P);
  const g = (cls, inner) => `<g class="wf-${cls}">${inner}</g>`;
  const slab = (p, z, h, tone = "hi", { r = p.r ?? 0.2, steps = r > 1 ? 5 : 2, bevel = 0, crease = "lo", inner = "" } = {}) => S(k.slabOf({ ...p, r }, z, h, P, steps, bevel), { tone, crease, inner });
  const cyl = (x, y, r, z, h, tone = "hi", crease = "lo", steps = 28) => S(k.cylinder(x, y, r, z, h, P, steps), { tone, crease });
  // flat areas on the three visible faces
  const onZ = (z, x0, y0, x1, y1) => poly([[x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z]], true);
  const onX = (x, y0, z0, y1, z1) => poly([[x, y0, z0], [x, y1, z0], [x, y1, z1], [x, y0, z1]], true);
  const onY = (y, x0, z0, x1, z1) => poly([[x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1]], true);
  const fill = (cls, d) => `<path class="wf-${cls}" d="${d}"/>`;
  const shade = (d, n) => `<path class="iso-shade" data-shade="${n}" d="${d}"/>`;
  const line = (pts, z) => poly(pts.map(([x, y]) => [x, y, z]));
  // a round cable: dark edge, body, highlight
  const cable = (pts, w = 3, cls = "") => {
    const d = poly(pts);
    return `<g class="wf-cable ${cls}"><path class="wf-c1" d="${d}" style="stroke-width:${(w * 0.7 + 0.9).toFixed(2)}px"/><path class="wf-c2" d="${d}" style="stroke-width:${(w * 0.7).toFixed(2)}px"/><path class="wf-c3" d="${d}" style="stroke-width:${(w * 0.2).toFixed(2)}px"/></g>`;
  };
  // rounded corners for a 3D polyline
  const bend = (pts, r = 4, n = 6) => {
    const out = [pts[0]];
    for (let i = 1; i < pts.length - 1; i++) {
      const [a, b, c] = [pts[i - 1], pts[i], pts[i + 1]];
      const v = (p, q) => { const l = Math.hypot(...p.map((u, j) => q[j] - u)) || 1, t = Math.min(r, l / 2) / l; return p.map((u, j) => u + (q[j] - u) * t); };
      const p = v(b, a), q = v(b, c);
      for (let s = 0; s <= n; s++) { const t = s / n; out.push(b.map((u, j) => (1 - t) ** 2 * p[j] + 2 * t * (1 - t) * u + t * t * q[j])); }
    }
    out.push(pts[pts.length - 1]);
    return out;
  };
  // items { b: [x0, y0, z0, x1, y1, z1], svg }, drawn far to near
  const paint = (items) => {
    const left = items.map((it) => ({ ...it, key: dep((it.b[0] + it.b[3]) / 2, (it.b[1] + it.b[4]) / 2, (it.b[2] + it.b[5]) / 2) }));
    const e = 1e-6, out = [];
    const behind = (a, b) => a[3] <= b[0] + e || a[4] <= b[1] + e || a[5] <= b[2] + e;
    while (left.length) {
      const free = left.filter((a) => left.every((b) => a === b || behind(a.b, b.b) || !behind(b.b, a.b)));
      const pick = (free.length ? free : left).reduce((m, i) => (i.key < m.key ? i : m));
      out.push(pick.svg);
      left.splice(left.indexOf(pick), 1);
    }
    return out.join("");
  };
  const box = (x, y, z, w, d, h, svg) => ({ b: [x, y, z, x + w, y + d, z + h], svg });
  // small parts
  const mlcc = (x, y, z, along = "x", s = 1) => {
    const [w, d] = along === "x" ? [1.7 * s, 0.9 * s] : [0.9 * s, 1.7 * s], h = 0.8 * s;
    const c = 0.42 * s;
    const caps = along === "x" ? onZ(z + h, x - w / 2, y - d / 2, x - w / 2 + c, y + d / 2) + onZ(z + h, x + w / 2 - c, y - d / 2, x + w / 2, y + d / 2) : onZ(z + h, x - w / 2, y - d / 2, x + w / 2, y - d / 2 + c) + onZ(z + h, x - w / 2, y + d / 2 - c, x + w / 2, y + d / 2);
    return box(x - w / 2, y - d / 2, z, w, d, h, slab({ x: x - w / 2, y: y - d / 2, w, d }, z, h, "mid", { r: 0, crease: "none" }) + fill("tin", caps));
  };
  const chip = (x, y, z, w, d, h, inner = "") => box(x, y, z, w, d, h, g("dark", slab({ x, y, w, d }, z, h, "hi", { r: 0.3 })) + D([at([x + 0.12 * w + 0.3, y + 0.12 * w + 0.3, z + h])], { size: 0.9, tone: "hi" }) + inner);
  // a planar spiral inductor, square turns with cut corners, on the plane z
  const spiral = (cx, cy, r, turns, z, gap = 1.6) => {
    const pts = [];
    for (let i = 0; i <= turns * 8; i++) { const a = (i / 8) * 2 * Math.PI + Math.PI / 8, q = (r - (i / 8) * gap) / Math.cos(Math.PI / 8); pts.push([cx + q * Math.cos(a), cy + q * Math.sin(a), z]); }
    return pts;
  };
  return { range, dep, g, slab, cyl, onX, onY, onZ, fill, shade, line, cable, bend, paint, box, mlcc, chip, spiral };
}
export const CSS = `
.wf-gold .iso-top,.wf-goldf{fill:color-mix(in srgb,var(--anatomy-top) 30%,#d8b36c)}
.wf-gold .iso-shade{fill:color-mix(in srgb,var(--anatomy-shade-3) 45%,#a5834a)}
.wf-metal .iso-top{fill:color-mix(in srgb,var(--anatomy-top) 55%,var(--anatomy-mid))}
.wf-metal .iso-shade:where([data-shade="3"],[data-shade="2"]){fill:color-mix(in srgb,var(--anatomy-shade-3) 65%,var(--anatomy-mid))}
.wf-metal .iso-shade:where([data-shade="0"],[data-shade="1"]){fill:color-mix(in srgb,var(--anatomy-shade-3) 90%,var(--anatomy-mid))}
.wf-dark .iso-top{fill:var(--anatomy-shade-1)}
.wf-pcb .iso-top{fill:color-mix(in srgb,var(--anatomy-shade-3) 70%,var(--anatomy-top))}
.hwf-card[data-on] .wf-pcb .iso-top{fill:color-mix(in srgb,var(--anatomy-lit-shade) 70%,var(--anatomy-shade-2))}
.wf-tin{fill:var(--anatomy-mid)}
.wf-void{fill:var(--anatomy-shade-0)}
.wf-deep{fill:var(--anatomy-shade-1)}
.wf-soft{fill:var(--anatomy-faint)}
.wf-lite{fill:var(--anatomy-lo)}
.wf-pale{fill:var(--anatomy-mid)}
.wf-c1,.wf-c2,.wf-c3{fill:none;stroke-linejoin:round;stroke-linecap:round;transition:stroke .45s}
.wf-c1,.wf-c2,.wf-c3{vector-effect:none!important}
.wf-c1{stroke:var(--anatomy-mid)}.wf-c2{stroke:var(--anatomy-shade-2)}.wf-c3{stroke:var(--anatomy-lo)}
.wf-white .wf-c2{stroke:var(--anatomy-lo)}.wf-white .wf-c3{stroke:var(--anatomy-hi)}
.hwf-card[data-on] .wf-c1,.wf-c2,.wf-c3{vector-effect:none!important}
.wf-c1{stroke:var(--anatomy-lit)}.hwf-card[data-on] .wf-c2{stroke:var(--anatomy-lit-top)}.hwf-card[data-on] .wf-c3{stroke:var(--anatomy-lit)}
.wf-wave{fill:none;stroke:var(--anatomy-mid);stroke-width:1.1px;stroke-linejoin:round;transition:stroke .45s}
.wf-wave2{fill:var(--anatomy-faint);opacity:.28;transition:fill .45s,opacity .45s}
.hwf-card[data-on] .wf-wave{stroke:var(--anatomy-lit)}
.hwf-card[data-on] .wf-wave2{fill:var(--anatomy-lit);opacity:.3}
.hwf-card[data-on] .wf-goldf,.hwf-card[data-on] .wf-gold .iso-top{fill:color-mix(in srgb,var(--anatomy-lit) 45%,#d8b36c)}
.hwf-card[data-on] .wf-soft{fill:var(--anatomy-lit-shade)}
.hwf-card[data-on] .wf-lite{fill:var(--anatomy-lit-top)}
.hwf-card[data-on] .wf-pale,.hwf-card[data-on] .wf-tin{fill:color-mix(in srgb,var(--anatomy-lit) 70%,var(--anatomy-lit-top))}
`;
