// Phase « Le programme, de l'USB à la flash » (u06–u10) of the Arduino Uno R3 journey.
// The object: the piece of the board the program crosses, enlarged and drawn closer together: the USB
// cable and its socket, the bridge with its two LEDs, the reset capacitor, the solder jumper and the
// button, the LED L, and the ATmega328P with its lid ground away. On the die: the 256 pages of the flash,
// the last four belonging to the bootloader, the serial block, the fuses, and a 128-byte buffer in SRAM.
import { journey, LANG } from "../journey.mjs";
import { tools, CSS } from "./parts/tools.mjs";

const J = await journey({ page: "uno", phase: "program", fit: [[-40, 22, 6], [-28, 7.6, 24], [176, 14, 0], [176, 78, 0], [2, 84, -2], [4, 0, 22]], azimuth: 60, elevation: 52, width: 760, height: 500, pad: 14 });
const { k, P, at, S, L, D, card } = J;
const T = tools(J);
const { range, wrap, box, slab, prism, cyl, top, outline, ringAt, fill, hole, label, tube, curve, put, putPlan, ordered, smd, chip, led, opened, bond, tile } = T;

const Z = 3;
const EDGE = [[4, 0], [172, 0], [176, 4], [172, 22], [176, 40], [171, 60], [176, 82], [120, 85], [70, 82], [8, 85], [4, 81]];
const DIP = box(66, 34, 104, 40, 0.6), DZ = Z + 4;
const o = opened(DIP, DZ, { base: 5, wall: 2.4, rim: 7, drop: 4 });
const DIE = box(80, 44.6, 76, 18.8, 0.2), dz = o.zf, zt = dz + 1.4;
const FL = { x: 82, y: 46.4, w: 44.8, d: 15.2 }, CW = FL.w / 32, CD = FL.d / 8; // 32 × 8 pages
const page = (i) => [FL.x + (i % 32) * CW, FL.y + Math.floor(i / 32) * CD];
const BUF = { x: 129.5, y: 46.4, w: 11.2, d: 7.2 }, UART = box(144, 46.4, 10, 7.2, 0.1), FUSE = { x: 129.5, y: 56.6, w: 11.2, d: 5 };
const BRIDGE = box(36, 12, 14, 14, 0.4);
const LEG = (n) => [o.xOf(n), n <= 14 ? DIP.y - 2.4 : DIP.y + DIP.d + 2.4];

const RXD = [[51, 17], [58, 17], [64, 21], [LEG(2)[0] - 5, 21], [LEG(2)[0], 25], [LEG(2)[0], LEG(2)[1]]];
const TXD = [[51, 21], [56, 21], [60, 24], [LEG(3)[0] - 4, 24], [LEG(3)[0], 27], [LEG(3)[0], LEG(3)[1]]];
const DTR = [[42, 27], [42, 38], [42, 41]], DTR2 = [[42, 47], [42, 50.5]], RST = [[42, 56], [42, 60], [30, 60]], RST2 = [[42, 58], [60, 58], [60, 30], [64, 27.4], [LEG(1)[0] - 13, 27.4], [LEG(1)[0] - 9, 17.8], [LEG(1)[0] - 2, 17.8], [LEG(1)[0], 20], [LEG(1)[0], LEG(1)[1]]];
const PB5 = [[LEG(19)[0], LEG(19)[1]], [LEG(19)[0], 80], [58, 80], [54, 76]];
const trace = (ids, pts, n = 1) => card(ids, L(range(n, (i) => top(pts.map(([x, y]) => [x, y + i * 0.9]), Z)).join(""), { tone: "mid", className: "uno-trace" }));

function pcb() {
  const out = [`<path class="iso-halo" d="${k.haloOf(box(4, 2, 170, 80, 2), -3, 3, P)}"/>`, wrap("uno-pcb", prism(EDGE, 0, Z, "hi", "lo"))];
  const t = [];
  for (let i = 0; i < 9; i++) { const x = LEG(5 + i)[0]; t.push(top([[x, LEG(5)[1]], [x, 29 - (i % 2)], [x + 4, 8 + (i % 3)], [x + 4, 0.4]], Z)); }
  for (let i = 0; i < 8; i++) { const x = LEG(20 + i)[0]; t.push(top([[x, LEG(20)[1]], [x, 80], [x + 2, 82]], Z)); }
  t.push(top([[24, 16], [30, 16], [31, 17], [35, 17]], Z), top([[24, 20], [30, 20], [31, 21], [35, 21]], Z));
  out.push(L(t.join(""), { tone: "faint" }));
  const v = [];
  for (let i = 0; i < 24; i++) v.push([70 + (i % 12) * 7.6, 5 + Math.floor(i / 12) * 5]);
  out.push(D(v.map(([x, y]) => at([x, y, Z])), { size: 0.6, tone: "mid" }));
  out.push(label(66, 14, Z, "RX", { size: 3, tone: "hi" }), label(66, 9, Z, "TX", { size: 3, tone: "hi" }), label(45, 77, Z, "L", { size: 3.6, tone: "hi", anchor: "end" }), label(22, 78, Z, "RESET", { size: 3, tone: "mid" }));
  return out.join("");
}

// ---------- the parts around ----------
const USB = box(-6, 7, 28, 22, 0.6), UZ = Z + 20;
const CORD = curve([[-27, 18, 12], [-32, 18, 11], [-38, 20, 8], [-44, 25, 4], [-52, 33, 0]]);
const cable = () => card("usb-socket", tube([...CORD].reverse(), 3.8, { tone: "hi" }) + wrap("uno-black", slab(box(-28, 7.6, 22, 20.8, 2.4), Z, 19, "hi", { steps: 5, bevel: 1, crease: "lo" })) + L(range(5, (i) => top([[-24 + i * 2.6, 11.4], [-24 + i * 2.6, 24.6]], Z + 19)).join(""), { tone: "mid" }));
function usb() {
  const s = [wrap("uno-bright", slab(USB, Z, 20, "hi", { crease: "mid" })), L(range(3, (i) => top([[-1 + i * 2.6, 7], [-1 + i * 2.6, 29]], UZ)).join(""), { tone: "lo" })];
  for (const y of [11.6, 21]) s.push(hole(outline(box(9, y, 8.4, 3, 0.3), UZ)), L(outline(box(9, y, 8.4, 3, 0.3), UZ), { tone: "mid" }));
  s.push(hole(T.faceY(29, 6, 9, 14, 17)), L(T.faceY(29, 6, 9, 14, 17), { tone: "mid" }));
  put([-6, 22, 7, 29, Z, UZ], card("usb-socket", s.join("")));
}
function parts() {
  chip(BRIDGE, Z, 2.4, { nx: 8, ny: 8, ids: "usb-bridge", reach: 1, lw: 0.8, text: "16U2", size: 3.6 });
  led(62, 13, Z, { along: "x", s: 2.2, ids: "usb-bridge", part: "rx" }); led(62, 7.6, Z, { along: "x", s: 2.2, ids: "usb-bridge", part: "tx" });
  smd(42, 44, Z, { along: "y", l: 6, w: 3.4, h: 2.4, ids: "auto-reset", cls: "uno-metal" }); // C5
  smd(50, 44, Z, { along: "y", l: 6, w: 3, h: 1.8, ids: "auto-reset" }); // 10 kΩ
  put([39.6, 44.4, 50.8, 55.8, Z, Z + 0.5], card("auto-reset", wrap("uno-metal", slab(box(39.8, 51, 4.4, 2, 0.2), Z, 0.4, "hi", { crease: "none" }) + slab(box(39.8, 53.6, 4.4, 2, 0.2), Z, 0.4, "hi", { crease: "none" }) + slab(box(41.2, 52.6, 1.6, 1.4, 0), Z, 0.4, "mid", { crease: "none" }))));
  const [bx, by] = [23, 62];
  put([bx - 9, bx + 9, by - 7, by + 7, Z, Z + 9], card("reset-button", fill("uno-lead", [-4.6, 4.6].map((d) => outline(box(bx - 9, by + d - 0.9, 18, 1.8, 0), Z + 0.1)).join("")) + wrap("uno-metal", slab(box(bx - 6.6, by - 6.6, 13.2, 13.2, 0.6), Z, 6.4, "hi", { crease: "mid" })) + L(k.corners(box(bx - 6.6, by - 6.6, 13.2, 13.2), 1.8).map(([x, y]) => ringAt(x, y, 0.8, Z + 6.4, 12)).join(""), { tone: "lo" }) + `<g data-part="button">${wrap("uno-black", cyl(bx, by, 3.7, Z + 6.4, 2.6, "hi", { crease: "mid" }))}</g>`));
  led(51, 76, Z, { along: "x", s: 2.4, ids: "led-l", part: "l" });
  for (const [x, y, a] of [[30, 34, "x"], [30, 38.4, "x"], [28, 7, "y"], [56, 32, "y"], [12, 38, "x"], [12, 43, "x"], [12, 48, "x"]]) smd(x, y, Z, { along: a, l: 4, w: 2.2, h: 1.5 });
  smd(54, 66, Z, { along: "y", l: 5, w: 2.6, h: 1.6, ids: "led-l" });
}

// ---------- the opened chip ----------
function die() {
  const s = [wrap("uno-die", slab(DIE, dz, 1.4, "hi", { crease: "mid" }))];
  // bond wires, all 28
  const pads = range(28, (i) => { const n = i + 1, [x, y] = o.inner(n), px = Math.min(DIE.x + DIE.w - 1.2, Math.max(DIE.x + 1.2, DIE.x + DIE.w / 2 + (x - (DIP.x + DIP.w / 2)) * 0.84)); return [n, [px, n <= 14 ? DIE.y + 0.7 : DIE.y + DIE.d - 0.7, zt], [x, y, dz + 0.2]]; });
  s.unshift(fill("uno-lead", pads.map(([n, , [x, y]]) => outline(box(x - 1.6, y - 1.2, 3.2, 2.4, 0), dz + 0.1)).join("")));
  const flash = [], boot = [];
  for (let i = 0; i < 256; i++) { const [x, y] = page(i); (i > 251 ? boot : flash).push(tile(x + 0.1, y + 0.14, CW - 0.2, CD - 0.28, zt, "uno-tile", ` data-page="${i}"`)); }
  s.push(card("flash", flash.join(""))); s.push(card("bootloader", boot.join("") + L(outline(box(page(252)[0] - 0.1, page(252)[1], CW * 4 + 0.2, CD, 0), zt), { tone: "hi" })));
  s.push(card("vectors", `<path class="iso-line iso-edge uno-mark" d="${outline(box(page(0)[0], page(0)[1], CW, CD, 0), zt)}"/>`));
  s.push(card("sram", range(128, (i) => tile(BUF.x + (i % 16) * 0.7, BUF.y + Math.floor(i / 16) * 0.9, 0.58, 0.76, zt, "uno-tile", ` data-byte="${i}"`)).join("")));
  s.push(card("usart", wrap("uno-block", slab(UART, zt, 0.4, "mid")) + label(UART.x + 5, UART.y + 4.6, zt + 0.4, "USART", { size: 2.1, anchor: "middle", tone: "hi" })));
  // the fuses: three bytes and the lock bits, a dark tile is an active bit (0)
  const bits = [0xff, 0xde, 0xfd, 0xcf].flatMap((b) => range(8, (i) => (b >> (7 - i)) & 1));
  s.push(card("fuses", bits.map((b, i) => tile(FUSE.x + (i % 8) * 1.4, FUSE.y + Math.floor(i / 8) * 1.25, 1.2, 1, zt, b ? "uno-tile uno-one" : "uno-tile")).join("")));
  s.push(L(pads.map(([n, a, b]) => ([1, 2, 3, 19].includes(n) ? "" : bond(a, b, 2.4))).join(""), { tone: "mid" }));
  const w = (n, ids) => { const [, a, b] = pads[n - 1]; return card(ids, `<path class="uno-bond" d="${bond(a, b, 2.4)}"/>`); };
  s.push(w(1, "auto-reset"), w(2, "usart usb-bridge"), w(3, "usart usb-bridge"), w(19, "led-l"));
  return s.join("");
}
usb(); parts();
putPlan(box(DIP.x, DIP.y - 3, DIP.w, DIP.d + 6), Z, o.zt, card("atmega328p", o.back) + die() + card("atmega328p", o.front) + label(118, DIP.y + DIP.d - 2, o.zt, "ATMEGA328P-PU", { size: 3.4, anchor: "middle", tone: "mid" }));

const w = (pts, z = Z) => pts.map(([x, y]) => [x, y, z]);
const fl = (i) => { const [x, y] = page(i); return [x + CW / 2, y + CD / 2, zt]; };
const U = [UART.x + 5, UART.y + 3.4, zt + 0.4], B = [BUF.x + 5.6, BUF.y + 3.6, zt], X = fl(253), F = [FUSE.x + 5, FUSE.y + 2.5, zt];
const up = (n) => [[LEG(n)[0], LEG(n)[1], o.zf - 0.6], [o.inner(n)[0], o.inner(n)[1], dz + 1]];
const en = LANG === "en";
J.write({
  file: "program", fig: "Fig 2",
  title: "Le programme, de l’USB à la flash",
  label: "Le morceau de carte que traverse le programme, agrandi. À gauche, le câble et la prise USB, puis la petite puce carrée du pont avec ses LED RX et TX, le condensateur et le bouton de reset, et la LED L. À droite, la puce ATmega328P au couvercle ôté : sur le silicium, une grille de 256 pages de flash dont les quatre dernières sont au bootloader, un bloc de liaison série, les fuses et un tampon de 128 octets en SRAM. Des fils fins relient le silicium aux pattes.",
  caption: "Les pièces sont agrandies et rapprochées ; le silicium est dessiné bien plus grand qu’en vrai, et ses blocs sont placés pour la lecture. Chaque case de la flash est une page de 128 octets : il y en a 256, et le bootloader occupe les quatre dernières.",
  body: [cable(), pcb(), trace("usb-bridge usart", RXD), trace("usb-bridge usart", TXD), trace("auto-reset", DTR), trace("auto-reset", DTR2), trace("auto-reset reset-button", RST), trace("auto-reset reset-button", RST2), trace("led-l", PB5), ordered()],
  paths: {
    u06: [...[...CORD].reverse(), [-16, 18, Z + 19], [-6, 18, UZ], [20, 18, UZ], [22, 18, Z], [36, 18, Z + 2.4], [49, 18, Z + 2.4], ...w(RXD), ...up(2), U],
    u07: [[43, 19, Z + 2.4], ...w(DTR), [42, 44, Z + 2.4], ...w(DTR2), [42, 53.4, Z + 0.4], [42, 58, Z], ...w(RST2.slice(1)), ...up(1), [DIE.x + DIE.w - 4, DIE.y + 3, zt]],
    u08: [F, [F[0], X[1], zt], X, [126, 55, zt], [142, 55, zt], [149, 54, zt], U],
    u09: [[...LEG(2), o.zf - 0.6], [o.inner(2)[0], o.inner(2)[1], dz + 1], U, B, [128, 50, zt], [fl(31)[0], fl(31)[1], zt], fl(1), fl(0)],
    u10: [X, [X[0], 55, zt], [84, 55, zt], [fl(0)[0], 55, zt], fl(0)],
  },
  readouts: { u06: "115 200 bit/s · un octet en ≈ 87 µs", u07: "RESET bas, puis remontée en ≈ 1 ms", u08: "0x7E00 à 0x7FFF · 512 octets", u09: "tampon de 128 octets → page 0", u10: "saut de 0x7E00 à 0x0000" },
  holds: { u08: 2.6, u09: 1.4 },
  anchors: {
    "usb-socket": [8, 18, UZ], "usb-bridge": [43, 19, Z + 2.4], "auto-reset": [42, 44, Z + 2.4], "reset-button": [23, 62, Z + 9], bootloader: X, usart: U, fuses: F, flash: fl(40), sram: B, vectors: fl(0), atmega328p: [118, DIP.y + DIP.d - 3, o.zt], "led-l": [51, 76, Z + 2],
  },
  extraLive: `
const part = (n) => svg.querySelector('[data-part="' + n + '"]');
const rx = part("rx"), tx = part("tx"), l = part("l");
const pages = [...svg.querySelectorAll("[data-page]")], bytes = [...svg.querySelectorAll("[data-byte]")];
const lit = (el, on) => el.toggleAttribute("data-lit", on);
let t = 0;
function phaseShow(index) {
  t = 0; rx.style.opacity = tx.style.opacity = l.style.opacity = "0";
  bytes.forEach((b) => lit(b, false));
  // what is already written stays written; the bootloader is always there
  pages.forEach((p, i) => { lit(p, i < 2 && index === 4); p.toggleAttribute("data-half", i > 251); });
}
function phaseFrame({ index, d, total, dt, calm, after }) {
  t += dt;
  const s = total ? Math.min(1, d / total) : 1, blink = calm || Math.sin(t * 22) > -0.2 ? ".7" : ".1";
  if (index === 0 || index === 3) rx.style.opacity = s < 1 || calm ? blink : "0";
  // three blinks of the bootloader
  if (index === 2) l.style.opacity = calm ? ".7" : t < 2.4 && (t % 0.8) < 0.4 ? ".85" : "0";
  if (index === 3) {
    // the buffer fills, byte after byte, then the page is written in one go
    const n = calm ? 128 : Math.round(Math.min(1, s / 0.55) * 128);
    bytes.forEach((b, i) => lit(b, i < n));
    lit(pages[0], calm || s > 0.96); lit(pages[1], false);
  }
}
`,
  extraCss: CSS.replace("</style>", ".hwf-figure .uno-one{fill:var(--anatomy-mid)}\n.hwf-figure .hwf-card[data-on] .uno-one{fill:var(--anatomy-lit)}\n</style>"),
  en: {
    title: "The program, from USB to flash",
    readouts: { u06: "115,200 bit/s · one byte in ≈ 87 µs", u07: "RESET low, then back up in ≈ 1 ms", u08: "0x7E00 to 0x7FFF · 512 bytes", u09: "128-byte buffer → page 0", u10: "jump from 0x7E00 to 0x0000" },
    label: "The piece of the board the program crosses, enlarged. At the left, the USB cable and socket, then the small square chip of the bridge with its RX and TX LEDs, the reset capacitor and button, and the LED L. At the right, the ATmega328P with its lid removed: on the silicon, a grid of 256 flash pages of which the last four belong to the bootloader, a serial block, the fuses and a 128-byte buffer in SRAM. Thin wires join the silicon to the legs.",
    caption: "The parts are enlarged and drawn closer together; the silicon is drawn far larger than it is, and its blocks are placed for reading. Each cell of the flash is a page of 128 bytes: there are 256 of them, and the bootloader takes the last four.",
  },
});
