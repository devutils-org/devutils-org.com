// Phase « Jusqu'à la cellule » (s20–s24) of the SSD page journey, drawn with the anatomy
// skill, framed by ../journey.mjs.
// The object: a workshop model of one charge-trap cell on a plinth. The block is a piece of
// the NAND stack (source plate, a word line, an oxide, the word line of the cell, an oxide)
// with its front quarter sawn out down to the source plate, so the memory hole is seen in
// section on two faces: from the centre, oxide core, polysilicon channel (left whole), tunnel
// oxide, nitride with its trapped electrons, blocking oxide, metal gate. Above the block the
// layers of the hole telescope, each one longer than the one around it. Around it, the bench:
// the charge pump (four taller and taller stages) on the gate's contact, the pulse rack, the
// erase switch on the source plate, the threshold gauge with its 8 levels, the 2 / 8 / 16
// level ridges on one same range, the wear dial, a tray of evenly worn blocks, the hourglass
// of the leaking charge and the error-correction chip.
// Scale: hole ≈ 100 nm across = 124 u; the thin layers are thickened about 1.3 to 2 times.
import { journey } from "../journey.mjs";

// ---------- world ----------
const PL = { x: -160, y: -160, w: 320, d: 320, r: 9 }; // plinth top at z = 0
const B0 = -150, B1 = 14, C = -68; // the block (x and y), the axis of the hole
const R = { core: 21, chan: 33, tun: 40, nit: 52, blk: 62 };
const Z = { src: 4, wl0: 14, ox0: 46, wl1: 58, ox1: 108, top: 120 };
const T = { blk: 127, nit: 135, tun: 143, chan: 156, core: 161 }; // where each layer of the hole stops

const J = await journey({
  page: "ssd",
  phase: "cell",
  fit: [
    [PL.x, PL.y, -16], [PL.x + PL.w, PL.y, -16], [PL.x, PL.y + PL.d, -16], [PL.x + PL.w, PL.y + PL.d, -16],
    [B0, B0, 124], [C - 20, C - 20, T.core + 4],
  ],
  azimuth: 45,
  elevation: 31,
  height: 590,
  pad: 10,
});
const { k, P, at, S, L, D, poly, card } = J;
const U = k.cameraOf(P).k; // px per world unit
const n1 = (v) => (Math.round(v * 10) / 10).toString();

// ---------- primitives ----------
// a flat polygon in space with its own fill (a class of extraCss or a kit shade) and edge
const face = (pts, cls, tone = "mid") => {
  const d = poly(pts, true);
  return `<path class="${cls}" d="${d}"/>` + (tone ? `<path class="iso-line iso-edge" data-tone="${tone}" d="${d}"/>` : "");
};
const rx = (Y, x0, x1, z0, z1) => [[x0, Y, z0], [x1, Y, z0], [x1, Y, z1], [x0, Y, z1]]; // on a +y face
const ry = (X, y0, y1, z0, z1) => [[X, y0, z0], [X, y1, z0], [X, y1, z1], [X, y0, z1]]; // on a +x face
const arc = (r, a0, a1, z, n = 24, cx = C, cy = C) =>
  Array.from({ length: n + 1 }, (_, i) => { const a = ((a0 + ((a1 - a0) * i) / n) * Math.PI) / 180; return [cx + r * Math.cos(a), cy + r * Math.sin(a), z]; });
// the visible wall of a round part between two angles, in strips shaded by their direction
function wall(r, a0, a1, z0, z1, mat, n = 12, cx = C, cy = C) {
  const out = [];
  for (let i = 0; i < n; i++) {
    const p = a0 + ((a1 - a0) * i) / n, q = a0 + ((a1 - a0) * (i + 1)) / n, m = (((p + q) / 2 - 45) * Math.PI) / 180;
    const light = Math.max(0, Math.min(3, Math.floor((Math.sin(m) * 0.5 + 0.5) * 2.2 + Math.cos(m) * 1.7)));
    out.push(`<path class="cel-w ${mat}" data-l="${light}" d="${poly([...arc(r, p, q, z0, 2, cx, cy), ...arc(r, p, q, z1, 2, cx, cy).reverse()], true)}"/>`);
  }
  return out.join("");
}
const slab = (x0, y0, x1, y1, z0, h, tone = "mid", { r = 1, bevel = 0, crease = "lo", inner = "" } = {}) =>
  S(k.slabOf({ x: x0, y: y0, w: x1 - x0, d: y1 - y0, r }, z0, h, P, 3, bevel), { tone, crease, inner });
const cyl = (x, y, r, z, h, tone = "mid", bevel = 0, inner = "") => S(k.cylinder(x, y, r, z, h, P, 32, bevel), { tone, crease: "lo", inner });
const screw = (x, y, z, r = 1.7) => L(k.ring(x, y, r, z, P, 14), { tone: "lo" }) + D([at([x, y, z])], { size: 0.5, tone: "mid" });
// a round conductor: a wide stroke under a narrower one
const cable = (pts, w = 3) => { const d = poly(pts); return `<path class="cel-cab" stroke-width="${n1(w * U)}" d="${d}"/><path class="cel-cab-in" stroke-width="${n1(w * U - 1.5)}" d="${d}"/>`; };
const bead = (p, r, attrs = "") => { const [x, y] = at(p); return `<g class="cel-e" ${attrs}><circle class="cel-e-b" cx="${n1(x)}" cy="${n1(y)}" r="${n1(r * U)}"/><circle class="cel-e-h" cx="${n1(x - r * U * 0.3)}" cy="${n1(y - r * U * 0.35)}" r="${n1(r * U * 0.3)}"/></g>`; };
let seed = 7;
const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

// ---------- the plinth ----------
function plinth() {
  const out = [`<path class="iso-halo" d="${k.haloOf(PL, -16, 16, P)}"/>`];
  for (const [x, y] of k.corners(PL, 22).sort((a, b) => a[0] + a[1] - b[0] - b[1])) out.push(cyl(x, y, 9, -16, 4, "lo"));
  out.push(S(k.slabOf(PL, -12, 12, P, 8, 1.6), { tone: "mid", crease: "lo", inner: L(k.sideSeam(PL, -7, P, 8), { tone: "faint" }) }));
  out.push(L(k.planOutline(k.insetPlan(PL, 4), 0, P, 6), { tone: "faint" }));
  out.push(k.corners(PL, 9).map(([x, y]) => screw(x, y, 0, 2.2)).join(""));
  return out.join("");
}

// ---------- the block ----------
const LAND = { x: -116, y: -20 }; // the corner of the cell's gate left bare for its contact
const PLUG = [-134, -2];
const lines = (n, z0, z1, f) => Array.from({ length: n }, (_, i) => f(z0 + ((z1 - z0) * (i + 1)) / (n + 1))).join("");
function gateLayer(z0, z1, ids, n) {
  const brushed = (tone) => L(lines(n, z0, z1, (z) => poly([[B0, B1, z], [C, B1, z]]) + poly([[C, B1, z], [C, C + R.blk, z]]) + poly([[C + R.blk, C, z], [B1, C, z]]) + poly([[B1, C, z], [B1, B0, z]])), { tone });
  const faces = [[rx(B1, B0, C, z0, z1), "a", "mid"], [ry(B1, B0, C, z0, z1), "b", "mid"], [ry(C, C + R.blk, B1, z0, z1), "b", "hi"], [rx(C, C + R.blk, B1, z0, z1), "a", "hi"]];
  return card(ids, [
    ...faces.map(([p, c]) => face(p, `cel-gate cel-${c}`, null)),
    `<g class="cel-fine">${brushed("faint")}</g>`,
    ...faces.map(([p, , tone]) => `<path class="iso-line iso-edge" data-tone="${tone}" d="${poly(p, true)}"/>`),
  ].join(""));
}
function oxideLayer(z0, z1, xl = B0) {
  const f = [rx(B1, xl, C, z0, z1), ry(B1, B0, C, z0, z1), ry(C, C + R.blk, B1, z0, z1), rx(C, C + R.blk, B1, z0, z1)];
  const dots = [];
  for (let i = 0; i < 9; i++) for (const zf of [0.3, 0.7]) {
    const t = (i + (zf > 0.5 ? 0.75 : 0.25)) / 9;
    dots.push(at([xl + (C - xl) * t, B1, z0 + (z1 - z0) * zf]), at([B1, B0 + (C - B0) * t, z0 + (z1 - z0) * zf]));
  }
  return f.map((p, i) => face(p, `cel-ox ${i % 2 ? "cel-b" : "cel-a"}`)).join("") + D(dots, { size: 0.45, tone: "mid" });
}
// the bands of one ring on the two sawn faces
const band = (r0, r1, z0, z1, mat, tone) => face(ry(C, C + r0, C + r1, z0, z1), `${mat} cel-b`, tone) + face(rx(C, C + r0, C + r1, z0, z1), `${mat} cel-a`, tone);
const onBoth = (r, z, side) => (side ? [C + r, C, z] : [C, C + r, z]);

const ELECTRONS = [];
function block() {
  const out = [];
  // base and source plate
  out.push(slab(B0 - 5, B0 - 5, B1 + 5, B1 + 5, 0, Z.src, "lo", { r: 2 }));
  out.push(card("erase", slab(B0, B0, B1, B1, Z.src, Z.wl0 - Z.src, "mid", { r: 0.2, inner: L(poly([[B0, B1, 9], [B1, B1, 9], [B1, B0, 9]]), { tone: "faint" }) })));
  // floor of the cut: the quarter rings of the hole printed on the source plate
  out.push(L([R.blk, R.nit, R.tun].map((r) => poly(arc(r, 0, 90, Z.wl0))).join(""), { tone: "lo" }));
  out.push(gateLayer(Z.wl0, Z.ox0, "wordline", 4));
  out.push(oxideLayer(Z.ox0, Z.wl1));
  out.push(gateLayer(Z.wl1, Z.ox1, "wordline charge-trap-cell", 7));
  // the bare corner of the gate and its tungsten contact, then the top oxide in front of it
  out.push(card("wordline charge-trap-cell", face([[B0, LAND.y, Z.ox1], [LAND.x, LAND.y, Z.ox1], [LAND.x, B1, Z.ox1], [B0, B1, Z.ox1]], "iso-top")));
  out.push(face(rx(LAND.y, B0, LAND.x, Z.ox1, Z.top), "cel-ox cel-a"));
  out.push(card("charge-pump", cyl(...PLUG, 8, Z.ox1, 3, "mid") + cyl(...PLUG, 5.5, Z.ox1 + 3, 22, "hi")));
  out.push(oxideLayer(Z.ox1, Z.top, LAND.x));
  out.push(face([[B0, B0, Z.top], [B1, B0, Z.top], [B1, C, Z.top], [C, C, Z.top], [C, B1, Z.top], [LAND.x, B1, Z.top], [LAND.x, LAND.y, Z.top], [B0, LAND.y, Z.top]], "cel-ox cel-t", "hi"));

  // the hole above the block: three-quarter rings, each longer than the one around it
  const step = (r, z0, z1, mat, tone) => {
    const out = wall(r, -45, 0, z0, z1, mat, 5) + wall(r, 90, 135, z0, z1, mat, 5);
    const edge = poly([...arc(r, -45, 0, z0, 8)]) + poly([...arc(r, 90, 135, z0, 8)]) + poly([arc(r, -45, 0, z0, 1)[0], arc(r, -45, 0, z1, 1)[0]]) + poly([arc(r, 90, 135, z0, 1)[1], arc(r, 90, 135, z1, 1)[1]]);
    return out + L(edge, { tone }) + face([[C, C, z1], ...arc(r, 90, 360, z1, 54)], `${mat} cel-t`, tone);
  };
  const band3 = [
    ["wordline charge-trap-cell", R.nit, R.blk, Z.top, T.blk, "cel-blk", "mid"],
    ["charge-trap-cell", R.tun, R.nit, T.blk, T.nit, "cel-nit", "hi"],
    ["tunnel-oxide", R.chan, R.tun, T.nit, T.tun, "cel-tun", "hi"],
  ];
  for (const [ids, , r, z0, z1, mat, tone] of band3) out.push(card(ids, step(r, z0, z1, mat, tone)));
  for (const [ids, r0, r1, , z1, mat, tone] of band3) out.push(card(ids, band(r0, r1, Z.wl0, z1, mat, tone)));

  // the channel: a whole tube standing in the cut, around its oxide core
  const grain = [];
  for (let i = 0; i < 8; i++) {
    let a = 6 + i * 11 + rnd() * 5;
    const pts = [];
    for (let z = Z.wl0; z <= T.chan + 0.01; z += (T.chan - Z.wl0) / 11) { pts.push(arc(R.chan, Math.max(2, Math.min(88, a)), 90, z, 1)[0]); a += (rnd() - 0.5) * 13; }
    grain.push(poly(pts));
  }
  out.push(card("string", [
    wall(R.chan, 0, 90, Z.wl0, T.tun, "cel-si", 18), wall(R.chan, -45, 0, T.tun, T.chan, "cel-si", 9), wall(R.chan, 0, 90, T.tun, T.chan, "cel-si", 18), wall(R.chan, 90, 135, T.tun, T.chan, "cel-si", 9),
    `<g class="cel-fine">${L(grain.join(""), { tone: "faint" })}</g>`,
    L(poly([...arc(R.chan, 0, 90, Z.wl0)]) + poly(arc(R.chan, -45, 0, T.tun)) + poly(arc(R.chan, 90, 135, T.tun)) + poly([arc(R.chan, 0, 1, Z.wl0, 1)[0], arc(R.chan, 0, 1, T.tun, 1)[0]]) + poly([arc(R.chan, 90, 91, Z.wl0, 1)[0], arc(R.chan, 90, 91, T.tun, 1)[0]])
      + poly([arc(R.chan, -45, 0, T.tun, 1)[0], arc(R.chan, -45, 0, T.chan, 1)[0]]) + poly([arc(R.chan, 135, 136, T.tun, 1)[0], arc(R.chan, 135, 136, T.chan, 1)[0]]), { tone: "hi" }),
    face(arc(R.chan, 0, 360, T.chan, 60), "cel-si cel-t", "hi"),
    cyl(C, C, R.core, T.chan, T.core - T.chan, "mid", 0.8),
    L(k.ring(C, C, R.core - 5, T.core, P, 40), { tone: "faint" }),
  ].join("")));

  // worn spots of the tunnel oxide (endurance), on both sections
  const wear = [];
  for (const side of [0, 1]) for (const [r, z] of [[35.4, 64], [37.8, 74], [35.6, 85], [37.4, 95], [36.4, 103], [36.6, 30]]) {
    const s = 1.5;
    wear.push(poly([onBoth(r - s, z - s, side), onBoth(r + s, z + s, side)]) + poly([onBoth(r - s, z + s, side), onBoth(r + s, z - s, side)]));
  }
  out.push(card("endurance", `<g class="cel-wear">${L(wear.join(""), { tone: "lo" })}</g>`));
  // three electrons on their way through the tunnel oxide, each with its trail
  const go = [];
  for (const side of [0, 1]) for (const z of side ? [69, 90] : [79, 99]) {
    const g = [L(poly([onBoth(R.chan, z, side), onBoth(R.tun - 1, z, side)]), { tone: "hi" }), bead(onBoth(R.chan + 1.5, z, side), 1.6)].join("");
    const [ax, ay] = at(onBoth(R.chan, z, side)), [bx, by] = at(onBoth(R.nit - 5, z, side));
    go.push(`<g data-go="${n1(bx - ax)} ${n1(by - ay)}">${g}</g>`);
  }
  out.push(card("programming", go.join("")));
  // trapped electrons: many in the cell, few in its neighbour below
  const trapped = [];
  for (const side of [0, 1]) for (let i = 0; i < 14; i++) {
    const p = onBoth(i % 2 ? 49 : 43.4, Z.wl1 + 3.6 + i * 3.3, side);
    ELECTRONS.push(p);
    const [ax, ay] = at(p), [bx, by] = at(onBoth(R.chan - 1, p[2], side));
    trapped.push(bead(p, 1.95, `data-e="${trapped.length}" data-out="${n1(bx - ax)} ${n1(by - ay)}"`));
  }
  out.push(card("charge-trap-cell", trapped.join("")));
  out.push([0, 1].flatMap((side) => [[43.6, 21], [48.6, 29], [44, 38]].map(([r, z]) => bead(onBoth(r, z, side), 1.95, 'style="opacity:.6"'))).join(""));
  return out.join("");
}

// ---------- the charge pump: four stages, each higher than the last, and the bar to the gate ----------
const PUMP = [[-76, 14], [-96, 22], [-116, 31], [-136, 41]];
const PY = 58;
function pump() {
  const out = [slab(-151, 36, -60, 80, 0, 3, "mid", { r: 2, bevel: 0.5 })];
  out.push([[-147, 40], [-64, 40], [-147, 76], [-64, 76]].map(([x, y]) => screw(x, y, 3, 1.4)).join(""));
  // clock rails feeding the stages
  out.push(slab(-147, 70, -64, 72.6, 3, 1.2, "lo", { r: 0.3 }));
  [...PUMP].reverse().forEach(([x, h], i) => {
    const seams = L([5.5, h - 1.5].map((z) => k.sideArc(x, PY, 7.6, z, P, 18)).join(""), { tone: "lo" });
    out.push(slab(x - 1.2, PY + 6, x + 1.2, 71, 3, 1.4, "lo", { r: 0.2 }));
    out.push(cyl(x, PY, 7.6, 3, h, "hi", 0.8, seams));
    out.push(L(k.ring(x, PY, 5.6, 3 + h, P, 28), { tone: "lo" }));
    out.push(L(k.lineOnTop([x - 5.6, PY], [x + 5.6, PY], 3 + h, P) + k.lineOnTop([x, PY - 5.6], [x, PY + 5.6], 3 + h, P), { tone: "faint" }));
    const nxt = PUMP[2 - i];
    if (nxt) out.push(cable([[x + 7.4, PY, nxt[1] + 0.5], [x + 10, PY, nxt[1] + 0.5], [nxt[0] - 4, PY, nxt[1] + 0.5]].slice(0, 2).concat([[nxt[0] - 8, PY, nxt[1] + 0.5]]), 1.8));
  });
  return card("charge-pump", out.join(""));
}
const BAR = 137; // height of the bar that crosses to the contact
const pumpBar = () => card("charge-pump", [
  cyl(-136, PY, 3.6, 44, 3, "hi"),
  cable([[-136, PY, 47], [-136, PY, BAR], [PLUG[0], PLUG[1], BAR], [PLUG[0], PLUG[1], Z.ox1 + 25]], 3.2),
].join(""));

// ---------- the pulse rack: higher and higher pulses, a low check between two ----------
const RACK = { x0: -151, x1: -44, y0: 100, y1: 148 };
const PULSES = [9, 12, 15, 18, 21, 24, 27];
function rack() {
  const out = [slab(RACK.x0, RACK.y0, RACK.x1, RACK.y1, 0, 3, "mid", { r: 2, bevel: 0.5 })];
  out.push([[RACK.x0 + 4, RACK.y0 + 4], [RACK.x1 - 4, RACK.y0 + 4], [RACK.x0 + 4, RACK.y1 - 4], [RACK.x1 - 4, RACK.y1 - 4]].map(([x, y]) => screw(x, y, 3, 1.4)).join(""));
  out.push(slab(-145, 110, -50, 138, 3, 1.4, "lo", { r: 0.6 }));
  PULSES.forEach((h, i) => {
    const x = -143 + i * 13.4;
    out.push(`<g data-pulse="${i}">${slab(x, 113, x + 6.4, 135, 4.4, h, "hi", { r: 0.3, inner: L(poly([[x + 6.4, 113, 4.4 + h - 2], [x + 6.4, 135, 4.4 + h - 2], [x, 135, 4.4 + h - 2]]), { tone: "faint" }) })}</g>`);
    if (i < 6) out.push(slab(x + 8.8, 116, x + 11, 132, 4.4, 3.4, "mid", { r: 0.2 }));
  });
  return card("programming", cable([[-100, 101, 2], [-100, 79, 2]], 2.4) + out.join(""));
}

// ---------- the threshold gauge: a column with eight notches and its slider ----------
const G = { x0: 68, x1: 106, y: -122, z0: 12, dz: 12.4 }; // level i at z0 + 6 + i · dz
const levelZ = (i) => G.z0 + 7 + i * G.dz;
function gauge() {
  const out = [slab(G.x0 - 8, -146, G.x1 + 8, -104, 0, 5, "mid", { r: 2.5, bevel: 0.6 })];
  out.push([[G.x0 - 4, -142], [G.x1 + 4, -142], [G.x0 - 4, -108], [G.x1 + 4, -108]].map(([x, y]) => screw(x, y, 5, 1.5)).join(""));
  // the arm that takes the voltage of the gate
  out.push(L(k.sideRing([B1, -132, 82], 3.4, "x", P, 20), { tone: "mid" }), cable([[B1, -132, 82], [G.x0 + 2, -132, 82]], 3));
  const zt = levelZ(7) + 9;
  out.push(slab(G.x0, G.y - 12, G.x1, G.y, 5, zt - 5, "hi", { r: 0.6, bevel: 0.6 }));
  out.push(face(rx(G.y, G.x0 + 3, G.x1 - 3, 9, zt - 4), "iso-shade", "lo").replace('class="iso-shade"', 'class="iso-shade" data-shade="1"'));
  // a slot, eight major marks, minor marks between
  out.push(face(rx(G.y, G.x0 + 9, G.x0 + 12, 12, zt - 6), "iso-shade", "mid").replace('class="iso-shade"', 'class="iso-shade" data-shade="0"'));
  const major = [], minor = [];
  for (let i = 0; i < 8; i++) {
    major.push(poly([[G.x1 - 3, G.y, levelZ(i)], [G.x1 - 15, G.y, levelZ(i)]]));
    if (i < 7) for (const f of [0.25, 0.5, 0.75]) minor.push(poly([[G.x1 - 3, G.y, levelZ(i + f)], [G.x1 - (f === 0.5 ? 9 : 7), G.y, levelZ(i + f)]]));
  }
  out.push(L(minor.join(""), { tone: "lo" }), L(major.join(""), { tone: "hi" }));
  // the slider, drawn at level 0 and raised by the hooks (rest: level 5)
  const s = [slab(G.x0 + 5, G.y, G.x0 + 16, G.y + 6, levelZ(0) - 4, 8, "hi", { r: 0.6, bevel: 0.4 }), face([[G.x0 + 16, G.y + 1, levelZ(0) - 2], [G.x0 + 16, G.y + 1, levelZ(0) + 2], [G.x1 - 12, G.y + 1, levelZ(0)]], "cel-needle", "hi"), D([at([G.x0 + 10.5, G.y + 6, levelZ(0)])], { size: 0.9, tone: "hi" })].join("");
  out.push(`<g data-slide transform="translate(0 ${n1(at([0, 0, levelZ(5)])[1] - at([0, 0, levelZ(0)])[1])})">${s}</g>`);
  return card("threshold-voltage", out.join(""));
}

// ---------- the ruler: one small tick is 10 nm (12.4 u), the long ones 50 nm ----------
function ruler() {
  const out = [slab(32, B0, 41, B1, 0, 1.6, "mid", { r: 0.8 })], mi = [], ma = [];
  for (let i = 0; i <= 12; i++) (i % 5 ? mi : ma).push(poly([[32, -142 + i * 12.4, 1.6], [i % 5 ? 35.4 : 38.4, -142 + i * 12.4, 1.6]]));
  return out.concat(L(mi.join(""), { tone: "lo" }), L(ma.join(""), { tone: "hi" })).join("");
}

// ---------- the ridges: 2, 8 and 16 levels on the same range ----------
const RT = { x0: 62, x1: 152, y0: -88, y1: 30 };
const RY0 = -82, RL = 106;
const ROWS = [[69, 2, 24], [96, 8, 20], [123, 16, 15]];
function ridge(x, n, h) {
  const N = n * 14, w = 20, z0 = 6;
  const f = (t) => { const u = t * n, c = Math.floor(Math.min(u, n - 1e-6)) + 0.5, d = (u - c) * 2; return z0 + 1.2 + h * Math.exp(-(d * d) / (n === 2 ? 0.11 : 0.16)); };
  const pts = Array.from({ length: N + 1 }, (_, i) => [RY0 + (RL * i) / N, f(i / N)]);
  const out = [];
  for (let i = 0; i < N; i++) {
    const [a, za] = pts[i], [b, zb] = pts[i + 1], s = (zb - za) / (b - a);
    out.push(`<path class="cel-w cel-ridge" data-l="${s < -1.2 ? 2 : s < 0.35 ? 3 : 1}" d="${poly([[x, a, za], [x + w, a, za], [x + w, b, zb], [x, b, zb]], true)}"/>`);
    // the far edge and the crest go with their strip, so the next hill hides them
    out.push(L(poly([[x, a, za], [x, b, zb]]), { tone: "mid" }));
    if (i % 14 === 7) out.push(L(poly([[x, a, za], [x + w, a, za]]), { tone: "hi" }));
  }
  out.push(face([[x + w, RY0, z0], ...pts.map(([y, z]) => [x + w, y, z]), [x + w, RY0 + RL, z0]], "cel-cut", "hi"));
  out.push(face([[x, RY0 + RL, z0], [x + w, RY0 + RL, z0], [x + w, RY0 + RL, pts[N][1]], [x, RY0 + RL, pts[N][1]]], "cel-ridge cel-a", "mid"));
  return out.join("");
}
function ridges() {
  const out = [slab(RT.x0, RT.y0, RT.x1, RT.y1, 0, 4, "mid", { r: 2.5, bevel: 0.6 })];
  out.push([[RT.x0 + 3.4, RT.y0 + 3], [RT.x1 - 3.4, RT.y0 + 3], [RT.x0 + 3.4, RT.y1 - 3], [RT.x1 - 3.4, RT.y1 - 3]].map(([x, y]) => screw(x, y, 4, 1.4)).join(""));
  for (const [x, n, h] of ROWS) out.push(slab(x - 1.5, RY0 - 1.5, x + 21.5, RY0 + RL + 1.5, 4, 2, "lo", { r: 0.5 }), ridge(x, n, h));
  return card("bits-per-cell", out.join(""));
}

// ---------- the erase switch: the lever turns the field round ----------
const SW = { x: 24, y: 58, z: 14 };
function eraseSwitch() {
  const out = [cable([[2, B1 - 1, 9], [2, 26, 9], [2, 26, 4], [2, 40, 4]], 2.8)];
  out.push(slab(-8, 36, 56, 80, 0, 4, "mid", { r: 2.5, bevel: 0.6 }));
  out.push([[-4.5, 39.5], [52.5, 39.5], [-4.5, 76.5], [52.5, 76.5]].map(([x, y]) => screw(x, y, 4, 1.4)).join(""));
  for (const x of [0, 42]) { // the two jaws the blade falls into
    out.push(slab(x, 50, x + 7, 53.5, 4, 9, "hi", { r: 0.3 }), slab(x, 62.5, x + 7, 66, 4, 9, "hi", { r: 0.3 }));
  }
  out.push(slab(19, 49, 29, 53, 4, 15, "hi", { r: 0.5 }));
  out.push(`<g data-lever></g>`);
  out.push(slab(19, 63, 29, 67, 4, 15, "hi", { r: 0.5, inner: L(k.sideRing([24, 67, 14], 2.6, "y", P, 18), { tone: "mid" }) }));
  return card("erase", out.join(""));
}

// ---------- the hourglass: the charge that leaks away with the years ----------
const HG = { x: -25, y: 76, h: 42 };
function hourglass() {
  const { x, y, h } = HG, z0 = 5, z1 = z0 + h, zm = (z0 + z1) / 2, half = h / 2;
  const rad = (z) => { const t = Math.abs(z - zm) / half; return 1.3 + 9.8 * Math.pow(Math.sin(Math.min(1, t * 1.15) * Math.PI / 2), 1.5) * (t > 0.9 ? 1 - (t - 0.9) * 0.8 : 1); };
  const zs = Array.from({ length: 49 }, (_, i) => z0 + (h * i) / 48);
  const side = (s, a = z0, b = z1) => zs.filter((z) => z >= a - 1e-6 && z <= b + 1e-6).map((z) => { const [px, py] = at([x, y, z]); return [px + s * rad(z) * U, py]; });
  const shape = (a, b, cls) => { const lo = at([x, y, a]), hi = at([x, y, b]), e = Math.sin((P.elevation * Math.PI) / 180); const cap = (c, r, dir) => Array.from({ length: 13 }, (_, i) => { const g = (Math.PI * i) / 12; return [c[0] + dir * r * U * Math.cos(g), c[1] + (dir > 0 ? 1 : -1) * r * U * e * Math.sin(g)]; });
    return `<path class="${cls}" d="${k.pathOf([...side(-1, a, b), ...cap(hi, rad(b), -1), ...side(1, a, b).reverse(), ...cap(lo, rad(a), 1)], true)}"/>`; };
  const post = (a) => { const g = (a * Math.PI) / 180; return cyl(x + 14 * Math.cos(g), y + 14 * Math.sin(g), 1.4, z0, h, "mid"); };
  const grains = [];
  for (let i = 0; i < 26; i++) { const a = i * 2.4, q = Math.sqrt((i + 0.5) / 26) * 7.6; grains.push(at([x + q * Math.cos(a), y + q * Math.sin(a), z0 + 9.5 - q * 0.55])); }
  for (let i = 0; i < 18; i++) { const a = i * 2.4, q = Math.sqrt((i + 0.5) / 18) * 7; grains.push(at([x + q * Math.cos(a), y + q * Math.sin(a), zm + 13])); }
  return card("retention", [
    cyl(x, y, 17.5, 0, 5, "mid", 0.8, L(k.sideArc(x, y, 17.5, 2, P, 24), { tone: "faint" })), post(225), post(315), post(135),
    shape(z0 + 0.5, z1 - 0.5, "cel-glass"),
    shape(z0 + 0.8, z0 + 7, "cel-sand"), shape(zm + 1, zm + 13, "cel-sand"),
    D(grains, { size: 0.7, tone: "hi" }),
    L(k.pathOf(side(-1)) + k.pathOf(side(1)), { tone: "hi" }),
    `<path class="cel-fall" d="${poly([[x, y, zm], [x, y, z0 + 9]])}"/>`,
    post(45), cyl(x, y, 17.5, z1, 4.5, "hi", 0.8), L(k.ring(x, y, 13, z1 + 4.5, P, 36), { tone: "lo" }), cyl(x, y, 4, z1 + 4.5, 2.5, "mid"),
  ].join(""));
}

// ---------- the error-correction chip: a grid of bits, its check row and column ----------
const EC = { x0: -32, y0: 100, s: 48 };
const BAD = [5, 2];
function eccChip() {
  const { x0, y0, s } = EC, z = 7, out = [];
  for (let i = 0; i < 9; i++) out.push(slab(x0 + 4 + i * 4.7, y0 - 3.6, x0 + 6.4 + i * 4.7, y0, 0, 2.4, "mid", { r: 0.1 }), slab(x0 - 3.6, y0 + 4 + i * 4.7, x0, y0 + 6.4 + i * 4.7, 0, 2.4, "mid", { r: 0.1 }));
  out.push(slab(x0, y0, x0 + s, y0 + s, 1, z - 1, "hi", { r: 1, bevel: 0.6 }));
  for (let i = 0; i < 9; i++) out.push(slab(x0 + 4 + i * 4.7, y0 + s, x0 + 6.4 + i * 4.7, y0 + s + 3.6, 0, 2.4, "mid", { r: 0.1 }), slab(x0 + s, y0 + 4 + i * 4.7, x0 + s + 3.6, y0 + 6.4 + i * 4.7, 0, 2.4, "mid", { r: 0.1 }));
  const ones = [], zeros = [];
  for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) {
    const gx = x0 + 4.5 + c * 4.9 + (c === 7 ? 2 : 0), gy = y0 + 4.5 + r * 4.9 + (r === 7 ? 2 : 0);
    if (r === 7 && c === 7) continue;
    const q = [[gx, gy, z], [gx + 3.6, gy, z], [gx + 3.6, gy + 3.6, z], [gx, gy + 3.6, z]];
    if (c === BAD[0] && r === BAD[1]) { out.push(`<path class="cel-bad" d="${poly(q, true)}"/>`); continue; }
    ((r * 5 + c * 3 + r * c) % 7 < 3 ? ones : zeros).push(poly(q, true));
  }
  out.push(L(zeros.join(""), { tone: "lo" }), `<path class="cel-one" d="${ones.join("")}"/>`);
  return card("ecc-engine", out.join(""));
}

// ---------- the wear dial, and the tray of evenly worn blocks ----------
const DL = { x: 58, y: 123, r: 26, z: 9 };
const dialA = (t) => ((200 - 220 * t) * Math.PI) / 180; // t = 0 (new) … 1 (worn out)
function dial() {
  const { x, y, r, z } = DL;
  const out = [cyl(x, y, r, 0, z, "hi", 0.8, L(k.sideArc(x, y, r, z - 3.4, P, 40), { tone: "lo" }))];
  out.push(L(k.knurl(x, y, r, z - 3.4, z, 80, P, 0.3), { tone: "lo" }));
  out.push(`<path class="cel-face" d="${k.ring(x, y, r - 3, z, P, 60)}"/>`, L(k.ring(x, y, r - 3, z, P, 60), { tone: "mid" }));
  const pt = (t, q) => [x + q * Math.cos(dialA(t)), y + q * Math.sin(dialA(t)), z];
  const mi = [], ma = [];
  for (let i = 0; i <= 30; i++) (i % 5 ? mi : ma).push(poly([pt(i / 30, r - 3), pt(i / 30, r - (i % 5 ? 5 : 7.4))]));
  out.push(L(mi.join(""), { tone: "lo" }), L(ma.join(""), { tone: "hi" }));
  const zone = Array.from({ length: 13 }, (_, i) => 0.78 + (0.22 * i) / 12);
  out.push(`<path class="cel-one" d="${poly([...zone.map((t) => pt(t, r - 8.4)), ...zone.reverse().map((t) => pt(t, r - 11))], true)}"/>`);
  out.push(`<path class="cel-hand" data-hand d="${poly([pt(0.3, -5), pt(0.3, r - 8)])}"/>`);
  out.push(cyl(x, y, 2.4, z, 1.6, "hi"));
  return card("endurance", out.join(""));
}
const TR = { x0: 98, y0: 42, nx: 3, ny: 7, px: 17, py: 15 };
const wearH = (i, j) => (i === 1 && j === 3 ? 7 : 11 + ((i * 3 + j * 5) % 3) * 0.8);
const wearAt = (i, j) => [TR.x0 + 4 + i * TR.px, TR.y0 + 4 + j * TR.py];
function wearTray() {
  const out = [slab(TR.x0, TR.y0, TR.x0 + 54, TR.y0 + 110, 0, 3, "mid", { r: 2.5, bevel: 0.5 })];
  for (let i = 0; i < TR.nx; i++) for (let j = 0; j < TR.ny; j++) {
    const [x, y] = wearAt(i, j), h = wearH(i, j), seams = [];
    // one seam per series of erases: every block shows about the same count
    for (let z = 5; z < 3 + h - 1; z += 2) seams.push(poly([[x + 12, y, z], [x + 12, y + 10.5, z], [x, y + 10.5, z]]));
    out.push(slab(x, y, x + 12, y + 10.5, 3, h, i === 1 && j === 3 ? "hi" : "mid", { r: 0.3, inner: L(seams.join(""), { tone: "faint" }) }));
    out.push(L(k.planOutline({ x: x + 2.4, y: y + 2.4, w: 7.2, d: 5.7, r: 0.4 }, 3 + h, P, 2), { tone: "lo" }));
    if (i === 1 && j === 3) out.push(`<path class="cel-next" d="${poly([[x + 2.4, y + 2.4, 3 + h], [x + 9.6, y + 2.4, 3 + h], [x + 9.6, y + 8.1, 3 + h], [x + 2.4, y + 8.1, 3 + h]], true)}"/>`);
  }
  return card("wear-leveling", out.join(""));
}

const body = [`<g class="cel-s"><g class="cel-r">`, plinth(), block(), ruler(), gauge(), ridges(), pump(), pumpBar(), eraseSwitch(), hourglass(), rack(), eccChip(), dial(), wearTray(), "</g></g>"];

// ---------- the route of the pulse, step by step ----------
const q = (a, r, z) => arc(r, a, a, z, 1)[0];
const hide = (p) => [...p, "hide"];
const mid = (Z.wl1 + Z.ox1) / 2;
const nextB = [...wearAt(1, 3).map((v, i) => v + [6, 5][i]), 10];
const paths = {
  // down the channel, then out through every ring to the gate
  s20: [[C, C, T.core], q(45, R.chan, T.chan), q(45, R.chan, mid), q(0, R.chan, mid), [C + R.blk, C, mid], [B1 - 6, C, mid]],
  // the pump's voltage reaches the gate; then an electron leaves the channel for the nitride
  s21: [[-76, PY, 17], [-96, PY, 25], [-116, PY, 34], [-136, PY, 44], [-136, PY, BAR], [...PLUG, BAR], hide([...PLUG, Z.ox1 + 3]), hide(q(45, R.chan, 70)), q(45, R.chan, 72), q(45, R.chan, mid), q(90, R.chan, mid), [C, C + 46, mid]],
  // from the gate to the gauge, up the scale, then along the eight ridges
  s22: [[B1, -132, 82], [G.x0 + 2, -132, 82], [G.x0 + 10, G.y + 6, levelZ(0)], [G.x0 + 10, G.y + 6, levelZ(7)], hide([G.x0 + 10, G.y + 6, levelZ(7)]), hide([116, RY0, 12]), [116, RY0 + 3, 16], [116, RY0 + RL - 3, 16]],
  // the switch feeds the source plate, the field rises in the channel and empties the nitride; then the wear
  s23: [[SW.x, SW.y, SW.z], [2, 40, 5], [2, B1, 9], [-14, -14, Z.wl0], q(45, R.chan, Z.wl0), q(45, R.chan, mid), q(0, R.chan, mid), [C + 46, C, mid], hide([C + 46, C, mid]), hide([DL.x, DL.y, DL.z + 2]), [DL.x, DL.y, DL.z + 2], [DL.x + DL.r, DL.y, DL.z], nextB],
  // one electron slips back to the channel; the years run; the check puts the bit right
  s24: [[C, C + 46, 84], [C, C + R.chan, 84], q(60, R.chan, 60), hide(q(60, R.chan, 60)), hide([HG.x, HG.y, 40]), [HG.x, HG.y, 40], [HG.x, HG.y, 12], hide([HG.x, HG.y, 12]), hide([EC.x0, EC.y0 + 16, 7]), [EC.x0 + 2, EC.y0 + 16, 7], [EC.x0 + 30.8, EC.y0 + 16, 7]],
};

// the sides of the parts one shade brighter than the page's resting palette (tokens only)
const extraCss = `
.cel-s{--s0:var(--anatomy-shade-0);--s1:var(--anatomy-shade-1);--s2:var(--anatomy-shade-2);--s3:var(--anatomy-shade-3)}
.cel-r{--anatomy-shade-0:var(--s1);--anatomy-shade-1:var(--s2);--anatomy-shade-2:var(--s3);--anatomy-shade-3:var(--anatomy-face)}
.cel-cut{fill:var(--s1)} .hwf-card[data-on] .cel-cut{fill:var(--anatomy-lit-shade)}
.iso-svg path.cel-cab,.iso-svg path.cel-cab-in{vector-effect:none;fill:none;stroke-linecap:round;stroke-linejoin:round}
.cel-cab{stroke:var(--anatomy-mid)} .cel-cab-in{stroke:var(--anatomy-top)}
.hwf-card[data-on] .cel-cab{stroke:var(--anatomy-lit)} .hwf-card[data-on] .cel-cab-in{stroke:var(--anatomy-lit-top)}
.cel-gate,.cel-ox,.cel-blk,.cel-nit,.cel-tun,.cel-si,.cel-ridge{--m:var(--anatomy-shade-3);--l:0%;fill:color-mix(in srgb,var(--anatomy-hi) var(--l),var(--m));transition:fill .45s var(--anatomy-ease)}
.cel-gate{--m:color-mix(in srgb,var(--anatomy-top) 80%,var(--anatomy-lo))}
.cel-ox{--m:var(--s1)}
.cel-blk{--m:var(--s2)}
.cel-nit{--m:color-mix(in srgb,var(--anatomy-top) 45%,var(--anatomy-lo))}
.cel-tun{--m:var(--s0)}
.cel-si{--m:color-mix(in srgb,var(--anatomy-top) 55%,var(--anatomy-lo))}
.cel-ridge{--m:var(--anatomy-top)}
.cel-a{--l:5%} .cel-b{--l:0%} .cel-t{--l:12%}
.cel-w{stroke:color-mix(in srgb,var(--anatomy-hi) var(--l),var(--m));stroke-width:.5}
.cel-w[data-l="0"]{--l:0%} .cel-w[data-l="1"]{--l:5%} .cel-w[data-l="2"]{--l:11%} .cel-w[data-l="3"]{--l:18%}
.hwf-card[data-on] .cel-gate,.hwf-card[data-on] .cel-blk{--m:var(--anatomy-lit-shade)}
.hwf-card[data-on] .cel-nit,.hwf-card[data-on] .cel-ridge{--m:var(--anatomy-lit-top)}
.hwf-card[data-on] .cel-si{--m:color-mix(in srgb,var(--anatomy-lit-top) 75%,var(--anatomy-lit))}
.hwf-card[data-on] .cel-tun{--m:color-mix(in srgb,var(--anatomy-lit-top) 45%,var(--anatomy-lit))}
.hwf-card[data-on] .cel-fine .iso-line{stroke:color-mix(in srgb,var(--anatomy-lit-top) 70%,var(--anatomy-lit))}
.cel-e-b{fill:var(--anatomy-hi);stroke:var(--anatomy-shade-0);stroke-width:.7} .cel-e-h{fill:#fff}
.hwf-card[data-on] .hwf-card[data-on] .cel-fine .iso-line{stroke:color-mix(in srgb,var(--anatomy-lit-top) 70%,var(--anatomy-lit))}
.cel-e-b{fill:var(--anatomy-lit)}
.cel-needle{fill:var(--anatomy-hi)} .hwf-card[data-on] .cel-needle{fill:var(--anatomy-lit)}
.cel-glass{fill:var(--anatomy-shade-2);opacity:.9} .cel-sand{fill:var(--anatomy-lo)} .hwf-card[data-on] .cel-sand{fill:var(--anatomy-lit-top)}
.cel-fall{fill:none;stroke:var(--anatomy-hi);stroke-width:1.1;stroke-dasharray:1.4 2.4}
.cel-one{fill:var(--anatomy-mid)} .hwf-card[data-on] .cel-one{fill:var(--anatomy-lit)}
.cel-bad{fill:var(--anatomy-shade-0);stroke:var(--anatomy-hi);stroke-width:1} .cel-bad[data-ok]{fill:var(--anatomy-lit)}
.cel-face{fill:var(--anatomy-shade-1)}
.cel-hand{fill:none;stroke:var(--anatomy-lit);stroke-width:1.6;stroke-linecap:round}
.cel-next{fill:var(--anatomy-hi);opacity:.35} .hwf-card[data-on] .cel-next{fill:var(--anatomy-lit);opacity:.9}
.cel-blade{fill:none;stroke:var(--anatomy-hi);stroke-linecap:round} .cel-blade-in{fill:none;stroke:var(--anatomy-top);stroke-linecap:round}
.iso-svg path.cel-blade,.iso-svg path.cel-blade-in{vector-effect:none}
.cel-knob{fill:var(--anatomy-top);stroke:var(--anatomy-hi);stroke-width:.8} .hwf-card[data-on] .cel-knob,.hwf-card[data-on] .cel-blade-in{fill:var(--anatomy-lit-top)}
.hwf-card[data-on] .cel-blade-in{fill:none;stroke:var(--anatomy-lit-top)}
`;

const dz = at([0, 0, 0])[1] - at([0, 0, G.dz])[1]; // px between two levels of the gauge
const extraLive = `
const DZ = ${dz.toFixed(3)}, U = ${U.toFixed(4)};
const el = (s) => [...svg.querySelectorAll(s)];
const slide = svg.querySelector("[data-slide]"), hand = svg.querySelector("[data-hand]"), lever = svg.querySelector("[data-lever]"), bad = svg.querySelector(".cel-bad");
const beads = el("[data-e]").map((g) => ({ g, out: g.dataset.out.split(" ").map(Number) }));
const movers = el("[data-go]").map((g) => ({ g, d: g.dataset.go.split(" ").map(Number) }));
const now = { level: 5, lever: 0, wear: 0.3, fill: 1 };
let goal = { ...now }, step = 0, t = 0, drawn = "";
const clamp = (v) => Math.max(0, Math.min(1, v));
function drawHand(w) {
  const a = (200 - 220 * w) * Math.PI / 180, p = (r) => iso([${DL.x} + r * Math.cos(a), ${DL.y} + r * Math.sin(a), ${DL.z + 0.2}], P);
  hand.setAttribute("d", pathOf([p(-5), p(${DL.r - 8})]));
}
// the blade: at 0 it lies in the far jaw (programming side), at 1 in the near one (erasing)
function drawLever(v) {
  const a = (158 - 136 * v) * Math.PI / 180, n = iso([${SW.x}, ${SW.y}, ${SW.z}], P), e = iso([${SW.x} + 31 * Math.cos(a), ${SW.y}, ${SW.z} + 31 * Math.sin(a)], P);
  const d = pathOf([n, e]);
  lever.innerHTML = '<path class="cel-blade" stroke-width="' + (5 * U).toFixed(1) + '" d="' + d + '"/><path class="cel-blade-in" stroke-width="' + (5 * U - 1.6).toFixed(1) + '" d="' + d + '"/><circle class="cel-knob" cx="' + e[0].toFixed(1) + '" cy="' + e[1].toFixed(1) + '" r="' + (4.6 * U).toFixed(1) + '"/>';
}
function render(calm) {
  const key = [now.level, now.lever, now.wear].map((v) => v.toFixed(3)).join();
  if (key !== drawn) { drawn = key; slide.setAttribute("transform", "translate(0 " + (-now.level * DZ).toFixed(2) + ")"); drawHand(now.wear); drawLever(now.lever); }
  const n = beads.length;
  beads.forEach((b, i) => {
    const rank = ((i * 11) % n) / n; // which electron goes first
    b.g.style.opacity = clamp((now.fill * 1.15 - rank) * 8 + 0.12).toFixed(2);
    // retention: three of them slip back through the oxide, slowly, one after the other
    let u = 0;
    if (step === 4 && !calm && (i === 4 || i === 19 || i === 10)) { u = clamp(((t + i * 0.37) % 5) / 3); b.g.style.opacity = (1 - clamp(u * 1.6 - 0.6)).toFixed(2); }
    b.g.setAttribute("transform", u ? "translate(" + (b.out[0] * u).toFixed(1) + " " + (b.out[1] * u).toFixed(1) + ")" : "");
  });
  movers.forEach((m, i) => {
    const u = step === 1 && !calm ? clamp(((t * 0.9 + i * 0.27) % 1.25)) : 0;
    m.g.setAttribute("transform", u ? "translate(" + (m.d[0] * u).toFixed(1) + " " + (m.d[1] * u).toFixed(1) + ")" : "");
  });
}
function phaseShow(index) {
  step = index; t = 0;
  goal = [{ level: 5, lever: 0, wear: 0.3, fill: 1 }, { level: 5, lever: 0, wear: 0.3, fill: 1 }, { level: 5, lever: 0, wear: 0.3, fill: 1 }, { level: 0, lever: 1, wear: 0.72, fill: 0.1 }, { level: 4.6, lever: 0, wear: 0.72, fill: 0.92 }][index];
  if (index === 1) { now.fill = 0.15; now.level = 0; }
  bad.toggleAttribute("data-ok", index === 4);
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) { Object.assign(now, goal); render(true); }
}
function phaseFrame({ dt, calm }) {
  if (calm) { Object.assign(now, goal); render(true); return; }
  t += dt;
  const aim = { ...goal };
  if (step === 1) { const p = Math.min(7, Math.floor(t * 1.4) + 1) / 7; aim.fill = 0.15 + 0.85 * p; aim.level = 5 * p; } // pulse after pulse
  if (step === 2) aim.level = Math.min(7, Math.floor((t * 1.2) % 8)); // the eight levels, one by one
  for (const n of Object.keys(now)) now[n] += (aim[n] - now[n]) * (1 - Math.exp(-dt * (n === "lever" ? 5 : 4)));
  render(false);
}
drawLever(0);
`;

J.write({
  file: "cell",
  fig: "Fig 5",
  title: "La cellule",
  label: "Maquette isométrique d'une cellule de mémoire flash NAND 3D ouverte d'un quart : la grille métallique, l'oxyde bloquant, le nitrure et ses électrons piégés, l'oxyde tunnel et le canal de silicium ; autour, la pompe de charge, les impulsions, l'interrupteur d'effacement, la jauge de tension de seuil, les niveaux SLC, TLC et QLC, l'usure, le sablier de la rétention et la correction d'erreurs",
  caption: "Une cellule sciée sur un quart : du centre vers le bord, le canal, l'oxyde tunnel, le nitrure et ses électrons, l'isolant bloquant, la grille. Le trou fait environ 100 nm ; les couches minces sont épaissies pour rester visibles.",
  body,
  paths,
  readouts: {
    s20: "trou ≈ 100 nm",
    s21: "impulsions ≈ 15 à 20 V",
    s22: "TLC : 8 niveaux, 3 bits",
    s23: "≈ 1 000 à 3 000 cycles",
    s24: "la charge fuit, le code corrige",
  },
  anchors: {
    "charge-trap-cell": [B1, -126, 64],
    string: arc(R.chan, 45, 45, 24, 1)[0],
    "tunnel-oxide": [C, C + 36.5, 136],
    wordline: [-125, B1, 84],
    programming: [-140, 124, 13.4],
    "charge-pump": [-136, PY, 90],
    "threshold-voltage": [G.x0 + 19, G.y - 6, levelZ(7) + 9],
    "bits-per-cell": [106, -20, 24],
    erase: [SW.x, SW.y, 30],
    endurance: [DL.x, DL.y, DL.z + 2],
    "wear-leveling": [...wearAt(2, 0).map((v) => v + 5.5), 14],
    retention: [HG.x, HG.y, 54],
    "ecc-engine": [EC.x0 + 5, EC.y0 + 44, 7],
  },
  extraCss,
  extraLive,
  en: {
    title: "The cell",
    label: "Isometric model of one 3D NAND flash cell with a quarter cut away: the metal gate, the blocking oxide, the nitride and its trapped electrons, the tunnel oxide and the silicon channel; around it, the charge pump, the pulses, the erase switch, the threshold voltage gauge, the SLC, TLC and QLC levels, the wear, the hourglass of retention and the error correction",
    caption: "One cell with a quarter sawn out: from the centre to the edge, the channel, the tunnel oxide, the nitride and its electrons, the blocking insulator, the gate. The hole is about 100 nm across; the thin layers are thickened to stay visible.",
    readouts: {
      s20: "hole ≈ 100 nm",
      s21: "pulses ≈ 15 to 20 V",
      s22: "TLC: 8 levels, 3 bits",
      s23: "≈ 1,000 to 3,000 cycles",
      s24: "charge leaks, the code corrects",
    },
  },
});
