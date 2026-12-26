// rf03 · Accumulation: the integral: its metaphor palette (docs/rebuild/cmrbf-study/01-PALACE-PLAN.md section 4; checked by js/core/cinema/metaphor.js).
// Each cast part names the planned scene it plays in, what maps to what, the proof its film's rigor file must provide
// (rf03-rigor.js PROOFS, id <film>.<scene>) and where the analogy breaks (Phase 2 breakShown, as in docs/rebuild/cmrbf-study/coverage).
import { A, G, C, P } from './kit.js';

export default P('rf03', 'A total is the area under a rate.',
  'a water clock fills cups, a float rises, gates drain tanks together, cisterns forget, a stamp rolls along paper', [
    G('Water', A('water clock', 'filling slice by slice like a Riemann sum'), A('cup', 'one thin slice of the total'), A('float', 'riding the accumulated level'), A('tank', 'a store drained by a shared lever'), A('cistern', 'a leaking memory of past inflow'), A('pail', 'a vessel filled at a constant rate')),
    G('Workshop', A('rubber stamp', 'a kernel pressed at every position'), A('lever', 'one handle opening all drains together'), A('inkwell', 'the signal the stamp spreads')),
    G('Time', A('hourglass', 'a fixed total measured out at a rate'), A('sundial', 'position read from accumulated turning')),
    G('Paths', A('footpath', 'distance walked as accumulated speed'), A('milestone', 'position marked along the way')),
  ], [
    C('area as a limit', 'water clock', 'water', 'rf03:cups',
      ['area as a limit', 'a water clock filling cups', 'rf03.cups', 'A curve dips below the axis and its cups would need negative water: a chalk minus sign marks the convention.']),
    C('the fundamental theorem', 'float', 'brass', 'rf03:float',
      ['the fundamental theorem', 'a brass float riding a vessel', 'rf03.float', 'A flared vessel replaces the straight one and the float rises unevenly: the reading is an integral only for straight sides.']),
    C('synchrony in reaching', 'lever', 'iron', 'rf03:tanks',
      ['synchrony in reaching', 'tanks drained by one iron lever', 'rf03.tanks', 'A caption: joints are driven by muscles, not gravity; the tanks show the arithmetic of equal fractions, not the force.']),
    C('leaky accumulation', 'cistern', 'stone', 'rf03d2:cisterns',
      ['leaky accumulation', 'two leaking stone cisterns', 'rf03d2.cisterns', 'The cisterns are moved far apart and the lantern flares at the same moment: space does not enter; a caption also notes the leak here is proportional, an idealisation.']),
    C('convolution', 'rubber stamp', 'ink', 'rf03d3:stamp',
      ['convolution', 'a rubber stamp with weighted pads rolled along paper', 'rf03d3.stamp', 'A second colour is needed for the dip below bare paper: a caption says ink cannot be negative, the model can.']),
  ]);
