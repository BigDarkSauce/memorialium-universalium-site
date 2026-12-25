/**
 * Pattern A8, the model mu-gradient/1: a difference (temperature, concentration, pressure, voltage) across a
 * barrier of layers drives a flux down the gradient. One algebra for a closed set of laws: each layer resists by
 * its thickness over its coefficient, the resistances add in series, and the flux per area is the difference
 * over their sum. Every number is stated by a quote, worked out from stated numbers, or the lesson's own
 * example. Pure and deterministic.
 *
 *   model = { format: 'mu-gradient/1', law, units, time?, cases: [case] }
 *     units  { drive, thickness, perLength, coef, flux, rate?, area? }   perLength: thickness units per coefficient
 *            length unit (12 when the document writes inches and its conductivity is per foot)
 *     case   { id, sides: [side, side], drive?: number, area?: number, layers: [layer], behaviours: [behaviour] }
 *     side   { id, label: { en, ru }, value?: number, held: true } | { ..., value: number, capacity: number }
 *            held: a reservoir kept at its value; capacity: a body that warms or cools as heat flows
 *     layer  { id, label, thickness: number, coef: number }      listed from sides[0] to sides[1]
 *     number { value, basis: 'stated'|'computed', claims: [claimId], calc? }   as in A3
 *     behaviour { id, kind: 'flux'|'rate'|'resistance'|'drop', layer?, value, tolerance, claims }
 *
 *   resistanceOf(model, case, layerId, { set })  totalOf, driveOf, hotOf, fluxOf, rateOf, dropsOf, profileOf
 *   equilibriumOf(model, case)  -> one temperature, or null when both sides are held (the flux is steady)
 *   simulate(model, case, { horizon })  -> RK4 at model.time.step; a held side stays, a capacity side moves
 *   checkGradient(model, { claims })    -> faults
 *   set: { [layerId]: thickness } a what-if's thickness, in the document's unit
 */
export const FORMAT = 'mu-gradient/1';
/** Each law: what drives it (its units) and the coefficient that conducts. One algebra serves all four. */
export const LAW_UNITS = Object.freeze({
  fourier: Object.freeze(['°F', '°C', 'K']),
  fick: Object.freeze(['mol/m3', 'mmol/L', 'mg/L', 'g/L', 'kg/m3']),
  darcy: Object.freeze(['Pa', 'kPa', 'psi', 'm', 'ft']),
  ohm: Object.freeze(['V', 'mV']),
});
export const LAWS = Object.freeze(Object.keys(LAW_UNITS));
export const BEHAVIOURS = Object.freeze(['flux', 'rate', 'resistance', 'drop']);
const TOLERANCE = 0.005;
// The constants of a unit conversion, which no document needs to state.
const CONVERSION = new Set([12, 60, 100, 1000, 3600, 0.001]);

const list = (v) => (Array.isArray(v) ? v : []);
const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const isNum = (v) => typeof v === 'number' && Number.isFinite(v);
const fault = (code, id, message) => ({ code, id, message });
export const valueOf = (n) => (isNum(n) ? n : isObj(n) && isNum(n.value) ? n.value : NaN);

// A number stands alone; "28,800" is one number (thousands), "94,5" a decimal comma.
const NUMBER = /(?<![\p{L}\d.,])\d+(?:[.,]\d+)*(?![\p{L}\d])/gu;
const THOUSANDS = /^\d{1,3}(?:,\d{3})+$/;
export const numbersIn = (s) => (String(s ?? '').match(NUMBER) ?? []).map((t) => Number(THOUSANDS.test(t) ? t.replaceAll(',', '') : t.replace(',', '.')));

const OPS = Object.freeze({
  mul: (c) => c.args.reduce((a, b) => a * b, 1) * (c.scale ?? 1),
  div: (c) => (c.args[0] / c.args[1]) * (c.scale ?? 1),
});

const layerOf = (c, id) => list(c.layers).find((l) => l.id === id);

export function resistanceOf(model, c, layerId, { set = {} } = {}) {
  const l = layerOf(c, layerId);
  if (!l) throw new RangeError(`A8: no layer "${layerId}"`);
  const t = Object.hasOwn(set, layerId) ? set[layerId] : valueOf(l.thickness);
  const per = isNum(model.units?.perLength) && model.units.perLength > 0 ? model.units.perLength : 1;
  return (t / per) / valueOf(l.coef);
}

export const totalOf = (model, c, opts) => list(c.layers).reduce((sum, l) => sum + resistanceOf(model, c, l.id, opts), 0);

const valued = (c) => list(c.sides).length === 2 && list(c.sides).every((s) => isNum(valueOf(s.value)));
/** The driving difference: the two sides' values apart, or the difference the document states. */
export const driveOf = (model, c) => (valued(c) ? Math.abs(valueOf(c.sides[0].value) - valueOf(c.sides[1].value)) : valueOf(c.drive));
/** The side the flux leaves: the higher value; with only a stated difference, the first side listed. */
export const hotOf = (model, c) => (valued(c) && valueOf(c.sides[1].value) > valueOf(c.sides[0].value) ? c.sides[1] : c.sides[0]);

/** The flux per area, always positive: it runs from hotOf to the other side, down the gradient. */
export const fluxOf = (model, c, opts) => driveOf(model, c) / totalOf(model, c, opts);
export const rateOf = (model, c, opts) => (isNum(valueOf(c.area)) ? fluxOf(model, c, opts) * valueOf(c.area) : null);

export function dropsOf(model, c, opts) {
  const q = fluxOf(model, c, opts);
  return Object.fromEntries(list(c.layers).map((l) => [l.id, q * resistanceOf(model, c, l.id, opts)]));
}

/** The level at each face of each layer, from sides[0] to sides[1], as a share of the way from cold (0) to hot (1). */
export function profileOf(model, c, opts) {
  const total = totalOf(model, c, opts);
  const firstHot = hotOf(model, c) === c.sides[0];
  let left = 1;
  const out = [1];
  for (const l of list(c.layers)) { left -= resistanceOf(model, c, l.id, opts) / total; out.push(Math.max(0, left)); }
  out[out.length - 1] = 0;
  return firstHot ? out : out.map((v) => 1 - v);
}

// ---- sides with a capacity: the approach to one temperature ----------------------------------------------

export function equilibriumOf(model, c) {
  const [a, b] = list(c.sides);
  if (a?.held && b?.held) return null;
  if (a?.held) return valueOf(a.value);
  if (b?.held) return valueOf(b.value);
  const ca = valueOf(a.capacity); const cb = valueOf(b.capacity);
  return (ca * valueOf(a.value) + cb * valueOf(b.value)) / (ca + cb);
}

export function simulate(model, c, { horizon } = {}) {
  const [a, b] = list(c.sides);
  const h = model.time?.step ?? 0.01;
  const end = horizon ?? model.time?.horizon ?? 1;
  const conduct = (isNum(valueOf(c.area)) ? valueOf(c.area) : 1) / totalOf(model, c);
  const rate = (y) => {
    const q = conduct * (y[a.id] - y[b.id]);
    return { [a.id]: a.held ? 0 : -q / valueOf(a.capacity), [b.id]: b.held ? 0 : q / valueOf(b.capacity) };
  };
  const add = (y, d, w) => ({ [a.id]: y[a.id] + d[a.id] * w, [b.id]: y[b.id] + d[b.id] * w });
  let y = { [a.id]: valueOf(a.value), [b.id]: valueOf(b.value) };
  const points = [{ t: 0, ...y }];
  for (let i = 1; i <= Math.round(end / h); i += 1) {
    const k1 = rate(y); const k2 = rate(add(y, k1, h / 2)); const k3 = rate(add(y, k2, h / 2)); const k4 = rate(add(y, k3, h));
    y = Object.fromEntries([a.id, b.id].map((k) => [k, y[k] + (h / 6) * (k1[k] + 2 * k2[k] + 2 * k3[k] + k4[k])]));
    points.push({ t: i * h, ...y });
  }
  return { step: h, points };
}

// ---- the check -------------------------------------------------------------------------------------------

function numberFaults(n, where, claims) {
  if (isNum(n)) return [fault('a8-unsourced', where, `${where} is a bare number: it must say which claim states it`)];
  if (!isObj(n) || !isNum(n.value)) return [fault('a8-number', where, `${where} is not a number`)];
  const own = list(n.claims).map((id) => claims.get(id));
  if (!own.length || own.some((x) => !x)) return [fault('a8-unsourced', where, `${where} rests on no claim of this lesson`)];
  const stated = new Set(own.flatMap((x) => numbersIn(x.quote)));
  if (n.basis === 'stated') return stated.has(n.value) ? [] : [fault('a8-number', where, `${where} is ${n.value}, which no quote of its claims states`)];
  if (n.basis !== 'computed' || !isObj(n.calc) || !Object.hasOwn(OPS, n.calc.op) || !list(n.calc.args).every(isNum)) return [fault('a8-calc', where, `${where} is neither stated nor worked out by a known calculation`)];
  const out = list(n.calc.args).filter((x) => !CONVERSION.has(x) && !stated.has(x)).map((x) => fault('a8-number', where, `${where} is worked out from ${x}, which no quote of its claims states`));
  // A scale only converts units: anything else would be a number of the lesson's own in a computed value.
  if (n.calc.scale !== undefined && !CONVERSION.has(n.calc.scale)) out.push(fault('a8-calc', where, `${where} is scaled by ${n.calc.scale}, which is not a unit conversion`));
  const got = OPS[n.calc.op](n.calc);
  if (!(Math.abs(got - n.value) <= TOLERANCE * Math.abs(got))) out.push(fault('a8-calc', where, `${where} is ${n.value}; its calculation gives ${got}`));
  return out;
}

function caseFaults(model, c, claims) {
  const out = [];
  const sides = list(c.sides);
  if (sides.length !== 2 || sides.some((s) => typeof s?.id !== 'string' || !(s.held === true || valueOf(s.capacity) > 0))) return [fault('a8-side', c.id, `case "${c.id}" needs two sides, each held or with a capacity above zero`)];
  for (const s of sides) if (s.value !== undefined) out.push(...numberFaults(s.value, `${c.id}.${s.id}`, claims));
  if (!valued(c)) {
    if (c.drive === undefined) return [...out, fault('a8-drive', c.id, `case "${c.id}" states neither both sides' values nor the difference across it`)];
    out.push(...numberFaults(c.drive, `${c.id}.drive`, claims));
  }
  if (c.area !== undefined) out.push(...numberFaults(c.area, `${c.id}.area`, claims));
  if (!list(c.layers).length) out.push(fault('a8-layer', c.id, `case "${c.id}" has no layer`));
  for (const l of list(c.layers)) {
    out.push(...numberFaults(l.thickness, `${l.id}.thickness`, claims), ...numberFaults(l.coef, `${l.id}.coef`, claims));
    if (!(valueOf(l.thickness) > 0) || !(valueOf(l.coef) > 0)) out.push(fault('a8-layer', l.id, `layer "${l.id}" needs a thickness and a coefficient above zero`));
  }
  if (sides.some((s) => s.capacity !== undefined) && !(model.time?.step > 0)) out.push(fault('a8-time', c.id, `case "${c.id}" has a side with a capacity, so the model needs a time step`));
  if (!list(c.behaviours).length) out.push(fault('a8-behaviour', c.id, `case "${c.id}" states no behaviour of the document; without one nothing ties it to the text`));
  return out;
}

// Lengths in the coefficient's length unit: the thickness unit must convert to it by `perLength`.
const LENGTH = Object.freeze({ in: { ft: 12, in: 1 }, ft: { ft: 1 }, cm: { m: 100, cm: 1 }, mm: { m: 1000, mm: 1 }, m: { m: 1 } });

/** The thickness unit converts to the coefficient's length by `perLength`; a Fourier drive is in the
 *  coefficient's own temperature unit. */
function unitFaults(model) {
  const u = model.units;
  const out = [];
  const coefLength = (u.coef.match(/(?:^|[-/·*\s])(in|ft|cm|mm|m)(?=$|[-/·*\s²2])/u) ?? [])[1];
  const want = LENGTH[u.thickness]?.[coefLength];
  if (!coefLength || want === undefined) out.push(fault('a8-unit', 'units', `a thickness in "${u.thickness}" does not convert to the coefficient's length in "${u.coef}"`));
  else if ((u.perLength ?? 1) !== want) out.push(fault('a8-unit', 'units', `one ${coefLength} is ${want} ${u.thickness}, not ${u.perLength ?? 1}`));
  if (model.law === 'fourier' && !u.coef.includes(u.drive)) out.push(fault('a8-unit', 'units', `the drive is in ${u.drive} but the coefficient "${u.coef}" is per another temperature unit`));
  return out;
}

function behaviourFaults(model, c, b, claims) {
  const where = `behaviour "${b.id}"`;
  const own = list(b.claims).map((id) => claims.get(id));
  if (!BEHAVIOURS.includes(b.kind)) return [fault('a8-behaviour', b.id, `${where} is of an unknown kind`)];
  if (!own.length || own.some((x) => !x)) return [fault('a8-unsourced', b.id, `${where} rests on no claim of this lesson`)];
  if (!(isNum(b.tolerance) && b.tolerance > 0 && b.tolerance <= 0.1)) return [fault('a8-behaviour', b.id, `${where} needs a tolerance above 0 and at most 0.1 (a share)`)];
  if (!own.some((x) => numbersIn(x.quote).includes(b.value))) return [fault('a8-behaviour', b.id, `${where} says ${b.value}, which no quote of its claims states`)];
  let got;
  try {
    if (b.kind === 'flux') got = fluxOf(model, c);
    else if (b.kind === 'rate') got = rateOf(model, c);
    else if (b.kind === 'resistance') got = resistanceOf(model, c, b.layer);
    else got = dropsOf(model, c)[b.layer];
  } catch (e) { if (e instanceof RangeError) return [fault('a8-behaviour', b.id, `${where}: ${e.message}`)]; throw e; }
  return isNum(got) && Math.abs(got - b.value) <= b.tolerance * Math.abs(b.value) ? [] : [fault('a8-behaviour', b.id, `${where}: the model gives ${got}, the document ${b.value}`)];
}

/** @param {object} model @param {{ claims: Map<string, object> }} ctx @returns {{ code, id, message }[]} */
export function checkGradient(model, { claims = new Map() } = {}) {
  if (!isObj(model) || model.format !== FORMAT) return [fault('a8-format', '', `not a ${FORMAT} model`)];
  if (!LAWS.includes(model.law)) return [fault('a8-law', '', `the law is one of ${LAWS.join(', ')}`)];
  const u = model.units;
  if (!isObj(u) || !LAW_UNITS[model.law].includes(u.drive) || ['thickness', 'coef', 'flux'].some((k) => typeof u[k] !== 'string' || u[k].trim() === '')
    || (u.perLength !== undefined && !(u.perLength === 1 || CONVERSION.has(u.perLength)))) {
    return [fault('a8-unit', '', `the ${model.law} law is driven in ${LAW_UNITS[model.law].join(', ')}; the model names its thickness, coefficient and flux units, and converts length only by a known constant`)];
  }
  if (!list(model.cases).length) return [fault('a8-format', '', 'the model has no case')];
  const out = [...unitFaults(model)];
  for (const c of list(model.cases)) out.push(...caseFaults(model, c, claims));
  if (out.length) return out;
  for (const c of list(model.cases)) for (const b of list(c.behaviours)) out.push(...behaviourFaults(model, c, b, claims));
  return out;
}
