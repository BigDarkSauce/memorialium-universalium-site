/**
 * The pq-system, computed. Strings over three symbols: the hyphen, p and q. A well-formed string is x p y q z with x, y,
 * z runs of one or more hyphens. Axioms come from one schema; there is one rule of production:
 *   axiom   x p - q x -          (x: one or more hyphens)
 *   rule    x p y q z  ->  x p y - q z -
 * Pure: no DOM, no clock, no randomness. Used by episode 2 of the GEB cinema (js/cinema/episodes/ep02-*.js).
 *
 *   parse(s) -> { x, y, z } (hyphen counts) or null · hyphens(n) · string(x, y, z) · axiom(x) · isAxiom(s) · step(s)
 *   isTheorem(s) -> boolean (decided by counting: x + y = z, the decision procedure the film arrives at)
 *   derivation(s) -> [axiom, ..., s] for a theorem, null otherwise
 *   interpret(s, { p, q }) -> the string read with p and q given words ('plus', 'equals' by default)
 *   theorems(maxZ) -> every theorem with z <= maxZ, by z then x
 */

const WF = /^(-+)p(-+)q(-+)$/;

export function parse(s) {
  const m = WF.exec(String(s));
  return m ? { x: m[1].length, y: m[2].length, z: m[3].length } : null;
}

export const hyphens = (n) => {
  if (!(Number.isInteger(n) && n >= 1)) throw new RangeError(`a run of hyphens has one or more: ${n}`);
  return '-'.repeat(n);
};

export const string = (x, y, z) => `${hyphens(x)}p${hyphens(y)}q${hyphens(z)}`;
export const axiom = (x) => string(x, 1, x + 1);

export function isAxiom(s) { const t = parse(s); return Boolean(t) && t.y === 1 && t.z === t.x + 1; }

export function step(s) {
  const t = parse(s);
  if (!t) throw new RangeError(`not a well-formed pq string: ${s}`);
  return string(t.x, t.y + 1, t.z + 1);
}

export function isTheorem(s) { const t = parse(s); return Boolean(t) && t.x + t.y === t.z; }

export function derivation(s) {
  if (!isTheorem(s)) return null;
  const { x, y } = parse(s);
  const out = [axiom(x)];
  for (let k = 1; k < y; k += 1) out.push(step(out.at(-1)));
  return out;
}

export function interpret(s, { p = 'plus', q = 'equals' } = {}) {
  const t = parse(s);
  if (!t) throw new RangeError(`not a well-formed pq string: ${s}`);
  return `${t.x} ${p} ${t.y} ${q} ${t.z}`;
}

export function theorems(maxZ) {
  const out = [];
  for (let z = 2; z <= maxZ; z += 1) for (let x = 1; x < z; x += 1) out.push(string(x, z - x, z));
  return out;
}
