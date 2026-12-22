// Phase « Du câble au pointeur » (m21–m25) of the mouse page journey, framed by ../journey.mjs.
// The object: the whole table. The mouse and its cable, the computer, the screen, and in front of the
// screen the separate sheet that carries the pointer. On the table, models of what travels: the
// controller, the eight bytes of one report, two curves of acceleration, the thinning pictures of a
// mouse falling asleep, the fifty reports of the movement and the 23 milliseconds of the trip.
// The pointer moves by 197 pixels of 1,920 on the screen; the reports are 47 fours and 3 threes.
import { journey } from "../journey.mjs";
import { scene } from "./lib/common.mjs";

const J = await journey({
  page: "mouse", phase: "host",
  fit: [[-142, 94, -6], [-142, -94, 0], [146, 94, -6], [146, -94, 0], [-24, -70, 112], [136, -70, 112]],
  azimuth: 60, elevation: 32, width: 760, height: 490, pad: 12,
});
const { k, P, L, D, poly, card, write, range, wrap, box, slab, cyl, top, outline, area, onX, onY, extY, tube, curve, shell, edge, CSS } = scene(J);

const G = 4;
const table = () => { const p = box(-142, -94, 288, 188, 6); return `<path class="iso-halo" d="${k.haloOf(p, -6, G, P)}"/>${slab(p, -6, 6 + G, "hi", { bevel: 0.8 })}${L(outline(k.insetPlan(p, 3), G), { tone: "lo" })}`; };
const plate = (x, y, w, d) => slab(box(x, y, w, d, 2), G, 2, "hi", { steps: 3 }), Z = G + 2;

// ---------- the mouse on its mat, the cable, the computer ----------
const M = [-102, 26];
const mat = () => slab(box(-136, -34, 68, 122, 4), G, 1.4, "hi", { steps: 4 }) + L(outline(box(-134, -32, 64, 118, 3), G + 1.4), { tone: "lo" });
const mouse = () => card("sleep-modes", shell([M[0], M[1], G + 2], 0.82, { id: "ho" }));
const cable = curve([[M[0], M[1] - 47, G + 6], [M[0], M[1] - 58, G + 3.4], [M[0] + 12, M[1] - 66, G + 2.4], [M[0] + 8, M[1] - 74, G + 3], [M[0] + 2, M[1] - 78, G + 8]], 10);
function computer() {
  const p = box(-134, -90, 64, 38, 4), o = [], z = G + 26, y = p.y + p.d;
  o.push(slab(p, G + 1, 25, "hi", { steps: 5, bevel: 0.8 }), L(range(12, (i) => top([[p.x + 12 + i * 3.6, p.y + 8], [p.x + 12 + i * 3.6, p.y + 30]], z)).join(""), { tone: "mid" }));
  // ports: two USB, one round button with its light
  for (const x of [-104.4, -120]) o.push(area("hole", onY(y + 0.05, x, x + 9, G + 8, G + 12.4)), area("gold", onY(y + 0.06, x + 1, x + 8, G + 9, G + 10.4)), L(onY(y + 0.07, x, x + 9, G + 8, G + 12.4), { tone: "hi" }));
  o.push(L(k.sideRing([-80, y + 0.05, G + 13], 3.4, "y", P, 24), { tone: "hi" }), area("hi", onY(y + 0.06, -81, -79, G + 12, G + 14)));
  return card("mouse-driver", o.join(""));
}
const plug = () => card("mouse-cable", tube([...cable].reverse(), 1.6, { tone: "hi", cls: "kb-light" }) + wrap("kb-metal", slab(box(-103.6, -52, 7.4, 6, 0.6), G + 7.4, 5, "hi")));

// ---------- the screen and the sheet of the pointer ----------
const SC = { x0: -18, x1: 132, z0: 24, z1: 108.4, y: -70 }, PXW = 150 / 1920;
const inS = (px, py, y) => [SC.x0 + px * PXW, y, SC.z1 - py * PXW];
const quad = (px, py, w, h, y) => poly([inS(px, py, y), inS(px + w, py, y), inS(px + w, py + h, y), inS(px, py + h, y)], true);
function screen() {
  const o = [], y = SC.y;
  o.push(slab(box(30, -88, 54, 26, 4), G, 2, "hi", { steps: 4 }), slab(box(51, -82, 12, 5, 1), G + 2, 26, "hi"));
  o.push(slab(box(SC.x0 - 3, y - 5, 156, 5, 1), SC.z0 - 3, SC.z1 - SC.z0 + 6, "hi", { crease: "mid" }));
  o.push(`<path class="ho-glass" d="${quad(0, 0, 1920, 1080, y + 0.05)}"/>`);
  // a desktop: a bar, two windows, icons
  const win = (a, b, w, h, rows) => `<path class="kb-mid" d="${quad(a, b, w, h, y + 0.08)}"/><path class="kb-pad" d="${quad(a, b, w, 60, y + 0.09)}"/>` + area("deep", quad(a + 30, b + 100, w * 0.3, h - 140, y + 0.09)) + area("gold", range(rows, (i) => quad(a + w * 0.3 + 70, b + 110 + i * 74, w * (0.34 + 0.24 * ((i * 5) % 3) / 2), 22, y + 0.1)).join("")) + L(quad(a, b, w, h, y + 0.1), { tone: "hi" });
  o.push(win(180, 130, 820, 640, 6), win(1080, 300, 700, 560, 5), area("pad", quad(0, 1020, 1920, 60, y + 0.08)), area("hi", range(7, (i) => quad(620 + i * 100, 1034, 34, 34, y + 0.1)).join("")), L(quad(0, 0, 1920, 1080, y + 0.1), { tone: "mid" }));
  return card("motion-latency", o.join(""));
}
const YP = -44, HOT = [800, 490]; // the sheet, and where the pointer starts
const arrow = (px, py, s = 11) => poly([[0, 0], [0, 16], [3.8, 12.4], [6.4, 18], [8.8, 17], [6.2, 11.4], [11.2, 11.2]].map(([a, b]) => inS(px + a * s, py + b * s, YP + 0.1)), true);
function sheet() {
  const o = [`<path class="ho-sheet" d="${quad(0, 0, 1920, 1080, YP)}"/>`, edge(quad(0, 0, 1920, 1080, YP), "hi")];
  o.push(L(poly([inS(0, 0, YP), inS(0, 0, SC.y)]) + poly([inS(1920, 0, YP), inS(1920, 0, SC.y)]) + poly([inS(1920, 1080, YP), inS(1920, 1080, SC.y)]), { tone: "mid" }));
  for (const [i, t] of [[0, 0], [1, 66], [2, 131], [3, 197]]) o.push(`<path class="ho-arrow" data-ghost="${i}" d="${arrow(HOT[0] + t, HOT[1])}"/>`);
  return card("pointer-plane", o.join(""));
}

// ---------- the controller and one report ----------
function controller() {
  const o = [wrap("kb-board", slab(box(-58, -26, 36, 32, 1.5), G, 2, "hi", { steps: 3 }))], c = box(-49, -18, 17, 15, 1);
  o.push(L(range(4, (i) => top([[c.x - 1, c.y + 3 + i * 3], [-58, c.y + 3 + i * 3]], Z)).join("") + range(2, (i) => top([[c.x + c.w, c.y + 5 + i * 3], [-22, c.y + 5 + i * 3]], Z)).join(""), { tone: "hi" }));
  for (let i = 0; i < 6; i++) o.push(wrap("kb-metal", slab(box(c.x + 1.2 + i * 2.5, c.y - 2, 1.3, 2.4, 0), Z, 0.9, "hi", { crease: "none" })));
  o.push(slab(c, Z, 3.4, "hi", { bevel: 0.6 }));
  for (let i = 0; i < 6; i++) o.push(wrap("kb-metal", slab(box(c.x + 1.2 + i * 2.5, c.y + c.d, 1.3, 2.2, 0), Z, 0.9, "hi", { crease: "none" })));
  o.push(L(k.ring(c.x + 3, c.y + c.d - 3, 1.1, Z + 3.4, P, 14) + outline(k.insetPlan(c, 4), Z + 3.4), { tone: "mid" }), wrap("kb-metal", slab(box(-30, -22, 5, 3, 0.8), Z, 2, "hi") + slab(box(-30, 0, 3, 2, 0.2), Z, 1.4, "hi")));
  return card("mouse-controller", o.join(""));
}
// eight bytes, one peg per bit; a raised peg is a 1: 00 00 04 00 00 00 00 00
const BX = -10, BY = -30;
function report() {
  const o = [plate(BX - 4, BY - 3, 134, 34)], bytes = [0, 0, 4, 0, 0, 0, 0, 0], gap = [0, 0, 3, 3, 6, 6, 9, 12];
  bytes.forEach((v, n) => {
    const x = BX + n * 14 + gap[n];
    o.push(wrap(n === 2 || n === 3 ? "kb-metal" : "", slab(box(x, BY, 13, 28, 1), Z, 2.4, "hi", { crease: "mid" })));
    for (let b = 7; b >= 0; b--) { const on = (v >> b) & 1, cx = x + 3.6 + (b % 2 ? 0 : 5.8), cy = BY + 4 + (3 - Math.floor(b / 2)) * 6.6; o.push(on ? wrap("kb-light", cyl(cx, cy, 2.2, Z + 2.4, 9, "hi", { steps: 18 })) : area("deep", k.ring(cx, cy, 1.9, Z + 2.45, P, 16)) + L(k.ring(cx, cy, 1.9, Z + 2.45, P, 16), { tone: "mid" })); }
  });
  return card("motion-report", o.join(""));
}

// ---------- the curves, the sleeping mouse ----------
const CX = -52, CY = 14;
function curves() {
  const o = [plate(CX, CY, 62, 32)], q = (u, v) => [CX + 6 + u * 50, CY + 27 - v * 22, Z + 0.05];
  o.push(L(poly([q(0, 1), q(0, 0), q(1, 0)]), { tone: "mid" }), L(range(4, (i) => poly([q((i + 1) / 4, 0), q((i + 1) / 4, 1)])).join("") + range(3, (i) => poly([q(0, (i + 1) / 3), q(1, (i + 1) / 3)])).join(""), { tone: "lo" }));
  o.push(`<path class="ho-flat" d="${poly([q(0, 0.36), q(1, 0.36)])}"/>`, `<path class="ho-curve" d="${poly(range(31, (i) => { const u = i / 30; return q(u, 0.14 + 0.74 / (1 + Math.exp(-9 * (u - 0.48)))); }))}"/>`);
  return card("pointer-acceleration", o.join(""));
}
const SX = 22;
function asleep() {
  const o = [plate(SX, CY, 102, 32)], xs = [0, 3, 6, 9, 12, 15, 18, 24, 30, 36, 47, 58, 76, 92];
  o.push(L(top([[SX + 4, CY + 26], [SX + 98, CY + 26]], Z + 0.05), { tone: "mid" }));
  xs.forEach((x, i) => o.push(wrap(i < 7 ? "kb-light" : i < 10 ? "kb-metal" : "", slab(box(SX + 5 + x, CY + 6, 1.4, 18, 0), Z, 9, "hi", { crease: "none" }))));
  return card("sleep-modes", o.join(""));
}

// ---------- fifty reports, twenty-three milliseconds ----------
const RX = -58, RY = 52, PITCH = 3.72, sizes = range(50, (i) => Math.round((i + 1) * 196.85 / 50) - Math.round((i * 196.85) / 50));
function rail() {
  const o = [plate(RX - 5, RY - 2, 196, 14)];
  sizes.forEach((v, i) => o.push(wrap(v === 4 ? "kb-metal" : "kb-light", slab(box(RX + i * PITCH, RY + 1.4, 2.6, 7, 0.2), Z, v * 2 - 0.5, "hi", { crease: "none" }))));
  return card("polling-rate", o.join(""));
}
const MS = [0.25, 0.25, 0.5, 0.4, 8.3, 8.3, 5], U = 8.05, TY = 72;
function trip() {
  const o = [plate(RX - 5, TY - 2, 196, 18)]; let x = RX;
  MS.forEach((m, i) => { o.push(wrap(i < 4 ? "kb-light" : i % 2 ? "kb-metal" : "", slab(box(x + 0.15, TY + 1, m * U - 0.3, 8, 0.2), Z, i < 4 ? 10 : 5, "hi", { crease: "mid" }))); x += m * U; });
  o.push(L(range(24, (i) => top([[RX + i * U, TY + 14], [RX + i * U, TY + (i % 5 ? 12 : 10.4)]], Z + 0.05)).join(""), { tone: "hi" }));
  return card("motion-latency", o.join(""));
}

const tip = (t) => inS(HOT[0] + t, HOT[1], YP);
write({
  file: "host", fig: "Fig 5", title: "Du câble au pointeur",
  label: "Une table. À gauche, la souris sur son tapis, reliée par un câble court à un petit ordinateur. Au fond, un écran avec deux fenêtres ouvertes ; devant lui flotte une feuille transparente qui ne porte que la flèche, dessinée en quatre positions voisines. Sur la table, des maquettes : la puce du contrôleur ; huit plaques d'octets percées de trous, où une seule cheville est levée ; deux courbes d'accélération ; des lames de plus en plus espacées ; une file de cinquante lames presque égales ; et une règle de temps où quatre blocs minuscules précèdent trois longs.",
  caption: "Les huit octets d'un message : la seule cheville levée vaut 4. La file compte les 50 messages du geste, 47 grands et 3 petits. La règle du bas mesure 23 ms : 1,4 pour la souris, le câble et le système, 21,6 pour l'écran. La flèche est grossie, ses bonds sont à l'échelle de l'écran.",
  body: [`<g class="kb ho">`, table(), computer(), screen(), sheet(), mat(), plug(), controller(), report(), mouse(), curves(), asleep(), rail(), trip(), `</g>`],
  paths: {
    m21: [[-58, -10, Z + 0.4], [-48, -10, Z + 3.4], [-32, -10, Z + 3.4], [-14, -12, Z + 0.4], [BX + 31 + 9.4, BY + 17, Z + 11.4]],
    m22: [...range(26, (i) => [RX + i * 2 * PITCH + 1.3, RY + 5, Z + 8]).slice(0, 25), [RX + 49 * PITCH + 1.3, RY + 5, Z + 7.5], [RX + 49 * PITCH + 1.3, RY + 5, Z + 8, "hide"], [...cable[0], "hide"], ...cable.slice(1)],
    m23: [[-100, -52, G + 10], [-100, -70, G + 26], [CX + 6, CY + 27 - 8, Z], [CX + 6, CY + 27 - 8, Z, "hide"], [CX + 6, CY + 23, Z, "hide"], ...range(13, (i) => { const u = i / 12; return [CX + 6 + u * 50, CY + 27 - 22 * (0.14 + 0.74 / (1 + Math.exp(-9 * (u - 0.48)))), Z]; })],
    m24: [tip(0), tip(66), tip(131), tip(197)],
    m25: [[RX, TY + 5, Z + 10], [RX + 1.4 * U, TY + 5, Z + 10], [RX + 1.4 * U, TY + 5, Z + 5], [RX + 23 * U, TY + 5, Z + 5], [RX + 23 * U, TY + 5, Z + 5, "hide"], [SX + 5, CY + 15, Z + 9, "hide"], [SX + 5, CY + 15, Z + 9], [SX + 98, CY + 15, Z + 9]],
  },
  readouts: { m21: "00 00 04 00 00 00 00 00", m22: "47 × 4 + 3 × 3 = 197", m23: "197 points = 197 pixels ≈ 55 mm", m24: "3 images · bonds de ≈ 66 pixels", m25: "1,4 + 21,6 = 23 ms" },
  holds: { m22: 1.4, m24: 1.2, m25: 1.4 },
  anchors: {
    "mouse-controller": [-40, -10, Z + 3.4], "motion-report": [BX + 31 + 9.4, BY + 17, Z + 11.4], "polling-rate": [RX + 100, RY + 5, Z + 7.5], "mouse-cable": [-103, -36, G + 5],
    "mouse-driver": [-92, -70, G + 26], "pointer-acceleration": [CX + 42, CY + 9, Z], "pointer-plane": inS(1060, 495, YP), "motion-latency": [RX + 60, TY + 5, Z + 5], "sleep-modes": [SX + 40, CY + 15, Z + 9],
  },
  extraLive: `
const ghosts = [...svg.querySelectorAll('[data-ghost]')];
const at = (n) => ghosts.forEach((el, i) => el.setAttribute('opacity', i === n ? 1 : i < n ? 0.35 : 0));
function phaseShow() { at(3); }
function phaseFrame({ index, d, total, calm }) { if (index === 3) at(calm ? 3 : Math.min(3, Math.floor(Math.max(0, d / (total || 1)) * 4))); }
`,
  extraCss: `<style>${CSS}
.hwf-figure .ho-glass{fill:var(--anatomy-shade-3)}
.hwf-figure .ho-sheet{fill:var(--anatomy-mid);fill-opacity:.16}
.hwf-figure .ho-arrow{fill:var(--anatomy-hi);stroke:var(--anatomy-shade-0);stroke-width:1px;stroke-linejoin:round}
.hwf-figure .ho-curve,.hwf-figure .ho-flat{fill:none;stroke:var(--anatomy-hi);stroke-width:1.8px;stroke-linecap:round}
.hwf-figure .ho-flat{stroke-dasharray:4 3}
.hwf-figure .hwf-card[data-on] .ho-glass{fill:var(--anatomy-lit-shade)}
.hwf-figure .hwf-card[data-on] .ho-sheet{fill:var(--anatomy-lit);fill-opacity:.2}
.hwf-figure .hwf-card[data-on] .ho-arrow{fill:var(--anatomy-lit)}
.hwf-figure .hwf-card[data-on] .ho-curve,.hwf-figure .hwf-card[data-on] .ho-flat{stroke:var(--anatomy-lit)}
</style>`,
  en: {
    title: "From the cable to the pointer",
    label: "A table. On the left, the mouse on its mat, joined by a short cable to a small computer. At the back, a screen with two open windows; in front of it floats a transparent sheet that carries only the arrow, drawn in four neighbouring positions. On the table, models: the controller chip; eight byte tiles with holes, where a single peg is raised; two acceleration curves; blades set further and further apart; a line of fifty blades of almost equal height; and a time rule where four tiny blocks come before three long ones.",
    caption: "The eight bytes of a message: the only raised peg is worth 4. The line counts the 50 messages of the movement, 47 tall and 3 short. The rule at the bottom measures 23 ms: 1.4 for the mouse, the cable and the system, 21.6 for the screen. The arrow is enlarged; its jumps are to the scale of the screen.",
    readouts: { m21: "00 00 04 00 00 00 00 00", m22: "47 × 4 + 3 × 3 = 197", m23: "197 counts = 197 pixels ≈ 55 mm", m24: "3 images · jumps of ≈ 66 pixels", m25: "1.4 + 21.6 = 23 ms" },
  },
});
