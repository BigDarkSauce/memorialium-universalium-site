// w07 · A movement cut into stills: its metaphor palette (docs/rebuild/grossberg-study/11-PALACE-PLAN.md section 2; checked by
// js/core/cinema/metaphor.js). The proofs are in ../episodes/w07-rigor.js.
import { A, G, C, P } from './kit.js';

export default P('w07', 'A movement is kept as a row of stills; one signal that runs past them gives it back.',
  'plates that light up one after another as a lamp runs past, and a puppet that dances again', [
    G('Shadow theatre', A('shadow puppet', 'every pose is a setting of the same few joints'), A('screen', 'shows whatever is thrown on it'), A('silhouette', 'a pose without its weight or its colour')),
    G('Light', A('lamp', 'reaches one plate at a time'), A('flash', 'must be short, or the pose blurs'), A('beam', 'carries a pose from plate to screen')),
    G('Pictures', A('plate', 'keeps the pose that stood before it'), A('camera', 'cuts a movement at one moment'), A('film reel', 'gives a movement back as stills in order')),
    G('Round and round', A('wheel', 'carries the stills in their order'), A('turntable', 'plays faster or slower, the same piece')),
    G('Keys', A('lever', 'one key for every plate at once'), A('switch', 'lets a signal through, or not')),
  ], [
    C('the moving pattern', 'shadow puppet', 'wax', 'w07:dance',
      ['the angle of every limb is the mix of four key poses, weighed by the four shares', 'a jointed shadow puppet: trunk, head, two-part arms and legs', 'w07.puppet', 'A puppet is moved by hands and rods; the pattern in the machine has no joints and no weight.']),
    C('what one source has learned', 'plate', 'wax', 'w07:row',
      ['the figure on a plate is the pose that stood on the screen while the lamp was near', 'eight pale plates round the screen, each with a small black figure', 'w07.plate', 'A photographic plate is exposed once; ours learns a little more with each lesson, and it slowly forgets.']),
    C('the one signal that runs', 'lamp', 'brass', 'w07:play',
      ['the plate that throws its pose on the screen is the one the lamp has just reached', 'a small oil lamp riding on a brass rail round the wheel', 'w07.lamp', 'A lamp shines all the time; the signal is a short pulse at each source in turn.']),
    C('the row of sources', 'wheel', 'wood', 'w07:spacing',
      ['the more plates on the wheel, the smaller the error of the dance', 'a round board that carries 4, 8, 16 or 32 plates', 'w07.wheel', 'A wheel comes round to its start; the row ends with its last source and starts only when it is started.']),
    C('the second key on every source', 'lever', 'brass', 'w07:key',
      ['with the lever down no plate can throw its pose, though the lamp runs on', 'one brass lever on a block beside the wheel', 'w07.lever', 'A lever is thrown by a hand outside; in the paper the second key is a signal of arousal.']),
  ]);
