// w13 · Two crystals in one jar: its metaphor palette (docs/rebuild/grossberg-study/phase3/p1975a.md; checked by js/core/cinema/metaphor.js).
// The proofs are in ../episodes/w13-rigor.js.
import { A, G, C, P } from './kit.js';

export default P('w13', 'What two rivals share cancels from their ratio, so the shape of the signal says whether the place alone counts or place times start.',
  'two crystals grow on threads in one closed jar; the water grows weak, the float sinks, and one crystal dissolves while the other takes all', [
    G('Two crystals in a jar', A('crystal', 'grows on what the other loses, and keeps its angles'), A('seed', 'the size with which it begins'), A('thread', 'holds a seed in its place'), A('jar', 'closed, so the store is one'), A('lid', 'nothing is added from outside')),
    G('The shared water', A('float', 'one reading for both: the toll'), A('water', 'what one takes up the other cannot have')),
    G('A cool side', A('ice', 'the nearer to it, the better the place'), A('tray', 'holds the melting block')),
    G('Reckoning', A('slate', 'the two gains against one toll'), A('chalk', 'strikes out what stands in both lines'), A('name tag', 'the weight of a place, written down')),
  ], [
    C('two rivals for one store', 'crystal', 'wax', 'w13:straight',
      ['with a straight signal the heavier weight is left alone, whatever the two starts', 'crystals whose width is their size, while one outgrows the other in the shared water', 'w13.straight', 'A real crystal feeds through its faces and does not draw in proportion to its width.']),
    C('what both pay alike', 'float', 'glass', 'w13:ratio',
      ['the loss per unit of size is one number for both, so it cancels from their ratio', 'one float in the one water, sinking as the toll rises', 'w13.toll', 'A real float shows how dense the water is; no toll is taken from a crystal by its own size.']),
    C('the weight of a place', 'ice', 'ice', 'w13:flip',
      ['with a squared signal the larger product of weight and start is left', 'a block of ice at the second crystal\'s side, and the second wins only from .25 on', 'w13.product', 'Cool water makes more alum settle; that it multiplies the pull by 1.2 is our choice.']),
    C('two that stand side by side', 'thread', 'thread', 'w13:stand',
      ['a rest of two with equal products is undone by the smallest difference', 'two crystals on their threads at rest, until one gets a thousandth more', 'w13.breath', 'Real crystals of this size would stand side by side for a very long time.']),
  ]);
