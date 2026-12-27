/**
 * The shape every book's catalog takes (pure), for books after the first: GEB keeps its own modules (js/cinema/catalog.js,
 * episodes/index.js, casts.js, palettes.js), which export the same names. docs/rebuild/cinema/04-BOOKS.md.
 *
 *   makeBook({ boards, stations, told, episodes, casts, palettes, palace }) -> the book module's exports
 *     boards:   [{ id, title, short, tone: 'gold'|'light' }]
 *     stations: [{ id, board, title, blurb, lesson: { href, title }, concepts: [..], episode? }]
 *     told:     { [stationId]: [{ concept, t }] }   where each episode tells its concepts
 *     episodes: { [filmId]: { station, load(), number? } }   numbered in this order unless a number is given
 *     palace:   the book's own palace (js/core/cinema/palaces/<shape>.js): one shape for every board; required
 *     casts:    { [stationId]: [cast parts] } · palettes: { [stationId]: palette }
 */
export function makeBook({ boards = [], stations = [], told = {}, episodes = {}, casts = {}, palettes = {}, palace = null } = {}) {
  const BOARDS = Object.freeze(boards.map((b) => Object.freeze({ ...b })));
  const STATIONS = Object.freeze(stations.map((s) => Object.freeze({ ...s, concepts: Object.freeze([...(s.concepts ?? [])]) })));
  const byId = new Map(STATIONS.map((s) => [s.id, s]));
  const EPISODES = Object.freeze(Object.fromEntries(Object.entries(episodes).map(([id, e], i) => [id, Object.freeze({ number: e.number ?? i + 1, station: e.station, load: e.load })])));
  const PALETTES = Object.freeze({ ...palettes });
  const CASTS = Object.freeze({ ...casts });
  for (const s of STATIONS) {
    if (!BOARDS.some((b) => b.id === s.board)) throw new Error(`station ${s.id} stands on no board (${s.board})`);
    if (s.episode && !EPISODES[s.episode]) throw new Error(`station ${s.id} names a film that is not registered (${s.episode})`);
  }
  for (const b of BOARDS) if (typeof palace?.boards?.[b.id] !== 'function') throw new Error(`board ${b.id} has no palace shape of its own (docs/rebuild/cinema/05-PALACE-SHAPES.md)`);
  function conceptIndex() {
    const out = [];
    for (const s of STATIONS) for (const concept of s.concepts) {
      const at = told[s.id]?.find((e) => e.concept === concept) ?? null;
      out.push(Object.freeze({ concept, station: s.id, board: s.board, ...(at ? { t: at.t } : {}) }));
    }
    return out.sort((a, b) => a.concept.localeCompare(b.concept));
  }
  return Object.freeze({
    BOARDS, STATIONS, EPISODES, PALETTES, PALACE: palace,
    stationById: (id) => byId.get(id) ?? null,
    conceptIndex,
    episodeIdOf: (station) => Object.keys(EPISODES).find((id) => EPISODES[id].station === station) ?? null,
    castOf: (station) => CASTS[station] ?? PALETTES[station]?.cast ?? [],
    paletteOf: (station) => PALETTES[station] ?? null,
  });
}
