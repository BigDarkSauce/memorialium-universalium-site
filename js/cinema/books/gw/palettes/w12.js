// w12 · The same sapling in two woods: its metaphor palette (docs/rebuild/grossberg-study/20-WAVE2-SYNTHESIS.md section 3; checked by
// js/core/cinema/metaphor.js). The proofs are in ../episodes/w12-rigor.js.
import { A, G, C, P } from './kit.js';

export default P('w12', 'What a small thing needs in order to stay is a share of the whole, not a height.',
  'one sapling is planted in a low wood and in a tall one, and the same law of competition runs in both', [
    G('Woods', A('sapling', 'small, and its fate hangs on its neighbours'), A('tree', 'its height is what it has gained'), A('canopy', 'crowns that take the light together'), A('shade', 'what the others leave'), A('trunk', 'laid end to end, trunks measure the whole wood')),
    G('Growing beds', A('sprout', 'one start, one fate'), A('garden bed', 'many starts side by side'), A('seedling', 'weak, and one of many')),
    G('Measures', A('plank', 'cut into shares of one length'), A('surveyor\'s stake', 'marks one sapling, wherever it is planted'), A('cord', 'pulled straight, it shows a fixed ratio')),
    G('Ground', A('slope', 'climbs up to a bend, then runs level'), A('terrace', 'the level part, where all earn the same')),
  ], [
    C('a small activity', 'sapling', 'leaf', 'w12:tall',
      ['the height of a tree is the activity of its cell at every moment of the run', 'a sapling between two trees whose trunks grow and shrink exactly as the law says', 'w12.sapling', 'A real tree that loses the light dries up standing; it does not shrink back.']),
    C('the share of the whole', 'plank', 'wood', 'w12:mark',
      ['the least of unequal trees is lost if its share is under one mark, however tall it stands', 'a plank of one length, cut where the shares meet, with an iron rod at the mark', 'w12.plank', 'The mark judges the least tree of a wood; a middle one may gain when the least is gone.']),
    C('what a unit earns', 'terrace', 'stone', 'w12:law',
      ['a tree gains share when it earns more per unit than the average of its wood, and loses share when it earns less', 'a stone slope that rises to the bend and is level after it, with three potted trees standing where their heights put them', 'w12.terrace', 'The slope is a graph: trees do not walk.']),
    C('a pattern that is kept', 'cord', 'thread', 'w12:frozen',
      ['trees that all stand past the bend keep their ratio for good', 'a cord from a peg in the ground that touches both tall tops from the first moment to the last', 'w12.cord', 'The ratio is kept only while both stand on the level part.']),
  ]);
