/** Film w05 (book gw): the numbers it shows, all computed by js/core/gw/averages.js; only the settings are chosen here. */
import * as A from '../../../../core/gw/averages.js';
import { fmt } from '../../../../core/cmrb/round.js';

export { JUMPS, READS } from '../../../../core/gw/averages.js';
export const TRIALS = 10;
/** The straight slope: the mean of the five walkers of the study, read after every second trial. */
export const SLOPE = Object.freeze(A.meanCurve(A.JUMPS));
export const NAMES = Object.freeze(['red', 'amber', 'green', 'blue', 'violet']);

const group = (n) => String(n).replace(/\B(?=(\d{3})+$)/g, ',');
const ANY = Object.freeze(Array.from({ length: TRIALS }, (_, i) => i + 1));
/** How many crowds draw this slope: jumps on the even trials, on any trial, and with climbs by fifths allowed too. */
export const COUNTS = Object.freeze({ even: A.countCrowds({ trials: A.JUMPS, target: SLOPE }), any: A.countCrowds({ trials: ANY, target: SLOPE }), climb: A.countClimbers({ target: SLOPE }) });
export const COUNT_TEXT = Object.freeze({ even: group(COUNTS.even), any: group(COUNTS.any), climb: group(COUNTS.climb) });
/** Crowds other than the first one that draw its slope: two walkers traded, all moved round, every jump one trial earlier. */
export const CROWDS = Object.freeze([A.JUMPS, [10, 4, 6, 8, 2], [6, 10, 2, 4, 8], [5, 9, 1, 3, 7]].map((c) => Object.freeze([...c])));

/** The hold: the same slope with every walker moved; how many crowds do that. */
export const slopeKept = (jumps) => A.sameMean(jumps, A.JUMPS);
export const allMoved = (jumps) => jumps.every((j, i) => j !== A.JUMPS[i]);
export const WINS = (() => { let n = 0; for (let c = 0; c < 5 ** 5; c += 1) { let q = c; const j = A.JUMPS.map(() => { const v = A.JUMPS[q % 5]; q = Math.floor(q / 5); return v; }); if (allMoved(j) && slopeKept(j)) n += 1; } return n; })();

/** The scale: a test after 1, 3 and 30 lessons. */
export const LESSONS = Object.freeze([1, 3, 30]);
export const RUNS = Object.freeze(LESSONS.map((N) => { const { peak } = A.afterLessons(N); return Object.freeze({ N, mean: peak.mean, share: peak.share, parts: Object.freeze(peak.x.map((v) => v / peak.total)), text: fmt(peak.mean, 4), shareText: fmt(peak.share, 2) }); }));

/** The window: a wave at two speeds, the same blows. */
export const FAST = A.ROW;
export const SLOW = Object.freeze({ ...A.ROW, w: 0.9 });
/** The light of lamp i: a steady glow, a flare as the wave passes, less what strikes it (only the last lamp is struck). */
export const lightOf = (row, i, t) => Math.max(0, 0.5 + 0.5 * A.glow(row, i, t) - (i === row.last ? 0.45 * A.blows(row, t) : 0));

/** The mean read from each walker's own jump. */
export const OFFSETS = Object.freeze([-4, -3, -2, -1, 0, 1, 2, 3, 4]);
export const CLIFF = Object.freeze(A.alignedMean(A.JUMPS, OFFSETS, TRIALS));
