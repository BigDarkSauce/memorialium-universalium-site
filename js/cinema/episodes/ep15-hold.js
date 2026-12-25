/**
 * The interactive beat of episode 15: the learner is the head of the lesson's two-state machine. Each turn they pick
 * one of the four rules; only the rule for the current state and the square under the head moves the machine (that is
 * all a head can do), and the run is js/core/geb/machine.js `run`. The beat is won when the machine reaches its halt
 * state, which the computed path does in six steps; then the film continues and shows the same run.
 *
 *   HOLD { id, start, goal } · HOLD_CAMERA · readAt(k) · fits(k, i) · moveAfter(k, i) · winningPath()
 *   createHold(host, { hold, onMove(k, prev), onContinue() }) -> { open(), close(), el, current() }
 */
import { machine } from '../../core/geb/index.js';
import { TWO, ruleText } from '../../core/geb/halting-cinema.js';

const RUN = machine.run(TWO, { limit: 20 });
export const HOLD = Object.freeze({ id: 'head', start: 0, goal: RUN.steps });
export const HOLD_CAMERA = Object.freeze({ pos: [0, 1.2, 10.4], look: [0, 0.2, 0], fov: 42, span: 11 });
const RULES = TWO.rules; const LABELS = ruleText(TWO).split(/\s{2,}/);

const frame = (k) => RUN.frames[Math.min(k, RUN.frames.length - 1)];
/** The state and the symbol under the head after k steps. */
export const readAt = (k) => { const f = frame(k); return { state: f.state, read: machine.cellsOf(f, f.head, f.head)[0] }; };
/** Does rule i apply after k steps? */
export const fits = (k, i) => { const { state, read } = readAt(k); return state !== TWO.halt && RULES[i][0] === state && RULES[i][1] === read; };
/** Where the run stands after choosing rule i at step k: one step on if it applies, else where it was. */
export const moveAfter = (k, i) => (fits(k, i) ? k + 1 : k);
/** The computed path that wins: at every step, the one rule that fits. */
export function winningPath() {
  const path = []; let k = HOLD.start;
  while (k < HOLD.goal) { const i = RULES.findIndex((_, j) => fits(k, j)); if (i < 0) break; path.push(i); k = moveAfter(k, i); }
  return path;
}

function el(tag, cls, attrs = {}) {
  const e = document.createElement(tag); if (cls) e.className = cls;
  for (const [k, v] of Object.entries(attrs)) if (k === 'text') e.textContent = v; else e.setAttribute(k, v);
  return e;
}

const tapeText = (k) => { const f = frame(k); return f.cells.map((d, i) => (f.low + i === f.head ? `[${d}]` : String(d))).join(' '); };

export function createHold(host, { hold, onMove = () => {}, onContinue = () => {} }) {
  const root = el('section', 'cine-hold', { 'aria-labelledby': 'cine-hold-h15', hidden: '' });
  const head = el('h2', 'cine-hold__h', { id: 'cine-hold-h15', text: 'Be the head' });
  const goal = el('p', 'cine-hold__goal', { text: 'Pick the rule for your state and the square you read, until the machine halts.' });
  const now = el('p', 'cine-hold__now', { lang: 'zxx', 'aria-live': 'polite' });
  const trail = el('p', 'cine-hold__trail', { lang: 'zxx' });
  const moves = el('div', 'cine-hold__moves', { role: 'group', 'aria-label': 'The four rules' });
  const status = el('p', 'cine-hold__status', { 'aria-live': 'polite' });
  const foot = el('div', 'cine-hold__foot');
  const again = el('button', 'cine-btn cine-hold__again', { type: 'button', text: 'Start again' });
  const go = el('button', 'cine-btn cine-btn--go cine-hold__go', { type: 'button', text: 'Continue the film', hidden: '' });
  foot.append(again, go);
  root.append(head, goal, now, trail, moves, status, foot);
  host.append(root);

  let k = hold.start; let note = '';
  const won = () => k >= hold.goal;

  function render() {
    const { state, read } = readAt(k);
    now.textContent = won() ? 'halt' : `state ${state} · reading ${read}`;
    trail.textContent = tapeText(k);
    moves.replaceChildren();
    RULES.forEach((r, i) => {
      const b = el('button', 'cine-move', { type: 'button', 'data-rule': String(i) });
      b.append(el('span', 'cine-move__rule', { text: `rule ${i + 1}` }), el('span', 'cine-move__to', { lang: 'zxx', text: LABELS[i] }));
      b.disabled = won();
      b.addEventListener('click', () => choose(i));
      moves.append(b);
    });
    if (won()) status.textContent = `Halted after ${hold.goal} steps with ${frame(k).cells.filter((d) => d === 1).length} marks. You were the machine.`;
    else status.textContent = note || `Step ${k} of the run.`;
    go.hidden = !won();
    if (won()) queueMicrotask(() => go.focus());
  }
  function choose(i) {
    const prev = k; const next = moveAfter(k, i);
    if (next === k) { const [st, rd] = RULES[i]; const cur = readAt(k); note = `That rule is for state ${st} reading ${rd}; you are in state ${cur.state} reading ${cur.read}.`; render(); return; }
    note = ''; k = next; render(); onMove(k, prev);
  }
  again.addEventListener('click', () => { const prev = k; k = hold.start; note = ''; render(); onMove(k, prev); });
  go.addEventListener('click', () => onContinue());

  return {
    el: root,
    open() { k = hold.start; note = ''; render(); root.hidden = false; queueMicrotask(() => moves.children[0]?.focus?.()); },
    close() { root.hidden = true; },
    current: () => k,
  };
}
