/**
 * Positions for a draft: a node that had a position keeps it; new nodes go around the old ones. Pure.
 *
 * Each zoom has its own plane. Nodes are laid out in groups (a lesson's concepts, a question's reasoning,
 * a model's parts; the chapter zoom is one group) and the groups stand side by side.
 */
import { AtlasError, FORMAT, GAP, ZOOMS, list, overlaps } from './schema.js';

const RINGS = 60;
// The screen frames each island this far outside its nodes (js/atlas/overview.js ISLE_PAD), so the nodes of
// two islands keep twice that apart and their frames never meet.
const FRAME_PAD = 28;
const APART = 2 * FRAME_PAD;

const groupId = (n) => (n.zoom === 'chapter' ? '' : n.zoom === 'lesson' ? n.parent : n.lesson);
/** The island a node is framed in on the screen (js/atlas/model.js islandsOf): a question's reasoning, else its lesson. */
const islandOf = (n) => (n.zoom === 'lesson' ? n.parent : n.lesson);
const grown = (r, d) => ({ x: r.x - d, y: r.y - d, w: r.w + 2 * d, h: r.h + 2 * d });
/**
 * Would a rect, added to its island, bring that island's frame onto another island's frame? The screen frames
 * an island's whole bounding box, so the boxes are compared, not single nodes.
 */
function intrudes(rect, isle, placed) {
  const box = (rs) => { const b = boxOf(rs); return { x: b.x0, y: b.y0, w: b.x1 - b.x0, h: b.y1 - b.y0 }; };
  const mine = box([rect, ...placed.filter((r) => islandOf(r) === isle)]);
  const others = new Map();
  for (const r of placed) if (islandOf(r) !== isle) (others.get(islandOf(r)) ?? others.set(islandOf(r), []).get(islandOf(r))).push(r);
  return [...others.values()].some((rs) => overlaps(grown(mine, APART), box(rs)));
}
export const groupKey = (n) => `${n.zoom}|${groupId(n)}`;

/** The groups the layout is asked for, in map order. The chapter group also ties a unit to its questions. */
export function groupsOf(draft) {
  const groups = new Map();
  for (const n of draft.nodes) {
    const key = groupKey(n);
    if (!groups.has(key)) groups.set(key, { key, zoom: n.zoom, nodes: [], edges: [] });
    groups.get(key).nodes.push({ id: n.id, w: n.w, h: n.h });
  }
  const zoomOf = new Map(draft.nodes.map((n) => [n.id, n]));
  for (const e of draft.edges) groups.get(groupKey(zoomOf.get(e.from)))?.edges.push({ from: e.from, to: e.to });
  for (const n of draft.nodes) {
    if (n.zoom === 'chapter' && n.parent !== null) groups.get('chapter|').edges.push({ from: n.parent, to: n.id });
  }
  return [...groups.values()];
}

const boxOf = (rects) => ({
  x0: Math.min(...rects.map((r) => r.x)), y0: Math.min(...rects.map((r) => r.y)),
  x1: Math.max(...rects.map((r) => r.x + r.w)), y1: Math.max(...rects.map((r) => r.y + r.h)),
});

function checked(group, pos) {
  for (const n of group.nodes) {
    const p = pos?.[n.id];
    if (!p || !Number.isFinite(p.x) || !Number.isFinite(p.y)) {
      throw new AtlasError('atlas-layout', `the layout gave no position for "${n.id}" in the group "${group.key}"`);
    }
  }
  return pos;
}

/** The nearest free place on a lattice around the node's placed neighbours, or below its group. */
function freeSpot(node, group, placed, byId) {
  const near = group.edges.flatMap((e) => (e.from === node.id ? [e.to] : e.to === node.id ? [e.from] : []))
    .map((id) => byId.get(id)).filter(Boolean);
  const mates = group.nodes.map((n) => byId.get(n.id)).filter(Boolean);
  const box = boxOf(mates);
  const anchor = near.length > 0
    ? { x: near.reduce((s, r) => s + r.x, 0) / near.length, y: near.reduce((s, r) => s + r.y, 0) / near.length }
    : { x: box.x0, y: box.y1 + GAP.y };
  const sx = node.w + GAP.x;
  const sy = node.h + GAP.y;
  const pad = GAP.y / 2;
  const isle = islandOf(node);
  const free = (x, y) => !placed.some((r) => overlaps({ x: x - pad, y: y - pad, w: node.w + 2 * pad, h: node.h + 2 * pad }, r))
    && !intrudes({ x, y, w: node.w, h: node.h }, isle, placed);
  for (let ring = 0; ring <= RINGS; ring += 1) {
    for (let dy = -ring; dy <= ring; dy += 1) {
      for (let dx = -ring; dx <= ring; dx += 1) {
        if (Math.max(Math.abs(dx), Math.abs(dy)) !== ring) continue;
        const x = Math.round(anchor.x + dx * sx);
        const y = Math.round(anchor.y + dy * sy);
        if (free(x, y)) return { x, y };
      }
    }
  }
  throw new AtlasError('atlas-no-room', `no free place was found for "${node.id}"`);
}

/** Rows and columns for the arrow keys: centres that nearly share a line share a row or a column. */
function gridOf(nodes) {
  const index = (key, tol) => {
    const sorted = [...nodes].sort((a, b) => key(a) - key(b));
    const out = new Map();
    let k = -1;
    let last = -Infinity;
    for (const n of sorted) {
      if (key(n) - last > tol) k += 1;
      last = key(n);
      out.set(n.id, k);
    }
    return out;
  };
  const minW = Math.min(...nodes.map((n) => n.w));
  const minH = Math.min(...nodes.map((n) => n.h));
  const col = index((n) => n.x + n.w / 2, minW / 2);
  const row = index((n) => n.y + n.h / 2, minH / 2);
  return Object.fromEntries(nodes.map((n) => [n.id, [row.get(n.id), col.get(n.id)]]));
}

/**
 * One layout group may hold several islands (the route holds every unit). Each island after the first is moved
 * down or right, whichever is the shorter move, until its frame clears every island before it.
 * @returns {Record<string, {x:number,y:number}>} new positions
 */
function apart(members, pos) {
  const isles = [...new Set(members.map(islandOf))];
  if (isles.length < 2) return pos;
  const out = { ...pos };
  const rectsOf = (isle) => members.filter((n) => islandOf(n) === isle).map((n) => ({ x: out[n.id].x, y: out[n.id].y, w: n.w, h: n.h }));
  for (let i = 1; i < isles.length; i += 1) {
    const mine = boxOf(rectsOf(isles[i]));
    let dx = 0; let dy = 0;
    for (const other of isles.slice(0, i)) {
      const b = boxOf(rectsOf(other));
      if (!(mine.x0 + dx < b.x1 + APART && b.x0 < mine.x1 + dx + APART && mine.y0 + dy < b.y1 + APART && b.y0 < mine.y1 + dy + APART)) continue;
      const down = b.y1 + APART - (mine.y0 + dy);
      const right = b.x1 + APART - (mine.x0 + dx);
      if (down <= right) dy += down; else dx += right;
    }
    for (const n of members) if (islandOf(n) === isles[i]) out[n.id] = { x: out[n.id].x + dx, y: out[n.id].y + dy };
  }
  return out;
}

function placeZoom(zoom, groups, nodes, layoutFn, prevById) {
  const byId = new Map();
  const placed = [];
  const put = (n, x, y) => {
    const rect = { ...n, x: Math.round(x), y: Math.round(y) };
    byId.set(n.id, rect);
    placed.push(rect);
  };
  for (const n of nodes) {
    const was = prevById.get(n.id);
    // A place is kept unless it stands inside the frame of an island met earlier on the map: such a node
    // (put there by an older build) is placed again, inside its own island.
    if (was && was.zoom === zoom && !intrudes({ x: was.x, y: was.y, w: was.w, h: was.h }, islandOf(n), placed)) put({ ...n, w: was.w, h: was.h }, was.x, was.y);
  }
  const fresh = [];
  for (const g of groups) {
    const have = g.nodes.filter((n) => byId.has(n.id));
    if (have.length === 0) fresh.push(g);
    else for (const n of nodes.filter((m) => g.nodes.some((x) => x.id === m.id) && !byId.has(m.id))) put(n, ...Object.values(freeSpot(n, g, placed, byId)));
  }
  let cursor = placed.length === 0 ? 0 : boxOf(placed).x1 + GAP.group;
  const top = placed.length === 0 ? 0 : boxOf(placed).y0;
  for (const g of fresh) {
    const pos = checked(g, layoutFn({ key: g.key, nodes: g.nodes, edges: g.edges }));
    const mine = nodes.filter((n) => g.nodes.some((x) => x.id === n.id));
    const minX = Math.min(...mine.map((n) => pos[n.id].x));
    const minY = Math.min(...mine.map((n) => pos[n.id].y));
    const shifted = apart(mine, Object.fromEntries(mine.map((n) => [n.id, { x: cursor + pos[n.id].x - minX, y: top + pos[n.id].y - minY }])));
    for (const n of mine) put(n, shifted[n.id].x, shifted[n.id].y);
    cursor = boxOf(mine.map((n) => byId.get(n.id))).x1 + GAP.group;
  }
  return nodes.map((n) => byId.get(n.id));
}

/**
 * @param {{ lessons: object[], nodes: object[], edges: object[] }} draft from `draftAtlas`
 * @param {(group: object) => Record<string, {x:number,y:number}>} layoutFn asked once for each new group
 * @param {object|null} [prev] an earlier atlas: every node it holds keeps its place and size
 */
export function placeAtlas(draft, layoutFn, prev = null) {
  if (typeof layoutFn !== 'function') throw new AtlasError('atlas-layout', 'a layout function is needed');
  const prevById = new Map(list(prev?.nodes).map((n) => [n.id, n]));
  const groups = groupsOf(draft);
  const nodes = [];
  const grid = {};
  for (const zoom of ZOOMS) {
    const mine = draft.nodes.filter((n) => n.zoom === zoom);
    if (mine.length === 0) continue;
    const placedNodes = placeZoom(zoom, groups.filter((g) => g.zoom === zoom), mine, layoutFn, prevById);
    nodes.push(...placedNodes);
    grid[zoom] = gridOf(placedNodes);
  }
  return { format: FORMAT, lessons: draft.lessons, nodes, edges: draft.edges, grid };
}
