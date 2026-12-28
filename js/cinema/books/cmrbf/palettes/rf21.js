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
    G('Locks and jars', A('lock', 'a box that opens only when two keys turn together'), A('key', 'one of the two conditions'), A('jar', 'calcium filling to a level that picks the sign'), A('pin', 'a spike marked on a rail')),
  ], [
    C('Hebb\'s instability', 'footpath', 'leaf', 'rf21:meadow',
      ['Hebb\'s instability', 'a meadow worn by footpaths', 'rf21.meadow', 'A real meadow regrows everywhere at once, like passive decay; in the gated rules a weight shrinks only while its cell is active, which grass cannot show.']),
    C('the instar', 'wax tablet', 'wax', 'rf21:seal',
      ['the instar', 'wax under a candle creeping toward a brass stamp', 'rf21.seal', 'A chalk note: wax flows plastically and locally; the exponential creep is the model\'s law, drawn on the wax, not wax\'s own physics.']),
    C('the outstar', 'lantern', 'light', 'rf21:lantern',
      ['the outstar', 'a lantern filling wax moulds', 'rf21.lantern', 'The lantern lit at the wrong moment, when the candles stand differently, fills the moulds with the wrong row: a chalk note says the theorem needs sampling while the pattern is present.']),
    C('competition and Oja', 'magnet', 'iron', 'rf21d1:magnets',
      ['competition and Oja', 'magnets on iron filings and a compass', 'rf21d1.magnets', 'A note says real filings move to magnets: here a rule moves the magnet toward the filing, and the magnet placed far away never moves at all.']),
    C('forgetting', 'chalk board', 'chalk', 'rf21d1:chalkboard',
      ['forgetting', 'a chalk board overwritten', 'rf21d1.chalkboard', 'A note says chalk is wiped stroke by stroke, while one weight change touches every stored pattern at once; and a cabinet that adds a slate for every new kind of input is not free.']),
    C('convergence', 'marble', 'sand', 'rf21:bowl',
      ['convergence', 'a glass marble in a sand bowl', 'rf21.bowl', 'A note says a real marble has momentum and would overshoot the bottom, while gradient learning has none and approaches without overshooting.']),
  ]);
