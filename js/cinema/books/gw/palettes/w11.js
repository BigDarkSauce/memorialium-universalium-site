// w11 · Two bubbles on one pipe: its metaphor palette (docs/rebuild/grossberg-study/20-WAVE2-SYNTHESIS.md sections 1 and 2; checked by
// js/core/cinema/metaphor.js). The proofs are in ../episodes/w11-rigor.js.
import { A, G, C, P } from './kit.js';

export default P('w11', 'Cells that share one field trade with each other, and the one with the larger signal per unit of itself gains.',
  'two bubbles joined by a pipe pass air until they press alike, and the small one empties into the large one', [
    G('Films and skins', A('soap bubble', 'its size is what it holds, and its pressure what it loses by'), A('soap film', 'pulls alike at every size, so a tight curve presses harder'), A('balloon', 'a skin whose pressure rises, falls and rises again'), A('rubber band', 'pulls harder the more it is stretched')),
    G('Pipes', A('pipe', 'one way for all that is traded'), A('tap', 'keeps two rivals apart, or lets them trade'), A('valve', 'opens a road and chooses no direction')),
    G('The wall', A('slate', 'where heights are set side by side'), A('rod', 'one level of loss for all'), A('thread', 'draws the gain at every size'), A('chalk', 'writes the size of each')),
    G('Things that keep or lose their total', A('candle', 'must burn fast enough to stay alight'), A('seedling', 'too small a start dies'), A('marble', 'rests in one of two places')),
  ], [
    C('a cell in the field', 'soap bubble', 'glass', 'w11:skins',
      ['the size of a cell is the volume of its bubble at every moment of the run', 'clear caps of film on brass rims whose volumes follow the law', 'w11.size', 'A pipe keeps its air, while a field makes and loses its total.']),
    C('minus the signal per unit', 'soap film', 'glass', 'w11:open',
      ['the one with the higher pressure loses, as the one with the lower signal per unit loses share', 'a small tightly curved film that empties itself into a wide one', 'w11.film', 'Below half a ball the pressure turns, and a shallow cap is left over.']),
    C('gain and loss per unit', 'slate', 'stone', 'w11:trade',
      ['all cells lose alike per unit, so only the signal per unit moves the shares', 'two columns of different height under one rod before a slate', 'w11.ledger', 'The rod itself moves as the sizes change; the picture holds it at the start.']),
    C('the size a cell finds', 'rod', 'brass', 'w11:whole',
      ['where the gain per unit crosses the loss a cell alone stands still', 'a brass rod laid across a hill of thread, crossed at two places', 'w11.rests', 'With several cells there is no such single threshold for the total.']),
  ]);
