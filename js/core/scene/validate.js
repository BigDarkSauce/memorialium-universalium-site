// Validator of mu-scene/1 (design note 18, B.1 and B.8). Never throws on bad data: every problem
// is a fault with a path. Everything here is computed without a GPU; the dynamic faults
// (event-unreachable, invariant-broken, quantity-uncomputed) come from replaying the rule.

import { compileVar } from '../check/chart-model.js';
import { ExprError, compile, parse, vars as exprVars } from '../util/expr.js';
import { kernelOf, slotRule } from '../sim/index.js';
import { MAX_COVERED, MIN_SHARE, projectShot } from './frame.js';
import { numeralsIn, stockOf, vouched } from './numerals.js';
import { parsePlaceRef, resolvePlaces } from './places.js';
import {
  CHANNELS, EFFECTS, ENVS, EVENTS, KERNELS, LIMITS, ORDERS, PROPS, RELIEF, RELIEF_MAX_SHARE, RELIEF_MIN_SHAPES, ROLES, SHOTS, SHOT_SUBJECTS,
  SOURCES, TONES, VERBS,
} from './registry.js';
import { paramsOf, sceneStateAt } from './replay.js';

/** @typedef {{ path: string, code: string, message: string, fixable: boolean }} SceneFault */

const ID = /^[\p{L}_][\p{L}\p{N}_]*$/u;
const QID = /^[\p{L}_][\p{L}\p{N}_.]*$/u;
/** Faults a mechanical repair can settle without a model (see docs/SPEC.md, Scenes). */
const FIXABLE = new Set(['prop-unknown', 'callout-long', 'camera-frozen', 'relief-heavy', 'place-bad', 'look-misplaced']);
const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const isNum = (v) => typeof v === 'number' && Number.isFinite(v);
const isText = (v) => typeof v === 'string' && v.trim() !== '';
const list = (v) => (Array.isArray(v) ? v : v === undefined || v === null ? [] : [v]);
const words = (text) => String(text).trim().split(/\s+/u).filter(Boolean);
const oneOf = (items) => items.join(', ');

/** Parse a number-or-expression field and check its names. Returns the names it reads, or null on a fault. */
function exprNames(given, known, path, push) {
  if (isNum(given)) return [];
  if (typeof given !== 'string') { push(path, 'expr-parse', `Expected a number or an expression, got ${JSON.stringify(given)}`); return null; }
  try {
    const names = exprVars(parse(given));
    const unknown = known === null ? [] : names.filter((n) => !known.has(n));
    if (unknown.length > 0) { push(path, 'expr-name', `"${given}" uses ${unknown.map((n) => `"${n}"`).join(', ')}, which ${unknown.length === 1 ? 'is' : 'are'} not known here`); return null; }
    return names;
  } catch (err) {
    if (!(err instanceof ExprError)) throw err;
    push(path, 'expr-parse', err.message);
    return null;
  }
}

function checkActors(scene, ctx, push) {
  const props = ctx.props ?? PROPS;
  const actors = new Map();
  const given = list(scene.actors);
  if (!Array.isArray(scene.actors) || given.length < LIMITS.actors[0] || given.length > LIMITS.actors[1]) push('actors', 'actor-count', `A scene has ${LIMITS.actors[0]} to ${LIMITS.actors[1]} actors, got ${given.length}`);
  let reliefs = 0;
  given.forEach((a, i) => {
    const path = `actors[${i}]`;
    if (!isObj(a) || typeof a.id !== 'string' || a.id === '') { push(path, 'id-missing', 'An actor needs a string id'); return; }
    if (!ID.test(a.id)) push(`${path}.id`, 'id-shape', `Actor id "${a.id}" must be a plain name (letters, digits, underscore) so expressions can read it`);
    if (actors.has(a.id)) { push(`${path}.id`, 'id-duplicate', `Actor id "${a.id}" is used twice`); return; }
    if (!isText(a.name)) push(`${path}.name`, 'name-missing', `Actor "${a.id}" needs a name the learner can read`);
    const shapes = list(a.glyph?.shapes).length;
    const stock = typeof a.glyph?.stock === 'string' && a.glyph.stock !== '' && (!ctx.stock || ctx.stock.includes(a.glyph.stock));
    const glyphOk = stock || shapes >= RELIEF_MIN_SHAPES;
    let spec = null;
    if (a.prop === 'relief') {
      reliefs += 1;
      spec = RELIEF;
      if (!isObj(a.glyph)) push(path, 'actor-undepicted', `Actor "${a.id}" is a relief with no glyph: it has no picture at all`);
      else if (!glyphOk) push(`${path}.glyph`, 'relief-thin', `The relief "${a.id}" has ${shapes} shape${shapes === 1 ? '' : 's'}; a relief needs at least ${RELIEF_MIN_SHAPES}, or a stock symbol`);
    } else if (typeof a.prop !== 'string' || a.prop === '') {
      push(`${path}.prop`, 'actor-undepicted', `Actor "${a.id}" has neither a library prop nor a relief glyph`);
    } else if (!Object.hasOwn(props, a.prop)) {
      push(`${path}.prop`, 'prop-unknown', `"${a.prop}" is not one of the ${Object.keys(props).length} props${glyphOk ? '; the actor carries a glyph, so prop "relief" would do' : ''}`);
      if (!glyphOk) push(path, 'actor-undepicted', `Actor "${a.id}" has neither a library prop nor a relief glyph`);
    } else spec = props[a.prop];
    if (a.p !== undefined) {
      if (!isObj(a.p)) push(`${path}.p`, 'actor-shape', 'Prop parameters must be an object');
      else {
        if (a.p.size !== undefined && !(isNum(a.p.size) && a.p.size >= LIMITS.size[0] && a.p.size <= LIMITS.size[1])) push(`${path}.p.size`, 'param-range', `size must be ${LIMITS.size[0]}..${LIMITS.size[1]}`);
        if (a.p.count !== undefined && !(Number.isInteger(a.p.count) && a.p.count >= LIMITS.count[0] && a.p.count <= LIMITS.count[1])) push(`${path}.p.count`, 'param-range', `count must be a whole number ${LIMITS.count[0]}..${LIMITS.count[1]}`);
        if (a.p.tone !== undefined && !TONES.includes(a.p.tone)) push(`${path}.p.tone`, 'enum', `tone must be one of ${oneOf(TONES)}`);
      }
    }
    if (a.role !== undefined && !ROLES.includes(a.role)) push(`${path}.role`, 'enum', `role must be one of ${oneOf(ROLES)}`);
    for (const c of list(a.claims)) if (ctx.claims && !ctx.claims.includes(c)) push(`${path}.claims`, 'ref-missing', `Actor "${a.id}" cites claim "${c}", which the lesson does not have`);
    actors.set(a.id, { index: i, actor: a, spec, role: a.role ?? spec?.role ?? 'subject' });
  });
  if (given.length > 0 && reliefs > given.length * RELIEF_MAX_SHARE + 1e-9) push('actors', 'relief-heavy', `${reliefs} of ${given.length} actors are reliefs; at most a third may be. Choose library props for the rest`);
  return actors;
}

function checkRule(scene, actors, push) {
  const { rule } = scene;
  if (rule === null || rule === undefined) return { kernel: null, vars: new Set(), ok: true };
  if (!isObj(rule)) { push('rule', 'rule-shape', 'rule must be an object or null'); return { kernel: null, vars: new Set(), ok: false }; }
  const before = push.count();
  const vars = new Set();
  const varDefs = {};
  for (const [name, def] of Object.entries(isObj(rule.vars) ? rule.vars : {})) {
    const faults = [];
    const v = compileVar(name, def, `rule.vars.${name}`, faults);
    faults.forEach((f) => push(f.path, f.code, f.message));
    if (!ID.test(name)) push(`rule.vars.${name}`, 'id-shape', `Variable name "${name}" must be a plain name`);
    if (v) { vars.add(name); varDefs[name] = v; }
  }
  if (!KERNELS.includes(rule.kernel)) { push('rule.kernel', 'kernel-unknown', `"${rule.kernel}" is not a kernel; choose one of ${oneOf(KERNELS)}`); return { kernel: null, vars, varDefs, ok: false }; }
  const kernel = kernelOf(rule.kernel);
  if (!kernel) { push('rule.kernel', 'kernel-unavailable', `Kernel "${rule.kernel}" is reserved but not built yet`); return { kernel: null, vars, varDefs, ok: false }; }
  const wire = isObj(rule.wire) ? rule.wire : {};
  for (const slot of Object.keys(wire)) if (!Object.hasOwn(kernel.slots, slot)) push(`rule.wire.${slot}`, 'wire-unknown', `Kernel "${kernel.name}" has no slot "${slot}"; its slots are ${oneOf(Object.keys(kernel.slots))}`);
  for (const [slot, kind] of Object.entries(kernel.slots)) {
    const { many, optional } = slotRule(kind);
    const ids = list(wire[slot]);
    const path = `rule.wire.${slot}`;
    if (ids.length === 0) { if (!optional) push(path, 'wire-missing', `Kernel "${kernel.name}" needs ${many ? 'at least one actor' : 'an actor'} in slot "${slot}"`); continue; }
    if (!many && ids.length > 1) push(path, 'wire-count', `Slot "${slot}" takes one actor, got ${ids.length}`);
    for (const id of ids) {
      const hit = actors.get(id);
      if (!hit) { push(path, 'wire-missing', `Slot "${slot}" names "${id}", which is not an actor`); continue; }
      const accepts = kernel.accepts?.[slot];
      if (accepts && !accepts.includes(hit.role)) push(path, 'wire-type', `Slot "${slot}" of "${kernel.name}" expects ${accepts.length === 1 ? `a ${accepts[0]}` : `one of ${oneOf(accepts)}`}; "${id}" is a ${hit.role}`);
    }
  }
  let paramsOk = true;
  for (const [name, given] of Object.entries(isObj(rule.params) ? rule.params : {})) if (exprNames(given, vars, `rule.params.${name}`, push) === null) paramsOk = false;
  if (paramsOk) {
    const vars0 = Object.fromEntries(Object.entries(varDefs).map(([n, v]) => [n, v.init]));
    const slots = Object.fromEntries(Object.entries(wire).map(([s, who]) => [s, list(who)]));
    for (const f of kernel.check(paramsOf(scene, vars0), { slots, net: rule.net ?? null })) push(f.path, f.code, f.message);
  }
  return { kernel, vars, varDefs, ok: push.count() === before };
}

function checkQuantities(scene, actors, rule, outKeys, ctx, push) {
  const given = list(scene.quantities);
  if (given.length > LIMITS.quantities[1]) push('quantities', 'quantity-count', `A scene shows at most ${LIMITS.quantities[1]} quantities, got ${given.length}`);
  // when the rule could not be started its outputs are unknown, so names are not judged
  const known = outKeys === null && rule.kernel ? null : new Set([...rule.vars, ...(outKeys ?? []), 't']);
  const seen = new Set();
  given.forEach((q, i) => {
    const path = `quantities[${i}]`;
    if (!isObj(q) || typeof q.id !== 'string' || !QID.test(q.id)) { push(path, 'id-missing', 'A quantity needs an id that is a plain or dotted name'); return; }
    if (seen.has(q.id)) push(`${path}.id`, 'id-duplicate', `Quantity id "${q.id}" is used twice`);
    seen.add(q.id);
    if (!isText(q.label)) push(`${path}.label`, 'name-missing', `Quantity "${q.id}" needs a label`);
    if (typeof q.unit !== 'string') push(`${path}.unit`, 'quantity-shape', `Quantity "${q.id}" needs a unit (an empty string for a pure number)`);
    if (!SOURCES.includes(q.source)) push(`${path}.source`, 'enum', `source must be one of ${oneOf(SOURCES)}`);
    if (q.claim !== undefined && ctx.claims && !ctx.claims.includes(q.claim)) push(`${path}.claim`, 'ref-missing', `Quantity "${q.id}" cites claim "${q.claim}", which the lesson does not have`);
    const on = actors.get(q.show?.on);
    const as = q.show?.as;
    if (isObj(q.show) && !on) push(`${path}.show.on`, 'ref-missing', `Quantity "${q.id}" is shown on "${q.show.on}", which is not an actor`);
    if (isObj(q.show) && !CHANNELS.includes(as)) push(`${path}.show.as`, 'enum', `show.as must be one of ${oneOf(CHANNELS)}`);
    else if (!isObj(q.show) || (on && on.spec && as !== 'tag' && !on.spec.channels.includes(as))) {
      const why = !isObj(q.show) ? 'it has no show' : `prop "${on.spec.name}" has no "${as}" channel (it has ${oneOf([...on.spec.channels, 'tag'])})`;
      push(`${path}.show`, 'quantity-unshown', `Quantity "${q.id}" is not shown by anything: ${why}`);
    }
    if (q.expr !== undefined) exprNames(q.expr, known, `${path}.expr`, push);
    else if (outKeys && !outKeys.includes(q.id)) push(path, 'quantity-uncomputed', `Quantity "${q.id}" has no expr and the rule has no output of that name${rule.kernel ? `; outputs include ${outKeys.slice(0, 8).join(', ')}` : ''}`);
    else if (!outKeys && !rule.kernel) push(path, 'quantity-uncomputed', `Quantity "${q.id}" has no expr and the scene has no rule to compute it`);
    known?.add(q.id);
  });
}

function checkAct(act, path, actors, rule, push) {
  if (!isObj(act) || !VERBS.includes(act.verb)) { push(path, 'verb-unknown', `An act needs a verb, one of ${oneOf(VERBS)}`); return false; }
  const who = list(act.who);
  let acts = false;
  for (const id of who) { if (actors.has(id)) acts = true; else push(`${path}.who`, 'ref-missing', `"${id}" is not an actor`); }
  if (who.length === 0 && act.verb !== 'set' && act.verb !== 'run') push(`${path}.who`, 'act-shape', `"${act.verb}" needs who: the actor or actors it acts on`);
  const needActor = (field) => { if (!actors.has(act[field])) push(`${path}.${field}`, 'ref-missing', `"${act.verb}" needs ${field}: an actor, got ${JSON.stringify(act[field])}`); };
  if (act.verb === 'move' || act.verb === 'attach') { if (!actors.has(act.to) && parsePlaceRef(act.to) === null) push(`${path}.to`, 'place-bad', `"${act.verb}" needs to: a place or an actor, got ${JSON.stringify(act.to)}`); }
  if (act.verb === 'become') needActor('to');
  if (act.verb === 'from') needActor('from');
  if (act.verb === 'emit' && !EFFECTS.includes(act.fx)) push(`${path}.fx`, 'enum', `"emit" needs fx, one of ${oneOf(EFFECTS)}`);
  if (act.order !== undefined && !ORDERS.includes(act.order) && !(typeof act.order === 'string' && act.order.startsWith('from:') && actors.has(act.order.slice(5)))) push(`${path}.order`, 'enum', `order must be one of ${oneOf(ORDERS)} or from:<actor>`);
  if (act.n !== undefined && !(Number.isInteger(act.n) && act.n >= 1)) push(`${path}.n`, 'param-range', 'n must be a whole number of at least 1');
  if (act.verb === 'run') { if (rule.kernel) acts = true; else push(path, 'run-norule', 'This scene has no rule to run'); }
  if (act.verb === 'set') {
    const sets = isObj(act.set) ? Object.entries(act.set) : [];
    if (sets.length === 0) push(`${path}.set`, 'act-shape', '"set" needs set: { variable: value }');
    for (const [name, given] of sets) {
      if (!rule.vars.has(name)) { push(`${path}.set.${name}`, 'set-unknown', `"${name}" is not a variable of the rule; its variables are ${oneOf([...rule.vars]) || '(none)'}`); continue; }
      acts = true;
      const def = rule.varDefs[name];
      if (isNum(given) && def.kind === 'number' && (given < def.min || given > def.max)) push(`${path}.set.${name}`, 'set-range', `${name} = ${given} is outside ${def.min}..${def.max}`);
      else if (!isNum(given) && def.kind === 'number') exprNames(given, rule.outKeys === null && rule.kernel ? null : new Set([...rule.vars, ...(rule.outKeys ?? [])]), `${path}.set.${name}`, push);
    }
  }
  return acts;
}

/** `shot-empty` by projected bounds: what the shot would hold, from the layout alone (frame.js). */
function checkFrame(scene, step, index, subjects, ctx, push) {
  if (subjects.length < 2) return; // one subject is fitted to the frame whatever its size
  let solved;
  try { solved = resolvePlaces(scene, { ...ctx, upTo: index + 1 }); } catch { return; }
  const boxes = subjects.map((id) => solved.places[id]).filter(Boolean).map((q, k) => ({ id: subjects[k], min: [q.x - q.w / 2, q.y, q.z - q.d / 2], max: [q.x + q.w / 2, q.y + q.h, q.z + q.d / 2] }));
  if (boxes.length !== subjects.length) return;
  const seen = projectShot(step.shot, boxes);
  if (!seen) return;
  const related = (a, b) => { for (let cur = solved.places[a]; cur?.parent; cur = solved.places[cur.parent]) if (cur.parent === b) return true; return false; };
  for (const it of seen.items) {
    if (it.share < MIN_SHARE) push(`steps[${index}].on`, 'shot-empty', `In shot "${step.shot}" the subject "${it.id}" would take ${(it.share * 100).toFixed(1)} % of the frame next to the others: too small to read. Frame it alone, or give it a larger size`);
    else if (it.covered > MAX_COVERED && !subjects.some((o) => o !== it.id && (related(it.id, o) || related(o, it.id)))) push(`steps[${index}].on`, 'shot-empty', `In shot "${step.shot}" the subject "${it.id}" stands behind another subject and would not be seen`);
  }
}

/** The number an option gives as its answer: its `value`, else the one number its text is. */
function saidBy(option) {
  if (isNum(option.value)) return option.value;
  const n = Number(String(option.text ?? '').trim().replace(/,(?=\d{3})/g, ''));
  return Number.isFinite(n) && String(option.text ?? '').trim() !== '' ? n : null;
}

/**
 * `quantity-uncomputed` for words: a number in a callout, in a step's sentence or in the right
 * answer of the scene's check must be one the scene computes (a variable, a rule output, a
 * quantity, a parameter, a count) or one the document states (ctx.stated). Wrong options and
 * their explanations are not held to this: they are numbers that are not so.
 */
function checkWords(scene, states, ctx, push) {
  const stock = stockOf(scene, states, list(ctx.stated));
  const judge = (text, path, what) => {
    for (const n of numeralsIn(text)) if (!vouched(n, stock)) push(path, 'quantity-uncomputed', `${what} says "${n.text}", a number the scene neither computes nor takes from the document. Name a quantity that has this value, or drop the number`);
  };
  list(scene.steps).forEach((s, i) => {
    if (!isObj(s)) return;
    judge(s.callout?.text, `steps[${i}].callout.text`, 'The callout');
    if (isObj(ctx.say) && typeof s.for === 'string') judge(ctx.say[s.for], `say.${s.for}`, `The sentence of step "${s.for}"`);
  });
  const check = scene.epistemic?.check;
  if (!isObj(check) || !Array.isArray(check.options)) return;
  const right = check.options[check.answer];
  if (!isObj(right)) return;
  const last = states[states.length - 1];
  if (typeof check.computed?.expr === 'string') {
    let got = null;
    try { got = last ? compile(check.computed.expr).eval(Object.fromEntries(Object.entries(last.values).filter(([, v]) => isNum(v)))) : null; } catch (err) { if (!(err instanceof ExprError)) throw err; }
    const said = saidBy(right);
    if (!isNum(got)) push('epistemic.check.computed.expr', 'quantity-uncomputed', `"${check.computed.expr}" has no value at the end of the scene`);
    else if (said === null || Math.abs(said - got) > 1e-6 * Math.max(1, Math.abs(got))) push(`epistemic.check.options[${check.answer}]`, 'quantity-uncomputed', `The right answer says ${JSON.stringify(right.text)}, but "${check.computed.expr}" comes to ${Number(got.toPrecision(6))}`);
    return;
  }
  judge(right.text, `epistemic.check.options[${check.answer}].text`, 'The right answer');
}

function checkSteps(scene, actors, rule, ctx, push) {
  const steps = list(scene.steps);
  if (!Array.isArray(scene.steps) || steps.length < LIMITS.steps[0] || steps.length > LIMITS.steps[1]) push('steps', 'step-count', `A scene has ${LIMITS.steps[0]} to ${LIMITS.steps[1]} steps, got ${steps.length}`);
  let last = null;
  const gone = new Set();
  const lifted = new Set();
  steps.forEach((s, i) => {
    const path = `steps[${i}]`;
    if (!isObj(s)) { push(path, 'step-shape', 'A step must be an object'); last = null; return; }
    if (!isText(s.for)) push(`${path}.for`, 'ref-missing', 'A scene step needs for: the id of the lesson step it shows');
    else if (ctx.lessonSteps && !ctx.lessonSteps.includes(s.for)) push(`${path}.for`, 'ref-missing', `Lesson step "${s.for}" does not exist`);
    const acts = list(s.do);
    if (!Array.isArray(s.do) || acts.length < LIMITS.acts[0] || acts.length > LIMITS.acts[1]) push(`${path}.do`, 'act-count', `A step does ${LIMITS.acts[0]} to ${LIMITS.acts[1]} things, got ${acts.length}`);
    const moving = acts.map((a, k) => checkAct(a, `${path}.do[${k}]`, actors, rule, push)).some(Boolean);
    if (!moving) push(`${path}.do`, 'step-static', 'Nothing happens in this step: no verb acts on a named actor or on a variable');
    for (const a of acts) {
      if (a?.verb === 'add' || a?.verb === 'from') list(a.who).forEach((id) => { gone.delete(id); lifted.add(id); });
      if (a?.verb === 'become') { gone.delete(a.to); lifted.add(a.to); }
    }

    const subjects = list(s.on);
    if (!SHOTS.includes(s.shot)) push(`${path}.shot`, s.shot === undefined ? 'shot-missing' : 'shot-unknown', `A step needs a shot, one of ${oneOf(SHOTS)}`);
    else {
      const [lo, hi] = SHOT_SUBJECTS[s.shot] ?? [0, LIMITS.actors[1]];
      const real = subjects.filter((id) => actors.has(id));
      subjects.filter((id) => !actors.has(id)).forEach((id) => push(`${path}.on`, 'ref-missing', `Shot subject "${id}" is not an actor`));
      if (real.length < lo || real.length > hi) push(`${path}.on`, 'shot-empty', `Shot "${s.shot}" frames ${lo === hi ? lo : `${lo} to ${hi}`} subject${hi === 1 ? '' : 's'}, got ${real.length}: it would have nothing to frame`);
      const removed = real.filter((id) => gone.has(id));
      if (removed.length > 0) push(`${path}.on`, 'shot-empty', `Shot "${s.shot}" looks at "${removed[0]}", which an earlier step removed`);
      // a subject that no step has brought in yet is still a drawing on the page: it has no body to frame
      const flat = real.filter((id) => !lifted.has(id) && !gone.has(id));
      if (flat.length > 0) push(`${path}.on`, 'shot-empty', `Shot "${s.shot}" frames "${flat[0]}", which no step has added yet: it is still a sketch on the page`);
      else if (removed.length === 0 && real.length >= lo && real.length <= hi) checkFrame(scene, s, i, real, ctx, push);
      if (s.look !== undefined) {
        if (s.shot !== 'pov') push(`${path}.look`, 'look-misplaced', 'look is only for a pov shot');
        else if (!actors.has(s.look) || s.look === real[0]) push(`${path}.look`, 'ref-missing', `look must name another actor, got ${JSON.stringify(s.look)}`);
        else if (!lifted.has(s.look) || gone.has(s.look)) push(`${path}.look`, 'shot-empty', `The point of view looks at "${s.look}", which is not in the scene at this step`);
      }
      const key = `${s.shot}|${[...real].sort().join(',')}`;
      if (key === last) push(`${path}.shot`, 'camera-frozen', `Steps ${i} and ${i + 1} use the same shot "${s.shot}" on the same subject: the camera would not move`);
      last = key;
    }
    for (const a of acts) if (a?.verb === 'remove') list(a.who).forEach((id) => gone.add(id));
    for (const a of acts) if (a?.verb === 'become') list(a.who).forEach((id) => gone.add(id));

    if (s.run !== undefined) {
      const r = s.run;
      if (!isObj(r)) push(`${path}.run`, 'run-shape', 'run must be an object');
      else {
        if (!rule.kernel) push(`${path}.run`, 'run-norule', 'This scene has no rule to run');
        if (r.for !== undefined && !(isNum(r.for) && r.for > 0 && r.for <= 120)) push(`${path}.run.for`, 'param-range', 'run.for is simulated seconds, above 0 and at most 120');
        if (r.rate !== undefined && !(isNum(r.rate) && r.rate >= LIMITS.rate[0] && r.rate <= LIMITS.rate[1])) push(`${path}.run.rate`, 'param-range', `run.rate must be ${LIMITS.rate[0]}..${LIMITS.rate[1]}`);
        if (r.ticks !== undefined && !(Number.isInteger(r.ticks) && r.ticks >= 1)) push(`${path}.run.ticks`, 'param-range', 'run.ticks must be a whole number of at least 1');
        if (r.until !== undefined && !EVENTS.includes(r.until)) push(`${path}.run.until`, 'event-unknown', `"${r.until}" is not an event name`);
        else if (r.until !== undefined && rule.kernel && !rule.kernel.events.includes(r.until)) push(`${path}.run.until`, 'event-unknown', `Kernel "${rule.kernel.name}" never fires "${r.until}"; its events are ${oneOf(rule.kernel.events)}`);
      }
    }
    if (!isObj(s.callout) || !isText(s.callout.text)) push(`${path}.callout`, 'callout-missing', 'A step needs one callout: { on, text }');
    else {
      if (!actors.has(s.callout.on)) push(`${path}.callout.on`, 'ref-missing', `Callout points at "${s.callout.on}", which is not an actor`);
      const n = words(s.callout.text).length;
      if (n > LIMITS.calloutWords) push(`${path}.callout.text`, 'callout-long', `The callout has ${n} words; at most ${LIMITS.calloutWords}. The sentence belongs in the step's say`);
    }
    if (s.cut !== undefined && !actors.has(s.cut)) push(`${path}.cut`, 'ref-missing', `cut names "${s.cut}", which is not an actor`);
  });
}

function checkDynamics(scene, rule, push) {
  const steps = list(scene.steps);
  const broken = new Set();
  const dead = new Set();
  const states = [];
  for (let i = 0; i < steps.length; i += 1) {
    const s = sceneStateAt(scene, i, Infinity);
    states.push(s);
    const until = steps[i]?.run?.until;
    if (until !== undefined && !s.reached) push(`steps[${i}].run.until`, 'event-unreachable', `Kernel "${rule.kernel.name}" does not fire "${until}" within ${Math.round(steps[i].run.for ?? 60)} simulated seconds of this step's start`);
    for (const v of s.sim?.invariants ?? []) {
      if (v.ok || broken.has(v.id)) continue;
      broken.add(v.id);
      push(`steps[${i}]`, 'invariant-broken', `After this step the rule breaks "${v.id}": ${v.detail}`);
    }
    s.quantities.forEach((q, k) => {
      if (q.value !== null || dead.has(q.id) || list(scene.quantities)[k]?.expr === undefined) return; // one with no expr was judged statically
      dead.add(q.id);
      push(`quantities[${k}]`, 'quantity-uncomputed', `Quantity "${q.id}" has no finite value after step ${i + 1}`);
    });
  }
  return states;
}

/**
 * Validate a mu-scene/1 scene.
 * @param {unknown} scene
 * @param {{ lessonSteps?: string[], claims?: string[], nodes?: string[], props?: Record<string, import('./registry.js').PropSpec>, stock?: string[],
 *   footprints?: Record<string, { w: number, d: number, h: number }>, say?: Record<string, string>, stated?: number[],
 *   mustLink?: string[], depicted?: string[] }} [ctx]
 *   lessonSteps, claims and nodes ("instrumentId/nodeId") of the lesson, when the scene is checked inside one;
 *   props = the prop registry to check against (default: all 96); stock = known stock symbol names;
 *   say = the lesson's sentence for each step id, and stated = the numbers its document claims state (quantity-uncomputed);
 *   mustLink = the diagram nodes this scene stands for, depicted = those the plate draws itself (node-unlinked)
 * @returns {{ ok: boolean, faults: SceneFault[] }}
 */
export function validateScene(scene, ctx = {}) {
  /** @type {SceneFault[]} */
  const faults = [];
  const push = (path, code, message) => { faults.push({ path, code, message, fixable: FIXABLE.has(code) }); };
  push.count = () => faults.length;
  if (!isObj(scene)) return { ok: false, faults: [{ path: '', code: 'scene-shape', message: 'A scene must be an object', fixable: false }] };
  if (scene.kind !== 'scene') push('kind', 'scene-shape', 'kind must be "scene"');
  if (!isText(scene.id)) push('id', 'id-missing', 'A scene needs an id');
  if (!isText(scene.title)) push('title', 'name-missing', 'A scene needs a title');
  const ep = scene.epistemic;
  const missing = ['represents', 'question', 'behaviour'].filter((f) => !isText(ep?.[f]));
  if (!isObj(ep) || missing.length > 0) push('epistemic', 'epistemic-missing', `The epistemic card needs ${isObj(ep) ? oneOf(missing) : 'to exist (SPEC section 6)'}`);
  if (!isObj(scene.place) || !ENVS.includes(scene.place.env)) push('place.env', 'env-unknown', `place.env must be one of ${oneOf(ENVS)}`);
  if (scene.place?.time !== undefined && !['day', 'night'].includes(scene.place.time)) push('place.time', 'enum', 'place.time must be day or night');
  if (scene.place?.scale !== undefined && !(isObj(scene.place.scale) && isText(scene.place.scale.unit) && isNum(scene.place.scale.perUnit) && scene.place.scale.perUnit > 0)) push('place.scale', 'scale-shape', 'place.scale must be { unit, perUnit } with perUnit above 0');

  const actors = checkActors(scene, ctx, push);
  for (const f of resolvePlaces(scene, ctx).faults) push(f.path, f.code, f.message);
  const rule = checkRule(scene, actors, push);

  // the rule's outputs are read from a dry start, so a quantity or a `set` may name them
  let outKeys = null;
  if (rule.kernel) {
    try { outKeys = Object.keys(sceneStateAt(scene, 0, 0).sim.out); } catch (err) {
      if (rule.ok) push('rule', 'replay-failed', `The rule cannot start: ${err instanceof Error ? err.message : String(err)}`);
      rule.ok = false;
    }
  }
  rule.outKeys = outKeys;
  if (scene.rule === null && list(scene.actors).some((a) => a?.prop !== 'relief') && list(scene.steps).some((s) => list(s?.do).some((a) => a?.verb === 'run' || a?.verb === 'set'))) push('rule', 'rule-missing', 'Steps run or set a rule, but rule is null');
  checkQuantities(scene, actors, rule, outKeys, ctx, push);
  checkSteps(scene, actors, rule, ctx, push);
  list(scene.links).forEach((l, i) => {
    if (!isObj(l) || !actors.has(l.actor)) push(`links[${i}].actor`, 'ref-missing', `Link ${i} names "${l?.actor}", which is not an actor`);
    if (isObj(l) && ctx.nodes && !ctx.nodes.includes(l.node)) push(`links[${i}].node`, 'ref-missing', `Link ${i} names node "${l.node}", which the lesson does not have`);
  });

  let states = null;
  if (rule.kernel && rule.ok && Array.isArray(scene.steps) && !faults.some((f) => f.path.startsWith('steps') && f.code !== 'callout-long' && f.code !== 'camera-frozen')) {
    try { states = checkDynamics(scene, rule, push); } catch (err) { push('rule', 'replay-failed', `The rule cannot be replayed: ${err instanceof Error ? err.message : String(err)}`); }
  } else if (!rule.kernel && scene.rule === null && Array.isArray(scene.steps)) {
    try { states = scene.steps.map((_, i) => sceneStateAt(scene, i, Infinity)); } catch { states = null; }
  }
  // words are judged only against a scene whose numbers could be replayed
  if (states) checkWords(scene, states, ctx, push);
  // a diagram node the scene stands for must be linked to an actor, unless the plate depicts it itself
  if (Array.isArray(ctx.mustLink)) {
    const linked = new Set(list(scene.links).filter(isObj).map((l) => l.node));
    const own = new Set(list(ctx.depicted));
    for (const node of ctx.mustLink) if (!linked.has(node) && !own.has(node)) push('links', 'node-unlinked', `Diagram node "${node}" has no actor in the scene: add { node: "${node}", actor } to links`);
  }
  return { ok: faults.length === 0, faults };
}
