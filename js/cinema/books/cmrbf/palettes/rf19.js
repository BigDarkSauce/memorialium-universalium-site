// rf19 · The action potential: Hodgkin and Huxley: its metaphor palette (docs/rebuild/cmrbf-study/01-PALACE-PLAN.md section 4; checked by js/core/cinema/metaphor.js).
// Each cast part names the planned scene it plays in, what maps to what, the proof its film's rigor file must provide
// (rf19-rigor.js PROOFS, id <film>.<scene>) and where the analogy breaks (Phase 2 breakShown, as in docs/rebuild/cmrbf-study/coverage).
import { A, G, C, P } from './kit.js';

export default P('rf19', 'A positive feedback that is switched off by a slower negative one, again and again.',
  'turnstiles flipping, a cistern flooding through a sluice and draining, mousetraps springing and re-set, a bucket tipping, a marble leaping a fold', [
    G('Workshop', A('turnstile', 'a gate flipping open or shut'), A('mousetrap', 'snaps at threshold and needs resetting'), A('tipping bucket', 'fills, tips and starts again')),
    G('Water', A('cistern', 'the membrane level'), A('sluice gate', 'the sodium rush raising the level'), A('reservoir', 'the high level the spike aims for'), A('basin', 'the low level potassium drains to'), A('drain', 'the slow way back down')),
    G('Earth', A('sand', 'the folded slope of the phase plane'), A('marble', 'the state leaping between branches')),
    G('Fire', A('fuse cord', 'a burn travelling along the axon'), A('flint', 'a spark that lights only past threshold')),
  ], [
    C('gating variables', 'turnstile', 'brass', 'rf19:turnstiles',
      ['gating variables', 'banks of brass turnstiles', 'rf19.turnstiles', 'Each turnstile flickers at random while the counters stay smooth: the equations describe fractions of a crowd, a chalk note says single channels are noisy.']),
    C('the spike', 'sluice gate', 'water', 'rf19:sluice',
      ['the spike', 'a cistern with a sluice to a high reservoir and a drain to a low basin', 'rf19.sluice', 'A chalk hand steps the trace in coarse strides and the trace flies off the wall at 0.1 ms: the stepping rule, not the cistern, decides whether the computed spike survives.']),
    C('threshold and refractoriness', 'mousetrap', 'iron', 'rf19:traps',
      ['threshold and refractoriness', 'mousetraps re-set by a slow hand', 'rf19.traps', 'A slow, gentle push on a trap fails where a sharp one of the same size springs it; a chalk note: a membrane\'s threshold depends on how the input arrives, a trap\'s does not.']),
    C('firing rate', 'tipping bucket', 'wood', 'rf19:bucket',
      ['firing rate', 'a tipping bucket with a stop', 'rf19.bucket', 'At strong currents the bucket keeps tipping while the cell\'s swings stay below 0 mV, shrink and die near 155 μA/cm²: depolarisation block, which a bucket cannot show.']),
    C('the two-variable neuron', 'marble', 'sand', 'rf19d2:fold',
      ['the two-variable neuron', 'a glass marble on an S-folded sand slope', 'rf19d2.fold', 'A dotted fourth and fifth axis rise from the table: the real neuron has four variables, and the loop only resembles its spike in shape, a chalk note says so.']),
  ]);
