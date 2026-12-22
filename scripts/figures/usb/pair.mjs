// Phase « Dix milliards de bits par seconde » (u15–u20) of the USB page journey, framed by ../journey.mjs.
// The object: a bench. On the left, a full USB-C cable stripped layer by layer; one of its pairs runs to an
// oscilloscope whose screen shows, from top to bottom, the charge of the line with and without a receiver, the
// signal at the start, the training motif, the signal on arrival and after the equaliser. In front, a packet
// and one of its blocks (4 + 128 bits, in proportion), then an open tube where three kinds of packets take turns.
import { journey } from "../journey.mjs";
import { parts, CSS } from "./lib/parts.mjs";

const J = await journey({
  page: "usb", phase: "pair",
  fit: [[-112, 14, 2], [-112, -20, 54], [-54, 88, 0], [-54, 112, 0], [142, 112, 0], [174, 88, 6], [140, -40, 0], [140, -66, 88], [14, -66, 90]],
  azimuth: 53, elevation: 36, width: 760, height: 540, pad: 14,
});
const { k, P, at, L, D, poly, card, write, range, m, slab, cyl, onX, onY, onZ, plan, fill, top, rrect, circle, prism, curve, wire, VIEW } = parts(J);
const halo = (x, y, w, d, h = 4) => `<path class="iso-halo" d="${k.haloOf({ x, y, w, d, r: 3 }, 0, h, P)}"/>`;
const line = (cls, d) => `<path class="u-t u-${cls}" d="${d}"/>`;

// ---------- the cable, stripped ----------
const C = { y: -12, z: 28 }, R = 26, X0 = -112, XJ = -62;
const ringAt = (r, dy = 0, dz = 0, n = 32) => circle(C.y + dy, C.z + dz, r, n);
function mesh(x0, x1, r) {
  const net = [], N = 26, M = 14;
  for (let s = 0; s < N; s++) for (const dir of [1, -1]) {
    let run = [];
    for (let i = 0; i <= M; i++) {
      const t = (s / N) * 2 * Math.PI + (dir * i * Math.PI) / 16, vis = Math.cos(t) * VIEW[1] + Math.sin(t) * VIEW[2] > 0;
      if (vis) run.push([x0 + ((x1 - x0) * i) / M, C.y + r * Math.cos(t), C.z + r * Math.sin(t)]);
      else { if (run.length > 1) net.push(poly(run)); run = []; }
    }
    if (run.length > 1) net.push(poly(run));
  }
  return L(net.join(""), { tone: "hi" });
}
const disc = (x, y, z, r, cls) => `<path class="u-${cls}" d="${poly(circle(y, z, r, 24).map(([u, w]) => [x, u, w]), true)}"/>`;
function cable() {
  const o = [halo(X0, C.y - 18, 80, 36, 6)];
  const cab = (s) => card("usb-c-cable", s);
  o.push(cab(m("over", prism("x", ringAt(R, 0, 0, 44), X0, XJ, { crease: "none", hole: ringAt(R - 2.6, 0, 0, 44) }))));
  o.push(cab(m("metal", prism("x", ringAt(R - 2.6, 0, 0, 44), XJ, XJ + 13, { crease: "none", hole: ringAt(R - 3.8, 0, 0, 44) })) + mesh(XJ, XJ + 13, R - 2.55)));
  o.push(cab(m("light", prism("x", ringAt(R - 3.8, 0, 0, 44), XJ + 13, XJ + 20, { crease: "none", hole: ringAt(R - 4.4, 0, 0, 44) })) + fill("deep", poly(ringAt(R - 4.4, 0, 0, 44).map(([y, z]) => [XJ + 20, y, z]), true))));
  // what the cable holds, drawn from back to front
  const S = XJ + 20, parts = [];
  const round = (y, z, r, len, cls, ids, core = r * 0.55) => parts.push([y, z, card(ids, m(cls, prism("x", ringAt(r, y, z, 24), S, S + len, { crease: "none" })) + prismCore(y, z, core, S + len, 2.4))]);
  const prismCore = (y, z, r, x, len) => m("cu", prism("x", ringAt(r, y, z, 16), x, x + len, { crease: "none" }));
  for (const [y, z, pulled] of [[-10.2, -10], [10.2, -10], [-10.2, 10], [10.2, 10, 1]]) {
    const ids = pulled ? "high-speed-pair lanes" : "lanes", e = S + (pulled ? 17 : 5);
    const two = [-2.7, 2.7].map((d) => m(d < 0 ? "wa" : "wb", prism("x", ringAt(2.5, y + d, z, 18), e, e + (pulled ? 3 : 3), { crease: "none" })) + (pulled ? "" : prismCore(y + d, z, 1.2, e + 3, 2.4))).join("");
    parts.push([y, z, card(ids, m("foilp", prism("x", rrect(C.y + y - 6.4, C.z + z - 4.6, C.y + y + 6.4, C.z + z + 4.6, 4.4, 6), S, e, { crease: "lo" })) + two)]);
  }
  round(-17.2, 0, 4, 5, "wr", "usb-c-cable"); round(17.2, 0, 4, 5, "wk", "usb-c-cable");
  round(-2.3, 0, 2.1, 5, "wb", "usb-c-cable"); round(2.3, 0, 2.1, 5, "wa", "usb-c-cable");
  round(-2.1, 17.4, 1.8, 4, "wb", "usb-c-cable"); round(2.1, 17.4, 1.8, 4, "wr", "usb-c-cable");
  round(-2.1, -17.4, 1.8, 4, "wa", "usb-c-cable"); round(2.1, -17.4, 1.8, 4, "wk", "usb-c-cable");
  o.push(...parts.sort((a, b) => a[0] * VIEW[1] + a[1] * VIEW[2] - b[0] * VIEW[1] - b[1] * VIEW[2]).map((q) => q[2]));
  return o.join("");
}
// ---------- the oscilloscope ----------
const O = { x: 16, y: -66, w: 124, d: 26, h: 80 }, FY = O.y + O.d, JX = [27, 38], JZ = 14;
const SC = { x0: 50, x1: 134, z0: 9, z1: 78 };
// the pair leaves the cable towards the two inputs of the oscilloscope
const PX = XJ + 40, PY = C.y + 10.2, PZ = C.z + 10;
const lead = (d, i) => curve([[PX, PY + d, PZ], [PX + 14, PY + d * 1.1, PZ + 1], [PX + 28, PY + d * 1.2 + 2, PZ - 5], [JX[i] - 6, FY + 19 - i * 2, 22], [JX[i], FY + 12, JZ + 1], [JX[i], FY + 6, JZ]], 8);
function pairLeads() {
  return card("high-speed-pair", [[-2.7, 0, "white"], [2.7, 1, "copper"]].map(([d, i, c]) => wire(lead(d, i), 1.9, c, { cap: "butt" })).join("") + JX.map((x) => m("metal", prism("y", circle(x, JZ, 3, 20), FY + 1, FY + 8, { crease: "none" }))).join(""));
}
const BITS = [1, 0, 1, 1, 0, 0, 1, 0, 0, 0, 1, 1, 1, 0, 1, 0, 1, 1, 0, 1];
const N = 400, WX = [SC.x0 + 3, SC.x1 - 3];
const level = (b, t) => { const p = t * b.length, i = Math.min(b.length - 1, Math.floor(p)), f = p - i, a = b[Math.max(0, i - 1)], e = 0.16; return f < e ? a + (b[i] - a) * (0.5 - 0.5 * Math.cos((Math.PI * f) / e)) : b[i]; };
const smooth = (v, tau) => { let y = v[0], z = v[0]; return v.map((q) => { y += (q - y) / tau; z += (y - z) / (tau * 0.4); return z; }); };
const plot = (v, z, h) => poly(v.map((q, i) => [WX[0] + ((WX[1] - WX[0]) * i) / (v.length - 1), FY + 0.1, z + q * h]));
const sent = range(N, (i) => level(BITS, i / N)), blur = smooth(sent, 34);
const back = smooth(sent, 2.6).map((q) => q);
const motif = range(N, (i) => level(range(32, (j) => [1, 1, 0, 1, 0, 0, 1, 0][j % 8]), i / N));
function scope() {
  const o = [halo(O.x, O.y, O.w, O.d, 10)];
  for (const x of [O.x + 8, O.x + O.w - 18]) o.push(m("dark", slab(x, O.y + 3, 10, O.d - 4, 0, 4, "mid", { r: 1 })));
  o.push(m("light", slab(O.x, O.y, O.w, O.d, 4, O.h, "hi", { r: 2, steps: 4, bevel: 0.6 })));
  o.push(fill("deep", onZ(4 + O.h + 0.05, O.x + 44, O.y + 9, O.x + 80, O.y + 15)), L(onZ(4 + O.h + 0.05, O.x + 44, O.y + 9, O.x + 80, O.y + 15), { tone: "lo" }));
  const y = FY + 0.05;
  o.push(fill("panel", onY(y, O.x + 3, 6, SC.x0 - 3, 81)), fill("deep", onY(y, SC.x0, SC.z0, SC.x1, SC.z1)), L(onY(y, SC.x0, SC.z0, SC.x1, SC.z1), { tone: "hi" }));
  o.push(L(range(9, (i) => poly([[SC.x0 + ((i + 1) * 84) / 10, y, SC.z0], [SC.x0 + ((i + 1) * 84) / 10, y, SC.z1]])).join("") + [22, 36, 48, 61].map((z) => poly([[SC.x0, y, z], [SC.x1, y, z]])).join(""), { tone: "lo" }));
  // knobs, keys, inputs
  for (const [x, z, r] of [[27, 68, 4.4], [39, 68, 4.4], [33, 52, 5.6]]) o.push(m("metal", prism("y", circle(x, z, r, 26), FY, FY + 4.5, { crease: "none" })), `<path class="u-ink" d="${poly([[x, FY + 4.6, z + r * 0.3], [x, FY + 4.6, z + r * 0.85]])}"/>`);
  o.push(fill("tin", range(6, (i) => onY(y, 22.5 + (i % 3) * 8, 33 + Math.floor(i / 3) * 5, 27.5 + (i % 3) * 8, 36 + Math.floor(i / 3) * 5)).join("")));
  for (const x of JX) o.push(m("metal", prism("y", circle(x, JZ, 4, 22), FY, FY + 1.4, { crease: "none" })));
  // the traces
  const rise = (tau) => range(N, (i) => 1 - Math.exp(-(i / N) / tau));
  o.push(card("receiver-detection", line("ta", plot(rise(0.05), 64.5, 10.5)) + line("tb", plot(rise(0.33), 64.5, 10.5))));
  o.push(card("differential-signal", line("ta", plot(sent, 50, 8.8)) + line("tb", plot(sent.map((q) => 1 - q), 50, 8.8))));
  o.push(card("link-training", line("ta", plot(motif, 38.4, 7))));
  o.push(card("equalization", line("tb", plot(blur, 24.5, 9)) + line("ta", plot(back, 11.4, 8.6))));
  return o.join("");
}

// ---------- a packet, and one of its blocks ----------
function packet() {
  const y = 28, d = 11, z = 0, h = 6, o = [halo(-36, y, 190, d, h)], x0 = -34;
  o.push(m("gold", slab(x0, y, 13, d, z, h, "hi", { r: 0.5 })));
  o.push(m("metal", slab(x0 + 14, y, 158, d, z, h, "hi", { r: 0.5 })), L(range(38, (i) => poly([[x0 + 18 + i * 4, y, h + 0.03], [x0 + 18 + i * 4, y + d, h + 0.03], [x0 + 18 + i * 4, y + d, 0]])).join(""), { tone: "lo" }));
  o.push(m("light", slab(x0 + 173, y, 10, d, z, h, "hi", { r: 0.5 })));
  return card("usb-packet", o.join(""));
}
const U = 1.32, BX = -42, BY = 58;
function block() {
  const d = 8, o = [halo(BX, BY, 186, d, 4)];
  for (let i = 0; i < 4; i++) o.push(m("gold", slab(BX + i * U * 1.6, BY, U * 1.4, d, 0, 8, "hi", { r: 0.1, crease: "lo" })));
  for (let b = 0; b < 16; b++) { const x = BX + 4 * U * 1.6 + 1.4 + b * (8 * U + 0.4); o.push(m("light", slab(x, BY, 8 * U, d, 0, 4.4, "mid", { r: 0.1 })) + L(range(7, (i) => poly([[x + (i + 1) * U, BY, 4.43], [x + (i + 1) * U, BY + d, 4.43], [x + (i + 1) * U, BY + d, 0]])).join(""), { tone: "lo" })); }
  return card("line-coding", o.join(""));
}

// ---------- the shared tube of USB4 and Thunderbolt ----------
const T = { y: 98, z: 11, x0: -60, x1: 136 };
function tube() {
  const o = [halo(T.x0, T.y - 10, T.x1 - T.x0, 20, 6)];
  const half = (r) => range(15, (i) => { const t = Math.PI + (i / 14) * Math.PI; return [T.y + r * Math.cos(t), T.z + r * Math.sin(t)]; });
  const ring = [...half(10.4), ...half(9).reverse()];
  o.push(card("usb4", m("metal", prism("x", ring, T.x0, T.x1, { crease: "none" }))));
  const seq = "apadpapdaapdpa", kinds = { a: ["light", 12], p: ["gold", 9], d: ["chip", 15] };
  let x = T.x0 + 3; const p = [];
  for (const q of seq) { const [cls, w] = kinds[q]; p.push(card("tunnelling", m(cls, slab(x, T.y - 5.8, w, 11.6, 5, 9.6, "hi", { r: 0.5, bevel: 0.4 })) + m("lab", fill("tag", onZ(14.65, x + 1, T.y - 4.6, x + 2.8, T.y + 4.6))))); x += w + 1.6; }
  o.push(...p);
  // the near lip of the tube, over the packets
  const lip = half(10.4).slice(9), lin = half(9).slice(9).reverse();
  o.push(card("usb4", m("metal", prism("x", [...lip, ...lin], T.x0, T.x1, { crease: "none", only: lip.length - 1 }))));
  // the plug at the end, with its bolt
  const Z = T.z;
  o.push(card("thunderbolt", m("over", prism("x", rrect(T.y - 14, Z - 8, T.y + 14, Z + 8, 7.4, 8), T.x1 + 1, T.x1 + 27, { crease: "none" })) + m("light", prism("x", rrect(T.y - 9.6, Z - 3.6, T.y + 9.6, Z + 3.6, 3.5, 7), T.x1 + 27, T.x1 + 38, { crease: "none", hole: rrect(T.y - 8.6, Z - 2.6, T.y + 8.6, Z + 2.6, 2.6, 7) })) + fill("void", poly(rrect(T.y - 8.6, Z - 2.6, T.y + 8.6, Z + 2.6, 2.6, 7).map(([y, z]) => [T.x1 + 38, y, z]), true)) + fill("pale", top([[T.x1 + 6, T.y + 1], [T.x1 + 15, T.y - 3.4], [T.x1 + 14, T.y + 0.4], [T.x1 + 22, T.y - 1], [T.x1 + 12.6, T.y + 3.6], [T.x1 + 13.8, T.y - 0.2]], Z + 8.05, true))));
  return o.join("");
}

const BODY = [scope(), cable(), pairLeads(), packet(), block(), tube()];
const S0 = XJ + 20, onT = (z) => [0, 0.25, 0.5, 0.75, 1].map((t) => [WX[0] + (WX[1] - WX[0]) * t, FY, z]);
const samp = (v, z, h, n = 40) => range(n + 1, (i) => { const j = Math.min(N - 1, Math.round((i / n) * N)); return [WX[0] + ((WX[1] - WX[0]) * j) / (N - 1), FY + 0.1, z + v[j] * h]; });
write({
  file: "pair", fig: "Fig 4", title: "Dix milliards de bits par seconde",
  label: "Un banc de mesure. À gauche, un gros câble USB-C dénudé couche par couche : gaine, tresse, feuille, puis quatre paires blindées, deux fils d'alimentation et six fils fins. Une paire en sort et rejoint les deux entrées d'un oscilloscope. Son écran montre cinq tracés : une tension qui monte vite ou lentement, un signal net, un motif répété, un signal flou, puis le même redressé. Devant, un paquet et un bloc de 132 bits, puis un tube ouvert où se succèdent des paquets de trois sortes, terminé par une fiche marquée d'un éclair.",
  caption: "Sur l'écran, de haut en bas : la charge sans et avec récepteur, le signal au départ sur ses deux fils, le motif de réglage, le signal à l'arrivée, puis après l'égaliseur. Devant : un paquet, un bloc de 4 + 128 bits, et le tube partagé de l'USB4.",
  body: BODY,
  paths: {
    u15: [[S0 + 4, C.y - 10.2, C.z - 10], [S0 + 12, C.y + 10.2, C.z - 6], [S0 + 12, C.y - 8, C.z + 13], [S0 + 12, PY, PZ + 4], ...lead(0, 0).filter((_, i) => i % 5 === 0)],
    u16: samp(range(N, (i) => 1 - Math.exp(-(i / N) / 0.33)), 64.5, 10.5, 16),
    u17: [...lead(-2.7, 0).filter((_, i) => i % 5 === 0), [WX[0], FY, 50, "hide"], ...samp(sent, 50, 8.8, 80)],
    u18: [...samp(blur, 24.5, 9, 60), [WX[0], FY, 11.4, "hide"], ...samp(back, 11.4, 8.6, 80)],
    u19: [[BX, BY + 4, 8.2], [BX + 8, BY + 4, 8.2], [BX + 10, BY + 4, 4.6], [136, BY + 4, 4.6]],
    u20: [[T.x0, T.y, 15], [T.x1 - 2, T.y, 15], [T.x1 + 26, T.y, 19.4]],
  },
  readouts: { u15: "une paire pour chaque sens", u16: "elle traîne : quelqu'un est là", u17: "2 cm par bit", u18: "≈ 23 dB de perte admise", u19: "128 ÷ 132 = 97 %", u20: "40 Gb/s partagés" },
  holds: { u16: 1.2, u18: 1.4, u20: 1.3 },
  anchors: {
    "usb-c-cable": [-92, C.y, C.z + R], "high-speed-pair": lead(0, 0)[20], lanes: [S0 + 9, C.y - 10.2, C.z + 14.6], "receiver-detection": [90, FY, 74], "differential-signal": [118, FY, 58], "link-training": [118, FY, 45], equalization: [118, FY, 20],
    "line-coding": [54, BY + 4, 4.4], "usb-packet": [94, 33, 6], tunnelling: [44, T.y, 14.6], usb4: [-50, T.y + 9, 8], thunderbolt: [T.x1 + 14, T.y, T.z + 8],
  },
  extraLive: "",
  extraCss: `<style>${CSS}
.u-over .iso-top{fill:color-mix(in srgb,var(--anatomy-top) 82%,var(--anatomy-lo))}
.u-over .iso-shade[data-shade]{fill:var(--anatomy-top)}
.u-over .iso-shade[data-shade="1"]{fill:var(--anatomy-shade-3)}
.u-panel{fill:var(--anatomy-top)}
.u-cu .iso-top,.u-wb .iso-top{fill:#d29a6d}.u-cu .iso-shade[data-shade],.u-wb .iso-shade[data-shade]{fill:#b27d55}
.u-wa .iso-top{fill:var(--anatomy-hi)}.u-wa .iso-shade[data-shade]{fill:var(--anatomy-mid)}
.u-wr .iso-top{fill:#c0666a}.u-wr .iso-shade[data-shade]{fill:#96494d}
.u-wk .iso-top{fill:var(--anatomy-lo)}.u-wk .iso-shade[data-shade]{fill:var(--anatomy-shade-3)}
.u-foilp .iso-top{fill:color-mix(in srgb,var(--anatomy-mid) 60%,var(--anatomy-hi))}.u-foilp .iso-shade[data-shade]{fill:color-mix(in srgb,var(--anatomy-top) 35%,var(--anatomy-mid))}
.u-t{fill:none;stroke-width:1.5px;stroke-linejoin:round;stroke-linecap:round;transition:stroke .45s}
.u-ta{stroke:var(--anatomy-hi)}.u-tb{stroke:#d29a6d}
.u-tag{fill:var(--anatomy-shade-1);opacity:.7}
.hwf-card[data-on] .u-ta{stroke:var(--anatomy-lit);stroke-width:2px}
.hwf-card[data-on] .u-tb{stroke:color-mix(in srgb,var(--anatomy-lit) 35%,#e6ad7f);stroke-width:2px}
.hwf-figure .hwf-card[data-on] .u-foilp .iso-top{fill:var(--anatomy-lit)}
.hwf-figure .hwf-card[data-on] .u-foilp .iso-shade[data-shade]{fill:color-mix(in srgb,var(--anatomy-lit-top) 60%,var(--anatomy-lit))}
</style>`,
  en: {
    title: "Ten billion bits per second",
    label: "A test bench. On the left, a thick USB-C cable stripped layer by layer: jacket, braid, foil, then four shielded pairs, two power wires and six thin wires. One pair leaves it for the two inputs of an oscilloscope. Its screen shows five traces: a voltage that climbs fast or slowly, a clean signal, a repeated motif, a blurred signal, then the same one restored. In front, a packet and a block of 132 bits, then an open tube where packets of three kinds follow one another, ending in a plug marked with a bolt.",
    caption: "On the screen, from top to bottom: the charge without and with a receiver, the signal at the start on its two wires, the training motif, the signal on arrival, then after the equaliser. In front: a packet, a block of 4 + 128 bits, and the shared tube of USB4.",
    readouts: { u15: "one pair per direction", u16: "it lags: someone is there", u17: "2 cm per bit", u18: "≈ 23 dB of loss allowed", u19: "128 ÷ 132 = 97%", u20: "40 Gb/s shared" },
  },
});
