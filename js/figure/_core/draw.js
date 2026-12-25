/**
 * Figure core, the DOM half: draw primitives into an SVG, reusing one node per id.
 * No inline style attributes (the page's CSP forbids them): paint goes through element.style, and colours
 * are design tokens.
 */
import { TONES } from './model.js';

const SVG_NS = 'http://www.w3.org/2000/svg';
const TAGS = Object.freeze(['rect', 'line', 'circle', 'text', 'polyline']);
const tone = (name) => (TONES.includes(name) ? `var(--mu-${name})` : 'none');

function paint(node, p) {
  const style = node.style;
  style.setProperty('fill', p.tag === 'polyline' || p.tag === 'line' ? 'none' : tone(p.fill));
  style.setProperty('stroke', p.stroke ? tone(p.stroke) : 'none');
  if (p.stroke) style.setProperty('stroke-width', `${p.width ?? 1}px`);
  if (p.dash) style.setProperty('stroke-dasharray', p.dash); else style.removeProperty('stroke-dasharray');
  if (p.tag === 'polyline') { style.setProperty('stroke-linejoin', 'round'); style.setProperty('stroke-linecap', 'round'); }
  if (p.tag === 'text') {
    style.setProperty('font-family', 'var(--mu-ui-font, system-ui, sans-serif)');
    style.setProperty('font-size', `${p.size ?? 12}px`);
    style.setProperty('font-weight', String(p.weight ?? 400));
    style.setProperty('font-variant-numeric', 'tabular-nums');
  }
}

function apply(node, p) {
  for (const [name, value] of Object.entries(p.attrs)) node.setAttribute(name, String(value));
  if (p.tag === 'polyline') node.setAttribute('points', p.points.map(([x, y]) => `${x},${y}`).join(' '));
  if (p.tag === 'text') {
    node.setAttribute('text-anchor', p.anchor ?? 'start');
    if (node.textContent !== p.text) node.textContent = p.text;
  }
  paint(node, p);
}

/**
 * @param {HTMLElement} host
 * @param {{ w: number, h: number }} model the viewBox
 * @param {string} label the figure's accessible name
 * @returns {{ svg: SVGSVGElement, draw(primitives: object[]): void, nodeOf(id: string): Element|undefined, dispose(): void }}
 */
export function createSurface(host, model, label) {
  const doc = host.ownerDocument;
  const svg = doc.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('viewBox', `0 0 ${model.w} ${model.h}`);
  svg.setAttribute('role', 'img');
  svg.setAttribute('aria-label', label);
  svg.setAttribute('preserveAspectRatio', 'xMidYMid meet');
  svg.style.setProperty('display', 'block');
  svg.style.setProperty('width', '100%');
  svg.style.setProperty('height', '100%');
  host.append(svg);
  const nodes = new Map();

  function draw(primitives) {
    const seen = new Set();
    let before = null;
    // Walk backwards so each node can be placed before the one after it: paint order is list order.
    for (let i = primitives.length - 1; i >= 0; i -= 1) {
      const p = primitives[i];
      if (!TAGS.includes(p.tag)) throw new RangeError(`figure: unknown primitive "${p.tag}"`);
      let node = nodes.get(p.id);
      if (!node || node.localName !== p.tag) {
        node?.remove();
        node = doc.createElementNS(SVG_NS, p.tag);
        node.dataset.figureId = p.id;
        nodes.set(p.id, node);
      }
      apply(node, p);
      if (node.nextSibling !== before || node.parentNode !== svg) svg.insertBefore(node, before);
      before = node;
      seen.add(p.id);
    }
    for (const [id, node] of nodes) if (!seen.has(id)) { node.remove(); nodes.delete(id); }
  }

  return { svg, draw, nodeOf: (id) => nodes.get(id), dispose() { svg.remove(); nodes.clear(); } };
}
