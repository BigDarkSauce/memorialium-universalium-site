/**
 * Film gf03 of the GEB foundations (book gebf), "Propositional logic I: syntax and truth": the screenplay (pure data), its
 * index, credit and cast. Plan: docs/rebuild/gebf-study/01-PALACE-PLAN.md section 4 (gf03) and coverage/s1.json; the
 * narration is in our own words from phase3/ch03.md. Every number in a caption is computed (./gf03-values.js).
 *
 *   formulas     a type case and a composing stick: ((p ∧ q) → p) in four formation lines; its parse tree   (ch03.A.1)
 *   brackets     ¬(p refused by the bracket invariant; 14 one-connective formulas (18 with ↔)                (ch03.A.1)
 *   precedence   restored brackets for p → q → r and ¬p ∧ q ∨ r; the translation is a function            (ch03.A.2)
 *   english      "and" with time order against ∧; inclusive ∨ and xor; truth-functional meanings          (ch03.A.3)
 *   switchboard  valuations climb the formula; (p → q) → q row by row, dark only at F F                     (ch03.B.1)
 *   rows         2, 4, 8, 1024 rows; 4, 16, 256 functions; the sixteen connectives; 2^50 rows               (ch03.B.2)
 *   implication  the four fillings of → on false antecedents against three laws; the moon                  (ch03.B.3)
 *   wall         one board per row: tautology, contradiction, contingent; A taut iff ¬A unsatisfiable       (ch03.C.1)
 *   consequence  p, p → q ⊨ q; affirming the consequent refuted at F T; A ⊨ B iff A → B a tautology         (ch03.C.2)
 *   equivalence  De Morgan, contrapositive and converse, distribution on eight boards; substitution         (ch03.C.3)
 *   limits       the wall doubles past reading; previews of both dives; the hold "Light every lamp"         (bridge)
 *   coda         Figure and Ground; next station; the GEB station this prepares
 */
import { phonedAt } from '../../cmrb/episodes/c04-parts.js';
import { indexOf, part } from '../../../dive-kit.js';
import * as V from './gf03-values.js';

const at = (t, pos, look, span = 10) => ({ at: t, pos, look, span });
// Camera keys at a scene's very end move 1.6 s earlier, so the path glides into the next scene's first key instead of jumping.
const keyed = (play) => ({ ...play, scenes: play.scenes.map((s) => ({ ...s, camera: s.camera.map((c) => (c.at >= s.dur - 0.01 ? { ...c, at: s.dur - 1.6 } : c)), shots: s.shots.map((sh, k) => ({ ...sh, key: `${s.id}#${k}` })) })) });
const first = { dur: 3.0, stagger: 0.6, lift: 0.8 };
const step = (t) => ({ at: t, dur: 1.0, stagger: 0.2 });
const [MP_ROW] = V.MP_ROWS;

export const PLAY = Object.freeze(keyed({
  id: 'gf03',
  title: 'Propositional logic I: syntax and truth',
  scenes: [
    {
      id: 'formulas', dur: 24, title: 'A type case and a composing stick',
      beats: [
        { at: 0.4, say: 'Formulas are strings built by rules, like type set from a case.', concept: 'well-formed formula' },
        { at: 4.6, say: 'Rule 1: every atom is a formula. Lines 1 and 2: p, q.' },
        { at: 9.2, say: 'Rule 3 joins two formulas by a connective, inside one bracket pair.' },
        { at: 13.8, say: `Line 4 joins lines 3 and 1: ${V.FORMATION[3].text}.` },
        { at: 18.4, say: 'Rule 2 sets ¬ before a formula. Nothing else is a formula.' },
      ],
      camera: [at(0, [0.0, 1.0, 10.4], [0.0, 0.5, 0], 8.6), at(24, [0.25, 0.9, 10.1], [0.1, 0.5, 0], 8.6)],
      shots: [{ at: 0.4, ...first }, step(4.6), step(9.2), step(13.8), step(18.4)],
    },
    {
      id: 'brackets', dur: 22, title: 'A bracket left open',
      beats: [
        { at: 0.4, say: 'Is ¬(p a formula? Count its brackets.' },
        { at: 4.2, say: 'Atoms have none; rule 2 adds none; rule 3 adds one pair.' },
        { at: 8.2, say: 'By structural induction, every formula has as many ( as ).' },
        { at: 12.2, say: `¬(p has ${V.BAD_COUNT.open} ( and ${V.BAD_COUNT.close} ): it is not a formula.` },
        { at: 16.0, say: `One connective over p and q: ${V.ONE_CONN.length} formulas in our language.` },
        { at: 19.4, say: `With ↔ as a fourth primitive: ${V.ONE_CONN_IFF.length}.` },
      ],
      camera: [at(0, [0.0, 1.1, 9.8], [0.0, 0.6, 0], 8.0), at(22, [0.25, 1.1, 9.5], [0.1, 0.6, 0], 8.0)],
      shots: [{ at: 0.4, ...first }, step(4.2), step(16.0)],
    },
    {
      id: 'precedence', dur: 20, title: 'Brackets put back',
      beats: [
        { at: 0.4, say: 'Brackets are tiring, so we agree on precedence.', concept: 'precedence' },
        { at: 4.4, say: '¬ binds tightest, then ∧, then ∨; arrows group to the right.' },
        { at: 8.6, say: `${V.RESTORE[0].shown} means ${V.RESTORE[0].full}.` },
        { at: 12.8, say: `${V.RESTORE[1].shown} means ${V.RESTORE[1].full}: one reading only.` },
        { at: 16.6, say: 'The translation is a function, so unique readability survives.' },
      ],
      camera: [at(0, [0.0, 1.0, 9.8], [0.0, 0.5, 0], 8.0), at(20, [0.25, 0.9, 9.5], [0.1, 0.5, 0], 8.0)],
      shots: [{ at: 0.4, ...first }, step(8.6), step(12.8), step(16.6)],
    },
    {
      id: 'english', dur: 18, title: 'What ∧ forgets',
      beats: [
        { at: 0.4, say: '“She fell and broke her leg” tells an order; ∧ does not.' },
        { at: 4.4, say: `p ∧ q and q ∧ p have the same value on every row.` },
        { at: 8.6, say: '∨ is inclusive: true when both are. Exclusive or needs more symbols.' },
        { at: 13.0, say: 'Truth-functional: the whole’s value depends only on its parts’ values.' },
      ],
      camera: [at(0, [0.0, 1.1, 9.8], [0.0, 0.6, 0], 8.0), at(18, [0.25, 1.1, 9.5], [0.1, 0.6, 0], 8.0)],
      shots: [{ at: 0.4, ...first }, step(4.4), step(8.6)],
    },
    {
      id: 'switchboard', dur: 28, title: 'A switchboard of lamps',
      beats: [
        { at: 0.4, say: 'A valuation sets each atom true or false: a row of switches.', concept: 'valuation' },
        { at: 4.8, say: 'Values climb the formula: ¬ flips; ∧ needs both; ∨ needs one.' },
        { at: 9.2, say: 'A → B is false only when A is true and B false.' },
        { at: 13.6, say: `${V.S(V.SB)}, row by row: T T, T F, F T…`, concept: 'truth table' },
        { at: 18.0, say: `…and ${V.SB_FALSE[0][0]} ${V.SB_FALSE[0][1]}: p → q is T, q F, root dark.` },
        { at: 22.6, say: 'Only the atoms that occur matter: proved by structural induction.' },
      ],
      camera: [at(0, [0.0, 1.1, 10.2], [0.0, 0.6, 0], 8.4), at(28, [0.25, 1.1, 9.9], [0.1, 0.6, 0], 8.4)],
      shots: [{ at: 0.4, ...first }, step(13.6)],
    },
    {
      id: 'rows', dur: 22, title: 'Rows, functions, connectives',
      beats: [
        { at: 0.4, say: `n atoms give 2^n rows: ${V.ROW_COUNTS.slice(0, 3).join(', ')}, and ${V.ROW_COUNTS[3]} for ten.` },
        { at: 4.6, say: `Each row is a free choice: ${V.FN_COUNTS.join(', ')} truth functions.` },
        { at: 9.0, say: `The ${V.CONNS.length} binary connectives, by their values on TT, TF, FT, FF.` },
        { at: 13.4, say: 'Among them ∧, ∨, →, ↔, exclusive or, and NAND: not both.' },
        { at: 17.6, say: `Fifty atoms: ${V.ROWS50} rows. Tables are hopeless at scale.` },
      ],
      camera: phonedAt([at(0, [0.0, 1.1, 10.4], [0.0, 0.6, 0], 8.6), at(22, [0.25, 1.1, 10.1], [0.1, 0.6, 0], 8.6)], [[0, [0, 0.8, 0], 7.8]]),
      shots: [{ at: 0.4, ...first }, step(9.0)],
    },
    {
      id: 'implication', dur: 22, title: 'Four ways to fill the arrow',
      beats: [
        { at: 0.4, say: 'Why is → true when its antecedent is false? Try all four fillings.', concept: 'material implication' },
        { at: 5.0, say: 'Keep T → F false; choose F → T and F → F freely.' },
        { at: 9.2, say: 'Only the material choice keeps all three laws true on every row.' },
        { at: 13.6, say: '“If the moon is cheese, 2 + 2 = 4” is true: false antecedent.' },
        { at: 18.0, say: 'Material implication is not English “if”: it ignores connection.' },
      ],
      camera: [at(0, [0.0, 0.9, 10.4], [0.0, 0.4, 0], 8.6), at(22, [0.25, 0.9, 10.1], [0.1, 0.4, 0], 8.6)],
      shots: [{ at: 0.4, ...first }, step(9.2), step(13.6)],
    },
    {
      id: 'wall', dur: 24, title: 'A wall of switchboards',
      beats: [
        { at: 0.4, say: 'One switchboard per row: the whole table at once, a wall.' },
        { at: 4.4, say: `${V.WALL[0].shown} lights every board: a tautology.`, concept: 'tautology' },
        { at: 8.4, say: `${V.WALL[1].shown} lights none: a contradiction.` },
        { at: 12.6, say: `${V.WALL[2].shown} lights ${V.WALL[2].col.filter(Boolean).length}: satisfiable, and contingent.`, concept: 'satisfiable' },
        { at: 16.8, say: 'Theorem: A is a tautology iff ¬A is unsatisfiable.' },
        { at: 20.6, say: 'Each step is a definition, or the clause for ¬.' },
      ],
      camera: [at(0, [0.0, 1.0, 10.4], [0.0, 0.5, 0], 8.6), at(24, [0.25, 0.9, 10.1], [0.1, 0.5, 0], 8.6)],
      shots: [{ at: 0.4, ...first }, step(4.4), step(8.4), step(12.6), step(16.8)],
    },
    {
      id: 'consequence', dur: 25, title: 'Premise lamps and a conclusion lamp',
      beats: [
        { at: 0.4, say: 'Γ ⊨ A: every row lighting all of Γ also lights A.', concept: 'semantic consequence' },
        { at: 4.8, say: `p and p → q light together only on ${MP_ROW}; q is lit there.` },
        { at: 9.2, say: `q and p → q both light on ${V.AC_COUNTER[0]} ${V.AC_COUNTER[1]}, but p is dark.` },
        { at: 13.4, say: 'That row refutes affirming the consequent: q, if p then q, so p.' },
        { at: 17.6, say: 'Theorem: A ⊨ B iff A → B is a tautology.' },
        { at: 21.6, say: 'Each step uses only the table of →.' },
      ],
      camera: [at(0, [0.0, 0.9, 10.4], [0.0, 0.4, 0], 8.6), at(25, [0.25, 0.9, 10.1], [0.1, 0.4, 0], 8.6)],
      shots: [{ at: 0.4, ...first }, step(4.8), step(9.2), step(17.6)],
    },
    {
      id: 'equivalence', dur: 23, title: 'Two lamps on every board',
      beats: [
        { at: 0.4, say: 'Equivalent: the same value on every row. Two lamps per board.' },
        { at: 4.4, say: `De Morgan: ${V.PAIRS[0].sa} matches ${V.PAIRS[0].sb} on every row.` },
        { at: 8.4, say: `${V.PAIRS[1].sa} matches ${V.PAIRS[1].sb}; the converse ${V.PAIRS[2].sb} differs twice.` },
        { at: 12.6, say: `Distribution: ${V.PAIRS[3].sa} matches ${V.PAIRS[3].sb}.` },
        { at: 16.8, say: 'Swap a part for an equivalent one: the whole keeps its value.' },
        { at: 20.4, say: 'Structural induction: each clause sees only its parts’ values.' },
      ],
      camera: [at(0, [0.0, 1.0, 10.2], [0.0, 0.5, 0], 8.4), at(23, [0.25, 0.9, 9.9], [0.1, 0.5, 0], 8.4)],
      shots: [{ at: 0.4, ...first }, step(4.4), step(8.4), step(10.6), step(12.6), step(16.8)],
    },
    {
      id: 'limits', dur: 24.6, title: 'A wall too long to read',
      beats: [
        { at: 0.4, say: `Each new atom doubles the wall: ${V.WALL_SIZES.join(', ')} boards.` },
        { at: 4.0, say: 'Every table can be written in a normal form of ∧, ∨ and ¬.', concept: 'normal form' },
        { at: 7.6, say: 'NAND alone builds every table: functional completeness.', concept: 'functional completeness' },
        { at: 11.2, say: '∧ and ∨ alone build only the monotone functions.', concept: 'monotone function' },
        { at: 14.8, say: 'Your turn: light every lamp with NAND, then exactly one.' },
        { at: 17.6, say: 'DPLL searches for a lit row instead of building the wall.', concept: 'DPLL' },
        { at: 21.0, say: 'Resolution cuts clauses until nothing is left: no row lights.', concept: 'resolution' },
      ],
      camera: [at(0, [0.0, 1.0, 11.4], [0.0, 0.6, 0], 9.6), at(14.8, [0.0, 1.1, 10.6], [0.0, 0.8, 0], 8.6), at(24.6, [0.1, 1.1, 10.4], [0.0, 0.8, 0], 8.6)],
      shots: [{ at: 0.4, ...first }, step(4.0), step(7.6), step(14.8)],
      hold: { at: 16.8, id: 'lamps' },
    },
    {
      id: 'coda', dur: 13, title: 'Figure and Ground',
      beats: [
        { at: 0.4, say: 'Figure: so a formula is a lamp that some switches light?' },
        { at: 4.2, say: 'Ground: and a tautology lights at every setting, by its structure alone.' },
        { at: 8.4, say: 'Next: gf04, proof. This prepares GEB ep07, the propositional calculus.' },
      ],
      camera: [at(0, [0.0, 0.9, 9.8], [0.0, 0.4, 0], 8.0), at(13, [0.25, 0.9, 9.5], [0.1, 0.4, 0], 8.0)],
      shots: [{ at: 0.4, ...first }],
    },
  ],
}));

export const INDEX = indexOf(PLAY);

export const CREDIT = Object.freeze({
  text: 'Standard logic in our own words: formulas, valuations, tautology and consequence; on Wikipedia, Propositional calculus and Truth table (CC BY-SA 4.0)',
  href: 'https://en.wikipedia.org/wiki/Propositional_calculus',
  note: 'No text or figure of Gödel, Escher, Bach is reproduced. Every value is computed by js/core/geb/logic.js, js/core/gebf/normal.js and gf03-cinema.js; the type case, switchboards and wall are our pictures.',
});

export const CAST = Object.freeze([
  part('formulas built by rules', 'type case', 'brass', 'formulas',
    'rule 1 sets an atom, rule 2 sets ¬ before a formula, rule 3 joins two formulas in one bracket pair; the formation lines of ((p ∧ q) → p)', 'iron sorts lifted from the brass case into the composing stick, one formation line per setting',
    'gf03.formulas', 'Sorts have no truth values, and a case lets any string be set; only the rules decide which strings are formulas.'),
  part('the parse tree under the precedence conventions', 'branch', 'root', 'precedence',
    'each connective a node whose subformulas hang from it; the root is the connective applied last', 'root branches forking from a stone knot, one fork per bracket pair',
    'gf03.precedence', 'A real branch can grow anywhere; a parse tree has exactly one shape, fixed by the brackets and the conventions.'),
  part('valuations and their truth values', 'switchboard', 'brass', 'switchboard',
    'a valuation sets each atom; each subformula gets its value by its clause from its parts', 'brass levers for the atoms, a glass lamp per subformula lit gold when true',
    'gf03.switchboard', 'Wires suggest current flowing and lamps lighting in turn, but a truth value has no delay.'),
  part('all valuations at once', 'lamp', 'glass', 'wall',
    'tautology: lit on every row; contradiction: lit on none; satisfiable: lit on some', 'one board per row of the table, its root lamp lit or dark',
    'gf03.wall', 'A fifth atom doubles the wall to 32 boards, and soon no wall can be read: proofs are needed.'),
  part('the row that refutes a consequence', 'shadow', 'shadow', 'consequence',
    'a row lighting every premise but not the conclusion: Γ does not entail A', 'a shadow over the dark conclusion lamp of board F T',
    'gf03.consequence', 'A shadow falls on one lamp, but a counterexample is a whole row: every atom of it matters.'),
]);
