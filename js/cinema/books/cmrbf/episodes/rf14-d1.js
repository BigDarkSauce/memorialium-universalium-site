/**
 * Deep dive rf14d1 of the CMRB foundations (book cmrbf), "Noise and averaging" (plan section 4, rf14 dive 1; coverage/s4.json
 * ch14.D.1 to D.3), branching from rf14's scene `pegboard`. Lamps on a low stone wall before a stone column in fog: the mean of
 * n independent looks has noise σ/√n (lanterns); a threshold trades false alarms against misses (threshold); a shared gust, a
 * smear on the glass and a nonlinear step before the average, which no averaging removes, and the quenching threshold as
 * another route (gust). Every value is computed by chance.js and prob.js; the narration is ours.
 */
import { makeDive, indexOf, part } from '../../../dive-kit.js';
import { set, lab, win, floor, TOP, range, plotBoard, bars, curve, baseLine, PB, bP, hash, wall, lamps, fog, shape, pane, LW } from './rf14-kit.js';
import { slate } from './rf07-sets.js';
import { keyed as kd, gateLabels as gl } from './rf06-play.js';
import { fr } from './rf01-play.js';
import { G, A } from '../palettes/kit.js';
import { T5, T6 } from './rf14-play.js';
import { above, beatOf, clampT, go } from './rf14-sets.js';
import * as V from './rf14-values.js';

export { PROOFS } from './rf14-rigor.js';
const F = V.fmt;

const at3 = (t, pos, look, span = 11.5) => ({ at: t, pos, look, span });
const WALLF = fr([-3.55, -1.0, 0.4], 4.1); const BOARD = fr([-0.45, -0.5, -0.1], 3.0);
export const OBJ = Object.freeze({ lanterns: { o: WALLF, p: BOARD }, threshold: { o: WALLF, p: BOARD }, gust: { o: WALLF, p: BOARD } });
export const PAT = Object.freeze({ lanterns: 'ossppo', threshold: 'ppppp', gust: 'opsooo' });
const keyed = (play) => kd(play, OBJ, PAT);
const first = { dur: 3.0, stagger: 0.6, lift: 0.8 };
const step = (t) => ({ at: t, dur: 1.0, stagger: 0.2 });
const shotsOf = (beats) => beats.map((b, i) => (i ? step(b.at) : { at: b.at, ...first }));
const level = (dur) => [at3(0, [0.0, 0.9, 10.2], [0.1, -0.3, 0]), at3(dur, [0.3, 1.0, 9.9], [0.2, -0.3, 0])];
const sc = (o) => { const T = o.beats.length === 6 ? T6 : T5; const beats = o.beats.map((b, i) => ({ ...b, at: T[i] })); const dur = o.beats.length === 6 ? 21 : 17.6; return { ...o, beats, dur, shots: shotsOf(beats), camera: level(dur) }; };
const B = (say, concept) => (concept ? { at: 0, say, concept } : { at: 0, say });
const AV = V.AVG;

export const PLAY = Object.freeze(keyed({
  id: 'rf14d1',
  title: 'Noise and averaging',
  scenes: [
    sc({ id: 'lanterns', title: 'Lamps before a column in fog', model: 'our example: noise σ = 1 on every look', beats: [
      B('One lamp in fog: each look is the shape plus its own noise.'),
      B('Take n looks X₁ … Xₙ, independent, each with noise variance σ².'),
      B('Their mean M = ΣXᵢ/n has variance nσ²/n² = σ²/n.', 'standard error'),
      B(`Noise σ/√n: ${AV.sd.join(', ')} for 1, 4, 16, 64 looks.`),
      B('Four times the lamps halve the blur: precision grows only as √n.'),
      B('Noise cancels only partly, like a random walk; the signal adds in full.'),
    ] }),
    sc({ id: 'threshold', title: 'A watch kept by threshold', model: 'our example: noise N(0, 1), signal shift 2', beats: [
      B('A signal shifts the noisy mean by Δ; Δ/σ is the signal-to-noise ratio.'),
      B('Say "signal" above a threshold t: noise above t is a false alarm.'),
      B('Signal plus noise that falls below t is a miss.'),
      B(`Threshold 0.5: false alarms ${AV.thr[0].fa}, misses ${AV.thr[0].miss}. Raise it, they swap.`),
      B('Overlapping bells: no threshold removes both; only a wider gap does.'),
    ] }),
    sc({ id: 'gust', title: 'A gust and a smear', model: 'our example: correlation ρ = 0.1 between looks', beats: [
      B('Correlated looks: a gust dims every lamp at once.'),
      B('Var(M) = σ²(ρ + (1 − ρ)/n): it falls to ρσ², never to zero.'),
      B(`ρ = 0.1: ${AV.rho.join(', ')} for 1, 4, 16, 64; floor ${AV.floor}.`),
      B('A smear on the glass is in every look: averaging never removes bias.'),
      B(`Threshold first, then average: a share ${AV.above}; average first, then threshold: 0.`),
      B('Shunting networks instead quench weak, spread noise (rf13; c03).'),
    ] }),
  ],
}));

// ---- the sets ---------------------------------------------------------------------------------------------------------------
const flicker = (l, rho = 0) => (i) => { const k = Math.floor(l * 7); const own = hash(i * 13 + 1, k); const shared = hash(999, k); return rho ? Math.sqrt(rho) * shared + (1 - Math.sqrt(rho)) * own : own; };
const NSHOW = [1, 4, 16, 16];
const gauss = (mu, sd, sy = 0.9) => range(81).map((i) => { const x = -3 + (6 * i) / 80; return [i / 80, sy * Math.min(4.5, V.pdfNormal(x, mu, sd))]; });
const lanternsSet = set('ln', (l) => {
  const b = beatOf(l, T6); const k = b <= 2 ? (b === 0 ? 0 : 1) : b === 3 ? clampT(Math.floor((l - 10.8) / 0.85), 0, 3) : 2; const n = NSHOW[k]; const sd = AV.sdv[k];
  return [
    floor('ln-floor'), ...shape('ln-col'), fog('ln-fog', { k: 0.25 + 0.5 * sd }), ...wall('ln-wall'), ...lamps('ln-lamps', n, flicker(l)),
    ...plotBoard('ln'), baseLine('ln-base'), curve('ln-m', gauss(0, sd, 0.42 * 1), { material: 'brass', thick: 0.012 }),
    ...(b >= 3 ? [bars('ln-sd', AV.sdv.map((s) => 1.6 * s), { material: 'thread', tint: '#e0b04a', thick: 0.05, g: 40 })] : []),
    above('ln-r0', `${V.NS[k]} look${V.NS[k] > 1 ? 's' : ''}${V.NS[k] > 16 ? ' (16 lamps drawn)' : ''}`, 0, { y: TOP + 2.55, x: -5.3 }),
    above('ln-r1', `noise of the mean ${AV.sd[k]}`, 1, { y: TOP + 2.55, x: -5.3 }),
    ...slate('ln-pf', l, T6, [[0, 'Xᵢ = shape + noiseᵢ,  Var = σ²'], [1, 'independent: variances add'], [2, 'Var(ΣXᵢ) = nσ²'], [2, 'Var(cX) = c² Var X,  c = 1/n'], [2, 'Var M = nσ²/n² = σ²/n'], [3, `σ/√n: ${AV.sd.join(', ')}`], [4, '4× the looks: ½ the noise'], [5, 'noise ~ √n;  signal ~ n']], { h: 0.15 }),
  ];
}, (l) => [
  lab('fog', 'the fog is drawn as thick as the mean\'s noise', [-3.6, TOP + 0.05, 1.15], { tone: 'gold', size: 'xs', alpha: win(l, 1.0, 1.6, 3.4, 3.7) }),
  lab('curve', 'brass: the spread of the mean;  gold bars: σ/√n', [PB.x0 + 1.0, TOP + 2.48, 0.1], { tone: 'light', size: 'xs', alpha: win(l, 14.4, 15.0, 17.0, 17.3) }),
  lab('add', 'lamps add their light: think of the brightness per lamp', [-3.6, TOP + 0.05, 1.15], { tone: 'gold', size: 'xs', alpha: win(l, 17.8, 18.4, 20.4, 20.7) }),
]);

const TT = [0.5, 1, 1.5, 2];
const thrSet = set('tq', (l) => {
  const b = beatOf(l, T5); const t = b <= 2 ? 1 : b === 3 ? TT[clampT(Math.floor((l - 10.8) / 0.8), 0, 3)] : 1;
  const xb = (x) => (x + 3) / 8; // board x: −3 … 5
  const pts = (mu) => range(81).map((i) => { const x = -3 + (8 * i) / 80; return [xb(x), 3.2 * V.pdfNormal(x, mu, 1)]; });
  const fa = range(48).map((i) => { const x = -3 + (8 * (i + 0.5)) / 48; return x > t ? 3.2 * V.pdfNormal(x) : 0.004; });
  const miss = range(48).map((i) => { const x = -3 + (8 * (i + 0.5)) / 48; return x < t ? 3.2 * V.pdfNormal(x, 2, 1) : 0.004; });
  const r = AV.thr.find((q) => q.t === t) ?? AV.thr[1];
  return [
    floor('tq-floor'), ...shape('tq-col'), fog('tq-fog'), ...wall('tq-wall'), ...lamps('tq-lamps', 1, flicker(l)),
    ...plotBoard('tq'), baseLine('tq-base'), curve('tq-n', pts(0), { thick: 0.01 }), curve('tq-s', pts(2), { material: 'brass', thick: 0.012 }),
    ...(b >= 1 ? [bars('tq-fa', fa, { material: 'thread', tint: '#e0b04a', thick: 0.02, g: 140 })] : []),
    ...(b >= 2 ? [bars('tq-miss', miss, { material: 'thread', tint: '#c8423a', thick: 0.02, g: 140 })] : []),
    curve('tq-t', [[xb(t), 0], [xb(t), 1.75]], { straight: true, thick: 0.01, material: 'thread', tint: '#f0f0f0' }),
    above('tq-r0', `threshold t = ${F(t, 1)}`, 0, { y: TOP + 2.55, x: -5.3 }),
    above('tq-r1', `false alarms ${r.fa}, misses ${r.miss}`, 1, { y: TOP + 2.55, x: -5.3 }),
    ...slate('tq-pf', l, T5, [[0, 'noise N(0, 1);  signal N(2, 1)'], [1, 'false alarm = 1 − Φ(t)'], [2, 'miss = Φ(t − 2)'], ...AV.thr.map((q) => [3, `t = ${F(q.t, 1)}:  ${q.fa},  ${q.miss}`]), [4, 'both fall only if Δ/σ grows']], { h: 0.14 }),
  ];
}, (l) => [
  lab('curves', 'chalk: noise alone;  brass: signal plus noise', [PB.x0 + 1.0, TOP + 2.48, 0.1], { tone: 'light', size: 'xs', alpha: win(l, 1.0, 1.6, 3.4, 3.7) }),
  lab('fa', 'gold: false alarms;  red: misses', [PB.x0 + 1.0, TOP + 2.48, 0.1], { tone: 'light', size: 'xs', alpha: win(l, 8.0, 8.6, 10.2, 10.5) }),
]);

const nAxis = (n) => (Math.log(n) / Math.log(64)) * 0.9 + 0.05;
const sdCurve = (rho) => range(41).map((i) => { const n = 64 ** (i / 40); return [nAxis(n), 1.6 * Math.sqrt((1 + (n - 1) * rho) / n)]; });
const gustSet = set('gs', (l) => {
  const b = beatOf(l, T6); const gust = b <= 2 ? 0.5 + 0.5 * Math.sin(l * 1.7) : 0; const smear = b === 3 ? go(l, 10.8) : b > 3 ? 1 : 0;
  return [
    floor('gs-floor'), ...shape('gs-col'), fog('gs-fog'), ...wall('gs-wall'), ...lamps('gs-lamps', 16, flicker(l, 0.1), gust),
    ...pane('gs-pane', -2.35, smear),
    ...plotBoard('gs'), baseLine('gs-base'),
    curve('gs-0', sdCurve(0), { thick: 0.01 }), curve('gs-1', sdCurve(0.1), { material: 'brass', thick: 0.012 }), curve('gs-floorline', [[0, 1.6 * Math.sqrt(0.1)], [1, 1.6 * Math.sqrt(0.1)]], { straight: true, thick: 0.005, material: 'thread', tint: '#e0b04a' }),
    { id: 'gs-pts', float: 'held taut on the woven sheet in front of its board', kind: 'spheres', material: 'gold', channel: 3, points: V.NS.map((n, i) => bP(nAxis(n), 1.6 * AV.rhov[i], 1, 0.05)), radius: 0.03, g: 20 },
    above('gs-r0', b <= 2 ? 'a gust shared by every lamp' : b === 3 ? 'a smear on the glass' : b === 4 ? 'a threshold before the average' : 'quench, not average', 0, { y: TOP + 2.55, x: -5.3 }),
    above('gs-r1', b <= 2 ? `ρ = 0.1: floor ${AV.floor}` : b === 3 ? 'the same in every look' : b === 4 ? `share above 1: ${AV.above}` : 'may also quench a weak signal', 1, { y: TOP + 2.55, x: -5.3 }),
    ...slate('gs-pf', l, T6, [[0, 'Cov(Xᵢ, Xⱼ) = ρσ²'], [1, 'Var M = σ²(ρ + (1 − ρ)/n)'], [2, `ρ = 0.1:  ${AV.rho.join(', ')}`], [2, `n → ∞:  √0.1 = ${AV.floor}`], [3, 'bias b in every look:  E[M] = μ + b'], [4, 'X ~ N(0.5, 1):  P(X > 1) = ' + AV.above], [4, 'but M → 0.5 < 1:  0'], [5, 'quenching: weak spread noise dies']], { h: 0.14 }),
  ];
}, (l) => [
  lab('gust', 'every flame dims together: shared noise', [-3.6, TOP + 0.05, 1.15], { tone: 'gold', size: 'xs', alpha: win(l, 1.0, 1.6, 3.4, 3.7) }),
  lab('curves', 'chalk: independent;  brass: ρ = 0.1;  gold line: the floor', [PB.x0 + 1.0, TOP + 2.48, 0.1], { tone: 'light', size: 'xs', alpha: win(l, 4.4, 5.0, 10.2, 10.5) }),
  lab('smear', 'the smear stays however many lamps', [-2.35, TOP + 0.05, 1.5], { tone: 'gold', size: 'xs', alpha: win(l, 11.4, 12.0, 13.6, 13.9) }),
]);

export const INDEX = indexOf(PLAY);
export const CREDIT = Object.freeze({
  text: 'Standard mathematics in our own words: the variance of a mean, the standard error, signal-to-noise and thresholds, correlated noise and bias, worked from our own synthesis; OpenStax, Introductory Statistics 2e, section 7.1 (open textbook); Grinstead and Snell, Introduction to Probability (open textbook, LibreTexts); on Wikipedia (CC BY-SA 4.0), Standard error, Hurricane lamp',
  href: 'https://openstax.org/books/introductory-statistics-2e/pages/7-1-the-central-limit-theorem-for-sample-means-averages',
  note: 'No text or figure of Conscious Mind, Resonant Brain is reproduced. σ = 1, the signal shift 2 and ρ = 0.1 are examples, labelled on screen; every value comes from chance.sdOfMean and prob.cdfNormal; the fog is drawn as thick as the computed noise of the mean.',
});
export const ANCHORS = G('Windows', A('pane', 'the glass every look passes through: a smear on it is in every look'));
export const CAST = Object.freeze([
  part('averaging away noise', 'lantern', 'fire', 'lanterns',
    'one, four, then sixteen oil lamps on a stone wall, each flame flickering on its own seeded schedule, while the fog before the column thins to the computed noise of the mean, 1.0000, 0.5000, 0.2500', 'props.lantern: brass foot, glass oil bowl, brass burner, glass chimney; flames as grains',
    'rf14d1.lanterns', 'Lamps add their light rather than average it: the picture needs the brightness per lamp, and the shape behind is no brighter for more lamps.'),
  part('noise', 'fog', 'smoke', 'lanterns',
    'a bank of smoke grains before a stone column, drawn as thick as the noise of the mean of the looks', 'smoke grains between the wall and the column',
    'rf14d1.lanterns', 'Real fog is a bias as well as a noise: it dims every look the same way, which no number of lamps undoes.'),
  part('correlated noise', 'wind', 'fire', 'gust',
    'a gust that lowers all sixteen flames together, while the board shows the noise of the mean falling only to the floor 0.3162 at ρ = 0.1', 'the sixteen flames, dimmed by one shared term',
    'rf14d1.lanterns', 'A gust passes and is gone; correlated noise in a brain can last as long as the shared input that causes it.'),
  part('bias', 'pane', 'glass', 'gust',
    'a smear of paint on a viewing pane before the wall: the same in every look, so the mean of any number of looks keeps it', 'a glass pane on two wooden posts and feet, a red smear on it',
    'rf14d1.lanterns', 'A smear can be seen and wiped; most biases are invisible from inside, and are found only against a second, independent instrument.'),
]);

export const SETS = Object.freeze(gl({ lanterns: lanternsSet, threshold: thrSet, gust: gustSet }, PLAY, OBJ, PAT));
export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });
void LW;
