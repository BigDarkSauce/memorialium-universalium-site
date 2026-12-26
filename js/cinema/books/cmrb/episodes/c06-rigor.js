/**
 * Film c06 (book cmrb): the proofs of its cast (docs/rebuild/cinema/02-MATTER.md, "the rigor of a metaphor"). Each runs the
 * same js/core/cmrb functions the film draws with (filling, shunting, c06-surface, through ./c06-values.js and the sets) over
 * twenty or more cases that could fail, and checks them against a second, independent computation: a conjugate-gradient
 * solve of the filling-in law on the display's own graph, an RK4 run of the shunting cells, or a closed form derived by hand.
 * Each proof ends with one negative control: a deliberately wrong variant that the same check must refuse.
 */
import { P } from '../../../dive-kit.js';
import { every } from '../../../episodes/ep01-parts.js';
import { mill, permeability, steady, rate, diffuse, compartmentMean, coceToy, borderRatio, koffkaBenussi, kanizsaMinguzzi } from '../../../../core/cmrb/filling.js';
import { equilibrium, uncoupled, reflectanceShare } from '../../../../core/cmrb/shunting.js';
import { rk4 } from '../../../../core/cmrb/learn.js';
import { yarbus, YARBUS_N, YARBUS_DISK_EDGES, balanceReading, diskAnnulus } from '../../../../core/cmrb/c06-surface.js';

const grid = (...axes) => axes.reduce((acc, ax) => acc.flatMap((c) => ax.map((v) => [...c, v])), [[]]);
const near = (a, b, tol) => Math.abs(a - b) <= tol;
const mean = (xs) => xs.reduce((a, b) => a + b, 0) / xs.length;

/** Appends one negative control to a run: `rejects()` is true when the same check refuses a deliberately wrong case. */
const control = (r, rejects, what) => {
  if (!r.ok) return r;
  let ok = false; try { ok = rejects() === true; } catch { ok = false; }
  return ok ? { ok: true, cases: r.cases + 1 } : { ok: false, cases: r.cases + 1, fault: `negative control accepted: ${what}` };
};

/**
 * The filling-in law's steady state on any graph, (D·I + L) S = X with L the weighted graph Laplacian, by conjugate gradients:
 * an independent route to the levels (filling.js solves lines by the Thomas algorithm and sums sources for compartment means).
 * @param {number} n @param {[number, number, number][]} edges [i, j, permeability] @param {ArrayLike<number>} X @param {number} D
 */
function cgSteady(n, edges, X, D) {
  const mul = (v) => { const o = new Float64Array(n); for (let i = 0; i < n; i += 1) o[i] = D * v[i]; for (const [i, j, w] of edges) { const d = w * (v[i] - v[j]); o[i] += d; o[j] -= d; } return o; };
  const x = new Float64Array(n); const r = Float64Array.from(X); const p = Float64Array.from(r);
  let rr = r.reduce((s, v) => s + v * v, 0); const stop = 1e-26 * Math.max(rr, 1e-30);
  for (let k = 0; k < 20 * n && rr > stop; k += 1) {
    const Ap = mul(p); const a = rr / p.reduce((s, v, i) => s + v * Ap[i], 0);
    for (let i = 0; i < n; i += 1) { x[i] += a * p[i]; r[i] -= a * Ap[i]; }
    const rn = r.reduce((s, v) => s + v * v, 0); const b = rn / rr; rr = rn;
    for (let i = 0; i < n; i += 1) p[i] = r[i] + b * p[i];
  }
  return x;
}

/**
 * Yarbus's display as a graph [ours, after c06-surface's line]: line links inside each region, plus the links the line cuts that
 * the picture keeps (the background goes round each rectangle, each rectangle round its disk). Before stabilization every region
 * edge is a wall; after it only the disks' rims are, so the background and both rectangles form one connected region.
 */
function yarbusGraph(region, after) {
  const e = [];
  if (!after) {
    for (let i = 0; i + 1 < YARBUS_N; i += 1) if (region[i] === region[i + 1]) e.push([i, i + 1, 1]);
    e.push([11, 36, 1], [59, 84, 1], [19, 28, 1], [67, 76, 1]);
  } else {
    for (let i = 0; i + 1 < YARBUS_N; i += 1) if (!YARBUS_DISK_EDGES.includes(i)) e.push([i, i + 1, 1]);
    e.push([19, 28, 1], [67, 76, 1]);
  }
  return e;
}
const regionMean = (S, region, pred) => mean(region.map((q, i) => [q, i]).filter(([q]) => pred(q)).map(([, i]) => S[i]));

/** The dikes after they sink, solved on the graph: the disk levels and the outside's, for a given generator reach. */
function yarbusAfter(y, reach) {
  const kept = y.feature.map((v, i) => (YARBUS_DISK_EDGES.some((w) => i > w - reach && i <= w + reach) ? v : 0));
  const S = cgSteady(YARBUS_N, yarbusGraph(y.region, true), kept, 0.01);
  return { S, diskBlack: regionMean(S, y.region, (q) => q === 'diskBlack'), diskWhite: regionMean(S, y.region, (q) => q === 'diskWhite'), outside: regionMean(S, y.region, (q) => !q.startsWith('disk')) };
}

/** Shunting cells dx_i/dt = −A x_i + (B − x_i) I_i − x_i Σ_{k≠i} I_k (no surround when lid is false: each vessel then runs alone, on its own time step), RK4 from rest to rest. */
function shuntRK4(I, { A, B }, lid = true) {
  if (!lid) return I.map((v) => shuntRK4([v], { A, B })[0]);
  const tot = I.reduce((a, b) => a + b, 0); const dt = 0.5 / (A + tot);
  return rk4((t, x) => x.map((v, i) => -A * v + (B - v) * I[i] - (lid ? v * (tot - I[i]) : 0)), I.map(() => 0), 0, 200 * dt, dt);
}
/** A pair of shunting cells read as a balance: difference over sum and ratio of their resting activities (RK4). */
const pairReading = (L, R) => { const [a, b] = shuntRK4([L, R], { A: 1, B: 1 }); return { ds: (a - b) / (a + b), ratio: a / b }; };

/** The mill's two-bar stimulus [ours]: reflectance 0.8 on 0.4, light k times a slope of strength g. */
const BAR = (i) => (i >= 30 && i < 45) || (i >= 75 && i < 90);
const barStim = (k, g) => Array.from({ length: 120 }, (_, i) => (BAR(i) ? 0.8 : 0.4) * k * (1 - g / 4 + (g / 2) * (i / 119)));
/** Fills the raw luminance itself between the mill's walls (no feature contours): what the mill would do without discounting. */
const rawFill = (stim, walls) => { const S = steady(stim, permeability(new Array(120).fill(0), { delta: 1, epsilon: 0, walls }), 0.01); return [[30, 44], [75, 89]].map(([a, b]) => mean(Array.from(S.subarray(a, b + 1)))); };

export const PROOFS = Object.freeze({
  'c06.dikes': P('When the square dikes sink, the ponds keep the levels they had: for 24 displays (three reds, three blacks, two whites, generator reach 4 and 6 cells) the filling-in law solved by conjugate gradients on the display\'s graph (the background going round each rectangle, each rectangle round its disk) gives before stabilization every region the level ΣX/(D·N) that c06-surface prints (to 1e-9 relative); after it, with only the round rims standing and contours surviving near them, each disk\'s solved level is still its level from before, the disk once in black above the one once in white, and the background and both rectangles form one region whose solved mean is the printed outside level. Negative control: with a reach of 2 cells (contours inside the disks lost) the disks\' levels change, which the check catches.',
    () => {
      const keeps = (y, a) => near(a.diskBlack, y.before.diskBlack, 1e-9 * Math.abs(y.before.diskBlack)) && near(a.diskWhite, y.before.diskWhite, 1e-9 * Math.abs(y.before.diskWhite));
      return control(every(grid([0.3, 0.5, 0.6], [0.05, 0.1, 0.2], [0.8, 0.9], [4, 6]).filter((_, k) => k % 3 !== 2 || true).slice(0, 36), ([red, black, white, reach]) => {
        const y = yarbus({ red, black, white, reach });
        const Sb = cgSteady(YARBUS_N, yarbusGraph(y.region, false), y.feature, 0.01);
        for (const r of ['bg', 'rectBlack', 'diskBlack', 'rectWhite', 'diskWhite']) {
          const m = regionMean(Sb, y.region, (q) => q === r);
          if (!near(m, y.before[r], 1e-9 * Math.max(1, Math.abs(y.before[r])))) return `before: ${r} solved ${m} against ${y.before[r]}`;
        }
        const a = yarbusAfter(y, reach);
        if (!keeps(y, a)) return `a pond changed when the dikes sank: ${a.diskBlack}, ${a.diskWhite}`;
        if (!(a.diskBlack > a.diskWhite)) return 'the disk once in black is not the lighter';
        return near(a.outside, y.after.bg, 1e-9 * Math.max(1, Math.abs(y.after.bg))) ? true : `outside solved ${a.outside} against ${y.after.bg}`;
      }), () => { const y = yarbus({ reach: 2 }); return !keeps(y, yarbusAfter(y, 2)); }, 'reach 2 kept the disks\' levels');
    }),
  'c06.coce': P('A sealed tank evens out to its total input over its size: for 27 cusps (three amplitudes, three widths, three decays D) the mill\'s exact solve leaves every compartment at the mean ΣX/(D·N) of its own sources (to 1e-6 relative), is a steady state of the law (rate below 1e-9), fills the framed raised half above the dipped half, and with the central wall removed leaves one region; the toy\'s printed ±f/(D·a) and 0 are the means of a tridiagonal solve of two walled tanks fed at their walls and of the joined lake. Negative control: filling stopped early (RK4, model time 10) leaves the compartment means short of ΣX/(D·N), which the check catches.',
    () => {
      const meansHold = (stim, D, S) => mill(stim, { D }).compartments.every((c) => near(mean(Array.from(S.subarray(c.from, c.to + 1))), compartmentMean(mill(stim, { D }).feature.slice(c.from, c.to + 1), D), 1e-6 * (1 + Math.abs(c.mean))));
      const cusp = (amp, tau) => Array.from({ length: 120 }, (_, i) => (i < 60 ? 0.5 - amp * Math.exp(-(59 - i) / tau) : 0.5 + amp * Math.exp(-(i - 60) / tau)));
      return control(every(grid([0.05, 0.1, 0.15], [4, 6, 10], [0.01, 0.05, 0.1]), ([amp, tau, D]) => {
        const stim = cusp(amp, tau); const m = mill(stim, { D });
        if (!meansHold(stim, D, m.output)) return 'a compartment is not at ΣX/(D·N)';
        const Pm = permeability(new Array(120).fill(0), { delta: 1, epsilon: 0, walls: m.walls });
        if (Math.max(...rate(m.output, Pm, m.feature, D).map(Math.abs)) > 1e-9) return 'not a steady state';
        if (!(m.compartments.length === 2 && m.compartments[1].mean > m.compartments[0].mean)) return 'framed halves not ordered';
        if (mill(stim, { D, openCentre: true }).compartments.length !== 1) return 'open variant not one region';
        const f = amp * 100; const a = tau; const t = coceToy({ f, a, D, joinedWidth: 100 });
        const X = new Array(2 * a).fill(0); X[a - 1] = f; X[a] = -f;
        const S = steady(X, permeability(new Array(2 * a).fill(0), { delta: 1, epsilon: 0, walls: [a - 1] }), D);
        if (!near(mean(Array.from(S.subarray(0, a))), t.closed.raised, 1e-9 * t.closed.raised) || !near(mean(Array.from(S.subarray(a))), t.closed.dipped, 1e-9 * t.closed.raised)) return 'the toy tanks disagree with a solve';
        const J = new Array(100).fill(0); J[a - 1] = f; J[a] = -f;
        const lake = mean(Array.from(steady(J, permeability(new Array(100).fill(0), { delta: 1, epsilon: 0 }), D)));
        return near(lake, t.joined, 1e-9 * f) ? true : `the joined lake is ${lake}, not ${t.joined}`;
      }), () => {
        const stim = cusp(0.1, 6); const m = mill(stim, { D: 0.01 });
        const early = diffuse(new Array(120).fill(0), permeability(new Array(120).fill(0), { delta: 1, epsilon: 0, walls: m.walls }), m.feature, 0.01, { dt: 0.05, steps: 200 });
        return !meansHold(stim, 0.01, early);
      }, 'filling stopped at model time 10 passed as settled');
    }),
  'c06.illuminant': P('The lantern is divided out where neighbours are compared across a border: for the lantern at nine places over the trays and four pairs of reflectances (36 cases), a balance across the border reads within 0.02 of (R1 − R2)/(R1 + R2); one within a tray reads the hand-derived (d2² − d1²)/(2h² + d1² + d2²) of the inverse-square light (d the distances to the lantern), so it tips toward the nearer point, swings with the lantern and is level only when the lantern hangs midway; a pair of shunting cells run by RK4 on the disk and ring light gives the disk the share Rd·Ld/(Rd·Ld + Ra·La) that reflectanceShare prints, unchanged when both lights grow a hundredfold and raised when only the disk\'s light doubles; and the mill fills the disk to within 1% of its level under light 1 when the whole display\'s light is 1 to 100, but more than 10% higher when the disk alone gets 0.5 to 2 more. Negative control: a balance comparing far points (x = ±2.6) across the border misses (R1 − R2)/(R1 + R2) by more than 0.02 somewhere on the swing, which the check catches.',
    () => {
      const L = { h: 3, P: 30 };
      const across = (x1, x2, R1, R2, xl) => Math.abs(balanceReading({ x1, x2, R1, R2, xl, ...L }).reading - (R1 - R2) / (R1 + R2)) <= 0.02;
      const share = (Rd, Ra, Ld, La) => { const [d, a] = shuntRK4([Rd * Ld, Ra * La], { A: 1, B: 1 }); return d / (d + a); };
      const disk1 = diskAnnulus({ whole: 1 }).level;
      return control(every(grid([-4, -3, -2, -1, 0, 1, 2, 3, 4], [[0.8, 0.3], [0.6, 0.2], [0.9, 0.5], [0.4, 0.1]]).map((c, k) => [...c, k]), ([xl, [R1, R2], k]) => {
        if (!across(-0.06, 0.06, R1, R2, xl)) return `across reads ${balanceReading({ x1: -0.06, x2: 0.06, R1, R2, xl, ...L }).reading}`;
        const w = balanceReading({ x1: -2.6, x2: -1.4, R1, R2: R1, xl, ...L }).reading;
        const d1 = -2.6 - xl; const d2 = -1.4 - xl; const hand = (d2 * d2 - d1 * d1) / (2 * L.h * L.h + d1 * d1 + d2 * d2);
        if (!near(w, hand, 1e-12)) return `within reads ${w}, the light's slope is ${hand}`;
        if (Math.sign(w) !== Math.sign(Math.abs(d2) - Math.abs(d1))) return 'the tray balance does not tip toward the nearer point';
        const s = share(R1, R2, 1, 1);
        if (!near(s, reflectanceShare({ Rd: R1, Ra: R2 }), 1e-9)) return `RK4 share ${s} against the printed share`;
        if (!near(share(R1, R2, 100, 100), s, 1e-9)) return 'the share moved with the whole light';
        if (!(share(R1, R2, 2, 1) > s + 0.01) || !near(share(R1, R2, 2, 1), reflectanceShare({ Rd: R1, Ra: R2, Ld: 2 }), 1e-9)) return 'disk light did not raise the share';
        const whole = [1, 2, 5, 10, 100][k % 5]; const extra = [0.5, 1, 2][k % 3];
        if (!near(diskAnnulus({ whole }).level, disk1, 0.01 * disk1)) return `the mill's disk moved with the whole light ${whole}`;
        return diskAnnulus({ whole: 1, disk: extra }).level > 1.1 * disk1 ? true : `lighting the disk by ${extra} did not raise it`;
      }), () => [-4, -2, 0, 2, 4].some((xl) => !across(-2.6, 2.6, 0.8, 0.3, xl)), 'far points read as neighbours');
    }),
  'c06.ratios-across': P('The scale across the fence is a pair of shunting cells: for 36 cases (four reflectance pairs, three light levels I, three slopes ε/I from 0.01 to 0.05, the film\'s ε from 1 to 5 at I = 100 among them) the resting activities found by RK4 from rest read the difference over sum [A(I+ε) − B(I−ε)]/[A(I+ε) + B(I−ε)] = [(A−B)I + (A+B)ε]/[(A+B)I + (A−B)ε] and the ratio A(I+ε)/(B(I−ε)) that borderRatio prints (to 1e-9), read the same when I and ε grow sevenfold together, come nearer (A − B)/(A + B) when ε/I is ten times smaller, and within one field (A = B) read ε/I. Negative control: vessels without the lid (no off-surround) read a difference over sum far from the border\'s, which the check catches.',
    () => {
      const reads = (x, r) => near(x.ds, r.exact, 1e-9);
      return control(every(grid([[0.8, 0.2], [0.5, 0.4], [0.3, 0.9], [0.6, 0.6]], [10, 100, 1000], [0.01, 0.03, 0.05]), ([[A, B], I, q]) => {
        const eps = q * I; const r = borderRatio({ A, B, I, eps }); const x = pairReading(A * (I + eps), B * (I - eps));
        const expanded = ((A - B) * I + (A + B) * eps) / ((A + B) * I + (A - B) * eps);
        if (!reads(x, r) || !near(x.ds, expanded, 1e-9)) return `the cells read ${x.ds}, the border ${r.exact}`;
        if (!near(x.ratio, r.ratio, 1e-9 * r.ratio)) return `ratio ${x.ratio} against ${r.ratio}`;
        if (!near(pairReading(A * 7 * (I + eps), B * 7 * (I - eps)).ds, x.ds, 1e-9)) return 'the reading moved with I at fixed ε/I';
        if (A !== B && !(Math.abs(pairReading(A * (I + eps / 10), B * (I - eps / 10)).ds - r.limit) < Math.abs(x.ds - r.limit))) return 'does not near the limit';
        return near(pairReading(A * (I + eps), A * (I - eps)).ds, q, 1e-9) ? true : 'within one field the reading is not ε/I';
      }), () => { const u = uncoupled([80.8, 19.8], { A: 1, B: 1 }); return !reads({ ds: (u[0] - u[1]) / (u[0] + u[1]) }, borderRatio({ A: 0.8, B: 0.2, I: 100, eps: 1 })); }, 'lidless vessels read the border');
    }),
  'c06.mill': P('The four rooms turn in order and keep reflectance: for two bars under four even lights and five slopes of light (rising or falling, up to a threefold change across the strip; 20 cases) the mill forms the same boundaries as under even light, every compartment\'s exact level is the mean ΣX/(D·N) of its feature contours, the bars fill to within 1% of their even-light levels, and the bars stand above the background between them. Negative control: filling the raw luminance between the same walls (no feature contours, the light not discounted) misses the even-light bars by more than 1% under the steepest slope, which the check catches.',
    () => {
      const within = (a, b) => a.every((v, c) => Math.abs(v - b[c]) <= 0.01 * Math.abs(b[c]));
      return control(every(grid([0.5, 1, 2, 5], [-1, 0.5, 1, 1.5, 2]), ([k, g]) => {
        const even = mill(barStim(k, 0)); const slope = mill(barStim(k, g));
        if (JSON.stringify(even.walls) !== JSON.stringify(slope.walls)) return `walls ${slope.walls}`;
        for (const c of slope.compartments) if (!near(c.mean, compartmentMean(slope.feature.slice(c.from, c.to + 1), 0.01), 1e-6 * (1 + Math.abs(c.mean)))) return `compartment ${c.from}-${c.to} not at ΣX/(D·N)`;
        if (!within([1, 3].map((c) => slope.compartments[c].mean), [1, 3].map((c) => even.compartments[c].mean))) return 'a bar moved with the light';
        return even.compartments[1].mean > even.compartments[2].mean && even.compartments[3].mean > even.compartments[2].mean ? true : 'bars not above background';
      }), () => { const e = mill(barStim(1, 0)); const s = mill(barStim(1, 2)); return !within(rawFill(barStim(1, 2), s.walls), rawFill(barStim(1, 0), e.walls)); }, 'the undiscounted fill kept the bars');
    }),
  'c06.good-competition': P('Sand under one lid keeps its proportions: for three input patterns at intensities 0.1 to 10⁴ and two cell constants (24 cases, the film\'s 1, 2, 1 and a hundred times more at A = B = 1 among them) the shunting cells integrated by RK4 from rest settle at the printed x_i = B·I_i/(A + I) (to 1e-9 relative), keep the input ratios θ_i, and total below B; without the lid the vessels settle at the printed B·I_i/(A + I_i), each at least 97% of B once the inputs reach a hundred. Negative control: the lidless vessels at a hundredfold input lose the ratios by more than 1%, which the ratio check catches.',
    () => {
      const keepsRatios = (x, I) => { const T = I.reduce((a, b) => a + b, 0); const S = x.reduce((a, b) => a + b, 0); return x.every((v, i) => Math.abs(v / S - I[i] / T) <= 0.01 * (I[i] / T)); };
      return control(every(grid([[1, 2, 1], [3, 1, 1], [1, 1, 5, 2]], [0.1, 1, 100, 1e4], [[1, 1], [2, 0.5]]), ([I0, k, [A, B]]) => {
        const I = I0.map((v) => v * k); const e = equilibrium(I, { A, B }); const x = shuntRK4(I, { A, B });
        if (x.some((v, i) => !near(v, e.x[i], 1e-9 * Math.max(1e-12, e.x[i])))) return `RK4 ${x} against ${e.x}`;
        if (!keepsRatios(x, I) || x.some((v, i) => !near(v / x.reduce((a, b) => a + b, 0), e.theta[i], 1e-9))) return 'ratio lost';
        if (!(x.reduce((a, b) => a + b, 0) < B)) return 'total reached B';
        const bare = shuntRK4(I, { A, B }, false); const want = uncoupled(I, { A, B });
        if (bare.some((v, i) => !near(v, want[i], 1e-9 * Math.max(1e-12, want[i])))) return 'bare vessels disagree with B·I_i/(A + I_i)';
        return k < 100 || bare.every((v) => v >= 0.97 * B) ? true : 'bare vessels do not reach the brim';
      }), () => { const I = [100, 200, 100]; return !keepsRatios(shuntRK4(I, { A: 1, B: 1 }, false), I); }, 'lidless vessels kept the ratios');
    }),
  'c06.rings': P('A sector\'s level is its feature contour spread over its area: for 36 rings (24, 40 and 60 cells, a small sector of a quarter or a third, F = 0.5 to 2, D 0.02 and 0.05) the exact cyclic solve gives both Kanizsa-Minguzzi sectors the total F (mean × cells × D, to 1e-6), so levels in the inverse ratio of their areas; and the Koffka-Benussi ring of the same size and D, once split by the line, fills each half to its own contrast over D (the left half darker), while unsplit it fills neither half to it. Negative control: the unsplit ring read as split passes no half at its own contrast, which the check catches.',
    () => {
      const ownContrast = (kb, D) => near(kb.leftMean, (0.5 - 0.8) / 1.3 / D, 1e-5 / D) && near(kb.rightMean, 0.3 / 0.7 / D, 1e-5 / D);
      return control(every(grid([24, 40, 60], [0.25, 1 / 3], [0.5, 1, 2], [0.02, 0.05]), ([n, frac, F, D]) => {
        const small = Math.round(n * frac); const k = kanizsaMinguzzi({ n, small, F, D });
        if (!near(k.smallMean * small * D, F, 1e-6) || !near(k.largeMean * (n - small) * D, F, 1e-6)) return 'totals';
        if (!near(k.smallMean / k.largeMean, (n - small) / small, 1e-6)) return 'not the ratio of areas';
        const kb = koffkaBenussi({ n, ring: 0.5, left: 0.8, right: 0.2, D, delta: 100, split: true });
        if (!ownContrast(kb, D)) return 'Koffka-Benussi halves not at their own contrast';
        if (!(mean(Array.from(kb.S.subarray(0, n / 2))) < 0)) return 'left half not darker';
        const whole = koffkaBenussi({ n, ring: 0.5, left: 0.8, right: 0.2, D, delta: 100, split: false });
        return !near(whole.leftMean, kb.leftMean, 0.05 * Math.abs(kb.leftMean)) ? true : 'the unsplit ring kept its halves apart';
      }), () => !ownContrast(koffkaBenussi({ n: 40, ring: 0.5, left: 0.8, right: 0.2, D: 0.05, delta: 100, split: false }), 0.05), 'the unsplit ring passed as split');
    }),
});
