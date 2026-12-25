/**
 * Babbage's Engine and Lovelace's question in small, computed (pure; for episode 15's deep dive 11, ep15-d11.js).
 *
 *   CARDS · engine(cards, steps) -> { outputs, trace, store }   a store and a mill driven by a chain of cards; one card
 *     rewrites the operand of another (the loop counter), so the chain the mill reads next is changed by the mill itself
 *   squaresByDifferences(n) -> the first n squares by the method of differences (the Engine's way: additions only)
 *   ladder(steps) -> a string rewritten by a rule, the rule changed by a metarule, the metarule by a metametarule
 */

/** The card chain: v (value), d (first difference); the mill only adds; card 3 counts down by rewriting its own operand. */
export const CARDS = Object.freeze([
  Object.freeze({ op: 'print', a: 'v' }),
  Object.freeze({ op: 'add', to: 'v', from: 'd' }),
  Object.freeze({ op: 'add', to: 'd', k: 2 }),
  Object.freeze({ op: 'count', k: 19 }), // rewrites its own k (k - 1) and sends the reader back to card 0 while k > 0
  Object.freeze({ op: 'print', a: 'v' }),
  Object.freeze({ op: 'stop' }),
]);

export function engine(cards = CARDS, steps = 400, store0 = { v: 1, d: 3 }) {
  const chain = cards.map((c) => ({ ...c })); const store = { ...store0 }; const outputs = []; const trace = [];
  let at = 0;
  for (let s = 0; s < steps; s += 1) {
    const c = chain[at]; trace.push(`${at}:${c.op}${c.k !== undefined ? c.k : ''}`);
    if (c.op === 'stop') break;
    if (c.op === 'print') { outputs.push(store[c.a]); at += 1; continue; }
    if (c.op === 'add') { store[c.to] += c.from ? store[c.from] : c.k; at += 1; continue; }
    if (c.op === 'count') { if (c.k > 0) { c.k -= 1; at = 0; } else at += 1; continue; }
    throw new RangeError(`unknown card ${c.op}`);
  }
  return { outputs, trace, store, chain };
}
export const squaresByDifferences = (n) => engine(CARDS.map((c) => (c.op === 'count' ? { ...c, k: n - 2 } : c))).outputs;

/**
 * Three levels of rules: the bottom rule rewrites each letter of a word by a cycle shift of k places; every 3 steps the
 * metarule adds m to k; every 9 steps the metametarule adds 1 to m. The interpreter (the shifting) never changes.
 */
export function ladder(steps, word = 'loom') {
  const A = 'abcdefghijklmnopqrstuvwxyz'; let k = 1; let m = 1; let w = word; const out = [];
  for (let s = 1; s <= steps; s += 1) {
    w = [...w].map((c) => A[(A.indexOf(c) + k) % 26]).join('');
    out.push({ step: s, word: w, k, m });
    if (s % 3 === 0) k = (k + m) % 26;
    if (s % 9 === 0) m += 1;
  }
  return out;
}
