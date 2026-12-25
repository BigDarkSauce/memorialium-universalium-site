// A mark of the figure and the number it stands for light each other (figure-view.js hands its parts in).
// The pattern says which marks draw a number (`marksOf(state, readoutId)`); a pattern that does not is read
// the older way, from what each mark says it stands for.
const list = (v) => (Array.isArray(v) ? v : []);

/**
 * @param {{ host: HTMLElement, card: HTMLElement, pattern: object, renderer: object|null, signal: AbortSignal|undefined,
 *           shown: () => ({ state: object, stands: Map<string, string[]> }|null) }} x
 */
export function attachLight({ host, card, pattern, renderer, signal, shown }) {
  const named = typeof pattern.marksOf === 'function';
  const marksFor = (id) => { try { return shown() ? list(pattern.marksOf(shown().state, id)).filter((m) => typeof m === 'string') : []; } catch { return []; } };
  const readoutEls = () => [...card.querySelectorAll('[data-readout]')];
  function light(ids, marks = null) {
    const lit = new Set(ids);
    for (const dd of readoutEls()) { if (lit.has(dd.dataset.readout)) dd.dataset.lit = ''; else delete dd.dataset.lit; }
    try { if (named) renderer?.highlightMarks(marks ?? []); else renderer?.highlight(ids); } catch { /* a figure that cannot dim keeps its look */ }
  }
  const markAt = (target) => target?.closest?.('[data-fig-id]')?.dataset.figId ?? null;
  function overMark(e) {
    const mark = markAt(e.target);
    if (!mark || !shown()) return;
    if (!named) { const s = shown().stands.get(mark); if (s) light(s); return; }
    const ids = readoutEls().map((dd) => dd.dataset.readout).filter((id) => marksFor(id).includes(mark));
    if (ids.length) light(ids, [...new Set(ids.flatMap(marksFor))]);
  }
  function overReadout(e) {
    const id = e.target?.closest?.('[data-readout]')?.dataset.readout;
    if (!id || !shown()) return;
    if (named) { const marks = marksFor(id); light(marks.length ? [id] : [], marks); return; }
    if ([...shown().stands.values()].some((s) => s.includes(id))) light([id]);
  }
  const clear = () => light([]);
  host.addEventListener('pointerover', overMark, { signal });
  host.addEventListener('focusin', overMark, { signal });
  host.addEventListener('pointerleave', clear, { signal });
  host.addEventListener('focusout', clear, { signal });
  card.addEventListener('pointerover', overReadout, { signal });
  card.addEventListener('focusin', overReadout, { signal });
  card.addEventListener('pointerleave', clear, { signal });
  card.addEventListener('focusout', clear, { signal });
}
