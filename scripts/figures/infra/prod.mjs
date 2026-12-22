// Infra journey, phase 5 « En production » (5 steps), drawn with the anatomy kit.
// The object: the production bench. A client laptop on the left, then the chain its
// request crosses: the DNS server, the CDN edge cabinet, the cloud load balancer and the
// ingress (reverse proxy, with its TLS padlock and the certificate cert-manager renews).
// In the middle, what the cluster really is: one physical server, open, with its two
// power supplies on the A and B power strips, a hypervisor plate on top and the Linux VMs
// (the Kubernetes nodes) standing on it, pods on each; a fourth VM slides in when the
// autoscaler adds a node, and the cost meter in front counts it. On the right, the
// database: connection pooler, primary, replica fed by the WAL, and the immutable backup
// vault with its time ruler (PITR). At the back, the monitoring wall: p50/p99 curves and a trace.
import { journey } from "../journey.mjs";

// ---------- world ----------
const BENCH = { x: -215, y: -100, w: 430, d: 200, r: 8 };
const CLIENT = { x: -206, y: 34, w: 28, d: 18 };
const DNS = { x: -202, y: -22, w: 30, d: 24 };
const CDN = { x: -162, y: -8, w: 34, d: 40 };
const LB = { x: -116, y: 10, w: 38, d: 28 };
const ING = { x: -68, y: 10, w: 40, d: 28 };
const SRV = { x: -14, y: -42, w: 128, d: 88 };
const SRV_H = 12;
const HV = { x: -10, y: -30, w: 120, d: 72 };
const HV_Z = SRV_H;
const VM_Z = HV_Z + 2;
const VMS = [0, 1, 2, 3].map((i) => ({ x: -6 + i * 30, y: -26, w: 26, d: 64 }));
const VM_H = 8;
const PDU = [{ x: 20, y: -96, w: 40, d: 6 }, { x: 66, y: -96, w: 40, d: 6 }];
const POOL = { x: 122, y: 8, w: 20, d: 24 };
const PRI = { x: 150, y: 0, w: 42, d: 34 };
const REP = { x: 150, y: -60, w: 42, d: 34 };
const VAULT = { x: 140, y: 54, w: 60, d: 32 };
const METER = { x: 12, y: 62, w: 36, d: 18 };
const WALL = { x: -196, y: -94, w: 156, d: 4 };
const SCREENS = [{ x0: -192, x1: -122 }, { x0: -114, x1: -44 }];
const SCR_Z0 = 26, SCR_Z1 = 62;

const J = await journey({
  page: "infra",
  phase: "en-production",
  fit: [
    [BENCH.x, BENCH.y, -14], [BENCH.x + BENCH.w, BENCH.y, -14], [BENCH.x, BENCH.y + BENCH.d, -14], [BENCH.x + BENCH.w, BENCH.y + BENCH.d, -14],
    [BENCH.x, BENCH.y, SCR_Z1 + 4], [BENCH.x + BENCH.w, BENCH.y, 30], [BENCH.x + BENCH.w, BENCH.y + BENCH.d, 0],
  ],
  azimuth: 62,
  elevation: 38,
});
const { k, P, at, S, L, D, poly, card, planeOf, flat } = J;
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
function server1u(plan, h, ids, extra = "") {
  return card(ids, halo(plan, 0) + box(plan, 0, h, "mid", 0.6, 3) + vents(plan, 3, h - 4, Math.floor((plan.w - 14) / 2.6), 2.6) + leds(plan, h - 2.5, 2) + extra);
}
function client() {
  const base = { ...CLIENT };
  const out = [halo(base, 0), box(base, 0, 2, "mid", 0.3, 2)];
  out.push(L(Array.from({ length: 3 }, (_, r) => k.lineOnTop([base.x + 3, base.y + 4 + r * 3.4], [base.x + base.w - 3, base.y + 4 + r * 3.4], 2, P)).join(""), { tone: "faint" }));
  out.push(box({ x: base.x, y: base.y - 1.6, w: base.w, d: 1.6 }, 2, 17, "mid", 0.3, 1));
  out.push(L(poly([[base.x + 2, base.y, 4], [base.x + base.w - 2, base.y, 4], [base.x + base.w - 2, base.y, 17], [base.x + 2, base.y, 17]], true), { tone: "lo" }));
  return out.join("");
}
function dns() { return server1u(DNS, 14, "c-dns", dots([[DNS.x + 6, DNS.y + DNS.d, 11]], 0.5, "hi")); }
function cdn() {
  const out = [halo(CDN, 0), box(CDN, 0, 30, "mid", 0.6, 3)];
  // front grille and four cache drives
  for (let i = 0; i < 4; i++) out.push(L(poly([[CDN.x + 3 + i * 7.5, CDN.y + CDN.d, 3], [CDN.x + 9 + i * 7.5, CDN.y + CDN.d, 3], [CDN.x + 9 + i * 7.5, CDN.y + CDN.d, 12], [CDN.x + 3 + i * 7.5, CDN.y + CDN.d, 12]], true), { tone: "lo" }));
  out.push(L(Array.from({ length: 6 }, (_, i) => poly([[CDN.x + 4, CDN.y + CDN.d, 16 + i * 2], [CDN.x + CDN.w - 4, CDN.y + CDN.d, 16 + i * 2]])).join(""), { tone: "faint" }));
  out.push(leds(CDN, 27, 3));
  return card("networks-cdn", out.join(""));
}
function lb() { return server1u(LB, 12, "c-load-balancer", L(Array.from({ length: 4 }, (_, i) => k.lineOnTop([LB.x + 6 + i * 8, LB.y + 6], [LB.x + 6 + i * 8, LB.y + LB.d - 6], 12, P)).join(""), { tone: "faint" })); }
function ingress() {
  let out = server1u(ING, 12, "networks-reverse-proxy");
  // the TLS padlock on the lid, and the certificate standing beside it, renewed by ACME
  const lockAt = [ING.x + 10, ING.y + 12];
  const body = { x: lockAt[0], y: lockAt[1], w: 7, d: 5, r: 0.8 };
  const shackle = k.pathOf(Array.from({ length: 13 }, (_, i) => { const a = Math.PI * (i / 12); return at([lockAt[0] + 3.5 - Math.cos(a) * 2.4, lockAt[1] + 2.5, 18 + Math.sin(a) * 3]); }));
  out += card("networks-reverse-proxy", box(body, 12, 6, "hi", 0.3, 1) + `<path class="iso-line" data-tone="hi" d="${shackle}" style="stroke-width:1px"/>`);
  const cert = { x: ING.x + 22, y: ING.y + 10, w: 12, d: 1.2 };
  out += card("networks-acme", `<g data-part="cert">${box(cert, 12, 15, "hi", 0, 1)}${L([8, 6, 7].map((w, i) => poly([[cert.x + 2, cert.y + cert.d, 24 - i * 3], [cert.x + 2 + w, cert.y + cert.d, 24 - i * 3]])).join(""), { tone: "lo", free: true })}${L(k.sideRing([cert.x + 9, cert.y + cert.d, 15], 1.6, "y", P), { tone: "mid" })}</g>`);
  return out;
}
function physical() {
  const out = [halo(SRV, 0)];
  out.push(card("c-server", box(SRV, 0, SRV_H, "mid", 0.7, 3) + vents(SRV, 3, SRV_H - 3, 40, 2.6) + leds(SRV, SRV_H - 2.5, 3)));
  // two power supplies at the back, one on each power strip (A and B)
  for (let i = 0; i < 2; i++) {
    const psu = { x: SRV.x + 36 + i * 46, y: SRV.y - 6, w: 30, d: 6 };
    out.push(card("circ-dual-psu", box(psu, 2, 8, "hi", 0.3, 2) + dots([[psu.x + psu.w - 3, psu.y, 6]], 0.5, "hi")));
  }
  // the hypervisor: the plate every VM stands on
  out.push(card("c-virtualization", box(HV, HV_Z, 2, "lo", 0.4, 3) + outline(k.insetPlan(HV, 2), HV_Z + 2, "faint", 2)));
  return out.join("");
}
function pdu(p, i) {
  const out = [box(p, 0, 6, "lo", 0.3, 2)];
  out.push(dots(Array.from({ length: 5 }, (_, j) => [p.x + 4 + j * 8, p.y + p.d, 3]), 0.5, "mid"));
  out.push(k.faceTextSvg(k.sideMatrix([p.x + p.w - 6, p.y + p.d], 1.2, P, "left"), i ? "B" : "A", { size: 3.2, tone: "mid" }));
  return card("circ-dual-psu", out.join(""));
}
function vm(v, i) {
  const out = [];
  const fresh = i === 3;
  out.push(box(v, VM_Z, VM_H, fresh ? "hi" : "mid", 0.5, 2));
  out.push(outline(k.insetPlan(v, 2), VM_Z + VM_H, "lo"));
  // the kernel module slot: the part a patch replaces
  const kern = { x: v.x + 4, y: v.y + 4, w: v.w - 8, d: 8, r: 0.6 };
  out.push(card("os-patching", box(kern, VM_Z + VM_H, 1.4, "lo", 0, 1) + L(k.lineOnTop([kern.x + 2, kern.y + 4], [kern.x + kern.w - 2, kern.y + 4], VM_Z + VM_H + 1.4, P), { tone: "faint" })));
  // pods on the node
  for (let j = 0; j < 2; j++) {
    const p = { x: v.x + 4, y: v.y + 18 + j * 22, w: v.w - 8, d: 16, r: 1.2 };
    out.push(box(p, VM_Z + VM_H, 5, fresh ? "hi" : "mid", 0.3, 2) + outline(k.insetPlan(p, 2.6), VM_Z + VM_H + 5, "faint"));
  }
  // rightsizing: the cost tag hanging on each node
  const tag = { x: v.x + v.w - 1, y: v.y + v.d - 12, w: 1, d: 7 };
  out.push(card("distributed-rightsizing", box(tag, VM_Z + 1, 5, "hi", 0, 1) + dots([[tag.x + 1, tag.y + 3.5, VM_Z + 5]], 0.45, "lo")));
  const ids = fresh ? "c-linux distributed-autoscaling c-scaling" : "c-linux";
  return `<g${fresh ? ' data-part="newvm"' : ""}>${card(ids, out.join(""))}</g>`;
}
function pooler() {
  const out = server1u(POOL, 10, "data-pooling", L(k.lineOnTop([POOL.x + 4, POOL.y + 6], [POOL.x + 4, POOL.y + POOL.d - 6], 10, P), { tone: "faint" }));
  return out;
}
function dbserver(plan, ids, h = 22) {
  return card(ids, halo(plan, 0) + box(plan, 0, h, "mid", 0.6, 3) + L(Array.from({ length: 3 }, (_, i) => poly([[plan.x + 4 + i * 12, plan.y + plan.d, 4], [plan.x + 14 + i * 12, plan.y + plan.d, 4], [plan.x + 14 + i * 12, plan.y + plan.d, 15], [plan.x + 4 + i * 12, plan.y + plan.d, 15]], true)).join(""), { tone: "lo" }) + leds(plan, 19, 2) +
    // three stacked platters on the lid: the PostgreSQL data files
    [0, 1, 2].map((s) => S(k.cylinder(plan.x + plan.w / 2, plan.y + plan.d / 2, 9, h + s * 2.4, 1.8, P, 32), { tone: "mid" })).join(""));
}
function vault() {
  const out = [halo(VAULT, 0), box(VAULT, 0, 20, "mid", 0.8, 3)];
  // a door with its wheel: the object store in immutable (WORM) mode
  const fy = VAULT.y + VAULT.d;
  out.push(L(poly([[VAULT.x + 4, fy, 3], [VAULT.x + 34, fy, 3], [VAULT.x + 34, fy, 17], [VAULT.x + 4, fy, 17]], true), { tone: "lo" }));
  out.push(card("data-immutable-backup", L(k.sideRing([VAULT.x + 19, fy, 10], 4.6, "y", P), { tone: "hi" }) + L(poly([[VAULT.x + 14.4, fy, 10], [VAULT.x + 23.6, fy, 10]]) + poly([[VAULT.x + 19, fy, 5.4], [VAULT.x + 19, fy, 14.6]]), { tone: "hi" }) + dots([[VAULT.x + 19, fy, 10]], 0.7, "hi")));
  // the time ruler on top: full backups (major ticks) and the archived WAL between them
  const strip = { x: VAULT.x + 4, y: VAULT.y + 8, w: VAULT.w - 8, d: 6, r: 0.8 };
  const t = k.topTicks(strip.x + 2, strip.x + strip.w - 2, 2, 6, strip.y + 0.6, 20.6, [1.4, 3.2], P);
  out.push(card("data-pitr", box(strip, 20, 0.6, "lo", 0, 2) + L(t.minor, { tone: "lo" }) + L(t.major, { tone: "hi" }) + `<path class="iso-line" data-tone="lit" data-part="pitr" d="${k.lineOnTop([strip.x + 30, strip.y - 1], [strip.x + 30, strip.y + strip.d + 1], 20.7, P)}" style="stroke-width:1px"/>`));
  return card("c-backup", out.join(""));
}
function meter() {
  const out = [halo(METER, 0), box(METER, 0, 12, "mid", 0.5, 2)];
  const fy = METER.y + METER.d;
  out.push(`<g transform="${planeOf(fy)}"><path class="hwf-o-lcd" d="${flat(METER.x + 3, 3, METER.x + METER.w - 3, 9.5, 0.8)}"/><text class="hwf-o-lcdtext" data-part="bill" x="${METER.x + METER.w - 4}" y="-4.4" font-size="4.6" text-anchor="end">412 €/j</text></g>`);
  out.push(dial(METER.x + METER.w / 2, METER.y + 8, 5.4, 12, "costneedle"));
  return card("distributed-cloud-bill", out.join(""));
}
function monitorWall() {
  const out = [];
  // the stand: two posts and a rail, screens hung on it
  for (const x of [WALL.x + 10, WALL.x + WALL.w - 14]) out.push(box({ x, y: WALL.y - 2, w: 4, d: 4 }, 0, SCR_Z1 - 4, "lo", 0.3, 1));
  out.push(box({ x: WALL.x, y: WALL.y - 2, w: WALL.w, d: 3 }, SCR_Z0 - 4, 3, "mid", 0.3, 1));
  const fy = WALL.y + WALL.d;
  SCREENS.forEach((s, i) => {
    const panel = { x: s.x0, y: WALL.y, w: s.x1 - s.x0, d: WALL.d };
    out.push(box(panel, SCR_Z0, SCR_Z1 - SCR_Z0, "mid", 0.4, 2));
    const glass = flat(s.x0 + 2.5, SCR_Z0 + 2.5, s.x1 - 2.5, SCR_Z1 - 2.5, 1);
    let content = "";
    if (i === 0) {
      // latency over time: p50 low and flat, p99 above it, the SLO line dashed across
      const W = s.x1 - s.x0 - 10;
      const p50 = [], p99 = [];
      for (let t = 0; t <= 40; t++) {
        const x = s.x0 + 5 + (t / 40) * W;
        p50.push([x, -(SCR_Z0 + 8 + 2 * Math.sin(t * 0.7) + 1)]);
        p99.push([x, -(SCR_Z0 + 16 + 4 * Math.sin(t * 0.43) + 2 * Math.sin(t * 1.3))]);
      }
      content = `<path class="hwf-o-chart" d="${k.pathOf(p50)}"/>` + card("c-percentiles", `<path class="hwf-o-chart hwf-o-chart-hi" d="${k.pathOf(p99)}"/>`) +
        `<path class="hwf-o-slo" d="M${s.x0 + 5} ${-(SCR_Z0 + 27)}H${s.x1 - 5}"/>`;
      out.push(`<g transform="${planeOf(fy)}">${card("distributed-prometheus", `<path class="hwf-o-glass" d="${glass}"/>`)}${content}</g>`);
    } else {
      // a trace: one bar per span, nested (service → PostgreSQL → external call)
      const bars = [[0, 60, 0], [4, 30, 1], [8, 22, 2], [36, 20, 1], [40, 10, 2], [58, 0, 0]].filter((b) => b[1] > 0);
      content = bars.map(([x, w, lvl], j) => `<path class="hwf-o-span" d="${flat(s.x0 + 5 + x, SCR_Z1 - 8 - j * 5, s.x0 + 5 + x + w, SCR_Z1 - 5 - j * 5, 0.6)}"/>`).join("");
      out.push(`<g transform="${planeOf(fy)}">${card("distributed-otel", `<path class="hwf-o-glass" d="${glass}"/>${content}`)}</g>`);
    }
  });
  return card("c-observability", out.join(""));
}

// ---------- assemble ----------
const items = [];
const add = (x, y, svg) => items.push({ key: depth(x, y), svg });
add(WALL.x + 60, WALL.y, monitorWall());
PDU.forEach((p, i) => add(p.x + 20, p.y + 3, pdu(p, i)));
add(DNS.x + 15, DNS.y + 12, dns());
add(CDN.x + 17, CDN.y + 20, cdn());
add(CLIENT.x + 14, CLIENT.y + 9, client());
add(LB.x + 19, LB.y + 14, lb());
add(ING.x + 20, ING.y + 14, ingress());
add(SRV.x + 20, SRV.y + 20, physical() + VMS.map((v, i) => vm(v, i)).join(""));
add(REP.x + 21, REP.y + 17, dbserver(REP, "c-replication"));
add(POOL.x + 10, POOL.y + 12, pooler());
add(PRI.x + 21, PRI.y + 17, dbserver(PRI, "data-postgresql"));
add(VAULT.x + 30, VAULT.y + 16, vault());
add(METER.x + 18, METER.y + 9, meter());
items.sort((a, b) => a.key - b.key);

// cables on the bench
const Z = 0.6;
const reqLine = [[CLIENT.x + CLIENT.w, CLIENT.y + 6, Z], [CDN.x + CDN.w + 4, CLIENT.y + 6, Z], [CDN.x + CDN.w + 4, LB.y + 14, Z], [LB.x, LB.y + 14, Z]];
const dnsLine = [[CLIENT.x + 6, CLIENT.y, Z], [CLIENT.x + 6, DNS.y + DNS.d + 4, Z], [DNS.x + 14, DNS.y + DNS.d + 4, Z], [DNS.x + 14, DNS.y + DNS.d, Z]];
const lbIng = [[LB.x + LB.w, LB.y + 14, Z], [ING.x, ING.y + 14, Z]];
const ingSrv = [[ING.x + ING.w, ING.y + 14, Z], [SRV.x - 4, ING.y + 14, Z], [SRV.x - 4, SRV.y + 60, Z], [SRV.x, SRV.y + 60, Z]];
const psuA = [[SRV.x + 51, SRV.y - 6, 2], [SRV.x + 51, PDU[0].y + PDU[0].d + 4, Z], [PDU[0].x + 30, PDU[0].y + PDU[0].d + 4, Z], [PDU[0].x + 30, PDU[0].y + PDU[0].d, 3]];
const psuB = [[SRV.x + 97, SRV.y - 6, 2], [SRV.x + 97, PDU[1].y + PDU[1].d + 2, Z], [PDU[1].x + 26, PDU[1].y + PDU[1].d + 2, Z], [PDU[1].x + 26, PDU[1].y + PDU[1].d, 3]];
const srvPool = [[SRV.x + SRV.w, POOL.y + 12, Z], [POOL.x, POOL.y + 12, Z]];
const poolPri = [[POOL.x + POOL.w, POOL.y + 12, Z], [PRI.x, POOL.y + 12, Z]];
const wal = [[PRI.x + 34, PRI.y, Z], [PRI.x + 34, REP.y + REP.d, Z]];
const backup = [[PRI.x + 8, PRI.y + PRI.d, Z], [PRI.x + 8, VAULT.y, Z]];
const scrape = [[SRV.x + 4, SRV.y, Z], [SRV.x + 4, WALL.y + 12, Z], [WALL.x + WALL.w - 12, WALL.y + 12, Z], [WALL.x + WALL.w - 12, WALL.y + 2, 4]];
const cables = [
  card("c-dns", wire(dnsLine)), card("networks-cdn c-load-balancer", wire(reqLine)), card("c-load-balancer", wire(lbIng)), card("networks-reverse-proxy", wire(ingSrv)),
  card("circ-dual-psu", wire(psuA) + wire(psuB)), card("data-pooling", wire(srvPool, "mid") + wire(poolPri, "mid")), card("c-replication", wire(wal, "mid")), card("c-backup", wire(backup, "mid")),
  card("c-observability", wire(scrape, "faint")),
].join("");

const pod = (i, j) => [VMS[i].x + VMS[i].w / 2, VMS[i].y + 26 + j * 22, VM_Z + VM_H + 5];
const PATHS = {
  "trajet-requete": [[CLIENT.x + CLIENT.w / 2, CLIENT.y - 1, 12], [CLIENT.x + 6, CLIENT.y, Z], ...dnsLine.slice(1), [DNS.x + 15, DNS.y + 12, 14], [DNS.x + 14, DNS.y + DNS.d, Z], [CLIENT.x + CLIENT.w, CLIENT.y + 6, Z], [CDN.x + 17, CDN.y + 20, 30], ...reqLine.slice(1), [LB.x + 19, LB.y + 14, 12], ...lbIng.slice(1), [ING.x + 13.5, ING.y + 14.5, 18], ...ingSrv, pod(1, 1)],
  "sous-le-cluster": [pod(1, 1), [VMS[1].x + 13, VMS[1].y + 8, VM_Z + VM_H + 1.4], [HV.x + 4, HV.y + 4, HV_Z + 2], [SRV.x + 51, SRV.y + 4, SRV_H], [SRV.x + 51, SRV.y - 3, 10], ...psuA, [PDU[0].x + 30, PDU[0].y + 3, 6], [PDU[1].x + 26, PDU[1].y + 3, 6], ...[...psuB].reverse()],
  "base-et-sauvegardes": [pod(2, 1), [SRV.x + SRV.w - 4, POOL.y + 12, SRV_H], ...srvPool, [POOL.x + 10, POOL.y + 12, 10], ...poolPri, [PRI.x + 21, PRI.y + 17, 29.2], ...wal, [REP.x + 21, REP.y + 17, 29.2], [PRI.x + 8, PRI.y + PRI.d, Z], ...backup.slice(1), [VAULT.x + 34, VAULT.y + 11, 20.7], [VAULT.x + VAULT.w - 8, VAULT.y + 11, 20.7]],
  observabilite: [pod(0, 0), [SRV.x + 4, SRV.y + 4, SRV_H], ...scrape, [SCREENS[1].x1 - 10, WALL.y + WALL.d, SCR_Z0 + 20], [SCREENS[0].x1 - 10, WALL.y + WALL.d, SCR_Z0 + 18], [SCREENS[0].x0 + 10, WALL.y + WALL.d, SCR_Z0 + 16]],
  "autoscaling-et-couts": [pod(1, 0), [HV.x + 60, HV.y + 70, HV_Z + 2], [VMS[3].x + 13, VMS[3].y + 60, VM_Z], pod(3, 0), [VMS[3].x + 13, VMS[3].y + VMS[3].d, VM_Z], [METER.x + 18, METER.y, 12], [METER.x + 18, METER.y + 8, 12]],
};
const READOUT = {
  "trajet-requete": "≈ 50–300 ms de bout en bout",
  "sous-le-cluster": "nœud = VM · VM = serveur · A + B",
  "base-et-sauvegardes": "WAL en continu · PITR à la seconde",
  observabilite: "p50 et p99, pas la moyenne",
  "autoscaling-et-couts": "+1 nœud · payé à l'heure",
};

J.write({
  en: {
    title: "In production",
    readouts: {
      "trajet-requete": "≈ 50–300 ms end to end",
      "sous-le-cluster": "node = VM · VM = server · A + B",
      "base-et-sauvegardes": "WAL streamed · PITR to the second",
      observabilite: "p50 and p99, not the average",
      "autoscaling-et-couts": "+1 node · paid by the hour",
    },
    label: "The production bench. On the left a client laptop, then what its request crosses: the DNS server, the CDN edge cabinet, the cloud load balancer and the ingress, a reverse proxy with its TLS padlock and the certificate renewed by ACME. In the middle, what the cluster really is: one physical server, open, with two power supplies on the A and B power strips, a hypervisor plate and four Linux VMs, the Kubernetes nodes, with pods on them; the fourth VM is the one the autoscaler adds, and the cost meter in front counts it. On the right, the database: connection pooler, primary, a replica fed by the WAL, and the immutable backup vault with its time ruler. At the back, the monitoring wall: latency percentiles and a trace.",
    caption: "Production from the request down to the power strip. The client's request goes through DNS, the CDN, the load balancer and the ingress, where TLS ends, to a pod; that pod runs in a VM, on a hypervisor, on a server fed twice. The database keeps a replica and immutable backups, everything is measured in percentiles, and each node the autoscaler adds shows on the bill.",
  },
  file: "prod",
  fig: "Fig 5",
  title: "En production",
  label:
    "L'établi de production. À gauche un portable client, puis ce que sa requête traverse : le serveur DNS, l'armoire du CDN, le load balancer du cloud et l'ingress, un reverse proxy avec son cadenas TLS et le certificat renouvelé par ACME. Au centre, ce qu'est vraiment le cluster : un serveur physique ouvert, avec deux alimentations sur les barrettes A et B, un plateau d'hyperviseur et quatre VM Linux, les nœuds Kubernetes, portant des pods ; la quatrième VM est celle qu'ajoute l'autoscaler, et le compteur de coût devant la compte. À droite, la base : pooler de connexions, primaire, réplique alimentée par le WAL, et le coffre de sauvegardes immuables avec sa règle du temps. Au fond, le mur de supervision : percentiles de latence et une trace.",
  caption:
    "La production, de la requête jusqu'à la barrette électrique. La requête du client passe par le DNS, le CDN, le load balancer et l'ingress, où se termine le TLS, jusqu'à un pod ; ce pod tourne dans une VM, sur un hyperviseur, sur un serveur alimenté deux fois. La base garde une réplique et des sauvegardes immuables, tout est mesuré en percentiles, et chaque nœud ajouté par l'autoscaler se retrouve sur la facture.",
  body: [bench(), cables, ...items.map((i) => i.svg)],
  paths: PATHS,
  readouts: READOUT,
  holds: { "autoscaling-et-couts": 1.6 },
  anchors: {
    "c-dns": [DNS.x + 15, DNS.y + 12, 14],
    "networks-cdn": [CDN.x + 17, CDN.y + 20, 30],
    "c-load-balancer": [LB.x + 19, LB.y + 14, 12],
    "networks-reverse-proxy": [ING.x + 13.5, ING.y + 14.5, 18],
    "networks-acme": [ING.x + 28, ING.y + 11.2, 27],
    "c-linux": [VMS[0].x + 13, VMS[0].y + 34, VM_Z + VM_H + 5],
    "c-virtualization": [HV.x + 4, HV.y + HV.d - 4, HV_Z + 2],
    "c-server": [SRV.x + SRV.w - 20, SRV.y + SRV.d, SRV_H - 3],
    "os-patching": [VMS[1].x + 13, VMS[1].y + 8, VM_Z + VM_H + 1.4],
    "circ-dual-psu": [SRV.x + 51, SRV.y - 6, 10],
    "data-pooling": [POOL.x + 10, POOL.y + 12, 10],
    "c-replication": [REP.x + 21, REP.y + 17, 29.2],
    "c-backup": [VAULT.x + 50, VAULT.y + 20, 20],
    "data-pitr": [VAULT.x + 34, VAULT.y + 11, 20.7],
    "data-immutable-backup": [VAULT.x + 19, VAULT.y + VAULT.d, 14.6],
    "data-postgresql": [PRI.x + 21, PRI.y + 17, 29.2],
    "c-observability": [WALL.x + 6, WALL.y, SCR_Z0 - 1],
    "distributed-prometheus": [(SCREENS[0].x0 + SCREENS[0].x1) / 2, WALL.y + WALL.d, SCR_Z1 - 3],
    "distributed-otel": [(SCREENS[1].x0 + SCREENS[1].x1) / 2, WALL.y + WALL.d, SCR_Z1 - 3],
    "c-percentiles": [SCREENS[0].x0 + 30, WALL.y + WALL.d, SCR_Z0 + 16],
    "distributed-autoscaling": [VMS[3].x + 13, VMS[3].y + 50, VM_Z + VM_H + 5],
    "c-scaling": [VMS[3].x + 20, VMS[3].y + 10, VM_Z + VM_H],
    "distributed-rightsizing": [VMS[2].x + VMS[2].w, VMS[2].y + VMS[2].d - 8.5, VM_Z + 6],
    "distributed-cloud-bill": [METER.x + METER.w / 2, METER.y + 8, 12],
  },
  extraLive: `
const newvm = svg.querySelector('[data-part="newvm"]');
const bill = svg.querySelector('[data-part="bill"]');
const needleEl = svg.querySelector('[data-part="costneedle"]');
const pitr = svg.querySelector('[data-part="pitr"]');
const DIALC = ${JSON.stringify([METER.x + METER.w / 2, METER.y + 8, 3.4, 12])};
const SLIDE = axisVector(P, [0, 1, 0]);
const ALONG = axisVector(P, [1, 0, 0]);
function phaseFrame({ index, d, total, calm, after }) {
  // the autoscaler's node slides in on the hypervisor plate, and the bill follows
  const t = index === 4 ? (calm ? 1 : Math.min(1, Math.max(0, d / total))) : 0;
  const off = (1 - t) * 40;
  newvm.setAttribute("transform", "translate(" + (SLIDE[0] * off).toFixed(2) + " " + (SLIDE[1] * off).toFixed(2) + ")");
  newvm.style.opacity = String(t < 0.02 ? 0 : 0.3 + 0.7 * t);
  bill.textContent = (412 + Math.round(t * 103)) + " €/j";
  const a = -0.9 + t * 1.2;
  const [cx, cy, r, z] = DIALC;
  needleEl.setAttribute("d", lineOnTop([cx, cy], [cx + Math.sin(a) * r, cy - Math.cos(a) * r], z + 0.1, P));
  // PITR: the restore point walks along the WAL archive
  const p = index === 2 && !calm ? ((d / total) % 1) * 22 : 0;
  pitr.setAttribute("transform", "translate(" + (ALONG[0] * p).toFixed(2) + " " + (ALONG[1] * p).toFixed(2) + ")");
}
`,
  extraCss: `<style>
.hwf-o-glass{fill:var(--anatomy-shade-0)}
.hwf-o-chart{fill:none;stroke:var(--anatomy-mid);stroke-width:.8px}
.hwf-o-chart-hi{stroke:var(--anatomy-hi)}
.hwf-card[data-on] .hwf-o-chart-hi{stroke:var(--anatomy-lit)}
.hwf-o-slo{fill:none;stroke:var(--anatomy-lo);stroke-width:.6px;stroke-dasharray:2 2}
.hwf-o-span{fill:var(--anatomy-shade-3);stroke:var(--anatomy-lo);stroke-width:.5px}
.hwf-card[data-on] .hwf-o-span{fill:var(--anatomy-lit-top);stroke:var(--anatomy-hi)}
.hwf-o-lcd{fill:var(--anatomy-shade-0)}
.hwf-o-lcdtext{fill:var(--anatomy-hi);font-family:var(--anatomy-mono)}
</style>`,
});
