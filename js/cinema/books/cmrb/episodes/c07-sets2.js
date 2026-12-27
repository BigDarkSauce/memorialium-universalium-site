/**
 * Film c07 (book cmrb): the last four scenes of the main film (neon explained, bipoles, the CC loop, the coda) and the hold,
 * as sets for the shared dive kit. The canal walls crack by js/core/cmrb/boundary.js typeTwoGap, the bridge holds by the
 * bipole AND rule (and, in the hold, by the bipole with one normalized pool), the meadow's paths widen by ccLoop's shares,
 * and Bayes' numbers come from c07-boundary.js posterior (all through ./c07-values.js).
 */
import { set, lab, win } from '../../../episodes/ep01-parts.js';
import { floor, FLOOR_Y } from './c04-parts.js';
import { chalkBoard, standSlate } from './c03-kit.js';
import * as V from './c07-values.js';

const { f2, f3 } = V;
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const hash = (j, s) => { const x = Math.sin(j * 127.1 + s * 311.7) * 43758.5453; return x - Math.floor(x); };

// =============================================== neon explained ============================================================
const YG = FLOOR_Y + 0.06; const DIRS = [[1, 0], [-1, 0], [0, 1], [0, -1]];
const P3 = (d, r, y, side = 0) => [d[0] * r - d[1] * side, y, d[1] * r + d[0] * side];

const neonSet = set('ne', (l) => {
  const low = win(l, 22.8, 24.2); const h = 0.45 - 0.27 * low;
  const fill = win(l, 18.6, 20.6) * (1 - 0.85 * win(l, 23.4, 24.8));
  const out = [{ id: 'ne-ground', kind: 'slab', material: 'chalk', channel: 1, pos: [0, FLOOR_Y, 0], size: [7.4, 0.06, 6.4], g: 200, k: 0.35 }];
  DIRS.forEach((d, i) => {
    const along = d[0] !== 0;
    out.push({ id: `ne-wall${i}`, kind: 'slab', material: 'stone', channel: 1, tint: low > 0.5 ? '#6c6c74' : '#18181d', pos: P3(d, 1.8, YG + h / 2), size: along ? [1.6, h, 0.2] : [0.2, h, 1.6], g: 90 });
    for (const side of [-0.14, 0.14]) {
      out.push({ id: `ne-clay${i}${side > 0 ? 'p' : 'm'}`, kind: 'bar', material: 'stone', channel: 1, tint: '#c9a27a', a: P3(d, 0.16, YG + 0.05, side), b: P3(d, 0.72, YG + 0.05, side), thick: 0.035, g: 16 });
      out.push({ id: `ne-crk${i}${side > 0 ? 'p' : 'm'}`, kind: 'bar', material: 'stone', channel: 1, tint: '#c9a27a', a: P3(d, 0.74, YG + 0.05, side), b: P3(d, 0.98, YG + 0.05, side), thick: 0.035, g: 10, to: 1 });
      out.push({ id: `ne-seal${i}${side > 0 ? 'p' : 'm'}`, kind: 'bar', material: 'stone', channel: 1, tint: '#c9a27a', a: P3(d, 0.74, YG + 0.05, side), b: P3(d, 0.98, YG + 0.05, side), thick: 0.035, g: 10, from: 3 });
    }
    out.push({ id: `ne-sill${i}`, kind: 'bar', material: 'stone', channel: 2, tint: '#8b8378', a: P3(d, 1.0, YG + 0.08, -0.3), b: P3(d, 1.0, YG + 0.08, 0.3), thick: 0.05, g: 24, from: 1, to: 3 });
  });
  out.push({ id: 'ne-redx', kind: 'slab', material: 'glass', channel: 2, tint: '#e0453c', pos: [0, YG + 0.02, 0], size: [1.96, 0.04, 0.2], g: 70 });
  out.push({ id: 'ne-redz', kind: 'slab', material: 'glass', channel: 2, tint: '#e0453c', pos: [0, YG + 0.02, 0], size: [0.2, 0.04, 1.96], g: 70 });
  const ring = Array.from({ length: 33 }, (_, j) => { const a = (j / 32) * Math.PI * 2; return [Math.cos(a), YG + 0.06, Math.sin(a)]; });
  out.push({ id: 'ne-ring', kind: 'band', material: 'glass', channel: 3, path: ring, width: 0.07, closed: true, g: 90, from: 2, to: 3 });
  out.push({ id: 'ne-fill', kind: 'water', material: 'water', channel: 3, tint: '#e05a50', pos: [0, YG + 0.03, 0], radius: 0.96, ripples: 1, g: 120, from: 2, alpha: fill });
  return out;
}, (l, end) => [
  lab('red', 'red cross: low contrast on white', [0, YG + 0.4, 1.2], { tone: 'ember', size: 'xs', alpha: win(l, 1.4, 2.0, 8.6, 9.0) }),
  lab('blk', 'black lines: high contrast', [2.2, YG + 0.8, 0], { tone: 'light', size: 'xs', alpha: win(l, 1.8, 2.4, 8.6, 9.0) }),
  lab('J', `J(black) = ${V.NEON.Jblack} > J(red) = ${V.NEON.Jred}`, [0, YG + 1.4, -2.2], { tone: 'gold', size: 'sm', alpha: win(l, 5.0, 5.6, 13.4, 13.8) }),
  lab('w', `w(red) = max(0, ${V.NEON.Jred} − ${V.NEON.k}·${V.NEON.Jblack}) = ${f2(V.NEON_GAP.red)} · black keeps ${f2(V.NEON_GAP.black)}`, [0, YG + 1.0, -2.2], { tone: 'gold', size: 'sm', alpha: win(l, 9.6, 10.2, 22.4, 22.8) }),
  lab('crack', 'the low walls crack at each junction: Type 2 gaps', [1.0, YG + 0.5, 1.4], { tone: 'light', size: 'xs', alpha: win(l, 10.4, 11.0, 13.4, 13.8) }),
  lab('sill', 'stone sills across the black ends: end cuts', [1.6, YG + 0.5, 1.4], { tone: 'light', size: 'xs', alpha: win(l, 14.2, 14.8, 17.8, 18.2) }),
  lab('ring', 'bipoles join four sills: an illusory circle', [0, YG + 0.6, 1.5], { tone: 'gold', size: 'xs', alpha: win(l, 18.8, 19.4, 22.4, 22.8) }),
  lab('three', 'two resolutions here; the third, choosing, comes next', [0, YG + 1.4, -2.2], { tone: 'dim', size: 'xs', alpha: win(l, 20.4, 21.0, 22.4, 22.8) }),
  lab('low', `J(black) ${f2(0.6)} < ${f2(V.NEON_GAP.threshold)}: w(red) = ${f2(V.NEON_LOW.red)}, no gap`, [0, YG + 1.0, -2.2], { tone: 'gold', size: 'sm', alpha: end(23.6) }),
  lab('brk', 'no wall cracks: a stronger boundary inhibits a weaker one', [0, YG + 0.5, 2.6], { tone: 'dim', size: 'xs', alpha: end(24.6) }),
]);

// =============================================== bipoles ===================================================================
const FL = [-2.35, -0.95, 0]; const FR = [2.35, -0.95, 0];
const funnel = (id, p, rot, o = {}) => ({ id, kind: 'bowl', material: 'iron', channel: 1, pos: p, rot, radius: 0.36, depth: 0.32, g: 80, ...o });
const PROT = [0.9, 1.35, -0.6]; const PLEN = 2.1;
const ray = (deg) => [PROT[0] + PLEN * Math.cos((deg * Math.PI) / 180), PROT[1] + PLEN * Math.sin((deg * Math.PI) / 180), PROT[2]];
const DARTS = Array.from({ length: 20 }, (_, i) => -9.5 + i); // a uniform spread over ±10 degrees
const M0 = [-4.1, FLOOR_Y + 0.7, -0.4]; const MS = 0.7; // meters standing on the left bank: one unit = 0.7 high

function bridgeBase(prefix) {
  return [
    floor(`${prefix}-floor`, { tint: '#2a2c30' }),
    { id: `${prefix}-river`, kind: 'water', material: 'water', channel: 2, pos: [0, FLOOR_Y + 0.08, 0], radius: 2.7, ripples: 2, g: 260 },
    { id: `${prefix}-bankL`, kind: 'slab', material: 'stone', channel: 1, tint: '#5f5a52', pos: [-3.6, FLOOR_Y + 0.35, 0], size: [2.0, 0.7, 3.4], g: 120 },
    { id: `${prefix}-bankR`, kind: 'slab', material: 'stone', channel: 1, tint: '#5f5a52', pos: [3.6, FLOOR_Y + 0.35, 0], size: [2.0, 0.7, 3.4], g: 120 },
    { id: `${prefix}-postL`, kind: 'bar', material: 'iron', channel: 1, a: [-2.75, FLOOR_Y + 0.7, 0], b: [FL[0] - 0.3, FL[1], 0], thick: 0.05, g: 20 },
    { id: `${prefix}-postR`, kind: 'bar', material: 'iron', channel: 1, a: [2.75, FLOOR_Y + 0.7, 0], b: [FR[0] + 0.3, FR[1], 0], thick: 0.05, g: 20 },
  ];
}
const tautPath = (a, b, sag = 0.12) => [a, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - sag, (a[2] + b[2]) / 2], b];

const bipolesSet = set('bp', (l) => [
  ...bridgeBase('bp'),
  funnel('bp-fl', FL, [0, 0, -Math.PI / 2]), funnel('bp-fr', FR, [0, 0, Math.PI / 2]),
  { id: 'bp-loose', kind: 'tubes', material: 'thread', channel: 3, paths: [[[FL[0] - 0.26, FL[1], 0], [-1.3, -1.45, 0.2], [-0.4, FLOOR_Y + 0.1, 0.5]]], thick: 0.03, g: 60, from: 1, to: 2 },
  { id: 'bp-rope', kind: 'tubes', material: 'thread', channel: 3, paths: [tautPath([FL[0] - 0.26, FL[1], 0], [FR[0] + 0.26, FR[1], 0]), tautPath([FL[0] - 0.26, FL[1] - 0.12, 0.15], [FR[0] + 0.26, FR[1] - 0.12, 0.15], 0.18), tautPath([FL[0] - 0.26, FL[1] - 0.12, -0.15], [FR[0] + 0.26, FR[1] - 0.12, -0.15], 0.18)], thick: 0.03, g: 140, from: 2 },
  // the protractor inset: the required orientation, the ±10° jitter and the ±5° band, and twenty evenly spread darts
  { id: 'bp-jit', kind: 'tubes', material: 'iron', channel: 1, paths: [[ray(10), PROT, ray(-10)]], thick: 0.014, straight: true, g: 50, float: 'an inset diagram: the band of orientations a pole accepts' },
  { id: 'bp-band', kind: 'tubes', material: 'brass', channel: 1, paths: [[ray(5), PROT, ray(-5)]], thick: 0.02, straight: true, g: 50, float: 'an inset diagram: the band of orientations a pole accepts' },
  { id: 'bp-darts', kind: 'spheres', material: 'glass', channel: 2, radius: 0.035, points: DARTS.map((d) => ray(d).map((x, k) => (k === 0 ? x - 0.15 : x))), g: 80, float: 'an inset diagram: the band of orientations a pole accepts' },
  // meters (shot 3): one pole alone, capped at 1; two poles at 0.8; the threshold 1.5
  { id: 'bp-m1', kind: 'bar', material: 'brass', channel: 2, a: [M0[0], M0[1], M0[2]], b: [M0[0], M0[1] + MS * V.AND_STRONG_ONE.sum, M0[2]], thick: 0.09, g: 30, from: 3 },
  { id: 'bp-m2', kind: 'bar', material: 'gold', channel: 2, a: [M0[0] + 0.7, M0[1], M0[2]], b: [M0[0] + 0.7, M0[1] + MS * V.AND_TWO.sum, M0[2]], thick: 0.09, g: 30, from: 3 },
  { id: 'bp-th', kind: 'bar', material: 'rust', channel: 2, a: [M0[0] - 0.3, M0[1] + MS * 1.5, M0[2]], b: [M0[0] + 1.0, M0[1] + MS * 1.5, M0[2]], thick: 0.015, g: 20, from: 3 },
], (l, end) => [
  lab('fz', 'fuzzy end cuts: a band of orientations', [0, 0.2, 0.6], { tone: 'light', size: 'xs', alpha: win(l, 1.2, 1.8, 4.4, 4.8) }),
  lab('al', `±10° jitter, ±5° band: 10/20 = ${f2(V.ALIGN.one)} · two inducers ${f2(V.ALIGN.two)} · band 0: ${f2(V.ALIGN.sharp)}`, [PROT[0] + 1.0, PROT[1] + 0.6, PROT[2]], { tone: 'gold', size: 'xs', alpha: win(l, 5.2, 5.8, 9.2, 9.6) }),
  lab('cell', 'body mid-river, a pole on each bank', [0, -0.3, 0.6], { tone: 'light', size: 'xs', alpha: win(l, 9.8, 10.4, 13.6, 14.0) }),
  lab('one', 'one bank only: the line hangs loose', [-1.3, -1.2, 0.8], { tone: 'ember', size: 'xs', alpha: win(l, 11.0, 11.6, 13.6, 14.0) }),
  lab('two', 'both funnels catch: the bridge holds', [0, -0.55, 0.6], { tone: 'thread', size: 'sm', alpha: win(l, 14.6, 15.2, 17.0, 17.4) }),
  lab('post', 'or a post mid-river: input at the body', [0, -0.25, 0.6], { tone: 'light', size: 'xs', alpha: win(l, 15.6, 16.2, 17.0, 17.4) }),
  lab('m1', `one pole: ${f2(V.AND_STRONG_ONE.sum)}`, [M0[0] - 0.35, M0[1] - 0.25, M0[2] + 0.2], { tone: 'gold', size: 'xs', alpha: win(l, 18.8, 19.4, 22.4, 22.8) }),
  lab('m2', `two: ${f2(V.AND_TWO.sum)}`, [M0[0] + 1.05, M0[1] - 0.25, M0[2] + 0.2], { tone: 'gold', size: 'xs', alpha: win(l, 19.0, 19.6, 22.4, 22.8) }),
  lab('th', 'threshold 1.5', [M0[0] + 1.6, M0[1] + MS * 1.5, M0[2]], { tone: 'ember', size: 'xs', alpha: win(l, 19.2, 19.8, 22.4, 22.8) }),
  lab('inw', 'completion inward, between inducers', [0, -0.55, 0.6], { tone: 'gold', size: 'xs', alpha: end(23.2) }),
  lab('brk', 'a bridge stays; bipole firing lasts only while its inputs last', [0, 2.6, 0], { tone: 'dim', size: 'xs', alpha: end(26.0) }),
]);

/** The hold: the learner turns the right anchor; its pole input falls off linearly over a ±10° band (our toy), and the bipole
 * with one normalized pool (w = v = 1, a = 0.1) fires only while u = (1 + R) − (1 + R)/(a + 1 + R) exceeds 0.3. */
export const poleInput = (deg) => Math.max(0, 1 - Math.abs(deg) / 10);
export const holdBipole = (deg) => V.K.bipole(1, poleInput(deg), V.POOL);
export const BRIDGE_HOLD = Object.freeze({
  id: 'rope-bridge',
  title: 'Your turn: string the bridge',
  goal: 'Turn the right anchor until the bridge holds: both poles must catch.',
  start: Object.freeze({ deg: 24 }),
  // the bridge whole, with both anchors; on a phone the river between the funnels and the readout above it
  camera: Object.freeze({ pos: [0.0, 1.4, 10.2], look: [0.0, -0.4, 0], phone: Object.freeze({ look: [0.0, -0.7, 0], span: 5.8 }) }),
  dials: Object.freeze([Object.freeze({ id: 'deg', label: 'right anchor (degrees off the line)', min: -30, max: 30, step: 1 })]),
  judge: (s) => { const b = holdBipole(s.deg); return { won: b.fires, say: b.fires ? `Both poles catch: u = ${f3(b.u)} > 0.3, the bridge holds.` : `One pole only: u = ${f3(b.u)} < 0.3, no bridge.` }; },
  readout: (s) => { const b = holdBipole(s.deg); return `right pole input ${f2(poleInput(s.deg))} · u = ${f3(b.u)} (threshold 0.3) · ${b.fires ? 'fires' : 'silent'}`; },
  layout: (s, prev, mix, time) => {
    const deg = prev.deg + (s.deg - prev.deg) * mix; const b = holdBipole(deg); const rot = [0, 0, Math.PI / 2 + (deg * Math.PI) / 180];
    const cyc = Math.min(3, Math.floor(Math.max(0, time) / 1.2)); const share = V.LOOP.cycles[cyc][0];
    return [
      ...bridgeBase('hd'), funnel('hd-fl', FL, [0, 0, -Math.PI / 2]), funnel('hd-fr', FR, rot),
      b.fires
        ? { id: 'hd-rope', kind: 'tubes', material: 'thread', channel: 3, paths: [tautPath([FL[0] - 0.26, FL[1], 0], [FR[0] + 0.26, FR[1], 0])], thick: 0.015 + 0.05 * share }
        : { id: 'hd-rope', kind: 'tubes', material: 'thread', channel: 3, paths: [[[FL[0] - 0.26, FL[1], 0], [-1.3, -1.45, 0.2], [-0.4, FLOOR_Y + 0.1, 0.5]]], thick: 0.03 },
    ];
  },
  labels: (s) => { const b = holdBipole(s.deg); return [lab('hu', `u = ${f3(b.u)}  ${b.fires ? 'the bridge holds' : 'no bridge'}`, [0, 0.4, 0.6], { tone: b.fires ? 'thread' : 'ember', size: 'sm' }), lab('hone', `one flank alone: u = ${f3(V.POOL_ONE.u)} · both: ${f3(V.POOL_TWO.u)}`, [0, 0.0, 0.6], { tone: 'dim', size: 'xs' })]; },
});

// =============================================== cc loop ===================================================================
const GY = FLOOR_Y + 0.06; const STILE = 3.4; const BULGE = [0, 1.25, -1.35];
const pathPts = (b) => Array.from({ length: 17 }, (_, i) => { const x = (-STILE + (2 * STILE * i) / 16) * 0.96; /* ends just short of the stiles */ return [x, GY + 0.02, b * (1 - (x / STILE) ** 2)]; });
/** The loop's cycle at local time: 0 before the passes, then one pass every 1.4 s, interpolated, up to 3. */
const cycleAt = (l) => clamp((l - 9.4) / 1.4, 0, 3);
const sharesAt = (l) => { const c = cycleAt(l); const i = Math.min(2, Math.floor(c)); const u = c - i; return V.LOOP.cycles[i].map((x, k) => x + (V.LOOP.cycles[i + 1][k] - x) * u); };
const TUFTS = Array.from({ length: 150 }, (_, j) => { const x = (hash(j, 1) - 0.5) * 7.2; const z = (hash(j, 2) - 0.5) * 4.4; const h = 0.12 + 0.12 * hash(j, 3); return [[x, GY, z], [x + 0.03, GY + h, z + 0.02]]; });
const BX = 2.7;

const ccSet = set('cc', (l) => {
  const sh = sharesAt(l);
  return [
    { id: 'cc-ground', kind: 'slab', material: 'stone', channel: 1, tint: '#7f9d5c', pos: [0, FLOOR_Y, 0], size: [8.4, 0.06, 5.0], g: 200, k: 0.35 },
    { id: 'cc-grass', kind: 'tubes', material: 'leaf', channel: 2, paths: TUFTS, thick: 0.014, straight: true, g: 300 },
    ...[-1, 1].map((s) => ({ id: `cc-stile${s}`, kind: 'bar', material: 'stone', channel: 1, tint: '#77706a', a: [s * STILE, FLOOR_Y, 0], b: [s * STILE, FLOOR_Y + 0.8, 0], thick: 0.09, g: 30 })),
    ...BULGE.map((b, k) => ({ id: `cc-path${k}`, kind: 'band', material: 'chalk', channel: 2, tint: '#e8d2a4', path: pathPts(b), width: 0.05 + 0.75 * sh[k], g: 120, alpha: clamp(sh[k] / 0.25, 0.12, 1) })),
    ...sh.map((x, k) => ({ id: `cc-bar${k}`, kind: 'bar', material: 'brass', channel: 3, a: [BX + 0.35 * k, FLOOR_Y + 0.05, 2.25], b: [BX + 0.35 * k, FLOOR_Y + 0.05 + 2.0 * x, 2.25], thick: 0.08, g: 24, from: 1 })),
    ...standSlate('cc-bayes', [0, 0.95, -2.3], [
      'p(H,D) = p(H|D)·p(D)',
      'p(H,D) = p(D|H)·p(H)',
      'p(H|D) = p(D|H)·p(H) / p(D)',
      `p(D) = 0.9·0.01 + 0.1·0.99 = ${f3(V.BAYES.pD)}`,
      `p(H|D) = ${f3(V.BAYES.joint)} / ${f3(V.BAYES.pD)} = ${f3(V.BAYES.post)}`,
    ], { h: 0.2, gap: 1.55, froms: [2, 2, 2, 3, 3] }),
  ];
}, (l, end) => {
  const sh = sharesAt(l); const c = cycleAt(l);
  return [
    lab('st', 'many fuzzy routes between two inducers', [0, GY + 0.6, 2.0], { tone: 'light', size: 'xs', alpha: win(l, 1.4, 2.0, 8.8, 9.2) }),
    lab('cyc', `cycle ${Math.floor(c + 1e-9)}: ${sh.map(f2).join(' · ')}`, [BX + 0.35, FLOOR_Y + 2.45, 2.25], { tone: 'gold', size: 'sm', alpha: win(l, 9.6, 10.2, 22.2, 22.6) }),
    lab('ratio', `leader over runner-up: ${V.LOOP.ratios.map(f2).join(' → ')}, squared each pass`, [0, GY + 0.6, 2.2], { tone: 'light', size: 'xs', alpha: win(l, 13.8, 14.4, 17.8, 18.2) }),
    lab('sum', 'shares sum to 1, like probabilities', [BX + 0.35, FLOOR_Y + 2.1, 2.25], { tone: 'dim', size: 'xs', alpha: win(l, 18.2, 18.8, 22.2, 22.6) }),
    lab('ex', 'a rare condition, a noisy test', [0, -0.3, -2.0], { tone: 'light', size: 'xs', alpha: win(l, 27.2, 27.8, 31.0, 31.4) }),
    lab('brk', 'walkers have goals and need many passes; cells settle in one or two', [0, -0.3, -2.0], { tone: 'dim', size: 'xs', alpha: end(31.6) }),
  ];
});

// =============================================== coda ======================================================================
const codaSet = set('co', () => [
  floor('co-floor'),
  // three emblems, each chalked on its own board: overlapping panes, a T, a patch of stitches
  ...chalkBoard('co-boardA', [-2.3, 0, -0.1], [2.6, 2.6]),
  ...chalkBoard('co-boardT', [1.05, -0.2, -0.1], [2.3, 2.3]),
  ...chalkBoard('co-boardQ', [3.45, -0.3, -0.1], [1.9, 1.9]),
  { id: 'co-sqA', kind: 'slab', material: 'glass', channel: 3, tint: '#9fd0ff', pos: [-2.7, 0.35, 0], size: [1.6, 1.6, 0.04], g: 90 },
  { id: 'co-sqB', kind: 'slab', material: 'glass', channel: 3, tint: '#ffd0a0', pos: [-1.9, -0.35, 0.12], size: [1.6, 1.6, 0.04], g: 90 },
  { id: 'co-ttop', kind: 'bar', material: 'stone', channel: 1, tint: '#d8d2c6', a: [0.1, 0.8, 0], b: [2.0, 0.8, 0], thick: 0.06, g: 40 },
  { id: 'co-tstem', kind: 'bar', material: 'stone', channel: 1, tint: '#d8d2c6', a: [1.05, 0.7, 0], b: [1.05, -1.2, 0], thick: 0.05, g: 30 },
  { id: 'co-quilt', kind: 'tubes', material: 'thread', channel: 2, paths: Array.from({ length: 24 }, (_, i) => { const x = 2.7 + (i % 6) * 0.3; const y = -1.0 + Math.floor(i / 6) * 0.45; return i < 12 ? [[x, y - 0.14, 0], [x, y + 0.14, 0]] : [[x - 0.12, y, 0], [x + 0.12, y, 0]]; }), thick: 0.02, straight: true, g: 120 },
], (l, end) => [
  lab('tex', 'texture segregation: dive 1', [3.45, 0.95, 0.2], { tone: 'thread', size: 'xs', alpha: Math.max(win(l, 5.0, 5.6, 8.2, 8.6), win(l, 17.0, 17.6, 21, 22)) }),
  lab('tj', 'T-junctions: dive 3', [1.05, 1.2, 0.2], { tone: 'light', size: 'xs', alpha: Math.max(win(l, 9.0, 9.6, 12.4, 12.8), win(l, 17.0, 17.6, 21, 22)) }),
  lab('tr', 'transparency: dive 4', [-2.3, 1.45, 0.2], { tone: 'light', size: 'xs', alpha: Math.max(win(l, 13.2, 13.8, 16.4, 16.8), win(l, 17.0, 17.6, 21, 22)) }),
]);

export const SETS_B = Object.freeze({ 'neon-explained': neonSet, bipoles: bipolesSet, 'cc-loop': ccSet, coda: codaSet });
