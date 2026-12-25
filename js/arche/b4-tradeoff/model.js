/**
 * Pattern B4, the model mu-trade/1: options weighed against criteria, the consequence of each option on each
 * criterion as the document states it, who bears what, the weightings the document states, and the conclusions
 * it draws from them. Pure and deterministic. B4 never picks a winner the document does not pick: it works out
 * what follows from each stated weighting, and says "unknown" where the document leaves a cell blank.
 *
 *   model = { format: 'mu-trade/1', options, criteria, stakeholders, cells, effects, weightings, conclusions }
 *     option      { id, label: { en, ru } }
 *     criterion   { id, label: { en, ru } }                  phrased so that more is better ("prices steady")
 *     stakeholder { id, label: { en, ru } }
 *     cell        { id, option, criterion, level: 'low'|'some'|'high', claim }   a blank cell is simply absent
 *     effect      { id, stakeholder, option, dir: 'gain'|'lose', claim }
 *     weighting   { id, order: [criterionId], claim }       the criteria in the order the document puts first
 *     conclusion  { id, weighting, among: [optionId], best, claim, flagged?: { claim } }
 *   A cell's level is read from its quote by the cue rule in reading.js, or marked reading: 'ours'.
 *
 *   levelOf(model, option, criterion)  -> 0 | 1 | 2 | null
 *   compareOptions(model, a, b)        -> 'a' | 'b' | 'none' | 'unknown'   who dominates (Pareto)
 *   dominatedOf(model)                 -> { dominated: [optionId], undecided: boolean }
 *   rankBy(model, order, among)        -> { order: [optionId] | null, best: optionId | null, unranked: [optionId] }
 *   effectsOf(model, option)           -> { gain: [stakeholderId], lose: [stakeholderId] }
 *   checkTrade(model, { claims })      -> faults
 */
import { readingFaults } from './reading.js';

export const FORMAT = 'mu-trade/1';
export const LEVELS = Object.freeze(['low', 'some', 'high']);
export const DIRS = Object.freeze(['gain', 'lose']);

const list = (v) => (Array.isArray(v) ? v : []);
const fault = (code, id, message) => ({ code, id, message });

const cellOf = (model, option, criterion) => list(model?.cells).find((c) => c.option === option && c.criterion === criterion);

export function levelOf(model, option, criterion) {
  const c = cellOf(model, option, criterion);
  const at = c ? LEVELS.indexOf(c.level) : -1;
  return at >= 0 ? at : null;
}

/**
 * Pareto over every criterion: an option that is better somewhere and worse somewhere never dominates, whatever
 * the blank cells hold; otherwise a blank cell for either leaves the pair undecided.
 */
export function compareOptions(model, a, b) {
  let aWins = false; let bWins = false; let blank = false;
  for (const k of list(model.criteria)) {
    const la = levelOf(model, a, k.id); const lb = levelOf(model, b, k.id);
    if (la === null || lb === null) { blank = true; continue; }
    if (la > lb) aWins = true;
    if (lb > la) bWins = true;
  }
  if (aWins && bWins) return 'none';
  if (blank) return 'unknown';
  return aWins ? 'a' : bWins ? 'b' : 'none';
}

export function dominatedOf(model) {
  const ids = list(model.options).map((o) => o.id);
  const dominated = new Set(); let undecided = false;
  for (let i = 0; i < ids.length; i += 1) {
    for (let j = i + 1; j < ids.length; j += 1) {
      const r = compareOptions(model, ids[i], ids[j]);
      if (r === 'a') dominated.add(ids[j]);
      else if (r === 'b') dominated.add(ids[i]);
      else if (r === 'unknown') undecided = true;
    }
  }
  return { dominated: ids.filter((id) => dominated.has(id)), undecided };
}

/** Lexicographic: the first criterion of `order` that tells a and b apart; null when a blank comes first. */
function lexicographic(model, order, a, b) {
  for (const k of order) {
    const la = levelOf(model, a, k); const lb = levelOf(model, b, k);
    if (la === null || lb === null) return { blank: [la === null ? a : null, lb === null ? b : null].filter(Boolean) };
    if (la !== lb) return { sign: lb - la };   // the higher level first
  }
  return { sign: 0 };
}

export function rankBy(model, order, among = list(model.options).map((o) => o.id)) {
  const unranked = new Set();
  const ids = list(among);
  for (let i = 0; i < ids.length; i += 1) for (let j = i + 1; j < ids.length; j += 1) {
    const r = lexicographic(model, list(order), ids[i], ids[j]);
    for (const id of r.blank ?? []) unranked.add(id);
  }
  if (unranked.size) return { order: null, best: null, unranked: ids.filter((id) => unranked.has(id)) };
  const sorted = [...ids].sort((a, b) => lexicographic(model, list(order), a, b).sign || ids.indexOf(a) - ids.indexOf(b));
  const tie = sorted.slice(1).some((id, i) => lexicographic(model, list(order), sorted[i], id).sign === 0);
  const topTie = sorted.length > 1 && lexicographic(model, list(order), sorted[0], sorted[1]).sign === 0;
  return { order: tie ? null : sorted, best: topTie ? null : sorted[0] ?? null, unranked: [] };
}

export function effectsOf(model, option) {
  const mine = list(model.effects).filter((e) => e.option === option);
  return { gain: mine.filter((e) => e.dir === 'gain').map((e) => e.stakeholder), lose: mine.filter((e) => e.dir === 'lose').map((e) => e.stakeholder) };
}

const claimOk = (claims, id) => {
  const c = claims.get(id);
  return Boolean(c && c.type === 'claim' && (c.provenance === 'INFERENCE' || typeof c.quote === 'string'));
};

function idFaults(model) {
  const out = [];
  for (const key of ['options', 'criteria', 'stakeholders', 'cells', 'effects', 'weightings', 'conclusions']) {
    const seen = new Set();
    for (const x of list(model[key])) {
      if (typeof x?.id !== 'string' || x.id === '') { out.push(fault('trade-id', key, `an entry of ${key} has no id`)); continue; }
      if (seen.has(x.id)) out.push(fault('trade-id', x.id, `two ${key} are called "${x.id}"`));
      seen.add(x.id);
    }
  }
  for (const key of ['options', 'criteria', 'stakeholders']) {
    for (const x of list(model[key])) if (typeof x?.label?.en !== 'string' || x.label.en.trim() === '') out.push(fault('trade-label', x?.id ?? key, `${key}: "${x?.id}" has no label`));
  }
  return out;
}

function cellFaults(model, claims, ids) {
  const out = []; const filled = new Set();
  for (const c of list(model.cells)) {
    if (!ids.options.has(c.option) || !ids.criteria.has(c.criterion)) { out.push(fault('trade-dangling', c.id, `cell "${c.id}" names an option or criterion the model does not have`)); continue; }
    const at = `${c.option}|${c.criterion}`;
    if (filled.has(at)) out.push(fault('trade-cell-twice', c.id, `the cell of ${c.option} on ${c.criterion} is filled twice`));
    filled.add(at);
    if (!LEVELS.includes(c.level)) out.push(fault('trade-level', c.id, `cell "${c.id}" has level ${String(c.level)}; a level is ${LEVELS.join(', ')}`));
    if (!claimOk(claims, c.claim)) out.push(fault('trade-claim', c.id, `cell "${c.id}" must rest on a quoted claim or one marked as an inference`));
  }
  for (const id of ids.criteria) if (!list(model.cells).some((c) => c.criterion === id)) out.push(fault('trade-empty', id, `criterion "${id}" has no cell the document fills`));
  for (const id of ids.options) if (!list(model.cells).some((c) => c.option === id)) out.push(fault('trade-empty', id, `option "${id}" has no cell the document fills`));
  return out;
}

function effectFaults(model, claims, ids) {
  const out = [];
  for (const e of list(model.effects)) {
    if (!ids.stakeholders.has(e.stakeholder) || !ids.options.has(e.option)) { out.push(fault('trade-dangling', e.id, `effect "${e.id}" names a stakeholder or option the model does not have`)); continue; }
    if (!DIRS.includes(e.dir)) out.push(fault('trade-dir', e.id, `effect "${e.id}" is ${String(e.dir)}; an effect is a gain or a loss`));
    if (!claimOk(claims, e.claim)) out.push(fault('trade-claim', e.id, `effect "${e.id}" must rest on a quoted claim or one marked as an inference`));
  }
  for (const id of ids.stakeholders) if (!list(model.effects).some((e) => e.stakeholder === id)) out.push(fault('trade-stakeholder-silent', id, `stakeholder "${id}" is named with no effect the document states`));
  return out;
}

function weighFaults(model, claims, ids) {
  const out = [];
  const weightings = new Map(list(model.weightings).map((w) => [w.id, w]));
  for (const w of weightings.values()) {
    if (list(w.order).length === 0 || list(w.order).some((k) => !ids.criteria.has(k))) out.push(fault('trade-dangling', w.id, `weighting "${w.id}" must order criteria the model has`));
    if (!claimOk(claims, w.claim)) out.push(fault('trade-claim', w.id, `weighting "${w.id}" must rest on the document's words (a quoted claim)`));
  }
  for (const x of list(model.conclusions)) {
    const w = weightings.get(x.weighting);
    if (!w || list(x.among).length < 2 || list(x.among).some((o) => !ids.options.has(o)) || !ids.options.has(x.best)) { out.push(fault('trade-dangling', x.id, `conclusion "${x.id}" must name a weighting, two or more options and its best`)); continue; }
    if (!claimOk(claims, x.claim)) out.push(fault('trade-claim', x.id, `conclusion "${x.id}" must rest on a quoted claim`));
    const got = rankBy(model, w.order, x.among).best;
    if (got !== x.best && x.flagged !== true) out.push(fault('trade-conclusion', x.id, `the document concludes ${x.best} under "${w.id}"; its own cells give ${got ?? 'no single best'} (flag the conclusion to teach the gap)`));
  }
  return out;
}

/**
 * @param {object} model mu-trade/1 @param {{ claims: Map<string, object> }} ctx the lesson's claims by id
 * @returns {{ code: string, id: string, message: string }[]}
 */
export function checkTrade(model, { claims = new Map() } = {}) {
  if (model?.format !== FORMAT || !Array.isArray(model.options) || !Array.isArray(model.criteria) || !Array.isArray(model.cells)) return [fault('trade-format', '', `not a ${FORMAT} model`)];
  const out = idFaults(model);
  if (list(model.options).length < 2) out.push(fault('trade-format', '', 'a trade-off weighs two or more options'));
  const ids = { options: new Set(list(model.options).map((o) => o.id)), criteria: new Set(list(model.criteria).map((k) => k.id)), stakeholders: new Set(list(model.stakeholders).map((s) => s.id)) };
  out.push(...cellFaults(model, claims, ids), ...effectFaults(model, claims, ids));
  if (out.length) return out;
  out.push(...weighFaults(model, claims, ids), ...readingFaults(model, claims));
  return out;
}
