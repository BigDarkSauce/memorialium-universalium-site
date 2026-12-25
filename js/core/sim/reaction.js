// Kernel `reaction`: discrete stoichiometry. Molecules are counted objects; one event applies the
// equation once, so atoms regroup and are never made or lost.
//
// rule.net   = { species: { actorId: formula }, equation: { in: { actorId: n }, out: { actorId: n } } }
//   formula: element symbols with counts and brackets, e.g. "CO2", "C6H12O6", "Ca(OH)2".
// rule.params: "<species>.n" molecules at the start; "rate" events per second (0 = waits, which
//   is how light or a catalyst gates the reaction); "energy" kJ taken in per event (negative =
//   given out).
// out: "<species>.n", "atoms.<El>" (all atoms of an element), "left.<El>" and "right.<El>" (atoms
//   held in reactant and in product species), "done" (events so far), "possible" (events the
//   starting amounts allow), "progress" 0..1, "energy" (kJ stored so far), "rate" (events per second now: 0 once it
//   has ended), "through" (events so far and the share of the one under way: a counter that rises while it runs and
//   holds after it, where "rate" drops back to 0).
// events: step (once per event), limiting (who: the reactant that ran out), done.

import { begin, checkParams, ev, fault, isObj, pv, slotsOf, verdict } from './kernel.js';

/** Parse a chemical formula to element counts. @returns {Record<string, number> | null} null when malformed */
export function atomsOf(formula) {
  if (typeof formula !== 'string' || formula === '') return null;
  let i = 0;
  const group = (depth) => {
    const out = {};
    while (i < formula.length) {
      const ch = formula[i];
      let part = null;
      if (ch === '(') {
        i += 1;
        part = group(depth + 1);
        if (part === null || formula[i] !== ')') return null;
        i += 1;
      } else if (ch === ')') {
        return depth > 0 ? out : null;
      } else {
        const m = /^[A-Z][a-z]?/.exec(formula.slice(i));
        if (!m) return null;
        i += m[0].length;
        part = { [m[0]]: 1 };
      }
      const num = /^\d+/.exec(formula.slice(i));
      const k = num ? Number(num[0]) : 1;
      if (num) i += num[0].length;
      if (k < 1) return null;
      for (const [el, c] of Object.entries(part)) out[el] = (out[el] ?? 0) + c * k;
    }
    return depth === 0 ? out : null;
  };
  const out = group(0);
  return out && Object.keys(out).length > 0 ? out : null;
}

const sides = (net) => ({ in: isObj(net?.equation?.in) ? net.equation.in : {}, out: isObj(net?.equation?.out) ? net.equation.out : {} });

/** Atoms on one side of an equation, or over a table of counts. */
function tally(formulas, counts, ids) {
  const sum = {};
  for (const id of ids ?? Object.keys(counts)) {
    for (const [el, c] of Object.entries(formulas[id] ?? {})) sum[el] = (sum[el] ?? 0) + c * (counts[id] ?? 0);
  }
  return sum;
}

const room = (s) => Math.min(...Object.entries(s.eq.in).map(([id, k]) => Math.floor((s.counts[id] ?? 0) / k)));

export const reaction = {
  name: 'reaction',
  slots: { reactants: 'many', products: 'many', catalyst: 'one?' },
  accepts: { reactants: ['subject', 'store'], products: ['subject', 'store'], catalyst: ['agent', 'setting', 'subject', 'store'] },
  params: {
    rate: { min: 0, max: 60, unit: '1/s', default: 1 },
    energy: { min: -1e6, max: 1e6, unit: 'kJ', default: 0 },
  },
  per: { n: { min: 0, max: 400, unit: '', default: 0 } },
  events: ['step', 'limiting', 'done'],
  verbs: ['react'],
  dt: 1 / 60,

  check(params, wiring) {
    const faults = [];
    const net = wiring?.net;
    const eq = sides(net);
    const slots = slotsOf(reaction, wiring);
    if (!isObj(net?.species) || Object.keys(eq.in).length === 0 || Object.keys(eq.out).length === 0) return [fault('rule.net', 'net-shape', 'Kernel "reaction" needs rule.net = { species: { actor: formula }, equation: { in: { actor: n }, out: { actor: n } } }')];
    const formulas = {};
    for (const [id, f] of Object.entries(net.species)) {
      formulas[id] = atomsOf(f);
      if (formulas[id] === null) faults.push(fault(`rule.net.species.${id}`, 'formula-bad', `"${f}" is not a chemical formula (write element symbols with counts, e.g. C6H12O6)`));
    }
    for (const [side, slot] of [['in', 'reactants'], ['out', 'products']]) {
      for (const [id, k] of Object.entries(eq[side])) {
        const path = `rule.net.equation.${side}.${id}`;
        if (!Number.isInteger(k) || k < 1) faults.push(fault(path, 'net-shape', `The coefficient of "${id}" must be a whole number of at least 1`));
        if (!slots[slot].includes(id)) faults.push(fault(path, 'net-shape', `"${id}" stands on the ${side === 'in' ? 'left' : 'right'} of the equation but is not wired into ${slot}`));
        if (!Object.hasOwn(net.species, id)) faults.push(fault(path, 'net-shape', `"${id}" has no formula in rule.net.species`));
      }
    }
    if (faults.length === 0) {
      const left = tally(formulas, eq.in);
      const right = tally(formulas, eq.out);
      const off = [...new Set([...Object.keys(left), ...Object.keys(right)])].filter((el) => (left[el] ?? 0) !== (right[el] ?? 0));
      if (off.length > 0) faults.push(fault('rule.net.equation', 'reaction-unbalanced', `The equation does not balance: ${off.map((el) => `${el} ${left[el] ?? 0} against ${right[el] ?? 0}`).join(', ')}`));
    }
    for (const [name, value] of Object.entries(params ?? {})) if (name.endsWith('.n') && !Number.isInteger(value)) faults.push(fault(`rule.params.${name}`, 'param-range', `"${name}" counts molecules and must be a whole number`));
    return [...faults, ...checkParams(reaction, params, wiring, Object.keys(net.species))];
  },

  init(params, wiring) {
    const p = params ?? {};
    const net = wiring?.net ?? {};
    const formulas = Object.fromEntries(Object.entries(net.species ?? {}).map(([id, f]) => [id, atomsOf(f) ?? {}]));
    const counts = Object.fromEntries(Object.keys(formulas).map((id) => [id, Math.round(pv(p, `${id}.n`, 0))]));
    const base = { t: 0, fired: [], p, formulas, eq: sides(net), counts, acc: 0, done: 0, energy: 0, ended: false };
    return { ...base, possible: room(base), ended: room(base) < 1 };
  },

  step(state, dt, inputs) {
    let s = begin(state, inputs);
    const end = s.t + Math.max(dt, 0);
    let acc = s.acc + pv(s.p, 'rate', reaction.params.rate) * Math.max(dt, 0);
    if (inputs?.act?.verb === 'react') acc = Math.max(acc, 1);
    const fired = [];
    while (acc >= 1 - 1e-9 && !s.ended) {
      acc -= 1;
      const counts = { ...s.counts };
      for (const [id, k] of Object.entries(s.eq.in)) counts[id] -= k;
      for (const [id, k] of Object.entries(s.eq.out)) counts[id] = (counts[id] ?? 0) + k;
      s = { ...s, counts, done: s.done + 1, energy: s.energy + pv(s.p, 'energy', 0) };
      fired.push(ev('step', end));
      if (room(s) < 1) {
        const short = Object.entries(s.eq.in).find(([id, k]) => (s.counts[id] ?? 0) < k);
        s = { ...s, ended: true };
        fired.push(ev('limiting', end, short[0]), ev('done', end));
      }
    }
    return { ...s, t: end, acc: s.ended ? 0 : acc, fired };
  },

  out(state) {
    const o = {};
    for (const [id, n] of Object.entries(state.counts)) o[`${id}.n`] = n;
    const all = tally(state.formulas, state.counts);
    const left = tally(state.formulas, state.counts, Object.keys(state.eq.in));
    const right = tally(state.formulas, state.counts, Object.keys(state.eq.out));
    for (const el of Object.keys(all)) {
      o[`atoms.${el}`] = all[el];
      o[`left.${el}`] = left[el] ?? 0;
      o[`right.${el}`] = right[el] ?? 0;
    }
    return { ...o, done: state.done, possible: state.possible, progress: state.possible > 0 ? state.done / state.possible : 1, energy: state.energy, rate: state.ended ? 0 : pv(state.p, 'rate', reaction.params.rate), through: state.done + (state.ended ? 0 : Math.min(1, Math.max(0, state.acc ?? 0))) };
  },

  invariants(state0, state) {
    const a = tally(state0.formulas, state0.counts);
    const b = tally(state.formulas, state.counts);
    const els = [...new Set([...Object.keys(a), ...Object.keys(b)])].sort();
    const ok = els.every((el) => (a[el] ?? 0) === (b[el] ?? 0));
    const none = Object.values(state.counts).every((n) => n >= 0);
    return [
      verdict('atoms-conserved', ok, els.map((el) => `${el} ${a[el] ?? 0} = ${b[el] ?? 0}`).join(', ')),
      verdict('counts-nonnegative', none, 'No species has fewer than zero molecules'),
    ];
  },
};
