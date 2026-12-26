/**
 * Plate kind "wm-gradient" (cmrb lessons u3, u17, u19): a list stored in working memory as a gradient of activities.
 *
 * model "readout" (the default, no model field; lesson u3; js/core/cmrb/c03-readout.js, Chapter 1, section E): a rehearsal wave
 *   w(t) = rate·t rises in every cell alike; cell i is performed when x_i + w(t) reaches the threshold Γ, at
 *   t_i = (Γ − x_i)/rate, then inhibits itself.
 *   plate: { x: [stored activities], threshold, rate }   step 0 the stored gradient; step 1 the wave and each item's time
 *   asks (value): { what: 'time', i } · (order) { what: 'recall' }: items (values: item numbers from 1) in the order performed
 * model "slice" (lesson u17; js/core/cmrb/wm.js algebraic, c17-wm.js slicing and recallOrder): { w, n }   each new item shunts
 *   every stored activity by w and takes the freed 1 − w: x_1 = w^(n−1), x_i = w^(n−i)(1 − w). Step k shows the gradient after
 *   k + 1 items.   asks (value): { what: 'x', i } (after all n) · { what: 'min' } (the position of the smallest)
 *   (order) { what: 'recall' }: item numbers in the order competitive queuing reads them, largest first
 * model "invariance" (lesson u17; wm.js chunkInput): { items: [letters], x: [stored], w, more: [letters] }   a list chunk learned
 *   the stored pattern (weights z = x); its input is T = Σ x_i z_i. Step 0 the stored items and T; 1 after the new items arrive:
 *   every old item times w, the freed 1 − w shared by the newcomers, T times w, ratios kept.
 *   asks (value): { what: 'x', i, after } · { what: 'input', after } · { what: 'ratio' } (x_1/x_2, before and after alike)
 * model "gated" (lesson u19; c19-pfc.js gatedStore): { stream: [{ f, gate? }], want, r, cut }   items pass a task sieve (feature
 *   `want`) and are stored while the gate is open, as a primacy gradient r^(k−1); a reset empties the store. Step 0 the stored
 *   gradient after the first `cut` items; 1 after the whole stream.
 *   asks (value): { what: 'level', k, after } · { what: 'stored', after } · { what: 'flushed' }
 */
import { readout } from '../../../core/cmrb/c03-readout.js';
import { algebraic, minimumAt, chunkInput } from '../../../core/cmrb/wm.js';
import { slicing, recallOrder } from '../../../core/cmrb/c17-wm.js';
import { gatedStore } from '../../../core/cmrb/c19-pfc.js';
import { makeKind, num, isNum, isNums } from './cmrb-view.js';
import { masked } from './cmrb-mask.js';

const ours = { en: 'Our toy gradient and threshold; times computed from the wave.', ru: 'Градиент и порог наши; времена посчитаны по волне.' };
const oursW = { en: 'Our toy shunt w; every share computed.', ru: 'Наш игрушечный шунт w; каждая доля посчитана.' };
const FEAT = { red: { en: 'red', ru: 'красный' }, blue: { en: 'blue', ru: 'синий' }, ochre: { en: 'ochre', ru: 'охра' }, green: { en: 'green', ru: 'зелёный' } };
const item = (i) => ({ en: `item ${i + 1}`, ru: `пункт ${i + 1}` });

const MODELS = {
  readout: {
    check: (p) => (isNums(p.x, 0, 1, 3, 8) && isNum(p.threshold, 0.01, 10) && isNum(p.rate ?? 1, 0.01, 10) && p.x.every((v) => v < p.threshold) ? [] : ['a gradient plate stores 3 to 8 activities below its threshold and has a positive rate']),
    steps: () => 1,
    view(p, { step, hide }) {
      const r = readout(p.x, { threshold: p.threshold, rate: p.rate ?? 1 });
      const open = hide?.what === 'recall';
      const bars = step === 0 || open
        ? p.x.map((v, i) => ({ id: `x${i}`, label: item(i), value: v, shown: num(v, 2), tone: 'mercury' }))
        : r.times.map((t, i) => ({ id: `t${i}`, label: item(i), value: t, shown: num(t, 2), tone: 'gold' }));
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
    bar: (p, a) => (a?.what === 'time' ? `t${a.i - 1}` : null),
  },
  slice: {
    check: (p) => (isNum(p.w, 0.05, 0.95) && Number.isInteger(p.n) && p.n >= 2 && p.n <= 8 ? [] : ['a slice plate has a shunt w in (0, 1) and 2 to 8 items']),
    steps: (p) => p.n - 1,
    view(p, { step, hide }, key) {
      const x = slicing(step + 1, p.w);
      const bars = x.map((v, i) => ({ id: `x${i}`, label: item(i), value: v, shown: num(v, 4), tone: 'mercury' }));
      const lines = [`each arrival: x_i → w x_i, the newcomer takes 1 − w, w = ${num(p.w, 2)}`, ...(step === p.n - 1 ? ['x_1 = w^(n−1), x_i = w^(n−i)(1 − w)'] : [])];
      return { lines, bars: masked(bars, key), max: 1, caption: oursW, cue: `after ${step + 1} items` };
    },
    answer(p, a) {
      const x = algebraic(p.n, p.w);
      if (a?.what === 'x' && Number.isInteger(a.i) && a.i >= 1 && a.i <= p.n) return x[a.i - 1];
      if (a?.what === 'min') return minimumAt(x);
      return null;
    },
    order(p, a, values) {
      if (a?.what !== 'recall') return null;
      const x = algebraic(p.n, p.w); if (new Set(x.map((v) => v.toFixed(12))).size !== x.length) return null;
      return recallOrder(x).filter((n) => values.includes(n));
    },
  },
  invariance: {
    check: (p) => (Array.isArray(p.items) && p.items.length >= 2 && p.items.length <= 4 && isNums(p.x, 0.01, 1, 2, 4) && p.x.length === p.items.length && isNum(p.w, 0.05, 0.95) && Array.isArray(p.more) && p.more.length >= 1 && p.more.length <= 5 ? [] : ['an invariance plate has 2 to 4 items with stored activities, a shunt w and 1 to 5 new items']),
    steps: () => 1,
    view(p, { step, hide }, key) {
      const old = step ? p.x.map((v) => v * p.w) : p.x;
      const share = (1 - p.w) / p.more.length;
      const T = chunkInput(old, p.x);
      const bars = [...p.items.map((c, i) => ({ id: `o${i}`, label: c, value: old[i], shown: num(old[i]), tone: 'water' })),
        ...(step ? p.more.map((c, i) => ({ id: `m${i}`, label: c, value: share, shown: num(share), tone: 'sand', sep: i === 0 })) : []),
        { id: 'T', label: { en: `chunk ${p.items.join('')}: input`, ru: `фрагмент ${p.items.join('')}: вход` }, value: T, shown: num(T), tone: 'gold', sep: true }];
      return { lines: ['T = Σ_i x_i z_i, z = the learned pattern', ...(step ? [`${p.more.join('')} arrives: every old x_i → w x_i, w = ${num(p.w, 2)}`] : [])], bars: masked(bars, key), max: 1, caption: oursW, cue: step ? 'old ratios kept' : `${p.items.join('')} stored` };
    },
    answer(p, a) {
      const scale = a?.after ? p.w : 1;
      if (a?.what === 'x' && Number.isInteger(a.i) && a.i >= 1 && a.i <= p.x.length) return p.x[a.i - 1] * scale;
      if (a?.what === 'input') return chunkInput(p.x.map((v) => v * scale), p.x);
      if (a?.what === 'ratio') return p.x[0] / p.x[1];
      return null;
    },
  },
  gated: {
    check: (p) => (Array.isArray(p.stream) && p.stream.length >= 3 && p.stream.length <= 10 && p.stream.every((s) => (s.gate === 'reset') || Object.hasOwn(FEAT, s.f)) && Object.hasOwn(FEAT, p.want) && isNum(p.r, 0.1, 1) && Number.isInteger(p.cut) && p.cut >= 1 && p.cut <= p.stream.length ? [] : ['a gated plate has 3 to 10 items (features red, blue, ochre, green, or a reset), the wanted feature, r and a cut']),
    steps: () => 1,
    view(p, { step, hide }, key) {
      const s = gatedStore(step ? p.stream : p.stream.slice(0, p.cut), { want: p.want, r: p.r });
      const bars = s.stored.length ? s.stored.map((idx, k) => ({ id: `s${k}`, label: { en: `item ${idx + 1} (${FEAT[p.stream[idx].f].en})`, ru: `пункт ${idx + 1} (${FEAT[p.stream[idx].f].ru})` }, value: s.levels[k], shown: num(s.levels[k], 2), tone: 'mercury' }))
        : [{ id: 'none', label: { en: 'empty', ru: 'пусто' }, value: 0, shown: num(0, 2), tone: 'sand' }];
      const lines = [`sieve: only ${p.want} passes · gate open: stored as r^(k−1), r = ${num(p.r, 2)}`, ...(step ? ['a reset empties the store'] : [])];
      return { lines, bars: masked(bars, key), max: 1, caption: { en: 'Our toy sieve and gate; the levels computed.', ru: 'Наше игрушечное сито и затвор; уровни посчитаны.' }, cue: step ? 'after the whole stream' : `after ${p.cut} items` };
    },
    answer(p, a) {
      const s = gatedStore(a?.after ? p.stream : p.stream.slice(0, p.cut), { want: p.want, r: p.r });
      if (a?.what === 'level' && Number.isInteger(a.k) && a.k >= 1 && a.k <= s.levels.length) return s.levels[a.k - 1];
      if (a?.what === 'stored') return s.stored.length;
      if (a?.what === 'flushed') return gatedStore(p.stream, { want: p.want, r: p.r }).flushed;
      return null;
    },
  },
};
const model = (p) => MODELS[p?.model ?? 'readout'] ?? null;
const keyOf = (p, a) => { if (!a) return null; try { const v = model(p).answer(p, a); return typeof v === 'number' ? v : null; } catch { return null; } };

export const { KIND, check, steps, answer, test, order, facts, draw, view, askBar } = makeKind({
  KIND: 'wm-gradient',
  check: (p) => (model(p) ? model(p).check(p) : ['a wm-gradient plate\'s model is "readout" (the default), "slice", "invariance" or "gated"']),
  steps: (p) => model(p).steps(p),
  view: (p, o) => model(p).view(p, o, keyOf(p, o.hide)),
  answer: (p, a) => model(p).answer(p, a),
  order: (p, a, values) => model(p).order?.(p, a, values) ?? null,
  askBar: (p, a) => model(p)?.bar?.(p, a) ?? null,
});
