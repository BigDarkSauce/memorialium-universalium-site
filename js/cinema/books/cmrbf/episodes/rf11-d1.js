/**
 * Deep dive rf11d1 of the CMRB foundations (book cmrbf), "Rivals in a ring" (plan section 4, rf11 dive 1; coverage/s3.json
 * ch11.D.1 to D.3), branching from rf11's scene `metronome`. Three bonfires that steal each other's fuel: May and Leonard's
 * cyclic competition, its interior point and circulant eigenvalues (bonfires); the blaze passing round the ring with growing
 * gaps, and the rounding that would end it (passes); why it lies outside the ABC class, and what symmetric competition does
 * instead (abc). Every value is computed by rhythm.js and the cmrb core signal.js; the narration is ours.
 */
import { makeDive, indexOf, part } from '../../../dive-kit.js';
import { set, lab, win, floor, txt, TOP, ringOfFires, HEARTHS, board, BZ, FL, PL } from './rf11-kit.js';
import { slate, T5 } from './rf07-sets.js';
import { keyed as kd, gateLabels as gl } from './rf06-play.js';
import { fr } from './rf01-play.js';
import { clampT, beatOf, above } from './rf11-sets.js';
import * as V from './rf11-values.js';

export { PROOFS } from './rf11-rigor.js';
const F = V.fmt;

const at3 = (t, pos, look, span = 11.5) => ({ at: t, pos, look, span });
const DX = -0.25; // the ring of hearths stands a little left of rf09's place, clear of the board
const FIRES = fr([-3.45, -1.2, -0.3], 4.4); const TRI = fr([-0.6, -0.5, -0.1], 3.3);
export const OBJ = Object.freeze({ bonfires: { o: FIRES, p: TRI }, passes: { o: FIRES, p: TRI }, abc: { o: FIRES, p: TRI } });
export const PAT = Object.freeze({ bonfires: 'ossps', passes: 'opppo', abc: 'pspoo' });
const keyed = (play) => kd(play, OBJ, PAT);
const first = { dur: 3.0, stagger: 0.6, lift: 0.8 };
const step = (t) => ({ at: t, dur: 1.0, stagger: 0.2 });
const shotsOf = (beats) => beats.map((b, i) => (i ? step(b.at) : { at: b.at, ...first }));
const low = (dur) => [at3(0, [-0.6, 2.8, 9.8], [-0.3, -0.9, 0]), at3(dur, [-0.3, 2.9, 9.5], [-0.2, -0.9, 0])];
const sc = (o) => ({ ...o, shots: shotsOf(o.beats), camera: o.camera ?? low(o.dur) });
const B = (t, say, concept) => (concept ? { at: t, say, concept } : { at: t, say });
const M = V.ML;

export const PLAY = Object.freeze(keyed({
  id: 'rf11d1',
  title: 'Rivals in a ring',
  scenes: [
    sc({ id: 'bonfires', dur: 21, title: 'Three fires stealing fuel', model: 'our example: α = 0.8, β = 1.3', beats: [
      B(0.4, 'May-Leonard: xᵢ′ = xᵢ(1 − xᵢ − αxᵢ₊₁ − βxᵢ₊₂), round the ring.'),
      B(4.4, `All three rest together at c = 1/(1 + α + β) = ${M.c}.`),
      B(8.4, 'There the Jacobian is −c times the circulant with first row (1, α, β).'),
      B(12.6, `Eigenvalues ${M.lam} along (1, 1, 1) and ${M.pair} across it.`),
      B(16.8, 'Real part −c(1 − (α+β)/2) > 0 when α+β > 2: coexistence repels.'),
    ] }),
    sc({ id: 'passes', dur: 21, title: 'The blaze goes round', model: 'our example: start (0.5, 0.3, 0.2)', beats: [
      B(0.4, `Fire 3 invades fire 1 at rate 1−α = ${M.crit}; fire 2 cannot, ${M.lose}.`),
      B(4.4, 'Each lone fire is a saddle: 1 → 3 → 2 → 1, rock-paper-scissors.', 'heteroclinic cycle'),
      B(8.4, `Fire 1 blazes at t = ${V.PEAKS.join(', ')}.`),
      B(12.6, `Gaps ${V.GAPS.join(', ')}: the losers sink to ${V.tenTo(V.LOWS.at(-2))}, then ${V.tenTo(V.LOWS.at(-1))}.`),
      B(16.8, 'Rounding would finally leave one fire: that is the computer, not the model.'),
    ] }),
    sc({ id: 'abc', dur: 21, title: 'Why a memory must not cycle', model: 'our examples: α = β = 1.05; β = 1.0', beats: [
      B(0.4, 'ABC form: xᵢ′ = aᵢ[bᵢ(xᵢ) − c(x)], one signal shared by all.'),
      B(4.4, 'May-Leonard feels who: weight α from one rival, β from the other.'),
      B(8.4, `Symmetric, α = β: one fire wins at ${V.SYM.win} and stays.`),
      B(12.6, `β = 1.0, so α+β < 2: all three settle at ${V.CALM.end} = 1/2.8.`),
      B(16.8, 'A memory must hold its choice; cyclic hand-offs suit sequences instead.'),
    ] }),
  ],
}));

// ---- the sets ---------------------------------------------------------------------------------------------------------------
const TA = [-1.0, -0.85]; const TB = [1.0, -0.85]; const TC = [0, 0.95];
const triP = (x, h = 0.02) => { const s = x[0] + x[1] + x[2] || 1; const w = x.map((v) => v / s); const X = w[0] * TA[0] + w[1] * TB[0] + w[2] * TC[0]; const Y = w[0] * TA[1] + w[1] * TB[1] + w[2] * TC[1]; return [PL.cx + X, PL.oy + Y, BZ + h]; };
const triangle = (id) => [
  ...board(`${id}-bd`, PL.cx, PL.w, PL.h),
  { id: `${id}-edges`, float: FL, kind: 'tubes', material: 'chalk', channel: 1, straight: true, paths: [[triP([1, 0, 0]), triP([0, 1, 0]), triP([0, 0, 1]), triP([1, 0, 0])]], thick: 0.007, g: 40 },
  ...['1', '2', '3'].map((s, i) => { const c = triP([i === 0 ? 1 : 0, i === 1 ? 1 : 0, i === 2 ? 1 : 0]); return txt(`${id}-n${i}`, `fire ${s}`, [c[0] + (i === 0 ? 0.3 : i === 1 ? -0.62 : 0.12), c[1] + (i === 2 ? -0.05 : 0.1), BZ + 0.15], { h: 0.13, ink: 'chalk', align: 'left' }); }),
];
/** The fires' numbers, standing in front of their hearths. */
const numbers = (id) => HEARTHS.map(([x, z], i) => txt(`${id}-k${i}`, String(i + 1), [x + DX - 0.05, TOP + 0.3, z + 0.75], { h: 0.16, ink: 'gold', align: 'left' }));
const trail = (id, run, t, o = {}) => { const n = Math.max(2, Math.round(t / V.ML_DT)); const pts = []; for (let k = 0; k <= n; k += 2) pts.push(triP(V.runAt(run, k * V.ML_DT), 0.02)); return { id, float: FL, kind: 'tubes', material: o.material ?? 'brass', channel: 2, tint: o.tint, paths: [pts], thick: 0.01, g: 80 }; };
const fireLabel = (x, i) => txt(`fire${i}`, F(x, 2), [HEARTHS[i][0] - 0.2, TOP + 1.65, HEARTHS[i][1] + 0.3], { h: 0.15, ink: 'gold', align: 'left' });
void fireLabel;

const bonfiresSet = set('bf', (l) => {
  const b = beatOf(l, T5); const t = b < 4 ? 0 : clampT((l - 17.2) * 2.5, 0, 9);
  const c = V.R.mayLeonardEig(0.8, 1.3).interior;
  const xs = b < 4 ? [c, c, c] : V.mlAt(t);
  return [
    floor('bf-floor'), ...ringOfFires('bf-f', xs, { dx: DX }), ...triangle('bf-t'), ...numbers('bf-num'),
    { id: 'bf-mid', float: FL, kind: 'spheres', material: 'gold', channel: 3, points: [triP(xs, 0.04)], radius: 0.04, g: 14 },
    ...(b >= 4 ? [trail('bf-tr', V.MLRUN, t)] : []),
    above('bf-r0', `fires ${xs.map((v) => F(v, 3)).join(', ')}`, 0, { x: -5.45, y: TOP + 2.35 }),
    above('bf-r1', b >= 4 ? `t = ${F(t, 1)}` : `c = ${M.c}`, 1, { x: -5.45, y: TOP + 2.35 }),
    ...slate('bf-pf', l, T5, [[0, 'xᵢ′ = xᵢ(1 − xᵢ − αxᵢ₊₁ − βxᵢ₊₂)'], [1, '1 − c − αc − βc = 0'], [1, `c = 1/3.1 = ${M.c}`], [2, '∂xᵢ′/∂xⱼ = −c · coefficient'], [2, 'J = −c · circ(1, α, β)'], [3, 'eigen: 1 + αw + βw², w³ = 1'], [3, `${M.lam};  ${M.pair}`], [4, 'Re = −c(1 − (α + β)/2)']], { h: 0.14 }),
  ];
}, (l) => [
  lab('wind', 'each fire draws the wind its neighbour needs', [-3.45, TOP + 1.95, -0.4], { tone: 'gold', size: 'xs', alpha: win(l, 1.2, 1.8, 3.8, 4.2) }),
]);

/** Film time to model time in the passes scene: slow at first, then fast, so the four blazes and their gaps fit. */
const passT = (l) => { const u = clampT((l - 8.6) / 11.4, 0, 1); return l < 8.6 ? clampT((l - 0.6) * 0.6, 0, 4.8) : 4.8 + (262 - 4.8) * u ** 1.6; };
const passesSet = set('ps', (l) => {
  const b = beatOf(l, T5); const t = passT(l); const xs = V.mlAt(t);
  const seen = V.MLRUN.peaks.filter((p) => p <= t + 1e-6);
  return [
    floor('ps-floor'), ...ringOfFires('ps-f', xs, { dx: DX }), ...triangle('ps-t'), ...numbers('ps-num'),
    trail('ps-tr', V.MLRUN, Math.min(t, 262)),
    { id: 'ps-now', float: FL, kind: 'spheres', material: 'gold', channel: 3, points: [triP(xs, 0.04)], radius: 0.04, g: 14 },
    above('ps-r0', `t = ${F(t, 1)}`, 0, { x: -5.45, y: TOP + 2.35 }),
    above('ps-r1', seen.length ? `fire 1 blazed at ${F(seen.at(-1), 1)}` : 'fire 1 leads', 1, { x: -5.45, y: TOP + 2.35 }),
    ...slate('ps-pf', l, T5, [[0, `near (1, 0, 0): 1 − α = ${M.crit} > 0`], [0, `and 1 − β = ${M.lose} < 0`], [1, 'saddles 1 → 3 → 2 → 1'], [2, `peaks ${V.PEAKS.join(', ')}`], [3, `gaps ${V.GAPS.join(', ')}`], [3, `lows ${V.LOWS.slice(2).map(V.tenTo).join(', ')}`], [4, 'xᵢ = 0 exactly: xᵢ′ = 0 for ever']], { h: 0.14 }),
  ];
}, (l) => [
  lab('round', 'after many passes rounding stops the cycle at one fire: the computer, not the model', [-3.45, TOP + 1.58, -0.4], { tone: 'gold', size: 'xs', alpha: win(l, 17.4, 18.0, 20.2, 20.6) }),
]);

const abcSet = set('ab', (l) => {
  const b = beatOf(l, T5); const run = b === 3 ? V.CALM_RUN : b >= 2 ? V.SYM_RUN : null;
  const t = clampT((l - T5[b] - 0.6) * 3.5, 0, 59); const xs = run ? V.runAt(run, t) : V.mlAt(4.0);
  return [
    floor('ab-floor'), ...ringOfFires('ab-f', xs, { dx: DX }), ...triangle('ab-t'), ...numbers('ab-num'),
    ...(run ? [trail('ab-tr', run, t, b === 3 ? { material: 'thread', tint: '#e0b04a' } : {})] : []),
    { id: 'ab-now', float: FL, kind: 'spheres', material: 'gold', channel: 3, points: [triP(xs, 0.04)], radius: 0.04, g: 14 },
    above('ab-r0', b <= 1 ? 'row 1: (1, α, β)' : b === 2 ? 'α = β = 1.05' : 'α = 0.8,  β = 1.0', 0, { x: -5.45, y: TOP + 2.35 }),
    above('ab-r1', `fires ${xs.map((v) => F(v, 3)).join(', ')}`, 1, { x: -5.45, y: TOP + 2.35 }),
    ...slate('ab-pf', l, T5, [[0, 'xᵢ′ = aᵢ(x)[bᵢ(xᵢ) − c(x)]'], [1, 'c₁₂ = α ≠ β = c₂₁'], [1, 'not symmetric: no energy'], [2, `α = β: winner ${V.SYM.win}`], [2, `losers ${V.SYM.lose}: it stays`], [3, `β = 1.0: ${V.CALM.end} = 1/2.8`], [4, 'memory: symmetric, settles'], [4, 'sequences: cyclic, by design']], { h: 0.14 }),
  ];
}, (l) => [
  lab('who', 'each fire feels which rival, not just the total', [-3.45, TOP + 1.95, -0.4], { tone: 'gold', size: 'xs', alpha: win(l, 5.2, 5.8, 8.0, 8.4) }),
]);

export const INDEX = indexOf(PLAY);
export const CREDIT = Object.freeze({
  text: 'Standard mathematics in our own words: May and Leonard\'s cyclic competition, its interior point and circulant eigenvalues, the heteroclinic cycle with lengthening dwells, the limits of floating point, and why symmetric (Cohen-Grossberg) competition settles, worked from our own synthesis; on Wikipedia (CC BY-SA 4.0), Heteroclinic cycle (May and Leonard\'s 1975 analysis described there)',
  href: 'https://en.wikipedia.org/wiki/Heteroclinic_cycle',
  note: 'No text or figure of Conscious Mind, Resonant Brain is reproduced. Every level, time and eigenvalue is computed by the foundations core rhythm.js and the cmrb core signal.js (May-Leonard, RK4 at step 0.01); α = 0.8, β = 1.3 (and 1.05, 1.0) are examples, labelled on screen. Each fire stands as tall as its computed level; fire spreads by heat and air, not by fixed rates.',
});
export const CAST = Object.freeze([
  part('a heteroclinic cycle', 'bonfire', 'fire', 'passes',
    'three fires on stone hearths each as tall as its computed May-Leonard level, the blaze passing round the ring at t = 3.8, 53.9, 120.5, 250.8 with growing gaps', 'three stone hearths with logs, fire and ash, the triangle board with a brass trail',
    'rf11d1.bonfires', 'Fire spreads by heat and air, not by fixed rates α and β; and the capture by one fire after many passes belongs to the computer\'s rounding, said on screen.'),
  part('the interior point', 'ember', 'ash', 'bonfires',
    'three equal fires at the computed level 0.3226 that a small push sends spiralling outward, as the complex pair 0.0161 ± 0.1397i says', 'the three hearths at equal height and the gold bead at the triangle\'s centre',
    'rf11d1.bonfires', 'Three real fires of equal height would simply burn on side by side; the model\'s equal state repels only because each fire is weighted against its rivals.'),
  part('the three fires\' shares', 'bonfire', 'chalk', 'passes',
    'a gold bead in a chalk triangle whose corners are the lone fires, placed by the computed shares, and a brass trail of where it has been: it hugs the edges, corner to corner', 'the upright board with a chalk triangle, a brass trail and a gold bead',
    'rf11d1.bonfires', 'The triangle shows shares, not sizes: the total is pulled to its own level separately, along the direction (1, 1, 1).'),
  part('symmetric competition settles', 'bonfire', 'wood', 'abc',
    'with α = β = 1.05 one fire rises to the computed 1.000 and the others go out for good; with β = 1.0 all three settle at 0.357', 'the three hearths and the triangle board',
    'rf11d1.bonfires', 'A real fire that wins would burn out its fuel; the model\'s winner holds its level for ever, as a stored choice should.'),
]);

export const SETS = Object.freeze(gl({ bonfires: bonfiresSet, passes: passesSet, abc: abcSet }, PLAY, OBJ, PAT));
export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });
