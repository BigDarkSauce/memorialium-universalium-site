/**
 * The interactive beat of episode 14: the learner builds a typogenetic enzyme, command by command, for the strand ACGT.
 * The panel shows the letter the enzyme's fold makes it bind to and what it writes (js/core/geb/typogenetics-cinema.js
 * fold and run); the film continues once the enzyme copies the whole strand, so that the strand parts into two of
 * itself (ACGT is its own partner read the other way round).
 *
 *   createHold(host, { hold: { start, strand, palette, maxLen }, onMove(state, prev), onContinue() }) -> { open(), close(), el, current }
 *   enzymePath(hold) -> a winning enzyme (found by search)          judge(enzyme, strand) -> { won, say }
 */
import { fold, run, copiesIn } from '../../core/geb/typogenetics-cinema.js';

function el(tag, cls, attrs = {}) {
  const e = document.createElement(tag); if (cls) e.className = cls;
  for (const [k, v] of Object.entries(attrs)) if (k === 'text') e.textContent = v; else e.setAttribute(k, v);
  return e;
}

export function judge(enzyme, strand) {
  if (!enzyme.length) return { won: false, say: 'Add commands. The first one never turns the fold.' };
  const r = run(enzyme, strand); const letter = fold(enzyme).letter;
  if (!r.bound) return { won: false, say: `Its fold makes it bind to ${letter}, and ${strand} has no ${letter}.` };
  const up = r.trace.at(-1).rows[1].map((b) => b ?? '·').join('');
  const n = copiesIn(r.strands, strand);
  if (n >= 2) return { won: true, say: `It binds to ${letter}, writes ${up} and lets go: two strands, both ${strand}.` };
  return { won: false, say: `It binds to ${letter} and writes ${up}. The strands: ${r.strands.join(', ')}.` };
}

/** Breadth-first over the palette: the shortest enzyme that wins. */
export function enzymePath(hold) {
  let layer = [[]];
  for (let d = 0; d < hold.maxLen; d += 1) {
    const next = [];
    for (const e of layer) for (const c of hold.palette) { const x = [...e, c]; if (judge(x, hold.strand).won) return x; next.push(x); }
    layer = next;
  }
  return null;
}

export function createHold(host, { hold, onMove = () => {}, onContinue = () => {} }) {
  const root = el('section', 'cine-hold', { 'aria-labelledby': 'cine-hold-h14', hidden: '' });
  const head = el('h2', 'cine-hold__h', { id: 'cine-hold-h14', text: 'Your turn' });
  const goal = el('p', 'cine-hold__goal');
  goal.append('Build an enzyme that makes ', el('b', 'cine-hold__s', { lang: 'zxx', text: hold.strand }), ' copy itself. mvr and cop keep the fold straight; rpy turns it right, rpu and off turn it left.');
  const now = el('p', 'cine-hold__now', { lang: 'zxx', 'aria-live': 'polite' });
  const moves = el('div', 'cine-hold__moves', { role: 'group', 'aria-label': 'Commands' });
  const status = el('p', 'cine-hold__status', { 'aria-live': 'polite' });
  const foot = el('div', 'cine-hold__foot');
  const back = el('button', 'cine-btn', { type: 'button', text: 'Take a command back' });
  const go = el('button', 'cine-btn cine-btn--go cine-hold__go', { type: 'button', text: 'Continue the film', hidden: '' });
  foot.append(back, go);
  root.append(head, goal, now, moves, status, foot);
  host.append(root);

  let e = [];
  const said = { cop: 'copy mode on', mvr: 'move right', rpy: 'find a pyrimidine', rpu: 'find a purine', off: 'copy mode off' };
  function render() {
    const v = judge(e, hold.strand);
    now.textContent = e.length ? e.join(' · ') : '·';
    moves.replaceChildren();
    for (const c of hold.palette) {
      const b = el('button', 'cine-move', { type: 'button', 'data-command': c });
      b.append(el('span', 'cine-move__rule', { text: c }), el('span', 'cine-move__arrow', { text: '→', 'aria-hidden': 'true' }), el('span', 'cine-move__to', { text: said[c] ?? c }));
      b.disabled = v.won || e.length >= hold.maxLen;
      b.addEventListener('click', () => set([...e, c]));
      moves.append(b);
    }
    status.textContent = v.say;
    back.disabled = !e.length || v.won;
    go.hidden = !v.won;
    if (v.won) queueMicrotask(() => go.focus());
  }
  function set(next) { const prev = e.join(','); e = next; render(); onMove(e.join(','), prev); }
  back.addEventListener('click', () => set(e.slice(0, -1)));
  go.addEventListener('click', () => onContinue());

  return {
    el: root,
    open() { e = hold.start ? hold.start.split(',') : []; render(); root.hidden = false; queueMicrotask(() => moves.querySelector('button:not(:disabled)')?.focus()); },
    close() { root.hidden = true; },
    current: () => e.join(','),
  };
}
