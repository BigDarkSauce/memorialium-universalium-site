// Kernel `circuit`: DC modified nodal analysis of an arbitrary net (not per-lesson algebra).
//
// rule.net   = { ground?: nodeName, parts: [{ id: actorId, kind, a: nodeName, b: nodeName }] }
//   kind: cell (a is the + terminal) | resistor | bulb | switch | capacitor | wire | meter (an ammeter)
// rule.params: "<id>.V" volts and "<id>.r" internal ohms of a cell; "<id>.R" ohms of a resistor or
//   bulb; "<id>.closed" 0|1 of a switch; "<id>.C" farads; "<id>.Pmin" watts at which a bulb counts as
//   lit; "<id>.Pnom" watts of full glow; "Imax" amperes above which a cell is shorted.
// out: "<id>.I" amperes through the part from a to b, "<id>.V" volts a minus b, "<id>.P" watts
//   absorbed, "<id>.glow" 0..1.5 and "<id>.lit" for bulbs, "n.<node>" volts, "I" amperes delivered
//   by all cells, "P" watts delivered, "open", "short".
// Unknowns are node voltages plus one branch current per voltage-like part (cell, wire, closed
// switch, meter, zero-ohm resistor, and a capacitor holding its voltage when no time passes).
// A capacitor is integrated by backward Euler in substeps of 1 ms.

import { begin, checkParams, ev, fault, isObj, list, pa, pv, slotsOf, substeps, verdict } from './kernel.js';

const KINDS = ['cell', 'resistor', 'bulb', 'switch', 'capacitor', 'wire', 'meter'];
const MAX_NODES = 24;
const GMIN = 1e-12; // siemens to ground on every node, so a floating island does not make the matrix singular
const H = 0.001;

/** Gaussian elimination with partial pivoting. @returns {number[] | null} null when singular */
export function solveLinear(A, b) {
  const n = b.length;
  const M = A.map((row, i) => [...row, b[i]]);
  let scale = 0;
  for (const row of A) for (const x of row) scale = Math.max(scale, Math.abs(x));
  for (let c = 0; c < n; c += 1) {
    let best = c;
    for (let r = c + 1; r < n; r += 1) if (Math.abs(M[r][c]) > Math.abs(M[best][c])) best = r;
    if (Math.abs(M[best][c]) <= 1e-14 * Math.max(scale, 1)) return null; // below GMIN: a real conflict, not a floating node
    if (best !== c) { const held = M[c]; M[c] = M[best]; M[best] = held; }
    for (let r = c + 1; r < n; r += 1) {
      const f = M[r][c] / M[c][c];
      if (f !== 0) for (let k = c; k <= n; k += 1) M[r][k] -= f * M[c][k];
    }
  }
  const x = new Array(n).fill(0);
  for (let r = n - 1; r >= 0; r -= 1) {
    let s = M[r][n];
    for (let k = r + 1; k < n; k += 1) s -= M[r][k] * x[k];
    x[r] = s / M[r][r];
  }
  return x.every(Number.isFinite) ? x : null;
}

function modelOf(net) {
  const parts = list(net?.parts).filter(isObj);
  const nodes = [];
  const at = (name) => { let i = nodes.indexOf(name); if (i < 0) { i = nodes.length; nodes.push(name); } return i; };
  const compiled = parts.map((q) => ({ id: q.id, kind: q.kind, a: at(q.a), b: at(q.b) }));
  const firstCell = compiled.find((q) => q.kind === 'cell');
  const ground = typeof net?.ground === 'string' && nodes.includes(net.ground) ? nodes.indexOf(net.ground) : firstCell ? firstCell.b : 0;
  return { nodes, ground, parts: compiled };
}

/** How a part enters this solve: 'g' conductance, 'v' voltage source with a branch current, 'c' capacitor companion, 'x' absent. */
function modeOf(q, p, h) {
  if (q.kind === 'cell' || q.kind === 'wire' || q.kind === 'meter') return 'v';
  if (q.kind === 'switch') return pa(circuit, p, q.id, 'closed') >= 0.5 ? 'v' : 'x';
  if (q.kind === 'capacitor') return h > 0 ? 'c' : 'v';
  return pa(circuit, p, q.id, 'R') > 0 ? 'g' : 'v';
}

function solve(model, p, vc, h) {
  const nn = model.nodes.length - 1;
  const col = (i) => (i === model.ground ? -1 : i > model.ground ? i - 1 : i);
  const modes = model.parts.map((q) => modeOf(q, p, h));
  const branch = modes.map((m, i) => (m === 'v' ? i : -1)).filter((i) => i >= 0);
  const size = nn + branch.length;
  const A = Array.from({ length: size }, () => new Array(size).fill(0));
  const rhs = new Array(size).fill(0);
  for (let i = 0; i < nn; i += 1) A[i][i] += GMIN;
  const stampG = (a, b, g) => {
    if (a >= 0) A[a][a] += g;
    if (b >= 0) A[b][b] += g;
    if (a >= 0 && b >= 0) { A[a][b] -= g; A[b][a] -= g; }
  };
  model.parts.forEach((q, i) => {
    const a = col(q.a);
    const b = col(q.b);
    if (modes[i] === 'g') stampG(a, b, 1 / pa(circuit, p, q.id, 'R'));
    if (modes[i] === 'c') {
      const g = pa(circuit, p, q.id, 'C') / h;
      stampG(a, b, g);
      if (a >= 0) rhs[a] += g * (vc[q.id] ?? 0);
      if (b >= 0) rhs[b] -= g * (vc[q.id] ?? 0);
    }
    if (modes[i] === 'v') {
      const k = nn + branch.indexOf(i);
      if (a >= 0) { A[a][k] += 1; A[k][a] += 1; }
      if (b >= 0) { A[b][k] -= 1; A[k][b] -= 1; }
      if (q.kind === 'cell') { A[k][k] -= pa(circuit, p, q.id, 'r'); rhs[k] = pa(circuit, p, q.id, 'V'); }
      if (q.kind === 'capacitor') rhs[k] = vc[q.id] ?? 0;
    }
  });
  const x = size === 0 ? [] : solveLinear(A, rhs);
  const v = model.nodes.map((_, i) => (x && col(i) >= 0 ? x[col(i)] : 0));
  const leak = 4 * GMIN * v.reduce((m, y) => Math.max(m, Math.abs(y)), 0); // what GMIN alone can carry: reported as zero
  const parts = {};
  model.parts.forEach((q, i) => {
    const V = v[q.a] - v[q.b];
    let I = 0;
    if (x && modes[i] === 'g') I = V / pa(circuit, p, q.id, 'R');
    if (x && modes[i] === 'c') I = (pa(circuit, p, q.id, 'C') / h) * (V - (vc[q.id] ?? 0));
    if (x && modes[i] === 'v') I = x[nn + branch.indexOf(i)];
    if (Math.abs(I) <= leak) I = 0;
    parts[q.id] = { I, V, P: V * I };
  });
  return { singular: x === null, v, parts };
}

function flagsOf(model, p, sol) {
  const cells = model.parts.filter((q) => q.kind === 'cell');
  const imax = pv(p, 'Imax', circuit.params.Imax);
  const lit = {};
  for (const q of model.parts) if (q.kind === 'bulb') lit[q.id] = sol.parts[q.id].P >= pa(circuit, p, q.id, 'Pmin');
  return {
    short: sol.singular || cells.some((q) => Math.abs(sol.parts[q.id].I) > imax),
    open: !sol.singular && cells.every((q) => Math.abs(sol.parts[q.id].I) < 1e-9),
    lit,
  };
}

function edges(before, after, t) {
  const out = [];
  if (after.short && !before.short) out.push(ev('short', t));
  if (after.open && !before.open) out.push(ev('open', t));
  for (const id of Object.keys(after.lit)) if (after.lit[id] && !before.lit[id]) out.push(ev('lit', t, id));
  return out;
}

export const circuit = {
  name: 'circuit',
  slots: { cells: 'many', loads: 'many', wires: 'many?' },
  accepts: { cells: ['agent', 'store'], loads: ['subject', 'store', 'setting', 'gauge', 'agent'], wires: ['path'] },
  params: { Imax: { min: 0.001, max: 1000, unit: 'A', default: 20 } },
  per: {
    V: { min: -1000, max: 1000, unit: 'V', default: 1.5 },
    r: { min: 0, max: 1e6, unit: 'ohm', default: 0 },
    R: { min: 0, max: 1e9, unit: 'ohm', default: 100 },
    closed: { min: 0, max: 1, unit: '', default: 1 },
    C: { min: 1e-12, max: 10, unit: 'F', default: 0.001 },
    Pmin: { min: 0, max: 1e6, unit: 'W', default: 0.01 },
    Pnom: { min: 1e-9, max: 1e6, unit: 'W', default: 0.5 },
  },
  events: ['open', 'short', 'lit'],
  verbs: ['toggle'],
  dt: 1 / 60,

  check(params, wiring) {
    const faults = [];
    const net = wiring?.net;
    const parts = list(net?.parts);
    if (!isObj(net) || parts.length === 0) return [fault('rule.net', 'net-shape', 'Kernel "circuit" needs rule.net = { parts: [{ id, kind, a, b }] }')];
    const seen = new Set();
    const ids = new Set(Object.values(slotsOf(circuit, wiring)).flat());
    parts.forEach((q, i) => {
      const path = `rule.net.parts[${i}]`;
      if (!isObj(q) || typeof q.id !== 'string' || typeof q.a !== 'string' || typeof q.b !== 'string') { faults.push(fault(path, 'net-shape', 'A circuit part needs id, kind and two node names a and b')); return; }
      if (!KINDS.includes(q.kind)) faults.push(fault(`${path}.kind`, 'net-shape', `Part "${q.id}" has kind ${JSON.stringify(q.kind)}; expected one of ${KINDS.join(', ')}`));
      if (seen.has(q.id)) faults.push(fault(`${path}.id`, 'net-shape', `Part "${q.id}" is listed twice`));
      if (q.a === q.b) faults.push(fault(path, 'net-shape', `Part "${q.id}" joins node "${q.a}" to itself`));
      if (!ids.has(q.id)) faults.push(fault(`${path}.id`, 'net-shape', `Part "${q.id}" is not an actor wired into cells, loads or wires`));
      seen.add(q.id);
    });
    if (!parts.some((q) => q?.kind === 'cell')) faults.push(fault('rule.net', 'net-shape', 'A circuit needs at least one cell'));
    if (modelOf(net).nodes.length > MAX_NODES) faults.push(fault('rule.net', 'net-shape', `A circuit may have at most ${MAX_NODES} nodes`));
    return [...faults, ...checkParams(circuit, params, wiring)];
  },

  init(params, wiring) {
    const model = modelOf(wiring?.net);
    const p = params ?? {};
    const vc = Object.fromEntries(model.parts.filter((q) => q.kind === 'capacitor').map((q) => [q.id, 0]));
    const sol = solve(model, p, vc, 0);
    return { t: 0, fired: [], p, model, vc, sol, flags: flagsOf(model, p, sol) };
  },

  step(state, dt, inputs) {
    const s = begin(state, inputs);
    const { model } = s;
    let { vc, sol } = s;
    let t = s.t;
    const caps = model.parts.filter((q) => q.kind === 'capacitor');
    const act = inputs?.act;
    let { p } = s;
    if (act?.verb === 'toggle' && typeof act.who === 'string') p = { ...p, [`${act.who}.closed`]: pa(circuit, p, act.who, 'closed') >= 0.5 ? 0 : 1 };
    if (dt <= 0 || caps.length === 0) {
      sol = solve(model, p, vc, 0);
      t += Math.max(dt, 0);
    } else {
      const n = substeps(dt, H);
      const h = dt / n;
      for (let i = 0; i < n; i += 1) {
        sol = solve(model, p, vc, h);
        if (!sol.singular) vc = Object.fromEntries(caps.map((q) => [q.id, sol.parts[q.id].V]));
        t += h;
      }
    }
    const flags = flagsOf(model, p, sol);
    return { ...s, p, t, vc, sol, flags, fired: edges(s.flags, flags, t) };
  },

  out(state) {
    const { model, sol, flags, p } = state;
    const o = {};
    let total = 0;
    let power = 0;
    for (const q of model.parts) {
      const r = sol.parts[q.id];
      o[`${q.id}.I`] = r.I;
      o[`${q.id}.V`] = r.V;
      o[`${q.id}.P`] = r.P;
      if (q.kind === 'cell') { total -= r.I; power -= r.P; }
      if (q.kind === 'bulb') {
        o[`${q.id}.glow`] = Math.min(1.5, Math.max(0, r.P) / pa(circuit, p, q.id, 'Pnom'));
        o[`${q.id}.lit`] = flags.lit[q.id] ? 1 : 0;
      }
      if (q.kind === 'capacitor') o[`${q.id}.q`] = pa(circuit, p, q.id, 'C') * (state.vc[q.id] ?? 0);
    }
    model.nodes.forEach((name, i) => { o[`n.${name}`] = sol.v[i]; });
    return { ...o, I: total, P: power, open: flags.open ? 1 : 0, short: flags.short ? 1 : 0 };
  },

  invariants(_state0, state) {
    const { model, sol } = state;
    if (sol.singular) return [verdict('kirchhoff-current', true, 'No solution: the net is shorted, so no currents are claimed')];
    const sum = model.nodes.map(() => 0);
    let scale = 1e-12;
    let power = 0;
    let pscale = 1e-12;
    for (const q of model.parts) {
      const r = sol.parts[q.id];
      sum[q.a] += r.I;
      sum[q.b] -= r.I;
      scale = Math.max(scale, Math.abs(r.I));
      power += r.P;
      pscale = Math.max(pscale, Math.abs(r.P));
    }
    const worst = sum.reduce((m, x) => Math.max(m, Math.abs(x)), 0);
    return [
      verdict('kirchhoff-current', worst <= 1e-9 * Math.max(scale, 1e-6) + 1e-10, `Largest current imbalance at a node is ${worst.toExponential(2)} A`),
      verdict('power-balance', Math.abs(power) <= 1e-8 * Math.max(pscale, 1e-6) + 1e-10, `Power absorbed minus power delivered is ${power.toExponential(2)} W`),
    ];
  },
};
