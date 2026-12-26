// c06 · Brightness and filling-in: its metaphor palette (docs/rebuild/cmrb-study/01-PALACE-PLAN.md section 4; checked by js/core/cinema/metaphor.js).
// Each cast part names the planned scene it plays in, what maps to what, the proof its film's rigor file must provide
// (c06-rigor.js PROOFS, id <film>.<scene>) and where the analogy breaks (the study's coverage map, docs/rebuild/cmrb-study/coverage).
import { A, G, C, P } from './kit.js';

export default P('c06', 'Brightness is not measured at a point: contrasts at edges are computed by competition, the illuminant is divided out, and the result is poured into the regions that closed boundaries contain.',
  'sealed tanks filled from springs at their walls', [
    G('Water', A('tank', 'a closed region filling from its edges'), A('spring', 'a feature contour: a source of filling at an edge'), A('sluice gate', 'opens a region to its neighbour where a boundary is missing')),
    G('Granular and weights', A('sand', 'coloured sand under moving lanterns stays the same colour'), A('scale', 'neighbours weighed against each other: the ratio across a border')),
    G('Mill and stone', A('mill wheel', 'the four-stage pipeline turning in order'), A('stone', 'a wall that holds whatever pours against it'), A('dike', 'a boundary that is barrier and generator at once')),
    G('Light', A('lantern', 'the illuminant that must be divided out'), A('shadow', 'a dimmer patch that the eye refuses to call darker paint'), A('glow', 'a ring that looks uniform until a line splits it')),
    G('Paper', A('tracing paper', 'edges copied, interiors left to be filled')),
  ], [
    C('boundaries as barriers and generators', 'dike', 'stone', 'c06:dikes',
      ['boundaries as barriers and generators', 'dikes that also open the sluices', 'c06.dikes', 'A card: the ponds keep their tints because contrast was computed before filling-in, not because pigment stayed behind.']),
    C('the COCE: what closes decides what fills', 'tank', 'water', 'c06:coce',
      ['the COCE: what closes decides what fills', 'two sealed tanks fed by a warm and a cold spring', 'c06.coce', 'A card: heat and water stand in for a network computation; the numbers are the averaging rule of the filling-in model, not thermodynamics.']),
    C('discounting the illuminant', 'lantern', 'light', 'c06:illuminant',
      ['discounting the illuminant', 'coloured sand lit by moving lanterns, read by a scale that weighs neighbours', 'c06.illuminant', 'A card: balances measure differences; the brain\'s comparison is a ratio computed by shunting competition (next cluster).']),
    C('ratios across patches', 'scale', 'brass', 'c06:ratios-across',
      ['ratios across patches', 'weighing grain across a fence under a sloping roof', 'c06.ratios-across', 'A card: real neurons do not weigh; difference comes from excitation minus inhibition and division from shunting.']),
    C('the four-stage simulation', 'mill wheel', 'stone', 'c06:mill',
      ['the four-stage simulation', 'a four-stage mill', 'c06.mill', 'A card: the stages run in parallel streams with feedback; the conveyor is our simplification.']),
  ]);
