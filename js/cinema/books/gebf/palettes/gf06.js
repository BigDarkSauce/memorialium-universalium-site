// gf06 · Counting the infinite: its metaphor palette (docs/rebuild/gebf-study/01-PALACE-PLAN.md section 4; checked by js/core/cinema/metaphor.js).
// Each cast part names the planned scene it plays in, what maps to what, the proof its film's rigor file must provide
// (gf06-rigor.js PROOFS, id <film>.<scene>) and where the analogy breaks (Phase 2 breakShown, as in docs/rebuild/gebf-study/coverage).
import { A, G, C, P } from './kit.js';

export default P('gf06', 'Two collections have the same size when they can be paired off; some infinities cannot be listed.',
  'seats shifting, a path visiting every stone, a stripe that dodges every row', [
    G('Building', A('theatre seats', 'a bijection: every guest seated, no seat empty'), A('staircase', 'the ladder of power sets, each step larger'), A('jar', 'the set nobody names, holding slips')),
    G('Earth', A('stepping stones', 'the pairing enumeration visiting every pair'), A('sand', 'the path laid between the stones'), A('stone', 'one pair placed on the grid')),
    G('Organic', A('root', 'a tree of fractions branching without end'), A('branch', 'one fraction splitting into two children')),
    G('Ink', A('ledger', 'a list of rows that goes on for ever'), A('ink', 'the diagonal stripe that differs from every row'), A('name tag', 'a finite description of one number')),
    G('Light', A('starlight', 'the continuum: glow with no gaps between tags'), A('spotlight', 'a guest picked out by the seat number')),
  ], [
    C('a bijection, and room for more', 'theatre seats', 'brass', 'gf06:theatre',
      ['a bijection, and room for more', 'an endless theatre where every guest moves one seat along', 'gf06.theatre', 'A clock face beside the row shows zero elapsed time, captioned "the move is a function, not a journey".']),
    C('the diagonal escape', 'ledger', 'ink', 'gf06:ledger',
      ['the diagonal escape', 'an endless ledger with an ink stripe down its diagonal', 'gf06.ledger', 'A second ledger of decimals shows the careless rule producing 0.4999… beside a listed 0.5000… with "=" between them in red.']),
    C('the indescribable', 'starlight', 'starlight', 'gf06:sky',
      ['the indescribable', 'a sky of starlight with only countably many name tags', 'gf06.sky', 'A small panel warns "uncountable is not a percentage: no proportion is measured", beside a struck-through "99.9%".']),
    C('the pairing enumeration', 'stepping stones', 'stone', 'gf06d1:pairing',
      ['the pairing enumeration', 'stepping stones and a sand path through every pair', 'gf06d1.pairing', 'A dictionary column "a, aa, aaa, ..." runs off forever without reaching "b", struck through: "alphabetical order alone is not an enumeration".']),
    C('the set nobody names', 'jar', 'glass', 'gf06d2:d-set',
      ['the set nobody names', 'a jar of slips no list can name', 'gf06d2.d-set', 'A caption under the tally: "a check of every map up to four elements, a proof for every set only by the argument"; beyond n = 4 the tally greys out.']),
    C('the ladder of sizes', 'staircase', 'stone', 'gf06d2:ladder',
      ['the ladder of sizes', 'a staircase whose every step is a larger infinity', 'gf06d2.ladder', 'A staircase ends at a top step in sight; the ladder of sizes has no top, since every set has a strictly larger power set, so no drawn staircase reaches its end.']),
  ]);
