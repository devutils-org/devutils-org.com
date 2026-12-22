// Infra journey, phase 2 « La CI »: the same workbench, now a production line. At the
// back left the forge's runner rack with one ephemeral runner pulled out and its OIDC
// token; then one conveyor (the pipeline) through five stations: the Docker build press
// with its layer cache, the test fixture wired to a PostgreSQL service, the scanner arch
// with its CVE database, the SBOM label printer fed by supplier crates, and the guarded
// end (vault, pinned workflow, fork inlet closed). Framed by ../journey.mjs.
import { journey } from "../journey.mjs";
import { bench, conveyor, container, rack, blade, padlock, faceLines } from "./bench.js";

const PLATE = { x: -240, y: -112, w: 480, d: 192, r: 8 };
const J = await journey({
  page: "infra",
  phase: "la-ci",
  fit: [...[[PLATE.x, PLATE.y], [PLATE.x + PLATE.w, PLATE.y], [PLATE.x, PLATE.y + PLATE.d], [PLATE.x + PLATE.w, PLATE.y + PLATE.d]].flatMap(([x, y]) => [[x, y, -14], [x, y, 0]]), [-222, -96, 92], [-140, -100, 62]],
  azimuth: 50,
  elevation: 32,
  height: 470,
});
const { k, P, at, S, L, D, poly, card, planeOf, flat } = J;
const depth = (x, y) => k.depthOf([x, y, 0], P);

const BELT = { x0: -168, x1: 226, y0: 14, y1: 44, z: 12 };
const CY = 21; // container y on the belt
const ST = { build: -112, test: -36, scan: 40, sbom: 112, end: 186 };

// ---------- back row ----------
const RACK = { x: -228, y: -100, w: 40, d: 34, r: 1.5 };
const R = rack(J, { plan: RACK, h: 86, units: 10, slid: 3 });
const BLADE = { x: RACK.x + 3, y: RACK.y + RACK.d - 4, w: RACK.w - 6, d: 26, r: 0.8 };
const BLADE_Z = 5 + 3 * R.unit + 0.6;
const YAML = { x0: -172, x1: -112, y: -102 };
const CACHE = { x: ST.build - 20, y: -40, w: 40, d: 18 };
const PG = [ST.test, -24];
const CVE = { x: ST.scan - 14, y: -44, w: 28, d: 20 };
const SUP = [[ST.sbom - 18, -34], [ST.sbom, -40], [ST.sbom + 18, -34]];
const VAULT = { x: ST.end - 14, y: -40, w: 26, d: 22, r: 1.5 };

function runner() {
  const out = [card("c-ci", R.svg)];
  out.push(card("c-ci", blade(J, { plan: BLADE, z: BLADE_Z, h: R.unit - 1.2, lit: false })));
  // the OIDC token, a short-lived badge lying on the pulled-out runner
  const tz = BLADE_Z + R.unit - 1.2;
  const badge = { x: BLADE.x + 8, y: BLADE.y + 10, w: 16, d: 11, r: 1.4 };
  out.push(card("applications-oidc-ci", S(k.slabOf(badge, tz, 1, P, 2, 0.3), { tone: "hi", crease: "lo" }) + L(k.ring(badge.x + 4.5, badge.y + 5.5, 2.2, tz + 1, P, 16) + k.lineOnTop([badge.x + 9, badge.y + 3.5], [badge.x + 14, badge.y + 3.5], tz + 1, P) + k.lineOnTop([badge.x + 9, badge.y + 6], [badge.x + 13, badge.y + 6], tz + 1, P), { tone: "lo" }) + `<g data-part="ttl">${D([at([badge.x + 9.5, badge.y + 8.5, tz + 1]), at([badge.x + 11.5, badge.y + 8.5, tz + 1]), at([badge.x + 13.5, badge.y + 8.5, tz + 1])], { size: 0.45, tone: "hi" })}</g>`));
  return out.join("");
}

function workflow() {
  const { x0, x1, y } = YAML;
  const out = [];
  for (const x of [x0 + 6, x1 - 10]) out.push(S(k.slabOf({ x, y: y - 4, w: 4, d: 4, r: 0.5 }, 0, 18, P, 2), { tone: "lo" }));
  const fy = y + 3.05;
  const board = S(k.slabOf({ x: x0, y, w: x1 - x0, d: 3, r: 0.6 }, 16, 46, P, 2, 0.4), { tone: "mid" }) + `<g transform="${planeOf(fy)}"><path class="hwf-glass" d="${flat(x0 + 3, 19, x1 - 3, 59, 1)}"/></g>`;
  const lines = faceLines(J, { y: fy, x0: x0 + 6, z0: 54, size: 2.9, gap: 4.4, lines: ["on: push", "permissions: { contents: read }", "jobs:", "  build:", "    runs-on: ubuntu-latest", "    steps:", "    - uses: actions/checkout@8f4b7f8…", "    - run: docker build ."] });
  out.push(card("applications-github-actions c-pipeline", board + lines));
  // the pinned line and the minimal permissions line, marked for the hardening step
  out.push(card("security-pipeline-hardening c-least-privilege", `<g data-part="pins">${D([at([x0 + 4, fy, 49.6]), at([x0 + 4, fy, 23.2])], { size: 0.7, tone: "hi" })}</g>`));
  return out.join("");
}

function cache() {
  const out = [];
  out.push(S(k.slabOf({ x: CACHE.x, y: CACHE.y, w: CACHE.w, d: CACHE.d, r: 1 }, 0, 3, P, 2, 0.4), { tone: "lo" }));
  const layers = [];
  for (let i = 0; i < 5; i++) layers.push(S(k.slabOf({ x: CACHE.x + 4 + i * 0.6, y: CACHE.y + 3 + i * 0.3, w: CACHE.w - 8 - i * 1.2, d: CACHE.d - 6 - i * 0.6, r: 0.8 }, 3 + i * 3.2, 2.6, P, 2, 0.3), { tone: i % 2 ? "mid" : "hi", crease: "lo" }));
  out.push(card("applications-build-cache", layers.join("")));
  return out.join("");
}

function postgres() {
  const [x, y] = PG;
  return card("data-postgresql", S(k.cylinder(x, y, 10, 0, 26, P, 40), { tone: "hi", crease: "lo" }) + L([7, 13, 19].map((z) => k.sideArc(x, y, 10, z, P, 24)).join(""), { tone: "lo" }) + L(k.ring(x, y, 7, 26, P, 32), { tone: "faint" }))
    + L(poly([[x + 6, y + 8, 4], [x + 6, BELT.y0 - 6, 4], [x + 6, BELT.y0 - 6, 30]]), { tone: "mid" });
}

function cveBase() {
  const out = [];
  for (let i = 0; i < 6; i++) out.push(S(k.slabOf({ x: CVE.x + (i % 2) * 0.8, y: CVE.y + (i % 3) * 0.5, w: CVE.w, d: CVE.d, r: 0.6 }, i * 4.2, 4, P, 2, 0.3), { tone: i % 2 ? "mid" : "hi", crease: "lo" }));
  const spines = [];
  for (let i = 0; i < 6; i++) spines.push(poly([[CVE.x + 4, CVE.y + CVE.d + (i % 3) * 0.5, i * 4.2 + 2], [CVE.x + CVE.w - 4, CVE.y + CVE.d + (i % 3) * 0.5, i * 4.2 + 2]]));
  return card("c-cve", out.join("") + L(spines.join(""), { tone: "lo" }));
}

function suppliers() {
  const out = [];
  for (const [x, y] of SUP) {
    const c = { x: x - 6, y: y - 6, w: 12, d: 12, r: 0.8 };
    out.push(S(k.slabOf(c, 0, 10, P, 2, 0.3), { tone: "mid" }) + L(poly([[c.x, c.y + c.d, 5], [c.x + c.w, c.y + c.d, 5]]) + poly([[c.x + c.w, c.y, 5], [c.x + c.w, c.y + c.d, 5]]), { tone: "lo" }));
  }
  const feeds = SUP.map(([x, y]) => poly([[x, y + 6, 1], [ST.sbom, BELT.y0 - 4, 1]])).join("");
  return card("c-supply-chain", L(feeds, { tone: "faint" }) + out.join(""));
}

function vault() {
  const v = VAULT;
  const fy = v.y + v.d;
  return card("applications-secret-ci", S(k.slabOf(v, 0, 22, P, 3, 0.6), { tone: "mid" }) + L(poly([[v.x + 3, fy, 3], [v.x + v.w - 3, fy, 3], [v.x + v.w - 3, fy, 19], [v.x + 3, fy, 19]], true), { tone: "lo" }) + `<g transform="${planeOf(fy)}">${`<circle class="iso-line" cx="${v.x + v.w / 2}" cy="-11" r="4.2"/>`}</g>` + D([at([v.x + v.w / 2, fy, 11]), at([v.x + v.w - 5, fy, 11])], { size: 0.6, tone: "hi" }));
}

// ---------- stations over the belt ----------
const post = (x, y, h, ids) => card(ids, S(k.slabOf({ x: x - 2.5, y: y - 2.5, w: 5, d: 5, r: 0.8 }, 0, h, P, 2, 0.4), { tone: "mid" }));
const POST_BACK = BELT.y0 - 6, POST_FRONT = BELT.y1 + 6;
const head = (x, z, ids, w = 14) => card(ids, S(k.slabOf({ x: x - w / 2, y: POST_BACK - 3, w, d: POST_FRONT - POST_BACK + 6, r: 1 }, z, 6, P, 3, 0.5), { tone: "mid" }));

function pressHead() {
  const x = ST.build;
  return head(x, 48, "distributed-docker", 18) + card("distributed-docker", S(k.slabOf({ x: x - 7, y: CY + 1, w: 14, d: 14, r: 1 }, 34, 14, P, 2, 0.4), { tone: "hi", crease: "lo" }) + L(k.planOutline({ x: x - 5, y: CY + 3, w: 10, d: 10, r: 0.8 }, 34, P, 2), { tone: "lo" }));
}
function testHead() {
  const x = ST.test;
  const probes = [CY + 3, CY + 8, CY + 13].map((y) => S(k.cylinder(x, y, 1.1, 30, 18, P, 10), { tone: "hi", crease: "lo" })).join("");
  const light = S(k.slabOf({ x: x + 4, y: POST_FRONT - 1, w: 6, d: 4, r: 1 }, 54, 12, P, 2, 0.4), { tone: "mid" }) + `<g data-part="ok">${D([at([x + 7, POST_FRONT + 3, 63])], { size: 1.1, tone: "hi" })}</g>` + D([at([x + 7, POST_FRONT + 3, 58])], { size: 0.8, tone: "lo" });
  return head(x, 48, "applications-ci-tests") + card("applications-ci-tests", probes + light);
}
function scanArch() {
  const x = ST.scan;
  const arch = { x: x - 14, y: POST_BACK - 4, w: 28, d: POST_FRONT - POST_BACK + 8, r: 2 };
  const hood = S(k.slabOf(arch, 40, 9, P, 3, 0.6), { tone: "mid", crease: "lo" }) + L(k.planOutline(k.insetPlan(arch, 3), 49, P, 3), { tone: "faint" });
  const beam = `<g data-part="beam">${L(poly([[x, POST_BACK, 40], [x, POST_BACK, BELT.z + 2]]) + poly([[x, POST_FRONT, 40], [x, POST_FRONT, BELT.z + 2]]), { tone: "hi" })}</g>`;
  return card("security-vuln-scanning", hood + beam);
}
function labeller() {
  const x = ST.sbom;
  const arm = S(k.slabOf({ x: x - 3, y: POST_FRONT - 2, w: 6, d: 14, r: 0.8 }, 30, 5, P, 2, 0.3), { tone: "mid" }) + S(k.slabOf({ x: x - 4, y: POST_FRONT + 8, w: 8, d: 6, r: 0.8 }, 20, 15, P, 2, 0.3), { tone: "hi", crease: "lo" });
  return head(x, 48, "security-sbom") + card("security-sbom", arm);
}

// ---------- on the belt ----------
function parcel(x) { return S(k.slabOf({ x, y: CY + 3, w: 12, d: 10, r: 1 }, BELT.z, 7, P, 2, 0.4), { tone: "hi", crease: "lo" }); }
function onBelt() {
  const out = [];
  out.push(card("c-pipeline", parcel(-160)));
  // the builder stage left behind, larger, and the small final image after the press
  out.push(card("c-container distributed-minimal-image", container(J, { x: ST.build + 18, y: CY, z: BELT.z, w: 24, d: 14, h: 12 })));
  out.push(card("c-container", container(J, { x: ST.test - 12, y: CY, z: BELT.z, w: 24, d: 14, h: 12 })));
  out.push(container(J, { x: ST.scan + 18, y: CY, z: BELT.z, w: 24, d: 14, h: 12 }));
  // a compromised dependency riding along: looks clean, the scanner lets it through
  out.push(card("security-compromised-dep", S(k.slabOf({ x: ST.scan + 26, y: CY + 4, w: 6, d: 6, r: 0.6 }, BELT.z + 12, 4, P, 2, 0.3), { tone: "lo", crease: "mid" })));
  // the image with its SBOM label on the front face
  const lx = ST.sbom + 14;
  out.push(container(J, { x: lx, y: CY, z: BELT.z, w: 24, d: 14, h: 12 }));
  const fy = CY + 14.05;
  out.push(card("security-sbom", `<g transform="${planeOf(fy)}"><path class="hwf-label" d="${flat(lx + 5, BELT.z + 2, lx + 17, BELT.z + 10, 0.6)}"/></g>` + L([0, 1, 2].map((i) => poly([[lx + 7, fy, BELT.z + 8 - i * 2], [lx + 15 - i * 2, fy, BELT.z + 8 - i * 2]])).join(""), { tone: "lo" })));
  out.push(container(J, { x: ST.end + 4, y: CY, z: BELT.z, w: 24, d: 14, h: 12 }));
  return out.join("");
}

// ---------- front of the belt ----------
const TRAY = { x: ST.scan - 10, y: BELT.y1 + 14, w: 22, d: 16, r: 1.4 };
const FORK = { x: ST.end - 30, y: BELT.y1 + 8, w: 14, d: 26 };
function rejectTray() {
  const t = TRAY;
  const out = [S(k.extrude([[ST.scan - 4, BELT.y1], [ST.scan + 4, BELT.y1], [ST.scan + 4, t.y], [ST.scan - 4, t.y]], 7, 1, P), { tone: "lo" })];
  out.push(S(k.slabOf(t, 0, 7, P, 3, 0.5), { tone: "mid" }), L(k.planOutline(k.insetPlan(t, 1.4), 7, P, 3), { tone: "lo" }));
  // a vulnerable package caught by the scan: a cracked part
  const part = { x: t.x + 6, y: t.y + 4, w: 10, d: 8, r: 0.8 };
  out.push(card("security-vulnerable-dep c-cve", `<g data-part="flag">${S(k.slabOf(part, 7, 4, P, 2, 0.3), { tone: "hi", crease: "lo" }) + L(poly([[part.x + 2, part.y, 11], [part.x + 5, part.y + 4, 11], [part.x + 4, part.y + 6, 11], [part.x + 8, part.y + 8, 11]]), { tone: "lo" })}</g>`));
  return out.join("");
}
function forkInlet() {
  // a side feeder from the front: jobs from forks; the barrier is down, no secrets reach them
  const f = FORK;
  const out = [];
  out.push(S(k.slabOf({ x: f.x, y: f.y, w: f.w, d: f.d, r: 1 }, 6, 3, P, 2, 0.4), { tone: "mid" }));
  out.push(L([0, 1, 2, 3].map((i) => k.lineOnTop([f.x + 2, f.y + 4 + i * 6], [f.x + f.w - 2, f.y + 4 + i * 6], 9, P)).join(""), { tone: "faint" }));
  out.push(S(k.slabOf({ x: f.x + 3, y: f.y + 16, w: 8, d: 8, r: 0.8 }, 9, 6, P, 2, 0.3), { tone: "lo" }));
  const bar = S(k.cylinder(f.x + f.w + 4, f.y + 6, 1.6, 0, 18, P, 14), { tone: "mid" }) + S(k.slabOf({ x: f.x - 4, y: f.y + 5, w: f.w + 9, d: 2, r: 0.4 }, 16, 2.4, P, 2), { tone: "hi", crease: "lo" });
  out.push(card("security-pipeline-compromise", bar));
  return out.join("");
}

const back = [
  { key: depth(-208, -80), svg: runner() },
  { key: depth(-142, -100), svg: workflow() },
  { key: depth(CACHE.x, CACHE.y), svg: cache() },
  { key: depth(PG[0], PG[1]), svg: postgres() },
  { key: depth(CVE.x, CVE.y), svg: cveBase() },
  { key: depth(ST.sbom, -38), svg: suppliers() },
  { key: depth(VAULT.x, VAULT.y), svg: vault() },
].sort((a, b) => a.key - b.key).map((p) => p.svg);

const stations = [ST.build, ST.test, ST.sbom];
const body = [
  bench(J, PLATE),
  ...back,
  ...stations.map((x) => post(x, POST_BACK, 48, "c-pipeline")),
  card("security-vuln-scanning", S(k.slabOf({ x: ST.scan - 14, y: POST_BACK - 4, w: 28, d: 6, r: 1 }, 0, 40, P, 2, 0.4), { tone: "mid" })),
  card("c-pipeline", conveyor(J, BELT)),
  onBelt(),
  pressHead(), testHead(), labeller(),
  scanArch(),
  card("security-vuln-scanning", S(k.slabOf({ x: ST.scan - 14, y: POST_FRONT - 2, w: 28, d: 6, r: 1 }, 0, 40, P, 2, 0.4), { tone: "mid" })),
  ...stations.map((x) => post(x, POST_FRONT, 48, "c-pipeline")),
  rejectTray(),
  forkInlet(),
  // padlocks along the end of the belt: the pipeline's token only gets what it needs
  card("c-least-privilege security-pipeline-hardening", padlock(J, ST.end - 6, BELT.y1 - 3, BELT.z, 1.2) + padlock(J, BELT.x1 - 6, BELT.y1 - 3, BELT.z, 1.2)),
];

const C = (x, dz = 0) => [x + 12, CY + 7, BELT.z + 12 + dz];
const PATHS = {
  "declenchement-pipeline": [[-240, -60, 0, "hide"], [RACK.x + RACK.w / 2, RACK.y + RACK.d / 2, 92, "show"], [RACK.x + 20, BLADE.y + BLADE.d, BLADE_Z + 4], [BLADE.x + 16, BLADE.y + 15, BLADE_Z + R.unit], [YAML.x0 + 24, YAML.y + 3, 40], [-160, CY + 8, BELT.z + 7]],
  "build-et-cache": [[-160, CY + 8, BELT.z + 7], [ST.build, CY + 8, 34], [CACHE.x + 20, CACHE.y + 9, 18], [ST.build, CY + 8, 30], C(ST.build + 18)],
  "tests-dans-la-ci": [C(ST.build + 18), C(ST.test - 12), [ST.test, CY + 8, 30], [PG[0], PG[1], 26], [ST.test, CY + 8, 30], [ST.test + 7, POST_FRONT + 3, 63]],
  "scans-de-securite": [C(ST.test - 12), [ST.scan - 6, CY + 7, BELT.z + 8], [CVE.x + 14, CVE.y + 10, 25], [ST.scan, CY + 7, 40], [ST.scan, BELT.y1, 8], [TRAY.x + 11, TRAY.y + 8, 11], [ST.scan, CY + 7, BELT.z + 8], [ST.scan + 29, CY + 7, BELT.z + 16]],
  "generation-sbom": [[SUP[0][0], SUP[0][1], 10], [SUP[1][0], SUP[1][1], 10], [SUP[2][0], SUP[2][1], 10], [ST.sbom, BELT.y0 - 4, 1], [ST.sbom, POST_FRONT + 11, 22], [ST.sbom + 25, CY + 14, BELT.z + 6]],
  "pipeline-durci": [[YAML.x0 + 4, YAML.y + 3, 49.6], [YAML.x0 + 4, YAML.y + 3, 23.2], [VAULT.x + 13, VAULT.y + VAULT.d, 11], [FORK.x + 7, FORK.y + 20, 15], [FORK.x + 7, FORK.y + 6, 17], [BELT.x1 - 6, BELT.y1 - 3, BELT.z + 4]],
};

J.write({
  en: {
    title: "The CI",
    readouts: {
      "declenchement-pipeline": "≈ seconds to 1 min · ephemeral runner, OIDC",
      "build-et-cache": "≈ 1 to 5 min · under 1 min with cache",
      "tests-dans-la-ci": "≈ 2 to 10 min · a failure blocks the merge",
      "scans-de-securite": "≈ 1 to 3 min · blocks critical CVEs",
      "generation-sbom": "≈ seconds · SPDX or CycloneDX",
      "pipeline-durci": "pinned actions · minimal token",
    },
    label: "The same workbench, now a production line. At the back left, the forge's runner rack with one runner pulled out, an OIDC token badge lying on it, and beside it a board showing the workflow YAML (on push, read-only permissions, an action pinned by commit hash, docker build). One conveyor, the pipeline, runs to the right through five stations. A build press with a stack of cached layers behind it turns the code parcel into a small container. A test fixture lowers three probes onto the container, wired to a PostgreSQL cylinder, with a signal lamp. A scanner arch, with a stack of CVE records behind it, drops a cracked vulnerable part into a reject tray, while a small dark part riding on top of the container passes through. A label printer, fed by three supplier crates, sticks the ingredient list on the container's side. At the end: a safe for the secrets, padlocks on the belt, and a side feeder for jobs from forks whose barrier is down.",
    caption: "A push starts the pipeline: an ephemeral runner checks out the code and gets a short-lived OIDC token instead of a stored secret. The build press makes a small final image and reuses cached layers. Tests run against a real PostgreSQL. The scan blocks known critical vulnerabilities but a deliberately compromised dependency can still pass. The SBOM lists every ingredient. The pipeline itself is guarded: pinned actions, minimal permissions, secrets kept in a vault and never given to forks.",
  },
  file: "ci",
  fig: "Fig 2",
  title: "La CI",
  label: "Le même établi, devenu chaîne de production. Au fond à gauche, la baie des runners de la forge, un runner sorti, un badge de jeton OIDC posé dessus, et à côté un tableau qui affiche le YAML du workflow (déclenché au push, permissions en lecture, une action épinglée par hash de commit, docker build). Un seul convoyeur, le pipeline, part vers la droite et traverse cinq postes. Une presse de build, avec une pile de couches en cache derrière elle, transforme le colis de code en petit conteneur. Un banc de test descend trois sondes sur le conteneur, relié à un cylindre PostgreSQL, avec un voyant. Un portique de scan, avec une pile de fiches CVE derrière lui, fait tomber une pièce fissurée vulnérable dans un bac de rejet, tandis qu'une petite pièce sombre posée sur le conteneur passe sans alerte. Une étiqueteuse, alimentée par trois caisses de fournisseurs, colle la liste des ingrédients sur le flanc du conteneur. Au bout : un coffre pour les secrets, des cadenas sur le tapis, et une arrivée latérale pour les jobs venus de forks, barrière baissée.",
  caption: "Un push lance le pipeline : un runner éphémère récupère le code et obtient un jeton OIDC de courte durée au lieu d'un secret stocké. La presse de build produit une petite image finale et réutilise les couches en cache. Les tests tournent contre un vrai PostgreSQL. Le scan bloque les vulnérabilités critiques connues, mais une dépendance volontairement compromise peut passer. Le SBOM liste chaque ingrédient. Le pipeline lui-même est protégé : actions épinglées, permissions minimales, secrets au coffre et jamais donnés aux forks.",
  body,
  paths: PATHS,
  readouts: {
    "declenchement-pipeline": "≈ qq s à 1 min · runner éphémère, OIDC",
    "build-et-cache": "≈ 1 à 5 min · < 1 min avec le cache",
    "tests-dans-la-ci": "≈ 2 à 10 min · un échec bloque la fusion",
    "scans-de-securite": "≈ 1 à 3 min · bloque les CVE critiques",
    "generation-sbom": "≈ qq secondes · SPDX ou CycloneDX",
    "pipeline-durci": "actions épinglées · jeton minimal",
  },
  anchors: {
    "c-ci": [RACK.x + RACK.w / 2, RACK.y + RACK.d / 2, 86],
    "c-pipeline": [-120, BELT.y1, BELT.z - 2],
    "applications-github-actions": [YAML.x0 + 30, YAML.y + 3, 62],
    "applications-oidc-ci": [BLADE.x + 16, BLADE.y + 15, BLADE_Z + R.unit],
    "distributed-docker": [ST.build, CY + 8, 54],
    "distributed-minimal-image": [ST.build + 30, CY + 7, BELT.z + 12],
    "applications-build-cache": [CACHE.x + 20, CACHE.y + 9, 18],
    "c-container": [ST.test, CY + 7, BELT.z + 12],
    "applications-ci-tests": [ST.test + 7, POST_FRONT + 3, 64],
    "data-postgresql": [PG[0], PG[1], 26],
    "security-vuln-scanning": [ST.scan, CY + 7, 49],
    "c-cve": [CVE.x + 14, CVE.y + 10, 25],
    "security-vulnerable-dep": [TRAY.x + 11, TRAY.y + 8, 11],
    "security-compromised-dep": [ST.scan + 29, CY + 7, BELT.z + 16],
    "security-sbom": [ST.sbom + 25, CY + 14, BELT.z + 6],
    "c-supply-chain": [SUP[1][0], SUP[1][1], 10],
    "security-pipeline-hardening": [YAML.x0 + 4, YAML.y + 3, 49.6],
    "security-pipeline-compromise": [FORK.x + 7, FORK.y + 6, 18],
    "applications-secret-ci": [VAULT.x + 13, VAULT.y + 11, 22],
    "c-least-privilege": [BELT.x1 - 6, BELT.y1 - 3, BELT.z + 6],
  },
  holds: { "scans-de-securite": 1.2 },
  extraLive: `
const ok = svg.querySelector('[data-part="ok"]');
const beam = svg.querySelector('[data-part="beam"]');
const flag = svg.querySelector('[data-part="flag"]');
const pins = svg.querySelector('[data-part="pins"]');
const ttl = svg.querySelector('[data-part="ttl"]');
function phaseFrame({ index, d, total, calm }) {
  const t = calm ? 1 : d / total;
  ok.style.opacity = index === 2 && t > 0.8 ? "1" : "0.2";
  beam.style.opacity = index === 3 && t > 0.2 && t < 0.75 ? "1" : "0.15";
  flag.style.opacity = index === 3 && t > 0.45 && t < 0.8 && !calm ? (Math.floor(d / 10) % 2 ? "1" : "0.4") : "1";
  pins.style.opacity = index === 5 ? "1" : "0.15";
  ttl.style.opacity = index === 0 ? String(0.35 + 0.65 * (1 - t)) : "0.35";
}
`,
  extraCss: `<style>.hwf-glass{fill:var(--anatomy-shade-0)}.hwf-label{fill:var(--anatomy-shade-3);stroke:var(--anatomy-mid);stroke-width:.4}</style>`,
});
