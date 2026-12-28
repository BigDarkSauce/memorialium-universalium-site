// rf24 · Two eyes: binocular geometry and disparity: its metaphor palette (docs/rebuild/cmrbf-study/01-PALACE-PLAN.md section 4; checked by js/core/cinema/metaphor.js).
// Each cast part names the planned scene it plays in, what maps to what, the proof its film's rigor file must provide
// (rf24-rigor.js PROOFS, id <film>.<scene>) and where the analogy breaks (Phase 2 breakShown, as in docs/rebuild/cmrbf-study/coverage).
import { A, G, C, P } from './kit.js';

export default P('rf24', 'Two viewpoints differ, and the difference is depth.',
  'beams of light, shadows on stone, threads between lanterns, dunes of sand', [
    G('Fire and light', A('lighthouse', 'an eye pointing its beam'), A('buoy', 'the fixated point both beams cross'), A('lantern', 'a point at zero disparity on the circle'), A('shadow', 'the gap between two views'), A('post', 'an object casting two shadows')),
    G('Fibre', A('thread', 'a candidate match between the eyes')),
    G('Earth', A('sand dune', 'two views merging into one'), A('picket fence', 'near strips seen by one eye only'), A('wall', 'the far surface behind')),
    G('Paths and tools', A('footpath', 'the circular path of zero disparity'), A('protractor', 'reading the vergence angle'), A('bell', 'two images competing in rivalry')),
  ], [
    C('vergence', 'lighthouse', 'light', 'rf24:lighthouses',
      ['vergence', 'two lighthouses crossing beams on a buoy', 'rf24.lighthouses', 'Real lighthouses stand far apart and turn on their own; eyes are yoked and only 6.5 cm apart, so the shore is drawn to the eyes\' scale, and beyond a few metres the beams run almost parallel.']),
    C('the horopter', 'lantern', 'fire', 'rf24:path',
      ['the horopter', 'lanterns on a circular path', 'rf24.path', 'A flatter dashed chalk curve is drawn beside the path: the measured horopter is not the circle.']),
    C('disparity', 'post', 'shadow', 'rf24:shadows',
      ['disparity', 'two shadows of one post', 'rf24.shadows', 'Chalk note: the gap tells how far the post is from the wall, not how far from us; distance needs another cue.']),
    C('correspondence', 'thread', 'thread', 'rf24d1:threads',
      ['correspondence', 'threads between two rows of lanterns', 'rf24d1.threads', 'A thin pole is placed in front: its true thread crosses the order of the others, breaking the ordering constraint.']),
    C('fusion and its limits', 'sand dune', 'sand', 'rf24d2:dunes',
      ['fusion and its limits', 'two merging dunes', 'rf24d2.dunes', 'Chalk note: dunes merge in one dimension; real fusion is in two, with vertical disparities ignored.']),
  ]);
