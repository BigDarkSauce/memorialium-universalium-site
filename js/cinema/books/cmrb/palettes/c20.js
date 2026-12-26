// c20 · Adaptively timed learning: its metaphor palette (docs/rebuild/cmrb-study/01-PALACE-PLAN.md section 4; checked by js/core/cinema/metaphor.js).
// Each cast part names the planned scene it plays in, what maps to what, the proof its film's rigor file must provide
// (c20-rigor.js PROOFS, id <film>.<scene>) and where the analogy breaks (the study's coverage map, docs/rebuild/cmrb-study/coverage).
import { A, G, C, P } from './kit.js';

export default P('c20', 'No clock ticks: a population of habituating cells at many rates rises and fades, and learning weights the ones active when the reward came.',
  'hourglasses of graded size started together', [
    G('Time pieces', A('hourglass', 'graded sizes started together: the spectrum of rates'), A('sundial', 'time cells marked hour by hour'), A('measuring chain', 'place cells marked step by step, beside the sundial')),
    G('Water', A('water wheel', 'fed through a leaking bucket: a habituatively gated cell'), A('bucket', 'the leak that sets each cell\'s rate'), A('tide', 'a rising tide that floods a gate at high water: the timed peak'), A('canal', 'water released ahead of time: the expected reward')),
    G('Gold and wood', A('gold', 'a timed shower of dust collected in pans: learning the weights'), A('sluice gate', 'cerebellar blocks worn by a teaching stream')),
    G('Tools', A('leash', 'a watchdog on a timed leash: holding the orienting system back'), A('bow', 'an archer who aims at once and releases on a count')),
    G('Fire', A('candle', 'burns down at its own rate, a clock with no ticks')),
  ], [
    C('the spectrum of rates', 'hourglass', 'sand', 'c20:graded-hourglasses',
      ['the spectrum of rates', 'hourglasses of graded size', 'c20.graded-hourglasses', 'Chip: real cells rise and fall; the hourglass shows only the timing and spread.']),
    C('habituatively gated signals', 'water wheel', 'water', 'c20d1:derivation-step-1',
      ['habituatively gated signals', 'water wheels fed through leaking buckets', 'c20d1.derivation-step-1', 'Chip: wheels have inertia but the equations do not; the chart is the computed truth.']),
    C('timed learning of the weights', 'gold', 'gold', 'c20d1:derivation-gated-1',
      ['timed learning of the weights', 'pans under the wheels collecting gold dust from a timed shower', 'c20d1.derivation-gated-1', 'Chip: gold is not conserved in the model; z_i approaches I_US. Values on screen come from the run listed.']),
    C('timed inhibition of reset', 'leash', 'iron', 'c20:watchdog',
      ['timed inhibition of reset', 'a watchdog on a timed leash', 'c20.watchdog', 'Chip: no dog in the brain; the orienting system is a population whose net input is the sum shown on the dial.']),
    C('cerebellar timing', 'sluice gate', 'root', 'c20:sluice-blocks',
      ['cerebellar timing', 'a dam with timed sluice blocks worn by a teaching stream', 'c20.sluice-blocks', 'Chip: LTD here looks like wear, but LTP restores unused blocks; and an inset shows the cone flash data as the source of the mGluR idea.']),
  ]);
