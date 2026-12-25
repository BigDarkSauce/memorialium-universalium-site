/**
 * The interactive beat of episode 1: the learner plays the MIU game from MI. Every move offered is one that
 * js/core/geb/miu.js `successors` allows; the goal is computed, not asserted. The film waits until the goal is made
 * (or ten moves are spent), then offers to continue.
 *
 *   createHold(host, { hold: { start, goal, maxMoves }, onMove(s, prev), onContinue() }) -> { open(), close(), el }
 */
import { miu } from '../../core/geb/index.js';

const MAX_LEN = 64;

function el(tag, cls, attrs = {}) {
  const e = document.createElement(tag); if (cls) e.className = cls;
  for (const [k, v] of Object.entries(attrs)) if (k === 'text') e.textContent = v; else e.setAttribute(k, v);
  return e;
}

export function createHold(host, { hold, onMove = () => {}, onContinue = () => {} }) {
  const root = el('section', 'cine-hold', { 'aria-labelledby': 'cine-hold-h', hidden: '' });
  const head = el('h2', 'cine-hold__h', { id: 'cine-hold-h', text: 'Your move' });
  const goal = el('p', 'cine-hold__goal');
  goal.append('Make ', el('b', 'cine-hold__s', { lang: 'zxx', text: hold.goal }), ' from ', el('b', 'cine-hold__s', { lang: 'zxx', text: hold.start }), '.');
  const now = el('p', 'cine-hold__now', { lang: 'zxx', 'aria-live': 'polite' });
  const trail = el('p', 'cine-hold__trail', { lang: 'zxx' });
  const moves = el('div', 'cine-hold__moves', { role: 'group', 'aria-label': 'Moves the rules allow' });
  const status = el('p', 'cine-hold__status', { 'aria-live': 'polite' });
  const foot = el('div', 'cine-hold__foot');
  const again = el('button', 'cine-btn cine-hold__again', { type: 'button', text: 'Start again' });
  const go = el('button', 'cine-btn cine-btn--go cine-hold__go', { type: 'button', text: 'Continue the film', hidden: '' });
  foot.append(again, go);
  root.append(head, goal, now, trail, moves, status, foot);
  host.append(root);

  let path = [hold.start];
  const cur = () => path.at(-1);
  const spent = () => path.length - 1;

  function render() {
    now.textContent = cur();
    trail.textContent = path.length > 1 ? path.join('  →  ') : '';
    trail.hidden = path.length < 2;
    moves.replaceChildren();
    const won = cur() === hold.goal; const out = spent() >= hold.maxMoves;
    for (const st of miu.successors(cur())) {
      const b = el('button', 'cine-move', { type: 'button', 'data-move': st.result });
      b.append(el('span', 'cine-move__rule', { text: `rule ${st.rule}` }), el('span', 'cine-move__arrow', { text: '→', 'aria-hidden': 'true' }), el('span', 'cine-move__to', { lang: 'zxx', text: st.result }));
      b.disabled = won || out || st.result.length > MAX_LEN;
      if (st.result.length > MAX_LEN) b.title = 'Too long for the sand';
      b.addEventListener('click', () => move(st.result));
      moves.append(b);
    }
    if (!moves.children.length) moves.append(el('p', 'cine-hold__none', { text: 'No rule applies to this string. Start again.' }));
    if (won) status.textContent = `${hold.goal} in ${spent()} moves. It is a theorem. MU still is not.`;
    else if (out) status.textContent = `${hold.maxMoves} moves, and no ${hold.goal} yet. The film will show where it lies.`;
    else status.textContent = `Moves: ${spent()} of ${hold.maxMoves}.`;
    go.hidden = !(won || out);
    if (won || out) queueMicrotask(() => go.focus());
  }
  function move(s) { const prev = cur(); path = [...path, s]; render(); onMove(s, prev); }
  again.addEventListener('click', () => { const prev = cur(); path = [hold.start]; render(); onMove(hold.start, prev); });
  go.addEventListener('click', () => onContinue());

  return {
    el: root,
    open() { path = [hold.start]; render(); root.hidden = false; queueMicrotask(() => moves.querySelector('button')?.focus()); },
    close() { root.hidden = true; },
    current: cur,
  };
}
