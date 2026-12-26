// rf04 · First-order differential equations: approach and decay: its metaphor palette (docs/rebuild/cmrbf-study/01-PALACE-PLAN.md section 4; checked by js/core/cinema/metaphor.js).
// Each cast part names the planned scene it plays in, what maps to what, the proof its film's rigor file must provide
// (rf04-rigor.js PROOFS, id <film>.<scene>) and where the analogy breaks (Phase 2 breakShown, as in docs/rebuild/cmrbf-study/coverage).
import { A, G, C, P } from './kit.js';

export default P('rf04', 'A level relaxes toward the balance of what comes in and what leaks out.',
  'cisterns fill and drain, a theatre fills through a door, a water wheel speeds and slows, three vessels of different size share one tap', [
    G('Water', A('cistern', 'a level filling toward a balance'), A('tap', 'a constant inflow'), A('drain', 'a leak proportional to the level'), A('water wheel', 'work drawn from a store that empties'), A('dam', 'a slow store with a long time constant'), A('cup', 'a fast store with a short time constant')),
    G('Building', A('theatre seats', 'finitely many sites filled through two doors'), A('door', 'an entry that slows as the seats fill')),
    G('Wax', A('stylus', 'records the level as it changes'), A('wax tablet', 'the recorded time course')),
    G('Earth', A('sieve', 'a learning gate that lets slow change through'), A('sand', 'what the gate sorts over time')),
  ], [
    C('the linear law', 'cistern', 'water', 'rf04:cistern',
      ['the linear law', 'a cistern with a tap and a proportional leak', 'rf04.cistern', 'A caption: a real hole drains as the square root of depth; the model takes the leak proportional.']),
    C('solving and switching', 'stylus', 'wax', 'rf04:record',
      ['solving and switching', 'a float stylus writing on a wax strip', 'rf04.record', 'The integrating factor is shown only on a text body; a caption says the wax record shows the solution, not the algebra that finds it.']),
    C('the shunting law', 'theatre seats', 'stone', 'rf04:theatre',
      ['the shunting law', 'theatre seats filled through two doors', 'rf04.theatre', 'A caption: seats are counted, activity is continuous; the entry law is our choice of model, not a fact about crowds.']),
    C('the transmitter gate', 'water wheel', 'iron', 'rf04:wheel',
      ['the transmitter gate', 'a cistern driving an iron water wheel', 'rf04.wheel', 'The wheel coasts for a moment after the gate closes: a caption says real wheels have inertia, the model\'s output has none.']),
    C('time scales and learning', 'sieve', 'sand', 'rf04d1:vessels',
      ['time scales and learning', 'a cup, a cistern and a dam, and a sand sieve', 'rf04d1.vessels', 'A caption: the three memories obey different laws in CMRB; one tap is a picture of time scales, not of their mechanisms.']),
  ]);
