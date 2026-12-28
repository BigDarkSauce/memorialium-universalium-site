/**
 * Film rf13 of the CMRB foundations (book cmrbf), "Competition: shunting, normalisation and winner-take-all": the screenplay
 * (pure data), its index, credit and cast. Plan: docs/rebuild/cmrbf-study/01-PALACE-PLAN.md section 4 (rf13) and coverage/s3.json;
 * the narration is in our own words from the station's synthesis. Every number in a caption is computed (./rf13-values.js).
 *
 *   brim       one bounded cell: 0.500, 0.909, 0.990 and 0.667, 0.952, 0.995; additive (−2, 0, −2); the dilemma   (ch13.A.1)
 *   seats      finite sites and (B − x): seats filled through one door; patterns live in ratios                (A.2)
 *   tricks     gain control per cell and logarithms are not enough; the evidence that brains compare          (A.3)
 *   tray       the shunting equation and its equilibrium, one step a beat; (0.20, 0.40, 0.20), 0.2439 …        (B.1)
 *   budget     normalisation: totals 0.8000, 0.9756, 0.9975; the shared budget; rate A + I = 5, 41          (B.2)
 *   floor      the lower bound −C: uniform input silenced at B/C = n − 1; a Gaussian surround at an edge      (B.3)
 *   valves     the recurrent network; relative activities derived; A cancels; drift 0.024                       (C.1)
 *   shapes     three valves: shares kept (0.900 = B − A), evened (0.191), one winner (0.887)                    (C.2)
 *   settle     the Cohen-Grossberg form; losers falling to 10⁻¹⁵² by t = 400 at rate 0.887; the step                            (C.3)
 *   threshold  the sigmoid: g rises then falls; K = 0.2 keeps three at 0.319, K = 0.5 one at 0.883              (D.1)
 *   drain      the quenching threshold 0.0040, a saddle; stored levels 0.905 … 0.240; K keeps 5 … 1          (D.2)
 *   tie        a tie at 0.3618 and a nudge of 0.0001: (0.000, 0.887); the unstable perch                       (D.3)
 *   choose     the hold: Tune the choice
 *   coda       Figure and Ground; next station; the cmrb stations this prepares
 */
import { indexOf, part } from '../../../dive-kit.js';
import { fr } from './rf01-play.js';
import { keyed as kd, gateLabels as gl } from './rf06-play.js';
import * as V from './rf13-values.js';

const at = (t, pos, look, span = 11.5) => ({ at: t, pos, look, span });
/** What a phone frames at each caption: o, p or q (objects or the board) or s (the slate), one letter per beat. */
const PAIR = fr([-3.65, 0.0, 0.15], 3.4); const BOARD = fr([-0.6, -0.5, -0.1], 3.3); const TRAY = fr([-3.65, 0.05, 0.15], 3.6);
const SEAT = fr([-3.3, -1.0, 0.2], 4.3); const DOORS = fr([-3.0, -1.15, 0.2], 4.9); const LOWT = fr([-3.65, -0.25, 0.15], 3.4);
const TIE = fr([-3.9, -0.9, 0.2], 3.9);
export const OBJ = Object.freeze({
  brim: { o: fr([-3.65, 0.05, 0.15], 3.7), p: BOARD }, seats: { o: SEAT }, tricks: { o: PAIR, p: BOARD }, tray: { o: DOORS, q: TRAY, p: BOARD },
  budget: { o: TRAY, p: BOARD }, floor: { o: LOWT, p: BOARD }, valves: { o: TRAY, p: BOARD }, shapes: { o: TRAY, p: BOARD }, settle: { o: TRAY, p: BOARD },
  threshold: { o: TRAY, p: BOARD }, drain: { o: PAIR, p: BOARD }, tie: { o: TIE }, choose: { o: TRAY }, coda: { o: TRAY },
});
export const PAT = Object.freeze({
  brim: 'sooop', seats: 'sooso', tricks: 'oopps', tray: 'sossqp', budget: 'sooppo', floor: 'ssooop', valves: 'osssop', shapes: 'oooooo',
  settle: 'ssopo', threshold: 'oposos', drain: 'ooppsp', tie: 'oooos', choose: 'oooo', coda: 'ooo',
});
export const keyed = (play) => kd(play, OBJ, PAT);
export const gateLabels = (sets, play) => gl(sets, play, OBJ, PAT);

const first = { dur: 3.0, stagger: 0.6, lift: 0.8 };
const step = (t) => ({ at: t, dur: 1.0, stagger: 0.2 });
const shotsOf = (beats) => beats.map((b, i) => (i ? step(b.at) : { at: b.at, ...first }));
const level = (dur) => [at(0, [0.0, 0.9, 10.2], [0.1, -0.3, 0]), at(dur, [0.3, 1.0, 9.9], [0.2, -0.3, 0])];
const high = (dur) => [at(0, [-0.3, 3.4, 9.2], [-0.3, -1.0, -0.1]), at(dur, [0.0, 3.5, 9.0], [-0.2, -1.0, -0.1])];
/** Main scenes keep their five or six beats 3.4 s apart (the sets are written on the 4.2 s grid and warped onto this one). */
export const W5 = Object.freeze([0.4, 3.8, 7.2, 10.6, 14.0]); export const W6 = Object.freeze([...W5, 17.4]);
const tight = (o) => (o.dur === 21 || o.dur === 25) && (o.beats.length === 5 || o.beats.length === 6) ? { ...o, dur: o.beats.length === 5 ? 17.6 : 21, beats: o.beats.map((bt, i) => ({ ...bt, at: (o.beats.length === 5 ? W5 : W6)[i] })) } : o;
const sc = (o0) => { const o = tight(o0); return { ...o, shots: shotsOf(o.beats), camera: o.camera ?? (o.high ? high(o.dur) : level(o.dur)) }; };
const B = (t, say, concept) => (concept ? { at: t, say, concept } : { at: t, say });
const FIVE = 'our example: five cells from (0.30, 0.25, 0.20, 0.05, 0.02), A = 0.1, B = 1';
const O = V.ONE; const FF = V.FF; const SV = V.SIGV; const Q = V.QUENCH;

export const PLAY = Object.freeze(keyed({
  id: 'rf13',
  title: 'Competition: shunting, normalisation and winner-take-all',
  scenes: [
    sc({ id: 'brim', dur: 21, title: 'Jars filling to the brim', model: 'our example: A = B = 1', beats: [
      B(0.4, 'A lone cell at rest: x = BI/(A + I).'),
      B(4.4, `Inputs 1, 10, 100 give ${O.a.join(', ')}.`),
      B(8.4, `Double them: ${O.b.join(', ')}. At the brim the difference vanishes.`),
      B(12.6, `Additive surround: (1, 2, 1) gives ${V.ADD.s}; tenfold, ${V.ADD.t}.`, 'additive interaction'),
      B(16.8, 'Weak inputs drown in noise, strong ones saturate: the noise-saturation dilemma.', 'noise-saturation dilemma'),
    ] }),
    sc({ id: 'seats', dur: 21, title: 'Seats filled through one door', model: 'our example: 20 seats, A = 1', beats: [
      B(0.4, 'Why (B − x)? A cell has B sites; x are excited.', 'finite sites'),
      B(4.4, 'Input excites free sites only, at rate I(B − x): seats through a door.'),
      B(8.4, 'Excited sites relax at rate A each: x′ = −Ax + (B − x)I.'),
      B(12.6, 'A pattern lives in its ratios θᵢ = Iᵢ/ΣIₖ, not in its sizes.', 'ratio θ_i'),
      B(16.8, 'A grey card looks the same grey in dim light and in bright.'),
    ] }),
    sc({ id: 'tricks', dur: 21, title: 'Tricks that fall short', model: 'our example: inputs (1, 2, 1) and tenfold', beats: [
      B(0.4, 'Fix it per cell? Let each cell adapt its gain to its own input.'),
      B(4.4, 'Both cells then read average: the difference between them, the pattern, is lost.'),
      B(8.4, `Logarithms turn ratios into differences: 1, 2, 1 become ${V.LOG.a.join(', ')}.`),
      B(12.6, 'Tenfold input adds log 10 = 1 to every cell: something must subtract it.'),
      B(16.8, 'Brains do compare: lightness constancy, Weber\'s law, division in many areas.'),
    ] }),
    sc({ id: 'tray', dur: 25, title: 'Jars on one tray', model: 'our example: A = B = 1', beats: [
      B(0.4, 'Shunting: xᵢ′ = −Axᵢ + (B − xᵢ)Iᵢ − xᵢΣₖ≠ᵢIₖ.', 'shunting interaction'),
      B(4.4, 'Two doors: one\'s own input fills free seats; all the others empty full ones.', 'on-centre off-surround'),
      B(8.4, 'At rest, gather xᵢ: xᵢ(A + Iᵢ + Σₖ≠ᵢIₖ) = BIᵢ.'),
      B(12.6, 'Bracket = A + I: xᵢ = BIᵢ/(A + I) = θᵢ·BI/(A + I).'),
      B(16.8, `(1, 2, 1) gives ${FF.s}; (10, 20, 10) gives ${FF.t}.`),
      B(20.8, 'Ratios 1 : 2 : 1 kept at both scales; every value below B.'),
    ] }),
    sc({ id: 'budget', dur: 25, title: 'One budget, shared', model: 'our example: A = B = 1', beats: [
      B(0.4, 'Normalisation: the total BI/(A + I) stays below B, whatever the input.', 'normalisation'),
      B(4.4, `Totals ${FF.tot1b}, ${FF.tot10}, ${FF.tot100} for inputs totalling 4, 40, 400.`),
      B(8.4, `One budget: raise one input to 3 and the others fall: ${FF.raised}.`),
      B(12.6, 'xᵢ′ = −(A + I)xᵢ + BIᵢ: it settles at rate A + I.', 'approach rate'),
      B(16.8, `Rates ${FF.rate1} and ${FF.rate10}; within 1% after ln 100/5 = ${FF.pred}; the run, ${FF.meas}.`),
      B(20.8, 'Weak inputs, I much less than A, stay small: only half solved.'),
    ] }),
    sc({ id: 'floor', dur: 25, title: 'Columns about a rest ring', model: 'our example: n = 3, A = 1, B = 2, C = 1', beats: [
      B(0.4, 'Let the surround push down toward −C: the term becomes −(xᵢ + C)Σₖ≠ᵢIₖ.'),
      B(4.4, 'At rest: xᵢ = I(B + C)[θᵢ − C/(B + C)]/(A + I).'),
      B(8.4, 'A cell answers only if its share θᵢ beats C/(B + C).'),
      B(12.6, `With B/C = n − 1, uniform (5, 5, 5) gives ${V.LOW.u}.`),
      B(16.8, `(1, 2, 1) gives ${V.LOW.p}: only differences from uniform show.`),
      B(20.8, `Gaussian surrounds: a step edge gets a dip ${V.MACH.dip} and a peak ${V.MACH.peak}.`),
    ] }),
    sc({ id: 'valves', dur: 25, title: 'Self-feeding jars', model: FIVE, beats: [
      B(0.4, 'Now feed back: each cell\'s own signal f(xᵢ) replaces the input.', 'recurrent network'),
      B(4.4, 'xᵢ′ = −Axᵢ + (B − xᵢ)f(xᵢ) − xᵢΣₖ≠ᵢf(xₖ), inputs switched off.', 'signal function'),
      B(8.4, 'Shares Xᵢ = xᵢ/x, g = f/w; then the quotient rule, line by line.', 'relative activity'),
      B(12.6, 'Xᵢ′ = BXᵢΣₖXₖ[g(xᵢ) − g(xₖ)]: the decay A cancels.'),
      B(16.8, `f = w² from (0.3, 0.2): drifts ${V.DRIFT.join(' and ')}. The larger gains.`),
      B(20.8, 'g rising: rich get richer; falling: poor catch up; constant: shares frozen.'),
    ] }),
    sc({ id: 'shapes', dur: 25, title: 'Valves of three shapes', model: FIVE, beats: [
      B(0.4, 'One start for five cells: 0.30, 0.25, 0.20, 0.05, 0.02.'),
      B(4.4, `Straight valve, f = w: shares kept exactly; total ${V.REC.linTot} = B − A.`),
      B(8.4, 'But a speck of noise is stored as faithfully as the signal.'),
      B(12.6, `Quick-opening valve, f = √w: all even out at ${V.REC.slow}. Pattern erased.`),
      B(16.8, `A contoured plug, f = w²: the tallest takes all, ${V.REC.fast}.`, 'winner-take-all'),
      B(20.8, 'In real valves the plug\'s shape sets how flow grows with opening.'),
    ] }),
    sc({ id: 'settle', dur: 21, title: 'Why the jars settle', model: FIVE, beats: [
      B(0.4, 'Write xᵢ′ = xᵢ[Bg(xᵢ) − A − Σₖf(xₖ)]: an ABC system, one shared term.', 'ABC system'),
      B(4.4, 'Cohen-Grossberg form: amplification xᵢ ≥ 0, symmetric weights, f increasing.'),
      B(8.4, 'Then an energy never rises: every run settles, and none can cycle.'),
      B(12.6, `Losers sink near ${V.TAIL.exp}, decaying at rate A + f(x₁) = ${V.TAIL.rate}.`),
      B(16.8, 'A loser rounded to zero never returns; here harmless: it was meant to lose.'),
    ] }),
    sc({ id: 'threshold', dur: 25, title: 'An S-shaped valve', model: FIVE, beats: [
      B(0.4, 'A sigmoid valve: f = w²/(K² + w²), steepening first, then a stop.'),
      B(4.4, `g = w/(K² + w²) rises below K, falls above: ${V.SIG.g.join(', ')}.`),
      B(8.4, `K = 0.2: three columns rise to ${SV.three} each; two drain away.`),
      B(12.6, `Three equal survivors solve (A + 3)x² − Bx + AK² = 0: ${SV.three4}.`),
      B(16.8, `Stiffer valve, K = 0.5: one winner, at ${SV.one}.`),
      B(20.8, `There three equal at ${SV.k53} also solve it, but unstable: eigenvalue ${SV.k53e}.`),
    ] }),
    sc({ id: 'drain', dur: 25, title: 'The drain line', model: 'our example: one cell, A = 0.1, B = 1, K = 0.2', beats: [
      B(0.4, 'For one cell, the smaller root is the quenching threshold: below, it drains.', 'quenching threshold'),
      B(4.4, `One cell, K = 0.2: threshold ${Q.t1}; just above it, it climbs to ${Q.stored[0]}.`),
      B(8.4, 'Alone, the threshold repels both ways: a saddle, as at a fold.'),
      B(12.6, `m = 1 to 4 equal survivors store ${Q.stored.join(', ')}: one budget.`),
      B(16.8, `Thresholds barely move, ${Q.th[0]} to ${Q.th[3]}: set by AK²/B.`),
      B(20.8, `K = ${V.SWEEP_K.join(', ')} keeps ${V.SWEEP.join(', ')}.`),
    ] }),
    sc({ id: 'tie', dur: 21, title: 'A balance tipped by a grain', model: 'our example: two cells, f = w², A = 0.1, B = 1', beats: [
      B(0.4, 'A tie: two cells at 0.2 with f = w² stay equal by symmetry.', 'tie'),
      B(4.4, `Both settle at ${V.TIE.level}, the root of 2x² − x + 0.1 = 0.`),
      B(8.4, `Raise one start by 0.0001: the run ends at ${V.TIE.nudged}.`),
      B(12.6, 'Equal is an unstable perch: any difference grows, because g rises.'),
      B(16.8, 'Noise then picks among near-equals; attention tilts the perch on purpose.'),
    ] }),
    sc({ id: 'choose', dur: 17, title: 'Tune the choice', hold: { at: 14.6, id: 'choose' }, model: FIVE, beats: [
      B(0.4, 'Your turn: one dial sets the sigmoid\'s K for our five cells.'),
      B(4.4, 'Find the K that stores exactly three columns, then exactly one.'),
      B(8.4, 'Watch the drain line: columns pushed below it empty; the others share.'),
      B(12.6, 'Small K keeps many; large K chooses.'),
    ] }),
    sc({ id: 'coda', dur: 13, high: true, title: 'Figure and Ground', beats: [
      B(0.4, 'Figure: a shared tray keeps proportions. Ground: the valve decides what stays.'),
      B(4.4, 'The shunting law is the membrane equation in disguise: rf18 proves it.'),
      B(8.6, 'Next: rf14, chance. Prepares c03, c08, c09, c12, c17 and c19.'),
    ] }),
  ],
}));

export const INDEX = indexOf(PLAY);

export const CREDIT = Object.freeze({
  text: 'Standard mathematics in our own words: the bounded cell and the noise-saturation dilemma, the feedforward shunting equilibrium and normalisation, the recurrent network\'s relative activities, signal functions, the quenching threshold and ties, worked from our own synthesis; M. Carandini and D. Heeger, Normalization as a canonical neural computation (Nat Rev Neurosci 2012, open on PubMed Central); M. Cohen and S. Grossberg, Absolute stability of global pattern formation and parallel memory storage by competitive neural networks (IEEE 1983, open copy on a University of Illinois course page); ISA, a page in quiz form on the inherent flow characteristic of a valve (isa.org, open; its exact title was not recorded), and Engineering ToolBox, control valve flow characteristics; on Wikipedia (CC BY-SA 4.0), Winner-take-all (computing), Competitive Lotka-Volterra equations',
  href: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC3273486/',
  note: 'No text or figure of Conscious Mind, Resonant Brain is reproduced. Every number on screen is computed by the foundations cores competition.js and the station\'s own computations, and by the main book\'s shunting and signal code; the inputs, the five-cell start, the step edge and the parameters A, B, C, K are examples, labelled on screen. Every column stands at its computed level, every valve\'s plug rises with its column, every seat is filled as the time course says. Among unequal cells the mark is a share of the whole, not a level of activity: Grossberg\'s works, "The same sapling in two woods".',
});

export const CAST = Object.freeze([
  part('the dilemma', 'jar', 'mercury', 'brim',
    'two open mercury columns fed by spouts, standing at the computed levels 0.500, 0.909, 0.990 and 0.667, 0.952, 0.995 as the inputs grow, the two levels meeting at the brim', 'a brass tray on stone plinths, open mercury columns in stone cups, brass rods and rings at B, a feed pipe on posts, brass spouts, mercury drops',
    'rf13.brim', 'Additive values go negative, and a jar cannot hold a negative amount: they hang under the tray as rust-tinted columns, struck through.'),
  part('finite sites', 'theatre seats', 'stone', 'seats',
    'twenty seats on stone tiers filled through one door, as many figures seated as the computed x(t)·20 of a cell with A = 1, settling at 10 and then 15', 'stone tiers, wooden figures, a wooden door frame, a queue',
    'rf13.tray-seats', 'People choose seats and come in bunches; the law\'s sites are filled at a rate set only by how many are free.'),
  part('normalisation', 'tray', 'mercury', 'tray',
    'three mercury columns on one brass tray at the computed shares 0.20, 0.40, 0.20 and 0.2439, 0.4878, 0.2439, their total never reaching the brim', 'the brass tray, three open columns, the feed pipe and spouts',
    'rf13.tray', 'The tray looks as though gravity shares the mercury out; in the model the sharing is multiplicative inhibition, not weight.'),
  part('the signal function decides', 'valve', 'brass', 'shapes',
    'five columns each feeding itself through a glass valve whose brass plug a float lifts: a flat disc evens them to 0.191, a cone keeps their shares, a contoured plug lets the tallest take 0.887', 'glass valve bodies, brass plugs and seats, iron float rods, wooden floats, brass nozzles, mercury drops',
    'rf13.valves', 'A valve meters flow by a plug\'s mechanical shape, while a cell\'s signal is a firing rate; and with a straight valve a speck of noise is kept, marked in red.'),
  part('the quenching threshold', 'drain', 'chalk', 'threshold',
    'chalk drain lines round the columns at the computed thresholds; columns below drain to zero, those above rise to 0.319 together, or one alone to 0.883', 'chalk rings on the columns, the board\'s phase line',
    'rf13.threshold', 'The line is drawn on the glass, but the threshold belongs to the dynamics, not to the jar: it moves when the competitors change.'),
  part('a tie', 'balance', 'brass', 'tie',
    'a brass balance level while two equal columns settle at 0.3618, tipped when one grain of sand falls on a pan as the run nudged by 0.0001 ends at (0.000, 0.887)', 'a brass beam balance on a turned stand, two pans on chains, a grain of sand',
    'rf13.threshold', 'A balance comes to rest level again after a puff; the tie, once tipped, never returns, as rounding or noise would tip the model.'),
]);
