// Phase « Le circuit et sa puce » (k15–k19) of the keyboard page journey, framed by ../journey.mjs.
// The object: a fragment of the keyboard's circuit board turned upside down on four standoffs: nine
// switch positions with their sockets and diodes, the row and column copper, and the microcontroller with
// its lid cut away. Behind, a small screen on a stand plays the two signals; in front, a tray of 64 pegs,
// eight bytes by eight bits, holds the report.
// 1 world unit is about 1 mm for the board; the chip, the screen and the tray are enlarged.
import { journey } from "../journey.mjs";
import { scene } from "./lib/common.mjs";

const BASE = { x: -66, y: -41, w: 130, d: 104, r: 5 };
const J = await journey({
  page: "keyboard", phase: "matrix",
  fit: [[-66, 63, -4], [64, 63, -4], [64, -41, 0], [-66, -41, 0], [12, -36, 38], [60, -36, 38]],
  azimuth: 60, elevation: 34, width: 760, height: 490, pad: 14,
});
const { k, P, at, S, L, D, poly, card, write, range, wrap, box, slab, cyl, top, outline, area, onX, onY, extY, painter, CSS } = scene(J);
const { put, flush } = painter("matrix");
const B0 = 7, Z = 9; // underside and top face of the board
const XS = [-49, -30, -11], YS = [-19, 0, 19]; // columns 3, 2, 1 (seen from below) and rows 2, 3, 4
const NC = XS.length;
const CHIP = { x: 21, y: -17, w: 27, d: 27, r: 0.8 }, CH = 3.6;

function bench() {
  const out = [`<path class="iso-halo" d="${k.haloOf(BASE, -5, 5, P)}"/>`, slab(BASE, -4, 4, "hi", { steps: 6, bevel: 0.8 })];
  for (const [x, y] of k.corners(BASE, 5)) out.push(area("hole", k.ring(x, y, 1.6, 0, P, 20)), L(k.ring(x, y, 2.5, 0, P, 20), { tone: "mid" }));
  for (const [x, y] of [[-57, -27], [57, -27], [-57, 27], [57, 27]]) out.push(cyl(x, y, 2.4, 0, B0, "hi", { steps: 20 }));
  return out.join("");
}

// ---------- board and its copper ----------
const rowY = (r) => YS[r] + 8.7, colX = (c) => XS[c] + 8.2;
const ROW = YS.map((_, r) => [[r === 2 ? -53 : -60, rowY(r)], [6 - r * 2.4, rowY(r)], [6 - r * 2.4 + 0, rowY(r)], [14 - r * 1.2, -5 + r * 3.4 + (r === 0 ? 0 : 0)], [CHIP.x - 1.6, -5 + r * 3.4]]);
const COL = XS.map((_, c) => [[colX(c), 29], [colX(c), -29 + c * 1.8 + 1.5], [colX(c) + 1.5, -29 + c * 1.8], [35 - c * 3, -29 + c * 1.8], [35 - c * 3, CHIP.y - 1.6]]);
function board() {
  const plan = { x: -62, y: -31, w: 124, d: 62, r: 2.4 };
  const out = [wrap("kb-board", slab(plan, B0, Z - B0, "hi", { steps: 4, crease: "mid" }))];
  // the left edge is broken: the board goes on
  const holes = [], rings = [], silk = [], via = [];
  for (const x of XS) for (const y of YS) {
    holes.push(k.ring(x, y, 2, Z, P, 24), k.ring(x - 5.1, y, 0.9, Z, P, 14), k.ring(x + 5.1, y, 0.9, Z, P, 14));
    via.push(at([x + 8.2, y - 6, Z]), at([x - 6.4, rowY(YS.indexOf(y)), Z]));
    silk.push(top([[x - 8, y - 8.4], [x + 6.6, y - 8.4]], Z));
  }
  for (const [x, y] of [[-57, -27], [57, -27], [-57, 27], [57, 27]]) { rings.push(k.ring(x, y, 2.6, Z, P, 24)); holes.push(k.ring(x, y, 1.6, Z, P, 24)); }
  const cap = [outline(box(23, 14, 8, 10), Z), outline(box(35, 13.6, 7, 5.4), Z)];
  const small = [top([[CHIP.x + CHIP.w + 1.6, -4.4], [54, -4.4]], Z), top([[CHIP.x + CHIP.w + 1.6, -3], [54, -3]], Z), top([[27, CHIP.y + CHIP.d + 1.6], [27, 14]], Z), top([[29, CHIP.y + CHIP.d + 1.6], [29, 14]], Z), top([[37, CHIP.y + CHIP.d + 1.6], [37, 13.6]], Z), top([[39.6, CHIP.y + CHIP.d + 1.6], [39.6, 13.6]], Z)];
  out.push(area("pad", rings.join("")), L(silk.concat(cap).join(""), { tone: "faint" }), L(small.join(""), { tone: "lo" }), area("hole", holes.join("")), L(holes.join(""), { tone: "mid" }), D(via, { size: 0.8, tone: "mid" }));
  return card("circuit-board", out.join(""));
}
const copper = () => card("key-matrix matrix-scan", `<path class="mx-row" d="${ROW.map((p) => top(p, Z)).join("")}"/><path class="mx-col" d="${COL.map((p) => top(p, Z)).join("")}"/>`);
// the detour: down column 2, across row 4, up column 1, back along row 3
const LOOP = [[colX(1), YS[1] - 6], [colX(1), rowY(2)], [colX(2), rowY(2)], [colX(2), rowY(1)], [colX(1), rowY(1)]];
const detour = () => card("ghosting", `<path class="mx-loop" d="${top([[colX(1), rowY(1)], [colX(1), rowY(2)], [colX(2), rowY(2)], [colX(2), rowY(1)]], Z, true)}"/>`);

// ---------- one position: socket and diode ----------
function cell(x, y) {
  const s = [];
  // the shell: two lobes, each over a metal sleeve, and two solder tabs
  s.push(wrap("kb-light", slab(box(x - 8.6, y - 6.2, 2.2, 2.6, 0.2), Z, 0.5, "hi", { crease: "none" }) + slab(box(x + 5.6, y - 3.4, 2.4, 2.6, 0.2), Z, 0.5, "hi", { crease: "none" })));
  s.push(slab(box(x - 6.4, y - 7, 8, 4.8, 1.2), Z, 1.9, "hi", { steps: 4 }), slab(box(x - 1, y - 4.4, 6.8, 4.8, 1.2), Z, 1.9, "hi", { steps: 4 }));
  for (const [u, v] of [[x - 3.6, y - 4.6], [x + 2.6, y - 2]]) s.push(area("gold", k.ring(u, v, 1.45, Z + 1.9, P, 20)), area("hole", k.ring(u, v, 0.8, Z + 1.9, P, 16)), L(k.ring(u, v, 1.45, Z + 1.9, P, 20), { tone: "mid" }));
  put([x - 8.6, x + 8, y - 7, y + 0.4, Z, Z + 2.2], card("hot-swap-socket", s.join("")));
  const dx = x - 2.4, dy = y + 4.6, d = [];
  d.push(wrap("kb-metal", slab(box(dx - 1.3, dy + 0.5, 7.2, 1, 0.1), Z, 0.4, "hi", { crease: "none" })), slab(box(dx, dy, 4.6, 2.2, 0.2), Z, 1.7, "hi"));
  d.push(`<path class="mx-band" d="${top([[dx + 0.6, dy], [dx + 1.3, dy], [dx + 1.3, dy + 2.2], [dx + 0.6, dy + 2.2]], Z + 1.7, true)}${onY(dy + 2.2, dx + 0.6, dx + 1.3, Z, Z + 1.7)}"/>`);
  put([dx - 1.3, dx + 5.9, dy, dy + 2.2, Z, Z + 1.8], card("diode", d.join("")));
}

// ---------- the microcontroller, lid cut away ----------
const DIE = { x: CHIP.x + 7, y: CHIP.y + 7, w: 13, d: 13, r: 0.2 };
function chip() {
  const out = [], n = 10, lead = [];
  const pitch = CHIP.w / (n + 1);
  for (let i = 1; i <= n; i++) {
    lead.push(slab(box(CHIP.x - 1.6, CHIP.y + i * pitch - 0.5, 1.8, 1, 0), Z, 0.7, "hi", { crease: "none" }), slab(box(CHIP.x + i * pitch - 0.5, CHIP.y - 1.6, 1, 1.8, 0), Z, 0.7, "hi", { crease: "none" }));
  }
  out.push(wrap("kb-metal", lead.join("")));
  // body with a pit in the middle
  const z1 = Z + CH, pit = { ...k.insetPlan(CHIP, 3.6), r: 0.4 };
  out.push(slab(CHIP, Z, CH, "hi", { bevel: 0.4 }));
  out.push(area("hole", outline(pit, z1)), L(outline(pit, z1), { tone: "hi" }));
  // the pit's visible walls: far left and far back
  const zp = z1 - 1.8, px = pit.x, py = pit.y, qx = px + pit.w, qy = py + pit.d;
  out.push(`<clipPath id="mx-pit"><path d="${outline(pit, z1)}"/></clipPath><g clip-path="url(#mx-pit)">`);
  out.push(area("mid", top([[px, py], [qx, py], [qx, qy], [px, qy]], zp, true)), area("pad", onX(px, py, qy, zp, z1)), area("gold", onY(py, px, qx, zp, z1)));
  // bond wires from the die to the frame, then the die
  const wires = [], fingers = [];
  for (let i = 0; i < 9; i++) { const t = (i + 1) / 10, f = (u) => u; for (const [a, b] of [[[DIE.x + 0.5, DIE.y + t * DIE.d], [px + 1.2, py + t * pit.d]], [[DIE.x + t * DIE.w, DIE.y + 0.5], [px + t * pit.w, py + 1.2]], [[DIE.x + DIE.w - 0.5, DIE.y + t * DIE.d], [qx - 1.2, py + t * pit.d]], [[DIE.x + t * DIE.w, DIE.y + DIE.d - 0.5], [px + t * pit.w, qy - 1.2]]]) { fingers.push(at([...b, zp])); wires.push(poly([[...a, zp + 0.9], [(a[0] * 2 + b[0]) / 3, (a[1] * 2 + b[1]) / 3, zp + 1.7], [...b, zp]])); } }
  out.push(slab(DIE, zp, 0.9, "hi"));
  const zd = zp + 0.9, blk = (x, y, w, d) => outline(box(DIE.x + x, DIE.y + y, w, d), zd), hatch = (x, y, w, d, m) => range(m, (i) => top([[DIE.x + x + ((i + 1) * w) / (m + 1), DIE.y + y], [DIE.x + x + ((i + 1) * w) / (m + 1), DIE.y + y + d]], zd)).join("");
  const blocks = [[1.6, 1.8, 4.4, 4], [7, 1.8, 4.4, 4], [1.6, 6.8, 4.4, 4.4], [7, 6.8, 2.2, 4.4], [9.8, 6.8, 1.6, 4.4]];
  out.push(area("gold", blocks.map((b) => blk(...b)).join("")), L(blocks.map((b) => blk(...b)).join(""), { tone: "hi" }), L(hatch(...blocks[0], 6) + hatch(...blocks[1], 6), { tone: "lo" }), L(wires.join(""), { tone: "hi" }), D(fingers, { size: 0.9, tone: "hi" }));
  out.push("</g>");
  put([CHIP.x - 1.6, CHIP.x + CHIP.w, CHIP.y - 1.6, CHIP.y + CHIP.d, Z, z1], card("microcontroller", out.join("")));
}
// the resistors that hold the columns up: small rolled-out strips on the die's edge are too small to be
// seen, so they are drawn as three chip resistors on the columns, where a discrete design puts them
function pulls() {
  for (let c = 0; c < NC; c++) {
    const x = 35 - c * 3 - 1.05, y = CHIP.y - 7.4;
    put([x, x + 2.1, y, y + 4, Z, Z + 1.3], card("pull-up", wrap("kb-light", slab(box(x, y, 2.1, 4, 0.1), Z, 1.1, "hi", { crease: "none" })) + slab(box(x, y + 0.9, 2.1, 2.2, 0), Z, 1.3, "hi")));
  }
}
function others() {
  // flash memory, eight legs, beside the chip
  const f = box(23, 14.6, 8, 8.6, 0.3), legs = range(4, (i) => slab(box(f.x + 0.6 + i * 1.95, f.y - 1.3, 0.9, f.d + 2.6, 0), Z, 0.6, "hi", { crease: "none" })).join("");
  put([f.x, f.x + f.w, f.y - 1.3, f.y + f.d + 1.3, Z, Z + 2.6], card("keyboard-firmware", wrap("kb-metal", legs) + slab(f, Z, 2.6, "hi", { bevel: 0.3 }) + area("hole", k.ring(f.x + 1.5, f.y + f.d - 1.6, 0.6, Z + 2.6, P, 14)) + L(range(3, (i) => top([[f.x + 3, f.y + 2.4 + i * 1.8], [f.x + 6.6, f.y + 2.4 + i * 1.8]], Z + 2.6)).join(""), { tone: "lo" })));
  const q = box(35, 14, 7, 4.6, 1);
  put([35, 42, 14, 18.6, Z, Z + 1.6], wrap("kb-light", slab(q, Z, 1.6, "hi", { steps: 4, inner: "" }) + L(outline(k.insetPlan(q, 0.7), Z + 1.6, 4), { tone: "mid" })));
  for (const [x, y] of [[45, 14], [45, 18.4], [36, 21.6], [40, 21.6]]) put([x, x + 2.8, y, y + 1.5, Z, Z + 1], wrap("kb-light", slab(box(x, y, 2.8, 1.5, 0), Z, 0.9, "hi", { crease: "none" })) + slab(box(x + 0.7, y, 1.4, 1.5, 0), Z, 1, "hi", { crease: "none" }));
  // USB-C receptacle on the right edge
  const u = box(53.6, -8.4, 9.4, 9.4, 0.4), h = 3.4;
  const face = k.pathOf(range(24, (i) => { const a = (i / 24) * 2 * Math.PI, cy = Math.max(-2.9, Math.min(2.9, 6 * Math.cos(a))); return at([63, -3.7 + cy + Math.cos(a) * 1.1, Z + 1.7 + Math.sin(a) * 1.15]); }), true);
  put([53.6, 63, -8.4, 1, Z, Z + h], wrap("kb-metal", slab(u, Z, h, "hi")) + area("hole", face) + L(face, { tone: "hi" }) + L(poly([[63, -6, Z + 1.7], [63, -1.4, Z + 1.7]]), { tone: "hi" }));
}

// ---------- the screen: rows pulled low one after the other, then the filter ----------
const T = { x: 10, y: -37, w: 50, h: 32, z: 6 }, FY = T.y + 3;
const pt = (u, v) => [T.x + 2.4 + u * (T.w - 4.8), FY + 0.1, T.z + 2.2 + v * (T.h - 4.4)];
const ROWV = (r) => 0.93 - r * 0.075; // base height of each row's line
const DV = 0.045;
const wave = (pts) => poly(pts.map(([u, v]) => pt(u, v)));
const SLOT = (r) => [0.05 + r * 0.15, 0.05 + (r + 1) * 0.15];
const COLV = 0.43;
const RAWV = 0.24, OUTV = 0.08;
const RAW = [[0.05, RAWV + 0.09], [0.2, RAWV + 0.09], [0.2, RAWV], [0.225, RAWV], [0.225, RAWV + 0.09], [0.25, RAWV + 0.09], [0.25, RAWV], [0.27, RAWV], [0.27, RAWV + 0.09], [0.29, RAWV + 0.09], [0.29, RAWV], [0.95, RAWV]];
const FILT = [[0.05, OUTV + 0.09], [0.74, OUTV + 0.09], [0.74, OUTV], [0.95, OUTV]];
function screen() {
  const cx = T.x + T.w / 2, out = [];
  out.push(slab(box(cx - 12, T.y - 1.5, 24, 9, 2), 0, 1.4, "hi", { steps: 4 }), slab(box(cx - 2.4, T.y - 0.5, 4.8, 2, 0.3), 1.4, 6, "mid"));
  const frame = slab({ ...T, d: 3, r: 0.8 }, T.z, T.h, "hi", { steps: 3 });
  const glass = [area("glass", poly([pt(0, 0), pt(1, 0), pt(1, 1), pt(0, 1)], true)), L(poly([pt(0, 0), pt(1, 0), pt(1, 1), pt(0, 1)], true), { tone: "mid" }), L(range(5, (i) => wave([[SLOT(i)[1], 0.4], [SLOT(i)[1], 0.98]])).join("") + wave([[0, 0.37], [1, 0.37]]), { tone: "faint" })];
  const rows = range(6, (r) => { const [a, b] = SLOT(r), v = ROWV(r); return wave([[0.03, v + DV], [a, v + DV], [a, v], [b, v], [b, v + DV], [0.97, v + DV]]); }).join("");
  const [a, b] = SLOT(2), col = wave([[0.03, COLV + 0.05], [a + 0.01, COLV + 0.05], [a + 0.02, COLV], [b, COLV], [b + 0.03, COLV + 0.05], [0.97, COLV + 0.05]]);
  return card("matrix-scan debounce", out.join("") + frame + glass.join("")) + card("matrix-scan", `<path class="mx-wave" d="${rows}"/><path class="mx-wave mx-strong" d="${col}"/>`) + card("debounce", `<path class="mx-wave" d="${wave(RAW)}"/><path class="mx-wave mx-strong" d="${wave(FILT)}"/>${L(wave([[0.29, RAWV - 0.035], [0.74, RAWV - 0.035]]) + wave([[0.29, RAWV - 0.055], [0.29, RAWV - 0.015]]) + wave([[0.74, RAWV - 0.055], [0.74, RAWV - 0.015]]), { tone: "mid" })}`);
}

// ---------- the report: eight bytes of eight bits ----------
const RT = { x: -20, y: 36, cx: 5.6, cy: 2.7, z: 3 };
const BYTES = [0, 0, 0x14, 0, 0, 0, 0, 0];
function report() {
  const w = 8 * RT.cx, d = 8 * RT.cy, out = [slab(box(RT.x - 2, RT.y - 2, w + 4, d + 4, 1.6), 0, RT.z, "hi", { steps: 4, bevel: 0.4 })];
  const cells = (b, ids) => {
    const x = RT.x + b * RT.cx, s = [area("deep", outline(box(x + 0.3, RT.y - 0.2, RT.cx - 0.6, d + 0.4, 0.4), RT.z))];
    for (let i = 0; i < 8; i++) {
      const on = (BYTES[b] >> (7 - i)) & 1, p = box(x + 0.9, RT.y + i * RT.cy + 0.35, RT.cx - 1.8, RT.cy - 0.7, 0.3);
      s.push(on ? wrap("kb-light", slab(p, RT.z, 4.2, "hi")) : slab(p, RT.z, 0.8, "mid", { crease: "lo" }));
    }
    s.push(L(outline(box(x + 0.3, RT.y - 0.2, RT.cx - 0.6, d + 0.4, 0.4), RT.z), { tone: "lo" }));
    return card(ids, s.join(""));
  };
  return card("hid-report", out.join("")) + range(8, (b) => cells(b, b === 2 ? "hid-report hid-usage rollover" : b > 2 ? "hid-report rollover" : "hid-report")).join("");
}

for (const y of YS) for (const x of XS) cell(x, y);
pulls(); chip(); others();
const BODY = [bench(), screen(), board(), copper(), detour(), flush(), report()];

const [ax, ay] = [XS[1], YS[1]], mc = [CHIP.x, CHIP.y + 10, Z + CH];
const zz = (pts) => pts.map(([x, y]) => [x, y, Z]);
const PATHS = {
  k15: [...zz([[-60, rowY(1)], [ax - 5, rowY(1)]]), [ax, ay + 5.6, Z + 1.7], [ax + 2.6, ay - 2, Z + 1.9], [ax - 3.6, ay - 4.6, Z + 1.9], [ax + 2.6, ay - 2, Z + 1.9], ...zz([[colX(1), ay - 2], [colX(1), -25.7]])],
  k16: [...range(6, (r) => [SLOT(r)[0] + 0.075, ROWV(r)]).slice(0, 3).map(([u, v]) => pt(u, v)), pt(0.42, COLV), [32, -29 + 1.8, Z, "hide"], [32, -29 + 1.8, Z], [32, CHIP.y - 5, Z + 1.3], [32, CHIP.y - 1, Z]],
  k17: [...LOOP.slice(1), LOOP[1]].map(([x, y]) => [x, y, Z]),
  k18: [...RAW.map(([u, v]) => pt(u, v)).slice(0, 11), pt(0.74, RAWV), pt(0.74, OUTV), pt(0.95, OUTV)],
  k19: [mc, [CHIP.x + 4, CHIP.y + CHIP.d, Z + CH], [18, 30, Z], [6, RT.y, RT.z + 3, "hide"], ...range(8, (b) => [RT.x + (b + 0.5) * RT.cx, RT.y + 4 * RT.cy, RT.z + 2]), [RT.x + 2.5 * RT.cx, RT.y + 4 * RT.cy, RT.z + 4.4]],
};
write({
  file: "matrix", fig: "Fig 4", title: "Le circuit et sa puce",
  label: "Un morceau du circuit imprimé, retourné. À gauche, neuf emplacements d'interrupteur, chacun avec sa prise à deux manchons et sa petite diode, reliés par des lignes et des colonnes de cuivre. À droite, la puce ouverte, son cristal, sa mémoire et la prise USB. Derrière, un écran affiche des signaux : les six lignes activées l'une après l'autre, puis un contact qui rebondit et sa version filtrée. Devant, un plateau de 64 plots montre le rapport de huit octets, dont deux plots sont levés.",
  caption: "Un morceau du circuit vu de dessous : les lignes 2 à 4, les colonnes 3 à 1 ; le A est au centre. La puce est agrandie et ouverte. Les résistances de rappel, souvent intégrées à la puce, sont dessinées à part sur les colonnes. Sur le plateau, chaque colonne est un octet : le troisième vaut 0x14, soit 00010100.",
  body: [`<g class="kb mx">`, ...BODY, `</g>`],
  paths: PATHS,
  readouts: { k15: "ligne 3 · colonne 2", k16: "≈ 30 µs par ligne", k17: "une diode, pas de détour", k18: "1 + 5 = 6 ms", k19: "00 00 14 00 00 00 00 00" },
  holds: { k15: 1.4, k16: 1.6, k17: 1.4, k18: 1.6, k19: 1.8 },
  anchors: {
    "key-matrix": [-55, rowY(1), Z], "circuit-board": [-52, 31, 8], "hot-swap-socket": [ax - 3.6, ay - 4.6, Z + 1.9], "matrix-scan": pt(0.5, 0.98), microcontroller: [CHIP.x + 13, CHIP.y + 13, Z + CH],
    "pull-up": [32, CHIP.y - 5.4, Z + 1.3], diode: [ax, ay + 5.6, Z + 1.7], ghosting: [colX(2), 18, Z], debounce: pt(0.5, 0.3), "keyboard-firmware": [27, 19, Z + 2.6],
    "hid-report": [RT.x + 0.5 * RT.cx, RT.y + 6 * RT.cy, RT.z + 1], "hid-usage": [RT.x + 2.5 * RT.cx, RT.y + 3.5 * RT.cy, RT.z + 4.2], rollover: [RT.x + 7.6 * RT.cx, RT.y + 7.4 * RT.cy, RT.z + 1],
  },
  extraCss: `<style>${CSS}
.hwf-figure .mx-row,.hwf-figure .mx-col,.hwf-figure .mx-loop,.hwf-figure .mx-wave{fill:none;stroke-linejoin:round;stroke-linecap:round}
.hwf-figure .mx-row{stroke:var(--anatomy-mid);stroke-width:1.8px}
.hwf-figure .mx-col{stroke:var(--anatomy-lo);stroke-width:1.8px}
.hwf-figure .mx-loop{stroke:var(--anatomy-hi);stroke-width:1.2px;stroke-dasharray:4 4;opacity:.55}
.hwf-figure .mx-wave{stroke:var(--anatomy-mid);stroke-width:1.1px}
.hwf-figure .mx-strong{stroke:var(--anatomy-hi);stroke-width:1.7px}
.hwf-figure .mx-band{fill:var(--anatomy-hi)}
.hwf-figure .hwf-card[data-on] .mx-row{stroke:var(--anatomy-lit)}
.hwf-figure .hwf-card[data-on] .mx-col{stroke:color-mix(in srgb,var(--anatomy-lit) 75%,var(--anatomy-lit-top))}
.hwf-figure .hwf-card[data-on] .mx-loop{stroke:var(--anatomy-lit);stroke-width:3px;opacity:1}
.hwf-figure .hwf-card[data-on] .mx-wave{stroke:var(--anatomy-lit)}
.hwf-figure .hwf-card[data-on] .mx-strong{stroke-width:2.2px}
.hwf-figure .hwf-card[data-card="circuit-board"][data-on] .iso-line:not(.iso-edge){stroke:color-mix(in srgb,var(--anatomy-lit-top) 50%,var(--anatomy-mid))}
</style>`,
  en: {
    title: "The circuit and its chip",
    label: "A piece of the circuit board, turned over. On the left, nine switch positions, each with its two-sleeve socket and its small diode, joined by copper rows and columns. On the right, the opened chip, its crystal, its memory and the USB connector. Behind, a screen shows signals: the six rows activated one after the other, then a bouncing contact and its filtered version. In front, a tray of 64 pegs shows the eight-byte report, with two pegs raised.",
    caption: "A piece of the board seen from below: rows 2 to 4, columns 3 to 1; the A is in the centre. The chip is enlarged and opened. The pull-up resistors, often built into the chip, are drawn separately on the columns. On the tray, each column is one byte: the third is 0x14, or 00010100.",
    readouts: { k15: "row 3 · column 2", k16: "≈ 30 µs per row", k17: "one diode, no detour", k18: "1 + 5 = 6 ms", k19: "00 00 14 00 00 00 00 00" },
  },
});
