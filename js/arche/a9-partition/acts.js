/**
 * Pattern A9: the learner's own work at a node. Pure. Every key is computed from the tree (model.js), never
 * stored. An act names the room's type (docs/rebuild/PATTERN-CONTRACT.md) and A9's own form:
 *
 *   form     type      the learner                                                        key
 *   branch   derive    types a missing part of a split (`tree`, `node`)                    parent − the other parts
 *   share    derive    types the percentage `num` makes of `den` (`digits`, default 1)     100 Σnum / Σden
 *   count    derive    types how many a set of groups holds (`of`)                         Σ of
 *   route    transfer  picks the group an item reaches (`item`: criterion → value)        routed down the tree
 *   compare  transfer  picks whether share `b` is lower, the same or higher than `a`      compared exactly
 *   broken   transfer  picks the split that no longer adds up after `corrupt` (practice)  the one failing sum
 *
 *   actData(lesson, nodeId, lang)        -> what the page shows, with no key in it, or null
 *   checkA9Act(lesson, nodeId, answer)   -> { right: boolean }
 *   answerOf(lesson, nodeId)             -> the right answer (a number or an option id), or null
 *   actFaults(lesson)                    -> faults: the room's type, exactly one computed answer, the choices
 *                                           listed for the ledger, a production act in every question
 */
import { indexTree, sumOf, routeOf } from './model.js';
import { sameShown } from '../_shared/rules.js';

const list = (v) => (Array.isArray(v) ? v : []);
const isNum = (v) => typeof v === 'number' && Number.isFinite(v);
const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const fault = (code, id, message) => ({ code, id, message });
export const FORM_TYPE = Object.freeze({ branch: 'derive', share: 'derive', count: 'derive', route: 'transfer', compare: 'transfer', broken: 'transfer' });
export const ACT_FORMS = Object.freeze(Object.keys(FORM_TYPE));
export const PRODUCTION_FORMS = Object.freeze(['branch', 'share', 'count']);
export const NUMBER_FORMS = PRODUCTION_FORMS;
const COMPARE = Object.freeze({ 'o.lower': -1, 'o.same': 0, 'o.higher': 1 });
export const formOf = (act) => (typeof act?.form === 'string' ? act.form : null);
export const choiceIds = (act) => list(act?.options);

const nodeOf = (lesson, id) => list(lesson?.reason?.nodes).find((n) => n.id === id);
const treeOf = (lesson, id) => list(lesson?.model?.trees).find((t) => t.id === id);
const say = (lesson, lang, key) => lesson.strings?.[lang]?.[key] ?? lesson.strings?.en?.[key] ?? key;

/** A node's name: its root's own name, or the values of the splits that lead to it, joined. */
export function pathLabel(lesson, treeId, nodeId, lang = 'en') {
  const tree = treeOf(lesson, treeId); const ix = indexTree(tree);
  const parts = [];
  for (let at = ix.node(nodeId), guard = 0; at && guard < 64; at = ix.node(at.parent), guard += 1) {
    if (at.parent === undefined) { if (!parts.length) parts.push(at.label?.[lang] ?? at.label?.en ?? at.id); break; }
    const crit = list(lesson.model.criteria).find((c) => c.id === ix.node(at.parent)?.split);
    const v = list(crit?.values).find((x) => x.id === at.value);
    parts.unshift(v?.label?.[lang] ?? v?.label?.en ?? at.value);
  }
  return parts.join(', ');
}

function branchKey(lesson, act) {
  const ix = indexTree(treeOf(lesson, act.tree));
  const n = ix.node(act.node);
  if (!n || n.parent === undefined) return null;
  const others = ix.children(n.parent).filter((id) => id !== n.id).map((id) => ix.node(id)?.count?.value);
  const parent = ix.node(n.parent)?.count?.value;
  if (!isNum(parent) || !others.every(isNum)) return null;
  return parent - others.reduce((s, v) => s + v, 0);
}

const shareKey = (lesson, act) => {
  const n = sumOf(lesson.model, act.tree, act.num); const d = sumOf(lesson.model, act.tree, act.den);
  return isNum(n) && isNum(d) && d > 0 && list(act.num).length && list(act.den).length ? (100 * n) / d : null;
};

const countKey = (lesson, act) => { const v = list(act.of).length ? sumOf(lesson.model, act.tree, act.of) : NaN; return isNum(v) ? v : null; };

function routeKey(lesson, act) {
  const leaf = routeOf(lesson.model, act.tree, act.item);
  return leaf && list(act.options).filter((o) => o === leaf).length === 1 ? leaf : null;
}

/** Compared exactly: a/b against c/d by cross-multiplying whole numbers. */
function compareKey(lesson, act) {
  const parts = [act.a, act.b].map((s) => [sumOf(lesson.model, s?.tree, s?.num), sumOf(lesson.model, s?.tree, s?.den)]);
  if (parts.flat().some((v) => !isNum(v)) || parts.some(([, d]) => d <= 0)) return null;
  const [[an, ad], [bn, bd]] = parts;
  const sign = Math.sign(bn * ad - an * bd);
  const right = list(act.options).filter((o) => COMPARE[o] === sign);
  return right.length === 1 ? right[0] : null;
}

/** The splits that no longer add up once `corrupt` replaces some counts; exactly one, among the options. */
export function brokenSplits(lesson, act) {
  const tree = treeOf(lesson, act.tree); const ix = indexTree(tree);
  const countAt = (id) => (isObj(act.corrupt) && Object.hasOwn(act.corrupt, id) ? act.corrupt[id] : ix.node(id)?.count?.value);
  return ix.all().filter((id) => ix.children(id).length && ix.children(id).reduce((s, c) => s + countAt(c), 0) !== countAt(id));
}
function brokenKey(lesson, act) {
  if (!isObj(act.corrupt) || !Object.keys(act.corrupt).length) return null;
  const bad = brokenSplits(lesson, act);
  return bad.length === 1 && list(act.options).includes(bad[0]) ? bad[0] : null;
}

const KEYS = Object.freeze({ branch: branchKey, share: shareKey, count: countKey, route: routeKey, compare: compareKey, broken: brokenKey });

function keyOf(lesson, node) {
  const form = formOf(node?.act);
  if (!Object.hasOwn(KEYS, form) || !treeOf(lesson, node.act.tree ?? node.act.a?.tree)) return null;
  return KEYS[form](lesson, node.act);
}

export const answerOf = (lesson, nodeId) => keyOf(lesson, nodeOf(lesson, nodeId));

export function actData(lesson, nodeId, lang = 'en') {
  const node = nodeOf(lesson, nodeId);
  const act = node?.act; const form = formOf(act);
  if (!act || !Object.hasOwn(KEYS, form)) return null;
  if (NUMBER_FORMS.includes(form)) return { type: 'number', node: nodeId, form, ask: say(lesson, lang, `${nodeId}.ask`), digits: form === 'share' ? (isNum(act.digits) ? act.digits : 1) : 0 };
  const label = (id) => (form === 'compare' ? say(lesson, lang, `opt.${id.replace(/^o\./, '')}`) : pathLabel(lesson, act.tree, id, lang));
  return { type: 'pick', node: nodeId, form, options: list(act.options).map((id) => ({ id, label: label(id) })) };
}

/** A typed number: digits with an optional decimal point or comma, spaces around allowed. */
const numberOf = (v) => (typeof v === 'number' ? v : typeof v === 'string' && /^\s*\d+(?:[.,]\d+)?\s*$/u.test(v) ? Number(v.trim().replace(',', '.')) : NaN);

/** @param {string|number} answer an option id or a typed number */
export function checkA9Act(lesson, nodeId, answer) {
  const node = nodeOf(lesson, nodeId);
  const key = keyOf(lesson, node);
  if (key === null || answer === null || answer === undefined) return { right: false };
  const form = formOf(node.act);
  if (!NUMBER_FORMS.includes(form)) return { right: answer === key };
  const digits = form === 'share' ? (isNum(node.act.digits) ? node.act.digits : 1) : 0;
  const n = numberOf(answer);
  // Right when it is the key as the page shows it: both rounded half up to the act's own digits.
  return { right: isNum(n) && sameShown(String(n), key, digits) };
}

function nodeActFaults(lesson, node) {
  const act = node.act; const form = formOf(act);
  if (!ACT_FORMS.includes(form) || act.type !== FORM_TYPE[form]) return [fault('a9-act', node.id, `node "${node.id}": an act's form is one of ${ACT_FORMS.join(', ')}, under the room's type`)];
  const out = [];
  if (act.type === 'transfer' && (list(act.options).length < 2 || JSON.stringify(list(act.choices)) !== JSON.stringify(choiceIds(act)))) out.push(fault('a9-act', node.id, `the pick at "${node.id}" needs two options or more, listed in "choices" for the ledger`));
  if (keyOf(lesson, node) === null) out.push(fault('a9-act', node.id, `the act of "${node.id}" does not have exactly one right answer that the tree computes`));
  return out;
}

export function actFaults(lesson) {
  const out = [];
  for (const node of list(lesson?.reason?.nodes)) if (node.act !== undefined) out.push(...nodeActFaults(lesson, node));
  for (const q of list(lesson?.reason?.questions)) {
    const made = list(lesson.reason.nodes).some((n) => n.question === q.id && PRODUCTION_FORMS.includes(formOf(n.act)));
    if (!made) out.push(fault('a9-no-production', q.id, `question "${q.id}" asks the learner to produce nothing (a typed number); a pick alone earns no credit`));
  }
  return out;
}
