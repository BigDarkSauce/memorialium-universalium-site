/**
 * Film c18, deep dive 4: "Synchronisation, READ and lifelong learning" (plan: coverage/s5.json c18d4, clusters ch13.I, R, S).
 * It branches from the scene "village-bell".
 *   synchronization-persistence  ropes from a face and a turkey to two bells: why feedforward learning tangles (ch13.I)
 *   read-circuit                 a water mill whose outflow returns upstream: READ, its sleight of hand, hysteresis (ch13.R)
 *   lifelong-affective           two clay tablets that keep only the net: no saturation, active forgetting (ch13.S)
 * Every number is computed by js/core/cmrb (cogem, c18-feeling); the blocking loop and hysteresis are our toys and say so.
 */
import { makeDive, indexOf, part } from '../../../dive-kit.js';
import { G, A } from '../palettes/kit.js';
import { ownSet as set, lab, win, floor, FLOOR_Y, slateUp as slate, plaque, bellIn as bell, hanger, cistern, wheel, rod, boardBehind, cam, shots, clamp, clamp01, flame, trail, FT, phonedPlay } from './c18-kit.js';
/** A clay tablet (c18-kit tablet) standing on an easel. */
const tablet = (p, pos, lines, o = {}) => slate(p, pos, lines.map((t) => (typeof t === 'string' ? { text: t } : t)), { h: 0.2, ...o });
import * as V from './c18-values.js';
import { PROOFS as ALL } from './c18-rigor.js';
// tubes paths meant to curve (the renderer runs a smooth curve through them): why each is smooth
const SMOOTH_WIRE = 'a bent wire arches over';
const SMOOTH_PIPE = 'a bent pipe curves round';
const SMOOTH_DENDRITE = 'a dendrite curves between the tallies';

const { f3 } = V;

/** What a phone shows, caption by caption (c17-kit phonePlan): 'o' the objects (O), 's' the slate (S), or a named frame; each [look, span]
 *  in world units, the slate letters at least 9 px high at 390 px (height x 390 / span). */
const PHONE = {
  'synchronization-persistence': { O: [[0, 0.3, 0], 8.6], S: [[0.28, 2.75, -0.6], 8.2], plan: ['o', 'L', 'R', 'o', 's', 's', 'o'], L: [[-3.2, 0.3, 0], 3.6], R: [[3.2, 0.8, 0], 3.8] },
  'read-circuit': { O: [[0.4, -0.6, 0], 8.0], S: [[0, 2.3, -1.0], 6.8], plan: ['o', 'o', 's', 's', 's', 'o', 'o'] },
  'lifelong-affective': { O: [[0, -0.3, 0], 8.0], S: [[0, 2.0, -0.6], 7.8], plan: ['o', 's', 'o', 's', 's', 'o', 'o'] },
};
export const PLAY = phonedPlay(PHONE, {
  id: 'c18d4',
  title: 'Synchronisation, READ and lifelong learning',
  scenes: [
    {
      id: 'synchronization-persistence', dur: 30, title: 'Ropes that should not tangle',
      beats: [
        { at: 0.4, say: 'Two universal problems: delays vary, and cues of many meanings arrive together.' },
        { at: 4.6, say: 'Synchronisation: learning must work across a range of cue-reward intervals.' },
        { at: 8.8, say: 'Persistence: learned meanings must survive cues of other meanings, met at once.' },
        { at: 13.0, say: 'Glancing between lover and turkey, a feedforward learner cross-conditions both.' },
        { at: 17.2, say: `Without feedback both cues sit at ${f3(V.BLOCK0.x1)}, above 0.25: each learns both acts.` },
        { at: 21.4, say: `With the loop, the attended face holds ${f3(V.BLOCK.x1)}; the turkey falls to ${f3(V.BLOCK.x2)}.` },
        { at: 25.6, say: 'Attention switches with the drive: each cue set learns with its own motive.' },
      ],
      camera: [cam(0, [0, 0.6, 10.2], [0, 0.2, 0], 10.5), cam(30, [0.2, 0.7, 10.4], [0.1, 0.2, 0], 10.5)],
      shots: shots(7),
      model: { text: V.BLOCK_MODEL, up: 0.86 },
    },
    {
      id: 'read-circuit', dur: 30, title: 'A mill whose water returns',
      beats: [
        { at: 0.4, say: 'READ: a recurrent associative dipole. Each late cell re-excites its early one.' },
        { at: 4.6, say: 'Cues write traces on the late cells, sampling only while their signal is on.' },
        { at: 8.8, say: 'The sleight of hand: a cue must enter before the gates, and sample after.' },
        { at: 13.0, say: 'Swap the two cues and each needs both places. Only a loop allows it.' },
        { at: 17.2, say: `A small distraction, 0.25: the stored state holds at ${f3(V.HYST_SMALL.final[0])}.` },
        { at: 21.4, say: `A large one, 2: it flips to ${f3(V.HYST_BIG.final[1])} on the other side, as stable.` },
        { at: 25.6, say: 'Hysteresis: a meal is not abandoned at every passing noise.' },
      ],
      camera: [cam(1.6, [0, 0.7, 10.8], [0, 0.3, 0], 11), cam(30, [0.2, 0.8, 11.0], [0.1, 0.3, 0], 11)],
      shots: shots(7),
      model: { text: V.HYST_MODEL, up: 0.86 },
    },
    {
      id: 'lifelong-affective', dur: 30, title: 'Two tablets that keep only the net',
      beats: [
        { at: 0.4, say: 'Shock a cue often: its fear trace climbs to the ceiling every synapse has.' },
        { at: 4.6, say: `Change the rules: relief climbs too. Both near ${f3(V.SAT.fear)}: nothing left to learn.` },
        { at: 8.8, say: 'Passive forgetting fails: we would spend our lives rehearsing shoelaces.' },
        { at: 13.0, say: 'READ learns the net: equal read-outs compete to zero, and teach zero.' },
        { at: 17.2, say: `Read 0.8 against 0.3: the net returns, ${f3(V.READ_NET.at(-1).on)} and ${f3(V.READ_NET.at(-1).off)}, stable for years.` },
        { at: 21.4, say: 'Read-out on the dendrites first; read-in after competition, by back-propagating spikes.' },
        { at: 25.6, say: 'Spines born in learning can last a lifetime: Yang, Pan, Gan 2009, mice.' },
      ],
      camera: [cam(1.6, [0, 0.6, 10.0], [0, 0.3, 0], 10), cam(30, [0.2, 0.7, 10.2], [0.1, 0.3, 0], 10)],
      shots: shots(7),
      model: { text: 'our toys: ceiling learning rate 0.3, ten trials each; READ rate 0.5', up: 0.86 },
    },
  ],
});

export const INDEX = indexOf(PLAY);
export const CREDIT = Object.freeze({
  text: 'After Stephen Grossberg, Conscious Mind, Resonant Brain (2021), Chapter 13 (in our words); on Wikipedia, hysteresis and dendritic spike (CC BY-SA 4.0)',
  href: 'https://en.wikipedia.org/wiki/Hysteresis',
  note: 'Our own words and drawings; no figure of the book is reproduced. The persistence picture uses our blocking loop (c18-feeling.js blockingEquilibrium), the hysteresis our recurrent opponent pair (c18-feeling.js hysteresis), the tablets READ\'s teaching law (cogem.js readTeach, readCycle). The book names rats for Yang, Pan and Gan 2009; the paper reports mice.',
});

export const ANCHORS = G('Ropes, bells and ledgers', A('rope', 'a line pulled only by the hand that holds it'), A('bell', 'one ring for affection, one for eating'), A('mill wheel', 'a wheel whose outflow returns upstream to its own cistern'), A('tablet of clay', 'a tally that keeps only the difference written back'));

export const CAST = Object.freeze([
  part('motivated attention prevents cross-conditioning', 'rope', 'thread', 'synchronization-persistence',
    'feedback that blocks the incompatible cue below the sampling threshold, so only the attended cue learns its act', 'ropes from a face and a turkey to two bells, only the held rope pulling',
    'c18d4.synchronization-persistence', 'Ropes tangle mechanically; cross-conditioning is weight change at synapses active together, and blocking is graded competition.'),
  part('feedforward learning tangles', 'bell', 'brass', 'synchronization-persistence',
    'with no incentive loop the cues share capacity equally and both sample every outcome', 'two bells each pulled by both ropes at once',
    'c18d4.cross-conditioning', 'Bells ring together without learning anything; the problem is lasting association, not simultaneous sound.'),
  part('the READ circuit', 'mill wheel', 'iron', 'read-circuit',
    'recurrent opponent channels: a stored state that small inputs cannot topple and large ones flip', 'a water mill whose wheels return their outflow upstream through a channel',
    'c18d4.read-circuit', 'Water is conserved and channels are physical; neural recurrence is signalling, and nothing is used up but transmitter.'),
  part('lifelong affective learning', 'tablet of clay', 'stone', 'lifelong-affective',
    'READ\'s teaching signals: the net of the two read-outs, written back unchanged', 'two clay tablets on which a messenger writes back only the difference of their tallies',
    'c18d4.lifelong-affective', 'Scribes understand what they read; the circuit only subtracts and normalises, and its tallies are synaptic weights.'),
]);
export const PROOFS = ALL;

// ---- synchronization-persistence ----------------------------------------------------------------------------------------
const FACE = [-3.4, 0.9, 0]; const TURKEY = [-3.4, -0.9, 0]; const BA = [2.6, 1.7, 0]; const BE = [2.6, -0.1, 0];
const rope = (id, a, b, w, o = {}) => ({ id, kind: 'tubes', material: 'thread', channel: 2, tint: '#d9c08a', paths: [[a, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - 0.3, 0.2], b]], thick: Math.max(0.006, 0.07 * w), g: 70, ...o });
const sync = set('sp', (l) => {
  const fb = l > 21.4; const ff = l > 13 && !fb;
  const xF = fb ? V.BLOCK.x1 : V.BLOCK0.x1; const xT = fb ? V.BLOCK.x2 : V.BLOCK0.x2;
  const glance = ff ? (Math.sin(3 * l) > 0 ? 1 : 0) : 1;
  return [
    floor('sp-floor'),
    ...boardBehind('sp-cb', { x: [-4.15, -2.75], y: [-1.5, 2.05], z: -0.6 }),
    { id: 'sp-face', kind: 'spheres', material: 'gold', channel: 3, radius: 0.12 + 0.5 * xF, points: [FACE], g: 40 },
    { id: 'sp-face-pin', kind: 'bar', material: 'iron', channel: 1, a: [FACE[0], FACE[1], -0.57], b: FACE, thick: 0.02, g: 10 },
    { id: 'sp-turkey', kind: 'spheres', material: 'brass', channel: 3, radius: 0.12 + 0.5 * xT, points: [TURKEY], g: 40 },
    { id: 'sp-turkey-pin', kind: 'bar', material: 'iron', channel: 1, a: [TURKEY[0], TURKEY[1], -0.57], b: TURKEY, thick: 0.02, g: 10 },
    ...bell('sp-ba', BA, { r: 0.36, swing: 0.2 * Math.sin(4 * l) * glance }),
    ...hanger('sp-ba-hg', [BA[0], BA[1] + 0.12, BA[2]], { side: 1.15 }),
    ...bell('sp-be', BE, { r: 0.36, swing: 0.2 * Math.sin(4 * l + 1) * (fb ? 0 : 1 - glance) }),
    ...hanger('sp-be-hg', [BE[0], BE[1] + 0.12, BE[2]], { side: 0.8 }),
    rope('sp-r1', [FACE[0] + 0.5, FACE[1], 0], [BA[0] - 0.3, BA[1] - 0.38, 0], xF / 0.64),
    rope('sp-r2', [TURKEY[0] + 0.5, TURKEY[1], 0], [BE[0] - 0.3, BE[1] - 0.38, 0], xT / 0.64, { from: 0 }),
    rope('sp-x1', [FACE[0] + 0.5, FACE[1], 0], [BE[0] - 0.3, BE[1] - 0.38, 0.1], fb ? 0 : xF / 0.64, { from: 3, to: 5 }),
    rope('sp-x2', [TURKEY[0] + 0.5, TURKEY[1], 0], [BA[0] - 0.3, BA[1] - 0.38, 0.1], fb ? 0 : xT / 0.64, { from: 3, to: 5 }),
    ...plaque('sp-pf', [FACE[0], FACE[1] + 0.85, -0.5], 'face', { h: 0.18 }),
    ...plaque('sp-pt', [TURKEY[0], TURKEY[1] + 0.75, -0.5], 'turkey', { h: 0.18 }),
    ...plaque('sp-pa', [BA[0] + 1.15, BA[1] - 0.5, 0.08], 'affection', { h: 0.16 }),
    ...plaque('sp-pe', [BE[0] + 0.8, BE[1] - 0.5, 0.08], 'eating', { h: 0.18 }),
    ...slate('sp-sl', [0, 2.75, -0.6], [
      { text: `no loop:   face ${f3(V.BLOCK0.x1)}  turkey ${f3(V.BLOCK0.x2)}`, from: 4 },
      { text: `with loop: face ${f3(V.BLOCK.x1)}  turkey ${f3(V.BLOCK.x2)} < 0.25`, from: 5 },
    ], { h: 0.19, from: 4 }),
  ];
}, (l, end) => [
  lab('syn', 'a rustle precedes the attack by a different time each night', [0, -1.6, 0.8], { tone: 'light', size: 'xs', alpha: win(l, 4.8, 5.4, 8.4, 8.8) }),
  lab('tang', 'feedforward: every rope pulls both bells', [0, -1.15, 0.8], { tone: 'ember', size: 'xs', alpha: win(l, 13.4, 14.0, 21.0, 21.4) }),
  lab('dl', 'deep learning without such feedback needs curated data, and forgets', [0, -1.6, 0.8], { tone: 'light', size: 'xs', alpha: win(l, 17.6, 18.2, 21.0, 21.4) }),
  lab('brk', 'ropes tangle mechanically; synapses change by correlated activity', [0, -1.6, 0.8], { tone: 'dim', size: 'xs', alpha: end(25.8) }),
]);

// ---- read-circuit: the mill and its return channel ----------------------------------------------------------------------
const runOf = (l) => (l < 21.4 ? V.HYST_SMALL : V.HYST_BIG);
const tOf = (l) => (l < 17.2 ? clamp(l * 0.6, 0, 8) : l < 21.4 ? clamp(7 + (l - 17.2) * 1.2, 7, 12) : clamp(7 + (l - 21.4) * 1.0, 7, 15));
const sampleRun = (run, key, t) => { const s = run[key]; const i = clamp(Math.round(t / run.dt), 0, s.length - 1); return s[i]; };
const read = set('rc', (l) => {
  const run = runOf(l); const t = tOf(l); const x1 = sampleRun(run, 'x1', t); const x2 = sampleRun(run, 'x2', t);
  const dist = t >= run.marks.on && t < run.marks.off ? 1 : 0;
  return [
    floor('rc-floor'),
    ...cistern('rc-c1', [-2.6, FLOOR_Y + 0.02, 0], 0.15 + 0.8 * x1, { w: 1.2, h: 1.4, d: 0.9 }),
    ...cistern('rc-c2', [2.6, FLOOR_Y + 0.02, 0], 0.15 + 0.8 * x2, { w: 1.2, h: 1.4, d: 0.9 }),
    wheel('rc-w1', [-1.2, -0.9, 0.1], -3 * l * x1, { radius: 0.45 }),
    wheel('rc-w2', [1.2, -0.9, 0.1], 3 * l * x2, { radius: 0.45 }),
    ...[-1.2, 1.2].flatMap((x, i) => rod(`rc-axle${i}`, [x, -0.9, -0.06])),
    { id: 'rc-ret1', kind: 'tubes', material: 'iron', channel: 1, paths: [[[-1.2, FT, -0.3], [-1.2, 0.6, -0.3], [-2.6, 0.6, -0.3], [-2.6, -0.4, -0.3]]], thick: 0.05, g: 60, straight: true, from: 0 },
    { id: 'rc-ret2', kind: 'tubes', material: 'iron', channel: 1, paths: [[[1.2, FT, -0.3], [1.2, 0.6, -0.3], [2.6, 0.6, -0.3], [2.6, -0.4, -0.3]]], thick: 0.05, g: 60, straight: true, from: 0 },
    { id: 'rc-cross', kind: 'tubes', smooth: SMOOTH_WIRE, material: 'brass', channel: 1, paths: [[[-0.78, -0.9, 0.25], [0, -0.6, 0.25], [0.78, -0.9, 0.25]]], thick: 0.035, g: 40 },
    { id: 'rc-dis', kind: 'tubes', smooth: SMOOTH_PIPE, material: 'brass', channel: 1, paths: [[[4.4, 1.2, 0.2], [3.4, 1.2, 0.2], [3.0, 0.0, 0.2]]], thick: 0.03 + (l > 21.4 ? 0.07 : 0.02), g: 40, alpha: dist ? 1 : 0.15 },
    ...rod('rc-dis', [4.4, 1.2 - 0.03 - (l > 21.4 ? 0.07 : 0.02), 0.2]),
    ...slate('rc-sl', [0, 2.3, -1.0], [
      { text: 'CS₁ before the gates (its offset leaves a rebound)', from: 2 },
      { text: 'CS₂ after the gates (it samples the rebound)', from: 2 },
      { text: 'swap the cues: each needs both → recurrence', from: 3 },
    ], { h: 0.19, from: 2, to: 4 }),
    ...slate('rc-s2', [0, 2.3, -1.0], [
      { text: `stored: ${f3(run.stored[0])} vs ${f3(run.stored[1])}` },
      { text: `distraction 0.25 → ${f3(V.HYST_SMALL.final[0])} vs ${f3(V.HYST_SMALL.final[1])}` },
      { text: `distraction 2 → ${f3(V.HYST_BIG.final[0])} vs ${f3(V.HYST_BIG.final[1])}`, from: 5 },
    ], { h: 0.19, from: 4 }),
  ];
}, (l, end) => {
  const run = runOf(l); const t = tOf(l);
  return [
    lab('on', `ON ${f3(sampleRun(run, 'x1', t))}`, [-2.6, 0.95, 0.5], { tone: 'gold', size: 'sm', alpha: end(1.0) }),
    lab('off', `OFF ${f3(sampleRun(run, 'x2', t))}`, [2.6, 0.95, 0.5], { tone: 'light', size: 'sm', alpha: end(1.4) }),
    lab('ret', 'outflow returns upstream: x₇ → x₁, x₈ → x₂', [0, 0.35, 0.4], { tone: 'light', size: 'xs', alpha: win(l, 1.0, 1.6, 8.4, 8.8) }),
    lab('tr', 'traces w on the late cells, sampled while S is on', [0, -0.15, 0.4], { tone: 'light', size: 'xs', alpha: win(l, 4.8, 5.4, 8.4, 8.8) }),
    lab('top', 'toppled by: an arousal burst, a mismatch reset, a stronger cue-drive pair', [0, -1.6, 1.0], { tone: 'light', size: 'xs', alpha: win(l, 25.8, 26.4, 29.4, 30) }),
    lab('brk', 'water is conserved; recurrence is signalling that spends only transmitter', [0, -1.6, 1.0], { tone: 'dim', size: 'xs', alpha: win(l, 13.4, 14.0, 16.8, 17.2) }),
  ];
});

// ---- lifelong-affective: the tablets --------------------------------------------------------------------------------------
const lifelong = set('ll', (l) => {
  const k = clamp(Math.floor((l - 17.2) / 0.6), 0, 6); const r = V.READ_NET[k];
  const raw = l < 13; const fear = raw ? (l < 4.6 ? V.SAT.fear * clamp01(l / 3) : V.SAT.fear) : r.on; const relief = raw ? (l < 4.6 ? 0 : V.SAT.relief * clamp01((l - 4.6) / 3)) : r.off;
  const spike = win(l, 21.6, 22.0) * ((l * 0.8) % 1);
  return [
    floor('ll-floor'),
    ...tablet('ll-tf', [-2.6, 0.2, -0.2], [`fear tally`, `${f3(fear)}`], { h: 0.26 }),
    ...tablet('ll-tr', [2.6, 0.2, -0.2], [`relief tally`, `${f3(relief)}`], { h: 0.26 }),
    { id: 'll-cf', kind: 'slab', material: 'gold', channel: 1, pos: [-2.6, FT + 0.45 * fear, 0.3], size: [0.5, Math.max(0.04, 0.9 * fear), 0.3], g: 40 },
    { id: 'll-cr', kind: 'slab', material: 'gold', channel: 1, pos: [2.6, FT + 0.45 * relief, 0.3], size: [0.5, Math.max(0.04, 0.9 * relief), 0.3], g: 40 },
    { id: 'll-ceil', kind: 'bar', material: 'rust', channel: 1, a: [-3.4, -0.8, 0.3], b: [3.4, -0.8, 0.3], thick: 0.012, g: 40, to: 3, float: 'the ceiling every synapse has, drawn as a line across both tallies' },
    { id: 'll-dend', kind: 'tubes', smooth: SMOOTH_DENDRITE, material: 'thread', channel: 2, tint: '#d9c08a', paths: [[[-1.6, -1.2, 0.2], [0, -0.2, 0.2], [1.6, -1.2, 0.2]]], thick: 0.03, g: 60, from: 3, float: 'a dendrite drawn between the tallies, where the read-in spike runs' },
    ...(spike > 0.02 ? [{ id: 'll-sp', ...trail('light', [[0, -0.2, 0.25], [0, 1.2 * spike - 0.2, 0.25]], { g: 80 }) }] : []),
    ...slate('ll-sl', [0, 2.35, -0.6], [
      { text: `raw: ${f3(V.SAT.fear)} and ${f3(V.SAT.relief)}, room ${f3(V.SAT.room)}`, from: 1, to: 3 },
      { text: `READ: equal 0.6, 0.6 → teach ${f3(V.READ_EQ.on)}, ${f3(V.READ_EQ.off)}`, from: 3 },
      { text: 'difference kept: 0.8 − 0.3 = 0.5, every trial', from: 4 },
    ], { h: 0.19, from: 1 }),
  ];
}, (l, end) => [
  lab('ceil', 'every synapse has a ceiling', [3.0, -0.6, 0.6], { tone: 'ember', size: 'xs', alpha: win(l, 1.0, 1.6, 12.6, 13.0) }),
  lab('bp', 'back-propagating spike: read-in after competition', [0, 0.45, 0.5], { tone: 'gold', size: 'xs', alpha: win(l, 21.6, 22.2, 25.4, 25.8) }),
  lab('ms', 'Markram 1995, 1997; Magee and Johnston 1997', [0, -1.6, 1.0], { tone: 'light', size: 'xs', alpha: win(l, 21.8, 22.4, 25.4, 25.8) }),
  lab('brk', 'scribes understand; READ only subtracts and normalises', [0, -1.6, 1.0], { tone: 'dim', size: 'xs', alpha: end(25.8) }),
  lab('mice', 'the book says rats; the 2009 paper reports mice', [0, 0.45, 0.5], { tone: 'light', size: 'xs', alpha: end(26.0) }),
]);

export function makeEpisode({ glyph, n } = {}) {
  return makeDive({ play: PLAY, sets: { 'synchronization-persistence': sync, 'read-circuit': read, 'lifelong-affective': lifelong }, credit: CREDIT, index: INDEX, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });
}
export { flame };
