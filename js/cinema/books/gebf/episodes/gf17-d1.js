/**
 * Deep dive gf17d1 of the GEB foundations (book gebf), "Gears that copy and drop: S, K, I and Θ" (plan section 4, gf17 dive 1;
 * coverage/s5.json scenes `gears` and `rigor`): combinatory logic as three gear blocks, I that passes a shaft, K that keeps the
 * first and drops the second, S that copies its third shaft into two sockets; S K K x → x in two steps; bracket abstraction;
 * Turing's Θ (1937): Θ f → f (Θ f) in two β-steps; factorial as the fixed point of a rule that never calls itself, run on Church
 * numerals for n = 0..4; Θ of "not" has no normal form (cut at 200 steps); Curry's paradox and typed calculi, stated. Every term
 * and count is computed by js/core/gebf/ski.js (./gf17-values.js).
 */
import { makeDive, indexOf, part } from '../../../dive-kit.js';
import { set, lab, win, floor, proof, inksFor, txt, GROUND, SLATE, kerb, range, textBoard, inkLines, gearBlock, gbench, shaft, crank, BENCH_TOP, lamps, RED, card, vane } from './gf17-kit.js';
import { keyed, fr, stage, T6 } from './gf17-play.js';
import { turnSets } from './gf17.js';
import * as V from './gf17-values.js';

export { PROOFS } from './gf17-rigor.js';

const shotAt = (l, times = T6) => Math.max(0, times.filter((t) => l >= t).length - 1);
const B = (ts, lines) => lines.map((s, i) => (typeof s === 'string' ? { at: ts[i], say: s } : { at: ts[i], ...s }));
const slate = (id, lines, l, froms, lights, n) => proof(`${id}-pf`, SLATE, lines, { h: 0.15, froms, inks: inksFor(l, T6.slice(0, n), lights) });

export const PAT = Object.freeze({ gears: 'owoow', theta: 'owoo', factorial: 'oowo', loop: 'oowo', rigor: 'ooo' });
const BENCH = [[-2.35, -0.95, 0], 8.4, fr([-2.35, -0.2, 0], 5.4)];

export const PLAY = Object.freeze(keyed({
  id: 'gf17d1',
  title: 'Gears that copy and drop: S, K, I and Θ',
  scenes: [
    stage({
      id: 'gears', dur: 20, title: 'Three gear blocks',
      beats: B(T6, [
        'Schönfinkel 1924, then Curry: computing with no variables, only S, K and I.',
        'I passes x; K keeps x, drops y; S copies z.',
        `${V.SKK.join(' → ')}: ${V.SKK.length - 1} steps.`,
        'S copies its third shaft: duplication is free in logic, not in brass.',
        `Bracket abstraction turns λx.x into ${V.ID}, and any λ-term into S, K, I.`,
      ]),
    }, PAT.gears, BENCH),
    stage({
      id: 'theta', dur: 16, title: 'Turing\'s fixed-point combinator',
      beats: B(T6, [
        'Turing 1937: A = λx.λy.y (x x y), and Θ = A A.',
        'Θ f: feed A to A, then f: two β-steps.',
        `The result is f (Θ f): a fixed point of f${V.THETA_OK ? ', checked' : ''}.`,
        `Written with S, K and I alone, Θ has ${V.THETA_LEAVES} leaves.`,
      ]),
    }, PAT.theta, [BENCH[0], BENCH[1], [BENCH[2], fr([-0.85, 0.3, 0], 4.4)]]),
    stage({
      id: 'factorial', dur: 16, title: 'Factorial without calling itself', model: 'our terms: Church numerals',
      beats: B(T6, [
        'F r n is 1 at 0, else n · r (n − 1).',
        'Θ F is a fixed point of F, so Θ F computes factorial.',
        `Church numerals, n = 0 to 4: ${V.FACTS.map((f) => f.value).join(', ')}.`,
        `Each by rewriting alone: ${V.FACTS.map((f) => f.steps).join(', ')} β-steps.`,
      ]),
    }, PAT.factorial, BENCH),
    stage({
      id: 'loop', dur: 16, title: 'A fixed point of "not"',
      beats: B(T6, [
        'True = λx.λy.x, false = λx.λy.y, not b = b false true.',
        `Θ not after ${V.NOT.steps} steps: still reducible, ${V.NOT.size} symbols, and growing.`,
        'Curry\'s paradox: with Θ in a logic, every sentence becomes provable.',
        'Simply typed terms always halt, so no typed Θ exists.',
      ]),
    }, PAT.loop, BENCH),
    stage({
      id: 'rigor', dur: 12, title: 'The cases, counted',
      beats: B(T6, [
        `${V.RIGOR_SKI} closed terms reduced to normal forms worked out by hand: ${V.RIGOR_SKI} of 24.`,
        `Θ f → f (Θ f) checked for ${V.RIGOR_THETA} different f: ${V.RIGOR_THETA} of 20.`,
        'These runs test our reducer. The rules themselves are proved on paper.',
      ]),
    }, PAT.rigor, BENCH),
  ],
}));

export const INDEX = indexOf(PLAY);
export const CREDIT = Object.freeze({
  text: 'Standard mathematics in our own words; read before the design: the Stanford Encyclopedia of Philosophy, "Combinatory Logic" (the S, K, I rules, Schönfinkel 1924 and Curry, the fixed-point theorem, bracket abstraction, Curry\'s paradox, no simply typable fixed-point combinator by Tait\'s theorem); Wikipedia, "Fixed-point combinator" (Turing\'s Θ of 1937, Θ f reduces to f (Θ f), factorial) and "SKI combinator calculus"; the Open Logic Project, "Computability Theory" (diag x = x x, l = λx. g (x x)); on how a gear train is built: Wikipedia, "Gear train"',
  href: 'https://plato.stanford.edu/entries/logic-combinatory/',
  note: 'No text or figure of Gödel, Escher, Bach is reproduced. Every term, step count and value is computed by js/core/gebf/ski.js. The gears are our picture: real gears cannot copy a shaft.',
});
export const CAST = Object.freeze([
  part('combinators and the fixed-point combinator', 'gear', 'brass', 'gears',
    'I is a block that passes its shaft, K one that keeps the first shaft and drops the second, S one that copies its third shaft into two sockets; a chain of blocks turned by the crank is a term being reduced', 'brass gear blocks on a stone bench, iron shafts between them, a crank at the right',
    'gf17d1.gears', 'Real gears cannot copy a shaft: S makes a second shaft out of nothing, which logic allows and brass does not.'),
  part('one reduction step', 'clockwork', 'iron', 'theta',
    'each turn of the iron crank is one step at the leftmost outermost redex; Θ f turned until f stands in front, then the same chain again behind it', 'an iron crank on its post beside the bench of blocks',
    'gf17d1.theta', 'A crank turns as long as it is pushed; a reduction stops by itself when no rule applies, and for Θ f it never does.'),
  part('factorial as a fixed point', 'punched card', 'wax', 'factorial',
    'the card carries F, a rule that never calls itself; Θ F reads the card again at each step, and the values 1, 1, 2, 6, 24 come out', 'a cream card in wooden feet with the rule F written on it',
    'gf17d1.factorial', 'A card is read by a machine from outside; Θ F needs no reader, it rewrites itself into one more copy of F.'),
  part('a fixed point of not', 'weathervane', 'iron', 'loop',
    'not flips true and false as the vane swings between two winds; Θ not keeps flipping and the term keeps growing, never settling', 'an iron weathervane on its post beside the bench',
    'gf17d1.loop', 'A vane settles when the wind drops; Θ not has no wind to wait for, it grows at every step and settles never.'),
]);

// ---- the bench of gears ----------------------------------------------------------------------------------------------------
export const GX = Object.freeze({ S: -4.35, K: -3.55, I: -2.75 });
const bench = (pre, l, o = {}) => [
  gbench(`${pre}b`, -3.4, 3.3),
  ...Object.entries(GX).flatMap(([n, x], i) => gearBlock(`${pre}g${n}`, x, l * (i % 2 ? -0.6 : 0.6))),
  ...[['S', 'K'], ['K', 'I']].map(([a, b]) => shaft(`${pre}s${a}`, [GX[a] + 0.3, BENCH_TOP + 0.3, 0.1], [GX[b] - 0.3, BENCH_TOP + 0.3, 0.1], { dropped: o.drop && a === 'K' })),
  ...(o.copy ? [shaft(`${pre}sc`, [GX.S - 0.2, BENCH_TOP + 0.75, 0.1], [GX.S + 0.2, BENCH_TOP + 0.75, 0.1])] : []),
  ...crank(`${pre}c`, -1.95, l * 0.8),
  ...kerb(`${pre}k`, -4.9, -1.5, 1.0, Object.entries(GX).map(([n, x]) => [x, n, 'gold']), { h: 0.2 }),
];
const board = (id, lines, o = {}) => { const tb = textBoard(id, -0.85, GROUND + 2.25, -0.4, lines, { h: 0.14, rows: o.rows ?? lines.length, w: o.w ?? 3.0 }); return [...tb.pieces, ...lines.flatMap((t, r) => inkLines(`${id}l${r}`, [t], tb.at(r), 0.14, o.runs?.[r] ?? []))]; };

const GL = ['I x → x', 'K x y → x', 'S x y z → x z (y z)', 'S K K = I', `[x] x = ${V.ID}`];
const gears = set('ge', (l) => {
  const k = shotAt(l);
  return [
    floor('ge-floor'),
    ...bench('ge', l, { drop: k === 2, copy: k === 3 }),
    ...board('geb', k >= 2 ? V.SKK.map((s, i) => `${i}: ${s}`) : ['I x → x', 'K x y → x', 'S x y z → x z (y z)'], { rows: 3 }),
    ...slate('ge', GL, l, [1, 1, 1, 2, 4], [1, 1, 1, 2, 4], 5),
  ];
}, (l) => [
  lab('brk', 'copied: +1 shaft, which brass cannot make', [GX.K, BENCH_TOP + 1.05, 0.4], { tone: 'ember', size: 'xs', alpha: win(l, 13.0, 13.6, 16.0, 16.4) }),
]);
const TH = V.THETA; const T1 = TH[1].indexOf(' f') > 0 ? [TH[1].slice(0, 28), `  ${TH[1].slice(28)}`] : [TH[1]];
const TL = ['A = λx.λy.y (x x y)', 'Θ = A A', 'Θ f →β f (Θ f)', `in S, K, I: ${V.THETA_LEAVES} leaves`];
const theta = set('th', (l) => {
  const k = shotAt(l); const lines = [TH[0], ...(k >= 1 ? T1 : []), ...(k >= 2 ? [TH[2]] : [])];
  return [
    floor('th-floor'),
    ...bench('th', l),
    ...board('thb', lines, { rows: 4, w: 3.9, runs: lines.map((t) => (t.startsWith('f (') ? [[0, 1, 'gold']] : [])) }),
    ...slate('th', TL, l, [0, 0, 2, 3], [0, 0, 2, 3], 4),
  ];
});
const factorial = set('fa', (l) => {
  const k = shotAt(l); const rows = V.FACTS.map((f, n) => `${n}! = ${String(f.value).padEnd(3)} ${k >= 3 ? `${f.steps} steps` : ''}`.trimEnd());
  return [
    floor('fa-floor'),
    ...bench('fa', l),
    ...board('fab', k >= 2 ? rows : ['F r n = 1 if n = 0,', '  else n · r (n − 1)', 'fact = Θ F'], { rows: 5 }),
    ...card('facd', -0.95, GROUND + 0.75, 0.55, ['F r n:', 'no call', 'to itself'], { h: 0.13, w: 1.2 }),
    ...slate('fa', ['F: no call to itself', 'Θ F = F (Θ F)', 'so Θ F is factorial'], l, [0, 1, 1], [0, 1, 1], 4),
  ];
});
const loop = set('lp', (l) => {
  const k = shotAt(l);
  return [
    floor('lp-floor'),
    ...bench('lp', l),
    ...vane('lpv', -5.35, 0.8, Math.PI * Math.floor(l / 1.2) + 0.3),
    ...board('lpb', ['not b = b false true', `sizes: ${V.NOT.sizes.slice(0, 7).join(' ')}`, `after ${V.NOT.steps} steps: ${V.NOT.size}`, k >= 1 ? 'never in normal form' : ''].filter(Boolean), { rows: 4, runs: [[], [], [], [[0, 30, 'rust']]] }),
    ...slate('lp', ['Θ not: no normal form', 'Curry: Θ in a logic', '  proves every sentence', 'typed: every term halts'], l, [1, 2, 2, 3], [1, 2, 2, 3], 4),
  ];
});
const rigor = set('rq', (l) => {
  const k = shotAt(l);
  return [
    floor('rq-floor'),
    ...lamps('rq1', -4.7, 0.19, GROUND + 1.6, 0.0, 24, (i) => k >= 0 && i < V.RIGOR_SKI),
    ...lamps('rq2', -4.7, 0.19, GROUND + 0.8, 0.4, 20, (i) => k >= 1 && i < V.RIGOR_THETA),
    ...kerb('rqk', -4.9, 0.4, 1.0, [[-3.6, `terms: ${V.RIGOR_SKI} of 24`, 'gold'], [-1.2, k >= 1 ? `Θ f: ${V.RIGOR_THETA} of 20` : '', 'gold']].filter(([, t]) => t), { h: 0.15 }),
  ];
}, (l) => [
  lab('rows', 'top row: terms · lower row: Θ f', [-2.5, GROUND + 2.1, 0.2], { tone: 'light', size: 'xs', alpha: win(l, 1.0, 1.6) }),
]);

export const SETS = turnSets(PLAY, { gears, theta, factorial, loop, rigor }, PAT);
export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });
export { RED };
