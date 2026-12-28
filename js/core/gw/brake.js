/**
 * Two ways to brake a cell (pure). Study: docs/rebuild/grossberg-study (p1970c.A, B; p1969j.E); every value is held against the study's
 * own check (check/g01d2.mjs) by tests/gw-brake.test.mjs.
 *
 * The cell: x' = -a x - b [y - Om]+ + I(t). It speaks while x is over G. The brake cell y is driven in one of two ways:
 *   its own    y' = -g y + e [x(t - s) - G]+      (the cell itself feeds the brake; e is the strength of the feed)
 *   the side   y' = -g y + d I(t - s)             (the input feeds the brake)
 * The lag s stands here in the feed. In the paper's equations it stands between y and x; the course of x is the same, y is only read s later.
 *
 *   run({ own, I, T, h, x0, y0, ...circuit }) -> { X, Y, h } by Euler steps; I a number or a function of time
 *   spells(X, G, h) -> [{ from, to }]    the times spent over G; `to` is null when the run ends over it
 *   onset(p, I), sideAt(p, I, t), sideEnd(p, I)    the closed forms for a steady input and a start from rest: S, x(t), x at the end
 *   needed(p, I) = I - a G, given(p, I) = b (d I / g - Om)    the brake that keeps x at G, and the brake the settled side cell gives
 *   conditions(p, I) -> { steeper, higher, speaks }    b d > g; a d G > g Om; I > a G
 *   sure(p) -> the least I that passes G within the lag, before any brake can come (ours, sufficient and not necessary)
 *   sixty(), mute(level), race()    the study's random circuits
 */
const { log, exp, max, min, round, abs } = Math;
export const pos = (v) => max(v, 0);
const range = (n) => Array.from({ length: n }, (_, i) => i);
/** The generator of the study's check, so that the same circuits are drawn. */
export function random(seed) { let s = seed >>> 0; return () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; }; }
const between = (r, a, b) => a + (b - a) * r();

export function run({ own = false, I, T, h = 0.01, x0 = 0, y0 = 0, a = 1, g, b, d, e, G, Om, s }) {
  const N = round(T / h); const L = round(s / h); const X = new Float64Array(N + 1); const Y = new Float64Array(N + 1); const input = typeof I === 'function' ? I : () => I; let x = x0; let y = y0;
  for (let m = 0; m <= N; m += 1) {
    X[m] = x; Y[m] = y; const feed = m < L ? 0 : own ? e * pos(X[m - L] - G) : d * input((m - L) * h);
    const nx = x + h * (-a * x - b * pos(y - Om) + input(m * h)); y += h * (-g * y + feed); x = nx;
  }
  return { X, Y, h };
}
export function spells(X, G, h) {
  const out = []; let from = null;
  for (let m = 0; m < X.length; m += 1) { if (X[m] > G && from === null) from = m * h; else if (X[m] <= G && from !== null) { out.push({ from, to: m * h }); from = null; } }
  if (from !== null) out.push({ from, to: null }); return out;
}

// ---- a steady input, from rest, the brake fed from the side: closed forms ----------------------------------------------------------------
export const onset = (p, I) => p.s - log(1 - (p.g * p.Om) / (p.d * I)) / p.g;
export function sideAt(p, I, t) {
  const S = onset(p, I); const free = (I / p.a) * (1 - exp(-p.a * t)); if (!(t > S)) return free; const u = t - S;
  return free + (p.b / p.g) * (p.d * I - p.g * p.Om) * (-(1 - exp(-p.a * u)) / p.a + (exp(-p.g * u) - exp(-p.a * u)) / (p.a - p.g));
}
export const needed = (p, I) => I - p.a * p.G;
export const given = (p, I) => p.b * pos((p.d * I) / p.g - p.Om);
export const sideEnd = (p, I) => (I - given(p, I)) / p.a;
export const conditions = (p, I) => ({ steeper: p.b * p.d > p.g, higher: p.a * p.d * p.G > p.g * p.Om, speaks: I > p.a * p.G });
export const sure = (p) => (p.a * p.G) / (1 - exp(-p.a * p.s));

// ---- the study's random circuits ---------------------------------------------------------------------------------------------------------
/** A random circuit that meets the first two conditions (the study's own ranges). */
export function drawn(r) {
  for (;;) { const p = { a: between(r, 0.3, 3), g: between(r, 0.3, 3), b: between(r, 0.3, 4), d: between(r, 0.3, 4), G: between(r, 0.1, 1.5), Om: between(r, 0.05, 1.5), s: between(r, 0.05, 1) };
    if (p.b * p.d > 1.05 * p.g && p.a * p.d * p.G > 1.05 * p.g * p.Om && abs(p.a - p.g) > 0.05) return p; }
}
/** Sixty random circuits with their own brake, 200 units each: { p, I, X (a sample every tenth of a unit from unit 140 on), swings, silent }. */
export function sixty({ own = true } = {}) {
  const r = random(73);
  return range(60).map(() => {
    const p = { a: between(r, 0.3, 2), g: between(r, 0.3, 2), b: between(r, 0.5, 8), d: between(r, 0.5, 8), G: between(r, 0.1, 0.8), Om: between(r, 0.02, 0.5), s: between(r, 0.1, 2) }; const I = p.a * p.G * between(r, 1.1, 5);
    const { X } = run({ ...p, own, e: p.d, I, T: 200 }); const late = X.subarray(14001, 20000); let hi = -Infinity; let lo = Infinity; for (const v of late) { hi = max(hi, v); lo = min(lo, v); }
    return { p, I, X: Float32Array.from({ length: 600 }, (_, k) => X[14000 + 10 * k]), swings: hi - lo > 1e-3, silent: !(hi > p.G) };
  });
}
/** How many of 400 random circuits never reach G under a steady input of `level` times the least one (a G). */
export function mute(level, n = 400) {
  const r = random(81); let quiet = 0;
  for (let k = 0; k < n; k += 1) { const p = drawn(r); const I = level * p.a * p.G; const S = onset(p, I); let top = sideAt(p, I, S); for (let j = 0; j <= 2000; j += 1) top = max(top, sideAt(p, I, (S + 30 / min(p.a, p.g)) * (j / 2000) ** 2)); if (top <= p.G) quiet += 1; }
  return quiet;
}

// ---- two cells that brake each other ------------------------------------------------------------------------------------------------------
/** Equal inputs I to two cells from rest; each feeds a brake cell that acts on the other. By symmetry one course serves both. */
export function rivals({ I, gain, G24, G43, GE, h43, t24, t43, a = 1, b = 1, h = 0.002, T = 12 }) {
  const N = round(T / h); const L1 = round(t24 / h); const L2 = round(t43 / h); const X = new Float64Array(N); const Y = new Float64Array(N); let x = 0; let y = 0; let arrive = Infinity; let top = 0;
  for (let m = 0; m < N; m += 1) { X[m] = x; Y[m] = y; const on = m >= L2 ? h43 * pos(Y[m - L2] - G43) : 0; if (on > 0 && arrive === Infinity) arrive = m * h; const feed = m >= L1 ? gain * pos(X[m - L1] - G24) : 0; x += h * (-a * x + I - on); y += h * (-b * y + feed); top = max(top, x); }
  return { X, Y, h, arrive, rings: top > GE, free: -log(1 - GE / I) };
}
export const NET = Object.freeze({ gain: 8, G24: 0.05, G43: 0.05, GE: 0.6, h43: 20, t24: 0.05, t43: 0.05 });
/** The study's 1500 random pairs: how many get their brake in time (before the input alone would reach GE), how many of those speak all the same. */
export function race(n = 1500) {
  const r = random(21); const out = { inTime: 0, loud: 0, quiet: 0, quietLate: 0, edge: 0 };
  for (let k = 0; k < n; k += 1) { const I = between(r, 0.7, 8); const q = { gain: between(r, 1, 12), G24: between(r, 0.02, 0.5), G43: between(r, 0.02, 0.5), GE: 0.6, h43: 0.1 * 300 ** r(), t24: between(r, 0.01, 0.3), t43: between(r, 0.01, 0.3) };
    const b = rivals({ ...q, I, T: 10 }); if (abs(b.arrive - b.free) < 0.006) { out.edge += 1; continue; } const early = b.arrive < b.free; if (!b.rings) { out.quiet += 1; if (!early) out.quietLate += 1; } if (early) { out.inTime += 1; if (b.rings) out.loud += 1; } }
  return out;
}
