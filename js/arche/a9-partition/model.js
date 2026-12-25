/**
 * Pattern A9's model, mu-part/1: a whole divided into parts by successive criteria (note 27: "partition and
 * filter tree"; natural frequencies). Pure. Counts are whole numbers, so every share is an exact ratio.
 *
 *   model = { format, criteria: [{ id, label, claims, values: [{ id, label }] }],
 *             trees: [{ id, label, root, nodes: [{ id, parent?, value?, label?, count, split? }] }],
 *             rates: [{ id, tree, num: [nodeIds], den: [nodeIds], percent, digits, claims }] }
 *   count  = { value, basis: 'stated' | 'computed', claims, calc? }   stated: a quote of its claims writes the value;
 *            computed: calc = { op: 'sum' | 'difference', args } whose args the quotes of its claims write
 *
 * A node with `split` is divided by that criterion: its children carry the criterion's values, each exactly
 * once (exhaustive and mutually exclusive by construction), and their counts add up to its count, exactly.
 *
 *   checkPart(model, { claims })      -> faults (codes a9-*)
 *   indexTree(tree)                   -> { node, children, parentOf, leaves, depth, all }
 *   routeOf(model, treeId, item)      -> the leaf an item reaches ({ criterionId: valueId }), or null
 *   sumOf(model, treeId, ids)         -> the count of a set of nodes
 *   percentOf(n, d, digits)           -> 100 n / d rounded half up, exactly (integers in, integers compared)
 */
export const FORMAT = 'mu-part/1';

const list = (v) => (Array.isArray(v) ? v : []);
const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const fault = (code, id, message) => ({ code, id, message });
// A number stands alone: not a digit of a longer number, not part of a word.
const NUMBER = /(?<![\p{L}\d.,])\d+(?:[.,]\d+)?(?![\p{L}\d]|[.,]\d)/gu;
export const numbersIn = (s) => (String(s ?? '').match(NUMBER) ?? []).map((n) => Number(n.replace(',', '.')));

/** 100 n / d rounded half up to `digits`, computed on integers so 6.25 rounds to 6.3 and never to 6.2. */
export function percentOf(n, d, digits = 1) {
  if (!Number.isInteger(n) || !Number.isInteger(d) || d <= 0) return NaN;
  const scale = 10n ** BigInt(digits);
  const twice = 2n * 100n * BigInt(n) * scale;
  const rounded = (twice + BigInt(d)) / (2n * BigInt(d));
  return Number(rounded) / Number(scale);
}

export function indexTree(tree) {
  const nodes = list(tree?.nodes).filter(isObj);
  const byId = new Map(nodes.map((n) => [n.id, n]));
  const kids = new Map();
  for (const n of nodes) if (n.parent !== undefined) kids.set(n.parent, [...(kids.get(n.parent) ?? []), n.id]);
  const children = (id) => kids.get(id) ?? [];
  const depth = (id) => { let d = 0; let at = byId.get(id); const seen = new Set(); while (at?.parent !== undefined && !seen.has(at.id)) { seen.add(at.id); d += 1; at = byId.get(at.parent); } return d; };
  // Leaves in drawing order: depth first, children in the criterion's order of values (their order in the list).
  const leaves = () => { const out = []; const walk = (id, seen) => { if (seen.has(id)) return; seen.add(id); const c = children(id); if (!c.length) out.push(id); else c.forEach((x) => walk(x, seen)); }; walk(tree?.root, new Set()); return out; };
  const all = () => { const out = []; const walk = (id, seen) => { if (seen.has(id) || !byId.has(id)) return; seen.add(id); out.push(id); children(id).forEach((x) => walk(x, seen)); }; walk(tree?.root, new Set()); return out; };
  return Object.freeze({ node: (id) => byId.get(id), children, parentOf: (id) => byId.get(id)?.parent, leaves, depth, all });
}

const treeOf = (model, id) => list(model?.trees).find((t) => t.id === id);
const criterionOf = (model, id) => list(model?.criteria).find((c) => c.id === id);
const countOf = (node) => node?.count?.value;

export function sumOf(model, treeId, ids) {
  const ix = indexTree(treeOf(model, treeId));
  return list(ids).reduce((s, id) => s + (countOf(ix.node(id)) ?? NaN), 0);
}

export function routeOf(model, treeId, item) {
  const tree = treeOf(model, treeId);
  const ix = indexTree(tree);
  let at = ix.node(tree?.root);
  for (let guard = 0; at && at.split !== undefined && guard < 64; guard += 1) {
    const want = item?.[at.split];
    const next = ix.children(at.id).map((id) => ix.node(id)).find((n) => n.value === want);
    if (!next) return null;
    at = next;
  }
  return at && ix.children(at.id).length === 0 ? at.id : null;
}

function claimFaults(id, claimIds, claims, what) {
  const out = [];
  if (!list(claimIds).length) out.push(fault('a9-claim', id, `${what} "${id}" cites no claim`));
  for (const c of list(claimIds)) if (claims.get(c)?.type !== 'claim') out.push(fault('a9-claim', id, `${what} "${id}" cites "${String(c)}", which is not a claim of this lesson`));
  return out;
}

function criterionFaults(model, claims) {
  const out = [];
  const seen = new Set();
  for (const c of list(model.criteria)) {
    if (!isObj(c) || typeof c.id !== 'string' || seen.has(c.id)) { out.push(fault('a9-criterion', String(c?.id), 'a criterion without an id, or one repeated')); continue; }
    seen.add(c.id);
    const values = list(c.values).map((v) => v?.id);
    if (values.length < 2 || new Set(values).size !== values.length) out.push(fault('a9-criterion', c.id, `criterion "${c.id}" needs two values or more, each once`));
    if (!list(c.claims).length) out.push(fault('a9-criterion', c.id, `criterion "${c.id}" is quoted by no claim nor marked an inference`));
    else out.push(...claimFaults(c.id, c.claims, claims, 'criterion'));
  }
  return out;
}

function countFaults(tree, n, claims) {
  const out = [];
  const c = n.count;
  if (!isObj(c) || !Number.isInteger(c.value) || c.value < 0) return [fault('a9-count', n.id, `"${tree.id}/${n.id}" has no whole-number count`)];
  if (c.basis !== 'stated' && c.basis !== 'computed') out.push(fault('a9-count', n.id, `"${tree.id}/${n.id}": a count is stated or computed`));
  out.push(...claimFaults(n.id, c.claims, claims, 'node'));
  if (c.basis === 'stated' && !list(c.claims).some((id) => numbersIn(claims.get(id)?.quote).includes(c.value))) {
    out.push(fault('a9-stated', n.id, `"${tree.id}/${n.id}" states ${c.value}, which no quote of its claims writes`));
  }
  if (c.basis === 'computed') out.push(...calcFaults(tree, n, c, claims));
  return out;
}

/** A computed count shows its working: a sum or a difference of numbers the quotes of its claims write. */
function calcFaults(tree, n, c, claims) {
  const where = `"${tree.id}/${n.id}"`;
  const calc = c.calc;
  const args = list(calc?.args);
  if (!isObj(calc) || (calc.op !== 'sum' && calc.op !== 'difference') || args.length < 2 || !args.every(Number.isInteger)) {
    return [fault('a9-calc', n.id, `${where} is computed, so it needs a calc: { op: "sum" | "difference", args: [whole numbers] }`)];
  }
  const out = [];
  const quoted = list(c.claims).flatMap((id) => numbersIn(claims.get(id)?.quote));
  for (const a of args) if (!quoted.includes(a)) out.push(fault('a9-calc', n.id, `${where} computes from ${a}, which no quote of its claims writes`));
  const got = calc.op === 'sum' ? args.reduce((s, a) => s + a, 0) : args.slice(1).reduce((s, a) => s - a, args[0]);
  if (got !== c.value) out.push(fault('a9-calc', n.id, `${where} is ${c.value}, but its calc gives ${got}`));
  return out;
}

function shapeFaults(tree, ix) {
  const out = [];
  const ids = list(tree.nodes).map((n) => n?.id);
  if (new Set(ids).size !== ids.length) out.push(fault('a9-tree', tree.id, `tree "${tree.id}" repeats a node id`));
  const roots = list(tree.nodes).filter((n) => n?.parent === undefined);
  if (roots.length !== 1 || roots[0].id !== tree.root) out.push(fault('a9-tree', tree.id, `tree "${tree.id}" must have exactly one root, its "root"`));
  for (const n of list(tree.nodes)) if (n?.parent !== undefined && !ix.node(n.parent)) out.push(fault('a9-tree', n.id, `"${tree.id}/${n.id}" hangs from "${String(n.parent)}", which is not in the tree`));
  if (ix.all().length !== ids.length) out.push(fault('a9-tree', tree.id, `tree "${tree.id}" has nodes its root does not reach`));
  return out;
}

/** The partition rule at one node: its children carry its criterion's values once each and add up to it. */
function splitFaults(model, tree, ix, n) {
  const kids = ix.children(n.id).map((id) => ix.node(id));
  if (n.split === undefined) return kids.length ? [fault('a9-split', n.id, `"${tree.id}/${n.id}" has children but names no criterion`)] : [];
  const crit = criterionOf(model, n.split);
  if (!crit) return [fault('a9-split', n.id, `"${tree.id}/${n.id}" splits by "${String(n.split)}", which is not a criterion`)];
  const out = [];
  const want = list(crit.values).map((v) => v.id).sort();
  const got = kids.map((k) => k.value).sort();
  if (JSON.stringify(want) !== JSON.stringify(got)) out.push(fault('a9-split', n.id, `"${tree.id}/${n.id}": its parts must be ${want.join(', ')}, each once; they are ${got.join(', ') || 'none'}`));
  const sum = kids.reduce((s, k) => s + (Number.isInteger(countOf(k)) ? countOf(k) : NaN), 0);
  if (Number.isInteger(countOf(n)) && sum !== countOf(n)) out.push(fault('a9-sum', n.id, `"${tree.id}/${n.id}" is ${countOf(n)}; its parts add up to ${sum}`));
  return out;
}

function rateFaults(model, claims) {
  const out = [];
  for (const r of list(model.rates)) {
    const ix = indexTree(treeOf(model, r?.tree));
    const ids = [...list(r?.num), ...list(r?.den)];
    if (!treeOf(model, r?.tree) || !list(r?.den).length || ids.some((id) => !ix.node(id))) { out.push(fault('a9-rate', String(r?.id), `rate "${String(r?.id)}" names a tree or nodes that are not there`)); continue; }
    const n = sumOf(model, r.tree, r.num); const d = sumOf(model, r.tree, r.den);
    const got = percentOf(n, d, r.digits ?? 1);
    if (got !== r.percent) out.push(fault('a9-rate', r.id, `rate "${r.id}" states ${r.percent}%; the counts give ${n} of ${d} = ${got}%`));
    if (!list(r.claims).some((id) => numbersIn(claims.get(id)?.quote).includes(r.percent))) out.push(fault('a9-rate', r.id, `rate "${r.id}" states ${r.percent}%, which no quote of its claims writes`));
  }
  return out;
}

/**
 * @param {object} model mu-part/1 @param {{ claims?: Map<string, object> }} [opts] the lesson's claims by id
 * @returns {{ code: string, id: string, message: string }[]}
 */
export function checkPart(model, { claims = new Map() } = {}) {
  if (!isObj(model) || model.format !== FORMAT || !list(model.trees).length) return [fault('a9-format', '', `not a ${FORMAT} model with a tree`)];
  const out = criterionFaults(model, claims);
  for (const tree of list(model.trees)) {
    const ix = indexTree(tree);
    out.push(...shapeFaults(tree, ix));
    for (const n of list(tree.nodes).filter(isObj)) {
      out.push(...countFaults(tree, n, claims), ...splitFaults(model, tree, ix, n));
      if (n.parent === undefined && !(isObj(n.label) && typeof n.label.en === 'string')) out.push(fault('a9-tree', n.id, `the root of "${tree.id}" has no name`));
    }
  }
  return [...out, ...rateFaults(model, claims)];
}
