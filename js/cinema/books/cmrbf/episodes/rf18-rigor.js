/**
 * Station rf18 (book cmrbf): the proofs its film and dives rest on. Every case could fail, and none compares a formula with
 * itself (plan section 7b; synthesis ch18 "Corrections"): the RC time constant measured from RK4 runs of real spheres; Nernst
 * reached by two routes that never take the logarithm of a concentration ratio the way the Nernst formula does (the zero of
 * the summed GHK currents by bisection, and the three-ion closed form with the other ions shut); the steady voltage of
 * branches found by integrating C dV/dt = −Σ g (V − E) from +60 mV, not by evaluating Σ g E / Σ g; boundedness by RK4 runs
 * started on the walls; the network's equilibrium by integration; the dendrite's steady state by relaxing its compartments.
 * One file for the station, so the film and its dives carry every proof.
 */
import * as M from '../../../../core/cmrbf/membrane.js';
import * as R from '../../../../core/cmrbf/rf18-film.js';
import { stepRK4 } from '../../../../core/cmrbf/ode.js';
import { equilibrium } from '../../../../core/cmrb/shunting.js';
import { P as Pr, fail } from '../../../dive-kit.js';

function run(cases) {
  let n = 0;
  for (const [ok, why] of cases) { n += 1; if (!ok) return fail(n, why); }
  return { ok: true, cases: n };
}
/** Independent Nernst, written out from the Boltzmann ratio: E = −(kT/ze) ln(in/out), in mV. */
const nernstBoltzmann = (out, inn, z) => -((1.380649e-23 * M.T37) / (z * M.E_CHARGE)) * Math.log(inn / out) * 1000;
/** RK4 run of an n-dimensional law to time T. */
function integrate(f, x0, dt, T) { let x = x0.slice(); const n = Math.round(T / dt); for (let k = 0; k < n; k += 1) x = stepRK4(f, k * dt, x, dt); return x; }
const RATIOS = [0.1, 0.5, 2, 5, 20, 100]; // the ratio 1 is left out: it gives 0 mV under every slip

export const PROOFS = Object.freeze({
  'rf18.cistern': Pr('the RC membrane: for 10 spheres of radius 2 … 20 μm, an RK4 run (step 0.01 ms) of C dV/dt = −V/R_in + I with each sphere\'s own C and R_in, I = 10 pA, crosses 0.6321 of its final value I·R_in at τ = 10 ms (within 0.02 ms) and settles at I·R_in within 0.1 percent: the time constant is the same at every size while the final voltage is not; and for 10 steps dt = τ/100 … τ/5 the RK4 charging fraction at τ is within 10⁻⁴ of 1 − e⁻¹ (dt = 0.5τ, a negative control, is not)', () => {
    const cases = [];
    for (let j = 0; j < 10; j += 1) {
      const r = 2 + 2 * j; const s = M.sphere(r); const I = 10e-12; const Vf = I * s.Rin * 1000; // mV
      const f = (t, x) => [(-x[0] / 1000 / s.Rin + I) / s.C]; // volts a second = mV per ms
      let x = [0]; let t = 0; let cross = null; const dt = 0.01;
      while (t < 80) { const y = stepRK4(f, t, x, dt); if (cross === null && y[0] >= 0.6321206 * Vf) cross = t + dt * (0.6321206 * Vf - x[0]) / (y[0] - x[0]); x = y; t += dt; }
      cases.push([cross !== null && Math.abs(cross - 10) < 0.02 && Math.abs(x[0] - Vf) / Vf < 1e-3, `r ${r} μm: crosses at ${cross?.toFixed(4)} ms, settles at ${x[0].toFixed(3)} of ${Vf.toFixed(3)} mV`]);
    }
    for (const k of [100, 80, 60, 50, 40, 30, 20, 15, 10, 5]) { const v = R.chargeRK4(10, { tau: 10, dt: 10 / k }); cases.push([Math.abs(v - (1 - Math.exp(-1))) < 1e-4, `dt = τ/${k}: ${v}`]); }
    return run(cases);
  }),
  'rf18.tray': Pr('the Nernst balance by two independent routes, 4 ions × 6 concentration ratios (0.1 … 100) with the inside concentration varied: (a) the voltage where the summed GHK flux currents vanish, found by bisection with only the tested ion permeant (no logarithm of a ratio), equals the Boltzmann-ratio Nernst value within 10⁻⁶ mV (24 cases); (b) the three-ion closed form with chloride inverted and the other two ions shut equals it within 10⁻⁶ mV (K, Na, Cl: 18 cases)', () => {
    const cases = [];
    const others = { K: 'Na', Na: 'K', Cl: 'K', Ca: 'K' };
    for (const ion of ['K', 'Na', 'Cl', 'Ca']) RATIOS.forEach((q, i) => {
      const inn = [3, 7, 12, 40, 110, 150][i]; const conc = { [ion]: [q * inn, inn], [others[ion]]: [5, 140] };
      const z = M.VALENCE[ion]; const want = nernstBoltzmann(q * inn, inn, z);
      const zero = M.ghkZero(conc, { [ion]: 1, [others[ion]]: 0 });
      cases.push([Math.abs(zero - want) < 1e-6, `(a) ${ion} ${q * inn}/${inn}: zero ${zero.toFixed(6)}, Nernst ${want.toFixed(6)}`]);
    });
    for (const ion of ['K', 'Na', 'Cl']) RATIOS.forEach((q, i) => {
      const inn = [3, 7, 12, 40, 110, 150][i]; const conc = { K: [5, 140], Na: [145, 12], Cl: [110, 4], [ion]: [q * inn, inn] };
      const perm = { K: 0, Na: 0, Cl: 0, [ion]: 1 }; const v = M.ghk(conc, perm); const want = nernstBoltzmann(q * inn, inn, M.VALENCE[ion]);
      cases.push([Math.abs(v - want) < 1e-6, `(b) ${ion} ${q * inn}/${inn}: ${v} against ${want}`]);
    });
    return run(cases);
  }),
  'rf18.drain': Pr('the steady voltage of parallel branches, by their dynamics: on the 50-case grid gₑ, gᵢ ∈ {0, 0.5, 1, 2, 4} × Eᵢ ∈ {−70, −90} (leak 1 at −70, excitation at 0), C dV/dt = −Σ g (V − E) run by RK4 from +60 mV for 50 time units ends between the smallest and largest open E and within 10⁻⁶ mV of the depolarisation the film shows (writing a branch current as g(V + E), the classic slip, fails)', () => {
    const cases = [];
    for (const gE of [0, 0.5, 1, 2, 4]) for (const gI of [0, 0.5, 1, 2, 4]) for (const EI of [-70, -90]) {
      const br = [[1, -70], [gE, 0], [gI, EI]]; const end = R.relax(br, 60, { C: 1, dt: 0.01, T: 50 }).at(-1).V;
      const open = br.filter(([g]) => g > 0).map(([, E]) => E); const lo = Math.min(...open); const hi = Math.max(...open);
      const shown = -70 + M.depolarisation(gE, gI, { EI });
      cases.push([end >= lo - 1e-9 && end <= hi + 1e-9 && Math.abs(end - shown) < 1e-6, `gₑ ${gE}, gᵢ ${gI}, Eᵢ ${EI}: ends ${end.toFixed(6)}, shown ${shown.toFixed(6)}`]);
    }
    return run(cases);
  }, { cases: 50, domain: 'gₑ, gᵢ in {0, 0.5, 1, 2, 4} and Eᵢ in {−70, −90}' }),
  'rf18.columns': Pr('boundedness and the network: RK4 runs of dx/dt = −Ax + (B − x)E − (x + C)J started on a wall (x = B, then x = −C) for (B, C) ∈ {(1, 0), (1, 0.5), (70, 20)} × (E, J) ∈ {(0, 0), (5, 0), (0, 5), (5, 5)} never leave [−C, B] in 20 time units (24 cases; the additive law dx/dt = −x + E − J leaves it); and for 10 input patterns the network run to rest matches B Iᵢ/(A + I) within 10⁻⁶', () => {
    const cases = [];
    for (const [B, C] of [[1, 0], [1, 0.5], [70, 20]]) for (const [E, J] of [[0, 0], [5, 0], [0, 5], [5, 5]]) {
      for (const x0 of [B, -C]) {
        let ok = true; let x = [x0]; const f = (t, y) => [-y[0] + (B - y[0]) * E - (y[0] + C) * J];
        for (let k = 0; k < 2000; k += 1) { x = stepRK4(f, k * 0.01, x, 0.01); if (x[0] > B + 1e-9 || x[0] < -C - 1e-9) ok = false; }
        cases.push([ok, `B ${B}, C ${C}, E ${E}, J ${J}, from ${x0}`]);
      }
    }
    for (let j = 0; j < 10; j += 1) {
      const I = [1 + j, 2 + (j % 3), 1 + 2 * (j % 2)]; const S = I.reduce((a, b) => a + b, 0);
      const x = integrate((t, y) => y.map((v, i) => -v + (1 - v) * I[i] - v * (S - I[i])), [0, 0, 0], 0.01, 30);
      const want = equilibrium(I, { A: 1, B: 1 }).x; cases.push([x.every((v, i) => Math.abs(v - want[i]) < 1e-6), `inputs ${I.join(', ')}: ${x.map((v) => v.toFixed(6)).join(', ')}`]);
    }
    return run(cases);
  }),
  'rf18d1.springs': Pr('the resting compromise: for 20 permeability sets pK : pNa : pCl (pNa 0.01 … 20, pCl 0 … 1) with the typical concentrations, the closed-form GHK voltage (chloride inverted) equals the zero of the summed GHK flux currents found by bisection within 10⁻⁶ mV; and it lies strictly between Eₖ and Eₙₐ', () => {
    const cases = [];
    for (let j = 0; j < 20; j += 1) {
      const perm = { K: 1, Na: 0.01 * 2000 ** (j / 19), Cl: (j % 5) / 4 }; const v = M.ghk(M.IONS, perm); const zero = M.ghkZero(M.IONS, perm);
      const EK = M.nernst(5, 140); const ENa = M.nernst(145, 12);
      cases.push([Math.abs(v - zero) < 1e-6 && v > EK && v < ENa, `pNa ${perm.Na.toFixed(3)}, pCl ${perm.Cl}: ${v.toFixed(6)} against ${zero.toFixed(6)}`]);
    }
    return run(cases);
  }),
  'rf18d2.dendrite': Pr('the dendrite as a trough of compartments: for 24 placements of a shunting drain (compartments 0 … 11, conductances 1 and 2) the steady state found by relaxing the 12 compartments\' equations with RK4 from rest equals the tridiagonal solution within 10⁻⁶ mV, and a drain beyond the input (compartments 8 … 11) always keeps more of the soma\'s rise than one at the soma', () => {
    const cases = []; const n = 12; const ga = 6; const exc = { at: 7, g: 1, E: 0 };
    const soma = (g) => R.shuntShare(n, 0, { ga, exc, inh: { g, E: -70 } });
    for (const g of [1, 2]) for (let at = 0; at < n; at += 1) {
      const syn = [exc, { at, g, E: -70 }]; const exact = R.chain(n, { ga, syn });
      const f = (t, V) => V.map((v, i) => { let I = -(v + 70); if (i > 0) I += ga * (V[i - 1] - v); if (i < n - 1) I += ga * (V[i + 1] - v); for (const s of syn) if (s.at === i) I += s.g * (s.E - v); return I; });
      const relaxed = integrate(f, new Array(n).fill(-70), 0.01, 40);
      const beyond = at > 7 ? R.shuntShare(n, at, { ga, exc, inh: { g, E: -70 } }) > soma(g) : true;
      cases.push([relaxed.every((v, i) => Math.abs(v - exact[i]) < 1e-6) && beyond, `drain ${g} at ${at}: soma ${relaxed[0].toFixed(6)} against ${exact[0].toFixed(6)}`]);
    }
    return run(cases);
  }),
});
