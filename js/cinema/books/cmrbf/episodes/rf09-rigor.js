/**
 * Station rf09 (book cmrbf): the proofs its films and dives rest on. Every case could fail: energies are measured along RK4
 * runs (a rise would be counted), measured rates are compared with derived ones, runs are compared with closed forms, the
 * Cohen-Grossberg function's measured derivative is compared with the derived square sum (symmetric c) and with the leftover
 * term built from (c − cᵀ)/2 (asymmetric c), May-Leonard in Cohen-Grossberg form is compared with signal.js, and the Hopfield
 * memory is checked flip by flip over all its start states. One file for the station, so the main film and its two dives carry
 * every proof the palette names.
 */
import { energyTrace, gradientRun, hopfield, cohenGrossberg, cgV, cgRate, vRises } from '../../../../core/cmrbf/lyapunov.js';
import { rk4 } from '../../../../core/cmrbf/ode.js';
import { polarField } from '../../../../core/cmrbf/phase.js';
import { rng } from '../../../../core/cmrbf/rf08-film.js';
import * as F from '../../../../core/cmrbf/rf09-film.js';
import { mayLeonard } from '../../../../core/cmrb/signal.js';
import { P, fail } from '../../../dive-kit.js';

function run(cases) {
  let n = 0;
  for (const [ok, why] of cases) { n += 1; if (!ok) return fail(n, why); }
  return { ok: true, cases: n };
}
/** ½ Σⱼ dⱼ′ xⱼ′ Σₖ (cₖⱼ − cⱼₖ) dₖ: what the derivation leaves when c is not symmetric. */
export function leftover(spec, x) {
  const f = cohenGrossberg(spec)(x); const dk = x.map((v, k) => spec.d(v, k));
  return 0.5 * x.reduce((s, v, j) => s + spec.dp(v, j) * f[j] * x.reduce((t, _, k) => t + (spec.c[k][j] - spec.c[j][k]) * dk[k], 0), 0);
}
const P1 = [1, 1, 1, -1, -1, -1]; const P2 = [1, -1, 1, -1, 1, -1];

export const PROOFS = Object.freeze({
  'rf09.bowls': P('energy only falls: for 20 seeded damped oscillators (seed 91; friction 0.1 to 1.5, any start) E = (x² + v²)/2 rose 0 times in 4000 RK4 steps and its centred-difference rate equals −c v² to 1e−6 at three moments; and for 20 seeded gradient systems on V = (a x² + b y²)/2 the RK4 end at t = 1 equals (x₀e⁻ᵃ, y₀e⁻ᵇ) to 1e−7 with V rising 0 times (40 cases)', () => {
    const r = rng(91);
    const osc = Array.from({ length: 20 }, (_, i) => {
      const c = 0.1 + 1.4 * r(); const x0 = [2 * r() - 1, 2 * r() - 1]; const { run: R, rises } = energyTrace(c, x0, { dt: 0.001, T: 4 });
      const rate = [800, 2000, 3500].every((k) => Math.abs((R[k + 1].E - R[k - 1].E) / 0.002 + c * R[k].x[1] ** 2) < 1e-6);
      return [rises === 0 && rate, `oscillator ${i}: c ${c.toFixed(2)}`];
    });
    const grad = Array.from({ length: 20 }, (_, i) => {
      const a = 0.3 + 3 * r(); const b = 0.3 + 3 * r(); const x0 = [2 * r() - 1, 2 * r() - 1];
      const g = gradientRun((p) => (a * p[0] ** 2 + b * p[1] ** 2) / 2, x0, { dt: 0.001, T: 1 });
      return [g.rises === 0 && Math.abs(g.end[0] - x0[0] * Math.exp(-a)) < 1e-7 && Math.abs(g.end[1] - x0[1] * Math.exp(-b)) < 1e-7, `gradient ${i}: a ${a.toFixed(2)}, b ${b.toFixed(2)}`];
    });
    return run([...osc, ...grad]);
  }),
  'rf09.rings': P('Lyapunov functions decide where the linearisation is silent: for 20 seeded starts (seed 92) the RK4 run of x′ = −x³ equals x₀/√(1 + 2x₀²t) at t = 10 to 1e−9 and V = x² rose 0 times; for 20 seeded (μ, r₀) of x′ = −y + μ x r², y′ = x + μ y r² (whose Jacobian at 0 is a centre) V = r² fell at every check when μ < 0 and rose at every check when μ > 0, as dV/dt = 2μr⁴ says (40 cases)', () => {
    const r = rng(92);
    const cube = Array.from({ length: 20 }, (_, i) => {
      const x0 = (0.2 + 1.8 * r()) * (r() < 0.5 ? -1 : 1); const R = rk4((t, x) => [-(x[0] ** 3)], [x0], { dt: 0.001, T: 10 });
      return [Math.abs(R.at(-1).x[0] - x0 / Math.sqrt(1 + 2 * x0 * x0 * 10)) < 1e-9 && vRises(R, (x) => x[0] ** 2, { tol: 0 }).rises === 0, `cube ${i}: x₀ ${x0.toFixed(3)}`];
    });
    const centre = Array.from({ length: 20 }, (_, i) => {
      const mu = (0.2 + 0.8 * r()) * (i % 2 ? 1 : -1); const r0 = 0.2 + 0.4 * r(); const T = mu > 0 ? Math.round(0.4 / (2 * mu * r0 * r0) * 100) / 100 : 1;
      const R = rk4((t, x) => polarField(mu)(x), [r0, 0], { dt: 0.001, T: Math.max(0.1, Math.min(1, T)) });
      const q = vRises(R, (x) => x[0] ** 2 + x[1] ** 2, { every: 10, tol: 0 });
      return [mu < 0 ? q.rises === 0 : q.rises === q.checks, `μ ${mu.toFixed(2)}, r₀ ${r0.toFixed(2)}: ${q.rises} of ${q.checks}`];
    });
    return run([...cube, ...centre]);
  }),
  'rf09.siphons': P('the Cohen-Grossberg derivation measured: at 20 seeded states (seed 93) of networks with seeded symmetric non-negative c, aᵢ = xᵢ, bᵢ = 1 − xᵢ + Iᵢ and a sigmoid signal, dV/dt measured along the field (V by quadrature) equals −Σ aᵢ dᵢ′[bᵢ − Σₖ cᵢₖ dₖ]² to 1e−5 and is ≤ 0; at 20 seeded states of networks with seeded asymmetric c the measured rate minus that sum equals ½ Σⱼ dⱼ′ xⱼ′ Σₖ (cₖⱼ − cⱼₖ) dₖ to 1e−5 (40 cases)', () => {
    const r = rng(93);
    const net = (sym) => { const c = [0, 1, 2].map(() => [0, 1, 2].map(() => 0.2 + 1.6 * r())); if (sym) for (let i = 0; i < 3; i += 1) for (let k = 0; k < i; k += 1) c[i][k] = c[k][i]; return { a: (x) => x, b: (x, i) => 1 - x + [0.2, 0.1, 0.3][i], c, d: (x) => F.sig(x), dp: (x) => F.sigP(x) }; };
    const pt = () => [0.05 + 0.9 * r(), 0.05 + 0.9 * r(), 0.05 + 0.9 * r()];
    const sym = Array.from({ length: 20 }, (_, i) => { const s = net(true); const x = pt(); const g = F.rateGap(s, x); return [Math.abs(g) < 1e-5 && cgRate(s, x) <= 0, `symmetric ${i}: gap ${g.toExponential(2)}`]; });
    const asym = Array.from({ length: 20 }, (_, i) => { const s = net(false); const x = pt(); const g = F.rateGap(s, x); const w = leftover(s, x); return [Math.abs(g - w) < 1e-5 && Math.abs(w) > 1e-4, `asymmetric ${i}: gap ${g.toFixed(6)} against ${w.toFixed(6)}`]; });
    return run([...sym, ...asym]);
  }),
  'rf09.campfires': P('the ring and its still-air twin: for 20 seeded starts (seed 94) May-Leonard written in Cohen-Grossberg form (aᵢ = xᵢ, bᵢ = 1 − xᵢ, d = x, cᵢ,ᵢ₊₁ = 0.8, cᵢ,ᵢ₊₂ = 1.3) ends at t = 40 where signal.js mayLeonard ends, to 1e−9; and for 20 seeded symmetric rings (α = β from 1.02 to 1.5) the Cohen-Grossberg V rose 0 times in 400 checks while the asymmetric ring\'s symmetrised V rose at least once (40 cases)', () => {
    const r = rng(94);
    const same = Array.from({ length: 20 }, (_, i) => {
      const x0 = [0.1 + 0.8 * r(), 0.1 + 0.8 * r(), 0.1 + 0.8 * r()]; const a = F.cgRun(F.ML, x0, { dt: 0.01, T: 40 }).at(-1).x; const b = mayLeonard({ x0, dt: 0.01, T: 40 }).x;
      return [a.every((v, k) => Math.abs(v - b[k]) < 1e-9), `start ${i}`];
    });
    const still = Array.from({ length: 20 }, (_, i) => {
      const m = 1.02 + 0.48 * r(); const x0 = [0.1 + 0.8 * r(), 0.1 + 0.8 * r(), 0.1 + 0.8 * r()]; const s = F.mlSpec(m, m);
      const sym = vRises(F.cgRun(s, x0, { dt: 0.01, T: 40 }), (x) => cgV(s, x, { N: 2 }), { every: 10, tol: 1e-12 });
      const asym = vRises(F.cgRun(F.ML, x0, { dt: 0.01, T: 200 }), (x) => cgV(F.ML_SYM, x, { N: 2 }), { every: 10, tol: 1e-12 });
      return [sym.rises === 0 && asym.rises > 0, `ring ${i}: α = β = ${m.toFixed(2)}, ${sym.rises} rises; asymmetric ${asym.rises}`];
    });
    return run([...same, ...still]);
  }),
  'rf09d1.seals': P('every start of the two-seal memory, flip by flip: from each of the 64 start states of six ±1 units the one-at-a-time sign rule changes the energy by exactly −Δsᵢ hᵢ at every flip (never upward) and stops at a state no unit disagrees with, one of the four stored and mirrored patterns (64 cases)', () => {
    const net = hopfield([P1, P2]); const rest = new Set([P1, P2, P1.map((v) => -v), P2.map((v) => -v)].map((p) => p.join(',')));
    return run(Array.from({ length: 64 }, (_, m) => {
      const s = Array.from({ length: 6 }, (_, i) => ((m >> i) & 1 ? 1 : -1)); let ok = true;
      for (let sweep = 0; sweep < 20; sweep += 1) {
        let changed = false;
        for (let i = 0; i < 6; i += 1) { const h = net.field(s, i); const next = h > 0 ? 1 : h < 0 ? -1 : s[i]; if (next !== s[i]) { const e0 = net.energy(s); const ds = next - s[i]; s[i] = next; const dE = net.energy(s) - e0; if (Math.abs(dE + ds * h) > 1e-12 || dE > 0) ok = false; changed = true; } }
        if (!changed) break;
      }
      return [ok && rest.has(s.join(',')) && s.every((v, i) => net.field(s, i) * v >= 0), `start ${m}`];
    }));
  }, { cases: 64, domain: 'all 2⁶ start states of six ±1 units' }),
  'rf09d2.check': P('the jars restarted: from 20 seeded starts (seed 95) the plan\'s symmetric three-jar network rose 0 times in 100 checks of V each (2000 checks that could each fail) and ended at (0.000, 0.303, 0.700) with jar 1\'s bracket negative (20 cases)', () => {
    const r = rng(95);
    return run(Array.from({ length: 20 }, (_, i) => {
      const x0 = [0.05 + r(), 0.05 + r(), 0.05 + r()]; const R = F.cgRun(F.SHUNT, x0, { dt: 0.01, T: 200 }); const q = vRises(R, (x) => cgV(F.SHUNT, x), { every: 200 });
      const e = R.at(-1).x; const br = F.brackets(F.SHUNT, e);
      return [q.checks === 100 && q.rises === 0 && Math.abs(e[0]) < 5e-4 && Math.abs(e[1] - 0.303) < 5e-4 && Math.abs(e[2] - 0.700) < 5e-4 && br[0] < 0, `start ${i}: ${q.rises} rises, end ${e.map((v) => v.toFixed(3))}`];
    }));
  }),
  'rf09d2.capture': P('plain numbers and logarithms tell the same ring while both can: for 20 seeded starts (seed 96) May-Leonard run to t = 300 in plain numbers and in ln-variables agrees on the smallest activity (as a logarithm, to 1e−6 relative) and on the first unit\'s crossings of 0.9 (to one step) (20 cases)', () => {
    const r = rng(96);
    return run(Array.from({ length: 20 }, (_, i) => {
      const x0 = [0.1 + 0.8 * r(), 0.1 + 0.8 * r(), 0.1 + 0.8 * r()]; const a = F.mlPlain({ x0, T: 300 }); const b = F.mlLog({ x0, T: 300 });
      return [Math.abs(a.low - b.low) < 1e-6 * Math.abs(b.low) && a.crossings.length === b.crossings.length && a.crossings.every((t, k) => Math.abs(t - b.crossings[k]) < 0.0101), `start ${i}: ln ${a.low.toFixed(3)} against ${b.low.toFixed(3)}`];
    }));
  }),
});
