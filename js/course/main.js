// The compiled course page (course.html?course=<corpus id>[&lang=en|ru][&theme=day|night]). Loads the
// course compiled by tools/compile-course.mjs, lists chapters and units, and shows a reading in place with
// its rung named. Every text goes in through textContent; the address names a course by a plain id only.
import { courseView, COURSE_ID, WORDS } from './model.js';
import { readingView } from '../arche/_fallback/index.js';
import { FIGURE_FILE } from '../core/author2/figures.js';

const THEMES = new Set(['day', 'night']);
const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text !== undefined) n.textContent = text; return n; };

function note(text) {
  const p = document.querySelector('[data-note]');
  p.hidden = false;
  p.textContent = text;
}

function drawToc(view) {
  const toc = document.querySelector('[data-toc]');
  toc.replaceChildren();
  for (const ch of view.chapters) {
    const sec = el('section', 'course__chapter');
    const h2 = el('h2', 'course__chapter-title', ch.title);
    if (ch.lang) h2.lang = ch.lang; // the document's own words keep their language on a Russian page
    sec.append(h2);
    const ul = el('ul', 'course__units');
    for (const u of ch.units) {
      const li = el('li', `course__unit course__unit--${u.kind}`);
      const head = u.href ? el('a', 'course__unit-link', u.title) : el('span', 'course__unit-link', u.title);
      if (u.href) head.href = u.href;
      if (u.lang) head.lang = u.lang;
      li.append(head, el('span', 'course__unit-kind', u.label));
      ul.append(li);
    }
    sec.append(ul);
    toc.append(sec);
  }
}

/** The document's own figure (rung L2): the file the tool cropped, with the caption the document prints. */
function figureOf(v, courseId) {
  if (!v.figure || !FIGURE_FILE.test(v.figure.file)) return [];
  const fig = el('figure', 'course__figure');
  const img = el('img', 'course__figure-img');
  img.src = new URL(`../../examples/corpus/${courseId}/compiled/figures/${v.figure.file}`, import.meta.url).href;
  img.alt = v.figure.caption;
  fig.append(img, el('figcaption', 'course__quote', `“${v.figure.caption}” · ${v.figure.where}`));
  return [fig];
}

function drawReading(unit, lang, courseId) {
  const box = document.querySelector('[data-reading]');
  const w = WORDS[lang] ?? WORDS.en;
  if (!unit) { box.hidden = true; box.replaceChildren(); return; }
  const v = readingView(unit, lang);
  const back = el('a', 'course__back', w.back);
  back.href = '#';
  const list = el('ol', 'course__claims');
  for (const item of v.items) {
    const li = el('li', 'course__claim');
    li.append(el('p', 'course__claim-text', item.text));
    const q = el('blockquote', 'course__quote', `“${item.quote}”`);
    li.append(q, el('p', 'course__where', item.where));
    list.append(li);
  }
  const links = el('ul', 'course__links');
  for (const l of v.links) links.append(el('li', `course__link course__link--${l.provenance.toLowerCase()}`, `${l.from} — ${l.phrase} — ${l.to} (${l.provenance === 'SOURCE' ? w.stated : w.inference})`));
  box.replaceChildren(back, el('h2', 'course__reading-title', unit.title), el('p', 'course__rung', v.heading), el('p', 'course__reason', v.reason), ...figureOf(v, courseId), list, ...(v.links.length ? [links] : []));
  box.hidden = false;
  box.querySelector('h2').tabIndex = -1;
  box.querySelector('h2').focus();
}

async function main() {
  const params = new URLSearchParams(location.search);
  const lang = params.get('lang') === 'ru' ? 'ru' : 'en';
  document.documentElement.lang = lang;
  const theme = params.get('theme');
  if (THEMES.has(theme)) document.documentElement.dataset.theme = theme;
  const id = params.get('course') ?? '';
  if (!COURSE_ID.test(id)) { note(lang === 'ru' ? 'Адрес не называет курс.' : 'The address names no course.'); return; }
  const res = await fetch(new URL(`../../examples/corpus/${id}/compiled/course.json`, import.meta.url));
  if (!res.ok) { note(lang === 'ru' ? `Курс не найден (${res.status}).` : `The course could not be loaded (${res.status}).`); return; }
  const course = await res.json();
  const view = courseView(course, id, lang);
  document.querySelector('[data-title]').textContent = view.title;
  document.querySelector('[data-source]').textContent = `${view.source} · ${view.cost}`;
  drawToc(view);
  const units = new Map(course.chapters.flatMap((c) => c.units).filter((u) => u.kind === 'reading').map((u) => [u.id, u]));
  const show = () => drawReading(units.get(decodeURIComponent(location.hash.replace(/^#u-/, ''))), lang, id);
  window.addEventListener('hashchange', show);
  show();
  document.documentElement.dataset.ready = 'yes';
}

main().catch((e) => { note(String(e?.message ?? e).slice(0, 200)); document.documentElement.dataset.ready = 'error'; });
