/**
 * Film gf02, deep dive 2: "Recursions that bottom out, and one nobody can settle" (plan: coverage/s1.json gf02d2, cluster
 * ch02.E). It branches from the scene "bottom". The plan's one scene `hourglass` is split into four film scenes:
 *   gseq     Hofstadter's G: an hourglass whose sand re-forms lower at each step of the proof, and brass bars G(1..20)
 *            beside the chalk line (n+1)/phi; 0 <= G(n) <= n by strong induction, one line per beat
 *   qseq     Hofstadter's Q: a spring's pool and bars that jump (Q(15) = 10, Q(16) = 9); defined as far as computed, open
 *   euclid   a brass counter: the measure theorem and Euclid on (84, 36) -> (36, 12) -> (12, 0), gcd 12
 *   collatz  a staircase that is the orbit of 27 (111 steps, peak 9232): it climbs as well as falls, and no measure is known
 * Every number is computed (js/core/gebf/induction.js); the closed form of G and the open status of Q and Collatz are external
 * facts (OEIS A005206; Wikipedia, Hofstadter sequence and Collatz conjecture), labelled so.
 */
import { makeDive, indexOf, part } from '../../../dive-kit.js';
import { phonedAt } from '../../cmrb/episodes/c04-parts.js';
import { set, lab, win, at as cam } from '../../../episodes/ep01-parts.js';
import { floor, slate, wordSlate, FLOOR_Y, hourglass, walker, clamp01 } from './gf02-kit.js';
import { G20, Q20, GOLDEN_AGREES, EUCLID, COLLATZ27, ORBIT27, I } from './gf02-values.js';
import { PROOFS } from './gf02-rigor.js';

export { PROOFS };
const pad = (lines) => { const w = Math.max(...lines.map((s) => s.length)); return lines.map((s) => s.padEnd(w)); };
const litAt = (l, times) => times.reduce((k, t, i) => (l >= t ? i : k), -1);
const first = { dur: 3.0, stagger: 0.6, lift: 0.8 };
const step = (t) => ({ at: t, dur: 1.4, stagger: 0.3, lift: 0.2 });
const Q_TO = 100000;
const Q_IN_RANGE = (() => { for (let n = 3; n <= Q_TO; n += 1) { const a = n - I.Q(n - 1); const b = n - I.Q(n - 2); if (!(a >= 1 && b >= 1)) return n - 1; } return Q_TO; })();
const PHI_INV = 2 / (1 + Math.sqrt(5));

export const PLAY = Object.freeze({
  id: 'gf02d2',
  title: 'Recursions that bottom out, and one nobody can settle',
  scenes: [
    {
      id: 'gseq', dur: 36, title: 'An hourglass for G',
      beats: [
        { at: 0.4, say: 'Hofstadter\'s G: G(0) = 0, and G(n) = n − G(G(n−1)).' },
        { at: 4.8, say: 'Its first twenty values stand on the slate and as brass bars.' },
        { at: 9.2, say: 'Does an inner call ask too far? Prove 0 ≤ G(n) ≤ n.' },
        { at: 13.6, say: 'Strong hypothesis: the bound holds below n. So G(n−1) ≤ n − 1.' },
        { at: 18.0, say: 'The call G(G(n−1)) asks at most n − 1: already defined.' },
        { at: 22.4, say: 'So G(n) = n − G(G(n−1)) lies between 1 and n. ∎' },
        { at: 26.8, say: `G(n) = ⌊(n+1)/φ⌋ agrees for all ${GOLDEN_AGREES} values n = 0..1000.` },
        { at: 31.2, say: 'GEB\'s recursion station draws G as a growing tree.' },
      ],
      camera: phonedAt([cam(0, [0.0, 1.1, 11.0], [0.0, 0.3, 0], 11), cam(34.4, [0.3, 1.0, 10.6], [0.2, 0.3, 0], 11)], [[0, [0.15, 0.6, 0], 7.8]]),
      shots: [{ at: 0.4, ...first }, step(9.2), step(13.6), step(18.0), step(26.8)],
    },
    {
      id: 'qseq', dur: 26, title: 'A spring for Q',
      beats: [
        { at: 0.4, say: 'Hofstadter\'s Q: Q(1) = Q(2) = 1, Q(n) = Q(n−Q(n−1)) + Q(n−Q(n−2)).' },
        { at: 5.0, say: `Its values jump about: Q(15) = ${Q20[14]}, then Q(16) = ${Q20[15]}.` },
        { at: 9.4, say: 'It fails only if an index like n − Q(n−1) drops below 1.' },
        { at: 13.8, say: 'Computed to 100 000 without failing; but no proof bounds Q.' },
        { at: 18.2, say: 'Whether Q is defined for every n is an open problem.' },
        { at: 22.4, say: 'The spring flows as far as anyone has looked.' },
      ],
      camera: phonedAt([cam(0, [0.0, 1.0, 10.8], [0.0, 0.2, 0], 10.6), cam(24.4, [0.2, 1.0, 10.4], [0.2, 0.2, 0], 10.6)], [[0, [0.05, 0.5, 0], 7.8]]),
      shots: [{ at: 0.4, ...first }, step(9.4)],
    },
    {
      id: 'euclid', dur: 28, title: 'A counter that only runs down',
      beats: [
        { at: 0.4, say: 'Termination by a measure: a natural number that falls at every step.', concept: 'termination measure' },
        { at: 4.8, say: 'Falling naturals take at most m(start) steps: the floor stops them.' },
        { at: 9.2, say: 'Euclid: (a, b) becomes (b, a mod b), and a mod b < b.' },
        { at: 13.6, say: `${EUCLID.steps.map((p) => `(${p.join(', ')})`).join(' → ')}: gcd ${EUCLID.gcd}.` },
        { at: 18.0, say: `The measure is the second number: ${EUCLID.steps.map((p) => p[1]).join(', then ')}.` },
        { at: 22.4, say: 'A BlooP loop declares such a bound before it starts.' },
      ],
      camera: [cam(0, [0.0, 1.3, 10.2], [0.0, 0.5, 0], 9), cam(26.4, [0.2, 1.3, 9.8], [0.1, 0.5, 0], 9)],
      shots: [{ at: 0.4, ...first }, step(9.2), step(13.6)],
    },
    {
      id: 'collatz', dur: 30, title: 'A staircase that climbs',
      beats: [
        { at: 0.4, say: 'Collatz: halve an even number; send an odd n to 3n + 1.' },
        { at: 4.8, say: `From 27 it takes ${COLLATZ27.steps} steps, climbing to ${COLLATZ27.peak} before reaching 1.` },
        { at: 9.2, say: 'The walk goes up as well as down: no measure falls each step.' },
        { at: 13.6, say: 'Every start tried so far reaches 1; nobody has proved all do.' },
        { at: 18.0, say: 'A FlooP loop runs free: its end may have no bound at all.' },
        { at: 22.4, say: 'Board 4 proves no method decides, in general, whether loops stop.' },
      ],
      camera: [cam(0, [0.0, 1.2, 11.2], [0.0, 0.4, 0], 11.5), cam(28.4, [0.3, 1.2, 10.8], [0.3, 0.4, 0], 11.5)],
      shots: [{ at: 0.4, ...first }],
    },
    {
      id: 'coda', dur: 12, title: 'Back to the hourglass',
      beats: [
        { at: 0.4, say: 'Some glasses run down; for some, nobody knows if they ever do.' },
        { at: 5.6, say: 'Next: gf03, truth tables computed by recursion on unique readings.' },
      ],
      camera: [cam(0, [0.0, 0.9, 9.0], [0.0, 0.0, 0], 7.5), cam(11, [0.3, 0.9, 8.8], [0.0, 0.0, 0], 7.5)],
      shots: [{ at: 0.4, ...first }],
    },
  ],
});
export const INDEX = indexOf(PLAY);

// ---- gseq -----------------------------------------------------------------------------------------------------------------
const BX = (n) => -1.9 + (n - 1) * 0.27; const BH = 0.14;
const gseq = set('gs', (l) => {
  const fill = 1 - 0.18 * Math.max(0, litAt(l, [0.4, 9.2, 13.6, 18.0, 26.8]));
  return [
    floor('gs-floor'),
    ...hourglass('gs-g', [-3.1, FLOOR_Y + 0.03, 0.2], fill, { s: 1.0, g: 600 }),
    ...G20.map((g, i) => ({ id: `gs-b${i}`, kind: 'bar', material: 'brass', channel: 2, a: [BX(i + 1), FLOOR_Y + 0.03, 0.3], b: [BX(i + 1), FLOOR_Y + 0.03 + g * BH, 0.3], thick: 0.07, g: 40, alpha: win(l, 5.0 + i * 0.12, 5.4 + i * 0.12) })),
    { id: 'gs-line', kind: 'tubes', material: 'chalk', channel: 2, paths: [[[BX(1), FLOOR_Y + 0.03 + 2 * PHI_INV * BH, 0.32], [BX(20), FLOOR_Y + 0.03 + 21 * PHI_INV * BH, 0.32]]], thick: 0.015, g: 80, from: 4 },
    ...wordSlate('gs-v', [0.6, 2.2, -0.4], [{ text: 'G(0) = 0    G(n) = n − G(G(n−1))' }, { text: `G(1..20): ${G20.join(' ')}`, h: 0.18 }], { ink: 'chalk', h: 0.2, lit: l > 4.8 ? 1 : 0, to: 1 }),
    ...wordSlate('gs-p', [0.6, 1.95, -0.4], pad(['assume 0 ≤ G(m) ≤ m for every m < n', 'G(n−1) ≤ n − 1', 'G(G(n−1)) ≤ G(n−1) ≤ n − 1: defined', 'G(n) = n − G(G(n−1)) ∈ [1, n]   ∎']).map((text, i) => ({ text, from: Math.min(3, i + 1) })), { ink: 'chalk', h: 0.2, lit: litAt(l, [9.2, 13.6, 18.0, 22.4]), from: 1, to: 4 }),
    ...wordSlate('gs-gold', [0.6, 2.2, -0.4], [{ text: `G(n) = ⌊(n+1)/φ⌋: ${GOLDEN_AGREES} of n = 0..1000 agree` }], { ink: 'gold', h: 0.2, from: 4 }),
  ];
}, (l, end) => [
  lab('g1', 'G(1)', [BX(1), FLOOR_Y - 0.3, 0.6], { tone: 'dim', size: 'xs', alpha: end(5.4) }),
  lab('g20', `G(20) = ${G20[19]}`, [BX(20), FLOOR_Y - 0.3, 0.6], { tone: 'dim', size: 'xs', alpha: end(7.6) }),
  lab('gl', 'chalk: (n+1)/φ', [BX(20) + 0.3, FLOOR_Y + 0.03 + 21 * PHI_INV * BH + 0.3, 0.3], { tone: 'light', size: 'xs', alpha: end(27.6) }),
  lab('gx', 'closed form: OEIS A005206 (external); agreement computed', [0.6, 2.95, 0], { tone: 'dim', size: 'xs', alpha: end(28.0) }),
  lab('gh', 'sand: the argument falls at every inner call', [0.2, 0.72, 0.4], { tone: 'gold', size: 'xs', alpha: end(10.0) }),
]);

// ---- qseq -----------------------------------------------------------------------------------------------------------------
const qseq = set('qs', (l) => [
  floor('qs-floor'),
  { id: 'qs-basin', kind: 'disc', material: 'stone', channel: 1, tint: '#6d655c', pos: [-3.0, FLOOR_Y + 0.12, 0.2], radius: 0.75, thick: 0.22, rot: [Math.PI / 2, 0, 0], g: 120 },
  { id: 'qs-pool', kind: 'water', material: 'water', channel: 2, pos: [-3.0, FLOOR_Y + 0.25, 0.2], radius: 0.64, ripples: 3, g: 200, k: 0.9 },
  ...Q20.map((q, i) => ({ id: `qs-b${i}`, kind: 'bar', material: i === 15 || i === 14 ? 'gold' : 'brass', channel: 1, a: [BX(i + 1), FLOOR_Y + 0.03, 0.3], b: [BX(i + 1), FLOOR_Y + 0.03 + q * BH, 0.3], thick: 0.07, g: 40, alpha: win(l, 4.0 + i * 0.12, 4.4 + i * 0.12) })),
  ...wordSlate('qs-v', [0.6, 2.2, -0.4], [{ text: 'Q(n) = Q(n − Q(n−1)) + Q(n − Q(n−2))' }, { text: `Q(1..20): ${Q20.join(' ')}`, h: 0.18 }], { ink: 'chalk', h: 0.2, lit: l > 5.0 ? 1 : 0 }),
  ...wordSlate('qs-open', [0.6, 0.85, -0.4], pad([`indices in range to n = ${Q_IN_RANGE}`, 'no bound proved: open']).map((text) => ({ text })), { ink: 'chalk', h: 0.22, lit: l > 18.2 ? 1 : 0, from: 1 }),
], (l, end) => [
  lab('q15', `Q(15) = ${Q20[14]}, Q(16) = ${Q20[15]}`, [BX(15.5), FLOOR_Y + 0.03 + 10 * BH + 0.4, 0.3], { tone: 'gold', size: 'xs', alpha: end(5.4) }),
  lab('qx', 'open problem: Wikipedia, Hofstadter sequence (external)', [0.6, 2.95, 0], { tone: 'dim', size: 'xs', alpha: end(18.6) }),
]);

// ---- euclid ---------------------------------------------------------------------------------------------------------------
const EH = 0.065;
const euclid = set('eu', (l) => {
  const k = Math.max(0, Math.min(EUCLID.steps.length - 1, Math.floor((l - 13.6) / 1.6) + 1));
  return [
    floor('eu-floor'),
    ...EUCLID.steps.map(([a, b], i) => ({ id: `eu-c${i}`, kind: 'bar', material: 'brass', channel: 2, a: [-1.2 + i * 1.2, FLOOR_Y + 0.03, 0.2], b: [-1.2 + i * 1.2, FLOOR_Y + 0.03 + Math.max(0.04, b * EH), 0.2], thick: 0.16, g: 70, from: 1, alpha: i <= k ? 1 : 0.15 })),
    ...EUCLID.steps.map(([a, b], i) => ({ id: `eu-t${i}`, kind: 'text', text: `(${a}, ${b})`, pos: [-1.2 + i * 1.2, FLOOR_Y + 0.4 + Math.max(0.04, b * EH), 0.3], height: 0.24, material: 'gold', channel: 3, g: 50, from: 1, alpha: i <= k ? 1 : 0.15 })),
    ...wordSlate('eu-sl', [0, 2.05, -0.8], pad(['m(s0) > m(s1) > m(s2) > …', 'naturals: at most m(s0) + 1 terms', 'so finitely many steps  ∎', '(a, b) → (b, a mod b)']).map((text, i) => ({ text, from: i < 3 ? 0 : 1 })), { ink: 'chalk', h: 0.22, lit: litAt(l, [0.4, 4.8, 6.6, 9.2]) }),
  ];
}, (l, end) => [
  lab('em', 'brass: the second number, the measure', [-0.6, -2.3, 0.8], { tone: 'gold', size: 'xs', alpha: end(14.0) }),
  lab('eg', `gcd(84, 36) = ${EUCLID.gcd}`, [2.0, 0.1, 0.4], { tone: 'gold', size: 'sm', alpha: end(15.2) }),
]);

// ---- collatz --------------------------------------------------------------------------------------------------------------
const CW = 6.4 / ORBIT27.length; const CH = 0.21;
const cx = (i) => -3.2 + (i + 0.5) * CW; const chgt = (v) => 0.08 + Math.log2(v) * CH;
const PEAK_I = ORBIT27.indexOf(COLLATZ27.peak);
const collatz = set('cz', (l) => {
  const i = Math.min(ORBIT27.length - 1, Math.floor(clamp01((l - 3.0) / 24) * ORBIT27.length));
  return [
    floor('cz-floor'),
    ...ORBIT27.map((v, k) => ({ id: `cz-s${k}`, kind: 'slab', material: 'stone', channel: 1, tint: k === PEAK_I ? '#e0b84e' : '#c2b5a2', pos: [cx(k), FLOOR_Y + chgt(v) / 2, 0], size: [CW * 0.92, chgt(v), 0.6], g: 30, k: 0.5 })),
    // a slim walker: its body no wider than one column, so it never cuts into the taller neighbours
    ...walker('cz-w', [cx(i), FLOOR_Y + chgt(ORBIT27[i]), 0.1], { h: 0.5 }).map((p) => (p.kind === 'bar' ? { ...p, thick: 0.02 } : { ...p, radius: 0.05 })),
    ...wordSlate('cz-sl', [0, 2.9, -0.8], [{ text: `${ORBIT27.slice(0, 6).join(' → ')} → …` }, { text: `${COLLATZ27.steps} steps, peak ${COLLATZ27.peak}` }], { ink: 'chalk', h: 0.2, lit: l > 4.8 ? 1 : 0 }),
  ];
}, (l, end) => [
  lab('cp', `peak ${COLLATZ27.peak}`, [cx(PEAK_I), FLOOR_Y + chgt(COLLATZ27.peak) + 0.35, 0.3], { tone: 'gold', size: 'sm', alpha: end(5.2) }),
  lab('c1', '1', [cx(ORBIT27.length - 1), FLOOR_Y - 0.3, 0.5], { tone: 'light', size: 'xs', alpha: end(5.6) }),
  lab('cs', 'heights: log of each value', [0, -2.3, 0.8], { tone: 'dim', size: 'xs', alpha: end(2.0) }),
  lab('co', 'open problem: Wikipedia, Collatz conjecture (external)', [0, 2.15, 0.2], { tone: 'dim', size: 'xs', alpha: end(13.8) }),
]);

const coda = set('cd', (l) => [
  floor('cd-floor'),
  ...hourglass('cd-g', [0, FLOOR_Y + 0.03, 0], 0.3, { s: 0.9, g: 500 }),
  ...wordSlate('cd-sl', [0, 1.3, -0.6], [{ text: 'G, Euclid: a measure, proved' }, { text: 'Q, Collatz: open' }], { ink: 'chalk', lit: 1, h: 0.24 }),
]);

const SETS = { gseq, qseq, euclid, collatz, coda };

export const CREDIT = Object.freeze({
  text: 'Standard mathematics in our own words; on Wikipedia, Hofstadter sequence and Collatz conjecture (CC BY-SA 4.0); OEIS A005206',
  href: 'https://en.wikipedia.org/wiki/Hofstadter_sequence',
  note: 'No text or figure of Gödel, Escher, Bach is reproduced. G, Q, Euclid and Collatz values are computed by js/core/gebf/induction.js; the closed form of G and the open status of Q and Collatz are external facts.',
});

export const CAST = Object.freeze([
  part('a termination measure', 'hourglass', 'sand', 'gseq',
    'G(n - 1) <= n - 1, so the inner call G(G(n - 1)) asks for a smaller argument at every step', 'sand in the upper bulb that only falls, lower at each line of the proof',
    'gf02d2.hourglass', 'A real hourglass always empties; it cannot show "unknown", which is exactly what the next scene needs for Q.'),
  part('a recursion not known to be total', 'spring', 'water', 'qseq',
    'Q defined as long as n - Q(n - 1) and n - Q(n - 2) stay at least 1, which holds as far as computed', 'a spring that keeps a pool full as far as anyone has watched',
    'gf02d2.spring', 'A spring is fed by groundwater we could in principle measure; for Q no one knows whether a bound exists at all.'),
  part('Euclid\'s measure', 'counter', 'brass', 'euclid',
    'the second entry b of (a, b), which falls at every step since a mod b < b', 'a brass counter bar that only gets shorter, 36 to 12 to 0',
    'gf02d2.counter', 'A counter is wound down by a clock; the measure falls because of arithmetic, and how far it falls each step varies.'),
  part('a walk with no known measure', 'staircase', 'stone', 'collatz',
    'the Collatz orbit of 27, step by step, heights the logarithm of each value', 'a stone staircase that a walker climbs as well as descends before reaching the floor',
    'gf02d2.collatz', 'A staircase is built and finite; whether every Collatz staircase reaches the floor is exactly what no one can prove.'),
]);

export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });
