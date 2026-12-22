// Phase « Mesurer avant de lancer » (t06–t10) of the security chip page, framed by ../journey.mjs.
// The object: a measuring bench. Three programs, three stacks of cards of unequal height, travel along a roller
// track: the kernel waits before a gate, the boot loader is under the press, the firmware has gone through.
// The press turns each stack into a strip of 32 cells; the strip feeds a counter whose digit wheels carry a
// ratchet and only turn one way. A printer keeps the log, a seal stands ready to sign.
// The digits are real: SHA-256 of the words "loader" and "kernel" in place of the two programs.
import { createHash } from "node:crypto";
import { journey } from "../journey.mjs";
import { kitOf, range, spread, digit, CSS } from "./parts/lib.mjs";

const W = 204, D = 132, B = 5; // x runs to the front right, y to the front left
const J = await journey({
  page: "tpm", phase: "chain",
  fit: [[0, D, -3], [W, D, -3], [W, 0, -3], [0, 0, 6], [100, 6, 74]],
  azimuth: 42, elevation: 34, height: 540, pad: 10,
});
const { k, P, at, L, poly, card } = J;
const K = kitOf(J);
const { box, cyl, onX, onY, onZ, fill, seg, ring, dots, tube, paint } = K;
const items = [], gate = []; // the near half of the gate stands before all that it overlaps, and is painted last
const put = (b, svg) => items.push({ b, svg });
const sha = (...b) => createHash("sha256").update(Buffer.concat(b)).digest();
const zero = Buffer.alloc(32), mL = sha(Buffer.from("loader")), mK = sha(Buffer.from("kernel"));
const R1 = sha(zero, mL), R2 = sha(R1, mK), R7 = sha(zero, sha(Buffer.from("secure boot")));
const head = (b) => b.toString("hex").slice(0, 8).toUpperCase();
if (head(R1) !== "56071EC6" || head(R2) !== "F42349F6") throw new Error("the digits no longer match the text");
// a disc standing on edge, its axis along x or along y
const disc = (c, r, ax, n = 40, a0 = 0) => range(n).map((i) => { const a = a0 + (i / n) * 2 * Math.PI, u = r * Math.cos(a), v = r * Math.sin(a); return ax === "x" ? [c[0], c[1] + u, c[2] + v] : [c[0] + u, c[1], c[2] + v]; });
const ringP = (pts) => poly(pts, true);

// ---------- the bench ----------
const bench = () => {
  const plan = { x: 0, y: 0, w: W, d: D, r: 6 };
  const o = [`<path class="iso-halo" d="${k.haloOf(plan, -4, 8, P)}"/>`, `<g class="m-base">${J.S(k.slabOf(plan, -3, B + 3, P, 6, 0.8), { tone: "hi", crease: "mid" })}</g>`];
  for (const [x, y] of k.corners(plan, 7)) o.push(fill("deep", ring(x, y, 2.4, B)), L(ring(x, y, 2.4, B) + seg([x - 1.4, y - 1.4, B], [x + 1.4, y + 1.4, B]), { tone: "mid" }));
  o.push(L(range(41).map((i) => seg([8 + i * 4.7, D - 3, B], [8 + i * 4.7, D - (i % 5 ? 5 : 7), B])).join(""), { tone: "lo" }));
  return o.join("");
};
// ---------- the roller track ----------
const RY = [24, 50], RZ = B + 6;
// in two lengths, so that each part of it is painted before or after its neighbours
for (const [p, q] of [[4, 58], [58, W - 6]]) {
  const [a, b] = RY, o = [];
  for (const x of [14, 130, 186]) if (x > p && x < q) o.push(box(x, a + 2, B, x + 5, b - 2, RZ - 2, { m: "metal", tone: "mid", crease: "none" }));
  o.push(box(p, a, RZ - 2, q, a + 2.4, RZ + 1, { m: "metal", tone: "hi" }));
  o.push(fill("dark", onZ(RZ - 1, p, q, a + 2.4, b - 2.4)));
  for (const x of range(38).map((i) => 7 + i * 5).filter((x) => x > p && x < q)) o.push(fill("mid", onZ(RZ, x - 1.5, x + 1.5, a + 2.4, b - 2.4)), L(seg([x - 1.5, a + 2.4, RZ], [x - 1.5, b - 2.4, RZ]) + seg([x + 1.5, a + 2.4, RZ], [x + 1.5, b - 2.4, RZ]), { tone: "lo" }));
  o.push(box(p, b - 2.4, RZ - 2, q, b, RZ + 1, { m: "metal", tone: "hi", crease: "mid" }));
  o.push(dots(range(19).map((i) => [9 + i * 10, b, RZ - 0.4]).filter(([x]) => x > p && x < q), 0.9, "mid"));
  put([p, a, B, q, b, RZ + 1], o.join(""));
}
// ---------- a program: a stack of cards ----------
const PY = [27.5, 46.5];
const stack = (x0, x1, h, n, id, extra) => {
  const z0 = RZ + 1, z1 = z0 + h, zs = spread(n + 1, z0, z1).slice(1, -1);
  const o = [box(x0, PY[0], z0, x1, PY[1], z1, { m: "card", tone: "hi", crease: "hi" }), L(zs.map((z) => seg([x0, PY[1], z], [x1, PY[1], z], [x1, PY[0], z])).join(""), { tone: "lo" })];
  // punched holes on the top card, a coloured edge down the side
  o.push(fill("copper", onX(x1, PY[0] + 3, PY[0] + 5.4, z0, z1)));
  for (const i of range(5)) for (const j of range(6)) if ((i * 7 + j * 5 + n) % 3) o.push(fill("dark", onZ(z1, x0 + 3 + j * 3.4, x0 + 5 + j * 3.4, PY[0] + 2.4 + i * 3.2, PY[0] + 3.8 + i * 3.2)));
  put([x0, PY[0], z0, x1, PY[1], z1 + (extra ? 4 : 0)], (id ? card(id, o.join("") + (extra ? extra(z1) : "")) : o.join("") + (extra ? extra(z1) : "")));
  return z1;
};
const ZK = stack(22, 46, 24, 12, "kernel-image");
const ZL = stack(98, 122, 8, 4, "boot-loader");
stack(164, 188, 14, 7, "", (z) => {
  const a = 169, b = 183, c = 32, d = 42, o = [];
  for (const x of spread(4, a + 2, b - 2)) o.push(box(x - 0.7, d, z, x + 0.7, d + 2, z + 1, { m: "bright", tone: "hi", crease: "none" }));
  return box(a, c, z, b, d, z + 3.6, { m: "dark", tone: "hi", crease: "mid" }) + o.join("") + L(ring(a + 2.4, d - 2.4, 0.9, z + 3.6, 12), { tone: "mid" });
});
// ---------- the gate: two posts, a beam, bars half raised, a shield with a keyhole ----------
{
  const x = 68, o = [], zt = 56;
  put([x, 17, B, x + 6, 23, zt - 8], card("secure-boot", box(x, 17, B, x + 6, 23, zt - 8, { m: "metal", tone: "hi", crease: "mid" })));
  for (const y of spread(6, 27, 47)) o.push(box(x + 2, y - 0.8, 41, x + 4, y + 0.8, zt - 8, { m: "bright", tone: "hi", crease: "none" }) + fill("hi", poly([[x + 4, y - 0.8, 41], [x + 4, y + 0.8, 41], [x + 4, y, 38.6]], true)));
  put([x + 2, 26, 38.6, x + 4, 48, zt - 8], card("secure-boot", o.join("")));
  gate.push(card("secure-boot", box(x, 51, B, x + 6, 57, zt - 8, { m: "metal", tone: "hi", crease: "mid", inner: "" })));
  const s = [box(x - 1, 15, zt - 8, x + 7, 59, zt, { m: "metal", tone: "hi", crease: "hi" })];
  gate.push(card("secure-boot", s.join("")));
  // the shield, fixed on the front face of the beam and post
  const Y = 59.2, cx = x + 3, sh = [[-8, 6], [0, 9], [8, 6], [8, -4], [5.5, -9], [0, -13], [-5.5, -9], [-8, -4]].map(([u, v]) => [cx + u, Y, 47 + v]);
  gate.push(card("secure-boot", fill("hi", ringP(sh.map(([a, , c]) => [a + 0.9, Y - 0.2, c - 0.5]))) + fill("shield", ringP(sh)) + L(ringP(sh), { tone: "hi" }) + fill("deep", ringP(disc([cx, Y, 49], 2.6, "y")) + ringP([[cx - 1.1, Y, 47.4], [cx + 1.1, Y, 47.4], [cx + 1.8, Y, 41], [cx - 1.8, Y, 41]]))));
}
// ---------- the press: a C-shaped frame, a gear train, a ram ----------
const RX = 110;
{
  put([96, 4, B, 124, 21, 66], card("hash-function", box(96, 4, B, 124, 21, B + 4, { m: "metal", tone: "hi" }) + box(100, 6, B + 4, 120, 20, 52, { m: "steel", tone: "hi", crease: "mid" }) + box(98, 5, 52, 122, 21, 68, { m: "steel", tone: "hi", crease: "mid" })));
  const zr = ZL + 1.6;
  put([102, 29, zr, 118, 45, 52], card("hash-function", box(102, 29, zr, 118, 45, zr + 3.4, { m: "bright", tone: "hi", crease: "hi", r: 1 }) + cyl(RX, 37, 4.6, zr + 3.4, 52, { m: "metal", tone: "hi", crease: "mid" }) + L([0, 1, 2, 3].map((i) => ring(RX, 37, 4.6, zr + 7 + i * 2.4)).join(""), { tone: "faint" })));
  // the head, with its two meshed gears on the front face
  const gear = (c, r, n) => { const pts = range(n * 4).map((i) => { const a = (i / (n * 4)) * 2 * Math.PI, q = i % 4 < 2 ? r : r - 1.5; return [c[0] + q * Math.cos(a), c[1], c[2] + q * Math.sin(a)]; }); return fill("gear", ringP(pts)) + L(ringP(pts), { tone: "hi" }) + L(ringP(disc(c, r * 0.62, "y")), { tone: "mid" }) + fill("deep", ringP(disc(c, 1.5, "y"))) + L(range(5).map((i) => { const a = i * 1.2566; return seg([c[0] + 2 * Math.cos(a), c[1], c[2] + 2 * Math.sin(a)], [c[0] + r * 0.6 * Math.cos(a), c[1], c[2] + r * 0.6 * Math.sin(a)]); }).join(""), { tone: "mid" }); };
  put([98, 21, 52, 122, 50, 68], card("hash-function", box(98, 21, 52, 122, 48, 68, { m: "steel", tone: "hi", crease: "mid", inner: L(onZ(68, 101, 119, 24, 45), { tone: "lo" }) }) + gear([105.6, 48.4, 60], 6.6, 12) + gear([116, 48.4, 59.4], 4.6, 8)));
  put([104, 30, 68, 116, 44, 78], card("hash-function", cyl(RX, 37, 3, 68, 73, { m: "metal", tone: "hi" }) + cyl(RX, 37, 6.6, 73, 76, { m: "bright", tone: "hi", crease: "hi" }) + L(ring(RX, 37, 4.4, 76), { tone: "lo" })));
}
// ---------- the strip: 32 cells, one per byte of the measurement ----------
const TX = [102, 118], TS = 56;
const CY = [90, 112], CZ = B + 21, N = 8;
const strip = () => card("measurement", fill("strip", poly([[TX[0], 50, RZ - 1.4], [TX[1], 50, RZ - 1.4], [TX[1], TS, B + 0.6], [TX[0], TS, B + 0.6]], true)) + fill("strip", onZ(B + 0.6, ...TX, TS, CY[0])) + L(poly([[TX[0], CY[0], B + 0.6], [TX[0], TS, B + 0.6], [TX[0], 50, RZ - 1.4], [TX[1], 50, RZ - 1.4], [TX[1], TS, B + 0.6], [TX[1], CY[0], B + 0.6]]) + [60, 64, 68, 72, 76, 80].map((y) => seg([TX[0] + 1.4, y, B + 0.6], [TX[0] + 1.4, y + 1.6, B + 0.6]) + seg([TX[1] - 1.4, y, B + 0.6], [TX[1] - 1.4, y + 1.6, B + 0.6])).join(""), { tone: "hi" }));
// it climbs behind the counter and enters it through a slot in the lid
const stripTop = () => {
  const o = [fill("deep", onZ(CZ, TX[0] - 1.5, TX[1] + 1.5, 109, 110.6)), fill("strip", onZ(CZ + 0.4, ...TX, CY[0], 110))];
  for (const i of range(32)) { const c = i % 4, r = Math.floor(i / 4), x = TX[0] + 1 + c * 3.55, y = CY[0] + 0.7 + r * 2.35; o.push(`<path class="tc-cell" style="opacity:${(0.18 + (mL[i] / 255) * 0.82).toFixed(2)}" d="${onZ(CZ + 0.4, x, x + 3.1, y, y + 1.9)}"/>`); }
  o.push(L(onZ(CZ + 0.4, ...TX, CY[0], 110), { tone: "hi" }));
  return card("measurement", o.join(""));
};
// ---------- the two counters ----------
const counter = (x0, vals, tag) => {
  const w = 62, x1 = x0 + w, o = [];
  o.push(box(x0, CY[0], B, x1, CY[1], CZ, { m: "steel", tone: "hi", crease: "hi", r: 1, bevel: 0.6 }));
  o.push(L(onZ(CZ, x0 + 4, x1 - 4, CY[0] + 4, CY[1] - 4), { tone: "lo" }), dots([[x0 + 6, CY[0] + 6, CZ], [x1 - 6, CY[0] + 6, CZ], [x0 + 6, CY[1] - 6, CZ], [x1 - 6, CY[1] - 6, CZ]], 1.3, "mid"));
  const Y = CY[1], a = x0 + 4, s = 6.75, z0 = B + 4, z1 = B + 17;
  o.push(fill("deep", onY(Y, a - 1, a + N * s + 1, z0 - 1, z1 + 1)));
  for (const i of range(N)) {
    const l = a + i * s + 0.4, r = l + s - 0.8, m = (z0 + z1) / 2;
    o.push(fill("w1", onY(Y, l, r, z0, m - 4)), fill("w3", onY(Y, l, r, m - 4, m + 4)), fill("w2", onY(Y, l, r, m + 4, z1)), L(onY(Y, l, r, z0, z1), { tone: "mid" }));
  }
  const face = (v) => `<path class="tc-digit" d="${[...v].map((c, i) => digit(poly, c, (u, q) => [a + i * s + 1.7 + u * 0.84, Y, B + 14.2 - q * 1.24])).join("")}"/>`;
  o.push(Object.entries(vals).map(([n, v], i, l) => `<g data-reg="${tag}" data-val="${n}"${i < l.length - 1 ? ' style="display:none"' : ""}>${face(v)}</g>`).join(""));
  put([x0, CY[0], B, x1, CY[1], CZ], card("pcr", o.join("")));
  // the ratchet on its side: slanted teeth, and the pawl that forbids the way back
  const c = [x1 + 3, 101, B + 10], n = 14, R = 9;
  const teeth = range(n).flatMap((i) => { const a0 = (i / n) * 2 * Math.PI, a1 = ((i + 0.92) / n) * 2 * Math.PI; return [[c[0], c[1] + (R - 2.6) * Math.cos(a0), c[2] + (R - 2.6) * Math.sin(a0)], [c[0], c[1] + R * Math.cos(a1), c[2] + R * Math.sin(a1)]]; });
  const back = teeth.map(([x, y, z]) => [x - 2.4, y, z]);
  const g = [fill("w1", ringP(back)), L(ringP(back), { tone: "mid" }), box(x1, 99, B + 8, x1 + 1, 103, B + 12, { m: "metal", tone: "mid" }), fill("gear", ringP(teeth)), L(ringP(teeth), { tone: "hi" }), fill("deep", ringP(disc(c, 2.2, "x"))), L(ringP(disc(c, 5, "x")) + ringP(disc(c, 2.2, "x")), { tone: "mid" })];
  const px = c[0] + 0.6;
  g.push(fill("hi", ringP([[px, 90.5, B + 21.5], [px, 93, B + 23.5], [px, 100, B + 19.6], [px, 101.4, B + 17.4], [px, 98.6, B + 17.6]])), L(ringP([[px, 90.5, B + 21.5], [px, 93, B + 23.5], [px, 100, B + 19.6], [px, 101.4, B + 17.4], [px, 98.6, B + 17.6]]), { tone: "hi" }), fill("deep", ringP(disc([px, 92.6, B + 22], 0.9, "x", 14))));
  put([x1, CY[0], B, x1 + 4, CY[1], B + 24], card("extend", g.join("")));
};
counter(12, { 0: "00000000", 1: head(R7) }, "7");
counter(84, { 0: "00000000", 1: head(R1), 2: head(R2) }, "4");
// the 24 registers of the chip, as a row of small dials: 4 and 7 stand taller
for (const i of range(24)) {
  const x = 12 + i * 6, y = 120.5, h = i === 4 || i === 7 ? 5 : 1.8;
  put([x - 2.3, y - 2.3, B, x + 2.3, y + 2.3, B + h], card("pcr", cyl(x, y, 2.3, B, B + h, { m: h > 2 ? "bright" : "metal", tone: "hi", crease: h > 2 ? "hi" : "mid", steps: 16 }) + L(seg([x, y, B + h], [x + 1.2, y + 1.2, B + h]), { tone: "lo" })));
}
// ---------- the printer and its paper: the log ----------
{
  const x0 = 162, x1 = 194, y0 = 62, y1 = 78, o = [];
  o.push(box(x0, y0, B, x1, y1, B + 13, { m: "steel", tone: "hi", crease: "mid", r: 1, bevel: 0.6, inner: "" }));
  o.push(fill("deep", onZ(B + 13, x0 + 3, x1 - 3, y0 + 3, y0 + 12)));
  const roll = [x0 + 5, x1 - 5], c = [0, y0 + 7.5, B + 14.6], r = 5.4;
  const e = (x) => disc([x, c[1], c[2]], r, "x", 32);
  const hull = (() => { const pts = [...e(roll[0]), ...e(roll[1])].map(at).sort((a, b) => a[0] - b[0] || a[1] - b[1]), cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]); const h = (l) => { const q = []; for (const p of l) { while (q.length > 1 && cr(q[q.length - 2], q[q.length - 1], p) <= 0) q.pop(); q.push(p); } return q.slice(0, -1); }; return k.pathOf([...h(pts), ...h(pts.reverse())], true); })();
  o.push(fill("paper", hull), L(hull, { tone: "hi" }), fill("strip", ringP(e(roll[1]))), L(ringP(e(roll[1])) + ringP(disc([roll[1], c[1], c[2]], 3.4, "x")) + ringP(disc([roll[1], c[1], c[2]], 1.8, "x", 20)), { tone: "mid" }));
  o.push(fill("deep", onY(y1, x0 + 4, x1 - 4, B + 4, B + 6.4)));
  put([x0, y0, B, x1, y1, B + 20], card("event-log", o.join("")));
  // the sheet: rows of the log, each with a number, a mark and a line of text
  const s = [fill("paper", poly([[x0 + 5, y1, B + 5], [x1 - 5, y1, B + 5], [x1 - 5, y1 + 6, B + 0.8], [x0 + 5, y1 + 6, B + 0.8]], true)), fill("paper", onZ(B + 0.8, x0 + 5, x1 - 5, y1 + 6, y1 + 26)), L(poly([[x0 + 5, y1, B + 5], [x0 + 5, y1 + 6, B + 0.8], [x0 + 5, y1 + 26, B + 0.8], [x1 - 5, y1 + 26, B + 0.8], [x1 - 5, y1 + 6, B + 0.8], [x1 - 5, y1, B + 5]]), { tone: "hi" })];
  s.push(`<path class="tc-ink" d="${range(8).map((i) => { const y = y1 + 8 + i * 2.2; return seg([x0 + 7, y, B + 0.8], [x0 + 9, y, B + 0.8]) + seg([x0 + 11, y, B + 0.8], [x0 + 16 + ((i * 5) % 7), y, B + 0.8]) + seg([x1 - 8.4 - ((i * 3) % 3), y, B + 0.8], [x1 - 7, y, B + 0.8]); }).join("")}"/>`);
  put([x0 + 5, y1, B, x1 - 5, y1 + 26, B + 5], card("event-log", s.join("")));
}
// ---------- the seal that signs the registers ----------
{
  const c = [178, 118];
  const o = [fill("paper", onZ(B + 0.5, 164, 196, 109, 127)), L(onZ(B + 0.5, 164, 196, 109, 127), { tone: "hi" }), `<path class="tc-ink" d="${[112, 115, 118].map((y) => seg([185, y, B + 0.5], [193, y, B + 0.5])).join("")}${poly(range(13).map((i) => [184 + i * 0.75, 123 + Math.sin(i * 1.4) * 1.5, B + 0.5]))}"/>`];
  o.push(cyl(...c, 7, B + 0.6, B + 2.4, { m: "copper", tone: "hi", crease: "hi" }), cyl(...c, 5.6, B + 2.4, B + 6.4, { m: "bright", tone: "hi", crease: "mid" }), cyl(...c, 2.6, B + 6.4, B + 14, { m: "metal", tone: "hi" }), cyl(...c, 4.4, B + 14, B + 21, { m: "steel", tone: "hi", crease: "hi" }), L(ring(...c, 2.6, B + 21), { tone: "lo" }));
  put([164, 109, B, 196, 127, B + 21], card("attestation", o.join("")));
}

const mid = [RX, 37, 52], zt = B + 0.8, reg = (x) => [x + 31, CY[1], B + 10], rat = [149, 101, B + 10];
J.write({
  file: "chain", fig: "Fig 2", title: "Mesurer avant de lancer",
  label: "Un banc de mesure. Trois piles de cartes perforées, de hauteurs différentes, avancent sur un chemin de rouleaux : la plus haute attend devant une grille à demi levée, la plus mince est sous une presse à engrenages, la troisième, surmontée d'une puce à huit pattes, est déjà passée. De la presse sort une bande de 32 cases. Elle mène à un compteur à huit roues chiffrées, muni d'une roue à rochet et d'un cliquet. À côté, un second compteur, une rangée de 24 petits cadrans, une imprimante avec son rouleau et un sceau posé sur une feuille.",
  caption: "Une image mécanique du démarrage mesuré : dans un vrai PC, tout cela est un calcul. Les trois piles sont le noyau, le chargeur et le firmware. Les compteurs montrent les huit premiers chiffres, sur 64, des registres 7 (à gauche) et 4 (à droite). Leurs valeurs sont calculées pour de vrai, avec les mots « loader » et « kernel » à la place des programmes, et « secure boot » pour le registre 7. La roue à rochet dit une chose : pas de retour en arrière.",
  body: [`<g class="nf tc">`, bench(), strip(), paint(items), gate.join(""), stripTop(), `</g>`],
  paths: {
    t06: [[RX, 37, ZL], mid, [RX, 48.4, 60], [RX, 50, RZ - 1], [RX, TS, zt], [RX, 86, zt], [RX, CY[0], CZ], [RX, 108, CZ]],
    t07: [[RX, CY[0], CZ], [RX, CY[1] - 2, CZ], [RX, CY[1], B + 10], [146, CY[1], B + 10], [rat[0], 109, B + 10], [rat[0], 101, B + 19], [rat[0], 93, B + 10]],
    t08: [[71, 59, 47], [71, 57, 20], [60, 70, B], [43, 90, B], [43, CY[0] + 4, CZ], [43, CY[1], CZ], reg(12)],
    t09: [[34, 37, ZK], [70, 37, 32], [RX, 37, ZL], mid, [RX, 50, RZ - 1], [RX, TS, zt], [RX, 86, zt], [RX, CY[1] - 2, CZ], reg(84)],
    t10: [[176, 78, B + 5], [176, 84, zt], [176, 103, zt], [178, 118, B + 21], [185, 123, zt], [150, 121, B], reg(84)],
  },
  readouts: { t06: "SHA-256 → 32 octets", t07: "00000000 → 56071EC6", t08: "registre 7 étendu", t09: "56071EC6 → F42349F6", t10: "le journal explique 24 registres" },
  holds: { t07: 1.4, t09: 1.6 },
  anchors: {
    measurement: [RX, 98, CZ], "hash-function": [RX, 37, 76], pcr: [56, CY[0] + 12, CZ], extend: [150, 101, B + 14], "secure-boot": [71, 37, 56], "boot-loader": [121, 45, ZL], "kernel-image": [34, 37, ZK],
    "event-log": [178, 96, zt], attestation: [178, 118, B + 21],
  },
  extraLive: `
const show = (reg, val) => svg.querySelectorAll('[data-reg="' + reg + '"]').forEach((g) => { g.style.display = g.dataset.val === String(val) ? "" : "none"; });
function phaseShow(i) { show(4, [0, 1, 1, 2, 2][i] ?? 2); show(7, i >= 2 ? 1 : 0); }`,
  en: {
    title: "Measure first, then run",
    label: "A measuring bench. Three stacks of punched cards of different heights move along a roller track: the tallest waits before a half-raised gate, the thinnest is under a geared press, the third, topped by an eight-legged chip, has gone through. A strip of 32 cells comes out of the press. It leads to a counter with eight digit wheels, fitted with a ratchet wheel and a pawl. Beside it stand a second counter, a row of 24 small dials, a printer with its roll and a seal resting on a sheet.",
    caption: "A mechanical picture of measured boot: in a real PC all of this is computation. The three stacks are the kernel, the boot loader and the firmware. The counters show the first eight digits, out of 64, of registers 7 (left) and 4 (right). Their values are really computed, with the words \"loader\" and \"kernel\" standing in for the programs, and \"secure boot\" for register 7. The ratchet says one thing: no going back.",
    readouts: { t06: "SHA-256 → 32 bytes", t07: "00000000 → 56071EC6", t08: "register 7 extended", t09: "56071EC6 → F42349F6", t10: "the log explains 24 registers" },
  },
  extraCss: CSS.replace("</style>", `
.tc .m-base{--t:var(--anatomy-shade-3)}.tc .m-steel{--t:color-mix(in srgb,var(--anatomy-top),var(--anatomy-faint) 45%)}
.tc .m-card{--t:color-mix(in srgb,var(--anatomy-lo),var(--anatomy-mid) 40%)}
.tc .f-gear{fill:color-mix(in srgb,var(--anatomy-faint),#d9b56c 40%)}
.tc .f-shield{fill:color-mix(in srgb,var(--anatomy-faint),var(--anatomy-lo) 50%)}
.tc .f-strip{fill:var(--anatomy-shade-1)}.tc .f-paper{fill:color-mix(in srgb,var(--anatomy-lo),var(--anatomy-mid) 45%)}
.tc .f-w1{fill:var(--anatomy-shade-2)}.tc .f-w2{fill:var(--anatomy-face)}.tc .f-w3{fill:color-mix(in srgb,var(--anatomy-top),var(--anatomy-faint) 55%)}
.tc .tc-cell{fill:var(--anatomy-hi)}
.tc .tc-digit{fill:none;stroke:var(--anatomy-hi);stroke-width:1.25px;stroke-linecap:round;stroke-linejoin:round}
.tc .tc-ink{fill:none;stroke:var(--anatomy-shade-1);stroke-width:1px;stroke-linecap:round}
.tc .hwf-card[data-on] .tc-cell{fill:var(--anatomy-lit)}
.tc .hwf-card[data-on] .tc-digit{stroke:#fff}
.tc .hwf-card[data-on] .f-gear,.tc .hwf-card[data-on] .f-shield,.tc .hwf-card[data-on] .f-w3{fill:var(--anatomy-lit-top)}
.tc .hwf-card[data-on] .f-w1,.tc .hwf-card[data-on] .f-w2,.tc .hwf-card[data-on] .f-strip{fill:var(--anatomy-lit-shade)}
.tc .hwf-card[data-on] .f-paper{fill:color-mix(in srgb,var(--anatomy-lit-top),var(--anatomy-lit) 45%)}
</style>`),
});
