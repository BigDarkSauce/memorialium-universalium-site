// w04 · The question that rewrites the answer: its metaphor palette (docs/rebuild/grossberg-study/11-PALACE-PLAN.md section 2; checked by
// js/core/cinema/metaphor.js). The proofs are in ../episodes/w04-rigor.js.
import { A, G, C, P } from './kit.js';

export default P('w04', 'A question is an input too: it is written into the memory it asks, unless the asker stands outside.',
  'wet clay that closes over a paw and keeps the mark of the reed that asked', [
    G('Marks', A('footprints', 'a picture pressed in, part by part'), A('rubber stamp', 'gives the same picture each time'), A('record groove', 'worn by the needle that reads it')),
    G('Earth and fire', A('mud', 'closes slowly over every mark'), A('tile', 'soft while wet, fixed once fired'), A('kiln', 'ends all learning at once')),
    G('Plants and tools', A('reed', 'touches one spot and leaves a mark'), A('wax tablet', 'can be smoothed and written again'), A('quill', 'cannot ask without writing')),
    G('Water', A('water', 'rises in every hollow by its size'), A('spring', 'answers from below when pressed'), A('dam', 'holds small water back')),
    G('Measures', A('gauge', 'shows how large a mark was'), A('hourglass', 'the pause between two questions')),
  ], [
    C('the shares of the traces', 'footprints', 'earth', 'w04:paw',
      ['the area of each hollow is that spot\'s part of the memory', 'a dog\'s print, one pad and four toes with pushed-up rims', 'w04.paw', 'Real clay does not close over by itself, and its hollows know nothing of one another.']),
    C('the question', 'reed', 'wood', 'w04:again',
      ['pressing the reed into one toe twice leaves only the mark of the reed', 'a cut reed with joints, pressed into the outer toe', 'w04.reed', 'A reed leaves its mark by force; in the machine the mark comes from two activities meeting.']),
    C('the answer', 'water', 'water', 'w04:outside',
      ['the water in a hollow is that spot\'s part of the answer', 'water that stands at one level in all five hollows', 'w04.water', 'Water in clay would seep in from the sides and stay; the answer passes in a moment.']),
    C('one spot\'s size before the questions', 'gauge', 'brass', 'w04:size',
      ['a hollow inside its ring has worn, a hollow beyond its ring has grown', 'four brass rings, each as large as the trace was', 'w04.gauge', 'The ring compares areas only; it does not say how a trace grew or shrank.']),
    C('a performer that no longer learns', 'tile', 'stone', 'w04:baked',
      ['a baked tile keeps its picture and cannot take another', 'a red fired tile beside a wet one', 'w04.tile', 'A fired tile lies still; the performer goes on sending its old picture to its neighbours.']),
  ]);
