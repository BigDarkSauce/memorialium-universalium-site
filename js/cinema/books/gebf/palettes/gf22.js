// gf22 · Symmetry and groups: its metaphor palette (docs/rebuild/gebf-study/01-PALACE-PLAN.md section 4; checked by js/core/cinema/metaphor.js).
// Each cast part names the planned scene it plays in, what maps to what, the proof its film's rigor file must provide
// (gf22-rigor.js PROOFS, id <film>.<scene>) and where the analogy breaks (Phase 2 breakShown, as in docs/rebuild/gebf-study/coverage).
import { A, G, C, P } from './kit.js';

export default P('gf22', 'A symmetry is a move, and moves form an algebra.',
  'a tile that fits its socket in eight ways', [
    G('Building', A('socket', 'the shape every move must preserve'), A('tile', 'the shape that is moved'), A('drawer', 'a subgroup slid into its cosets')),
    G('Fragile', A('glass', 'the tile seen from both faces'), A('mirror', 'a reflection: one move of order two')),
    G('Tools', A('turntable', 'a group acting by turning'), A('bead', 'a colouring counted up to turning'), A('necklace', 'beads that are the same once turned')),
    G('Workshop', A('music box', 'a theme as holes in a roll'), A('piano roll', 'the canon moves acting on one tune')),
    G('Fibre', A('thread', 'the order in which moves are undone'), A('knot', 'two moves tied in an order that matters')),
  ], [
    C('the eight symmetries', 'tile', 'glass', 'gf22:socket',
      ['the eight symmetries', 'a glass tile fitting its socket in eight ways', 'gf22.socket', 'A rectangular socket beside it accepts only four of the moves; a caption says a flip through space stands for an in-plane reflection.']),
    C('composition and its order', 'thread', 'thread', 'gf22:undo',
      ['composition and its order', 'a sock pulled off a last: undo in reverse order', 'gf22.undo', 'A caption over the last: "a foot cannot wear two shoes: not a group, only the rule of undoing"; subtraction tiles regroup to 1 and 3.']),
    C('cosets', 'drawer', 'brass', 'gf22:trays',
      ['cosets', 'trays slid into place, each a copy of the subgroup', 'gf22.trays', 'A tray of the four reflections is tried and spills (a reflection times a reflection is a rotation, not in the tray); caption: "not every tray is a subgroup".']),
    C('Burnside counting', 'necklace', 'glass', 'gf22d1:necklaces',
      ['Burnside counting', 'a turntable of bead necklaces', 'gf22d1.necklaces', 'A counter showing 16/4 = 4 crossed out with the two colourings counted too few times lit (all-white and alternating).']),
    C('canon operations', 'music box', 'brass', 'gf22d2:roll',
      ['canon operations', 'a music box roll turned, flipped and shifted', 'gf22d2.roll', 'Under the canon, a meter for consonance with the caption "the group finds the copies, it does not make them sound good".']),
  ]);
