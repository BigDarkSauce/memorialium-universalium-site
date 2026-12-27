/**
 * Deep dive rf20d1 of the CMRB foundations (book cmrbf), "What habituation computes" (plan section 4, rf20 dive 1; coverage/s5.json
 * ch20.C), branching from rf20's scene `wheel`. The cistern's wheel bursts at every step of a staircase (stairs); a slow falling
 * ramp where the output rises, so the gate is not a derivative (ramp); a train of pulses that wears the response down and a rest
 * that restores it, set beside the marks of behavioural habituation, with a second tap pouring into its own trough that cannot
 * restore it (marks); a depleting gate stays below AB while a facilitating one runs away (bound). Every value is computed by
 * gate.js, synapse.js and rf20-film.js; the narration is ours.
 */
import { makeDive, indexOf, part } from '../../../dive-kit.js';
import { set, lab, win, floor, TOP, range, plotBoard, curve, baseLine, PB, bP, gateWheel, spring, cistern } from './rf20-kit.js';
import { slate } from './rf07-sets.js';
import { keyed as kd } from './rf06-play.js';
import { fr } from './rf01-play.js';
import { T5, T6, gateLabelsBy as gl } from './rf20-play.js';
import { beatOf } from './rf14-sets.js';
import { say, gold } from './rf20-sets.js';
import * as V from './rf20-values.js';

export { PROOFS } from './rf20-rigor.js';
const Gt = V.Gt; const F = V.F; const Sy = V.Sy; const fmt = V.fmt; const P = V.P;
const f4 = (x) => fmt(x, 4);

// ---- the values -------------------------------------------------------------------------------------------------------------------
const STAIRS_AT = [[0, 1], [2, 2], [5, 3], [8, 4]];
export const STAIRS = Gt.trajectory(STAIRS_AT, { A: 1, B: 1, dt: 0.01, T: 11 });
const atT = (tr, t) => Gt.sampleAt(tr, 'T', t);
const STEP = Gt.step(1, 3, P);
export const RAMP = F.gatedRun((t) => 2 - 0.1 * t, { y0: 0.25, T: 3, dt: 0.001 });
const PULSES = (() => { const s = []; for (let i = 0; i < 8; i += 1) s.push([2 * i, 2], [2 * i + 1, 0]); s.push([22, 2], [23, 0]); return s; })();
export const TRAIN = Gt.trajectory(PULSES, { A: 0.5, B: 1, dt: 0.01, T: 26, y0: 1 });
const PEAKS = PULSES.filter(([, S]) => S > 0).map(([t]) => TRAIN.T[Math.round(t / 0.01)]);
export const D1V = Object.freeze({
  jump: f4(STEP.overshoot - STEP.before), change: f4(STEP.habituated - STEP.before), jumpS: fmt(STEP.overshoot - STEP.before, 1), changeS: fmt(STEP.habituated - STEP.before, 2), ratio: fmt((STEP.overshoot - STEP.before) / (STEP.habituated - STEP.before), 1),
  stairs: [2, 5, 8].map((t) => [f4(atT(STAIRS, t)), f4(atT(STAIRS, t + 2.95))]),
  ramp: [0, 0.5, 1, 2, 3].map((t) => f4(RAMP.out[Math.round(t / 0.001)])), rampS: fmt(RAMP.out[0], 1), slope: f4(-0.1 * 0.25 + 2 * (1 - 0.25 - 2 * 0.25)),
  peaks: PEAKS.map(f4), first: f4(PEAKS[0]), worn: f4(PEAKS[7]), back: f4(PEAKS[8]),
  depth: [1, 3, 9].map((S) => f4(Gt.steady(S, P).y)), depthS: [1, 3, 9].map((S) => fmt(Gt.steady(S, P).y, 2).replace(/0$/, '')), rec3: f4(Sy.recoveryTime(3, 0.9, P)), rec9: f4(Sy.recoveryTime(9, 0.9, P)),
  t9: f4(Gt.steady(9, P).T), t99: f4(Gt.steady(99, P).T), t9S: fmt(Gt.steady(9, P).T, 1), t99S: fmt(Gt.steady(99, P).T, 2), facSlow: fmt(F.facilitating({ k: 0.5, S: 1, T: 10 }), 3), facFast: fmt(F.facilitating({ k: 0.5, S: 3, T: 10 }), 3),
}); // 1.0 0.25 4.0 | 1, 0.6667; 1, 0.75; 1, 0.8 | 0.5 0.6185 0.6397 0.6345 0.6213 0.4750 | 2.0 … 1.0625 1.9533 | 0.5 0.25 0.1 | 2.0149 2.1972 | 0.9 0.99 | 1.993 443.239

const at3 = (t, pos, look, span = 11.5) => ({ at: t, pos, look, span });
const ONEW = fr([-3.85, -0.4, 0.2], 3.9); const WIDE = fr([-3.88, -0.4, 0.3], 3.95); const BOARD = fr([-0.6, -0.40, -0.1], 3.0);
export const OBJ = Object.freeze({ stairs: { o: ONEW, p: BOARD }, ramp: { o: ONEW, p: BOARD }, marks: { o: WIDE, p: BOARD }, bound: { o: ONEW, p: BOARD } });
export const PAT = Object.freeze({ stairs: 'opsps', ramp: 'opspo', marks: 'opsoss', bound: 'spsps' });
const keyed = (play) => kd(play, OBJ, PAT);
const first = { dur: 3.0, stagger: 0.6, lift: 0.8 };
const stepS = (t) => ({ at: t, dur: 1.0, stagger: 0.2 });
const shotsOf = (beats) => beats.map((b, i) => (i ? stepS(b.at) : { at: b.at, ...first }));
const level = (dur) => [at3(0, [0.0, 2.6, 9.9], [0.1, -0.75, 0]), at3(dur, [0.3, 2.7, 9.6], [0.2, -0.75, 0])];
const sc = (o) => { const T = o.beats.length === 6 ? T6 : T5; const beats = o.beats.map((b, i) => ({ ...b, at: T[i] })); const dur = o.beats.length === 6 ? 21 : 17.6; return { ...o, beats, dur, shots: shotsOf(beats), camera: level(dur) }; };
const B = (s, concept) => (concept ? { at: 0, say: s, concept } : { at: 0, say: s });
const DV = D1V;

export const PLAY = Object.freeze(keyed({
  id: 'rf20d1',
  title: 'What habituation computes',
  scenes: [
    sc({ id: 'stairs', title: 'A burst at every step', model: 'our example: A = B = 1', beats: [
      B(`S steps 1 → 3: T jumps by ${DV.jumpS}, then settles only ${DV.changeS} higher.`, 'change detection'),
      B(`Jump over settled change = (A + new S)/A = ${DV.ratio}, always above one.`),
      B(`A staircase 1, 2, 3, 4: each step bursts to ${DV.stairs[0][0]}, then settles.`),
      B(`It settles at ${DV.stairs.map((x) => x[1]).join(', ')}: levels creep, changes leap.`),
      B('Like a high-pass filter, but its steady output is not zero.'),
    ] }),
    sc({ id: 'ramp', title: 'A wheel that is no derivative', model: 'our example: A = B = 1; S falls as 2 − 0.1t', beats: [
      B('Habituated at S = 3, then S drops to 2 and keeps falling slowly.'),
      B(`The input falls, yet T rises: ${DV.rampS}, ${DV.ramp[1]}, ${DV.ramp[2]} by t = 1.`),
      B(`Initial slope S′y + Sy′ = ${DV.slope}: the refilling store wins.`),
      B(`Then it turns down: ${DV.ramp[3]}, ${DV.ramp[4]}. A derivative would stay −0.1.`),
      B('Signal off, a gate remembers about 1/A: ten times longer at A = 0.1.'),
    ] }),
    sc({ id: 'marks', title: 'A second tap that cannot help', model: 'our example: pulses of 2, A = 0.5, B = 1', beats: [
      B(`Pulse after pulse the wheel's burst wears down: ${DV.first}, then ${DV.worn}.`, 'habituation'),
      B(`A rest of six units, and the burst is back to ${DV.back}.`, 'spontaneous recovery'),
      B(`S = 1, 3, 9 drain the store to ${DV.depthS.join(', ')}.`),
      B('A second tap filling another trough cannot raise this store.', 'dishabituation'),
      B('Restoring it needs another process: a tail shock\'s serotonin, in the sea slug.'),
      B(`Recovery after S = 9 takes ${DV.rec9}, after 3 only ${DV.rec3}: animals recover faster.`),
    ] }),
    sc({ id: 'bound', title: 'A brake, not an engine', model: 'our example: A = B = 1; facilitation k = 0.5', beats: [
      B(`T* stays below AB, since y ≤ B: ${DV.t9S} at 9, ${DV.t99S} at 99.`),
      B('In a transient T may pass AB, but never SB: y ≤ B.'),
      B(`Facilitating, kS < A: it settles, ${DV.facSlow} at t = 10.`),
      B(`kS > A: ${DV.facFast} at t = 10. Facilitation runs away; depletion damps loops.`),
      B('S·y is mass action, like the shunting term g·V of rf18.'),
    ] }),
  ],
}));

// ---- the sets -----------------------------------------------------------------------------------------------------------------------------
const cum = (tr) => { const c = new Float64Array(tr.T.length); for (let k = 1; k < c.length; k += 1) c[k] = c[k - 1] + tr.T[k] * tr.dt; return c; };
const CS = cum(STAIRS); const CT = cum(TRAIN);
const tr2board = (id, tr, key, t1, tEnd, sy, o) => { const n = Math.max(2, Math.round((tEnd / t1) * 120)); return curve(id, range(n + 1).map((i) => { const t = (tEnd * i) / n; return [t / t1, sy * Gt.sampleAt(tr, key, t)]; }), o); };
const stairsSet = set('sr', (l) => {
  const b = beatOf(l, T5); const stair = b >= 2; const tr = stair ? STAIRS : Gt.trajectory([[0, 1], [2, 3]], { A: 1, B: 1, dt: 0.01, T: 8 });
  const t1 = stair ? 11 : 8; const tm = Math.min(t1, stair ? Math.max(0, l - T5[2] - 0.3) * 1.3 : 1.6 + Math.max(0, l - 0.6) * 0.75);
  const k = Math.min(tr.T.length - 1, Math.round(tm / tr.dt)); const c = stair ? CS[k] : 0.75 * l;
  return [
    floor('sr-floor'), ...gateWheel('sr', tr.y[k], tr.S[k], 2.2 * c, l),
    ...plotBoard('sr'), baseLine('sr-base'),
    tr2board('sr-S', tr, 'S', t1, t1, 0.3, { material: 'chalk', thick: 0.006 }), tr2board('sr-T', tr, 'T', t1, Math.max(0.05, tm), 0.9, { material: 'thread', tint: '#e0b04a', thick: 0.012 }),
    gold('sr-now', [bP(tm / t1, 0.9 * tr.T[k], 1, 0.05)], { r: 0.045 }),
    say('sr-r0', `S ${fmt(tr.S[k], 0)}:  T = ${fmt(tr.T[k], 3)}`, 0),
    say('sr-r1', stair ? 'each step a burst; each level a creep' : 'the plate jumps, the store lags', 1),
    ...slate('sr-pf', l, T5, [[0, 'S → S′:  jump = (S′ − S) AB/(A + S)'], [0, 'settled = A²B(S′ − S)/((A+S)(A+S′))'], [1, `ratio (A + S′)/A = ${DV.ratio}`], [2, 'steps 1 → 2 → 3 → 4'], [3, `settles ${DV.stairs.map((x) => x[1]).join(', ')}`], [4, 'high-pass, yet T* > 0']], { h: 0.15 }),
  ];
}, (l) => [lab('tr', 'chalk: the signal; gold: the output T', [PB.x0 + 1.0, TOP + 0.03, 0.45], { tone: 'light', size: 'xs', alpha: win(l, 4.4, 5.0, 6.8, 7.1) })]);

const rampSet = set('rp', (l) => {
  const b = beatOf(l, T5); const tm = Math.min(3, Math.max(0, l - T5[1] + 0.4) * 0.5); const k = Math.round(tm / RAMP.dt); const y = RAMP.y[k]; const S = RAMP.S[k];
  const XT = (t) => (t + 1) / 4; const YY = (v) => 1.6 * v;
  return [
    floor('rp-floor'), ...gateWheel('rp', l < T5[1] - 0.4 ? 0.25 : y, l < T5[1] - 0.4 ? 3 : S, 1.5 * l, l),
    ...plotBoard('rp'), baseLine('rp-base'),
    curve('rp-S', [[0, YY(3 / 4)], [XT(0), YY(3 / 4)], [XT(0), YY(2 / 4)], [XT(3), YY(1.7 / 4)]], { straight: true, material: 'chalk', thick: 0.007 }),
    curve('rp-T', range(61).map((i) => { const t = (Math.max(0.05, tm) * i) / 60; return [XT(t), YY(RAMP.out[Math.round(t / RAMP.dt)])]; }), { material: 'thread', tint: '#e0b04a', thick: 0.012 }),
    curve('rp-pre', [[0, YY(0.75)], [XT(0) - 0.002, YY(0.75)]], { straight: true, material: 'thread', tint: '#e0b04a', thick: 0.012 }),
    ...(b >= 1 ? [curve('rp-x', [[[XT(0.4), YY(0.66)], [XT(0.6), YY(0.56)]], [[XT(0.4), YY(0.56)], [XT(0.6), YY(0.66)]]], { straight: true, material: 'chalk', thick: 0.01 })] : []),
    gold('rp-now', [bP(XT(tm), YY(RAMP.out[k]), 1, 0.05)], { r: 0.045 }),
    say('rp-r0', `S ${fmt(S, 2)} falling:  T = ${fmt(RAMP.out[k], 4)}`, 0),
    say('rp-r1', b >= 1 ? 'the cross: no derivative here' : 'the store refills as the plate drops', 1),
    ...slate('rp-pf', l, T5, [[0, 'S(t) = 2 − 0.1 t,  y(0) = 0.25'], [1, `T: ${DV.ramp.slice(0, 3).join(', ')}`], [2, 'T′ = S′y + Sy′'], [2, `   = −0.025 + 2 × 0.25 = ${DV.slope}`], [3, `then ${DV.ramp[3]}, ${DV.ramp[4]};  dS/dt = −0.1`], [4, 'signal off: memory ≈ 1/A']], { h: 0.15 }),
  ];
}, (l) => [lab('tr', 'chalk: the signal falling; gold: the output rising', [PB.x0 + 1.0, TOP + 0.03, 0.45], { tone: 'light', size: 'xs', alpha: win(l, 4.4, 5.0, 10.2, 10.5) })]);

const TX = -2.25; const TZ = 0.5; // the second trough, right of the wheel
const marksSet = set('mk', (l) => {
  const b = beatOf(l, T6); const tm = Math.min(26, Math.max(0, l - 0.6) * (b <= 1 ? 2.0 : 1.2)); const k = Math.min(TRAIN.T.length - 1, Math.round(tm / TRAIN.dt));
  const tap2 = b >= 3 ? 1 : 0; const lev2 = b >= 3 ? Math.min(0.45, 0.06 + 0.12 * (l - T6[3])) : 0.06;
  const XT = (t) => t / 26; const YY = (v) => 0.6 * v;
  return [
    floor('mk-floor'), ...gateWheel('mk', TRAIN.y[k], TRAIN.S[k], 2.2 * CT[k], l, { R: 0.36 }),
    ...cistern('mk-tr', TX, lev2, { R: 0.16, H: 0.6, z: TZ, ticks: [] }), ...spring('mk-sp2', TX, TZ, 0.95, tap2, TOP + 0.2 + lev2, l),
    ...plotBoard('mk'), baseLine('mk-base'),
    curve('mk-T', range(Math.max(2, Math.round(tm * 8)) + 1).map((i, _, a) => { const t = (tm * i) / (a.length - 1); return [XT(t), YY(Gt.sampleAt(TRAIN, 'T', t))]; }), { material: 'thread', tint: '#e0b04a', thick: 0.011 }),
    gold('mk-pk', PEAKS.map((p, i) => [PULSES.filter(([, S]) => S > 0)[i][0], p]).filter(([t]) => t <= tm).map(([t, p]) => bP(XT(t), YY(p), 1, 0.05)), { r: 0.04 }),
    say('mk-r0', `pulse output ${fmt(TRAIN.T[k], 3)};  store ${fmt(TRAIN.y[k], 3)}`, 0),
    say('mk-r1', b >= 3 ? 'tap two fills only its own trough' : 'pulses of 2 every 2 units', 1),
    ...slate('mk-pf', l, T6, [[0, `bursts ${DV.peaks.slice(0, 3).join(', ')} … ${DV.worn}`], [1, `after rest: ${DV.back}`], [2, `S 1, 3, 9:  y* ${DV.depthS.join(', ')}`], [3, 'dy/dt has no term for another input'], [4, 'facilitation: a second process'], [5, `law: ${DV.rec3} after 3, ${DV.rec9} after 9`]], { h: 0.15 }),
  ];
}, (l) => [
  lab('pk', 'gold points: each pulse\'s burst', [PB.x0 + 1.0, TOP + 0.03, 0.45], { tone: 'light', size: 'xs', alpha: win(l, 4.4, 5.0, 6.8, 7.1) }),
  lab('miss', 'animals recover faster after frequent input; this law cannot', [-3.7, TOP + 2.25, 0.8], { tone: 'gold', size: 'xs', alpha: win(l, 18.2, 18.8, 20.4, 20.7) }),
  lab('int', 'and in animals weak stimuli habituate more, not less', [-3.7, TOP + 2.25, 0.8], { tone: 'gold', size: 'xs', alpha: win(l, 8.0, 8.6, 10.2, 10.5) }),
]);

const boundSet = set('bd', (l) => {
  const b = beatOf(l, T5); const S = b === 0 ? [1, 3, 9][Math.min(2, Math.floor(l / 1.2))] : 3; const g = Gt.steady(S, P);
  const fac = b >= 2; const XT = (t) => t / 10; const YL = (v) => 0.42 * Math.log10(1 + v) / 0.3;
  return [
    floor('bd-floor'), ...gateWheel('bd', g.y, Math.min(S, 4), 2.2 * g.T * l, l),
    ...plotBoard('bd'), baseLine('bd-base'),
    ...(fac ? [curve('bd-fs', range(41).map((i) => { const t = (10 * i) / 40; return [XT(t), YL(F.facilitating({ k: 0.5, S: 1, T: t, dt: 0.01 }))]; }), { material: 'chalk', thick: 0.009 }),
      curve('bd-ff', range(41).map((i) => { const t = (10 * i) / 40; return [XT(t), Math.min(1.5, YL(F.facilitating({ k: 0.5, S: 3, T: t, dt: 0.01 })))]; }), { material: 'thread', tint: '#e0b04a', thick: 0.012 })]
      : [curve('bd-T', range(81).map((i) => { const s = (10 * i) / 80; return [s / 10, 1.35 * Gt.steady(s, P).T]; }), { material: 'thread', tint: '#e0b04a', thick: 0.012 }), curve('bd-AB', [[0, 1.35], [1, 1.35]], { straight: true, material: 'brass', thick: 0.006 })]),
    say('bd-r0', fac ? `k S = 1.5 > A: ${DV.facFast} at t = 10` : `S = ${fmt(S, 0)}:  T* = ${fmt(g.T, 4)} < AB = 1`, 0),
    say('bd-r1', fac ? 'chalk kS = 0.5 settles; gold runs away' : 'the spring caps the wheel', 1),
    ...slate('bd-pf', l, T5, [[0, 'y ≤ B  ⇒  T* = ABS/(A + S) < AB'], [0, `S 9: ${DV.t9};  S 99: ${DV.t99}`], [1, 'T ≤ S B at every moment'], [2, 'dy/dt = A(B − y) + kSy'], [2, `${DV.facSlow}  against  ${DV.facFast}`], [3, 'gain < 1 in a loop: damped'], [4, 'S·y  ~  g·V']], { h: 0.15 }),
  ];
}, (l) => [lab('log', 'facilitating gates, height on a log scale', [PB.x0 + 1.0, TOP + 0.03, 0.45], { tone: 'light', size: 'xs', alpha: win(l, 7.8, 8.4, 13.6, 13.9) })]);

export const INDEX = indexOf(PLAY);
export const CREDIT = Object.freeze({
  text: 'Standard mathematics and physiology in our own words: the gate\'s jump and settled change and their ratio (A + new S)/A, why it is not a derivative, its memory of about 1/A, behavioural habituation and recovery, why dishabituation needs another process, and why a depleting gate is bounded while a facilitating one is not, worked from our own synthesis; C. H. Rankin and others, Habituation revisited (Neurobiology of Learning and Memory 2009, open on PubMed Central), for the marks of habituation, among them that frequent stimulation speeds recovery and that weaker stimuli habituate more, which this law does not give; W. Gerstner and others, Neuronal Dynamics (open online), 3.1, for depression and facilitation as a share of release lost or gained at each spike; S. Grossberg, Neural models of normal and abnormal behavior (1999, open from Boston University), for the same law fitted to cortical synaptic depression; Wikipedia (CC BY-SA 4.0), Habituation (a different stimulus restores the response to the original one) and Sensitization (in the sea slug a tail shock releases serotonin, which raises the sensory neurons\' release); how the shown thing is built: Wikipedia (CC BY-SA 4.0), Tap (valve) (a handle turns a spindle that lifts a washer off its seat)',
  href: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC2754195/',
  note: 'No text or figure of Conscious Mind, Resonant Brain is reproduced. Every value is computed by gate.js (RK4 runs and the exact solution), synapse.js (recovery times) and rf20-film.js (the ramp and the facilitating gate). Ours: A = B = 1 and A = 0.5, the staircase, the ramp, the pulses of 2 and the facilitation k = 0.5. Where the law and the animals disagree (recovery after frequent input, the intensity rule) the film says so.',
});
export const CAST = Object.freeze([
  part('change detection', 'water wheel', 'water', 'stairs',
    'at every step of the staircase the plate lifts while the store is still full, so the wheel bursts to 1.0 and then slows to 0.6667, 0.75, 0.8 as the store sinks', 'the cistern, its sluice and the undershot wheel',
    'rf20d1.bursts', 'A real wheel would coast through a burst on its own inertia; the model\'s output follows S y at once.'),
  part('not a derivative', 'chalk', 'chalk', 'ramp',
    'a chalk cross on the board where the input falls at 0.1 a unit while the output rises from 0.5 to 0.6397', 'chalk marks on the board',
    'rf20d1.bursts', 'A cross marks a disagreement but measures nothing; the size of the miss is in the numbers beside it.'),
  part('dishabituation', 'tap', 'iron', 'marks',
    'a second spring and tap pour into their own small trough beside the wheel; the store that drives the wheel gains nothing, so the worn burst stays at 1.0625', 'a second tap and a small stone trough',
    'rf20d1.bursts', 'In the sea slug a shock elsewhere does restore the reflex, through serotonin acting on the synapse: the picture shows only what this law alone cannot do.'),
  part('a brake on loops', 'spring', 'water', 'bound',
    'the spring refills at most at rate A B, so the wheel\'s steady turn stays below AB: 0.9 at S = 9, 0.99 at S = 99; a gate that grew with use would reach 443 in ten units', 'the spring\'s basin and spout',
    'rf20d1.bursts', 'A real spring has its own flow whatever the cistern holds; here refill grows with the shortfall B − y.'),
]);

export const SETS = Object.freeze(gl({ stairs: stairsSet, ramp: rampSet, marks: marksSet, bound: boundSet }, PLAY, OBJ, PAT));
export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });
