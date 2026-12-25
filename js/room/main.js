// Entry of the lesson room's pages (s1.html, s2.html): loads the page's mu-lesson/2 lesson, checks it,
// finds its pattern (or the stand-in when js/arche is not there), starts what draws it (the stage for a
// mechanism, the figure engine for a figure-first lesson) and hands everything to the room.
import { validateLesson, isSampleLesson } from '../core/lesson2/index.js';
import { createStore, browserStorage } from '../shell/persist.js';
import { pickLang } from '../shell/strings.js';
import { startStage } from '../shell/start-stage.js';
import { createRoom } from './room.js';
import { stubPattern } from './pattern-stub.js';
import { roomStrings } from './words.js';
import { entryOf, applyEntry } from './entry.js';
import { pageClock } from '../learn/clock.js';
import { openLedger as openTheLedger, ledgerNotes } from '../learn/open.js';
import { watchNotation } from '../shell/notate.js';

// Card, option, hint and readout text is drawn with its notation (σ_D², CO2's count below the line).
watchNotation(document.body, window);

// The lessons a page may name (<html data-lesson>): a fixed list, so no address comes from the page's text.
const LESSONS = Object.freeze({
  's1-thylakoid': new URL('../../examples/slices/s1-thylakoid.lesson.json', import.meta.url),
  's2-sampling': new URL('../../examples/slices/s2-sampling.lesson.json', import.meta.url),
  's7-b1-romanov': new URL('../../examples/slices/s7-b1-romanov.lesson.json', import.meta.url),
  's7-b3-tqmp': new URL('../../examples/slices/s7-b3-tqmp.lesson.json', import.meta.url),
  's7-b2-igneous': new URL('../../examples/slices/s7-b2-igneous.lesson.json', import.meta.url),
  's7-b6-ppe': new URL('../../examples/slices/s7-b6-ppe.lesson.json', import.meta.url),
  's7-a11-ocean': new URL('../../examples/slices/s7-a11-ocean.lesson.json', import.meta.url),
  's7-b5-wordsworth': new URL('../../examples/slices/s7-b5-wordsworth.lesson.json', import.meta.url),
  's7-b4-carbon': new URL('../../examples/slices/s7-b4-carbon.lesson.json', import.meta.url),
  's7-a3-bay': new URL('../../examples/slices/s7-a3-bay.lesson.json', import.meta.url),
  's7-a4-co2': new URL('../../examples/slices/s7-a4-co2.lesson.json', import.meta.url),
  's7-a12-cousineau': new URL('../../examples/slices/s7-a12-cousineau.lesson.json', import.meta.url),
  's7-a10-mosquito': new URL('../../examples/slices/s7-a10-mosquito.lesson.json', import.meta.url),
  's7-a9-fda': new URL('../../examples/slices/s7-a9-fda.lesson.json', import.meta.url),
  's7-a6-calvin': new URL('../../examples/slices/s7-a6-calvin.lesson.json', import.meta.url),
  's7-a8-heat': new URL('../../examples/slices/s7-a8-heat.lesson.json', import.meta.url),
  's7-a5-carnot': new URL('../../examples/slices/s7-a5-carnot.lesson.json', import.meta.url),
  's7-a2-tcp': new URL('../../examples/slices/s7-a2-tcp.lesson.json', import.meta.url),
  's7-b7-circuit': new URL('../../examples/slices/s7-b7-circuit.lesson.json', import.meta.url),
  's7-b8-psii': new URL('../../examples/slices/s7-b8-psii.lesson.json', import.meta.url),
});
// room.html names no lesson of its own (<html data-lesson="any">): the address's ?lesson= picks one of the list.
const lessonNamed = (params) => { const id = params.get('lesson') ?? ''; return Object.hasOwn(LESSONS, id) ? id : null; };
const THEMES = new Set(['day', 'night']);
// A lesson the S6 pipeline compiled (course-lesson.html?course=<corpus id>&unit=<unit id>): both parts must
// match fixed patterns, so the address can only name a file under examples/corpus/<id>/compiled/lessons/.
const COURSE_ID = /^[a-z0-9][a-z0-9-]{1,48}$/;
const UNIT_ID = /^[a-z0-9][a-z0-9.]{0,23}$/;
function compiledLessonUrl(params) {
  const course = params.get('course') ?? '';
  const unit = params.get('unit') ?? '';
  if (!COURSE_ID.test(course) || !UNIT_ID.test(unit) || unit.includes('..')) return null;
  return new URL(`../../examples/corpus/${course}/compiled/lessons/${unit}.lesson.json`, import.meta.url);
}
const FORMULA_ID = /^[a-z][a-z0-9-]{0,40}$/;

function fail(message) {
  const note = document.querySelector('.stage__note');
  if (note) { note.hidden = false; note.textContent = message; }
}

/**
 * The lesson as the room reads it, checked. A mechanism or sampling lesson is the core's to check, and needs no
 * pattern module (so a failed pattern module still leaves it usable). A lesson whose model a pattern owns is
 * read and checked by that pattern (docs/rebuild/PATTERN-CONTRACT.md).
 * @throws {Error} with the first fault
 */
async function checkedLesson(raw) {
  let lesson = raw;
  let faults;
  if (raw?.mech || isSampleLesson(raw)) faults = validateLesson(raw);
  else {
    const { hostedLesson, loadFaults } = await import('../arche/index.js');
    lesson = hostedLesson(raw);
    faults = loadFaults(lesson);
  }
  if (faults.length) throw new Error(`the lesson breaks its own rules: ${faults[0].code} ${faults[0].message}`);
  return lesson;
}

/** The lesson's pattern, or the stand-in with the reason kept on the page for whoever looks. */
async function findPattern(lesson, forceStub) {
  if (!forceStub) {
    try {
      const { patternOf } = await import('../arche/index.js');
      const pattern = patternOf(lesson);
      if (pattern && typeof pattern.compile === 'function' && typeof pattern.frame === 'function' && typeof pattern.begin === 'function' && typeof pattern.tick === 'function') {
        return { pattern, compiled: pattern.compile(lesson), standIn: false };
      }
      document.documentElement.dataset.patternFallback = 'the pattern module gave no usable pattern';
    } catch (e) {
      document.documentElement.dataset.patternFallback = String(e?.message ?? e).slice(0, 200);
    }
  }
  const pattern = stubPattern();
  return { pattern, compiled: pattern.compile(lesson), standIn: true };
}

async function findFigures(forceStub) {
  if (forceStub) return null;
  try { return (await import('../figure/index.js')).mountFigure ?? null; } catch { return null; }
}

/** The figure engine's renderer, for a lesson whose picture is a figure; null (and the reason kept) when it cannot be loaded. */
async function findStageFigure() {
  try { return (await import('../figure/stage.js')).mountStageFigure ?? null; } catch (e) {
    document.documentElement.dataset.figureFallback = String(e?.message ?? e).slice(0, 200);
    return null;
  }
}

/** What stands where the stage would for a lesson that has no bodies: every call is answered, nothing is drawn. */
function noStage() {
  const nothing = () => {};
  return Object.freeze({ kind: 'figure', show: nothing, set: nothing, pose: nothing, setSafeRect: nothing, render: nothing, focus: nothing, ids: () => [], lifts: () => [], settled: () => Promise.resolve(), dispose: nothing });
}

/**
 * The learner's ledger on this device, loaded, with this page's clock and a name for this sitting. Null (and
 * the reason kept on the page) where it cannot be opened or read: the lesson then runs as it did without one.
 */
async function openLedger(clock, off) {
  if (off) return null;
  try {
    const opened = await openTheLedger(window, clock, { session: `room-${clock.now().toString(36)}` });
    const { store } = opened;
    if (store.damaged()) throw new Error('the stored ledger cannot be read');
    return { store, clock, session: store.session(), opened };
  } catch (e) {
    document.documentElement.dataset.ledgerError = String(e?.message ?? e).slice(0, 200);
    return null;
  }
}

/** A line the learner sees under the top bar: where an address could not take them, or that the clock is a demo clock. */
function notice(text, name) {
  const p = document.createElement('p');
  p.className = 'room__notice';
  p.dataset.notice = name;
  p.textContent = text;
  // Beside a rail it is a line of the top bar. On a narrow screen it lies over the top of the stage, where it
  // takes no room from the card (css/session.css).
  const narrow = Boolean(globalThis.matchMedia?.('(max-width: 899px)').matches);
  if (narrow) p.classList.add('room__notice--over');
  document.querySelector(narrow ? '[data-region="stage"]' : '[data-region="top"]')?.append(p);
  return p;
}

async function main(lang) {
  const params = new URLSearchParams(location.search);
  document.documentElement.lang = lang;
  const theme = params.get('theme');
  if (THEMES.has(theme)) document.documentElement.dataset.theme = theme;
  const page = document.documentElement.dataset.lesson ?? 's1-thylakoid';
  const named = page === 'any' ? lessonNamed(params) ?? 'none' : page;
  const lessonUrl = named === 'compiled' ? compiledLessonUrl(params) : (Object.hasOwn(LESSONS, named) ? LESSONS[named] : null);
  if (!lessonUrl) throw new Error(`this page names a lesson that is not here: ${named.slice(0, 40)}`);
  const response = await fetch(lessonUrl);
  if (!response.ok) throw new Error(`the lesson could not be loaded (${response.status})`);
  const lesson = await checkedLesson(await response.json());
  document.documentElement.dataset.lessonId = lesson.id;

  const store = createStore(browserStorage());
  if (params.get('reset') === '1') store.clear(`${lesson.id}.room`);
  // An address may name a question and a node (the atlas and the session link here): checked against the lesson.
  const entry = applyEntry(lesson, store.load(`${lesson.id}.room`), entryOf(lesson, params));
  if (entry.status === 'at' || entry.status === 'question') store.save(`${lesson.id}.room`, entry.packed);
  document.documentElement.dataset.entry = entry.status;
  const clock = pageClock(window);
  const ledger = await openLedger(clock, params.get('ledger') === 'off');
  const stubPatternAsked = params.get('pattern') === 'stub';
  const { pattern, compiled, standIn } = await findPattern(lesson, stubPatternAsked);
  const asFigure = compiled.view === 'figure';
  const mountFigure = await findFigures(stubPatternAsked);
  const mountStageFigure = asFigure ? await findStageFigure() : null;
  // A lesson with no bodies needs no stage: under the stand-in pattern it gets the stand-in stage, which needs no WebGL.
  const stage = asFigure ? noStage() : await startStage(document.querySelector('.stage__canvas'), compiled.stageSpec, params.get('stage') === 'stub' || (standIn && !lesson.mech));
  let room;
  try {
    room = createRoom(document, {
      lesson, pattern, compiled, stage, store, lang, standIn, mountFigure, mountStageFigure, ledger,
      formulaUrl: (id) => { if (!FORMULA_ID.test(id)) throw new RangeError('not a formula id'); return new URL(`../../assets/formulas/${id}.json`, import.meta.url).href; },
    });
  } catch (e) {
    stage.dispose();
    throw e;
  }
  // Leaving the page saves and frees the GPU (a back-forward cache would keep the context alive); a page the
  // browser brings back from that cache is rebuilt, as the hall does.
  window.addEventListener('pagehide', () => room.dispose(), { once: true });
  window.addEventListener('pageshow', (e) => { if (e.persisted) window.location.reload(); });
  // Read-only handle for the shot tool and for looking at the state from the developer tools.
  const safely = (fn, fallback) => { try { return fn(); } catch { return fallback; } };
  globalThis.__room = Object.freeze({
    snapshot: room.snapshot,
    /** How the drawn subject fills the safe rectangle; null where what draws it cannot say. */
    framing: () => safely(() => room.view.framing(), null),
    /** Is the camera, a build or a figure's transition still moving? A frame photographed now would be a frame of a move. */
    busy: () => safely(() => room.view.busy(), false),
    /** Draw calls and triangles of the last frame (a stage), or marks drawn (a figure); null where it cannot say. */
    info: () => safely(() => room.view.info(), null),
    /** GPU-synchronised time of one frame at a pixel ratio, in ms (measurement only); null where the stage cannot say. */
    measure: (dpr = 1) => safely(() => (typeof stage.measure === 'function' ? stage.measure(dpr) : null), null),
    lessonUrl: lessonUrl.href,
    /** The ledger as stored now (a copy), once what the room is writing has landed; null where there is none. */
    ledger: async () => { if (!ledger) return null; await room.learn.settled(); return ledger.store.events().map((e) => ({ ...e })); },
    /** What the learner said and took at a node: confidence asked, hints taken. */
    learn: (node) => safely(() => room.learn.facts(node), null),
  });
  const t = roomStrings(lang);
  const said = { unknown: 'entry.unknown', 'not-yet': 'entry.notyet', locked: 'entry.locked' }[entry.status];
  if (said) {
    // Said once: it goes with the learner's first press or key, and takes no room from the lesson after that.
    const p = notice(t(said), 'entry');
    const gone = () => { p.remove(); document.removeEventListener('pointerdown', gone, true); document.removeEventListener('keydown', gone, true); };
    document.addEventListener('pointerdown', gone, true);
    document.addEventListener('keydown', gone, true);
    document.querySelector('[data-live]').textContent = t(said);
  }
  // A page on the demo clock says so for as long as it is: a mark beside the tools of the top bar.
  if (clock.offsetDays() > 0) {
    const mark = document.createElement('span');
    mark.className = 'room__demo';
    mark.dataset.notice = 'demo-clock';
    // On a narrow top bar the mark is its short form; its full words are still said.
    const narrow = Boolean(globalThis.matchMedia?.('(max-width: 899px)').matches);
    mark.textContent = t(narrow ? 'demo.clock.short' : 'demo.clock', { n: clock.offsetDays() });
    if (narrow) mark.setAttribute('aria-label', t('demo.clock', { n: clock.offsetDays() }));
    document.querySelector('.top__tools')?.prepend(mark);
  }
  // Where the record is kept, when that is not the device's own storage as usual: said once, like an address note.
  const notes = ledger ? ledgerNotes({ ...ledger.opened, demo: false }, lang) : [];
  if (notes.length) { const p = notice(notes.join(' '), 'ledger'); const gone = () => { p.remove(); document.removeEventListener('keydown', gone, true); }; document.addEventListener('keydown', gone, true); }
  document.documentElement.dataset.pattern = standIn ? 'stub' : 'real';
  document.documentElement.dataset.ready = 'true';
}

if (typeof document !== 'undefined') {
  const lang = pickLang(location.search, globalThis.navigator?.languages ?? []);
  main(lang).catch((e) => {
    fail(roomStrings(lang)('start.error', { reason: String(e?.message ?? e) }));
    document.documentElement.dataset.ready = 'error';
    document.documentElement.dataset.startError = String(e?.message ?? e).slice(0, 300);
  });
}
