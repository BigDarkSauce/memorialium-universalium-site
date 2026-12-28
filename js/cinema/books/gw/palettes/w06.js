// w06 · The weakest span: its metaphor palette (docs/rebuild/grossberg-study/11-PALACE-PLAN.md section 1; checked by
// js/core/cinema/metaphor.js). The proofs are in ../episodes/w06-rigor.js.
import { A, G, C, P } from './kit.js';

export default P('w06', 'A link is weak through its rivals; a threshold drowns the rivals of the far future and moves the weak place to the end.',
  'a long bridge whose loaded middle hangs low, over a lake that rises and lifts the lowest loads away', [
    G('Crossings', A('rope bridge', 'spans that hang by what they carry'), A('plank', 'one step after another, in order'), A('post', 'a fixed place in a row'), A('stepping stones', 'the same order without links')),
    G('Water', A('reservoir', 'one level for every span at once'), A('float', 'pulls in air and rests on water'), A('flood', 'reaches the lowest things first'), A('gauge', 'a level read as a number')),
    G('Cordage', A('rope', 'carries a pull from end to end'), A('knot', 'a hook that holds the wrong thing too'), A('net', 'many ties from every point'), A('anchor', 'where the ends are held')),
    G('Measures', A('balance', 'two sides and the heavier sinks'), A('scales', 'a small difference made visible')),
  ], [
    C('a link of the list', 'rope bridge', 'wood', 'w06:list',
      ['the lower a span hangs, the weaker the link between its two words', 'nine plank spans between ten pairs of posts', 'w06.bridge', 'A real span hangs low because it is long or loaded; a link is only a share of a whole.']),
    C('the rivals of a link', 'float', 'glass', 'w06:rivals',
      ['one float for every wrong word, as low as the trace has faded when that word comes', 'blown glass floats on lines under every span, blue for earlier words, orange for later ones', 'w06.float', 'Floats on one line share its pull; rivals add up whatever they hang on.']),
    C('the threshold', 'reservoir', 'water', 'w06:lake',
      ['what the water reaches no longer counts', 'one lake rising over the bed, lifting the lowest floats first', 'w06.lake', 'Water lifts a float by degrees; a threshold also trims the signals that stay above it.']),
    C('first link against last', 'balance', 'brass', 'w06:ends',
      ['the stronger of the two spans sinks', 'a brass balance with a coil of rope for each of the two spans', 'w06.balance', 'A balance compares weights; here it compares two shares that have no weight.']),
  ]);
