/**
 * Plate kind "wm-gradient" (cmrb lesson u3): a list stored in working memory as a gradient of activities, read out by a
 * rehearsal wave (js/core/cmrb/c03-readout.js; Chapter 1, section E). The wave w(t) = rate·t rises in every cell alike; cell i
 * is performed when x_i + w(t) reaches the threshold Γ, at t_i = (Γ − x_i)/rate, then inhibits itself.
 * plate: { x: [stored activities], threshold, rate }   step 0 the stored gradient; step 1 the wave and each item's time
 *   asks (value): { what: 'time', i } · (order) { what: 'recall' }: items (values: item numbers from 1) in the order performed
 */
import { readout } from '../../../core/cmrb/c03-readout.js';
import { makeKind, num, isNum, isNums } from './cmrb-view.js';

const ours = { en: 'Our toy gradient and threshold; times computed from the wave.', ru: 'Градиент и порог наши; времена посчитаны по волне.' };

export const { KIND, check, steps, answer, test, order, facts, draw, view, askBar } = makeKind({
  KIND: 'wm-gradient',
  check: (p) => (isNums(p.x, 0, 1, 3, 8) && isNum(p.threshold, 0.01, 10) && isNum(p.rate ?? 1, 0.01, 10) && p.x.every((v) => v < p.threshold) ? [] : ['a gradient plate stores 3 to 8 activities below its threshold and has a positive rate']),
  steps: () => 1,
  view(p, { step, hide }) {
    const r = readout(p.x, { threshold: p.threshold, rate: p.rate ?? 1 });
    const open = hide?.what === 'recall';
    const bars = step === 0 || open
      ? p.x.map((v, i) => ({ id: `x${i}`, label: { en: `item ${i + 1}`, ru: `пункт ${i + 1}` }, value: v, shown: num(v, 2), tone: 'mercury' }))
      : r.times.map((t, i) => ({ id: `t${i}`, label: { en: `item ${i + 1}`, ru: `пункт ${i + 1}` }, value: t, shown: num(t, 2), tone: 'gold' }));
    const lines = ['stored: x_1, x_2, … · wave w(t) = rate·t', ...(step >= 1 && !open ? [`performed when x_i + w(t) = Γ = ${num(p.threshold, 2)}: t_i = (Γ − x_i)/rate`] : [])];
    return { lines, bars, max: step === 0 || open ? p.threshold : Math.max(...r.times), ceiling: step === 0 || open ? { value: p.threshold, label: { en: 'threshold Γ', ru: 'порог Γ' } } : null, caption: ours, cue: step && !open ? 'times to threshold' : 'the stored gradient' };
  },
  answer: (p, a) => (a?.what === 'time' && Number.isInteger(a.i) && a.i >= 1 && a.i <= p.x.length ? readout(p.x, { threshold: p.threshold, rate: p.rate ?? 1 }).times[a.i - 1] : null),
  order(p, a, values) {
    if (a?.what !== 'recall') return null;
    const seq = readout(p.x, { threshold: p.threshold, rate: p.rate ?? 1 }).order.map((i) => i + 1);
    if (new Set(p.x).size !== p.x.length) return null; // ties: no single order
    return seq.filter((n) => values.includes(n));
  },
  askBar: (p, a) => (a?.what === 'time' ? `t${a.i - 1}` : null),
});
