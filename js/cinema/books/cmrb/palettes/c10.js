// c10 · Conscious seeing and invariant recognition: its metaphor palette (docs/rebuild/cmrb-study/01-PALACE-PLAN.md section 4; checked by js/core/cinema/metaphor.js).
// Each cast part names the planned scene it plays in, what maps to what, the proof its film's rigor file must provide
// (c10-rigor.js PROOFS, id <film>.<scene>) and where the analogy breaks (the study's coverage map, docs/rebuild/cmrb-study/coverage).
import { A, G, C, P } from './kit.js';

export default P('c10', 'To learn an object from many views, the brain must know when the views belong together: a shroud of attention over one surface holds them together, and its collapse says the object changed.',
  'a glowing cloth that settles on one shape and is lifted to reset', [
    G('Fibres', A('shroud', 'a cloth of attention fitted to one surface'), A('thread', 'beads threaded while the thread is held: views bound to one object'), A('bead', 'each bead a view of the same object')),
    G('Wax and maps', A('wax seal', 'a view category pressed once per view'), A('map', 'an invariant category kept on one table')),
    G('Fire', A('lantern', 'a view integrator that stays lit after the match goes out'), A('candle', 'salient corners snuffed after each visit')),
    G('Acoustics', A('bell', 'two towers ringing in step: seeing and knowing')),
    G('Glass and paper', A('lens', 'moving over a pinned sheet: remapping before the eye lands'), A('tracing paper', 'the pinned sheet the lens moves over')),
    G('Vessels', A('lid', 'lifted when the shroud collapses: the reset of view binding'), A('jar', 'views collected into one container while the lid is down')),
  ], [
    C('the attentional shroud', 'shroud', 'thread', 'c10:shroud',
      ['the attentional shroud', 'a glowing cloth settling on one of two lit shapes', 'c10.shroud', 'Caption: the shroud is an activity pattern in parietal cortex whose total is bounded by shunting competition; the cloth\'s fixed size is only a hint of normalization.']),
    C('view-to-object binding', 'thread', 'thread', 'c10:beads',
      ['view-to-object binding', 'beads threaded while the thread is held', 'c10.beads', 'Caption: the hand stands for a surface-shroud resonance, not a choice; binding is gated by where attention rests, before any concept exists.']),
    C('shroud-gated reset', 'lid', 'iron', 'c10:reset-lid',
      ['shroud-gated reset', 'a held lid on a reset spring', 'c10.reset-lid', 'Caption: the reset stage is a population receiving many inhibitory inputs and sending many outputs, not one hammer.']),
    C('seeing and knowing in synchrony', 'bell', 'brass', 'c10:two-towers',
      ['seeing and knowing in synchrony', 'two bell towers ringing in step', 'c10.two-towers', 'Caption: whether a feature-category resonance alone counts as conscious knowing is not settled here.']),
  ]);
