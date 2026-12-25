/**
 * The interactive beat of episode 13: the learner builds, place by place, a row that differs from row n at place n of
 * the table of proofs. Each choice redraws the row under the cage (the film's holdFrame); the panel says, row by row,
 * whether the new row still matches it so far. The film continues once the row is complete; then it is in no row of the
 * table (js/core/geb/diagonal.js), which the panel states, computed.
 *
 *   createHold(host, { hold: { start, rows }, onMove(state, prev), onContinue() }) -> { open(), close(), el, current }
 *   diagonalPath(rows) -> the bits that win (the flipped diagonal)       judge(state, rows) -> { won, say }
 */
import { diagonal } from '../../core/geb/index.js';

function el(tag, cls, attrs = {}) {
  const e = document.createElement(tag); if (cls) e.className = cls;
  for (const [k, v] of Object.entries(attrs)) if (k === 'text') e.textContent = v; else e.setAttribute(k, v);
  return e;
}

export const diagonalPath = (rows) => diagonal.flipped(rows).join('');

export function judge(state, rows) {
  const n = rows.length; const bits = [...state].map(Number); const k = bits.length;
  if (k > 0 && bits[k - 1] === rows[k - 1][k - 1]) return { won: false, say: `Place ${k} matches row ${k} there. Choose the other digit.` };
  if (k < n) return { won: false, say: k ? `Differs from rows 1 to ${k}. Choose place ${k + 1}.` : 'Choose place 1: the opposite of row 1\'s first digit.' };
  const inside = diagonal.inTable(rows, bits);
  return { won: !inside, say: inside ? 'It is a row of the table.' : `${state}: it differs from every row at its own place, so it is in no row.` };
}

export function createHold(host, { hold, onMove = () => {}, onContinue = () => {} }) {
  const rows = hold.rows;
  const root = el('section', 'cine-hold', { 'aria-labelledby': 'cine-hold-h13', hidden: '' });
  const head = el('h2', 'cine-hold__h', { id: 'cine-hold-h13', text: 'Your turn' });
  const goal = el('p', 'cine-hold__goal', { text: `Build a row that differs from row n at place n, for all ${rows.length} rows.` });
  const now = el('p', 'cine-hold__now', { lang: 'zxx', 'aria-live': 'polite' });
  const moves = el('div', 'cine-hold__moves', { role: 'group', 'aria-label': 'Digits' });
  const status = el('p', 'cine-hold__status', { 'aria-live': 'polite' });
  const foot = el('div', 'cine-hold__foot');
  const back = el('button', 'cine-btn', { type: 'button', text: 'Take a digit back' });
  const go = el('button', 'cine-btn cine-btn--go cine-hold__go', { type: 'button', text: 'Continue the film', hidden: '' });
  foot.append(back, go);
  root.append(head, goal, now, moves, status, foot);
  host.append(root);

  let s = hold.start;
  function render() {
    const v = judge(s, rows); const k = s.length;
    now.textContent = (s || '') + '·'.repeat(Math.max(0, rows.length - k));
    moves.replaceChildren();
    for (const d of ['0', '1']) {
      const b = el('button', 'cine-move', { type: 'button', 'data-digit': d });
      b.append(el('span', 'cine-move__rule', { text: `place ${Math.min(k + 1, rows.length)}` }), el('span', 'cine-move__arrow', { text: '→', 'aria-hidden': 'true' }), el('span', 'cine-move__to', { lang: 'zxx', text: d }));
      b.disabled = v.won || k >= rows.length || (k > 0 && Number(s[k - 1]) === rows[k - 1][k - 1]);
      b.addEventListener('click', () => set(s + d));
      moves.append(b);
    }
    status.textContent = v.say;
    back.disabled = !s || v.won;
    go.hidden = !v.won;
    if (v.won) queueMicrotask(() => go.focus());
  }
  function set(next) { const prev = s; s = next; render(); onMove(s, prev); }
  back.addEventListener('click', () => set(s.slice(0, -1)));
  go.addEventListener('click', () => onContinue());

  return {
    el: root,
    open() { s = hold.start; render(); root.hidden = false; queueMicrotask(() => moves.querySelector('button:not(:disabled)')?.focus()); },
    close() { root.hidden = true; },
    current: () => s,
  };
}
