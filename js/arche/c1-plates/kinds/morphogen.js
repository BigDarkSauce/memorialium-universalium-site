/**
 * Plate kind "morphogen" (cmrb lesson u22; station c22): a universal developmental code, computed by js/core/cmrb/morph.js (the
 * French flag, Gierer-Meinhardt corrected and run by RK4) and c22-code.js (three memories, three clocks). Drawn on the stage by
 * the shared cmrb set (lesson3/kinds/morphogen.js).
 *
 * model "flag": { sizes: [cells] }   a gradient over relative position read by a shunting tissue (x_i = B I_i/(A + I), each cell
 *   compares x_i with the largest): step 0 the blue, white and red bands at each size; 1 the same tissue read by fixed absolute
 *   thresholds tuned for 12 cells.   asks (value): { what: 'band', i, colour: 'B'|'W'|'R', absolute }
 * model "turing": { Ax, Ay, Dx, Dy, sizes: [cells] }   activator x and inhibitor y (f = g = x²): step 0 the inhibitor's diffusion
 *   D_y against the threshold D_x A_y (3 + 2√2)/A_x above which a flat tissue breaks into peaks; 1 the peaks after T = 600 at
 *   each size.   asks (value): { what: 'critical' } · { what: 'peaks', i }
 * model "clocks": {}   one cell's three memories, each from its own law: step 0 their rates; 1 the time each needs to settle
 *   within 1 % of its end.   asks (value): { what: 'rate'|'time', which: 'stm'|'mtm'|'ltm' }
 */
import { flag, absoluteFlag, gmCriticalDy, gmSimulate } from '../../../core/cmrb/morph.js';
import { cascade } from '../../../core/cmrb/c22-code.js';
import { makeKind, num, isNum, isNums, pos } from './cmrb-view.js';
import { masked } from './cmrb-mask.js';

const at = (list, i) => (Number.isInteger(i) && i >= 1 && i <= list.length ? i - 1 : null);
const COL = { B: { en: 'blue', ru: 'синий' }, W: { en: 'white', ru: 'белый' }, R: { en: 'red', ru: 'красный' } };
const TONE = { B: 'water', W: 'ice', R: 'ember' };
const MEM = { stm: { en: 'STM: activity', ru: 'КП: активность' }, mtm: { en: 'MTM: transmitter', ru: 'СП: медиатор' }, ltm: { en: 'LTM: trace', ru: 'ДП: след' } };
const bandsOf = (n, absolute) => (absolute ? absoluteFlag(n) : flag(n)).bands;
const gm = (p, n) => gmSimulate({ n, Ax: p.Ax, Ay: p.Ay, Dx: p.Dx, Dy: p.Dy, T: 600, dt: 0.01 });

const MODELS = {
  flag: {
    check: (p) => (Array.isArray(p.sizes) && p.sizes.length >= 2 && p.sizes.length <= 3 && p.sizes.every((n) => Number.isInteger(n) && n >= 6 && n <= 96) ? [] : ['a flag plate has 2 or 3 tissue sizes of 6 to 96 cells']),
    steps: () => 1,
    view(p, step) {
      const bars = p.sizes.flatMap((n, i) => { const b = bandsOf(n, step === 1); return ['B', 'W', 'R'].map((c, j) => ({ id: `${step}${i}${c}`, label: { en: `${n}: ${COL[c].en}`, ru: `${n}: ${COL[c].ru}` }, value: b[j], shown: num(b[j], 0), tone: TONE[c], sep: i > 0 && j === 0 })); });
      const lines = ['I_i = e^(−2 p_i), p_i = relative position · x_i = B I_i/(A + I)', step ? 'absolute thresholds, tuned for 12 cells' : 'each cell reads x_i / max x: blue above e^(−2/3), red below e^(−4/3)', `tissues of ${p.sizes.join(', ')} cells`];
      return { lines, bars, max: Math.max(...p.sizes), caption: { en: 'Our toy gradient; bands counted from the computed activities.', ru: 'Наш игрушечный градиент; полосы сосчитаны по активностям.' }, cue: step ? 'fixed thresholds lose the proportions' : 'the bands keep their proportions' };
    },
    answer(p, a) { const i = at(p.sizes, a?.i); const j = ['B', 'W', 'R'].indexOf(a?.colour); return a?.what === 'band' && i !== null && j >= 0 ? bandsOf(p.sizes[i], Boolean(a.absolute))[j] : null; },
  },
  turing: {
    check: (p) => (pos(p.Ax) && pos(p.Ay) && pos(p.Dx) && isNum(p.Dy, 0.1, 100) && Array.isArray(p.sizes) && p.sizes.length >= 2 && p.sizes.length <= 3 && p.sizes.every((n) => Number.isInteger(n) && n >= 10 && n <= 160) ? [] : ['a turing plate has A_x, A_y, D_x > 0, D_y and 2 or 3 sizes of 10 to 160 cells']),
    steps: () => 1,
    view(p, step, hide) {
      const crit = gmCriticalDy(p);
      const bars = step === 0 ? [{ id: 'dy', label: { en: 'inhibitor spread D_y', ru: 'растекание тормоза D_y' }, value: p.Dy, shown: num(p.Dy, 2), tone: 'sand' }, { id: 'crit', label: { en: 'threshold', ru: 'порог' }, value: crit, shown: num(crit, 2), tone: 'ember' }]
        : p.sizes.map((n, i) => { const c = gm(p, n).count; return { id: `pk${i}`, label: { en: `${n} cells`, ru: `${n} клеток` }, value: c, shown: num(c, 0), tone: 'ember' }; });
      const lines = ['dx/dt = x²/y − A_x x + D_x ∂²x/∂w² · dy/dt = x² − A_y y + D_y ∂²y/∂w²', step ? 'peaks of x after T = 600 (RK4, dt = 0.01)' : `flat tissue unstable when D_y > ${num(3 + 2 * Math.SQRT2, 2)} D_x A_y/A_x (3 + 2 times root 2)${hide?.what === 'peaks' ? '' : ` · tissues of ${p.sizes.join(', ')} cells`}`];
      return { lines, bars, max: step ? Math.max(...bars.map((b) => b.value)) : Math.max(p.Dy, crit), caption: { en: `Our toy: Ax = ${p.Ax}, Ay = ${p.Ay}, Dx = ${p.Dx}, Dy = ${p.Dy}; the printed −Ay x corrected to −Ay y.`, ru: `Наша игрушка: Ax = ${p.Ax}, Ay = ${p.Ay}, Dx = ${p.Dx}, Dy = ${p.Dy}; опечатка −Ay x исправлена на −Ay y.` }, cue: step ? 'peaks multiply with size' : 'when the flat tissue breaks' };
    },
    answer(p, a) { if (a?.what === 'critical') return gmCriticalDy(p); const i = at(p.sizes, a?.i); return a?.what === 'peaks' && i !== null ? gm(p, p.sizes[i]).count : null; },
  },
  clocks: {
    check: () => [],
    steps: () => 1,
    view(p, step) {
      const c = cascade();
      const bars = ['stm', 'mtm', 'ltm'].map((k) => ({ id: `${step ? 't' : 'r'}${k}`, label: MEM[k], value: step ? c[k].t : c[k].rate, shown: num(step ? c[k].t : c[k].rate, 2), tone: ['gold', 'water', 'sand'][['stm', 'mtm', 'ltm'].indexOf(k)] }));
      const lines = ['STM dx/dt = −A x + (B − x) I · MTM dy/dt = A_g(1 − y) − S y · LTM dz/dt = ε f (1 − z)', step ? 'time to settle within 1 % of the end' : 'rates: A + I, A_g + S, ε f'];
      return { lines, bars, max: Math.max(...bars.map((b) => b.value)), caption: { en: 'Our rates, chosen to sit decades apart; times computed.', ru: 'Наши скорости, разнесённые на порядки; времена посчитаны.' }, cue: step ? 'a cascade of time scales' : 'three rates' };
    },
    answer(p, a) { const c = cascade(); if (!Object.hasOwn(MEM, a?.which)) return null; return a.what === 'rate' ? c[a.which].rate : a.what === 'time' ? c[a.which].t : null; },
  },
};
const model = (p) => MODELS[p?.model] ?? null;
const keyOf = (p, a) => { if (!a) return null; try { const v = model(p).answer(p, a); return typeof v === 'number' ? v : null; } catch { return null; } };

export const { KIND, check, steps, answer, test, order, facts, draw, view, askBar } = makeKind({
  KIND: 'morphogen',
  check: (p) => (model(p) ? model(p).check(p) : ['a morphogen plate\'s model is "flag", "turing" or "clocks"']),
  steps: (p) => model(p).steps(p),
  view: (p, { step, hide }) => { const v = model(p).view(p, step, hide); return { ...v, bars: masked(v.bars, keyOf(p, hide)) }; },
  answer: (p, a) => model(p).answer(p, a),
});
