/**
 * Film rf10 of the CMRB foundations (book cmrbf), "Bifurcations, thresholds and hysteresis": the screenplay (pure data), its
 * index, credit and cast. Plan: docs/rebuild/cmrbf-study/01-PALACE-PLAN.md section 4 (rf10) and coverage/s3.json; the narration
 * is in our own words from the station's synthesis. Every number in a caption is computed (./rf10-values.js).
 *
 *   trough     a marble in honey in a sand trough: phase line, fixed points of x² − 1, f = −V′, no turning back      (ch10.A.1)
 *   stability  u′ = f′(x*)u step by step; slopes −2 and +2; half-time 0.347; the 1 × 1 Jacobian; silent slopes          (A.2)
 *   diagram    the dial r; the bifurcation diagram traced by solving for r; each upright slice a phase line              (A.3)
 *   dunes      the saddle-node: wind smooths a hollow and a crest away; the fold conditions                              (B.1, B.3)
 *   cross      the transcritical: 0 and r exchange stability; a structural zero                                          (B.1, B.3)
 *   fork       the pitchfork, the subcritical jump, the imperfect fork                                                    (B.1, B.2, B.3)
 *   switch     the self-exciting cell: Φ(x), turning points, w > 4, ±0.415 and ±1.066, three rests                         (ch10.C.1)
 *   sweep      the slow sweep: jumps at ±0.45, 0.071 or 0.929 at I = 0; memory, fragility, the spring removed             (C.2, C.3)
 *   edge       the ghost and critical slowing, the quenching threshold; bridge to both dives
 *   memory     the hold: Make a memory switch
 *   coda       Figure and Ground; next station; the cmrb stations this prepares
 */
import { indexOf, part } from '../../../dive-kit.js';
import { fr } from './rf01-play.js';
import { keyed as kd, gateLabels as gl } from './rf06-play.js';
import * as V from './rf10-values.js';

const at = (t, pos, look, span = 11.5) => ({ at: t, pos, look, span });
/** What a phone frames at each caption: o (the object), p (a second object) or s (the slate), one letter per beat. */
const TROUGHF = fr([-3.45, -1.4, 0.45], 4.4); const BOARDF = fr([-0.6, -0.45, -0.1], 3.3); const SWF = fr([-4.25, -1.35, 0.35], 2.8);
const EDGEF = fr([-3.3, -1.1, 0.3], 4.6);
export const OBJ = Object.freeze({
  trough: { o: TROUGHF }, stability: { o: TROUGHF }, diagram: { o: TROUGHF, p: BOARDF }, dunes: { o: TROUGHF, p: BOARDF },
  cross: { o: TROUGHF, p: BOARDF }, fork: { o: TROUGHF, p: BOARDF }, switch: { o: SWF, p: BOARDF }, sweep: { o: SWF, p: BOARDF },
  edge: { o: TROUGHF, p: EDGEF }, memory: { o: fr([-2.25, -0.9, 0.2], 6.2) }, coda: { o: fr([-4.2, -1.3, 0.35], 3.2) },
});
export const PAT = Object.freeze({
  trough: 'ooooo', stability: 'sooss', diagram: 'oppp', dunes: 'oposp', cross: 'opop', fork: 'opsop',
  switch: 'ossppp', sweep: 'popoo', edge: 'oospp', memory: 'oooo', coda: 'ooo',
});
export const keyed = (play) => kd(play, OBJ, PAT);
export const gateLabels = (sets, play) => gl(sets, play, OBJ, PAT);

const first = { dur: 3.0, stagger: 0.6, lift: 0.8 };
const step = (t) => ({ at: t, dur: 1.0, stagger: 0.2 });
const shotsOf = (beats) => beats.map((b, i) => (i ? step(b.at) : { at: b.at, ...first }));
const level = (dur) => [at(0, [0.0, 0.9, 10.2], [0.1, -0.3, 0]), at(dur, [0.3, 1.0, 9.9], [0.2, -0.3, 0])];
/** Looking down a little into the trough. */
const low = (dur) => [at(0, [-0.6, 2.6, 9.8], [-0.3, -0.8, 0]), at(dur, [-0.3, 2.7, 9.5], [-0.2, -0.8, 0])];
const sc = (o) => ({ ...o, shots: shotsOf(o.beats), camera: o.camera ?? (o.floor ? low(o.dur) : level(o.dur)) });
const B = (t, say, concept) => (concept ? { at: t, say, concept } : { at: t, say });
const EX = 'our example: f(x) = x² − 1';
const SN = V.SN; const TC = V.TC; const PF = V.PF;

export const PLAY = Object.freeze(keyed({
  id: 'rf10',
  title: 'Bifurcations, thresholds and hysteresis',
  scenes: [
    sc({ id: 'trough', dur: 21, floor: true, title: 'A marble in a honey trough', model: EX, beats: [
      B(0.4, 'Flow on a line, x′ = f(x): phase-line arrows show the sign of f.', 'phase line'),
      B(4.4, `Fixed point: f(x*) = 0. Here rests at ${V.TROUGH.lo} and +${V.TROUGH.hi}.`, 'fixed point'),
      B(8.4, 'f = −V′: the marble slides down V, slowed by honey.'),
      B(12.6, 'Honey forbids overshoot: one solution through each point, so no turning back.'),
      B(16.8, 'A path on a line is monotonic: no oscillation without a second dimension.'),
    ] }),
    sc({ id: 'stability', dur: 21, floor: true, title: 'A nudge in the hollow', model: EX, beats: [
      B(0.4, 'Write x = x* + u; Taylor gives u′ = f′(x*) u + O(u²).', 'linear stability'),
      B(4.4, `At ${V.TROUGH.lo} the slope is ${V.TROUGH.sLo}: stable. At +${V.TROUGH.hi} it is +${V.TROUGH.sHi}: unstable.`),
      B(8.4, `A small nudge at ${V.TROUGH.lo} halves in ln 2/2 = ${V.HALF}.`),
      B(12.6, 'The slope is the 1 × 1 Jacobian; in the plane its eigenvalues decide.'),
      B(16.8, 'Slope 0 is silent: −x³ attracts, x³ repels, x² is half-stable.'),
    ] }),
    sc({ id: 'diagram', dur: 17, floor: true, title: 'Turning the dial', model: 'our example: f(x; r) = r + x²', beats: [
      B(0.4, 'Turn a dial r slowly: f(x; r) = r + x² changes shape.'),
      B(4.4, 'Bifurcation diagram: fixed points against r, solid stable, dashed unstable.', 'bifurcation diagram'),
      B(8.4, `x* = ±√(−r): ±1, then ±0.5, then none past 0.`),
      B(12.6, 'Each upright slice is a phase line; a bifurcation changes its story.'),
    ] }),
    sc({ id: 'dunes', dur: 21, floor: true, title: 'Wind on the dunes', beats: [
      B(0.4, 'Wind reshapes the sand: a hollow and a crest drift together.'),
      B(4.4, `Saddle-node at r = −0.25: ${SN[0].x} with slope ${SN[0].s}, ${SN[1].x} with slope +${SN[1].s}.`, 'saddle-node'),
      B(8.4, 'At r = 0 they merge into one half-stable point; past it, none.'),
      B(12.6, 'Fold conditions: f = fₓ = 0; fₓₓ ≠ 0; fᵣ ≠ 0.'),
      B(16.8, 'Two equations in x and r, two open inequalities: folds are generic.'),
    ] }),
    sc({ id: 'cross', dur: 17, floor: true, title: 'Two rests that trade places', model: 'our example: f(x; r) = rx − x²', beats: [
      B(0.4, 'x′ = rx − x²: rest points 0 and r, for every r.'),
      B(4.4, `Transcritical at r = 0.5: ${TC[0].x} with slope ${TC[0].s}, ${TC[1].x} with slope ${TC[1].s}.`, 'transcritical'),
      B(8.4, 'At r = 0 they cross and exchange stability; nothing is destroyed.'),
      B(12.6, 'Natural where activity cannot fall below zero: zero always rests.'),
    ] }),
    sc({ id: 'fork', dur: 21, floor: true, title: 'A symmetric trough splits', model: 'our example: f(x; r) = rx − x³', beats: [
      B(0.4, 'x′ = rx − x³ is symmetric: x and −x behave alike.'),
      B(4.4, `Pitchfork at r = 1: ${PF[1].x} with slope ${PF[1].s}; ±1 with slope ${PF[0].s}.`, 'pitchfork'),
      B(8.4, `Subcritical rx + x³ − x⁵ at r = −0.1: ±${V.SUBV.inner} unstable, ±${V.SUBV.outer} stable.`),
      B(12.6, 'Subcritical: the state jumps at r = 0 and falls back only at −1/4.'),
      B(16.8, `A bias of 0.1 splits the fork: ${V.IMPV.pts.join(', ')}.`),
    ] }),
    sc({ id: 'switch', dur: 25, title: 'A switch that snaps', model: 'our model: one self-exciting cell', beats: [
      B(0.4, 'A cell excites itself: x′ = −x + S(w(x − ½) + I).'),
      B(4.4, 'At rest x = S(…); inverting S gives the input I = Φ(x).'),
      B(8.4, 'Φ turns where dI/dx = 0, that is x(1 − x) = 1/w.'),
      B(12.6, 'x(1 − x) is at most ¼: a fold needs w > 4.'),
      B(16.8, `w = 6: folds at x = ${V.HYS.x6}, inputs ±${V.HYS.up6}; w = 8: ±${V.HYS.up8}.`),
      B(20.8, `At I = 0: rests ${V.LAMP0.lo} and ${V.LAMP0.hi}; ${V.LAMP0.mid} between, unstable.`, 'bistability'),
    ] }),
    sc({ id: 'sweep', dur: 21, title: 'Sweeping the input', model: 'our model: w = 6, steps of 0.05', beats: [
      B(0.4, 'Sweep I up in steps of 0.05, letting the lamp settle each time.'),
      B(4.4, `It stays dim, then jumps at ${V.SWEEPV.up}; coming down, it falls at ${V.SWEEPV.down}.`, 'hysteresis'),
      B(8.4, `At I = 0: ${V.SWEEPV.rise} after rising, ${V.SWEEPV.fall} after falling. The past matters.`),
      B(12.6, `A pulse past ${V.HYS.up6} leaves it lit: memory, fragile near the folds.`),
      B(16.8, 'Below w = 4 the spring is gone: the lamp dims smoothly, no memory.'),
    ] }),
    sc({ id: 'edge', dur: 21, floor: true, title: 'The neck and the jars', beats: [
      B(0.4, `Past a fold, r = 0.01: the ghost holds the marble ${V.PASS.exact[0]} units.`, 'bottleneck'),
      B(4.4, `Quadruple r, the time halves: ${V.PASS.exact.join(', ')}, near π/√r.`),
      B(8.4, `Before a fold recovery slows: time constant ${V.RET.a}, then ${V.RET.b} at r = −0.01.`, 'critical slowing'),
      B(12.6, `Alone, a cell above threshold ${V.QUENCH.thr} rises to ${V.QUENCH.stored}; below, it drains.`, 'quenching threshold'),
      B(16.8, 'First dive: necks and early warning. Second: thresholds in brain models.'),
    ] }),
    sc({ id: 'memory', dur: 17, title: 'Make a memory switch', hold: { at: 14.6, id: 'memory' }, model: 'our model: one self-exciting cell', beats: [
      B(0.4, 'Your turn: two dials set the gain w and the input I.'),
      B(4.4, 'Find a gain where the loop opens; the board shows the switching inputs.'),
      B(8.4, 'Light the lamp with a pulse, return I to 0, then switch it off.'),
      B(12.6, 'The lamp keeps its state only while w stays above 4.'),
    ] }),
    sc({ id: 'coda', dur: 13, title: 'Figure and Ground', beats: [
      B(0.4, 'Figure: a switch that remembers. Ground: two folds facing each other.'),
      B(4.4, 'A dial turned slowly changes the story only at computed points.'),
      B(8.6, 'Next: rf11, rhythm. Prepares c03, c12, c04 and c15.'),
    ] }),
  ],
}));

export const INDEX = indexOf(PLAY);

export const CREDIT = Object.freeze({
  text: 'Standard mathematics in our own words: flows on a line, linear stability, bifurcation diagrams, the saddle-node, transcritical and pitchfork bifurcations, bistability and hysteresis in a self-exciting cell, bottlenecks and critical slowing, worked from our own synthesis; H. Sayama, Introduction to the Modeling and Analysis of Complex Systems (open textbook on LibreTexts), section 8.2 Bifurcations in 1-D continuous-time models; V. Dakos and colleagues, Methods for detecting early warnings of critical transitions in time series (PLoS ONE 2012, open); on Wikipedia (CC BY-SA 4.0), Saddle-node bifurcation and Miniature snap-action switch',
  href: 'https://math.libretexts.org/Bookshelves/Scientific_Computing_Simulations_and_Modeling/Introduction_to_the_Modeling_and_Analysis_of_Complex_Systems_(Sayama)/08%3A_Bifurcations/8.02%3A_Bifurcations_in_1-D_Continuous-Time_Models',
  note: 'No text or figure of Conscious Mind, Resonant Brain is reproduced. Every number on screen is computed by the foundations cores bifurcation.js and ode.js and by the cmrb cores signal.js and gwave.js; f = x² − 1, the families rx − x², rx − x³, rx + x³ − x⁵ and the bias 0.1 are examples, and the self-exciting cell (logistic S, w = 6) is a model, labelled on screen. Every marble, rest point, branch and blade stands where a computed value puts it.',
});

export const CAST = Object.freeze([
  part('a flow on a line', 'marble', 'glass', 'trough',
    'a glass marble in honey on sand heaped to V = x − x³/3 slides along the computed RK4 run of x′ = x² − 1 from 0.9 to the hollow at −1, never past it', 'a long wooden trough with a glass front, sand, a skin of honey, a glass marble, a chalk phase line on the floor',
    'rf10.trough', 'A marble without honey would overshoot the hollow and swing back: a first-order flow never does, so the film keeps the honey on.'),
  part('the three bifurcations', 'sand dune', 'sand', 'dunes',
    'the sand re-forms at each beat to V for the dial r: a hollow and a crest drift together and vanish at r = 0, as the board\'s branches x* = ±√(−r) meet', 'the trough\'s sand reshaped between beats, the diagram board with brass and chalk branches',
    'rf10.dunes', 'A lopsided trough splits unevenly and one branch detaches: the imperfect pitchfork, shown with the bias 0.1.'),
  part('bistability and hysteresis', 'light switch', 'brass', 'switch',
    'a snap-action switch whose blade tip stands at the computed rest x of x′ = −x + S(w(x − ½) + I), its slider at the input I, its preloaded spring the self-excitation', 'a wooden base, brass hinge, blade, curved spring, contacts and slider, a lamp on a cord',
    'rf10.switch', 'Below w = 4 the switch has no snap and the lamp dims smoothly: shown with the curved spring taken out.'),
  part('the stable branches', 'wire', 'brass', 'diagram',
    'brass wire bent along the stable rest points of r + x² against r, chalk dashes along the unstable ones, both traced by solving f(x; r) = 0 for r at each x', 'the upright board with chalk axes, brass wire, chalk dashes and a gold slice',
    'rf10.dunes', 'A wire is one rigid piece, while a branch is many separate rest points, one for each r; the wire only joins them for the eye.'),
  part('the state, on or off', 'lamp', 'glass', 'sweep',
    'the lamp\'s filament glows as bright as the computed settled x of the sweep: dim up to I = 0.45, bright down to I = −0.45', 'a glass bulb with its inner wall on a brass socket and wooden foot, a gold filament',
    'rf10.switch', 'A lamp is lit or dark, while x = 0.071 or 0.929 is graded; the glow scales with x so the grades stay visible.'),
]);
