/**
 * What an average can hide (pure; film w05 of Grossberg's works, and anyone who needs it). Four small models:
 *
 * 1. A class of learners who each jump from "not yet" (0) to "knows it" (1) at a trial of their own, and its mean.
 *      meanAt(jumps, t) · meanCurve(jumps, reads) · READS, JUMPS: the class of the study, jumps at 2, 4, 6, 8, 10
 * 2. How many different classes give one and the same mean, exactly: by a product of choices, by trying them all, and for
 *    learners who may also climb by small steps.
 *      countCrowds({ learners, trials, reads, target }) · tryCrowds(same) · countClimbers({ learners, steps, target })
 *    and the mean taken again after the tracks are lined up at their jumps: alignedMean(jumps, offsets, trials).
 * 3. The machine of 1968 (p1968e): one source, receivers, traces that divide what the source sends. The mean output of a test
 *    obeys a linear equation in which the traces do not occur, so it is the same after 1, 3 or 30 lessons; the shares are not.
 *      afterLessons(N, opts) -> { average, peak: { x, total, mean, share }, parts }
 * 4. One place watched alone (p1964b, section 88): a wave passes a row of posts with interval w; each post sends a blow down the
 *    row that needs the time T for a step. At the last post the blows look exactly like blows it deals itself.
 *      blows(row) · asIfOwn(row) · delays(row)
 */
const range = (n) => Array.from({ length: n }, (_, i) => i);
const sum = (a) => a.reduce((s, v) => s + v, 0);

// ---- 1. a class that jumps ------------------------------------------------------------------------------------------------------
export const JUMPS = Object.freeze([2, 4, 6, 8, 10]);
export const READS = Object.freeze([0, 2, 4, 6, 8, 10]);
export const jumped = (jump, t) => (t >= jump ? 1 : 0);
export const meanAt = (jumps, t) => sum(jumps.map((j) => jumped(j, t))) / jumps.length;
export const meanCurve = (jumps, reads = READS) => reads.map((t) => meanAt(jumps, t));
const same = (a, b) => a.length === b.length && a.every((v, i) => Math.abs(v - b[i]) < 1e-9);
/** Two classes that nobody can tell apart from the mean alone, read at these trials. */
export const sameMean = (a, b, reads = READS) => same(meanCurve(a, reads), meanCurve(b, reads));

// ---- 2. how many classes give this mean -------------------------------------------------------------------------------------------
const factorial = (n) => (n < 2 ? 1 : n * factorial(n - 1));
/**
 * Named learners, each with one jump at one of `trials`; how many classes have the mean `target` at `reads`? Between two
 * readings k learners must jump, whoever they are and at whichever trial of that stretch: a product of choices.
 */
export function countCrowds({ learners = 5, trials, reads = READS, target }) {
  const total = target.map((m) => Math.round(m * learners)); let ways = factorial(learners); let left = learners;
  if (total.some((k, i) => Math.abs(k / learners - target[i]) > 1e-9 || k < (i ? total[i - 1] : 0) || k > learners)) return 0; // between two fifths, or falling
  reads.forEach((r, i) => {
    const before = i ? reads[i - 1] : -Infinity; const k = total[i] - (i ? total[i - 1] : 0); const room = trials.filter((t) => t > before && t <= r).length;
    ways *= room ** k / factorial(k); left -= k;
  });
  return Math.round((ways * trials.filter((t) => t > reads.at(-1)).length ** left) / factorial(left));
}
/** The same count by trying every class, one by one. */
export function tryCrowds({ learners = 5, trials, reads = READS, target }) {
  const n = trials.length; let hits = 0;
  for (let c = 0; c < n ** learners; c += 1) { let q = c; const jumps = range(learners).map(() => { const j = trials[q % n]; q = Math.floor(q / n); return j; }); if (same(meanCurve(jumps, reads), target)) hits += 1; }
  return hits;
}
/** Learners who may climb by 1/steps, staying or rising from reading to reading, none ever falling back: how many classes have the mean `target`? */
export function countClimbers({ learners = 5, steps = 5, target }) {
  const total = target.map((m) => Math.round(m * learners * steps)); let states = new Map([[range(learners).map(() => 0).join(), 1]]);
  if (total[0] !== 0) return 0;
  for (let i = 1; i < total.length; i += 1) {
    const next = new Map(); const add = total[i] - total[i - 1];
    for (const [key, ways] of states) {
      const at = key.split(',').map(Number);
      (function give(k, rest, now) {
        if (k === learners - 1) { if (at[k] + rest <= steps) { const id = [...now, at[k] + rest].join(); next.set(id, (next.get(id) ?? 0) + ways); } return; }
        for (let d = 0; d <= Math.min(rest, steps - at[k]); d += 1) give(k + 1, rest - d, [...now, at[k] + d]);
      }(0, add, []));
    }
    states = next;
  }
  return sum([...states.values()]);
}
/** The mean read at trials counted from each learner's own jump; a learner without a record there is left out, null if nobody has one. */
export const alignedMean = (jumps, offsets, last = 10) => offsets.map((d) => { const seen = jumps.filter((j) => j + d >= 0 && j + d <= last); return seen.length ? sum(seen.map((j) => jumped(j, j + d))) / seen.length : null; });

// ---- 3. the machine whose mean says nothing ------------------------------------------------------------------------------------------
export const MACHINE = Object.freeze({ alpha: 1, beta: 1, u: 0.3, tau: 0.5, w: 0.5, W: 2, receivers: 4, pulse: 0.4, size: 1, wait: 40, listen: 8, h: 0.02, a0: 0, x0: 0.1, z0: 0.25 });
const pulseAt = (len, t) => (t > 0 && t < len ? Math.sin((Math.PI * t) / len) ** 2 : 0);
/**
 * N lessons (the source, then w later the first receiver), a long wait, then the source alone. Heun's method; the lag is a whole
 * number of steps. `average` is the mean output of all cells twice a unit from the test on; `peak` is the moment when the
 * receivers together answer most; `parts` are the parts at the end. divide(z) gives the parts into which the traces cut what the source sends: they add up to one.
 */
export function afterLessons(N, opts = {}) {
  const o = { ...MACHINE, divide: (z) => { const s = sum(z); return z.map((v) => v / s); }, ...opts };
  const period = o.w + o.W; const test = period * N + o.wait; const steps = Math.round((test + o.listen) / o.h); const lag = Math.round(o.tau / o.h); const every = Math.round(0.5 / o.h);
  const lesson = (t) => { const k = Math.floor(t / period); return k >= 0 && k < N ? o.size * pulseAt(o.pulse, t - k * period) : 0; };
  const rate = (t, a, x, z, sent) => { const p = o.divide(z); return [lesson(t) + o.size * pulseAt(o.pulse, t - test) - o.alpha * a, x.map((v, k) => o.beta * sent * p[k] - o.alpha * v + (k ? 0 : lesson(t - o.w))), z.map((v, k) => o.beta * sent * x[k] - o.u * v)]; };
  const source = [o.a0]; let x = range(o.receivers).map(() => o.x0); let z = range(o.receivers).map(() => o.z0); const average = []; let peak = null;
  for (let m = 0; m <= steps; m += 1) {
    const t = m * o.h; const a = source[m];
    if (t >= test - 1e-9) {
      const total = sum(x); if ((m - Math.round(test / o.h)) % every === 0) average.push((a + total) / (o.receivers + 1));
      if (t > test + o.tau && (!peak || total > peak.total)) peak = { x: [...x], total, mean: total / o.receivers, share: x[0] / total };
    }
    const now = source[Math.max(0, m - lag)]; const next = source[Math.max(0, m + 1 - lag)]; const d = rate(t, a, x, z, now);
    const e = rate(t + o.h, a + o.h * d[0], x.map((v, k) => v + o.h * d[1][k]), z.map((v, k) => v + o.h * d[2][k]), next);
    source.push(a + (o.h * (d[0] + e[0])) / 2); x = x.map((v, k) => v + (o.h * (d[1][k] + e[1][k])) / 2); z = z.map((v, k) => v + (o.h * (d[2][k] + e[2][k])) / 2);
  }
  return { average, peak, parts: o.divide(z) };
}

// ---- 4. one post watched alone ---------------------------------------------------------------------------------------------------------
/** A row of posts: the wave reaches post i at i w; a post strikes the last one if it stands `reach` steps away (never its nearest neighbour). */
export const ROW = Object.freeze({ last: 4, w: 0.6, T: 1.2, len: 0.5, reach: Object.freeze({ 2: 0.6, 3: 1, 4: 0.5 }) });
export const glow = (row, i, t) => pulseAt(row.len, t - i * row.w);
const reaches = (row) => Object.entries(row.reach).map(([k, g]) => [Number(k), g]);
/** What strikes the last post at time t: each neighbour's own glow, as it was when its blow set out. */
export const blows = (row, t) => sum(reaches(row).map(([k, g]) => g * glow(row, row.last - k, t - k * row.T)));
/** The same, written as if the last post struck itself: its own glow at other times. */
export const asIfOwn = (row, t) => sum(reaches(row).map(([k, g]) => g * glow(row, row.last, t + k * (row.w - row.T))));
/** How long after the last post's own glow each blow lands, the nearest first. Below nought it lands before. */
export const delays = (row) => reaches(row).map(([k]) => k * (row.T - row.w));
