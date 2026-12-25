// Entry of the session page (session.html): loads the lessons and their catalogues (load.js), opens the
// learner's ledger with the one clock (js/learn/open.js), plans the sitting (core/learn `planSession`), and
// runs it one question at a time (run.js acts, paint.js draws): answer, how sure, the model's verdict, next.
// The page keeps each item's key in memory and draws it only after the answer is judged.
import { cellKey } from '../core/learn/index.js';
import { TYPE_PHRASE } from '../core/atlas/index.js';
import { pickLang } from '../shell/strings.js';
import { markMoreY } from '../shell/scroll.js';
import { pageClock } from '../learn/clock.js';
import { openLedger, ledgerNotes } from '../learn/open.js';
import { createLiveHost } from './live-host.js';
import { offered, rightAnswerOf } from './logic.js';
import { sessionStrings } from './words.js';
import { relationName as relationSentence } from './view-model.js';
import { loadLessons, loadAtlas } from './load.js';
import { createRun } from './run.js';
import { createPaint } from './paint.js';
import { watchNotation } from '../shell/notate.js';

watchNotation(document.body, window);   // notation drawn as notation: σ_D², CO2

const THEMES = new Set(['day', 'night']);

/** The page's elements, by their data attributes; a page without one of them is not this page. */
function elementsOf(doc) {
  const $ = (sel) => { const n = doc.querySelector(sel); if (!n) throw new Error(`session: the page has no ${sel}`); return n; };
  return { $, sheet: $('[data-sheet]'), main: $('[data-region="main"]'), go: $('[data-primary]'), hint: $('[data-act="hint"]'), live: $('[data-live]'), count: $('[data-count]'), where: $('[data-where]'), demo: $('[data-demo-clock]') };
}

/** The page's words, its language mark and the links that keep the language. */
function dress(doc, t, keepLang) {
  doc.title = t('doc.title');
  for (const n of doc.querySelectorAll('[data-word]')) n.textContent = t(n.dataset.word);
  for (const a of doc.querySelectorAll('a[data-keep-lang]')) a.href = keepLang(a.getAttribute('href'));
}

/** While the page asks how sure, the answer given and that question are in sight together. */
function keepTogetherIn(els) {
  const answer = els.sheet.querySelector('.card__choices, .sitting__relations, .sitting__order, .sitting__number');
  const sure = els.sheet.querySelector('.sitting__sure');
  if (!answer || !sure) return;
  const box = els.main.getBoundingClientRect();
  const top = answer.getBoundingClientRect().top - box.top + els.main.scrollTop - 8;
  const bottom = sure.getBoundingClientRect().bottom - box.top + els.main.scrollTop + 8;
  els.main.scrollTop = Math.max(0, bottom - top <= els.main.clientHeight ? top : bottom - els.main.clientHeight);
  markMoreY(els.main);
}

/** What the page says about its clock and its record, under the top bar. */
function sayClockAndRecord(els, clock, opened, t, lang) {
  const lines = [];
  if (clock.offsetDays() > 0) lines.push(t('demo.clock', { n: clock.offsetDays() }));
  lines.push(...ledgerNotes({ ...opened, demo: false }, lang));
  if (!lines.length) return;
  els.demo.hidden = false;
  els.demo.textContent = lines.join(' ');
}

async function main(lang) {
  const doc = document;
  const root = doc.documentElement;
  const params = new URLSearchParams(location.search);
  root.lang = lang;
  if (THEMES.has(params.get('theme'))) root.dataset.theme = params.get('theme');
  const t = sessionStrings(lang);
  const els = elementsOf(doc);
  const keepLang = (href) => (params.has('lang') ? `${href}${href.includes('?') ? '&' : '?'}lang=${lang}` : href);
  dress(doc, t, keepLang);

  const clock = pageClock(window);
  const [lessons, { atlas, stills }, opened] = await Promise.all([loadLessons(), loadAtlas(), openLedger(window, clock, { session: `session-${clock.now().toString(36)}` })]);
  const { store } = opened;
  if (store.damaged()) throw new Error('the stored ledger cannot be read');
  const catalog = lessons.flatMap((l) => l.entries);
  const session = store.session();
  const relationName = (type) => TYPE_PHRASE[type]?.[lang] ?? TYPE_PHRASE[type]?.en ?? type;
  const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches || root.dataset.motion === 'reduced';
  const s = { phase: 'intro', before: store.events(), plan: offered(store.events(), catalog, clock.now(), session), index: 0, item: null, answer: null, asking: false, judging: false, hints: [], used: 0, note: '', since: 0, last: null };
  const cx = {
    doc, root, s, store, clock, lang, t, els, params, session, lessons, catalog, atlas, stills, keepLang, relationName,
    byLesson: new Map(lessons.map((l) => [l.id, l])),
    theme: () => root.dataset.theme ?? (matchMedia('(prefers-color-scheme: dark)').matches ? 'night' : 'day'),
    say: (n) => String(n).replace('.', lang === 'ru' ? ',' : '.'),
    // A relation is named by its short sentence on the map, not by two whole claims.
    nameOf: (entry) => relationSentence(atlas, entry, lang) ?? (entry.target.kind === 'claim' && entry.hints[lang].relation ? entry.hints[lang].relation : entry.text[lang].prompt),
    answerWords: (o, item) => (item.type === 'edge' ? `${o.entry.text[lang].from} ${relationName(item.key.relation)} ${o.entry.text[lang].to}` : rightAnswerOf(o, item, lang)),
    now: () => s.plan[s.index],
    focusOn: (sel) => { (els.sheet.querySelector(sel) ?? els.go).focus({ preventScroll: false }); markMoreY(els.main); },
    keepTogether: () => keepTogetherIn(els),
  };
  cx.live = createLiveHost({ doc, root, lang, reduced, label: t('picture.figure'), sheet: () => els.sheet, after: () => markMoreY(els.main) });
  const run = createRun(cx);
  cx.handlers = () => run.handlers;
  cx.draw = createPaint(cx).draw;
  sayClockAndRecord(els, clock, opened, t, lang);

  els.go.addEventListener('click', () => run.primary());
  els.hint.addEventListener('click', () => { run.takeHint(); });
  els.$('[data-down]').addEventListener('click', () => { els.main.scrollTop += Math.max(48, Math.round(els.main.clientHeight * 0.8)); markMoreY(els.main); });
  els.main.addEventListener('scroll', () => markMoreY(els.main), { passive: true });
  // A picture that arrives after the question is drawn makes the sheet taller: whether more lies below is measured again.
  new ResizeObserver(() => markMoreY(els.main)).observe(els.sheet);
  window.addEventListener('resize', () => markMoreY(els.main));
  cx.draw();

  // Read-only handle for the check tool: what is offered and where the sitting is. No key is in it.
  globalThis.__session = Object.freeze({
    session, phase: () => s.phase, index: () => s.index, now: () => clock.now(), offsetDays: () => clock.offsetDays(),
    plan: () => s.plan.map((o) => ({ cell: `${o.lesson}:${cellKey(o.target, o.facet)}`, lesson: o.lesson, itemType: o.itemType, seed: o.seed, reason: o.reason, rebuild: o.entry.mode === 'rebuild' })),
    events: () => store.events().map((e) => ({ ...e })),
    used: () => s.used,
    demoLedger: () => opened.demo,
  });
  root.dataset.ready = 'true';
}

if (typeof document !== 'undefined') {
  const lang = pickLang(location.search, globalThis.navigator?.languages ?? []);
  main(lang).catch((e) => {
    const sheet = document.querySelector('[data-sheet]');
    if (sheet) sheet.textContent = sessionStrings(lang)('load.error', { reason: String(e?.message ?? e).slice(0, 200) });
    document.documentElement.dataset.ready = 'error';
    document.documentElement.dataset.startError = String(e?.message ?? e).slice(0, 300);
  });
}
