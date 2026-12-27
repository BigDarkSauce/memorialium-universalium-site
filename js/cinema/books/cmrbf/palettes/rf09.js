// rf09 · Energy, Lyapunov functions and the Cohen-Grossberg theorem: its metaphor palette (docs/rebuild/cmrbf-study/01-PALACE-PLAN.md section 4; checked by js/core/cinema/metaphor.js).
// Each cast part names the planned scene it plays in, what maps to what, the proof its film's rigor file must provide
// (rf09-rigor.js PROOFS, id <film>.<scene>) and where the analogy breaks (Phase 2 breakShown, as in docs/rebuild/cmrbf-study/coverage).
import { A, G, C, P } from './kit.js';

export default P('rf09', 'A hidden landscape whose height only falls along the motion.',
  'a marble in sand and in honey, wax rings in a bowl, seals pressed into wax, mercury jars joined by two-way siphons, three campfires smothering each other', [
    G('Earth', A('bowl', 'a landscape with one lowest point'), A('marble', 'the state sliding downhill'), A('honey', 'drag that removes inertia'), A('sand', 'the landscape the marble rolls on')),
    G('Wax', A('bell jar', 'a glass bowl where wax rings mark level sets'), A('wax seal', 'a memory pressed in as a hollow'), A('candle', 'heat that softens the wax')),
    G('Water', A('mercury', 'activities sharing one network'), A('siphon', 'a two-way symmetric connection'), A('gauge', 'total head showing that V only falls')),
    G('Fire', A('campfire', 'one population stealing fuel'), A('smoke', 'the cost each fire puts on its neighbour'), A('ember', 'a fire that dies back and returns')),
  ], [
    C('energy that only falls', 'bowl', 'sand', 'rf09:bowls',
      ['energy that only falls', 'a marble in a sand bowl and a honey bowl', 'rf09.bowls', 'In the sand bowl the marble briefly climbs between passes: its height rises while its speed falls; a note says the total E never rises, only the parts trade.']),
    C('Lyapunov\'s method', 'bell jar', 'wax', 'rf09:rings',
      ['Lyapunov\'s method', 'wax rings in a glass bowl', 'rf09.rings', 'A marble rests on a ring line for a moment without crossing (dV/dt = 0); a note names LaSalle: it is still drawn inward because no ring line can hold it forever.']),
    C('content-addressable memory', 'wax seal', 'gold', 'rf09d1:seals',
      ['content-addressable memory', 'seals pressed into a wax tray', 'rf09d1.seals', 'Many more seals are pressed and hollows merge into a shallow muddle where the marble stops between memories: capacity is exceeded.']),
    C('the Cohen-Grossberg theorem', 'siphon', 'mercury', 'rf09:siphons',
      ['the Cohen-Grossberg theorem', 'jars of mercury joined by two-way siphons', 'rf09.siphons', 'With one-way valves the gauge needle rises and falls: no Lyapunov function, as the three campfires show.']),
    C('asymmetry and endless cycling', 'campfire', 'fire', 'rf09:campfires',
      ['asymmetry and endless cycling', 'three campfires in a ring', 'rf09.campfires', 'An ember fades to a speck so faint the camera\'s light meter reads zero and the fire is declared out: a note says that is rounding in the simulation, not the equations.']),
  ]);
