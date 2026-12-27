/**
 * Film rf05 of the CMRB foundations (book cmrbf), "Simulating change: Euler, Runge-Kutta and the stable step": the screenplay
 * (pure data), its index, credit and cast. Plan: docs/rebuild/cmrbf-study/01-PALACE-PLAN.md section 4 (rf05) and
 * coverage/s1.json; the narration is in our own words from phase3/ch05.md. Every number in a caption is computed
 * (./rf05-values.js).
 *
 *   stones     Euler's step from the tangent line; dx/dt = −x, dt = 0.1: 0.9¹⁰ = 0.348678 against 0.367879       (ch05.A.1)
 *   curve      (1 − 1/n)ⁿ → e⁻¹; the convex path and the low tangent; one stride's slip 0.004837 ≈ dt²/2        (ch05.A.1, A.2)
 *   halving    errors 0.019201, 0.009394, 0.004647; ratios 2.044, 2.021; order 1; what spoils the ratio           (ch05.A.2)
 *   compasses  RK4's four looks on one enlarged stride; weights 1, 2, 2, 1; Simpson; ghosts never stood on          (ch05.B.1)
 *   sixteen    0.367879774; errors 3.332 × 10⁻⁷, 1.998 × 10⁻⁸, ratio 16.68; the factor is e^z's series to z⁴     (ch05.B.1)
 *   cost       equal cost: 0.004647 against 3.332 × 10⁻⁷, 13,945 times; 1.78×; smoothness                          (ch05.B.2)
 *   bucket     factor 1 − A dt; A = 10: −0.50 (0.0010), −1.00 (1.0000), −1.50 (57.6650)                         (ch05.C.1)
 *   limit      dt < 2/A; RK4 to z = −2.7853, dt < 0.27853; 0.27 and 0.28 iterated; explicit means finite         (ch05.C.2)
 *   dial       the hold: Find the stable step (Euler 0.19, RK4 0.27 on the grid)                                  (ch05.C.1, C.2)
 *   walk       fixed-step RK4 in CMRB; stiffness, implicit steps, reduction, trust; the three dives              (bridge)
 *   coda       Figure and Ground; next station; the cmrb stations this prepares
 */
import { indexOf, part } from '../../../dive-kit.js';
import { fr, keyed as kd } from './rf01-play.js';
import * as V from './rf05-values.js';

const at = (t, pos, look, span = 11.5) => ({ at: t, pos, look, span });
/** What a phone frames per scene: the object (o) or the slate (s), one letter per beat. */
const SL = fr([-2.85, -0.55, 0], 6.0); const CK = fr([-2.75, -0.7, 0], 6.0);
export const OBJ = Object.freeze({
  stones: SL, curve: SL, halving: SL, compasses: fr([-3.3, -0.5, 0], 5.0), sixteen: SL, cost: SL,
  bucket: CK, limit: fr([-2.85, -0.7, 0], 5.8), dial: fr([-0.9, -0.3, 0], 4.8), walk: fr([-2.6, -0.5, 0], 6.4), coda: fr([-2.6, -0.5, 0], 6.4),
});
export const PAT = Object.freeze({
  stones: 'soooo', curve: 'sooso', halving: 'oosss', compasses: 'oooso', sixteen: 'ossss', cost: 'sooss',
  bucket: 'soooo', limit: 'sooso', dial: 'oooo', walk: 'ooooooo', coda: 'ooo',
});
export const keyed = (play) => kd(play, OBJ, PAT);
const first = { dur: 3.0, stagger: 0.6, lift: 0.8 };
const step = (t) => ({ at: t, dur: 1.0, stagger: 0.2 });
const shotsOf = (beats) => beats.map((b, i) => (i ? step(b.at) : { at: b.at, ...first }));
const level = (dur) => [at(0, [0.0, 0.9, 10.2], [0.1, -0.3, 0]), at(dur, [0.3, 1.0, 9.9], [0.2, -0.3, 0])];
const sc = (o) => ({ ...o, shots: shotsOf(o.beats), camera: o.camera ?? level(o.dur) });
const B = (t, say, concept) => (concept ? { at: t, say, concept } : { at: t, say });
const BK = V.BUCKET;
const EX = 'our example: dx/dt = −x from x = 1';

export const PLAY = Object.freeze(keyed({
  id: 'rf05',
  title: 'Simulating change: Euler, Runge-Kutta and the stable step',
  scenes: [
    sc({ id: 'stones', dur: 21, title: 'Stones laid by compass', model: `${EX}, dt = 0.1`, beats: [
      B(0.4, 'Euler\'s method: xₙ₊₁ = xₙ + dt f(tₙ, xₙ), one tangent stride.', 'Euler\'s method'),
      B(4.4, 'The compass reads the slope at the stone; the stride follows it.'),
      B(8.4, 'On dx/dt = −x with dt = 0.1, each stride multiplies by 0.9.'),
      B(12.6, `Ten strides: 0.9¹⁰ = ${V.EU01}, against e⁻¹ = ${V.TRUE1}.`),
      B(16.8, 'No glance ahead: only the slope at the stone it stands on counts.'),
    ] }),
    sc({ id: 'curve', dur: 21, title: 'Below the bending path', model: EX, beats: [
      B(0.4, `n strides of 1/n: (1 − 1/n)ⁿ → e⁻¹; n = 1000 gives ${V.N1000}.`),
      B(4.4, 'The true path bends upward, so every tangent runs below it.'),
      B(8.4, 'Each stone lands low, and never climbs back to the path.'),
      B(12.6, `One stride's slip: e⁻⁰·¹ − ${V.AFTER1} = ${V.LOCAL}, near dt²/2 = ${V.HALF_SQ}.`, 'local and global error'),
      B(16.8, 'T/dt slips of size dt² pile up: the global error grows like dt.'),
    ] }),
    sc({ id: 'halving', dur: 21, title: 'Halve the stride', model: EX, beats: [
      B(0.4, `Errors at t = 1 for dt = 0.1, 0.05, 0.025: ${V.EU_ERR.join(', ')}.`, 'step halving'),
      B(4.4, `Each halving divides the error by ${V.EU_RAT[0]}, then by ${V.EU_RAT[1]}.`),
      B(8.4, 'If error ≈ C dtᵖ, halving divides it by 2ᵖ: Euler has order 1.', 'order of accuracy'),
      B(12.6, 'With large steps the next term, of size dt², bends the ratio.'),
      B(16.8, 'With tiny steps, rounding of about 10⁻¹⁶ a step takes over.'),
    ] }),
    sc({ id: 'compasses', dur: 21, title: 'Four compasses on one stride', model: 'our example: one stride of 0.5 from x = 1, enlarged', beats: [
      B(0.4, 'Runge–Kutta 4: the walker reads four compasses before each stride.', 'Runge-Kutta 4'),
      B(4.4, 'k₁ at the start; k₂ at the midpoint, reached along k₁.'),
      B(8.4, 'k₃ at the midpoint again, along k₂; k₄ at the end, along k₃.'),
      B(12.6, 'Stride along (k₁ + 2k₂ + 2k₃ + k₄)/6: the midpoint counts double.'),
      B(16.8, 'With f of t alone, this is Simpson\'s rule. Ghosts are never stood on.'),
    ] }),
    sc({ id: 'sixteen', dur: 21, title: 'Halve it, divide by sixteen', model: `${EX}, dt = 0.1`, beats: [
      B(0.4, `Checked against e⁻¹: RK4 at dt = 0.1 gives ${V.RK_X}.`, 'closed-form check'),
      B(4.4, `Errors ${V.RK_ERR[0]} and, at dt = 0.05, ${V.RK_ERR[1]}.`),
      B(8.4, `Ratio ${V.RK_RAT}, near 2⁴ = 16: fourth order, once dt is small.`),
      B(12.6, 'Per step RK4 multiplies by 1 + z + z²/2 + z³/6 + z⁴/24.'),
      B(16.8, `That is eᶻ to z⁴: at z = −0.1, ${V.AMP01} against ${V.EXP01_7}.`),
    ] }),
    sc({ id: 'cost', dur: 21, title: 'Are four looks worth it?', model: EX, beats: [
      B(0.4, 'Equal cost: both methods get four slope readings per 0.1.', 'cost'),
      B(4.4, `Euler, dt = 0.025: error ${V.EQ_SHOW.euler}. RK4, dt = 0.1: ${V.EQ_SHOW.rk4}.`),
      B(8.4, `At the same cost RK4 is ${V.EQ_SHOW.gain} times more accurate.`),
      B(12.6, `Ten times the accuracy costs Euler 10× the steps, RK4 ${V.TENTH}×.`),
      B(16.8, 'Only on smooth laws: a switch inside a step drops RK4 toward order 1.'),
    ] }),
    sc({ id: 'bucket', dur: 21, title: 'The overcorrected cistern', model: 'our example: A = 10, ten checks', beats: [
      B(0.4, 'On dx/dt = −A x each Euler step multiplies by 1 − A dt.', 'stability of a step'),
      B(4.4, `A = 10, dt = 0.15: factor ${BK[0].f}; ten checks leave ${BK[0].x10}.`),
      B(8.4, `dt = 0.2: factor ${BK[1].f}; it swings between ±1 forever: ${BK[1].x10}.`),
      B(12.6, `dt = 0.25: factor ${BK[2].f}; ten checks reach ${BK[2].x10}.`),
      B(16.8, 'The true decay never swings: the swings are the method\'s, not the law\'s.'),
    ] }),
    sc({ id: 'limit', dur: 21, title: 'The stability limit', model: 'our example: A = 10, two hundred RK4 steps', beats: [
      B(0.4, 'Decay needs |1 − A dt| < 1, so Euler needs dt < 2/A.', 'stability limit'),
      B(4.4, `RK4's factor stays inside 1 down to z = ${V.RK_LIMIT}: dt < ${V.RK_EDGE}.`),
      B(8.4, `200 steps: dt 0.27 shrinks to ${V.RK_027}; 0.28 grows to ${V.RK_028}.`),
      B(12.6, 'An explicit method multiplies by a polynomial: its limit is always finite.'),
      B(16.8, 'Telltale: a swing two steps long, gone when the step is halved.'),
    ] }),
    sc({ id: 'dial', dur: 17, title: 'Find the stable step', hold: { at: 14.6, id: 'step' }, beats: [
      B(0.4, 'Your turn: two dials set Euler\'s step and RK4\'s, on dx/dt = −10x.'),
      B(4.4, 'Find each method\'s largest step, in hundredths, whose swings still die.'),
      B(8.4, 'Try dt = 0.2 for Euler: a swing that never dies.'),
      B(12.6, 'Both limits are finite; RK4\'s lies further out.'),
    ] }),
    sc({ id: 'walk', dur: 29, title: 'The walker at the foot of the slope', beats: [
      B(0.4, 'CMRB\'s films step by fixed RK4, the step stated. Dive one checks it.'),
      B(4.4, 'Stiffness: one fast rate forces tiny steps on a slow path. Dive two.', 'stiffness'),
      B(8.4, 'An implicit step takes the slope at the end, and cannot explode on decay.', 'implicit step'),
      B(12.4, 'Or set the fast part at its balance: a quasi-steady reduction.', 'quasi-steady reduction'),
      B(16.4, 'Trust needs checks, such as an invariant the exact law keeps. Dive three.', 'invariant'),
      B(20.4, 'Determinism: the same inputs give the same numbers, bit for bit.', 'determinism'),
      B(24.4, 'A capture that only rounding produces is an artefact, and is labelled so.', 'artefact'),
    ] }),
    sc({ id: 'coda', dur: 13, title: 'Figure and Ground', beats: [
      B(0.4, 'Figure: if every stride errs, can a simulation be trusted?'),
      B(4.4, 'Ground: it is true to its model, within an error halving measures.'),
      B(8.6, 'Next: rf06, vectors. Prepares c02, c03, c09, c20 and c22.'),
    ] }),
  ],
}));

export const INDEX = indexOf(PLAY);

export const CREDIT = Object.freeze({
  text: 'Standard numerical analysis in our own words: Euler\'s method from the tangent line, local and global error and the order measured by halving, the classical Runge–Kutta method and its link to Simpson\'s rule, equal-cost comparison, and the stability limit of a step, worked from our own synthesis; OpenStax Calculus Volume 2, section 4.2 (CC BY-NC-SA 4.0); on Wikipedia, Euler method, Runge–Kutta methods and Stiff equation (CC BY-SA 4.0)',
  href: 'https://openstax.org/books/calculus-volume-2/pages/4-2-direction-fields-and-numerical-methods',
  note: 'No text or figure of Conscious Mind, Resonant Brain is reproduced. Every number on screen is computed by the foundations cores ode.js and rf05-film.js; the law dx/dt = −x, the enlarged stride of 0.5 and the rate A = 10 are our examples, labelled on screen. The slope\'s crest is the exact solution; each stone stands at the height the method computed.',
});

export const CAST = Object.freeze([
  part('Euler', 'stepping stones', 'stone', 'stones',
    'each stone is xₙ at tₙ, set one stride dt along the slope the compass read at the last stone; the gap to the chalk crest is the error: 0.348678 against 0.367879 after ten strides', 'stepping stones on wooden posts before a sand slope whose crest is drawn in chalk, threads from stone to stone, a brass compass on the last stone',
    'rf05.stones', 'The walker glances ahead to the next stone and is stopped: Euler looks only at the last stone.'),
  part('RK4', 'compass', 'brass', 'compasses',
    'four compasses read the slope at the start, twice at the midpoint and at the end of a tentative stride; the stone is laid along their weighted average 1, 2, 2, 1 and lands on the crest', 'four brass compasses, three on iron posts over dotted ghost stones, one on the stone at the start',
    'rf05.compasses', 'The ghost stones are drawn dotted: the walker never stands there; and a caption notes the 16 holds only once the step is small enough.'),
  part('step stability', 'bucket', 'water', 'bucket',
    'the water\'s gap from the brass mark is x; each check corrects it by A dt times the gap: factors −0.50, −1.00, −1.50, the last cistern slopping over the rim', 'three open water columns on stone feet with brass rings at the mark, an hourglass timing the checks',
    'rf05.bucket', 'The true decay is drawn as a smooth chalk curve that never oscillates: the swings are the method\'s, not the law\'s.'),
  part('the stability limit', 'cistern', 'glass', 'limit',
    'two cisterns stepped by RK4 at dt = 0.27 and 0.28: the first settles to its mark, the second swings ever wider until it spills (84 after 200 steps)', 'two open water columns with brass rings at the mark',
    'rf05.bucket', 'A real worker would see the swings growing and correct less; a method keeps its rule unless it is told to adapt.'),
]);
