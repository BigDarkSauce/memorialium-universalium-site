// gf25 · Information, codes and description length: its metaphor palette (docs/rebuild/gebf-study/01-PALACE-PLAN.md section 4; checked by js/core/cinema/metaphor.js).
// Each cast part names the planned scene it plays in, what maps to what, the proof its film's rigor file must provide
// (gf25-rigor.js PROOFS, id <film>.<scene>) and where the analogy breaks (Phase 2 breakShown, as in docs/rebuild/gebf-study/coverage).
import { A, G, C, P } from './kit.js';

export default P('gf25', 'Information is the size of a choice; a description is as long as its shortest program.',
  'gates, chutes, bells, presses', [
    G('Building', A('labyrinth', 'each gate halves the remaining choice: one bit'), A('gate', 'a yes-or-no question'), A('funnel', 'a prefix tree of codewords')),
    G('Earth', A('sand', 'a codeword taking a share of the chute'), A('salt', 'redundancy added so errors show')),
    G('Tools', A('balance', 'surprise weighed against entropy'), A('printing press', 'description length: the shortest plate'), A('scale', 'measuring the average codeword length')),
    G('Fragile', A('bell', 'a parity check that rings on an error'), A('glass', 'a channel that can crack one bit')),
    G('Workshop', A('jukebox', 'a message picked out by a short code'), A('gramophone record', 'a message and its decoder together')),
  ], [
    C('bits', 'labyrinth', 'stone', 'gf25:gates',
      ['bits', 'a labyrinth of gates, each halving the paths', 'gf25.gates', 'Caption at the jukebox: "six bits choose a room; what the room means depends on who reads the map".']),
    C('Kraft and Huffman', 'sand', 'sand', 'gf25:chute',
      ['Kraft and Huffman', 'sand poured into a branching chute', 'gf25.chute', 'A leaf placed below another blocks the sand; caption "not a prefix code: the chute clogs".']),
    C('entropy', 'balance', 'brass', 'gf25d1:balance',
      ['entropy', 'a balance weighing surprise', 'gf25d1.balance', 'A smudged ink letter is still read; caption: "redundancy is waste for storage, armour for noise".']),
    C('Hamming codes', 'bell', 'glass', 'gf25d2:bells',
      ['Hamming codes', 'glass bells ringing on a flipped bit', 'gf25d2.bells', 'Two beads darken; the bells name a third bead wrongly; caption "corrects one error, misleads on two".']),
    C('Kolmogorov complexity', 'printing press', 'iron', 'gf25d3:press',
      ['Kolmogorov complexity', 'a printing press with the shortest plate', 'gf25d3.press', 'A lever labelled "compute K" jams with the caption "no machine computes the shortest forme".']),
  ]);
