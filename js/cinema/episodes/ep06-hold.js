/**
 * Interactive holds of episodes 6 to 8, and the panel they share (the .cine-hold classes of css/cinema.css, as ep01-hold.js).
 * A hold's state is a string; the moves offered and whether the goal is reached are computed by the episode's own pure
 * code, never asserted here. A move the episode's checker refuses stays on the panel with the reason, and the state does
 * not change.
 *
 *   holdPanel(host, { hold, title, goal, moves(state) -> [{ rule, label, to, ok, why? }], show(state) -> text,
 *                     status(state, path) -> { text, done }, onMove, onContinue }) -> { open(), close(), el, current() }
 *   createHold(host, { hold, onMove, onContinue })   episode 6: name the rule that makes the riddle's follower.
 */
import { stateOf, keyOfState, solves } from './ep06-rigor.js';

function el(tag, cls, attrs = {}) {
  const e = document.createElement(tag); if (cls) e.className = cls;
  for (const [k, v] of Object.entries(attrs)) if (k === 'text') e.textContent = v; else e.setAttribute(k, v);
  return e;
}

export function holdPanel(host, { hold, title = 'Your move', goal, moves, show = (s) => s, status, showTrail = true, onMove = () => {}, onContinue = () => {} }) {
  const root = el('section', 'cine-hold', { 'aria-labelledby': 'cine-hold-h', hidden: '' });
  const head = el('h2', 'cine-hold__h', { id: 'cine-hold-h', text: title });
  const goalP = el('p', 'cine-hold__goal', { text: goal });
  const now = el('p', 'cine-hold__now', { lang: 'zxx', 'aria-live': 'polite' });
  const trail = el('p', 'cine-hold__trail', { lang: 'zxx' });
  const list = el('div', 'cine-hold__moves', { role: 'group', 'aria-label': 'Moves' });
  const said = el('p', 'cine-hold__status', { 'aria-live': 'polite' });
  const foot = el('div', 'cine-hold__foot');
  const again = el('button', 'cine-btn cine-hold__again', { type: 'button', text: 'Start again' });
  const go = el('button', 'cine-btn cine-btn--go cine-hold__go', { type: 'button', text: 'Continue the film', hidden: '' });
  foot.append(again, go); root.append(head, goalP, now, trail, list, said, foot); host.append(root);

  let path = [hold.start]; let refused = '';
  const cur = () => path.at(-1);
  function render() {
    const st = status(cur(), path); const out = path.length - 1 >= (hold.maxMoves ?? Infinity);
    now.textContent = show(cur());
    trail.textContent = showTrail && path.length > 1 ? path.map(show).join('  →  ') : ''; trail.hidden = !showTrail || path.length < 2;
    list.replaceChildren();
    for (const m of moves(cur())) {
      const b = el('button', 'cine-move', { type: 'button' });
      b.append(el('span', 'cine-move__rule', { text: m.rule }), el('span', 'cine-move__arrow', { text: '→', 'aria-hidden': 'true' }), el('span', 'cine-move__to', { lang: 'zxx', text: m.label }));
      b.disabled = st.done || out;
      b.addEventListener('click', () => (m.ok ? move(m.to) : refuse(m)));
      list.append(b);
    }
    said.textContent = refused || st.text;
    go.hidden = !(st.done || out);
    if (st.done || out) queueMicrotask(() => go.focus());
  }
  function move(s) { const prev = cur(); refused = ''; path = [...path, s]; render(); onMove(s, prev); }
  function refuse(m) { refused = `Refused: ${m.why}`; render(); }
  again.addEventListener('click', () => { const prev = cur(); refused = ''; path = [hold.start]; render(); onMove(hold.start, prev); });
  go.addEventListener('click', () => onContinue());
  return {
    el: root,
    open() { path = [hold.start]; refused = ''; render(); root.hidden = false; queueMicrotask(() => list.querySelector('button')?.focus()); },
    close() { root.hidden = true; },
    current: cur,
  };
}

const NAMES = Object.freeze({ inv: 'turn it upside down', aug: 'stretch it twice as long', retro: 'play it backwards' });
/** The riddle's moves: switch one rule on or off. Each move is a toggle; the copy follows, computed by canon.derive. */
export function riddleMoves(s) {
  const st = stateOf(s);
  return Object.keys(NAMES).map((k) => { const next = keyOfState({ ...st, [k]: !st[k] }); return { rule: st[k] ? 'undo' : 'try', label: NAMES[k], to: next, ok: true }; });
}
const SHORT = Object.freeze({ inv: 'upside down', aug: 'stretched', retro: 'backwards' });
export const describe = (s) => { const st = stateOf(s); const on = Object.keys(SHORT).filter((k) => st[k]).map((k) => SHORT[k]); return on.length ? on.join(', ') : 'a plain copy'; };

export function createHold(host, { hold, onMove = () => {}, onContinue = () => {} }) {
  return holdPanel(host, {
    hold, title: 'Quaerendo invenietis', goal: 'Find the rule that turns the brass leader into the smoky follower below it.',
    moves: riddleMoves, show: describe,
    status: (s) => (solves(s) ? { text: 'Found: the bright copy covers the ghost exactly.', done: true } : { text: 'The bright copy does not yet cover the ghost.', done: false }),
    onMove, onContinue,
  });
}
