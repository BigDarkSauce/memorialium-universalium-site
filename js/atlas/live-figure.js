/**
 * A figure lesson's own figure, played outside its lesson room: in the atlas card of an opened node (the
 * change that node brings, over and over) and on the session page (the picture of a question's step, and the
 * replay of a rebuilt chain). It draws through js/figure/stage.js from the pattern's own pictures, so the
 * atlas, the session and the lesson show one thing. If anything cannot be loaded or drawn, the promise is
 * refused and the caller keeps its still.
 */
import { patternOf } from '../arche/index.js';
import { mountStageFigure } from '../figure/stage.js';
import { formulaFaults } from '../room/figure-logic.js';
import { LIVE_LESSONS, previousOf } from './live-plan.js';

const FORMULA_ID = /^[a-z][a-z0-9-]{0,40}$/u;
const REST_MS = 1600;
const list = (v) => (Array.isArray(v) ? v : []);
const loaded = new Map();     // lesson id -> promise of { lesson, pattern, compiled, formulas }

/** A lesson of the fixed list, compiled once for the page. */
function lessonOf(id, win) {
  if (!Object.hasOwn(LIVE_LESSONS, id)) return Promise.reject(new RangeError('no figure is kept for this lesson'));
  if (!loaded.has(id)) {
    loaded.set(id, win.fetch(LIVE_LESSONS[id]).then((r) => { if (!r.ok) throw new Error(`the lesson could not be loaded (${r.status})`); return r.json(); }).then((lesson) => {
      const pattern = patternOf(lesson);
      const compiled = pattern.compile(lesson);
      if (compiled.view !== 'figure' || !['thumbnailState', 'pictureOf', 'transition', 'trackersOf'].every((k) => typeof pattern[k] === 'function')) throw new Error('this lesson is not drawn as a figure');
      return { lesson, pattern, compiled, formulas: {} };
    }));
  }
  return loaded.get(id);
}

/**
 * @param {HTMLElement} host the figure is drawn inside it, over whatever still it holds
 * @param {{ lesson: string, lang: string, reduced: () => boolean, label?: string }} opts
 * @returns {Promise<{ show: (node: string) => Promise<void>, loop: (node: string) => Promise<void>, steps: (nodes: string[], onStep?: (i: number) => void) => Promise<void>, stop: () => void, dispose: () => void }>}
 */
export async function createLiveFigure(host, { lesson: lessonId, lang, reduced, label = '' }) {
  const doc = host.ownerDocument;
  const win = doc.defaultView;
  const kit = await lessonOf(lessonId, win);
  const { lesson, pattern, compiled, formulas } = kit;
  const paper = doc.createElement('div');
  paper.className = 'alive';
  const figure = mountStageFigure(paper, { label });
  // The figure's text alternative is said, not drawn (as in the lesson room).
  const alt = paper.querySelector('.mu-fig__alt');
  if (alt) { alt.classList.add('sr-only'); alt.setAttribute('data-sr', ''); }
  let turn = 0;               // every new request ends the one before it
  let timer = 0;
  let mounted = false;

  const stateOf = (node) => pattern.thumbnailState(lesson, compiled, node, { lang }).figure;
  const made = (x, state) => (x && typeof x === 'object' && x.fig ? { fig: x.fig, trackers: x.trackers ?? pattern.trackersOf(state), formulas: list(x.formulas) } : { fig: x, trackers: pattern.trackersOf(state), formulas: [] });
  /** Fetch the compiled formulas a picture names; one that is missing or malformed is left out, and the picture stands without it. */
  async function need(ids) {
    for (const id of list(ids)) {
      if (typeof id !== 'string' || !FORMULA_ID.test(id) || Object.hasOwn(formulas, id)) continue;
      try {
        const r = await win.fetch(`./assets/formulas/${id}.json`);
        const raw = r.ok ? await r.json() : null;
        if (raw && formulaFaults(raw, id).length === 0) formulas[id] = raw;
      } catch { /* the picture is drawn without this formula */ }
    }
  }
  const opts = () => ({ compact: true, lang, formulas });
  let width = 0;         // the figure's own width in its units: drawn narrower than that, its words would be under 12 px
  const mount = () => {
    if (!mounted) { host.append(paper); host.dataset.live = 'true'; mounted = true; }
    // Narrower than the sheet was made for, the figure is shown without its words: nothing is written small.
    paper.classList.toggle('alive--wordless', width > 0 && paper.clientWidth > 0 && paper.clientWidth < width - 0.5);
  };
  /** The host takes the shape of the sheet it shows, so nothing of the figure is cut. */
  const sized = (m) => {
    const w = Number(m.fig?.size?.w); const h = Number(m.fig?.size?.h);
    if (w > 0 && h > 0) { width = w; host.style.aspectRatio = `${w} / ${h}`; }
    return m;
  };
  const wait = (ms) => new Promise((resolve) => { timer = win.setTimeout(resolve, ms); });

  async function settledAt(node) {
    const state = stateOf(node);
    let m = made(pattern.pictureOf(state, opts()), state);
    const before = Object.keys(formulas).length;
    await need(m.formulas);
    if (Object.keys(formulas).length !== before) m = made(pattern.pictureOf(state, opts()), state);
    return { state, m };
  }
  async function show(node) {
    const mine = turn += 1;
    win.clearTimeout(timer);
    const { m } = await settledAt(node);
    if (mine !== turn) return;
    figure.load(sized(m).fig, formulas);
    figure.show(0, undefined, m.trackers);
    mount();
  }
  /** One step played: from the picture of `from` into the picture of `to`. False when a newer request took over. */
  async function play(from, to, mine) {
    const a = stateOf(from);
    const b = stateOf(to);
    let m = made(pattern.transition(a, b, opts()), b);
    const before = Object.keys(formulas).length;
    await need(m.formulas);
    if (Object.keys(formulas).length !== before) m = made(pattern.transition(a, b, opts()), b);
    if (mine !== turn) return false;
    figure.load(sized(m).fig, formulas);
    figure.show(0, 0, m.trackers);
    mount();
    const finished = await figure.play(0);
    return finished && mine === turn;
  }

  return Object.freeze({
    show,
    /** The change a node brings, played again and again with a rest between; with reduced motion, only its picture. */
    async loop(node) {
      const from = previousOf(lesson, node);
      if (reduced() || from === null) { await show(node); return; }
      const mine = turn += 1;
      win.clearTimeout(timer);
      while (mine === turn && host.isConnected !== false) {
        if (!(await play(from, node, mine))) return;
        await wait(REST_MS);
        if (mounted && !host.isConnected) return;
      }
    },
    /** A chain of steps played once in the order given (a rebuilt chain replayed); with reduced motion, each picture in turn. */
    async steps(nodes, onStep = () => {}) {
      const mine = turn += 1;
      win.clearTimeout(timer);
      for (let i = 0; i < nodes.length; i += 1) {
        if (mine !== turn) return;
        onStep(i);
        const still = async () => { const { m } = await settledAt(nodes[i]); if (mine !== turn) return false; figure.load(m.fig, formulas); figure.show(0, undefined, m.trackers); mount(); return true; };
        // Two steps the pattern cannot join by a transition (a chain put in the wrong order) are shown one after the other.
        if (i === 0 || reduced()) { if (!(await still())) return; } else { let ran = false; try { ran = await play(nodes[i - 1], nodes[i], mine); } catch { ran = await still(); } if (!ran) return; }
        await wait(reduced() ? 900 : 700);
      }
    },
    stop() { turn += 1; win.clearTimeout(timer); },
    dispose() { turn += 1; win.clearTimeout(timer); figure.dispose(); paper.remove(); delete host.dataset.live; },
  });
}
