/**
 * Pattern A5, the model mu-cycle/1: a working cycle drawn on two state axes, temperature over entropy (T–s),
 * as the document draws it. Corners are states; legs join them under a law (an isotherm keeps T, a reversible
 * adiabat keeps s). Every check is exact (rational arithmetic shared with A4): a loop that closes, each leg
 * obeying its law, the heat of each leg as the area under it, the net work by the first law equal to the
 * enclosed area, and every result the document states reproduced. Pure.
 *
 *   model = { format: 'mu-cycle/1', axes: { x, y }, states, legs, start, cases, behaviours }
 *     state     { id, x: name, y: name }               names of numbers in each case
 *     leg       { id, from, to, law: 'isothermal'|'adiabatic', label, claims }
 *     case      { id, label, numbers: { name: number } }
 *     number    { value, basis: 'stated'|'computed'|'illustration', claims, calc?: { op: 'add'|'sub'|'mul'|'div', args } }
 *               args are literal numbers (each stated by a quote of the number's claims) or names of the case
 *     behaviour { id, case, quantity: 'eta'|'W'|'QH'|'QC'|<number name>, value, digits, claims }   eta in percent
 *
 *   loopOf(model)             -> leg ids from the start state round to it, or null when there is no single loop
 *   runOf(model, caseId)      -> { numbers, states, Q, W, QH, QC, eta, carnot, area, sense, areaEqualsWork, etaIsCarnot }
 *   lawHolds(leg, from, to)   -> does the leg keep what its law keeps
 *   checkCycle(model, { claims }) -> faults
 */
import { rat, fromDecimal, add, sub, mul, div, eq, toNumber } from '../a4-transformation/rational.js';

export const FORMAT = 'mu-cycle/1';
export const LAWS = Object.freeze(['isothermal', 'adiabatic']);
export const QUANTITIES = Object.freeze(['eta', 'W', 'QH', 'QC']);
const BASES = Object.freeze(['stated', 'computed', 'illustration']);
const OPS = Object.freeze({ add, sub, mul, div });

const list = (v) => (Array.isArray(v) ? v : []);
const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const isNum = (v) => typeof v === 'number' && Number.isFinite(v);
const fault = (code, id, message) => ({ code, id, message });
const ZERO = rat(0);
const sign = (r) => (r.n > 0n ? 1 : r.n < 0n ? -1 : 0);

// A number as English and Russian write it: "2,421" (a thousands comma), "23.3", "23,3". A number glued to a
// letter ("140oF" in a scanned solution) is not read: it is a symbol, not a value.
const NUMBER = /(?<![\p{L}\d.,])\d{1,3}(?:,\d{3})+(?![\d.,]*\d)|(?<![\p{L}\d.,])\d+(?:[.,]\d+)?(?![\p{L}\d])/gu;
export function numbersIn(s) {
  return (String(s ?? '').match(NUMBER) ?? []).map((t) => (/^\d{1,3}(?:,\d{3})+$/.test(t) ? Number(t.replace(/,/g, '')) : Number(t.replace(',', '.'))));
}

export const caseOf = (model, id) => list(model?.cases).find((c) => c.id === id) ?? null;
const stateOf = (model, id) => list(model.states).find((s) => s.id === id);

export function loopOf(model) {
  const legs = list(model?.legs);
  if (!legs.length || !stateOf(model, model.start)) return null;
  const out = [];
  let at = model.start;
  for (let i = 0; i < legs.length; i += 1) {
    const next = legs.filter((l) => l.from === at);
    if (next.length !== 1 || out.includes(next[0].id)) return null;
    out.push(next[0].id);
    at = next[0].to;
  }
  return at === model.start && out.length === legs.length ? out : null;
}

/** Resolve a case's numbers exactly; a name that refers to itself, or to nothing, throws a RangeError. */
export function numbersOf(model, caseId) {
  const c = caseOf(model, caseId);
  if (!c) throw new RangeError(`A5: no case "${caseId}"`);
  const memo = new Map();
  const visit = (name, path) => {
    if (memo.has(name)) return memo.get(name);
    if (path.includes(name)) throw new RangeError(`A5: "${name}" in case "${caseId}" is worked out from itself`);
    const num = c.numbers?.[name];
    if (!isObj(num)) throw new RangeError(`A5: case "${caseId}" has no number "${name}"`);
    let v;
    if (num.calc) {
      const op = OPS[num.calc.op];
      const args = list(num.calc.args);
      if (!op || args.length !== 2) throw new RangeError(`A5: "${caseId}.${name}" has no calculation of two arguments`);
      const [a, b] = args.map((x) => (typeof x === 'string' ? visit(x, [...path, name]) : fromDecimal(x)));
      v = op(a, b);
    } else v = fromDecimal(num.value);
    memo.set(name, v);
    return v;
  };
  for (const name of Object.keys(c.numbers ?? {})) visit(name, []);
  return Object.fromEntries(memo);
}

export const lawHolds = (leg, from, to) => (leg.law === 'isothermal' ? eq(from.y, to.y) : leg.law === 'adiabatic' ? eq(from.x, to.x) : false);

/** The heat taken in along a straight leg on T–s axes: the area under it, (T_from + T_to)/2 × (s_to − s_from). */
const heatOf = (from, to) => mul(div(add(from.y, to.y), rat(2)), sub(to.x, from.x));

export function runOf(model, caseId) {
  const numbers = numbersOf(model, caseId);
  const at = (name) => {
    if (!Object.hasOwn(numbers, name)) throw new RangeError(`A5: case "${caseId}" has no number "${name}"`);
    return numbers[name];
  };
  const states = Object.fromEntries(list(model.states).map((s) => [s.id, { x: at(s.x), y: at(s.y) }]));
  const loop = loopOf(model);
  if (!loop) throw new RangeError('A5: the legs do not make one loop from the start state');
  const legs = loop.map((id) => list(model.legs).find((l) => l.id === id));
  const Q = {};
  let W = ZERO; let QH = ZERO; let QC = ZERO; let twice = ZERO;
  for (const leg of legs) {
    const a = states[leg.from]; const b = states[leg.to];
    const q = heatOf(a, b);
    Q[leg.id] = q;
    W = add(W, q);
    if (sign(q) > 0) QH = add(QH, q); else QC = sub(QC, q);
    twice = add(twice, sub(mul(a.x, b.y), mul(b.x, a.y)));
  }
  const area = div(twice, rat(2));
  const ys = Object.values(states).map((s) => s.y);
  const hot = ys.reduce((m, y) => (toNumber(y) > toNumber(m) ? y : m));
  const cold = ys.reduce((m, y) => (toNumber(y) < toNumber(m) ? y : m));
  const eta = sign(QH) > 0 ? div(W, QH) : null;
  const carnot = sign(hot) > 0 ? sub(rat(1), div(cold, hot)) : null;
  return {
    numbers, states, Q, W, QH, QC, eta, carnot, area, loop,
    // On axes that grow up and to the right, a clockwise loop has a negative signed area: work comes out.
    sense: sign(area) < 0 ? 'clockwise' : 'anticlockwise',
    areaEqualsWork: eq(W, sub(ZERO, area)),
    etaIsCarnot: eta !== null && carnot !== null && eq(eta, carnot),
  };
}

/** A quantity of a run as a plain number: efficiency in percent, heat and work in the case's unit, or a number by name. */
export function quantityOf(run, quantity) {
  if (quantity === 'eta') return run.eta === null ? NaN : toNumber(run.eta) * 100;
  if (QUANTITIES.includes(quantity)) return toNumber(run[quantity]);
  return Object.hasOwn(run.numbers, quantity) ? toNumber(run.numbers[quantity]) : NaN;
}

const roundHalfUp = (v, digits) => Math.round(v * 10 ** digits + 1e-9) / 10 ** digits;

// Names of the quantities a cycle's document states: temperatures, heats, work, efficiency.
const DOCUMENT_QUANTITY = /^(?:T|Q|W|eta|η)/;

function numberFaults(c, name, num, claims) {
  const id = `${c.id}.${name}`;
  if (!isObj(num) || !BASES.includes(num.basis)) return [fault('a5-number', id, `"${id}" is not a number with a basis (${BASES.join(', ')})`)];
  const cited = list(num.claims).map((x) => claims.get(x));
  if (!cited.length || cited.some((x) => x?.type !== 'claim')) return [fault('a5-number', id, `"${id}" cites no claim of this lesson`)];
  const stated = new Set(cited.flatMap((x) => numbersIn(x.quote)));
  // The lesson's own numbers place a drawing (an entropy, a width); a temperature, a heat, a work or an
  // efficiency is what the document is about and must be stated or worked out from what it states.
  if (num.basis === 'illustration' && DOCUMENT_QUANTITY.test(name)) return [fault('a5-illustration', id, `"${id}" is a temperature, heat, work or efficiency: the document's, never the lesson's own`)];
  if (num.basis === 'illustration') return cited.some((x) => x.provenance === 'ILLUSTRATION') ? [] : [fault('a5-number', id, `"${id}" is the lesson's own: it must cite an ILLUSTRATION claim`)];
  if (num.basis === 'stated') return isNum(num.value) && stated.has(num.value) ? [] : [fault('a5-number', id, `"${id}" = ${num.value} is stated by no quote of its claims`)];
  if (!isObj(num.calc) || !Object.hasOwn(OPS, num.calc.op)) return [fault('a5-number', id, `"${id}" is computed but has no calculation (${Object.keys(OPS).join(', ')})`)];
  const out = [];
  for (const arg of list(num.calc.args)) {
    if (typeof arg === 'string') { if (!Object.hasOwn(c.numbers, arg)) out.push(fault('a5-number', id, `"${id}" is worked out from "${arg}", which the case does not have`)); continue; }
    if (!stated.has(arg)) out.push(fault('a5-number', id, `"${id}" is worked out from ${arg}, which no quote of its claims states`));
  }
  return out;
}

function legFaults(model, claims) {
  const out = [];
  const states = new Set(list(model.states).map((s) => s.id));
  for (const leg of list(model.legs)) {
    if (!LAWS.includes(leg.law)) out.push(fault('a5-leg', leg.id, `leg "${leg.id}" names the law "${leg.law}"; a leg is ${LAWS.join(' or ')}`));
    if (!list(leg.claims).length || list(leg.claims).some((x) => claims.get(x)?.type !== 'claim')) out.push(fault('a5-leg', leg.id, `leg "${leg.id}" cites no claim of this lesson`));
    for (const end of [leg.from, leg.to]) if (!states.has(end)) out.push(fault('a5-leg', leg.id, `leg "${leg.id}" joins "${end}", which is not a state`));
  }
  if (!loopOf(model)) out.push(fault('a5-loop', '', 'the legs do not make one loop from the start state back to it'));
  return out;
}

function caseFaults(model, c, claims) {
  const out = [];
  for (const [name, num] of Object.entries(c.numbers ?? {})) out.push(...numberFaults(c, name, num, claims));
  if (out.length) return out;
  let run;
  try { run = runOf(model, c.id); } catch (e) {
    if (e instanceof RangeError) return [fault('a5-run', c.id, e.message)];
    throw e;
  }
  for (const leg of list(model.legs)) {
    if (LAWS.includes(leg.law) && !lawHolds(leg, run.states[leg.from], run.states[leg.to])) out.push(fault('a5-law', leg.id, `in case "${c.id}", leg "${leg.id}" does not keep what an ${leg.law} leg keeps`));
  }
  if (!run.areaEqualsWork) out.push(fault('a5-first-law', c.id, `in case "${c.id}", the net work is not the enclosed area`));
  return out;
}

function behaviourFaults(model, claims) {
  const out = [];
  for (const b of list(model.behaviours)) {
    const quoted = list(b.claims).flatMap((x) => numbersIn(claims.get(x)?.quote));
    if (!quoted.includes(b.value)) { out.push(fault('a5-behaviour', b.id, `"${b.id}" = ${b.value} is stated by no quote of its claims`)); continue; }
    let got;
    try { got = quantityOf(runOf(model, b.case), b.quantity); } catch (e) {
      if (e instanceof RangeError) { out.push(fault('a5-behaviour', b.id, e.message)); continue; }
      throw e;
    }
    const digits = isNum(b.digits) ? b.digits : 0;
    if (!(roundHalfUp(got, digits) === b.value)) out.push(fault('a5-behaviour', b.id, `the document states ${b.value} for "${b.id}"; the cycle gives ${roundHalfUp(got, digits)}`));
  }
  return out;
}

/** @param {object} model @param {{ claims: Map<string, object> }} ctx */
export function checkCycle(model, { claims = new Map() } = {}) {
  if (!isObj(model) || model.format !== FORMAT || !isObj(model.axes)) return [fault('a5-model', '', `the model is not ${FORMAT}`)];
  const out = legFaults(model, claims);
  if (!list(model.cases).length) out.push(fault('a5-model', '', 'the model has no case'));
  if (out.length) return out;
  for (const c of list(model.cases)) out.push(...caseFaults(model, c, claims));
  if (out.length) return out;
  out.push(...behaviourFaults(model, claims));
  return out;
}
