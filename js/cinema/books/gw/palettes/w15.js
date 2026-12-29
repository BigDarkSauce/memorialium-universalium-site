// w15 · Four boats and a walker on the quay: its metaphor palette (docs/rebuild/grossberg-study/phase3/p1976b.md; checked by js/core/cinema/metaphor.js).
// The proofs are in ../episodes/w15-rigor.js.
import { A, G, C, P } from './kit.js';

export default P('w15', 'A sorting that learns lies near its last visitors, so the order of visits can keep it from rest.',
  'a walker goes from bollard to bollard and hauls the nearest boat a part of the way; the caps show whose each bollard is now', [
    G('What is sorted', A('quay', 'a row with two ends: neighbours are alike'), A('bollard', 'stands fast; only its owner can change'), A('basin', 'holds the row in a half round')),
    G('What moves', A('boat', 'lies near the last places it was hauled to'), A('rope', 'pulls one boat, never two'), A('oar', 'laid in: the boats do not move themselves'), A('plank', 'overlaps the next, as neighbour patterns do')),
    G('Who calls', A('walker', 'chooses the order of the visits, nothing else'), A('water', 'lets a boat slide and keeps no trace'), A('oilskin', 'a coat for a wet quay: the walker is a visitor, not a cell')),
    G('The record', A('slate', 'keeps the caps of every round'), A('chalk', 'marks the border between two boats')),
  ], [
    C('the weights of a cell', 'boat', 'wood', 'w15:average',
      ['the weights are a fading average of the patterns the cell has won', 'a boat hauled a fixed part of the way toward each caller lies at the fading average of its callers', 'w15.average', 'A real boat drifts, and ropes have a length; here only the part of the way counts.']),
    C('a pattern to be sorted', 'bollard', 'iron', 'w15:round',
      ['a pattern belongs to the cell with the largest signal, so it can change cells without being shown', 'its cap has the colour of the boat that would come now, and changes when a boat is hauled', 'w15.caps', 'A real bollard belongs to nobody; the painted caps are ours.']),
    C('the practice of a pattern', 'rope', 'thread', 'w15:turn',
      ['the winner alone learns, so the last visitors decide where the borders lie', 'the rope hauls one boat; after a round up and a round down the borders lie elsewhere', 'w15.turned', 'A rope can only pull one boat because we tie it to one; in the paper the choice does that.']),
    C('patterns in tight groups', 'quay', 'stone', 'w15:folds',
      ['if products inside a group beat all products between groups, no pattern ever changes its cell', 'bollards in four tight groups keep their caps in every order of visits', 'w15.folds', 'The condition is about products of patterns, not about metres on a quay.']),
  ]);
