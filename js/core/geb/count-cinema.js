/**
 * How many symbols are in there? (Chapter XI, "The difficulty of disentangling symbols" and "Symbols: software or
 * hardware?"; plan s4.dv5.) Pure toy models for episode 10's deep dive 12:
 *   choose(n, k) · potential(n) -> { pairs, triples, quads, all }   ways symbols could be co-activated
 *   threeBody(a, o?) -> { dev, frames }   a sun, a planet at distance 1 and a moon at distance a from it, integrated
 *        (velocity Verlet) for one planetary year; dev = the largest relative change of the moon's distance from the
 *        planet, which the clustered approximation (planet and moon as one body, the moon's orbit unperturbed) ignores.
 *   wave(src, p, t) · pond(...) helpers: linear ripples on pads, recovered by subtraction; clipped (neuron-like) sums.
 */
export function choose(n, k) { let r = 1; for (let i = 1; i <= k; i += 1) r = (r * (n - k + i)) / i; return Math.round(r); }
export const potential = (n) => ({ pairs: choose(n, 2), triples: choose(n, 3), quads: choose(n, 4), all: 2 ** n - n - 1 });

const CACHE = new Map();
/** One year of a sun (mass 1), a planet (1e-3) at distance 1 and a moon (1e-6) at distance a, on circular starts. */
export function threeBody(a, { frames = 0 } = {}) {
  const key = `${a}|${frames}`; if (CACHE.has(key)) return CACHE.get(key);
  const ms = [1, 1e-3, 1e-6]; const vm = Math.sqrt(ms[1] / a);
  let s = [[0, 0, 0, 0], [1, 0, 0, 1], [1 + a, 0, 0, 1 + vm]];
  const T = 2 * Math.PI; const want = Math.min(2e-3, (2 * Math.PI * Math.sqrt(a ** 3 / ms[1])) / 300); const N = Math.ceil(T / want); const h = T / N;
  const acc = (st) => st.map((p, i) => { let ax = 0; let ay = 0; st.forEach((q, j) => { if (i === j) return; const dx = q[0] - p[0]; const dy = q[1] - p[1]; const r3 = Math.hypot(dx, dy) ** 3; ax += (ms[j] * dx) / r3; ay += (ms[j] * dy) / r3; }); return [ax, ay]; });
  let A = acc(s); let dev = 0; const out = []; const every = frames ? Math.max(1, Math.floor(N / frames)) : 0;
  for (let k = 0; k < N; k += 1) {
    s = s.map((p, i) => [p[0] + h * p[2] + 0.5 * h * h * A[i][0], p[1] + h * p[3] + 0.5 * h * h * A[i][1], p[2], p[3]]);
    const A2 = acc(s); s = s.map((p, i) => [p[0], p[1], p[2] + 0.5 * h * (A[i][0] + A2[i][0]), p[3] + 0.5 * h * (A[i][1] + A2[i][1])]); A = A2;
    dev = Math.max(dev, Math.abs(Math.hypot(s[2][0] - s[1][0], s[2][1] - s[1][1]) - a) / a);
    if (every && k % every === 0) out.push(s.map((p) => [p[0], p[1]]));
  }
  const r = Object.freeze({ dev, frames: out }); CACHE.set(key, r); return r;
}

/** A ripple from a source dropped at time 0: height at point p (x, z) and time t; zero before the front arrives. */
export function wave(src, p, t) {
  const d = Math.hypot(p[0] - src[0], p[1] - src[1]); const front = 1.1 * t;
  if (d > front) return 0;
  return (Math.sin(5.5 * (d - front)) * Math.exp(-0.25 * t)) / (1 + 0.6 * d);
}
/** A pad's level under several sources: water adds; a neuron-like pad cannot go below rest or above saturation. */
export const level = (srcs, p, t) => srcs.reduce((s, q) => s + wave(q, p, t), 0);
export const clipped = (srcs, p, t) => Math.max(0, Math.min(1, level(srcs, p, t)));
/** The time a pad first rises past 0.02 under one source (its firing time), or null. */
export function firstRise(src, p, ts) { for (const t of ts) if (wave(src, p, t) > 0.02) return t; return null; }
