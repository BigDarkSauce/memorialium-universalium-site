// c12 · Object motion: its metaphor palette (docs/rebuild/cmrb-study/01-PALACE-PLAN.md section 4; checked by js/core/cinema/metaphor.js).
// Each cast part names the planned scene it plays in, what maps to what, the proof its film's rigor file must provide
// (c12-rigor.js PROOFS, id <film>.<scene>) and where the analogy breaks (the study's coverage map, docs/rebuild/cmrb-study/coverage).
import { A, G, C, P } from './kit.js';

export default P('c12', 'Motion is computed, not copied: a spreading wave makes a peak travel between flashes, and object direction is chosen by feedback that captures ambiguous signals.',
  'two dunes, one blowing away and one building, and the summit between them', [
    G('Earth in motion', A('sand dune', 'a heap of activity whose summit glides between flashes'), A('glacier', 'two rivers from one glacier: form and motion streams')),
    G('Wax and stripes', A('wax', 'a barber\'s pole of wax stripes: the aperture problem'), A('wax seal', 'stamped along a ribbon: capture spreading along a contour'), A('ribbon', 'a contour along which one motion spreads')),
    G('Fire and ash', A('ember', 'two embers in a field of ash: apparent motion'), A('ash', 'the dark field between the two flashes')),
    G('Glass and fluids', A('glass', 'ink lines on sliding glass: a plaid'), A('mercury', 'a bead at the crossing: where the constraints meet'), A('ice', 'two panes sliding past each other: transparent motion')),
    G('Acoustics', A('tuning fork', 'two forks and a bowl: capture and priming in one loop'), A('bowl', 'the shared vessel through which both forks sound')),
  ], [
    C('the G-wave', 'sand dune', 'sand', 'c12d1:simple-mechanisms-1',
      ['the G-wave', 'two sand dunes, one blowing away and one building', 'c12d1.simple-mechanisms-1', 'Arrows of wind are shown and crossed out: no sand is carried; each dune\'s grains rise and settle in place; a caption says the kernel does not travel, only the weights change.']),
    C('the aperture problem', 'wax', 'wax', 'c12:barber-pole',
      ['the aperture problem', 'a barber\'s pole of wax stripes with gold ends', 'c12.barber-pole', 'Arrows near the middle of a long stripe resist briefly while those near the ends have turned; the caption notes capture is selective and takes time, unlike dye diffusing evenly.']),
    C('the plaid\'s object motion', 'mercury', 'mercury', 'c12:plaid',
      ['the plaid\'s object motion', 'two ink lines on sliding glass, and a mercury bead at their crossing', 'c12.plaid', 'A caption over the mercury bead: the bead marks the geometric answer; the brain\'s route is capture by terminators and voting, not tracking line crossings.']),
    C('motion capture along a contour', 'wax seal', 'wax', 'c12:capture',
      ['motion capture along a contour', 'wax seal stamped over and over along a ribbon of mixed chalk marks', 'c12.capture', 'A caption-free split: on one half, a single stamp moving; on the other, many stamps pressing at once, showing the circuit works in parallel, not one stamp at a time.']),
    C('capture and priming in one circuit', 'tuning fork', 'brass', 'c12:tuning-forks',
      ['capture and priming in one circuit', 'two tuning forks and a resonating brass bowl', 'c12.tuning-forks', 'A bowl is shown failing to learn a new note while a cutaway of MSTv shows its weights shifting: the analogy has no learning.']),
  ]);
