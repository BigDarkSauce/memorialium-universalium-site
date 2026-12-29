/**
 * Where the released stuff is taken from (pure): from the trace itself, or from a store that the trace refills.
 * Study: docs/rebuild/grossberg-study/phase3/p1969k.md E and F (pp. 351 to 356), p1964c.md P (p. 293).
 *
 *   from the trace   dz/dt = -k F z                      z(t) = z0 e^(-k F t)
 *   from the store   dS/dt = m (z - S) - k F S, z fixed   S(t) = S1 + (S0 - S1) e^(-(m + k F) t),  S1 = m z/(m + k F)
 *   sent per unit of time: k F z, or k F S. Steady: k F m z/(m + k F), always below m z. First after a long rest over steady: (m + k F)/m.
 *
 * S is the paper's Z divided by its delta. A threshold Omega (the paper's, below which nothing is sent) is subtracted from z and from S: with
 * z - Omega and S - Omega in their place both laws read the same, so the closed forms cover it. In the paper the trace may also grow in a
 * burst when the receiver answers; here nobody answers.
 */
export const RATES = Object.freeze({ k: 0.4, m: 0.1 });
export const fromTrace = (z0, F, t, { k } = RATES) => z0 * Math.exp(-k * F * t);
export const steady = (z, F, { k, m } = RATES) => (m * z) / (m + k * F);
export const store = (S0, z, F, t, o = RATES) => { const s = steady(z, F, o); return s + (S0 - s) * Math.exp(-(o.m + o.k * F) * t); };
export const sent = (S, F, { k } = RATES) => k * F * S;
/** What has left the store, and what has been added to it, over a time t. */
export function flows(S0, z, F, t, o = RATES) {
  const a = o.m + o.k * F; const s = steady(z, F, o); const area = s * t + ((S0 - s) * (1 - Math.exp(-a * t))) / a;
  return { out: o.k * F * area, made: o.m * (z * t - area) };
}
export const firstOverSteady = (F, { k, m } = RATES) => (m + k * F) / m;
/** The same two laws stepped (fourth order), as a check of the closed forms. law: 'trace' | 'store'. */
export function step(law, { z, S = z, F, t, n = 400, ...o }) {
  const { k, m } = { ...RATES, ...o }; const f = law === 'trace' ? (v) => -k * F * v : (v) => m * (z - v) - k * F * v; let v = law === 'trace' ? z : S; const h = t / n;
  for (let i = 0; i < n; i += 1) { const a = f(v); const b = f(v + (h * a) / 2); const c = f(v + (h * b) / 2); const d = f(v + h * c); v += (h * (a + 2 * b + 2 * c + d)) / 6; }
  return v;
}
