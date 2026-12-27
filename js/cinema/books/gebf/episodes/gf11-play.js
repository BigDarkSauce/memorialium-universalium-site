/**
 * Film gf11 of the GEB foundations (book gebf), "Peano arithmetic: numbers as a formal system": the screenplay (pure data), its
 * index, credit and cast. Plan: docs/rebuild/gebf-study/01-PALACE-PLAN.md section 4 (gf11) and coverage/s3.json; the narration
 * is in our own words from phase3/ch11.md. Every number in a caption is computed (./gf11-values.js).
 *
 *   rope       Dedekind-Peano axioms P1-P3; dominoes and a rope on the floor; the break: numbers do not fall      (ch11.A.1)  [rope]
 *   copies     categoricity: f(0) = 0′, f(Sn) = S′f(n), one-to-one and onto; what each axiom rules out           (A.1)       [rope]
 *   schema     first-order PA: the induction schema, countably many formulas against uncountably many sets      (A.2)       [rope]
 *   recursion  the recursion axioms; 2 + 3 and 2 · 3 traced; powers definable (gf18)                             (A.2, A.3)  [rope]
 *   derive-1   0 + a = a in 16 checked lines; why a + 0 = a is free                                              (B.1)       [derive-1]
 *   derive-2   commutativity: two lemmas, 68 checked lines (16, 42, 47, 67, 68)                                  (B.2)       [derive-2]
 *   derive-3   the cascade: 0 + n = n for each numeral in 3n + 4 lines, no universal                            (B.3)       [derive-3]
 *   comb       ω-incompleteness; full PA still has gaps (Gödel's G, gf20)                                        (C.1)       [comb]
 *   omega      ω-inconsistency, PA + ¬G; the ω-rule and its infinite proofs                                      (C.2, C.3)  [comb]
 *   hold       choose the induction variable and the lemmas                                                      (hold)      [hold]
 *   fork       a railway fork to the two dives: nonstandard models, Q, Goodstein, ε0                            (bridge)    [fork]
 *   coda       Figure and Ground; gf12; GEB's TNT, Gödel numbering and incompleteness stations
 */
import { indexOf, part } from '../../../dive-kit.js';
import { phoned, cuts, fr } from './gf06-play.js';
import * as V from './gf11-values.js';

export { phoned, cuts, fr };
const at = (t, pos, look, span = 10) => ({ at: t, pos, look, span });
const keyed = (play) => ({ ...play, scenes: play.scenes.map((s) => ({ ...s, camera: s.camera.map((c) => (c.at >= s.dur - 0.01 ? { ...c, at: s.dur - 1.6 } : c)), shots: s.shots.map((sh, k) => ({ ...sh, key: `${s.id}#${k}` })) })) });
const first = { dur: 3.0, stagger: 0.6, lift: 0.8 };
const step = (t) => ({ at: t, dur: 1.0, stagger: 0.2 });
const wide = (d, look = [0.0, 0.0, 0], span = 11) => [at(0, [0.0, 0.7, 10.6], look, span), at(d, [0.3, 0.8, 10.2], [look[0] + 0.1, look[1], 0], span)];
const shots = (ts) => [{ at: ts[0], ...first }, ...ts.slice(1).map(step)];
const beats = (ts, lines) => lines.map((l, i) => ({ at: ts[i], ...(typeof l === 'string' ? { say: l } : l) }));
const T4 = (n) => Array.from({ length: n }, (_, k) => 0.4 + 4 * k);

// phone framings (look, span): the part each caption names
export const PH = Object.freeze({
  row: fr([-2.6, -1.2, 0], 4.6), slate: fr([3.3, -0.3, 0], 4.5), rows: fr([-2.6, -1.1, 0], 5.0), coils: fr([-2.6, -1.1, 0], 5.2),
  trays: fr([-2.5, -1.2, 0], 4.6), mill: fr([-2.6, -0.9, 0], 4.8), tablet: fr([3.0, -0.3, 0], 5.0), comb: fr([-2.3, -1.0, 0], 4.8), benchD2: fr([-0.25, -1.0, 0], 4.2),
  fan: fr([-1.3, -0.4, 0], 4.8), combEnd: fr([-0.9, -1.0, 0], 4.4), rowsWide: fr([-2.2, -1.1, 0], 5.2), hold: fr([-2.4, -0.2, 0], 4.6), bench: fr([-0.9, -1.0, 0], 4.6), fork: fr([-0.7, -1.0, 0], 5.0), forkWide: fr([-2.4, -1.0, 0], 5.4), coda: fr([-2.6, -1.0, 0], 4.6), next: fr([2.9, -0.3, 0], 4.4),
});

const T = T4(6);
export const PLAY = Object.freeze(keyed({
  id: 'gf11',
  title: 'Peano arithmetic: numbers as a formal system',
  scenes: [
    {
      id: 'rope', dur: 20, title: 'Dominoes and a rope',
      beats: beats(T, [
        { say: 'Dedekind and Peano: a set N, a first element 0, a successor S.', concept: 'Peano axioms' },
        'P1: different numbers have different successors. P2: 0 is no successor.',
        'P3, induction: a set holding 0, and Sx whenever x, holds every number.',
        'A rope round 0 that passes each domino to the next encloses all.',
        'But numbers do not fall: the step is a rule, not a push.',
      ]),
      camera: phoned(wide(20), cuts([[0, PH.slate], [5.1, PH.row], [9.1, PH.slate], [13.1, PH.row]])),
      shots: shots(T.slice(0, 5)),
    },
    {
      id: 'copies', dur: 20, title: 'Any two are copies',
      beats: beats(T, [
        { say: 'Categoricity: any two Peano systems are copies of each other.', concept: 'categoricity' },
        'Define f(0) = 0′ and f(Sn) = S′f(n): a definition by recursion.',
        'By induction f is one-to-one; its image holds 0′ and is closed, so onto.',
        'Drop P2: one stone with S0=0 obeys the rest. Drop P3: extra loops.',
      ]),
      camera: phoned(wide(20), cuts([[0, PH.rows], [9.1, PH.slate], [13.1, PH.rowsWide]])),
      shots: shots(T.slice(0, 4)),
    },
    {
      id: 'schema', dur: 18, title: 'Only ropes woven from formulas',
      beats: beats(T, [
        { say: 'First-order PA may only draw ropes woven from formulas.', concept: 'induction schema' },
        'The schema: φ(0) and ∀x (φ(x) → φ(Sx)) give ∀x φ(x).',
        'One axiom per formula: infinitely many, yet a machine can check each.',
        'Formulas are countably many; sets of numbers, uncountably many (gf06).',
      ]),
      camera: phoned(wide(18), cuts([[0, PH.coils], [5.1, PH.slate], [13.1, PH.coils]])),
      shots: shots(T.slice(0, 4)),
    },
    {
      id: 'recursion', dur: 20, title: 'One S at a time',
      model: 'our sums: 2 + 3 and 2 · 3',
      beats: beats(T, [
        { say: 'The recursion axioms: a+0=a, and a+Sb=S(a+b).', concept: 'recursion axioms' },
        `2 + 3: ${V.ADD.recursive} uses of the second, ${V.ADD.base} of the first: ${V.ADD.value}.`,
        `Times: a·0=0 and a·Sb=a·b+a. 2·3 calls + ${V.MUL.calls.length} times: ${V.MUL.value}.`,
        'Powers need no axiom: they are definable from + and · (gf18).',
      ]),
      camera: phoned(wide(20), cuts([[0, PH.slate], [5.1, PH.trays], [9.1, PH.slate]])),
      shots: shots(T.slice(0, 4)),
    },
    {
      id: 'derive-1', dur: 22, title: 'The mill stamps 0 + a = a',
      beats: beats(T, [
        '0+a=a is no axiom: the recursion runs on the right argument.',
        `Base: ${V.ZP_IND.base}, from the axiom a + 0 = a.`,
        'Step: assume 0+b=b; then 0+Sb=S(0+b)=Sb.',
        `Induction joins them at line 14; ${V.ZP.length} lines, ${V.ZP_FAULTS.length ? `${V.ZP_FAULTS.length} faults` : 'no fault'}.`,
        'A person designed this proof; the mill only checks it.',
      ]),
      camera: phoned(wide(22), cuts([[0, PH.mill], [5.1, PH.tablet], [17.1, PH.mill]])),
      shots: shots(T.slice(0, 5)),
    },
    {
      id: 'derive-2', dur: 22, title: 'Two small tablets slot in',
      model: 'our derivation in TNT',
      beats: beats(T, [
        'Commutativity, a + b = b + a, needs two lemmas first.',
        `Lemma 1 (line ${V.CAD.zero}): 0+a=a. Lemma 2 (line ${V.CAD.lemma}): d+Sc=Sd+c.`,
        `Main induction on d: base, line ${V.CAD.base}; step, line ${V.CAD.step}, using Lemma 2.`,
        `${V.CM.length} lines in all, ${V.CM_FAULTS.length ? `${V.CM_FAULTS.length} faults` : 'every one checked'}.`,
        'Inducting on the other letter needs the same lemma: the work moves.',
      ]),
      camera: phoned(wide(22), cuts([[0, PH.mill], [5.1, PH.tablet], [17.1, PH.benchD2]])),
      shots: shots(T.slice(0, 5)),
    },
    {
      id: 'derive-3', dur: 20, title: 'One instance per beat',
      beats: beats(T, [
        'Without induction, each instance 0 + n = n still has a proof.',
        '0+S0=S(0+0)=S0: an axiom instance, add S, transitivity.',
        `The cascade climbs S by S: 3n+4 lines, ${V.CASCADE.length} for n = ${V.CASCADE_N}.`,
        'Infinitely many proofs, one per numeral; none of them proves ∀a.',
      ]),
      camera: phoned(wide(20), cuts([[0, PH.mill], [5.1, PH.tablet], [13.1, PH.bench]])),
      shots: shots(T.slice(0, 4)),
    },
    {
      id: 'comb', dur: 20, title: 'Teeth without a spine',
      beats: beats(T, [
        { say: 'ω-incomplete: T proves φ(n) for every numeral n, but not ∀x φ(x).', concept: 'ω-incompleteness' },
        'PA without induction is so: every tooth 0 + n = n, no spine.',
        'The induction rule forges this spine. Full PA still has gaps.',
        'If PA is consistent, it proves every instance of Gödel\'s G, not G (gf20).',
      ]),
      camera: phoned(wide(20), cuts([[0, PH.slate], [5.1, PH.comb], [13.1, PH.combEnd]])),
      shots: shots(T.slice(0, 4)),
    },
    {
      id: 'omega', dur: 24, title: 'A comb that lies, and an endless rule',
      beats: beats(T, [
        { say: 'ω-inconsistent: T proves every φ(n), and also ∃x ¬φ(x).', concept: 'ω-consistency' },
        'It may still be consistent: ∃x ¬φ(x) denies no single instance.',
        'If PA is consistent, so is PA+¬G: ω-inconsistent, and false in ℕ.',
        { say: 'The ω-rule: from φ(0), φ(1), φ(2), … infer ∀x φ(x).', concept: 'ω-rule' },
        'PA with it proves every true sentence of arithmetic, by infinite proofs.',
        'No machine can check such a proof: it is not a formal system.',
      ]),
      camera: phoned(wide(24), cuts([[0, PH.slate], [13.1, PH.fan]])),
      shots: shots(T),
    },
    {
      id: 'hold', dur: 14, title: 'Choose the induction',
      beats: beats([0.4, 4.4, 8.6], [
        'Your turn: choose the letter to induct on, and the lemmas to call.',
        'The mill stamps only when base and step both close.',
        'A wrong lemma shows the line where the step cannot join.',
      ]),
      hold: { at: 9.4, id: 'commute' },
      camera: phoned(wide(14, [-1.6, -0.3, 0], 9.6), cuts([[0, PH.hold]])),
      shots: shots([0.4]),
    },
    {
      id: 'fork', dur: 20, title: 'A fork in the line',
      beats: beats(T.slice(0, 5), [
        'Two branches lead on: a yard of strange numbers, and truths beyond PA.',
        { say: 'Nonstandard models: numbers past every numeral, in copies of ℤ.', concept: 'nonstandard model' },
        { say: 'Robinson\'s Q: seven axioms, no induction; Gödel\'s first theorem already applies.', concept: 'Robinson\'s Q' },
        { say: 'Goodstein\'s theorem: every Goodstein sequence reaches 0; PA cannot prove it.', concept: 'Goodstein\'s theorem' },
        { say: 'Its proof needs induction up to ε0, which PA cannot reach.', concept: 'ε0' },
      ]),
      camera: phoned([at(0, [0.0, 2.3, 10.2], [0.0, -0.5, 0], 11), at(20, [0.3, 2.4, 9.9], [0.1, -0.5, 0], 11)], cuts([[0, PH.forkWide], [5.1, PH.fork]])),
      shots: shots(T.slice(0, 5)),
    },
    {
      id: 'coda', dur: 11, title: 'Figure and Ground',
      beats: beats([0.4, 5.6], [
        'Figure: so PA knows every case? Ground: every case, not always the law.',
        'Next: gf12, grammars. GEB: ep08 TNT, ep12 Gödel numbering, ep13 incompleteness.',
      ]),
      camera: phoned(wide(11), cuts([[0, PH.coda], [6.3, PH.next]])),
      shots: shots([0.4, 5.6]),
    },
  ],
}));

export const INDEX = indexOf(PLAY);

export const CREDIT = Object.freeze({
  text: 'Standard mathematics in our own words: the Dedekind–Peano axioms and their categoricity, first-order Peano arithmetic and its induction schema, the recursion axioms, derivations in TNT, ω-incompleteness, ω-consistency and the ω-rule; read before the design: the Stanford Encyclopedia of Philosophy, "Gödel\'s Incompleteness Theorems" and "Proof Theory", and the open paper "Completeness of the primitive recursive ω-rule" (arXiv 2110.01270); on Wikipedia, "Peano axioms" and "ω-consistent theory"; on how a wax tablet is made, Wikipedia, "Wax tablet" (CC BY-SA 4.0)',
  href: 'https://plato.stanford.edu/entries/goedel-incompleteness/',
  note: 'No text or figure of Gödel, Escher, Bach is reproduced. Every derivation on screen is checked by js/core/geb/tnt-derive.js, every trace computed by js/core/gebf/peano.js, the hold by js/core/gebf/gf11-cinema.js; the sums 2 + 3 and 2 · 3 and the 68-line derivation are our examples, labelled on screen; Gödel\'s sentence, Rosser and the completeness of the ω-rule are stated with their sources, not proved here.',
});

export const CAST = Object.freeze([
  part('the induction schema', 'rope', 'thread', 'rope',
    'the dominoes are the numbers, each standing after the last; a rope laid round 0 that passes each domino to the next is a set closed under S', 'a hemp rope laid on the floor round a row of stone dominoes, numerals on a kerb in front',
    'gf11.rope', 'The dominoes start to fall and stop: numbers do not fall, the step is a rule, not a push; and no picture shows countably many formula ropes against uncountably many sets.'),
  part('a derivation in PA', 'wax tablet', 'wax', 'derive-2',
    'each line written on the wax is a line of the derivation; the mill\'s hammer falls once a line checks; the two small tablets are the lemmas', 'a wax tablet in a wooden frame on two legs, a water mill with a trip hammer, two small tablets on a bench',
    'gf11.derive-2', 'The mill seems to find the proof; a person chose the lemmas and the letter to induct on, and the mill only checks.'),
  part('ω-incompleteness', 'comb', 'iron', 'comb',
    'each iron tooth is a proof of one instance 0 + n = n; the missing spine is the universal ∀a (0 + a = a); induction forges it', 'iron teeth on a long stone base, each lower and closer, running into the distance',
    'gf11.comb', 'The ω-rule would forge the spine from all the teeth, but no finite proof can hold infinitely many teeth.'),
  part('a number', 'domino', 'stone', 'copies',
    'each stone domino is a number of one Peano system and each brass one a number of another; a thread from domino k to domino k is the map f', 'two rows of dominoes, stone and brass, side by side, threads joining them',
    'gf11.copies', 'Dominoes can be counted at a glance; the copies argument needs induction on both rows, which the threads only suggest.'),
]);
