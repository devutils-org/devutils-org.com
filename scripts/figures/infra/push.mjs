// Infra journey, phase 1 « Avant le push »: the developer's laptop with its hardware key,
// the pre-commit gate the commit passes through, the Git track where a short branch
// merges into main after review, and at the back the infrastructure described in code
// (a Terraform blueprint and the model it builds). Framed by ../journey.mjs.
import { journey } from "../journey.mjs";
import { bench, conveyor, padlock, faceLines } from "./bench.js";

const PLATE = { x: -215, y: -112, w: 430, d: 200, r: 8 };
const J = await journey({
  page: "infra",
  phase: "avant-le-push",
  fit: [...[[PLATE.x, PLATE.y], [PLATE.x + PLATE.w, PLATE.y], [PLATE.x, PLATE.y + PLATE.d], [PLATE.x + PLATE.w, PLATE.y + PLATE.d]].flatMap(([x, y]) => [[x, y, -14], [x, y, 0]]), [-200, -14, 64], [-110, -14, 64], [-90, -96, 54]],
  azimuth: 50,
  elevation: 32,
  height: 470,
});
const { k, P, at, S, L, D, poly, card, planeOf, flat } = J;
const depth = (x, y) => k.depthOf([x, y, 0], P);

// ---------- laptop ----------
const LAP = { x: -200, y: -8, w: 92, d: 62, r: 4 };
const LID_Y = LAP.y - 4;
function laptop() {
  const out = [`<path class="iso-halo" d="${k.haloOf(LAP, 0, 5, P)}"/>`];
  // lid, standing at the back
  out.push(S(k.slabOf({ x: LAP.x + 2, y: LID_Y, w: LAP.w - 4, d: 4, r: 1.5 }, 1, 60, P, 3, 0.6), { tone: "mid" }));
  const glass = flat(LAP.x + 8, 9, LAP.x + LAP.w - 8, 56, 1.5);
  const term = faceLines(J, { y: LAP.y + 0.05, x0: LAP.x + 11, z0: 50, size: 3.2, gap: 4.8, lines: ["$ git switch -c fix/shipping", "$ git commit -am \"fix\"", "  ✓ lint  ✓ secrets", "$ git push -u origin", "  → pull request #482"] });
  out.push(card("c-git", `<g transform="${planeOf(LAP.y + 0.05)}"><path class="hwf-glass" d="${glass}"/></g>${term}`));
  out.push(L(poly([[LAP.x + 8, LAP.y + 0.05, 9], [LAP.x + LAP.w - 8, LAP.y + 0.05, 9], [LAP.x + LAP.w - 8, LAP.y + 0.05, 56], [LAP.x + 8, LAP.y + 0.05, 56]], true), { tone: "lo" }));
  // base with its keyboard and touchpad
  out.push(S(k.slabOf(LAP, 0, 5, P, 4, 0.8), { tone: "mid" }));
  const keys = [];
  for (let r = 0; r < 5; r++) for (let c = 0; c < 13; c++) keys.push(k.planOutline({ x: LAP.x + 7 + c * 6.1, y: LAP.y + 5 + r * 5.6, w: 5, d: 4.6, r: 0.8 }, 5, P, 2));
  out.push(L(keys.join(""), { tone: "lo" }));
  out.push(L(k.planOutline({ x: LAP.x + 30, y: LAP.y + 36, w: 32, d: 20, r: 2 }, 5, P, 3), { tone: "lo" }));
  // the hardware security key in the right-hand port
  const key = { x: LAP.x + LAP.w, y: 24, w: 13, d: 6, r: 1.4 };
  out.push(card("security-mfa", S(k.slabOf({ x: key.x - 1, y: key.y + 1.2, w: 3, d: 3.6, r: 0.4 }, 1.4, 2.4, P, 2), { tone: "lo" }) + S(k.slabOf(key, 1, 3, P, 3, 0.4), { tone: "hi", crease: "lo" }) + L(k.ring(key.x + key.w - 3, key.y + 3, 1.4, 4, P, 14), { tone: "lo" }) + D([at([key.x + 5, key.y + 3, 4])], { size: 0.7, tone: "hi" })));
  return out.join("");
}

// ---------- pre-commit gate ----------
const BELT = { x0: -88, x1: 30, y0: 8, y1: 40, z: 12 };
const GATE_X = -34;
function gate() {
  const out = [conveyor(J, BELT)];
  const parcel = (x, lit) => S(k.slabOf({ x, y: 18, w: 12, d: 12, r: 1 }, BELT.z, 7, P, 2, 0.4), { tone: "hi", crease: "lo", lit }) + L(k.lineOnTop([x, 24], [x + 12, 24], BELT.z + 7, P) + k.lineOnTop([x + 6, 18], [x + 6, 30], BELT.z + 7, P), { tone: "lo" });
  out.push(parcel(-74, false));
  // the arch: two posts and a beam across the belt
  out.push(S(k.slabOf({ x: GATE_X - 3, y: BELT.y0 - 7, w: 6, d: 5, r: 0.8 }, 0, 46, P, 2, 0.4), { tone: "mid" }));
  out.push(card("languages-pre-commit", S(k.slabOf({ x: GATE_X - 4, y: BELT.y0 - 7, w: 8, d: BELT.y1 - BELT.y0 + 14, r: 1 }, 46, 6, P, 3, 0.5), { tone: "mid" }) + S(k.slabOf({ x: GATE_X - 6, y: 18, w: 12, d: 12, r: 1.2 }, 52, 7, P, 3, 0.5), { tone: "hi", crease: "lo" }) + D([at([GATE_X + 6, 21, 55.5]), at([GATE_X + 6, 24, 55.5]), at([GATE_X + 6, 27, 55.5])], { size: 0.5, tone: "hi" })));
  // three sensor heads under the beam: format, lint, secrets
  const head = (y, ids) => card(ids, S(k.cylinder(GATE_X, y, 2.6, 38, 8, P, 18), { tone: "hi", crease: "lo" }) + L(k.ring(GATE_X, y, 1.2, 38, P, 12), { tone: "lo" }));
  out.push(head(15, "languages-lint"), head(24, "languages-lint"), head(33, "security-secret-scanning"));
  out.push(parcel(8, false));
  out.push(S(k.slabOf({ x: GATE_X - 3, y: BELT.y1 + 2, w: 6, d: 5, r: 0.8 }, 0, 46, P, 2, 0.4), { tone: "mid" }));
  // reject chute and bin, with the caught secret (a key)
  const bin = { x: GATE_X - 9, y: BELT.y1 + 10, w: 18, d: 16, r: 1.5 };
  out.push(S(k.extrude([[GATE_X - 4, BELT.y1], [GATE_X + 4, BELT.y1], [GATE_X + 4, bin.y], [GATE_X - 4, bin.y]], 6, 1.2, P), { tone: "lo" }));
  out.push(S(k.slabOf(bin, 0, 8, P, 3, 0.5), { tone: "mid" }));
  out.push(L(k.planOutline(k.insetPlan(bin, 1.4), 8, P, 3), { tone: "lo" }));
  const keyShape = S(k.cylinder(GATE_X - 3, bin.y + 8, 2.6, 8, 0.8, P, 18), { tone: "hi", crease: "lo" }) + S(k.slabOf({ x: GATE_X - 0.6, y: bin.y + 7.2, w: 8, d: 1.6, r: 0.3 }, 8, 0.8, P, 1), { tone: "hi", crease: "lo" }) + S(k.slabOf({ x: GATE_X + 4.6, y: bin.y + 8.8, w: 1.4, d: 2, r: 0.2 }, 8, 0.8, P, 1), { tone: "hi", crease: "lo" });
  out.push(card("languages-secret-commit", `<g data-part="token">${keyShape}</g>` + L(k.ring(GATE_X - 3, bin.y + 8, 1, 8.8, P, 12), { tone: "lo" })));
  return out.join("");
}

// ---------- git track ----------
const MAIN_Y = 62;
const SPUR_Y = -12;
// the branch leaves main at x 52, runs parallel, and joins main again at x 176
const ease = (t) => t * t * (3 - 2 * t);
const branchY = (x) => x < 100 ? MAIN_Y + (SPUR_Y - MAIN_Y) * ease(Math.max(0, (x - 46) / 54)) : x > 146 ? MAIN_Y + (SPUR_Y - MAIN_Y) * ease(Math.max(0, (200 - x) / 54)) : SPUR_Y;
function track() {
  const out = [];
  const rails = (pts, off) => poly(pts.map(([x, y]) => [x, y + off, 1.6]));
  const sleepers = (pts) => {
    const s = [];
    for (let i = 0; i < pts.length; i++) {
      const [x, y] = pts[i];
      s.push(S(k.slabOf({ x: x - 1.6, y: y - 7, w: 3.2, d: 14, r: 0.4 }, 0, 1.2, P, 1), { tone: "lo", crease: "none" }));
    }
    return s.join("");
  };
  const main = []; for (let x = 34; x <= 208; x += 8) main.push([x, MAIN_Y]);
  const spur = [];
  for (let x = 46; x <= 200; x += 4) {
    spur.push([x, branchY(x)]);
  }
  out.push(sleepers(main));
  out.push(L(rails(main, -3.5) + rails(main, 3.5), { tone: "mid" }));
  out.push(D([at([34, MAIN_Y - 3.5, 1.6]), at([34, MAIN_Y + 3.5, 1.6]), at([208, MAIN_Y - 3.5, 1.6]), at([208, MAIN_Y + 3.5, 1.6])], { size: 0.5 }));
  // the short branch and its switch onto main, lit while the pull request is open
  out.push(card("languages-trunk-based", sleepers(spur.filter((_, i) => i % 2 === 0 && Math.abs(spur[i][1] - MAIN_Y) > 9)) + L(rails(spur, -3.5) + rails(spur, 3.5), { tone: "mid" }) + S(k.slabOf({ x: 190, y: MAIN_Y - 24, w: 10, d: 6, r: 1 }, 0, 4, P, 2, 0.4), { tone: "mid" }) + L(poly([[195, MAIN_Y - 21, 4], [200, MAIN_Y - 24, 12]]), { tone: "hi" }) + D([at([200, MAIN_Y - 24, 12])], { size: 0.8, tone: "hi" })));
  // the commit, a wagon on the branch
  const wagon = { x: 108, y: SPUR_Y - 7, w: 30, d: 14, r: 1.2 };
  out.push(card("c-git languages-trunk-based", S(k.slabOf(wagon, 3, 11, P, 2, 0.5), { tone: "hi", crease: "lo" }) + L(k.planOutline(k.insetPlan(wagon, 2), 14, P, 2), { tone: "faint" }) + D([[wagon.x + 5, wagon.y + wagon.d], [wagon.x + 25, wagon.y + wagon.d]].map(([x, y]) => at([x, y, 3.4])), { size: 1, tone: "mid" })));
  // review signal: a post with a lamp that turns on when the reviewer approves
  out.push(card("languages-trunk-based", S(k.cylinder(176, MAIN_Y + 16, 1.4, 0, 34, P, 14), { tone: "mid" }) + S(k.slabOf({ x: 172, y: MAIN_Y + 13, w: 8, d: 6, r: 1.5 }, 34, 12, P, 3, 0.4), { tone: "mid" }) + `<g data-part="lamp">${D([at([176, MAIN_Y + 19, 42]), at([176, MAIN_Y + 19, 38])], { size: 1.1, tone: "hi" })}</g>`));
  return out.join("");
}

// ---------- infrastructure as code, at the back ----------
const BOARD = { x: -150, y: -98, w: 104, d: 4, r: 0.8 };
const TRAY = { x: -20, y: -104, w: 220, d: 50, r: 3 };
const NODES = [0, 1, 2].map((i) => ({ x: -8 + i * 22, y: -96, w: 16, d: 16, r: 1.2 }));
const DB = [96, -80];
const BUCKET = [140, -80];
function iac() {
  const out = [];
  // the Terraform blueprint on its board
  out.push(S(k.slabOf({ x: BOARD.x + 6, y: BOARD.y - 6, w: 5, d: 5, r: 0.6 }, 0, 50, P, 2), { tone: "lo" }), S(k.slabOf({ x: BOARD.x + BOARD.w - 11, y: BOARD.y - 6, w: 5, d: 5, r: 0.6 }, 0, 50, P, 2), { tone: "lo" }));
  const fy = BOARD.y + BOARD.d + 0.05;
  const grid = [];
  for (let x = BOARD.x + 8; x < BOARD.x + BOARD.w - 4; x += 8) grid.push(poly([[x, fy, 18], [x, fy, 52]]));
  for (let z = 22; z < 52; z += 8) grid.push(poly([[BOARD.x + 4, fy, z], [BOARD.x + BOARD.w - 4, fy, z]]));
  const boxes = [[8, 40, 18, 8], [30, 40, 18, 8], [52, 40, 18, 8], [20, 24, 22, 9], [60, 24, 24, 9]].map(([u, z, w, h]) => poly([[BOARD.x + u, fy, z], [BOARD.x + u + w, fy, z], [BOARD.x + u + w, fy, z + h], [BOARD.x + u, fy, z + h]], true));
  const wires = [poly([[BOARD.x + 17, fy, 40], [BOARD.x + 31, fy, 33]]), poly([[BOARD.x + 61, fy, 40], [BOARD.x + 72, fy, 33]])];
  out.push(card("distributed-terraform c-iac", S(k.slabOf(BOARD, 14, 42, P, 2, 0.5), { tone: "hi", crease: "lo" }) + L(grid.join(""), { tone: "faint" }) + L(boxes.join("") + wires.join(""), { tone: "mid" }) + D([[BOARD.x + 31, 33], [BOARD.x + 72, 33]].map(([x, z]) => at([x, fy, z])), { size: 0.45 })));
  // the model it builds: a tray with identical nodes (one template), a database and a bucket
  out.push(card("c-iac", S(k.slabOf(TRAY, 0, 4, P, 4, 0.6), { tone: "lo" }) + L(k.planOutline(k.insetPlan(TRAY, 3), 4, P, 4), { tone: "faint" })));
  out.push(L(poly([[0, -72, 4], [0, -62, 4], [DB[0], -62, 4], [DB[0], -71, 4]]) + poly([[DB[0], -62, 4], [BUCKET[0], -62, 4], [BUCKET[0], -71, 4]]) + NODES.slice(1).map((n) => poly([[n.x + 8, -80, 4], [n.x + 8, -62, 4]])).join(""), { tone: "lo" }));
  out.push(D([[0, -62], [DB[0], -62], [30, -62], [52, -62]].map(([x, y]) => at([x, y, 4])), { size: 0.45 }));
  // the template (a mould) the nodes are stamped from
  const mould = { x: 52, y: -100, w: 22, d: 12, r: 1 };
  out.push(card("os-cloud-init", S(k.slabOf(mould, 4, 5, P, 2, 0.4), { tone: "mid" }) + L(k.planOutline({ x: mould.x + 3, y: mould.y + 2, w: 16, d: 8, r: 0.8 }, 9, P, 2), { tone: "lo" })));
  for (const n of NODES) {
    const vents = [];
    for (let z = 8; z < 19; z += 2.4) vents.push(poly([[n.x + 3, n.y + n.d, z], [n.x + n.w - 3, n.y + n.d, z]]));
    out.push(card("os-cloud-init", S(k.slabOf(n, 4, 18, P, 2, 0.5), { tone: "hi", crease: "lo" }) + L(vents.join(""), { tone: "faint" }) + D([at([n.x + n.w - 3, n.y + n.d, 20])], { size: 0.5, tone: "mid" })));
  }
  out.push(S(k.cylinder(DB[0], DB[1], 9, 4, 18, P, 40), { tone: "hi", crease: "lo" }) + L([9, 14, 19].map((z) => k.sideArc(DB[0], DB[1], 9, z, P, 24)).join(""), { tone: "lo" }));
  out.push(S(k.cylinder(BUCKET[0], BUCKET[1], 9, 4, 12, P, 40), { tone: "mid" }) + L(k.ring(BUCKET[0], BUCKET[1], 7.6, 16, P, 40), { tone: "lo" }) + L(k.sideArc(BUCKET[0], BUCKET[1], 9, 12, P, 24), { tone: "faint" }));
  // least-privilege IAM: one padlock per component
  out.push(card("distributed-cloud-iam", padlock(J, NODES[0].x + 8, NODES[0].y + 8, 22) + padlock(J, DB[0], DB[1], 22) + padlock(J, BUCKET[0], BUCKET[1], 16) + padlock(J, 178, -80, 4, 1.4)));
  return out.join("");
}

const parts = [
  { key: -1e9, svg: bench(J, PLATE) },
  { key: depth(-100, -90), svg: iac() },
  { key: depth(-150, 20), svg: laptop() },
  { key: depth(-40, 24), svg: gate() },
  { key: depth(120, 20), svg: track() },
];
parts.sort((a, b) => a.key - b.key);

const lapScreen = [LAP.x + 46, LAP.y, 34];
const PATHS = {
  "branche-et-pull-request": [[LAP.x + LAP.w + 8, 27, 4], lapScreen, [LAP.x + LAP.w, 8, 5], [34, MAIN_Y, 2], [46, MAIN_Y, 2], [64, branchY(64), 2], [82, branchY(82), 2], [100, SPUR_Y, 2], [123, SPUR_Y, 14], [146, SPUR_Y, 2], [164, branchY(164), 2], [182, branchY(182), 2], [200, MAIN_Y, 2], [200, MAIN_Y - 24, 12], [176, MAIN_Y + 19, 42], [208, MAIN_Y, 2]],
  "hooks-pre-commit": [lapScreen, [LAP.x + LAP.w, 24, 5], [BELT.x0, 24, BELT.z], [-68, 24, BELT.z + 7], [GATE_X, 24, BELT.z + 2], [GATE_X, 24, 56], [GATE_X, 15, 38], [GATE_X, 24, 38], [GATE_X, 33, 38], [GATE_X, BELT.y1 + 6, 10], [GATE_X - 1, BELT.y1 + 18, 9], [GATE_X, 24, BELT.z + 2], [10, 24, BELT.z + 7]],
  "decor-infra-as-code": [[BOARD.x + 50, BOARD.y + BOARD.d, 36], [BOARD.x + 72, BOARD.y + BOARD.d, 28], [-10, -70, 4], [0, -88, 22], [22, -88, 22], [44, -88, 22], [63, -94, 9], [DB[0], DB[1], 22], [BUCKET[0], BUCKET[1], 16], [178, -80, 8]],
};

J.write({
  en: {
    title: "Before the push",
    readouts: { "branche-et-pull-request": "≈ hours · a short branch, a reviewed PR", "hooks-pre-commit": "≈ a few seconds · local hooks", "decor-infra-as-code": "described in Git · applied by Terraform" },
    label: "A workbench, the start of the delivery chain. On the left, the developer's laptop: its terminal shows a branch, a commit and a push, and a hardware security key is plugged into its side. In the middle, a short conveyor runs the commit under a gate with three sensor heads (format, lint, secrets) and a control box; a reject bin holds a key that was caught. On the right, the Git track: a short branch, with the commit as a wagon, merges into the main line through a switch, beside a signal post that lights up when the reviewer approves. At the back, the infrastructure described in code: a Terraform blueprint on a board, and the model it builds, three identical nodes stamped from one template, a database and a bucket, each behind a padlock.",
    caption: "The developer works on a short branch, signs in with a hardware key, and opens a pull request that a colleague reviews before it merges into main. Pre-commit hooks check every commit on the laptop first and catch a secret before it enters the history. Behind, the infrastructure the code will land on is itself code: Terraform builds it, cloud-init templates start its nodes, IAM gives each part only the rights it needs.",
  },
  file: "push",
  fig: "Fig 1",
  title: "Avant le push",
  label: "Un établi, le début de la chaîne de livraison. À gauche, le portable de la développeuse : son terminal montre une branche, un commit et un push, et une clé de sécurité matérielle est branchée sur son flanc. Au milieu, un petit convoyeur fait passer le commit sous un portique à trois capteurs (format, lint, secrets) surmonté d'un boîtier de contrôle ; un bac de rejet contient une clé qui a été interceptée. À droite, la voie Git : une branche courte, où le commit est un wagon, rejoint la voie principale par un aiguillage, à côté d'un signal qui s'allume quand le relecteur approuve. Au fond, l'infrastructure décrite en code : un plan Terraform sur un tableau, et la maquette qu'il construit, trois nœuds identiques tirés d'un même gabarit, une base de données et un bucket, chacun derrière un cadenas.",
  caption: "La développeuse travaille sur une branche courte, se connecte avec une clé matérielle et ouvre une pull request qu'un collègue relit avant la fusion dans main. Les hooks pre-commit vérifient d'abord chaque commit sur le portable et arrêtent un secret avant qu'il n'entre dans l'historique. Derrière, l'infrastructure où le code va atterrir est elle-même du code : Terraform la construit, les gabarits cloud-init démarrent ses nœuds, l'IAM ne donne à chaque pièce que les droits dont elle a besoin.",
  body: parts.map((p) => p.svg),
  paths: PATHS,
  readouts: { "branche-et-pull-request": "≈ heures · branche courte, PR relue", "hooks-pre-commit": "≈ qq secondes · hooks locaux", "decor-infra-as-code": "décrite dans Git · appliquée par Terraform" },
  holds: { "hooks-pre-commit": 1.6 },
  anchors: {
    "c-git": [LAP.x + 30, LAP.y, 50],
    "security-mfa": [LAP.x + LAP.w + 7, 27, 4],
    "languages-trunk-based": [70, branchY(70), 2],
    "languages-pre-commit": [GATE_X, 24, 59],
    "languages-lint": [GATE_X, 15, 38],
    "security-secret-scanning": [GATE_X, 33, 38],
    "languages-secret-commit": [GATE_X - 3, BELT.y1 + 18, 9],
    "distributed-terraform": [BOARD.x + 30, BOARD.y + BOARD.d, 50],
    "c-iac": [180, -60, 4],
    "os-cloud-init": [22, -88, 22],
    "distributed-cloud-iam": [DB[0], DB[1], 26],
  },
  extraLive: `
const lamp = svg.querySelector('[data-part="lamp"]');
const token = svg.querySelector('[data-part="token"]');
function phaseFrame({ index, d, total, calm, after }) {
  lamp.style.opacity = index === 0 && (calm || d > total * 0.72) ? "1" : "0.25";
  token.style.opacity = index === 1 && !calm && d > total * 0.78 && after < 0.6 ? (Math.floor(d / 8) % 2 ? "1" : "0.35") : "1";
}
`,
  extraCss: `<style>.hwf-glass{fill:var(--anatomy-shade-0)}[data-part="lamp"]{transition:opacity .3s}</style>`,
});
