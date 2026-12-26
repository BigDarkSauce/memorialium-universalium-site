// gf23 · Isometries, tilings and the seventeen wallpaper groups: its metaphor palette (docs/rebuild/gebf-study/01-PALACE-PLAN.md section 4; checked by js/core/cinema/metaphor.js).
// Each cast part names the planned scene it plays in, what maps to what, the proof its film's rigor file must provide
// (gf23-rigor.js PROOFS, id <film>.<scene>) and where the analogy breaks (Phase 2 breakShown, as in docs/rebuild/gebf-study/coverage).
import { A, G, C, P } from './kit.js';

export default P('gf23', 'A repeating pattern is classified by the moves that leave it unchanged.',
  'mirrors, pins and folded cloth', [
    G('Building', A('mirror', 'a reflection, the atom of every isometry'), A('stencil', 'an interlocking tile that covers the plane')),
    G('Earth', A('footprints', 'a glide: a step and its mirror image'), A('mosaic', 'tiles that close or leave gaps'), A('stone', 'one tile of the pattern')),
    G('Tools', A('compass', 'constructing turns and angles'), A('ruler', 'a translation measured along the lattice'), A('pin', 'one point of the lattice')),
    G('Fibre', A('cloth', 'the plane folded into its orbifold'), A('ribbon', 'a frieze: a pattern along one line')),
    G('Metal', A('gold', 'feature costs that must total two'), A('wax', 'a tile stamped in two colours')),
  ], [
    C('reflections composing', 'mirror', 'glass', 'gf23:mirrors',
      ['reflections composing', 'two mirrors whose product is a turn or a slide', 'gf23.mirrors', 'An image behind a mirror flickers and a caption says "a mirror makes an image; an isometry moves every point".']),
    C('the lattice and its turns', 'pin', 'brass', 'gf23:pins',
      ['the lattice and its turns', 'a brass plate of pins', 'gf23.pins', 'A mosaic of kites lies at the edge with the caption "no translations here: the theorem does not apply".']),
    C('the orbifold and its budget', 'cloth', 'thread', 'gf23:fold',
      ['the orbifold and its budget', 'cloth folded with gold coins paid for each feature', 'gf23.fold', 'A ledger row costing 2 1/2 (6322: 632 with an extra half-turn centre) overspends and is labelled "hyperbolic, not plane"; a row costing 1 59/60 (*532) underspends and is labelled "sphere: the icosahedron".']),
    C('the interlocking tile', 'wax', 'wax', 'gf23d1:wax',
      ['the interlocking tile', 'a wax tile stamped in two colours', 'gf23d1.wax', 'Two area counters stay equal while the shape changes; a caption: "our tile, not Escher\'s: the principle, not the print".']),
    C('friezes', 'ribbon', 'thread', 'gf23d2:ribbons',
      ['friezes', 'seven ribbons, one for each frieze', 'gf23d2.ribbons', 'Two ribbons with the same signature but different motifs, captioned "same group, different picture".']),
  ]);
