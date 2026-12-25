// The run generator (plan 3.12, note 32 4.1). Pure and seeded: lesson, catalogue, ledger, clock and seed in,
// a mu-run/1 map out. Rows are the stages of the chapter's argument; the nodes of a row are different
// approaches to the same stage, so no route skips a stage and a route choice trades approach, not content.
// Edges between two rows are a staircase (always non-crossing, every node reached and leading on): a
// departure from Slay the Spire's random walks, which need repairs to guarantee the same.
import { stateOf, STATES, PRODUCTION_ITEM_TYPES } from '../learn/index.js';
import { rngOf, seedOf } from './rng.js';
import { stagesOf } from './stages.js';
import { OPS, OP_NAMES, opOf, typesFor, nodeMs, itemMs, ORIENT_MS, CAMP_MS } from './ops.js';
import { TOOL_OF_OP } from './tools.js';
import { carriesData } from './integrity.js';

export const RUN_FORMAT = 'mu-run/1';
export const WIDTH = 3;
export const BUDGET_MS = 15 * 60000;
export const BOSS_MIN = 10;
export const BOSS_ITEMS = BOSS_MIN;
export const MAX_ITEMS = 4;
const rank = (state) => STATES.indexOf(state);
const list = (v) => (Array.isArray(v) ? v : []);

/** How much a stage needs one approach (note 32 4.1 step 5): its weak cells, more for a confident error. */
function needOf(events, now, entries) {
  if (!entries.length) return 0;
  let weak = 0; let confidentWrong = 0;
  for (const e of entries) {
    const s = stateOf(events, e.target, now);
    if (rank(s.state) < rank('shown') || s.lapsed) weak += 1;
    if (events.some((x) => x.type === 'attempt' && x.lesson === e.lesson && x.target.id === e.target.id && x.facet === e.facet && x.outcome === 'wrong' && x.confidence === 3)) confidentWrong += 1;
  }
  return weak / entries.length + confidentWrong;
}

/** The approaches of a stage, most needed first; ties broken by the seed. */
function approachesOf(stage, events, now, rng) {
  const byOp = new Map();
  for (const e of stage.entries) {
    const op = opOf(e);
    if (op && typesFor(op, e).some((t) => carriesData(e, t))) byOp.set(op, [...(byOp.get(op) ?? []), e]);
  }
  return OP_NAMES.filter((op) => byOp.has(op))
    .map((op) => ({ op, entries: byOp.get(op), need: needOf(events, now, byOp.get(op)), tie: rng.next() }))
    .sort((a, b) => b.need - a.need || a.tie - b.tie);
}

/** The items of a node: entries of its approach, weakest first, as many as fit the node's share of time. */
function itemsOf(op, entries, events, now, rng, shareMs) {
  const weak = (e) => rank(stateOf(events, e.target, now).state);
  const ordered = rng.shuffled(entries).sort((a, b) => weak(a) - weak(b));
  const items = [];
  for (const e of ordered) {
    if (items.length >= MAX_ITEMS) break;
    const types = typesFor(op, e).filter((t) => carriesData(e, t));
    if (!types.length) continue;
    const itemType = types[rng.int(types.length)];
    const next = [...items, { entry: e.id, itemType, seed: rng.int(1000) }];
    if (items.length >= 1 && Math.abs(nodeMs(next) - shareMs) > Math.abs(nodeMs(items) - shareMs)) break;
    items.push(next[next.length - 1]);
  }
  return items;
}

/** A staircase from a row of width a to a row of width b: non-crossing, every node in and out. */
function staircase(a, b, rng) {
  const edges = [[0, 0]];
  let i = 0; let j = 0;
  while (i < a - 1 || j < b - 1) {
    if (i === a - 1) j += 1;
    else if (j === b - 1) i += 1;
    else {
      const ahead = (i + 1) * (b - 1) - (j + 1) * (a - 1);
      if (ahead < 0) i += 1;
      else if (ahead > 0) j += 1;
      else { const k = rng.int(3); if (k !== 1) i += 1; if (k !== 0) j += 1; }
    }
    edges.push([i, j]);
  }
  return edges;
}

/** All orders of a short list. */
const orders = (xs) => (xs.length <= 1 ? [xs] : xs.flatMap((x, i) => orders([...xs.slice(0, i), ...xs.slice(i + 1)]).map((r) => [x, ...r])));

const STAIR_TRIES = 8;

/**
 * The columns of a row and the staircase into it, chosen so that no node repeats the approach of a node
 * that leads to it: every order of the row against a few seeded staircases, the first without a clash.
 */
function arrange(row, prev, rng) {
  let best = null;
  for (let k = 0; k < STAIR_TRIES; k += 1) {
    const stair = staircase(prev.length, row.length, rng);
    for (const o of rng.shuffled(orders(row))) {
      const clashes = prev[0].op === 'orient' ? 0 : stair.filter(([p, c]) => prev[p].op === o[c].op).length;
      if (!best || clashes < best.clashes) best = { order: o, stair, clashes };
      if (clashes === 0) return best;
    }
  }
  return best;
}

/** The prerequisite gate of a row that opens a new question: the previous question's answer must be shown. */
function gateOf(lesson, stages, index, events, now) {
  const stage = stages[index];
  const before = stages[index - 1];
  if (!before || before.question === stage.question) return null;
  const q = list(lesson.reason?.questions).find((x) => x.id === before.question);
  const node = list(lesson.reason?.nodes).find((n) => n.id === q?.answerNode);
  if (!node?.claim) return null;
  const target = { kind: 'claim', id: node.claim, lesson: lesson.id };
  const open = rank(stateOf(events, target, now).state) >= rank('shown');
  return { stage: before.index, claim: node.claim, target, open };
}

/** The route of most need through the map (dynamic programming over rows). */
function suggestedOf(rows, edges) {
  const best = new Map(rows[0].map((n) => [n.id, { score: n.need ?? 0, path: [n.id] }]));
  for (let r = 1; r < rows.length; r += 1) {
    for (const n of rows[r]) {
      const from = edges.filter(([, b]) => b === n.id).map(([a]) => best.get(a)).filter(Boolean)
        .sort((x, y) => y.score - x.score || (x.path.join() < y.path.join() ? -1 : 1))[0];
      best.set(n.id, { score: from.score + (n.need ?? 0), path: [...from.path, n.id] });
    }
  }
  return best.get(rows[rows.length - 1][0].id).path;
}

export const MIN_MS = 12 * 60000;
export const MAX_MS = 18 * 60000;
const MAX_BOSS_ITEMS = 14;
const TRIES = 50;

/** The content rows: one per stage, its approaches as nodes, repairs of earlier runs beside them. */
function contentRows(ctx, rows, edges, sealed) {
  const { lesson, stages, events, now, rng, shareMs, repairs } = ctx;
  stages.forEach((stage, index) => {
    const row = rows.length;
    const ways = approachesOf(stage, events, now, rng);
    for (const w of ways.slice(WIDTH)) sealed.push({ id: `s${row}${w.op}`, row, kind: w.op, stage: index, tool: TOOL_OF_OP[w.op], items: itemsOf(w.op, w.entries, events, now, rng, shareMs) });
    const own = list(repairs).filter((card) => stage.entries.some((e) => e.id === card.entry)).slice(0, 2);
    const nodes = [
      ...ways.slice(0, WIDTH).map((w) => ({ op: w.op, need: w.need, items: itemsOf(w.op, w.entries, events, now, rng, shareMs) })),
      ...own.map((card) => ({ op: 'repair', need: 2, repair: card.id, items: [{ entry: card.entry, itemType: card.itemType, seed: (card.seed + 1 + rng.int(997)) % 1000 }] })),
    ];
    const { order, stair } = arrange(nodes, rows[row - 1].map((n) => ({ op: n.kind })), rng);
    const gate = gateOf(lesson, stages, index, events, now);
    rows.push(order.map((n, col) => ({
      id: `r${row}c${col}`, row, col, kind: n.op, stage: index, need: n.need, items: n.items, estMs: nodeMs(n.items),
      ...(n.repair ? { repair: n.repair } : {}), ...(gate ? { gate } : {}),
    })));
    for (const [p, c] of stair) edges.push([rows[row - 1][p].id, rows[row][c].id]);
  });
}

/**
 * The boss's items (note 32 4.8): a chapter test. First the chain rebuilt from memory, two predictions under
 * an intervention, a transfer to values not seen (where the chapter has one); then produced items one stage
 * after another, until at least BOSS_MIN items and the shortest route's lower time bound. Entries no node of
 * this map asks come first; an entry the map asked comes back only as another type or a new instance, marked
 * `reasked`, and the map counts them (review of 2026-11-16, item 4).
 */
function bossItemsOf(ctx, rows, needMs) {
  const asked = new Map();
  for (const n of rows.flat()) for (const it of n.items) asked.set(it.entry, [...(asked.get(it.entry) ?? []), it]);
  const items = [];
  const taken = new Set();
  const add = (e, types) => {
    const before = asked.get(e.id) ?? [];
    const fresh = types.filter((t) => !before.some((it) => it.itemType === t));
    const pool = fresh.length ? fresh : types;
    const itemType = pool[ctx.rng.int(pool.length)];
    let seed = 1000 + ctx.rng.int(1000);
    while (before.some((it) => it.itemType === itemType && it.seed === seed)) seed = 1000 + ((seed + 1) % 1000);
    items.push({ entry: e.id, itemType, seed, ...(before.length ? { reasked: true } : {}) });
    taken.add(e.id);
  };
  const all = ctx.stages.flatMap((s) => s.entries);
  /** Up to `n` entries passing `ok`, those the map did not ask first, each asked as one of `typesOf(e)`. */
  const pick = (n, typesOf) => {
    const can = ctx.rng.shuffled(all.filter((e) => !taken.has(e.id) && typesOf(e).length));
    const ordered = [...can.filter((e) => !asked.has(e.id)), ...can.filter((e) => asked.has(e.id))];
    for (const e of ordered.slice(0, n)) add(e, typesOf(e));
  };
  const only = (type, more = () => true) => (e) => (e.itemTypes.includes(type) && carriesData(e, type) && more(e) ? [type] : []);
  pick(1, only('order', (e) => e.mode === 'rebuild'));
  pick(2, only('predict'));
  pick(1, only('transfer'));
  const production = (e) => e.itemTypes.filter((t) => PRODUCTION_ITEM_TYPES.includes(t) && carriesData(e, t));
  const pools = ctx.stages.map((s) => ctx.rng.shuffled(s.entries));
  while (items.length < MAX_BOSS_ITEMS && (items.length < BOSS_MIN || nodeMs(items) < needMs)) {
    const before = items.length;
    // One stage after another; an entry the map asked only once no stage has an unasked one left.
    const left = (pool, fresh) => pool.filter((e) => !taken.has(e.id) && production(e).length && (!fresh || !asked.has(e.id)));
    const fresh = pools.some((pool) => left(pool, true).length);
    for (const pool of pools) {
      const e = left(pool, fresh)[0];
      if (e && items.length < MAX_BOSS_ITEMS) add(e, production(e));
    }
    if (items.length === before) break;
  }
  return items;
}

/** The longest and shortest route through the map, in the timing model's milliseconds. */
function spanOf(rows, edges) {
  const byId = new Map(rows.flat().map((n) => [n.id, n]));
  const times = pathsOf({ rows, edges }).map((p) => p.reduce((s, id) => s + byId.get(id).estMs, 0));
  return { min: Math.min(...times), max: Math.max(...times) };
}

/** Faults of a map that a re-roll may cure: a clash of approaches, a route with fewer than three, time out of bounds. */
function faultsOf(rows, edges) {
  const byId = new Map(rows.flat().map((n) => [n.id, n]));
  const anchor = (n) => ['orient', 'camp', 'boss'].includes(n.kind);
  const out = [];
  for (const [a, b] of edges) if (!anchor(byId.get(a)) && !anchor(byId.get(b)) && byId.get(a).kind === byId.get(b).kind) out.push(`${a}→${b} repeats an approach`);
  for (const p of pathsOf({ rows, edges })) if (new Set(p.map((id) => byId.get(id).kind).filter((k) => !['orient', 'camp', 'boss'].includes(k))).size < 3) out.push('a route has fewer than three approaches');
  const span = spanOf(rows, edges);
  if (span.min < MIN_MS || span.max > MAX_MS) out.push(`routes take ${Math.round(span.min / 60000)} to ${Math.round(span.max / 60000)} min`);
  return out;
}

/** One draw of a map. */
function drawRun(ctx) {
  const rows = [[{ id: 'r0c0', row: 0, col: 0, kind: 'orient', stage: null, items: [], estMs: ORIENT_MS }]];
  const sealed = [];
  const edges = [];
  contentRows(ctx, rows, edges, sealed);
  const camp = rows.length;
  rows.push([{ id: `r${camp}c0`, row: camp, col: 0, kind: 'camp', stage: null, items: [], estMs: CAMP_MS }]);
  for (const n of rows[camp - 1]) edges.push([n.id, rows[camp][0].id]);
  const span = spanOf(rows, edges);
  const boss = bossItemsOf(ctx, rows, MIN_MS - span.min);
  rows.push([{ id: `r${camp + 1}c0`, row: camp + 1, col: 0, kind: 'boss', stage: null, items: boss, estMs: nodeMs(boss) }]);
  edges.push([rows[camp][0].id, rows[camp + 1][0].id]);
  return { rows, edges, sealed };
}

/**
 * @param {{ lesson: object, catalog: object[], events: object[], now: number, seed: number, budgetMs?: number, repairs?: object[] }} input
 * @returns {object} mu-run/1
 */
export function generateRun({ lesson, catalog, events, now, seed, budgetMs = BUDGET_MS, repairs = [] }) {
  const rng = rngOf(seedOf(seed, `${lesson.id}:run`));
  const { stages } = stagesOf(lesson, catalog);
  const shareMs = (budgetMs - ORIENT_MS - CAMP_MS - BOSS_ITEMS * itemMs('cloze')) / stages.length;
  // A repair stands on a map only once it may close: a card opened today is asked at camp tomorrow, not now.
  const ctx = { lesson, stages, events, now, rng, shareMs, repairs: repairs.filter((card) => card.closesAfter <= now) };
  // Re-rolled until no fault is left (note 32 4.1 step 7); after TRIES draws the least faulty one stands, its faults stated.
  let best = null;
  for (let k = 0; k < TRIES; k += 1) {
    const drawn = drawRun(ctx);
    const faults = faultsOf(drawn.rows, drawn.edges);
    if (!best || faults.length < best.faults.length) best = { ...drawn, faults };
    if (!faults.length) break;
  }
  const { rows, edges, sealed, faults } = best;
  const suggested = suggestedOf(rows, edges);
  const byId = new Map(rows.flat().map((n) => [n.id, n]));
  return {
    format: RUN_FORMAT, id: `${lesson.id}:${seed >>> 0}`, lesson: lesson.id, seed: seed >>> 0, budgetMs,
    stages: stages.map((s) => ({ index: s.index, question: s.question, from: s.from, to: s.to, entries: s.entries.map((e) => e.id) })),
    rows, edges, sealed, suggested, faults, estimateMs: suggested.reduce((sum, id) => sum + byId.get(id).estMs, 0),
    boss: { items: rows.at(-1)[0].items.length, reasked: rows.at(-1)[0].items.filter((it) => it.reasked).length },
  };
}

/** Every route from orient to the boss, as lists of node ids. */
export function pathsOf(run) {
  const next = new Map();
  for (const [a, b] of run.edges) next.set(a, [...(next.get(a) ?? []), b]);
  const out = [];
  const walk = (id, path) => {
    const p = [...path, id];
    const ahead = next.get(id) ?? [];
    if (!ahead.length) { out.push(p); return; }
    for (const b of ahead) walk(b, p);
  };
  walk(run.rows[0][0].id, []);
  return out;
}

export { OPS };
