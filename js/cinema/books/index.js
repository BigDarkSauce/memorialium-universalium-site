/**
 * The books the palace of films and the cinematic lesson room can host (pure; docs/rebuild/cinema/04-BOOKS.md). Each book
 * is registered here by its metadata, and its catalog (boards, stations, episodes, casts, palettes) loads on demand from
 * its own module (js/cinema/books/<id>.js). Gödel, Escher, Bach (`geb`) is the default and keeps every address it had:
 * cinema.html#ep05 is its episode 5; another book is chosen with cinema.html?book=<id>#<film>.
 *
 *   books() · bookById(id) · registerBook(meta) · bookIdOf(search) · filmPattern(book) · parentOf(filmId) · filmHref(bookId, filmId?, t?)
 *   A book's module exports BOARDS, STATIONS, stationById, conceptIndex, EPISODES, episodeIdOf, castOf, PALETTES, paletteOf.
 */
export const DEFAULT_BOOK = 'geb';
const ID = /^[a-z][a-z0-9-]{1,23}$/;
const PREFIX = /^[a-z]{1,3}$/;
const REG = new Map();

/**
 * meta: { id, title, author, prefix (film ids are <prefix>NN, deep dives <prefix>NNdK), study (the deep study's folder),
 *   notes (the folder of its study notes, one <film>.json each), lessons (its compiled lessons), lessonsMade (they exist), status ('made'|'building'),
 *   load() -> Promise<book module> }
 */
export function registerBook(meta) {
  if (!meta || !ID.test(meta.id ?? '')) throw new Error(`a book needs an id of lower-case letters (${meta?.id})`);
  if (!PREFIX.test(meta.prefix ?? '')) throw new Error(`book ${meta.id}: a film prefix of one to three letters`);
  if (typeof meta.load !== 'function' || !meta.title) throw new Error(`book ${meta.id}: a title and a loader`);
  for (const b of REG.values()) {
    if (b.id === meta.id) throw new Error(`book ${meta.id} is registered twice`);
    // A prefix must not be the start of another (ep01 must never read as a film of a book with prefix e).
    if (b.prefix.startsWith(meta.prefix) || meta.prefix.startsWith(b.prefix)) throw new Error(`book ${meta.id}: prefix ${meta.prefix} collides with ${b.id}`);
  }
  const book = Object.freeze({ status: 'made', ...meta });
  REG.set(book.id, book);
  return book;
}

registerBook({
  id: 'geb', short: 'GEB', title: 'Gödel, Escher, Bach', author: 'Douglas R. Hofstadter', prefix: 'ep',
  study: 'docs/rebuild/geb-study', notes: 'js/cinema/notes', lessons: 'examples/corpus/geb/compiled/lessons', lessonsMade: true, status: 'made',
  load: () => import('./geb.js'),
});
registerBook({
  id: 'cmrb', short: 'CMRB', title: 'Conscious Mind, Resonant Brain', subtitle: 'How each brain makes a mind', author: 'Stephen Grossberg', prefix: 'c',
  study: 'docs/rebuild/cmrb-study', notes: 'js/cinema/books/cmrb/notes', lessons: 'examples/corpus/cmrb/compiled/lessons', lessonsMade: true, status: 'made',
  load: () => import('./cmrb.js'),
});
registerBook({
  id: 'gebf', short: 'GEB foundations', title: 'Foundations of Gödel, Escher, Bach', subtitle: 'Logic, sets, machines and self-reference from the ground up',
  author: 'Our own course', prefix: 'gf',
  study: 'docs/rebuild/gebf-study', notes: 'js/cinema/books/gebf/notes', lessons: 'examples/corpus/gebf/compiled/lessons', status: 'building',
  load: () => import('./gebf.js'),
});
registerBook({
  id: 'cmrbf', short: 'CMRB foundations', title: 'Foundations of Conscious Mind, Resonant Brain', subtitle: 'Change, dynamics, chance, neurons and senses from the ground up',
  author: 'Our own course', prefix: 'rf',
  study: 'docs/rebuild/cmrbf-study', notes: 'js/cinema/books/cmrbf/notes', lessons: 'examples/corpus/cmrbf/compiled/lessons', status: 'building',
  load: () => import('./cmrbf.js'),
});
registerBook({
  id: 'gw', short: 'Works', title: "Grossberg's works", subtitle: 'Embedding fields and after: every published paper, studied in waves', author: 'Stephen Grossberg', prefix: 'w',
  study: 'docs/rebuild/grossberg-study', notes: 'js/cinema/books/gw/notes', lessons: 'examples/corpus/gw/compiled/lessons', status: 'building',
  load: () => import('./gw.js'),
});

export const books = () => [...REG.values()];
export const bookById = (id) => REG.get(id) ?? null;

/** The book a page address names (?book=<id>), or the default; an unknown id is reported, never guessed. */
export function bookIdOf(search = '') {
  const id = new URLSearchParams(search).get('book');
  if (id === null || id === '') return { id: DEFAULT_BOOK, known: true };
  return REG.has(id) ? { id, known: true } : { id: DEFAULT_BOOK, known: false, asked: id };
}

/** A film id of this book (an episode or a deep dive), optionally followed by @seconds in a hash. */
export const filmPattern = (book) => new RegExp(`^(${book.prefix}\\d\\d(?:d\\d+)?)(?:@(\\d+(?:\\.\\d+)?))?$`);
/** The episode a deep dive branches from: c01d3 -> c01, ep05d10 -> ep05; an episode is its own parent. */
export const parentOf = (filmId) => filmId.replace(/d\d+$/, '');
/** A caption as a viewer reads it: the film ids its author wrote (gf09, c03) become the episode numbers the screen shows,
 *  with the book's short name when the film belongs to another book and the caption has not named it. */
export function inWords(text, bookId) {
  const all = books(); const id = `(?:${all.map((b) => b.prefix).join('|')})\\d\\d`;
  return text.replace(new RegExp(`\\b${id}(?:(?:, | and )${id})*\\b`, 'g'), (run) => {
    const ids = run.match(new RegExp(id, 'g')); const of = (x) => all.find((b) => x.replace(/\d+$/, '') === b.prefix);
    const book = of(ids[0]); if (ids.some((x) => of(x) !== book)) return run.replace(new RegExp(id, 'g'), (x) => inWords(x, bookId));
    const name = book.id === bookId || !book.short || text.includes(book.short) ? '' : `${book.short} `;
    return `${name}episode${ids.length > 1 ? 's' : ''} ${run.replace(new RegExp(id, 'g'), (x) => String(Number(x.slice(-2))))}`;
  });
}
/** The address of a book's palace, or of one of its films at a moment. The default book keeps its plain addresses. */
export function filmHref(bookId, filmId = null, t = null) {
  const q = bookId === DEFAULT_BOOK ? '' : `?book=${encodeURIComponent(bookId)}`;
  return `./cinema.html${q}${filmId ? `#${filmId}${t !== null && t !== undefined ? `@${t}` : ''}` : ''}`;
}
