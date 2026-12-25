/**
 * The interactive beat of episode 11: the learner fixes the bound of a BlooP loop before it runs. The loop looks for the
 * least n with n² ≥ 50 (js/core/geb/bloop-cinema.js boundedSquare); with too small a bound it stops with no answer. The
 * film waits until a bound has found the answer (or three bounds are spent).
 *
 *   createHold(host, { hold: { start, target, bounds }, onMove(bound, prev), onContinue() }) -> { open(), close(), el }
 */
import { boundedSquare } from '../../core/geb/bloop-cinema.js';

function el(tag, cls, attrs = {}) {
  const e = document.createElement(tag); if (cls) e.className = cls;
  for (const [k, v] of Object.entries(attrs)) if (k === 'text') e.textContent = v; else e.setAttribute(k, v);
  return e;
}

export const MAX_TRIES = 3;

/** The outcome of a sequence of bounds (pure, for the tests). */
export function judge(target, bounds) {
  const won = bounds.some((b) => boundedSquare(target, b).found);
  return { won, out: !won && bounds.length >= MAX_TRIES };
}

export function createHold(host, { hold, onMove = () => {}, onContinue = () => {} }) {
  const root = el('section', 'cine-hold', { 'aria-labelledby': 'cine-hold-h11', hidden: '' });
  const head = el('h2', 'cine-hold__h', { id: 'cine-hold-h11', text: 'Fix the bound' });
  const goal = el('p', 'cine-hold__goal');
  goal.append('Find the least n with ', el('b', 'cine-hold__s', { lang: 'zxx', text: `n² ≥ ${hold.target}` }), '. How many times may the loop go round?');
  const now = el('p', 'cine-hold__now', { lang: 'zxx', 'aria-live': 'polite' });
  const moves = el('div', 'cine-hold__moves', { role: 'group', 'aria-label': 'The bound: LOOP AT MOST this many TIMES' });
  const status = el('p', 'cine-hold__status', { 'aria-live': 'polite' });
  const foot = el('div', 'cine-hold__foot');
  const go = el('button', 'cine-btn cine-btn--go cine-hold__go', { type: 'button', text: 'Continue the film', hidden: '' });
  foot.append(go);
  root.append(head, goal, now, moves, status, foot);
  host.append(root);

  let tried = []; let cur = hold.start;

  function render() {
    const { won, out } = judge(hold.target, tried);
    now.textContent = cur ? `LOOP AT MOST ${cur} TIMES` : '';
    moves.replaceChildren();
    for (const b of hold.bounds) {
      const bt = el('button', 'cine-move', { type: 'button', 'data-move': String(b) });
      bt.append(el('span', 'cine-move__rule', { text: 'bound' }), el('span', 'cine-move__to', { lang: 'zxx', text: String(b) }));
      bt.disabled = won || out || tried.includes(b);
      bt.addEventListener('click', () => choose(b));
      moves.append(bt);
    }
    const r = cur ? boundedSquare(hold.target, cur) : null;
    if (won) status.textContent = `Found ${r.value}: ${r.value}² = ${r.value * r.value}, after ${r.tries} tries. The bound was enough.`;
    else if (out) status.textContent = 'No bound you chose was enough. The film shows what a free loop does instead.';
    else if (r) status.textContent = `${cur} tries, n = 0 to ${cur - 1}: none squares to ${hold.target} or more. The loop stopped empty-handed.`;
    else status.textContent = `Tries: ${MAX_TRIES}.`;
    go.hidden = !(won || out);
    if (won || out) queueMicrotask(() => go.focus());
  }
  function choose(b) { const prev = cur; cur = b; tried = [...tried, b]; render(); onMove(b, prev); }
  go.addEventListener('click', () => onContinue());

  return {
    el: root,
    open() { tried = []; cur = hold.start; render(); root.hidden = false; queueMicrotask(() => moves.querySelector('button')?.focus()); },
    close() { root.hidden = true; },
    current: () => cur,
  };
}
