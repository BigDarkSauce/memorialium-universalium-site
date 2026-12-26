// gf19 · Representability: its metaphor palette (docs/rebuild/gebf-study/01-PALACE-PLAN.md section 4; checked by js/core/cinema/metaphor.js).
// Each cast part names the planned scene it plays in, what maps to what, the proof its film's rigor file must provide
// (gf19-rigor.js PROOFS, id <film>.<scene>) and where the analogy breaks (Phase 2 breakShown, as in docs/rebuild/gebf-study/coverage).
import { A, G, C, P } from './kit.js';

export default P('gf19', 'A formula represents a set when the theory stamps every number in or out.',
  'a signet ring pressing wax tablets', [
    G('Building', A('staircase', 'the numbers with stray landings: a countermodel'), A('drawer', 'a bounded search in a cabinet that can be emptied'), A('corridor', 'an unbounded search along doors without end'), A('door', 'one number tested in the corridor')),
    G('Wax and gold', A('signet ring', 'the formula that represents a set'), A('wax tablet', 'a theorem stamped for one number, in or out'), A('wax seal', 'the stamp pressed in both directions')),
    G('Fibre', A('tapestry', 'one reading of Prf as a picture of proofs'), A('punched card', 'the other reading of Prf as numbers')),
    G('Water', A('valve', 'a representation that runs only one way'), A('pipe', 'a theory\'s theorems flowing out')),
    G('Iron', A('nail', 'a fixed numeral pinned down by the theory'), A('courthouse', 'the theory ruling each number in or out')),
  ], [
    C('Q and its countermodel', 'staircase', 'stone', 'gf19:stairs',
      ['Q and its countermodel', 'a staircase with stray landings', 'gf19.stairs', 'A caption at the landings: "these are not places; they are rows of a table"; the landings flatten for a beat into a 2-row table.']),
    C('bounded and unbounded search', 'corridor', 'stone', 'gf19:corridor',
      ['bounded and unbounded search', 'a cabinet of drawers and a corridor of doors', 'gf19.corridor', 'For an all-shut corridor the lamp stays dark forever, captioned "no walk confirms ∀"; and a note that a proof is not a walk.']),
    C('representability', 'signet ring', 'gold', 'gf19:ring',
      ['representability', 'a signet ring pressing wax tablets', 'gf19.ring', 'An inconsistent theory\'s ring stamps both marks on every tablet: "representing means nothing if T is inconsistent".']),
    C('aboutness through the code', 'tapestry', 'thread', 'gf19d1:tapestry',
      ['aboutness through the code', 'a tapestry and a key card, two readings of one thing', 'gf19d1.tapestry', 'A second key card (another coding) shows a different plan: "aboutness lives in the card, not the cloth".']),
    C('the limits of representation', 'valve', 'water', 'gf19d2:valve',
      ['the limits of representation', 'a one-way valve', 'gf19d2.valve', 'A caption: "a valve fails by mechanics; this one-way is a theorem"; the flap is shown as a formula for a beat.']),
  ]);
