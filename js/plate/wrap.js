// A long chain set in two rows. js/core/layout puts every rank of a layered graph on one line, so
// a chain of nine ranks gets boxes 59 units wide and uses a third of the figure's height: the
// type that fits such boxes is the smallest a plate may set, with two thirds of the plate bare.
// Here such a chain is cut between two ranks; each half is laid out by the same layered layout in
// its own band of the figure, and the lower band is mirrored, so the chain runs left to right,
// turns at the right edge and runs back right to left (the way a long timeline is folded). The
// boxes come out about twice as wide, which is what lets a plate set its names larger.
// Pure; runs under node --test. Nothing here changes js/core/layout: it is called twice.

import { layered } from '../core/layout/index.js';
import { routeBetween, midpoint } from '../core/layout/route.js';

/** A left-to-right layout is folded from this many ranks on. */
export const WRAP_FROM = 7;
const MIN_BAND = 170; // the least height a row is given
const FOOT_ROOM = 26; // kept clear under the lower row for the names of its lines
const TWIN_BOW = 26; // how far two opposite edges between the same pair of rows bow apart

const count = (map, key) => map.set(key, (map.get(key) ?? 0) + 1);

const TWIN_GAP = 20; // how far a line is moved off another that the layout drew in the very same place

/**
 * Two relations between the same pair of nodes can come out of the layout as one and the same
 * line (the two columns of an analogy are routed without regard to twins), and then only one of
 * them is seen. Every later line on a route already taken is bowed further out, the way the
 * route already bows.
 * @param {{ edges?: { id: string }[] }} inst
 * @param {import('../core/layout/layered.js').GraphLayout} lay
 * @returns {import('../core/layout/layered.js').GraphLayout} the same layout when no two routes coincide
 */
export function spreadTwins(inst, lay) {
  const taken = new Map();
  const moved = {};
  for (const e of inst.edges ?? []) {
    const route = lay.edges[e.id];
    if (!route || route.kind === 'self') continue;
    const key = route.points.map((p) => `${p[0]},${p[1]}`).join(' ');
    const nth = taken.get(key) ?? 0;
    taken.set(key, nth + 1);
    if (nth === 0) continue;
    const [a, b] = [route.points[0], route.points[route.points.length - 1]];
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    const normal = [-(b[1] - a[1]) / len, (b[0] - a[0]) / len];
    const chord = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    const inner = route.points.length > 2 ? route.points.slice(1, -1) : [chord];
    const crown = inner[Math.floor(inner.length / 2)];
    const side = (crown[0] - chord[0]) * normal[0] + (crown[1] - chord[1]) * normal[1] >= 0 ? 1 : -1;
    const by = nth * TWIN_GAP * side;
    const points = [a, ...inner.map((p) => [p[0] + normal[0] * by, p[1] + normal[1] * by]), b];
    moved[e.id] = { ...route, points, label: midpoint(points) };
  }
  return Object.keys(moved).length === 0 ? lay : { ...lay, edges: { ...lay.edges, ...moved } };
}

/** The rank to cut before: near the middle, where the fewest edges cross the fold. */
function cutOf(inst, lay) {
  const mid = Math.ceil(lay.ranks / 2);
  const crossing = (cut) => (inst.edges ?? []).filter((e) => (lay.nodes[e.from].rank < cut) !== (lay.nodes[e.to].rank < cut)).length;
  // a cut one rank before the middle is taken only if it folds fewer edges than the middle does
  return [mid, mid - 1].reduce((best, cut) => (cut >= 3 && crossing(cut) < crossing(best) ? cut : best), mid);
}

/** The most nodes one rank of a row holds, plus room for a self-loop over the row. */
function weightOf(nodes, edges, lay) {
  const per = new Map();
  for (const n of nodes) count(per, lay.nodes[n.id].rank);
  return Math.max(...per.values()) + (edges.some((e) => e.from === e.to) ? 0.9 : 0.5);
}

/**
 * Fold a long left-to-right layout into two rows; any other layout is returned as it is.
 * @param {{ nodes: { id: string }[], edges?: { id: string, from: string, to: string }[] }} inst
 * @param {import('../core/layout/layered.js').GraphLayout} lay from js/core/layout
 * @param {{ w: number, h: number }} area the figure
 * @returns {import('../core/layout/layered.js').GraphLayout & { wrapped?: { cut: number, fold: number } }}
 *   wrapped.cut: the first rank of the lower row; wrapped.fold: the height at which the rows meet.
 *   Every node keeps the rank the whole graph gave it.
 */
export function wrapChain(inst, lay, area) {
  if (lay?.dir !== 'LR' || !(lay.ranks >= WRAP_FROM)) return lay;
  const cut = cutOf(inst, lay);
  const upper = (id) => lay.nodes[id].rank < cut;
  const edges = inst.edges ?? [];
  const rows = [true, false].map((top) => {
    const nodes = inst.nodes.filter((n) => upper(n.id) === top);
    return { nodes, edges: edges.filter((e) => upper(e.from) === top && upper(e.to) === top) };
  });
  const weights = rows.map((row) => weightOf(row.nodes, row.edges, lay));
  const fold = Math.max(MIN_BAND, Math.min(area.h - MIN_BAND, (area.h * weights[0]) / (weights[0] + weights[1])));
  // the names of the upper row's lines hang into the gap between the rows; those of the lower
  // row need room of their own under it, inside the figure
  const bands = [{ y: 0, h: fold, flip: false }, { y: fold, h: area.h - fold - FOOT_ROOM, flip: true }];
  const nodes = {};
  const out = {};
  rows.forEach((row, k) => {
    const band = bands[k];
    const part = layered({ nodes: row.nodes.map((n) => ({ id: n.id })), edges: row.edges.map((e) => ({ id: e.id, from: e.from, to: e.to })) }, { dir: 'LR', width: area.w, height: band.h });
    const place = ([x, y]) => [band.flip ? area.w - x : x, y + band.y];
    for (const n of row.nodes) {
      const b = part.nodes[n.id];
      const [x, y] = place([b.x, b.y]);
      nodes[n.id] = { x, y, w: b.w, h: b.h, rank: lay.nodes[n.id].rank, order: lay.nodes[n.id].order };
    }
    for (const e of row.edges) {
      const route = part.edges[e.id];
      const points = route.points.map(place);
      out[e.id] = { ...route, points, label: midpoint(points) };
    }
  });
  // the edges that cross the fold run straight from box to box; a pair in opposite directions bows apart
  const pairs = new Map();
  const folded = edges.filter((e) => upper(e.from) !== upper(e.to));
  const pairKey = (e) => [e.from, e.to].sort().join('\u0000');
  for (const e of folded) count(pairs, pairKey(e));
  const nth = new Map();
  for (const e of folded) {
    const [a, b] = [nodes[e.from], nodes[e.to]];
    const twins = pairs.get(pairKey(e));
    const i = nth.get(pairKey(e)) ?? 0;
    nth.set(pairKey(e), i + 1);
    const len = Math.hypot(b.x - a.x, b.y - a.y) || 1;
    const bow = (i - (twins - 1) / 2) * TWIN_BOW * (e.from < e.to ? 1 : -1);
    const via = twins > 1 ? [[(a.x + b.x) / 2 - ((b.y - a.y) / len) * bow, (a.y + b.y) / 2 + ((b.x - a.x) / len) * bow]] : [];
    const points = routeBetween(a, b, via);
    out[e.id] = { points, kind: upper(e.from) ? 'forward' : 'back', label: midpoint(points) };
  }
  return { ...lay, nodes, edges: out, wrapped: { cut, fold } };
}
