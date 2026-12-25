// The question navigator (master prompt 5.4): every question as a chip with one of four states,
// always on screen, never advancing by itself. S0 has one question; the bar is built for many.

/** @typedef {'unopened'|'active'|'explored'|'completed'} QuestionState */

const GLYPH = { unopened: '○', active: '●', explored: '◐', completed: '✓', locked: '⊘' };

/**
 * @param {{ revealed: number, total: number, done: boolean }} progress
 * @param {boolean} isActive
 * @returns {QuestionState}
 */
export function questionState(progress, isActive) {
  if (progress.done) return 'completed';
  if (isActive) return 'active';
  return progress.revealed > 0 ? 'explored' : 'unopened';
}

/** Marks which ends of a scroller hide more content, so the style sheet can fade that end. */
export function markMore(track) {
  const max = track.scrollWidth - track.clientWidth;
  const atStart = track.scrollLeft <= 1;
  const atEnd = track.scrollLeft >= max - 1;
  track.dataset.more = max <= 1 ? 'none' : atStart ? 'end' : atEnd ? 'start' : 'both';
}

/**
 * @param {HTMLElement} track the [data-scroller] inside nav[data-nav=questions]
 * @param {{ id: string, label: string, state: QuestionState, current: boolean }[]} questions
 * @param {(id: string) => void} onSelect
 * @param {(key: string) => string} t the shell's words
 */
export function renderQuestions(track, questions, onSelect, t) {
  const doc = track.ownerDocument;
  const chips = questions.map((q) => {
    const b = doc.createElement('button');
    b.type = 'button';
    b.className = 'chip';
    b.dataset.question = q.id;
    b.dataset.state = q.state;
    if (q.current) b.setAttribute('aria-current', 'true');
    const glyph = doc.createElement('span');
    glyph.className = 'chip__state';
    glyph.setAttribute('aria-hidden', 'true');
    glyph.textContent = GLYPH[q.state];
    const label = doc.createElement('span');
    label.textContent = q.label;
    b.append(glyph, label);
    // A question that waits for another says which one, in the chip itself, and does not open.
    const why = q.state === 'locked' ? t('q.after', { name: (q.needs ?? []).join(', ') }) : '';
    if (why) {
      const reason = doc.createElement('span');
      reason.className = 'chip__why';
      reason.textContent = why;
      b.append(reason);
      b.setAttribute('aria-disabled', 'true');
    }
    // A locked chip shows its reason, so its own words name it (a restated aria-label would differ from what is
    // drawn, WCAG 2.5.3); an open chip's state is not drawn in words, so its name adds it after the label.
    if (!why) b.setAttribute('aria-label', `${q.label}, ${t(`q.${q.state}`)}`);
    b.addEventListener('click', () => { if (q.state !== 'locked') onSelect(q.id); });
    return b;
  });
  track.replaceChildren(...chips);
  markMore(track);
}
