// gf09 · Axioms and models: consistency, independence, geometry: its metaphor palette (docs/rebuild/gebf-study/01-PALACE-PLAN.md section 4; checked by js/core/cinema/metaphor.js).
// Each cast part names the planned scene it plays in, what maps to what, the proof its film's rigor file must provide
// (gf09-rigor.js PROOFS, id <film>.<scene>) and where the analogy breaks (Phase 2 breakShown, as in docs/rebuild/gebf-study/coverage).
import { A, G, C, P } from './kit.js';

export default P('gf09', 'A model is a key that fits every lock of a theory; two keys of opposite shape show a lock undecided.',
  'blank counters moved by rule cards, a key turning three locks, protractors on a globe and on a glass disk', [
    G('Earth', A('counter', 'an undefined term: a blank piece moved only by the rules'), A('stone', 'the theory\'s axioms set down as a base'), A('bridge', 'an interpretation carrying one theory into another')),
    G('Tools', A('lock', 'an axiom a structure must open'), A('key', 'a model fitting every lock at once'), A('ruler', 'measuring lines inside each model'), A('gear', 'one element of a group turning another')),
    G('Optical', A('globe', 'the sphere: a geometry where parallels never exist'), A('lens', 'the disk: a model where many parallels pass'), A('compass', 'drawing circles and angles in each model')),
    G('Air', A('fog', 'the unproved base under the last bridge'), A('horizon', 'the edge of the disk that is never reached')),
    G('Mechanisms', A('clockwork', 'a gear train: a group of turnings')),
  ], [
    C('undefined terms', 'counter', 'stone', 'gf09:blank',
      ['undefined terms', 'blank stone counters moved by rule cards', 'gf09.blank', 'A caption over the repainted game: "the rules do not care what the pieces are; the people who wrote them did" — the geometry is shown beside on real ground.']),
    C('a model', 'key', 'iron', 'gf09:key',
      ['a model', 'one key turning every lock of the theory', 'gf09.key', 'Under the chest a second shelf labelled "the metal the key is made of": a note that the key works only if that metal (sets, numbers) is sound — consistency is relative.']),
    C('a geometry with no parallels', 'globe', 'brass', 'gf09:globe-disk',
      ['a geometry with no parallels', 'protractors on a globe and on a glass disk', 'gf09.globe-disk', 'Two great circles drawn on the globe cross twice, at opposite points, captioned "on the globe every two lines meet"; meridians through both poles show it is not a model of postulates 1 to 4.']),
    C('relative consistency', 'bridge', 'stone', 'gf09d1:bridges',
      ['relative consistency', 'bridges that carry a contradiction from island to island', 'gf09d1.bridges', 'A sign at the bridges: "one way only" — consistency moves back, not forward; the fog is labelled "Gödel\'s second theorem, met later in the palace".']),
    C('an incomplete theory', 'clockwork', 'brass', 'gf09d2:gears',
      ['an incomplete theory', 'two gear trains that disagree on commuting', 'gf09d2.gears', 'A card: "complete logic, incomplete theory" with the two senses side by side, and the note that gears are only one family of groups.']),
    C('the disk model', 'lens', 'glass', 'gf09:globe-disk',
      ['the disk model', 'a glass disk with etched arcs', 'gf09.disk', 'A ruler laid on the disk shows the glass distance 0.99 while the counter shows 5.29, captioned "the model\'s distance is not the glass\'s".']),
  ]);
