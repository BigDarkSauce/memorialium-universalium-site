// Pointer and keyboard on a plate's hit targets. Every node, edge and handle is a focusable
// role="button": Enter or Space acts on it, the arrow keys move between targets, Escape clears the
// selection, and hovering or focusing a target brings out its label if the view had no room for it.

/**
 * @param {SVGSVGElement} root the labels layer, which holds the hit targets
 * @param {SVGGElement} hits the group of hit targets, in tab order
 * @param {{ act: (hit: SVGElement) => void, clear: () => boolean, peek: (id: string|null) => void }} on
 *   act: a target was pressed; clear: Escape (returns false when nothing was selected);
 *   peek: the target under the pointer or the focus changed
 * @returns {() => void} unwire
 */
export function wireInput(root, hits, on) {
  const hitOf = (ev) => (ev.target instanceof Element ? ev.target.closest('.mu-pl-hit') : null);
  const onClick = (ev) => { const hit = hitOf(ev); if (hit) on.act(hit); };
  const onKey = (ev) => {
    const hit = hitOf(ev);
    if (!hit) return;
    if (ev.key === 'Enter' || ev.key === ' ') { on.act(hit); ev.preventDefault(); return; }
    if (ev.key === 'Escape') { if (on.clear()) ev.preventDefault(); return; }
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[ev.key];
    if (!step) return;
    const all = [...hits.children].filter((n) => n.style.display !== 'none');
    all[(all.indexOf(hit) + step + all.length) % all.length]?.focus();
    ev.preventDefault();
  };
  const onPeek = (ev) => on.peek(ev.type === 'pointerover' || ev.type === 'focusin' ? hitOf(ev)?.dataset.id ?? null : null);
  const peekEvents = ['pointerover', 'pointerout', 'focusin', 'focusout'];
  root.addEventListener('click', onClick);
  root.addEventListener('keydown', onKey);
  peekEvents.forEach((evt) => root.addEventListener(evt, onPeek));
  return () => {
    root.removeEventListener('click', onClick);
    root.removeEventListener('keydown', onKey);
    peekEvents.forEach((evt) => root.removeEventListener(evt, onPeek));
  };
}
