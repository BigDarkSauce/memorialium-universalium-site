/**
 * Film c18, deep dive 3: "Conditioning data: timing, blocking, minimal prediction and Aplysia" (plan: coverage/s5.json c18d3,
 * clusters ch13.D, E, G, H). It branches from the scene "lantern-back".
 *   classical-conditioning    a spark and a powder trail: the ISI inverted-U (ch13.D.1-D.3)
 *   secondary-conditioning    messengers at a city gate: secondary conditioning, parallel cues, overshadowing, blocking (ch13.E)
 *   cogem-produces            two seedlings in one pot under a lamp: how CogEM blocks, and why timing rescues (ch13.G)
 *   polyvalent-orbitofrontal  a two-key lock: the polyvalent orbitofrontal stage, amygdala data, Aplysia (ch13.H)
 * Every number is computed by js/core/cmrb (cogem, c18-feeling); the ISI and blocking circuits are our toys and say so.
 */
import { makeDive, indexOf, part } from '../../../dive-kit.js';
import { G, A } from '../palettes/kit.js';
import { ownSet as set, lab, win, floor, FLOOR_Y, slateUp as slate, plaque, plaqueOn, lantern, lock, seedling, curve, trace, cam, shots, clamp, clamp01, flame, cloud, trail, boardBehind, hanger, FT, phonedPlay } from './c18-kit.js';
import { sampleAt } from '../../../../core/cmrb/gate.js';
import * as V from './c18-values.js';
import { PROOFS as ALL } from './c18-rigor.js';

const { f3 } = V;
const INCENTIVE_ALONE = V.PAIR.z[0] * V.PAIR.after.v;

/** What a phone shows, caption by caption (c17-kit phonePlan): 'o' the objects (O), 's' the slate (S), or a named frame; each [look, span]
 *  in world units, the slate letters at least 9 px high at 390 px (height x 390 / span). */
const PHONE = {
  'classical-conditioning': { O: [[2.8, -0.2, 0], 5.4], S: [[2.8, 0.6, -0.4], 5.4], plan: ['o', 'o', 'L', 's', 'o', 'o', 'L'], L: [[-2.6, -0.5, 0], 5.0] },
  'secondary-conditioning': { O: [[-2.2, -0.2, 0], 5.4], S: [[3.0, 0.6, -0.3], 5.2], plan: ['o', 's', 's', 'o', 's', 'o', 'o'] },
  'cogem-produces': { O: [[-2.8, 0.1, 0], 4.6], S: [[2.6, 1.85, -0.3], 4.8], plan: ['s', 'o', 'B', 'B', 'o', 'o', 'o'], B: [[2.8, -0.5, 0], 4.8] },
  'polyvalent-orbitofrontal': { O: [[-2.4, -0.4, 0], 4.2], S: [[2.4, 1.0, -0.3], 5.8], plan: ['o', 'o', 's', 'o', 'o', 's', 'o'] },
};
export const PLAY = phonedPlay(PHONE, {
  id: 'c18d3',
  title: 'Conditioning data: timing, blocking, minimal prediction and Aplysia',
  scenes: [
    {
      id: 'classical-conditioning', dur: 30, title: 'A spark before the powder',
      beats: [
        { at: 0.4, say: 'Conditioning links a cue to the event it predicts, and the link changes.' },
        { at: 4.6, say: 'The response may copy only part of the US: its timing, its sign.' },
        { at: 8.8, say: 'Strength against the interval: weak at zero, best a little after, fading late.' },
        { at: 13.0, say: `Our toy: interval 0 gives ${f3(V.ISI_Y[0])}; interval 1, ${f3(V.ISI_Y[4])}; interval 6, ${f3(V.ISI_Y.at(-1))}.` },
        { at: 17.2, say: 'Zero is the paradox: perfect coincidence, yet the US blocks the cue.' },
        { at: 21.4, say: 'Late: the cue has faded before the reward comes; nothing to sample.' },
        { at: 25.6, say: 'A pure correlation rule would peak at zero. The brain does not.' },
      ],
      camera: [cam(0, [0, 0.4, 10.2], [0, 0.1, 0], 10.5), cam(15, [0.3, 0.5, 10.4], [0.2, 0.1, 0], 10.5), cam(30, [0, 0.6, 10.6], [0, 0.1, 0], 10.5)],
      shots: shots(7),
      model: { text: V.ISI_MODEL, up: 0.86 },
    },
    {
      id: 'secondary-conditioning', dur: 30, title: 'Messengers at the city gate',
      beats: [
        { at: 0.4, say: 'Secondary conditioning: a trusted cue teaches a new one, as food\'s sight does.' },
        { at: 4.6, say: `Two equally salient newcomers together are both believed: ${f3(V.BLOCK0.x1)} each.` },
        { at: 8.8, say: `Salience 3 to 1 splits a fixed capacity ${f3(V.SHARES[0])} and ${f3(V.SHARES[1])}: overshadowing.` },
        { at: 13.0, say: 'Blocking: train the bell first, then add a light before the same shock.' },
        { at: 17.2, say: `The trained bell's loop holds the light at ${f3(V.BLOCK.x2)}, under 0.25: nothing learned.` },
        { at: 21.4, say: 'A minimal adaptive predictor keeps a sufficient set of cues, nothing more.' },
        { at: 25.6, say: 'Two people may keep different sufficient sets; only a disconfirmation reveals it.' },
      ],
      camera: [cam(1.6, [0, 0.8, 10.4], [0, 0.0, 0], 10.5), cam(30, [0.2, 0.9, 10.6], [0.1, 0.0, 0], 10.5)],
      shots: shots(7),
      model: { text: V.BLOCK_MODEL, up: 0.86 },
    },
    {
      id: 'cogem-produces', dur: 30, title: 'Two seedlings in one pot',
      beats: [
        { at: 0.4, say: 'Three properties: limited capacity, a self-amplifying loop, and what follows from both.' },
        { at: 4.6, say: 'Equal cues grow alike at first: the loop has not closed yet.' },
        { at: 8.8, say: `Then incentive returns: one rises to ${f3(V.BLOCK.x1)}, the other sinks to ${f3(V.BLOCK.x2)}.` },
        { at: 13.0, say: 'Too faint to sample the outcome, it never becomes a conditioned reinforcer.' },
        { at: 17.2, say: 'Then how can a new cue learn, if the US suppresses all others?' },
        { at: 21.4, say: 'Timing: planted earlier, the cue drinks while the US is still rising.' },
        { at: 25.6, say: 'In the experiment\'s second phase, blocking is that zero-interval failure: CS1 is the US.' },
      ],
      camera: [cam(1.6, [0, 0.4, 9.6], [0, 0.0, 0], 10), cam(30, [0.2, 0.5, 9.8], [0.1, 0.0, 0], 10)],
      shots: shots(7),
      model: { text: V.BLOCK_MODEL, up: 0.86 },
    },
    {
      id: 'polyvalent-orbitofrontal', dur: 30, title: 'A lock with two keys',
      beats: [
        { at: 0.4, say: 'In the lumped circuit, any cue could trigger action before its value arrives.' },
        { at: 4.6, say: 'So each cue gets two stages; only the second, polyvalent, drives the act.' },
        { at: 8.8, say: `Object key alone: ${f3(V.LOCK_CASES.object)}. Incentive key alone: ${f3(INCENTIVE_ALONE)}. Threshold 1.2: shut.` },
        { at: 13.0, say: `Both keys turned: ${f3(V.LOCK_CASES.both)}. It opens, and feedback brightens the first stage.` },
        { at: 17.2, say: 'Amygdala cells track hunger, satiety and food value; satiety dims orbitofrontal answers.' },
        { at: 21.4, say: 'Aplysia: sensory neurons, inhibitory interneurons, a facilitator that closes the loop.' },
        { at: 25.6, say: 'Keys are all or none; the real inputs are graded and multiply.' },
      ],
      camera: [cam(1.6, [0, 0.6, 9.6], [0, 0.2, 0], 10), cam(30, [0.2, 0.7, 9.8], [0.1, 0.2, 0], 10)],
      shots: shots(7),
      model: { text: V.PAIR_MODEL, up: 0.86 },
    },
  ],
});

export const INDEX = indexOf(PLAY);
export const CREDIT = Object.freeze({
  text: 'After Stephen Grossberg, Conscious Mind, Resonant Brain (2021), Chapter 13 (in our words); on Wikipedia, blocking effect, Aplysia and orbitofrontal cortex (CC BY-SA 4.0)',
  href: 'https://en.wikipedia.org/wiki/Blocking_effect',
  note: 'Our own words and drawings; no figure of the book is reproduced. The ISI curve, the blocking loop and the lock are our toys (c18-feeling.js isiRun, cogem.js blockingRun and pairing), labelled so; the 0.75/0.25 split is the synthesis\'s toy normalisation.',
});

export const ANCHORS = G('Gate and garden', A('gate', 'a city gate where trusted messengers pass and newcomers wait'), A('sapling', 'young plants sharing one pot of soil and one lamp'));

export const CAST = Object.freeze([
  part('the ISI inverted U', 'spark', 'fire', 'classical-conditioning',
    'the cue must lead the US a little: at zero the US blocks it, late it has faded', 'a spark that must fall a moment before the powder flash to set the fuse',
    'c18d3.classical-conditioning', 'Fire timing is set by burning rates; the neural window is set by activity growth, habituation and competition.'),
  part('minimal adaptive prediction', 'gate', 'iron', 'secondary-conditioning',
    'limited capacity shared by salience, and a trained cue blocking a redundant newcomer', 'a city gate that believes a trusted messenger and ignores the newcomer beside him',
    'c18d3.secondary-conditioning', 'Trust among people is reasoned; blocking is pre-verbal, made by attention and competition among cue representations.'),
  part('blocking by capacity plus feedback', 'sapling', 'leaf', 'cogem-produces',
    'two cue cells growing alike until the incentive loop closes, then one amplified and the other suppressed', 'two saplings in one pot, one lit by a lamp, shading the other',
    'c18d3.cogem-produces', 'Plants grow over days and use up soil; these activities change in milliseconds and normalisation is a ratio kept by inhibition.'),
  part('polyvalent orbitofrontal cells', 'lock', 'iron', 'polyvalent-orbitofrontal',
    'an object-value cell that fires only when its object input and its amygdala incentive converge', 'a lock opened only by two keys turned together',
    'c18d3.polyvalent-orbitofrontal', 'Keys become dials: the inputs are graded and their convergence sets how strongly the cell fires; a lock has only a threshold.'),
]);
export const PROOFS = ALL;

// ---- classical-conditioning: the spark, the trail and the curve ---------------------------------------------------------
const GX0 = -4.6; const GXW = 4.0; const GY0 = -1.5; const GYH = 2.2;
const mapI = (isi, y) => [GX0 + 0.15 + (V.ISI_X.indexOf(isi) / (V.ISI_X.length - 1)) * (GXW - 0.3), GY0 + y * GYH, 0]; // one evenly spaced bar per interval
const RUNS = [['zero', 0, V.ISI_RUNS.zero], ['best', 1, V.ISI_RUNS.best], ['late', 4, V.ISI_RUNS.late]];
const runOf = (l) => (l < 17.2 ? RUNS[1] : l < 21.4 ? RUNS[0] : RUNS[2]);
const TX0 = 0.8; const TXW = 4.0; const TY0 = -1.5; const TYH = 1.6;
const classical = set('cc', (l) => {
  const [, isi, run] = runOf(l); const T = run.T; const sweep = clamp01(((l - 0.4) % 4.2) / 3.6);
  const mapT = (t, y) => [TX0 + (t / T) * TXW, TY0 + y * TYH, 0.1];
  const tNow = sweep * T; const usAt = isi;
  return [
    floor('cc-floor'),
    ...boardBehind('cc-gb', { x: [GX0 - 0.2, GX0 + GXW + 0.2], y: [GY0, GY0 + GYH + 0.15], z: -0.15, from: 2 }),
    ...boardBehind('cc-tb', { x: [TX0 - 0.2, TX0 + TXW + 0.2], y: [TY0 - 0.3, TY0 + TYH + 0.1], z: 0.0 }),
    { id: 'cc-ax', kind: 'tubes', material: 'iron', channel: 1, paths: [[[GX0, GY0 + GYH, -0.1], [GX0, GY0 + 0.025, -0.1], [GX0 + GXW, GY0 + 0.025, -0.1]]], thick: 0.02, straight: true, g: 40, from: 2 },
    ...V.ISI_X.map((x, i) => ({ id: `cc-b${i}`, kind: 'slab', material: 'brass', channel: 1, pos: [mapI(x, 0)[0], GY0 + (GYH * Math.max(0.02, V.ISI_Y[i])) / 2, 0], size: [0.18, GYH * Math.max(0.02, V.ISI_Y[i]), 0.16], g: 20, from: 2 })),
    ...plaqueOn('cc-xl', [GX0 + GXW / 2, GY0 - 0.25, 0.5], 'interval 0 · 0.25 · … · 1 · … · 6', { h: 0.13, from: 2 }),
    { id: 'cc-tax', kind: 'tubes', material: 'iron', channel: 1, paths: [[[TX0, TY0 + TYH * 0.95, 0.1], [TX0, TY0, 0.1], [TX0 + TXW, TY0, 0.1]]], thick: 0.02, straight: true, g: 40 },
    curve('cc-xc', (t) => sampleAt(run, 'xc', t), { x0: 0, x1: T, n: 60, map: mapT, material: 'brass', thick: 0.03 }),
    curve('cc-xu', (t) => sampleAt(run, 'xu', t), { x0: 0, x1: T, n: 60, map: mapT, material: 'chalk', thick: 0.03 }),
    { id: 'cc-trail', ...trail('sand', [mapT(0, -0.12), mapT(T, -0.12)], { g: 160, jitter: 0.04 }) },
    { id: 'cc-spark', ...flame(mapT(Math.min(tNow, 0.3), -0.1), { g: 220, h: 0.25, w: 0.07 }) },
    ...(tNow > usAt ? [{ id: 'cc-flash', ...flame(mapT(usAt, -0.1), { g: 220, h: 0.5, w: 0.18 }) }] : []),
    ...slate('cc-sl', [2.8, 1.75, -0.5], [
      { text: `interval  0     0.5   1     2     4     6` },
      { text: `learning  ${[0, 2, 4, 7, 10, 12].map((i) => f3(V.ISI_Y[i])).join(' ')}` },
    ], { h: 0.16, from: 3 }),
  ];
}, (l, end) => {
  const [name, isi, run] = runOf(l);
  return [
    lab('run', `interval ${isi}: ${name === 'zero' ? 'the US blocks the cue' : name === 'late' ? 'the cue has faded' : 'the cue samples the rising drive'} · learned ${f3(run.learn)}`, [TX0 + TXW / 2, TY0 + TYH + 0.25, 0.3], { tone: 'gold', size: 'xs', alpha: end(1.0) }),
    lab('cs', 'cue cell', [TX0 + 0.6, TY0 + 1.0, 0.4], { tone: 'gold', size: 'xs', alpha: end(1.4) }),
    lab('us', 'US cell', [TX0 + 3.4, TY0 + 1.2, 0.4], { tone: 'light', size: 'xs', alpha: end(1.8) }),
    lab('pk', `peak at interval ${V.ISI_PEAK}`, [mapI(V.ISI_PEAK, 0)[0], GY0 + GYH * 0.9, 0.3], { tone: 'gold', size: 'xs', alpha: end(9.4) }),
    lab('brk', 'fire burns at its own rate; this window comes from growth, habituation and competition', [0, 2.95, -0.3], { tone: 'dim', size: 'xs', alpha: end(25.8) }),
  ];
});

// ---- secondary-conditioning: the city gate ------------------------------------------------------------------------------
const GATE_X = -1.1;
const msg = (id, x, z, r, mat, o = {}) => ({ id, kind: 'spheres', material: mat, channel: 3, radius: r, points: [[x, FT + r, z]], g: 30, ...o });
const secondary = set('sc', (l) => {
  const phase = l < 4.6 ? 0 : l < 8.8 ? 1 : l < 13 ? 2 : l < 21.4 ? 3 : 4;
  const out = [
    floor('sc-floor'),
    ...[-1.1, 1.1].map((x, i) => ({ id: `sc-pl${i}`, kind: 'slab', material: 'stone', channel: 1, tint: '#6a625a', pos: [GATE_X + x, -0.45, -0.4], size: [0.6, 2.9, 0.7], g: 70 })),
    { id: 'sc-lin', kind: 'slab', material: 'stone', channel: 1, tint: '#77706a', pos: [GATE_X, 1.2, -0.4], size: [2.9, 0.4, 0.75], g: 50 },
    { id: 'sc-grid', kind: 'grid', material: 'iron', channel: 2, pos: [GATE_X, -0.45, -0.4], xs: [-0.75, -0.45, -0.15, 0.15, 0.45, 0.75], ys: [-1.3, -0.6, 0.1, 0.8], thick: 0.035, g: 80, alpha: phase === 3 ? 1 : 0.35 },
  ];
  if (phase === 0) out.push(msg('sc-a', -4.4, 0.6, 0.3, 'gold'), msg('sc-b', -3.6, 0.6, 0.22, 'glass'));
  if (phase === 1) out.push(msg('sc-a', -4.2, 0.6, 0.08 + 0.4 * V.BLOCK0.x1, 'glass'), msg('sc-b', -3.4, 0.6, 0.08 + 0.4 * V.BLOCK0.x2, 'glass'));
  if (phase === 2) out.push(msg('sc-a', -4.2, 0.6, 0.12 + 0.4 * V.SHARES[0], 'gold'), msg('sc-b', -3.4, 0.6, 0.12 + 0.4 * V.SHARES[1], 'glass'));
  if (phase >= 3) out.push(msg('sc-a', -4.2, 0.6, 0.08 + 0.4 * V.BLOCK.x1, 'gold'), msg('sc-b', -3.4, 0.6, 0.08 + 0.4 * V.BLOCK.x2, 'glass'));
  out.push(...slate('sc-sl', [3.0, 0.6, -0.3], [
    { text: `two novices: ${f3(V.BLOCK0.x1)} and ${f3(V.BLOCK0.x2)}`, from: 1 },
    { text: `salience 3 : 1 → ${f3(V.SHARES[0])} and ${f3(V.SHARES[1])}`, from: 2 },
    { text: 'phase 1: bell → shock', from: 3 },
    { text: `phase 2: bell + light → ${f3(V.BLOCK.x1)} and ${f3(V.BLOCK.x2)}`, from: 4 },
    { text: 'sampling needs 0.25: light blocked', from: 4 },
  ], { h: 0.17, from: 1 }));
  return out;
}, (l, end) => [
  lab('sec', 'a newcomer just before the trusted one gains trust', [-3.9, 0.4, 0.8], { tone: 'light', size: 'xs', alpha: win(l, 0.8, 1.4, 4.2, 4.6) }),
  lab('min', 'a sufficient set of predictors: the rest are ignored', [0, 2.2, 0.3], { tone: 'gold', size: 'xs', alpha: win(l, 21.6, 22.2, 29.4, 30) }),
  lab('brk', 'a gatekeeper reasons; blocking is pre-verbal competition', [0, 2.75, 0.3], { tone: 'dim', size: 'xs', alpha: end(25.8) }),
]);

// ---- cogem-produces: two saplings in one pot ----------------------------------------------------------------------------
const tOf = (l) => (l < 17.2 ? clamp((l - 4.6) * 1.0, 0, 12) : 12);
const MX0 = 0.9; const MW = 3.8; const MY0 = -1.4; const MH = 2.4;
const mapB = (t, y) => [MX0 + (t / 12) * MW, MY0 + y * MH, 0.1];
const produces = set('cp', (l) => {
  const t = tOf(l); const x1 = sampleAt(V.BLOCK_RUN, 'x1', t); const x2 = sampleAt(V.BLOCK_RUN, 'x2', t); const d = sampleAt(V.BLOCK_RUN, 'd', t);
  const timing = l > 21.4; const isi = V.ISI_RUNS.best; const tt = clamp((l - 21.4) * 0.5, 0, isi.T);
  const h1 = timing ? 1.8 * sampleAt(isi, 'xc', tt) : 1.8 * x1; const h2 = timing ? 1.8 * sampleAt(isi, 'xu', tt) : 1.8 * x2;
  return [
    floor('cp-floor'),
    { id: 'cp-pot', kind: 'bowl', material: 'iron', channel: 1, pos: [-2.6, -1.25, 0], radius: 1.0, depth: 0.6, g: 80 },
    { id: 'cp-soil', kind: 'disc', material: 'stone', channel: 1, tint: '#3b2c22', pos: [-2.6, -1.43, 0], rot: [Math.PI / 2, 0, 0], radius: 0.86, thick: 0.06, g: 60 },
    ...seedling('cp-s1', -3.0, h1, { leaf: h1 / 1.2, pot: false, y0: -1.3 }),
    ...seedling('cp-s2', -2.2, h2, { leaf: h2 / 1.2, pot: false, y0: -1.3 }),
    ...lantern('cp-lamp', [-3.0, 1.5, 0.2], { fl: timing ? 0.6 : clamp01(d * 1.6) }),
    ...hanger('cp-lamp-hg', [-3.0, 2.235, 0.2], { side: -1.0 }),
    ...boardBehind('cp-pb', { x: [MX0 - 0.2, MX0 + MW + 0.2], y: [MY0 - 0.2, MY0 + MH * 0.75 + 0.1], z: 0.0, to: 5 }),
    { id: 'cp-ax', kind: 'tubes', material: 'iron', channel: 1, paths: [[[MX0, MY0 + MH * 0.75, 0.1], [MX0, MY0, 0.1], [MX0 + MW, MY0, 0.1]]], thick: 0.02, straight: true, g: 40, to: 5 },
    curve('cp-c1', (u) => sampleAt(V.BLOCK_RUN, 'x1', u), { x0: 0, x1: Math.max(0.05, t), n: 50, map: mapB, material: 'leaf', thick: 0.03, to: 5 }),
    curve('cp-c2', (u) => sampleAt(V.BLOCK_RUN, 'x2', u), { x0: 0, x1: Math.max(0.05, t), n: 50, map: mapB, material: 'chalk', thick: 0.03, to: 5 }),
    { id: 'cp-th', kind: 'bar', material: 'rust', channel: 1, a: mapB(0, V.BLOCK_THETA), b: mapB(12, V.BLOCK_THETA), thick: 0.012, g: 30, to: 5 },
    ...slate('cp-sl', [2.6, 1.85, -0.3], [
      { text: '1. capacity shared (normalised)' },
      { text: '2. reinforcer amplifies itself' },
      { text: '3. so the other is pushed down' },
    ], { h: 0.19 }),
  ];
}, (l, end) => {
  const t = tOf(l);
  return [
    lab('v', `t = ${V.f2(t)}: ${f3(sampleAt(V.BLOCK_RUN, 'x1', t))} and ${f3(sampleAt(V.BLOCK_RUN, 'x2', t))}`, [MX0 + MW / 2, MY0 - 0.35, 0.3], { tone: 'gold', size: 'xs', alpha: win(l, 4.8, 5.4, 16.8, 17.2) }),
    lab('th', 'too faint to sample: 0.25', [MX0 + MW - 0.4, MY0 + 0.25 * MH + 0.2, 0.3], { tone: 'ember', size: 'xs', alpha: win(l, 13.2, 13.8, 16.8, 17.2) }),
    lab('tm', 'timing (interval 1): the earlier cue grows first and samples while the US rises', [0, 2.75, 0], { tone: 'gold', size: 'xs', alpha: win(l, 21.6, 22.2, 25.4, 25.8) }),
    lab('brk', 'plants grow for days and use up soil; these cells normalise by inhibition in milliseconds', [0, 2.75, 0], { tone: 'dim', size: 'xs', alpha: end(25.8) }),
  ];
});

// ---- polyvalent-orbitofrontal: the lock ----------------------------------------------------------------------------------
const polyvalentSet = set('po', (l) => {
  const k1 = l < 8.8 ? 0 : l < 11 ? win(l, 8.9, 9.6) : l < 13 ? 0 : win(l, 13.2, 14.0);
  const k2 = l < 11 ? 0 : win(l, 11.0, 11.6) * (l < 13 ? 1 : 1);
  const both = l > 13.2;
  const out = [
    floor('po-floor'),
    ...lock('po-lk', [-2.4, -0.6, 0], both ? k1 : k1 * (l < 11 ? 1 : 0), both ? k2 : k2),
    { id: 'po-lk-stand', kind: 'slab', material: 'stone', channel: 1, tint: '#4a4540', pos: [-2.4, (-1.1 + FT) / 2, 0], size: [1.0, -1.1 - FT, 0.4], g: 40 },
    ...plaqueOn('po-pk1', [-3.3, -1.6, 0.6], 'object', { h: 0.16, from: 2 }),
    ...plaqueOn('po-pk2', [-1.5, -1.6, 0.6], 'incentive', { h: 0.16, from: 2 }),
    ...slate('po-sl', [2.4, 1.0, -0.3], [
      { text: `object alone:     ${f3(V.LOCK_CASES.object)} < 1.2`, from: 2 },
      { text: `incentive alone:  ${f3(INCENTIVE_ALONE)} < 1.2`, from: 2 },
      { text: `both:             ${f3(V.LOCK_CASES.both)} ≥ 1.2`, from: 3 },
    ], { h: 0.2, from: 2, to: 5 }),
    ...slate('po-s2', [2.4, 1.0, -0.3], [
      { text: 'Aplysia (Buonomano, Baxter, Byrne 1990):' },
      { text: 'SN ⇄ IN: mutual inhibition, capacity' },
      { text: 'SN → FC ← US;  FC → SN: the loop' },
    ], { h: 0.2, from: 5 }),
  ];
  return out;
}, (l, end) => [
  lab('lump', 'lumped: the cue could act before its value returns', [-2.4, 1.6, 0.4], { tone: 'light', size: 'xs', alpha: win(l, 0.8, 1.4, 4.2, 4.6) }),
  lab('two', 'first stage: inferotemporal · second: orbitofrontal', [-2.4, 1.6, 0.4], { tone: 'gold', size: 'xs', alpha: win(l, 4.8, 5.4, 8.4, 8.8) }),
  lab('open', 'opens: and feedback brightens the first stage', [-2.4, 1.6, 0.4], { tone: 'gold', size: 'xs', alpha: win(l, 14.2, 14.8, 16.8, 17.2) }),
  lab('data', 'Rolls; Baxter 2000; Schoenbaum 2003; Roesch and Olson 2004', [-2.4, 1.6, 0.4], { tone: 'light', size: 'xs', alpha: win(l, 17.4, 18.0, 21.0, 21.4) }),
  lab('brk', 'keys are all or none; real inputs are graded and multiply', [-2.4, 1.6, 0.4], { tone: 'dim', size: 'xs', alpha: end(25.8) }),
]);

export function makeEpisode({ glyph, n } = {}) {
  return makeDive({ play: PLAY, sets: { 'classical-conditioning': classical, 'secondary-conditioning': secondary, 'cogem-produces': produces, 'polyvalent-orbitofrontal': polyvalentSet }, credit: CREDIT, index: INDEX, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });
}
export { cloud, trace };
