// The reasoning graph's links in the shared connector grammar (js/figure/_core/connect.js, js/core/know/relations.js):
// a causal link is a taper, a step of a mechanism a filled head with its step mark, a support a strut, a
// contradiction bars at both ends, an order a chevron. The graph's layout is unchanged (graph-layout.js); this file
// only turns two node centres into a route and the route into figure objects. Pure.
import { connector } from '../figure/_core/connect.js';
import { linkWord, stopgapWord, shortWord, MIN_TEXT } from '../figure/_core/dom/relation-figure.js';
import { styleOf, phraseOf } from '../core/know/relations.js';

const r1 = (v) => Math.round(v * 10) / 10;


/**
 * From the right side of node a to the left side of node b; when they are not level, one vertical run in the gap
 * between the columns (a right-angle bend only where the rows differ: the bend says "the next column", nothing else).
 * @returns {[number, number][]}
 */
export function edgePoints(a, b, ra, rb = ra, { ha = ra, hb = rb, gap = 12 } = {}) {
  // One column: straight down (or up) from one outline to the other.
  if (a.x === b.x) {
    const down = b.y > a.y ? 1 : -1;
    return [[a.x, r1(a.y + down * ha)], [b.x, r1(b.y - down * hb)]];
  }
  const x1 = r1(a.x + ra); const x2 = r1(b.x - rb);
  // Backward (the layout put the target to the left): out to the right, under both nodes, in from the left.
  if (x2 <= x1) {
    const low = r1(Math.max(a.y + ha, b.y + hb) + gap);
    return [[x1, a.y], [x1 + gap, a.y], [x1 + gap, low], [x2 - gap, low], [x2 - gap, b.y], [x2, b.y]];
  }
  if (a.y === b.y) return [[x1, a.y], [x2, b.y]];
  const mid = r1((x1 + x2) / 2);
  return [[x1, a.y], [mid, a.y], [mid, b.y], [x2, b.y]];
}

/**
 * The route a link of this type takes. A taper (the influence family) widens toward its target, so tapers that
 * leave one node down a shared vertical run pile into one black wedge: a forward taper runs straight instead.
 * Every other family keeps the right-angle route, where a shared run reads as one bus of equal lines.
 */
/** The point halfway along a route, where a link's knob sits. @param {[number, number][]} points */
export function midOf(points) {
  const seg = points.slice(1).map((p, i) => Math.hypot(p[0] - points[i][0], p[1] - points[i][1]));
  let left = seg.reduce((a, b) => a + b, 0) / 2;
  for (let i = 0; i < seg.length; i += 1) {
    if (left <= seg[i] || i === seg.length - 1) {
      const k = seg[i] ? Math.min(1, left / seg[i]) : 0;
      return { x: r1(points[i][0] + (points[i + 1][0] - points[i][0]) * k), y: r1(points[i][1] + (points[i + 1][1] - points[i][1]) * k) };
    }
    left -= seg[i];
  }
  return { x: points[0][0], y: points[0][1] };
}

export function routeOf(type, a, b, ra, rb = ra, opts = {}) {
  const forward = a.x !== b.x && b.x - rb > a.x + ra;
  if (forward && styleOf(type).body === 'taper') return [[r1(a.x + ra), a.y], [r1(b.x - rb), b.y]];
  return edgePoints(a, b, ra, rb, opts);
}

/**
 * @param {{ id: string, type: string, points: [number, number][], size?: number, quiet?: boolean, bare?: boolean }} o
 * quiet: the strip under the stage, where a mid-edge symbol would crowd the small shapes.
 * bare: the line and its heads only; the full view draws the link's sign on a knob and its phrase on hover.
 */
export function edgeFigure({ id, type, points, size = 13, quiet = false, bare = false, lang = 'en' }) {
  if (bare) {
    const objects = connector({ id, type, points, size, quietMid: true, label: shortWord(type) ?? stopgapWord(type, lang) ?? type });
    return objects.filter((o) => !/\.(pulse|token|stamp|bead\d|word(\.\d+)?|word\.bg|mid|mid\.bg)$/.test(o.id));
  }
  // An association is said by its linking word; in the strip the word shrinks to a sign so the small shapes stay clear.
  const word = linkWord(type, lang);
  const label = quiet ? shortWord(type) : word ?? stopgapWord(type, lang);
  // The full view writes what each link does after its symbol ("= is derived from", "comes before"): a symbol alone
  // does not tell two links of one kind from their neighbours (owner, 2026-11-17). The strip keeps its signs.
  const phrase = !quiet && !word ? phraseOf(type, lang) : undefined;
  // A word on the line keeps the 12 px floor even in the strip (the connector draws its label at `size`).
  const objects = connector({ id, type, points, size: label || phrase ? Math.max(size, MIN_TEXT) : size, quietMid: quiet, label: phrase ? undefined : label, phrase, phraseWrap: 14 });
  // The pulse, token and stamps move only when a model runs; the graph pane runs no model, so they are left out.
  return objects.filter((o) => !/\.(pulse|token|stamp|bead\d)$/.test(o.id));
}
