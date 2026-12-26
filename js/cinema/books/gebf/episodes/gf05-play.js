/**
 * Film gf05 of the GEB foundations (book gebf), "Sets, functions, relations and isomorphism": the screenplay (pure data),
 * its index, credit and cast. Plan: docs/rebuild/gebf-study/01-PALACE-PLAN.md section 4 (gf05) and coverage/s2.json; the
 * narration is in our own words from phase3/ch05.md. Every number in a caption is computed (./gf05-values.js).
 *
 *   jars       a set, membership, extensionality; a ≠ {a}, ∅ ≠ {∅}                                  (ch05.A.1)   [jars]
 *   rack       |P(A)| = 2ⁿ proved by induction, one line per beat; a fourth pebble doubles the rack  (ch05.A.2)   [jars]
 *   gray       three brass switches walk the eight jars in Gray order: subsets ↔ binary strings      (bridge)     [gray]
 *   russell    the jar of all jars that do not hold themselves, set aside for gf07                   (ch05.A.3)   [jars]
 *   funnels    function; injective, surjective, bijective; inverse iff bijective, proved; composites (ch05.C.1)   [funnels]
 *   count      nᵐ functions, injections, surjections: 8, 6; 16, 12; the hold: seat four beads       (ch05.C.2)   [funnels]
 *   pigeonhole the fifth bead; the pigeonhole principle proved; 13 into 12; five points, √2/2       (ch05.C.3)   [funnels]
 *   endless    n ↦ 2n on an endless row of cups: pigeonhole fails for infinite sets                 (bridge)     [infinite-cups]
 *   seal       125 rings, 10 theorems, the same 10 true sums; soundness and completeness proved      (ch05.E.1)   [seal]
 *   parity     the coarse wax: n ↦ n mod 2 keeps + and ×; kernel; two rings, one print              (ch05.E.2)   [seal]
 *   readings   "taken from" keeps every theorem true; p as × keeps 1 of 10                           (ch05.E.3)   [seal]
 *   beyond     two doors: threads between pegs (gf05d1), two machines the same (gf05d2)             (bridge)
 *   coda       Figure and Ground; next station; the GEB stations this prepares
 */
import { indexOf, part } from '../../../dive-kit.js';
import * as V from './gf05-values.js';

const at = (t, pos, look, span = 10) => ({ at: t, pos, look, span });
const keyed = (play) => ({ ...play, scenes: play.scenes.map((s) => ({ ...s, camera: s.camera.map((c) => (c.at >= s.dur - 0.01 ? { ...c, at: s.dur - 1.6 } : c)), shots: s.shots.map((sh, k) => ({ ...sh, key: `${s.id}#${k}` })) })) });
const first = { dur: 3.0, stagger: 0.6, lift: 0.8 };
const step = (t) => ({ at: t, dur: 1.0, stagger: 0.2 });
const N = V.SIZES;

export const PLAY = Object.freeze(keyed({
  id: 'gf05',
  title: 'Sets, functions, relations and isomorphism',
  scenes: [
    {
      id: 'jars', dur: 21, title: 'Pebbles in glass jars',
      beats: [
        { at: 0.4, say: 'A set is a collection judged only by what is in it.', concept: 'set' },
        { at: 4.4, say: 'Extensionality: two sets are equal when they have the same members.', concept: 'extensionality' },
        { at: 8.6, say: `{${V.SET_DEMO.list}} = {${V.SET_DEMO.set}}: shaking the jar changes nothing.` },
        { at: 12.8, say: 'A pebble is not the jar that holds it: a ≠ {a}.' },
        { at: 16.8, say: 'The empty jar ∅ is not a jar holding the empty jar.' },
      ],
      camera: [at(0, [0.0, 1.2, 11.0], [0.0, 0.3, 0], 10.5), at(21, [0.3, 1.2, 10.6], [0.2, 0.3, 0], 10.5)],
      shots: [{ at: 0.4, ...first }, step(8.6), step(12.8), step(16.8)],
    },
    {
      id: 'rack', dur: 29, title: 'One jar for every handful',
      beats: [
        { at: 0.4, say: 'The power set P(A) holds every subset of A: one jar per handful.', concept: 'power set' },
        { at: 4.6, say: 'Theorem: a set of n pebbles has 2ⁿ subsets. Proof by induction.' },
        { at: 8.8, say: 'Base: no pebbles, one jar, the empty one. 2⁰ = 1.' },
        { at: 13.0, say: 'Step: a new pebble d splits every subset: without d, or with d.' },
        { at: 17.2, say: `Without d: ${V.SPLIT3.without} jars. With d: ${V.SPLIT3.with} more. None counted twice.` },
        { at: 21.4, say: `So 2ⁿ + 2ⁿ = 2ⁿ⁺¹: ${V.SPLIT3.base} jars became ${V.SPLIT3.total}.` },
        { at: 25.4, say: `For n = 0 to 5: ${N.join(', ')}.` },
      ],
      camera: [at(0, [0.0, 1.3, 11.6], [0.0, 0.4, 0], 11.2), at(29, [0.3, 1.3, 11.2], [0.1, 0.4, 0], 11.2)],
      shots: [{ at: 0.4, ...first }, step(4.6), step(8.8), step(13.0), step(17.2), step(21.4)],
    },
    {
      id: 'gray', dur: 16, title: 'Three switches walk the rack',
      beats: [
        { at: 0.4, say: 'Each subset is a row of switches: in or out, pebble by pebble.' },
        { at: 4.4, say: `Subsets and binary strings pair off exactly: ${V.GRAY3.length} and ${V.GRAY3.length}.` },
        { at: 8.6, say: 'Gray order flips one switch per step and visits every jar.' },
        { at: 12.6, say: 'Infinitely many pebbles give endless strings: gf06 counts those.' },
      ],
      camera: [at(0, [0.0, 1.1, 10.6], [0.0, 0.4, 0], 10), at(16, [0.2, 1.1, 10.4], [0.1, 0.4, 0], 10)],
      shots: [{ at: 0.4, ...first }],
    },
    {
      id: 'russell', dur: 15, title: 'A jar set aside',
      beats: [
        { at: 0.4, say: 'Can any property make a set? Try: jars not holding themselves.' },
        { at: 4.6, say: 'If R holds itself, it must not. If not, it must.' },
        { at: 8.8, say: 'Repair: cut subsets out of a given set only. More at gf07.' },
      ],
      camera: [at(0, [0.0, 1.1, 10.4], [0.0, 0.3, 0], 9.5), at(15, [0.2, 1.1, 10.2], [0.1, 0.3, 0], 9.5)],
      shots: [{ at: 0.4, ...first }, step(4.6), step(8.8)],
    },
    {
      id: 'funnels', dur: 26, title: 'Beads through funnels',
      beats: [
        { at: 0.4, say: 'A function sends each bead through one funnel into exactly one cup.', concept: 'function' },
        { at: 4.6, say: 'Injective: no cup gets two. Surjective: no cup stays empty.', concept: 'injective, surjective, bijective' },
        { at: 8.8, say: 'Bijective: both at once. Every cup gets exactly one bead.' },
        { at: 13.0, say: 'Theorem: f has an inverse exactly when f is a bijection.' },
        { at: 17.2, say: 'Onto gives each cup a bead; one-to-one makes that bead unique.' },
        { at: 21.4, say: 'Careful: g∘f can be injective while g is not.' },
      ],
      camera: [at(0, [0.0, 1.2, 11.4], [0.0, 0.4, 0], 11), at(26, [0.3, 1.2, 11.0], [0.1, 0.4, 0], 11)],
      shots: [{ at: 0.4, ...first }, step(13.0), step(21.4)],
    },
    {
      id: 'count', dur: 25, title: 'Counting the settings',
      beats: [
        { at: 0.4, say: 'Each bead picks its cup freely: n choices, m times, nᵐ functions.' },
        { at: 4.6, say: `Three beads, two cups: 2³ = ${V.COUNT.f32} settings.` },
        { at: 8.8, say: `Onto: drop the ${V.COUNT.const32} that leave a cup empty, ${V.COUNT.s32} remain.` },
        { at: 13.0, say: `Two beads, four cups: ${V.COUNT.f24} functions, 4 · 3 = ${V.COUNT.i24} injective.` },
        { at: 17.2, say: `Equal finite sizes: ${V.COUNT.i33} injective, ${V.COUNT.s33} surjective of ${V.COUNT.f33}. The same six.` },
        { at: 21.4, say: 'Your turn: seat four beads in four cups, one each.' },
      ],
      camera: [at(0, [0.0, 1.2, 11.2], [0.0, 0.4, 0], 10.8), at(25, [0.2, 1.2, 10.8], [0.1, 0.4, 0], 10.8)],
      shots: [{ at: 0.4, ...first }, step(13.0)],
      hold: { at: 24.6, id: 'seat' },
    },
    {
      id: 'pigeonhole', dur: 23, title: 'One bead too many',
      model: 'our model: the five points',
      beats: [
        { at: 0.4, say: 'A fifth bead over four full cups: it must share.' },
        { at: 4.4, say: 'Pigeonhole: more beads than cups forces two into one cup.', concept: 'pigeonhole principle' },
        { at: 8.6, say: 'Proof: the injection count n(n−1)… reaches the factor zero.' },
        { at: 12.8, say: `13 beads, 12 cups: ${V.I1312} injections. Two of 13 people share a month.` },
        { at: 17.2, say: `Five points in a unit square: two lie within √2/2 ≈ ${V.TIGHT_SHOWN}.` },
      ],
      camera: [at(0, [0.0, 1.2, 11.4], [0.0, 0.3, 0], 11), at(23, [0.3, 1.2, 11.0], [0.1, 0.3, 0], 11)],
      shots: [{ at: 0.4, ...first }, step(8.6), step(12.8), step(17.2)],
    },
    {
      id: 'endless', dur: 12, title: 'An endless row of cups',
      beats: [
        { at: 0.4, say: 'Endless cups: n ↦ 2n seats every bead in every second cup.' },
        { at: 4.4, say: `No collision, yet ${V.DOUBLE.missed.length} of the first ${2 * V.DOUBLE.images.length} cups stay empty.` },
        { at: 8.4, say: 'Pigeonhole fails for infinite sets. gf06 builds on this.' },
      ],
      camera: [at(0, [0.0, 1.0, 10.6], [0.0, 0.0, 0], 10), at(12, [1.0, 1.0, 10.4], [1.0, 0.0, 0], 10)],
      shots: [{ at: 0.4, ...first }],
    },
    {
      id: 'seal', dur: 29, title: 'A signet ring pressed into wax',
      beats: [
        { at: 0.4, say: 'An interpretation maps strings to meanings: xpyqz reads x + y = z.', concept: 'interpretation' },
        { at: 4.6, say: `${V.PQ.strings} rings: x, y, z each one to five hyphens.` },
        { at: 8.8, say: `Exactly ${V.PQ.theorems.length} are theorems, and exactly those ${V.PQ.trueSums.length} print true sums.` },
        { at: 13.0, say: 'Soundness by induction: axioms read true; the rule keeps truth.' },
        { at: 17.2, say: 'Completeness by induction on y: every true sum is a theorem.' },
        { at: 21.4, say: `${V.DEMO} in ${V.DEMO_DER.length} lines: axiom, rule, rule.` },
        { at: 25.4, say: 'The rule matches "add one to both sides": an isomorphism.' },
      ],
      camera: [at(0, [0.0, 1.2, 11.6], [0.0, 0.4, 0], 11.2), at(29, [0.3, 1.2, 11.2], [0.1, 0.4, 0], 11.2)],
      shots: [{ at: 0.4, ...first }, step(8.8), step(13.0), step(21.4)],
    },
    {
      id: 'parity', dur: 20, title: 'A coarse wax that keeps one bit',
      beats: [
        { at: 0.4, say: 'A homomorphism keeps the operations but may merge elements.', concept: 'homomorphism' },
        { at: 4.4, say: 'Parity: n ↦ n mod 2 keeps both + and ×.' },
        { at: 8.6, say: `Checked on all ${V.PARITY.pairs} pairs below 20. The kernel: the evens.` },
        { at: 12.8, say: 'Two different rings leave one print: a homomorphism forgets.' },
        { at: 16.8, say: 'Even + odd = odd holds for every pair, read off one bit.' },
      ],
      camera: [at(0, [0.0, 1.2, 11.0], [0.0, 0.3, 0], 10.5), at(20, [0.3, 1.2, 10.6], [0.1, 0.3, 0], 10.5)],
      shots: [{ at: 0.4, ...first }, step(12.8)],
    },
    {
      id: 'readings', dur: 18, title: 'Two waxes, one ring',
      beats: [
        { at: 0.4, say: `Read q as "taken from": z − y = x. All ${V.MINUS.theoremsTrue} theorems hold.` },
        { at: 4.6, say: `Read p as ×: ${V.times(V.DEMO)} fails. ${V.TIMES.theoremsTrue} of ${V.TIMES.theorems} survives.` },
        { at: 8.8, say: 'Meaning lives in the map that aligns rules with operations.' },
        { at: 13.0, say: 'One system, many models: gf08 and gf09 make this exact.' },
      ],
      camera: [at(0, [0.0, 1.2, 10.8], [0.0, 0.3, 0], 10.2), at(18, [0.2, 1.2, 10.6], [0.1, 0.3, 0], 10.2)],
      shots: [{ at: 0.4, ...first }, step(4.6)],
    },
    {
      id: 'beyond', dur: 18.4, title: 'Two doors',
      beats: [
        { at: 0.4, say: 'An ordered pair remembers order: (a, b) = {{a}, {a, b}}.', concept: 'ordered pair' },
        { at: 2.9, say: 'A relation is a set of pairs: threads between pegs.', concept: 'relation' },
        { at: 5.4, say: 'Equivalences knot pegs into bundles: a partition.', concept: 'equivalence relation and partition' },
        { at: 7.9, say: 'A partial order stacks them by height.', concept: 'partial order' },
        { at: 10.4, say: 'A structure is a set with its operations.', concept: 'structure' },
        { at: 12.9, say: 'An isomorphism maps one structure onto another, keeping every operation.', concept: 'isomorphism' },
        { at: 15.4, say: 'An invariant can prove that no isomorphism exists.', concept: 'invariant' },
      ],
      camera: [at(0, [0.0, 1.2, 10.6], [0.0, 0.5, 0], 10), at(18.4, [0.2, 1.2, 10.4], [0.0, 0.5, 0], 10)],
      shots: [{ at: 0.4, ...first }],
    },
    {
      id: 'coda', dur: 12, title: 'Figure and Ground',
      beats: [
        { at: 0.4, say: 'Figure: jars, funnels and a ring. Is that all mathematics needs?' },
        { at: 4.2, say: 'Ground: nearly. Collections, arrows, and maps that keep structure.' },
        { at: 8.0, say: 'Next: gf06, counting the infinite. GEB: ep02, ep03, ep06.' },
      ],
      camera: [at(0, [0.0, 1.0, 10.4], [0.0, 0.2, 0], 10), at(12, [0.0, 1.2, 11.0], [0.0, 0.3, 0], 10.5)],
      shots: [{ at: 0.4, ...first }],
    },
  ],
}));

export const INDEX = indexOf(PLAY);

export const CREDIT = Object.freeze({
  text: 'Standard mathematics in our own words: sets, the power set, functions, the pigeonhole principle, homomorphisms and interpretations; on Wikipedia, Set (mathematics), Function (mathematics) and Pigeonhole principle (CC BY-SA 4.0)',
  href: 'https://en.wikipedia.org/wiki/Set_(mathematics)',
  note: 'No text or figure of Gödel, Escher, Bach is reproduced. Every count on screen is computed by js/core/gebf/sets.js, gf05-cinema.js and js/core/geb/pq.js; the five points in the square are our model, labelled on screen.',
});

export const CAST = Object.freeze([
  part('a subset', 'jar', 'glass', 'jars',
    'a jar is judged only by which pebbles are in it; shaking it changes nothing (extensionality)', 'a glass jar of pebbles that shakes and stays the same set',
    'gf05.jars', 'A real pebble sits in one jar only, while one element belongs to many subsets at once: the copies are one element.'),
  part('the power set', 'rack', 'wood', 'rack',
    'a new pebble copies the rack: every subset without it and with it, 2ⁿ + 2ⁿ = 2ⁿ⁺¹', 'a wooden rack of jars that doubles when a fourth pebble rolls in',
    'gf05.rack', 'A rack holds finitely many jars; for infinitely many pebbles the jars cannot even be listed (gf06).'),
  part('a function', 'funnel', 'glass', 'funnels',
    'each bead goes through its one funnel into exactly one cup; injective means no shared cup, surjective no empty cup', 'glass funnels and chutes leading beads into gold cups',
    'gf05.funnels', 'Beads are used up and land once, while a function does not consume its source; an endless row of cups breaks the counting.'),
  part('the pigeonhole principle', 'cup', 'gold', 'pigeonhole',
    'with more beads than cups some cup holds two: the injection count has a factor zero', 'a row of gold cups where the extra bead must land in a full cup',
    'gf05.pigeon', 'With infinitely many cups the principle fails: n ↦ 2n seats every bead, every second cup, with no collision.'),
  part('an interpretation', 'signet ring', 'gold', 'seal',
    'each pq string is a ring whose print is a sum; exactly the theorems print true sums', 'gold signet rings pressing their sums into red wax',
    'gf05.seal', 'A seal copies shape, while an interpretation need not resemble anything and may read the same marks completely differently.'),
  part('a homomorphism', 'wax seal', 'wax', 'parity',
    'the coarse wax keeps only even or odd, and + and × still come out right', 'a dark wax that prints only the parities of a sum',
    'gf05.parity', 'On the parity wax two different rings leave the same print: a homomorphism forgets, different strings, one meaning.'),
]);
