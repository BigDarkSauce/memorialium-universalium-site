/**
 * Film c21 (book cmrb): the last four scenes as sets for the shared dive kit: the derivation cos θ = n/m on crossed fences, the
 * cogs of the least common multiple, the surveyor's ART check, and the hold's opening. Every printed number comes from
 * ./c21-values.js (js/core/cmrb grid, c21-space, art).
 */
import { set, lab, win, txt, FLOOR_Y, boardUp as board, strike, clamp01, ease, ground, onFloor, fence, nodes, walker, cog, stake, honeycomb, BACK } from './c21-kit.js';
import { fencesFor, START } from './c21-hold.js';
import * as V from './c21-values.js';

const { f0, f2, f3, thousands } = V;

// =============================================== crossed-fences ===========================================================
const FB = { c: [-1.9, -0.6], w: 0.05 };
const thetaAt = (l) => (l >= 21.4 && l < 25.6 ? V.THETA45 : 60);
const fences = set('cf', (l) => {
  const th = thetaAt(l); const out = [ground('cf-floor')];
  // fence B's rails rest on fence A's, the third fence's on B's; A's posts stand in from the edge, below the rails above; all dissolve when the lattice is laid
  const FEN = { inset: 0.25, postH: 0, to: 7 };
  out.push(...fence('cf-A', { thetaDeg: 0, s: V.S1, box: FB, ...FEN }));
  out.push(...fence(`cf-B${th === 60 ? 'a' : 'b'}`, { thetaDeg: th, s: V.S1, box: FB, mat: 'brass', thick: 0.03, from: 1, ...FEN, posts: false, rise: 0.09 }));
  if (l >= 25.6) out.push(...fence('cf-C', { thetaDeg: 120, s: V.S1, box: FB, mat: 'iron', thick: 0.025, from: 6, ...FEN, posts: false, rise: 0.155 }));
  // the walk along fence A's direction (y = 0) and its counters
  const x = Math.min(100, Math.max(0, (l - 4.6) * 9)); const w = onFloor([x, 0], FB);
  if (l < 25.6) out.push(...walker('cf-w', w[0], w[2] + 0.25, { to: 6 }));
  const every = th === 60 ? V.TABLE[0].every : V.TABLE[4].every;
  const hits = Array.from({ length: Math.floor(100 / (every * V.S1)) + 1 }, (_, i) => [i * every * V.S1, 0]).filter(([hx]) => hx <= x + 1e-9);
  if (l >= 8.8 && l < 25.6) out.push(...nodes('cf-hit', hits, { box: FB, radius: 0.16, mat: 'gold', lift: 0.05, from: 2, to: 6 }));
  out.push({ id: 'cf-cnt', ...txt(`A: picket ${f0(Math.floor(x / V.S1 + 1e-9))}   B: line ${f0(Math.floor((x * Math.cos((th * Math.PI) / 180)) / V.S1 + 1e-9))}`, [FB.c[0], FLOOR_Y + 0.4, FB.c[1] - 2.7], { h: 0.2, ink: 'gold', from: 1, to: 6 }) });
  if (l >= 25.6) out.push({ id: 'cf-tri', kind: 'spheres', material: 'stone', channel: 3, tint: '#d8d0c0', radius: 0.12, points: V.TRIPLE60.points.map((p) => onFloor(p, { ...FB, lift: 0.08 })), g: 120, from: 6 });
  if (l >= 29.8) out.push(...honeycomb('cf-hx', V.HEX1, V.HS1, { box: FB, from: 7 }));
  out.push(...board('cf-d', [3.3, BACK.y + 0.4, BACK.z + 1.0], [
    '(1)  d(θ) = d₀ · cos θ',
    '(2)  d(θ) = n·l,  d₀ = m·l  ⇒  n·l = m·l·cos θ',
    '(3)  cos θ = n / m',
    '(4)  n = ±1, m = ±2:  cos θ = ±1/2,  θ = ±60°',
  ], { h: 0.15, froms: [1, 2, 3, 4], from: 1, to: 5 }));
  out.push(...board('cf-t', [3.3, BACK.y + 0.4, BACK.z + 1.0], [
    'n/m     θ        every',
    ...V.TABLE.map((r) => `${r.n}/${r.m}    ${f2(r.thetaDeg).padStart(5)}°   ${r.every} l`),
    'n = m excluded: θ = 0, one direction',
  ], { h: 0.15, from: 5, to: 6, inks: ['chalk', 'gold', 'gold', 'gold', 'gold', 'gold', 'chalk'] }));
  out.push(...board('cf-h', [3.3, BACK.y + 0.4, BACK.z + 1.0], [
    '0°, 60°, 120° meet at',
    '(k·s, (2n − k)·s/√3)',
    `in the box: ${V.TRIPLE60.count} points`,
    `spacing 2s/√3 = ${f2(V.HS1)} cm (s = 20)`,
    `s = 35: ${f2(V.HS2)} cm`,
  ], { h: 0.16, froms: [6, 6, 6, 7, 7], from: 6 }));
  return out;
}, (l, end) => [
  lab('proj', 'a step along x has cos θ of a step along θ', [FB.c[0], 0.2, 1.6], { tone: 'light', size: 'xs', alpha: win(l, 5.0, 5.6, 8.2, 8.8) }),
  lab('bell', 'gold: both fire (the bell rings)', [FB.c[0], 0.2, 1.6], { tone: 'gold', size: 'xs', alpha: win(l, 9.4, 10.0, 12.4, 13.0) }),
  lab('rare', 'at 36.87° the bell rings five times less often', [3.3, -1.6, -1.0], { tone: 'gold', size: 'xs', alpha: win(l, 21.8, 22.4, 25.0, 25.6) }),
  lab('brk', 'fences stand still; stripe cells fire because integrated displacement crosses n·l', [3.3, -1.3, 1.5], { tone: 'dim', size: 'xs', alpha: end(30.2) }),
]);

// =============================================== cogs =====================================================================
const RX0 = -4.6; const RSC = 0.036; const SPAN = 250; const LANE_Z = [0.9, -0.1, -1.1];
const COG_R = V.COGS.map((n) => 0.009 * n); const LANE_TOP = FLOOR_Y + 0.09;
const MARK = ['chalk', 'gold', 'brass'];
/** The road window [lo, lo + SPAN] at scene time l and the cogs' position in it. */
function roadWindow(l) {
  if (l < 13.0) return { lo: 0, pos: Math.min(SPAN - 6, Math.max(0, (l - 4.6) * 28)) };
  const lo = V.FIRST - 150; return { lo, pos: V.FIRST - lo + Math.min(0, (l - 15.0) * 20) };
}
const cogs = set('cg', (l) => {
  const { lo, pos } = roadWindow(l); const here = lo + pos; const cx = RX0 + pos * RSC;
  const out = [ground('cg-floor', { tint: '#5c5448' })];
  V.COGS.forEach((n, i) => {
    const z = LANE_Z[i];
    out.push({ id: `cg-l${i}`, kind: 'slab', material: 'stone', channel: 1, tint: '#a39886', pos: [RX0 + (SPAN * RSC) / 2, FLOOR_Y + 0.04, z], size: [SPAN * RSC + 0.4, 0.06, 0.62], g: 90, k: 0.5 });
    out.push(cog(`cg-c${i}`, cx, LANE_TOP + COG_R[i], COG_R[i], Math.round(n / 3), -(here * 2 * Math.PI) / n, { z, from: 1 }));
    const marks = [];
    for (let p = Math.ceil(lo / n) * n; p <= Math.min(here, lo + SPAN); p += n) marks.push(p);
    marks.forEach((p) => { const x = RX0 + (p - lo) * RSC; const joint = p === V.FIRST; out.push({ id: `cg-m${i}-${p}`, kind: 'bar', material: MARK[i], channel: 2, a: [x, LANE_TOP, z + 0.2], b: [x, LANE_TOP + (joint ? 0.55 : 0.28), z + 0.2], thick: joint ? 0.05 : 0.035, g: 8, from: 1 }); });
    out.push({ id: `cg-n${i}`, ...txt(`${n} cm`, [RX0 - 0.55, LANE_TOP + 0.15, z + 0.2], { h: 0.18, ink: 'gold' }) });
  });
  if (l >= 13.0) out.push({ id: 'cg-mile', kind: 'slab', material: 'stone', channel: 1, tint: '#e0d8c8', pos: [RX0 + (V.FIRST - lo) * RSC, FLOOR_Y + 0.55, -1.75], size: [0.5, 1.0, 0.25], g: 80, from: 3 });
  // the road counter stands above the lane names, where a phone frames it with the cogs setting out
  out.push({ id: 'cg-ctr', ...txt(`${thousands(here)} cm`, [RX0 + 0.9, LANE_TOP + 1.25, -1.1], { h: 0.24, ink: 'gold', from: 1, to: 4 }) });
  if (l >= 13.0) out.push({ id: 'cg-ml', ...txt(`${thousands(V.PP.cm)} cm`, [RX0 + (V.FIRST - lo) * RSC, FLOOR_Y + 1.3, -1.7], { h: 0.22, ink: 'gold', from: 3 }) });
  // the shared-factor road: 40, 50, 60 over 0..640 cm
  if (l >= 17.2) {
    const sx = (p) => RX0 + p * 0.0135; const z0 = 2.0;
    out.push({ id: 'cg-r2', kind: 'slab', material: 'stone', channel: 1, tint: '#8a8070', pos: [sx(320), FLOOR_Y + 0.04, z0], size: [640 * 0.0135 + 0.3, 0.06, 0.8], g: 80, from: 4 });
    V.SHARED.forEach((n, i) => { for (let p = 0; p <= 640; p += n) out.push({ id: `cg-s${i}-${p}`, kind: 'bar', material: MARK[i], channel: 2, a: [sx(p), LANE_TOP, z0 - 0.25 + 0.25 * i], b: [sx(p), LANE_TOP + (p === V.PP_SHARED.cm ? 0.45 : 0.18), z0 - 0.25 + 0.25 * i], thick: p === V.PP_SHARED.cm ? 0.04 : 0.025, g: 4, from: 4 }); });
    out.push({ id: 'cg-s6', ...txt(`40, 50, 60 all meet at ${V.PP_SHARED.cm} cm`, [sx(V.PP_SHARED.cm) - 1.4, LANE_TOP + 0.45, z0], { h: 0.18, ink: 'gold', from: 4 }) });
  }
  out.push(...board('cg-eq', [2.4, 0.2, -2.9], [
    'all three at 0 again only at a',
    'common multiple; the first is the LCM',
    `LCM(41, 53, 59) = 41·53·59 = ${thousands(V.PP.cm)} cm`,
    `= ${f2(V.PP.km)} km: one place field in a town`,
    `stripe scales 20, 35: LCM ${V.STRIPE_LCM} cm only`,
  ], { h: 0.17, froms: [1, 1, 3, 3, 5], from: 1 }));
  return out;
}, (l, end) => [
  lab('amb', 'one cog alone marks every 41 cm: which mark is home?', [-2.0, 0.2, 1.4], { tone: 'light', size: 'xs', alpha: win(l, 1.0, 1.6, 4.0, 4.6) }),
  lab('ff', 'fast forward to the first joint mark', [1.0, 0.2, 1.0], { tone: 'gold', size: 'xs', alpha: win(l, 13.2, 13.8, 16.6, 17.2) }),
  lab('brk', 'real grids are two-dimensional and their scales noisy: this road is the exact 1D case', [0, -1.85, 2.3], { tone: 'dim', size: 'xs', alpha: end(25.4) }),
]);

// =============================================== surveyor =================================================================
const STAKE_PTS = (() => { const pts = []; for (let r = 0; r < 3; r += 1) for (let c = 0; c < 4; c += 1) pts.push([-4.3 + c * 1.15 + (r % 2) * 0.58, 0.2 + (r - 1) * 1.0]); return pts; })();
const visitAt = (l) => (l < 4.6 ? null : l < 8.8 ? 0 : l < 13.0 ? 1 : l < 17.2 ? 2 : 3);
const surveyor = set('sv', (l) => {
  const v = visitAt(l); const out = [ground('sv-floor', { tint: '#5d6a3c' })];
  const id = v === null ? 'A1' : V.VISITS[v]; const I = V.STAKES[id];
  const plan = v === null ? null : V.TRACE[Math.min(v, 2)].w; // the plan of room A (after this visit's learning)
  const newPlan = v === 3 ? V.TRACE[3].w : null;
  I.forEach((on, i) => {
    const [x, z] = STAKE_PTS[i]; const matched = plan && on && plan[i]; const stray = plan && on && !plan[i] && v === 2;
    if (!on && !(v === 3 && newPlan[i])) return;
    out.push(...stake(`sv-k${i}`, x, z, { h: 0.7, cap: matched || (v === 3 && on) ? 1 : 0, pulled: stray ? clamp01((l - 13.6) / 1.2) : 0 }));
  });
  // the office plan: a chalk sheet with a wax mark per stake the plan keeps
  const sheet = (p, w, cx, alpha) => {
    const o = [{ id: `${p}-sh`, kind: 'slab', material: 'chalk', channel: 1, pos: [cx, -0.95, -1.3], size: [2.2, 1.5, 0.05], g: 160, alpha }];
    const pts = w.map((on, i) => (on ? [cx - 0.75 + (i % 4) * 0.5 + (Math.floor(i / 4) % 2) * 0.25, -1.3 + Math.floor(i / 4) * 0.36, -1.2] : null)).filter(Boolean);
    if (pts.length) o.push({ id: `${p}-m`, kind: 'spheres', material: 'brass', channel: 3, tint: '#8a3a2a', radius: 0.08, points: pts, g: 40, alpha });
    return o;
  };
  if (plan) out.push(...sheet('sv-pa', plan, 1.2, v === 3 ? 0.35 : 1));
  if (newPlan) out.push(...sheet('sv-pb', newPlan, 3.6, 1));
  const m = v === null ? null : v === 0 ? 1 : v === 1 ? V.TRACE[1].match : v === 2 ? V.A3_MATCH : V.B1_MATCH;
  if (m !== null) out.push({ id: 'sv-meter', ...txt(`visit ${id}: match ${f3(m)} ${m >= V.RHO ? '≥' : '<'} ρ = ${f2(V.RHO)}  ${m >= V.RHO ? 'resonance · gamma' : 'reset · beta'}`, [2.3, -1.55, 0.3], { h: 0.16, ink: m >= V.RHO ? 'gold' : 'rust', from: 1 }) });
  out.push(...board('sv-r', [2.4, BACK.y + 0.6, BACK.z], [
    'match = |visit ∧ plan| / |visit|',
    'resonate if match ≥ ρ: plan ← visit ∧ plan',
    'else reset: search, or a new plan',
  ], { h: 0.17, froms: [1, 2, 4], from: 1, to: 5 }));
  out.push(...board('sv-x', [2.4, BACK.y + 0.6, BACK.z], [
    'stability: Kentros 2004 (attention); NMDA 1998',
    'hippocampus off: grids lose periodicity',
    '(Bonnevie 2013)',
    'SOVEREIGN: routes as turns and runs',
  ], { h: 0.17, froms: [5, 5, 5, 6], from: 5 }));
  return out;
}, (l, end) => [
  lab('drift', 'self-organizing maps alone drift under dense, changing input', [-2.4, 0.6, 1.0], { tone: 'light', size: 'xs', alpha: win(l, 1.0, 1.6, 4.0, 4.6) }),
  lab('stray', 'the stray stake is pulled: it never enters the plan', [-2.4, 0.6, 1.0], { tone: 'gold', size: 'xs', alpha: win(l, 13.8, 14.4, 16.6, 17.2) }),
  lab('brk', 'nobody draws this plan: it is the place cell categories feeding back', [0, -1.3, 2.3], { tone: 'dim', size: 'xs', alpha: end(25.8) }),
]);

// =============================================== your-fences ==============================================================
const yours = set('yf', () => fencesFor('yf', START), (l, end) => [
  lab('try', 'turn fence B; add the third fence', [-1.9, 0.2, 1.4], { tone: 'gold', size: 'xs', alpha: win(l, 4.6, 5.2, 10.6, 11.2) }),
  lab('nx', 'next: a universal developmental code', [0, 2.4, -1.0], { tone: 'dim', size: 'xs', alpha: end(16.8) }),
]);

export const SETS2 = Object.freeze({ 'crossed-fences': fences, cogs, surveyor, 'your-fences': yours });
export { strike, ease };
