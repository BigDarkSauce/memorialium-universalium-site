// rf11 · Oscillations, limit cycles and synchrony: its metaphor palette (docs/rebuild/cmrbf-study/01-PALACE-PLAN.md section 4; checked by js/core/cinema/metaphor.js).
// Each cast part names the planned scene it plays in, what maps to what, the proof its film's rigor file must provide
// (rf11-rigor.js PROOFS, id <film>.<scene>) and where the analogy breaks (Phase 2 breakShown, as in docs/rebuild/cmrbf-study/coverage).
import { A, G, C, P } from './kit.js';

export default P('rf11', 'A rhythm that survives disturbance needs nonlinearity; it is born at a Hopf point and can be pulled into step.',
  'brass pendulums in honey, a metronome\'s kick and friction, a kettle\'s whistle, bonfires passing a blaze', [
    G('Machines', A('pendulum', 'a linear oscillator losing energy'), A('metronome', 'a cycle kept by kick and friction'), A('plank', 'the shared support that couples the clocks'), A('dial', 'the strength of the kick or the coupling'), A('lamp', 'a population that is lit while it wins')),
    G('Fire', A('kettle', 'a steady state that begins to sing'), A('bonfire', 'one of three fires passing the blaze'), A('firefly', 'a flashing oscillator pulled into step'), A('ember', 'a fire waiting for its turn'), A('candle', 'a steady flame with no rhythm at all')),
    G('Thick liquids', A('honey', 'damping that kills a swing'), A('water', 'light damping that lets a swing ring')),
    G('Earth', A('marble', 'a state that only ever loses energy')),
    G('Living crowds', A('flock of starlings', 'many movers falling into one rhythm')),
  ], [
    C('a damped oscillator', 'pendulum', 'honey', 'rf11:pendulums',
      ['a damped oscillator', 'a brass pendulum in honey', 'rf11.pendulums', 'A pendulum swung through a large arc keeps a longer period than 2π, marked "beyond the linear model".']),
    C('a limit cycle', 'metronome', 'brass', 'rf11:metronome',
      ['a limit cycle', 'a metronome with kick and friction', 'rf11.metronome', 'A marble rolling in a bowl (a gradient system) is shown never looping: energy only falls.']),
    C('a Hopf onset', 'kettle', 'water', 'rf11:kettle',
      ['a Hopf onset', 'a kettle beginning to whistle', 'rf11.kettle', 'A subcritical kettle is shown bursting into full whistle at once and staying loud when the flame is lowered a little: hysteresis, unlike √μ.']),
    C('a heteroclinic cycle', 'bonfire', 'ember', 'rf11d1:bonfires',
      ['a heteroclinic cycle', 'three bonfires stealing fuel', 'rf11d1.bonfires', 'On screen: "after many passes rounding stops the cycle at one fire; that is the computer, not the model".']),
    C('phase locking', 'plank', 'wood', 'rf11d2:plank',
      ['phase locking', 'metronomes on a shared plank', 'rf11d2.plank', 'With Δω beyond 2K the arms never lock and a chalk "slip" mark appears every 2.81 time units.']),
    C('a synchronising crowd', 'firefly', 'light', 'rf11d2:fireflies',
      ['a synchronising crowd', 'fireflies on one tree', 'rf11d2.fireflies', 'Real fireflies reset their phase at each neighbour\'s flash, a pulse and not the smooth sine pull of the model; and a crowd of identical flies would flash as one, so only the spread of their rates keeps r below 1.']),
  ]);
