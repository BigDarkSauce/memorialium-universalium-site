/**
 * Film c08, deep dive 3: "The counting rule of matching" (plan: coverage/s1.json c08d3, cluster ch01.T). It branches from
 * the scene "drifts".
 *   derive       one feature cell under the shunting law, derived beat by beat on a slate beside a balance (ch01.T.1)
 *   four-cases   sun and lens over dry straw: window alone, lens alone, both, window outside the focus (ch01.T.1)
 *   clears       tuning forks; phonemic restoration in noise and not in silence; the CLEARS processes (ch01.T.2-3)
 * Every number is computed (js/core/cmrb/art.js matchCases, c08-matching.js fullCell and row) with the chapter's counting
 * values A = 0.5, B = C = 1, and rounded half up.
 */
import { makeDive, indexOf, part } from '../../../dive-kit.js';
import { row, placed, fullCell } from '../../../../core/cmrb/c08-matching.js';
import { set, lab, win, txt, cloud, trail, cam, balanceRow, floor, FLOOR_TOP, slab, phonedAt } from './c08-kit.js';
import { f3, P0, CASES, WEAK_ALPHA, ROW, BEST } from './c08-values.js';
import { PROOFS as ALL } from './c08-rigor.js';

const FY = FLOOR_TOP;
const VP = placed(ROW.V, BEST.shift, ROW.I.length);
/** Noise in the gap: every feature present (broadband), and silence: none. */
export const NOISE = row({ I: VP.map(() => 1), shift: BEST.shift });
export const SILENCE = row({ I: VP.map(() => 0), shift: BEST.shift });
const lit = (r) => r.attended.reduce((a, b) => a + b, 0);
export const MATCH_FULL = fullCell({ ...P0, I: 1, T: 1, alpha: 1, U: 0 });

export const PLAY = Object.freeze({
  id: 'c08d3',
  title: 'The counting rule of matching',
  scenes: [
    {
      id: 'derive', dur: 30, title: 'One cell, derived',
      beats: [
        { at: 0.4, say: 'One feature cell: bottom-up I, top-down T, and two off-surrounds.', concept: 'counting rule' },
        { at: 4.6, say: 'The shunting law: excitation shuts off near B, inhibition near −C.' },
        { at: 8.8, say: 'At rest the rate is zero: gather the terms in x.' },
        { at: 13.0, say: 'Divide: total drive over A plus every input.' },
        { at: 17.2, say: 'The sign is the numerator\'s: B(I + T) against C(αT + U).' },
        { at: 21.4, say: 'Expectation alone gives (B − Cα)T: silent exactly when α ≥ B/C.' },
        { at: 25.6, say: `With α = 0.5 a prime alone reaches ${f3(WEAK_ALPHA)}: the system would hallucinate.` },
      ],
      camera: phonedAt([cam(0, [0.0, 0.8, 8.8], [0, 0.4, 0], 9.5), cam(15, [0.2, 0.7, 8.4], [0.2, 0.4, 0], 9.5), cam(30, [0.0, 0.9, 8.8], [0, 0.5, 0], 9.5)],
        [[0, [-3.0, -0.8, 0], 3.2], [4.6, [1.1, 0.5, -0.4], 5.4], [21.4, [1.1, 0.0, -0.3], 4.4], [25.6, [1.1, -0.1, -0.3], 4.4]]),
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }, { at: 4.8, dur: 1.0, stagger: 0.2 }, { at: 9.0, dur: 1.0, stagger: 0.2 }, { at: 13.2, dur: 1.0, stagger: 0.2 }, { at: 21.6, dur: 1.0, stagger: 0.2 }, { at: 25.8, dur: 1.0, stagger: 0.2 }],
      model: { text: 'A = 0.5, B = C = 1 (the chapter\'s counting values)', up: 0.86 },
    },
    {
      id: 'four-cases', dur: 34, title: 'Sun and lens over dry straw',
      beats: [
        { at: 0.4, say: 'Straw on a stone floor; daylight through a window warms it.' },
        { at: 4.6, say: `Window light alone: one input, x = ${f3(CASES.bottomUp.x)}. The straw glows.`, concept: 'bottom-up activation' },
        { at: 8.8, say: `The lens alone: focus and shade balance, x = ${f3(CASES.prime.x)}. Warm, unlit.`, concept: 'top-down priming' },
        { at: 13.0, say: `Both on one straw: two against one, x = ${f3(CASES.match.x)}. It catches.`, concept: 'match' },
        { at: 17.2, say: `Window light outside the focus: one against one, x = ${f3(CASES.mismatch.x)}.`, concept: 'mismatch' },
        { at: 21.4, say: 'The burning straw sends heat back up: the loop amplifies.' },
        { at: 25.6, say: 'Move the lens away and the straw is whole: resonance consumes nothing.' },
        { at: 29.8, say: 'Carpenter and Grossberg proved the rule needed for stable learning.' },
      ],
      camera: phonedAt([cam(1.6, [0.0, 5.2, 5.8], [0, -1.2, 0], 9.5), cam(17, [0.4, 3.6, 6.4], [0.3, -1.0, 0], 9), cam(34, [0.0, 5.0, 6.0], [0, -1.2, 0], 9.5)],
        [[0, [-2.6, -1.3, -0.4], 4.0], [8.8, [0.3, -0.4, -0.2], 3.8], [13.0, [-0.6, -1.0, 0], 3.8], [17.2, [0.4, -1.2, 0], 4.2], [21.4, [-0.6, -1.0, 0], 3.8], [25.6, [-0.2, -0.8, 0.0], 3.6], [30.5, [3.3, -0.55, -2.2], 3.8]]),
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }, { at: 4.8, dur: 1.0, stagger: 0.2 }, { at: 9.0, dur: 1.0, stagger: 0.2 }, { at: 13.2, dur: 1.0, stagger: 0.2 }, { at: 17.4, dur: 1.0, stagger: 0.2 }, { at: 25.8, dur: 1.0, stagger: 0.2 }],
      model: { text: 'A = 0.5, B = C = 1; each input one unit', up: 0.86 },
    },
    {
      id: 'clears', dur: 28, title: 'Forks that sing with their note',
      beats: [
        { at: 0.4, say: 'Matched cells resonate: amplified, synchronised, often in phase.', concept: 'resonance' },
        { at: 4.6, say: 'A resonance is a consensus: only then do learning gates open.' },
        { at: 8.8, say: `A sound replaced by noise: the expected sounds fire, ${lit(NOISE)} of ${lit({ attended: VP })}.` },
        { at: 13.0, say: `Replaced by silence: an expectation alone primes, ${lit(SILENCE)} fire.`, concept: 'phonemic restoration' },
        { at: 17.2, say: 'Later words call up the expectation, so the future shapes what is heard.' },
        { at: 21.4, say: 'Consciousness, Learning, Expectation, Attention, Resonance, Synchrony: one mechanism, CLEARS.', concept: 'CLEARS' },
        { at: 24.8, say: 'And consciousness lags its causes: resonance takes time to form.' },
      ],
      camera: phonedAt([cam(1.6, [0.0, 0.9, 8.8], [0, 0.4, 0], 9.5), cam(14, [0.3, 0.8, 8.4], [0.2, 0.4, 0], 9.5), cam(28, [0.0, 1.0, 9.0], [0, 0.5, 0], 9.5)], [[0, [-0.45, -0.2, 0], 4.8]]),
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }, { at: 9.0, dur: 1.2, stagger: 0.2 }, { at: 13.2, dur: 1.2, stagger: 0.2 }, { at: 21.6, dur: 1.2, stagger: 0.2 }],
      model: { text: 'our eight sound features, prototype at its best place', up: 0.86 },
    },
  ],
});

export const INDEX = indexOf(PLAY);
export const CREDIT = Object.freeze({
  text: 'After Stephen Grossberg, Conscious Mind, Resonant Brain (2021), Chapter 1; on Wikipedia, adaptive resonance theory and phonemic restoration (CC BY-SA 4.0)',
  href: 'https://en.wikipedia.org/wiki/Phonemic_restoration_effect',
  note: 'Our own words and drawings; no text or figure of the book is reproduced. The derivation is the shunting cell of the chapter, computed by js/core/cmrb/c08-matching.js and art.js.',
});

export const CAST = Object.freeze([
  part('the shunting cell at rest', 'stone', 'stone', 'derive', 'x = [B(I + T) − C(αT + U)]/[A + I + T + αT + U], where the rate is zero', 'stones weighed on a balance, excitation against inhibition',
    'c08d3.derive', 'Stones add without limit; a shunting cell saturates at B and cannot fall below −C.'),
  part('focused attention ignites a resonance', 'sunlight', 'light', 'four-cases', 'the four cases of the counting rule: input alone, prime, match, mismatch', 'window light and a lens over dry straw that catches only where both fall',
    'c08d3.art-matching', 'Resonance consumes nothing; when the lens moves away the straws return to unburned, marking reversibility.'),
  part('an expectation that only primes', 'lens', 'glass', 'four-cases', 'an off-surround gain of at least B/C onto the expectation\'s own on-centre', 'a lens whose ring of shade balances its focus',
    'c08d3.balance', 'A lens bends light it is given; an expectation is learned and carries its own inhibition.'),
  part('restoration in noise, not in silence', 'tuning fork', 'brass', 'clears', 'expected features fire when noise supplies them (two against one), none in silence (one against one)', 'a fork that only hums alone and sings when its note arrives',
    'c08d3.restoration', 'Forks resonate by physics alone; the expectation that selects a sound is learned and called up by later words.'),
]);

export const PROOFS = ALL;

// ---- sets ------------------------------------------------------------------------------------------------------------------
const ONE = (b, t, N, x) => [{ b, t, E: b + t, N, x }];
const derive = set('dv', (l) => [
  floor('dv-floor'),
  ...balanceRow(ONE(1, 1, 1, l < 21.6 ? MATCH_FULL : l < 25.8 ? 0 : WEAK_ALPHA), { x0: -3.0, w: 1.2, y: FY + 1.0, post: 1.0, L: 0.6, id: 'dv-b' }),
  ...slab('dv-sl', [1.1, 0.5, -0.4], [
    'dx/dt = −A·x + (B − x)·(I + T) − (C + x)·(αT + U)',
    '0 = −(A + I + T + αT + U)·x + B·(I + T) − C·(αT + U)',
    'x = [B·(I + T) − C·(αT + U)] / [A + I + T + αT + U]',
    'T alone: x ∝ (B − C·α)·T ≤ 0  ⇔  α ≥ B/C',
    `I = T = 1, α = 1: x = ${f3(MATCH_FULL)};`,
    `α = 0.5, T alone: x = ${f3(WEAK_ALPHA)}`,
  ], { h: 0.16, froms: [1, 2, 3, 4, 5, 5], ink: 'gold' }),
], (l, end) => [
  lab('pans', 'right pan: I + T · left pan: αT + U', [-3.0, 0.45, 0], { tone: 'light', size: 'xs', alpha: win(l, 1.6, 2.2, 4.4, 4.8) }),
  lab('b', 'excitation shunts to zero at x = B; inhibition at x = −C', [1.1, 2.05, -0.4], { tone: 'light', size: 'xs', alpha: win(l, 5.4, 6.0, 8.6, 9.0) }),
  lab('h', 'α < B/C: expectations fire alone, and learning follows them: categories drift', [1.1, -1.35, -0.4], { tone: 'ember', size: 'xs', alpha: end(26.4) }),
]);

const STRAWS = Array.from({ length: 9 }, (_, i) => -3.2 + 0.8 * i);
const strawPath = (x) => [[x - 0.25, FY + 0.05, -0.6], [x + 0.05, FY + 0.06, 0.1], [x + 0.25, FY + 0.05, 0.7]];
const IN_WINDOW = new Set([1, 2, 3, 5, 6]); const FOCUS = 3; const OUTSIDE = 6;
const fourCases = set('fc', (l) => {
  const stage = l < 4.8 ? 0 : l < 9.0 ? 1 : l < 13.2 ? 2 : l < 17.4 ? 3 : l < 25.8 ? 4 : 5;
  const lens = stage === 2 || stage === 3 || stage === 4; const win_ = stage === 1 || stage >= 3;
  // moved away, the lens slides back along its arm towards the post and dims: it parks over no straw and well clear of the window
  const back = stage === 5 ? win(l, 25.8, 27.4) : 0; const lensX = STRAWS[FOCUS] + 1.1 * back; const lensZ = -0.6 * back; const postX = STRAWS[FOCUS] + 2.2;
  const lensA = lens ? 1 : stage === 5 ? 1 - 0.85 * back : 0.15;
  return [
    { id: 'fc-floor', kind: 'slab', material: 'stone', channel: 1, tint: '#5a524a', pos: [0.3, FY - 0.04, 0], size: [9.8, 0.08, 3.2], g: 200, k: 0.4 },
    ...STRAWS.map((x, i) => ({ id: `fc-s${i}`, kind: 'tubes', material: 'root', channel: 2, tint: '#e3c46b', paths: [strawPath(x)], thick: 0.035, g: 30 })),
    { id: 'fcw-sill', kind: 'slab', material: 'wood', channel: 1, pos: [-4.3, FY + 0.04, -1.2], size: [0.3, 0.08, 1.1], g: 20 },
    { id: 'fcw-glass', kind: 'slab', material: 'glass', channel: 3, tint: '#dfeeff', pos: [-4.3, FY + 0.68, -1.2], size: [0.08, 1.2, 1.0], g: 60 },
    { ...cloud('light', [0.0, FY + 0.15, 0], [5.0, 0.2, 1.4], { g: 600, k: 0.9, from: 1, to: 2 }), id: 'fc-day1' },
    { ...cloud('light', [0.0, FY + 0.15, 0], [5.0, 0.2, 1.4], { g: 600, k: 0.9, from: 3 }), id: 'fc-day3' },
    { id: 'fcl-foot', kind: 'slab', material: 'iron', channel: 1, pos: [postX, FY + 0.03, -1.3], size: [0.5, 0.06, 0.5], g: 14 },
    { id: 'fcl-post', kind: 'bar', material: 'iron', channel: 1, a: [postX, FY, -1.3], b: [postX, 0.95, -1.3], thick: 0.04, g: 24 },
    { id: 'fcl-arm', kind: 'bar', material: 'brass', channel: 2, a: [postX, 0.92, -1.3], b: [lensX, 0.92, lensZ], thick: 0.04, g: 30, alpha: lens || stage === 5 ? 1 : 0.15 },
    { id: 'fcl-lens', kind: 'lens', material: 'glass', pos: [lensX, 0.9, lensZ], radius: 0.45, thick: 0.12, rot: [Math.PI / 2, 0, 0], channel: 3, g: 120, alpha: lensA },
    { ...trail('light', [[STRAWS[FOCUS], 0.8, 0], [STRAWS[FOCUS], FY + 0.2, 0]], { g: 220, jitter: 0.08, from: 2, to: 5 }), id: 'fc-focus' },
    { ...cloud('fire', [STRAWS[FOCUS], FY + 0.35, 0.1], [0.4, 0.5, 0.4], { g: 260, k: 1.4, from: 3, to: 5 }), id: 'fc-fire' },
    { ...cloud('ember', [STRAWS[FOCUS], FY + 0.12, 0.1], [0.6, 0.1, 0.8], { g: 120, k: 1.2, from: 3, to: 5 }), id: 'fc-emb' },
    ...slab('fc-sl', [3.3, -0.55, -2.2], [`window alone: ${f3(CASES.bottomUp.x)}`, `lens alone: ${f3(CASES.prime.x)}`, `both: ${f3(CASES.match.x)}`, `window, outside focus: ${f3(CASES.mismatch.x)}`], { h: 0.15, froms: [1, 2, 3, 4], ink: 'gold' }),
    { id: 'fc-glow', kind: 'spheres', material: 'gold', channel: 3, radius: 0.07, points: [...IN_WINDOW].map((i) => [STRAWS[i] + 0.05, FY + 0.12, 0.1]), g: 30, alpha: win_ && stage !== 2 ? (stage === 1 ? 0.8 : 0.35) : 0 },
  ];
}, (l, end) => [
  lab('w', 'window: bottom-up input', [-3.6, 0.35, -1.2], { tone: 'light', size: 'xs', alpha: win(l, 1.4, 2.0, 8.6, 9.0) }),
  lab('ln', 'lens: focus and a ring of shade', [STRAWS[FOCUS], 1.6, 0], { tone: 'light', size: 'xs', alpha: win(l, 9.4, 10.0, 12.8, 13.2) }),
  lab('o', 'outside the focus: shaded, held level', [STRAWS[OUTSIDE], FY + 0.5, 0.9], { tone: 'ember', size: 'xs', alpha: win(l, 17.8, 18.4, 21.0, 21.4) }),
  lab('one', 'one step: 0.286 is below 0.667; the loop amplifies, not the step', [0, FY + 0.5, 1.7], { tone: 'gold', size: 'xs', alpha: win(l, 21.8, 22.4, 25.2, 25.6) }),
  lab('brk', 'resonance consumes nothing: the lens moves on and the straw is whole', [0, FY + 0.5, 1.7], { tone: 'dim', size: 'xs', alpha: win(l, 26.0, 26.6, 29.4, 29.8) }),
]);

const FX = (i) => -3.15 + 0.9 * i;
const BOX = FY + 0.4;
const fork = (i, sing, id) => {
  const a = 0.05 * sing; const x = FX(i); const o = `${id}${i}`;
  return [
    { id: `${o}-h`, kind: 'bar', material: 'brass', channel: 2, a: [x, BOX, 0], b: [x, -0.8, 0], thick: 0.04, g: 16 },
    { id: `${o}-s`, kind: 'slab', material: 'brass', channel: 2, pos: [x, BOX + 0.03, 0], size: [0.12, 0.06, 0.12], g: 10 },
    { id: `${o}-y`, kind: 'bar', material: 'brass', channel: 2, a: [x - 0.12, -0.8, 0], b: [x + 0.12, -0.8, 0], thick: 0.03, g: 10 },
    { id: `${o}-l`, kind: 'bar', material: 'brass', channel: 2, a: [x - 0.1, -0.8, 0], b: [x - 0.1 - a, 0.2, 0], thick: 0.03, g: 16 },
    { id: `${o}-r`, kind: 'bar', material: 'brass', channel: 2, a: [x + 0.1, -0.8, 0], b: [x + 0.1 + a, 0.2, 0], thick: 0.03, g: 16 },
  ];
};
const clears = set('cl', (l) => {
  const r = l < 13.2 ? NOISE : SILENCE; const ring = Math.sin(40 * l);
  return [
    floor('cl-floor'),
    { id: 'clb-box', kind: 'slab', material: 'wood', channel: 1, pos: [0, FY + 0.2, 0], size: [6.9, 0.4, 0.6], g: 80 },
    ...r.cells.flatMap((c, i) => fork(i, c.fires && l > 9.0 ? ring : 0, 'cl-f')),
    ...VP.map((v, i) => (v ? { id: `cl-e${i}`, kind: 'spheres', material: 'gold', channel: 3, radius: 0.08, points: [[FX(i), BOX + 0.08, 0.2]], g: 20, alpha: r.cells[i].fires && l > 9.0 ? 1 : 0.3 } : null)).filter(Boolean),
    { ...cloud('smoke', [0, -0.3, 0.4], [7.2, 1.4, 0.4], { g: 500, k: 0.6, from: 1, to: 2 }), id: 'cl-noise' },
    ...['C', 'L', 'E', 'A', 'R', 'S'].map((ch, k) => ({ ...txt(ch, [-1.75 + 0.7 * k, 1.6, 0.2], { h: 0.42, font: 'serif', ink: 'gold', from: 3 }), id: `cl-t${k}` })),
  ];
}, (l, end) => [
  lab('exp', 'gold: the sounds the expectation predicts', [0, 1.0, 0], { tone: 'gold', size: 'xs', alpha: win(l, 1.4, 2.0, 8.6, 9.0) }),
  lab('nz', `noise: ${lit(NOISE)} expected sounds fire (two against one)`, [0, -1.95, 0.4], { tone: 'gold', size: 'xs', alpha: win(l, 9.6, 10.2, 12.8, 13.2) }),
  lab('si', `silence: ${lit(SILENCE)} fire (one against one)`, [0, -1.95, 0.4], { tone: 'light', size: 'xs', alpha: win(l, 13.8, 14.4, 20.8, 21.2) }),
  lab('brk', 'forks ring by physics; the selecting expectation is learned, and called up by later words', [0, 2.3, 0], { tone: 'dim', size: 'xs', alpha: win(l, 17.6, 18.2, 21.0, 21.4) }),
]);

export function makeEpisode({ glyph, n } = {}) {
  return makeDive({ play: PLAY, sets: { derive, 'four-cases': fourCases, clears }, credit: CREDIT, index: INDEX, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });
}
