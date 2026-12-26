// rf23 · Visual pathways, maps and the laminar cortex: its metaphor palette (docs/rebuild/cmrbf-study/01-PALACE-PLAN.md section 4; checked by js/core/cinema/metaphor.js).
// Each cast part names the planned scene it plays in, what maps to what, the proof its film's rigor file must provide
// (rf23-rigor.js PROOFS, id <film>.<scene>) and where the analogy breaks (Phase 2 breakShown, as in docs/rebuild/cmrbf-study/coverage).
import { A, G, C, P } from './kit.js';

export default P('rf23', 'Cortex is a set of maps laid out by geometry and wired in layers.',
  'water through stone works, ink on a rubber sheet, brass needles on tiles', [
    G('Waterworks', A('canal', 'a pathway carrying signals'), A('aqueduct', 'the crossing at the chiasm'), A('sluice gate', 'the relay of the thalamus'), A('reservoir', 'V1 receiving both streams')),
    G('Optics and earth', A('rubber sheet', 'cortex stretched from the fovea'), A('funnel', 'the log-polar stretching'), A('compass needle', 'an orientation preference'), A('tile', 'one patch of cortex')),
    G('Workshop', A('tower', 'six storeys of the laminar circuit'), A('pump', 'priming feedback that cannot fire alone'), A('sieve', 'receptive fields growing level by level')),
    G('Ink', A('inkwell', 'the image drawn onto the sheet')),
  ], [
    C('the pathways', 'canal', 'water', 'rf23:canals',
      ['the pathways', 'canals and an X-shaped aqueduct', 'rf23.canals', 'Arrows are added running back up both canals: real streams are reciprocal, which canals never are.']),
    C('the map', 'rubber sheet', 'ink', 'rf23:sheet',
      ['the map', 'a rubber sheet drawn from a glass funnel', 'rf23.sheet', 'At the centre the sheet tears into a small hole marked ln 0: the map has no image of the exact fovea.']),
    C('orientation', 'compass needle', 'brass', 'rf23:needles',
      ['orientation', 'compass needles on tiles', 'rf23.needles', 'A chalk note: a needle turns to the field, a cell does not turn, it fires; the swing is our picture of firing.']),
    C('the laminar circuit', 'tower', 'stone', 'rf23d1:mill',
      ['the laminar circuit', 'a six-floor stone mill with a priming pump', 'rf23d1.mill', 'Chalk arrows show cortex wiring going up and down between every floor, which a one-way mill cannot have.']),
    C('growing fields', 'sieve', 'sand', 'rf23d2:sieves',
      ['growing fields', 'stacked sieves', 'rf23d2.sieves', 'A chalk note: real stages pick features, not only blur; the sieves show growth, not what is detected.']),
  ]);
