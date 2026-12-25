/**
 * Pattern B1, chronology with sources: the model mu-chron/1 and its checker. Pure.
 *
 *   {
 *     format: 'mu-chron/1',
 *     span: { from, to },                                   whole years: the axis, fixed for the whole lesson
 *     actors:   [{ id, name: {en, ru}, born?, died?, claim? }]
 *     events:   [{ id, label: {en, ru}, when, claim, actors?: [actor ids], place?: {en, ru} }]
 *     relations:[{ id, from, to, type: 'causes'|'before'|'leads-to', claim?, mechanism?: {en, ru} }]
 *     sources:  [{ id, label: {en, ru}, kind: 'primary'|'secondary', made: when, about: [event ids], claim, attribution?: string }]
 *   }
 *   when = { from: 'YYYY' | 'YYYY-MM' | 'YYYY-MM-DD' | 'YYYYs', to?, approx?, basis: 'stated'|'computed'|'inference',
 *            from_year?, offset? }      computed: the year is from_year + offset, and from_year stands in the claim's quote
 *
 * Every date says where it comes from: a year the quote states, a year computed from one it states ("a year
 * before the Bolsheviks existed", written 1902), or an inference with its premises. The checker computes
 * what the dates imply and refuses what they contradict: a cause after its effect, an actor acting outside
 * a stated lifetime, a source made before what it shows, a stated kind (primary, secondary) the dates deny.
 */
export const FORMAT = 'mu-chron/1';
export const RELATION_TYPES = Object.freeze(['causes', 'before', 'leads-to']);
export const BASES = Object.freeze(['stated', 'computed', 'inference']);
export const KINDS = Object.freeze(['primary', 'secondary']);
/** A source made within this many years of the end of what it shows is primary (FORM.md, "Sources"). */
export const PRIMARY_YEARS = 2;

const ID = /^[A-Za-z0-9_.-]+$/;
const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const list = (v) => (Array.isArray(v) ? v : []);
const fault = (code, id, message) => ({ code, id, message });
const squash = (t) => String(t ?? '').replace(/\s+/gu, ' ');

/**
 * @param {string} text 'YYYY', 'YYYY-MM', 'YYYY-MM-DD' or 'YYYYs' (a decade)
 * @returns {{ from: number, to: number, precision: 'day'|'month'|'year'|'decade' } | null} years as numbers; `to` is the first moment after
 */
export function parseDate(text) {
  if (typeof text !== 'string') return null;
  let m = /^(\d{3})0s$/.exec(text);
  if (m) { const y = Number(`${m[1]}0`); return { from: y, to: y + 10, precision: 'decade' }; }
  m = /^(\d{4})(?:-(\d{2})(?:-(\d{2}))?)?$/.exec(text);
  if (!m) return null;
  const y = Number(m[1]);
  if (m[2] === undefined) return { from: y, to: y + 1, precision: 'year' };
  const mo = Number(m[2]);
  if (mo < 1 || mo > 12) return null;
  if (m[3] === undefined) return { from: y + (mo - 1) / 12, to: y + mo / 12, precision: 'month' };
  const d = Number(m[3]);
  if (d < 1 || d > 31) return null;
  const from = y + (mo - 1) / 12 + (d - 1) / 372;
  return { from, to: from + 1 / 372, precision: 'day' };
}

/** The interval of a `when`, or null when either end cannot be read or the range runs backwards. */
export function intervalOf(when) {
  if (!isObj(when)) return null;
  const a = parseDate(when.from);
  const b = when.to === undefined ? a : parseDate(when.to);
  if (!a || !b || b.to < a.to) return null;
  return { from: a.from, to: b.to, precision: a.precision };
}

const yearText = (s) => String(s).slice(0, 4);
/** A year stands in a quote as a whole number: "1905" is not inside "11905" or "19050". */
const statesYear = (quote, y) => new RegExp(`(?<!\\d)${y}(?!\\d)`, 'u').test(quote);
const MONTHS = Object.freeze([
  ['january', 'jan', 'январ'], ['february', 'feb', 'феврал'], ['march', 'mar', 'март'], ['april', 'apr', 'апрел'], ['may', 'may', 'ма'],
  ['june', 'jun', 'июн'], ['july', 'jul', 'июл'], ['august', 'aug', 'август'], ['september', 'sep', 'сентябр'], ['october', 'oct', 'октябр'],
  ['november', 'nov', 'ноябр'], ['december', 'dec', 'декабр'],
]);
/** A month or a day finer than the year must stand in the quote too (review 5): the month by name, the day as a number. */
// An approximate part of a year ("early 1917", "late 1916") may be drawn as a range of months.
const PART_OF_YEAR = /\b(early|late|mid|middle|spring|summer|autumn|fall|winter|начал[оае]|конц[еа]|середин[еау]|весн|лет[оа]|осен|зим)/u;

function statesPrecision(quote, text, approx = false) {
  const m = /^\d{4}-(\d{2})(?:-(\d{2}))?$/.exec(String(text));
  if (!m) return true;
  const q = quote.toLowerCase();
  if (approx && m[2] === undefined && PART_OF_YEAR.test(q)) return true;
  const [full, short, ru] = MONTHS[Number(m[1]) - 1] ?? [];
  const month = full && (q.includes(full) || new RegExp(`\\b${short}\\b`, 'u').test(q) || (ru.length > 2 && q.includes(ru)));
  if (!month) return false;
  return m[2] === undefined || new RegExp(`(?<!\\d)0?${Number(m[2])}(?!\\d)`, 'u').test(q);
}

function dateFaults(id, when, claim, claims) {
  const iv = intervalOf(when);
  if (!iv) return [fault('chron-date', id, `the date of "${id}" cannot be read, or ends before it starts`)];
  if (!BASES.includes(when.basis)) return [fault('chron-date-basis', id, `"${id}" does not say where its date comes from (stated, computed or inference)`)];
  if (!claim) return [];
  const quote = squash(claim.quote);
  if (when.basis === 'stated') {
    const years = [when.from, when.to].filter((v) => v !== undefined).map((v) => (/s$/.test(v) ? v.slice(0, 4) : yearText(v)));
    if (claim.provenance !== 'SOURCE' || years.some((y) => !statesYear(quote, y))) return [fault('chron-date-unstated', id, `"${id}" says its date is stated, but its quote does not state ${years.join(' and ')}`)];
    const exact = [when.from, when.to].filter((v) => v !== undefined);
    if (exact.some((v) => !statesPrecision(quote, v, when.approx === true))) return [fault('chron-date-unstated', id, `"${id}" states a month or a day its quote does not state; say only the year`)];
  } else if (when.basis === 'computed') {
    const sound = Number.isInteger(when.from_year) && Number.isInteger(when.offset) && when.from_year + when.offset === Math.floor(iv.from)
      && claim.provenance === 'SOURCE' && statesYear(quote, String(when.from_year));
    if (!sound) return [fault('chron-date-basis', id, `"${id}" computes its date, but not from a year its quote states (from_year + offset)`)];
  } else if (claims.get(claim.id)?.provenance !== 'INFERENCE') {
    return [fault('chron-date-basis', id, `"${id}" infers its date, but its claim is not an inference`)];
  }
  return [];
}

function idFaults(model) {
  const out = []; const seen = new Set();
  for (const item of [...list(model.actors), ...list(model.events), ...list(model.relations), ...list(model.sources)]) {
    if (!isObj(item) || typeof item.id !== 'string' || !ID.test(item.id)) { out.push(fault('chron-id', String(item?.id), `id "${String(item?.id)}" is not a plain id`)); continue; }
    if (seen.has(item.id)) out.push(fault('chron-id', item.id, `id "${item.id}" is used twice`));
    seen.add(item.id);
  }
  return out;
}

const claimOf = (claims, id) => (typeof id === 'string' && claims.has(id) && claims.get(id).type === 'claim' ? claims.get(id) : null);

function eventFaults(model, claims) {
  const out = [];
  const actors = new Map(list(model.actors).map((a) => [a.id, a]));
  for (const e of list(model.events)) {
    const claim = claimOf(claims, e.claim);
    if (!claim) out.push(fault('chron-event-unsourced', e.id, `event "${e.id}" cites no claim of this lesson`));
    out.push(...dateFaults(e.id, e.when, claim, claims));
    const iv = intervalOf(e.when);
    for (const a of list(e.actors)) {
      const actor = actors.get(a);
      if (!actor) { out.push(fault('chron-dangling', e.id, `event "${e.id}" names the actor "${a}", who is not in the model`)); continue; }
      if (!iv) continue;
      const born = Number.isInteger(actor.born) ? actor.born : -Infinity;
      const died = Number.isInteger(actor.died) ? actor.died + 1 : Infinity;
      if (iv.to <= born || iv.from >= died) out.push(fault('chron-anachronism', e.id, `"${actor.id}" acts in "${e.id}" outside the lifetime the model states (${actor.born ?? '?'}–${actor.died ?? '?'})`));
    }
  }
  return out;
}

function relationFaults(model, claims) {
  const out = [];
  const events = new Map(list(model.events).map((e) => [e.id, intervalOf(e.when)]));
  for (const r of list(model.relations)) {
    if (!RELATION_TYPES.includes(r.type)) { out.push(fault('chron-relation', r.id, `relation "${r.id}" has an unknown type`)); continue; }
    if (!events.has(r.from) || !events.has(r.to)) { out.push(fault('chron-dangling', r.id, `relation "${r.id}" joins an event that is not in the model`)); continue; }
    const a = events.get(r.from); const b = events.get(r.to);
    if (a && b && a.from > b.from) out.push(fault('chron-order', r.id, `in "${r.id}" "${r.from}" comes after "${r.to}", so it cannot come before or cause it`));
    if (r.type !== 'causes') continue;
    const claim = claimOf(claims, r.claim);
    const quoted = claim?.provenance === 'SOURCE' && squash(claim.quote).trim() !== '';
    const reasoned = claim?.provenance === 'INFERENCE' && isObj(r.mechanism) && squash(r.mechanism.en).trim() !== '';
    if (!quoted && !reasoned) out.push(fault('chron-cause-bare', r.id, `the cause "${r.id}" has neither a quote nor an inference that states how it worked`));
  }
  return out;
}

/**
 * The kind a source has: primary when it was made during what it shows or within PRIMARY_YEARS after, or when
 * a quoted claim (`witness`) says its maker took part, however late they wrote it; secondary otherwise.
 * @param {object} source @param {object[]} events @param {Map<string, object>} [claims]
 * @returns {'primary'|'secondary'|null} null when its dates cannot be read
 */
export function sourceKindOf(source, events, claims = new Map()) {
  const made = intervalOf(source?.made);
  const about = list(source?.about).map((id) => list(events).find((e) => e.id === id)).filter(Boolean).map((e) => intervalOf(e.when)).filter(Boolean);
  if (!made || about.length === 0) return null;
  const witness = claimOf(claims, source.witness);
  if (witness?.provenance === 'SOURCE' && squash(witness.quote).trim() !== '') return 'primary';
  const end = Math.max(...about.map((iv) => iv.to));
  // `end` is exclusive (an event of 1905 ends at 1906): within PRIMARY_YEARS after it means before end + PRIMARY_YEARS.
  return made.from < end + PRIMARY_YEARS ? 'primary' : 'secondary';
}

function sourceFaults(model, claims) {
  const out = [];
  const events = new Map(list(model.events).map((e) => [e.id, e]));
  for (const s of list(model.sources)) {
    const claim = claimOf(claims, s.claim);
    if (!claim) out.push(fault('chron-event-unsourced', s.id, `source "${s.id}" cites no claim of this lesson`));
    out.push(...dateFaults(s.id, s.made, claim, claims));
    if (!KINDS.includes(s.kind)) out.push(fault('chron-source-kind', s.id, `source "${s.id}" is neither primary nor secondary`));
    const about = list(s.about).map((id) => events.get(id));
    if (about.length === 0 || about.some((e) => !e)) { out.push(fault('chron-dangling', s.id, `source "${s.id}" shows an event that is not in the model, or none`)); continue; }
    const made = intervalOf(s.made);
    const first = Math.min(...about.map((e) => intervalOf(e.when)?.from ?? Infinity));
    if (made && made.to <= first) { out.push(fault('chron-source-early', s.id, `source "${s.id}" was made before what it shows`)); continue; }
    if (s.witness !== undefined && !claimOf(claims, s.witness)) out.push(fault('chron-dangling', s.id, `source "${s.id}" names a witness claim that is not in the lesson`));
    const kind = sourceKindOf(s, list(model.events), claims);
    if (kind && KINDS.includes(s.kind) && kind !== s.kind) out.push(fault('chron-source-kind', s.id, `source "${s.id}" is called ${s.kind}, but its dates make it ${kind}`));
  }
  return out;
}

function spanFaults(model) {
  const sp = model.span;
  if (!isObj(sp) || !Number.isInteger(sp.from) || !Number.isInteger(sp.to) || sp.from >= sp.to) return [fault('chron-span', '', 'the model has no span of whole years, from before to')];
  const out = [];
  for (const item of [...list(model.events).map((e) => [e.id, e.when]), ...list(model.sources).map((s) => [s.id, s.made])]) {
    const iv = intervalOf(item[1]);
    if (iv && (iv.from < sp.from || iv.to > sp.to + 1)) out.push(fault('chron-span', item[0], `"${item[0]}" lies outside the span ${sp.from}–${sp.to}`));
  }
  return out;
}

/**
 * @param {unknown} model a mu-chron/1 model
 * @param {{ claims: Map<string, object> }} ctx the lesson's knowledge nodes by id
 * @returns {{ code: string, id: string, message: string }[]} empty when the model is sound
 */
export function checkChron(model, { claims = new Map() } = {}) {
  if (!isObj(model) || model.format !== FORMAT || !Array.isArray(model.events)) return [fault('chron-format', '', `not a ${FORMAT} model`)];
  const ids = idFaults(model);
  if (ids.length) return ids;
  return [...spanFaults(model), ...eventFaults(model, claims), ...relationFaults(model, claims), ...sourceFaults(model, claims)];
}
