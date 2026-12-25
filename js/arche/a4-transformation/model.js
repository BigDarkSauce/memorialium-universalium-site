/**
 * Pattern A4, the model mu-conserve/1: a mass carried through a chain of steps (a source, a split, a reaction),
 * with one element followed through every step. Every check of conservation is exact (rational.js): a reaction
 * must balance in atoms and in mass, and every step must hand on all the element it receives. Pure.
 *
 *   model = { format: 'mu-conserve/1', unit, element, species, reactions, inputs, streams, steps, behaviours }
 *     species   { id, label, atoms: { El: count }, mw: number }          mw: molecular weight
 *     reaction  { id, reactants: [{ species, n }], products: [{ species, n }], claims }
 *     input     { id, label, mass: number }                              the mass of the element species fed in
 *     stream    { id, species, label }
 *     step      source { to } · split { from, to, rest, fraction } · react { from, to, reaction }, each with claims
 *     behaviour { id, input, stream, value: number, tolerance, claims }  a result the document states
 *     number    { value, basis: 'stated'|'computed', claims, calc?: { op: 'mul'|'div'|'sub', args } }
 *
 *   chainOf(model)            -> step ids in the order the streams force, or null when that order is not unique
 *   runOf(model, inputId)     -> { streams: { id: rational }, air: { stepId: rational }, steps: [...] }
 *   reactionFaults(model)     -> a reaction that does not balance in atoms or in mass
 *   checkConserve(model, { claims }) -> faults
 */
import { rat, fromDecimal, add, sub, mul, div, eq, toNumber } from './rational.js';

export const FORMAT = 'mu-conserve/1';
export const STEP_KINDS = Object.freeze(['source', 'split', 'react']);
const TOLERANCE = 0.005;

const list = (v) => (Array.isArray(v) ? v : []);
const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const isNum = (v) => typeof v === 'number' && Number.isFinite(v);
const fault = (code, id, message) => ({ code, id, message });

// A number as English and Russian write it: "2,421" (a thousands comma: three digits follow), "0.99", "8,8".
const NUMBER = /(?<![\p{L}\d.,])\d{1,3}(?:,\d{3})+(?![\d.,]*\d)|(?<![\p{L}\d.,])\d+(?:[.,]\d+)?(?![\p{L}\d])/gu;
export function numbersIn(s) {
  return (String(s ?? '').match(NUMBER) ?? []).map((t) => (/^\d{1,3}(?:,\d{3})+$/.test(t) ? Number(t.replace(/,/g, '')) : Number(t.replace(',', '.'))));
}

export const valueOf = (n) => (isNum(n) ? n : isObj(n) && isNum(n.value) ? n.value : NaN);
const R = (n) => fromDecimal(valueOf(n));
const OPS = Object.freeze({
  mul: (a) => a.reduce((x, y) => x * y, 1),
  div: (a) => a[0] / a[1],
  sub: (a) => a[0] - a[1],
});

const speciesOf = (model, id) => list(model.species).find((s) => s.id === id);
const streamOf = (model, id) => list(model.streams).find((s) => s.id === id);
const mwOf = (model, id) => R(speciesOf(model, id).mw);
/** The species that is the element alone ({ C: 1 }): its weight is the element's. */
const elementSpecies = (model) => list(model.species).find((s) => isObj(s.atoms) && Object.keys(s.atoms).length === 1 && s.atoms[model.element] === 1);

/** The element in a mass of a species: mass × atoms × (element's weight / species' weight). */
function elementIn(model, mass, speciesId) {
  const s = speciesOf(model, speciesId);
  const count = s?.atoms?.[model.element] ?? 0;
  if (!count) return rat(0);
  return div(mul(mul(mass, rat(count)), mwOf(model, elementSpecies(model).id)), mwOf(model, speciesId));
}

export function chainOf(model) {
  const steps = list(model.steps);
  const sources = steps.filter((s) => s.kind === 'source');
  if (sources.length !== 1) return null;
  const out = [sources[0].id];
  let at = sources[0].to;
  for (;;) {
    const next = steps.filter((s) => s.kind !== 'source' && s.from === at);
    if (next.length === 0) break;
    if (next.length > 1 || out.includes(next[0].id)) return null;
    out.push(next[0].id);
    at = next[0].to;
  }
  return out.length === steps.length ? out : null;
}

function reactStep(model, step, mass) {
  const r = list(model.reactions).find((x) => x.id === step.reaction);
  const feedSpecies = streamOf(model, step.from).species;
  const feed = list(r.reactants).find((x) => x.species === feedSpecies);
  const prod = list(r.products).find((x) => x.species === streamOf(model, step.to).species);
  if (!feed || !prod) throw new RangeError(`A4: step "${step.id}" feeds or makes a species its reaction does not name`);
  const moles = div(mass, mwOf(model, feedSpecies));
  const per = (x) => mul(mul(moles, div(rat(x.n), rat(feed.n))), mwOf(model, x.species));
  const air = list(r.reactants).filter((x) => x !== feed).reduce((s, x) => add(s, per(x)), rat(0));
  const others = list(r.products).filter((x) => x !== prod);
  const out = per(prod);
  const otherMass = others.reduce((s, x) => add(s, per(x)), rat(0));
  const otherElement = others.reduce((s, x) => add(s, elementIn(model, per(x), x.species)), rat(0));
  return { out, air, massOut: add(out, otherMass), carbonOut: add(elementIn(model, out, prod.species), otherElement) };
}

/** @returns {{ streams: Record<string, object>, air: Record<string, object>, steps: object[] }} masses as rationals */
export function runOf(model, inputId) {
  const input = list(model.inputs).find((x) => x.id === inputId);
  const order = chainOf(model);
  if (!input || !order) throw new RangeError(`A4: no input "${inputId}" or no single order of steps`);
  const streams = {}; const air = {}; const steps = [];
  for (const id of order) {
    const step = list(model.steps).find((s) => s.id === id);
    if (step.kind === 'source') {
      const m = R(input.mass);
      streams[step.to] = m;
      const c = elementIn(model, m, streamOf(model, step.to).species);
      steps.push({ id, massIn: m, air: rat(0), massOut: m, carbonIn: c, carbonOut: c });
      continue;
    }
    const m = streams[step.from];
    const carbonIn = elementIn(model, m, streamOf(model, step.from).species);
    if (step.kind === 'split') {
      const kept = mul(m, R(step.fraction)); const rest = sub(m, kept);
      streams[step.to] = kept; streams[step.rest] = rest;
      const carbonOut = add(elementIn(model, kept, streamOf(model, step.to).species), elementIn(model, rest, streamOf(model, step.rest).species));
      steps.push({ id, massIn: m, air: rat(0), massOut: add(kept, rest), carbonIn, carbonOut });
    } else {
      const r = reactStep(model, step, m);
      streams[step.to] = r.out; air[id] = r.air;
      steps.push({ id, massIn: m, air: r.air, massOut: r.massOut, carbonIn, carbonOut: r.carbonOut });
    }
  }
  return { streams, air, steps };
}

export function reactionFaults(model) {
  const out = [];
  for (const r of list(model.reactions)) {
    const side = (xs) => list(xs);
    if (side(r.reactants).concat(side(r.products)).some((x) => !speciesOf(model, x.species) || !Number.isInteger(x.n) || x.n < 1)) {
      out.push(fault('a4-reaction', r.id, `reaction "${r.id}" names a species the model does not have, or a count that is not a whole number above 0`));
      continue;
    }
    const atoms = (xs) => side(xs).reduce((acc, x) => {
      for (const [el, k] of Object.entries(speciesOf(model, x.species).atoms)) acc[el] = (acc[el] ?? 0) + k * x.n;
      return acc;
    }, {});
    const a = atoms(r.reactants); const b = atoms(r.products);
    for (const el of new Set([...Object.keys(a), ...Object.keys(b)])) if ((a[el] ?? 0) !== (b[el] ?? 0)) out.push(fault('a4-atoms', r.id, `reaction "${r.id}": ${el} is ${a[el] ?? 0} before and ${b[el] ?? 0} after`));
    const mass = (xs) => side(xs).reduce((s, x) => add(s, mul(rat(x.n), mwOf(model, x.species))), rat(0));
    if (!eq(mass(r.reactants), mass(r.products))) out.push(fault('a4-mass', r.id, `reaction "${r.id}": ${toNumber(mass(r.reactants))} before and ${toNumber(mass(r.products))} after, by weight`));
  }
  return out;
}

function numberFaults(n, where, claims) {
  if (!isObj(n) || !isNum(n.value)) return [fault('a4-unsourced', where, `${where} is not a number that names its claims`)];
  const own = list(n.claims).map((id) => claims.get(id));
  if (!own.length || own.some((c) => !c)) return [fault('a4-unsourced', where, `${where} rests on no claim of this lesson`)];
  const stated = new Set(own.flatMap((c) => numbersIn(c.quote)));
  if (n.basis === 'stated') return stated.has(n.value) ? [] : [fault('a4-number', where, `${where} is ${n.value}, which no quote of its claims states`)];
  if (n.basis !== 'computed' || !isObj(n.calc) || !Object.hasOwn(OPS, n.calc.op) || !list(n.calc.args).every(isNum)) return [fault('a4-calc', where, `${where} is neither stated nor worked out by a known calculation`)];
  const out = list(n.calc.args).filter((a) => !stated.has(a)).map((a) => fault('a4-number', where, `${where} is worked out from ${a}, which no quote of its claims states`));
  const got = OPS[n.calc.op](n.calc.args);
  if (!(Math.abs(got - n.value) <= TOLERANCE * Math.abs(got))) out.push(fault('a4-calc', where, `${where} is ${n.value}; its calculation gives ${got}`));
  return out;
}

function shapeFaults(model, claims) {
  const out = [];
  if (!elementSpecies(model)) out.push(fault('a4-format', model.element, `no species is the element "${String(model.element)}" alone`));
  for (const s of list(model.species)) {
    if (!isObj(s.atoms) || !Object.values(s.atoms).every((k) => Number.isInteger(k) && k > 0)) out.push(fault('a4-format', s.id, `species "${s.id}" must give its atoms as whole numbers`));
    out.push(...numberFaults(s.mw, `${s.id}.mw`, claims));
  }
  for (const x of list(model.inputs)) out.push(...numberFaults(x.mass, `${x.id}.mass`, claims));
  for (const s of list(model.streams)) if (!speciesOf(model, s.species)) out.push(fault('a4-dangling', s.id, `stream "${s.id}" is of no species of the model`));
  for (const st of list(model.steps)) {
    if (!STEP_KINDS.includes(st.kind)) { out.push(fault('a4-step', st.id, `step "${st.id}" is of none of ${STEP_KINDS.join(', ')}`)); continue; }
    if (!list(st.claims).length || list(st.claims).some((id) => !claims.has(id))) out.push(fault('a4-unsourced', st.id, `step "${st.id}" rests on no claim of this lesson`));
    for (const ref of [st.from, st.to, st.rest].filter((x) => x !== undefined)) if (!streamOf(model, ref)) out.push(fault('a4-dangling', st.id, `step "${st.id}" names "${ref}", which is not a stream`));
    if (st.kind === 'split') {
      out.push(...numberFaults(st.fraction, `${st.id}.fraction`, claims));
      if (!(valueOf(st.fraction) > 0 && valueOf(st.fraction) <= 1)) out.push(fault('a4-step', st.id, `step "${st.id}" keeps a share that is not above 0 and at most 1`));
    }
    if (st.kind === 'react' && !list(model.reactions).some((r) => r.id === st.reaction)) out.push(fault('a4-dangling', st.id, `step "${st.id}" names no reaction of the model`));
  }
  for (const r of list(model.reactions)) if (!list(r.claims).length || list(r.claims).some((id) => !claims.has(id))) out.push(fault('a4-unsourced', r.id, `reaction "${r.id}" rests on no claim of this lesson`));
  return out;
}

function runFaults(model, claims) {
  const out = [];
  for (const input of list(model.inputs)) {
    const run = runOf(model, input.id);
    for (const s of run.steps) {
      if (!eq(s.carbonIn, s.carbonOut)) out.push(fault('a4-conserve', s.id, `${input.id}: step "${s.id}" takes ${toNumber(s.carbonIn)} of ${model.element} and hands on ${toNumber(s.carbonOut)}`));
      if (!eq(add(s.massIn, s.air), s.massOut)) out.push(fault('a4-conserve', s.id, `${input.id}: step "${s.id}" does not keep its mass`));
    }
  }
  for (const b of list(model.behaviours)) {
    const own = list(b.claims).map((id) => claims.get(id));
    if (!own.length || own.some((c) => !c)) { out.push(fault('a4-unsourced', b.id, `behaviour "${b.id}" rests on no claim of this lesson`)); continue; }
    if (!numbersIn(own.map((c) => c.quote).join(' ')).includes(valueOf(b.value))) { out.push(fault('a4-behaviour', b.id, `behaviour "${b.id}" says ${valueOf(b.value)}, which no quote of its claims states`)); continue; }
    const tol = isNum(b.tolerance) && b.tolerance > 0 && b.tolerance <= 0.05 ? b.tolerance : null;
    const got = list(model.inputs).some((x) => x.id === b.input) ? toNumber(runOf(model, b.input).streams[b.stream] ?? rat(-1)) : NaN;
    if (tol === null || !(Math.abs(got - valueOf(b.value)) <= tol * Math.abs(valueOf(b.value)))) out.push(fault('a4-behaviour', b.id, `behaviour "${b.id}": the run gives ${got}, the document ${valueOf(b.value)}`));
  }
  return out;
}

/** @param {object} model @param {{ claims: Map<string, object> }} ctx */
export function checkConserve(model, { claims = new Map() } = {}) {
  if (!isObj(model) || model.format !== FORMAT) return [fault('a4-format', '', `not a ${FORMAT} model`)];
  const out = shapeFaults(model, claims);
  if (out.length) return out;
  if (!chainOf(model)) return [fault('a4-chain', '', 'the steps do not make one chain from a single source: each stream feeds at most one step')];
  const balance = reactionFaults(model);
  if (balance.length) return balance;
  return runFaults(model, claims);
}

export { toNumber };
