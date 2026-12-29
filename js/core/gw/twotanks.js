/**
 * The proofs behind the brake from the side (pure): p1970c, Theorem 1 and the two filters. Study: docs/rebuild/grossberg-study/phase3/p1970c.md B, H; every
 * value is held against the study's own check (check/g01d2.mjs) by tests/gw-twotanks.test.mjs. Circuits and closed forms: ./brake.js.
 *
 *   lastOver(p, I)            T, the last moment the braked cell stands at its line; null if it never passes it
 *   limitTime(p, printed)     T for an input without bound, from  mu e^(-g T) + nu e^(-a T) = om; printed: nu as the page has it, without b d
 *   netIn(p, I, r)            the net inflow J = I - b [K - Om]+ of a run
 *   turns(values, tol)        how often a course changes from rising to falling or back; flat pieces do not count
 *   channel(J, c)             first filter: [ [share J - G (theta - eps)]+ eta - kappa [J - G]+ ]+ ; roof(c): the most it can give, whatever J is
 *   gate(c, I, t)             second filter: both sides fill, the brake's with a head start; { out, pass, brake, ...levels }
 *   arrive(c, I)              when the two levels reach their marks; even(c): the one input for which both arrive together
 */
import { onset, sideAt, sideEnd, pos } from './brake.js';

const { exp, log, max, abs } = Math;
/** The point where f changes sign between lo and hi. */
export function root(f, lo, hi, n = 200) { let [a, b] = [lo, hi]; const s = Math.sign(f(a)); for (let k = 0; k < n; k += 1) { const m = (a + b) / 2; if (Math.sign(f(m)) === s) a = m; else b = m; } return (a + b) / 2; }

export function lastOver(p, I) {
  const S = onset(p, I); const far = S + 60 / Math.min(p.a, p.g); if (sideEnd(p, I) >= p.G) return Infinity;
  const n = 6000; const at = (k) => S + (far - S) * (k / n) ** 3; let last = sideAt(p, I, S) > p.G ? 0 : -1;
  for (let k = 0; k <= n; k += 1) if (sideAt(p, I, at(k)) > p.G) last = k;
  return last < 0 ? null : root((t) => sideAt(p, I, t) - p.G, at(last), at(last + 1));
}
export function limitTime(p, printed = false) {
  const { a, g, s } = p; const bd = p.b * p.d; const mu = (a * bd * exp(g * s)) / (g * (a - g)); const nu = ((printed ? 1 : bd) * exp(a * s)) / (g - a) - 1; const om = bd / g - 1;
  const f = (t) => mu * exp(-g * t) + nu * exp(-a * t) - om; let k = 0; const step = 0.002; while (k < 40000 && Math.sign(f(s + k * step)) === Math.sign(f(s))) k += 1;
  return k < 40000 ? root(f, s + (k - 1) * step, s + k * step) : null;
}
export const netIn = (p, I, { Y, h }) => Float64Array.from(Y, (y, m) => I(m * h) - p.b * pos(y - p.Om));
export function turns(values, tol = 1e-12) {
  let dir = 0; let n = 0; let ext = values[0];
  for (const v of values) { if (dir >= 0 ? v > ext : v < ext) { ext = v; if (dir === 0) dir = 1; } else if (abs(v - ext) > tol) { const d = v > ext ? 1 : -1; if (dir && d !== dir) n += 1; dir = d; ext = v; } }
  return n;
}

/** First filter. c: { share, theta, eps, eta, kappa, G }. */
export const channelParts = (J, c) => ({ over: c.eta * pos(c.share * J - c.G * (c.theta - c.eps)), under: c.kappa * pos(J - c.G) });
export const channel = (J, c) => { const { over, under } = channelParts(J, c); return pos(over - under); };
export const roof = (c) => c.eta * c.G * pos(c.share - (c.theta - c.eps));

/** Second filter. c: { la, nu, tau, eta, kappa, Om, G }: the pass side fills at rate la to the mark Om, the brake at rate nu, tau earlier, to the higher mark G. */
export function gate(c, I, t) {
  const pass = (I / c.la) * (1 - exp(-c.la * max(t, 0))); const brake = (I / c.nu) * (1 - exp(-c.nu * max(t + c.tau, 0)));
  return { pass, brake, out: pos(c.eta * pos(pass - c.Om) - c.kappa * pos(brake - c.G)) };
}
export const arrive = (c, I) => ({ pass: I > c.la * c.Om ? -log(1 - (c.la * c.Om) / I) / c.la : Infinity, brake: I > c.nu * c.G ? -log(1 - (c.nu * c.G) / I) / c.nu - c.tau : Infinity });
export const even = (c) => root((I) => { const a = arrive(c, I); return a.brake - a.pass; }, c.nu * c.G * (1 + 1e-12), 1e6 * c.nu * c.G);
/** The hypotheses of Proposition 4. */
export const secure = (c) => c.la >= c.nu && c.G > c.Om && c.nu * c.G > c.la * c.Om && c.kappa >= c.eta * exp(c.nu * c.tau) && c.tau > 0;
