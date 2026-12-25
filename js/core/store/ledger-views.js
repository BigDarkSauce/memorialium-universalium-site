/**
 * What the ledger says, derived from its events. All functions are pure and accept any object
 * with an `events` array in ledger order.
 */

/** Map states of a unit, in the order a learner climbs them. The state shown is the highest rung reached. */
export const UNIT_STATES = Object.freeze(['untouched', 'predicted', 'revealed', 'boundary-seen', 'transfer-passed']);

/**
 * @typedef {{ state: 'untouched'|'predicted'|'revealed'|'boundary-seen'|'transfer-passed',
 *   predicted:boolean, revealed:boolean, boundarySeen:boolean, transferPassed:boolean,
 *   predictions:number, hits:number, misses:number, pending:number, confidentMisses:number,
 *   skips:number, reveals:Record<string, number>, checks:{ asked:number, correct:number },
 *   transfer:{ attempts:number, correct:number }, explanations:number,
 *   lastStep:string|null, lastAt:number|null }} UnitSummary
 */

/** @returns {UnitSummary} */
function emptySummary() {
  return {
    state: 'untouched', predicted: false, revealed: false, boundarySeen: false, transferPassed: false,
    predictions: 0, hits: 0, misses: 0, pending: 0, confidentMisses: 0, skips: 0,
    reveals: { rule: 0, surprise: 0, boundary: 0, explain: 0, transfer: 0 },
    checks: { asked: 0, correct: 0 }, transfer: { attempts: 0, correct: 0 }, explanations: 0,
    lastStep: null, lastAt: null,
  };
}

function stateOf(s) {
  if (s.transferPassed) return 'transfer-passed';
  if (s.boundarySeen) return 'boundary-seen';
  if (s.revealed) return 'revealed';
  if (s.predicted) return 'predicted';
  return 'untouched';
}

function tally(s, e) {
  if (e.kind === 'prediction') {
    s.predicted = true;
    s.predictions += 1;
    if (e.outcome === 'hit') s.hits += 1;
    else if (e.outcome === 'miss') s.misses += 1;
    else s.pending += 1;
    if (e.outcome === 'miss' && e.confidence === 'certain') s.confidentMisses += 1;
  } else if (e.kind === 'reveal') {
    s.revealed = true;
    s.reveals[e.reveal] += 1;
    if (e.reveal === 'boundary') s.boundarySeen = true;
  } else if (e.kind === 'check' && e.ask === 'explain') {
    s.explanations += 1;
  } else if (e.kind === 'check') {
    const bucket = e.ask === 'transfer' ? s.transfer : s.checks;
    bucket[e.ask === 'transfer' ? 'attempts' : 'asked'] += 1;
    if (e.correct) bucket.correct += 1;
    if (e.ask === 'transfer' && e.correct) s.transferPassed = true;
  } else if (e.kind === 'skip') {
    s.skips += 1;
  }
  if (typeof e.step === 'string') s.lastStep = e.step;
  if (e.at !== null && e.at !== undefined) s.lastAt = e.at;
}

/**
 * Everything the map and the hub need to know about each unit.
 * @param {{ events: any[] }} ledger
 * @param {Iterable<string>} [unitIds] units of the course; those the ledger never saw come back untouched
 * @returns {Map<string, UnitSummary>} in the order of `unitIds`, then units only the ledger knows
 */
export function unitSummaries(ledger, unitIds = []) {
  const byUnit = new Map();
  for (const unit of unitIds) byUnit.set(unit, emptySummary());
  for (const event of ledger.events) {
    if (!byUnit.has(event.unit)) byUnit.set(event.unit, emptySummary());
    tally(byUnit.get(event.unit), event);
  }
  for (const summary of byUnit.values()) summary.state = stateOf(summary);
  return byUnit;
}

/**
 * The map state of each unit: untouched, predicted, revealed, boundary-seen or transfer-passed.
 * @param {{ events: any[] }} ledger
 * @param {Iterable<string>} [unitIds]
 * @returns {Record<string, UnitSummary['state']>}
 */
export function deriveMapStates(ledger, unitIds = []) {
  return Object.fromEntries([...unitSummaries(ledger, unitIds)].map(([unit, summary]) => [unit, summary.state]));
}

/**
 * @param {{ events: any[] }} ledger
 * @param {string} unit
 * @returns {UnitSummary['state']}
 */
export function unitState(ledger, unit) {
  return unitSummaries({ events: ledger.events.filter((e) => e.unit === unit) }, [unit]).get(unit).state;
}

/**
 * Counts for a volume on the hub.
 * @param {{ events: any[] }} ledger
 * @param {Iterable<string>} unitIds the units of the course
 * @returns {{ total:number, byState:Record<string, number>, touched:number, revealed:number, transferPassed:number }}
 *   `revealed` counts units at or beyond the revealed rung.
 */
export function courseProgress(ledger, unitIds) {
  const wanted = new Set(unitIds);
  const byState = Object.fromEntries(UNIT_STATES.map((state) => [state, 0]));
  for (const [unit, summary] of unitSummaries(ledger, wanted)) {
    if (wanted.has(unit)) byState[summary.state] += 1;
  }
  const revealed = byState.revealed + byState['boundary-seen'] + byState['transfer-passed'];
  return { total: wanted.size, byState, touched: wanted.size - byState.untouched, revealed, transferPassed: byState['transfer-passed'] };
}

/** The first settled prediction of each step: later tries were made after seeing the answer. */
function firstSettledPredictions(ledger) {
  const seen = new Set();
  return ledger.events.filter((e) => {
    if (e.kind !== 'prediction' || e.outcome === 'pending') return false;
    const key = JSON.stringify([e.unit, e.step]);
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

/**
 * How often the learner was right at each level of confidence.
 * @param {{ events: any[] }} ledger
 * @returns {Array<{ confidence:string, predictions:number, hits:number, misses:number, rate:number|null }>}
 *   one row per confidence level, in order guess, fairly-sure, certain; `rate` is null with no data
 */
export function calibration(ledger) {
  const rows = ['guess', 'fairly-sure', 'certain'].map((confidence) => ({ confidence, predictions: 0, hits: 0, misses: 0, rate: null }));
  for (const e of firstSettledPredictions(ledger)) {
    const row = rows.find((r) => r.confidence === e.confidence);
    row.predictions += 1;
    row[e.outcome === 'hit' ? 'hits' : 'misses'] += 1;
  }
  return rows.map((row) => ({ ...row, rate: row.predictions === 0 ? null : row.hits / row.predictions }));
}

/**
 * Predictions made with certainty that turned out wrong: the errors worth naming.
 * @param {{ events: any[] }} ledger
 * @param {string} [unit] limit to one unit
 * @returns {any[]} prediction events
 */
export function confidentMisses(ledger, unit) {
  return ledger.events.filter((e) => e.kind === 'prediction' && e.outcome === 'miss' && e.confidence === 'certain'
    && (unit === undefined || e.unit === unit));
}

/**
 * Transfer accuracy: of the transfer questions met, how many were answered correctly on the
 * first try. This is the number the ledger shows, not completion.
 * @param {{ events: any[] }} ledger
 * @returns {{ questions:number, firstTryCorrect:number, attempts:number, correct:number, rate:number|null }}
 */
export function transferAccuracy(ledger) {
  const first = new Map();
  let attempts = 0;
  let correct = 0;
  for (const e of ledger.events) {
    if (e.kind !== 'check' || e.ask !== 'transfer') continue;
    attempts += 1;
    if (e.correct) correct += 1;
    const key = JSON.stringify([e.unit, e.step]);
    if (!first.has(key)) first.set(key, e.correct);
  }
  const firstTryCorrect = [...first.values()].filter(Boolean).length;
  return { questions: first.size, firstTryCorrect, attempts, correct, rate: first.size === 0 ? null : firstTryCorrect / first.size };
}

/**
 * Branches the learner named and has not removed; the latest definition of each name wins.
 * @param {{ events: any[] }} ledger
 * @param {{ unit?:string, instrument?:string }} [where]
 * @returns {Array<{ unit:string, instrument:string, name:string, values:Record<string, number|string|boolean>, step:string|null, at:number|null, n:number }>}
 *   in the order they were last named
 */
export function branchesOf(ledger, where = {}) {
  const live = new Map();
  for (const e of ledger.events) {
    if (e.kind !== 'branch' && e.kind !== 'branch-removed') continue;
    const key = JSON.stringify([e.unit, e.instrument, e.name]);
    live.delete(key);
    if (e.kind === 'branch') {
      live.set(key, { unit: e.unit, instrument: e.instrument, name: e.name, values: { ...e.values }, step: e.step ?? null, at: e.at, n: e.n });
    }
  }
  return [...live.values()].filter((b) => (where.unit === undefined || b.unit === where.unit)
    && (where.instrument === undefined || b.instrument === where.instrument));
}

/**
 * Links the learner made and has not removed.
 * @param {{ events: any[] }} ledger
 * @param {{ unit?:string, instrument?:string, id?:string, claim?:string }} [where] filter by unit, by the object, or by a linked claim
 * @returns {Array<{ unit:string, object:{ instrument:string, id:string }, target:object, note:string|null, at:number|null, n:number }>}
 */
export function linksOf(ledger, where = {}) {
  const live = new Map();
  for (const e of ledger.events) {
    if (e.kind !== 'link' && e.kind !== 'link-removed') continue;
    const key = JSON.stringify([e.unit, e.object.instrument, e.object.id, e.target]);
    live.delete(key);
    if (e.kind === 'link') {
      live.set(key, { unit: e.unit, object: { ...e.object }, target: structuredClone(e.target), note: e.note ?? null, at: e.at, n: e.n });
    }
  }
  return [...live.values()].filter((l) => (where.unit === undefined || l.unit === where.unit)
    && (where.instrument === undefined || l.object.instrument === where.instrument)
    && (where.id === undefined || l.object.id === where.id)
    && (where.claim === undefined || l.target.claim === where.claim));
}

/**
 * Where the learner last did something, for "Continue".
 * @param {{ events: any[] }} ledger
 * @returns {{ unit:string, step:string|null, at:number|null }|null}
 */
export function lastPlace(ledger) {
  const last = ledger.events[ledger.events.length - 1];
  if (!last) return null;
  const withStep = ledger.events.findLast((e) => e.unit === last.unit && typeof e.step === 'string');
  return { unit: last.unit, step: withStep ? withStep.step : null, at: last.at ?? null };
}
