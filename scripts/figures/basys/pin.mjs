// Phase « De la table à la LED » (q01–q05): the circuit laid out in one line. On the silicon: the LUT as
// a cabinet of 64 answers, the flip-flop as a gate opened by the clock, the output buffer with
// its two large transistors; then the bond wire, the ball, the board, R53 and LD0.
// Not one scale: the LUT is far smaller than the LED in reality (said in the caption).
import { journey } from "../journey.mjs";
import { tools, CSS } from "./parts/tools.mjs";

const SI = { x: 0, y: 0, w: 214, d: 84, r: 1 }, ZS = 4; // silicon, top at 4
const SUB = { x: 196, y: 26, w: 40, d: 34, r: 1 }, ZB = -14; // package substrate; board top
const PCB = { x: 186, y: -4, w: 182, d: 92, r: 2 };
const J = await journey({ page: "basys", phase: "pin", fit: [[-18, 60, 0], [0, 84, -4], [186, 88, -18], [368, 88, -18], [368, -4, -16], [0, 0, 66], [60, 20, 70]], azimuth: 60, elevation: 40, width: 760, height: 500, pad: 14 });
const { k, P, at, S, L, D: dots, poly, card } = J;
const T = tools(J), { box, slab, wrap, fill, hole, outline, range, top, put, putPlan, tube, faceY, cyl, ringAt } = T;
const part = (name, svg) => `<g data-part="${name}">${svg}</g>`;
const lamp = (name, x, y, z, r = 5) => { const [cx, cy] = at([x, y, z]); return `<circle class="bx-glow" data-part="${name}" cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${(r * k.cameraOf(P).k).toFixed(1)}"/>`; };

// ---------- grounds ----------
const SLICE = box(8, 10, 112, 58, 1);
const ground = [
  `<path class="iso-halo" d="${k.haloOf(PCB, ZB - 3, 3, P)}"/>`,
  card("leds", wrap("bx-pcb", slab(PCB, ZB - 3, 3, "hi", { steps: 4, crease: "lo" }))),
];
const silicon = [
  `<path class="iso-halo" d="${k.haloOf(SI, -2, 6, P)}"/>`, wrap("bx-dim", slab(SI, -2, ZS + 2, "hi", { crease: "lo" })), L(k.sideSeam(SI, 1, P, 2), { tone: "faint" }),
  card("slice", wrap("bp-slice", slab(SLICE, ZS, 0.8, "mid", { crease: "none" }))),
  // the faint fabric around: wires laid in the silicon
  L([2.5, 5, 7.5, 71, 73.5, 76, 78.5, 81].map((y) => top([[4, y], [y > 60 ? 128 : 124, y]], ZS)).join("") + range(3, (i) => top([[122 + i * 2.2, 3], [122 + i * 2.2, 81]], ZS)).join(""), { tone: "faint" }),
];

// ---------- the LUT: 8 × 8 pigeonholes; a cell holds 1 when A1 and A2 (SW0, SW1) are both 1 ----------
const CAB = box(18, 20, 50, 16, 1), z0 = ZS + 6, cellW = 5.4, FY = CAB.y + CAB.d;
const cellAt = (r, c) => [CAB.x + 3.4 + c * cellW, z0 + 3 + r * cellW];
const cabinet = () => {
  const zt = z0 + 8 * cellW + 5, o = [], zeros = [], ones = [];
  o.push(wrap("bx-black", slab(box(CAB.x - 2, CAB.y - 1, CAB.w + 4, CAB.d + 3, 1), ZS + 0.8, 5.2, "hi", { crease: "lo" })));
  o.push(wrap("bx-black", slab(CAB, z0, zt - z0, "hi", { crease: "lo", bevel: 0.5 })));
  for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) {
    const [x, z] = cellAt(r, c), one = c % 4 === 3;
    zeros.push(faceY(FY, x, z, x + 4.3, z + 4.3));
    if (one) ones.push(faceY(FY, x + 1, z + 0.7, x + 3.3, z + 3.6)); else ones.push("");
  }
  o.push(hole(zeros.join("")), L(zeros.join(""), { tone: "faint" }), fill("bp-one", ones.join("")));
  const nil = []; for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) if (c % 4 !== 3) { const [x, z] = cellAt(r, c); nil.push(faceY(FY, x + 1.2, z + 0.8, x + 3.1, z + 1.3)); }
  o.push(fill("bp-nil", nil.join("")));
  // top: the rail of the reading frame, and the output spout
  o.push(wrap("bx-metal", slab(box(CAB.x + 2, CAB.y + 6, CAB.w - 4, 4, 0.6), zt, 1.6, "hi", { crease: "lo" })), L(range(9, (i) => top([[CAB.x + 5 + i * 5, CAB.y + 6.4], [CAB.x + 5 + i * 5, CAB.y + 9.6]], zt + 1.6)).join(""), { tone: "lo" }));
  const [fx, fz] = cellAt(7, 4);
  o.push(`<path class="iso-line bp-frame" data-part="frame" d="${faceY(FY, fx - 0.7, fz - 0.7, fx + 5, fz + 5)}"/>`);
  put([CAB.x - 2, CAB.x + CAB.w + 2, CAB.y - 1, FY + 2, ZS + 0.8, zt + 1.6], card("lut6", o.join("")));
};
cabinet();
// six inputs: two carry the switches, four are unused and tied off
const inY = (i) => 44 + i * 4.2;
const IN = (i) => [[-16, inY(i), ZS + 3], [24 + i * 7.4 - 4, inY(i), ZS + 3], [24 + i * 7.4, inY(i) - 3, ZS + 3], [24 + i * 7.4, FY + 2, ZS + 3]];
for (let i = 0; i < 6; i++) {
  const used = i < 2, pts = used ? IN(i) : [[24 + i * 7.4, FY + 7, ZS + 3], [24 + i * 7.4, FY + 2, ZS + 3]];
  const ys = pts.map((p) => p[1]), xs = pts.map((p) => p[0]);
  if (!used) put([Math.min(...xs) - 1.2, Math.max(...xs) + 1.2, Math.min(...ys), Math.max(...ys) + 1.4, ZS + 0.8, ZS + 5], card("lut6", tube([...pts].reverse(), 1.1) + wrap("bx-metal", slab(box(xs[0] - 1.8, Math.max(...ys) - 1, 3.6, 2.4, 0.3), ZS + 0.8, 4, "hi", { crease: "none" }))));
}
const inputs = card("lut6", [1, 0].map((i) => `<path class="bc-under" d="${poly(IN(i).map(([x, y]) => [x, y, ZS + 0.8]))}"/>` + tube(IN(i), 1.4, { cls: "bp-in" })).join(""));

// ---------- the flip-flop: D plate, gate lifted by the clock, Q cell ----------
const FF = box(84, 18, 30, 24, 1), fz = ZS + 0.8, wy = 29;
putPlan(FF, fz, fz + 5, card("flip-flops", wrap("bx-black", slab(FF, fz, 5, "hi", { crease: "lo" })) + L(outline(k.insetPlan(FF, 1.6), fz + 5) + ringAt(87.5, 21, 0.8, fz + 5, 12) + ringAt(110.5, 21, 0.8, fz + 5, 12) + ringAt(87.5, 39, 0.8, fz + 5, 12) + ringAt(110.5, 39, 0.8, fz + 5, 12), { tone: "lo" })));
const zf = fz + 5;
putPlan(box(86, wy - 4, 8, 8), zf, zf + 3, card("flip-flops", wrap("bx-metal", slab(box(86, wy - 4, 8, 8, 0.6), zf, 3, "hi", { crease: "lo" })) + hole(outline(box(87.6, wy - 2.4, 4.8, 4.8, 0.4), zf + 3)) + lamp("d", 90, wy, zf + 3, 4)));
// gate: two posts, a crosshead, and the plate between them
put([96, 100, wy - 9, wy - 6, zf, zf + 22], card("flip-flops", wrap("bx-metal", slab(box(96, wy - 9, 4, 3, 0.3), zf, 22, "hi", { crease: "lo" }))));
put([97, 99, wy - 6, wy + 6, zf, zf + 19], card("flip-flops", part("gate", wrap("bx-bright", slab(box(97.2, wy - 6, 1.6, 12, 0.2), zf, 11, "hi", { crease: "lo" })) + L(poly([[98.8, wy - 4, zf + 4], [98.8, wy + 4, zf + 4]]) + poly([[98.8, wy - 4, zf + 7], [98.8, wy + 4, zf + 7]]), { tone: "lo" }))));
put([96, 100, wy + 6, wy + 9, zf, zf + 22], card("flip-flops", wrap("bx-metal", slab(box(96, wy + 6, 4, 3, 0.3), zf, 22, "hi", { crease: "lo" }))));
put([95.4, 100.6, wy - 9.4, wy + 9.4, zf + 22, zf + 25], card("flip-flops", wrap("bx-black", slab(box(95.4, wy - 9.4, 5.2, 18.8, 0.5), zf + 22, 3, "hi", { crease: "lo" }))));
putPlan(box(103, wy - 5, 9, 10), zf, zf + 6, card("flip-flops", wrap("bx-metal", slab(box(103, wy - 5, 9, 10, 0.8), zf, 6, "hi", { crease: "lo" })) + hole(outline(box(104.8, wy - 3, 5.4, 6, 0.6), zf + 6, 3)) + fill("bp-q", outline(box(105.6, wy - 2.2, 3.8, 4.4, 0.5), zf + 6, 3)) + lamp("q", 107.5, wy, zf + 6, 6)));
// LUT → D
const DL = [[70, wy, ZS + 9], [76, wy, ZS + 9], [80, wy, zf + 1.4], [86, wy, zf + 1.4]];
put([70, 84, wy - 1.4, wy + 1.4, ZS + 5, ZS + 11], card("lut6 flip-flops", tube(DL, 1.4)));
// ---------- the clock: a square wave cut in a fence, along the front; its wire climbs to the gate ----------
const CK_Y = 61, wave = [], per = 9.6, zl = fz + 3, zh = fz + 11;
for (let i = 0; i < 7; i++) wave.push([30 + i * per, zl], [30 + i * per, zh], [30 + (i + 0.5) * per, zh], [30 + (i + 0.5) * per, zl]);
wave.push([97, zl]);
{
  const f = [...wave.map(([x, z]) => [x, CK_Y, z]), [97, CK_Y, fz], [30, CK_Y, fz]], bk = 1.6, tops = [];
  for (let i = 0; i < wave.length - 1; i++) { const [a, z1] = wave[i], [b, z2] = wave[i + 1]; if (z1 === z2) tops.push(poly([[a, CK_Y, z1], [b, CK_Y, z1], [b, CK_Y - bk, z1], [a, CK_Y - bk, z1]], true)); else if (z2 < z1) tops.push(poly([[a, CK_Y, z1], [a, CK_Y, z2], [a, CK_Y - bk, z2], [a, CK_Y - bk, z1]], true)); }
  put([30, 97, CK_Y - bk, CK_Y, fz, zh], card("clock-buffer", fill("bp-waveside", tops.join("")) + fill("bp-wave", poly(f, true)) + `<path class="iso-line bp-crest" d="${poly(wave.map(([x, z]) => [x, CK_Y, z]))}"/>`));
}
const CKL = [[98, CK_Y - 0.8, zl], [98, 50, zl], [98, 46, zl + 3], [98, 45, zf + 20], [98, 43.4, zf + 23], [98, wy + 9.4, zf + 23.5]];
put([97, 99, 42.2, CK_Y, fz, zf + 25], card("clock-buffer", tube(CKL, 0.9)));

// ---------- FF → output buffer: the route ----------
const RT = [[112, wy, zf + 1.6], [118, wy, zf + 1.6], [121, wy, ZS + 2], [128, wy, ZS + 2], [130, 33, ZS + 2], [130, 42, ZS + 2], [134, 42, ZS + 2]];
put([114, 134, wy - 1.4, 43.4, ZS, zf + 4], card("routing", tube(RT, 1.3)));
const PRE = box(134, 36, 9, 12, 0.6);
putPlan(PRE, ZS, ZS + 5, card("io-buffer", wrap("bx-black", slab(PRE, ZS, 5, "hi", { crease: "lo" })) + `<path class="iso-line iso-edge" data-tone="mid" d="${top([[136, 38.5], [136, 45.5], [141.4, 42]], ZS + 5, true)}"/>`));
// ---------- two large transistors: source and drain fingers, gate comb over them ----------
const TX = 148, TW = 42, FN = 9;
function mos(y, name, up) {
  const p = box(TX, y, TW, 22, 0.6), h = 2.6, z = ZS + h, o = [wrap(`bx-dim bp-${name}`, slab(p, ZS, h, "hi", { crease: "lo" }))], fw = TW / (FN * 2 + 1), src = [], drn = [], gate = [];
  for (let i = 0; i < FN * 2 + 1; i++) { const x = p.x + i * fw; if (i % 2) gate.push(slab(box(x + fw * 0.2, p.y + 1.6, fw * 0.6, 18.8, 0), z, 2.2, "hi", { crease: "none" })); else (i % 4 ? drn : src).push(outline(box(x + 0.3, p.y + (i % 4 ? (up ? 3 : 0.8) : (up ? 0.8 : 3)), fw - 0.6, 18.2, 0), z)); }
  o.push(fill("bp-src", src.join("")), `<g data-part="${name}" class="bp-chan">${fill("bp-on", outline(k.insetPlan(p, 0.8), z))}</g>`, fill("bp-drn", drn.join("")), wrap("bx-gold", gate.join("")));
  putPlan(p, ZS, z + 2.2, card("io-buffer", o.join("")));
}
mos(9, "pmos", true); mos(53, "nmos", false);
// supply rails, drain bar, gate lines
const rail = (y, id) => putPlan(box(134, y, 76, 5), ZS, ZS + 4, card(id, wrap("bx-bright", slab(box(134, y, 76, 5, 0.6), ZS, 4, "hi", { crease: "lo" })) + dots(range(12, (i) => at([138 + i * 6, y + 2.5, ZS + 4])), { size: 0.7, tone: "lo" })));
rail(2, "io-bank"); rail(77.5, "io-bank");
const bar = box(TX, 36, 48, 12, 0.8);
putPlan(bar, ZS, ZS + 3, card("io-buffer", wrap("bx-metal", slab(bar, ZS, 3, "hi", { crease: "lo" })) + L(range(9, (i) => top([[TX + 3 + i * 4.6, 36.6], [TX + 3 + i * 4.6, 47.4]], ZS + 3)).join(""), { tone: "lo" })));
const straps = [];
for (let i = 0; i < 5; i++) straps.push(top([[TX + 2 + i * 9, 31], [TX + 2 + i * 9, 36]], ZS), top([[TX + 2 + i * 9, 48], [TX + 2 + i * 9, 53]], ZS), top([[TX + 2 + i * 9, 7], [TX + 2 + i * 9, 9]], ZS), top([[TX + 2 + i * 9, 75], [TX + 2 + i * 9, 77.5]], ZS));
const gl = card("io-buffer", `<path class="iso-line bp-strap" d="${straps.join("")}"/><path class="iso-line bp-strap" d="${top([[138, 36], [138, 20], [148, 20]], ZS)}${top([[138, 48], [138, 64], [148, 64]], ZS)}"/>`);
const PAD = box(197, 35, 13, 14, 0.8);
putPlan(PAD, ZS, ZS + 3.4, card("io-buffer", wrap("bx-bright", slab(PAD, ZS, 3.4, "hi", { crease: "lo" })) + L(outline(k.insetPlan(PAD, 1.6), ZS + 3.4), { tone: "lo" })));
// ---------- bond wire, substrate, ball ----------
const bw = range(13, (s) => { const u = s / 12; return [203.5 + u * 23, 42, ZS + 3.4 + (-6 - ZS + 0.6) * u + Math.sin(Math.PI * u) * 17]; });
const subs = [wrap("bx-dim", slab(box(200, 24, 38, 36, 1), -9, 4, "hi", { crease: "lo" })), wrap("bx-bright", slab(box(223, 38.5, 9, 7, 0.6), -5, 0.8, "hi", { crease: "none" }))];
const ballAt = (y) => { const [x, yy] = at([233, y, -11.4]); return `<circle class="bc-ball" cx="${x.toFixed(1)}" cy="${yy.toFixed(1)}" r="${(3.4 * k.cameraOf(P).k).toFixed(1)}"/>`; };
const underSub = card("io-buffer", ballAt(30) + ballAt(42) + ballAt(54)) + card("io-buffer", subs.join(""));
const bondW = card("io-buffer", tube(bw, 0.8, { cls: "bp-bond" }));

// ---------- the board: trace, R53, LD0, ground ----------
const Z = ZB, tw = (pts) => pts.map(([x, y]) => [x, y, Z]);
const strip = (x0, x1, y, w = 4) => outline(box(x0, y - w / 2, x1 - x0, w, 0.4), Z);
const copper = card("leds", fill("bp-copper", strip(233, 262, 42) + strip(286, 306, 42) + strip(334, 352, 42)) + L(strip(233, 262, 42) + strip(286, 306, 42) + strip(334, 352, 42), { tone: "lo" }) + fill("bx-pad", outline(box(257, 34, 12, 16, 0.6), Z) + outline(box(281, 34, 12, 16, 0.6), Z) + outline(box(301, 31, 12, 22, 0.6), Z) + outline(box(328, 31, 12, 22, 0.6), Z) + ringAt(354, 42, 7, Z)) + hole(ringAt(354, 42, 3.2, Z)) + L(outline(box(253, 29, 44, 26, 1), Z) + outline(box(297.6, 27, 46, 30, 1), Z), { tone: "lo" }));
const boardLines = L([4, 9, 14, 72, 77, 82].map((y) => top([[242, y], [362, y]], Z)).join("") + top([[242, 18], [296, 18], [304, 22], [362, 22]], Z), { tone: "faint" }) + dots(range(12, (i) => at([246 + i * 9.6, 66, Z])), { size: 0.7, tone: "lo" });
T.smd(275, 42, Z, { l: 30, w: 15, h: 8, ids: "leds", cls: "bx-black" });
{
  const b = box(303, 32, 35, 20, 0.6), zt = Z + 12;
  put([303, 338, 32, 52, Z, zt + 5], card("leds", wrap("bx-metal", slab(box(303, 32, 5, 20, 0.3), Z, 6, "hi", { crease: "none" })) + wrap("bx-dim", slab(box(308, 32, 25, 20, 0.3), Z, 6, "hi", { crease: "lo" })) + wrap("bx-metal", slab(box(333, 32, 5, 20, 0.3), Z, 6, "hi", { crease: "none" })) + wrap("bp-lens", slab(box(308, 33, 25, 18, 3), Z + 6, 7, "hi", { steps: 5, bevel: 1.4, crease: "mid" })) + L(outline(box(316.5, 38, 8, 8, 0.6), Z + 13), { tone: "mid" }) + lamp("led", 320.5, 42, Z + 13, 26)));
}

const FR = (r, c) => { const [x, z] = cellAt(r, c); return [x + 2.1, FY, z + 2.1]; };
const base = at(FR(7, 4)), off = [4, 5, 6, 7].map((c) => { const q = at(FR(7, c)); return [+(q[0] - base[0]).toFixed(2), +(q[1] - base[1]).toFixed(2)]; });
const zc = z0 + 8 * cellW + 6.6;
const toOut = [[118, wy, zf + 1.6], ...RT.slice(2), [143, 42, ZS + 5], [141, 38, ZS + 5], [138, 34, ZS], [138, 20, ZS], [150, 20, ZS + 4], [170, 20, ZS + 4.8], [170, 36, ZS + 3], [170, 42, ZS + 3], [203.5, 42, ZS + 3.4]];
const ledPath = [...bw, [233, 42, -5], [233, 42, Z, "hide"], [262, 42, Z], [262, 42, Z + 8], [288, 42, Z + 8], [289, 42, Z], [303, 42, Z], [320, 42, Z + 13], [338, 42, Z + 6], [340, 42, Z], [354, 42, Z]];
const lutPath = [...IN(1), [CAB.x + 8, FY + 2, ZS + 6], FR(7, 4), FR(7, 5), FR(7, 6), FR(7, 7)];
const ckPath = [[30, CK_Y, zh], [97, CK_Y, zh], ...CKL];
const ffPath = [...DL, [90, wy, zf + 3], [96, wy, zf + 2], [101, wy, zf + 2], [107.5, wy, zf + 6]];
J.write({
  file: "pin", fig: "Fig 4", title: "De la table à la LED",
  label: "Le circuit posé en ligne sur un morceau de silicium. À gauche, une armoire de 64 cases reçoit deux fils ; un cadre se déplace sur la rangée du haut et s’arrête sur la case choisie. À côté, une bascule : une porte entre deux montants, commandée par une barrière en créneaux qui représente l’horloge. Plus loin, deux gros transistors entre deux barres d’alimentation, puis un plot métallique. Un fil en arc descend du silicium vers une bille de soudure et la carte. Le courant y traverse une résistance, puis la LED, qui s’allume.",
  caption: "Les pièces ne sont pas à la même échelle : la table et la bascule sont, en vrai, des milliers de fois plus petites que la LED. L’armoire et la porte sont des images ; les 64 cases et leur contenu sont exacts pour ce circuit. En bas à droite, la carte avec la résistance de 330 Ω et LD0.",
  body: [...ground, boardLines, copper, underSub, ...silicon, gl, inputs, T.ordered(), bondW],
  paths: {
    q01: lutPath,
    q02: [...ckPath, [98, wy, zf + 22, "hide"], [...DL[0], "hide"], ...ffPath],
    q03: toOut,
    q04: ledPath,
    q05: [FR(7, 7), [CAB.x + CAB.w, wy, zc - 20, "hide"], ...ffPath, ...toOut, ...ledPath],
  },
  readouts: { q01: "00 → 0 · 10 → 0 · 01 → 0 · 11 → 1", q02: "recopie au front, toutes les 10 ns", q03: "le transistor du haut conduit", q04: "330 Ω · ≈ 4 mA · LD0 allumée", q05: "tout travaille en même temps" },
  holds: { q01: 1.4 },
  anchors: { lut6: [CAB.x + 26, CAB.y + 8, zc], slice: [14, 64, ZS + 0.8], "flip-flops": [98, wy, zf + 25], "clock-buffer": [42, CK_Y, zh], "io-buffer": [170, 20, ZS + 4.8], "io-bank": [204, 4.5, ZS + 4], routing: [126, wy, ZS + 3], leds: [320.5, 42, Z + 13] },
  extraLive: `
const q = (n) => svg.querySelector('[data-part="' + n + '"]');
const frame = q("frame"), gate = q("gate"), dl = q("d"), ql = q("q"), led = q("led"), pm = q("pmos");
const OFF = ${JSON.stringify(off)}, up = axisVector(P, [0, 0, 1]);
let t = 0;
const cl = (v) => Math.min(1, Math.max(0, v)), ease = (v) => v * v * (3 - 2 * v);
function phaseFrame({ index, d, total, dt, calm }) {
  t += dt;
  const u = calm ? 1 : cl(d / total);
  // the reading frame visits 00, 10, 01, 11 in the first step, and stays on 11 afterwards
  let s = 3;
  if (index === 0) { const v = cl((u - 0.52) / 0.46) * 3; s = v; }
  const i = Math.min(2, Math.floor(s)), f = ease(s - i), a = OFF[i], b = OFF[i + 1];
  frame.setAttribute("transform", "translate(" + (a[0] + (b[0] - a[0]) * f).toFixed(2) + " " + (a[1] + (b[1] - a[1]) * f).toFixed(2) + ")");
  const out = index > 0 || u > 0.97 ? 1 : 0;
  dl.style.opacity = out ? ".9" : "0";
  // the gate opens for a moment when the pulse reaches it (step 2), and at a steady pace in the last step
  let g = 0;
  if (!calm && index === 1) g = ease(cl(1 - Math.abs(u - 0.9) / 0.12));
  if (!calm && index === 4) g = ease(cl(1 - Math.abs((t * 0.9) % 1 - 0.5) / 0.2));
  gate.setAttribute("transform", "translate(" + (up[0] * g * 9).toFixed(2) + " " + (up[1] * g * 9).toFixed(2) + ")");
  const held = index > 1 || (index === 1 && u > 0.93);
  ql.style.opacity = held ? ".95" : "0";
  pm.style.opacity = index > 2 || (index === 2 && u > 0.55) ? "1" : "0";
  led.style.opacity = index === 4 ? ".75" : index === 3 ? (cl((u - 0.72) / 0.12) * 0.75).toFixed(2) : "0";
}
`,
  extraCss: CSS.replace("</style>", `
.hwf-figure .bc-ball{fill:var(--anatomy-top);stroke:var(--anatomy-mid);stroke-width:.8px}
.hwf-figure .bc-under{fill:none;stroke:var(--anatomy-shade-0);stroke-width:3px;opacity:.5}
.hwf-figure .bp-slice .iso-top{fill:var(--anatomy-shade-3)}
.hwf-figure .bp-one{fill:var(--anatomy-hi)}
.hwf-figure .bp-nil{fill:var(--anatomy-lo)}
.hwf-figure .bp-frame{fill:none;stroke:var(--anatomy-lit);stroke-width:2px}
.hwf-figure .bp-wave{fill:var(--anatomy-face)}
.hwf-figure .bp-waveside{fill:var(--anatomy-shade-2);stroke:var(--anatomy-lo);stroke-width:.5px}
.hwf-figure .bp-crest{fill:none;stroke:var(--anatomy-hi);stroke-width:1.5px}
.hwf-figure .bp-q{fill:var(--anatomy-lo)}
.hwf-figure .bp-src,.hwf-figure .bp-drn{fill:var(--anatomy-lo)}
.hwf-figure .bp-drn{opacity:.75}
.hwf-figure .bp-chan{opacity:0}
.hwf-figure .bp-on{fill:var(--anatomy-lit);opacity:.65}
.hwf-figure .bp-strap{fill:none;stroke:var(--anatomy-mid);stroke-width:1.6px}
.hwf-figure .bp-copper{fill:var(--anatomy-face)}
.hwf-figure .bp-bond .iso-top{fill:var(--anatomy-hi)}
.hwf-figure .bp-lens .iso-top{fill:color-mix(in srgb,var(--anatomy-top) 45%,var(--anatomy-hi))}
.hwf-figure [data-part="led"]{filter:blur(12px)}
.hwf-figure .hwf-card[data-on] .bp-one,.hwf-figure .hwf-card[data-on] .bp-q,.hwf-figure .hwf-card[data-on] .bp-lens .iso-top{fill:var(--anatomy-lit)}
.hwf-figure .hwf-card[data-on] .bp-wave,.hwf-figure .hwf-card[data-on] .bp-copper{fill:var(--anatomy-lit-top)}
.hwf-figure .hwf-card[data-on] .bp-crest{stroke:var(--anatomy-lit)}
.hwf-figure .hwf-card[data-on] .bp-slice .iso-top{fill:color-mix(in srgb,var(--anatomy-lit-top) 30%,var(--anatomy-shade-2))}
.hwf-figure .hwf-card[data-on] .bx-pcb .iso-top{fill:color-mix(in srgb,var(--anatomy-lit-top) 26%,var(--anatomy-shade-2))}
</style>`),
  en: {
    title: "From the table to the LED",
    readouts: { q01: "00 → 0 · 10 → 0 · 01 → 0 · 11 → 1", q02: "copies at the edge, every 10 ns", q03: "the upper transistor conducts", q04: "330 Ω · ≈ 4 mA · LD0 lit", q05: "everything works at once" },
    label: "The circuit laid out in a line on a piece of silicon. On the left, a cabinet of 64 cells receives two wires; a frame moves along the top row and stops on the chosen cell. Beside it, a flip-flop: a gate between two posts, driven by a crenellated fence that stands for the clock. Further on, two large transistors between two supply bars, then a metal pad. An arched wire goes down from the silicon to a solder ball and the board. There the current crosses a resistor, then the LED, which lights up.",
    caption: "The parts are not at one scale: the table and the flip-flop are, in reality, thousands of times smaller than the LED. The cabinet and the gate are images; the 64 cells and their content are exact for this circuit. At the bottom right, the board with the 330 Ω resistor and LD0.",
  },
});
