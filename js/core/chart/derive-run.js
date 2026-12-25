// What a derivation computes by running the mechanism: its switches (interventions and declared faults),
// the store it watches, the steady value of the store under every setting of the switches, and the
// qualitative levels those values fall into. Deterministic: one seed, fixed steps, window means.
import { createKernel } from '../mech/kernel.js';
import { withFault } from '../mech/fault.js';

export const RUN = Object.freeze({ dt: 0.1, warm: 300, window: 300, seed: 1, settleTolerance: 0.05, levelGap: 0.1, flowShare: 0.05 });
const list = (x) => (Array.isArray(x) ? x : []);
const SIMPLE = /^([a-z_][a-z0-9_]*)\.([a-z_][a-z0-9_]*)$/i;

/** The interventions with a range and the faults the predictions declare, each a two-valued switch. */
export function switchesOf(mech) {
  const out = list(mech.interventions).filter((i) => Array.isArray(i.range) && typeof i.sets === 'string').map((i) => {
    const init = mech.params?.[i.sets]?.value ?? i.range[0];
    return { kind: 'param', id: i.sets, source: i.id, label: i.label ?? i.sets, values: [i.range[0], i.range[1]],
      initial: Math.abs(init - i.range[0]) <= Math.abs(init - i.range[1]) ? 0 : 1 };
  });
  const seen = new Set();
  for (const p of list(mech.predictions)) {
    const f = p.scenario?.fault;
    if (!f || typeof f.id !== 'string' || seen.has(f.id)) continue;
    seen.add(f.id);
    out.push({ kind: 'fault', id: f.id, source: f.id, label: f.name ?? f.id, values: [false, true], initial: 0, fault: f, prediction: p.id });
  }
  return out;
}

/** The observable the predictions watch most often (ties: the first in the mechanism's order). */
export function storeOf(mech) {
  const counts = new Map();
  for (const p of list(mech.predictions)) counts.set(p.observe, (counts.get(p.observe) ?? 0) + 1);
  const obs = list(mech.observables).filter((o) => counts.has(o.id))
    .sort((a, b) => counts.get(b.id) - counts.get(a.id) || list(mech.observables).indexOf(a) - list(mech.observables).indexOf(b))[0];
  if (!obs) return null;
  const m = SIMPLE.exec(obs.expr ?? '');
  const token = m ? m[1] : null;
  const place = m ? m[2] : null;
  const fills = list(mech.processes).filter((p) => list(p.produces).some((a) => a.token === token && a.to === place)).map((p) => p.id);
  const drains = list(mech.processes).filter((p) => list(p.consumes).some((a) => a.token === token && a.from === place)).map((p) => p.id);
  const machines = new Set(list(mech.entities).filter((e) => e.type === 'machine').map((e) => e.id));
  const gates = drains.filter((id) => machines.has(list(mech.processes).find((p) => p.id === id).at));
  return { id: obs.id, label: obs.label ?? obs.id, token, place, fills, drains, gates };
}

/** Every setting of the switches, in a fixed order (the first switch varies slowest). */
export function combosOf(switches) {
  return switches.reduce((acc, s) => acc.flatMap((c) => s.values.map((v) => ({ ...c, [s.id]: v }))), [{}]);
}

function mechFor(mech, switches, combo) {
  return switches.filter((s) => s.kind === 'fault' && combo[s.id]).reduce((m, s) => withFault(m, s.fault), mech);
}

function windowMean(kernel, state, store, seconds) {
  let s = state;
  let sum = 0;
  const per = Math.round(1 / RUN.dt);
  const firedBefore = { ...s.fired };
  for (let i = 1; i <= seconds * per; i++) {
    s = kernel.step(s, RUN.dt);
    if (i % per === 0) sum += kernel.observe(s)[store.id];
  }
  const flux = Object.fromEntries(Object.keys(s.fired).map((k) => [k, ((s.fired[k] ?? 0) - (firedBefore[k] ?? 0)) / seconds]));
  return { state: s, mean: sum / seconds, flux };
}

/** Steady value of the store under one setting: the mean over a window after a warm-up, checked against the next window. */
export function steadyOf(mech, switches, combo, store, seed = RUN.seed) {
  const kernel = createKernel(mechFor(mech, switches, combo));
  const params = Object.fromEntries(switches.filter((s) => s.kind === 'param').map((s) => [s.id, combo[s.id]]));
  let s = kernel.withParams(kernel.init({ seed }), params);
  for (let i = 0; i < RUN.warm / RUN.dt; i++) s = kernel.step(s, RUN.dt);
  const a = windowMean(kernel, s, store, RUN.window);
  const b = windowMean(kernel, a.state, store, RUN.window);
  const scale = Math.max(1, Math.abs(a.mean), Math.abs(b.mean));
  return { value: round(b.mean), settled: Math.abs(a.mean - b.mean) / scale <= RUN.settleTolerance, flux: roundAll(b.flux) };
}

const round = (x) => Math.round(x * 1000) / 1000;
const roundAll = (o) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, round(v)]));

/** The store's value at the start, under the mechanism's own parameters. */
export function startValue(mech, store, seed = RUN.seed) {
  const k = createKernel(mech);
  return k.observe(k.init({ seed }))[store.id];
}

const NAMES = { 2: ['low', 'high'], 3: ['low', 'mid', 'high'], 4: ['low', 'mid', 'upper', 'high'] };

/** Cluster steady values into levels: values closer than `gap` of the whole range share a level. */
export function levelsOf(values, storeId, gap = RUN.levelGap) {
  const sorted = [...new Set(values)].sort((a, b) => a - b);
  const range = sorted[sorted.length - 1] - sorted[0];
  const groups = [];
  for (const v of sorted) {
    const last = groups[groups.length - 1];
    if (last && v - last[last.length - 1] <= gap * range) last.push(v);
    else groups.push([v]);
  }
  const names = NAMES[groups.length] ?? groups.map((_, i) => `level${i + 1}`);
  return groups.map((g, i) => ({ id: `${storeId}_${names[i]}`, name: names[i], lo: g[0], hi: g[g.length - 1] }));
}

/** The level a value belongs to (the nearest level). */
export function levelFor(levels, v) {
  let best = levels[0];
  for (const l of levels) {
    const d = v < l.lo ? l.lo - v : v > l.hi ? v - l.hi : 0;
    const bd = v < best.lo ? best.lo - v : v > best.hi ? v - best.hi : 0;
    if (d < bd) best = l;
  }
  return best;
}
