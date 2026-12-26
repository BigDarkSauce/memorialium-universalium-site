/**
 * Proofs of film c03's analogies (docs/rebuild/cinema/02-MATTER.md): each runs over twenty cases or more with the same functions
 * the sets draw with (js/core/cmrb/shunting.js, signal.js, c03-readout.js, and the scene functions of c03-sets*.js).
 */
import { P as proof } from '../../../dive-kit.js';
import { every } from '../../../episodes/ep01-parts.js';
import { uncoupled, equilibrium, reflectanceShare, shiftCurve, weberShift } from '../../../../core/cmrb/shunting.js';
import { rk4, recurrent, power, sigmoid, survivorLevel } from '../../../../core/cmrb/signal.js';
import { readout } from '../../../../core/cmrb/c03-readout.js';
import { halfUp } from '../../../../core/cmrb/round.js';
import { PATTERN, tubesLevels, tubesInput, THETA } from './c03-sets.js';
import { slideOf, J1 } from './c03-sets2.js';

const close = (a, b, eps = 1e-9) => Math.abs(a - b) <= eps * Math.max(1, Math.abs(a), Math.abs(b));
const range = (n, fn) => Array.from({ length: n }, (_, k) => fn(k));
/** Feedforward shunting rows dx_i/dt = −A x_i + (B − x_i) I_i − x_i Σ_{k≠i} I_k integrated by RK4 from rest (an independent route to their rest). */
const rowsRK4 = (In, { A, B }) => { const tot = In.reduce((a, b) => a + b, 0); const dt = 0.5 / (A + tot); return rk4((x, o) => { for (let i = 0; i < In.length; i += 1) o[i] = -A * x[i] + (B - x[i]) * In[i] - x[i] * (tot - In[i]); }, In.map(() => 0), dt, 200); };
/** A deterministic pattern generator (golden-ratio steps), so proofs need no randomness. */
const pattern = (n, seed) => { const raw = range(n, (i) => 0.05 + (((seed + 1) * 0.618034 + i * 0.7548777) % 1)); const s = raw.reduce((a, b) => a + b, 0); return raw.map((v) => v / s); };

export const PROOFS = Object.freeze({
  'c03.tubes': proof('An uncoupled cell never passes its ceiling B, and as the total input grows every cell nears B whatever its share: at a thousand times the cells, the spread of activities falls below 2% of B; the tubes drawn are those values plus a tremble of 0.035 at most.', () => every(range(24, (k) => ({ n: 4 + (k % 9), seed: k, B: 0.5 + (k % 4) * 0.5, A: 0.5 + (k % 3) })), ({ n, seed, A, B }) => {
    const th = pattern(n, seed);
    for (const I of [0.01, 1, 10, 1e3, 1e5]) if (uncoupled(th.map((t) => t * I), { A, B }).some((x) => !(x >= 0 && x < B))) return `passes B at I = ${I}`;
    const big = uncoupled(th.map((t) => t * 1e3 * n * A / Math.min(...th) / n), { A, B });
    if (Math.max(...big) - Math.min(...big) > 0.02 * B) return 'pattern survives saturation';
    for (const l of [1, 9, 13, 20, 27]) { const lv = tubesLevels(l); const x = uncoupled(PATTERN.map((t) => t * tubesInput(l)), { A: 1, B: 1 }); if (lv.some((v, i) => Math.abs(v - Math.min(1, Math.max(0, x[i]))) > 0.035 + 1e-12)) return `tubes drawn off the law at ${l}`; }
    return true;
  })),
  'c03.pie': proof('The pie is the shunting network\'s shares: for 24 disk and ring reflectances under lights from 0.001 to 1000, the disk\'s share of the activity of the two rows integrated by RK4 equals the closed form θ_d = R_d/(R_d + R_a) (reflectanceShare) whatever the light (constancy), the two shares sum to one, and the share grows when the ring darkens or the disk alone is lit twice; with reflectances 0.5 and 0.4 or 0.2, θ_d = 0.556 and 0.714 (against hand arithmetic 5/9 and 5/7), and lighting the disk twice gives 0.714.', () => {
    const cases = range(24, (k) => ({ Rd: 0.1 + 0.035 * k, Ra: 0.9 - 0.03 * k, L: 10 ** ((k % 7) - 3) }));
    const share = (Rd, Ra, Ld = 1, La = 1, L = 1) => { const x = rowsRK4([Rd * Ld * L, Ra * La * L], { A: 1, B: 1 }); return [x[0] / (x[0] + x[1]), x[1] / (x[0] + x[1])]; };
    const r = every(cases, ({ Rd, Ra, L }) => {
      const base = reflectanceShare({ Rd, Ra }); const [d, a] = share(Rd, Ra, 1, 1, L);
      if (!close(d, base, 1e-9)) return `network share ${d} under light ${L}, closed form ${base}`;
      if (!close(d + a, 1, 1e-12) || !close(a, reflectanceShare({ Rd: Ra, Ra: Rd }), 1e-9)) return 'shares do not sum to one';
      const darker = share(Rd, Ra / 2)[0]; const lit = share(Rd, Ra, 2, 1)[0];
      if (!(darker > base) || !(lit > base) || !close(darker, reflectanceShare({ Rd, Ra: Ra / 2 }), 1e-9)) return 'contrast fails';
      return true;
    });
    if (r.ok && (Math.abs(reflectanceShare({ Rd: 0.5, Ra: 0.4 }) - 5 / 9) > 1e-12 || Math.abs(reflectanceShare({ Rd: 0.5, Ra: 0.2 }) - 5 / 7) > 1e-12)) return { ok: false, cases: r.cases, fault: 'hand arithmetic disagrees' };
    if (!r.ok) return r;
    const nums = [reflectanceShare({ Rd: 0.5, Ra: 0.4 }), reflectanceShare({ Rd: 0.5, Ra: 0.2 }), reflectanceShare({ Rd: 0.5, Ra: 0.4, Ld: 2 })].map((v) => halfUp(v, 3));
    if (nums.join() !== '0.556,0.714,0.714') return { ok: false, cases: r.cases, fault: nums.join() };
    if (!close(THETA.reduce((a, b) => a + b, 0), 1)) return { ok: false, cases: r.cases, fault: 'pie slices do not sum to one' };
    return r;
  }),
  'c03.derive-1': proof('Seats filled at (B − x)·I_i and emptied at A·x (and, with the back door, at x·J_i) settle where the algebra says: integrating each law by RK4 lands on B·I_i/(A + I_i) for the lone row and on B·I_i/(A + I) for the coupled rows, for every crowd and pattern tried.', () => every(range(24, (k) => ({ th: pattern(3, k), I: 10 ** ((k % 6) - 1), A: 0.5 + (k % 3) * 0.5, B: 1 + (k % 2) })), ({ th, I, A, B }) => {
    const In = th.map((t) => t * I); const tot = In.reduce((a, b) => a + b, 0);
    const lone = rk4((x, o) => { for (let i = 0; i < 3; i += 1) o[i] = -A * x[i] + (B - x[i]) * In[i]; }, [0, 0, 0], 30 / (A + Math.min(...In)) / 3000, 3000);
    const coupled = rk4((x, o) => { for (let i = 0; i < 3; i += 1) o[i] = -A * x[i] + (B - x[i]) * In[i] - x[i] * (tot - In[i]); }, [0, 0, 0], 0.2 / (A + tot), 400);
    const u = uncoupled(In, { A, B }); const e = equilibrium(In, { A, B }).x;
    for (let i = 0; i < 3; i += 1) { if (!close(lone[i], u[i], 1e-6)) return `lone row ${i}: ${lone[i]} vs ${u[i]}`; if (!close(coupled[i], e[i], 1e-6)) return `coupled row ${i}`; }
    return true;
  })),
  'c03.derive-1-total': proof('The total of the shunting rows is B·I/(A + I): for 30 patterns and inputs from 0.001 to 1e6, the rows integrated by RK4 add up to the total the film prints (equilibrium) and to the closed form B·I/(A + I), the total tripled input gives is larger, and both stay below the ceiling B.', () => every(range(30, (k) => ({ th: pattern(2 + (k % 6), k), I: 10 ** ((k % 10) - 3), A: 0.2 + (k % 4) * 0.4, B: 0.5 + (k % 3) })), ({ th, I, A, B }) => {
    const sum = (v) => v.reduce((a, b) => a + b, 0);
    const X = sum(rowsRK4(th.map((t) => t * I), { A, B })); const X3 = sum(rowsRK4(th.map((t) => t * I * 3), { A, B }));
    if (!close(X, equilibrium(th.map((t) => t * I), { A, B }).total, 1e-9)) return 'integrated columns do not add to the printed total';
    if (!close(X, (B * I) / (A + I), 1e-9)) return `total ${X} is not BI/(A + I)`;
    if (!(X < B && X3 > X && X3 < B)) return 'total not bounded or not rising';
    return true;
  })),
  'c03.window': proof('Sliding the response curve by S = ln((A + J2)/(A + J1)) lays it exactly on the curve for the larger surround, at every point, with the same maximum; half maximum falls at e^K = A + J; the film slides its one brass curve by that S.', () => every(range(24, (k) => ({ A: 0.5 + (k % 4) * 0.5, B: 1 + (k % 3), J1: 0.5 * (1 + (k % 5)), J2: 2 + 3 * (k % 7) })), ({ A, B, J1: a, J2: b }) => {
    const S = weberShift({ A, J1: a, J2: b }).shift;
    for (let K = -4; K <= 8; K += 0.25) if (!close(shiftCurve(K + S, b, { A, B }), shiftCurve(K, a, { A, B }), 1e-12)) return `K = ${K}`;
    if (!close(shiftCurve(Math.log(A + b), b, { A, B }), B / 2)) return 'half maximum misplaced';
    if (A === 1 && !close(slideOf(b), weberShift({ A: 1, J1, J2: b }).shift)) return 'film slides by another S';
    return true;
  })),
  'c03.gardens': proof('Run to rest, the recurrent shunting network stores what its signal decides: linear keeps every ratio, slower-than-linear makes all equal, faster-than-linear leaves only the largest, and the sigmoid stores its survivors at the closed-form level of (A + m)x² − Bx + AK² = 0.', () => {
    const p = { A: 0.1, B: 1, dt: 0.01, T: 400 };
    const starts = range(5, (k) => { const base = pattern(5, k + 3).map((v) => 0.6 * v); return base.map((v, i) => v + 1e-3 * i); });
    const cases = starts.flatMap((x0) => ['linear', 'slower', 'faster', 'sigmoid'].map((kind) => ({ x0, kind })));
    return every(cases, ({ x0, kind }) => {
      const tot0 = x0.reduce((a, b) => a + b, 0); const top = x0.indexOf(Math.max(...x0));
      if (kind === 'linear') { const r = recurrent(x0, power(1), p); return r.ratios.every((q, i) => Math.abs(q - x0[i] / tot0) < 1e-6) && Math.abs(r.total - (p.B - p.A)) < 1e-3 ? true : 'ratios moved'; }
      if (kind === 'slower') { const r = recurrent(x0, power(0.5), p); return Math.max(...r.x) - Math.min(...r.x) < 1e-3 ? true : 'not equalised'; }
      if (kind === 'faster') { const r = recurrent(x0, power(2), p); return r.ratios[top] > 0.999 ? true : 'no single winner'; }
      const r = recurrent(x0, sigmoid(0.2), p); const alive = r.x.filter((v) => v > 1e-3); const lv = survivorLevel(alive.length, { A: p.A, B: p.B, K: 0.2 });
      return alive.length >= 1 && alive.every((v) => Math.abs(v - lv.stored) < 1e-3) && r.x[top] > 1e-3 ? true : 'survivors off the closed form';
    });
  }),
  'c03.primacy': proof('A uniform rehearsal wave performs the stored items in the order of their activities, largest first: a strict primacy gradient is read out 1, 2, ..., n, and a gradient with a later item above an earlier one is flagged at that pair.', () => every(range(30, (k) => ({ n: 3 + (k % 6), seed: k })), ({ n, seed }) => {
    const x = pattern(n, seed).map((v) => v * 0.9);
    const { order, firstError } = readout(x, { threshold: 1 });
    const want = x.map((v, i) => [v, i]).sort((a, b) => b[0] - a[0] || a[1] - b[1]).map(([, i]) => i);
    if (order.join() !== want.join()) return 'order is not by size';
    const strict = [...x].sort((a, b) => b - a);
    const r = readout(strict, { threshold: 1 });
    if (r.order.join() !== range(n, (i) => i).join() || r.firstError) return 'primacy gradient misread';
    const bad = x.findIndex((v, i) => i + 1 < n && x[i + 1] >= v);
    return (bad < 0 ? firstError === null : firstError[0] === bad) ? true : 'first error misplaced';
  })),
});
