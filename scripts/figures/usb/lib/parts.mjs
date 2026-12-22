// Shared drawing helpers of the USB page figures: prisms along the three axes (plain or hollow),
// round wires, small electronic parts, a painter's order by separating planes, digits and materials.
// Not a figure: scripts/figures/build.mjs only runs the .mjs files of the folder above.

export function parts(J) {
  const { k, P, at, S, L, D, poly, card } = J;
  const range = (n, f = (i) => i) => Array.from({ length: n }, (_, i) => f(i));
  const A = (P.azimuth * Math.PI) / 180, E = (P.elevation * Math.PI) / 180;
  const VIEW = [Math.cos(A) * Math.cos(E), Math.sin(A) * Math.cos(E), Math.sin(E)];
  const pxu = k.cameraOf(P).k; // screen pixels of one unit
  const m = (cls, svg) => `<g class="u-${cls}">${svg}</g>`;
  const slab = (x, y, w, d, z, h, tone = "hi", { r = 0.2, steps = r > 1 ? 5 : 2, bevel = 0, crease = "mid", inner = "" } = {}) => S(k.slabOf({ x, y, w, d, r }, z, h, P, steps, bevel), { tone, crease, inner });
  const cyl = (x, y, r, z, h, tone = "hi", { steps = 28, crease = "mid", bevel = 0 } = {}) => S(k.cylinder(x, y, r, z, h, P, steps, bevel), { tone, crease });
  const onZ = (z, x0, y0, x1, y1) => poly([[x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z]], true);
  const onX = (x, y0, z0, y1, z1) => poly([[x, y0, z0], [x, y1, z0], [x, y1, z1], [x, y0, z1]], true);
  const onY = (y, x0, z0, x1, z1) => poly([[x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1]], true);
  const plan = (x, y, w, d, z, r = 0.6, steps = 4) => k.planOutline({ x, y, w, d, r }, z, P, steps);
  const fill = (cls, d) => `<path class="u-${cls}" d="${d}"/>`;
  const top = (pts, z, closed = false) => poly(pts.map(([x, y]) => [x, y, z]), closed);

  // rings in a (u, z) plane: a rounded rectangle, or a circle
  const rrect = (u0, z0, u1, z1, r, n = 6) => k.roundedPlan({ x: u0, y: z0, w: u1 - u0, d: z1 - z0, r }, n);
  const circle = (u, z, r, n = 36) => range(n, (i) => [u + r * Math.cos((i / n) * 2 * Math.PI), z + r * Math.sin((i / n) * 2 * Math.PI)]);

  // a prism along "x" or "y" from s0 to s1 (s1 nearer the viewer); hole: a second ring cut in the end face
  function prism(axis, ring, s0, s1, { tone = "hi", crease = "lo", hole = null, face = "", far = true, only = 1e9 } = {}) {
    const pt = axis === "x" ? (s, [u, z]) => [s, u, z] : (s, [u, z]) => [u, s, z];
    const vu = axis === "x" ? VIEW[1] : VIEW[0], n = ring.length;
    let a2 = 0;
    ring.forEach(([u, z], i) => { const [p, q] = ring[(i + 1) % n]; a2 += u * q - z * p; });
    const sg = a2 > 0 ? 1 : -1, f = [];
    for (let i = 0; i < n; i++) {
      const a = ring[i], b = ring[(i + 1) % n], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nu = (sg * (b[1] - a[1])) / l, nz = (-sg * (b[0] - a[0])) / l;
      f.push({ a, b, nu, nz, vis: i <= only && nu * vu + nz * VIEW[2] > 1e-6, d: ((a[0] + b[0]) / 2) * vu + ((a[1] + b[1]) / 2) * VIEW[2] });
    }
    const quad = (q) => poly([pt(s0, q.a), pt(s0, q.b), pt(s1, q.b), pt(s1, q.a)], true);
    const out = [], lines = [], soft = [];
    for (const q of f.filter((x) => x.vis).sort((x, y) => x.d - y.d)) {
      const c = q.nz > 0.8 ? "iso-top" : "iso-shade", sh = q.nz > 0.8 ? "" : ` data-shade="${q.nz > 0.35 ? 3 : q.nz > -0.1 ? 2 : 1}"`;
      const d = quad(q);
      out.push(`<path class="${c} u-side"${sh} d="${d}"/>`);
      if (far) lines.push(poly([pt(s0, q.a), pt(s0, q.b)]));
    }
    f.forEach((q, i) => {
      const p = f[(i + n - 1) % n], e = poly([pt(s0, q.a), pt(s1, q.a)]);
      if (q.vis !== p.vis) lines.push(e); else if (q.vis && q.nu * p.nu + q.nz * p.nz < 0.86) soft.push(e);
    });
    const end = poly(ring.map((r) => pt(s1, r)), true), hd = hole ? poly(hole.map((r) => pt(s1, r)), true) : "";
    return `<g class="iso-solid">${out.join("")}<path class="iso-line iso-crease" data-tone="${crease}" d="${soft.join("")}"/><path class="iso-shade ${face}" fill-rule="evenodd" data-shade="3" d="${end}${hd}"/><path class="iso-line iso-edge" data-tone="${tone}" d="${lines.join("")}${end}${hd}"/></g>`;
  }

  // a smooth curve through control points (Catmull-Rom)
  function curve(pts, per = 8) {
    const out = [];
    for (let i = 0; i < pts.length - 1; i++) {
      const [a, b, c, d] = [pts[Math.max(0, i - 1)], pts[i], pts[i + 1], pts[Math.min(pts.length - 1, i + 2)]];
      for (let s = 0; s < per; s++) { const t = s / per; out.push([0, 1, 2].map((j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t ** 3))); }
    }
    return [...out, pts[pts.length - 1]];
  }
  // a round wire of radius r along a 3D polyline: dark edge, body, highlight
  function wire(pts, r, cls = "wire", { cap = "round" } = {}) {
    const d = poly(pts), w = 2 * r * pxu;
    return `<g class="u-w u-${cls}" style="stroke-linecap:${cap}"><path class="u-w1" d="${d}" style="stroke-width:${(w + 1.5).toFixed(2)}px"/><path class="u-w2" d="${d}" style="stroke-width:${w.toFixed(2)}px"/><path class="u-w3" d="${d}" style="stroke-width:${Math.max(0.5, w * 0.24).toFixed(2)}px" transform="translate(0 ${(-w * 0.2).toFixed(2)})"/></g>`;
  }

  // ---------- small parts, each centred on (x, y) ----------
  const mlcc = (x, y, z, s = 1, along = "x") => {
    const [w, d] = along === "x" ? [2 * s, 1.1 * s] : [1.1 * s, 2 * s], h = 0.9 * s, e = 0.45 * s, x0 = x - w / 2, y0 = y - d / 2;
    const caps = along === "x" ? onZ(z + h, x0, y0, x0 + e, y0 + d) + onZ(z + h, x0 + w - e, y0, x0 + w, y0 + d) + onY(y0 + d, x0, z, x0 + e, z + h) + onY(y0 + d, x0 + w - e, z, x0 + w, z + h) + onX(x0 + w, y0, z, y0 + d, z + h) : onZ(z + h, x0, y0, x0 + w, y0 + e) + onZ(z + h, x0, y0 + d - e, x0 + w, y0 + d) + onY(y0 + d, x0, z, x0 + w, z + h) + onX(x0 + w, y0 + d - e, z, y0 + d, z + h);
    return slab(x0, y0, w, d, z, h, "mid", { r: 0, crease: "none" }) + fill("tin", caps);
  };
  const resistor = (x, y, z, s = 1, along = "x") => m("dark", mlcc(x, y, z, s, along));
  const inductor = (x, y, z, w, h) => slab(x - w / 2, y - w / 2, w, w, z, h * 0.3, "mid") + m("metal", slab(x - w / 2 + 0.3, y - w / 2 + 0.3, w - 0.6, w - 0.6, z + h * 0.3, h * 0.7, "hi", { r: w * 0.2, steps: 4, bevel: 0.4 }));
  // a square chip with leads on its two visible sides and a dot at pin 1
  const chip = (x, y, w, d, z, h, { n = 6, mark = "", cls = "chip" } = {}) => {
    const nx = Math.max(2, Math.round(n * (w / Math.max(w, d)))), ny = Math.max(2, Math.round(n * (d / Math.max(w, d))));
    const l = Math.min(w, d) * 0.08, leads = range(nx, (i) => { const u = x + ((i + 0.5) * w) / nx; return onZ(z + 0.05, u - w / nx / 4, y + d, u + w / nx / 4, y + d + l) + onZ(z + 0.05, u - w / nx / 4, y - l, u + w / nx / 4, y); }).join("") + range(ny, (i) => { const u = y + ((i + 0.5) * d) / ny; return onZ(z + 0.05, x + w, u - d / ny / 4, x + w + l, u + d / ny / 4) + onZ(z + 0.05, x - l, u - d / ny / 4, x, u + d / ny / 4); }).join("");
    return fill("tin", leads) + m(cls, slab(x, y, w, d, z, h, "hi", { r: 0.3, bevel: 0.3 })) + `<path class="u-pin" d="${k.ring(x + w * 0.13, y + d * 0.13, Math.min(w, d) * 0.045, z + h, P, 12)}"/>` + mark;
  };

  // ---------- painter's order: boxes [x0, x1, y0, y1, z0, z1] compared by separating planes ----------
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
        let i = need.findIndex((v, q) => !done[q] && v === 0);
        if (i < 0) { console.warn(`${name} painter's cycle`); i = done.indexOf(false); }
        done[i] = true; out.push(items[i].svg);
        for (const j of after[i]) need[j]--;
      }
      items.length = 0;
      return out.join("");
    };
    return { put, flush };
  }

  // digits as single strokes on a 4 × 6 grid, v down
  const G = { 0: [[1, 0, 3, 0, 4, 1, 4, 5, 3, 6, 1, 6, 0, 5, 0, 1, 1, 0]], 1: [[1, 1.2, 2.4, 0, 2.4, 6]] };
  const glyph = (c, place) => (G[c] || []).map((q) => poly(range(q.length / 2, (i) => place(q[i * 2], q[i * 2 + 1])))).join("");

  return { ...J, range, m, slab, cyl, onX, onY, onZ, plan, fill, top, rrect, circle, prism, curve, wire, mlcc, resistor, inductor, chip, painter, glyph, pxu, VIEW };
}

const mix = (a, p, b) => `color-mix(in srgb,var(--anatomy-${a}) ${p}%,${b.startsWith("#") ? b : `var(--anatomy-${b})`})`;
export const CSS = `
.hwf-figure .iso-shade[data-shade="0"]{fill:var(--anatomy-shade-2)}
.hwf-figure .iso-shade[data-shade="1"]{fill:var(--anatomy-shade-2)}
.hwf-figure .iso-shade[data-shade="2"]{fill:var(--anatomy-shade-3)}
.u-gold .iso-top,.u-goldf{fill:${mix("top", 25, "#dcb76f")}}
.u-gold .iso-shade[data-shade]{fill:${mix("shade-3", 40, "#ae8b50")}}
.u-metal .iso-top{fill:${mix("top", 46, "mid")}}
.u-metal .iso-shade[data-shade="3"]{fill:${mix("shade-3", 58, "mid")}}
.u-metal .iso-shade[data-shade="2"]{fill:${mix("shade-3", 70, "mid")}}
.u-metal .iso-shade[data-shade="1"],.u-metal .iso-shade[data-shade="0"]{fill:${mix("shade-3", 86, "mid")}}
.u-inner .iso-top{fill:${mix("top", 74, "mid")}}
.u-inner .iso-shade[data-shade]{fill:${mix("shade-3", 84, "mid")}}
.u-light .iso-top{fill:${mix("top", 34, "hi")}}
.u-light .iso-shade[data-shade]{fill:${mix("shade-3", 52, "hi")}}
.u-dark .iso-top,.u-chip .iso-top{fill:var(--anatomy-shade-2)}
.u-dark .iso-shade[data-shade],.u-chip .iso-shade[data-shade]{fill:var(--anatomy-shade-1)}
.u-pcb .iso-top{fill:${mix("shade-3", 72, "#3f6f62")}}
.u-pcb .iso-shade[data-shade]{fill:${mix("shade-2", 80, "#2d5348")}}
.u-void{fill:var(--anatomy-shade-0)}
.u-deep{fill:var(--anatomy-shade-1)}
.u-tin{fill:var(--anatomy-mid)}
.u-soft{fill:var(--anatomy-lo)}
.u-pale{fill:var(--anatomy-hi)}
.u-pin{fill:var(--anatomy-mid)}
.u-ink{fill:none;stroke:var(--anatomy-hi);stroke-width:1.3px;stroke-linecap:round;stroke-linejoin:round}
.u-w path{fill:none;stroke-linejoin:round;transition:stroke .45s;vector-effect:none!important}
.u-w1{stroke:var(--anatomy-shade-0)}.u-w2{stroke:var(--anatomy-lo)}.u-w3{stroke:var(--anatomy-hi);opacity:.55}
.u-jacket .u-w1{stroke:var(--anatomy-mid)}.u-jacket .u-w2{stroke:var(--anatomy-shade-2)}.u-jacket .u-w3{stroke:var(--anatomy-lo)}
.u-white .u-w2{stroke:${mix("mid", 60, "hi")}}
.u-foil .u-w2{stroke:var(--anatomy-mid)}
.u-copper .u-w2,.u-copperf{stroke:#c98a5b;fill:none}.u-copper .u-w3{stroke:#f3cda9}
.u-copperf{fill:#c98a5b;stroke:none}
.u-red .u-w2{stroke:#b0565a}
.hwf-card path{transition:fill .45s var(--anatomy-ease),stroke .45s var(--anatomy-ease)}
.hwf-figure .hwf-card[data-on] .iso-top{fill:var(--anatomy-lit-top)}
.hwf-figure .hwf-card[data-on] .iso-shade[data-shade]{fill:var(--anatomy-lit-shade)}
.hwf-figure .hwf-card[data-on] .u-metal .iso-top,.hwf-figure .hwf-card[data-on] .u-light .iso-top{fill:${mix("lit-top", 66, "lit")}}
.hwf-figure .hwf-card[data-on] .u-metal .iso-shade[data-shade],.hwf-figure .hwf-card[data-on] .u-light .iso-shade[data-shade]{fill:${mix("lit-top", 88, "lit")}}
.hwf-figure .hwf-card[data-on] .u-gold .iso-top,.hwf-card[data-on] .u-goldf{fill:${mix("lit", 72, "#dcb76f")}}
.hwf-figure .hwf-card[data-on] .u-gold .iso-shade[data-shade]{fill:${mix("lit-top", 60, "#dcb76f")}}
.hwf-card[data-on] .u-tin,.hwf-card[data-on] .u-pin{fill:${mix("lit-top", 40, "lit")}}
.hwf-card[data-on] .u-soft{fill:${mix("lit-top", 60, "lit")}}
.hwf-card[data-on] .u-pale{fill:var(--anatomy-lit)}
.hwf-card[data-on] .u-deep{fill:var(--anatomy-lit-shade)}
.hwf-card[data-on] .u-ink{stroke:var(--anatomy-lit)}
.hwf-card[data-on] .u-w1{stroke:var(--anatomy-lit)}
.hwf-card[data-on] .u-w2{stroke:${mix("lit-top", 70, "lit")}}
.hwf-card[data-on] .u-jacket .u-w2{stroke:var(--anatomy-lit-top)}
.hwf-card[data-on] .u-w3{stroke:var(--anatomy-lit)}
`;
