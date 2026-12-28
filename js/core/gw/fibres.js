/**
 * Fibres that deliver a picture at one moment and in the right sizes (pure). Study: docs/rebuild/grossberg-study (p1964d.C, p1969i.B
 * and D, p1971b.B, p1972a.D); every value is held against the study's own checks (g01h, g01d1, g01c, g01-synthesis) by
 * tests/gw-fibres.test.mjs.
 *
 * Time. A signal runs a fibre of length L at speed V and arrives after L / V. If V = k L, every fibre delivers at 1 / k.
 *   arrivals(lengths, speedOf) -> [L / speedOf(L)]     oneSpeed(v), byLength(k): two rules of speed
 *   lagAt(L, d, theta) -> d / (theta L), or null when the fibre ends before the place d (speed theta L)
 *   lagRange(d, M, theta) -> [d / (theta M), 1 / theta]   the lags that lengths from d to M can offer at the place d
 *
 * Size. A fibre of width p passes p z when its trace is z. The trace grows by z' = -u z + v theta learn(p) while it is used.
 *   LEARN = { divided: 1 / p, plain: 1, multiplied: p }
 *   settled({ widths, theta, learn, u, v }) -> { z, flow, shares }        where one source ends: z = (v / u) theta learn(p)
 *   network({ beta, theta, learn, start, B, E, T, h }) -> { receivers, sources }   two or more sources and their receivers at once, by
 *     Heun steps: x_i' = -x_i + theta_i + B sum_j beta_ji z_ji and z_ji' = -z_ji + E learn(beta_ji) x_i; shares after time T
 */
const sum = (a) => a.reduce((s, v) => s + v, 0);
export const share = (a) => { const t = sum(a); return a.map((v) => v / t); };
export const maxGap = (a, b) => Math.max(...a.map((v, i) => Math.abs(v - b[i])));

export const LENGTHS = Object.freeze([1, 2, 3, 5, 8]);
export const oneSpeed = (v) => () => v;
export const byLength = (k) => (L) => k * L;
export const arrivals = (lengths, speedOf) => lengths.map((L) => L / speedOf(L));

export const lagAt = (L, d, theta) => (d > L ? null : d / (theta * L));
export const lagRange = (d, M, theta) => [d / (theta * M), 1 / theta];

export const LEARN = Object.freeze({ divided: (p) => 1 / p, plain: () => 1, multiplied: (p) => p });

export function settled({ widths, theta, learn, u = 1, v = 1 }) {
  const z = widths.map((p, i) => (v / u) * theta[i] * learn(p)); const flow = z.map((q, i) => q * widths[i]);
  return { z, flow, shares: share(flow) };
}

/** The study's example: two sources, three receivers, the picture one half, 0.3, 0.2. */
export const CROWD = Object.freeze({ beta: Object.freeze([Object.freeze([1, 2, 3]), Object.freeze([3, 1, 0.5])]), theta: Object.freeze([0.5, 0.3, 0.2]), start: Object.freeze([0.3, 0.3, 0.4, 0.2, 0.5, 0.3, 0.6, 0.1, 0.3]) });

export function network({ beta, theta, learn, start, B = 0.1, E = 0.3, T = 400, h = 0.02 }) {
  const n = theta.length; const m = beta.length;
  const rate = (s) => { const d = new Array(s.length);
    for (let i = 0; i < n; i += 1) { d[i] = -s[i] + theta[i]; for (let j = 0; j < m; j += 1) { const at = n + j * n + i; d[i] += B * beta[j][i] * s[at]; d[at] = -s[at] + E * learn(beta[j][i]) * s[i]; } } return d; };
  let s = [...start];
  for (let k = 0; k < Math.round(T / h); k += 1) { const a = rate(s); const b = rate(s.map((v, i) => v + h * a[i])); s = s.map((v, i) => v + 0.5 * h * (a[i] + b[i])); }
  return { receivers: share(s.slice(0, n)), sources: beta.map((row, j) => share(row.map((p, i) => p * s[n + j * n + i]))) };
}
