// w14 · Two pits in one wet sand: its metaphor palette (docs/rebuild/grossberg-study/phase3/p1975b.md; checked by js/core/cinema/metaphor.js).
// The proofs are in ../episodes/w14-rigor.js.
import { A, G, C, P } from './kit.js';

export default P('w14', 'When the brakes come late, the field keeps the sum of what it sees now and what it saw before.',
  'two pits in one tank of wet sand are bailed by the bucket; each one lowers the water under the other, but late, and the sand stays low after the bailing stops', [
    G('Two pits', A('pit', 'one side of the contest'), A('bucket', 'its load is how active that side is'), A('windlass', 'lifts again and again'), A('rope', 'lets the bucket down to the water')),
    G('One wet bed', A('sand', 'lets the drop through, but slowly'), A('water', 'stands lower where both draw')),
    G('What holds it', A('tank', 'cut open, so the inside is seen'), A('post', 'carries the windlass over the pit'), A('chute', 'carries the water away, so nothing comes back')),
    G('Reckoning', A('peg', 'above it loads grow, below it they shrink'), A('ribbon', 'two terms laid end to end'), A('slate', 'keeps the red mark in its place'), A('chalk', 'writes the rates')),
  ], [
    C('the activity of a side', 'bucket', 'glass', 'w14:glance',
      ['the same two loads end at different shares when the brakes differ', 'two buckets with equal loads at first, that end at two different loads', 'w14.glance', 'No bucket lifts more because its water stands higher; that hand is added by us.']),
    C('the brake that comes late', 'sand', 'stone', 'w14:late',
      ['the brake follows the load at the rate E and outlasts it', 'the water table under the other pit, that sinks late and stays low', 'w14.late', 'In real sand the first pit too would fill slowly, and the drop spreads by diffusion.']),
    C('the kept sum', 'ribbon', 'chalk', 'w14:strips',
      ['the logarithm of the loads plus the difference of the brakes over E never changes', 'two strips end to end: one gives length to the other, and the end stays', 'w14.sum', 'Only for equal strengths, a straight signal, one rate E, and no orders from outside.']),
    C('where growth turns to loss', 'peg', 'brass', 'w14:rule',
      ['a load grows while the water stands above the mark and shrinks below it', 'a brass peg at one unit of depth, and the loads that grow or shrink', 'w14.peg', 'Real sand has no such level; the peg stands for the ceiling and the decay of the cells.']),
  ]);
