/**
 * Pattern A9: what one node puts on the sheet. Pure. The node's tree is drawn whole from its question's first
 * node: a group not yet reached is a pencil box in its final place, so nothing moves as the tree fills in. A
 * node shows what it and the nodes before it (on the same tree) show, its own groups in focus; under the tree,
 * the rates it and they name, and the result of each act answered on the way.
 *
 *   compile(lesson)                                       -> { id, view: 'figure', ancestors }
 *   stateFor(lesson, compiled, nodeId, { lang, solved })  -> the data figure.js draws, with node, act, focus
 */
import { indexReason } from '../../core/reason/index.js';
import { indexTree, percentOf, sumOf } from './model.js';
import { treeAt } from './lesson.js';
import { formOf, answerOf, pathLabel, brokenSplits } from './acts.js';
import { sheetOf } from '../../figure/frequency-tree/model.js';

export const ID = 'A9';
export const TITLE = 'partition tree';
export class PatternError extends Error {
  constructor(code, message) { super(message); this.name = 'PatternError'; this.code = code; }
}

const list = (v) => (Array.isArray(v) ? v : []);
const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const say = (lesson, lang, key) => lesson.strings?.[lang]?.[key] ?? lesson.strings?.en?.[key] ?? key;
const fill = (t, values) => String(t).replace(/\{(\w+)\}/g, (all, k) => (Object.hasOwn(values, k) ? values[k] : all));
const pct = (n, d, digits, lang) => { const v = percentOf(n, d, digits).toFixed(digits); return lang === 'ru' ? v.replace('.', ',') : v; };

export function compile(lesson) {
  if (lesson?.pattern?.id !== ID) throw new PatternError('pattern-mismatch', `this lesson's pattern is "${String(lesson?.pattern?.id)}", not "${ID}"`);
  if (lesson.model?.format !== 'mu-part/1' || !list(lesson.model.trees).length) throw new PatternError('pattern-model', 'the lesson has no mu-part/1 model');
  const ix = indexReason(lesson.reason);
  const ancestors = Object.fromEntries(list(lesson.reason.nodes).map((n) => [n.id, [...ix.ancestors(n.id)]]));
  return Object.freeze({ id: ID, title: TITLE, view: 'figure', ancestors, stageSpec: null, lifts: [] });
}

function columnsOf(lesson, tree, ix, lang) {
  const depth = Math.max(0, ...ix.all().map((id) => ix.depth(id)));
  const out = [{ depth: 0, title: tree.label?.[lang] ?? tree.label?.en ?? tree.id }];
  for (let d = 1; d <= depth; d += 1) {
    const parent = ix.all().find((id) => ix.depth(id) === d - 1 && ix.node(id).split !== undefined);
    const crit = list(lesson.model.criteria).find((c) => c.id === ix.node(parent)?.split);
    out.push({ depth: d, title: crit?.label?.[lang] ?? crit?.label?.en ?? '' });
  }
  return out;
}

/** The line an answered act adds under the tree: a share as "n of d = p%", a total as its count. */
function actLine(lesson, node, lang, focus) {
  const act = node.act; const form = formOf(act);
  const name = say(lesson, lang, `line.${act.line}`);
  if (form === 'share') {
    const n = sumOf(lesson.model, act.tree, act.num); const d = sumOf(lesson.model, act.tree, act.den);
    return { id: node.id, focus, text: `${name}: ${fill(say(lesson, lang, 'line.of'), { n, d })} = ${pct(n, d, act.digits ?? 1, lang)}%` };
  }
  if (form === 'count') return { id: node.id, focus, text: `${name}: ${answerOf(lesson, node.id)}` };
  return null;
}

function rateLine(lesson, rate, lang) {
  const n = sumOf(lesson.model, rate.tree, rate.num); const d = sumOf(lesson.model, rate.tree, rate.den);
  const name = rate.label?.[lang] ?? rate.label?.en ?? rate.id;
  return { id: rate.id, text: `${name}: ${fill(say(lesson, lang, 'line.of'), { n, d })} = ${pct(n, d, rate.digits ?? 1, lang)}%` };
}

/**
 * The question's own group (`focal`), one per question, computed from its acts: the numerator of its first
 * share, else the first group its first count adds, else the group its first branch asks, else its first focus.
 * It marks what the question is about, never the answer: it stands from the question's first node on.
 */
export function focalOf(lesson, questionId) {
  const nodes = list(lesson.reason.nodes).filter((n) => n.question === questionId);
  const acts = nodes.map((n) => n.act).filter(isObj);
  const share = acts.find((a) => formOf(a) === 'share'); if (share) return list(share.num)[0] ?? null;
  const count = acts.find((a) => formOf(a) === 'count' && list(a.of).length); if (count) return a0(count.of);
  const branch = acts.find((a) => formOf(a) === 'branch'); if (branch) return branch.node ?? null;
  return nodes.flatMap((n) => list(n.shows?.focus))[0] ?? null;
}
const a0 = (v) => list(v)[0] ?? null;

const FRAMES = new WeakMap();
/**
 * One sheet size over the lesson (per language): the largest natural wide sheet of any node, so every node is drawn
 * at one scale and a label keeps one size on screen across the run (X17). The figure centres each tree in it.
 */
function frameOf(lesson, compiled, lang) {
  const memo = FRAMES.get(lesson) ?? new Map(); FRAMES.set(lesson, memo);
  if (!memo.has(lang)) {
    let w = 0; let h = 0;
    for (const n of list(lesson.reason.nodes)) for (const solved of n.act ? [false, true] : [false]) {
      const st = stateFor(lesson, compiled, n.id, { lang, solved, bare: true });
      const { size } = sheetOf({ compact: false, title: st.title, columns: st.columns, boxes: st.boxes, lines: st.lines }, { size: 13 });
      w = Math.max(w, size.w); h = Math.max(h, size.h);
    }
    memo.set(lang, Object.freeze({ w, h }));
  }
  return memo.get(lang);
}

/**
 * @returns {{ node, lang, compact?, title, columns, boxes, lines, focus: string[], act: string|null, tree: string, focal, withhold, frame }}
 */
export function stateFor(lesson, compiled, nodeId, { lang = 'en', solved = false, bare = false } = {}) {
  const nodes = list(lesson.reason.nodes);
  const node = nodes.find((n) => n.id === nodeId);
  if (!node) throw new PatternError('pattern-node', `no node "${nodeId}"`);
  const treeId = treeAt(lesson, nodeId);
  const tree = list(lesson.model.trees).find((t) => t.id === treeId);
  const ix = indexTree(tree);
  // In the lesson's own order, so what it writes under the tree runs in the order it was revealed.
  const before = new Set([...compiled.ancestors[nodeId], nodeId]);
  const upto = nodes.filter((n) => before.has(n.id) && treeAt(lesson, n.id) === treeId);
  const shown = new Set(upto.flatMap((n) => list(n.shows?.nodes)));
  const form = formOf(node.act);
  const asked = form === 'branch' && !solved ? node.act.node : null;
  const corrupt = form === 'broken' && isObj(node.act.corrupt) ? node.act.corrupt : {};
  const broken = form === 'broken' && solved ? brokenSplits(lesson, node.act) : [];
  const routed = form === 'route' && solved ? [answerOf(lesson, node.id)] : [];
  const focus = new Set([...list(node.shows?.focus), ...broken, ...routed]);
  const boxes = ix.all().map((id) => {
    const n = ix.node(id);
    const count = Object.hasOwn(corrupt, id) ? corrupt[id] : n.count.value;
    const label = n.parent === undefined ? (n.label?.[lang] ?? n.label?.en ?? id) : pathLabel(lesson, treeId, id, lang).split(', ').at(-1);
    return { id, parent: n.parent, depth: ix.depth(id), label, count, basis: Object.hasOwn(corrupt, id) ? 'corrupt' : n.count.basis, value: id === asked ? '?' : String(count), shown: shown.has(id), focus: focus.has(id), changed: solved && Object.hasOwn(corrupt, id) };
  });
  const rates = [...new Set(upto.flatMap((n) => list(n.shows?.rates)))].map((rid) => list(lesson.model.rates).find((r) => r.id === rid)).filter(Boolean);
  const answered = upto.filter((n) => n.act && (n.id !== nodeId || solved));
  const lines = [...rates.map((r) => rateLine(lesson, r, lang)), ...answered.map((n) => actLine(lesson, n, lang, n.id === nodeId)).filter(Boolean)];
  if (form === 'broken' && solved) for (const id of Object.keys(corrupt)) lines.push({ id: `${id}.was`, focus: true, text: `${say(lesson, lang, 'mark.changed')}: ${pathLabel(lesson, treeId, id, lang)} ${corrupt[id]} → ${ix.node(id).count.value}` });
  const focal = focalOf(lesson, node.question);
  const out = { node: nodeId, lang, tree: treeId, title: tree.label?.[lang] ?? tree.label?.en ?? treeId, columns: columnsOf(lesson, tree, ix, lang), boxes, lines, focus: [...focus], act: form,
    focal: boxes.some((b) => b.id === focal) ? focal : null, withhold: form === 'broken' && !solved };
  return bare ? out : { ...out, frame: frameOf(lesson, compiled, lang) };
}
