// validateLesson: the gate every authored lesson passes before a learner sees it.
// Order: shape (from schema.js) -> identity and references -> lesson grammar and prediction ->
// claims against the document -> every instrument through the checker -> banned content.
// Faults are plain data with a path and a code; where a repair needs no judgement the fault
// carries it (see fix.js). Nothing here throws on bad input.

import { LESSON, GRAMMARS, LIMITS, instrumentSchema, KINDS } from './schema.js';
import { checkShape, faultAt, isPlainObject, pathText } from './shape.js';
import { checkAnchor } from './anchor.js';
import { checkComputed } from './computed.js';
import { check, mutationScore } from '../check/index.js';
import { compileVar, accepts, domainText } from '../check/chart-model.js';
import { validateScene } from '../scene/validate.js';
import { PROPS as SCENE_PROPS } from '../scene/registry.js';
import { numeralsIn } from '../scene/numerals.js';
import { completeLinks } from './scene-links.js';
import { sceneDisagreements } from './scene-agree.js';
import { rateBesideTotal } from './scene-readouts.js';

export { validateCourse } from './course.js';
export { applyFixes, fixLesson } from './fix.js';

const list = (v) => (Array.isArray(v) ? v : []);
// a link ends before trailing punctuation, so "see www.site.org/a." keeps its full stop
const TAIL = String.raw`[^\s<>"')\]]*[^\s<>"')\].,;:!?]`;
const URLISH = new RegExp(String.raw`\bhttps?:\/\/${TAIL}|\bwww\.[a-z0-9-]+\.${TAIL}|\bdoi:\s*${TAIL}|\b10\.\d{4,9}\/${TAIL}`, 'giu');

/** Report ids used twice in one list. @returns {Map<string, number>} id -> index of first use */
function uniqueIds(items, at, what, faults) {
  const seen = new Map();
  list(items).forEach((item, i) => {
    if (!isPlainObject(item) || typeof item.id !== 'string') return;
    if (seen.has(item.id)) faults.push(faultAt([...at, i, 'id'], 'id-duplicate', `${what} id "${item.id}" is used twice`));
    else seen.set(item.id, i);
  });
  return seen;
}

/** What a view may point at in an instrument, and which names it may set. */
function surface(inst) {
  const ids = (items) => list(items).map((x) => x?.id).filter((x) => typeof x === 'string');
  const elements = new Set([...ids(inst.nodes), ...ids(inst.edges), ...ids(inst.groups), ...ids(inst.parts), ...ids(inst.ops), ...ids(inst.fns), ...ids(inst.readings), ...ids(inst.breaks), ...ids(inst.marks), ...ids(inst.props)]);
  const vars = new Map();
  const scratch = [];
  for (const [name, def] of Object.entries(isPlainObject(inst.vars) ? inst.vars : {})) vars.set(name, compileVar(name, def, '', scratch));
  const free = new Set();
  if (inst.kind === 'plot' && typeof inst.x?.var === 'string') free.add(inst.x.var);
  if (inst.kind === 'statechart') free.add('state');
  if (inst.kind === 'causal') for (const id of ids(inst.nodes)) if (!vars.has(id)) free.add(id);
  if (inst.kind === 'bench') {
    free.add('power');
    for (const p of list(inst.parts)) {
      if (!isPlainObject(p)) continue;
      free.add(`${p.id}.placed`);
      if (isPlainObject(p.orient)) vars.set(`${p.id}.orient`, { type: 'enum', values: list(p.orient.options), index: new Map(list(p.orient.options).map((o, i) => [o, i])) });
      for (const [name, def] of Object.entries(isPlainObject(p.params) ? p.params : {})) vars.set(`${p.id}.${name}`, compileVar(name, def, '', scratch));
    }
  }
  const path = inst.kind === 'bench' ? new Set(ids(inst.ops)) : new Set(ids(inst.edges));
  return { elements, vars, free, path, popable: isPlainObject(inst.depth) || inst.kind === 'bench' };
}

/** A set of values, in a view or in a computed answer, names only what the instrument declares, inside its range. */
function checkSet(set, at, inst, s, who, fixable, faults) {
  for (const [name, value] of Object.entries(isPlainObject(set) ? set : {})) {
    const v = s.vars.get(name);
    if (v === undefined && !s.free.has(name)) { faults.push(faultAt([...at, 'set', name], 'view-var', `${who} sets "${name}", which instrument "${inst.id}" does not declare`, fixable ? { op: 'delete', at: [...at, 'set', name] } : undefined)); continue; }
    if (v && !accepts(v, value)) faults.push(faultAt([...at, 'set', name], 'view-value', `${who} sets ${name} = ${JSON.stringify(value)}, outside ${domainText(v)}`));
  }
}

/** One question against its instrument: the answer index, the numbers (computed.js), and what computed.set may set. */
function checkQuestion(ask, at, inst, faults, claims, view = {}, step = null) {
  checkAsk(ask, at, faults);
  if (inst && isPlainObject(ask) && isPlainObject(ask.computed)) checkSet(ask.computed.set, [...at, 'computed'], inst, surface(inst), 'The computed answer', false, faults);
  checkComputed(ask, at, inst, faults, view, claims, step);
}

function checkView(view, at, inst, faults) {
  if (!isPlainObject(view)) return;
  const s = surface(inst);
  const missing = (id, where, fixable) => faults.push(faultAt(where, 'ref-missing', `"${id}" is not in instrument "${inst.id}"`, fixable ? { op: 'delete', at: where } : undefined));
  list(view.focus).forEach((id, i) => { if (!s.elements.has(id)) missing(id, [...at, 'focus', i], true); });
  if (Array.isArray(view.reveal)) view.reveal.forEach((id, i) => { if (!s.elements.has(id)) missing(id, [...at, 'reveal', i], true); });
  list(view.mark).forEach((m, i) => { if (isPlainObject(m) && !s.elements.has(m.id)) missing(m.id, [...at, 'mark', i], true); });
  const steps = Array.from(isPlainObject(view.play) ? list(view.play.path) : []); // dense, so a hole is an unknown id
  steps.forEach((id, i) => { if (!s.path.has(id)) missing(id, [...at, 'play', 'path', i], false); });
  if (inst.kind !== 'bench' && steps.every((id) => s.path.has(id))) {
    const edge = new Map(list(inst.edges).filter(isPlainObject).map((e) => [e.id, e]));
    for (let i = 1; i < steps.length; i += 1) {
      if (edge.get(steps[i - 1]).to !== edge.get(steps[i]).from) { faults.push(faultAt([...at, 'play', 'path', i], 'path-broken', `"${steps[i]}" does not start where "${steps[i - 1]}" ends, so the path cannot be played`)); break; }
    }
  }
  checkSet(view.set, at, inst, s, 'View', true, faults);
  if (view.pop === 1 && !s.popable) faults.push(faultAt([...at, 'pop'], 'pop-without-depth', `Instrument "${inst.id}" declares no depth, so it has no pop-out`, { op: 'set', at: [...at, 'pop'], value: 0 }));
}

function checkAsk(ask, at, faults) {
  if (!isPlainObject(ask) || !Array.isArray(ask.options) || !Number.isInteger(ask.answer)) return;
  if (ask.answer >= ask.options.length) faults.push(faultAt([...at, 'answer'], 'ask-answer', `answer is ${ask.answer}, but there are only ${ask.options.length} options (the first is 0)`));
  const texts = ask.options.map((o) => (isPlainObject(o) && typeof o.text === 'string' ? o.text.trim().toLowerCase() : null));
  texts.forEach((t, i) => { if (t !== null && texts.indexOf(t) !== i) faults.push(faultAt([...at, 'options', i, 'text'], 'ask-duplicate', 'Two options say the same thing')); });
}

function checkSteps(lesson, instruments, claimIds, faults) {
  const steps = list(lesson.steps);
  const stepIds = uniqueIds(steps, ['steps'], 'Step', faults);
  const grammar = Object.hasOwn(GRAMMARS, lesson.grammar) ? GRAMMARS[lesson.grammar] : null;
  const shown = new Set();
  steps.forEach((step, i) => {
    if (!isPlainObject(step)) return;
    const at = ['steps', i];
    if (grammar && typeof step.phase === 'string' && !grammar.phases.includes(step.phase)) faults.push(faultAt([...at, 'phase'], 'phase-unknown', `"${step.phase}" is not a phase of the ${lesson.grammar} grammar (${grammar.phases.join(', ')})`));
    const inst = isPlainObject(step.show) ? instruments.get(step.show.ref) : undefined;
    if (isPlainObject(step.show) && typeof step.show.ref === 'string' && !inst) faults.push(faultAt([...at, 'show', 'ref'], 'ref-missing', `Step "${step.id}" shows instrument "${step.show.ref}", which the lesson does not have`));
    if (inst) {
      shown.add(inst.id);
      checkView(step.show.view, [...at, 'show', 'view'], inst, faults);
      for (const side of ['misconception', 'corrected']) if (isPlainObject(step.contrast?.[side])) checkView(step.contrast[side].view, [...at, 'contrast', side, 'view'], inst, faults);
    }
    checkQuestion(step.ask, [...at, 'ask'], inst, faults, lesson.claims, isPlainObject(step.show?.view) ? step.show.view : {}, { later: viewsToReveal(steps, i) });
    if (Array.isArray(step.claims) && step.claims.length === 0) faults.push(faultAt([...at, 'claims'], 'step-unsourced', `Step "${step.id}" cites no claim. What a step says must be traceable: cite the document claims it rests on, or add a claim with basis "author" for what is the lesson's own and cite that`));
    list(step.claims).forEach((id, k) => { if (!claimIds.has(id)) faults.push(faultAt([...at, 'claims', k], 'ref-missing', `Step "${step.id}" cites claim "${id}", which the lesson does not have`, { op: 'delete', at: [...at, 'claims', k] })); });
  });
  if (grammar) {
    const used = new Set(steps.map((s) => s?.phase));
    for (const phase of grammar.starred) if (!used.has(phase)) faults.push(faultAt(['steps'], 'phase-missing', `A ${lesson.grammar} lesson needs a step in phase "${phase}"`));
  }
  if (isPlainObject(lesson.hook) && typeof lesson.hook.resolvedIn === 'string' && !stepIds.has(lesson.hook.resolvedIn)) faults.push(faultAt(['hook', 'resolvedIn'], 'hook-unresolved', `hook.resolvedIn names step "${lesson.hook.resolvedIn}", which does not exist`));
  for (const [id, inst] of instruments) if (!shown.has(id) && inst.kind !== 'scene') faults.push(faultAt(['instruments', inst.index], 'instrument-unused', `No step shows instrument "${id}"`));
  checkPredictions(steps, faults);
}

/** The views of the steps after step i on the same instrument, up to and including the first that reveals. */
function viewsToReveal(steps, i) {
  const out = [];
  for (const s of steps.slice(i + 1)) {
    if (!isPlainObject(s)) continue;
    if (isPlainObject(s.show) && s.show.ref === steps[i].show?.ref && isPlainObject(s.show.view)) out.push(s.show.view);
    if (typeof s.reveal === 'string') break;
  }
  return out;
}

/** Prediction before reveal: a predict step commits the learner before a later step reveals. */
function checkPredictions(steps, faults) {
  let any = false;
  let early = false;
  const somePredict = steps.some((s) => isPlainObject(s) && isPlainObject(s.ask) && s.ask.kind === 'predict'); // none at all is predict-missing
  steps.forEach((step, i) => {
    if (!isPlainObject(step)) return;
    const predicts = isPlainObject(step.ask) && step.ask.kind === 'predict';
    if (somePredict && !any && !predicts && !early && typeof step.reveal === 'string') {
      early = true; // reported once: the first reveal is the one the learner meets unprepared
      faults.push(faultAt(['steps', i, 'reveal'], 'reveal-before-predict', `Step "${step.id}" reveals (${step.reveal}) before any step has asked for a prediction; the learner must commit to an answer first, so move a predict step ahead of it`));
    }
    if (step.phase === 'prediction' && !predicts) faults.push(faultAt(['steps', i, 'ask'], 'predict-phase', `Step "${step.id}" is in the prediction phase, so it needs an ask of kind "predict"`));
    if (!predicts) return;
    any = true;
    if (step.ask.confidence !== true) faults.push(faultAt(['steps', i, 'ask', 'confidence'], 'predict-confidence', 'A prediction also asks how sure the learner is: confidence must be true', { op: 'set', at: ['steps', i, 'ask', 'confidence'], value: true }));
    if (step.reveal !== undefined && step.reveal !== null) faults.push(faultAt(['steps', i, 'reveal'], 'predict-reveals', `Step "${step.id}" asks for a prediction and reveals in the same step; the reveal belongs to a later step`));
    if (!steps.slice(i + 1).some((s) => isPlainObject(s) && typeof s.reveal === 'string')) faults.push(faultAt(['steps', i], 'predict-no-reveal', `Step "${step.id}" asks for a prediction, but no later step has a reveal that answers it`));
  });
  if (!any && steps.length > 0) faults.push(faultAt(['steps'], 'predict-missing', 'No step asks the learner to predict; at least one ask of kind "predict" must come before a reveal'));
}

function checkClaims(lesson, ctx, faults) {
  const claims = list(lesson.claims);
  claims.forEach((claim, i) => {
    if (!isPlainObject(claim)) return;
    const at = ['claims', i];
    if (claim.basis === 'document') {
      if (!isPlainObject(claim.anchor)) { faults.push(faultAt([...at, 'anchor'], 'anchor-missing', `Claim "${claim.id}" rests on the document, so it needs anchor { block, loc, quote }`)); return; }
      if (ctx.source) checkAnchor(claim, at, ctx.source, faults);
    }
    if (claim.basis === 'outside' && list(claim.ext).length === 0) faults.push(faultAt([...at, 'ext'], 'ext-missing', `Claim "${claim.id}" rests on outside sources, so ext must list their record ids`));
    if (ctx.ext) list(claim.ext).forEach((id, k) => { if (!ctx.ext.has(id)) faults.push(faultAt([...at, 'ext', k], 'ref-missing', `Claim "${claim.id}" cites external record "${id}", which the course does not hold`)); });
  });
  if (!ctx.source && claims.some((c) => c?.basis === 'document')) faults.push(faultAt(['claims'], 'source-missing', 'Claims quote the document, but no SourceDoc was supplied, so the quotes could not be verified'));
  // like a quote without its document, an outside claim without the course's records proves nothing
  if (!ctx.ext && claims.some((c) => c?.basis === 'outside' && list(c.ext).length > 0)) faults.push(faultAt(['claims'], 'ext-unverified', 'Claims rest on outside records, but the course\'s records were not supplied, so they could not be verified'));
  if (!ctx.capstone && claims.length > 0 && !claims.some((c) => c?.basis === 'document')) faults.push(faultAt(['claims'], 'claims-unanchored', 'No claim quotes the document. A lesson of a unit needs at least one claim with basis "document" and an anchor; a lesson made only of the author\'s own statements is not a lesson of this text'));
}

function checkInstrument(inst, i, claimIds, ctx, faults) {
  const at = ['instruments', i];
  if (!isPlainObject(inst)) { faults.push(faultAt(at, 'type', 'An instrument must be an object')); return; }
  if (inst.kind === 'scene') return; // reported by checkScene: a scene lives in lesson.scene
  const schema = instrumentSchema(inst.kind);
  if (!schema) { faults.push(faultAt([...at, 'kind'], 'kind-unknown', `Unknown instrument kind ${JSON.stringify(inst.kind)}; expected one of ${KINDS.join(', ')}`)); return; }
  const before = faults.length;
  checkShape(inst, schema, at, faults);
  checkQuestion(inst.epistemic?.check, [...at, 'epistemic', 'check'], inst, faults, ctx.claims);
  const cited = (ids, where, owner) => list(ids).forEach((id, c) => { if (!claimIds.has(id)) faults.push(faultAt([...where, c], 'ref-missing', `${owner} cites claim "${id}", which the lesson does not have`, { op: 'delete', at: [...where, c] })); });
  const sourced = (name, def, where) => {
    if (!isPlainObject(def)) return;
    if (typeof def.claim === 'string' && !claimIds.has(def.claim)) { faults.push(faultAt([...where, 'claim'], 'ref-missing', `Variable "${name}" cites claim "${def.claim}", which the lesson does not have`, { op: 'delete', at: [...where, 'claim'] })); return; }
    if (def.source !== 'document' && def.source !== 'outside') return;
    const basis = typeof def.claim === 'string' ? list(ctx.claims)[claimIds.get(def.claim)]?.basis : undefined;
    if (basis !== def.source) faults.push(faultAt([...where, 'claim'], 'var-unsourced', `Variable "${name}" is marked source "${def.source}"${basis ? `, but its claim "${def.claim}" has basis "${basis}"` : ' but names no claim'}; name the ${def.source} claim that states its value, or mark it "illustrative"`));
  };
  list(inst.parts).forEach((p, k) => {
    if (!isPlainObject(p)) return;
    for (const field of ['exercise', 'check']) checkQuestion(p[field], [...at, 'parts', k, field], inst, faults, ctx.claims);
    cited(p.claims, [...at, 'parts', k, 'claims'], `Part "${p.id}"`);
    for (const [name, def] of Object.entries(isPlainObject(p.params) ? p.params : {})) sourced(`${p.id}.${name}`, def, [...at, 'parts', k, 'params', name]);
  });
  list(inst.breaks).forEach((b, k) => { if (isPlainObject(b) && inst.kind === 'bench') cited(b.claims, [...at, 'breaks', k, 'claims'], `Break "${b.id}"`); });
  const groups = new Set(list(inst.groups).map((g) => g?.id));
  list(inst.nodes).forEach((n, k) => {
    if (!isPlainObject(n)) return;
    if (typeof n.group === 'string' && !groups.has(n.group)) faults.push(faultAt([...at, 'nodes', k, 'group'], 'ref-missing', `Node "${n.id}" is in group "${n.group}", which is not declared in groups`));
    list(n.claims).forEach((id, c) => { if (!claimIds.has(id)) faults.push(faultAt([...at, 'nodes', k, 'claims', c], 'ref-missing', `Node "${n.id}" cites claim "${id}", which the lesson does not have`, { op: 'delete', at: [...at, 'nodes', k, 'claims', c] })); });
  });
  for (const [name, def] of Object.entries(isPlainObject(inst.vars) ? inst.vars : {})) sourced(name, def, [...at, 'vars', name]);
  if (isPlainObject(inst.depth) && typeof inst.depth.by === 'string') {
    const by = inst.depth.by;
    const ok = by === 'level' || (by === 'group' && groups.size > 0) || (by === 'side' && inst.kind === 'analogy') || (by.startsWith('var:') && isPlainObject(inst.vars) && Object.hasOwn(inst.vars, by.slice(4)));
    if (!ok) faults.push(faultAt([...at, 'depth', 'by'], 'depth-by', `depth.by is "${by}"; use "level", "group" (with groups declared), "side" (analogy) or "var:<a declared variable>"`));
  }
  // The engine's verdict. Shape faults of kinds the checker also reports are not repeated.
  const report = check(inst, ctx.bound ? { bound: ctx.bound } : {});
  const known = new Set(faults.slice(before).map((f) => f.path));
  for (const f of report.faults) {
    const path = f.path === '' ? pathText(at) : `${pathText(at)}.${f.path}`;
    if (!known.has(path)) faults.push({ path, code: f.code, message: f.message, fixable: false, ...(f.trace ? { trace: f.trace } : {}) });
  }
  if (inst.kind === 'statechart') checkChartBudget(inst, report, at, faults);
}

function checkChartBudget(inst, report, at, faults) {
  const lim = LIMITS.statechart;
  const vars = isPlainObject(inst.vars) ? Object.keys(inst.vars).length : 0;
  if (vars > lim.vars) faults.push(faultAt([...at, 'vars'], 'limit', `A lesson chart may have at most ${lim.vars} variables; this one has ${vars}`));
  if (report.stats.configurations > lim.configurations) faults.push(faultAt(at, 'limit', `The chart has ${report.stats.configurations} reachable configurations; a lesson chart may have at most ${lim.configurations}. Shrink the variable ranges`));
  if (!report.ok || list(inst.edges).length === 0) return;
  const score = mutationScore(inst);
  if (score.total > 0 && score.score < LIMITS.mutationScore) {
    faults.push(faultAt([...at, 'props'], 'mutation-weak', `Only ${score.killed} of ${score.total} single-edit mutants are noticed by the checks; add props that would fail if the chart were wrong. Unnoticed: ${score.survivors.slice(0, 6).map((s) => s.id).join(', ')}. If the chart has no guards or variables and several ways into each state, no prop can notice a missing edge: change the instrument's kind to process or causal instead`));
  }
}

/** Find URL-like or DOI-like text in any string of the lesson. */
function checkBanned(value, at, faults) {
  if (typeof value === 'string') {
    const hits = value.match(URLISH);
    if (!hits) return;
    const cleaned = value.replace(URLISH, '').replace(/\(\s*\)|\[\s*\]/g, '').replace(/\s{2,}/g, ' ').replace(/\s+([.,;:!?])/g, '$1').trim();
    faults.push(faultAt(at, 'url', `Contains ${hits.map((h) => `"${h}"`).join(', ')}; links and DOIs live only in external records, never in lesson text`, cleaned.length >= 3 ? { op: 'set', at, value: cleaned } : undefined));
    return;
  }
  if (Array.isArray(value)) { value.forEach((item, i) => checkBanned(item, [...at, i], faults)); return; }
  if (isPlainObject(value)) for (const [k, v] of Object.entries(value)) checkBanned(v, [...at, k], faults);
}

export const SCENE_FORMAT = 'mu-scene/1';

/** "actors[2].p.size" -> ["actors", 2, "p", "size"]: a scene fault's path as lesson path segments. */
function segmentsOf(path) {
  return String(path).split('.').flatMap((part) => {
    const m = /^([^[\]]*)((?:\[\d+\])*)$/.exec(part);
    if (!m) return [part];
    return [...(m[1] === '' ? [] : [m[1]]), ...[...m[2].matchAll(/\[(\d+)\]/g)].map((x) => Number(x[1]))];
  });
}

/**
 * The lesson's scene (lesson.scene, mu-scene/1) through validateScene, with what only the lesson
 * knows: its step ids, claim ids, diagram nodes, the sentence of each step and the numbers its
 * document claims quote. Scene faults keep their codes; their paths
 * are moved under "scene". A scene among the instruments is reported, not judged: one place only.
 * @param {object} lesson
 * @param {{ props?: Record<string, object> | string[] }} ctx props narrows the prop registry to the props that are built
 */
function checkScene(lesson, ctx, faults) {
  list(lesson.instruments).forEach((inst, i) => {
    if (isPlainObject(inst) && inst.kind === 'scene') faults.push(faultAt(['instruments', i], 'scene-misplaced', 'A scene is not listed among the instruments: it goes in the lesson field "scene" (one per lesson), and the diagram instruments stay here'));
  });
  const scene = lesson.scene;
  if (scene === undefined || scene === null) return;
  const at = ['scene'];
  if (!isPlainObject(scene)) { faults.push(faultAt(at, 'type', 'scene must be an object (mu-scene/1)')); return; }
  if (scene.format !== SCENE_FORMAT) faults.push(faultAt([...at, 'format'], 'const', `scene.format must be ${JSON.stringify(SCENE_FORMAT)}, got ${JSON.stringify(scene.format)}`, { op: 'set', at: [...at, 'format'], value: SCENE_FORMAT }));
  const stepIds = list(lesson.steps).map((s) => s?.id).filter((id) => typeof id === 'string');
  const nodes = list(lesson.instruments).filter(isPlainObject).flatMap((inst) => [...list(inst.nodes), ...list(inst.parts)].map((n) => `${inst.id}/${n?.id}`));
  const props = Array.isArray(ctx.props) ? Object.fromEntries(ctx.props.map((name) => [name, SCENE_PROPS[name]]).filter(([, spec]) => spec)) : ctx.props;
  // a sentence beside a scene step may only state numbers the scene computes or a document claim's quote holds
  const say = Object.fromEntries(list(lesson.steps).filter((s) => isPlainObject(s) && typeof s.id === 'string' && typeof s.say === 'string').map((s) => [s.id, s.say]));
  const stated = list(lesson.claims).filter((c) => isPlainObject(c) && c.basis === 'document' && typeof c.anchor?.quote === 'string').flatMap((c) => numeralsIn(c.anchor.quote).map((n) => n.value));
  let result;
  // the scene validator promises never to throw; a scene that still breaks it is a fault here, not a crash of the lesson gate
  try {
    // every node of every plate rises into an actor of the scene (several nodes may share one): the 2D to 3D lift needs the tie
    result = validateScene(scene, { lessonSteps: stepIds, claims: list(lesson.claims).map((c) => c?.id).filter((id) => typeof id === 'string'), nodes, mustLink: nodes, say, stated, ...(props ? { props } : {}) });
  } catch (err) {
    faults.push(faultAt(at, 'scene-shape', `The scene could not be checked: ${err instanceof Error ? err.message : String(err)}`));
    return;
  }
  for (const f of result.faults) {
    // a fault in a step's sentence is reported on the scene step it sits beside
    const said = /^say\.(.+)$/.exec(f.path);
    const where = said ? [...at, 'steps', Math.max(0, list(scene.steps).findIndex((s) => s?.for === said[1])), 'for'] : [...at, ...(f.path === '' ? [] : segmentsOf(f.path))];
    // only an edit that needs no judgement is offered as a fix; the scene validator's other "fixable" codes need a choice
    // a missing tie between a plate node and an actor needs no judgement either: it is worked out from names and neighbours
    const fix = f.code === 'look-misplaced' ? { op: 'delete', at: where } : f.code === 'node-unlinked' ? { op: 'set', at: [...at, 'links'], value: completeLinks(lesson, scene).links } : undefined;
    faults.push(faultAt(where, f.code, f.message, fix));
  }
  // a chart or readout of a scene step reads the numbers its lesson step states (computed beats asserted)
  if (!result.faults.some((f) => f.code === 'replay-failed')) {
    for (const d of sceneDisagreements(lesson)) {
      const shown = Number.isInteger(d.value) ? String(d.value) : d.value.toFixed(2);
      faults.push(faultAt([...at, 'steps', d.step, 'for'], 'scene-number-disagrees', `Scene step ${d.step + 1} shows "${d.label}" as ${shown} while lesson step "${d.for}" speaks of it with the numbers ${d.stated.join(', ')}; bind the chart or readout to what the step states, or state what it shows`));
    }
    // a settled frame does not read "turning 0" beside "60 made" by the same rule: it shows the total, not that the making is over
    for (const d of rateBesideTotal(lesson)) {
      const shown = Number.isInteger(d.value) ? String(d.value) : d.value.toFixed(2);
      faults.push(faultAt([...at, 'steps', d.step, 'for'], 'scene-rate-beside-total', `Scene step ${d.step + 1} ends showing the rate "${d.rateLabel}" as 0 beside "${d.totalLabel}" = ${shown}, a total of the same rule; show the total alone (give the frame a second subject whose total takes the other readout, or put the total before the rate on its actor)`));
    }
  }
  // the room plays scene steps beside lesson steps, so they come in the lesson's order, one each
  let last = -1;
  const seen = new Set();
  list(scene.steps).forEach((s, i) => {
    const k = stepIds.indexOf(s?.for);
    if (k < 0) return; // validateScene has said so (ref-missing)
    if (seen.has(s.for)) faults.push(faultAt([...at, 'steps', i, 'for'], 'scene-step-duplicate', `Lesson step "${s.for}" already has a scene step; one scene step per lesson step`));
    else if (k < last) faults.push(faultAt([...at, 'steps', i, 'for'], 'scene-order', `Scene step ${i + 1} is for lesson step "${s.for}", which comes before the step of the scene step ahead of it; scene steps follow the lesson's order`));
    seen.add(s.for);
    last = Math.max(last, k);
  });
}

/**
 * The faults of a lesson's scene alone, judged in the lesson's context (step ids, claims, nodes).
 * @param {object} lesson @param {{ props?: Record<string, object> | string[] }} [ctx]
 * @returns {import('./shape.js').Fault[]} empty when the lesson has no scene or the scene is sound
 */
export function sceneFaults(lesson, ctx = {}) {
  const faults = [];
  if (isPlainObject(lesson)) checkScene(lesson, ctx, faults);
  return faults;
}

function unitIds(outline) {
  if (!isPlainObject(outline) || !Array.isArray(outline.chapters)) return null;
  return new Set(outline.chapters.flatMap((c) => list(c?.units).map((u) => u?.id)).filter((id) => typeof id === 'string'));
}

/**
 * Validate one lesson.
 * @param {unknown} lesson
 * @param {{ source?: object, outline?: object, ext?: Iterable<string>, capstone?: boolean, bound?: number, props?: Record<string, object> | string[] }} [ctx]
 *   source: the SourceDoc the quotes are checked against (without it, document claims are a fault);
 *   outline: when given, lesson.unit must be one of its units; ext: ids of the course's external
 *   records; capstone: the lesson is the course capstone (unit may be "capstone");
 *   props: the scene props that are built (names, or a registry): a scene that uses another is refused (prop-unknown)
 * @returns {{ ok: boolean, faults: import('./shape.js').Fault[] }}
 */
export function validateLesson(lesson, ctx = {}) {
  const faults = [];
  if (!isPlainObject(lesson)) return { ok: false, faults: [faultAt([], 'type', 'A lesson must be an object')] };
  checkShape(lesson, LESSON, [], faults);
  const instruments = new Map();
  uniqueIds(lesson.instruments, ['instruments'], 'Instrument', faults);
  list(lesson.instruments).forEach((inst, index) => { if (isPlainObject(inst) && typeof inst.id === 'string' && !instruments.has(inst.id)) instruments.set(inst.id, { ...inst, index }); });
  const claimIds = uniqueIds(lesson.claims, ['claims'], 'Claim', faults);
  const units = unitIds(ctx.outline);
  if (units && typeof lesson.unit === 'string' && !units.has(lesson.unit) && !(ctx.capstone && lesson.unit === 'capstone')) {
    faults.push(faultAt(['unit'], 'unit-unknown', `Lesson unit "${lesson.unit}" is not a unit of the outline`));
  }
  checkSteps(lesson, instruments, claimIds, faults);
  checkClaims(lesson, { source: ctx.source, ext: ctx.ext ? new Set(ctx.ext) : null, capstone: ctx.capstone === true }, faults);
  list(lesson.instruments).forEach((inst, i) => checkInstrument(inst, i, claimIds, { ...ctx, claims: lesson.claims }, faults));
  checkScene(lesson, ctx, faults);
  checkBanned(lesson, [], faults);
  return { ok: faults.length === 0, faults: dedupe(faults) };
}

function dedupe(faults) {
  const seen = new Set();
  return faults.filter((f) => { const key = `${f.path}|${f.code}|${f.message}`; if (seen.has(key)) return false; seen.add(key); return true; });
}
