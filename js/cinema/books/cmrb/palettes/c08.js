// c08 · Attention and the ART Matching Rule: its metaphor palette (docs/rebuild/cmrb-study/01-PALACE-PLAN.md section 4; checked by js/core/cinema/metaphor.js).
// Each cast part names the planned scene it plays in, what maps to what, the proof its film's rigor file must provide
// (c08-rigor.js PROOFS, id <film>.<scene>) and where the analogy breaks (the study's coverage map, docs/rebuild/cmrb-study/coverage).
import { A, G, C, P } from './kit.js';

export default P('c08', 'Expectations modulate, they do not create: top-down signals excite what they predict and inhibit the rest, so learning happens only in resonance with real input.',
  'a balance that tips only when weights from both sides agree', [
    G('Weights', A('balance', 'two against one: matched features win the pan'), A('stone', 'a weight laid on one side')),
    G('Instruments', A('violin string', 'a tuned string waiting for its own note'), A('organ pipe', 'a stop held open by volition: imagery'), A('tuning fork', 'struck alone it only hums, struck with its note it sings')),
    G('Granular and stone', A('sand', 'a drift that takes any shape: perceiving anything'), A('stele', 'a carved name: recognising what was learned'), A('footprints', 'fast learning in wet clay beside a stone path')),
    G('Fire and light', A('sunlight', 'focused through a lens it ignites only where it lands'), A('lens', 'concentrates attention on one patch'), A('straw', 'dry tinder that catches only under the focused spot'), A('ash', 'a library whose returns desk has burned: the case of HM')),
    G('Architecture', A('door', 'an expectation that can open a door but never walk through it')),
  ], [
    C('the ART Matching Rule', 'balance', 'brass', 'c08:balances',
      ['the ART Matching Rule', 'a row of brass balances counting weights', 'c08.balances', 'Caption: the brain\'s balance is a shunting membrane whose sums saturate, and the match case adds synchronous amplification that a scale cannot show.']),
    C('resonance drives learning', 'violin string', 'brass', 'c08:tuned-strings',
      ['resonance drives learning', 'tuned strings waiting for their note', 'c08.tuned-strings', 'Note: a real expectation is learned and specific to a category, and its suppressive half is an active off-surround, not a resting hand.']),
    C('volitional imagery', 'organ pipe', 'brass', 'c08:organ-stop',
      ['volitional imagery', 'a pipe organ with a stop held open', 'c08.organ-stop', 'Caption: no organist plays this organ; the lever is a basal ganglia gate driven by other circuits, and many caveats qualify the vision-audition asymmetry.']),
    C('recognition of the learned', 'stele', 'stone', 'c08:drifts',
      ['recognition of the learned', 'sand drifts and a carved name stone', 'c08.drifts', 'A caption notes that in the brain the stone does not watch the sand: recognition arises in a resonance with the features (cluster T), and the stone\'s pattern is learned, not carved.']),
    C('focused attention ignites a resonance', 'sunlight', 'light', 'c08d3:art-matching',
      ['focused attention ignites a resonance', 'sun and lens over dry straw', 'c08d3.art-matching', 'A caption: resonance consumes nothing; when the lens moves away the straws return to unburned, marking reversibility.']),
    C('fast learning of rare events', 'footprints', 'sand', 'c08:rare-events',
      ['fast learning of rare events', 'footprints in wet clay beside a stone path', 'c08.rare-events', 'A note that real memory is not a surface but distributed weights, and that the lamp stands for resonance, which is earned by matching, not shone at will.']),
  ]);
