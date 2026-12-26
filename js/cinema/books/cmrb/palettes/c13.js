// c13 · Tracking, heading and steering: its metaphor palette (docs/rebuild/cmrb-study/01-PALACE-PLAN.md section 4; checked by js/core/cinema/metaphor.js).
// Each cast part names the planned scene it plays in, what maps to what, the proof its film's rigor file must provide
// (c13-rigor.js PROOFS, id <film>.<scene>) and where the analogy breaks (the study's coverage map, docs/rebuild/cmrb-study/coverage).
import { A, G, C, P } from './kit.js';

export default P('c13', 'Navigation adds flow over the whole field to find heading; tracking subtracts the background to isolate an object; both are read from populations of tuned cells.',
  'snow streaming from a point ahead in the headlights', [
    G('Weather', A('snow', 'optic flow streaming from the point ahead'), A('wind', 'the flow that rotates when the eyes turn')),
    G('Instruments', A('weathervane', 'a row of vanes voting: population read-out'), A('balance', 'two pans and two counterweights: opponent cells'), A('compass', 'a heading kept while the view swings')),
    G('Shell and wax', A('shell spiral', 'unrolled onto a strip of wax: the log-polar map'), A('wax', 'the strip that takes the unrolled spiral')),
    G('Fire', A('lantern', 'a lantern-bearer following a firefly: pursuit'), A('spark', 'the firefly the lantern follows')),
    G('Granular', A('sand', 'heaped by one hand at the goal, scooped by another at the obstacle'), A('pebble', 'an obstacle the path bends around')),
    G('Paths', A('trail', 'the route that the heaps and hollows steer')),
  ], [
    C('optic flow and heading', 'snow', 'snow', 'c13:snow',
      ['optic flow and heading', 'snow in the headlights', 'c13.snow', 'A gust adds the flakes\' own fall; the burst point smears downward, showing the analogy holds only while the world is still.']),
    C('the log-polar map', 'shell spiral', 'wax', 'c13:log-polar',
      ['the log-polar map', 'unrolling a spiral shell onto a strip of wax', 'c13.log-polar', 'The spiral\'s centre is moved off the fovea: the unrolled arrows bend and vary in direction, showing the single-direction property holds only for foveally centred patterns.']),
    C('MSTd population heading', 'weathervane', 'brass', 'c13:vanes',
      ['MSTd population heading', 'a row of wind vanes on a ridge, with a ridge of sand heaped by their votes', 'c13.vanes', 'A close-up shows one vane fed by a wide funnel collecting from a large patch of flow, not the local wind, marking where the vane image misleads.']),
    C('goal attraction and obstacle repulsion', 'sand', 'sand', 'c13:steering',
      ['goal attraction and obstacle repulsion', 'sand heaped by a hand and scooped by another', 'c13.steering', 'The goal is moved far aside: the ridge splits into two summits and the marble hesitates, a failure the profile model shows but a magnet would not; a tag notes the VIP-amygdala question is open.']),
  ]);
