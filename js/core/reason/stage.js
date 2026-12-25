/**
 * What is on the stage for a question's state (plan law 3). Pure.
 *
 * Everything drawn comes from the nodes shown now. A body is present only if a shown node introduces it;
 * the learner's view can change the pose and the lift and can add nothing. A lift is available only once
 * a shown node has taught it.
 */

import { indexReason } from './graph.js';
import { visible } from './state.js';

const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const list = (v) => (Array.isArray(v) ? v : []);
const POSES = ['diagram', 'object'];
const clamp01 = (x) => (x < 0 ? 0 : x > 1 ? 1 : x);

function words(lesson, lang) {
  const en = isObj(lesson.strings?.en) ? lesson.strings.en : {};
  const own = isObj(lesson.strings?.[lang]) ? lesson.strings[lang] : {};
  return (key, fallback = '') => (Object.hasOwn(own, key) ? own[key] : Object.hasOwn(en, key) ? en[key] : fallback);
}

function collect(nodes) {
  const ids = [];
  const sets = {};
  const tokens = {};
  for (const node of nodes) {
    for (const id of list(node.introduces)) if (!ids.includes(id)) ids.push(id);
    for (const [id, params] of Object.entries(isObj(node.sets) ? node.sets : {})) sets[id] = { ...sets[id], ...params };
    for (const [id, params] of Object.entries(isObj(node.tokens) ? node.tokens : {})) tokens[id] = { ...tokens[id], ...params };
  }
  const present = (map) => Object.fromEntries(Object.entries(map).filter(([id]) => ids.includes(id)));
  return { ids, sets: present(sets), tokens: present(tokens) };
}

function liftOf(nodes, pose, view) {
  const taught = [...new Set(nodes.filter((n) => isObj(n.lift)).map((n) => n.lift.kind))];
  if (taught.length === 0) return { kind: null, taught, u: 0 };
  const kind = [...nodes].reverse().find((n) => isObj(n.lift)).lift.kind;
  const asked = typeof view?.lift === 'number' && Number.isFinite(view.lift) ? clamp01(view.lift) : null;
  return { kind, taught, u: asked ?? (pose === 'object' ? 1 : 0) };
}

function actOf(node, answers, t) {
  if (!isObj(node.act)) return undefined;
  const given = Object.hasOwn(answers, node.id) ? answers[node.id] : undefined;
  return {
    type: node.act.type,
    prediction: node.act.prediction,
    choices: list(node.act.choices).map((id) => ({ id, label: t(`${node.id}.choice.${id}`, String(id)) })),
    picked: given?.pick ?? null,
    committed: given?.committed === true,
    correct: given?.committed === true ? given.correct === true : null,
    attempts: given?.attempts ?? 0,
    shown: given?.shown === true,
  };
}

function cardOf(question, node, answers, t) {
  if (!node) return { kind: 'question', question, title: t(`${question}.hook`), body: t(`${question}.hookBody`) };
  const card = { kind: node.kind, type: node.type, node: node.id, title: t(`${node.id}.title`), body: t(`${node.id}.body`) };
  const caption = t(`${node.id}.caption`, null);
  const act = actOf(node, answers, t);
  return { ...card, ...(caption === null ? {} : { caption }), ...(act ? { act } : {}) };
}

/**
 * @param {{ reason: object, strings?: object, pattern?: { pose?: string }, contract?: object }} lesson
 * @param {{ id: string, revealed: string[], cursor: number, chosen: object, answers: object, view?: object }} questionState
 * @param {{ lang?: string }} [opts]
 * @returns {{ ids: string[], sets: object, tokens: object, pose: string, fires: string[], focus: string[], readouts: string[], lift: { kind: string|null, taught: string[], u: number },
 *   card: object, graphNodesVisible: string[], graphEdgesVisible: object[], branchChoices: object[], contract: object|null }}
 */
export function stateAt(lesson, questionState, opts = {}) {
  const ix = indexReason(lesson.reason);
  const t = words(lesson, opts.lang ?? 'en');
  const shownIds = visible(questionState);
  const nodes = shownIds.map((id) => ix.node(id)).filter(Boolean);
  const { ids, sets, tokens } = collect(nodes);
  const posed = [...nodes].reverse().find((n) => POSES.includes(n.pose))?.pose ?? lesson.pattern?.pose ?? 'diagram';
  const taughtAny = nodes.some((n) => isObj(n.lift));
  const pose = taughtAny && POSES.includes(questionState.view?.pose) ? questionState.view.pose : posed;
  const shown = new Set(shownIds);
  const branchChoices = nodes.filter((n) => isObj(n.offers)).map((n) => ({
    branch: n.offers.id,
    node: n.id,
    chosen: questionState.chosen?.[n.offers.id] ?? null,
    options: list(n.offers.options).map((o) => ({ id: o.id, label: t(`${o.id}.label`, o.id) })),
  }));
  const current = nodes[nodes.length - 1];
  return {
    ids, sets, tokens, pose,
    fires: list(current?.fires).slice(),
    focus: list(current?.focus).filter((id) => ids.includes(id)),
    readouts: list(current?.readouts).slice(),
    lift: liftOf(nodes, pose, taughtAny ? questionState.view : null),
    card: cardOf(questionState.id, nodes[nodes.length - 1], questionState.answers ?? {}, t),
    graphNodesVisible: shownIds,
    graphEdgesVisible: list(lesson.reason.edges).filter((e) => shown.has(e.from) && shown.has(e.to)),
    branchChoices,
    contract: lesson.contract ?? null,
  };
}
