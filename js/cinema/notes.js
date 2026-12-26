/**
 * Study notes beside the film: for the scene on screen, the questions of the GEB deep study that this scene answers
 * (docs/rebuild/geb-study, built into js/cinema/notes/<film>.json by tools/notes-build.mjs; another book's notes lie in its own
 * folder, js/cinema/books/index.js `notes`, passed as base), each opening to its
 * subquestions and the written answer of the synthesis. A drawer at the right; the film keeps playing.
 *
 *   createNotes(host, { base }) -> { show(filmId, sceneId, sceneTitle), toggle(on?), isOpen(), dispose() }
 * Markers in the answers: [inf] inferred from the book, [ana] our analogy, [ext] outside the book, [unc] uncertain.
 */
const MARK = Object.freeze({ inf: 'inferred', ana: 'analogy', ext: 'outside the book', unc: 'uncertain' });

function el(tag, cls, text) { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }

/** A paragraph of the synthesis as safe nodes: **bold**, *italic*, `code` and the [inf] [ana] [ext] [unc] markers. */
function para(text) {
  const p = el('p', 'cine-notes__p');
  for (const part of text.split(/(\*\*[^*]+\*\*|\*[^*\s][^*]*\*|`[^`]+`|\[(?:inf|ana|ext|unc)\])/g)) {
    if (!part) continue;
    const m = /^\[(inf|ana|ext|unc)\]$/.exec(part);
    if (m) p.append(el('span', `cine-notes__mark cine-notes__mark--${m[1]}`, MARK[m[1]]));
    else if (part.startsWith('**')) p.append(el('strong', null, part.slice(2, -2)));
    else if (part.startsWith('`')) p.append(el('code', null, part.slice(1, -1)));
    else if (/^\*[^*]/.test(part) && part.endsWith('*')) p.append(el('em', null, part.slice(1, -1)));
    else p.append(document.createTextNode(part));
  }
  return p;
}

export function createNotes(host, { base = './js/cinema/notes' } = {}) {
  const panel = el('aside', 'cine-notes'); panel.hidden = true; panel.setAttribute('aria-label', 'Study notes');
  const head = el('header', 'cine-notes__head');
  const kicker = el('p', 'cine-notes__k', 'Study notes'); const title = el('h2', 'cine-notes__h');
  const close = el('button', 'cine-btn cine-btn--ghost cine-notes__x', '×'); close.type = 'button'; close.title = 'Close the notes (N)';
  head.append(kicker, title, close);
  const body = el('div', 'cine-notes__body');
  panel.append(head, body); host.append(panel);
  const cache = new Map(); let shown = null; let open = false;
  close.addEventListener('click', () => toggle(false));

  async function load(film) {
    if (!cache.has(film)) cache.set(film, fetch(`${base}/${film}.json`).then((r) => (r.ok ? r.json() : null)).catch(() => null));
    return cache.get(film);
  }
  async function show(film, scene, sceneTitle) {
    const key = `${film}:${scene}`; if (key === shown) return; shown = key;
    title.textContent = sceneTitle ?? scene;
    const data = await load(film); if (shown !== key) return;
    const rows = data?.scenes?.[scene] ?? [];
    body.replaceChildren();
    if (!rows.length) { body.append(el('p', 'cine-notes__none', 'No study question is tied to this scene. The chapters before and after may hold them; Index lists every idea.')); return; }
    body.append(el('p', 'cine-notes__lead', `${rows.length} question${rows.length === 1 ? '' : 's'} this scene answers`));
    for (const r of rows) {
      const d = el('details', 'cine-notes__q');
      const s = el('summary', null); s.append(el('span', 'cine-notes__qt', r.q), el('span', 'cine-notes__where', `${r.section} · ${r.cluster}`));
      d.append(s);
      const sub = el('ul', 'cine-notes__sub'); for (const x of r.sub ?? []) sub.append(el('li', null, x)); d.append(sub);
      if (r.answer?.length) for (const a of r.answer) d.append(para(a));
      else d.append(el('p', 'cine-notes__none', 'The written answer is still being prepared; the scene shows the mechanism.'));
      body.append(d);
    }
  }
  function toggle(on = !open) { open = on; panel.hidden = !on; if (!on) shown = null; }
  return { show, toggle, isOpen: () => open, dispose: () => panel.remove() };
}
