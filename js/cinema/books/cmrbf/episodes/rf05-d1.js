/**
 * Deep dive rf05d1 of the CMRB foundations (book cmrbf), "Checking against the truth" (plan section 4, rf05 dive 1;
 * coverage/s1.json ch05.B.3 and ch05.A.3), branching from rf05's scene `compasses`. RK4 on the shunting cell against its exact
 * time course (closed); Euler walking the oscillator off its circle while RK4 keeps to it (limits); and choosing a step for
 * frames true to three decimals by halving (choose). Every value is computed (./rf05-values.js: ode.js, rf05-film.js,
 * shunting.js); the narration is ours, from phase3/ch05.md parts A and B.
 */
import { makeDive, indexOf, part } from '../../../dive-kit.js';
import { set, lab, win, floor, txt, TOP, range, slopeMap, slope, stoneRow } from './rf05-kit.js';
import { slate } from './rf02-sets.js';
import { fr, keyed as kd, gateLabels } from './rf01-play.js';
import { M } from './rf05-sets.js';
import * as V from './rf05-values.js';

export { PROOFS } from './rf05-rigor.js';

const at = (t, pos, look, span = 11.5) => ({ at: t, pos, look, span });
export const OBJ = Object.freeze({ closed: fr([-3.25, -0.6, 0], 5.0), limits: fr([-3.2, -1.6, 0], 4.6), choose: fr([-2.85, -0.55, 0], 6.0) });
export const PAT = Object.freeze({ closed: 'sooos', limits: 'soooo', choose: 'sooss' });
const keyed = (play) => kd(play, OBJ, PAT);
const first = { dur: 3.0, stagger: 0.6, lift: 0.8 };
const step = (t) => ({ at: t, dur: 1.0, stagger: 0.2 });
const shotsOf = (beats) => beats.map((b, i) => (i ? step(b.at) : { at: b.at, ...first }));
const level = (dur) => [at(0, [0.0, 0.9, 10.2], [0.1, -0.3, 0]), at(dur, [0.3, 1.0, 9.9], [0.2, -0.3, 0])];
const low = (dur) => [at(0, [-0.6, 3.6, 9.2], [-0.4, -1.1, 0]), at(dur, [-0.3, 3.7, 8.9], [-0.3, -1.1, 0])];
const sc = (o) => ({ ...o, shots: shotsOf(o.beats), camera: o.camera ?? level(o.dur) });
const B = (t, say, concept) => (concept ? { at: t, say, concept } : { at: t, say });
const T5 = [0.4, 4.4, 8.4, 12.6, 16.8];
const F = V.fmt; const run = (l, a, b) => Math.min(1, Math.max(0, (l - a) / (b - a)));
const samples = (traj) => traj.map((s) => ({ t: s.t, x: s.x[0] }));

// ---- closed: the shunting cell against its exact answer ------------------------------------------------------------------------
const SM = slopeMap({ t0: 0, t1: 1, X0: -5.0, X1: -1.4, x0: 0, sy: 3.2, base: 0.12 });
const SH_RK = samples(V.O.rk4(V.SH_LAW, [0], { dt: 0.1, T: 1 })); const SH_EUR = samples(V.O.euler(V.SH_LAW, [0], { dt: 0.1, T: 1 }));
const T_HALF = Number(V.SH_T);
const closedSet = set('cl', (l) => [
  floor('cl-floor'), ...slope('cl-sl', V.shExact, SM),
  ...stoneRow('cl-k', SH_RK, SM, 1 + 10 * run(l, 4.6, 8.2), (t, x) => V.SH_LAW(t, [x])[0], { from: 1 }),
  ...(l >= 8.4 ? stoneRow('cl-e', SH_EUR, SM, 11, null, { compass: false, s: 0.24, tint: '#8c8478', z: SM.ZS + 0.32 }) : []),
  ...(l >= 12.6 ? [
    { id: 'cl-tpost', kind: 'bar', material: 'wood', channel: 1, a: [SM.X0 - 0.15, TOP, SM.ZC + 0.1], b: [SM.X0 - 0.15, SM.Y(0.25), SM.ZC + 0.1], thick: 0.03, g: 12 },
    { id: 'cl-tpost2', kind: 'bar', material: 'wood', channel: 1, a: [SM.X(T_HALF), TOP, SM.ZC + 0.1], b: [SM.X(T_HALF), SM.Y(0.25), SM.ZC + 0.1], thick: 0.03, g: 12 },
    { id: 'cl-thr', kind: 'bar', material: 'brass', channel: 1, a: [SM.X0 - 0.15, SM.Y(0.25), SM.ZC + 0.1], b: [SM.X(T_HALF), SM.Y(0.25), SM.ZC + 0.1], thick: 0.02, g: 14 },
    txt('cl-tt', `0.25 at t = ${V.SH_T}`, [SM.X0 - 0.2, SM.Y(0.25) + 0.2, 0.6], { h: 0.15, ink: 'gold', align: 'left' }),
  ] : []),
  txt('cl-rd', `crest at t = 1: exact ${V.SH_EXACT}`, [SM.X0 + 0.1, TOP + 2.2, 0.6], { h: 0.16, ink: 'gold', align: 'left' }),
  ...slate('cl-pf', l, T5, [[0, 'dx/dt = −x + (1 − x) = −2x + 1'], [0, 'x(t) = (1 − e⁻²ᵗ)/2'], [1, `exact x(1) = ${V.SH_EXACT}`], [1, `RK4 dt 0.1: ${V.SH_RK}`], [2, `error ${V.SH_ERR}`], [2, `Euler: ${V.SH_EU}  (${V.SH_EU_ERR} off)`], [3, `t(0.25) = ln 2/2 = ${V.SH_T}`], [4, 'oracle: algebra, not the code']], { h: 0.16 }),
], (l) => [
  lab('eu', 'Euler\'s stones: above the crest', [SM.X(0.6), -0.2, 0.9], { tone: 'light', size: 'xs', alpha: win(l, 8.8, 9.4, 12.2, 12.6) }),
]);

// ---- limits: the oscillator's circle -------------------------------------------------------------------------------------------
const OC = [-3.2, TOP + 0.02, 0.0]; const RAD = 1.05;
const EUO = V.O.euler(V.OSC, [1, 0], { dt: 0.1, T: 6.3 }).map((s) => s.x); const RKO = V.O.rk4(V.OSC, [1, 0], { dt: 0.1, T: 6.3 }).map((s) => s.x);
const onFloor = ([x, v]) => [OC[0] + RAD * x, OC[1] + 0.035, OC[2] - RAD * v * 0.95];
const limitsSet = set('lt', (l) => {
  const n = Math.max(1, Math.floor(1 + 63 * run(l, 4.8, 12.2)));
  const circle = range(73).map((k) => { const u = (k / 72) * 2 * Math.PI; return [OC[0] + RAD * Math.cos(u), OC[1] + 0.006, OC[2] - RAD * Math.sin(u) * 0.95]; });
  const r = Math.hypot(...EUO[n - 1]);
  return [
    floor('lt-floor'),
    { id: 'lt-circle', kind: 'tubes', material: 'chalk', channel: 1, paths: [circle], thick: 0.014, g: 120, float: 'chalk drawn on the floor' },
    ...(l >= 4.4 ? [{ id: 'lt-eu', kind: 'spheres', material: 'stone', channel: 1, tint: '#a59c8e', points: EUO.slice(0, n).map(onFloor), radius: 0.045, g: 200 }] : []),
    ...(l >= 16.8 ? [{ id: 'lt-rk', kind: 'spheres', material: 'brass', channel: 1, points: RKO.map(onFloor), radius: 0.03, g: 120 }] : []),
    ...(l >= 4.4 ? [txt('lt-r', `step ${n - 1}: radius ${F(r, 4)}`, [OC[0] - 1.1, TOP + 0.8, -1.3], { h: 0.17, ink: 'gold', align: 'left' })] : []),
    ...slate('lt-pf', l, T5, [[0, 'decay: 5 % off, still falls to rest'], [1, 'x′ = v,  v′ = −x:  x² + v² fixed'], [2, '(x, v) → (x + dt v, v − dt x)'], [2, `63 steps:  radius ${V.OSC_EU}`], [3, `x² + v² × (1 + dt²) = × ${V.OSC_GROW}`], [3, 'false energy: a spiral out'], [4, `RK4, ten turns: ${V.OSC_RK}`]], { h: 0.16 }),
  ];
}, (l) => [
  lab('circ', 'chalk: the true circle', [OC[0] + 0.2, -1.7, -1.1], { tone: 'light', size: 'xs', alpha: win(l, 4.8, 5.4, 8.0, 8.4) }),
  lab('rk', 'brass beads: RK4, on the circle', [OC[0] - 0.2, -1.75, 1.15], { tone: 'gold', size: 'xs', alpha: win(l, 17.2, 17.8, 20.4, 20.8) }),
]);

// ---- choose: a step for three decimals -----------------------------------------------------------------------------------------
const E10 = samples(V.eulerRun(0.1)); const E20 = samples(V.eulerRun(0.05)); const K10 = samples(V.rk4Run(0.1)); const K20 = samples(V.rk4Run(0.05));
const pair = (id, a, b, sa, sb) => [txt(`${id}-a`, sa, [M.X1 - 1.2, TOP + 2.2, 0.6], { h: 0.16, align: 'left' }), txt(`${id}-b`, sb, [M.X1 - 1.2, TOP + 1.95, 0.6], { h: 0.16, align: 'left' })];
const chooseSet = set('ch', (l) => {
  const rk = l >= 12.6;
  return [
    floor('ch-floor'), ...slope('ch-sl', V.EXACT, M),
    ...stoneRow(rk ? 'ch-k1' : 'ch-e1', rk ? K10 : E10, M, 11, null, { compass: false }),
    ...stoneRow(rk ? 'ch-k2' : 'ch-e2', rk ? K20 : E20, M, 21, (t, x) => -x, { s: 0.2, z: M.ZS + 0.3, tint: '#8c8478' }),
    ...(rk ? pair('ch-pk', 0, 0, `RK4 0.1:  ${V.FRAMES3.rk[0]}`, `RK4 0.05: ${V.FRAMES3.rk[1]}`) : pair('ch-pe', 0, 0, `Euler 0.1:  ${V.FRAMES3.eu[0]}`, `Euler 0.05: ${V.FRAMES3.eu[1]}`)),
    ...slate('ch-pf', l, T5, [[0, '3 decimals: error < 0.0005'], [1, `Euler: ${V.FRAMES3.eu[0]} vs ${V.FRAMES3.eu[1]}`], [2, `Euler needs ${V.EU_NEED.n} steps:  dt ${V.EU_NEED.dt}`], [3, `RK4: ${V.FRAMES3.rk[0]} vs ${V.FRAMES3.rk[1]}`], [3, `two steps of 0.5: error ${V.RK_HALF}`], [4, 'pick, halve, compare the frames']], { h: 0.16 }),
  ];
}, (l) => [
  lab('dis', 'two Euler walks end apart', [M.X(0.8), -1.35, 0.9], { tone: 'ember', size: 'xs', alpha: win(l, 4.8, 5.4, 12.2, 12.6) }),
]);

export const PLAY = Object.freeze(keyed({
  id: 'rf05d1',
  title: 'Checking against the truth',
  scenes: [
    sc({ id: 'closed', dur: 21, title: 'The shunting cell, checked', model: 'our example: A = B = I = 1, from rest', beats: [
      B(0.4, 'The shunting cell dx/dt = −x + (1 − x) has an exact answer.'),
      B(4.4, `Exact x(1) = ${V.SH_EXACT}; RK4 at dt = 0.1 gives ${V.SH_RK}.`),
      B(8.4, `RK4's error: ${V.SH_ERR}. Euler with the same step: ${V.SH_EU}.`),
      B(12.6, `Half its balance, 0.25, comes at t = ln 2/2 = ${V.SH_T}.`),
      B(16.8, 'A closed form is an oracle the code did not compute.', 'closed-form check'),
    ] }),
    sc({ id: 'limits', dur: 21, title: 'Stones drifting off a circle', camera: low(21), model: 'our example: x′ = v, v′ = −x from (1, 0), dt = 0.1', beats: [
      B(0.4, 'For decay, Euler\'s 5 percent error is harmless: it still falls to rest.'),
      B(4.4, 'The oscillator x′ = v, v′ = −x runs round a circle forever.'),
      B(8.4, `Euler, dt = 0.1: one turn of 63 steps takes radius 1 to ${V.OSC_EU}.`),
      B(12.6, `Each step multiplies x² + v² by ${V.OSC_GROW}: false energy, a false spiral.`),
      B(16.8, `RK4 with the same step, after ten turns: radius ${V.OSC_RK}.`),
    ] }),
    sc({ id: 'choose', dur: 21, title: 'A step for three decimals', model: 'our example: dx/dt = −x from x = 1', beats: [
      B(0.4, 'Frames true to three decimals need an error below 0.0005.'),
      B(4.4, `Euler at dt 0.1 and 0.05 ends at ${V.FRAMES3.eu[0]} and ${V.FRAMES3.eu[1]}: they disagree.`, 'step halving'),
      B(8.4, `Euler needs ${V.EU_NEED.n} steps a unit, dt = ${V.EU_NEED.dt}, to get there.`),
      B(12.6, `RK4 at 0.1 and 0.05: ${V.FRAMES3.rk[0]} and ${V.FRAMES3.rk[1]}. Two steps of 0.5 err ${V.RK_HALF}.`),
      B(16.8, 'Pick a step, halve it, and keep it if the frames agree.'),
    ] }),
  ],
}));

export const INDEX = indexOf(PLAY);
export const CREDIT = Object.freeze({
  text: 'Standard numerical analysis in our own words: checking a method against a closed form, the false energy Euler gives an oscillator, and choosing a step by halving, worked from our own synthesis; OpenStax Calculus Volume 2, section 4.2 (CC BY-NC-SA 4.0); on Wikipedia, Euler method and Runge–Kutta methods (CC BY-SA 4.0)',
  href: 'https://openstax.org/books/calculus-volume-2/pages/4-2-direction-fields-and-numerical-methods',
  note: 'No text or figure of Conscious Mind, Resonant Brain is reproduced. Every value is computed by the foundations cores ode.js and rf05-film.js and the cmrb core shunting.js (timeCourse, timeToThreshold); the shunting cell A = B = I = 1, the oscillator and the three-decimal target are our examples, labelled on screen.',
});
export const CAST = Object.freeze([
  part('RK4 against a closed form', 'compass', 'brass', 'closed',
    'RK4\'s stones land on the crest of the shunting cell\'s exact rise, 0.432330 against 0.432332, the compass reading −2x + 1 at each stone; Euler\'s darker stones stand above it at 0.446313', 'a sand slope rising to its balance, stones on posts, a brass compass, a brass threshold rail at 0.25',
    'rf05d1.closed', 'The ghost stones are drawn dotted: the walker never stands there; and a caption notes the 16 holds only once the step is small enough.'),
  part('Euler on a circle', 'stepping stones', 'stone', 'limits',
    'Euler\'s pebbles spiral out from the chalk circle, radius 1 to 1.3681 in one turn of 63 steps, since every step multiplies x² + v² by 1.01; RK4\'s brass beads stay on it', 'pebbles and brass beads on the floor round a chalk circle',
    'rf05d1.limits', 'The walker glances ahead to the next stone and is stopped: Euler looks only at the last stone.'),
  part('choosing a step', 'compass', 'brass', 'choose',
    'two walks at dt 0.1 and 0.05: Euler\'s end at 0.349 and 0.358 and disagree in the third decimal, RK4\'s both at 0.368', 'two rows of stones on posts before the sand slope, a brass compass on the half-stride row',
    'rf05.stones', 'Agreement of two runs at three decimals says the step is fine for those frames, not that the law is right.'),
  part('the exact answer', 'sand dune', 'sand', 'closed',
    'the sand\'s crest is the exact time course (1 − e⁻²ᵗ)/2 of the shunting cell, rising to 0.432332 at t = 1, the oracle the stones are checked against', 'a sand slope whose crest is drawn in chalk along its front edge',
    'rf05d1.closed', 'Sand heaps by grains while the solution is a smooth curve; only the crest, drawn in chalk, carries the value.'),
]);

export const SETS = Object.freeze(gateLabels({ closed: closedSet, limits: limitsSet, choose: chooseSet }, PLAY, OBJ, PAT));
export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });
