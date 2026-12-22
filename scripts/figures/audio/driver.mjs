// Phase « La bobine, la membrane et l'air » (s21–s25) of the sound card page journey, framed by ../journey.mjs.
// The object: the driver of the left ear cut in half through its axis, its cushion around the small closed room
// of air, and the capsule of a measuring microphone where the eardrum would be. On the right, the whole pair of
// headphones, reduced by F. 1 world unit = 0.5 mm for the driver.
import { journey } from "../journey.mjs";
import { scene } from "./lib/common.mjs";

const J = await journey({
  page: "audio", phase: "driver",
  fit: [[-74, 0, -4], [74, 0, -4], [0, -74, 60], [-70, 0, 52], [100, 0, 0], [218, 25, 12], [0, 0, 152]],
  azimuth: 78, elevation: 26, width: 760, height: 470, pad: 14,
});
const { k, P, at, L, D, poly, card, write, range, wrap, box, slab, top, outline, area, tube, curve, turned, lathe, half, CSS } = scene(J);

// ---------- the driver, cut; prof = [r, z] ----------
const T = (ids, prof, cls, face, n = 48) => { const t = turned(0, 0, prof, { cls, face, n }); return { back: card(ids, t.back), face: card(ids, t.face) }; };
// a thin sheet: its line gives both sides
const sheet = (l, t) => [...l.map(([r, z]) => [r, z + t]), ...[...l].reverse()];
const CUP = [[0, 0], [22, 0], [22, 15], [17.4, 15], [17.4, 4], [0, 4]];
const MAG = [[0, 4], [14, 4], [14, 11.4], [0, 11.4]], PLATE = [[0, 11.4], [15.2, 11.4], [15.2, 15], [0, 15]];
const BAF = [[22, 8], [40, 8], [40, 14], [56, 14], [56, 18], [36.6, 18], [36.6, 11], [22, 11]];
const dome = range(9, (i) => { const r = (i / 8) * 16.3; return [r, 19.4 + 5.6 * (1 - (r / 16.3) ** 2)]; });
const pleat = range(17, (i) => { const r = 16.3 + ((i + 1) / 17) * 20.3; return [r, 19.4 + 3 * Math.sin((Math.PI * (i + 1)) / 17) + (i % 2 ? 0.5 : -0.4) - (i === 16 ? 1.2 : 0)]; });
const DIA = sheet([...dome, ...pleat], 0.9);
const COIL = [[15.9, 7.4], [16.8, 7.4], [16.8, 19.4], [15.9, 19.4]];
const CUSH = [[41, 19], [58, 19], [62, 24], [62, 40], [58, 47], [50, 49.6], [43, 47], [40, 40], [40, 24]];
const SHELL = [[56, 14], [60, 14], [60, 18.6], [56, 18.6]];
const cup = T("driver-magnet", CUP, "au-iron", "cut"), mag = T("driver-magnet", MAG, "au-alu", "mag"), plate = T("driver-magnet", PLATE, "au-iron", "cut");
const baf = T("headphone-cup", BAF, "au-resin", "cut2"), shell = T("headphone-cup", SHELL, "au-iron", "cut"), cush = T("headphone-cup", CUSH, "au-foam", "foam", 56);
const coil = T("voice-coil", COIL, "au-copper", "cop"), dia = T("diaphragm", DIA, "au-film", "film", 56);
const turns = card("voice-coil", L(range(7, (i) => poly(half(0, 0, 15.9, 12.4 + i))).join(""), { tone: "lo" }));

// ---------- air: tighter near the diaphragm ----------
const rnd = ((s) => () => (s = (s * 16807) % 2147483647) / 2147483647)(90210);
const DOTS = range(620, () => { const z = 27 + 27 * Math.pow(rnd(), 1.5), r = 37.5 * Math.sqrt(rnd()), a = Math.PI + rnd() * Math.PI; return [r * Math.cos(a), r * Math.sin(a), z]; }).sort((a, b) => k.depthOf(a, P) - k.depthOf(b, P));
const air = () => card("air-wave", `<g data-air="">` + DOTS.map((p) => { const [x, y] = at(p); return `<circle class="au-air" data-z="${((p[2] - 27) / 27).toFixed(2)}" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="1.25"/>`; }).join("") + "</g>");

// ---------- measuring microphone, coming down to the place of the eardrum ----------
const mic = () => card("sound-level", lathe(0, 0, [[11, 62], [12.6, 63], [12.6, 75], [11.4, 76], [11.4, 78], [12.6, 79], [12.6, 106], [8, 116], [8, 122]], { cls: "au-alu", n: 48 }) + L(range(16, (i) => { const a = -0.1 + (i / 15) * (Math.PI + 0.2); return poly([[12.6 * Math.cos(a), 12.6 * Math.sin(a), 65], [12.6 * Math.cos(a), 12.6 * Math.sin(a), 73]]); }).join(""), { tone: "lo" }) + tube(curve([[0, 0, 121], [0, 0, 134], [-8, 0, 146], [-26, 0, 152], [-48, 0, 150]], 9), 2.6, { tone: "hi", end: true }));

// ---------- the whole headphones: two cups seen from the front, a headband ----------
const ZB = -40, F = 0.74, LIFT = 30, HX = 158, HZ = 58, HR = 58; // centre between the cups, height of their axis
const small = ([x, y, z]) => [HX + (x - HX) * F, y * F, ZB + (z - ZB) * F + LIFT]; // the same place once reduced
// a turned part lying along x (axis at y = 0, z = cz); prof [[r, x], ...]
function lieX(cz, prof, cls, { sy = 1, n = 48, from = 1, to = 0 } = {}) {
  const out = [], pt = (r, t, x) => [x, sy * r * Math.cos(t), cz + 1.16 * r * Math.sin(t)], v = k.towardViewer(P), e = (P.elevation * Math.PI) / 180, view = [v[0] * Math.cos(e), v[1] * Math.cos(e), Math.sin(e)];
  const strips = [];
  for (let i = 0; i < prof.length - 1; i++) {
    const [r, x] = prof[i], [q, u] = prof[i + 1], l = Math.hypot(q - r, u - x) || 1, up = u >= x || Math.abs(u - x) < 1e-6 ? 1 : 1, nr = (up * (u - x)) / l, nx = (-up * (q - r)) / l;
    for (let j = 0; j < n; j++) {
      const a = (j / n) * 2 * Math.PI, b = ((j + 1) / n) * 2 * Math.PI, c = (a + b) / 2, N = [nx, nr * Math.cos(c), nr * Math.sin(c)];
      if (N[0] * view[0] + N[1] * view[1] + N[2] * view[2] <= 1e-6) continue;
      const g = Math.max(0, Math.min(1, 0.38 + 0.45 * N[2] + 0.22 * N[1] - 0.18 * N[0]));
      strips.push([i * (view[0] > 0 ? 1 : -1) * 1000 + k.depthOf(pt((r + q) / 2, c, x), P), `<path class="au-g" style="--g:${Math.round(g * 100)}%" d="${poly([pt(r, a, x), pt(r, b, x), pt(q, b, u), pt(q, a, u)], true)}"/>`]);
    }
  }
  strips.sort((a, b) => a[0] - b[0]);
  out.push(strips.map((t) => t[1]).join(""));
  const rim = (r, x) => poly(range(49, (i) => pt(r, -0.5 + (i / 48) * (Math.PI + 0.9), x)));
  out.push(L(prof.slice(from, prof.length - 1 - to).map(([r, x]) => rim(r, x)).join(""), { tone: "lo" }));
  return wrap(cls, out.join(""));
}
const lastRing = (r, x) => poly(range(48, (i) => [x, r * Math.cos((i / 48) * 2 * Math.PI), HZ + 1.16 * r * Math.sin((i / 48) * 2 * Math.PI)]), true);
function headphones() {
  const c = (s) => card("headphone-cup", s), out = [];
  const arc = (rx, rz, n = 40) => range(n + 1, (i) => { const a = Math.PI - (i / n) * Math.PI; return [HX + rx * Math.cos(a), 0, 112 + rz * Math.sin(a)]; });
  // headband: a padded strip seen from below its arch, then the metal hoop and the two forks
  const strip = (o, i, y) => poly([...o.map(([x, , z]) => [x, y, z]), ...[...i].reverse().map(([x, , z]) => [x, y, z])], true);
  const o = arc(66, 62), i = arc(59, 55), Y = 13;
  const quads = (l, y0, y1) => l.slice(0, -1).map((p, m) => { const q = l[m + 1], t = m / (l.length - 1); return `<path class="au-g" style="--g:${Math.round(28 + 62 * Math.sin(Math.PI * t) ** 1.5)}%" d="${poly([[p[0], y0, p[2]], [q[0], y0, q[2]], [q[0], y1, q[2]], [p[0], y1, p[2]]], true)}"/>`; }).join("");
  const under = i.slice(0, -1).map((p, m) => { const q = i[m + 1]; return `<path class="au-g" style="--g:12%" d="${poly([[p[0], -Y, p[2]], [q[0], -Y, q[2]], [q[0], Y, q[2]], [p[0], Y, p[2]]], true)}"/>`; }).join("");
  const band = wrap("au-foam", under + quads(o, -Y, Y) + `<path class="au-foamf" d="${strip(o, i, Y)}"/>`) + L(poly(o.map(([x, , z]) => [x, Y, z])) + poly(o.map(([x, , z]) => [x, -Y, z])), { tone: "hi" }) + L(poly(i.map(([x, , z]) => [x, Y, z])), { tone: "mid" });
  const fork = (s) => { const x = HX + s * 62.5; return tube([[x, 0, 118], [x, 0, 96]], 4.4, { tone: "hi", cls: "au-pen" }) + tube([...range(17, (m) => { const a = Math.PI * (m / 16); return [x + s * 1.5, 40 * Math.cos(a), HZ + 40 * Math.sin(a)]; })], 2.2, { tone: "hi", cls: "au-pen" }); };
  const cupL = lieX(HZ, [[0.1, HX - 78], [22, HX - 77], [32, HX - 73], [36, HX - 66], [36, HX - 52], [33, HX - 50]], "au-iron", { from: 3 }) + lieX(HZ, [[33, HX - 50], [37.4, HX - 48], [38.6, HX - 42], [37, HX - 35], [31, HX - 32], [24, HX - 34]], "au-foam", { from: 2, to: 1 }) + area("deep", lastRing(24, HX - 34)) + L(lastRing(24, HX - 34) + lastRing(31, HX - 32), { tone: "mid" });
  const cupR = lieX(HZ, [[24, HX + 34], [31, HX + 32], [37, HX + 35], [38.6, HX + 42], [37.4, HX + 48], [33, HX + 50]], "au-foam", { from: 3, to: 1 }) + lieX(HZ, [[33, HX + 50], [36, HX + 52], [36, HX + 66], [32, HX + 73], [22, HX + 77], [0.1, HX + 78]], "au-iron") + L(lastRing(22, HX + 77) + lastRing(32, HX + 73), { tone: "mid" });
  const cable = card("latency-budget", tube(CABLE, 2.3, { tone: "hi", end: true }));
  const PR = [[[22, 77], [32, 73], [36, 66], [36, 52], [33, 50]], [[33, 50], [37.4, 48], [38.6, 42], [37, 35], [31, 32]]], rimHull = (s) => PR.map((l) => k.pathOf(hullOf(l.flatMap(([q, u]) => ringPts(q, HX + s * u))), true)).join("");
  out.push(c(L(rimHull(-1) + rimHull(1), { tone: "hi" }) + fork(-1) + fork(1) + band + cupL), c(cupR), cable);
  const o0 = at([HX, 0, ZB]), o1 = at([HX, 0, ZB + LIFT]);
  return `<g transform="translate(${(o1[0] - o0[0] * F).toFixed(2)} ${(o1[1] - o0[1] * F).toFixed(2)}) scale(${F})">` + out.join("") + "</g>";
}
const { hull } = scene(J);
const hullOf = (p) => hull(p.map(at)), ringPts = (r, x) => range(48, (i) => [x, r * Math.cos((i / 48) * 2 * Math.PI), HZ + 1.16 * r * Math.sin((i / 48) * 2 * Math.PI)]);
const CABLE = curve([[HX - 60, 8, HZ - 41], [HX - 60, 12, 6], [HX - 48, 22, -4], [HX - 14, 34, -8], [HX + 30, 26, -8], [HX + 72, 34, -8]], 10);

const mov = (s) => `<g data-move="">${s}</g>`;
const BODY = [
  headphones(),
  shell.back, baf.back, cup.back, mag.back, mov(coil.back + turns), plate.back, mov(dia.back), cush.back, air(),
  shell.face, baf.face, cup.face, mag.face, plate.face, mov(coil.face + dia.face), cush.face, mic(),
];
write({
  file: "driver", fig: "Fig 5", title: "La bobine, la membrane et l'air",
  label: "À gauche, le haut-parleur de l'oreille gauche coupé en deux par son axe : une coupelle de fer, un aimant clair, une fente étroite où descend une bobine de cuivre, et une fine membrane bombée au centre, plissée au bord. Autour, un coussinet épais ferme une petite chambre d'air pleine de points, plus serrés près de la membrane. Un microphone de mesure descend à la place du tympan. À droite, le casque entier, ses deux coquilles, son arceau et son câble.",
  caption: "Un haut-parleur de 40 mm, couché, l'oreille en haut. Le coussinet est resserré pour tenir dans l'image, et le casque entier est dessiné plus petit. Le mouvement est grossi dix mille fois environ ; le serrement des points est encore plus exagéré. Le microphone tient la place du tympan.",
  body: [`<g class="au">`, ...BODY, `</g>`],
  paths: {
    s21: [[-16.4, 0, 19], [-16.4, 0, 7.6], ...range(13, (i) => { const a = Math.PI + (i / 12) * Math.PI; return [16.4 * Math.cos(a), 16.4 * Math.sin(a), 12, "hide"]; }), [16.4, 0, 7.6], [16.4, 0, 19]],
    s22: [...[...pleat].reverse().map(([r, z]) => [-r, 0, z + 0.9]), ...[...dome].reverse().map(([r, z]) => [-r, 0, z + 0.9]), ...dome.map(([r, z]) => [r, 0, z + 0.9]), ...pleat.map(([r, z]) => [r, 0, z + 0.9])],
    s23: [[0, 0, 26], [0, 0, 34], [0, 0, 44], [0, 0, 54]],
    s24: [[0, 0, 44], [0, 0, 60], [0, 12.6, 70], [0, 12.6, 104], [0, 8, 118], [0, 0, 134], [-8, 0, 146], [-26, 0, 152], [-48, 0, 150]],
    s25: [...CABLE].reverse().map(small),
  },
  readouts: { s21: "0,8 mA → 2 mN à la crête", s22: "≈ 0,1 µm de chaque côté", s23: "0,28 Pa sur 101 325 Pa", s24: "80 dB", s25: "≈ 24 ms depuis la mémoire" },
  holds: { s22: 1.4, s23: 1.4 },
  anchors: {
    "voice-coil": [16.4, 0, 9], "driver-magnet": [-8, 0, 8], diaphragm: [-26, 0, 23.6], "air-wave": [14, -8, 38], "headphone-cup": [-51, 0, 46], "sound-level": [0, 12.6, 96],
    "latency-budget": small([HX - 14, 34, -6]),
  },
  extraLive: `
const movers = [...svg.querySelectorAll('[data-move]')], dots = [...svg.querySelectorAll('.au-air')].map((el) => [el, +el.dataset.z]);
const o = iso([0, 0, 0], P), u = iso([0, 0, 1], P), DY = u[1] - o[1];
let clock = 0, last = null;
// the film goes up by at most two units; the air follows it below and stays still at the top
function place(v) {
  if (v === last) return;
  last = v;
  for (const el of movers) el.setAttribute('transform', 'translate(0 ' + (DY * v).toFixed(2) + ')');
  for (const [el, z] of dots) el.setAttribute('transform', 'translate(0 ' + (DY * v * 1.3 * (1 - z)).toFixed(2) + ')');
}
function phaseShow() { clock = 0; place(0); }
function phaseFrame({ index, dt, calm }) {
  if (calm || index < 0) { place(0); return; }
  clock += dt;
  place(+(1.9 * Math.sin(clock * 5)).toFixed(2));
}
`,
  extraCss: `<style>${CSS}
.hwf-figure .au-mag{fill:var(--anatomy-hi);stroke:var(--anatomy-shade-1);stroke-width:.6px}
.hwf-figure .au-cut2{fill:color-mix(in srgb,var(--anatomy-top) 80%,var(--anatomy-hi));stroke:var(--anatomy-hi);stroke-width:.6px}
.hwf-figure .au-foam .au-g{--a:var(--anatomy-shade-2);--b:var(--anatomy-top)}
.hwf-figure .au-foam{stroke-linejoin:round}
.hwf-figure path.au-foam,.hwf-figure .au-foamf{fill:var(--anatomy-top);stroke:var(--anatomy-hi);stroke-width:.9px}
.hwf-figure .au-resin .au-g{--a:var(--anatomy-shade-2);--b:var(--anatomy-top)}
.hwf-figure .au-film .au-g{--a:color-mix(in srgb,var(--anatomy-top) 60%,var(--anatomy-mid));--b:var(--anatomy-hi)}
.hwf-figure path.au-film{fill:var(--anatomy-hi);stroke:var(--anatomy-hi);stroke-width:1px}
.hwf-figure .au-cop{fill:#e0a27c;stroke:#6b3d26;stroke-width:.5px}
.hwf-figure .au-air{fill:var(--anatomy-lo);transition:fill .45s}
.hwf-figure .hwf-card[data-on] .au-air{fill:var(--anatomy-lit)}
.hwf-figure .hwf-card[data-on] :is(.au-mag,.au-cut2,.au-cop,path.au-film){fill:var(--anatomy-lit)}
.hwf-figure .hwf-card[data-on] :is(path.au-foam,.au-foamf,.au-cut2){fill:var(--anatomy-lit-top)}
.hwf-figure .au-pen .iso-top{fill:var(--anatomy-lo)}
</style>`,
  en: {
    title: "The coil, the diaphragm and the air",
    label: "On the left, the driver of the left ear cut in half through its axis: an iron cup, a pale magnet, a narrow slot into which a copper coil descends, and a thin diaphragm domed in the centre and pleated at the edge. Around it, a thick cushion closes a small room of air full of dots, closer together near the diaphragm. A measuring microphone comes down where the eardrum would be. On the right, the whole headphones, with two cups, a headband and a cable.",
    caption: "A 40 mm driver, lying down, with the ear at the top. The cushion is narrowed to fit in the picture, and the whole headphones are drawn smaller. The movement is magnified about ten thousand times; the crowding of the dots is exaggerated even more. The microphone stands in for the eardrum.",
    readouts: { s21: "0.8 mA → 2 mN at the peak", s22: "≈ 0.1 µm each way", s23: "0.28 Pa on top of 101,325 Pa", s24: "80 dB", s25: "≈ 24 ms since memory" },
  },
});
