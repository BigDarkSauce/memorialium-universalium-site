/** Film w17 (book gw): every number it shows, computed from js/core/gw/net.js and rivals.js. The strengths, the starts and the clocks are ours. */
import * as N from '../../../../core/gw/net.js';
import * as R from '../../../../core/gw/rivals.js';
import { fmt } from '../../../../core/cmrb/round.js';

export { N, R };
export const num = (v, d = 2) => { const s = fmt(v, d); return Number(s) === 0 ? '0' : s.replace(/^(-?)0\./, '$1.'); };
const range = (n) => Array.from({ length: n }, (_, i) => i);
const sum = (a) => a.reduce((s, v) => s + v, 0);

// ---- the net of four ---------------------------------------------------------------------------------------------------------------------
/** The six cords: [stone, stone, strength], the same at both ends. A stone's hold on itself is 1, and so is its own rate. */
export const CORDS = Object.freeze([[0, 1, 1.8], [0, 2, 0.4], [0, 3, 1.8], [1, 2, 0.4], [1, 3, 1], [2, 3, 1.4]].map(Object.freeze));
export const tableOf = (cords, n = 4) => range(n).map((i) => range(n).map((k) => (i === k ? 1 : (cords.find(([a, b]) => (a === i && b === k) || (a === k && b === i)) ?? [0, 0, 0])[2])));
export const NET = N.plain(tableOf(CORDS));
export const START = Object.freeze([0.6, 0.4, 0.6, 0.5]); export const OTHER = Object.freeze([0.4, 0.6, 0.6, 0.5]);
export const LONG = 60;
export const RUN = N.run(NET, START, LONG, { h: 0.02, keep: 5 }); export const RUN2 = N.run(NET, OTHER, LONG, { h: 0.02, keep: 5 });

/** The ledger of the number at the start: each cord once, half of every square, less the activities. */
export const COUNTS = Object.freeze(CORDS.map(([i, k]) => N.cordCount(NET, START, i, k)));
export const LEDGER = Object.freeze({ cords: sum(COUNTS), squares: sum(START.map((v) => v * v)) / 2, own: sum(START), number: N.value(NET, START) });
/** What presses on stone 1 at the start: itself, then its three cords; and what comes of it. */
export const PULLS = Object.freeze([START[0], ...[1, 2, 3].map((k) => NET.C[0][k] * START[k])]);
export const DRIVE = N.drives(NET, START)[0]; export const TAKES = N.squares(NET, START)[0];

// ---- an unequal cord ---------------------------------------------------------------------------------------------------------------------
export const ENDS = Object.freeze([1.8, 0.2]); export const MEAN = (ENDS[0] + ENDS[1]) / 2;

// ---- twice 24 nets by lot ----------------------------------------------------------------------------------------------------------------
export const LOT_T = 60; export const STILL = 1e-4; let lots = null;
/** -> { even, oneway }: per net { share(t): its number between its own lowest 0 and highest 1, rise: when it first rose, rest: when it came to rest } */
export function lotRuns() {
  if (lots) return lots;
  const one = ({ net, start }) => {
    const r = N.run(net, start, LOT_T, { h: 0.02, keep: 5 }); const lo = Math.min(...r.numbers); const hi = Math.max(...r.numbers);
    const rise = r.states.findIndex((s) => N.fall(net, s) > 1e-9); let rest = r.states.length; while (rest > 0 && Math.max(...N.speeds(net, r.states[rest - 1]).map(Math.abs)) < STILL) rest -= 1;
    return Object.freeze({ share: (t) => (r.number(t) - lo) / (hi - lo), rise: rise < 0 ? Infinity : rise * r.dt, rest: rest === r.states.length ? Infinity : rest * r.dt });
  };
  const l = N.lot(); lots = Object.freeze({ even: l.even.map(one), oneway: l.oneway.map(one) }); return lots;
}
export const countBy = (list, key, t = LOT_T) => list.filter((n) => n[key] <= t).length;

// ---- the ring of three -------------------------------------------------------------------------------------------------------------------
export const RING_START = Object.freeze([0.5, 0.3, 0.2]); export const RING_NET = N.ringNet(R.LAW);
export const RING = R.run(RING_START, 60); export const ringNumber = (t) => N.value(RING_NET, RING.at(t));
export const RING_SPAN = (() => { const v = range(301).map((i) => ringNumber(i / 5)); return Object.freeze([Math.min(...v), Math.max(...v)]); })();

// ---- a rod of rest states: two stones, every strength 1 ----------------------------------------------------------------------------------
export const RODSTARTS = Object.freeze([[0.06, 0.5], [0.35, 1], [0.2, 0.3], [0.85, 0.75], [0.45, 0.2], [1.15, 0.2]].map(Object.freeze));
/** The sum of both follows the law of one, and their quotient stays. */
export const onRod = ([a, b], t) => { const s = a + b; const now = 1 / (1 + (1 / s - 1) * Math.exp(-t)); return [(a / s) * now, (b / s) * now]; };

// ---- the hold ----------------------------------------------------------------------------------------------------------------------------
const cache = new Map();
export const holdRun = (al, be) => { const key = `${al.toFixed(1)}|${be.toFixed(1)}`; if (!cache.has(key)) cache.set(key, R.run(RING_START, 120, { N: R.ring({ al, be }), h: 0.02, keep: 5 })); return cache.get(key); };
/** How many stones stay up for good: 0 (the ring goes round), 1 or all 3. */
export function stay({ al, be }) { if (!N.ringRests({ al, be })) return 0; return al + be < 2 ? 3 : 1; }
