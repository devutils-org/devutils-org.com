// Drawing helpers shared by the four NUCLEO-F401RE figures: slabs, wires, leads, and a painter's
// order that compares bounding boxes. 1 world unit = 1 mm, unless a figure says otherwise.
export const range = (n, f = (i) => i) => Array.from({ length: n }, (_, i) => f(i));
export const box = (x, y, w, d, r = 0.15) => ({ x, y, w, d, r });

export function tools(J) {
  const { k, P, at, S, L, D, poly, card } = J;
  const wrap = (cls, svg) => `<g class="${cls}">${svg}</g>`;
  const slab = (plan, z, h, tone = "mid", { steps = 2, bevel = 0, crease = "faint", inner = "" } = {}) => S(k.slabOf({ r: 0.15, ...plan }, z, h, P, steps, bevel), { tone, crease, inner });
  const top = (pts, z, closed = false) => poly(pts.map(([x, y]) => [x, y, z]), closed);
  const outline = (p, z, steps = 2) => k.planOutline({ r: 0, ...p }, z, P, steps);
  const hole = (d) => `<path class="nu-hole" d="${d}"/>`;
  const fill = (cls, d) => `<path class="${cls}" d="${d}"/>`;
  const cyl = (x, y, r, z, h, tone = "hi", steps = 28, bevel = 0) => S(k.cylinder(x, y, r, z, h, P, steps, bevel), { tone, crease: "lo" });

  // a round tube of constant width along a 3D polyline
  function tube(points, r, { tone = "mid", cls = "", cut = true } = {}) {
    const p = points.map(at), w = r * k.cameraOf(P).k, left = [], right = [];
    p.forEach((q, i) => {
      const a = p[Math.max(0, i - 1)], b = p[Math.min(p.length - 1, i + 1)];
      const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1;
      left.push([q[0] - (dy / l) * w, q[1] + (dx / l) * w]);
      right.push([q[0] + (dy / l) * w, q[1] - (dx / l) * w]);
    });
    const body = k.pathOf([...left, ...right.reverse()], true), [ex, ey] = p[p.length - 1];
    return `<g class="iso-solid nu-wire ${cls}"><path class="iso-top" d="${body}"/><path class="iso-line iso-edge" data-tone="${tone}" d="${body}"/>${cut ? `<circle class="nu-cut" cx="${ex.toFixed(1)}" cy="${ey.toFixed(1)}" r="${w.toFixed(2)}"/>` : ""}</g>`;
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
    const c = k.boxCorners({ x: x0, y: y0, w: x1 - x0, d: y1 - y0 }, z0, z1).map(at);
    items.push({ b: [x0, x1, y0, y1, z0, z1], svg, s: [Math.min(...c.map((p) => p[0])), Math.max(...c.map((p) => p[0])), Math.min(...c.map((p) => p[1])), Math.max(...c.map((p) => p[1]))] });
  }
  const putPlan = (p, z0, z1, svg) => put([p.x, p.x + p.w, p.y, p.y + p.d, z0, z1], svg);
  function ordered() {
    const e = 1e-6, n = items.length;
    const behind = (a, b) => a[1] <= b[0] + e || a[3] <= b[2] + e || a[5] <= b[4] + e;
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
    return out.join("");
  }
  return { wrap, slab, top, outline, hole, fill, cyl, tube, curve, put, putPlan, ordered, card, k, P, at, S, L, D, poly };
}

export const CSS = `<style>
.hwf-figure .nu-pcb .iso-top{fill:var(--anatomy-shade-3)}
.hwf-figure .nu-hole{fill:var(--anatomy-shade-0)}
.hwf-figure .nu-pad{fill:var(--anatomy-lo)}
.hwf-figure .nu-metal .iso-top{fill:color-mix(in srgb,var(--anatomy-top) 66%,var(--anatomy-hi))}
.hwf-figure .nu-metal .iso-shade[data-shade="3"],.hwf-figure .nu-metal .iso-shade[data-shade="2"]{fill:color-mix(in srgb,var(--anatomy-top) 88%,var(--anatomy-hi))}
.hwf-figure .nu-gold .iso-top{fill:var(--anatomy-mid)}
.hwf-figure .nu-dark .iso-top{fill:var(--anatomy-shade-2)}
.hwf-figure .nu-face .iso-top{fill:var(--anatomy-face)}
.hwf-figure .nu-wire .iso-top{fill:color-mix(in srgb,var(--anatomy-top) 80%,var(--anatomy-hi))}
.hwf-figure .nu-cut{fill:var(--anatomy-mid);stroke:var(--anatomy-hi);stroke-width:.6px}
.hwf-figure .nu-led .iso-top{fill:color-mix(in srgb,var(--anatomy-top) 35%,var(--anatomy-hi))}
.hwf-figure .nu-glow{fill:var(--anatomy-lit);opacity:.3;filter:blur(3px)}
.hwf-figure .nu-guide{fill:none;stroke:var(--anatomy-lo);stroke-width:.8px;stroke-dasharray:2 3}
.hwf-figure .hwf-card[data-on] .iso-top{fill:var(--anatomy-lit-top)}
.hwf-figure .hwf-card[data-on] .iso-shade[data-shade]{fill:var(--anatomy-lit-shade)}
.hwf-figure .hwf-card[data-on] .nu-metal .iso-top,.hwf-figure .hwf-card[data-on] .nu-wire .iso-top{fill:color-mix(in srgb,var(--anatomy-lit-top) 78%,var(--anatomy-lit))}
.hwf-figure .hwf-card[data-on] .nu-pcb .iso-top{fill:color-mix(in srgb,var(--anatomy-lit-top) 34%,var(--anatomy-shade-2))}
.hwf-figure .hwf-card[data-on] .nu-gold .iso-top,.hwf-figure .hwf-card[data-on] .nu-led .iso-top{fill:var(--anatomy-lit)}
</style>`;
