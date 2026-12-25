// Declared scrollers say which end hides more content (data-more), so the style sheet can fade it.

/** @param {HTMLElement} box a vertical [data-scroller] */
export function markMoreY(box) {
  const max = box.scrollHeight - box.clientHeight;
  const atStart = box.scrollTop <= 1;
  const atEnd = box.scrollTop >= max - 1;
  box.dataset.more = max <= 1 ? 'none' : atStart ? 'end' : atEnd ? 'start' : 'both';
}
