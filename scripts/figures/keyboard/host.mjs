// Phase « Du câble à l'écran » (k20–k25) of the keyboard page journey, framed by ../journey.mjs.
// The object: a desk with a corner of the keyboard, its cable stripped layer by layer, a small computer
// with its lid off and a screen showing three windows. On the desk: the five descriptors as index cards,
// a rail with one peg per USB frame, the packet as a bar of 99 bits and a ruler of the 57 milliseconds.
// The parts are not at one scale: the cable and the screen's text are enlarged.
import { journey } from "../journey.mjs";
import { scene } from "./lib/common.mjs";

const BASE = { x: -86, y: -42, w: 174, d: 104, r: 5 };
const J = await journey({
  page: "keyboard", phase: "host",
  fit: [[-86, 62, -4], [88, 62, -4], [88, -42, 0], [-86, -42, 0], [-78, -36, 74], [38, -36, 74]],
  azimuth: 64, elevation: 28, width: 760, height: 520, pad: 12,
});
const { k, P, at, S, L, D, poly, card, write, range, wrap, box, slab, cyl, top, outline, area, onX, onY, taper, tube, curve, painter, glyph, CSS } = scene(J);
const { put, flush } = painter("host");

const desk = () => `<path class="iso-halo" d="${k.haloOf(BASE, -5, 5, P)}"/>` + slab(BASE, -4, 4, "hi", { steps: 6, bevel: 0.8 });

// ---------- the screen ----------
const M = { x: -78, y: -36, w: 114, d: 4, z: 9, h: 65 }, FY = M.y + M.d + 0.1;
const pt = (u, v) => [M.x + 3.5 + u, FY, M.z + 4.5 + v]; // screen area 107 × 57
const rect = (u, v, w, h) => poly([pt(u, v), pt(u + w, v), pt(u + w, v + h), pt(u, v + h)], true);
const win = (u, v, w, h) => `<path class="ho-win" d="${rect(u, v, w, h)}"/><path class="ho-bar" d="${rect(u, v + h - 3.6, w, 3.6)}"/>${L(rect(u, v, w, h), { tone: "mid" })}${D([1.8, 3.8, 5.8].map((o) => at(pt(u + o, v + h - 1.8))), { size: 0.7, tone: "hi" })}`;
const write2 = (name, u, v, s, cls = "") => `<path class="kb-legend ${cls}" d="${glyph(name, (a, b) => pt(u + a * s, v - b * s))}"/>`;
function monitor() {
  const cx = M.x + M.w / 2, out = [];
  out.push(slab(box(cx - 20, M.y - 3, 40, 15, 3), 0, 1.6, "hi", { steps: 4 }), slab(box(cx - 5, M.y - 2, 10, 3, 0.6), 1.6, 14, "mid"));
  out.push(slab({ ...M, r: 1.4 }, M.z, M.h, "hi", { steps: 4 }), area("glass", rect(0, 0, 107, 57)), L(rect(0, 0, 107, 57), { tone: "mid" }));
  return out.join("");
}
// window 1: a page of text, a field, the letter and the caret
function editor() {
  const u = 3, v = 4, w = 45, h = 49, o = [win(u, v, w, h)];
  const line = (y, a, b) => `<path class="ho-text" d="${rect(u + a, v + y, b - a, 1.3)}"/>`;
  o.push(line(39.4, 4, 30), line(35.6, 4, 40), line(32.4, 4, 37), line(29.2, 4, 39));
  o.push(`<path class="ho-field" d="${rect(u + 3.4, v + 11, w - 6.8, 13)}"/>`, L(rect(u + 3.4, v + 11, w - 6.8, 13), { tone: "hi" }));
  o.push(`<g data-letter>${write2("a", u + 6, v + 23, 1.55, "ho-a")}</g>`, `<path class="ho-caret" d="${rect(u + 14, v + 13.2, 0.9, 8.6)}"/>`);
  o.push(`<path class="ho-bar" d="${rect(u + w - 14, v + 3.4, 10.4, 4.4)}"/>`, L(rect(u + w - 14, v + 3.4, 10.4, 4.4), { tone: "mid" }));
  return card("focused-app", o.join(""));
}
// window 2: the keyboard settings, with the layout and, below, the two repeat sliders
const KU = 53, KV = 26.6;
const KEYS = ["AZERTYUIOP", "QSDFGHJKLM", "WXCVBN"].map((r, i) => r.split("").map((c, j) => ({ c, u: KU + 2.6 + i * 1.6 + j * 4.55, v: KV + 16.6 - i * 4.7 })));
function settings() {
  const o = [card("os-keymap", win(KU, KV, 51, 27.4))];
  const all = KEYS.flat(), A = all[0];
  o.push(card("os-keymap", `<path class="ho-key" d="${all.slice(1).map((q) => rect(q.u, q.v, 4.1, 4.1)).join("")}"/>` + all.slice(1).map((q) => write2(q.c, q.u + 1.3, q.v + 3, 0.38, "ho-small")).join("") + `<path class="ho-hot" d="${rect(A.u, A.v, 4.1, 4.1)}"/><path class="ho-ink" d="${glyph("A", (a, b) => pt(A.u + 1.05 + a * 0.5, A.v + 3.5 - b * 0.5))}"/>`));
  const slider = (v, f) => `<path class="ho-text" d="${rect(KU + 12, v, 34, 0.8)}"/><path class="ho-hot" d="${poly(range(16, (i) => pt(KU + 12 + 34 * f + 1.3 * Math.cos((i / 16) * 2 * Math.PI), v + 0.4 + 1.3 * Math.sin((i / 16) * 2 * Math.PI))), true)}"/>`;
  o.push(card("key-repeat", `<path class="ho-field" d="${rect(KU + 1.2, KV + 0.8, 48.6, 5.6)}"/>` + slider(KV + 4.3, 0.42) + slider(KV + 2, 0.7) + `<path class="ho-text" d="${rect(KU + 3, KV + 4.1, 6, 1.1)}${rect(KU + 3, KV + 1.8, 6, 1.1)}"/>`));
  return o.join("");
}
// window 3: the driver compares the last report with the new one, byte by byte
function driver() {
  const u = KU, v = 4, w = 51, h = 20, o = [card("hid-driver", win(u, v, w, h))];
  const row = (y, bytes) => range(8, (i) => `<path class="${bytes[i] ? "ho-hot" : "ho-key"}" d="${rect(u + 2.4 + i * 5.9, v + y, 5.2, 5)}"/>` + [0, 1].map((n) => `<path class="${bytes[i] ? "ho-ink" : "kb-legend ho-small"}" d="${glyph(String((bytes[i] || "00")[n]), (a, b) => pt(u + 3.1 + i * 5.9 + n * 2.2 + a * 0.4, v + y + 3.8 - b * 0.44))}"/>`).join("")).join("");
  const Z8 = Array(8).fill(0), A8 = Z8.map((_, i) => (i === 2 ? "14" : 0));
  o.push(`<g data-state="0">${card("hid-driver", row(9.4, Z8))}${card("hid-driver hid-report", row(2, A8))}</g><g data-state="1" display="none">${card("hid-driver", row(9.4, A8))}${card("hid-driver hid-report", row(2, Z8))}</g>`);
  return o.join("");
}

// ---------- the open computer ----------
const C = { x: 46, y: -36, w: 38, d: 50 };
const HC = { x: 64, y: -5, w: 10, d: 10, r: 0.6 }, CPU = { x: 55, y: -26, w: 14, d: 14, r: 1 };
function computer() {
  const x1 = C.x + C.w, y1 = C.y + C.d, H = 17;
  const low = [slab({ ...C, r: 1.6 }, 0, 2, "hi", { steps: 4 }), slab(box(C.x, C.y, C.w, 1.6, 0.3), 2, H, "hi"), slab(box(C.x, C.y + 1.6, 1.6, C.d - 1.6, 0.3), 2, H, "hi")];
  // fan grille in the back wall
  low.push(...[5, 3.6, 2.2].map((r) => L(k.sideRing([C.x + 26, C.y + 1.7, 11], r, "y", P, 28), { tone: "mid" })));
  const b = { x: C.x + 3, y: C.y + 3, w: C.w - 5, d: C.d - 6, r: 0.4 }, z = 4.2;
  low.push(wrap("kb-board", slab(b, 3, z - 3, "hi", { crease: "mid" })));
  const t = [];
  for (let i = 0; i < 5; i++) t.push(top([[HC.x + 1 + i * 1.3, HC.y], [HC.x + 1 + i * 1.3, HC.y - 2 - i * 0.7], [CPU.x + 4 + i * 1.6, CPU.y + CPU.d + 2.6 - i * 0.3], [CPU.x + 4 + i * 1.6, CPU.y + CPU.d]], z));
  for (let i = 0; i < 6; i++) t.push(top([[CPU.x + CPU.w, CPU.y + 2 + i * 1.8], [73, CPU.y + 2 + i * 1.8]], z));
  for (const o of [0, 1.2]) t.push(top([[68 + o, HC.y + HC.d], [68 + o, 9]], z));
  low.push(L(t.join(""), { tone: "lo" }), D(range(14, (i) => at([50 + (i % 2) * 1.6, -31 + i * 2.8, z])), { size: 0.6, tone: "mid" }));
  const parts = [];
  parts.push(card("host-controller", slab(HC, z, 2.4, "hi", { bevel: 0.3 }) + L(outline(k.insetPlan(HC, 2), z + 2.4) + k.ring(HC.x + 1.2, HC.y + 1.2, 0.5, z + 2.4, P, 12), { tone: "mid" })));
  const cpu = slab(k.insetPlan(CPU, -1.6), z, 1.2, "hi") + wrap("kb-light", slab(CPU, z + 1.2, 1.6, "hi", { steps: 4, bevel: 0.6 }));
  const ram = [73.5, 77].map((x) => slab(box(x - 0.4, -32, 2, 26, 0.2), z, 1.6, "mid") + wrap("kb-dark", slab(box(x, -31.4, 1.2, 24.8, 0), z + 1.6, 7, "hi")) + range(4, (i) => area("gold", onX(x + 1.2, -30 + i * 6, -26 + i * 6, z + 3.2, z + 7))).join("")).join("");
  const small = [[52, -8], [55, -8], [58, -8], [52, -3], [52, 2]].map(([x, y]) => wrap("kb-metal", cyl(x, y, 1.2, z, 3, "hi", { steps: 16 }))).join("") + wrap("kb-metal", cyl(58, 2, 3.6, z, 1, "hi", { steps: 24 }));
  // front wall with its ports, right wall low
  const right = slab(box(x1 - 1.6, C.y + 1.6, 1.6, C.d - 3.2, 0.3), 2, 4, "hi");
  const front = slab(box(C.x, y1 - 1.6, C.w, 1.6, 0.3), 2, 9, "hi") + area("hole", onY(y1 + 0.05, 63, 73, 4, 8)) + L(onY(y1 + 0.05, 63, 73, 4, 8), { tone: "hi" }) + area("hole", onY(y1 + 0.05, 50, 58, 4, 7.4)) + L(onY(y1 + 0.05, 50, 58, 4, 7.4), { tone: "mid" }) + `<path class="kb-hi" d="${k.sideRing([79, y1 + 0.05, 6], 0.9, "y", P, 16)}"/>`;
  return low.join("") + small.replace(/^/, "") + cpu + parts.join("") + ram + right + front;
}

// ---------- the keyboard's corner ----------
function corner() {
  const o = [slab({ x: -84, y: 14, w: 27, d: 31, r: 2 }, 0, 6, "hi", { steps: 4, bevel: 0.5 }), area("deep", outline({ x: -82, y: 16, w: 22, d: 27, r: 1 }, 6, 3)), L(outline({ x: -82, y: 16, w: 22, d: 27, r: 1 }, 6, 3), { tone: "mid" })];
  const pl = (x, y, w, d) => k.roundedPlan({ x, y, w, d, r: 1 }, 2);
  for (const [i, j, g] of [[0, 0, ""], [1, 0, "2"], [0, 1, "Q"], [1, 1, "A"]].sort((a, b) => a[1] - b[1] || a[0] - b[0])) {
    const x = -81.4 + i * 10.6, y = 16.6 + (g === "A" || g === "Q" ? 13 : 0);
    const e = { "": "", 2: "1", Q: "tab", A: "A" }[g];
    o.push(wrap("kb-cap", taper(pl(x, y, 10, 12.4), 5, pl(x + 1.6, y + 1.2, 6.8, 9), 12)), `<path class="kb-legend" d="${glyph(e, (u, v) => [x + 3 + u * 0.95, y + 3 + v * 0.95, 12])}"/>`);
  }
  return o.join("");
}

// ---------- the stripped cable ----------
const CY = 29, CZ = 4.6;
const pipe = (pts, r, cls, end = false) => { const hi = pts.map(([x, y, z]) => [x, y + r * 0.2, z + r * 0.62]); return `<g class="${cls}">${tube(pts, r, { tone: "hi" })}<path class="ho-shine" d="${poly(hi)}"/>${end ? `<path class="kb-cut" d="${k.sideRing(pts[pts.length - 1], r, "x", P, 28)}"/>` : ""}</g>`; };
const X = [-57, -34, -20, -8, 24]; // jacket, braid, foil, wires, jacket again
function cable() {
  const o = [];
  o.push(slab(box(X[0], CY - 4, 5, 8, 1.4), 0.6, 8, "hi", { steps: 4 }));
  o.push(pipe([[X[0] + 5, CY, CZ], [X[1], CY, CZ]], 4.2, "kb-dark", true));
  // braid: a net of crossed strands
  const br = 3.6, net = [];
  for (let s = 0; s < 16; s++) for (const dir of [1, -1]) {
    const pts = [];
    for (let i = 0; i <= 12; i++) { const a = (s / 16) * 2 * Math.PI + (dir * i * Math.PI) / 12, x = X[1] + ((X[2] - X[1]) * i) / 12; if (Math.cos(a - 0.9) > -0.05) pts.push([x, CY + br * Math.cos(a), CZ + br * Math.sin(a)]); else { if (pts.length > 1) net.push(poly(pts)); pts.length = 0; } }
    if (pts.length > 1) net.push(poly(pts));
  }
  o.push(pipe([[X[1], CY, CZ], [X[2], CY, CZ]], br, "ho-braid", true), L(net.join(""), { tone: "hi" }));
  const wr = range(5, (i) => k.sideArc ? poly(range(9, (n) => { const a = -0.5 + (n / 8) * 2.4; return [X[2] + 1.4 + i * 2.2 + n * 0.25, CY + 3 * Math.cos(a), CZ + 3 * Math.sin(a)]; })) : "").join("");
  o.push(pipe([[X[2], CY, CZ], [X[3], CY, CZ]], 3, "ho-foil", true), L(wr, { tone: "mid" }));
  // the two supply wires
  const supply = (y, z, bow) => curve([[X[3], CY + y * 0.5, CZ + z * 0.5], [X[3] + 7, CY + y * bow, CZ + z], [X[4] - 7, CY + y * bow, CZ + z], [X[4], CY + y * 0.5, CZ + z * 0.5]], 8);
  o.push(pipe(supply(-3, 1.4, 1.7), 0.95, "ho-w1"));
  // the twisted pair: at each half turn the far wire first
  const turns = 4, n = turns * 24, tw = (ph) => range(n + 1, (i) => { const t = i / n, e = Math.min(1, t * 8, (1 - t) * 8), a = t * turns * 2 * Math.PI + ph; return [X[3] + t * (X[4] - X[3]), CY + 1.3 * e * Math.cos(a), CZ + 1.3 * e * Math.sin(a)]; });
  const wa = tw(0), wb = tw(Math.PI), near = (p) => p[1] * 0.88 + p[2] * 0.5;
  const strand = (pts, cls) => `<path class="ho-strand-edge" d="${poly(pts)}"/><path class="ho-strand ${cls}" d="${poly(pts)}"/>`, back = [], fore = [];
  for (const [w, o, cls] of [[wa, wb, "ho-wa"], [wb, wa, "ho-wb"]]) {
    let run = [w[0]];
    for (let i = 1; i <= n; i++) { const f = near(w[i]) >= near(o[i]), last = i === n || near(w[i + 1]) >= near(o[i + 1]) !== f; run.push(w[i]); if (last) { (f ? fore : back).push(strand(run, cls)); run = [w[i]]; } }
  }
  const pair = [...back, ...fore];
  const mid = card("differential-pair usb-cable", pair.join(""));
  const front = pipe(supply(3, -1.2, 1.7), 0.95, "ho-w2");
  const jack2 = pipe(curve([[X[4], CY, CZ], [42, CY + 0.6, CZ], [56, CY + 4, CZ], [64.6, CY + 5, CZ], [68, CY + 2, CZ + 0.4], [68, 27, CZ + 0.8]], 10), 3.9, "kb-dark");
  const plug = wrap("kb-light", slab(box(63.6, 14.2, 8.8, 5, 0.2), 4.4, 3.2, "hi")) + slab(box(62, 18, 12, 9, 1.4), 1.6, 8, "hi", { steps: 4, bevel: 0.6 }) + L(range(3, (i) => top([[65, 20.4 + i * 1.8], [71, 20.4 + i * 1.8]], 9.6)).join(""), { tone: "mid" });
  return card("usb-cable", o.join("")) + mid + card("usb-cable", front + plug + jack2);
}

// ---------- on the desk: descriptors, frames, packet, ruler ----------
function cards5() {
  const o = [slab(box(-82, -14, 24, 19, 1), 0, 1.6, "hi", { steps: 3 })];
  for (let i = 0; i < 5; i++) {
    const y = -11.6 + i * 3.4, h = 14 - i * 1.7;
    o.push(wrap("kb-cap", slab(box(-79, y, 18, 0.8, 0), 1.6, h, "hi", { crease: "hi" })));
    o.push(`<path class="ho-ruled" d="${range(i === 4 ? 3 : 1, (n) => onY(y + 0.85, -77, n ? -66 - n * 2 : -70, 1.6 + h - 2.6 - n * 1.7, 1.6 + h - 1.8 - n * 1.7)).join("")}"/>`);
  }
  return card("usb-descriptors", o.join(""));
}
const FR = { x: -36, y: 11, n: 16, s: 4.4, hot: 10 };
function frames() {
  const o = [slab(box(FR.x - 2, FR.y - 1.8, FR.n * FR.s + 2, 5.4, 1), 0, 1.4, "hi", { steps: 3 })];
  for (let i = 0; i < FR.n; i++) { const big = i === FR.hot; o.push((big ? (s) => wrap("kb-light", s) : (s) => s)(slab(box(FR.x + i * FR.s, FR.y - 0.6, big ? 2 : 1, 3, 0.1), 1.4, big ? 10 : 3.4, "hi", { crease: "mid" }))); }
  return card("usb-polling", o.join(""));
}
const PK = { x: -34, y: 38.4, s: 0.62 }, FIELDS = [8, 8, 64, 16, 3];
function packet() {
  const o = [slab(box(PK.x - 2, PK.y - 1.4, 99 * PK.s + 4, 6.8, 1), 0, 1.2, "hi", { steps: 3 })];
  let x = PK.x;
  FIELDS.forEach((n, i) => {
    const w = n * PK.s;
    if (i === 2) for (let b = 0; b < 8; b++) { const s = slab(box(x + (b * w) / 8 + 0.15, PK.y, w / 8 - 0.3, 4, 0.1), 1.2, b === 2 ? 6.4 : 4, "hi", { crease: "mid" }); o.push(b === 2 ? wrap("kb-light", s) : wrap("kb-cap", s)); }
    else o.push(slab(box(x + 0.15, PK.y, w - 0.3, 4, 0.1), 1.2, 2.6, "hi", { crease: "mid" }));
    x += w;
  });
  return card("usb-packet", o.join(""));
}
const RL = { x: -80, y: 51.5, s: 2.62 }, PARTS = [10, 6, 0.25, 0.5, 2, 38.3];
function ruler() {
  const total = PARTS.reduce((a, b) => a + b, 0), W = total * RL.s, o = [slab(box(RL.x - 2, RL.y - 1, W + 4, 8, 0.8), 0, 1.4, "hi", { steps: 3 })];
  o.push(L(range(58, (i) => top([[RL.x + i * RL.s, RL.y + 6.8], [RL.x + i * RL.s, RL.y + (i % 10 === 0 ? 4.4 : i % 5 === 0 ? 5.2 : 6)]], 1.4)).join(""), { tone: "hi" }));
  let x = RL.x;
  const H = [2.8, 2.3, 3.8, 3.8, 1.8, 3.2];
  PARTS.forEach((p, i) => { const w = p * RL.s, s = slab(box(x, RL.y - 0.4, Math.max(0.5, w - 0.25), 4, 0), 1.4, H[i], "hi", { crease: "mid" }); o.push(i === 5 ? wrap("kb-light", s) : i % 2 ? wrap("kb-metal", s) : wrap("kb-cap", s)); x += w; });
  return card("latency-budget", o.join(""));
}

// ---------- assemble ----------
const BODY = [desk(), monitor(), editor(), settings(), driver(), computer(), cards5(), frames(), corner(), cable(), packet(), ruler()];
const along = [[X[0], CY, CZ + 4], [X[1], CY, CZ + 4], [X[3], CY, CZ + 1.6], [X[4], CY, CZ + 4], [52, CY, CZ + 4], [66, 26, 9.6], [68, 14, 6]];
const hc = [HC.x + 5, HC.y + 5, 6.6], A = KEYS[0][0];
const PATHS = {
  k20: [hc, [68, 12, 5], ...[...along].reverse(), [-64, 6, 6, "hide"], ...range(5, (i) => [-70, -11.6 + i * 3.4 + 0.8, 15 - i * 1.7])],
  k21: [...range(FR.hot, (i) => [FR.x + i * FR.s + 0.5, FR.y + 1, 4.8]), [FR.x + FR.hot * FR.s + 1, FR.y + 1, 11.4]],
  k22: [[X[3], CY, CZ + 2.4], [X[4], CY, CZ + 2.4], [X[4], CY, CZ + 2.4, "hide"], [PK.x, PK.y + 4, 3.8, "hide"], [PK.x + 99 * PK.s, PK.y + 4, 3.8]],
  k23: [hc, [CPU.x + 7, CPU.y + 7, 7], [CPU.x + 7, CPU.y + 7, 7, "hide"], [...pt(KU + 17, 8.6), "hide"], pt(KU + 17, 8.6), pt(KU + 17, 15), pt(A.u + 2, A.v + 2), pt(A.u + 2, A.v + 2)],
  k24: [pt(9, 25), pt(9, 21), pt(17.5, 21), [...pt(17.5, 21), "hide"], [RL.x, RL.y + 3, 6, "hide"], [RL.x + 57.05 * RL.s, RL.y + 3, 6.6]],
  k25: [pt(KU + 17, 15), pt(KU + 17, 8.6), pt(KU + 17, 6), pt(KU + 17, 6)],
};
write({
  file: "host", fig: "Fig 5", title: "Du câble à l'écran",
  label: "Un bureau. À gauche, un coin du clavier avec la touche A ; son câble USB est dénudé couche par couche : gaine, tresse, feuille de métal, deux fils droits et deux fils torsadés. Il se branche à droite dans un petit ordinateur ouvert, où l'on voit la carte mère, le processeur et la mémoire. Au fond, un écran montre trois fenêtres : un champ de texte où vient d'apparaître un a, une carte des touches AZERTY et deux rangées de huit octets. Devant, une barre découpée en champs et une règle graduée en millisecondes.",
  caption: "Du clavier à l'écran. Sur le bureau : cinq fiches pour la présentation au branchement, un rail avec un picot par milliseconde (le grand est notre rapport), le paquet de 99 bits, et la règle des 57 ms, où le plus long bloc est la part de l'écran. Le câble et les textes sont agrandis.",
  body: [`<g class="kb ho">`, ...BODY, `</g>`],
  paths: PATHS,
  readouts: { k20: "« je suis un clavier »", k21: "toutes les 1 ms", k22: "99 bits ≈ 8 µs", k23: "0x14 → a", k24: "17 + 2 + 38 = 57 ms", k25: "00 00 00 00 00 00 00 00" },
  holds: { k20: 1.2, k21: 1.4, k22: 1.4, k23: 1.6, k24: 2, k25: 1.4 },
  anchors: {
    "usb-descriptors": [-70, 2.8, 8.6], "host-controller": hc, "usb-cable": [-44, CY, CZ + 4.2], "usb-polling": [FR.x + FR.hot * FR.s + 1, FR.y + 1, 11.4], "differential-pair": [8, CY, CZ + 2], "usb-packet": [PK.x + 40 * PK.s, PK.y + 2, 5.2],
    "hid-driver": pt(KU + 44, 21), "os-keymap": pt(A.u + 2, A.v + 2), "focused-app": pt(9, 20), "latency-budget": [RL.x + 38 * RL.s, RL.y + 2, 6.6], "hid-report": pt(KU + 17, 8), "key-repeat": pt(KU + 26.3, KV + 4.7),
  },
  extraLive: `
const states = [...svg.querySelectorAll('[data-state]')], letter = svg.querySelector('[data-letter]'), caret = svg.querySelector('.ho-caret');
let state = -1;
const setState = (n) => { if (n === state) return; state = n; states.forEach((g) => { if (Number(g.dataset.state) === n) g.removeAttribute('display'); else g.setAttribute('display', 'none'); }); };
function phaseShow(index) { setState(index === 5 ? 1 : 0); letter.style.opacity = 1; caret.style.opacity = 1; }
function phaseFrame({ index, d, total, calm }) {
  setState(index === 5 ? 1 : 0);
  const t = d / (total || 1);
  letter.style.opacity = !calm && index === 4 && t < 0.08 ? 0 : 1;
  caret.style.opacity = calm || Math.floor(d * 1.9) % 2 === 0 ? 1 : 0.15;
}
`,
  extraCss: `<style>${CSS}
.hwf-figure .ho-win{fill:var(--anatomy-shade-3)}
.hwf-figure .ho-bar,.hwf-figure .ho-key{fill:var(--anatomy-top)}
.hwf-figure .ho-text{fill:var(--anatomy-lo)}
.hwf-figure .ho-field{fill:var(--anatomy-shade-1)}
.hwf-figure .ho-hot,.hwf-figure .ho-caret{fill:var(--anatomy-hi)}
.hwf-figure .ho-ruled{fill:var(--anatomy-hi);opacity:.7}
.hwf-figure .ho-ink{fill:none;stroke:var(--anatomy-paper);stroke-width:1.2px;stroke-linejoin:round;stroke-linecap:round}
.hwf-figure .ho-small{stroke-width:.8px;stroke:var(--anatomy-mid)}
.hwf-figure .ho-a{stroke-width:2.6px}
.hwf-figure .ho-shine{fill:none;stroke:var(--anatomy-hi);stroke-width:1.4px;opacity:.28;stroke-linecap:round}
.hwf-figure .ho-braid .iso-top{fill:var(--anatomy-lo)}
.hwf-figure .ho-foil .iso-top{fill:color-mix(in srgb,var(--anatomy-mid) 60%,var(--anatomy-hi))}
.hwf-figure .ho-w1 .iso-top{fill:var(--anatomy-top)}
.hwf-figure .ho-w2 .iso-top{fill:var(--anatomy-lo)}
.hwf-figure .ho-strand,.hwf-figure .ho-strand-edge{fill:none;stroke-linejoin:round;stroke-linecap:round;stroke-width:4.2px}
.hwf-figure .ho-strand-edge{stroke:var(--anatomy-shade-0);stroke-width:5.8px;stroke-linecap:butt}
.hwf-figure .ho-wa{stroke:var(--anatomy-hi)}
.hwf-figure .ho-wb{stroke:var(--anatomy-lo)}
.hwf-figure .hwf-card[data-on] .ho-win{fill:var(--anatomy-lit-shade)}
.hwf-figure .hwf-card[data-on] .ho-bar,.hwf-figure .hwf-card[data-on] .ho-key{fill:var(--anatomy-lit-top)}
.hwf-figure .hwf-card[data-on] .ho-hot,.hwf-figure .hwf-card[data-on] .ho-caret{fill:var(--anatomy-lit)}
.hwf-figure .hwf-card[data-on] .ho-wa{stroke:var(--anatomy-lit)}
.hwf-figure .hwf-card[data-on] .ho-wb{stroke:var(--anatomy-lit-top)}
.hwf-figure .hwf-card[data-on] .ho-text{fill:color-mix(in srgb,var(--anatomy-lit-top) 60%,var(--anatomy-lit))}
.hwf-figure .hwf-card[data-on] .ho-small{stroke:color-mix(in srgb,var(--anatomy-lit-top) 30%,var(--anatomy-lit))}
.hwf-figure .hwf-card[data-on] .ho-braid .iso-top{fill:var(--anatomy-lit-shade)}
</style>`,
  en: {
    title: "From the cable to the screen",
    label: "A desk. On the left, a corner of the keyboard with the A key; its USB cable is stripped layer by layer: jacket, braid, metal foil, two straight wires and two twisted wires. It plugs, on the right, into a small open computer where the motherboard, the processor and the memory can be seen. At the back, a screen shows three windows: a text field where an a has just appeared, a map of the French AZERTY keys and two rows of eight bytes. In front, a bar cut into fields and a ruler marked in milliseconds.",
    caption: "From the keyboard to the screen. On the desk: five cards for the introduction at plug-in, a rail with one peg per millisecond (the tall one is our report), the 99-bit packet, and the 57 ms ruler, whose longest block is the screen's share. The cable and the text are enlarged.",
    readouts: { k20: "“I am a keyboard”", k21: "every 1 ms", k22: "99 bits ≈ 8 µs", k23: "0x14 → a", k24: "17 + 2 + 38 = 57 ms", k25: "00 00 00 00 00 00 00 00" },
  },
});
