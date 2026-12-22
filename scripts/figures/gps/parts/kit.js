// What the five GPS figures share: solids on the floor, flat areas, tubes, free solids turned any way
// (satellites, tilted panels), a painter that orders boxes by separating planes, and the materials.
export function tools(J) {
  const { k, P, at, S, L, D, poly } = J;
  const range = (n, f) => Array.from({ length: n }, (_, i) => f(i));
  const g = (cls, inner) => `<g class="gp-${cls}">${inner}</g>`;
  const fill = (cls, d) => (d ? `<path class="gp-${cls}" d="${d}"/>` : "");
  const slab = (p, z, h, tone = "hi", { r = p.r ?? 0.2, steps = r > 1 ? 5 : 2, bevel = 0, crease = "lo", inner = "" } = {}) => S(k.slabOf({ ...p, r }, z, h, P, steps, bevel), { tone, crease, inner });
  const cyl = (x, y, r, z, h, tone = "hi", crease = "lo", steps = 28) => S(k.cylinder(x, y, r, z, h, P, steps), { tone, crease });
  const onZ = (z, x0, y0, x1, y1) => poly([[x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z]], true);
  const onX = (x, y0, z0, y1, z1) => poly([[x, y0, z0], [x, y1, z0], [x, y1, z1], [x, y0, z1]], true);
  const onY = (y, x0, z0, x1, z1) => poly([[x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1]], true);
  const line = (pts, z) => poly(pts.map(([x, y]) => [x, y, z]));
  const plan = (x, y, w, d, r = 0) => ({ x, y, w, d, r });
  // a round wire or pipe: edge, body, shine
  const tube = (pts, w = 3, cls = "") => {
    const d = poly(pts);
    return `<g class="gp-tube ${cls ? `gp-${cls}` : ""}"><path class="gp-t1" d="${d}" style="stroke-width:${(w + 1).toFixed(2)}px"/><path class="gp-t2" d="${d}" style="stroke-width:${w.toFixed(2)}px"/><path class="gp-t3" d="${d}" style="stroke-width:${(w * 0.3).toFixed(2)}px"/></g>`;
  };
  const wire = (d, w = 1, cls = "trace") => `<path class="gp-${cls}" style="stroke-width:${w}px" d="${d}"/>`;
  // rounded corners for a 3D polyline
  const bend = (pts, r = 4, n = 6) => {
    const out = [pts[0]];
    for (let i = 1; i < pts.length - 1; i++) {
      const [a, b, c] = [pts[i - 1], pts[i], pts[i + 1]];
      const v = (p, q) => { const l = Math.hypot(...p.map((u, j) => q[j] - u)) || 1, t = Math.min(r, l / 2) / l; return p.map((u, j) => u + (q[j] - u) * t); };
      const p = v(b, a), q = v(b, c);
      for (let s = 0; s <= n; s++) { const t = s / n; out.push(b.map((u, j) => (1 - t) ** 2 * p[j] + 2 * t * (1 - t) * u + t * t * q[j])); }
    }
    return [...out, pts[pts.length - 1]];
  };
  // items { b: [x0, y0, z0, x1, y1, z1], svg }, drawn far to near
  const paint = (items) => {
    const left = items.map((it) => ({ ...it, key: k.depthOf([(it.b[0] + it.b[3]) / 2, (it.b[1] + it.b[4]) / 2, (it.b[2] + it.b[5]) / 2], P) }));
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
  // small surface parts, centred on (x, y)
  const mlcc = (x, y, z, along = "x", s = 1) => {
    const [w, d] = along === "x" ? [1.8 * s, 1 * s] : [1 * s, 1.8 * s], h = 0.8 * s, c = 0.44 * s, x0 = x - w / 2, y0 = y - d / 2;
    const ends = along === "x" ? onZ(z + h, x0, y0, x0 + c, y0 + d) + onZ(z + h, x0 + w - c, y0, x0 + w, y0 + d) : onZ(z + h, x0, y0, x0 + w, y0 + c) + onZ(z + h, x0, y0 + d - c, x0 + w, y0 + d);
    return box(x0, y0, z, w, d, h, slab({ x: x0, y: y0, w, d }, z, h, "mid", { r: 0, crease: "none" }) + fill("tin", ends));
  };
  const chip = (x, y, z, w, d, h, inner = "") => box(x, y, z, w, d, h, g("dark", slab({ x, y, w, d }, z, h, "hi", { r: 0.4 })) + D([at([x + 0.12 * w + 0.3, y + 0.12 * d + 0.3, z + h])], { size: 0.9, tone: "hi" }) + inner);
  const spiral = (cx, cy, r, turns, z, gap = 1.6) => range(Math.round(turns * 8) + 1, (i) => { const a = (i / 8) * 2 * Math.PI + Math.PI / 8, q = (r - (i / 8) * gap) / Math.cos(Math.PI / 8); return [cx + q * Math.cos(a), cy + q * Math.sin(a), z]; });
  const coil = (cx, cy, r, turns, z, gap = 3.6, w = 2.6) => { const d = poly(spiral(cx, cy, r, turns, z, gap)); return `<path class="gp-k0" d="${d}" style="stroke-width:${w + 1}px"/><path class="gp-k1" d="${d}" style="stroke-width:${w}px"/>`; };

  // ---------- free solids ----------
  const cam = k.cameraOf(P);
  const add = (...v) => v.reduce((a, b) => a.map((u, i) => u + b[i]));
  const mul = (v, s) => v.map((u) => u * s);
  const sub = (a, b) => a.map((u, i) => u - b[i]);
  const dot = (a, b) => a.reduce((s, u, i) => s + u * b[i], 0);
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const unit = (v) => mul(v, 1 / (Math.hypot(...v) || 1));
  const VIEW = [cam.cosA * cam.cosE, cam.sinA * cam.cosE, cam.sinE];
  const RIGHT = [cam.sinA, -cam.cosA, 0];
  const UP = [-cam.cosA * cam.sinE, -cam.sinA * cam.sinE, cam.cosE];
  const LIGHT = unit(add(mul(RIGHT, -0.45), mul(UP, 0.72), mul(VIEW, 0.53)));
  const shadeOf = (n) => { const s = dot(unit(n), LIGHT); return s > 0.82 ? "top" : s > 0.5 ? 3 : s > 0.2 ? 2 : s > -0.15 ? 1 : 0; };
  // a flat face { p: [points, counter-clockwise seen from outside], cls, more(face) }
  const face = (p, { cls = "", tone = "mid", line: ln = true, more = "" } = {}) => {
    const n = cross(sub(p[1], p[0]), sub(p[2], p[1]));
    if (dot(n, VIEW) <= 1e-9) return null;
    const s = shadeOf(n), d = poly(p, true);
    const body = `<path class="iso-fill" d="${d}"/><path class="${s === "top" ? "iso-top" : "iso-shade"}"${s === "top" ? "" : ` data-shade="${s}"`} d="${d}"/>${ln ? `<path class="iso-line iso-edge" data-tone="${tone}" d="${d}"/>` : ""}${more}`;
    return { key: dot(p.reduce((a, b) => add(a, b)), VIEW) / p.length, svg: cls ? g(cls, body) : body };
  };
  const faces = (list) => list.filter(Boolean).sort((a, b) => a.key - b.key).map((f) => f.svg).join("");
  // a frame { o, u, v, w }; a point in it
  const pt = (F, a, b, c) => add(F.o, mul(F.u, a), mul(F.v, b), mul(F.w, c));
  // a box in a frame, from [a0, b0, c0] to [a1, b1, c1]; more: { "+v": svg, … } drawn on a face
  const block = (F, [a0, b0, c0], [a1, b1, c1], { cls = "", tone = "mid", more = {} } = {}) => {
    const q = (a, b, c) => pt(F, a, b, c), o = (s) => ({ cls, tone, more: more[s] || "" });
    const flip = dot(cross(F.u, F.v), F.w) < 0, f = (p, s) => face(flip ? [...p].reverse() : p, o(s));
    return faces([
      f([q(a1, b0, c0), q(a1, b1, c0), q(a1, b1, c1), q(a1, b0, c1)], "+u"), f([q(a0, b0, c1), q(a0, b1, c1), q(a0, b1, c0), q(a0, b0, c0)], "-u"),
      f([q(a0, b1, c0), q(a0, b1, c1), q(a1, b1, c1), q(a1, b1, c0)], "+v"), f([q(a1, b0, c0), q(a1, b0, c1), q(a0, b0, c1), q(a0, b0, c0)], "-v"),
      f([q(a0, b0, c1), q(a1, b0, c1), q(a1, b1, c1), q(a0, b1, c1)], "+w"), f([q(a0, b1, c0), q(a1, b1, c0), q(a1, b0, c0), q(a0, b0, c0)], "-w"),
    ]);
  };
  // a turned solid along a frame's w: profile [[c, r], …]
  const turned = (F, a, b, profile, { cls = "", n = 24, tone = "mid" } = {}) => {
    const flip = dot(cross(F.u, F.v), F.w) < 0, ringAt = ([c, r]) => range(n, (i) => { const t = (i / n) * 2 * Math.PI * (flip ? -1 : 1); return pt(F, a + r * Math.cos(t), b + r * Math.sin(t), c); });
    const R = profile.map(ringAt), out = [];
    for (let j = 0; j < R.length - 1; j++) for (let i = 0; i < n; i++) { const m = (i + 1) % n; out.push(face([R[j][i], R[j][m], R[j + 1][m], R[j + 1][i]], { line: false })); }
    out.push(face(R[R.length - 1], { tone }), face([...R[0]].reverse(), { tone }));
    const body = faces(out), rims = R.map((r, j) => (j === 0 || j === R.length - 1 ? "" : poly(r.filter((_, i) => { const t = (i / n) * 2 * Math.PI * (flip ? -1 : 1); return dot(add(mul(F.u, Math.cos(t)), mul(F.v, Math.sin(t))), VIEW) > -0.05; }).slice(0, 0)))).join("");
    // the two sides of the outline
    const lit = range(n * 3, (i) => { const t = (i / (n * 3)) * 2 * Math.PI; return dot(add(mul(F.u, Math.cos(t)), mul(F.v, Math.sin(t))), VIEW) > 0; });
    const sides = lit.map((v, i) => (v !== lit[(i + 1) % lit.length] ? ((i + 0.5) / (n * 3)) * 2 * Math.PI : null)).filter((v) => v !== null)
      .map((t) => poly(profile.map(([c, r]) => pt(F, a + r * Math.cos(t), b + r * Math.sin(t), c)))).join("");
    const half = (j) => poly(range(n + 1, (i) => { const c0 = Math.atan2(dot(F.v, VIEW), dot(F.u, VIEW)), t = c0 - Math.PI / 2 + (i / n) * Math.PI, [c, r] = profile[j]; return pt(F, a + r * Math.cos(t), b + r * Math.sin(t), c); }));
    const near = dot(F.w, VIEW) > 0 ? 0 : profile.length - 1;
    const svg = body + rims + L(sides + half(near), { tone });
    return cls ? g(cls, svg) : svg;
  };
  return { range, g, slab, cyl, onX, onY, onZ, fill, line, plan, tube, wire, bend, paint, box, mlcc, chip, spiral, coil, add, mul, sub, dot, cross, unit, VIEW, RIGHT, UP, LIGHT, face, faces, pt, block, turned };
}
const on = (cls, css) => `.hwf-card[data-on] ${cls}{${css}}`;
export const CSS = `
.gp-gold .iso-top,.gp-goldf{fill:color-mix(in srgb,var(--anatomy-top) 25%,#d8b36c)}
.gp-gold .iso-shade{fill:color-mix(in srgb,var(--anatomy-shade-3) 45%,#a5834a)}
.gp-metal .iso-top{fill:color-mix(in srgb,var(--anatomy-top) 50%,var(--anatomy-mid))}
.gp-metal .iso-shade[data-shade="3"],.gp-metal .iso-shade[data-shade="2"]{fill:color-mix(in srgb,var(--anatomy-shade-3) 60%,var(--anatomy-mid))}
.gp-metal .iso-shade[data-shade="1"],.gp-metal .iso-shade[data-shade="0"]{fill:color-mix(in srgb,var(--anatomy-shade-3) 85%,var(--anatomy-mid))}
.gp-dark .iso-top{fill:var(--anatomy-shade-1)}
.gp-board .iso-top{fill:color-mix(in srgb,var(--anatomy-shade-3) 82%,#4fae8f)}
.gp-board .iso-shade{fill:color-mix(in srgb,var(--anatomy-shade-2) 88%,#4fae8f)}
.gp-solar .iso-top,.gp-solar .iso-shade{fill:color-mix(in srgb,var(--anatomy-shade-3) 62%,#4d6fd0)}
.gp-tin{fill:var(--anatomy-mid)}
.gp-void{fill:var(--anatomy-shade-0)}
.gp-deep{fill:var(--anatomy-shade-1)}
.gp-soft{fill:var(--anatomy-faint)}
.gp-lite{fill:var(--anatomy-lo)}
.gp-pale{fill:var(--anatomy-mid)}
.gp-t1,.gp-t2,.gp-t3,.gp-trace,.gp-rf,.gp-k0,.gp-k1,.gp-beam{fill:none;stroke-linejoin:round;stroke-linecap:round;transition:stroke .45s}
.gp-t1{stroke:var(--anatomy-mid)}.gp-t2{stroke:var(--anatomy-shade-2)}.gp-t3{stroke:var(--anatomy-lo)}
.gp-tube.gp-gold .gp-t2{stroke:#c9a560}.gp-tube.gp-gold .gp-t1{stroke:#8d7038}.gp-tube.gp-gold .gp-t3{stroke:#f0d9a4}
.gp-tube.gp-metal .gp-t2{stroke:var(--anatomy-lo)}.gp-tube.gp-metal .gp-t3{stroke:var(--anatomy-hi)}
.gp-trace{stroke:var(--anatomy-lo)}
.iso-svg .gp-k0,.iso-svg .gp-k1,.iso-svg .gp-rf,.iso-svg .gp-trace,.iso-svg .gp-tube path{vector-effect:none}
.gp-rf,.gp-k1{stroke:color-mix(in srgb,var(--anatomy-mid) 45%,#d8b36c)}
.gp-k0{stroke:var(--anatomy-shade-0)}
.gp-beam{stroke:var(--anatomy-mid)}
${on(".gp-t1,.hwf-card[data-on] .gp-t3,.hwf-card[data-on] .gp-trace,.hwf-card[data-on] .gp-rf,.hwf-card[data-on] .gp-k1,.hwf-card[data-on] .gp-beam", "stroke:var(--anatomy-lit)")}
${on(".gp-tube .gp-t2", "stroke:var(--anatomy-lit-top)")}
${on(".gp-goldf,.hwf-card[data-on] .gp-gold .iso-top", "fill:color-mix(in srgb,var(--anatomy-lit) 45%,#d8b36c)")}
${on(".gp-metal .iso-top", "fill:color-mix(in srgb,var(--anatomy-lit) 40%,var(--anatomy-lit-top))")}
${on(".gp-metal .iso-shade.iso-shade", "fill:color-mix(in srgb,var(--anatomy-lit) 15%,var(--anatomy-lit-top))")}
${on(".gp-dark .iso-top,.hwf-card[data-on] .gp-board .iso-top", "fill:var(--anatomy-lit-top)")}
${on(".gp-solar .iso-top,.hwf-card[data-on] .gp-solar .iso-shade", "fill:color-mix(in srgb,var(--anatomy-lit-top) 60%,#5f86ee)")}
${on(".gp-soft", "fill:var(--anatomy-lit-shade)")}
${on(".gp-lite", "fill:var(--anatomy-lit-top)")}
${on(".gp-pale,.hwf-card[data-on] .gp-tin", "fill:color-mix(in srgb,var(--anatomy-lit) 70%,var(--anatomy-lit-top))")}
`;
