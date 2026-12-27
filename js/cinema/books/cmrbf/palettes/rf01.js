// rf01 · Functions and the shapes a brain uses: its metaphor palette (docs/rebuild/cmrbf-study/01-PALACE-PLAN.md section 4; checked by js/core/cinema/metaphor.js).
// Each cast part names the planned scene it plays in, what maps to what, the proof its film's rigor file must provide
// (rf01-rigor.js PROOFS, id <film>.<scene>) and where the analogy breaks (Phase 2 breakShown, as in docs/rebuild/cmrbf-study/coverage).
import { A, G, C, P } from './kit.js';

export default P('rf01', 'A function is a rule with exactly one output per input, and a few shapes do all the work.',
  'water runs through canals and over weirs and lifts gates; sand piles into dunes', [
    G('Water', A('canal', 'a rule carrying each input to exactly one output'), A('trough', 'the output an input ends in'), A('weir', 'a threshold below which nothing passes'), A('sluice gate', 'a sigmoid lifting smoothly to a ceiling'), A('float', 'the level that lifts the gate')),
    G('Earth', A('stepping stones', 'doublings laid out one stride apart'), A('sand', 'a quantity that doubles at every stone'), A('sand dune', 'the Gaussian bump poured from one point'), A('funnel', 'the source a Gaussian heap spreads from'), A('trench', 'the inhibitory surround dug around a bump')),
    G('Tools', A('measuring chain', 'counting doublings, which is the logarithm'), A('ledge', 'the lip of a ring that keeps or spills activity')),
    G('House', A('shelf', 'the six shapes laid side by side')),
  ], [
    C('a function and composition', 'canal', 'water', 'rf01:canals',
      ['a function and composition', 'canals from numbered inlets ending in troughs, a second set leading on', 'rf01.canals', 'A trough fed by two canals is run backwards and the water cannot choose which canal to return to: a crossed chalk mark shows the inverse fails.']),
    C('exponential and logarithm', 'stepping stones', 'sand', 'rf01:stones',
      ['exponential and logarithm', 'sand doubling on each stepping stone', 'rf01.stones', 'The last stones crumble under impossible sand heights: a real quantity cannot double forever, so the picture stops at a ceiling (preview of saturation).']),
    C('threshold and the four fates', 'weir', 'stone', 'rf01:weir',
      ['threshold and the four fates', 'a stone weir and four lipped rings', 'rf01.weir', 'A caption notes the pools lose the water they spill, unlike a cell\'s signal; the runs are labelled numerical (RK4, dt = 0.01), checked in foundations episode 5.']),
    C('the sigmoid', 'sluice gate', 'iron', 'rf01:gate',
      ['the sigmoid', 'an iron sluice gate lifted by a float', 'rf01.gate', 'A bucket beside it fills and saturates without the slow start; a label: "saturating is not sigmoid".']),
    C('Gaussians and the hat', 'sand dune', 'sand', 'rf01d1:dunes',
      ['Gaussians and the hat', 'dunes poured from funnels, one ringed by a trench', 'rf01d1.dunes', 'A caption: real sand forms cones at its angle of repose; the Gaussian is the idealised dune, and negative values (the trench) are a convention.']),
  ]);
