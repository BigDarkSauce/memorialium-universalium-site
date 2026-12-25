/**
 * The MIU formal system, computed. Strings over M, I, U; the axiom MI; four rules:
 *   1  xI  -> xIU      2  Mx -> Mxx      3  III -> U (anywhere)      4  UU -> nothing (anywhere)
 * Pure: no DOM, no clock, no randomness. Used by the GEB lessons to run derivations and to check stated ones.
 */

export const AXIOM = 'MI';
export const RULES = [1, 2, 3, 4];

/** Every way a rule applies to s: [{ rule, at, result }], in order of position. */
export function apply(s, rule) {
  const out = [];
  if (rule === 1) { if (s.endsWith('I')) out.push({ rule, at: s.length - 1, result: `${s}U` }); }
  else if (rule === 2) { if (s.startsWith('M')) out.push({ rule, at: 1, result: `M${s.slice(1)}${s.slice(1)}` }); }
  else if (rule === 3) { for (let i = s.indexOf('III'); i !== -1; i = s.indexOf('III', i + 1)) out.push({ rule, at: i, result: `${s.slice(0, i)}U${s.slice(i + 3)}` }); }
  else if (rule === 4) { for (let i = s.indexOf('UU'); i !== -1; i = s.indexOf('UU', i + 1)) out.push({ rule, at: i, result: s.slice(0, i) + s.slice(i + 2) }); }
  else throw new RangeError(`no MIU rule ${rule}`);
  return out;
}

/** All one-step results of s, rules 1 to 4 in order, each result once (its first way). */
export function successors(s) {
  const seen = new Set(); const out = [];
  for (const r of RULES) for (const step of apply(s, r)) if (!seen.has(step.result)) { seen.add(step.result); out.push(step); }
  return out;
}

/** Breadth-first layers from a start: layer k holds the strings first reached in k steps. */
export function layers(start, count, { maxLength = Infinity } = {}) {
  const seen = new Set([start]); const out = [[start]];
  while (out.length < count) {
    const next = [];
    for (const s of out.at(-1)) for (const { result } of successors(s)) {
      if (result.length > maxLength || seen.has(result)) continue;
      seen.add(result); next.push(result);
    }
    out.push(next);
    if (!next.length) break;
  }
  return out;
}

/** Checks a stated chain [s0, rule, s1, rule, s2, ...]: each step must be one the rule allows. */
export function checkChain(chain) {
  let steps = 0;
  for (let i = 0; i + 2 < chain.length; i += 2) {
    const [from, rule, to] = chain.slice(i, i + 3);
    steps += 1;
    if (!apply(from, rule).some((s) => s.result === to)) return { ok: false, step: steps, from, rule, to };
  }
  return { ok: true, steps };
}

export const countI = (s) => [...s].filter((c) => c === 'I').length;

/** The decidable criterion: one leading M, then only I and U, and a count of I not divisible by three. */
export const derivable = (s) => /^M[IU]*$/.test(s) && countI(s) % 3 !== 0;

/** A shortest derivation as the list of strings, or null when none exists within maxLength. */
export function search(from, to, { maxLength = 12 } = {}) {
  const back = new Map([[from, null]]); let frontier = [from];
  while (frontier.length && !back.has(to)) {
    const next = [];
    for (const s of frontier) for (const { result } of successors(s)) {
      if (result.length > maxLength || back.has(result)) continue;
      back.set(result, s); next.push(result);
    }
    frontier = next;
  }
  if (!back.has(to)) return null;
  const path = [];
  for (let s = to; s !== null; s = back.get(s)) path.unshift(s);
  return path;
}

// --- arithmetization: M I U as the digits 3 1 0 -------------------------------------------------------------------
const DIGIT = { M: '3', I: '1', U: '0' };
const LETTER = { 3: 'M', 1: 'I', 0: 'U' };

export const toNumber = (s) => BigInt([...s].map((c) => DIGIT[c]).join(''));
export function fromNumber(n) {
  return [...String(n)].map((d) => { if (!(d in LETTER)) throw new RangeError(`digit ${d} is not M, I or U`); return LETTER[d]; }).join('');
}

/** The same step as an arithmetic operation on the number (rule and position from a step of successors). */
export function arithStep(n, { rule, at }) {
  const len = String(n).length; const p = (k) => 10n ** BigInt(k);
  if (rule === 1) return n * 10n;
  if (rule === 2) { const m = len - 1; const k = n % p(m); return n * p(m) + k; }
  if (rule === 3) { const m = len - at - 3; const k = n / p(m + 3); return k * p(m + 1) + n % p(m); }
  if (rule === 4) { const m = len - at - 2; const k = n / p(m + 2); return k * p(m) + n % p(m); }
  throw new RangeError(`no MIU rule ${rule}`);
}
