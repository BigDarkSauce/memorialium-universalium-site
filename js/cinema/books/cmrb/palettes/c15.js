// c15 · Seeing in depth: its metaphor palette (docs/rebuild/cmrb-study/01-PALACE-PLAN.md section 4; checked by js/core/cinema/metaphor.js).
// Each cast part names the planned scene it plays in, what maps to what, the proof its film's rigor file must provide
// (c15-rigor.js PROOFS, id <film>.<scene>) and where the analogy breaks (the study's coverage map, docs/rebuild/cmrb-study/coverage).
import { A, G, C, P } from './kit.js';

export default P('c15', 'Depth is the winner of a competition along lines of sight, filled in on depth-selective surfaces; fusion and rivalry come from one circuit with habituating gates.',
  'threads cast from two lanterns, one bead kept on each thread', [
    G('Fibres and glass', A('thread', 'lines of sight from each eye'), A('bead', 'a candidate match on a line of sight'), A('glass', 'stacked trays and shelves: depth planes')),
    G('Light', A('lantern', 'an eye: one of two lights casting threads'), A('chalk', 'a line projected through glass plates: a monocular edge on every depth'), A('shadow', 'the strip one eye cannot see behind a near edge')),
    G('Granular', A('sand', 'two piles that merge or stay apart: large and small scales'), A('pollen', 'a field lifted by an invisible plate: random dots in depth')),
    G('Fire and water', A('fire', 'two fires sharing one draught: rivalry'), A('water wheel', 'wheels with refilling reservoirs swapped between mills'), A('cistern', 'the reservoir that tires and lets the other side win')),
    G('Optics', A('prism', 'two views bent into one'), A('mirror', 'a stereoscope\'s pair of mirrors handing each eye its picture')),
  ], [
    C('binocular disparity', 'lantern', 'light', 'c15:lanterns-threads',
      ['binocular disparity', 'two lanterns casting threads to a row of pins', 'c15.lanterns-threads', 'A note that real eyes converge and the formula holds near the fixation point only.']),
    C('the disparity filter', 'bead', 'glass', 'c15:line-of-sight',
      ['the disparity filter', 'beads on crossing threads, one bead kept per thread', 'c15.line-of-sight', 'Two equal beads on one thread both stay; caption: the filter encourages, not enforces, uniqueness.']),
    C('the Monocular-Binocular Interface', 'chalk', 'chalk', 'c15:chalk-line',
      ['the Monocular-Binocular Interface', 'a chalk line projected through a stack of glass plates', 'c15.chalk-line', 'A copy with no competitor stays on every plate, shown in green, and the caption notes it is useful only where it closes an outline.']),
    C('size-disparity correlation', 'sand', 'sand', 'c15:merge-or-not',
      ['size-disparity correlation', 'two sand piles that merge or stay apart', 'c15.merge-or-not', 'The overlay shows that sand cones differ from Gaussians; the threshold quoted is for Gaussians.']),
    C('binocular rivalry', 'fire', 'fire', 'c15:rivalry',
      ['binocular rivalry', 'two fires sharing one draught', 'c15.rivalry', 'Caption: fire here stands for invisible boundaries; what is seen is the surface filled behind the winning hearth, and fuel recovers, unlike wood.']),
  ]);
