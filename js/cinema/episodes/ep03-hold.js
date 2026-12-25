/**
 * The interactive beat of episode 3: the learner sorts eight new strings into figure (an MIU theorem) or ground. The
 * answer is computed by the sieve (ep03-rigor.js sieveSide, which the proof figure.sieve checks against a blind list of
 * theorems); a wrong choice is explained by the count of I and the same string waits again. The state the film draws is
 * how many strings are sorted ('0' .. '8').
 *
 *   createHold(host, { hold: { start, strings, goal }, onMove(state, prev), onContinue() }) -> { open(), close(), el, current() }
 */
import { miu } from '../../core/geb/index.js';
import { sieveSide } from './ep03-rigor.js';

function el(tag, cls, attrs = {}) {
  const e = document.createElement(tag); if (cls) e.className = cls;
  for (const [k, v] of Object.entries(attrs)) if (k === 'text') e.textContent = v; else e.setAttribute(k, v);
  return e;
}

/** The verdict on a choice: { right, why }. Pure, so the test can win the hold by the computed path. */
export function judge(s, choice) {
  const side = sieveSide(s) === 'through' ? 'figure' : 'ground'; const c = miu.countI(s);
  return { right: choice === side, side, why: `${s} has ${c} I: ${c % 3 ? `${c % 3} left over in threes, a theorem` : 'none left over in threes, never a theorem'}.` };
}

export function createHold(host, { hold, onMove = () => {}, onContinue = () => {} }) {
  const root = el('section', 'cine-hold', { 'aria-labelledby': 'cine-hold3-h', hidden: '' });
  const head = el('h2', 'cine-hold__h', { id: 'cine-hold3-h', text: 'Your sort' });
  const goal = el('p', 'cine-hold__goal', { text: 'Is each string a theorem of the MIU game (figure) or not (ground)?' });
  const now = el('p', 'cine-hold__now', { lang: 'zxx', 'aria-live': 'polite' });
  const moves = el('div', 'cine-hold__moves', { role: 'group', 'aria-label': 'Figure or ground' });
  const status = el('p', 'cine-hold__status', { 'aria-live': 'polite' });
  const foot = el('div', 'cine-hold__foot');
  const again = el('button', 'cine-btn cine-hold__again', { type: 'button', text: 'Start again' });
  const go = el('button', 'cine-btn cine-btn--go cine-hold__go', { type: 'button', text: 'Continue the film', hidden: '' });
  foot.append(again, go);
  root.append(head, goal, now, moves, status, foot);
  host.append(root);

  let k = 0; let note = '';
  const done = () => k >= hold.strings.length;
  function render() {
    now.textContent = done() ? hold.strings.join('  ') : hold.strings[k];
    moves.replaceChildren();
    for (const [choice, text] of [['figure', 'Figure: a theorem'], ['ground', 'Ground: not a theorem']]) {
      const b = el('button', 'cine-move', { type: 'button', 'data-move': choice });
      b.append(el('span', 'cine-move__to', { text }));
      b.disabled = done();
      b.addEventListener('click', () => choose(choice));
      moves.append(b);
    }
    status.textContent = done() ? `All ${hold.strings.length} sorted. The sieve would have sorted them the same way.` : `${note} Sorted: ${k} of ${hold.strings.length}.`.trim();
    go.hidden = !done();
    if (done()) queueMicrotask(() => go.focus());
  }
  function choose(choice) {
    const v = judge(hold.strings[k], choice);
    if (!v.right) { note = `Not quite: ${v.why}`; render(); return; }
    note = v.why; const prev = String(k); k += 1; render(); onMove(String(k), prev);
  }
  again.addEventListener('click', () => { const prev = String(k); k = 0; note = ''; render(); onMove('0', prev); });
  go.addEventListener('click', () => onContinue());

  return {
    el: root,
    open() { k = 0; note = ''; render(); root.hidden = false; queueMicrotask(() => moves.querySelector('button')?.focus()); },
    close() { root.hidden = true; },
    current: () => String(k),
  };
}
