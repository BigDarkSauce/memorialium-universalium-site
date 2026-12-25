/**
 * Pattern B1: the learner's own work at a node. Pure. Every key is computed from the model, never stored.
 * A node's act has the room's type (docs/rebuild/PATTERN-CONTRACT.md) and B1's own `form`:
 *
 *   form         type       the learner                                        key
 *   place        derive     types the year of an event                         the year its date gives
 *   order        rebuild    puts events in time order (timeline put away)      the order of their dates (ties either way)
 *   source       transfer   says whether a source is primary or secondary      the option whose kind sourceKindOf gives
 *   anachronism  transfer   picks the statement the dates make impossible      the one statement whose actor would act
 *                                                                               outside a stated lifetime (checkChron)
 *
 *   formOf(act)                            -> the act's form ('place', 'order', 'source', 'anachronism')
 *   actData(lesson, nodeId, lang)          -> what a page shows, with no key in it, or null
 *   checkB1Act(lesson, nodeId, answer)     -> { right: boolean }
 *   answerOf(lesson, nodeId)               -> the right answer, for "Show me" (the page writes a reveal)
 *   actFaults(lesson)                      -> faults: an act must have exactly one right answer
 */
import { intervalOf, sourceKindOf, checkChron } from './model.js';

const list = (v) => (Array.isArray(v) ? v : []);
const fault = (code, id, message) => ({ code, id, message });
/** Each of B1's forms and the room's act type it is asked as. */
export const FORM_TYPE = Object.freeze({ place: 'derive', order: 'rebuild', source: 'transfer', anachronism: 'transfer' });
export const ACT_TYPES = Object.freeze(Object.keys(FORM_TYPE));
export const formOf = (act) => (typeof act?.form === 'string' ? act.form : act?.type ?? null);

const nodeOf = (lesson, id) => list(lesson?.reason?.nodes).find((n) => n.id === id);
const eventOf = (lesson, id) => list(lesson?.model?.events).find((e) => e.id === id);
const say = (lesson, lang, key) => lesson.strings?.[lang]?.[key] ?? lesson.strings?.en?.[key] ?? key;
const claimsOf = (lesson) => new Map(list(lesson?.know?.nodes).map((n) => [n.id, n]));
/** The options of a pick, as written in the model: a source's options or an anachronism's statements. */
export const optionsOf = (act) => list(formOf(act) === 'source' ? act.options : act.statements);

/**
 * An act as a model writes it (`{ type: 'place', ... }`, prompts/fill-B1.md) in the room's vocabulary:
 * the room's type, B1's form, and a pick's option ids under `choices`. An act already in that shape is kept.
 */
export function hostAct(act) {
  if (!act || typeof act !== 'object') return act;
  const form = formOf(act);
  if (!Object.hasOwn(FORM_TYPE, form)) return act;
  const out = { ...act, type: FORM_TYPE[form], form };
  if (FORM_TYPE[form] === 'transfer') out.choices = optionsOf(out).map((o) => o.id);
  return out;
}

/** The statements of an anachronism act that the model's lifetimes make impossible. */
function impossible(lesson, act) {
  const claims = claimsOf(lesson);
  return list(act.statements).filter((s) => {
    const model = { ...lesson.model, events: list(lesson.model.events).map((e) => (e.id === s.event ? { ...e, actors: [...new Set([...list(e.actors), s.actor])] } : e)) };
    return checkChron(model, { claims }).some((f) => f.code === 'chron-anachronism' && f.id === s.event);
  }).map((s) => s.id);
}

function keyOf(lesson, node) {
  const act = node?.act;
  const form = formOf(act);
  if (form === 'place') { const iv = intervalOf(eventOf(lesson, act.event)?.when); return iv ? Math.floor(iv.from) : null; }
  if (form === 'order') return [...list(act.events)].sort((a, b) => intervalOf(eventOf(lesson, a)?.when).from - intervalOf(eventOf(lesson, b)?.when).from);
  if (form === 'source') {
    const source = list(lesson.model.sources).find((s) => s.id === act.source);
    const kind = sourceKindOf(source, lesson.model.events, claimsOf(lesson));
    const right = list(act.options).filter((o) => o.kind === kind);
    return right.length === 1 ? right[0].id : null;
  }
  if (form === 'anachronism') { const bad = impossible(lesson, act); return bad.length === 1 ? bad[0] : null; }
  return null;
}

export const answerOf = (lesson, nodeId) => keyOf(lesson, nodeOf(lesson, nodeId));

/** A start order for the order act that is never already right: the right order turned once, deterministically. */
export function startOrder(key) {
  const turned = [...key.slice(2), ...key.slice(0, 2)];
  return turned.every((id, i) => id === key[i]) ? [...key].reverse() : turned;
}

const labelOf = (lesson, lang) => (id) => eventOf(lesson, id)?.label?.[lang] ?? eventOf(lesson, id)?.label?.en ?? id;
/** The words of a pick's options: a source option is named `<node>.<option>`, a statement by its own id. */
const optionLabel = (lesson, lang, node, o) => say(lesson, lang, formOf(node.act) === 'source' ? `${node.id}.${o.id}` : o.id);

export function actData(lesson, nodeId, lang = 'en') {
  const node = nodeOf(lesson, nodeId);
  const act = node?.act;
  const form = formOf(act);
  if (!form) return null;
  const label = labelOf(lesson, lang);
  if (form === 'place') return { type: 'place', node: nodeId, event: act.event, label: label(act.event), ask: say(lesson, lang, `${nodeId}.ask`) };
  if (form === 'order') {
    const key = keyOf(lesson, node) ?? list(act.events);
    return { type: 'order', node: nodeId, items: startOrder(key).map((id) => ({ id, label: label(id) })) };
  }
  return { type: form, node: nodeId, ...(form === 'source' ? { source: act.source } : {}), options: optionsOf(act).map((o) => ({ id: o.id, label: optionLabel(lesson, lang, node, o) })) };
}

/**
 * @param {object} lesson @param {string} nodeId
 * @param {number|string|string[]} answer a year, an option id, or event ids in the learner's order
 * @returns {{ right: boolean }}
 */
export function checkB1Act(lesson, nodeId, answer) {
  const node = nodeOf(lesson, nodeId);
  const key = keyOf(lesson, node);
  if (key === null) return { right: false };
  const form = formOf(node.act);
  if (form === 'place') return { right: answer !== null && answer !== '' && Number(answer) === key };
  if (form === 'order') {
    if (!Array.isArray(answer) || answer.length !== key.length || !key.every((id) => answer.includes(id))) return { right: false };
    const from = answer.map((id) => intervalOf(eventOf(lesson, id).when).from);
    return { right: from.every((v, i) => i === 0 || v >= from[i - 1]) };
  }
  return { right: answer === key };
}

/** Forms where the learner produces the answer (typed or ordered); picks earn no credit (S3 rule). */
export const PRODUCTION_FORMS = Object.freeze(['place', 'order']);

/** Every question must ask the learner to produce at least once. */
export function productionFaults(lesson) {
  const out = [];
  const nodes = list(lesson?.reason?.nodes);
  for (const q of list(lesson?.reason?.questions)) {
    const own = nodes.filter((n) => (n.question ?? q.id) === q.id);
    if (!own.some((n) => PRODUCTION_FORMS.includes(formOf(n.act)))) {
      out.push(fault('b1-no-production', q.id, `question "${q.id}" never asks the learner to produce (place a year or order events); picks alone earn no credit`));
    }
  }
  return out;
}

export function actFaults(lesson) {
  const out = [...productionFaults(lesson)];
  for (const node of list(lesson?.reason?.nodes)) {
    const act = node.act;
    if (act === undefined) continue;
    const form = formOf(act);
    if (!ACT_TYPES.includes(form)) { out.push(fault('b1-act', node.id, `node "${node.id}" has an act of unknown form`)); continue; }
    if (act.type !== FORM_TYPE[form]) out.push(fault('b1-act', node.id, `the ${form} act of "${node.id}" is asked as a ${FORM_TYPE[form]} act (docs/rebuild/PATTERN-CONTRACT.md), not "${String(act.type)}"`));
    if (FORM_TYPE[form] === 'transfer') {
      const ids = optionsOf(act).map((o) => o.id);
      if (list(act.choices).length !== ids.length || !ids.every((id) => list(act.choices).includes(id))) out.push(fault('b1-act', node.id, `the pick of "${node.id}" lists its option ids in "choices"`));
    }
    const refs = form === 'place' ? [act.event] : form === 'order' ? list(act.events) : form === 'anachronism' ? list(act.statements).map((s) => s.event) : [];
    if (refs.some((id) => !eventOf(lesson, id))) { out.push(fault('b1-act', node.id, `the act of "${node.id}" names an event the model does not have`)); continue; }
    if (form === 'order' && list(act.events).length < 3) out.push(fault('b1-act', node.id, `the order act of "${node.id}" needs at least three events`));
    if (form === 'order') {
      // Two events of the same date could go either way: an order act asks only events whose dates differ.
      const starts = list(act.events).map((id) => intervalOf(eventOf(lesson, id)?.when)?.from);
      if (new Set(starts).size !== starts.length) out.push(fault('b1-act', node.id, `the order act of "${node.id}" holds events of the same date; their dates must differ`));
    }
    if (keyOf(lesson, node) === null) out.push(fault('b1-act', node.id, `the act of "${node.id}" does not have exactly one right answer that the model computes`));
  }
  return out;
}
