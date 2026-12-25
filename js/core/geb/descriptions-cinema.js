/**
 * Descriptions that float free, computed (pure): the core of episode 10's deep dive "Descriptions that float free"
 * (ep10-d7.js).
 *
 *   FIFTY: two TNT terms for fifty; compact(step) shows a rewrite step with numerals as numbers
 *   termPairs(n) -> n pairs of closed terms, with whether each pair names one number (decided by rewriting)
 *   A calculus of descriptions: invent, merge, split and retract on a small store; sequences(len) enumerates them all
 *   LIST: six lines from a publication down to one copy on one day; classOf(i, j) (line i serves as class of line j)
 *   resolve(overrides) -> an instance's slots from its class's defaults · autonomy(stage) over 30 scripted episodes
 */
import { rewrite, numberOf, numeral } from './tnt.js';

// ---- two creeks to one spring ----------------------------------------------------------------------------------
export const FIFTY = Object.freeze(['((SSSSSSS0·SSSSSSS0)+(S0·S0))', '((SSSSS0·SSSSS0)+(SSSSS0·SSSSS0))']);
export const compact = (s) => s.replace(/S*0/g, (m) => String(m.length - 1));
const rng = (seed) => { let s = (seed * 2654435761) >>> 0 || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; };
/** A random closed term over small numerals with + and ·, at most `depth` deep. */
function term(r, depth) {
  if (depth === 0 || r() < 0.3) return numeral(Math.floor(r() * 6));
  return `(${term(r, depth - 1)}${r() < 0.5 ? '+' : '·'}${term(r, depth - 1)})`;
}
export const valueByRewrite = (t) => numberOf(rewrite(t).at(-1));
/** n pairs: the first half built to be equal (a term and a different term for the same number), the rest at random. */
export function termPairs(n = 40, seed = 7) {
  const r = rng(seed); const out = [];
  while (out.length < n) {
    const a = term(r, 2); const va = valueByRewrite(a);
    let b;
    if (out.length % 2 === 0) { const k = Math.floor(r() * (va + 1)); b = `(${numeral(k)}+${numeral(va - k)})`; } else b = term(r, 2);
    if (a !== b) out.push({ a, b, same: va === valueByRewrite(b) });
  }
  return out;
}

// ---- a calculus of descriptions -----------------------------------------------------------------------------------
/** A store of descriptions: { id, attrs: [..], ref: thing | null, tag: 'fact' | 'fiction' }. */
export const START = Object.freeze([
  Object.freeze({ id: 'd1', attrs: Object.freeze(['got my book', 'lives in Poland']), ref: 'P', tag: 'fact' }),
  Object.freeze({ id: 'd2', attrs: Object.freeze(['talked to us tonight', 'in the cafe']), ref: 'P', tag: 'fact' }),
]);
const sortA = (a) => [...a].sort();
export const OPS = Object.freeze({
  invent: (S, k) => [...S, { id: `n${k}`, attrs: ['someone imagined'], ref: null, tag: 'fiction' }],
  merge: (S) => (S.length < 2 ? null : [{ id: `${S[0].id}+${S[1].id}`, attrs: sortA([...S[0].attrs, ...S[1].attrs]), ref: S[0].ref ?? S[1].ref, tag: S[0].tag === 'fact' && S[1].tag === 'fact' ? 'fact' : 'fiction' }, ...S.slice(2)]),
  split: (S) => { const d = S.find((x) => x.attrs.length >= 2); if (!d) return null; const h = Math.ceil(d.attrs.length / 2); return [...S.filter((x) => x !== d), { ...d, id: `${d.id}a`, attrs: d.attrs.slice(0, h) }, { ...d, id: `${d.id}b`, attrs: d.attrs.slice(h), ref: null }]; },
  retract: (S) => (S.length ? [{ ...S[0], tag: 'fiction' }, ...S.slice(1)] : null),
});
/** Every sequence of up to `len` operations from START, with the store each one ends in. */
export function sequences(len = 3) {
  const out = [{ ops: [], store: START.map((d) => ({ ...d, attrs: [...d.attrs] })) }];
  let front = out.slice();
  for (let k = 1; k <= len; k += 1) {
    const next = [];
    for (const s of front) for (const [name, op] of Object.entries(OPS)) { const st = op(s.store, k); if (st) next.push({ ops: [...s.ops, name], store: st }); }
    out.push(...next); front = next;
  }
  return out;
}
/** What each op may change: merge and split keep every attribute; invent only adds; retract changes only a tag. */
export function lawful(before, op, after) {
  const all = (S) => sortA(S.flatMap((d) => d.attrs)).join('|');
  if (op === 'merge' || op === 'split') return all(before) === all(after);
  if (op === 'invent') return after.length === before.length + 1 && after.at(-1).ref === null;
  if (op === 'retract') return after.length === before.length && after.every((d, i) => sortA(d.attrs).join() === sortA(before[i].attrs).join() && d.ref === before[i].ref) && after[0].tag === 'fiction';
  return false;
}

// ---- classes and instances ------------------------------------------------------------------------------------------
export const LIST = Object.freeze(['a publication', 'a newspaper', 'one city\'s daily', 'its edition of one day', 'my copy of that edition', 'my copy, the day I bought it']);
/** Line i can serve as class of line j when i is more general (i < j): j inherits everything i says. */
export const classOf = (i, j) => i < j;

export const SLOTS = Object.freeze(['plays football', 'wears a helmet', 'is strong', 'a stranger to me', 'hometown unknown', 'face unknown']);
export const OWN = Object.freeze(['plays football', 'wears a helmet', 'is strong', 'made the big stop', 'from a small town', 'a face I know']);
/** The instance's slots: its own value where it has one (bit k of mask), else the class default. */
export const resolve = (mask) => SLOTS.map((d, k) => ((mask >> k) & 1 ? OWN[k] : d));
/** The instance's own, distinctive slots (where its value differs from the class default). */
export const distinct = (mask) => SLOTS.map((d, k) => k).filter((k) => (mask >> k) & 1 && OWN[k] !== SLOTS[k]);
/** The masks of three stages: nothing of its own, one thing, three things. */
export const STAGE_MASKS = Object.freeze([0b000000, 0b001000, 0b111000]);
/**
 * Thirty scripted episodes (a fixed sequence of cues, each naming 3 of the 6 slots): the instance can wake without its
 * class exactly when a cue names one of its distinctive slots. Returns how many of the 30 it wakes alone in.
 */
export const CUES = Object.freeze((() => { const r = rng(11); return Array.from({ length: 30 }, () => { const k = [0, 1, 2, 3, 4, 5]; for (let i = 5; i > 0; i -= 1) { const j = Math.floor(r() * (i + 1)); [k[i], k[j]] = [k[j], k[i]]; } return Object.freeze(k.slice(0, 3)); }); })());
export function autonomy(mask) { const own = distinct(mask); return CUES.filter((c) => c.some((k) => own.includes(k))).length; }
export const STAGES = Object.freeze(['a satellite', 'earth and moon', 'its own planet']);
