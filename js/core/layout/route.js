// Geometry shared by the graph layouts: clipping an edge at a node's border, self-loops, the
// label point of a polyline, overlap tests. Rectangles are { x, y, w, h } with (x, y) the centre.

/** @typedef {[number, number]} Point */
/** @typedef {{ x: number, y: number, w: number, h: number }} Rect */

/** The frame every layout fills (SPEC: a 1000 by 700 box). */
export const BOX = Object.freeze({ width: 1000, height: 700 });

const round = (n) => Math.round(n * 100) / 100;

/** Round a point to 0.01 so that stored layouts are compact and stable. @returns {Point} */
export const pt = (x, y) => [round(x), round(y)];

/**
 * Where the ray from a rectangle's centre towards `towards` leaves the rectangle.
 * @param {Rect} rect
 * @param {Point} towards
 * @returns {Point}
 */
export function clipToRect(rect, towards) {
  const dx = towards[0] - rect.x;
  const dy = towards[1] - rect.y;
  if (dx === 0 && dy === 0) return pt(rect.x, rect.y - rect.h / 2);
  const sx = dx === 0 ? Infinity : rect.w / 2 / Math.abs(dx);
  const sy = dy === 0 ? Infinity : rect.h / 2 / Math.abs(dy);
  const s = Math.min(sx, sy);
  return pt(rect.x + dx * s, rect.y + dy * s);
}

/**
 * Route between two node rectangles through optional interior points: both ends are clipped to
 * the node borders and collinear interior points are dropped.
 * @param {Rect} a
 * @param {Rect} b
 * @param {Point[]} [via]
 * @returns {Point[]}
 */
export function routeBetween(a, b, via = []) {
  const start = clipToRect(a, via[0] ?? [b.x, b.y]);
  const end = clipToRect(b, via[via.length - 1] ?? [a.x, a.y]);
  const raw = [start, ...via.map(([x, y]) => pt(x, y)), end];
  const out = [raw[0]];
  for (let i = 1; i < raw.length - 1; i += 1) {
    const [p, q, r] = [out[out.length - 1], raw[i], raw[i + 1]];
    const cross = (q[0] - p[0]) * (r[1] - q[1]) - (q[1] - p[1]) * (r[0] - q[0]);
    if (Math.abs(cross) > 0.5) out.push(q);
  }
  out.push(raw[raw.length - 1]);
  return out;
}

/**
 * A loop from a node back to itself, drawn outside one side of the node.
 * @param {Rect} rect
 * @param {'top'|'right'|'bottom'|'left'} side
 * @param {number} [nth] 0 for the first loop on this node; later loops are drawn larger
 * @returns {Point[]} four points
 */
export function selfLoop(rect, side, nth = 0) {
  const reach = 26 + nth * 13;
  const horizontal = side === 'top' || side === 'bottom';
  const half = (horizontal ? rect.w : rect.h) * Math.min(0.42, 0.22 + nth * 0.08);
  const sign = side === 'top' || side === 'left' ? -1 : 1;
  if (horizontal) {
    const edge = rect.y + (sign * rect.h) / 2;
    return [pt(rect.x - half, edge), pt(rect.x - half, edge + sign * reach), pt(rect.x + half, edge + sign * reach), pt(rect.x + half, edge)];
  }
  const edge = rect.x + (sign * rect.w) / 2;
  return [pt(edge, rect.y - half), pt(edge + sign * reach, rect.y - half), pt(edge + sign * reach, rect.y + half), pt(edge, rect.y + half)];
}

/** Space a self-loop needs outside its node, for margins. */
export const selfLoopReach = (count) => (count <= 0 ? 0 : 26 + (count - 1) * 13 + 6);

/**
 * The point halfway along a polyline, where an edge label sits.
 * @param {Point[]} points
 * @returns {Point}
 */
export function midpoint(points) {
  let total = 0;
  for (let i = 1; i < points.length; i += 1) total += Math.hypot(points[i][0] - points[i - 1][0], points[i][1] - points[i - 1][1]);
  let left = total / 2;
  for (let i = 1; i < points.length; i += 1) {
    const seg = Math.hypot(points[i][0] - points[i - 1][0], points[i][1] - points[i - 1][1]);
    if (seg >= left && seg > 0) {
      const u = left / seg;
      return pt(points[i - 1][0] + (points[i][0] - points[i - 1][0]) * u, points[i - 1][1] + (points[i][1] - points[i - 1][1]) * u);
    }
    left -= seg;
  }
  return pt(points[0][0], points[0][1]);
}

/** Do two rectangles come closer than `gap`? */
export function overlaps(a, b, gap = 0) {
  return Math.abs(a.x - b.x) < (a.w + b.w) / 2 + gap && Math.abs(a.y - b.y) < (a.h + b.h) / 2 + gap;
}

/**
 * Validate and index a layout input graph.
 * @param {{ nodes: { id: string, w?: number, h?: number }[], edges?: { id: string, from: string, to: string }[] }} graph
 * @returns {{ ids: string[], at: Map<string, number>, edges: { id: string, from: number, to: number }[] }}
 * @throws {Error} on missing or duplicate ids and on edges that name unknown nodes
 */
export function indexLayoutGraph(graph) {
  if (graph === null || typeof graph !== 'object' || !Array.isArray(graph.nodes)) throw new Error('layout: graph must be { nodes: [...], edges: [...] }');
  const at = new Map();
  const ids = graph.nodes.map((n, i) => {
    if (n === null || typeof n !== 'object' || typeof n.id !== 'string' || n.id === '') throw new Error(`layout: nodes[${i}] needs a string id`);
    if (at.has(n.id)) throw new Error(`layout: node id "${n.id}" is used twice`);
    at.set(n.id, i);
    return n.id;
  });
  const seen = new Set();
  const edges = (graph.edges ?? []).map((e, i) => {
    if (e === null || typeof e !== 'object' || typeof e.id !== 'string' || e.id === '') throw new Error(`layout: edges[${i}] needs a string id`);
    if (seen.has(e.id)) throw new Error(`layout: edge id "${e.id}" is used twice`);
    seen.add(e.id);
    if (!at.has(e.from) || !at.has(e.to)) throw new Error(`layout: edge "${e.id}" joins "${e.from}" to "${e.to}", and one of them is not a node`);
    return { id: e.id, from: at.get(e.from), to: at.get(e.to) };
  });
  return { ids, at, edges };
}

/** Shrink node rectangles in place-free fashion until none overlap. @returns {Rect[]} new rectangles */
export function separate(rects, gap = 6) {
  let out = rects;
  for (let pass = 0; pass < 40; pass += 1) {
    let clash = false;
    for (let i = 0; i < out.length && !clash; i += 1) for (let j = i + 1; j < out.length && !clash; j += 1) clash = overlaps(out[i], out[j], gap);
    if (!clash) return out;
    out = out.map((r) => ({ ...r, w: r.w * 0.9, h: r.h * 0.9 }));
  }
  return out;
}
