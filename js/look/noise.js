/**
 * Seeded noise for textures and geometry. Pure: no DOM, no unseeded randomness, no clock.
 */

/** Mulberry32-style generator: a function returning the next number in [0, 1). */
export function rng(seed = 1) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const LATTICE = 256;

/** Tileable 2D value noise: (x, y, period) -> [0, 1). */
function valueNoise(seed) {
  const next = rng(seed);
  const table = new Float32Array(LATTICE * LATTICE);
  for (let i = 0; i < table.length; i += 1) table[i] = next();
  return (x, y, period) => {
    const xi = Math.floor(x);
    const yi = Math.floor(y);
    const xf = x - xi;
    const yf = y - yi;
    const u = xf * xf * (3 - 2 * xf);
    const v = yf * yf * (3 - 2 * yf);
    const wrap = (n) => (((n % period) + period) % period) % LATTICE;
    const at = (i, j) => table[wrap(j) * LATTICE + wrap(i)];
    const a = at(xi, yi);
    const b = at(xi + 1, yi);
    const c = at(xi, yi + 1);
    const d = at(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  };
}

/** Fractal noise over the unit square, tileable: (u, v, baseFrequency, octaves) -> [0, 1). */
export function fbm2(seed) {
  const noise = valueNoise(seed);
  return (u, v, base = 4, octaves = 4) => {
    let sum = 0;
    let amplitude = 0.5;
    let frequency = base;
    let total = 0;
    for (let o = 0; o < octaves; o += 1) {
      sum += amplitude * noise(u * frequency, v * frequency, frequency);
      total += amplitude;
      amplitude *= 0.5;
      frequency *= 2;
    }
    return sum / total;
  };
}
