// Entry of the expedition page (run.html, plan 3.12): loads the chapters and their catalogues (the session's
// loader), opens the learner's ledger with the one clock, opens the three run records, and runs the map:
// pick a node, read its brief, enter, answer, resolve, go on. Keys stay in memory; the page never draws one
// before the answer is judged.
import { TYPE_PHRASE } from '../../core/atlas/index.js';
import { pickLang } from '../../shell/strings.js';
import { markMoreY } from '../../shell/scroll.js';
import { pageClock } from '../../learn/clock.js';
import { openLedger, ledgerNotes } from '../../learn/open.js';
import { loadLessons, loadAtlas } from '../../session/load.js';
import { rightAnswerOf, viewOf } from '../../session/logic.js';
import { whenOf } from '../../session/words.js';
import { relationName as relationSentence, stillUrl } from '../../session/view-model.js';
import { makeItem } from '../../core/learn/index.js';
import { positionOf } from '../../core/run/index.js';
import { runStrings } from './words.js';
import { mapModel, askOf, stillOf, relationWords } from './logic.js';
import { createLiveHost } from '../../session/live-host.js';
import { drawMap } from './map-view.js';
import { createStores } from './stores.js';
import { createPlay } from './play.js';
import { createSheets } from './sheets.js';

const THEMES = new Set(['day', 'night']);

function elementsOf(doc) {
  const $ = (sel) => { const n = doc.querySelector(sel); if (!n) throw new Error(`run: the page has no ${sel}`); return n; };
  return { $, map: $('[data-map]'), sheet: $('[data-sheet]'), side: $('[data-side]'), go: $('[data-primary]'), hint: $('[data-act="hint"]'), leave: $('[data-act="leave"]'), live: $('[data-live]'), chapters: $('[data-chapters]'), clock: $('[data-demo-clock]') };
}

async function main(lang) {
  const doc = document;
  const root = doc.documentElement;
  const params = new URLSearchParams(location.search);
  root.lang = lang;
  if (THEMES.has(params.get('theme'))) root.dataset.theme = params.get('theme');
  const t = runStrings(lang);
  const els = elementsOf(doc);
  const keepLang = (href) => (params.has('lang') ? `${href}${href.includes('?') ? '&' : '?'}lang=${lang}` : href);
  doc.title = t('doc.title');
  for (const n of doc.querySelectorAll('[data-word]')) n.textContent = t(n.dataset.word);
  for (const a of doc.querySelectorAll('a[data-keep-lang]')) a.href = keepLang(a.getAttribute('href'));

  const clock = pageClock(window);
  const [lessons, { atlas, stills }, opened] = await Promise.all([loadLessons(), loadAtlas(), openLedger(window, clock, { session: `run-${clock.now().toString(36)}` })]);
  const { store } = opened;
  if (store.damaged()) throw new Error('the stored ledger cannot be read');
  const notes = [...(clock.offsetDays() > 0 ? [t('demo.clock', { n: clock.offsetDays() })] : []), ...ledgerNotes({ ...opened, demo: false }, lang)];
  if (notes.length) { els.clock.hidden = false; els.clock.textContent = notes.join(' '); }
  const stores = createStores(window.localStorage, { demo: clock.offsetDays() > 0 });
  const byEntry = new Map(lessons.flatMap((l) => l.entries).map((e) => [e.id, e]));
  const relationName = (type) => TYPE_PHRASE[type]?.[lang] ?? TYPE_PHRASE[type]?.en ?? type;
  // A relation's answer is "A — relation — B", the two claims as quoted names, never one glued sentence.
  const answerWords = (o, item) => (item.type === 'edge' ? relationWords(o.entry.text[lang].from, relationName(item.key.relation), o.entry.text[lang].to, lang) : rightAnswerOf(o, item, lang));
  const s = { phase: 'map', campaign: stores.campaign(), journal: stores.journal(), lesson: null, record: null, node: null, enc: null, item: null, answer: null, asking: false, hints: [], used: 0, note: '' };
  const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const theme = () => root.dataset.theme ?? (matchMedia('(prefers-color-scheme: dark)').matches ? 'night' : 'day');

  const cx = {
    doc, s, store, clock, lang, t, els, byEntry, stores, relationName, answerWords, stills, theme,
    lessonsById: Object.fromEntries(lessons.map((l) => [l.id, l.lesson])),
    live: createLiveHost({ doc, root, lang, reduced, label: t('picture.figure'), sheet: () => els.sheet, after: () => markMoreY(els.side) }),
    // Why an answer is right: the claim behind it, said whole (a relation's verdict already names both ends).
    because: (o) => (o.entry.target.kind === 'relation' ? '' : o.entry.hints[lang]?.relation ?? ''),
    say: (n) => String(n).replace('.', lang === 'ru' ? ',' : '.'),
    when: (at) => whenOf(t, at, clock.now()),
    nameOf: (entry) => relationSentence(atlas, entry, lang) ?? (entry.hints?.[lang]?.relation || entry.text?.[lang]?.prompt || entry.id),
    // The learner's answer in words, as the item showed its choices (an option's label, never its id).
    answerText: (o, item, given) => {
      const v = viewOf(o, item, lang);
      const label = (id) => [...(v.options ?? []), ...(v.steps ?? [])].find((x) => x.id === id)?.label ?? id;
      if (Array.isArray(given)) return given.map(label).join(' → ');
      if (given && typeof given === 'object') return relationName(given.relation ?? '');
      return v.kind === 'choice' ? label(given) : String(given ?? '');
    },
    answerWordsOf: (it) => { const o = askOf(it, byEntry); return answerWords(o, makeItem(o.itemType, o.entry.specs[o.itemType], o.seed)); },
    hintText: (o, item, step) => ({ attend: () => t('hint.attend', { names: step.parts.join(', ') }), cue: () => t('hint.cue', { names: step.parts.join(', ') }), relation: () => t('hint.relation', { claim: step.parts[0] }), worked: () => step.parts[0], full: () => t('hint.answer', { answer: answerWords(o, item) }) }[step.step]()),
    focusOn: (sel) => { (els.sheet.querySelector(sel) ?? els.map.querySelector(sel) ?? els.go).focus({ preventScroll: false }); },
    focusGo: () => els.go.focus(),
  };
  cx.play = createPlay(cx);
  const sheets = createSheets(cx);
  cx.draw = () => {
    root.dataset.phase = s.phase;
    // Off the map the map is put away, so the card is the page's main content (one main landmark at all times).
    if (s.phase === 'map') els.side.removeAttribute('role'); else els.side.setAttribute('role', 'main');
    const nodeStill = (id) => { const n = s.record.run.rows.flat().find((x) => x.id === id); const e = n?.items[0] && byEntry.get(n.items[0].entry); return e ? stillUrl(stillOf(s.lesson.lesson, e, stills), theme()) : null; };
    drawMap(doc, els.map, mapModel(s.record, s.campaign), { t, onPick: (id) => cx.play.pick(id), stillOf: nodeStill });
    sheets.draw();
    els.side.scrollTop = 0;
    markMoreY(els.side);
    markMoreY(els.map);
    els.map.setAttribute('aria-label', t('map.label'));
    // The card is named by its heading; a card whose heading is drawn without the shared id still has a name.
    els.side.setAttribute('aria-label', els.sheet.querySelector('h2')?.textContent ?? t('title'));
    if (!s.asking) els.live.textContent = [...els.sheet.querySelectorAll('h2, .sitting__body')].map((n) => n.textContent).join(' ');
  };

  // The chapters: one expedition each, kept apart.
  for (const l of lessons) {
    const b = doc.createElement('button');
    b.type = 'button'; b.className = 'tool'; b.dataset.chapter = l.id;
    b.textContent = l.lesson.strings?.[lang]?.title ?? l.lesson.strings?.en?.title ?? l.id;
    b.addEventListener('click', () => { if (['map', 'resolved', 'end'].includes(s.phase)) { for (const x of els.chapters.children) x.setAttribute('aria-pressed', String(x === b)); cx.play.resumeOrStart(l); } });
    els.chapters.append(b);
  }
  els.go.addEventListener('click', () => cx.play.primary());
  els.hint.addEventListener('click', () => cx.play.takeHint());
  els.leave.addEventListener('click', () => cx.play.leave());
  els.side.addEventListener('scroll', () => markMoreY(els.side), { passive: true });
  els.map.addEventListener('scroll', () => markMoreY(els.map), { passive: true });
  for (const [sel, box] of [['[data-down="map"]', els.map], ['[data-down="side"]', els.side]]) {
    doc.querySelector(sel).addEventListener('click', () => { box.scrollTop += Math.max(48, Math.round(box.clientHeight * 0.8)); markMoreY(box); });
  }
  window.addEventListener('resize', () => { markMoreY(els.map); markMoreY(els.side); });
  // Fonts and pictures that arrive after a draw change heights: whether more lies below is measured again.
  new ResizeObserver(() => { markMoreY(els.map); markMoreY(els.side); }).observe(els.sheet);
  new ResizeObserver(() => markMoreY(els.map)).observe(els.map);
  const first = lessons.find((l) => l.id === params.get('chapter')) ?? lessons[0];
  els.chapters.querySelector(`[data-chapter="${CSS.escape(first.id)}"]`).setAttribute('aria-pressed', 'true');
  cx.play.resumeOrStart(first);

  // Read-only handle for the check tool: the map (no keys: a key is made from entry, type and seed in the
  // tool's own process), the position, the records. Nothing here writes.
  globalThis.__run = Object.freeze({
    phase: () => s.phase, lesson: () => s.lesson.id, map: () => JSON.parse(JSON.stringify(s.record.run)), position: () => JSON.parse(JSON.stringify(positionOf(s.record))),
    node: () => (s.node ? JSON.parse(JSON.stringify(s.node)) : null), index: () => s.enc?.i ?? null, campaign: () => JSON.parse(JSON.stringify(s.campaign)),
    journal: () => JSON.parse(JSON.stringify(s.journal)), log: () => JSON.parse(JSON.stringify(s.record.log)), events: () => store.events().map((e) => ({ ...e })),
    now: () => clock.now(), offsetDays: () => clock.offsetDays(), demo: () => opened.demo, gate: () => (s.gate ? JSON.parse(JSON.stringify(s.gate)) : null),
  });
  root.dataset.ready = 'true';
}

if (typeof document !== 'undefined') {
  const lang = pickLang(location.search, globalThis.navigator?.languages ?? []);
  main(lang).catch((e) => {
    const sheet = document.querySelector('[data-sheet]');
    if (sheet) sheet.textContent = runStrings(lang)('load.error', { reason: String(e?.message ?? e).slice(0, 200) });
    document.documentElement.dataset.ready = 'error';
    document.documentElement.dataset.startError = String(e?.message ?? e).slice(0, 300);
  });
}
