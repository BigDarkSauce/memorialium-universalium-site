/**
 * The proof page of the figure engine (assets/fig-demo.html): one figure, one card, one action.
 * SPACE (or Next) plays the next beat; Ctrl+Z (or Back) shows the end of the one before; a press while a
 * beat plays finishes it. The address may name ?beat=<index> and ?theme=day|night.
 *
 * For tools/shots-fig.mjs the page says where it is on <html>: data-beat, data-busy, data-ready; and
 * `globalThis.muFigDemo` gives the figure and its description.
 */
import { mountStageFigure } from './stage.js';
import { buildDemo } from './demo-fig.js';

const THEMES = new Set(['day', 'night']);
const root = document.documentElement;
const $ = (sel) => document.querySelector(sel);

async function formula(id) {
  const res = await fetch(new URL(`../../assets/formulas/${id}.json`, import.meta.url));
  if (!res.ok) throw new Error(`the formula "${id}" did not load (${res.status})`);
  return res.json();
}

async function start() {
  const params = new URLSearchParams(location.search);
  if (THEMES.has(params.get('theme'))) root.dataset.theme = params.get('theme');
  const formulas = { 'se-rule': await formula('se-rule'), 'se-worked': await formula('se-worked') };
  // A wide sheet scaled down to a phone cannot be read: a narrow window gets the compact sheet of the same figure.
  const compact = matchMedia('(max-width: 760px)').matches;
  const { fig, words, releaseAt } = buildDemo(formulas, { compact });
  const figure = mountStageFigure($('[data-stage]'), { label: 'The sampling distribution of the mean' });
  figure.load(fig, formulas);
  let at = -1;   // the beat whose end is shown; -1 is the empty sheet

  function say() {
    const w = words[Math.max(0, at)];
    $('[data-count]').textContent = `${Math.max(0, at + 1)} / ${fig.beats.length}`;
    $('[data-title]').textContent = at < 0 ? 'A sheet, still empty' : w.title;
    $('[data-body]').textContent = at < 0 ? 'Press Next, or the space bar, to begin.' : w.body;
    $('[data-act="back"]').disabled = at < 0;
    $('[data-act="next"]').disabled = at >= fig.beats.length - 1 && !figure.busy();
    root.dataset.beat = String(at);
  }
  async function next() {
    if (figure.busy()) { figure.show(at); root.dataset.busy = 'false'; say(); return; }   // a press while it plays finishes the beat
    if (at >= fig.beats.length - 1) return;
    at += 1;
    if (releaseAt.includes(fig.beats[at].id)) figure.release();   // this beat sets the tracker itself
    root.dataset.busy = 'true'; say();
    await figure.play(at);
    root.dataset.busy = String(figure.busy()); say();
  }
  function back() {
    if (at < 0) return;
    at -= 1;
    if (at < 0) figure.show(0, 0); else figure.show(at);
    root.dataset.busy = 'false'; say();
  }
  /** Show beat `i` at its end, or `t` seconds into it; -1 is the empty sheet. */
  function goTo(i, t) { at = Math.min(fig.beats.length - 1, Math.max(-1, i)); if (at < 0) figure.show(0, 0); else figure.show(at, t); root.dataset.busy = 'false'; say(); }

  $('[data-act="next"]').addEventListener('click', next);
  $('[data-act="back"]').addEventListener('click', back);
  document.addEventListener('keydown', (event) => {
    if (event.defaultPrevented) return;
    const inButton = event.target instanceof HTMLButtonElement;
    if (event.code === 'Space' && !inButton) { event.preventDefault(); next(); }
    else if ((event.ctrlKey || event.metaKey) && !event.shiftKey && (event.key === 'z' || event.key === 'Z' || event.code === 'KeyZ')) { event.preventDefault(); back(); }
  });

  const wanted = Number(params.get('beat'));
  goTo(params.has('beat') && Number.isInteger(wanted) ? wanted : -1);
  globalThis.muFigDemo = { figure, fig, words, goTo, next, back, at: () => at };
  root.dataset.ready = 'true';
}

start().catch((error) => {
  const box = $('[data-error]');
  box.hidden = false; box.textContent = `The figure could not start: ${error.message}`;
  root.dataset.ready = 'error';
});
