/**
 * Deep dive rf08d2 of the CMRB foundations (book cmrbf), "Pairs of channels and honest reductions" (plan section 4, rf08
 * dive 2; coverage/s2.json ch08.E.2, ch08.E.3), branching from rf08's scene `tomodels`. The gated dipole as a slow plane:
 * two cisterns are the transmitter gates, each with an iron sluice set by its gate (cisterns); the phasic input stops, the
 * OFF output rebounds and decays at a rate measured from the simulated time course (rebound); the slow point relaxes in the
 * plane of the two gates (slow); and when 2n cells honestly reduce to two variables (reduce). Every value is computed
 * (./rf08-values.js: dipole.js steady, offsetRebound, simulate; rf08-film.js decayRate; rf07-film.js surround); the
 * narration is ours, from phase3/ch08.md.
 */
import { makeDive, indexOf, part } from '../../../dive-kit.js';
import { G, A } from '../palettes/kit.js';
import { set, lab, win, floor, txt, TOP, board, BZ, FL, pool, POOL, leaf, trail, current, range } from './rf08-kit.js';
import { cisterns } from './rf03-kit.js';
import { restTray } from './rf07-kit.js';
import { surround } from '../../../../core/cmrbf/rf07-film.js';
import { slate } from './rf07-sets.js';
import { keyed as kd, gateLabels as gl } from './rf06-play.js';
import { fr } from './rf01-play.js';
import * as V from './rf08-values.js';

export { PROOFS } from './rf08-rigor.js';

const { R, L } = V; const F = V.fmt;
const at3 = (t, pos, look, span = 11.5) => ({ at: t, pos, look, span });
const CF = fr([-4.8, -1.1, 0.2], 3.0); const BF = fr([-1.0, -0.5, 0], 3.0); const PF = fr([-2.75, -1.6, 0.6], 6.0);
export const OBJ = Object.freeze({ cisterns: { o: CF, p: BF }, rebound: { o: CF, p: BF }, slow: { o: BF }, reduce: { o: PF, p: fr([-3.0, -1.0, 0.15], 4.2) } });
export const PAT = Object.freeze({ cisterns: 'oopps', rebound: 'oppps', slow: 'oss', reduce: 'oopp' });
const keyed = (play) => kd(play, OBJ, PAT);
const first = { dur: 3.0, stagger: 0.6, lift: 0.8 };
const step = (t) => ({ at: t, dur: 1.0, stagger: 0.2 });
const shotsOf = (beats) => beats.map((b, i) => (i ? step(b.at) : { at: b.at, ...first }));
const level = (dur) => [at3(0, [0.0, 0.9, 10.2], [0.1, -0.3, 0]), at3(dur, [0.3, 1.0, 9.9], [0.2, -0.3, 0])];
const low = (dur) => [at3(0, [-0.6, 3.4, 9.4], [-0.3, -0.9, 0]), at3(dur, [-0.3, 3.5, 9.1], [-0.2, -0.9, 0])];
const sc = (o) => ({ ...o, shots: shotsOf(o.beats), camera: o.camera ?? level(o.dur) });
const B = (t, say, concept) => (concept ? { at: t, say, concept } : { at: t, say });
const clampT = (x, a, b) => Math.min(b, Math.max(a, x));

// ---- the twin cisterns with their sluices -------------------------------------------------------------------------------------
const XS = [-5.3, -4.2];
/** The two gates as cisterns (levels y₁, y₂ of B = 1), each with an iron sluice raised by its gate, pouring while its input runs. */
function gates(id, d, t) {
  return [
    ...cisterns(id, [d.y1, d.y2], [d.J > 0, false], 0.6, t, { xs: XS }),
    ...XS.flatMap((x, i) => [
      ...[-1, 1].map((q) => ({ id: `${id}-sf${i}${q < 0 ? 'a' : 'b'}`, kind: 'bar', material: 'wood', channel: 1, a: [x + q * 0.12, TOP, 0.85], b: [x + q * 0.12, TOP + 0.75, 0.85], thick: 0.03, g: 8 })),
      { id: `${id}-sl${i}`, kind: 'slab', material: 'iron', channel: 1, pos: [x, TOP + 0.12 + 0.5 * [d.y1, d.y2][i], 0.85], size: [0.2, 0.16, 0.04], g: 16, float: 'a sluice plate held in its frame' },
    ]),
    txt(`${id}-on`, 'ON', [XS[0] - 0.15, TOP + 1.42, 0.3], { h: 0.15, ink: 'gold', align: 'left' }), txt(`${id}-off`, 'OFF', [XS[1] - 0.2, TOP + 1.42, 0.3], { h: 0.15, ink: 'gold', align: 'left' }),
  ];
}
// ---- the board: outputs against time, or the plane of the two gates ---------------------------------------------------------
const GX = -2.0; const GY = -1.45; const ST = 0.24; const SV = 5.0;
const G2 = (t, v, h = 0.012) => [GX + ST * t, GY + SV * v, BZ + h];
const series = (key, upto) => { const out = []; const n = Math.min(DIPN, Math.round(upto / V.DIP_SIM.dt)); for (let k = 0; k <= n; k += 8) out.push(G2(V.DIP_SIM.t[k], V.DIP_SIM[key][k])); return out.length > 1 ? out : [G2(0, V.DIP_SIM[key][0]), G2(0.01, V.DIP_SIM[key][0])]; };
const DIPN = V.DIP_SIM.t.length - 1;
function graph(id, upto) {
  return [
    ...board(`${id}-bd`, -1.0, 2.4),
    { id: `${id}-ax`, float: FL, kind: 'tubes', material: 'chalk', channel: 1, straight: true, paths: [[G2(0, 0), G2(8, 0)], [G2(0, 0), G2(0, 0.3)], [G2(V.DIP_OFF, 0), G2(V.DIP_OFF, 0.29)]], thick: 0.008, g: 50 },
    { id: `${id}-on`, float: FL, kind: 'tubes', material: 'thread', channel: 3, tint: '#e0b04a', paths: [series('on', upto)], thick: 0.011, g: 60 },
    ...(upto > V.DIP_OFF ? [{ id: `${id}-off`, float: FL, kind: 'tubes', material: 'thread', channel: 3, tint: '#d98a3a', paths: [series('off', upto)], thick: 0.011, g: 60 }] : []),
    txt(`${id}-tl`, 't', [G2(8, 0)[0] + 0.05, GY - 0.05, BZ + 0.15], { h: 0.12, ink: 'chalk', align: 'left' }),
    txt(`${id}-jl`, 'input stops', [G2(V.DIP_OFF, 0)[0] - 0.4, G2(0, 0.3)[1] + 0.05, BZ + 0.15], { h: 0.11, ink: 'chalk', align: 'left' }),
  ];
}
const above = (id, s, k = 0) => txt(id, s, [-2.15, 0.98 + 0.24 * (1 - k), BZ + 0.15], { h: 0.15, ink: k ? 'chalk' : 'gold', align: 'left' });

// ---- cisterns: slow gates, fast cells ----------------------------------------------------------------------------------------
const cisternsSet = set('cs', (l) => {
  const u = clampT((l - 0.4) * 0.2, 0, 3.9); const d = V.dipAt(u);
  return [
    floor('cs-floor'), ...gates('cs-g', d, l), ...graph('cs', l >= 8.4 ? 3.9 : 0.05),
    above('cs-t0', l < 8.4 ? 'gates: ON 0.4, OFF 0.667' : `ON − OFF = ${V.DIPV.on}`, 0),
    ...slate('cs-pf', l, [0.4, 4.4, 8.4, 12.6, 16.8], [[0, 'z′ = A(B − z) − S z'], [1, 'cells: ms;  gates: much slower'], [2, 'ON: S₁ = I + J = 1.5,  OFF: S₂ = 0.5'], [2, `z = AB/(A + S): ${V.DIPV.zOn}, ${V.DIPV.zOff}`], [3, `1.5 × ${V.DIPV.zOn} − 0.5 × ${V.DIPV.zOff}`], [3, `  = ${V.DIPV.on}`], [4, 'the slow state: (z₁, z₂)']], { h: 0.15 }),
  ];
}, (l) => [
  lab('sl', 'each iron sluice stands at its gate', [-4.75, TOP + 0.95, 0.85], { tone: 'light', size: 'xs', alpha: win(l, 5.0, 5.6, 8.0, 8.4) }),
]);

// ---- rebound: the input stops ---------------------------------------------------------------------------------------------
const reboundSet = set('rb', (l) => {
  const u = l < 4.4 ? 3.95 : clampT(3.95 + (l - 4.6) * 0.3, 3.95, 8); const d = V.dipAt(u);
  return [
    floor('rb-floor'), ...gates('rb-g', d, l), ...graph('rb', u),
    above('rb-t0', l < 8.4 ? `rebound ${V.DIPV.reb}` : `measured rate ${V.DIPM.rate}`, 0),
    ...(l >= 8.4 ? [above('rb-t1', V.DIPV.series.join(', '), 1)] : []),
    ...slate('rb-pf', l, [0.4, 4.4, 8.4, 12.6, 16.8], [[0, 'J → 0: signals jump, gates wait'], [1, `ON: I z₁ = 0.5 × 0.4 = ${V.DIPV.Ion}`], [1, `OFF: 0.5 × 0.667 = ${V.DIPV.Ioff}`], [1, `rebound ${V.DIPV.reb}`], [2, `${V.DIPV.series.join(', ')}`], [3, `fit −ln OFF: rate ${V.DIPM.rate}`], [4, `A + f(I) = ${V.DIPV.rate}`]], { h: 0.15 }),
  ];
}, (l) => [
  lab('jump', 'cells jump at once; the gates refill slowly', [-4.75, TOP + 1.7, 0.1], { tone: 'light', size: 'xs', alpha: win(l, 1.0, 1.6, 4.0, 4.4) }),
]);

// ---- slow: the plane of the two gates ---------------------------------------------------------------------------------------------
const ZL = 0.35; const ZH = 0.72; const UZ = 5.2; const PZ = { ox: -2.0 - UZ * ZL, oy: -1.5 - UZ * ZL, u: UZ };
const Z = (p, h = 0.012) => [PZ.ox + PZ.u * p[0], PZ.oy + PZ.u * p[1], BZ + h];
const slowSet = set('sw', (l) => {
  const u = clampT(3.9 + (l - 0.8) * 0.45, 3.9, 8); const d = V.dipAt(u);
  const path = []; for (let s = 3.9; s <= u + 1e-9; s += 0.1) { const q = V.dipAt(s); path.push(Z([q.y1, q.y2], 0.02)); }
  return [
    floor('sw-floor'), ...gates('sw-g', d, l), ...board('sw-bd', -1.0, 2.4),
    { id: 'sw-ax', float: FL, kind: 'tubes', material: 'chalk', channel: 1, straight: true, paths: [[Z([ZL, ZL]), Z([ZH, ZL])], [Z([ZL, ZL]), Z([ZL, ZH])], [Z([ZL, ZL]), Z([ZH, ZH])]], thick: 0.008, g: 50 },
    txt('sw-xl', 'ON gate', [Z([ZH, ZL])[0] - 0.62, Z([ZH, ZL])[1] - 0.2, BZ + 0.15], { h: 0.12, ink: 'chalk', align: 'left' }),
    txt('sw-yl', 'OFF gate', [Z([ZL, ZH])[0] + 0.06, Z([ZL, ZH])[1] - 0.06, BZ + 0.15], { h: 0.12, ink: 'chalk', align: 'left' }),
    ...(path.length > 1 ? [{ id: 'sw-path', float: FL, kind: 'tubes', material: 'thread', channel: 3, tint: '#e0b04a', paths: [path], thick: 0.011, g: 60 }] : []),
    { id: 'sw-dot', float: FL, kind: 'spheres', material: 'gold', channel: 3, points: [Z([d.y1, d.y2], 0.04)], radius: 0.05, g: 30 },
    above('sw-t0', `(${F(d.y1, 3)}, ${F(d.y2, 3)}) → (0.667, 0.667)`, 0),
    ...slate('sw-pf', l, [0.4, 4.4, 8.6], [[0, `slow point: (${V.DIPV.zOn}, ${V.DIPV.zOff})`], [1, 'fast gates: no imbalance left'], [1, 'slow gates: the rebound lasts'], [2, 'size: from the rest values'], [2, 'duration: only the time course']], { h: 0.15 }),
  ];
});

// ---- reduce: many leaves gathered into two ----------------------------------------------------------------------------------
const PFl = { cx: POOL.cx, cz: POOL.cz, u: 1.35, y: POOL.y };
const SINK = V.SINKF;
const GROUP = [[0.85, 0.55], [-0.85, 0.55]];
const GROUP_RUNS = GROUP.map((s) => R.run(SINK, s, { dt: 0.02, T: 5 }));
const N5 = 5; const W5 = surround(N5, 1, 0.25); const X0 = [1, 1, 1, 1, 1].map((v, i) => v + (i === 2 ? 0.2 : 0));
const STEPS = [X0]; for (let k = 0; k < 4; k += 1) STEPS.push(L.matVec(W5, STEPS.at(-1)));
const spreadOf = (x) => Math.max(...x) - Math.min(...x);
export const REDUCE = { spread: STEPS.map((x) => F(spreadOf(x), 3)), mean: STEPS.map((x) => F(x.reduce((s, v) => s + v, 0) / N5, 3)), gain: F(1 + 0.25, 2), uni: F(1 - 4 * 0.25, 0) };
const reduceSet = set('rd', (l) => {
  const jars = l >= 8.4; const tm = clampT((l - 0.8) * 0.6, 0, 5); const k = Math.min(4, Math.floor(clampT((l - 8.8) / 1.4, 0, 4)));
  return [
    floor('rd-floor'),
    ...(!jars ? [...pool('rd-pool'), current('rd-cur', PFl, SINK),
      ...GROUP_RUNS.flatMap((r, g) => range(3).map((j) => leaf(`rd-leaf-${g}${j}`, PFl, L.add(R.pointAt(r, tm), [0.06 * (j - 1), 0.05 * (j % 2)]), SINK(R.pointAt(r, tm)), { tint: g ? '#d98a3a' : undefined }))),
      ...GROUP_RUNS.map((r, g) => trail(`rd-tr${g}`, PFl, R.upTo(r, tm, 40), { material: 'thread', tint: g ? '#d98a3a' : '#e0b04a', channel: 3 })),
      txt('rd-w0', l < 4.4 ? 'three ON leaves move as one' : 'two groups: two variables', [-4.75, TOP + 0.9, -1.95], { h: 0.19, ink: 'gold', align: 'left' })]
      : [...restTray('rd-tr', -4.4, 0.6, STEPS[k].map((v) => v - 1)),
        txt('rd-w1', `step ${k}: spread ${REDUCE.spread[k]}, mean ${REDUCE.mean[k]}`, [-4.85, 0.25, 0.3], { h: 0.15, ink: 'gold', align: 'left' }),
        txt('rd-w2', `× ${REDUCE.gain} a step: the pattern grows`, [-4.85, 0.0, 0.3], { h: 0.14, ink: 'chalk', align: 'left' })]),
    ...slate('rd-pf', l, [0.4, 4.4, 8.4, 12.6], [[0, 'identical cells, equal starts'], [0, '⇒ they stay equal: n → 1'], [1, '2n cells → (x₁ ON, x₂ OFF)'], [2, `W: mean × ${REDUCE.uni}, unevenness × ${REDUCE.gain}`], [2, `spread ${REDUCE.spread[0]} → ${REDUCE.spread[4]}, 4 steps`], [3, 'fast cells follow slow gates'], [3, 'dipoles reduce; spots cannot']], { h: 0.15 }),
  ];
}, (l) => [
  lab('even', 'a jar raised 0.2: the uneven part grows', [-3.2, -1.78, 0.6], { tone: 'gold', size: 'xs', alpha: win(l, 9.4, 10.0, 12.2, 12.6) }),
]);

export const PLAY = Object.freeze(keyed({
  id: 'rf08d2',
  title: 'Pairs of channels and honest reductions',
  scenes: [
    sc({ id: 'cisterns', dur: 21, title: 'Two cisterns, two gates', model: 'our example: A = B = 1, I = 0.5, J = 1', beats: [
      B(0.4, 'Each channel\'s transmitter is a cistern: z′ = A(B − z) − S z.'),
      B(4.4, 'Cells answer in milliseconds; transmitters refill far more slowly.'),
      B(8.4, `With the input on, the gates settle at ${V.DIPV.zOn} and ${V.DIPV.zOff}.`),
      B(12.6, `ON exceeds OFF by 1.5 × ${V.DIPV.zOn} − 0.5 × ${V.DIPV.zOff} = ${V.DIPV.on}.`),
      B(16.8, 'Treat cells as instant: the state is the pair of slow gates.'),
    ] }),
    sc({ id: 'rebound', dur: 21, title: 'The input stops', beats: [
      B(0.4, 'The phasic input stops: signals jump at once, the gates have not moved.'),
      B(4.4, `ON drops to ${V.DIPV.Ion}; OFF still gives ${V.DIPV.Ioff}: a rebound of ${V.DIPV.reb}.`),
      B(8.4, `The rebound fades: ${V.DIPV.series.join(', ')} at t = 0, 0.5, 1, 2.`),
      B(12.6, `Fitting the simulated time course gives a decay rate of ${V.DIPM.rate}.`),
      B(16.8, `That is A + f(I) = ${V.DIPV.rate}: the ON gate refilling.`),
    ] }),
    sc({ id: 'slow', dur: 13, title: 'The slow point relaxes', beats: [
      B(0.4, 'In the plane of the two gates the slow point drifts to the diagonal.'),
      B(4.4, 'Fast gates would leave no imbalance: the rebound exists because they are slow.'),
      B(8.6, 'Its size follows from rest values; its duration needs the time course.'),
    ] }),
    sc({ id: 'reduce', dur: 21, title: 'Many leaves gathered into two', camera: [at3(0, [-0.6, 3.4, 9.4], [-0.3, -0.9, 0]), at3(8.0, [-0.4, 2.2, 9.8], [-0.2, -0.6, 0]), at3(21, [-0.2, 2.0, 9.8], [-0.1, -0.6, 0])], model: 'our example: five jars, a = 1, b = 0.25', beats: [
      B(0.4, 'Identical cells given equal starts stay equal: a group moves as one.'),
      B(4.4, '2n cells, n ON and n OFF, honestly become two variables.'),
      B(8.4, `Honest only if evenness is stable: here unevenness grows ×${REDUCE.gain} a step.`),
      B(12.6, 'Fast cells follow slow gates: dipoles and timing reduce; spatial patterns cannot.'),
    ] }),
  ],
}));
void low;

export const INDEX = indexOf(PLAY);
export const CREDIT = Object.freeze({
  text: 'Standard mathematics in our own words: a two-gate transmitter model as a slow planar system, the jump and relaxation after an input stops, a decay rate read from a time course, symmetry and separation of time scales as reductions, worked from our own synthesis; J. Lebl, Notes on Diffy Qs (LibreTexts, CC BY-SA 4.0), section 3.5 Two dimensional systems and their vector fields; on Wikipedia (CC BY-SA 4.0), Singular perturbation',
  href: 'https://en.wikipedia.org/wiki/Singular_perturbation',
  note: 'No text or figure of Conscious Mind, Resonant Brain is reproduced. Every value is computed by the cmrb core dipole.js (steady, offsetRebound, simulate) and the foundations cores rf08-film.js (decayRate) and rf07-film.js (the on-centre off-surround matrix); A = B = 1, I = 0.5, J = 1 and the five jars are our examples, labelled on screen. Cistern levels are the computed gates.',
});
export const ANCHORS = G('Store and jars', A('cistern', 'a slow store that refills while it is drained'), A('jar', 'one cell\'s level standing in a row of others'));
export const CAST = Object.freeze([
  part('slow transmitters, fast cells', 'cistern', 'water', 'cisterns',
    'each cistern holds its channel\'s transmitter gate, filled to the computed 0.4 (ON) and 0.667 (OFF) while the input runs; the outputs are drawn against time on the board', 'two stone cisterns of water, a chalk graph of the two outputs',
    'rf08d2.dipole', 'A cistern\'s water is a conserved stock while a transmitter is made and destroyed; the level only stands for how much is ready.'),
  part('the rebound', 'sluice gate', 'iron', 'rebound',
    'an iron sluice beside each cistern stands at its gate: when the input stops, the ON sluice is still low, so the OFF channel wins by 0.133, and the ON sluice rises at the measured rate 1.5', 'iron sluice plates in wooden frames before the cisterns',
    'rf08d2.dipole', 'A real sluice lets more water through when raised; here the gate multiplies a signal, and no water passes between the channels.'),
  part('the slow plane', 'cistern', 'water', 'slow',
    'the two cistern levels are the slow point (z₁, z₂); after the input stops it drifts along the computed time course to the diagonal (0.667, 0.667)', 'the cisterns and a chalk plane of their two levels',
    'rf08d2.dipole', 'The plane drops the cells entirely; that is right only while they are much faster than the gates.'),
  part('honest reductions', 'leaf', 'leaf', 'reduce',
    'three leaves dropped together on the still pool stay together: a symmetric group is one variable; then five jars of the on-centre off-surround network show a raised jar\'s unevenness growing ×1.25 a step', 'leaves on the pool, a tray of mercury jars',
    'rf08d2.reduce', 'Leaves on one current stay together only because nothing pushes them apart; cells coupled to each other can amplify a difference, as the jars show.'),
]);

export const SETS = Object.freeze(gl({ cisterns: cisternsSet, rebound: reboundSet, slow: slowSet, reduce: reduceSet }, PLAY, OBJ, PAT));
export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });
