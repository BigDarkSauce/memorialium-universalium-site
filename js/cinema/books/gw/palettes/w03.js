// w03 · Three bowls, no visitor: its metaphor palette (docs/rebuild/grossberg-study/11-PALACE-PLAN.md section 2; checked by
// js/core/cinema/metaphor.js). The proofs are in ../episodes/w03-rigor.js.
import { A, G, C, P } from './kit.js';

export default P('w03', 'A group that only talks to itself blends its memories into one, or freezes them; one number says which.',
  'channels in sand that running water makes alike, unless the bed bakes before', [
    G('Vessels', A('bowl', 'holds what a cell has now'), A('pitcher', 'pours a picture from outside'), A('basin', 'one of several that share one water')),
    G('Waterways', A('canal', 'a way whose width is worn by what runs in it'), A('water', 'what goes round and digs'), A('silt', 'what fills an unused way'), A('reservoir', 'the whole amount, shared out')),
    G('Weather', A('wind', 'fills every channel at one rate'), A('drought', 'the water gone before the work is done'), A('rain', 'would be a visitor')),
    G('Earth and fire', A('sand', 'takes any shape and keeps none'), A('mud', 'keeps the last shape it had'), A('kiln', 'makes a shape final, right or wrong')),
    G('Measures', A('balance', 'two sides, and only which one sinks'), A('footprints', 'marks an onlooker could read')),
  ], [
    C('the activity of a cell', 'bowl', 'earth', 'w03:bowls',
      ['the height of the water in a bowl is the cell\'s part of all the activity', 'three thrown clay bowls with water at three levels', 'w03.bowl', 'Water cannot climb out of one bowl into the next without a pump; activity is made anew at every step.']),
    C('the shares of the traces', 'canal', 'stone', 'w03:blend',
      ['the width of a channel is its share of what its bowl sends out', 'six channels of packed sand, two from every bowl, ending at one width', 'w03.canal', 'A real channel can widen without another growing narrower; shares always add up to one.']),
    C('the number sigma', 'balance', 'brass', 'w03:sigma',
      ['the side that sinks says whether the group forgets or freezes', 'a brass balance: twice the leak against twice the gain and the wind', 'w03.balance', 'A balance leans more for more weight; for the end of the group only the side matters.']),
    C('a frozen pattern', 'mud', 'earth', 'w03:frozen',
      ['a bed that dries before it is level keeps the marks it has at that moment', 'a bed that dries, darkens and cracks round channels that keep their widths', 'w03.mud', 'Dry mud can be wetted again; here the water is gone for good unless somebody pours.']),
    C('a steady input', 'pitcher', 'earth', 'w03:visitor',
      ['the thicker the stream over a bowl, the larger its part of the picture', 'three jugs on posts pouring streams of three widths', 'w03.pitcher', 'A jug runs empty; the theorem needs a picture that never stops for good.']),
  ]);
