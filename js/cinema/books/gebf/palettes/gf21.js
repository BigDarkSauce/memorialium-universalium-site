// gf21 · The second incompleteness theorem, Löb, and provability logic: its metaphor palette (docs/rebuild/gebf-study/01-PALACE-PLAN.md section 4; checked by js/core/cinema/metaphor.js).
// Each cast part names the planned scene it plays in, what maps to what, the proof its film's rigor file must provide
// (gf21-rigor.js PROOFS, id <film>.<scene>) and where the analogy breaks (Phase 2 breakShown, as in docs/rebuild/gebf-study/coverage).
import { A, G, C, P } from './kit.js';

export default P('gf21', 'Provability behaves like a box with three handling rules, and those rules alone decide what a theory can say about itself.',
  'a brass box that cannot hold its own seal of soundness', [
    G('Brass and wax', A('lid', 'the box of provability with its rules engraved'), A('wax seal', 'consistency sealed inside the box'), A('seal', 'the mark of a proof stamped on a sentence')),
    G('Fibre and stone', A('rope bridge', 'trusting that what is crossed will hold'), A('rope', 'the self-reference Löb\'s proof is tied with')),
    G('Stone and light', A('terrace', 'a world of a frame, with views only downhill'), A('stair', 'a one-way step from one world to another'), A('lamp', 'a sentence lit at one world')),
    G('Building', A('tower', 'a theory proved consistent on a deeper foundation'), A('foundation', 'the stronger theory a consistency proof needs'), A('stilts', 'a theory raised on a stronger one to see itself'), A('staircase', 'a descent that must end: Gentzen\'s ordinals')),
    G('Water', A('well', 'a theory looking down at itself and seeing no bottom')),
  ], [
    C('the derivability conditions', 'lid', 'brass', 'gf21:box',
      ['the derivability conditions', 'a brass box with three rules engraved on its lid', 'gf21.box', 'A caption: "a box holds things; Prov is a formula about codes".']),
    C('the second theorem', 'wax seal', 'wax', 'gf21:second',
      ['the second theorem', 'a box that cannot hold the seal of its own consistency', 'gf21.second', 'Caption: "the crack is a contradiction, not a physical break".']),
    C('Löb and Henkin', 'rope bridge', 'thread', 'gf21:bridge',
      ['Löb and Henkin', 'a rope bridge trusted because it is crossed', 'gf21.bridge', 'Caption: "the bridge is a picture of a proof, not of physical support".']),
    C('frames for provability logic', 'terrace', 'stone', 'gf21d1:terraces',
      ['frames for provability logic', 'a terraced hillside with one-way stairs and lamps', 'gf21d1.terraces', 'A looping stair glows red: "a loop back breaks Löb"; caption "terraces are only diagrams of relations".']),
    C('Hilbert and Gentzen', 'tower', 'iron', 'gf21d2:tower',
      ['Hilbert and Gentzen', 'a tower on a deeper foundation', 'gf21d2.tower', 'Caption: "trust is transferred, not created".']),
  ]);
