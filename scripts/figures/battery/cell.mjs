// Phase « Une cellule ouverte » (b10–b14) of the battery page journey, framed by ../journey.mjs.
// The object: one pouch cell opened in a laboratory. The rear half still wears its envelope, its two tabs
// folded up; in front, the bare roll, cut across so that its six flattened turns show, and the end of the
// ribbon unrolled on the table: separator, aluminium and oxide, separator, copper and graphite.
// Beside it, a small vial holding the liquid of one cell; on the left, a worn cell swollen by gas.
// 1 unit = 1 mm, except thicknesses, drawn about four times too large.
import { journey } from "../journey.mjs";
import { tools, CSS } from "./parts/lib.mjs";

const W = 55, TH = 18, CUT = 44, END = 92; // width, thickness, where the envelope stops, where the roll is cut
const TURNS = 6;
const SW = { x: -84, y: 2, w: 55, d: 92 }; // the swollen cell
const VIAL = [104, 14], VR = 8.5, VH = 40;

const J = await journey({
  page: "battery", phase: "cell",
  fit: [[SW.x - 3, SW.y + SW.d + 4, 0], [SW.x, SW.y - 6, 22], [0, END + 3, -1], [142, END, 0], [142, CUT, 0], [VIAL[0], VIAL[1], VH + 10], [20, -8, 48]],
  azimuth: 50, elevation: 35, height: 540, pad: 18,
});
const { k, P, at, L, D, poly, card } = J;
const { range, g, slab, cyl, onX, onY, onZ, fill, face, line, taper } = tools(J);

// ---------- a flattened loop in the (x, z) plane ----------
const HW = 24.5, HT = 8; // half-width and half-height of the roll
const CX = W / 2, CZ = TH / 2;
const loop = (inset, y, n = 12) => {
  const r = HT - inset, a = HW - HT, pts = [];
  for (let i = 0; i <= n; i++) { const t = -Math.PI / 2 + (i / n) * Math.PI; pts.push([CX + a + r * Math.cos(t), y, CZ + r * Math.sin(t)]); }
  for (let i = 0; i <= n; i++) { const t = Math.PI / 2 + (i / n) * Math.PI; pts.push([CX - a + r * Math.cos(t), y, CZ + r * Math.sin(t)]); }
  return pts;
};
// the skin of a prism of that section, from y0 to y1: the bands that face the viewer
function barrel(inset, y0, y1) {
  const a = loop(inset, y0), b = loop(inset, y1), out = [], e = (P.elevation * Math.PI) / 180, [vx] = k.towardViewer(P);
  a.forEach((p, i) => {
    const j = (i + 1) % a.length, q = a[j], dx = q[0] - p[0], dz = q[2] - p[2], l = Math.hypot(dx, dz) || 1, nx = dz / l, nz = -dx / l;
    if (nx * vx * Math.cos(e) + nz * Math.sin(e) <= 0) return;
    const d = poly([p, q, b[j], b[i]], true), lit = Math.max(0, Math.min(3, Math.round(nz * 3)));
    out.push(nz > 0.92 ? `<path class="iso-top" d="${d}"/>` : `<path class="iso-shade" data-shade="${lit}" d="${d}"/>`);
  });
  return out.join("");
}

// ---------- the roll ----------
function rollBody() {
  // its outer turn is separator; a strip of tape holds it
  const out = [`<g class="cl-sep">${barrel(0, CUT, END)}</g>`];
  const zt = TH / 2 + HT, x0 = CX - HW + HT, x1 = CX + HW - HT;
  out.push(L(poly([[x0, CUT, zt], [x0, END, zt]]), { tone: "lo" }), face("tape", onZ(zt, x0 + 2, 62, x1 - 2, 70), "mid"));
  return card("electrode-roll internal-resistance separator", out.join(""));
}
function rollFace() {
  const y = END, out = [], step = (HT - 0.7) / TURNS, ring = (i0, i1) => poly(loop(i0, y), true) + poly(loop(i1, y).reverse(), true);
  const sep = [], cu = [], al = [], co = [];
  range(TURNS, (n) => {
    const o = n * step, t = step;
    sep.push(ring(o, o + t * 0.14), ring(o + t * 0.5, o + t * 0.64));
    co.push(fill("coat", ring(o + t * 0.14, o + t * 0.5)), fill("coat2", ring(o + t * 0.64, o + t)));
    cu.push(poly(loop(o + t * 0.32, y), true)); al.push(poly(loop(o + t * 0.82, y), true));
  });
  out.push(card("electrode-roll internal-resistance", fill("coat", poly(loop(0, y), true)) + co.join("")));
  out.push(card("separator", fill("white2", sep.join(""))));
  out.push(card("current-collectors", `<path class="cl-cu" d="${cu.join("")}"/><path class="cl-al" d="${al.join("")}"/>`));
  out.push(card("electrode-roll internal-resistance", L(poly(loop(0, y), true), { tone: "hi" })));
  return out.join("");
}
// the ribbon laid on the table, its layers stepped back one after the other
const RB = [ // from the table up: kind, end, bare end of the foil
  { kind: "sep", x1: 140, y0: CUT + 1, y1: END - 1 },
  { kind: "al", x1: 126, y0: CUT + 4, y1: END - 4, bare: 10 },
  { kind: "sep", x1: 106, y0: CUT + 1, y1: END - 1 },
  { kind: "cu", x1: 94, y0: CUT + 3, y1: END - 3, bare: 10 },
];
function ribbon() {
  const out = [];
  let z = 0;
  for (const r of RB) {
    const x0 = CX + HW - HT, h = r.kind === "sep" ? 0.5 : 1.7, p = { x: x0, y: r.y0, w: r.x1 - x0, d: r.y1 - r.y0 };
    if (r.kind === "sep") out.push(card("separator", `<g class="cl-sep">${slab(p, z, h, "hi", { r: 0 })}</g>`));
    else {
      // the foil sticks out beyond its two coats
      const foil = g(r.kind === "cu" ? "cu" : "foil", slab(p, z + 0.6, 0.5, "hi", { r: 0 }));
      const coat = (zz) => `<g class="cl-${r.kind === "cu" ? "graphite" : "oxide"}">${slab({ ...p, w: p.w - r.bare }, zz, 0.6, "hi", { r: 0 })}</g>`;
      out.push(card("electrode-roll internal-resistance", coat(z)), card("current-collectors", foil), card("electrode-roll internal-resistance", coat(z + 1.1)));
      const top = z + 1.7, dots = [];
      for (let x = x0 + 12; x < r.x1 - r.bare - 2; x += 3.4) for (let y = r.y0 + 3; y < r.y1 - 2; y += 3.4) if (r.kind === "cu" || x > 106) dots.push(at([x + ((y * 7) % 1.7), y, top]));
      out.push(D(dots, { size: 0.45, tone: "mid" }));
    }
    z += h;
  }
  return out.join("");
}

// ---------- the envelope, on the rear half ----------
const TAB = [[9, "foil"], [W - 19, "metal"]];
function envelope() {
  const tabs = TAB.map(([x, m]) => {
    const foot = g(m, slab({ x, y: -9, w: 10, d: 4 }, CZ - 0.6, 1.2, "hi", { r: 0 }));
    const up = g(m, slab({ x, y: -9.8, w: 10, d: 1.2 }, CZ - 0.6, 38, "hi", { r: 0 }));
    const seal = fill("white", onY(-8.6, x - 1.5, CZ - 0.4, x + 11.5, CZ + 5)) + L(onY(-8.6, x - 1.5, CZ - 0.4, x + 11.5, CZ + 5), { tone: "mid" });
    const marks = L(range(3, (i) => poly([[x + 2, -8.6, CZ + 30 + i * 2], [x + 8, -8.6, CZ + 30 + i * 2]])).join(""), { tone: "lo" });
    return card("current-collectors", foot + up + seal + marks);
  }).join("");
  const lip = g("foil", slab({ x: 1, y: -8, w: W - 2, d: 9 }, CZ - 0.8, 1.2, "hi", { r: 1 }));
  const body = g("foil", slab({ x: 0, y: 0, w: W, d: CUT, r: 0.6 }, 0, TH, "hi", { bevel: 2 }));
  // the cut end of the envelope: a thin shell around the roll, slightly ragged
  const o = [[0, CUT, 0], [W, CUT, 0], [W, CUT, TH], [0, CUT, TH]], hole = loop(-0.5, CUT).reverse();
  const shell = fill("lite", poly(o, true)) + fill("hole", poly(hole, true)) + L(poly(o, true) + poly(hole, true), { tone: "hi" });
  const t = TH, tear = range(23, (i) => [(i / 22) * W, CUT - (i % 2 ? 1.6 : 0.2), t]);
  const seam = L(poly([[2.5, 3, t], [W - 2.5, 3, t], [W - 2.5, CUT - 3, t]]) + poly([[2.5, 3, t], [2.5, CUT - 3, t]]), { tone: "lo" }) + L(poly(tear), { tone: "mid" });
  const print = L(range(3, (i) => line([[10, 14 + i * 5], [[38, 30, 34][i], 14 + i * 5]], t)).join("") + range(12, (i) => line([[10 + i * 1.8 + (i % 3) * 0.4, 30], [10 + i * 1.8 + (i % 3) * 0.4, 37]], t)).join(""), { tone: "hi", free: true });
  return tabs + card("pouch-cell", lip + body + seam + print + shell);
}

// ---------- the swollen cell ----------
function swollen() {
  const { x, y, w, d } = SW, out = [`<path class="iso-halo" d="${k.haloOf({ x: x - 2, y: y - 2, w: w + 4, d: d + 4, r: 4 }, -1, 1, P)}"/>`];
  out.push(...TAB.map(([o, m]) => g(m, slab({ x: x + o, y: y - 18, w: 10, d: 14 }, 6, 1, "hi", { r: 0 }))));
  out.push(g("foil", slab({ x: x + 1, y: y - 8, w: w - 2, d: 9 }, 5.6, 1.2, "hi", { r: 1 })));
  // a cushion: rings that climb and shrink like a dome
  const N = 16, H = 27, ringAt = (i) => { const t = i / N, a = (t * Math.PI) / 2, s = Math.cos(a), z = 5 + (H - 5) * Math.sin(a), inX = (w / 2) * (1 - s) * 0.86, inY = (d / 2) * (1 - s) * 0.8; return [k.roundedPlan({ x: x + inX, y: y + inY, w: w - 2 * inX, d: d - 2 * inY, r: 5 + 9 * t }, 7), z]; };
  out.push(g("foil", slab({ x, y, w, d, r: 5 }, 0, 5, "hi", { crease: "none" })));
  for (let i = 0; i < N; i++) { const [a, za] = ringAt(i), [b, zb] = ringAt(i + 1); out.push(`<g class="cl-dome" style="--q:${Math.round(82 - (i / N) * 44)}%">${taper(a, za, b, zb, { tone: "none", crease: "none" })}</g>`); }
  // creases of the stretched foil running from the corners, and the height of a healthy cell on its side
  const c = [[x + 5, y + d - 5], [x + w - 5, y + d - 5], [x + w - 5, y + 5]], m = [x + w / 2, y + d / 2];
  out.push(L(c.flatMap(([u, v]) => [-0.16, 0, 0.16].map((q) => poly(range(6, (i) => { const t = 0.05 + (i / 5) * (q ? 0.3 : 0.42), s = 5 + (H - 5) * Math.sin(Math.min(1, t * 1.9) * Math.PI / 2) * 0.98; return [u + (m[0] - u) * t * (1 + q), v + (m[1] - v) * t * 0.62 * (1 - q), s]; })))).join(""), { tone: "mid" }));
  out.push(L(k.sideSeam({ x, y, w, d, r: 5 }, 5, P, 6), { tone: "mid" }));
  return card("swelling damaged-cell", out.join(""));
}

// ---------- the vial of liquid ----------
function vial() {
  const [x, y] = VIAL, fillH = 25, out = [`<path class="iso-halo" d="${k.pathOf(k.circleRing(x, y, VR + 1, 24).map(([u, v]) => at([u, v, 0])), true)}"/>`];
  const wall = k.cylinder(x, y, VR, 0, VH - 6, P, 40), liq = k.cylinder(x, y, VR - 1, 1, fillH, P, 40);
  out.push(`<path class="cl-glass" d="${wall.fill}"/>`, `<path class="cl-liquid" d="${liq.fill}"/><path class="cl-liquid2" d="${liq.top}"/>`, L(liq.top, { tone: "hi" }), L(wall.outline, { tone: "hi" }));
  out.push(L(poly([[x + 3, y + 7.2, 4], [x + 3, y + 7.2, 30]]), { tone: "mid" }));
  out.push(cyl(x, y, VR - 2, VH - 6, 3, "hi"), cyl(x, y, VR - 0.6, VH - 3, 9, "hi"), L(k.knurl(x, y, VR - 0.6, VH - 2.4, VH + 5.4, 46, P), { tone: "lo" }));
  // graduations
  out.push(L(range(5, (i) => { const a = 0.75, z = 4 + i * 5; return poly(range(4, (j) => [x + VR * Math.cos(a + j * 0.13), y + VR * Math.sin(a + j * 0.13), z])); }).join(""), { tone: "hi" }));
  return card("electrolyte", out.join(""));
}
// the sheen of liquid left on the ribbon and at the cut
const drops = () => card("electrolyte", [[116, 60, 1.6], [121, 72, 2.2], [84, 60, 1.7], [76, 78, 2.3], [100, 84, 1.8], [132, 84, 2], [70, 66, 1.3]].map(([x, y, r]) => { const z = x < 94 ? 4.5 : x < 106 ? 2.7 : x < 126 ? 2.2 : 0.5; return `<path class="cl-drop" d="${k.ring(x, y, r, z + 0.2, P, 20)}"/>` + L(k.ring(x, y, r, z + 0.2, P, 20), { tone: "hi" }); }).join(""));

const halo = `<path class="iso-halo" d="${k.haloOf({ x: -2, y: -4, w: W + 4, d: END + 6, r: 3 }, -1, 1, P)}"/>`;
const ZT = CZ + HT, STEP = (HT - 0.7) / TURNS;
J.write({
  file: "cell", fig: "Fig 3", title: "Une cellule ouverte",
  label: "Une cellule en sachet ouverte. L'arrière garde son enveloppe argentée et ses deux languettes relevées. À l'avant, le rouleau d'électrodes est nu et coupé en travers : on voit ses tours aplatis, avec les feuilles de cuivre et d'aluminium. Le bout du ruban est déroulé sur la table, en quatre couches décalées : film blanc, aluminium enduit, film blanc, cuivre enduit. Un flacon contient un peu de liquide transparent. À gauche, une autre cellule est gonflée comme un coussin.",
  caption: "Une cellule de 55 × 100 mm, vue comme en laboratoire. Les épaisseurs sont grossies environ quatre fois ; le rouleau compte bien six tours. Le flacon montre la quantité de liquide d'une cellule, environ 5 ml, qui se trouve normalement dans les pores. À gauche, une cellule usée, gonflée par du gaz. N'ouvrez jamais une cellule : percée ou pliée, elle peut prendre feu.",
  body: [`<g class="cl">`, swollen(), halo, envelope(), vial(), rollBody(), ribbon(), rollFace(), drops(), `</g>`],
  paths: {
    b10: [[14, -9, CZ + 36], [14, -9, CZ + 2], [14, 4, TH], [27, 22, TH], [W - 14, 4, TH], [W - 14, -9, CZ + 2], [W - 14, -9, CZ + 36]],
    b11: [[132, 68, 1], [100, 68, 3.4], [84, 68, 4.6], [58, 68, 4.6], [CX + 14, END, CZ - HT], ...loop(STEP * 1.5, END).filter((_, i) => i % 3 === 0), ...loop(STEP * 3.5, END).filter((_, i) => i % 3 === 0)],
    b12: [[...VIAL, 26], [100, 84, 3], [76, 78, 4.8], [84, 60, 4.8], [121, 72, 2.4]],
    b13: [[14, -9, CZ + 30], [14, 2, TH], [27, CUT, TH], [27, 66, ZT], [27, END, ZT], [27, END, CZ]],
    b14: [[SW.x + 8, SW.y + SW.d - 6, 6], [SW.x + W / 2, SW.y + SW.d / 2, 27], [SW.x + W - 8, SW.y + 6, 8]],
  },
  readouts: { b10: "3,85 V × 4,55 Ah ≈ 17,5 Wh", b11: "≈ 60 cm · ≈ 1 100 cm²", b12: "≈ 5 ml · ≈ 1 mol/l", b13: "≈ 0,3 W par cellule", b14: "arrêter · ne pas percer · remplacer" },
  holds: { b11: 1.4 },
  anchors: {
    "pouch-cell": [30, 24, TH], "current-collectors": [89, 70, 3.8], "electrode-roll": [27, 82, ZT], separator: [134, 70, 0.6], electrolyte: [...VIAL, 26],
    "internal-resistance": [CX, END, CZ], swelling: [SW.x + W / 2, SW.y + SW.d / 2, 27], "damaged-cell": [SW.x + 24, SW.y + SW.d - 14, 15],
  },
  extraCss: CSS + `
.hwf-figure .cl-sep .iso-top{fill:color-mix(in srgb,var(--anatomy-hi) 62%,var(--anatomy-lo))}
.hwf-figure .cl-sep .iso-shade[data-shade]{fill:color-mix(in srgb,var(--anatomy-hi) 40%,var(--anatomy-lo))}
.hwf-figure .cl-sep .iso-shade[data-shade="0"],.hwf-figure .cl-sep .iso-shade[data-shade="1"]{fill:var(--anatomy-lo)}
.hwf-figure .bt-white2{fill:var(--anatomy-hi);fill-rule:evenodd;opacity:.86}
.hwf-figure .bt-coat,.hwf-figure .bt-coat2{fill-rule:evenodd;fill:var(--anatomy-shade-1)}
.hwf-figure .bt-coat2{fill:var(--anatomy-faint)}
.hwf-figure .cl-graphite .iso-top{fill:var(--anatomy-shade-3)}
.hwf-figure .cl-oxide .iso-top{fill:var(--anatomy-faint)}
.hwf-figure .cl-sep .iso-shade,.hwf-figure .cl-sep .iso-top{stroke:color-mix(in srgb,var(--anatomy-hi) 50%,var(--anatomy-lo));stroke-width:.35px}
.hwf-figure .cl-cu,.hwf-figure .cl-al{fill:none;stroke-width:1px;stroke:#d08a5a;transition:stroke .45s}
.hwf-figure .cl-al{stroke:var(--anatomy-hi)}
.hwf-figure .bt-tape{fill:color-mix(in srgb,#c9964a 45%,var(--anatomy-mid))}
.hwf-figure .cl-dome .iso-line,.hwf-figure .cl-dome .iso-fill{stroke:none;fill:none}
.hwf-figure .cl-dome .iso-top{fill:color-mix(in srgb,var(--anatomy-shade-3) calc(var(--q) - 6%),var(--anatomy-mid))}
.hwf-figure .cl-dome .iso-shade[data-shade]{fill:color-mix(in srgb,var(--anatomy-shade-3) var(--q),var(--anatomy-mid))}
.hwf-figure .cl-dome .iso-shade[data-shade="0"],.hwf-figure .cl-dome .iso-shade[data-shade="1"]{fill:color-mix(in srgb,var(--anatomy-shade-3) calc(var(--q) + 9%),var(--anatomy-mid))}
.hwf-figure .cl-glass{fill:var(--anatomy-top);opacity:.4}
.hwf-figure .cl-liquid{fill:#6fa6c4;opacity:.34}
.hwf-figure .cl-liquid2{fill:#9cc9e0;opacity:.4}
.hwf-figure .cl-drop{fill:#9cc9e0;opacity:.5}
.hwf-figure .hwf-card[data-on] .cl-sep .iso-top,.hwf-figure .hwf-card[data-on] .bt-white2{fill:color-mix(in srgb,var(--anatomy-lit) 72%,var(--anatomy-lit-top));opacity:1}
.hwf-figure .hwf-card[data-on] .cl-sep .iso-shade[data-shade]{fill:color-mix(in srgb,var(--anatomy-lit) 45%,var(--anatomy-lit-top))}
.hwf-figure .hwf-card[data-on] .bt-coat{fill:var(--anatomy-lit-shade)}
.hwf-figure .hwf-card[data-on] .bt-coat2,.hwf-figure .hwf-card[data-on] .cl-oxide .iso-top{fill:var(--anatomy-lit-top)}
.hwf-figure .hwf-card[data-on] .cl-graphite .iso-top{fill:var(--anatomy-lit-shade)}
.hwf-figure .hwf-card[data-on] .cl-cu{stroke:#ffb27d;stroke-width:1.4px}
.hwf-figure .hwf-card[data-on] .cl-al{stroke:var(--anatomy-lit);stroke-width:1.4px}
.hwf-figure .hwf-card[data-on] .cl-dome .iso-top{fill:color-mix(in srgb,var(--anatomy-lit-shade) calc(var(--q) - 30%),color-mix(in srgb,var(--anatomy-lit-top) 70%,var(--anatomy-lit)))}
.hwf-figure .hwf-card[data-on] .cl-dome .iso-shade[data-shade]{fill:color-mix(in srgb,var(--anatomy-lit-shade) calc(var(--q) - 12%),color-mix(in srgb,var(--anatomy-lit-top) 70%,var(--anatomy-lit)))}
.hwf-figure .hwf-card[data-on] .cl-liquid,.hwf-figure .hwf-card[data-on] .cl-liquid2,.hwf-figure .hwf-card[data-on] .cl-drop{fill:var(--anatomy-lit);opacity:.62}
`,
  en: {
    title: "One cell, opened",
    label: "A pouch cell, opened. The rear keeps its silvery envelope and its two tabs, folded up. In front, the roll of electrodes is bare and cut across, showing its flattened turns with the copper and aluminium foils. The end of the ribbon is unrolled on the table in four stepped layers: white film, coated aluminium, white film, coated copper. A vial holds a little clear liquid. On the left, another cell has swollen like a cushion.",
    caption: "A 55 × 100 mm cell, seen as in a laboratory. Thicknesses are enlarged about four times; the roll really does have six turns. The vial shows the amount of liquid in one cell, about 5 ml, which normally sits in the pores. On the left, a worn cell swollen by gas. Never open a cell: pierced or bent, it can catch fire.",
    readouts: { b10: "3.85 V × 4.55 Ah ≈ 17.5 Wh", b11: "≈ 60 cm · ≈ 1,100 cm²", b12: "≈ 5 ml · ≈ 1 mol/l", b13: "≈ 0.3 W per cell", b14: "stop · do not pierce · replace" },
  },
});
