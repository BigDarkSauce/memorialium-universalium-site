// gf16 · The halting problem and the shape of the undecidable: its metaphor palette (docs/rebuild/gebf-study/01-PALACE-PLAN.md section 4; checked by js/core/cinema/metaphor.js).
// Each cast part names the planned scene it plays in, what maps to what, the proof its film's rigor file must provide
// (gf16-rigor.js PROOFS, id <film>.<scene>) and where the analogy breaks (Phase 2 breakShown, as in docs/rebuild/gebf-study/coverage).
import { A, G, C, P } from './kit.js';

export default P('gf16', 'A diagonal that defeats every decider.',
  'a row that fits no slot of the ledger, a lock that passes boats one way', [
    G('Paper', A('ledger', 'the table of programs and inputs'), A('ink', 'the diagonal row that fits no slot')),
    G('Water and stone', A('canal', 'a one-way transformation that carries impassability'), A('sluice gate', 'the step that turns one question into another')),
    G('Ink and shadow', A('easel', 'two painters listing a set and its complement'), A('silhouette', 'the ground left when the figure is painted')),
    G('Wax', A('wax seal', 'checking proofs without being able to refuse'), A('stamp', 'an accepted case stamped yes'), A('desk', 'the notary checking one proof at a time')),
    G('Light', A('logbook', 'a list of theorems that must omit some truth'), A('lighthouse', 'a sound theory shining on true sentences'), A('beacon', 'a yes signal that arrives if the answer is yes')),
    G('Weather', A('weathervane', 'the contrary program turning against the decider')),
  ], [
    C('the diagonal argument', 'ledger', 'ink', 'gf16:ledger',
      ['the diagonal argument', 'the endless ledger of programs and inputs', 'gf16.ledger', 'Caption: "a 6-row sample is a picture; the proof is about every row"; below, a bounded-tape machine is decided by a repeated configuration, labelled "decidable case".']),
    C('reduction', 'canal', 'water', 'gf16:lock',
      ['reduction', 'a canal lock between two waterways', 'gf16.lock', 'A boat tries to go from B back to A and the gates stay shut: caption "a reduction runs one way".']),
    C('figure and ground', 'easel', 'ink', 'gf16:painters',
      ['figure and ground', 'two painters, figure and ground', 'gf16.painters', 'Caption: "numbers have no shape; the sheet is our layout"; cells are re-laid in a line to show the geometry was ours.']),
    C('the decision problem', 'wax seal', 'wax', 'gf16d1:notary',
      ['the decision problem', 'a notary who stamps but cannot refuse', 'gf16d1.notary', 'Caption: "the notary is a program, not a judge"; the notary figure becomes clockwork.']),
    C('undecidable to unprovable', 'logbook', 'light', 'gf16d2:logbook',
      ['undecidable to unprovable', 'a lighthouse logbook', 'gf16d2.logbook', 'Caption: "never arriving is not a long wait"; the hourglass on the ledge is crossed out.']),
  ]);
