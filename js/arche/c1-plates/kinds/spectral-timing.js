/**
 * Plate kind "spectral-timing" (cmrb lesson u20; station c20): adaptively timed learning, computed by js/core/cmrb/timing.js
 * (train, weberTable: a spectrum of 60 habituatively gated sites, RK4) and c20-gates.js (cerebellum). Drawn on the stage by the
 * shared cmrb set (lesson3/kinds/spectral-timing.js): hourglass sand, gold at the timed peak.
 *
 * model "weber": { isis: [s] }   trained at each interstimulus interval (five trials), recalled with the CS alone. Step 0 the
 *   ISIs; 1 the time of the response's peak; 2 its full width at half maximum; 3 width / peak (the Weber fraction).
 *   asks (value): { what: 'peak'|'width'|'ratio'|'amp', i }
 * model "two": { isis: [s, s] }   trials alternate between two ISIs: step 0 the ISIs; 1 the times of the recalled peaks; 2 their
 *   heights.   asks (value): { what: 'at'|'height', k }
 * model "cerebellum": { isi }   our cerebellar toy: step 0 the conditioned response's onset and peak time with the cerebellar
 *   cortex intact; 1 after it is ablated (the timing is lost, the response comes early).
 *   asks (value): { what: 'onset'|'peak', ablated }
 */
import { train, weberTable } from '../../../core/cmrb/timing.js';
import { cerebellum } from '../../../core/cmrb/c20-gates.js';
import { makeKind, num, isNum, isNums } from './cmrb-view.js';
import { masked } from './cmrb-mask.js';

const ours = { en: 'Our parameters: 60 sites, rates 0.08 to 6 per s, five trials, RK4. The book prints the laws, not the numbers.', ru: 'Наши параметры: 60 узлов, скорости от 0.08 до 6 в секунду, пять проб. Книга даёт законы, а не числа.' };
const LAW = 'R = Σ_i f(x_i) y_i z_i · dz_i/dt = E f(x_i) y_i (−z_i + I_US)';
const at = (list, i) => (Number.isInteger(i) && i >= 1 && i <= list.length ? i - 1 : null);
const KEY = { peak: 'peak', width: 'fwhm', ratio: 'ratio', amp: 'amp' };

const MODELS = {
  weber: {
    check: (p) => (isNums(p.isis, 0.1, 3, 2, 4) ? [] : ['a weber plate has 2 to 4 ISIs between 0.1 and 3 s']),
    steps: () => 3,
    view(p, step) {
      const t = weberTable(p.isis);
      const k = ['isi', 'peak', 'fwhm', 'ratio'][step];
      const bars = t.map((r, i) => ({ id: `${k}${i}`, label: { en: `ISI ${num(p.isis[i], 2)} s`, ru: `интервал ${num(p.isis[i], 2)} с` }, value: r[k], shown: num(r[k], step === 0 ? 2 : 3), tone: step === 3 ? 'gold' : 'sand' }));
      const lines = [LAW, ...(step === 1 ? ['peak time of R on recall'] : step === 2 ? ['full width of R at half its peak'] : step === 3 ? ['Weber fraction: width / peak time'] : [])];
      return { lines, bars, max: step === 3 ? 1 : Math.max(...p.isis, ...t.map((r) => r[k])), caption: ours, cue: ['the intervals trained', 'the peak lands near the ISI', 'the width grows with it', 'width in proportion'][step] };
    },
    answer(p, a) { const i = at(p.isis, a?.i); return i !== null && KEY[a.what] ? weberTable(p.isis)[i][KEY[a.what]] : null; },
  },
  two: {
    check: (p) => (isNums(p.isis, 0.1, 3, 2, 2) && p.isis[0] < p.isis[1] ? [] : ['a two plate has two increasing ISIs']),
    steps: () => 2,
    view(p, step) {
      const m = train({ isis: p.isis }).maxima;
      const bars = step === 0 ? p.isis.map((v, i) => ({ id: `i${i}`, label: { en: `ISI ${i + 1}`, ru: `интервал ${i + 1}` }, value: v, shown: num(v, 2), tone: 'sand' }))
        : m.map(([t, h], k) => ({ id: `${step === 1 ? 't' : 'h'}${k}`, label: { en: `peak ${k + 1}`, ru: `пик ${k + 1}` }, value: step === 1 ? t : h, shown: num(step === 1 ? t : h, 3), tone: 'gold' }));
      return { lines: [LAW, 'trials alternate between the two intervals'], bars, max: step === 2 ? Math.max(...m.map((x) => x[1])) : Math.max(...p.isis, ...m.map((x) => x[0])), caption: ours, cue: ['two intervals', 'two peaks in time', 'their heights'][step] };
    },
    answer(p, a) { const m = train({ isis: p.isis }).maxima; const k = at(m, a?.k); if (k === null) return null; return a.what === 'at' ? m[k][0] : a.what === 'height' ? m[k][1] : null; },
  },
  cerebellum: {
    check: (p) => (isNum(p.isi, 0.2, 2) ? [] : ['a cerebellum plate has an ISI between 0.2 and 2 s']),
    steps: () => 1,
    view(p, step) {
      const two = [false, true].slice(0, step + 1).map((ablated) => ({ ablated, r: cerebellum({ isi: p.isi, ablated }) }));
      const bars = two.flatMap(({ ablated, r }, j) => [
        { id: `on${j}`, label: { en: `onset, ${ablated ? 'ablated' : 'intact'}`, ru: `начало, ${ablated ? 'удалена' : 'цела'}` }, value: r.onset, shown: num(r.onset, 3), tone: 'sand', sep: j > 0 },
        { id: `pk${j}`, label: { en: `peak, ${ablated ? 'ablated' : 'intact'}`, ru: `пик, ${ablated ? 'удалена' : 'цела'}` }, value: r.peak, shown: num(r.peak, 3), tone: ablated ? 'ember' : 'gold' }]);
      return { lines: [`CS onset at 0, US at ISI = ${num(p.isi, 2)} s`, 'Purkinje inhibition of the deep nuclei, lifted at the learned time'], bars, max: p.isi, ceiling: { value: p.isi, label: { en: 'US', ru: 'БС' } }, caption: { en: 'Our cerebellar toy: the book states the circuit, not these numbers.', ru: 'Наша игрушка мозжечка: книга описывает контур, а не эти числа.' }, cue: step ? 'without the cortex: early' : 'the response is timed' };
    },
    answer(p, a) { if (a?.what !== 'onset' && a?.what !== 'peak') return null; return cerebellum({ isi: p.isi, ablated: Boolean(a.ablated) })[a.what]; },
  },
};
const model = (p) => MODELS[p?.model] ?? null;
const keyOf = (p, a) => { if (!a) return null; try { const v = model(p).answer(p, a); return typeof v === 'number' ? v : null; } catch { return null; } };

export const { KIND, check, steps, answer, test, order, facts, draw, view, askBar } = makeKind({
  KIND: 'spectral-timing',
  check: (p) => (model(p) ? model(p).check(p) : ['a spectral-timing plate\'s model is "weber", "two" or "cerebellum"']),
  steps: (p) => model(p).steps(p),
  view: (p, { step, hide }) => { const v = model(p).view(p, step); return { ...v, bars: masked(v.bars, keyOf(p, hide)) }; },
  answer: (p, a) => model(p).answer(p, a),
});
