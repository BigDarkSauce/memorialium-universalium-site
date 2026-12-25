/**
 * The chart plate's layout (plan 3.13, package P4.3), computed once at authoring time by
 * tools/chart-layout.mjs and stored; the page never lays anything out. Pure apart from the elk instance the
 * caller hands in (elkjs is a dev tool, never shipped).
 *
 *   elkGraphs(chart, lang, { compact })            one elk graph per parallel region (or one for a compound root)
 *   await layoutChart(chart, { elk, lang, compact }) -> layout (format mu-chart-layout/1)
 *   chartHash(chart)                               the layout records it; the page refuses a stale layout
 *
 * The textbook convention: the machine is one rounded box with its title; its parallel regions stand side
 * by side, divided by dashed lines; inside a region the states are a column from the initial dot down, and
 * a pair of opposite transitions are two parallel arrows with their labels on either side. `compact` wraps
 * words narrower, for a phone that shows one region at a time.
 * Only charts two levels deep are drawn (root, regions, plain states); a deeper one is refused by name.
 */
import { modelOf } from '../../core/chart/index.js';
import { stateLabel, transitionLines, rangeWords, wrap, guardShort, guardWords } from './words.js';
import { RU, SHORT, JOIN } from './words-ru.js';

const BASE = Object.freeze({ font: 13, line: 16, pad: 14, regionHead: 30, rootHead: 40, dot: 12 });
export const PLATE = Object.freeze({ ...BASE, stateMin: 128, stateChars: 18, edgeChars: 22 });
export const COMPACT = Object.freeze({ ...BASE, stateMin: 104, stateChars: 14, edgeChars: 15 });
const CHAR = Object.freeze({ en: 7.1, ru: 7.8 });
export const FORMAT = 'mu-chart-layout/1';
const r1 = (n) => Math.round(n * 10) / 10 + 0;
const dimsOf = (compact) => (compact ? COMPACT : PLATE);

export const textWidth = (s, lang = 'en') => String(s).length * (CHAR[lang] ?? CHAR.en);
const widest = (lines, lang) => Math.max(0, ...lines.map((l) => textWidth(l, lang)));

/**
 * FNV-1a over the chart's JSON and the word tables the plate prints from (fix round 2: a wording change
 * moves label boxes, so it must make a stored layout stale too): enough to tell a stale layout from a
 * current one.
 */
// The English wording is code, not a table (words.js): the source of every function the plate prints from is
// part of the hash, so changing how a guard or a range is said makes a stored layout stale too.
const WORD_CODE = [stateLabel, transitionLines, guardShort, guardWords, rangeWords, wrap].map(String).join('\n');

export function chartHash(chart, { words = { RU, SHORT, JOIN }, code = WORD_CODE } = {}) {
  let h = 0x811c9dc5;
  for (const ch of JSON.stringify([chart, words, code])) { h ^= ch.codePointAt(0); h = Math.imul(h, 0x01000193) >>> 0; }
  return h.toString(16).padStart(8, '0');
}

/** A layout fit to ship: elk's, or the fallback ladder's only when the author asks for it (--allow-fallback). */
export function shipLayout(layout, { allowFallback = false } = {}) {
  if (layout.engine !== 'elk' && !allowFallback) throw new Error(`the layout came from the ${layout.engine} engine, not elk; rerun with elkjs installed, or pass --allow-fallback to ship it`);
  return layout;
}

function regionsOf(chart) {
  const root = chart.machine;
  const ids = root.type === 'parallel' ? Object.keys(root.states ?? {}) : [root.id];
  const nodeOf = (id) => (id === root.id ? root : root.states[id]);
  for (const id of ids) {
    for (const [kid, s] of Object.entries(nodeOf(id).states ?? {})) {
      if (s.states && Object.keys(s.states).length) throw new RangeError(`the state "${kid}" is nested deeper than the plate draws (root, regions, plain states)`);
    }
  }
  return ids.map((id) => ({ id, node: nodeOf(id) }));
}

export function stateText(chart, id, lang, compact = false) {
  const node = modelOf(chart).states.get(id)?.def;
  return { lines: wrap(stateLabel(chart, id, lang), dimsOf(compact).stateChars), caption: rangeWords(node?.meta?.range, lang) };
}

function stateSize(text, lang, D) {
  const all = text.caption ? [...text.lines, text.caption] : text.lines;
  return { width: r1(Math.max(D.stateMin, widest(all, lang) + 24)), height: all.length * D.line + 20 };
}

const ELK_OPTIONS = Object.freeze({
  'elk.algorithm': 'layered', 'elk.direction': 'DOWN', 'elk.edgeRouting': 'ORTHOGONAL',
  'elk.layered.considerModelOrder.strategy': 'NODES_AND_EDGES', 'elk.layered.cycleBreaking.strategy': 'MODEL_ORDER',
  'elk.edgeLabels.placement': 'CENTER', 'elk.spacing.edgeLabel': '6', 'elk.spacing.nodeNode': '40',
  'elk.layered.spacing.nodeNodeBetweenLayers': '48', 'elk.layered.spacing.edgeNodeBetweenLayers': '16',
  'elk.padding': '[top=10,left=10,bottom=10,right=10]',
});

export function elkGraphs(chart, lang = 'en', { compact = false } = {}) {
  const M = modelOf(chart); const D = dimsOf(compact);
  return regionsOf(chart).map(({ id, node }) => {
    // The initial state first, so the column reads from the initial dot down (model order is honoured).
    const all = Object.keys(node.states ?? {}); const first = node.initial ?? all[0];
    const kids = [first, ...all.filter((k) => k !== first)];
    const children = [{ id: `${id}.init`, width: D.dot, height: D.dot, layoutOptions: { 'elk.layered.layering.layerConstraint': 'FIRST' } }];
    for (const k of kids) children.push({ id: k, ...stateSize(stateText(chart, k, lang, compact), lang, D) });
    const edges = [{ id: `${id}.init.edge`, sources: [`${id}.init`], targets: [node.initial ?? kids[0]] }];
    for (const t of M.transitions.filter((x) => kids.includes(x.src))) {
      const lines = transitionLines(chart, t, lang, D.edgeChars);
      edges.push({ id: t.key, sources: [t.src], targets: [t.target ?? t.src], labels: [{ text: lines.join('\n'), width: r1(widest(lines, lang) + 8), height: lines.length * D.line + 4 }] });
    }
    return { region: id, graph: { id, layoutOptions: { ...ELK_OPTIONS }, children, edges } };
  });
}

/** The built-in ladder: the initial dot, then the states in a column; downward arrows left, upward right. */
export function ladder(graph) {
  const [init, ...states] = graph.children;
  const labelW = Math.max(0, ...graph.edges.flatMap((e) => (e.labels ?? []).map((l) => l.width)));
  const colW = Math.max(...states.map((s) => s.width));
  const cx = 10 + labelW + 30 + colW / 2;
  const pos = { [init.id]: { x: cx - init.width / 2, y: 10 } };
  let y = 10 + init.height + 40;
  for (const s of states) { pos[s.id] = { x: cx - s.width / 2, y }; y += s.height + 90; }
  const node = (id) => ({ ...graph.children.find((c) => c.id === id), ...pos[id] });
  const edges = graph.edges.map((e) => {
    const a = node(e.sources[0]); const b = node(e.targets[0]);
    const down = b.y > a.y; const x = e.id.endsWith('.init.edge') ? cx : cx + (down ? -22 : 22);
    const start = { x, y: down ? a.y + a.height : a.y }; const end = { x, y: down ? b.y : b.y + b.height };
    const labels = (e.labels ?? []).map((l) => ({ ...l, x: down ? x - 8 - l.width : x + 8, y: (start.y + end.y) / 2 - l.height / 2 }));
    return { ...e, labels, sections: [{ startPoint: start, endPoint: end, bendPoints: [] }] };
  });
  return { ...graph, children: graph.children.map((c) => ({ ...c, ...pos[c.id] })), edges, width: 2 * cx, height: y - 90 + 10 };
}

function regionParts(chart, lang, compact, region, result, ox, oy, M) {
  const D = dimsOf(compact); const states = {}; const edges = {}; let initial = null;
  for (const c of result.children) {
    if (!c.id.endsWith('.init')) states[c.id] = { x: r1(ox + c.x), y: r1(oy + c.y), w: c.width, h: c.height, ...stateText(chart, c.id, lang, compact) };
  }
  for (const e of result.edges) {
    const s = e.sections[0];
    const points = [s.startPoint, ...(s.bendPoints ?? []), s.endPoint].map((p) => [r1(ox + p.x), r1(oy + p.y)]);
    if (e.id.endsWith('.init.edge')) {
      const dot = result.children.find((c) => c.id === `${region}.init`);
      initial = { x: r1(ox + dot.x + dot.width / 2), y: r1(oy + dot.y + dot.height / 2), r: dot.width / 2, to: e.targets[0], points };
    } else {
      const l = e.labels[0]; const t = M.transitions.find((tr) => tr.key === e.id);
      edges[e.id] = { points, label: { x: r1(ox + l.x), y: r1(oy + l.y), w: l.width, h: l.height, lines: transitionLines(chart, t, lang, D.edgeChars) } };
    }
  }
  return { states, edges, initial };
}

function place(chart, lang, compact, results, engine) {
  const D = dimsOf(compact); const M = modelOf(chart);
  const regions = []; const states = {}; const edges = {}; const initials = {};
  const top = D.pad + D.rootHead; let x = D.pad;
  const regionH = r1(Math.max(...results.map((r) => r.result.height)) + D.regionHead);
  for (const { region, result } of results) {
    const w = r1(result.width);
    regions.push({ id: region, x: r1(x), y: top, w, h: regionH, inner: r1(result.height), lines: [stateLabel(chart, region, lang)] });
    const parts = regionParts(chart, lang, compact, region, result, r1(x), top + D.regionHead, M);
    Object.assign(states, parts.states); Object.assign(edges, parts.edges); initials[region] = parts.initial;
    x = r1(x + w);
  }
  const root = { x: D.pad, y: D.pad, w: r1(x - D.pad), h: r1(D.rootHead + regionH), lines: wrap(stateLabel(chart, chart.machine.id, lang), 64) };
  const dividers = regions.slice(1).map((r) => ({ x1: r.x, y1: top, x2: r.x, y2: r1(top + regionH) }));
  return { format: FORMAT, chart: chart.id, lang, compact, engine, hash: chartHash(chart), size: { w: r1(root.w + 2 * D.pad), h: r1(root.h + 2 * D.pad) }, root, regions, dividers, states, initials, edges };
}

/** @param {object} chart  @param {{ elk: { layout(graph: object): Promise<object> }, lang?: string, compact?: boolean }} opts */
export async function layoutChart(chart, { elk, lang = 'en', compact = false }) {
  const graphs = elkGraphs(chart, lang, { compact });
  try {
    const results = [];
    for (const g of graphs) results.push({ region: g.region, result: await elk.layout(structuredClone(g.graph)) });
    return place(chart, lang, compact, results, 'elk');
  } catch {
    return place(chart, lang, compact, graphs.map((g) => ({ region: g.region, result: ladder(g.graph) })), 'fallback');
  }
}
