/**
 * Pattern A1, file 8 of 8: ITEMS. The questions this pattern can ask and how each is keyed. Pure.
 * A key is computed by running the mechanism (predictOutcome); it is never typed in.
 *
 * A later pattern copies this file and changes only the regions marked FILL.
 */
import { predictOutcome } from '../../core/mech/kernel.js';
import { actData, checkAct as checkOwnWork, orderEdges } from '../../core/lesson2/act.js';
import { buildCatalog } from '../../core/learn/catalog.js';

// FILL: the kinds of own work this pattern's lessons may ask for besides a prediction.
const OWN_WORK = Object.freeze(['rebuild', 'transfer', 'derive']);

/**
 * The act of the node shown now, for the room: { kind, prompt, hint, ... } with no key in it, plus what
 * the learner has done so far. Null when the node asks for none of these.
 * @param {object} s the core's stateAt result
 */
export function actOf(lesson, s, lang = 'en') {
  const node = (lesson.reason?.nodes ?? []).find((n) => n.id === s.card?.node);
  if (!node || !OWN_WORK.includes(node.act?.type)) return null;
  const done = s.card.act?.committed === true;
  return { node: node.id, ...actData(lesson, node, lang, { answered: done }), picked: s.card.act?.picked ?? null, committed: done, attempts: s.card.act?.attempts ?? 0 };
}

/**
 * Is this answer right? The room commits what this returns and holds no key itself.
 * @param {string[]|string|number} answer an order of item ids (rebuild), a choice id (transfer), a number (derive)
 * @returns {{ correct: boolean, firstWrongIndex?: number, hint: string }}
 */
export const checkAct = (lesson, compiled, nodeId, answer, opts = {}) => checkOwnWork(lesson, nodeId, answer, opts);

const list = (v) => (Array.isArray(v) ? v : []);
const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);

// FILL: which node kinds ask what. In S1: a committed prediction, and the diagnosis of a fault.
const ITEM_KIND = Object.freeze({ predict: 'predict', break: 'diagnose' });

/**
 * @param {object} lesson a mu-lesson/2 lesson
 * @param {{ seed?: number, lang?: string }} [opts]
 * @returns {{ id: string, node: string, kind: string, prediction: string, target: string, facet: string,
 *   choices: { id: string, label: string }[], key: string|null, misconception: string|null, before: number, after: number }[]}
 */
export function itemsOf(lesson, opts = {}) {
  const strings = lesson.strings?.[opts.lang ?? 'en'] ?? lesson.strings?.en ?? {};
  const out = [];
  for (const node of list(lesson.reason?.nodes)) {
    if (!isObj(node.act) || node.act.type !== 'predict' || !Object.hasOwn(ITEM_KIND, node.kind)) continue;
    const prediction = list(lesson.mech.predictions).find((p) => p.id === node.act.prediction);
    if (!prediction) continue;
    const outcome = predictOutcome(lesson.mech, prediction, { seed: opts.seed ?? 1 });
    out.push({
      id: `item.${node.id}`, node: node.id, kind: ITEM_KIND[node.kind], prediction: prediction.id, target: node.claim, facet: 'predict',
      choices: list(prediction.choices).map((c) => ({ id: c.id, label: strings[`${node.id}.choice.${c.id}`] ?? c.label })),
      key: outcome.correct, misconception: prediction.misconception ?? null, before: outcome.before, after: outcome.after,
    });
  }
  return out;
}

// ---- what a later session may ask (plan 3.11): the catalogue of this pattern's lessons ------------------
// FILL: a pattern whose derivations can be asked at other values passes `deriveCases` too (see a7-sampling).
/** The one right order of a rebuild, or null when the mechanism allows more than one (an order item has one key). */
function rightOrder(lesson, node) {
  const told = checkOwnWork(lesson, node.id, [], { reveal: true });
  return told.orders === 1 && Array.isArray(told.key) ? told.key : null;
}

/**
 * What a session may ask about this lesson: `[{ id, lesson, target, facet, itemTypes, specs, opens, hints, text }]`
 * (js/core/learn/catalog.js). A prediction's key is the mechanism's own outcome.
 */
export function catalogOf(lesson, opts = {}) {
  const keyed = new Map(itemsOf(lesson).map((i) => [i.node, i.key]));
  return buildCatalog(lesson, {
    predictKey: (node) => keyed.get(node.id) ?? null,
    rightOrder: (node) => rightOrder(lesson, node),
    // A mechanism may allow several orders: then any one of them is handed over with the pairs all of them meet.
    anyOrder: (node) => { const told = checkOwnWork(lesson, node.id, [], { reveal: true }); return Array.isArray(told.key) ? told.key : null; },
    orderPairs: (node) => orderEdges(lesson.mech, list(node.act?.items)),
    orderLabels: (node, lang) => Object.fromEntries(list(actData(lesson, node, lang).items).map((i) => [i.id, i.label])),
    // The parts a learner may be asked to name on the stage: the lesson's bodies, by the lesson's own names.
    labelParts: () => list(lesson.bodies).map((b) => ({ id: b.id, names: Object.fromEntries(['en', 'ru'].map((lang) => [lang, lesson.strings?.[lang]?.[`name.${b.id}`] ?? lesson.strings?.[lang]?.[`${b.id}.label`] ?? ''])) })),
  }, { all: opts.all === true });
}
