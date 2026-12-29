/** Dive w01d2: every number it shows, from js/core/gw/store.js. A full trace is ten ovens, a full shelf twenty loaves. */
import { fromTrace, store, steady, sent, flows, firstOverSteady, RATES } from '../../../../core/gw/store.js';
import { fmt } from '../../../../core/cmrb/round.js';

export { RATES, fromTrace, store, steady, sent, flows };
export const OVENS = 10; export const LOAVES = 20; export const RUSH = 10; export const REST = 10; const FREE = 2;
const L = (v) => LOAVES * v;
export const AFTER = store(1, 1, 1, RUSH); export const BACK = store(AFTER, 1, 0, REST);
export const N = Object.freeze({
  ovens: fmt(OVENS * fromTrace(1, 1, RUSH), 1), left: fmt(L(AFTER), 0), back: fmt(L(BACK), 0), first: fmt(L(sent(1, 1)), 0), last: fmt(L(sent(steady(1, 1), 1)), 1), ratio: fmt(firstOverSteady(1), 0),
  first2: fmt(L(sent(1, 2)), 0), last2: fmt(L(sent(steady(1, 2), 2)), 1), most: fmt(L(RATES.m), 0),
});
/**
 * A trade: stretches [{ long, F }] in units of time from a shelf S0, the ovens whole. Loaves are whole: the k-th leaves when the amount sent passes
 * k - 1/2, and the k-th is added when the amount baked passes k - 1/2. Returns when each loaf comes and goes and in which of the 20 places it stands.
 */
export function trade(stretches, S0 = 1) {
  const cuts = []; let S = S0; let t = 0; let out = 0; let made = 0;
  for (const s of stretches) { cuts.push({ ...s, t0: t, S0: S, out, made }); const f = flows(S, 1, s.F, s.long); out += f.out * LOAVES; made += f.made * LOAVES; S = store(S, 1, s.F, s.long); t += s.long; }
  const end = t; const at = (u) => { const c = cuts.findLast((k) => u >= k.t0) ?? cuts[0]; const v = Math.min(Math.max(0, u - c.t0), c.long); const f = flows(c.S0, 1, c.F, v); return { S: store(c.S0, 1, c.F, v), F: c.F, out: c.out + f.out * LOAVES, made: c.made + f.made * LOAVES }; };
  const when = (key, k) => { let a = 0; let b = end; for (let i = 0; i < 40; i += 1) { const m = (a + b) / 2; if (at(m)[key] >= k - 0.5) b = m; else a = m; } return b; };
  const events = [...Array.from({ length: Math.floor(out + 0.5) }, (_, k) => ({ t: when('out', k + 1), kind: 'out' })), ...Array.from({ length: Math.floor(made + 0.5) }, (_, k) => ({ t: when('made', k + 1), kind: 'in' }))].sort((p, q) => p.t - q.t);
  const stood = Array(LOAVES).fill(null); const loaves = []; const start = Math.round(LOAVES * S0); for (let i = 0; i < start; i += 1) stood[i] = loaves.push({ place: i, from: -Infinity, to: Infinity }) - 1;
  /** The first place empty for FREE units (hands taking a loaf are out of the way by then), or else the one empty longest. */
  const left = Array(LOAVES).fill(-Infinity); const free = (u) => { const none = left.map((_, i) => i).filter((i) => stood[i] === null); return none.find((i) => u - left[i] > FREE) ?? none.sort((p, q) => left[p] - left[q])[0] ?? -1; };
  for (const e of events) { if (e.kind === 'out') { const i = stood.findLastIndex((v) => v !== null); if (i < 0) continue; loaves[stood[i]].to = e.t; stood[i] = null; left[i] = e.t; } else { const i = free(e.t); if (i < 0) continue; stood[i] = loaves.push({ place: i, from: e.t, to: Infinity }) - 1; } }
  return Object.freeze({ end, at, loaves });
}
