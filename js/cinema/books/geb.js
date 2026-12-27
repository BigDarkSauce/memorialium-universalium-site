// Gödel, Escher, Bach as a book of the palace (js/cinema/books/index.js): its catalog, episodes, casts and palettes stay
// where they were built (js/cinema/catalog.js, episodes/index.js, casts.js, palettes.js), and this module names them.
export { BOARDS, STATIONS, stationById, conceptIndex } from '../catalog.js';
export { EPISODES, episodeIdOf } from '../episodes/index.js';
export { castOf } from '../casts.js';
export { PALETTES, paletteOf } from '../palettes.js';
export { PALACE } from '../../core/cinema/palaces/braid.js';
