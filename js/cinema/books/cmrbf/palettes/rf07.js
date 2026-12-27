// rf07 · Matrices, linear maps and eigenvalues: its metaphor palette (docs/rebuild/cmrbf-study/01-PALACE-PLAN.md section 4; checked by js/core/cinema/metaphor.js).
// Each cast part names the planned scene it plays in, what maps to what, the proof its film's rigor file must provide
// (rf07-rigor.js PROOFS, id <film>.<scene>) and where the analogy breaks (Phase 2 breakShown, as in docs/rebuild/cmrbf-study/coverage).
import { A, G, C, P } from './kit.js';

export default P('rf07', 'A matrix is a way of moving the whole plane that keeps lines straight.',
  'a woven sheet stretched on a brass frame, gold leaf weighed, needles that do or do not turn, mercury jars on levers', [
    G('Fibre', A('sheet', 'the plane carried along by the map'), A('loom', 'a woven grid that moves as a whole'), A('thread', 'grid lines that stay straight and parallel')),
    G('Metal', A('gold', 'leaf whose area scales by the determinant'), A('compass needle', 'a direction the map only stretches'), A('frame', 'the brass frame that stretches the sheet'), A('peg', 'the two pins that fix the whole map')),
    G('Water', A('mercury', 'activities held in jars on one tray'), A('tray', 'the shared surround of the jars'), A('lever', 'a weight pushing or pulling between two jars')),
    G('Workshop', A('chalk', 'the grid drawn on the sheet'), A('scale', 'weighing the leaf before and after')),
  ], [
    C('a linear map and its columns', 'sheet', 'thread', 'rf07:frame',
      ['a linear map and its columns', 'a woven sheet with a chalk grid on a brass frame', 'rf07.frame', 'A hand pinches the cloth and a grid line bends: that is not a linear map, and a chalk cross marks it.']),
    C('composition and order', 'frame', 'brass', 'rf07:twoframes',
      ['composition and order', 'two frames in sequence', 'rf07.twoframes', 'Two pure turns are composed in both orders and agree: commuting happens, but only for special pairs, and the chalk notes "rotations only".']),
    C('the determinant', 'gold', 'gold', 'rf07:gold',
      ['the determinant', 'gold leaf hammered by the map', 'rf07.gold', 'The leaf tears at a corner under a big stretch: real gold thins, the determinant does not; a chalk note says the area factor is exact everywhere.']),
    C('eigenvectors', 'compass needle', 'brass', 'rf07:needles',
      ['eigenvectors', 'needles pinned on the stretched sheet', 'rf07.needles', 'Under the shear only one needle stays; the second special needle is drawn dotted and crossed: a repeated eigenvalue need not give two directions.']),
    C('powers and diagonalisation', 'loom', 'thread', 'rf07d1:powers',
      ['powers and diagonalisation', 'one frame run five times', 'rf07d1.powers', 'The arrow is drawn at a third of the scale each step only so it stays on the board; the real arrow grows about threefold, and the length printed beside it is the true one.']),
    C('network modes', 'lever', 'mercury', 'rf07d2:levers',
      ['network modes', 'jars on a tray with push-and-pull levers', 'rf07d2.levers', 'The side jars dip below the tray: a chalk mark notes that cells cannot go negative, which is why CMRB uses shunting rather than this linear matrix.']),
  ]);
