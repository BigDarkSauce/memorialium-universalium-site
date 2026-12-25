/**
 * The learner's own work on a lesson whose model is a sampling model: predict, rebuild the chain of
 * stages, carry the rule to a new case, follow a derivation. Pure.
 *
 * Every key is computed: a prediction by the kernel, an order from the stages' own dependence, a transfer
 * by evaluating the case's steps, a derivation step from its expression. Nothing here hands a key out
 * with a wrong answer.
 */
import { predictSample, stageEdges, STAGES } from '../sample/index.js';
import { deriveSteps, actData as mechActData, checkAct as mechCheckAct, actFaults as mechActFaults } from './act.js';
import { checkOrderBy, rightOrdersBy, startOrderBy, rightOrderBy } from './order.js';
import { sampleConfig } from './sample-run.js';

const list = (v) => (Array.isArray(v) ? v : []);
const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const isNum = (v) => typeof v === 'number' && Number.isFinite(v);
const fault = (code, id, message) => ({ code, id, message });
const KEY_FIELDS = Object.freeze(['key', 'correct', 'correctId', 'correctOrder', 'value', 'order', 'answer']);
const EPS = 1e-9;

const typeOf = (act) => (isObj(act) ? act.type ?? 'predict' : undefined);
const caseOf = (lesson, act) => list(lesson.cases).find((c) => c.id === act.case);
const nodeOf = (lesson, id) => list(lesson.reason?.nodes).find((n) => n.id === id);

function reader(lesson, lang) {
  const en = isObj(lesson.strings?.en) ? lesson.strings.en : {};
  const own = isObj(lesson.strings?.[lang]) ? lesson.strings[lang] : {};
  return (key, fallback = '') => (Object.hasOwn(own, key) ? own[key] : Object.hasOwn(en, key) ? en[key] : fallback);
}

/**
 * The answer to a transfer: evaluate the case's steps from its givens, and name the choice whose values
 * are the answer steps' values.
 * @returns {string|null} a choice id, or null when no choice (or more than one) carries the computed values
 * @throws {RangeError} when the lesson has no such case or a step cannot be evaluated
 */
export function caseKey(lesson, act) {
  const c = caseOf(lesson, act);
  if (!isObj(c)) throw new RangeError(`transfer: the lesson declares no case "${String(act?.case)}"`);
  const steps = new Map(deriveSteps(lesson, { given: c.given, steps: c.steps }).map((s) => [s.id, s.value]));
  const want = list(c.answer).map((id) => steps.get(id));
  if (want.length === 0 || want.some((v) => !isNum(v))) throw new RangeError(`transfer: the case "${c.id}" names no computed answer`);
  const hits = list(c.choices).filter((ch) => list(ch.values).length === want.length && want.every((v, i) => Math.abs(ch.values[i] - v) < EPS));
  return hits.length === 1 ? hits[0].id : null;
}

/** The computed outcome of a node's prediction. @returns {string|null} */
export function predictionKey(lesson, node) {
  const cfg = sampleConfig(lesson);
  const prediction = cfg.predictions.get(node?.act?.prediction);
  return prediction ? predictSample(cfg.compiled, prediction).correct : null;
}

/**
 * What the room shows for a node's own work, with no key in it (the shapes of act.js `actData`).
 * @returns {object|null} null for a prediction or a node that asks nothing
 */
export function sampleActData(lesson, node, lang = 'en', opts = {}) {
  const act = node?.act;
  const t = reader(lesson, lang);
  const base = { kind: act?.type, prompt: t(`${node?.id}.prompt`, t(`${node?.id}.body`)), hint: t(`${node?.id}.hint`) };
  if (act?.type === 'rebuild') return { ...base, items: startOrderBy(stageEdges(act.items), act.items, act.shown).map((id) => ({ id, label: t(`stage.${id}`, id) })) };
  if (act?.type === 'transfer') return { ...base, choices: list(act.choices).map((id) => ({ id, label: t(`${node.id}.choice.${id}`, id) })) };
  if (act?.type === 'derive') return mechActData(lesson, node, lang, opts);
  return null;
}

/**
 * Is the learner's answer right? The key is told only with a right answer or on `reveal`.
 * @param {string[]|string|number} answer an order of stage ids, a choice id, or the asked step's value
 * @returns {{ correct: boolean, firstWrongIndex?: number, hint: string }}
 * @throws {RangeError} for a node that asks nothing checkable
 */
export function checkSampleAct(lesson, nodeId, answer, opts = {}) {
  const node = nodeOf(lesson, nodeId);
  const act = node?.act;
  const hint = reader(lesson, opts.lang ?? 'en')(`${nodeId}.hint`);
  const tell = (correct) => correct || opts.reveal === true;
  const done = (correct, extra = {}, key = {}) => ({ correct, ...extra, ...(tell(correct) ? key : {}), hint: correct ? '' : hint });
  const type = typeOf(act);
  if (type === 'predict') {
    const correctId = predictionKey(lesson, node);
    return done(correctId !== null && answer === correctId, {}, { correctId });
  }
  if (type === 'rebuild') {
    const edges = stageEdges(act.items);
    const r = checkOrderBy(edges, act.items, answer);
    return done(r.correct, { firstWrongIndex: r.firstWrongIndex }, { key: rightOrderBy(edges, act.items), misplaced: r.misplaced, orders: rightOrdersBy(edges, act.items) });
  }
  if (type === 'transfer') {
    const correctId = caseKey(lesson, act);
    return done(typeof answer === 'string' && correctId !== null && answer === correctId, {}, { correctId });
  }
  if (type === 'derive') return mechCheckAct(lesson, nodeId, answer, opts);
  throw new RangeError(`node "${String(nodeId)}" asks nothing that can be checked`);
}

function caseFaults(lesson, node, bad) {
  const c = caseOf(lesson, node.act);
  const claims = new Set(list(lesson.know?.nodes).map((n) => n.id));
  if (!isObj(c) || !claims.has(c.claim)) return bad('a transfer names a case of the lesson, and the case the claim it applies');
  for (const [name, g] of Object.entries(isObj(c.given) ? c.given : {})) {
    if (!isNum(g?.value) || !claims.has(g.claim)) return bad(`the case's given "${name}" is not a number stated by a claim`);
  }
  if (list(c.choices).some((ch) => !isObj(ch) || typeof ch.id !== 'string' || !list(ch.values).every(isNum))) return bad('each choice of the case has an id and its values');
  const own = list(node.act.choices).slice().sort().join('|');
  if (own !== list(c.choices).map((ch) => ch.id).sort().join('|')) return bad('the node offers choices the case does not have');
  try { return caseKey(lesson, node.act) === null ? bad('exactly one choice must carry the computed answer') : []; } catch (e) { if (e instanceof RangeError) return bad(e.message); throw e; }
}

/** Faults in a node's act (code "lesson-act"). */
export function sampleActFaults(lesson, node) {
  const act = node.act;
  if (!isObj(act)) return [];
  const bad = (why) => [fault('lesson-act', node.id, `node "${node.id}": ${why}`)];
  const told = KEY_FIELDS.find((field) => Object.hasOwn(act, field));
  if (told) return bad(`an act may not carry its own answer ("${told}"); the key is computed from the model`);
  const type = typeOf(act);
  if (type === 'predict') {
    const prediction = list(lesson.model.predictions).find((p) => p.id === act.prediction);
    if (!prediction) return bad(`asks "${String(act.prediction)}", which the model does not compute`);
    const own = list(act.choices).slice().sort().join('|');
    return own === list(prediction.choices).map((c) => c.id).sort().join('|') ? [] : bad("offers choices the model's prediction does not have");
  }
  if (type === 'rebuild') {
    const items = list(act.items);
    if (items.length < 3 || new Set(items).size !== items.length || items.some((id) => !STAGES.includes(id))) return bad(`a rebuild orders three or more of the stages ${STAGES.join(', ')}`);
    const shown = list(act.shown);
    if (shown.length !== items.length || items.some((id) => !shown.includes(id))) return bad('a rebuild declares the order its items are shown in');
    return checkOrderBy(stageEdges(items), items, shown).correct ? bad('the items are shown already in a right order') : [];
  }
  if (type === 'transfer') return caseFaults(lesson, node, bad);
  if (type === 'derive') return mechActFaults(lesson, node);
  return bad(`unknown act "${String(act.type)}"`);
}
