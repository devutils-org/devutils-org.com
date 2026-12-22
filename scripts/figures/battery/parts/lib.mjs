// What the five battery figures share: solids, faces, foils and cables, a painter that orders boxes
// by separating planes, the pouch cell, and the material tones.
// Not a figure: scripts/figures/build.mjs only runs the .mjs files of the folder above.
export function tools(J) {
  const { k, P, at, S, L, D, poly } = J;
  const [VX, VY] = k.towardViewer(P);
  const range = (n, f = (i) => i) => Array.from({ length: n }, (_, i) => f(i));
  const dep = (x, y, z = 0) => k.depthOf([x, y, z], P);
  const g = (cls, inner) => `<g class="${cls.split(" ").map((c) => `bt-${c}`).join(" ")}">${inner}</g>`;
  const slab = (p, z, h, tone = "hi", { r = p.r ?? 0.2, steps = r > 1 ? 5 : 2, bevel = 0, crease = "mid", inner = "" } = {}) => S(k.slabOf({ ...p, r }, z, h, P, steps, bevel), { tone, crease, inner });
  const cyl = (x, y, r, z, h, tone = "hi", { crease = "mid", steps = 28 } = {}) => S(k.cylinder(x, y, r, z, h, P, steps), { tone, crease });
  const onZ = (z, x0, y0, x1, y1) => poly([[x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z]], true);
  const onX = (x, y0, z0, y1, z1) => poly([[x, y0, z0], [x, y1, z0], [x, y1, z1], [x, y0, z1]], true);
  const onY = (y, x0, z0, x1, z1) => poly([[x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1]], true);
  const fill = (cls, d) => `<path class="bt-${cls}" d="${d}"/>`;
  const line = (pts, z) => poly(pts.map(([x, y]) => [x, y, z]));
  const box = (x, y, z, w, d, h, svg) => ({ b: [x, y, z, x + w, y + d, z + h], svg });
  // a filled face with its outline
  const face = (cls, d, tone = "mid") => fill(cls, d) + L(d, { tone });
  // a round cable: edge, body, highlight; w in world units
  const cable = (pts, w = 3, cls = "") => {
    const d = poly(pts), s = w * k.cameraOf(P).k;
    return `<g class="bt-cable ${cls}"><path class="bt-c1" d="${d}" style="stroke-width:${(s + 1.1).toFixed(2)}px"/><path class="bt-c2" d="${d}" style="stroke-width:${s.toFixed(2)}px"/><path class="bt-c3" d="${d}" style="stroke-width:${(s * 0.28).toFixed(2)}px"/></g>`;
  };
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
    const left = items.flat().map((it) => ({ ...it, key: dep((it.b[0] + it.b[3]) / 2, (it.b[1] + it.b[4]) / 2, (it.b[2] + it.b[5]) / 2) }));
    const e = 1e-6, out = [], behind = (a, b) => a[3] <= b[0] + e || a[4] <= b[1] + e || a[5] <= b[2] + e;
    while (left.length) {
      const free = left.filter((a) => left.every((b) => a === b || behind(a.b, b.b) || !behind(b.b, a.b)));
      const pick = (free.length ? free : left).reduce((m, i) => (i.key < m.key ? i : m));
      out.push(pick.svg);
      left.splice(left.indexOf(pick), 1);
    }
    return out.join("");
  };
  // a prism with a top ring smaller than its base (same number of points)
  const taper = (r0, z0, r1, z1, { tone = "hi", crease = "mid" } = {}) => {
    const n = r0.length;
    let a2 = 0;
    r0.forEach(([x, y], i) => { const [u, v] = r0[(i + 1) % n]; a2 += x * v - u * y; });
    const s = a2 > 0 ? 1 : -1, lx = -Math.sin((P.azimuth * Math.PI) / 180), ly = Math.cos((P.azimuth * Math.PI) / 180);
    const b = r0.map(([x, y]) => at([x, y, z0])), t = r1.map(([x, y]) => at([x, y, z1])), sh = [[], [], [], []], ed = [], fc = [];
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n, dx = r0[j][0] - r0[i][0], dy = r0[j][1] - r0[i][1], l = Math.hypot(dx, dy) || 1, nx = (s * dy) / l, ny = (-s * dx) / l;
      fc[i] = nx * VX + ny * VY > -0.35;
      if (!fc[i]) continue;
      sh[Math.min(3, Math.max(0, Math.floor(((nx * lx + ny * ly + 1) / 2) * 4)))].push(k.pathOf([b[i], b[j], t[j], t[i]], true));
      ed.push(k.pathOf([b[i], b[j]]));
    }
    const ring = k.pathOf(t, true);
    return `<g class="iso-solid"><path class="iso-fill" d="${sh.flat().join("")}${ring}"/>${sh.map((d, i) => (d.length ? `<path class="iso-shade" data-shade="${i}" d="${d.join("")}"/>` : "")).join("")}<path class="iso-top" d="${ring}"/><path class="iso-line iso-crease" data-tone="${crease}" d="${ring}"/><path class="iso-line iso-edge" data-tone="${tone}" d="${ed.join("")}"/></g>`;
  };
  const mlcc = (x, y, z, along = "x", s = 1) => {
    const [w, d] = along === "x" ? [1.7 * s, 0.9 * s] : [0.9 * s, 1.7 * s], h = 0.8 * s, c = 0.42 * s;
    const caps = along === "x" ? onZ(z + h, x - w / 2, y - d / 2, x - w / 2 + c, y + d / 2) + onZ(z + h, x + w / 2 - c, y - d / 2, x + w / 2, y + d / 2) : onZ(z + h, x - w / 2, y - d / 2, x + w / 2, y - d / 2 + c) + onZ(z + h, x - w / 2, y + d / 2 - c, x + w / 2, y + d / 2);
    return box(x - w / 2, y - d / 2, z, w, d, h, slab({ x: x - w / 2, y: y - d / 2, w, d }, z, h, "mid", { r: 0, crease: "none" }) + fill("tin", caps));
  };
  const chip = (x, y, z, w, d, h, tone = "hi") => box(x, y, z, w, d, h, g("dark", slab({ x, y, w, d }, z, h, tone, { r: 0.3 })) + D([at([x + 0.14 * w + 0.2, y + 0.14 * w + 0.2, z + h])], { size: 0.9, tone: "hi" }));
  // an atom: a flat disc with a rim and a soft highlight; r in world units
  const ball = (p, r, cls = "") => { const [x, y] = at(p), R = r * k.cameraOf(P).k; return `<g class="bt-ball ${cls ? `bt-${cls}` : ""}"><circle class="bt-b1" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${R.toFixed(2)}"/><circle class="bt-b2" cx="${(x - R * 0.3).toFixed(1)}" cy="${(y - R * 0.34).toFixed(1)}" r="${(R * 0.34).toFixed(2)}"/></g>`; };
  // a deterministic random source, so both languages draw the same grains
  const random = (seed) => () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
  return { range, dep, g, slab, cyl, onX, onY, onZ, fill, line, box, face, cable, bend, paint, taper, mlcc, chip, ball, random };
}

const mix = (a, n, b) => `color-mix(in srgb,var(--anatomy-${a}) ${n}%,var(--anatomy-${b}))`;
const F = ".hwf-figure ", ON = ".hwf-figure .hwf-card[data-on] ";
export const CSS = `
${F}.iso-shade[data-shade="0"]{fill:var(--anatomy-shade-2)}
${F}.iso-shade[data-shade="1"]{fill:var(--anatomy-shade-3)}
${F}.bt-hole{fill:var(--anatomy-shade-0)}
${F}.bt-deep{fill:var(--anatomy-shade-1)}
${F}.bt-floor{fill:var(--anatomy-shade-3)}
${F}.bt-soft{fill:var(--anatomy-faint)}
${F}.bt-lite{fill:var(--anatomy-lo)}
${F}.bt-tin{fill:var(--anatomy-mid)}
${F}.bt-white{fill:var(--anatomy-hi)}
${F}.bt-metal .iso-top{fill:${mix("top", 62, "mid")}}
${F}.bt-metal .iso-shade[data-shade]{fill:${mix("shade-3", 72, "mid")}}
${F}.bt-foil .iso-top{fill:${mix("top", 60, "mid")}}
${F}.bt-foil .iso-shade[data-shade]{fill:${mix("top", 80, "mid")}}
${F}.bt-foil .iso-shade[data-shade="0"],${F}.bt-foil .iso-shade[data-shade="1"]{fill:${mix("shade-3", 70, "lo")}}
${F}.bt-dark .iso-top{fill:var(--anatomy-shade-2)}
${F}.bt-pcb .iso-top{fill:${mix("shade-3", 80, "top")}}
${F}.bt-cu .iso-top,${F}.bt-cuf{fill:color-mix(in srgb,var(--anatomy-top) 34%,#d08a5a)}
${F}.bt-cu .iso-shade[data-shade]{fill:color-mix(in srgb,var(--anatomy-shade-3) 45%,#a3633a)}
${F}.bt-gold .iso-top,${F}.bt-goldf{fill:color-mix(in srgb,var(--anatomy-top) 36%,#d8b36c)}
${F}.bt-gold .iso-shade[data-shade]{fill:color-mix(in srgb,var(--anatomy-shade-3) 50%,#a5834a)}
${F}.bt-c1,${F}.bt-c2,${F}.bt-c3{fill:none;stroke-linejoin:round;stroke-linecap:round;vector-effect:none;transition:stroke .45s}
${F}.bt-c1{stroke:var(--anatomy-mid)}${F}.bt-c2{stroke:var(--anatomy-shade-3)}${F}.bt-c3{stroke:var(--anatomy-lo)}
${F}.bt-pale .bt-c2{stroke:var(--anatomy-lo)}${F}.bt-pale .bt-c3{stroke:var(--anatomy-hi)}
${F}.bt-b1{fill:var(--anatomy-lo);stroke:var(--anatomy-hi);stroke-width:.6px;transition:fill .45s,stroke .45s}
${F}.bt-b2{fill:var(--anatomy-hi);opacity:.35}
${F}[class^="bt-"]{transition:fill .45s}
${ON}.iso-top{fill:var(--anatomy-lit-top)}
${ON}.iso-shade[data-shade]{fill:var(--anatomy-lit-shade)}
${ON}.bt-metal .iso-top,${ON}.bt-foil .iso-top{fill:${mix("lit-top", 78, "lit")}}
${ON}.bt-foil .iso-shade[data-shade]{fill:${mix("lit-shade", 55, "lit-top")}}
${ON}.bt-soft,${ON}.bt-floor{fill:var(--anatomy-lit-shade)}
${ON}.bt-lite{fill:var(--anatomy-lit-top)}
${ON}.bt-tin{fill:${mix("lit-top", 50, "lit")}}
${ON}.bt-white{fill:var(--anatomy-lit)}
${ON}.bt-cu .iso-top,${ON}.bt-cuf{fill:color-mix(in srgb,#e39a66 60%,var(--anatomy-lit))}
${ON}.bt-gold .iso-top,${ON}.bt-goldf{fill:color-mix(in srgb,#e2bd74 60%,var(--anatomy-lit))}
${ON}.bt-c1{stroke:var(--anatomy-lit)}${ON}.bt-c2{stroke:var(--anatomy-lit-top)}${ON}.bt-c3{stroke:var(--anatomy-lit)}
${ON}.bt-b1{fill:var(--anatomy-lit-top);stroke:var(--anatomy-lit)}
`;
