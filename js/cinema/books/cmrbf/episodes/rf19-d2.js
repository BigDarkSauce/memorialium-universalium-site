/**
 * Deep dive rf19d2 of the CMRB foundations (book cmrbf), "Two variables" (plan section 4, rf19 dive 2; coverage/s5.json
 * ch19.E.1 to E.3), branching from rf19's scene `bucket`. FitzHugh-Nagumo on an upright table: a ridge of sand along the cubic
 * v-nullcline, a brass rod along the straight w-nullcline, a glass marble at the state (v, w): one equilibrium for every input,
 * kicks that return or leap (fold); the Jacobian's trace and determinant, the two Hopf currents and the cycle between them
 * (hopf); time-scale separation and what two variables cannot say (misses). Every value is computed by spike.js and
 * rf19-film.js; the narration is ours. The model is external (FitzHugh 1961, a = 0.7, b = 0.8, ε = 0.08).
 */
import { makeDive, indexOf, part } from '../../../dive-kit.js';
import { set, lab, win, floor, TOP, range, plotBoard, curve, baseLine, PB, bP, slope, marble } from './rf19-kit.js';
import { slate } from './rf07-sets.js';
import { keyed as kd, gateLabels as gl } from './rf06-play.js';
import { fr } from './rf01-play.js';
import { T5, T6 } from './rf19-play.js';
import { beatOf } from './rf14-sets.js';
import { say, gold } from './rf19-sets.js';
import * as V from './rf19-values.js';

export { PROOFS } from './rf19-rigor.js';
const S = V.S; const R = V.R; const fmt = V.fmt; const TABLE = V.TABLE;

// ---- the values ---------------------------------------------------------------------------------------------------------------
const EQ_I = [0, 0.3, 0.4, 1.0, 1.5];
const EQ = EQ_I.map((I) => S.fhnEquilibrium(I));
const H = S.fhnHopf(); const EPS = 0.08; const Bb = 0.8;
export const FHV = Object.freeze({
  eq: EQ.map((e) => ({ v: fmt(e.v, 4), w: fmt(e.w, 4), tr: fmt(e.trace, 4), det: fmt(e.det, 4), stable: e.stable })),
  hv: fmt(H.v[1], 4), hI: H.I.map((x) => fmt(x, 4)), detH: fmt(EPS * (1 - Bb * EPS * Bb), 4),
  period: fmt(TABLE.fhnPeriod, 2), kick: fmt(TABLE.fhnKick, 3), fast: fmt(100 * TABLE.fhnFast, 1),
  kicks: [0.2, 0.4, 0.6, 0.8, 1.0].map((d) => fmt(R.fhnKick(d), 3)), leap: fmt(R.fhnKick(0.6), 1),
}); // −1.1994 −0.6243 −0.5026 0.1081 … | 0.9675 | 0.3313 1.4187 | 0.0759 | 39.47 | 0.555 | 10.8
const E0 = EQ[0];
const KICK_SMALL = R.fhnRun(0, [E0.v + 0.4, E0.w], { dt: 0.05, T: 60 });
const KICK_BIG = R.fhnRun(0, [E0.v + 0.8, E0.w], { dt: 0.05, T: 60 });
const CYCLE = R.fhnRun(0.5, [-1.2, -0.6], { dt: 0.05, T: 400 });
const C0 = Math.round(200 / CYCLE.dt); // the cycle, once settled

const at3 = (t, pos, look, span = 11.5) => ({ at: t, pos, look, span });
const TABLEF = fr([-3.9, -0.6, 0.2], 4.0); const BOARD = fr([-0.6, -0.45, -0.1], 3.0);
export const OBJ = Object.freeze({ fold: { o: TABLEF, p: BOARD }, hopf: { o: TABLEF, p: BOARD }, misses: { o: TABLEF, p: BOARD } });
export const PAT = Object.freeze({ fold: 'ossooo', hopf: 'osspoo', misses: 'opooo' });
const keyed = (play) => kd(play, OBJ, PAT);
const first = { dur: 3.0, stagger: 0.6, lift: 0.8 };
const step = (t) => ({ at: t, dur: 1.0, stagger: 0.2 });
const shotsOf = (beats) => beats.map((b, i) => (i ? step(b.at) : { at: b.at, ...first }));
const level = (dur) => [at3(0, [0.0, 2.6, 9.9], [0.1, -0.75, 0]), at3(dur, [0.3, 2.7, 9.6], [0.2, -0.75, 0])];
const sc = (o) => { const T = o.beats.length === 6 ? T6 : T5; const beats = o.beats.map((b, i) => ({ ...b, at: T[i] })); const dur = o.beats.length === 6 ? 21 : 17.6; return { ...o, beats, dur, shots: shotsOf(beats), camera: level(dur) }; };
const B = (s, concept) => (concept ? { at: 0, say: s, concept } : { at: 0, say: s });
const F = FHV; const MODEL = 'FitzHugh-Nagumo, a 0.7, b 0.8, ε 0.08 (external); units arbitrary';

export const PLAY = Object.freeze(keyed({
  id: 'rf19d2',
  title: 'Two variables',
  scenes: [
    sc({ id: 'fold', title: 'A marble on a folded ridge', model: MODEL, beats: [
      B('FitzHugh built two variables from van der Pol\'s: v fast, w slow.', 'FitzHugh-Nagumo'),
      B('dv/dt = v − v³/3 − w + I;  dw/dt = ε(v+a−bw).'),
      B('Nullclines: an S, w = v−v³/3+I, where v rests; a line, where w rests.'),
      B('With b < 1 the line meets the S once: one equilibrium, any I.'),
      B(`At I = 0: (${F.eq[0].v}, ${F.eq[0].w}), trace ${F.eq[0].tr}: stable.`),
      B(`Kicks of 0.2, 0.4 return; 0.6, 0.8, 1.0 leap to v near ${F.leap}.`),
    ] }),
    sc({ id: 'hopf', title: 'The table tilts', model: MODEL, beats: [
      B(`The leap begins near a kick of ${F.kick}: steep, yet no sharp separatrix.`, 'separatrix'),
      B('There the Jacobian has trace 1−v²−εb and det ε(1−b(1−v²)).'),
      B(`Trace zero at v = ±${F.hv}: at I = ${F.hI[0]} and ${F.hI[1]}.`),
      B(`There det = ${F.detH} > 0: a complex pair crosses. A Hopf bifurcation.`, 'Hopf bifurcation'),
      B('At I = 0.3, 0.4, 1.0, 1.5: stable, unstable, unstable, stable.'),
      B(`Between the two, a limit cycle: period ${F.period} at I = 0.5.`),
    ] }),
    sc({ id: 'misses', title: 'What two variables leave out', model: MODEL, beats: [
      B(`Most of the loop is slow: |dv/dt| > 0.5 for ${F.fast}% of it.`),
      B('Fast jumps across, slow drift along the S: because ε is small.'),
      B('While w is high the left branch lies low: refractory, a bigger kick.'),
      B('Units are arbitrary: no millivolts, no milliseconds, no block current.'),
      B('Four variables become two; the loop resembles a spike only in shape.'),
    ] }),
  ],
}));

// ---- the sets -------------------------------------------------------------------------------------------------------------------------------
const VXp = (v) => (v + 2.4) / 4.8; const VYp = (v) => 0.75 + 0.55 * v;
const trailOf = (run, k0, k1) => range(41).map((i) => { const k = Math.min(run.v.length - 1, Math.round(k0 + ((k1 - k0) * i) / 40)); return [run.v[k], run.w[k]]; });
const vTrace = (id, run, k0, k1, o) => curve(id, range(81).map((i) => { const k = Math.min(run.v.length - 1, Math.round(k0 + ((k1 - k0) * i) / 80)); return [i / 80, VYp(run.v[k])]; }), o);
const foldSet = set('fd', (l) => {
  const b = beatOf(l, T6); let v = E0.v; let w = E0.w; let trail = null; let run = null; let k = 0;
  if (b === 5) { const big = l > T6[5] + 1.6; run = big ? KICK_BIG : KICK_SMALL; const u = Math.max(0, l - T6[5] - (big ? 1.6 : 0.1)); k = Math.min(run.v.length - 1, Math.round((u * 30) / run.dt)); v = run.v[k]; w = run.w[k]; trail = trailOf(run, 0, k); }
  return [
    floor('fd-floor'), ...slope('fd-sl', 0), ...marble('fd-m', v, w, trail),
    ...plotBoard('fd'), baseLine('fd-base'), curve('fd-zero', [[0, VYp(0)], [1, VYp(0)]], { straight: true, thick: 0.005 }),
    ...(run && k > 1 ? [vTrace('fd-v', run, 0, k, { material: 'thread', tint: '#e0b04a', thick: 0.012 })] : []),
    say('fd-r0', b === 5 ? `v ${fmt(v, 2)},  w ${fmt(w, 2)}` : 'sand: v still;  brass: w still', 0),
    say('fd-r1', b === 5 ? (l > T6[5] + 1.6 ? 'kick 0.8: over the ridge and round' : 'kick 0.4: back down') : 'the marble: the state (v, w)', 1),
    ...slate('fd-pf', l, T6, [[1, 'v′ = v − v³/3 − w + I'], [1, 'w′ = ε (v + a − b w)'], [2, 'v′ = 0:  w = v − v³/3 + I'], [2, 'w′ = 0:  w = (v + a)/b'], [3, 'slope 1 − v² − 1/b < 0: one root'], [4, `(${F.eq[0].v}, ${F.eq[0].w})`], [5, `largest v: ${F.kicks.slice(0, 2).join(', ')}`], [5, `then ${F.kicks.slice(2).join(', ')}`]], { h: 0.15 }),
  ];
}, (l) => [
  lab('axes', 'across: v (voltage and fast sodium);  up: w (slow recovery)', [-3.9, TOP + 0.05, 1.05], { tone: 'light', size: 'xs', alpha: win(l, 1.0, 1.6, 6.8, 7.1) }),
]);

const TRC = range(61).map((i) => { const II = (2 * i) / 60; return [II / 2, 0.7 + 0.8 * S.fhnEquilibrium(II).trace]; });
const hopfI = (l) => { const b = beatOf(l, T6); if (b === 2 || b === 3) return l < T6[2] + 1.7 ? H.I[0] : H.I[1]; if (b === 4) return EQ_I[1 + Math.min(3, Math.floor((l - T6[4]) / 0.85))]; return b === 5 ? 0.5 : 0; };
const hopfSet = set('hp', (l) => {
  const b = beatOf(l, T6); const I = hopfI(l); let v; let w; let trail = null;
  if (b === 5) { const k = C0 + Math.round(((l - T6[5]) * 9) / CYCLE.dt) % Math.round(TABLE.fhnPeriod / CYCLE.dt); v = CYCLE.v[k]; w = CYCLE.w[k]; trail = trailOf(CYCLE, C0, C0 + Math.round(TABLE.fhnPeriod / CYCLE.dt)); } else { const e = S.fhnEquilibrium(I); v = e.v; w = e.w; }
  const e = S.fhnEquilibrium(I);
  return [
    floor('hp-floor'), ...slope('hp-sl', I), ...marble('hp-m', v, w, trail),
    ...plotBoard('hp'), baseLine('hp-base'), curve('hp-zero', [[0, 0.7], [1, 0.7]], { straight: true, thick: 0.005 }),
    curve('hp-tr', TRC, { material: 'thread', tint: '#e0b04a', thick: 0.012 }),
    gold('hp-now', [bP(Math.min(1, I / 2), 0.7 + 0.8 * e.trace, 1, 0.05)]),
    ...(b >= 2 ? [gold('hp-hopf', H.I.map((x) => bP(x / 2, 0.7, 1, 0.05)), { r: 0.03 })] : []),
    say('hp-r0', `I ${fmt(I, 4)}:  trace ${fmt(e.trace, 4)},  det ${fmt(e.det, 4)}`, 0),
    say('hp-r1', b === 5 ? `the marble circles: period ${F.period}` : 'tilting the table lifts the S by I', 1),
    ...slate('hp-pf', l, T6, [[0, `boundary near a kick of ${F.kick}`], [1, 'J = [[1 − v², −1], [ε, −εb]]'], [2, `1 − v² = εb:  v = ±${F.hv}`], [2, `I = ${F.hI[0]},  ${F.hI[1]}`], [3, `det ${F.detH} > 0: a complex pair`], [4, `traces ${F.eq.slice(1).map((x) => x.tr).join(', ')}`], [5, `period ${F.period} at I = 0.5`]], { h: 0.15 }),
  ];
}, (l) => [
  lab('curve', 'gold: the trace against I; above: unstable', [PB.x0 + 1.0, TOP + 0.03, 0.45], { tone: 'light', size: 'xs', alpha: win(l, 11.0, 11.6, 13.6, 13.9) }),
]);

const PER = Math.round(TABLE.fhnPeriod / CYCLE.dt);
const missSet = set('ms', (l) => {
  const b = beatOf(l, T5); const k = C0 + (Math.round((l * 6) / CYCLE.dt) % PER); const f = S.fhn({ I: 0.5 });
  const fast = Math.abs(f(0, [CYCLE.v[k], CYCLE.w[k]])[0]) > 0.5;
  return [
    floor('ms-floor'), ...slope('ms-sl', 0.5), ...marble('ms-m', CYCLE.v[k], CYCLE.w[k], trailOf(CYCLE, C0, C0 + PER)),
    ...plotBoard('ms'), baseLine('ms-base'), curve('ms-zero', [[0, VYp(0)], [1, VYp(0)]], { straight: true, thick: 0.005 }),
    vTrace('ms-v', CYCLE, C0, C0 + 2 * PER, { material: 'thread', tint: '#e0b04a', thick: 0.012 }),
    gold('ms-now', [bP(((k - C0) % PER) / (2 * PER), VYp(CYCLE.v[k]), 1, 0.05)]),
    say('ms-r0', fast ? 'now fast: a jump across' : 'now slow: a drift along the ridge', 0),
    say('ms-r1', b >= 3 ? 'real spike: short peak, long dip' : `fast for ${F.fast}% of each loop`, 1),
    ...slate('ms-pf', l, T5, [[0, `|v′| > 0.5: ${F.fast}% of the cycle`], [1, 'v′ ~ 1,  w′ ~ ε = 0.08'], [2, 'w high: the left knee lower'], [3, 'units arbitrary'], [4, '(V, m, h, n) → (v, w)']], { h: 0.15 }),
  ];
}, (l) => [
  lab('trace', 'gold: v over two loops at I = 0.5', [PB.x0 + 1.0, TOP + 0.03, 0.45], { tone: 'light', size: 'xs', alpha: win(l, 4.4, 5.0, 6.8, 7.1) }),
  lab('axes', 'a fourth and fifth axis are missing: four variables became two', [-3.9, TOP + 0.05, 1.05], { tone: 'gold', size: 'xs', alpha: win(l, 14.6, 15.2, 17.0, 17.3) }),
]);

export const INDEX = indexOf(PLAY);
export const CREDIT = Object.freeze({
  text: 'Standard dynamics in our own words: the FitzHugh-Nagumo equations, their cubic and straight nullclines, the single equilibrium when b < 1, stability by the Jacobian\'s trace and determinant, the Hopf points where the trace vanishes with a positive determinant, the limit cycle and its period, threshold-like behaviour without a sharp threshold, time-scale separation, and what the reduction misses, worked from our own synthesis; W. Gerstner and others, Neuronal Dynamics (open online), 4.3 and 4.5, for the phase plane, the stability conditions and that models with a Hopf bifurcation have no strict threshold, only steep sensitivity when w is slow; C. Cebrián-Lacasa, P. Parra-Rivas, D. Ruiz-Reynés and L. Gelens, Six decades of the FitzHugh-Nagumo model (arXiv 2404.11403, open), for FitzHugh\'s route from the van der Pol oscillator, the Hopf condition trace 0 with determinant positive, and the period set by the slow segments; the model and its constants: Wikipedia (CC BY-SA 4.0), FitzHugh-Nagumo model; how the shown thing is built: Wikipedia (CC BY-SA 4.0), Labyrinth (marble game) (a ball on a board tilted about two axes by knobs)',
  href: 'https://neuronaldynamics.epfl.ch/online/Ch4.S3.html',
  note: 'No text or figure of Conscious Mind, Resonant Brain is reproduced. Every value is computed by spike.js and rf19-film.js; the period and the kick boundary come from rf19-table.js, which a test recomputes. The kick boundary is a steep change, not a sharp separatrix: Hopf-type models have none. The upright table with a sand ridge is a picture of the phase plane; the marble does not roll under gravity.',
});
export const CAST = Object.freeze([
  part('the two-variable neuron', 'marble', 'glass', 'fold',
    'a glass marble on the upright table at the state (v, w): from rest at I = 0, (−1.1994, −0.6243), a kick of 0.4 rolls it back while 0.8 sends it over the ridge to v near 1.77 and round', 'the glass marble on the table face',
    'rf19d2.fold', 'Motion in a phase plane is not rolling under gravity: the marble goes where the two laws send it, uphill as readily as down.'),
  part('the cubic nullcline', 'sand', 'sand', 'fold',
    'a ridge of sand along w = v − v³/3 + I, where v stands still; the brass rod along w = (v + a)/b crosses it once for every input', 'sand grains heaped along the cubic',
    'rf19d2.fold', 'Sand heaps sag and spread; the cubic is exact, and the ridge only marks where one rate is zero, not a wall the marble cannot cross.'),
  part('the Hopf bifurcation', 'reservoir', 'brass', 'hopf',
    'tilting the table lifts the S by I: at I = 0.3313 and 1.4187 the trace changes sign with det 0.0759 > 0, and between them the marble circles with period 39.47', 'the brass rod and the tilted table',
    'rf19d2.fold', 'A tilt suggests a force on the marble, but I only shifts where v rests; nothing pushes the marble sideways.'),
  part('time-scale separation', 'basin', 'wood', 'misses',
    'the wooden table face: across it v jumps fast, along the ridge w drifts slowly, |dv/dt| above 0.5 for only 10.8% of each loop at I = 0.5', 'the wooden table on its legs',
    'rf19d2.fold', 'The table has two directions only; the real membrane has four variables, and the loop resembles its spike only in shape.'),
]);

export const SETS = Object.freeze(gl({ fold: foldSet, hopf: hopfSet, misses: missSet }, PLAY, OBJ, PAT));
export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });
