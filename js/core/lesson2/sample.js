/**
 * A mu-lesson/2 lesson whose model is a sampling model (mu-sample/1): its structural check and its walk. Pure.
 *
 * Such a lesson has `model` where a mechanism lesson has `mech`, and `layers` (the things a figure shows:
 * the population, a sample, the pile of means ...) where that one has bodies. Everything else is the same
 * lesson: a knowledge subset, a reasoning graph, words in each language. The numeric gate is the same and
 * tighter: a numeral on a card is stated by a claim whose own words hold it, or is computed by the kernel
 * and equal to what the kernel gives at that node, on every path.
 */
import { compile, ExprError } from '../util/expr.js';
import { validateKnow } from '../know/index.js';
import { checkSample } from '../sample/index.js';
import { validateReason, indexReason } from '../reason/graph.js';
import { answer, commit } from '../reason/state.js';
import { stateAt } from '../reason/stage.js';
import { checkWords } from './words.js';
import { numeralsIn } from './text.js';
import { presentBefore } from './staging.js';
import { walkSituations } from './expect.js';
import { sampleConfig, settingAt, settingFault, holdsAt, computedAt, namesFor, SAMPLE_NAMES } from './sample-run.js';
import { sampleActFaults } from './sample-act.js';

const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const list = (v) => (Array.isArray(v) ? v : []);
const fault = (code, id, message) => ({ code, id, message });
const ID_PATTERN = /^[A-Za-z0-9_.-]+$/;
const FREE_NAMES = Object.freeze(['n']);
const MAX_VISITS_NOTE = 'the check stopped there';

function layerFaults(lesson) {
  const out = [];
  const seen = new Set();
  const ids = new Set(list(lesson.layers).map((l) => l?.id));
  for (const layer of list(lesson.layers)) {
    if (!isObj(layer) || typeof layer.id !== 'string' || !ID_PATTERN.test(layer.id) || seen.has(layer.id)) { out.push(fault('lesson-layer', String(layer?.id), `layer "${String(layer?.id)}" needs a plain id used once`)); continue; }
    seen.add(layer.id);
    if (layer.in !== undefined && (!ids.has(layer.in) || layer.in === layer.id)) out.push(fault('lesson-layer', layer.id, `layer "${layer.id}" rests on "${String(layer.in)}", which is not another layer`));
  }
  if (seen.size === 0) out.push(fault('lesson-layer', '', 'the lesson declares no layers: nothing could be shown'));
  return out;
}

/** Is every name the expression reads one the kernel computes, and is it a comparison when it must be? */
function exprFault(src, withBase, mustCompare) {
  if (typeof src !== 'string') return 'needs an expression';
  try {
    const c = compile(src);
    const known = namesFor(withBase);
    const unknown = c.vars.filter((v) => !known.has(v));
    if (unknown.length) return `the model has no "${unknown[0]}"`;
    if (mustCompare && !/[<>=!]|&&|\|\|/.test(src)) return 'an expectation is a comparison, true or false';
    return null;
  } catch (err) {
    if (!(err instanceof ExprError)) throw err;
    return err.message;
  }
}

function nodeFaults(node, lesson, ix, cfg, claims, layers) {
  const out = [];
  const bad = (code, why) => out.push(fault(code, node.id, `node "${node.id}": ${why}`));
  if (!claims.has(node.claim)) bad('lesson-claim', `cites "${String(node.claim)}", which is not a claim of this lesson`);
  if (node.lift !== undefined) bad('lesson-lift', 'a sampling figure never lifts; it is drawn flat');
  const here = presentBefore(ix, node.id);
  for (const id of list(node.introduces)) {
    if (!layers.has(id)) { bad('lesson-layer', `introduces "${String(id)}", which is not a layer`); continue; }
    if (here.has(id)) bad('lesson-layer', `introduces "${id}", which is already shown`);
    here.add(id);
  }
  for (const id of list(node.introduces)) {
    const rests = layers.get(id)?.in;
    if (rests !== undefined && !here.has(rests)) bad('lesson-layer', `"${id}" enters before "${rests}", which it rests on`);
  }
  for (const id of list(node.focus)) if (!here.has(id)) bad('lesson-layer', `looks at "${String(id)}", which is not shown then`);
  for (const id of list(node.readouts)) if (!SAMPLE_NAMES.includes(id)) bad('lesson-layer', `shows the readout "${String(id)}", which the model does not compute`);
  if (node.setting !== undefined) {
    const why = isObj(node.setting) ? settingFault(cfg, node.setting) : 'a setting is an object';
    if (why) bad('lesson-setting', why);
  }
  for (const name of list(node.free)) if (!FREE_NAMES.includes(name)) bad('lesson-setting', `frees "${String(name)}"; the learner may set: ${FREE_NAMES.join(', ')}`);
  out.push(...sampleActFaults(lesson, node));
  for (const e of node.expect === undefined ? [] : Array.isArray(node.expect) ? node.expect : [null]) {
    const why = !isObj(e) ? 'expect is a list of expectations' : exprFault(e.expr, isObj(e.base), true)
      ?? (e.committed === true && !isObj(node.act) ? 'committed needs a node that asks something' : null)
      ?? [e.at, e.base].filter((x) => x !== undefined).map((x) => (isObj(x) ? settingFault(cfg, x) : 'a setting is an object')).find(Boolean) ?? null;
    if (why) bad('lesson-expect-form', `expectation "${String(e?.expr)}": ${why}`);
  }
  return out;
}

/** A declared number is stated by a claim whose own words hold that numeral, or names what the kernel computes. */
function numberFormFaults(node, lesson, cfg) {
  const out = [];
  const known = new Map(list(lesson.know.nodes).map((n) => [n.id, n]));
  for (const num of list(node.numbers)) {
    const bad = (why) => out.push(fault('lesson-number', node.id, `node "${node.id}", number ${String(num?.value)}: ${why}`));
    if (!isObj(num) || typeof num.value !== 'number') { bad('needs a value'); continue; }
    if (num.stated !== undefined) {
      const claim = known.get(num.stated);
      const said = numeralsIn(`${claim?.quote ?? ''} ${claim?.name ?? ''}`);
      if (!claim) bad(`"${String(num.stated)}" is not a claim of this lesson`);
      else if (!said.includes(num.value)) bad(`the claim "${num.stated}" does not hold this number in its own words`);
      continue;
    }
    const why = exprFault(num.computed, isObj(num.base), false)
      ?? [num.at, num.base].filter((x) => x !== undefined).map((x) => (isObj(x) ? settingFault(cfg, x) : 'a setting is an object')).find(Boolean) ?? null;
    if (why) bad(why);
  }
  return out;
}

/**
 * @param {object} lesson a mu-lesson/2 lesson with `model.format` "mu-sample/1"
 * @param {{ sourceText?: string }} opts @param {(lesson: object, opts: object) => object[]} sourceFaults the lesson's source check
 * @returns {{ code: string, id: string, message: string }[]} never throws for a lesson's content
 */
export function validateSampleLesson(lesson, opts, sourceFaults) {
  const knowFaults = validateKnow(lesson.know);
  const reasonFaults = validateReason(lesson.reason);
  const claims = new Set(list(lesson.know.nodes).filter((n) => n?.type === 'claim').map((n) => n.id));
  const modelFaults = checkSample(lesson.model, { claims });
  const inner = [...knowFaults, ...modelFaults, ...reasonFaults, ...sourceFaults(lesson, opts)];
  if (reasonFaults.length || modelFaults.length) return inner;
  try {
    const cfg = sampleConfig(lesson);
    const ix = indexReason(lesson.reason);
    const layers = new Map(list(lesson.layers).filter(isObj).map((l) => [l.id, l]));
    const out = [...inner, ...layerFaults(lesson)];
    if (lesson.mech !== undefined) out.push(fault('lesson-format', '', 'a lesson has one model: a mechanism or a sampling model, not both'));
    for (const q of list(lesson.reason.questions)) if (q.initial !== undefined) out.push(fault('lesson-initial', q.id, `question "${q.id}": a sampling model starts from nothing drawn; it takes no starting condition`));
    for (const node of list(lesson.reason.nodes)) out.push(...nodeFaults(node, lesson, ix, cfg, claims, layers), ...numberFormFaults(node, lesson, cfg));
    const words = checkWords(lesson, ix, { observables: { has: (x) => typeof x === 'string' && x !== '' }, bodies: [...layers.values()], itemPrefix: 'stage' });
    return [...out, ...words];
  } catch (e) {
    return [...inner, fault('lesson-run', '', `the lesson's model could not be run: ${String(e?.message ?? e).slice(0, 160)}`)];
  }
}

/**
 * The slow half: walk every situation the graph allows and report each card statement (`expect`) and each
 * computed number (`numbers`) the kernel contradicts there.
 * @param {object} lesson a lesson validateSampleLesson accepts
 * @returns {{ code: string, id: string, message: string }[]} codes lesson-expect, lesson-number, lesson-expect-bound
 */
export function walkSampleExpectations(lesson) {
  const cfg = sampleConfig(lesson);
  const graph = lesson.reason;
  const ix = indexReason(graph);
  const out = [];
  const reported = new Set();
  const report = (code, node, what, path) => {
    const key = `${code}|${node.id}|${what}`;
    if (reported.has(key)) return;
    reported.add(key);
    out.push(fault(code, node.id, `node "${node.id}" ${what}, and the model disagrees on the path ${path.join(' > ')}`));
  };
  const judge = (node, setting, committed, path) => {
    for (const e of list(node.expect).filter((x) => (x.committed === true) === committed)) if (!holdsAt(cfg, setting, e)) report('lesson-expect', node, `says "${e.expr}"`, path);
    for (const num of list(node.numbers).filter((x) => x.computed !== undefined && (x.committed === true) === committed)) {
      const got = computedAt(cfg, setting, num);
      if (got !== num.value) report('lesson-number', node, `states ${num.value} for "${num.computed}" (the kernel gives ${got})`, path);
    }
  };
  for (const q of list(graph.questions)) {
    const visit = (state, carry, path) => {
      const s = stateAt(lesson, state.questions[q.id]);
      const node = ix.node(s.card.node);
      judge(node, settingAt(cfg, s), false, path);
      if (!isObj(node.act)) return { state, carry };
      const after = commit(graph, answer(graph, state, node.id, list(node.act.choices)[0] ?? '0'), node.id, { correct: true });
      judge(node, settingAt(cfg, stateAt(lesson, after.questions[q.id])), true, path);
      return { state: after, carry };
    };
    if (!walkSituations(graph, q.id, visit)) out.push(fault('lesson-expect-bound', q.id, `question "${q.id}" has too many reveal steps; ${MAX_VISITS_NOTE}`));
  }
  return out;
}
