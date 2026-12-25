/**
 * Pattern A7, file 5: ITEMS. The questions this pattern can ask and how each is keyed; the learner's own
 * work at a node. Every key is computed by the kernel or from the case's steps; none is typed in. Pure.
 */
import { actData, checkAct as checkOwnWork, predictionKey, deriveSteps } from '../../core/lesson2/index.js';
import { buildCatalog } from '../../core/learn/catalog.js';

const OWN_WORK = Object.freeze(['rebuild', 'transfer', 'derive']);
const ITEM_KIND = Object.freeze({ predict: 'predict', break: 'diagnose' });
const list = (v) => (Array.isArray(v) ? v : []);
const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);

/**
 * The own work of the node shown now, for the room: { node, kind, prompt, hint, ... } with no key in it,
 * plus what the learner has done so far. Null when the node asks for a prediction or for nothing.
 * @param {object} s the core's stateAt result
 */
export function actOf(lesson, s, lang = 'en') {
  const node = list(lesson.reason?.nodes).find((n) => n.id === s?.card?.node);
  if (!node || !OWN_WORK.includes(node.act?.type)) return null;
  const done = s.card.act?.committed === true;
  return { node: node.id, ...actData(lesson, node, lang, { answered: done }), picked: s.card.act?.picked ?? null, committed: done, attempts: s.card.act?.attempts ?? 0 };
}

/**
 * Is this answer right? The room commits what this returns and holds no key itself.
 * @param {string[]|string|number} answer a choice id (predict, transfer), an order of stage ids (rebuild), a number (derive)
 * @returns {{ correct: boolean, firstWrongIndex?: number, hint: string }}
 */
export const checkAct = (lesson, compiled, nodeId, answer, opts = {}) => checkOwnWork(lesson, nodeId, answer, opts);

/**
 * @returns {{ id: string, node: string, kind: string, prediction: string, target: string, facet: string,
 *   choices: { id: string, label: string }[], key: string|null, misconception: string|null }[]}
 */
export function itemsOf(lesson, opts = {}) {
  const strings = lesson.strings?.[opts.lang ?? 'en'] ?? lesson.strings?.en ?? {};
  const out = [];
  for (const node of list(lesson.reason?.nodes)) {
    if (!isObj(node.act) || (node.act.type ?? 'predict') !== 'predict' || !Object.hasOwn(ITEM_KIND, node.kind)) continue;
    const prediction = list(lesson.model?.predictions).find((p) => p.id === node.act.prediction);
    if (!prediction) continue;
    out.push({
      id: `item.${node.id}`, node: node.id, kind: ITEM_KIND[node.kind], prediction: prediction.id, target: node.claim, facet: 'predict',
      choices: list(prediction.choices).map((c) => ({ id: c.id, label: strings[`${node.id}.choice.${c.id}`] ?? c.id })),
      key: predictionKey(lesson, node), misconception: prediction.misconception ?? null,
    });
  }
  return out;
}

// ---- what a later session may ask (plan 3.11): the catalogue of this pattern's lessons ------------------
// A derivation is asked again at other values. Which values is fixed here, by the given's name: a sample
// size is another perfect square, a spread or a wanted error another multiple, a mean a shifted one. The
// answer at those values is computed by the node's own steps; a case that does not come out to two
// decimals is not offered. The lesson's own values are never among the cases.
const SIZES = Object.freeze([4, 9, 16, 25, 36, 49, 64, 100]);
const SCALES = Object.freeze([2, 1.5, 0.5, 3, 2, 1.5]);
const SHIFTS = Object.freeze([5, -4, 10, -7, 3, 8]);
const CASES_PER_NODE = 6;
// The lesson's own word for each given a case shows. A given with no entry here is kept at the lesson's value.
const GIVEN_LABEL = Object.freeze({ sigma: 'obs.sigma', n: 'obs.n', mean: 'obs.sample_mean', target: 'obs.se_rule' });
const VARY = Object.freeze({
  n: (v, i) => SIZES.filter((s) => s !== v)[i % (SIZES.length - 1)],
  sigma: (v, i) => v * SCALES[i % SCALES.length],
  target: (v, i) => v * SCALES[i % SCALES.length],
  mean: (v, i) => v + SHIFTS[i % SHIFTS.length],
});
const tidy = (v) => Math.abs(v * 100 - Math.round(v * 100)) < 1e-6;

function deriveCases(lesson, node) {
  const given = isObj(node.act.given) ? node.act.given : {};
  const names = Object.keys(given).filter((name) => Object.hasOwn(VARY, name) && typeof given[name].value === 'number');
  if (!names.length || names.some((name) => typeof lesson.strings?.en?.[GIVEN_LABEL[name]] !== 'string')) return [];
  const out = [];
  for (let i = 0; i < CASES_PER_NODE; i += 1) {
    const values = Object.fromEntries(names.map((name) => [name, VARY[name](given[name].value, i)]));
    const withValues = Object.fromEntries(Object.entries(given).map(([name, g]) => [name, Object.hasOwn(values, name) ? { ...g, value: values[name] } : g]));
    let asked;
    try { asked = deriveSteps(lesson, { given: withValues, steps: node.act.steps }).find((s) => s.ask); } catch (e) { if (e instanceof RangeError) continue; throw e; }
    if (!asked || !tidy(asked.value) || Object.values(values).some((v) => !tidy(v) || v <= 0)) continue;
    out.push({ id: `v${i + 1}`, given: values, answer: Math.round(asked.value * 100) / 100, tolerance: asked.ask.tolerance ?? 0 });
  }
  return out;
}

/** The one right order of a rebuild, or null when the model allows more than one (an order item has one key). */
function rightOrder(lesson, node) {
  const told = checkOwnWork(lesson, node.id, [], { reveal: true });
  return told.orders === 1 && Array.isArray(told.key) ? told.key : null;
}

/**
 * What a session may ask about this lesson: `[{ id, lesson, target, facet, itemTypes, specs, opens, hints, text }]`
 * (js/core/learn/catalog.js). Every key is the kernel's or the node's own steps'.
 */
export function catalogOf(lesson, opts = {}) {
  return buildCatalog(lesson, {
    predictKey: (node) => predictionKey(lesson, node),
    rightOrder: (node) => rightOrder(lesson, node),
    orderLabels: (node, lang) => Object.fromEntries(list(actData(lesson, node, lang).items).map((i) => [i.id, i.label])),
    deriveCases: (node) => deriveCases(lesson, node),
    givenLabel: (name) => GIVEN_LABEL[name],
    // The parts a learner may be asked to name on the figure: the lesson's layers, by the lesson's own words.
    labelParts: () => list(lesson.layers).map((l) => ({ id: l.id, names: Object.fromEntries(['en', 'ru'].map((lang) => [lang, lesson.strings?.[lang]?.[`layer.${l.id}`] ?? ''])) })),
  }, { all: opts.all === true });
}
