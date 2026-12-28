/**
 * Deep dive rf10d1 of the CMRB foundations (book cmrbf), "Bottlenecks and early warning" (plan section 4, rf10 dive 1;
 * coverage/s3.json ch10.D.1 to D.3), branching from rf10's scene `dunes`. Hourglasses whose necks a brass clamp squeezes: the
 * passage time through the ghost of a fold, derived and computed (hourglass); recovery slowing before the fold, measured from
 * nudges and from a noisy run (warning); and how a simulated diagram misplaces a jump and misses unstable branches (grid).
 * Every value is computed by bifurcation.js, ode.js and a seeded noisy run; the narration is ours, from the station's synthesis.
 */
import { makeDive, indexOf, part } from '../../../dive-kit.js';
import { set, lab, win, floor, txt, TOP, hourglass, respBoard, respCurve, hP, board, BZ, FL, DG, TR, range } from './rf10-kit.js';
import { slate, T4, T5 } from './rf07-sets.js';
import { keyed as kd, gateLabels as gl } from './rf06-play.js';
import { fr } from './rf01-play.js';
import { clampT, beatOf, troughAt, above } from './rf10-sets.js';
import { phi } from './rf10-values.js';
import * as V from './rf10-values2.js';

export { PROOFS } from './rf10-rigor.js';
const F = V.fmt;

// ---- the screenplay ---------------------------------------------------------------------------------------------------------
const at3 = (t, pos, look, span = 11.5) => ({ at: t, pos, look, span });
const GLASSF = fr([-3.4, -1.0, 0.35], 4.4); const TRF = fr([-3.45, -1.4, 0.45], 4.4); const BDF = fr([-0.6, -0.45, -0.1], 3.3);
export const OBJ = Object.freeze({ hourglass: { o: GLASSF }, warning: { o: TRF, p: BDF }, grid: { p: BDF } });
export const PAT = Object.freeze({ hourglass: 'ossoo', warning: 'ooopp', grid: 'pppp' });
const keyed = (play) => kd(play, OBJ, PAT);
const first = { dur: 3.0, stagger: 0.6, lift: 0.8 };
const step = (t) => ({ at: t, dur: 1.0, stagger: 0.2 });
const shotsOf = (beats) => beats.map((b, i) => (i ? step(b.at) : { at: b.at, ...first }));
const level = (dur) => [at3(0, [0.0, 1.0, 10.2], [0.1, -0.4, 0]), at3(dur, [0.3, 1.1, 9.9], [0.2, -0.4, 0])];
const low = (dur) => [at3(0, [-0.6, 2.6, 9.8], [-0.3, -0.8, 0]), at3(dur, [-0.3, 2.7, 9.5], [-0.2, -0.8, 0])];
const sc = (o) => ({ ...o, shots: shotsOf(o.beats), camera: o.camera ?? (o.floor ? low(o.dur) : level(o.dur)) });
const B = (t, say, concept) => (concept ? { at: t, say, concept } : { at: t, say });

export const PLAY = Object.freeze(keyed({
  id: 'rf10d1',
  title: 'Bottlenecks and early warning',
  scenes: [
    sc({ id: 'hourglass', dur: 21, title: 'Necks squeezed nearly shut', model: 'our example: x′ = r + x², from −10 to 10', beats: [
      B(0.4, 'Just past a fold: no rest, yet the speed is least at 0.', 'ghost of a fold'),
      B(4.4, 'Separate: dt = dx/(r + x²); its integral is (1/√r) arctan(x/√r).'),
      B(8.4, 'From −10 to 10: T = (2/√r) arctan(10/√r), which tends to π/√r.'),
      B(12.6, `r = 0.01, 0.04, 0.16: ${V.PASS.exact.join(', ')}. Quadruple r, half the time.`, 'passage time'),
      B(16.8, 'Turn r below 0: the ghost becomes two real rests, pebbles in the neck.'),
    ] }),
    sc({ id: 'warning', dur: 21, floor: true, title: 'Slow recovery before the fold', model: 'our example: noise of strength 0.003', beats: [
      B(0.4, 'Before the fold, r < 0: the hollow at −√(−r) has slope −2√(−r).'),
      B(4.4, `Time constant 1/(2√(−r)): ${V.RET.a} at r = −1, ${V.RET.b} at r = −0.01.`),
      B(8.4, `At r = −0.01 a nudge halves in ${V.RET.half}: the hollow is nearly flat.`),
      B(12.6, `Kicked by small noise: variance ${V.NOISE.varA} against ${V.NOISE.varB} (× 10⁻⁶).`),
      B(16.8, `Lag-one autocorrelation ${V.NOISE.acA} against ${V.NOISE.acB}: warnings, though false alarms happen.`, 'early warning'),
    ] }),
    sc({ id: 'grid', dur: 17, title: 'A diagram drawn point by point', model: 'our model: the lamp, w = 6', beats: [
      B(0.4, 'A simulated diagram is many runs\' ends: each must outlast the slowest time.'),
      B(4.4, `The 0.05 grid jumps at ${V.GRID.coarse}: the first value past the fold at ${V.GRID.fold}.`),
      B(8.4, `A 0.005 grid jumps at ${V.GRID.fine}, not ${V.GRID.firstPast}: settling was too short.`),
      B(12.6, 'Runs flee unstable rests: solve f = 0 instead, then read the slope.'),
    ] }),
  ],
}));

// ---- the sets ---------------------------------------------------------------------------------------------------------------
const GX = [-4.6, -3.4, -2.2]; const GH = 1.3;
/** A brass clamp squeezing the neck of the hourglass at x: two jaws on a post, the gap between them ∝ √r (shut: 0). */
const clamp = (id, x, gap) => { const y = TOP + GH * 0.5; const z = 0.35; const g = Math.max(0.025, gap); return [
  { id: `${id}-post`, kind: 'bar', material: 'brass', channel: 1, a: [x + 0.42, TOP + 0.02, z], b: [x + 0.42, y + 0.02, z], thick: 0.03, g: 12 },
  { id: `${id}-jawL`, kind: 'bar', material: 'brass', channel: 1, a: [x + 0.42, y, z - 0.05], b: [x + g + 0.01, y, z - 0.05], thick: 0.022, g: 10, float: 'a jaw held on its post' },
  { id: `${id}-jawR`, kind: 'bar', material: 'brass', channel: 1, a: [x + 0.42, y, z + 0.05], b: [x + g + 0.01, y, z + 0.05], thick: 0.022, g: 10, float: 'a jaw held on its post' },
]; };
const crawlAt = (k, t) => { const R = V.CRAWL[k]; const i = clampT(t / V.CRAWL_DT, 0, R.length - 1); const a = Math.floor(i); const b = Math.min(R.length - 1, a + 1); const x = R[a].x[0] + (R[b].x[0] - R[a].x[0]) * (i - a); return x; };
const hourglassSet = set('hg', (l) => {
  const t = clampT((l - 4.6) * 2.0, 0, 32); const shut = l >= 16.8;
  return [
    floor('hg-floor'),
    ...GX.flatMap((x, k) => { const done = shut ? 0.5 : clampT((crawlAt(k, t) + 10) / 20, 0, 1); return [...hourglass(`hg-g${k}`, { foot: [x, TOP, 0.35], height: GH, done }).pieces, ...clamp(`hg-c${k}`, x, shut ? 0 : 0.05 + 0.25 * Math.sqrt(V.RS[k]))]; }),
    ...(shut ? [{ id: 'hg-pebbles', float: 'two pebbles wedged in the neck', kind: 'spheres', material: 'stone', channel: 2, points: [[GX[1] - 0.025, TOP + GH * 0.5 + 0.02, 0.35], [GX[1] + 0.025, TOP + GH * 0.5 - 0.02, 0.35]], radius: 0.022, g: 20 }] : []),
    ...GX.map((x, k) => txt(`hg-t${k}`, `r ${F(V.RS[k], 2)}: ${F(Math.min(t, V.PASSN[k]), 1)}`, [x - 0.36, TOP + GH + 0.25, 0.35], { h: 0.14, ink: t >= V.PASSN[k] ? 'gold' : 'chalk', align: 'left' })),
    ...slate('hg-pf', l, T5, [[0, 'x′ = r + x²,  r > 0:  speed ≥ r'], [1, 'dt = dx/(r + x²)'], [1, '∫ dx/(r + x²) = (1/√r) arctan(x/√r)'], [2, 'T = (2/√r) arctan(10/√r)'], [2, 'arctan → π/2:  T → π/√r'], [3, `exact ${V.PASS.exact.join(', ')}`], [3, `π/√r ${V.PASS.pi.join(', ')}: 0.2 high`], [4, 'r < 0:  rests at ±√(−r)']], { h: 0.15 }),
  ];
}, (l) => [
  lab('sand', 'real sand runs at a steady rate whatever its depth; the equation stalls in the neck', [GX[1], TOP + 0.2, 1.0], { tone: 'gold', size: 'xs', alpha: win(l, 9.0, 9.6, 12.0, 12.4) }),
  lab('pebbles', 'the neck is not shut: the state rests at a new point', [GX[1], TOP + GH + 0.55, 0.35], { tone: 'gold', size: 'xs', alpha: win(l, 17.6, 18.2, 20.2, 20.6) }),
]);

const CH = { ox: -1.75, oy: TOP + 0.5, sx: 0.0075, sy: 30 };
const chart = (id, run, tint, dy = 0) => ({ id, float: FL, kind: 'tubes', material: 'thread', channel: 3, tint, paths: [run.map((u, k) => [CH.ox + CH.sx * k, CH.oy + 0.9 + dy + CH.sy * u, BZ + 0.02])], thick: 0.007, g: 60 });
const warningSet = set('wn', (l) => {
  const b = beatOf(l, T5); const r = b === 0 ? -1 : b === 1 ? (l < 6.6 ? -1 : -0.01) : -0.01; const k = r === -1 ? 0 : 1;
  const tm = clampT((l - (b === 1 ? (r === -1 ? 4.7 : 6.9) : 8.7)) * 1.6, 0, 16); const R = V.RETURN[k]; const u = R[Math.min(R.length - 1, Math.round(tm / 0.1))].u;
  const x = -Math.sqrt(-r) + (b === 0 ? 0 : u);
  return [
    floor('wn-floor'), ...troughAt('wn', 'saddle-node', r, x),
    ...board('wn-bd', DG.cx, DG.w, 2.55),
    ...(b >= 3 ? [chart('wn-a', V.NOISE_RUNS.a, '#d8d2c4', -0.45), chart('wn-b', V.NOISE_RUNS.b, '#e0b04a', 0.2),
      { id: 'wn-axis', float: FL, kind: 'tubes', material: 'chalk', channel: 1, straight: true, paths: [[[CH.ox, CH.oy + 0.45, BZ + 0.01], [CH.ox + 2.3, CH.oy + 0.45, BZ + 0.01]], [[CH.ox, CH.oy + 1.1, BZ + 0.01], [CH.ox + 2.3, CH.oy + 1.1, BZ + 0.01]]], thick: 0.006, g: 20 },
      txt('wn-la', `r = −1:  var ${V.NOISE.varA}, ac ${V.NOISE.acA}`, [CH.ox, CH.oy + 1.85, BZ + 0.15], { h: 0.13, ink: 'chalk', align: 'left' }),
      txt('wn-lb', `r = −0.01:  var ${V.NOISE.varB}, ac ${V.NOISE.acB}`, [CH.ox, CH.oy + 1.65, BZ + 0.15], { h: 0.13, ink: 'gold', align: 'left' })] : []),
    above('wn-r0', `r = ${F(r, 2)}`, 0), above('wn-r1', b === 0 ? 'the hollow\'s slope sets the pull' : `u = ${F(u, 3)},  t = ${F(tm, 1)}`, 1),
    ...slate('wn-pf', l, T5, [[0, 'x* = −√(−r),  f′(x*) = −2√(−r)'], [1, `τ = 1/(2√(−r)):  ${V.RET.a},  ${V.RET.b}`], [2, `half-time ln 2 · τ = ${V.RET.half}`], [3, 'variance ∝ 1/(rate)'], [4, 'lag-one correlation → 1'], [4, 'sample faster than the slowest time']], { h: 0.15 }),
  ];
}, (l) => [
  lab('flat', 'nearly flat: the pull back is weak', [TR.cx - 0.3, TOP + 0.75, TR.z], { tone: 'gold', size: 'xs', alpha: win(l, 9.0, 9.6, 12.0, 12.4) }),
]);

const gridSet = set('gd', (l) => {
  const b = beatOf(l, T4); const coarse = V.SWEEP.states.slice(0, 61).filter((q) => q.I >= 0.1 && q.I <= 0.7);
  const fine = V.FINE.states;
  return [
    floor('gd-floor'), ...respBoard('gd-b'), ...respCurve('gd-c', 6, phi, { alpha: b >= 3 ? 1 : 0.35 }),
    ...(b >= 1 ? [{ id: 'gd-coarse', float: 'beads held on the board\'s face', kind: 'spheres', material: 'brass', channel: 2, points: coarse.map((q) => hP(q.I, q.x, 0.04)), radius: 0.028, g: 40 }] : []),
    ...(b >= 2 ? [{ id: 'gd-fine', float: 'beads held on the board\'s face', kind: 'spheres', material: 'gold', channel: 3, points: fine.map((q) => hP(q.I, q.x, 0.05)), radius: 0.016, g: 40 }] : []),
    txt('gd-t0', b < 1 ? 'each bead: one run\'s end' : b < 2 ? `brass: step 0.05, jump at ${V.GRID.coarse}` : `gold: step 0.005, jump at ${V.GRID.fine}`, [DG.cx - 1.1, TOP + 2.45, BZ + 0.15], { h: 0.13, ink: 'gold', align: 'left' }),
    txt('gd-t1', `fold at ${V.GRID.fold}`, [DG.cx - 1.1, TOP + 2.25, BZ + 0.15], { h: 0.13, ink: 'chalk', align: 'left' }),
    ...slate('gd-pf', l, T4, [[0, 'run length ≫ slowest time'], [0, 'near a fold: 1/(2√|r|), π/√r'], [1, `grid 0.05: ${V.GRID.coarse} > ${V.GRID.fold}`], [2, `grid 0.005: ${V.GRID.fine}, past ${V.GRID.firstPast}`], [3, 'solve f = 0 (bisect, or I = Φ(x))'], [3, 'stability from the slope']], { h: 0.15 }),
  ];
}, (l) => [
  lab('dash', 'no run ends on the dashed middle: solved, not simulated', [DG.cx, TOP + 0.1, 0.1], { tone: 'gold', size: 'xs', alpha: win(l, 13.2, 13.8, 15.6, 16.0) }),
]);
void range;

export const INDEX = indexOf(PLAY);
export const CREDIT = Object.freeze({
  text: 'Standard mathematics in our own words: the passage time through the ghost of a saddle-node, critical slowing before a fold and its statistical warnings, and the numerics of simulated bifurcation diagrams, worked from our own synthesis; V. Dakos and colleagues, Methods for detecting early warnings of critical transitions in time series (PLoS ONE 2012, open): lag-one autocorrelation, return rate and variance, with their caveats; on Wikipedia (CC BY-SA 4.0), Hourglass (sand flows at a rate independent of its depth)',
  href: 'https://journals.plos.org/plosone/article?id=10.1371/journal.pone.0041010',
  note: 'No text or figure of Conscious Mind, Resonant Brain is reproduced. Every time, rate, variance and correlation is computed by the foundations cores bifurcation.js and ode.js and a seeded noisy run (strength 0.003, our example, labelled on screen); the sand in each glass shows how far the computed state has gone from −10 to 10, not how real sand runs.',
});
export const CAST = Object.freeze([
  part('a bottleneck', 'hourglass', 'glass', 'hourglass',
    'three hourglasses whose necks a brass clamp squeezes to a gap growing with √r; the sand shows how far the computed RK4 state of x′ = r + x² has gone from −10 to 10, lingering at half while the state crawls through the ghost: 31.22, 15.51, 7.65 time units', 'three hourglasses on the floor, three brass clamps, two stone pebbles',
    'rf10d1.hourglass', 'A neck shut completely stops the sand forever, while the equation with r < 0 holds the state at a new fixed point: shown as two pebbles appearing in the neck.'),
  part('critical slowing', 'marble', 'glass', 'warning',
    'the marble nudged in a hollow returns by the computed RK4 run: briskly at r = −1, sluggishly at r = −0.01, where the noisy run\'s variance is ten times larger and its lag-one correlation 0.82', 'the sand trough, the marble, the board with two threads of noisy deviations',
    'rf10d1.hourglass', 'A marble on sand feels friction that varies with the grains, while the model\'s pull back is exactly −2√(−r) u; the honey keeps it first order.'),
  part('unstable branches drawn dashed', 'chalk', 'chalk', 'grid',
    'brass beads where the coarse sweep\'s runs ended, gold beads for the fine sweep, and chalk dashes on the middle branch no run ever ends on, drawn by solving I = Φ(x)', 'the upright board with brass and gold beads, brass wire and chalk dashes',
    'rf10.switch', 'Chalk dashes look like a broken line, while the middle branch is as continuous as the others: dashed only means no run can stay there.'),
  part('the stable branches', 'wire', 'brass', 'grid',
    'brass wire bent along the lamp\'s stable rests I = Φ(x) at w = 6, against which the runs\' ends are judged', 'the brass wire on the upright board',
    'rf10.switch', 'The wire is drawn whole, while a sweep only ever visits the points of its grid; between them the wire is solved, not simulated.'),
]);

export const SETS = Object.freeze(gl({ hourglass: hourglassSet, warning: warningSet, grid: gridSet }, PLAY, OBJ, PAT));
export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });
