// Phase « Le bras, puis l'attente » (h11–h15) of the hard drive page journey, framed by ../journey.mjs.
// The object: one platter and its arm seen from above, with the servo spokes, our track and our sector; in front, a
// piece of the platter enlarged about 90 000 times, with six tracks, a servo mark and the head held by its ceramic
// plates; on the left, the read as a ruler of 12.3 ms. The arm swings (h11) and the sector comes round (h14).
import { journey } from "../journey.mjs";
import { kitOf, CSS, range, rad } from "./lib/common.mjs";

const TILE = { x0: 58, x1: 108, y0: 21, y1: 53 };
const J = await journey({
  page: "hdd", phase: "seek",
  fit: [[-34, 34, 0], [0, -48, 6], [-36, -36, 2], [78, -82, 4], [84, -52, 0], [TILE.x1, TILE.y1, -4], [TILE.x0, TILE.y1, -4], [TILE.x1 + 20, 32, 10], [-34, 66, -3], [58, 70, -3]],
  azimuth: 46, elevation: 47, width: 760, height: 590, pad: 14,
});
const { k, P, L, poly, card, write } = J;
const { box, cyl, prism, pol, arcPts, sectorRing, top, arc, cell, onX, onY, onZ, fill, both, ring, screw, ruler } = kitOf(J);

const R = 47.5, D = 57, LEN = 48, RT = 40; // platter, centre to pivot, pivot to head, radius of our track
const PV = pol(0, 0, D, rad(-45));
// where the head is when the arm puts it at radius r: angle seen from the pivot, then from the centre
const armAngle = (r) => rad(135) + Math.acos((D * D + LEN * LEN - r * r) / (2 * D * LEN));
const headAt = (r) => pol(PV[0], PV[1], LEN, armAngle(r));
const headDir = (r) => { const [x, y] = headAt(r); return Math.atan2(y, x); };

// ---------- the platter ----------
function platter() {
  const out = [`<path class="iso-halo" d="${k.haloOf({ x: -42, y: -42, w: 84, d: 84, r: 42 }, -6, 3, P)}"/>`];
  out.push(cyl(0, 0, 20, -6, -4, { m: "metal", tone: "hi", steps: 56 }), cyl(0, 0, 15, -4, -1.6, { m: "mid", tone: "hi", steps: 48 }), cyl(0, 0, R, -1.6, 0, { m: "mirror", tone: "hi", crease: "hi", steps: 120 }));
  for (const [a0, a1] of [[0.55, 1.05], [0.68, 0.92], [3.7, 4.2], [3.83, 4.07]]) out.push(fill("sheen", cell(0, 0, 16, 47, a0, a1, 0, 14)));
  return card("platter", out.join("") + L([45.6, 43, 36.5, 33, 29.5, 26, 22.5, 19].map((r) => arc(0, 0, r, 0, 0, 2 * Math.PI, 96)).join(""), { tone: "lo" }));
}
// 32 of the few hundred spokes; each follows the arc of the arm
const NS = 32;
function spokes() {
  const rs = range(13).map((i) => 18 + (i * 28.4) / 12), ref = headDir(RT), w = 0.021;
  const one = (a) => top([...rs.map((r) => pol(0, 0, r, a + headDir(r) - ref - w)), ...[...rs].reverse().map((r) => pol(0, 0, r, a + headDir(r) - ref + w))], 0);
  return card("servo", fill("spoke", range(NS).map((i) => one(ref + ((i + 0.5) * 2 * Math.PI) / NS)).join("")));
}
const trackLine = () => card("track", `<path class="sk-track" d="${top(arcPts(0, 0, RT, 0, 2 * Math.PI, 120), 0)}"/>`);
// the way the head has travelled, as a graduated strip on the arc of the arm
const R0 = 26;
function travel() {
  const a0 = armAngle(R0), a1 = armAngle(RT), s = (r0, r1, b0, b1) => top(sectorRing(PV[0], PV[1], r0, r1, b0, b1, 18), 0.1);
  const out = [fill("way", s(LEN - 1.5, LEN + 1.5, a0, a1)), L(s(LEN - 1.5, LEN + 1.5, a0, a1), { tone: "hi" })];
  out.push(L(range(11).map((i) => { const a = a0 + ((a1 - a0) * i) / 10; return top([pol(PV[0], PV[1], LEN + 1.5, a), pol(PV[0], PV[1], LEN + (i % 5 ? 0.6 : -0.4), a)], 0.1, false); }).join(""), { tone: "hi" }));
  return card("seek", out.join(""));
}
// the wait: a band round the edge, half a turn long, ending with an arrow under the head
const AH = headDir(RT), WAIT0 = AH + Math.PI;
function wait() {
  const a0 = WAIT0, a1 = AH + 0.16, tip = AH + 0.03, ringAt = (r) => arcPts(0, 0, r, a0, a1, 40);
  const pts = [...ringAt(45.4), pol(0, 0, 46.6, a1), pol(0, 0, 44, tip), pol(0, 0, 41.6, a1), ...ringAt(42.8).reverse()];
  return card("rotation", fill("way", top(pts, 0.1)) + L(top(pts, 0.1), { tone: "hi" }));
}
const SEC = 0.13; // half-length of the drawn sector, far longer than life
const sectorD = (a) => cell(0, 0, RT - 1.5, RT + 1.5, a - SEC, a + SEC, 0.15, 8);
const sector = () => card("sector", `<path class="sk-sector" data-sector d="${sectorD(AH + SEC + 0.05)}"/>`);
function hub() {
  const out = [cyl(0, 0, 13.4, 0, 1.6, { m: "metal", tone: "hi", crease: "hi", steps: 52, bevel: 0.6 })];
  for (const i of range(6)) out.push(screw(...pol(0, 0, 9.8, rad(i * 60 + 10)), 1.6, 1.5));
  out.push(cyl(0, 0, 5.8, 1.6, 2.4, { m: "bright", tone: "hi", steps: 36 }), fill("dark", ring(0, 0, 2.4, 2.4, 20)));
  return card("rotation spindle", out.join(""));
}

// ---------- the arm and its motor ----------
const lo = (r, a) => pol(PV[0], PV[1], r, a);
const A1 = armAngle(RT), OPEN = [armAngle(18) + Math.PI - 0.42, armAngle(46) + Math.PI + 0.42];
const magnet = (z0, z1, a0, a1, m, grow = 0) => prism(sectorRing(PV[0], PV[1], 14 - grow, 35 + grow, a0, a1, 20), z0, z1, { m, tone: "hi", crease: "mid" });
function motorLow() {
  const o = prism(sectorRing(PV[0], PV[1], 9, 38, OPEN[0] - 0.14, OPEN[1] + 0.14, 24), -6, -3.4, { m: "metal", tone: "hi", crease: "hi" });
  return card("voice-coil", o + magnet(-3.4, -0.8, OPEN[0], (OPEN[0] + OPEN[1]) / 2 - 0.02, "magnet") + magnet(-3.4, -0.8, (OPEN[0] + OPEN[1]) / 2 + 0.02, OPEN[1], "magnet2"));
}
function motorHigh() {
  const a = OPEN[0], out = [magnet(6.6, 8.4, a, a + 0.4, "magnet"), magnet(8.4, 10.4, a - 0.1, a + 0.4, "metal", 2), screw(...lo(31, a + 0.12), 10.4, 1.6), screw(...lo(17, a + 0.14), 10.4, 1.2)];
  return card("voice-coil", out.join(""));
}
const pivotFoot = () => card("actuator", cyl(PV[0], PV[1], 7.4, -6, 1.4, { m: "mid", tone: "hi", steps: 36 }));
function arm(a, tip = true) {
  const out = [], z = 1.6, b = a + Math.PI;
  // the coil behind, held by two aluminium horns
  const c = (r0, r1, w) => [...arcPts(PV[0], PV[1], r1, b - w, b + w, 12), ...arcPts(PV[0], PV[1], r0, b + w * 0.84, b - w * 0.84, 8)];
  const coil = [prism(c(13, 32, 0.36), z + 0.2, z + 3, { m: "copper", tone: "hi", crease: "hi" }), L([[14, 31, 0.32], [15, 30, 0.28], [16, 29, 0.24], [17, 28, 0.2]].map(([p, q, w]) => top(c(p, q, w), z + 3)).join(""), { tone: "mid" }), fill("deep", top(c(18.4, 26.6, 0.15), z + 3)), L(top(c(18.4, 26.6, 0.15), z + 3), { tone: "hi" })];
  const body = [prism([lo(8, a + 1.35), lo(15, a + 0.4), lo(32, a + 0.1), lo(32, a - 0.1), lo(15, a - 0.4), lo(8, a - 1.35), lo(14, b + 0.36), lo(14, b - 0.36)], z, z + 2.4, { m: "bright", tone: "hi", crease: "hi", convex: true })];
  const w = [lo(15, a + 0.17), lo(25, a + 0.075), lo(25, a - 0.075), lo(15, a - 0.17)];
  body.push(fill("dark", top(w, z + 2.4)), L(top(w, z + 2.4), { tone: "mid" }), cyl(PV[0], PV[1], 6, z + 2.4, z + 3.4, { m: "metal", tone: "hi", steps: 36 }), cyl(PV[0], PV[1], 3.2, z + 3.4, z + 4, { m: "bright", tone: "hi", steps: 28 }), fill("dark", ring(PV[0], PV[1], 1.4, z + 4, 6)));
  const spring = [prism([lo(29.5, a + 0.085), lo(45, a + 0.034), lo(49.5, a + 0.02), lo(49.5, a - 0.02), lo(45, a - 0.034), lo(29.5, a - 0.085)], z - 0.2, z + 0.5, { m: "white", tone: "hi", crease: "hi", convex: true }), prism([lo(46, a + 0.04), lo(49, a + 0.04), lo(49, a - 0.04), lo(46, a - 0.04)], z + 0.5, z + 1.3, { m: "deep", tone: "hi", convex: true }), cyl(...lo(31, a), 1, z + 2.4, z + 2.8, { m: "white", steps: 16 })];
  // the two ceramic plates at the root of the spring
  const plates = [0.055, -0.055].map((o) => prism([lo(34, a + o + 0.018), lo(38.4, a + o * 0.85 + 0.016), lo(38.4, a + o * 0.85 - 0.016), lo(34, a + o - 0.018)], z + 0.5, z + 1.2, { m: "gold", tone: "hi", convex: true })).join("");
  return { coil: card("voice-coil", coil.join("")), rest: card("actuator", spring.join("")) + card("settling", plates) + card("actuator", body.join("")) };
}
// eight poses from the old track to ours; the page shows one at a time
const POSES = range(9).map((i) => { const t = i / 8, e = t < 0.5 ? 2 * t * t : 1 - 2 * (1 - t) ** 2; return arm(armAngle(R0) + (A1 - armAngle(R0)) * e); });
const poseSvg = (part) => POSES.map((p, i) => `<g data-pose="${i}"${i < 8 ? ' style="display:none"' : ""}>${p[part]}</g>`).join("");

// ---------- a piece of platter, enlarged ----------
const TZ = 1.4, W = 4.6, YC = (TILE.y0 + TILE.y1) / 2, SV = [66, 77]; // servo mark
let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
function tile() {
  const out = [box(TILE.x0, TILE.y0, -4, TILE.x1, TILE.y1, TZ, { m: "mirror", tone: "hi", crease: "hi" })];
  // the magnetic layers, a seam on the two visible sides
  out.push(fill("cut", onX(TILE.x1, TILE.y0, TILE.y1, 0.2, TZ - 0.3)), fill("cut", onY(TILE.y1, TILE.x0, TILE.x1, 0.2, TZ - 0.3)), L(poly([[TILE.x0, TILE.y1, 0.2], [TILE.x1, TILE.y1, 0.2], [TILE.x1, TILE.y0, 0.2]]), { tone: "hi" }));
  const servo = [], tracks = [], ours = [];
  for (const j of range(6)) {
    const y0 = YC + (j - 3) * (W + 0.5) + 0.25 + (W + 0.5) / 2 - (W + 0.5) / 2, y1 = y0 + W;
    const mid = j === 2 ? "ours" : "other", list = mid === "ours" ? ours : tracks;
    for (const [a, b] of [[TILE.x0 + 1, SV[0]], [SV[1], TILE.x1 - 1]]) {
      const isSector = j === 2 && a === SV[1], to = isSector ? tracks : list, dst = isSector ? ours : tracks;
      dst.push(fill(isSector ? "trk2" : "trk", onZ(TZ, a, b, y0, y1)));
      let x = a; const bars = [];
      while (x < b) { const w = 0.7 * (1 + Math.floor(rnd() * 3)), e = Math.min(b, x + w); if (bars.length % 2) bars.push(onZ(TZ, x, e, y0, y1)); else bars.push(""); x = e; }
      dst.push(fill(isSector ? "bit2" : "bit", bars.join("")), L(onZ(TZ, a, b, y0, y1), { tone: "mid" }));
    }
    // servo mark: lock-on stripes, track number, then the offset bursts
    servo.push(fill("spoke", range(4).map((i) => onZ(TZ, SV[0] + 0.5 + i * 0.9, SV[0] + 0.95 + i * 0.9, y0 - 0.25, y1 + 0.25)).join("")));
    servo.push(fill("spoke", range(4).map((i) => ((j >> (i % 3)) & 1) ^ (i === 3) ? onZ(TZ, SV[0] + 4.4 + i * 0.8, SV[0] + 5 + i * 0.8, y0, y1) : "").join("")));
    const h = (W + 0.5) / 2;
    servo.push(fill("spoke", onZ(TZ, SV[0] + 8, SV[0] + 9, y0 + (j % 2 ? 0 : h) - 0.25, y0 + (j % 2 ? 0 : h) + h - 0.25) + onZ(TZ, SV[0] + 9.6, SV[0] + 10.6, y0 + (j % 2 ? h : 0) - 0.25, y0 + (j % 2 ? h : 0) + h - 0.25)));
  }
  const yc0 = YC + (2 - 3) * (W + 0.5) + 0.25;
  return card("platter", out.join("")) + card("track", tracks.join("")) + card("sector", ours.join("") + `<path class="sk-frame" d="${onZ(TZ, SV[1], TILE.x1 - 1, yc0, yc0 + W)}"/>`) + card("servo", servo.join("") + L(onZ(TZ, SV[0], SV[1], YC - 3 * (W + 0.5), YC + 3 * (W + 0.5)), { tone: "hi" }));
}
const HY = YC - (W + 0.5) + 0.25 + W / 2; // the axis of our track
function bigHead() {
  const out = [], x = 97, z = TZ + 2.4;
  // slider, dark ceramic, its trailing edge with the reader towards the servo mark
  out.push(box(x, HY - 3.6, z, x + 9, HY + 3.6, z + 3.4, { m: "slider", tone: "hi", crease: "hi" }), fill("hi", onY(HY + 3.6, x + 0.7, x + 1.6, z + 0.4, z + 2.4)));
  // the steel spring and its two ceramic plates
  out.push(prism([[x + 1, HY - 2.2], [x + 9, HY - 3], [x + 17, HY - 5.4], [x + 30, HY - 6], [x + 30, HY + 6], [x + 17, HY + 5.4], [x + 9, HY + 3], [x + 1, HY + 2.2]], z + 3.4, z + 4.2, { m: "white", tone: "hi", crease: "hi", convex: true }));
  out.push(fill("dark", onZ(z + 4.2, x + 19, x + 26, HY - 1, HY + 1)), L(onZ(z + 4.2, x + 19, x + 26, HY - 1, HY + 1), { tone: "mid" }), fill("dark", ring(x + 5, HY, 0.8, z + 4.2, 16)));
  for (const y of [HY - 4.4, HY + 1.7]) out.push(box(x + 17.6, y, z + 4.2, x + 27, y + 2.7, z + 5.8, { m: "gold", tone: "hi", crease: "hi" }));
  return card("settling", `<g data-shake>${out.join("")}</g>`);
}
const ids = { seek: "seek", rotation: "rotation" };
const BODY = [
  motorLow(), platter(), spokes(), trackLine(), wait(), travel(), sector(), hub(), pivotFoot(), poseSvg("coil"), poseSvg("rest"), motorHigh(),
  ruler(-36, 60, -4, 88, 5, 5, ids),
  `<path class="iso-halo" d="${k.haloOf({ x: TILE.x0, y: TILE.y0, w: 50, d: 32, r: 1 }, -8, 2, P)}"/>`, tile(), bigHead(),
];
const u = 88 / 12.317, rz = 2.4;
const HEAD = [...headAt(RT), 3];
write({
  file: "seek", fig: "Fig 3", title: "Le bras, puis l'attente",
  label: "Un plateau vu de haut, traversé de rayons légèrement courbes, et un bras dont la tête vient d'arriver sur une piste tracée en clair. Derrière le pivot, une bobine de cuivre passe au-dessus de deux aimants. Une flèche fait un demi-tour le long du bord. Devant, un morceau de plateau très agrandi montre six pistes, un repère de servo, et la tête tenue par deux plaquettes de céramique. À gauche, une réglette de douze millisecondes : un grand bloc pour le bras, un autre pour la rotation, presque rien pour le reste.",
  caption: "Le bras a quitté l'ancienne piste et se pose sur la nôtre. Le morceau de plateau, devant, est agrandi près de 100 000 fois ; les pistes y font 50 nanomètres de large, et la tête, à la même échelle, mesurerait des dizaines de mètres. Le secteur et les rayons de servo sont dessinés trop gros, et il y a en vrai quelques centaines de rayons. Sur la réglette, un trait par milliseconde.",
  body: [`<g class="hd sk">`, ...BODY, `</g>`],
  paths: {
    h11: [[...lo(24, A1 + Math.PI), 5], [PV[0], PV[1], 6], ...range(9).map((i) => [...lo(LEN, armAngle(R0) + ((A1 - armAngle(R0)) * i) / 8), 3])],
    h12: arcPts(0, 0, RT, AH + 1.2, AH, 16).map(([x, y]) => [x, y, 0.2]).concat([[TILE.x0 + 2, HY, TZ, "hide"], [SV[1], HY, TZ], [97, HY, TZ]]),
    h13: [[119, HY, 9], [107, HY, 8], [97, HY + 1.6, TZ + 1], [97, HY - 1.4, TZ + 1], [97, HY + 0.8, TZ + 1], [97, HY, TZ + 1]],
    h14: arcPts(0, 0, RT, WAIT0, AH + SEC, 28).map(([x, y]) => [x, y, 0.3]),
    h15: [[TILE.x1 - 1, HY, TZ], [92, HY, TZ], [SV[1], HY, TZ]],
  },
  readouts: { h11: "≈ 8 ms · ≈ 10 mm · ≈ 190 000 pistes", h12: "un repère toutes les ≈ 20 µs", h13: "piste ≈ 50 nm · écart toléré ≈ 5 nm", h14: "0 à 8,33 ms · 4,17 ms en moyenne", h15: "0,5 mm en 17 µs" },
  holds: { h11: 1.2, h14: 1.2 },
  anchors: {
    seek: [-36 + 4 * u, 62, rz], "voice-coil": [...lo(24, A1 + Math.PI), 4.6], actuator: [...lo(20, A1), 4], servo: [SV[0] + 5, YC + 6, TZ], track: [...pol(0, 0, RT, 2.75), 0],
    settling: [119, HY - 3, 9.6], rotation: [-36 + 10.2 * u, 62, rz], sector: [86, HY, TZ],
  },
  extraLive: `
const poses = [...svg.querySelectorAll('[data-pose]')], sec = svg.querySelector('[data-sector]'), shake = svg.querySelector('[data-shake]');
const AH = ${AH}, RT = ${RT}, SEC = ${SEC}, side = axisVector(P, [0, 1, 0]);
let pose = -1, at = 9;
function setPose(i) { if (i === pose) return; pose = i; poses.forEach((g) => { g.style.display = +g.dataset.pose === i ? '' : 'none'; }); }
function setSector(a) {
  if (Math.abs(a - at) < 0.002) return; at = a;
  const pts = [], n = 8;
  for (let i = 0; i <= n; i++) { const t = a - SEC + (2 * SEC * i) / n; pts.push([(RT + 1.5) * Math.cos(t), (RT + 1.5) * Math.sin(t), 0.15]); }
  for (let i = n; i >= 0; i--) { const t = a - SEC + (2 * SEC * i) / n; pts.push([(RT - 1.5) * Math.cos(t), (RT - 1.5) * Math.sin(t), 0.15]); }
  sec.setAttribute('d', pathOf(pts.map((p) => iso(p, P)), true));
}
function phaseFrame({ index, d, total, calm }) {
  const t = Math.max(0, Math.min(1, d / (total || 1)));
  setPose(index === 0 && !calm ? Math.round(t * 8) : 8);
  setSector(AH + SEC + 0.05 + (index < 3 ? Math.PI : index === 3 ? Math.PI * (calm ? 1 : 1 - t) : 0));
  const s = index === 2 && !calm ? Math.exp(-4 * t) * Math.sin(t * 34) * 1.6 : 0;
  shake.setAttribute('transform', 'translate(' + (side[0] * s).toFixed(2) + ' ' + (side[1] * s).toFixed(2) + ')');
}
`,
  extraCss: CSS.replace("</style>", `
.sk .f-spoke{fill:var(--anatomy-hi);opacity:.62;transition:fill .45s,opacity .45s}.sk .f-way{fill:color-mix(in srgb,var(--anatomy-shade-1) 78%,transparent);transition:fill .45s}
.sk .sk-track{fill:none;stroke:var(--anatomy-hi);stroke-width:1.7px;transition:stroke .45s}.sk .sk-sector{fill:var(--anatomy-hi);stroke:var(--anatomy-shade-0);stroke-width:.8px;transition:fill .45s}
.sk .sk-frame{fill:none;stroke:var(--anatomy-hi);stroke-width:1.5px}
.sk .f-trk{fill:color-mix(in srgb,var(--anatomy-faint),var(--anatomy-lo) 40%);transition:fill .45s}.sk .f-bit{fill:color-mix(in srgb,var(--anatomy-shade-1),var(--anatomy-faint) 30%);transition:fill .45s}
.sk .f-trk2{fill:color-mix(in srgb,var(--anatomy-lo),var(--anatomy-hi) 45%);transition:fill .45s}.sk .f-bit2{fill:var(--anatomy-faint);transition:fill .45s}.sk .hwf-card[data-on] .f-trk2{fill:var(--anatomy-lit)}.sk .hwf-card[data-on] .f-bit2{fill:var(--anatomy-lit-top)}
.sk .m-magnet2{--t:color-mix(in srgb,var(--anatomy-faint),var(--anatomy-top) 40%)}.sk .m-slider{--t:color-mix(in srgb,var(--anatomy-shade-3),var(--anatomy-faint) 30%)}
.sk .hwf-card[data-on] .f-spoke{fill:var(--anatomy-lit);opacity:1}.sk .hwf-card[data-on] .f-way{fill:var(--anatomy-lit-top)}
.sk .hwf-card[data-on] .sk-track{stroke:var(--anatomy-lit);stroke-width:2.6px}.sk .hwf-card[data-on] .sk-sector{fill:var(--anatomy-lit);stroke:var(--anatomy-lit);stroke-width:2px}
.sk .hwf-card[data-on] .f-trk{fill:color-mix(in srgb,var(--anatomy-lit-top),var(--anatomy-lit) 22%)}.sk .hwf-card[data-on] .f-bit{fill:var(--anatomy-lit-shade)}
</style>`),
  en: {
    title: "The arm, then the wait",
    label: "A platter seen from above, crossed by slightly curved spokes, and an arm whose head has just arrived on a track drawn in white. Behind the pivot, a copper coil passes over two magnets. An arrow runs half a turn round the edge. In front, a greatly enlarged piece of platter shows six tracks, a servo mark, and the head held by two ceramic plates. On the left, a twelve-millisecond ruler: a long block for the arm, another for the rotation, almost nothing for the rest.",
    caption: "The arm has left the old track and is settling on ours. The piece of platter in front is enlarged nearly 100,000 times; its tracks are 50 nanometres wide, and the head, on the same scale, would be tens of metres long. The sector and the servo spokes are drawn too large, and there are really a few hundred spokes. On the ruler, one tick per millisecond.",
    readouts: { h11: "≈ 8 ms · ≈ 10 mm · ≈ 190,000 tracks", h12: "one mark every ≈ 20 µs", h13: "track ≈ 50 nm · error allowed ≈ 5 nm", h14: "0 to 8.33 ms · 4.17 ms on average", h15: "0.5 mm in 17 µs" },
  },
});
