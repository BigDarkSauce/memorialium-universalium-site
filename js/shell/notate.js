/**
 * Draws notation in page text the way a reader expects it: "σ_D²" and "S_{pool}" with their subscripts
 * lowered, "x^2" raised, and a chemical formula's counts below the line (CO2, H2O, Mn4CaO5), in any
 * language. Only how the text is drawn changes: the words themselves, and the text a screen reader hears,
 * stay the same characters (js/core/fig/notation.js decides what is notation). Built from DOM nodes, never
 * from markup strings.
 *
 *   notateTree(root) -> number of text nodes rewritten
 *   watchNotation(root, view, signal) -> keeps every text later drawn under root notated
 */
import { notationSegments } from '../core/fig/notation.js';

const SKIP = new Set(['SUB', 'SUP', 'SCRIPT', 'STYLE', 'TEXTAREA', 'INPUT', 'OPTION', 'svg', 'SVG']);

/** True where a text node must stay as it is: inside a skipped element or a part marked as verbatim. */
function skipped(node, root) {
  // Inside an SVG (also when the rewrite starts below its <svg>): an HTML <sub> there is not drawn.
  if (node.parentNode?.ownerSVGElement || root.ownerSVGElement || root.nodeName === 'svg') return true;
  for (let el = node.parentNode; el && el !== root.parentNode; el = el.parentNode) {
    if (el.nodeType !== 1) continue;
    if (SKIP.has(el.nodeName) || el.closest?.('[data-no-notation]')) return true;
    if (el === root) break;
  }
  return false;
}

/**
 * @param {Element} root the part of the page to rewrite (a card, a panel, a page's main region)
 * @returns {number}
 */
export function notateTree(root) {
  if (!root?.ownerDocument) return 0;
  const doc = root.ownerDocument;
  const walker = doc.createTreeWalker(root, 4 /* NodeFilter.SHOW_TEXT */);
  const todo = [];
  for (let n = walker.nextNode(); n; n = walker.nextNode()) {
    const text = n.nodeValue;
    if (!text || !/[_^]|\d/.test(text) || skipped(n, root)) continue;
    const segs = notationSegments(text);
    if (segs.length === 1 && !segs[0].shift) continue;
    todo.push([n, segs]);
  }
  for (const [n, segs] of todo) {
    const frag = doc.createDocumentFragment();
    for (const s of segs) {
      if (!s.shift) { frag.append(doc.createTextNode(s.t)); continue; }
      const el = doc.createElement(s.shift === 'sub' ? 'sub' : 'sup');
      el.textContent = s.t;
      frag.append(el);
    }
    n.parentNode.replaceChild(frag, n);
  }
  return todo.length;
}

/**
 * One hook per page: whatever a surface draws later (cards, options, readouts, results) is notated as it
 * arrives. A rewrite adds only plain text and sub/sup elements, which need no further rewrite, so it settles.
 * @param {Element} root @param {Window} view @param {AbortSignal} [signal]
 */
export function watchNotation(root, view, signal) {
  notateTree(root);
  if (typeof view?.MutationObserver !== 'function') return;
  const mo = new view.MutationObserver((records) => {
    const seen = new Set();
    for (const r of records) {
      for (const n of r.addedNodes) {
        const host = n.nodeType === 1 ? n : n.parentNode;
        if (host && !seen.has(host) && host.isConnected) { seen.add(host); notateTree(host); }
      }
      if (r.type === 'characterData' && r.target.parentNode && !seen.has(r.target.parentNode)) { seen.add(r.target.parentNode); notateTree(r.target.parentNode); }
    }
  });
  mo.observe(root, { childList: true, subtree: true, characterData: true });
  signal?.addEventListener('abort', () => mo.disconnect(), { once: true });
}
