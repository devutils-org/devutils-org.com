// Infra journey, phase 3 « L'artefact »: the same workbench, at the shipping end. The
// image leaves the line as one container with its tag plate (readable tag and immutable
// digest), passes under the signing press that sets a seal and files a provenance sheet,
// and is put on the registry's shelves, where every slot is locked and a scan gantry
// rides along; only the CI's door writes, the cluster nodes in front only pull.
// Framed by ../journey.mjs.
import { journey } from "../journey.mjs";
import { bench, conveyor, container, padlock, faceLines } from "./bench.js";

const PLATE = { x: -230, y: -108, w: 460, d: 186, r: 8 };
const J = await journey({
  page: "infra",
  phase: "l-artefact",
  fit: [...[[PLATE.x, PLATE.y], [PLATE.x + PLATE.w, PLATE.y], [PLATE.x, PLATE.y + PLATE.d], [PLATE.x + PLATE.w, PLATE.y + PLATE.d]].flatMap(([x, y]) => [[x, y, -14], [x, y, 0]]), [30, -96, 96], [200, -96, 96]],
  azimuth: 50,
  elevation: 32,
  height: 470,
});
const { k, P, at, S, L, D, poly, card, planeOf, flat } = J;
const depth = (x, y) => k.depthOf([x, y, 0], P);

const BELT = { x0: -214, x1: 12, y0: -2, y1: 30, z: 12 };
const CY = 6;
const BOX = { x: -186, w: 34, d: 18, h: 15 }; // the image, at the start of the line
const SIGN_X = -86;
const SHELF = { x: 30, y: -96, w: 170, d: 34 };
const LEVELS = [0, 30, 60, 90];
const NODES = [[70, 46], [112, 46], [154, 46]];

// ---------- the image and its tag plate ----------
const TAG = { x0: -214, x1: -140, y: -40 };
function image() {
  const out = [];
  out.push(card("c-artifact c-image", container(J, { x: BOX.x, y: CY, z: BELT.z, w: BOX.w, d: BOX.d, h: BOX.h, tone: "hi" })));
  // a cord from the container to the tag plate
  out.push(L(poly([[BOX.x + 4, CY, BELT.z + 10], [BOX.x + 4, TAG.y + 6, 40], [BOX.x + 4, TAG.y + 2, 42]]), { tone: "mid" }));
  return out.join("");
}
function tagPlate() {
  const { x0, x1, y } = TAG;
  const fy = y + 2.05;
  const out = [];
  for (const x of [x0 + 6, x1 - 10]) out.push(S(k.slabOf({ x, y: y - 3, w: 4, d: 4, r: 0.5 }, 0, 26, P, 2), { tone: "lo" }));
  const plate = S(k.slabOf({ x: x0, y, w: x1 - x0, d: 2, r: 0.6 }, 24, 26, P, 2, 0.4), { tone: "mid" }) + `<g transform="${planeOf(fy)}"><path class="hwf-glass" d="${flat(x0 + 2.5, 26.5, x1 - 2.5, 47.5, 1)}"/></g>`;
  out.push(card("c-artifact", plate + faceLines(J, { y: fy, x0: x0 + 5, z0: 43.5, size: 3, gap: 5, lines: ["ghcr.io/shop/api"] })));
  out.push(card("applications-semver", faceLines(J, { y: fy, x0: x0 + 5, z0: 38.5, size: 3.6, gap: 5, lines: [":2.14.1"] })));
  out.push(card("c-image", faceLines(J, { y: fy, x0: x0 + 5, z0: 32, size: 2.7, gap: 4, lines: ["@sha256:9f2c41…e41a"] })));
  return out.join("");
}

// ---------- signing press and provenance sheet ----------
const PROV = { x0: -122, x1: -50, y: -40 };
function provenance() {
  const { x0, x1, y } = PROV;
  const fy = y + 2.05;
  const out = [];
  for (const x of [x0 + 6, x1 - 10]) out.push(S(k.slabOf({ x, y: y - 3, w: 4, d: 4, r: 0.5 }, 0, 26, P, 2), { tone: "lo" }));
  const sheet = S(k.slabOf({ x: x0, y, w: x1 - x0, d: 2, r: 0.6 }, 24, 36, P, 2, 0.4), { tone: "hi", crease: "lo" });
  const text = faceLines(J, { y: fy, x0: x0 + 5, z0: 54, size: 2.8, gap: 4.6, tone: "lo", lines: ["provenance · SLSA", "repo: shop/api", "commit: 4e1d9a2", "workflow: release.yml", "builder: CI runner", "identity: OIDC job"] });
  out.push(card("security-slsa", sheet + text));
  return out.join("");
}
const post = (x, y, h, ids) => card(ids, S(k.slabOf({ x: x - 2.5, y: y - 2.5, w: 5, d: 5, r: 0.8 }, 0, h, P, 2, 0.4), { tone: "mid" }));
const PB = BELT.y0 - 6, PF = BELT.y1 + 6;
function pressHead() {
  const x = SIGN_X;
  const beam = S(k.slabOf({ x: x - 8, y: PB - 3, w: 16, d: PF - PB + 6, r: 1 }, 50, 6, P, 3, 0.5), { tone: "mid" });
  const ram = S(k.cylinder(x, CY + 9, 2, 38, 12, P, 16), { tone: "mid" }) + S(k.cylinder(x, CY + 9, 6, 34, 4, P, 32), { tone: "hi", crease: "lo" });
  return card("security-signing", beam + ram);
}
function signed() {
  // the signed copy after the press: same container, a seal on its roof
  const x = SIGN_X + 14;
  const out = [container(J, { x, y: CY, z: BELT.z, w: BOX.w, d: BOX.d, h: BOX.h, tone: "hi" })];
  const sx = x + 8, sy = CY + 9, sz = BELT.z + BOX.h;
  out.push(card("security-signing", `<g data-part="seal">${S(k.cylinder(sx, sy, 4.6, sz, 1.4, P, 32), { tone: "hi", crease: "lo" }) + L(k.ring(sx, sy, 3, sz + 1.4, P, 24), { tone: "lo" }) + L(k.lineOnTop([sx - 1.8, sy], [sx + 1.8, sy], sz + 1.4, P) + k.lineOnTop([sx, sy - 1.8], [sx, sy + 1.8], sz + 1.4, P), { tone: "lo" })}</g>`));
  // the chain from image to its provenance: who built it, from what
  const links = [];
  for (let i = 0; i < 6; i++) {
    const t = i / 5;
    const p = [sx + (PROV.x0 + 30 - sx) * t, sy + (PROV.y + 4 - sy) * t, sz + 2 + (24 - sz - 2) * t];
    links.push(k.ring(p[0], p[1], 1.4, p[2], P, 12));
  }
  out.push(card("c-supply-chain security-slsa", L(links.join(""), { tone: "mid" })));
  return out.join("");
}

// ---------- the registry shelves ----------
function shelves() {
  const s = SHELF;
  const out = [];
  const cols = [s.x, s.x + s.w / 2, s.x + s.w];
  const postAt = (x, y) => S(k.slabOf({ x: x - 2, y: y - 2, w: 4, d: 4, r: 0.4 }, 0, LEVELS[3] + 4, P, 2), { tone: "mid" });
  for (const x of cols) out.push(postAt(x, s.y));
  const slots = [];
  for (let li = 0; li < 3; li++) {
    const z = LEVELS[li];
    out.push(S(k.slabOf({ x: s.x - 3, y: s.y - 2, w: s.w + 6, d: s.d + 2, r: 0.6 }, z, 3, P, 2, 0.3), { tone: "lo" }));
    for (let ci = 0; ci < 4; ci++) {
      if (li === 0 && ci === 3) continue; // the free slot the new image goes into
      const cx = s.x + 8 + ci * 40;
      slots.push(container(J, { x: cx, y: s.y + 8, z: z + 3, w: 28, d: 14, h: 12, tone: li === 1 && ci === 1 ? "hi" : "mid", doors: false }));
      slots.push(padlock(J, cx + 32, s.y + 26, z + 3, 0.8));
    }
    out.push(card("c-image applications-artifact-registry", slots.splice(0).join("")));
  }
  out.push(S(k.slabOf({ x: s.x - 3, y: s.y - 2, w: s.w + 6, d: s.d + 2, r: 0.6 }, LEVELS[3], 4, P, 2, 0.3), { tone: "mid" }));
  // the rescan gantry riding on the top
  out.push(card("applications-artifact-registry", S(k.slabOf({ x: s.x + 52, y: s.y - 4, w: 8, d: s.d + 6, r: 0.8 }, LEVELS[3] + 4, 6, P, 2, 0.4), { tone: "hi", crease: "lo" }) + `<g data-part="rescan">${L(poly([[s.x + 56, s.y + s.d + 2, LEVELS[3] + 4], [s.x + 56, s.y + s.d + 2, 2]]), { tone: "hi" })}</g>`));
  return out.join("");
}
function frontPosts() {
  const s = SHELF;
  return card("applications-artifact-registry", [s.x, s.x + s.w / 2, s.x + s.w].map((x) => S(k.slabOf({ x: x - 2, y: s.y + s.d - 2, w: 4, d: 4, r: 0.4 }, 0, LEVELS[3] + 4, P, 2), { tone: "mid" })).join(""));
}
// the CI's write door at the end of the belt, and the image going in
const DOOR_X = 18;
function writeDoor() {
  const out = [];
  const frame = { x: DOOR_X - 4, y: BELT.y0 - 8, w: 8, d: BELT.y1 - BELT.y0 + 16, r: 1 };
  out.push(S(k.slabOf({ ...frame, d: 5 }, 0, 44, P, 2, 0.4), { tone: "mid" }));
  out.push(S(k.slabOf(frame, 44, 6, P, 2, 0.4), { tone: "mid" }));
  out.push(container(J, { x: DOOR_X - 40, y: CY, z: BELT.z, w: BOX.w, d: BOX.d, h: BOX.h, tone: "hi" }));
  out.push(S(k.slabOf({ ...frame, y: frame.y + frame.d - 5, d: 5 }, 0, 44, P, 2, 0.4), { tone: "mid" }));
  // badge reader: only the CI identity opens it
  out.push(card("c-least-privilege", S(k.slabOf({ x: DOOR_X - 3, y: frame.y + frame.d, w: 6, d: 3, r: 0.6 }, 26, 10, P, 2, 0.3), { tone: "hi", crease: "lo" }) + D([at([DOOR_X, frame.y + frame.d + 3, 33])], { size: 0.7, tone: "hi" }) + padlock(J, DOOR_X, frame.y + frame.d / 2, 50, 1.3)));
  return out.join("");
}
// cluster nodes in front: they only pull
function nodes() {
  const out = [];
  for (const [x, y] of NODES) {
    const n = { x: x - 10, y: y - 10, w: 20, d: 20, r: 1.2 };
    const vents = [];
    for (let z = 4; z < 20; z += 3) vents.push(poly([[n.x + 3, n.y + n.d, z], [n.x + n.w - 3, n.y + n.d, z]]));
    out.push(S(k.slabOf(n, 0, 22, P, 2, 0.5), { tone: "mid" }) + L(vents.join(""), { tone: "faint" }) + D([at([n.x + n.w - 3, n.y + n.d, 20])], { size: 0.5, tone: "hi" }));
  }
  return out.join("");
}
function pulls() {
  // read-only arrows from the shelves to the nodes (arrow heads at the node end)
  const lines = NODES.map(([x, y]) => poly([[x, SHELF.y + SHELF.d + 2, 2], [x, y - 12, 2]]));
  const heads = NODES.map(([x, y]) => poly([[x - 2.4, y - 16, 2], [x, y - 12, 2], [x + 2.4, y - 16, 2]]));
  return card("c-least-privilege", `<g data-part="pulls">${L(lines.join("") + heads.join(""), { tone: "mid" })}</g>`);
}

const backRow = [
  { key: depth(-86, -40), svg: provenance() },
  { key: depth(-177, -40), svg: tagPlate() },
  { key: depth(SHELF.x, SHELF.y), svg: shelves() },
].sort((a, b) => a.key - b.key).map((p) => p.svg);

const body = [
  bench(J, PLATE),
  ...backRow,
  post(SIGN_X, PB, 50, "security-signing"),
  conveyor(J, BELT),
  image(),
  signed(),
  pressHead(),
  post(SIGN_X, PF, 50, "security-signing"),
  writeDoor(),
  frontPosts(),
  pulls(),
  nodes(),
];

const top = (x) => [x + BOX.w / 2, CY + BOX.d / 2, BELT.z + BOX.h];
const PATHS = {
  "image-versionnee": [top(BOX.x), [BOX.x + 4, CY, BELT.z + 10], [BOX.x + 4, TAG.y + 2, 42], [TAG.x0 + 30, TAG.y + 2, 44], [TAG.x0 + 16, TAG.y + 2, 38], [TAG.x0 + 40, TAG.y + 2, 32], top(BOX.x)],
  "signature-provenance": [top(BOX.x), [SIGN_X, CY + 9, 34], top(SIGN_X + 14), [PROV.x0 + 30, PROV.y + 4, 24], [PROV.x0 + 36, PROV.y + 2, 54], [PROV.x0 + 36, PROV.y + 2, 30]],
  "registre": [top(SIGN_X + 14), top(DOOR_X - 40), [DOOR_X, CY + 9, 40], [SHELF.x + 140, SHELF.y + 15, 15], [SHELF.x + 56, SHELF.y + 15, LEVELS[3] + 10], [SHELF.x + 56, SHELF.y + SHELF.d, 34], [NODES[1][0], SHELF.y + SHELF.d + 2, 2], [NODES[1][0], NODES[1][1] - 10, 22]],
};

J.write({
  en: {
    title: "The artifact",
    readouts: {
      "image-versionnee": "tag 2.14.1 · immutable sha256 digest",
      "signature-provenance": "≈ seconds · cosign + SLSA provenance",
      "registre": "≈ 10 s to 1 min · CI writes, nodes pull",
    },
    label: "The same workbench, at the shipping end. On the left, the image leaves the line as one container, tied by a cord to a tag plate that reads ghcr.io/shop/api, :2.14.1 and @sha256:9f2c41…e41a. In the middle, a signing press sets a seal on the container's roof, and a chain of links ties the sealed container to a provenance sheet standing behind (SLSA, repository, commit, workflow, builder, OIDC identity). At the end of the belt, a door with a badge reader and a padlock lets only the CI put the image in. On the right, the registry: three levels of shelves holding containers, a padlock on every slot, one slot free for the new image, and a scan gantry riding on top. In front, three cluster nodes; arrows show they only pull from the shelves.",
    caption: "After the merge the CI publishes one image, with a readable tag and an immutable digest; the same artifact goes to staging then production, never rebuilt. It is signed with the job's identity and carries a provenance attestation saying which repository, commit and workflow built it. The registry stores it under an immutable tag and rescans it; only the CI can write, the cluster nodes can only pull.",
  },
  file: "artefact",
  fig: "Fig 3",
  title: "L'artefact",
  label: "Le même établi, côté expédition. À gauche, l'image quitte la chaîne sous la forme d'un seul conteneur, relié par un cordon à une plaque d'étiquette qui affiche ghcr.io/shop/api, :2.14.1 et @sha256:9f2c41…e41a. Au milieu, une presse de signature appose un sceau sur le toit du conteneur, et une chaîne de maillons relie le conteneur scellé à une fiche de provenance dressée derrière (SLSA, dépôt, commit, workflow, builder, identité OIDC). Au bout du tapis, une porte avec lecteur de badge et cadenas ne laisse que la CI déposer l'image. À droite, le registre : trois niveaux d'étagères chargées de conteneurs, un cadenas sur chaque emplacement, un emplacement libre pour la nouvelle image, et un portique de scan qui roule sur le dessus. Devant, trois nœuds du cluster ; des flèches montrent qu'ils ne font que tirer depuis les étagères.",
  caption: "Après la fusion, la CI publie une seule image, avec un tag lisible et un digest immuable ; le même artefact part en staging puis en prod, jamais reconstruit. Elle est signée avec l'identité du job et porte une attestation de provenance qui dit quel dépôt, quel commit et quel workflow l'ont produite. Le registre la stocke sous un tag immuable et la rescanne ; seule la CI peut écrire, les nœuds du cluster ne font que lire.",
  body,
  paths: PATHS,
  readouts: {
    "image-versionnee": "tag 2.14.1 · digest sha256 immuable",
    "signature-provenance": "≈ qq secondes · cosign + provenance SLSA",
    "registre": "≈ 10 s à 1 min · la CI écrit, les nœuds lisent",
  },
  anchors: {
    "c-artifact": [BOX.x + BOX.w / 2, CY + BOX.d / 2, BELT.z + BOX.h],
    "c-image": [TAG.x0 + 40, TAG.y + 2, 32],
    "applications-semver": [TAG.x0 + 16, TAG.y + 2, 38],
    "security-signing": [SIGN_X + 22, CY + 9, BELT.z + BOX.h + 1.4],
    "security-slsa": [PROV.x0 + 36, PROV.y + 2, 60],
    "c-supply-chain": [(SIGN_X + 22 + PROV.x0 + 30) / 2, (CY + 9 + PROV.y + 4) / 2, 26],
    "applications-artifact-registry": [SHELF.x + 56, SHELF.y + 15, LEVELS[3] + 10],
    "c-least-privilege": [DOOR_X, BELT.y1 + 8, 36],
  },
  holds: { "registre": 1.2 },
  extraLive: `
const seal = svg.querySelector('[data-part="seal"]');
const rescan = svg.querySelector('[data-part="rescan"]');
const pulls = svg.querySelector('[data-part="pulls"]');
function phaseFrame({ index, d, total, calm }) {
  const t = calm ? 1 : d / total;
  seal.style.opacity = index === 0 ? "0.15" : index === 1 ? (t > 0.3 ? "1" : "0.15") : "1";
  rescan.style.opacity = index === 2 && t > 0.55 ? "1" : "0.15";
  pulls.style.opacity = index === 2 && t > 0.75 ? "1" : "0.35";
}
`,
  extraCss: `<style>.hwf-glass{fill:var(--anatomy-shade-0)}</style>`,
});
