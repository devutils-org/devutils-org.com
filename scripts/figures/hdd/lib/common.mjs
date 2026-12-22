// Drawing helpers shared by the five figures of the hard drive page: solids with a material, rings and arcs
// (platters, tracks, magnets), flat shapes on the visible planes, tubes, and the time ruler of the read.
// No figure of its own: build.mjs only runs the .mjs files of the folder above.
export const range = (n) => Array.from({ length: n }, (_, i) => i);
export const rad = (d) => (d * Math.PI) / 180;

export function kitOf(J) {
  const { k, P, at, S, L, poly, card } = J;
  const mat = (m, svg) => (m ? `<g class="m-${m}">${svg}</g>` : svg);
  const box = (x0, y0, z0, x1, y1, z1, { m, tone = "mid", crease = "lo", r = 0, bevel = 0, inner = "" } = {}) =>
    mat(m, S(k.slabOf({ x: x0, y: y0, w: x1 - x0, d: y1 - y0, r }, z0, z1 - z0, P, r > 0.4 ? 5 : 1, bevel), { tone, crease, inner }));
  const cyl = (cx, cy, r, z0, z1, { m, tone = "mid", crease = "lo", steps = 32, bevel = 0, inner = "" } = {}) =>
    mat(m, S(k.cylinder(cx, cy, r, z0, z1 - z0, P, steps, bevel), { tone, crease, inner }));
  // any floor outline pulled up; convex unless told otherwise
  const prism = (ring, z0, z1, { m, tone = "mid", crease = "lo", convex = false, bevel = 0, inner = "" } = {}) =>
    mat(m, S(k.extrude(ring, z0, z1 - z0, P, { convex, bevel }), { tone, crease, inner }));
  const pol = (cx, cy, r, a) => [cx + r * Math.cos(a), cy + r * Math.sin(a)];
  const arcPts = (cx, cy, r, a0, a1, n = 24) => range(n + 1).map((i) => pol(cx, cy, r, a0 + ((a1 - a0) * i) / n));
  const sectorRing = (cx, cy, r0, r1, a0, a1, n = 24) => [...arcPts(cx, cy, r1, a0, a1, n), ...arcPts(cx, cy, r0, a1, a0, n)];
  const top = (pts, z, closed = true) => poly(pts.map(([x, y]) => [x, y, z]), closed);
  const arc = (cx, cy, r, z, a0 = 0, a1 = 2 * Math.PI, n = 64) => top(arcPts(cx, cy, r, a0, a1, n), z, false);
  const cell = (cx, cy, r0, r1, a0, a1, z, n = 6) => top(sectorRing(cx, cy, r0, r1, a0, a1, n), z);
  const onX = (X, y0, y1, z0, z1) => poly([[X, y0, z0], [X, y1, z0], [X, y1, z1], [X, y0, z1]], true);
  const onY = (Y, x0, x1, z0, z1) => poly([[x0, Y, z0], [x1, Y, z0], [x1, Y, z1], [x0, Y, z1]], true);
  const onZ = (Z, x0, x1, y0, y1) => poly([[x0, y0, Z], [x1, y0, Z], [x1, y1, Z], [x0, y1, Z]], true);
  const xz = (Y, pts, closed = true) => poly(pts.map(([x, z]) => [x, Y, z]), closed);
  const fill = (c, d, extra = "") => `<path class="f-${c}" d="${d}"${extra}/>`;
  const both = (c, d, tone = "mid") => fill(c, d) + L(d, { tone });
  const line = (pts, tone = "lo") => L(poly(pts), { tone });
  const ring = (cx, cy, r, z, n = 28) => k.ring(cx, cy, r, z, P, n);
  const dots = (pts, r, c = "dot") => `<g class="d-${c}">${pts.map((p) => { const [x, y] = at(p); return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${p[3] ?? r}"/>`; }).join("")}</g>`;
  const screw = (x, y, z, r = 1.5, m = "bright") => cyl(x, y, r, z, z + 0.4, { m, tone: "mid", steps: 18 }) + fill("dark", ring(x, y, r * 0.45, z + 0.4, 6));
  const smooth = (pts, n = 10) => {
    const out = [], g = (i) => pts[Math.max(0, Math.min(pts.length - 1, i))];
    for (let i = 0; i < pts.length - 1; i++) for (let s = 0; s < n; s++) {
      const t = s / n, a = g(i - 1), b = g(i), c = g(i + 1), d = g(i + 2);
      out.push([0, 1, 2].map((q) => 0.5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t * t + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t * t * t)));
    }
    return [...out, pts[pts.length - 1]];
  };
  // a round flexible tube, w in drawing units
  const tube = (pts, w, m = "wire", curved = true) => {
    const d = poly(curved ? smooth(pts) : pts);
    return `<g class="tube t-${m}"><path class="t-edge" d="${d}" style="stroke-width:${w + 1.2}"/><path class="t-body" d="${d}" style="stroke-width:${w}"/><path class="t-shine" d="${d}" style="stroke-width:${(w * 0.28).toFixed(2)}" transform="translate(${(-w * 0.14).toFixed(2)} ${(-w * 0.16).toFixed(2)})"/></g>`;
  };
  // a flat ribbon between two edges
  const ribbon = (a, b, c = "gold", tone = "mid") => { const A = smooth(a), B = smooth(b); return both(c, poly([...A, ...B.reverse()], true), tone); };
  // a profile in the (x, z) plane, pulled along y from y0 to y1; f is the material of the face that looks at the viewer
  const [VX] = k.towardViewer(P), EL = rad(P.elevation);
  const extY = (pts, y0, y1, { m, tone = "hi", crease = "mid", f = "" } = {}) => {
    let a2 = 0;
    pts.forEach(([x, z], i) => { const [u, w] = pts[(i + 1) % pts.length]; a2 += x * w - z * u; });
    const sg = a2 > 0 ? 1 : -1, side = [];
    pts.forEach(([x, z], i) => {
      const [u, w] = pts[(i + 1) % pts.length], l = Math.hypot(u - x, w - z) || 1, nx = (sg * (w - z)) / l, nz = (-sg * (u - x)) / l;
      if (nx * VX * Math.cos(EL) + nz * Math.sin(EL) <= 1e-6) return;
      const d = poly([[x, y0, z], [u, y0, w], [u, y1, w], [x, y1, z]], true);
      side.push(`<path class="${nz > 0.6 ? "iso-top" : "iso-shade"}"${nz > 0.6 ? "" : ` data-shade="${nz > 0.2 ? 3 : 1}"`} d="${d}"/><path class="iso-line iso-crease" data-tone="${crease}" d="${d}"/>`);
    });
    const face = poly(pts.map(([x, z]) => [x, y1, z]), true);
    return mat(m, `<g class="iso-solid">${side.join("")}<path class="${f ? `f-${f}` : "iso-shade"}"${f ? "" : ' data-shade="3"'} d="${face}"/><path class="iso-line iso-edge" data-tone="${tone}" d="${face}"/></g>`);
  };
  // a chip in its black package
  const chip = (x, y, w, d, z, h = 1.2, over = "") => box(x, y, z, x + w, y + d, z + h, { m: "chip", tone: "mid", crease: "mid", r: 0.3 }) + fill("mid", ring(x + w * 0.12, y + d * 0.14, Math.min(w, d) * 0.045, z + h, 12)) + over;
  // items { b: [x0,y0,z0,x1,y1,z1], svg } drawn back to front by separating planes
  const paint = (items) => {
    const left = items.map((it) => ({ ...it, key: k.depthOf([(it.b[0] + it.b[3]) / 2, (it.b[1] + it.b[4]) / 2, (it.b[2] + it.b[5]) / 2], P) }));
    const e = 1e-6, out = [], behind = (a, b) => a[3] <= b[0] + e || a[4] <= b[1] + e || a[5] <= b[2] + e;
    while (left.length) {
      const free = left.filter((a) => left.every((b) => a === b || behind(a.b, b.b) || !behind(b.b, a.b)));
      const pick = (free.length ? free : left).reduce((m, i) => (i.key < m.key ? i : m));
      out.push(pick.svg);
      left.splice(left.indexOf(pick), 1);
    }
    return out.join("");
  };
  // the read as a ruler: one block per delay, as long as the delay (seek 8, rotation 4.17, the rest almost nothing)
  const ruler = (x, y, z, len, d = 5, h = 3, ids = {}) => {
    const u = len / 12.317, out = [box(x - 2, y - 1.6, z, x + len + 2, y + d + 1.6, z + 1.4, { m: "metal", tone: "hi", r: 1 })];
    let a = x;
    for (const [id, t, m] of [["command", 0.1, "deep"], ["seek", 8, "bright"], ["rotation", 4.17, "mid"], ["return", 0.047, "deep"]]) {
      const w = t * u, svg = box(a, y, z + 1.4, a + w, y + d, z + 1.4 + h, { m, tone: "hi", crease: "hi" });
      out.push(ids[id] ? card(ids[id], svg) : svg);
      a += w;
    }
    // one tick per millisecond, on the lip in front of the blocks
    out.push(L(range(13).map((i) => poly([[x + i * u, y + d + 1.6, z + 1.4], [x + i * u, y + d + (i % 4 ? 0.7 : 0.1), z + 1.4]])).join(""), { tone: "hi" }));
    return out.join("");
  };
  return { mat, box, cyl, extY, prism, pol, arcPts, sectorRing, top, arc, cell, onX, onY, onZ, xz, fill, both, line, ring, dots, screw, smooth, tube, ribbon, chip, paint, ruler, L, card };
}

const T = (m, c) => `.hd .m-${m}{--t:${c}}`;
const mix = (a, b, p) => `color-mix(in srgb,var(--anatomy-${a}),var(--anatomy-${b}) ${p}%)`;
export const CSS = `<style>
.hd{--t:var(--anatomy-top)}
.hd .iso-top{fill:var(--t)}
.hd .iso-shade[data-shade="3"]{fill:color-mix(in srgb,var(--t),var(--anatomy-shade-0) 20%)}
.hd .iso-shade[data-shade="2"]{fill:color-mix(in srgb,var(--t),var(--anatomy-shade-0) 32%)}
.hd .iso-shade[data-shade="1"]{fill:color-mix(in srgb,var(--t),var(--anatomy-shade-0) 46%)}
.hd .iso-shade[data-shade="0"]{fill:color-mix(in srgb,var(--t),var(--anatomy-shade-0) 58%)}
${T("pcb", "color-mix(in srgb,var(--anatomy-shade-3),#2f6a55 46%)")}
${T("cast", mix("top", "faint", 62))}
${T("mid", mix("faint", "lo", 25))}
${T("metal", mix("faint", "lo", 60))}
${T("bright", mix("lo", "mid", 55))}
${T("mirror", mix("lo", "mid", 30))}
${T("white", mix("mid", "hi", 45))}
${T("chip", "var(--anatomy-shade-1)")}
${T("deep", "var(--anatomy-shade-0)")}
${T("copper", "color-mix(in srgb,var(--anatomy-lo),#c98a5e 55%)")}
${T("gold", "color-mix(in srgb,var(--anatomy-lo),#d9b56c 55%)")}
${T("magnet", mix("lo", "faint", 40))}
.hd .f-deep{fill:var(--anatomy-shade-0)}.hd .f-dark{fill:var(--anatomy-shade-1)}.hd .f-floor{fill:var(--anatomy-shade-3)}.hd .f-wall{fill:var(--anatomy-top)}.hd .f-mid{fill:var(--anatomy-faint)}.hd .f-lo{fill:var(--anatomy-lo)}.hd .f-hi{fill:var(--anatomy-mid)}.hd .f-white{fill:var(--anatomy-hi)}
.hd .f-metal{fill:${mix("faint", "lo", 60)}}.hd .f-mirror{fill:${mix("lo", "mid", 30)}}.hd .f-mirror2{fill:${mix("lo", "mid", 8)}}.hd .f-mirror3{fill:${mix("lo", "mid", 52)}}
.hd .f-gold{fill:color-mix(in srgb,var(--anatomy-lo),#d9b56c 60%)}.hd .f-copper{fill:color-mix(in srgb,var(--anatomy-lo),#c98a5e 62%)}
.hd .f-cut{fill:${mix("mid", "hi", 20)}}
.hd .f-sheen{fill:var(--anatomy-hi);opacity:.16;pointer-events:none}
.hd .d-dot circle{fill:var(--anatomy-hi);opacity:.85}.hd .d-mid circle{fill:var(--anatomy-mid)}.hd .d-lo circle{fill:var(--anatomy-lo)}.hd .d-gas circle{fill:var(--anatomy-hi);opacity:.6}
.hd .f-deep,.hd .f-dark,.hd .f-floor,.hd .f-wall,.hd .f-mid,.hd .f-lo,.hd .f-hi,.hd .f-white,.hd .f-metal,.hd .f-mirror,.hd .f-gold,.hd .f-copper,.hd .f-cut,.hd .d-gas circle{transition:fill .45s,opacity .45s}
.hd .tube path{fill:none;vector-effect:none;stroke-linecap:round;stroke-linejoin:round;transition:stroke .45s}
.hd .t-edge{stroke:var(--anatomy-shade-0)}.hd .t-body{stroke:var(--anatomy-lo)}.hd .t-shine{stroke:var(--anatomy-hi)}
.hd .t-cable .t-body{stroke:var(--anatomy-faint)}.hd .t-cable .t-edge{stroke:var(--anatomy-mid)}.hd .t-cable .t-shine{stroke:var(--anatomy-lo)}
.hd .t-copper .t-body{stroke:color-mix(in srgb,var(--anatomy-lo),#c98a5e 62%)}
.hd .hwf-card[data-on] .iso-top{fill:color-mix(in srgb,var(--anatomy-lit-top),var(--t) 22%)}
.hd .hwf-card[data-on] .iso-shade[data-shade="3"],.hd .hwf-card[data-on] .iso-shade[data-shade="2"]{fill:color-mix(in srgb,var(--anatomy-lit-shade),var(--anatomy-lit-top) 42%)}
.hd .hwf-card[data-on] .iso-shade[data-shade="1"],.hd .hwf-card[data-on] .iso-shade[data-shade="0"]{fill:var(--anatomy-lit-shade)}
.hd .hwf-card[data-on] .m-white .iso-top,.hd .hwf-card[data-on] .m-bright .iso-top,.hd .hwf-card[data-on] .m-gold .iso-top,.hd .hwf-card[data-on] .m-copper .iso-top{fill:color-mix(in srgb,var(--anatomy-lit-top),var(--anatomy-lit) 42%)}
.hd .hwf-card[data-on] .iso-line[data-tone="lo"]{stroke:color-mix(in srgb,var(--anatomy-lit-top),var(--anatomy-lit) 45%)}
.hd .hwf-card[data-on] .iso-line[data-tone="faint"]{stroke:color-mix(in srgb,var(--anatomy-lit-top),var(--anatomy-lit) 22%)}
.hd .hwf-card[data-on] .iso-line[data-tone="mid"]:not(.iso-edge){stroke:var(--anatomy-lit)}
.hd .hwf-card[data-on] .f-mid,.hd .hwf-card[data-on] .f-lo,.hd .hwf-card[data-on] .f-metal,.hd .hwf-card[data-on] .f-mirror,.hd .hwf-card[data-on] .f-wall{fill:color-mix(in srgb,var(--anatomy-lit-top),var(--anatomy-lit) 14%)}
.hd .hwf-card[data-on] .f-hi,.hd .hwf-card[data-on] .f-gold,.hd .hwf-card[data-on] .f-copper,.hd .hwf-card[data-on] .f-cut,.hd .hwf-card[data-on] .f-white{fill:color-mix(in srgb,var(--anatomy-lit-top),var(--anatomy-lit) 62%)}
.hd .hwf-card[data-on] .f-floor,.hd .hwf-card[data-on] .f-dark{fill:var(--anatomy-lit-shade)}
.hd .hwf-card[data-on] .t-body{stroke:color-mix(in srgb,var(--anatomy-lit-top),var(--anatomy-lit) 40%)}.hd .hwf-card[data-on] .t-shine{stroke:var(--anatomy-lit)}
.hd .hwf-card[data-on] .d-dot circle,.hd .hwf-card[data-on] .d-mid circle,.hd .hwf-card[data-on] .d-gas circle,.hd .hwf-card[data-on] .d-lo circle{fill:var(--anatomy-lit);opacity:1}
</style>`;
