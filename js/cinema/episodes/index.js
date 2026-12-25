/**
 * The episodes, by id (the `episode` field of a station in js/cinema/catalog.js), one per station in the book's order.
 * Each loads its module on first opening (js/cinema/episodes/epNN.js), which exports
 *   makeEpisode() -> { play, ep, frameAt, credit, index, hold?, holdFrame?, forms? }  and, with an interactive beat, createHold.
 * A film is a pure function of time; the contract every episode meets is tests/cinema-episodes.test.mjs
 * (docs/rebuild/cinema/03-BUILDER.md).
 *
 *   EPISODES: { [id]: { number, station, load() -> Promise<module> } }
 */
const ORDER = ['miu', 'meaning', 'figure', 'geometry', 'recursion', 'canons', 'propcalc', 'tnt',
  'levels', 'minds', 'bloop', 'godelnum', 'incompleteness', 'replication', 'halting', 'loops'];

const LOADERS = {
  ep01: () => import('./ep01.js'), ep02: () => import('./ep02.js'), ep03: () => import('./ep03.js'), ep04: () => import('./ep04.js'),
  ep05: () => import('./ep05.js'), ep06: () => import('./ep06.js'), ep07: () => import('./ep07.js'), ep08: () => import('./ep08.js'),
  ep09: () => import('./ep09.js'), ep10: () => import('./ep10.js'), ep11: () => import('./ep11.js'), ep12: () => import('./ep12.js'),
  ep13: () => import('./ep13.js'), ep14: () => import('./ep14.js'), ep15: () => import('./ep15.js'), ep16: () => import('./ep16.js'),
};

export const EPISODES = Object.freeze(Object.fromEntries(ORDER.map((station, i) => {
  const id = `ep${String(i + 1).padStart(2, '0')}`;
  return [id, Object.freeze({ number: i + 1, station, load: LOADERS[id] })];
})));

export const episodeIdOf = (station) => Object.keys(EPISODES).find((id) => EPISODES[id].station === station) ?? null;
