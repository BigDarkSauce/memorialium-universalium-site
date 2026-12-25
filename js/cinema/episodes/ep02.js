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
  Object.freeze({ id: 'ep02d2', title: 'Stones, bottles and crystals', scene: 'coda', blurb: 'Where meaning lives: a stele read through its Greek, a bottle\'s three layers, and why a message is an aperiodic crystal.', load: () => import('./ep02-d2.js') }),
  Object.freeze({ id: 'ep02d3', title: 'Is the meaning in the message?', scene: 'coda', blurb: 'Fuel against metal: when a decoder holds more than it gives, an acorn that looks nothing like its oak, and a tapestry\'s tangled back.', load: () => import('./ep02-d3.js') }),
  Object.freeze({ id: 'ep02d4', title: 'Mould, stencil and bucket', scene: 'rule', blurb: 'Axioms cast by a mould, one route to every theorem, a stencil for form, and two procedures that always stop.', load: () => import('./ep02-d4.js') }),
  Object.freeze({ id: 'ep02d5', title: 'Deciphering the tablet', scene: 'seal', blurb: 'Two tiers of a match, overlays tried on a carved tablet, and weathervanes that do or do not follow the wind.', load: () => import('./ep02-d5.js') }),
  Object.freeze({ id: 'ep02d6', title: 'Two true readings', scene: 'other', blurb: 'Active and passive meaning, one string casting two true shadows, and the universe pictured as a formal system.', load: () => import('./ep02-d6.js') }),
  Object.freeze({ id: 'ep02d7', title: 'One poem on three looms', scene: 'other', blurb: 'Jabberwocky in three languages: the same rows on three looms, coined words as pebbles, and why a translation is many partial maps.', load: () => import('./ep02-d7.js') }),
]);
