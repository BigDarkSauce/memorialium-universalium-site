/** Film w20 (book gw): every number it shows, computed from js/core/gw/depression.js. The law and the fitted values are the papers'; the beats beyond their data, the counts and the slowing are ours. */
import * as D from '../../../../core/gw/depression.js';
import { fmt } from '../../../../core/cmrb/round.js';

export { D };
export const num = (v, d = 2) => { const s = fmt(v, d); return Number(s) === 0 ? '0' : s.replace(/^(-?)0\./, '$1.'); };
export const whole = (v) => fmt(v, 0); export const pct = (v) => fmt(100 * v, 0);
const memo = (f) => { const M = new Map(); return (...a) => { const k = a.join(' '); if (!M.has(k)) M.set(k, f(...a)); return M.get(k); }; };

/** The two parts: the fine tip gives u, the broad one u times the rise. */
export const U = Object.freeze({ fine: D.FIT.u, broad: D.FIT.u * D.FIT.rise }); export const FIRST = 100 * D.FIT.rise;
/** One run of both brushes at the beat F, long enough for every scene; u: the fine tip's part. */
export const pair = memo((F, u = D.FIT.u) => Object.freeze({ F, u, broad: D.train(u * D.FIT.rise, F, 72), fine: D.train(u, F, 72) }));
export const ratio = memo((n, F, u = D.FIT.u) => D.ratio(n, F, { ...D.FIT, u }));
export const behind = memo((F, u = D.FIT.u) => D.smaller(F, { ...D.FIT, u }));
export const deepest = memo((F, u = D.FIT.u) => behind(F, u).reduce((m, n) => (ratio(n, F, u) < m.per ? { n, per: ratio(n, F, u) } : m), { n: 0, per: Infinity }));

export const BEATS = Object.freeze({ slow: 2, ten: 10, burst: 23, forty: 40, hundred: 100 });
export const REST = Object.freeze({ ratio: D.restRatio(40), broad: D.restStore(U.broad, 40), fine: D.restStore(U.fine, 40), pause: 1 - D.lag(40) });
export const EQUAL = Object.freeze({ six: D.equalBeat(6), five: D.equalBeat(5) });
/** Of all dab numbers the eighth is the first to be overtaken as the beat quickens: its equal beat is the lowest. */
export const LOWEST = Math.min(...Array.from({ length: 36 }, (_, i) => D.equalBeat(i + 5)));
const at = (u, n) => D.books(u, 40, 60)[n - 1];
export const BOOKS = memo((n) => { const a = at(U.broad, n); const b = at(U.fine, n); return { broad: a, fine: b, per: (100 * a.sum) / b.sum }; });
export const PARTS = Object.freeze([0.1, 0.2, 0.3, 0.4, 0.5, 0.6].map((u) => Object.freeze({ u, count: behind(40, u).length, from: behind(40, u)[0], to: behind(40, u).at(-1), low: deepest(40, u) })));
/** The measured ratios of the sixth answers (Markram and Tsodyks 1996), read by us from the figure of 2000: beats a second, per cent. The first is a mean of two slow rates. */
export const DATA = Object.freeze([[0.067, 166], [2, 148], [5, 129], [10, 110], [23, 98], [30, 91], [40, 88]].map(Object.freeze));
/** The hold: any whole beat from 2 to 60 a second. Within half a per cent the two sixth dabs count as equal. */
export const SAME = 0.5; export const verdict = memo((F) => { const r = ratio(6, F); return Math.abs(r - 100) <= SAME ? 3 : r > 100 ? 1 : 2; });
