/**
 * Where the nodes of a question's reasoning graph stand, and how their kinds are told apart (master
 * prompt 5.6). Pure.
 *
 * The layout is computed once from the whole question, never from what is revealed, so revealing a node
 * cannot move another. A node stands one column right of the deepest node it needs.
 */

const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const list = (v) => (Array.isArray(v) ? v : []);

/** One outline per node type; no two alike. */
export const SHAPES = Object.freeze({
  concept: 'circle', mechanism: 'hexagon', condition: 'diamond', evidence: 'document',
  principle: 'rect', assumption: 'octagon', outcome: 'pill', alternative: 'pentagon',
});

const n = (v) => Number(v.toFixed(1));

/** @returns an SVG path, centred on the origin, for a shape of half-width rx and half-height ry */
export function shapePath(shape, rx, ry) {
  const pts = (list_) => `M ${list_.map(([x, y]) => `${n(x)} ${n(y)}`).join(' L ')} Z`;
  switch (shape) {
    case 'circle': return `M ${-ry} 0 A ${ry} ${ry} 0 1 0 ${ry} 0 A ${ry} ${ry} 0 1 0 ${-ry} 0 Z`;
    case 'hexagon': return pts([[-rx, 0], [-rx * 0.55, -ry], [rx * 0.55, -ry], [rx, 0], [rx * 0.55, ry], [-rx * 0.55, ry]]);
    case 'diamond': return pts([[-rx, 0], [0, -ry], [rx, 0], [0, ry]]);
    case 'document': return `M ${-rx * 0.8} ${-ry} L ${rx * 0.4} ${-ry} L ${rx * 0.8} ${n(-ry * 0.5)} L ${rx * 0.8} ${ry} L ${-rx * 0.8} ${ry} Z`;
    case 'octagon': return pts([[-rx, -ry * 0.45], [-rx * 0.6, -ry], [rx * 0.6, -ry], [rx, -ry * 0.45], [rx, ry * 0.45], [rx * 0.6, ry], [-rx * 0.6, ry], [-rx, ry * 0.45]]);
    case 'pill': return `M ${-rx + ry} ${-ry} L ${rx - ry} ${-ry} A ${ry} ${ry} 0 0 1 ${rx - ry} ${ry} L ${-rx + ry} ${ry} A ${ry} ${ry} 0 0 1 ${-rx + ry} ${-ry} Z`;
    case 'pentagon': return pts([[0, -ry], [rx, -ry * 0.15], [rx * 0.62, ry], [-rx * 0.62, ry], [-rx, -ry * 0.15]]);
    default: return pts([[-rx, -ry], [rx, -ry], [rx, ry], [-rx, ry]]);
  }
}

/**
 * A title on as few lines as it needs. No word is ever dropped: the last line takes what is left.
 * @param {string} title
 * @param {number} perLine characters a line may hold
 * @param {number} lines the most lines to use
 * @returns {string[]}
 */
export function wrapTitle(title, perLine, lines) {
  const out = [''];
  for (const word of String(title).split(/\s+/u).filter(Boolean)) {
    const last = out[out.length - 1];
    if (!last) out[out.length - 1] = word;
    else if ((last + ' ' + word).length <= perLine) out[out.length - 1] = `${last} ${word}`;
    else if (out.length < lines) out.push(word);
    else out[out.length - 1] = `${last} ${word}`;
  }
  return out;
}

export const STRIP_TITLE = Object.freeze({ perLine: 14, lines: 2, charPx: 6.4, pad: 14 });
const STRIP_MIN = Object.freeze({ w: 96, h: 80 });   // tall enough for a readable step picture over two title lines
const STRIP_COMPACT_H = 56;                          // a narrow room's strip: the card needs the height

/**
 * The cell of the graph strip: wide enough for the longest title line it must hold, so no title is cut.
 * @param {string[]} titleLines every line of every title in the strip
 * @param {{ compact?: boolean }} [opts] compact: the narrow room's 56 px row
 * @returns {{ w: number, h: number }}
 */
export function stripCell(titleLines, { compact = false } = {}) {
  const longest = Math.max(0, ...titleLines.map((l) => [...String(l)].length));
  return { w: Math.max(STRIP_MIN.w, Math.ceil(longest * STRIP_TITLE.charPx + STRIP_TITLE.pad)), h: compact ? STRIP_COMPACT_H : STRIP_MIN.h };
}

/**
 * The picture a graph node may carry: only the bodies the node itself brings in or looks at, and only
 * those the pattern says exist by that node. A node that brings in nothing has no picture (its shape
 * says what kind of step it is); two nodes with the same key would show the same picture.
 * @param {{ ids: string[], focus?: string[], pose: string }|null|undefined} spec the pattern's thumbnail spec for the node
 * @param {{ introduces?: string[], focus?: string[] }} nodeDef the lesson's node
 * @returns {{ ids: string[], focus: string[], pose: string, key: string }|null}
 */
export function pictureFor(spec, nodeDef) {
  if (!isObj(spec) || !Array.isArray(spec.ids)) return null;
  const wanted = [...new Set([...list(nodeDef?.introduces), ...list(nodeDef?.focus)])];
  const ids = wanted.filter((id) => spec.ids.includes(id));
  if (!ids.length) return null;
  const focus = list(nodeDef?.focus).filter((id) => ids.includes(id));
  const pose = typeof spec.pose === 'string' ? spec.pose : 'diagram';
  return { ids, focus, pose, key: `${pose}|${ids.join(',')}|${focus.join(',')}` };
}

/**
 * @param {{ nodes: object[], layout?: Record<string, [number, number]> }} graph
 * @param {string} qid
 * @returns {{ at: Map<string, { col: number, row: number }>, cols: number, rows: number }}
 */
export function layoutQuestion(graph, qid) {
  const nodes = list(graph?.nodes).filter((x) => x.question === qid);
  const stored = isObj(graph?.layout) ? graph.layout : {};
  const at = new Map();
  const taken = new Set();
  const put = (id, col, row) => { at.set(id, { col, row }); taken.add(`${col}:${row}`); };
  for (const node of nodes) {
    const s = stored[node.id];
    if (Array.isArray(s) && Number.isInteger(s[0]) && Number.isInteger(s[1]) && s[0] >= 0 && s[1] >= 0 && !taken.has(`${s[0]}:${s[1]}`)) put(node.id, s[0], s[1]);
  }
  const pending = nodes.filter((x) => !at.has(x.id));
  // Needs come before what needs them in a valid graph; a guard stops a damaged one from looping.
  for (let guard = 0; pending.length && guard <= nodes.length; guard += 1) {
    for (const node of [...pending]) {
      const needs = list(node.needs).filter((id) => nodes.some((x) => x.id === id));
      if (!needs.every((id) => at.has(id))) continue;
      const col = needs.length ? Math.max(...needs.map((id) => at.get(id).col)) + 1 : 0;
      let row = needs.length ? at.get(needs[0]).row : 0;
      while (taken.has(`${col}:${row}`)) row += 1;
      put(node.id, col, row);
      pending.splice(pending.indexOf(node), 1);
    }
  }
  for (const node of pending) { let row = 0; while (taken.has(`0:${row}`)) row += 1; put(node.id, 0, row); }
  const cells = [...at.values()];
  return { at, cols: cells.length ? Math.max(...cells.map((c) => c.col)) + 1 : 0, rows: cells.length ? Math.max(...cells.map((c) => c.row)) + 1 : 0 };
}

/**
 * What to draw for a set of revealed nodes. A node not yet revealed keeps its place and gives nothing
 * else away: no title, no type. An edge is drawn only between two revealed nodes.
 * @param {{ titleOf?: (id: string) => string, cell?: { w: number, h: number } }} [opts]
 */
export function drawingOf(graph, layout, qid, revealedIds, opts = {}) {
  const cell = opts.cell ?? { w: 64, h: 52 };
  const revealed = new Set(revealedIds);
  const where = (id) => { const p = layout.at.get(id); return { x: p.col * cell.w + cell.w / 2, y: p.row * cell.h + cell.h / 2 }; };
  const nodes = list(graph.nodes).filter((x) => x.question === qid && layout.at.has(x.id)).map((x) => {
    const shown = revealed.has(x.id);
    return { id: x.id, ...where(x.id), revealed: shown, type: shown ? x.type : null, kind: shown ? x.kind : null, title: shown ? opts.titleOf?.(x.id) ?? x.id : null };
  });
  // A node's `needs` is a stated prerequisite: it is drawn as one, unless an edge of the graph already joins the pair.
  const stated = list(graph.edges);
  const joined = new Set(stated.flatMap((e) => [`${e.from}>${e.to}`, `${e.to}>${e.from}`]));
  const needed = list(graph.nodes).filter((x) => x.question === qid)
    .flatMap((x) => list(x.needs).filter((id) => !joined.has(`${id}>${x.id}`)).map((id) => ({ from: id, to: x.id, type: 'prerequisite' })));
  const edges = [...stated, ...needed].filter((e) => revealed.has(e.from) && revealed.has(e.to) && layout.at.has(e.from) && layout.at.has(e.to))
    .map((e) => ({ from: e.from, to: e.to, type: e.type, a: where(e.from), b: where(e.to) }));
  return { nodes, edges, width: layout.cols * cell.w, height: layout.rows * cell.h, cell };
}
