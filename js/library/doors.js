/**
 * The doors a memento opens onto, once it is on the table (docs/rebuild/library/00-DESIGN.md). For a book the project has
 * broken down (js/cinema/books/index.js) they lead into its memory palace, its films and their deep dives, its lessons, its
 * concept index and its study notes; everything is read from the book's own catalog, so a new book needs no code here. A
 * memento that is not compiled yet has one door: its own address, if the owner gave one, and the words "to be studied".
 *
 *   doorsOf(memento) -> [{ id, title, lede, render(host) }]   (render fills a panel with real links; the catalog loads lazily)
 */
import { bookById, filmHref } from '../cinema/books/index.js';
import { SHELF } from '../core/library/shelf.js';

function el(tag, cls, text) { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
function link(href, name, meta) {
  const a = el('a', 'lib-link'); a.href = href;
  a.append(el('span', 'lib-link__name', name)); if (meta) a.append(el('span', 'lib-link__meta', meta));
  return a;
}
const list = (items) => { const ol = el('ol', 'lib-links'); for (const x of items) { const li = el('li'); li.append(x); ol.append(li); } return ol; };
const clock = (t) => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;

const plural = (n, one, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;
const say = (host, text) => host.append(el('p', 'lib-note', text));

/** A door whose contents come from the book's catalog: a word while it loads, and a plain one if it cannot. */
const fromCatalog = (book, fill) => (host) => {
  const wait = el('p', 'lib-note', 'Opening…'); const box = el('div'); host.append(wait, box);
  return book.load().then((cat) => { fill(box, cat, book); wait.remove(); }).catch(() => { wait.textContent = 'This door could not be opened: the book\'s catalog did not load.'; });
};
const filmsOf = (cat, stations) => stations.map((st) => cat.episodeIdOf(st.id)).filter(Boolean);

function palace(box, cat, book) {
  box.append(list(cat.BOARDS.map((b) => {
    const own = cat.STATIONS.filter((x) => x.board === b.id); const ready = filmsOf(cat, own).length;
    return link(`${filmHref(book.id)}#${b.id}`, b.title, ready < own.length ? `${ready} of ${plural(own.length, 'station')} ready` : plural(own.length, 'station'));
  })));
}

function films(box, cat, book) {
  const items = Object.entries(cat.EPISODES).map(([id, e]) => {
    const st = cat.stationById(e.station);
    const li = el('div', 'lib-film');
    li.append(link(filmHref(book.id, id), st?.title ?? id, `Film ${e.number}`));
    const more = el('button', 'lib-more', 'Deep dives'); more.type = 'button'; more.setAttribute('aria-expanded', 'false');
    const dives = el('div', 'lib-dives'); dives.hidden = true;
    more.addEventListener('click', async () => {
      const open = dives.hidden; dives.hidden = !open; more.setAttribute('aria-expanded', String(open));
      if (!open || dives.childElementCount) return;
      say(dives, 'Opening the film\'s shelf…');
      try {
        const own = (await e.load()).DEEPER ?? [];
        dives.replaceChildren(own.length ? list(own.map((d) => link(filmHref(book.id, d.id), d.title, d.blurb))) : el('p', 'lib-note', 'This film has no deep dives yet.'));
      } catch { dives.replaceChildren(el('p', 'lib-note', 'The deep dives could not be loaded.')); }
    });
    li.append(more, dives); return li;
  });
  box.append(list(items));
  const left = cat.STATIONS.length - items.length;
  if (left > 0) say(box, `${plural(left, 'more film')} ${left === 1 ? 'is' : 'are'} planned.`);
}

const unitOf = (href) => Number(/unit=u(\d+)/.exec(href)[1]);
function lessons(box, cat, book) {
  if (!book.lessonsMade) { say(box, 'The lessons of this course are not made yet. Its films and their study notes come first.'); return; }
  const seen = new Map(cat.STATIONS.map((x) => [x.lesson.href, x.lesson]));
  box.append(list([...seen.values()].sort((a, b) => unitOf(a.href) - unitOf(b.href)).map((l) => link(l.href, l.title, `Lesson ${unitOf(l.href)}`))));
}

function index(box, cat, book) {
  const q = el('input', 'lib-input'); q.type = 'search'; q.placeholder = 'Find a concept'; q.setAttribute('aria-label', 'Find a concept');
  const hits = el('div'); const all = cat.conceptIndex().filter((c) => cat.episodeIdOf(c.station));
  const show = () => {
    const w = q.value.trim().toLowerCase();
    hits.replaceChildren(list(all.filter((c) => !w || c.concept.toLowerCase().includes(w)).map((c) => link(
      filmHref(book.id, cat.episodeIdOf(c.station), c.t), c.concept, `${cat.stationById(c.station).title}${c.t !== undefined ? ` · ${clock(c.t)}` : ''}`))));
  };
  q.addEventListener('input', show); show();
  box.append(q, hits);
}

function study(box, cat, book) {
  say(box, 'The study sits beside every film: open a film and press N (Notes) for the questions its scenes answer, each with the synthesis\' answer.');
  const rows = el('div'); box.append(rows);
  Promise.all(Object.entries(cat.EPISODES).map(async ([id, e]) => {
    try {
      const r = await fetch(`./${book.notes}/${id}.json`); if (!r.ok) return null;
      const qs = Object.values((await r.json()).scenes ?? {}).flat();
      const d = el('div', 'lib-film'); d.append(link(filmHref(book.id, id), cat.stationById(e.station).title, plural(qs.length, 'question')));
      if (qs[0]) d.append(el('p', 'lib-q', qs[0].q));
      return d;
    } catch { return null; }
  })).then((all) => {
    const items = all.filter(Boolean);
    rows.replaceChildren(items.length ? list(items) : el('p', 'lib-note', 'The study notes are not written yet.'));
  });
}

export function doorsOf(m) {
  const book = m.course ? bookById(m.course) : null;
  if (book) {
    const door = (id, title, lede, fill) => ({ id, title, lede, render: fromCatalog(book, fill) });
    return [
      door('palace', 'Memory palace', `${SHELF.find((b) => b.id === book.id)?.emblem.palace ?? 'A place to walk in'}: each section has its own shape, and every station opens a film.`, palace),
      door('lessons', 'Lessons', 'Taught step by step in the lesson room; every plate is computed.', lessons),
      door('films', 'Films', 'Each idea acted out by real things, and the deep dives that branch from its scenes.', films),
      door('index', 'Concept index', 'Every concept told so far, and the moment a film tells it.', index),
      door('study', 'Study', 'The deep study\'s questions, answered beside the films.', study),
    ];
  }
  const own = m.href ? [link(m.href, m.name, 'its own address')] : [];
  return [{ id: 'study', title: 'To be studied', lede: 'This jar is empty: no palace, lessons or films have been compiled for it yet. When they are, its emblem will gather here.', render: (h) => { if (own.length) h.append(list(own)); } }];
}
