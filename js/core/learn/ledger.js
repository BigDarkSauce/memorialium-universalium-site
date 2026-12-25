// The learner's ledger: an append-only list of events (mu-ledger/1). Everything the learner model says is
// computed from this list; nothing derived is stored. Pure: the clock is always an argument.

export const FORMAT = 'mu-ledger/1';
export const DAY_MS = 86400000;

// What a piece of evidence is evidence of (master prompt 8.1, note 24 section 5.4). Calibration is not a
// facet: it is computed over all attempts (evidence.js `calibration`).
export const FACETS = Object.freeze([
  'recall', 'explain', 'predict', 'procedure', 'quantitative', 'construct', 'appraise', 'transfer',
]);
export const TARGET_KINDS = Object.freeze(['node', 'relation', 'claim']);
// sighted: it appeared near something the learner opened. shown: a lesson presented it to the learner.
// attempt: the learner committed an answer. hint: one step of the hint ladder was taken. reveal: the
// answer was shown after the learner gave up or ran out of tries.
export const EVENT_TYPES = Object.freeze(['sighted', 'shown', 'attempt', 'hint', 'reveal']);
export const OUTCOMES = Object.freeze(['right', 'wrong', 'partial']);
export const MAX_HINTS = 5;

const isText = (v) => typeof v === 'string' && v.length > 0 && v.length <= 200;
const isCount = (v) => Number.isInteger(v) && v >= 0;

function targetFaults(t) {
  if (!t || typeof t !== 'object') return ['target must be { kind, id }'];
  if (!TARGET_KINDS.includes(t.kind)) return [`target kind must be one of ${TARGET_KINDS.join(', ')}`];
  if (!isText(t.id)) return ['target id must be a short text'];
  return [];
}

function attemptFaults(e) {
  const out = [];
  if (!OUTCOMES.includes(e.outcome)) out.push(`outcome of an attempt must be one of ${OUTCOMES.join(', ')}`);
  if (!e.item || !isText(e.item.type) || !isText(e.item.template)) out.push('item of an attempt must be { type, template }');
  if (e.confidence !== undefined && ![1, 2, 3].includes(e.confidence)) out.push('confidence must be 1, 2 or 3');
  if (e.hints !== undefined && !(isCount(e.hints) && e.hints <= MAX_HINTS)) out.push(`hints must be a whole number from 0 to ${MAX_HINTS}`);
  if (e.ms !== undefined && !(Number.isFinite(e.ms) && e.ms >= 0)) out.push('ms must be a number of milliseconds, zero or more');
  if (e.medianMs !== undefined && !(Number.isFinite(e.medianMs) && e.medianMs > 0)) out.push('medianMs must be a number above zero');
  return out;
}

/** Faults of one event, as sentences; an empty list means the event may be appended. */
export function validateEvent(e) {
  if (!e || typeof e !== 'object') return ['an event must be an object'];
  const out = [];
  if (!(Number.isInteger(e.seq) && e.seq >= 1)) out.push('seq must be a whole number from 1');
  if (!(Number.isFinite(e.at) && e.at >= 0)) out.push('at must be a time in milliseconds, zero or more');
  if (!isText(e.session)) out.push('session must be a short text');
  if (!isText(e.lesson)) out.push('lesson must be a short text');
  out.push(...targetFaults(e.target));
  if (e.target?.lesson !== undefined && e.target.lesson !== e.lesson) out.push('the lesson on the target must be the lesson of the event');
  if (!FACETS.includes(e.facet)) out.push(`facet must be one of ${FACETS.join(', ')}`);
  if (!EVENT_TYPES.includes(e.type)) out.push(`type must be one of ${EVENT_TYPES.join(', ')}`);
  if (e.type === 'attempt') out.push(...attemptFaults(e));
  else if (e.outcome !== undefined) out.push('outcome belongs only to an attempt');
  return out;
}

/**
 * A new ledger with the event at its end. Refuses a faulty event, a seq that does not rise and a clock
 * that runs back. Two events may share one instant (one press can sight several nodes).
 */
export function appendEvent(events, e) {
  return Object.freeze([...events, checkedAfter(events[events.length - 1], e)]);
}

/** The fields an event may carry (mu-ledger/1); anything else is dropped on the way in. */
const EVENT_FIELDS = Object.freeze(['seq', 'at', 'session', 'lesson', 'facet', 'type', 'outcome', 'confidence', 'hints', 'ms', 'medianMs']);

/** The event checked against the one before it, as a frozen copy of its schema fields only. */
function checkedAfter(last, e) {
  const faults = validateEvent(e);
  if (faults.length) throw new RangeError(`the event cannot be appended: ${faults.join('; ')}`);
  if (last && e.seq <= last.seq) throw new RangeError(`seq must rise: ${e.seq} follows ${last.seq}`);
  if (last && e.at < last.at) throw new RangeError(`at must not run back: ${e.at} follows ${last.at}`);
  const target = e.target.lesson === undefined ? { kind: e.target.kind, id: e.target.id } : { kind: e.target.kind, id: e.target.id, lesson: e.lesson };
  const kept = { target: Object.freeze(target) };
  for (const k of EVENT_FIELDS) if (e[k] !== undefined) kept[k] = e[k];
  if (e.item) kept.item = Object.freeze({ type: e.item.type, template: e.item.template });
  return Object.freeze(kept);
}

/** A whole list checked in one pass (a stored ledger, a file the learner gives): the ledger, or an error says why not. */
export function ledgerOf(list) {
  if (!Array.isArray(list)) throw new RangeError('events must be a list');
  const out = new Array(list.length);
  for (let i = 0; i < list.length; i += 1) out[i] = checkedAfter(out[i - 1], list[i]);
  return Object.freeze(out);
}

/**
 * A target is one lesson's: two lessons may both have a node n1. In an event the lesson stands on the event
 * and the target is `{ kind, id }`; everywhere else a target is `{ kind, id, lesson }`.
 */
export const targetOf = (e) => ({ kind: e.target.kind, id: e.target.id, lesson: e.lesson });

/** The key of `{ kind, id, lesson }`. A target without a lesson is refused, never matched across lessons. */
export function targetKey(target) {
  if (!target || !isText(target.lesson)) throw new RangeError('a target must name its lesson: { kind, id, lesson }');
  return `${target.lesson}/${target.kind}:${target.id}`;
}
export const cellKey = (target, facet) => `${targetKey(target)}|${facet}`;
export const eventKey = (e) => targetKey(targetOf(e));
