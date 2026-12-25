/**
 * Pattern A3, the model mu-stock/1: stocks and the flows that fill and drain them, each flow under one rate
 * law of a small closed set; every number stated by a quote, worked out from stated numbers, or marked as an
 * assumption. Pure and deterministic.
 *
 *   model = { format: 'mu-stock/1', time, stocks, flows, behaviours }
 *     time      { unit: 'yr'|'d', show?: { unit, factor }, step, horizon }   step and horizon in the shown unit
 *     stock     { id, label: { en, ru }, unit, init: number, show?: { per: number, scale, unit } }   shown = value / per × scale
 *     flow      { id, label, to?: stockId, from?: stockId, law, rate?|k?, target?, held?: claimId }
 *       law 'constant'      rate                           (stock unit per time unit)
 *       law 'proportional'  k × stock                       (k per time unit; out of `from`)
 *       law 'difference'    k × (stock − target)            (out of `from`: it pulls the stock toward `target`)
 *       held: a what-if keeps this flow at its stated size; it must rest on an ASSUMPTION the lesson states
 *     number    { value, basis: 'stated'|'computed', claims: [claimId], calc? }
 *       stated:   the value is written in a quote of its claims
 *       computed: calc { op: 'mul'|'div'|'perTime', args, scale?, from?, to? } gives the value within 0.5%,
 *                 every argument written in a quote of its claims (a unit conversion's constants excepted)
 *     behaviour { id, kind: 'flow-at-start'|'steady-at-start'|'settles', flow?, value?, tolerance, claims }
 *       what the document says the stock does; the model must reproduce it within the tolerance (a share)
 *
 *   ratesAt(model, levels, { set })     -> { flowId: rate }         set: { flowId: rate } a what-if's new sizes
 *   netAt(model, levels, opts)          -> { stockId: d stock / dt }
 *   equilibriumOf(model, opts)          -> { stockId: level } | null   analytic; null where no law pulls back
 *   simulate(model, { set, horizon })   -> { step, points: [{ t, [stockId]: level }] }   classic RK4, fixed step
 *   timeToShare(model, { set, share })  -> model time (years or days) until the stock covers `share` of the way
 *   checkStock(model, { claims })       -> faults
 */
export const FORMAT = 'mu-stock/1';
export const LAWS = Object.freeze(['constant', 'proportional', 'difference']);
export const TIME_UNITS = Object.freeze({ yr: 365, d: 1 });     // days in one unit
const TOLERANCE = 0.005;
// The constants of a unit conversion, which no document needs to state.
const CONVERSION = new Set([365, 1000, 0.001]);

const list = (v) => (Array.isArray(v) ? v : []);
const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const isNum = (v) => typeof v === 'number' && Number.isFinite(v);
const fault = (code, id, message) => ({ code, id, message });
// A number stands alone; a sign before it ("-240") is the table's, not part of the number.
const NUMBER = /(?<![\p{L}\d.,])\d+(?:[.,]\d+)?(?![\p{L}\d])/gu;
export const numbersIn = (s) => (String(s ?? '').match(NUMBER) ?? []).map((n) => Number(n.replace(',', '.')));

const OPS = Object.freeze({
  mul: (c) => c.args.reduce((a, b) => a * b, 1) * (c.scale ?? 1),
  div: (c) => (c.args[0] / c.args[1]) * (c.scale ?? 1),
  // A time in one unit as a rate per another: 26 days -> 365 / 26 per year.
  perTime: (c) => (TIME_UNITS[c.to] / TIME_UNITS[c.from]) / c.args[0],
});

/** A number's value: a bare number, or `{ value }`. */
export const valueOf = (n) => (isNum(n) ? n : isObj(n) && isNum(n.value) ? n.value : NaN);

const stockOf = (model, id) => list(model.stocks).find((s) => s.id === id);

/** @returns {Record<string, number>} each flow's rate at these levels, a what-if's sizes in place of the model's */
export function ratesAt(model, levels, { set = {} } = {}) {
  const out = {};
  for (const f of list(model.flows)) {
    if (Object.hasOwn(set, f.id)) { out[f.id] = set[f.id]; continue; }
    const at = levels[f.from ?? f.to];
    if (f.law === 'constant') out[f.id] = valueOf(f.rate);
    else if (f.law === 'proportional') out[f.id] = valueOf(f.k) * at;
    else if (f.law === 'difference') out[f.id] = valueOf(f.k) * (at - valueOf(f.target));
    else throw new RangeError(`A3: flow "${f.id}" has no rate law`);
  }
  return out;
}

export function netAt(model, levels, opts) {
  const rates = ratesAt(model, levels, opts);
  const out = Object.fromEntries(list(model.stocks).map((s) => [s.id, 0]));
  for (const f of list(model.flows)) {
    if (f.to !== undefined) out[f.to] += rates[f.id];
    if (f.from !== undefined) out[f.from] -= rates[f.id];
  }
  return out;
}

export const startOf = (model) => Object.fromEntries(list(model.stocks).map((s) => [s.id, valueOf(s.init)]));

/**
 * Each stock's balance is linear in its own level: d/dt = a − b × level (flows join one stock to the outside).
 * The level where it stands still is a / b, when b > 0; a stock nothing pulls back has none.
 */
export function equilibriumOf(model, { set = {} } = {}) {
  const out = {};
  for (const s of list(model.stocks)) {
    const at0 = netAt(model, { ...startOf(model), [s.id]: 0 }, { set })[s.id];
    const at1 = netAt(model, { ...startOf(model), [s.id]: 1 }, { set })[s.id];
    const b = at0 - at1;
    if (!(b > 1e-12)) return null;
    out[s.id] = at0 / b;
  }
  return out;
}

/** The step and horizon in the model's own time unit. */
function clockOf(model) {
  const factor = model.time?.show?.factor ?? 1;
  return { step: model.time.step / factor, horizon: model.time.horizon / factor };
}

export function simulate(model, { set = {}, horizon } = {}) {
  const clock = clockOf(model);
  const end = horizon ?? clock.horizon;
  const h = clock.step;
  const add = (a, d, w) => Object.fromEntries(Object.keys(a).map((k) => [k, a[k] + d[k] * w]));
  let y = startOf(model);
  const points = [{ t: 0, ...y }];
  const n = Math.round(end / h);
  for (let i = 1; i <= n; i += 1) {
    const k1 = netAt(model, y, { set }); const k2 = netAt(model, add(y, k1, h / 2), { set });
    const k3 = netAt(model, add(y, k2, h / 2), { set }); const k4 = netAt(model, add(y, k3, h), { set });
    y = Object.fromEntries(Object.keys(y).map((k) => [k, y[k] + (h / 6) * (k1[k] + 2 * k2[k] + 2 * k3[k] + k4[k])]));
    points.push({ t: i * h, ...y });
  }
  return { step: h, points };
}

/** The first time the (first) stock has covered `share` of the way from its start to its new equilibrium. */
export function timeToShare(model, { set = {}, share = 0.5, stock } = {}) {
  const id = stock ?? list(model.stocks)[0]?.id;
  const eq = equilibriumOf(model, { set });
  if (!eq) return null;
  const from = startOf(model)[id]; const to = eq[id];
  if (Math.abs(to - from) < 1e-12) return 0;
  const run = simulate(model, { set });
  for (let i = 1; i < run.points.length; i += 1) {
    const a = (run.points[i - 1][id] - from) / (to - from); const b = (run.points[i][id] - from) / (to - from);
    if (b >= share) return run.points[i - 1].t + ((share - a) / (b - a)) * run.step;
  }
  return null;
}

/** A level as the lesson shows it (a concentration from an amount, say). */
export function shownOf(model, stockId, level) {
  const s = stockOf(model, stockId);
  return s?.show ? (level / valueOf(s.show.per)) * (s.show.scale ?? 1) : level;
}

// ---- the check -----------------------------------------------------------------------------------------

function numberFaults(n, where, claims) {
  if (isNum(n)) return [fault('a3-unsourced', where, `${where} is a bare number: it must say which claim states it`)];
  if (!isObj(n) || !isNum(n.value)) return [fault('a3-number', where, `${where} is not a number`)];
  const own = list(n.claims).map((id) => claims.get(id));
  if (!own.length || own.some((c) => !c)) return [fault('a3-unsourced', where, `${where} rests on no claim of this lesson`)];
  const stated = new Set(own.flatMap((c) => numbersIn(c.quote)));
  const said = (x) => stated.has(x) || stated.has(Math.abs(x));
  if (n.basis === 'stated') return said(n.value) ? [] : [fault('a3-number', where, `${where} is ${n.value}, which no quote of its claims states`)];
  if (n.basis !== 'computed' || !isObj(n.calc) || !Object.hasOwn(OPS, n.calc.op) || !list(n.calc.args).every(isNum)) {
    return [fault('a3-calc', where, `${where} is neither stated nor worked out by a known calculation`)];
  }
  const out = list(n.calc.args).filter((a) => !CONVERSION.has(a) && !said(a)).map((a) => fault('a3-number', where, `${where} is worked out from ${a}, which no quote of its claims states`));
  // A scale only converts units: anything else would be a number of the lesson's own in a computed value.
  if (n.calc.scale !== undefined && !CONVERSION.has(n.calc.scale)) out.push(fault('a3-calc', where, `${where} is scaled by ${n.calc.scale}, which is not a unit conversion (${[...CONVERSION].join(', ')})`));
  if (n.calc.op === 'perTime' && !(Object.hasOwn(TIME_UNITS, n.calc.from) && Object.hasOwn(TIME_UNITS, n.calc.to))) out.push(fault('a3-unit', where, `${where} converts between unknown time units`));
  const got = OPS[n.calc.op](n.calc);
  if (!(Math.abs(got - n.value) <= TOLERANCE * Math.abs(got))) out.push(fault('a3-calc', where, `${where} is ${n.value}; its calculation gives ${got}`));
  return out;
}

function flowFaults(model, f, claims) {
  const out = [];
  const stocks = new Set(list(model.stocks).map((s) => s.id));
  if (!LAWS.includes(f.law)) return [fault('a3-law', f.id, `flow "${f.id}" has no rate law of ${LAWS.join(', ')}`)];
  const ends = [f.from, f.to].filter((x) => x !== undefined);
  if (ends.length !== 1 || !stocks.has(ends[0])) out.push(fault('a3-dangling', f.id, `flow "${f.id}" must join exactly one stock of the model to the outside`));
  if (f.law !== 'constant' && f.from === undefined) out.push(fault('a3-law', f.id, `flow "${f.id}": a law of the stock's level drains it, so it flows out`));
  if (f.law === 'constant') out.push(...numberFaults(f.rate, `${f.id}.rate`, claims));
  else out.push(...numberFaults(f.k, `${f.id}.k`, claims));
  if (f.law === 'difference') out.push(...numberFaults(f.target, `${f.id}.target`, claims));
  if (f.held !== undefined && claims.get(f.held)?.provenance !== 'ASSUMPTION') out.push(fault('a3-held', f.id, `flow "${f.id}" is held in a what-if: that must rest on an ASSUMPTION the lesson states`));
  return out;
}

function behaviourFaults(model, b, claims) {
  const where = `behaviour "${b.id}"`;
  const own = list(b.claims).map((id) => claims.get(id));
  if (!own.length || own.some((c) => !c)) return [fault('a3-unsourced', b.id, `${where} rests on no claim of this lesson`)];
  const tol = isNum(b.tolerance) && b.tolerance > 0 && b.tolerance <= 0.1 ? b.tolerance : null;
  if (tol === null) return [fault('a3-behaviour', b.id, `${where} needs a tolerance above 0 and at most 0.1 (a share)`)];
  const start = startOf(model);
  const stated = new Set(own.flatMap((c) => numbersIn(c.quote)));
  if (b.kind === 'flow-at-start') {
    if (!stated.has(b.value)) return [fault('a3-behaviour', b.id, `${where} says ${b.value}, which no quote of its claims states`)];
    const got = ratesAt(model, start)[b.flow];
    return Math.abs(got - b.value) <= tol * Math.abs(b.value) ? [] : [fault('a3-behaviour', b.id, `${where}: the model gives ${got}, the document ${b.value}`)];
  }
  if (b.kind === 'steady-at-start') {
    const net = netAt(model, start);
    const scale = Math.max(...list(model.flows).map((f) => Math.abs(ratesAt(model, start)[f.id])));
    return Object.values(net).every((d) => Math.abs(d) <= tol * scale) ? [] : [fault('a3-behaviour', b.id, `${where}: the document's budget closes, the model's does not (${JSON.stringify(net)})`)];
  }
  if (b.kind === 'settles') {
    const eq = equilibriumOf(model);
    const got = eq ? shownOf(model, b.stock, eq[b.stock]) : NaN;
    if (!stated.has(b.value)) return [fault('a3-behaviour', b.id, `${where} says ${b.value}, which no quote of its claims states`)];
    return Math.abs(got - b.value) <= tol * Math.abs(b.value) ? [] : [fault('a3-behaviour', b.id, `${where}: the model settles at ${got}, the document says ${b.value}`)];
  }
  return [fault('a3-behaviour', b.id, `${where} is of an unknown kind`)];
}

// A stock's amount and how it is shown per volume: the pairs whose conversion is known, and its factor
// (an amount in Mmol per a volume in 10^6 m3 is mmol per m3, which is µmol per litre: ×1000 gives µM).
const SHOW_UNITS = Object.freeze({ 'Mmol→µM': 1000, 'Mmol→mM': 1, 'kmol→µM': 1, 'Mg→mg/L': 1, 't→mg/L': 1 });

/** The shown time unit is a known one, and its factor is the ratio of the two units. */
function timeUnitFaults(time) {
  if (!isObj(time) || time.show === undefined) return [];
  const { unit, factor } = time.show ?? {};
  const want = Object.hasOwn(TIME_UNITS, unit) && Object.hasOwn(TIME_UNITS, time.unit) ? TIME_UNITS[time.unit] / TIME_UNITS[unit] : null;
  if (want === null) return [fault('a3-unit', 'time', `the time is shown in "${unit}", which is not one of ${Object.keys(TIME_UNITS).join(', ')}`)];
  return factor === want ? [] : [fault('a3-unit', 'time', `one ${time.unit} is ${want} ${unit}, not ${factor}`)];
}

/** A stock shown per volume is shown in a unit whose conversion from its own is known, by that factor. */
function stockUnitFaults(s) {
  if (s.show === undefined) return [];
  const pair = `${s.unit}→${s.show.unit}`;
  if (!Object.hasOwn(SHOW_UNITS, pair)) return [fault('a3-unit', s.id, `stock "${s.id}" in ${s.unit} is shown in ${s.show.unit}: no known conversion joins them`)];
  return (s.show.scale ?? 1) === SHOW_UNITS[pair] ? [] : [fault('a3-unit', s.id, `${pair} is a factor of ${SHOW_UNITS[pair]}, not ${s.show.scale ?? 1}`)];
}

/** @param {object} model @param {{ claims: Map<string, object> }} ctx @returns {{ code, id, message }[]} */
export function checkStock(model, { claims = new Map() } = {}) {
  if (!isObj(model) || model.format !== FORMAT) return [fault('a3-format', '', `not a ${FORMAT} model`)];
  const out = [];
  if (!isObj(model.time) || !Object.hasOwn(TIME_UNITS, model.time.unit) || !(model.time.step > 0) || !(model.time.horizon > model.time.step)) {
    out.push(fault('a3-unit', 'time', `the model's time unit is one of ${Object.keys(TIME_UNITS).join(', ')}, with a step above zero and a longer horizon`));
  }
  if (!list(model.stocks).length) out.push(fault('a3-format', '', 'the model has no stock'));
  out.push(...timeUnitFaults(model.time));
  for (const s of list(model.stocks)) {
    if (typeof s.unit !== 'string' || s.unit.trim() === '') out.push(fault('a3-unit', s.id, `stock "${s.id}" names no unit`));
    else out.push(...stockUnitFaults(s));
    out.push(...numberFaults(s.init, `${s.id}.init`, claims));
    if (s.show !== undefined) out.push(...numberFaults(s.show.per, `${s.id}.show.per`, claims));
  }
  if (out.length) return out;
  for (const f of list(model.flows)) out.push(...flowFaults(model, f, claims));
  if (out.length) return out;
  for (const b of list(model.behaviours)) out.push(...behaviourFaults(model, b, claims));
  return out;
}
