// The run page's pure model: a node's item as the session's question, an entry's principle and picture, and
// the map as positions and states for the SVG. It decides nothing about learning: the core does that.
import { entryPositionOf, positionOf, nextNodes, sealedOf, toolsHeld } from '../../core/run/index.js';

const list = (v) => (Array.isArray(v) ? v : []);
export const ROW_H = 112;
export const COL_W = 170;
export const PAD = 44;
export const RADIUS = 30;
export const SEALED_W = 150;

/** An item of a node as the session's question object (js/session/logic.js reads it). */
export function askOf(item, byEntry, reason = 'new') {
  const entry = byEntry.get(item.entry);
  if (!entry) throw new RangeError(`no entry ${item.entry} in the catalogue`);
  return Object.freeze({ lesson: entry.lesson, target: entry.target, facet: entry.facet, itemType: item.itemType, template: item.itemType, seed: item.seed, entry, reason });
}

/** The claim an entry rests on: the claim itself, the far end of a relation, the claim of a node. */
export function principleOf(lesson, entry) {
  const t = entry.target;
  if (t.kind === 'claim') return t.id;
  if (t.kind === 'relation') return list(lesson.know?.relations).find((r) => r.id === t.id)?.to ?? t.id;
  return list(lesson.reason?.nodes).find((n) => n.id === t.id)?.claim ?? t.id;
}

/** The atlas still of the reasoning node where an entry stands, or null. */
export function stillOf(lesson, entry, stills) {
  const at = entryPositionOf(lesson, entry);
  const node = list(lesson.reason?.nodes)[at];
  return node ? stills.get(`${lesson.id}/${node.id}`) ?? null : null;
}

export const minutes = (ms) => Math.max(1, Math.round(ms / 60000));

const PRODUCED = Object.freeze(['cloze', 'edge', 'order', 'transfer', 'label', 'diagnose', 'rebuild']);

/** What a node asks of the learner, for its label: how many items, and whether they are typed or built ('produce'), picked ('pick') or both. */
export function effortOf(node) {
  const n = node.items.length;
  const made = node.items.filter((it) => PRODUCED.includes(it.itemType)).length;
  return { n, kind: made === n ? 'produce' : made === 0 ? 'pick' : 'mixed' };
}

/** The shape of the suggested route before entry: its stops and its time by the timing model. */
export function routeOf(run) {
  const byId = new Map(run.rows.flat().map((n) => [n.id, n]));
  return { stops: run.suggested.length, ms: run.suggested.reduce((sum, id) => sum + (byId.get(id)?.estMs ?? 0), 0) };
}

/**
 * A relation's verdict in the template "A — relation — B" (design review of 2026-11-16, item 2): the two
 * claims stand as quoted names, never glued into one sentence.
 */
export function relationWords(from, relation, to, lang) {
  const [open, close] = lang === 'ru' ? ['«', '»'] : ['“', '”'];
  return `${open}${from}${close} — ${relation} — ${open}${to}${close}`;
}

/**
 * The map as the SVG draws it: rows top to bottom, each node with its state (done, open now, next, ahead),
 * every edge, and the sealed nodes beside their rows with whether their tool is held.
 */
export function mapModel(record, campaign) {
  const run = record.run;
  const pos = positionOf(record);
  const next = new Set(nextNodes(record));
  const done = new Set(pos.visited);
  const widest = Math.max(...run.rows.map((r) => r.length));
  const width = PAD * 2 + COL_W * (widest - 1) + COL_W;
  const at = (node) => ({ x: width / 2 + (node.col - (run.rows[node.row].length - 1) / 2) * COL_W, y: PAD + node.row * ROW_H });
  const status = (id) => (done.has(id) ? 'done' : pos.node === id ? 'open' : next.has(id) ? 'next' : 'ahead');
  const gatesOpen = new Set(pos.gatesOpen);
  const nodes = run.rows.flat().map((n) => ({
    id: n.id, kind: n.kind, row: n.row, stage: n.stage, gate: n.gate ? { ...n.gate, open: n.gate.open || gatesOpen.has(n.id) } : null, repair: n.repair ?? null,
    ...at(n), status: status(n.id), items: n.items.length, estMs: n.estMs, effort: effortOf(n),
  }));
  const byId = new Map(nodes.map((n) => [n.id, n]));
  const taken = new Set(pos.visited.slice(1).map((id, i) => `${pos.visited[i]}>${id}`));
  const edges = run.edges.map(([a, b]) => ({ from: a, to: b, x1: byId.get(a).x, y1: byId.get(a).y, x2: byId.get(b).x, y2: byId.get(b).y, taken: taken.has(`${a}>${b}`) }));
  const held = toolsHeld(campaign);
  // Sealed nodes stand to the right of the widest row, one column each when a row has more than one.
  const inRow = new Map();
  const sealed = sealedOf(run, held).map((n) => {
    const k = inRow.get(n.row) ?? 0;
    inRow.set(n.row, k + 1);
    return { id: n.id, kind: n.kind, tool: n.tool, open: n.open, x: width + k * SEALED_W, y: PAD + n.row * ROW_H, status: pos.sealedDone.includes(n.id) ? 'done' : 'sealed' };
  });
  const columns = Math.max(0, ...inRow.values());
  // Below the last row: room for its disc and the label under it.
  return { width: width + columns * SEALED_W + PAD / 2, height: PAD * 2 + ROW_H * (run.rows.length - 1) + RADIUS + 24, nodes, edges, sealed, held };
}
