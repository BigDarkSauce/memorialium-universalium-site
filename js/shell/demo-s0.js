// Entry of s0.html: loads the hand-written circuit lesson, starts the stage (the real one, or the stub
// when js/stage2 is missing or cannot start) and hands both to the shell.
import { createShell } from './index.js';
import { stateAt, checkLesson } from './s0-state.js';
import { createStore, browserStorage } from './persist.js';
import { pickLang, strings } from './strings.js';
import { startStage } from './start-stage.js';

const LESSON_URL = new URL('../../examples/slices/s0-circuit.json', import.meta.url);
const THEMES = new Set(['day', 'night']);

function fail(message) {
  const note = document.querySelector('.stage__note');
  if (note) { note.hidden = false; note.textContent = message; }
}

export { startStage };

async function main(lang) {
  const params = new URLSearchParams(location.search);
  document.documentElement.lang = lang;
  // The system decides the theme unless the address names one (css/tokens.css: data-theme day | night).
  const theme = params.get('theme');
  if (THEMES.has(theme)) document.documentElement.dataset.theme = theme;
  const response = await fetch(LESSON_URL);
  if (!response.ok) throw new Error(`the lesson could not be loaded (${response.status})`);
  const lesson = await response.json();
  const problems = checkLesson(lesson);
  if (problems.length) throw new Error(`the lesson breaks its own rules: ${problems[0]}`);

  const store = createStore(browserStorage());
  if (params.get('reset') === '1') store.clear(lesson.id);
  const stage = await startStage(document.querySelector('.stage__canvas'), lesson.spec, params.get('stage') === 'stub');
  let shell;
  try {
    shell = createShell(document, { lesson, stateAt, stage, store, lang, fallback: stage.fellBack === true, onStageError: (e) => { document.documentElement.dataset.stageError = String(e?.message ?? e).slice(0, 200); } });
  } catch (e) {
    stage.dispose();
    throw e;
  }
  // Read-only handle for the shot tool and for looking at the state from the console.
  globalThis.__shell = Object.freeze({ snapshot: shell.snapshot });
  document.documentElement.dataset.ready = 'true';
}

if (typeof document !== 'undefined') {
  const lang = pickLang(location.search, globalThis.navigator?.languages ?? []);
  main(lang).catch((e) => {
    fail(strings(lang)('start.error', { reason: String(e?.message ?? e) }));
    document.documentElement.dataset.ready = 'error';
  });
}
