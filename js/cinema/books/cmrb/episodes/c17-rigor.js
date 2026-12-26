/**
 * Station c17 (book cmrb): the proofs of its casts, for the film and its five dives (docs/rebuild/cinema/02-MATTER.md, "the rigor
 * of a metaphor"). Each runs the js/core/cmrb functions the films draw with (wm, audio, gate, signal, art, c17-wm) over twenty or
 * more cases that could fail, or over a declared exhaustive domain: two independent computations that must agree (a closed form
 * against a step-by-step or RK4 run), or a direction the film shows, checked at every point of a stated grid, with a negative
 * control where a property could hold trivially.
 */
import { P } from '../../../dive-kit.js';
import { every } from '../../../episodes/ep01-parts.js';
import {
  algebraic, primacyPair, minimumAt, attention, thetaPath, general, primacySpan, storeList, readout, chunkInput, maskingInputs,
  maskingField, artwordRace, artwordWindow, phonet, habituation, microstim, rankStore, decelerationGate,
} from '../../../../core/cmrb/wm.js';
import { numberDiscrimination, espan, zeno } from '../../../../core/cmrb/audio.js';
import { rk4 } from '../../../../core/cmrb/signal.js';
import { slicing, heard, cartword, perform, primeTarget } from '../../../../core/cmrb/c17-wm.js';

const grid = (...axes) => axes.reduce((acc, ax) => acc.flatMap((c) => ax.map((v) => [...c, v])), [[]]);
const near = (a, b, tol = 1e-9) => Math.abs(a - b) <= tol;
const range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
/** All contiguous intervals [a..b] of 1..n as arrays. */
const intervals = (n) => range(1, n).flatMap((a) => range(a, n).map((b) => range(a, b)));
const bits = (k, n) => range(1, n).filter((b) => (k >> (b - 1)) & 1);
/** Appends one negative control to a run: `rejects()` is true when the same check refuses a deliberately wrong case. */
const control = (r, rejects, what) => {
  if (!r.ok) return r;
  let ok = false; try { ok = rejects() === true; } catch { ok = false; }
  return ok ? { ok: true, cases: r.cases + 1 } : { ok: false, cases: r.cases + 1, fault: `negative control accepted: ${what}` };
};
/**
 * The read-out in closed form: with f = c x and no input, a cell not held obeys dx_i/dt = x_i(Bc − A − cX), so the free cells
 * keep their ratios and their total follows the logistic law X(t) = K/(1 + (K/X0 − 1)e^{−rt}), r = Bc − A, K = r/c.
 * `keepPerformed` is the deliberately wrong variant that leaves the performed item in the total.
 */
function readoutClosed(x0, { c, A = 0.1, B = 1, hold = 1 }, keepPerformed = false) {
  const x = [...x0]; const done = x.map(() => false); const order = []; const levels = [];
  const r = B * c - A; const K = r / c;
  for (let k = 0; k < x.length; k += 1) {
    let w = -1; for (let i = 0; i < x.length; i += 1) if (!done[i] && (w < 0 || x[i] > x[w])) w = i;
    order.push(w + 1); levels.push(x[w]); done[w] = true; const lvl = x[w]; x[w] = 0;
    const X0 = x.reduce((s, v, i) => s + (done[i] ? 0 : v), 0) + (keepPerformed ? lvl : 0); if (!(X0 > 0)) continue;
    const g = K / (1 + (K / X0 - 1) * Math.exp(-r * hold)) / X0;
    for (let i = 0; i < x.length; i += 1) if (!done[i]) x[i] *= g;
  }
  return { order, levels };
}
/** The shunting store written out here and run by RK4 (signal.rk4): item i gets J_i for 0.5, then 0.5 of silence; signal f. */
function storeHere(f, J, { A = 0.1, B = 1, dt = 1e-3 } = {}) {
  const n = J.length; let x = new Float64Array(n); const out = [];
  for (let item = 0; item < n; item += 1) for (const on of [true, false]) {
    const I = J.map((v, i) => (on && i === item ? v : 0));
    x = rk4((y, o) => { let F = 0; for (let k = 0; k < n; k += 1) F += I[k] + f(y[k]); for (let i = 0; i < n; i += 1) { const e = I[i] + f(y[i]); o[i] = -A * y[i] + (B - y[i]) * e - y[i] * (F - e); } }, x, dt, Math.round(0.5 / dt));
    if (!on) out.push(Array.from(x));
  }
  return out;
}
/** Primacy span from the neighbour test u_i w_(i+1) > u_(i+1), shunts recomputed from S_k (or, wrongly, no shunt). */
function neighbourSpan(u, th, M, shunt = true) {
  const S = (k) => u[0] * th[k - 1] + M * (1 - th[k - 1]);
  let k = 1; for (; k < u.length; k += 1) { const w = shunt ? (S(k + 1) - u[k]) / S(k) : 1; if (!(u[k - 1] * w > u[k])) break; }
  return k;
}
/** The masking field's derivative written out here: dx_j/dt = −x_j + (1 − x_j)(I_j + 2 n_j f(x_j)) − x_j Σ_(k≠j) 2 n_k f(x_k). */
function maskDeriv(I, n, x) {
  const f = (v) => Math.max(0, v - 0.3) ** 2;
  return x.map((xj, j) => { let inh = 0; for (let k = 0; k < x.length; k += 1) if (k !== j) inh += 2 * n[k] * f(x[k]); return -xj + (1 - xj) * (I[j] + 2 * n[j] * f(xj)) - xj * inh; });
}
const cellCache = new Map();
/** One band cell dx/dt = −x + (1 − x)E − (1 + x)N run by RK4 from rest to t = 40 (cached by E, N). */
function cellRest(E, N) {
  const key = `${E}|${N}`; if (!cellCache.has(key)) cellCache.set(key, rk4((v, o) => { o[0] = -v[0] + (1 - v[0]) * E - (1 + v[0]) * N; }, [0], 0.01, 4000)[0]);
  return cellCache.get(key);
}
/** Bands heard when each band's cell is integrated: E = noise + expected, N = `nWhile` while an expectation is active. */
function heardRK4(bands, noise, expected, nWhile = 1) {
  const out = [];
  for (let b = 1; b <= bands; b += 1) {
    const E = (noise.includes(b) ? 1 : 0) + (expected && expected.includes(b) ? 1 : 0);
    if (cellRest(E, expected ? nWhile : 0) > 1e-9) out.push(b);
  }
  return out;
}
/** P(X_big > X_small), X ~ N(code(n), sd), by quadrature: midpoint rule on the small density against a trapezoid CDF. */
function pcQuad(a, b, sd = 0.2, code = Math.log) {
  const m1 = code(Math.min(a, b)); const m2 = code(Math.max(a, b)); const lo = m1 - 9 * sd; const hi = m2 + 9 * sd; const N = 6000; const h = (hi - lo) / N;
  const pdf = (x, m) => Math.exp(-((x - m) ** 2) / (2 * sd * sd)) / (sd * Math.sqrt(2 * Math.PI));
  let cdf = 0; let p = 0; let prev = pdf(lo, m2);
  for (let i = 1; i <= N; i += 1) { const x = lo + i * h; const cur = pdf(x, m2); p += h * pdf(x - h / 2, m1) * (1 - (cdf + (h * (prev + cur)) / 4)); cdf += (h * (prev + cur)) / 2; prev = cur; }
  return p;
}
/** null if the drawers are, for each item, ranks 1..count(item) (counted over the list), one per occurrence, rising with position. */
function drawersFault(list, r) {
  if (r.length !== list.length || r.some((e, i) => e.item !== list[i])) return 'items moved';
  if (new Set(r.map((e) => `${e.item}#${e.rank}`)).size !== list.length) return 'two occurrences in one drawer';
  for (const it of new Set(list)) {
    const ranks = r.filter((e) => e.item === it).map((e) => e.rank);
    if (ranks.join() !== range(1, list.filter((x) => x === it).length).join()) return `${it} has ranks ${ranks}`;
  }
  return null;
}

export const PROOFS = Object.freeze({
  // ------------------------------------------------------------- film c17 -------------------------------------------------
  'c17.candles': P('Competitive queuing reads largest first and releases the last: with a linear signal and the performed cell held at zero, the remaining cells keep their ratios and their total X obeys the logistic law dX/dt = X(Bc − A − cX), so every read level has a closed form. For 27 stored primacy gradients (ratios 0.5, 0.65, 0.8; 3 to 5 items; c = 2, 3, 4) the RK4 read-out (wm.readout) performs them in stored order, each read level agrees with the closed form to 1e-6, and the last item is read higher than the first. Negative control: a closed form that leaves the performed item in the total (no self-inhibition) predicts other levels, which the check catches.',
    () => {
      const check = (q, n, c, keep) => {
        const x0 = Array.from({ length: n }, (_, i) => 0.5 * q ** i); const r = readout(x0, { c, dt: 1e-3 }); const p = readoutClosed(x0, { c }, keep);
        if (r.order.join() !== range(1, n).join() || r.order.join() !== p.order.join()) return `order ${r.order} for ratio ${q}, n ${n}, c ${c}`;
        if (!r.levels.every((v, i) => near(v, p.levels[i], 1e-6))) return `levels ${r.levels} against closed form ${p.levels}`;
        return r.levels.at(-1) > r.levels[0] || `last ${r.levels.at(-1)} not above first ${r.levels[0]}`;
      };
      return control(every(grid([0.5, 0.65, 0.8], [3, 4, 5], [2, 3, 4]), ([q, n, c]) => check(q, n, c, false)),
        () => check(0.65, 4, 3, true) !== true, 'a read-out that keeps the performed item in the total');
    }),
  'c17.total': P('The store\'s total stays below B and rests at B − A/c: summing dx_i/dt over the cells gives the exact scalar law dX/dt = −A·X + (B − X)(S + c·X) (S the summed input), so for 24 lists (c = 1.5, 2, 3, 4; six items at strength 0.5, 1 or 2; A = 0.1 or 0.2) the total after every item by the full store (wm.storeList) equals the scalar law integrated apart (to 1e-9), never reaches B anywhere along the run, and, once the inputs stop above B − A/c, falls toward B − A/c.',
    () => every(grid([1.5, 2, 3, 4], [0.5, 1, 2], [0.1, 0.2]), ([c, j, A]) => {
      const B = 1; const dt = 1e-3; const J = Array(6).fill(j);
      const full = storeList({ c, J, A, B, dt }).map((x) => x.reduce((s, v) => s + v, 0));
      let X = [0]; let max = 0; const scalar = []; const tails = [];
      for (const jj of J) for (const [S, T] of [[jj, 0.5], [0, 0.5]]) {
        const start = X[0];
        X = [rk4((x, o) => { o[0] = -A * x[0] + (B - x[0]) * (S + c * x[0]); }, X, dt, Math.round(T / dt), (x) => { if (x[0] > max) max = x[0]; })[0]];
        if (S === 0) { scalar.push(X[0]); tails.push([start, X[0]]); }
      }
      const rest = B - A / c;
      for (let k = 0; k < 6; k++) if (!near(full[k], scalar[k], 1e-9)) return `item ${k + 1}: store ${full[k]} against scalar law ${scalar[k]}`;
      if (!(max < B)) return `total reached ${max} >= B`;
      for (const [a, b] of tails) if (a > rest && !(b < a && b >= rest - 1e-12)) return `after the inputs stop the total went ${a} -> ${b}, not toward ${rest}`;
      return true;
    })),
  'c17.jars': P('Mutual shunting keeps every stored ratio: with f = c·x each cell that receives no input obeys dx_i/dt = x_i(Bc − A − cX − I), a common factor, so the ratios between stored items cannot change. For 48 cases (c = 1 to 4, item strength 0.5, 1 or 2, after items 3 to 6) the ratio x₁/x₂ in the store (wm.storeList) stays at its value after item 2 to 1e-9, so do the chunk inputs\' ratio T_A/T_B (wm.chunkInput, weights 0.7/0.3 and 0.3/0.7), and an RK4 store written here agrees with wm.storeList to 1e-9. Negative control: a faster-than-linear signal f = 4x² changes the ratio, which the check catches.',
    () => {
      const zA = [0.7, 0.3]; const zB = [0.3, 0.7];
      const keeps = (p, k) => near((p[k][0] / p[k][1]) / (p[1][0] / p[1][1]), 1, 1e-9);
      const r = every(grid([1, 2, 3, 4], [0.5, 1, 2], [2, 3, 4, 5]), ([c, j, k]) => {
        const J = Array(6).fill(j); const p = storeList({ c, J, dt: 1e-3 }); const own = storeHere((v) => c * v, J);
        if (!p[k].every((v, i) => near(v, own[k][i], 1e-9))) return `c ${c}: wm.storeList and the RK4 store here differ after item ${k + 1}`;
        if (!keeps(p, k)) return `c ${c}, strength ${j}: ratio moved after item ${k + 1}`;
        const t = (x) => chunkInput(x, zA) / chunkInput(x, zB);
        return near(t(p[k].slice(0, 2)), t(p[1]), 1e-9) || `chunk ratio moved after item ${k + 1}`;
      });
      return control(r, () => !keeps(storeHere((v) => 4 * v * v, Array(6).fill(1)), 5), 'a faster-than-linear signal kept the ratio');
    }),
  'c17.cake': P('The cake sliced guest by guest equals the closed form: for w in 0.1..0.9 (nine values) and 2 to 6 guests (45 cases) the step-by-step slicing (c17-wm slicing) and wm.algebraic agree to 1e-12, the shares sum to 1, two guests are in primacy iff w > 1/2, and from three guests the smallest share is the second guest\'s iff w > 1/2 (else the first\'s).',
    () => every(grid([0.1, 0.2, 0.3, 0.4, 0.45, 0.55, 0.6, 0.7, 0.9], [2, 3, 4, 5, 6]), ([w, n]) => {
      const a = algebraic(n, w); const s = slicing(n, w);
      if (!a.every((v, i) => near(v, s[i], 1e-12))) return `slicing differs at w ${w}, n ${n}`;
      if (!near(a.reduce((x, y) => x + y, 0), 1, 1e-12)) return 'shares do not sum to 1';
      if ((a[0] > a[1]) !== (w > 0.5) || primacyPair(w) !== (w > 0.5)) return `primacy wrong at w ${w}`;
      if (n >= 3 && minimumAt(a) !== (w > 0.5 ? 2 : 1)) return `minimum at ${minimumAt(a)} for w ${w}, n ${n}`;
      return true;
    })),
  'c17.spans': P('Top-down support lengthens the primacy run: since x_i(j)/x_(i+1)(j) = u_i·w_(i+1)/u_(i+1) whatever j, the primacy span is the first item i where the neighbour test u_i·w_(i+1) > u_(i+1) fails, with the shunts w_k = (S_k − u_k)/S_(k−1) recomputed here from S_k = u₁θ_k + M(1 − θ_k). For 24 cases (u_∞ 0.1 to 0.3, φ 0.7 to 0.9, θ ratio 0.5 or 0.6, M = 3) that span equals wm.primacySpan (which builds every stored pattern), the span with support γ = 0.25 over the first seven items is never shorter, and our worked case gives four and seven. Negative control: a neighbour test without the shunt (u_i > u_(i+1)) gives another span, which the check catches.',
    () => {
      const cases = grid([0.1, 0.2, 0.3], [0.7, 0.8, 0.9], [0.5, 0.6]).concat(grid([0.15, 0.25], [0.75, 0.85], [0.6]).slice(0, 6));
      const runs = cases.map(([uInf, phi, rr]) => () => {
        const u = attention({ u1: 1, uInf, phi }, 12); const th = thetaPath(rr, 12);
        const bu = primacySpan(u, th, 3); const td = primacySpan(u, th, 3, { gamma: 0.25, cover: 7 });
        if (td < bu) return `support shortened the span at u∞ ${uInf}, φ ${phi}`;
        return neighbourSpan(u, th, 3) === bu || `span ${bu} but the neighbour test fails at ${neighbourSpan(u, th, 3)}`;
      });
      const worked = () => { const u = attention({ u1: 1, uInf: 0.2, phi: 0.8 }, 12); const th = thetaPath(0.6, 12); return (primacySpan(u, th, 3) === 4 && primacySpan(u, th, 3, { gamma: 0.25, cover: 7 }) === 7) || 'worked case not 4 and 7'; };
      return control(every([...runs, worked], (f) => f()), () => { const u = attention({ u1: 1, uInf: 0.2, phi: 0.8 }, 12); return neighbourSpan(u, thetaPath(0.6, 12), 3, false) !== primacySpan(u, thetaPath(0.6, 12), 3); }, 'the unshunted neighbour test');
    }),
  'c17.bowls': P('In a masking field whose inhibition scales with size the longest full chunk wins: for 11 size triples (two to nine letters) with every chunk fully matched, wm.maskingField settles with the largest chunk highest, 0.05 above the others, at a true rest of the field\'s equation (every derivative, recomputed here from dx_j/dt = −x_j + (1 − x_j)(I_j + 2n_j f(x_j)) − x_j Σ 2n_k f(x_k), f(v) = max(0, v − 0.3)², below 1e-6); and after M-Y alone (inputs 1, 0, 1/3) MY leads. Negative control: size-blind inhibition (every size 2) gives no winner, which the check catches.',
    () => {
      const sizes = [[2, 4, 6], [2, 3, 6], [3, 4, 5], [2, 4, 8], [2, 5, 9], [3, 5, 7], [2, 3, 4], [4, 5, 6], [2, 6, 7], [3, 6, 9], [2, 4, 5]];
      const wins = (n) => { const x = maskingField([1, 1, 1], n, { dt: 0.01, T: 50 }); return (x[2] > x[1] + 0.05 && x[2] > x[0] + 0.05) || `sizes ${n}: ${x.map((v) => v.toFixed(3))}`; };
      const runs = sizes.flatMap((n) => [() => wins(n), () => {
        const x = maskingField([1, 1, 1], n, { dt: 0.01, T: 50 }); const d = maskDeriv([1, 1, 1], n, x);
        return d.every((v) => Math.abs(v) < 1e-6) || `sizes ${n}: not at rest (${d})`;
      }]);
      const my = () => { const x = maskingField([1, 0, 1 / 3], [2, 4, 6], { dt: 0.01, T: 50 }); return (x[0] > x[2] && x[0] > x[1]) || 'MY does not lead after M-Y'; };
      return control(every([...runs, my], (f) => f()), () => wins([2, 2, 2]) !== true, 'size-blind inhibition picked a winner');
    }),
  'c17.stencil': P('Restoration selects and never invents, over every contiguous expected sound and every contiguous noise (or silence) on ten bands, and over every noise with no expectation: each band cell is settled by integrating dx/dt = −x + (1 − x)E − (1 + x)N with RK4 (E = noise + expected, N = 1 while an expectation is active), and the bands c17-wm heard() reports are exactly the bands whose integrated cell ends above zero, which are the bands both expected and present (all the noise when nothing is expected), and nothing from silence. Negative control: a rule without the expectation\'s off-surround (N = 0) hears expected bands in silence, which the check catches.',
    () => {
      const E = intervals(10); const Ns = [[], ...intervals(10)]; let cases = 0;
      for (const e of [null, ...E]) for (const nz of Ns) {
        cases += 1; const got = heard(10, { noise: nz, expected: e }).join(); const want = (e ? e.filter((b) => nz.includes(b)) : nz).join();
        if (got !== want || heardRK4(10, nz, e).join() !== want) return { ok: false, cases, fault: `expected ${e}, noise ${nz}: heard ${got}, integrated ${heardRK4(10, nz, e)}, want ${want}` };
      }
      return control({ ok: true, cases }, () => heardRK4(10, [], [4, 5, 6], 0).length > 0, 'no off-surround and nothing heard from silence');
    }, { cases: 56 * 56 + 1, domain: 'every contiguous expected band set (55) or none × every contiguous noise band set or silence (56) on 10 bands, plus one negative control' }),
  'c17.runner': P('Our cARTWORD toy restores in order what the later item picks, over every three-slot input /a/ x /b/ with a, b in 1..6 and x noise, silence or the item 1..6 (8 × 36 = 288): with learned lists 123, 145 and 246, a list fitting both ends wins and noise is heard as its middle, silence stays a gap, a real middle item is heard only if the winning list expects it, and nothing is restored when no list fits.',
    () => {
      const lists = ['123', '145', '246']; let cases = 0;
      for (const a of range(1, 6)) for (const b of range(1, 6)) for (const x of ['noise', 'silence', ...range(1, 6).map(String)]) {
        cases += 1; const seq = [String(a), x, String(b)]; const r = cartword(seq, lists);
        const fit = lists.filter((c) => c[0] === seq[0] && c[2] === seq[2] && (x === 'noise' || x === 'silence' || c[1] === x));
        const want = fit.length ? fit[0] : null;
        if (r.chunk !== want) return { ok: false, cases, fault: `${seq}: chunk ${r.chunk}, want ${want}` };
        const mid = x === 'silence' ? null : x === 'noise' ? (want ? want[1] : 'noise') : want ? (want[1] === x ? x : null) : x;
        if (r.heard[1] !== mid) return { ok: false, cases, fault: `${seq}: middle heard ${r.heard[1]}, want ${mid}` };
      }
      return { ok: true, cases };
    }, { cases: 288, domain: 'every /a/ x /b/ with a, b in 1..6 and x in {noise, silence, 1..6}, lists 123, 145, 246' }),

  // ------------------------------------------------------------- dive c17d1: numbers ---------------------------------------
  'c17d1.numbers-come': P('Weber-law numbers: n is coded by a Gaussian on ln n (sd 0.2). For 24 pairs, the proportion correct of audio.numberDiscrimination agrees to 1e-5 with P(X_b > X_a) found here by numerical quadrature of the two densities, the quadrature gives the same value for the pair scaled by 2 and by 3 (the ratio alone matters), and of two pairs that differ by one the larger pair is always the harder. Negative control: a code linear in n (sd 0.5) is not scale-free, which the check catches.',
    () => {
      const r = every([...range(2, 13).map((n) => [n, n + 1]), [2, 4], [3, 5], [2, 5], [3, 7], [2, 9], [4, 9], [5, 8], [3, 8], [6, 9], [4, 7], [5, 9], [2, 7]], ([a, b]) => {
        const p = numberDiscrimination(a, b).pc; const q = pcQuad(a, b);
        if (!near(p, q, 1e-5)) return `${a}:${b}: ${p} against quadrature ${q}`;
        if (!near(pcQuad(2 * a, 2 * b), q, 1e-5) || !near(pcQuad(3 * a, 3 * b), q, 1e-5)) return `ratio ${a}:${b} is not scale-free`;
        return numberDiscrimination(a + 1, b + 1).pc < p || `(${a + 1}, ${b + 1}) is not harder than (${a}, ${b})`;
      });
      return control(r, () => !near(pcQuad(2, 3, 0.5, (n) => n), pcQuad(4, 6, 0.5, (n) => n), 1e-5), 'a linear code passed as scale-free');
    }),
  'c17d1.place-value': P('Place value as What-to-Where fusion, over every digit word and place word (9 × 4 = 36): on a 9 × 4 strip map fed by the digit word along its strip and the place word along its stream, exactly one tray receives both inputs, and decoding that tray with the place table written here (none 1, -ty 10, hundred 100, thousand 1000) gives audio.espan\'s value, strip and stream. Negative control: a map that ignores the place word decodes seven hundred as 7, which the check catches.',
    () => {
      const D = ['one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine']; const Pl = [null, 'ty', 'hundred', 'thousand']; const MULT = [1, 10, 100, 1000];
      const fuse = (di, pi) => { const trays = []; for (let s = 0; s < 9; s += 1) for (let t = 0; t < 4; t += 1) if ((s === di ? 1 : 0) + (t === pi ? 1 : 0) === 2) trays.push([s, t]); return trays; };
      const ok = (d, p, trays) => { const r = espan(p ? [d, p] : [d]); return trays.length === 1 && r.value === (trays[0][0] + 1) * MULT[trays[0][1]] && r.strip === trays[0][0] + 1 && r.stream === trays[0][1]; };
      let cases = 0;
      for (const [di, d] of D.entries()) for (const [pi, p] of Pl.entries()) { cases += 1; if (!ok(d, p, fuse(di, pi))) return { ok: false, cases, fault: `${d} ${p}` }; }
      return control({ ok: true, cases }, () => !ok('seven', 'hundred', fuse(6, 0)), 'a map blind to the place word');
    }, { cases: 37, domain: 'every digit word one..nine × place word (none, ty, hundred, thousand), plus one negative control' }),
  'c17d1.zeno': P('Zeno\'s halves: for n = 1 to 30 the closed form 1 − 2^−n (audio.zeno) equals the sum of n halvings added one by one, stays below 1, and what remains halves with every step.',
    () => every(range(1, 30), (n) => {
      let s = 0; let step = 0.5; for (let k = 0; k < n; k += 1) { s += step; step /= 2; }
      if (!near(zeno(n), s, 1e-15)) return `n ${n}: ${zeno(n)} vs ${s}`;
      const before = n === 1 ? 1 : 1 - zeno(n - 1);
      return (zeno(n) < 1 && near((1 - zeno(n)) / before, 0.5, 1e-9)) || `n ${n}`;
    })),

  // ------------------------------------------------------------- dive c17d2 ------------------------------------------------
  'c17d2.evidence-item': P('The last rope swings hardest: for 24 stored primacy gradients (first item 0.4 to 0.6, ratios 0.4 to 0.7, four items, c = 4) the self-inhibiting read-out performs them in order and the last item is read at the highest level of all, above every earlier read level.',
    () => every(grid([0.4, 0.5, 0.6], [0.4, 0.5, 0.6, 0.7], [3, 4]), ([a, q, c]) => {
      const x0 = Array.from({ length: 4 }, (_, i) => a * q ** i); const r = readout(x0, { c, dt: 1e-3 });
      if (r.order.join() !== '1,2,3,4') return `order ${r.order}`;
      return r.levels.slice(0, 3).every((v) => v < r.levels[3]) || `levels ${r.levels.map((v) => v.toFixed(3))}`;
    })),
  'c17d2.item-order': P('Item-Order-Rank, over every list of four from three items (3^4 = 81): the drawers rankStore fills are exactly, for each item, ranks 1 to the number of times the item occurs (counted over the whole list), each occurrence in its own drawer, ranks rising with position for a repeated item, and a list without repeats uses rank 1 only. Negative control: a store without ranks puts the two A of AABC in one drawer, which the check catches.',
    () => {
      const L = ['A', 'B', 'C']; let cases = 0;
      for (let k = 0; k < 81; k += 1) { cases += 1; const list = [0, 1, 2, 3].map((p) => L[Math.floor(k / 3 ** p) % 3]); const bad = drawersFault(list, rankStore(list)); if (bad) return { ok: false, cases, fault: `${list}: ${bad}` }; }
      return control({ ok: true, cases }, () => drawersFault(['A', 'A', 'B', 'C'], ['A', 'A', 'B', 'C'].map((item, i) => ({ item, rank: 1, position: i + 1 }))) !== null, 'a rankless store');
    }, { cases: 82, domain: 'every list of four drawn from A, B, C, plus one negative control' }),
  'c17d2.listelos-telos': P('Habituated gates reorder saccades but never move targets: for 27 gate settings (each of three gates 0.3, 0.6, 0.9) over stored activities 0.5, 0.3, 0.2, the order wm.microstim gives equals the order in which the competitive-queuing read-out (wm.readout, RK4 with self-inhibition, c = 3) performs the gated activities, every stored target is visited once, and equal gates keep the stored order. Negative control: reading the ungated store with gates 0.3, 0.9, 0.9 gives the stored order, not the gated one, which the check catches.',
    () => {
      const s = [0.5, 0.3, 0.2];
      const r = every(grid([0.3, 0.6, 0.9], [0.3, 0.6, 0.9], [0.3, 0.6, 0.9]), (g) => {
        const m = microstim(s, g); const q = readout(m.outputs, { c: 3, dt: 1e-3 }).order;
        if (m.order.join() !== q.join()) return `gates ${g}: ${m.order}, read-out ${q}`;
        if ([...m.order].sort().join() !== '1,2,3') return 'a target was lost';
        return (g[0] !== g[1] || g[1] !== g[2] || m.order.join() === '1,2,3') || 'equal gates changed the order';
      });
      return control(r, () => readout(s, { c: 3, dt: 1e-3 }).order.join() !== microstim(s, [0.3, 0.9, 0.9]).order.join(), 'the ungated store read in the gated order');
    }),

  // ------------------------------------------------------------- dive c17d3 ------------------------------------------------
  'c17d3.gray-chip': P('The inverted U of the habituation race: Newton\'s method on GREAT − GRAY finds the same lower window edge (24 ms) as wm.artwordWindow\'s bisection to 1e-6, and the upper edge is where m = e^(−s/300) halves, 300 ln 2; at every silence 0 to 300 ms in steps of 10 (31 cases) GREAT wins exactly inside that window, the item trace m and the GRAY gate y agree with an RK4 integration of dm/ds = −m/300 and dy/ds = −(y − 0.4)/150 from 1 and 1, and the fricative counts only while m > 0.5. Negative control: a window whose lower edge is 20 ms late is caught at 30 ms.',
    () => {
      const [lo, hi] = artwordWindow(); const gap = (s) => { const r = artwordRace(s); return 0.75 * r.m + 0.15 - r.gray; };
      let s0 = 60; for (let k = 0; k < 50; k += 1) s0 -= gap(s0) / ((gap(s0 + 1e-6) - gap(s0 - 1e-6)) / 2e-6);
      if (!near(s0, lo, 1e-6) || !near(hi, 300 * Math.LN2, 1e-9)) return { ok: false, cases: 0, fault: `window ${lo}, ${hi}; Newton ${s0}` };
      const inside = (s, a) => (artwordRace(s).winner === 'GREAT') === (s > a && s < hi);
      const r = every(range(0, 30).map((k) => 10 * k), (s) => {
        if (!inside(s, s0)) return `silence ${s}: ${artwordRace(s).winner}`;
        const r1 = artwordRace(s); const [m, y] = rk4((v, o) => { o[0] = -v[0] / 300; o[1] = -(v[1] - 0.4) / 150; }, [1, 1], 1, s);
        if (!near(r1.m, m, 1e-9) || !near(r1.y, y, 1e-9)) return `silence ${s}: m ${r1.m}, y ${r1.y} against RK4 ${m}, ${y}`;
        return ((r1.great !== null) === (r1.m > 0.5)) || `fricative counted at m ${r1.m}`;
      });
      return control(r, () => !inside(30, s0 + 20), 'a window 20 ms late');
    }),
  'c17d3.sustained-transient': P('PHONET\'s transient gain makes the sustained store rate invariant: for 24 settings (k 1 to 3, I 0.25 to 1, duration 25 to 400 ms) the sustained level reached by integrating ds/dt = g·I over the sound with RK4 (1 ms steps) agrees with wm.phonet and equals k·I whatever the duration when g = k/d, while with a fixed gain the integrated level doubles, so T/S halves, when the duration doubles. Negative control: a gain fixed at k/25 (no adaptation to duration) changes the level between 25 and 50 ms, which the check catches.',
    () => {
      const level = (g, I, d) => rk4((v, o) => { o[0] = g * I; }, [0], 1, d)[0];
      const r = every(grid([1, 2, 3], [0.25, 1], [25, 50, 200, 400]), ([k, I, d]) => {
        const s = level(k / d, I, d); const p = phonet({ k, I, d });
        if (!near(s, p.s, 1e-9) || !near(s, k * I, 1e-9)) return `s ${s}, phonet ${p.s} at d ${d}`;
        const a = phonet({ I, d, fixedGain: 0.01 }); const sa = level(0.01, I, d); const sb = level(0.01, I, 2 * d);
        return (near(sa, a.s, 1e-9) && near(sb / sa, 2, 1e-9)) || 'fixed gain not proportional';
      });
      return control(r, () => !near(level(2 / 25, 1, 25), level(2 / 25, 1, 50), 1e-9), 'a gain blind to duration');
    }),
  'c17d3.artphone-rate': P('The habituative gate dy/dt = A(B − y) − S·y settles at y* = AB/(A + S): for 24 settings (A 0.5 to 2, B 1, S 0 to 9) an RK4 run (signal.rk4) from y = B ends within 1e-6 of the closed form (wm.habituation), the gate falls as S rises, and the gated output S·y* rises.',
    () => every(grid([0.5, 1, 2], [0, 0.5, 1, 2, 3, 4, 6, 9]), ([A, S]) => {
      const B = 1; const run = rk4((y, out) => { out[0] = A * (B - y[0]) - S * y[0]; }, [B], 0.01, 3000);
      const yEnd = run[0]; const h = habituation(S, { A, B });
      if (!near(yEnd, h.y, 1e-6)) return `A ${A}, S ${S}: RK4 ${yEnd} vs ${h.y}`;
      const h2 = habituation(S + 1, { A, B }); return (h2.y < h.y && h2.T > h.T) || `monotone at S ${S}`;
    })),

  // ------------------------------------------------------------- dive c17d4 ------------------------------------------------
  'c17d4.lexical-decision': P('Our two-chunk toy of a masked prime: for residues 0.65 to 0.99 (twenty values) the target word\'s list chunk settles highest after a related prime, lower after a neutral one, lowest after an unrelated one (wm.maskingField), so masked word errors rise R < N < U.',
    () => every(Array.from({ length: 20 }, (_, i) => 0.65 + (i * 0.34) / 19), (p) => {
      const [R, N, U] = ['R', 'N', 'U'].map((k) => primeTarget(k, p).target);
      return (R > N && N > U) || `residue ${p}: ${R} ${N} ${U}`;
    })),
  'c17d4.list-parse': P('The slow bucket overtakes the fast one only as the flow falls: for twenty movement durations 1 to 8 the gate B − A of two leaky integrators (a = 10, b = 2) opens after the velocity peak T/2 and before T + 1, and the release comes ever earlier as a fraction of the movement.',
    () => { let prev = Infinity; return every(Array.from({ length: 20 }, (_, i) => 1 + (7 * i) / 19), (T) => {
      const g = decelerationGate(T, { a: 10, b: 2, dt: 1e-3 }); const fr = g.openAt / T;
      if (!(g.openAt > T / 2 && g.openAt < T + 1)) return `T ${T}: opens at ${g.openAt}`;
      if (!(fr < prev + 1e-9)) return `T ${T}: fraction ${fr} after ${prev}`;
      prev = fr; return true;
    }); }),
  'c17d4.factorization-order': P('Order and rhythm factorize: for 24 performances (four stored gradients, three rhythms, GO 1 or 2) the order c17-wm perform() gives is the order the competitive-queuing read-out (wm.readout, RK4 with self-inhibition) performs the gradient, whatever the rhythm and speed; each duration equals the time a GO-driven timer dτ/dt = GO, integrated with RK4 here, takes to reach the item\'s rhythm value; and doubling GO halves the whole song. Negative control: durations that grow with GO (rhythm × GO) are caught.',
    () => {
      const timer = (target, go) => { let t = 0; let tau = 0; const dt = 1e-3; while (tau < target) { const next = rk4((v, o) => { o[0] = go; }, [tau], dt, 1)[0]; if (next >= target) return t + (dt * (target - tau)) / (next - tau); tau = next; t += dt; } return t; };
      const fits = (p, rh, go) => p.durations.every((d, i) => near(d, timer(rh[i], go), 1e-9));
      const r = every(grid([[0.4, 0.3, 0.2, 0.1], [0.1, 0.2, 0.3, 0.4], [0.3, 0.1, 0.4, 0.2], [0.25, 0.4, 0.15, 0.2]], [[1, 2, 1, 2], [2, 1, 2, 1], [1, 1, 3, 1]], [1, 2]), ([lv, rh, go]) => {
        const p = perform(lv, rh, go); const q = perform(lv, rh, 2 * go);
        if (p.order.join() !== readout(lv, { c: 3, dt: 1e-3 }).order.join()) return `order ${p.order} against the read-out`;
        if (!fits(p, rh, go)) return `durations ${p.durations} against the timer`;
        return near(q.total * 2, p.total, 1e-12) || 'GO does not scale the song';
      });
      return control(r, () => !fits({ durations: [1, 2, 1, 2].map((x) => x * 2) }, [1, 2, 1, 2], 2), 'durations that grow with GO');
    }),

  // ------------------------------------------------------------- dive c17d5 ------------------------------------------------
  'c17d5.conscious-present': P('A restored sound holds only the expected frequencies the noise contains, over every noise spectrum on ten bands (2^10 = 1024) against an /s/ expected on bands 4 to 8: the bands c17-wm heard() reports are exactly the bands whose cell, integrated by RK4 from dx/dt = −x + (1 − x)E − (1 + x)N, ends above zero, and those are the expected bands present, so a thinner noise gives a thinner sound and silence gives none. Negative control: a rule without the expectation\'s off-surround hears the /s/ in silence, which the check catches.',
    () => {
      const e = [4, 5, 6, 7, 8]; let cases = 0;
      for (let k = 0; k < 1024; k += 1) {
        cases += 1; const nz = bits(k, 10); const got = heard(10, { noise: nz, expected: e }).join(); const want = e.filter((b) => nz.includes(b)).join();
        if (got !== want || heardRK4(10, nz, e).join() !== want) return { ok: false, cases, fault: `noise ${nz}: heard ${got}` };
      }
      return control({ ok: true, cases }, () => heardRK4(10, [], e, 0).length > 0, 'no off-surround and silence stayed silent');
    }, { cases: 1025, domain: 'every subset of 10 noise bands, expected /s/ on bands 4 to 8, plus one negative control' }),
  'c17d5.item-chunks': P('A longer chunk wins only on full evidence: for 22 pairs of nested chunks (short 2 to 5 letters, long 3 to 9), once only the short chunk\'s letters are heard the short chunk leads, and once all the long chunk\'s letters are heard the long chunk leads (wm.maskingInputs into wm.maskingField with size-scaled inhibition).',
    () => every(grid([2, 3, 4, 5], [1, 2, 3, 4, 5, 6, 7]).map(([a, d]) => [a, a + d]).filter(([, b]) => b <= 9), ([a, b]) => {
      const L = 'abcdefghi'; const short = L.slice(0, a); const long = L.slice(0, b);
      const f1 = maskingInputs(short, { s: short, l: long }); const f2 = maskingInputs(long, { s: short, l: long });
      const x1 = maskingField([f1.s, f1.l], [a, b], { dt: 0.01, T: 50 }); const x2 = maskingField([f2.s, f2.l], [a, b], { dt: 0.01, T: 50 });
      return (x1[0] > x1[1] && x2[1] > x2[0]) || `(${a}, ${b}): partial ${x1.map((v) => v.toFixed(3))}, full ${x2.map((v) => v.toFixed(3))}`;
    })),
  'c17d5.three-levels': P('Three IOR levels store sentences with repeats: for every sequence of three words from DOG, EATS, CAT (27) the drawers rankStore fills are exactly, for each word, ranks 1 to its number of occurrences (counted over the sentence), each occurrence in its own drawer, so reading the (word, rank) cells in order gives the sentence back; DOG EATS DOG puts DOG at ranks 1 and 2. Negative control: a rankless store puts both DOGs of DOG EATS DOG in one drawer, which the check catches.',
    () => {
      const Wd = ['DOG', 'EATS', 'CAT']; let cases = 0;
      for (let k = 0; k < 27; k += 1) {
        cases += 1; const s = [0, 1, 2].map((p) => Wd[Math.floor(k / 3 ** p) % 3]); const r = rankStore(s);
        const bad = drawersFault(s, r) ?? (r.map((e) => e.item).join(' ') !== s.join(' ') ? 'sentence not read back' : null);
        if (bad) return { ok: false, cases, fault: `${s.join(' ')}: ${bad}` };
      }
      if (rankStore(['DOG', 'EATS', 'DOG'])[2].rank !== 2) return { ok: false, cases, fault: 'DOG EATS DOG' };
      return control({ ok: true, cases }, () => drawersFault(['DOG', 'EATS', 'DOG'], ['DOG', 'EATS', 'DOG'].map((item, i) => ({ item, rank: 1, position: i + 1 }))) !== null, 'a rankless store');
    }, { cases: 28, domain: 'every sentence of three words drawn from DOG, EATS, CAT, plus one negative control' }),
});
