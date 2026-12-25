/**
 * The hall page (hall.html, plan 3.14): a WebGL room in the painted look with the course on its pedestal and
 * a chapter in each bay; "Continue" first; the atlas, the session, the capstone, the run and a plain list one
 * step away. The plain list is the room's twin for keyboards and screen readers, and the first view on a
 * phone. The learner's record is read, never written.
 *
 * `?lang=en|ru`, `?theme=day|night`. <html data-ready> is "yes" once the room (or the list) is up, "error"
 * when the page could not start; <html data-busy> while the camera moves; <html data-calls>,
 * <html data-triangles> and <html data-frames> report the last frame drawn (for tools/shots-hall.mjs).
 */
import { hallModel, runOf } from './model.js';
import { roomLayout, walk } from './views.js';
import { wordsOf } from './words.js';
import { createHallStage } from './stage.js';
import { buildList, buildCard, buildLabels } from './dom.js';
import { pageClock, ledgerKeyOf } from '../../learn/clock.js';
import { createStore, openStorage } from '../../learn/store.js';
import { STORE_KEYS } from '../../core/run/records.js';

const LESSONS = Object.freeze([
  { id: 's1-thylakoid', page: './s1.html', capstone: './s4.html?lesson=chart', url: './examples/slices/s1-thylakoid.lesson.json' },
  { id: 's2-sampling', page: './s2.html', capstone: './s4.html?lesson=tree', url: './examples/slices/s2-sampling.lesson.json' },
]);
const ATLAS = './examples/slices/s3-atlas.json';
const PHONE = '(max-width: 767px)';

async function json(url) {
  const res = await fetch(url, { credentials: 'same-origin' });
  if (!res.ok) throw new Error(`${url}: ${res.status}`);
  return res.json();
}

const MAX_RECORD_CHARS = 2_000_000;

/** One stored run-side record, read only: parsed JSON or null; `bad` set when something was there but unreadable. */
function readJson(storage, key, bad) {
  let text = null;
  try { text = storage?.getItem(key) ?? null; } catch { bad.hit = true; return null; }
  if (text === null) return null;
  if (typeof text !== 'string' || text.length > MAX_RECORD_CHARS) { bad.hit = true; return null; }
  try { return JSON.parse(text); } catch { bad.hit = true; return null; }
}

/**
 * The learner's records, read only, through the same clock every page uses (the demo offset included): the
 * ledger, and the run's own records (js/app/run/stores.js keys) so Continue can resume a run or a ripe repair.
 * A record that cannot be read is an empty one, and the page says so.
 */
async function readRecord(win, lessonIds) {
  const clock = pageClock(win);
  const demo = clock.offsetDays() !== 0;
  const out = { events: [], now: clock.now(), memory: true, demo, damaged: false, runs: [], repairs: [] };
  try {
    const storage = await openStorage(win);
    const store = await createStore({ now: clock.now, storage, key: ledgerKeyOf(clock) });
    Object.assign(out, { events: store.events(), memory: storage.kind === 'memory', damaged: Boolean(store.damaged?.()) });
  } catch { out.damaged = true; }
  let local = null;
  try { local = win.localStorage; } catch { return out; }
  const bad = { hit: false };
  const suffix = demo ? '.demo' : '';
  out.runs = lessonIds.map((lesson) => ({ lesson, ...(runOf(readJson(local, `${STORE_KEYS.run}${suffix}:${lesson}`, bad)) ?? { unfinished: false }) }));
  const campaign = readJson(local, `${STORE_KEYS.campaign}${suffix}`, bad);
  const closed = new Set(Array.isArray(campaign?.closed) ? campaign.closed : []);
  out.repairs = (Array.isArray(campaign?.repairs) ? campaign.repairs : [])
    .filter((c) => c && typeof c.id === 'string' && !closed.has(c.id) && Number.isFinite(c.closesAfter))
    .map((c) => ({ id: c.id, closesAfter: c.closesAfter, lesson: lessonIds.find((l) => typeof c.entry === 'string' && c.entry.startsWith(l)) ?? null }));
  out.damaged ||= bad.hit;
  return out;
}

function settings(win) {
  const q = new URLSearchParams(win.location.search);
  const lang = q.get('lang') === 'ru' || (!q.get('lang') && /^ru\b/i.test(win.navigator.language || '')) ? 'ru' : 'en';
  const asked = q.get('theme');
  const theme = asked === 'night' || asked === 'day' ? asked : (win.matchMedia('(prefers-color-scheme: dark)').matches ? 'night' : 'day');
  const reduced = win.matchMedia('(prefers-reduced-motion: reduce)').matches;
  return { lang, theme, reduced };
}

function words(doc, t, lang, theme) {
  doc.documentElement.lang = lang;
  doc.documentElement.dataset.theme = theme;
  for (const n of doc.querySelectorAll('[data-word]')) { const w = t[n.dataset.word]; if (typeof w === 'string') n.textContent = w; }
  for (const n of doc.querySelectorAll('[data-word-door]')) { const w = t.door[n.dataset.wordDoor]; if (typeof w === 'string') n.textContent = w; }
  for (const n of doc.querySelectorAll('[data-word-label]')) { const w = t[n.dataset.wordLabel]; if (typeof w === 'string') n.setAttribute('aria-label', w); }
  doc.title = `${t.title}: Memorialium Universalium`;
}

async function start(win) {
  const doc = win.document; const root = doc.documentElement;
  const { lang, theme, reduced } = settings(win);
  const t = wordsOf(lang);
  words(doc, t, lang, theme);
  const [lessons, atlas, record] = await Promise.all([
    Promise.all(LESSONS.map(async (l) => {
      const lesson = await json(l.url);
      if (lesson?.id !== l.id || !Array.isArray(lesson.reason?.nodes)) throw new Error(`the lesson ${l.id} is not the one expected`);
      return { ...l, lesson };
    })),
    json(ATLAS).catch(() => null),
    readRecord(win, LESSONS.map((l) => l.id)),
    doc.fonts?.ready ?? null,   // the cover and plaques are drawn in the page's face
  ]);
  const model = hallModel({ lessons, atlas, events: record.events, now: record.now, lang, runs: record.runs, repairs: record.repairs, demo: record.demo });
  const room = roomLayout(model.chapters.length);
  const els = {
    stage: doc.querySelector('[data-stage]'), canvas: doc.querySelector('[data-canvas]'), labels: doc.querySelector('[data-labels]'),
    list: doc.querySelector('[data-list]'), card: doc.querySelector('[data-card]'), live: doc.querySelector('[data-live]'),
    go: doc.querySelector('[data-continue]'), toggle: doc.querySelector('[data-toggle]'), note: doc.querySelector('[data-note]'),
    menu: doc.querySelector('[data-menu]'), doors: doc.querySelector('.hall-doors'),
  };
  root.dataset.continueKind = model.continue.kind;
  wireDoorMenu(doc, els);
  const notes = [record.demo ? t.record.demo : null, record.memory ? t.record.memory : null, record.damaged ? t.record.damaged : null].filter(Boolean);
  els.note.textContent = notes.join(' ');
  els.note.hidden = notes.length === 0;
  els.go.href = model.continue.href;
  buildList(doc, els.list, model, t);

  let stage = null;
  let labels = null;
  const say = (s) => { els.live.textContent = ''; win.setTimeout(() => { els.live.textContent = s; }, 30); };
  const showCard = (id) => buildCard(doc, els.card, model, t, id);
  const enter = (id) => {
    if (!stage) return;
    stage.go(id);
    root.dataset.busy = '';
    root.dataset.view = id;
    showCard(id);
    const i = id.startsWith('bay:') ? Number(id.slice(4)) : -1;
    say(i >= 0 ? t.entered(model.chapters[i].title) : t.atOverview);
    stage.settled().then(() => { delete root.dataset.busy; });
  };
  showCard('overview');

  // The room first at every width (on a phone the doors fold into one menu and the card is short, so the room
  // keeps at least half the screen); the plain list is one press away, and holds everything.
  const setList = (on) => {
    els.list.hidden = !on;
    // On a phone the card is a sheet over the stage: with the list up, the list alone holds the stage.
    els.card.hidden = on && win.matchMedia(PHONE).matches;
    els.stage.dataset.mode = on ? 'list' : 'room';
    els.toggle.textContent = on ? t.room : t.list;
    els.toggle.setAttribute('aria-pressed', String(on));
  };
  setList(false);
  els.toggle.addEventListener('click', () => setList(els.list.hidden));
  for (const a of doc.querySelectorAll('[data-door="list"]')) a.addEventListener('click', (e) => { e.preventDefault(); setList(true); els.list.focus(); });

  // The most draw calls and triangles of any frame since the page started (the tool reads them: every frame
  // counts, not a sample).
  let most = { calls: 0, triangles: 0 };
  try {
    stage = createHallStage(els.canvas, {
      room, chapters: model.chapters, theme, reduced, courseName: t.courseName,
      plaques: model.chapters.map((c) => t.plaque(c.progress)),
      onFrame: (info) => {
        most = { calls: Math.max(most.calls, info.calls), triangles: Math.max(most.triangles, info.triangles) };
        root.dataset.calls = String(info.calls); root.dataset.triangles = String(info.triangles); root.dataset.frames = String(info.frames);
        root.dataset.mostCalls = String(most.calls); root.dataset.mostTriangles = String(most.triangles);
        labels?.place();
      },
    });
  } catch {
    els.note.textContent = t.failed; els.note.hidden = false;
    setList(true);
    root.dataset.ready = 'yes';
    return;
  }
  labels = buildLabels(doc, els.labels, model, t, stage, { enter });
  wireStage(win, els, stage, enter);
  // A weak GPU may drop the context: the list takes over at once; a restored context draws the room afresh.
  els.canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); els.note.textContent = t.record.lost; els.note.hidden = false; setList(true); });
  els.canvas.addEventListener('webglcontextrestored', () => win.location.reload());
  for (const b of doc.querySelectorAll('[data-walk]')) b.addEventListener('click', () => enter(walk(stage.views, stage.view(), Number(b.dataset.walk))));
  doc.querySelector('[data-overview]').addEventListener('click', () => enter('overview'));
  stage.render();
  await Promise.race([stage.stills, new Promise((r) => win.setTimeout(r, 4000))]);
  await stage.settled();
  root.dataset.ready = 'yes';
}

/** The phone's door menu: the button opens and closes it; Escape closes it and gives focus back to the button. */
function wireDoorMenu(doc, els) {
  const set = (open) => { els.menu.setAttribute('aria-expanded', String(open)); els.doors.dataset.open = open ? 'yes' : 'no'; };
  els.menu.addEventListener('click', () => set(els.menu.getAttribute('aria-expanded') !== 'true'));
  doc.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape' || els.menu.getAttribute('aria-expanded') !== 'true') return;
    e.preventDefault(); e.stopImmediatePropagation();
    set(false); els.menu.focus();
  }, true);
}

/** Arrows walk between key views, Escape returns to the whole room, a drag turns a little, the wheel nears. */
function wireStage(win, els, stage, enter) {
  // Keys act wherever the focus is not in the list, a field or the top bar: on a label in the room, or nowhere.
  win.document.addEventListener('keydown', (e) => {
    if (e.target.closest?.('input, textarea, [data-list], [data-region="top"], [data-region="rail"]') || !els.list.hidden) return;
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); enter(walk(stage.views, stage.view(), e.key === 'ArrowRight' ? 1 : -1)); }
    else if (e.key === 'Escape') enter('overview');
  });
  let drag = null;
  els.canvas.addEventListener('pointerdown', (e) => { drag = { x: e.clientX, y: e.clientY }; els.canvas.setPointerCapture(e.pointerId); });
  els.canvas.addEventListener('pointermove', (e) => {
    if (!drag) return;
    stage.turn(e.clientX - drag.x, e.clientY - drag.y);
    drag = { x: e.clientX, y: e.clientY };
  });
  const end = () => { drag = null; };
  els.canvas.addEventListener('pointerup', end);
  els.canvas.addEventListener('pointercancel', end);
  els.canvas.addEventListener('wheel', (e) => { e.preventDefault(); stage.zoom(e.deltaY > 0 ? 1.06 : 1 / 1.06); }, { passive: false });
  // Leaving frees the GPU at once; coming back from the back/forward cache finds the room gone, so the page
  // is built again (and reads the record again: it may have changed while the learner was away).
  win.addEventListener('pagehide', () => stage.dispose(), { once: true });
  win.addEventListener('pageshow', (e) => { if (e.persisted) win.location.reload(); });
}

start(window).catch((error) => {
  const note = document.querySelector('[data-note]');
  if (note) { note.textContent = `The hall could not start: ${String(error?.message ?? error).slice(0, 160)}`; note.hidden = false; }
  document.documentElement.dataset.ready = 'error';
});
