/**
 * Deep dive rf21d2 of the CMRB foundations (book cmrbf), "The biology of plasticity" (plan section 4, rf21 dive 2; coverage/s5.json
 * ch21.E.3), branching from rf21's scene `bowl`. An iron strongbox that opens only when two keys, set too far apart for one hand, turn
 * together (the NMDA receptor's coincidence), a glass jar filling with calcium and a wax column (the weight) beside it (keys); our toy
 * calcium rule choosing the sign by the jar's level (calcium); two rails of brass pins, the spikes before and after, with the timing
 * window on the board (timing); what the findings support and what stays hypothesis (status). The physiology is external, from open
 * sources; the calcium rule and the window are our models, computed by rf21-film.js; the narration is ours.
 */
import { makeDive, indexOf, part } from '../../../dive-kit.js';
import { set, lab, win, floor, TOP, range, plotBoard, curve, bars, baseLine, PB, bP, txt } from './rf21-kit.js';
import { jar } from '../../../../core/cinema/props.js';
import { slate } from './rf07-sets.js';
import { keyed as kd } from './rf06-play.js';
import { fr } from './rf01-play.js';
import { T4, T5 } from './rf21-play.js';
import { gateLabelsBy as gl } from './rf20-play.js';
import { beatOf } from './rf14-sets.js';
import { say, gold } from './rf21-sets.js';
import * as V from './rf21-values.js';

export { PROOFS } from './rf21-rigor.js';
const F = V.F; const fmt = V.fmt;
const cl = (x, a, b) => Math.min(b, Math.max(a, x));

// ---- the values -------------------------------------------------------------------------------------------------------------------
const CA = (pre, post) => F.calciumRule(pre, post);
const LAG = 10; const PAIRS = 10;
const TRAIN = range(PAIRS).map((i) => 50 + 90 * i);
const AFTER = F.stdpTrains(TRAIN, TRAIN.map((t) => t + LAG)); const BEFORE = F.stdpTrains(TRAIN, TRAIN.map((t) => t - LAG));
export const D2V = Object.freeze({
  pre: fmt(CA(1, 0).ca, 2), half: fmt(CA(1, 0.25).ca, 2), both: fmt(CA(1, 1).ca, 2), post: fmt(CA(0, 1).ca, 2),
  gain: fmt(F.stdp(LAG), 4), loss: fmt(F.stdp(-LAG), 4), after: fmt(AFTER, 4), before: fmt(BEFORE, 4),
  rateA: fmt(F.rateRule(TRAIN, TRAIN.map((t) => t + LAG)) * 1e4, 2), rateB: fmt(F.rateRule(TRAIN, TRAIN.map((t) => t - LAG)) * 1e4, 2),
}); // 0.30 0.55 1.30 0.00 | 0.5134 −0.3583 | 5.1342 −3.5827 | 1.00 1.00

// ---- the things ---------------------------------------------------------------------------------------------------------------------
const BX = Object.freeze({ X: -4.6, Z: 0.15, W: 1.3, H: 0.7, D: 0.6 });
/** The strongbox: two keyholes far apart on its face, keys turned by k1, k2 (0..1), the lid lifted by `open` (0..1). */
function strongbox(id, k1, k2, open) {
  const y = TOP + BX.H / 2; const front = BX.Z + BX.D / 2; const ky = TOP + 0.4;
  const key = (n, x, k) => {
    const a = (Math.PI / 2) * cl(k, 0, 1); const bow = [x + 0.12 * Math.sin(a), ky + 0.12 * Math.cos(a), front + 0.1];
    return [
      { id: `${id}-hole${n}`, kind: 'disc', material: 'iron', channel: 1, tint: '#1d1f22', pos: [x, ky, front + 0.005], radius: 0.05, thick: 0.01, g: 10 },
      { id: `${id}-shank${n}`, kind: 'bar', material: 'brass', channel: 2, a: [x, ky, front + 0.01], b: [x, ky, front + 0.1], thick: 0.025, g: 6, float: 'a key held in its lock' },
      { id: `${id}-bit${n}`, kind: 'bar', material: 'brass', channel: 2, a: [x, ky, front + 0.1], b: bow, thick: 0.03, g: 6, float: 'a key held in its lock' },
      { id: `${id}-bow${n}`, kind: 'ring', material: 'brass', channel: 2, pos: [bow[0] + 0.05 * Math.sin(a), bow[1] + 0.05 * Math.cos(a), front + 0.1], radius: 0.05, thick: 0.014, g: 10, float: 'a key held in its lock' },
    ];
  };
  const lid = cl(open, 0, 1) * 0.9;
  return [
    { id: `${id}-box`, kind: 'slab', material: 'iron', channel: 1, tint: '#4a4f55', pos: [BX.X, y - 0.02, BX.Z], size: [BX.W - 0.1, BX.H - 0.14, BX.D - 0.1], g: 120 },
    { id: `${id}-lid`, kind: 'slab', material: 'iron', channel: 1, tint: '#5a6068', pos: [BX.X, TOP + BX.H - 0.02 + 0.25 * Math.sin(lid), BX.Z - 0.25 * (1 - Math.cos(lid))], rot: [-lid, 0, 0], size: [BX.W - 0.08, 0.0001, BX.D - 0.08], g: 60, ...(open > 0.01 ? { float: 'the lid lifted on its back hinge' } : {}) },
    ...key('L', BX.X - 0.42, k1), ...key('R', BX.X + 0.42, k2),
  ];
}
const JX = -3.15; const JH = 1.3;
/** The calcium jar filled to ca (0..1.4 of its height), brass marks at the two thresholds. */
function caJar(id, ca) {
  const J = jar(`${id}-jar`, { foot: [JX, TOP, 0.15], height: JH, radius: 0.24, level: cl(ca / 1.4, 0, 1), liquid: 'water', tint: '#cfe9f2' });
  const mark = (n, v) => ({ id: `${id}-m${n}`, kind: 'bar', material: 'brass', channel: 1, a: [JX + 0.27, TOP + JH * 0.05 + (v / 1.4) * JH * 0.8, 0.15], b: [JX + 0.4, TOP + JH * 0.05 + (v / 1.4) * JH * 0.8, 0.15], thick: 0.018, g: 6, float: 'a brass mark fixed to the jar\'s stand' });
  return [...J.pieces, { id: `${id}-stand`, kind: 'bar', material: 'brass', channel: 1, a: [JX + 0.4, TOP, 0.15], b: [JX + 0.4, TOP + JH, 0.15], thick: 0.02, g: 10 }, mark('d', 0.35), mark('p', 0.7)];
}
const WX = -2.55;
/** The weight: a wax column on a stone plinth at height z (0..1). */
const weight = (id, z) => [
  { id: `${id}-plinth`, kind: 'slab', material: 'stone', channel: 1, tint: '#7d766c', pos: [WX, TOP + 0.07, 0.15], size: [0.2, 0.04, 0.2], g: 16 },
  { id: `${id}-wax`, kind: 'slab', material: 'wax', channel: 2, tint: '#8a6a2e', pos: [WX, TOP + 0.14 + (0.9 * cl(z, 0.02, 1)) / 2, 0.15], size: [0.12, Math.max(0.004, 0.9 * cl(z, 0.02, 1) - 0.1), 0.12], g: 30 },
];
/** Two wooden rails of brass pins: spike times (ms, 0 … 200) before above, after below. */
const RX0 = -5.4; const RW = 2.6; const rx = (ms) => RX0 + (ms / 200) * RW;
function rails(id, pre, post) {
  const rail = (n, y) => ({ id: `${id}-rail${n}`, kind: 'slab', material: 'wood', channel: 1, tint: '#6b4a2a', pos: [RX0 + RW / 2, y, 0.15], size: [RW, 0.0001, 0.18], g: 60 });
  const pins = (n, ts, y) => (ts.length ? [{ id: `${id}-pins${n}`, kind: 'tubes', material: 'brass', channel: 2, straight: true, thick: 0.025, g: 8 * ts.length, paths: ts.map((t) => [[rx(t), y + 0.05, 0.15], [rx(t), y + 0.35, 0.15]]) }] : []);
  const yA = TOP + 1.15; const yB = TOP + 0.45;
  return [
    rail('A', yA), rail('B', yB), ...pins('A', pre, yA), ...pins('B', post, yB),
    ...[-1, 1].map((s) => ({ id: `${id}-post${s < 0 ? 'L' : 'R'}`, kind: 'bar', material: 'wood', channel: 1, tint: '#5a3c22', a: [s < 0 ? RX0 + 0.1 : RX0 + RW - 0.1, TOP, 0.05], b: [s < 0 ? RX0 + 0.1 : RX0 + RW - 0.1, yA - 0.05, 0.05], thick: 0.05, g: 12 })),
  ];
}

// ---- the screenplay -------------------------------------------------------------------------------------------------------------------
const OBJF = fr([-3.88, -0.4, 0.2], 3.95); const RAILS = fr([-3.88, -0.4, 0.2], 3.95); const BOARD = fr([-0.6, -0.40, -0.1], 3.0);
export const OBJ = Object.freeze({ keys: { o: OBJF, p: BOARD }, calcium: { o: OBJF, p: BOARD }, timing: { o: RAILS, p: BOARD }, status: { o: OBJF } });
export const PAT = Object.freeze({ keys: 'oosoo', calcium: 'osooo', timing: 'opops', status: 'osss' });
const first = { dur: 3.0, stagger: 0.6, lift: 0.8 };
const stepS = (t) => ({ at: t, dur: 1.0, stagger: 0.2 });
const shotsOf = (beats) => beats.map((b, i) => (i ? stepS(b.at) : { at: b.at, ...first }));
const level = (dur) => [{ at: 0, pos: [0.0, 2.6, 9.9], look: [0.1, -0.75, 0], span: 11.5 }, { at: dur, pos: [0.3, 2.7, 9.6], look: [0.2, -0.75, 0], span: 11.5 }];
const sc = (o) => { const T = o.beats.length === 5 ? T5 : T4; const beats = o.beats.map((b, i) => ({ ...b, at: T[i] })); const dur = o.beats.length === 5 ? 17.6 : 14.8; return { ...o, beats, dur, shots: shotsOf(beats), camera: level(dur) }; };
const B = (s, concept) => (concept ? { at: 0, say: s, concept } : { at: 0, say: s });

export const PLAY = Object.freeze(kd({
  id: 'rf21d2',
  title: 'The biology of plasticity',
  scenes: [
    sc({ id: 'keys', title: 'A box with two keys', model: 'observed physiology; the box is a picture', beats: [
      B('Long-term potentiation: a lasting gain after strong, fast stimulation.', 'long-term potentiation'),
      B('Long-term depression: a lasting loss after weak, slow stimulation.', 'long-term depression'),
      B('The NMDA receptor opens only with transmitter bound and the cell depolarised.', 'coincidence detection'),
      B('Magnesium blocks it at rest: two keys, turned together, let calcium in.'),
      B('That is Hebb\'s condition: before and after, active at once.'),
    ] }),
    sc({ id: 'calcium', title: 'The jar decides the sign', model: 'our model: calcium = 0.3 pre + pre × post', beats: [
      B('A large, fast calcium rise strengthens; a modest, long one weakens.'),
      B('Our toy: calcium = 0.3 pre + pre × post; the product needs both.'),
      B(`Pre alone gives ${D2V.pre}, post alone ${D2V.post}: below 0.35, no change.`),
      B(`Full pre, quarter post: ${D2V.half}, a loss; both full: ${D2V.both}, a gain.`),
      B('A gated rule with a sign: calcium is the gate, its level the target.'),
    ] }),
    sc({ id: 'timing', title: 'Two rails of pins', model: 'our model: gain e^(−Δt/15), loss 0.5 e^(Δt/30), Δt in ms', beats: [
      B('Pre a few milliseconds before post strengthens; after it, weakens.', 'spike-timing-dependent plasticity'),
      B(`Our window at ±10 ms: gain ${D2V.gain}, loss ${D2V.loss}.`),
      B(`Ten pairs 10 ms apart: pre first ${D2V.after}, post first ${D2V.before}.`),
      B('A rate rule gives one change both ways: averaged rates lose the order.'),
      B('Above about 30 Hz, potentiation wins whatever the timing.'),
    ] }),
    sc({ id: 'status', title: 'What is supported', model: 'observed physiology against the models', beats: [
      B('Supported: learning is local and needs coincident activity.'),
      B('Supported: weights fall as well as rise, and plasticity is gated.'),
      B('Hypotheses: that these exact equations and time scales describe real synapses.'),
      B('Hypotheses: cortex learns categories by matched instars; gating keeps memories.'),
    ] }),
  ],
}, OBJ, PAT));

// ---- the sets -------------------------------------------------------------------------------------------------------------------------------
const keysSet = set('ky', (l) => {
  const b = beatOf(l, T5); const u = cl((l - T5[3] - 0.4) / 1.2, 0, 1);
  const k1 = b >= 3 ? u : b === 2 ? 1 : 0; const k2 = b >= 3 ? u : 0; const both = Math.min(k1, k2);
  const ca = b >= 3 ? 1.3 * both + 0.3 * (1 - both) * (k1 > 0 ? 1 : 0) : b === 2 ? 0.3 : 0;
  return [
    floor('ky-floor'), ...strongbox('ky-bx', k1, k2, both), ...caJar('ky-j', ca), ...weight('ky-w', b === 0 ? 0.4 + 0.3 * cl((l - 1) / 2, 0, 1) : b === 1 ? 0.7 - 0.3 * cl((l - T5[1] - 0.4) / 2, 0, 1) : 0.4 + 0.3 * (both > 0.99 ? cl((l - T5[3] - 1.6) / 1.5, 0, 1) : 0)),
    ...plotBoard('ky'), baseLine('ky-base'),
    bars('ky-ca', [1.1 * ca, 0, 0], { thick: 0.14, g: 40, material: 'thread', tint: '#e0b04a' }),
    curve('ky-th', [[[0, 1.1 * 0.35], [1, 1.1 * 0.35]], [[0, 1.1 * 0.7], [1, 1.1 * 0.7]]], { straight: true, material: 'brass', thick: 0.005 }),
    say('ky-r0', b <= 1 ? (b ? 'weak, slow: the column sinks' : 'strong, fast: the column rises') : `keys ${k1 > 0.99 ? 'pre turned' : 'pre'}, ${k2 > 0.99 ? 'post turned' : 'post'}`, 0),
    say('ky-r1', both > 0.99 ? 'both turned: the lid lifts, calcium in' : 'one key alone: the lid stays shut', 1),
    ...slate('ky-pf', l, T5, [[0, 'LTP:  50 to 100 Hz for about 1 s'], [1, 'LTD:  1 to 3 Hz for minutes'], [2, 'NMDA:  glutamate AND depolarised'], [3, 'Mg²⁺ leaves;  Ca²⁺ enters'], [4, 'pre AND post  =  Hebb']], { h: 0.15 }),
  ];
}, (l) => [
  lab('k', 'keys: transmitter bound; depolarised', [BX.X + 0.25, TOP + 1.6, 0.7], { tone: 'light', size: 'xs', alpha: win(l, 7.8, 8.4, 13.6, 13.9) }),
  lab('brk', 'a real channel needs no keys', [BX.X + 0.25, TOP + 1.85, 0.7], { tone: 'gold', size: 'xs', alpha: win(l, 14.6, 15.2, 17.0, 17.3) }),
]);
const CASES = [[1, 0], [0, 1], [1, 0.25], [1, 1]];
const calciumSet = set('cc', (l) => {
  const b = beatOf(l, T5); const k = b <= 1 ? 3 : b === 2 ? (l < T5[2] + 1.7 ? 0 : 1) : b === 3 ? (l < T5[3] + 1.7 ? 2 : 3) : 3; const [pre, post] = CASES[k]; const r = CA(pre, post);
  const z = 0.5 + 0.25 * r.sign * cl((l - (b >= 2 ? T5[b] + (k % 2 ? 1.9 : 0.4) : 0.4)) / 1.2, 0, 1);
  return [
    floor('cc-floor'), ...strongbox('cc-bx', pre, post, pre * post), ...caJar('cc-j', r.ca), ...weight('cc-w', z),
    ...plotBoard('cc'), baseLine('cc-base'),
    bars('cc-ca', CASES.map(([a, c]) => 1.1 * CA(a, c).ca + 0.004), { thick: 0.12, g: 60, material: 'thread', tint: '#e0b04a' }),
    curve('cc-th', [[[0, 1.1 * 0.35], [1, 1.1 * 0.35]], [[0, 1.1 * 0.7], [1, 1.1 * 0.7]]], { straight: true, material: 'brass', thick: 0.005 }),
    say('cc-r0', `pre ${fmt(pre, 2)}, post ${fmt(post, 2)}:  calcium ${fmt(r.ca, 2)}`, 0),
    say('cc-r1', r.sign > 0 ? 'above 0.7: the column rises' : r.sign < 0 ? 'between 0.35 and 0.7: it sinks' : 'below 0.35: it stays', 1),
    ...slate('cc-pf', l, T5, [[0, 'large, fast Ca²⁺:  gain'], [0, 'modest, long Ca²⁺:  loss'], [1, 'Ca = 0.3 pre + pre × post'], [2, `${D2V.pre}  and  ${D2V.post}`], [3, `${D2V.half}:  loss;  ${D2V.both}:  gain`], [4, 'dz/dt = f (h(Ca) − z)']], { h: 0.15 }),
  ];
}, (l) => [lab('bars', 'calcium for: pre, post, pre with ¼ post, both', [PB.x0 + 1.0, TOP + 0.03, 0.45], { tone: 'light', size: 'xs', alpha: win(l, 7.8, 8.4, 17.0, 17.3) })]);
const WIN = (dt) => F.stdp(dt);
const timingSet = set('tm', (l) => {
  const b = beatOf(l, T5); const sign = b === 2 && l > T5[2] + 1.7 ? -1 : 1; const lag = sign * LAG;
  const pre = [40, 100, 160]; const post = pre.map((t) => t + lag);
  const cum = b === 2 ? (sign > 0 ? AFTER : BEFORE) : 0;
  const DX = (dt) => 0.5 + dt / 120; const DY = (v) => 0.75 + 0.6 * v;
  return [
    floor('tm-floor'), ...rails('tm-r', pre, post), ...weight('tm-w', 0.5 + 0.04 * cum * cl((l - T5[2] - (sign > 0 ? 0.4 : 2.1)) / 1.0, 0, 1)),
    ...plotBoard('tm'), curve('tm-zero', [[0, DY(0)], [1, DY(0)]], { straight: true, thick: 0.004 }),
    curve('tm-win', [range(31).map((i) => { const dt = -60 + 2 * i; return [DX(dt), DY(WIN(dt))]; })
      , range(31).map((i) => { const dt = 0.5 + 2 * i; return [DX(dt), DY(WIN(dt))]; })], { material: 'thread', tint: '#e0b04a', thick: 0.012 }),
    gold('tm-now', [bP(DX(lag), DY(WIN(lag)), 1, 0.05)], { r: 0.045 }),
    say('tm-r0', `Δt = ${lag > 0 ? '+' : '−'}${LAG} ms:  ${fmt(WIN(lag), 4)} a pair`, 0),
    say('tm-r1', b >= 3 ? 'counted per second, both look alike' : sign > 0 ? 'upper pins first: pre leads' : 'lower pins first: post leads', 1),
    ...slate('tm-pf', l, T5, [[0, 'Δt = t(post) − t(pre)'], [1, 'Δt > 0:  e^(−Δt/15)'], [1, 'Δt < 0:  −0.5 e^(Δt/30)'], [2, 'summed over every pair:'], [2, `${D2V.after}  against  ${D2V.before}`], [3, `rate × rate:  ${D2V.rateA} = ${D2V.rateB} × 10⁻⁴`], [4, 'fast firing:  gain regardless']], { h: 0.15 }),
  ];
}, (l) => [lab('w', 'gold: our window, Δt from −60 to +60 ms', [PB.x0 + 1.0, TOP + 0.03, 0.45], { tone: 'light', size: 'xs', alpha: win(l, 4.4, 5.0, 17.0, 17.3) })]);
const statusSet = set('st', (l) => {
  const b = beatOf(l, T4);
  return [
    floor('st-floor'), ...strongbox('st-bx', 1, 1, 1), ...caJar('st-j', 1.3), ...weight('st-w', 0.75),
    say('st-r0', b <= 1 ? 'supported by the findings' : 'still the models\' hypotheses', 0),
    ...slate('st-pf', l, T4, [[0, 'local;  coincident activity'], [1, 'down as well as up;  gated'], [2, 'exact forms and time scales'], [3, 'matched instars in cortex'], [3, 'gating, not consolidation, keeps']], { h: 0.15 }),
  ];
});

export const INDEX = indexOf(PLAY);
export const CREDIT = Object.freeze({
  text: 'Physiology from open sources, in our own words: C. Lüscher and R. C. Malenka, NMDA receptor-dependent long-term potentiation and long-term depression (Cold Spring Harbor Perspectives in Biology 2012, open on PubMed Central), for the receptor passing current only with glutamate bound and the cell depolarised, the magnesium block, large rapid calcium rises giving potentiation and modest prolonged ones depression, and the protocols (50 to 100 Hz for about a second; 1 to 3 Hz for minutes); D. E. Feldman, The spike-timing dependence of plasticity (Neuron 2012, open on PubMed Central), for potentiation when the presynaptic spike leads by up to about 20 ms, a longer depression side, and potentiation regardless of timing above about 30 Hz; Wikipedia (CC BY-SA 4.0), Long-term potentiation, Long-term depression, NMDA receptor, Spike-timing-dependent plasticity and BCM theory; how the shown thing is built: Wikipedia (CC BY-SA 4.0), Two-man rule (two locks set too far apart for one person, the keys turned at once)',
  href: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC3367554/',
  note: 'No text or figure of Conscious Mind, Resonant Brain is reproduced. The calcium rule (its weights 0.3 and 1 and thresholds 0.35 and 0.7) and the timing window (time constants 15 and 30 ms, amplitudes 1 and 0.5) are our models, computed by rf21-film.js; they show the shape of the findings, not measured values. The box, keys and jar are pictures.',
});
export const CAST = Object.freeze([
  part('coincidence detection', 'lock', 'iron', 'keys',
    'the lid lifts only when both keys turn, as the receptor passes calcium only with transmitter bound and the cell depolarised', 'an iron strongbox with two keyholes far apart and two brass keys',
    'rf21d2.timing', 'A real channel has no hands or keys: the magnesium block is pushed out by the voltage itself.'),
  part('the sign by calcium', 'jar', 'glass', 'calcium',
    'the jar fills to our toy calcium 0.3 pre + pre × post: 0.30 or 0.00 alone, 0.55 (a loss) with a quarter post, 1.30 (a gain) with both', 'a glass jar on a brass stand with two brass marks, and a wax column',
    'rf21d2.timing', 'Real calcium acts through enzymes over seconds and minutes; two fixed thresholds are our simplification.'),
  part('spike timing', 'pin', 'brass', 'timing',
    'brass pins on two rails mark the spikes; pre leading by 10 ms gains 0.5134 a pair, post leading loses 0.3583, while counts per second stay the same', 'two wooden rails of brass pins on posts',
    'rf21d2.timing', 'Real windows differ from synapse to synapse and with firing rate; ours is one fixed shape.'),
  part('what is supported', 'key', 'brass', 'status',
    'both keys turned, the lid up and the wax column risen stand for the findings the models rest on, beside the slate of what stays hypothesis', 'the two brass keys in the strongbox, the jar and the wax column',
    'rf21d2.timing', 'Two keys show two conditions; a real synapse weighs many signals at once, and a column of wax shows one number.'),
]);

export const SETS = Object.freeze(gl({ keys: keysSet, calcium: calciumSet, timing: timingSet, status: statusSet }, PLAY, OBJ, PAT));
export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });
void txt;
