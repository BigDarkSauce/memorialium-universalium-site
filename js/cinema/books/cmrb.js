/**
 * Conscious Mind, Resonant Brain (Stephen Grossberg, 2021) as a book of the palace: the palace stands, its stations do not
 * yet. Boards, stations and films are filled in once the deep study (docs/rebuild/cmrb-study) proposes them, following
 * docs/rebuild/cinema/04-BOOKS.md: films are c01, c02, ..., deep dives c01d1, ...; files in js/cinema/books/cmrb/.
 * Until then the one board shows the palace being built.
 */
import { makeBook } from './kit.js';

const book = makeBook({
  boards: [{ id: 'cmrb', title: 'The palace being built', short: 'Being built', tone: 'light' }],
  stations: [],
  told: {},
  episodes: {},
  casts: {},
  palettes: {},
});

export const { BOARDS, STATIONS, EPISODES, PALETTES, stationById, conceptIndex, episodeIdOf, castOf, paletteOf } = book;
/** Said on the empty board while no station stands. */
export const BUILDING = Object.freeze({
  lead: 'This palace is being built.',
  note: 'The deep study of the book is under way. Its stations will stand on this staircase, one film each, as the study proposes them and the films are made.',
});
