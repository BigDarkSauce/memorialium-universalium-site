// gf24 · Cellular automata, levels and emergence: its metaphor palette (docs/rebuild/gebf-study/01-PALACE-PLAN.md section 4; checked by js/core/cinema/metaphor.js).
// Each cast part names the planned scene it plays in, what maps to what, the proof its film's rigor file must provide
// (gf24-rigor.js PROOFS, id <film>.<scene>) and where the analogy breaks (Phase 2 breakShown, as in docs/rebuild/gebf-study/coverage).
import { A, G, C, P } from './kit.js';

export default P('gf24', 'A pattern can travel through matter that stays still.',
  'lanterns, sprouts, dunes', [
    G('Fire', A('lantern', 'a cell, lit or dark'), A('flame', 'the rule\'s output for one cell')),
    G('Organic', A('leaf', 'a live cell of Life'), A('sprout', 'a cell born from three neighbours'), A('garden bed', 'the grid every cell grows in'), A('ant', 'a local agent following a local rule'), A('ant trail', 'a pattern no single ant intends')),
    G('Earth', A('sand dune', 'a pattern moving while its grains stay'), A('pebble', 'one entry of Pascal\'s triangle mod two')),
    G('Tools', A('marble run', 'signals sent through gates and crossings'), A('counter', 'the number of live neighbours')),
    G('Fibre', A('loom', 'a machine that could weave a copy of itself'), A('weave', 'a texture made of local crossings')),
  ], [
    C('cells and rules', 'lantern', 'fire', 'gf24:lanterns',
      ['cells and rules', 'a row of lanterns lit by the row before', 'gf24.lanterns', 'A counter compares lit lanterns with 2^popcount(n) and agrees; caption "a lantern is only on or off; the glow is just drawing".']),
    C('the Game of Life', 'leaf', 'leaf', 'gf24:garden',
      ['the Game of Life', 'leaves sprouting and wilting in a garden bed', 'gf24.garden', 'A single sprout is tracked: it never leaves its square; caption "the glider moves; nothing in it does".']),
    C('levels', 'sand dune', 'sand', 'gf24:levels',
      ['levels', 'a dune moving while its grains stay', 'gf24.levels', 'A dune leaving a trail of grains behind and a glider leaving none: caption "dunes lose matter, gliders are exact".']),
    C('universality', 'marble run', 'stone', 'gf24d1:gates',
      ['universality', 'a marble run of signals and gates', 'gf24d1.gates', 'Caption over the lantern ring: "a bounded grid is not universal: it must repeat".']),
    C('emergence', 'ant trail', 'ink', 'gf24d2:bridges',
      ['emergence', 'an ant trail that bridges a gap', 'gf24d2.bridges', 'Caption: "a model of ants, not a model of thought"; a second panel of neurons stays dark.']),
  ]);
