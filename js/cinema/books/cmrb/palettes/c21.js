// c21 · Learning maps to navigate space: its metaphor palette (docs/rebuild/cmrb-study/01-PALACE-PLAN.md section 4; checked by js/core/cinema/metaphor.js).
// Each cast part names the planned scene it plays in, what maps to what, the proof its film's rigor file must provide
// (c21-rigor.js PROOFS, id <film>.<scene>) and where the analogy breaks (the study's coverage map, docs/rebuild/cmrb-study/coverage).
import { A, G, C, P } from './kit.js';

export default P('c21', 'Space is learned from movement: periodic stripe cells, grids from their most frequent coincidences, and place cells as categories of grids, stabilised by ART matching.',
  'two picket fences crossed until their gaps line up most often', [
    G('Building', A('fence', 'stripe cells: parallel bands of firing'), A('path', 'worn into a meadow by a traveller without a map'), A('surveyor\'s stake', 'a marker that names one place out of many grids')),
    G('Organic', A('honeycomb', 'hexagonal grid fields under a floor of sand'), A('meadow', 'open ground learned only by walking it')),
    G('Tools', A('cog', 'three cog wheels marking a long road: the least common multiple'), A('carousel', 'a ring turned by the head or pushed by walking'), A('bead', 'a bead on a circular track driven by a belt: a stripe cell')),
    G('Light', A('lantern', 'place fields hung over a dark field'), A('lighthouse', 'a visual landmark that corrects drifting count')),
    G('Instruments', A('odometer', 'path integration: distance counted by turning'), A('compass', 'head direction kept as you walk')),
  ], [
    C('grid fields', 'honeycomb', 'wax', 'c21:honeycomb',
      ['grid fields', 'honeycomb tiles under a floor of sand', 'c21.honeycomb', 'Chip: no builder laid these tiles; the next scenes show them learned from walking.']),
    C('why hexagons', 'fence', 'root', 'c21:crossed-fences',
      ['why hexagons', 'two picket fences crossed at an angle', 'c21.crossed-fences', 'Chip: fences are static; real stripe cells fire because of integrated motion.']),
    C('stripe cells as ring attractors', 'bead', 'glass', 'c21:ring-track',
      ['stripe cells as ring attractors', 'a bead on a circular track driven by a belt', 'c21.ring-track', 'Chip: bumps move by asymmetric inhibition, not belts or inertia.']),
    C('place cells at the LCM of grid scales', 'cog', 'iron', 'c21:cogs',
      ['place cells at the LCM of grid scales', 'three cog wheels marking a long road', 'c21.cogs', 'Chip: place cells use 2D grids; this road is the 1D case.']),
    C('ART spatial categories', 'surveyor\'s stake', 'root', 'c21:surveyor',
      ['ART spatial categories', 'a surveyor checking stakes against a master plan', 'c21.surveyor', 'Chip: the plan is not drawn by anyone; it is the place cell categories themselves feeding back.']),
  ]);
