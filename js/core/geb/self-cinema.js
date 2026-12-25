/**
 * The self-symbol, borrowed code and Lucas, computed for the deep dive "The self-symbol, borrowed code and Lucas"
 * (js/cinema/episodes/ep16-d5.js; docs/rebuild/geb-study/coverage/s4.json, s4.dv13). Pure.
 *
 *   unwatched(n, { closed }) -> how many of n watchers no one watches (an open chain always leaves its last; a self-model
 *     that closes the chain leaves none)
 *   recall(symbol, caller) -> what a shared symbol yields under a caller's own memories (one routine, many interpreters)
 *   interleave(calls) -> the answers of calls run step by step in an interleaved order, each with its own frame
 *   tile(edges) -> the outline of a square tile whose four edges carry bumps · tiles(edges) -> whether copies of it fill
 *     the plane by translation, tested by sampling (no gap, no overlap) · CANDIDATES (40 mutated tiles)
 *   machine(n) -> a machine of n parts · withOwnOutput(m) -> the machine with a new part that answers m's Gödel question
 */
export function unwatched(n, { closed = false } = {}) {
  // watcher i watches watcher i-1 (watcher 0 watches the flame); who watches watcher i? watcher i+1, if there is one
  let left = 0;
  for (let i = 0; i < n; i += 1) { const by = i + 1 < n ? i + 1 : closed ? 0 : null; if (by === null) left += 1; }
  return left;
}

/** Memories of two subsystems: the same symbol "mountain" calls on whichever store its caller lends it. */
export const MEMORIES = Object.freeze({
  me: Object.freeze({ mountain: Object.freeze(['the Alps I walked', 'snow at the pass']), river: Object.freeze(['the Rhône in spate']) }),
  friend: Object.freeze({ mountain: Object.freeze(['his Tien Shan', 'seen through my Alps']), river: Object.freeze(['the Naryn, from his letters']) }),
});
export const recall = (symbol, caller) => [...(MEMORIES[caller]?.[symbol] ?? [])];

/** Calls are { caller, symbol }; each takes as many steps as it yields items. Run them interleaved, one step each in turn. */
export function interleave(calls) {
  const frames = calls.map((c) => ({ c, out: [], todo: recall(c.symbol, c.caller) }));
  let busy = true;
  while (busy) { busy = false; for (const f of frames) if (f.todo.length) { f.out.push(f.todo.shift()); busy = true; } }
  return frames.map((f) => f.out);
}

/** A unit tile whose edges carry a single bump each: { bottom, top, left, right } heights in -0.3..0.3. */
export function tile({ bottom, top, left, right }, at = [0, 0]) {
  const [x, y] = at;
  return [[x, y], [x + 0.5, y + bottom], [x + 1, y], [x + 1 + right, y + 0.5], [x + 1, y + 1], [x + 0.5, y + 1 + top], [x, y + 1], [x + left, y + 0.5]];
}
function inside(poly, [px, py]) {
  let c = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i, i += 1) {
    const [xi, yi] = poly[i]; const [xj, yj] = poly[j];
    if ((yi > py) !== (yj > py) && px < ((xj - xi) * (py - yi)) / (yj - yi) + xi) c = !c;
  }
  return c;
}
/** Copies of the tile at every integer offset of a 3×3 block cover each sampled point of the middle cell exactly once. */
export function tiles(edges, samples = 24) {
  const polys = []; for (let i = -1; i <= 1; i += 1) for (let j = -1; j <= 1; j += 1) polys.push(tile(edges, [i, j]));
  for (let a = 0; a < samples; a += 1) for (let b = 0; b < samples; b += 1) {
    const p = [(a + 0.5) / samples + 0.013, (b + 0.5) / samples + 0.007];
    if (polys.filter((q) => inside(q, p)).length !== 1) return false;
  }
  return true;
}
const H = [-0.2, -0.1, 0, 0.1, 0.2];
/** Forty mutations of a plain tile: each draws its four bumps from a fixed sequence; some keep opposite edges matched. */
export const CANDIDATES = Object.freeze(Array.from({ length: 40 }, (_, k) => {
  const b = H[(k * 3 + 1) % 5]; const l = H[(k * 7 + 2) % 5];
  const matched = k % 3 !== 2;
  return Object.freeze({ bottom: b, top: matched ? b : H[(k * 3 + 3) % 5], left: l, right: matched || k % 2 ? l : H[(k * 7 + 4) % 5] });
}));
/** The translation rule the artist's judgement enforces: each edge must match its opposite. */
export const matched = (e) => e.top === e.bottom && e.right === e.left;

export const machine = (n) => Object.freeze(Array.from({ length: n }, (_, i) => `part ${i + 1}`));
export const godelOf = (m) => `G[${m.join('|')}]`;
export const withOwnOutput = (m) => Object.freeze([...m, `answers ${godelOf(m)}`]);
