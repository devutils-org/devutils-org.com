// Phase « La clé sort de l'enveloppe » (t20–t25) of the security chip page, framed by ../journey.mjs.
// The object: the chip as a strongbox with its contacts at the foot. Its door stands open on the root key; on
// its side two rows of digit wheels, the expected value above, the present one below. Four tracks lead to the
// processor through a braided sheath. Behind, the drive: an envelope, two small safes, then the field of
// sectors. In front, the keypad and the printed recovery key; on the right the new kernel, still in its pile.
import { createHash } from "node:crypto";
import { journey } from "../journey.mjs";
import { kitOf, range, spread, digit, CSS } from "./parts/lib.mjs";

const W = 232, D = 168, B = 5;
const J = await journey({
  page: "tpm", phase: "unseal",
  fit: [[0, D, -3], [W, D, -3], [W, 0, -3], [0, 0, 6], [8, 62, 54]],
  azimuth: 42, elevation: 38, height: 540, pad: 10,
});
const { k, P, at, L, poly, card } = J;
const K = kitOf(J);
const { box, cyl, onX, onY, onZ, fill, seg, ring, dots, paint } = K;
const items = [];
const put = (b, svg) => items.push({ b, svg });
const both = (c, d, tone = "mid") => fill(c, d) + L(d, { tone });
const sha = (...b) => createHash("sha256").update(Buffer.concat(b)).digest();
const chain = (a, b) => sha(sha(Buffer.alloc(32), sha(Buffer.from(a))), sha(Buffer.from(b))).toString("hex").slice(0, 8).toUpperCase();
const GOOD = chain("loader", "kernel"), BAD = chain("loader", "kernem");
if (GOOD !== "F42349F6" || BAD !== "9CBB21D0") throw new Error("the digits no longer match the text");

// ---------- the bench ----------
const plan = { x: 0, y: 0, w: W, d: D, r: 6 };
const bench = () => `<path class="iso-halo" d="${k.haloOf(plan, -4, 8, P)}"/><g class="m-base">${J.S(k.slabOf(plan, -3, B + 3, P, 6, 0.8), { tone: "hi", crease: "mid" })}</g>` +
  [[7, 7], [W - 7, 7], [W - 7, D - 7], [7, D - 7]].map(([x, y]) => both("deep", ring(x, y, 2.4, B)) + L(seg([x - 1.4, y - 1.4, B], [x + 1.4, y + 1.4, B]), { tone: "mid" })).join("");

// ---------- the tracks and the sheath ----------
const VX1 = 66, CX0 = 146, TY = [105, 109, 113, 117], TM = 111, zt = B + 0.4;
const tracks = card("spi-bus", `<path class="tu-spi" d="${TY.map((y) => seg([VX1 + 4, y, zt], [CX0 - 2, y, zt])).join("")}"/>`);
const link = L(range(8).map((i) => seg([154 + i * 3, 90, zt], [154 + i * 3, 100, zt])).join(""), { tone: "mid" });
{
  const x0 = 86, x1 = 126, r = 9.5, c = [TM, B + 4.5], n = 48;
  const e = (x) => range(n).map((i) => { const a = (i / n) * 2 * Math.PI; return [x, c[0] + r * Math.cos(a), Math.max(B, c[1] + r * Math.sin(a))]; });
  const pts = [...e(x0), ...e(x1)].map(at).sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const h = (l) => { const q = []; for (const p of l) { while (q.length > 1 && cr(q[q.length - 2], q[q.length - 1], p) <= 0) q.pop(); q.push(p); } return q.slice(0, -1); };
  const hull = k.pathOf([...h(pts), ...h(pts.reverse())], true);
  // the braid: two families of helices over the visible half
  const br = [];
  for (const s of [1, -1]) for (let q = -4; q < 12; q++) {
    const line = range(13).map((i) => { const t = i / 12, a = -0.15 + t * 2.6, x = x0 + q * 5 + (s > 0 ? t : 1 - t) * 20; return [x, c[0] + r * Math.cos(a), Math.max(B, c[1] + r * Math.sin(a))]; }).filter((p) => p[0] >= x0 && p[0] <= x1);
    if (line.length > 1) br.push(poly(line));
  }
  const inner = range(n).map((i) => { const a = (i / n) * 2 * Math.PI; return [x1, c[0] + (r - 1.8) * Math.cos(a), Math.max(B, c[1] + (r - 1.8) * Math.sin(a))]; });
  put([x0, TM - r, B, x1, TM + r, B + 14], card("encrypted-session", fill("sheath", hull) + L(br.join(""), { tone: "mid" }) + L(hull, { tone: "hi" }) + both("ring", poly(e(x1), true), "hi") + both("deep", poly(inner, true)) + `<path class="tu-spi" d="${TY.map((y) => seg([x1 - 2, y, zt], [x1 + 1, y, zt])).join("")}"/>`));
}
// ---------- the strongbox: the chip ----------
{
  const x0 = 8, x1 = VX1, y0 = 66, y1 = 130, z1 = B + 42;
  const feet = [...spread(8, 13, 61).map((x) => box(x - 2, y1 - 1, B, x + 2, y1 + 4, B + 1.6, { m: "gold", tone: "hi", crease: "none" })), ...[71, 78, 85, 92, 99, ...TY, 124].map((y) => box(x1 - 1, y - 1.5, B, x1 + 4, y + 1.5, B + 1.6, { m: "gold", tone: "hi", crease: "none" }))];
  const o = [feet.join(""), box(x0, y0, B + 1, x1, y1, z1, { m: "steel", tone: "hi", crease: "hi", r: 1.6, bevel: 1 })];
  o.push(L(onZ(z1, x0 + 5, x1 - 5, y0 + 5, y1 - 5), { tone: "lo" }), both("deep", ring(x0 + 11, y1 - 11, 2, z1)));
  // the keyhole mark of figure 1 on the lid
  o.push(both("mid", ring(37, 94, 6, z1, 28), "hi"), both("mid", poly([[35, 99, z1], [39, 99, z1], [41, 111, z1], [33, 111, z1]], true), "hi"));
  put([x0, y0, B, x1 + 4, y1 + 4, z1], card("discrete-tpm", o.join("")));
  // the chamber: an opening in the right side, its thickness, and the root key on its hook
  const a = 72, b = 100, c = B + 7, d = z1 - 5, dep = 8, X = x1 + 0.05;
  const q = [fill("deep", onX(X, a, b, c, d)), both("wallA", poly([[X, a, c], [X - dep, a, c], [X - dep, a, d], [X, a, d]], true), "mid"), both("wallB", poly([[X, a, c], [X, b, c], [X - dep, b, c], [X - dep, a, c]], true), "mid")];
  const clip = `<clipPath id="tu-ch"><path d="${onX(X, a, b, c, d)}"/></clipPath>`;
  const ky = 86, kz = c + 20, kx = X - 3, R = (r) => poly(range(24).map((i) => { const t = (i / 24) * 6.2832; return [kx, ky + r * Math.cos(t), kz + r * Math.sin(t)]; }), true);
  const key = `<path class="tu-key" fill-rule="evenodd" d="${R(6)}${R(2.8)}"/><path class="tu-key" d="${onX(kx, ky - 1.3, ky + 1.3, c + 1, kz - 5.6)}${onX(kx, ky - 6, ky - 1.3, c + 1.4, c + 4)}${onX(kx, ky - 5, ky - 1.3, c + 6, c + 8.4)}"/>`;
  put([x1 + 4, a, B + 2, x1 + 4.1, b, z1], card("discrete-tpm", clip + `<g clip-path="url(#tu-ch)">${q.join("")}</g>` + L(onX(X, a, b, c, d), { tone: "hi" })) + card("storage-root-key", `<g clip-path="url(#tu-ch)">${key}</g>`));
  // the door, swung wide open: its inner face carries the bolts
  const Y = 70, dx0 = x1 + 1, dx1 = x1 + 29;
  const w = [box(dx0, Y - 4, c - 1, dx1, Y, d + 1, { m: "metal", tone: "hi", crease: "hi" }), L(onY(Y, dx0 + 3, dx1 - 3, c + 2, d - 2), { tone: "mid" })];
  for (const z of [c + 5, (c + d) / 2, d - 5]) w.push(box(dx1, Y - 3, z - 1.4, dx1 + 3.4, Y - 1, z + 1.4, { m: "bright", tone: "hi", crease: "none" }), L(seg([dx0 + 14, Y, (c + d) / 2], [dx1 - 1, Y, z]), { tone: "mid" }));
  const wh = (r) => poly(range(28).map((i) => { const t = (i / 28) * 6.2832; return [dx0 + 14, Y, (c + d) / 2].map((v, j) => v + (j === 0 ? r * Math.cos(t) : j === 2 ? r * Math.sin(t) : 0)); }), true);
  w.push(both("mid", wh(6.4), "hi"), L(wh(4.6) + wh(1.6), { tone: "mid" }));
  put([dx0, Y - 4, c - 1, dx1 + 3.4, Y, d + 1], card("discrete-tpm", w.join("")));
  // the lock with two rows of wheels
  const F = y1 + 0.05, s = 6.4, ax = 11.4;
  const row = (z0, vals, id, frame) => {
    const o = [both(frame, onY(F, ax - 1.6, ax + 8 * s + 1.4, z0 - 1.4, z0 + 13.4), "hi")];
    for (const i of range(8)) { const l = ax + i * s + 0.3, r = l + s - 0.7; o.push(fill("w1", onY(F, l, r, z0, z0 + 3)), fill("w3", onY(F, l, r, z0 + 3, z0 + 9)), fill("w2", onY(F, l, r, z0 + 9, z0 + 12)), L(onY(F, l, r, z0, z0 + 12), { tone: "mid" })); }
    for (const [n, v] of Object.entries(vals)) o.push(`<g data-row="${n}"${n === "bad" ? ' style="display:none"' : ""}><path class="tu-digit" d="${[...v].map((c, i) => digit(poly, c, (u, q) => [ax + i * s + 1.5 + u * 0.82, F, z0 + 9.8 - q * 1.26])).join("")}"/></g>`);
    return card(id, o.join(""));
  };
  put([x0, y1 + 4, B + 2, x1, y1 + 4.1, z1], row(B + 24, { ref: GOOD }, "policy", "gold") + card("policy", both("gold", onZ(z1 + 0.05, 13, 61, y1 - 5, y1 - 2.4), "lo")) + row(B + 6, { good: GOOD, bad: BAD }, "pcr", "mid") + card("policy", both("gold", poly([[59, F, B + 21], [61, F, B + 21], [61, F, B + 23], [59, F, B + 23]], true), "lo")));
}
// the 24 registers, as on the bench of figure 2: 4 and 7 stand taller
for (const i of range(24)) {
  const x = 11 + (i % 12) * 4.8, y = i < 12 ? 151 : 157, tall = i === 4 || i === 7, h = tall ? 5 : 1.8;
  put([x - 1.9, y - 1.9, B, x + 1.9, y + 1.9, B + h], card("pcr", cyl(x, y, 1.9, B, B + h, { m: tall ? "bright" : "metal", tone: "hi", crease: tall ? "hi" : "mid", steps: 14 })));
}
// ---------- the drive ----------
const HZ = 9; // top of its board
{
  const x0 = 100, x1 = 226, y0 = 14, y1 = 90;
  const o = [box(x0, y0, B, x1, y1, HZ, { m: "pcb", tone: "hi", crease: "mid", r: 1.5 })];
  o.push(both("gold", spread(22, y0 + 6, y1 - 6).map((y) => onZ(HZ, x1 - 5, x1 - 0.8, y - 1.1, y + 1.1)).join(""), "lo"));
  o.push(L(range(8).map((i) => seg([154 + i * 3, 90, HZ], [154 + i * 3, 86, HZ])).join("") + spread(7, 26, 80).map((y) => seg([136, y, HZ], [142, y, HZ])).join(""), { tone: "lo" }), L(onZ(HZ, x0 + 3, 136, y0 + 3, y1 - 3), { tone: "mid" }));
  put([x0, y0, B, x1, y1, HZ], card("encrypted-volume", o.join("")));
  // the sectors: small closed drawers, that open once the key has arrived
  const lock = [], open = [], bx = [];
  const c = 9, r = 7, sx = 8.4, sy = 10;
  for (const i of range(c)) for (const j of range(r)) {
    const x = 142 + i * sx, y = 17 + j * sy, z = HZ + 6;
    bx.push([x + y, box(x, y, HZ, x + 7, y + 8.4, z, { m: "drawer", tone: "hi", crease: "mid" })]);
    lock.push(ring(x + 3.5, y + 3.2, 1.35, z, 12) + poly([[x + 3, y + 4.2, z], [x + 4, y + 4.2, z], [x + 4.4, y + 6.8, z], [x + 2.6, y + 6.8, z]], true));
    open.push(range(4).map((q) => seg([x + 1.4 + q * 1.4, y + 1.4, z], [x + 1.4 + q * 1.4, y + 4 + ((i * 3 + j * 5 + q * 2) % 4), z])).join(""));
  }
  put([142, 17, HZ, 142 + c * sx, 17 + r * sy, HZ + 6], card("encrypted-volume", bx.sort((a, b) => a[0] - b[0]).map(([, s]) => s).join("") + `<g data-sec="lock">${fill("deep", lock.join(""))}</g><g data-sec="open" style="display:none"><path class="tu-ink" d="${open.join("")}"/></g>`));
  // the header: envelope, safe of the data key, second lock
  const ex = [105, 132], ey = [66, 85], ez = HZ + 4, mx = 118.5;
  put([ex[0], ey[0], HZ, ex[1], ey[1], ez + 1], card("sealed-blob", box(ex[0], ey[0], HZ, ex[1], ey[1], ez, { m: "paper", tone: "hi", crease: "hi" }) + L(seg([ex[0], ey[0], ez], [mx, 77, ez], [ex[1], ey[0], ez]) + seg([ex[0], ey[1], ez], [mx - 4, 75, ez]) + seg([ex[1], ey[1], ez], [mx + 4, 75, ez]), { tone: "hi" }) + cyl(mx, 76.5, 3.2, ez, ez + 1, { m: "copper", tone: "hi" })));
  const safe = (y0, y1, id, h, over) => put([106, y0, HZ, 131, y1, HZ + h], card(id, box(106, y0, HZ, 131, y1, HZ + h, { m: "metal", tone: "hi", crease: "hi", r: 1 }) + over(HZ + h)));
  const keyFlat = (x, y, z, q) => `<path class="tu-key" fill-rule="evenodd" d="${ring(x, y, 3 * q, z, 20)}${ring(x, y, 1.4 * q, z, 16)}"/><path class="tu-key" d="${onZ(z, x + 2.8 * q, x + 11 * q, y - 0.7 * q, y + 0.7 * q)}${onZ(z, x + 9.4 * q, x + 10.8 * q, y + 0.7 * q, y + 3 * q)}${onZ(z, x + 6.8 * q, x + 8.2 * q, y + 0.7 * q, y + 2.6 * q)}"/>`;
  safe(42, 61, "volume-key", 11, (z) => both("wallA", onZ(z, 109, 128, 45, 58), "mid") + keyFlat(113.6, 50.6, z, 1.05));
  safe(19, 37, "recovery-key", 11, (z) => both("mid", ring(118.5, 28, 6, z, 28), "hi") + both("deep", ring(118.5, 26.6, 1.7, z, 14) + poly([[117.8, 28, z], [119.2, 28, z], [120, 31.6, z], [117, 31.6, z]], true), "mid"));
}
// ---------- the processor ----------
{
  const [x0, y0, x1, y1] = [CX0, 98, 184, 136];
  put([x0, y0, B, x1, y1, B + 9], box(x0, y0, B, x1, y1, B + 3, { m: "sub", tone: "hi", crease: "mid", r: 1 }) + dots([...spread(9, x0 + 3, x1 - 3).flatMap((x) => [[x, y1 - 1.8, B + 3]]), ...spread(9, y0 + 3, y1 - 3).map((y) => [x1 - 1.8, y, B + 3])], 0.9, "gold") + box(x0 + 5, y0 + 5, B + 3, x1 - 5, y1 - 5, B + 9, { m: "bright", tone: "hi", crease: "hi", r: 1.5, bevel: 0.8, inner: L(seg([x0 + 11, y0 + 12, B + 9], [x0 + 11, y0 + 25, B + 9]) + seg([x0 + 14.5, y0 + 12, B + 9], [x0 + 14.5, y0 + 20, B + 9]), { tone: "lo" }) }));
}
// ---------- the new kernel, in its pile of cards ----------
{
  const [x0, y0, x1, y1] = [198, 108, 222, 129], z1 = B + 24;
  const o = [box(x0, y0, B, x1, y1, z1, { m: "card", tone: "hi", crease: "hi" }), L(spread(13, B, z1).slice(1, -1).map((z) => seg([x0, y1, z], [x1, y1, z], [x1, y0, z])).join(""), { tone: "lo" })];
  // one card in the pile has changed
  o.push(both("copper", onY(y1, x0, x1, B + 12, B + 14) + onX(x1, y0, y1, B + 12, B + 14), "mid"));
  const c = [210, 118.5], arc = (a, b, r) => range(17).map((i) => { const t = a + ((b - a) * i) / 16; return [c[0] + r * Math.cos(t), c[1] + r * Math.sin(t), z1]; });
  for (const s of [0, Math.PI]) { const e = s + 2.45; o.push(fill("deep", poly([...arc(s + 0.2, e, 7), ...arc(s + 0.2, e, 4.8).reverse()], true)), fill("deep", poly([[c[0] + 9 * Math.cos(e), c[1] + 9 * Math.sin(e), z1], [c[0] + 2.8 * Math.cos(e), c[1] + 2.8 * Math.sin(e), z1], [c[0] + 6.4 * Math.cos(e + 0.62), c[1] + 6.4 * Math.sin(e + 0.62), z1]], true))); }
  put([x0, y0, B, x1, y1, z1], card("boot-update", o.join("")));
}
// ---------- the keypad, and the printed recovery key ----------
{
  const [x0, y0, x1, y1] = [82, 134, 118, 159], z = B + 5;
  const o = [box(x0, y0, B, x1, y1, z, { m: "steel", tone: "hi", crease: "hi", r: 2, bevel: 0.8 }), both("deep", onZ(z, x0 + 3, x0 + 9, y0 + 3, y1 - 3)), dots(spread(6, y0 + 5.4, y1 - 5.4).map((y) => [x0 + 6, y, z]), 1.5, "dot")];
  for (const i of range(4)) for (const j of range(3)) { const x = x0 + 11.4 + i * 5.8, y = y0 + 3 + j * 6.6; o.push(box(x, y, z, x + 4.6, y + 5.4, z + 2, { m: "bright", tone: "hi", crease: "mid", r: 0.8 })); }
  put([x0, y0, B, x1, y1, z + 2], card("startup-pin", o.join("")));
  const zp = B + 0.6;
  put([130, 149, B, 184, 162, zp], card("recovery-key", both("paper", onZ(zp, 130, 184, 149, 162), "hi") + `<path class="tu-ink" d="${range(2).flatMap((r) => range(4).map((g) => range(6).map((i) => seg([133 + g * 12.6 + i * 1.7, 151.4 + r * 5, zp], [133 + g * 12.6 + i * 1.7, 154.6 + r * 5, zp])).join(""))).join("")}"/>`));
}

const env = [118.5, 76.5, HZ + 5], cpu = [165, 117, B + 9], hook = [VX1, 86, B + 27], exit = [VX1 + 4, TM, zt], safe = [118.5, 51, HZ + 11];
const toCpu = [[118.5, 88, HZ], [150, 88, HZ], [164, 92, zt], cpu], bus = [[CX0 - 2, TM, zt], [126, TM, B + 9], [86, TM, B + 14], exit];
J.write({
  file: "unseal", fig: "Fig 5", title: "La clé sort de l'enveloppe",
  label: "La puce TPM en coffre-fort, posée sur ses contacts dorés. Sa porte ouverte laisse voir une clé suspendue ; sur son flanc, deux rangées de huit roues chiffrées. Quatre pistes en sortent, passent dans une gaine tressée et rejoignent le processeur. Derrière, le disque porte une enveloppe cachetée, deux petits coffres et des dizaines de tiroirs à serrure. Devant, 24 petits plots, un clavier à douze touches et une feuille imprimée. À droite, une pile de cartes marquée de deux flèches en rond.",
  caption: "Une image du descellement. La puce est montrée en coffre, agrandie par rapport au disque ; le chipset, par où passe le lien SPI, n'est pas dessiné. Rangée du haut : la valeur attendue, fixée le jour du scellement. Rangée du bas : la valeur actuelle du registre 4 ; la vraie comparaison porte sur une empreinte qui résume aussi le registre 7. À la dernière étape, une seule lettre du mot « kernel » a changé, et les huit chiffres avec elle.",
  body: [`<g class="nf tu">`, bench(), tracks, link, paint(items), `</g>`],
  paths: {
    t20: [env, ...toCpu, ...bus, [VX1, 104, B + 10], hook],
    t21: [[14, 130, B + 30], [60, 130, B + 30], [60, 130, B + 22], [60, 130, B + 12], [14, 130, B + 12]],
    t22: [hook, [VX1, 104, B + 10], ...[...bus].reverse(), cpu],
    t23: [[88, 156, B + 5], [88, 138, B + 5], [96, 140, B + 7], [80, 138, B], [68, 135, B], [60, 130, B + 22], [36, 130, B + 30]],
    t24: [cpu, [164, 92, zt], [150, 88, HZ], [118.5, 64, HZ], safe, [136, 51, HZ], [146, 51, HZ + 6], [212, 51, HZ + 6], [212, 81, HZ + 6], [146, 81, HZ + 6]],
    t25: [[210, 118.5, B + 24], [190, 118, B], cpu, ...bus, [VX1, 130, B + 12], [14, 130, B + 12]],
  },
  readouts: { t20: "enveloppe → puce", t21: "F42349F6 = F42349F6", t22: "32 octets, chiffrés en route", t23: "32 erreurs → blocage", t24: "le disque s'ouvre", t25: "9CBB21D0 ≠ F42349F6" },
  holds: { t21: 1.4, t25: 1.6 },
  anchors: {
    "sealed-blob": env, "storage-root-key": hook, "encrypted-volume": [186, 40, HZ + 6], policy: [30, 124, B + 42], pcr: [59, 157, B + 1.8], "encrypted-session": [104, TM, B + 14], "spi-bus": [138, TM, zt], "discrete-tpm": [37, 80, B + 42],
    "startup-pin": [104, 147, B + 7], "volume-key": safe, "boot-update": [210, 118.5, B + 24], "recovery-key": [160, 156, B + 0.6],
  },
  extraLive: `
function phaseShow(i) {
  const set = (q, on) => svg.querySelectorAll(q).forEach((g) => { g.style.display = on ? "" : "none"; });
  set('[data-row="good"]', i !== 5); set('[data-row="bad"]', i === 5);
  set('[data-sec="lock"]', i !== 4); set('[data-sec="open"]', i === 4);
}`,
  en: {
    title: "The key leaves its envelope",
    label: "The TPM chip as a strongbox, standing on its gold contacts. Its open door shows a hanging key; on its side are two rows of eight digit wheels. Four tracks leave it, run through a braided sheath and reach the processor. Behind, the drive carries a sealed envelope, two small safes and dozens of drawers with locks. In front, 24 small studs, a twelve-key keypad and a printed sheet. On the right, a pile of cards marked with two circling arrows.",
    caption: "A picture of unsealing. The chip is shown as a safe, enlarged relative to the drive; the chipset, which the SPI link goes through, is not drawn. Upper row: the expected value, set on the day of sealing. Lower row: the present value of register 4; the real comparison uses one fingerprint that also covers register 7. At the last step a single letter of the word \"kernel\" has changed, and all eight digits with it.",
    readouts: { t20: "envelope → chip", t21: "F42349F6 = F42349F6", t22: "32 bytes, encrypted en route", t23: "32 errors → lockout", t24: "the drive opens", t25: "9CBB21D0 ≠ F42349F6" },
  },
  extraCss: CSS.replace("</style>", `
.tu .m-base{--t:var(--anatomy-shade-3)}.tu .m-steel{--t:color-mix(in srgb,var(--anatomy-top),var(--anatomy-faint) 45%)}
.tu .m-card,.tu .m-paper{--t:color-mix(in srgb,var(--anatomy-lo),var(--anatomy-mid) 40%)}.tu .m-drawer{--t:color-mix(in srgb,var(--anatomy-faint),#6c84b8 30%)}
.tu .f-paper{fill:color-mix(in srgb,var(--anatomy-lo),var(--anatomy-mid) 45%)}
.tu .f-wallA{fill:var(--anatomy-shade-2)}.tu .f-wallB{fill:var(--anatomy-top)}
.tu .f-sheath{fill:color-mix(in srgb,var(--anatomy-faint),#5fa58c 38%)}.tu .f-ring{fill:color-mix(in srgb,var(--anatomy-lo),#5fa58c 38%)}
.tu .f-w1{fill:var(--anatomy-shade-2)}.tu .f-w2{fill:var(--anatomy-face)}.tu .f-w3{fill:var(--anatomy-shade-3)}
.tu .tu-key{fill:color-mix(in srgb,var(--anatomy-mid),#e0b860 65%);stroke:var(--anatomy-shade-0);stroke-width:.5px}
.tu .tu-spi{fill:none;stroke:color-mix(in srgb,var(--anatomy-mid),#d9a06c 45%);stroke-width:3px}
.tu .tu-digit{fill:none;stroke:var(--anatomy-hi);stroke-width:1.25px;stroke-linecap:round;stroke-linejoin:round}
.tu .tu-ink{fill:none;stroke:var(--anatomy-shade-1);stroke-width:1px;stroke-linecap:round}
.tu .hwf-card[data-on] .tu-digit{stroke:#fff}.tu .hwf-card[data-on] .tu-spi{stroke:var(--anatomy-lit)}
.tu .hwf-card[data-on] .tu-key{fill:#fff}
.tu .hwf-card[data-on] .f-w1,.tu .hwf-card[data-on] .f-w2,.tu .hwf-card[data-on] .f-w3,.tu .hwf-card[data-on] .f-wallA,.tu .hwf-card[data-on] .f-wallB{fill:var(--anatomy-lit-shade)}
.tu .hwf-card[data-on] .f-sheath{fill:var(--anatomy-lit-top)}
.tu .hwf-card[data-on] .f-paper,.tu .hwf-card[data-on] .f-ring{fill:color-mix(in srgb,var(--anatomy-lit-top),var(--anatomy-lit) 45%)}
</style>`),
});
