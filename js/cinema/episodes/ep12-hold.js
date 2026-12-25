/**
 * The interactive beat of episode 12: the learner is given a number and spells, letter by letter, the MIU string it
 * names (M 3, I 1, U 0). Each press re-punches the card (the film's holdFrame); the panel shows the number spelled so
 * far, which is computed (js/core/geb/godelnum-cinema.js numberOf), and the film continues once the two are equal.
 *
 *   createHold(host, { hold: { start, target, maxLen }, onMove(s, prev), onContinue() }) -> { open(), close(), el, current }
 *   spellPath(target) -> the letters that win (the computed path: stringOf)
 */
import { numberOf, stringOf } from '../../core/geb/godelnum-cinema.js';
import { miu } from '../../core/geb/index.js';

function el(tag, cls, attrs = {}) {
  const e = document.createElement(tag); if (cls) e.className = cls;
  for (const [k, v] of Object.entries(attrs)) if (k === 'text') e.textContent = v; else e.setAttribute(k, v);
  return e;
}

/** The string the learner must spell: the number decoded digit by digit. */
export const spellPath = (target) => stringOf(BigInt(target));
/** What the panel says about a spelling (pure, so the test can play it). */
export function verdict(s, target) {
  if (!s) return { won: false, say: 'Spell with the letters below.' };
  const n = String(numberOf(s));
  if (n === target) return { won: true, say: `${s} is ${n}. ${miu.derivable(s) ? `Its count of I is ${[...s].filter((c) => c === 'I').length}, not a multiple of three: a theorem, so ${n} is a MIU-number.` : `It is no theorem, so ${n} is no MIU-number.`}` };
  if (target.startsWith(n)) return { won: false, say: `${s} is ${n}. So far, so good.` };
  return { won: false, say: `${s} is ${n}, and ${target} does not begin that way. Take a letter back.` };
}

export function createHold(host, { hold, onMove = () => {}, onContinue = () => {} }) {
  const root = el('section', 'cine-hold', { 'aria-labelledby': 'cine-hold-h12', hidden: '' });
  const head = el('h2', 'cine-hold__h', { id: 'cine-hold-h12', text: 'Your turn' });
  const goal = el('p', 'cine-hold__goal');
  goal.append('Spell the string whose number is ', el('b', 'cine-hold__s', { lang: 'zxx', text: hold.target }), '. M is 3, I is 1, U is 0.');
  const now = el('p', 'cine-hold__now', { lang: 'zxx', 'aria-live': 'polite' });
  const moves = el('div', 'cine-hold__moves', { role: 'group', 'aria-label': 'Letters' });
  const status = el('p', 'cine-hold__status', { 'aria-live': 'polite' });
  const foot = el('div', 'cine-hold__foot');
  const back = el('button', 'cine-btn', { type: 'button', text: 'Take a letter back' });
  const go = el('button', 'cine-btn cine-btn--go cine-hold__go', { type: 'button', text: 'Continue the film', hidden: '' });
  foot.append(back, go);
  root.append(head, goal, now, moves, status, foot);
  host.append(root);

  let s = hold.start;
  function render() {
    const v = verdict(s, hold.target);
    now.textContent = s ? `${s}  =  ${numberOf(s)}` : '·';
    moves.replaceChildren();
    for (const [ch, d] of [['M', 3], ['I', 1], ['U', 0]]) {
      const b = el('button', 'cine-move', { type: 'button', 'data-letter': ch });
      b.append(el('span', 'cine-move__rule', { text: ch }), el('span', 'cine-move__arrow', { text: '→', 'aria-hidden': 'true' }), el('span', 'cine-move__to', { lang: 'zxx', text: `digit ${d}` }));
      b.disabled = v.won || s.length >= hold.maxLen || (!s && ch !== 'M');
      b.addEventListener('click', () => set(s + ch));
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
