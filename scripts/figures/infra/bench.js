// Shared parts of the infra "software factory" figures (push.mjs, ci.mjs, artefact.mjs):
// the bench plate, a conveyor, a shipping container (the image), a server rack, a
// small laptop, padlocks and screens. Not a figure itself (scripts/figures/build.mjs
// only runs .mjs files). Every function takes J, the journey() helpers.

export function bench(J, plan, { thick = 9, foot = 5 } = {}) {
  const { k, P, S, L, D, at } = J;
  const byDepth = (pts) => [...pts].sort((a, b) => k.depthOf([a[0], a[1], 0], P) - k.depthOf([b[0], b[1], 0], P));
  const out = [`<path class="iso-halo" d="${k.haloOf(plan, -thick - foot, thick, P)}"/>`];
  for (const [x, y] of byDepth(k.corners(plan, 20))) {
    out.push(S(k.cylinder(x, y, 7, -thick - foot, 1.6, P, 24), { tone: "lo" }));
    out.push(S(k.cylinder(x, y, 5.2, -thick - foot + 1.6, foot - 1.6, P, 24), { tone: "mid" }));
  }
  out.push(S(k.slabOf(plan, -thick, thick, P, 8, 1.4), { tone: "mid" }));
  out.push(L(k.planOutline(k.insetPlan(plan, 5), 0, P), { tone: "lo" }));
  const screws = k.corners(plan, 10);
  out.push(L(screws.map(([x, y]) => k.ring(x, y, 2.2, 0, P, 16)).join(""), { tone: "lo" }));
  out.push(D(screws.map(([x, y]) => at([x, y, 0])), { size: 0.5 }));
  // ruler strip along the front edge
  const strip = { x: plan.x + 24, y: plan.y + plan.d - 14, w: plan.w - 48, d: 6, r: 1 };
  out.push(S(k.slabOf(strip, 0, 0.6, P, 3), { tone: "lo", crease: "none" }));
  const ticks = k.topTicks(strip.x + 4, strip.x + strip.w - 4, 5, 5, strip.y + 0.8, 0.6, [1.8, 3.4], P);
  out.push(L(ticks.minor, { tone: "lo" }), L(ticks.major, { tone: "mid" }));
  out.push(D([at([strip.x + 2, strip.y + 3, 0.6]), at([strip.x + strip.w - 2, strip.y + 3, 0.6])], { size: 0.45 }));
  return out.join("");
}

// a belt conveyor along x, at height z (belt top), from x0 to x1, belt between y0 and y1
export function conveyor(J, { x0, x1, y0, y1, z = 12 }) {
  const { k, P, S, L, D, at, poly } = J;
  const out = [];
  const legs = [];
  for (let x = x0 + 8; x <= x1 - 6; x += 60) legs.push(x);
  if (legs[legs.length - 1] < x1 - 14) legs.push(x1 - 8);
  for (const x of legs) for (const y of [y0 + 3, y1 - 3]) out.push(S(k.slabOf({ x: x - 2, y: y - 2, w: 4, d: 4, r: 0.6 }, 0, z - 4, P, 2), { tone: "lo" }));
  const frame = { x: x0, y: y0, w: x1 - x0, d: y1 - y0, r: 3 };
  out.push(S(k.slabOf(frame, z - 4, 3, P, 4, 0.4), { tone: "mid" }));
  out.push(S(k.slabOf(k.insetPlan(frame, 2), z - 1, 1, P, 4), { tone: "lo", crease: "faint" }));
  // belt joints and roller ends
  const joints = [];
  for (let x = x0 + 10; x < x1 - 4; x += 10) joints.push(k.lineOnTop([x, y0 + 2], [x, y1 - 2], z, P));
  out.push(L(joints.join(""), { tone: "faint" }));
  out.push(D(legs.map((x) => at([x, y1, z - 2.5])), { size: 0.45 }));
  out.push(L(poly([[x0 + 2, y1, z - 2.5], [x1 - 2, y1, z - 2.5]]), { tone: "faint" }));
  return out.join("");
}

// the image as a shipping container, standing at (x, y, z), length w along x
export function container(J, { x, y, z, w = 34, d = 16, h = 15, tone = "hi", lit = false, doors = true }) {
  const { k, P, S, L, D, at, poly } = J;
  const plan = { x, y, w, d, r: 0.6 };
  const out = [S(k.slabOf(plan, z, h, P, 2, 0.4), { tone, crease: "lo", lit })];
  // corrugation on the long front face (y + d) and the door end (x + w)
  const ribs = [];
  for (let u = x + 3; u < x + w - 2; u += 2.6) ribs.push(poly([[u, y + d, z + 1.2], [u, y + d, z + h - 1.2]]));
  out.push(L(ribs.join(""), { tone: "faint" }));
  out.push(L(poly([[x, y + d, z + 1], [x + w, y + d, z + 1]]) + poly([[x, y + d, z + h - 1], [x + w, y + d, z + h - 1]]), { tone: "lo" }));
  if (doors) {
    const e = x + w;
    out.push(L(poly([[e, y + d / 2, z + 1], [e, y + d / 2, z + h - 1]]) + [y + 3, y + d - 3].map((v) => poly([[e, v, z + 1.5], [e, v, z + h - 1.5]])).join(""), { tone: "lo" }));
    out.push(D([at([e, y + d / 2 - 1.2, z + h / 2]), at([e, y + d / 2 + 1.2, z + h / 2])], { size: 0.4 }));
  }
  out.push(D([[x + 1, y + 1], [x + w - 1, y + 1], [x + w - 1, y + d - 1], [x + 1, y + d - 1]].map(([u, v]) => at([u, v, z + h])), { size: 0.4, tone: "lo" }));
  return out.join("");
}

// a server rack: plan footprint, height h, with `units` blades on its front (+y face)
export function rack(J, { plan, h, units = 8, slid = -1, slideBy = 18 }) {
  const { k, P, S, L, D, at, poly } = J;
  const out = [S(k.slabOf(plan, 0, h, P, 3, 0.6), { tone: "mid" })];
  const fy = plan.y + plan.d;
  const u = (h - 10) / units;
  const blades = [];
  for (let i = 0; i < units; i++) {
    const z0 = 5 + i * u;
    if (i === slid) continue;
    blades.push(poly([[plan.x + 3, fy, z0 + 0.6], [plan.x + plan.w - 3, fy, z0 + 0.6], [plan.x + plan.w - 3, fy, z0 + u - 0.6], [plan.x + 3, fy, z0 + u - 0.6]], true));
  }
  out.push(L(blades.join(""), { tone: "lo" }));
  out.push(D(Array.from({ length: units }, (_, i) => i).filter((i) => i !== slid).map((i) => at([plan.x + plan.w - 6, fy, 5 + i * u + u / 2])), { size: 0.45, tone: "mid" }));
  // vents on the side (+x face)
  const vents = [];
  for (let zz = 8; zz < h - 6; zz += 4) vents.push(poly([[plan.x + plan.w, plan.y + 4, zz], [plan.x + plan.w, plan.y + plan.d - 4, zz]]));
  out.push(L(vents.join(""), { tone: "faint" }));
  return { svg: out.join(""), unit: u, front: fy };
}

// a blade pulled out of a rack's front
export function blade(J, { plan, z, h, lit = false }) {
  const { k, P, S, L, D, at } = J;
  const out = [S(k.slabOf(plan, z, h, P, 2, 0.4), { tone: "hi", crease: "lo", lit })];
  out.push(L(k.planOutline(k.insetPlan(plan, 2.4), z + h, P, 2), { tone: "faint" }));
  out.push(D([at([plan.x + plan.w - 4, plan.y + plan.d, z + h / 2])], { size: 0.6, tone: "hi" }));
  return out.join("");
}

// a small padlock standing on a top face at (x, y, z)
export function padlock(J, x, y, z, s = 1) {
  const { k, P, S, L } = J;
  const body = { x: x - 2.2 * s, y: y - 1.2 * s, w: 4.4 * s, d: 2.4 * s, r: 0.6 * s };
  const out = [];
  const arc = [];
  for (let i = 0; i <= 10; i++) {
    const a = Math.PI * (i / 10);
    arc.push([x - Math.cos(a) * 1.5 * s, y, z + 3.6 * s + Math.sin(a) * 1.7 * s]);
  }
  out.push(L(J.poly([[x - 1.5 * s, y, z + 3 * s], ...arc, [x + 1.5 * s, y, z + 3 * s]]), { tone: "mid" }));
  out.push(S(k.slabOf(body, z, 3.6 * s, P, 2, 0.3), { tone: "mid" }));
  out.push(J.D([J.at([x, y + 1.2 * s, z + 1.8 * s])], { size: 0.35, tone: "lo" }));
  return out.join("");
}

// text lines drawn flat on the front face (y = const) of something, e.g. a screen
export function faceLines(J, { y, x0, z0, lines, size = 3.2, gap = 4.6, tone = "hi" }) {
  const { k, P } = J;
  return lines.map((t, i) => k.faceTextSvg(k.sideMatrix([x0, y], z0 - i * gap, P, "left"), t, { size, tone })).join("");
}
