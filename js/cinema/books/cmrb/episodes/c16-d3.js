/**
 * Film c16, deep dive 3: "Streams, chunks and speaker normalisation" (plan: coverage/s5.json c16d3, clusters ch12.M, N, P, Q).
 * It branches from the scene "harmonic-sieve".
 *   strip-maps            terraces with water channels: ARTSTREAM's strips and asymmetric competition (Au.streams)
 *   pitch-categories      glass pearls on a thread: item chunks against list chunks (our order codes)
 *   speaker-normalization a brass rail sliding three voices to one key: Peterson and Barney's "hot" (Au.normalizeToAnchor)
 *   normnet-artspeech     glass panes in an iron frame: NormNet's plates and anchor, and ARTSPEECH's second stream
 * Every number is computed (js/core/cmrb/audio.js, c16-toys.js) and rounded half up.
 */
import { makeDive, indexOf, part, P } from '../../../dive-kit.js';
import { A, G } from '../palettes/kit.js';
import * as V from './c16-values.js';
import * as Au from '../../../../core/cmrb/audio.js';
import * as T from '../../../../core/cmrb/c16-toys.js';
import { floor, slate, FY, set, lab, win, every, txt, ease, stepOf, logX, chainCams, camAt as cam } from './c16-kit.js';

const { f0, f1, f2, f3 } = V;
const grid = (...axes) => axes.reduce((acc, ax) => acc.flatMap((c) => ax.map((v) => [...c, v])), [[]]);
const near = (a, b, tol = 1e-9) => Math.abs(a - b) <= tol;

export const ANCHORS = G('Fields, beads and frames', A('weir', 'water held back or let through, terrace by terrace'), A('pearl', 'one bead recognised on its own'), A('ruler', 'a brass rail along which melodies slide to one key'), A('pane', 'a glass plate that shifts the light by its own amount'));

const S1 = V.STREAMS[0]; const S2 = V.STREAMS[1];
const vec = (v) => `(${v.map((x) => (Number.isInteger(x) ? String(x) : f1(x))).join(', ')})`;

export const PLAY = Object.freeze({
  id: 'c16d3',
  title: 'Streams, chunks and speaker normalisation',
  scenes: chainCams([
    {
      id: 'strip-maps', dur: 34, title: 'Terraces of channels',
      beats: [
        { at: 0.4, say: 'To hear several voices, one spectrum must reach several streams at once.' },
        { at: 4.6, say: 'ARTSTREAM: each frequency feeds a strip of copies, 1, 2, 3.' },
        { at: 8.8, say: 'Strip 1 outranks 2 and 3; 2 outranks 3: asymmetric competition.' },
        { at: 13.0, say: `Seven tones: strip 1 picks ${f0(S1.pitch)} Hz and keeps its ${S1.members.length} harmonics.` },
        { at: 17.2, say: 'Its top-down on-centre lifts them; its off-surround releases the rest.' },
        { at: 21.4, say: `Strip 2 takes the released ${S2.members.length}: ${f0(S2.pitch)} Hz. Two streams.` },
        { at: 25.6, say: 'So: continuity, sweeps that bounce, Steiger, and Deutsch\'s scale illusion.' },
        { at: 29.8, say: 'Water falls by gravity; streams form by inhibition, and may share.' },
      ],
      camera: [cam(0, [0.0, 4.2, 8.2], [0.0, -0.4, -0.6], 10.5), cam(17, [0.6, 3.8, 8.4], [0.2, -0.3, -0.6], 10.5), cam(34, [0.0, 4.2, 8.2], [0.0, -0.4, -0.6], 10.5)],
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }, { at: 13.1, dur: 1.0, stagger: 0.2 }, { at: 21.5, dur: 1.0, stagger: 0.2 }, { at: 29.9, dur: 1.0, stagger: 0.2 }],
      model: { text: 'our discrete strips: a claim band of 0.02 octave', up: 0.86 },
    },
    {
      id: 'pitch-categories', dur: 30, title: 'Pearls on a thread',
      beats: [
        { at: 0.4, say: 'A pitch category is an item chunk: one pattern, one brief window.' },
        { at: 4.6, say: 'Any steady sound pattern can be learned so, with ART to hold it.' },
        { at: 8.8, say: 'Timbre changes in time: sweeps, onsets, bands. It needs a list chunk.' },
        { at: 13.0, say: 'A list chunk needs a working memory: the sequence held at once.' },
        { at: 17.2, say: `Our toy: orders ABCD and DBCA give one item code, ${vec(V.ORDER_A.item)}.` },
        { at: 21.4, say: `List codes differ: ${vec(V.ORDER_A.list)} against ${vec(V.ORDER_B.list)}.` },
        { at: 25.6, say: 'Voice and instrument codes keep frequency; speech meaning lets it go.' },
      ],
      camera: [cam(0, [0.0, 1.2, 9.4], [0.0, 0.2, 0], 9.5), cam(15, [0.4, 1.4, 9.2], [0.2, 0.2, 0], 9.5), cam(30, [0.0, 1.2, 9.4], [0.0, 0.2, 0], 9.5)],
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }, { at: 13.1, dur: 1.0, stagger: 0.2 }, { at: 17.3, dur: 1.0, stagger: 0.2 }],
      model: { text: 'our list gradient 0.4, 0.3, 0.2, 0.1', up: 0.86 },
    },
    {
      id: 'speaker-normalization', dur: 30, title: 'A rail to one key',
      beats: [
        { at: 0.4, say: 'Babies, women and men speak in different ranges; meanings must not.' },
        { at: 4.6, say: 'Normalise after a stream is chosen, before meaning is read.' },
        { at: 8.8, say: 'The baby\'s own babble is normalised too, then mapped to its commands.' },
        { at: 13.0, say: '"Hot": men 730/1090, women 850/1220, children 1030/1370 Hz.' },
        { at: 17.2, say: `Raw second formants spread ${f3(V.PB_RAW)} octave across the three.` },
        { at: 21.4, say: `Counted from F1: ${V.PB_REL.map(f3).join(', ')} octave, spread ${f3(V.PB_NORM)}.` },
        { at: 25.6, say: 'Motor expectations, matched by ART, keep the imitative map stable for life.' },
      ],
      camera: [cam(0, [0.0, 1.3, 9.6], [0.0, 0.3, 0], 10), cam(15, [-0.4, 1.5, 9.4], [-0.2, 0.3, 0], 10), cam(30, [0.0, 1.3, 9.6], [0.0, 0.3, 0], 10)],
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }, { at: 13.1, dur: 1.0, stagger: 0.2 }, { at: 21.5, dur: 1.0, stagger: 0.2 }],
    },
    {
      id: 'normnet-artspeech', dur: 32, title: 'Panes in a frame',
      beats: [
        { at: 0.4, say: 'NormNet reuses the streaming circuit at the very next stage.' },
        { at: 4.6, say: 'Each part of a strip shifts frequency by a different amount: plates.' },
        { at: 8.8, say: 'Asymmetric competition picks an anchor; its plate sets the shift.' },
        { at: 13.0, say: 'On a log axis a scaled voice is simply a shifted voice.' },
        { at: 17.2, say: `Our twelve plates an octave: F1 picks plates ${V.PLATES.map((p) => p.k).join(', ')}.` },
        { at: 21.4, say: `Shifted F2 spreads ${f3(V.PLATE_SPREAD)} octave, against ${f3(V.PB_NORM)} unquantised.` },
        { at: 25.6, say: 'NormNet learned Peterson and Barney\'s vowels near human accuracy.' },
        { at: 29.0, say: 'ARTSPEECH keeps a second, unshifted stream: who is speaking.' },
      ],
      camera: [cam(0, [0.0, 1.2, 9.6], [0.0, 0.3, 0], 10), cam(16, [0.4, 1.4, 9.4], [0.2, 0.3, 0], 10), cam(32, [0.0, 1.2, 9.6], [0.0, 0.3, 0], 10)],
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }, { at: 13.1, dur: 1.0, stagger: 0.2 }, { at: 17.3, dur: 1.0, stagger: 0.2 }, { at: 29.1, dur: 1.0, stagger: 0.2 }],
      model: { text: 'our plates: twelve an octave from 500 Hz', up: 0.86 },
    },
  ]),
});

export const INDEX = indexOf(PLAY);
export const CREDIT = Object.freeze({
  text: 'After Stephen Grossberg, Conscious Mind, Resonant Brain (2021), Chapter 12; formant averages of Peterson and Barney (1952); on Wikipedia, Formant (CC BY-SA 4.0)',
  href: 'https://en.wikipedia.org/wiki/Formant',
  note: 'Our own words and drawings. The "hot" formant averages are Peterson and Barney\'s (1952); the discrete strips, the list gradient and the plates are toys of ours, labelled so. Every number is computed by js/core/cmrb (audio, c16-toys).',
});

// =============================================== strip maps ===============================================================
const KX = 3.2; const FX0 = 180; const LX0 = -3.7;
const fx = (f) => logX(f, FX0, LX0, KX);
const TER = [{ y: 0.6, z: -1.6 }, { y: 0.0, z: -0.4 }, { y: -0.6, z: 0.8 }];
const owner = (f) => (S1.members.includes(f) ? 0 : S2.members.includes(f) ? 1 : 2);
const stripSet = set('sm', (l) => {
  const k = stepOf(l, [0, 13.1, 21.5, 29.9]);
  return [
    floor('sm-floor', { size: [12, 0.06, 7] }),
    ...TER.map((t, i) => ({ id: `sm-ter${i}`, kind: 'slab', material: 'stone', channel: 1, tint: ['#6f6a62', '#625d56', '#55514b'][i], pos: [0.3, FY + 0.3 + t.y + 0.6, t.z], size: [8.6, 0.12, 1.1], g: 140 })),
    // every frequency runs down all three terraces (the strips); a gate on each terrace opens where that strip claims it
    ...V.MIX.flatMap((f, j) => TER.map((t, i) => {
      const open = (i === 0 && k >= 1 && owner(f) === 0) || (i === 1 && k >= 2 && owner(f) === 1);
      return { id: `sm-g${j}${i}`, kind: 'slab', material: 'iron', channel: 2, pos: [fx(f), FY + 0.5 + t.y + 0.6 + (open ? 0.42 : 0), t.z + 0.45], size: [0.12, 0.22, 0.04], g: 16, ...(open ? { tint: '#d9b25a' } : {}) };
    })),
    { id: 'sm-ch', kind: 'tubes', material: 'chalk', channel: 2, paths: V.MIX.map((f) => TER.map((t) => [fx(f), FY + 0.38 + t.y + 0.6, t.z])), thick: 0.012, g: 80 },
    { id: 'sm-w1', kind: 'spheres', material: 'glass', tint: '#6fc3ff', channel: 3, radius: 0.13, points: S1.members.map((f) => [fx(f), FY + 0.48 + TER[0].y + 0.6, TER[0].z]), g: 40, from: 1 },
    { id: 'sm-w2', kind: 'spheres', material: 'glass', tint: '#6fc3ff', channel: 3, radius: 0.13, points: S2.members.map((f) => [fx(f), FY + 0.48 + TER[1].y + 0.6, TER[1].z]), g: 40, from: 2 },
    ...V.MIX.map((f) => txt(`sm-f${f}`, String(f), [fx(f), FY + 0.22 + TER[2].y + 0.6 - (owner(f) === 1 ? 0.25 : 0), TER[2].z + 0.75 + (owner(f) === 1 ? 0.3 : 0)], { h: 0.13, ink: owner(f) === 1 ? 'gold' : 'chalk' })),
    txt('sm-p1', `strip 1: ${f0(S1.pitch)} Hz`, [-4.6, FY + 0.75 + TER[0].y + 0.6, TER[0].z], { h: 0.15, align: 'left', from: 1 }),
    txt('sm-p2', `strip 2: ${f0(S2.pitch)} Hz`, [-4.6, FY + 0.75 + TER[1].y + 0.6, TER[1].z], { h: 0.15, align: 'left', from: 2 }),
  ];
}, (l, end) => [
  lab('mx', `seven tones: ${V.MIX.join(', ')} Hz`, [0.3, FY + 2.4, -1.6], { tone: 'gold', size: 'xs', alpha: end(1.0) }),
  lab('as', 'strip 1 inhibits 2 and 3; strip 2 inhibits 3', [-3.6, FY + 0.2, 1.6], { tone: 'light', size: 'xs', alpha: win(l, 9.0, 9.6, 12.6, 13.0) }),
  lab('rel', 'released: what strip 1\'s off-surround turned away', [0.3, FY + 1.7, -0.4], { tone: 'light', size: 'xs', alpha: win(l, 17.4, 18.0, 25.2, 25.6) }),
  lab('brk', 'inhibition, not gravity; allocation is not always exclusive', [0.3, FY - 0.15, 1.6], { tone: 'ember', size: 'xs', alpha: end(30.1) }),
]);

// =============================================== pitch categories =========================================================
const ITEMS = ['A', 'B', 'C', 'D'];
const TINTS = ['#9fd0ff', '#ffcf4a', '#a8e6a1', '#ff9a7a'];
const pearlSet = set('pc', (l) => {
  const k = stepOf(l, [0, 13.1, 17.3]); const n = Math.min(4, Math.max(0, Math.floor((l - 1.0) / 2.2) + 1));
  const strung = ease((l - 13.4) / 2.0);
  const singles = Array.from({ length: n }, (_, i) => [-3.4 + i * 0.7, 1.4 - strung * 0.9, 0.2]);
  const bar = (id, x, y, v, tint, o = {}) => ({ id, kind: 'bar', material: 'gold', channel: 3, tint, a: [x, y, 0.2], b: [x, y + Math.max(0.03, v * 0.95), 0.2], thick: 0.11, g: 20, ...o });
  return [
    floor('pc-floor', { size: [12, 0.06, 5] }),
    ...singles.map((p, i) => ({ id: `pc-p${i}`, kind: 'spheres', material: 'glass', channel: 2, tint: TINTS[i], radius: 0.17, points: [p], g: 30 })),
    { id: 'pc-th', kind: 'tubes', material: 'thread', channel: 2, paths: [[[-3.8, 0.5, 0.2], [-1.0, 0.5, 0.2]]], thick: 0.02, straight: true, g: 40, from: 1 },
    ...ITEMS.map((ch, i) => txt(`pc-l${i}`, ch, [-3.4 + i * 0.7, 1.95 - strung * 0.9, 0.3], { h: 0.22 })),
    // the two codes on a stone board: item (all ones) and list (the gradient), for the two orders
    { id: 'pc-bd', kind: 'slab', material: 'stone', channel: 1, tint: '#2b2a30', pos: [2.4, 0.4, -0.4], size: [4.4, 2.6, 0.1], g: 160, from: 2 },
    ...[0, 1, 2, 3].map((i) => bar(`pc-ia${i}`, 0.8 + i * 0.32, -0.6, V.ORDER_A.item[i], TINTS[i], { from: 2 })),
    ...[0, 1, 2, 3].map((i) => bar(`pc-la${i}`, 2.6 + i * 0.32, -0.6, V.ORDER_A.list[i] * 2, TINTS[i], { from: 2 })),
    ...[0, 1, 2, 3].map((i) => bar(`pc-lb${i}`, 2.6 + i * 0.32, 0.55, V.ORDER_B.list[i] * 2, TINTS[i], { from: 2 })),
    txt('pc-ti', 'item code', [1.3, 1.45, -0.28], { h: 0.15, from: 2 }),
    txt('pc-tl', 'list codes', [3.1, 1.45, -0.28], { h: 0.15, from: 2 }),
    txt('pc-ab', 'ABCD', [4.2, -0.4, -0.28], { h: 0.13, ink: 'chalk', from: 2 }),
    txt('pc-db', 'DBCA', [4.2, 0.75, -0.28], { h: 0.13, ink: 'chalk', from: 2 }),
  ];
}, (l, end) => [
  lab('it', 'single pearls: item chunks, 10 to 100 ms each (our estimate)', [-2.4, 2.4, 0.2], { tone: 'light', size: 'xs', alpha: win(l, 1.0, 1.6, 12.6, 13.0) }),
  lab('ls', 'on a thread, in order: what a list chunk learns from', [-2.4, 1.2, 0.2], { tone: 'light', size: 'xs', alpha: win(l, 13.4, 14.0, 17.0, 17.4) }),
  lab('brk', 'real sounds blur into one another, and order is kept by brightness, not place', [0, FY - 0.25, 1.4], { tone: 'ember', size: 'xs', alpha: end(25.8) }),
]);

// =============================================== speaker normalisation ====================================================
const RX = (o) => -3.0 + 4.6 * (o / 1.6); // octaves above 500 Hz -> x
const oct = (f) => Math.log2(f / 500);
const SP = ['men', 'women', 'children']; const RAIL_Y = [1.0, 0.25, -0.5];
const speakSet = set('sn', (l) => {
  const slide = ease((l - 21.6) / 2.4);
  return [
    floor('sn-floor', { size: [12, 0.06, 5] }),
    ...RAIL_Y.map((y, i) => ({ id: `sn-rail${i}`, kind: 'bar', material: 'brass', channel: 1, a: [-3.4, y, 0], b: [2.2, y, 0], thick: 0.035, g: 40 })),
    ...RAIL_Y.map((y, i) => {
      const shift = slide * oct(V.PB_F1[i]);
      return { id: `sn-v${i}`, kind: 'spheres', material: 'glass', channel: 2, tint: ['#9fd0ff', '#ffcf4a', '#ff9a7a'][i], radius: 0.12, points: [[RX(oct(V.PB_F1[i]) - shift), y + 0.12, 0.05], [RX(oct(V.PB_F2[i]) - shift), y + 0.12, 0.05]], g: 30 };
    }),
    ...SP.map((s, i) => txt(`sn-t${i}`, s, [-4.4, RAIL_Y[i] + 0.1, 0.05], { h: 0.16, align: 'left' })),
    { id: 'sn-mark', kind: 'bar', material: 'gold', channel: 3, a: [RX(0), -0.8, 0.05], b: [RX(0), 1.4, 0.05], thick: 0.02, g: 20, from: 2 },
    { id: 'sn-peg', kind: 'grid', material: 'brass', channel: 1, pos: [-0.6, -1.35, 0.2], xs: [-1.6, -0.8, 0, 0.8, 1.6], ys: [-0.2, 0, 0.2], thick: 0.015, g: 60 },
    ...slate('sn-sl', [3.5, 1.75, -1.0], [
      { text: '"hot" (Peterson, Barney)' },
      { text: 'F1: 730, 850, 1030 Hz' },
      { text: 'F2: 1090, 1220, 1370 Hz' },
      { text: `raw F2 spread ${f3(V.PB_RAW)} oct`, from: 1 },
      { text: `from F1: spread ${f3(V.PB_NORM)} oct`, from: 2 },
    ], { h: 0.15 }),
  ];
}, (l, end) => [
  lab('ax', 'octaves above 500 Hz →', [RX(1.2), -0.95, 0.3], { tone: 'dim', size: 'xs', alpha: end(1.0) }),
  lab('pg', 'pegboard: the imitative map, normalised sounds to babbled commands', [-0.6, FY + 0.1, 0.8], { tone: 'light', size: 'xs', alpha: win(l, 9.0, 9.6, 12.6, 13.0) }),
  lab('sl', 'each voice slid so its F1 sits on the gold mark', [RX(0), 1.7, 0.2], { tone: 'gold', size: 'xs', alpha: end(21.8) }),
  lab('brk', 'a key change is one shift; vocal tracts only roughly so', [0, FY - 0.3, 1.4], { tone: 'ember', size: 'xs', alpha: end(24.6) }),
]);

// =============================================== NormNet and ARTSPEECH ====================================================
const FR = [-0.6, 0.4, 0]; const PW = 0.34; const NP = 16;
const normSet = set('nn', (l) => {
  const k = stepOf(l, [0, 13.1, 17.3, 29.1]); const who = Math.floor(l / 4) % 3; const pick = V.PLATES[who].k;
  return [
    floor('nn-floor', { size: [12, 0.06, 5] }),
    { id: 'nn-frame', kind: 'grid', material: 'iron', channel: 1, pos: FR, xs: Array.from({ length: NP + 1 }, (_, i) => (i - NP / 2) * PW), ys: [-0.9, 0.9], thick: 0.025, g: 120 },
    ...Array.from({ length: NP }, (_, i) => ({ id: `nn-p${i}`, kind: 'slab', material: 'glass', channel: 2, ...(i === pick && k >= 2 ? { tint: '#ffd75a' } : {}), pos: [FR[0] + (i - NP / 2 + 0.5) * PW, FR[1], FR[2]], size: [PW * 0.86, 1.7 - 0.04 * i, 0.04], g: 24 })),
    { id: 'nn-beam', kind: 'tubes', material: 'brass', channel: 3, tint: '#ffcf4a', paths: [[[-4.4, FR[1] + 0.2, 0.2], [FR[0] + (pick - NP / 2 + 0.5) * PW, FR[1] + 0.2, 0.2], [3.6, FR[1] - 0.35, 0.2]]], thick: 0.025, straight: true, g: 40, from: 2 },
    { id: 'nn-beam2', kind: 'tubes', material: 'thread', channel: 3, paths: [[[-4.4, FR[1] - 0.6, 0.2], [3.6, FR[1] - 0.6, 0.2]]], thick: 0.02, straight: true, g: 40, from: 3 },
    ...slate('nn-sl', [-0.6, 2.25, -0.8], [
      { text: 'scaling f by s  =  shifting log2 f by log2 s' },
      { text: `plates k = ${V.PLATES.map((p) => p.k).join(', ')}:  residuals ${V.PLATES.map((p) => V.mn(p.residual, 3)).join(', ')} oct`, from: 2 },
      { text: `F2 after the plate: spread ${f3(V.PLATE_SPREAD)} oct`, from: 2 },
    ], { h: 0.15 }),
  ];
}, (l, end) => {
  const who = Math.floor(l / 4) % 3;
  return [
    lab('wh', `${SP[who]}: F1 ${V.PB_F1[who]} Hz picks plate ${V.PLATES[who].k}`, [FR[0], FR[1] - 1.2, 0.3], { tone: 'gold', size: 'xs', alpha: end(17.6) }),
    lab('pl', 'plate k shifts by k/12 octave', [FR[0], FR[1] + 1.15, 0.3], { tone: 'light', size: 'xs', alpha: win(l, 4.8, 5.4, 16.8, 17.2) }),
    lab('rz', 'Remez: sine-wave speech, harmonics matter more for streams than for phonetics', [FR[0], FR[1] + 1.15, 0.3], { tone: 'dim', size: 'xs', alpha: win(l, 25.8, 26.4, 28.6, 29.0) }),
    lab('id', 'thread: the unshifted stream keeps who is speaking', [2.4, FR[1] - 0.85, 0.3], { tone: 'light', size: 'xs', alpha: end(29.3) }),
    lab('brk', 'plates are discrete; the shift the brain needs is graded', [-0.6, FY + 0.55, 1.2], { tone: 'ember', size: 'xs', alpha: win(l, 21.6, 22.2, 28.6, 29.0) }),
  ];
});

export const CAST = Object.freeze([
  part('strip maps and asymmetric competition', 'weir', 'stone', 'strip-maps',
    'strip 1 picks the strongest pitch and keeps its harmonics; the frequencies it releases let strip 2 pick another', 'stone terraces with a channel per frequency, gates opening on terrace 1 for one family and on terrace 2 for the rest',
    'c16d3.strip-maps', 'Water falls by gravity and cannot water two terraces; streams form by inhibition, and a frequency may join two.'),
  part('item chunks and list chunks', 'pearl', 'glass', 'pitch-categories',
    'an item code adds what is present (order lost); a list code weights each item by its place (order kept)', 'single glass pearls recognised one by one, then strung on a thread whose order can be named',
    'c16d3.pitch-categories', 'Speech sounds overlap rather than sit apart like pearls, and working memory keeps order by brightness, not by place.'),
  part('speaker normalisation', 'ruler', 'brass', 'speaker-normalization',
    'on a log axis a voice scaled by s is shifted by log2 s, so counting from an anchor removes it', 'three voices on brass rails slid until their first formants meet one gold mark',
    'c16d3.speaker-normalization', 'A key change is one uniform shift; real vocal tracts differ only roughly so, and some spread remains.'),
  part('NormNet and ARTSPEECH', 'pane', 'glass', 'normnet-artspeech',
    'plate k shifts by k/12 octave; the anchor picks the nearest plate, leaving at most half a plate', 'a row of glass panes in an iron frame, one lit by the anchor to carry the voice to a standard band',
    'c16d3.normnet-artspeech', 'Panes are discrete while the shift is graded, and a second unshifted beam must still carry who is speaking.'),
]);

const PERMS = (() => { const out = []; const rec = (a, rest) => { if (!rest.length) out.push(a); rest.forEach((x, i) => rec([...a, x], [...rest.slice(0, i), ...rest.slice(i + 1)])); }; rec([], [0, 1, 2, 3]); return out; })();
const claimed = (f, p, claim = 0.02) => Math.abs(Math.log2(f / (Math.max(1, Math.round(f / p)) * p))) < claim;

export const PROOFS = Object.freeze({
  'c16d3.strip-maps': P('The strips part two voices exactly unless one voice\'s tone lies inside the other\'s claim band: over twenty mixtures of a four-harmonic and a three-harmonic voice, strip 1 takes the four and strip 2 the three whenever no tone of either sits within 0.02 octave of the other\'s harmonics, and every mixture that fails to part has such a tone (incomplete allocation).',
    () => {
      const f0s = [150, 210, 260, 330, 370]; const pairs = grid(f0s, f0s).filter(([a, b]) => a !== b);
      return every(pairs, ([fa, fb]) => {
        const a = [1, 2, 3, 4].map((n) => n * fa); const b = [1, 2, 3].map((n) => n * fb);
        const s = Au.streams([...a, ...b].sort((x, y) => x - y));
        const clean = s.length === 2 && JSON.stringify(s[0].members) === JSON.stringify(a) && JSON.stringify(s[1].members) === JSON.stringify(b);
        const overlap = b.some((f) => claimed(f, fa)) || a.some((f) => claimed(f, fb));
        return clean || overlap ? true : 'two clean voices failed to part';
      });
    }),
  'c16d3.pitch-categories': P('Item codes forget order, list codes keep it: over all 24 orders of four sounds the item code is the same, and the list code (weights 0.4, 0.3, 0.2, 0.1) differs from that of every other order.',
    () => every(PERMS, (p) => {
      const c = T.orderCodes(p, 4, V.ORDER_W);
      if (!c.item.every((x) => x === 1)) return 'item code changed';
      for (const q of PERMS) { if (q === p) continue; const d = T.orderCodes(q, 4, V.ORDER_W).list; if (d.every((x, i) => near(x, c.list[i], 1e-12))) return `${p} and ${q} share a list code`; }
      return true;
    }), { cases: 24, domain: 'the 24 orders of four sounds' }),
  'c16d3.speaker-normalization': P('A scaled voice is a shifted voice: for three vowels and seven vocal-tract scales, every raw log frequency moves by exactly log2 s while the positions counted from F1 do not move at all.',
    () => every(grid([[730, 1090], [270, 2290], [300, 870]], [0.8, 0.9, 1.1, 1.2, 1.3, 1.45, 1.6]), ([[F1, F2], s]) => {
      const raw = Math.log2(F2 * s) - Math.log2(F2); if (!near(raw, Math.log2(s), 1e-12)) return 'raw shift';
      const a = Au.normalizeToAnchor([F2], [F1])[0]; const b = Au.normalizeToAnchor([F2 * s], [F1 * s])[0];
      return near(a, b, 1e-12) ? true : 'the anchored position moved';
    })),
  'c16d3.normnet-artspeech': P('The anchor\'s plate leaves at most half a plate: for twenty anchors from 200 to 1600 Hz the chosen plate\'s shift is within 1/24 octave of log2(anchor/500), and two voices one scale apart land within one plate of each other after their plates.',
    () => every(Array.from({ length: 20 }, (_, i) => 200 * 2 ** (i * 3 / 19)), (anchor) => {
      const p = T.plateFor(anchor); if (!(Math.abs(p.residual) <= 1 / 24 + 1e-12)) return `residual ${p.residual}`;
      const s = 1.17; const a = T.plateNormalize([anchor * 1.5], anchor)[0]; const b = T.plateNormalize([anchor * 1.5 * s], anchor * s)[0];
      return Math.abs(a - b) <= 1 / 12 + 1e-12 ? true : `voices ${Math.abs(a - b)} apart`;
    })),
});

const SETS = Object.freeze({ 'strip-maps': stripSet, 'pitch-categories': pearlSet, 'speaker-normalization': speakSet, 'normnet-artspeech': normSet });
export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });
