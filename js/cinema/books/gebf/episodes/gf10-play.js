/**
 * Film gf10 of the GEB foundations (book gebf), "First-order proof: completeness, compactness and strange models": the
 * screenplay (pure data), its index, credit and cast. Plan: docs/rebuild/gebf-study/01-PALACE-PLAN.md section 4 (gf10) and
 * coverage/s3.json; the narration is in our own words from phase3/ch10.md. Every number in a caption is computed (./gf10-values.js).
 *
 *   mould         the quantifier rules: specification, generalization and its guard, ∃-rules, equality     (ch10.A.1)  [mould]
 *   derive        ∀x (P(x) ∧ Q(x)) ⊢ ∀x P(x): a premise and three steps, checked                           (A.1)       [mould]
 *   crack         the faulty derivation of S0 = 0, line 3 flagged; the deduction theorem's condition      (A.2, A.3)  [mould]
 *   soundness     soundness by induction on derivations; checked on every small model of the premise     (B.1)       [paper-house]
 *   completeness  Gödel 1929, both forms and why they are equivalent                                      (B.2)       [paper-house]
 *   paper-house   Henkin on Γ = {∃x P(x), ¬P(a)}: {a} fails, witness c, decisions, term model {a, c}     (B.2)       [paper-house]
 *   true-where    provable = true in every model, not in ℕ; complete logic, incomplete theory           (B.3)       [paper-house]
 *   compact       compactness in four steps from completeness; the rope and its three nails              (C.1)       [compact]
 *   finite        finiteness is not first-order (λ₃: 3, λ₁₀: 45); de Bruijn–Erdős and Robinson stated    (C.2, C.3)  [compact]
 *   ruler         the signs c > n, any handful met at 1 + the largest n; a number past every numeral     (hold setup) [ruler]
 *   hold          choose a handful, slide the bead past it                                                (hold)      [hold]
 *   doors         Löwenheim–Skolem, Skolem's paradox, semi-decidability: the two dives
 *   coda          Figure and Ground; gf11; GEB's TNT and geometry stations
 */
import { indexOf, part } from '../../../dive-kit.js';
import { phoned, cuts, fr } from './gf06-play.js';
import * as V from './gf10-values.js';

export { phoned, cuts, fr };
const at = (t, pos, look, span = 10) => ({ at: t, pos, look, span });
const keyed = (play) => ({ ...play, scenes: play.scenes.map((s) => ({ ...s, camera: s.camera.map((c) => (c.at >= s.dur - 0.01 ? { ...c, at: s.dur - 1.6 } : c)), shots: s.shots.map((sh, k) => ({ ...sh, key: `${s.id}#${k}` })) })) });
const first = { dur: 3.0, stagger: 0.6, lift: 0.8 };
const step = (t) => ({ at: t, dur: 1.0, stagger: 0.2 });
const wide = (d, look = [0.0, 0.0, 0], span = 11) => [at(0, [0.0, 0.7, 10.6], look, span), at(d, [0.3, 0.8, 10.2], [look[0] + 0.1, look[1], 0], span)];
const join = (xs) => xs.join(', ');

// phone framings (look, span): the part each caption names
export const PH = Object.freeze({
  bench: fr([-2.6, -0.95, 0], 4.6), slate: fr([3.3, -0.3, 0], 4.4), lamps: fr([-2.4, -1.0, 0], 5.6), board: fr([-2.6, -0.5, 0], 5.0),
  bricks: fr([-1.9, -1.1, 0], 4.8), houses: fr([-2.4, -1.0, 0], 5.4), wall: fr([-2.5, -0.5, 0], 5.0), net: fr([-2.5, -0.8, 0], 5.2),
  ruler: fr([-2.4, -0.9, 0], 5.6), hold: fr([-1.8, -0.6, 0], 5.6), stamp: fr([-3.4, -0.9, 0], 4.6), door: fr([2.6, -0.3, 0], 4.2), coda: fr([-2.6, -0.8, 0], 4.6), next: fr([2.7, -0.3, 0], 4.0),
});

export const PLAY = Object.freeze(keyed({
  id: 'gf10',
  title: 'First-order proof: completeness, compactness and strange models',
  scenes: [
    {
      id: 'mould', dur: 20, title: 'A mould and its casts',
      beats: [
        { at: 0.4, say: 'Proofs with quantifiers keep every rule of propositional logic and add a few.' },
        { at: 4.4, say: 'Specification: from ∀x φ take any instance φ[t/x], if t is free for x.', concept: 'specification' },
        { at: 8.4, say: 'Generalization: from φ conclude ∀x φ, if no open assumption has x free.', concept: 'generalization and its restriction' },
        { at: 12.4, say: '∃-introduction: from φ[t/x] conclude ∃x φ. Its partner needs a fresh name.' },
        { at: 16.4, say: 'Equality: x = x, and equals may replace equals.' },
      ],
      camera: phoned(wide(20), cuts([[0, PH.bench], [9.1, PH.slate]])),
      shots: [{ at: 0.4, ...first }, step(4.4), step(8.4), step(12.4)],
    },
    {
      id: 'derive', dur: 18, title: 'A premise and three steps',
      beats: [
        { at: 0.4, say: 'Worked proof: from ∀x (P(x) ∧ Q(x)) derive ∀x P(x).' },
        { at: 4.4, say: 'Line 2 casts the instance at x; line 3 keeps its first half.' },
        { at: 8.4, say: 'Line 4 generalizes: x is free in no premise, so this is legal.' },
        { at: 12.4, say: `The checker reads all ${V.DERIVE_LINES} lines: ${V.DERIVE_FAULTS.length ? `${V.DERIVE_FAULTS.length} faults` : 'no fault'}.` },
      ],
      camera: phoned(wide(18), cuts([[0, PH.slate], [9.1, PH.bench]])),
      shots: [{ at: 0.4, ...first }, step(4.4), step(8.4), step(12.4)],
    },
    {
      id: 'crack', dur: 22, title: 'The marked blank',
      beats: [
        { at: 0.4, say: 'Inside a fantasy that assumes a = 0, the letter a names one number.' },
        { at: 4.4, say: 'Generalizing a there gives ∀a: a = 0, every number zero.' },
        { at: 8.4, say: `Every later line is legal, and the last says ${V.FAULTY.last}: false.` },
        { at: 12.6, say: `The checker flags line ${V.FAULTY.line} alone: a is free in the fantasy's premise.` },
        { at: 17.0, say: 'So the deduction theorem holds when no step generalizes a variable free in A.' },
      ],
      camera: phoned(wide(22), cuts([[0, PH.bench], [5.1, PH.slate], [13.3, PH.bench], [17.7, PH.slate]])),
      shots: [{ at: 0.4, ...first }, step(4.4), step(8.4), step(12.6), step(17.0)],
    },
    {
      id: 'soundness', dur: 20, title: 'Every rule keeps truth',
      beats: [
        { at: 0.4, say: 'Soundness: if Γ ⊢ φ, then φ is true in every model of Γ.', concept: 'soundness' },
        { at: 4.4, say: 'Proof by induction on the derivation: each rule is checked once, locally.' },
        { at: 8.4, say: 'Generalization: x is free in no assumption, so every value of x works.' },
        { at: 12.4, say: `Our check: each line holds in every model of Γ up to size ${V.SOUND_N}.` },
        { at: 16.4, say: 'So a model proves consistency; it never shows that something is provable.' },
      ],
      model: 'our check on small models',
      camera: phoned(wide(20), cuts([[0, PH.slate], [9.1, PH.lamps], [13.1, PH.slate]])),
      shots: [{ at: 0.4, ...first }, step(4.4), step(8.4), step(12.4), step(16.4)],
    },
    {
      id: 'completeness', dur: 18, title: 'The converse',
      beats: [
        { at: 0.4, say: 'Gödel, 1929: φ true in every model of Γ gives Γ ⊢ φ.', concept: 'Gödel\'s completeness theorem' },
        { at: 4.4, say: 'Equivalently: every consistent set of sentences has a model.' },
        { at: 8.4, say: 'For if Γ ⊬ φ, Γ with ¬φ is consistent; its model refutes φ.' },
        { at: 12.4, say: 'Henkin, 1949: build that model out of the sentences\' own words.' },
      ],
      camera: phoned(wide(18), cuts([[0, PH.slate], [13.1, PH.board]])),
      shots: [{ at: 0.4, ...first }, step(4.4), step(8.4), step(12.4)],
    },
    {
      id: 'paper-house', dur: 24, title: 'A house built from its blueprint',
      model: 'our blueprint: ∃x P(x) and ¬P(a)',
      beats: [
        { at: 0.4, say: 'Our blueprint: ∃x P(x) and ¬P(a). Its only name is a.' },
        { at: 4.4, say: `A house of named bricks alone, {${V.NAIVE.domain.join(', ')}}, makes ∃x P(x) ${V.NAIVE_EXISTS ? 'true' : 'false'}.` },
        { at: 8.4, say: `Henkin's witness: a new brick ${V.WITNESS.constant}, with the axiom ∃x P(x) → P(${V.WITNESS.constant}).`, concept: 'Henkin witnesses' },
        { at: 12.4, say: `Lindenbaum decides every sentence, one by one: ${join(V.DECIDED.slice(0, 2))}, ...` },
        { at: 16.4, say: `The term model: bricks ${V.TM.domain.join(' and ')}; P lit on ${V.LIT.join(', ')} alone.`, concept: 'term model' },
        { at: 20.4, say: `Truth lemma: all ${V.DELTA_SIZE} decided sentences hold in it.` },
      ],
      camera: phoned(wide(24), cuts([[0, PH.slate], [5.1, PH.bricks], [13.1, PH.slate], [17.1, PH.bricks], [21.1, PH.slate]])),
      shots: [{ at: 0.4, ...first }, step(4.4), step(8.4), step(12.4), step(16.4), step(20.4)],
    },
    {
      id: 'true-where', dur: 16, title: 'True in every model, not in one',
      model: 'our three houses: three models',
      beats: [
        { at: 0.4, say: 'Provable from Γ means true in every model of Γ.' },
        { at: 4.4, say: 'Not true in ℕ alone: a sentence may hold in ℕ and fail elsewhere.' },
        { at: 8.4, say: 'So a complete logic can carry an incomplete theory, like PA.' },
        { at: 12.0, say: 'Gödel\'s sentence: true in ℕ, false in a strange model of PA (gf20).' },
      ],
      camera: phoned(wide(16), cuts([[0, PH.houses]])),
      shots: [{ at: 0.4, ...first }, step(4.4), step(12.0)],
    },
    {
      id: 'compact', dur: 22, title: 'A rope on a few nails',
      model: 'our wall: nine sentences',
      beats: [
        { at: 0.4, say: 'Compactness: Γ has a model exactly when every finite part of Γ has one.', concept: 'compactness' },
        { at: 4.4, say: 'Suppose Γ has no model. By completeness, Γ derives a contradiction.' },
        { at: 8.4, say: 'A derivation is finite, so it uses finitely many sentences of Γ.' },
        { at: 12.4, say: 'Those few derive it already; by soundness they have no model. ∎' },
        { at: 16.6, say: `On our wall the rope holds ${V.ROPE.length} of ${V.WALL.length} nails: those ${V.ROPE.length} clash alone.` },
      ],
      camera: phoned(wide(22), cuts([[0, PH.slate], [13.1, PH.wall]])),
      shots: [{ at: 0.4, ...first }, step(4.4), step(8.4), step(12.4), step(16.6)],
    },
    {
      id: 'finite', dur: 24, title: 'A net for every finite size',
      beats: [
        { at: 0.4, say: `λₙ says "at least n things" with n(n−1)/2 inequalities: λ₃ has ${V.LAMBDA3}.` },
        { at: 4.4, say: `λ₁₀ has ${V.LAMBDA10}. Each λₙ is finite; the trouble is the whole list.` },
        { at: 8.4, say: 'Suppose Γ held in exactly the finite structures. Add every λₙ.' },
        { at: 12.4, say: 'Each finite part holds in a big enough finite structure; compactness gives a model.' },
        { at: 16.4, say: 'It makes every λₙ true, so it is infinite, yet Γ holds there. ∎' },
        { at: 20.4, say: 'Uses: colouring infinite maps (de Bruijn–Erdős, 1951); Robinson\'s infinitesimals.' },
      ],
      camera: phoned(wide(24), cuts([[0, PH.net], [9.1, PH.slate], [17.1, PH.net], [21.1, PH.slate]])),
      shots: [{ at: 0.4, ...first }, step(4.4), step(8.4), step(12.4), step(16.4), step(20.4)],
    },
    {
      id: 'ruler', dur: 16, title: 'A bead past every mark',
      beats: [
        { at: 0.4, say: 'Add a constant c, and a sign c > n for every number n.', concept: 'nonstandard model' },
        { at: 4.4, say: `Any finite handful is met in ℕ: for ${join(V.HANDFUL)}, c = ${V.BEAD}.` },
        { at: 8.4, say: 'So by compactness all the signs hold together: c lies past every numeral.' },
        { at: 12.4, say: 'With all the truths of arithmetic added: a supernatural number.' },
      ],
      camera: phoned(wide(16), cuts([[0, PH.ruler]])),
      shots: [{ at: 0.4, ...first }, step(4.4), step(8.4)],
    },
    {
      id: 'hold', dur: 14, title: 'Satisfy any handful',
      beats: [
        { at: 0.4, say: 'Your turn: choose a handful of signs, then slide the bead past them.' },
        { at: 4.4, say: `${V.C.HOLD_MIN_SIGNS} signs or more, and the bead must clear every one.` },
        { at: 8.6, say: 'Every handful can be met; compactness needs nothing more.' },
      ],
      hold: { at: 9.4, id: 'handful' },
      camera: phoned(wide(14, [-1.2, -0.3, 0], 10), cuts([[0, PH.hold]])),
      shots: [{ at: 0.4, ...first }],
    },
    {
      id: 'doors', dur: 16, title: 'Countable models and a mill',
      beats: [
        { at: 0.4, say: 'Löwenheim–Skolem: a consistent theory in a countable language has a countable model.', concept: 'Löwenheim-Skolem' },
        { at: 4.4, say: 'Skolem\'s paradox: so does set theory, if consistent. Uncountable is relative.', concept: 'Skolem\'s paradox' },
        { at: 8.4, say: 'Valid sentences can be listed but not decided: a mill that never says no.', concept: 'semi-decidability' },
        { at: 12.4, say: 'Two dives: countable models of everything, and the mill.' },
      ],
      camera: phoned(wide(16), cuts([[0, PH.stamp], [5.1, PH.door]])),
      shots: [{ at: 0.4, ...first }, step(4.4), step(8.4)],
    },
    {
      id: 'coda', dur: 11, title: 'Figure and Ground',
      beats: [
        { at: 0.4, say: 'Figure: so proofs reach every truth? Ground: only the truths of every model.' },
        { at: 5.6, say: 'Next: gf11, Peano arithmetic. GEB: ep08 TNT, ep04 geometry.' },
      ],
      camera: phoned(wide(11), cuts([[0, PH.coda], [6.3, PH.next]])),
      shots: [{ at: 0.4, ...first }, step(5.6)],
    },
  ],
}));

export const INDEX = indexOf(PLAY);

export const CREDIT = Object.freeze({
  text: 'Standard mathematics in our own words: the quantifier rules and their restriction, soundness, Gödel\'s completeness theorem by Henkin\'s construction, compactness and its uses, nonstandard numbers, Löwenheim–Skolem; read before the design: the Stanford Encyclopedia of Philosophy, "Classical Logic", and C. C. Leary and L. Kristiansen, "A Friendly Introduction to Mathematical Logic", chapter 3 (open on LibreTexts); on Wikipedia, "Compactness theorem" and "De Bruijn–Erdős theorem (graph theory)"; on how a mould is built, Wikipedia, "Lost-wax casting" (CC BY-SA 4.0)',
  href: 'https://plato.stanford.edu/entries/logic-classical/',
  note: 'No text or figure of Gödel, Escher, Bach is reproduced. Every count, verdict and decided sentence on screen is computed by js/core/gebf/henkin.js, gf10-cinema.js and fol.js and js/core/geb/tnt-derive.js; the blueprint, the wall of nine sentences, the handful 3, 17, 100 and the hold\'s start are our examples, labelled on screen; de Bruijn–Erdős, Robinson\'s infinitesimals and Gödel\'s sentence are stated with their sources, not proved here.',
});

export const CAST = Object.freeze([
  part('generalization', 'mould', 'wax', 'mould',
    'the wax mould is ∀x φ; each cast taken from it is an instance; a mould made from a cast is generalization', 'a two-piece wax mould with key pins and a pouring cup on a stone bench, wax casts beside it',
    'gf10.mould', 'A cast can look perfect and still be marked: the guard is about the proof\'s open assumptions, not about anything in the wax.'),
  part('the Henkin model', 'brick', 'stone', 'paper-house',
    'each brick is a name of the blueprint (a closed term); the witness brick c is added for ∃x P(x); P is lit on c', 'stone bricks a and c, c in gold, standing before an upright blueprint board',
    'gf10.paper-house', 'Bricks are stones; the model\'s elements are names glued together where the blueprint proves them equal.'),
  part('compactness', 'rope', 'thread', 'compact',
    'the nails are the sentences on the wall; the rope pulled taut is a derivation of a contradiction, tied to finitely many', 'a rope tied round three nails of a wooden wall of nine',
    'gf10.compact', 'Compactness can be proved with no proofs at all (ultraproducts): the rope is one route, not the only one.'),
  part('finiteness out of reach', 'net', 'thread', 'finite',
    'each knot of the net is a sentence λₙ; every finite school fits, and a net holding them all holds an endless shoal', 'the net from station eight on two posts, a few fish, then a shoal of grains',
    'gf10.finite', 'A net has a mesh size; the sentences λₙ have no size limit, and only the whole infinite list lets the shoal in.'),
  part('a nonstandard number', 'bead', 'gold', 'ruler',
    'the marks are the numerals; the gold bead is the new constant c; any handful of signs c > n is met by sliding it far enough', 'a gold bead on an iron rule marked 0 to 100, with sign plates on posts behind',
    'gf10.ruler', 'The ruler is finite and drawn, while the numerals go on for ever; and its stretch beyond is a line, which the nonstandard part is not.'),
]);
