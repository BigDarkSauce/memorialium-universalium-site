/**
 * Deep dive rf19d1 of the CMRB foundations (book cmrbf), "The step a spike demands" (plan section 4, rf19 dive 1;
 * coverage/s5.json ch19.B.3), branching from rf19's scene `sluice`. The membrane cistern runs a steady 10 μA/cm² train by Euler
 * and by RK4 at three steps, a chalk hand stepping the trace on the board stride by stride (stride); why the steps fail: not the
 * fastest gate but the voltage's own time constant C/g at the spike, and a stiff moment brief enough that a step a little past
 * its linear limit survives (stiff); surviving is not being right, the first spike's time against a fine reference (timing).
 * Every value is computed by spike.js and rf19-film.js; the narration is ours.
 */
import { makeDive, indexOf, part } from '../../../dive-kit.js';
import { G, A } from '../palettes/kit.js';
import { set, lab, win, floor, TOP, range, plotBoard, curve, bars, baseLine, PB, bP, vPlot } from './rf19-kit.js';
import { slate } from './rf07-sets.js';
import { keyed as kd, gateLabels as gl } from './rf06-play.js';
import { fr } from './rf01-play.js';
import { T5, T6 } from './rf19-play.js';
import { beatOf, go } from './rf14-sets.js';
import { say, gold, spikeCistern } from './rf19-sets.js';
import * as V from './rf19-values.js';

export { PROOFS } from './rf19-rigor.js';
const S = V.S; const R = V.R; const fmt = V.fmt;

// ---- the values: one steady train of 10 μA/cm², 100 ms, by two methods at three steps ------------------------------------------------
export const I10 = 10;
const peakOf = (tr) => { let p = -Infinity; for (const v of tr.v) p = Math.max(p, v); return p; };
const runs = (method, dt) => S.simulate(I10, { dt, T: 100, method });
const RUN = Object.freeze({ e05: runs('euler', 0.05), r05: runs('rk4', 0.05), e08: runs('euler', 0.08), r08: runs('rk4', 0.08), e10: runs('euler', 0.1), r10: runs('rk4', 0.1) });
const FINE = S.simulate(I10, { dt: 0.01, T: 100 }); const ST = R.stiffest(FINE);
/** The largest step (on a 0.005 ms grid) at which a method still survives the train. */
const survives = (method, dt) => S.simulate(I10, { dt, T: 100, method }).blowup === null;
const lastSafe = (method, lo, hi) => { let best = null; for (let dt = lo; dt <= hi + 1e-9; dt = Math.round((dt + 0.005) * 1000) / 1000) { if (survives(method, dt)) best = dt; else break; } return best; };
const firstSpike = (method, dt) => S.spikes(S.simulate(I10, { dt, T: 10, method }))[0];
export const STEPV = Object.freeze({
  e05: fmt(peakOf(RUN.e05), 1), r05: fmt(peakOf(RUN.r05), 1), e08: fmt(RUN.e08.blowup, 2), r08: fmt(peakOf(RUN.r08), 1), e10: fmt(RUN.e10.blowup, 2), r10: fmt(RUN.r10.blowup, 2),
  g: fmt(ST.g, 1), tau: fmt(ST.tau, 3), e2: fmt(ST.euler, 3), r2: fmt(ST.rk4, 3), tm: fmt(S.gates(-65).tm, 2), tm2: fmt(2 * S.gates(-65).tm, 2),
  eMax: fmt(lastSafe('euler', 0.05, 0.12), 3), rMax: fmt(lastSafe('rk4', 0.05, 0.14), 3),
  ref: fmt(firstSpike('rk4', 0.001), 3), a: fmt(firstSpike('rk4', 0.05), 3), b: fmt(firstSpike('euler', 0.05), 3), c: fmt(firstSpike('euler', 0.01), 3),
  refV: firstSpike('rk4', 0.001), aV: firstSpike('rk4', 0.05), bV: firstSpike('euler', 0.05), cV: firstSpike('euler', 0.01),
}); // 41.5 40.1 | 3.28 38.3 | 3.00 2.50 | 36.6 0.027 0.055 0.076 | 0.24 0.47 | 0.07 0.09 | 1.902 1.950 2.000 1.920

const at3 = (t, pos, look, span = 11.5) => ({ at: t, pos, look, span });
const CIS = fr([-3.9, -0.6, 0.3], 4.3); const BOARD = fr([-0.6, -0.45, -0.1], 3.0);
export const OBJ = Object.freeze({ stride: { o: CIS, p: BOARD }, stiff: { o: CIS, p: BOARD }, timing: { o: CIS, p: BOARD } });
export const PAT = Object.freeze({ stride: 'oopppo', stiff: 'sssppp', timing: 'oppso' });
const keyed = (play) => kd(play, OBJ, PAT);
const first = { dur: 3.0, stagger: 0.6, lift: 0.8 };
const step = (t) => ({ at: t, dur: 1.0, stagger: 0.2 });
const shotsOf = (beats) => beats.map((b, i) => (i ? step(b.at) : { at: b.at, ...first }));
const level = (dur) => [at3(0, [0.0, 2.6, 9.9], [0.1, -0.75, 0]), at3(dur, [0.3, 2.7, 9.6], [0.2, -0.75, 0])];
const sc = (o) => { const T = o.beats.length === 6 ? T6 : T5; const beats = o.beats.map((b, i) => ({ ...b, at: T[i] })); const dur = o.beats.length === 6 ? 21 : 17.6; return { ...o, beats, dur, shots: shotsOf(beats), camera: level(dur) }; };
const B = (s, concept) => (concept ? { at: 0, say: s, concept } : { at: 0, say: s });
const SV = STEPV;

export const PLAY = Object.freeze(keyed({
  id: 'rf19d1',
  title: 'The step a spike demands',
  scenes: [
    sc({ id: 'stride', title: 'A hand that steps', model: 'our input: a steady 10 μA/cm² for 100 ms', beats: [
      B('A computer steps the four equations in strides of length dt.'),
      B('A steady 10 μA/cm² for 100 ms, by Euler and by RK4.'),
      B(`dt 0.05 ms: both survive; peaks ${SV.e05} (Euler) and ${SV.r05} (RK4).`),
      B(`dt 0.08 ms: Euler blows up at ${SV.e08} ms; RK4 survives, peak ${SV.r08}.`),
      B(`dt 0.1 ms: Euler blows up at ${SV.e10} ms, RK4 at ${SV.r10}.`),
      B('The cistern is the same; only the stepping rule decides.'),
    ] }),
    sc({ id: 'stiff', title: 'Which time is the shortest?', model: 'our input: a steady 10 μA/cm²', beats: [
      B(`A first guess: the fastest gate, τm ≈ ${SV.tm} ms, sets the limit.`),
      B('Euler on a decay of time constant τ is stable while dt < 2τ.'),
      B(`For τm that allows ${SV.tm2} ms, yet 0.1 ms fails. Wrong culprit.`),
      B('Near a fixed gate state, C dV/dt = −g(V − V*): τ = C/g.'),
      B(`In the train g reaches ${SV.g} mS/cm², so τ is only ${SV.tau} ms.`),
      B(`Euler survives up to ${SV.eMax} ms, past its ${SV.e2}: the stiff moment is brief.`),
    ] }),
    sc({ id: 'timing', title: 'Surviving is not being right', model: 'our input: a steady 10 μA/cm² from rest', beats: [
      B('Surviving is not being right: when does the first spike come?'),
      B(`Reference, RK4 at 0.001 ms: the first spike at ${SV.ref} ms.`),
      B(`RK4 at 0.05: ${SV.a}; Euler at 0.05: ${SV.b}; Euler at 0.01: ${SV.c}.`),
      B('Smaller steps and higher order both close the gap, as rf05 showed.'),
      B('Rate laws have no such stiff burst: larger steps serve them.'),
    ] }),
  ],
}));

// ---- the sets ---------------------------------------------------------------------------------------------------------------------------
const W = 6; // ms of the train shown on the board
const runOf = (l, T) => { const b = beatOf(l, T); if (b <= 2) return [RUN.e05, RUN.r05]; if (b === 3) return [RUN.e08, RUN.r08]; if (b >= 4 && b < 5) return [RUN.e10, RUN.r10]; return [RUN.e10, RUN.r10]; };
const cur = (tr, t) => { const k = Math.min(tr.v.length - 1, Math.round(t / tr.dt)); return { k, v: tr.v[k], gone: tr.blowup !== null && t >= tr.blowup }; };
/** The run drawn stride by stride up to t: one chalk point a step, the line clipped at the board's top. */
const strides = (id, tr, t, o = {}) => {
  const n = Math.max(1, Math.min(tr.v.length - 1, Math.floor(Math.min(t, W) / tr.dt))); const pts = range(n + 1).map((k) => [(k * tr.dt) / W, vPlot(tr.v[k])]);
  return pts.length > 1 ? curve(id, pts, { material: o.material ?? 'chalk', tint: o.tint, thick: o.thick ?? 0.009, straight: true, g: Math.min(140, 20 + pts.length) }) : null;
};
const strideSet = set('st', (l) => {
  const b = beatOf(l, T6); const [e, r] = runOf(l, T6); const t = b >= 2 ? Math.min(W, (l - (T6[Math.min(b, 4)]) - 0.3) * 2.2) : 0;
  const ce = cur(e, Math.max(0, t)); const shown = ce.gone ? 55 : ce.v;
  const C = R.currents(e); const gNa = C.gNa[ce.k] ?? 0; const gK = C.gK[ce.k] ?? 0;
  return [
    floor('st-floor'), ...spikeCistern('st', l, Math.max(-95, Math.min(55, shown)), Math.min(40, gNa), Math.min(15, gK), true, { tick: !ce.gone }),
    ...plotBoard('st'), baseLine('st-base'), curve('st-top', [[0, 1.5], [1, 1.5]], { straight: true, thick: 0.005 }),
    ...(b >= 2 ? [strides('st-e', e, t), strides('st-r', r, t, { material: 'thread', tint: '#e0b04a', thick: 0.012 })].filter(Boolean) : []),
    ...(b >= 2 ? [gold('st-hand', [bP(Math.min(t, W) / W, vPlot(shown), 1, 0.06)], { r: 0.05 })] : []),
    say('st-r0', b >= 2 ? `Euler at ${fmt(e.dt, 2)} ms: ${ce.gone ? `blown up at ${fmt(e.blowup, 2)} ms` : `${fmt(ce.v, 1)} mV`}` : 'the cistern runs a steady tap', 0),
    say('st-r1', b >= 2 ? 'chalk Euler, gold RK4: first 6 ms' : 'board: the run, a stride a step', 1),
    ...slate('st-pf', l, T6, [[0, 'xₖ₊₁ = xₖ + dt f(xₖ)   (Euler)'], [0, 'RK4: four slopes a step'], [1, 'I = 10 μA/cm²,  T = 100 ms'], [2, `0.05: ${SV.e05},  ${SV.r05} mV`], [3, `0.08: Euler ✕ at ${SV.e08};  RK4 ${SV.r08}`], [4, `0.1: ✕ at ${SV.e10} and ${SV.r10} ms`]], { h: 0.15 }),
  ];
}, (l) => [
  lab('hand', 'gold: the hand\'s place; it moves a stride at a time', [PB.x0 + 1.0, TOP + 0.03, 0.45], { tone: 'light', size: 'xs', alpha: win(l, 7.8, 8.4, 13.6, 13.9) }),
  lab('brim', 'a run over the brim: its numbers mean nothing', [-3.9, TOP + 0.05, 1.1], { tone: 'gold', size: 'xs', alpha: win(l, 17.8, 18.4, 20.4, 20.7) }),
]);

const CF = R.currents(FINE);
const stiffSet = set('sf', (l) => {
  const b = beatOf(l, T6); const t = Math.min(20, Math.max(0, (l - 0.6) * 1.2)); const k = Math.round(t / FINE.dt);
  const gt = CF.gNa[k] + CF.gK[k] + S.HH.gL;
  return [
    floor('sf-floor'), ...spikeCistern('sf', l, FINE.v[k], Math.min(40, CF.gNa[k]), Math.min(15, CF.gK[k]), true, { tick: true }),
    ...plotBoard('sf'), baseLine('sf-base'),
    curve('sf-g', range(101).map((i) => { const kk = Math.round((20 * i) / 100 / FINE.dt); return [i / 100, (1.4 * (CF.gNa[kk] + CF.gK[kk] + S.HH.gL)) / 40]; }), { material: 'thread', tint: '#e0b04a', thick: 0.012 }),
    ...(b >= 4 ? [gold('sf-max', [bP(ST.at / 20, (1.4 * ST.g) / 40, 1, 0.05)])] : []),
    gold('sf-now', [bP(t / 20, (1.4 * gt) / 40, 1, 0.05)], { r: 0.035 }),
    say('sf-r0', `g ${fmt(gt, 1)} mS/cm²:  τ = C/g = ${fmt(1 / gt, 3)} ms`, 0),
    say('sf-r1', b >= 5 ? `RK4 survives up to ${SV.rMax}, past its ${SV.r2}` : 'board: total conductance, first 20 ms', 1),
    ...slate('sf-pf', l, T6, [[0, `τm(−65) = ${SV.tm} ms`], [1, 'x′ = −x/τ:  |1 − dt/τ| < 1'], [1, '⇔  dt < 2τ'], [2, `2τm = ${SV.tm2} ms > 0.1 ms`], [3, 'g = ḡNa m³h + ḡK n⁴ + ḡL'], [4, `max g ${SV.g}:  τ ${SV.tau} ms`], [5, `limits ${SV.e2} (Euler), ${SV.r2} (RK4)`]], { h: 0.15 }),
  ];
}, (l) => [
  lab('curve', 'gold: g during the train; at each spike it leaps', [PB.x0 + 1.0, TOP + 0.03, 0.45], { tone: 'light', size: 'xs', alpha: win(l, 11.0, 11.6, 20.4, 20.7) }),
]);

const ZT0 = 1.6; const ZT1 = 2.2; // the zoomed window around the first spike (ms)
const zoom = (id, tr, o) => curve(id, range(61).map((i) => { const t = ZT0 + ((ZT1 - ZT0) * i) / 60; const kk = Math.min(tr.v.length - 1, Math.round(t / tr.dt)); return [i / 60, vPlot(tr.v[kk])]; }), o);
const TIM = [S.simulate(I10, { dt: 0.001, T: 10 }), S.simulate(I10, { dt: 0.05, T: 10 }), S.simulate(I10, { dt: 0.05, T: 10, method: 'euler' }), S.simulate(I10, { dt: 0.01, T: 10, method: 'euler' })];
const timingSet = set('tm', (l) => {
  const b = beatOf(l, T5); const t = Math.min(10, Math.max(0, (l - 0.6) * 1.5)); const k = Math.round(t / FINE.dt);
  const errs = [SV.aV, SV.bV, SV.cV].map((x) => Math.abs(x - SV.refV));
  return [
    floor('tm-floor'), ...spikeCistern('tm', l, FINE.v[k], Math.min(40, CF.gNa[k]), Math.min(15, CF.gK[k]), true, { tick: true }),
    ...plotBoard('tm'), baseLine('tm-base'), curve('tm-zero', [[0, vPlot(0)], [1, vPlot(0)]], { straight: true, thick: 0.005 }),
    ...(b >= 1 ? [zoom('tm-ref', TIM[0], { material: 'thread', tint: '#e0b04a', thick: 0.012 })] : []),
    ...(b >= 2 ? [zoom('tm-a', TIM[1], { material: 'brass', thick: 0.008 }), zoom('tm-b', TIM[2], { material: 'chalk', thick: 0.008 }), zoom('tm-c', TIM[3], { material: 'chalk', thick: 0.005 })] : []),
    ...(b >= 3 ? [bars('tm-err', errs.map((x) => 0.2 + x * 8), { thick: 0.1, g: 60, base: TOP + 0.55, material: 'brass' })] : []),
    say('tm-r0', b >= 2 ? `misses: ${errs.map((x) => fmt(x, 3)).join(', ')} ms` : `the first spike at ${SV.ref} ms`, 0),
    say('tm-r1', 'board: 1.6 to 2.2 ms, at the crossing', 1),
    ...slate('tm-pf', l, T5, [[1, `RK4 0.001: ${SV.ref} ms`], [2, `RK4 0.05: ${SV.a}`], [2, `Euler 0.05: ${SV.b};  0.01: ${SV.c}`], [3, 'Euler: error ∝ dt;  RK4: ∝ dt⁴'], [4, 'rate laws: τ = 1/(A + inputs)']], { h: 0.15 }),
  ];
}, (l) => [
  lab('zoom', 'gold reference; brass RK4 0.05; chalk Euler 0.05 and 0.01', [PB.x0 + 1.0, TOP + 0.03, 0.45], { tone: 'light', size: 'xs', alpha: win(l, 7.8, 8.4, 10.2, 10.5) }),
]);

export const INDEX = indexOf(PLAY);
export const CREDIT = Object.freeze({
  text: 'Standard numerical analysis in our own words: Euler\'s and RK4\'s steps, absolute stability on the test equation x′ = −x/τ (Euler needs dt < 2τ, RK4 about 2.785τ), stiffness as a fast part limiting an explicit method, the voltage equation\'s own time constant C/g during a spike, and accuracy against a fine reference, worked from our own synthesis; The Hong Kong Polytechnic University AAE virtual lab, Numerical ODE: stability (open), for the real-axis limits −2 and about −2.785 and the largest explicit step limit/|λ_fast|; R. Wang, Harvey Mudd College lecture notes, stiffness (open), for Euler\'s interval −2 < hλ < 0 and that stiff problems need small steps for stability, not accuracy; the Hodgkin-Huxley model as in the main film; how the shown thing is built: Wikipedia (CC BY-SA 4.0), Sluice (a gate raised and lowered by a mechanism, water flowing under it)',
  href: 'https://www.polyu.edu.hk/aae/AAEVirtualLab/modules/numerical-ode/stability.html',
  note: 'No text or figure of Conscious Mind, Resonant Brain is reproduced. Every value is computed by spike.js (Euler and RK4 runs of the Hodgkin-Huxley model under a steady 10 μA/cm², ours) and rf19-film.js (the largest total conductance). The linear limits are a guide: a run survives a little past them because the stiff moment lasts only a fraction of a millisecond; the measured largest surviving steps are said beside them. Our synthesis first stated that the Euler limit separates the runs exactly; the simulation shows Euler surviving up to 0.07 ms.',
});
export const ANCHORS = G('Board', A('chalk', 'marks a line one stride at a time'), A('slate', 'carries the steps written out in order'));
export const CAST = Object.freeze([
  part('the stepping rule', 'cistern', 'water', 'stride',
    'the membrane cistern run by Euler and RK4 at 0.05, 0.08 and 0.1 ms: at 0.05 both rise to their peaks, 41.5 and 40.1 mV; at 0.08 Euler\'s water flies over the brim at 3.28 ms; at 0.1 both do', 'the cistern\'s water and its surface',
    'rf19d1.stride', 'Water never flies over a brim because someone looked at it in coarse glances; here the overflow is the computation\'s, not the cistern\'s.'),
  part('the chalk hand\'s strides', 'chalk', 'chalk', 'stride',
    'the run drawn on the board one straight stride per step, chalk for Euler and gold for RK4, the hand\'s point moving a stride at a time', 'chalk strides on the board',
    'rf19d1.stride', 'A hand drawing in strides still draws one line; the computer keeps only the stride ends, and what lies between them is never computed.'),
  part('the shortest time', 'drain', 'brass', 'stiff',
    'the drain\'s wheel grows with the total conductance: at the spike g reaches 36.6 mS/cm², so the voltage settles in C/g = 0.027 ms, ten times faster than the fastest gate', 'the brass drain and its iron wheel',
    'rf19d1.stride', 'A wider drain empties a real cistern faster, but nothing in a cistern sets a step size; the limit belongs to the arithmetic.'),
  part('the reference run', 'reservoir', 'stone', 'timing',
    'the raised stone basin keeps sodium\'s level; the first spike crosses 0 mV at 1.902 ms in the reference run, 1.950 with RK4 at 0.05 and 2.000 with Euler at 0.05', 'the stone basin on its column',
    'rf19d1.stride', 'A real reservoir does not depend on how often it is measured, while the computed spike\'s timing does, by up to a tenth of a millisecond.'),
]);

export const SETS = Object.freeze(gl({ stride: strideSet, stiff: stiffSet, timing: timingSet }, PLAY, OBJ, PAT));
export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });
void go;
