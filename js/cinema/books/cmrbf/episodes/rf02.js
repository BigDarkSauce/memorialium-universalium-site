/**
 * Film rf02 of the CMRB foundations (book cmrbf), "Rates of change: the derivative": the module the book loads
 * (js/cinema/books/cmrbf/reg/rf02.js). The contract is tests/cinema-episodes.test.mjs; the station's own tests are
 * tests/cinema-rf02.test.mjs. Built on the shared dive kit (js/cinema/dive-kit.js) from ./rf02-sets.js and ./rf02-sets2.js;
 * the station's hold "Glide or leap" is in its second dive (./rf02-d2.js), where the rule it plays with is proved.
 */
import { makeDive } from '../../../dive-kit.js';
import { span, locate } from '../../../../core/cinema/timeline.js';
import { gateLabels } from './rf01-play.js';
import { PLAY, INDEX, CREDIT, OBJ, PAT } from './rf02-play.js';
import { SETS1 } from './rf02-sets.js';
import { SETS2 } from './rf02-sets2.js';

export { PLAY, INDEX, CREDIT, CAST } from './rf02-play.js';
export { PROOFS } from './rf02-rigor.js';

/** The chapter card stands over a scene's first 3.8 s; a model badge waits until it has gone. */
export function badgesAfterCard(film) {
  const frameAt = (t) => {
    const f = film.frameAt(t); const { local } = locate(film.ep, t); const a = span(local, 3.9, 4.7);
    return a >= 1 ? f : { ...f, labels: (f.labels ?? []).map((l) => (String(l.id).startsWith('badge.') ? { ...l, alpha: (l.alpha ?? 1) * a } : l)) };
  };
  return { ...film, frameAt };
}

export const SETS = Object.freeze(gateLabels({ ...SETS1, ...SETS2 }, PLAY, OBJ, PAT));
export const makeEpisode = ({ glyph, n } = {}) => badgesAfterCard(makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) }));

/** Deep dives: short films that branch from a scene of this film and return to it. */
export const DEEPER = Object.freeze([
  Object.freeze({ id: 'rf02d1', title: 'Rates of decay and speed', scene: 'gate', blurb: 'A cistern leaks in proportion to its depth and a log slate turns its fall into a straight line; ln x is shown to have slope 1/x, so equal ratios make equal steps; and a toy reach speeds up and slows down in a bell, as a hand must.', load: () => import('./rf02-d1.js') }),
  Object.freeze({ id: 'rf02d2', title: 'The gliding summit', scene: 'dunes', blurb: 'Sand moves from one dune to the other and the crest between two flashes glides or leaps: the summit equation h(w) = ln(xL/x0), its smallest slope 4/L − L/K², and the proof that it glides exactly when L < 2K. Then your turn: find the boundary.', load: () => import('./rf02-d2.js') }),
  Object.freeze({ id: 'rf02d3', title: 'Tangents that solve', scene: 'window', blurb: 'A brass straight-edge touches a curved rail and a thread bends to hug it longer: the errors h² and h³, the Taylor polynomial and its warning; then pebbles slide down tangents to √2 in four steps, and one from a flat start flies off.', load: () => import('./rf02-d3.js') }),
]);
