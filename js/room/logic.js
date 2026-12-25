/**
 * The lesson room's rules, on top of the reasoning core (plan 3.3, master prompt 5). Pure.
 *
 * The room has one primary action. What it does depends on where the learner stands: begin, reveal the
 * next node, step forward over what is already revealed, wait for a branch choice, wait for a pick, or
 * commit a prediction. Nothing here draws; nothing here decides what exists (that is the core's stateAt).
 */

import { eligible, reveal, forward, back, commit, progress, indexReason, waitingOn, own } from '../core/reason/index.js';
import { predictOutcome } from '../core/mech/kernel.js';

const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const list = (v) => (Array.isArray(v) ? v : []);
const active = (state) => state.questions[state.active];

function words(lesson, lang) {
  const en = isObj(lesson.strings?.en) ? lesson.strings.en : {};
  const own = isObj(lesson.strings?.[lang]) ? lesson.strings[lang] : {};
  return (key, fallback = '') => (Object.hasOwn(own, key) ? own[key] : Object.hasOwn(en, key) ? en[key] : fallback);
}

/** The branch whose offering node is revealed in the active question and for which nothing is chosen yet. */
export function pendingBranch(lesson, state) {
  const qs = active(state);
  if (!qs) return null;
  const ix = indexReason(lesson.reason);
  for (const id of qs.revealed) {
    const node = ix.node(id);
    if (isObj(node?.offers) && !Object.hasOwn(qs.chosen, node.offers.id)) return { id: node.offers.id, node: id, options: list(node.offers.options) };
  }
  return null;
}

/**
 * What the primary action would do now.
 * @returns {'begin'|'next'|'forward'|'choose'|'pick'|'commit'|'wait'|'done'} `wait`: the next node opens only after another question
 */
export function modeOf(lesson, state) {
  const qs = active(state);
  if (!qs) return 'done';
  if (qs.cursor < qs.revealed.length - 1) return 'forward';
  const node = indexReason(lesson.reason).node(qs.revealed[qs.revealed.length - 1]);
  const given = node ? own(qs.answers, node.id) : undefined;
  if (isObj(node?.act) && !given?.committed) return given ? 'commit' : 'pick';
  if (pendingBranch(lesson, state)) return 'choose';
  if (eligible(lesson.reason, state).length === 0) return waitingOn(lesson.reason, state).length ? 'wait' : 'done';
  return qs.revealed.length === 0 ? 'begin' : 'next';
}

/** The questions the active one waits on before its next node opens (ids, in the graph's order). */
export function waitsFor(lesson, state) {
  const out = [];
  for (const w of waitingOn(lesson.reason, state)) for (const a of w.after) if (a.question && !out.includes(a.question)) out.push(a.question);
  return out;
}

/**
 * The primary action. Returns the same state object when there is nothing to do.
 * @param {{ judge?: (nodeId: string, pick: string) => { correct: boolean }, clock?: number }} [opts]
 */
export function advance(lesson, state, opts = {}) {
  const mode = modeOf(lesson, state);
  if (mode === 'begin' || mode === 'next') return reveal(lesson.reason, state, undefined, opts.clock);
  if (mode === 'forward') return forward(state, opts.clock);
  if (mode === 'commit') {
    const qs = active(state);
    const id = qs.revealed[qs.revealed.length - 1];
    const verdict = opts.judge ? opts.judge(id, own(qs.answers, id).pick) : { correct: false };
    return commit(lesson.reason, state, id, verdict, opts.clock);
  }
  return state;
}

/**
 * A judge that runs the lesson's own mechanism (never the lesson's words) to see which choice holds.
 * @returns {(nodeId: string, pick: string) => { correct: boolean, correctId: string|null, before: number, after: number }}
 */
export function judgeWith(lesson) {
  const ix = indexReason(lesson.reason);
  const memo = new Map();
  return (nodeId, pick) => {
    const node = ix.node(nodeId);
    const prediction = list(lesson.mech?.predictions).find((p) => p.id === node?.act?.prediction);
    if (!prediction) return { correct: false, correctId: null, before: NaN, after: NaN };
    if (!memo.has(prediction.id)) memo.set(prediction.id, predictOutcome(lesson.mech, prediction, { seed: 1 }));
    const outcome = memo.get(prediction.id);
    return { correct: outcome.correct === pick, correctId: outcome.correct, before: outcome.before, after: outcome.after };
  };
}

function chipState(lesson, state, qid) {
  const qs = state.questions[qid];
  const ix = indexReason(lesson.reason);
  const answered = qs.revealed.includes(ix.question(qid)?.answerNode);
  const open = eligible(lesson.reason, { ...state, active: qid }).length;
  const owed = qs.revealed.some((id) => isObj(ix.node(id)?.act) && !own(qs.answers, id)?.committed);
  if (answered && open === 0 && !owed) return 'completed';
  if (state.active === qid) return 'active';
  return qs.revealed.length > 0 ? 'explored' : 'unopened';
}

/**
 * A question that waits for another: the questions it names (`needs`, `requires` or `after`) whose answer
 * the learner has not reached yet. Null when it can be opened. A question already begun is never locked.
 * @returns {{ needs: string[] }|null}
 */
export function lockOf(lesson, state, qid) {
  const ix = indexReason(lesson.reason);
  const q = ix.question(qid);
  const raw = q?.needs ?? q?.requires ?? q?.after ?? q?.prerequisites;
  const named = (Array.isArray(raw) ? raw : typeof raw === 'string' ? [raw] : []).filter((id) => id !== qid && Object.hasOwn(state.questions, id));
  if (!named.length || (state.questions[qid]?.revealed.length ?? 0) > 0) return null;
  const open = named.filter((id) => !state.questions[id].revealed.includes(ix.question(id)?.answerNode));
  return open.length ? { needs: open } : null;
}

/** The question bar's chips: a label that gives nothing away, one of four states, or locked with what to finish first. */
export function questionChips(lesson, state, lang = 'en') {
  const t = words(lesson, lang);
  return list(lesson.reason.questions).map((q) => {
    const lock = lockOf(lesson, state, q.id);
    const base = { id: q.id, label: t(`${q.id}.label`, q.id), state: lock ? 'locked' : chipState(lesson, state, q.id), current: state.active === q.id };
    return lock ? { ...base, needs: lock.needs.map((id) => t(`${id}.label`, id)) } : base;
  });
}

/** Move the cursor to a node already revealed in the active question; anything else is refused. */
export function jumpTo(state, nodeId, clock) {
  const qs = active(state);
  const target = qs ? qs.revealed.indexOf(nodeId) : -1;
  if (target < 0 || target === qs.cursor) return state;
  let s = state;
  while (active(s).cursor < target) s = forward(s, clock);
  while (active(s).cursor > target) s = back(s, clock);
  return s;
}

const claimsById = (lesson) => new Map(list(lesson.know?.nodes).filter((n) => n?.type === 'claim').map((n) => [n.id, n]));

/** The claim a node stands on, or null. */
export function claimOf(lesson, nodeId) {
  const node = indexReason(lesson.reason).node(nodeId);
  return node ? claimsById(lesson).get(node.claim) ?? null : null;
}

/**
 * Whether the card's body is the sentence the node's claim licenses, so the provenance tag may stand
 * before it. A rebuild node's body is an instruction to the learner, which no claim licenses.
 */
export function claimTagged(lesson, nodeId) {
  const node = indexReason(lesson.reason).node(nodeId);
  if (!node?.claim) return false;
  return node.kind !== 'rebuild' && node.act?.type !== 'rebuild';
}

/** Claims cited by nodes revealed so far, in the order they were met; nothing of what is still closed. */
export function sourcesFor(lesson, state) {
  const ix = indexReason(lesson.reason);
  const claims = claimsById(lesson);
  const out = [];
  for (const q of list(lesson.reason.questions)) {
    for (const id of state.questions[q.id]?.revealed ?? []) {
      const claim = claims.get(ix.node(id)?.claim);
      if (claim && !out.some((c) => c.id === claim.id)) out.push({ id: claim.id, text: claim.name, provenance: claim.provenance, quote: claim.quote ?? null, anchor: claim.anchor ?? null, note: claim.note ?? null });
    }
  }
  return out;
}

const KINDS = ['answerReached', 'pathExplored', 'evidenceInspected', 'dependenciesUnderstood', 'alternativesExamined', 'explanationRebuilt', 'transferShown'];

/** Seven rows, one per kind of progress; a count where there is one. The core's summary flag is left out. */
export function progressRows(lesson, state, qid) {
  const p = progress(lesson.reason, state, qid);
  return KINDS.map((kind) => {
    const v = p[kind];
    // `offered`: whether this question's own nodes let the learner do this at all.
    const offered = p.offers?.[kind] !== false;
    return isObj(v) ? { kind, done: v.of > 0 && v.done === v.of, count: v.done, of: v.of, offered } : { kind, done: v === true, offered };
  });
}
