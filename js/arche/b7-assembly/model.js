/**
 * Pattern B7, the model mu-assembly/1: parts joined into a series loop (a source, resistors, an ideal fuse or
 * meter), the order they are put together in, and a simulator that reads the assembled loop and a deliberately
 * broken one (an open part, a shorted part). Arithmetic is exact (A4's rational.js): a drop is the current times
 * a resistance as a fraction, never a rounded float. Pure.
 *
 *   model = { format: 'mu-assembly/1', circuits, cases, assembly, behaviours }
 *     circuit   { id, label, volts: number | null, parts: [{ id, kind: 'source'|'resistor'|'fuse'|'meter', ohms?, label, claims }] }
 *               the parts in loop order; a fuse or a meter is ideal (no resistance) while whole
 *     case      { id, circuit, fault: null | { kind: 'open'|'short', part }, label, claims }
 *     assembly  { circuit, steps: [{ id, after: [stepIds], places: [partIds], joins: ['a|b'], label, claims }] }
 *     behaviour { id, case, quantity: 'rt'|'current'|'drop'|'across', part?, value: number | 'applied', claims }
 *     number    { value, basis: 'stated'|'computed'|'illustration', claims, calc?: { op: 'add'|'sub'|'mul'|'div', args } }
 *
 *   simulate(model, caseId) -> { rt, current, drops, across, ratio(other) }   rationals; rt null when the loop is open,
 *                              current null when the circuit's voltage is not stated (only ratios are then known)
 *   validOrder(model, ids)  -> true when ids are every step once, each after the steps it depends on
 *   orderKey(model)         -> one such order (the steps' listed order, kept where the dependencies allow)
 *   ledgerOf(model, caseId) -> the consequence ledger of a misassembly (plan 3.10)
 *   checkAssembly(model, { claims }) -> faults
 */
import { rat, fromDecimal, add, sub, mul, div, eq, toNumber } from '../a4-transformation/rational.js';
import { numbersIn } from '../a4-transformation/model.js';

export { toNumber, numbersIn };
export const FORMAT = 'mu-assembly/1';
export const PART_KINDS = Object.freeze(['source', 'resistor', 'fuse', 'meter']);
export const QUANTITIES = Object.freeze(['rt', 'current', 'drop', 'across']);
const ZERO = rat(0);

const list = (v) => (Array.isArray(v) ? v : []);
const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const isNum = (v) => typeof v === 'number' && Number.isFinite(v);
const fault = (code, id, message) => ({ code, id, message });

export const valueOf = (x) => (isNum(x) ? x : isObj(x) && isNum(x.value) ? x.value : NaN);
const R = (x) => fromDecimal(valueOf(x));
const OPS = Object.freeze({ add: (a, b) => a + b, sub: (a, b) => a - b, mul: (a, b) => a * b, div: (a, b) => a / b });

export const circuitOf = (model, id) => list(model?.circuits).find((c) => c.id === id) ?? null;
export const caseOf = (model, id) => list(model?.cases).find((c) => c.id === id) ?? null;

/** The circuit of a case as the simulator reads it: the fault applied to its parts. */
export function simulate(model, caseId) {
  const k = caseOf(model, caseId);
  const c = circuitOf(model, k?.circuit);
  if (!c) throw new RangeError(`B7: no case "${caseId}" with a circuit`);
  const f = k.fault;
  const parts = list(c.parts);
  const volts = c.volts === null || c.volts === undefined ? null : R(c.volts);
  const ohms = (p) => (p.kind === 'resistor' && !(f?.kind === 'short' && f.part === p.id) ? R(p.ohms) : ZERO);
  const open = f?.kind === 'open';
  const rt = open ? null : parts.reduce((s, p) => add(s, ohms(p)), ZERO);
  if (rt !== null && eq(rt, ZERO)) throw new RangeError(`B7: the loop of "${caseId}" has no resistance; the simulator does not draw a dead short`);
  const current = open ? ZERO : volts === null ? null : div(volts, rt);
  const drops = {}; const across = {};
  for (const p of parts.filter((x) => x.kind !== 'source')) {
    const d = open ? ZERO : current === null ? null : mul(current, ohms(p));
    drops[p.id] = d;
    across[p.id] = open && f.part === p.id ? volts : d;
  }
  /** This case's current over another's, from the resistances alone (the source the same). */
  const ratio = (other) => {
    if (rt === null || other.rt === null) return null;
    return div(other.rt, rt);
  };
  return { case: caseId, circuit: c.id, volts, rt, current, drops, across, ratio };
}

const stepsOf = (model) => list(model?.assembly?.steps);

/** Every step once, each after all the steps it depends on. */
export function validOrder(model, ids) {
  const steps = stepsOf(model);
  if (!Array.isArray(ids) || ids.length !== steps.length || new Set(ids).size !== ids.length) return false;
  const at = new Map(ids.map((id, i) => [id, i]));
  return steps.every((s) => at.has(s.id) && list(s.after).every((a) => at.has(a) && at.get(a) < at.get(s.id)));
}

/** One valid order: repeatedly the first listed step whose dependencies are all placed. Null on a cycle. */
export function orderKey(model) {
  const steps = stepsOf(model);
  const done = []; const left = [...steps];
  while (left.length) {
    const i = left.findIndex((s) => list(s.after).every((a) => done.includes(a)));
    if (i < 0) return null;
    done.push(left.splice(i, 1)[0].id);
  }
  return done;
}

/** How many orders keep every dependency (counted by placing one ready step at a time). */
export function orderCount(model) {
  const steps = stepsOf(model);
  const count = (done) => {
    if (done.size === steps.length) return 1;
    return steps.filter((s) => !done.has(s.id) && list(s.after).every((a) => done.has(a))).reduce((n, s) => n + count(new Set([...done, s.id])), 0);
  };
  return steps.length > 10 ? null : count(new Set());
}

/** The consequence ledger of a misassembly: the assembled loop, the intervention, what changed and what follows. */
export function ledgerOf(model, caseId) {
  const k = caseOf(model, caseId);
  if (!k?.fault) return null;
  const base = list(model.cases).find((x) => x.circuit === k.circuit && x.fault === null);
  if (!base) return null;
  const before = simulate(model, base.id); const after = simulate(model, caseId);
  const parts = Object.keys(after.across);
  return {
    initial: { case: base.id, rt: before.rt, current: before.current },
    intervention: { ...k.fault },
    changes: { rt: { before: before.rt, after: after.rt }, parts: Object.fromEntries(parts.map((p) => [p, { before: before.across[p], after: after.across[p] }])) },
    outcome: { current: after.current, currentRatio: after.rt === null ? ZERO : after.ratio(before) },
    principle: list(k.claims),
  };
}

/** A number checked: stated ones written by a quote of their claims, computed ones closing from stated ones. */
function numberFaults(x, where, claims, cover = []) {
  if (!isObj(x) || !isNum(x.value)) return [fault('b7-number', where, `${where} is not a number with its basis`)];
  if (x.basis === 'illustration') {
    if (!list(x.claims).some((id) => claims.get(id)?.provenance === 'ILLUSTRATION')) return [fault('b7-number', where, `${where} is an illustration but cites no ILLUSTRATION claim`)];
    // An illustration fills a gap the document leaves; where a quote of the thing's own claims gives a number
    // for it, the document has spoken and an illustration may not replace it.
    const spoken = list(cover).filter((id) => claims.get(id)?.provenance !== 'ILLUSTRATION').flatMap((id) => numbersIn(claims.get(id)?.quote));
    return spoken.length ? [fault('b7-number', where, `${where} is an illustration where a quote of its claims states ${spoken.join(', ')}`)] : [];
  }
  if (x.basis === 'computed') {
    const args = list(x.calc?.args);
    if (!Object.hasOwn(OPS, x.calc?.op) || args.length !== 2) return [fault('b7-number', where, `${where} is computed but names no operation on two numbers`)];
    const inner = args.flatMap((a, i) => numberFaults(a, `${where}.calc.args[${i}]`, claims));
    if (inner.length) return inner;
    const got = OPS[x.calc.op](valueOf(args[0]), valueOf(args[1]));
    return Math.abs(got - x.value) > 1e-9 ? [fault('b7-number', where, `${where}: the calculation gives ${got}, not ${x.value}`)] : [];
  }
  if (x.basis !== 'stated') return [fault('b7-number', where, `${where}: a basis is stated, computed or illustration`)];
  const written = list(x.claims).flatMap((id) => numbersIn(claims.get(id)?.quote));
  return written.includes(x.value) ? [] : [fault('b7-number', where, `${where}: ${x.value} is written by no quote of its claims`)];
}

function claimFaults(x, where, claims) {
  const ids = list(x?.claims);
  if (!ids.length) return [fault('b7-claims', where, `${where} cites no claim`)];
  return ids.filter((id) => claims.get(id)?.type !== 'claim').map((id) => fault('b7-claims', where, `${where} cites "${id}", which is not a claim of this lesson`));
}

function circuitFaults(c, claims) {
  const out = [];
  const parts = list(c.parts);
  if (parts.filter((p) => p.kind === 'source').length !== 1) out.push(fault('b7-circuit', c.id, `circuit "${c.id}" has not exactly one source`));
  if (new Set(parts.map((p) => p.id)).size !== parts.length) out.push(fault('b7-circuit', c.id, `circuit "${c.id}" names a part twice`));
  if (c.volts !== null && c.volts !== undefined) out.push(...numberFaults(c.volts, `${c.id}.volts`, claims, list(c.volts.claims)));
  for (const p of parts) {
    if (!PART_KINDS.includes(p.kind)) out.push(fault('b7-circuit', p.id, `part "${p.id}" is of no known kind`));
    if (p.kind === 'resistor') out.push(...numberFaults(p.ohms, `${c.id}.${p.id}.ohms`, claims, list(p.claims)));
    out.push(...claimFaults(p, `${c.id}.${p.id}`, claims));
    // A label is read by the learner: every number in it is a number of the part or one its claims state.
    const own = [p.ohms, c.volts].filter((x) => isObj(x) && isNum(x.value)).map((x) => x.value);
    out.push(...labelFaults(p.label, `${c.id}.${p.id}.label`, new Set([...own, ...list(p.claims).flatMap((id) => numbersIn(claims.get(id)?.quote))])));
  }
  return out;
}

/** Every number in a label, in every language, must be one the label may say. */
function labelFaults(label, where, allowed) {
  if (!isObj(label)) return [];
  // A thousands group set off by a space (10 000, as Russian writes it) is one number.
  const joined = (t) => String(t ?? '').replace(/(\d)[\s  ](?=\d{3}(?!\d))/g, '$1');
  return Object.entries(label).flatMap(([lang, text]) => numbersIn(joined(text)).filter((n) => !allowed.has(n)).map((n) => fault('b7-number', where, `${where} (${lang}): "${n}" is stated by no claim of it`)));
}

function assemblyFaults(model, claims) {
  const a = model.assembly;
  const c = circuitOf(model, a?.circuit);
  if (!c) return [fault('b7-steps', 'assembly', 'the assembly names no circuit of the model')];
  const out = [];
  const steps = stepsOf(model);
  const ids = new Set(steps.map((s) => s.id));
  const partIds = list(c.parts).map((p) => p.id);
  const placed = steps.flatMap((s) => list(s.places));
  for (const s of steps) {
    for (const id of list(s.after)) if (!ids.has(id)) out.push(fault('b7-steps', s.id, `step "${s.id}" waits for "${id}", which is not a step`));
    for (const j of list(s.joins)) if (j.split('|').length !== 2 || j.split('|').some((p) => !partIds.includes(p))) out.push(fault('b7-steps', s.id, `step "${s.id}" joins "${j}", which is not two parts of the circuit`));
    out.push(...claimFaults(s, s.id, claims));
  }
  if (placed.length !== partIds.length || partIds.some((p) => !placed.includes(p))) out.push(fault('b7-steps', 'assembly', 'every part of the circuit is placed by exactly one step'));
  // Each wire of the loop (consecutive parts, and the last back to the first) is joined by exactly one step.
  const wires = partIds.map((p, i) => [p, partIds[(i + 1) % partIds.length]].sort().join('|'));
  const joined = steps.flatMap((s) => list(s.joins).map((j) => j.split('|').sort().join('|')));
  if (joined.length !== wires.length || wires.some((w) => !joined.includes(w))) out.push(fault('b7-steps', 'assembly', 'every wire of the loop is joined by exactly one step'));
  if (orderKey(model) === null) out.push(fault('b7-steps', 'assembly', 'the steps wait for one another in a circle: no order builds the loop'));
  return out;
}

function behaviourFaults(model, b, claims) {
  const out = claimFaults(b, b.id, claims);
  if (!QUANTITIES.includes(b.quantity)) return [...out, fault('b7-behaviour', b.id, `behaviour "${b.id}" reads no known quantity`)];
  let r;
  try { r = simulate(model, b.case); } catch (e) { if (e instanceof RangeError) return [...out, fault('b7-behaviour', b.id, e.message)]; throw e; }
  const got = b.quantity === 'rt' || b.quantity === 'current' ? r[b.quantity] : r[b.quantity === 'drop' ? 'drops' : 'across'][b.part];
  if (b.value === 'applied') {
    if (r.volts === null ? !(caseOf(model, b.case).fault?.kind === 'open' && caseOf(model, b.case).fault.part === b.part) : !(got && eq(got, r.volts))) out.push(fault('b7-behaviour', b.id, `behaviour "${b.id}": the applied voltage does not stand across "${b.part}"`));
    return out;
  }
  out.push(...numberFaults(b.value, `${b.id}.value`, claims, list(b.claims)));
  if (got === null || got === undefined || !eq(got, R(b.value))) out.push(fault('b7-behaviour', b.id, `behaviour "${b.id}": the simulator gives ${got === null || got === undefined ? 'nothing' : toNumber(got)}, the document ${valueOf(b.value)}`));
  return out;
}

/** @param {object} model @param {{ claims: Map<string, object> }} ctx */
export function checkAssembly(model, { claims = new Map() } = {}) {
  if (!isObj(model) || model.format !== FORMAT) return [fault('b7-model', '', `the model is not ${FORMAT}`)];
  const out = [];
  for (const c of list(model.circuits)) out.push(...circuitFaults(c, claims));
  for (const k of list(model.cases)) {
    const c = circuitOf(model, k.circuit);
    if (!c) { out.push(fault('b7-case', k.id, `case "${k.id}" names no circuit`)); continue; }
    if (k.fault !== null && !(isObj(k.fault) && ['open', 'short'].includes(k.fault.kind) && list(c.parts).some((p) => p.id === k.fault.part && p.kind !== 'source'))) out.push(fault('b7-case', k.id, `case "${k.id}": a fault opens or shorts a part of its circuit that is not the source`));
    out.push(...claimFaults(k, k.id, claims));
    out.push(...labelFaults(k.label, `${k.id}.label`, new Set(list(k.claims).flatMap((id) => numbersIn(claims.get(id)?.quote)))));
    // A case nothing checks would let the model say anything about it: each is held to a reading the document gives.
    if (!list(model.behaviours).some((b) => b.case === k.id)) out.push(fault('b7-behaviour', k.id, `case "${k.id}" has no behaviour for the simulator to reproduce`));
  }
  out.push(...assemblyFaults(model, claims));
  if (out.length) return out;
  for (const b of list(model.behaviours)) out.push(...behaviourFaults(model, b, claims));
  return out;
}
