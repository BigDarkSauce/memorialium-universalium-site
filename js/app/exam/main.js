// Entry of the exam page (exam.html, plan 3.11): loads every lesson on offer with its catalogue, opens the
// learner's ledger and the exam record with the one clock, and runs a mock paper: the coverage map and the
// choice of lessons, one question at a time with no marking, then the results and the readiness report.
// The page keeps no key: each item is made again from its seed when the paper is judged.
import { pickLang } from '../../shell/strings.js';
import { markMoreY } from '../../shell/scroll.js';
import { pageClock, demoClockMark } from '../../learn/clock.js';
import { openLedger } from '../../learn/open.js';
import { openStorage } from '../../learn/store.js';
import { poolOf, viewOf } from '../../core/exam/index.js';
import { loadExamLessons } from './lessons.js';
import { watchNotation } from '../../shell/notate.js';

watchNotation(document.body, window);   // notation drawn as notation: σ_D², CO2
import { openRecord, EXAM_KEY, DEMO_EXAM_KEY } from './record.js';
import { examStrings } from './words.js';
import { createRun, coverageNow, resultsNow, SIZES } from './run.js';
import { drawIntro } from './draw-intro.js';
import { drawItem } from './draw-item.js';
import { drawResults } from './draw-results.js';

const THEMES = new Set(['day', 'night']);
const MINUTE = 60000;

function elementsOf(doc) {
  const $ = (sel) => { const n = doc.querySelector(sel); if (!n) throw new Error(`exam: the page has no ${sel}`); return n; };
  return { $, sheet: $('[data-sheet]'), main: $('[data-region="main"]'), go: $('[data-primary]'), back: $('[data-act="back"]'), live: $('[data-live]'), where: $('[data-where]'), demo: $('[data-demo-clock]') };
}

function minutesLeft(cx) {
  const x = cx.s.sitting;
  if (!x?.paper.timed) return null;
  return Math.max(0, Math.ceil((x.paper.at + x.paper.minutes * MINUTE - cx.clock.now()) / MINUTE));
}

function drawWith(cx, run) {
  const { s, t, doc, els } = cx;
  // A drawing step may leave a part out (null): it is dropped, never appended as the text "null".
  const put = (parts) => els.sheet.append(...parts.filter(Boolean));
  return (focusSel) => {
    els.sheet.replaceChildren();
    els.back.hidden = s.phase !== 'item' || s.i === 0;
    if (s.phase === 'intro') {
      put(drawIntro({ doc, t, lang: cx.lang, lessons: cx.lessons, coverage: coverageNow(cx), chosen: s.chosen, size: s.size, timed: s.timed, missing: cx.missing, offsetDays: cx.clock.offsetDays(), sizes: SIZES, note: s.note,
        on: { lesson: (id, on) => { if (on) s.chosen.add(id); else s.chosen.delete(id); }, size: (n) => { s.size = n; cx.draw(); }, timed: (v) => { s.timed = v; }, demo: (days) => { cx.clock.setOffsetDays(days); location.reload(); } } }));
      els.go.textContent = t('start');
      els.where.textContent = '';
    } else if (s.phase === 'item') {
      const x = s.sitting;
      const it = x.paper.items[s.i];
      const view = viewOf(cx.pool.find((r) => r.cell === it.cell), it.seed, cx.lang);
      const left = minutesLeft(cx);
      if (s.note && s.i === 0) { const p = doc.createElement('p'); p.className = 'exam__note'; p.setAttribute('role', 'status'); p.textContent = s.note; els.sheet.append(p); }
      put(drawItem({ doc, t, lang: cx.lang, i: s.i, n: x.paper.items.length, view, answer: x.answers[s.i], sure: x.confidence[s.i], left: left === null ? null : t('item.left', { m: left }),
        setAnswer: (v, focus) => { run.answer(v).then(() => { if (focus) cx.draw(focus); }); }, setSure: (k) => { run.sure(k); } }));
      els.go.textContent = s.i === x.paper.items.length - 1 ? t('handin') : t('next');
      els.where.textContent = t('item.of', { i: s.i + 1, n: x.paper.items.length });
      cx.say(t('live.item', { i: s.i + 1, n: x.paper.items.length }));
    } else {
      put(drawResults({ doc, t, lang: cx.lang, lessons: cx.lessons, keepLang: cx.keepLang, ...resultsNow(cx) }));
      els.go.textContent = t('again');
      els.where.textContent = '';
      cx.say(t('live.end'));
    }
    cx.root.dataset.phase = s.phase;
    const target = typeof focusSel === 'string' && focusSel !== 'item' && focusSel !== 'end' && focusSel !== 'intro' ? els.sheet.querySelector(focusSel) : null;
    if (target) target.focus();
    else if (focusSel) (els.sheet.querySelector('input, button, a') ?? els.go).focus({ preventScroll: true });
    if (!target && focusSel) els.main.scrollTop = 0;
    markMoreY(els.main);
  };
}

async function main(lang) {
  const doc = document;
  const root = doc.documentElement;
  const params = new URLSearchParams(location.search);
  root.lang = lang;
  if (THEMES.has(params.get('theme'))) root.dataset.theme = params.get('theme');
  const t = examStrings(lang);
  const els = elementsOf(doc);
  const keepLang = (href) => (params.has('lang') ? `${href}${href.includes('?') ? '&' : '?'}lang=${lang}` : href);
  doc.title = t('doc.title');
  for (const n of doc.querySelectorAll('[data-word]')) n.textContent = t(n.dataset.word);
  for (const n of doc.querySelectorAll('[data-word-label]')) n.setAttribute('aria-label', t(n.dataset.wordLabel));
  for (const a of doc.querySelectorAll('a[data-keep-lang]')) a.href = keepLang(a.getAttribute('href'));

  const clock = pageClock(window);
  const [{ lessons, missing }, opened, storage] = await Promise.all([loadExamLessons(), openLedger(window, clock, { session: `exam-${clock.now().toString(36)}` }), openStorage(window)]);
  if (opened.store.damaged()) throw new Error('the stored ledger cannot be read');
  const pool = poolOf(lessons);
  const record = await openRecord(storage, clock.offsetDays() > 0 ? DEMO_EXAM_KEY : EXAM_KEY, pool);
  const last = record.sittings().at(-1) ?? null;
  const s = { phase: last ? (last.handedIn ? 'end' : 'item') : 'intro', chosen: new Set(lessons.map((l) => l.id)), size: 12, timed: false, sitting: last, i: last && !last.handedIn ? Math.max(0, last.answers.findIndex((a) => a === null)) : 0, note: '' };
  const cx = { doc, root, s, els, t, lang, clock, pool, lessons, missing, record, store: opened.store, keepLang, say: (text) => { els.live.textContent = text; } };
  const run = createRun(cx);
  cx.draw = drawWith(cx, run);
  const mark = [demoClockMark(lang), record.damaged ? t('record.damaged') : ''].filter(Boolean).join(' ');
  if (mark) { els.demo.hidden = false; els.demo.textContent = mark; }

  els.go.addEventListener('click', () => { (s.phase === 'intro' ? run.start() : s.phase === 'item' ? run.next() : Promise.resolve(run.again())).catch(fail); });
  els.back.addEventListener('click', () => run.back());
  els.$('[data-down]').addEventListener('click', () => { els.main.scrollTop += Math.max(48, Math.round(els.main.clientHeight * 0.8)); markMoreY(els.main); });
  els.main.addEventListener('scroll', () => markMoreY(els.main), { passive: true });
  new ResizeObserver(() => markMoreY(els.main)).observe(els.sheet);
  setInterval(() => { if (s.phase === 'item' && minutesLeft(cx) === 0) run.handIn().catch(fail); }, 15000);
  cx.draw();

  // Read-only handle for the check tool: the paper as drawn (no key), the phase, the ledger. No key is in it.
  globalThis.__exam = Object.freeze({
    phase: () => s.phase, index: () => s.i, lessons: () => lessons.map((l) => l.id), offsetDays: () => clock.offsetDays(), now: () => clock.now(),
    paper: () => (s.sitting ? { ...s.sitting.paper, items: s.sitting.paper.items.map((i) => ({ ...i })) } : null),
    answers: () => (s.sitting ? s.sitting.answers.map((a) => (Array.isArray(a) ? [...a] : a && typeof a === 'object' ? { ...a } : a)) : null),
    confidence: () => (s.sitting ? [...s.sitting.confidence] : null),
    events: () => opened.store.events().map((e) => ({ ...e })),
  });
  root.dataset.ready = 'true';
}

function fail(e) {
  const sheet = document.querySelector('[data-sheet]');
  if (sheet) sheet.textContent = examStrings(document.documentElement.lang)('load.error', { reason: String(e?.message ?? e).slice(0, 200) });
  document.documentElement.dataset.ready = 'error';
  document.documentElement.dataset.startError = String(e?.message ?? e).slice(0, 300);
}

if (typeof document !== 'undefined') {
  const lang = pickLang(location.search, globalThis.navigator?.languages ?? []);
  main(lang).catch(fail);
}
