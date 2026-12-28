/**
 * Film rf14 of the CMRB foundations (book cmrbf), "Probability, distributions, the Gaussian and surprise": the screenplay (pure
 * data), its index, credit and cast. Plan: docs/rebuild/cmrbf-study/01-PALACE-PLAN.md section 4 (rf14) and coverage/s4.json;
 * the narration is in our own words from the station's synthesis. Every number in a caption is computed (./rf14-values.js).
 * Captions stand 3.4 s apart; the sets are written on the same grid (T5, T6 below).
 *
 *   tray      the sample space, events, the axioms; 6/36 = 0.1667; the tent of sums                         (ch14.A.1)
 *   fences    complement 0.8333; inclusion-exclusion 9 = 6 + 6 − 3                                            (A.1)
 *   throws    independence; 0.5177 against 0.4914; the gamblers' 0.6667; disjoint is not independent          (A.2)
 *   birthday  23 people 0.5073, 22 0.4757; 253 pairs; seasons raise it to 0.50901                            (A.2)
 *   tilt      conditioning: 0.3333 and 0.6667; two children 1/3; the loaded die                              (A.3)
 *   beam      random variable, expectation 3.5000, variance 2.9167                                           (B.1, B.3)
 *   sums      linearity; variances add only when independent: 5.8333, 11.6667, 0.0000                         (B.1)
 *   binomial  C(10, 5) = 252, 0.2461, 0.0547, mean 5, variance 2.5; the Cauchy beam 0.0635                  (B.2, B.3)
 *   bell      the Gaussian: 0.3989, √(2π) = 2.5066, 0.6827 0.9545 0.9973, FWHM 2.3548σ, Φ(1) = 0.8413          (C.1)
 *   pegboard  ten rows 0.0010 … 0.2461; gap 0.0062, 0.0022; 0.8644 against 0.8643 and 0.8413; the trapdoor    (C.2, C.3)
 *   build     the hold: Build the bell
 *   fog       the bridge: standard error, surprisal, bits, entropy; the two dives
 *   coda      Figure and Ground; next station; the cmrb stations this prepares
 */
import { indexOf, part } from '../../../dive-kit.js';
import { fr } from './rf01-play.js';
import { keyed as kd, gateLabels as gl } from './rf06-play.js';
import * as V from './rf14-values.js';

const at = (t, pos, look, span = 11.5) => ({ at: t, pos, look, span });
/** The caption grid: five or six captions 3.4 s apart. */
export const T5 = Object.freeze([0.4, 3.8, 7.2, 10.6, 14.0]); export const T6 = Object.freeze([...T5, 17.4]); export const T4 = Object.freeze(T5.slice(0, 4));
/** What a phone frames at each caption: o, p or q (objects or the board) or s (the slate), one letter per beat. */
const TRAYF = fr([-3.6, -1.45, 0.5], 3.6); const BOARD = fr([-0.45, -0.5, -0.1], 3.0); const BEAMF = fr([-3.45, -0.75, 0.25], 3.9);
const RINGF = fr([-3.6, -1.35, 0.3], 3.2); const PEGF = fr([-3.45, -0.45, 0.1], 3.4); const KIDS = fr([-0.7, -1.25, 0.6], 3.0);
export const OBJ = Object.freeze({
  tray: { o: TRAYF, p: BOARD }, fences: { o: TRAYF, p: BOARD }, throws: { o: TRAYF, p: BOARD }, birthday: { o: RINGF, p: BOARD }, tilt: { o: TRAYF, p: KIDS },
  beam: { o: BEAMF, p: BOARD }, sums: { o: BEAMF, p: BOARD }, binomial: { o: BEAMF, p: BOARD }, bell: { o: PEGF, p: BOARD }, pegboard: { o: PEGF, p: BOARD },
  build: { o: PEGF, p: BOARD }, fog: { o: PEGF }, coda: { o: PEGF },
});
export const PAT = Object.freeze({
  tray: 'oososp', fences: 'sosos', throws: 'osoppo', birthday: 'osppo', tilt: 'ososps',
  beam: 'oosop', sums: 'opsoo', binomial: 'ossppp', bell: 'pspps', pegboard: 'oppppo', build: 'oooo', fog: 'ooooo', coda: 'ooo',
});
export const keyed = (play) => kd(play, OBJ, PAT);
export const gateLabels = (sets, play) => gl(sets, play, OBJ, PAT);

const first = { dur: 3.0, stagger: 0.6, lift: 0.8 };
const step = (t) => ({ at: t, dur: 1.0, stagger: 0.2 });
const shotsOf = (beats) => beats.map((b, i) => (i ? step(b.at) : { at: b.at, ...first }));
const level = (dur) => [at(0, [0.0, 0.9, 10.2], [0.1, -0.3, 0]), at(dur, [0.3, 1.0, 9.9], [0.2, -0.3, 0])];
const high = (dur) => [at(0, [-0.3, 4.6, 8.3], [-0.2, -1.2, -0.3]), at(dur, [-0.1, 4.7, 8.1], [-0.1, -1.2, -0.3])];
const timed = (o) => { const n = o.beats.length; const T = n === 6 ? T6 : n === 5 ? T5 : T4; return { ...o, beats: o.beats.map((b, i) => ({ ...b, at: T[i] ?? b.at })), dur: o.dur ?? (n === 6 ? 21 : n === 5 ? 17.6 : 14.8) }; };
const sc = (o0) => { const o = timed(o0); return { ...o, shots: shotsOf(o.beats), camera: o.camera ?? (o.high ? high(o.dur) : level(o.dur)) }; };
const B = (say, concept) => (concept ? { at: 0, say, concept } : { at: 0, say });
const DICE = 'two fair dice, told apart by colour';

export const PLAY = Object.freeze(keyed({
  id: 'rf14',
  title: 'Probability, distributions, the Gaussian and surprise',
  scenes: [
    sc({ id: 'tray', high: true, title: 'Every outcome in one tray', model: DICE, beats: [
      B('The sample space Ω: all 36 ordered pairs of two dice.', 'sample space'),
      B('An event is a set of outcomes: a wax fence round some pairs.', 'event'),
      B('Axioms: P(A) ≥ 0, P(Ω) = 1, and disjoint events add.', 'axioms of probability'),
      B('Equally likely pairs turn probability into counting: inside over 36.'),
      B(`Six pairs sum to 7: P = 6/36 = ${V.TRAY.p7}.`),
      B('Sums 2 to 12 arise in 1 to 6 to 1 ways: a tent.'),
    ] }),
    sc({ id: 'fences', high: true, title: 'Two fences that overlap', model: DICE, beats: [
      B('A and not-A are disjoint and fill Ω: P(not A) = 1 − P(A).'),
      B(`Not a seven: 1 − ${V.TRAY.p7} = ${V.TRAY.notSeven}.`),
      B(`A: the first die shows 6. B: the sum is at least 10.`),
      B(`Overlap ${V.TRAY.ab}, union ${V.TRAY.aub} = ${V.TRAY.a} + ${V.TRAY.b} − ${V.TRAY.ab}: the overlap counted once.`),
      B('The same rule holds for all 4096 pairs of events of one die.'),
    ] }),
    sc({ id: 'throws', high: true, title: 'Four throws against twenty-four', model: 'one seeded run of throws: our example', beats: [
      B('Independent: P(A and B) = P(A)P(B). One tells nothing of the other.', 'independence'),
      B(`Both dice even: ${V.TRAY.even} of 36 = ${V.TRAY.pEven} = ½ × ½.`),
      B('At least one six in four throws: 1 − (5/6)⁴, by the complement.'),
      B(`That is ${V.THROW.six4}; one double six in 24 throws, ${V.THROW.dbl24}.`),
      B(`Adding chances gives 4/6 and 24/36, both ${V.THROW.naive}: overlaps counted twice.`),
      B('Disjoint is not independent: disjoint events rule each other out.'),
    ] }),
    sc({ id: 'birthday', high: true, title: 'Twenty-three figures and their threads', model: 'birthdays independent, all 365 days equally likely', beats: [
      B('Do two of 23 people share a birthday? Count the complement.'),
      B('All differ with chance (365/365)(364/365)…(343/365), independent and uniform.'),
      B(`So a shared day has ${V.BDAY.p23} at 23 people, ${V.BDAY.p22} at 22.`),
      B(`Pairs, not people: 23 × 22/2 = ${V.BDAY.pairs} threads, each a small chance.`),
      B(`Seasonal births only raise it: ${V.BDAY.season} against ${V.BDAY.plain}.`),
    ] }),
    sc({ id: 'tilt', high: true, title: 'Tipping the tray', model: DICE, beats: [
      B('Learning B rules out every outcome outside B.', 'conditional probability'),
      B('P(A | B) = P(A and B)/P(B), if P(B) > 0: recount inside B.'),
      B(`First die 6 keeps ${V.COND.inB} pairs; ${V.COND.both} sum to 11 or more: ${V.COND.aGivenB}.`),
      B(`Reversed: of ${V.COND.inA} pairs summing 11 up, ${V.COND.both} start with 6: ${V.COND.bGivenA}.`),
      B('Two children, at least one a boy: BB, BG, GB remain. Both boys: 1/3.'),
      B('Load a die and the cells grow unequal: counting fails, the axioms hold.'),
    ] }),
    sc({ id: 'beam', title: 'A balance for one die', model: 'one fair die', beats: [
      B('A random variable gives each outcome a number: here, the face.', 'random variable'),
      B('E[X] = Σ x p(x): the fulcrum where the weighted beam balances.', 'expectation'),
      B(`A fair die balances at ${V.BEAM.mean}, a value it never shows.`),
      B('Var(X) = E[(X − μ)²] = E[X²] − μ²: the spread about the fulcrum.', 'variance'),
      B(`${V.BEAM.sq} − 3.5² = ${V.BEAM.var}, exactly 35/12.`),
    ] }),
    sc({ id: 'sums', title: 'Two dice on one beam', model: 'two fair dice', beats: [
      B('E[X + Y] = E[X] + E[Y], however X and Y are tied.'),
      B(`Two dice balance at ${V.BEAM.twoMean}; if independent, variances add: ${V.BEAM.twoVar}.`),
      B('Var(X+Y) = Var X + Var Y + 2Cov(X, Y); independence: Cov = 0.'),
      B(`The same die twice: ${V.BEAM.sameVar}. Opposite faces, Y = 7 − X: ${V.BEAM.oppVar}.`),
      B('Tie two weights with thread: their swings no longer simply add.'),
    ] }),
    sc({ id: 'binomial', title: 'Ten tosses on the beam', model: 'ten fair tosses', beats: [
      B('n independent trials, each a success with probability p.', 'binomial distribution'),
      B('One sequence with k successes: pᵏ(1 − p)ⁿ⁻ᵏ; there are C(n, k).'),
      B(`Ten fair tosses: C(10, 5) = ${V.BIN.c105}, so P(5) = 252/1024 = ${V.BIN.s5}.`),
      B(`P(at least 8) = (45 + 10 + 1)/1024 = ${V.BIN.ge8}.`),
      B(`Ten single trials give mean np = ${V.BIN.mean}, variance np(1 − p) = ${V.BIN.var}.`),
      B(`A Cauchy beam never balances: P(|X| > 10) = ${V.BIN.cauchy}, and no mean.`),
    ] }),
    sc({ id: 'bell', title: 'The bell drawn in chalk', beats: [
      B(`Gaussian density φ(x) = exp(−x²/2)/√(2π), peak ${V.BELL.peak}.`, 'Gaussian'),
      B(`Square the area, turn polar, get 2π: so √(2π) = ${V.BELL.root}.`),
      B(`Within 1, 2, 3 σ of the mean: ${V.BELL.w.join(', ')}.`),
      B(`Half the peak at ±${V.BELL.half}σ: full width ${V.BELL.fwhm}σ.`),
      B(`Φ(z), the area left of z: Φ(1) = ${V.BELL.phi1}.`),
    ] }),
    sc({ id: 'pegboard', title: 'Salt through the pegboard', model: { text: 'our seeded run of 240 grains', up: 0.62 }, beats: [
      B('Each grain makes ten independent left-or-right bounces.'),
      B(`The bins are binomial: ${V.BIN.row[0]} … ${V.BIN.row[5]} … ${V.BIN.row[10]}.`),
      B('Independent steps of finite variance: their sum becomes a bell.', 'central limit theorem'),
      B(`Largest gap to the outline: ${V.PEG.gap10} at 10 rows, ${V.PEG.gap20} at 20.`),
      B(`At most 55 of 100: exact ${V.PEG.exact}; normal ${V.PEG.corr}, or ${V.PEG.raw} uncorrected.`),
      B('Swap a row for a trapdoor that flings grains far: no bell.'),
    ] }),
    sc({ id: 'build', title: 'Build the bell', hold: { at: 13.6, id: 'build' }, beats: [
      B('Your turn: dial the rows of nails and each nail\'s bias.'),
      B('Make the bins match the chalk bell to within 0.005.'),
      B('Then bias every nail to 0.9 and match it again.'),
      B('A lopsided step needs far more summands to forget itself.'),
    ] }),
    sc({ id: 'fog', title: 'The pegboard through fog', beats: [
      B('Seen through fog, one look at the heap is noisy.'),
      B('Average n independent looks: the noise falls to σ/√n.', 'standard error'),
      B('An outcome of chance p carries −log₂ p of surprise.', 'surprisal'),
      B('Counted in bits: one bit is one fair yes-or-no door.', 'bit'),
      B('Entropy is the average surprise: the doors needed on average.', 'entropy'),
    ] }),
    sc({ id: 'coda', title: 'Figure and Ground', dur: 11.4, beats: [
      B('Figure: a share of a known tray. Ground: a bell from many pushes.'),
      B('Next: rf15, Bayes\' rule and signal detection.'),
      B('Prepares c01, c07, c12, c21 and c22.'),
    ].map((b, i) => ({ ...b, at: [0.4, 3.8, 7.4][i] })) }),
  ],
}));

export const INDEX = indexOf(PLAY);

export const CREDIT = Object.freeze({
  text: 'Standard mathematics in our own words: sample spaces and the axioms, inclusion-exclusion, independence and the complement trick, the birthday count, conditioning, expectation and variance, the binomial, the Gaussian and the central limit theorem, worked from our own synthesis; C. Grinstead and J. L. Snell, Introduction to Probability, section 9.1 (open textbook, LibreTexts); OpenStax, Introductory Statistics 2e, section 7.1 (open textbook); Stanford Encyclopedia of Philosophy, Interpretations of Probability; on Wikipedia (CC BY-SA 4.0), Galton board, Birthday problem, Central limit theorem; how a Galton board is built: a picture-frame build (f-ilic.github.io) and plinko guides on peg spacing',
  href: 'https://stats.libretexts.org/Bookshelves/Probability_Theory/Introductory_Probability_(Grinstead_and_Snell)',
  note: 'No text or figure of Conscious Mind, Resonant Brain is reproduced. Every number on screen is computed by the foundations cores prob.js and chance.js and the station\'s own computations; the dice, tosses, the seeded run of 240 grains and the seasonal swing of births are examples, labelled on screen. Every weight hangs as heavy as its probability, every beam tilts by its computed torque, every heap holds the share its bin is due.',
});

export const CAST = Object.freeze([
  part('the sample space and events', 'tray', 'stone', 'tray',
    'a stone tray of 36 compartments, each holding one ordered pair of dice; a wax fence round the six pairs summing to 7 holds the computed share 6/36 = 0.1667', 'a stone floor and four rims, 72 stone dice with dark pips, chalk numerals for the two dice',
    'rf14.tray', 'A pair is shown loaded (one die rust-red, heavier on one face): the compartments are still equal, but the outcomes are not, so counting compartments no longer gives probabilities, though the axioms hold.'),
  part('an event', 'picket fence', 'wax', 'fences',
    'wax strips standing round the pairs of an event: first die 6 (6 pairs), sum at least 10 (6 pairs), their overlap (3) and union (9) counted on the tray', 'two wax bands on the tray floor',
    'rf14.fences', 'A fence on a tray can only hold whole compartments; an event on a continuous line, a voltage or a position, has no compartments to fence and each single point has probability zero.'),
  part('independent trials', 'die', 'stone', 'throws',
    'one seeded run: four single dice for four throws of one die, then 24 pairs for 24 throws of two, while the board plots the computed 1 − (5/6)ⁿ and 1 − (35/36)ⁿ reaching 0.5177 and 0.4914', 'stone dice with dark pips laid in the tray',
    'rf14.tray', 'A run of real throws shows what happened once; the chances on the board belong to the process and no single run can show them.'),
  part('expectation and variance', 'balance', 'brass', 'beam',
    'a brass beam with stone weights hung at the faces 1 to 6, each as heavy as 1/6; the knife edge under 3.5000 holds it level, and slid elsewhere the beam tilts by the computed torque', 'a stone foot, a brass post with an iron knife edge, a brass beam with iron ticks, stone weights on brass wires',
    'rf14.beam', 'Two weights tied together by a red thread: the swings of dependent variables do not add; and the Cauchy beam\'s fulcrum, chasing a running mean, never comes to rest.'),
  part('the central limit theorem', 'pegboard', 'salt', 'pegboard',
    'salt from a brass funnel through ten rows of brass pegs, each grain on its own seeded walk, landing in eleven bins whose exact shares 0.0010 … 0.2461 … 0.0010 the chalk Gaussian outline follows within 0.0062', 'rf12\'s pegboard: wooden back and feet, brass pegs and funnel, a shelf and slats',
    'rf14.pegboard', 'Real grains bump each other and the pegs unevenly, so their bounces are not independent; and one row turned into a trapdoor that flings a grain far makes a heavy tail that no number of rows rounds into the bell.'),
]);
