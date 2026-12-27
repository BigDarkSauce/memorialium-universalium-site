/**
 * Deep dive rf15d1 of the CMRB foundations (book cmrbf), "The ideal observer" (plan section 4, rf15 dive 1; coverage/s4.json
 * ch15.D.1 to D.3), branching from rf15's scene `thread`. A brass balance whose fulcrum slides on a stone rail: the log
 * likelihood ratio is a straight line, so the ideal rule is a wall at c* = d/2 + ln β/d (balance); the scores of three
 * rules (scores); the forced choice, two trials on the pans and no fulcrum to set (pair); number told by ratio (ratio).
 * Every value is computed by detection.js, prob.js and audio.numberDiscrimination; the narration is ours.
 */
import { makeDive, indexOf, part } from '../../../dive-kit.js';
import { set, lab, win, floor, TOP, range, plotBoard, bars, curve, baseLine, PB, bP, slideBalance, bx, BA } from './rf15-kit.js';
import { slate } from './rf07-sets.js';
import { keyed as kd, gateLabels as gl } from './rf06-play.js';
import { fr } from './rf01-play.js';
import { G, A } from '../palettes/kit.js';
import { T5, T6 } from './rf15-play.js';
import { beatOf, go } from './rf14-sets.js';
import { say } from './rf15-sets.js';
import * as V from './rf15-values.js';

export { PROOFS } from './rf15-rigor.js';
const F = V.fmt; const D = V.D; const OP = V.OPT; const AF = V.AFC;

const at3 = (t, pos, look, span = 11.5) => ({ at: t, pos, look, span });
const BALF = fr([-3.45, -0.9, 0.2], 4.5); const BOARD = fr([-0.6, -0.55, -0.1], 3.0);
const BOTH = fr([-2.4, -0.75, 0.0], 6.4);
export const OBJ = Object.freeze({ balance: { q: BOTH }, scores: { q: BOTH }, pair: { q: BOTH }, ratio: { o: BALF } });
export const PAT = Object.freeze({ balance: 'qssqqq', scores: 'qqqqq', pair: 'qqsqss', ratio: 'sooos' });
const keyed = (play) => kd(play, OBJ, PAT);
const first = { dur: 3.0, stagger: 0.6, lift: 0.8 };
const step = (t) => ({ at: t, dur: 1.0, stagger: 0.2 });
const shotsOf = (beats) => beats.map((b, i) => (i ? step(b.at) : { at: b.at, ...first }));
const level = (dur) => [at3(0, [0.0, 2.6, 9.9], [0.1, -0.75, 0]), at3(dur, [0.3, 2.7, 9.6], [0.2, -0.75, 0])];
const sc = (o) => { const T = o.beats.length === 6 ? T6 : T5; const beats = o.beats.map((b, i) => ({ ...b, at: T[i] })); const dur = o.beats.length === 6 ? 21 : 17.6; return { ...o, beats, dur, shots: shotsOf(beats), camera: level(dur) }; };
const B = (s) => ({ at: 0, say: s });

export const PLAY = Object.freeze(keyed({
  id: 'rf15d1',
  title: 'The ideal observer',
  scenes: [
    sc({ id: 'balance', title: 'A balance with a sliding fulcrum', model: 'our model: noise N(0, 1), signal N(1, 1)', beats: [
      B('At the value x, the evidence for signal is LR(x) = φ(x − d)/φ(x).'),
      B('Its logarithm: −(x − d)²/2 + x²/2 = d(x − d/2), a straight line.'),
      B('Say yes when LR(x) > β: the prior odds against, times the cost ratio.'),
      B('Taking logs gives the ideal wall c* = d/2 + ln β/d.'),
      B(`Equal priors: c* = ${OP.equal}. Signal prior 0.2: β = 4, c* = ${OP.rare}.`),
      B(`Prior 0.2, but a miss costs ten false alarms: c* = ${OP.costly}.`),
    ] }),
    sc({ id: 'scores', title: 'Three rules scored', model: 'our model: signal prior 0.2, d′ = 1', beats: [
      B(`Signal prior 0.2, d′ = 1: the midpoint wall scores ${OP.accMid}.`),
      B(`The ideal wall at ${OP.rare} scores ${OP.accOpt}.`),
      B(`Always saying no scores ${OP.accNo}: better than the midpoint.`),
      B('The ideal wall ties or beats 200 rival walls from −3 to 3.'),
      B('Accuracy is the right score only when both errors cost the same.'),
    ] }),
    sc({ id: 'pair', title: 'Two trials on the pans', model: 'our model: noise N(0, 1), signal N(1, 1)', beats: [
      B('Two intervals, one holding the signal: choose the one with the larger value.'),
      B('No wall is set: only the order of the two values counts.'),
      B('S − N ~ N(d, 2), so P(correct) = Φ(d/√2), the ROC area again.'),
      B(`For d′ = 0.5, 1, 2: ${AF.pc.join(', ')}.`),
      B(`75 percent correct needs d′/√2 = ${AF.z75}, so d′ = ${AF.d75}.`),
      B(`A bias of 0.5 toward the first: ${AF.first} and ${AF.second}, mean ${AF.mean}.`),
    ] }),
    sc({ id: 'ratio', title: 'Number told by ratio', model: 'c17\'s model: ln n with noise 0.2', beats: [
      B('In c17\'s model, a number n is noisy on ln n, width 0.2.'),
      B('Each heap 0.2 wide on ln n, so d′ = |ln(b/a)|/0.2.'),
      B(`8 against 10: ln 1.25 = ${AF.sep}, d′ = ${AF.d8}, correct ${AF.pc8}.`),
      B(`16 against 20: the same ratio, the same d′ ${AF.d16}. Weber's law.`),
      B('Two cues of one cause, laid in as two stones, overtip the beam.'),
    ] }),
  ],
}));

// ---- the sets ---------------------------------------------------------------------------------------------------------------
const lx = (x) => (x + 3) / 7; // board x: evidence −3 … 4
const BRD = { y: TOP + 2.82 };
/** The beam's tilt: level at the ideal wall, tipping toward the side the fulcrum must move to (our drawing rule). */
const tipTo = (f, c) => Math.max(-0.14, Math.min(0.14, 0.09 * (f - c)));
const STAGES = [[0.5, 1, 1, 0.5], [0.5, 1, 1, 0.5], [0.5, 1, 1, 0.5], [0.5, 1, 1, 0.5], [OP.rareV, 4, 1, 0.2], [V.OPT.costlyV, 4, 10, 0.2]];
const balanceSet = set('ba', (l) => {
  const b = beatOf(l, T6); const [cT, nL, nR] = STAGES[b]; const from = b >= 4 ? STAGES[b - 1][0] : 0.5; const f = from + (cT - from) * go(l, [0, 0, 0, 0, 14.4, 17.8][b], 1.6);
  const lnB = Math.log(nL / nR);
  return [
    floor('ba-floor'), ...slideBalance('ba-bal', f, nR, nL, tipTo(f, cT)),
    ...plotBoard('ba'), baseLine('ba-base', { base: PB.base + 0.9 }),
    curve('ba-llr', [[0, 0.9 + 0.3 * (-3 - 0.5)], [1, 0.9 + 0.3 * (4 - 0.5)]], { material: 'brass', thick: 0.012, straight: true }),
    ...(b >= 3 ? [curve('ba-lnb', [[0, 0.9 + 0.3 * lnB], [1, 0.9 + 0.3 * lnB]], { material: 'thread', tint: '#e0b04a', thick: 0.008, straight: true }),
      { id: 'ba-x', float: 'held taut on the woven sheet in front of its board', kind: 'spheres', material: 'gold', channel: 3, points: [bP(lx(cT), 0.9 + 0.3 * lnB, 1, 0.05)], radius: 0.04, g: 12 }] : []),
    say('ba-r0', `fulcrum at c = ${F(f, 4)}`, 0, BRD),
    say('ba-r1', `noise ${nL}, signal ${nR}; ln β = ${F(lnB, 4)}`, 1, BRD),
    ...slate('ba-pf', l, T6, [[0, 'LR(x) = φ(x − d) / φ(x)'], [1, 'ln LR = −(x − d)²/2 + x²/2'], [1, '      = d(x − d/2)'], [2, 'β = [P(N)/P(S)] × [C(fa) / C(miss)]'], [3, 'd(x − d/2) > ln β'], [3, 'c* = d/2 + ln β / d'],
      [4, `ln 4 = ${OP.ln4}:  c* = ${OP.rare}`], [5, `ln 0.4:  c* = ${OP.costly}`]], { h: 0.15 }),
  ];
}, (l) => [
  lab('llr', 'brass: ln LR along the beam; gold: ln β; they meet at c*', [PB.x0 + 1.0, TOP + 0.03, 0.45], { tone: 'light', size: 'xs', alpha: win(l, 11.0, 11.6, 13.6, 13.9) }),
  lab('stones', 'four stones on the noise pan (right) for a prior of 0.2', [BA.cx, TOP + 0.05, 0.95], { tone: 'gold', size: 'xs', alpha: win(l, 14.4, 15.0, 17.0, 17.3) }),
  lab('logs', 'a balance weighs sums; here the logarithms are what add', [BA.cx, TOP + 0.05, 0.95], { tone: 'light', size: 'xs', alpha: win(l, 4.4, 5.0, 6.8, 7.1) }),
]);

const ACC = range(121).map((i) => { const c = -3 + (6.5 * i) / 120; return [(c + 3) / 6.5, 1.8 * D.accuracy(c, 0.2, 1)]; });
const scoresSet = set('ss', (l) => {
  const b = beatOf(l, T5); const vals = [D.accuracy(0.5, 0.2, 1), D.accuracy(OP.rareV, 0.2, 1), D.accuracy(40, 0.2, 1)];
  return [
    floor('ss-floor'), ...slideBalance('ss-bal', b >= 1 ? OP.rareV : 0.5, 1, 4, b >= 1 ? 0 : -0.12),
    ...plotBoard('ss'), baseLine('ss-base'),
    ...(b <= 2 ? [bars('ss-cols', vals.map((v, i) => (i <= b ? 1.8 * v : 0.004)), { thick: 0.11, g: 60 })] : [curve('ss-acc', ACC, { material: 'thread', tint: '#e0b04a', thick: 0.012 }),
      { id: 'ss-best', float: 'held taut on the woven sheet in front of its board', kind: 'spheres', material: 'gold', channel: 3, points: [bP((OP.rareV + 3) / 6.5, 1.8 * vals[1], 1, 0.05)], radius: 0.04, g: 12 }]),
    say('ss-r0', b <= 2 ? `mid ${OP.accMid}; ideal ${OP.accOpt}; no ${OP.accNo}` : 'correct, for every wall from −3 to 3.5', 0, BRD),
    say('ss-r1', b >= 4 ? 'unequal costs: score the expected cost' : 'signal prior 0.2, d′ = 1', 1, BRD),
  ];
}, (l) => [
  lab('cols', 'chalk-ruled columns: midpoint, ideal, always no', [PB.x0 + 1.0, TOP + 0.03, 0.45], { tone: 'light', size: 'xs', alpha: win(l, 1.0, 1.6, 10.2, 10.5) }),
]);

const stonesOf = (v) => Math.max(1, Math.min(12, Math.round(5 + 2.5 * v)));
const PAIRS = V.RACE.pairs;
const pairSet = set('pr', (l) => {
  const b = beatOf(l, T6); const [s, n] = PAIRS[b % PAIRS.length]; const nL = stonesOf(s); const nR = stonesOf(n); // signal trial on the left pan
  const tilt = Math.max(-0.14, Math.min(0.14, 0.03 * (nL - nR)));
  const pts = [0.5, 1, 2].map((d) => [lx(d), 1.8 * D.twoAfc(d)]);
  return [
    floor('pr-floor'), ...slideBalance('pr-bal', 0.5, nL, nR, tilt),
    ...plotBoard('pr'), baseLine('pr-base'), curve('pr-pc', range(61).map((i) => { const d = -3 + (7 * i) / 60; return [lx(d), 1.8 * D.twoAfc(Math.max(0, d))]; }).filter(([x]) => x >= lx(0)), { material: 'brass', thick: 0.012 }),
    ...(b >= 3 ? [{ id: 'pr-pts', float: 'held taut on the woven sheet in front of its board', kind: 'spheres', material: 'gold', channel: 3, points: pts, radius: 0.035, g: 18 }] : []),
    ...(b >= 4 ? [curve('pr-75', [[lx(0), 1.35], [lx(4), 1.35]], { straight: true, thick: 0.005 })] : []),
    say('pr-r0', `signal trial ${nL} stones; noise ${nR}`, 0, BRD),
    say('pr-r1', nL > nR ? 'signal pan heavier: correct' : nL === nR ? 'a tie: a guess' : 'noise pan heavier: wrong', 1, BRD),
    ...slate('pr-pf', l, T6, [[0, 'choose the interval with larger X'], [1, 'no criterion: only S vs N'], [2, 'S − N ~ N(d, 1 + 1)'], [2, 'P(S − N > 0) = Φ(d/√2)'], [3, `${AF.pc.join(', ')}`], [4, `z(0.75) = ${AF.z75}`], [4, `d′ = √2 × ${AF.z75} = ${AF.d75}`],
      [5, `Φ(1.5/√2) = ${AF.first},  Φ(0.5/√2) = ${AF.second}`]], { h: 0.14 }),
  ];
}, (l) => [
  lab('trial', 'each pan holds one trial\'s value, as stones', [BA.cx, TOP + 0.05, 0.95], { tone: 'gold', size: 'xs', alpha: win(l, 1.0, 1.6, 6.8, 7.1) }),
  lab('curve', 'brass: percent correct Φ(d′/√2); chalk: 75 percent', [PB.x0 + 1.0, TOP + 0.03, 0.45], { tone: 'light', size: 'xs', alpha: win(l, 11.0, 11.6, 17.0, 17.3) }),
]);

const ratioSet = set('ra', (l) => {
  const b = beatOf(l, T5); const big = b >= 3; const [nL, nR] = [8, 10];
  return [
    floor('ra-floor'), ...slideBalance('ra-bal', 0.5, Math.min(12, nL), Math.min(12, nR), b >= 4 ? -0.14 : -0.06),
    say('ra-r0', big ? '16 against 20: a stone for two' : '8 against 10 stones', 0, { y: TOP + 2.4 }),
    say('ra-r1', b >= 4 ? 'two dependent cues counted twice' : `ratio 1.25: d′ = ${AF.d8}`, 1, { y: TOP + 2.4 }),
    ...slate('ra-pf', l, T5, [[0, 'X(n) ~ N(ln n, 0.2²)'], [1, 'X(b) − X(a) ~ N(ln(b/a), 2 × 0.2²)'], [1, 'd′ = |ln(b/a)| / 0.2'], [2, `ln(10/8) = ${AF.sep}:  d′ = ${AF.d8}`], [2, `correct Φ(d′/√2) = ${AF.pc8}`], [3, `ln(20/16) = ${AF.sep}:  d′ = ${AF.d16}`], [4, 'dependent cues: LRs do not multiply']], { h: 0.14 }),
  ];
}, (l) => [
  lab('weber', 'equal ratios, equal distances on ln n', [BA.cx, TOP + 0.05, 0.95], { tone: 'gold', size: 'xs', alpha: win(l, 11.0, 11.6, 13.6, 13.9) }),
  lab('twice', 'the same evidence laid in twice tips the beam too far', [BA.cx, TOP + 0.05, 0.95], { tone: 'light', size: 'xs', alpha: win(l, 14.4, 15.0, 17.0, 17.3) }),
]);

export const INDEX = indexOf(PLAY);
export const CREDIT = Object.freeze({
  text: 'Standard mathematics in our own words: the likelihood ratio of two Gaussians, the ideal criterion from priors and costs, the scores of three rules, the forced choice and its 75 percent point, worked from our own synthesis; S. K. Lynn and L. F. Barrett, "Utilizing" Signal Detection Theory (Psychological Science, 2014, open on PubMed Central); C. Micheyl and H. Dai, A general area theorem for the same-different paradigm (2008, open on PubMed Central); Stanford Encyclopedia of Philosophy, Bayes\' Theorem (the odds form); how a balance is built: Wikipedia, Weighing scale (knife edge, pointer, sliding poise)',
  href: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC4304641',
  note: 'No text or figure of Conscious Mind, Resonant Brain is reproduced. d′ = 1, the prior 0.2 and the tenfold cost are examples, labelled on screen; the ratio code of number is the model of c17 (audio.numberDiscrimination). The beam is drawn level at the computed ideal wall and tipping toward it elsewhere: a drawing rule of ours, since a real balance adds weights where the ideal observer adds logarithms (said on screen).',
});
export const ANCHORS = G('Weights', A('stone', 'one unit of evidence, prior or cost laid in a pan'), A('pointer', 'which way the evidence tips'));
export const CAST = Object.freeze([
  part('the ideal criterion', 'balance', 'brass', 'balance',
    'a brass beam ruled in evidence on an iron prism that slides along a stone rail to the computed ideal wall: 0.5000 with one stone on each pan, 1.8863 with four on the noise pan, −0.4163 when ten stones of cost load the signal pan', 'a stone rail, an iron post and prism, a brass beam with iron ticks and a pointer, brass pans on chains',
    'rf15d1.balance', 'A balance adds weights, while the ideal observer adds the logarithms of likelihood ratios; the fulcrum\'s place is computed, not found by the stones.'),
  part('priors and payoffs', 'stone', 'stone', 'scores',
    'stones in the pans counting the prior odds against a signal (four to one) and the cost of a miss (ten); the board scores the three walls 0.6915, 0.8138, 0.8000', 'stone pebbles in the brass pans',
    'rf15d1.balance', 'Real costs are rarely known as neat counts of stones: the cost of a missed tumour and of a needless biopsy are not on one scale.'),
  part('the forced choice', 'pointer', 'iron', 'pair',
    'each pan holds one trial\'s value as stones, from a seeded run; the iron pointer over the fulcrum leans to the heavier pan, naming the signal interval, correct with the computed chance Φ(d′/√2)', 'an iron pointer fixed upright on the beam over the fulcrum at the middle',
    'rf15d1.balance', 'A real observer may favour one pan, the first interval: a bias of 0.5 splits the score into 0.8556 and 0.6382, which no balance shows.'),
  part('number by ratio', 'stone', 'stone', 'ratio',
    '8 against 10 stones, then 16 against 20: the same ratio, so the same computed d′ 1.1157 on the scale of ln n', 'stone pebbles, the extra ones not drawn past twelve a pan (said on screen)',
    'rf15d1.balance', 'Two cues that share one cause, laid in as two stones, are counted twice and tip the beam too far.'),
]);

export const SETS = Object.freeze(gl({ balance: balanceSet, scores: scoresSet, pair: pairSet, ratio: ratioSet }, PLAY, OBJ, PAT));
export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });
