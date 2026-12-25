/**
 * The interactive beat of episode 10: the learner drops a second heap of sugar at one of six spots beside the two ways.
 * What happens there is computed (js/core/geb/minds-cinema.js through ep10-forms.js sideLit): a new trail wakes only
 * beside a trail that ants still walk. The film waits until a new trail has woken (or three drops are spent).
 *
 *   createHold(host, { hold: { start, spots: [{ id, says, lit }] }, onMove(spot, prev), onContinue() }) -> { open(), close(), el }
 */
function el(tag, cls, attrs = {}) {
  const e = document.createElement(tag); if (cls) e.className = cls;
  for (const [k, v] of Object.entries(attrs)) if (k === 'text') e.textContent = v; else e.setAttribute(k, v);
  return e;
}

export const MAX_DROPS = 3;

/** The outcome of a sequence of drops (pure, for the tests): won once a drop woke a trail; out once MAX_DROPS are spent. */
export function judge(spots, drops) {
  const won = drops.some((id) => spots.find((s) => s.id === id)?.lit);
  return { won, out: !won && drops.length >= MAX_DROPS };
}

export function createHold(host, { hold, onMove = () => {}, onContinue = () => {} }) {
  const root = el('section', 'cine-hold', { 'aria-labelledby': 'cine-hold-h10', hidden: '' });
  const head = el('h2', 'cine-hold__h', { id: 'cine-hold-h10', text: 'Drop the sugar' });
  const goal = el('p', 'cine-hold__goal', { text: 'Choose where a second heap of sugar falls. Can the ants make a new trail to it?' });
  const moves = el('div', 'cine-hold__moves', { role: 'group', 'aria-label': 'Where the sugar falls' });
  const status = el('p', 'cine-hold__status', { 'aria-live': 'polite' });
  const foot = el('div', 'cine-hold__foot');
  const go = el('button', 'cine-btn cine-btn--go cine-hold__go', { type: 'button', text: 'Continue the film', hidden: '' });
  foot.append(go);
  root.append(head, goal, moves, status, foot);
  host.append(root);

  let drops = []; let cur = hold.start;

  function render() {
    const { won, out } = judge(hold.spots, drops);
    moves.replaceChildren();
    for (const s of hold.spots) {
      const b = el('button', 'cine-move', { type: 'button', 'data-move': s.id });
      b.append(el('span', 'cine-move__to', { text: s.says }));
      b.disabled = won || out || drops.includes(s.id);
      b.addEventListener('click', () => drop(s.id));
      moves.append(b);
    }
    const last = hold.spots.find((s) => s.id === drops.at(-1));
    if (won) status.textContent = 'A new trail woke beside a trail the ants already walk.';
    else if (out) status.textContent = 'No new trail yet. The film will show where one can wake.';
    else if (last) status.textContent = `${last.says}: no trail wakes, the ants hardly pass there. Drops left: ${MAX_DROPS - drops.length}.`;
    else status.textContent = `Drops: ${MAX_DROPS}.`;
    go.hidden = !(won || out);
    if (won || out) queueMicrotask(() => go.focus());
  }
  function drop(id) { const prev = cur; cur = id; drops = [...drops, id]; render(); onMove(id, prev); }
  go.addEventListener('click', () => onContinue());

  return {
    el: root,
    open() { drops = []; cur = hold.start; render(); root.hidden = false; queueMicrotask(() => moves.querySelector('button')?.focus()); },
    close() { root.hidden = true; },
    current: () => cur,
  };
}
