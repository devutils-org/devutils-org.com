// Infra journey, phase 4 « Le déploiement » (5 steps), drawn with the anatomy kit.
// The object: a deployment bench. On the left, the configuration repository as a card
// cabinet with its drawer pulled out (each card a commit, the new one carries the image
// tag); Argo CD as a controller box with a drift dial, wired to the drawer and to the
// cluster's admission gate, where the image crate's signature seal is checked. In the
// middle, the cluster: three worker nodes, lids off, with pods (old version, and the new
// canary pods) standing in them, fed by the traffic splitter whose lever sits on 10 %.
// On the right, the PostgreSQL server with its orders table on top: the new column is
// added beside the others (expand), under the padlock a careless ALTER would take.
import { journey } from "../journey.mjs";

// ---------- world ----------
const BENCH = { x: -215, y: -100, w: 430, d: 200, r: 8 };
const CAB = { x: -196, y: -86, w: 56, d: 48, r: 2 }; // config repo cabinet
const CAB_H = 34;
const DRAWER = { x: -190, y: -38, w: 44, d: 30, r: 1 }; // pulled out toward +y
const DRAWER_Z = 16;
const ARGO = { x: -112, y: -88, w: 40, d: 30, r: 2 };
const ARGO_H = 16;
const GATE = { x: -112, y: -24, w: 10, d: 46 }; // admission gate posts along y
const GATE_H = 34;
const CRATE = { x: -140, y: -10, w: 18, d: 18, r: 1 };
const CLUSTER = { x: -78, y: -92, w: 150, d: 150, r: 4 }; // base plate of the cluster
const NODES = [0, 1, 2].map((i) => ({ x: -70 + i * 48, y: -84, w: 42, d: 108, r: 2 }));
const NODE_H = 5;
const SPLIT = { x: -64, y: 68, w: 120, d: 22, r: 2 }; // traffic splitter in front of the cluster
const SPLIT_H = 12;
const DB = { x: 112, y: -40, w: 74, d: 56, r: 2 };
const DB_H = 26;
const TABLE = { x: 118, y: -34, w: 62, d: 44 };

const J = await journey({
  page: "infra",
  phase: "le-deploiement",
  fit: [
    [BENCH.x, BENCH.y, -14], [BENCH.x + BENCH.w, BENCH.y, -14], [BENCH.x, BENCH.y + BENCH.d, -14], [BENCH.x + BENCH.w, BENCH.y + BENCH.d, -14],
    [BENCH.x, BENCH.y, 44], [BENCH.x + BENCH.w, BENCH.y, 40], [BENCH.x + BENCH.w, BENCH.y + BENCH.d, 0],
  ],
  azimuth: 62,
  elevation: 38,
});
const { k, P, at, S, L, D, poly, card } = J;
const depth = (x, y, z = 0) => k.depthOf([x, y, z], P);

// ---------- small parts ----------
const box = (plan, z, h, tone = "mid", bevel = 0.5, steps = 3) => S(k.slabOf({ r: 1, ...plan }, z, h, P, steps, bevel), { tone });
const outline = (plan, z, tone = "faint", steps = 2) => L(k.planOutline({ r: 1, ...plan }, z, P, steps), { tone });
const dots = (pts, size = 0.45, tone = "mid") => D(pts.map(at), { size, tone });
const line = (pts, tone = "lo") => L(poly(pts), { tone });
const wire = (pts, tone = "lo") => line(pts, tone) + dots([pts[0], pts[pts.length - 1]], 0.6, "mid");
const vents = (plan, z0, z1, n, gap = 2.4) => L(Array.from({ length: n }, (_, i) => poly([[plan.x + 4 + i * gap, plan.y + plan.d, z0], [plan.x + 4 + i * gap, plan.y + plan.d, z1]])).join(""), { tone: "faint" });
const leds = (plan, z, n, tone = "hi") => dots(Array.from({ length: n }, (_, i) => [plan.x + plan.w - 4 - i * 3, plan.y + plan.d, z]), 0.5, tone);
const halo = (plan, z) => `<path class="iso-halo" d="${k.haloOf({ r: 1, ...plan }, z, 4, P)}" style="filter:blur(5px)"/>`;
function dial(cx, cy, r, z, part) {
  const t = k.radialTicks(cx, cy, r - 1.2, 24, 6, z, [0.8, 1.6], P, -Math.PI * 0.7, Math.PI * 1.4);
  return L(k.ring(cx, cy, r, z, P, 40), { tone: "lo" }) + L(t.minor, { tone: "lo" }) + L(t.major, { tone: "mid" }) +
    `<path class="iso-line" data-tone="lit" data-part="${part}" data-free="end" d="${needle(cx, cy, r - 2, z, -0.6)}" style="stroke-width:1px"/>` + dots([[cx, cy, z]], 0.6, "hi");
}
function needle(cx, cy, r, z, a) {
  return k.lineOnTop([cx, cy], [cx + Math.sin(a) * r, cy - Math.cos(a) * r], z + 0.1, P);
}

function bench() {
  const out = [`<path class="iso-halo" d="${k.haloOf(BENCH, -14, 14, P)}"/>`];
  for (const [x, y] of k.corners(BENCH, 20).sort((a, b) => depth(...a) - depth(...b))) {
    out.push(S(k.cylinder(x, y, 7, -14, 1.6, P, 24), { tone: "lo" }));
    out.push(S(k.cylinder(x, y, 5.4, -12.4, 4.4, P, 24), { tone: "mid" }));
  }
  out.push(S(k.slabOf(BENCH, -8, 8, P, 8, 1.4), { tone: "mid" }));
  out.push(L(k.planOutline(k.insetPlan(BENCH, 5), 0, P), { tone: "lo" }));
  const screws = k.corners(BENCH, 10);
  out.push(L(screws.map(([x, y]) => k.ring(x, y, 2.2, 0, P, 16)).join(""), { tone: "lo" }));
  out.push(D(screws.map(([x, y]) => at([x, y, 0])), { size: 0.5 }));
  const strip = { x: -150, y: BENCH.y + BENCH.d - 12, w: 300, d: 6, r: 1 };
  out.push(S(k.slabOf(strip, 0, 0.6, P, 3), { tone: "lo", crease: "none" }));
  const ticks = k.topTicks(strip.x + 4, strip.x + strip.w - 4, 5, 5, strip.y + 0.8, 0.6, [1.8, 3.4], P);
  out.push(L(ticks.minor, { tone: "lo" }), L(ticks.major, { tone: "mid" }));
  return out.join("");
}

// ---------- the parts ----------
function cabinet() {
  const out = [halo(CAB, 0)];
  out.push(box(CAB, 0, CAB_H, "mid", 0.8, 3));
  // two drawer fronts (the lower one closed) and the slot the open one came out of
  for (const [z0, z1] of [[3, 14], [DRAWER_Z, DRAWER_Z + 14]]) {
    const y = CAB.y + CAB.d;
    out.push(L(poly([[CAB.x + 4, y, z0], [CAB.x + CAB.w - 4, y, z0], [CAB.x + CAB.w - 4, y, z1], [CAB.x + 4, y, z1]], true), { tone: "lo" }));
  }
  out.push(dots([[CAB.x + CAB.w / 2, CAB.y + CAB.d, 8.5]], 0.7, "mid"));
  // label holder on the top
  const plate = { x: CAB.x + 8, y: CAB.y + 10, w: 26, d: 9, r: 1 };
  out.push(box(plate, CAB_H, 0.6, "lo", 0, 2));
  out.push(L([18, 12].map((w, i) => k.lineOnTop([plate.x + 3, plate.y + 3 + i * 3], [plate.x + 3 + w, plate.y + 3 + i * 3], CAB_H + 0.6, P)).join(""), { tone: "lo", free: true }));
  return card("distributed-gitops", out.join(""));
}
function drawer() {
  const out = [halo(DRAWER, DRAWER_Z - 2)];
  // runners from the cabinet
  for (const x of [DRAWER.x + 2, DRAWER.x + DRAWER.w - 4]) out.push(box({ x, y: CAB.y + CAB.d - 6, w: 2, d: DRAWER.d + 4 }, DRAWER_Z - 2, 1.6, "lo", 0, 1));
  out.push(box(DRAWER, DRAWER_Z, 1.6, "mid", 0.4, 2));
  // side walls of the open drawer (the near one is low so the cards show)
  out.push(box({ x: DRAWER.x, y: DRAWER.y, w: DRAWER.w, d: 1.6 }, DRAWER_Z + 1.6, 7, "mid", 0.3, 1));
  out.push(box({ x: DRAWER.x, y: DRAWER.y, w: 1.6, d: DRAWER.d }, DRAWER_Z + 1.6, 7, "mid", 0.3, 1));
  const cards = [];
  for (let i = 0; i < 7; i++) {
    const c = { x: DRAWER.x + 4, y: DRAWER.y + 3 + i * 3.4, w: DRAWER.w - 8, d: 0.9, r: 0.2 };
    const h = 9 + (i % 3);
    if (i === 6) continue;
    cards.push(box(c, DRAWER_Z + 1.6, h, "mid", 0, 1));
  }
  out.push(cards.join(""));
  // the new card: the commit that bumps the image tag in the Helm values, raised
  const n = { x: DRAWER.x + 4, y: DRAWER.y + 3 + 6 * 3.4, w: DRAWER.w - 8, d: 0.9, r: 0.2 };
  const nw = `<g data-part="newcard">${box(n, DRAWER_Z + 1.6, 15, "hi", 0, 1)}${L([24, 16, 20].map((w, i) => poly([[n.x + 4, n.y + n.d, DRAWER_Z + 13.6 - i * 3], [n.x + 4 + w, n.y + n.d, DRAWER_Z + 13.6 - i * 3]])).join(""), { tone: "lo", free: true })}</g>`;
  out.push(card("distributed-helm c-declarative", nw));
  out.push(box({ x: DRAWER.x, y: DRAWER.y + DRAWER.d - 1.6, w: DRAWER.w, d: 1.6 }, DRAWER_Z + 1.6, 4, "mid", 0.3, 1));
  out.push(dots([[DRAWER.x + DRAWER.w / 2, DRAWER.y + DRAWER.d, DRAWER_Z + 3.4]], 0.7, "mid"));
  return out.join("");
}
function argo() {
  const out = [halo(ARGO, 0)];
  out.push(box(ARGO, 0, ARGO_H, "mid", 0.6, 3));
  out.push(vents(ARGO, 3, 9, 8));
  out.push(leds(ARGO, 12, 3));
  out.push(dial(ARGO.x + 20, ARGO.y + 14, 10, ARGO_H, "drift"));
  out.push(outline({ x: ARGO.x + 3, y: ARGO.y + 3, w: ARGO.w - 6, d: ARGO.d - 6 }, ARGO_H, "faint"));
  return card("c-declarative distributed-drift", out.join(""));
}
function gate() {
  const out = [];
  for (const y of [GATE.y, GATE.y + GATE.d - 4]) out.push(box({ x: GATE.x, y, w: GATE.w, d: 4 }, 0, GATE_H, "mid", 0.4, 2));
  // the beam with the signature reader under it
  out.push(box({ x: GATE.x - 1, y: GATE.y, w: GATE.w + 2, d: GATE.d }, GATE_H, 5, "mid", 0.5, 2));
  const reader = { x: GATE.x + 1, y: GATE.y + GATE.d / 2 - 5, w: GATE.w - 2, d: 10, r: 1 };
  out.push(card("security-signing", box(reader, GATE_H - 4, 4, "hi", 0.3, 2) + dots([[reader.x + reader.w / 2, reader.y + reader.d, GATE_H - 2]], 0.6, "hi")));
  out.push(L(poly([[GATE.x + 5, GATE.y + 4, 2], [GATE.x + 5, GATE.y + GATE.d - 4, 2]]), { tone: "faint" }));
  return card("c-kubernetes", out.join(""));
}
function crate() {
  const out = [halo(CRATE, 0)];
  out.push(box(CRATE, 0, 14, "mid", 0.5, 2));
  // planks on the front and side, and the round seal: the image's signature
  for (const z of [4.6, 9.3]) out.push(L(poly([[CRATE.x, CRATE.y + CRATE.d, z], [CRATE.x + CRATE.w, CRATE.y + CRATE.d, z], [CRATE.x + CRATE.w, CRATE.y, z]]), { tone: "lo" }));
  out.push(L(k.lineOnTop([CRATE.x + 2, CRATE.y + CRATE.d / 2], [CRATE.x + CRATE.w - 2, CRATE.y + CRATE.d / 2], 14, P), { tone: "faint" }));
  out.push(card("security-signing", L(k.sideRing([CRATE.x + CRATE.w / 2, CRATE.y + CRATE.d, 7], 3.2, "y", P), { tone: "hi" }) + dots([[CRATE.x + CRATE.w / 2, CRATE.y + CRATE.d, 7]], 0.8, "hi")));
  return out.join("");
}

const PODS = []; // { plan, node, slot, fresh }
NODES.forEach((n, i) => {
  for (let j = 0; j < 4; j++) {
    const fresh = (i === 1 && j === 3) || (i === 2 && j === 3);
    PODS.push({ plan: { x: n.x + 7, y: n.y + 12 + j * 24, w: 28, d: 16, r: 1.5 }, node: i, slot: j, fresh });
  }
});
function cluster() {
  const out = [halo(CLUSTER, 0)];
  out.push(card("c-kubernetes", box(CLUSTER, 0, 2.4, "lo", 0.6, 4) + outline(k.insetPlan(CLUSTER, 3), 2.4, "faint", 3)));
  return out.join("");
}
function node(n, i) {
  const out = [];
  out.push(box(n, 2.4, NODE_H, "mid", 0.5, 2));
  out.push(outline(k.insetPlan(n, 2), 2.4 + NODE_H, "lo"));
  // fans at the back of the node and the two PSUs, as on a real server tray
  for (let f = 0; f < 3; f++) out.push(L(k.ring(n.x + 9 + f * 12, n.y + 5, 3.4, 2.4 + NODE_H, P, 20), { tone: "lo" }) + dots([[n.x + 9 + f * 12, n.y + 5, 2.4 + NODE_H]], 0.4, "lo"));
  out.push(leds({ x: n.x, y: n.y, w: n.w, d: n.d }, 2.4 + NODE_H / 2, 2));
  return out.join("");
}
function pod(p) {
  const z = 2.4 + NODE_H;
  const inner = k.insetPlan(p.plan, 3.2);
  const tone = p.fresh ? "hi" : "mid";
  const body = box(p.plan, z, 6, tone, 0.4, 2);
  // the cgroup/namespace walls: a fence around the container
  const fence = outline(k.insetPlan(p.plan, 1.6), z + 6, "lo", 2);
  const container = card("c-container", box(inner, z + 6, 3, p.fresh ? "hi" : "mid", 0.3, 2));
  const probe = dots([[p.plan.x + p.plan.w - 2.5, p.plan.y + p.plan.d, z + 3]], 0.55, p.fresh ? "hi" : "mid");
  const ids = p.fresh ? "c-k8s-workloads applications-canary" : "c-k8s-workloads";
  // one pod that keeps restarting: a restart ring on its lid (CrashLoopBackOff / OOMKilled)
  const cx = p.plan.x + p.plan.w / 2, cy = p.plan.y + p.plan.d / 2;
  const loop = p.node === 1 && p.slot === 1
    ? card("distributed-crashloop", L(k.pathOf(Array.from({ length: 22 }, (_, i) => { const a = 0.5 + (i / 21) * 5.2; return at([cx + Math.cos(a) * 5.4, cy + Math.sin(a) * 5.4, z + 9.2]); })), { tone: "hi" }) + dots([[cx + Math.cos(5.7) * 5.4, cy + Math.sin(5.7) * 5.4, z + 9.2]], 0.7, "hi"))
    : "";
  return `<g data-pod="${p.node}-${p.slot}"${p.fresh ? ' data-fresh=""' : ""}>${card(ids, body)}${card("c-cgroups-ns", fence)}${container}${card("distributed-probes-limits", probe)}${loop}</g>`;
}
function splitter() {
  const out = [halo(SPLIT, 0)];
  out.push(box(SPLIT, 0, SPLIT_H, "mid", 0.6, 3));
  out.push(vents(SPLIT, 3, 8, 12, 2.6));
  // the lever slot with its four stops: 10, 25, 50, 100 %
  const slot = { x: SPLIT.x + 10, y: SPLIT.y + 7, w: 60, d: 4, r: 2 };
  out.push(outline(slot, SPLIT_H, "lo", 3));
  for (const s of [0, 0.15, 0.4, 1]) out.push(L(k.lineOnTop([slot.x + 2 + s * 56, slot.y - 2], [slot.x + 2 + s * 56, slot.y - 0.2], SPLIT_H, P), { tone: "mid" }));
  out.push(card("c-deploy-strategy applications-canary", `<g data-part="lever">${S(k.cylinder(slot.x + 2, slot.y + 2, 1.4, SPLIT_H, 7, P, 14), { tone: "hi" })}${S(k.cylinder(slot.x + 2, slot.y + 2, 3, SPLIT_H + 7, 3, P, 20), { tone: "hi" })}</g>`));
  // the breaker that stops the rollout on its own when a threshold is crossed
  const br = { x: SPLIT.x + 86, y: SPLIT.y + 5, w: 14, d: 10, r: 1 };
  out.push(card("applications-auto-rollback", box(br, SPLIT_H, 3, "hi", 0.3, 2) + box({ x: br.x + 4, y: br.y + 3, w: 6, d: 4, r: 0.5 }, SPLIT_H + 3, 2.4, "mid", 0, 1)));
  out.push(leds(SPLIT, 9, 4));
  return card("c-deploy-strategy", out.join(""));
}
// ten traffic lanes from the splitter's back face to the pods: nine to the old version, one to the new
const LANES = Array.from({ length: 10 }, (_, i) => {
  const target = i === 9 ? PODS.find((p) => p.fresh && p.node === 2) : PODS.filter((p) => !p.fresh)[i % 10];
  const x0 = SPLIT.x + 8 + i * 11;
  const tp = target.plan;
  return { fresh: i === 9, pts: [[x0, SPLIT.y, 3], [x0, SPLIT.y - 4, 2.6], [tp.x + tp.w / 2, tp.y + tp.d + 2, 2.6]] };
});
function lanes() {
  return LANES.map((l) => (l.fresh ? card("applications-canary", wire(l.pts, "mid")) : card("c-k8s-workloads", wire(l.pts, "faint")))).join("");
}
function database() {
  const out = [halo(DB, 0)];
  out.push(card("data-postgresql", box(DB, 0, DB_H, "mid", 0.7, 3) + vents(DB, 4, 16, 14, 3) + leds(DB, 20, 3) +
    // drive bays on the front
    L(Array.from({ length: 4 }, (_, i) => poly([[DB.x + 4 + i * 17, DB.y + DB.d, 4], [DB.x + 18 + i * 17, DB.y + DB.d, 4], [DB.x + 18 + i * 17, DB.y + DB.d, 18], [DB.x + 4 + i * 17, DB.y + DB.d, 18]], true)).join(""), { tone: "lo" })));
  // the orders table, as a tray of columns on the server: four old columns, the new one beside them
  const z = DB_H;
  out.push(box({ ...TABLE, r: 1 }, z, 1.2, "lo", 0.3, 2));
  const cols = [];
  for (let c = 0; c < 4; c++) {
    const col = { x: TABLE.x + 3 + c * 12, y: TABLE.y + 3, w: 10, d: TABLE.d - 6, r: 0.6 };
    cols.push(box(col, z + 1.2, 3, "mid", 0.2, 1));
    cols.push(L(Array.from({ length: 6 }, (_, r) => k.lineOnTop([col.x, col.y + 5 + r * 6], [col.x + col.w, col.y + 5 + r * 6], z + 4.2, P)).join(""), { tone: "faint" }));
  }
  out.push(cols.join(""));
  const fresh = { x: TABLE.x + 3 + 4 * 12, y: TABLE.y + 3, w: 9, d: TABLE.d - 6, r: 0.6 };
  out.push(card("data-expand-contract data-online-schema", `<g data-part="column">${box(fresh, z + 1.2, 3, "hi", 0.2, 1)}${L(Array.from({ length: 6 }, (_, r) => k.lineOnTop([fresh.x, fresh.y + 5 + r * 6], [fresh.x + fresh.w, fresh.y + 5 + r * 6], z + 4.2, P)).join(""), { tone: "faint" })}</g>`));
  // the padlock an exclusive ALTER TABLE lock would hang on the table
  const lockAt = [TABLE.x + TABLE.w + 1, TABLE.y + TABLE.d - 10];
  const body = { x: lockAt[0], y: lockAt[1], w: 4, d: 7, r: 0.8 };
  const shackle = k.pathOf(Array.from({ length: 13 }, (_, i) => { const a = Math.PI * (i / 12); return at([lockAt[0] + 2, lockAt[1] + 3.5 - Math.cos(a) * 2.4, z + 4 + Math.sin(a) * 3.2]); }));
  out.push(card("data-migration-lock", box(body, z - 3, 7, "mid", 0.3, 1) + `<path class="iso-line" data-tone="mid" d="${shackle}" style="stroke-width:1px"/>` + dots([[lockAt[0] + 4, lockAt[1] + 3.5, z]], 0.5, "lo")));
  return out.join("");
}

// ---------- assemble ----------
const items = [];
const add = (x, y, svg) => items.push({ key: depth(x, y), svg });
add(CAB.x + CAB.w / 2, CAB.y + CAB.d / 2, cabinet());
add(DRAWER.x + DRAWER.w / 2, DRAWER.y + DRAWER.d / 2, drawer());
add(ARGO.x + ARGO.w / 2, ARGO.y + ARGO.d / 2, argo());
add(CRATE.x + 9, CRATE.y + 9, crate());
add(GATE.x + 5, GATE.y + GATE.d / 2, gate());
add(DB.x + DB.w / 2, DB.y + DB.d / 2, database());
add(SPLIT.x + SPLIT.w / 2, SPLIT.y + SPLIT.d / 2, splitter());
const clusterSvg = [cluster(), ...NODES.map((n, i) => node(n, i)), lanes(), ...[...PODS].sort((a, b) => depth(a.plan.x, a.plan.y) - depth(b.plan.x, b.plan.y)).map(pod)].join("");
add(CLUSTER.x + 30, CLUSTER.y + 40, clusterSvg);
items.sort((a, b) => a.key - b.key);

// cables lying on the bench: the drawer to Argo CD (it watches the repo), Argo to the gate,
// Argo to the database (the migration job) and the gate into the cluster
const watch = [[DRAWER.x + DRAWER.w, DRAWER.y + 6, 0.6], [-130, DRAWER.y + 6, 0.6], [-130, ARGO.y + ARGO.d, 0.6], [ARGO.x + 6, ARGO.y + ARGO.d, 0.6]];
const toGate = [[ARGO.x + 30, ARGO.y + ARGO.d, 0.6], [ARGO.x + 30, GATE.y - 4, 0.6], [GATE.x + 5, GATE.y - 4, 0.6]];
const toDb = [[ARGO.x + ARGO.w, ARGO.y + 8, 0.6], [100, ARGO.y + 8, 0.6], [100, DB.y + 10, 0.6], [DB.x, DB.y + 10, 0.6]];
const cables = card("distributed-gitops", wire(watch, "lo")) + card("c-declarative", wire(toGate, "lo")) + wire(toDb, "faint");

const NEW = PODS.find((p) => p.fresh && p.node === 2).plan;
const NEW1 = PODS.find((p) => p.fresh && p.node === 1).plan;
const podTop = (p) => [p.x + p.w / 2, p.y + p.d / 2, 2.4 + NODE_H + 9];
const PATHS = {
  "pull-request-gitops": [[BENCH.x + 2, DRAWER.y + 18, 0.6], [DRAWER.x - 4, DRAWER.y + 18, 0.6], [DRAWER.x + 10, DRAWER.y + 24.5, DRAWER_Z + 16.6], [DRAWER.x + DRAWER.w - 10, DRAWER.y + 24.5, DRAWER_Z + 16.6]],
  "reconciliation-argo": [[DRAWER.x + DRAWER.w - 10, DRAWER.y + 24.5, DRAWER_Z + 16.6], ...watch, [ARGO.x + 20, ARGO.y + 14, ARGO_H], [ARGO.x + 30, ARGO.y + ARGO.d, 0.6], ...toGate.slice(1), [GATE.x + 5, GATE.y + GATE.d / 2, GATE_H - 2], [CRATE.x + 9, CRATE.y + CRATE.d, 7], [GATE.x + 5, GATE.y + GATE.d / 2, 2], [CLUSTER.x + 10, GATE.y + GATE.d / 2, 2.4]],
  "migration-base": [[ARGO.x + 20, ARGO.y + 14, ARGO_H], ...toDb, [DB.x + 20, DB.y + 10, DB_H + 1.2], [TABLE.x + 3 + 4 * 12 + 4.5, TABLE.y + 8, DB_H + 4.2], [TABLE.x + 3 + 4 * 12 + 4.5, TABLE.y + TABLE.d - 6, DB_H + 4.2]],
  canary: [[SPLIT.x + 2 + 5, SPLIT.y + 9, SPLIT_H + 10], [SPLIT.x + SPLIT.w - 12, SPLIT.y + 4, SPLIT_H], ...LANES[9].pts, podTop(NEW)],
  "demarrage-des-pods": [[CLUSTER.x + 4, CLUSTER.y + CLUSTER.d - 4, 2.4], [NODES[1].x + 4, NODES[1].y + NODES[1].d - 4, 2.4 + NODE_H], podTop(NEW1), [NODES[2].x + 4, NODES[2].y + NODES[2].d - 4, 2.4 + NODE_H], podTop(NEW)],
};
const READOUT = {
  "pull-request-gitops": "≈ 1 min · une PR change le tag",
  "reconciliation-argo": "≈ 1–3 min · désiré → réel",
  "migration-base": "ADD COLUMN nullable · sans réécrire",
  canary: "paliers 10 → 25 → 50 → 100 %",
  "demarrage-des-pods": "≈ 10 s – 2 min · readiness au vert",
};
const podPin = (p) => [p.x + p.w / 2, p.y + 3, 2.4 + NODE_H + 6];

J.write({
  en: {
    title: "The deployment",
    readouts: {
      "pull-request-gitops": "≈ 1 min · a PR bumps the tag",
      "reconciliation-argo": "≈ 1–3 min · desired → actual",
      "migration-base": "ADD COLUMN nullable · no rewrite",
      canary: "steps 10 → 25 → 50 → 100 %",
      "demarrage-des-pods": "≈ 10 s – 2 min · readiness green",
    },
    label: "A deployment bench. On the left, the configuration repository as a card cabinet with its drawer pulled out: each card is a commit, and the new one carries the image tag. Argo CD, a controller box with a drift dial, is wired to the drawer and to the cluster's admission gate, where the signature seal of the image crate is checked. In the middle, the Kubernetes cluster: three worker nodes, lids off, with their pods, two of them the new version, fed by a traffic splitter whose lever sits on 10 %. On the right, the PostgreSQL server with its orders table, where the new column is added beside the others, under the padlock a careless ALTER would take.",
    caption: "Deploying is a commit: the new card in the configuration drawer. Argo CD sees the gap between that desired state and the cluster, has the image's signature checked at the gate, and applies it; the migration only adds a column, so old and new code run side by side; the splitter sends 10 % of the traffic to the new pods, which get traffic only once their readiness probe is green.",
  },
  file: "deploy",
  fig: "Fig 4",
  title: "Le déploiement",
  label:
    "Un établi de déploiement. À gauche, le dépôt de configuration en meuble à fiches, tiroir ouvert : chaque fiche est un commit, la nouvelle porte le tag de l'image. Argo CD, un boîtier contrôleur avec un cadran de dérive, est relié au tiroir et à la porte d'admission du cluster, où le sceau de signature de la caisse d'image est vérifié. Au centre, le cluster Kubernetes : trois nœuds ouverts avec leurs pods, dont deux de la nouvelle version, alimentés par un répartiteur de trafic dont le levier est sur 10 %. À droite, le serveur PostgreSQL et sa table des commandes, où la nouvelle colonne s'ajoute à côté des autres, sous le cadenas qu'un ALTER mal choisi prendrait.",
  caption:
    "Déployer, c'est un commit : la nouvelle fiche dans le tiroir de configuration. Argo CD voit l'écart entre cet état désiré et le cluster, fait vérifier la signature de l'image à l'entrée et l'applique ; la migration ne fait qu'ajouter une colonne, pour que l'ancien et le nouveau code tournent ensemble ; le répartiteur envoie 10 % du trafic aux nouveaux pods, qui ne reçoivent du trafic qu'une fois leur readiness probe au vert.",
  body: [bench(), cables, ...items.map((i) => i.svg)],
  paths: PATHS,
  readouts: READOUT,
  anchors: {
    "distributed-gitops": [CAB.x + CAB.w / 2, CAB.y + 14, CAB_H],
    "distributed-helm": [DRAWER.x + 10, DRAWER.y + 24.5, DRAWER_Z + 16.6],
    "c-declarative": [ARGO.x + 6, ARGO.y + 6, ARGO_H],
    "distributed-drift": [ARGO.x + 20, ARGO.y + 14, ARGO_H],
    "c-kubernetes": [CLUSTER.x + 4, CLUSTER.y + CLUSTER.d - 4, 2.4],
    "security-signing": [GATE.x + 5, GATE.y + GATE.d / 2, GATE_H],
    "data-expand-contract": [TABLE.x + 3 + 4 * 12 + 4.5, TABLE.y + 10, DB_H + 4.2],
    "data-migration-lock": [TABLE.x + TABLE.w + 3, TABLE.y + TABLE.d - 6.5, DB_H + 4],
    "data-online-schema": [TABLE.x + 3 + 4 * 12 + 4.5, TABLE.y + TABLE.d - 8, DB_H + 4.2],
    "data-postgresql": [DB.x + 8, DB.y + DB.d, DB_H - 4],
    "applications-canary": podPin(NEW),
    "c-deploy-strategy": [SPLIT.x + 30, SPLIT.y + 9, SPLIT_H],
    "c-k8s-workloads": podPin(PODS[0].plan),
    "applications-auto-rollback": [SPLIT.x + 93, SPLIT.y + 10, SPLIT_H + 3],
    "distributed-probes-limits": [PODS[3].plan.x + PODS[3].plan.w - 2.5, PODS[3].plan.y + PODS[3].plan.d, 2.4 + NODE_H + 3],
    "c-cgroups-ns": [NEW1.x + 2, NEW1.y + NEW1.d / 2, 2.4 + NODE_H + 6],
    "c-container": [NEW1.x + NEW1.w / 2, NEW1.y + NEW1.d / 2, 2.4 + NODE_H + 9],
    "distributed-crashloop": [PODS[5].plan.x + PODS[5].plan.w / 2 + 5.4, PODS[5].plan.y + PODS[5].plan.d / 2, 2.4 + NODE_H + 9.2],
  },
  extraLive: `
const LEVER = ${JSON.stringify(k.axisVector(P, [1, 0, 0]))};
const ARGO_DIAL = ${JSON.stringify([ARGO.x + 20, ARGO.y + 14, 8, ARGO_H])};
const lever = svg.querySelector('[data-part="lever"]');
const drift = svg.querySelector('[data-part="drift"]');
const card = svg.querySelector('[data-part="newcard"]');
const column = svg.querySelector('[data-part="column"]');
const fresh = [...svg.querySelectorAll('[data-fresh]')];
const up = axisVector(P, [0, 0, 1]);
const STOPS = { 0: 0, 1: 0, 2: 0, 3: 0, 4: 0 };
let leverAt = 0, crash = 0;
function phaseShow(index) {}
function phaseFrame({ index, after, d, total, calm, dt }) {
  // the new card rises as the PR merges
  const rise = index === 0 ? Math.min(1, Math.max(0, d / total)) : 1;
  card.setAttribute("transform", "translate(" + (up[0] * (rise - 1) * 6).toFixed(2) + " " + (up[1] * (rise - 1) * 6).toFixed(2) + ")");
  // the drift dial: off while Argo compares, back to zero once applied
  const a = index === 1 ? (calm ? -0.6 : -0.6 + Math.min(1, Math.max(0, after + 1)) * 0.0 + Math.sin(Math.min(1, d / total) * Math.PI) * 1.4) : -0.6;
  const [cx, cy, r, z] = ARGO_DIAL;
  drift.setAttribute("d", lineOnTop([cx, cy], [cx + Math.sin(a) * r, cy - Math.cos(a) * r], z + 0.1, P));
  // the lever: on 10 % for the canary (stop 0.15 of the slot), at 0 before
  const want = index >= 3 ? 0.15 * 56 : 0;
  leverAt = calm ? want : leverAt + (want - leverAt) * (1 - Math.exp(-dt / 0.3));
  lever.setAttribute("transform", "translate(" + (LEVER[0] * leverAt).toFixed(2) + " " + (LEVER[1] * leverAt).toFixed(2) + ")");
  // the new column fades in with the migration; the new pods start on the last step
  column.style.opacity = index < 2 ? "0.25" : index === 2 && !calm ? String(Math.min(1, 0.25 + d / total)) : "1";
  const start = index === 4 && !calm ? Math.min(1, d / total) : index >= 3 ? 1 : 0.35;
  fresh.forEach((g) => { g.style.opacity = String(index === 4 ? 0.35 + 0.65 * start : index >= 3 ? 1 : 0.35); });
}
`,
});
