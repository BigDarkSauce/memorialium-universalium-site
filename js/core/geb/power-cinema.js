/**
 * Sufficient power and the filter that finds order (GEB chapter XIII, opening sections; episode 11's deep dive ep11d4,
 * plan s4.dv16). Pure.
 *
 *   pqTheorems(maxHyphens)       every pq-system theorem with at most maxHyphens hyphens, derived by its axiom schema and rule
 *   pqString(x, y, z), pqTruth   the string x p y q z and whether x + y = z
 *   SYSTEMS                      four theories against the ax (multiplication, represents recursive functions, complete), as sources state
 *   orchardRows(n, angle)        how many separate lanes an n by n grid of trees shows from a direction (tolerance 1e-6)
 *   leibniz(n)                   partial sum 1 - 1/3 + ... of n terms · termsForDigits(d, max) · correctDecimals(x, y)
 *   hofstadterQ(n)               the first n terms of the Q-sequence
 */

export const pqString = (x, y, z) => `${'-'.repeat(x)}p${'-'.repeat(y)}q${'-'.repeat(z)}`;
export const pqTruth = (x, y, z) => x + y === z;

/** Axioms x p - q x- for every x >= 1; rule: from x p y q z derive x p y- q z-. */
export function pqTheorems(maxHyphens) {
  const out = new Set(); const queue = [];
  for (let x = 1; x + 1 + x + 1 <= maxHyphens; x += 1) { const t = [x, 1, x + 1]; queue.push(t); }
  while (queue.length) {
    const [x, y, z] = queue.shift(); const s = pqString(x, y, z); if (out.has(s)) continue; out.add(s);
    if (x + y + 1 + z + 1 <= maxHyphens) queue.push([x, y + 1, z + 1]);
  }
  return out;
}

/** As the sources state them (Wikipedia: Robinson arithmetic, Presburger arithmetic; the book for TNT). */
export const SYSTEMS = Object.freeze([
  Object.freeze({ id: 'TNT', times: true, represents: true, complete: false, note: 'proves every primitive recursive truth' }),
  Object.freeze({ id: 'Q', times: true, represents: true, complete: false, note: 'seven axioms, no induction' }),
  Object.freeze({ id: 'R', times: true, represents: true, complete: false, note: 'Tarski, Mostowski and Robinson' }),
  Object.freeze({ id: 'Presburger', times: false, represents: false, complete: true, note: 'addition only' }),
]);

/** Lanes seen looking along direction angle (radians) across an n by n grid of unit spacing: distinct perpendicular offsets. */
export function orchardRows(n, angle) {
  const cs = Math.cos(angle); const sn = Math.sin(angle); const offs = [];
  for (let i = 0; i < n; i += 1) for (let j = 0; j < n; j += 1) offs.push(-i * sn + j * cs);
  offs.sort((a, b) => a - b); let k = 1; for (let i = 1; i < offs.length; i += 1) if (offs[i] - offs[i - 1] > 1e-6) k += 1;
  return k;
}

export function leibniz(n) { let s = 0; for (let k = 0; k < n; k += 1) s += (k % 2 ? -1 : 1) / (2 * k + 1); return s; }
/** Leading decimals two numbers share (after the point), up to 12. */
export function correctDecimals(x, y) { const a = x.toFixed(12).split('.')[1]; const b = y.toFixed(12).split('.')[1]; let k = 0; while (k < 12 && a[k] === b[k]) k += 1; return k; }
/** The first n whose partial sum rounds to pi / 4 at d decimals (searching up to max terms), or null. */
export function termsForDigits(d, max = 100000) {
  const want = (Math.PI / 4).toFixed(d); let s = 0;
  for (let k = 0; k < max; k += 1) { s += (k % 2 ? -1 : 1) / (2 * k + 1); if (s.toFixed(d) === want) return k + 1; }
  return null;
}

export function hofstadterQ(n) { const q = [0, 1, 1]; for (let i = 3; i <= n; i += 1) q.push(q[i - q[i - 1]] + q[i - q[i - 2]]); return q.slice(1, n + 1); }
