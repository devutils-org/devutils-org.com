// Phase « Entre les deux rangées de contacts » (u05–u09) of the USB page journey, framed by ../journey.mjs.
// The object: a USB-C port on its board, its shell cut away in front, and the plug coming in, its upper half
// lifted. On the tongue, the twelve gold pads of row A; in the plug, the springs. In front, the same port
// seen from the mouth, with both rows. 1 world unit = 0.1 mm; x: the way the plug goes in, from right to left.
import { journey } from "../journey.mjs";
import { parts, CSS } from "./lib/parts.mjs";

const ZC = 16, N = 14; // the plane in the middle of the tongue; the nose of the plug at rest
const J = await journey({
  page: "usb", phase: "contacts",
  fit: [[-92, -50, 0], [-92, 52, -7], [-60, 122, -7], [40, 122, -7], [124, 48, 8], [126, -48, 24], [N + 30, -40, ZC + 58 + 12]],
  azimuth: 50, elevation: 38, width: 760, height: 540, pad: 14,
});
const { k, P, at, L, D, poly, card, write, range, m, slab, cyl, onX, onY, onZ, plan, fill, top, circle, prism, curve, wire, mlcc } = parts(J);


const TY = range(12, (i) => -27.5 + i * 5);
// what each of the twelve contacts of a row is for, seen from the mouth, left to right
const A = ["pow", "hs", "hs", "pow", "cc", "d", "d", "sbu", "pow", "hs", "hs", "pow"], B = ["pow", "hs", "hs", "pow", "sbu", "d", "d", "cc", "pow", "hs", "hs", "pow"];
const IDS = { pow: "mating-order contact-rows", hs: "high-speed-contacts contact-rows", d: "usb2-pair contact-rows", cc: "cc-contacts contact-rows", sbu: "contact-rows" };
// a stadium outline of half width a and half height b, from angle t0 to t1 (degrees, 180 = left, 270 = bottom, 360 = right)
const arc = (a, b, t0, t1, zc = ZC) => range(33, (i) => { const t = ((t0 + ((t1 - t0) * i) / 32) * Math.PI) / 180, c = Math.cos(t), s = Math.sin(t); return [(Math.abs(c) < 1e-9 ? 0 : Math.sign(c) * (a - b)) + b * c, zc + b * s]; });
const band = (a, b, w, t0, t1, zc) => [...arc(a, b, t0, t1, zc), ...arc(a - w, b - w, t0, t1, zc).reverse()];
const stadium = (a, b, zc) => arc(a, b, 0, 360 - 360 / 33, zc);

// ---------- the port ----------
const RA = 43.6, RB = 14.6, RW = 1.8, CUT = -40;
function board() {
  const o = [`<path class="iso-halo" d="${k.haloOf({ x: -92, y: -54, w: 88, d: 108, r: 2 }, -7, 7, P)}"/>`, m("pcb", slab(-92, -54, 88, 108, -7, 7 - 0.4, "hi", { r: 1.5 }))];
  o.push(L(TY.map((y, i) => top([[-68, y], [-76, y], [-82 - (i % 4) * 2, y * 1.25], [-92, y * 1.25]], -0.4)).join(""), { tone: "lo" }), fill("goldf", TY.map((y) => onZ(-0.35, -76, y - 1.2, -68, y + 1.2)).join("")));
  for (const y of [-48, 47]) for (const x of [-58, -20]) o.push(fill("tin", plan(x - 6, y - 3, 12, 6, -0.35, 2.6)));
  return card("usb-c-port", o.join(""));
}
const portBack = () => card("usb-c-port", m("metal", prism("x", band(RA, RB, RW, 178, 362), CUT, 0, { crease: "none" })) + m("metal", prism("x", stadium(RA, RB), -68, CUT, { hole: stadium(RA - RW, RB - RW), crease: "none" })) + fill("deep", poly(stadium(RA - RW, RB - RW).map(([y, z]) => [CUT, y, z]), true)));
const portLip = () => card("usb-c-port", m("metal", prism("x", band(RA, RB, RW, 292, 362), CUT, 0, { crease: "none", only: 32 })));
const legs = () => card("usb-c-port", [-58, -20].map((x) => m("metal", slab(x - 5, RA - 1.4, 10, 1.6, -0.4, ZC - 4, "hi", { r: 0.2 }))).join(""));

// ---------- the tongue ----------
const T0 = CUT, T1 = -5, TH = 3.5, TW = 33.5;
function tongue() {
  const o = [], z = ZC + TH + 0.03;
  const ring = [[T0, -TW], [T1 - 2, -TW], [T1, -TW + 2], [T1, TW - 2], [T1 - 2, TW], [-20, TW], [-20, TW - 2.4], [-27, TW - 2.4], [-27, TW], [T0, TW]];
  o.push(card("usb-c-port", m("body", k.solidSvg(k.extrude(ring, ZC - TH, 2 * TH, P, { convex: false }), { tone: "hi", crease: "mid" })) + `<path class="u-tin" d="${onX(T1 + 0.02, -TW + 3, ZC - 0.6, TW - 3, ZC + 0.6)}"/>`));
  TY.forEach((y, i) => {
    const long = A[i] === "pow", x1 = long ? -8 : -14, w = long ? 1.9 : 1.45;
    o.push(card(IDS[A[i]], `<path class="u-goldf" d="${onZ(z, CUT + 1, y - w, x1, y + w)}"/>` + L(onZ(z, CUT + 1, y - w, x1, y + w), { tone: long ? "hi" : "mid" })));
  });
  return o.join("");
}

// ---------- the plug, upper half lifted ----------
const PA = 41.2, PB = 12, PW = 1.5, SX = 62; // nose position at rest, length of its shell
function plugBack() {
  const o = [card("usb-c-plug", m("light", prism("x", band(PA, PB, PW, 178, 362), N, N + SX, { crease: "none" })))];
  // the lower comb: each spring rises to a rounded tip that will press under the tongue
  const zf = ZC - PB + PW;
  o.push(card("usb-c-plug", m("dark", slab(N + 42, -34, 20, 68, zf, 7.4, "mid", { r: 0.4 }))));
  TY.forEach((y) => o.push(card("usb-c-plug", `<path class="u-goldf" d="${poly([[N + 42, y - 1.3, zf + 2.4], [N + 14, y - 1.3, zf + 5.6], [N + 14, y + 1.3, zf + 5.6], [N + 42, y + 1.3, zf + 2.4]], true)}${poly([[N + 14, y - 1.3, zf + 5.6], [N + 7, y - 1.3, zf + 3], [N + 7, y + 1.3, zf + 3], [N + 14, y + 1.3, zf + 5.6]], true)}"/>` + L(poly([[N + 42, y + 1.3, zf + 2.4], [N + 14, y + 1.3, zf + 5.6], [N + 7, y + 1.3, zf + 3]]), { tone: "hi" }))));
  // side latches
  for (const s of [-1, 1]) o.push(card("usb-c-plug", m("metal", slab(N + 14, s > 0 ? 34 : -36.4, 28, 2.4, ZC - 4, 5, "hi", { r: 0.3 }))));
  return o.join("");
}
function plugFront() {
  const o = [], X = N + SX;
  o.push(card("usb-c-plug", m("light", prism("x", band(PA, PB, PW, 292, 362), N, X, { crease: "none", only: 32 }))));
  // paddle board, then the moulded grip and the cable
  o.push(card("usb-c-plug", m("over", prism("x", arc(50, 22, 0, 349), X - 2, X + 46, { crease: "none" })) + L(range(5, (i) => top([[X + 24 + i * 4, -20], [X + 24 + i * 4, 20]], ZC + 22.1)).join(""), { tone: "lo" })));
  const T = (pts) => top(pts.map(([u, v]) => [X + 10 + v, u]), ZC + 22.1);
  o.push(card("usb-c-plug", `<path class="u-ink" d="${T([[-9, 0], [9, 0]])}${T([[-4.4, 0], [-0.4, 4.6], [3.4, 4.6]])}${T([[-2, 0], [2, -4.6], [5.4, -4.6]])}"/>`));
  o.push(card("usb-c-plug", m("over", prism("x", circle(0, ZC, 14, 36), X + 46, X + 58, { crease: "none" }))));
  return o.join("");
}
// the upper half, lifted above its place
const LIFT = 58, LX = 30;
function plugLid() {
  const o = [];
  o.push(L([N + 2, N + SX - 2].map((x) => poly([[x, PA - 1, ZC + 1], [x + LX, PA - 1, ZC + LIFT]])).join(""), { tone: "mid", dashed: true }));
  o.push(m("light", prism("x", band(PA, PB, PW, -2, 182, ZC + LIFT), N + LX, N + SX + LX, { crease: "none", only: 31 })));
  o.push(L(top([[N + SX - 14 + LX, -26], [N + SX - 14 + LX, 26]], ZC + LIFT + PB + 0.05), { tone: "mid" }));
  for (const y of [-18, 18]) o.push(fill("void", plan(N + 30 + LX, y - 4, 10, 8, ZC + LIFT + PB + 0.05, 1.4)));
  return card("usb-c-plug", o.join(""));
}

// ---------- the same port, seen from its mouth ----------
const F = { x: -10, y0: 88, y1: 114 }, FZ = 15;
function face() {
  const o = [], sh = (r) => r.map(([u, z]) => [F.x + u, z]), y = F.y1 + 0.05;
  o.push(`<path class="iso-halo" d="${k.haloOf({ x: F.x - 54, y: F.y0 - 6, w: 108, d: 40, r: 2 }, -7, 7, P)}"/>`);
  o.push(card("usb-c-port", m("pcb", slab(F.x - 54, F.y0 - 6, 108, 38, -7, 6.6, "hi", { r: 1.5 })) + [-49, 48].map((u) => fill("tin", plan(F.x + u - 3.4, F.y0 + 6, 7, 12, -0.35, 2.6))).join("") + [-20, -8, 26, 34].map((u) => mlcc(F.x + u, F.y1 + 10, -0.4, 2.2)).join("")));
  o.push(card("usb-c-port", m("metal", prism("y", sh(stadium(RA, RB, FZ)), F.y0, F.y1, { hole: sh(stadium(RA - RW, RB - RW, FZ)), crease: "none", face: "u-rim" })) + fill("void", poly(sh(stadium(RA - RW, RB - RW, FZ)).map(([x, z]) => [x, F.y1, z]), true))));
  o.push(card("usb-c-port", `<path class="u-tongue" d="${onY(y, F.x - TW, FZ - TH, F.x + TW, FZ + TH)}"/>` + L(onY(y, F.x - TW, FZ - TH, F.x + TW, FZ + TH), { tone: "hi" }) + L(onY(y, F.x - TW + 2, FZ - 0.5, F.x + TW - 2, FZ + 0.5), { tone: "lo" })));
  TY.forEach((u, i) => {
    const w = 1.6, x = F.x + u;
    for (const [row, z0, z1] of [[A, FZ + TH, FZ + TH + 2.4], [B, FZ - TH - 2.4, FZ - TH]]) o.push(card(IDS[row[i]], `<path class="u-goldf" d="${onY(y, x - w, z0, x + w, z1)}"/>` + L(onY(y, x - w, z0, x + w, z1), { tone: "hi" })));
  });
  return o.join("");
}

const mv = (s) => `<g data-move>${s}</g>`;
const BODY = [board(), portBack(), mv(plugBack()), tongue(), mv(plugFront()), portLip(), legs(), mv(plugLid()), face()];
const pad = (i) => [-16, TY[i], ZC + TH + 0.2], fa = (i) => [F.x + TY[i], F.y1, FZ + TH + 1.2], fb = (i) => [F.x + TY[i], F.y1, FZ - TH - 1.2];
write({
  file: "contacts", fig: "Fig 2", title: "Entre deux rangées de contacts",
  label: "Une prise USB-C ouverte sur sa carte. À gauche, le tube de métal du port, coupé à l'avant, laisse voir la languette et ses douze plages dorées, dont quatre plus longues. À droite, la fiche arrive ; la moitié haute de sa coque est soulevée et montre un peigne de douze ressorts dorés. Devant, le même port vu de face : l'ouverture ovale, la languette au milieu, une rangée de contacts dessus et une autre dessous.",
  caption: "Un port et une fiche très agrandis, coupés pour montrer l'intérieur. Sur la languette, les quatre plages plus longues sont la masse et l'alimentation. Devant, le même port vu de face : la rangée A au-dessus de la languette, la rangée B au-dessous.",
  body: BODY,
  paths: {
    u05: [[110, 0, ZC + 23], [N + 50, 0, 14], [N + 8, 0, 12], [T1, 0, ZC + TH], [-34, 0, ZC + TH]],
    u06: [...range(12, (i) => fa(i)), ...range(12, (i) => fb(11 - i))],
    u07: [pad(0), pad(3), pad(8), pad(11)].map(([x, y, z]) => [x + 7, y, z]),
    u08: [pad(1), pad(2), [...pad(2), "hide"], [...pad(9), "hide"], pad(9), pad(10), [...pad(10), "hide"], [...pad(5), "hide"], pad(5), pad(6)],
    u09: [pad(4), [...pad(4), "hide"], [...fa(4), "hide"], fa(4), fb(7), fb(7)],
  },
  readouts: { u05: "la languette entre dans la fiche", u06: "A1 → A12, puis B1 → B12", u07: "8 longs d'abord, 16 ensuite", u08: "4 paires rapides + USB 2.0", u09: "CC1 dessus, CC2 dessous" },
  holds: { u05: 1.2, u06: 1.6, u07: 1.2 },
  anchors: {
    "usb-c-port": [-54, 0, ZC + RB], "usb-c-plug": [N + SX + 30, 14, ZC + 22], "contact-rows": [F.x + 12.5, F.y1, FZ + TH + 1], "mating-order": pad(0), "high-speed-contacts": pad(10), "usb2-pair": pad(5), "cc-contacts": pad(4),
  },
  extraLive: `
const movers = [...svg.querySelectorAll('[data-move]')], dir = axisVector(P, [-1, 0, 0]);
const POS = [[0, 16], [16, 16], [16, 30], [30, 30], [30, 30]];
const put = (s) => movers.forEach((g) => g.setAttribute('transform', 'translate(' + (dir[0] * s).toFixed(2) + ' ' + (dir[1] * s).toFixed(2) + ')'));
function phaseFrame({ index, d, total, calm }) {
  const [a, b] = POS[index], t = Math.max(0, Math.min(1, (d / (total || 1)) * 1.4));
  put(calm ? b : a + (b - a) * t * t * (3 - 2 * t));
}
`,
  extraCss: `<style>${CSS}
.u-over .iso-top{fill:color-mix(in srgb,var(--anatomy-top) 82%,var(--anatomy-lo))}
.u-over .iso-shade[data-shade]{fill:var(--anatomy-top)}
.u-over .iso-shade[data-shade="1"]{fill:var(--anatomy-shade-3)}
.u-body .iso-top{fill:var(--anatomy-shade-2)}
.u-tongue{fill:var(--anatomy-top)}
.hwf-card[data-on] .u-tongue{fill:var(--anatomy-lit-top)}
.hwf-figure .hwf-card[data-on] .u-body .iso-top{fill:var(--anatomy-lit-shade)}
</style>`,
  en: {
    title: "Between the two rows of contacts",
    label: "A USB-C socket opened up on its board. On the left, the port's metal tube, cut away at the front, reveals the tongue and its twelve gold pads, four of them longer. On the right, the plug arrives; the upper half of its shell is lifted and shows a comb of twelve gold springs. In front, the same port seen head-on: the oval opening, the tongue in the middle, one row of contacts above and another below.",
    caption: "A port and a plug, greatly enlarged and cut open to show the inside. On the tongue, the four longer pads are ground and power. In front, the same port seen head-on: row A above the tongue, row B below.",
    readouts: { u05: "the tongue enters the plug", u06: "A1 → A12, then B1 → B12", u07: "8 long ones first, then 16", u08: "4 fast pairs + USB 2.0", u09: "CC1 above, CC2 below" },
  },
});
