// Small drawing helpers shared by the five figures of the display page. Not a figure: it
// lives in parts/ so that build.mjs does not run it.
// Camera of the kit: x goes right and down, y goes left and down, z goes up; the +x, +y and
// +z faces of a box are the visible ones.
export function tools(J) {
  const { k, P, at, S, L, D, poly } = J;
  const box = (x0, y0, z0, x1, y1, z1) => ({ x0, y0, z0, x1, y1, z1 });
  const slab = (b, tone = "mid", { crease = "lo", r = 0, bevel = 0, inner = "", halo = false, steps = r > 0.6 ? 5 : 1 } = {}) =>
    S(k.slabOf({ x: b.x0, y: b.y0, w: b.x1 - b.x0, d: b.y1 - b.y0, r }, b.z0, b.z1 - b.z0, P, steps, bevel), { tone, crease, inner, halo });
  const X = (x, y0, y1, z0, z1) => poly([[x, y0, z0], [x, y1, z0], [x, y1, z1], [x, y0, z1]], true);
  const Y = (y, x0, x1, z0, z1) => poly([[x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1]], true);
  const Z = (z, x0, x1, y0, y1) => poly([[x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z]], true);
  const fill = (cls, d, extra = "") => `<path class="${cls}" d="${d}"${extra}/>`;
  const line = (pts, tone = "mid", closed = false) => L(poly(pts, closed), { tone });
  const g = (cls, inner, extra = "") => `<g class="${cls}"${extra}>${inner}</g>`;
  // axis-aligned boxes painted back to front by separating planes; items never interpenetrate
  function paint(items) {
    const left = items.map((it) => ({ ...it, key: k.depthOf([(it.box.x0 + it.box.x1) / 2, (it.box.y0 + it.box.y1) / 2, (it.box.z0 + it.box.z1) / 2], P) }));
    const e = 1e-6, out = [];
    const behind = (a, b) => a.x1 <= b.x0 + e || a.y1 <= b.y0 + e || a.z1 <= b.z0 + e;
    while (left.length) {
      const free = left.filter((a) => left.every((b) => a === b || behind(a.box, b.box) || !behind(b.box, a.box)));
      const pick = (free.length ? free : left).reduce((m, i) => (i.key < m.key ? i : m));
      out.push(pick.svg);
      left.splice(left.indexOf(pick), 1);
    }
    return out.join("");
  }
  // an upright cylinder
  const can = (x, y, r, z, h, tone = "mid", { bevel = 0, crease = "lo", inner = "", steps = 24 } = {}) => S(k.cylinder(x, y, r, z, h, P, steps, bevel), { tone, crease, inner });
  // a cable: dark outline, body and highlight on a smooth curve through 3D points
  function smooth(pts, n = 10) {
    const out = [];
    for (let i = 0; i < pts.length - 1; i++) {
      const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)];
      for (let j = 0; j < n; j++) {
        const t = j / n, t2 = t * t, t3 = t2 * t;
        out.push([0, 1, 2].map((a) => 0.5 * (2 * p1[a] + (p2[a] - p0[a]) * t + (2 * p0[a] - 5 * p1[a] + 4 * p2[a] - p3[a]) * t2 + (3 * p1[a] - p0[a] - 3 * p2[a] + p3[a]) * t3)));
      }
    }
    out.push(pts[pts.length - 1]);
    return out;
  }
  const cable = (pts, w, { raw = false } = {}) => {
    const d = poly(raw ? pts : smooth(pts));
    return `<path class="ds-cable-edge" style="stroke-width:${(w + 1.5).toFixed(2)}px" d="${d}"/><path class="ds-cable" style="stroke-width:${w.toFixed(2)}px" d="${d}"/><path class="ds-cable-hi" style="stroke-width:${(w * 0.28).toFixed(2)}px" d="${d}" transform="translate(${(-w * 0.16).toFixed(2)} ${(-w * 0.2).toFixed(2)})"/>`;
  };
  // a chip lying flat: legs on its sides, body, orientation dot
  function chip(x0, y0, x1, y1, z, h, { pitch = 2.4, leg = 1.6, tone = "hi", sides = "xy", dot = true } = {}) {
    const legs = [], n = (a, b) => Math.max(1, Math.floor((b - a - 1.4) / pitch));
    if (sides.includes("x")) for (let i = 0, m = n(y0, y1); i <= m; i++) { const y = y0 + 0.7 + ((y1 - y0 - 1.4) * i) / m; legs.push(poly([[x0 - leg, y, z], [x1 + leg, y, z]])); }
    if (sides.includes("y")) for (let i = 0, m = n(x0, x1); i <= m; i++) { const x = x0 + 0.7 + ((x1 - x0 - 1.4) * i) / m; legs.push(poly([[x, y0 - leg, z], [x, y1 + leg, z]])); }
    const b = box(x0, y0, z + 0.2, x1, y1, z + h);
    return g("ds-legs", L(legs.join(""), { tone: "mid" })) + slab(b, tone, { crease: "mid", r: 0.4 }) + (dot ? L(k.ring(x0 + 2.2, y1 - 2.2, 0.8, z + h, P, 12), { tone: "lo" }) : "");
  }
  // small passive parts: body with two metal ends
  const passive = (x, y, z, along = "x", s = 1) => {
    const [w, d] = along === "x" ? [3.2 * s, 1.7 * s] : [1.7 * s, 3.2 * s], h = 1.3 * s;
    const b = box(x - w / 2, y - d / 2, z, x + w / 2, y + d / 2, z + h);
    const q = 0.28;
    const ends = along === "x" ? Z(z + h, b.x0, b.x0 + w * q, b.y0, b.y1) + Z(z + h, b.x1 - w * q, b.x1, b.y0, b.y1) + X(b.x1, b.y0, b.y1, z, z + h) : Z(z + h, b.x0, b.x1, b.y0, b.y0 + d * q) + Z(z + h, b.x0, b.x1, b.y1 - d * q, b.y1) + Y(b.y1, b.x0, b.x1, z, z + h);
    return slab(b, "mid", { crease: "none" }) + fill("ds-metal", ends);
  };
  const screw = (x, y, z, r = 2.4) => fill("ds-metal", k.ring(x, y, r, z, P, 18)) + L(k.ring(x, y, r, z, P, 18), { tone: "mid" }) + L(poly([[x - r * 0.6, y, z], [x + r * 0.6, y, z]]) + poly([[x, y - r * 0.6, z], [x, y + r * 0.6, z]]), { tone: "lo" });
  const plan = (b) => ({ x: b.x0, y: b.y0, w: b.x1 - b.x0, d: b.y1 - b.y0, r: 0 });
  return { box, slab, X, Y, Z, fill, line, g, paint, can, smooth, cable, chip, passive, screw, plan };
}

// styles shared by the five figures, from the page's own palette
export const CSS = `
.ds .iso-shade[data-shade="0"],.ds .iso-shade[data-shade="1"]{fill:var(--anatomy-shade-2)}
.ds .iso-shade[data-shade="2"],.ds .iso-shade[data-shade="3"]{fill:color-mix(in srgb,var(--anatomy-shade-3),var(--anatomy-top))}
.ds .iso-top{fill:color-mix(in srgb,var(--anatomy-top),var(--anatomy-faint) 35%)}
.ds .hwf-card[data-on] .iso-top{fill:color-mix(in srgb,var(--anatomy-lit-top),var(--anatomy-lit) 10%)}
.ds .hwf-card[data-on] .iso-shade{fill:var(--anatomy-lit-shade)}
.ds path{transition:fill .45s,stroke .45s}
.ds-cable-edge,.ds-cable,.ds-cable-hi{fill:none;stroke-linecap:round;stroke-linejoin:round}
.ds path.ds-cable-edge,.ds path.ds-cable,.ds path.ds-cable-hi,.ds path.ds-geo{vector-effect:none}
.ds-cable-edge{stroke:var(--anatomy-mid)}
.ds-cable{stroke:var(--anatomy-shade-3)}
.ds-cable-hi{stroke:var(--anatomy-lo)}
.hwf-card[data-on] .ds-cable-edge{stroke:var(--anatomy-lit)}
.hwf-card[data-on] .ds-cable{stroke:var(--anatomy-lit-shade)}
.hwf-card[data-on] .ds-cable-hi{stroke:color-mix(in srgb,var(--anatomy-lit-top),var(--anatomy-lit) 40%)}
.ds-metal{fill:var(--anatomy-mid);stroke:none}
.ds-dark{fill:var(--anatomy-shade-0);stroke:none}
.ds-soft{fill:var(--anatomy-shade-3);stroke:none}
.ds-pale{fill:var(--anatomy-lo);stroke:none}
.ds-faint{fill:var(--anatomy-faint);stroke:none}
.ds-light{fill:var(--anatomy-hi);stroke:none}
.hwf-card[data-on] .ds-metal{fill:color-mix(in srgb,var(--anatomy-lit-top),var(--anatomy-lit) 55%)}
.hwf-card[data-on] .ds-soft,.hwf-card[data-on] .ds-faint{fill:var(--anatomy-lit-top)}
.hwf-card[data-on] .ds-pale{fill:color-mix(in srgb,var(--anatomy-lit-top),var(--anatomy-lit) 30%)}
.hwf-card[data-on] .ds-light{fill:var(--anatomy-lit)}
.ds-flash{fill:var(--anatomy-lit);opacity:0;pointer-events:none;transition:none!important}
.ds-red{fill:color-mix(in srgb,#ff5a5f 62%,var(--anatomy-shade-2))}
.ds-green{fill:color-mix(in srgb,#4fd08a 50%,var(--anatomy-shade-2))}
.ds-blue{fill:color-mix(in srgb,#5b8cff 58%,var(--anatomy-shade-2))}
.hwf-card[data-on] .ds-red{fill:#ff6f73}
.hwf-card[data-on] .ds-green{fill:#57d894}
.hwf-card[data-on] .ds-blue{fill:#6f9bff}
`;
