/**
 * Film gf20 of the GEB foundations (book gebf), "The diagonal lemma and the first incompleteness theorem": the screenplay (pure
 * data), its index, credit and cast, and the staging that takes turns. Plan: docs/rebuild/gebf-study/01-PALACE-PLAN.md section 4
 * (gf20) and coverage/s5.json; the narration is in our own words from phase3/ch20.md. Every number in a caption is computed
 * (./gf20-values.js).
 *
 *   photo        the lemma stated: T ⊢ G ↔ ψ(⌜G⌝) for T containing Q; Carnap 1934; the twin of Kleene; the break      (ch20.A.1) [camera]
 *   lemma        the proof in six lines: θ, m, G, diag(m) = ⌜G⌝, Diag represented, equality logic                    (A.2)
 *   print        our toy language: m has 42 digits, G 55 characters printed in full, 165 = 165; m + 1 and ~Prov(5) fail (A.3)
 *   godel        ψ = ¬Prov: the Gödel sentence; consistency gives T ⊬ G, step by step                                  (B.1) [balance]
 *   balance      ω-consistency; T ⊬ ¬G; T + ¬G consistent but ω-inconsistent                                         (B.2)
 *   truth        G true in ℕ if T is consistent; one world of eight; provable in T + Con(T)                          (B.3)
 *   ladder       T + G has its own G′: TNT, TNT+G, …; all rungs at once still one theory; essential incompleteness    (E.1) [ladder]
 *   tables       the four hypotheses, each dropped: true arithmetic, Presburger, an inconsistent theory, real closed fields (E.2) [tables]
 *   misread      four misreadings refuted                                                                                (E.3)
 *   hold         insert the print                                                                                       (hold)
 *   rosser-door  Rosser's sentence: the track (dive 1)                                                                   (bridge)
 *   tarski-door  Tarski: the lantern (dive 2)                                                                             (bridge)
 *   return       Figure and Ground; episode 21; GEB's episodes 13 and 16                                                 (bridge)
 *
 * Staging (taking turns, as gf17-gf19): each caption shows the thing it speaks of, close, with the slate gone (o), or the whole set
 * with the slate while a slate line is spoken (w). Scene openings settle in 1.4 s with a stagger of 0.3.
 */
import { indexOf, part } from '../../../dive-kit.js';
import { fr, keyed, stage, T6, beats, SLATEP } from './gf18-play.js';
import * as V from './gf20-values.js';

export { fr, keyed, stage, T6, beats, SLATEP };
export const T7 = Object.freeze([...T6, 24.4]);
export const PAT = Object.freeze({
  photo: 'oowwoo', lemma: 'owwwwo', print: 'ooooooo', godel: 'oowwoo', balance: 'owwwwo', truth: 'owwwo', ladder: 'oooooo',
  tables: 'oooooo', misread: 'wwww', hold: 'ooo', 'rosser-door': 'oo', 'tarski-door': 'oo', return: 'oo',
});
const CAMP = fr([-3.25, -0.2, 0], 4.2); const BOARDP = fr([-1.2, -0.35, 0], 4.4); const ROOMP = fr([-2.05, -0.35, 0], 6.3);
const BALP = fr([-2.15, -0.5, 0], 5.8); const LADP = fr([-2.3, -0.15, 0], 5.0); const TABP = fr([-2.8, -1.0, 0], 6.4);
export const THING = Object.freeze({
  photo: [[-2.2, -0.65, 0], 6.8, [ROOMP, CAMP, BOARDP, BOARDP, ROOMP, ROOMP]],
  lemma: [[-2.2, -0.65, 0], 6.8, [BOARDP, BOARDP, BOARDP, BOARDP, BOARDP, BOARDP]],
  print: [[-1.75, -0.45, 0], 6.4, [ROOMP, BOARDP, fr([-1.2, 0.0, 0], 4.2), BOARDP, fr([-1.2, 0.0, 0], 4.2), fr([-1.2, 0.0, 0], 4.2), fr([-1.2, 0.0, 0], 4.2)]],
  godel: [[-2.05, -0.75, 0], 6.6, BALP],
  balance: [[-2.05, -0.75, 0], 6.6, BALP],
  truth: [[-2.05, -0.75, 0], 6.6, BALP],
  ladder: [[-2.15, -0.25, 0], 6.2, LADP],
  tables: [[-2.6, -0.75, 0], 6.2, TABP],
  misread: [[-2.6, -0.85, 0], 6.4, TABP],
  hold: [[-1.75, -0.65, 0], 6.4, BOARDP],
  'rosser-door': [[-2.4, -1.15, 0], 6.8, fr([-2.45, -1.0, 0], 5.8)],
  'tarski-door': [[-2.3, -0.8, 0], 5.6, fr([-2.3, -0.6, 0], 4.4)],
  return: [[-2.2, -0.65, 0], 6.8, ROOMP],
});
/** What a phone shows at each caption: t the thing the caption speaks of, f the slate (a line that is pure formula, only on w). */
export const MARK = Object.freeze({
  photo: 'ttfftt', lemma: 'tfffft', print: 'ttttttt', godel: 'ttfftt', balance: 'tfffft', truth: 'tffft', ladder: 'tttttt',
  tables: 'tttttt', misread: 'ffff', hold: 'ttt', 'rosser-door': 'tt', 'tarski-door': 'tt', return: 'tt',
});
const scene = (o) => stage(o, PAT[o.id], THING[o.id], MARK[o.id]);
const T5 = T6.slice(0, 5);

export const PLAY = Object.freeze(keyed({
  id: 'gf20',
  title: 'The diagonal lemma and the first incompleteness theorem',
  scenes: [
    scene({
      id: 'photo', dur: 24, title: 'A sentence about its own code',
      beats: beats(T6, [
        { say: 'Diagonal lemma: for each ψ(x) some sentence G has T ⊢ G ↔ ψ(⌜G⌝).', concept: 'diagonal lemma' },
        'T is any theory containing Q; ⌜G⌝ is the numeral of G\'s code.',
        'Gödel 1931 used one case; Carnap 1934 first published it in general.',
        'Twin of Kleene\'s theorem: an index becomes a code, s(x, x) becomes diag(x).',
        'The camera prints the slate; the print goes into the slate\'s own slot.',
        'G is not its own code: T proves G equivalent to ψ(⌜G⌝).',
      ]),
    }),
    scene({
      id: 'lemma', dur: 24, title: 'The proof, line by line',
      beats: beats(T6, [
        'Step 1: θ(x), read as "the diagonalization of x has ψ".',
        'Step 2: m is θ\'s code; G is θ with m̄ in its slot.',
        'Step 3: diag(m) = ⌜G⌝ by the definition of diag: arithmetic.',
        'Step 4: Diag represents diag in Q, so T pins its value at ⌜G⌝.',
        'Steps 5, 6: Diag(m̄, y) becomes y = ⌜G⌝; equality logic ends it. ∎',
        'No step used what ψ means: the lemma is about proofs alone.',
      ]),
    }),
    stage({
      id: 'print', dur: 28, title: 'G printed in full',
      beats: beats(T7, [
        'Our toy language: three digits per character, numerals written in decimal.',
        `ψ(y) is ~Prov(y), so θ(x) is ~Prov(diag(x)).`,
        `m, the code of θ, has ${V.M_DIGITS} digits: ${V.M_SHORT}.`,
        `G puts m in the slot: ${V.G_LEN} characters, printed here in full.`,
        `diag(m) and the code of G: ${V.DIAG_M_DIGITS} digits each, ${V.EQUAL ? 'equal digit for digit' : 'different'}.`,
        `With m + 1 in the slot the codes ${V.WRONG_NEXT.check ? 'agree' : 'differ'}; ~Prov(5) is not fixed.`,
        `With GEB's codons, a=a has code ${V.CODON_AA}: its numeral has ${V.CODON_NUMERAL} symbols.`,
      ]),
      model: { text: 'our toy language: three digits a character, decimal numerals', right: -0.95 },
    }, PAT.print, THING.print),
    scene({
      id: 'godel', dur: 24, title: 'G cannot be proved',
      beats: beats(T6, [
        { say: 'Take ψ = ¬Prov: the Gödel sentence G, with T ⊢ G ↔ ¬Prov(⌜G⌝).', concept: 'Gödel sentence' },
        'Now T is also recursively axiomatized, so Prf is represented in Q.',
        'Suppose T ⊢ G. A number n codes that proof: T ⊢ Prf(n̄, ⌜G⌝).',
        'So T ⊢ Prov(⌜G⌝); yet G itself gives T ⊢ ¬Prov(⌜G⌝).',
        'T proves both: inconsistent. So a consistent T does not prove G. ∎',
        'Beyond Q and decidable axioms, this half needs only consistency.',
      ]),
    }),
    scene({
      id: 'balance', dur: 24, title: 'Nor its negation',
      beats: beats(T6, [
        { say: 'ω-consistent: T never proves ∃x φ(x) while refuting every φ(n̄).', concept: 'consistency and ω-consistency' },
        'ω-consistency gives consistency; a consistent theory can still fail it.',
        'T consistent: no n codes a proof of G; T refutes each Prf(n̄, ⌜G⌝).',
        'If T ⊢ ¬G, then T ⊢ ∃x Prf(x, ⌜G⌝): ω-inconsistent. ∎',
        'If T is consistent, T + ¬G is consistent yet ω-inconsistent.',
        'This pan needs ω-consistency or Σ1-soundness, not consistency alone.',
      ]),
    }),
    scene({
      id: 'truth', dur: 20, title: 'True, and unprovable in T',
      beats: beats(T5, [
        'Q ⊢ G ↔ ¬Prov(⌜G⌝), and Q\'s axioms are true in ℕ.',
        'So G is true exactly when no number codes a T-proof of G.',
        'If T is consistent, no number does: G is true. ∎',
        `Of ${V.WORLD_COUNT} cases, ${V.WORLDS.length} fits G and a sound T: G true, neither proved.`,
        'Unprovable in T only: for T = PA, PA + Con(PA) proves G.',
      ]),
    }),
    scene({
      id: 'ladder', dur: 24, title: 'A ladder that keeps its gap',
      beats: beats(T6, [
        'If T is ω-consistent, T + G is consistent, axiomatized and contains Q.',
        'So it has its own Gödel sentence G′, built from its own Prf.',
        `The ladder: ${V.SYSTEMS[0]}, ${V.SYSTEMS[1]}, ${V.SYSTEMS[2]}, each with a new gap.`,
        'For a sound T, all rungs at once: one axiomatized theory, still a gap.',
        { say: 'Essential incompleteness: every consistent, axiomatized extension of Q is incomplete.', concept: 'essential incompleteness' },
        'Rosser\'s sentence gives that from consistency alone: the first dive.',
      ]),
    }),
    scene({
      id: 'tables', dur: 24, title: 'Four legs the theorem stands on',
      beats: beats(T6, [
        { say: 'Four hypotheses: axiomatized, enough arithmetic, consistent, about the numbers.', concept: 'the hypotheses' },
        'Drop the first: true arithmetic is complete, but no decidable axioms give it.',
        'Drop multiplication: Presburger 1929, + alone, is complete and decidable.',
        'Drop consistency: an inconsistent theory proves everything, so it is complete.',
        'Real closed fields: complete and decidable (Tarski); ℕ is not definable there.',
        'All four together: a consistent, axiomatized theory containing Q is incomplete.',
      ]),
    }),
    scene({
      id: 'misread', dur: 16, title: 'What it does not say',
      beats: beats(T6.slice(0, 4), [
        'Not relativism: the theorem is proved, and G is true if T is consistent.',
        'Lucas and Penrose: minds beat machines. The missing premise: knowing T consistent.',
        'Only theories with enough arithmetic and decidable axioms: not law, not physics.',
        'It names no famous conjecture; Goodstein\'s theorem is true and unprovable in PA.',
      ]),
    }),
    {
      ...scene({
        id: 'hold', dur: 16, title: 'Insert the print',
        beats: beats([0.4, 4.4, 8.4], [
          'Your turn: choose ψ, then choose the number to put in the slot.',
          'Released when diag of that number is the code of the printed sentence.',
          'Try m + 1, or another θ\'s code: the loop does not close.',
        ]),
      }),
      hold: { at: 9.4, id: 'insert' },
    },
    scene({
      id: 'rosser-door', dur: 10, title: 'A race of proofs',
      beats: beats([0.4, 5.2], [
        { say: 'Rosser 1936: a sharper sentence needs consistency alone.', concept: 'Rosser\'s sentence' },
        'Read R as: any proof of me comes after a proof of ¬R.',
      ]),
    }),
    scene({
      id: 'tarski-door', dur: 10, title: 'A lantern that says it is dark',
      beats: beats([0.4, 5.2], [
        { say: 'Tarski: truth in arithmetic cannot be defined in arithmetic.', concept: 'Tarski\'s undefinability' },
        'The second dive: the liar becomes a proof that no truth formula exists.',
      ]),
    }),
    scene({
      id: 'return', dur: 12, title: 'Figure and Ground',
      beats: beats([0.4, 5.6], [
        'Figure: can PA prove PA consistent? Ground: if it is, no; episode 21.',
        'Next: episode 21. In GEB: episodes 13 and 16, incompleteness and strange loops.',
      ]),
    }),
  ],
}));

export const INDEX = indexOf(PLAY);

export const CREDIT = Object.freeze({
  text: 'Standard mathematics in our own words: the diagonal (fixed-point) lemma, Gödel\'s first incompleteness theorem with ω-consistency, the truth of the Gödel sentence, essential incompleteness and the hypotheses; read before the design: the Open Logic Project, "Incompleteness and Provability" (Lemma inp.2, the fixed-point lemma in Q by ∃y (θdiag(x, y) ∧ ψ(y)); Lemma inp.3, consistency gives T ⊬ γ; Definition inp.4, ω-consistency; Lemma inp.5 and Theorem inp.6; open textbook, CC BY); the Stanford Encyclopedia of Philosophy, "Gödel\'s Incompleteness Theorems" (sections 1.2, 2.4, 2.5 and 6.3: essential incompleteness, the provable equivalence that is not sameness of meaning, Rosser 1936, Lucas and Penrose); Wikipedia, "Diagonal lemma" (Carnap 1934 first stated it in general; Gödel 1931 used an instance) and "Gödel\'s incompleteness theorems" (adding G gives a new Gödel sentence; Goodstein and Kirby–Paris); on how the things shown are built: Wikipedia, "View camera" (two standards joined by bellows on a rail, the film holder in the back) and "Weighing scale" (an equal-arm beam on a knife edge, pans, a pointer)',
  href: 'https://builds.openlogicproject.org/content/incompleteness/incompleteness-provability/incompleteness-provability.pdf',
  note: 'No text or figure of Gödel, Escher, Bach is reproduced. Every code and count on screen is our own computation. The diagonal lemma, both halves of the first theorem, the truth of G and essential incompleteness are proved on paper (the steps are on screen); our runs (20 formulas ψ, the 256 cases of the two halves, the ladder\'s 20 rungs) test our construction and prove nothing beyond those cases. The toy language with decimal numerals is our own model.',
});

export const CAST = Object.freeze([
  part('the diagonal lemma', 'photograph', 'light', 'photo',
    'the slate is the formula with a slot; the print is the number its code makes; the print in the slot is G, a sentence about its own code', 'a view camera facing a slate on an easel, the print carried into the slot by the camera\'s light',
    'gf20.photo', 'A photograph contains a picture of itself; G contains only a number, and T proves G equivalent to a claim about that number, never identical to it.'),
  part('the diagonal construction', 'camera', 'wood', 'lemma',
    'the camera turns the slate into its print as diag turns a code into the code of the formula with its own numeral put in', 'a wooden view camera on a three-legged stand, its bellows and brass lens',
    'gf20.lemma', 'A camera copies light; diag is a computation on numbers that Q can represent, and the lemma needs that representation, not optics.'),
  part('the two halves', 'balance', 'brass', 'balance',
    'the left pan is "T proves G", the right "T proves ¬G"; the weight G can rest on neither', 'a brass beam balance with two pans on chains beside a stone plinth',
    'gf20.balance', 'A balance shows weight; it cannot show that the right pan needs ω-consistency while the left needs only consistency.'),
  part('essential incompleteness', 'ladder', 'wood', 'ladder',
    'each rung is an added axiom; above the top rung there is always a gap, the new Gödel sentence', 'a wooden ladder on a stone wall, the systems written beside the rungs',
    'gf20.ladder', 'A ladder is climbed in time; the whole ω-ladder is one theory at once, and it still has its own gap.'),
  part('the hypotheses', 'table', 'wood', 'tables',
    'each table stands on four legs, one hypothesis each; with one leg gone a complete theory is possible', 'four wooden tables in a row, one leg of each lying on the floor',
    'gf20.tables', 'A table with three legs may still stand; a theory missing a hypothesis may still be incomplete, it just need not be.'),
]);
