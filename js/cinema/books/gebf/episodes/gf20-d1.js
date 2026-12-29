/**
 * Deep dive gf20d1 of the GEB foundations (book gebf), "Rosser: consistency alone suffices" (plan section 4, gf20 dive 1;
 * coverage/s5.json scenes `track` and `rigor`): Rosser's sentence from the diagonal lemma; T ⊬ R and T ⊬ ¬R from plain
 * consistency, each step on the slate, the bounded check below a post shown on the track; why decidable axioms are needed;
 * essential incompleteness; R true in ℕ; Gödel 1931 and Rosser 1936; the races counted. Every value is computed by
 * js/core/gebf/diag.js and gf20-cinema.js (./gf20-values.js). The track: two lanes of a running track with numbered posts.
 */
import { makeDive, indexOf, part } from '../../../dive-kit.js';
import { A as Anchor, G as Group } from '../palettes/kit.js';
import { set, lab, win, floor, txt, GROUND, kerb, plaque, lamps, range, clamp01, track, runner, postX, TRACK } from './gf20-kit.js';
import { keyed, fr, stage as stageBy, T6, beats as B } from './gf18-play.js';
import { shotAt, slate } from './gf18-sets.js';
import { turnSets } from './gf17.js';
import * as V from './gf20-values.js';
import { PROOFS as ALL } from './gf20-rigor.js';

export const PAT = Object.freeze({ track: 'owwwwo', first: 'owwwwo', second: 'owwwwo', essential: 'ooooo', rigor: 'oo' });
/** What a phone shows at each caption: t the thing the caption speaks of, f the slate (a line that is pure formula, only on w). */
export const MARK = Object.freeze({ track: 'tfffft', first: 'tfffft', second: 'tfffft', essential: 'ttttt', rigor: 'tt' });
const stage = (o, pat, thing) => stageBy(o, pat, thing, MARK[o.id]);
const TRACKP = fr([-2.45, -1.0, 0], 5.8);
const THING = [[-2.45, -1.1, 0], 6.6, TRACKP];
const T5 = T6.slice(0, 5);
/** The posts the films use: a proof of R at post 3 (first half), a proof of ¬R at post 2 (second half). */
export const N_R = 3; export const M_NR = 2;
export const PLAY = Object.freeze(keyed({
  id: 'gf20d1',
  title: 'Rosser: consistency alone suffices',
  scenes: [
    stage({
      id: 'track', dur: 24, title: 'A race of proofs',
      beats: B(T6, [
        { say: 'Read Rosser\'s R as: every proof of R has a smaller proof of ¬R.', concept: 'Rosser\'s sentence' },
        'R comes from the diagonal lemma, applied to that sharper ψ.',
        'Q pins down what lies below n̄, and orders every x against n̄.',
        'T is consistent, axiomatized and contains Q; nothing about ω.',
        'Gödel 1931 assumed ω-consistency; Rosser 1936 needs consistency alone.',
        'Posts are code sizes, not seconds: the race is an order, not a time.',
      ]),
    }, PAT.track, THING),
    stage({
      id: 'first', dur: 24, title: 'T does not prove R',
      beats: B(T6, [
        'Suppose n codes a proof of R: the gold runner stands at post n.',
        'Σ1-completeness gives T ⊢ Prf(n̄, ⌜R⌝); with R, T ⊢ ∃y<n̄ Prf(y, ⌜¬R⌝).',
        'T is consistent and proves R, so no proof of ¬R exists.',
        'So T refutes each Prf(k̄, ⌜¬R⌝) for k below n: finitely many.',
        'A bounded ∃ is a finite disjunction: T ⊢ ¬∃y<n̄ Prf(y, ⌜¬R⌝).',
        'Every post below n is checked and empty: T is inconsistent. ∎',
      ]),
    }, PAT.first, THING),
    stage({
      id: 'second', dur: 24, title: 'T does not prove ¬R',
      beats: B(T6, [
        'Suppose m codes a proof of ¬R: the blue runner stands at post m.',
        'T ⊢ Prf(m̄, ⌜¬R⌝), and T refutes Prf(k̄, ⌜R⌝) for each k ≤ m.',
        'Take any x with Prf(x, ⌜R⌝): x ≤ m̄ is excluded case by case.',
        'Otherwise m̄ < x, and m itself is a proof of ¬R below x.',
        'So T ⊢ R; with T ⊢ ¬R, T is inconsistent. ∎',
        'Both halves need the bound: unbounded, the first needs ω-consistency again.',
      ]),
    }, PAT.second, THING),
    stage({
      id: 'essential', dur: 20, title: 'Every extension, still incomplete',
      beats: B(T5, [
        'Decidable axioms are needed: Prf must be computable to be represented.',
        'Axioms listed by a program suffice: Craig\'s trick makes them decidable.',
        { say: 'Essential incompleteness: every consistent, axiomatized theory containing Q is incomplete.', concept: 'essential incompleteness' },
        'If T is consistent, neither R nor ¬R is proved, so R is true.',
        'Like G, R\'s truth rests on Con(T), assumed from outside T.',
      ]),
    }, PAT.essential, THING),
    stage({
      id: 'rigor', dur: 12, title: 'The races, counted',
      beats: B([0.4, 5.6], [
        `${V.RACES.length} races of first proofs: ${V.RACES_CONSISTENT} consistent, each of the right shape.`,
        'These runs test our race table; Rosser\'s theorem is proved on paper.',
      ]),
    }, PAT.rigor, [[-2.3, -0.8, 0], 7.0, fr([-2.3, -0.4, 0], 6.4)]),
  ],
}));

export const INDEX = indexOf(PLAY);
export const CREDIT = Object.freeze({
  text: 'Standard mathematics in our own words; read before the design: the Open Logic Project, "Incompleteness and Provability" (Theorem inp.7, Rosser\'s theorem for a consistent, axiomatizable theory extending Q, with RProv(y) := ∃x (Prf(x, y) ∧ ∀z (z < x → ¬Ref(z, y))) and both halves; CC BY); the Stanford Encyclopedia of Philosophy, "Gödel\'s Incompleteness Theorems" (section 2.5: Rosser 1936 removes ω-consistency; section 1.2: essential incompleteness); Wikipedia, "Rosser\'s trick" (Rosser 1936, "Extensions of some theorems of Gödel and Church"; a proof of ¬ρ with a smaller code); on how the thing shown is built: Wikipedia, "Running track" (lanes numbered from the inside, a rubber surface, a 400 m first lane)',
  href: 'https://builds.openlogicproject.org/content/incompleteness/incompleteness-provability/incompleteness-provability.pdf',
  note: 'No text or figure of Gödel, Escher, Bach is reproduced. Every count is our own computation. Rosser\'s theorem is proved on paper, step by step on screen; our runs test the race table and the bounded check on samples.',
});

/** This dive's own anchors (the dive kit's mod.ANCHORS): things of a race course. */
export const ANCHORS = Group('Race course', Anchor('post', 'marks one numbered place beside the lanes'), Anchor('lamp', 'lights when one case is checked'));
export const CAST = Object.freeze([
  part('Rosser\'s sentence', 'running track', 'stone', 'track',
    'the gold runner is a proof of R, the blue one a proof of ¬R; R claims the blue one always reaches a smaller post first', 'two lanes of red track with white lines, numbered wooden posts beside them',
    'gf20d1.track', 'Runners run in time; proofs are only ordered by the size of their codes, and the posts are code sizes, not seconds.'),
  part('the bounded check', 'post', 'wood', 'first',
    'each post below the gold runner is a number k; its lamp lights when T has refuted "k codes a proof of ¬R"', 'wooden posts with brass cups, lamps lit one by one below the runner',
    'gf20d1.posts', 'A post can be visited; the refutation of each k is a proof in T, and only the bound makes them finitely many.'),
  part('essential incompleteness', 'milestone', 'stone', 'essential',
    'each milestone is a theory on the way: Q, PA, PA with R, PA with ¬R; each still has an undecided sentence', 'four stone milestones along the track, named on a kerb',
    'gf20d1.essential', 'Milestones end where the road ends; the theories never end, and each new one brings a new undecided sentence.'),
  part('the races counted', 'lamp', 'gold', 'rigor',
    'each gold lamp is one race of first proofs whose verdict on R matches the hand count', 'a row of brass cups on an iron rail, gold lamps lit',
    'gf20d1.rigor', 'Thirty-six lamps are thirty-six races; Rosser\'s theorem covers every proof list, which no rail can hold.'),
]);

export const PROOFS = Object.freeze({
  'gf20d1.track': ALL['gf20d1.track'],
  'gf20d1.posts': ALL['gf20d1.posts'],
  'gf20d1.essential': ALL['gf20d1.essential'],
  'gf20d1.rigor': ALL['gf20d1.rigor'],
});

// ================================================ sets ===================================================================
const lit = (n) => (k) => k < n;
const ROSSER_LINES = ['R ↔ ∀x (Prf(x, ⌜R⌝) →', '        ∃y<x Prf(y, ⌜¬R⌝))', 'Q ⊢ y<n̄ ↔ y=0̄ ∨ … ∨ y=(n−1)‾', 'Q ⊢ x ≤ n̄ ∨ n̄ < x'];
/** The gold runner (a proof of R) runs to post n, the blue one to post m, at local time l (null: off the track). */
const run = (l, to, t0) => Math.min(to, Math.max(0, (l - t0) / 0.7));
const trackSet = set('tk', (l) => [
  floor('tk-floor'),
  ...track('tkt'),
  runner('tkr', run(l, N_R, 1.0), 0, true),
  runner('tkn', run(l, M_NR, 1.4), 1, false),
  ...slate('tk', ROSSER_LINES, l, [1, 1, 2, 2], [1, 1, 2, 2]),
], (l) => [
  lab('r', 'proof of R', [postX(N_R) + 0.2, GROUND + 0.75, TRACK.lanes[0]], { tone: 'gold', size: 'xs', alpha: win(l, 1.5, 2.1) }),
  lab('n', 'proof of ¬R', [postX(M_NR) - 0.2, GROUND + 0.75, TRACK.lanes[1] + 0.3], { tone: 'light', size: 'xs', alpha: win(l, 1.9, 2.5) }),
  lab('brk', 'posts are code sizes, not seconds', [-2.1, GROUND + 2.45, -1.2], { tone: 'ember', size: 'xs', alpha: win(l, 20.9, 21.5) }),
]);
const FIRST_LINES = ['1. n codes a proof of R', '2. T ⊢ Prf(n̄, ⌜R⌝), T ⊢ R', '   so T ⊢ ∃y<n̄ Prf(y, ⌜¬R⌝)', '3. no proof of ¬R at all', '4. T ⊢ ¬Prf(k̄, ⌜¬R⌝), k < n', '5. T ⊢ ¬∃y<n̄ Prf(y, ⌜¬R⌝)'];
/** Posts checked below n while the last caption plays, one every 0.6 s. */
export const checkedAt = (l) => (shotAt(l) === 5 ? range(N_R).filter((k) => l >= 20.9 + 0.6 * k).length : shotAt(l) >= 3 ? N_R : 0);
const first = set('fs', (l) => [
  floor('fs-floor'),
  ...track('fst', lit(checkedAt(l))),
  runner('fsr', run(l, N_R, 1.0), 0, true),
  ...slate('fs', FIRST_LINES, l, [1, 1, 1, 2, 3, 4], [1, 1, 1, 2, 3, 4]),
  ...(shotAt(l) === 5 && l > 22.6 ? plaque('fsx', postX(N_R) + 1.3, ['T ⊢ R and', 'T ⊢ ¬R: inconsistent'], { z: -0.3, y: GROUND + 1.75, h: 0.15, inks: ['chalk', 'rust'], float: 'a plaque on its stand' }) : []),
], (l) => [
  lab('chk', 'below post n: no proof of ¬R', [postX(1), GROUND + 2.45, -1.2], { tone: 'gold', size: 'xs', alpha: win(l, 21.0, 21.6) }),
]);
const SECOND_LINES = ['1. m codes a proof of ¬R', '2. T ⊢ ¬Prf(k̄, ⌜R⌝), k ≤ m', '3. Prf(x, ⌜R⌝), x ≤ m̄: excluded', '4. m̄ < x: y := m̄ < x works', '5. T ⊢ R, and T ⊢ ¬R  ∎'];
const second = set('sc', (l) => [
  floor('sc-floor'),
  ...track('sct', lit(shotAt(l) >= 2 ? M_NR + 1 : 0)),
  runner('scn', run(l, M_NR, 1.0), 1, false),
  ...slate('sc', SECOND_LINES, l, [1, 1, 2, 3, 4], [1, 1, 2, 3, 4]),
], (l) => [
  lab('x', 'any proof of R lies beyond post m', [postX(M_NR + 2), GROUND + 0.75, TRACK.lanes[0]], { tone: 'gold', size: 'xs', alpha: win(l, 12.9, 13.5, 16.0, 16.4) }),
]);
const STONES = Object.freeze(['Q', 'PA', 'PA + R', 'PA + ¬R']);
const STONE_X = Object.freeze([0.5, 1.5, 2.5, 3.5].map((k) => postX(0) + k * TRACK.dx));
const essential = set('es', (l) => [
  floor('es-floor'),
  ...track('est', () => false, { numbers: false }),
  ...STONE_X.map((x, i) => ({ id: `es${i}-milestone`, kind: 'slab', material: 'stone', channel: 1, tint: '#6a645b', pos: [x, GROUND + 0.3, -0.98], size: [0.42, 0.6, 0.25], g: 30 })),
  ...STONE_X.map((x, i) => txt(`esn${i}`, STONES[i], [x, GROUND + 0.8, -1.3 + 0.1 + 0.05 + 0.02], { h: 0.17, ink: shotAt(l) >= 2 ? 'gold' : 'chalk' })),
], (l) => [
  lab('und', 'each: a sentence it cannot decide', [-2.2, GROUND + 2.45, -1.2], { tone: 'gold', size: 'xs', alpha: win(l, 8.9, 9.5) }),
]);
const rigorSet = set('rq', () => [
  floor('rq-floor'),
  ...lamps('rq', -4.5, 0.12, GROUND + 1.6, -0.1, V.RACES.length, (i) => V.RACES[i].consistent),
  ...kerb('rqk', -5.0, 0.4, 0.75, [[-2.4, `${V.RACES_CONSISTENT} of ${V.RACES.length} races consistent`, 'gold']], { h: 0.17 }),
], () => [
  lab('rows', 'one lamp per race; lit: consistent', [-2.4, GROUND + 2.1, -0.1], { tone: 'light', size: 'xs' }),
]);

export const SETS = turnSets(PLAY, { track: trackSet, first, second, essential, rigor: rigorSet }, PAT);
export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });
export { clamp01 };
