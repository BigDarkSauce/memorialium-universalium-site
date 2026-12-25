// The reasoning-graph rules a pattern's fill prompt states, generated from the checker's own lists
// (js/core/reason) so a prompt cannot drift from the checker; and a deterministic repair of a model's graph
// that fixes only mechanical faults. The repair never relaxes a rule: a kind it cannot map without guessing
// is left as it came, and the checker refuses it. Pure.
import { NODE_KINDS, NODE_TYPES } from '../reason/index.js';

export const GRAPH_BEGIN = '<!-- graph rules: written by tools/prompt-build.mjs from js/core/reason; do not edit by hand -->';
export const GRAPH_END = '<!-- end graph rules -->';

/**
 * The node kind an act asks for, by the act's form. One form, one kind, as in the hand-made lessons, so the
 * mapping is never a guess.
 */
export const KIND_BY_FORM = Object.freeze({
  place: 'predict', next: 'predict', predict: 'predict', order: 'rebuild', source: 'reveal', anachronism: 'transfer', diagnose: 'contrast',
  // A11 (causal chain)
  count: 'derive', sign: 'predict', cut: 'transfer',
  // B4 (trade-off map)
  rank: 'rebuild', cell: 'predict', bearer: 'name', dominated: 'contrast',
  // A3 (stocks and flows)
  calc: 'derive', level: 'derive', time: 'derive', set: 'derive', shape: 'predict',
  // A12 (derivation chain); `order` is shared and already maps to rebuild
  evaluate: 'derive', rule: 'transform', fault: 'contrast',
  // A10 (lifecycle state machine); `order` and `next` are shared
  fire: 'rebuild', break: 'contrast',
  // A4 (transformation with conservation); `order` and `fault` are shared
  mass: 'derive', air: 'derive',
  // A9 (partition tree); `count` is shared with A11
  branch: 'derive', share: 'derive', route: 'transfer', compare: 'predict', broken: 'contrast',
  // A6 (cyclic pathway); `order`, `count` and `fault` are shared
  atoms: 'derive', carrier: 'name',
  // A8 (gradient across a barrier); `order` is shared
  way: 'predict', flux: 'derive', rate: 'derive', drop: 'derive',
  // A5 (cycle on state axes); `order` and `broken` are shared
  corner: 'derive', eta: 'derive', work: 'derive', verdict: 'transfer',
  // A2 (closed loop); `order` and `count` are shared
  window: 'derive', fate: 'predict',
  // B7 (assembly); `order` and `diagnose` are shared
  reading: 'derive', misassemble: 'predict',
  // B8 (structure atlas); `order` is shared
  ratio: 'derive', distance: 'derive', side: 'predict', part: 'name',
});

const list = (v) => (Array.isArray(v) ? v : []);
const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const isId = (id) => typeof id === 'string' && /^[A-Za-z0-9_.-]+$/.test(id) && !(id in Object.prototype);
const formOf = (act) => (typeof act?.form === 'string' ? act.form : typeof act?.type === 'string' ? act.type : null);

/** A pattern whose spec carries its own reasoning nodes (the others build theirs from their model). */
export const needsGraph = (fill) => list(fill?.schema?.required).includes('nodes');

/**
 * The smallest graph the checker accepts: one question and a chain. It shows no act: an act's fields are the
 * pattern's own (its prompt says them), and a model copies an example's act as it stands, empty fields and all.
 */
export function exampleNodes() {
  return [
    { id: 'n1', question: 'q1', kind: 'whole', type: 'concept', needs: [] },
    { id: 'n2', question: 'q1', kind: 'part', type: 'evidence', needs: ['n1'] },
    { id: 'n3', question: 'q1', kind: 'part', type: 'mechanism', needs: ['n2'] },
    { id: 'n4', question: 'q1', kind: 'recap', type: 'outcome', needs: ['n3'] },
  ];
}

/** The section every fill prompt that carries nodes ends with. */
export function graphSection() {
  const forms = Object.entries(KIND_BY_FORM).map(([form, kind]) => `\`${form}\` → \`${kind}\``).join(', ');
  return [
    '## The reasoning nodes (checked by the program; any other value is refused)',
    '',
    `Allowed kinds: ${NODE_KINDS.map((k) => `\`${k}\``).join(', ')}`,
    `Allowed types: ${NODE_TYPES.map((k) => `\`${k}\``).join(', ')}`,
    '',
    '- One question per unit: every node has `"question": "q1"`. Do not write a `questions` field.',
    '- Ids are plain words, letters, digits, `.`, `-` and `_`: `n1`, `n2`, ... Never reuse an id, and never use `q1` for a node.',
    '- `needs` names only earlier nodes. The first node needs nothing; every other node needs the one before it.',
    `- A node with an act takes the kind its act asks for: ${forms}.`,
    '- The last node is the answer: a `recap` of type `outcome`.',
    '',
    'A graph the checker accepts:',
    '',
    '```json',
    JSON.stringify(exampleNodes(), null, 1),
    '```',
  ].join('\n');
}

const yearOf = (s) => { const m = /^(\d{3,4})/.exec(String(s ?? '')); return m ? Number(m[1]) : null; };

/**
 * A chronology's span is the frame its timeline is drawn in, not a fact: where it does not hold every date
 * of the spec (or is not two whole years apart), it is recomputed from those dates. Specs with no span pass.
 * @param {object} spec @returns {{ spec: object, repairs: object[] }}
 */
export function repairSpan(spec) {
  if (!isObj(spec?.span)) return { spec, repairs: [] };
  const whens = [...list(spec.events).map((e) => e?.when), ...list(spec.sources).map((s) => s?.made)].filter(isObj);
  const years = whens.flatMap((w) => [yearOf(w.from), yearOf(w.to ?? w.from)]).filter((y) => y !== null);
  if (!years.length) return { spec, repairs: [] };
  const lo = Math.min(...years); const hi = Math.max(...years);
  const { from, to } = spec.span;
  if (Number.isInteger(from) && Number.isInteger(to) && from < to && from <= lo && to >= hi) return { spec, repairs: [] };
  const span = { from: lo, to: Math.max(hi, lo + 1) };
  return { spec: { ...spec, span }, repairs: [{ code: 'repair-span', id: '', message: `the span ${JSON.stringify(spec.span)} did not hold the dates; it is now ${span.from}–${span.to}, from the dates themselves` }] };
}

const freshId = (base, taken) => {
  for (let k = 2; ; k += 1) if (!taken.has(`${base}-${k}`)) return `${base}-${k}`;
};

/**
 * Ids made plain and unique; a later node that reuses an id is renamed. A reference means the first node
 * that carried the id, and follows it when that node was renamed (it reused the question's id).
 */
function uniqueIds(nodes, repairs) {
  const taken = new Set(['q1']);
  const firstOf = new Map();
  const renamed = nodes.map((n, i) => {
    let id = n.id;
    if (!isId(id) || taken.has(id)) {
      const next = freshId(isId(id) ? id : `n${i + 1}`, taken);
      repairs.push({ code: 'repair-id', id: next, message: `node id "${String(id)}" was used already or is not a plain id; renamed "${next}"` });
      id = next;
    }
    if (!firstOf.has(n.id)) firstOf.set(n.id, id);
    taken.add(id);
    return id === n.id ? n : { ...n, id };
  });
  return renamed.map((n) => (list(n.needs).some((x) => firstOf.has(x) && firstOf.get(x) !== x) ? { ...n, needs: list(n.needs).map((x) => firstOf.get(x) ?? x) } : n));
}

/**
 * @param {object} spec a pattern spec with `nodes` (and perhaps `questions`)
 * @returns {{ spec: object, repairs: { code: string, id: string, message: string }[] }}
 */
export function repairGraph(spec) {
  const repairs = [];
  const raw = list(spec?.nodes).filter(isObj);
  const nodes = uniqueIds(raw, repairs);
  const known = new Set(nodes.map((n) => n.id));
  const order = new Map(nodes.map((n, i) => [n.id, i]));
  const questions = list(spec?.questions).filter((q) => isObj(q) && isId(q.id));
  const oneQuestion = questions.length === 1 && questions[0].id === 'q1' && nodes.every((n) => n.question === 'q1');
  if (!oneQuestion && nodes.length) repairs.push({ code: 'repair-question', id: 'q1', message: 'every node was put under the one question q1' });
  const fixed = nodes.map((n, i) => {
    const out = { ...n, question: 'q1' };
    const needs = list(n.needs).filter((id) => known.has(id) && order.get(id) < i);
    if (needs.length !== list(n.needs).length) repairs.push({ code: 'repair-dangling', id: n.id, message: `node "${n.id}" needed nodes that do not come before it; those needs were dropped` });
    out.needs = needs;
    // An order of fewer than three things asks nothing (two can only be swapped): the act is dropped and the
    // node stays as a plain step that reveals what it shows. The checker is not touched; the act is gone.
    const things = list(n.act?.events ?? n.act?.items);
    if (formOf(n.act) === 'order' && things.length < 3) {
      repairs.push({ code: 'repair-act', id: n.id, message: `node "${n.id}" asked to order ${things.length} thing(s); an order needs three, so the act was dropped` });
      delete out.act;
      out.kind = 'reveal';
      return out;
    }
    const mapped = KIND_BY_FORM[formOf(n.act)];
    if (!NODE_KINDS.includes(n.kind) && mapped) {
      repairs.push({ code: 'repair-kind', id: n.id, message: `node "${n.id}" had kind "${String(n.kind)}"; its act asks for "${mapped}"` });
      out.kind = mapped;
    }
    return out;
  });
  const answer = questions.find((q) => q.id === 'q1')?.answerNode;
  const qs = oneQuestion && known.has(answer) ? questions : [{ id: 'q1', answerNode: fixed.at(-1)?.id }];
  if (!repairs.length) return { spec: { ...spec, nodes: raw, ...(spec.questions ? { questions: spec.questions } : {}) }, repairs };
  return { spec: { ...spec, nodes: fixed, questions: qs }, repairs };
}
