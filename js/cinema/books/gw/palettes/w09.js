// w09 · The brake from the side: its metaphor palette (docs/rebuild/grossberg-study/11-PALACE-PLAN.md section 2; checked by
// js/core/cinema/metaphor.js). The proofs are in ../episodes/w09-rigor.js.
import { A, G, C, P } from './kit.js';

export default P('w09', 'A brake driven by the cell itself lets go when the cell stops; a brake driven by the light does not.',
  'a wheel in a steady stream rings once and is held still by a side tank that the same stream fills', [
    G('Waterworks', A('wheel', 'turns as fast as it is driven, less its brake'), A('tank', 'fills, leaks, and presses by its level'), A('trough', 'brings the same water a moment later'), A('river', 'runs on whether the wheel turns or not')),
    G('Machines', A('brake', 'holds back what drives it, or what does not'), A('lever', 'turns a rise into a push'), A('throttle', 'sets how strong the stream is')),
    G('Light and way', A('lantern', 'a light that comes on and stays on'), A('nerve', 'brings the news by a short way and a long one')),
    G('Sounds', A('bell', 'sounds only over a certain speed'), A('chime', 'one stroke for one arrival'), A('echo', 'the same news, later')),
  ], [
    C('the cell that should say now', 'wheel', 'wood', 'w09:side',
      ['the cell\'s activity is the speed of the wheel, and it speaks while the speed is over the line', 'an undershot wheel turned by the way the cell has gone, a bell that rings over the line only', 'w09.wheel', 'A wheel stops at nought; the cell of the equations can sink below it.']),
    C('inhibition', 'brake', 'wood', 'w09:own',
      ['it holds back in proportion to what stands over a threshold', 'a wooden shoe on a lever, lifted off the rim until the water in the tank reaches the ring', 'w09.brake', 'A real shoe grips less at a slow rim; here only the push counts.']),
    C('the store of inhibition', 'tank', 'glass', 'w09:pair',
      ['it fills from its feed, leaks in proportion to its level, and presses by its level', 'a glass tank with a leaking tap: fed by the wheel in one waterworks, by the stream in the other', 'w09.tank', 'A cell keeps no water; its inhibition is a state that fades.']),
    C('the moment of now', 'bell', 'brass', 'w09:sixty',
      ['it sounds while the activity is over the threshold and at no other time', 'sixty small bells, each bright exactly while its own circuit runs over its line', 'w09.bell', 'A bell hums on after the stroke; the signal ends at the line.']),
  ]);
