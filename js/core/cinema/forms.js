/**
 * Formations for the particle cloud (pure, deterministic): each returns a Float32Array of n points (x, y, z).
 * Grains are sand, light and thread; these are the shapes they settle into.
 *   line, ring, sphere, heap, spiral, around(n, targets, { spread }), rng(seed)
 */
export function rng(seed = 1) {
  let a = (seed >>> 0) || 1;
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

const make = (n, f) => { const out = new Float32Array(n * 3); for (let i = 0; i < n; i += 1) { const [x, y, z] = f(i); out[i * 3] = x; out[i * 3 + 1] = y; out[i * 3 + 2] = z; } return out; };

export const line = (n, { from = [0, 0, 0], to = [1, 0, 0] } = {}) => make(n, (i) => { const u = n > 1 ? i / (n - 1) : 0; return from.map((a, k) => a + (to[k] - a) * u); });

/** A circle in the picture plane (x, y), about a centre. */
export const ring = (n, { r = 1, center = [0, 0, 0] } = {}) => make(n, (i) => { const a = (2 * Math.PI * i) / n; return [center[0] + r * Math.cos(a), center[1] + r * Math.sin(a), center[2]]; });

/** A Fibonacci sphere: even grains over the surface. */
export const sphere = (n, { r = 1, center = [0, 0, 0] } = {}) => make(n, (i) => {
  const y = 1 - (2 * (i + 0.5)) / n; const rr = Math.sqrt(1 - y * y); const a = i * Math.PI * (3 - Math.sqrt(5));
  return [center[0] + r * rr * Math.cos(a), center[1] + r * y, center[2] + r * rr * Math.sin(a)];
});

/** A heap of sand on the floor: denser at the middle, its height falling to the rim. */
export function heap(n, { r = 3, h = 1.6, y = 0, seed = 1 } = {}) {
  const rand = rng(seed);
  return make(n, () => { const d = r * Math.sqrt(rand()) * rand() ** 0.35; const a = rand() * 2 * Math.PI; const top = h * (1 - d / r) ** 1.6; return [d * Math.cos(a), y + top * rand(), d * Math.sin(a)]; });
}

/** A rising spiral (the palace staircase). */
export const spiral = (n, { turns = 2, r = 4, h = 4, y = 0 } = {}) => make(n, (i) => { const u = n > 1 ? i / (n - 1) : 0; const a = 2 * Math.PI * turns * u; return [r * Math.cos(a), y + h * u, r * Math.sin(a)]; });

/** Grains shared out over targets (grain i to target i mod k), each within a cube of half-side `spread`. */
export function around(n, targets, { spread = 0.2, seed = 1 } = {}) {
  if (!targets.length) throw new RangeError('around needs at least one target');
  const rand = rng(seed);
  return make(n, (i) => targets[i % targets.length].map((c) => c + (rand() * 2 - 1) * spread));
}
