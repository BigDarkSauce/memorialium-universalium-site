/**
 * The store of films w20 (pure): a part of it is given at every beat, and between beats it refills towards full. The recursion of Tsodyks and
 * Markram (1997) as Okatan and Grossberg (2000) use it; study: docs/rebuild/grossberg-study/phase3/p2001a.md, parts B, D and E, audit phase4/g02e2.md.
 *
 *   R_1 = 1                                   the store is full before the first dab
 *   given     g_n = u R_n                     a dab gives the part u of what is there
 *   left      (1 - u) R_n
 *   refill    R_{n+1} = 1 - (1 - (1 - u) R_n) e,   e = exp(-1/(F tau))      what is missing shrinks by the factor e in each pause
 *   at rest   R = (1 - e)/(1 - (1 - u) e),   g = (1 - e)/((1 - e)/u + e)    g grows with u, so a larger part never ends below a smaller one
 *
 * The total given is never less for the larger part (our short proof; it holds for unequal pauses too). Let D_n be what is missing just after dab n,
 * D_0 = 0. Then D_n = u + (1 - u) e_n D_{n-1}, which grows with u and with D_{n-1}, and D < 1; so by induction D_n is larger for the larger u.
 * What was given has either been brought back or is still missing: g_1 + ... + g_n = D_n + sum over i < n of (1 - e_{i+1}) D_i. Every term is larger.
 *
 * u in (0, 1], F in beats a second, tau in seconds. No clock, no randomness. The continuous form of the same gate is in ./lamp.js.
 */
const { exp } = Math;
/** The paper's fit to the pooled data: the part before pairing, the factor by which pairing raised it, the time of recovery (s). */
export const FIT = Object.freeze({ u: 0.18, rise: 1.665, tau: 0.87 });
/** Its second best fit; the error was 17% larger. */
export const FIT2 = Object.freeze({ u: 0.5, rise: 1.665, tau: 0.44 });

const need = (ok, what) => { if (!ok) throw new RangeError(what); };
/** What is still missing after one pause, as a share of what was missing before it. */
export const lag = (F, tau = FIT.tau) => { need(F > 0 && tau > 0, 'a beat and a time of recovery above 0'); return exp(-1 / (F * tau)); };
/** One dab and one pause. */
export const next = (R, u, e) => 1 - (1 - (1 - u) * R) * e;
/** A train of `count` dabs: before (the store just before each), given, left (just after). */
export function train(u, F, count, tau = FIT.tau) {
  need(u > 0 && u <= 1, 'a part above 0 and up to 1'); need(Number.isInteger(count) && count > 0, 'a whole number of dabs'); const e = lag(F, tau); const before = [1];
  while (before.length < count) before.push(next(before.at(-1), u, e));
  return Object.freeze({ u, F, e, before: Object.freeze(before), given: Object.freeze(before.map((R) => u * R)), left: Object.freeze(before.map((R) => (1 - u) * R)) });
}
/** The store just before dab n, by the closed form (6) of the paper. */
export const storeAt = (n, u, F, tau = FIT.tau) => { const e = lag(F, tau); const L = (1 - u) * e; return (1 - L ** n - (1 - L ** (n - 1)) * e) / (1 - L); };
/** Dab n of the larger part against dab n of the smaller, in per cent. */
export const ratio = (n, F, { u, rise, tau } = FIT) => (100 * rise * storeAt(n, u * rise, F, tau)) / storeAt(n, u, F, tau);
/** The same once both have settled; and the store at rest. */
export const restStore = (u, F, tau = FIT.tau) => { const e = lag(F, tau); return (1 - e) / (1 - (1 - u) * e); };
export const restRatio = (F, { u, rise, tau } = FIT) => (100 * rise * restStore(u * rise, F, tau)) / restStore(u, F, tau);
/** The limit of the n-th dabs' ratio when the pauses shrink to nothing. */
export const quickest = (n, { u, rise } = FIT) => 100 * rise * ((1 - rise * u) / (1 - u)) ** (n - 1);
/** The beat at which the n-th dabs are equal (n from 4 on with the paper's fit; there is one such beat for n where the quickest limit is below 100). */
export function equalBeat(n, fit = FIT) {
  need(quickest(n, fit) < 100, 'the n-th dabs are never equal'); let a = 0.5; let b = 1e5; for (let i = 0; i < 80; i += 1) { const m = Math.sqrt(a * b); if (ratio(n, m, fit) > 100) a = m; else b = m; } return Math.sqrt(a * b);
}
/** The dabs, up to `most`, at which the larger part gives less. */
export const smaller = (F, fit = FIT, most = 300) => Array.from({ length: most }, (_, i) => i + 1).filter((n) => ratio(n, F, fit) < 100);
/** The books after each dab: missing (D_n), back (all that was brought back before it), sum = all that was given. */
export function books(u, F, count, tau = FIT.tau) {
  const t = train(u, F, count, tau); let back = 0; return Object.freeze(t.left.map((x, i) => { if (i) back += t.before[i] - t.left[i - 1]; return Object.freeze({ missing: 1 - x, back, sum: 1 - x + back }); }));
}
