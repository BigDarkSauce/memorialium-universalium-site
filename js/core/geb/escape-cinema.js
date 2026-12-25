/**
 * Stepping out of a system, and only seeming to: computed for the deep dive "Stepping out, and only seeming to"
 * (js/cinema/episodes/ep16-d6.js; docs/rebuild/geb-study/coverage/s5.json, s5.dv4). Pure.
 *
 *   selfModify(rounds, seed) -> rounds of a toy program that rewrites its own rule table: each round its fixed meta-rule
 *     M rewrites one step size; the fixed interpreter then walks a ring of 16 from 0 with those steps.
 *     [{ round, rules, rewrote, by, reach }]  (reach: the positions the rules can reach)
 *   reachOf(rules, ring) · META (the meta-rule's text, never rewritten)
 *   tally(history) -> { representsItself, changesItself, breaksRules }
 *   verdicts(args, k) -> the verdicts of k judges stacked above a scene whose arguments weigh args
 *   outermost(k) -> how many frames stand with no frame round them after k frames are nested (always 1)
 */
export const RING = 16;
export const META = 'M: rewrite rule (round mod 3) to the next step';
const STEPS = [2, 4, 6, 3, 8, 5, 12, 7, 10, 1];
export function reachOf(rules, ring = RING) {
  const seen = new Set([0]); const todo = [0];
  while (todo.length) { const x = todo.pop(); for (const s of rules) { const y = (x + s) % ring; if (!seen.has(y)) { seen.add(y); todo.push(y); } } }
  return [...seen].sort((a, b) => a - b);
}
export function selfModify(rounds = 20, seed = 0) {
  let rules = [4, 8, 12]; const out = [];
  for (let r = 1; r <= rounds; r += 1) {
    const at = r % 3; const step = STEPS[(r + seed) % STEPS.length];
    rules = rules.map((x, i) => (i === at ? step : x));
    out.push(Object.freeze({ round: r, rules: Object.freeze([...rules]), rewrote: at, by: META, reach: Object.freeze(reachOf(rules)) }));
  }
  return out;
}
/** The program represents itself (its table is data it reads), changes itself (the table changes), never breaks its rules. */
export function tally(history) {
  const representsItself = history.every((h) => Array.isArray(h.rules));
  const changesItself = history.some((h, i) => i > 0 && h.rules.join() !== history[i - 1].rules.join());
  const breaksRules = history.some((h) => h.by !== META || h.reach.some((x) => !reachOf(h.rules).includes(x)));
  return { representsItself, changesItself, breaksRules };
}
/** Sagredo's verdict: judge 1 weighs the scene's arguments; judge k weighs them again together with every verdict below
 * it. Each verdict is +1 (for Salviati), -1 or 0, and the margin the top judge sees. */
export function verdicts(args, k) {
  const sum = args.reduce((s, x) => s + x, 0); const out = [];
  for (let i = 1; i <= k; i += 1) { const m = sum + out.reduce((s, v) => s + v.v, 0); out.push({ v: Math.sign(m), margin: m }); }
  return out;
}
/** Frame i stands inside frame i + 1; the frames that nothing frames. */
export function outermost(k) { const inside = new Array(k).fill(false); for (let i = 0; i + 1 < k; i += 1) inside[i] = true; return inside.filter((x) => !x).length; }
