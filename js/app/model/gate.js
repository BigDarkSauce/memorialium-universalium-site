/**
 * The rules of a lesson room, as pure functions of the lesson and the ledger: which reveal a
 * prediction locks, what the learner has already committed, what completes a step, and how a
 * room differs by grammar. No DOM, no storage, no clock.
 *
 * Route steps are zero-based indices; ledger steps are Step ids.
 */
import { GRAMMARS } from '../../core/ir/schema.js';
import { bodyOutline } from './chart.js';
import { humanName } from '../../stage/bench-logic.js';

/**
 * What a contrast step can show, in the order of its tabs and of the C key: one state at full size
 * (the misconception first, then the corrected one), or both stacked. A step opens on the first.
 */
export const COMPARE_MODES = Object.freeze(['misconception', 'corrected', 'side']);

/** The mode after this one, round the ring. @param {string} mode @returns {string} */
export function nextCompare(mode) {
  return COMPARE_MODES[(COMPARE_MODES.indexOf(mode) + 1) % COMPARE_MODES.length];
}

/** What changes from room to room: accent and the names of the fixtures. The engine is the same. */
export const ROOMS = Object.freeze({
  inquiry: { tone: 'b', name: 'Observatory', stage: 'Specimen table', lectern: 'Prediction lectern', wall: 'The question', motto: 'Guess, then look.' },
  debate: { tone: 'a', name: 'Disputation hall', stage: 'Wall of positions', lectern: 'Your side, before the argument', wall: 'The motion', motto: 'Hear the strongest form of each side.' },
  construction: { tone: 'c', name: 'Workshop', stage: 'Workbench', lectern: 'Call it before you build', wall: 'The commission', motto: 'Build it, then break it on purpose.' },
  proof: { tone: 'd', name: 'Proof room', stage: 'Blackboard', lectern: 'Conjecture', wall: 'To be shown', motto: 'Every line rests on an earlier one.' },
  narrative: { tone: 'e', name: 'Archive', stage: 'Chronicle table', lectern: 'What happened next?', wall: 'The account', motto: 'What led to what, and who says so.' },
});

/** @param {string} grammar @returns {typeof ROOMS.inquiry} */
export function roomOf(grammar) {
  return Object.hasOwn(ROOMS, grammar) ? ROOMS[grammar] : ROOMS.inquiry;
}

const stepsOf = (lesson) => (Array.isArray(lesson?.steps) ? lesson.steps : []);
const isPredict = (step) => step?.ask?.kind === 'predict';

/** @param {object} lesson @param {number} index @returns {number} a valid step index */
export function clampStep(lesson, index) {
  const n = stepsOf(lesson).length;
  if (n === 0) return 0;
  return Math.max(0, Math.min(n - 1, Number.isInteger(index) ? index : 0));
}

/** @param {object} lesson @param {string|null} stepId @returns {number} index, or -1 */
export function indexOfStep(lesson, stepId) {
  return stepsOf(lesson).findIndex((s) => s.id === stepId);
}

/**
 * For every predict step, the reveal it locks: the first later step with a `reveal`.
 * @param {object} lesson
 * @returns {Array<{ predict: number, reveal: number }>}
 */
export function gatePairs(lesson) {
  const steps = stepsOf(lesson);
  const out = [];
  steps.forEach((step, i) => {
    if (!isPredict(step)) return;
    const k = steps.findIndex((s, j) => j > i && typeof s.reveal === 'string');
    if (k !== -1) out.push({ predict: i, reveal: k });
  });
  return out;
}

/**
 * What the learner did at a prediction gate.
 * @param {{ events: object[] }} ledger
 * @param {string} unit
 * @param {string} stepId
 * @returns {{ status: 'open' } | { status: 'skipped' } | { status: 'committed', choice: number, confidence: string, outcome: 'pending'|'hit'|'miss' }}
 */
export function gateStatus(ledger, unit, stepId) {
  const last = (ledger?.events ?? []).findLast((e) => e.unit === unit && e.step === stepId && (e.kind === 'prediction' || (e.kind === 'skip' && e.gate === 'predict')));
  if (!last) return { status: 'open' };
  if (last.kind === 'skip') return { status: 'skipped' };
  return { status: 'committed', choice: last.choice, confidence: last.confidence, outcome: last.outcome };
}

/**
 * The gate that keeps a step shut, if any. A prediction that was neither committed nor skipped
 * locks the reveal that answers it, and with it every later reveal: jumping ahead by address must
 * not give away what the prediction is about. Steps that reveal nothing are never locked.
 * @param {object} lesson
 * @param {{ events: object[] }} ledger
 * @param {string} unit
 * @param {number} index
 * @returns {{ predict: number, step: object }|null} the earliest open prediction in the way
 */
export function lockOn(lesson, ledger, unit, index) {
  const steps = stepsOf(lesson);
  if (typeof steps[index]?.reveal !== 'string') return null;
  for (const pair of gatePairs(lesson)) {
    if (pair.reveal > index) continue;
    if (gateStatus(ledger, unit, steps[pair.predict].id).status === 'open') return { predict: pair.predict, step: steps[pair.predict] };
  }
  return null;
}

/**
 * Every prediction a reveal step answers (two predictions in a row share the next reveal), each
 * with what the learner committed.
 * @returns {Array<{ predict: number, step: object, gate: ReturnType<typeof gateStatus> }>}
 */
export function answersAt(lesson, ledger, unit, index) {
  const steps = stepsOf(lesson);
  return gatePairs(lesson).filter((p) => p.reveal === index).map((pair) => ({ predict: pair.predict, step: steps[pair.predict], gate: gateStatus(ledger, unit, steps[pair.predict].id) }));
}

/**
 * The first prediction a reveal step answers, or null.
 * @returns {{ predict: number, step: object, gate: ReturnType<typeof gateStatus> }|null}
 */
export function answeredBy(lesson, ledger, unit, index) {
  return answersAt(lesson, ledger, unit, index)[0] ?? null;
}

/**
 * The unit after this one on the canonical chain; after the last unit comes the capstone.
 * @param {{ chapters: Array<{ units: Array<{ id: string, title: string }> }> }} outline
 * @param {string} unitId
 * @returns {{ id: string, title: string }|null} null after the capstone, or for an unknown unit
 */
export function nextUnit(outline, unitId) {
  // the chain runs through the units a learner studies: front and back matter is passed over, unless it is where the reader stands
  const body = new Set((bodyOutline(outline)?.chapters ?? []).flatMap((ch) => (ch.units ?? []).map((u) => u.id)));
  const units = (outline?.chapters ?? []).flatMap((ch) => (ch.units ?? []).filter((u) => u.id === unitId || body.has(u.id)));
  const at = units.findIndex((u) => u.id === unitId);
  if (at === -1) return null;
  return at < units.length - 1 ? { id: units[at + 1].id, title: units[at + 1].title } : { id: 'capstone', title: 'the capstone' };
}

/**
 * What the learner did with a check, explain or transfer question.
 * @returns {{ status: 'open' } | { status: 'skipped' } | { status: 'answered', choice: number|null, correct: boolean|null, text: string|null, tries: number }}
 */
export function askStatus(ledger, unit, stepId) {
  const events = (ledger?.events ?? []).filter((e) => e.unit === unit && e.step === stepId && (e.kind === 'check' || (e.kind === 'skip' && e.gate !== 'predict')));
  const last = events[events.length - 1];
  if (!last) return { status: 'open' };
  if (last.kind === 'skip') return { status: 'skipped' };
  return { status: 'answered', choice: last.choice ?? null, correct: last.correct ?? null, text: last.text ?? null, tries: events.filter((e) => e.kind === 'check').length };
}

/** @returns {boolean} whether the ledger already holds this reveal */
export function revealSeen(ledger, unit, stepId) {
  return (ledger?.events ?? []).some((e) => e.kind === 'reveal' && e.unit === unit && e.step === stepId);
}

/**
 * What finishes a step: an answer, the end of its motion, or simply having been shown.
 * @param {object} step
 * @returns {'ask'|'motion'|'shown'}
 */
export function completionOf(step) {
  if (step?.ask) return 'ask';
  if (step?.show?.view?.play) return 'motion';
  return 'shown';
}

/**
 * Whether a step is finished.
 * @param {object} step
 * @param {{ ledger: { events: object[] }, unit: string, motionEnded: boolean }} s
 * @returns {boolean}
 */
export function isComplete(step, { ledger, unit, motionEnded }) {
  const how = completionOf(step);
  if (how === 'shown') return true;
  if (how === 'motion') return motionEnded === true;
  return isPredict(step) ? gateStatus(ledger, unit, step.id).status !== 'open' : askStatus(ledger, unit, step.id).status !== 'open';
}

/**
 * The materials of the plate: line work only until the first prediction of the lesson is settled
 * (committed or skipped) and the learner is still at or before the reveal it locks; wash after.
 * @returns {'line'|'wash'}
 */
export function inkOf(lesson, ledger, unit, index) {
  const pair = gatePairs(lesson)[0];
  if (!pair || index > pair.reveal) return 'wash';
  const steps = stepsOf(lesson);
  return gateStatus(ledger, unit, steps[pair.predict].id).status === 'open' ? 'line' : 'wash';
}

/**
 * The phases of the lesson's grammar, for the strip at the head of the rail.
 * @param {object} lesson
 * @param {number} index current step
 * @returns {Array<{ phase: string, starred: boolean, present: boolean, current: boolean, done: boolean, first: number }>}
 *   `first` is the index of the first step in that phase, or -1
 */
export function phaseStrip(lesson, index) {
  const grammar = Object.hasOwn(GRAMMARS, lesson?.grammar) ? GRAMMARS[lesson.grammar] : { phases: [], starred: [] };
  const steps = stepsOf(lesson);
  const now = steps[index]?.phase;
  const extra = [...new Set(steps.map((s) => s.phase))].filter((p) => !grammar.phases.includes(p));
  return [...grammar.phases, ...extra].map((phase) => {
    const first = steps.findIndex((s) => s.phase === phase);
    const last = steps.findLastIndex((s) => s.phase === phase);
    return { phase, starred: grammar.starred.includes(phase), present: first !== -1, current: phase === now, done: last !== -1 && last < index, first };
  });
}

/**
 * Whether the hook's debt is paid at this step.
 * @returns {'opens'|'resolves'|null}
 */
export function hookAt(lesson, index) {
  const steps = stepsOf(lesson);
  if (steps[index] && lesson?.hook?.resolvedIn === steps[index].id) return 'resolves';
  return index === 0 ? 'opens' : null;
}

/**
 * Merge a view with the learner's own values (a named branch, or sliders moved by hand).
 * @param {object} view the step's view
 * @param {Record<string, unknown>|null} values
 * @returns {object} a new view
 */
export function viewWith(view, values) {
  if (!values || Object.keys(values).length === 0) return view ?? {};
  return { ...(view ?? {}), set: { ...(view?.set ?? {}), ...values } };
}

/**
 * The variables of an instrument that a learner can set, with their starting values.
 * Bench parts contribute "<part>.<param>" and "<part>.orient".
 * @param {object} instrument
 * @returns {Array<{ name: string, type: 'int'|'real'|'enum', min?: number, max?: number, values?: unknown[], init: unknown, unit: string, source: string|null, claim: string|null }>}
 */
export function variablesOf(instrument) {
  const out = [];
  // what the reader is shown for a variable: the author's label when the instrument gives one, else the
  // identifier put into words; a part's own value is named after the part, never as "part.param"
  const said = (def, fallback) => (typeof def?.label === 'string' && def.label.trim() ? def.label.trim() : fallback);
  const ofPart = (part, what) => `${typeof part.name === 'string' && part.name.trim() ? part.name.trim() : humanName(part.id)}: ${what}`;
  const add = (name, def, label) => {
    if (!def || typeof def !== 'object') return;
    out.push({ name, label: said(def, label), type: def.type, min: def.min, max: def.max, values: Array.isArray(def.values) ? def.values : undefined, init: def.init, unit: def.unit ?? '', source: def.source ?? null, claim: def.claim ?? null });
  };
  for (const [name, def] of Object.entries(instrument?.vars ?? {})) add(name, def, humanName(name));
  for (const part of Array.isArray(instrument?.parts) ? instrument.parts : []) {
    for (const [name, def] of Object.entries(part?.params ?? {})) add(`${part.id}.${name}`, def, ofPart(part, humanName(name).toLowerCase()));
    if (part?.orient && Array.isArray(part.orient.options)) out.push({ name: `${part.id}.orient`, label: said(part.orient, ofPart(part, 'which way round')), type: 'enum', values: part.orient.options, init: part.orient.correct, unit: '', source: null, claim: null });
  }
  return out;
}

/**
 * What becomes of a pop-out when a step is entered. A request (the address said pop=1, or one was
 * left waiting on this step) is never dropped in silence: while a prediction locks the step it
 * waits; once the step is open it is raised, or the instrument's reason for refusing is said. The
 * step's own `pop: 1` is treated the same, except on a contrast shown two-up.
 * @param {{ routePop: boolean, pending: boolean, locked: boolean, authored: boolean, canPop: boolean, sides: number }} o
 * @returns {{ pop: 0|1, pending: boolean, say: 'waits'|'refusal'|null }}
 */
export function popPlan({ routePop, pending, locked, authored, canPop, sides }) {
  const asked = Boolean(routePop || pending);
  if (locked) return { pop: 0, pending: asked, say: asked ? 'waits' : null };
  if (!asked && !authored) return { pop: 0, pending: false, say: null };
  if (canPop) return { pop: 1, pending: false, say: null };
  return { pop: 0, pending: false, say: asked || sides === 1 ? 'refusal' : null };
}

/**
 * The reader's word for a variable of an instrument (its label), for places that hold only the identifier.
 * @param {object} instrument
 * @returns {(name: string) => string}
 */
export function variableNamer(instrument) {
  const labels = new Map(variablesOf(instrument).map((v) => [v.name, v.label]));
  return (name) => labels.get(name) ?? humanName(String(name).split('.').pop());
}

/**
 * The values a view shows: each variable's start, overridden by the view's `set`.
 * @param {object} instrument
 * @param {object} view
 * @returns {Record<string, number|string|boolean>}
 */
export function valuesOf(instrument, view) {
  const out = {};
  for (const v of variablesOf(instrument)) if (['number', 'string', 'boolean'].includes(typeof v.init)) out[v.name] = v.init;
  for (const [name, value] of Object.entries(view?.set ?? {})) if (['number', 'string', 'boolean'].includes(typeof value)) out[name] = value;
  return out;
}

/** @returns {boolean} whether two value sets differ on any name of `b` */
export function differs(a, b) {
  return Object.keys(b ?? {}).some((k) => a?.[k] !== b[k]);
}
