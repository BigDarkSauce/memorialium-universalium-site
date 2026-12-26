/**
 * How the room's question tabs fit the top bar (docs/rebuild/lesson3/00-DESIGN.md). Pure: it gets measured widths, never
 * touches the page. Three modes, widest first:
 *   'full'    every tab shows its number and title;
 *   'current' the current tab shows its title, the others only their numbers (the title is their tooltip);
 *   'numbers' every tab is a number (a phone; the card's kicker names the current question).
 * If even numbers do not fit, the bar scrolls and fades at the edge that hides tabs (overflowOf).
 *
 *   qbarMode({ full, compact, current, available, gap }) -> 'full' | 'current' | 'numbers'
 *   overflowOf({ scrollLeft, scrollWidth, clientWidth }) -> '' | 'start' | 'end' | 'both'
 */
const sum = (a) => a.reduce((s, x) => s + x, 0);

export function qbarMode({ full, compact, current = 0, available, gap = 0 }) {
  const n = full.length; if (!n) return 'full';
  const gaps = gap * (n - 1);
  if (sum(full) + gaps <= available) return 'full';
  const mixed = compact.map((w, i) => (i === current ? full[i] : w));
  if (sum(mixed) + gaps <= available) return 'current';
  return 'numbers';
}

/** Which edges of a scrolling bar hide tabs (a pixel of slack for rounding). */
export function overflowOf({ scrollLeft, scrollWidth, clientWidth }) {
  const before = scrollLeft > 1; const after = scrollLeft + clientWidth < scrollWidth - 1;
  return before && after ? 'both' : before ? 'start' : after ? 'end' : '';
}
