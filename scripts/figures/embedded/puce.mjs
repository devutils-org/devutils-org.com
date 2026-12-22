// Phase « Dans le microcontrôleur » of the embedded journey: the thermostat's
// microcontroller with its package opened (decapped), the die raised on its paddle:
// Cortex-M4 core with its NVIC, flash, SRAM banks, peripherals (I2C with DMA, ADC, RTC,
// radio with its on-chip inductors, crypto), bus matrix, bond pads and wires.
import { journey, LANG } from "../journey.mjs";
const t = (fr, en) => (LANG === "en" ? en : fr);

const PKG = { x: -112, y: -112, w: 224, d: 224, r: 6 };
const PKG_H = 10;
const DIE = { x: -82, y: -82, w: 164, d: 164, r: 1 };
const DZ = PKG_H + 1.2; // die bottom (on its paddle, in the cavity)
const DT = DZ + 3; // die top
const BZ = DT + 0.6; // top of the blocks

// floorplan of the die
const CORE = { x: -74, y: -74, w: 54, d: 46, r: 1 };
const NVIC = { x: -74, y: -24, w: 24, d: 14, r: 0.6 };
const FPU = { x: -46, y: -24, w: 26, d: 14, r: 0.6 };
const FLASH = { x: 8, y: -74, w: 66, d: 92, r: 1 };
const FICR = { x: 8, y: 22, w: 66, d: 8, r: 0.6 };
const SRAM = Array.from({ length: 8 }, (_, i) => ({ x: -74 + (i % 4) * 21, y: 34 + Math.floor(i / 4) * 20, w: 18, d: 17, r: 0.5 }));
const TWIM = { x: -74, y: -4, w: 24, d: 14, r: 0.6 };
const DMA = { x: -46, y: -4, w: 26, d: 14, r: 0.6 };
const SAADC = { x: -74, y: 14, w: 24, d: 16, r: 0.6 };
const RTC = { x: -46, y: 14, w: 26, d: 16, r: 0.6 };
const RADIO = { x: 14, y: 36, w: 60, d: 38, r: 1 };
const CRYPTO = { x: -14, y: 36, w: 24, d: 38, r: 0.6 };
const BUS = { x: -16, y: -74, w: 20, d: 104, r: 0.6 };

const J = await journey({
  page: "embedded",
  phase: "dans-le-mcu",
  fit: [[PKG.x, PKG.y, 0], [PKG.x + PKG.w, PKG.y, 0], [PKG.x, PKG.y + PKG.d, 0], [PKG.x + PKG.w, PKG.y + PKG.d, 0], [PKG.x, PKG.y, PKG_H + 8]],
  azimuth: 28,
  elevation: 52,
});
const { k, P, at, S, L, D, poly, card, centre } = J;
const c = (p, z = BZ) => centre(p, z);

function pkg() {
  const out = [];
  out.push(`<path class="iso-halo" d="${k.haloOf(PKG, 0, PKG_H, P)}"/>`);
  // leads (QFN pads) peeking out under the body
  const pads = [];
  for (let i = 0; i < 18; i++) {
    const t = PKG.x + 14 + i * ((PKG.w - 28) / 17);
    pads.push([t, PKG.y + PKG.d + 1.5], [PKG.x + PKG.w + 1.5, t]);
  }
  out.push(S(k.slabOf(PKG, 0, PKG_H, P, 4, 0.8), { tone: "lo" }));
  out.push(D(pads.map(([x, y]) => at([x, y, 0.6])), { size: 0.7, tone: "mid" }));
  // the cavity etched into the epoxy, and the paddle
  const cav = k.insetPlan(PKG, 16);
  out.push(S(k.slabOf(cav, PKG_H - 0.2, 0.2, P, 4), { tone: "lo", crease: "none" }));
  out.push(L(k.planOutline(cav, PKG_H, P, 4), { tone: "mid" }));
  out.push(L(k.planOutline(k.insetPlan(PKG, 22), PKG_H, P, 2), { tone: "faint" }));
  // bond fingers around the cavity
  const fingers = [];
  for (let i = 0; i < 26; i++) {
    const t = cav.x + 6 + i * ((cav.w - 12) / 25);
    fingers.push([t, cav.y + 2.5], [t, cav.y + cav.d - 2.5], [cav.x + 2.5, t], [cav.x + cav.w - 2.5, t]);
  }
  out.push(D(fingers.map(([x, y]) => at([x, y, PKG_H])), { size: 0.55, tone: "hi" }));
  out.push(k.faceTextSvg(k.topMatrix([PKG.x + 10, PKG.y + PKG.d - 6], PKG_H, P, "x"), "N52840 QIAA · decap", { size: 5, tone: "faint" }));
  return { svg: out.join(""), fingers, cav };
}

function die(fingers) {
  const out = [];
  out.push(S(k.slabOf(DIE, DZ - 1, DT - DZ + 1, P, 2, 0.2), { tone: "mid", crease: "faint" }));
  // bond pads ring and the wires up from the fingers (only the near two sides carry visible arcs)
  const pads = [];
  for (let i = 0; i < 26; i++) {
    const t = DIE.x + 6 + i * ((DIE.w - 12) / 25);
    pads.push([t, DIE.y + 2.5], [t, DIE.y + DIE.d - 2.5], [DIE.x + 2.5, t], [DIE.x + DIE.w - 2.5, t]);
  }
  out.push(D(pads.map(([x, y]) => at([x, y, DT])), { size: 0.45, tone: "lo" }));
  const wires = [];
  for (let i = 0; i < pads.length; i++) {
    const [px, py] = pads[i], [fx, fy] = fingers[i];
    const pts = [];
    for (let s = 0; s <= 8; s++) {
      const t = s / 8;
      pts.push([px + (fx - px) * t, py + (fy - py) * t, DT + (PKG_H - DT) * t + Math.sin(Math.PI * Math.min(1, t * 1.4)) * 6]);
    }
    wires.push(poly(pts));
  }
  out.push(L(wires.join(""), { tone: "faint" }));
  return out.join("");
}

const block = (p, tone = "mid") => S(k.slabOf(p, DT, BZ - DT, P, 2), { tone, crease: "none" });

function core() {
  const out = [block(CORE)];
  // standard-cell rows: a sea of small rectangles
  const rows = [];
  for (let r = 0; r < 11; r++) {
    const y = CORE.y + 3 + r * 3.9;
    let x = CORE.x + 2;
    let n = 0;
    while (x < CORE.x + CORE.w - 4) {
      const w = 1.2 + ((r * 7 + n * 13) % 5) * 0.7;
      rows.push(k.lineOnTop([x, y], [x + w, y], BZ, P), k.lineOnTop([x, y + 1.4], [x + w, y + 1.4], BZ, P));
      x += w + 0.9;
      n++;
    }
  }
  out.push(L(rows.join(""), { tone: "faint" }));
  out.push(k.faceTextSvg(k.topMatrix([CORE.x + 3, CORE.y + CORE.d - 3], BZ, P, "x"), "CORTEX-M4", { size: 3.4, tone: "mid" }));
  return out.join("");
}

function flash() {
  const out = [block(FLASH, "lo")];
  // pages: horizontal bands; each band a row of cells
  const lines = [];
  for (let i = 1; i < 16; i++) lines.push(k.lineOnTop([FLASH.x + 2, FLASH.y + i * (FLASH.d / 16)], [FLASH.x + FLASH.w - 2, FLASH.y + i * (FLASH.d / 16)], BZ, P));
  for (let j = 1; j < 12; j++) lines.push(k.lineOnTop([FLASH.x + j * (FLASH.w / 12), FLASH.y + 2], [FLASH.x + j * (FLASH.w / 12), FLASH.y + FLASH.d - 2], BZ, P));
  out.push(L(lines.join(""), { tone: "faint" }));
  // the log pages, near the end of flash
  const log = [13, 14, 15].map((i) => ({ x: FLASH.x + 2, y: FLASH.y + i * (FLASH.d / 16) + 0.6, w: FLASH.w - 4, d: FLASH.d / 16 - 1.2, r: 0.3 }));
  out.push(card("distributed-store-forward memory-flash-wear memory-wear-leveling", log.map((p) => S(k.slabOf(p, BZ, 0.25, P, 1), { tone: "mid", crease: "none" })).join("")));
  out.push(k.faceTextSvg(k.topMatrix([FLASH.x + 3, FLASH.y + 6], BZ, P, "x"), "FLASH 1 MB", { size: 3.2, tone: "hi" }));
  return { svg: out.join(""), log };
}

function sram() {
  return SRAM.map((p, i) => {
    const cells = [];
    for (let r = 1; r < 6; r++) cells.push(k.lineOnTop([p.x + 1, p.y + r * (p.d / 6)], [p.x + p.w - 1, p.y + r * (p.d / 6)], BZ, P));
    cells.push(k.lineOnTop([p.x + p.w / 2, p.y + 1], [p.x + p.w / 2, p.y + p.d - 1], BZ, P));
    const ids = i === 0 ? "c-sram c-rtos-sync" : i === 1 ? "c-sram c-stack-heap c-rtos" : i === 2 ? "c-sram firmware-zephyr" : "c-sram";
    return card(ids, block(p) + L(cells.join(""), { tone: "faint" }));
  }).join("");
}

function radio() {
  const out = [block(RADIO, "lo")];
  // two on-chip spiral inductors and the RF pad
  for (const [cx, cy, r0] of [[RADIO.x + 16, RADIO.y + 18, 11], [RADIO.x + 42, RADIO.y + 18, 9]]) {
    const pts = [];
    for (let a = 0; a <= Math.PI * 2 * 3.2; a += 0.25) {
      const r = r0 - (a / (Math.PI * 2)) * 2.6;
      pts.push(at([cx + Math.cos(a) * r, cy + Math.sin(a) * r, BZ]));
    }
    out.push(L(k.pathOf(pts), { tone: "mid" }));
  }
  out.push(k.faceTextSvg(k.topMatrix([RADIO.x + 3, RADIO.y + RADIO.d - 3], BZ, P, "x"), "RADIO 2.4 GHz", { size: 3, tone: "mid" }));
  return out.join("");
}

function small(p, txt, ids, tone = "mid") {
  return card(ids, block(p, tone) + k.faceTextSvg(k.topMatrix([p.x + 2, p.y + p.d - 2.5], BZ, P, "x"), txt, { size: 2.8, tone: "hi" }));
}

function bus() {
  const out = [block(BUS, "lo")];
  const ls = [];
  for (let i = 1; i < 6; i++) ls.push(k.lineOnTop([BUS.x + i * (BUS.w / 6), BUS.y + 2], [BUS.x + i * (BUS.w / 6), BUS.y + BUS.d - 2], BZ, P));
  out.push(L(ls.join(""), { tone: "faint" }));
  out.push(k.faceTextSvg(k.topMatrix([BUS.x + 3, BUS.y + 50], BZ, P, "y"), "AHB MATRIX", { size: 3, tone: "mid" }));
  return out.join("");
}

const p = pkg();
const fl = flash();

const busAt = (y) => [BUS.x + BUS.w / 2, y, BZ];
const coreC = c(CORE);
const PATHS = {
  "dma-et-interruption": [[DIE.x + 2.5, TWIM.y + 7, DT], c(TWIM), c(DMA), busAt(DMA.y + 7), busAt(SRAM[0].y - 3), [SRAM[1].x + 9, SRAM[0].y - 3, BZ], c(SRAM[1]), [SRAM[1].x + 9, SRAM[0].y - 3, BZ], busAt(SRAM[0].y - 3), busAt(DMA.y + 7), c(DMA), c(TWIM), c(NVIC), [NVIC.x + 12, CORE.y + CORE.d, BZ], coreC],
  "tache-rtos": [c(NVIC), coreC, [CORE.x + 27, CORE.y + CORE.d + 2, BZ], busAt(CORE.y + CORE.d + 2), busAt(SRAM[0].y - 3), [SRAM[0].x + 9, SRAM[0].y - 3, BZ], c(SRAM[0]), c(SRAM[1]), [SRAM[1].x + 9, SRAM[0].y - 3, BZ], busAt(SRAM[0].y - 3), busAt(CORE.y + CORE.d + 2), coreC],
  calcul: [c(SRAM[1]), [SRAM[1].x + 9, SRAM[0].y - 3, BZ], busAt(SRAM[0].y - 3), busAt(CORE.y + 20), coreC, c(FPU), coreC, busAt(CORE.y + 20), [FLASH.x, FICR.y + 4, BZ], c(FICR), [FLASH.x, FICR.y + 4, BZ], busAt(CORE.y + 20), coreC],
  memoires: [c(FLASH), [FLASH.x, FLASH.y + 30, BZ], busAt(FLASH.y + 30), [CORE.x + CORE.w, FLASH.y + 30, BZ], coreC, [CORE.x + 27, CORE.y + CORE.d + 2, BZ], busAt(CORE.y + CORE.d + 2), busAt(SRAM[0].y - 3), [SRAM[2].x + 9, SRAM[0].y - 3, BZ], c(SRAM[2])],
  "stockage-local": [coreC, [CORE.x + CORE.w, FLASH.y + 30, BZ], busAt(FLASH.y + 30), [FLASH.x, FLASH.y + 30, BZ], [FLASH.x + 4, fl.log[0].y + 2, BZ], [FLASH.x + FLASH.w - 4, fl.log[0].y + 2, BZ], [FLASH.x + 4, fl.log[1].y + 2, BZ], [FLASH.x + FLASH.w - 4, fl.log[1].y + 2, BZ], [FLASH.x + 4, fl.log[2].y + 2, BZ], [FLASH.x + FLASH.w - 4, fl.log[2].y + 2, BZ]],
};
const READOUT = {
  "dma-et-interruption": "≈ 12 cycles pour entrer dans l'ISR",
  "tache-rtos": "≈ µs · changement de contexte",
  calcul: "virgule fixe · quelques µs",
  memoires: "1 Mo de flash · 256 ko de SRAM",
  "stockage-local": "≈ 40 µs par mot · ≈ 10 000 effacements",
};

J.write({
  en: {
    title: "Inside the microcontroller",
    readouts: { "dma-et-interruption": "≈ 12 cycles to enter the ISR", "tache-rtos": "≈ µs · context switch", calcul: "fixed point · a few µs", memoires: "1 MB flash · 256 kB SRAM", "stockage-local": "≈ 40 µs per word · ≈ 10,000 erases" },
    label:
      "The thermostat's microcontroller with the top of its package etched away: in the cavity the silicon die, wired to the package by bond wires. On the die: the Cortex-M4 core with its standard-cell rows, the interrupt controller and the floating-point unit, the I2C peripheral and its DMA, the ADC, the real-time counter, the bus matrix, the flash with its pages and its factory information page, eight SRAM banks, the crypto block and the radio with its spiral inductors. Each step lights the blocks at work, with their names, and runs the data between them.",
    caption:
      "The microcontroller opened: the I2C peripheral stores the bytes in SRAM by DMA and raises an interrupt, the RTOS wakes the measurement task, the core computes in fixed point with the factory calibration, and the reading is appended to a log at the end of the flash.",
  },
  file: "puce",
  fig: "Fig 2",
  title: "Dans le microcontrôleur",
  label:
    "Le microcontrôleur du thermostat, le dessus de son boîtier dissous à l'acide : dans la cavité, la puce de silicium reliée au boîtier par des fils de liaison. Sur la puce : le cœur Cortex-M4 avec ses rangées de cellules, le contrôleur d'interruptions et l'unité de calcul flottant, le périphérique I2C et son DMA, l'ADC, le compteur temps réel, la matrice de bus, la flash avec ses pages et sa page d'informations d'usine, huit bancs de SRAM, le bloc de cryptographie et la radio avec ses inductances en spirale. Chaque étape allume les blocs qui travaillent, avec leur nom, et fait courir les données entre eux.",
  caption:
    "Le microcontrôleur ouvert : le périphérique I2C range les octets en SRAM par DMA et lève une interruption, le RTOS réveille la tâche de mesure, le cœur calcule en virgule fixe avec l'étalonnage d'usine, et la mesure est ajoutée à un journal en fin de flash.",
  body: [
    p.svg,
    die(p.fingers),
    card("c-mcu c-interrupts firmware-short-isr c-rtos c-priority-scheduling c-fixed-point foundations-moving-average networks-crc c-memory-map", core()),
    small(NVIC, "NVIC", "architecture-nvic c-interrupts firmware-short-isr"),
    small(FPU, "FPU", "c-fixed-point"),
    small(TWIM, "TWIM", "c-dma c-i2c"),
    small(DMA, "EasyDMA", "c-dma"),
    small(SAADC, "SAADC", "architecture-adc"),
    small(RTC, "RTC", "c-timers"),
    card("c-memory-map", bus()),
    card("c-flash c-memory-map", fl.svg),
    small(FICR, t("FICR · étalonnage", "FICR · calibration"), "data-calibration c-flash", "lo"),
    sram(),
    small(CRYPTO, "CC310", "c-crypto-basics", "lo"),
    card("c-radio", radio()),
  ],
  paths: PATHS,
  readouts: READOUT,
  holds: { "stockage-local": 1.4 },
  anchors: {
    "c-dma": c(DMA),
    "c-interrupts": [NVIC.x + 18, NVIC.y + 4, BZ],
    "architecture-nvic": c(NVIC),
    "firmware-short-isr": [CORE.x + 10, CORE.y + 34, BZ],
    "c-rtos": [CORE.x + 40, CORE.y + 30, BZ],
    "c-rtos-sync": c(SRAM[0]),
    "firmware-zephyr": c(SRAM[2]),
    "c-priority-scheduling": [CORE.x + 30, CORE.y + 12, BZ],
    "c-fixed-point": c(FPU),
    "data-calibration": c(FICR),
    "foundations-moving-average": [CORE.x + 14, CORE.y + 14, BZ],
    "networks-crc": [CORE.x + 44, CORE.y + 8, BZ],
    "c-flash": [FLASH.x + 30, FLASH.y + 30, BZ],
    "c-sram": c(SRAM[3]),
    "c-memory-map": [BUS.x + 10, BUS.y + 20, BZ],
    "c-stack-heap": c(SRAM[1]),
    "distributed-store-forward": [FLASH.x + 20, fl.log[1].y + 2, BZ],
    "memory-flash-wear": [FLASH.x + 50, fl.log[0].y + 2, BZ],
    "memory-wear-leveling": [FLASH.x + 36, fl.log[2].y + 2, BZ],
    "c-i2c": c(TWIM),
    "architecture-adc": c(SAADC),
    "c-timers": c(RTC),
    "c-radio": [RADIO.x + 30, RADIO.y + 30, BZ],
    "c-crypto-basics": c(CRYPTO),
  },
});
