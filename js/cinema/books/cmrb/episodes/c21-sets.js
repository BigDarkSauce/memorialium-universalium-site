/**
 * Film c21 (book cmrb): the first four scenes as sets for the shared dive kit (a scene is a list of pieces at a moment; the kit
 * derives grains and solid bodies). Positions move by js/core/cmrb (grid: routeMoves, hexLattice, ringPhase); every printed number
 * comes from ./c21-values.js.
 */
import { set, lab, win, ease, txt, FLOOR_Y, boardUp as board, clamp01, trail, lantern, ground, onFloor, honeycomb, nodes, walker, ringTrack, fence, BACK } from './c21-kit.js';
import * as V from './c21-values.js';

const { f0, f1, f2, f3 } = V;
const lerp2 = (a, b, u) => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u];

// =============================================== meadow ===================================================================
const MBOX = { c: [-1.6, -0.2], w: 0.026 }; const ML = 160;
const mw = (pt) => onFloor(pt, { ...MBOX, L: ML });
/** The walker's point after a fraction u of the loop (by legs). */
function along(u) {
  const legs = V.ROUTE.length - 1; const s = clamp01(u) * legs; const k = Math.min(legs - 1, Math.floor(s));
  return lerp2(V.ROUTE[k], V.ROUTE[k + 1], s - k);
}
const hash = (i, k) => { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); };
const BLADES = Array.from({ length: 160 }, (_, i) => { const x = -5.6 + 11.2 * hash(i, 1); const z = -4.2 + 7.0 * hash(i, 2); const h = 0.14 + 0.18 * hash(i, 3); const lean = 0.06 * (hash(i, 4) - 0.5); return [[x, FLOOR_Y + 0.03, z], [x + lean, FLOOR_Y + 0.03 + h, z + lean]]; });
const meadow = set('md', (l) => {
  const out = [ground('md-floor', { tint: '#5d6a3c' }),
    { id: 'md-grass', kind: 'tubes', material: 'leaf', channel: 2, paths: BLADES, thick: 0.02, g: 260 }];
  const trips = clamp01((l - 1) / 11); // a time-lapse of trips: each wears the loop deeper
  const u = ((l - 1) / 3) % 1; const wpt = along(l < 1 ? 0 : u);
  const pts = Array.from({ length: 41 }, (_, j) => mw(along(j / 40)));
  out.push({ id: 'md-wear', ...trail('sand', pts, { g: Math.round(80 + 340 * trips), jitter: 0.06 * (1 - 0.6 * trips) }) });
  out.push({ id: 'md-path', kind: 'tubes', material: 'chalk', channel: 2, tint: '#d8c8a0', paths: [pts.map((q) => [q[0], q[1] - 0.005, q[2]])], thick: 0.05, g: 160, straight: true, from: 3 });
  const w = mw(wpt); out.push(...walker('md-w', w[0], w[2], { to: 5, y0: FLOOR_Y + 0.07 }));
  out.push(...board('md-h', [-3.0, BACK.y, BACK.z], [
    'cartography: Greek for papyrus + writing',
    'Euclid, about 300 BC',
    'Gauss 1813 · Bolyai · Lobachevsky',
    'Riemann 1854 → Einstein 1916',
  ], { h: 0.17, froms: [0, 1, 1, 2], from: 0, inks: ['chalk', 'gold', 'gold', 'gold'] }));
  out.push(...board('md-mv', [3.0, BACK.y, BACK.z], [
    'the loop as SOVEREIGN would store it:',
    ...V.MOVES.map((m) => `turn ${f1(m.a)}°, run ${f0(m.d)} cm`),
    `integrated back: home within ${f3(V.CLOSE)} cm`,
  ], { h: 0.16, froms: [3, 3, 3, 3, 3, 4], from: 3 }));
  out.push(...V.ROUTE.slice(0, -1).map((p, i) => ({ id: `md-c${i}`, ...txt(String.fromCharCode(65 + i), [mw(p)[0], FLOOR_Y + 0.35, mw(p)[2] + 0.2], { h: 0.2, ink: 'gold', from: 3 }) })));
  return out;
}, (l, end) => [
  lab('wear', 'trip after trip, the walker wears a path', [-1.6, 0.4, 0.8], { tone: 'light', size: 'xs', alpha: win(l, 1.2, 1.8, 8.2, 8.8) }),
  lab('nomap', 'no axioms, no charts: the brain builds its own map', [-1.6, 0.4, 0.8], { tone: 'gold', size: 'xs', alpha: win(l, 9.2, 9.8, 12.4, 13.0) }),
  lab('brk', 'these paths lie in the world; the brain\'s map is inside, in learned synapses', [3.0, -1.3, 1.5], { tone: 'dim', size: 'xs', alpha: end(21.8) }),
]);

// =============================================== lanterns =================================================================
const WALK_Z = 0.1;
const lanterns = set('lt', (l) => {
  const wx = -5.0 + 10.0 * clamp01((l - 2.0) / 16.0);
  const out = [ground('lt-floor', { tint: '#34302a' })];
  V.LANTERNS.forEach(([x, z], i) => {
    const d = Math.hypot(wx - x, WALK_Z - z); const lit = l < 2 ? 0 : clamp01(1 - d / V.FIELD_R);
    out.push(...lantern(`lt-l${i}`, x, lit, { z, h: 1.6 }));
    const passed = wx > x + 0.2 && l >= 4.6;
    if (passed) out.push({ id: `lt-g${i}`, kind: 'spheres', material: 'gold', channel: 3, radius: 0.16, points: [[x, FLOOR_Y + 0.18, z]], g: 40, from: 2 });
  });
  if (l < 20.5) out.push(...walker('lt-w', wx, WALK_Z));
  out.push(...board('lt-h', [0, 0.1, -3.4], [
    'Tolman 1948: cognitive maps',
    'O\'Keefe & Dostrovsky 1971: place cells',
    'Wilson & McNaughton 1993: 18 fields at once',
    'O\'Keefe & Nadel 1978: the hippocampus as a map',
  ], { h: 0.16, froms: [0, 1, 2, 2], from: 0, to: 3 }));
  out.push(...board('lt-q', [0, 0.1, -3.4], [
    'a mechanism, or a description?',
    'cognitive in what sense?',
    'how do place fields arise?',
    'small cells, large spaces: how?',
  ], { h: 0.17, froms: [3, 3, 4, 4], from: 3 }));
  out.push({ id: 'lt-qm', ...txt('?', [2.9, 0.5, 0.0], { h: 0.6, ink: 'gold', from: 5 }) });
  return out;
}, (l, end) => [
  lab('one', 'each lantern lights only when the walker is beneath it', [0, -0.2, 1.2], { tone: 'light', size: 'xs', alpha: win(l, 2.4, 3.0, 8.2, 8.8) }),
  lab('crowd', 'together they tell where the walker is', [0, -0.2, 1.2], { tone: 'gold', size: 'xs', alpha: win(l, 9.2, 9.8, 12.4, 13.0) }),
  lab('brk', 'lanterns are hung by hand; place fields must hang themselves, by learning', [0, -1.3, 2.3], { tone: 'dim', size: 'xs', alpha: end(21.8) }),
]);

// =============================================== honeycomb ================================================================
const HB1 = { c: [-2.7, -0.6], w: 0.046 }; const HB2 = { c: [2.7, -0.6], w: 0.046 };
const inBox = (pts) => pts.filter(([x, y]) => x >= 0 && x <= 100 && y >= 0 && y <= 100);
const shift = (pts, [dx, dy]) => inBox(pts.map(([x, y]) => [x + dx, y + dy]));
const PH2 = shift(V.HEX1, [10, 5.77]); const PH3 = shift(V.HEX1, [0, 11.55]);
const honey = set('hc', (l) => {
  const out = [ground('hc-floor', { tint: '#8a7a5c' })];
  out.push(...honeycomb('hc-a', V.HEX1, V.HS1, { box: HB1, alpha: 0.35 + 0.65 * clamp01((l - 4.6) / 2) }));
  out.push(...nodes('hc-p1', V.HEX1, { box: HB1, radius: 0.13, mat: 'gold', from: 1 }));
  out.push(...nodes('hc-p2', PH2, { box: HB1, radius: 0.09, mat: 'brass', from: 2 }));
  out.push(...nodes('hc-p3', PH3, { box: HB1, radius: 0.09, mat: 'glass', from: 2 }));
  out.push(...honeycomb('hc-b', V.HEX2, V.HS2, { box: HB2, from: 3 }));
  out.push(...nodes('hc-q', V.HEX2, { box: HB2, radius: 0.2, mat: 'gold', from: 3 }));
  out.push({ id: 'hc-t1', ...txt(`dorsal: spacing ${f2(V.HS1)} cm`, [HB1.c[0] - 0.25, FLOOR_Y + 0.35, HB1.c[1] - 2.65], { h: 0.2, ink: 'gold', from: 1 }) });
  out.push({ id: 'hc-t2', ...txt(`ventral: spacing ${f2(V.HS2)} cm`, [HB2.c[0] + 0.25, FLOOR_Y + 0.35, HB2.c[1] - 2.65], { h: 0.2, ink: 'gold', from: 3 }) });
  // a narrow slate between the two honeycombs, so a phone can frame it with either one
  out.push(...board('hc-s', [0, BACK.y + 0.2, BACK.z - 0.2], [
    'grid cell: fields on', 'a triangular lattice',
    'one site: one', 'spacing, many phases',
    'dorsal → ventral:', 'larger spacing,', 'wider fields',
    'periods together:', 'unambiguous far', 'beyond one',
  ], { h: 0.19, froms: [0, 0, 2, 2, 3, 3, 3, 5, 5, 5], from: 0 }));
  return out;
}, (l, end) => [
  lab('ph', 'three cells, one spacing, shifted phases', [HB1.c[0], 0.0, 0.6], { tone: 'gold', size: 'xs', alpha: win(l, 9.2, 9.8, 12.4, 13.0) }),
  lab('one', 'most place cells: one field', [HB2.c[0], 0.0, 0.6], { tone: 'light', size: 'xs', alpha: win(l, 17.6, 18.2, 20.8, 21.4) }),
  lab('brk', 'no builder laid these tiles: they are learned from walking', [0, -1.3, 2.3], { tone: 'dim', size: 'xs', alpha: end(21.8) }),
]);

// =============================================== ring-track ===============================================================
const RBOX = { c: [2.2, 0.0], w: 0.032 }; const RL = 140;
const rw = (pt) => onFloor([pt[0] + 2, pt[1] + 2], { ...RBOX, L: RL });
const RING_C = [-3.0, -0.35, -1.4];
/** Walk time (s) at scene time l: the three legs start with their captions. */
const walkT = (l) => clamp01((l - 12.8) / 4) * 4 + clamp01((l - 17.2) / 3) * 3 + clamp01((l - 21.4) / 4) * 4;
const FIRES = (() => {
  const out = []; let last = 0;
  for (let k = 1; k <= Math.round(V.WALK_T / 0.01); k += 1) { const t = k * 0.01; const n = Math.floor(V.phaseAt(t) + 1e-9); if (n !== last) { out.push({ t, at: V.walkerAt(t) }); last = n; } }
  return out;
})();
const ring = set('rg', (l) => {
  const out = [ground('rg-floor', { tint: '#6e6250' })];
  const t = walkT(l); const phi = V.phaseAt(t); const fr = phi - Math.floor(phi);
  out.push(...ringTrack('rg-ring', RING_C, 1.05, fr, { lamps: 8, lit: Math.floor(fr * 8 + 1e-9) % 8, stand: true }));
  out.push({ id: 'rg-belt', kind: 'tubes', material: 'thread', channel: 2, paths: [[[RING_C[0] - 1.5, RING_C[1] - 1.25, RING_C[2]], [RING_C[0] + 1.5, RING_C[1] - 1.25, RING_C[2]]]], thick: 0.04, g: 40, straight: true, from: 1 });
  const w = rw(V.walkerAt(t));
  out.push(...walker('rg-w', w[0], w[2], { from: 3 }));
  const path = Array.from({ length: 25 }, (_, j) => rw(V.walkerAt((t * j) / 24)));
  out.push({ id: 'rg-tr', ...trail('sand', path, { g: 160, from: 3 }) });
  out.push(...nodes('rg-f', FIRES.filter((fz) => t >= fz.t).map((fz) => [fz.at[0] + 2, fz.at[1] + 2]), { box: RBOX, L: RL, radius: 0.1, mat: 'gold', from: 3 }));
  out.push(...fence('rg-st', { thetaDeg: 0, s: V.RING_L, L: RL, phase: 2 / V.RING_L, box: RBOX, posts: false, thick: 0.04, mat: 'gold', from: 6 }));
  out.push({ id: 'rg-ph', ...txt(`φ = ${f2(fr)}`, [RING_C[0], RING_C[1], RING_C[2] + 0.4], { h: 0.22, ink: 'gold', from: 3 }) });
  out.push(...board('rg-eq', [-0.6, BACK.y, BACK.z], [
    'dφ/dt = v(t)·cos(h(t) − θ)/l',
    'φ = (distance along θ)/l, mod 1',
  ], { h: 0.19, froms: [2, 2], from: 2 }));
  out.push(...board('rg-lp', [3.4, BACK.y, BACK.z], [
    `along θ (0°), 80 cm: ${f2(V.LEG_LAPS[0])} laps`,
    `across θ (90°), 60 cm: ${f2(V.LEG_LAPS[1])} laps`,
    `at 45°, 80 cm: ${f2(V.LEG_LAPS[2])} laps`,
  ], { h: 0.15, froms: [3, 4, 5], from: 3 }));
  return out;
}, (l, end) => [
  lab('reset', 'count up, wrap round, count again', [RING_C[0], 1.0, 0.0], { tone: 'light', size: 'xs', alpha: win(l, 4.8, 5.4, 8.4, 9.0) }),
  lab('stripes', 'firing places: parallel stripes, perpendicular to θ', [2.2, -0.9, 2.6], { tone: 'gold', size: 'xs', alpha: win(l, 26.0, 26.6) }),
  lab('brk', 'a bead would coast; the bump stops the moment the velocity input stops', [3.35, -1.75, 1.5], { tone: 'dim', size: 'xs', alpha: end(26.2) }),
]);

export const SETS1 = Object.freeze({ meadow, 'lanterns-field': lanterns, honeycomb: honey, 'ring-track': ring });
export { ease, f0 };
