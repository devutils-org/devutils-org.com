// Shared drawing helpers of the camera page figures, on top of the keyboard page's solids: section faces,
// rays of light, bodies of revolution, and the three filter colours (colour is the subject here).
// Not a figure: scripts/figures/build.mjs only runs the .mjs files of the folder above.
import { scene as base } from "../../keyboard/lib/common.mjs";

export function scene(J) {
  const B = base(J);
  const { k, P, at, L, poly, range } = B;
  const path = (cls, d, style = "") => `<path class="cm-${cls}"${style ? ` style="${style}"` : ""} d="${d}"/>`;
  // a section face in the plane y = Y, from (x, z) points
  const cutY = (Y, pts, cls = "cut") => path(cls, poly(pts.map(([x, z]) => [x, Y, z]), true));
  // a ray: a glow and a thin line, from 3D points
  const ray = (pts, cls = "", w = 1.3) => `<path class="cm-rayglow ${cls}" style="stroke-width:${w * 3.4}px" d="${poly(pts)}"/><path class="cm-ray ${cls}" style="stroke-width:${w}px" d="${poly(pts)}"/>`;
  // grains of light or charge: small balls
  const ball = (p, r, cls = "ph") => { const [x, y] = at(p); return `<circle class="cm-ball cm-${cls}" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r}"/><circle class="cm-shine" cx="${(x - r * 0.3).toFixed(1)}" cy="${(y - r * 0.35).toFixed(1)}" r="${(r * 0.3).toFixed(2)}"/>`; };
  // a circle standing across the x axis (centre y, z)
  const circleX = (x, r, cy, cz, n = 48, a0 = 0, a1 = Math.PI * 2) => range(n + 1, (i) => { const a = a0 + ((a1 - a0) * i) / n; return [x, cy + r * Math.cos(a), cz + r * Math.sin(a)]; });
  const discX = (x, r, cy, cz, cls = "glass", tone = "hi") => path(cls, poly(circleX(x, r, cy, cz), true)) + L(poly(circleX(x, r, cy, cz), true), { tone });
  const CSS = B.CSS + `
.hwf-figure .cm-cut{fill:color-mix(in srgb,var(--anatomy-top) 45%,var(--anatomy-mid));stroke:var(--anatomy-hi);stroke-width:.6px;stroke-linejoin:round}
.hwf-figure .cm-black{fill:color-mix(in srgb,var(--anatomy-shade-3) 70%,var(--anatomy-lo));stroke:var(--anatomy-hi);stroke-width:.6px;stroke-linejoin:round}
.hwf-figure .cm-lens{fill:color-mix(in srgb,#8fb7d8 48%,var(--anatomy-top));stroke:#dbeaf6;stroke-width:.8px;stroke-linejoin:round}
.hwf-figure .cm-glass{fill:color-mix(in srgb,#8fb7d8 30%,var(--anatomy-top));stroke:none}
.hwf-figure .cm-filter{fill:color-mix(in srgb,#5fc4c4 55%,var(--anatomy-top));stroke:#c9f1ef;stroke-width:.6px;stroke-linejoin:round}
.hwf-figure .cm-magnet{fill:color-mix(in srgb,var(--anatomy-mid) 75%,var(--anatomy-hi));stroke:var(--anatomy-hi);stroke-width:.6px}
.hwf-figure .cm-copper{fill:#c98d5a;stroke:#f0cda9;stroke-width:.6px;stroke-linejoin:round}
.hwf-figure .cm-silicon{fill:color-mix(in srgb,#7e86a8 60%,var(--anatomy-top));stroke:var(--anatomy-hi);stroke-width:.6px;stroke-linejoin:round}
.hwf-figure .cm-die{fill:color-mix(in srgb,#8f8ac0 45%,var(--anatomy-top))}
.hwf-figure .cm-void{fill:var(--anatomy-shade-0)}
.hwf-figure .cm-back{fill:var(--anatomy-shade-2)}
.hwf-figure .cm-wall{fill:var(--anatomy-shade-3)}
.hwf-figure .cm-floor{fill:var(--anatomy-top)}
.hwf-figure .cm-red{fill:#c8565c}.hwf-figure .cm-green{fill:#5da673}.hwf-figure .cm-blue{fill:#5b7fd0}
.hwf-figure .cm-red2{fill:#8f3f46}.hwf-figure .cm-green2{fill:#437753}.hwf-figure .cm-blue2{fill:#425c98}
.hwf-figure .cm-ray,.hwf-figure .cm-rayglow{fill:none;stroke:#ffe3a6;stroke-linecap:round;stroke-linejoin:round}
.hwf-figure .cm-rayglow{opacity:.16}
.hwf-figure .cm-ray.r,.hwf-figure .cm-rayglow.r{stroke:#ff8a86}
.hwf-figure .cm-ray.g,.hwf-figure .cm-rayglow.g{stroke:#8fe0a4}
.hwf-figure .cm-ray.b,.hwf-figure .cm-rayglow.b{stroke:#8fb0ff}
.hwf-figure .cm-ball{stroke:none}
.hwf-figure .cm-ph{fill:#ffe3a6}.hwf-figure .cm-phr{fill:#ff8a86}.hwf-figure .cm-el{fill:#7fd8f5}
.hwf-figure .cm-shine{fill:#fff;opacity:.75}
.hwf-figure .hwf-card[data-on] .cm-cut,.hwf-figure .hwf-card[data-on] .cm-black,.hwf-figure .hwf-card[data-on] .cm-magnet,.hwf-figure .hwf-card[data-on] .cm-silicon{fill:color-mix(in srgb,var(--anatomy-lit-top) 60%,var(--anatomy-lit));stroke:var(--anatomy-lit)}
.hwf-figure .hwf-card[data-on] .cm-lens,.hwf-figure .hwf-card[data-on] .cm-glass{fill:color-mix(in srgb,#8fd3f0 78%,var(--anatomy-lit-top));stroke:var(--anatomy-lit)}
.hwf-figure .hwf-card[data-on] .cm-filter{fill:#8fe6e2;stroke:var(--anatomy-lit)}
.hwf-figure .hwf-card[data-on] .cm-copper{fill:#f0b277;stroke:#fff}
.hwf-figure .hwf-card[data-on] .cm-die{fill:color-mix(in srgb,#8fd3f0 60%,var(--anatomy-lit-top))}
.hwf-figure .hwf-card[data-on] .cm-red{fill:#ff7a7c}.hwf-figure .hwf-card[data-on] .cm-green{fill:#7fdc99}.hwf-figure .hwf-card[data-on] .cm-blue{fill:#83a6ff}
.hwf-figure .hwf-card[data-on] .cm-ray{stroke-width:2px!important}
.hwf-figure .hwf-card[data-on] .cm-rayglow{opacity:.34}
.hwf-figure .hwf-card :is(.cm-cut,.cm-black,.cm-lens,.cm-glass,.cm-filter,.cm-magnet,.cm-copper,.cm-silicon,.cm-die,.cm-red,.cm-green,.cm-blue){transition:fill .45s,stroke .45s}
`;
  return { ...B, path, cutY, ray, ball, circleX, discX, CSS };
}
