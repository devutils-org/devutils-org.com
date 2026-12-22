// Drawing helpers shared by the five figures of the security chip page: boxes with a material,
// flat shapes on the three visible planes, tubes, painter's order. No figure of its own.
export const range = (n) => Array.from({ length: n }, (_, i) => i);
export const spread = (n, a, b) => range(n).map((i) => (n > 1 ? a + (i * (b - a)) / (n - 1) : (a + b) / 2));

export function kitOf(J) {
  const { k, P, at, S, L, poly, card } = J;
  const mat = (m, svg) => (m ? `<g class="m-${m}">${svg}</g>` : svg);
  // a box given by its two corners; m = material
  const box = (x0, y0, z0, x1, y1, z1, { m, tone = "mid", crease = "lo", r = 0, bevel = 0, inner = "" } = {}) =>
    mat(m, S(k.slabOf({ x: x0, y: y0, w: x1 - x0, d: y1 - y0, r }, z0, z1 - z0, P, r > 0.4 ? 4 : 1, bevel), { tone, crease, inner }));
  const cyl = (cx, cy, r, z0, z1, { m, tone = "mid", crease = "lo", inner = "", steps = 24 } = {}) =>
    mat(m, S(k.cylinder(cx, cy, r, z0, z1 - z0, P, steps), { tone, crease, inner }));
  const onX = (X, y0, y1, z0, z1) => poly([[X, y0, z0], [X, y1, z0], [X, y1, z1], [X, y0, z1]], true);
  const onY = (Y, x0, x1, z0, z1) => poly([[x0, Y, z0], [x1, Y, z0], [x1, Y, z1], [x0, Y, z1]], true);
  const onZ = (Z, x0, x1, y0, y1) => poly([[x0, y0, Z], [x1, y0, Z], [x1, y1, Z], [x0, y1, Z]], true);
  const fill = (c, d, extra = "") => `<path class="f-${c}" d="${d}"${extra}/>`;
  const seg = (...pts) => poly(pts);
  const ring = (cx, cy, r, z, n = 24) => k.ring(cx, cy, r, z, P, n);
  const dots = (pts, r, c = "dot") => `<g class="d-${c}">${pts.map((p) => { const [x, y] = at(p); return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r}"/>`; }).join("")}</g>`;
  // a round flexible tube along smoothed points, w in drawing units
  const smooth = (pts, n = 10) => {
    const out = [];
    const g = (i) => pts[Math.max(0, Math.min(pts.length - 1, i))];
    for (let i = 0; i < pts.length - 1; i++) for (let s = 0; s < n; s++) {
      const t = s / n, a = g(i - 1), b = g(i), c = g(i + 1), d = g(i + 2);
      out.push([0, 1, 2].map((q) => 0.5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t * t + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t * t * t)));
    }
    return [...out, pts[pts.length - 1]];
  };
  const tube = (pts, w, m = "hose") => {
    const d = poly(smooth(pts));
    return `<g class="tube t-${m}"><path class="t-edge" d="${d}" style="stroke-width:${w + 1.1}"/><path class="t-body" d="${d}" style="stroke-width:${w}"/><path class="t-shine" d="${d}" style="stroke-width:${(w * 0.28).toFixed(2)}" transform="translate(${(-w * 0.14).toFixed(2)} ${(-w * 0.16).toFixed(2)})"/></g>`;
  };
  // items { b: [x0,y0,z0,x1,y1,z1], svg } drawn back to front by separating planes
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
  // the same box as an item for paint()
  const item = (b, o = {}, ids, over = "") => ({ b, svg: ids ? card(ids, box(...b, o) + over) : box(...b, o) + over });
  return { mat, box, cyl, onX, onY, onZ, fill, seg, ring, dots, tube, smooth, paint, item, L, card };
}

// single-stroke hexadecimal digits on a 4 × 6 grid, y down
export const DIGITS = {
  0: [[1, 0, 3, 0, 4, 1, 4, 5, 3, 6, 1, 6, 0, 5, 0, 1, 1, 0]], 1: [[1, 1.2, 2.4, 0, 2.4, 6]], 2: [[0, 1, 1, 0, 3, 0, 4, 1, 4, 2.2, 0, 6, 4, 6]], 3: [[0, 0, 4, 0, 2, 2.4, 3.2, 2.6, 4, 3.6, 4, 5, 3, 6, 1, 6, 0, 5]],
  4: [[3, 6, 3, 0, 0, 4, 4, 4]], 5: [[4, 0, 0, 0, 0, 2.6, 3, 2.6, 4, 3.6, 4, 5, 3, 6, 0, 6]], 6: [[3.6, 0, 1, 0.4, 0, 2.4, 0, 5, 1, 6, 3, 6, 4, 5, 4, 3.8, 3, 2.9, 0, 3.4]], 7: [[0, 0, 4, 0, 1.4, 6]],
  8: [[1, 2.9, 0.3, 2, 0.3, 0.8, 1.2, 0, 2.8, 0, 3.7, 0.8, 3.7, 2, 3, 2.9, 1, 2.9, 0, 3.9, 0, 5, 1, 6, 3, 6, 4, 5, 4, 3.9, 3, 2.9]], 9: [[0.4, 6, 3, 5.6, 4, 3.6, 4, 1, 3, 0, 1, 0, 0, 1, 0, 2.2, 1, 3.1, 4, 2.6]],
  A: [[0, 6, 2, 0, 4, 6], [0.7, 4, 3.3, 4]], B: [[0, 0, 0, 6, 3, 6, 4, 5, 4, 4, 3, 3, 0, 3], [3, 3, 3.7, 2, 3.7, 1, 3, 0, 0, 0]], C: [[4, 1, 3, 0, 1, 0, 0, 1, 0, 5, 1, 6, 3, 6, 4, 5]], D: [[0, 0, 0, 6, 2.6, 6, 4, 4.6, 4, 1.4, 2.6, 0, 0, 0]],
  E: [[4, 0, 0, 0, 0, 6, 4, 6], [0, 3, 3, 3]], F: [[4, 0, 0, 0, 0, 6], [0, 3, 3, 3]],
};
// place maps a point (u, v) of the grid to a 3D point
export const digit = (poly, c, place) => DIGITS[c].map((f) => poly(range(f.length / 2).map((i) => place(f[i * 2], f[i * 2 + 1])))).join("");

const T = (m, c) => `.nf .m-${m}{--t:${c}}`;
const mix = (a, b, p) => `color-mix(in srgb,var(--anatomy-${a}),var(--anatomy-${b}) ${p}%)`;
export const CSS = `<style>
.nf{--t:var(--anatomy-top)}
.nf .iso-top{fill:var(--t)}
.nf .iso-shade[data-shade="3"]{fill:color-mix(in srgb,var(--t),var(--anatomy-shade-0) 22%)}
.nf .iso-shade[data-shade="2"]{fill:color-mix(in srgb,var(--t),var(--anatomy-shade-0) 34%)}
.nf .iso-shade[data-shade="1"]{fill:color-mix(in srgb,var(--t),var(--anatomy-shade-0) 52%)}
.nf .iso-shade[data-shade="0"]{fill:color-mix(in srgb,var(--t),var(--anatomy-shade-0) 64%)}
${T("pcb", "color-mix(in srgb,var(--anatomy-shade-3),#2f6a55 20%)")}
${T("sub", "color-mix(in srgb,var(--anatomy-top),#2f6a55 20%)")}
${T("metal", mix("faint", "lo", 45))}
${T("bright", mix("lo", "mid", 40))}
${T("dark", "color-mix(in srgb,var(--anatomy-shade-2),var(--anatomy-top) 30%)")}
${T("deep", "var(--anatomy-shade-0)")}
${T("si", mix("faint", "lo", 6))}
${T("si2", mix("faint", "lo", 30))}
${T("copper", "color-mix(in srgb,var(--anatomy-faint),#c98a5e 42%)")}
${T("gold", "color-mix(in srgb,var(--anatomy-faint),#d9b56c 50%)")}
${T("mem", "color-mix(in srgb,var(--anatomy-top),#6c74b8 26%)")}
.nf .f-deep{fill:var(--anatomy-shade-0)}.nf .f-dark{fill:var(--anatomy-shade-1)}.nf .f-mid{fill:var(--anatomy-faint)}.nf .f-lo{fill:var(--anatomy-lo)}.nf .f-hi{fill:var(--anatomy-mid)}
.nf .f-gold{fill:color-mix(in srgb,var(--anatomy-faint),#d9b56c 62%)}.nf .f-copper{fill:color-mix(in srgb,var(--anatomy-faint),#c98a5e 58%)}
.nf .f-flash{fill:var(--anatomy-lit);opacity:0;pointer-events:none}
.nf .d-dot circle{fill:var(--anatomy-hi);opacity:.8}.nf .d-mid circle{fill:var(--anatomy-mid)}.nf .d-lo circle{fill:var(--anatomy-lo)}
.nf .d-gold circle{fill:color-mix(in srgb,var(--anatomy-mid),#d9b56c 70%)}
.nf .tube path{fill:none;vector-effect:none;stroke-linecap:round;stroke-linejoin:round;transition:stroke .45s}
.nf .t-edge{stroke:var(--anatomy-mid)}.nf .t-body{stroke:var(--anatomy-faint)}.nf .t-shine{stroke:var(--anatomy-lo)}
.nf .t-cable .t-body{stroke:var(--anatomy-shade-2)}.nf .t-cable .t-shine{stroke:var(--anatomy-faint)}
.nf .hwf-card[data-on]{--lt:color-mix(in srgb,var(--anatomy-lit-top),var(--t) 18%)}
.nf .hwf-card[data-on] .iso-top{fill:color-mix(in srgb,var(--anatomy-lit-top),var(--t) 18%)}
.nf .hwf-card[data-on] .iso-shade[data-shade="3"],.nf .hwf-card[data-on] .iso-shade[data-shade="2"]{fill:color-mix(in srgb,var(--anatomy-lit-shade),var(--anatomy-lit-top) 35%)}
.nf .hwf-card[data-on] .iso-shade[data-shade="1"],.nf .hwf-card[data-on] .iso-shade[data-shade="0"]{fill:var(--anatomy-lit-shade)}
.nf .hwf-card[data-on] .iso-line[data-tone="lo"]{stroke:color-mix(in srgb,var(--anatomy-lit-top),var(--anatomy-lit) 45%)}
.nf .hwf-card[data-on] .iso-line[data-tone="mid"]:not(.iso-edge){stroke:var(--anatomy-lit)}
.nf .hwf-card[data-on] .f-mid,.nf .hwf-card[data-on] .f-lo{fill:color-mix(in srgb,var(--anatomy-lit-top),var(--anatomy-lit) 18%)}
.nf .hwf-card[data-on] .f-hi,.nf .hwf-card[data-on] .f-gold,.nf .hwf-card[data-on] .f-copper{fill:color-mix(in srgb,var(--anatomy-lit-top),var(--anatomy-lit) 55%)}
.nf .hwf-card[data-on] .t-body{stroke:var(--anatomy-lit-top)}.nf .hwf-card[data-on] .t-edge{stroke:var(--anatomy-lit)}.nf .hwf-card[data-on] .t-shine{stroke:color-mix(in srgb,var(--anatomy-lit-top),var(--anatomy-lit) 45%)}
.nf .hwf-card[data-on] .d-dot circle,.nf .hwf-card[data-on] .d-gold circle,.nf .hwf-card[data-on] .d-mid circle{fill:var(--anatomy-lit);opacity:1}
</style>`;
