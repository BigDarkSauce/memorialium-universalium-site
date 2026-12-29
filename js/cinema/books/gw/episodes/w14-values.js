/** Film w14 (book gw): every number it shows, computed from js/core/gw/lagging.js. The strengths (decay 1, ceiling 2, slopes 1), the rates and the starts are ours. */
import * as L from '../../../../core/gw/lagging.js';
import { fmt } from '../../../../core/cmrb/round.js';

export { L };
export const num = (v, d = 2) => { const s = fmt(v, d); return Number(s) === 0 ? '0' : s.replace(/^(-?)0\./, '$1.'); };
/** One bucket worked for BAIL units, then let be: the plain lag of the brake at the rate LATE.E, with nothing else in play. */
export const LATE = Object.freeze({ E: 0.3, x: 1, bail: 9, rest: 3 });
export const lateY = (t) => { const { E, x, bail } = LATE; return t <= bail ? x * (1 - Math.exp(-E * t)) : lateY(bail) * Math.exp(-E * (t - bail)); };

/** Two pasts for one sight, at E = .3. */
export const E0 = 0.3; const alone = (s, E, T = 14) => L.trace(s, [{ T }], { E });
const past = (y) => { const s = [0.7, 0.3, ...y]; const S = L.sum(s, E0); return Object.freeze({ y, s, S, kept: L.shareOf(S, E0), run: alone(s, E0, 30) }); };
export const PAST = Object.freeze([past([0.6, 0.55]), past([0.8, 0.1])]);
/** One even past, three rates. */
export const RATES = Object.freeze([0.3, 1, 3]);
export const EVEN = Object.freeze(RATES.map((E) => { const s = [0.7, 0.3, 0.5, 0.5]; const S = L.sum(s, E); const kept = L.shareOf(S, E); return Object.freeze({ E, s, S, kept, parts: Object.freeze([Math.log(kept / (1 - kept)), (2 * kept - 1) / E]), run: alone(s, E) }); }));

/** Twenty random runs with no input: how far the kept sum drifts. */
export const DRIFT = (() => {
  let a = 1975; const r = () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; let worst = 0;
  for (let c = 0; c < 20; c += 1) { const E = 0.1 + 2.9 * r(); const s = [0, 1, 2, 3].map(() => 0.1 + 0.8 * r()); worst = Math.max(worst, Math.abs(L.sum(L.run(s, 30, { E, h: 0.01 }), E) - L.sum(s, E))); }
  return worst;
})();

/** One order for 60 units, then the reverse. */
export const ORDERS = Object.freeze({ first: Object.freeze([0.6, 0.2]), second: Object.freeze([0.2, 0.6]), long: 60 });
const REST = 14; const base = [0.05, 0.05, 0.05, 0.05];
export const lookRun = (E, T, rest = REST) => { const from = L.looked(E, 0, ORDERS); return L.trace(from, [...(T > 0 ? [{ T, I: ORDERS.second }] : []), { T: rest }], { E }); };
export const LOOK = (() => {
  const E = 0.1; const T = 5; const run = lookRun(E, T, 24); const stop = run.at(T); const S = L.sum(stop, E); const first = L.trace(base, [{ T: ORDERS.long, I: ORDERS.first }], { E }, 240);
  return Object.freeze({ E, T, first, run, before: run.start, stop, S, parts: L.parts(stop, E), kept: L.shareOf(S, E) });
})();
/** The shorter look of the study: two units at E = .1. */
export const BRIEF = (() => { const s = L.looked(0.1, 2, ORDERS); return Object.freeze({ s, kept: L.shareOf(L.sum(s, 0.1), 0.1) }); })();

/** How long the reverse must last, as the first tenth of a unit at which the second is the one kept. */
export const NEED = Object.freeze([1, 0.3, 0.1].map((E) => { const exact = L.overturn(E, ORDERS); return Object.freeze({ E, exact, tenth: Math.ceil(exact * 10 - 1e-9) / 10 }); }));
/** The kept sum while the reverse lasts, as a share of what it was when the reverse began. */
export const FALL = Object.freeze(NEED.map(({ E }) => { const from = L.looked(E, 0, ORDERS); const run = L.trace(from, [{ T: 14, I: ORDERS.second }], { E }); const S0 = L.sum(from, E); return Object.freeze({ E, run, S0, at: (t) => L.sum(run.at(t), E) / S0 }); }));

// ---- the hold -----------------------------------------------------------------------------------------------------------------------------------
export const HOLD_E = Object.freeze([0.1, 0.3, 1]); const cache = new Map();
/** A setting's run, the state and the sum when the orders stop, and what is kept. */
export function holdRun({ E, T }) {
  const key = `${E} ${T}`; if (!cache.has(key)) { const run = lookRun(E, T, 40); const stop = run.at(T); const S = L.sum(stop, E); cache.set(key, Object.freeze({ run, stop, S, kept: L.shareOf(S, E), who: S > 0 ? 1 : 2 })); }
  return cache.get(key);
}

/** The opening: two steady loads, the brakes coming on behind them. */
export const OPEN = Object.freeze({ x: Object.freeze([0.6, 0.3]), E: 0.3 }); export const openAt = (t) => { const g = t <= 0 ? 0 : 1 - Math.exp(-OPEN.E * t); return [...OPEN.x, ...OPEN.x].map((v, i) => (i < 2 ? (t <= 0 ? 0 : v) : v * g)); };
/** Two starts for the rule: both waters above the peg, and both below it. */
/** Until this moment of the second run both waters stay below the peg. */
export const UNDER = 2.5;
export const RULE = Object.freeze({ above: alone([0.4, 0.2, 0.3, 0.15], 0.3, 3), below: alone([1.03, 0.53, 1.02, 0.54], 0.3, 10) });
