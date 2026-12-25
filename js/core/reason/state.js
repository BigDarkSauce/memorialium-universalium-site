/**
 * The learner's position in a reasoning graph (plan 3.3, MASTER_PROMPT 5.2 to 5.5). Pure.
 *
 * Every function returns a new state. Nothing is ever deleted: stepping back moves a cursor over the
 * revealed nodes, and each question keeps its own revealed nodes, choices, answers, notes and view.
 * Every action is appended to the event list; the time, when wanted, is handed in by the caller.
 */

import { indexReason } from './graph.js';

export const STATE_VERSION = 1;

export class ReasonError extends Error {
  constructor(code, message) { super(message); this.name = 'ReasonError'; this.code = code; }
}

const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const list = (v) => (Array.isArray(v) ? v : []);
/** A learner's entry under a key: only what was put there, never a member every object inherits. */
export const own = (map, key) => (isObj(map) && Object.hasOwn(map, key) ? map[key] : undefined);

const freshQuestion = (id) => ({
  id, revealed: [], cursor: -1, chosen: {}, answers: {}, notes: {}, view: {}, evidence: [], rebuilt: false, transfer: false,
});

/** @returns the state of a learner who has opened nothing */
export function initState(graph) {
  const questions = {};
  for (const q of list(graph?.questions)) questions[q.id] = freshQuestion(q.id);
  return { v: STATE_VERSION, active: list(graph?.questions)[0]?.id ?? null, questions, events: [] };
}

const active = (state) => state.questions[state.active];

function record(state, type, extra, clock) {
  // The log may have been cut to its latest entries (the room's store does): the number follows the last one kept.
  const last = state.events[state.events.length - 1];
  const event = { seq: (Number.isInteger(last?.seq) ? last.seq : 0) + 1, type, question: state.active, ...extra };
  if (typeof clock === 'number' && Number.isFinite(clock)) event.at = clock;
  return { ...state, events: [...state.events, event] };
}

const withActive = (state, patch) => ({ ...state, questions: { ...state.questions, [state.active]: { ...active(state), ...patch } } });

/** Nodes shown now: the revealed ones up to the cursor. */
export const visible = (questionState) => questionState.revealed.slice(0, questionState.cursor + 1);

/**
 * Nodes that could be revealed next in the active question, in the graph's order: not yet revealed, every
 * dependency revealed, and, for a node on a branch option, that option chosen.
 */
export function eligible(graph, state) {
  const qs = active(state);
  if (!qs) return [];
  const ix = indexReason(graph);
  const have = new Set(qs.revealed);
  const elsewhere = revealedAnywhere(state);
  return ix.nodesOf(qs.id).filter((node) => {
    if (have.has(node.id) || !needsMet(node, have)) return false;
    if (!list(node.after).every((n) => elsewhere.has(n))) return false;
    if (node.option === undefined) return true;
    const branch = ix.branchOf(node.option);
    return Boolean(branch) && own(qs.chosen, branch.id) === node.option;
  }).map((n) => n.id);
}

/** Every `needs` node is there, and, where the node names `needsAny`, at least one of those. */
const needsMet = (node, have) => {
  const has = (id) => (have instanceof Set ? have.has(id) : have.includes(id));
  return list(node.needs).every(has) && (list(node.needsAny).length === 0 || list(node.needsAny).some(has));
};

const revealedAnywhere = (state) => new Set(Object.values(state.questions).flatMap((q) => q.revealed));

/**
 * Nodes of the active question that are next in line and closed only because another question has not
 * reached a node yet (a cross-question prerequisite). The room uses it to say where to go first.
 * @returns {{ node: string, after: { node: string, question: string }[] }[]}
 */
export function waitingOn(graph, state) {
  const qs = active(state);
  if (!qs) return [];
  const ix = indexReason(graph);
  const have = new Set(qs.revealed);
  const elsewhere = revealedAnywhere(state);
  return ix.nodesOf(qs.id)
    .filter((node) => !have.has(node.id) && needsMet(node, have))
    .map((node) => ({ node: node.id, after: list(node.after).filter((n) => !elsewhere.has(n)).map((n) => ({ node: n, question: ix.node(n)?.question })) }))
    .filter((w) => w.after.length > 0);
}

/**
 * Reveal exactly one node. Without `nodeId` the first eligible node is taken.
 * @throws {ReasonError} "not-eligible" or "nothing-eligible"
 */
export function reveal(graph, state, nodeId, clock) {
  const open = eligible(graph, state);
  if (nodeId === undefined && open.length === 0) throw new ReasonError('nothing-eligible', 'nothing can be revealed here now');
  const id = nodeId ?? open[0];
  if (!open.includes(id)) throw new ReasonError('not-eligible', `"${String(id)}" cannot be revealed now`);
  const qs = active(state);
  const revealed = [...qs.revealed, id];
  return record(withActive(state, { revealed, cursor: revealed.length - 1 }), 'reveal', { node: id }, clock);
}

/** Step the visible position back one node. History stays. At the start it is the same state: nothing happened. */
export function back(state, clock) {
  const qs = active(state);
  if (!qs || qs.cursor <= -1) return state;
  return record(withActive(state, { cursor: qs.cursor - 1 }), 'back', {}, clock);
}

/** Step forward over nodes already revealed. Reveals nothing new. At the end it is the same state. */
export function forward(state, clock) {
  const qs = active(state);
  if (!qs || qs.cursor >= qs.revealed.length - 1) return state;
  return record(withActive(state, { cursor: qs.cursor + 1 }), 'forward', {}, clock);
}

/**
 * Take one option of a branch whose offering node is revealed. Another option may be taken later; what
 * was revealed on the first route stays.
 * @throws {ReasonError} "no-such-option"
 */
export function choose(graph, state, optionId, clock) {
  const branch = indexReason(graph).branchOf(optionId);
  const qs = active(state);
  if (!branch || !qs.revealed.includes(branch.node)) throw new ReasonError('no-such-option', `"${String(optionId)}" is not on offer`);
  return record(withActive(state, { chosen: { ...qs.chosen, [branch.id]: optionId } }), 'choose', { branch: branch.id, option: optionId }, clock);
}

/** Make another question the active one. Nothing in either question changes. */
export function switchQuestion(graph, state, questionId, clock) {
  if (!Object.hasOwn(state.questions, questionId)) throw new ReasonError('no-such-question', `no question "${String(questionId)}"`);
  return record({ ...state, active: questionId }, 'switch', { to: questionId }, clock);
}

function actNode(graph, state, nodeId) {
  const node = indexReason(graph).node(nodeId);
  if (!node || !active(state).revealed.includes(nodeId) || !isObj(node.act)) throw new ReasonError('no-act', `"${String(nodeId)}" asks nothing here`);
  return node;
}

/**
 * Pick an answer. It can be changed until it is committed. A pick that was already judged wrong stays
 * known as wrong: giving it again is the same state, and coming back to it is not an untried answer.
 */
export function answer(graph, state, nodeId, pick, clock) {
  actNode(graph, state, nodeId);
  const qs = active(state);
  const before = own(qs.answers, nodeId);
  if (before?.committed) throw new ReasonError('already-committed', `the answer to "${nodeId}" is committed`);
  // An order of items (a rebuild) is kept as its ids joined by commas, so every pick is a string.
  const text = Array.isArray(pick) ? pick.map(String).join(',') : String(pick);
  const knownWrong = typeof before?.judged === 'string' && before.judged === text;
  if (before && before.pick === text && before.correct === (knownWrong ? false : null)) return state;
  const given = {
    pick: text, committed: false, correct: knownWrong ? false : null,
    ...(before?.attempts ? { attempts: before.attempts } : {}),
    ...(typeof before?.judged === 'string' ? { judged: before.judged } : {}),
  };
  return record(withActive(state, { answers: { ...qs.answers, [nodeId]: given } }), 'answer', { node: nodeId, pick: text }, clock);
}

/** Acts that are the learner's own work: a wrong try is recorded and may be tried again; only a right one is final. */
export const RETRY_ACTS = Object.freeze(['rebuild', 'transfer', 'derive']);
const PROGRESS_OF = Object.freeze({ rebuild: 'rebuilt', transfer: 'transfer' });

/**
 * Commit the picked answer. `correct` comes from the model (predictOutcome, checkAct), never from the lesson
 * text. A prediction is final either way. A rebuild, transfer or derivation is final only when right; a
 * right rebuild or transfer is also that question's own kind of progress.
 */
export function commit(graph, state, nodeId, result, clock) {
  const node = actNode(graph, state, nodeId);
  const qs = active(state);
  const current = own(qs.answers, nodeId);
  if (!current) throw new ReasonError('no-pick', `nothing is picked for "${nodeId}"`);
  if (current.committed) throw new ReasonError('already-committed', `the answer to "${nodeId}" is committed`);
  const correct = result?.correct === true;
  if (!RETRY_ACTS.includes(node.act.type)) {
    return record(withActive(state, { answers: { ...qs.answers, [nodeId]: { pick: current.pick, committed: true, correct } } }), 'commit', { node: nodeId, correct }, clock);
  }
  // The pick that was just judged wrong, given again unchanged, is not a new try.
  if (result?.shown !== true && current.judged === current.pick) return state;
  const attempts = (current.attempts ?? 0) + 1;
  // The answer was shown to the learner: the act is closed, it is not theirs, and it earns nothing.
  if (result?.shown === true) {
    const shownAnswers = { ...qs.answers, [nodeId]: { pick: current.pick, committed: true, correct: false, attempts, shown: true } };
    return record(withActive(state, { answers: shownAnswers }), 'shown', { node: nodeId, attempts }, clock);
  }
  const answers = { ...qs.answers, [nodeId]: { pick: current.pick, committed: correct, correct, attempts, ...(correct ? {} : { judged: current.pick }) } };
  const earned = correct && Object.hasOwn(PROGRESS_OF, node.act.type) ? { [PROGRESS_OF[node.act.type]]: true } : {};
  return record(withActive(state, { answers, ...earned }), correct ? 'commit' : 'attempt', { node: nodeId, correct, attempts }, clock);
}

export function note(state, nodeId, text, clock) {
  const qs = active(state);
  return record(withActive(state, { notes: { ...qs.notes, [String(nodeId)]: String(text).slice(0, 4000) } }), 'note', { node: String(nodeId) }, clock);
}

const VIEW_KEYS = ['pose', 'lift', 'zoom', 'panX', 'panY', 'graphOpen'];

/** Keep only what a view may hold: how to look, never what exists. */
function cleanView(view) {
  const out = {};
  for (const k of VIEW_KEYS) {
    const v = view?.[k];
    if ((typeof v === 'number' && Number.isFinite(v)) || typeof v === 'boolean' || (typeof v === 'string' && v.length <= 24)) out[k] = v;
  }
  return out;
}

export function setView(state, view, clock) {
  return record(withActive(state, { view: { ...active(state).view, ...cleanView(view) } }), 'view', {}, clock);
}

export function markEvidence(graph, state, nodeId, clock) {
  const node = indexReason(graph).node(nodeId);
  const qs = active(state);
  if (!node || node.type !== 'evidence' || !qs.revealed.includes(nodeId)) throw new ReasonError('no-evidence', `"${String(nodeId)}" is not evidence shown here`);
  const evidence = qs.evidence.includes(nodeId) ? qs.evidence : [...qs.evidence, nodeId];
  return record(withActive(state, { evidence }), 'evidence', { node: nodeId }, clock);
}

export const markRebuilt = (state, clock) => record(withActive(state, { rebuilt: true }), 'rebuilt', {}, clock);
export const markTransfer = (state, clock) => record(withActive(state, { transfer: true }), 'transfer', {}, clock);

/** The state is plain data already; this is the one place that says so. */
export const serialise = (state) => state;

function restoreQuestion(ix, qid, raw) {
  const own = new Map(ix.nodesOf(qid).map((n) => [n.id, n]));
  const revealed = [];
  for (const id of list(raw?.revealed)) {
    const node = own.get(id);
    if (node && !revealed.includes(id) && needsMet(node, revealed)) revealed.push(id);
  }
  const cursor = Number.isInteger(raw?.cursor) ? Math.max(-1, Math.min(revealed.length - 1, raw.cursor)) : revealed.length - 1;
  const chosen = {};
  for (const [branchId, optionId] of Object.entries(isObj(raw?.chosen) ? raw.chosen : {})) {
    const branch = ix.branchOf(optionId);
    if (branch && branch.id === branchId && revealed.includes(branch.node)) chosen[branchId] = optionId;
  }
  const answers = {};
  for (const [id, a] of Object.entries(isObj(raw?.answers) ? raw.answers : {})) {
    if (!revealed.includes(id) || !isObj(own.get(id)?.act) || !isObj(a) || typeof a.pick !== 'string') continue;
    const committed = a.committed === true;
    const tried = Number.isInteger(a.attempts) && a.attempts > 0 && RETRY_ACTS.includes(own.get(id).act.type);
    const shown = committed && tried && a.shown === true;
    // An open retry act is known wrong only for the very pick that was judged; a changed pick is untried.
    const judged = !committed && tried && typeof a.judged === 'string' ? a.judged : null;
    const correct = shown ? false : committed ? a.correct === true : judged !== null && judged === a.pick ? false : null;
    answers[id] = { pick: a.pick, committed, correct, ...(tried ? { attempts: a.attempts } : {}), ...(judged !== null ? { judged } : {}), ...(shown ? { shown: true } : {}) };
  }
  const notes = {};
  for (const [id, text] of Object.entries(isObj(raw?.notes) ? raw.notes : {})) if (typeof text === 'string') notes[id] = text.slice(0, 4000);
  const evidence = list(raw?.evidence).filter((id, i, all) => revealed.includes(id) && own.get(id)?.type === 'evidence' && all.indexOf(id) === i);
  return { id: qid, revealed, cursor, chosen, answers, notes, view: cleanView(raw?.view), evidence, rebuilt: raw?.rebuilt === true, transfer: raw?.transfer === true };
}

/**
 * Rebuild a state from stored data. Whatever does not fit the graph is dropped; nothing throws.
 * A state of another version, or one that is not an object, gives a fresh state.
 */
export function restore(graph, raw) {
  const fresh = initState(graph);
  if (!isObj(raw) || raw.v !== STATE_VERSION || !isObj(raw.questions)) return fresh;
  const ix = indexReason(graph);
  const questions = {};
  for (const qid of Object.keys(fresh.questions)) questions[qid] = restoreQuestion(ix, qid, raw.questions[qid]);
  const events = list(raw.events).every((e) => isObj(e) && Number.isInteger(e.seq) && typeof e.type === 'string') ? list(raw.events) : [];
  return { v: STATE_VERSION, active: Object.hasOwn(questions, raw.active) ? raw.active : fresh.active, questions, events };
}
