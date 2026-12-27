/**
 * Deep dive rf20d2 of the CMRB foundations (book cmrbf), "Modulators" (plan section 4, rf20 dive 2; coverage/s5.json ch20.E.3),
 * branching from rf20's scene `flood`. A slow hand on a globe valve sets the common arousal of the twin stores: the brain's
 * modulators and how they act, external (sources); the same rise of arousal strengthens the ON response below the weirs' crest and
 * weakens it above, and a faster refill shrinks every rebound (knobs); which modulator moves which knob is open, and the
 * book's clinical reading is its hypothesis (open). Every dipole value is computed by dipole.js and rf20-film.js; the narration is ours.
 */
import { makeDive, indexOf, part } from '../../../dive-kit.js';
import { set, lab, win, floor, TOP, range, plotBoard, curve, bars, baseLine, PB, bP, twins } from './rf20-kit.js';
import { slate } from './rf07-sets.js';
import { keyed as kd } from './rf06-play.js';
import { fr } from './rf01-play.js';
import { T5, T6, gateLabelsBy as gl } from './rf20-play.js';
import { beatOf } from './rf14-sets.js';
import { say, gold } from './rf20-sets.js';
import * as V from './rf20-values.js';

export { PROOFS } from './rf20-rigor.js';
const D = V.D; const fmt = V.fmt; const P = V.P;
const f4 = (x) => fmt(x, 4);

// ---- the values -------------------------------------------------------------------------------------------------------------------
const UP = { J: 1, G: 1, ...P };
const onAt = (I) => D.invertedU(UP, I);
const AS = [0.5, 1, 2];
const BYA = AS.map((A) => D.steady({ I: 1, J: 2, A, B: 1 }));
export const D2V = Object.freeze({
  low: [0.5, 0.75].map((I) => f4(onAt(I))), high: [2, 2.25].map((I) => f4(onAt(I))),
  on: BYA.map((d) => f4(d.on)), reb: BYA.map((d) => f4(d.rebound)), ratio: BYA.map((d) => fmt(d.ratio, 1).replace(/\.0$/, '')),
}); // 0.3333 → 0.4286 | 0.1667 → 0.1368 | ON 0.0952 0.25 0.5333 | rebound 0.1905 0.25 0.2667 | ratio 2.0 1.0 0.5

// ---- a globe valve on the common pipe: a brass body, a stem and an iron handwheel turned by the arousal ---------------------------------
const VX = -3.9; const VZ = 1.15;
function valve(id, turn) {
  const y0 = TOP; const hy = TOP + 0.42; const P2 = (a, r) => [VX + r * Math.cos(a), hy, VZ + r * Math.sin(a)];
  return [
    { id: `${id}-pipe`, kind: 'bar', material: 'brass', channel: 1, a: [VX - 0.5, y0 + 0.08, VZ], b: [VX + 0.5, y0 + 0.08, VZ], thick: 0.05, g: 20 },
    { id: `${id}-body`, kind: 'lathe', material: 'brass', channel: 1, pos: [VX, y0, VZ], profile: [[0, 0], [0.09, 0], [0.11, 0.06], [0.11, 0.12], [0.07, 0.2], [0.04, 0.24], [0, 0.24]], g: 24 },
    { id: `${id}-stem`, kind: 'bar', material: 'iron', channel: 1, a: [VX, y0 + 0.24, VZ], b: [VX, hy, VZ], thick: 0.022, g: 8 },
    { id: `${id}-wheel`, kind: 'ring', material: 'iron', channel: 1, pos: [VX, hy, VZ], rot: [Math.PI / 2, 0, 0], radius: 0.15, thick: 0.018, g: 20 },
    ...range(4).map((k) => ({ id: `${id}-spoke${k}`, kind: 'bar', material: 'iron', channel: 1, a: [VX, hy, VZ], b: P2(turn + (k * Math.PI) / 2, 0.14), thick: 0.014, g: 6 })),
  ];
}

const at3 = (t, pos, look, span = 11.5) => ({ at: t, pos, look, span });
const TWIN = fr([-3.9, -0.5, 0.45], 4.3); const BOARD = fr([-0.6, -0.40, -0.1], 3.0);
export const OBJ = Object.freeze({ sources: { o: TWIN }, knobs: { o: TWIN, p: BOARD }, open: { o: TWIN, p: BOARD } });
export const PAT = Object.freeze({ sources: 'ososs', knobs: 'oppspp', open: 'osspo' });
const keyed = (play) => kd(play, OBJ, PAT);
const first = { dur: 3.0, stagger: 0.6, lift: 0.8 };
const stepS = (t) => ({ at: t, dur: 1.0, stagger: 0.2 });
const shotsOf = (beats) => beats.map((b, i) => (i ? stepS(b.at) : { at: b.at, ...first }));
const level = (dur) => [at3(0, [0.0, 2.6, 9.9], [0.1, -0.75, 0]), at3(dur, [0.3, 2.7, 9.6], [0.2, -0.75, 0])];
const sc = (o) => { const T = o.beats.length === 6 ? T6 : T5; const beats = o.beats.map((b, i) => ({ ...b, at: T[i] })); const dur = o.beats.length === 6 ? 21 : 17.6; return { ...o, beats, dur, shots: shotsOf(beats), camera: level(dur) }; };
const B = (s, concept) => (concept ? { at: 0, say: s, concept } : { at: 0, say: s });
const DV = D2V;

export const PLAY = Object.freeze(keyed({
  id: 'rf20d2',
  title: 'Modulators',
  scenes: [
    sc({ id: 'sources', title: 'A slow hand on the valve', model: 'standard physiology; the valve is a picture', beats: [
      B('Dopamine, acetylcholine, noradrenaline, serotonin: the modulators.', 'neuromodulator'),
      B('Each comes from a small group of cells whose fibres spread widely.'),
      B('They act mostly through second messengers, over hundreds of milliseconds to minutes.'),
      B('They change gain, excitability and plasticity more than they carry a message.'),
      B('Many modulators act on one circuit, and one acts on many cells.'),
    ] }),
    sc({ id: 'knobs', title: 'One knob, two answers', model: 'our example: Γ = 1, J = 1, A = B = 1', beats: [
      B('In the dipole the arousal I says nothing about which channel wins.'),
      B(`Below the crest, I from 0.5 to 0.75 lifts ON from ${DV.low[0]} to ${DV.low[1]}.`),
      B(`Above it, I from 2 to 2.25 lowers ON from ${DV.high[0]} to ${DV.high[1]}.`),
      B('Same turn of the valve, opposite effects: the state decides.'),
      B(`Refill A = 0.5, 1, 2: rebound/ON falls ${DV.ratio.join(', ')}.`),
      B(`ON grows (${DV.on.join(', ')}) as the rebound's share shrinks: a second knob.`),
    ] }),
    sc({ id: 'open', title: 'Which hand turns which valve', model: 'open questions, not results', beats: [
      B('Which modulator sets I, which the refill A, which the crest Γ? Open.'),
      B('How fast each acts in the circuits concerned: open.'),
      B('The book reads under- and overarousal as moods; a hypothesis.'),
      B('Where the brain keeps these systems: rf26.'),
      B('Here, only this: a slow common input can set every response.'),
    ] }),
  ],
}));

// ---- the sets -----------------------------------------------------------------------------------------------------------------------------
const f = D.threshold(1);
const dipoleAt = (I, J, A = 1, crest = 1) => { const ff = crest ? f : (w) => w; const d = D.steady({ I, J, f: ff, A, B: 1 }); return { y1: d.y1, y2: d.y2, w1: I + J, w2: I, T1: d.T1, T2: d.T2, net: d.on, d }; };
const sourcesSet = set('so', (l) => {
  const I = 1 + 0.6 * Math.sin(0.25 * l); const s = dipoleAt(I, 1);
  return [
    floor('so-floor'), ...twins('so', { ...s, turn: 1.1 * l * s.net }, l, { crest: 1 }), ...valve('so-v', 2.4 * I),
    say('so-r0', `arousal I = ${fmt(I, 2)}, turned slowly`, 0),
    say('so-r1', `ON ${fmt(s.net, 4)}`, 1),
    ...slate('so-pf', l, T5, [[0, 'dopamine, acetylcholine,'], [0, 'noradrenaline, serotonin'], [1, 'few cells, wide spread'], [2, 'mostly second messengers: 0.1 s–min'], [3, 'gain, excitability, plasticity'], [4, 'many on one; one on many']], { h: 0.15 }),
  ];
}, (l) => [
  lab('valve', 'a globe valve: a handwheel lifts a plug off its seat', [-3.9, TOP + 0.95, 1.3], { tone: 'light', size: 'xs', alpha: win(l, 1.0, 1.6, 6.8, 7.1) }),
  lab('break', 'in the brain arousal is a modulator, not more of the same water', [-3.9, TOP + 2.25, 0.8], { tone: 'gold', size: 'xs', alpha: win(l, 11.0, 11.6, 13.6, 13.9) }),
]);

const UX = (I) => I / 4; const UY = (v) => 2.4 * v;
const knobI = (l) => { const b = beatOf(l, T6); if (b === 1) return l < T6[1] + 1.5 ? 0.5 : 0.75; if (b === 2) return l < T6[2] + 1.5 ? 2 : 2.25; if (b === 3) return [0.5, 0.75, 2, 2.25][Math.floor((l - T6[3]) / 0.85) % 4]; return 1; };
/** The same bars moved dx along the board, so two rows stand side by side on one scale and neither hides the other. */
const beside = (b, dx) => ({ ...b, paths: b.paths.map((q) => q.map(([x, y, z]) => [x + dx, y, z])) });
const knobsSet = set('kn', (l) => {
  const b = beatOf(l, T6); const second = b >= 4; const k = second ? Math.min(2, Math.floor((l - T6[4]) / 1.1)) : 0;
  const A = second ? AS[k] : 1; const I = knobI(l); const J = second ? 2 : 1; const s = dipoleAt(I, J, A, second ? 0 : 1);
  return [
    floor('kn-floor'), ...twins('kn', { ...s, turn: 1.1 * l * s.net }, l, second ? { refill: A / 2 } : { crest: 1 }), ...valve('kn-v', 2.4 * I),
    ...plotBoard('kn'), baseLine('kn-base'),
    ...(second ? [beside(bars('kn-r', BYA.map((d) => 0.6 * d.ratio), { thick: 0.08, g: 60, material: 'thread', tint: '#e0b04a' }), -0.11), beside(bars('kn-on', BYA.map((d) => 0.6 * d.on), { thick: 0.08, g: 40, material: 'chalk' }), 0.11)]
      : [curve('kn-U', range(81).map((i) => { const x = (4 * i) / 80; return [UX(x), UY(onAt(x))]; }), { material: 'thread', tint: '#e0b04a', thick: 0.012 }),
        curve('kn-G', [[UX(1), 0], [UX(1), 1.45]], { straight: true, material: 'brass', thick: 0.005 }), gold('kn-now', [bP(UX(I), UY(onAt(I)), 1, 0.05)], { r: 0.045 })]),
    say('kn-r0', second ? `A = ${fmt(A, 1)}:  ON ${fmt(s.d.on, 4)},  rebound ${fmt(s.d.rebound, 4)}` : `I = ${fmt(I, 2)}:  ON ${fmt(s.net, 4)}`, 0),
    say('kn-r1', second ? 'I = 1, J = 2;  no weirs: f(w) = w' : I < 1 ? 'below the crest: more arousal helps' : 'above the crest: more arousal hurts', 1),
    ...slate('kn-pf', l, T6, [[0, 'I: tonic, the same to both'], [1, `0.5 → 0.75:  ${DV.low.join(' → ')}`], [2, `2 → 2.25:  ${DV.high.join(' → ')}`], [3, 'dON/dI > 0 below Γ, < 0 above'], [4, 'rebound/ON = f(I)/A'], [5, `ON ${DV.on.join(', ')}`]], { h: 0.15 }),
  ];
}, (l) => [
  lab('U', 'gold: ON against I; brass: the crest Γ = 1', [PB.x0 + 1.0, TOP + 0.03, 0.45], { tone: 'light', size: 'xs', alpha: win(l, 4.4, 5.0, 13.6, 13.9) }),
  lab('bars', 'gold: rebound/ON for A = 0.5, 1, 2; chalk: ON', [PB.x0 + 1.0, TOP + 0.03, 0.45], { tone: 'light', size: 'xs', alpha: win(l, 15.0, 15.6, 20.4, 20.7) }),
]);

const openSet = set('op', (l) => {
  const b = beatOf(l, T5); const I = 1 + 0.5 * Math.sin(0.3 * l); const s = dipoleAt(I, 1);
  return [
    floor('op-floor'), ...twins('op', { ...s, turn: 1.1 * l * s.net }, l, { crest: 1 }), ...valve('op-v', 2.4 * I),
    ...plotBoard('op'), baseLine('op-base'),
    curve('op-U', range(81).map((i) => { const x = (4 * i) / 80; return [UX(x), UY(onAt(x))]; }), { material: 'thread', tint: '#e0b04a', thick: 0.012 }),
    gold('op-now', [bP(UX(I), UY(onAt(I)), 1, 0.05)], { r: 0.045 }),
    say('op-r0', b >= 2 ? 'left under-, right overaroused' : 'three knobs: I, A, Γ', 0),
    say('op-r1', 'drug to knob: not measured', 1),
    ...slate('op-pf', l, T5, [[0, 'modulator → I, A or Γ?  open'], [1, 'time course in each circuit: open'], [2, 'moods: the book\'s hypothesis'], [3, 'brain systems: the station rf26'], [4, 'computed: a slow knob sets all']].map(([k, s2]) => [k, s2.replace('the station rf26', 'in a later station')]), { h: 0.15 }),
  ];
}, (l) => [lab('U', 'gold: ON against I, the curve the knob moves along', [PB.x0 + 1.0, TOP + 0.03, 0.45], { tone: 'light', size: 'xs', alpha: win(l, 4.4, 5.0, 10.2, 10.5) })]);

export const INDEX = indexOf(PLAY);
export const CREDIT = Object.freeze({
  text: 'Standard physiology and mathematics in our own words: the modulators, where they come from and how slowly they act, and arousal as a modulator in the dipole, worked from our own synthesis; E. Marder, Neuromodulation of neuronal circuits: back to the future (Neuron 2012, open on PubMed Central), for modulators changing excitability, synaptic strength and gain rather than carrying signals, many modulators on one circuit and one on many cells, and actions that depend on the circuit\'s state; S. Grossberg, Neural models of normal and abnormal behavior (1999, open from Boston University), for the under- and overaroused dipole and the book\'s clinical reading of it; Wikipedia (CC BY-SA 4.0), Neuromodulation, for the four systems, their source nuclei, wide spread and second-messenger time course; how the shown thing is built: Wikipedia (CC BY-SA 4.0), Gate valve (a gate valve is for shutting, not throttling, so the common pipe carries a globe valve) and Tap (valve) (a handwheel turns a spindle that lifts a plug off its seat)',
  href: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC3482119/',
  note: 'No text or figure of Conscious Mind, Resonant Brain is reproduced. Every dipole value is computed by dipole.js (steady states with the threshold signal [w − Γ]⁺ or f(w) = w). Ours: Γ = 1, J = 1 and J = 2, the refill rates 0.5, 1 and 2. Which modulator corresponds to which parameter, and the clinical reading, are open or hypotheses, said so on screen.',
});
export const CAST = Object.freeze([
  part('a modulator', 'valve', 'brass', 'sources',
    'a slow hand turns the globe valve on the common pipe; both sluice plates rise and fall together, and the ON response moves without either channel being told which should win', 'a brass globe valve with an iron handwheel',
    'rf20d2.modulators', 'A valve adds more of the same water; a modulator changes gains through receptors and second messengers.'),
  part('state dependence', 'weir', 'stone', 'knobs',
    'the same quarter turn lifts ON from 0.3333 to 0.4286 while the OFF plate is below the crest, and lowers it from 0.1667 to 0.1368 once both clear it', 'stone weir crests in the sluice frames',
    'rf20d2.modulators', 'A real weir\'s flow grows as the head to the power 3/2, so the size of each change would differ; the sign of the effect is the model\'s.'),
  part('the refill knob', 'spring', 'water', 'knobs',
    'a faster spring (A from 0.5 to 2) keeps both stores fuller, so the rebound\'s share of the ON response falls from 2 to 0.5', 'the springs\' basins and spouts',
    'rf20d2.modulators', 'Turning a real spring up is not a choice anyone makes; in a terminal the refill rate is set by synthesis and recycling of vesicles.'),
  part('open questions', 'dial', 'brass', 'open',
    'the needle on the axle\'s dial follows the U as the hand turns: the computed curve is known, which drug turns which knob is not', 'the needle and its slate dial',
    'rf20d2.modulators', 'A dial reads one number; the brain\'s arousal is several systems at once, and which reads where is open.'),
]);

export const SETS = Object.freeze(gl({ sources: sourcesSet, knobs: knobsSet, open: openSet }, PLAY, OBJ, PAT));
export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });
