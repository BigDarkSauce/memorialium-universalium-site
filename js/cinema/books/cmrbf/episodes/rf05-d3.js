/**
 * Deep dive rf05d3 of the CMRB foundations (book cmrbf), "Trusting a run" (plan section 4, rf05 dive 3; coverage/s1.json
 * ch05.E.1-E.3), branching from rf05's scene `walk`. A surveyor's table with a plumb line, a spirit level and a measuring
 * chain beside the trace of c03's linear network, whose total settles at B − A = 0.900 (instruments); c03's May–Leonard trio,
 * its lengthening visits and the losers falling toward the end of finite precision (artefact); and frames read from stored
 * samples by a lantern that walks forward, back and jumps (frames). Every value is computed (./rf05-values.js: ode.js,
 * rf05-film.js, signal.js); the narration is ours, from phase3/ch05.md part E.
 */
import { makeDive, indexOf, part } from '../../../dive-kit.js';
import { set, lab, win, floor, txt, graph, TOP, range, table, TB, lantern } from './rf05-kit.js';
import { slate } from './rf02-sets.js';
import { fr, keyed as kd, gateLabels } from './rf01-play.js';
import { recurrentAt } from '../../../../core/cmrb/signal.js';
import * as V from './rf05-values.js';

export { PROOFS } from './rf05-rigor.js';

const at = (t, pos, look, span = 11.5) => ({ at: t, pos, look, span });
export const OBJ = Object.freeze({ instruments: fr([-2.85, -0.5, 0], 5.6), artefact: fr([-2.6, -0.3, 0], 5.0), frames: fr([-2.7, -0.45, 0], 5.0) });
export const PAT = Object.freeze({ instruments: 'oooooo', artefact: 'oooss', frames: 'soooo' });
const keyed = (play) => kd(play, OBJ, PAT);
const first = { dur: 3.0, stagger: 0.6, lift: 0.8 };
const step = (t) => ({ at: t, dur: 1.0, stagger: 0.2 });
const shotsOf = (beats) => beats.map((b, i) => (i ? step(b.at) : { at: b.at, ...first }));
const level = (dur) => [at(0, [0.0, 0.9, 10.2], [0.1, -0.3, 0]), at(dur, [0.3, 1.0, 9.9], [0.2, -0.3, 0])];
const sc = (o) => ({ ...o, shots: shotsOf(o.beats), camera: level(o.dur) });
const B = (t, say, concept) => (concept ? { at: t, say, concept } : { at: t, say });
const T5 = [0.4, 4.4, 8.4, 12.6, 16.8]; const T6 = [...T5, 20.8];
const F = V.fmt; const run = (l, a, b) => Math.min(1, Math.max(0, (l - a) / (b - a)));
const sum = (a) => a.reduce((s, v) => s + v, 0);

// ---- instruments: the surveyor's table and c03's total --------------------------------------------------------------------------
const GI = [-1.4, -0.45, -0.35]; const GIS = [1.3, 0.9];
const instrumentsSet = set('in', (l) => {
  const r = V.c03Run(); const show = V.c03Show(); const tm = 12 * run(l, 8.6, 12.0); const tot = sum(recurrentAt(r, tm));
  const lit = l < 4.4 ? [1, 1, 1] : l < 8.4 ? [1, 0.25, 0.25] : l < 12.6 ? [0.25, 1, 0.25] : l < 16.8 ? [0.25, 0.25, 1] : [1, 1, 1];
  return [
    floor('in-floor'),
    ...table('in-t', Math.max(-1, Math.min(1, (tot - (V.C03.B - V.C03.A)) * 6)), l >= 12.6 && l < 14.8 ? 1 : 0.5, lit),
    ...graph('in-gr', GI, GIS, [0, 12], [0.7, 1.0], [{ fn: (t) => sum(recurrentAt(r, t)), upto: Math.max(0.05, tm) }, { fn: () => V.C03.B - V.C03.A }], { dots: [{ x: tm, y: tot }] }).pieces,
    txt('in-gt', `linear total: ${F(tot, 3)}`, [GI[0] - 0.65, GI[1] + GIS[1] / 2 + 0.42, GI[2] + 0.08], { h: 0.15, ink: 'gold', align: 'left' }),
    ...slate('in-pf', l, T6, [[0, 'four checks, four faults'], [1, 'closed form: wrong weights, signs'], [2, 'S′ = −A S + (B − S) S'], [2, `S → B − A = ${show.bA}: run ${show.total}`], [3, 'halving: ratio 2 or 16, or a bug'], [4, 'determinism: no random, no clock'], [5, 'checks test the code, not the brain']], { h: 0.16 }),
  ];
}, (l) => [
  lab('plumb', 'the plumb line: a closed form', [TB.X + 0.9, 0.35, 0.0], { tone: 'gold', size: 'xs', alpha: win(l, 4.8, 5.4, 8.0, 8.4) }),
  lab('lvl', 'the spirit level: an invariant', [TB.X - 0.2, -1.55, 0.6], { tone: 'gold', size: 'xs', alpha: win(l, 8.8, 9.4, 12.2, 12.6) }),
  lab('ch', 'the chain at two lengths: halving', [TB.X - 0.6, -0.75, 0.0], { tone: 'gold', size: 'xs', alpha: win(l, 13.0, 13.6, 16.4, 16.8) }),
]);

// ---- artefact: the May–Leonard trio --------------------------------------------------------------------------------------------
const GA = [-2.6, 0.55, -0.5]; const GAS = [3.0, 0.7]; const GL = [-2.6, -1.05, 0.25]; const GLS = [3.0, 0.55];
let paths = null;
function mayPaths() {
  if (paths) return paths;
  const m = V.mayRun(); const ga = graph('x', GA, GAS, [0, 400], [0, 1], []); const gl = graph('x', GL, GLS, [0, 400], [-12, 0], []);
  const idx = range(Math.floor(m.times.length / 2)).map((k) => 2 * k);
  paths = {
    x1: idx.map((k) => ga.map(m.times[k], m.frames[3 * k])),
    lo: idx.map((k) => gl.map(m.times[k], Math.log10(Math.max(1e-300, Math.min(m.frames[3 * k], m.frames[3 * k + 1], m.frames[3 * k + 2]))))),
  };
  return paths;
}
const artefactSet = set('af', (l) => {
  const p = mayPaths(); const s = V.mayShow(); const n = Math.max(2, Math.floor(p.x1.length * run(l, 0.8, 8.0)));
  const ga = graph('af-ga', GA, GAS, [0, 400], [0, 1], []); const gl = graph('af-gl', GL, GLS, [0, 400], [-12, 0], []);
  return [
    floor('af-floor'), ...ga.pieces, ...gl.pieces,
    { id: 'af-x1', kind: 'tubes', material: 'chalk', channel: 1, paths: [p.x1.slice(0, n)], thick: 0.012, g: 160, float: 'chalk drawn on the slate' },
    ...(l >= 8.4 ? [{ id: 'af-lo', kind: 'tubes', material: 'chalk', channel: 1, paths: [p.lo], thick: 0.012, g: 120, float: 'chalk drawn on the slate' }] : []),
    txt('af-t1', 'first population, t = 0 … 400', [GA[0] - 1.45, GA[1] + GAS[1] / 2 + 0.38, GA[2] + 0.08], { h: 0.15, align: 'left' }),
    ...(l >= 8.4 ? [txt('af-t2', `smallest, log₁₀: down to ${s.loser}`, [GL[0] - 1.45, GL[1] + GLS[1] / 2 + 0.36, GL[2] + 0.08], { h: 0.15, ink: 'gold', align: 'left' })] : []),
    ...slate('af-pf', l, T5, [[0, 'x′ = x(1 − x − α y − β z), …'], [1, `peaks ${s.peaks.join(', ')}`], [2, `gaps ${s.gaps.join(', ')}`], [2, `losers at ${s.loser}`], [3, `doubles end near ${V.FLOOR_DBL}`], [3, 'logs keep cycling; plain values stop'], [4, 'label it: an artefact']], { h: 0.16 }),
  ];
}, (l) => [
  lab('long', 'each visit longer than the last', [GA[0] + 0.6, 0.95, 0.0], { tone: 'gold', size: 'xs', alpha: win(l, 4.8, 5.4, 12.2, 12.6) }),
]);

// ---- frames: a lantern reads stored samples ------------------------------------------------------------------------------------
const GF = [-2.6, -0.35, -0.3]; const GFS = [2.8, 1.1]; const H = V.INTERP.h;
const SAMP = range(13).map((k) => ({ x: k * H, y: Math.exp(-k * H) }));
const lin = (t) => { const k = Math.min(11, Math.floor(t / H)); const u = t / H - k; return SAMP[k].y + (SAMP[k + 1].y - SAMP[k].y) * u; };
/** The frame time the lantern stands at: forward 0 → 2.6, back to 0.6, then a jump to 1.37 and to 0.3 and back to 1.37. */
function frameT(l) {
  if (l < 4.4) return 0; if (l < 8.4) return 2.6 * run(l, 4.6, 8.2); if (l < 12.6) return 2.6 - 2.0 * run(l, 8.6, 12.4);
  if (l < 14.6) return 1.37; if (l < 16.8) return 0.3; return 1.37;
}
const framesSet = set('fm', (l) => {
  const t = frameT(l); const g = graph('fm-gr', GF, GFS, [0, 3], [0, 1.05], [{ fn: (u) => Math.exp(-u) }], { dots: SAMP });
  const X = g.map(t, 0)[0];
  return [
    floor('fm-floor'), ...g.pieces,
    ...lantern('fm-lamp', { foot: [X, TOP, 0.7], height: 0.8, floorY: TOP }).pieces,
    txt('fm-r', `frame t = ${F(t, 2)}:  x = ${F(lin(t), 4)}`, [GF[0] - 1.4, GF[1] + GFS[1] / 2 + 0.42, GF[2] + 0.08], { h: 0.16, ink: 'gold', align: 'left' }),
    ...slate('fm-pf', l, T5, [[0, 'RK4 dt 0.01; a sample every 0.25'], [1, 'between samples: a straight line'], [2, `largest error ${V.INTERP.err}`], [2, `bound h²/8 = ${V.INTERP.bound}`], [3, 'frameAt(t): one stored run'], [4, 'the step never follows the screen']], { h: 0.16 }),
  ];
}, (l) => [
  lab('dots', 'gold beads: the stored samples', [GF[0] + 0.6, 0.35, 0.0], { tone: 'gold', size: 'xs', alpha: win(l, 0.8, 1.4, 4.0, 4.4) }),
  lab('same', 'same t, same reading, however it got here', [GF[0] + 0.4, -1.75, 0.9], { tone: 'gold', size: 'xs', alpha: win(l, 13.0, 13.6, 16.4, 20.8) }),
]);

export const PLAY = Object.freeze(keyed({
  id: 'rf05d3',
  title: 'Trusting a run',
  scenes: [
    sc({ id: 'instruments', dur: 25, title: 'Plumb line, spirit level, chain', model: 'c03\'s linear network: A = 0.1, B = 1, RK4 dt = 0.01', beats: [
      B(0.4, 'A surveyor trusts a reading when independent instruments agree.'),
      B(4.4, 'Plumb line: a closed form, an answer the code did not compute.', 'closed-form check'),
      B(8.4, `Spirit level: an invariant. c03's linear total settles at B − A = ${V.c03Show().total}.`, 'invariant'),
      B(12.6, 'Chain at two lengths: halving must change the answer by the predicted factor.'),
      B(16.8, 'Same reading every morning: determinism. No random draws, no clock.', 'determinism'),
      B(20.8, 'Agreement shows the code solves the model, not that the model is the brain.'),
    ] }),
    sc({ id: 'artefact', dur: 21, title: 'A trace only rounding sees', model: 'c03\'s May–Leonard trio: α = 0.8, β = 1.3, RK4 dt = 0.01', beats: [
      B(0.4, 'c03\'s May–Leonard trio: populations take turns, each visit longer.'),
      B(4.4, `Peaks of the first population at ${V.mayShow().peaks.join(', ')}.`),
      B(8.4, `Gaps ${V.mayShow().gaps.join(', ')}, lengthening; the losers fall to ${V.mayShow().loser}.`),
      B(12.6, `Doubles end near ${V.FLOOR_DBL}: a loser rounded there cannot return.`),
      B(16.8, 'The late capture is labelled: finite precision\'s artefact, not the model\'s.', 'artefact'),
    ] }),
    sc({ id: 'frames', dur: 21, title: 'A lantern reads the record', model: 'our example: x = e⁻ᵗ sampled every 0.25', beats: [
      B(0.4, 'Integrate at dt = 0.01; store a sample every 0.25 for the frames.'),
      B(4.4, 'A frame between samples is read off a straight line between them.'),
      B(8.4, `On e⁻ᵗ its largest error is ${V.INTERP.err}, under the bound h²/8 = ${V.INTERP.bound}.`),
      B(12.6, 'frameAt(t) is pure: forward, backward or jumping, the same picture.'),
      B(16.8, 'Never step by the screen\'s frame rate: two screens would differ.'),
    ] }),
  ],
}));

export const INDEX = indexOf(PLAY);
export const CREDIT = Object.freeze({
  text: 'Standard numerical analysis in our own words: closed-form checks, invariants, step halving and determinism, finite-precision artefacts, and frames interpolated from stored samples, worked from our own synthesis; on Wikipedia, Euler method (rounding error) and Plumb bob (CC BY-SA 4.0); OpenStax Calculus Volume 2, section 4.2 (CC BY-NC-SA 4.0)',
  href: 'https://en.wikipedia.org/wiki/Euler_method',
  note: 'No text or figure of Conscious Mind, Resonant Brain is reproduced. Every value is computed by the foundations cores ode.js and rf05-film.js and the cmrb core signal.js (recurrent, mayLeonard: c03\'s runs); the sampled curve e⁻ᵗ is our example. The plumb bob is a tapered brass weight on a thread, as surveyors hang one.',
});
export const CAST = Object.freeze([
  part('trust', 'plumb line', 'brass', 'instruments',
    'the plumb line is the closed form, the spirit level\'s bubble the invariant (it centres as c03\'s total reaches 0.900), the chain laid at two lengths step halving', 'a stone table on two columns, a brass plumb bob on a thread from a wooden arm, an iron spirit level with its vial, a brass chain',
    'rf05d3.instruments', 'A caption: agreement among checks shows the code solves the model; it says nothing about whether the model is the brain.'),
  part('determinism', 'spirit level', 'iron', 'instruments',
    'the same bubble in the same place each time the run is repeated: same inputs, same numbers, bit for bit', 'an iron spirit level with a glass vial on the stone table',
    'rf05d3.instruments', 'A level can be knocked; a pure run cannot be, unless something outside its inputs, a clock or a random draw, enters it.'),
  part('the invariant', 'spirit level', 'glass', 'instruments',
    'the bubble in the glass vial drifts while c03\'s total is off its theorem value and centres when the total reaches B − A = 0.900', 'the glass vial of the iron spirit level on the stone table',
    'rf05d3.instruments', 'A bubble shows level against gravity; the invariant is a theorem about the equations, which the run is checked against.'),
  part('step halving', 'measuring chain', 'brass', 'instruments',
    'the chain is laid at full length and then at half: halving the step must change the answer by the factor the order predicts, 2 for Euler, 16 for RK4', 'a brass measuring chain laid along the stone table',
    'rf05d3.instruments', 'A chain measures a length directly; halving measures the method only through how its error changes.'),
  part('frames from stored samples', 'lantern', 'brass', 'frames',
    'the lantern stands under the frame time and lights the reading interpolated between stored samples: the same at t = 1.37 whether reached forward, backward or by a jump', 'a brass oil lantern on the floor before a slate graph of e⁻ᵗ with gold sample beads',
    'rf05d3.frames', 'A lantern lights what is there; the frame between two samples is computed by a straight line, not seen.'),
]);

export const SETS = Object.freeze(gateLabels({ instruments: instrumentsSet, artefact: artefactSet, frames: framesSet }, PLAY, OBJ, PAT));
export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });
