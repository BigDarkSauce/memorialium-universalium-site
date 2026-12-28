/**
 * Deep dive rf23d1 of the CMRB foundations (book cmrbf), "Six floors and a pump" (plan section 4, rf23 dive 1; coverage/s6.json
 * ch23.D.1-D.3), branching from rf23's scene `layers`. A mill of six stone floors stands for a column of cortex: grain arrives on
 * the fourth floor (bottom-up input to layer 4), and a hand pump on the sixth floor sends water up to wet the fourth floor's stones
 * (the 6-to-4 on-centre) and opens a drain (its off-surround). The flour jar stands at the layer 4 cell's equilibrium (our
 * parameters A = B = C = 1, T = 1, J = 0.8, the cmrb ones). Scenes: floors (the six layers), mill (the equilibrium term by term,
 * priming without firing), attend (enhance or suppress, the crossover derived), rival (excitatory and subtracting feedback), and
 * the hold "Attention's crossover" (crossover). Layer anatomy is external, from open sources; the narration is ours.
 */
import { makeDive, indexOf, part } from '../../../dive-kit.js';
import { createDialHold } from '../../../dial-hold.js';
import { set, floor, TOP, range, plotBoard, curve, bars, baseLine, PB, bP, txt, ML, mill, millNumbers, stones, pump, floorY } from './rf23-kit.js';
import { A as An, G } from '../palettes/kit.js';
import { slate } from './rf07-sets.js';
import { keyed as kd } from './rf06-play.js';
import { fr } from './rf01-play.js';
import { T4, T5, T6 } from './rf23-play.js';
import { gateLabelsBy as gl } from './rf20-play.js';
import { beatOf } from './rf14-sets.js';
import { say, gold, boardLab, objLab } from './rf23-sets.js';
import * as V from './rf23-values.js';

/** The slate stands a little left of rf22's, its right edge inside the closer frame. */
const SL = [3.0, -0.35, -0.2];

export { PROOFS } from './rf23-rigor.js';
const fmt = V.fmt; const L = V.L; const F = V.F;
const cl = (x, a, b) => Math.min(b, Math.max(a, x));
const P1 = { A: 1, B: 1, C: 1 };
/** The jar's level for the cell's activity x: the jar holds 0 to 1. */
const withPump = (I) => L.onCenter({ ...P1, Eb: I, Et: 1, Jt: 0.8 });
const noPump = (I) => L.onCenter({ ...P1, Eb: I, Et: 0, Jt: 0 });

// ---- the screenplay -------------------------------------------------------------------------------------------------------------------
const MILL = fr([-4.0, -0.75, 0.0], 3.9); const BOARD = fr([-0.6, -0.40, -0.1], 3.0);
export const OBJ = Object.freeze({ floors: { o: MILL, p: BOARD }, mill: { o: MILL, p: BOARD }, attend: { o: MILL, p: BOARD }, rival: { o: MILL, p: BOARD }, crossover: { o: MILL } });
export const PAT = Object.freeze({ floors: 'ooooo', mill: 'osspoo', attend: 'oopssp', rival: 'oooop', crossover: 'oooo' });
const first = { dur: 3.0, stagger: 0.6, lift: 0.8 };
const stepS = (t) => ({ at: t, dur: 1.0, stagger: 0.2 });
const shotsOf = (beats) => beats.map((b, i) => (i ? stepS(b.at) : { at: b.at, ...first }));
const level = (dur) => [{ at: 0, pos: [-0.45, 1.5, 8.4], look: [-0.35, -0.85, 0], span: 10.9 }, { at: dur, pos: [-0.25, 1.6, 8.2], look: [-0.35, -0.85, 0], span: 10.9 }];
const sc = (o) => { const n = o.beats.length; const T = n === 6 ? T6 : n === 5 ? T5 : T4; const beats = o.beats.map((b, i) => ({ ...b, at: T[i] })); const dur = n === 6 ? 21 : n === 5 ? 17.6 : 14.8; return { ...o, beats, dur, shots: shotsOf(beats), camera: level(dur) }; };
const B = (s, concept) => (concept ? { at: 0, say: s, concept } : { at: 0, say: s });
const AT = V.ATTEND; const XO = V.CROSSOVER;

export const PLAY = Object.freeze(kd({
  id: 'rf23d1',
  title: 'Six floors and a pump',
  scenes: [
    sc({ id: 'floors', title: 'Six stone floors', model: 'layer anatomy from open sources; the mill is our picture', beats: [
      B('Neocortex is a sheet 2 to 4 mm thick, built in six layers.', 'six layers'),
      B('Layer 4 takes the thalamus\'s input; layers 2 and 3 reach across the sheet.'),
      B('Layer 5 sends below cortex; layer 6 back to the thalamus and to 4.'),
      B('One plan in every area suggests one circuit doing different jobs.'),
      B('Our mill: grain enters floor 4; a pump below wets and drains it.'),
    ] }),
    sc({ id: 'mill', title: 'The pump alone', model: 'our cell: A = B = C = 1, pump T = 1', beats: [
      B('A layer 4 cell shunts: dx/dt = −Ax + (B−x)E − (x+C)J.', 'shunting'),
      B('E = I + T: grain plus the pump\'s wetting; J is its drain.'),
      B('At rest: x = (B(I+T) − CJ)/(A + I + T + J).'),
      B(`Pump alone, I = 0: drain 0.8 gives ${V.PRIME.x[0]}; drain 0.9, ${V.PRIME.x[1]}.`),
      B(`Grain alone, I = 1, gives ${V.PRIME.driven}; the pump alone stays below firing, 0.1.`),
      B('It primes but cannot fire: the ART Matching Rule (c08).', 'ART Matching Rule'),
    ] }),
    sc({ id: 'attend', title: 'Help or harm', model: 'our cell: A = B = C = 1, T = 1, J = 0.8', beats: [
      B('Now grain and pump together: T = 1, drain J = 0.8.'),
      B(`I = 0.05: ${AT.x0[0]} without the pump, ${AT.x1[0]} with it: plus ${AT.pct[0]} percent.`, 'attention enhances weak input'),
      B(`I = 0.25: ${AT.x0[1]} to ${AT.x1[1]}; I = 4: ${AT.x0[3]} to ${AT.x1[3]}.`),
      B(`The pump adds drive ${XO.bias} but conductance 1.8; drive wins only for weak grain.`),
      B(`It helps while x without it is below ${XO.bias}/1.8 = ${XO.x0}.`),
      B(`That is grain ${XO.Eb}: weaker grain is helped, stronger grain slowed.`, 'attention crossover'),
    ] }),
    sc({ id: 'rival', title: 'Two other pumps', model: 'our cell; the rivals are textbook schemes', beats: [
      B(`A pump with no drain runs the mill at ${V.RIVAL.hall} with no grain.`),
      B('Expectation alone would give a full response: seeing what is not there.'),
      B(`A stage that subtracts its prediction sends ${V.RIVAL.sub} for an expected 0.05.`),
      B(`Matching raises that faint expected input instead: ${AT.x0[0]} to ${AT.x1[0]}.`),
      B('Data: attention helps faint contrasts most; real floors wire both ways.'),
    ] }),
    sc({ id: 'crossover', title: 'Attention\'s crossover', model: 'our hold: the cell above; the grain is dialled', hold: { at: 13.6, id: 'crossover' }, beats: [
      B('Your turn: one dial sets the grain, on a scale of powers of ten.'),
      B('The two jars show the mill with the pump and without it.'),
      B('Stop within 2 percent of the grain where the pump changes nothing.'),
      B(`The turn lies at ${XO.Eb}, where both jars stand at ${XO.both}.`),
    ] }),
  ],
}, OBJ, PAT));

// ---- the sets -------------------------------------------------------------------------------------------------------------------------
const LX = (lg) => 0.04 + (lg + 2) / 3.2; const XY = (x) => 0.2 + 1.7 * x; // log₁₀ I from −2 to 1
const curves = (id, o = {}) => [
  curve(`${id}-on`, range(61).map((k) => { const lg = -2 + (3 * k) / 60; return [LX(lg), XY(withPump(10 ** lg))]; }), { material: 'thread', tint: '#e0b04a', thick: 0.012 }),
  ...(o.off === false ? [] : [curve(`${id}-off`, range(61).map((k) => { const lg = -2 + (3 * k) / 60; return [LX(lg), XY(noPump(10 ** lg))]; }), { material: 'chalk', thick: 0.008 })]),
];
const jarsOf = (I) => [{ v: withPump(I), tint: '#efe6cf' }, { v: noPump(I), tint: '#c9c0b0' }];
const floorsSet = set('fl', (l) => {
  const b = beatOf(l, T5); const lit = [0, 4, 6, 0, 4][b];
  return [
    floor('fl-floor'), ...mill('fl-ml'), ...millNumbers('fl-n', lit || 7), ...stones('fl-st', l, b >= 4 ? 0.5 : 0, b >= 4 ? 1 : 0, b >= 4 ? [{ v: 0.5 }] : []), ...pump('fl-pm', l, b >= 4 ? 1 : 0),
    ...plotBoard('fl'), baseLine('fl-base'),
    // a chalk diagram of the column, no measured heights: six layers as lines, gold arrows for the LGN's input to 4 and 6,
    // chalk arrows for where each sends (2/3 across, 5 down, 6 back to the thalamus and up to 4), from the open sources
    curve('fl-lay', range(6).map((k) => [[0.12, 1.9 - 0.28 * k], [0.62, 1.9 - 0.28 * k]]), { straight: true, material: 'chalk', thick: 0.006 }),
    ...(b >= 1 ? [curve('fl-in', [[[0.95, 1.9 - 0.28 * 3 - 0.14], [0.66, 1.9 - 0.28 * 3 - 0.14]], [[0.95, 1.9 - 0.28 * 5 - 0.14], [0.66, 1.9 - 0.28 * 5 - 0.14]]], { straight: true, material: 'thread', tint: '#e0b04a', thick: 0.012 })] : []),
    ...(b >= 2 ? [curve('fl-out', [[[0.37, 1.9 - 0.28 * 1 - 0.14], [0.05, 1.9 - 0.28 * 1 - 0.14]], [[0.37, 1.9 - 0.28 * 4 - 0.14], [0.37, 0.12]], [[0.3, 1.9 - 0.28 * 5 - 0.14], [0.3, 1.9 - 0.28 * 3 - 0.14]]], { straight: true, material: 'chalk', thick: 0.01 })] : []),
    say('fl-r0', b === 1 ? 'floor 4: the input floor' : b === 2 ? 'floor 6: back to the thalamus, up to 4' : 'six floors: layers 1 to 6, top down', 0),
    say('fl-r1', b >= 4 ? 'grain in the chute; the pump below' : 'the same plan in every area', 1),
    ...slate('fl-pf', l, T5, [[0, 'six layers, 2 to 4 mm deep'], [1, '4: input;  2/3: across the sheet'], [2, '5: down;  6: to thalamus and 4'], [3, 'one plan, many jobs (a hypothesis)'], [4, 'grain → 4;  pump on 6 → 4']], { h: 0.12, pos: SL }),
  ];
}, (l) => [
  boardLab('t', 'chalk: layers 1 to 6; gold: LGN input (a sketch)', l, 1.0, 17.0),
  objLab('m', 'the mill in section, floors numbered as layers', [ML.X, TOP + 0.05, 0.75], l, 1.0, 6.8),
  objLab('brk', 'chalk: real layers wire up and down', [ML.X, TOP + 0.05, 0.75], l, 10.6, 17.0, 'gold'),
]);
/** Up-and-down wiring between every pair of floors: the analogy's break, chalk arcs beside the mill. */
const wiring = (id) => ({ id, kind: 'tubes', material: 'chalk', channel: 3, thick: 0.008, g: 80, float: 'chalk drawn on the back wall', paths: [[1, 4], [4, 2], [2, 5], [6, 4], [3, 6]].map(([a, c]) => { const ya = floorY(a) + 0.18; const yc = floorY(c) + 0.18; const x0 = ML.X - ML.W / 2 + 0.15; return range(13).map((i) => { const u = i / 12; return [x0 + 0.25 * Math.sin(Math.PI * u), ya + (yc - ya) * u, ML.Z - ML.D / 2 + 0.06]; }); }) });

const millSet = set('mi', (l) => {
  const b = beatOf(l, T6); const J = b === 3 && l > T6[3] + 1.7 ? 0.9 : 0.8; const I = b === 4 ? 1 : 0; const pumpOn = b === 4 ? 0 : 1;
  const x = pumpOn ? L.onCenter({ ...P1, Eb: I, Et: 1, Jt: J }) : noPump(I);
  return [
    floor('mi-floor'), ...mill('mi-ml'), ...millNumbers('mi-n', 4), ...stones('mi-st', l, x, I, [{ v: x }]), ...pump('mi-pm', l, pumpOn),
    ...plotBoard('mi'), baseLine('mi-base'),
    bars('mi-x', [L.onCenter({ ...P1, Eb: 0, Et: 1, Jt: 0.8 }), L.onCenter({ ...P1, Eb: 0, Et: 1, Jt: 0.9 }), noPump(1)].map((v) => 2.4 * v), { thick: 0.13, g: 60, material: 'thread', tint: '#e0b04a' }),
    curve('mi-th', [[0, 2.4 * 0.1], [1, 2.4 * 0.1]], { straight: true, material: 'chalk', thick: 0.006 }),
    say('mi-r0', `grain ${fmt(I, 0)}, pump ${pumpOn ? `on, drain ${fmt(J, 1)}` : 'off'}:  x = ${fmt(x, 3)}`, 0),
    say('mi-r1', x < 0.1 ? 'below 0.1: primed, not firing' : 'above 0.1: the cell fires', 1),
    ...slate('mi-pf', l, T6, [[0, 'dx/dt = −Ax + (B − x)E − (x + C)J'], [1, 'E = I + T,  J = the drain'], [2, '0 = B E − C J − (A + E + J) x'], [2, 'x = (B(I + T) − CJ)/(A + I + T + J)'], [3, `I = 0:  (1 − J)/(2 + J) = ${V.PRIME.x[0]}, ${V.PRIME.x[1]}`], [4, `T = J = 0, I = 1:  1/2 = ${V.PRIME.driven}`], [5, 'balanced: primes, cannot fire']], { h: 0.12, pos: SL }),
  ];
}, (l) => [
  boardLab('x', 'gold: pump, drain 0.8, 0.9; grain. Chalk: 0.1', l, 1.0, 21.0),
  objLab('j', 'the jar: the cell\'s activity x', [ML.X + 0.35, TOP + 0.05, 0.75], l, 4.4, 21.0),
]);

/** The grain the attend scene shows at moment l: 0.05, then 0.25 and 4, then sweeping to the crossover. */
export function grainAt(l) {
  const b = beatOf(l, T6);
  if (b <= 1) return 0.05;
  if (b === 2) return l - T6[2] < 1.7 ? 0.25 : 4;
  if (b >= 4) return XO.EbV;
  return 1;
}
const attendSet = set('at', (l) => {
  const b = beatOf(l, T6); const I = grainAt(l); const x1 = withPump(I); const x0 = noPump(I);
  return [
    floor('at-floor'), ...mill('at-ml'), ...millNumbers('at-n', 4), ...stones('at-st', l, x1, cl(I, 0.05, 1), jarsOf(I)), ...pump('at-pm', l, 1),
    ...plotBoard('at'), baseLine('at-base'), ...curves('at'),
    gold('at-now', [bP(LX(Math.log10(I)), XY(x1), 1, 0.06)], { r: 0.045 }),
    ...(b >= 4 ? [curve('at-x0', [[0, XY(XO.x0 * 1)], [1, XY(XO.x0 * 1)]], { straight: true, material: 'chalk', thick: 0.006 })] : []),
    say('at-r0', `grain ${fmt(I, 3)}: pump ${fmt(x1, 3)}, none ${fmt(x0, 3)}`, 0),
    say('at-r1', x1 > x0 + 1e-9 ? `helped: ${fmt(100 * (x1 / x0 - 1), 0)} percent` : x1 < x0 - 1e-9 ? `slowed: ${fmt(100 * (x1 / x0 - 1), 0)} percent` : 'no change: the crossover', 1),
    ...slate('at-pf', l, T6, [[0, 'x₁ = (I + 0.2)/(2.8 + I)'], [0, 'x₀ = I/(1 + I)'], [1, `0.05:  ${AT.x0[0]} → ${AT.x1[0]}`], [2, `1:  ${AT.x0[2]} → ${AT.x1[2]};  4:  ${AT.x0[3]} → ${AT.x1[3]}`], [3, 'x₁ > x₀  ⇔  0.2 (1 + I) > 1.8 I'], [4, `⇔  x₀ < 0.2/1.8 = ${XO.x0}`], [5, `x₀ = I/(1 + I) = 1/9:  I = ${XO.Eb}`]], { h: 0.12, pos: SL }),
  ];
}, (l) => [
  boardLab('c', 'gold: with the pump; chalk: without; grain 0.01 to 10', l, 1.0, 21.0),
  objLab('j', 'left jar: with the pump; right jar: without', [ML.X + 0.5, TOP + 0.05, 0.75], l, 4.4, 21.0),
]);

const rivalSet = set('rv', (l) => {
  const b = beatOf(l, T5); const wetOnly = b <= 1; const I = wetOnly ? 0 : 0.05;
  const x = wetOnly ? F.excite(0) : b === 2 ? F.subtract(0.05, 0.05) : withPump(0.05);
  return [
    floor('rv-floor'), ...mill('rv-ml'), ...millNumbers('rv-n', 4), ...stones('rv-st', l, x, I, [{ v: x }]), ...pump('rv-pm', l, b === 2 ? 0 : 1),
    ...(b >= 4 ? [wiring('rv-wire')] : []),
    ...plotBoard('rv'), baseLine('rv-base'),
    bars('rv-b', [F.excite(0), F.subtract(0.05, 0.05), noPump(0.05), withPump(0.05)].map((v) => 2.4 * v + 0.004), { thick: 0.13, g: 60, material: 'thread', tint: '#e0b04a' }),
    say('rv-r0', wetOnly ? `no drain, no grain:  x = ${V.RIVAL.hall}` : b === 2 ? `subtracting: 0.05 − 0.05 = ${V.RIVAL.sub}` : `matching:  ${AT.x0[0]} → ${AT.x1[0]}`, 0),
    say('rv-r1', wetOnly ? 'a full response from nothing' : b >= 4 ? 'chalk: the real wiring runs both ways' : 'opposite signs, a faint expected input', 1),
    ...slate('rv-pf', l, T5, [[0, `J = 0, I = 0:  1/(1 + 1) = ${V.RIVAL.hall}`], [1, 'expectation alone fires: hallucination'], [2, `error = input − prediction = ${V.RIVAL.sub}`], [3, `matched:  ${AT.x0[0]} → ${AT.x1[0]}`], [4, 'attention: contrast gain (data)']], { h: 0.12, pos: SL }),
  ];
}, (l) => [
  boardLab('b', 'gold bars: wet only; subtracting; no pump; matching', l, 1.0, 17.0),
  objLab('w', 'chalk arcs: wiring between every pair of floors', [ML.X, TOP + 0.05, 0.75], l, 14.4, 17.0, 'gold'),
]);

// ---- the hold: attention's crossover ---------------------------------------------------------------------------------------------
export const START = Object.freeze({ lg: -1.5 });
export const DIALS = Object.freeze([Object.freeze({ id: 'lg', label: 'grain I, as a power of ten (−2 to 1)', min: -2, max: 1, step: 0.005 })]);
const snap = (v, d) => Math.min(d.max, Math.max(d.min, Math.round(v / d.step) * d.step));
/** The dialled grain (pure): both jars' levels and how far the grain is from the crossover. */
export const readings = (state) => { const lg = snap(state.lg ?? START.lg, DIALS[0]); const I = 10 ** lg; return { lg, I, x1: withPump(I), x0: noPump(I), off: Math.abs(I - XO.EbV) / XO.EbV }; };
export function judge(state) {
  const m = readings(state);
  if (m.off <= 0.02) return { won: true, say: `Grain ${fmt(m.I, 4)} against the crossover ${XO.Eb}: with the pump ${fmt(m.x1, 4)}, without ${fmt(m.x0, 4)}, the pump changes nothing.` };
  return { won: false, say: `Grain ${fmt(m.I, 4)}: the pump ${m.x1 > m.x0 ? 'helps' : 'slows'} the mill (${fmt(m.x0, 3)} → ${fmt(m.x1, 3)}); ${m.x1 > m.x0 ? 'add grain' : 'take grain away'}.` };
}
export const readout = (state) => { const m = readings(state); return `grain ${fmt(m.I, 4)}: with the pump ${fmt(m.x1, 3)}, without ${fmt(m.x0, 3)}.`; };
export function createHold(host, opts) { return createDialHold(host, { ...opts, hold: { ...opts.hold, judge, readout } }); }
export function holdLayout(state) {
  const m = readings(state);
  return [
    floor('cv-floor'), ...mill('cv-ml'), ...millNumbers('cv-n', 4), ...stones('cv-st', 0, m.x1, cl(m.I, 0.05, 1), jarsOf(m.I)), ...pump('cv-pm', 0, 1),
    ...plotBoard('cv'), baseLine('cv-base'), ...curves('cv'),
    gold('cv-now', [bP(LX(m.lg), XY(m.x1), 1, 0.06)], { r: 0.045 }),
    txt('cv-l', `with ${fmt(m.x1, 3)}, without ${fmt(m.x0, 3)}`, [PB.x0 + PB.w / 2, PB.base - 0.18, 0.0], { h: 0.12, ink: 'gold', align: 'center' }),
  ];
}
const crossoverSet = set('cv', () => holdLayout(START));
export const HOLD = Object.freeze({
  id: 'crossover', start: START, dials: DIALS, title: 'Attention\'s crossover', createHold,
  goal: 'Turn the grain until the pump neither helps nor slows the mill: within 2 percent of the crossover.',
  judge, readout, layout: (state) => holdLayout(state),
  camera: Object.freeze({ pos: [-0.6, 1.5, 8.2], look: [-1.9, -0.75, 0], span: 7.8, phone: Object.freeze({ look: [ML.X + 0.3, -0.85, 0.1], span: 3.6 }) }),
});

export const INDEX = indexOf(PLAY);
export const ANCHORS = G('The mill', An('millstone', 'turns faster as more grain and water reach it, never past its fastest'), An('chute', 'carries grain in from outside, one way only'));
export const CREDIT = Object.freeze({
  text: 'The laminar cortex and the modulatory on-centre in our own words: the six layers, the layer 4 shunting equilibrium term by term, priming without firing, attention\'s help and harm and its crossover derived, and the rival schemes, worked from our own synthesis; S. Grossberg (2021), A canonical laminar neocortical circuit whose bottom-up, horizontal and top-down pathways control attention, learning and prediction, Frontiers in Systems Neuroscience (open), for LGN input reaching both layer 4 and layer 6, the 6-to-4 on-centre balanced by an off-surround of roughly similar size, expectation alone priming but not firing, and grouping and attention sharing the 6-to-4 path; J. Reynolds and D. Heeger (2009), The normalization model of attention, Neuron (open on PubMed Central), for attention acting as contrast gain, largest for faint stimuli, and suppressing responses to non-preferred stimuli; Wikipedia (CC BY-SA 4.0), Neocortex, Cerebral cortex (layers), Predictive coding; how the shown thing is built: Wikipedia (CC BY-SA 4.0), Watermill (a runner stone turning over a bed stone, fed from a hopper; a sluice regulating the water)',
  href: 'https://www.frontiersin.org/journals/systems-neuroscience/articles/10.3389/fnsys.2021.650263/full',
  note: 'No text or figure of Conscious Mind, Resonant Brain is reproduced. Every number on screen is computed by the cmrb core laminar.js and the station\'s rf23-film.js from the mill the scene draws. Measured, not ours: the layer anatomy and the thickness of cortex. Ours: A = B = C = 1, the pump\'s T = 1 and drain J = 0.8 (or 0.9), the firing threshold 0.1, the layers\' shares sketched on the board. The mill is an analogy, not anatomy: real layers wire up and down between all floors, drawn in chalk at the end, and no approved three-dimensional model of cortex exists to open.',
});
export const CAST = Object.freeze([
  part('the laminar circuit', 'tower', 'stone', 'mill',
    'six stone floors are the six layers; the flour jar on the fourth floor stands at the layer 4 cell\'s equilibrium x, 0.071 with the pump alone and 0.500 with grain alone', 'a six-floor stone mill in section, its floors numbered as layers',
    'rf23d1.mill', 'Cortical floors are wired up and down between every pair of layers, which a one-way mill cannot show; chalk arcs are drawn on its back wall.'),
  part('priming feedback', 'pump', 'iron', 'mill',
    'the pump on floor 6 wets the stones and opens a drain of nearly the same size, so alone it leaves the jar below 0.1, the line of firing', 'an iron hand pump with a pipe up to the stones and a drain out through the wall',
    'rf23d1.prime', 'A pump pushes water whether or not grain is there; the on-centre only multiplies what the cell already has, so the pump\'s balance is our drawing of a balance of conductances.'),
  part('attention\'s crossover', 'millstone', 'stone', 'attend',
    'two jars on floor 4, the mill with the pump and the same grain without it: for grain 0.05 the pumped jar is higher, 0.088 against 0.048; for 4 lower, 0.618 against 0.800', 'a runner stone turning on its bed stone, two flour jars',
    'rf23d1.attend', 'A real millstone turns faster for more water; here the drain\'s conductance slows it, a step the analogy must be told.'),
  part('the rival schemes', 'chute', 'wood', 'rival',
    'with the drain shut the mill turns at 0.500 with an empty chute: a full response from nothing; a subtracting stage leaves the jar empty for an expected 0.05', 'the grain chute through the wall, empty or with a faint stream',
    'rf23d1.rival', 'Neither rival is a mill; the chute only carries the input, and the comparison is between equations, drawn on one machine.'),
]);

export const SETS = Object.freeze(gl({ floors: floorsSet, mill: millSet, attend: attendSet, rival: rivalSet, crossover: crossoverSet }, PLAY, OBJ, PAT));
export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, hold: HOLD, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });
void floorY; void txt;
