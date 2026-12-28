/**
 * Deep dive rf03d2 of the CMRB foundations (book cmrbf), "Leaky memory" (plan section 4, rf03 dive 2; coverage/s1.json
 * ch03.D.1-D.3), branching from rf03's scene `float`. The average value and the mean value theorem on a chalk graph (mean);
 * one stone cistern fed a flash through a brass pipe and leaking through a brass spout, in slow motion (cisterns); two
 * cisterns fed in turn, a lantern lighting when their levels meet at 0.2209 s, wherever they stand (cross); and two cisterns
 * with no leak that never meet (forget). Every value is computed (./rf03-values.js: integral.js, gwave.js, rf03-film.js);
 * the narration is ours, from phase3/ch03.md part D.
 */
import { makeDive, indexOf, part } from '../../../dive-kit.js';
import { set, lab, win, ease, floor, txt, graph, TOP, cisterns, CIS } from './rf03-kit.js';
import { slate } from './rf02-sets.js';
import { fr, keyed as kd, gateLabels } from './rf01-play.js';
import { badgesAfterCard } from './rf02.js';
import { A, G } from '../palettes/kit.js';
import * as V from './rf03-values.js';

export { PROOFS } from './rf03-rigor.js';

const at = (t, pos, look, span = 11.5) => ({ at: t, pos, look, span });
const OC = fr([-3.25, -0.75, 0], 5.2);
export const OBJ = Object.freeze({ mean: fr([-2.6, -0.5, 0], 4.4), cisterns: OC, cross: OC, forget: OC });
export const PAT = Object.freeze({ mean: 'osoo', cisterns: 'ososo', cross: 'ossoo', forget: 'oosos' });
const keyed = (play) => kd(play, OBJ, PAT);
const first = { dur: 3.0, stagger: 0.6, lift: 0.8 };
const step = (t) => ({ at: t, dur: 1.0, stagger: 0.2 });
const shotsOf = (beats) => beats.map((b, i) => (i ? step(b.at) : { at: b.at, ...first }));
const level = (dur) => [at(0, [0.0, 0.9, 10.2], [0.1, -0.3, 0]), at(dur, [0.3, 1.0, 9.9], [0.2, -0.3, 0])];
const sc = (o) => ({ ...o, shots: shotsOf(o.beats), camera: level(o.dur) });
const B = (t, say, concept) => (concept ? { at: t, say, concept } : { at: t, say });
const T4 = [0.4, 4.4, 8.4, 12.6]; const T5 = [...T4, 16.8];
const F = V.fmt;

// ---- mean: e^(−t) on [0, 2] and the rectangle of the same area ------------------------------------------------------------
const meanSet = set('mn', (l) => {
  const gr = graph('mn-gr', [-2.6, -0.55, -0.2], [2.6, 1.6], [0, 2], [0, 1.05], [{ fn: (t) => Math.exp(-t) }, ...(l >= 4.4 ? [{ fn: () => V.MEAN }] : [])], { dots: l >= 8.4 ? [{ x: Number(V.MEAN_C), y: V.MEAN }] : [] });
  return [
    floor('mn-floor'), ...gr.pieces,
    txt('mn-y', 'e^(−t) on [0, 2]', [-2.6, 0.85, -0.12], { h: 0.18 }),
    txt('mn-m', `mean ${V.MEAN_SHOW}`, [-2.6, 1.15, -0.12], { h: 0.18, ink: 'gold', from: 1 }),
    ...slate('mn-pf', l, T4, [[0, 'mean = (1/(b − a)) ∫ₐᵇ f'], [1, `e^(−t), [0, 2]: (1 − e^(−2))/2`], [1, `   = ${V.MEAN_SHOW}  (ends ${V.ENDS.join(', ')})`], [2, 'f continuous: m ≤ mean ≤ M,'], [2, `so f(c) = mean:  c = ${V.MEAN_C}`], [3, 'a jump 0 → 1: mean ½, never ½']]),
  ];
}, (l, end) => [
  lab('rect', 'the chalk line: a rectangle of equal area', [-2.6, -0.2, 0.3], { tone: 'light', size: 'xs', alpha: win(l, 5.0, 5.6, 8.0, 8.4) }),
]);

// ---- one cistern and one flash, slowed forty times ------------------------------------------------------------------------
const FULL = 0.07; // the level that fills a cistern to 1 (J/A = 0.1 is never reached by a 0.1 s flash)
const xs1 = [CIS.XS[0], CIS.XS[1]];
const cisternsSet = set('cs', (l) => {
  const tm = Math.max(0, (l - 4.6) * 0.025); const x = V.trace(tm, 0);
  return [
    floor('cs-floor'),
    ...cisterns('cs', [x / FULL, 0], [tm > 0 && tm < 0.1, false], 0, l, { xs: xs1 }),
    txt('cs-t', `t = ${F(tm, 3)} s`, [CIS.XS[0], TOP + CIS.H + 0.95, 0.2], { h: 0.17, ink: 'chalk' }),
    txt('cs-x', `x = ${F(x, 4)}`, [CIS.XS[0], TOP + CIS.H + 0.65, 0.2], { h: 0.17, ink: 'gold' }),
    ...slate('cs-pf', l, T5, [[0, 'dx/dt = −A x + J  (flash on)'], [1, 'x(t) = (J/A)(1 − e^(−At))'], [1, `x(T) = ${V.FLASH_SHOW[0]};  then × e^(−A s)`], [1, `0.1 s later: ${V.FLASH_SHOW[1]}`], [2, 'x(t) = ∫₀ᵗ e^(−A(t − s)) J(s) ds'], [3, `last 1/A: ${V.SHARE[0]}`], [3, `last 3/A: ${V.SHARE[1]}`], [4, 'leak ∝ depth: our idealisation']], { h: 0.16 }),
  ];
}, (l, end) => [
  lab('slow', 'slowed forty times', [CIS.XS[0], 0.3, 0.4], { tone: 'light', size: 'xs', alpha: win(l, 4.8, 5.4, 8.0, 8.4) }),
  lab('sqrt', 'a real hole drains as √depth', [-3.7, 0.55, 0.3], { tone: 'ember', size: 'xs', alpha: end(17.2) }),
]);

// ---- two cisterns fed in turn ----------------------------------------------------------------------------------------------
const CROSS = Number(V.CROSS);
function pair(id, tm, xs, o = {}) {
  const x1 = V.trace(tm, 0); const x2 = V.trace(tm, 0.2); const d = x2 - x1;
  const lit = tm > 0.2 ? Math.max(0, 1 - Math.abs(tm - CROSS) / 0.012) : 0;
  return { x1, x2, d, pieces: cisterns(id, [x1 / FULL, x2 / FULL], [tm > 0 && tm < 0.1, tm > 0.2 && tm < 0.3], lit, o.l ?? 0, { xs }) };
}
const WIDE = [-4.95, -1.75];
const crossSet = set('cr', (l) => {
  const far = l >= 16.8; const tm = far ? Math.max(0, (l - 16.9) * 0.08) : Math.max(0, Math.min(0.32, (l - 1.0) * 0.03));
  const p = pair('cr', tm, far ? WIDE : xs1, { l });
  return [
    floor('cr-floor'), ...p.pieces,
    txt('cr-t', `t = ${F(tm, 4)} s`, [((far ? WIDE : xs1)[0] + (far ? WIDE : xs1)[1]) / 2, TOP + CIS.H + 0.95, 0.2], { h: 0.18, ink: Math.abs(tm - CROSS) < 0.006 ? 'gold' : 'chalk' }),
    ...slate('cr-pf', l, T5, [[0, 'flash 1: [0, T];  flash 2 from T + ISI'], [1, 'x₁ = (J/A)(1 − e^(−AT)) e^(−A(t−T))'], [1, 'x₂ = (J/A)(1 − e^(−A(t−T−ISI)))'], [1, 'u = e^(−A(t−T)):'], [1, '  u (1 − e^(−AT) + e^(A·ISI)) = 1'], [2, 't = T + (1/A) ln(e^(A·ISI)'], [2, '           + 1 − e^(−AT))'], [2, `T = ISI = 0.1, A = 10:  ${V.CROSS} s`], [3, `ISI 0.05: ${V.CROSS_ISI[0]};  ISI 0.2: ${V.CROSS_ISI[1]}`], [3, `RK4, dt = 0.001: ${V.CROSS_RK4}`], [4, 'no L, no K, no J']], { h: 0.15 }),
  ];
}, (l, end) => [
  lab('lamp', 'the lantern lights when the levels meet', [-3.7, 0.0, 0.4], { tone: 'gold', size: 'xs', alpha: win(l, 7.6, 8.2, 12.2, 12.6) }),
  lab('apart', 'far apart: the same moment', [-3.6, -0.08, 0.4], { tone: 'gold', size: 'xs', alpha: end(17.2) }),
]);

// ---- no leak: a perfect integrator ---------------------------------------------------------------------------------------
const FULL0 = 0.11;
const perfect = (t, on) => Math.max(0, Math.min(0.1, t - on));
const forgetSet = set('fg', (l) => {
  const tm = Math.max(0, Math.min(0.32, (l - 1.0) * 0.03)); const x1 = perfect(tm, 0); const x2 = perfect(tm, 0.2);
  return [
    floor('fg-floor'),
    ...cisterns('fg', [x1 / FULL0, x2 / FULL0], [tm > 0 && tm < 0.1, tm > 0.2 && tm < 0.3], 0, l, { xs: xs1 }).filter((p) => !/-l(eak|k)\d/.test(p.id)),
    txt('fg-x', `x₁ = ${F(x1, 3)}   x₂ = ${F(x2, 3)}`, [-3.7, TOP + CIS.H + 0.95, 0.2], { h: 0.18, ink: 'chalk' }),
    ...slate('fg-pf', l, T4, [[0, 'A = 0:  dx/dt = J  (flash on)'], [0, 'x₁ = J T for ever'], [1, 'x₂ reaches J T at 2T + ISI'], [1, `scan to 0.3 s: ${V.PERFECT === null ? 'no crossing' : 'a crossing'}`], [2, 'summit: still, then a hop'], [3, 'the leak makes the glide']]),
  ];
}, (l, end) => [
  lab('plug', 'no leak: the spouts are gone', [-3.7, 0.55, 0.3], { tone: 'light', size: 'xs', alpha: win(l, 1.4, 2.0, 4.0, 4.4) }),
]);

export const PLAY = Object.freeze(keyed({
  id: 'rf03d2',
  title: 'Leaky memory',
  scenes: [
    sc({ id: 'mean', dur: 17, title: 'The height of equal area', beats: [
      B(0.4, 'Average value: the total divided by the length, (1/(b − a)) ∫ f.'),
      B(4.4, `e^(−t) on [0, 2]: (1 − e^(−2))/2 = ${V.MEAN_SHOW}, nearer the low end.`),
      B(8.4, `A continuous f takes its average somewhere: here at t = ${V.MEAN_C}.`),
      B(12.6, 'Without continuity it fails: a jump from 0 to 1 never equals ½.'),
    ] }),
    sc({ id: 'cisterns', dur: 21, title: 'A cistern fed one flash', model: 'our cell: A = 10, J = 1, T = 0.1 s', beats: [
      B(0.4, 'A leaky cell: dx/dt = −A x + J while the flash is on.'),
      B(4.4, `x(T) = (J/A)(1 − e^(−AT)) = ${V.FLASH_SHOW[0]}; 0.1 s later, ${V.FLASH_SHOW[1]}.`),
      B(8.4, 'In general x(t) = ∫ e^(−A(t − s)) J(s) ds: a fading average.'),
      B(12.6, `The last 1/A carries ${V.SHARE[0]} of the weight; the last 3/A, ${V.SHARE[1]}.`),
      B(16.8, 'Real holes drain as √depth; a leak ∝ depth is our idealisation.'),
    ] }),
    sc({ id: 'cross', dur: 21, title: 'When the levels meet', model: 'our cells: A = 10, T = ISI = 0.1 s', beats: [
      B(0.4, 'Flash 1 fills one cistern; after a gap, flash 2 fills the other.'),
      B(4.4, 'Set the two traces equal and solve for u = e^(−A(t − T)).'),
      B(8.4, `t = T + (1/A) ln(e^(A·ISI) + 1 − e^(−AT)) = ${V.CROSS} s.`),
      B(12.6, `Gaps 0.05 and 0.2 give ${V.CROSS_ISI[0]} and ${V.CROSS_ISI[1]}; RK4 finds ${V.CROSS_RK4}.`),
      B(16.8, 'No L, no K, no J in it: apart, the lantern lights at once.'),
    ] }),
    sc({ id: 'forget', dur: 17, title: 'A cistern that never leaks', beats: [
      B(0.4, 'No leak, A = 0: the first cistern keeps all of J T.'),
      B(4.4, 'The second reaches it only as flash 2 ends: they never cross.'),
      B(8.4, 'The summit between them would sit still, then hop: no glide.'),
      B(12.6, 'Forgetting is what turns two flashes into motion.'),
    ] }),
  ],
}));

export const INDEX = indexOf(PLAY);
export const CREDIT = Object.freeze({
  text: 'Standard mathematics in our own words: the average value and the mean value theorem for integrals, the leaky integrator and its fading weights, the crossing time of two flash traces (Grossberg and Rudd\'s half time) derived anew; OpenStax Calculus Volume 1, section 5.3 (CC BY-NC-SA 4.0); on Wikipedia, Beta movement (CC BY-SA 4.0)',
  href: 'https://openstax.org/books/calculus-volume-1/pages/5-3-the-fundamental-theorem-of-calculus',
  note: 'No text or figure of Conscious Mind, Resonant Brain is reproduced. Every value is computed by the foundations cores integral.js and rf03-film.js and the cmrb core gwave.js (halfTime, flashPair, an RK4 run); A = 10, J = 1 and T = 0.1 s are ours, labelled on screen.',
});
export const CAST = Object.freeze([
  part('leaky accumulation', 'cistern', 'stone', 'cisterns',
    'the stone cistern\'s level is x(t): it rises while the pipe pours (the flash), to 0.0632, and leaks to 0.0233 a tenth of a second later', 'a stone cistern fed by a brass pipe on a wooden post, leaking through a brass spout',
    'rf03d2.cisterns', 'A real hole drains as the square root of the depth; the proportional leak is the idealisation that keeps the law linear.'),
  part('the crossing time', 'lamp', 'brass', 'cross',
    'the brass lantern lights when the two levels meet, at 0.2209 s, and lights at the same moment when the cisterns stand far apart', 'a brass oil lantern between two stone cisterns',
    'rf03d2.cisterns', 'A lantern shows only the moment, while the crossing time is a formula in A, T and the gap alone.'),
  part('the flash', 'pipe', 'water', 'cisterns',
    'water poured through the pipe for 0.1 s is the flash J on [0, T]; the drops stop when the flash ends', 'water running from a brass pipe into the cistern',
    'rf03d2.cisterns', 'A pour starts and stops with a splash, while the flash is a clean step of input strength J.'),
  part('average value', 'chalk board', 'chalk', 'mean',
    'on the board, e^(−t) and the chalk line at its mean 0.4323 enclose the same area over [0, 2]; the gold bead marks where the curve meets it', 'a chalk graph on a slate on an easel',
    'rf03d2.cisterns', 'The board draws one function, while the theorem promises such a point for every continuous function.'),
]);
export const ANCHORS = G('Lamplight and classroom', A('lamp', 'lights at the moment two levels meet'), A('pipe', 'pours for a fixed time, then stops'), A('chalk board', 'where a curve and its average are drawn'));

export const SETS = Object.freeze(gateLabels({ mean: meanSet, cisterns: cisternsSet, cross: crossSet, forget: forgetSet }, PLAY, OBJ, PAT));
export const makeEpisode = ({ glyph, n } = {}) => badgesAfterCard(makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) }));
void ease;
