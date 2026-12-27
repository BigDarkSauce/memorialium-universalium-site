/**
 * Film gf02 of the GEB foundations (book gebf), "Induction, recursion and well-founded descent": the screenplay (pure data),
 * its index, credit and cast. Plan: docs/rebuild/gebf-study/01-PALACE-PLAN.md section 4 (gf02) and coverage/s1.json; the
 * narration is in our own words from phase3/ch02.md. Every number in a caption is computed (./gf02-values.js).
 *
 *   numerals   bare ground and one stone at a time: 0, S, SSS0; no stone below the ground          (ch02.A.1)
 *   cairns     two cairns, stones moved one by one: 2 + 2 in three equations, 2 x 3 = 6           (ch02.A.1)
 *   fibonacci  base cases, F(10) = 55, the call tree of F(5): 15 calls; f(n) = f(n+1) + 1 refused  (ch02.A.2, A.3)
 *   dominoes   the principle: base, step, every domino; a proof, not a process                     (ch02.B.1)
 *   sum        1 + ... + n = n(n+1)/2, one line per beat, beside a staircase of stones              (ch02.B.2)
 *   warnings   2^n > n proved; n^2 + n + 41 prime to 39, 1681 = 41^2 at 40                          (ch02.B.2)
 *   horses     the empty overlap at 1 -> 2; 2^n > n^2 false at 2, 3, 4; the hold: repair the row    (ch02.B.3)
 *   stairs     strong induction, well-ordering, infinite descent: a preview of dive 1               (bridge)
 *   dolls      structural induction; MIU recast; brackets as nesting dolls, the counter             (ch02.D.1, D.2)
 *   catalan    five strings of three pairs, Catalan numbers, a shattering doll, two readings        (ch02.D.2, D.3)
 *   bottom     an hourglass: a measure that runs down; leads to dive 2                               (bridge)
 *   coda       Figure and Ground; next station; the GEB stations this prepares
 */
import { indexOf, part } from '../../../dive-kit.js';
import * as V from './gf02-values.js';
import { phonedAt } from '../../cmrb/episodes/c04-parts.js';

const at = (t, pos, look, span = 10) => ({ at: t, pos, look, span });
// Camera keys at a scene's very end move 1.6 s earlier, so the path glides into the next scene's first key instead of jumping.
const keyed = (play) => ({ ...play, scenes: play.scenes.map((s) => ({ ...s, camera: s.camera.map((c) => (c.at >= s.dur - 0.01 ? { ...c, at: s.dur - 1.6 } : c)), shots: s.shots.map((sh, k) => ({ ...sh, key: `${s.id}#${k}` })) })) });
const first = { dur: 3.0, stagger: 0.6, lift: 0.8 };
const step = (t) => ({ at: t, dur: 1.0, stagger: 0.2 });

export const PLAY = Object.freeze(keyed({
  id: 'gf02',
  title: 'Induction, recursion and well-founded descent',
  scenes: [
    {
      id: 'numerals', dur: 18, title: 'Bare ground and one more stone',
      beats: [
        { at: 0.4, say: 'Bare ground is the first number, 0. One move: set one more stone.' },
        { at: 4.8, say: 'That move is the successor, S: it gives the next number.', concept: 'successor' },
        { at: 9.2, say: `Three is three stones on bare ground: S S S 0, written ${V.NUM3}.` },
        { at: 13.6, say: 'No stone lies below the ground: the naturals have nothing below 0.' },
      ],
      camera: [at(0, [0.0, 1.2, 10.0], [0.0, 0.4, 0], 8.5), at(18, [0.2, 1.1, 9.6], [0.1, 0.3, 0], 8.5)],
      shots: [{ at: 0.4, ...first }, step(13.8)],
    },
    {
      id: 'cairns', dur: 26, title: 'Two cairns, stones moved one by one',
      beats: [
        { at: 0.4, say: 'Addition is defined by two equations that call themselves.', concept: 'recursive definition' },
        { at: 4.6, say: 'a + 0 = a; and a + Sb = S(a + b).' },
        { at: 8.8, say: '2 + 2: one stone crosses over, by the second equation.' },
        { at: 13.0, say: 'Another crosses, the same equation again; now the second cairn is empty.' },
        { at: 17.2, say: `The first equation ends it: ${V.ADD22.at(-1)}. Four, in three equations.` },
        { at: 21.6, say: `Times is defined the same way, and 2 × 3 = ${V.MUL23_VALUE}.` },
      ],
      camera: [at(0, [0.0, 1.3, 10.4], [0.0, 0.5, 0], 9), at(13, [0.2, 1.2, 10.0], [0.1, 0.5, 0], 9), at(26, [0.3, 1.3, 10.4], [0.2, 0.5, 0], 9.2)],
      shots: [{ at: 0.4, ...first }, step(8.8), step(21.6)],
    },
    {
      id: 'fibonacci', dur: 24, title: 'Calls that go downward',
      beats: [
        { at: 0.4, say: 'A definition is legitimate when every call goes to a smaller argument.' },
        { at: 4.8, say: 'Fibonacci: F(0) = 0, F(1) = 1, F(n) = F(n−1) + F(n−2).' },
        { at: 9.0, say: `Two base cases, because the rule reaches back two places. F(10) = ${V.FIBS[10]}.`, concept: 'base case' },
        { at: 13.2, say: `The naive procedure calls itself twice: F(5) makes ${V.F5_CALLS} calls.` },
        { at: 17.4, say: `Calls are 2F(n+1) − 1; keeping two values takes ${V.F5_ITER} steps.` },
        { at: 21.0, say: 'f(n) = f(n+1) + 1 calls upward: f(0) ≥ k for every k. Nothing.' },
      ],
      camera: [at(0, [0.0, 1.3, 10.6], [0.0, 0.5, 0], 9.5), at(24, [0.3, 1.3, 10.4], [0.1, 0.5, 0], 9.5)],
      shots: [{ at: 0.4, ...first }, step(9.0), step(13.2), step(21.0)],
    },
    {
      id: 'dominoes', dur: 22, title: 'A row of dominoes',
      beats: [
        { at: 0.4, say: 'Induction: if P(0) holds, and P(n) gives P(n+1), then every P(n).' },
        { at: 5.0, say: 'The base pushes domino 0; the step spaces each to reach the next.', concept: 'induction step' },
        { at: 9.6, say: 'The step is one proof about an arbitrary n, used again and again.' },
        { at: 14.0, say: 'The row runs past the horizon: no domino ever needs to fall.' },
        { at: 18.4, say: 'Induction is a proof, not a process: it holds at once for all.' },
      ],
      // phone: the first five and the push, then the middle of the row, then its end and the horizon; the slate stays above the frame
      camera: phonedAt([at(0, [1.6, 1.6, 10.2], [0.0, -0.2, 0], 11), at(11, [2.4, 1.4, 9.6], [0.6, -0.3, 0], 11), at(22, [3.0, 1.6, 9.8], [1.2, -0.2, 0], 11.5)], [[0, [-4.1, -1.95, 0], 3.3], [10.3, [-0.35, -2.03, 0], 3.3], [14.7, [4.0, -3.5, 0], 4.8]]),
      shots: [{ at: 0.4, ...first }, step(14.0)],
    },
    {
      id: 'sum', dur: 28, title: 'The sum formula, one line at a time',
      beats: [
        { at: 0.4, say: 'Claim: 1 + … + n = n(n+1)/2. Base n = 0: both 0.' },
        { at: 4.8, say: 'Step: assume it for n. This is the induction hypothesis.' },
        { at: 8.8, say: 'Add n + 1 to both sides: a new column of stones.' },
        { at: 12.8, say: 'Write n + 1 over the denominator 2.' },
        { at: 16.8, say: 'Factor out n + 1: (n+1)(n+2)/2, the formula for n + 1.' },
        { at: 21.2, say: `Checked for n = 0 to 100: ${V.SUM_CHECK.checked} cases. Only the step proves it.` },
      ],
      camera: [at(0, [0.0, 1.3, 10.4], [0.0, 0.5, 0], 9), at(28, [0.2, 1.2, 10.0], [0.1, 0.5, 0], 9)],
      shots: [{ at: 0.4, ...first }, step(4.8), step(8.8), step(12.8), step(16.8)],
    },
    {
      id: 'warnings', dur: 22, title: 'A proof, and a warning',
      beats: [
        { at: 0.4, say: 'Claim: 2^n > n. Base: 2^0 = 1 > 0.' },
        { at: 4.6, say: 'Step: 2^(n+1) = 2^n + 2^n > n + 2^n ≥ n + 1.' },
        { at: 9.0, say: `Checked for n = 0 to 60 as well. Now a warning.` },
        { at: 13.2, say: `n² + n + 41 is prime for n = 0 to ${V.EULER_FAIL - 1}.` },
        { at: 17.4, say: `At n = ${V.EULER_FAIL} it is ${V.EULER_VALUE} = ${V.EULER_ROOT}². Forty successes prove nothing.` },
      ],
      camera: [at(0, [0.0, 1.1, 10.4], [0.0, 0.4, 0], 9.5), at(22, [0.0, 1.2, 10.6], [0.0, 0.4, 0], 9.5)],
      shots: [{ at: 0.4, ...first }, step(13.2)],
    },
    {
      id: 'horses', dur: 26, title: 'The gap after the first domino',
      beats: [
        { at: 0.4, say: 'All horses are one colour? Base: one horse has one colour.' },
        { at: 4.6, say: 'Step: drop one horse, then another; the two groups overlap.' },
        { at: 8.8, say: `From 1 to 2 they overlap in ${V.HORSE_OVERLAP[0]} horses: the gap after domino 1.` },
        { at: 13.2, say: 'A step must hold for every n from the base, smallest first.' },
        { at: 17.4, say: `Claim 2^n > n² is false at n = ${V.POW2SQ_FALSE.join(", ")}.` },
        { at: 21.6, say: 'Your turn: choose the base, and make the row fall to the end.' },
      ],
      camera: [at(0, [0.6, 1.5, 10.4], [0.3, 0.4, 0], 9.5), at(26, [0.8, 1.5, 10.4], [0.4, 0.4, 0], 9.5)],
      shots: [{ at: 0.4, ...first }, step(17.4)],
      hold: { at: 24.6, id: 'repair' },
    },
    {
      id: 'stairs', dur: 16, title: 'Down to the floor',
      beats: [
        { at: 0.4, say: 'Strong induction assumes every smaller case, not just the one before.', concept: 'strong induction' },
        { at: 4.4, say: 'Its twin: every non-empty set of naturals has a least element.', concept: 'well-ordering' },
        { at: 8.6, say: 'So no staircase of naturals goes down forever: infinite descent is impossible.', concept: 'infinite descent' },
        { at: 12.8, say: 'Go deeper: the floor of the numbers.' },
      ],
      camera: [at(0, [0.0, 1.3, 9.8], [0.0, 0.4, 0], 8.5), at(16, [0.3, 1.2, 9.4], [0.2, 0.3, 0], 8.5)],
      shots: [{ at: 0.4, ...first }],
    },
    {
      id: 'dolls', dur: 26, title: 'Nesting dolls and brackets',
      beats: [
        { at: 0.4, say: 'A set generated from bases by rules: every member has a finite construction.' },
        { at: 4.8, say: 'Structural induction: true of the bases, kept by every rule, so true of all.', concept: 'structural induction' },
        { at: 9.2, say: 'MIU was one: MI has #I not divisible by 3; every rule keeps that.' },
        { at: 13.6, say: 'Rules S → ε, (S), SS build brackets: dolls opened and closed.' },
        { at: 18.0, say: 'The count of open dolls never dips below zero, and ends at zero.' },
        { at: 22.2, say: 'Exactly those strings are balanced: proved both ways, by structural and strong induction.' },
      ],
      camera: [at(0, [0.0, 1.0, 10.6], [0.0, 0.3, 0], 10), at(13, [0.0, 1.0, 10.4], [0.0, 0.2, 0], 10), at(26, [0.3, 1.1, 10.4], [0.2, 0.2, 0], 10)],
      shots: [{ at: 0.4, ...first }, { at: 13.6, dur: 2.0, stagger: 0.4, lift: 0.5 }],
    },
    {
      id: 'catalan', dur: 26, title: 'Five ways to nest three dolls',
      beats: [
        { at: 0.4, say: `With three pairs there are ${V.BAL3.length} balanced strings.` },
        { at: 4.6, say: `Counts for 0 to 6 pairs: ${V.CATALAN.join(', ')}.` },
        { at: 9.0, say: 'Split at the first return: w = (u)v, so C(n) = Σ C(i)·C(n−1−i).' },
        { at: 13.4, say: 'A doll that must close before it opens shatters: an unbalanced prefix.' },
        { at: 17.6, say: 'p v q & r reads two ways, false and true at p=T, q=r=F.' },
        { at: 22.0, say: 'Full brackets split each formula one way only: unique readability.', concept: 'unique readability' },
      ],
      camera: [at(0, [0.0, 1.0, 10.8], [0.0, 0.3, 0], 10.6), at(26, [0.2, 1.0, 10.6], [0.2, 0.2, 0], 10.6)],
      shots: [{ at: 0.4, ...first }, step(9.0), step(13.4), step(17.6)],
    },
    {
      id: 'bottom', dur: 14, title: 'An hourglass on the table',
      beats: [
        { at: 0.4, say: 'A recursion bottoms out when some measure runs down at every call.', concept: 'termination measure' },
        { at: 4.8, say: 'Like sand in a glass, a natural number cannot fall forever.' },
        { at: 9.2, say: 'But for some rules nobody knows a measure exists. Go deeper.' },
      ],
      camera: [at(0, [0.0, 1.0, 9.4], [0.0, 0.3, 0], 8), at(14, [0.3, 0.9, 9.0], [0.0, 0.3, 0], 8)],
      // the sand re-forms at each shot: grains carry the falling measure
      shots: [{ at: 0.4, ...first }, { at: 5.0, dur: 2.4, stagger: 0.5, lift: 0.2 }, { at: 9.4, dur: 2.4, stagger: 0.5, lift: 0.2 }],
    },
    {
      id: 'coda', dur: 14, title: 'Figure and Ground',
      beats: [
        { at: 0.4, say: 'Figure: two finite proofs, and every number is settled?' },
        { at: 4.0, say: 'Ground: base and step, if the step truly reaches every next case.' },
        { at: 7.8, say: 'Next: gf03, truth. This prepares GEB ep01 MIU, ep05 recursion, ep08 TNT.' },
      ],
      camera: phonedAt([at(0, [0.0, 1.0, 10.4], [0.0, 0.0, 0], 10), at(14, [0.0, 1.3, 11.2], [0.0, 0.2, 0], 10.5)], [[0, [-0.2, 0.2, 0], 9.0]]),
      shots: [{ at: 0.4, ...first }],
    },
  ],
}));

export const INDEX = indexOf(PLAY);

export const CREDIT = Object.freeze({
  text: 'Standard mathematics in our own words: induction, recursion and well-ordering; on Wikipedia, Mathematical induction and Hofstadter sequence (CC BY-SA 4.0)',
  href: 'https://en.wikipedia.org/wiki/Mathematical_induction',
  note: 'No text or figure of Gödel, Escher, Bach is reproduced. Every number is computed by js/core/gebf/induction.js and gf02-cinema.js; the horses are counted in our two-colour model, labelled on screen.',
});

export const CAST = Object.freeze([
  part('numerals and recursive addition', 'cairn', 'stone', 'cairns',
    'a + Sb = S(a + b): each use of the second equation moves one S outside the bracket', 'one stone lifted from the second cairn onto the first; an empty second cairn is a + 0 = a',
    'gf02.cairns', 'Nothing about a cairn forces the order the stones move in, while the equations fix it; and no stone lies below the ground.'),
  part('induction', 'domino', 'stone', 'dominoes',
    'base P(0) and step P(n) => P(n+1), so P(n) for every n; a failed step stops the chain', 'domino 0 pushed and each domino spaced to topple the next; a wide gap stops the row there',
    'gf02.dominoes', 'Dominoes fall in time and could be counted forever, while induction is timeless: no domino ever needs to be seen falling.'),
  part('a warning against checking cases', 'pebble', 'gold', 'warnings',
    'n^2 + n + 41 prime for n = 0..39, composite (1681 = 41^2) at n = 40', 'forty gold pebbles in a row and a forty-first of plain stone',
    'gf02.warnings', 'Pebbles in a row suggest the next one is like the last; a polynomial owes its next value nothing of the kind.'),
  part('structural induction', 'nesting dolls', 'wax', 'dolls',
    'a bracket string built by S -> e, (S), SS, balanced when the count never dips below zero and ends at zero', 'wax dolls opened at "(" and closed at ")", the open ones counted',
    'gf02.dolls', 'Real dolls differ in size, while brackets are all identical: nothing in "(" says which ")" closes it; the count does that.'),
  part('a termination measure', 'hourglass', 'sand', 'bottom',
    'every call of the naive F(n) goes to a smaller argument, so the call tree has 2F(n+1) - 1 calls and depth below n', 'sand that only falls: the upper bulb runs down and the glass stops',
    'gf02.bottom', 'A real hourglass always empties; it cannot show that, for some rules, nobody knows whether such a glass exists.'),
]);
