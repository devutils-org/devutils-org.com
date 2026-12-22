// Phase « La passerelle et le cloud » of the embedded journey: on the bench, the closed
// thermostat, the gateway board (Linux SoC, RAM, eMMC, Bluetooth module, Ethernet jack),
// the home router and, at the back, a 1U server standing for the cloud.
import { journey, LANG } from "../journey.mjs";
const t = (fr, en) => (LANG === "en" ? en : fr);
import { bench, wavesSvg, wavesLive, WAVE_CSS } from "./parts/thermostat.js";

const BENCH = { x: -160, y: -124, w: 320, d: 262, r: 10 };
const SRV = { x: -30, y: -112, w: 170, d: 56, r: 2 };
const SRV_H = 17;
const RT = { x: -146, y: -24, w: 86, d: 60, r: 6 };
const RT_H = 14;
const GW = { x: 0, y: 6, w: 130, d: 86, r: 4 };
const GZ = 6; // board bottom, on standoffs
const GT = GZ + 1.6; // board top
const TH = { x: -142, y: 76, w: 72, d: 52, r: 12 }; // the closed thermostat
const TH_H = 12;

const SOC = { x: 46, y: 30, w: 24, d: 24, r: 1 };
const RAM = { x: 78, y: 30, w: 22, d: 14, r: 0.6 };
const EMMC = { x: 78, y: 54, w: 20, d: 14, r: 0.6 };
const BLE = { x: 14, y: 60, w: 24, d: 20, r: 0.8 };
const RJ = { x: 2, y: 18, w: 22, d: 24, r: 0.8 }; // Ethernet jack, at the board's back-left corner
const XT = { x: 50, y: 60, w: 8, d: 4, r: 1.5 };

const J = await journey({
  page: "embedded",
  phase: "passerelle-et-cloud",
  fit: [[BENCH.x, BENCH.y, 0], [BENCH.x + BENCH.w, BENCH.y, 0], [BENCH.x, BENCH.y + BENCH.d, 0], [BENCH.x + BENCH.w, BENCH.y + BENCH.d, 0], [BENCH.x, BENCH.y + BENCH.d, -14], [BENCH.x + BENCH.w, BENCH.y + BENCH.d, -14], [RT.x + 10, RT.y + 4, 60]],
  azimuth: 48,
  elevation: 38,
});
const { k, P, at, S, L, D, poly, card, centre } = J;
const c = centre;

function cable(pts, lift = 10) {
  // a soft cable through the given floor points, sagging onto the bench between them
  const out = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[i], b = pts[i + 1];
    for (let s = 0; s <= 12; s++) {
      if (i > 0 && s === 0) continue;
      const t = s / 12;
      out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t + Math.sin(Math.PI * t) * lift]);
    }
  }
  return out;
}

function server() {
  const out = [`<path class="iso-halo" d="${k.haloOf(SRV, 0, SRV_H, P)}"/>`];
  out.push(S(k.slabOf(SRV, 0, SRV_H, P, 2, 0.6), { tone: "mid" }));
  // vent slots on the lid
  const v = [];
  for (let i = 0; i < 12; i++) v.push(k.lineOnTop([SRV.x + 70 + i * 6, SRV.y + 8], [SRV.x + 70 + i * 6, SRV.y + 32], SRV_H, P));
  out.push(L(v.join(""), { tone: "faint" }));
  // front bezel (y = SRV.y + SRV.d): drive bays, LEDs
  const f = SRV.y + SRV.d;
  const front = k.sideMatrix([0, f], 0, P, "left");
  const bays = [];
  for (let i = 0; i < 4; i++) bays.push(`<rect x="${SRV.x + 8 + i * 26}" y="${-SRV_H + 4}" width="22" height="10" rx="1"/>`);
  out.push(`<g transform="${front}" class="hwf-bezel">${bays.join("")}</g>`);
  out.push(D([at([SRV.x + 126, f, 10]), at([SRV.x + 134, f, 10]), at([SRV.x + 142, f, 10])], { size: 0.8, tone: "hi" }));
  out.push(k.faceTextSvg(k.topMatrix([SRV.x + 6, SRV.y + 48], SRV_H, P, "x"), "broker MQTT · device shadow", { size: 4, tone: "lo" }));
  return out.join("");
}

function router() {
  const out = [`<path class="iso-halo" d="${k.haloOf(RT, 0, RT_H, P)}"/>`];
  // three antennas standing at the back edge, drawn first (behind)
  for (const x of [RT.x + 14, RT.x + 43, RT.x + 72]) out.push(S(k.cylinder(x, RT.y + 6, 2.6, RT_H, 46, P, 18, 0.6), { tone: "hi" }));
  out.push(S(k.slabOf(RT, 0, RT_H, P, 6, 1), { tone: "mid" }));
  out.push(L(k.planOutline(k.insetPlan(RT, 6), RT_H, P, 4), { tone: "faint" }));
  // LEDs on the front of the lid
  out.push(card("distributed-intermittent", D([0, 1, 2, 3, 4].map((i) => at([RT.x + 16 + i * 12, RT.y + RT.d - 6, RT_H])), { size: 0.9, tone: "hi" })));
  out.push(k.faceTextSvg(k.topMatrix([RT.x + 12, RT.y + 30], RT_H, P, "x"), t("box internet", "internet box"), { size: 4.4, tone: "lo" }));
  return out.join("");
}

function thermostatClosed() {
  const out = [`<path class="iso-halo" d="${k.haloOf(TH, 0, TH_H, P)}"/>`];
  out.push(S(k.slabOf(TH, 0, TH_H, P, 8, 2), { tone: "hi" }));
  const scr = { x: TH.x + 12, y: TH.y + 10, w: 48, d: 26, r: 2 };
  out.push(S(k.slabOf(scr, TH_H, 0.3, P, 3), { tone: "lo", crease: "none" }));
  out.push(k.faceTextSvg(k.topMatrix([scr.x + 6, scr.y + 18], TH_H + 0.3, P, "x"), t("21,4°", "21.4°"), { size: 13, tone: "hi" }));
  out.push(D([at([TH.x + 36, TH.y + 44, TH_H])], { size: 1.2, tone: "mid" }));
  return out.join("");
}

function gateway() {
  const out = [];
  for (const [x, y] of k.corners(GW, 5)) out.push(S(k.cylinder(x, y, 2.4, 0, GZ, P, 14), { tone: "lo" }));
  out.push(S(k.slabOf(GW, GZ, GT - GZ, P, 4, 0.3), { tone: "mid", crease: "faint" }));
  const holes = k.corners(GW, 5);
  out.push(L(holes.map(([x, y]) => k.ring(x, y, 2.2, GT, P, 14)).join(""), { tone: "lo" }));
  // traces between the parts
  const tr = (pts) => poly(pts.map(([x, y]) => [x, y, GT]));
  out.push(L(tr([[SOC.x + SOC.w, 36], [RAM.x, 36]]) + tr([[SOC.x + SOC.w, 40], [RAM.x, 40]]) + tr([[SOC.x + SOC.w, 50], [74, 50], [74, 60], [EMMC.x, 60]]) + tr([[BLE.x + BLE.w, 70], [44, 70], [44, 50], [SOC.x, 50]]) + tr([[RJ.x + RJ.w, 30], [SOC.x, 34]]), { tone: "faint" }));
  // 40-pin header along the far edge
  out.push(D(Array.from({ length: 40 }, (_, i) => at([GW.x + 20 + (i % 20) * 4.4, GW.y + 4 + Math.floor(i / 20) * 4, GT])), { size: 0.5, tone: "lo" }));
  const items = [];
  const chip = (p, h, tone, ids, txt) => {
    const s = [S(k.slabOf(p, GT, h, P, 2, 0.3), { tone, crease: "faint" })];
    if (txt) s.push(k.faceTextSvg(k.topMatrix([p.x + 2, p.y + p.d - 2.5], GT + h, P, "x"), txt, { size: 2.8, tone: "lo" }));
    items.push({ key: k.depthOf([p.x + p.w / 2, p.y + p.d / 2, 0], P), svg: card(ids, s.join("")) });
  };
  chip(RJ, 13, "hi", "c-mqtt c-tcp-ip", "");
  chip(SOC, 1.6, "mid", "c-embedded-linux c-kernel-userspace c-device-tree data-timestamping", "SoC ARM");
  chip(RAM, 1.2, "mid", "c-kernel-userspace", "LPDDR4");
  chip(EMMC, 1.2, "mid", "distributed-store-forward c-device-tree", "eMMC");
  chip(BLE, 2.6, "hi", "c-embedded-linux", "BT 5.2");
  chip(XT, 1.4, "hi", "distributed-clock-sync data-timestamping", "");
  chip({ x: 112, y: 70, w: 12, d: 10, r: 1 }, 4, "lo", "c-embedded-linux", ""); // USB-C power
  items.sort((a, b) => a.key - b.key);
  out.push(...items.map((i) => i.svg));
  // the RJ45 opening, on the jack's left face
  out.push(`<g transform="${k.sideMatrix([RJ.x, 0], 0, P, "right")}"></g>`);
  return out.join("");
}

const ETH = cable([[RJ.x, RJ.y + 12, GT + 5], [-30, 26, 0], [RT.x + RT.w, RT.y + 30, 5]], 4);
const WAN = cable([[RT.x + 30, RT.y, 5], [RT.x + 30, SRV.y + SRV.d + 10, 0], [SRV.x + 40, SRV.y + SRV.d, 8]], 3);
const thTop = c(TH, TH_H);
const bleC = c(BLE, GT + 2.6);
const socC = c(SOC, GT + 1.6);
const emmcC = c(EMMC, GT + 1.2);
const rjC = [RJ.x + RJ.w / 2, RJ.y + RJ.d / 2, GT + 13];
const rtC = c(RT, RT_H);
const srvC = [SRV.x + 50, SRV.y + 30, SRV_H];

const PATHS = {
  "reception-passerelle": [thTop, [thTop[0], thTop[1], 30, "hide"], [bleC[0], bleC[1], 30, "show"], bleC, [44, 70, GT], [44, 50, GT], socC, [SOC.x + 4, SOC.y + 4, GT + 1.6], socC],
  mqtt: [socC, [SOC.x, 34, GT], [RJ.x + RJ.w, 30, GT], rjC, ...ETH.slice().reverse(), rtC, ...WAN, srvC],
  "jumeau-numerique": [[XT.x + 4, XT.y + 2, GT + 1.4], socC, rjC, ...ETH.slice().reverse(), rtC, ...WAN, srvC, [SRV.x + 130, SRV.y + 40, SRV_H]],
  "connexion-intermittente": [socC, [SOC.x + SOC.w, 50, GT], [74, 50, GT], [74, 60, GT], emmcC, [74, 60, GT], [74, 50, GT], socC, rjC, ...ETH.slice().reverse(), rtC],
};
const READOUT = {
  "reception-passerelle": "≈ ms · du pilote au programme",
  mqtt: "TLS sur TCP · ≈ dizaines de ms",
  "jumeau-numerique": "horodaté par la passerelle (NTP)",
  "connexion-intermittente": "file d'attente · secondes à heures",
};

J.write({
  en: {
    title: "The gateway and the cloud",
    readouts: { "reception-passerelle": "≈ ms · from driver to program", mqtt: "TLS over TCP · ≈ tens of ms", "jumeau-numerique": "timestamped by the gateway (NTP)", "connexion-intermittente": "queue · seconds to hours" },
    label:
      "On the bench, front left, the thermostat closed in its shell, its screen showing 21.4°. In the middle, the gateway board on four standoffs: an ARM system-on-chip, LPDDR4 memory, eMMC storage, a Bluetooth module, a crystal, a USB-C power socket and an Ethernet jack. A cable runs from the jack to the internet box with its three antennas, and another from the box to a 1U server at the back, standing for the cloud. Each step lights the parts at work, with their names, and runs the message between them.",
    caption:
      "The thermostat's packet reaches the gateway's Bluetooth module; Linux passes it to the gateway program, which publishes it over MQTT through the internet box to a broker in the cloud, where the device's digital twin is updated. If the link drops, the gateway queues the readings on its eMMC.",
  },
  file: "passerelle",
  fig: "Fig 4",
  title: "La passerelle et le cloud",
  label:
    "Sur l'établi, devant à gauche, le thermostat fermé dans son boîtier, son écran affiche 21,4°. Au milieu, la carte de la passerelle sur quatre entretoises : un système sur puce ARM, de la mémoire LPDDR4, un stockage eMMC, un module Bluetooth, un quartz, une prise d'alimentation USB-C et une prise Ethernet. Un câble va de la prise à la box internet et ses trois antennes, un autre de la box à un serveur 1U au fond, qui figure le cloud. Chaque étape allume les composants qui travaillent, avec leur nom, et fait courir le message entre eux.",
  caption:
    "Le paquet du thermostat arrive au module Bluetooth de la passerelle ; Linux le remonte jusqu'au programme de la passerelle, qui le publie en MQTT à travers la box vers un courtier dans le cloud, où le jumeau numérique de l'objet est mis à jour. Si le lien tombe, la passerelle garde les mesures en file sur son eMMC.",
  body: [
    bench(J, BENCH),
    card("distributed-iot-cloud distributed-device-shadow c-mqtt", server()),
    L(poly(WAN), { tone: "mid" }),
    card("c-tcp-ip distributed-intermittent", router()),
    L(poly(ETH), { tone: "mid" }),
    gateway(),
    thermostatClosed(),
    wavesSvg(3),
  ],
  paths: PATHS,
  readouts: READOUT,
  holds: { "reception-passerelle": 1.6 },
  anchors: {
    "c-embedded-linux": socC,
    "c-kernel-userspace": c(RAM, GT + 1.2),
    "c-device-tree": [SOC.x + 4, SOC.y + 20, GT + 1.6],
    "c-mqtt": rjC,
    "c-tcp-ip": [RT.x + 60, RT.y + 30, RT_H],
    "distributed-iot-cloud": srvC,
    "distributed-device-shadow": [SRV.x + 130, SRV.y + 40, SRV_H],
    "data-timestamping": [SOC.x + 20, SOC.y + 4, GT + 1.6],
    "distributed-clock-sync": c(XT, GT + 1.4),
    "distributed-intermittent": [RT.x + 40, RT.y + RT.d - 6, RT_H],
    "distributed-store-forward": emmcC,
  },
  extraCss: `${WAVE_CSS}<style>
.hwf-bezel rect{fill:var(--anatomy-shade-1);stroke:var(--anatomy-lo);stroke-width:.5px}
</style>`,
  extraLive: `${wavesLive("bleWaves", at(thTop).map((v) => +v.toFixed(1)), [0], { rx: 150, ry: 80 })}
function phaseFrame(ctx) { bleWaves(ctx); }
`,
});
