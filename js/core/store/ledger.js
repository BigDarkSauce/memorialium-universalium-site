/**
 * The learning and reveal ledger of one course (`mu-ledger/1`).
 *
 * The ledger is an append-only list of small events. Recording functions are pure: they take a
 * ledger and return a new one. Everything shown to the learner (map states, calibration,
 * transfer accuracy, named branches, links) is derived from the events by ledger-views.js,
 * re-exported here.
 *
 *   prediction      a committed answer with a confidence, and how it turned out
 *   reveal          a reveal the learner saw, by kind (rule, surprise, boundary, explain, transfer)
 *   check           an answered check, explain-back (stored, never graded) or transfer question
 *   skip            a gate the learner chose to pass without answering
 *   branch          a what-if the learner named, with the variable values that define it
 *   link            a tie the learner made from an object to a claim, a source span or an ext record
 *
 * Time is supplied by the caller (`at`, milliseconds); nothing here reads a clock.
 */
import { StoreError } from './errors.js';
import { courseKey, isCourseId, isRecordName, RECORD } from './keys.js';

export * from './ledger-views.js';

export const LEDGER_FORMAT = 'mu-ledger/1';
export const CONFIDENCE = Object.freeze(['guess', 'fairly-sure', 'certain']);
export const REVEAL_KINDS = Object.freeze(['rule', 'surprise', 'boundary', 'explain', 'transfer']);
export const ASK_KINDS = Object.freeze(['predict', 'check', 'explain', 'transfer']);
export const OUTCOMES = Object.freeze(['pending', 'hit', 'miss']);
export const EVENT_KINDS = Object.freeze(['prediction', 'reveal', 'check', 'skip', 'branch', 'branch-removed', 'link', 'link-removed']);

const MAX_TEXT = 4000;
const MAX_NAME = 120;
const MAX_BRANCH_VARS = 64;

const bad = (message, path = '') => new StoreError('invalid', message, { path });

function id(value, what) {
  if (!isRecordName(value)) throw bad(`${what} must be a non-empty id`, what);
  return value;
}

function oneOf(value, list, what) {
  if (!list.includes(value)) throw bad(`${what} must be one of: ${list.join(', ')}`, what);
  return value;
}

function index(value, what) {
  if (!Number.isInteger(value) || value < 0) throw bad(`${what} must be a whole number from 0`, what);
  return value;
}

function text(value, what, max) {
  if (typeof value !== 'string' || value.trim() === '' || value.length > max) {
    throw bad(`${what} must be text of 1 to ${max} characters`, what);
  }
  return value;
}

function time(value) {
  if (value === undefined || value === null) return null;
  if (typeof value !== 'number' || !Number.isFinite(value) || value < 0) throw bad('at must be a time in milliseconds', 'at');
  return value;
}

function branchValues(values) {
  if (!values || typeof values !== 'object' || Array.isArray(values)) throw bad('A branch needs its variable values', 'values');
  const names = Object.keys(values);
  if (names.length === 0 || names.length > MAX_BRANCH_VARS) throw bad(`A branch holds 1 to ${MAX_BRANCH_VARS} variables`, 'values');
  return Object.fromEntries(names.sort().map((name) => {
    const v = values[name];
    const ok = typeof v === 'boolean' || (typeof v === 'number' && Number.isFinite(v)) || (typeof v === 'string' && v.length <= MAX_NAME);
    if (!isRecordName(name) || !ok) throw bad(`Branch variable ${JSON.stringify(name)} must be a finite number, a short string or a boolean`, `values.${name}`);
    return [name, v];
  }));
}

function objectRef(object) {
  if (!object || typeof object !== 'object') throw bad('A link starts from an object { instrument, id }', 'object');
  return { instrument: id(object.instrument, 'object.instrument'), id: id(object.id, 'object.id') };
}

function linkTarget(target) {
  if (!target || typeof target !== 'object') throw bad('A link needs a target: { claim }, { source } or { ext }', 'target');
  if (typeof target.claim === 'string') return { claim: id(target.claim, 'target.claim') };
  if (typeof target.ext === 'string') return { ext: id(target.ext, 'target.ext') };
  if (target.source && typeof target.source === 'object') {
    const source = { block: index(target.source.block, 'target.source.block') };
    if (target.source.loc !== undefined && target.source.loc !== null) source.loc = index(target.source.loc, 'target.source.loc');
    if (target.source.quote !== undefined && target.source.quote !== null) source.quote = text(target.source.quote, 'target.source.quote', MAX_TEXT);
    return { source };
  }
  throw bad('A link needs a target: { claim }, { source } or { ext }', 'target');
}

/** Builds the validated body of an event; unknown fields are dropped. */
const BODY = Object.freeze({
  prediction: (e) => ({
    step: id(e.step, 'step'),
    choice: index(e.choice, 'choice'),
    confidence: oneOf(e.confidence, CONFIDENCE, 'confidence'),
    outcome: oneOf(e.outcome ?? 'pending', OUTCOMES, 'outcome'),
  }),
  reveal: (e) => ({ step: id(e.step, 'step'), reveal: oneOf(e.reveal, REVEAL_KINDS, 'reveal') }),
  check: (e) => {
    const ask = oneOf(e.ask, ['check', 'explain', 'transfer'], 'ask');
    if (ask === 'explain') {
      return { step: id(e.step, 'step'), ask, choice: null, correct: null, text: text(e.text, 'text', MAX_TEXT) };
    }
    if (typeof e.correct !== 'boolean') throw bad('correct must be true or false', 'correct');
    return { step: id(e.step, 'step'), ask, choice: index(e.choice, 'choice'), correct: e.correct };
  },
  skip: (e) => ({ step: id(e.step, 'step'), gate: oneOf(e.gate, ASK_KINDS, 'gate') }),
  branch: (e) => ({
    instrument: id(e.instrument, 'instrument'),
    name: text(e.name, 'name', MAX_NAME).trim(),
    values: branchValues(e.values),
    ...(e.step === undefined || e.step === null ? {} : { step: id(e.step, 'step') }),
  }),
  'branch-removed': (e) => ({ instrument: id(e.instrument, 'instrument'), name: text(e.name, 'name', MAX_NAME).trim() }),
  link: (e) => ({
    object: objectRef(e.object),
    target: linkTarget(e.target),
    ...(e.note === undefined || e.note === null || e.note === '' ? {} : { note: text(e.note, 'note', MAX_TEXT) }),
  }),
  'link-removed': (e) => ({ object: objectRef(e.object), target: linkTarget(e.target) }),
});

function buildEvent(kind, n, input) {
  if (!input || typeof input !== 'object') throw bad(`A ${kind} event needs its details`);
  oneOf(kind, EVENT_KINDS, 'kind');
  return Object.freeze({ n, kind, unit: id(input.unit, 'unit'), at: time(input.at), ...BODY[kind](input) });
}

function append(ledger, kind, input) {
  const n = ledger.seq + 1;
  return { ...ledger, seq: n, events: [...ledger.events, buildEvent(kind, n, input)] };
}

/**
 * @typedef {{ n:number, kind:string, unit:string, at:number|null, [field:string]: any }} LedgerEvent
 * @typedef {{ format:'mu-ledger/1', course:string, seq:number, events:LedgerEvent[] }} Ledger
 */

/**
 * @param {string} courseId
 * @returns {Ledger} an empty ledger
 */
export function createLedger(courseId) {
  if (!isCourseId(courseId)) throw bad(`Not a course id: ${JSON.stringify(courseId)}`, 'course');
  return { format: LEDGER_FORMAT, course: courseId, seq: 0, events: [] };
}

/**
 * Checks a ledger that came from storage or from a file and returns a clean copy.
 * @param {unknown} raw
 * @returns {Ledger}
 * @throws {StoreError} invalid, with `path` naming the offending event
 */
export function validateLedger(raw) {
  if (!raw || typeof raw !== 'object' || raw.format !== LEDGER_FORMAT) throw bad(`Not a ${LEDGER_FORMAT} ledger`, 'format');
  if (!isCourseId(raw.course)) throw bad('The ledger names no course', 'course');
  if (!Array.isArray(raw.events)) throw bad('The ledger has no event list', 'events');
  let last = 0;
  const events = raw.events.map((event, i) => {
    try {
      if (!event || !Number.isInteger(event.n) || event.n <= last) throw bad('Event numbers must increase', 'n');
      last = event.n;
      return buildEvent(event.kind, event.n, event);
    } catch (err) {
      const why = err instanceof Error ? err.message : String(err);
      throw new StoreError('invalid', `Ledger event ${i} is not valid: ${why}`, { path: `events[${i}]`, cause: err });
    }
  });
  if (!Number.isInteger(raw.seq) || raw.seq < last) throw bad('The ledger counter is behind its events', 'seq');
  return { format: LEDGER_FORMAT, course: raw.course, seq: raw.seq, events };
}

/**
 * The learner commits an answer before the reveal.
 * @param {Ledger} ledger
 * @param {{ unit:string, step:string, choice:number, confidence:'guess'|'fairly-sure'|'certain', correct?:boolean, at?:number }} p
 *   Leave `correct` out to keep the outcome pending until `resolvePrediction`.
 * @returns {Ledger}
 */
export function recordPrediction(ledger, p) {
  const outcome = p && typeof p.correct === 'boolean' ? (p.correct ? 'hit' : 'miss') : 'pending';
  return append(ledger, 'prediction', { ...p, outcome });
}

/**
 * Settles the latest pending prediction of a step.
 * @param {Ledger} ledger
 * @param {{ unit:string, step:string, correct:boolean }} p
 * @returns {Ledger}
 * @throws {StoreError} not-found when the step has no pending prediction
 */
export function resolvePrediction(ledger, { unit, step, correct }) {
  if (typeof correct !== 'boolean') throw bad('correct must be true or false', 'correct');
  const at = ledger.events.findLastIndex((e) => e.kind === 'prediction' && e.unit === unit && e.step === step && e.outcome === 'pending');
  if (at === -1) throw new StoreError('not-found', `No pending prediction for step ${JSON.stringify(step)} of unit ${JSON.stringify(unit)}`);
  const settled = Object.freeze({ ...ledger.events[at], outcome: correct ? 'hit' : 'miss' });
  return { ...ledger, events: ledger.events.with(at, settled) };
}

/**
 * @param {Ledger} ledger
 * @param {{ unit:string, step:string, reveal:'rule'|'surprise'|'boundary'|'explain'|'transfer', at?:number }} p
 * @returns {Ledger}
 */
export function recordReveal(ledger, p) {
  return append(ledger, 'reveal', p);
}

/**
 * An answered check or transfer question (`choice`, `correct`), or an explain-back in the
 * learner's own words (`ask:'explain'`, `text`), which is stored and never graded.
 * @param {Ledger} ledger
 * @param {{ unit:string, step:string, ask:'check'|'explain'|'transfer', choice?:number, correct?:boolean, text?:string, at?:number }} p
 * @returns {Ledger}
 */
export function recordCheck(ledger, p) {
  return append(ledger, 'check', p);
}

/**
 * The learner passed a gate without answering. Skipping is always allowed, and always logged.
 * @param {Ledger} ledger
 * @param {{ unit:string, step:string, gate:'predict'|'check'|'explain'|'transfer', at?:number }} p
 * @returns {Ledger}
 */
export function recordSkip(ledger, p) {
  return append(ledger, 'skip', p);
}

/**
 * The learner names a branch: a set of variable values worth returning to. A later branch with
 * the same name on the same instrument replaces the earlier one.
 * @param {Ledger} ledger
 * @param {{ unit:string, instrument:string, name:string, values:Record<string, number|string|boolean>, step?:string, at?:number }} p
 * @returns {Ledger}
 */
export function nameBranch(ledger, p) {
  return append(ledger, 'branch', p);
}

/**
 * @param {Ledger} ledger
 * @param {{ unit:string, instrument:string, name:string, at?:number }} p
 * @returns {Ledger}
 */
export function removeBranch(ledger, p) {
  return append(ledger, 'branch-removed', p);
}

/**
 * Ties an object on an instrument to a claim, a source span or an external record.
 * @param {Ledger} ledger
 * @param {{ unit:string, object:{ instrument:string, id:string },
 *   target:{ claim:string } | { ext:string } | { source:{ block:number, loc?:number, quote?:string } }, note?:string, at?:number }} p
 * @returns {Ledger}
 */
export function linkObject(ledger, p) {
  return append(ledger, 'link', p);
}

/**
 * @param {Ledger} ledger
 * @param {{ unit:string, object:{ instrument:string, id:string }, target:object, at?:number }} p
 * @returns {Ledger}
 */
export function unlinkObject(ledger, p) {
  return append(ledger, 'link-removed', p);
}

/**
 * @param {{ get: Function }} db a handle from openDb
 * @param {string} courseId
 * @returns {Promise<Ledger>} the stored ledger, or an empty one when the course has none yet
 * @throws {StoreError} invalid when the stored ledger is damaged
 */
export async function loadLedger(db, courseId) {
  const raw = await db.get('ledger', courseKey(courseId, RECORD.ledger));
  return raw === undefined ? createLedger(courseId) : validateLedger(raw);
}

/**
 * @param {{ put: Function }} db
 * @param {Ledger} ledger
 * @returns {Promise<void>} resolves once committed, rejects with a StoreError otherwise
 */
export async function saveLedger(db, ledger) {
  const clean = validateLedger(ledger);
  await db.put('ledger', courseKey(clean.course, RECORD.ledger), clean);
}

/**
 * A ledger kept in step with storage. Changes are applied one at a time, in call order; the
 * in-memory ledger advances only when its write has committed, so a failed write loses nothing
 * silently: `apply` rejects and `ledger` still shows what is stored.
 * @param {{ get: Function, put: Function }} db
 * @param {string} courseId
 * @returns {Promise<{ readonly ledger: Ledger, apply: (change: (ledger: Ledger) => Ledger) => Promise<Ledger>, reload: () => Promise<Ledger> }>}
 */
export async function openLedger(db, courseId) {
  let current = await loadLedger(db, courseId);
  let queue = Promise.resolve();
  const enqueue = (task) => {
    const done = queue.then(task);
    queue = done.catch(() => undefined);
    return done;
  };
  return {
    get ledger() { return current; },
    apply: (change) => enqueue(async () => {
      const next = change(current);
      await saveLedger(db, next);
      current = next;
      return next;
    }),
    reload: () => enqueue(async () => {
      current = await loadLedger(db, courseId);
      return current;
    }),
  };
}
