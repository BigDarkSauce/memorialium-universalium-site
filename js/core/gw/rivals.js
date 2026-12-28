/**
 * Three rivals in a ring (May and Leonard 1975; Grossberg 1978, 1980; study docs/rebuild/grossberg-study/20-WAVE2-SYNTHESIS.md section 6.2; film w16).
 *   x1' = x1 (1 - x1 - al x2 - be x3),  x2' = x2 (1 - be x1 - x2 - al x3),  x3' = x3 (1 - al x1 - be x2 - x3),   al < 1 < be
 * so 1 beats 2, 2 beats 3 and 3 beats 1. Sizes fall to one part in 10^50 and below, so the law is run on LOGARITHMS, where no size is ever rounded
 * to nought. Rivals are numbered 0, 1, 2 here and 1, 2, 3 on the screen. The leader is the largest rival. Pure.
 */
export const LAW = Object.freeze({ al: 0.5, be: 2 });
export const ring = ({ al, be } = LAW) => [[1, al, be], [be, 1, al], [al, be, 1]];
/** The one that rival i covers, and the one that covers it. */
export const coveredBy = (i) => (i + 1) % 3;
export const covererOf = (i) => (i + 2) % 3;

/** A screw q on rival 0 alone: q times the whole sum that holds it back, its own size included. With q x0 in place of x0 (the size as a part of
 *  what it fills alone) the weights become these; the two forms are one law. */
export const screwed = (q, law = LAW) => { const N = ring(law); return [[1, q * N[0][1], q * N[0][2]], [N[1][0] / q, 1, N[1][2]], [N[2][0] / q, N[2][1], 1]]; };

/** Growth of each rival per unit of itself at sizes x. */
export const rates = (x, N = ring()) => N.map((row) => 1 - row.reduce((s, w, k) => s + w * x[k], 0));
/** The rate of a rival still tiny beside a leader that fills the stone alone (size 1). */
export const edgeRate = (leader, other, N = ring()) => 1 - N[other][leader];
/** Who leads after `leader`: of the rivals that grow at its edge, the one that grows fastest from equal small patches; -1 if none does. */
export function successor(leader, N = ring()) {
  let best = -1; let r = 0;
  for (let i = 0; i < 3; i += 1) if (i !== leader) { const g = edgeRate(leader, i, N); if (g > r) { r = g; best = i; } }
  return best;
}
export const factor = ({ al, be } = LAW) => (be - 1) / (1 - al);
const top = (y) => (y[0] >= y[1] ? (y[0] >= y[2] ? 0 : 2) : y[1] >= y[2] ? 1 : 2);

/**
 * A run by the classical fourth-order rule on y = ln x, in steps h. Keeps every `keep`-th state.
 * -> { times, logs, turns: [{ t, from, to }], leaders, reigns (lengths between turns), at(t) -> sizes, logAt(t) -> logarithms, end }
 */
export function run(start, T, { N = ring(), h = 0.02, keep = 5 } = {}) {
  const n = start.length; const f = (y) => { const x = y.map(Math.exp); return N.map((row) => { let s = 1; for (let k = 0; k < n; k += 1) s -= row[k] * x[k]; return s; }); };
  const add = (y, k, c) => y.map((v, i) => v + c * k[i]); const lead = n === 3 ? top : (y) => (y[0] >= y[1] ? 0 : 1);
  const steps = Math.ceil(T / h - 1e-9); let y = start.map(Math.log); let who = lead(y); const logs = [y]; const turns = [];
  for (let j = 1; j <= steps; j += 1) {
    const a = f(y); const b = f(add(y, a, h / 2)); const c = f(add(y, b, h / 2)); const d = f(add(y, c, h));
    const next = y.map((v, i) => v + (h / 6) * (a[i] + 2 * b[i] + 2 * c[i] + d[i])); const now = lead(next);
    if (now !== who) { const g0 = y[now] - y[who]; const g1 = next[now] - next[who]; turns.push(Object.freeze({ t: (j - 1 + g0 / (g0 - g1)) * h, from: who, to: now })); who = now; }
    y = next; if (j % keep === 0) logs.push(y);
  }
  const dt = h * keep; const logAt = (t) => { const u = Math.max(0, Math.min(logs.length - 1, t / dt)); const k = Math.min(logs.length - 2, Math.floor(u)); return logs[k].map((v, i) => v + (u - k) * (logs[k + 1][i] - v)); };
  return Object.freeze({ start: Object.freeze([...start]), T, dt, logs, turns: Object.freeze(turns), leaders: Object.freeze([lead(logs[0]), ...turns.map((q) => q.to)]), reigns: Object.freeze(turns.slice(1).map((q, i) => q.t - turns[i].t)), logAt, at: (t) => logAt(t).map(Math.exp), end: Object.freeze(y.map(Math.exp)) });
}

/** The second reading of the same run: the plain law by the midpoint rule with steps that shrink where the sizes move fast. Good while no size is lost to rounding. */
export function plainRun(start, T, { N = ring(), h = 0.0025 } = {}) {
  let x = [...start]; const f = (v) => rates(v, N).map((r, i) => r * v[i]);
  for (let j = 0; j < Math.round(T / h); j += 1) { const a = f(x); const m = x.map((v, i) => v + (h / 2) * a[i]); const b = f(m); x = x.map((v, i) => v + h * b[i]); }
  return x;
}
