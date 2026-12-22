// Shared drawing helpers of the mouse page figures: the scene of the keyboard figures (solids, tapered
// blocks, tubes, painter's order), plus curved surfaces shaded in soft tones, round parts lying on the
// x axis, the desk's grain and the image the sensor sees of it, and the outer shape of the mouse.
// Not a figure: scripts/figures/build.mjs only runs the .mjs files of the folder above.
import { scene as base } from "../../keyboard/lib/common.mjs";

// ---------- the desk's grain: the same patch in every figure ----------
// a smooth pseudo-random relief, from 0 to 1, with a few long fibres; one unit is one pixel (30 µm)
const hash = (i, j) => { const s = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return s - Math.floor(s); };
const lerp = (a, b, t) => a + (b - a) * t, ease = (t) => t * t * (3 - 2 * t);
const value = (x, y) => { const i = Math.floor(x), j = Math.floor(y), u = ease(x - i), v = ease(y - j); return lerp(lerp(hash(i, j), hash(i + 1, j), u), lerp(hash(i, j + 1), hash(i + 1, j + 1), u), v); };
const FIBRES = [[2, 30, 0.35], [-4, 10, 0.9], [20, -4, 2.3], [31, 4, 1.9], [10, 22, -0.25]]; // through a point, at an angle
export function grain(x, y) {
  let h = 0.62 * value(x / 4.6, y / 4.6) + 0.2 * value(x / 2.3 + 9, y / 2.3 + 5);
  for (const [a, b, t] of FIBRES) { const d = Math.abs((x - a) * Math.sin(t) - (y - b) * Math.cos(t) + 1.2 * Math.sin((x + y) / 7)); if (d < 1.5) h += 0.3 * Math.sqrt(1 - (d / 1.5) ** 2); }
  return h;
}
// what a pixel sees: the slope of the relief, lit from the left (-x) at a grazing angle; 0 black, 1 white
export const seen = (x, y) => { const s = (grain(x + 0.7, y) - grain(x - 0.7, y)) / 1.4; return Math.min(1, Math.max(0, 0.42 + s * 2.1)); };

// ---------- the outer shape: length along y (front at -60, palm at +60), millimetres ----------
const halfWidth = (y) => { const t = Math.min(1, Math.abs(y / 60)); return 32 * (1 - t ** (y < 0 ? 5 : 3)) ** (1 / 2.6) * (1 - 0.09 * Math.exp(-(((y + 14) / 26) ** 2))); };
const height = (y) => { const t = Math.min(1, Math.abs(y / 60)), hump = y < 14 ? 19 + 20 * ease((y + 60) / 74) : 39 - 14 * ease((y - 14) / 46) ** 1.3; return hump * (1 - t ** (y < 0 ? 9 : 4.5)) ** (1 / 2.4); };
// a point of the shell: y, then a from 0 (right rim) to 1 (left rim)
export function shellAt(y, a, s = 1, [ox, oy, oz] = [0, 0, 0]) {
  const q = a * Math.PI, c = Math.cos(q), n = Math.sin(q);
  return [ox + s * halfWidth(y) * Math.sign(c) * Math.abs(c) ** 0.72, oy + s * y, oz + s * height(y) * Math.abs(n) ** 0.72];
}
// the outline of the base, as a ring
export const baseRing = (inset = 0, n = 34) => {
  const right = [], left = [];
  for (let i = 0; i <= n; i++) { const y = -60 * Math.cos((i / n) * Math.PI) * (1 - inset / 60), w = Math.max(0, halfWidth(y / (1 - inset / 60)) - inset); right.push([w, y]); left.unshift([-w, y]); }
  return [...right, ...left].filter((p, i, a) => i === 0 || Math.hypot(p[0] - a[i - 1][0], p[1] - a[i - 1][1]) > 0.05).filter((p, i, a) => i < a.length - 1 || Math.hypot(p[0] - a[0][0], p[1] - a[0][1]) > 0.05);
};

export function scene(J) {
  const K = base(J), { k, P, at, L, poly, range, wrap, area } = K;
  const [VX, VY] = k.towardViewer(P), e = (P.elevation * Math.PI) / 180;
  const V = [VX * Math.cos(e), VY * Math.cos(e), Math.sin(e)];
  // light from the upper left of the screen, a little in front
  const az = (P.azimuth * Math.PI) / 180, LX = [Math.sin(az), -Math.cos(az)];
  const raw = [-LX[0] * 0.55 + VX * 0.25, -LX[1] * 0.55 + VY * 0.25, 0.8], rl = Math.hypot(...raw), LIGHT = raw.map((v) => v / rl);
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const TONES = 12;
  const toneOf = (n) => Math.max(0, Math.min(TONES - 1, Math.floor(((dot(n, LIGHT) + 0.35) / 1.35) * TONES)));

  // a grid of points f(i, j), shaded facet by facet; one path per tone. `flip` turns the normals over.
  // `cull: false` keeps the back faces, painted far to near (an open or bumpy surface).
  function mesh(f, nu, nv, { flip = false, cull = true, cls = "", tone = null, sort = false } = {}) {
    const pts = range(nu + 1, (i) => range(nv + 1, (j) => f(i, j))), out = [], quads = [];
    for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) {
      const a = pts[i][j], b = pts[i + 1][j], c = pts[i + 1][j + 1], d = pts[i][j + 1];
      let n = cross([c[0] - a[0], c[1] - a[1], c[2] - a[2]], [d[0] - b[0], d[1] - b[1], d[2] - b[2]]);
      const l = Math.hypot(...n); if (l < 1e-9) continue;
      n = n.map((v) => (flip ? -v : v) / l);
      if (cull && dot(n, V) <= 0) continue;
      quads.push({ t: tone ? tone(i, j, n) : toneOf(n), d: poly([a, b, c, d], true), z: k.depthOf([(a[0] + c[0]) / 2, (a[1] + c[1]) / 2, (a[2] + c[2]) / 2], P) });
    }
    if (sort) { quads.sort((a, b) => a.z - b.z); let run = null; for (const q of quads) { if (run && run.t === q.t) run.d += q.d; else out.push((run = { ...q })); } }
    else for (let t = 0; t < TONES; t++) { const d = quads.filter((q) => q.t === t).map((q) => q.d).join(""); if (d) out.push({ t, d }); }
    return `<g class="ms ${cls}">${out.map((q) => `<path class="ms-t" data-t="${q.t}" d="${q.d}"/>`).join("")}</g>`;
  }
  // the same grid with smooth tone boundaries: tone after tone laid over the last, each cut along the
  // line where the light crosses its threshold. For large rounded surfaces.
  function smooth(f, nu, nv, { cls = "" } = {}) {
    const pts = range(nu + 1, (i) => range(nv + 1, (j) => f(i, j))), c = (i, n) => Math.max(0, Math.min(n, i));
    const nrm = range(nu + 1, (i) => range(nv + 1, (j) => {
      const g = (p, q) => pts[c(p, nu)][c(q, nv)], a = g(i - 1, j), b = g(i + 1, j), d = g(i, j - 1), e2 = g(i, j + 1);
      const n = cross([b[0] - a[0], b[1] - a[1], b[2] - a[2]], [e2[0] - d[0], e2[1] - d[1], e2[2] - d[2]]), l = Math.hypot(...n) || 1;
      return n.map((v) => v / l);
    }));
    const lit = nrm.map((r) => r.map((n) => ((dot(n, LIGHT) + 0.35) / 1.35) * TONES)), out = [];
    const front = (i, j) => { const a = pts[i][j], b = pts[i + 1][j], g = pts[i + 1][j + 1], d = pts[i][j + 1]; return dot(cross([g[0] - a[0], g[1] - a[1], g[2] - a[2]], [d[0] - b[0], d[1] - b[1], d[2] - b[2]]), V) > 0; };
    for (let t = 0; t < TONES; t++) {
      let d = "";
      for (let i = 0; i < nu; i++) {
        let run = -1;
        const end = (j) => { if (run >= 0) d += poly([...range(j - run + 1, (q) => pts[i][run + q]), ...range(j - run + 1, (q) => pts[i + 1][j - q])], true); run = -1; };
        for (let j = 0; j < nv; j++) {
          if (!front(i, j)) { end(j); continue; }
          const q = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]], v = q.map(([a, b]) => (t ? lit[a][b] - t : 1));
          if (v.every((x) => x >= 0)) { if (run < 0) run = j; continue; }
          end(j);
          if (v.every((x) => x < 0)) continue;
          const p = [];
          q.forEach(([a, b], m) => { const n = (m + 1) % 4, A = pts[a][b], B = pts[q[n][0]][q[n][1]]; if (v[m] >= 0) p.push(A); if ((v[m] >= 0) !== (v[n] >= 0)) { const s = v[m] / (v[m] - v[n]); p.push(A.map((x, w) => x + (B[w] - x) * s)); } });
          d += poly(p, true);
        }
        end(nv);
      }
      if (d) out.push(`<path class="ms-t" data-t="${t}" d="${d}"/>`);
    }
    return `<g class="ms ${cls}">${out.join("")}</g>`;
  }
  const hullOf = (pts) => k.pathOf(K.hull(pts.map(at)), true);
  const edge = (d, tone = "hi") => `<path class="iso-line iso-edge" data-tone="${tone}" d="${d}"/>`;

  // a round part lying on the x axis, from x0 to x1; its near end faces +x
  const ringX = (x, y, z, r, n = 40) => range(n, (i) => [x, y + r * Math.cos((i / n) * 2 * Math.PI), z + r * Math.sin((i / n) * 2 * Math.PI)]);
  function drum(x0, x1, y, z, r, { ribs = 0, face = "", tone = "hi", cls = "" } = {}) {
    const n = 48, side = mesh((i, j) => { const a = (i / n) * 2 * Math.PI; return [j ? x1 : x0, y + r * Math.cos(a), z + r * Math.sin(a)]; }, n, 1);
    const lines = ribs ? L(range(ribs, (i) => (i / ribs) * 2 * Math.PI).filter((a) => Math.cos(a) * V[1] + Math.sin(a) * V[2] > 0.06).map((a) => poly([[x0, y + r * Math.cos(a), z + r * Math.sin(a)], [x1, y + r * Math.cos(a), z + r * Math.sin(a)]])).join(""), { tone: "lo" }) : "";
    const end = poly(ringX(x1, y, z, r), true);
    return `<g class="iso-solid ${cls}">${side}${lines}<path class="iso-shade" data-shade="2" d="${end}"/>${face}${edge(end, "mid")}${edge(hullOf([...ringX(x0, y, z, r), ...ringX(x1, y, z, r)]), tone)}</g>`;
  }

  // ---------- the closed shell ----------
  const RIM = 0; // z of the rim, in shell units
  function shell(o = [0, 0, 0], s = 1, { wheel = true, rim = "hi", nu = 60, nv = 34, id = "sh" } = {}) {
    const q = (y, a) => shellAt(y, a, s, o), Y = (i) => -60 * Math.cos((i / nu) * Math.PI);
    const out = [smooth((i, j) => q(Y(i), j / nv), nu, nv, { cls: "ms-shell" })];
    // silhouette: hull of every point (the shell is convex enough)
    const all = []; for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) all.push(q(Y(i), j / nv));
    // seams, only where the surface faces the viewer
    const facing = (y, a) => { const h = 0.004, b = q(y + 0.3, a), c = q(y - 0.3, a), d = q(y, Math.min(1, a + h)), f = q(y, Math.max(0, a - h)); const n = cross([d[0] - f[0], d[1] - f[1], d[2] - f[2]], [b[0] - c[0], b[1] - c[1], b[2] - c[2]]); return dot(n, V) / (Math.hypot(...n) || 1); };
    const sgn = facing(0, 0.5) > 0 ? 1 : -1;
    const seam = (list, tone, cls = "") => { const runs = [[]]; for (const [y, a] of list) { if (facing(y, a) * sgn > 0.03) runs[runs.length - 1].push(q(y, a)); else if (runs[runs.length - 1].length) runs.push([]); } const d = runs.filter((r) => r.length > 1).map((r) => poly(r)).join(""); return d ? `<path class="iso-line ${cls}" data-tone="${tone}" d="${d}"/>` : ""; };
    const line = (y0, a0, y1, a1, n = 40) => range(n + 1, (i) => [lerp(y0, y1, i / n), lerp(a0, a1, i / n)]);
    // the slot of the wheel, on the ridge
    const slot = [...line(-48, 0.455, -48, 0.545, 6), ...line(-48, 0.545, -19, 0.545, 14), ...line(-19, 0.545, -19, 0.455, 6), ...line(-19, 0.455, -48, 0.455, 14)].map(([y, a]) => q(y, a));
    const parts = [
      seam(line(-59.5, 0.5, -47, 0.5), "hi", "ms-seam"), seam(line(-19, 0.5, 2, 0.5), "hi", "ms-seam"),
      seam([...line(-58, 0.155, 2, 0.2), ...line(2, 0.2, 2, 0.8, 60), ...line(2, 0.8, -58, 0.845)], "hi", "ms-seam"),
      area("hole", poly(slot, true)), edge(poly(slot, true), "hi"),
    ];
    const w = wheel ? drum(o[0] - 3.6 * s, o[0] + 3.6 * s, o[1] - 33 * s, o[2] + (height(-33) - 7.5) * s, 11.6 * s, { ribs: 34, cls: "kb-dark" }) : "";
    const clip = wheel ? `<clipPath id="ms-${id}"><path d="${hullOf([...slot, ...slot.map(([x, y, z]) => [x, y, z + 9 * s])])}"/></clipPath><g clip-path="url(#ms-${id})">${w}</g>` : "";
    return `<g class="iso-solid">${out.join("")}${parts.join("")}${clip}${edge(hullOf(all), rim)}</g>`;
  }

  // ---------- pictures of the desk ----------
  const LEVELS = 7;
  // the image on a horizontal plate: n × n pixels of size s from [x, y] at height z, shifted by dx pixels
  function picture([x, y], n, s, z, { dx = 0, x0 = 0, y0 = 0, gain = 1, lift = 0, cls = "" } = {}) {
    const lists = range(LEVELS, () => []);
    // pixels of the same tone that touch along a row are drawn as one bar
    const tone = (i, j) => Math.min(LEVELS - 1, Math.floor(Math.min(1, Math.max(0, seen(i + x0 + dx, j + y0) * gain + lift)) * LEVELS));
    for (let j = 0; j < n; j++) for (let i = 0, e; i < n; i = e) {
      const v = tone(i, j);
      for (e = i + 1; e < n && tone(e, j) === v; ) e++;
      lists[v].push(poly([[x + i * s, y + j * s, z], [x + e * s, y + j * s, z], [x + e * s, y + (j + 1) * s, z], [x + i * s, y + (j + 1) * s, z]], true));
    }
    return `<g class="${cls}">${lists.map((d, t) => (d.length ? `<path class="ms-px" data-t="${t}" d="${d.join("")}"/>` : "")).join("")}</g>`;
  }
  // the relief itself, lit from the left: a block of desk with a bumpy top
  function relief([x, y], n, s, z, h, { step = 1, floor = 0, cls = "", x0 = 0, y0 = 0, base: zb = z - 4 } = {}) {
    const m = Math.round(n / step), top = (i, j) => [x + i * step * s, y + j * step * s, z + floor + h * grain(x0 + i * step, y0 + j * step)];
    const skirt = [[...range(m + 1, (i) => top(i, m)), [x + n * s, y + n * s, zb], [x, y + n * s, zb]], [...range(m + 1, (j) => top(m, j)), [x + n * s, y + n * s, zb], [x + n * s, y, zb]]];
    const surf = mesh(top, m, m, { sort: true, cull: false, flip: false, tone: (i, j) => Math.min(TONES - 1, Math.floor((0.24 + 0.76 * seen(x0 + (i + 0.5) * step, y0 + (j + 0.5) * step)) * TONES)) });
    return `<g class="iso-solid ${cls}">${surf}<path class="iso-shade" data-shade="3" d="${poly(skirt[0], true)}"/><path class="iso-shade" data-shade="1" d="${poly(skirt[1], true)}"/>${edge(poly(skirt[0], true) + poly(skirt[1], true))}${edge(poly([...range(m + 1, (i) => top(m - i, 0)), ...range(m + 1, (j) => top(0, j))]), "mid")}</g>`;
  }

  const ramp = (a, b, n) => range(n, (i) => Math.round((i / (n - 1)) * 100)).map((p) => `color-mix(in srgb,var(${b}) ${p}%,var(${a}))`);
  const css = (sel, list, prop = "fill") => list.map((c, i) => `${sel}[data-t="${i}"]{fill:${c};stroke:${c}}`).join("\n");
  const CSS = `${K.CSS}
.hwf-figure .ms-t{stroke-width:.5px;stroke-linejoin:round;transition:fill .45s,stroke .45s}
${css(".hwf-figure .ms-t", [...ramp("--anatomy-shade-1", "--anatomy-top", 6), ...[92, 84, 76, 68, 60, 52].map((p) => `color-mix(in srgb,var(--anatomy-top) ${p}%,var(--anatomy-hi))`)])}
${css(".hwf-figure .hwf-card[data-on] .ms-t", [...ramp("--anatomy-lit-shade", "--anatomy-lit-top", 7), ...[93, 85, 77, 69, 60].map((p) => `color-mix(in srgb,var(--anatomy-lit-top) ${p}%,var(--anatomy-lit))`)])}
.hwf-figure .ms-px{stroke-width:.25px}
${css(".hwf-figure .ms-px", ramp("--anatomy-shade-0", "--anatomy-hi", 7))}
${css(".hwf-figure .hwf-card[data-on] .ms-px", ramp("--anatomy-shade-0", "--anatomy-lit", 7))}
.hwf-figure .ms-seam{stroke-width:1.1px}
`;
  return { ...K, V, dot, mesh, smooth, hullOf, edge, ringX, drum, shell, picture, relief, CSS, TONES };
}
