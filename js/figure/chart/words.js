/**
 * The words a chart plate prints (plan 3.13): state and event labels in the learner's language, and every
 * guard turned into plain words. Raw expression syntax (in_x, &&, ||, !) never reaches a learner; it stays
 * in the drawer. Pure.
 *
 *   stateLabel(chart, id, lang)        the state's meta.label
 *   eventLabel(chart, ev, lang)        the event's label;  eventButton: the clause before a colon, capitalised
 *   guardWords(chart, src, lang)       "light at 0 and protons inside: low, or …", "always", "never"
 *   transitionLines(chart, t, lang, n) the arrow's label: the event, then "when" and the guard, wrapped to n
 *   wrap(text, n)                      greedy, words kept whole
 */
import { parse } from '../../core/util/expr.js';
import { RU, JOIN, SHORT } from './words-ru.js';

const ru = (lang) => lang === 'ru';
const say = (text, lang) => (ru(lang) && Object.hasOwn(RU, text) ? RU[text] : text);
const join = (lang) => (ru(lang) ? JOIN.ru : JOIN.en);

/** id -> { label, parent, kids, order } for every node of the machine, root included. */
export function statesOf(chart) {
  const out = new Map();
  let order = 0;
  const walk = (id, node, parent) => {
    const kids = Object.keys(node.states ?? {});
    out.set(id, { label: node.meta?.label ?? id, parent, kids, order: order++, node });
    for (const k of kids) walk(k, node.states[k], id);
  };
  walk(chart.machine.id, chart.machine, null);
  return out;
}

const cache = new WeakMap();
const tableOf = (chart) => { if (!cache.has(chart)) cache.set(chart, statesOf(chart)); return cache.get(chart); };

export function stateLabel(chart, id, lang = 'en') {
  const s = tableOf(chart).get(id);
  if (!s) throw new RangeError(`no state "${id}" in the chart`);
  return say(s.label, lang);
}

export function eventLabel(chart, ev, lang = 'en') {
  const e = chart.events?.[ev];
  if (!e) throw new RangeError(`no event "${ev}" in the chart`);
  return say(e.label, lang);
}

const clause = (text) => text.split(':')[0].trim();
export const eventButton = (chart, ev, lang = 'en') => { const c = clause(eventLabel(chart, ev, lang)); return c.charAt(0).toLocaleUpperCase(lang) + c.slice(1); };

// ---- guards as words -------------------------------------------------------------------------------------

/**
 * Whether a state is active whenever the machine is: the root, or a region (a child) of a parallel state that
 * is itself always active. Only in such a region is "not this state" the same as "the other state": a region
 * inside an exclusive compound may be inactive altogether.
 */
function alwaysActive(id, T) {
  const s = T.get(id);
  if (!s || s.parent === null) return Boolean(s);
  return T.get(s.parent).node.type === 'parallel' && alwaysActive(s.parent, T);
}

/** The other state of a two-state region that is always active; null otherwise. */
function otherOf(id, T) {
  const parent = T.get(T.get(id).parent);
  if (!parent || parent.kids.length !== 2 || parent.node.type === 'parallel' || !alwaysActive(T.get(id).parent, T)) return null;
  return parent.kids.find((k) => k !== id);
}

/** The guard as alternatives of conjunctions of { state, neg } (negation pushed inwards). */
function dnf(ast, neg, T) {
  if (ast.t === 'var' && ast.name.startsWith('in_')) {
    const id = ast.name.slice(3);
    const s = T.get(id);
    if (!s) throw new RangeError(`the guard names no state "${id}"`);
    if (!neg) return [[{ state: id, neg: false }]];
    const other = otherOf(id, T);
    return other ? [[{ state: other, neg: false }]] : [[{ state: id, neg: true }]];
  }
  if (ast.t === 'un' && ast.op === '!') return dnf(ast.a, !neg, T);
  if (ast.t === 'bin' && (ast.op === '&&' || ast.op === '||')) {
    const a = dnf(ast.a, neg, T); const b = dnf(ast.b, neg, T);
    const and = (ast.op === '&&') !== neg;
    return and ? a.flatMap((x) => b.map((y) => [...x, ...y])) : [...a, ...b];
  }
  throw new RangeError('this guard reads more than which states are active; it has no words yet');
}

function simplify(alts, T) {
  const keyOf = (l) => `${l.neg ? '!' : ''}${l.state}`;
  const sound = [];
  for (const conj of alts) {
    const lits = [...new Map(conj.map((l) => [keyOf(l), l])).values()];
    const pos = lits.filter((l) => !l.neg);
    const clash = pos.some((a) => pos.some((b) => a.state !== b.state && T.get(a.state).parent === T.get(b.state).parent))
      || lits.some((l) => l.neg && pos.some((p) => p.state === l.state));
    if (!clash) sound.push(lits.sort((a, b) => T.get(a.state).order - T.get(b.state).order));
  }
  const keys = sound.map((c) => new Set(c.map(keyOf)));
  return sound.filter((c, i) => !keys.some((k, j) => j !== i && k.size < keys[i].size && [...k].every((x) => keys[i].has(x))));
}

function coversRegion(alts, T) {
  if (!alts.length || !alts.every((c) => c.length === 1 && !c[0].neg)) return false;
  const parent = T.get(alts[0][0].state).parent;
  const named = new Set(alts.map((c) => c[0].state));
  return alts.every((c) => T.get(c[0].state).parent === parent) && T.get(parent).kids.every((k) => named.has(k));
}

export function guardWords(chart, src, lang = 'en') {
  const T = tableOf(chart); const J = join(lang);
  const alts = simplify(dnf(parse(String(src)), false, T), T);
  if (!alts.length) return J.never;
  if (alts.some((c) => !c.length) || coversRegion(alts, T)) return J.always;
  const lit = (l) => `${l.neg ? (ru(lang) ? 'не ' : 'not ') : ''}${stateLabel(chart, l.state, lang)}`;
  return alts.map((c) => c.map(lit).join(` ${J.and} `)).join(`, ${J.or} `);
}

/** A state's one-word name for an arrow's guard; its full label where none is given. */
function shortName(chart, id, lang) {
  const en = tableOf(chart).get(id).label; const table = SHORT[ru(lang) ? 'ru' : 'en'];
  return Object.hasOwn(table, en) ? table[en] : stateLabel(chart, id, lang);
}

/**
 * The guard on its arrow, at most about six words with "when": short state names, and a condition every
 * alternative shares said once in front ("when low, and dark or sealed"). The full guard is guardWords.
 */
export function guardShort(chart, src, lang = 'en') {
  const T = tableOf(chart); const J = join(lang);
  let alts = simplify(dnf(parse(String(src)), false, T), T);
  if (!alts.length) return J.never;
  if (alts.some((c) => !c.length) || coversRegion(alts, T)) return J.always;
  const keyOf = (l) => `${l.neg ? '!' : ''}${l.state}`;
  // A || (not A and B) says A || B: in a two-state region "not A" is the other state, so drop it beside A.
  const other = (id) => otherOf(id, T);
  const singles = new Set(alts.filter((c) => c.length === 1 && !c[0].neg).map((c) => c[0].state));
  alts = alts.map((c) => (c.length > 1 ? c.filter((l) => l.neg || !singles.has(other(l.state))) : c)).sort((a, b) => a.length - b.length);
  const word = (l) => `${l.neg ? (ru(lang) ? 'не ' : 'not ') : ''}${shortName(chart, l.state, lang)}`;
  const common = alts.length > 1 ? alts[0].filter((l) => alts.every((c) => c.some((m) => keyOf(m) === keyOf(l)))) : [];
  const shared = new Set(common.map(keyOf));
  const rest = alts.map((c) => c.filter((l) => !shared.has(keyOf(l))));
  const conj = (c) => c.map(word).join(` ${J.and} `);
  const or = rest.some((c) => c.length > 1) ? `, ${J.or} ` : ` ${J.or} `;
  const tail = rest.map(conj).join(or);
  // After a shared condition, alternatives that are themselves conjunctions are grouped with "either", so
  // "when low, and either dark, or lit and leaky" cannot be read as (low and dark) or (lit and leaky) alone.
  const grouped = common.length && rest.length > 1 && rest.some((c) => c.length > 1) ? `${J.either} ${tail}` : tail;
  return common.length ? `${J.when} ${conj(common)}, ${J.and} ${grouped}` : `${J.when} ${tail}`;
}

/** A level's computed range as a caption: "10 to 11.4", "38.1"; Russian with a decimal comma. */
export function rangeWords(range, lang = 'en') {
  if (!Array.isArray(range) || range.length !== 2) return null;
  const n = (v) => { const s = String(Math.round(v * 10) / 10); return ru(lang) ? s.replace('.', ',') : s; };
  const [lo, hi] = range.map(n);
  if (lo === hi) return ru(lang) ? `около ${lo}` : `about ${lo}`;
  return ru(lang) ? `от ${lo} до ${hi}` : `${lo} to ${hi}`;
}

// ---- the arrow's label -----------------------------------------------------------------------------------

export function wrap(text, n) {
  const lines = [];
  for (const word of String(text).split(/\s+/).filter(Boolean)) {
    const last = lines.length ? lines[lines.length - 1] : null;
    if (last !== null && last.length + 1 + word.length <= n) lines[lines.length - 1] = `${last} ${word}`;
    else lines.push(word);
  }
  return lines;
}

/** @param {{ ev: string, guardSrc: string|null }} t a transition of js/core/chart modelOf */
export function transitionLines(chart, t, lang = 'en', n = 26) {
  const J = join(lang);
  const g = t.guardSrc ? guardShort(chart, t.guardSrc, lang) : null;
  const when = g && g !== J.always ? g : null;
  if (!t.ev) return wrap(when ? `${J.once}, ${when}` : J.once, n);
  return [...wrap(clause(eventLabel(chart, t.ev, lang)), n), ...(when ? wrap(when, n) : [])];
}
