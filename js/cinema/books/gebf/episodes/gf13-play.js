/**
 * Film gf13 of the GEB foundations (book gebf), "Primitive recursive functions: computation with bounded loops": the screenplay
 * (pure data), its index, credit and cast. Plan: docs/rebuild/gebf-study/01-PALACE-PLAN.md section 4 (gf13) and coverage/s4.json;
 * the narration is in our own words from phase3/ch13.md. Every number in a caption is computed (./gf13-values.js).
 *
 *   base       zero, successor, projections: one turn of the wheel is one successor               (ch13.A.1)  [mills]
 *   compose    composition: S(S(3)) = 5, add's step S∘P₃³                                           (A.1)       [mills]
 *   mills      the scheme of primitive recursion; add(2, 3) unfolds 2, 3, 4, 5 in 3 steps          (A.1, A.2)  [mills]
 *   tower      mul(2, 3) = 6 in 6 steps, 2³ = 8 in 15; each level repeats the one below             (A.2)       [mills]
 *   monus      pred(0) = 0, 7 ∸ 3, 3 ∸ 5 = 0, sign, 5!; 324 of 324 agree                            (A.3)       [mills]
 *   sieve      characteristic functions, not/and/or, bounded ∃, ∀ and μ as a sum of products       (B.1, B.2)  [sieve]
 *   primes     prime, p(k), Euclid's fence p(k)! + 1, p(3) = 7 under 121                             (B.3)       [sieve]
 *   hourglass  bounded loops ↔ primitive recursion; factorial 1, 2, 6, 24, 120; the count on entry  (D.1, D.2)  [hourglass]
 *   total      totality by induction on definitions; loop depth                                      (D.3)       [hourglass]
 *   hold       build multiplication                                                                  (hold)
 *   fork       pairing, prime-power codes, the diagonal: the two dives                               (bridge)
 *   coda       Figure and Ground; gf14; GEB's BlooP and Gödel numbering
 */
import { indexOf, part } from '../../../dive-kit.js';
import { phoned, cuts, fr } from './gf06-play.js';
import * as V from './gf13-values.js';

export { phoned, cuts, fr };
const at = (t, pos, look, span = 10) => ({ at: t, pos, look, span });
const keyed = (play) => ({ ...play, scenes: play.scenes.map((s) => ({ ...s, camera: s.camera.map((c) => (c.at >= s.dur - 0.01 ? { ...c, at: s.dur - 1.6 } : c)), shots: s.shots.map((sh, k) => ({ ...sh, key: `${s.id}#${k}` })) })) });
const first = { dur: 3.0, stagger: 0.6, lift: 0.8 };
const step = (t) => ({ at: t, dur: 1.0, stagger: 0.2 });
const wide = (d, look = [-0.25, -0.7, 0], span = 10.4) => [at(0, [look[0], 0.5, 9.0], look, span), at(d, [look[0] + 0.25, 0.55, 8.7], [look[0] + 0.1, look[1], 0], span)];
const shots = (ts) => [{ at: ts[0], ...first }, ...ts.slice(1).map(step)];
const beats = (ts, lines) => lines.map((l, i) => ({ at: ts[i], ...(typeof l === 'string' ? { say: l } : l) }));
const T = [0.4, 4.4, 8.4, 12.4, 16.4, 20.4];
const L = (xs) => xs.join(', ');

// phone framings (look, span): the part each caption names
export const PH = Object.freeze({
  wheel: fr([-2.7, -0.6, 0], 4.4), slate: fr([2.95, -0.3, 0], 4.6), wheels: fr([-2.8, -0.6, 0], 5.0), field: fr([-2.7, -0.9, 0], 4.8),
  fog: fr([-1.4, -0.9, 0], 4.8), glass: fr([-2.7, -0.4, 0], 4.6), stacks: fr([-2.75, -0.9, 0], 4.6), tree: fr([-2.6, -0.2, 0], 4.6), hold: fr([-1.2, -0.15, 0], 5.0), glassWide: fr([-2.4, -0.4, 0], 5.2), totalWide: fr([-2.0, -0.6, 0], 5.8),
  fork: fr([-2.6, -0.6, 0], 5.0), coda: fr([-2.6, -0.6, 0], 4.8), next: fr([2.8, -0.3, 0], 4.4), heap: fr([-2.6, -1.0, 0], 4.6),
});

const E3 = V.EUCLID[2];
/** The monus scene's shots: one for each change of the tray (7 ∸ 3 at 3..5; 3 ∸ 5 set at 6, taken at 7..9; empty scoops at 10, 11). */
export const MONUS_SHOTS = Object.freeze([0.4, 4.4, 8.4, 9.5, 10.5, 11.5, 12.6, 13.6, 14.6, 15.6, 17.0, 18.2, 21.0]);
export const PLAY = Object.freeze(keyed({
  id: 'gf13',
  title: 'Primitive recursive functions: computation with bounded loops',
  scenes: [
    {
      id: 'base', dur: 18, title: 'Three bricks',
      beats: beats(T, [
        { say: 'Base functions: zero Z(x) = 0, successor S(x) = x + 1, projections.', concept: 'base functions' },
        `One turn of the wheel is one successor: S(4) = ${V.S4}.`,
        `A projection picks one argument: P₂³(4, 7, 9) = ${V.P23}.`,
        'Projections let a function ignore, reorder or repeat its arguments.',
      ]),
      camera: phoned(wide(18), cuts([[0, PH.wheel], [12.4, PH.slate]])),
      shots: shots(T.slice(0, 4)),
    },
    {
      id: 'compose', dur: 18, title: 'Plugging machines together',
      beats: beats(T, [
        { say: 'Composition: f(x) = g(h₁(x), …, hₘ(x)), every hᵢ taking the same arguments.', concept: 'composition' },
        `S after S adds two: S(S(3)) = ${V.S3}.`,
        'Addition\'s step will be g(x, y, z) = S(P₃³(x, y, z)).',
        'Projections fill the slots, so every function keeps one fixed number of arguments.',
      ]),
      camera: phoned(wide(18), cuts([[0, PH.wheels], [9.1, PH.slate]])),
      shots: shots(T.slice(0, 4)),
    },
    {
      id: 'mills', dur: 22, title: 'A wheel turned y times',
      beats: beats(T, [
        { say: 'Primitive recursion: h(x, 0) = f(x); h(x, y+1) = g(x, y, h(x, y)).', concept: 'primitive recursion' },
        'Addition: add(x, 0) = x; add(x, y+1) = S(add(x, y)).',
        `add(2, 3) passes ${L(V.ADD.steps)}: ${V.ADD.successors} successor steps make ${V.ADD.value}.`,
        'Induction on y: h has exactly one value at every input.',
        'A wheel turns in time; h(x, y) is a value, not an event.',
      ]),
      camera: phoned(wide(22), cuts([[0, PH.slate], [5.1, PH.wheel], [13.1, PH.slate], [17.1, PH.wheel]])),
      shots: shots(T.slice(0, 5)),
    },
    {
      id: 'tower', dur: 20, title: 'Mills driving mills',
      beats: beats(T, [
        `mul(x, y+1) = add(mul(x, y), x): mul(2, 3) = ${V.MUL.value}.`,
        `The big wheel turns ${V.MUL.y} times; the small one ${V.MUL.successors}: one grain each.`,
        `exp(x, y+1) = mul(exp(x, y), x): 2³ = ${V.EXP.value}, in ${V.EXP.successors} successor steps.`,
        'Each level repeats the one below: + repeats S, × repeats +.',
        'Make the level itself an argument, and you leave the class: gf14.',
      ]),
      camera: phoned(wide(20), cuts([[0, PH.wheels], [9.1, PH.slate], [17.1, PH.wheels]])),
      shots: shots(T.slice(0, 5)),
    },
    {
      id: 'monus', dur: 24, title: 'A heap that cannot go below empty',
      beats: beats([0.4, 4.4, 8.4, 12.6, 17.0, 21.0], [
        { say: 'Monus: x ∸ y is x − y, or 0 when y is larger.', concept: 'monus' },
        `pred(0) = ${V.PRED0}, pred(y+1) = y; x ∸ (y+1) = pred(x ∸ y).`,
        `7 ∸ 3 takes one mound a step: ${L(V.M73.steps)}.`,
        `3 ∸ 5 takes one mound a step: ${L(V.M35.steps.slice(0, 4))}.`,
        `Two more steps find the tray empty: 3 ∸ 5 stops at ${V.M35.value}.`,
        `On all x, y ≤ ${V.LIB_N}, add, mul, exp, monus: ${V.LIB_CHECK.ok} of ${V.LIB_CHECK.total} agree.`,
      ]),
      camera: phoned(wide(24), cuts([[0, PH.heap], [5.1, PH.slate], [9.1, PH.heap], [21.7, PH.slate]])),
      shots: [{ at: MONUS_SHOTS[0], ...first }, ...MONUS_SHOTS.slice(1).map(step)],
    },
    {
      id: 'sieve', dur: 24, title: 'A fenced field and a sieve',
      beats: beats(T, [
        'A relation is primitive recursive when its characteristic function is: 1 or 0.',
        'not a = 1 ∸ a, and = sg(a·b), or = sg(a+b).',
        { say: 'Bounded quantifiers: ∃i < y adds up the 1s; ∀i < y multiplies them.', concept: 'bounded quantifier' },
        { say: 'Bounded μ: the least i < y that passes, or y if none does.', concept: 'bounded μ' },
        `Sum of products: ${L(V.MU_NEXT.terms.slice(0, 8))}, …: total ${V.MU_NEXT.sum}.`,
        'No fence: the search may never end. That is the next station.',
      ]),
      camera: phoned(wide(24), cuts([[0, PH.slate], [9.1, PH.field], [17.1, PH.slate], [21.1, PH.fog]])),
      shots: shots(T.slice(0, 6)),
    },
    {
      id: 'primes', dur: 24, title: 'Primes through the sieve',
      beats: beats(T, [
        'Prime: n ≥ 2, whose only divisors up to n are 1 and n.',
        'p(k+1): the least prime above p(k), searched up to p(k)! + 1.',
        'Euclid: every prime factor of p(k)! + 1 lies above p(k).',
        `p(3) = ${V.NEXT7.found}: fenced at ${V.NEXT7.bound}, yet only ${L(V.NEXT7.tried.filter((z) => z > 5))} are tested above 5.`,
        `p(0) to p(9): ${L(V.PRIMES10)}.`,
        `p(9) may search up to 23! + 1; it tests ${V.NEXT29.above} numbers above 23.`,
      ]),
      camera: phoned(wide(24), cuts([[0, PH.field], [5.1, PH.slate], [13.1, PH.field], [17.1, PH.slate]])),
      shots: shots(T.slice(0, 6)),
    },
    {
      id: 'hourglass', dur: 24, title: 'Hourglasses turned n times', model: 'our loop program for n!',
      beats: beats(T, [
        { say: 'A bounded loop runs its body a count fixed on entry: BlooP\'s only loop.', concept: 'BlooP' },
        `The factorial loop, five turns: ${L(V.FACT_PASSES)}.`,
        'Recursion to loop: acc := f(x), then y times acc := g(x, i, acc).',
        'Loop to recursion: code the registers; a loop repeats its body\'s change.',
        `Count read on entry: adding 1 to x, x times, doubles 3 to ${V.DOUBLE[0]}.`,
        'A count rewritten while running would make a while loop: not BlooP.',
      ]),
      camera: phoned(wide(24), cuts([[0, PH.glass], [9.1, PH.slate], [17.1, PH.glassWide]])),
      shots: shots(T.slice(0, 6)),
    },
    {
      id: 'total', dur: 20, title: 'Every function finishes', model: 'our loop programs for add, mul, pow',
      beats: beats(T, [
        { say: 'Totality: every primitive recursive function has a value at every input.', concept: 'totality' },
        'Base functions do; composition keeps it; recursion keeps it, by induction on y.',
        'Each definition is a finite tree of these steps: induction on definitions.',
        `add, mul, pow nest ${L(V.DEPTHS.map((d) => d.depth))} loops; at (3, 3): ${L(V.DEPTHS.map((d) => d.at33))}.`,
        `But 2ⁿ fits in ${V.POW2.depth} loops, doubling n times: 2⁵ = ${V.POW2.out}.`,
      ]),
      camera: phoned(wide(20), cuts([[0, PH.slate], [5.1, PH.tree], [13.1, PH.stacks], [17.1, PH.totalWide]])),
      shots: shots(T.slice(0, 5)),
    },
    {
      id: 'hold', dur: 14, title: 'Build multiplication',
      beats: beats([0.4, 4.4, 8.6], [
        'Your turn: choose f and g so that h(x, y) = x · y.',
        'f gives h(x, 0); g turns h(x, y) into h(x, y+1).',
        `Every x, y ≤ 6 is checked: ${V.HOLD_FIRST.total} lamps, one per case.`,
      ]),
      hold: { at: 9.4, id: 'mul' },
      camera: phoned(wide(14, [-1.2, -0.2, 0], 9.6), cuts([[0, PH.hold]])),
      shots: shots([0.4]),
    },
    {
      id: 'fork', dur: 18, title: 'One number, one ledger',
      beats: beats(T.slice(0, 4), [
        { say: `Cantor pairing: π(x, y) = (x+y)(x+y+1)/2 + y; π(2, 1) = ${V.PI21}.`, concept: 'Cantor pairing' },
        { say: `Prime-power code: ⟨3, 1, 2⟩ = 2⁴·3²·5³ = ${V.CODE}.`, concept: 'prime-power code' },
        { say: 'Diagonal escape: list every definition, add one along the diagonal.', concept: 'diagonal escape' },
        'The result is computable and total, yet it is in no row.',
      ]),
      camera: phoned(wide(18), cuts([[0, PH.fork]])),
      shots: shots(T.slice(0, 4)),
    },
    {
      id: 'coda', dur: 11, title: 'Figure and Ground',
      beats: beats([0.4, 5.6], [
        'Figure: so every loop here finishes? Ground: and so one function escapes.',
        'Next: gf14, unbounded search. GEB: ep11 BlooP, ep12 Gödel numbering.',
      ]),
      camera: phoned(wide(11), cuts([[0, PH.coda], [6.3, PH.next]])),
      shots: shots([0.4, 5.6]),
    },
  ],
}));

export const INDEX = indexOf(PLAY);

export const CREDIT = Object.freeze({
  text: 'Standard mathematics in our own words: primitive recursion, bounded search, prime coding and bounded loops; read before the design: R. Zach and the Open Logic Project, "Recursive Functions" (open textbook, CC BY), the Stanford Encyclopedia of Philosophy, "Recursive Functions", A. R. Meyer and D. M. Ritchie, "The complexity of loop programs" (1967), and G. Tourlakis, "A Programming Formalism for PR" (open lecture notes, 2020); on how the shown things are built, Wikipedia, "Hourglass" and "Water wheel"',
  href: 'https://builds.openlogicproject.org/content/computability/recursive-functions/recursive-functions.pdf',
  note: 'No text or figure of Gödel, Escher, Bach is reproduced. Every value, trace and count on screen is computed by js/core/gebf/primrec.js, gf13-cinema.js and js/core/geb/loops.js; totality and the equivalence of loops and recursion are proved on screen in outline; Euclid\'s bound and the checks over all small inputs illustrate them.',
});

export const CAST = Object.freeze([
  part('primitive recursion', 'water wheel', 'wood', 'mills',
    'one turn of the wheel is one application of the step g; the sluice gate drops one notch per turn, the recursion variable counting down to 0; the tray holds h(x, y)', 'a wooden water wheel on an A-frame over a stone trough, a sluice of two posts and a notched gate, a tray of stone counters',
    'gf13.mills', 'A wheel turns in time and could slip or stall; h(x, y) is a timeless value, and the turns the kerb counts are steps of an unfolding, not seconds.'),
  part('truncated subtraction', 'sand', 'sand', 'monus',
    'each small heap of sand in the tray is one unit of the value; pred takes one heap away; below an empty tray there is nothing to take', 'small heaps of sand in a wooden tray, one taken away per step',
    'gf13.monus', 'A heap can be split into halves of a unit; monus works on whole numbers only, and the empty tray stays empty for 3 ∸ 5 where real subtraction would go to −2.'),
  part('bounded search', 'sieve', 'iron', 'sieve',
    'the sieve passes over stones 0, 1, 2, … in order inside the fence; the first stone that passes is the bounded μ; the fence post is the answer when none passes', 'an iron sieve hanging on a chain from a trolley on a beam, over numbered stones inside a wooden fence',
    'gf13.sieve', 'A real sieve sifts all its stones at once; bounded μ tests i = 0, 1, 2, … one by one and stops at the first success; and beside the fence a field with no fence fades into fog.'),
  part('a bounded loop', 'hourglass', 'glass', 'hourglass',
    'one pass of sand is one run of the loop body; the number of turns is cut on the kerb before the first pass and cannot be changed by the sand', 'an hourglass of two blown bulbs held by three columns between turned wooden plates, a smaller one nested beside it',
    'gf13.hourglass', 'An hourglass takes the same time whatever it measures; a loop body can take any number of steps, and the guarantee is about the count of passes, not their length.'),
]);
