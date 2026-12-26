// c09 · Learning categories: the ART cycle: its metaphor palette (docs/rebuild/cmrb-study/01-PALACE-PLAN.md section 4; checked by js/core/cinema/metaphor.js).
// Each cast part names the planned scene it plays in, what maps to what, the proof its film's rigor file must provide
// (c09-rigor.js PROOFS, id <film>.<scene>) and where the analogy breaks (the study's coverage map, docs/rebuild/cmrb-study/coverage).
import { A, G, C, P } from './kit.js';

export default P('c09', 'A category is a learned seal: bottom-up its impression is matched, top-down it presses its expectation back, and an alarm resets it when the fit falls below vigilance.',
  'a seal pressed, compared and either resealed or set aside', [
    G('Wax and gold', A('wax seal', 'a category\'s learned weights pressed into wax'), A('signet ring', 'the prototype that presses its expectation back'), A('candle', 'warmth that lets wax take a new impression: learning while active')),
    G('Weights', A('balance', 'the alarm balance: vigilance times input against the matched pattern'), A('fulcrum', 'vigilance, slid along the beam by match tracking'), A('sand', 'the input poured into one pan')),
    G('Fluids and wind', A('mercury', 'a fixed measure shared among cups: normalisation'), A('weathervane', 'iron vanes turning in a marked wind: the dot product'), A('smoke', 'shows the direction of the wind each vane is compared with')),
    G('Acoustics', A('bell', 'quick peals for agreement, slow tolls for reset')),
    G('Locks', A('lock', 'a key tried, refused, and the next key tried: the search cycle'), A('key', 'a category that fits the input or is set aside')),
  ], [
    C('instar and outstar learning', 'wax seal', 'wax', 'c09:seals',
      ['instar and outstar learning', 'wax seals warmed by a candle', 'c09.seals', 'A note: weights are not moved by heat but by correlated pre- and postsynaptic activity, and the multiplication by signals happens in transmission, not in the wax.']),
    C('the dot product choice', 'weathervane', 'iron', 'c09:dot-product',
      ['the dot product choice', 'iron vanes in a smoke-marked wind', 'c09.dot-product', 'Caption: in the brain the vector has hundreds of components and the competition that picks the winner is a recurrent network (cluster M), not a bell.']),
    C('the ART search cycle', 'lock', 'iron', 'c09:cycle',
      ['the ART search cycle', 'a locksmith\'s door with a sand balance alarm', 'c09.cycle', 'Caption: keys are not tried in a queue; the next category wins because the total activity freed by the reset flows to it (cluster R), and fit is graded, not lock-and-key.']),
    C('vigilance', 'fulcrum', 'brass', 'c09:vigilance',
      ['vigilance', 'the sand-and-stone alarm balance with a sliding fulcrum', 'c09.vigilance', 'Caption: rho is a gain on synapses into the orienting system, set chemically (acetylcholine), not a moving fulcrum; the counts are numbers of active features only for binary inputs.']),
    C('contrast enhancement and normalisation', 'mercury', 'mercury', 'c09:mercury-cups',
      ['contrast enhancement and normalisation', 'a fixed measure of mercury shared among cups', 'c09.mercury-cups', 'Caption: in real cells the bound comes from the membrane\'s saturation and the off-surround, not from a fixed amount of fluid, and spiking networks only approximate these signal laws.']),
  ]);
