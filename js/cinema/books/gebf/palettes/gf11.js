// gf11 · Peano arithmetic: numbers as a formal system: its metaphor palette (docs/rebuild/gebf-study/01-PALACE-PLAN.md section 4; checked by js/core/cinema/metaphor.js).
// Each cast part names the planned scene it plays in, what maps to what, the proof its film's rigor file must provide
// (gf11-rigor.js PROOFS, id <film>.<scene>) and where the analogy breaks (Phase 2 breakShown, as in docs/rebuild/gebf-study/coverage).
import { A, G, C, P } from './kit.js';

export default P('gf11', 'Arithmetic as a formal system that knows each case but not always the law.',
  'dominoes inside a rope, a mill stamping a proof, a comb missing its spine, a railway yard with turntables, nested sand bags', [
    G('Earth', A('domino', 'a number: one stone after the last'), A('sand', 'hereditary base notation in nested bags')),
    G('Fibres', A('rope', 'a property drawn round every domino'), A('cord', 'one formula of the induction schema')),
    G('Wax and stone', A('mill wheel', 'the press that checks each line of a derivation'), A('wax tablet', 'a checked derivation kept line by line')),
    G('Iron and brass', A('comb', 'a proof of every instance and no proof of the law'), A('railway', 'the standard line of numbers'), A('turntable', 'a side yard of numbers past every standard one')),
    G('Water', A('tide', 'a sequence that rises past imagining and still ebbs to zero'), A('spring', 'the base case the schema starts from')),
    G('Tools', A('counter', 'the numeral SSS0 built by successor')),
  ], [
    C('the induction schema', 'rope', 'thread', 'gf11:rope',
      ['the induction schema', 'a rope drawn round every domino', 'gf11.rope', 'The dominoes start to fall and are stopped, with "numbers do not fall: the step is a rule, not a push".']),
    C('a derivation in PA', 'wax tablet', 'wax', 'gf11:derive-2',
      ['a derivation in PA', 'a mill stamping a proof onto a wax tablet', 'gf11.derive-2', 'A margin note: "this proof was designed by a person; the mill only checks it" — a checker lamp ticks each line.']),
    C('omega-incompleteness', 'comb', 'iron', 'gf11:comb',
      ['omega-incompleteness', 'a comb of instance proofs missing its spine', 'gf11.comb', 'A small sign: "the ω-rule would forge the spine from all teeth, but no finite proof can hold infinitely many teeth".']),
    C('a toy nonstandard model', 'turntable', 'brass', 'gf11d1:yard',
      ['a toy nonstandard model', 'a railway yard with turntables beside the main line', 'gf11d1.yard', 'A placard: "the toy (α, β) breaks induction; real nonstandard models keep every axiom and look like the far lines".']),
    C('Goodstein sequences', 'sand', 'sand', 'gf11d2:bags',
      ['Goodstein sequences', 'sand in nested bags, bumped and emptied', 'gf11d2.bags', 'A note: "the sand count is real; the reason it must end is the order of nesting (ordinals up to ε0), which PA cannot climb".']),
  ]);
