/**
 * Film rf15 of the CMRB foundations (book cmrbf), "Bayes' rule and signal detection": the screenplay (pure data), its index,
 * credit and cast. Plan: docs/rebuild/cmrbf-study/01-PALACE-PLAN.md section 4 (rf15) and coverage/s4.json; the narration is
 * in our own words from the station's synthesis. Every number in a caption is computed (./rf15-values.js). Captions stand
 * 3.4 s apart (rf14's grid); the sets are written on the same grid.
 *
 *   sieve    Bayes' rule in two lines; prior, likelihood, evidence; 0.1538                                 (ch15.A.1)
 *   count    as people: 100 ill, 90 caught, 495 healthy flagged; 0.9474 in a clinic                        (A.1)
 *   odds     posterior odds = prior odds × LR; LR 18.0000 and 0.1053; 0.001062                             (A.2)
 *   twice    a second test 0.7660, order irrelevant 0.018779; the same sieve again stays 0.1538             (A.2)
 *   bell     explaining away in our noisy-or model: 0.5654, 0.0303, 0.9009                                 (A.3)
 *   heaps    the model, criterion, hits and false alarms: (0.6915, 0.3085), (0.8413, 0.5000), (0.5000, 0.1587) (B.1)
 *   recover  d′ = z(H) − z(F): 1.9889 (c 0.9945 from the noise mean, bias 0.0000), 1.0002, 4.6527          (B.2)
 *   wide     unequal widths: d′ 0.5000 against 1.2500                                                      (B.3)
 *   thread   the ROC drawn by the wall; slope = likelihood ratio                                           (C.1)
 *   gold     area = P(S > N) = Φ(d/√2): 0.5000 … 0.9831; trapezoid 0.7602; the marble race                 (C.2)
 *   cross    crossing threads, costs ignored, vigilance's two errors                                       (C.3)
 *   place    the hold: Place the wall
 *   wall     the bridge: where should the wall stand; the two dives
 *   coda     Figure and Ground; next station; the cmrb stations this prepares
 */
import { indexOf, part } from '../../../dive-kit.js';
import { fr } from './rf01-play.js';
import { keyed as kd, gateLabels as gl } from './rf06-play.js';
import * as V from './rf15-values.js';

const at = (t, pos, look, span = 11.5) => ({ at: t, pos, look, span });
/** The caption grid: four, five or six captions 3.4 s apart. */
export const T5 = Object.freeze([0.4, 3.8, 7.2, 10.6, 14.0]); export const T6 = Object.freeze([...T5, 17.4]); export const T4 = Object.freeze(T5.slice(0, 4));
/** What a phone frames at each caption: o, p or q (objects, the board, both) or s (the slate), one letter per beat. */
const SIEVEF = fr([-3.7, -0.95, 0.3], 3.9); const TRAYF = fr([-3.4, -1.2, 0.2], 4.3); const BOARD = fr([-0.6, -0.55, -0.1], 3.0);
const BELLF = fr([-3.5, -0.85, 0.3], 3.5); const BOTH = fr([-2.3, -0.75, 0.0], 5.9);
export const OBJ = Object.freeze({
  sieve: { o: SIEVEF }, count: { o: SIEVEF, p: BOARD }, odds: { o: SIEVEF, p: BOARD }, twice: { o: SIEVEF }, bell: { o: BELLF, q: BOTH },
  heaps: { o: TRAYF }, recover: { o: TRAYF, p: BOARD }, wide: { o: TRAYF, p: BOARD }, thread: { q: BOTH, p: BOARD }, gold: { o: TRAYF, p: BOARD },
  cross: { p: BOARD }, place: { o: TRAYF, p: BOARD }, wall: { o: TRAYF }, coda: { o: TRAYF },
});
export const PAT = Object.freeze({
  sieve: 'ssoooo', count: 'opppp', odds: 'ssspp', twice: 'oosso', bell: 'osqqqq', heaps: 'oossoo', recover: 'ssoops', wide: 'sooop',
  thread: 'qpspp', gold: 'sospps', cross: 'ppppp', place: 'oopp', wall: 'ooooo', coda: 'ooo',
});
export const keyed = (play) => kd(play, OBJ, PAT);
export const gateLabels = (sets, play) => gl(sets, play, OBJ, PAT);

const first = { dur: 3.0, stagger: 0.6, lift: 0.8 };
const step = (t) => ({ at: t, dur: 1.0, stagger: 0.2 });
const shotsOf = (beats) => beats.map((b, i) => (i ? step(b.at) : { at: b.at, ...first }));
const level = (dur) => [at(0, [0.0, 2.6, 9.9], [0.1, -0.75, 0]), at(dur, [0.3, 2.7, 9.6], [0.2, -0.75, 0])];
const timed = (o) => { const n = o.beats.length; const T = n === 6 ? T6 : n === 5 ? T5 : T4; return { ...o, beats: o.beats.map((b, i) => ({ ...b, at: T[i] ?? b.at })), dur: o.dur ?? (n === 6 ? 21 : n === 5 ? 17.6 : 14.8) }; };
const sc = (o0) => { const o = timed(o0); return { ...o, shots: shotsOf(o.beats), camera: o.camera ?? level(o.dur) }; };
const B = (say, concept) => (concept ? { at: 0, say, concept } : { at: 0, say });
const TESTM = 'our example: 1 in 100 ill; test 0.9 and 0.05';
const EQ = 'our model: noise N(0, 1), signal N(d, 1)';
const S = V.SIEVE; const O = V.ODDS; const W2 = V.TWICE; const BL = V.BELL; const H = V.HEAP; const R = V.REC; const WD = V.WIDE; const RC = V.ROC; const X = V.CROSS; const OP = V.OPT;
const pair = (a) => `${a[0]}, ${a[1]}`;

export const PLAY = Object.freeze(keyed({
  id: 'rf15',
  title: 'Bayes\' rule and signal detection',
  scenes: [
    sc({ id: 'sieve', title: 'Sand through an iron sieve', model: TESTM, beats: [
      B('Both ways round: P(H∩E) = P(E|H)P(H) = P(H|E)P(E).'),
      B('Divide by P(E) > 0: P(H|E) = P(E|H)P(H)/P(E).', 'Bayes\' rule'),
      B('P(H), the prior: the dark share before any sieve, 0.01.', 'prior'),
      B('P(E|H), the likelihood: the sieve passes 0.9 of dark, 0.05 of pale.', 'likelihood'),
      B(`Total probability: P(E) = 0.9·0.01 + 0.05·0.99 = ${S.evidence}.`),
      B(`The posterior P(H|E) = 0.009/0.0585 = ${S.post}: the jar's dark share.`, 'posterior'),
    ] }),
    sc({ id: 'count', title: 'Ten thousand grains counted', model: TESTM, beats: [
      B(`Count instead: of ${V.TEST.N} people, ${S.ill} are ill, ${S.healthy} healthy.`),
      B(`The test catches ${S.caught} of the ${S.ill} who are ill.`),
      B(`It also flags 5% of the ${S.healthy} healthy: ${S.falsePos}. The base rate wins.`, 'base rate'),
      B(`${S.positives} positives, ${S.caught} of them ill: ${S.caught}/${S.positives} = ${S.post}, the formula's answer.`),
      B(`The same test where half are ill: ${S.clinic}. Same test, another crowd.`),
    ] }),
    sc({ id: 'odds', title: 'Odds and the strength of a test', model: TESTM, beats: [
      B('Odds O(H) = P(H)/P(not H): dark grains per pale grain.', 'odds'),
      B('Divide Bayes\' rule for H by the rule for not H: P(E) cancels.'),
      B('Posterior odds = prior odds × the likelihood ratio P(E|H)/P(E|not H).', 'likelihood ratio'),
      B(`A positive has ratio ${O.lrPos}: ${O.prior} × 18 = ${O.after}, again ${S.post}.`),
      B(`A negative has ratio ${O.lrNeg}: the chance of illness falls to ${O.neg}.`),
    ] }),
    sc({ id: 'twice', title: 'The jar through the sieve again', model: TESTM, beats: [
      B('A second test, independent given the illness, multiplies the odds by 18 again.'),
      B(`Odds ${W2.odds2}: the dark share is ${W2.post2}, with ${S.post} as the prior.`),
      B(`Order cannot matter: + then − and − then + both give ${W2.pn}.`),
      B('Multiplying needs conditional independence: no shared cause of error.'),
      B(`The same sieve again: what slipped once slips again. It stays ${W2.same}.`),
    ] }),
    sc({ id: 'bell', title: 'A bell with two ropes', model: 'our noisy-or model: burglar 0.01, quake 0.02', beats: [
      B('One alarm bell, two ropes: a burglar or an earthquake, independent causes.'),
      B(`Each present cause may fail; with both, the bell rings with chance ${BL.both}.`),
      B(`The bell rings: burglar ${BL.burglar}, quake ${BL.quake}. Both causes gain.`),
      B(`Then learn of the quake: the burglar falls to ${BL.given}.`, 'explaining away'),
      B(`Learn instead there was no quake: the burglar rises to ${BL.givenNot}.`),
      B('Knowing a shared effect couples causes that were independent before it.'),
    ] }),
    sc({ id: 'heaps', title: 'Two heaps of salt and a glass wall', model: EQ, beats: [
      B('Each trial gives one noisy value: noise N(0, 1), signal N(d, 1).', 'signal detection'),
      B('Say yes beyond a criterion c: here, a glass wall.', 'criterion'),
      B('Yes on a signal trial is a hit: H = Φ(d − c).', 'hit'),
      B('Yes on a noise trial is a false alarm: F = Φ(−c).', 'false alarm'),
      B(`d = 1, wall at 0.5: H = ${H.midS[0]}, F = ${H.midS[1]}.`),
      B(`Wall at 0: (${pair(H.libS)}); at 1: (${pair(H.strS)}). The heaps stay put.`),
    ] }),
    sc({ id: 'recover', title: 'Reading the heaps from two counts', model: { text: EQ, up: 0.8 }, beats: [
      B('z undoes Φ: z(H) = d − c and z(F) = −c.'),
      B('Subtract: d′ = z(H) − z(F), the heaps\' distance in widths.', 'd prime'),
      B(`H 0.84, F 0.16: d′ = ${R.d1}; wall ${R.c1} from the noise mean.`),
      B(`Measured from the midpoint, the bias is ${R.b1}: an unbiased observer.`),
      B(`(0.6915, 0.3085) gives ${R.d2}, a rounding; (0.99, 0.01) gives ${R.d3}.`),
      B(`Percent correct mixes both: same d′, ${R.pcMid} against ${R.pcStrict}.`),
    ] }),
    sc({ id: 'wide', title: 'A signal heap twice as wide', model: 'our example: signal N(1, 2²)', beats: [
      B('With equal widths, z(H) − z(F) is the same at every wall.'),
      B('Now spread the signal heap twice as wide: N(1, 2²).'),
      B(`Wall at 0: H = ${WD.H0}, F = ${WD.F0}, so d′ = ${WD.d0}.`),
      B(`Wall at 1.5: H = ${WD.H1}, F = ${WD.F1}, so d′ = ${WD.d1}.`),
      B(`One number no longer fits: the z-line's slope is ${WD.slope}, not 1.`),
    ] }),
    sc({ id: 'thread', title: 'A thread drawn by the wall', model: EQ, beats: [
      B('Slide the wall from far right to far left; the quill records (F, H).', 'ROC curve'),
      B('That trace of every criterion is the ROC; d = 0 gives the diagonal.'),
      B('Its slope dH/dF = φ(c − d)/φ(c): the likelihood ratio at c.'),
      B(`Slope ${RC.slope} at c = 0.5; at 0, 1, 2: ${RC.lr.join(', ')}.`),
      B('The ratio rises with c, so the thread bows: steep, then flat.'),
    ] }),
    sc({ id: 'gold', title: 'Gold dust under the thread', model: { text: EQ, up: 0.8 }, beats: [
      B('The area A = ∫ H dF equals P(S > N).', 'ROC area'),
      B('A is the chance a signal grain outranks a noise grain.'),
      B('S − N has mean d and variance 2 (independent), so A = Φ(d/√2).'),
      B(`d′ = 0, 0.5, 1, 2, 3: ${RC.areas.join(', ')}.`),
      B(`Trapezoids under 4000 walls: ${RC.trap}. Our race of ${V.RACE.n} pairs: ${V.RACE.share}.`),
      B('Two intervals, choose the larger: percent correct is this area.', 'two-alternative forced choice'),
    ] }),
    sc({ id: 'cross', title: 'Two threads that cross', model: 'our example: detector B, signal N(0.6, 2²)', beats: [
      B(`Detector A: d = 1, area ${X.areaA}. Detector B: a wide signal, area ${X.areaB}.`),
      B(`Yet their threads cross, at F = ${X.at}.`),
      B(`At F = 0.01, B hits ${X.lowB} against A's ${X.lowA}; at 0.5, A wins.`),
      B('The area weighs every wall alike; a real use stands at one.'),
      B('Vigilance in an ART network is such a wall, trading two errors (c09).'),
    ] }),
    sc({ id: 'place', title: 'Place the wall', model: 'd = 1; priors and costs on your dials', hold: { at: 13.6, id: 'place' }, beats: [
      B('Your turn: dial how rare the signal is, and what a miss costs.', 'optimal criterion'),
      B('Then slide the wall to its best place, within 0.001.'),
      B(`Prior 0.2, equal costs: the best wall ${OP.rare}, correct ${OP.accOpt}.`),
      B(`The midpoint scores ${OP.accMid}; always saying no, ${OP.accNo}.`),
    ] }),
    sc({ id: 'wall', title: 'The wall left standing', model: EQ, beats: [
      B('Where should the wall stand? That depends on what we want.'),
      B('Rare signals push it up; costly misses pull it down.'),
      B('A forced choice between two trials needs no wall at all.'),
      B('And in a brain: does attention move the wall, or the heaps?'),
      B('Two dives: the ideal observer, and detection in the brain.'),
    ] }),
    sc({ id: 'coda', title: 'Figure and Ground', dur: 11.4, beats: [
      B('Figure: belief is a share of a sieved pile. Ground: caution is a wall.'),
      B('Next: rf16, psychophysics: thresholds, Weber, Fechner and contrast.'),
      B('Prepares c01, c07, c08, c09 and c12.'),
    ].map((b, i) => ({ ...b, at: [0.4, 3.8, 7.4][i] })) }),
  ],
}));

export const INDEX = indexOf(PLAY);

export const CREDIT = Object.freeze({
  text: 'Standard mathematics in our own words: Bayes\' rule and its odds form, base rates counted as people, conditional independence, explaining away, the equal-variance detection model, d′ and the criterion, the ROC, its slope and area, worked from our own synthesis; Stanford Encyclopedia of Philosophy, Bayes\' Theorem; D. Heeger, Signal Detection Theory (open lecture notes, NYU); C. Micheyl and H. Dai, A general area theorem for the same-different paradigm (2008, open on PubMed Central), for Green\'s theorem that the ROC area is the forced-choice score; on Wikipedia (CC BY-SA 4.0), Base rate fallacy, Receiver operating characteristic; how a sieve is built: Wikipedia, Sieve (a wooden rim and a woven mesh)',
  href: 'https://plato.stanford.edu/entries/bayes-theorem/',
  note: 'No text or figure of Conscious Mind, Resonant Brain is reproduced. Every number on screen is computed by the foundations cores detection.js and prob.js and the station\'s own computations; the test (1 ill in 100, passing 0.9 and 0.05), the burglar and quake model, the wide signal heaps and the seeded marble race are examples, labelled on screen. Every heap holds its grains at the quantiles of its bell, so the grains beyond the wall are the computed share.',
});

export const CAST = Object.freeze([
  part('Bayes and base rates', 'sieve', 'iron', 'sieve',
    'a sieve of woven iron mesh in a beech rim on three legs: 100 dark and 9900 pale grains poured in, 90 dark and 495 pale fall into the glass jar, whose dark share is the computed posterior 0.1538', 'a turned wooden rim, an iron mesh woven both ways, three wooden legs, a glass jar below',
    'rf15.sieve', 'A real sieve passes grains by their size, every time, not by chance; and poured a second time, the same grains pass the same mesh, so the dark share stops rising: tests that share a cause of error are not independent.'),
  part('a population', 'sand', 'sand', 'count',
    'two heaps of sand, pale and dark, drawn to the volumes of 9900 and 100 grains, and the jar\'s grains counted one by one: 90 dark among 585', 'sand grains on the floor and in the jar',
    'rf15.sieve', 'Grains do not differ in kind the way people do: a person may be half ill or ill in a way the test cannot see, while a grain is simply dark or pale.'),
  part('explaining away', 'bell', 'brass', 'bell',
    'a bronze bell in a wooden frame with two ropes tied to its crown, one for each cause; the board shows the burglar\'s chance rising to 0.5654 when the bell rings and falling to 0.0303 when the quake rope is known to be pulled', 'props.bell in its frame, two ropes to iron cleats on wooden posts',
    'rf15.sieve', 'A rope either pulls or not, and anyone can see which; a cause in the world is hidden, and the whole point of the inference is that nobody sees which rope moved.'),
  part('the detection model', 'salt', 'salt', 'heaps',
    'two lanes of salt in a stone tray, a pale heap and a tinted heap each holding its grains at the quantiles of its bell; grains beyond the glass wall change colour, so their count is the computed hit and false-alarm rate', 'a stone tray with rims, salt grains in two lanes',
    'rf15.heaps', 'The internal values are not grains lying still in a heap: each trial draws one value afresh; and when the tinted heap is spread twice as wide, two wall positions give two different d′ (0.5000 and 1.2500).'),
  part('the criterion', 'wall', 'glass', 'heaps',
    'a glass pane standing across both lanes on a stone sill, slid to the computed criterion: its position from the noise mean, 0.9945 for (0.84, 0.16), and from the midpoint, 0.0000', 'a glass pane on a stone sill',
    'rf15.heaps', 'A wall is a sharp line everywhere along its length; a real observer\'s criterion wobbles from trial to trial, which adds noise the model counts as part of the heaps.'),
  part('the ROC', 'thread', 'thread', 'thread',
    'a quill tied by a thread to the top of the sliding wall draws on the board, false alarms across and hits up, the computed curve (F(c), H(c)); gold dust under it fills the computed area Φ(d/√2) = 0.7602', 'a thread, a quill with a wax vane, gold grains on the board',
    'rf15.thread', 'Two threads from two detectors cross: the gold under each cannot say which to use, because what a miss and a false alarm cost is nowhere on the board.'),
]);
