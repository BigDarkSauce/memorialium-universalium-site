// A small element builder for the exam page: attributes set one by one (no markup strings), text through
// text nodes, so nothing a lesson or a stored record says is ever read as markup.

/**
 * @param {Document} doc @param {string} tag
 * @param {Record<string, string|number|boolean|Function>} [attrs] `on<event>` attaches a listener; `class`, `data-*` and the rest are attributes
 * @param {(Node|string|null|false)[]} [kids]
 */
export function el(doc, tag, attrs = {}, kids = []) {
  const n = doc.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v === false || v === null || v === undefined) continue;
    if (k.startsWith('on') && typeof v === 'function') n.addEventListener(k.slice(2), v);
    else if (k === 'text') n.textContent = String(v);
    else n.setAttribute(k, v === true ? '' : String(v));
  }
  for (const kid of kids) if (kid !== null && kid !== false && kid !== undefined) n.append(typeof kid === 'string' ? doc.createTextNode(kid) : kid);
  return n;
}

/** A labelled group of radio buttons; `on(value)` on change. An option's `mark` (a node) stands before its words. */
export function radios(doc, name, legend, options, chosen, on) {
  return el(doc, 'fieldset', { class: 'exam__group' }, [
    el(doc, 'legend', { class: 'exam__legend', text: legend }),
    ...options.map((o) => el(doc, 'label', { class: 'exam__option' }, [
      el(doc, 'input', { type: 'radio', name, value: o.id, checked: chosen === o.id, onchange: () => on(o.id) }),
      o.mark ?? null,
      el(doc, 'span', { text: o.label }),
    ])),
  ]);
}
