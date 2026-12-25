/**
 * DOM construction for the app shell. Everything on screen is built from element nodes and text
 * nodes: no string is ever parsed as markup, so text from a document, a model or an imported file
 * cannot become code (SPEC law 1).
 */

const SVG_NS = 'http://www.w3.org/2000/svg';
const ICON_SHEET = './assets/icons.svg';

function applyAttrs(node, attrs) {
  for (const [key, value] of Object.entries(attrs ?? {})) {
    if (value === undefined || value === null || value === false) continue;
    if (key === 'class') node.setAttribute('class', Array.isArray(value) ? value.filter(Boolean).join(' ') : String(value));
    else if (key === 'dataset') for (const [k, v] of Object.entries(value)) { if (v !== undefined && v !== null && v !== false) node.dataset[k] = String(v); }
    else if (key === 'style') for (const [k, v] of Object.entries(value)) { if (v !== undefined && v !== null) node.style.setProperty(k, String(v)); }
    else if (key === 'on') for (const [evt, fn] of Object.entries(value)) node.addEventListener(evt, fn);
    else if (key === 'value' && 'value' in node) node.value = String(value);
    else if (key === 'checked' || key === 'disabled' || key === 'hidden' || key === 'selected' || key === 'open') { if (value) node.setAttribute(key, ''); }
    else node.setAttribute(key, value === true ? '' : String(value));
  }
}

function append(node, children) {
  for (const child of children.flat(Infinity)) {
    if (child === undefined || child === null || child === false || child === '') continue;
    node.append(typeof child === 'string' || typeof child === 'number' ? document.createTextNode(String(child)) : child);
  }
  return node;
}

/**
 * Create an HTML element.
 * @param {string} tag tag name, optionally with classes: "p.mu-caption"
 * @param {Record<string, unknown>|null} [attrs] attributes; `class`, `dataset`, `style` (custom
 *   properties and plain properties), `on` ({ event: handler }) are treated specially
 * @param {...(Node|string|number|null|undefined|false|Array)} children text is added as text nodes
 * @returns {HTMLElement}
 */
export function h(tag, attrs, ...children) {
  const [name, ...classes] = tag.split('.');
  const node = document.createElement(name || 'div');
  if (classes.length) node.className = classes.join(' ');
  applyAttrs(node, attrs);
  return append(node, children);
}

/**
 * Create an SVG element.
 * @param {string} tag
 * @param {Record<string, unknown>|null} [attrs]
 * @param {...(Node|string|number|null|undefined|false|Array)} children
 * @returns {SVGElement}
 */
export function s(tag, attrs, ...children) {
  const node = document.createElementNS(SVG_NS, tag);
  applyAttrs(node, attrs);
  return append(node, children);
}

/**
 * An icon from the sheet.
 * @param {string} name symbol id in assets/icons.svg
 * @returns {SVGElement}
 */
export function icon(name) {
  return s('svg', { class: 'mu-icon', 'aria-hidden': 'true' }, s('use', { href: `${ICON_SHEET}#${name}` }));
}

/**
 * A button.
 * @param {string} label visible text (or the accessible name when `iconOnly`)
 * @param {{ kind?: 'ink'|'quiet'|'icon'|'', icon?: string, iconOnly?: boolean, onClick?: (e: Event) => void, attrs?: Record<string, unknown> }} [o]
 * @returns {HTMLButtonElement}
 */
export function button(label, o = {}) {
  const cls = ['mu-btn', o.kind ? `mu-btn--${o.kind}` : '', o.iconOnly ? 'mu-btn--icon' : ''];
  return h('button', { type: 'button', class: cls, 'aria-label': o.iconOnly ? label : undefined, title: o.iconOnly ? label : undefined, on: o.onClick ? { click: o.onClick } : undefined, ...(o.attrs ?? {}) },
    o.icon ? icon(o.icon) : null, o.iconOnly ? null : label);
}

/**
 * A link styled as a button.
 * @param {string} label
 * @param {string} href
 * @param {{ kind?: string, icon?: string, attrs?: Record<string, unknown> }} [o]
 * @returns {HTMLAnchorElement}
 */
export function linkButton(label, href, o = {}) {
  return h('a', { href, class: ['mu-btn', o.kind ? `mu-btn--${o.kind}` : ''], ...(o.attrs ?? {}) }, o.icon ? icon(o.icon) : null, label);
}

/** Remove every child of a node. @param {Node} node @returns {Node} the node */
export function clear(node) {
  while (node.firstChild) node.removeChild(node.firstChild);
  return node;
}

/** Replace the children of a node. @param {Node} node @param {...unknown} children @returns {Node} */
export function fill(node, ...children) {
  return append(clear(node), children);
}

/**
 * A notice block.
 * @param {'fault'|'note'} kind
 * @param {string} head
 * @param {...(string|Node|null|undefined|false)} body further paragraphs
 * @returns {HTMLElement}
 */
export function notice(kind, head, ...body) {
  return h('div.mu-notice', { dataset: { kind }, role: kind === 'fault' ? 'alert' : 'status' }, h('p', null, head),
    body.filter(Boolean).map((b) => (typeof b === 'string' ? h('p', null, b) : b)));
}

let toastTimer = 0;

/**
 * Show a short message at the foot of the window. A second call replaces the first.
 * @param {string} message
 * @param {{ action?: { label: string, run: () => void }, ms?: number, dismiss?: string }} [o] `ms: 0` keeps it until dismissed; `dismiss` names its close button in the page's language
 * @returns {() => void} dismiss
 */
export function toast(message, o = {}) {
  document.getElementById('mu-toast')?.remove();
  clearTimeout(toastTimer);
  const dismiss = () => { clearTimeout(toastTimer); node.remove(); };
  const node = h('p.mu-toast', { id: 'mu-toast', role: 'status' }, message, ' ',
    o.action ? h('button.mu-btn--quiet', { type: 'button', dataset: { act: 'toast-action' }, on: { click: () => { dismiss(); o.action.run(); } } }, o.action.label) : null, ' ',
    h('button.mu-btn--quiet', { type: 'button', on: { click: dismiss } }, o.dismiss ?? 'Dismiss'));
  document.body.append(node);
  const ms = o.ms ?? 7000;
  if (ms > 0) toastTimer = setTimeout(dismiss, ms);
  return dismiss;
}

/**
 * Hand a file to the reader. Nothing leaves the machine: the text becomes a local blob.
 * @param {string} name file name
 * @param {string} text file contents
 * @param {string} [type]
 */
export function download(name, text, type = 'application/json') {
  const url = URL.createObjectURL(new Blob([text], { type }));
  const a = h('a', { href: url, download: name, hidden: true });
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/** The plain message of anything thrown. @param {unknown} err @returns {string} */
export function messageOf(err) {
  return err instanceof Error ? err.message : String(err);
}
