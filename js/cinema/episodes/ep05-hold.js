/**
 * The interactive beat of episode 5: the learner walks the string ( ( ) ( ) ) through network B, choosing each move: read
 * the next symbol, call B (push), or go back up (pop). Only moves the network allows are offered (ep05-rigor.js movesFrom);
 * a dead end (no move left) is undone with Start again. Won when the whole string is read and the stack is empty, as
 * rtn.parse accepts it. The state the film draws is the encoded configuration (position and open networks).
 *
 *   createHold(host, { hold: { text, start }, onMove(state, prev), onContinue() }) -> { open(), close(), el, current() }
 */
import { decode, encode, movesFrom, won } from './ep05-rigor.js';

function el(tag, cls, attrs = {}) {
  const e = document.createElement(tag); if (cls) e.className = cls;
  for (const [k, v] of Object.entries(attrs)) if (k === 'text') e.textContent = v; else e.setAttribute(k, v);
  return e;
}

export function createHold(host, { hold, onMove = () => {}, onContinue = () => {} }) {
  const root = el('section', 'cine-hold', { 'aria-labelledby': 'cine-hold5-h', hidden: '' });
  const head = el('h2', 'cine-hold__h', { id: 'cine-hold5-h', text: 'Your walk' });
  const goal = el('p', 'cine-hold__goal');
  goal.append('Read ', el('b', 'cine-hold__s', { lang: 'zxx', text: hold.text }), ' through network B, and leave with an empty stack.');
  const now = el('p', 'cine-hold__now', { lang: 'zxx', 'aria-live': 'polite' });
  const trail = el('p', 'cine-hold__trail');
  const moves = el('div', 'cine-hold__moves', { role: 'group', 'aria-label': 'Moves the network allows' });
  const status = el('p', 'cine-hold__status', { 'aria-live': 'polite' });
  const foot = el('div', 'cine-hold__foot');
  const again = el('button', 'cine-btn cine-hold__again', { type: 'button', text: 'Start again' });
  const go = el('button', 'cine-btn cine-btn--go cine-hold__go', { type: 'button', text: 'Continue the film', hidden: '' });
  foot.append(again, go);
  root.append(head, goal, now, trail, moves, status, foot);
  host.append(root);

  let state = hold.start; let path = [];
  function render() {
    const c = decode(state); const ok = won(c, hold.text);
    now.textContent = `${hold.text.slice(0, c.pos)} | ${hold.text.slice(c.pos)}`;
    trail.textContent = path.join(' · '); trail.hidden = !path.length;
    moves.replaceChildren();
    const list = movesFrom(c, hold.text);
    for (const m of list) {
      const b = el('button', 'cine-move', { type: 'button', 'data-move': m.label });
      b.append(el('span', 'cine-move__to', { text: m.label }));
      b.addEventListener('click', () => step(m));
      moves.append(b);
    }
    if (!list.length && !ok) moves.append(el('p', 'cine-hold__none', { text: 'No corridor leads on from here. Start again.' }));
    status.textContent = ok ? `Read in ${path.length} moves, ${Math.max(0, ...path.map((_, i) => decode(history[i + 1] ?? state).frames.length))} copies deep at most. The stack is empty.` : `Open copies (the stack): ${c.frames.length}.`;
    go.hidden = !ok;
    if (ok) queueMicrotask(() => go.focus());
  }
  let history = [hold.start];
  function step(m) { const prev = state; state = encode(m.next); path = [...path, m.label]; history = [...history, state]; render(); onMove(state, prev); }
  again.addEventListener('click', () => { const prev = state; state = hold.start; path = []; history = [hold.start]; render(); onMove(state, prev); });
  go.addEventListener('click', () => onContinue());

  return {
    el: root,
    open() { state = hold.start; path = []; history = [hold.start]; render(); root.hidden = false; queueMicrotask(() => moves.querySelector('button')?.focus()); },
    close() { root.hidden = true; },
    current: () => state,
  };
}
