/**
 * Film gf06 of the GEB foundations (book gebf), "Counting the infinite": the screenplay (pure data), its index, credit and
 * cast. Plan: docs/rebuild/gebf-study/01-PALACE-PLAN.md section 4 (gf06) and coverage/s2.json; the narration is in our own
 * words from phase3/ch06.md. Every number in a caption is computed (./gf06-values.js).
 *
 *   theatre    same size := a bijection; counting is pairing; an equivalence, proved in three lines   (ch06.A.1)  [theatre]
 *   galileo    n ↦ n²: every number paired with a square, yet 10 squares in 1..100                   (ch06.A.2)  [theatre]
 *   squares    heaps of sand: densities 10/100, 31/1000, 100/10 000; the pairing never thins       (bridge)    [squares]
 *   hotel      n ↦ n + 1, n + 100, 2n on the seats; a clock at zero: a function, not a journey      (ch06.A.2)  [theatre]
 *   countable  a list reaching every member; three faces proved; repeats skipped; programs later   (ch06.A.3)  [theatre]
 *   ledger     Cantor's diagonal proved line by line on 0110, 1010, 0011, 1111                      (ch06.C.1)  [ledger]
 *   append     d put first, a new d at once; endless rows are subsets: P(ℕ) uncountable           (ch06.C.1)  [ledger]
 *   trap       0.4999… = 0.5 proved; the careless rule lands on a listed number; the safe rule     (ch06.C.2)  [trap]
 *   status     no map onto ℝ; computable reals countable; ℚ is no counterexample; 1874 and 1891   (ch06.C.3)  [ledger]
 *   sky        27 symbols: 213 810 021 790 597 names up to length 10; almost all reals unnamed     (ch06.E.1)  [sky]
 *   gap        counting cannot part two countable sets: Gödel and BlooP need more                  (ch06.E.2)  [sky]
 *   ch         the continuum hypothesis: Gödel 1940, Cohen 1963, independent                      (ch06.E.3)  [sky]
 *   doors      the two dives: a path through every pair; the jar nobody names
 *   coda       Figure and Ground; next station; the GEB stations this prepares
 */
import { indexOf, part } from '../../../dive-kit.js';
import * as V from './gf06-values.js';

const at = (t, pos, look, span = 10) => ({ at: t, pos, look, span });
const lerp3 = (a, b, s) => a.map((x, i) => x + (b[i] - x) * s);
/**
 * Camera keys with a phone framing: frames [[t, { look, span } | null], ...] sorted by t. A key is added at each frame time
 * (on the line between the film's keys), and every key carries the framing of the last frame at or before it (desktop ignores it).
 */
export const phoned = (keys, frames) => [...new Set([...keys.map((k) => k.at), ...frames.map(([t]) => t)])].sort((a, b) => a - b).map((t) => {
  let k = keys.find((x) => x.at === t);
  if (!k) { const i = keys.findIndex((x) => x.at > t); const a = keys[i - 1]; const b = keys[i]; const u = (t - a.at) / (b.at - a.at); k = { at: t, pos: lerp3(a.pos, b.pos, u), look: lerp3(a.look, b.look, u), span: a.span + (b.span - a.span) * u }; }
  const fr = frames.filter(([ft]) => ft <= t).pop(); return fr?.[1] ? { ...k, phone: fr[1] } : k;
});
/** Phone framings that change between captions: [[t, framing], ...] -> the frames for phoned, each change eased over the
 *  0.8 s before t (put t about 0.7 s after the caption that needs the new framing, so no caption sits halfway). */
export const cuts = (fr) => fr.flatMap(([t, v], i) => (i ? [[Math.round((t - 0.8) * 100) / 100, fr[i - 1][1]], [t, v]] : [[t, v]]));
export const fr = (look, span) => ({ look, span });
const BOOK = fr([-1.9, 0.3, 0], 4.6); const PROOF = fr([3.3, -0.35, 0], 4.2);
// phone framings of the hotel: the first seats while seat 0 comes free, the whole row and its clock for the odd and even
const SEATS_FEW = { look: [-4.37, -0.3, 0], span: 2.66 }; const SEATS_ODD = { look: [-3.46, -0.3, 0], span: 4.4 };
// legible on a phone (letters >= 9 px): seats 0-4 or the slate, the left or right heaps, tags or slate, one door at a time
const SEATS5 = fr([-3.46, -1.1, 0], 4.4); const GSEATS = fr([-3.84, -1.1, 0], 3.95); const SLATE = (x) => fr([x, -0.35, 0], 3.9);
const HEAPS_L = fr([-3.0, -0.9, 0], 4.6); const HEAPS_R = fr([1.05, -0.9, 0], 4.6); const TAGS = fr([-2.2, 0.9, 0], 4.8);
const keyed = (play) => ({ ...play, scenes: play.scenes.map((s) => ({ ...s, camera: s.camera.map((c) => (c.at >= s.dur - 0.01 ? { ...c, at: s.dur - 1.6 } : c)), shots: s.shots.map((sh, k) => ({ ...sh, key: `${s.id}#${k}` })) })) });
const first = { dur: 3.0, stagger: 0.6, lift: 0.8 };
const step = (t) => ({ at: t, dur: 1.0, stagger: 0.2 });
const H = V.HOTEL;

export const PLAY = Object.freeze(keyed({
  id: 'gf06',
  title: 'Counting the infinite',
  scenes: [
    {
      id: 'theatre', dur: 22, title: 'An endless theatre',
      beats: [
        { at: 0.4, say: 'Two sets have the same size when they can be paired off.', concept: 'bijection as size' },
        { at: 4.4, say: 'A guest in every seat, no seat empty: a bijection, no counting.' },
        { at: 8.4, say: 'Counting aloud pairs a set with 1, 2, …, n.' },
        { at: 12.0, say: 'Proof it is an equivalence: the identity pairs a set with itself.' },
        { at: 15.6, say: 'Undo a pairing to go back; chain two to go further.' },
        { at: 19.0, say: 'Sizes compared with no numbers at all.' },
      ],
      camera: phoned([at(0, [0.0, 0.7, 10.4], [0.2, -0.4, 0], 11.5), at(22, [0.3, 0.8, 10.0], [0.3, -0.4, 0], 11.5)], cuts([[0, SEATS5], [12.7, fr([3.75, -0.35, 0], 4.2)], [19.7, SEATS5]])),
      shots: [{ at: 0.4, ...first }, step(12.0)],
    },
    {
      id: 'galileo', dur: 17, title: 'Every number has a square',
      beats: [
        { at: 0.4, say: 'Galileo: pair every number n with its square n².', concept: 'Galileo\'s paradox' },
        { at: 4.4, say: `${V.GALILEO.map(([n, s]) => `${n}↔${s}`).join(', ')}: each square used exactly once.` },
        { at: 8.6, say: `Yet among 1 to 100 only ${V.SQ100} are squares.` },
        { at: 12.8, say: 'Pairing says as many; density says few. Both are true.' },
      ],
      camera: phoned([at(0, [0.0, 0.7, 10.4], [0.2, -0.4, 0], 11.5), at(17, [0.3, 0.8, 10.0], [0.3, -0.4, 0], 11.5)], cuts([[0, GSEATS], [9.3, fr([3.95, -0.35, 0], 3.7)]])),
      shots: [{ at: 0.4, ...first }, step(4.4)],
    },
    {
      id: 'squares', dur: 13, title: 'Heaps of squares',
      beats: [
        { at: 0.4, say: `Squares thin out: ${V.SQUARES.map((s) => `${s.squares} in ${s.N}`).join(', ')}.` },
        { at: 4.8, say: 'The heaps shrink toward nothing; the pairing never misses a number.' },
        { at: 9.2, say: 'Density measures a share. Size measures pairing.' },
      ],
      camera: phoned([at(0, [0.0, 1.5, 8.8], [0.0, -0.9, 0], 9), at(13, [0.3, 1.6, 8.5], [0.1, -0.9, 0], 9)], cuts([[0, HEAPS_L], [5.5, HEAPS_R]])),
      shots: [{ at: 0.4, ...first }],
    },
    {
      id: 'hotel', dur: 21, title: 'Room for one more',
      beats: [
        { at: 0.4, say: 'Hilbert\'s hotel: every seat taken, and one more guest arrives.', concept: 'Hilbert\'s hotel' },
        { at: 4.4, say: `Everyone moves from seat n to n + 1. Seat ${H.one.firstFreed[0]} is free.` },
        { at: 8.6, say: `A hundred newcomers: n ↦ n + 100 frees ${H.hundred.freed} seats, 0 to 99.` },
        { at: 12.8, say: 'An endless coach: n ↦ 2n. Every odd seat comes free.' },
        { at: 17.0, say: 'A whole the size of its part: impossible when finite.' },
      ],
      camera: phoned([at(0, [0.0, 0.7, 10.4], [0.2, -0.4, 0], 11.5), at(21, [0.3, 0.8, 10.0], [0.3, -0.4, 0], 11.5)], [[0, null], [4.0, null], [4.6, SEATS_FEW], [12.4, SEATS_FEW], [13.0, SEATS_ODD]]),
      shots: [{ at: 0.4, ...first }, step(4.4), step(12.8)],
    },
    {
      id: 'countable', dur: 21, title: 'A list that reaches everyone',
      beats: [
        { at: 0.4, say: 'Countable: some list a₀, a₁, a₂, … reaches every member.', concept: 'countable' },
        { at: 4.4, say: 'Three faces agree: onto from ℕ, into ℕ, finite or paired with ℕ.' },
        { at: 8.6, say: 'Onto gives into: send each member to its first place.' },
        { at: 12.8, say: 'Repeats are harmless: skip any guest seen before.' },
        { at: 16.8, say: 'Some list exists, or a program prints it? Much stronger: gf16.' },
      ],
      camera: phoned([at(0, [0.0, 0.7, 10.4], [0.2, -0.4, 0], 11.5), at(21, [0.3, 0.8, 10.0], [0.3, -0.4, 0], 11.5)], cuts([[0, fr([-2.2, -1.3, 0], 7.8)], [5.1, fr([3.9, -0.3, 0], 3.8)], [9.3, fr([-2.2, -1.3, 0], 7.8)], [17.5, fr([3.9, -0.3, 0], 3.8)]])),
      shots: [{ at: 0.4, ...first }, step(8.6), step(12.8)],
    },
    {
      id: 'ledger', dur: 25, title: 'An endless ledger',
      beats: [
        { at: 0.4, say: 'Theorem: no list of endless 0-1 rows holds every row.', concept: 'diagonal argument' },
        { at: 4.4, say: 'Proof. Walk down the diagonal: digit n of row n.' },
        { at: 8.4, say: 'Flip each one: d(n) = 1 − sₙ(n).' },
        { at: 12.4, say: 'So d differs from row n at column n, for every n.' },
        { at: 16.6, say: `Here the diagonal is ${V.DIAG.join('')}, flipped ${V.FLIP.join('')}: no row of the list.` },
        { at: 20.8, say: `First differences: columns ${V.FIRST.join(', ')}. None later than n.` },
      ],
      camera: phoned([at(0, [0.0, 0.5, 9.4], [0.0, -0.1, 0], 10), at(25, [0.3, 0.5, 9.0], [0.1, -0.1, 0], 10)], cuts([[0, fr([-1.7, 0.3, 0], 5.0)], [9.1, PROOF], [13.1, fr([-1.7, 0.3, 0], 5.0)]])),
      shots: [{ at: 0.4, ...first }, step(4.4), step(8.4), step(20.8)],
    },
    {
      id: 'append', dur: 17, title: 'One more row, one more miss',
      beats: [
        { at: 0.4, say: 'Put d in front as a new first row.' },
        { at: 4.4, say: `The proof runs again: the new flip ${V.FLIP2.join('')} is missing too.` },
        { at: 8.6, say: 'An endless 0-1 row is a subset of ℕ: 1 means in.' },
        { at: 12.8, say: 'So the subsets of ℕ cannot be listed: they are uncountable.', concept: 'uncountable' },
      ],
      camera: phoned([at(0, [-0.1, 0.9, 10.4], [-0.1, 0.25, 0], 11), at(17, [0.2, 0.9, 10.0], [0.0, 0.25, 0], 11)], cuts([[0, fr([-1.9, 0.5, 0], 4.6)], [13.5, PROOF]])),
      shots: [{ at: 0.4, ...first }, step(4.4), step(8.6)],
    },
    {
      id: 'trap', dur: 23, title: 'A number with two names',
      model: 'our model: the listed decimals',
      beats: [
        { at: 0.4, say: 'Decimals hide a trap: some numbers have two expansions.' },
        { at: 4.4, say: 'Let x = 0.4999…. Then 10x = 4.999….' },
        { at: 8.4, say: `Subtract: 9x = ${V.NINE_X}, so x = ${V.X_IS} exactly.` },
        { at: 12.6, say: `"Subtract one" writes ${V.showDec(V.BOOK, 4)}: the listed 0.5000….` },
        { at: 16.8, say: 'Safe rule: write 5, or 4 on a 5. Only 4s and 5s.' },
        { at: 20.4, say: 'One expansion only: a new digit means a new number.' },
      ],
      camera: phoned([at(0, [-0.3, 0.9, 10.4], [-0.3, 0.25, 0], 11), at(23, [0.0, 0.9, 10.0], [-0.2, 0.25, 0], 11)], cuts([[0, fr([-2.3, 0.5, 0], 5.4)], [9.1, fr([3.3, -0.35, 0], 3.6)], [13.3, fr([-2.3, 0.5, 0], 5.4)]])),
      shots: [{ at: 0.4, ...first }, step(4.4), step(12.6), step(16.8)],
    },
    {
      id: 'status', dur: 17, title: 'What the diagonal says',
      beats: [
        { at: 0.4, say: 'So no map from ℕ reaches every real: each list misses one.' },
        { at: 4.4, say: 'Programs are countable, so most reals no program computes.' },
        { at: 8.4, say: 'The rationals are listable: their diagonal number is irrational.' },
        { at: 12.6, say: 'Cantor 1874 used nested intervals; 1891 brought the diagonal.' },
      ],
      camera: phoned([at(0, [0.0, 0.5, 9.4], [0.0, -0.1, 0], 10), at(17, [0.3, 0.5, 9.0], [0.1, -0.1, 0], 10)], cuts([[0, BOOK], [5.1, PROOF]])),
      shots: [{ at: 0.4, ...first }],
    },
    {
      id: 'sky', dur: 23, title: 'A sky with a few names',
      beats: [
        { at: 0.4, say: `Name a number in words: a finite string of ${V.SYMBOLS} symbols.` },
        { at: 4.4, say: `Strings of length ten or less: ${V.DESCRIPTIONS}.` },
        { at: 8.4, say: 'Countably many names; each names at most one real.', concept: 'describable' },
        { at: 12.4, say: 'So almost all reals have no name, and no program prints them.' },
        { at: 16.6, say: 'Diagonalise the named ones: Richard\'s paradox, untied at gf07.' },
        { at: 20.4, say: 'Almost all means size, not a percentage.' },
      ],
      camera: phoned([at(0, [0.0, 0.6, 9.4], [0.0, 0.0, 0], 10), at(23, [0.3, 0.8, 9.0], [0.1, 0.1, 0], 10)], cuts([[0, TAGS], [5.1, fr([3.25, -0.4, 0], 4.9)], [9.1, TAGS]])),
      shots: [{ at: 0.4, ...first }, step(16.6)],
    },
    {
      id: 'gap', dur: 17, title: 'A balance that cannot tip',
      beats: [
        { at: 0.4, say: 'A formal system has countably many theorems.' },
        { at: 4.4, say: 'The true sentences of arithmetic are strings too: countable.' },
        { at: 8.4, say: 'Counting cannot part two countable sets: Gödel needs a sharper diagonal.' },
        { at: 12.6, say: 'BlooP\'s diagonal needs a list a program can produce.' },
      ],
      camera: phoned([at(0, [0.0, 0.5, 9.0], [0.0, -0.4, 0], 9.5), at(17, [0.3, 0.6, 8.7], [0.1, -0.4, 0], 9.5)], cuts([[0, fr([-1.4, -0.6, 0], 5.0)], [5.1, SLATE(3.4)], [9.1, fr([-1.4, -0.6, 0], 5.0)], [13.3, SLATE(3.4)]])),
      shots: [{ at: 0.4, ...first }],
    },
    {
      id: 'ch', dur: 17, title: 'A question the axioms leave open',
      beats: [
        { at: 0.4, say: 'The continuum hypothesis: no size lies strictly between ℕ and ℝ.', concept: 'continuum hypothesis' },
        { at: 4.4, say: 'Gödel, 1940: a model of the axioms where it holds.' },
        { at: 8.4, say: 'Cohen, 1963: a model of the axioms where it fails.' },
        { at: 12.6, say: 'Independent: true in some models, false in others, as at gf09.' },
      ],
      camera: phoned([at(0, [0.0, 0.5, 9.2], [0.0, -0.3, 0], 9.5), at(17, [0.3, 0.6, 8.9], [0.1, -0.3, 0], 9.5)], cuts([[0, fr([3.05, 0.03, 0], 3.0)], [5.1, fr([-3.4, -0.85, 0], 3.2)], [9.1, fr([-0.8, -0.85, 0], 3.2)], [13.3, fr([3.0, -0.86, 0], 3.0)]])),
      shots: [{ at: 0.4, ...first }, step(4.4), step(8.4)],
    },
    {
      id: 'doors', dur: 19, title: 'Two ways down',
      beats: [
        { at: 0.4, say: 'A path of stones numbers every pair of naturals.', concept: 'Cantor pairing' },
        { at: 2.9, say: 'Fractions too, each exactly once, read off a tree.', concept: 'enumeration of ℚ' },
        { at: 5.4, say: 'Words in shortlex: shortest first, then alphabetical.', concept: 'shortlex' },
        { at: 7.9, say: 'No set maps onto all its own subsets.', concept: 'Cantor\'s theorem' },
        { at: 10.4, say: 'So infinities climb a ladder with no top.', concept: 'ladder of infinities' },
        { at: 12.9, say: 'Two injections, one each way, make a bijection.', concept: 'Schröder-Bernstein' },
        { at: 15.4, say: 'Two dives: the path of stones, and the jar nobody names.' },
      ],
      camera: phoned([at(0, [0.0, 0.6, 9.4], [0.0, -0.2, 0], 10), at(19, [0.2, 0.7, 9.1], [0.0, -0.2, 0], 10)], cuts([[0, fr([-2.6, -0.1, 0], 3.6)], [8.6, fr([2.6, -0.1, 0], 3.6)]])),
      shots: [{ at: 0.4, ...first }],
    },
    {
      id: 'coda', dur: 13, title: 'Figure and Ground',
      beats: [
        { at: 0.4, say: 'Figure: so some infinities are bigger than others?' },
        { at: 4.4, say: 'Ground: some lists must always miss something. Pairing is the only ruler.' },
        { at: 8.6, say: 'Next: gf07, the diagonal as one pattern. GEB: ep11, ep03, ep13.' },
      ],
      camera: [at(0, [0.0, 0.5, 9.4], [0.0, -0.3, 0], 10), at(13, [0.0, 0.8, 10.0], [0.0, -0.2, 0], 10.5)],
      shots: [{ at: 0.4, ...first }],
    },
  ],
}));

export const INDEX = indexOf(PLAY);

export const CREDIT = Object.freeze({
  text: 'Standard mathematics in our own words: bijections as size, Hilbert\'s hotel, Cantor\'s diagonal argument, describable reals and the continuum hypothesis; on Wikipedia, Cantor\'s diagonal argument, Hilbert\'s paradox of the Grand Hotel and Continuum hypothesis (CC BY-SA 4.0)',
  href: 'https://en.wikipedia.org/wiki/Cantor%27s_diagonal_argument',
  note: 'No text or figure of Gödel, Escher, Bach is reproduced. Every count on screen is computed by js/core/gebf/cardinal.js, gf06-cinema.js and the GEB cores diagonal.js and bluecat-cinema.js; the listed decimals of the trap are our model, labelled on screen.',
});

export const CAST = Object.freeze([
  part('a bijection, and room for more', 'theatre seats', 'brass', 'hotel',
    'every guest in one seat and no seat empty is a bijection; n ↦ n + 1 and n ↦ 2n free seats in a full theatre', 'brass theatre seats whose guests all move at once',
    'gf06.theatre', 'A real theatre is finite and moving takes time; the shift is one function applied to every guest at once.'),
  part('density against size', 'sand', 'sand', 'squares',
    'a heap of sand for the squares among the first N numbers: 10, 31, 100 for N = 100, 1000, 10 000', 'three heaps of sand shrinking against a wooden ruler',
    'gf06.squares', 'A heap can only shrink to a grain, while the squares stay as many as all numbers however thin they get.'),
  part('the diagonal escape', 'ledger', 'ink', 'ledger',
    'row n is the n-th listed sequence; the ink stripe marks digit n of row n; the flipped stripe is a row no list holds', 'an endless ledger with an ink stripe down its diagonal and an inkwell beside it',
    'gf06.ledger', 'A real ledger has finitely many rows and can take one more; the argument is about every row of an endless list at once.'),
  part('the indescribable', 'starlight', 'starlight', 'sky',
    'the glow of starlight is the continuum; only countably many stars ever carry a name', 'a dome of starlight with a few named stars',
    'gf06.sky', 'A visible sky is finite and invites a proportion, while "almost all" compares sizes: the unnamed are as many as all.'),
  part('a description', 'name tag', 'wood', 'sky',
    'a name tag is a finite string over 27 symbols; the tags can be laid out in shortlex, one list for all', 'wooden name tags hanging on threads among the stars',
    'gf06.tags', 'A tag hangs on one star, while some descriptions name nothing and many name the same number.'),
]);
