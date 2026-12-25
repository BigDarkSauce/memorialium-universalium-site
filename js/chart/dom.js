/** Small DOM helpers for the capstone page: elements are built with textContent and attributes, never HTML strings. */
export function el(doc, tag, attrs = {}, kids = []) {
  const node = doc.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v === null || v === undefined || v === false) continue;
    if (k === 'text') node.textContent = String(v);
    else node.setAttribute(k, v === true ? '' : String(v));
  }
  for (const kid of [].concat(kids)) if (kid !== null && kid !== undefined) node.append(kid);
  return node;
}

/**
 * Keep a scroller honest (the shell's rules C2 and C13): data-more says where there is more, it takes the
 * keyboard only while it scrolls, and the "more below" control after it shows only while there is more.
 * Marked again when the scroller or what it holds changes size (fonts arriving late change no DOM), or
 * when its content changes. Returns the marking function.
 */
export function wireScroller(doc, body, down) {
  const win = doc.defaultView;
  const mark = () => {
    const more = body.scrollTop + body.clientHeight < body.scrollHeight - 2; const above = body.scrollTop > 2;
    body.dataset.more = more && above ? 'both' : more ? 'end' : above ? 'start' : 'none';
    down.hidden = !more;
    if (body.dataset.more === 'none') body.removeAttribute('tabindex'); else body.tabIndex = 0;
  };
  const later = () => win.requestAnimationFrame(mark);
  const sizes = new win.ResizeObserver(later);
  const watch = () => { sizes.disconnect(); sizes.observe(body); for (const kid of body.children) sizes.observe(kid); };
  body.addEventListener('scroll', mark, { passive: true });
  down.addEventListener('click', () => { body.scrollBy({ top: Math.max(80, body.clientHeight - 40) }); mark(); });
  new win.MutationObserver(() => { watch(); later(); }).observe(body, { childList: true, subtree: true, attributes: true, attributeFilter: ['style', 'hidden'] });
  watch(); later();
  return mark;
}

/**
 * A panel of the rail: a heading, a scrolling box and its "more below" control. Content goes into an inner
 * block (returned as `body`), whose size the scroller watches. Returns { body, mark }.
 */
export function panel(doc, host, title, name, below) {
  const body = el(doc, 'div', { class: 'cap-in' });
  const box = el(doc, 'div', { class: 'cap-scroll', 'data-scroller': true, 'data-more': 'none', 'aria-label': title }, [body]);
  const down = el(doc, 'button', { class: 'cap-down', type: 'button', 'data-down': true, hidden: true, text: below });
  host.append(el(doc, 'section', { class: 'cap-panel', 'data-panel': name, 'aria-label': title }, [el(doc, 'h2', { text: title }), box, down]));
  return { body, mark: wireScroller(doc, box, down) };
}

export const reducedMotion = (win) => Boolean(win.matchMedia?.('(prefers-reduced-motion: reduce)').matches);
