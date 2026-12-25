// Episode 2, "Meaning and isomorphism": the module the registry loads (js/cinema/episodes/index.js); contract as in ep01.js.
import { PALETTES } from '../palettes.js';
import { PROOFS as ALL } from '../rigor.js';

export { makeEpisode } from './ep02-pq.js';
export { PLAY, INDEX, CREDIT } from './ep02-play.js';
export const CAST = PALETTES.meaning.cast;
export const PROOFS = Object.freeze(Object.fromEntries(Object.entries(ALL).filter(([id]) => id.startsWith('pq.'))));

/** Deep dives (sublessons): short films that branch from a scene of this episode and return to it. */
export const DEEPER = Object.freeze([
  Object.freeze({ id: 'ep02d1', title: 'Deciding by counting', scene: 'tip', blurb: 'Why a level beam is enough: the pq-system has a decision procedure.', load: () => import('./ep02-d1.js') }),
]);
