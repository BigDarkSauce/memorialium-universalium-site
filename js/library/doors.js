/**
 * The doors a memento opens onto, once it is on the table (docs/rebuild/library/00-DESIGN.md). For a compiled course
 * (Gödel, Escher, Bach) they lead into the memory palace, its sixteen films and their deep dives, the fifteen lessons,
 * the palace's concept index and the study (the deep study's questions beside each film). A memento that is not compiled
 * yet has one door: its own address, if the owner gave one, and the words "to be studied".
 *
 *   doorsOf(memento) -> [{ id, title, lede, render(host) }]   (render fills a panel with real links; slow lists load lazily)
 */
import { STATIONS, conceptIndex } from '../cinema/catalog.js';
import { EPISODES, episodeIdOf } from '../cinema/episodes/index.js';

function el(tag, cls, text) { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
function link(href, name, meta) {
  const a = el('a', 'lib-link'); a.href = href;
  a.append(el('span', 'lib-link__name', name)); if (meta) a.append(el('span', 'lib-link__meta', meta));
  return a;
}
const list = (items) => { const ol = el('ol', 'lib-links'); for (const x of items) { const li = el('li'); li.append(x); ol.append(li); } return ol; };
const clock = (t) => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;

function films(host) {
  const items = Object.entries(EPISODES).map(([id, e]) => {
    const st = STATIONS.find((s) => s.id === e.station);
    const li = el('div', 'lib-film');
    li.append(link(`./cinema.html#${id}`, st?.title ?? id, `Film ${e.number}`));
    const more = el('button', 'lib-more', 'Deep dives'); more.type = 'button'; more.setAttribute('aria-expanded', 'false');
    const box = el('div', 'lib-dives'); box.hidden = true;
    more.addEventListener('click', async () => {
      const open = box.hidden; box.hidden = !open; more.setAttribute('aria-expanded', String(open));
      if (!open || box.childElementCount) return;
      box.append(el('p', 'lib-note', 'Opening the film\'s shelf…'));
      try {
        const mod = await e.load();
        box.replaceChildren(list((mod.DEEPER ?? []).map((d) => link(`./cinema.html#${d.id}`, d.title, d.blurb))));
        if (!(mod.DEEPER ?? []).length) box.replaceChildren(el('p', 'lib-note', 'This film has no deep dives yet.'));
      } catch { box.replaceChildren(el('p', 'lib-note', 'The deep dives could not be loaded.')); }
    });
    li.append(more, box); return li;
  });
  host.append(list(items));
}

function lessons(host) {
  const seen = new Map();
  for (const s of STATIONS) if (!seen.has(s.lesson.href)) seen.set(s.lesson.href, s.lesson);
  const ordered = [...seen.values()].sort((a, b) => Number(/unit=u(\d+)/.exec(a.href)[1]) - Number(/unit=u(\d+)/.exec(b.href)[1]));
  host.append(list(ordered.map((l) => link(l.href, l.title, `Lesson ${/unit=u(\d+)/.exec(l.href)[1]}`))));
}

function index(host) {
  const q = el('input', 'lib-input'); q.type = 'search'; q.placeholder = 'Find a concept'; q.setAttribute('aria-label', 'Find a concept');
  const box = el('div');
  const all = conceptIndex();
  const show = () => {
    const w = q.value.trim().toLowerCase();
    const hits = all.filter((c) => !w || c.concept.toLowerCase().includes(w));
    box.replaceChildren(list(hits.map((c) => {
      const id = episodeIdOf(c.station); const st = STATIONS.find((s) => s.id === c.station);
      return link(`./cinema.html#${id}${c.t !== undefined ? `@${c.t}` : ''}`, c.concept, `${st.title}${c.t !== undefined ? ` · ${clock(c.t)}` : ''}`);
    })));
  };
  q.addEventListener('input', show); show();
  host.append(q, box);
}

function study(host) {
  host.append(el('p', 'lib-note', 'The study sits beside every film: open a film and press N (Notes) for the questions its scenes answer, each with the synthesis\' answer.'));
  const box = el('div'); host.append(box);
  Promise.all(Object.keys(EPISODES).map(async (id) => {
    try {
      const r = await fetch(`./js/cinema/notes/${id}.json`); if (!r.ok) return null;
      const j = await r.json(); const qs = Object.values(j.scenes ?? {}).flat();
      return { id, qs };
    } catch { return null; }
  })).then((rows) => {
    const items = rows.filter(Boolean).map(({ id, qs }) => {
      const st = STATIONS.find((s) => s.id === EPISODES[id].station);
      const d = el('div', 'lib-film'); d.append(link(`./cinema.html#${id}`, st.title, `${qs.length} questions`));
      if (qs[0]) d.append(el('p', 'lib-q', qs[0].q));
      return d;
    });
    box.replaceChildren(items.length ? list(items) : el('p', 'lib-note', 'The study notes could not be read.'));
  });
}

export function doorsOf(m) {
  if (m.course === 'geb') {
    return [
      { id: 'palace', title: 'Memory palace', lede: 'Two boards of eight stations, a strange loop of stairs: walk in and open any station.', render: (h) => h.append(list([link('./cinema.html#part1', 'Part I · The golden braid', 'eight stations'), link('./cinema.html#part2', 'Part II · The eternal braid', 'eight stations')])) },
      { id: 'lessons', title: 'Lessons', lede: 'Fifteen lessons, each opening with a dialogue between Figure and Ground; every plate is computed.', render: lessons },
      { id: 'films', title: 'Films', lede: 'Sixteen films in sand, light, fire and threads, and the deep dives that branch from their scenes.', render: films },
      { id: 'index', title: 'Concept index', lede: 'Every concept of the palace, and the moment a film tells it.', render: index },
      { id: 'study', title: 'Study', lede: 'The deep study\'s questions, answered beside the films.', render: study },
    ];
  }
  const own = m.href ? [link(m.href, m.name, 'its own address')] : [];
  return [{ id: 'study', title: 'To be studied', lede: 'This jar is empty: no palace, lessons or films have been compiled for it yet. When they are, its emblem will gather here.', render: (h) => { if (own.length) h.append(list(own)); } }];
}
