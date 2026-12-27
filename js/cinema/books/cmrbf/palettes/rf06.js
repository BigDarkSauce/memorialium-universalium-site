// rf06 · Vectors, dot products and normalisation: its metaphor palette (docs/rebuild/cmrbf-study/01-PALACE-PLAN.md section 4; checked by js/core/cinema/metaphor.js).
// Each cast part names the planned scene it plays in, what maps to what, the proof its film's rigor file must provide
// (rf06-rigor.js PROOFS, id <film>.<scene>) and where the analogy breaks (Phase 2 breakShown, as in docs/rebuild/cmrbf-study/coverage).
import { A, G, C, P } from './kit.js';

export default P('rf06', 'A list of numbers is an arrow, and comparing arrows by angle ignores how long they are.',
  'a walker on stepping stones, a rod\'s shadow on a ruler, mercury shared among jars, ropes pulling a ring', [
    G('Water', A('stepping stones', 'moves added head to tail'), A('mercury', 'a shared total kept on one tray'), A('tray', 'the shared bound the jars stand on'), A('jar', 'one share with a brim')),
    G('Earth', A('measuring chain', 'the straight-line length of an arrow'), A('slate', 'components written as a list')),
    G('Optics', A('rod', 'an arrow whose shadow is a projection'), A('shadow', 'the dot product cast on a ruler'), A('ruler', 'the axis the shadow falls on'), A('stencil', 'one pattern masking another, a fuzzy AND'), A('lamp', 'the input shining through both stencils'), A('slit', 'an aperture that hides motion along a line'), A('pole', 'a striped edge seen through the slit')),
    G('Fibre', A('thread', 'a pull along one preferred direction'), A('post', 'one of eight directions a cell prefers')),
  ], [
    C('the two readings of a vector', 'stepping stones', 'stone', 'rf06:stones',
      ['the two readings of a vector', 'stepping stones across a pond and a chalk slate', 'rf06.stones', 'A third column of 100 numbers is chalked and the pond fades to black: there is no walk for it, only the arithmetic.']),
    C('the three lengths', 'measuring chain', 'iron', 'rf06:chain',
      ['the three lengths', 'a measuring chain across the pond', 'rf06.chain', 'A fourth "length" (the count of non-zero components) is tried: doubling the vector leaves it unchanged, and a chalk cross marks the failed scaling axiom.']),
    C('the dot product and cosine', 'rod', 'brass', 'rf06:shadow',
      ['the dot product and cosine', 'a brass rod\'s shadow on a ruler', 'rf06.shadow', 'The rod tilts backward and the shadow falls behind the ruler\'s start: a chalk minus sign is added, because a shadow has no negative length.']),
    C('normalisation and the shunting bound', 'mercury', 'mercury', 'rf06:tray',
      ['normalisation and the shunting bound', 'mercury shared among jars on one tray', 'rf06.tray', 'An empty pour: with all inputs zero the shares are undefined, and the jars stay empty while the formula 0/0 is crossed out; the network simply rests at zero.']),
    C('the fuzzy AND', 'stencil', 'light', 'rf06d2:stencils',
      ['the fuzzy AND', 'two brass stencils over a lamp', 'rf06d2.stencils', 'Brass stencils pass or block light in steps, but the fuzzy AND takes the smaller of two graded values; a stencil cannot hold a half-open hole as a number can.']),
    C('projection and the population vector', 'thread', 'thread', 'rf06d1:ring',
      ['projection and the population vector', 'ropes from eight posts pulling a brass ring', 'rf06d1.ring', 'One rope is cut on one side (clustered preferences) and the ring drifts off 30 degrees: the readout is biased when the posts are uneven.']),
    C('the aperture problem', 'slit', 'shadow', 'rf06d1:slit',
      ['the aperture problem', 'a slit over a striped pole', 'rf06d1.slit', 'A slit hides motion along the line, but a real eye also tracks the ends of the stripes, which the slit hides here; the true velocity needs a second edge or an end.']),
  ]);
