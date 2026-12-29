/**
 * Film gf21 of the GEB foundations (book gebf), "The second incompleteness theorem, Löb, and provability logic": the screenplay
 * (pure data), its index, credit and cast, and the staging that takes turns. Plan: docs/rebuild/gebf-study/01-PALACE-PLAN.md
 * section 4 (gf21) and coverage/s5.json; the narration is in our own words from phase3/ch21.md. Every count in a caption is
 * computed (./gf21-values.js).
 *
 *   con          Con(T) := ¬Prov(⌜0=1⌝); one false sentence suffices; Π1; true if T is consistent; □A for Prov(⌜A⌝)     (ch21.A.1) [box]
 *   box          D1-D3 exactly; PA meets them, Q in general only D1; the break                                         (A.2)
 *   kinds        the second theorem depends on how Prov is written: Rosser's Prov; Feferman 1960 (stated)               (A.3)
 *   second       the theorem and its hypotheses; steps 1-3 of the derivation                                            (B.1) [wax seal]
 *   contra       steps 4-6; T ⊢ Con(T) → G; so T ⊬ Con(T); the crack; GL: ¬□⊥ → ¬□¬□⊥ on 242 frames                (B.1, B.2)
 *   after        T + ¬Con(T): consistent, ω-inconsistent; refuting Con needs more; trust moves; relative consistency    (B.2, B.3)
 *   bridge       Löb's theorem: premise T ⊢ □A → A; A = ⊥ gives the second theorem; formalised, GL's axiom             (C.1) [rope bridge]
 *   lobproof     the proof in seven of fourteen checked lines; without the premise the checker stops                    (C.2) [rope]
 *   henkin       Henkin 1952 and Löb 1955; fixed points ⊤ and ¬□⊥ on 242 frames                                         (C.3) [seal]
 *   frames-door  GL and Kripke frames: the terraces (dive 1)                                                             (bridge)
 *   tower-door   Hilbert's programme and Gentzen: the tower (dive 2)                                                     (bridge)
 *   return       Figure and Ground; episode 22; GEB's episodes 13, 16 and 4                                               (bridge)
 *
 * Staging (taking turns, as gf17-gf20): each caption shows the thing it speaks of, close, with the slate gone (o), or the whole set
 * with the slate while a slate line is spoken (w). Scene openings settle in 1.4 s with a stagger of 0.3.
 */
import { indexOf, part } from '../../../dive-kit.js';
import { fr, keyed, stage, T6, beats, SLATEP } from './gf18-play.js';
import * as V from './gf21-values.js';

export { fr, keyed, stage, T6, beats, SLATEP };
export const T5 = Object.freeze(T6.slice(0, 5));
export const T7 = Object.freeze([...T6, 24.4]);
export const PAT = Object.freeze({
  con: 'owwwo', box: 'owwwwo', kinds: 'owwwo', second: 'owwwwo', contra: 'wwwwoo', after: 'oooooo', bridge: 'owwwwo',
  lobproof: 'owwwwww', henkin: 'oooooo', 'frames-door': 'oo', 'tower-door': 'oo', return: 'ooo',
});
const BOXP = fr([-2.7, -0.6, 0], 4.6); const TWOP = fr([-2.7, -0.6, 0], 4.8); const BRP = fr([-2.1, -0.1, 0], 6.3);
const BOXT = [-2.7, -0.65, 0]; const PLQ = (x) => fr([x, 0.25, 0], 3.8); const BRT = [-2.0, -0.15, 0];
export const THING = Object.freeze({
  con: [BOXT, 6.6, [BOXP, BOXP, BOXP, BOXP, PLQ(-4.25)]],
  box: [BOXT, 6.6, BOXP],
  kinds: [BOXT, 6.8, [TWOP, TWOP, TWOP, TWOP, fr([-3.5, 0.1, 0], 4.6)]],
  second: [BOXT, 6.6, BOXP],
  contra: [[-2.5, -0.45, 0], 7.4, [BOXP, BOXP, BOXP, BOXP, BOXP, fr([-3.6, 0.4, 0], 4.6)]],
  after: [BOXT, 6.8, fr([-3.3, 0.05, 0], 4.8)],
  bridge: [BRT, 7.2, BRP],
  lobproof: [BRT, 7.2, BRP],
  henkin: [BRT, 7.2, BRP],
  'frames-door': [[-3.0, -0.45, 0], 6.6, fr([-3.0, -0.4, 0], 4.8)],
  'tower-door': [[-3.2, -0.1, 0], 6.8, fr([-3.2, -0.1, 0], 4.6)],
  return: [BOXT, 6.6, BOXP],
});
/** What a phone shows at each caption: t the thing the caption speaks of, f the slate (a line that is pure formula, only on w). */
export const MARK = Object.freeze({
  con: 'tffft', box: 'tfffft', kinds: 'tffft', second: 'tfffft', contra: 'fffftt', after: 'tttttt', bridge: 'tfffft',
  lobproof: 'tffffff', henkin: 'tttttt', 'frames-door': 'tt', 'tower-door': 'tt', return: 'ttt',
});
const scene = (o) => stage(o, PAT[o.id], THING[o.id], MARK[o.id]);

export const PLAY = Object.freeze(keyed({
  id: 'gf21',
  title: 'The second incompleteness theorem, Löb, and provability logic',
  scenes: [
    scene({
      id: 'con', dur: 20, title: 'Consistency as a sentence',
      beats: beats(T5, [
        { say: 'Con(T) is ¬Prov(⌜0=1⌝): no number codes a T-proof of 0=1.', concept: 'Con(T)' },
        'Why 0=1? An inconsistent T proves every sentence, 0=1 among them.',
        'Con(T) is Π1: for every x, x codes no proof of 0=1.',
        'If T is consistent, each instance is true and checkable, so Con(T) is true.',
        'Write □A for Prov(⌜A⌝) and ⊥ for 0=1: Con(T) is ¬□⊥.',
      ]),
    }),
    scene({
      id: 'box', dur: 24, title: 'Three rules on the lid',
      beats: beats(T6, [
        { say: 'Three rules for □: the Hilbert–Bernays–Löb derivability conditions.', concept: 'derivability conditions D1-D3' },
        'D1: if T ⊢ A, then T ⊢ □A: proofs are checkable facts.',
        'D2: T ⊢ □(A→B) → (□A→□B): modus ponens, proved inside T.',
        'D3: T ⊢ □A → □□A, Σ1-completeness proved inside T.',
        'PA meets all three; Q meets D1, but lacks D2 and D3 in general.',
        'A box holds things; □ is a formula about codes.',
      ]),
    }),
    scene({
      id: 'kinds', dur: 20, title: 'How Prov is written matters',
      beats: beats(T5, [
        'The second theorem depends on how Prov is written, not only what it lists.',
        'Rosser\'s Prov: a proof of A with no smaller proof of ¬A.',
        'For a consistent T it lists the same theorems, yet T proves its Rosser-consistency.',
        'Stated: for such a T, Rosser\'s Prov cannot meet all of D1–D3.',
        'Feferman 1960: with an unusual axiom formula, PA proves a nonstandard "Con".',
      ]),
    }),
    scene({
      id: 'second', dur: 24, title: 'Consistency cannot be sealed inside',
      beats: beats(T6, [
        { say: 'Second theorem: if T is consistent, then T ⊬ Con(T).', concept: 'second incompleteness theorem' },
        'Here T is axiomatized, contains Q, meets D1–D3 (PA does), with the standard Con.',
        'Step 1: the diagonal lemma gives T ⊢ G → ¬□G.',
        'Step 2: D1, then D2, give T ⊢ □G → □¬□G.',
        'Step 3: D3 gives T ⊢ □G → □□G.',
        `Our checker passes all ${V.SECOND_LINES} lines; without the D3 line it stops.`,
      ]),
    }),
    scene({
      id: 'contra', dur: 24, title: 'The seal would crack the box',
      beats: beats(T6, [
        'Step 4: □¬□G and □□G clash under the box: T ⊢ □G → □⊥.',
        'Step 5: contrapose: T ⊢ ¬□⊥ → ¬□G.',
        'Step 6: with the lemma\'s other half, T ⊢ Con(T) → G.',
        'So T ⊢ Con(T) gives T ⊢ G: impossible if T is consistent. ∎',
        'The crack is a contradiction in a proof, not a physical break.',
        `Logic of □: ¬□⊥→¬□¬□⊥ holds on all ${V.SECOND_GL.valid} frames of ≤4 points.`,
      ]),
    }),
    scene({
      id: 'after', dur: 24, title: 'A theory that doubts itself',
      beats: beats(T6, [
        'If T is consistent, so is T + ¬Con(T): else T would prove Con(T).',
        'It proves ∃x Prf(x, ⌜0=1⌝), yet refutes each Prf(n̄, ⌜0=1⌝): ω-inconsistent.',
        'PA + ¬Con(PA) refutes PA\'s consistency; T ⊬ ¬Con(T) needs more, say Σ1-soundness.',
        'Inside T, a proof of Con(T) is worthless: inconsistent theories prove it too.',
        'ZF proves Con(PA); trust moves to ZF, which, if consistent, cannot prove Con(ZF).',
        'Geometry too: hyperbolic geometry is consistent if Euclid\'s is. Relative, not absolute.',
      ]),
    }),
    scene({
      id: 'bridge', dur: 24, title: 'A bridge trusted only once crossed',
      beats: beats(T6, [
        { say: 'Löb 1955: if T ⊢ □A → A, then T ⊢ A.', concept: 'Löb\'s theorem' },
        'T meets D1–D3; the premise is a proof of □A→A in T.',
        'A sound T makes □A→A true, but proves it only for provable A.',
        'A = ⊥: T ⊢ ¬□⊥ gives T ⊢ ⊥. The second theorem again.',
        'Formalised in T: □(□A→A) → □A, the axiom of the logic of □.',
        'The bridge is a picture of a proof, not of physical support.',
      ]),
    }),
    scene({
      id: 'lobproof', dur: 28, title: 'Löb\'s proof, tied like a rope',
      beats: beats(T7, [
        'Diagonal lemma, ψ(x) := Prov(x) → A: T ⊢ L ↔ (□L → A).',
        'D1, then D2, on one half: T ⊢ □L → □(□L → A).',
        'D2 again: T ⊢ □L → (□□L → □A).',
        'D3 supplies □□L: T ⊢ □L → □A. No premise used yet.',
        'The premise □A → A drops the box: T ⊢ □L → A.',
        'So T ⊢ L by the lemma, and T ⊢ □L by D1.',
        `So T ⊢ A. ∎ Without the premise our checker stops at line ${V.NO_HYP_AT - 1}.`,
      ]),
    }),
    scene({
      id: 'henkin', dur: 24, title: 'The sentence that says "I am provable"',
      beats: beats(T6, [
        { say: 'Henkin 1952 asked: with T ⊢ H ↔ □H, is H provable?', concept: 'Henkin\'s sentence' },
        '□H → H is half of that equivalence, so Löb gives T ⊢ H.',
        '"This sentence is true" has no forced value; provability forces one.',
        { say: `Fixed points: p↔□p has one solution, ⊤, on all ${V.HENKIN_FIX.unique} frames of ≤4 points.`, concept: 'fixed points' },
        `p ↔ ¬□p: one, ¬□⊥, on all ${V.GODEL_FIX.matches}. Indeed T ⊢ G ↔ Con(T).`,
        'A seal is a picture; a proof of H is a number.',
      ]),
    }),
    scene({
      id: 'frames-door', dur: 10, title: 'Terraces of provability',
      beats: beats([0.4, 5.2], [
        { say: 'Provability logic GL: by Solovay 1976, exactly the laws of □ that PA proves.', concept: 'provability logic GL' },
        { say: 'Its Kripke frames: terraces and one-way stairs. The first dive.', concept: 'Kripke frames' },
      ]),
    }),
    scene({
      id: 'tower-door', dur: 10, title: 'A tower on a deeper foundation',
      beats: beats([0.4, 5.2], [
        { say: 'Hilbert\'s programme: prove consistency by finitary means. The second theorem blocks it.', concept: 'Hilbert\'s programme' },
        { say: 'Gentzen 1936: PA is consistent, by induction up to ε0. The second dive.', concept: 'Gentzen and ε0' },
      ]),
    }),
    scene({
      id: 'return', dur: 14, title: 'Figure and Ground',
      beats: beats([0.4, 5.0, 9.6], [
        'Figure: can a system vouch for itself? Ground: only from a deeper foundation.',
        'Figure: must a brain\'s model of itself leave a gap? Ground: an open question.',
        'Next: episode 22. In GEB: episodes 13, 16 and 4.',
      ]),
    }),
  ],
}));

export const INDEX = indexOf(PLAY);

export const CREDIT = Object.freeze({
  text: 'Standard mathematics in our own words: consistency as a sentence, the Hilbert–Bernays–Löb derivability conditions, the second incompleteness theorem, Löb\'s theorem and Henkin\'s sentence, and the logic of provability GL; read before the design: the Open Logic Project, "Incompleteness and Provability" (sections inp.6 to inp.8: the derivability conditions P1–P3 for PA, Con as ¬Prov(⌜0 = 1⌝), the second theorem\'s derivation line by line, its dependence on the representation of Prov, and Löb\'s theorem with its twelve lines; open textbook, CC BY); the Stanford Encyclopedia of Philosophy, "Gödel\'s Incompleteness Theorems" (sections 3 and 4.3: the second theorem is intensional, Rosser\'s predicate unsuitable, Feferman 1960, Löb\'s conditions, Henkin 1952 and Löb 1955) and "Provability Logic" (GL, Solovay 1976, de Jongh and Sambin 1975); Wikipedia, "Löb\'s theorem" (the modal proof; the second theorem as A = ⊥), "Hilbert–Bernays provability conditions" (the numbering D1–D3 used here; the Stanford entry calls them D1, D3, D2) and "Gödel\'s incompleteness theorems" (PA proves the consistency of its largest consistent subset: a nonstandard Con); on how the things shown are built: Wikipedia, "Simple suspension bridge" (a deck laid on two main cables anchored at each end, hand ropes beside them, a shallow sag) and "Casket (decorative box)" and "Strongbox" (a box with a hinged lid, strong boxes banded with metal)',
  href: 'https://builds.openlogicproject.org/content/incompleteness/incompleteness-provability/incompleteness-provability.pdf',
  note: 'No text or figure of Gödel, Escher, Bach is reproduced. Every count on screen is our own computation. The second theorem and Löb\'s theorem are proved on paper (the steps are on screen); our rule checker tests that each written line follows from earlier lines by D1, D2, D3 or propositional logic, and our frame runs (all 242 strict orders on up to four points, 3670 models) test the logic of □ on a finite domain; neither proves anything beyond the lines and frames checked. Feferman\'s and Solovay\'s results, Rosser provability and the consistency of T + ¬Con(T) are stated, not proved here.',
});

export const CAST = Object.freeze([
  part('the derivability conditions', 'lid', 'brass', 'box',
    'the box is □; a slip put in is a sentence proved; the lid\'s three rules are D1, D2 and D3', 'a brass strongbox on a stone table, its lid hinged at the back, slips standing in it',
    'gf21.box', 'A box holds things; □A is a formula about the code of A, and D2 and D3 hold only because T can prove facts about codes.'),
  part('the second theorem', 'wax seal', 'wax', 'contra',
    'the red seal on the slip "Con(T)" is the consistency statement; putting it in the box would crack the box', 'a slip with a red wax seal held over the brass box, a crack running down its front',
    'gf21.second', 'The crack is a contradiction derived in a proof, not a physical break; the box could be any consistent theory meeting D1–D3.'),
  part('Löb\'s theorem', 'rope bridge', 'thread', 'bridge',
    'the bridge is the sentence A; the sign "if crossed, it holds" is □A → A; the bridge is trusted only once it has been crossed', 'a rope bridge between two stone cliffs, planks on its main ropes, a wooden sign at the near end',
    'gf21.bridge', 'A real bridge holds or not whatever a sign says; here the sign\'s claim, proved in T, is what forces A to be proved.'),
  part('Löb\'s proof', 'rope', 'thread', 'lobproof',
    'the hand rope is tied back to its own post as L refers to its own provability', 'the hand ropes of the bridge, the slate of the proof beside it',
    'gf21.lob', 'A rope tied to itself holds nothing; L is a sentence about its own code, and the proof needs D1, D2 and D3 to use it.'),
  part('Henkin\'s sentence', 'seal', 'wax', 'henkin',
    'the seal stamped on the slip "I am provable" is □H; Löb shows the slip is really sealed', 'a slip with a red seal pinned to the bridge\'s sign',
    'gf21.henkin', 'A seal is stamped by someone; nothing stamps H: T proves it because the derivability conditions leave it no other value.'),
]);
