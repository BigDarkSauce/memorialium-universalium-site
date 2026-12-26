// rf02 · Rates of change: the derivative: its metaphor palette (docs/rebuild/cmrbf-study/01-PALACE-PLAN.md section 4; checked by js/core/cinema/metaphor.js).
// Each cast part names the planned scene it plays in, what maps to what, the proof its film's rigor file must provide
// (rf02-rigor.js PROOFS, id <film>.<scene>) and where the analogy breaks (Phase 2 breakShown, as in docs/rebuild/cmrbf-study/coverage).
import { A, G, C, P } from './kit.js';

export default P('rf02', 'A rate at an instant is the slope a shrinking chord settles to.',
  'ropes on dunes, gears turning gears, a marble on sand, a ruler on a rail', [
    G('Earth', A('sand dune', 'a smooth flank with a slope at every point'), A('ridge', 'a corner where no single slope exists'), A('marble', 'a state resting at a peak or in a hollow')),
    G('Tools', A('rope', 'the chord between two nearby points'), A('surveyor\'s stake', 'the two points the chord is pinned to'), A('gear', 'one rate driving another, the chain rule'), A('ruler', 'the tangent line touching the curve'), A('protractor', 'reading the angle of a slope')),
    G('Water', A('cistern', 'a level that leaks in proportion to itself'), A('slate', 'a log scale on which decay is straight'), A('tap', 'the inflow whose rate is read')),
    G('Light', A('lamp', 'a flash the eye sees glide to the next'), A('shadow', 'the second flash seen as the first one moved')),
  ], [
    C('the limit', 'rope', 'thread', 'rf02:rope',
      ['the limit', 'a rope between stakes on a dune, the stakes drawn together', 'rf02.rope', 'At the ridge the two ropes never agree: no tangent, no derivative; and the rope of zero length is crossed out: the limit is the settled value, not a rope.']),
    C('the rules', 'gear', 'brass', 'rf02:gears',
      ['the rules', 'a brass gear train beside a growing sand bed', 'rf02.gears', 'The gears are relabelled at a new point with new ratios: a caption says real derivatives change along the curve, gears do not.']),
    C('extremes and curvature', 'marble', 'glass', 'rf02:marble',
      ['extremes and curvature', 'a glass marble on dunes', 'rf02.marble', 'The marble rests in the hollow while the G-wave crest jumps over it: a caption separates the marble (minimum) from the summit (maximum) the theorem is about.']),
    C('log rates', 'cistern', 'water', 'rf02d1:slate',
      ['log rates', 'a leaking cistern and its log slate', 'rf02d1.slate', 'A caption: a real hole drains like the square root of depth (Torricelli); the proportional leak is the model\'s idealisation.']),
    C('Taylor and Newton', 'ruler', 'brass', 'rf02d3:ruler',
      ['Taylor and Newton', 'a ruler on a rail, stones sliding down tangents', 'rf02d3.ruler', 'A second pebble starts at a flat point of the curve and its tangent shoots off the board: Newton diverges.']),
  ]);
