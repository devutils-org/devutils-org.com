// Phase « La mise à jour de la nuit » of the embedded journey: the thermostat's board on
// the bench with its microcontroller's flash drawn exploded above it (MCUboot and its key,
// slot A, slot B, log), the gateway sending the image, and at the back a row of
// thermostats of the fleet, one of them in the first 1 %.
import { journey, LANG } from "../journey.mjs";
const t = (fr, en) => (LANG === "en" ? en : fr);
import { thermostat, bench, wavesSvg, wavesLive, WAVE_CSS, MCU, PB } from "./parts/thermostat.js";

const O = [-26, 34]; // where the thermostat sits
const BENCH = { x: -160, y: -150, w: 330, d: 300, r: 10 };
const FZ = 118; // height of the exploded flash
const FL = { x: -132, y: -96, w: 216, d: 96, r: 3 };
const FL_H = 3;
const GW = { x: 104, y: -70, w: 56, d: 44, r: 4 };
const GW_H = 22;
const FLEET = Array.from({ length: 10 }, (_, i) => ({ x: -150 + i * 31, y: -142, w: 25, d: 20, r: 5 }));

const J = await journey({
  page: "embedded",
  phase: "la-mise-a-jour",
  fit: [[BENCH.x, BENCH.y, 0], [BENCH.x + BENCH.w, BENCH.y, 0], [BENCH.x, BENCH.y + BENCH.d, 0], [BENCH.x + BENCH.w, BENCH.y + BENCH.d, 0], [BENCH.x, BENCH.y + BENCH.d, -14], [BENCH.x + BENCH.w, BENCH.y + BENCH.d, -14], [FL.x, FL.y, FZ + 8], [FL.x + FL.w, FL.y, FZ + 8]],
  azimuth: 48,
  elevation: 38,
});
const { k, P, at, S, L, D, poly, card, centre } = J;
const T = thermostat(J, O, { mcu: "c-mcu firmware-mcuboot c-bootloader c-secure-boot firmware-watchdog distributed-bricking" });

// the flash map, split into regions along x
const part = (x0, x1) => ({ x: FL.x + 3 + (FL.w - 6) * x0, y: FL.y + 4, w: (FL.w - 6) * (x1 - x0) - 2, d: FL.d - 8, r: 1 });
const BOOT = part(0, 0.16);
const SLOT_A = part(0.16, 0.56);
const SLOT_B = part(0.56, 0.94);
const LOG = part(0.94, 1);
const KEY = { x: BOOT.x + 4, y: BOOT.y + BOOT.d - 24, w: BOOT.w - 8, d: 18, r: 1.5 };
const TOP = FZ + FL_H;

function flashMap() {
  const out = [];
  // exploded-view guides from the chip up to the plate
  const mz = PB + 1.5;
  const m = [[MCU.x, MCU.y], [MCU.x + MCU.w, MCU.y], [MCU.x + MCU.w, MCU.y + MCU.d], [MCU.x, MCU.y + MCU.d]].map(([x, y]) => [x + O[0], y + O[1]]);
  const f = [[FL.x, FL.y], [FL.x + FL.w, FL.y], [FL.x + FL.w, FL.y + FL.d], [FL.x, FL.y + FL.d]];
  out.push(L(m.map((p, i) => poly([[p[0], p[1], mz], [f[i][0], f[i][1], FZ]])).join(""), { tone: "faint", dashed: true }));
  out.push(S(k.slabOf(FL, FZ, FL_H, P, 2, 0.3), { tone: "lo" }));
  const region = (p, tone, ids, txt, sub) => {
    const g = [S(k.slabOf(p, TOP, 0.6, P, 2), { tone, crease: "none" })];
    const rows = [];
    for (let i = 1; i < 7; i++) rows.push(k.lineOnTop([p.x + 1, p.y + (i * p.d) / 7], [p.x + p.w - 1, p.y + (i * p.d) / 7], TOP + 0.6, P));
    g.push(L(rows.join(""), { tone: "faint" }));
    if (txt) g.push(k.faceTextSvg(k.topMatrix([p.x + 2, p.y + 10], TOP + 0.6, P, "x"), txt, { size: 6, tone: "hi" }));
    if (sub) g.push(k.faceTextSvg(k.topMatrix([p.x + 2, p.y + 18], TOP + 0.6, P, "x"), sub, { size: 4.6, tone: "mid" }));
    return card(ids, g.join(""));
  };
  out.push(region(BOOT, "mid", "firmware-mcuboot c-bootloader c-secure-boot", "boot", ""));
  out.push(card("c-root-of-trust security-chain-of-trust", S(k.slabOf(KEY, TOP + 0.6, 1, P, 1), { tone: "hi" }) + k.faceTextSvg(k.topMatrix([KEY.x + 2, KEY.y + 12], TOP + 1.6, P, "x"), t("clé", "key"), { size: 5, tone: "lo" })));
  out.push(region(SLOT_A, "mid", "firmware-ota-ab distributed-ab-partition distributed-bricking", "slot A", t("v2.3 · en service", "v2.3 · running")));
  out.push(region(SLOT_B, "mid", "firmware-ota-ab distributed-ab-partition security-signed-update memory-flash-wear", "slot B", t("v2.4 · à l'essai", "v2.4 · on trial")));
  out.push(region(LOG, "lo", "memory-flash-wear", "", ""));
  // the download filling slot B, chunk by chunk (animated by the hooks)
  const chunks = [];
  for (let i = 0; i < 12; i++) {
    const c = { x: SLOT_B.x + 1 + (i % 6) * ((SLOT_B.w - 2) / 6), y: SLOT_B.y + 30 + Math.floor(i / 6) * 26, w: (SLOT_B.w - 2) / 6 - 1.6, d: 22, r: 0.6 };
    chunks.push(`<g class="hwf-chunk">${S(k.slabOf(c, TOP + 0.6, 0.5, P, 1), { tone: "hi", crease: "none" })}</g>`);
  }
  out.push(`<g data-part="chunks">${chunks.join("")}</g>`);
  out.push(k.faceTextSvg(k.topMatrix([FL.x + 4, FL.y + FL.d + 9], FZ, P, "x"), t("flash interne · 1 Mo", "internal flash · 1 MB"), { size: 6, tone: "mid" }));
  return out.join("");
}

function gateway() {
  const out = [`<path class="iso-halo" d="${k.haloOf(GW, 0, GW_H, P)}"/>`];
  out.push(S(k.slabOf(GW, 0, GW_H, P, 6, 1), { tone: "mid" }));
  out.push(L(Array.from({ length: 8 }, (_, i) => k.lineOnTop([GW.x + 10, GW.y + 8 + i * 3.6], [GW.x + 30, GW.y + 8 + i * 3.6], GW_H, P)).join(""), { tone: "faint" }));
  out.push(D([at([GW.x + 44, GW.y + 36, GW_H])], { size: 1, tone: "hi" }));
  out.push(k.faceTextSvg(k.topMatrix([GW.x + 6, GW.y + 40], GW_H, P, "x"), t("passerelle", "gateway"), { size: 4, tone: "lo" }));
  return out.join("");
}

function fleet() {
  return FLEET.map((p, i) => {
    const g = [
      `<path class="iso-halo" d="${k.haloOf(p, 0, 8, P)}"/>`,
      S(k.slabOf(p, 0, 8, P, 6, 1.2), { tone: i === 8 ? "hi" : "mid" }),
      S(k.slabOf({ x: p.x + 5, y: p.y + 4, w: p.w - 10, d: 9, r: 1 }, 8, 0.3, P, 2), { tone: "lo", crease: "none" }),
    ];
    return i === 8 ? card("c-ota distributed-ota-rollout distributed-fleet-observability", g.join("")) : card("distributed-fleet-observability", g.join(""));
  }).join("");
}

const sp = T.spots;
const gwTop = [GW.x + 44, GW.y + 36, GW_H];
const mcuTop = sp.mcu;
const up = (p) => [p[0], p[1], TOP + 0.6];
const cB = up(centre(SLOT_B, 0)), cA = up(centre(SLOT_A, 0)), cBoot = up(centre(BOOT, 0)), cKey = up(centre(KEY, 0));
const fleetC = (i) => centre(FLEET[i], 8);

const PATHS = {
  "deploiement-progressif": [fleetC(9), fleetC(8), [fleetC(8)[0], fleetC(8)[1], 30], [gwTop[0], gwTop[1], 30], gwTop, [gwTop[0], gwTop[1], 30, "hide"], [sp.ant[0], sp.ant[1], 20, "show"], sp.ant],
  telechargement: [gwTop, [gwTop[0], gwTop[1], 30, "hide"], [sp.ant[0], sp.ant[1], 20, "show"], sp.ant, sp.antFeed, mcuTop, [mcuTop[0], mcuTop[1], TOP, "hide"], [SLOT_B.x + 4, SLOT_B.y + 41, TOP + 0.6, "show"], [SLOT_B.x + SLOT_B.w - 4, SLOT_B.y + 41, TOP + 0.6], [SLOT_B.x + 4, SLOT_B.y + 67, TOP + 0.6], [SLOT_B.x + SLOT_B.w - 4, SLOT_B.y + 67, TOP + 0.6]],
  signature: [cBoot, cB, [SLOT_B.x + SLOT_B.w - 4, cB[1], cB[2]], cB, cBoot, cKey, cBoot],
  "bascule-et-repli": [cBoot, cB, cA, cBoot, [mcuTop[0], mcuTop[1], TOP, "hide"], [mcuTop[0], mcuTop[1], PB + 1.5, "show"], mcuTop, [mcuTop[0], mcuTop[1], TOP, "hide"], [cA[0], cA[1], cA[2], "show"], cA],
};
const READOUT = {
  "deploiement-progressif": "1 % de la flotte, puis davantage",
  telechargement: "≈ 300 ko en BLE · ≈ minutes",
  signature: "ECDSA P-256 · ≈ dizaines de ms",
  "bascule-et-repli": "à l'essai · repli si le watchdog redémarre",
};

J.write({
  en: {
    title: "The overnight update",
    readouts: { "deploiement-progressif": "1% of the fleet, then more", telechargement: "≈ 300 kB over BLE · ≈ minutes", signature: "ECDSA P-256 · ≈ tens of ms", "bascule-et-repli": "on trial · back if the watchdog restarts" },
    label:
      "The thermostat's board on the bench, its microcontroller's internal flash drawn exploded above it: the bootloader region with its public key, slot A holding the running version, slot B filling with the new one chunk by chunk, and a log area. On the right the gateway sends the image over the radio; at the back, a row of ten thermostats stands for the fleet, one of them in the first wave. Each step lights the parts at work, with their names, and runs the data between them.",
    caption:
      "The update reaches a few devices first; the gateway sends the image into slot B while slot A keeps running; MCUboot checks its signature with the key it holds, swaps the slots and keeps the way back open until the new version confirms itself.",
  },
  file: "maj",
  fig: "Fig 5",
  title: "La mise à jour de la nuit",
  label:
    "La carte du thermostat sur l'établi, la flash interne de son microcontrôleur dessinée en éclaté au-dessus : la zone du bootloader avec sa clé publique, le slot A qui contient la version en service, le slot B qui se remplit morceau par morceau avec la nouvelle, et une zone de journal. À droite, la passerelle envoie l'image par la radio ; au fond, une rangée de dix thermostats figure la flotte, dont un dans la première vague. Chaque étape allume les composants qui travaillent, avec leur nom, et fait courir les données entre eux.",
  caption:
    "La mise à jour touche d'abord quelques objets ; la passerelle envoie l'image dans le slot B pendant que le slot A continue de tourner ; MCUboot vérifie sa signature avec la clé qu'il garde, échange les slots et garde le retour possible tant que la nouvelle version ne s'est pas confirmée.",
  body: [bench(J, BENCH), fleet(), card("c-ota distributed-ota-rollout", gateway()), T.svg, flashMap(), wavesSvg(3)],
  paths: PATHS,
  readouts: READOUT,
  holds: { telechargement: 1.4, "bascule-et-repli": 1.2 },
  anchors: {
    "c-ota": gwTop,
    "distributed-ota-rollout": fleetC(8),
    "distributed-fleet-observability": fleetC(9),
    "firmware-ota-ab": [SLOT_A.x + 20, SLOT_A.y + 40, TOP + 0.6],
    "distributed-ab-partition": [SLOT_B.x + 50, SLOT_B.y + 12, TOP + 0.6],
    "memory-flash-wear": up(centre(LOG, 0)),
    "security-signed-update": [SLOT_B.x + 20, SLOT_B.y + 60, TOP + 0.6],
    "c-secure-boot": [BOOT.x + 8, BOOT.y + 10, TOP + 0.6],
    "security-chain-of-trust": [KEY.x + 2, KEY.y + 2, TOP + 1.6],
    "c-root-of-trust": cKey,
    "firmware-mcuboot": [BOOT.x + 10, BOOT.y + 40, TOP + 0.6],
    "c-bootloader": [BOOT.x + 12, BOOT.y + 4, TOP + 0.6],
    "distributed-bricking": [SLOT_A.x + 60, SLOT_A.y + 66, TOP + 0.6],
    "firmware-watchdog": [MCU.x + O[0] + 16, MCU.y + O[1] + 16, PB + 1.5],
  },
  extraCss: `${WAVE_CSS}<style>
.hwf-chunk{transition:opacity .2s}
</style>`,
  extraLive: `${wavesLive("otaWaves", at(gwTop).map((v) => +v.toFixed(1)), [0, 1], { rx: 140, ry: 80 })}
const chunkEls = [...svg.querySelectorAll('[data-part="chunks"] .hwf-chunk')];
function phaseFrame(ctx) {
  otaWaves(ctx);
  // slot B fills during the download, and stays full afterwards
  const fill = ctx.index === 0 ? 0 : ctx.index > 1 || ctx.calm ? 1 : Math.min(1, Math.max(0, ctx.d / Math.max(ctx.total, 1)));
  chunkEls.forEach((el, i) => { el.style.opacity = i < Math.round(fill * chunkEls.length) ? "1" : "0.12"; });
}
`,
});
