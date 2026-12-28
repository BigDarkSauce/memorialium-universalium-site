/**
 * Film c18, deep dive 1: "The thought experiment: outstars, drives and avalanches" (plan: coverage/s5.json c18d1, clusters
 * ch13.J, K, L). It branches from the scene "village-bell".
 *   gedanken-experiment-1   a camera whose shutter is the sampling signal: the outstar law (ch13.J.1)
 *   gedanken-experiment-2   a herald's bell before the actors: why sampling must be timed by the US (ch13.J.2)
 *   gedanken-experiment-3   one bell heard by every camera: nonspecific arousal (ch13.J.3)
 *   gedanken-experimentx-1  the cue learns to ring the bell itself: drive representations (ch13.K.1)
 *   gedanken-experimentx-2  five doors, five circuits (a)-(e): which can recall (ch13.K.2, Fig 13.18 as we read it)
 *   gedanken-experimentx-3  polyvalent drives, satiety and conditionable incentive (ch13.K.3)
 *   avalanches-smallest     a fuse along stamp presses: one cell for any act; arousal as GO, STOP and speed (ch13.L.1-L.3)
 * The outstar law is the book's (Fig 5.14); the circuits of Fig 13.18 carry no printed equations, so the logic shown is our
 * reading (cogem.js gedanken), and the sampling stream, the avalanche links and the veto are our toys, labelled so.
 */
import { makeDive, indexOf, part } from '../../../dive-kit.js';
import { G, A } from '../palettes/kit.js';
import { ownSet as set, lab, win, floor, FLOOR_Y, slateUp as slate, cameraOn as camera, bellHung as bell, press, plaque, plaqueOn, cistern, cam, shots, clamp, clamp01, flame, txt, rod, FT, phonedPlay } from './c18-kit.js';
import { outstar, STREAM } from '../../../../core/cmrb/cogem.js';
import * as V from './c18-values.js';
import { PROOFS as ALL } from './c18-rigor.js';

const { f3 } = V;
const pat = (z) => z.map(f3).join(', ');

/** What a phone shows, caption by caption (c17-kit phonePlan): 'o' the objects (O), 's' the slate (S), or a named frame; each [look, span]
 *  in world units, the slate letters at least 9 px high at 390 px (height x 390 / span). */
const PHONE = {
  'gedanken-experiment-1': { O: [[-0.6, -0.3, 0], 7.2], S: [[-1.4, 2.25, -0.4], 6.0], plan: ['o', 'o', 's', 'o', 's', 'o'] },
  'gedanken-experiment-2': { O: [[-1.4, 0.3, 0], 6.4], S: [[4.1, -0.6, 0.4], 3.95], plan: ['o', 'o', 's', 'o', 'o', 's'] },
  'gedanken-experiment-3': { O: [[0.07, 0.3, 0], 8.6], S: [[0.07, 0.3, 0], 8.6], plan: ['o', 'o', 'o', 'o', 'o'] },
  'gedanken-experimentx-1': { O: [[-1.4, 0.2, 0], 6.0], S: [[3.9, 0.5, -0.3], 5.4], plan: ['o', 'o', 's', 'o', 'o'] },
  'gedanken-experimentx-2': { O: [[0, 0.2, 0], 9.4], S: [[0, 0.2, 0], 9.4], plan: ['o', 'A', 'B', 'C', 'D', 'E'], A: [[-4, 0.2, 0], 2.0], B: [[-2, 0.2, 0], 2.0], C: [[0.95, 0.2, 0], 4.0], D: [[2, 0.2, 0], 2.0], E: [[4, 0.2, 0], 2.0] },
  'gedanken-experimentx-3': { O: [[0, 0.4, -0.3], 7.0], S: [[0, 0.4, -0.3], 7.0], plan: ['o', 'o', 'o', 'o', 'o', 'o'] },
  'avalanches-smallest': { O: [[0, -0.2, 0], 9.6], S: [[0, 2.6, -0.6], 6.6], plan: ['o', 'o', 'o', 's', 's', 'o', 'o'] },
};
export const PLAY = phonedPlay(PHONE, {
  id: 'c18d1',
  title: 'The thought experiment: outstars, drives and avalanches',
  scenes: [
    {
      id: 'gedanken-experiment-1', dur: 25, title: 'A camera whose shutter learns',
      beats: [
        { at: 0.4, say: 'Start in the middle: assume the outstar, the unit of long-term memory.' },
        { at: 4.6, say: 'A sampling cell, lit by the cue, sends traces to cells the US excites.' },
        { at: 8.8, say: 'dz/dt = S₀(x − z): the shutter S₀ gates learning and forgetting alike.' },
        { at: 13.0, say: 'Shutter shut, nothing changes. Open, each trace moves toward its activity x.' },
        { at: 17.2, say: `From zero toward x = 0.8: ${f3(V.OUT1)} after one unit, ${f3(V.OUT3)} after three.` },
        { at: 21.4, say: 'On recall the cue replays the stored pattern: the response copies the US.' },
      ],
      camera: [cam(0, [-0.6, 0.4, 8.8], [-0.4, 0.2, 0], 9), cam(12, [0, 0.5, 9.6], [0, 0.3, 0], 10), cam(25, [0, 0.6, 9.8], [0, 0.3, 0], 10)],
      shots: shots(6),
    },
    {
      id: 'gedanken-experiment-2', dur: 25, title: 'The herald before the actors',
      beats: [
        { at: 0.4, say: 'Delays between cue and reward vary from one trial to the next.' },
        { at: 4.6, say: 'A camera opening at a fixed delay photographs whoever stands there.' },
        { at: 8.8, say: `Fixed delay learns ${pat(V.SAMPLING.fixed)}: a blur, not the US.` },
        { at: 13.0, say: 'So the cue alone must not open it; the US must signal first.' },
        { at: 17.2, say: 'The sampler fires only when cue and herald meet: it is polyvalent.' },
        { at: 21.4, say: `Herald first, actors after: it learns ${pat(V.SAMPLING.timed)}.` },
      ],
      camera: [cam(1.6, [0, 0.6, 10.4], [0, 0.2, 0], 10.5), cam(25, [0.2, 0.7, 10.6], [0.1, 0.2, 0], 10.5)],
      shots: shots(6),
      model: { text: 'our toy stream: US pattern 0.8, 0.1, 0.1 among four fillers; lags 1, 2, 3, 2, 1, 3; 24 trials', up: 0.86 },
    },
    {
      id: 'gedanken-experiment-3', dur: 21, title: 'One bell for every camera',
      beats: [
        { at: 0.4, say: 'The US cannot know which cue will come to predict it.' },
        { at: 4.6, say: 'So its herald readies every sampler at once: nonspecific arousal.' },
        { at: 8.8, say: 'That is incentive motivation in embryo: a drive readying sensory samplers.' },
        { at: 13.0, say: 'The puzzle: on recall there is no US. Who rings the bell then?' },
        { at: 17.2, say: 'A photograph is taken once; an outstar averages its exposures.' },
      ],
      camera: [cam(1.6, [0, 1.4, 10.6], [0, 0.0, 0], 11), cam(21, [0, 1.6, 10.8], [0, 0.0, 0], 11)],
      shots: shots(5),
    },
    {
      id: 'gedanken-experimentx-1', dur: 21, title: 'The cue learns to ring the bell',
      beats: [
        { at: 0.4, say: 'If the sampler needs the herald, how can the cue alone recall?' },
        { at: 4.6, say: 'Two learnings at once: the pattern at the border, and the herald himself.' },
        { at: 8.8, say: `The cue learns to ring the bell: its link reaches ${f3(V.PAIR.w[0])} in six pairings.` },
        { at: 13.0, say: 'Bell-ringing cells are drive representations; the learned link, a conditioned reinforcer.' },
        { at: 17.2, say: 'A herald chooses; a drive cell only follows its inputs and weights.' },
      ],
      camera: [cam(1.6, [0, 0.6, 9.6], [0, 0.2, 0], 10), cam(21, [0.2, 0.7, 9.8], [0.1, 0.2, 0], 10)],
      shots: shots(5),
      model: { text: V.PAIR_MODEL, up: 0.86 },
    },
    {
      id: 'gedanken-experimentx-2', dur: 26, title: 'Five doors, five circuits',
      beats: [
        { at: 0.4, say: 'Which wiring can recall? The sampler needs arousal; arousal needs the cue.' },
        { at: 4.6, say: '(a) One cell would need arousal before making it. Impossible.' },
        { at: 8.8, say: '(b) Two stages, yet arousal still waits for the second: impossible.' },
        { at: 13.0, say: '(c) and (d): the first stage drives arousal; the second waits for it.' },
        { at: 17.2, say: '(d) also holds the cue after it ends: trace and operant conditioning.' },
        { at: 21.4, say: '(e) Held in memory, but no US comes: nothing is conditioned.' },
      ],
      camera: [cam(1.6, [0, 0.6, 11.0], [0, 0.1, 0], 11), cam(26, [0, 0.7, 11.2], [0, 0.1, 0], 11)],
      shots: shots(6),
      model: { text: 'our reading of Fig. 13.18 as logic in moments: the book prints no equations here', up: 0.86 },
    },
    {
      id: 'gedanken-experimentx-3', dur: 26, title: 'Drives that need two keys',
      beats: [
        { at: 0.4, say: 'Drive cells must be polyvalent too, or a sated animal eats until it bursts.' },
        { at: 4.6, say: 'A drive fires only with its cue and a large enough internal need.' },
        { at: 8.8, say: `Vivid cue, sated drive: product ${f3(V.VETO.product[0])} loses to ${f3(V.VETO.product[1])}; a sum, ${f3(V.VETO.sum[0])}, would win.` },
        { at: 13.0, say: 'Incentive paths must learn, or one drive would energise another drive\'s act.' },
        { at: 17.2, say: 'Sensory and drive cells alike need one specific and one nonspecific input.' },
        { at: 21.4, say: 'Orbitofrontal cortex and amygdala: perhaps one design in two places.' },
      ],
      camera: [cam(1.6, [0, 0.5, 9.8], [0, 0.1, 0], 10), cam(26, [0.2, 0.6, 10.0], [0.1, 0.1, 0], 10)],
      shots: shots(6),
      model: { text: 'our toy: cue strength R and drive D, V = R × D against V = R + D', up: 0.86 },
    },
    {
      id: 'avalanches-smallest', dur: 30, title: 'A fuse along the stamp presses',
      beats: [
        { at: 0.4, say: 'The smallest network for any dance: one cell, its axon branching into outstars.' },
        { at: 4.6, say: 'Each branch stamps one frame; replayed, frames become motion. A leech has 10,000 neurons.' },
        { at: 8.8, say: 'But a pure avalanche cannot stop: the pianist plays on through the fire.' },
        { at: 13.0, say: `Polyvalent links need arousal: with arousal 1, each fires after ${f3(V.AVA.go.tau)}.` },
        { at: 17.2, say: `Arousal 2: ${f3(V.AVA.fast.tau)}. Arousal 0: never. Withdraw it, and the chain stops.` },
        { at: 21.4, say: 'GO, STOP and speed: the crayfish command cell; the songbird\'s HVC driving RA.' },
        { at: 25.6, say: 'Unlumped, avalanches grow adaptive filters and learned arousal: drives and cognition.' },
      ],
      camera: [cam(1.6, [0, 0.8, 10.6], [0, 0.0, 0], 11), cam(15, [0.4, 0.9, 10.2], [0.3, 0.0, 0], 11), cam(30, [0, 1.0, 10.8], [0, 0.0, 0], 11)],
      shots: shots(7),
      model: { text: 'our toy: link input 1, threshold 1.5 (0.5 for the pure chain); x = (s + a)(1 − e^(−t))', up: 0.86 },
    },
  ],
});

export const INDEX = indexOf(PLAY);
export const CREDIT = Object.freeze({
  text: 'After Stephen Grossberg, Conscious Mind, Resonant Brain (2021), Chapter 13 (the thought experiment, in our words); on Wikipedia, classical conditioning and central pattern generator (CC BY-SA 4.0)',
  href: 'https://en.wikipedia.org/wiki/Central_pattern_generator',
  note: 'Our own words and drawings; no figure of the book is reproduced. The outstar law is printed in the book (Fig. 5.14); the circuits of Fig. 13.18 have no printed equations, so their logic is our reading (cogem.js gedanken), labelled so; neuron counts are the figures the author quotes.',
});

export const ANCHORS = G('Camera and herald', A('camera obscura', 'a box that records whatever stands before it while open'), A('bell', 'a herald rung just before the actors arrive'));

export const CAST = Object.freeze([
  part('the outstar and its sampling gate', 'camera obscura', 'brass', 'gedanken-experiment-1',
    'the sampling signal S₀ gating dz/dt = S₀(x − z): traces move toward the sampled pattern only while it is on', 'a camera whose shutter, when open, lets the plate darken toward the scene',
    'c18d1.gedanken-experiment-1', 'A photograph is taken once; an outstar averages its exposures over many trials and also forgets toward what it sees.'),
  part('sampling timed by the US', 'bell', 'brass', 'gedanken-experiment-2',
    'the US signalling the polyvalent sampler just before its pattern reaches the border', 'a herald ringing a bell just before the actors walk on stage',
    'c18d1.gedanken-experiment-2', 'A herald knows the programme; the US signal is automatic and must reach every sampler, not only the right one.'),
  part('circuits that can recall', 'door', 'iron', 'gedanken-experimentx-2',
    'the two-stage circuits (c) and (d), whose first stage drives arousal so the second can fire', 'doors that open only if the key arrives before the lock needs it',
    'c18d1.gedanken-experimentx-2', 'Doors open in one move; these are cell populations whose activities and learned weights rise and fall continuously.'),
  part('avalanches', 'fuse', 'fire', 'avalanches-smallest',
    'a sampling signal travelling down one axon, each branch an outstar learning one frame; arousal setting GO, STOP and speed', 'a fuse burning past a row of stamping presses',
    'c18d1.avalanches-smallest', 'A fuse burns once, while an avalanche can be replayed; presses stamp, while outstars average over many passes; a pianist would stop for a fire.'),
]);
export const PROOFS = ALL;

// ---- gedanken-experiment-1: the camera and the plate --------------------------------------------------------------------
const BX = [1.0, 1.7, 2.4]; const BY = FT; const BH = 2.2;
const bars = (p, vals, dx, mat, o = {}) => vals.map((v, i) => ({ id: `${p}${i}`, kind: 'slab', material: mat, channel: 1, pos: [BX[i] + dx, BY + (BH * Math.max(0.02, v)) / 2, 0], size: [0.22, BH * Math.max(0.02, v), 0.22], g: 40, ...o }));
const ged1 = set('g1', (l) => {
  const open = l > 9 ? 1 : 0; const t = clamp((l - 9) * 0.25, 0, 3);
  const z = STREAM.us.map((x) => outstar(0, x, open, t));
  return [
    floor('g1-floor'),
    ...camera('g1-cam', [-3.2, 0.2, 0], open),
    { id: 'g1-ray', kind: 'tubes', material: 'brass', channel: 1, paths: BX.map((x) => [[-2.7, 0.2, 0], [x + 0.18, BY + 0.2, 0.2]]), thick: 0.012, g: 60, straight: true, from: 1 },
    ...bars('g1-x', STREAM.us, 0, 'gold'),
    ...bars('g1-z', z, 0.3, 'iron', { from: 1 }),
    ...slate('g1-sl', [-1.4, 2.25, -0.4], [
      { text: 'dzᵢ/dt = S₀·(xᵢ − zᵢ)', from: 2 },
      { text: 'S₀ = 0:  dz/dt = 0', from: 3 },
      { text: 'z(t) = x + (z₀ − x)·e^(−S₀t)', from: 3 },
      { text: `x = 0.8:  ${f3(V.OUT1)} (t = 1),  ${f3(V.OUT3)} (t = 3)`, from: 4 },
    ], { h: 0.2 }),
  ];
}, (l, end) => {
  const t = clamp((l - 9) * 0.25, 0, 3); const z = STREAM.us.map((x) => outstar(0, x, l > 9 ? 1 : 0, t));
  return [
    lab('x', 'US pattern x: 0.8, 0.1, 0.1', [1.7, 0.95, 0.3], { tone: 'gold', size: 'xs', alpha: end(1.0) }),
    lab('z', `traces z: ${pat(z)}`, [1.9, -1.95, 0.6], { tone: 'light', size: 'xs', alpha: end(5.2) }),
    lab('s', l > 9 ? 'shutter open: S₀ = 1' : 'shutter shut: S₀ = 0', [-3.2, 0.85, 0.3], { tone: l > 9 ? 'gold' : 'light', size: 'xs', alpha: end(5.6) }),
    lab('t', `t = ${V.f2(t)}`, [-3.2, -0.45, 0.4], { tone: 'light', size: 'xs', alpha: win(l, 9.2, 9.8, 21.0, 21.4) }),
  ];
});

// ---- gedanken-experiment-2: two cameras, one stream ---------------------------------------------------------------------
const STAGE = [0.6, -1.1, 0];
const ged2 = set('g2', (l) => {
  const k = Math.floor(l / 1.4) % 5; const shown = k === 0 ? STREAM.us : STREAM.fillers[(k - 1) % 4];
  const learned = clamp01((l - 8.8) / 1.2); const timed = clamp01((l - 21.6) / 1.2);
  const ring = win(l, 17.4, 17.8) * (0.3 * Math.sin(6 * l));
  return [
    floor('g2-floor'),
    { id: 'g2-stage', kind: 'slab', material: 'stone', channel: 1, tint: '#5f5852', pos: [STAGE[0], (STAGE[1] + 0.08 + FT) / 2, 0], size: [2.2, STAGE[1] + 0.08 - FT, 1.0], g: 50 },
    { id: 'g2-act', kind: 'spheres', material: 'glass', channel: 3, radius: 0.16, points: shown.map((v, i) => [STAGE[0] - 0.7 + 0.7 * i, STAGE[1] + 0.2 + 1.4 * v, 0]), g: 40 },
    { id: 'g2-act-rods', kind: 'tubes', material: 'iron', channel: 1, paths: shown.map((v, i) => [[STAGE[0] - 0.7 + 0.7 * i, STAGE[1] + 0.08, 0], [STAGE[0] - 0.7 + 0.7 * i, STAGE[1] + 0.06 + 1.4 * v, 0]]), thick: 0.015, straight: true, g: 30 },
    ...camera('g2-c1', [-3.4, 0.9, 0], win(l, 4.8, 5.2) * 0.8, { floorY: -0.4 }),
    ...camera('g2-c2', [-3.4, -0.7, 0], timed),
    ...bell('g2-bell', [-1.6, 2.2, 0], { r: 0.3, swing: ring, from: 4 }),
    ...[0, 1, 2].map((i) => ({ id: `g2-f${i}`, kind: 'slab', material: 'brass', channel: 1, pos: [2.47 + 0.36 * i, FT + 0.9 * Math.max(0.03, V.SAMPLING.fixed[i] * learned), 0.4], size: [0.22, Math.max(0.05, 1.8 * V.SAMPLING.fixed[i] * learned), 0.22], g: 30, from: 2 })),
    ...[0, 1, 2].map((i) => ({ id: `g2-t${i}`, kind: 'slab', material: 'gold', channel: 1, pos: [4.62 + 0.36 * i, FT + 0.9 * Math.max(0.03, V.SAMPLING.timed[i] * timed), 0.4], size: [0.22, Math.max(0.05, 1.8 * V.SAMPLING.timed[i] * timed), 0.22], g: 30, from: 5 })),
    ...plaqueOn('g2-pf', [2.83, 0.6, 0.4], 'fixed delay', { h: 0.17, from: 2, w: 1.6, rods: 'ends' }),
    ...plaqueOn('g2-pt', [4.98, 0.6, 0.4], 'US-timed', { h: 0.17, from: 5, w: 1.6, rods: 'ends' }),
  ];
}, (l, end) => [
  lab('st', 'patterns crossing the border, one each moment', [STAGE[0], 0.85, 0.3], { tone: 'light', size: 'xs', alpha: end(1.0) }),
  lab('e1', `error ${f3(V.SAMPLING.errFixed)}`, [2.83, -1.95, 0.8], { tone: 'ember', size: 'xs', alpha: end(9.4) }),
  lab('e2', `error ${f3(V.SAMPLING.errTimed)}`, [4.96, -1.95, 0.8], { tone: 'gold', size: 'xs', alpha: end(22.0) }),
  lab('poly', 'polyvalent sampler: cue AND herald', [-3.4, -1.45, 0.6], { tone: 'gold', size: 'xs', alpha: end(17.6) }),
  lab('br', 'the US pathway bifurcates: one branch readies the sampler, one carries the pattern', [0, 2.95, 0], { tone: 'light', size: 'xs', alpha: win(l, 13.4, 14.0, 21.0, 21.4) }),
]);

// ---- gedanken-experiment-3: one bell, many cameras ----------------------------------------------------------------------
const ARC = [-3.6, -1.8, 0, 1.8, 3.6];
const ged3 = set('g3', (l) => {
  const ring = win(l, 4.8, 5.2, 12.6, 13.0); const sw = 0.3 * Math.sin(6 * l) * ring;
  return [
    floor('g3-floor'),
    ...bell('g3-bell', [0, 2.3, -0.6], { r: 0.38, swing: sw }),
    ...ARC.flatMap((x, i) => camera(`g3-c${i}`, [x, -1.2, 0.3 * Math.abs(x) - 0.4], 0.35 * ring + (i === 3 ? 0.65 * ring : 0))),
    { id: 'g3-waves', kind: 'tubes', material: 'brass', channel: 1, paths: ARC.map((x) => [[0, 1.75, -0.6], [x * 0.5, 0.4, -0.2], [x, -0.75, 0.3 * Math.abs(x) - 0.4]]), thick: 0.01, g: 60, from: 1, alpha: ring, float: 'the sound of the bell reaching every camera' },
    ...plaqueOn('g3-p', [0, -0.15, -1.2], 'nonspecific arousal', { h: 0.2, from: 1 }),
  ];
}, (l, end) => [
  lab('one', 'only the camera whose subject is present opens fully', [1.8, -0.65, 0.8], { tone: 'gold', size: 'xs', alpha: win(l, 5.6, 6.2, 12.4, 12.8) }),
  lab('q', 'recall: no US, so who rings?', [0, 1.4, 0.4], { tone: 'light', size: 'sm', alpha: win(l, 13.2, 13.8, 16.8, 17.2) }),
  lab('brk', 'a photograph is taken once; an outstar averages over trials', [0, 1.4, 0.4], { tone: 'dim', size: 'xs', alpha: end(17.4) }),
]);

// ---- gedanken-experimentx-1: the cue rings the bell ----------------------------------------------------------------------
const gedx1 = set('x1', (l) => {
  const n = l < 8.8 ? 0 : clamp(Math.floor((l - 8.8) / 0.6) + 1, 1, 6); const w = V.PAIR_STEPS[n].w[0];
  const ring = l > 13 ? 0.25 * Math.sin(5 * l) : 0;
  return [
    floor('x1-floor'),
    ...camera('x1-cam', [-3.0, -0.4, 0], l > 13 ? 1 : 0.2),
    ...bell('x1-bell', [0.4, 1.9, 0], { r: 0.34, swing: ring }),
    { id: 'x1-rope', kind: 'tubes', material: 'thread', channel: 2, tint: '#ffd36b', paths: [[[-3.0, -0.03, -0.28], [-1.2, 1.0, -0.1], [0.4, 1.53, 0]]], thick: 0.01 + 0.05 * w, g: 80, from: 1 },
    ...cistern('x1-drive', [0.4, FLOOR_Y + 0.02, 0], 0.7, { w: 1.1, h: 1.1, d: 0.8 }),
    ...plaqueOn('x1-pd', [0.4, -0.45, 0.6], 'drive representation', { h: 0.17, from: 3 }),
    ...slate('x1-sl', [3.9, 0.5, -0.3], [
      { text: `pairings ${n}` },
      { text: `cue → bell  w = ${f3(w)}` },
      { text: 'pattern at the border, learned too' },
    ], { h: 0.2, from: 2 }),
  ];
}, (l, end) => [
  lab('two', 'learning 1: the pattern · learning 2: control of arousal', [0, 2.85, 0], { tone: 'light', size: 'xs', alpha: win(l, 4.8, 5.4, 12.6, 13.0) }),
  lab('cr', 'conditioned reinforcer: the cue now rings the bell', [-1.2, 1.4, 0.4], { tone: 'gold', size: 'xs', alpha: end(13.4) }),
  lab('brk', 'a herald chooses; a drive cell only follows inputs and weights', [0, 2.85, 0], { tone: 'dim', size: 'xs', alpha: end(17.4) }),
]);

// ---- gedanken-experimentx-2: five doors ----------------------------------------------------------------------------------
const DX = [-4.0, -2.0, 0, 2.0, 4.0]; const KEYS = ['a', 'b', 'c', 'd', 'e'];
const SHOWN_AT = [4.6, 8.8, 13.0, 13.0, 21.4];
const gedx2 = set('x2', (l) => {
  const out = [floor('x2-floor')];
  KEYS.forEach((k, i) => {
    const x = DX[i]; const c = V.CIRC[k]; const ok = k === 'e' ? false : c.delay.recall; const shown = l > SHOWN_AT[i] + 0.4;
    const open = shown && ok ? win(l, SHOWN_AT[i] + 0.6, SHOWN_AT[i] + 2.0) : 0;
    const ang = -1.1 * open; const hinge = [x - 0.4, -0.75, 0];
    out.push({ id: `x2-f${i}`, kind: 'tubes', material: 'iron', channel: 1, paths: [[[x - 0.48, FLOOR_Y + 0.04, 0], [x - 0.48, 0.45, 0], [x + 0.48, 0.45, 0], [x + 0.48, FLOOR_Y + 0.04, 0]]], thick: 0.06, straight: true, g: 50 });
    out.push({ id: `x2-d${i}`, kind: 'slab', material: 'iron', channel: 2, pos: [hinge[0] + 0.4 * Math.cos(ang), hinge[1], hinge[2] - 0.4 * Math.sin(ang)], rot: [0, ang, 0], size: [0.8, 2.3, 0.07], g: 70 });
    out.push(...plaque(`x2-n${i}`, [x, 0.74, 0], `(${k})`, { h: 0.24 }));
    out.push(...plaque(`x2-r${i}`, [x, 1.155, 0], k === 'e' ? 'stored, no US' : k === 'd' ? 'recall + trace' : `recall ${ok ? 'yes' : 'no'}`, { h: 0.15, from: [1, 2, 3, 3, 5][i], ink: ok ? 'gold' : 'chalk' }));
  });
  return out;
}, (l, end) => [
  lab('need', 'the sampler v₂ needs v₁ (or the cue) AND arousal A; A needs its learned source', [0, 2.3, 0], { tone: 'light', size: 'xs', alpha: win(l, 0.8, 1.4, 4.2, 4.6) }),
  lab('stages', 'first stage: inferotemporal · second: orbitofrontal · arousal: amygdala', [0, 2.3, 0], { tone: 'gold', size: 'xs', alpha: win(l, 13.4, 14.0, 21.0, 21.4) }),
  lab('brk', 'doors swing in one move; cells rise and fall continuously', [0, 2.3, 0], { tone: 'dim', size: 'xs', alpha: end(21.8) }),
]);

// ---- gedanken-experimentx-3: two drives ----------------------------------------------------------------------------------
const gedx3 = set('x3', (l) => {
  const D = l < 4.6 ? 1 : 0.2;
  return [
    floor('x3-floor'),
    ...cistern('x3-h', [-2.4, FLOOR_Y + 0.02, 0], D, { w: 1.2, h: 1.2, d: 0.8 }),
    ...cistern('x3-t', [2.4, FLOOR_Y + 0.02, 0], 1, { w: 1.2, h: 1.2, d: 0.8 }),
    { id: 'x3-hs', kind: 'slab', material: 'stone', channel: 1, tint: '#77706a', pos: [-2.4, -0.62, 0], size: [1.5, 0.12, 0.9], g: 40 },
    { id: 'x3-ts', kind: 'slab', material: 'stone', channel: 1, tint: '#77706a', pos: [2.4, -0.62, 0], size: [1.5, 0.12, 0.9], g: 40 },
    { id: 'x3-hf', ...flame([-2.4, -0.55, 0], { g: Math.round(80 + 260 * V.VETO.product[0] * (l < 4.6 ? 2.5 : 1)), h: 0.2 + 0.6 * (l < 4.6 ? 1 : V.VETO.product[0]), w: 0.2 }) },
    { id: 'x3-tf', ...flame([2.4, -0.55, 0], { g: 340, h: 0.8, w: 0.22 }) },
    ...plaqueOn('x3-ph', [-1.9, 0.6, -0.6], 'vivid cue · sated drive', { h: 0.17 }),
    ...plaqueOn('x3-pt', [1.9, 0.6, -0.6], 'plain cue · strong drive', { h: 0.17 }),
    ...slate('x3-sl', [0, 2.1, -0.9], [
      { text: `R × D:  2 × 0.2 = ${f3(V.VETO.product[0])}   1 × 1 = ${f3(V.VETO.product[1])}`, from: 2 },
      { text: `R + D:  2 + 0.2 = ${f3(V.VETO.sum[0])}   1 + 1 = ${f3(V.VETO.sum[1])}`, from: 2 },
      { text: 'drive cell: internal need AND conditioned cue', from: 4 },
    ], { h: 0.2, from: 2 }),
  ];
}, (l, end) => [
  lab('burst', 'without a veto: eating until the stomach bursts', [0, 0.2, 0.6], { tone: 'ember', size: 'xs', alpha: win(l, 0.8, 1.4, 4.2, 4.6) }),
  lab('inc', 'fixed incentive: sexual arousal could drive eating without limit', [0, 0.2, 0.6], { tone: 'light', size: 'xs', alpha: win(l, 13.2, 13.8, 16.8, 17.2) }),
  lab('hom', 'specific + nonspecific input: external cue + incentive · internal need + reinforcer', [0, 0.2, 0.6], { tone: 'gold', size: 'xs', alpha: end(17.4) }),
]);

// ---- avalanches-smallest: the fuse and the presses ----------------------------------------------------------------------
const PX = Array.from({ length: 8 }, (_, i) => -4.2 + 1.2 * i);
/** How far the fire has run (in links) at scene time l: pure chain, then arousal 1, then arousal 2 stopped at model time 3. */
function burnt(l) {
  if (l < 12.8) return clamp((l - 0.6) * 0.75, 0, 8);
  if (l < 21.2) { const t = (l - 13.2) * 1.4; return clamp(t / V.AVA.go.tau, 0, 8); }
  const t = (l - 21.4) * 1.0; return clamp(Math.min(t, 3) / V.AVA.fast.tau, 0, 8);
}
const avalanche = set('av', (l) => {
  const b = burnt(l); const pos = Math.min(b, 7.99); const k = Math.floor(pos); const u = pos - k;
  const fx = PX[k] + 1.2 * u;
  const pure = l < 12.8;
  return [
    floor('av-floor'),
    { id: 'av-fuse', kind: 'tubes', material: 'thread', channel: 2, tint: '#9a7650', paths: [PX.map((x) => [x, FT + 0.03, 0.55])], thick: 0.025, g: 120 },
    ...PX.flatMap((x, i) => press(`av-p${i}`, x, Math.abs(pos - i) < 0.5 ? 1 - 2 * Math.abs(pos - i) : 0, { done: b > i, stand: true })),
    ...(b > 0 && b < 7.99 ? [{ id: 'av-fire', ...flame([fx, FT + 0.08, 0.55], { g: 260, h: 0.45, w: 0.14 }) }] : []),
    ...(!pure ? [{ id: 'av-ar', kind: 'tubes', material: 'brass', channel: 1, paths: [[[PX[0] - 0.65, 1.9, -0.4], [PX[7] + 0.65, 1.9, -0.4]]], thick: 0.04 + (l > 21.2 ? 0.04 : 0), g: 60, alpha: l > 21.2 && l > 24.4 ? 0.2 : 1, from: 3 }, ...[PX[0] - 0.6, PX[7] + 0.6].flatMap((x, i) => rod(`av-ar-${'lr'[i]}`, [x, 1.9 - 0.04 - (l > 21.2 ? 0.04 : 0), -0.4], { from: 3, alpha: l > 21.2 && l > 24.4 ? 0.2 : 1 }))] : []),
    ...slate('av-sl', [0, 2.6, -0.6], [
      { text: `arousal 1:  τ = −ln(1 − 1.5/2) = ${f3(V.AVA.go.tau)}`, from: 3 },
      { text: `arousal 2:  τ = ${f3(V.AVA.fast.tau)}   ·   arousal 0: never`, from: 4 },
    ], { h: 0.2, from: 3 }),
  ];
}, (l, end) => [
  lab('pure', 'pure avalanche: runs to its end, whatever happens', [0, 1.55, 0.4], { tone: 'light', size: 'xs', alpha: win(l, 8.8, 9.4, 12.6, 13.0) }),
  lab('n', 'leech ~10,000 · lobster ~100,000 · ant ~250,000 · human ~86 billion neurons', [0, 1.55, 0.4], { tone: 'light', size: 'xs', alpha: win(l, 4.8, 5.4, 8.4, 8.8) }),
  lab('ar', 'arousal to every link: GO', [PX[0] + 0.8, 2.15, 0], { tone: 'gold', size: 'xs', alpha: win(l, 13.4, 14.0, 24.0, 24.4) }),
  lab('stop', 'arousal withdrawn at t = 3: STOP', [PX[4], 1.55, 0.4], { tone: 'ember', size: 'xs', alpha: win(l, 24.6, 25.2, 29.0, 29.6) }),
  lab('cray', 'crayfish swimmerets (Stein 1971) · zebra finch HVC → RA (Hahnloser, Kozhevnikov and Fee 2002)', [0, 1.55, 0.4], { tone: 'light', size: 'xs', alpha: win(l, 21.6, 22.2, 24.4, 24.6) }),
  lab('brk', 'a fuse burns once; an avalanche replays, and a pianist would stop', [0, -1.6, 1.2], { tone: 'dim', size: 'xs', alpha: end(25.8) }),
]);

export function makeEpisode({ glyph, n } = {}) {
  return makeDive({ play: PLAY, sets: { 'gedanken-experiment-1': ged1, 'gedanken-experiment-2': ged2, 'gedanken-experiment-3': ged3, 'gedanken-experimentx-1': gedx1, 'gedanken-experimentx-2': gedx2, 'gedanken-experimentx-3': gedx3, 'avalanches-smallest': avalanche }, credit: CREDIT, index: INDEX, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });
}
export { txt };
