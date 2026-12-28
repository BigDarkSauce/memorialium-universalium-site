// gf13 · Primitive recursive functions: computation with bounded loops: its metaphor palette (docs/rebuild/gebf-study/01-PALACE-PLAN.md section 4; checked by js/core/cinema/metaphor.js).
// Each cast part names the planned scene it plays in, what maps to what, the proof its film's rigor file must provide
// (gf13-rigor.js PROOFS, id <film>.<scene>) and where the analogy breaks (Phase 2 breakShown, as in docs/rebuild/gebf-study/coverage).
import { A, G, C, P } from './kit.js';

export default P('gf13', 'Computation whose every loop is counted before it starts.',
  'mills turning a fixed number of times, hourglasses turned n times', [
    G('Water and mills', A('water wheel', 'one turn of the wheel is one step'), A('sluice gate', 'the recursion variable stepping down to zero')),
    G('Granular', A('sand', 'the value built up grain by grain'), A('hourglass', 'a loop whose count is fixed on entry')),
    G('Earth and tools', A('fence', 'the bound of a search fixed in advance'), A('sieve', 'bounded search and its default answer'), A('knotted cord', 'a whole list stored in one object')),
    G('Paper', A('ledger', 'every diagonal: one row per listed function'), A('ink', 'the stripe that differs from every row')),
    G('Numbers', A('abacus', 'counting with base functions only'), A('tally stick', 'a successor step cut as one notch'), A('bead', 'one strand position in the code')),
  ], [
    C('primitive recursion', 'water wheel', 'water', 'gf13:mills',
      ['primitive recursion', 'mills driving mills', 'gf13.mills', 'The slate ends in rust: a turn of the wheel takes time, while h(x, y) is a timeless value; the turns counted on the kerb are steps of an unfolding, not seconds.']),
    C('bounded search', 'sieve', 'iron', 'gf13:sieve',
      ['bounded search', 'a fenced field and a sieve', 'gf13.sieve', 'Beside it a field with no fence fades into fog: caption "no fence: the search may never end (next station)".']),
    C('coding a list', 'knotted cord', 'thread', 'gf13d1:quipu',
      ['coding a list', 'a knotted cord with prime strands', 'gf13d1.quipu', 'Caption: "the cord shows its list; the number 18000 shows nothing until factored"; the cords fade to a bare number.']),
    C('a bounded loop', 'hourglass', 'sand', 'gf13:hourglass',
      ['a bounded loop', 'hourglasses turned n times', 'gf13.hourglass', 'A cracked glass with the plaque "count rewritten: a while loop": in BlooP the count is read once on entry, so adding to it inside the loop only doubles it (3 becomes 6); a count the body could rewrite would make a while loop.']),
    C('the diagonal escape', 'ledger', 'ink', 'gf13d2:ledger',
      ['the diagonal escape', 'the endless ledger with a diagonal stripe', 'gf13d2.ledger', 'Caption: "the interpreter that writes this ledger is not in it"; a small brass reading head beside the ledger carries no row.']),
  ]);
