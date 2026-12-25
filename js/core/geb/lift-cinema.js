/**
 * Lifting the pattern (Chapter XI, "Liftability of intelligence", "Can one symbol be isolated?", "The symbols of insects",
 * "Class symbols and imaginary worlds"; plan s4.dv6). Pure toy models for episode 10's deep dive 13:
 *   build(seed, { scent }) -> { cols: [[x, y]...] x2, met }   termites piling pellets on two columns; past a height they
 *        lean toward the neighbour's scent (stigmergy) or, without scent, wander; met when the two tops touch.
 *   SPIDER, automorphisms(n, edges) -> count of relabellings that keep every link (1 = each node told apart by its links)
 *   sphex(nudges, { patience }) -> { loops, inside, log }   the wasp's routine against a nudging experimenter
 *   skid(v, wet) · chunk(v) · CHUNKS   a fine friction law and the chunked rule built from it
 */
import { rng } from './atlas-cinema.js';

export const COLS_X = Object.freeze([-1.1, 1.1]);
export function build(seed, { scent = true, pellets = 46, lean = 9 } = {}) {
  const r = rng(seed * 13 + (scent ? 1 : 2)); const cols = [[], []]; const drift = [r() < 0.5 ? -1 : 1, r() < 0.5 ? -1 : 1];
  for (let k = 0; k < pellets; k += 1) {
    const c = cols[0].length === cols[1].length ? (r() < 0.5 ? 0 : 1) : cols[0].length < cols[1].length ? 0 : 1; const col = cols[c]; const top = col.at(-1) ?? [COLS_X[c], -0.08];
    let dx = (r() - 0.5) * 0.05; let dy = 0.16;
    if (col.length >= lean) {
      const toward = Math.sign((cols[1 - c].at(-1)?.[0] ?? COLS_X[1 - c]) - top[0]);
      if (scent) { dx += 0.12 * toward; dy = 0.09; } else { dx += 0.05 * drift[c]; dy = 0.14; }
    }
    const gap = (cols[1 - c].at(-1)?.[0] ?? COLS_X[1 - c]) - top[0];
    if (Math.abs(gap) < 0.22 && col.length >= lean && cols[1 - c].length >= lean) break; // the tops have met: the arch is closed
    col.push([top[0] + dx, top[1] + dy]);
  }
  const met = cols[0].some((p) => cols[1].some((q) => Math.hypot(p[0] - q[0], p[1] - q[1]) < 0.24));
  return Object.freeze({ cols, met });
}

/** A seven-bell tower: a hub with chains of one, two and three bells (the smallest tree no relabelling preserves). */
export const SPIDER = Object.freeze({ n: 7, edges: Object.freeze([[0, 1], [0, 2], [2, 3], [0, 4], [4, 5], [5, 6]]) });
export function automorphisms(n, edges) {
  const has = new Set(edges.map(([a, b]) => `${Math.min(a, b)}-${Math.max(a, b)}`)); let count = 0; let tried = 0;
  const perm = [...Array(n).keys()];
  const rec = (k) => {
    if (k === n) { tried += 1; if (edges.every(([a, b]) => has.has(`${Math.min(perm[a], perm[b])}-${Math.max(perm[a], perm[b])}`))) count += 1; return; }
    for (let i = k; i < n; i += 1) { [perm[k], perm[i]] = [perm[i], perm[k]]; rec(k + 1); [perm[k], perm[i]] = [perm[i], perm[k]]; }
  };
  rec(0); return { count, tried };
}

/** The wasp's fixed routine: set the cricket at the threshold, go in, inspect, come out; if the cricket was moved, repeat. */
export function sphex(nudges, { patience = Infinity } = {}) {
  let loops = 0; let left = nudges; const log = [];
  for (;;) {
    loops += 1; log.push('threshold', 'inspect');
    if (loops > patience) { log.push('drag in'); return { loops, inside: true, log }; }
    if (left > 0) { left -= 1; log.push('moved'); continue; }
    log.push('drag in'); return { loops, inside: true, log };
  }
}

/** A fine law: a car on a curve of radius R skids when v² > μ g R (μ 0.7 dry, 0.4 wet). */
export const MU = Object.freeze({ dry: 0.7, wet: 0.4 });
export const skid = (v, wet, R = 40) => v * v > MU[wet ? 'wet' : 'dry'] * 9.81 * R;
export const CHUNKS = Object.freeze(['slow', 'brisk', 'fast']);
export const chunk = (v) => (v < 12 ? 'slow' : v < 20 ? 'brisk' : 'fast');
