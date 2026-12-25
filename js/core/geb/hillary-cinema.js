/**
 * Aunt Hillary, computed (pure): the core of episode 10's deep dive "Aunt Hillary and the picture of MU" (ep10-d4.js).
 *
 *   PICTURE: the nested MU picture (strokes-cinema.js): MU of HOLISM and REDUCTIONISM, their letters of each other, and
 *     those letters of tiny MU.
 *   trail({ seed, ants, L, ticks }) -> { delivered, lit }   a ring trail where an ant steps on only if the cell ahead is
 *     free (a jam slows everyone); scent on each cell is laid by passing ants and fades; the trail is lit when every cell's
 *     scent is at least THETA in the last stretch. Thinning a jammed colony can speed it; too few ants and the trail dies.
 *   surgery({ fractions, runs }) -> [{ q, ants, delivered (mean per 100 ticks), lit (runs lit) }]
 *   LOOP: the graph ants -> teams -> signal -> a symbol saying "help yourself" -> the reader -> eaten ants; cycleOf(node)
 *   share({ seed, ants, contacts }) -> shares   food passed mouth to mouth: each contact evens out two ants' crops
 */
import { nest } from './strokes-cinema.js';

const rng = (seed) => { let s = (seed * 2654435761) >>> 0 || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; };

// ---- the picture --------------------------------------------------------------------------------------------------
export const WORDS = Object.freeze({ M: 'HOLISM', U: 'REDUCTIONISM' });
/**
 * Level 1: M is laid of HOLISM, U of REDUCTIONISM; level 2: HOLISM's letters are laid of REDUCTIONISM and REDUCTIONISM's
 * of HOLISM; level 3: every letter below is laid of MU. Each letter remembers its root (M or U).
 */
let cached = null;
export function picture() {
  if (cached) return cached;
  const top = nest('MU', (k, ch) => WORDS[ch], { depth: 1, h: 4, at: [0, 0.6] });
  const roots = top.levels[1].map((x) => top.levels[0][x.parent].ch);
  const full = nest('MU', (k, ch, li) => (k === 0 ? WORDS[ch] : k === 1 ? (roots[li] === 'M' ? 'REDUCTIONISM' : 'HOLISM') : 'MU'), { depth: 3, h: 4, at: [0, 0.6] });
  full.levels[0].forEach((x) => { x.root = x.ch; });
  for (let k = 1; k < full.levels.length; k += 1) full.levels[k].forEach((x) => { x.root = full.levels[k - 1][x.parent].root; });
  cached = full; return full;
}

// ---- the colony surgeon -------------------------------------------------------------------------------------------
export const TRAIL = Object.freeze({ L: 60, ANTS: 54, THETA: 3, RHO: 0.05, TICKS: 400 });
export function trail({ seed = 1, ants = TRAIL.ANTS, L = TRAIL.L, ticks = TRAIL.TICKS } = {}) {
  const r = rng(seed); const cell = new Int8Array(L).fill(0); const pos = [];
  // the colony starts packed: ants fill a block of the ring
  for (let a = 0; a < ants; a += 1) { pos.push(a); cell[a] = 1; }
  const scent = new Float64Array(L); let delivered = 0; let litTicks = 0;
  for (let t = 0; t < ticks; t += 1) {
    const order = pos.map((_, i) => i); for (let i = order.length - 1; i > 0; i -= 1) { const j = Math.floor(r() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
    for (const i of order) { const p = pos[i]; const q = (p + 1) % L; if (!cell[q]) { cell[p] = 0; cell[q] = 1; pos[i] = q; scent[q] += 1; if (q === 0) delivered += 1; } }
    for (let c = 0; c < L; c += 1) scent[c] *= 1 - TRAIL.RHO;
    if (t >= ticks / 2 && Math.min(...scent) >= TRAIL.THETA) litTicks += 1;
  }
  return { delivered: (100 * delivered) / ticks, lit: litTicks > ticks / 4, positions: pos.slice() };
}
/** Remove a fraction q of the ants, 20 colonies each (a different seed decides the order of steps). */
export function surgery({ fractions = [0, 0.2, 0.4, 0.6, 0.8, 0.9], runs = 20 } = {}) {
  return fractions.map((q) => {
    const ants = Math.round(TRAIL.ANTS * (1 - q)); let sum = 0; let lit = 0;
    for (let s = 1; s <= runs; s += 1) { const x = trail({ seed: s, ants }); sum += x.delivered; if (x.lit) lit += 1; }
    return Object.freeze({ q, ants, delivered: sum / runs, lit });
  });
}
let SURG = null;
export const SURGERY = () => (SURG ??= Object.freeze(surgery()));

// ---- the loop of the juicy ants -------------------------------------------------------------------------------------
export const LOOP = Object.freeze({
  nodes: Object.freeze(['ants', 'teams', 'signals', 'symbol: help yourself', 'the reader', 'ants eaten']),
  edges: Object.freeze([[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 0]].map((e) => Object.freeze(e))),
});
/** The cycle through a node, found by search (null if the node lies on none). */
export function cycleOf(start, G = LOOP) {
  const seen = new Set(); const stack = [[start, [start]]];
  while (stack.length) {
    const [u, path] = stack.pop();
    for (const [a, b] of G.edges) if (a === u) { if (b === start) return [...path, start]; if (!seen.has(b)) { seen.add(b); stack.push([b, [...path, b]]); } }
  }
  return null;
}

// ---- sharing food ---------------------------------------------------------------------------------------------------
/** Foragers bring sugar to a few ants; at each contact two random ants even out their crops. */
export function share({ seed = 1, ants = 40, contacts = 4000 } = {}) {
  const r = rng(seed); const crop = new Float64Array(ants); for (let k = 0; k < 4; k += 1) crop[k] = 10;
  for (let c = 0; c < contacts; c += 1) { const a = Math.floor(r() * ants); let b = Math.floor(r() * (ants - 1)); if (b >= a) b += 1; const m = (crop[a] + crop[b]) / 2; crop[a] = m; crop[b] = m; }
  return Array.from(crop);
}
/** The organ point of the scene: one low note, the same at every moment. */
export const ORGAN = Object.freeze({ midi: 36, name: 'C2' });
export const organAt = () => ORGAN.midi;
