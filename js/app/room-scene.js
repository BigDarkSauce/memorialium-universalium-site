/**
 * What a lesson room keeps of the learner's hand on the scene: the sliders of the scene's rule.
 * They are part of the address (`sv=name:value,...` in the query of a step's address, beside pop
 * and t), they are written to the learning ledger as a branch of the scene (one branch, named
 * SCENE_BRANCH, replaced each time the learner lets a slider go), and a question's computed
 * answer may read them (`ask.computed.expr` over the scene's live values). Pure: no DOM.
 *
 *   encodeVars(vars) / decodeVars(text)       { name: number } <-> "name:value,name:value"
 *   varsOfHash(hash) / hashWithVars(hash, vars)   read them from, and write them into, an address
 *   sceneBranch(scene, unit, step, vars, at)  the ledger record (core/store/ledger.js nameBranch)
 *   computedOnScene(ask, values)              the number ask.computed.expr gives on the scene's values, or null
 */
import { parse, evaluate, vars as namesOf } from '../core/util/expr.js';

export const SCENE_BRANCH = 'scene';
const PARAM = 'sv';
const NAME = /^[A-Za-z_][A-Za-z0-9_]{0,39}$/;
const MOST = 16;

const round = (v) => Number(v.toPrecision(6));

/** @param {Record<string, number> | null | undefined} vars @returns {string} '' when there is nothing to keep */
export function encodeVars(vars) {
  return Object.entries(vars ?? {}).filter(([name, v]) => NAME.test(name) && typeof v === 'number' && Number.isFinite(v))
    .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0)).slice(0, MOST).map(([name, v]) => `${name}:${round(v)}`).join(',');
}

/** @param {string | null | undefined} text @returns {Record<string, number>} what is malformed is left out */
export function decodeVars(text) {
  const out = {};
  for (const part of String(text ?? '').split(',').slice(0, MOST)) {
    const at = part.indexOf(':');
    if (at < 1) continue;
    const name = part.slice(0, at);
    const raw = part.slice(at + 1).trim();
    const value = raw === '' ? NaN : Number(raw);
    if (NAME.test(name) && Number.isFinite(value)) out[name] = value;
  }
  return out;
}

const split = (hash) => { const text = String(hash ?? ''); const q = text.indexOf('?'); return q === -1 ? [text, ''] : [text.slice(0, q), text.slice(q + 1)]; };

/** @param {string} hash a location.hash @returns {Record<string, number>} */
export function varsOfHash(hash) {
  return decodeVars(new URLSearchParams(split(hash)[1]).get(PARAM));
}

/** @param {string} hash @param {Record<string, number> | null} vars @returns {string} the same address with the sliders in it (or taken out) */
export function hashWithVars(hash, vars) {
  const [path, query] = split(hash);
  const params = new URLSearchParams(query);
  const text = encodeVars(vars);
  if (text) params.set(PARAM, text); else params.delete(PARAM);
  // the names and numbers need no escaping; kept readable
  const out = params.toString().replace(/%3A/gi, ':').replace(/%2C/gi, ',');
  return out ? `${path}?${out}` : path;
}

/**
 * @param {{ id?: string } | null} scene @param {string} unit @param {string | null} step
 * @param {Record<string, number>} vars @param {number} at
 * @returns {{ unit: string, instrument: string, name: string, values: Record<string, number>, step?: string, at: number } | null} null when there is nothing to record
 */
export function sceneBranch(scene, unit, step, vars, at) {
  const values = decodeVars(encodeVars(vars));
  if (Object.keys(values).length === 0) return null;
  const id = typeof scene?.id === 'string' && /^[A-Za-z0-9_.:-]{1,80}$/.test(scene.id) ? scene.id : 'scene';
  return { unit, instrument: id, name: SCENE_BRANCH, values, ...(step ? { step } : {}), at };
}

/**
 * What a question's computed answer comes to on the scene as it stands (its variables with the
 * learner's sliders, the rule's outputs, the quantities). The gate of js/core is not touched: this
 * only reads.
 * @param {{ computed?: { expr?: unknown, set?: Record<string, unknown> } } | null | undefined} ask
 * @param {Record<string, unknown> | null | undefined} values the scene's one values object
 * @returns {{ expr: string, value: number, reads: string[] } | null} null when the expression names something the scene does not have
 */
export function computedOnScene(ask, values) {
  const expr = ask?.computed?.expr;
  if (typeof expr !== 'string' || expr.trim() === '' || !values || typeof values !== 'object') return null;
  try {
    const ast = parse(expr);
    const env = { ...values, ...(ask.computed.set && typeof ask.computed.set === 'object' ? ask.computed.set : {}) };
    const reads = [...namesOf(ast)];
    if (reads.some((name) => !(name in env))) return null;
    const value = Number(evaluate(ast, env));
    return Number.isFinite(value) ? { expr, value, reads } : null;
  } catch { return null; }
}
