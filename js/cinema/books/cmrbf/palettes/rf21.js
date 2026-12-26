// rf21 · Learning rules and why they converge: its metaphor palette (docs/rebuild/cmrbf-study/01-PALACE-PLAN.md section 4; checked by js/core/cinema/metaphor.js).
// Each cast part names the planned scene it plays in, what maps to what, the proof its film's rigor file must provide
// (rf21-rigor.js PROOFS, id <film>.<scene>) and where the analogy breaks (Phase 2 breakShown, as in docs/rebuild/cmrbf-study/coverage).
import { A, G, C, P } from './kit.js';

export default P('rf21', 'A weight moves toward a target, only while a gate is open.',
  'a meadow path wearing deeper, wax creeping toward a stamp under a candle, a lantern filling moulds, magnets drawn across filings, a marble rolling to the bottom of a bowl', [
    G('Plants', A('footpath', 'used paths deepen, as Hebb said'), A('meadow', 'all connections as they start'), A('snowball', 'growth that feeds itself without a bound')),
    G('Fire and wax', A('candle', 'a gate softening the wax only while open'), A('wax tablet', 'a weight vector moved toward the input'), A('stamp', 'the input pattern pressed in'), A('lantern', 'a cell sending its pattern out')),
    G('Iron', A('magnet', 'a prototype drawn to its inputs'), A('iron filings', 'the input samples'), A('compass needle', 'a weight turning to the main axis')),
    G('Earth and chalk', A('marble', 'the weights rolling downhill'), A('bowl', 'the error landscape'), A('chalk board', 'old memories overwritten by new')),
  ], [
    C('Hebb\'s instability', 'footpath', 'leaf', 'rf21:meadow',
      ['Hebb\'s instability', 'a meadow worn by footpaths', 'rf21.meadow', 'A chalk note: in the gated rules only paths used now can regrow or deepen, while this meadow regrows everywhere; the dotted outline of an unused path stays fixed to show the difference.']),
    C('the instar', 'wax tablet', 'wax', 'rf21:seal',
      ['the instar', 'wax under a candle creeping toward a brass stamp', 'rf21.seal', 'A chalk note: wax flows plastically and locally; the exponential creep is the model\'s law, drawn on the wax, not wax\'s own physics.']),
    C('the outstar', 'lantern', 'light', 'rf21:lantern',
      ['the outstar', 'a lantern filling wax moulds', 'rf21.lantern', 'The lantern lit at the wrong moment, when the candles stand differently, fills the moulds with the wrong row: a chalk note says the theorem needs sampling while the pattern is present.']),
    C('competition and Oja', 'magnet', 'iron', 'rf21d1:magnets',
      ['competition and Oja', 'magnets on iron filings and a compass', 'rf21d1.magnets', 'A chalk arrow notes that in nature filings move toward magnets: here the rule moves the prototype, not physics; the corner magnet is circled as the cost of hard competition.']),
    C('forgetting', 'chalk board', 'chalk', 'rf21d1:chalkboard',
      ['forgetting', 'a chalk board overwritten', 'rf21d1.chalkboard', 'A chalk arrow notes that in nature filings move toward magnets: here the rule moves the prototype, not physics; the corner magnet is circled as the cost of hard competition.']),
    C('convergence', 'marble', 'sand', 'rf21:bowl',
      ['convergence', 'a glass marble in a sand bowl', 'rf21.bowl', 'A marble with momentum overshoots the bottom in a ghostly dotted path: learning has no momentum here, a chalk note says; beside it a small panel names LTP and LTD as external evidence, not computed.']),
  ]);
