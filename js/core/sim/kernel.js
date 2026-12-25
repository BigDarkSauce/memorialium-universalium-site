// Shared helpers for simulation kernels (design note 18, B.6). Pure: no DOM, no Math.random,
// no Date.now. A kernel is plain data plus pure functions; states are never mutated after they
// are returned, so a snapshot is just a reference.

import { hash } from '../util/rng.js';

/** @typedef {{ path: string, code: string, message: string }} Fault */
/** @typedef {{ name: string, t: number, who?: string }} SimEvent */
/** @typedef {{ min: number, max: number, unit: string, default: number }} ParamSpec */
/** @typedef {{ slots: Record<string, string[]>, net: unknown }} Wiring */

export const isNum = (v) => typeof v === 'number' && Number.isFinite(v);
export const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
/** @returns {Fault} */
export const fault = (path, code, message) => ({ path, code, message });
/** A value, an array or nothing, as an array. */
export const list = (v) => (Array.isArray(v) ? v : v === undefined || v === null ? [] : [v]);
/** @returns {SimEvent} */
export const ev = (name, t, who) => (who === undefined ? { name, t } : { name, t, who });
export const verdict = (id, ok, detail) => ({ id, ok, detail });
export const clamp = (x, lo, hi) => (x < lo ? lo : x > hi ? hi : x);

/** Read a parameter with a default. `spec` may be a ParamSpec or a plain number. */
export function pv(p, name, spec) {
  const v = p?.[name];
  if (isNum(v)) return v;
  return isNum(spec) ? spec : spec?.default;
}

/** Per-actor parameter "<actor>.<field>" with the default of `kernel.per[field]`. */
export const pa = (kernel, p, actor, field) => pv(p, `${actor}.${field}`, kernel.per[field]);

/** Seed (number or identity string) to uint32. */
export function seedOf(seed) {
  if (typeof seed === 'string') return hash(seed);
  return isNum(seed) ? seed >>> 0 : 0;
}

/**
 * One draw of mulberry32 as a pure function, so a generator can live inside an immutable state.
 * @param {number} s uint32 state
 * @returns {[number, number]} [float in [0,1), next state]
 */
export function rand(s) {
  const a = (s + 0x6d2b79f5) >>> 0;
  let t = a;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return [((t ^ (t >>> 14)) >>> 0) / 4294967296, a];
}

// Math.log, Math.cos and Math.exp may differ in the last bit between JavaScript engines, and a
// chaotic kernel (particles) or a discrete-event one (queue) turns one bit into a different run.
// The three functions below use only + - * / on doubles, which IEEE 754 fixes exactly, so a seeded
// run is the same in Node and in every browser.

/** Natural logarithm, same bits on every engine. @param {number} x above 0 */
export function ln(x) {
  if (!(x > 0)) return -Infinity;
  let e = 0;
  let m = x;
  while (m >= 2) { m /= 2; e += 1; }
  while (m < 1) { m *= 2; e -= 1; }
  if (m > 1.4142135623730951) { m /= 2; e += 1; }
  const z = (m - 1) / (m + 1); // |z| < 0.172, so 15 terms of 2 atanh(z) reach full precision
  const z2 = z * z;
  let term = z;
  let sum = z;
  for (let k = 3; k <= 31; k += 2) { term *= z2; sum += term / k; }
  return 2 * sum + e * 0.6931471805599453;
}

/** cos(2 pi turns), same bits on every engine. */
export function cosTurn(turns) {
  const a = (turns - Math.floor(turns)) * 4; // quarter turns, [0, 4)
  const k = Math.floor(a + 0.5);
  const phi = (a - k) * 1.5707963267948966; // [-pi/4, pi/4]
  const p2 = phi * phi;
  let c = 1;
  let s = phi;
  let tc = 1;
  let ts = phi;
  for (let n = 1; n <= 10; n += 1) {
    tc *= -p2 / ((2 * n - 1) * (2 * n));
    ts *= -p2 / ((2 * n) * (2 * n + 1));
    c += tc;
    s += ts;
  }
  const q = k % 4;
  return q === 0 ? c : q === 1 ? -s : q === 2 ? -c : s;
}

/** exp(x), same bits on every engine. */
export function expo(x) {
  if (x < 0) return 1 / expo(-x);
  let halvings = 0;
  let y = x;
  while (y > 0.5) { y /= 2; halvings += 1; }
  let term = 1;
  let sum = 1;
  for (let n = 1; n <= 18; n += 1) { term *= y / n; sum += term; }
  for (let i = 0; i < halvings; i += 1) sum *= sum;
  return sum;
}

/** Slot table of a wiring: every declared slot as an array of actor ids. */
export function slotsOf(kernel, wiring) {
  const out = {};
  for (const slot of Object.keys(kernel.slots)) out[slot] = list(wiring?.slots?.[slot]).filter((x) => typeof x === 'string');
  return out;
}

/** Every actor id a wiring names. */
export const wired = (wiring) => [...new Set(Object.values(wiring?.slots ?? {}).flatMap(list))];

/**
 * Static check shared by all kernels: every parameter is declared and inside its range, every
 * per-actor parameter names a wired actor (or an id listed in `extraIds`).
 * @returns {Fault[]}
 */
export function checkParams(kernel, params, wiring, extraIds = []) {
  const faults = [];
  const ids = new Set([...wired(wiring), ...extraIds]);
  for (const [name, value] of Object.entries(params ?? {})) {
    const dot = name.lastIndexOf('.');
    const spec = dot < 0 ? kernel.params[name] : kernel.per[name.slice(dot + 1)];
    const path = `rule.params.${name}`;
    if (!spec) {
      const known = dot < 0 ? Object.keys(kernel.params) : Object.keys(kernel.per).map((f) => `<actor>.${f}`);
      faults.push(fault(path, 'param-unknown', `Kernel "${kernel.name}" has no parameter "${name}"; known: ${known.join(', ') || '(none)'}`));
      continue;
    }
    if (dot >= 0 && !ids.has(name.slice(0, dot))) faults.push(fault(path, 'param-unknown', `Parameter "${name}" names "${name.slice(0, dot)}", which is not wired into kernel "${kernel.name}"`));
    if (!isNum(value)) { faults.push(fault(path, 'param-range', `Parameter "${name}" has no finite value`)); continue; }
    if (value < spec.min || value > spec.max) faults.push(fault(path, 'param-range', `Parameter "${name}" is ${value}, outside ${spec.min}..${spec.max} ${spec.unit}`.trim()));
  }
  return faults;
}

/** Start a step: adopt new live parameters and clear the fired list. */
export const begin = (state, inputs) => ({ ...state, p: inputs?.params ?? state.p, fired: [] });

/** Largest whole number of substeps of at most `h` seconds that covers `dt`. */
export const substeps = (dt, h) => (dt <= 0 ? 0 : Math.max(1, Math.ceil(dt / h - 1e-9)));
