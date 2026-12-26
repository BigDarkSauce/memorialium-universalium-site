/**
 * Station c22 (book cmrb): the proofs of its casts, for the film and its three dives (docs/rebuild/cinema/02-MATTER.md, "the
 * rigor of a metaphor"). Each runs the js/core/cmrb functions the films draw with over twenty or more cases that could fail:
 * a closed form against an independent integration or eigenvalue computation, or a property the film shows, checked at every
 * point of a stated grid.
 */
import { P } from '../../../dive-kit.js';
import { every } from '../../../episodes/ep01-parts.js';
import { rk4, recurrent, SIGNALS } from '../../../../core/cmrb/signal.js';
import { equilibrium, uncoupled } from '../../../../core/cmrb/shunting.js';
import { art1, grid, and, size, LETTERS } from '../../../../core/cmrb/art.js';
import { gmJacobian, gmBand, gmCriticalDy, flag, absoluteFlag, flagInput, gastrulaW, gastrulaRun, gastrulaSummary, sitesOn, perUnitPeak, rhodnius, serialArrow } from '../../../../core/cmrb/morph.js';
import { steady } from '../../../../core/cmrb/dipole.js';
import { extinction } from '../../../../core/cmrb/cogem.js';
import { viteRun } from '../../../../core/cmrb/motor.js';
import { shuttle, shuttleClosed, cascade, primedChoice } from '../../../../core/cmrb/c22-code.js';

const gridOf = (...axes) => axes.reduce((acc, ax) => acc.flatMap((c) => ax.map((v) => [...c, v])), [[]]);
const near = (a, b, tol = 1e-9) => Math.abs(a - b) <= tol;
const L = (k) => ({ id: k, v: grid(LETTERS[k]) });
const OLD = ['A', 'C', 'E', 'H'];

/** Largest real part of the eigenvalues of [[a, b], [c, d]]. */
const lead = (a, b, c, d) => { const tr = a + d; const det = a * d - b * c; const ds = tr * tr - 4 * det; return ds >= 0 ? (tr + Math.sqrt(ds)) / 2 : tr / 2; };

export const PROOFS = Object.freeze({
  'c22.one-bronze': P('A new bell never detunes the old: for vigilance 0.80 to 0.98 in steps of 0.02 and a fifth letter B, D, F or G (40 cases), ART 1 with fast learning on A, C, E, H then the new letter changes at most one prototype; if it opens a new category every old prototype is unchanged, and if it joins category j that prototype becomes exactly the old one AND the new letter, with a match of at least the vigilance.',
    () => every(gridOf([0.8, 0.82, 0.84, 0.86, 0.88, 0.9, 0.92, 0.94, 0.96, 0.98], ['B', 'D', 'F', 'G']), ([rho, nw]) => {
      const o = art1(OLD.map(L), { rho }); const n = art1([...OLD, nw].map(L), { rho }); const I = grid(LETTERS[nw]);
      const changed = o.categories.map((c, j) => c.w.some((v, i) => v !== n.categories[j].w[i]));
      const step = n.trace.at(-1);
      if (step.isNew) return changed.some(Boolean) ? 'a new category changed an old one' : (n.categories.length === o.categories.length + 1 ? true : 'count');
      if (changed.filter(Boolean).length > 1) return 'two prototypes changed';
      const j = step.chosen; const want = and(o.categories[j].w, I);
      if (want.some((v, i) => v !== n.categories[j].w[i])) return 'not the AND';
      return size(want) / size(I) >= rho - 1e-12 ? true : 'joined below vigilance';
    })),
  'c22.mosaic-workshop': P('The mosaic keeps its picture: for six input patterns at scales 1, 10, 100 and 1000 (24 cases), an RK4 integration of dx_i/dt = −A x_i + (B − x_i) I_i − x_i Σ_{k≠i} I_k settles to the closed form B I_i/(A + I) within 10⁻⁶, each share x_i/Σx equals I_i/I within 10⁻⁹, the total stays under B, while the on-centre alone pushes its least active cell toward its most active at every tenfold step.',
    () => {
      const pats = [[1, 2, 1], [1, 1, 3], [2, 1, 2, 3], [1, 3, 3, 1], [3, 1, 1, 1, 2], [1, 2, 3, 2, 1]];
      const A = 1; const B = 1; let prevRatio = null;
      return every(gridOf([0, 1, 2, 3, 4, 5], [1, 10, 100, 1000]), ([pi, k]) => {
        const I = pats[pi].map((v) => v * k); const tot = I.reduce((a, b) => a + b, 0); const e = equilibrium(I, { A, B });
        const dt = 0.2 / (A + tot); const x = rk4((s, out) => { for (let i = 0; i < I.length; i += 1) out[i] = -A * s[i] + (B - s[i]) * I[i] - s[i] * (tot - I[i]); }, I.map(() => 0), dt, Math.round(40 / ((A + tot) * dt)));
        for (let i = 0; i < I.length; i += 1) { if (!near(x[i], e.x[i], 1e-6)) return `RK4 ${x[i]} vs ${e.x[i]}`; if (!near(e.x[i] / e.total, I[i] / tot, 1e-9)) return 'share'; }
        if (!(e.total < B)) return 'total reached B';
        const u = uncoupled(I, { A, B }); const ratio = Math.min(...u) / Math.max(...u);
        if (k > 1 && !(ratio > prevRatio)) return `alone ${ratio} did not wash out from ${prevRatio}`;
        prevRatio = ratio; return true;
      });
    }),
  'c22.hillside-fire': P('Fire needs smoke that spreads farther: for A_x 0.5, 1, 2, A_y 1.5 to 4 (A_y > A_x) and D_y 5 to 40 with D_x = 1 (50 cases, both sides of the threshold present), the corrected flat state is stable without diffusion (trace A_x − A_y < 0) while the printed −A_y x has trace +A_x > 0; and a mode grows (the largest eigenvalue of J − diag(D_x q, D_y q) is positive somewhere on a scan of q, computed apart from morph.js) exactly when gmBand finds a band and exactly when D_y > D_x A_y (3 + 2√2)/A_x; a case within 0.05 of the threshold would fail as undecidable rather than pass.',
    () => every(gridOf([0.5, 1, 2], [1.5, 2, 3, 4], [5, 10, 20, 30, 40]).filter(([ax, ay]) => ay > ax), ([Ax, Ay, Dy]) => {
      const p = { Ax, Ay, Dx: 1, Dy }; const J = gmJacobian(p).J; const Jp = gmJacobian(p, { printed: true });
      if (!near(J[0][0] + J[1][1], Ax - Ay, 1e-12) || !(Ax - Ay < 0)) return 'corrected trace';
      if (!(Jp.trace > 0)) return 'printed trace';
      let grows = false; for (let q = 0.0005; q < 6; q += 0.0005) if (lead(J[0][0] - q, J[0][1], J[1][0], J[1][1] - Dy * q) > 1e-12) { grows = true; break; }
      const crit = Dy > gmCriticalDy(p); const band = gmBand(p) !== null;
      if (Math.abs(Dy - gmCriticalDy(p)) < 0.05) return `D_y ${Dy} too near the threshold to decide`;
      return grows === band && band === crit ? true : `grows ${grows}, band ${band}, above ${crit}`;
    })),
  'c22.balance': P('Three memories keep three clocks: for STM inputs 4, 9, 19, MTM signals 0.2, 0.4, 0.9 and LTM rates 0.01, 0.02, 0.05 (27 cases), RK4 runs of the shunting cell, the habituative gate and the instar trace each cover 90% of their change in ln 10 / rate within 0.1%, and the clocks come out ordered STM < MTM < LTM.',
    () => every(gridOf([4, 9, 19], [0.2, 0.4, 0.9], [0.01, 0.02, 0.05]), ([I, S, eps]) => {
      const c = cascade({ I, S, eps });
      for (const m of [c.stm, c.mtm, c.ltm]) if (!near(m.t, Math.LN10 / m.rate, 1e-3 * m.t)) return `${m.t} vs ${Math.LN10 / m.rate}`;
      return c.stm.t < c.mtm.t && c.mtm.t < c.ltm.t ? true : 'order';
    })),
  'c22d2.french-flag': P('The flag keeps its proportions: for 12, 24 and 48 cells at input strengths 0.5 to 50 (24 cases), the tissue integrated by RK4 (dx_i/dt = −x_i + (1 − x_i) I_i − x_i Σ_{k≠i} I_k from rest, to 40 time constants) settles on the shunting equilibrium morph.flag reads (to 1e-9), each share x_i/Σx equals I_i/I (to 1e-9), the bands it colours by x_i/max x lie within one cell of n/3 and differ from morph.flag\'s bands by at most that one edge cell (a cell sitting exactly on a threshold, as cell 5 of 12 does, may flip on a rounding difference), the total stays under B = 1, and (a negative control) the absolute thresholds fixed for 12 cells miss n/3 by more than one cell at 24 cells and beyond.',
    () => every(gridOf([12, 24, 48], [0.5, 1, 2, 3, 5, 10, 20, 50]), ([n, k]) => {
      const I = flagInput(n, k); const tot = I.reduce((a, b) => a + b, 0); const dt = 0.2 / (1 + tot);
      const x = Array.from(rk4((s, o) => { for (let i = 0; i < n; i += 1) o[i] = -s[i] + (1 - s[i]) * I[i] - s[i] * (tot - I[i]); }, I.map(() => 0), dt, 200));
      const f = flag(n, k);
      if (!x.every((v, i) => near(v, f.x[i], 1e-9))) return 'RK4 tissue against the equilibrium';
      const sx = x.reduce((a, b) => a + b, 0);
      if (!x.every((v, i) => near(v / sx, I[i] / tot, 1e-9))) return 'share';
      if (!(sx < 1)) return 'total';
      const mx = Math.max(...x); const col = x.map((v) => (v / mx > Math.exp(-2 / 3) ? 'B' : v / mx > Math.exp(-4 / 3) ? 'W' : 'R'));
      const bands = ['B', 'W', 'R'].map((c) => col.filter((v) => v === c).length);
      if (!bands.every((b) => Math.abs(b - n / 3) <= 1)) return `bands ${bands}`;
      if (bands.some((b, i) => Math.abs(b - f.bands[i]) > 1)) return `RK4 bands ${bands} against flag ${f.bands}`;
      if (n >= 24 && absoluteFlag(n, k).bands.every((b) => Math.abs(b - n / 3) <= 1)) return `absolute kept the flag: ${absoluteFlag(n, k).bands}`;
      return true;
    })),
  'c22d2.blastula-gastrula': P('Pseudopod counting gives an LTM law: for breakage b 0.05, 0.1, 0.2, 0.5, products c·p₁·p₂ of 0.5, 1 and 2 and starts w₀ 0 and 5 (24 cases), an RK4 run of dw/dt = −b w + c p₁ p₂ to t = 3/b matches w∞ + (w₀ − w∞)e^(−bt) within 10⁻⁸, and from w₀ = 0 the trace is exactly half of w∞ = c p₁ p₂/b at ln 2/b.',
    () => every(gridOf([0.05, 0.1, 0.2, 0.5], [[1, 1, 0.5], [1, 2, 0.5], [2, 2, 0.5]], [0, 5]), ([b, [c, p1, p2], w0]) => {
      const p = { b, c, p1, p2, w0 }; const T = 3 / b;
      const run = gastrulaRun({ ...p, T, dt: 0.01 / b }); if (!near(run, gastrulaW(T, p), 1e-8)) return `RK4 ${run} vs ${gastrulaW(T, p)}`;
      const s = gastrulaSummary(p); return near(gastrulaW(s.halfTime, { ...p, w0: 0 }), s.equilibrium / 2, 1e-12) ? true : 'half-time';
    })),
  'c22d2.rhodnius-folds': P('Each cell remembers where it was: for a cell moved from position 2, 4, 6, 8 or 10 to 12, 14, 16 or 18 of 21 (20 cases), uncoupled it keeps its ratio within 10⁻⁹ for 200 time units; coupled it drifts to a level strictly between its old ratio and its new site\'s, while its total u + v stays within 10⁻² of B − A.',
    () => every(gridOf([2, 4, 6, 8, 10], [12, 14, 16, 18]), ([from, to]) => {
      const free = rhodnius({ dt: 0.05, T: 200, coupling: 0, from, to }); const c = rhodnius({ dt: 0.05, T: 200, from, to });
      const s0 = free.start[from]; const s1 = free.start[to];
      if (!near(free.moved.at(-1), s0, 1e-9)) return `free drifted to ${free.moved.at(-1)}`;
      const m = c.moved.at(-1); if (!(m > s0 && m < s1)) return `coupled ${m} not between ${s0} and ${s1}`;
      return near(c.total.at(-1), 1, 1e-2) ? true : 'total';
    })),
  'c22d2.slime-mold': P('Scattered thresholds make a sigmoid: for w = 0 to 10 in steps of 0.5 (21 cases), N Φ((w − μ)/σ) agrees within 10⁻⁶ with N times a Simpson integral of the normal density of thresholds below w (N = 100, μ = 5, σ = 1); and the output per unit activity S(w)/w is largest at the computed peak w* (w S′ = S), above its value 0.25 to either side.',
    () => {
      const p = { N: 100, mu: 5, sigma: 1 }; const pk = perUnitPeak(p);
      const dens = (x) => Math.exp(-0.5 * ((x - 5) ** 2)) / Math.sqrt(2 * Math.PI);
      const simpson = (a, b, n = 4000) => { const h = (b - a) / n; let s = dens(a) + dens(b); for (let i = 1; i < n; i += 1) s += (i % 2 ? 4 : 2) * dens(a + i * h); return (s * h) / 3; };
      return every(Array.from({ length: 21 }, (_, i) => i * 0.5), (w) => {
        if (!near(sitesOn(w, p), 100 * simpson(-5, w), 1e-6)) return `S ${sitesOn(w, p)} vs ${100 * simpson(-5, w)}`;
        const per = (x) => sitesOn(x, p) / x;
        return per(pk.w) > per(pk.w - 0.25) && per(pk.w) > per(pk.w + 0.25) ? true : 'peak';
      });
    }),
  'c22d1.values-relative': P('Fear extinguishes, relief does not: for surprise gains ρ 16, 20, 24, rates η 0.5, 0.7, 0.9 and expectation decay β 0.2, 0.3, 0.4 (27 cases), twenty unreinforced trials of a conditioned excitor drive its fear below 0.05 through the rebound it earns, while a conditioned inhibitor keeps its relief at exactly 1 on every trial (no shock was expected, so nothing is disconfirmed).',
    () => every(gridOf([16, 20, 24], [0.5, 0.7, 0.9], [0.2, 0.3, 0.4]), ([rho, eta, beta]) => {
      const ex = extinction({ kind: 'excitor', rho, eta, beta }); const inh = extinction({ kind: 'inhibitor', rho, eta, beta });
      if (!(ex.at(-1).fear < 0.05)) return `fear ${ex.at(-1).fear}`;
      return inh.every((r) => r.relief === 1 && r.fear === 0) ? true : 'the inhibitor changed';
    })),
  'c22d1.dark-side': P('Two rooms that are each both dark and light: for rates 0.1, 0.2, 0.3, 0.5 and 2, 5, 8, 11 or 20 trials (20 cases), the trial-by-trial traces equal their closed forms in both halves; in a one-way box the nets of the two halves part with opposite signs, and in a two-way box each half\'s net (fear minus relief) is smaller than the one-way net and shrinks toward zero.',
    () => every(gridOf([0.1, 0.2, 0.3, 0.5], [2, 5, 8, 11, 20]), ([eta, n]) => {
      const one = shuttle({ way: 'one', trials: n, eta }); const two = shuttle({ way: 'two', trials: n, eta });
      for (const [way, r] of [['one', one], ['two', two]]) for (const h of [0, 1]) { const c = shuttleClosed(way, n, eta, h); if (!near(r.F[n][h], c.F, 1e-12) || !near(r.R[n][h], c.R, 1e-12)) return `${way} ${h}`; }
      if (!(one.net[n][0] > 0 && one.net[n][1] < 0)) return 'one-way nets';
      if (!(Math.abs(two.net[n][0]) < one.net[n][0] && Math.abs(two.net[n][1]) < Math.abs(one.net[n][1]))) return 'two-way not smaller';
      return Math.abs(two.net[n][0]) <= Math.abs(two.net[Math.max(1, n - 2)][0]) + 1e-15 ? true : 'not shrinking';
    })),
  'c22d1.runway': P('Shock on the runway enlarges the relief at the hut: for tonic arousal I 0.5, 1, 1.5, 2, 3 and runway shocks J rising 0.5 → 1 → 2 → 3 → 4 (20 steps), the relief rebound found by integrating the two habituative gates with RK4 (dy/dt = A(B − y) − S·y with S = I + J in the fear channel and S = I in the relief channel, A = B = 1, to t = 40) and then switching J off, f(I)(y₂ − y₁), equals the gated dipole\'s closed form (dipole.steady) and A B f(I)(f(I + J) − f(I))/((A + f(I))(A + f(I + J))) worked by hand to 1e-9, and grows at every step; a negative control: an ungated dipole (transmitter never used up) gives no rebound, so the growth check rejects it.',
    () => {
      const gated = (I, J, use = true) => { const y = rk4((s, o) => { o[0] = use ? 1 - s[0] - (I + J) * s[0] : 0; o[1] = use ? 1 - s[1] - I * s[1] : 0; }, [1, 1], 0.01, 4000); return I * (y[1] - y[0]); };
      const hand = (I, J) => (I * J) / ((1 + I) * (1 + I + J));
      const cases = gridOf([0.5, 1, 1.5, 2, 3], [[0.5, 1], [1, 2], [2, 3], [3, 4]]).map(([I, [J1, J2]]) => () => {
        const r1 = gated(I, J1); const r2 = gated(I, J2);
        for (const [J, r] of [[J1, r1], [J2, r2]]) if (!near(r, steady({ I, J, A: 1, B: 1 }).rebound, 1e-9) || !near(r, hand(I, J), 1e-9)) return `I ${I}, J ${J}: RK4 ${r} against closed form ${steady({ I, J, A: 1, B: 1 }).rebound}`;
        return r2 > r1 || `I ${I}: rebound ${r2} not above ${r1}`;
      });
      cases.push(() => !(gated(1, 2, false) > gated(1, 1, false)) || 'an ungated dipole passed the growth check');
      return every(cases, (f) => f());
    }),
  'c22d1.adaptive-resonance': P('Wide nets first, finer nets on demand: for vigilance 0.05 to 1.00 in steps of 0.05 (20 cases), ART 1 with fast learning on eight letters gives every category the exact AND of the letters it holds, never fewer categories at a higher vigilance than at a lower one, and more nets at 1 than at the lowest.',
    () => {
      const list = ['A', 'C', 'E', 'F', 'H', 'B', 'D', 'G'].map(L); let prev = 0;
      return every(Array.from({ length: 20 }, (_, i) => Math.round((i + 1) * 5) / 100), (rho) => {
        const r = art1(list, { rho });
        for (const c of r.categories) { const want = c.members.map((id) => grid(LETTERS[id])).reduce((a, b) => and(a, b)); if (want.some((v, i) => v !== c.w[i])) return 'prototype is not the AND'; }
        const n = r.categories.length; if (n < prev) return `${n} categories after ${prev}`; prev = n;
        if (rho === 1 && !(n > art1(list, { rho: 0.05 }).categories.length)) return 'no finer nets at 1';
        return true;
      });
    }),
  'c22d3.arrows-time': P('One law in both directions still points forward: for lists of 2 to 6 items, steps 0.01 and 0.02 and runs of 8 or 10 time units (20 cases), every forward trace from an item to its successor beats the backward trace from the successor to it, and every link two steps forward beats the link two steps back.',
    () => every(gridOf([2, 3, 4, 5, 6], [0.01, 0.02], [8, 10]), ([n, dt, T]) => {
      const items = 'ABCDEF'.slice(0, n).split(''); const z = serialArrow(items, { dt, T });
      for (let i = 0; i + 1 < n; i += 1) if (!(z[items[i] + items[i + 1]] > z[items[i + 1] + items[i]])) return `${items[i]}${items[i + 1]}`;
      for (let i = 0; i + 2 < n; i += 1) if (!(z[items[i] + items[i + 2]] > z[items[i + 2] + items[i]])) return `${items[i]}${items[i + 2]}`;
      return true;
    })),
  'c22d3.dimensions-space': P('A synergy sweeps one dimension: for twenty targets around the start, a VITE reach (α = 30, GO g = 1) moves both coordinates on one GO signal, so the hand stays on the straight line to the target within 10⁻⁹ of its length and arrives within 2% of it in both coordinates at once; a negative control: the two coordinates driven by separate GO signals (g = 1 and 3, two one-dimensional VITE runs) bow off the line by more than 1% of its length, so the straightness check rejects them.',
    () => {
      const cases = Array.from({ length: 20 }, (_, i) => { const a = (i / 20) * Math.PI * 2; const r = 0.5 + (i % 4) * 0.25; return [r * Math.cos(a), r * Math.sin(a)]; }).map(([tx, ty]) => () => {
        const run = viteRun({ alpha: 30, g: 1, T: [tx, ty], P0: [0, 0], dt: 0.005, tEnd: 6, opponent: true }); const Lt = Math.hypot(tx, ty);
        for (let i = 0; i < run.P[0].length; i += 1) if (Math.abs(run.P[0][i] * ty - run.P[1][i] * tx) / Lt > 1e-9 * Lt) return 'bowed';
        return Math.hypot(run.final[0] - tx, run.final[1] - ty) < 0.02 * Lt ? true : `ended ${run.final}`;
      });
      cases.push(() => {
        const T = [0.6, 0.3]; const Lt = Math.hypot(...T);
        const a = viteRun({ alpha: 30, g: 1, T: [T[0]], P0: [0], dt: 0.005, tEnd: 6, opponent: true }); const b = viteRun({ alpha: 30, g: 3, T: [T[1]], P0: [0], dt: 0.005, tEnd: 6, opponent: true });
        let bow = 0; for (let i = 0; i < a.P[0].length; i += 1) bow = Math.max(bow, Math.abs(a.P[0][i] * T[1] - b.P[0][i] * T[0]) / Lt);
        return bow > 0.01 * Lt || `separate GO signals bowed only ${bow}`;
      });
      return every(cases, (f) => f());
    }),
  'c22d3.wave-choice': P('A wave of signals collapses to one choice: for twenty starting patterns of four cells (all distinct), the recurrent network with f(w) = w² keeps exactly one cell, the one that started largest, and quenches the rest.',
    () => every(Array.from({ length: 20 }, (_, i) => [0, 1, 2, 3].map((c) => 0.2 + 0.01 * ((i * 7 + c * 3 + c * c * 5) % 13) + 0.0007 * c)), (x0) => {
      const r = primedChoice(x0, null); const top = x0.indexOf(Math.max(...x0));
      return r.survivors === 1 && r.winner === top ? true : `winner ${r.winner}, expected ${top}`;
    })),
  'c22d3.prime': P('A pebble decides: for the same twenty patterns, a prime added to the runner-up larger than its gap to the leader makes it the one survivor, and a prime of half that gap leaves the leader winning.',
    () => every(Array.from({ length: 20 }, (_, i) => [0, 1, 2, 3].map((c) => 0.2 + 0.01 * ((i * 7 + c * 3 + c * c * 5) % 13) + 0.0007 * c)), (x0) => {
      const order = x0.map((v, i) => [v, i]).sort((a, b) => b[0] - a[0]); const [top, second] = order; const gap = top[0] - second[0];
      const big = primedChoice(x0, { cell: second[1], size: gap + 0.01 }); const small = primedChoice(x0, { cell: second[1], size: gap / 2 });
      if (big.winner !== second[1]) return 'the prime did not decide';
      return small.winner === top[1] ? true : 'a small prime flipped it';
    })),
});
export { recurrent, SIGNALS };
