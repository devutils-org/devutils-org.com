// Infra journey, phase 6 « Quand ça casse » (6 steps), drawn with the anatomy kit.
// The object: the on-call desk. At the back, the monitoring wall: the p99 curve crossing
// the SLO line, and the burn-rate gauge, wired to the Alertmanager box and from there to
// the on-call phone ringing on the desk, beside the runbook binder and the incident
// channel screen. In front of it, the rollout controller with its rollback lever and the
// traffic lanes going back to the old version, under the GitOps drawer where the revert
// lands. On the right, the database console: the slow query, its EXPLAIN plan (a table
// scan where an index should be) and the connection pool, every slot taken. At the front,
// the error-budget tank draining, the MTTR clock, and the post-mortem board with the
// actions pinned to it and the four DORA dials.
import { journey } from "../journey.mjs";

// ---------- world ----------
const BENCH = { x: -215, y: -100, w: 430, d: 200, r: 8 };
const WALL = { x: -190, y: -94, w: 200, d: 4 };
const SCREENS = [{ x0: -186, x1: -96 }, { x0: -88, x1: 6 }];
const SCR_Z0 = 26, SCR_Z1 = 66;
const AM = { x: -178, y: -60, w: 40, d: 26 }; // Alertmanager box
const PHONE = { x: -186, y: 6, w: 14, d: 26 };
const BINDER = { x: -160, y: 0, w: 30, d: 36 };
const CHAT = { x: -122, y: -40, w: 48, d: 4 }; // incident channel screen (standing)
const CHAT_Z0 = 6, CHAT_Z1 = 34;
const ROLL = { x: -54, y: 0, w: 60, d: 40 }; // rollout controller
const ROLL_H = 12;
const DRAWER = { x: -50, y: -60, w: 44, d: 30 }; // GitOps config drawer (revert)
const DRAWER_H = 14;
const PODS_OLD = { x: 22, y: -64, w: 46, d: 40 };
const PODS_NEW = { x: 22, y: -10, w: 46, d: 26 };
const DBC = { x: 92, y: -70, w: 92, d: 56 }; // database server with its console
const DB_H = 20;
const POOLB = { x: 100, y: 6, w: 76, d: 18 };
const TANK = { x: -110, y: 50, w: 32, d: 32 };
const CLOCK = { c: [-60, 72], r: 10 };
const BOARD = { x: 30, y: 76, w: 150, d: 4 };
const BOARD_Z0 = 2, BOARD_Z1 = 36;

const J = await journey({
  page: "infra",
  phase: "quand-ca-casse",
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
const glass = (x0, z0, x1, z1) => `<path class="hwf-o-glass" d="${flat(x0, z0, x1, z1, 1)}"/>`;
function panelOn(plan, z0, z1, inner, ids) {
  const fy = plan.y + plan.d;
  return card(ids, box(plan, z0, z1 - z0, "mid", 0.4, 2) + `<g transform="${planeOf(fy)}">${glass(plan.x + 2.5, z0 + 2.5, plan.x + plan.w - 2.5, z1 - 2.5)}${inner}</g>`);
}
function monitorWall() {
  const out = [];
  for (const x of [WALL.x + 10, WALL.x + WALL.w - 14]) out.push(box({ x, y: WALL.y - 2, w: 4, d: 4 }, 0, SCR_Z1 - 4, "lo", 0.3, 1));
  out.push(box({ x: WALL.x, y: WALL.y - 2, w: WALL.w, d: 3 }, SCR_Z0 - 4, 3, "mid", 0.3, 1));
  // screen 1: the p99 over the last hours, the SLO line at 500 ms, and the spike after the deploy
  const s = SCREENS[0], W = s.x1 - s.x0 - 10;
  const p50 = [], p99 = [];
  for (let t = 0; t <= 60; t++) {
    const x = s.x0 + 5 + (t / 60) * W;
    const spike = t > 38 ? Math.min(1, (t - 38) / 4) * (t > 52 ? Math.max(0, 1 - (t - 52) / 5) : 1) : 0;
    p50.push([x, -(SCR_Z0 + 7 + 1.2 * Math.sin(t * 0.8) + spike * 4)]);
    p99.push([x, -(SCR_Z0 + 13 + 2.5 * Math.sin(t * 0.47) + spike * 20)]);
  }
  const slo = -(SCR_Z0 + 24);
  const inner1 = `<path class="hwf-o-slo" d="M${s.x0 + 5} ${slo}H${s.x1 - 5}"/>` + `<path class="hwf-o-chart" d="${k.pathOf(p50)}"/>` +
    card("foundations-tail-latency", `<path class="hwf-o-chart hwf-o-chart-hi" d="${k.pathOf(p99)}"/>`) +
    `<text class="hwf-o-txt" x="${s.x0 + 5}" y="${slo - 1.2}" font-size="3">SLO 500 ms</text>`;
  out.push(panelOn({ x: s.x0, y: WALL.y, w: s.x1 - s.x0, d: WALL.d }, SCR_Z0, SCR_Z1, inner1, "c-sla-slo"));
  // screen 2: the burn-rate gauge, an arc with its 14.4× fast-burn mark
  const s2 = SCREENS[1], cx = (s2.x0 + s2.x1) / 2, cz = SCR_Z0 + 12, r = 16;
  const arc = (a0, a1) => k.pathOf(Array.from({ length: 25 }, (_, i) => { const a = a0 + (a1 - a0) * (i / 24); return [cx + Math.cos(a) * r, -(cz + Math.sin(a) * r)]; }));
  const ticks = Array.from({ length: 11 }, (_, i) => { const a = Math.PI - (i / 10) * Math.PI; return `M${cx + Math.cos(a) * (r - 2)} ${-(cz + Math.sin(a) * (r - 2))}L${cx + Math.cos(a) * r} ${-(cz + Math.sin(a) * r)}`; }).join("");
  const inner2 = `<path class="hwf-o-chart" d="${arc(Math.PI, 0)}"/><path class="hwf-o-chart" d="${ticks}"/>` +
    card("foundations-burn-rate-alerting distributed-slo-alerting", `<path class="hwf-o-chart hwf-o-chart-hi" d="${arc(Math.PI * 0.3, 0)}"/><path class="hwf-o-needle" data-part="burn" d="M${cx} ${-cz}L${cx - r + 3} ${-cz}"/>`) +
    `<circle cx="${cx}" cy="${-cz}" r="1.2" class="hwf-o-hub"/>` +
    `<text class="hwf-o-txt" x="${cx}" y="${-(SCR_Z1 - 9)}" font-size="3.4" text-anchor="middle">burn rate</text>`;
  out.push(panelOn({ x: s2.x0, y: WALL.y, w: s2.x1 - s2.x0, d: WALL.d }, SCR_Z0, SCR_Z1, inner2, "distributed-slo-alerting"));
  return out.join("");
}
function alertmanager() {
  return card("distributed-slo-alerting", halo(AM, 0) + box(AM, 0, 12, "mid", 0.6, 3) + vents(AM, 3, 8, 8) + `<g data-part="amled">${leds(AM, 9.5, 3, "hi")}</g>` +
    dial(AM.x + 30, AM.y + 13, 6, 12, "amneedle"));
}
function phone() {
  const out = [halo(PHONE, 0)];
  out.push(box(PHONE, 0, 1.6, "mid", 0.3, 2));
  const scr = k.insetPlan(PHONE, 1.4);
  out.push(`<g data-part="phone">${box(scr, 1.6, 0.3, "hi", 0, 1)}${L(Array.from({ length: 3 }, (_, i) => k.lineOnTop([scr.x + 2, scr.y + 6 + i * 3], [scr.x + scr.w - 2 - i * 2, scr.y + 6 + i * 3], 2, P)).join(""), { tone: "lo", free: true })}</g>`);
  // the ring: arcs around the phone, shown while it rings
  const rings = [7, 11, 15].map((r) => L(k.ring(PHONE.x + PHONE.w / 2, PHONE.y + PHONE.d / 2, r + 10, 0.6, P, 40), { tone: "hi" })).join("");
  out.push(`<g data-part="ring">${rings}</g>`);
  return card("applications-on-call", out.join(""));
}
function binder() {
  const out = [halo(BINDER, 0)];
  for (let i = 0; i < 6; i++) out.push(box({ x: BINDER.x + 2, y: BINDER.y + 1, w: BINDER.w - 3, d: BINDER.d - 2 }, 1.4 + i * 0.9, 0.8, i % 2 ? "mid" : "lo", 0, 1));
  out.push(box(BINDER, 0, 1.4, "mid", 0.3, 2));
  out.push(box(BINDER, 7, 1.4, "mid", 0.3, 2));
  out.push(box({ x: BINDER.x, y: BINDER.y, w: 4, d: BINDER.d }, 0, 8.4, "mid", 0.3, 1));
  out.push(L([20, 14, 18, 10].map((w, i) => k.lineOnTop([BINDER.x + 7, BINDER.y + 8 + i * 4], [BINDER.x + 7 + w, BINDER.y + 8 + i * 4], 8.4, P)).join(""), { tone: "lo", free: true }));
  // a tab sticking out: the page for this alert
  out.push(box({ x: BINDER.x + BINDER.w, y: BINDER.y + 10, w: 4, d: 6 }, 4.6, 0.8, "hi", 0, 1));
  return card("applications-runbook", out.join(""));
}
function chat() {
  // standing screen: the incident channel, roles at the top, messages below
  const lines = [[0, 26], [0, 34], [6, 30], [0, 22], [6, 28]].map(([dx, w], i) => `<path class="hwf-o-span" d="${flat(CHAT.x + 5 + dx, CHAT_Z1 - 12 - i * 3.4, CHAT.x + 5 + dx + w, CHAT_Z1 - 10.4 - i * 3.4, 0.4)}"/>`).join("");
  const head = `<text class="hwf-o-txt" x="${CHAT.x + 5}" y="${-(CHAT_Z1 - 7)}" font-size="3">#inc-checkout · IC · comms</text>`;
  const stand = box({ x: CHAT.x + 20, y: CHAT.y - 6, w: 8, d: 10 }, 0, 1.2, "lo", 0.3, 1) + box({ x: CHAT.x + 22, y: CHAT.y - 2, w: 4, d: 2 }, 1.2, CHAT_Z0, "lo", 0, 1);
  return card("c-incident", stand + panelOn(CHAT, CHAT_Z0, CHAT_Z1, head + lines, "c-incident"));
}
function drawerBox() {
  const out = [halo(DRAWER, 0), box(DRAWER, 0, DRAWER_H, "mid", 0.6, 3)];
  const fy = DRAWER.y + DRAWER.d;
  out.push(L(poly([[DRAWER.x + 4, fy, 3], [DRAWER.x + DRAWER.w - 4, fy, 3], [DRAWER.x + DRAWER.w - 4, fy, 11], [DRAWER.x + 4, fy, 11]], true), { tone: "lo" }));
  // cards on top: the commit history, and the revert card raised
  for (let i = 0; i < 6; i++) out.push(box({ x: DRAWER.x + 6, y: DRAWER.y + 4 + i * 3.6, w: DRAWER.w - 12, d: 0.9, r: 0.2 }, DRAWER_H, 4 + (i % 2), "mid", 0, 1));
  out.push(`<g data-part="revert">${box({ x: DRAWER.x + 6, y: DRAWER.y + 4 + 6 * 3.6, w: DRAWER.w - 12, d: 0.9, r: 0.2 }, DRAWER_H, 9, "hi", 0, 1)}</g>`);
  return card("distributed-gitops", out.join(""));
}
function rollout() {
  const out = [halo(ROLL, 0), box(ROLL, 0, ROLL_H, "mid", 0.6, 3), vents(ROLL, 3, 8, 14, 2.6), leds(ROLL, 9.5, 3)];
  // the lever: a pivot on the lid, thrown back toward the old version to roll back
  const pv = [ROLL.x + 18, ROLL.y + 20];
  out.push(S(k.cylinder(pv[0], pv[1], 4.4, ROLL_H, 2, P, 24), { tone: "lo" }));
  out.push(card("c-rollback", `<path class="iso-line" data-tone="hi" data-part="lever" d="" style="stroke-width:2px"/><g data-part="knob"></g>`));
  // the setWeight dial: 0 / 10 / 25 / 50 / 100 %
  out.push(dial(ROLL.x + 44, ROLL.y + 20, 9, ROLL_H, "weight"));
  // the failed rollout flag: a red-state light on the front
  out.push(card("applications-failed-deploy", box({ x: ROLL.x + 4, y: ROLL.y + ROLL.d - 1, w: 10, d: 1.4 }, 3, 6, "hi", 0, 1)));
  return card("c-rollback applications-canary", out.join(""));
}
function podsBlock(b, fresh) {
  const out = [];
  const n = fresh ? 1 : 3;
  for (let j = 0; j < 2; j++) for (let i = 0; i < n; i++) {
    const p = { x: b.x + 2 + i * 15, y: b.y + 2 + j * (fresh ? 12 : 19), w: 12, d: fresh ? 9 : 15, r: 1 };
    out.push(box(p, 0, 7, fresh ? "hi" : "mid", 0.4, 2) + outline(k.insetPlan(p, 2.4), 7, "faint"));
  }
  const g = out.join("");
  return fresh ? card("applications-canary applications-failed-deploy", `<g data-part="newpods">${g}</g>`) : card("c-rollback", g);
}
function database() {
  const out = [halo(DBC, 0), box(DBC, 0, DB_H, "mid", 0.7, 3), vents(DBC, 3, 15, 24, 3), leds(DBC, 17, 3)];
  out.push(...[0, 1, 2].map((s) => S(k.cylinder(DBC.x + 16, DBC.y + 16, 9, DB_H + s * 2.4, 1.8, P, 32), { tone: "mid" })));
  // the EXPLAIN plan as a tray of rows: the scan reads them all, the missing index slot is empty
  const tray = { x: DBC.x + 32, y: DBC.y + 6, w: 54, d: 42 };
  out.push(box(tray, DB_H, 1.2, "lo", 0.3, 2));
  const rows = [];
  for (let r = 0; r < 9; r++) rows.push(box({ x: tray.x + 3, y: tray.y + 3 + r * 4.2, w: tray.w - 16, d: 3, r: 0.4 }, DB_H + 1.2, 1.4, "mid", 0, 1));
  out.push(card("data-slow-query", rows.join("") + `<path class="iso-line" data-tone="lit" data-part="scan" d="${k.lineOnTop([tray.x + 2, tray.y + 3], [tray.x + tray.w - 12, tray.y + 3], DB_H + 3, P)}" style="stroke-width:1.2px"/>`));
  const idx = { x: tray.x + tray.w - 10, y: tray.y + 3, w: 7, d: tray.d - 6, r: 0.6 };
  out.push(card("data-index-explain", L(k.planOutline(idx, DB_H + 1.2, P, 2), { tone: "hi" }) + L([0, 1, 2, 3].map((i) => k.lineOnTop([idx.x + 1.5, idx.y + 5 + i * 8], [idx.x + idx.w - 1.5, idx.y + 9 + i * 8], DB_H + 1.2, P)).join(""), { tone: "faint" })));
  return card("data-postgresql", out.join(""));
}
function pool() {
  const out = [halo(POOLB, 0), box(POOLB, 0, 8, "mid", 0.5, 2)];
  // twenty sockets, every one plugged: the pool is exhausted
  const plugs = [];
  for (let i = 0; i < 10; i++) for (let j = 0; j < 2; j++) {
    const p = { x: POOLB.x + 4 + i * 7, y: POOLB.y + 3 + j * 7, w: 4.4, d: 4.4, r: 0.6 };
    plugs.push(L(k.planOutline(p, 8, P, 1), { tone: "lo" }) + box(k.insetPlan(p, 0.7), 8, 3, "hi", 0, 1));
  }
  out.push(card("data-conn-exhaustion foundations-saturation", plugs.join("")));
  return card("data-conn-exhaustion", out.join(""));
}
function tank() {
  const out = [halo(TANK, 0)];
  const H = 34;
  // the error budget: a glass tank whose level drops with each bad minute
  out.push(box(TANK, 0, 3, "mid", 0.4, 2));
  out.push(S(k.slabOf({ r: 1, ...k.insetPlan(TANK, 2) }, 3, 18, P, 2, 0), { tone: "hi", lit: true }));
  out.push(`<g data-part="fluid">${box(k.insetPlan(TANK, 2), 21, 4, "hi", 0, 2)}</g>`);
  out.push(L(k.planOutline(TANK, H, P, 2), { tone: "mid" }));
  for (const [x, y] of [[TANK.x, TANK.y + TANK.d], [TANK.x + TANK.w, TANK.y + TANK.d], [TANK.x + TANK.w, TANK.y]]) out.push(L(poly([[x, y, 3], [x, y, H]]), { tone: "mid" }));
  const t = [0.25, 0.5, 0.75].map((f) => poly([[TANK.x + TANK.w, TANK.y + 6, 3 + f * 30], [TANK.x + TANK.w, TANK.y + 12, 3 + f * 30]])).join("");
  out.push(L(t, { tone: "lo" }));
  // the policy: a freeze tag hanging on the tank
  const tag = { x: TANK.x + 6, y: TANK.y + TANK.d, w: 16, d: 0.8 };
  out.push(card("foundations-error-budget-policy", box(tag, 10, 9, "lo", 0, 1) + `<g transform="${planeOf(TANK.y + TANK.d + 0.8)}"><text class="hwf-o-txt" x="${tag.x + 8}" y="-13" font-size="3.2" text-anchor="middle">FREEZE</text></g>`));
  return card("c-error-budget", out.join(""));
}
function clock() {
  const [cx, cy] = CLOCK.c, r = CLOCK.r;
  const out = [S(k.cylinder(cx, cy, r, 0, 4, P, 40), { tone: "mid" })];
  const t = k.radialTicks(cx, cy, r - 1.4, 12, 3, 4, [1, 2], P);
  out.push(L(t.minor, { tone: "lo" }), L(t.major, { tone: "mid" }));
  out.push(`<path class="iso-line" data-tone="hi" data-part="mttr" d="${k.lineOnTop([cx, cy], [cx, cy - r + 2], 4.1, P)}" style="stroke-width:1px"/>` + dots([[cx, cy, 4]], 0.6, "hi"));
  // the elapsed time since detection, as a lit sector
  out.push(`<path class="hwf-o-sector" data-part="sector" d=""/>`);
  return card("c-mttr-mtbf", out.join(""));
}
function board() {
  const out = [];
  const fy = BOARD.y + BOARD.d;
  for (const x of [BOARD.x + 6, BOARD.x + BOARD.w - 10]) out.push(box({ x, y: BOARD.y - 2, w: 4, d: 6 }, 0, BOARD_Z0 + 2, "lo", 0.3, 1));
  out.push(box(BOARD, BOARD_Z0, BOARD_Z1 - BOARD_Z0, "mid", 0.4, 2));
  // timeline across the top, five sticky notes (causes and actions), and four DORA dials
  let inner = `<path class="hwf-o-slo" d="M${BOARD.x + 6} ${-(BOARD_Z1 - 6)}H${BOARD.x + 92}"/>`;
  inner += [8, 26, 40, 58, 80].map((x) => `<circle cx="${BOARD.x + x}" cy="${-(BOARD_Z1 - 6)}" r="0.9" class="hwf-o-hub"/>`).join("");
  const notes = [[6, 14], [28, 16], [50, 13], [6, 3], [28, 4]].map(([x, z], i) => `<path class="hwf-o-note${i > 2 ? " hwf-o-note-hi" : ""}" d="${flat(BOARD.x + x, BOARD_Z0 + z, BOARD.x + x + 18, BOARD_Z0 + z + 9, 0.6)}"/>`).join("");
  inner += card("applications-postmortem", notes);
  inner += card("c-complex-systems", `<path class="hwf-o-chart" d="M${BOARD.x + 52} ${-(BOARD_Z0 + 9)}L${BOARD.x + 70} ${-(BOARD_Z0 + 5)}M${BOARD.x + 52} ${-(BOARD_Z0 + 9)}L${BOARD.x + 70} ${-(BOARD_Z0 + 12)}M${BOARD.x + 70} ${-(BOARD_Z0 + 5)}L${BOARD.x + 84} ${-(BOARD_Z0 + 9)}M${BOARD.x + 70} ${-(BOARD_Z0 + 12)}L${BOARD.x + 84} ${-(BOARD_Z0 + 9)}"/>` + [[52, 9], [70, 5], [70, 12], [84, 9]].map(([x, z]) => `<circle cx="${BOARD.x + x}" cy="${-(BOARD_Z0 + z)}" r="1.3" class="hwf-o-hub"/>`).join(""));
  let dora = "";
  for (let i = 0; i < 4; i++) {
    const cx = BOARD.x + 104 + (i % 2) * 22, cz = BOARD_Z0 + 8 + (i < 2 ? 16 : 0), r = 7;
    dora += `<circle cx="${cx}" cy="${-cz}" r="${r}" class="hwf-o-ringc"/><path class="hwf-o-needle" d="M${cx} ${-cz}L${cx + Math.cos(0.8 + i) * (r - 1.5)} ${-(cz + Math.sin(0.8 + i) * (r - 1.5))}"/>`;
  }
  inner += card("applications-dora", dora);
  out.push(`<g transform="${planeOf(fy)}">${glass(BOARD.x + 2.5, BOARD_Z0 + 2.5, BOARD.x + BOARD.w - 2.5, BOARD_Z1 - 2.5)}${inner}</g>`);
  return card("applications-postmortem", out.join(""));
}

// ---------- assemble ----------
const items = [];
const add = (x, y, svg) => items.push({ key: depth(x, y), svg });
add(WALL.x + 60, WALL.y, monitorWall());
add(AM.x + 20, AM.y + 13, alertmanager());
add(DRAWER.x + 22, DRAWER.y + 15, drawerBox());
add(DBC.x + 46, DBC.y + 28, database());
add(CHAT.x + 24, CHAT.y, chat());
add(PODS_OLD.x + 23, PODS_OLD.y + 20, podsBlock(PODS_OLD, false));
add(PHONE.x + 7, PHONE.y + 13, phone());
add(BINDER.x + 15, BINDER.y + 18, binder());
add(PODS_NEW.x + 23, PODS_NEW.y + 13, podsBlock(PODS_NEW, true));
add(POOLB.x + 38, POOLB.y + 9, pool());
add(ROLL.x + 30, ROLL.y + 20, rollout());
add(TANK.x + 16, TANK.y + 16, tank());
add(CLOCK.c[0], CLOCK.c[1], clock());
add(BOARD.x + 75, BOARD.y, board());
items.sort((a, b) => a.key - b.key);

const Z = 0.6;
const amLine = [[WALL.x + 40, WALL.y + 2, Z], [WALL.x + 40, AM.y, Z]];
const pageLine = [[AM.x + 8, AM.y + AM.d, Z], [AM.x + 8, PHONE.y - 4, Z], [PHONE.x + 7, PHONE.y - 4, Z], [PHONE.x + 7, PHONE.y, Z]];
const chatLine = [[AM.x + AM.w, AM.y + 14, Z], [CHAT.x + 24, AM.y + 14, Z], [CHAT.x + 24, CHAT.y - 6, Z]];
const revLine = [[DRAWER.x + 22, DRAWER.y + DRAWER.d, Z], [DRAWER.x + 22, ROLL.y, Z]];
const LANE_OLD = Array.from({ length: 5 }, (_, i) => [[ROLL.x + ROLL.w, ROLL.y + 8 + i * 4, Z], [12, ROLL.y + 8 + i * 4, Z], [12, PODS_OLD.y + 6 + i * 7, Z], [PODS_OLD.x, PODS_OLD.y + 6 + i * 7, Z]]);
const LANE_NEW = [[ROLL.x + ROLL.w, ROLL.y + 30, Z], [PODS_NEW.x - 4, ROLL.y + 30, Z], [PODS_NEW.x - 4, PODS_NEW.y + 13, Z], [PODS_NEW.x, PODS_NEW.y + 13, Z]];
const appDb = [[PODS_OLD.x + PODS_OLD.w, PODS_OLD.y + 20, Z], [DBC.x, PODS_OLD.y + 20, Z]];
const appPool = [[PODS_NEW.x + PODS_NEW.w, PODS_NEW.y + 20, Z], [POOLB.x - 4, PODS_NEW.y + 20, Z], [POOLB.x - 4, POOLB.y + 9, Z], [POOLB.x, POOLB.y + 9, Z]];
const poolDb = [[POOLB.x + 60, POOLB.y, Z], [POOLB.x + 60, DBC.y + DBC.d, Z]];
const cables = [
  card("distributed-slo-alerting", wire(amLine) + wire(pageLine, "mid")), card("c-incident", wire(chatLine)), card("distributed-gitops", wire(revLine, "mid")),
  `<g data-part="lanesold">${LANE_OLD.map((l) => wire(l, "faint")).join("")}</g>`, `<g data-part="lanenew">${card("applications-canary", wire(LANE_NEW, "mid"))}</g>`,
  wire(appDb, "faint"), card("data-conn-exhaustion", wire(appPool, "mid") + wire(poolDb, "mid")),
].join("");

const s0 = SCREENS[0];
const PATHS = {
  "alerte-p99": [[s0.x0 + 10, WALL.y + WALL.d, SCR_Z0 + 13], [s0.x0 + 55, WALL.y + WALL.d, SCR_Z0 + 33], [SCREENS[1].x0 + 47, WALL.y + WALL.d, SCR_Z0 + 12], [WALL.x + 40, WALL.y + 2, 20], ...amLine.slice(0), [AM.x + 30, AM.y + 13, 12]],
  astreinte: [[AM.x + 30, AM.y + 13, 12], [AM.x + 8, AM.y + AM.d, Z], ...pageLine.slice(1), [PHONE.x + 7, PHONE.y + 13, 2], [BINDER.x + 15, BINDER.y + 18, 8.4], [CHAT.x + 24, CHAT.y - 6, Z], [CHAT.x + 24, CHAT.y + CHAT.d, CHAT_Z1 - 7]],
  rollback: [[ROLL.x + 18, ROLL.y + 20, ROLL_H + 2], [DRAWER.x + 22, ROLL.y, Z], [DRAWER.x + 22, DRAWER.y + DRAWER.d, Z], [DRAWER.x + 22, DRAWER.y + 26, DRAWER_H + 9], [ROLL.x + 44, ROLL.y + 20, ROLL_H], ...LANE_OLD[2], [PODS_OLD.x + 23, PODS_OLD.y + 20, 7]],
  diagnostic: [[PODS_NEW.x + 23, PODS_NEW.y + 13, 7], ...appPool, [POOLB.x + 38, POOLB.y + 9, 11], ...poolDb, [DBC.x + 34, DBC.y + 9, DB_H + 3], [DBC.x + 74, DBC.y + 9, DB_H + 3], [DBC.x + 82, DBC.y + 30, DB_H + 1.2]],
  "budget-erreur": [[TANK.x + 16, TANK.y + 16, 34], [TANK.x + 16, TANK.y + 16, 18], [TANK.x + 14, TANK.y + TANK.d + 0.8, 14], [CLOCK.c[0], CLOCK.c[1], 4]],
  "post-mortem": [[BOARD.x + 6, BOARD.y + BOARD.d, BOARD_Z1 - 6], [BOARD.x + 92, BOARD.y + BOARD.d, BOARD_Z1 - 6], [BOARD.x + 60, BOARD.y + BOARD.d, BOARD_Z0 + 9], [BOARD.x + 115, BOARD.y + BOARD.d, BOARD_Z0 + 16]],
};
const READOUT = {
  "alerte-p99": "p99 > 500 ms · alerte burn rate",
  astreinte: "≈ 5 min pour accuser réception",
  rollback: "1–5 min · 100 % sur l'ancienne version",
  diagnostic: "Seq Scan · pool plein · 30 min à des heures",
  "budget-erreur": "≈ 20 min · budget 99 % = 432 min / 30 j",
  "post-mortem": "≈ 1 h · sans coupable · actions en tickets",
};

J.write({
  en: {
    title: "When it breaks",
    readouts: {
      "alerte-p99": "p99 > 500 ms · burn-rate alert",
      astreinte: "≈ 5 min to acknowledge",
      rollback: "1–5 min · 100 % back on the old version",
      diagnostic: "Seq Scan · pool full · 30 min to hours",
      "budget-erreur": "≈ 20 min · 99 % budget = 432 min / 30 d",
      "post-mortem": "≈ 1 h · blameless · actions as tickets",
    },
    label: "The on-call desk. At the back, the monitoring wall: the p99 curve crossing the 500 ms SLO line, and the burn-rate gauge, wired to the Alertmanager box and from there to the on-call phone ringing on the desk, beside the runbook binder and the incident channel screen. In front, the rollout controller with its rollback lever: traffic lanes lead to the old pods and to the new ones, and the GitOps drawer behind it receives the revert card. On the right, the database: the slow query reading every row of the table, the empty slot where its index should be, and the connection pool with every socket taken. At the front, the error-budget tank with its freeze tag, the MTTR clock, and the post-mortem board with its timeline, notes and four DORA dials.",
    caption: "An incident from the alert to the post-mortem. The alert fires on a symptom customers feel, the p99 against the SLO, not on a CPU; the on-call engineer rolls back first, which is quick because the old version is still running and the migration was additive, then looks for the cause: a full table scan holding connections until the pool runs dry. The budget spent and the time to recover are written down, and the fixes become tickets.",
  },
  file: "incident",
  fig: "Fig 6",
  title: "Quand ça casse",
  label:
    "Le poste d'astreinte. Au fond, le mur de supervision : la courbe p99 qui franchit la ligne du SLO à 500 ms, et la jauge de taux de combustion, reliée au boîtier Alertmanager puis au téléphone d'astreinte qui sonne sur le bureau, à côté du classeur de runbooks et de l'écran du canal d'incident. Devant, le contrôleur de rollout et son levier de rollback : des voies de trafic mènent aux anciens pods et aux nouveaux, et le tiroir GitOps derrière reçoit la fiche du revert. À droite, la base : la requête lente qui lit toutes les lignes de la table, l'emplacement vide où devrait être son index, et le pool de connexions dont toutes les prises sont occupées. Au premier plan, le réservoir du budget d'erreur avec son étiquette de gel, l'horloge du MTTR et le tableau du post-mortem avec sa chronologie, ses notes et quatre cadrans DORA.",
  caption:
    "Un incident, de l'alerte au post-mortem. L'alerte part d'un symptôme ressenti par les clients, la p99 face au SLO, pas d'un CPU ; l'astreinte fait d'abord un rollback, rapide parce que l'ancienne version tourne encore et que la migration était additive, puis cherche la cause : un parcours complet de table qui garde les connexions jusqu'à vider le pool. Le budget consommé et le temps de rétablissement sont notés, et les correctifs deviennent des tickets.",
  body: [bench(), cables, ...items.map((i) => i.svg)],
  paths: PATHS,
  readouts: READOUT,
  holds: { rollback: 1.6, "budget-erreur": 1.4, astreinte: 1.4 },
  anchors: {
    "foundations-tail-latency": [s0.x0 + 55, WALL.y + WALL.d, SCR_Z0 + 33],
    "foundations-burn-rate-alerting": [SCREENS[1].x0 + 20, WALL.y + WALL.d, SCR_Z0 + 22],
    "c-sla-slo": [s0.x0 + 12, WALL.y + WALL.d, SCR_Z0 + 24],
    "distributed-slo-alerting": [AM.x + 30, AM.y + 13, 12],
    "applications-on-call": [PHONE.x + 7, PHONE.y + 13, 2],
    "c-incident": [CHAT.x + 24, CHAT.y + CHAT.d, CHAT_Z1 - 3],
    "applications-runbook": [BINDER.x + 15, BINDER.y + 18, 8.4],
    "c-rollback": [ROLL.x + 18, ROLL.y + 20, ROLL_H + 2],
    "applications-failed-deploy": [ROLL.x + 9, ROLL.y + ROLL.d + 0.4, 9],
    "distributed-gitops": [DRAWER.x + 22, DRAWER.y + 26, DRAWER_H + 9],
    "applications-canary": [PODS_NEW.x + 8, PODS_NEW.y + 6, 7],
    "data-slow-query": [DBC.x + 50, DBC.y + 9, DB_H + 2.6],
    "data-index-explain": [DBC.x + 79.5, DBC.y + 20, DB_H + 1.2],
    "data-conn-exhaustion": [POOLB.x + 20, POOLB.y + 5, 11],
    "foundations-saturation": [POOLB.x + 62, POOLB.y + 12, 11],
    "c-error-budget": [TANK.x + 16, TANK.y + 16, 25],
    "foundations-error-budget-policy": [TANK.x + 14, TANK.y + TANK.d + 0.8, 19],
    "c-mttr-mtbf": [CLOCK.c[0], CLOCK.c[1], 4],
    "applications-postmortem": [BOARD.x + 15, BOARD.y + BOARD.d, BOARD_Z0 + 23],
    "c-complex-systems": [BOARD.x + 70, BOARD.y + BOARD.d, BOARD_Z0 + 12],
    "applications-dora": [BOARD.x + 115, BOARD.y + BOARD.d, BOARD_Z0 + 31],
  },
  extraLive: `
const q = (p) => svg.querySelector('[data-part="' + p + '"]');
const ringG = q("ring"), lever = q("lever"), knob = q("knob"), revert = q("revert"), fluid = q("fluid");
const lanesOld = q("lanesold"), laneNew = q("lanenew"), newpods = q("newpods"), burn = q("burn"), mttr = q("mttr"), sector = q("sector"), scan = q("scan"), weight = q("weight");
const PV = ${JSON.stringify([ROLL.x + 18, ROLL.y + 20, ROLL_H + 2])};
const BURN = ${JSON.stringify([(SCREENS[1].x0 + SCREENS[1].x1) / 2, SCR_Z0 + 12, 13])};
const CLK = ${JSON.stringify([CLOCK.c[0], CLOCK.c[1], CLOCK.r - 2, 4.1])};
const WT = ${JSON.stringify([ROLL.x + 44, ROLL.y + 20, 7, ROLL_H])};
const SCAN = ${JSON.stringify([DBC.x + 34, DBC.y + 9, 36, DB_H + 3])};
const up = axisVector(P, [0, 0, 1]), along = axisVector(P, [0, 1, 0]);
let thrown = 0, last = -1;
function setLever(t) {
  // the lever swings from leaning toward the new pods (+x) to leaning back (-x)
  const a = (0.7 - 1.4 * t);
  const tip = [PV[0] + Math.sin(a) * 9, PV[1], PV[2] + Math.cos(a) * 9];
  const p0 = iso(PV, P), p1 = iso(tip, P);
  lever.setAttribute("d", "M" + p0[0].toFixed(2) + " " + p0[1].toFixed(2) + "L" + p1[0].toFixed(2) + " " + p1[1].toFixed(2));
  knob.innerHTML = '<circle cx="' + p1[0].toFixed(2) + '" cy="' + p1[1].toFixed(2) + '" r="2.2" class="hwf-o-hub"/>';
}
function phaseFrame({ index, d, total, calm, dt, after }) {
  const f = calm ? 1 : Math.min(1, Math.max(0, d / total));
  const T = performance.now() / 1000;
  // 0: the burn-rate needle climbs into the red sector
  const b = index === 0 ? f : index >= 2 ? 0.2 : 1;
  const ang = Math.PI - (0.2 + 0.65 * b) * Math.PI;
  burn.setAttribute("d", "M" + BURN[0] + " " + (-BURN[1]) + "L" + (BURN[0] + Math.cos(ang) * BURN[2]).toFixed(2) + " " + (-(BURN[1] + Math.sin(ang) * BURN[2])).toFixed(2));
  // 1: the phone rings
  const ringing = index === 1 ? (0.5 + 0.5 * Math.sin(T * 9)) : index === 0 ? 0 : 0;
  ringG.style.opacity = String(index === 1 ? 0.25 + 0.75 * ringing : 0);
  // 2: the lever is thrown back, the new lane goes dark, the revert card rises
  const want = index >= 2 ? 1 : 0;
  thrown = calm ? want : thrown + (want - thrown) * (1 - Math.exp(-dt / 0.35));
  setLever(thrown);
  laneNew.style.opacity = String(1 - 0.85 * thrown);
  newpods.style.opacity = String(1 - 0.7 * thrown);
  lanesOld.style.opacity = String(0.6 + 0.4 * thrown);
  const r = index === 2 ? f : index > 2 ? 1 : 0;
  revert.setAttribute("transform", "translate(" + (up[0] * (r - 1) * 5).toFixed(2) + " " + (up[1] * (r - 1) * 5).toFixed(2) + ")");
  revert.style.opacity = String(0.2 + 0.8 * r);
  const w = 0.25 * (1 - thrown);
  const wa = -Math.PI * 0.7 + w * Math.PI * 1.4;
  weight.setAttribute("d", lineOnTop([WT[0], WT[1]], [WT[0] + Math.sin(wa) * WT[2], WT[1] - Math.cos(wa) * WT[2]], WT[3] + 0.1, P));
  // 3: the scan line walks down every row of the table
  const sc = index === 3 ? ((T * 0.6) % 1) * SCAN[2] : 0;
  scan.setAttribute("transform", "translate(" + (along[0] * sc).toFixed(2) + " " + (along[1] * sc).toFixed(2) + ")");
  scan.style.opacity = index === 3 ? "1" : "0.35";
  // 4: the error budget drains a little, the MTTR clock sweeps twenty minutes
  const dr = index === 4 ? f : index > 4 ? 1 : 0;
  fluid.style.opacity = String(1 - 0.9 * dr);
  const m = (index === 4 ? f : index > 4 ? 1 : 0) * (20 / 60) * Math.PI * 2;
  const [cx, cy, cr, cz] = CLK;
  mttr.setAttribute("d", lineOnTop([cx, cy], [cx + Math.sin(m) * cr, cy - Math.cos(m) * cr], cz, P));
  if (m > 0.01) {
    const pts = [[cx, cy, cz]];
    for (let i = 0; i <= 16; i++) { const a = (i / 16) * m; pts.push([cx + Math.sin(a) * cr, cy - Math.cos(a) * cr, cz]); }
    sector.setAttribute("d", pathOf(pts.map((p) => iso(p, P))) + "Z");
  } else sector.setAttribute("d", "");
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
.hwf-o-txt{fill:var(--anatomy-mid);font-family:var(--anatomy-mono)}
.hwf-o-needle{fill:none;stroke:var(--anatomy-lit);stroke-width:1px;stroke-linecap:round}
.hwf-o-hub{fill:var(--anatomy-hi)}
.hwf-o-ringc{fill:none;stroke:var(--anatomy-lo);stroke-width:.6px}
.hwf-o-note{fill:var(--anatomy-shade-3);stroke:var(--anatomy-lo);stroke-width:.5px}
.hwf-o-note-hi{fill:var(--anatomy-shade-4,var(--anatomy-shade-3));stroke:var(--anatomy-hi)}
.hwf-card[data-on] .hwf-o-note{fill:var(--anatomy-lit-top);stroke:var(--anatomy-hi)}
.hwf-o-sector{fill:var(--anatomy-lit);opacity:.35}
</style>`,
});
