// The strip: one marker per beat and the way on (back, forward, the one primary action).
// A marker of a beat not yet revealed is disabled: it shows that the beat exists, not what it holds.

/**
 * @param {HTMLElement} list the ol[data-nav=beats]
 * @param {{ total: number, revealed: number, pos: number }} p
 * @param {(i: number) => void} onJump
 * @param {(key: string, vars?: object) => string} t the shell's words
 */
export function renderBeats(list, p, onJump, t) {
  const doc = list.ownerDocument;
  const label = doc.createElement('li');
  label.className = 'beats__label';
  label.textContent = t('beats.label');
  const items = [label];
  for (let i = 1; i <= p.total; i += 1) {
    const li = doc.createElement('li');
    const b = doc.createElement('button');
    b.type = 'button';
    b.className = 'beat';
    b.textContent = String(i);
    const revealed = i <= p.revealed;
    b.disabled = !revealed;
    b.setAttribute('aria-label', t(revealed ? 'beat' : 'beat.hidden', { n: i }));
    if (i === p.pos) b.setAttribute('aria-current', 'step');
    if (revealed) b.addEventListener('click', () => onJump(i));
    li.append(b);
    items.push(li);
  }
  list.replaceChildren(...items);
  keepInView(list, items[p.pos] ?? null);
}

/** Scrolls the row just far enough that the current marker is whole; does nothing where the row does not scroll. */
function keepInView(list, item) {
  if (!item || !Number.isFinite(item.offsetLeft) || !(list.clientWidth > 0)) return;
  const pad = 40;   // clears the fade at the row's end
  const left = item.offsetLeft - list.offsetLeft;
  if (left + item.offsetWidth + pad > list.scrollLeft + list.clientWidth) list.scrollLeft = left + item.offsetWidth + pad - list.clientWidth;
  else if (left - pad < list.scrollLeft) list.scrollLeft = Math.max(0, left - pad);
}

/**
 * @param {{ back: HTMLButtonElement, forward: HTMLButtonElement, go: HTMLButtonElement, count: HTMLElement[] }} els
 * @param {{ total: number, revealed: number, pos: number, mode: 'next'|'commit'|'pick'|'done' }} p
 * @param {(key: string) => string} t the shell's words
 */
export function renderActions(els, p, t) {
  els.back.disabled = p.pos <= 0;
  els.forward.disabled = p.pos >= p.revealed;
  const labels = { next: t(p.pos === 0 ? 'go.begin' : 'go.next'), commit: t('go.commit'), pick: t('go.pick'), done: t('go.done') };
  els.go.textContent = labels[p.mode];
  const idle = p.mode === 'pick' || p.mode === 'done';
  // The primary action stays focusable while it waits, so a keyboard user is not thrown off it.
  els.go.setAttribute('aria-disabled', String(idle));
  // A greyed primary says why: what the learner must do first, or that this is the last step.
  els.go.title = idle ? t(`go.why.${p.mode}`) : '';
  els.go.dataset.mode = p.mode;
  for (const c of els.count) c.textContent = `${p.pos} / ${p.total}`;
}
