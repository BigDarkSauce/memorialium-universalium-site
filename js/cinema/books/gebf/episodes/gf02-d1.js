/**
 * Film gf02, deep dive 1: "The floor of the numbers" (plan: coverage/s1.json gf02d1, cluster ch02.C). It branches from the
 * scene "dominoes". The plan's one scene `floor` is split into four film scenes, one proof at a time:
 *   strong    a stone staircase and a brass counter that lights Q(n) = P(k) for every k <= n: strong induction from ordinary
 *   factor    a root tree from 84 splitting at the least divisor: the recursion hidden in the prime-factor proof
 *   floor     well-ordering <-> induction both ways; a walker stops on the stone floor, while beside it a well shaft of
 *             water has no bottom: the integers (n - 1 below every n) and the positive fractions (q/2 below q)
 *   descent   sqrt(2) by infinite descent, line by line; sqrt(4) fails at step four: 8/4 -> 4/2 -> 2/1 stops at an odd b
 * Every number is computed (js/core/gebf/induction.js, gf02-cinema.js).
 */
import { makeDive, indexOf, part } from '../../../dive-kit.js';
import { phonedAt } from '../../cmrb/episodes/c04-parts.js';
import { set, lab, win, at as cam } from '../../../episodes/ep01-parts.js';
import { floor, slate, wordSlate, strike, FLOOR_Y, staircase, walker, ease, clamp01 } from './gf02-kit.js';
import { FACT84, C, I } from './gf02-values.js';
import { PROOFS } from './gf02-rigor.js';

export { PROOFS };
const pad = (lines) => { const w = Math.max(...lines.map((s) => s.length)); return lines.map((s) => s.padEnd(w)); };
const litAt = (l, times) => times.reduce((k, t, i) => (l >= t ? i : k), -1);
const first = { dur: 3.0, stagger: 0.6, lift: 0.8 };
const step = (t) => ({ at: t, dur: 1.0, stagger: 0.2 });
const DESC = C.descend(8, 4);

export const PLAY = Object.freeze({
  id: 'gf02d1',
  title: 'The floor of the numbers',
  scenes: [
    {
      id: 'strong', dur: 30, title: 'Strong induction from ordinary',
      beats: [
        { at: 0.4, say: 'Strong induction: if all P(k) with k < n give P(n), then all P(n).', concept: 'strong induction' },
        { at: 5.0, say: 'No separate base: at n = 0 there are no smaller cases.' },
        { at: 9.4, say: 'Proof from ordinary induction: let Q(n) say P(k) for every k ≤ n.' },
        { at: 13.8, say: 'Q(0) is P(0). If Q(n) holds, the condition gives P(n+1).' },
        { at: 18.2, say: 'Together they give Q(n+1); so Q(n) for all n, hence P(n).' },
        { at: 22.6, say: 'Not stronger than induction, only handier: it was just proved from it.' },
      ],
      camera: [cam(0, [0.0, 1.4, 10.4], [0.0, 0.5, 0], 9), cam(28.4, [0.3, 1.3, 10.0], [0.1, 0.5, 0], 9)],
      shots: [{ at: 0.4, ...first }, step(9.4), step(13.8), step(18.2)],
    },
    {
      id: 'factor', dur: 26, title: 'A root tree from 84',
      beats: [
        { at: 0.4, say: 'Every n ≥ 2 has a prime factor. If n is prime, done.' },
        { at: 4.8, say: 'Otherwise n = ab with a, b smaller: a already has one.' },
        { at: 9.2, say: 'That smaller case may be far below n − 1: hence strong induction.' },
        { at: 13.6, say: 'Run on 84: split at the least divisor, again and again, top to bottom.' },
        { at: 18.0, say: `So 84 = ${FACT84.factors.join('·')}; the recursion never visited 83.` },
      ],
      camera: [cam(0, [0.0, 1.2, 10.0], [0.0, 0.5, 0], 8.5), cam(24.4, [0.2, 1.2, 9.6], [0.1, 0.5, 0], 8.5)],
      shots: [{ at: 0.4, ...first }, step(13.6)],
    },
    {
      id: 'floor', dur: 32, title: 'A stone floor and a bottomless well',
      beats: [
        { at: 0.4, say: 'Well-ordering: every non-empty set of naturals has a least element.', concept: 'well-ordering' },
        { at: 4.8, say: 'If A had no least element, strong induction puts no n in A.' },
        { at: 9.2, say: 'Conversely: a least counterexample m is not 0, so m = k + 1.' },
        { at: 13.6, say: 'P(k) holds, the step gives P(m): contradiction. One principle, two dresses.' },
        { at: 18.0, say: 'The integers have no floor: below every n lies n − 1.' },
        { at: 22.4, say: 'Positive fractions have none either: below every q lies q/2.' },
        { at: 26.8, say: 'The floor exists only for the natural numbers.' },
      ],
      camera: phonedAt([cam(0, [0.0, 1.2, 10.8], [0.0, 0.0, 0], 10.5), cam(17, [0.4, 1.0, 10.4], [0.6, -0.2, 0], 10.5), cam(30.4, [0.8, 1.0, 10.4], [0.9, -0.2, 0], 10.5)], [[0, [-0.6, 0.2, 0], 7.6]]),
      shots: [{ at: 0.4, ...first }, step(9.2), step(18.0)],
    },
    {
      id: 'descent', dur: 34, title: 'Down the stairs from a/b',
      beats: [
        { at: 0.4, say: 'Is √2 a fraction a/b? Suppose a² = 2b² with a, b positive.', concept: 'infinite descent' },
        { at: 4.8, say: 'Then a² is even, so a is even: write a = 2c.' },
        { at: 9.0, say: 'So 4c² = 2b², and b² = 2c²: b is even too.' },
        { at: 13.2, say: 'Halve both: a smaller pair with the same property. Again, and again.' },
        { at: 17.6, say: 'An endless descent of positive integers: the floor forbids it. ∎' },
        { at: 22.0, say: '√4 fails at step four: c² = b² does not make b even.' },
        { at: 26.4, say: `From 8/4 the walker stops at ${DESC.at(-1).join('/')}: b is odd, nothing more descends.` },
        { at: 30.6, say: 'A search over b ≤ 3000 finds no pair for √2.' },
      ],
      camera: [cam(0, [0.0, 1.4, 10.4], [0.0, 0.5, 0], 9), cam(32.4, [0.2, 1.3, 10.0], [0.1, 0.5, 0], 9)],
      shots: [{ at: 0.4, ...first }, step(4.8), step(9.0), step(13.2), step(22.0)],
    },
    {
      id: 'coda', dur: 12, title: 'Back to the dominoes',
      beats: [
        { at: 0.4, say: 'Back to the dominoes: the floor is why every row has a first.' },
        { at: 5.6, say: 'Next in this station: recursions that bottom out, and one nobody settles.' },
      ],
      camera: [cam(0, [0.0, 1.0, 10.0], [0.0, 0.0, 0], 9.5), cam(11, [0.2, 1.2, 10.6], [0.0, 0.1, 0], 9.5)],
      shots: [{ at: 0.4, ...first }],
    },
  ],
});
export const INDEX = indexOf(PLAY);

// ---- strong ---------------------------------------------------------------------------------------------------------------
const UP = staircase('u', -1.9, 7, { run: 0.55, rise: 0.3 });
// the staircase rises to the left; step k (0..6) is UP.treads[6 - k]
const tread = (k) => UP.treads[6 - k];
const STRONG = pad(['strong: [P(k) for all k < n] ⇒ P(n)', 'Q(n):   P(k) for every k ≤ n', 'Q(0) = P(0)', 'Q(n) ⇒ P(n+1), so Q(n+1)', 'Q(n) for all n, so P(n)']);
const strong = set('sg', (l) => {
  const n = Math.min(6, Math.floor(clamp01((l - 14.0) / 10) * 7));
  return [
    floor('sg-floor'), ...UP.pieces,
    { id: 'sg-q', kind: 'bar', material: 'brass', channel: 2, a: [tread(0)[0] + 0.25, tread(0)[1] + 0.08, 0.68], b: [tread(n)[0] - 0.25 + 0.0001, tread(n)[1] + 0.08, 0.68], thick: 0.05, g: 90 },
    ...wordSlate('sg-sl', [0.3, 2.15, -0.8], STRONG.map((text, i) => ({ text, from: [0, 1, 2, 3, 3][i] })), { ink: 'chalk', lit: litAt(l, [0.4, 9.4, 13.8, 18.2, 20.4]), h: 0.22 }),
  ];
}, (l, end) => [
  ...Array.from({ length: 7 }, (_, k) => lab(`k${k}`, String(k), tread(k).map((v, d) => v + [0, 0.25, 0.7][d]), { tone: 'dim', size: 'xs', alpha: end(1.6 + 0.15 * k) })),
  lab('qn', 'brass: Q(n), every step up to n', [1.6, 0.6, 0.4], { tone: 'gold', size: 'sm', alpha: end(14.2) }),
]);

// ---- factor ---------------------------------------------------------------------------------------------------------------
/** The tree of the factorisation: nodes with value, parent, depth, laid out by leaves. */
const TREE = (() => {
  const nodes = []; let slot = 0;
  const go = (m, depth, parent) => {
    const me = nodes.length; nodes.push({ m, depth, parent, x: 0 });
    const split = FACT84.steps.find((s) => s.startsWith(`${m} = `));
    if (split && depth < 6) { const [, a, b] = /= (\d+) x (\d+)/.exec(split); const i = go(+a, depth + 1, me); const j = go(+b, depth + 1, me); nodes[me].x = (nodes[i].x + nodes[j].x) / 2; } else { nodes[me].x = slot; slot += 1; }
    return me;
  };
  go(84, 0, -1);
  return { nodes, leaves: slot };
})();
const fpos = (nd) => [(nd.x - (TREE.leaves - 1) / 2) * 1.1, 2.7 - nd.depth * 0.72, 0];
const factor = set('fc', (l) => [
  floor('fc-floor'),
  { id: 'fc-roots', float: 'a call tree: each branch a call to a smaller argument', kind: 'tubes', material: 'root', channel: 2, paths: TREE.nodes.filter((nd) => nd.parent >= 0).map((nd) => [fpos(TREE.nodes[nd.parent]).map((v, d) => v - [0, 0.2, 0][d]), fpos(nd).map((v, d) => v + [0, 0.25, 0][d])]), thick: 0.04, g: 220 },
  ...TREE.nodes.map((nd, i) => ({ id: `fc-n${i}`, kind: 'text', text: String(nd.m), pos: fpos(nd), height: 0.34, material: I.isPrime(nd.m) ? 'gold' : 'chalk', channel: 3, g: 120, alpha: win(l, 1.0 + nd.depth * 3.4, 1.6 + nd.depth * 3.4) })),
  ...wordSlate('fc-sl', [0, -0.95, -0.4], pad(['n prime: n is its own factor', 'n = ab, 1 < a, b < n', 'a has a prime factor p', 'p | a and a | n, so p | n']).map((text, i) => ({ text, alpha: win(l, 0.8 + i * 2.4, 1.4 + i * 2.4) })), { ink: 'chalk', h: 0.22, lit: l > 9.2 ? 2 : -1, to: 1 }),
  ...wordSlate('fc-sl2', [0, -0.95, -0.4], pad([...FACT84.steps.filter((x) => x.includes('=')).map((x) => x.replace(/ x /g, ' × ')), `84 = ${FACT84.factors.join(' × ')}`]).map((text) => ({ text })), { ink: 'chalk', h: 0.2, lit: 3, from: 1 }),
], (l, end) => [
  lab('fg', 'gold: primes, where the recursion stops', [1.8, 2.75, 0.3], { tone: 'gold', size: 'xs', alpha: end(9.6) }),
]);

// ---- floor ----------------------------------------------------------------------------------------------------------------
const DOWN = staircase('d', -3.4, 5, { run: 0.55, rise: 0.36 });
const WELL = [1.8, FLOOR_Y, 0];
const floorSet = set('fl', (l) => {
  const u = clamp01((l - 1.5) / 6.5) * (DOWN.treads.length - 1); const i = Math.min(DOWN.treads.length - 2, Math.floor(u)); const v = ease(u - i);
  const a = DOWN.treads[i]; const b = DOWN.treads[i + 1]; const foot = [a[0] + (b[0] - a[0]) * v, a[1] + (b[1] - a[1]) * v + Math.sin(Math.PI * v) * 0.16, 0.1];
  const fall = (l - 18.0) * 0.6; // labels sink down the shaft, never landing
  return [
    { id: 'fl-floorL', kind: 'slab', material: 'stone', channel: 1, tint: '#3a3632', pos: [-1.6, FLOOR_Y, 0], size: [5.0, 0.06, 4], g: 160, k: 0.35 },
    { id: 'fl-floorR', kind: 'slab', material: 'stone', channel: 1, tint: '#3a3632', pos: [4.2, FLOOR_Y, 0], size: [3.0, 0.06, 4], g: 80, k: 0.35 },
    ...DOWN.pieces, ...walker('fl-w', foot).map((p) => (v > 0.02 && v < 0.98 ? { ...p, float: 'the walker mid-stride, between two treads' } : p)),
    // the well: a stone rim round a shaft whose water lies far below
    { id: 'fl-rimL', kind: 'slab', material: 'stone', channel: 1, tint: '#6d655c', pos: [WELL[0] - 0.85, FLOOR_Y + 0.2, 0], size: [0.18, 0.46, 1.6], g: 60 },
    { id: 'fl-rimR', kind: 'slab', material: 'stone', channel: 1, tint: '#6d655c', pos: [WELL[0] + 0.85, FLOOR_Y + 0.2, 0], size: [0.18, 0.46, 1.6], g: 60 },
    { id: 'fl-rope', kind: 'tubes', material: 'thread', channel: 2, paths: [[[WELL[0], FLOOR_Y + 1.6, 0], [WELL[0], FLOOR_Y - 1.3, 0]]], thick: 0.02, g: 80 },
    { id: 'fl-water', kind: 'water', material: 'water', channel: 2, pos: [WELL[0], FLOOR_Y - 1.25, 0], radius: 0.62, ripples: 2, g: 160, k: 0.9 },
    ...wordSlate('fl-sl', [0, 2.0, -0.8], pad(['A ≠ ∅, no least ⇒ no n ∈ A', 'least counterexample m = k + 1', 'P(k), step ⇒ P(m): contradiction']).map((text, i) => ({ text, from: [0, 0, 1][i] })), { ink: 'chalk', lit: litAt(l, [0.4, 4.8, 9.2]), h: 0.22, to: 2 }),
    ...wordSlate('fl-plaque', [0.4, 2.0, -0.8], [{ text: 'integers: no least element' }, { text: 'below n lies n − 1' }, { text: 'below q > 0 lies q/2' }], { ink: 'chalk', lit: l > 22.4 ? 2 : 1, from: 2, h: 0.22 }),
    // integers sink down the shaft for ever: a window of five, the top one lower every 1.2 s, none ever the last
    ...[0, 1, 2, 3, 4].map((k) => { const sh = Math.max(0, l - 18.0) / 1.2; const top = 2 - Math.floor(sh); const n = top - k; const y = FLOOR_Y + 1.1 - (k + (sh % 1)) * 0.5;
      return { id: `fl-z${k}`, kind: 'text', text: String(n), pos: [WELL[0] + 0.34, y, 0.4], height: 0.28, material: n < 0 ? 'rust' : 'chalk', channel: 3, g: 60, from: 2, alpha: Math.min(1, Math.max(0, (y - (FLOOR_Y - 0.9)) / 0.4)) }; }),
  ];
}, (l, end) => [
  lab('fl0', 'the floor: 0 is least', [DOWN.treads.at(-1)[0] + 0.5, FLOOR_Y + 0.3, 0.7], { tone: 'gold', size: 'sm', alpha: end(8.4) }),
  lab('flw', 'the shaft has no bottom', [WELL[0], FLOOR_Y - 0.35, 0.9], { tone: 'ember', size: 'xs', alpha: end(18.6) }),
]);

// ---- descent --------------------------------------------------------------------------------------------------------------
const DS = staircase('ds', -1.8, 4, { run: 0.7, rise: 0.42 });
const SQ2 = pad(['a² = 2b²', 'a even: a = 2c', '4c² = 2b², so b² = 2c²: b even', '(a/2, b/2): smaller, same property', 'no endless descent in ℕ  ∎']);
const descent = set('de', (l) => {
  const four = l >= 22.0; const j = Math.min(DESC.length - 1, Math.max(0, Math.floor((l - 26.6) / 1.2)));
  const k = Math.min(DS.treads.length - 1, Math.max(0, litAt(l, [0.4, 4.8, 9.0, 13.2, 17.6]))); const p = four ? DS.treads[j] : DS.treads[k];
  const pairNow = four ? DESC[j] : null;
  return [
    floor('de-floor'), ...DS.pieces,
    ...walker('de-w', [p[0], p[1], 0.1]),
    ...wordSlate('de-sl', [0.4, 2.15, -0.8], SQ2.map((text, i) => ({ text, from: Math.min(i, 3) })), { ink: 'chalk', lit: litAt(l, [0.4, 4.8, 9.0, 13.2, 17.6]), h: 0.22, to: 4 }),
    ...wordSlate('de-four', [0.4, 2.15, -0.8], pad(['√4: a² = 4b², a = 2c', 'c² = b²: b need not be even', `${DESC.map((x) => x.join('/')).join(' → ')}: stops`]).map((text) => ({ text })), { ink: 'chalk', lit: l > 26.4 ? 2 : 1, h: 0.22, from: 4 }),
    { id: 'de-ab', kind: 'text', text: pairNow ? pairNow.join('/') : ['a/b', 'a/b', 'c/b', 'a/2 / b/2', 'a/4 / b/4'][k], pos: [p[0], p[1] + 1.05, 0.2], height: 0.3, material: 'gold', channel: 3, g: 80 },
    ...(l >= 17.6 && l < 22.0 ? [strike('de-x', [p[0], p[1] + 1.05, 0.2], 'a/4 / b/4', 0.3, { float: 'a strike through a pair that cannot exist' })] : []),
  ];
}, (l, end) => [
  lab('dsr', 'search b ≤ 3000: no pair a² = 2b²', [0, -2.3, 0.8], { tone: 'dim', size: 'xs', alpha: end(30.8) }),
]);

const coda = set('cd', (l) => [
  floor('cd-floor'), ...DOWN.pieces, ...walker('cd-w', DOWN.treads.at(-1)),
  ...wordSlate('cd-sl', [0.2, 1.7, -0.6], [{ text: 'least element ⇔ induction' }, { text: 'next: gf02d2, bottoming out' }], { ink: 'chalk', lit: 0, h: 0.24 }),
]);

const SETS = { strong, factor, floor: floorSet, descent, coda };

export const CREDIT = Object.freeze({
  text: 'Standard mathematics in our own words: strong induction, well-ordering and infinite descent; on Wikipedia, Well-ordering principle (CC BY-SA 4.0)',
  href: 'https://en.wikipedia.org/wiki/Well-ordering_principle',
  note: 'No text or figure of Gödel, Escher, Bach is reproduced. The factorisation, the descents and the searches are computed by js/core/gebf/induction.js and gf02-cinema.js.',
});

/** Our own anchor for this dive (held to the palette's rules: a concrete noun in the lexicon that says what it shares). */
export const ANCHORS = Object.freeze({ domain: 'Plants', anchors: Object.freeze([Object.freeze({ noun: 'root', shares: 'a factor tree branching down to prime tips' })]) });

export const CAST = Object.freeze([
  part('well-ordering and descent', 'staircase', 'stone', 'floor',
    'every non-empty set of naturals has a least element; a least counterexample m = k + 1 meets the step at k', 'a staircase down to a stone floor: every walker going down stops on some lowest step',
    'gf02d1.floor', 'The walker moves in time and the stairs suggest unit steps, while a descent may jump many values at once, and the argument is timeless.'),
  part('a set with no least element', 'well', 'water', 'floor',
    'the integers, where n - 1 lies below every n, and the positive fractions, where q/2 lies below q', 'a well shaft beside the stairs whose water lies ever further down',
    'gf02d1.well', 'A real well has a bottom somewhere; the shaft stands for an order with no least element at all, which no hole in the ground is.'),
  part('the recursion inside a strong-induction proof', 'root', 'root', 'factor',
    'n = ab split at the least divisor, both parts smaller, until every tip is prime', 'a root splitting into thinner roots, each tip a gold prime',
    'gf02d1.root', 'A root grows from its tip outward over time; the factor tree is read from the top down, and its shape is fixed by n.'),
  part('Q(n) of strong induction', 'counter', 'brass', 'strong',
    'Q(n): P(k) for every k <= n, which ordinary induction carries step by step', 'a brass rod laid along every stair up to step n',
    'gf02d1.counter', 'The rod grows in time, one stair after another, while Q(n) is a single statement about all the stairs below n at once.'),
]);

export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });
