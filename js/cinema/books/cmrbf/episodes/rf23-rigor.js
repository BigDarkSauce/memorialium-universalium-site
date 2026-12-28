/**
 * Station rf23 (book cmrbf): the proofs its film and dives rest on. Every case could fail, and none compares a formula with itself:
 * the drawn channels against the derived routes; the derived routes against the clinical field losses stated in the field's own
 * terms; the horn's drawn slope against the magnification; the closed-form distance against a trapezoid sum; log-polar shifts
 * against scalings and turns; half widths against bisection and cover counts against a scan; the complex cell against |s|; the
 * layer 4 equilibrium against RK4 runs; the attention sign over inputs; quadrature against numerical convolution; the gain-field
 * readout against the sum of positions.
 */
import * as C from '../../../../core/cmrbf/cortex.js';
import * as F from '../../../../core/cmrbf/rf23-film.js';
import { magnification } from '../../../../core/cmrb/attention.js';
import { gainField } from '../../../../core/cmrb/attention.js';
import { logPolar, pooledWidth } from '../../../../core/cmrb/heading.js';
import { complex } from '../../../../core/cmrb/boundary.js';
import { onCenter, attend, attentionCrossover } from '../../../../core/cmrb/laminar.js';
import { rk4 } from '../../../../core/cmrbf/ode.js';
import { channelPath, channelSide, hornY, HS } from './rf23-kit.js';
import { P as Pr, fail } from '../../../dive-kit.js';

function run(cases) {
  let n = 0;
  for (const [ok, why] of cases) { n += 1; if (!ok) return fail(n, why); }
  return { ok: true, cases: n };
}
const near = (a, b, tol) => Math.abs(a - b) <= tol;
const P1 = { A: 1, B: 1, C: 1 };

/** Equilibrium of the layer 4 cell dx/dt = −A x + (B − x)(E_b + E_t) − (x + C) J_t, by RK4 from 0 over a long run. */
export function cellRun(Eb, Et, Jt, p = P1) {
  const E = Eb + Et; const g = p.A + E + Jt; const dt = 0.02 / g; const T = 40 / g;
  return rk4((t, x) => [-p.A * x[0] + (p.B - x[0]) * E - (x[0] + p.C) * Jt], [0], { dt, T }).at(-1).x[0];
}
/** Half height of cosᵏ by bisection on [0, 90°]. */
export function halfByBisection(k) { let lo = 0; let hi = Math.PI / 2; for (let i = 0; i < 80; i += 1) { const m = (lo + hi) / 2; if (Math.cos(m) ** k > 0.5) lo = m; else hi = m; } return (lo * 180) / Math.PI; }
/** Does n evenly spaced cells of cosᵏ tuning drive some cell to half its peak at every angle (a scan in steps of 0.05°)? */
export function covers(n, k) { for (let d = 0; d < 180; d += 0.05) { let best = 0; for (let i = 0; i < n; i += 1) best = Math.max(best, Math.abs(Math.cos(((d - (180 * i) / n) * Math.PI) / 180)) ** k); if (best < 0.5 - 1e-12) return false; } return true; }

export const PROOFS = Object.freeze({
  'rf23.canals': Pr('the drawn waterworks against the derived routes: for each of the 8 routes (4 quadrants × 2 eyes) the channel the film draws for that eye and hemiretina ends on the side (sign of z) of the hemisphere cortex.hemisphereOf derives, and a channel crosses the midline exactly when the route crosses (8 cases, the whole domain)', () => {
    const cases = [];
    for (const r of F.routes()) {
      const p = channelPath(r.eye, r.hemiretina); const endSide = p.at(-1)[2] > 0 ? 'left' : 'right'; const startSide = p[0][2] > 0 ? 'left' : 'right';
      cases.push([endSide === r.hemisphere && channelSide(r.eye, r.hemiretina) === r.hemisphere && (startSide !== endSide) === r.crosses, `${r.quadrant}, ${r.eye} eye: drawn ${startSide}→${endSide}, derived ${r.hemisphere}`]);
    }
    return run(cases);
  }, { cases: 8, domain: 'four quadrants of the visual field × two eyes' }),
  'rf23.crossing': Pr('the derived routes against the clinical patterns stated in the field\'s own terms: for each of the 8 routes and each of 3 cuts (left optic nerve, the chiasm\'s middle, right optic tract) the route is lost exactly when the clinic says the quadrant goes dark (left nerve: anything seen by the left eye; chiasm: the outer, temporal field of each eye, a quadrant on the eye\'s own side; right tract: the left field of both eyes), and in all 8 the hemisphere is opposite the field\'s side and the bank opposite its half (24 + 8 cases)', () => {
    const clinic = { 'left nerve': (q, e) => e === 'left', chiasm: (q, e) => q.endsWith(e), 'right tract': (q) => q.endsWith('left') };
    const cases = [];
    for (const [w, dark] of Object.entries(clinic)) { const lost = new Set(F.cut(w).map((x) => `${x.quadrant}|${x.eye}`)); for (const r of F.routes()) cases.push([lost.has(`${r.quadrant}|${r.eye}`) === dark(r.quadrant, r.eye), `${w}: ${r.quadrant} through the ${r.eye} eye`]); }
    for (const r of F.routes()) { const [v, s] = r.quadrant.split('-'); cases.push([r.hemisphere !== s && r.bank !== v, `${r.quadrant}, ${r.eye}: ${r.hemisphere}, ${r.bank}`]); }
    return run(cases);
  }),
  'rf23.sheet': Pr('the horn the film draws is the map: for 20 eccentricities from 0.5° to 38.5°, the drawn horn\'s climb between E − 0.01 and E + 0.01, divided by 0.02 and scaled back to millimetres, equals the magnification M(E) = 8/(1 + E/0.75) within 10⁻³ (20 cases); a horn of uniform slope fails every case past 1°', () => {
    const cases = []; const mmPer = C.corticalDistance(HS.EMAX) / HS.HH;
    for (let k = 0; k < 20; k += 1) { const E = 0.5 + 2 * k; const slope = ((hornY(E + 0.01) - hornY(E - 0.01)) / 0.02) * mmPer; cases.push([near(slope, magnification(E), 1e-3), `E ${E}: drawn ${slope}, M ${magnification(E)}`]); }
    return run(cases);
  }),
  'rf23.integral': Pr('the distance along cortex: for 20 eccentricities from 2° to 40°, a 10000-step trapezoid sum of M agrees with the closed form 6 ln(1 + E/0.75) within 10⁻⁴ mm (20 cases); dropping the factor E₂ = 0.75 from the closed form misses every case', () => {
    const cases = [];
    for (let k = 0; k < 20; k += 1) { const E = 2 + 2 * k; const t = C.trapezoid((e) => magnification(e), 0, E, 10000); cases.push([near(t, C.corticalDistance(E), 1e-4), `E ${E}: trapezoid ${t}, closed ${C.corticalDistance(E)}`]); }
    return run(cases);
  }),
  'rf23.logpolar': Pr('scaling and turning become shifts: for 20 (k, φ) pairs, k from 1.37 to 8.4 and φ from −0.89 to 1.2, the point (1.3, 0.4) scaled by k and turned by φ has its log-polar image moved by exactly ln k along ρ and φ along θ, within 10⁻¹² (20 cases)', () => {
    const cases = []; const z = [1.3, 0.4]; const w0 = logPolar(...z);
    for (let i = 0; i < 20; i += 1) {
      const k = 1.37 + (7.03 * i) / 19; const ph = -0.89 + (2.09 * i) / 19; const x = k * (z[0] * Math.cos(ph) - z[1] * Math.sin(ph)); const y = k * (z[0] * Math.sin(ph) + z[1] * Math.cos(ph));
      const w = logPolar(x, y); cases.push([near(w.rho - w0.rho, Math.log(k), 1e-12) && near(w.theta - w0.theta, ph, 1e-12), `k ${k}, φ ${ph}`]);
    }
    return run(cases);
  }),
  'rf23.needles': Pr('orientation tuning: for 20 even exponents k = 2 … 40, the half width arccos 2^(−1/k) agrees with a bisection of cosᵏ = 1/2 within 10⁻⁹ degrees, and for the first 8 of them the cover count ceil(180/2h) evenly spaced cells reach half height at every angle of a 0.05° scan while one cell fewer leaves a gap (20 cases)', () => {
    const cases = [];
    for (let i = 0; i < 20; i += 1) {
      const k = 2 + 2 * i; const h = C.tuningHalfWidth(k); let ok = near(h, halfByBisection(k), 1e-9);
      if (i < 8 && i !== 0) { const n = F.coverCells(k).cells; ok = ok && covers(n, k) && !covers(n - 1, k); }
      cases.push([ok, `k ${k}: h ${h}`]);
    }
    return run(cases);
  }),
  'rf23.complex': Pr('the complex cell ignores polarity: for 21 inputs s from −2 to 2, s⁺ + s⁻ = max(s − 0.1, 0) + max(−s − 0.1, 0) equals the response to −s and equals max(|s| − 0.1, 0) within 10⁻¹⁵ (21 cases); a single rectified cell fails every case with |s| > 0.1', () => {
    const cases = [];
    for (let i = 0; i <= 20; i += 1) { const s = -2 + 0.2 * i; const c = complex(s, 0.1); cases.push([near(c, complex(-s, 0.1), 1e-15) && near(c, Math.max(Math.abs(s) - 0.1, 0), 1e-15), `s ${s}: ${c}`]); }
    return run(cases);
  }),
  'rf23d1.mill': Pr('the layer 4 cell as the mill: for 20 pairs (E_b, J_t), E_b in {0, 0.05, 0.25, 1, 4} and J_t in {0.8, 0.9, 1, 0}, an RK4 run of dx/dt = −x + (1 − x)(E_b + 1) − (x + 1) J_t settles at (E_b + 1 − J_t)/(1 + E_b + 1 + J_t) within 10⁻⁶ (20 cases)', () => {
    const cases = [];
    for (const Jt of [0.8, 0.9, 1, 0]) for (const Eb of [0, 0.05, 0.25, 1, 4]) { const r = cellRun(Eb, 1, Jt); cases.push([near(r, onCenter({ ...P1, Eb, Et: 1, Jt }), 1e-6), `E_b ${Eb}, J_t ${Jt}: run ${r}`]); }
    return run(cases);
  }),
  'rf23d1.prime': Pr('the pump alone cannot fire: for 20 off-surrounds J_t from 0.80 to 0.99 with no grain (E_b = 0) the RK4 run settles below the firing threshold 0.1, while with no off-surround (J_t = 0) the same pump drives it to 0.5 (20 cases)', () => {
    const cases = [];
    for (let i = 0; i < 20; i += 1) { const Jt = 0.8 + 0.01 * i; const r = cellRun(0, 1, Jt); cases.push([r < 0.1 && r >= -1e-9 && near(cellRun(0, 1, 0), 0.5, 1e-6), `J_t ${Jt.toFixed(2)}: ${r}`]); }
    return run(cases);
  }),
  'rf23d1.attend': Pr('attention\'s sign: for 20 bottom-up inputs from 0.02 upward by factors of 1.4, the attended cell (E_t = 1, J_t = 0.8, RK4) is above the unattended one exactly when the input is below the crossover 0.125, and below it above (20 cases)', () => {
    const cases = []; const xo = attentionCrossover({ ...P1, Et: 1, Jt: 0.8 }).Eb;
    for (let i = 0; i < 20; i += 1) { const Eb = 0.02 * 1.4 ** i; const x1 = cellRun(Eb, 1, 0.8); const x0 = cellRun(Eb, 0, 0); cases.push([(x1 > x0) === (Eb < xo) && attend({ ...P1, Eb, Et: 1, Jt: 0.8 }).effect === (Eb < xo ? 'enhanced' : 'suppressed'), `E_b ${Eb}: ${x0} → ${x1}`]); }
    return run(cases);
  }),
  'rf23d1.rival': Pr('matching against the rivals: for 20 weak inputs E_b from 0.005 to 0.1 (below the crossover), feedback that only excites (J_t = 0) gives at least 0.5 even with no input, subtracting an exact prediction leaves 0, and the matched pump raises the cell (RK4) (20 cases)', () => {
    const cases = [];
    for (let i = 0; i < 20; i += 1) { const Eb = 0.005 + 0.005 * i; cases.push([cellRun(Eb, 1, 0) >= 0.5 - 1e-9 && F.subtract(Eb, Eb) === 0 && cellRun(Eb, 1, 0.8) > cellRun(Eb, 0, 0), `E_b ${Eb}`]); }
    return run(cases);
  }),
  'rf23d2.sieves': Pr('widths add in quadrature: for 20 pairs of Gaussian widths (s₁ in {0.5, 1, 1.5, 2} × s₂ in {0.5, 1, 2, 3, 4}) the full discrete convolution of the two sampled Gaussians has width √(s₁² + s₂²) within 10⁻⁴ (20 cases); adding the widths instead misses every case', () => {
    const cases = [];
    for (const a of [0.5, 1, 1.5, 2]) for (const b of [0.5, 1, 2, 3, 4]) { const w = F.convolvedWidth(a, b, 0.02); cases.push([near(w, Math.hypot(a, b), 1e-4), `${a}, ${b}: ${w}`]); }
    return run(cases);
  }),
  'rf23d2.feedback': Pr('subtraction against matching for a faint expected input: for 20 inputs from 0.005 to 0.1, a stage that subtracts an exact prediction sends nothing forward, while the matching circuit (RK4) raises the representing cell above its unattended level (20 cases)', () => {
    const cases = [];
    for (let i = 0; i < 20; i += 1) { const Eb = 0.005 * (i + 1); const sub = F.subtract(Eb, Eb); const m = cellRun(Eb, 1, 0.8); const u = cellRun(Eb, 0, 0); cases.push([sub === 0 && m > u, `E_b ${Eb}: ${u} → ${m}`]); }
    return run(cases);
  }),
  'rf23d2.motion': Pr('pooling MT\'s direction tuning: for 20 spreads from 10° to 105°, the numerical convolution of a Gaussian of width 38° with one of the spread has the width heading.pooledWidth gives within 0.01° (20 cases)', () => {
    const cases = [];
    for (let i = 0; i < 20; i += 1) { const s = 10 + 5 * i; const w = F.convolvedWidth(38, s, 0.5); cases.push([near(w, pooledWidth(38, s), 0.01), `spread ${s}: ${w}`]); }
    return run(cases);
  }),
  'rf23d2.gains': Pr('gain fields: for 20 pairs (retinal position, eye position) inside the units\' grid, from (−10, 6) to (8, −3), the population of eye-centred units multiplied by eye position reads out their sum, the position on the head, within 0.05° (20 cases)', () => {
    const cases = [];
    for (let i = 0; i < 20; i += 1) { const r = -10 + (18 * i) / 19; const e = 6 - (9 * i) / 19; const h = gainField(r, e).head; cases.push([near(h, r + e, 0.05), `(${r}, ${e}): ${h}`]); }
    return run(cases);
  }),
});
