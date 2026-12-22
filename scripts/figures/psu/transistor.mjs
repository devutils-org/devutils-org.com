// Phase "Inside a transistor" (p21-p25) of the power supply page, framed by ../journey.mjs.
// The object: left, one of the two chopping transistors with half its plastic removed, and its driver chip.
// Centre, a crumb of its silicon seen in cross-section: metal of the back (drain), substrate, alternating pillars,
// wells, gates under glass, metal of the front (source), peeled off in steps. Right, the voltage over the depth
// and the same voltage held in silicon carbide. Vertical sizes inside the crumb are not to one scale.
import { journey } from "../journey.mjs";
import { kit } from "./lib.mjs";

const W = 120, DY = 48, Z1 = 12, Z2 = 80, PT = 30; // crumb: width, depth, top of substrate, silicon surface, pitch
const J = await journey({
  page: "psu", phase: "transistor",
  fit: [[-92, 92, 0], [W, DY, -5], [208, DY, 0], [208, 0, 20], [-88, -16, 0], [0, 0, 128], [W, 0, 128]],
  azimuth: 64, elevation: 27, width: 760, height: 520, pad: 14,
});
const { k, P, at, L, poly, card } = J;
const T = kit(J);
const { range, face, line, lines, dots, onZ, onX, onY, circle, box, curve, wire, chip, cls } = T;
const area = (c, pts) => `<path class="${c}" d="${poly(pts, true)}"/>`;

// ---------- the package, half of its plastic removed, and the driver ----------
const px0 = -86, pw = 44;
const pack = [`<path class="iso-halo" d="${k.haloOf({ x: px0, y: -16, w: pw, d: 104, r: 2 }, -2, 2, P)}"/>`];
pack.push(cls("ps-metal", box(px0, -16, 0, pw, 72, 4, { r: 0.6, name: "ps-metal" })), face(circle([px0 + pw / 2, -4, 4], 7, "z", 30), 0) + line(circle([px0 + pw / 2, -4, 4], 7, "z", 30), "hi", true));
pack.push(box(px0 + 1, 10, 4, pw - 2, 14, 15, { name: "ps-epoxy", r: 0.4 }), box(px0 + 1, 24, 4, pw - 2, 32, 3, { name: "ps-epoxy", r: 0 }));
pack.push(cls("ps-die", box(px0 + 9, 26, 7, 26, 17, 1.4, { name: "ps-metal", r: 0 })) + lines([[[px0 + 11, 28, 8.5], [px0 + 33, 28, 8.5], [px0 + 33, 41, 8.5], [px0 + 11, 41, 8.5], [px0 + 11, 28, 8.5]]], "mid"));
const LX = [px0 + 8, px0 + 22, px0 + 36];
const legs = LX.map((x) => box(x - 2.6, 48, 7, 5.2, 8, 1.4, { name: "ps-metal", r: 0 }) + box(x - 1.8, 56, 5, 3.6, 26, 2.2, { name: "ps-metal", r: 0 }));
const bond = (a, b, r) => wire(curve([a, [(a[0] * 2 + b[0]) / 3, (a[1] * 2 + b[1]) / 3, 16], [(a[0] + 2 * b[0]) / 3, (a[1] + 2 * b[1]) / 3, 15], b], 8), r);
const packSvg = card("power-mosfet", pack.join("") + legs[1] + legs[2] + bond([px0 + 27, 36, 8.6], [LX[2] - 1, 51, 8.6], 0.8) + bond([px0 + 30, 34, 8.6], [LX[2] + 1, 51, 8.6], 0.8)) +
  card("gate power-mosfet", legs[0] + bond([px0 + 12, 39, 8.6], [LX[0], 51, 8.6], 0.5));
const drv = card("gate-driver", lines([[[LX[0], 82, 5], [LX[0], 88, 0.5]]], "hi") + chip(px0 - 4, 90, 0, 20, 12, 4, 3, { along: "x", leg: 2.6 }) + lines([[[px0 + 16, 95, 0], [px0 + 32, 95, 0]], [[px0 + 16, 98, 0], [px0 + 32, 98, 0]]], "mid"));

// ---------- the crumb of silicon ----------
const body = [`<path class="iso-halo" d="${k.haloOf({ x: 0, y: 0, w: W, d: DY, r: 1 }, -7, 2, P)}"/>`];
body.push(card("power-mosfet", box(0, 0, -5, W, DY, 5, { name: "ps-copper", r: 0 })));
body.push(card("power-mosfet", box(0, 0, 0, W, DY, Z1, { name: "ps-sub", r: 0, crease: "mid" }) + dots(range(80, (i) => [2.5 + (i % 40) * 2.95 + (i > 39 ? 1.4 : 0), DY, i > 39 ? 7.6 : 4]), 0.6, "mid")));
const cx = range(4, (i) => PT / 2 + i * PT), PW = 6.5, WW = 9.5, WZ = Z2 - 12;
body.push(card("superjunction", box(0, 0, Z1, W, DY, Z2 - Z1, { name: "ps-epi", r: 0 }) +
  range(5, (i) => area("ps-n", onY(DY, i ? cx[i - 1] + PW : 0, Z1 + 5, i < 4 ? cx[i] - PW : W, Z2))).join("") + area("ps-n", onY(DY, 0, Z1, W, Z1 + 5)) + area("ps-n2", onX(W, 0, Z1, DY, Z2)) +
  cx.map((x) => { const q = onY(DY, x - PW, Z1 + 5, x + PW, WZ + 1); return area("ps-p", q) + line(q, "hi", true); }).join("")));
// mobile charges: electrons in the n pillars, holes in the p pillars
const zs = range(11, (i) => Z1 + 8 + i * 4.8);
const holes = cx.flatMap((x) => zs.filter((z) => z < WZ - 2).flatMap((z, r) => [-3.4, 0, 3.4].filter((_, c) => (r + c) % 2 === 0).map((u) => [x + u, DY, z])));
const elec = range(5, (i) => i * PT).flatMap((x) => zs.flatMap((z, r) => [-6, -2.6, 2.6, 6].filter((_, c) => (r + c) % 2 === 0).map((u) => [x + u, DY, z])).filter(([u]) => u > 1 && u < W - 1));
body.push(card("superjunction", `<g class="ps-carriers">${dots(elec, 0.9, "hi")}${L(holes.map((h) => poly(circle(h, 0.85, "y", 10), true)).join(""), { tone: "hi" })}</g>`));
// equal-voltage levels, one every 50 V
const EQ = range(7, (i) => Z1 + 9 + i * 8);
body.push(card("blocking-voltage", `<g class="ps-eq">${L(EQ.map((z) => poly([[0, DY, z], [W, DY, z], [W, 0, z]])).join(""), { tone: "mid", dashed: true })}</g>`));
// wells and source pockets
const wells = cx.map((x) => { const r = 4, a = range(6, (i) => { const t = (i / 5) * (Math.PI / 2); return [x + WW - r + r * Math.cos(t), WZ + r - r * Math.sin(t)]; }), b = a.map(([u, z]) => [2 * x - u, z]).reverse(), q = [[x + WW, Z2], ...a, ...b, [x - WW, Z2]].map(([u, z]) => [u, DY, z]); return area("ps-p", q) + line(q, "hi", true); }).join("");
const CH = 3.2, pocket = cx.flatMap((x) => [[x - WW + CH, x - 1.6], [x + 1.6, x + WW - CH]]).map(([a, b]) => onY(DY, a, Z2 - 3.8, b, Z2));
body.push(card("power-mosfet", wells + pocket.map((q) => area("ps-n3", q) + line(q, "hi", true)).join("")));
// the channel: a film at the very top of the well, between pocket and pillar
const film = cx.flatMap((x) => [[x - WW, x - WW + CH], [x + WW - CH, x + WW]]).map(([a, b]) => onY(DY, a, Z2 - 1.5, b, Z2));
body.push(card("channel", `<g class="ps-film">${film.map((q) => area("ps-ch", q) + line(q, "hi", true)).join("")}</g>`));
// gates: glass film under, strip of silicon, glass over, then the metal of the source
const gates = [[0, PT / 2 - 4.6], ...range(3, (i) => [cx[i] + 4.6, cx[i + 1] - 4.6]), [cx[3] + 4.6, W]];
const G1 = Z2 + 1.4, G2 = G1 + 6, Y1 = 32, Y2 = 18; // gate from G1 to G2; glass up to Y1, metal up to Y2
gates.forEach(([a, b], i) => {
  const gap = i ? [gates[i - 1][1], a] : null;
  if (gap) body.push(card("power-mosfet", cls("ps-metal", box(gap[0] + 1.2, 0, Z2, gap[1] - gap[0] - 2.4, Y2, 12, { name: "ps-metal", r: 0 }))));
  const l = i ? a - 1.2 : a, r = i < 4 ? b + 1.2 : b;
  body.push(card("gate", box(l, 0, Z2, r - l, DY, 1.4, { name: "ps-glass", r: 0 }) + box(a, 0, G1, b - a, DY, G2 - G1, { name: "ps-gate", r: 0 })));
  body.push(box(l, 0, G1, r - l, Y1, G2 - G1 + 2, { name: "ps-glass", r: 0, crease: "mid" }));
});
body.push(card("power-mosfet", box(0, 0, G2 + 2, W, Y2, 5, { name: "ps-metal", r: 0 })));
// ways of the electrons: metal, pocket, film, pillar, substrate, back
const ways = cx.flatMap((x, i) => [-1, 1].map((s) => curve([[x + s * 3.6, DY, Z2 - 1.2], [x + s * (WW - 1.6), DY, Z2 - 0.8], [x + s * (WW + 1.6), DY, Z2 - 3], [x + s * (WW + 2.6), DY, Z2 - 14], [x + s * (WW + 2.6), DY, 34], [x + s * (WW + 2.6), DY, 1]], 6)));
body.push(card("power-mosfet", ways.map((w) => `<path class="iso-line ps-flow" data-tone="hi" d="${poly(w)}"/>`).join("")));

// ---------- zoom lines from the chip to its crumb ----------
const zoom = L(poly([[px0 + 35, 26, 8.4], [0, 0, Z2]]) + poly([[px0 + 35, 43, 8.4], [0, DY, -5]]), { tone: "mid", dashed: true });

// ---------- right: voltage over the depth, and the silicon carbide equivalent ----------
const VX = W + 28, VD = 24, tri = [[VX, DY, Z2], [VX, DY, Z1], [VX + VD, DY, Z1]];
const volt = card("blocking-voltage", area("ps-area", tri) + line([[VX, DY, Z2 + 3], [VX, DY, Z1 - 3]], "mid") + line([[VX - 2, DY, Z1], [VX + VD + 3, DY, Z1]], "mid") + lines(EQ.map((z) => [[VX - 1.4, DY, z], [VX + 1.4, DY, z]]), "mid") + `<path class="iso-line ps-trace" data-tone="hi" d="${poly([[VX, DY, Z2], [VX + VD, DY, Z1]])}"/>`);
const SX = VX + VD + 13, SW = 22;
const sic = card("sic-gan", box(SX, 0, -5, SW, DY, 5, { name: "ps-copper", r: 0 }) + box(SX, 0, 0, SW, DY, Z1, { name: "ps-sub", r: 0 }) + box(SX, 0, Z1, SW, DY, 7, { name: "ps-epi", r: 0, crease: "hi" }) + area("ps-n", onY(DY, SX, Z1, SX + SW, Z1 + 7)) +
  [[SX, SX + 6], [SX + SW - 6, SX + SW]].map(([a, b]) => { const q = onY(DY, a, Z1 + 4, b, Z1 + 7); return area("ps-p", q) + line(q, "hi", true); }).join("") + box(SX + 5, 0, Z1 + 7, SW - 10, DY, 3, { name: "ps-gate", r: 0 }) + box(SX, 0, Z1 + 7, SW, Y2, 6, { name: "ps-metal", r: 0 }));

// ---------- three curves above ----------
const YB = 0, Z0 = 112;
const tr = (id, pts, c = "") => `<path class="iso-line ps-trace ${c}" data-tone="hi" ${id ? `data-trace="${id}"` : ""} d="${poly(pts)}"/>`;
const axis = (a, b) => L(poly([[a, YB, Z0], [b, YB, Z0]]), { tone: "mid" }) + lines([a, (a + b) / 2, b].map((x) => [[x, YB, Z0 - 1.2], [x, YB, Z0 + 1.2]]), "mid");
const fill = (pts) => area("ps-area", [[pts[0][0], YB, Z0], ...pts, [pts.at(-1)[0], YB, Z0]]);
const fn = (a, b, f, n = 60) => range(n + 1, (i) => [a + ((b - a) * i) / n, YB, Z0 + f(i / n)]);
const g1 = fn(0, 32, (t) => (t < 0.15 ? 0 : 12 * (1 - Math.exp(-(t - 0.15) * 6))));
const v1 = fn(44, 76, (t) => (t < 0.2 ? 12 : t > 0.6 ? 0 : 6 + 6 * Math.cos(((t - 0.2) / 0.4) * Math.PI))), v2 = [[44, 0], [68, 0], [69, 8], [76, 8]].map(([x, z]) => [x, YB, Z0 + z]);
const f1 = fn(88, 120, (t) => (t < 0.18 ? 11 : 11 - 4.4 * Math.exp(-(t - 0.18) * 5) * Math.min(1, (t - 0.18) * 16)));
const traces = card("gate-driver", fill(g1) + axis(0, 32) + tr("a", g1)) + card("zero-voltage-switching", fill(v1) + axis(44, 76) + tr("b", v1) + tr("", v2, "ps-dash")) + card("feedback-loop", fill(f1) + axis(88, 120) + tr("c", f1) + tr("", [[88, YB, Z0 + 11], [120, YB, Z0 + 11]], "ps-dash"));

const N = cx[1] + WW + 2.6;
J.write({
  file: "transistor", fig: "Fig 5", title: "Dans un transistor",
  label: "À gauche, un transistor de puissance à trois pattes dont la moitié du plastique est retirée : on voit la puce et ses fils, avec la petite puce qui le commande. Au centre, une miette de cette puce en coupe : le métal du dos, le socle, des piliers alternés qui montent jusqu'aux grilles posées sur une couche de verre, et le métal du dessus, retiré par étapes. À droite, un triangle montre la tension selon la profondeur, à côté d'un bloc bien plus mince en carbure de silicium. Au-dessus, trois courbes.",
  caption: "Un des deux transistors du hacheur, ouvert, et une miette de sa puce agrandie environ mille fois. Pointillés verticaux : le chemin des électrons, du métal du dessus à celui du dos ; en travers : les niveaux de tension. Points et cercles : les charges mobiles des deux sortes de piliers. À droite, la tension selon la profondeur, puis l'épaisseur qui suffirait en carbure de silicium. Couches minces et verre sont épaissis pour rester visibles.",
  body: [traces, packSvg, drv, zoom, body.join(""), volt, sic, `<circle class="ps-bead" r="3"/>`],
  paths: {
    p21: [[px0 + 32, 95, 0], [px0 + 16, 95, 0], [px0 + 6, 96, 4], [LX[0], 88, 1], [LX[0], 80, 7], [LX[0], 51, 9], [px0 + 10, 45, 15], [px0 + 12, 39, 9], [px0 + 35, 43, 8.4, "hide"], [54, 40, G2, "hide"], [54, 44, G2 + 0.4], [60, DY, G1 + 3]],
    p22: [[cx[1] + 2, DY, Z2 - 2], [cx[1] + WW - CH, DY, Z2 - 0.8], [cx[1] + WW, DY, Z2 - 0.8], [cx[1] + WW + 2, DY, Z2 - 4], [N, DY, Z2 - 16]],
    p23: [[cx[1] + 3.6, DY, Z2 - 1.2], [cx[1] + WW, DY, Z2 - 0.8], [N, DY, Z2 - 10], [N, DY, Z1], [N, DY, -4]],
    p24: [[VX, DY, Z2], [VX + VD, DY, Z1]],
    p25: [[px0 + 32, 98, 0], [px0 + 10, 97, 4], [LX[0], 88, 1], [LX[0], 80, 7], [LX[0], 51, 9], [px0 + 10, 45, 15], [px0 + 12, 39, 9]],
  },
  readouts: { p21: "grille : 0 → 12 V en dizaines de ns", p22: "seuil ≈ 3 à 4 V", p23: "≈ 40 µm de silicium · ≈ 0,1 à 0,2 Ω", p24: "400 V ÷ 40 µm = 10 V par micron", p25: "16 J par période au lieu de 10" },
  anchors: {
    gate: [60, 40, G2], "gate-driver": [px0 + 6, 96, 4], channel: [cx[2] + WW - 1.4, DY, Z2 - 0.8], "power-mosfet": [px0 + 24, 14, 19],
    superjunction: [cx[2], DY, 40], "blocking-voltage": [VX + 11, DY, 52], "sic-gan": [SX + SW / 2, 34, Z1 + 10], "zero-voltage-switching": v1[22], "feedback-loop": f1[30],
  },
  extraLive: `
const traces = {}; svg.querySelectorAll("[data-trace]").forEach((p) => { traces[p.dataset.trace] = { p, n: p.getTotalLength() }; });
const bead = svg.querySelector(".ps-bead"), charges = svg.querySelector(".ps-carriers"), film = svg.querySelector(".ps-film"), flow = [...svg.querySelectorAll(".ps-flow")];
const plan = [["a"], null, null, null, ["b", "c"]];
let t = 0;
function phaseShow() { t = 0; bead.style.opacity = 0; }
function phaseFrame({ index, dt, calm }) {
  if (!calm) t += dt;
  const on = index === 1 || index === 2;
  // blocked: the mobile charges leave the pillars; conducting: the current runs down
  charges.style.opacity = index === 3 ? (calm ? 0.12 : Math.max(0.12, 1 - t / 1.4)).toFixed(2) : 1;
  film.style.opacity = index === 3 ? 0.25 : 1;
  flow.forEach((el) => { el.style.opacity = index === 3 ? 0.12 : on ? 1 : 0.55; el.style.strokeDashoffset = on && !calm ? (-t * 16).toFixed(1) : 0; });
  const list = plan[index];
  if (calm || !list) { bead.style.opacity = 0; return; }
  const u = (t / 2.6) % list.length, i = Math.floor(u), c = traces[list[i]], q = c.p.getPointAtLength(c.n * (u - i));
  bead.setAttribute("transform", "translate(" + q.x.toFixed(1) + " " + q.y.toFixed(1) + ")");
  bead.style.opacity = 1;
}`,
  extraCss: T.css + `
.ps-trace{stroke-width:1.3px;stroke:var(--anatomy-hi)}
.ps-dash{stroke-dasharray:3 2.4}
.hwf-card[data-on] .ps-trace{stroke:var(--anatomy-lit);stroke-width:1.8px}
.ps-area{fill:var(--anatomy-faint);opacity:.55}
.hwf-card[data-on] .ps-area{fill:var(--anatomy-lit-shade);opacity:.9}
.ps-bead{fill:var(--anatomy-lit);opacity:0}
.ps-n{fill:var(--anatomy-shade-2)}.ps-n2{fill:var(--anatomy-shade-1)}.ps-n3{fill:var(--anatomy-mid)}
.ps-p{fill:color-mix(in srgb,var(--anatomy-faint) 45%,var(--anatomy-lo))}
.ps-sub .iso-shade{fill:var(--anatomy-faint)}
.ps-ch{fill:var(--anatomy-hi)}
.ps-gate .iso-top{fill:color-mix(in srgb,var(--anatomy-lo) 50%,var(--anatomy-mid))}
.ps-gate .iso-shade{fill:var(--anatomy-lo)}
.ps-glass .iso-top{fill:var(--anatomy-top)}
.ps-flow{stroke-dasharray:4 4;stroke-width:1.1px}
.hwf-card[data-on] .ps-n{fill:var(--anatomy-lit-shade)}.hwf-card[data-on] .ps-n2{fill:color-mix(in srgb,var(--anatomy-lit-shade) 75%,var(--anatomy-shade-0))}
.hwf-card[data-on] .ps-p{fill:var(--anatomy-lit-top)}.hwf-card[data-on] .ps-n3{fill:color-mix(in srgb,var(--anatomy-lit-top) 50%,var(--anatomy-lit))}
.hwf-card[data-on] .ps-ch{fill:var(--anatomy-lit)}
.hwf-card[data-on] .ps-gate .iso-top{fill:color-mix(in srgb,var(--anatomy-lit-top) 60%,var(--anatomy-lit))}
.hwf-card[data-on] .ps-gate .iso-shade{fill:var(--anatomy-lit-top)}
.hwf-card[data-on] .ps-flow{stroke:var(--anatomy-lit);stroke-width:1.6px}
.hwf-card[data-on] .ps-eq .iso-line{stroke:var(--anatomy-lit);stroke-width:1.2px}`,
  en: {
    title: "Inside a transistor",
    readouts: { p21: "gate: 0 → 12 V in tens of ns", p22: "threshold ≈ 3 to 4 V", p23: "≈ 40 µm of silicon · ≈ 0.1 to 0.2 Ω", p24: "400 V ÷ 40 µm = 10 V per micron", p25: "16 J per period instead of 10" },
    label: "On the left, a three-legged power transistor with half its plastic removed: the chip and its wires are visible, with the small chip that drives it. In the centre, a crumb of that chip in cross-section: the metal of the back, the base, alternating pillars rising to the gates laid on a layer of glass, and the metal of the front, peeled off in steps. On the right, a triangle shows the voltage over the depth, next to a much thinner block of silicon carbide. Above, three curves.",
    caption: "One of the two chopping transistors, opened, and a crumb of its chip enlarged about a thousand times. Vertical dashes: the way of the electrons, from the metal of the front to that of the back; across: the voltage levels. Dots and circles: the mobile charges of the two kinds of pillar. On the right, the voltage over the depth, then the thickness that would be enough in silicon carbide. Thin layers and glass are thickened so that they stay visible.",
  },
});
