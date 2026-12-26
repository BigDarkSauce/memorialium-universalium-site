/**
 * Plate kind "gate" (cmrb lessons u2, u4): the two slow memories of the book's laws, computed by js/core/cmrb/gate.js and
 * learn.js. Drawn as cisterns of water (MTM) or piles of sand shaped through a sieve (LTM) in js/lesson3/kinds/gate.js.
 *
 * law "mtm": { A, B, S: [signals] }   the habituative transmitter dy/dt = A(B − y) − S y.
 *   step 0 the law; 1 the resting store y* = AB/(A + S) for each signal; 2 the gated output T = S y* = ABS/(A + S)
 *   asks (value): { what: 'y', i } · { what: 'T', i }      (i counts the signals from 1)
 * law "ltm": { h, z0, M, t, gates: [f] }   gated steepest descent dz/dt = M f (h − z): the trace moves toward the sampled
 *   value h only while its gate f is open; z(t) = h + (z0 − h) e^(−M f t).   step 0 every trace at z0; 1 each trace at t
 *   asks (value): { what: 'z', i }
 */
import * as G from '../../../core/cmrb/gate.js';
import { gsd } from '../../../core/cmrb/learn.js';
import { makeKind, num, isNum, isNums, pos } from './cmrb-view.js';

const ours = { en: 'Our toy parameters; every level computed from the law.', ru: 'Параметры наши; каждый уровень посчитан по закону.' };
const at = (list, a) => (Number.isInteger(a?.i) && a.i >= 1 && a.i <= list.length ? a.i - 1 : null);

const LAWS = {
  mtm: {
    check: (p) => (pos(p.A) && pos(p.B) && isNums(p.S, 0, 1e3, 1, 4) ? [] : ['an MTM plate has A, B > 0 and 1 to 4 signals S ≥ 0']),
    steps: () => 2,
    view(p, step) {
      const st = p.S.map((s) => G.steady(s, p));
      const lines = ['dy/dt = A(B − y) − S y', ...(step >= 1 ? ['y* = AB/(A + S)'] : []), ...(step >= 2 ? ['T = S y* = ABS/(A + S)'] : [])];
      const bars = step === 0 ? p.S.map((s, i) => ({ id: `s${i}`, label: { en: `signal S = ${s}`, ru: `сигнал S = ${s}` }, value: s, shown: num(s, 1), tone: 'sand' }))
        : [...st.map((r, i) => ({ id: `y${i}`, label: { en: `store, S = ${p.S[i]}`, ru: `запас, S = ${p.S[i]}` }, value: r.y, shown: num(r.y), tone: 'water' })),
          ...(step >= 2 ? st.map((r, i) => ({ id: `T${i}`, label: { en: `output, S = ${p.S[i]}`, ru: `выход, S = ${p.S[i]}` }, value: r.T, shown: num(r.T), tone: 'gold', sep: i === 0 })) : [])];
      return { lines, bars, max: step === 0 ? Math.max(...p.S) : p.B, ceiling: step ? { value: p.B, label: { en: 'full B', ru: 'полный B' } } : null, caption: ours, cue: ['the signals', 'the store drains with use', 'the output still grows'][step] };
    },
    answer(p, a) { const i = at(p.S, a); if (i === null) return null; const r = G.steady(p.S[i], p); return a.what === 'y' ? r.y : a.what === 'T' ? r.T : null; },
    bar: (p, a) => (a?.what === 'y' || a?.what === 'T' ? `${a.what}${a.i - 1}` : null),
  },
  ltm: {
    check: (p) => (isNum(p.h, -10, 10) && isNum(p.z0, -10, 10) && pos(p.M) && isNum(p.t, 0, 1e3) && isNums(p.gates, 0, 10, 2, 5) ? [] : ['an LTM plate has h, z0, M > 0, t ≥ 0 and 2 to 5 gates f ≥ 0']),
    steps: () => 1,
    view(p, step) {
      const z = p.gates.map((f) => (step === 0 ? p.z0 : gsd(p.z0, p.h, p.M, f, p.t)));
      const lines = ['dz/dt = M f (h − z)', ...(step >= 1 ? ['z(t) = h + (z0 − h) e^(−M f t)'] : [])];
      const bars = [...z.map((v, i) => ({ id: `z${i}`, label: { en: `gate f = ${p.gates[i]}`, ru: `ворота f = ${p.gates[i]}` }, value: v, shown: num(v), tone: p.gates[i] === 0 ? 'sand' : 'gold' })),
        { id: 'h', label: { en: 'sampled h', ru: 'образец h' }, value: p.h, shown: num(p.h, 2), tone: 'mercury', sep: true }];
      return { lines, bars, max: Math.max(p.h, p.z0), caption: ours, cue: step ? 'traces after the sampling time' : 'every trace starts alike' };
    },
    answer(p, a) { const i = at(p.gates, a); return a?.what === 'z' && i !== null ? gsd(p.z0, p.h, p.M, p.gates[i], p.t) : null; },
    bar: (p, a) => (a?.what === 'z' ? `z${a.i - 1}` : null),
  },
};
const law = (p) => LAWS[p?.law] ?? null;

export const { KIND, check, steps, answer, test, order, facts, draw, view, askBar } = makeKind({
  KIND: 'gate',
  check: (p) => (law(p) ? law(p).check(p) : ['a gate plate\'s law is "mtm" or "ltm"']),
  steps: (p) => law(p).steps(p),
  view: (p, { step }) => law(p).view(p, step),
  answer: (p, a) => law(p).answer(p, a),
  askBar: (p, a) => law(p)?.bar(p, a) ?? null,
});
