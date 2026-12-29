// w18 · The oil lamp that is early, then late again: its metaphor palette (docs/rebuild/grossberg-study/20-WAVE2-SYNTHESIS.md section 8; checked by
// js/core/cinema/metaphor.js). The proofs are in ../episodes/w18-rigor.js.
import { A, G, C, P } from './kit.js';

export default P('w18', 'A store that is drained makes the peak early; a supply that follows the flash itself makes it late again.',
  'the oil sinks under a rising wick, so the flame is over its top early; where the pump quickens with the wick, the top comes later again', [
    G('A lamp', A('lamp', 'one cell with its store'), A('wick', 'as high as the light is strong'), A('flame', 'the answer: wick times oil'), A('oil', 'the store, drained by what it feeds'), A('glass', 'lets the level be read')),
    G('Clockwork', A('spring', 'drives the pump at one pace'), A('pump', 'refills what was burnt'), A('gear', 'turns faster when the brake lifts'), A('brake', 'lifted by the wick, it lets the supply follow the light')),
    G('Light', A('glow', 'the steady light of a room'), A('flash', 'a short light on top of it')),
    G('Measuring', A('slate', 'the scale of time'), A('peg', 'one flame\'s highest moment')),
  ], [
    C('the answer of the cell', 'flame', 'fire', 'w18:flash',
      ['the height of the flame is wick times oil at every moment of the flash', 'a flame over a ring-shaped wick that sinks while the wick still rises', 'w18.flame', 'A real flame does not grow in proportion to the oil in a cup.']),
    C('the store', 'oil', 'wax', 'w18:settle',
      ['the store sinks to the level at which as much comes in as is used', 'oil in a glass cup at the wick, sinking when the wick is turned up', 'w18.oil', 'In the real lamp the excess ran over the wick and did not depend on a level.']),
    C('the time of the peak', 'peg', 'gold', 'w18:again',
      ['the peg stands at the moment at which the flame was highest', 'six pegs on a slate, one over each lamp, set as a brass bar passes', 'w18.peg', 'The times are the model\'s; the turtle\'s were read by eye.']),
    C('a supply that follows the flash', 'brake', 'iron', 'w18:fit',
      ['the more the supply follows the flash, the later the peak in a bright room', 'a rod from the wick that lifts the brake of the clockwork', 'w18.rod', 'No Carcel lamp had such a rod; it is our addition.']),
  ]);
