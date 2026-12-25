/**
 * The atlas speaks the project's node and connector grammar (docs/research/38, 39, 41; rollout note 43 R2).
 * Pure: the family of a node by its purpose, its outline in the card's box, the look of an edge from the one
 * relation table, the focus-and-context sets around a selected node, and a taper's outline. No DOM.
 */
import { outlineOf, NODE_FAMILIES } from '../figure/_core/node.js';
import { styleOf } from '../core/know/relations.js';

/**
 * A node's family is its purpose in the argument, not its zoom: what a learner should expect of it.
 * Course claims and misconceptions are claims; a chapter's unit is a designed block of the course; a question
 * and a prediction ask; a derivation and a formula derive; a run, a vary, a repeat and a transform are processes;
 * a reveal is an event; a rebuild is a step the learner takes; a recap and a name define; a break, a contrast and a
 * transfer reason from what was shown; whole, part, pose, zoom and the part zoom's pieces are things or states.
 */
const FAMILY_OF = Object.freeze({
  claim: 'claim', misconception: 'claim',
  unit: 'design', question: 'decision', predict: 'decision',
  derive: 'derivation', formula: 'derivation',
  run: 'process', vary: 'process', repeat: 'process', transform: 'process',
  reveal: 'event', rebuild: 'step', recap: 'concept', name: 'concept',
  break: 'inference', contrast: 'inference', transfer: 'inference',
  whole: 'entity', part: 'entity', zoom: 'entity', pose: 'state',
  compartment: 'entity', entity: 'entity', layer: 'entity', barrier: 'state',
});
/** @param {string} kind @returns {string} a family of NODE_FAMILIES */
export const nodeFamily = (kind) => (Object.hasOwn(FAMILY_OF, kind) ? FAMILY_OF[kind] : 'entity');

const cut = (w, h) => Math.min(14, w * 0.12, h * 0.4);
const r2p = (v) => Math.round(v * 100) / 100;
/**
 * A decision's diamond cannot hold an atlas card (a picture beside a title): inside a diamond a card keeps a quarter
 * of its area. On the atlas a decision is a card with its four corners cut deep at 45° — still pointed towards every
 * side, unlike any other family's outline (requested from R3 as a card variant, note 43 R2).
 */
function decisionCard(w, h) {
  const c = Math.min(h * 0.3, 18);
  return `M ${[[c, 0], [w - c, 0], [w, c], [w, h - c], [w - c, h], [c, h], [0, h - c], [0, c]].map(([x, y]) => `${r2p(x)} ${r2p(y)}`).join(' L ')} Z`;
}

/** The outline path of a family in a card of w by h, with its origin at the card's corner. */
export function outlinePath(family, w, h) {
  const f = Object.hasOwn(NODE_FAMILIES, family) ? family : 'entity';
  if (NODE_FAMILIES[f].outline === 'diamond') return decisionCard(w, h);
  return outlineOf(f, { x: 0, y: 0, w, h });
}

/**
 * How far a card's content (picture and title) keeps in from each side so that it stands inside the outline:
 * slanted and pointed ends give up their depth, a pill its rounding, a cut corner its cut.
 * @returns {{ l: number, r: number, t: number, b: number }}
 */
export function contentInset(family, w, h) {
  const shape = NODE_FAMILIES[Object.hasOwn(NODE_FAMILIES, family) ? family : 'entity'].outline;
  const n = cut(w, h);
  if (shape === 'chevron' || shape === 'ribbon' || shape === 'hex') return { l: n, r: n, t: 0, b: 0 };
  if (shape === 'pill') return { l: h * 0.3, r: h * 0.3, t: 0, b: 0 };
  if (shape === 'doc') return { l: 0, r: Math.min(12, h * 0.3) / 2, t: 0, b: 0 };
  // A cut corner only reaches the content's corner (8 in, 4 down) when the cut is deeper than 12: keep in by half the rest.
  if (shape === 'diamond') { const k = Math.max(0, Math.min(h * 0.3, 18) - 12) / 2 + 1; return { l: k, r: k, t: k, b: k }; }
  return { l: 0, r: 0, t: 0, b: 0 };
}

/**
 * How an atlas edge is drawn. The atlas stores no sign: an influence edge shows polarity unknown (circle head,
 * "?" mid), never a guessed + or −.
 * @param {{ type: string, sign?: 1|-1 }} e
 */
export function edgeLook(e) {
  const s = styleOf(e.type, { sign: e.sign });
  return { family: s.family, body: s.body, head: s.head, tail: s.tail, mid: s.mid, symmetric: s.symmetric };
}

/**
 * Focus and context. With a node selected, its relations and their ends stand out; every other relation is
 * quiet and counted. A relation that contradicts or undermines the selected node is one of its own relations and
 * so is never quieted.
 * @param {{ id: string, from: string, to: string }[]} edges @param {string|null} selected
 */
export function contextOf(edges, selected) {
  if (!selected) return { edges: new Set(edges.map((e) => e.id)), nodes: null, quiet: 0 };
  const own = edges.filter((e) => e.from === selected || e.to === selected);
  return {
    edges: new Set(own.map((e) => e.id)),
    nodes: new Set([selected, ...own.flatMap((e) => [e.from, e.to])]),
    quiet: edges.length - own.length,
  };
}

const r2 = (v) => Math.round(v * 100) / 100;
/**
 * A taper along a polyline: `w0` wide at the cause, `w1` at the effect (Holten and van Wijk 2009: a taper reads
 * direction better than an arrowhead). Returns a closed SVG path.
 * @param {Array<[number, number]>} pts @param {number} w0 @param {number} w1
 */
export function taperPath(pts, w0, w1) {
  const n = pts.length;
  const left = []; const right = [];
  for (let i = 0; i < n; i += 1) {
    const a = pts[Math.max(0, i - 1)]; const b = pts[Math.min(n - 1, i + 1)];
    const dx = b[0] - a[0]; const dy = b[1] - a[1]; const len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len; const ny = dx / len;
    const half = (w0 + (w1 - w0) * (i / (n - 1))) / 2;
    left.push([pts[i][0] + nx * half, pts[i][1] + ny * half]);
    right.push([pts[i][0] - nx * half, pts[i][1] - ny * half]);
  }
  const ring = [...left, ...right.reverse()];
  return `M ${ring.map(([x, y]) => `${r2(x)} ${r2(y)}`).join(' L ')} Z`;
}

/**
 * The families whose mid symbol varies within a scene. A symbol drawn the same on every edge of its family says
 * nothing the legend does not: it is dropped (docs/research/42 §2).
 * @param {{ family: string, mid: string }[]} looks @returns {Set<string>}
 */
export function varyingMids(looks) {
  const seen = new Map();
  for (const l of looks) { if (!seen.has(l.family)) seen.set(l.family, new Set()); seen.get(l.family).add(l.mid ?? ''); }
  return new Set([...seen].filter(([, mids]) => mids.size > 1).map(([f]) => f));
}
