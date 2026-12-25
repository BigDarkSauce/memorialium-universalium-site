/**
 * The pq-system's deeper questions, computed (pure; for the cinema's episode 2 deep dives on Chapter II,
 * js/cinema/episodes/ep02-d4.js onward). Built on js/core/geb/pq.js.
 *
 *   chains(maxX, steps) -> Map theorem -> how many (axiom, k) pairs reach it      wellFormed(s) (by scanning, no regex of pq.js)
 *   allStrings(maxLen) -> every string over -, p, q of length 1..maxLen
 *   unthread(s) -> the top-down search: [s, shorter, ...] and its verdict
 *   bucket(target, { shorten?, maxStage? }) -> { verdict: 'theorem' | 'nontheorem' | 'undecided', stage, layers }
 *     stage n adds axiom n, then applies every rule to everything in the bucket; it stops when the target appears, or when
 *     every string new at a stage is longer than the target (sound only while no rule shortens). With shorten, a second rule
 *     deletes one hyphen from the last group.
 *   READINGS: interpretations of p, q and hyphen groups; truthOf(reading, x, y, z)
 *   agreement(reading, strings) -> share of well-formed strings on which "true under the reading" equals "theorem"
 *   crystal(seed, steps, random) -> arms of a toy snow crystal grown by a fixed rule with a branching choice
 */
import { parse, string, axiom, step, isTheorem, isAxiom } from './pq.js';

const lcg = (seed) => { let a = (seed * 2654435761 + 12345) % 4294967296; return () => { a = (a * 1664525 + 1013904223) % 4294967296; return a / 4294967296; }; };

export function chains(maxX, steps) {
  const seen = new Map();
  for (let x = 1; x <= maxX; x += 1) { let s = axiom(x); for (let k = 0; k <= steps; k += 1) { seen.set(s, (seen.get(s) ?? 0) + 1); s = step(s); } }
  return seen;
}

/** Well-formed by one scan: hyphens, one p, hyphens, one q, hyphens, every run non-empty. */
export function wellFormed(s) {
  let state = 0; let run = 0;
  for (const c of s) {
    if (c === '-') { run += 1; continue; }
    if (run === 0) return false;
    if (c === 'p' && state === 0) { state = 1; run = 0; } else if (c === 'q' && state === 1) { state = 2; run = 0; } else return false;
  }
  return state === 2 && run > 0;
}

export function allStrings(maxLen) {
  const out = []; let layer = [''];
  for (let n = 1; n <= maxLen; n += 1) { layer = layer.flatMap((s) => ['-', 'p', 'q'].map((c) => s + c)); out.push(...layer); }
  return out;
}

/** Top-down: undo the rule until the string is an axiom (theorem) or cannot be undone (no theorem). */
export function unthread(s) {
  const path = [s]; let t = parse(s);
  if (!t) return { path, verdict: 'ill-formed' };
  while (!isAxiom(path.at(-1))) {
    if (t.y <= 1 || t.z <= 1) return { path, verdict: 'nontheorem' };
    t = { x: t.x, y: t.y - 1, z: t.z - 1 }; path.push(string(t.x, t.y, t.z));
  }
  return { path, verdict: 'theorem' };
}

const shortened = (s) => { const t = parse(s); return t && t.z > 1 ? [string(t.x, t.y, t.z - 1)] : []; };
export function bucket(target, { shorten = false, maxStage = 30 } = {}) {
  const have = new Set(); const layers = [];
  for (let n = 1; n <= maxStage; n += 1) {
    const fresh = new Set();
    const a = axiom(n); if (!have.has(a)) fresh.add(a);
    for (const s of [...have, ...fresh]) for (const r of [step(s), ...(shorten ? shortened(s) : [])]) if (!have.has(r)) fresh.add(r);
    for (const s of fresh) have.add(s);
    layers.push([...fresh]);
    if (have.has(target)) return { verdict: 'theorem', stage: n, layers };
    if ([...fresh].every((s) => s.length > target.length)) return { verdict: 'nontheorem', stage: n, layers };
  }
  return { verdict: 'undecided', stage: maxStage, layers };
}

// ---- readings -------------------------------------------------------------------------------------------------------
export const READINGS = Object.freeze({
  plus: Object.freeze({ says: 'x plus y equals z', truth: (x, y, z) => x + y === z }),
  taken: Object.freeze({ says: 'x equals y taken from z', truth: (x, y, z) => x === z - y }),
  powers: Object.freeze({ says: '2^x times 2^y equals 2^z', truth: (x, y, z) => 2 ** x * 2 ** y === 2 ** z }),
  coins: Object.freeze({ says: 'x coins with y coins balance z coins', truth: (x, y, z) => x + y === z }),
  atMost: Object.freeze({ says: 'x plus y is at most z', truth: (x, y, z) => x + y <= z }),
  horse: Object.freeze({ says: 'apple horse apple happy apple', truth: () => null }),
  half: Object.freeze({ says: 'x plus y equals z, for z up to 6; z is 7 beyond', truth: (x, y, z) => (z <= 6 ? x + y === z : z === 7) }),
  against: Object.freeze({ says: 'x plus y differs from z', truth: (x, y, z) => x + y !== z }),
});
/** Over well-formed strings with groups up to `max`: the share on which the reading's truth equals theoremhood (null where it says nothing). */
export function agreement(reading, max) {
  let n = 0; let agree = 0; let silent = 0;
  for (let x = 1; x <= max; x += 1) for (let y = 1; y <= max; y += 1) for (let z = 1; z <= max; z += 1) {
    n += 1; const t = reading.truth(x, y, z);
    if (t === null) silent += 1; else if (t === isTheorem(string(x, y, z))) agree += 1;
  }
  return { n, agree, silent, share: agree / n };
}

/** The six ways to give p and q two different words of plus, equals, taken from ("a taken from b" is b - a). */
export const WORDS3 = Object.freeze(['plus', 'equals', 'taken from']);
export const ASSIGNMENTS = Object.freeze(WORDS3.flatMap((p) => WORDS3.filter((q) => q !== p).map((q) => Object.freeze({ p, q }))));
const op = (w, a, b) => (w === 'plus' ? a + b : b - a);
/** Truth of "x P y Q z" under an assignment, or null when it states nothing (no "equals"). */
export function assignedTruth({ p, q }, x, y, z) {
  if (p === 'equals') return x === op(q, y, z);
  if (q === 'equals') return op(p, x, y) === z;
  return null;
}
export const readAs = ({ p, q }, x, y, z) => `${x} ${p} ${y} ${q} ${z}`;

// ---- a new lock: a rule added on purpose ------------------------------------------------------------------------------
/** Groups of a chain string -a p -b p -c ... q -z, or null. */
export function chainParse(s) {
  const m = /^((?:-+p)+-+)q(-+)$/.exec(s); if (!m) return null;
  return { parts: m[1].split('p').map((g) => g.length), z: m[2].length };
}
const chainString = (parts, z) => `${parts.map((n) => '-'.repeat(n)).join('p')}q${'-'.repeat(z)}`;
/** The pq-system with one added rule: from A q z (a theorem) and z p w q v (a theorem), make A p w q v. Theorems up to maxLen. */
export function extended(maxLen) {
  const out = new Set(); for (let z = 2; 2 * z + 2 <= maxLen; z += 1) for (let x = 1; x < z; x += 1) out.add(string(x, z - x, z));
  let grew = true;
  while (grew) {
    grew = false;
    for (const s of [...out]) {
      const c = chainParse(s);
      for (let w = 1; ; w += 1) {
        const t = chainString([...c.parts, w], c.z + w); if (t.length > maxLen) break;
        if (out.has(string(c.z, w, c.z + w)) && !out.has(t)) { out.add(t); grew = true; }
      }
    }
  }
  return [...out].sort((a, b) => a.length - b.length || (a < b ? -1 : 1));
}
export const chainTrue = (s) => { const c = chainParse(s); return Boolean(c) && c.parts.reduce((a, b) => a + b, 0) === c.z; };

// ---- a snow crystal ---------------------------------------------------------------------------------------------------
const HEX = [[1, 0], [0, 1], [-1, 1], [-1, 0], [0, -1], [1, -1]];
/** Cells of a crystal grown on a hexagonal grid: a cell freezes when exactly one neighbour is frozen; with a seed, each such cell freezes only by a coin. */
export function crystal(steps, seed = null) {
  const key = (q, r) => `${q},${r}`; const frozen = new Map([[key(0, 0), 0]]); const r = seed === null ? null : lcg(seed + 300);
  for (let s = 1; s <= steps; s += 1) {
    const cand = new Set();
    for (const k of frozen.keys()) { const [q, rr] = k.split(',').map(Number); for (const [dq, dr] of HEX) { const n = key(q + dq, rr + dr); if (!frozen.has(n)) cand.add(n); } }
    const add = [...cand].sort().filter((c) => { const [q, rr] = c.split(',').map(Number); return HEX.filter(([dq, dr]) => frozen.has(key(q + dq, rr + dr))).length === 1; });
    for (const c of add) if (!r || r() < 0.6) frozen.set(c, s);
  }
  return frozen;
}
const rot60 = (k) => { const [q, r] = k.split(',').map(Number); return `${-r},${q + r}`; };
export const sixfold = (cells) => [...cells.keys()].every((k) => cells.has(rot60(k)));
/** A register adds as gears do: digit by digit, with a carry. */
export function register(a, b) {
  const da = [...String(a)].reverse().map(Number); const db = [...String(b)].reverse().map(Number); const out = []; let carry = 0;
  for (let i = 0; i < Math.max(da.length, db.length); i += 1) { const s = (da[i] ?? 0) + (db[i] ?? 0) + carry; out.push(s % 10); carry = s >= 10 ? 1 : 0; }
  if (carry) out.push(1);
  return Number(out.reverse().join(''));
}
