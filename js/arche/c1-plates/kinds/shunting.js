/**
 * Plate kind "shunting" (cmrb lessons u2, u3): the shunting on-centre off-surround network, computed by
 * js/core/cmrb/shunting.js. Drawn as mercury columns under a ceiling B (js/lesson3/kinds/shunting.js).
 *
 * model "network": { I: [inputs], A, B, k }   step 0 the inputs; 1 uncoupled cells under k times the inputs (they saturate);
 *                                             2 the ratios θ_i; 3 the shunting network's x_i; 4 the same under k times the inputs
 *   asks (value): { what: 'theta', i } · { what: 'x', i, scaled? } · { what: 'total', scaled? } · { what: 'unc', i }
 * model "compare": { I: [levels], A, B }      one cell: 1 additive x = I/A (no bound); 2 shunting x = B I/(A + I) (below B)
 *   asks (value): { what: 'add', i } · { what: 'shunt', i }
 * model "reflect": { Rd, Ra: [annulus reflectances] }   equal areas, one light: the disk's share θ_d (constancy and contrast)
 *   asks (value): { what: 'disk', i }
 * model "weber": { A, J1, J2 }                 step 1 half-maximum inputs A + J; step 2 the shift S = ln((A + J2)/(A + J1))
 *   asks (value): { what: 'shift' } · { what: 'factor' } · { what: 'half', i } (i = 1 or 2)
 * model "hyper": { I: [inputs], A, B, C }      the hyperpolarised network: x_i = ((B + C) I/(A + I))(θ_i − C/(B + C))
 *   asks (value): { what: 'level' } · { what: 'x', i } · { what: 'silence' } (the B/C that silences a uniform input)
 * i counts from 1.
 */
import * as S from '../../../core/cmrb/shunting.js';
import { makeKind, num, isNum, isNums, pos } from './cmrb-view.js';

const W = Object.freeze({
  input: { en: 'input', ru: 'вход' }, cell: { en: 'cell', ru: 'клетка' }, share: { en: 'share', ru: 'доля' },
  ceiling: { en: 'ceiling B', ru: 'потолок B' }, total: { en: 'total', ru: 'сумма' },
  add: { en: 'additive', ru: 'аддитивная' }, shunt: { en: 'shunting', ru: 'шунтирующая' },
  annulus: { en: 'ring', ru: 'кольцо' }, half: { en: 'half-max', ru: 'полумаксимум' },
  ours: { en: 'Our toy parameters; every value computed by the shunting law.', ru: 'Параметры наши; все значения посчитаны по закону шунтирования.' },
});
const lab = (w, n) => ({ en: `${w.en} ${n}`, ru: `${w.ru} ${n}` });
const sum = (xs) => xs.reduce((a, b) => a + b, 0);
const idx = (plate, ask, list) => (Number.isInteger(ask?.i) && ask.i >= 1 && ask.i <= list.length ? ask.i - 1 : null);

const MODELS = {
  network: {
    check: (p) => (isNums(p.I, 0, 1e4, 2, 8) && pos(p.A) && pos(p.B) && isNum(p.k, 2, 1e4) && sum(p.I) > 0 ? [] : ['a network has 2 to 8 inputs, A, B > 0 and a factor k ≥ 2']),
    steps: () => 4,
    view(p, step) {
      const net = S.equilibrium(p.I, p); const big = S.equilibrium(p.I.map((v) => v * p.k), p);
      const unc = p.I.map((v) => S.uncoupled(v * p.k, p));
      const lines = ['dx/dt = −A x + (B − x) I_i − x Σ_{k≠i} I_k'];
      let bars; let ceiling = null;
      if (step === 0) bars = p.I.map((v, i) => ({ id: `in${i}`, label: lab(W.input, i + 1), value: v, shown: num(v, 2), tone: 'sand' }));
      else if (step === 1) { lines[0] = `uncoupled: x = B·kI/(A + kI), k = ${p.k}`; bars = unc.map((v, i) => ({ id: `unc${i}`, label: lab(W.cell, i + 1), value: v, shown: num(v), tone: 'mercury' })); ceiling = { value: p.B, label: W.ceiling }; }
      else if (step === 2) { lines.push('θ_i = I_i / Σ I_k'); bars = net.theta.map((v, i) => ({ id: `th${i}`, label: lab(W.share, i + 1), value: v, shown: num(v), tone: 'gold' })); }
      else {
        const r = step === 3 ? net : big;
        lines.push(step === 3 ? 'x_i = B I_i / (A + Σ I_k)' : `x_i = B kI_i / (A + kΣ I_k), k = ${p.k}`);
        bars = [...r.x.map((v, i) => ({ id: `${step === 3 ? 'x' : 'xk'}${i}`, label: lab(W.cell, i + 1), value: v, shown: num(v), tone: 'mercury' })),
          { id: step === 3 ? 'tot' : 'totk', label: W.total, value: r.total, shown: num(r.total), tone: 'gold', sep: true }];
        ceiling = { value: p.B, label: W.ceiling };
      }
      return { lines, bars, max: step === 0 ? Math.max(...p.I) : p.B, ceiling, caption: W.ours, cue: ['inputs', 'uncoupled cells saturate', 'shares of the pattern', 'shunting network', `${p.k} times brighter`][step] };
    },
    answer(p, a) {
      const i = idx(p, a, p.I); const r = S.equilibrium(a?.scaled ? p.I.map((v) => v * p.k) : p.I, p);
      if (a?.what === 'theta' && i !== null) return r.theta[i];
      if (a?.what === 'x' && i !== null) return r.x[i];
      if (a?.what === 'total') return r.total;
      if (a?.what === 'unc' && i !== null) return S.uncoupled(p.I[i] * p.k, p);
      return null;
    },
    bar: (p, a) => (a?.what === 'theta' ? `th${a.i - 1}` : a?.what === 'x' ? `${a.scaled ? 'xk' : 'x'}${a.i - 1}` : a?.what === 'total' ? (a.scaled ? 'totk' : 'tot') : a?.what === 'unc' ? `unc${a.i - 1}` : null),
  },
  compare: {
    check: (p) => (isNums(p.I, 1e-6, 1e4, 2, 6) && pos(p.A) && pos(p.B) ? [] : ['a comparison has 2 to 6 input levels and A, B > 0']),
    steps: () => 2,
    view(p, step) {
      const add = p.I.map((v) => v / p.A); const sh = p.I.map((v) => S.uncoupled(v, p));
      const lines = ['additive: dx/dt = −A x + I', ...(step >= 2 ? ['shunting: dx/dt = −A x + (B − x) I'] : [])];
      const bars = step === 0 ? p.I.map((v, i) => ({ id: `in${i}`, label: { en: `I = ${v}`, ru: `I = ${v}` }, value: v, shown: num(v, 1), tone: 'sand' }))
        : (step === 1 ? add : sh).map((v, i) => ({ id: `${step === 1 ? 'add' : 'sh'}${i}`, label: { en: `I = ${p.I[i]}`, ru: `I = ${p.I[i]}` }, value: v, shown: num(v, 2), tone: step === 1 ? 'ember' : 'mercury' }));
      return { lines, bars, max: Math.max(...(step === 0 ? p.I : step === 1 ? add : [p.B])), ceiling: step === 2 ? { value: p.B, label: W.ceiling } : null, caption: W.ours, cue: ['input levels', 'additive cell: no bound', 'shunting cell: below B'][step] };
    },
    answer: (p, a) => { const i = idx(p, a, p.I); if (i === null) return null; return a.what === 'add' ? p.I[i] / p.A : a.what === 'shunt' ? S.uncoupled(p.I[i], p) : null; },
    bar: (p, a) => (a?.what === 'add' ? `add${a.i - 1}` : a?.what === 'shunt' ? `sh${a.i - 1}` : null),
  },
  reflect: {
    check: (p) => (isNum(p.Rd, 0.01, 1) && isNums(p.Ra, 0.01, 1, 1, 4) ? [] : ['a reflectance plate has a disk Rd and 1 to 4 rings Ra in (0, 1]']),
    steps: () => 1,
    view(p, step) {
      const sh = p.Ra.map((Ra) => S.reflectanceShare({ Rd: p.Rd, Ra }));
      const bars = step === 0 ? [{ id: 'rd', label: { en: 'disk', ru: 'диск' }, value: p.Rd, shown: num(p.Rd, 2), tone: 'gold' }, ...p.Ra.map((v, i) => ({ id: `ra${i}`, label: lab(W.annulus, i + 1), value: v, shown: num(v, 2), tone: 'sand' }))]
        : sh.map((v, i) => ({ id: `d${i}`, label: { en: `disk, ring ${i + 1}`, ru: `диск, кольцо ${i + 1}` }, value: v, shown: num(v), tone: 'gold' }));
      return { lines: ['θ_d = R_d L / (R_d L + R_a L) = R_d / (R_d + R_a)'], bars, max: 1, caption: W.ours, cue: step ? 'the disk’s share' : 'reflectances' };
    },
    answer: (p, a) => { const i = idx(p, a, p.Ra); return a?.what === 'disk' && i !== null ? S.reflectanceShare({ Rd: p.Rd, Ra: p.Ra[i] }) : null; },
    bar: (p, a) => (a?.what === 'disk' ? `d${a.i - 1}` : null),
  },
  weber: {
    check: (p) => (pos(p.A) && isNum(p.J1, 0, 1e4) && isNum(p.J2, 0, 1e4) && p.J2 > p.J1 ? [] : ['a Weber plate has A > 0 and surrounds J2 > J1 ≥ 0']),
    steps: () => 2,
    view(p, step) {
      const w = S.weberShift(p);
      const lines = ['x = B e^K / (A + e^K + J),  K = ln I_i', ...(step >= 1 ? ['half of B where e^K = A + J'] : []), ...(step >= 2 ? [`S = ln((A + J2)/(A + J1)) = ${num(w.shift, 2)}`] : [])];
      const bars = step === 0 ? [{ id: 'j1', label: { en: 'surround J1', ru: 'окружение J1' }, value: p.J1, shown: num(p.J1, 1), tone: 'sand' }, { id: 'j2', label: { en: 'surround J2', ru: 'окружение J2' }, value: p.J2, shown: num(p.J2, 1), tone: 'sand' }]
        : [{ id: 'h1', label: { en: 'half-max, J1', ru: 'полумаксимум, J1' }, value: p.A + p.J1, shown: num(p.A + p.J1, 1), tone: 'mercury' }, { id: 'h2', label: { en: 'half-max, J2', ru: 'полумаксимум, J2' }, value: p.A + p.J2, shown: num(p.A + p.J2, 1), tone: 'mercury' },
          ...(step >= 2 ? [{ id: 'f', label: { en: 'factor', ru: 'множитель' }, value: w.factor, shown: num(w.factor, 1), tone: 'gold', sep: true }] : [])];
      return { lines, bars, max: Math.max(p.J2, p.A + p.J2), caption: W.ours, cue: ['two surrounds', 'half-maximum inputs', 'the curve slides'][step] };
    },
    answer: (p, a) => { const w = S.weberShift(p); return a?.what === 'shift' ? w.shift : a?.what === 'factor' ? w.factor : a?.what === 'half' && (a.i === 1 || a.i === 2) ? p.A + (a.i === 1 ? p.J1 : p.J2) : null; },
    bar: (p, a) => (a?.what === 'factor' ? 'f' : a?.what === 'half' ? `h${a.i}` : null),
    hideLine: (a) => a?.what === 'shift',
  },
  hyper: {
    check: (p) => (isNums(p.I, 0, 1e4, 2, 10) && pos(p.A) && pos(p.B) && pos(p.C) && sum(p.I) > 0 ? [] : ['a hyperpolarised network has 2 to 10 inputs and A, B, C > 0']),
    steps: () => 2,
    view(p, step) {
      const r = S.hyperpolarizing(p.I, p);
      const lines = ['dx/dt = −A x + (B − x) I_i − (x + C) Σ_{k≠i} I_k', ...(step >= 1 ? [`x_i = ((B + C) I/(A + I)) (θ_i − C/(B + C)),  C/(B + C) = ${num(r.level, 2)}`] : [])];
      const bars = step < 2 ? r.theta.map((v, i) => ({ id: `th${i}`, label: { en: `θ${i + 1}`, ru: `θ${i + 1}` }, value: v, shown: num(v, 2), tone: v > r.level + 1e-12 ? 'gold' : 'sand' }))
        : r.x.map((v, i) => ({ id: `x${i}`, label: { en: `x${i + 1}`, ru: `x${i + 1}` }, value: v, shown: num(v, 2), tone: v > 1e-12 ? 'mercury' : 'ice' }));
      return { lines, bars, max: step < 2 ? Math.max(...r.theta) : Math.max(...r.x), caption: W.ours, cue: ['the shares', 'the adaptation level', 'only shares above it stay'][step], cueHidden: 'the adaptation level: ?' };
    },
    answer(p, a) {
      const r = S.hyperpolarizing(p.I, p); const i = idx(p, a, p.I);
      if (a?.what === 'level') return r.level;
      if (a?.what === 'x' && i !== null) return r.x[i];
      if (a?.what === 'silence') return p.I.length - 1;
      return null;
    },
    bar: (p, a) => (a?.what === 'x' ? `x${a.i - 1}` : null),
    hideLine: (a) => a?.what === 'level',
  },
};
const model = (p) => MODELS[p?.model] ?? null;

export const { KIND, check, steps, answer, test, order, facts, draw, view, askBar } = makeKind({
  KIND: 'shunting',
  check: (p) => (model(p) ? model(p).check(p) : [`a shunting plate's model is one of ${Object.keys(MODELS).join(', ')}`]),
  steps: (p) => model(p).steps(p),
  view(p, { step, hide }) {
    const v = model(p).view(p, step);
    if (hide && model(p).hideLine?.(hide)) return { ...v, lines: v.lines.map((l) => l.replace(/= [−\d.]+$/, '= ?')) };
    return v;
  },
  answer: (p, a) => model(p).answer(p, a),
  askBar: (p, a) => model(p)?.bar(p, a) ?? null,
  extra: (p) => [model(p).answer(p, { what: 'shift' }), model(p).answer(p, { what: 'level' }), model(p).answer(p, { what: 'silence' })].filter((x) => typeof x === 'number'),
});
