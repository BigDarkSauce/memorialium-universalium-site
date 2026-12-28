/**
 * Film gf14 of the GEB foundations (book gebf), "Ackermann, unbounded search and partial functions": the screenplay (pure
 * data), its index, credit and cast. Plan: docs/rebuild/gebf-study/01-PALACE-PLAN.md section 4 (gf14) and coverage/s4.json; the
 * narration is in our own words from phase3/ch14.md. Every number in a caption is computed (./gf14-values.js).
 *
 *   rules      the three equations; the inner value becomes the outer argument                    (ch14.A.1)  [towers]
 *   ratchet    lexicographic order: every call smaller than the call that made it                  (A.1)       [towers]
 *   towers     each row iterates the row below: 2, 3, 5, 13 mounds; row 3's closed form            (A.2)       [towers]
 *   giant      A(4, 1) = 65533; A(4, 2) has 19729 digits, written out exactly                       (A.2)       [towers]
 *   calls      the work: 8, 27, 44, 106, 2432 calls; a stack 8 deep                                  (A.3)       [towers]
 *   flood      domination: add at level 2, mul at 3, exp at 4                                        (B.1)       [flood]
 *   lemmas     L1-L6 proved; 44 cells, 22 and 121 cases checked                                      (B.2)       [flood]
 *   induct     the domination lemma by induction on definitions                                     (B.1)       [flood]
 *   diagonal   A(n, n) escapes; shown against 2^(2ⁿ) at a computed point, proved for every f        (B.3)       [flood]
 *   cave       μ: the lantern; μy[y² ≥ 50] = 8 after 9 tests; μy[y² = 2] still searching at 1000  (C.1)       [cave]
 *   partial    partial functions, undefined not 0, μ as a while loop, the diagonal fails            (C.2, C.3)  [cave]
 *   hold       outgrow the posts                                                                     (hold)
 *   fork       Collatz, Goldbach, the normal form: the two dives                                     (bridge)
 *   coda       Figure and Ground; gf15; GEB's BlooP and FlooP, halting
 */
import { indexOf, part } from '../../../dive-kit.js';
import { phoned, cuts, fr } from './gf06-play.js';
import * as V from './gf14-values.js';

export { phoned, cuts, fr };
const at = (t, pos, look, span = 10) => ({ at: t, pos, look, span });
export const keyed = (play) => ({ ...play, scenes: play.scenes.map((s) => ({ ...s, camera: s.camera.map((c) => (c.at >= s.dur - 0.01 ? { ...c, at: s.dur - 1.6 } : c)), shots: s.shots.map((sh, k) => ({ ...sh, key: `${s.id}#${k}` })) })) });
const first = { dur: 3.0, stagger: 0.6, lift: 0.8 };
const step = (t) => ({ at: t, dur: 1.0, stagger: 0.2 });
export const wide = (d, look = [-0.25, -0.75, 0], span = 10.0) => [at(0, [look[0], 0.6, 9.0], look, span), at(d, [look[0] + 0.25, 0.65, 8.7], [look[0] + 0.1, look[1], 0], span)];
export const shots = (ts) => [{ at: ts[0], ...first }, ...ts.slice(1).map(step)];
const beats = (ts, lines) => lines.map((l, i) => ({ at: ts[i], ...(typeof l === 'string' ? { say: l } : l) }));
const T = [0.4, 4.4, 8.4, 12.4, 16.4, 20.4];
const L = (xs) => xs.join(', ');
const C = (m, n) => V.CALLS.find((c) => c.m === m && c.n === n);

// phone framings (look, span): the part each caption names
export const PH = Object.freeze({
  slate: fr([2.95, -0.3, 0], 4.6), steps: fr([-2.1, -0.9, 0], 5.4), stepsHi: fr([-2.1, -0.5, 0], 5.4), slateR: fr([3.2, -0.3, 0], 4.6), slateC: fr([2.9, -0.3, 0], 4.6), mills: fr([-3.4, -0.7, 0], 4.6),
  ratchet: fr([-2.5, -0.6, 0], 5.0), cistern: fr([-2.6, -0.9, 0], 4.8), board: fr([-2.6, -0.4, 0], 5.0), race: fr([-2.6, -0.4, 0], 5.0),
  stones: fr([-3.2, -1.1, 0], 4.6), cave: fr([-1.6, -1.0, 0], 5.0), cave2: fr([-1.9, -0.9, 0], 5.6), hold: fr([-1.3, -0.6, 0], 6.0),
  fork: fr([-2.4, -0.6, 0], 5.6), coda: fr([-2.6, -0.6, 0], 4.8), next: fr([2.8, -0.3, 0], 4.4), plates: fr([-1.6, -0.9, 0], 5.4),
});

export const TOWER_SHOTS = Object.freeze([0.4, 4.0, 7.6, 11.2, 14.8]);
export const RATCHET_SHOTS = Object.freeze([0.4, 4.4, 6.4, 8.4, 10.4, 12.4, 14.4]);
export const FLOOD_SHOTS = Object.freeze([0.4, 4.4, 8.4, 10.4, 12.4, 16.4]);
export const FLOOD_LEVELS = Object.freeze([1, V.LEVELS.add, V.LEVELS.mul, V.LEVELS.exp, V.LEVELS.exp, V.LEVELS.exp]);
export const CAVE_CAPS = Object.freeze([0.4, 4.4, 9.4, 13.4, 17.4]);
/** The lantern moves stone by stone, each stop a shot of its own, so its flame's grains gather where it stands. */
export const CAVE_FIRST = Object.freeze(Array.from({ length: V.MU50.tested }, (_, k) => Math.round((4.4 + 0.5 * k) * 100) / 100));
export const CAVE_SECOND = Object.freeze(Array.from({ length: 12 }, (_, k) => Math.round((13.4 + 0.33 * k) * 100) / 100));
export const CAVE_SHOTS = Object.freeze([0.4, ...CAVE_FIRST, 9.4, ...CAVE_SECOND, 17.4]);
export const PLAY = Object.freeze(keyed({
  id: 'gf14',
  title: 'Ackermann, unbounded search and partial functions',
  scenes: [
    {
      id: 'rules', dur: 16, title: 'Three equations',
      beats: beats(T, [
        { say: 'Ackermann\'s function, in Péter\'s form: three equations on pairs of numbers.', concept: 'Ackermann\'s function' },
        'Row 0 adds one; each higher row is built from the row below.',
        'The inner call\'s value becomes the outer call\'s second argument.',
        'Primitive recursion\'s scheme has no such step: here the level is an input.',
      ]),
      camera: phoned(wide(16), cuts([[0, PH.slate], [5.1, PH.steps], [9.1, PH.slate]])),
      shots: shots(T.slice(0, 4)),
    },
    {
      id: 'ratchet', dur: 20, title: 'A pair that only goes down',
      beats: beats([0.4, 4.4, 8.4, 12.4, 16.4], [
        { say: 'Why it ends: order pairs by the first number, then the second.', concept: 'lexicographic termination' },
        'Every call is smaller than the call that made it.',
        'When m drops, n may jump up; the ratchet only clicks down.',
        'm drops finitely often; between drops, n falls to 0.',
        'One number such as m + n would not do: it can grow.',
      ]),
      camera: phoned(wide(20), cuts([[0, PH.slate], [5.1, PH.ratchet], [13.1, PH.slate]])),
      shots: shots(RATCHET_SHOTS),
    },
    {
      id: 'towers', dur: 22, title: 'Each row iterates the row below',
      beats: beats([...TOWER_SHOTS, 18.4], [
        `Fix m and read row m along n. Row 0: A(0, 1) = ${V.COLUMN[0]}.`,
        `Row 1 is n + 2, by induction on n: A(1, 1) = ${V.COLUMN[1]}.`,
        `Row 2 is 2n + 3: A(2, 1) = ${V.COLUMN[2]}.`,
        `Row 3 is 2ⁿ⁺³ − 3, giving ${L(V.ROW3)}.`,
        `Row 4: A(4, 1) = ${V.A41}, a heap too big to draw.`,
        'Successor, addition, doubling, powers, towers: the level is now an input.',
      ]),
      camera: phoned(wide(22, [-0.25, -0.5, 0]), cuts([[0, PH.steps], [11.9, PH.slate], [15.5, PH.stepsHi]])),
      shots: shots(TOWER_SHOTS),
    },
    {
      id: 'giant', dur: 16, title: 'A number of nineteen thousand digits',
      beats: beats(T, [
        `A(4, 1) = 2¹⁶ − 3 = ${V.A41}.`,
        `A(4, 2) = 2⁶⁵⁵³⁶ − 3: exactly ${V.GIANT.digits} decimal digits.`,
        `It begins ${V.GIANT.head} and ends ${V.GIANT.tail}; every digit is computed.`,
        `A(4, 3): even its count of digits has ${V.GIANT.next} digits.`,
      ]),
      camera: phoned(wide(16, [-0.25, -0.5, 0]), cuts([[0, PH.stepsHi], [5.1, PH.slateR]])),
      shots: shots(T.slice(0, 4)),
    },
    {
      id: 'calls', dur: 20, title: 'Work far larger than the answer',
      beats: beats(T, [
        `Unfolding costs calls: A(1, 3) = ${C(1, 3).value} takes ${C(1, 3).calls} calls.`,
        `A(2, 2) = ${C(2, 2).value} takes ${C(2, 2).calls}; A(2, 3) = ${C(2, 3).value} takes ${C(2, 3).calls}.`,
        `A(3, 1) = ${C(3, 1).value} takes ${C(3, 1).calls}; A(3, 3) = ${C(3, 3).value} takes ${C(3, 3).calls}.`,
        `Waiting calls pile up like plates: for A(2, 3), ${V.DEPTH23} deep.`,
        'No BlooP bound covers every input\'s calls: a while loop, not BlooP.',
      ]),
      camera: phoned(wide(20, [0.0, -1.0, 0], 8.6), cuts([[0, PH.slateC], [13.1, PH.plates], [17.1, PH.slateC]])),
      shots: shots(T.slice(0, 5)),
    },
    {
      id: 'flood', dur: 20, title: 'A flood over every post', model: 'our scale: a post stands as high as the level that tops it',
      beats: beats(T, [
        { say: 'f is dominated at level k when f(x) < A(k, max x) everywhere.', concept: 'domination' },
        `Checked on inputs up to ${V.N_CHECK}: addition is topped at level ${V.LEVELS.add}.`,
        `Multiplication at level ${V.LEVELS.mul}; exponentiation at level ${V.LEVELS.exp}.`,
        'Claim: every primitive recursive function is topped at some level.',
        'A flood is one surface; domination must hold at every input.',
      ]),
      camera: phoned(wide(20), cuts([[0, PH.slate], [5.1, PH.cistern], [13.1, PH.slate], [17.1, PH.cistern]])),
      shots: shots(FLOOD_SHOTS),
    },
    {
      id: 'lemmas', dur: 22, title: 'Six facts, checked and proved',
      beats: beats([0.4, 4.4, 8.4, 12.4, 16.0, 19.4], [
        'L1: A(m, n) > n, by induction on m and then n.',
        'L2: each row increases. L3: A(m, n+1) ≤ A(m+1, n).',
        `L4: A grows in m too. On ${V.LEMMAS.mono.cases} cells: ${V.LEMMAS.mono.fails} failures.`,
        `A table of ${V.LEMMAS.mono.cases} cells is a check; the inductions are the proof.`,
        `L5: A(k, A(k, n)) < A(k+2, n); checked on ${V.LEMMAS.l5.cases} cases.`,
        `L6: x + y < A(2, max(x, y)); checked on ${V.LEMMAS.l6.cases} cases.`,
      ]),
      camera: phoned(wide(22), cuts([[0, PH.slate], [9.1, PH.board], [13.1, PH.slate]])),
      shots: shots([0.4, 4.4, 8.4, 12.4, 16.0, 19.4]),
    },
    {
      id: 'induct', dur: 20, title: 'Every definition sits under a row',
      beats: beats([0.4, 4.4, 8.4, 12.4, 16.0], [
        'By induction on definitions: zero and projections, level 0; successor, 1.',
        'Composition: g and every hᵢ at K give level K + 2, by L5.',
        'Recursion: h(x, y) < A(K+1, |x| + y), by induction on y.',
        'L6 then lifts recursion to one level K′ + 2.',
        'Each definition is finite, each step raises the level boundedly.',
      ]),
      camera: phoned(wide(20), cuts([[0, PH.slate]])),
      shots: shots([0.4, 4.4, 8.4, 12.4, 16.0]),
    },
    {
      id: 'diagonal', dur: 18, title: 'The diagonal outruns every post', model: 'our chosen bound: 2 to the power 2ⁿ',
      beats: beats([0.4, 4.4, 8.4, 12.4, 15.6], [
        'a(n) = A(n, n). Suppose a were primitive recursive.',
        'Then a(n) < A(k, n) always, so a(k) < A(k, k) = a(k).',
        'Impossible: A is computable, yet not primitive recursive.',
        `Shown for 2^(2ⁿ): A(n, n) loses up to n = ${V.RACE_LOSE}, wins from ${V.RACE_WIN}.`,
        'Proved for every such f: A(n, n) wins from some n on.',
      ]),
      camera: phoned(wide(18), cuts([[0, PH.slate], [13.1, PH.race]])),
      shots: shots([0.4, 4.4, 8.4, 12.4, 15.6]),
    },
    {
      id: 'cave', dur: 22, title: 'A lantern carried into the cave',
      beats: beats(CAVE_CAPS, [
        { say: 'μy: test y = 0, 1, 2, … and stop at the first success.', concept: 'μ-operator' },
        `μy [y² ≥ 50] = ${V.MU50.value}, found after ${V.MU50.tested} tests.`,
        'No fence: nothing says in advance how far the lantern goes.',
        'μy [y² = 2]: no whole number squares to 2.',
        `We stop filming at ${V.MU2.tested} tests; the search does not stop.`,
      ]),
      camera: phoned(wide(22), cuts([[0, PH.stones], [10.1, PH.cave], [14.1, PH.slate], [18.1, PH.cave]])),
      shots: [{ at: CAVE_SHOTS[0], ...first }, ...CAVE_SHOTS.slice(1).map((t) => ({ at: t, dur: 0.3, stagger: 0.05 }))],
    },
    {
      id: 'partial', dur: 22, title: 'Searches that never answer',
      beats: beats([0.4, 4.4, 8.4, 12.4, 16.4, 19.5], [
        { say: 'A partial function may have no value at some inputs.', concept: 'partial function' },
        'Not 0 by default: to answer "none", you would have to know.',
        'An unanswered test blocks the search, though a later y would pass.',
        'μ is a while loop: the free loop FlooP adds to BlooP.',
        'List all such definitions: where gₖ(k) is missing, the diagonal proves nothing.',
        'Every program\'s function is μ-recursive: the normal form.',
      ]),
      camera: phoned(wide(22), cuts([[0, PH.cave2], [9.1, PH.slate]])),
      shots: shots([0.4, 4.4, 8.4, 12.4, 16.4, 19.5]),
    },
    {
      id: 'hold', dur: 14, title: 'Outgrow the posts', model: 'our shelf of four functions, inputs up to ten',
      beats: beats([0.4, 4.4, 8.6], [
        'Your turn: pick a function and raise the flood level k.',
        'Post n is the function\'s largest value with inputs up to n.',
        'Top every post of every function on the shelf.',
      ]),
      hold: { at: 9.4, id: 'posts' },
      camera: phoned(wide(14, [-1.4, -0.6, 0], 9.4), cuts([[0, PH.hold]])),
      shots: shots([0.4]),
    },
    {
      id: 'fork', dur: 18, title: 'Searches nobody can finish',
      beats: beats(T.slice(0, 4), [
        { say: 'Collatz: halve if even, else 3n + 1; does every start reach 1?', concept: 'Collatz' },
        { say: 'Goldbach search: look for an even number that is no sum of two primes.', concept: 'Goldbach search' },
        { say: 'Kleene normal form: every computation is one search over checked strips.', concept: 'Kleene normal form' },
        'Checking a strip is bounded work; finding one is the search.',
      ]),
      camera: phoned(wide(18), cuts([[0, PH.fork]])),
      shots: shots(T.slice(0, 4)),
    },
    {
      id: 'coda', dur: 11, title: 'Figure and Ground',
      beats: beats([0.4, 5.6], [
        'Figure: so some searches never end? Ground: and no program can always tell which.',
        'Next: gf15, Turing machines. GEB: ep11 BlooP and FlooP, ep15 halting.',
      ]),
      camera: phoned(wide(11), cuts([[0, PH.coda], [6.3, PH.next]])),
      shots: shots([0.4, 5.6]),
    },
  ],
}));

export const INDEX = indexOf(PLAY);

export const CREDIT = Object.freeze({
  text: 'Standard mathematics in our own words: Ackermann\'s function in Rózsa Péter\'s two-argument form, domination, unbounded search and partial functions; read before the design: R. Zach and the Open Logic Project, "Recursive Functions" (open textbook, CC BY), the Stanford Encyclopedia of Philosophy, "Recursive Functions", and Wikipedia, "Ackermann function"; on how the shown things are built, Wikipedia, "Windmill"',
  href: 'https://builds.openlogicproject.org/content/computability/recursive-functions/recursive-functions.pdf',
  note: 'No text or figure of Gödel, Escher, Bach is reproduced. Every value, count and verdict on screen is computed by js/core/gebf/mu.js and gf14-cinema.js (with js/core/geb/loops.js); A(4, 2) is written out with big integers and A(4, 3)\'s digit count is bounded by logarithms with a stated margin. The lemmas and the domination lemma are proved on screen; the tables of 44, 22 and 121 cases and the posts up to 10 only check them.',
});

export const CAST = Object.freeze([
  part('Ackermann\'s rows', 'windmill', 'sand', 'towers',
    'each step of the terrace is one row m; its mill runs the mill below as many times as its own count says; the mounds of sand on step m are A(m, 1), one mound per unit', 'stone steps rising to the back, a post mill on each (post, buck, four lattice sails on a hub), mounds of packed sand on the steps',
    'gf14.towers', 'Mills turn smoothly and sand piles up continuously; the values are whole numbers, and from row 4 on they are far too large to pile: A(4, 1) is a column that leaves the frame.'),
  part('lexicographic termination', 'ratchet', 'iron', 'ratchet',
    'the wheel\'s tooth is the first number m and only clicks down; the counters in the tray are the second number n, free to grow whenever the wheel clicks', 'an iron ratchet wheel between two wooden posts with an iron pawl on its teeth, and a tray of stone counters',
    'gf14.ratchet', 'A ratchet wheel turns forever one way; the pair has a floor, and it is the descent of each call below the call that made it, not the order of the rewrites, that the wheel stands for.'),
  part('domination', 'flood', 'water', 'flood',
    'the water level is the row k of A; a marker post is a primitive recursive function, standing as high as the level that tops it on inputs up to ten', 'a round glass cistern on a stone plinth, wooden marker posts on its floor, water at the level',
    'gf14.flood', 'A flood is one surface at one moment; domination must hold at every input at once, so the slate writes the induction that a table of checked cells cannot replace.'),
  part('the mu-operator', 'lantern', 'fire', 'cave',
    'the lantern tests the numbered stones y = 0, 1, 2, … in order; the first stone that passes is μ; beyond the last stone the cave goes on in the dark', 'a brass oil lantern with a glass chimney and a flame, numbered stones on a stone bed, a stone arch before a dark cave',
    'gf14.cave', 'Every real cave ends somewhere; the search for y with y² = 2 has no end at all, and we only stop filming it at 1000 tests.'),
]);
