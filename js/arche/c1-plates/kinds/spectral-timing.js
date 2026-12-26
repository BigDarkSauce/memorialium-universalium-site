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
import { site, startWindow, valueAt } from '../../../core/cmrb/timing.js';
import { procedure } from '../../../core/cmrb/c20-gates.js';
import { makeKind, num, isNum, isNums } from './cmrb-view.js';
import { masked } from './cmrb-mask.js';

const ours = { en: 'Our parameters: 60 sites, rates 0.08 to 6 per s, five trials, RK4. The book prints the laws, not the numbers.', ru: 'Наши параметры: 60 узлов, скорости от 0.08 до 6 в секунду, пять проб. Книга даёт законы, а не числа.' };
const LAW = 'R = Σ_i f(x_i) y_i z_i · dz_i/dt = E f(x_i) y_i (−z_i + I_US)';
const at = (list, i) => (Number.isInteger(i) && i >= 1 && i <= list.length ? i - 1 : null);
const KEY = { peak: 'peak', width: 'fwhm', ratio: 'ratio', amp: 'amp' };

/*
 * Models added for u20's remaining acts (2026-12-26):
 * model "sites": { rates: [per s] }   single sites of the spectrum, no learning (timing.js site): step 0 the rates; 1 the time
 *   of each gated signal's peak; 2 its full width at half maximum; 3 its height (slower: later, wider, lower).
 *   asks (value): { what: 'peak'|'width'|'amp', i }
 * model "procedure": { cases: [[cs, isi]] }   delay or trace (c20-gates.js procedure): step 0 each CS duration and ISI; 1 the
 *   stimulus-free gap.   asks (value): { what: 'gap', i }   (pick) { what: 'trace' }: the case (value i) with a gap
 * model "window": { isi, probes: [s] }   START's timed inhibition of the orienting system (timing.js startWindow, our toy:
 *   mismatch 1, vigilance 0.5, gain 10): step 0 the protected window's start and end; 1 R at each probe over its peak; 2 the
 *   orienting excess m − gain R/R_peak at each probe (a reset above 0.5).   asks (value): { what: 'start'|'end' } ·
 *   { what: 'frac', i }   (pick) { what: 'resets' }: the probe (value i) where a missing reward resets
 * model "trial": { isi }   one trial's events in time: the guard (window start), the blink's onset and peak (our cerebellar
 *   toy), the guard's end.   asks (value): { what: 'at', event }   (order) { what: 'events' }: event ids in time order (all
 *   times hidden while it waits)
 */
const toyW = { en: 'Our START toy: mismatch 1, vigilance 0.5, gain 10; R from our spectrum (RK4).', ru: 'Наша игрушка: рассогласование 1, бдительность 0.5, усиление 10; отклик из нашего спектра.' };
const oursSites = { en: 'Single sites, no learning: the book\'s laws, our parameters (RK4).', ru: 'Отдельные узлы без обучения: законы книги, наши параметры.' };
const oursProc = { en: 'Our trials: C = how long the cue lasts, U = when the puff starts (s).', ru: 'Наши пробы: З — сколько длится знак, У — когда начинается струя (с).' };
// listed out of time order, so the stage never tells the order the act asks for
const EVENTS = { peak: { en: 'peak', ru: 'пик' }, end: { en: 'off', ru: 'конец' }, onset: { en: 'start', ru: 'начало' }, guard: { en: 'guard', ru: 'охрана' } };
const eventsOf = (p) => { const w = startWindow({ isi: p.isi }); const c = cerebellum({ isi: p.isi }); return { guard: w.start, onset: c.onset, peak: c.peak, end: w.end }; };
const fracOf = (p, t) => { const r = train({ isis: [p.isi] }); return valueAt(r, 'R', t) / r.amp; };
const MORE = {
  sites: {
    check: (p) => (isNums(p.rates, 0.08, 6, 2, 5) && new Set(p.rates).size === p.rates.length ? [] : ['a sites plate has 2 to 5 distinct rates between 0.08 and 6 per s']),
    steps: () => 3,
    view(p, step) {
      const k = ['r', 'peak', 'fwhm', 'amp'][step];
      const bars = p.rates.map((r, i) => { const v = step === 0 ? r : site(r)[k]; return { id: `${k}${i}`, label: { en: `${num(r, 1)}/s`, ru: `${num(r, 1)}/с` }, value: v, shown: num(v, step === 0 ? 2 : 3), tone: step === 3 ? 'gold' : 'sand' }; });
      const lines = ['dx/dt = r [−A x + (1 − B x) I] · dy/dt = C (1 − y) − D f(x) y', ['each site differs only in its rate r', 'peak time of the gated signal f(x) y', 'its full width at half its peak', 'its height'][step]];
      return { lines, bars, max: Math.max(...bars.map((b) => b.value)), caption: oursSites, cue: ['rates of the spectrum', 'slower peaks later', 'and wider', 'and lower'][step] };
    },
    answer(p, a) { const i = at(p.rates, a?.i); const k = { peak: 'peak', width: 'fwhm', amp: 'amp' }[a?.what]; return i !== null && k ? site(p.rates[i])[k] : null; },
  },
  procedure: {
    check: (p) => (Array.isArray(p.cases) && p.cases.length >= 2 && p.cases.length <= 4 && p.cases.every((c) => isNums(c, 0.05, 3, 2, 2)) ? [] : ['a procedure plate has 2 to 4 cases [CS duration, ISI] in seconds']),
    steps: () => 1,
    view(p, step) {
      const bars = step === 0 ? p.cases.flatMap(([cs, isi], i) => [{ id: `cs${i}`, label: { en: `C${i + 1}`, ru: `З${i + 1}` }, value: cs, shown: num(cs, 2), tone: 'sand', sep: i > 0 }, { id: `us${i}`, label: { en: `U${i + 1}`, ru: `У${i + 1}` }, value: isi, shown: num(isi, 2), tone: 'gold' }])
        : p.cases.map(([cs, isi], i) => { const g = procedure({ cs, isi }).gap; return { id: `gap${i}`, label: { en: `gap ${i + 1}`, ru: `пауза ${i + 1}` }, value: g, shown: num(g, 2), tone: 'ember' }; });
      return { lines: ['CS from 0 for its duration · US at the ISI', ...(step ? ['gap = ISI − CS when the CS ends first'] : [])], bars, max: Math.max(...p.cases.flat()), caption: oursProc, cue: step ? 'a stimulus-free gap' : 'when each cue ends' };
    },
    answer(p, a) { const i = at(p.cases, a?.i); return a?.what === 'gap' && i !== null ? procedure({ cs: p.cases[i][0], isi: p.cases[i][1] }).gap : null; },
    test(p, a, v) { const i = at(p.cases, v); if (a?.what !== 'trace' || i === null) return false; const t = p.cases.map(([cs, isi]) => procedure({ cs, isi }).trace); return t[i] && t.filter(Boolean).length === 1; },
  },
  window: {
    check: (p) => (isNum(p.isi, 0.2, 2) && isNums(p.probes, 0.05, 4, 2, 4) ? [] : ['a window plate has an ISI between 0.2 and 2 s and 2 to 4 probe times']),
    steps: () => 2,
    view(p, step) {
      const w = startWindow({ isi: p.isi }); const plab = (t) => ({ en: `at ${num(t, 2)} s`, ru: `в ${num(t, 2)} с` });
      const bars = step === 0 ? [{ id: 'ws', label: { en: 'guard on', ru: 'охрана с' }, value: w.start, shown: num(w.start, 3), tone: 'sand' }, { id: 'wp', label: { en: 'R peak', ru: 'пик R' }, value: w.peak, shown: num(w.peak, 3), tone: 'gold' }, { id: 'we', label: { en: 'guard off', ru: 'охрана до' }, value: w.end, shown: num(w.end, 3), tone: 'sand' }]
        : p.probes.map((t, i) => { const v = step === 1 ? fracOf(p, t) : w.at(t).excess; return { id: `${step === 1 ? 'f' : 'x'}${i}`, label: plab(t), value: v, shown: num(v, step === 1 ? 2 : 3), tone: step === 2 && v > 0.5 ? 'ember' : 'gold' }; });
      const lines = [`trained at ISI = ${num(p.isi, 2)} s · probes at ${p.probes.map((t) => num(t, 2)).join(', ')} s`, 'orienting fires iff m − g R(t)/R_peak > ρ', ['the protected window', 'R at each moment over its peak', 'the orienting excess (reset above 0.5)'][step]];
      return { lines, bars, min: step === 2 ? Math.min(0, ...bars.map((b) => b.value)) : 0, max: step === 1 ? 1 : Math.max(...bars.map((b) => b.value), 0.1), ceiling: step === 2 ? { value: 0.5, label: { en: 'ρ', ru: 'ρ' } } : undefined, caption: toyW, cue: ['guarded from cue to past the reward', 'present all along, largest at the end', 'only a late absence resets'][step] };
    },
    answer(p, a) {
      const w = startWindow({ isi: p.isi });
      if (a?.what === 'start') return w.start; if (a?.what === 'end') return w.end;
      const i = at(p.probes, a?.i); return a?.what === 'frac' && i !== null ? fracOf(p, p.probes[i]) : null;
    },
    test(p, a, v) { const i = at(p.probes, v); if (a?.what !== 'resets' || i === null) return false; const w = startWindow({ isi: p.isi }); const r = p.probes.map((t) => w.at(t).reset); return r[i] && r.filter(Boolean).length === 1; },
  },
  trial: {
    check: (p) => (isNum(p.isi, 0.2, 2) ? [] : ['a trial plate has an ISI between 0.2 and 2 s']),
    steps: () => 0,
    view(p, step, hide) {
      const e = eventsOf(p); const blind = hide?.what === 'events';
      const bars = Object.keys(EVENTS).map((k) => ({ id: `e${k}`, label: EVENTS[k], value: blind ? NaN : e[k], shown: blind ? '?' : num(e[k], 3), tone: k === 'onset' || k === 'peak' ? 'gold' : 'sand' }));
      return { lines: [`CS at 0, US at ISI = ${num(p.isi, 2)} s`, 'hippocampal guard (START) and cerebellar release'], bars, max: Math.max(...Object.values(e)), ceiling: { value: p.isi, label: { en: 'US', ru: 'БС' } }, caption: toyW, cue: blind ? 'order the events' : 'one trial, two timers' };
    },
    answer(p, a) { return a?.what === 'at' && Object.hasOwn(EVENTS, a.event) ? eventsOf(p)[a.event] : null; },
    order(p, a, values) {
      if (a?.what !== 'events' || !values.every((v) => Object.hasOwn(EVENTS, v))) return null;
      const e = eventsOf(p); return [...values].sort((x, y) => e[x] - e[y]);
    },
  },
};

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
  ...MORE,
};
const model = (p) => MODELS[p?.model] ?? null;
const keyOf = (p, a) => { if (!a) return null; try { const v = model(p).answer(p, a); return typeof v === 'number' ? v : null; } catch { return null; } };

export const { KIND, check, steps, answer, test, order, facts, draw, view, askBar } = makeKind({
  KIND: 'spectral-timing',
  check: (p) => (model(p) ? model(p).check(p) : ['a spectral-timing plate\'s model is "weber", "two", "cerebellum", "sites", "procedure", "window" or "trial"']),
  steps: (p) => model(p).steps(p),
  view: (p, { step, hide }) => { const v = model(p).view(p, step, hide); return { ...v, bars: masked(v.bars, keyOf(p, hide)) }; },
  answer: (p, a) => model(p).answer(p, a),
  test: (p, a, v) => model(p).test?.(p, a, v) ?? false,
  order: (p, a, values) => model(p).order?.(p, a, values) ?? null,
});
