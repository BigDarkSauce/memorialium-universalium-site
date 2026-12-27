/**
 * Deep dive rf05d2 of the CMRB foundations (book cmrbf), "Stiffness and the fastest rate" (plan section 4, rf05 dive 2;
 * coverage/s1.json ch05.C.3 and ch05.D.1-D.3), branching from rf05's scene `bucket`. Three checked cisterns whose leaks are
 * the shunting rates 2, 11 and 101 under one step (fastest); twin lock basins behind giant iron paddles, a stiff pair stepped
 * by Euler at two steps (basin); the forward keeper against the balancing keeper, backward Euler (implicit); and the basin
 * replaced by its balance level (reduce). Every value is computed (./rf05-values.js: ode.js, rf05-film.js); the narration
 * is ours, from phase3/ch05.md parts C and D.
 */
import { makeDive, indexOf, part } from '../../../dive-kit.js';
import { set, lab, win, floor, txt, TOP, checked, CK, hourglass, lockBasin, LK } from './rf05-kit.js';
import { slate } from './rf02-sets.js';
import { fr, keyed as kd, gateLabels } from './rf01-play.js';
import * as V from './rf05-values.js';

export { PROOFS } from './rf05-rigor.js';

const at = (t, pos, look, span = 11.5) => ({ at: t, pos, look, span });
const BF = fr([-3.35, -0.45, 0], 5.2);
export const OBJ = Object.freeze({ fastest: fr([-3.65, -0.75, 0], 4.6), basin: BF, implicit: BF, reduce: BF });
export const PAT = Object.freeze({ fastest: 'sooos', basin: 'soooo', implicit: 'ssoos', reduce: 'sooso' });
const keyed = (play) => kd(play, OBJ, PAT);
const first = { dur: 3.0, stagger: 0.6, lift: 0.8 };
const step = (t) => ({ at: t, dur: 1.0, stagger: 0.2 });
const shotsOf = (beats) => beats.map((b, i) => (i ? step(b.at) : { at: b.at, ...first }));
const level = (dur) => [at(0, [0.0, 0.9, 10.2], [0.1, -0.3, 0]), at(dur, [0.3, 1.0, 9.9], [0.2, -0.3, 0])];
const sc = (o) => ({ ...o, shots: shotsOf(o.beats), camera: level(o.dur) });
const B = (t, say, concept) => (concept ? { at: t, say, concept } : { at: t, say });
const T5 = [0.4, 4.4, 8.4, 12.6, 16.8];
const F = V.fmt; const run = (l, a, b) => Math.min(1, Math.max(0, (l - a) / (b - a)));
const label = (id, s, x, y, o = {}) => txt(id, s, [x - 0.45, TOP + y, CK.Z + 0.45], { h: 0.15, align: 'left', ...o });
const CX = [-4.95, -2.65]; // the twin basins
const tag = (id, s, i, y, o = {}) => txt(id, s, [CX[i] - 0.5, TOP + y, LK.Z + 0.5], { h: 0.15, align: 'left', ...o });

// ---- fastest: one step, three leaks --------------------------------------------------------------------------------------------
const fastestSet = set('fs', (l) => {
  const u = 10 * run(l, 8.6, 15.8); const n = Math.min(10, Math.floor(u));
  return [
    floor('fs-floor'),
    ...V.FAST.flatMap((c, i) => [
      ...checked(`fs-c${i}`, CK.XS[i], Math.max(-3, Math.min(3, c.xs[n])), l),
      label(`fs-r${i}`, `rate ${c.r}`, CK.XS[i], CK.H + 0.5),
      label(`fs-f${i}`, `× (${c.f})`, CK.XS[i], CK.H + 0.27, { ink: 'gold' }),
    ]),
    ...hourglass('fs-hg', { foot: [-3.05, TOP, 0.95], height: 0.5, done: n >= 10 ? 1 : u - n }).pieces,
    txt('fs-n', `dt = ${V.FAST_DT}:  check ${n} of 10`, [-5.15, TOP + 2.3, CK.Z + 0.45], { h: 0.16, ink: 'gold', align: 'left' }),
    ...slate('fs-pf', l, T5, [[0, 'every mode must be stable'], [1, 'shunting rate A + I:'], [1, `I = 1, 10, 100 → ${V.RATES.join(', ')}`], [2, `dt 0.02: × ${V.FAST.map((c) => c.f).join(', ')}`], [3, `rate 101: Euler dt < ${V.FAST_LIM.eu}`], [3, `          RK4 dt < ${V.FAST_LIM.rk}`], [4, 'state the step with the film']], { h: 0.16 }),
  ];
}, (l) => [
  lab('bright', 'the brightest cell breaks first', [CK.XS[2], -1.25, 0.9], { tone: 'gold', size: 'xs', alpha: win(l, 9.0, 9.6, 12.2, 12.6) }),
]);

// ---- basin: the stiff pair under two steps ---------------------------------------------------------------------------------------
const pairRun = (dt, n) => V.O.euler((t, [x, y]) => [-x, -1000 * (y - x)], [1, 0], { dt, T: Math.round(n * dt * 1e7) / 1e7 }).map((s) => s.x);
const BAD = pairRun(0.0025, 24); const OK = pairRun(0.001, 24);
const basinSet = set('bs', (l) => {
  const n = Math.min(24, Math.floor(24 * run(l, 8.6, 15.6)));
  const [xb, yb] = BAD[n]; const [xo, yo] = OK[n]; const sy = (v) => Math.max(-0.5, Math.min(1.6, v));
  return [
    floor('bs-floor'),
    ...lockBasin('bs-a', CX[0], sy(yb), xb, l >= 4.4 ? 1 : 0.2, l),
    ...lockBasin('bs-b', CX[1], sy(yo), xo, l >= 4.4 ? 1 : 0.2, l),
    tag('bs-ta', 'Euler dt 0.0025', 0, 2.35), tag('bs-tb', 'Euler dt 0.001', 1, 2.35),
    tag('bs-ya', `y = ${Math.abs(yb) > 99 ? V.sci(yb, 1) : F(yb, 3)}`, 0, 2.1, { ink: 'gold' }), tag('bs-yb', `y = ${F(yo, 3)}`, 1, 2.1, { ink: 'gold' }),
    ...slate('bs-pf', l, T5, [[0, 'x′ = −x            rate 1'], [0, 'y′ = −1000 (y − x)  rate 1000'], [1, 'y catches x within 0.005'], [2, `dt 0.0025: y(1) = ${V.STIFF_SHOW.bad}`], [3, `dt 0.001: x ${V.STIFF_SHOW.ok.x}, y ${V.STIFF_SHOW.ok.y}`], [4, 'stability, not accuracy, sets dt']], { h: 0.16 }),
  ];
}, (l) => [
  lab('pad', 'the giant paddle: rate 1000', [CX[0] + 0.5, 0.75, 0.4], { tone: 'light', size: 'xs', alpha: win(l, 4.8, 5.4, 8.0, 8.4) }),
]);

// ---- implicit: the forward keeper and the balancing keeper ------------------------------------------------------------------------
const FW = V.fwdSteps(5); const BW = V.bwdSteps(5);
const implicitSet = set('im', (l) => {
  const n = Math.min(5, Math.floor(5 * run(l, 8.6, 15.4))); const gap = (g) => 0.45 + 0.35 * Math.max(-2, Math.min(2, g));
  return [
    floor('im-floor'),
    ...lockBasin('im-a', CX[0], gap(FW[n]), 0.45, 1, l),
    ...lockBasin('im-b', CX[1], gap(BW[n]), 0.45, 1, l),
    tag('im-ta', 'forward keeper', 0, 2.35), tag('im-tb', 'balancing keeper', 1, 2.35),
    tag('im-ga', `gap ${Math.abs(FW[n]) >= 100 ? F(FW[n], 0) : F(FW[n], 2)}`, 0, 2.1, { ink: 'gold' }), tag('im-gb', `gap ${BW[n] < 0.001 ? F(BW[n], 7) : F(BW[n], 4)}`, 1, 2.1, { ink: 'gold' }),
    txt('im-n', `step ${n} of 5`, [CX[0] - 0.5, TOP + 2.65, LK.Z + 0.5], { h: 0.15, align: 'left' }),
    ...slate('im-pf', l, T5, [[0, 'xₙ₊₁ = xₙ + dt f(xₙ₊₁)'], [1, 'xₙ₊₁ = xₙ − A dt xₙ₊₁'], [1, 'xₙ₊₁ = xₙ/(1 + A dt)'], [2, `forward: × ${V.IMPL.fwd};  ⁵: ${V.IMPL.fwd5}`], [3, `backward: × ${V.IMPL.bwd};  ⁵: ${V.IMPL.bwd5}`], [3, `truth: × ${V.IMPL.truth}`], [4, `A = dt = 1: ${V.IMPL.one}, truth ${V.IMPL.oneTrue}`]], { h: 0.16 }),
  ];
}, (l) => [
  lab('wild', 'the gap leaps across, ever wider', [CX[0], -0.2, 0.6], { tone: 'ember', size: 'xs', alpha: win(l, 9.0, 9.6, 12.2, 12.6) }),
  lab('calm', 'the balancing keeper: no swing', [CX[1], -0.2, 0.6], { tone: 'gold', size: 'xs', alpha: win(l, 13.0, 13.6, 16.4, 16.8) }),
]);

// ---- reduce: the basin replaced by its balance level ------------------------------------------------------------------------------
const reduceSet = set('rd', (l) => {
  const t = run(l, 4.6, 12.4); const x = Math.exp(-t);
  return [
    floor('rd-floor'),
    ...lockBasin('rd-a', CX[0], x, x, 1, l),
    ...lockBasin('rd-b', CX[1], x, x, 1, l),
    tag('rd-ta', 'full pair: y stepped', 0, 2.35), tag('rd-tb', 'reduced: y = x, set', 1, 2.35),
    tag('rd-t', `t = ${F(t, 2)}`, 0, 2.1, { ink: 'gold' }), tag('rd-x', `x = y = ${F(x, 4)}`, 1, 2.1, { ink: 'gold' }),
    ...slate('rd-pf', l, T5, [[0, 'fast y at balance:  y = x'], [1, 'step only x′ = −x:  dt < 2.785'], [2, `full y(1) = ${V.REDUCE.full}`], [2, `reduced    ${V.REDUCE.red}`], [3, `gap ${V.REDUCE.gap} ≈ x/1000`], [3, `rate 100: gap ${V.REDUCE.gap100}`], [4, 'lost: the fast transients']], { h: 0.16 }),
  ];
}, (l) => [
  lab('same', 'the two basins stand level', [-3.8, -0.15, 0.6], { tone: 'gold', size: 'xs', alpha: win(l, 9.0, 9.6, 12.2, 12.6) }),
]);

export const PLAY = Object.freeze(keyed({
  id: 'rf05d2',
  title: 'Stiffness and the fastest rate',
  scenes: [
    sc({ id: 'fastest', dur: 21, title: 'The fastest rate sets the step', model: 'our example: shunting cells, A = 1, inputs 1, 10, 100', beats: [
      B(0.4, 'A network\'s step must suit every cell: the fastest rate sets it.'),
      B(4.4, `Shunting cells with inputs 1, 10, 100 relax at rates ${V.RATES.join(', ')}.`),
      B(8.4, `One step, dt = 0.02: factors ${V.FAST.map((c) => c.f).join(', ')}. The bright cell explodes.`),
      B(12.6, `Rate 101 needs dt < ${V.FAST_LIM.eu} for Euler, ${V.FAST_LIM.rk} for RK4.`),
      B(16.8, 'A brighter pattern can break a step, so a film states its step.'),
    ] }),
    sc({ id: 'basin', dur: 21, title: 'A basin behind a giant paddle', model: 'our example: x′ = −x, y′ = −1000 (y − x)', beats: [
      B(0.4, 'Stiff: x′ = −x beside y′ = −1000 (y − x), rates far apart.', 'stiffness'),
      B(4.4, 'The basin y follows the river x almost at once, through a giant paddle.'),
      B(8.4, `Euler, dt = 0.0025: y swings wider, ${V.STIFF_SHOW.bad} by t = 1.`),
      B(12.6, `dt = 0.001 behaves: x = ${V.STIFF_SHOW.ok.x}, y = ${V.STIFF_SHOW.ok.y}.`),
      B(16.8, 'A thousand steps a unit, for a path a hundred would draw.'),
    ] }),
    sc({ id: 'implicit', dur: 21, title: 'The keeper who balances the end', model: 'our example: A = 1000, dt = 0.01', beats: [
      B(0.4, 'Backward Euler takes the slope at the end of the step.', 'implicit step'),
      B(4.4, 'Solve xₙ₊₁ = xₙ − A dt xₙ₊₁: xₙ₊₁ = xₙ/(1 + A dt).'),
      B(8.4, `A = 1000, dt = 0.01: forward multiplies by ${V.IMPL.fwd}; five steps, ${V.IMPL.fwd5}.`),
      B(12.6, `Backward: ${V.IMPL.bwd} a step, five steps ${V.IMPL.bwd5}. Truth per step: ${V.IMPL.truth}.`),
      B(16.8, `Stable is not accurate: A = 1, dt = 1 gives ${V.IMPL.one}, not ${V.IMPL.oneTrue}.`),
    ] }),
    sc({ id: 'reduce', dur: 21, title: 'The basin replaced by its level', model: 'our example: the same stiff pair', beats: [
      B(0.4, 'Or remove the fast part: set y at its balance level, y = x.', 'quasi-steady reduction'),
      B(4.4, 'Only x′ = −x is stepped, so the step is limited by rate 1.'),
      B(8.4, `At t = 1 the full pair has y = ${V.REDUCE.full}; the reduced, ${V.REDUCE.red}.`),
      B(12.6, `Gap ${V.REDUCE.gap}, about x/1000; at rate 100, ${V.REDUCE.gap100}.`),
      B(16.8, 'Lost: the fast transients. CMRB settles fast memory while slow learning moves.'),
    ] }),
  ],
}));

export const INDEX = indexOf(PLAY);
export const CREDIT = Object.freeze({
  text: 'Standard numerical analysis in our own words: the fastest rate and the stable step, stiffness, backward Euler and its unconditional stability on decay, and the quasi-steady reduction, worked from our own synthesis; on Wikipedia, Stiff equation, Euler method and Lock (water navigation) (CC BY-SA 4.0); OpenStax Calculus Volume 2, section 4.2 (CC BY-NC-SA 4.0)',
  href: 'https://en.wikipedia.org/wiki/Stiff_equation',
  note: 'No text or figure of Conscious Mind, Resonant Brain is reproduced. Every value is computed by the foundations cores ode.js and rf05-film.js; the stiff pair, the rates and steps are our examples, labelled on screen. The basins are drawn as canal-lock chambers: a stone chamber, a paddle raised by a rack and pinion turned with a windlass.',
});
export const CAST = Object.freeze([
  part('the fastest rate', 'cistern', 'glass', 'fastest',
    'three cisterns corrected with one step dt = 0.02 at their own rates 2, 11 and 101: factors 0.96, 0.78 and −1.02, so only the brightest swings past the rim', 'three open water columns on stone feet with brass rings at the mark, an hourglass',
    'rf05d2.fastest', 'A real worker would correct each cistern at its own pace; a network steps all its cells together.'),
  part('stiffness', 'sluice gate', 'iron', 'basin',
    'the giant iron paddle joins the basin y to the river x at rate 1000; the slow river falls at rate 1; Euler at dt = 0.0025 throws the basin\'s water past both walls, at 0.001 it follows', 'twin stone lock chambers with iron paddles on racks, windlasses on wooden frames, brass taps',
    'rf05d2.basin', 'A caption: the implicit step is stable but not automatically accurate; with large steps it still smears fast transients.'),
  part('the implicit step', 'canal', 'stone', 'implicit',
    'the forward keeper sets the gap by the flow at the start (× −9.00, five steps −59049); the balancing keeper solves for the level whose end flow balances (× 0.0909, five steps 0.0000062)', 'twin stone lock chambers, the gap from the river level shown in each',
    'rf05d2.basin', 'Real sluices have inertia and turbulence; the keeper\'s balance is an equation solved once per interval.'),
  part('quasi-steady reduction', 'canal', 'glass', 'reduce',
    'the reduced basin is simply set at the river\'s level y = x; the full pair stands 3.68 × 10⁻⁴ higher at t = 1, about x/1000', 'twin lock chambers standing level with their rivers',
    'rf05d2.reduce', 'The set level never shows the first moments in which the basin catches up; those transients are gone.'),
]);

export const SETS = Object.freeze(gateLabels({ fastest: fastestSet, basin: basinSet, implicit: implicitSet, reduce: reduceSet }, PLAY, OBJ, PAT));
export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });
