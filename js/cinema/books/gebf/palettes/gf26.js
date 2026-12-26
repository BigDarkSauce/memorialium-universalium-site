// gf26 · The genetic code: life as a formal system: its metaphor palette (docs/rebuild/gebf-study/01-PALACE-PLAN.md section 4; checked by js/core/cinema/metaphor.js).
// Each cast part names the planned scene it plays in, what maps to what, the proof its film's rigor file must provide
// (gf26-rigor.js PROOFS, id <film>.<scene>) and where the analogy breaks (Phase 2 breakShown, as in docs/rebuild/gebf-study/coverage).
import { A, G, C, P } from './kit.js';

export default P('gf26', 'Life copies a description and reads it with machines the description encodes.',
  'zippers, looms, jars', [
    G('Tools', A('zipper', 'complementary teeth: each base pairs with one'), A('loom', 'a machine reading its tape in threes'), A('punched card', 'the pattern card a copying loom weaves')),
    G('Waterworks, play and craft', A('spice rack', 'the codon table: sixty-four jars, shared spices'), A('jar', 'one codon and the amino acid it holds')),
    G('Organic', A('wax seal', 'a copy made through a double negative'), A('seed', 'a description that grows the machine that reads it'), A('cell', 'the place the loop of copying closes')),
    G('Fibre', A('thread', 'one strand of bases'), A('bead', 'one base of a strand'), A('necklace', 'a strand read as a string of beads')),
    G('Paper', A('scroll', 'the message read off and translated'), A('stamp', 'one codon stamped into one amino acid'), A('printing forme', 'a locked plate the same strand is read off again and again')),
  ], [
    C('pairing and replication', 'zipper', 'brass', 'gf26:zipper',
      ['pairing and replication', 'a zipper whose teeth pair one to one', 'gf26.zipper', 'An enzyme-shaped clamp is drawn in outline with the caption "the zipper does not zip itself: machinery not shown".']),
    C('translation', 'loom', 'thread', 'gf26:loom',
      ['translation', 'a loom reading a tape in threes', 'gf26.loom', 'Caption: "a cloth is a flat line; a protein folds, and the loom does not show folding".']),
    C('degeneracy', 'spice rack', 'glass', 'gf26:rack',
      ['degeneracy', 'a rack of sixty-four jars sharing spices', 'gf26.rack', 'A random rack beside it gives a different tally with the caption "our seeded comparison, not evolution\'s history".']),
    C('the self-encoding loop', 'punched card', 'thread', 'gf26d1:copying-loom',
      ['the self-encoding loop', 'a loom weaving its own pattern card', 'gf26d1.copying-loom', 'The facing mirrors show an infinite regress with the caption "a description that described its own description forever: the design avoids this by copying, not describing".']),
    C('typogenetics', 'bead', 'glass', 'gf26d2:beads',
      ['typogenetics', 'strands of beads read and rewritten', 'gf26d2.beads', 'The ledger\'s right column lights: "no folding, no regulation, no environment"; caption "a game that is a formal system, not a cell".']),
  ]);
