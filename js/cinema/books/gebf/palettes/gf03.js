// gf03 · Propositional logic I: syntax and truth: its metaphor palette (docs/rebuild/gebf-study/01-PALACE-PLAN.md section 4; checked by js/core/cinema/metaphor.js).
// Each cast part names the planned scene it plays in, what maps to what, the proof its film's rigor file must provide
// (gf03-rigor.js PROOFS, id <film>.<scene>) and where the analogy breaks (Phase 2 breakShown, as in docs/rebuild/gebf-study/coverage).
import { A, G, C, P } from './kit.js';

export default P('gf03', 'Truth flows from the atoms to the whole formula along its structure.',
  'a brass switchboard lighting glass lamps through wires that follow the formula', [
    G('Workshop', A('type case', 'formulas set from a fixed stock of symbols'), A('switchboard', 'one row of switches is one valuation'), A('lamp', 'the truth value of one part of the formula'), A('switch', 'an atom set true or false')),
    G('Organic', A('branch', 'a subformula hanging from its connective'), A('root', 'the main connective the whole formula hangs from')),
    G('Water', A('valve', 'monotone flow that can never turn true into false'), A('pipe', 'a wire carrying one value onwards')),
    G('Tools', A('lock', 'a satisfiability search for the one opening row'), A('key', 'a satisfying valuation'), A('knotted cord', 'clauses tied together and cut by resolution')),
    G('Light', A('glow', 'a formula lit on every row: a tautology'), A('shadow', 'the false row that refutes a claimed tautology')),
  ], [
    C('formulas built by rules', 'type case', 'brass', 'gf03:formulas',
      ['formulas built by rules', 'a type case of symbols set into well-formed formulas', 'gf03.formulas', 'A speech bubble "she fell and broke her leg" sits beside p & q with a crossed chalk arrow of time: & has no time order.']),
    C('valuations and tables', 'switchboard', 'light', 'gf03:switchboard',
      ['valuations and tables', 'a brass switchboard lighting a lamp for each subformula', 'gf03.switchboard', 'A caption beside the last lamp: the lamp lights after the others, but truth has no delay; a second panel shows the English "if the moon..." with the root lamp lit and a frown: material implication is not English "if".']),
    C('all valuations at once', 'lamp', 'glass', 'gf03:wall',
      ['all valuations at once', 'a wall of switchboards, one row of lamps per valuation', 'gf03.wall', 'A fifth atom doubles the wall to 32 boards running off-screen: the picture stops scaling, which is exactly why proof systems matter (ch04).']),
    C('functional completeness', 'switch', 'brass', 'gf03d1:gates',
      ['functional completeness', 'a crate of NAND gates wired into every connective', 'gf03d1.gates', 'A counter 6/16 and 20/256 above the pipes: only monotone functions flow; a caption notes real gates have delay and voltage that logic ignores.']),
    C('satisfiability', 'lock', 'iron', 'gf03d2:lock',
      ['satisfiability', 'a combination lock tried row by row', 'gf03d2.lock', 'A second lock with 50 tumblers spins on and on: a counter of 2^50 rows and the caption "no fast method is known" (external).']),
  ]);
