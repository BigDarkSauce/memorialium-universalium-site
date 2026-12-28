// w16 · Three crusts on one reef stone: its metaphor palette (docs/rebuild/grossberg-study/20-WAVE2-SYNTHESIS.md section 6.2; checked by
// js/core/cinema/metaphor.js). The proofs are in ../episodes/w16-rigor.js.
import { A, G, C, P } from './kit.js';

export default P('w16', 'In a ring of rivals the next leader is the one that covers the present leader, and each reign is longer than the last.',
  'three crusts overgrow each other in a ring on one stone, and every one that rules is overgrown in its turn', [
    G('Living crusts', A('crust', 'thin, alive, and spreading at its edge'), A('rim', 'the raised edge that advances over a rival'), A('sponge', 'one of the three rivals'), A('coral reef', 'a place where room is what all fight for')),
    G('The shore', A('boulder', 'one stone, one room for all three'), A('tide pool', 'keeps the stone wet and the crusts alive')),
    G('Time laid out', A('sand', 'laid in a strip as long as a reign'), A('slate', 'its rungs measure how deep a rival sinks'), A('thread', 'the deeper the fall, the longer the climb'), A('rod', 'the mark that the columns come nearer to')),
    G('Signs and tools', A('screw', 'holds one rival back, and no other'), A('marble', 'the lead, rolling from one to the next'), A('plank', 'one length of room, and what is laid on it')),
  ], [
    C('an activity', 'crust', 'chalk', 'w16:stone',
      ['the part of the stone a crust covers is its activity at every moment of the run', 'three lobed sheets with raised rims on a wet stone, whose areas are read from the law', 'w16.crust', 'The law has three numbers and no places; a real crust is a patch with edges.']),
    C('the next leader', 'rim', 'chalk', 'w16:edge',
      ['of the two small rivals only the one that covers the leader grows at its edge', 'the pale rim of crust 3 advancing over crust 1 while crust 1 closes over crust 2', 'w16.rim', 'On a real stone a crust must first touch its rival.']),
    C('a reign', 'sand', 'earth', 'w16:reigns',
      ['each reign is longer than the one before, and tends to a fixed multiple of it', 'strips of sand on the ground, each as long as its reign', 'w16.strip', 'The multiple is a limit; the early strips grow by less.']),
    C('the depth a rival sinks to', 'slate', 'stone', 'w16:shaft',
      ['a rival sinks at beta minus 1 and climbs at 1 minus alpha', 'a tall slate with rungs, down which a thread falls steeply and rises half as steeply', 'w16.shaft', 'Real numbers of animals cannot sink below one.']),
  ]);
