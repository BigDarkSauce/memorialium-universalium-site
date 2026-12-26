// c07 · How boundaries form and choose: its metaphor palette (docs/rebuild/cmrb-study/01-PALACE-PLAN.md section 4; checked by js/core/cinema/metaphor.js).
// Each cast part names the planned scene it plays in, what maps to what, the proof its film's rigor file must provide
// (c07-rigor.js PROOFS, id <film>.<scene>) and where the analogy breaks (the study's coverage map, docs/rebuild/cmrb-study/coverage).
import { A, G, C, P } from './kit.js';

export default P('c07', 'Certainty about orientation costs certainty about position; boundaries are repaired by short-range competition and chosen by long-range cooperation that needs support from both sides.',
  'a rope that holds only when anchored from both banks', [
    G('Fibres', A('rope bridge', 'a bipole: it holds only with support on both sides'), A('rope', 'crossing ropes of different weave: transparency')),
    G('Wood and water', A('timber', 'long oriented timbers that cannot close a narrow end'), A('dam', 'a barrier that holds back a fuzzy spread'), A('valve', 'a one-way valve: half-wave rectification')),
    G('Weights', A('seesaw', 'end cuts: competition pinned at a line end'), A('sand', 'a texture of grains sorted into regions')),
    G('Organic', A('path', 'trodden across a meadow: the loop wears in one grouping'), A('meadow', 'many possible routes before one is chosen'), A('leaf', 'a vein pattern: one sharp line out of many')),
    G('Building', A('scaffold', 'film-set facades: boundaries with no surface behind'), A('pane', 'panes along the line of sight, each its own depth'), A('wall', 'a T-junction where one surface ends against another')),
  ], [
    C('half-wave rectified simple cells', 'valve', 'brass', 'c07:double-filter',
      ['half-wave rectified simple cells', 'two one-way valves feeding one pipe', 'c07.double-filter', 'A card: no light flows across edges; the valve picture stands for adding signals of cells tuned to opposite contrasts.']),
    C('end gaps', 'timber', 'wood', 'c07:end-gaps',
      ['end gaps', 'a dam built from long timbers that cannot close a narrow end', 'c07.end-gaps', 'A card: no one fits the plug: a competitive circuit makes it (next cluster); and the gap exists only for widths in a range relative to field size.']),
    C('end cuts', 'seesaw', 'wood', 'c07:end-cuts',
      ['end cuts', 'seesaws pinned at the line end', 'c07.end-cuts', 'A card: cells are graded, not binary seesaws; the iron bar marks a boundary that has no visible colour.']),
    C('bipole cells', 'rope bridge', 'thread', 'c07:bipoles',
      ['bipole cells', 'a rope bridge with two anchor rings', 'c07.bipoles', 'A card: bipole firing is graded and lasts only while inputs last; no one throws lines.']),
    C('the CC loop choosing a grouping', 'path', 'leaf', 'c07:cc-loop',
      ['the CC loop choosing a grouping', 'paths trodden across a meadow', 'c07.cc-loop', 'A card: walkers have goals and need many passes; cells have none and settle in one or two cycles; the pie is a normalized activity, not a probability of a world event.']),
  ]);
