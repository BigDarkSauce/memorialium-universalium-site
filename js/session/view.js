// What the session page draws: the start, one question, what the model says about the answer, the end.
// It draws what logic.js and main.js hand it and decides nothing; a key never reaches it before the
// answer is judged. Text goes in as text (textContent), never as markup.
import { relationFigure, relationSwatchEl } from '../figure/_core/dom/relation-dom.js';

const el = (doc, tag, cls, text) => { const n = doc.createElement(tag); if (cls) n.className = cls; if (text !== undefined) n.textContent = text; return n; };
const button = (doc, cls, text) => { const b = el(doc, 'button', cls, text); b.type = 'button'; return b; };

function heading(doc, text, eyebrow) {
  const out = [];
  if (eyebrow) out.push(el(doc, 'p', 'sitting__eyebrow', eyebrow));
  const h = el(doc, 'h2', 'sitting__title', text);
  h.id = 'sitting-title';
  out.push(h);
  return out;
}

/** @param {{ count: number, due: number, fresh: number, nextWhen: string|null, lessons: { title: string, href: string }[], demoDays: number }} m */
export function drawIntro(doc, sheet, m, handlers, t) {
  const kids = heading(doc, t('intro.title'));
  if (m.count > 0) {
    kids.push(el(doc, 'p', 'sitting__body', t(m.count === 1 ? 'intro.goal.one' : 'intro.goal', { n: m.count, due: m.due, fresh: m.fresh })));
    kids.push(el(doc, 'p', 'sitting__note', t('intro.rule')));
  } else {
    kids.push(el(doc, 'p', 'sitting__body', t('intro.none')));
    kids.push(el(doc, 'p', 'sitting__note', m.nextWhen ? t('intro.none.next', { when: m.nextWhen }) : t('intro.none.open')));
  }
  const nav = el(doc, 'nav', 'sitting__links');
  nav.setAttribute('aria-label', t('intro.lessons'));
  for (const l of m.lessons) { const a = el(doc, 'a', 'tool', l.title); a.href = l.href; nav.append(a); }
  kids.push(nav);
  const demo = el(doc, 'div', 'sitting__demo');
  demo.setAttribute('role', 'group');
  demo.setAttribute('aria-label', t('demo.label'));
  const plus = button(doc, 'tool tool--small', t('demo.plus'));
  plus.dataset.demo = 'plus';
  plus.addEventListener('click', () => handlers.onDemo(m.demoDays + 2));
  const reset = button(doc, 'tool tool--small', t('demo.reset'));
  reset.dataset.demo = 'reset';
  reset.disabled = m.demoDays === 0;
  reset.addEventListener('click', () => handlers.onDemo(0));
  demo.append(el(doc, 'p', 'sitting__note', t('demo.why')), plus, reset);
  kids.push(demo);
  sheet.replaceChildren(...kids);
}

function choiceGroup(doc, v, x, handlers, label) {
  const group = el(doc, 'div', 'card__choices');
  group.setAttribute('role', 'radiogroup');
  group.setAttribute('aria-label', label);
  for (const c of v.options) {
    const b = button(doc, 'choice');
    b.setAttribute('role', 'radio');
    b.setAttribute('aria-checked', String(x.answer === c.id));
    b.dataset.option = c.id;
    b.disabled = x.locked;
    b.append(el(doc, 'span', 'choice__label', c.label));
    b.addEventListener('click', () => handlers.onAnswer(c.id, `[data-option="${CSS.escape(c.id)}"]`));
    group.append(b);
  }
  return group;
}

function numberBox(doc, v, x, handlers, t) {
  const wrap = el(doc, 'div', 'sitting__number');
  const dl = el(doc, 'dl', 'sitting__givens');
  for (const g of v.givens) dl.append(el(doc, 'dt', '', g.label), el(doc, 'dd', '', x.say(g.value)));
  const input = el(doc, 'input', 'sitting__input');
  input.type = 'text';
  input.inputMode = 'decimal';
  input.autocomplete = 'off';
  input.maxLength = 24;
  input.value = typeof x.answer === 'string' ? x.answer : '';
  input.dataset.number = '';
  input.disabled = x.locked;
  input.setAttribute('aria-label', v.unit ? t('number.unit', { unit: v.unit }) : t('number.label'));
  input.addEventListener('input', () => handlers.onType(input.value));
  input.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); handlers.onEnter(); } });
  const row = el(doc, 'div', 'sitting__answer');
  row.append(input);
  if (v.unit) row.append(el(doc, 'span', 'sitting__unit', v.unit));
  wrap.append(dl, el(doc, 'p', 'sitting__ask', v.prompt), row);
  return wrap;
}

function orderList(doc, v, x, handlers, t) {
  const order = Array.isArray(x.answer) ? x.answer : v.steps.map((s) => s.id);
  const label = new Map(v.steps.map((s) => [s.id, s.label]));
  const ol = el(doc, 'ol', 'sitting__order');
  order.forEach((id, i) => {
    const li = el(doc, 'li', 'sitting__row');
    li.dataset.step = id;
    li.append(el(doc, 'span', 'sitting__pos', String(i + 1)), el(doc, 'span', 'sitting__steplabel', label.get(id)));
    for (const dir of ['up', 'down']) {
      const b = button(doc, 'tool tool--small sitting__move', dir === 'up' ? '↑' : '↓');
      b.dataset.move = dir;
      b.setAttribute('aria-label', t(`order.${dir}`, { name: label.get(id) }));
      b.disabled = x.locked || (dir === 'up' ? i === 0 : i === order.length - 1);
      b.addEventListener('click', () => handlers.onMove(id, dir === 'up' ? -1 : 1, `[data-step="${CSS.escape(id)}"] [data-move="${dir}"]`));
      li.append(b);
    }
    ol.append(li);
  });
  return ol;
}

function edgeBox(doc, v, x, handlers, t) {
  const wrap = el(doc, 'div', 'sitting__edge');
  // The two ends drawn as nodes and the learner's link between them, in the grammar the lessons use.
  const drawn = relationFigure(doc, { from: v.from, to: v.to, type: x.answer?.relation ?? null, lang: x.lang ?? (doc.documentElement.lang?.startsWith('ru') ? 'ru' : 'en') });
  const group = el(doc, 'div', 'sitting__relations');
  group.setAttribute('role', 'radiogroup');
  group.setAttribute('aria-label', t('ask.edge'));
  for (const r of v.relations) {
    const b = button(doc, 'choice');
    b.setAttribute('role', 'radio');
    b.setAttribute('aria-checked', String(x.answer?.relation === r));
    b.dataset.relation = r;
    b.disabled = x.locked;
    b.append(relationSwatchEl(doc, r), el(doc, 'span', 'choice__label', x.relationName(r)));
    b.addEventListener('click', () => handlers.onAnswer({ relation: r }, `[data-relation="${CSS.escape(r)}"]`));
    group.append(b);
  }
  wrap.append(drawn, group);
  return wrap;
}

function sureRow(doc, x, handlers, t) {
  const row = el(doc, 'div', 'sitting__sure');
  row.setAttribute('role', 'group');
  row.setAttribute('aria-label', t('sure'));
  row.append(el(doc, 'p', 'sitting__ask', t('sure')));
  for (const level of [1, 2, 3]) {
    const b = button(doc, 'tool', t(`sure.${level}`));
    b.dataset.sure = String(level);
    b.addEventListener('click', () => handlers.onSure(level));
    row.append(b);
  }
  return row;
}

/**
 * The picture of a question's step: its still, and over it the lesson's own figure where main.js can play
 * one (the host carries data-live-host; the still stays if the figure cannot be drawn).
 * @param {{ live: object|null, still: string|null }} p
 */
function pictureOf(doc, p, t) {
  const img = p.still ? el(doc, 'img', 'sitting__picture') : null;
  if (img) { img.src = p.still; img.alt = t(p.before ? 'picture.before' : 'picture.alt'); img.decoding = 'async'; }
  const caption = p.before ? el(doc, 'p', 'sitting__note sitting__before', t('picture.before')) : null;
  if (!p.live) {
    if (!img) return doc.createComment('no picture');
    if (!caption) return img;
    const fig = el(doc, 'div', 'sitting__pictured');
    fig.append(img, caption);
    return fig;
  }
  const host = el(doc, 'div', 'sitting__live');
  host.dataset.liveHost = 'picture';
  if (p.before) host.dataset.before = '';
  host.setAttribute('role', 'img');
  host.setAttribute('aria-label', t(p.before ? 'picture.before' : 'picture.figure'));
  if (img) { img.alt = ''; host.append(img); }
  if (!caption) return host;
  const fig = el(doc, 'div', 'sitting__pictured');
  fig.append(host, caption);
  return fig;
}

const ASK = { choice: 'ask.choice', number: 'ask.number', order: 'ask.order', edge: 'ask.edge' };

/**
 * One question. @param {object} v logic.js `viewOf`
 * @param {{ answer: unknown, locked: boolean, asking: boolean, hints: string[], note: string, picture: string|null,
 *           eyebrow: string, say: (n: number) => string, relationName: (type: string) => string, lang?: string }} x
 */
export function drawItem(doc, sheet, v, x, handlers, t) {
  const kids = [];
  if (v.rebuild) kids.push(el(doc, 'p', 'sitting__away', t('picture.away')));
  else if (x.picture) kids.push(pictureOf(doc, x.picture, t));
  const ask = v.rebuild ? t('ask.rebuild') : t(ASK[v.kind]);
  // The heading is the item's own short prompt; the lesson's words are the body under it.
  kids.push(...heading(doc, x.head.title, x.eyebrow));
  if (x.head.body) kids.push(el(doc, 'p', 'sitting__body', x.head.body));
  if (x.head.ask) kids.push(el(doc, 'p', 'sitting__ask', x.head.ask));
  if (v.kind === 'choice') kids.push(choiceGroup(doc, v, x, handlers, ask));
  if (v.kind === 'number') kids.push(numberBox(doc, v, x, handlers, t));
  if (v.kind === 'order') kids.push(orderList(doc, v, x, handlers, t));
  if (v.kind === 'edge') kids.push(edgeBox(doc, v, x, handlers, t));
  for (const h of x.hints) { const p = el(doc, 'p', 'sitting__hint', h); p.dataset.hint = ''; kids.push(p); }
  if (x.note) { const p = el(doc, 'p', 'sitting__warn', x.note); p.dataset.warn = ''; kids.push(p); }
  if (x.asking) kids.push(sureRow(doc, x, handlers, t));
  // While the page asks how sure, the answer and that question are what matters: the rest of the sheet steps back.
  sheet.dataset.asking = String(x.asking === true);
  sheet.replaceChildren(...kids);
}

/**
 * What the model says about the answer.
 * @param {{ outcome: string, answer: string, why: string, href: string|null, eyebrow: string, shown: boolean,
 *           replay: { label: string, picture: string|null, right: boolean }[]|null }} m
 */
export function drawFeedback(doc, sheet, m, t) {
  const kids = heading(doc, t(m.outcome), m.eyebrow);
  kids[kids.length - 1].dataset.outcome = m.outcome;
  kids.push(el(doc, 'p', 'sitting__body', t('answer.is', { answer: m.answer })));
  if (m.shown) { const p = el(doc, 'p', 'sitting__hint', t('answer.shown')); p.dataset.nocredit = ''; kids.push(p); }
  if (m.why) kids.push(el(doc, 'p', 'sitting__note', t('why', { claim: m.why })));
  if (m.replay) {
    kids.push(el(doc, 'p', 'sitting__ask', t('replay')));
    // Where the lesson is drawn as a figure the chain is played as that figure; else each step's still is shown, and said to be a still.
    kids.push(el(doc, 'p', 'sitting__note', t(m.replay.live ? 'replay.figure' : 'replay.stills')));
    if (m.replay.live) {
      const host = el(doc, 'div', 'sitting__live');
      host.dataset.liveHost = 'replay';
      const again = button(doc, 'tool tool--small', t('replay.again'));
      again.dataset.replay = 'again';
      kids.push(host, again);
    }
    const ol = el(doc, 'ol', m.replay.live ? 'sitting__replay sitting__replay--played' : 'sitting__replay');
    for (const r of m.replay.frames) {
      const li = el(doc, 'li', 'sitting__frame');
      li.dataset.right = String(r.right);
      li.dataset.frame = r.id;
      if (m.replay.live) { /* the figure above plays this step: no still is repeated here */ } else if (r.picture) { const img = el(doc, 'img', 'sitting__still'); img.src = r.picture; img.alt = ''; img.loading = 'lazy'; li.append(img); } else li.append(el(doc, 'span', 'sitting__nostill', t('replay.none')));
      li.append(el(doc, 'span', 'sitting__steplabel', r.label), el(doc, 'span', 'choice__tag', t(r.right ? 'replay.right' : 'replay.wrong')));
      ol.append(li);
    }
    kids.push(ol);
  }
  if (m.href) { const a = el(doc, 'a', 'tool', t('open.step')); a.href = m.href; a.dataset.openStep = ''; kids.push(a); }
  sheet.replaceChildren(...kids);
}

/** "What changed": one block per lesson, each row a short name, the change in words, and its way to the atlas. */
function movedGroups(doc, groups, t) {
  const wrap = el(doc, 'div', 'sitting__moved');
  wrap.dataset.end = 'moved';
  for (const g of groups) {
    wrap.append(el(doc, 'h4', 'sitting__lesson', g.title));
    const ul = el(doc, 'ul', 'sitting__list sitting__rows');
    for (const r of g.rows) {
      const li = el(doc, 'li', 'sitting__row');
      const a = el(doc, 'a', 'sitting__rowlink', r.name);
      a.href = r.href;
      a.setAttribute('aria-label', `${r.name}: ${r.change}, ${t('end.on.atlas')}`);
      li.append(a, el(doc, 'span', 'choice__tag sitting__change', r.change));
      ul.append(li);
    }
    wrap.append(ul);
  }
  return wrap;
}

/** @param {{ asked: string, groups: object[], sure: string[], next: string[], atlasHref: string }} m lines already in the page's language */
export function drawEnd(doc, sheet, m, t) {
  const kids = heading(doc, t('end.title'));
  kids.push(el(doc, 'p', 'sitting__body', m.asked));
  kids.push(el(doc, 'h3', 'sitting__sub', t('end.moved')));
  kids.push(m.groups.length ? movedGroups(doc, m.groups, t) : el(doc, 'p', 'sitting__note', t('end.moved.none')));
  const part = (title, lines, none, name) => {
    kids.push(el(doc, 'h3', 'sitting__sub', title));
    if (!lines.length) { kids.push(el(doc, 'p', 'sitting__note', none)); return; }
    const ul = el(doc, 'ul', 'sitting__list');
    ul.dataset.end = name;
    for (const line of lines) ul.append(el(doc, 'li', '', line));
    kids.push(ul);
  };
  part(t('end.sure'), m.sure, t('end.sure.none'), 'sure');
  part(t('end.next'), m.next, t('end.next.none'), 'next');
  const nav = el(doc, 'nav', 'sitting__links');
  nav.setAttribute('aria-label', t('end.atlas'));
  nav.dataset.end = 'atlas';
  const a = el(doc, 'a', 'tool', t('end.atlas'));
  a.href = m.atlasHref;
  nav.append(a);
  kids.push(nav);
  sheet.replaceChildren(...kids);
}
