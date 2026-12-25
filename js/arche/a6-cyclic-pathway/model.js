/**
 * Pattern A6, the model mu-cycle/1: a ring of steps that makes its starting carrier again (the Calvin cycle,
 * the citric acid cycle). Counts are written for `basis` turns; every count is exact (A4's rational.js), so
 * "the carrier is made again" and "carbon in equals carbon out" are equalities, never tolerances. Pure.
 *
 *   model = { format: 'mu-cycle/1', element, basis, carrier, species, currencies, steps, behaviours }
 *     species    { id, label, atoms: { El: count } }
 *     currency   { id, label }                        what a step spends (ATP, NADPH): counted, not followed
 *     step       { id, label, in: [{ species, n }], out: [{ species, n }], uses: { currency: n }, inferred?: [currency], claims }
 *     behaviour  { id, turns, fed?, made?, uses?, claims }            totals the document states for `turns` turns
 *                { id, share: { species, leaves, of }, claims }       "one of every six leaves the cycle"
 *
 *   chainOf(model)          -> step ids round the ring, from the step that takes up the carrier, or null
 *   carrierOf(model)        -> the species the ring makes again (taken up first, made last, net zero), or null
 *   ledgerOf(model, turns)  -> { fed, made, uses, net, produced } as numbers, and *Exact as rationals
 *   stepFaults(model)       -> a step whose element does not balance
 *   checkCycle(model, { claims }) -> faults
 */
import { rat, add, sub, mul, div, eq, toNumber } from '../a4-transformation/rational.js';
import { digitsIn, spelledIn } from '../_shared/rules.js';

export const FORMAT = 'mu-cycle/1';
const list = (v) => (Array.isArray(v) ? v : []);
const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const isCount = (v) => Number.isInteger(v) && v > 0;
const fault = (code, id, message) => ({ code, id, message });
const ZERO = rat(0);

const speciesOf = (m, id) => list(m.species).find((s) => s.id === id);
const takes = (step, id) => list(step.in).some((x) => x.species === id);
const gives = (step, id) => list(step.out).some((x) => x.species === id);

export function carrierOf(m) {
  return speciesOf(m, m?.carrier) ? m.carrier : null;
}

/** Round the ring: each step hands a species to exactly one next step, and the last makes the carrier again. */
export function chainOf(m) {
  const steps = list(m?.steps);
  const carrier = carrierOf(m);
  if (!carrier || steps.length < 2) return null;
  const first = steps.filter((s) => takes(s, carrier));
  if (first.length !== 1) return null;
  const order = [first[0]];
  while (order.length < steps.length) {
    const last = order.at(-1);
    const next = steps.filter((s) => !order.includes(s) && list(last.out).some((o) => takes(s, o.species)));
    if (next.length !== 1) return null;
    order.push(next[0]);
  }
  return gives(order.at(-1), carrier) ? order.map((s) => s.id) : null;
}

function sums(m) {
  const into = {}; const outOf = {};
  for (const s of list(m.steps)) {
    for (const x of list(s.in)) into[x.species] = add(into[x.species] ?? ZERO, rat(x.n));
    for (const x of list(s.out)) outOf[x.species] = add(outOf[x.species] ?? ZERO, rat(x.n));
  }
  return { into, outOf };
}

const asNumbers = (o) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, toNumber(v)]));

/**
 * What `turns` turns take in from outside (`fed`), give out (`made`) and spend (`uses`); `net` is made − taken
 * for every species (zero for the carrier and every intermediate of a closed ring).
 */
export function ledgerOf(m, turns) {
  const f = div(rat(turns), rat(m.basis));
  const { into, outOf } = sums(m);
  const net = {}; const fed = {}; const made = {}; const produced = {};
  for (const s of list(m.species)) {
    const n = sub(outOf[s.id] ?? ZERO, into[s.id] ?? ZERO);
    net[s.id] = mul(n, f);
    produced[s.id] = mul(outOf[s.id] ?? ZERO, f);
    if (n.n < 0n) fed[s.id] = mul(sub(ZERO, n), f);
    if (n.n > 0n) made[s.id] = mul(n, f);
  }
  const uses = {};
  for (const c of list(m.currencies)) {
    let total = ZERO;
    for (const s of list(m.steps)) if (Number.isFinite(s.uses?.[c.id])) total = add(total, rat(s.uses[c.id]));
    uses[c.id] = mul(total, f);
  }
  return { fed: asNumbers(fed), made: asNumbers(made), uses: asNumbers(uses), net: asNumbers(net), produced: asNumbers(produced), fedExact: fed, madeExact: made, usesExact: uses, netExact: net };
}

/** The element on one side of a step: Σ count × atoms. */
export function elementOn(m, side) {
  return list(side).reduce((t, x) => add(t, rat(x.n * (speciesOf(m, x.species)?.atoms?.[m.element] ?? 0))), ZERO);
}

export function stepFaults(m) {
  const out = [];
  for (const s of list(m.steps)) {
    const sides = [...list(s.in), ...list(s.out)];
    if (!list(s.in).length || !list(s.out).length) { out.push(fault('a6-step', s.id, `step "${s.id}" must take something in and give something out`)); continue; }
    const bad = sides.find((x) => !speciesOf(m, x.species) || !isCount(x.n));
    if (bad) { out.push(fault('a6-step', s.id, `step "${s.id}" names "${String(bad.species)}" with a count that is not a whole number above zero, or not a species`)); continue; }
    if (!eq(elementOn(m, s.in), elementOn(m, s.out))) out.push(fault('a6-balance', s.id, `step "${s.id}" takes in ${toNumber(elementOn(m, s.in))} ${m.element} and gives out ${toNumber(elementOn(m, s.out))}`));
    for (const [c, n] of Object.entries(s.uses ?? {})) if (!list(m.currencies).some((x) => x.id === c) || !isCount(n)) out.push(fault('a6-step', s.id, `step "${s.id}" spends "${c}", which is not a counted currency or not a whole number`));
  }
  return out;
}

function behaviourFaults(m) {
  const out = [];
  const same = (want, got) => Object.entries(want ?? {}).every(([k, v]) => got[k] !== undefined && eq(got[k], rat(v)));
  for (const b of list(m.behaviours)) {
    if (isObj(b.share)) {
      const l = ledgerOf(m, m.basis);
      const left = l.madeExact[b.share.species] ?? ZERO;
      const all = sums(m).outOf[b.share.species] ?? ZERO;
      const okShare = all.n > 0n && eq(div(left, all), div(rat(b.share.leaves), rat(b.share.of)));
      if (!okShare) out.push(fault('a6-behaviour', b.id, `"${b.id}": ${b.share.leaves} of every ${b.share.of} ${b.share.species} leaving is not what the steps give`));
      continue;
    }
    const l = ledgerOf(m, b.turns);
    if (!isCount(b.turns) || !same(b.fed, l.fedExact) || !same(b.made, l.madeExact) || !same(b.uses, l.usesExact)) out.push(fault('a6-behaviour', b.id, `"${b.id}": the totals stated for ${b.turns} turns are not what the steps give`));
  }
  return out;
}

/**
 * A behaviour's totals are the document's: every count it states (turns, what is fed, made and spent, a share)
 * is written in a quote of its claims, as digits or as a word ("three turns", "nine ATP", "one of every six").
 */
export function writtenFaults(b, claims) {
  const quotes = list(b.claims).map((id) => claims.get(id)?.quote).filter((q) => typeof q === 'string');
  const written = new Set(quotes.flatMap((q) => [...digitsIn(q), ...spelledIn(q).map((x) => x.value), ...(/\b(?:one|an?)\b/i.test(q) ? [1] : [])]));
  const counts = isObj(b.share) ? [b.share.leaves, b.share.of] : [b.turns, ...Object.values(b.fed ?? {}), ...Object.values(b.made ?? {}), ...Object.values(b.uses ?? {})];
  return counts.filter((n) => Number.isFinite(n) && !written.has(n)).map((n) => fault('a6-behaviour', b.id, `"${b.id}" states ${n}, which no quote of its claims writes`));
}

export function checkCycle(m, { claims = new Map() } = {}) {
  if (!isObj(m) || m.format !== FORMAT || typeof m.element !== 'string' || !isCount(m.basis)) return [fault('a6-model', '', `not a ${FORMAT} model with an element and a whole basis of turns`)];
  const out = [...stepFaults(m)];
  const chain = chainOf(m);
  if (!chain) out.push(fault('a6-ring', '', 'the steps do not close into one ring that starts by taking up the carrier and ends by making it'));
  if (out.length) return out;
  const net = ledgerOf(m, m.basis).netExact;
  if (!eq(net[m.carrier], ZERO)) out.push(fault('a6-carrier', m.carrier, `the ring does not make its carrier "${m.carrier}" again exactly (net ${toNumber(net[m.carrier])})`));
  for (const s of list(m.steps)) {
    const cited = list(s.claims).map((id) => claims.get(id));
    if (!cited.length || cited.some((c) => c?.type !== 'claim')) out.push(fault('a6-claim', s.id, `step "${s.id}" must cite claims of this lesson`));
    if (list(s.inferred).length && !cited.some((c) => c?.provenance === 'INFERENCE')) out.push(fault('a6-inferred', s.id, `step "${s.id}" has counts the document does not state (${s.inferred.join(', ')}): it must cite an INFERENCE claim`));
  }
  for (const b of list(m.behaviours)) if (!list(b.claims).length || list(b.claims).some((id) => claims.get(id)?.type !== 'claim')) out.push(fault('a6-claim', b.id, `"${b.id}" must cite claims of this lesson`));
  return [...out, ...behaviourFaults(m)];
}
