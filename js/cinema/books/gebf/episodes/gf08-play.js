/**
 * Film gf08 of the GEB foundations (book gebf), "Predicate logic: languages, structures and truth": the screenplay (pure
 * data), its index, credit and cast. Plan: docs/rebuild/gebf-study/01-PALACE-PLAN.md section 4 (gf08) and coverage/s3.json;
 * the narration is in our own words from phase3/ch08.md. Every number and formula in a caption is computed (./gf08-values.js).
 *
 *   alphabet  terms, predicates, the two stamps; a term claims nothing                                   (ch08.A.1)  [alphabet]
 *   stick     TNT's signature; ∀a:∃b:(a+b)=SS0 set on the stick, 15 symbols, false at a = 3; 3, 24, 1179 terms (A.2, A.3) [alphabet]
 *   capture   pegs and threads: FV(∀x (x = y) ∧ x = 0) = {x, y}; renaming keeps every link          (ch08.B.1)  [capture]
 *   snatch    ∃y (y > x): naive [y/x] gives ∃y (y > y), true to false; rename first; free for       (B.2, B.3)  [capture]
 *   village   structures and Tarski's clauses: ∀x ∃y (x < y) fails at house 2; on ℕ the walk never ends (C.1, C.2) [village]
 *   counts    on two houses 7 and 9 of 16; cost nᵏ, 1000; the metalanguage and the T-schema            (C.2, C.3)  [village]
 *   corridor  ∃y∀x → ∀x∃y proved in six lines; ℕ with x < y: keys x + 1, a master key jams            (ch08.D.2)  [corridor]
 *   validity  ∀x P(x) → P(c) valid; P(c) → ∀x P(x) fails on {0, 1}, P = {0}, c = 0                   (ch08.D.1)  [corridor]
 *   duality   ¬∀x φ ≡ ∃x ¬φ from the clauses; prenex (∀x P(x)) → (∃y Q(y)) ≡ ∃x ∃y (P(x) → Q(y))     (ch08.D.3)  [corridor]
 *   hold      three houses, nine arrows: make ∀x ∃y R true and ∃y ∀x R false (174 of 512)                 (hold)      [hold]
 *   doors     the dive: what first-order logic can and cannot say
 *   coda      Figure and Ground; gf09; GEB's TNT station
 */
import { indexOf, part } from '../../../dive-kit.js';
import { phoned, cuts, fr } from './gf06-play.js';
import * as V from './gf08-values.js';

export { phoned, cuts, fr };
const at = (t, pos, look, span = 10) => ({ at: t, pos, look, span });
const keyed = (play) => ({ ...play, scenes: play.scenes.map((s) => ({ ...s, camera: s.camera.map((c) => (c.at >= s.dur - 0.01 ? { ...c, at: s.dur - 1.6 } : c)), shots: s.shots.map((sh, k) => ({ ...sh, key: `${s.id}#${k}` })) })) });
const first = { dur: 3.0, stagger: 0.6, lift: 0.8 };
const step = (t) => ({ at: t, dur: 1.0, stagger: 0.2 });
const wide = (d, look = [0.0, 0.0, 0], span = 11) => [at(0, [0.0, 0.7, 10.6], look, span), at(d, [0.3, 0.8, 10.2], [look[0] + 0.1, look[1], 0], span)];
const L = (xs) => xs.join(', ');

// phone framings (look, span): the part each caption names
export const PH = Object.freeze({
  case: fr([-2.6, 0.0, 0], 4.4), slate: fr([3.3, -0.3, 0], 4.0),
  stick: fr([-2.9, -0.9, 0], 4.0), counter: fr([-0.35, -1.25, 0], 3.2),
  cap: fr([-2.2, -0.6, 0], 4.8),
  snatch: fr([-2.3, -0.6, 0], 4.4), snSlate: fr([3.4, -0.3, 0], 4.0),
  hill: fr([-3.45, -0.9, 0], 3.9), road: fr([0.1, -1.2, 0], 4.4), clauses: fr([3.75, -0.3, 0], 3.9),
  pair: fr([-2.3, -0.85, 0], 5.0),
  locks: fr([-2.5, -0.55, 0], 5.1), order: fr([3.5, -0.3, 0], 4.2),
  val: fr([-2.3, -0.9, 0], 5.0),
  dual: fr([-2.6, -0.9, 0], 5.0), dualSlate: fr([3.6, -0.3, 0], 4.0),
  hold: fr([-0.6, -0.4, 0], 5.2),
  net: fr([-3.3, -0.85, 0], 4.2), door: fr([2.4, -0.3, 0], 4.0),
  coda: fr([-3.15, -1.0, 0], 4.0), next: fr([2.6, -0.3, 0], 3.6),
});

export const PLAY = Object.freeze(keyed({
  id: 'gf08',
  title: 'Predicate logic: languages, structures and truth',
  scenes: [
    {
      id: 'alphabet', dur: 22, title: 'A type case with two drawers',
      beats: [
        { at: 0.4, say: 'Propositional atoms are sealed boxes: p₀, p₁, p₂ never say "every number".' },
        { at: 4.4, say: 'Terms name things: variables, constants, functions applied to terms.', concept: 'term' },
        { at: 8.6, say: 'Predicates make claims about terms: P(t₁, …, tₙ), or t = u.', concept: 'predicate' },
        { at: 12.8, say: 'Two stamps sweep a whole domain: ∀x, for every x; ∃x, for some.', concept: 'quantifier' },
        { at: 17.0, say: 'A term claims nothing: x + S0 only points at a number.' },
      ],
      camera: phoned(wide(22), cuts([[0, PH.case], [17.7, PH.slate]])),
      shots: [{ at: 0.4, ...first }, step(4.4), step(8.6), step(12.8), step(17.0)],
    },
    {
      id: 'stick', dur: 22, title: 'Set on the composing stick',
      beats: [
        { at: 0.4, say: 'TNT\'s signature: 0, S, +, · and =. The drawers hold exactly these.', concept: 'signature' },
        { at: 4.4, say: `Set ${V.PARTNER} on the stick: ${V.PARTNER_SYMBOLS} symbols.` },
        { at: 8.6, say: 'A parser decides it is a formula. Truth is another matter.' },
        { at: 12.8, say: `It is false in ℕ: a = ${V.NO_PARTNER} has no partner adding to two.` },
        { at: 17.0, say: `Terms by depth: ${L(V.TERMS)}. The case has ${V.COMPARTMENTS} slots.` },
      ],
      camera: phoned(wide(22), cuts([[0, PH.slate], [5.1, PH.stick], [9.3, PH.slate], [17.7, PH.counter]])),
      shots: [{ at: 0.4, ...first }, step(4.4), step(8.6), step(12.8), step(17.0)],
    },
    {
      id: 'capture', dur: 22, title: 'Threads tied to pegs',
      beats: [
        { at: 0.4, say: 'A quantifier is a peg; each variable it binds hangs by a thread.', concept: 'free and bound variable' },
        { at: 4.4, say: 'The first x of this formula is tied to the peg ∀x.' },
        { at: 8.6, say: 'The y and the last x hang loose: they are free.' },
        { at: 12.8, say: `So FV = {${V.FV.join(', ')}}. Renaming the bound x to z changes nothing.` },
        { at: 17.0, say: 'A sentence has no loose ends: true or false in a structure by itself.' },
      ],
      camera: phoned(wide(22), cuts([[0, PH.cap], [13.5, PH.slate], [17.7, PH.cap]])),
      shots: [{ at: 0.4, ...first }, step(4.4), step(8.6), step(12.8)],
    },
    {
      id: 'snatch', dur: 25, title: 'A peg snatches a thread',
      beats: [
        { at: 0.4, say: 'Substitution φ[t/x] puts the term t at every free x.', concept: 'substitution and capture' },
        { at: 4.4, say: `${V.EXCEEDS} with x = 5 is ${V.EXCEEDS_AT5 ? 'true' : 'false'}: y = ${V.EXCEEDS_WITNESS} works.` },
        { at: 8.6, say: `Put y for x naively: ${V.NAIVE}. The peg snatches the thread.` },
        { at: 12.8, say: 'Now it says something exceeds itself: false for every value.' },
        { at: 17.0, say: `Rename the bound y first: ${V.SAFE} stays true.` },
        { at: 20.6, say: 'Safe only when t is free for x. The diagonal lemma (gf20) needs this.' },
      ],
      camera: phoned(wide(25), cuts([[0, PH.snatch], [13.5, PH.snSlate], [17.7, PH.snatch], [21.3, PH.snSlate]])),
      shots: [{ at: 0.4, ...first }, step(8.6), step(12.8), step(17.0), step(20.6)],
    },
    {
      id: 'village', dur: 25, title: 'A lantern carried through a village',
      model: 'our village: houses 0, 1, 2, then ℕ',
      beats: [
        { at: 0.4, say: 'A structure: a domain of houses, with every symbol read on it.', concept: 'structure' },
        { at: 4.4, say: 'Tarski\'s clauses define truth one connective, one quantifier at a time.', concept: 'Tarski\'s truth definition' },
        { at: 8.6, say: `From house 0 it finds ${L(V.WALK[0].windows)}; from house 1, ${L(V.WALK[1].windows)}.` },
        { at: 12.8, say: `House ${V.HILL_FAILS} finds no larger house: the sentence is false here.` },
        { at: 17.0, say: 'On ℕ it is true: y = x + 1. The walk never ends.' },
        { at: 20.8, say: 'There truth is proved, not walked: no finite walk settles it.' },
      ],
      camera: phoned(wide(25), cuts([[0, PH.hill], [5.1, PH.clauses], [9.3, PH.hill], [17.7, PH.road], [21.5, PH.clauses]])),
      shots: [{ at: 0.4, ...first }, step(4.4), step(8.6), step(12.8)],
    },
    {
      id: 'counts', dur: 21, title: 'Sixteen ways to point',
      model: 'our example: 0 → 0 and 0 → 1',
      beats: [
        { at: 0.4, say: `Two houses allow ${V.R2.some.total} relations R; each can be walked.` },
        { at: 4.4, say: `∃x ∀y R holds in ${V.R2.some.count} of them; ∀y ∃x R in ${V.R2.each.count}.` },
        { at: 8.6, say: `All ${V.R2.both.count} lie among the ${V.R2.each.count}: one x for every y serves each y.` },
        { at: 12.8, say: `k nested quantifiers over n houses: nᵏ visits, ${V.COST} for three over ten.` },
        { at: 17.0, say: 'The clauses are written in a metalanguage: "σ" is true iff σ.' },
      ],
      camera: phoned(wide(21), cuts([[0, PH.pair], [5.1, PH.slate]])),
      shots: [{ at: 0.4, ...first }, step(4.4), step(8.6), step(12.8), step(17.0)],
    },
    {
      id: 'corridor', dur: 25, title: 'Keys and locks in a corridor',
      model: 'ℕ with x < y: the first six locks',
      beats: [
        { at: 0.4, say: '∀x ∃y: every lock has a key. ∃y ∀x: one master key.', concept: 'quantifier order' },
        { at: 4.4, say: 'Theorem: a master key gives every lock a key.' },
        { at: 8.6, say: 'Proof: pick the master key b, then take any lock a.' },
        { at: 12.8, say: 'b opens a, so a has a key. And a was any lock. ∎' },
        { at: 17.0, say: 'Converse fails in ℕ, x < y: lock x takes key x + 1.' },
        { at: 21.0, say: `Master key ${V.MASTER} jams at lock ${V.JAMS_AT}: no number exceeds itself.` },
      ],
      camera: phoned(wide(25), cuts([[0, PH.locks], [5.1, PH.order], [17.7, PH.locks]])),
      shots: [{ at: 0.4, ...first }, step(4.4), step(8.6), step(17.0), step(21.0)],
    },
    {
      id: 'validity', dur: 21, title: 'True in every village',
      model: 'our counter-structure: two houses',
      beats: [
        { at: 0.4, say: 'Valid: true in every structure, under every assignment.', concept: 'validity' },
        { at: 4.4, say: '∀x P(x) → P(c) is valid: if all houses are P, so is c.' },
        { at: 8.6, say: `P(c) → ∀x P(x) is not: P = ${V.showSet(V.GEN_COUNTER.predicates.P)}, c names house ${V.GEN_COUNTER.constants.c}.` },
        { at: 12.8, say: `P(c) is ${V.GEN_PC ? 'true' : 'false'}, ∀x P(x) ${V.GEN_ALL ? 'true' : 'false'}: a counter-structure on two houses.` },
        { at: 17.0, say: 'Structures never run out, so validity needs proof, not a list.' },
      ],
      camera: phoned(wide(21), cuts([[0, PH.slate], [9.3, PH.val], [17.7, PH.slate]])),
      shots: [{ at: 0.4, ...first }, step(4.4), step(8.6), step(17.0)],
    },
    {
      id: 'duality', dur: 24, title: 'Not every, so some fails',
      model: 'our example: P lit on houses 0 and 1',
      beats: [
        { at: 0.4, say: 'Duality: not every house is P exactly when some house is not.' },
        { at: 4.4, say: 'From the clauses: "not every d" means "some d fails". ∎' },
        { at: 8.6, say: 'Prenex form: every quantifier pulled to the front.', concept: 'prenex form' },
        { at: 12.8, say: `${V.PRENEX_FROM} becomes ${V.PRENEX}.` },
        { at: 17.0, say: 'The ∀ turned into ∃: an antecedent hides a negation.' },
        { at: 20.6, say: 'Intuitionists refuse step two: a failing ∀ need not show a counterexample.' },
      ],
      camera: phoned(wide(24), cuts([[0, PH.dual], [5.1, PH.dualSlate]])),
      shots: [{ at: 0.4, ...first }, step(4.4), step(8.6), step(12.8)],
    },
    {
      id: 'hold', dur: 17, title: 'Draw a relation',
      beats: [
        { at: 0.4, say: 'Your turn. Our start: every house points at 0; nine arrows possible.' },
        { at: 4.4, say: 'Make ∀x ∃y R true and ∃y ∀x R false.' },
        { at: 8.6, say: `Of ${V.GOAL.total} relations, ${V.GOAL.forall} make the first true, ${V.GOAL.exists} the second.` },
        { at: 12.8, say: `${V.GOAL.goal} meet the goal: arrows everywhere, no master key.` },
      ],
      hold: { at: 13.6, id: 'relation' },
      camera: phoned(wide(17, [-0.6, -0.2, 0], 9), cuts([[0, PH.hold]])),
      shots: [{ at: 0.4, ...first }],
    },
    {
      id: 'doors', dur: 12, title: 'A net with a fixed mesh',
      beats: [
        { at: 0.4, say: 'First-order logic can spell "there are infinitely many primes".' },
        { at: 4.6, say: 'But no sentence says "there are only finitely many things".' },
        { at: 8.4, say: 'The dive casts a net with a fixed mesh.' },
      ],
      camera: phoned(wide(12), cuts([[0, PH.net], [5.3, PH.door]])),
      shots: [{ at: 0.4, ...first }, step(4.6), step(8.4)],
    },
    {
      id: 'coda', dur: 13, title: 'Figure and Ground',
      beats: [
        { at: 0.4, say: 'Figure: so a sentence is true or false all by itself?' },
        { at: 4.4, say: 'Ground: only in a structure. Change the village, change the verdict.' },
        { at: 8.6, say: 'Next: gf09, axioms and models. GEB: ep08, TNT.' },
      ],
      camera: phoned(wide(13), cuts([[0, PH.coda], [9.3, PH.next]])),
      shots: [{ at: 0.4, ...first }, step(8.6)],
    },
  ],
}));

export const INDEX = indexOf(PLAY);

export const CREDIT = Object.freeze({
  text: 'Standard mathematics in our own words: terms, formulas, free variables and capture-avoiding substitution, structures and Tarski\'s truth definition, validity, quantifier order, duality and prenex form; read before the design: the Stanford Encyclopedia of Philosophy, "Tarski\'s Truth Definitions" and "Classical Logic", and E. Pacuit\'s open lecture notes on first-order logic; on how a type case is built, Wikipedia, "Type case" (CC BY-SA 4.0)',
  href: 'https://plato.stanford.edu/entries/tarski-truth/',
  note: 'No text or figure of Gödel, Escher, Bach is reproduced. Every formula, free-variable set, verdict and count on screen is computed by js/core/gebf/fol.js and gf08-cinema.js; the villages, the relation on two houses and the hold\'s start are our examples, labelled on screen.',
});

export const CAST = Object.freeze([
  part('terms and formulas', 'type case', 'brass', 'alphabet',
    'the names drawer holds what terms are built from, the claims drawer the predicates and connectives, the two brass stamps are ∀ and ∃', 'a wooden type case of two drawers and two brass stamps on a cabinet',
    'gf08.alphabet', 'A type case is finite and its sorts are spent as they are set, while the language has endlessly many terms: 3, 24, 1179 by depth.'),
  part('binding', 'thread', 'thread', 'capture',
    'a peg is a quantifier, a thread ties it to each variable it binds, a loose end is a free variable', 'brass pegs on a dark board, threads running to the letters of a formula',
    'gf08.capture', 'Threads suggest a physical tie; binding is carried by names and scopes, so renaming a peg changes nothing at all.'),
  part('truth in a structure', 'lantern', 'fire', 'village',
    'the lantern visits each house for ∀ and looks for a lit window for ∃; the village is the structure, another village another structure', 'an oil lantern carried past three stone houses and down an endless road',
    'gf08.village', 'An endless village cannot be walked; on ℕ the walk for ∀ never ends, and truth there is settled by proof.'),
  part('quantifier order', 'lock', 'iron', 'corridor',
    'the locks are values of x, keys values of y; ∀x ∃y gives each lock some key, ∃y ∀x needs one master key for all', 'iron padlocks on posts down a corridor, brass keys beside them',
    'gf08.corridor', 'Opening is one particular relation, while the theorem holds for every relation R whatever, even ones nothing like locks.'),
  part('a witness chosen after the lock', 'key', 'brass', 'corridor',
    'the key beside lock x is the least y with x < y, chosen after the lock is seen; the master key is chosen before any lock', 'a brass key hanging beside each lock, and a master key tried along the row',
    'gf08.key', 'A real key opens the lock it was cut for; here a key is only a number, and any larger number would serve as well.'),
  part('a witness', 'window', 'glass', 'validity',
    'a lit window marks a house where the claim holds: P holds at house 0, the window of house 1 is dark', 'glass windows lit amber or dark in two stone houses',
    'gf08.window', 'A window lights for anyone who looks; truth at a house needs the formula and the assignment, not an onlooker.'),
]);
