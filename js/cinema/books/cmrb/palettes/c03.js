// c03 · Cooperation and competition: the shunting network: its metaphor palette (docs/rebuild/cmrb-study/01-PALACE-PLAN.md section 4; checked by js/core/cinema/metaphor.js).
// Each cast part names the planned scene it plays in, what maps to what, the proof its film's rigor file must provide
// (c03-rigor.js PROOFS, id <film>.<scene>) and where the analogy breaks (the study's coverage map, docs/rebuild/cmrb-study/coverage).
import { A, G, C, P } from './kit.js';

export default P('c03', 'A cell has finitely many sites; to register a pattern at any brightness, each input must excite its own cell and shunt all the others, so ratios survive and the total stays bounded.',
  'a fixed measure of liquid shared among linked vessels', [
    G('Fluids', A('mercury', 'a fixed measure shared among columns: normalisation'), A('water', 'vessels that equalise or drain as pipes favour the low or the high'), A('honey', 'a pie of shares glazed in one pour: the ratios')),
    G('Containers', A('jar', 'a cell whose height is its ceiling B'), A('theatre seats', 'finitely many sites filled through two doors, one exciting and one inhibiting'), A('funnel', 'a broad input narrowed into a bounded range')),
    G('Light', A('sunlight', 'illumination that scales every reflectance alike'), A('beam', 'a window of sensitivity that slides with the background')),
    G('Instruments', A('ruler', 'a sliding window over a long ruler: the shift property'), A('stamp', 'a centre-surround stamp: centre plus surround')),
    G('Organic', A('root', 'gardens watered by their own growth: signal functions'), A('leaf', 'a winner that turns to the light while the rest fade')),
    G('Play', A('rubber sheet', 'springs on one shared sheet: each pushes up, all press down')),
  ], [
    C('finitely many excitable sites', 'jar', 'glass', 'c03:tubes',
      ['finitely many excitable sites', 'a row of thin glass tubes filled with mercury', 'c03.tubes', 'A caption: real cells are coupled; a faint web of threads between tubes is shown dashed, previewing that interaction (not better tubes) is the cure.']),
    C('ratios of a pattern', 'honey', 'honey', 'c03:pie',
      ['ratios of a pattern', 'slices of a pie under changing light', 'c03.pie', 'A caption: the pie is given; cells must compute it; a question mark over the pie points to the derivation scene.']),
    C('the shunting derivation', 'theatre seats', 'stone', 'c03:derive-1',
      ['the shunting derivation', 'seats in a theatre filled by two doors', 'c03.derive-1', 'A caption: sites are switched by inputs, not by choice; the usher is replaced by an arrow from the other doors labelled "rate proportional to their crowd".']),
    C('the Weber shift property', 'ruler', 'brass', 'c03:window',
      ['the Weber shift property', 'a sliding window over a long ruler', 'c03.window', 'A caption: the window width is not an extra assumption; it is computed from the equation, which is shown deriving the half-maximum point.']),
    C('signal functions decide what is stored', 'root', 'water', 'c03:gardens',
      ['signal functions decide what is stored', 'four gardens watered by their own growth', 'c03.gardens', 'A caption: STM can be reset, unlike growth; the beds are cleared and replanted to show reset. Political room labels appear only as small faded tags on the gate posts.']),
    C('normalisation of the total', 'mercury', 'mercury', 'c03:derive-1',
      ['the total activity of the network, bounded by B however bright the input', 'a fixed measure of mercury shared among linked columns', 'c03.derive-1-total', 'Mercury is conserved exactly; the network total only approaches B from below as input grows, and is not a stored quantity poured between cells.']),
  ]);
