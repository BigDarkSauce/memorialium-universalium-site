/**
 * The interactive beat of episode 4: the learner reads the symbol q of the modified pq-system in one of four ways and sees,
 * computed over every string on the board (js/core/geb/geometry-cinema.js verdict), how many theorems come out false and
 * how many truths go unproved. The goal is a reading that is both consistent and complete. The state the film draws is the
 * reading's id.
 *
 *   createHold(host, { hold: { start, options, goal }, onMove(state, prev), onContinue() }) -> { open(), close(), el, current() }
 */
import { READINGS, verdict } from '../../core/geb/geometry-cinema.js';

function el(tag, cls, attrs = {}) {
  const e = document.createElement(tag); if (cls) e.className = cls;
  for (const [k, v] of Object.entries(attrs)) if (k === 'text') e.textContent = v; else e.setAttribute(k, v);
  return e;
}

/** The verdict a reading earns, in words (pure, so the test can win the hold by the computed path). */
export function judge(reading) {
  const v = verdict(reading);
  const what = v.consistent && v.complete ? 'consistent and complete' : v.consistent ? 'consistent but incomplete' : v.complete ? 'complete but inconsistent' : 'neither consistent nor complete';
  return { ...v, won: v.consistent && v.complete, text: `q as “${READINGS[reading].says}”: ${v.falseTheorems} false theorems, ${v.trueNonTheorems} truths unproved. ${what[0].toUpperCase()}${what.slice(1)}.` };
}

export function createHold(host, { hold, onMove = () => {}, onContinue = () => {} }) {
  const root = el('section', 'cine-hold', { 'aria-labelledby': 'cine-hold4-h', hidden: '' });
  const head = el('h2', 'cine-hold__h', { id: 'cine-hold4-h', text: 'Your reading' });
  const goal = el('p', 'cine-hold__goal', { text: 'Read q so that every theorem is true and every truth is a theorem.' });
  const now = el('p', 'cine-hold__now', { lang: 'zxx', 'aria-live': 'polite' });
  const moves = el('div', 'cine-hold__moves', { role: 'group', 'aria-label': 'Readings of q' });
  const status = el('p', 'cine-hold__status', { 'aria-live': 'polite' });
  const foot = el('div', 'cine-hold__foot');
  const go = el('button', 'cine-btn cine-btn--go cine-hold__go', { type: 'button', text: 'Continue the film', hidden: '' });
  foot.append(go);
  root.append(head, goal, now, moves, status, foot);
  host.append(root);

  let state = hold.start; let won = false;
  function render() {
    now.textContent = 'x p y q z';
    moves.replaceChildren();
    for (const r of hold.options) {
      const b = el('button', 'cine-move', { type: 'button', 'data-move': r, 'aria-pressed': String(r === state) });
      b.append(el('span', 'cine-move__rule', { text: 'q' }), el('span', 'cine-move__arrow', { text: '→', 'aria-hidden': 'true' }), el('span', 'cine-move__to', { text: READINGS[r].says }));
      b.addEventListener('click', () => choose(r));
      moves.append(b);
    }
    status.textContent = state === hold.start ? 'Choose a reading.' : `${judge(state).text}${won ? ' That is the one.' : ''}`;
    go.hidden = !won;
    if (won) queueMicrotask(() => go.focus());
  }
  function choose(r) { const prev = state; state = r; won = won || judge(r).won; render(); onMove(r, prev); }
  go.addEventListener('click', () => onContinue());

  return {
    el: root,
    open() { state = hold.start; won = false; render(); root.hidden = false; queueMicrotask(() => moves.querySelector('button')?.focus()); },
    close() { root.hidden = true; },
    current: () => state,
  };
}
