// w10 · The second floor: its metaphor palette (docs/rebuild/grossberg-study/11-PALACE-PLAN.md section 2; checked by
// js/core/cinema/metaphor.js). The proofs are in ../episodes/w10-rigor.js.
import { A, G, C, P } from './kit.js';

export default P('w10', 'Two orders over the same places cannot be laid in one plane without meeting; a second level takes the crossing out.',
  'waves run from springs along canals to three lamps; flat canals share every crossing, until one is carried over the other', [
    G('Waterworks', A('canal', 'its length decides when the wave comes'), A('aqueduct', 'carries one water over another'), A('spring', 'where every wave begins'), A('well', 'a shaft that leads only down')),
    G('Ways', A('bridge', 'passes over without meeting'), A('crossroads', 'where what comes may turn into any road'), A('railway', 'needs a bridge where two lines cross')),
    G('Buildings', A('floor', 'a whole level laid over another'), A('stair', 'joins one level to the next'), A('pillar', 'holds the upper level clear'), A('lighthouse', 'lit when the wave comes in')),
    G('Growing things', A('branch', 'near the trunk or far from it'), A('leaf', 'the surface that catches'), A('trellis', 'rows that lie, rows that stand')),
  ], [
    C('a path that decides when', 'canal', 'chalk', 'w10:cross',
      ['a signal at one speed arrives after a time in proportion to the length of its path, and shares every crossing', 'canals between banks of pale stone, each as long as the plan says, their banks open where two cross', 'w10.canal', 'Water thins out at a fork; the signal goes whole into each branch.']),
    C('the second level', 'aqueduct', 'stone', 'w10:lift',
      ['two paths can cross without meeting when one passes over the other', 'an iron trough on stone piers, clear of both canals under it', 'w10.aqueduct', 'An aqueduct needs a high spring; a fibre can rise again.']),
    C('a layer', 'floor', 'glass', 'w10:floor',
      ['rows on one level and columns on the other, joined only downward, give each start its own order', 'three troughs lying over three canals, with a glass shaft at each of nine crossings', 'w10.floor', 'In a real sheet fibres run both up and down between layers.']),
    C('the weight of a far branch', 'leaf', 'leaf', 'w10:fan',
      ['surface that grows as the signal fades makes every distance count the same', 'leaves whose surface grows from the lowest pair of branches to the highest', 'w10.leaf', 'The rats\' cells made far contacts stronger; larger surface was the idea of 1964.']),
  ]);
