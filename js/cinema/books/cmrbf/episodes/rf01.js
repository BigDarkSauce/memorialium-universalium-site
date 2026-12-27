/**
 * Film rf01 of the CMRB foundations (book cmrbf), "Functions and the shapes a brain uses": the module the book loads
 * (js/cinema/books/cmrbf/reg/rf01.js). The contract is tests/cinema-episodes.test.mjs; the station's own tests are
 * tests/cinema-rf01.test.mjs. Built on the shared dive kit (js/cinema/dive-kit.js) from ./rf01-sets.js and ./rf01-sets2.js,
 * with the station's hold "Shape the signal" (./rf01-hold.js) at the end of the scene `fates`.
 */
import { makeDive } from '../../../dive-kit.js';
import { PLAY, INDEX, CREDIT, gateLabels } from './rf01-play.js';
import { SETS1 } from './rf01-sets.js';
import { SETS2 } from './rf01-sets2.js';
import { HOLD } from './rf01-hold.js';

export { PLAY, INDEX, CREDIT, CAST } from './rf01-play.js';
export { PROOFS } from './rf01-rigor.js';

export const SETS = Object.freeze(gateLabels({ ...SETS1, ...SETS2 }, PLAY));
/** The model badge of `fates` waits for the chapter card (gone 3.8 s into a scene), so it never sits on the card's kicker. */
const AFTER_CARD = { fates: [3.8, 4.6] };
function badgeAfterCard(film) {
  const span = film.ep.scenes.filter((s) => AFTER_CARD[s.id]).map((s) => ({ s, w: AFTER_CARD[s.id] }));
  const frameAt = (t) => {
    const f = film.frameAt(t); const hit = span.find(({ s }) => t >= s.start && t < s.start + s.dur); if (!hit) return f;
    const u = Math.min(1, Math.max(0, (t - hit.s.start - hit.w[0]) / (hit.w[1] - hit.w[0])));
    return u >= 1 ? f : { ...f, labels: (f.labels ?? []).map((x) => (x.id === `badge.${hit.s.id}` ? { ...x, alpha: x.alpha * u } : x)) };
  };
  return { ...film, frameAt };
}
export const makeEpisode = ({ glyph, n } = {}) => badgeAfterCard(makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, hold: HOLD, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) }));

/** Deep dives: short films that branch from a scene of this film and return to it. */
export const DEEPER = Object.freeze([
  Object.freeze({ id: 'rf01d1', title: 'Bumps and hats', scene: 'gate', blurb: 'Sand poured from glass funnels makes Gaussian dunes: their width and bend measured, two funnels making one dune or two exactly as D ≤ 2σ is proved, and a dune ringed by a trench whose total is zero, blind to a level flood.', load: () => import('./rf01-d1.js') }),
  Object.freeze({ id: 'rf01d2', title: 'Which curve may be a signal', scene: 'weir', blurb: 'Four rejected signals run on a shelf of jars: a straight one keeps the background, a steep one keeps one item, a threshold without a ceiling grows without end, a falling one pulls the largest down. What is left: never decreasing, and bounded.', load: () => import('./rf01-d2.js') }),
]);
