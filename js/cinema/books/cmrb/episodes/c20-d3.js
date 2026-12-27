/**
 * Film c20, deep dive 3: "Dopamine, calcium spectra and basal ganglia gating" (plan: coverage/s6.json c20d3, clusters ch15.N,
 * ch15.O, ch15.P). It branches from the scene "sluice-blocks".
 *   snc-reward-1    a canal lock that learns to pre-release water: the SNc's two pathways (ch15.N.1)
 *   snc-reward-2    bursts teach, dips unteach, until the timed weir matches the inflow (ch15.N.2)
 *   snc-reward-3    Schultz's recordings and the five further conditions (ch15.N.3)
 *   ancient-calcium a fuse of clusters popping in turn: calcium units in HeLa cells (ch15.O.1-O.3)
 *   basal-ganglia   a sluice over a tipping bucket: gates, rhythm, gaits and saccade staircases (ch15.P.1-P.3)
 * The book prints no equations for the SNc filter, the calcium units or FOVEATE: all three are our toys
 * (js/core/cmrb/timing.js sncFilter, c20-gates.js calciumWave and staircase), labelled on screen.
 */
import { makeDive, indexOf, part } from '../../../dive-kit.js';
import { G, A } from '../palettes/kit.js';
import { set, lab, win, ease, clamp01, floor, FLOOR_Y, board, word, cam, chart, plot, marker, ticks, trail, cloud, flame, FLAT } from './c20-kit.js';
import * as V from './c20-values.js';
import { phonedAt } from './c04-parts.js';
import { sncFilter } from '../../../../core/cmrb/timing.js';
import { calciumWave, staircase } from '../../../../core/cmrb/c20-gates.js';
import { PROOFS as ALL } from './c20-rigor.js';
import { shots } from './c20-play.js';

const { f1, f3, f4, list } = V;
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));

const PROBE_M = [0, 0.5, 1, 1.5, 2];
const SNC = sncFilter([{ trials: 40, mag: 1 }, ...PROBE_M.map((mag) => ({ trials: 1, mag, learn: false }))]);
const TRAIN = SNC[0]; const PROBE = SNC.slice(1).map((b) => b[0]);
const UP = sncFilter([{ trials: 40, mag: 1 }, { trials: 40, mag: 1.5 }])[1];
const DOWN = sncFilter([{ trials: 40, mag: 1 }, { trials: 40, mag: 0.5 }])[1];
const OMIT = PROBE[0];
const CA = [1, 2, 4, 8].map((m) => calciumWave({ m }));
const SC = staircase({ u: 2, T: 1.2 }); const SC1 = staircase({ u: 2, T: SC.charge + 0.06 });

export const PLAY = Object.freeze({
  id: 'c20d3',
  title: 'Dopamine, calcium spectra and basal ganglia gating',
  scenes: [
    {
      id: 'snc-reward-1', dur: 26, title: 'A canal that learns to pre-release water',
      beats: [
        { at: 0.4, say: 'SNc dopamine cells broadcast a Now Print when a reward surprises.', concept: 'dopamine bursts and dips' },
        { at: 4.6, say: 'An unlearned reward: hypothalamus to PPTN to SNc, and a burst.' },
        { at: 8.8, say: 'Cues learn an excitatory route through ventral striatum: they burst it too.' },
        { at: 13.0, say: 'Cues also drive a striosomal spectrum, f·y·Z: timed inhibition of SNc.' },
        { at: 17.2, say: `First pairing, our toy: burst ${f3(TRAIN[0].burst)}, net excitation ${f4(TRAIN[0].net)}.` },
        { at: 21.4, say: 'Z grows when its gated signal meets a burst, and shrinks at a dip.' },
      ],
      camera: phonedAt([cam(0, [0.0, 1.4, 9.6], [0, -0.2, 0], 10), cam(13, [0.5, 1.6, 9.0], [0.3, -0.2, 0], 10), cam(26, [0.0, 1.5, 9.8], [0, -0.2, 0], 10.5)], [[0, [-2.27, 0.2, 0], 5.3], [13.7, [2.77, 0.2, 0], 4.4]]),
      shots: shots(6),
      model: { text: [[0, 'our toy (the book prints no equations)'], [4.6, 'our d = US − Σ gⱼ Zⱼ, dZⱼ/dt = 60·gⱼ·d'], [13, 'our reward 0.05 s at 0.5 s']], up: 0.86 },
    },
    {
      id: 'snc-reward-2', dur: 26, title: 'Bursts teach, dips unteach',
      beats: [
        { at: 0.4, say: 'The striosomal sum inhibits SNc; extra reward bursts it and teaches more.' },
        { at: 4.6, say: 'Too little reward dips SNc, and the dip unteaches.' },
        { at: 8.8, say: `Over 40 pairings the net falls from ${f4(TRAIN[0].net)} to ${f4(TRAIN[39].net)}.` },
        { at: 13.0, say: `Raise the reward to 1.5: residue ${f4(UP[0].net)}, learned down to ${f4(UP[39].net)}.` },
        { at: 17.2, say: `Lower it to 0.5: a net dip, ${f4(DOWN[0].net)}, learned back to ${f4(DOWN[39].net)}.` },
        { at: 21.4, say: 'Negative feedback in timing and size: the Now Print ends itself.' },
      ],
      camera: phonedAt([cam(1.6, [0.0, 1.4, 9.6], [0, -0.2, 0], 10), cam(13, [0.5, 1.4, 9.2], [0.3, -0.2, 0], 10), cam(26, [0.0, 1.4, 9.8], [0, -0.2, 0], 10.5)], [[0, [-2.33, 0.2, 0], 5.3], [13.7, [2.77, 0.2, 0], 4.4]]),
      shots: shots(6),
      model: { text: [[0, 'our toy SNc filter on the 60-site spectrum'], [8.8, 'our net = ∫ d over the reward window']], up: 0.86 },
    },
    {
      id: 'snc-reward-3', dur: 26, title: 'Bursts, silences and dips',
      beats: [
        { at: 0.4, say: 'Schultz 1993: before learning, the burst comes at the juice.' },
        { at: 4.6, say: 'After learning: a burst at the light, nothing at the juice.' },
        { at: 8.8, say: `Omit the juice: a dip when it was due. Our net: ${f4(OMIT.net)}.` },
        { at: 13.0, say: 'A late reward: a dip at the predicted time, then a burst.' },
        { at: 17.2, say: 'An early reward: a burst and no dip; the cue leaves working memory.' },
        { at: 21.4, say: 'Random timing spreads the inhibition: a Mexican hat around the spike.' },
      ],
      camera: phonedAt([cam(1.6, [0.0, 1.4, 9.6], [0, -0.2, 0], 10), cam(13, [0.5, 1.4, 9.2], [0.3, -0.2, 0], 10), cam(26, [0.0, 1.4, 9.8], [0, -0.2, 0], 10.5)], [[0, [-2.27, 0.2, 0], 5.3], [13.7, [2.77, 0.2, 0], 4.4]]),
      shots: shots(6),
      model: { text: [[0, 'our toy SNc filter after 40 pairings'], [8.8, 'our toy: probes do not learn']], up: 0.86 },
    },
    {
      id: 'ancient-calcium', dur: 26, title: 'A fuse of popping clusters',
      beats: [
        { at: 0.4, say: 'HeLa cells, grown from Henrietta Lacks\'s tumour in 1951, store calcium in units.' },
        { at: 4.6, say: 'Histamine pops units locally; in sequence they sum into a wave.' },
        { at: 8.8, say: `Our toy: 1, 2, 4, 8 units peak at ${list(CA.map((c) => c.peak))}.` },
        { at: 13.0, say: 'Recruiting more units grades the amplitude, as rates grade a spectrum.' },
        { at: 17.2, say: 'Puffs in frog oocytes, sparks in heart muscle: local quantal release.' },
        { at: 21.4, say: 'None of them learns. How evolution added weights is still open.' },
      ],
      camera: phonedAt([cam(1.6, [-0.4, 0.8, 9.0], [-0.4, -0.3, 0], 10), cam(13, [0.6, 1.0, 9.2], [0.4, -0.2, 0], 10), cam(26, [0.0, 1.0, 9.8], [0, -0.2, 0], 10.5)], [[0, [-2.6, 0.2, 0], 5.0], [9.5, [2.6, 0.2, 0], 4.8], [13.7, [-2.6, 0.2, 0], 5.0], [17.9, [2.6, 0.2, 0], 4.8]]),
      shots: shots(6),
      model: { text: [[0, 'our toy: unit pulse (t/τ)·exp(1 − t/τ)'], [8.8, 'our τ = 0.15 s, units 0.1 s apart']], up: 0.86 },
    },
    {
      id: 'basal-ganglia', dur: 26, title: 'A sluice over a tipping bucket',
      beats: [
        { at: 0.4, say: 'SNr and GPi gates let thought, feeling and movement proceed, loop by loop.', concept: 'basal ganglia gating' },
        { at: 4.6, say: 'Ellias and Grossberg 1975: slow inhibition or more arousal makes rhythm.' },
        { at: 8.8, say: 'Gait generators: raise GO and a cat walks, trots, paces, gallops.' },
        { at: 13.0, say: 'FOVEATE runs four phases: rest, charge, burst, shutdown.' },
        { at: 17.2, say: `Our tipping bucket: a held input of 2 gives ${SC.count} saccades in 1.2 s.` },
        { at: 21.4, say: 'A gate left open repeats the saccade: a staircase, as Schiller and Stryker saw.' },
      ],
      camera: phonedAt([cam(1.6, [0.0, 1.2, 9.6], [0, 0.0, 0], 10), cam(13, [0.5, 1.2, 9.2], [0.3, 0.0, 0], 10), cam(26, [0.0, 1.2, 9.8], [0, 0.0, 0], 10.5)], [[0, [-3.0, 0.2, 0], 4.0], [17.8, [2.6, 0.2, 0], 4.8]]),
      shots: shots(6),
      model: { text: [[0, 'our toy: dL/dt = u − 2L'], [8.8, 'our burst at L = 0.5 for 0.05 s'], [17.2, 'our burst: 10 degrees, then reset']], up: 0.86 },
    },
  ],
});

export const INDEX = indexOf(PLAY);
export const CREDIT = Object.freeze({
  text: 'After Stephen Grossberg, Conscious Mind, Resonant Brain (2021), Chapter 15; on Wikipedia, substantia nigra, reward prediction error, HeLa, calcium sparks and saccade (CC BY-SA 4.0)',
  href: 'https://en.wikipedia.org/wiki/Reward_system',
  note: 'Our own words and drawings; no text or figure of the book is reproduced. The book prints no equations for the SNc filter, the calcium units or FOVEATE: the numbers come from our toys in js/core/cmrb (timing, c20-gates), labelled on screen.',
});

export const ANCHORS = G('Canal and fuse', A('weir', 'a low dam whose clockwork opens it as the boat is due'), A('fuse', 'a cord that lights clusters one after another'), A('bead', 'a cluster that pops alone, a unit of release'), A('lever', 'opens a sluice onto the tipping bucket'));

export const CAST = Object.freeze([
  part('the SNc reward expectation filter', 'canal', 'water', 'snc-reward-1', 'excitation from the reward against timed striosomal inhibition, the difference a burst or a dip', 'a canal whose overflow spouts when inflow beats the timed outflow and sinks when it falls short',
    'c20d3.snc-reward-1', 'Water integrates; spikes do not. The spout stands for a firing rate.'),
  part('timed striosomal inhibition', 'weir', 'iron', 'snc-reward-2', 'learned weights Z_j that cancel the reward when and as much as it comes', 'a weir whose clockwork learns to open as the boat is due, by as much as it brings',
    'c20d3.snc-reward-2', 'A weir is set by hand; the striosomal weights are set by the bursts and dips themselves.'),
  part('discrete calcium units', 'fuse', 'thread', 'ancient-calcium', 'units released in sequence and summed into a graded wave', 'a fuse lighting clusters one after another, their glow travelling and summing',
    'c20d3.ancient-calcium', 'Stores refill and nothing burns away; and these cells do not learn.'),
  part('a gated rhythm', 'bucket', 'iron', 'basal-ganglia', 'a charge-burst-reset loop released by an open basal ganglia gate', 'a tipping bucket under a sluice, filling, tipping and resetting while the sluice is open',
    'c20d3.basal-ganglia', 'The sluice only permits; the rhythm lives in the bucket, as a gate only disinhibits.'),
]);
export const PROOFS = ALL;

// ---- the canal (three scenes share it) ----------------------------------------------------------------------------------------
/** A canal with a cue boat, a spout (SNc) and a weir, the spout's strength s (burst > 0, dip < 0) and the weir's opening w. */
function canal(prefix, { boat = 0, spout = 0, weir = 0 }) {
  const lev = FLOOR_Y + 0.45 + 0.25 * Math.min(0, spout);
  const out = [floor(`${prefix}-floor`),
    { id: `${prefix}-wl`, kind: 'slab', material: 'stone', channel: 1, tint: '#6f675c', pos: [-2.2, FLOOR_Y + 0.4, -0.75], size: [5.0, 0.8, 0.2], g: 80, k: 0.45 },
    { id: `${prefix}-wa`, kind: 'water', material: 'water', channel: 2, pos: [-2.2, lev, 0.0], radius: 1.5, ripples: 2, g: 300, k: 0.9 },
    { id: `${prefix}-wr-p`, kind: 'slab', material: 'iron', channel: 1, pos: [-0.6, FLOOR_Y + 0.3 + 0.5 * clamp01(weir), 0], size: [0.12, 0.6, 1.2], g: 40 },
    // the winch that lifts the weir sits on the wall: a bracket and an axle hold its wheel
    { id: `${prefix}-ck`, kind: 'gear', material: 'iron', channel: 2, pos: [-0.6, FLOOR_Y + 0.99, -0.75], radius: 0.18, teeth: 10, angle: 4 * weir, thick: 0.06, g: 30 },
    { id: `${prefix}-ck-br`, kind: 'bar', material: 'iron', channel: 1, a: [-0.6, FLOOR_Y + 0.8, -0.81], b: [-0.6, FLOOR_Y + 0.99, -0.81], thick: 0.04, g: 8 },
    { id: `${prefix}-ck-ax`, kind: 'bar', material: 'iron', channel: 1, a: [-0.6, FLOOR_Y + 0.99, -0.83], b: [-0.6, FLOOR_Y + 0.99, -0.69], thick: 0.025, g: 6 },
    { id: `${prefix}-sp`, kind: 'bar', material: 'brass', channel: 1, a: [0.1, FLOOR_Y, 0.4], b: [0.1, FLOOR_Y + 0.9, 0.4], thick: 0.06, g: 20 },
  ];
  if (spout > 0.03) out.push({ id: `${prefix}-sw`, ...trail('water', [[0.1, FLOOR_Y + 0.9, 0.4], [0.1, FLOOR_Y + 0.9 + 1.2 * Math.min(1, spout), 0.4]], { g: Math.round(30 + 120 * Math.min(1, spout)), jitter: 0.05 }) });
  if (boat > 0.02) out.push({ id: `${prefix}-bt-h`, kind: 'slab', material: 'brass', channel: 1, pos: [-4.4 + 2.0 * boat, lev + 0.1, 0.2], size: [0.5, 0.12, 0.25], g: 20, float: 'a boat afloat on the canal' });
  out.push(word(`${prefix}-ls`, 'SNc', [0.1, FLOOR_Y + 1.15, 0.5], { h: 0.15, ink: 'gold' }));
  out.push(word(`${prefix}-lw`, 'striosomes', [-0.6, FLOOR_Y + 1.45, -0.55], { h: 0.13, ink: 'chalk' }));
  return out;
}

const snc1 = set('s1', (l) => {
  const cyc = (l % 6) / 6; const reward = win(cyc, 0.55, 0.6, 0.7, 0.75);
  const out = canal('s1', { boat: l > 8.8 ? cyc : 0, spout: reward * TRAIN[0].burst, weir: 0 });
  out.push(...board('s1-pw', [2.6, 0.9, -0.5], [
    'US → I(R) (LH) → PPTN (W(RP)) → SNc (W(PD))',
    'US teaches S (W(RS)); CSᵢ → Iᵢ Wᵢₛ → S',
    'CSᵢ → spectrum xᵢⱼ → Gᵢⱼ Yᵢⱼ Zᵢⱼ ⊣ SNc',
    `trial 1: burst ${f3(TRAIN[0].burst)}, net ${f4(TRAIN[0].net)}`,
  ], { h: 0.13, froms: [1, 2, 3, 4], from: 1 }));
  return out;
}, (l, end) => [
  lab('now', 'a surprise: the spout overflows (a burst)', [0.1, 1.1, 0.6], { tone: 'gold', size: 'xs', alpha: win(l, 4.8, 5.4, 8.2, 8.8) }),
  lab('brk', 'water integrates, spikes do not: spout = a rate', [0.8, 2.75, 0.2], { tone: 'dim', size: 'xs', alpha: end(22.0) }),
]);

const NETS = TRAIN.map((t, k) => [k + 1, t.net]);
const snc2 = set('s2', (l) => {
  const k = clamp(Math.floor((l - 6) / 0.3), 0, 39); const tr = TRAIN[k];
  const out = canal('s2', { boat: 0.5, spout: (tr.net / TRAIN[0].net) * 0.8, weir: k / 39 });
  const ch = chart('s2-ch', [2.6, 0.75, -0.6], 4.0, 2.2, { T: 40, vmax: TRAIN[0].net * 1.05, from: 1 });
  out.push(...ch.pieces, plot('s2-n', ch.map, NETS.slice(0, Math.max(2, k + 1)), { mat: 'gold', from: 1 }));
  out.push(...ticks('s2-tk', ch.map, [1, 10, 20, 30, 40], { from: 1, fmt: (t) => `${t}` }));
  out.push(word('s2-cn', 'net excitation around the reward, trial by trial', [2.6, 1.98, -0.48], { h: 0.12, ink: 'chalk', from: 1 }));
  out.push(...board('s2-bd', [2.6, -1.3, -0.4], [
    `reward 1.5: ${f4(UP[0].net)} → ${f4(UP[39].net)}`,
    `reward 0.5: ${f4(DOWN[0].net)} → ${f4(DOWN[39].net)}`,
  ], { h: 0.14, froms: [3, 4], from: 3 }));
  return out;
}, (l, end) => [
  lab('weir', 'the weir learns to open as the boat is due', [-0.6, 0.7, 0.6], { tone: 'gold', size: 'xs', alpha: win(l, 9.0, 9.6, 12.6, 13.2) }),
  lab('brk', 'a weir is set by hand; these by bursts and dips', [0.8, 2.75, 0.2], { tone: 'dim', size: 'xs', alpha: end(22.0) }),
]);

const snc3 = set('s3', (l) => {
  const phase = l < 4.6 ? 0 : l < 8.8 ? 1 : 2;
  const spout = phase === 0 ? TRAIN[0].burst : phase === 1 ? PROBE[2].net / TRAIN[0].net * 0.3 : OMIT.net / TRAIN[0].net;
  const out = canal('s3', { boat: 0.6, spout: spout * win(l % 4.2, 1.6, 2.0, 2.8, 3.2), weir: phase === 0 ? 0 : 1 });
  out.push(...board('s3-pr', [2.6, 0.8, -0.5], [
    'probe after 40 pairings     net',
    ...PROBE.map((p, k) => `reward ${String(PROBE_M[k]).padEnd(4)}               ${f4(p.net)}`),
  ], { h: 0.13, from: 2, to: 3 }));
  out.push(...board('s3-ab', [2.6, 0.8, -0.5], [
    'A earliest consistent predictor fires',
    'B weak firing to both while learning',
    'C late reward: dip, then burst',
    'D early reward: burst, no dip',
    'E random timing: a Mexican hat',
  ], { h: 0.13, froms: [3, 3, 3, 4, 5], from: 3 }));
  return out;
}, (l, end) => [
  lab('omit', 'nothing arrives: the open weir drains it (a dip)', [-1.4, 0.7, 0.6], { tone: 'light', size: 'xs', alpha: win(l, 9.0, 9.6, 12.6, 13.2) }),
  lab('brk', 'water integrates, spikes do not', [0.8, 2.75, 0.2], { tone: 'dim', size: 'xs', alpha: end(22.0) }),
]);

// ---- ancient-calcium ------------------------------------------------------------------------------------------------------------
const FX = (j) => -4.4 + j * 0.42; const FY = FLOOR_Y + 0.35;
const calcium = set('ca', (l) => {
  const m = l < 13 ? 8 : 4; const tm = ((l - 2) % 6) / 6 * (CA[3].sum.length * CA[3].dt);
  const out = [floor('ca-floor'),
    { id: 'ca-bn', kind: 'slab', material: 'stone', channel: 1, tint: '#4b4540', pos: [-2.6, FLOOR_Y + 0.15, 0], size: [4.4, 0.3, 0.8], g: 60, k: 0.4 },
    { id: 'ca-fu', kind: 'tubes', material: 'thread', channel: 2, paths: [[[FX(0) - 0.2, FY, 0], [FX(9) + 0.2, FY, 0]]], thick: 0.025, g: 80, straight: true },
    { id: 'ca-bd', kind: 'spheres', material: 'gold', channel: 3, radius: 0.08, points: Array.from({ length: 10 }, (_, j) => [FX(j), FY + 0.06, 0]), g: 40 },
  ];
  for (let j = 0; j < m; j++) {
    const u = CA[0].unit(tm - j * 0.1);
    if (u > 0.15) out.push({ id: `ca-p${j}`, ...flame([FX(j), FY + 0.15, 0], { g: Math.round(30 + 60 * u), h: 0.1 + 0.25 * u, w: 0.06 }) });
  }
  const ch = chart('ca-ch', [2.6, 0.75, -0.6], 4.0, 2.2, { T: 1.9, vmax: CA[3].peak * 1.05, from: 2 });
  const c8 = Array.from({ length: 77 }, (_, k) => { const t = (1.9 * k) / 76; const kk = Math.min(CA[3].sum.length - 1, Math.round(t / CA[3].dt)); return [t, CA[3].sum[kk]]; });
  const c4 = Array.from({ length: 77 }, (_, k) => { const t = (1.9 * k) / 76; const kk = Math.min(CA[2].sum.length - 1, Math.round(t / CA[2].dt)); return [t, CA[2].sum[kk]]; });
  out.push(...ch.pieces, plot('ca-8', ch.map, c8, { mat: 'gold', from: 2 }), plot('ca-4', ch.map, c4, { mat: 'chalk', from: 3 }));
  out.push(...ticks('ca-tk', ch.map, [0, 0.5, 1, 1.5], { from: 2, fmt: (t) => `${t} s` }));
  out.push(word('ca-cn', 'summed calcium: 8 units (gold), 4 units (chalk)', [2.6, 1.98, -0.48], { h: 0.12, ink: 'chalk', from: 2 }));
  out.push(...board('ca-bd', [2.6, -1.3, -0.4], [
    `units 1, 2, 4, 8: peaks ${list(CA.map((c) => c.peak))}`,
    `at ${list(CA.map((c) => c.at))} s`,
  ], { h: 0.14, from: 2, to: 4 }));
  out.push(...board('ca-ev', [2.6, -1.3, -0.4], [
    'IP3-sensitive stores; Bootman and Berridge 1996',
    'puffs (Xenopus), sparks (heart): none learn',
  ], { h: 0.13, from: 4 }));
  return out;
}, (l, end) => [
  lab('wave', 'each cluster pops alone; the glow travels as one', [-2.6, 0.6, 0.5], { tone: 'gold', size: 'xs', alpha: win(l, 5.0, 5.6, 8.4, 9.0) }),
  lab('fewer', 'fewer clusters lit: a dimmer flash', [-2.6, 0.6, 0.5], { tone: 'light', size: 'xs', alpha: win(l, 13.4, 14.0, 16.6, 17.2) }),
  lab('brk', 'stores refill, nothing burns; these do not learn', [0.8, 2.75, 0.2], { tone: 'dim', size: 'xs', alpha: end(22.0) }),
]);

// ---- basal-ganglia ----------------------------------------------------------------------------------------------------------
const EYE = Array.from({ length: 97 }, (_, k) => { const t = (1.2 * k) / 96; return [t, SC.eye(t)]; });
const EYE1 = Array.from({ length: 97 }, (_, k) => { const t = (1.2 * k) / 96; return [t, SC1.eye(t)]; });
const basal = set('bg', (l) => {
  const tm = ((l - 1) % 6) / 5; const T = Math.min(1.2, Math.max(0, tm * 1.2));
  // the bucket's charge L(t) within the current cycle, from the staircase timing
  const on = SC.onsets.filter((o) => o <= T); const last = on.length ? on.at(-1) + 0.05 : 0;
  const L = T < last ? 0 : (2 / 2) * (1 - Math.exp(-2 * (T - last))); const tip = on.length && T - on.at(-1) < 0.05 ? 1 : 0;
  const out = [floor('bg-floor'),
    { id: 'bg-fr', kind: 'tubes', material: 'wood', channel: 1, paths: [[[-3.6, FLOOR_Y, 0], [-3.6, FLOOR_Y + 1.8, 0]], [[-1.6, FLOOR_Y, 0], [-1.6, FLOOR_Y + 1.8, 0]], [[-3.6, FLOOR_Y + 1.8, 0], [-1.6, FLOOR_Y + 1.8, 0]]], thick: 0.06, g: 80, straight: true },
    { id: 'bg-sl-p', kind: 'slab', material: 'iron', channel: 1, pos: [-2.6, FLOOR_Y + 2.0 + (l > 3 ? 0.25 : 0), 0], size: [0.6, 0.35, 0.3], g: 40 },
    // the sluice slides between two iron guides on the frame; the bucket tips on an axle across it
    { id: 'bg-gd', kind: 'tubes', material: 'iron', channel: 1, paths: [[[-2.93, FLOOR_Y + 1.8, 0], [-2.93, FLOOR_Y + 2.6, 0]], [[-2.27, FLOOR_Y + 1.8, 0], [-2.27, FLOOR_Y + 2.6, 0]]], thick: 0.04, g: 30, straight: true },
    { id: 'bg-ax', kind: 'bar', material: 'iron', channel: 1, a: [-3.6, FLOOR_Y + 0.9, 0], b: [-1.6, FLOOR_Y + 0.9, 0], thick: 0.03, g: 20 },
    { id: 'bg-bk-b', kind: 'bowl', material: 'iron', channel: 1, pos: [-2.6, FLOOR_Y + 0.9, 0], rot: [0, 0, tip ? 1.8 : 0.3 * L], radius: 0.35, depth: 0.3, g: 60 },
  ];
  if (l > 3) out.push({ id: 'bg-in', ...trail('water', [[-2.6, FLOOR_Y + 1.85, 0], [-2.6, FLOOR_Y + 1.05, 0]], { g: 50, jitter: 0.02 }) });
  if (L > 0.05 && !tip) out.push({ id: 'bg-lv', kind: 'water', material: 'water', channel: 2, pos: [-2.6, FLOOR_Y + 0.75 + 0.25 * L, 0], radius: 0.12 + 0.2 * L, ripples: 1, g: 40 });
  ['OPN', 'LLBN', 'EBN', 'IBN'].forEach((w, k) => out.push(word(`bg-w${k}`, w, [-4.3, FLOOR_Y + 0.4 + 0.4 * k, 0.3], { h: 0.14, ink: 'chalk', from: 3 })));
  const ch = chart('bg-ch', [2.6, 0.75, -0.6], 4.0, 2.2, { T: 1.2, vmax: SC.eye(1.2) * 1.05, from: 4 });
  out.push(...ch.pieces, plot('bg-e1', ch.map, EYE1, { mat: 'chalk', from: 4 }), plot('bg-e', ch.map, EYE.filter(([t]) => t <= Math.max(0.05, T)), { mat: 'gold', from: 4 }));
  out.push(...ticks('bg-tk', ch.map, [0, 0.4, 0.8, 1.2], { from: 4, fmt: (t) => `${t} s` }));
  out.push(word('bg-cn', 'eye position: brief input (chalk), input held (gold)', [2.6, 1.98, -0.48], { h: 0.12, ink: 'chalk', from: 4 }));
  out.push(...board('bg-ph', [2.6, -1.3, -0.4], [
    'rest: OPN on · charge: LLBN builds, OPN off',
    'burst: EBN fires · shutdown: IBN resets LLBN',
  ], { h: 0.13, from: 3, to: 4 }));
  out.push(...board('bg-nm', [2.6, -1.3, -0.4], [
    `charge ${f3(SC.charge)} s + burst 0.05 s`,
    `held 1.2 s: ${SC.count} saccades, eye at ${f1(SC.eye(1.2))}°`,
  ], { h: 0.14, from: 4 }));
  out.push(...board('bg-ga', [1.2, 2.0, -1.4], ['cat: walk → trot → pace → gallop', 'human: walk → run · elephant: amble → walk'], { h: 0.13, from: 2, to: 3 }));
  return out;
}, (l, end) => [
  lab('sl', 'the sluice (SNr gate) only permits', [-2.6, 2.6, 0.3], { tone: 'light', size: 'xs', alpha: win(l, 1.0, 1.6, 4.2, 4.8) }),
  lab('ar', 'wider: the bucket cycles; a steady net, a rhythm', [-2.6, 2.6, 0.3], { tone: 'gold', size: 'xs', alpha: win(l, 5.0, 5.6, 8.4, 9.0) }),
  lab('brk', 'the sluice permits; the rhythm is in the bucket', [0.8, 2.75, 0.2], { tone: 'dim', size: 'xs', alpha: end(22.0) }),
]);

export function makeEpisode({ glyph, n } = {}) {
  return makeDive({ play: PLAY, sets: { 'snc-reward-1': snc1, 'snc-reward-2': snc2, 'snc-reward-3': snc3, 'ancient-calcium': calcium, 'basal-ganglia': basal }, credit: CREDIT, index: INDEX, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });
}
void ease; void cloud; void marker; void FLAT;
