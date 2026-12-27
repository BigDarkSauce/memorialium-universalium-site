/**
 * Film rf16 of the CMRB foundations (book cmrbf), "Psychophysics: thresholds, Weber, Fechner and contrast": the screenplay
 * (pure data), its index, credit and cast. Plan: docs/rebuild/cmrbf-study/01-PALACE-PLAN.md section 4 (rf16) and
 * coverage/s4.json; the narration is in our own words from the station's synthesis. Every number in a caption is computed
 * (./rf16-values.js). Captions stand 3.4 s apart (rf15's grid); the sets are written on the same grid.
 *
 *   tide     thresholds as probabilities; Φ((x − 10)/2) at 8, 10, 12, 14; the slope 0.1995                     (ch16.A.1)
 *   noise    why the rise is gradual; a lower wall moves the curve; forced choice, 75 percent at d′ 0.9539       (A.1, A.2)
 *   stones   the staircase: p² = ½, 0.7071; our chain 0.7112 and 0.7081; three down 0.7949; reversals           (A.2)
 *   lapse    a bucket over the wall: tops of 0.9900; our fit σ 2.083; two observers; repeatable thresholds        (A.2, A.3)
 *   candles  difference threshold, Weber's law, fraction, JND 0.2, 2, 20; equal ratios 4.813 JNDs                  (B.1)
 *   count    n = ln(I/I₀)/ln(1 + k): 72.4766, 348.8302; whole steps 72, 348; Fechner's logarithm previewed      (B.2)
 *   dim      the dark light: 0.1 … 20.1; fractions; the square-root region; a saturating cell (c03)              (B.2, B.3)
 *   papers   Weber 0.5000 and Michelson 0.2000 contrast; unchanged at ten times the light                        (D.1)
 *   shadow   L = E R; reflectance shares 0.556, 0.714, 0.556, 0.926; a shadow edge read as paint                 (D.2)
 *   mach     Mach bands on a ramp −0.0107, 0.0041; uniform silenced; the toy at a step, which observers do not see (D.3)
 *   silence  the hold: Silence the uniform light (B/C = n − 1)
 *   ratios   the bridge: why ratios; Fechner, Stevens, the shift property; the two dives
 *   coda     Figure and Ground; next station; the cmrb stations this prepares
 */
import { indexOf, part } from '../../../dive-kit.js';
import { fr } from './rf01-play.js';
import { keyed as kd, gateLabels as gl } from './rf06-play.js';
import * as V from './rf16-values.js';

const at = (t, pos, look, span = 11.5) => ({ at: t, pos, look, span });
/** The caption grid: four, five or six captions 3.4 s apart. */
export const T5 = Object.freeze([0.4, 3.8, 7.2, 10.6, 14.0]); export const T6 = Object.freeze([...T5, 17.4]); export const T4 = Object.freeze(T5.slice(0, 4));
/** What a phone frames at each caption: o (the objects), p (the board) or s (the slate), one letter per beat. */
const SEA = fr([-3.55, -1.15, 0.35], 3.7); const STONES = fr([-3.55, -0.95, 0.25], 4.2); const ROOMS = fr([-3.75, -1.2, 0.1], 4.3);
const TABLE = fr([-3.6, -1.15, 0.3], 3.9); const JARS = fr([-3.9, -0.95, 0.35], 3.7); const BOARD = fr([-0.6, -0.55, -0.1], 3.0);
export const OBJ = Object.freeze({
  tide: { o: SEA, p: BOARD }, noise: { o: SEA, p: BOARD }, stones: { o: STONES, p: BOARD }, lapse: { o: SEA, p: BOARD },
  candles: { o: ROOMS, p: BOARD }, count: { o: ROOMS, p: BOARD }, dim: { o: ROOMS, p: BOARD }, papers: { o: TABLE, p: BOARD },
  shadow: { o: TABLE }, mach: { o: TABLE, p: BOARD }, silence: { o: JARS, p: BOARD }, ratios: { o: ROOMS }, coda: { o: ROOMS },
});
export const PAT = Object.freeze({
  tide: 'opsoos', noise: 'osops', stones: 'oospso', lapse: 'oppps', candles: 'osoopp', count: 'pspps', dim: 'osspps',
  papers: 'oopoo', shadow: 'osooo', mach: 'opsoop', silence: 'oooo', ratios: 'ooooo', coda: 'ooo',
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
const OBSM = 'our model: threshold 10, noise 2';
const TI = V.TIDE; const NO = V.NOISE; const ST = V.STAIR; const LA = V.LAPSE; const CA = V.CANDLES; const CO = V.COUNT; const DI = V.DIM;
const CT = V.CONTRAST; const SH = V.SHARE; const MA = V.MACH; const SI = V.SILENCE;

export const PLAY = Object.freeze(keyed({
  id: 'rf16',
  title: 'Psychophysics: thresholds, Weber, Fechner and contrast',
  scenes: [
    sc({ id: 'tide', title: 'A tide against a sea wall', model: OBSM, beats: [
      B('Is a faint light seen? The same light: sometimes yes, sometimes no.', 'absolute threshold'),
      B('The share of yes rises smoothly with intensity: the psychometric function.', 'psychometric function'),
      B('Our model: P(yes) = Φ((x − 10)/2). The tide is x, the wall 10.'),
      B(`Tides 8, 10, 12, 14: ${TI.ps.join(', ')} of the waves spill.`),
      B('The threshold is the tide at which half the waves spill: 10.'),
      B(`Slope at the midpoint φ(0)/σ = ${TI.slope}: a steep curve, a precise observer.`),
    ] }),
    sc({ id: 'noise', title: 'Why the rise is gradual', model: OBSM, beats: [
      B('Each response is the intensity plus noise; yes means it tops the wall.'),
      B('So P(yes) = P(x + noise > μ) = Φ((x − μ)/σ): this curve.'),
      B(`Lower the wall to 9: yes at 10 rises to ${NO.laxP}; no keener eye.`),
      B('Two intervals, pick the stronger: no wall at all, and chance is ½.'),
      B(`75 percent correct means d′/√2 = ${NO.z75}, so d′ = ${NO.d75}.`),
    ] }),
    sc({ id: 'stones', title: 'Stepping stones down to the threshold', model: 'our run: two down, one up, steps of 0.5', beats: [
      B('A staircase: step down after two right in a row, up after any error.', 'staircase'),
      B('Dry stones were right, wet ones wrong. It settles where down equals up.'),
      B(`Two right in a row: p² = ½, so p = ${ST.target2}.`),
      B(`Our exact chain settles near it: ${ST.at02} on steps of 0.2, ${ST.at005} on 0.05.`),
      B(`Three down settles near p³ = ½: ${ST.three} against ${ST.target3}.`),
      B(`Threshold: the mean of the last eight reversals, ${ST.revMean} in our run.`),
    ] }),
    sc({ id: 'lapse', title: 'A bucket thrown over the wall', model: 'our model: 2 percent of trials answered at random', beats: [
      B('A lapse ignores the stimulus: a blink, a slip, a bucket over the wall.'),
      B(`Lapses split between yes and no: the curve tops out at ${LA.topYN}.`),
      B(`Fit a lapse-free curve to it and σ comes out ${LA.fitSd}, not 2.`),
      B('Two observers can share a threshold yet differ in slope and criterion.'),
      B('Many trials and forced choice make thresholds unusually repeatable measurements.'),
    ] }),
    sc({ id: 'candles', title: 'Candles added to lit rooms', model: 'our example: Weber fraction k = 0.02', beats: [
      B('The difference threshold: the smallest change in a light that is noticed.', 'difference threshold'),
      B('Weber\'s law: that change is a fixed share of the light, ΔI = kI.', 'Weber\'s law'),
      B('The share k is the Weber fraction, the same in every room.', 'Weber fraction'),
      B(`One just noticeable difference: ${CA.jnd[0]} at 10 candles, ${CA.jnd[1]} at 100, ${CA.jnd[2]} at 1000.`, 'just noticeable difference'),
      B(`10 to 11 and 100 to 110: each ${CA.tenth} JNDs. Equal ratios look equal.`),
      B(`100 to 101 is only ${CA.small} JNDs, about a tenth as far.`),
    ] }),
    sc({ id: 'count', title: 'Counting the steps from dark to bright', model: 'our example: from 1 to 1000', beats: [
      B('Climb by JNDs: each step multiplies the light by 1 + k.'),
      B('After n steps I = I₀(1 + k)ⁿ, so n = ln(I/I₀)/ln(1 + k).'),
      B(`From 1 to 1000: ${CO.n01} steps at k = 0.1, ${CO.n002} at 0.02.`),
      B(`Whole steps: ${CO.w01} and ${CO.w002}. For small k, ln(1 + k) ≈ k.`),
      B('If every JND counts as one unit felt: Fechner\'s law, S ∝ ln I.', 'Fechner\'s law'),
    ] }),
    sc({ id: 'dim', title: 'The dimmest room', model: 'our example: dark light 5, k = 0.02', beats: [
      B('Near darkness Weber\'s law fails: a dark room still needs a finite step.'),
      B('A patch: ΔI = k(I + I₀), as if an inner dark light glowed.'),
      B(`JND at 0, 1, 10, 100, 1000: ${DI.jnd.join(', ')}.`),
      B(`The fraction ΔI/I at 1, 10, 100, 1000: ${DI.frac.join(', ')}.`),
      B(`In dim light photon noise rules, ΔI ∝ √I: fractions ${DI.rose.join(', ')}.`),
      B(`A saturating cell I/(1 + I) moves ${DI.cellS} from 1000 to 1000.2.`),
    ] }),
    sc({ id: 'papers', title: 'Grey papers on a table', model: 'our example: luminances 120 and 80', beats: [
      B('Weber contrast: a spot against its background, (L − Lb)/Lb.', 'Weber contrast'),
      B('Michelson contrast: a grating\'s swing, (Lmax − Lmin)/(Lmax + Lmin).', 'Michelson contrast'),
      B(`For 120 and 80: Weber contrast ${CT.weber}, Michelson ${CT.mich}.`),
      B(`Ten times the light, 1200 and 800: still ${CT.weber10} and ${CT.mich10}.`),
      B('A passing cloud scales every luminance alike, and contrast ignores the factor.'),
    ] }),
    sc({ id: 'shadow', title: 'Papers in sun and shade', model: 'c06\'s disk-and-ring model, equal areas', beats: [
      B('Light reaching the eye is illumination times reflectance: L = E R.'),
      B('Neighbours under one light: L₁/L₂ = R₁/R₂. The light cancels.', 'brightness constancy'),
      B(`Disk 0.5 on ring 0.4: share ${SH.grey}; on ring 0.2: ${SH.dark}.`),
      B(`Light everything ten times: still ${SH.lit}. Light the disk alone: ${SH.alone}.`),
      B('A sharp shadow edge is a ratio too; the columns read it as paint.'),
    ] }),
    sc({ id: 'mach', title: 'Mercury columns along a ramp', model: 'c06\'s toy: centre over surround, widths 1 and 4', beats: [
      B('Mach bands: a dark line at a ramp\'s foot, a light line atop.', 'Mach bands'),
      B(`Our toy, a ramp from 1 to 3: foot ${MA.rampLo}, knee ${MA.rampHi}.`),
      B(`Uniform light gives 0: centre weights ${MA.sumC}, surround ${MA.sumE}.`),
      B(`At a sharp step the toy marks ${MA.trough} and ${MA.crest}: far stronger.`),
      B('Yet observers see no bands at a step: here our simple toy overshoots.'),
      B(`Ten times the input: ${MA.trough10} and ${MA.crest10}, nearly the same. Ratios rule.`),
    ] }),
    sc({ id: 'silence', title: 'Silence the uniform light', model: 'our hold: five jars, decay A = 1', hold: { at: 13.6, id: 'silence' }, beats: [
      B('Your turn: five mercury jars on one tray, a candle before each.'),
      B('Dial the centre B and the surround C until uniform light reads zero.'),
      B(`Silence needs B/C = n − 1 = 4; at 3, jars read ${SI.at3[0]}.`),
      B('Then light two jars more: the jars report the pattern about its mean.'),
    ] }),
    sc({ id: 'ratios', title: 'The rooms in the mercury', model: 'our example: Weber fraction k = 0.02', beats: [
      B('Why ratios? Under changing light, ratios are the facts that stay.'),
      B('Fechner summed equal JNDs into a logarithm; is each step felt alike?'),
      B('Stevens asked for numbers instead and found a power law, S = cIᵃ.', 'Stevens\' power law'),
      B('And a shared tray computes ratios: the shift property of shunting.', 'shift property'),
      B('Two dives: measuring sensation, and Weber\'s law from a shunting network.'),
    ] }),
    sc({ id: 'coda', title: 'Figure and Ground', dur: 11.4, beats: [
      B('Figure: we notice ratios. Ground: a shared tray computes them.'),
      B('Next: rf17, waves, Fourier analysis and filters.'),
      B('Prepares c03, c05, c06, c15, c16 and c17.'),
    ].map((b, i) => ({ ...b, at: [0.4, 3.8, 7.4][i] })) }),
  ],
}));

export const INDEX = indexOf(PLAY);

export const CREDIT = Object.freeze({
  text: 'Standard mathematics and science in our own words: thresholds as points on a psychometric function, internal noise, the forced choice, the transformed staircase, lapses, Weber\'s law and the counting of JNDs, the dark light and the square-root region, Weber and Michelson contrast, reflectance ratios, Mach bands from a centre-over-surround network, worked from our own synthesis; OpenStax Psychology 2e, 5.1 Sensation versus Perception; A. Soranzo and M. Grassi, PSYCHOACOUSTICS-WEB (open on PubMed Central), for the two-down one-up rule, its 70.7 and 79.4 percent targets and thresholds from the last reversals; L. A. Lesmes and others, Frontiers in Psychology 2015 (open), for lapses split between yes and no topping a curve at 0.99; F. A. A. Kingdom, Mach bands explained by response normalization (Frontiers in Human Neuroscience 2014, open), for the absence of Mach bands at a step; I. Kang and others, Contrast sensitivity of cats and humans in scotopic and mesopic conditions (Journal of Neurophysiology 2009, open on PubMed Central), for the square-root region set by photon noise; how the things are built: Wikipedia, Seawall (curved faces that break waves) and Candle (braided cotton wick, wax, the candlestick and its drip pan)',
  href: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC4219435/',
  note: 'No text or figure of Conscious Mind, Resonant Brain is reproduced. Every number on screen is computed by the foundations cores psychophysics.js and prob.js, cmrb\'s shunting network and the station\'s own computations; the observer (threshold 10, noise 2), k = 0.02, the dark light 5, the luminances 120 and 80, the staircase run and the lapse fit are examples, labelled on screen. Each wave\'s crest stands at a quantile of the noise above the tide, so the waves that spill are the computed share. The centre-over-surround toy is c06\'s; observers see Mach bands on ramps but not at a sharp step, which the toy does not reproduce (said on screen).',
});

export const CAST = Object.freeze([
  part('the psychometric function', 'tide', 'water', 'tide',
    'a round basin of sea water behind a curved wall of dressed stone; forty waves stand at the quantiles of the noise above the tide, and the ones that top the crest spill onto the quay: at tides 8, 10, 12 and 14 their share is the computed 0.1587, 0.5000, 0.8413, 0.9772', 'the water surface and drops of the waves and spills',
    'rf16.tide', 'Real waves come in sets and are not independent trials, so the share of spills settles more slowly than a count of independent trials would.'),
  part('the threshold', 'dam', 'stone', 'noise',
    'the crest of the sea wall at the criterion: lowered from 10 to 9, it lets more waves spill at the same tide (0.6915 at 10) though the waves are the same, as a laxer observer says yes more often with no keener eye', 'nine dressed stone blocks along an arc, standing on the floor',
    'rf16.tide', 'A wall is one fixed height for every wave, while an observer\'s criterion drifts from trial to trial, adding noise the model counts as part of the waves.'),
  part('a staircase method', 'stepping stones', 'stone', 'stones',
    'one stepping stone per trial on an iron pillar as tall as the staircase\'s level, dry when the answer was right, wet when wrong, a gold ring round each reversal and a cord at the reversal mean; our seeded run of 4000 trials gives 11.63', 'turned stones on iron pillars, a brass marker, gold rings, a cord on two posts',
    'rf16.tide', 'A walker would step to any stone she liked; the staircase must step by its rule alone, and a step size too large leaves it wandering far from the target.'),
  part('Weber\'s law', 'candle', 'fire', 'candles',
    'three stone rooms lit by 10, 100 and 1000 flames: wax candles on brass candlesticks, then trough candles of many wicks on iron racks; the flames added before the change is noticed are the computed JND, a fifth of a flame, 2 and 20, burning gold', 'flames as fire grains at the wick tips',
    'rf16.candles', 'In the dimmest room the flame flickers by sparks, the light itself is noisy, and the added light needed follows the square root of the light, not its ratio.'),
  part('contrast and Mach bands', 'mercury', 'mercury', 'mach',
    'open mercury columns behind a row of grey papers, each column\'s level the computed response of the centre-over-surround toy above a brass ring marking zero: flat over uniform paper, dipping and rising at the ramp\'s knees (−0.0107, 0.0041)', 'rf06\'s open mercury columns in stone cups, with brass rods and rings',
    'rf16.papers', 'The columns rise and fall only at edges and say nothing over a paper\'s uniform middle, so they cannot show the filling-in that restores whole surfaces; and at a sharp step they mark bands no observer sees.'),
  part('brightness constancy', 'paper', 'chalk', 'shadow',
    'a disk of paper of reflectance 0.5 on a ring of 0.4 and on one of 0.2, with mercury columns at the computed shares 0.556 and 0.714; lit ten times brighter the share stays 0.556, while a shadow\'s sharp edge across one paper is read as paint', 'thin chalk sheets on a wooden table, a wooden screen on posts and its shadow',
    'rf16.papers', 'A paper\'s grey is fixed only once an anchor says which grey is white: ratios alone fix how papers compare, not how light any one of them looks.'),
]);
