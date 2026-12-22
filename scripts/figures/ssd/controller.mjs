// Phase « Dans le contrôleur » (s05–s10) of the SSD anatomy journey, drawn with the
// anatomy skill, framed by ../journey.mjs.
// The object: the controller end of an M.2 card plugged in its slot, in front of the host's RAM.
// The controller package is opened (its moulding kept only along the two back edges) and its die
// is seen from the circuit side: PCIe PHY, NVMe block and doorbell registers, DMA, SRAM write
// buffer, three cores and the FTL block, AES, LDPC, four flash channels, DRAM PHY. Beside it on the
// card: the DRAM opened on the mapping table, the hold-up capacitors, a NAND package cut at a corner.
// Behind: a memory module with two chips opened on their queue pairs and one on the 4 KiB to write.
// Counts are real (4 lanes, 4 channels × 8 wires, 64 / 16-byte entries at 4:1, 8 × 512 bytes);
// the controller is enlarged next to its neighbours, and the CPU between RAM and slot is left out.
import { journey } from "../journey.mjs";

// ---------- world (x toward the flash, y toward the viewer's left, z up) ----------
const MB = { x: -113, y: -75, w: 56, d: 150, r: 3 }; // piece of the host motherboard, top at 0
const SLOT = { x: -80, y: -40, w: 14, d: 94, r: 1 }; // M.2 socket
const SLOT_H = 15;
const DS = { x: -103, y: -73, w: 11, d: 146, r: 1 }; // DIMM slot
const DS_H = 8;
const DIMM = { x: -99, y: -69, w: 2.4, d: 138, r: 0 };
const DIMM_Z1 = 61;
const DF = DIMM.x + DIMM.w; // its visible face
const CZ = 8; // underside of the M.2 card
const CT = 11; // its top
const CARD = { x0: -67, x1: 127, y0: -60, y1: 64 };
const SUB = { x: -52, y: -54, w: 106, d: 112, r: 1.5 }; // controller substrate
const SZ = CT + 2.2, SH = 2.8, ST = SZ + SH;
const DIE = { x: -46, y: -48, w: 93, d: 95, r: 0.4 };
const DT = ST + 3.2; // top of the silicon
const MOLD_T = DT + 5;

const J = await journey({
  page: "ssd",
  phase: "controller",
  fit: [
    [MB.x, MB.y, -4], [MB.x, MB.y + MB.d, -4], [MB.x + MB.w, MB.y + MB.d, -4], [CARD.x1, CARD.y0, CZ], [CARD.x1, CARD.y1, CZ], [CARD.x1, CARD.y0, CT + 10],
    [DIMM.x, DIMM.y, DIMM_Z1], [DIMM.x, DIMM.y + DIMM.d, DIMM_Z1],
  ],
  azimuth: 49,
  elevation: 38,
  width: 760,
  height: 560,
  pad: 14,
});
const { k, P, at, S, L, D, poly, card } = J;
const depth = (x, y, z = 0) => k.depthOf([x, y, z], P);
const box = (p, z, h, tone = "mid", crease = "lo", bevel = 0, steps = 1) => S(k.slabOf({ r: 0, ...p }, z, h, P, steps, bevel), { tone, crease });
const ring = (pts, z, h, tone = "mid", crease = "lo") => S(k.extrude(pts, z, h, P, { convex: false }), { tone, crease });
const top = (x0, y0, x1, y1, z) => k.lineOnTop([x0, y0], [x1, y1], z, P);
const outline = (p, z, steps = 1) => k.planOutline({ r: 0, ...p }, z, P, steps);
const inset = (p, by) => ({ ...p, x: p.x + by, y: p.y + by, w: p.w - 2 * by, d: p.d - 2 * by });
const logic = (p, z, h) => g("sc-logic", box(p, z, h, "hi", "mid", 0.3));
const g = (cls, inner) => `<g class="${cls}">${inner}</g>`;
const area = (d, cls, extra = "") => `<path class="${cls}" d="${d}"${extra}/>`;
const mid = (p, z) => [p.x + p.w / 2, p.y + p.d / 2, z];
const sorted = (items) => items.sort((a, b) => a.key - b.key).map((i) => i.svg).join("");
const item = (p, svg) => ({ key: depth(p.x + p.w / 2, p.y + p.d / 2), svg });
// lines across a block, each running edge to edge
function rows(p, z, n, axis = "x") {
  let out = "";
  for (let i = 1; i < n; i++) out += axis === "x" ? top(p.x, p.y + (i * p.d) / n, p.x + p.w, p.y + (i * p.d) / n, z) : top(p.x + (i * p.w) / n, p.y, p.x + (i * p.w) / n, p.y + p.d, z);
  return out;
}
// a rectangle on the +x face of the memory module
const face = (x, y0, z0, y1, z1) => poly([[x, y0, z0], [x, y1, z0], [x, y1, z1], [x, y0, z1]], true);

const LANES = [-15.5, -0.5, 14.5, 29.5]; // the four PCIe lanes
const PAIRS = LANES.flatMap((y) => [y - 3.4, y + 3.4]); // a pair each way
const CH = [-8, 7, 22, 37]; // the four flash channels
const WIRES = [-7, -5, -3, -1, 1, 3, 5, 7].map((i) => i * 0.62); // 8 wires each

// ---------- the host: motherboard, RAM, socket ----------
const CHIP_Y = [51, 17, -17, -51];
const CHIP_W = 29, CZ0 = 17, CZ1 = 56, CF = DF + 2.6;
const RING_Z = (i) => CZ0 + 3.4 + i * 4.2; // slot i of a queue
const RING_H = 3;
const NOW = 5; // the entry of our write
function queueChip(y, ours) {
  const out = [];
  out.push(g("sc-chip", box({ x: DF, y: y - CHIP_W / 2, w: 2.6, d: CHIP_W }, CZ0, CZ1 - CZ0, "mid", "lo")));
  out.push(area(face(CF, y - CHIP_W / 2 + 1.6, CZ0 + 1.8, y + CHIP_W / 2 - 1.6, CZ1 - 1.8), "sc-pit"));
  const slots = [], now = [];
  for (let i = 0; i < 8; i++) {
    const z = RING_Z(i);
    const sq = face(CF, y - 5, z, y + 12.2, z + RING_H); // 64 bytes
    const cq = face(CF, y - 11.6, z, y - 7.3, z + RING_H); // 16 bytes
    slots.push(area(sq + cq, "sc-slot"));
    if (ours && i === NOW) now.push(area(sq, "sc-now", ' data-part="sq"'), area(cq, "sc-now", ' data-part="cq"'));
  }
  out.push(slots.join("") + now.join(""));
  return card("queues", out.join(""));
}
function pageChip(y) {
  const out = [];
  out.push(g("sc-chip", box({ x: DF, y: y - CHIP_W / 2, w: 2.6, d: CHIP_W }, CZ0, CZ1 - CZ0, "mid", "lo")));
  out.push(area(face(CF, y - CHIP_W / 2 + 1.6, CZ0 + 1.8, y + CHIP_W / 2 - 1.6, CZ1 - 1.8), "sc-pit"));
  // the 4 KiB to write: 8 packets of 512 bytes, each ruled in 8 lines of 64 bytes
  for (let i = 0; i < 8; i++) {
    const c = i % 2, r = Math.floor(i / 2);
    const y0 = y + 11.8 - c * 12.2, z1 = CZ1 - 3.4 - r * 8.4;
    out.push(area(face(CF, y0 - 11.2, z1 - 7.4, y0, z1), "sc-slot"));
    out.push(L([1, 2, 3].map((n) => poly([[CF, y0, z1 - n * 1.85], [CF, y0 - 11.2, z1 - n * 1.85]])).join(""), { tone: "faint" }));
  }
  return card("dma", out.join(""));
}
function host() {
  const out = [`<path class="iso-halo" d="${k.haloOf(MB, -4, 4, P)}"/>`];
  out.push(g("sc-pcb", box(MB, -4, 4, "mid", "lo", 0.4, 4)) + L(k.sideSeam(MB, -1.4, P, 4) + k.sideSeam(MB, -2.7, P, 4), { tone: "faint" }));
  // traces from the RAM slot, and the four lanes that come into the socket from the processor's side
  let ddr = "";
  for (let i = 0; i < 30; i++) ddr += top(DS.x + DS.w, -68 + i * 1.5, MB.x + MB.w, -68 + i * 1.5, 0);
  out.push(L(ddr, { tone: "faint" }));
  out.push(card("pcie-link", L(PAIRS.map((y) => top(DS.x + DS.w, y - 0.7, SLOT.x, y - 0.7, 0) + top(DS.x + DS.w, y + 0.7, SLOT.x, y + 0.7, 0)).join(""), { tone: "lo" })));
  // the memory slot, its two latches, the module
  out.push(box({ ...DS, w: DIMM.x - DS.x }, 0, DS_H, "mid", "lo", 0.3));
  const latch = (y, dir) => box({ x: DS.x + 2, y: dir < 0 ? y - 4 : y, w: 7, d: 4, r: 0.6 }, 0, 26, "mid", "lo", 0.4, 2) + box({ x: DS.x + 1.2, y: dir < 0 ? y - 5.5 : y - 1, w: 8.6, d: 6.5, r: 0.8 }, 26, 3.4, "hi", "lo", 0.4, 2);
  out.push(latch(DIMM.y, -1));
  out.push(g("sc-dimm", box(DIMM, 3, DIMM_Z1 - 3, "hi", "lo")));
  // gold contacts at the foot of the module
  let gold = "";
  for (let i = 0; i < 56; i++) { const y = DIMM.y + 2 + i * 2.42; if (i !== 30 && i !== 31) gold += face(DF, y, DS_H, y + 1.5, DS_H + 5); }
  out.push(area(gold, "sc-gold"));
  // small capacitors in a row under the chips, and the power chip's fuses at the top edge
  for (let i = 0; i < 22; i++) out.push(area(face(DF, -64 + i * 5.9, 14, -61.4 + i * 5.9, 15.6), "sc-pad"));
  const chips = [pageChip(CHIP_Y[2]), queueChip(CHIP_Y[0], true), queueChip(CHIP_Y[1], false)];
  const cl = CHIP_Y[3];
  chips.unshift(g("sc-chip", box({ x: DF, y: cl - CHIP_W / 2, w: 2.6, d: CHIP_W }, CZ0, CZ1 - CZ0, "mid", "lo")) +
    L([0, 1, 2].map((i) => poly([[CF, cl + 10, CZ1 - 8 - i * 4], [CF, cl + 10 - [15, 19, 9][i], CZ1 - 8 - i * 4]])).join(""), { tone: "lo", free: true }) + D([at([CF, cl + 11, CZ0 + 3.5])], { size: 0.8, tone: "hi" }));
  out.push([chips[0], chips[1], chips[3], chips[2]].join(""));
  // front wall of the memory slot
  out.push(box({ x: DF, y: DS.y, w: DS.x + DS.w - DF, d: DS.d }, 0, DS_H, "mid", "lo", 0.3) + L(rows({ x: DF, y: DS.y, w: DS.x + DS.w - DF, d: DS.d }, DS_H, 58), { tone: "faint" }));
  out.push(latch(DIMM.y + DIMM.d, 1));
  return out.join("");
}
function socket() {
  // the M.2 socket: body, contact slits on its top, steel end tabs
  const out = [];
  out.push(box({ x: SLOT.x + 3, y: SLOT.y - 4, w: 8, d: 4 }, 0, 3, "hi", "lo"));
  out.push(card("pcie-link", g("sc-sock", box(SLOT, 0, SLOT_H, "hi", "lo", 0.5, 2)) + L(outline({ x: SLOT.x + 3, y: SLOT.y + 3, w: 9, d: SLOT.d - 6 }, SLOT_H) + rows({ x: SLOT.x + 3, y: SLOT.y + 3, w: 9, d: SLOT.d - 6 }, SLOT_H, 38), { tone: "lo" })));
  out.push(box({ x: SLOT.x + 3, y: SLOT.y + SLOT.d, w: 8, d: 4 }, 0, 3, "hi", "lo"));
  return out.join("");
}

// ---------- the M.2 card ----------
function cardRing() {
  const { x0, x1, y0, y1 } = CARD;
  // tongue of the edge connector on the left, a torn edge on the right
  const tear = [[0, 0], [-4, 14], [1.5, 31], [-3, 47], [2, 66], [-5, 84], [0, 101], [-3.5, 113], [0, 124]];
  return [[x0, SLOT.y + 2], [-60, SLOT.y + 2], [-60, y0 + 2], [-58, y0], ...tear.map(([dx, dy]) => [x1 + dx, y0 + dy]), [-58, y1], [-60, y1 - 2], [-60, SLOT.y + SLOT.d - 2], [x0, SLOT.y + SLOT.d - 2]];
}
const NAND = { x: 67, y: -14, w: 48, d: 68, r: 1.2 };
const DRAM = { x: 66, y: -56, w: 31, d: 36, r: 0.8 };
const EDGE = SUB.x + SUB.w;
function m2card() {
  const out = [];
  out.push(g("sc-pcb", ring(cardRing(), CZ, CT - CZ, "hi", "mid")) + L(k.ringSeam(cardRing(), CZ + 1.1, P) + k.ringSeam(cardRing(), CZ + 2, P), { tone: "faint" }));
  // gold fingers, and the four lanes from them to the package
  let gold = "";
  for (let i = 0; i < 44; i++) { const y = SLOT.y + 4 + i * 2; if (i < 5 || i > 8) gold += poly([[-67, y, CT], [-59, y, CT], [-59, y + 1.25, CT], [-67, y + 1.25, CT]], true); }
  out.push(card("pcie-link", area(gold, "sc-gold") + L(PAIRS.map((y) => top(-59, y - 0.7, SUB.x, y - 0.7, CT) + top(-59, y + 0.7, SUB.x, y + 0.7, CT)).join(""), { tone: "mid" })));
  // the channels, 8 wires each, under the NAND package and on to the next one
  const wires = CH.map((y) => WIRES.map((w) => top(EDGE, y + w, CARD.x1 + 4, y + w, CT)).join("")).join("");
  out.push(`<clipPath id="sc-card"><path d="${k.onTop(cardRing(), CT, P, true)}"/></clipPath>`, card("flash-interface", `<g clip-path="url(#sc-card)">${L(wires, { tone: "mid" })}</g>`));
  let dq = "";
  for (let i = 0; i < 16; i++) dq += top(EDGE, -49 + i * 1.55, DRAM.x, -49 + i * 1.55, CT);
  out.push(card("dram-cache", L(dq, { tone: "mid" })));
  // power plane to the hold-up capacitors, vias, a ground row along the front edge
  out.push(card("power-loss-protection", L([-1.2, 0, 1.2].map((d) => poly([[DRAM.x + DRAM.w, -44 + d, CT], [BANK.x, -44 + d, CT]])).join(""), { tone: "mid" })));
  out.push(D(Array.from({ length: 58 }, (_, i) => at([-50 + i * 3, CARD.y1 - 2.4, CT])), { size: 0.55, tone: "mid" }));
  return out.join("");
}
function balls(p, z) {
  // solder balls seen under the two front sides of a package
  const pts = [];
  for (let x = p.x + 2; x <= p.x + p.w - 1; x += 3.4) pts.push(at([x, p.y + p.d - 0.8, z + 1]));
  for (let y = p.y + 2; y <= p.y + p.d - 1; y += 3.4) pts.push(at([p.x + p.w - 0.8, y, z + 1]));
  return area(k.haloOf(p, z, 0, P), "sc-under") + D(pts, { size: 1.7, tone: "hi" });
}

// ---------- the controller ----------
const Z = DT;
function coil(cx, cy, r, z) {
  // an on-chip spiral inductor (octagonal, like the ones of a PLL)
  const pts = [];
  for (let i = 0; i <= 20; i++) { const a = (i / 8) * Math.PI * 2 + Math.PI / 8, rr = r * (1 - i / 32); pts.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr]); }
  return k.onTop(pts, z, P);
}
const BLK = {
  phy: { x: -44.5, y: -23, w: 10.5, d: 60 },
  nvme: { x: -31.5, y: -23, w: 14, d: 26 },
  bell: { x: -31.5, y: 5, w: 14, d: 10 },
  dma: { x: -31.5, y: 17, w: 14, d: 20 },
  buf: { x: -15, y: -23, w: 20, d: 68.5 },
  aes: { x: 7.5, y: -23, w: 8.5, d: 35 },
  ldpc: [{ x: 18.5, y: -15.5, w: 11, d: 29 }, { x: 18.5, y: 15.5, w: 11, d: 30 }],
  ftl: { x: 16, y: -46.5, w: 17, d: 20 },
  dphy: { x: 36, y: -46.5, w: 9.5, d: 27 },
};
const CORES = [-31.5, -16, -0.5].map((x) => ({ x, y: -46.5, w: 14, d: 20 }));
const MACRO = (i) => ({ x: BLK.buf.x + 0.6 + (i % 2) * 9.7, y: BLK.buf.y + 0.6 + Math.floor(i / 2) * 17, w: 9.1, d: 16.3 });
const BUF_T = Z + 1.6;
const BELL_T = Z + 1;
const BELL = (i) => ({ x: BLK.bell.x + 1.2 + (i % 4) * 3, y: BLK.bell.y + 1.3 + Math.floor(i / 4) * 4, w: 2.4, d: 3.2 });
const OUR_BELL = 5;

function dieBlocks() {
  const it = [];
  const add = (p, svg) => it.push(item(p, svg));
  // PCIe PHY: four lanes, a transmitter and a receiver each, with its coils
  {
    const p = BLK.phy, out = [box(p, Z, 0.8, "hi", "lo")];
    LANES.forEach((y) => {
      for (const s of [-1, 1]) {
        const q = { x: p.x + 0.8, y: y + s * 3.55 - 3.1, w: p.w - 1.6, d: 6.2 };
        out.push(box(q, Z + 0.8, 1, "mid", "none") + L(coil(q.x + 3, q.y + 3.1, 2.3, Z + 1.8), { tone: "mid" }) + L(rows({ x: q.x + 6, y: q.y, w: q.w - 6, d: q.d }, Z + 1.8, 5) + top(q.x + 6, q.y, q.x + 6, q.y + q.d, Z + 1.8), { tone: "lo" }));
      }
    });
    add(p, card("pcie-link", out.join("")));
  }
  // clock PLL in the back corner, spare I/O cells in the front one
  const pll = { x: -44.5, y: -46.5, w: 10.5, d: 21 };
  add(pll, box(pll, Z, 1.2, "mid", "lo") + L(coil(-39.2, -41, 4, Z + 1.2) + coil(-39.2, -31.5, 4, Z + 1.2), { tone: "mid" }));
  const gpio = { x: -44.5, y: 39, w: 27, d: 6.5 };
  add(gpio, box(gpio, Z, 1.2, "mid", "lo") + L(rows(gpio, Z + 1.2, 10, "y"), { tone: "lo" }));
  // NVMe: command fetch and decode, an array of 64-byte command slots
  {
    const p = BLK.nvme, z = Z + 2.6, out = [logic(p, Z, 2.6)];
    const cmd = { x: p.x + 1.2, y: p.y + 1.2, w: p.w - 2.4, d: 14 };
    out.push(area(outline(cmd, z), "sc-pit"), L(outline(cmd, z) + rows(cmd, z, 8), { tone: "mid" }));
    const dec = { x: p.x + 1.2, y: p.y + 17, w: 5, d: 7.6 }, arb = { x: p.x + 7.8, y: p.y + 17, w: 5, d: 7.6 };
    out.push(box(dec, z, 1, "mid", "none"), box(arb, z, 1, "mid", "none"), L(rows(dec, z + 1, 4), { tone: "lo" }), D([at(mid(arb, z + 1))], { size: 0.9, tone: "hi" }));
    add(p, card("nvme", out.join("")));
  }
  // the doorbell registers: a small bank of keys, one per queue
  {
    const p = BLK.bell, out = [box(p, Z, 1, "mid", "lo")];
    for (let i = 0; i < 8; i++) {
      const key = logic(BELL(i), BELL_T, 2.4);
      out.push(i === OUR_BELL ? `<g data-part="bell">${key}${area(outline(BELL(i), BELL_T + 2.4), "sc-now", " data-go")}</g>` : key);
    }
    add(p, card("doorbell", out.join("")));
  }
  // DMA engine: descriptor fifo and four movers
  {
    const p = BLK.dma, z = Z + 2, out = [logic(p, Z, 2)];
    for (let i = 0; i < 4; i++) {
      const q = { x: p.x + 1.2, y: p.y + 1.3 + i * 4.6, w: p.w - 2.4, d: 3.4 };
      out.push(box(q, z, 0.8, "mid", "none") + L([3, 6, 9].map((d) => k.onTop([[q.x + d - 1, q.y], [q.x + d + 0.8, q.y + 1.7], [q.x + d - 1, q.y + 3.4]], z + 0.8, P)).join(""), { tone: "mid" }));
    }
    add(p, card("dma", out.join("")));
  }
  // SRAM write buffer: 8 macros, each with its cell array and its sense-amplifier strip
  {
    const out = [];
    for (let i = 0; i < 8; i++) {
      const m = MACRO(i), a = { x: m.x + 0.7, y: m.y + 0.7, w: m.w - 1.4, d: m.d - 4 };
      out.push({ key: depth(m.x, m.y), svg: box(m, Z, 1.6, "hi", "lo") + L(outline(a, BUF_T) + rows(a, BUF_T, 9) + rows(a, BUF_T, 2, "y"), { tone: "lo" }) + area(outline(a, BUF_T), "sc-now sc-fill", ` data-part="fill"`) });
    }
    add(BLK.buf, card("write-buffer", sorted(out)));
  }
  // three cores, each with its pipeline and its tightly coupled memories
  CORES.forEach((c) => {
    const z = Z + 3.2, out = [logic(c, Z, 3.2)];
    const t1 = { x: c.x + 1.1, y: c.y + 1.1, w: 5.4, d: 8 }, t2 = { x: c.x + 7.5, y: c.y + 1.1, w: 5.4, d: 8 };
    const pipe = { x: c.x + 1.1, y: c.y + 10.6, w: 11.8, d: 3.4 }, alu = { x: c.x + 1.1, y: c.y + 15.3, w: 11.8, d: 3.6 };
    for (const t of [t1, t2]) out.push(L(outline(t, z) + rows(t, z, 6), { tone: "lo" }));
    out.push(box(pipe, z, 0.9, "mid", "none") + L(rows(pipe, z + 0.9, 8, "y"), { tone: "lo" }), box(alu, z, 0.9, "mid", "none"), D([0, 1, 2, 3].map((n) => at([alu.x + 1.9 + n * 2.7, alu.y + 1.8, z + 0.9])), { size: 0.7, tone: "mid" }));
    add(c, card("firmware", out.join("")));
  });
  // FTL: the lookup block next to the DRAM interface (tags in front, cached map segments behind)
  {
    const p = BLK.ftl, z = Z + 2, out = [logic(p, Z, 2)];
    for (let i = 0; i < 3; i++) { const q = { x: p.x + 1.2 + i * 5.1, y: p.y + 1.2, w: 4.4, d: 11.5 }; out.push(L(outline(q, z) + rows(q, z, 8), { tone: "lo" })); }
    const cmp = { x: p.x + 1.2, y: p.y + 14, w: p.w - 2.4, d: 4.6 };
    out.push(box(cmp, z, 1.2, "mid", "none") + L(rows(cmp, z + 1.2, 6, "y") + rows(cmp, z + 1.2, 2), { tone: "lo" }));
    add(p, card("ftl", out.join("")));
  }
  // DRAM PHY: two byte lanes and the command block
  {
    const p = BLK.dphy, out = [box(p, Z, 0.8, "hi", "lo")];
    for (let i = 0; i < 3; i++) { const q = { x: p.x + 0.8, y: p.y + 0.9 + i * 8.6, w: p.w - 1.6, d: 7.8 }; out.push(box(q, Z + 0.8, 0.9, "mid", "none") + L(rows(q, Z + 1.7, i === 1 ? 4 : 8), { tone: "lo" })); }
    add(p, card("dram-cache", out.join("")));
  }
  // AES: a key store, then rounds on a 4 × 4 byte state
  {
    const p = BLK.aes, z = Z + 2.6, out = [logic(p, Z, 2.6)];
    const key = { x: p.x + 1, y: p.y + 1, w: p.w - 2, d: 4.5 };
    out.push(box(key, z, 1, "mid", "none") + L(rows(key, z + 1, 4, "y"), { tone: "lo" }));
    for (let n = 0; n < 4; n++) { const q = { x: p.x + 1, y: p.y + 7 + n * 7, w: p.w - 2, d: 6 }; out.push(area(outline(q, z), "sc-pit"), L(outline(q, z) + rows(q, z, 4) + rows(q, z, 4, "y"), { tone: "mid" })); }
    add(p, card("encryption", out.join("")));
    const scr = { x: 7.5, y: 14.5, w: 8.5, d: 31 };
    add(scr, box(scr, Z, 1.2, "mid", "lo") + L(rows(scr, Z + 1.2, 12), { tone: "lo" }));
  }
  // LDPC: bit nodes on one side, check nodes on the other, the sparse wiring between them
  BLK.ldpc.forEach((p, e) => {
    const z = Z + 3.2, out = [logic(p, Z, 3.2)];
    const n = 10, step = (p.d - 4) / (n - 1), m = 5, cs = (p.d - 7) / (m - 1);
    let w = "";
    for (let i = 0; i < n; i++) for (const j of [(i * 3 + e) % m, (i * 2 + 1) % m]) w += top(p.x + 2, p.y + 2 + i * step, p.x + p.w - 2.2, p.y + 3.5 + j * cs, z);
    out.push(g("sc-net", L(w, { tone: "lo" })));
    out.push(D(Array.from({ length: n }, (_, i) => at([p.x + 2, p.y + 2 + i * step, z])), { size: 1, tone: "hi" }));
    for (let j = 0; j < m; j++) out.push(box({ x: p.x + p.w - 3.2, y: p.y + 2.5 + j * cs, w: 2, d: 2 }, z, 0.8, "hi", "none"));
    add(p, card("ecc-engine", out.join("")));
  });
  // flash channels: a sequencer and an 8-bit PHY each
  CH.forEach((y) => {
    const q = { x: 32, y: y - 6.8, w: 4, d: 13.6 }, h = { x: 37, y: y - 6.8, w: 8.5, d: 13.6 };
    const out = [box(q, Z, 1.6, "hi", "lo") + L(rows(q, Z + 1.6, 4), { tone: "lo" }), box(h, Z, 1.6, "hi", "lo")];
    WIRES.forEach((w) => out.push(box({ x: h.x + 1, y: y + w * 1.4 - 0.55, w: h.w - 2, d: 1.1 }, Z + 1.6, 0.8, "mid", "none")));
    add({ x: 32, y: y - 6.8, w: 13.5, d: 13.6 }, card("flash-interface", out.join("")));
  });
  return sorted(it);
}
function controller() {
  const out = [];
  out.push(`<path class="iso-halo" d="${k.haloOf(SUB, CT, 0, P)}" style="opacity:.5"/>`);
  const { x, y, w, d } = SUB, m = 4;
  // BGA substrate, copper fan-out under the lanes and the channels
  let fan = "";
  PAIRS.forEach((py) => { fan += top(x + m, py - 0.7, DIE.x, py - 0.7, ST) + top(x + m, py + 0.7, DIE.x, py + 0.7, ST); });
  const fanOut = CH.map((c) => WIRES.map((v) => top(DIE.x + DIE.w, c + v * 1.4, x + w, c + v, ST)).join("")).join("");
  let fanD = "";
  for (let i = 0; i < 16; i++) fanD += top(DIE.x + DIE.w, -45.5 + i * 1.6, x + w, -49 + i * 1.55, ST);
  out.push(card("controller", balls(SUB, CT) + g("sc-sub", box(SUB, SZ, SH, "hi", "mid", 0.3, 2)) + L(k.sideSeam(SUB, SZ + 1.4, P, 2), { tone: "faint" })));
  out.push(card("pcie-link", L(fan, { tone: "mid" })), card("flash-interface", L(fanOut, { tone: "mid" })), card("dram-cache", L(fanD, { tone: "mid" })));
  // what is left of the moulding: an L along the two back edges, higher than the die
  const L0 = [[x, y], [x + w, y], [x + w, y + m], [x + m, y + m], [x + m, y + d], [x, y + d]];
  out.push(card("controller", g("sc-wall", ring(L0, ST, MOLD_T - ST, "hi", "mid"))));
  // underfill, then the silicon
  out.push(card("controller", box({ x: DIE.x - 1.4, y: DIE.y - 1.4, w: DIE.w + 2.8, d: DIE.d + 2.8, r: 1.2 }, ST, 0.5, "lo", "none", 0, 2) + g("sc-die", box(DIE, ST + 0.5, DT - ST - 0.5, "hi", "hi")) + L(outline(inset(DIE, 0.8), DT), { tone: "faint" })));
  // the on-chip buses in the gutters
  const bus = [-33.3, -32.6, -16.6, -15.9].map((bx) => top(bx, -24.6, bx, DIE.y + DIE.d - 0.8, DT)).join("") + [-25.4, -24.6].map((by) => top(DIE.x + 0.8, by, 35, by, DT)).join("");
  out.push(L(bus, { tone: "lo" }));
  out.push(dieBlocks());
  // decoupling capacitors on the substrate, in front of the die
  const caps = [];
  for (let i = 0; i < 13; i++) caps.push({ x: -44 + i * 7.2, y: 51.5, w: 3.6, d: 2.2 });
  out.push(card("controller", caps.map((c) => box(c, ST, 1.8, "hi", "none") + area([0, c.w - 1].map((e) => outline({ x: c.x + e, y: c.y, w: 1, d: c.d }, ST + 1.8)).join(""), "sc-pad")).join("")));
  return out.join("");
}

// ---------- the neighbours on the card ----------
const DR_T = CT + 2.2 + 7;
const ROW_N = 9;
const TBL = inset(DRAM, 3.2);
const OUR_ROW = 5;
function dram() {
  const out = [balls(DRAM, CT), g("sc-mold", box(DRAM, CT + 2.2, 7, "hi", "mid", 0.4, 2))];
  const z = DR_T, rh = TBL.d / ROW_N;
  const tbl = [area(outline(TBL, z), "sc-pit")];
  // the opened top: rows of the table, a logical block on the left, its place in the flash on the right
  for (let i = 0; i < ROW_N; i++) {
    const y = TBL.y + i * rh + 0.5, h = rh - 1;
    const row = outline({ x: TBL.x + 0.8, y, w: 10.4, d: h }, z) + outline({ x: TBL.x + 13.2, y, w: TBL.w - 14, d: h }, z);
    tbl.push(area(row, "sc-slot"), L(top(TBL.x + 11.2, y + h / 2, TBL.x + 13.2, y + h / 2, z), { tone: "mid" }));
    if (i === OUR_ROW) tbl.push(area(row, "sc-now", ' data-part="row"'));
  }
  tbl.push(L(outline(TBL, z), { tone: "mid" }));
  return card("dram-cache", out.join("")) + card("mapping-table", tbl.join(""));
}
const BANK = { x: 100, y: -57, w: 24, d: 38 };
function holdup() {
  // six polymer capacitors, polarity stripe and folded terminals
  const it = [];
  for (let c = 0; c < 2; c++) for (let r = 0; r < 3; r++) {
    const p = { x: BANK.x + 1 + c * 12, y: BANK.y + r * 13, w: 10, d: 10.4, r: 0.6 };
    const h = 9, z = CT + 0.8;
    it.push(item(p, box({ x: p.x + 2.2, y: p.y - 0.6, w: 5.6, d: p.d + 1.2 }, CT, 3.2, "hi", "none") + box(p, z, h, "hi", "mid", 0.5, 2) + g("sc-stripe", box({ ...p, d: 2.6, r: 0 }, z + h, 0.05, "mid", "none")) + L(poly([[p.x + 5.5, p.y + 5, z + h], [p.x + 5.5, p.y + 8.4, z + h]]) + poly([[p.x + 3.8, p.y + 6.7, z + h], [p.x + 7.2, p.y + 6.7, z + h]]), { tone: "mid", free: true })));
  }
  return card("power-loss-protection", sorted(it));
}
function nand() {
  // a NAND package cut at its front corner: eight dies stacked in a staircase
  const { x, y, w, d } = NAND, z = CT + 2.2, out = [];
  out.push(balls(NAND, CT), g("sc-sub", box(NAND, z, 1.6, "hi", "mid", 0, 2)));
  const cx = x + 19, cy = y + 29, h = 11.5, zb = z + 1.6;
  const mold = [[x, y], [x + w, y], [x + w, cy], [cx, cy], [cx, y + d], [x, y + d]];
  const zt = zb + h;
  // the data-matrix code etched on the moulding
  const code = [];
  for (let c = 0; c < 9; c++) for (let r = 0; r < 9; r++) if (c === 0 || r === 8 || (c * 7 + r * 5 + c * r) % 3 === 0) code.push(outline({ x: x + 5.5 + c * 0.95, y: y + 34 + r * 0.95, w: 0.95, d: 0.95 }, zt));
  const stack = [];
  for (let i = 0; i < 8; i++) {
    const s = i * 1.5;
    stack.push(g("sc-die", box({ x: cx - 4, y: cy - 4, w: x + w - 4 - cx + 4 - s, d: y + d - 4 - cy + 4 }, zb + i * 1.15, 1.15, "hi", "lo")));
  }
  out.push(stack.join(""));
  const tz = zb + 9.2, tp = { x: cx, y: cy, w: x + w - 4 - cx - 10.5, d: y + d - 4 - cy };
  out.push(L(rows(tp, tz, 4) + rows(tp, tz, 2, "y"), { tone: "lo" }));
  out.push(g("sc-wall", ring(mold, zb, h, "hi", "mid")));
  out.push(L([0, 1, 2].map((i) => top(x + 6, y + 8 + i * 5, x + 6 + [24, 32, 16][i], y + 8 + i * 5, zt)).join(""), { tone: "mid", free: true }) + L(k.ring(x + 5, y + d - 6, 1.7, zt, P, 20), { tone: "mid" }) + area(code.join(""), "sc-pad"));
  return out.join("");
}
function onCard() {
  const it = [];
  it.push({ key: depth(1, 0), svg: controller() });
  it.push(item(DRAM, dram()), item(BANK, holdup()), item(NAND, nand()));
  return sorted(it);
}

// ---------- paths ----------
const chipIn = (y, z) => [[CF, y, z], [DF, y, DS_H], [DS.x + DS.w, y, DS_H], [DS.x + DS.w, y, 0]];
const laneIn = (y) => [[SLOT.x, y, 0], [SLOT.x, y, SLOT_H], [SLOT.x + SLOT.w, y, SLOT_H], [SLOT.x + SLOT.w, y, CT], [SUB.x, y, CT], [SUB.x, y, MOLD_T], [SUB.x + 5, y, MOLD_T], [DIE.x, y, DT], [-40, y, DT + 1.8]];
const back = (list) => [...list].reverse();
const bell = mid(BELL(OUR_BELL), BELL_T + 2.4), SQ = [CF, CHIP_Y[0] + 3, RING_Z(NOW) + 1.5], CQ = [CF, CHIP_Y[0] - 9.4, RING_Z(NOW) + 1.5];
const PATHS = {
  // the doorbell write comes in, then the controller goes and reads the command in its queue
  s05: [[DS.x + DS.w, LANES[1], 0], ...laneIn(LANES[1]), [-32.9, LANES[1], DT], [-32.9, bell[1], DT], bell, [-24.5, 0, Z + 3.6], [-32.9, LANES[2], DT], ...back(laneIn(LANES[2])), [-86, LANES[2], 0], [-86, SQ[1], 0], ...back(chipIn(SQ[1], SQ[2]))],
  s06: [...chipIn(CHIP_Y[2], 40), [-86, CHIP_Y[2], 0], [-86, LANES[2], 0], ...laneIn(LANES[2]), [-32.9, LANES[2], DT], [-32.9, 27, DT], mid(BLK.dma, Z + 2.8), [-16.3, 27, DT], mid(MACRO(4), BUF_T)],
  s07: [mid(MACRO(4), BUF_T), [-16.3, 27, DT], mid(BLK.dma, Z + 2.8), [-32.9, LANES[3], DT], ...back(laneIn(LANES[3])), [-86, LANES[3], 0], [-86, CQ[1], 0], ...back(chipIn(CQ[1], CQ[2]))],
  s08: [mid(CORES[0], Z + 4.1), mid(CORES[1], Z + 4.1), mid(CORES[2], Z + 4.1), mid(BLK.ftl, Z + 2), mid(BLK.dphy, Z + 1.7), [DIE.x + DIE.w, -34, ST], [EDGE, -38, ST], [EDGE, -38, CT], [DRAM.x, -38, CT], [DRAM.x, -38, DR_T], [TBL.x + 4, TBL.y + (OUR_ROW + 0.5) * (TBL.d / ROW_N), DR_T], [TBL.x + TBL.w - 5, TBL.y + (OUR_ROW + 0.5) * (TBL.d / ROW_N), DR_T]],
  s09: [mid(MACRO(1), BUF_T), [BLK.aes.x + 4.2, -13, Z + 2.6], [BLK.aes.x + 4.2, 8, Z + 2.6], [17.2, 8, DT], [20.5, 8, Z + 3.2], [27.5, 0, Z + 3.2], [20.5, -6, Z + 3.2], [27.5, -10, Z + 3.2], [34, CH[0], Z + 1.6]],
  s10: [[34, CH[2], Z + 1.6], [41, CH[2], Z + 2.4], [DIE.x + DIE.w, CH[2], ST], [EDGE, CH[2], ST], [EDGE, CH[2], CT], [NAND.x, CH[2], CT, "hide"], [88, CH[2], CT + 13], [98, CH[2] + 6, CT + 13]],
};

const down = J.k.axisVector(P, [0, 0, -1]);
J.write({
  file: "controller",
  fig: "Fig 2",
  title: "Dans le contrôleur",
  label:
    "L'extrémité d'un SSD M.2 enfichée dans son connecteur, devant une barrette de RAM du PC. Sur la barrette, deux puces ouvertes montrent les files de commandes et de réponses, une troisième les 4 Kio à écrire. Sur la carte du SSD, le boîtier du contrôleur est ouvert : sa puce de silicium montre les quatre voies PCI Express, le bloc NVMe et ses registres de sonnette, le moteur DMA, le tampon SRAM, trois cœurs et le bloc FTL, le chiffrement AES, les deux moteurs LDPC et les quatre canaux vers la flash. À côté : la puce de DRAM ouverte sur la table de correspondance, six condensateurs de secours et un boîtier de flash coupé dans un coin. Chaque étape allume les blocs qui travaillent et fait courir la commande ou les données entre eux.",
  caption:
    "Le contrôleur d'un SSD M.2, boîtier ouvert, devant la RAM du PC : à gauche les quatre voies PCI Express, au centre le tampon SRAM, à droite les quatre canaux de 8 fils qui partent vers la flash. Le contrôleur est agrandi par rapport à ses voisins, son plan est simplifié, et le processeur du PC, entre la RAM et le connecteur, n'est pas dessiné. Les condensateurs de secours équipent surtout les SSD d'entreprise.",
  body: [host(), m2card(), socket(), onCard()],
  paths: PATHS,
  readouts: {
    s05: "commande 64 o · sonnette 4 o",
    s06: "4 096 o = 8 × 512 o",
    s07: "réponse 16 o · ≈ 10 à 20 µs",
    s08: "4 o de table par 4 Kio · 1 To ≈ 1 Go",
    s09: "AES puis LDPC · ≈ + 10 %",
    s10: "4 canaux × 8 fils · 1 à 3,6 Go/s",
  },
  holds: { s05: 1.2, s06: 1.8, s07: 1.4, s08: 1.2 },
  anchors: {
    queues: [CF, CHIP_Y[0] + 3, CZ1 - 4],
    nvme: [BLK.nvme.x + 7, BLK.nvme.y + 8, Z + 2.6],
    doorbell: bell,
    dma: mid(BLK.dma, Z + 2.8),
    "pcie-link": [SLOT.x + 8, SLOT.y + 40, SLOT_H],
    "write-buffer": [BLK.buf.x + 15, BLK.buf.y + 4, BUF_T],
    "power-loss-protection": [BANK.x + 18, BANK.y + 31, CT + 9.8],
    firmware: [CORES[1].x + 4, CORES[1].y + 4, Z + 3.2],
    ftl: [BLK.ftl.x + 9, BLK.ftl.y + 4, Z + 2],
    "dram-cache": [DRAM.x + 2, DRAM.y + 2, DR_T],
    "mapping-table": [TBL.x + 20, TBL.y + TBL.d - 4, DR_T],
    encryption: [BLK.aes.x + 4.2, BLK.aes.y + 3, Z + 3.6],
    "ecc-engine": [BLK.ldpc[0].x + 5.5, BLK.ldpc[0].y + 3, Z + 3.2],
    "flash-interface": [41, CH[2], Z + 2.4],
    controller: [SUB.x + 2.5, SUB.y + 20, MOLD_T],
  },
  extraCss: `<style>
.sc-pcb .iso-top{fill:var(--anatomy-shade-3)}
.sc-die .iso-top{fill:var(--anatomy-shade-1)}
.sc-logic .iso-top{fill:color-mix(in srgb,var(--anatomy-top) 64%,var(--anatomy-mid))}
.sc-chip .iso-shade,.sc-chip .iso-top{fill:var(--anatomy-top)}
.sc-dimm .iso-shade{fill:var(--anatomy-shade-2)}
.sc-sub .iso-top{fill:color-mix(in srgb,var(--anatomy-top) 80%,var(--anatomy-mid))}
.sc-sock .iso-shade{fill:var(--anatomy-shade-2)}
.sc-wall .iso-shade[data-shade="0"],.sc-wall .iso-shade[data-shade="1"]{fill:var(--anatomy-shade-2)}
.sc-pit{fill:var(--anatomy-shade-0);transition:fill .45s}
.sc-under{fill:var(--anatomy-shade-0)}
.sc-gold,.sc-pad{fill:var(--anatomy-mid);transition:fill .45s}
.sc-slot{fill:var(--anatomy-top);stroke:var(--anatomy-mid);stroke-width:.6px;transition:fill .45s}
.sc-stripe .iso-top{fill:var(--anatomy-mid)}
.sc-now{fill:var(--anatomy-lit);opacity:0;transition:opacity .25s}
.hwf-card[data-on] .sc-now[data-go]{opacity:.92}
.hwf-card[data-on] .sc-fill[data-go]{opacity:.4}
.hwf-card[data-on] .sc-net .iso-line{stroke:var(--anatomy-mid)}
.hwf-card[data-on] .sc-slot{fill:var(--anatomy-lit-top);stroke:var(--anatomy-hi)}
.hwf-card[data-on] .sc-gold{fill:var(--anatomy-lit)}
.hwf-card[data-on] .sc-pit{fill:var(--anatomy-lit-shade)}
@media (prefers-reduced-motion:reduce){.sc-now{transition:none}}
</style>`,
  extraLive: `
const part = (n) => svg.querySelector('[data-part="' + n + '"]');
const bell = part("bell"), sq = part("sq"), cq = part("cq"), row = part("row");
const fills = [...svg.querySelectorAll('[data-part="fill"]')];
const DOWN = ${JSON.stringify(down)};
const BELL_AT = ${JSON.stringify(at(bell))};
// where on the path of the first step the pulse reaches the doorbell
let bellD = 0;
{ const p = STEPS[0].path; let acc = 0, best = 1e9; for (let i = 0; i < p.length; i++) { if (i) acc += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); const e = Math.hypot(p[i][0] - BELL_AT[0], p[i][1] - BELL_AT[1]); if (e < best) { best = e; bellD = acc; } } }
const go = (el, on) => { if (el.hasAttribute("data-go") !== on) el.toggleAttribute("data-go", on); };
function phaseFrame({ index, d, calm, after }) {
  // the key goes down as the number is written, and stays down until the command is read
  const press = index !== 0 || calm ? 0 : Math.max(0, Math.min(1, (d - bellD + 10) / 10)) * (after > 0 ? Math.max(0, 1 - after / 0.3) : 1);
  bell.setAttribute("transform", "translate(" + (DOWN[0] * press * 1.8).toFixed(2) + " " + (DOWN[1] * press * 1.8).toFixed(2) + ")");
  go(sq, index === 0);
  go(cq, index === 2 && (calm || after >= 0));
  go(row, index === 3 && (calm || after >= 0));
  // the eight packets land one after the other in the buffer
  fills.forEach((el, i) => go(el, index === 2 || (index === 1 && (calm || after >= i * 0.11))));
}
`,
  en: {
    title: "Inside the controller",
    readouts: {
      s05: "64 B command · 4 B doorbell",
      s06: "4,096 B = 8 × 512 B",
      s07: "16 B answer · ≈ 10 to 20 µs",
      s08: "4 B of table per 4 KiB · 1 TB ≈ 1 GB",
      s09: "AES then LDPC · ≈ + 10 %",
      s10: "4 channels × 8 wires · 1 to 3.6 GB/s",
    },
    label:
      "The end of an M.2 SSD plugged into its socket, in front of a RAM module of the PC. On the module, two opened chips show the command and answer queues, a third one the 4 KiB to write. On the SSD card, the controller package is opened: its silicon die shows the four PCI Express lanes, the NVMe block and its doorbell registers, the DMA engine, the SRAM buffer, three cores and the FTL block, the AES encryption, the two LDPC engines and the four channels to the flash. Beside it: the DRAM chip opened on the mapping table, six hold-up capacitors and a flash package cut at one corner. Each step lights the blocks at work and runs the command or the data between them.",
    caption:
      "The controller of an M.2 SSD, its package opened, in front of the PC's RAM: on the left the four PCI Express lanes, in the middle the SRAM buffer, on the right the four 8-wire channels that leave for the flash. The controller is enlarged next to its neighbours, its floor plan is simplified, and the PC's processor, between the RAM and the socket, is not drawn. Hold-up capacitors are found mostly on enterprise SSDs.",
  },
});
