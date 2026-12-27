// rf08 · Systems of equations and the phase plane: its metaphor palette (docs/rebuild/cmrbf-study/01-PALACE-PLAN.md section 4; checked by js/core/cinema/metaphor.js).
// Each cast part names the planned scene it plays in, what maps to what, the proof its film's rigor file must provide
// (rf08-rigor.js PROOFS, id <film>.<scene>) and where the analogy breaks (Phase 2 breakShown, as in docs/rebuild/cmrbf-study/coverage).
import { A, G, C, P } from './kit.js';

export default P('rf08', 'The state is a point that flows along arrows; the arrows near a rest point are almost a matrix.',
  'leaves on a stream, two mill wheels sharing a river, a marble on sand surfaces, a lens over a relief map, a self-smothering fire', [
    G('Water', A('millrace', 'a flow field carrying every leaf'), A('leaf', 'a state carried along its path'), A('river', 'one supply shared by two wheels'), A('mill wheel', 'a quantity competing for the river'), A('sluice gate', 'how much each wheel takes')),
    G('Earth', A('sand', 'surfaces shaped into node, saddle and focus'), A('marble', 'the state rolling to rest'), A('bowl', 'a centre where the marble circles forever')),
    G('Optics', A('lens', 'a local view in which the flow looks linear'), A('map', 'the relief seen through the lens')),
    G('Fire', A('hearth', 'an activator that feeds itself'), A('ash', 'the inhibitor the fire makes and is smothered by')),
  ], [
    C('vector field and trajectories', 'leaf', 'leaf', 'rf08:stream',
      ['vector field and trajectories', 'leaves on a steady stream', 'rf08.stream', 'A gust stirs the stream and two paths cross: the current changed with time, and the chalk notes that a time-varying field is not covered.']),
    C('nullclines, coexistence and choice', 'mill wheel', 'water', 'rf08:wheels',
      ['nullclines, coexistence and choice', 'two mill wheels on one river', 'rf08.wheels', 'Water is shown conserved between the wheels, then a note appears: neural inhibition is a signal, not a shared supply; nothing is conserved in the equations.']),
    C('the four portraits', 'marble', 'sand', 'rf08:trays',
      ['the four portraits', 'a marble on shaped sand', 'rf08.trays', 'A pinch of sand falls into the glass bowl and the marble\'s orbit decays: the centre does not survive a small change.']),
    C('linearisation and its blind spot', 'lens', 'glass', 'rf08:lens',
      ['linearisation and its blind spot', 'a brass-rimmed lens over a relief map', 'rf08.lens', 'Under the lens both marbles look identical (circles); pulled back, one shrinks inward, one spreads: the linear view could not tell them apart.']),
    C('the Gierer-Meinhardt reaction', 'hearth', 'fire', 'rf08d1:hearth',
      ['the Gierer-Meinhardt reaction', 'a fire that makes its own smothering ash', 'rf08d1.hearth', 'A draught through the hearth would spread ash unevenly; a note says that spreading is diffusion, which this station does not include, and points to foundations episode 12.']),
  ]);
