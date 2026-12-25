/**
 * The hall's words on the page: the plain list (the room's twin), the card in the rail, and the labels that
 * stand over the room's bays, pedestal and doors. Every text goes in through textContent; every address is
 * one of the model's own (a fixed list), never a stored or fetched string.
 */

const EDGE = 6;

function el(doc, tag, attrs = {}, text) {
  const n = doc.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) if (v !== null && v !== undefined) n.setAttribute(k, v);
  if (text !== undefined) n.textContent = text;
  return n;
}

const doorHref = (model, id) => model.doors.find((d) => d.id === id)?.href ?? '#';

function progressText(t, p) { return p.total - p.unknown === 0 ? t.fresh : t.progress(p); }

/** What Continue will open, in words; exported for the page's live region. */
export function goesText(model, t) {
  const c = model.continue;
  const chapter = model.chapters.find((x) => x.id === c.chapter);
  if (c.kind === 'run') return t.goes.run(chapter?.title ?? '');
  if (c.kind === 'repair') return t.goes.repair();
  if (c.kind === 'session') return t.goes.session(c.due);
  if (c.kind === 'lesson') return t.goes.lesson(chapter.title, chapter.questions.find((q) => q.id === c.question)?.title ?? c.node);
  return t.goes.start(chapter?.title ?? '');
}

/**
 * The plain list: where Continue goes (the strip's one Continue button opens it: the list repeats no
 * second button), each chapter with its state and its ways in, and every door.
 */
export function buildList(doc, host, model, t) {
  host.replaceChildren();
  host.append(el(doc, 'h2', { class: 'hall-list__title' }, t.courseName));
  host.append(el(doc, 'p', { class: 'hall-list__go', 'data-list-goes': '' }, goesText(model, t)));
  host.append(el(doc, 'h3', { class: 'hall-list__head' }, t.bays));
  const chapters = el(doc, 'ul', { class: 'hall-list__chapters' });
  for (const c of model.chapters) {
    const li = el(doc, 'li', { class: 'hall-list__chapter', 'data-chapter': c.id });
    li.append(el(doc, 'h4', {}, c.title), el(doc, 'p', { class: 'hall-list__state' }, progressText(t, c.progress)));
    const ways = el(doc, 'ul', { class: 'hall-list__ways', 'aria-label': t.questions });
    const way = (href, text) => { const li = el(doc, 'li'); li.append(el(doc, 'a', { class: 'tool', href }, text)); ways.append(li); };
    for (const q of c.questions) way(q.href, q.title);
    if (c.capstone) way(c.capstone, t.capstone);
    li.append(ways);
    chapters.append(li);
  }
  host.append(chapters, el(doc, 'h3', { class: 'hall-list__head' }, t.doors));
  const doors = el(doc, 'ul', { class: 'hall-list__doors' });
  for (const d of model.doors) {
    if (d.id === 'list') continue;
    const li = el(doc, 'li');
    li.append(el(doc, 'a', { class: 'tool', href: d.href, 'data-door-list': d.id }, t.door[d.id]));
    if (t.doorNote[d.id]) li.append(el(doc, 'span', { class: 'hall-list__note' }, ` ${t.doorNote[d.id]}`));
    doors.append(li);
  }
  host.append(doors);
}

/** The card: the course and where Continue goes; in a bay, that chapter, its state and its ways in. */
export function buildCard(doc, host, model, t, viewId) {
  host.replaceChildren();
  host.classList.add('is-in');
  const i = viewId?.startsWith('bay:') ? Number(viewId.slice(4)) : -1;
  const c = model.chapters[i];
  if (!c) {
    host.append(el(doc, 'p', { class: 'card__eyebrow' }, t.course), el(doc, 'h2', { class: 'card__title', id: 'card-title' }, t.courseName));
    host.append(el(doc, 'p', { class: 'card__body hall-card__body' }, t.courseBody), el(doc, 'p', { class: 'card__body hall-card__goes' }, goesText(model, t)));
    host.append(el(doc, 'p', { class: 'hall-card__hint' }, t.hint));
    return;
  }
  host.append(el(doc, 'p', { class: 'card__eyebrow' }, t.courseName), el(doc, 'h2', { class: 'card__title', id: 'card-title' }, c.title));
  host.append(el(doc, 'p', { class: 'card__body' }, progressText(t, c.progress)));
  const ways = el(doc, 'div', { class: 'hall-card__ways' });
  for (const q of c.questions) ways.append(el(doc, 'a', { class: 'tool', href: q.href }, q.title));
  if (c.capstone) ways.append(el(doc, 'a', { class: 'tool', href: c.capstone }, t.capstone));
  host.append(el(doc, 'p', { class: 'hall-card__head' }, t.questions), ways);
}

/**
 * Labels over the room: one button per bay (walks to it), the course over the pedestal, a link at each door.
 * place() puts them where their anchors are drawn; a label whose anchor is behind the camera or off the
 * stage is hidden from sight and from the keyboard.
 */
/** A bay button's name: the words it shows (title, then state), then what pressing it does (WCAG 2.5.3). */
export const bayName = (chapter, state, enter) => `${chapter.title} ${state}. ${enter(chapter.title)}`;

export function buildLabels(doc, host, model, t, stage, { enter }) {
  host.replaceChildren();
  const items = [];
  const add = (node, anchor) => { host.append(node); items.push({ node, anchor }); };
  model.chapters.forEach((c, i) => {
    const p = c.progress;
    const state = p.total - p.unknown === 0 ? t.fresh : t.short(p);
    const b = el(doc, 'button', { class: 'hall-label hall-label--bay', type: 'button', 'data-bay': String(i), 'aria-label': bayName(c, state, t.enter) });
    // A space between the two lines, so the button's own text reads as words and matches its name.
    b.append(el(doc, 'span', { class: 'hall-label__title' }, c.title), doc.createTextNode(' '), el(doc, 'span', { class: 'hall-label__state' }, state));
    b.addEventListener('click', () => enter(`bay:${i}`));
    add(b, stage.anchors.bays[i]);
  });
  add(el(doc, 'span', { class: 'hall-label hall-label--course' }, t.courseName), stage.anchors.pedestal);
  for (const [id, anchor] of Object.entries(stage.anchors.doors)) {
    add(el(doc, 'a', { class: 'hall-label hall-label--door', href: doorHref(model, id), 'data-door': id }, t.door[id]), anchor);
  }
  return {
    place() {
      const w = host.clientWidth; const h = host.clientHeight;
      for (const { node, anchor } of items) {
        const p = stage.project(anchor);
        const shown = p.front && p.x >= 0 && p.x <= w && p.y >= 0 && p.y <= h;
        node.hidden = !shown;
        if (!shown) continue;
        // Kept whole inside the stage: a label near an edge slides in rather than leaving the page.
        const half = node.offsetWidth / 2 + EDGE;
        const x = Math.min(Math.max(p.x, half), Math.max(half, w - half));
        const y = Math.max(p.y, node.offsetHeight + EDGE);
        node.style.left = `${Math.round(x)}px`; node.style.top = `${Math.round(y)}px`;
      }
    },
  };
}
