// Phase « De la puce à la base de cuivre » (r06–r10) of the cooling page journey, framed by ../journey.mjs.
// The object: a processor in its socket under the base of a tower cooler, cut in half. In the section, from
// the bottom: package, chip, solder, lid, paste, copper base with its six heat pipes, which rise at the back.
// Two sprung screws press the whole down. On the right, a flight of steps whose heights are the temperatures.
// 1 world unit = 1 mm; the thin layers are thickened so that they can be seen. The cut is the plane y = 0.
import { journey } from "../journey.mjs";
import { scene } from "../keyboard/lib/common.mjs";

const BRD = { x: -41, y: -38, w: 121, d: 66, r: 2.5 };
const Z = { socket: 4.2, sub: 6.4, die: 7.4, dieT: 9.4, sol: 10.7, lid: 15.2, paste: 16.5, base: 27.5, clamp: 30.5 };
const PX = range6((i) => -17.5 + i * 7), PZ = 22.4, PR = 3; // heat pipes in the base
function range6(f) { return Array.from({ length: 6 }, (_, i) => f(i)); }
const PY = -26, PTOP = 53; // the pipes turn up behind the base and are cut there
const SCR = 32, BY = [-15, -7];
const TEMPS = [72, 60, 58, 55, 49, 45, 42, 36, 24], SH = (t) => (t - 13) * 0.46, SX0 = 43, SW = 4, SY = [-6, 8];

const J = await journey({
  page: "cooling", phase: "stack",
  fit: [[BRD.x, BRD.y + BRD.d, -3], [BRD.x + BRD.w, BRD.y + BRD.d, -3], [BRD.x + BRD.w, BRD.y, 0], [BRD.x, BRD.y, 0], [PX[0], PY, PTOP + 3], [PX[5], PY, PTOP + 3]],
  azimuth: 66, elevation: 24, width: 760, height: 540, pad: 14,
});
const { k, P, at, L, D, poly, card, write, range, wrap, box, slab, cyl, top, outline, area, onX, onY, CSS } = scene(J);
const xz = (pts, y = 0) => poly(pts.map(([x, z]) => [x, y, z]), true);
const cut = (pts, y = 0, cls = "") => `<path class="kb-cut ${cls}" d="${xz(pts, y)}"/>`;
const rect = (x0, x1, z0, z1) => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
const circ = (x, z, r, y = 0) => xz(range(36, (i) => [x + r * Math.cos((i / 36) * 2 * Math.PI), z + r * Math.sin((i / 36) * 2 * Math.PI)]), y);

// ---------- board and socket ----------
function board() {
  const out = [`<path class="iso-halo" d="${k.haloOf(BRD, -4, 2, P)}"/>`, wrap("kb-board", slab(BRD, -3, 3, "hi", { steps: 4, inner: L(k.sideSeam(BRD, -1.5, P, 4), { tone: "lo" }) }))];
  const tr = range(9, (i) => top([[-26 + i * 6.4, 20], [-26 + i * 6.4, 27]], 0));
  out.push(L(tr.join(""), { tone: "lo" }));
  // small parts around the socket
  for (const [x, y] of [[-38, 2], [-38, 7], [-38, 12]]) out.push(wrap("kb-metal", slab(box(x, y, 1, 2, 0.1), 0, 1.4, "hi", { crease: "none" })) + slab(box(x + 1, y, 1.6, 2, 0.1), 0, 1.4, "hi", { crease: "none" }) + wrap("kb-metal", slab(box(x + 2.6, y, 1, 2, 0.1), 0, 1.4, "hi", { crease: "none" })));
  return out.join("");
}
function socket() {
  const s = { x: -27.5, y: -23, w: 55, d: 43, r: 1.6 };
  const out = [slab(s, 0, Z.socket, "hi", { bevel: 0.3, inner: L(k.sideSeam(s, 1.6, P, 2), { tone: "lo" }) })];
  // clamping frame at the near edge, with its screw and lever
  out.push(wrap("kb-metal", slab(box(-26.5, 17.2, 53, 2, 0.5), Z.socket, 1.6, "hi") + slab(box(24.8, -20, 2, 37, 0.5), Z.socket, 1.6, "hi")));
  return out.join("");
}
function substrate() {
  const p = { x: -22.5, y: -18.75, w: 45, d: 35, r: 0.8 };
  const caps = range(5, (i) => slab(box(-19 + i * 2.6, 9.5, 1.5, 2.6, 0.1), Z.sub, 0.9, "hi", { crease: "none" })).concat(range(5, (i) => slab(box(8 + i * 2.6, 9.5, 1.5, 2.6, 0.1), Z.sub, 0.9, "hi", { crease: "none" })));
  return (slab(p, Z.socket, Z.sub - Z.socket, "hi", { inner: L(k.sideSeam(p, Z.socket + 1.1, P, 2), { tone: "lo" }) })) + L(outline(k.insetPlan(p, 1.4), Z.sub), { tone: "faint" }) + area("gold", top([[-21.3, 15], [-18.6, 15], [-21.3, 12.3]], Z.sub, true)) + caps.join("");
}

// ---------- chip, solder, lid ----------
const LID = [-19.5, 19.5], LR = 3.4; // rim width
function lidBack() {
  // what the section leaves behind: the rim at the back, the inside wall
  const out = [`<path class="kb-deep" d="${onY(-12, LID[0], LID[1], Z.sub, Z.lid - 4)}"/>`, slab(box(LID[0], -16, LR, 16, 0.1), Z.sub, 4.6, "hi", { crease: "none" }), slab(box(LID[1] - LR, -16, LR, 16, 0.1), Z.sub, 4.6, "hi", { crease: "none" })];
  return card("heat-spreader", out.join(""));
}
function chip() {
  const b = range(12, (i) => cyl(-11 + i * 2, 4.7, 0.55, Z.sub, Z.die - Z.sub, "hi", { steps: 10, crease: "none" }));
  const out = [wrap("kb-light", b.join("")), slab(box(-11.9, -5.4, 23.8, 10.8, 0.1), Z.die, Z.dieT - Z.die, "hi", { inner: L(onY(5.4, -11.9, 11.9, Z.die + 0.5, Z.die + 0.5), { tone: "mid" }) })];
  return card("silicon-die", wrap("st-die", out.join(""))) + card("solder-layer", wrap("kb-metal", slab({ x: -11.4, y: -5, w: 22.8, d: 7.6, r: 0.8 }, Z.dieT, Z.sol - Z.dieT, "hi", { steps: 4 })));
}
function lidTop() {
  const t0 = Z.sol;
  const c = [[LID[0], Z.sub], [LID[0] + LR, Z.sub], [LID[0] + LR, t0], [LID[1] - LR, t0], [LID[1] - LR, Z.sub], [LID[1], Z.sub], [LID[1], Z.lid], [LID[0], Z.lid]];
  return card("heat-spreader", slab(box(LID[0], -16, 39, 16, 0.1), t0, Z.lid - t0, "hi", { crease: "none" }) + cut(c));
}
function paste() {
  const p = slab({ x: -18.6, y: -15, w: 37.2, d: 15, r: 0.1 }, Z.lid, Z.paste - Z.lid, "hi", { crease: "none" });
  const f = rect(-18.6, 18.6, Z.lid, Z.paste);
  // grains in the section
  const g = range(74, (i) => at([-18.2 + i * 0.5, 0, Z.lid + 0.3 + ((i * 7) % 5) * 0.17]));
  return card("thermal-paste", wrap("st-paste", p + cut(f, 0, "st-pastecut")) + D(g, { size: 0.7, tone: "hi" }));
}

// ---------- base and heat pipes ----------
function pipeUp(x) {
  // out of the back of the base, a quarter turn, then straight up; cut open at the top
  const pts = [[x, -19, PZ], ...range(9, (i) => { const a = (i / 8) * (Math.PI / 2), R = 6; return [x, PY + 6 - R * Math.sin(a), PZ + R - R * Math.cos(a)]; }), [x, PY, PTOP]];
  const w = PR * k.cameraOf(P).k, c = pts.slice(-1)[0];
  const q = pts.map(at), body = [];
  body.push(`<path class="st-pipe-edge" style="stroke-width:${(2 * w).toFixed(2)}px" d="${k.pathOf(q)}"/><path class="st-pipe" style="stroke-width:${(2 * w - 1.3).toFixed(2)}px" d="${k.pathOf(q)}"/><path class="st-pipe-lit" style="stroke-width:${(w * 0.5).toFixed(2)}px" d="${k.pathOf(q.map(([a, b]) => [a - w * 0.3, b]))}"/>`);
  body.push(`<path class="kb-cut" d="${k.ring(c[0], c[1], PR, PTOP, P, 32)}"/>`, `<path class="st-wick" d="${k.ring(c[0], c[1], PR - 0.45, PTOP, P, 32)}"/>`, area("hole", k.ring(c[0], c[1], PR - 1.2, PTOP, P, 28)));
  return card("heat-pipe", body.join(""));
}
function base() {
  const out = [slab(box(-22, -20, 44, 20, 0.1), Z.paste, Z.base - Z.paste, "hi", { crease: "none" }), cut(rect(-22, 22, Z.paste, Z.base))];
  return card("cooler-base", wrap("st-cu", out.join("")));
}
const pipeCut = (x) => card("heat-pipe", `<path class="kb-cut st-tube" d="${circ(x, PZ, PR)}"/><path class="st-wick" d="${circ(x, PZ, PR - 0.45)}"/>${area("hole", circ(x, PZ, PR - 1.2))}`);
function clamp() {
  const p = { x: -19, y: -18, w: 38, d: 18, r: 0.1 };
  return card("cooler-base", slab(p, Z.base, Z.clamp - Z.base, "hi", { crease: "mid" }) + cut(rect(-19, 19, Z.base, Z.clamp)));
}
// ---------- bar, screws, springs ----------
const spring = (x, y, r, z0, z1, n, front) => {
  const a0 = Math.atan2(k.towardViewer(P)[1], k.towardViewer(P)[0]) - Math.PI / 2;
  const d = range(n, (t) => poly(range(17, (i) => { const f = (i / 16) * Math.PI + (front ? 0 : Math.PI); return [x + r * Math.cos(a0 + f), y + r * Math.sin(a0 + f), z0 + ((t + (front ? 0 : 0.5) + (i / 16) * 0.5) / n) * (z1 - z0)]; }))).join("");
  return `<path class="st-coil-edge" d="${d}"/><path class="st-coil${front ? "" : " st-back"}" d="${d}"/>`;
};
const BZ = Z.clamp, BT = 3, SP = [BZ + BT, BZ + BT + 9];
const ym = (BY[0] + BY[1]) / 2;
const post = (x) => card("mounting-pressure", wrap("st-post", cyl(x, ym, 3.4, 0, 1.6, "hi", { steps: 6 }) + cyl(x, ym, 2.3, 1.6, BZ - 1.6, "hi", { steps: 24, inner: L(range(4, (i) => k.sideArc(x, ym, 2.3, 4 + i * 1.2, P, 16)).join(""), { tone: "lo" }) })));
const bar = () => card("mounting-pressure", wrap("kb-metal", slab({ x: -SCR - 5, y: BY[0], w: 2 * SCR + 10, d: BY[1] - BY[0], r: 3.4 }, BZ, BT, "hi", { steps: 6, bevel: 0.3 })));
const screw = (x) => card("mounting-pressure", spring(x, ym, 2.9, SP[0], SP[1], 5, false) + wrap("st-post", cyl(x, ym, 1.4, SP[0], SP[1] - SP[0], "hi", { steps: 20, crease: "none" })) + spring(x, ym, 2.9, SP[0], SP[1], 5, true)
  + wrap("kb-light", cyl(x, ym, 3.8, SP[1], 2.6, "hi", { steps: 32, bevel: 0.3 })) + L(top([[x - 2.2, ym], [x + 2.2, ym]], SP[1] + 2.6) + top([[x, ym - 2.2], [x, ym + 2.2]], SP[1] + 2.6), { tone: "hi" }) );

// ---------- the staircase of temperatures ----------
function stairs() {
  const out = [slab({ x: SX0 - 2, y: SY[0] - 2, w: SW * 9 + 4 - 4, d: SY[1] - SY[0] + 4, r: 1.2 }, 0, 1, "hi", { steps: 4 })];
  TEMPS.forEach((t, i) => {
    const x = SX0 + i * SW - 1, h = SH(t);
    out.push(card(i > 6 ? "thermal-budget" : "thermal-resistance thermal-budget", wrap(`st-step`, slab(box(x, SY[0], SW, SY[1] - SY[0], 0.1), 1, h, "hi", { crease: "mid" })) + `<path class="st-warm" style="fill-opacity:${((t - 22) / 62).toFixed(2)}" d="${top([[x, SY[0]], [x + SW, SY[0]], [x + SW, SY[1]], [x, SY[1]]], 1 + h, true)}"/>`));
  });
  return out.join("");
}

const HOT = [-4, 0];
const stepTop = (i, dy = 0) => [SX0 + i * SW + 1, SY[1] - 3 + dy, 1 + SH(TEMPS[i])];
const BODY = [
  board(), socket(), ...PX.map(pipeUp), substrate(), post(-SCR), lidBack(), chip(), lidTop(), paste(), base(), ...PX.map(pipeCut), clamp(), post(SCR), bar(), screw(-SCR), screw(SCR), stairs(),
];
write({
  file: "stack", fig: "Fig 2", title: "De la puce à la base",
  label: "Un processeur dans son socket, sous la base d'un refroidisseur, le tout coupé en deux. On voit de bas en haut le boîtier, la puce, une fine couche de soudure, le capot de cuivre, la pâte et le bloc de cuivre traversé par six caloducs, qui remontent à l'arrière. Une barre et deux vis à ressort serrent l'ensemble. À droite, un escalier de neuf marches descend comme les températures.",
  caption: "La coupe s'arrête au milieu : la puce, laissée entière, dépasse à l'avant. Les couches minces sont épaissies pour être visibles : la pâte ne fait en réalité que 0,04 mm, la soudure quelques dixièmes. L'escalier, à droite, donne les neuf températures du trajet, de 72 °C pour le point chaud à 24 °C pour l'air ; sa hauteur part de 13 °C.",
  body: [`<g class="kb st">`, ...BODY, `</g>`],
  paths: {
    r06: [[HOT[0], 2, Z.dieT - 0.4], [HOT[0], 0, Z.dieT + 0.3], [HOT[0], 0, Z.sol + 0.6]],
    r07: [[HOT[0], 0, Z.sol], [HOT[0], 0, Z.sol + 2], [HOT[0] - 9, 0, Z.lid]],
    r08: [[-13, 0, Z.lid - 0.6], [-13, 0, Z.paste + 0.6]],
    r09: [[-13, 0, Z.paste], [-12.5, 0, PZ - 3], [-10.5, 0, PZ], [-10.5, -18, PZ], [-10.5, PY, PZ + 6], [-10.5, PY, PTOP]],
    r10: TEMPS.flatMap((_, i) => (i ? [[SX0 + (i - 1) * SW + 2.9, SY[1] - 3, 1 + SH(TEMPS[i - 1])], [SX0 + i * SW - 1, SY[1] - 3, 1 + SH(TEMPS[i])], stepTop(i)] : [stepTop(0)])),
  },
  readouts: { r06: "58 → 55 °C", r07: "55 → 49 °C", r08: "49 → 45 °C", r09: "45 → 42 °C", r10: "0,384 °C/W × 125 W = 48 °C" },
  holds: { r06: 1.4, r07: 1.4, r08: 1.4, r10: 1.4 },
  anchors: {
    "solder-layer": [9, 2.6, Z.sol], "silicon-die": [8, 5.4, Z.die + 1], "heat-spreader": [17.8, 0, Z.lid - 2], "thermal-paste": [4, 0, Z.paste - 0.6],
    "mounting-pressure": [SCR, ym, SP[1] + 2.6], "cooler-base": [21, 0, PZ - 1], "heat-pipe": [PX[1], PY, PTOP], "thermal-resistance": stepTop(1), "thermal-budget": stepTop(7),
  },
  extraCss: `<style>${CSS}
.hwf-figure .st-cu .iso-top,.hwf-figure .st-cu .iso-shade[data-shade]{fill:color-mix(in srgb,var(--anatomy-top) 82%,var(--anatomy-hi))}
.hwf-figure .st-cu .kb-cut{fill:color-mix(in srgb,var(--anatomy-top) 58%,var(--anatomy-mid))}
.hwf-figure .st-tube{fill:var(--anatomy-hi)}
.hwf-figure .st-step .iso-shade[data-shade="0"],.hwf-figure .st-step .iso-shade[data-shade="1"]{fill:var(--anatomy-top)}
.hwf-figure .st-step .iso-shade[data-shade="2"],.hwf-figure .st-step .iso-shade[data-shade="3"]{fill:color-mix(in srgb,var(--anatomy-top) 76%,var(--anatomy-mid))}
.hwf-figure .hwf-card[data-on] .st-step .iso-shade[data-shade]{fill:var(--anatomy-lit-shade)}
.hwf-figure .st-post .iso-shade[data-shade="0"]{fill:var(--anatomy-shade-3)}
.hwf-figure .st-post .iso-shade[data-shade="1"]{fill:var(--anatomy-top)}
.hwf-figure .st-post .iso-shade[data-shade="2"],.hwf-figure .st-post .iso-shade[data-shade="3"]{fill:color-mix(in srgb,var(--anatomy-top) 66%,var(--anatomy-hi))}
.hwf-figure .hwf-card[data-on] .st-post .iso-shade[data-shade]{fill:var(--anatomy-lit-shade)}
.hwf-figure .hwf-card[data-on] .st-post .iso-shade[data-shade="3"],.hwf-figure .hwf-card[data-on] .st-post .iso-shade[data-shade="2"]{fill:var(--anatomy-lit-top)}
.hwf-figure .st-wick{fill:var(--anatomy-lo);stroke:var(--anatomy-hi);stroke-width:.5px;stroke-dasharray:.8 1.1}
.hwf-figure .st-pastecut{fill:var(--anatomy-lo)}
.hwf-figure .st-die .iso-shade[data-shade],.hwf-figure .st-die .iso-top{fill:color-mix(in srgb,var(--anatomy-red) 38%,var(--anatomy-top))}
.hwf-figure .st-pipe-edge{vector-effect:none;fill:none;stroke:var(--anatomy-hi);stroke-linejoin:round}
.hwf-figure .st-pipe{vector-effect:none;fill:none;stroke:color-mix(in srgb,var(--anatomy-top) 72%,var(--anatomy-hi));stroke-linejoin:round}
.hwf-figure .st-pipe-lit{vector-effect:none;fill:none;stroke:color-mix(in srgb,var(--anatomy-top) 45%,var(--anatomy-hi));stroke-linejoin:round}
.hwf-figure .st-coil,.hwf-figure .st-coil-edge{fill:none;stroke-linecap:round}
.hwf-figure .st-coil-edge{stroke:var(--anatomy-shade-0);stroke-width:4px}
.hwf-figure .st-coil{stroke:var(--anatomy-hi);stroke-width:2.4px}
.hwf-figure .st-back{stroke:var(--anatomy-lo)}
.hwf-figure .st-warm{fill:var(--anatomy-red)}
.hwf-figure .hwf-card[data-on] .st-pipe{stroke:var(--anatomy-lit-top)}
.hwf-figure .hwf-card[data-on] .st-pipe-lit{stroke:color-mix(in srgb,var(--anatomy-lit-top) 60%,var(--anatomy-lit))}
.hwf-figure .hwf-card[data-on] .st-pipe-edge,.hwf-figure .hwf-card[data-on] .st-coil{stroke:var(--anatomy-lit)}
.hwf-figure .hwf-card[data-on] .st-cu .kb-cut{fill:var(--anatomy-lit-top)}
.hwf-figure .hwf-card[data-on] .st-tube{fill:var(--anatomy-lit)}
</style>`,
  en: {
    title: "From the chip to the base",
    label: "A processor in its socket under the base of a cooler, all cut in half. From the bottom up: the package, the chip, a thin layer of solder, the copper lid, the paste, and the copper block crossed by six heat pipes, which rise at the back. A bar and two sprung screws press everything together. On the right, a staircase of nine steps goes down like the temperatures.",
    caption: "The section stops halfway: the chip, left whole, sticks out in front. The thin layers are thickened so that they can be seen: the paste is really only 0.04 mm, the solder a few tenths. The staircase on the right gives the nine temperatures of the journey, from 72 °C for the hot spot to 24 °C for the air; its height starts at 13 °C.",
    readouts: { r06: "58 → 55 °C", r07: "55 → 49 °C", r08: "49 → 45 °C", r09: "45 → 42 °C", r10: "0.384 °C/W × 125 W = 48 °C" },
  },
});
