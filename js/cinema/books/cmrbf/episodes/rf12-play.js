/**
 * Film rf12 of the CMRB foundations (book cmrbf), "Diffusion, filling-in and Turing patterns": the screenplay (pure data), its
 * index, credit and cast. Plan: docs/rebuild/cmrbf-study/01-PALACE-PLAN.md section 4 (rf12) and coverage/s3.json; the narration
 * is in our own words from the station's synthesis. Every number in a caption is computed (./rf12-values.js).
 *
 *   salt     the random walk; 1024 paths; 252 at 0 (0.2461), 210 at +2, one at +10; the dyed grain        (ch12.A.1)
 *   spread   E[Sₙ²] = n by expanding the square; all 2046 paths; √10 = 3.162; a bias drifts               (A.1, A.3)
 *   update   walkers become a concentration; the half-and-half update; 1 4 6 4 1; the second difference   (A.2, A.3)
 *   ink      conservation and Fick give the diffusion equation; widths 1.414, 2.828, 5.657                 (B.1)
 *   cups     the discrete Laplacian with closed ends; the total kept, 2.100; source and leak, 3.000        (B.2, B.3)
 *   step     Euler's weights; the factor 1 − 4r; 0.001 against 8.1; closed ends 0.5031                     (B.3)
 *   wax      filling-in, permeability, the compartment mean derived; 20.000 and −5.000                     (D.1)
 *   leak     the wax scraped away: 9.544 and 5.456; thin wax 17.25; reach √(δ/D) = 10                      (D.2)
 *   why      why a brain fills in; the objection; the evidence; why the leak is needed                     (D.3)
 *   meadow   bridge: smoothing, walls; modes and patterns; the two dives
 *   fires    the hold: Space the fires
 *   coda     Figure and Ground; next station; the cmrb stations this prepares
 */
import { indexOf, part } from '../../../dive-kit.js';
import { fr } from './rf01-play.js';
import { keyed as kd, gateLabels as gl } from './rf06-play.js';
import * as V from './rf12-values.js';

const at = (t, pos, look, span = 11.5) => ({ at: t, pos, look, span });
/** What a phone frames at each caption: o (the object), p (the board) or s (the slate), one letter per beat. */
const PEG = fr([-3.45, -0.5, 0.1], 3.1); const PLOT = fr([-0.6, -0.5, -0.1], 3.3); const PAPER = fr([-3.3, -1.35, 0.35], 3.6);
const CUPS = fr([-3.47, -1.0, 0.35], 4.1); const STRIP = fr([-3.5, -1.45, 0.4], 4.3); const MEAD = fr([-3.6, -1.3, 0.3], 4.5);
export const OBJ = Object.freeze({
  salt: { o: PEG, p: PLOT }, spread: { o: PEG, p: PLOT }, update: { o: PEG, p: PLOT }, ink: { o: PAPER, p: PLOT }, cups: { o: CUPS, p: PLOT },
  step: { o: CUPS, p: PLOT }, wax: { o: STRIP, p: PLOT }, leak: { o: STRIP, p: PLOT }, why: { o: STRIP, p: PLOT },
  meadow: { o: fr([-3.4, -1.2, 0.35], 5.2) }, fires: { o: fr([-2.6, -0.9, 0.2], 6.6) }, coda: { o: PAPER },
});
export const PAT = Object.freeze({
  salt: 'osopo', spread: 'spsps', update: 'opsso', ink: 'ssopo', cups: 'oosops', step: 'ssoops', wax: 'osspo', leak: 'oopso',
  why: 'ososp', meadow: 'oooooo', fires: 'oooo', coda: 'ooo',
});
export const keyed = (play) => kd(play, OBJ, PAT);
export const gateLabels = (sets, play) => gl(sets, play, OBJ, PAT);

const first = { dur: 3.0, stagger: 0.6, lift: 0.8 };
const step = (t) => ({ at: t, dur: 1.0, stagger: 0.2 });
const shotsOf = (beats) => beats.map((b, i) => (i ? step(b.at) : { at: b.at, ...first }));
const level = (dur) => [at(0, [0.0, 0.9, 10.2], [0.1, -0.3, 0]), at(dur, [0.3, 1.0, 9.9], [0.2, -0.3, 0])];
const high = (dur) => [at(0, [-0.3, 3.4, 9.2], [-0.3, -1.0, -0.1]), at(dur, [0.0, 3.5, 9.0], [-0.2, -1.0, -0.1])];
const low = (dur) => [at(0, [-0.6, 2.6, 9.8], [-0.3, -0.8, 0]), at(dur, [-0.3, 2.7, 9.5], [-0.2, -0.8, 0])];
const sc = (o) => ({ ...o, shots: shotsOf(o.beats), camera: o.camera ?? (o.floor ? low(o.dur) : o.high ? high(o.dur) : level(o.dur)) });
const B = (t, say, concept) => (concept ? { at: t, say, concept } : { at: t, say });
const W = V.WALK; const C = V.CUPV; const RP = V.RIPPLE; const FI = V.FILL;

export const PLAY = Object.freeze(keyed({
  id: 'rf12',
  title: 'Diffusion, filling-in and Turing patterns',
  scenes: [
    sc({ id: 'salt', dur: 21, title: 'Salt through a board of pegs', model: 'our example: ten rows of pegs, 240 grains drawn', beats: [
      B(0.4, 'A random walk: each tick one step, +1 or −1, even odds.', 'random walk'),
      B(4.4, `Ten steps: 2¹⁰ = ${W.total} paths, each equally likely.`),
      B(8.4, `Ending at 0 takes five up, five down: ${W.c0} paths, P = ${W.p0}.`),
      B(12.6, `At +2: ${W.c2} paths, ${W.p2}; at +10 one path, ${W.p10}.`),
      B(16.8, 'The dyed grain zigzags anywhere; only the crowd follows the law.'),
    ] }),
    sc({ id: 'spread', dur: 21, title: 'Why the spread grows as √n', beats: [
      B(0.4, 'Sₙ = s₁ + … + sₙ. Square it: squares plus cross terms.'),
      B(4.4, 'Each sₖ² is 1; independent cross terms average 0. So E[Sₙ²] = n.'),
      B(8.4, `Checked on all ${V.EXH.paths} paths for n = 1 to 10: n every time.`),
      B(12.6, `Typical distance √n: √10 = ${W.rms}. Ten times further needs 100 times the steps.`, '√n spreading'),
      B(16.8, `Biased, p = 0.6: mean ${V.BIAS.mean}, variance ${V.BIAS.varr} after 10 steps: a drift.`),
    ] }),
    sc({ id: 'update', dur: 21, title: 'A crowd becomes a concentration', beats: [
      B(0.4, 'Many walkers make a concentration: the fraction uᵢ at each site.'),
      B(4.4, 'Each step half go left, half right: uᵢ ← (uᵢ₋₁ + uᵢ₊₁)/2.'),
      B(8.4, `From one heap, four steps give ${V.ROW4} sixteenths.`),
      B(12.6, 'Subtract uᵢ: the change is half the second difference, a curvature.'),
      B(16.8, 'Steps Δx every Δt give D = Δx²/(2Δt); coupled cells share the law.'),
    ] }),
    sc({ id: 'ink', dur: 21, high: true, title: 'A drop of ink on blotting paper', model: 'our example: D = 1', beats: [
      B(0.4, 'Conservation in a thin slab: ∂u/∂t = −∂J/∂x.', 'conservation'),
      B(4.4, 'Fick\'s law: J = −D ∂u/∂x. Flow runs from dark to pale.', 'Fick\'s law'),
      B(8.4, 'Together: ∂u/∂t = D ∂²u/∂x², the diffusion equation (D constant).', 'diffusion equation'),
      B(12.6, 'A drop spreads as a bell whose width grows as √(2Dt).'),
      B(16.8, `D = 1: widths ${V.WIDTH.join(', ')} at t = 1, 4, 16.`),
    ] }),
    sc({ id: 'cups', dur: 25, title: 'Cups joined by tubes', model: 'our example: seven cups, D = 1', beats: [
      B(0.4, 'On cells: uᵢ′ = D(uᵢ₋₁ − 2uᵢ + uᵢ₊₁), the discrete Laplacian.', 'discrete Laplacian'),
      B(4.4, 'Closed ends: an end cup has one neighbour, so nothing leaves.'),
      B(8.4, 'Each tube adds to one cup what it takes from the next.'),
      B(12.6, `So the total stays: ${C.total} at the start, ${C.end} when level at ${C.mean}.`),
      B(16.8, `Source 0.3 and leak 0.1: the total settles at ΣX/A = ${V.SRCV.goal}.`),
      B(20.8, 'Only the end wanted? Set uᵢ′ = 0 and solve the line directly.'),
    ] }),
    sc({ id: 'step', dur: 25, title: 'A step too large', model: 'our example: Euler on seven and twenty cups', beats: [
      B(0.4, 'Euler: uᵢ ← uᵢ + r(uᵢ₋₁ − 2uᵢ + uᵢ₊₁), r = D·dt/dx².'),
      B(4.4, 'As weights r, 1 − 2r, r: an average only while r ≤ ½.', 'stable step'),
      B(8.4, 'On the pattern (−1)ⁱ the bracket is −4uᵢ: a factor 1 − 4r.'),
      B(12.6, `r = 0.25, 0.5, 0.6: factors ${V.AMP.join(', ')} per step.`),
      B(16.8, `Ripple 0.01 after 20 steps: ${RP.lo} at r = 0.4; ${RP.hi} at 0.6.`),
      B(20.8, `Closed ends: limit r = ${RP.limit}; exactly ½ only on a ring.`),
    ] }),
    sc({ id: 'wax', dur: 21, high: true, title: 'Ink held by a wax line', model: 'our example: 20 cells, δ = 1, D = 0.01', beats: [
      B(0.4, 'Filling-in: Sᵢ′ = −D Sᵢ + Σ Pᵢⱼ(Sⱼ − Sᵢ) + Xᵢ.', 'filling-in'),
      B(4.4, 'Pᵢⱼ = δ/(1 + ε(Zᵢ + Zⱼ)): a boundary signal Z narrows the link.', 'permeability'),
      B(8.4, 'Walled off and steady: sum the cells; inner flows cancel in pairs.'),
      B(12.6, 'So 0 = −DΣS + ΣX, and the mean is ΣX/(DN).', 'compartment mean'),
      B(16.8, `Our 20 cells: inside ${FI.inMean} (${FI.inMin} to ${FI.inMax}), outside ${FI.outMean}.`),
    ] }),
    sc({ id: 'leak', dur: 21, high: true, title: 'The wax scraped thin', model: 'our example: 20 cells, δ = 1, D = 0.01', beats: [
      B(0.4, `Scrape the wax away: inside slopes ${FI.open0} to ${FI.open9}, mean ${FI.openIn}.`),
      B(4.4, `The dark side rises to ${FI.openOut}: the edge washes out.`),
      B(8.4, `Thin wax, ε = 100: the inside mean is ${FI.leakIn}, in between.`),
      B(12.6, `Walled, it stays flat: a source reaches about √(δ/D) = ${FI.reach} cells.`),
      B(16.8, 'A faint edge should let a colour bleed across it.'),
    ] }),
    sc({ id: 'why', dur: 21, high: true, title: 'Why a brain would fill in', model: 'our example: 20 cells, δ = 1, D = 0.01', beats: [
      B(0.4, 'Edge cells answer contrast; inside an even region they fall quiet.'),
      B(4.4, 'So the inside must be rebuilt from its edges: filling-in.'),
      B(8.4, 'Objection: the brain might just label the region and paint nothing.'),
      B(12.6, 'In monkey V1, cells at a surface\'s centre answer later than at its edge.'),
      B(16.8, 'Without the leak D a compartment needs ΣX = 0, or it grows forever.'),
    ] }),
    sc({ id: 'meadow', dur: 25, floor: true, title: 'From paper to a meadow', beats: [
      B(0.4, 'Spreading smooths; walls hold each surface in its compartment.'),
      B(4.4, 'Any pattern is a sum of modes, each fading at its own rate.', 'modes'),
      B(8.4, 'Fine detail fades first: the rate grows with the square of k.', 'decay rate'),
      B(12.6, 'Couple spreading to a reaction and it can make pattern.', 'reaction-diffusion'),
      B(16.8, 'If the inhibitor spreads fast enough: the Turing instability.', 'Turing instability'),
      B(20.8, 'Only a band of wavelengths grows. The two dives show each.', 'wavelength band'),
    ] }),
    sc({ id: 'fires', dur: 17, title: 'Space the fires', hold: { at: 14.6, id: 'fires' }, model: 'our example: Gierer-Meinhardt, Ax = 1, Ay = 2, Dx = 1, 60 cells', beats: [
      B(0.4, 'Your turn: one dial sets how far the smoke spreads, Dy.'),
      B(4.4, `Find the threshold: below ${V.CRIT.dy} the meadow burns evenly.`),
      B(8.4, 'Then set Dy so that exactly five fires stand.'),
      B(12.6, 'Fires feed themselves; their smoke, spreading faster, smothers neighbours.'),
    ] }),
    sc({ id: 'coda', dur: 13, high: true, title: 'Figure and Ground', beats: [
      B(0.4, 'Figure: ink that spreads and fades. Ground: walls and a faster smoke.'),
      B(4.4, 'Spreading erases detail, unless walls contain it or an inhibitor patterns it.'),
      B(8.6, 'Next: rf13, competition. Prepares c05, c06, c07 and c22.'),
    ] }),
  ],
}));

export const INDEX = indexOf(PLAY);

export const CREDIT = Object.freeze({
  text: 'Standard mathematics in our own words: the random walk and its √n spread, conservation and Fick\'s law, the diffusion equation and its discrete form, Euler\'s stable step, filling-in within walls and its compartment mean, worked from our own synthesis; A. Tokmakoff, Concepts in Biophysical Chemistry, section 11.1 Random walk and diffusion (open textbook on LibreTexts); B. Seibold, Von Neumann stability analysis, MIT 18.336 lecture 14 (MIT OpenCourseWare, open); G. Recktenwald, FTCS for the 1D heat equation in a nutshell (Portland State, open course notes); X. Huang and M. Paradiso, V1 response timing and surface filling-in (J Neurophysiol 2008, open on PubMed Central); how blotting paper is made (Klug Conservation\'s product notes); on Wikipedia (CC BY-SA 4.0), Fick\'s laws of diffusion, Galton board',
  href: 'https://chem.libretexts.org/Bookshelves/Biological_Chemistry/Concepts_in_Biophysical_Chemistry_(Tokmakoff)/03%3A_Diffusion/11%3A_Brownian_Motion/11.01%3A_Random_Walk_and_Diffusion',
  note: 'No text or figure of Conscious Mind, Resonant Brain is reproduced. Every number on screen is computed by the foundations cores diffusion.js and the station\'s own computations, and by the main book\'s filling-in and morphogen code; the ten-row pegboard, the seven cups, the 20-cell strip and the Gierer-Meinhardt rates of the hold are examples, labelled on screen. Every grain lands where a seeded walk sends it, every cup holds a computed level, every cell of the strip carries its computed signal.',
});

export const CAST = Object.freeze([
  part('random walkers', 'salt', 'salt', 'salt',
    'salt grains falling through ten rows of brass pegs, each grain a seeded walk of ten ±1 steps, heaping in eleven bins in the binomial counts 1, 10, 45, 120, 210, 252, …', 'a wooden pegboard, brass pegs on a triangular grid, a brass funnel, wooden slats and shelf, salt grains',
    'rf12.salt', 'A peg deflects a grain by its bounce, which depends on where it strikes, so a real board is only roughly even; the dyed grain shows a single path is any zigzag at all.'),
  part('the diffusion equation', 'blotting paper', 'ink', 'ink',
    'ink grains on blotting paper spread as a disc whose width is the computed √(2Dt), 1.414, 2.828, 5.657, the number of grains never changing', 'a drawing board, a sheet of blotting paper, a glass dropper in a brass stand, ink grains, thread rings',
    'rf12.ink', 'Real ink wicks along the cotton fibres\' capillaries and dries where it stops; the equation\'s ink keeps spreading for ever and never dries.'),
  part('the discrete equation', 'cup', 'water', 'cups',
    'seven open cups whose stone feet are joined by glass tubes, each holding its computed level as one full cup evens out to 0.300 with the total kept at 2.100', 'stone feet, brass rims and rods, columns of water, glass tubes, a brass tap on a wooden post',
    'rf12.ink', 'Water through a tube flows by pressure and can overshoot and slosh, while each cup of the equation only ever moves toward its neighbours\' average when the step is small.'),
  part('filling-in', 'dike', 'wax', 'wax',
    'ink standing on each cell of a wet paper strip as its computed filling-in signal: walled at cell 9 the inside settles at mean 20.000, scraped open it slopes 12.26 to 7.95', 'a drawing board, a strip of wet paper ruled into 20 cells, a wax line, ink grains, the board\'s bars',
    'rf12.wax', 'Ink in paper dries and stops; the model\'s leak only balances its sources, so a dropper keeps refilling the drops to show the tint is a balance, not a stain.'),
  part('an unstable step', 'cup', 'glass', 'step',
    'seven cups started with alternate high and low levels, levelled in one step at r = 0.25, flipping for ever at 0.5, and flipping wider every step at 0.6, as Euler\'s factor 1 − 4r says', 'the joined cups',
    'rf12.ink', 'Real cups cannot hold a level below empty; the method\'s levels at r = 0.6 run off both ends of the cup, which is how the screen marks a method gone wrong, not water.'),
]);
