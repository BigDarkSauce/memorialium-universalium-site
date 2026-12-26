// c18 · From knowing to feeling: its metaphor palette (docs/rebuild/cmrb-study/01-PALACE-PLAN.md section 4; checked by js/core/cinema/metaphor.js).
// Each cast part names the planned scene it plays in, what maps to what, the proof its film's rigor file must provide
// (c18-rigor.js PROOFS, id <film>.<scene>) and where the analogy breaks (the study's coverage map, docs/rebuild/cmrb-study/coverage).
import { A, G, C, P } from './kit.js';

export default P('c18', 'A cue gains value only through a loop with a drive; opponent feelings come from twin habituating channels, derived from first principles.',
  'a house whose window, hearth, table and door must all be open for warmth to flow', [
    G('Home', A('hearth', 'the value category, where warmth is made'), A('window', 'the object category, where the world comes in'), A('table', 'the object-value category, where the two meet'), A('door', 'the action that opens when the house is warm')),
    G('Water', A('cistern', 'the transmitter derived from first principles'), A('water wheel', 'the gated signal of each opponent channel')),
    G('Tools and fire', A('lock', 'two keys: object input and incentive'), A('fuse', 'running along stamping presses: an avalanche'), A('spark', 'on a powder trail: the timing of cue and reward')),
    G('Wax', A('wax seal', 'softened when opened: reconsolidation'), A('candle', 'the warmth that softens a memory when it is recalled')),
    G('Weights', A('balance', 'fear against relief, settled by the dipole'), A('seesaw', 'a novelty rebound tips the rested side up')),
  ], [
    C('the CogEM loop', 'hearth', 'fire', 'c18:hearth-house',
      ['the CogEM loop', 'a hearth house: window, hearth, table and door', 'c18.hearth-house', 'Additional hearths for thirst and fear appear, competing for the table (several drives).']),
    C('polyvalent orbitofrontal cells', 'lock', 'iron', 'c18d3:polyvalent-orbitofrontal',
      ['polyvalent orbitofrontal cells', 'a two-key lock', 'c18d3.polyvalent-orbitofrontal', 'Keys become dials (graded), the lock a threshold.']),
    C('the derived habituative transmitter', 'cistern', 'water', 'c18d2:deriving-habituative-1',
      ['the derived habituative transmitter', 'a cistern tap feeding a water wheel', 'c18d2.deriving-habituative-1', 'Board shows the equation; a note that real hydraulics differ.']),
    C('the gated dipole at equilibrium', 'water wheel', 'water', 'c18d2:gated-dipole',
      ['the gated dipole at equilibrium', 'twin cisterns feeding two opposed wheels', 'c18d2.gated-dipole', 'Gearing replaced by a subtraction sign label; thresholds marked.']),
    C('avalanches', 'fuse', 'fire', 'c18d1:avalanches-smallest',
      ['avalanches', 'a fuse running along a row of stamp presses', 'c18d1.avalanches-smallest', 'Recital: a pianist plays through flames until lever released.']),
    C('reconsolidation', 'wax seal', 'wax', 'c18d5:reconsolidation-post',
      ['reconsolidation', 'a wax seal softened when opened', 'c18d5.reconsolidation-post', 'Label: protein synthesis in dendrites, not heat.']),
  ]);
