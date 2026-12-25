// The run map as SVG (note 32 4.9, 4.10; grammar in note 43 R4b): rows top to bottom, each node the outline of its
// approach's family (js/figure/_core/instruments/route-map.js) with its still or its item pips and its sign, routes
// as Order ("comes before": a thin line, a chevron), the routes into what is reachable now lit alike. Each node is
// drawn by state not by colour alone (done: filled; open: ringed; next: a button, solid outline; ahead: a
// pencil outline). The whole route is shown before entry; sealed nodes stand beside their rows with their
// tool. Text goes in as text; nothing is drawn from markup.
import { RADIUS } from './logic.js';
import { nodeShape, routeEdge, reachOf, itemPips } from '../../figure/_core/instruments/route-map.js';
import { placePicture } from '../../figure/_core/node.js';

const NS = 'http://www.w3.org/2000/svg';
const SIGN = Object.freeze({ orient: '◎', inspect: '⌕', predict: '?', trace: '⟶', build: '≡', transfer: '⇄', repair: '↺', camp: '△', boss: '■' });

const svgEl = (doc, tag, attrs = {}, text) => {
  const n = doc.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, String(v));
  if (text !== undefined) n.textContent = text;
  return n;
};

/**
 * @param {Document} doc
 * @param {Element} host the element the SVG goes into
 * @param {object} m logic.js `mapModel`
 * @param {{ onPick: (id: string) => void, t: Function, stillOf: (id: string) => string|null }} x
 */
export function drawMap(doc, host, m, x) {
  // Drawn at its own size (one unit, one pixel): its words keep their size; the map scrolls where it is larger.
  const svg = svgEl(doc, 'svg', { viewBox: `0 0 ${m.width} ${m.height}`, width: m.width, height: m.height, class: 'run-map__svg', role: 'group', 'aria-label': x.t('map.label') });
  const lines = svgEl(doc, 'g', { class: 'run-map__edges', 'aria-hidden': 'true' });
  const reach = reachOf(m);
  for (const e of m.edges) {
    const lit = reach.edges.has(`${e.from}>${e.to}`);
    const r = routeEdge({ ...e, reach: lit }, RADIUS);
    const cls = `run-map__edge${e.taken ? ' run-map__edge--taken' : ''}${lit ? ' run-map__edge--reach' : ''}`;
    lines.append(svgEl(doc, 'path', { d: r.body, class: cls, 'data-edge': `${e.from}>${e.to}` }), svgEl(doc, 'path', { d: r.head, class: `${cls} run-map__head` }));
  }
  svg.append(lines);
  for (const n of m.nodes) svg.append(nodeEl(doc, n, x, reach.nodes.has(n.id)));
  for (const s of m.sealed) svg.append(sealedEl(doc, s, x));
  host.replaceChildren(svg);
  return svg;
}

function label(n, t) {
  const kind = t(`kind.${n.kind}`);
  const state = n.status === 'done' ? t('map.you') : n.gate && !n.gate.open && n.status !== 'done' ? t('map.gate') : '';
  return [kind, state].filter(Boolean).join(': ');
}

/** A picture's marks as SVG, painted by class (the page's CSP allows no style attribute). */
function pictureEls(doc, id, pic, slot) {
  return placePicture(id, pic, slot).map((o) => (o.kind === 'dot'
    ? svgEl(doc, 'circle', { cx: o.x, cy: o.y, r: o.r, class: `run-node__pip run-node__pip--${o.ink}` })
    : svgEl(doc, 'path', { d: o.d, class: `run-node__pip run-node__pip--${o.ink}` })));
}

function nodeEl(doc, n, x, reachable) {
  const shape = nodeShape(n.kind, RADIUS);
  const g = svgEl(doc, 'g', { class: `run-node run-node--${n.status} run-node--${n.kind}${reachable ? ' run-node--reach' : ''}`, transform: `translate(${n.x} ${n.y})`, 'data-node': n.id, 'data-status': n.status, 'data-kind': n.kind, 'data-family': shape.family });
  const still = x.stillOf(n.id);
  const disc = svgEl(doc, 'path', { d: shape.outline, class: 'run-node__disc', 'data-boundary': '' });
  g.append(disc);
  for (const t of shape.trims) g.append(svgEl(doc, 'path', { d: t.d, class: `run-node__trim run-node__trim--${t.part}`, 'aria-hidden': 'true' }));
  if (still) {
    const clip = `clip-${n.id}`;
    const cp = svgEl(doc, 'clipPath', { id: clip });
    cp.append(svgEl(doc, 'path', { d: nodeShape(n.kind, RADIUS - 4).outline }));
    g.append(cp, svgEl(doc, 'image', { href: still, x: -RADIUS + 4, y: -RADIUS + 4, width: (RADIUS - 4) * 2, height: (RADIUS - 4) * 2, 'clip-path': `url(#${clip})`, class: 'run-node__still', preserveAspectRatio: 'xMidYMid slice' }));
  } else {
    // Without a still, the node's instrument: one pip per item it asks, under its sign (a count, not a difficulty).
    const pips = itemPips(n.items, { done: n.status === 'done' });
    if (pips) g.append(...pictureEls(doc, `pips-${n.id}`, pips, { x: -RADIUS * 0.55, y: 10, w: RADIUS * 1.1, h: RADIUS * 0.45 }));
  }
  // The approach's sign sits in a badge on the disc's rim, never printed over the picture.
  if (still) {
    g.append(svgEl(doc, 'circle', { class: 'run-node__badge', cx: -RADIUS + 6, cy: -RADIUS + 6, r: 11 }));
    g.append(svgEl(doc, 'text', { class: 'run-node__sign run-node__sign--badge', x: -RADIUS + 6, y: -RADIUS + 11, 'text-anchor': 'middle', 'aria-hidden': 'true' }, SIGN[n.kind] ?? '·'));
  } else g.append(svgEl(doc, 'text', { class: 'run-node__sign', y: n.items ? 0 : 7, 'text-anchor': 'middle', 'aria-hidden': 'true' }, SIGN[n.kind] ?? '·'));
  g.append(svgEl(doc, 'text', { class: 'run-node__label', y: RADIUS + 18, 'text-anchor': 'middle' }, x.t(`kind.${n.kind}`)));
  // The second line says what the node asks, or, behind a gate, what opens it: in words, not a sign.
  const locked = n.gate && !n.gate.open && n.status !== 'done';
  const second = locked ? x.t('map.locked', { k: (n.gate.stage ?? 0) + 1 }) : n.items && n.effort?.n ? x.t(`effort.short.${n.effort.kind}`, { n: n.effort.n, min: Math.max(1, Math.round(n.estMs / 60000)) }) : '';
  if (second) g.append(svgEl(doc, 'text', { class: `run-node__more${locked ? ' run-node__more--locked' : ''}`, y: RADIUS + 34, 'text-anchor': 'middle' }, second));
  const name = [label(n, x.t), second].filter(Boolean).join('. ');
  if (n.status === 'next' || n.status === 'open') {
    g.setAttribute('role', 'button');
    g.setAttribute('tabindex', '0');
    g.setAttribute('aria-label', name);
    const go = () => x.onPick(n.id);
    g.addEventListener('click', go);
    g.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } });
  } else {
    g.setAttribute('role', 'img');
    g.setAttribute('aria-label', name);
  }
  return g;
}

function sealedEl(doc, s, x) {
  const g = svgEl(doc, 'g', { class: `run-node run-node--sealed${s.open ? ' run-node--unsealed' : ''}`, transform: `translate(${s.x} ${s.y})`, 'data-sealed': s.id, 'data-open': String(s.open) });
  g.append(svgEl(doc, 'rect', { class: 'run-node__disc', x: -18, y: -18, width: 36, height: 36, rx: 6, 'data-boundary': '' }));
  g.append(svgEl(doc, 'text', { class: 'run-node__sign', y: 7, 'text-anchor': 'middle', 'aria-hidden': 'true' }, SIGN[s.kind] ?? '·'));
  const name = x.t(s.open ? 'map.open.sealed' : 'map.sealed', { tool: x.t(`tool.${s.tool}`) });
  // A sealed square says in words what it is and what opens it.
  g.append(svgEl(doc, 'text', { class: 'run-node__label', y: 36, 'text-anchor': 'middle' }, x.t(`kind.${s.kind}`)));
  g.append(svgEl(doc, 'text', { class: 'run-node__more', y: 52, 'text-anchor': 'middle' }, x.t(s.open ? 'map.sealed.open.short' : 'map.sealed.short', { tool: x.t(`tool.${s.tool}`) })));
  g.setAttribute('aria-label', `${x.t(`kind.${s.kind}`)}: ${name}`);
  if (s.open && s.status !== 'done') {
    g.setAttribute('role', 'button');
    g.setAttribute('tabindex', '0');
    const go = () => x.onPick(s.id);
    g.addEventListener('click', go);
    g.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } });
  } else g.setAttribute('role', 'img');
  return g;
}
