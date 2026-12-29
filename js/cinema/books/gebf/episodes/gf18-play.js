/**
 * Film gf18 of the GEB foundations (book gebf), "Arithmetization: Gödel numbering": the screenplay (pure data), its index,
 * credit and cast, and the staging that takes turns. Plan: docs/rebuild/gebf-study/01-PALACE-PLAN.md section 4 (gf18) and
 * coverage/s5.json; the narration is in our own words from phase3/ch18.md. Every number in a caption is computed
 * (./gf18-values.js).
 *
 *   quipu    the code table; 0=0 is 270, S0=S0 is 808500; place is the prime, symbol the knots         (ch18.A.1)   [cord]
 *   decode   divide prime by prime; 10 has a gap and codes nothing; codes at least 1; 84 of 84 return  (A.1)
 *   unique   the fundamental theorem: existence, Bézout, Euclid's lemma, uniqueness; 1999 of 1999; √−5  (A.2)
 *   nest     a proof is a list of codes: 2²⁷⁰·3⁸⁰⁸⁵⁰⁰ has 385,834 digits; joining is arithmetic          (A.3)
 *   mill     variable, term and formula as tests on numbers, by course-of-values recursion; the break     (B.1)   [mill]
 *   mp       modus ponens as one equation between three codes; a wrong z fails                          (B.2)
 *   sub      numerals' codes; sub(⌜a=a⌝, 1) = 808500; diag(x) = sub(x, x)                                (B.3)
 *   lock     Prf(x, y) primitive recursive, step by step; decidable axioms; a wrong step fails          (C.1)   [lock]
 *   ring     Prov(y) = ∃x Prf(x, y): unbounded; MU searched in vain; no computable bound; proof-pairs    (C.2, C.3)
 *   fork     the two dives: the code is a choice; sequences in remainders                                (bridge)
 *   return   Figure and Ground; gf19; GEB's ep12 and ep13                                                (bridge)
 *
 * Staging (taking turns, as gf17): each caption shows the thing it speaks of, close, with the slate gone (o), or the whole set
 * with the slate while a slate line is spoken (w). Scene openings settle in 1.4 s with a stagger of 0.3.
 */
import { indexOf, part } from '../../../dive-kit.js';
import { fr, keyed, close, letterAt, SLATEP, phoneFrames, phoned } from './gf17-play.js';
import * as V from './gf18-values.js';

export { fr, keyed, close, letterAt, SLATEP };
const r1 = (x) => Math.round(x * 100) / 100;
/** The whole set with the slate, a little lower than gf17's so the kerbs stand clear of the caption. */
export const WIDE = Object.freeze({ pos: [-0.3, 0.35, 8.7], look: [-0.3, -1.1, 0], span: 10.4 });
/** Desktop keys (gf17's deskCam with this wide view): close on o, wide on w; a change flies over 0.8 s. */
export function deskCam(beatsOf, dur, pat, look, w) {
  const view = (k) => (pat[k] === 'o' ? close(look, w) : WIDE);
  const keys = [{ at: 0, ...view(0) }];
  for (let k = 1; k < beatsOf.length; k += 1) if (pat[k] !== pat[k - 1]) { const t = beatsOf[k].at; keys.push({ at: r1(t - 0.3), ...view(k - 1) }, { at: r1(t + 0.5), ...view(k) }); }
  keys.push({ at: dur, ...view(beatsOf.length - 1) });
  return keys;
}
/** A scene's camera: desktop keys and the phone's frames (one per caption when `thing` is a list). */
export const turns = (sc, pat, look, w, thing) => phoned(deskCam(sc.beats, sc.dur, pat, look, w), phoneFrames(sc.beats, pat, thing));
export const T6 = Object.freeze([0.4, 4.4, 8.4, 12.4, 16.4, 20.4]);
export const beats = (ts, lines) => lines.map((l, i) => ({ at: ts[i], ...(typeof l === 'string' ? { say: l } : l) }));
/** Shots: the opening settles in 1.4 s with a stagger of 0.3; later captions in 1.0 s. */
export const shots = (ts) => [{ at: ts[0], dur: 1.4, stagger: 0.3 }, ...ts.slice(1).map((t) => ({ at: t, dur: 1.0, stagger: 0.2 }))];
/** A phone's letters from a scene's marks: t (the thing) films as o, f (the slate, for a line that is pure formula) as w. */
export const phonePat = (mark) => mark.replace(/t/g, 'o').replace(/f/g, 'w');
/**
 * A scene staged by its letters and its thing: the camera that takes turns, and a shot at every caption. With `mark` (t or f per
 * caption, as gf22's MARK) the phone frames the thing at every t caption and the slate only at f; without it, it follows the letters.
 */
export const stage = (o, pat, [look, w, thing], mark) => ({
  ...o, camera: phoned(deskCam(o.beats, o.dur, pat, look, w), phoneFrames(o.beats, mark ? phonePat(mark) : pat, thing)), shots: shots(o.beats.map((b) => b.at)),
});

export const PAT = Object.freeze({
  quipu: 'ooooo', decode: 'ooooo', unique: 'owwwwo', nest: 'oooo', mill: 'oooooo', mp: 'oooo', sub: 'ooowo',
  lock: 'owwwoo', ring: 'oowwo', fork: 'ooo', return: 'ow',
});
/** Where each scene's thing stands (look), how wide a close view of it is, and the phone's frame of the thing. */
const CORD = fr([-2.4, 0.0, 0], 4.9); const TABLE = fr([0.75, 0.6, 0], 3.0); const MILLP = fr([-0.75, 0.0, 0], 5.4);
export const THING = Object.freeze({
  quipu: [[-1.2, -0.7, 0], 7.6, [CORD, TABLE, CORD, CORD, CORD]],
  decode: [[-1.9, -0.95, 0], 7.6, fr([-1.85, 0.0, 0], 6.2)],
  unique: [[-1.9, -1.0, 0], 6.8, fr([-1.9, 0.0, 0], 6.0)],
  nest: [[-2.0, -0.95, 0], 7.6, fr([-1.7, 0.0, 0], 6.0)],
  mill: [[-1.6, -0.85, 0], 7.6, [fr([-1.9, -0.1, 0], 6.6), MILLP, MILLP, MILLP, MILLP, MILLP]],
  mp: [[-1.6, -0.85, 0], 7.6, MILLP],
  sub: [[-1.55, -0.95, 0], 7.9, [fr([-2.3, 0.0, 0], 5.0), fr([0.4, 0.4, 0], 3.8), fr([-1.45, 0.0, 0], 6.6), fr([-1.45, 0.0, 0], 6.6), fr([-1.45, 0.0, 0], 6.6)]],
  lock: [[-2.2, -1.0, 0], 6.6, fr([-2.3, -0.1, 0], 5.6)],
  ring: [[-2.2, -1.0, 0], 6.6, fr([-2.3, -0.1, 0], 5.6)],
  fork: [[-2.0, -0.8, 0], 7.8, [fr([-2.1, -0.3, 0], 6.4), fr([0.0, -0.3, 0], 4.4)]],
  return: [[-2.2, -0.8, 0], 7.4, fr([-2.3, -0.3, 0], 6.2)],
});
/** What a phone shows at each caption: t the thing the caption speaks of, f the slate (a line that is pure formula, only on w). */
export const MARK = Object.freeze({
  quipu: 'ttttt', decode: 'ttttt', unique: 'tfffft', nest: 'tttt', mill: 'tttttt', mp: 'tttt', sub: 'tttft',
  lock: 'tffftt', ring: 'ttfft', fork: 'ttt', return: 'tf',
});
const scene = (o) => stage(o, PAT[o.id], THING[o.id], MARK[o.id]);
const tried = V.RING.map((r) => r.tried);

export const PLAY = Object.freeze(keyed({
  id: 'gf18',
  title: 'Arithmetization: Gödel numbering',
  scenes: [
    scene({
      id: 'quipu', dur: 20, title: 'One number for one string',
      beats: beats(T6, [
        { say: 'Gödel numbering: every string of symbols gets one number.', concept: 'Gödel numbering' },
        `Our table: 0 is ${V.CODES['0']}, S is ${V.CODES.S}, = is ${V.CODES['=']}, a is ${V.CODES.a}.`,
        `0=0 has codes ${V.E1.join(', ')}: ${V.powers(V.E1)} = ${V.C1}.`,
        `S0=S0 is ${V.powers(V.E2)} = ${V.C2}.`,
        'The place picks the prime; the symbol counts the knots on it.',
      ]),
    }),
    scene({
      id: 'decode', dur: 20, title: 'Reading a number back',
      beats: beats(T6, [
        'Decoding: divide by 2 until you cannot, then 3, then 5, and on.',
        `${V.STEPS2.length} divisions leave 1: exponents ${V.E2.join(', ')}, so ${V.BACK2}.`,
        `${V.GAP} = 2·5 skips 3: exponents ${V.GAP_EX.join(', ')}, a gap. It codes nothing.`,
        'Every code is at least 1, so no symbol can vanish as a zero.',
        `Strings up to length 3 over 0, S, =, a: ${V.ROUND.ok} of ${V.ROUND.strings} return.`,
      ]),
    }),
    scene({
      id: 'unique', dur: 24, title: 'Why a number has one reading',
      beats: beats(T6, [
        { say: 'Decoding works because a number factors into primes in one way only.', concept: 'fundamental theorem of arithmetic' },
        'Existence, by strong induction: n is prime, or a·b with both smaller.',
        `Bézout: gcd(a, b) = ua + vb. Example: ${V.BEZ[0]} = ${V.BEZ[1]}·12 − 35.`,
        'Euclid\'s lemma: if a prime divides ab but not a, it divides b.',
        'Uniqueness: p₁ divides some qⱼ, so equals it; cancel and repeat. ∎',
        `Tested: ${V.UNIQ.unique} of ${V.UNIQ.numbers} numbers to 2000 factor once; with √−5, 6 twice.`,
      ]),
    }),
    scene({
      id: 'nest', dur: 16, title: 'Codes inside codes',
      beats: beats(T6.slice(0, 4), [
        'A proof is a list of strings: code each line, then code the list.',
        `Lines 0=0 and S0=S0 give ${V.C1} and ${V.C2}: the proof is 2²⁷⁰·3⁸⁰⁸⁵⁰⁰.`,
        `That number has ${V.grouped(V.PROOF_DIGITS)} digits. Only its existence matters.`,
        `Joining is arithmetic: code(0=) ⁀ code(S0) = ${V.CAT.xy} = code(0=S0).`,
      ]),
    }),
    scene({
      id: 'mill', dur: 24, title: 'A mill whose stamps test codes',
      beats: beats(T6, [
        { say: 'Every property of strings becomes a test on numbers.', concept: 'primitive recursive syntax' },
        'Variable? Exponents 8, then only 9s: a and a′ pass, S0 fails.',
        'Term? 0, a variable, S then a term, or (t+u) of two terms.',
        'S0 is a term and S= is not: each part has a smaller code.',
        'Formula? The same with =, ~, ⊃ and quantifiers: course-of-values recursion.',
        'A test is no process in time: each answer is already fixed.',
      ]),
    }),
    scene({
      id: 'mp', dur: 16, title: 'Modus ponens as one equation',
      beats: beats(T6.slice(0, 4), [
        'Modus ponens: z follows from x and y when y codes (x⊃z).',
        `x = ${V.C1} codes 0=0, and z = ${V.C2} codes S0=S0.`,
        `y = code((0=0⊃S0=S0)), ${V.Y_DIGITS} digits: the equation ${V.MP_OK ? 'holds' : 'fails'}.`,
        `Put S0=0 for z and it ${V.MP_BAD ? 'holds' : 'fails'}. Every check is bounded by y.`,
      ]),
    }),
    scene({
      id: 'sub', dur: 20, title: 'Substitution and the diagonal',
      beats: beats(T6.slice(0, 5), [
        { say: 'sub(x, n): put the numeral of n for the free variable a.', concept: 'substitution and diag' },
        `Numerals' codes grow fast: ${V.NUMERALS.join(', ')}.`,
        `sub(⌜a=a⌝, 1): ${V.AA} becomes ${V.SUB}, the code of ${V.SUB_TEXT}.`,
        'diag(x) = sub(x, x): a formula given its own code\'s numeral.',
        `diag of a=a has ${V.grouped(V.DIAG_LEN)} symbols: the hinge of episode 20.`,
      ]),
    }),
    scene({
      id: 'lock', dur: 24, title: 'Checking a proof is a key in a lock',
      beats: beats(T6, [
        { say: 'Prf(x, y): x codes a proof whose last line is y.', concept: 'Prf and Prov' },
        '1. Decode x into lines: the exponents of its primes.',
        '2. Each line is an axiom, or follows from earlier lines by a rule.',
        '3. The last line is y. Every search is bounded by x. ∎',
        'This needs a decidable set of axioms; all true sentences would not do.',
        'Our toy: 0=0, S0=S0 passes. 0=0, SS0=SS0 fails at line 2.',
      ]),
    }),
    scene({
      id: 'ring', dur: 20, title: 'Searching the endless ring',
      beats: beats(T6.slice(0, 5), [
        'Prov(y) = ∃x Prf(x, y): some key on the ring fits.',
        `MU searched: ${tried.join(', ')} tried by depth 8; none fits.`,
        'The ∃ has no bound: Prov is Σ₁, listable, not decidable for PA.',
        'A computable bound on proof length would decide it, so none exists.',
        `GEB's proof-pair ${V.MIU_M}, ${V.MIU_N} checks in ${V.MIU_PAIR.checks} steps.`,
      ]),
    }),
    scene({
      id: 'fork', dur: 14, title: 'Two ways deeper',
      beats: beats(T6.slice(0, 3), [
        { say: 'The code was a choice: two inks can map one valley.', concept: 'recoding invariance' },
        { say: 'PA has no symbol for powers: Gödel\'s β-function hides lists in remainders.', concept: 'Gödel\'s β-function' },
        { say: 'Its key is the Chinese remainder theorem, on coprime wheels.', concept: 'Chinese remainder theorem' },
      ]),
    }),
    scene({
      id: 'return', dur: 12, title: 'Figure and Ground',
      beats: beats([0.4, 5.6], [
        'Figure: so numbers can talk about proofs? Ground: through their codes.',
        'Next: episode 19, representability. In GEB: episodes 12 and 13.',
      ]),
    }),
  ],
}));

export const INDEX = indexOf(PLAY);

export const CREDIT = Object.freeze({
  text: 'Standard mathematics in our own words: Gödel numbering, the fundamental theorem of arithmetic, primitive recursive syntax, substitution, the proof predicate and provability; read before the design: the Open Logic Project, "Arithmetization of syntax" (Gödel numbers of terms, formulas and derivations; Term, Frm, Subst and Prf primitive recursive when the axioms form a primitive recursive set; open textbook, CC BY); the Stanford Encyclopedia of Philosophy, "Gödel\'s Incompleteness Theorems" and its supplement "Gödel Numbering" (an effective coding; every relation decidable except provability, ∃x Prf); Wikipedia, "Gödel numbering" (Gödel 1931; the code applied twice, to formulas and to proofs; infinitely many numberings) and "Fundamental theorem of arithmetic"; on how the things shown are built: Wikipedia, "Quipu", "Stamp mill" and "Lever tumbler lock"',
  href: 'https://builds.openlogicproject.org/content/incompleteness/arithmetization-syntax/arithmetization-syntax.pdf',
  note: 'No text or figure of Gödel, Escher, Bach is reproduced. Every code, digit count and verdict on screen is our own computation. The theorems are proved on paper and on screen step by step; our runs (84 strings, 1999 numbers, the toy proofs) test them on samples and prove nothing beyond those cases. Our code table and toy proof system are our own model.',
});

export const CAST = Object.freeze([
  part('the prime-power code', 'knotted cord', 'thread', 'quipu',
    'each pendant cord is one place of the string, hung in the order of the primes 2, 3, 5, ...; its knots are the code of the symbol there; the whole cord is one number, the product', 'a primary cord between two wooden posts, a pendant cord per prime with a cluster of knots near its foot',
    'gf18.quipu', 'The cord shows its places side by side, while the number mixes them in one product; and a cord may hang an empty strand between knotted ones, dyed red here, though no string has a gap and 10 codes nothing.'),
  part('the code table', 'movable type', 'brass', 'quipu',
    'each brass sort in the case is one symbol of the language; the board behind it gives the symbol its code, a number at least 1, and no two sorts share one', 'a wooden type case on two legs with a brass sort standing in each compartment, the table on a dark board behind',
    'gf18.table', 'A printer can cast a sort for any new letter at will; the table must be fixed before any coding starts, or one number could name two strings.'),
  part('syntax as arithmetic', 'mill wheel', 'wood', 'mill',
    'each stamp is one test of the definition (variable, term, formula), dropped on a code; a stone die that takes the stamp is a code that passes', 'a water wheel turning a camshaft in a timber frame, three stamps with iron heads over stone dies',
    'gf18.mill', 'A mill acts in time, but a primitive recursive test is a fixed function: the wheel stops mid-turn and the answers stand all the same.'),
  part('Prf versus Prov', 'lock', 'brass', 'lock',
    'a key in the lock is a proof checked against a theorem, quick and bounded; the ring of keys is the search for any proof', 'a brass lock plate on a stone wall with a key in it, an iron key ring hanging on a hook beside',
    'gf18.lock', 'A real ring ends, and when every key has failed you know the lock stays shut; the ring of proofs never ends and no number on it says when to stop.'),
]);
