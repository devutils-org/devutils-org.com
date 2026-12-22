// Phase « La boucle d'échantillons » (s06–s10) of the sound card page journey, framed by ../journey.mjs.
// The object: the loop of samples drawn as the pinned disc of a music box, standing on a corner of the
// computer's main board: 128 pairs of pins (one for eight samples), cut into four quarters, a writing
// arm and a reading arm. On the right, the computer's USB controller, the cable with three parcels of six
// samples, then the corner of the sound card: receiver chip, its small reserve and the crystal.
import { journey } from "../journey.mjs";
import { scene } from "./lib/common.mjs";

const N = 128, RIN = 51, ROUT = 78, RL = 70, RR = 60; // pins: left ear outside, right ear inside
const MB = { x: -86, y: -86, w: 204, d: 172, r: 4 }, DZ = 9; // main board, top of the disc
const UY = -48;
const SC = { x: 206, y: UY - 56, w: 74, d: 88, r: 2 }; // the cable's line
const CX0 = 124, CX1 = 200;
const zOf = (i) => DZ + 17 + 13 * Math.sin((2 * Math.PI * (i * 8 + 4) * 440) / 48000);

const J = await journey({
  page: "audio", phase: "buffer",
  fit: [[MB.x, MB.y + MB.d, -8], [MB.x, MB.y, -2], [SC.x + SC.w, SC.y, 0], [SC.x + SC.w, SC.y + SC.d, -8], [MB.x + MB.w, MB.y + MB.d, -8], [-60, -60, 44]],
  azimuth: 56, elevation: 40, width: 760, height: 452, pad: 12,
});
const { k, P, at, L, D, poly, card, write, range, wrap, box, slab, cyl, top, outline, area, onX, onY, tube, curve, painter, lathe, lie, discY, chip, smd, can, CSS } = scene(J);
const { put, flush } = painter("buffer");
const B = (x, y, w, d, z0, z1, svg) => put([x, x + w, y, y + d, z0, z1], svg);
const ang = (i) => (i / N) * 2 * Math.PI;

// ---------- the two boards ----------
const HC = { x: 86, y: UY + 14, w: 22 };
function mainBoard() {
  const out = [`<path class="iso-halo" d="${k.haloOf(MB, -8, 4, P)}"/>`, wrap("au-board", slab(MB, -4, 4, "hi", { steps: 5, crease: "mid" }))], tr = [];
  // tracks from the disc's place to the controller, and to the port
  for (const i of range(8)) tr.push(top([[70 - i * 0.6, 52 + i * 3], [84 + i * 1.4, 52 + i * 3 - 8], [HC.x + 2 + i * 2.5, 26 - i], [HC.x + 2 + i * 2.5, HC.y + HC.w + 1]], 0));
  for (const o of [0, 2.4]) tr.push(top([[HC.x + 14 + o, HC.y - 1], [HC.x + 14 + o, UY + 6]], 0));
  for (const i of range(4)) tr.push(top([[76, -80 + i * 2], [98, -80 + i * 2], [108 - i * 2, -72 + i * 2], [108 - i * 2, UY - 8]], 0));
  for (const i of range(5)) tr.push(top([[-82, 60 + i * 3.4], [-66 + i * 2, 60 + i * 3.4], [-52 + i * 2, 76 + i * 1.6], [60, 76 + i * 1.6], [70 + i * 2, 68], [112, 68 - i * 3]], 0));
  out.push(L(tr.join(""), { tone: "lo" }));
  for (const [x, y] of [[-79, -79], [-79, 79], [111, 79]]) out.push(area("tin", k.ring(x, y, 4, 0, P, 22)), area("hole", k.ring(x, y, 2.2, 0, P, 18)));
  return out.join("");
}
function boardParts() {
  B(HC.x - 1.2, HC.y - 1.2, HC.w + 2.4, HC.w + 2.4, 0, 3, card("usb-packet", chip(HC.x, HC.y, HC.w, HC.w, 0, 2.6, { pins: 14, four: true }) + L(outline(box(HC.x + 4, HC.y + 4, 14, 14, 0.6), 2.75), { tone: "lo" })));
  B(98, UY - 7, 20, 14, 0, 7.4, card("usb-packet", wrap("au-metal", slab({ x: 98, y: UY - 7, w: 20, d: 14, r: 2 }, 0, 7.4, "hi", { steps: 4 })) + area("pad", outline(box(101, UY - 4, 3, 2), 7.4) + outline(box(101, UY + 2, 3, 2), 7.4))));
  for (const [x, y, a] of [[84, 78, "x"], [90, 78, "x"], [96, 78, "x"], [90, UY + 2, "y"], [84, UY - 14, "x"], [90, UY - 14, "x"], [114, 10, "y"], [114, 16, "y"]]) B(x - 2, y - 2, 4, 4, 0, 1.6, smd(x, y, 0, a, 1.6));
  for (const [x, y] of [[106, 42], [-74, -66]]) B(x - 6, y - 6, 12, 12, 0, 13, can(x, y, 0, 5.4, 13));
  B(47, -84, 28, 10, 0, 2, chip(47, -84, 28, 9.4, 0, 1.8, { pins: 0, dot: true }));
}
const RX = [226, UY - 8, 16], XT = [226, UY - 46], FIFO = { x: 252, y: UY - 16, w: 18, d: 32 };
function cardBoard() {
  const tr = [];
  for (const o of [0, 2.4]) tr.push(top([[218, UY - 1.2 + o], [225, UY - 1.2 + o]], 0));
  for (const o of range(5)) tr.push(top([[243, UY - 5 + o * 2.4], [251, UY - 5 + o * 2.4]], 0));
  tr.push(top([[233, UY - 34], [233, UY - 9.4]], 0), top([[242, UY - 40], [262, UY - 40], [262, UY - 16.6]], 0));
  return `<path class="iso-halo" d="${k.haloOf(SC, -8, 4, P)}"/>` + wrap("au-board", slab(SC, -4, 4, "hi", { steps: 4, crease: "mid" })) + L(tr.join(""), { tone: "mid" })
    + [[SC.x + 67, SC.y + 7], [SC.x + 67, SC.y + 81]].map(([x, y]) => area("tin", k.ring(x, y, 3.6, 0, P, 20)) + area("hole", k.ring(x, y, 2, 0, P, 16))).join("");
}
// the reserve: a small tray of twelve places, half of them filled
const FP = range(12, (i) => [FIFO.x + 5.4 + (i % 2) * 7.2, FIFO.y + 3.4 + Math.floor(i / 2) * 5.04, i]);
const pin = (x, y, z0, z1, cls, extra = "") => {
  const a = at([x, y, z0]), b = at([x, y, z1]);
  return `<g class="au-pin ${cls}"${extra}><path class="e" d="M${a[0].toFixed(1)} ${a[1].toFixed(1)}L${b[0].toFixed(1)} ${b[1].toFixed(1)}"/><path class="s" d="M${a[0].toFixed(1)} ${a[1].toFixed(1)}L${b[0].toFixed(1)} ${b[1].toFixed(1)}"/><circle class="t" cx="${b[0].toFixed(1)}" cy="${b[1].toFixed(1)}" r="1.7"/></g>`;
};
function cardParts() {
  B(208, UY - 7, 13, 14, 0, 7.4, card("usb-packet usb-receiver", wrap("au-metal", slab({ x: 208, y: UY - 7, w: 13, d: 14, r: 2 }, 0, 7.4, "hi", { steps: 4 }))));
  B(203, SC.y, 3, SC.d, -4, 16, card("enclosure", wrap("au-metal", slab(box(203, SC.y, 3, SC.d, 0.4), -4, 20, "hi")) ));
  B(RX[0] - 1.2, RX[1] - 1.2, 18.4, 18.4, 0, 3, card("usb-receiver clock-feedback", chip(RX[0], RX[1], 16, 16, 0, 2.6, { pins: 11, four: true }) + L(outline(box(RX[0] + 3.4, RX[1] + 3.4, 9.2, 9.2, 0.6), 2.75), { tone: "lo" })));
  B(XT[0], XT[1], 15, 11, 0, 4, card("clock-crystals", wrap("au-gold", slab(box(XT[0], XT[1], 15, 11, 1), 0, 1.2, "hi")) + wrap("au-alu2", slab(box(XT[0] + 1, XT[1] + 1, 13, 9, 1.6), 1.2, 2.8, "hi", { steps: 4 })) + area("pad", k.ring(XT[0] + 3.4, XT[1] + 3.2, 0.8, 4, P, 12))));
  const f = FIFO, pins = [...FP].sort((a, b) => k.depthOf([a[0], a[1], 0], P) - k.depthOf([b[0], b[1], 0], P)).map(([x, y, i]) => area("hole", k.ring(x, y, 1.6, 3, P, 14)) + `<g data-fifo="${i}"${i < 6 ? "" : ' style="opacity:0"'}>` + pin(x, y, 3, 12, "au-l") + "</g>").join("");
  B(f.x, f.y, f.w, f.d, 0, 13, card("clock-feedback", slab({ ...f, r: 1.6 }, 0, 3, "hi", { steps: 3, bevel: 0.4 }) + pins));
  for (const [x, y] of [[250, UY - 46], [256, UY - 46], [214, UY + 22], [220, UY + 22], [232, UY + 22]]) B(x - 1.6, y - 2, 3.2, 4, 0, 1.6, smd(x, y, 0, "y", 1.6));
}

// ---------- the pinned disc ----------
function disc() {
  const out = [];
  out.push(lathe(0, 0, [[ROUT + 3, 0], [ROUT + 3, 3], [ROUT, 4.4], [ROUT, DZ - 1], [ROUT - 1, DZ]], { cls: "au-iron", n: 96 }));
  out.push(`<path class="au-disc" d="${k.ring(0, 0, ROUT - 1, DZ, P, 96)}"/>`, L(k.ring(0, 0, ROUT - 1, DZ, P, 96), { tone: "hi" }));
  out.push(area("deep", k.ring(0, 0, RIN - 3, DZ, P, 72)), L(k.ring(0, 0, RIN - 3, DZ, P, 72), { tone: "mid" }));
  const ring = card("ring-buffer", out.join(""));
  // quarters: engraved joints
  const cuts = range(4, (q) => { const a = q * (Math.PI / 2) - Math.PI / N; return top([[(RIN - 3) * Math.cos(a), (RIN - 3) * Math.sin(a)], [(ROUT - 1) * Math.cos(a), (ROUT - 1) * Math.sin(a)]], DZ); }).join("");
  const t = k.radialTicks(0, 0, ROUT - 1, N, 8, DZ, [2.4, 4.4], P);
  return ring + card("ring-buffer", `<path class="au-joint" d="${cuts}"/>`) + card("sampling-rate", L(t.minor, { tone: "mid" }) + L(t.major, { tone: "hi" }));
}
function pins() {
  const list = [];
  for (let i = 0; i < N; i++) for (const [r, c] of [[RL, "au-l"], [RR, "au-r"]]) { const a = ang(i); list.push([k.depthOf([r * Math.cos(a), r * Math.sin(a), 0], P), r * Math.cos(a), r * Math.sin(a), i, c]); }
  list.sort((a, b) => a[0] - b[0]);
  const g = (l) => card("sample", l.map(([, x, y, i, c]) => pin(x, y, DZ, zOf(i), c, ` data-pin="${i}"`)).join(""));
  const m = list.findIndex(([d]) => d > 0);
  return [g(list.slice(0, m)), g(list.slice(m))];
}
const ARMZ = DZ + 33;
const hub = () => card("ring-buffer", lathe(0, 0, [[17, DZ], [17, DZ + 4], [12, DZ + 6], [9, DZ + 8], [9, ARMZ - 1]], { cls: "au-iron", n: 48 }));
const cap = () => card("ring-buffer", lathe(0, 0, [[9.6, ARMZ + 4], [9.6, ARMZ + 6.4], [8, ARMZ + 8.4]], { cls: "au-alu", n: 40 }));

// an arm: a bar from the hub to the pins, and its head; built here and rebuilt in the page
const ARM_SRC = `
function arm(kind, a, P, K) {
  const c = Math.cos(a), s = Math.sin(a), rot = (pts) => pts.map(([u, v]) => [u * c - v * s, u * s + v * c]);
  const Z = ${ARMZ}, S = (ring, z, h, tone) => K.solidSvg(K.extrude(rot(ring), z, h, P), { tone: tone || 'hi', crease: 'lo' });
  const out = [], near = K.depthOf([c * 60, s * 60, 0], P) > 0;
  if (kind === 'write') {
    const bar = S([[8, -3], [80, -3], [80, 3], [8, 3]], Z, 4);
    const head = S([[53, -8.5], [79, -8.5], [79, 8.5], [53, 8.5]], Z - 3, 9);
    const teeth = [60, 70].map((r) => S([[r - 1.7, -1.7], [r + 1.7, -1.7], [r + 1.7, 1.7], [r - 1.7, 1.7]], Z - 8, 5)).join('');
    out.push('<g class="au-light">' + teeth + bar + head + '</g>');
  } else {
    const bar = S([[8, -1.9], [77, -1.9], [77, 1.9], [8, 1.9]], Z, 3.2);
    const head = S([[55, -3.6], [75, -3.6], [75, 3.6], [55, 3.6]], Z - 2.4, 7);
    const tip = [60, 70].map((r) => S([[r - 1.4, -1], [r + 1.4, -1], [r + 1.4, 1], [r - 1.4, 1]], Z - 7.4, 5)).join('');
    out.push('<g class="au-gold">' + tip + bar + head + '</g>');
  }
  return out.join('');
}`;
const arm = new Function("return " + ARM_SRC.trim())();
const A0 = { write: 1.9, read: 1.9 - 1.75 * Math.PI };

// ---------- parcels on the cable ----------
const PZ = 12.4, PL = 17;
const parcel = (n) => {
  const x = 0, y = UY, out = [slab(box(x, y - 6.4, PL, 12.8, 2), PZ - 1.2, 2.6, "hi", { steps: 4, bevel: 0.4 })];
  const l = [];
  for (let i = 0; i < 6; i++) for (const o of [-2.9, 2.9]) l.push([x + 2.6 + i * 2.4, y + o, i]);
  l.sort((a, b) => k.depthOf([a[0], a[1], 0], P) - k.depthOf([b[0], b[1], 0], P));
  out.push(l.map(([px, py, i]) => pin(px, py, PZ + 1.4, PZ + 4.6 + 1.1 * i, "au-s")).join(""));
  // two feet astride the cable
  return `<g data-parcel="${n}" transform="translate(${tx(PX[n]).join(" ")})">` + out.join("") + "</g>";
};
const PX = [130, 154, 178];
const e0 = at([0, 0, 0]), e1 = at([1, 0, 0]);
const tx = (x) => [((e1[0] - e0[0]) * x).toFixed(1), ((e1[1] - e0[1]) * x).toFixed(1)];
const cableX = () => {
  // a tube seen from the side along x, with its two metal ends
  const y = UY, r = 3.4, z = 3.8;
  const plugs = (x0, x1) => wrap("au-iron", slab({ x: x0, y: y - 5.4, w: x1 - x0, d: 10.8, r: 1.6 }, 0.6, 6.8, "hi", { steps: 3, bevel: 0.6 }));
  return card("usb-packet", tube([[126, y, z], [198, y, z]], r, { tone: "hi" })) + card("usb-packet", plugs(118, 129)) + card("usb-packet", plugs(193, 203));
};
// the message that goes back, on a small rail beside the cable
const back = () => `<g data-back transform="translate(${tx(168).join(" ")})">` + card("clock-feedback", wrap("au-gold", slab(box(-4, UY + 13, 8, 6, 1.4), 2, 5, "hi", { steps: 4, bevel: 0.5 })) + `<path class="au-mark" d="${top([[2, UY + 14.6], [-1.6, UY + 16], [2, UY + 17.4]], 7)}"/>`) + "</g>";
const backRail = () => card("clock-feedback", wrap("au-metal", slab(box(118, UY + 14.6, 85, 2.8, 0.6), 0.4, 1.6, "hi", { crease: "none" })));

boardParts();
const main = flush();
cardParts();
const second = flush();
const [pBack, pFront] = pins();
const BODY = [
  mainBoard(), main.replace(/$/, ""), cardBoard(),
  // the disc stands on the main board, in front of nothing else
  disc(), pBack, hub(), pFront,
  `<g data-arm="read">${card("ring-buffer underrun usb-packet", arm("read", A0.read, P, k))}</g>`, `<g data-arm="write">${card("audio-stack underrun", arm("write", A0.write, P, k))}</g>`, cap(),
  cableX(), backRail(), ...PX.map((_, n) => card("usb-packet", parcel(n))), back(), second,
];

const onRing = (r, a, z) => [r * Math.cos(a), r * Math.sin(a), z];
const sweep = (a, b, r, z, n = 24) => range(n + 1, (i) => onRing(r, a + ((b - a) * i) / n, z));
const line = [HC.x + 11, HC.y + 11, 2.8];
write({
  file: "buffer", fig: "Fig 2", title: "La boucle d'échantillons",
  label: "La boucle d'échantillons, dessinée comme le disque à picots d'une boîte à musique. Deux rangées de tiges en font le tour, et leurs hauteurs dessinent une onde. Un bras clair écrit, un bras doré lit. Le disque est posé sur un coin de carte mère, à côté du contrôleur USB. Un câble part vers la droite ; trois petits colis de six échantillons le parcourent. Au bout, un coin de la carte son avec sa puce de réception, sa réserve à moitié pleine et son quartz.",
  caption: "Une image de ce qui se passe en mémoire. La vraie boucle est une zone de 8 192 octets en ligne droite. Il y a 128 paires de tiges, une pour huit échantillons : la rangée extérieure est l'oreille gauche. Les quatre traits marquent les quarts. Les colis passent huit mille fois par seconde.",
  body: [`<g class="au">`, ...BODY, `</g>`],
  paths: {
    s06: range(41, (i) => { const n = Math.round(12 + i); return onRing(RL, ang(n), zOf(n)); }),
    s07: sweep(0.35, 0.35 + Math.PI / 2, RL, ARMZ - 4),
    s08: [onRing(RL, 0.15, DZ + 20), [HC.x + 4, HC.y + 11, 2.8], line, [HC.x + 15, UY + 8, 0], [108, UY, 7.4], [130, UY, 8], [200, UY, 8], [214, UY, 7.4], [234, UY, 2.8]],
    s09: [[233, UY - 40, 4], [233, UY - 20, 0], [234, UY, 2.8], [220, UY + 14, 4], [200, UY + 16, 6], [120, UY + 16, 6], [110, UY + 4, 7.4], line],
    s10: sweep(1.15, 2.2, RL, DZ + 22),
  },
  readouts: { s06: "≈ 109 échantillons par tour d'onde", s07: "un quart toutes les 5,3 ms", s08: "48 octets toutes les 125 µs", s09: "6,0003 au lieu de 6", s10: "la lecture rattrape l'écriture" },
  holds: { s07: 1.2, s09: 1.2, s10: 1.6 },
  anchors: {
    sample: onRing(RL, ang(33), zOf(33) + 1), "sampling-rate": onRing(ROUT - 2, 1.1, DZ), "ring-buffer": onRing(ROUT, 2.5, 5), "audio-stack": onRing(68, 1.9, ARMZ + 6),
    "usb-packet": [162, UY, PZ + 10], "clock-feedback": [FIFO.x + 9, UY + 4, 12], "clock-crystals": [XT[0] + 8, XT[1] + 5, 4], "usb-receiver": [234, UY, 2.8], underrun: onRing(RL, 1.65, DZ + 4), enclosure: [204, UY + 20, 16],
  },
  extraLive: `
${ARM_SRC}
const K2 = { solidSvg, extrude, depthOf };
const arms = { write: svg.querySelector('[data-arm="write"] .hwf-card'), read: svg.querySelector('[data-arm="read"] .hwf-card') };
const pinsEl = [...svg.querySelectorAll('[data-pin]')].map((el) => [el, +el.dataset.pin]);
const parcels = [...svg.querySelectorAll('[data-parcel]')], fifo = [...svg.querySelectorAll('[data-fifo]')], back = svg.querySelector('[data-back]');
const o = iso([0, 0, 0], P), u = iso([1, 0, 0], P), TAU = Math.PI * 2, W0 = ${A0.write}, R0 = ${A0.read};
const slide = (el, x) => el.setAttribute('transform', 'translate(' + ((u[0] - o[0]) * x).toFixed(1) + ' ' + ((u[1] - o[1]) * x).toFixed(1) + ')');
let w = W0, r = R0, lastW = null, lastR = null, trip = 0, clock = 0, holed = false;
function place() {
  if (w !== lastW) { arms.write.innerHTML = arm('write', w, P, K2); lastW = w; }
  if (r !== lastR) { arms.read.innerHTML = arm('read', r, P, K2); lastR = r; }
}
// h: the hole left between the last written pin and the place where writing starts again
function hole(from, to) {
  for (const [el, i] of pinsEl) { const a = (i / ${N}) * TAU, on = to > from && ((a - from) % TAU + TAU) % TAU < to - from; el.style.opacity = on ? '0' : ''; }
  holed = to > from;
}
function phaseShow(index) {
  clock = 0; w = W0; r = R0;
  if (index === 4) { w = 1.15; r = 1.15 - 0.9; hole(1.2, 2.15); } else if (holed) hole(0, 0);
  place();
}
const ease = (t) => t * t * (3 - 2 * t);
function phaseFrame({ index, dt, calm, d, total }) {
  if (calm) { if (index === 4) { r = 2.15; } place(); return; }
  clock += dt;
  if (index === 4) {
    // the reading arm crosses the hole while the writing arm is stuck, then writing starts again
    const t = Math.min(1, d / (total || 1));
    w = 1.15; r = 1.15 - 0.9 + 1.9 * ease(t);
    place(); return;
  }
  if (index === 0) return;
  // one turn in 16 s: a quarter every 4 s, refilled at once
  const v = TAU / 16, q = Math.floor(clock / 4), e = clock - q * 4;
  r = R0 + v * clock;
  w = W0 + (Math.PI / 2) * (q + ease(Math.min(1, e / 0.9)));
  place();
  if (index >= 1) {
    trip = (trip + dt * 14) % 24;
    parcels.forEach((el, n) => { const x = 130 + n * 24 + trip; slide(el, x > 184 ? 130 + (x - 184) * 0 : x); el.style.opacity = Math.max(0, Math.min(1, (x - 128) / 6, (190 - x) / 6)).toFixed(2); });
  }
  if (index === 3) {
    const b = (clock * 26) % 90; slide(back, 196 - b); back.style.opacity = Math.max(0, Math.min(1, b / 6, (80 - b) / 6)).toFixed(2);
    const full = 6 + Math.round(1.4 * Math.sin(clock * 1.3));
    fifo.forEach((el) => { el.style.opacity = +el.dataset.fifo < full ? '1' : '0'; });
  }
}
`,
  extraCss: `<style>${CSS}
.hwf-figure .au-disc{fill:var(--anatomy-top);transition:fill .45s}
.hwf-figure .hwf-card[data-on] .au-disc{fill:var(--anatomy-lit-shade)}
.hwf-figure .au-board .iso-top{fill:var(--anatomy-shade-3)}
.hwf-figure .au-joint{fill:none;stroke:var(--anatomy-hi);stroke-width:1.6px}
.hwf-figure .hwf-card[data-on] .au-joint{stroke:var(--anatomy-lit);stroke-width:2.2px}
.hwf-figure .au-pin path{fill:none;stroke-linecap:round;transition:stroke .45s}
.hwf-figure .au-pin .e{stroke:var(--anatomy-shade-0);stroke-width:4.2px}
.hwf-figure .au-pin .s{stroke:var(--anatomy-mid);stroke-width:3px}
.hwf-figure .au-pin .t{fill:var(--anatomy-hi);transition:fill .45s}
.hwf-figure .au-r .s{stroke:var(--anatomy-lo)}
.hwf-figure .au-r .t{fill:var(--anatomy-mid)}
.hwf-figure .au-s .e{stroke-width:2.8px}.hwf-figure .au-s .s{stroke-width:1.9px;stroke:var(--anatomy-hi)}.hwf-figure .au-s .t{r:1px}
.hwf-figure .hwf-card[data-on] .au-pin .s{stroke:color-mix(in srgb,var(--anatomy-lit-top) 55%,var(--anatomy-lit))}
.hwf-figure .hwf-card[data-on] .au-r .s{stroke:var(--anatomy-lit-top)}
.hwf-figure .hwf-card[data-on] .au-pin .t{fill:var(--anatomy-lit)}
.hwf-figure .au-alu2 .iso-top{fill:color-mix(in srgb,var(--anatomy-mid) 75%,var(--anatomy-hi))}
.hwf-figure .au-alu2 .iso-shade[data-shade]{fill:var(--anatomy-lo)}
.hwf-figure .hwf-card[data-on] .au-alu2 .iso-top{fill:color-mix(in srgb,var(--anatomy-lit-top) 30%,var(--anatomy-lit))}
.hwf-figure .au-mark{fill:none;stroke:var(--anatomy-shade-0);stroke-width:1.4px;stroke-linecap:round;stroke-linejoin:round}
</style>`,
  en: {
    title: "The loop of samples",
    label: "The loop of samples, drawn as the pinned disc of a music box. Two rows of pins go all the way round, and their heights draw a wave. A light arm writes, a golden arm reads. The disc stands on a corner of a motherboard, beside the USB controller. A cable leaves to the right; three small parcels of six samples travel along it. At the end, a corner of the sound card with its receiver chip, its half-full reserve and its crystal.",
    caption: "A picture of what happens in memory. The real loop is a stretch of 8,192 bytes in a straight line. There are 128 pairs of pins, one for eight samples: the outer row is the left ear. The four lines mark the quarters. The parcels pass eight thousand times a second.",
    readouts: { s06: "≈ 109 samples per turn of the wave", s07: "one quarter every 5.3 ms", s08: "48 bytes every 125 µs", s09: "6.0003 instead of 6", s10: "reading catches up with writing" },
  },
});
