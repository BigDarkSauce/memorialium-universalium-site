/**
 * Deep dive rf10d2 of the CMRB foundations (book cmrbf), "Thresholds in the brain models" (plan section 4, rf10 dive 2;
 * coverage/s3.json ch10.E.1 to E.3), branching from rf10's scene `switch`. Mercury jars with a chalk line drawn on the glass:
 * the quenching threshold derived from the recurrent shunting network (jars); stored levels, thresholds and the fold in K where
 * storage is lost (storage); two sand heaps whose summit glides or leaps (heaps); what thresholds buy and risk (uses). Every
 * value is computed by the cmrb cores signal.js and gwave.js; the narration is ours, from the station's synthesis.
 */
import { makeDive, indexOf, part } from '../../../dive-kit.js';
import { set, lab, win, floor, txt, TOP, lineJar, snapSwitch, lamp, cord, SW, range } from './rf10-kit.js';
import { dune } from './rf01-kit.js';
import { slate, T4, T5 } from './rf07-sets.js';
import { keyed as kd, gateLabels as gl } from './rf06-play.js';
import { fr } from './rf01-play.js';
import { clampT, beatOf } from './rf10-sets.js';
import { recurrent, sigmoid, REST0X } from './rf10-values.js';
import * as V from './rf10-values2.js';

export { PROOFS } from './rf10-rigor.js';
const F = V.fmt;

// ---- the screenplay ---------------------------------------------------------------------------------------------------------
const at3 = (t, pos, look, span = 11.5) => ({ at: t, pos, look, span });
const JARF = fr([-3.55, -1.15, 0.35], 4.0); const ONEF = fr([-3.6, -1.15, 0.35], 3.4); const HEAPF = fr([-3.0, -1.35, 0.35], 4.6); const USEF = fr([-3.5, -1.2, 0.35], 4.4);
export const OBJ = Object.freeze({ jars: { o: JARF }, storage: { o: ONEF }, heaps: { o: HEAPF }, uses: { o: USEF } });
export const PAT = Object.freeze({ jars: 'osssso', storage: 'osooo', heaps: 'osooo', uses: 'oooo' });
const keyed = (play) => kd(play, OBJ, PAT);
const first = { dur: 3.0, stagger: 0.6, lift: 0.8 };
const step = (t) => ({ at: t, dur: 1.0, stagger: 0.2 });
const shotsOf = (beats) => beats.map((b, i) => (i ? step(b.at) : { at: b.at, ...first }));
const level = (dur) => [at3(0, [0.0, 1.0, 10.2], [0.1, -0.4, 0]), at3(dur, [0.3, 1.1, 9.9], [0.2, -0.4, 0])];
const sc = (o) => ({ ...o, shots: shotsOf(o.beats), camera: o.camera ?? level(o.dur) });
const B = (t, say, concept) => (concept ? { at: t, say, concept } : { at: t, say });
const T6 = [...T5, 20.8];

export const PLAY = Object.freeze(keyed({
  id: 'rf10d2',
  title: 'Thresholds in the brain models',
  scenes: [
    sc({ id: 'jars', dur: 25, title: 'Mercury jars and a chalk line', model: 'our example: A = 0.1, B = 1, K = 0.2', beats: [
      B(0.4, 'Recurrent shunting: xᵢ′ = −Axᵢ + (B − xᵢ)f(xᵢ) − xᵢ Σₖ≠ᵢ f(xₖ).', 'recurrent shunting network'),
      B(4.4, 'Say m survivors share one level x; the rest sit at 0, silent.'),
      B(8.4, 'At rest, each survivor\'s drive balances its decay and its neighbours.'),
      B(12.6, 'Put f = x²/(K² + x²); divide by x, multiply by K² + x².'),
      B(16.8, 'So (A + m)x² − Bx + AK² = 0: a quadratic.'),
      B(20.8, 'Larger root: the stored level. Smaller: the quenching threshold of m equal cells.', 'quenching threshold'),
    ] }),
    sc({ id: 'storage', dur: 21, title: 'The line climbs, the level sinks', model: 'our example: A = 0.1, B = 1', beats: [
      B(0.4, `K = 0.2: stored ${V.STORE.stored.join(', ')} for m = 1 to 4.`),
      B(4.4, `Thresholds ${V.STORE.thr.join(', ')}: equal entries below them are erased.`),
      B(8.4, 'Raise K: the chalk line climbs and the level sinks toward it.'),
      B(12.6, `They meet at K = ${V.KC.join(', ')}: a saddle-node in K.`, 'storage lost in a fold'),
      B(16.8, `At K = 0.5, three equal at ${V.SEVEN_D.stored} split apart: rate ${V.SEVEN_D.eig}.`),
    ] }),
    sc({ id: 'heaps', dur: 21, title: 'Two heaps and a summit', model: 'our example: heaps of width K = 1', beats: [
      B(0.4, 'Two flashes, at 0 and L, spread as heaps; G is their sum.'),
      B(4.4, 'The summit solves h(w) = ln(ratio); h\'s least slope is 4/L − L/K².'),
      B(8.4, `K = 1: slope ${V.HEAP.glide} at L = 1.5, glides; ${V.HEAP.leap} at 2.5.`, 'the summit\'s leap'),
      B(12.6, `At L = 2.5 two summits tie at ratio ${V.LEAP.ratio}: the top leaps.`),
      B(16.8, 'Two folds in the ratio: hysteresis, if the eye keeps the summit it has.'),
    ] }),
    sc({ id: 'uses', dur: 17, title: 'What thresholds buy and risk', beats: [
      B(0.4, 'A threshold drops noise below it, and any weak real feature too.'),
      B(4.4, 'In a dipole, arousal sets where signals meet a threshold: an inverted U.'),
      B(8.4, 'Rivalry: a bistable pair plus slow fatigue walks the winner to its fold.'),
      B(12.6, 'Attention adds input or gain: it moves the fold relative to the input.'),
    ] }),
  ],
}));

// ---- the sets ---------------------------------------------------------------------------------------------------------------
const JX = [-4.7, -4.0, -3.3, -2.6];
const FOUR = recurrent([0.5, 0.3, 0.003, 0.002], sigmoid(0.2), { A: 0.1, B: 1, dt: 0.01, T: 60, sampleDt: 0.25 });
const fourAt = (t) => { const k = clampT(Math.round(t / 0.25), 0, FOUR.times.length - 1); return Array.from(FOUR.frames.slice(k * 4, k * 4 + 4)); };
const thr2 = V.levelsAtK(0.2, 2).threshold;
const above = (id, s, k = 0, o = {}) => txt(id, s, [o.x ?? -5.0, (o.y ?? TOP + 1.75) - 0.26 * k, 0.35], { h: 0.15, ink: k ? 'chalk' : 'gold', align: 'left' });
const jarsSet = set('jr', (l) => {
  const tm = clampT((l - 0.8) * 2.2, 0, 60); const xs = fourAt(tm); const lined = l >= 20.8;
  return [
    floor('jr-floor'), ...JX.flatMap((x, i) => lineJar(`jr-jar${i}`, x, 0.35, xs[i], lined ? thr2 : null, { H: 1.2, r: 0.24 })),
    above('jr-r0', `levels ${xs.map((v) => F(v, 3)).join(', ')}`, 0),
    above('jr-r1', lined ? `two survivors: ${F(xs[0], 3)}; line ${F(thr2, 4)}` : `t = ${F(tm, 1)}`, 1),
    ...slate('jr-pf', l, T6, [[0, 'xᵢ′ = −Axᵢ + (B − xᵢ)f(xᵢ)'], [0, '        − xᵢ Σₖ≠ᵢ f(xₖ)'], [1, 'm at level x, the rest at 0, f(0) = 0'], [2, '0 = −Ax + f(x)(B − x) − x(m − 1)f(x)'], [2, '  = −Ax + f(x)(B − mx)'], [3, 'Ax = x²(B − mx)/(K² + x²)'], [4, 'A(K² + x²) = x(B − mx)'], [4, '(A + m)x² − Bx + AK² = 0'], [5, 'x = [B ± √(B² − 4(A + m)AK²)] / 2(A + m)']], { h: 0.14 }),
  ];
}, (l) => [
  lab('drain', 'below the line: drained to zero', [JX[2] + 0.35, TOP + 0.45, 0.35], { tone: 'gold', size: 'xs', alpha: win(l, 5.0, 5.6, 7.8, 8.2) }),
  lab('chalk', 'the line is chalk on the glass, not a property of mercury', [JX[1] + 0.35, TOP + 1.15, 0.35], { tone: 'gold', size: 'xs', alpha: win(l, 21.4, 22.0, 24.2, 24.6) }),
]);

const KS = [0.2, 0.2, 0.9, 1.4, 0.5];
const storageSet = set('sg', (l) => {
  const b = beatOf(l, T5); const K = KS[b];
  if (b === 4) { const e = V.equalEig(3, 0.5); return [floor('sg-floor'), ...[-4.3, -3.6, -2.9].flatMap((x, i) => lineJar(`sg-jar${i}`, x, 0.35, e.stored, e.threshold, { H: 1.2, r: 0.24 })), above('sg-r0', `K = 0.5: three at ${V.SEVEN_D.stored}`, 0), above('sg-r1', `unequal push grows at ${V.SEVEN_D.eig}`, 1), ...slate('sg-pf', l, T5, sgRows, { h: 0.15 })]; }
  const s = V.levelsAtK(K, 1);
  return [
    floor('sg-floor'), ...lineJar('sg-jar', -3.6, 0.35, s.stored, s.threshold, { H: 1.2, r: 0.28 }),
    above('sg-r0', `K = ${F(K, 1)},  m = 1`, 0), above('sg-r1', `stored ${F(s.stored, 3)},  line ${F(s.threshold, 4)}`, 1),
    ...slate('sg-pf', l, T5, sgRows, { h: 0.15 }),
  ];
}, (l) => [
  lab('meet', `they meet at ${V.MEET}, then both vanish`, [-3.6, TOP + 0.05, 1.1], { tone: 'gold', size: 'xs', alpha: win(l, 13.2, 13.8, 16.0, 16.4) }),
]);
const sgRows = [[0, `stored: ${V.STORE.stored.join(', ')}`], [1, `lines: ${V.STORE.thr.join(', ')}`], [2, 'real roots need B² ≥ 4(A + m)AK²'], [3, 'critical K = B / (2√(A(A + m)))'], [3, `critical K: ${V.KC.join(', ')}`], [4, `K = 0.5, m = 3: ${V.SEVEN_D.stored}, unstable`]];

/** Heaps: G(w) = e^(−w²/2K²) + ratio·e^(−(w − L)²/2K²) drawn as sand over w from −1.4 to L + 1.4. */
const HEAPS = [[1.5, 1], [1.5, 2.5], [2.5, 0.8], [2.5, 1.25], [2.5, 1]];
const heapsSet = set('hp', (l) => {
  const [L, q] = HEAPS[beatOf(l, T5)]; const X0 = -4.9; const u = 0.72; const wx = (w) => X0 + u * (w + 1.4);
  const G = (w) => V.GW.Gw(w, 1, q, L, 1); const pk = V.GW.peak(L, 1, q);
  const top = (w) => TOP + 0.03 + 0.62 * G(w);
  return [
    floor('hp-floor'),
    dune('hp-sand', (X) => 0.62 * G((X - X0) / u - 1.4), wx(-1.4), wx(L + 1.4), TOP + 0.03, { z: 0.35, d: 0.6, g: 1300 }),
    ...[0, L].map((w, i) => ({ id: `hp-stake${i}`, kind: 'bar', material: 'brass', channel: 1, a: [wx(w), TOP, 0.75], b: [wx(w), TOP + 0.35, 0.75], thick: 0.025, g: 12 })),
    { id: 'hp-summit', float: 'a gold bead resting on the sand\'s highest point', kind: 'spheres', material: 'gold', channel: 2, points: [[wx(pk.w), top(pk.w) + 0.05, 0.35]], radius: 0.05, g: 30 },
    ...pk.summits.filter((s) => Math.abs(s.w - pk.w) > 1e-6).map((s, i) => ({ id: `hp-other${i}`, float: 'a brass bead resting on a lower summit', kind: 'spheres', material: 'brass', channel: 2, points: [[wx(s.w), top(s.w) + 0.04, 0.35]], radius: 0.035, g: 20 })),
    above('hp-r0', `L = ${F(L, 1)},  ratio ${F(q, 2)}`, 0, { y: TOP + 1.45 }),
    above('hp-r1', `summit at w = ${F(pk.w, 2)}${pk.summits.length > 1 ? ', two summits' : ''}`, 1, { y: TOP + 1.45 }),
    ...slate('hp-pf', l, T5, [[0, 'G = e^(−w²/2K²) + q e^(−(w − L)²/2K²)'.replace(/\^/g, '')], [1, 'G′ = 0  ⇔  h(w) = ln q'], [1, 'h′(L/2) = 4/L − L/K²'], [2, `L = 1.5: ${V.HEAP.glide};  L = 2.5: ${V.HEAP.leap}`], [3, `tie at q = ${V.LEAP.ratio}: ${V.LEAP.from} → ${V.LEAP.to}`], [4, 'two folds: new summit, old one gone']], { h: 0.15 }),
  ];
}, (l) => [
  lab('stakes', 'brass stakes: where the two flashes fell', [-3.6, TOP + 0.55, 0.85], { tone: 'light', size: 'xs', alpha: win(l, 1.2, 1.8, 3.8, 4.2) }),
]);

const usesSet = set('us', (l) => {
  const b = beatOf(l, T4); const s = V.levelsAtK(0.2, 1);
  return [
    floor('us-floor'), ...snapSwitch('us-sw', b === 2 ? REST0X[2] : REST0X[0], 0), cord('us-cord'), ...lamp('us-lamp', b === 2 ? REST0X[2] : REST0X[0]),
    ...lineJar('us-jar', -2.3, 0.35, b === 0 ? 0.0 : s.stored, s.threshold, { H: 1.2, r: 0.24 }),
    above('us-r0', ['noise below the line: gone', 'arousal shifts the input', 'fatigue walks it to a fold', 'attention moves the fold'][b], 0, { y: TOP + 1.65 }),
    ...slate('us-pf', l, T4, [[0, 'below the line → 0: noise, weak features'], [1, 'dipole: signal with a threshold'], [1, 'too little: below; too much: saturated'], [2, 'bistable pair + slow habituation'], [3, 'tonic input or gain shifts I']], { h: 0.15 }),
  ];
});
void range; void SW;

export const INDEX = indexOf(PLAY);
export const CREDIT = Object.freeze({
  text: 'Standard mathematics in our own words: the recurrent shunting network\'s stored levels and quenching threshold from its quadratic, the saddle-node in K where storage is lost, the stability of equal survivors, the G-wave\'s summit between two flashes and its leap past L = 2K, and the uses and risks of thresholds, worked from our own synthesis; on Wikipedia (CC BY-SA 4.0), Saddle-node bifurcation (the conditions for a generic fold)',
  href: 'https://en.wikipedia.org/wiki/Saddle-node_bifurcation',
  note: 'No text or figure of Conscious Mind, Resonant Brain is reproduced. Every level, threshold, critical K, rate and summit is computed by the cmrb cores signal.js (survivorLevel, recurrent) and gwave.js (hPrimeMid, peak, leap); A = 0.1, B = 1, K = 0.2 are the plan\'s values, and the four starting levels and the heaps\' ratios are our examples, labelled on screen. The chalk lines are drawn on the glass: mercury has no threshold. Among unequal cells the mark is a share of the whole, not a level of activity: Grossberg\'s works, "The same sapling in two woods".',
});
export const CAST = Object.freeze([
  part('the quenching threshold', 'mercury', 'mercury', 'jars',
    'four glass jars of mercury hold the computed run of the recurrent network from (0.5, 0.3, 0.003, 0.002): two rise to 0.472 together, two below the line drain to zero; a chalk line on the glass marks the threshold', 'four glass jars of mercury, chalk lines on the glass',
    'rf10d2.jars', 'The chalk line is drawn on the glass, not a property of mercury; a real column would not drain because of a line.'),
  part('the summit\'s leap', 'sand dune', 'sand', 'heaps',
    'sand heaped to G(w) of two flashes at 0 and L; a gold bead on the highest point as gwave.peak computes it, a brass bead on the lower summit; past L = 2K it leaps from 0.15 to 2.35', 'sand heaped between two brass stakes, a gold bead and a brass bead',
    'rf10d2.heaps', 'Sand slumps to its angle of repose while G is exact; and the ratios are our examples, not a time course of the flashes.'),
  part('bistability and hysteresis', 'light switch', 'brass', 'uses',
    'the snap-action switch at the computed rests 0.071 and 0.929 stands for one of a rivalrous pair; the jar beside it holds the stored level above its line', 'the switch, its lamp and one jar',
    'rf10.switch', 'A switch holds its state without fatigue, while rivalry needs a slow process that wears the winner down; the switch shows only the bistable half.'),
  part('unstable branches drawn dashed', 'chalk', 'chalk', 'jars',
    'a chalk ring drawn round each jar at the computed threshold 0.0040: the unstable rest, which no column stays on', 'chalk lines on the jars\' glass',
    'rf10d2.jars', 'A chalk line is a fixed mark, while the threshold moves with K and with how many survive; the line is redrawn for each case.'),
]);

export const SETS = Object.freeze(gl({ jars: jarsSet, storage: storageSet, heaps: heapsSet, uses: usesSet }, PLAY, OBJ, PAT));
export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });
