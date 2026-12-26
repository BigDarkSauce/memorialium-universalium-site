/**
 * Plate kind "signal-store" (cmrb lesson u3): what a recurrent shunting on-centre off-surround network stores once its
 * inputs are gone depends on its signal function (js/core/cmrb/signal.js recurrent; Chapter 1, section F).
 *   dx_i/dt = −A x_i + (B − x_i) f(x_i) − x_i Σ_{k≠i} f(x_k)
 * plate: { x0: [start pattern], A, B, T, signals: ['linear' | 'slower' | 'faster' | 'sigmoid'], K? (sigmoid half-point) }
 *   step 0 the pattern the inputs left; step k the pattern stored after time T under signals[k − 1]
 *   asks (value): { what: 'survivors', k } cells still active (above 0.001) · { what: 'x', k, i } · { what: 'total', k }
 *   asks (pick):  { what: 'single' } the signal (an option's value is its name) that leaves exactly one cell active ·
 *                 { what: 'keeps' } the signal that keeps every ratio of the pattern
 */
import { recurrent, power, sigmoid } from '../../../core/cmrb/signal.js';
import { makeKind, num, isNum, isNums, pos } from './cmrb-view.js';

const NAMES = Object.freeze({ linear: { en: 'linear', ru: 'линейный' }, slower: { en: 'slower than linear', ru: 'медленнее линейного' }, faster: { en: 'faster than linear', ru: 'быстрее линейного' }, sigmoid: { en: 'sigmoid', ru: 'сигмоида' } });
const LAW = Object.freeze({ linear: 'f(w) = w', slower: 'f(w) = √w', faster: 'f(w) = w²', sigmoid: 'f(w) = w²/(K² + w²)' });
const fOf = (p, name) => (name === 'linear' ? power(1) : name === 'slower' ? power(0.5) : name === 'faster' ? power(2) : sigmoid(p.K ?? 0.2));
const runOf = (p, name) => recurrent(p.x0, fOf(p, name), { A: p.A, B: p.B, dt: 0.01, T: p.T });
const alive = (r) => r.x.filter((v) => v > 1e-3).length;
const ours = { en: 'Our toy parameters; each stored pattern integrated from the law.', ru: 'Параметры наши; каждый узор получен решением уравнения.' };
const kOf = (p, a) => (Number.isInteger(a?.k) && a.k >= 1 && a.k <= p.signals.length ? a.k - 1 : null);
const keeps = (p, name) => { const r = runOf(p, name); const t0 = p.x0.reduce((s, v) => s + v, 0); return r.x.every((v, i) => Math.abs(v / r.total - p.x0[i] / t0) < 1e-4); };

export const { KIND, check, steps, answer, test, order, facts, draw, view, askBar } = makeKind({
  KIND: 'signal-store',
  check: (p) => (isNums(p.x0, 0, 1, 2, 8) && pos(p.A) && pos(p.B) && isNum(p.T, 1, 2000) && Array.isArray(p.signals) && p.signals.length >= 1 && p.signals.length <= 4 && p.signals.every((s) => Object.hasOwn(NAMES, s)) && (p.K === undefined || isNum(p.K, 0.01, 1))
    ? [] : ['a signal-store plate has a start pattern of 2 to 8 values, A, B > 0, a time T and 1 to 4 signals']),
  steps: (p) => p.signals.length,
  view(p, { step, hide }) {
    const name = step ? p.signals[step - 1] : null; const r = name ? runOf(p, name) : null; const xs = r ? r.x : p.x0;
    const bars = xs.map((v, i) => ({ id: `x${i}`, label: { en: `cell ${i + 1}`, ru: `клетка ${i + 1}` }, value: v, shown: num(v), tone: name ? 'mercury' : 'sand' }));
    const lines = ['dx/dt = −A x + (B − x) f(x_i) − x Σ_{k≠i} f(x_k)', ...(name ? [`${LAW[name]}${name === 'sigmoid' ? `,  K = ${p.K ?? 0.2}` : ''}  ·  active cells: ${hide && ['survivors', 'single'].includes(hide.what) ? '?' : alive(r)}`] : [])];
    return { lines, bars, max: p.B, caption: ours, cue: name ? `stored under ${NAMES[name].en}` : 'the pattern the inputs left' };
  },
  answer(p, a) {
    const k = kOf(p, a); if (k === null) return null; const r = runOf(p, p.signals[k]);
    if (a.what === 'survivors') return alive(r);
    if (a.what === 'total') return r.total;
    if (a.what === 'x' && Number.isInteger(a.i) && a.i >= 1 && a.i <= p.x0.length) return r.x[a.i - 1];
    return null;
  },
  test: (p, a, v) => Object.hasOwn(NAMES, v) && p.signals.includes(v) && (a?.what === 'single' ? alive(runOf(p, v)) === 1 && p.signals.filter((s) => alive(runOf(p, s)) === 1).length === 1 : a?.what === 'keeps' ? keeps(p, v) && p.signals.filter((s) => keeps(p, s)).length === 1 : false),
  askBar: (p, a) => (a?.what === 'x' ? `x${a.i - 1}` : null),
});
export const SIGNAL_NAMES = NAMES;
