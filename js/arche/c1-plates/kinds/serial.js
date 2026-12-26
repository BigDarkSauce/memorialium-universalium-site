/**
 * Plate kind "serial" (cmrb lesson u2): learning a list in order, computed by js/core/cmrb/learn.js (serialList, hovland)
 * and c02-memory.js (predictors). Drawn as sand piles in js/lesson3/kinds/serial.js.
 *
 * model "traces": { w }   items A, B, C presented once, w seconds apart (item cells decay at a = 0.5, traces learn at M = 1,
 *   our toy); step 0 the items; 1 the four traces between neighbours, forward and backward.
 *   asks (value): { what: 'z', from, to } (letters A to C) · (pick) { what: 'stronger', from }: the item whose trace from
 *   `from` is the strongest
 * model "bow": { schedules: [[w, W], ...] }   8 items, 12 trials (Hovland's design, our toy model); step k shows schedule k's
 *   anticipation errors summed over trials at each of the 7 positions where an error can be made.
 *   asks (value): { what: 'peak', k } the position with most errors · { what: 'total', k } · (pick) { what: 'most' }: the
 *   schedule (its index from 1) with the most errors
 * model "chunks": { n, k }   every list of n items drawn from k letters: how many a chain of pairwise links cannot predict
 *   and how many a code of whole prefixes (a chunk) cannot.   step 0 the lists; 1 the failures
 *   asks (value): { what: 'lists' } · { what: 'chain' } · { what: 'chunk' }
 */
import { serialList, hovland } from '../../../core/cmrb/learn.js';
import { predictors } from '../../../core/cmrb/c02-memory.js';
import { makeKind, num, isNum } from './cmrb-view.js';

const L = 'ABC';
const ours = { en: 'Our toy model of the list-learning network; computed.', ru: 'Наша игрушечная модель сети, учащей список; посчитано.' };
const PAIRS = [['A', 'B'], ['B', 'C'], ['B', 'A'], ['C', 'B']];
const zOf = (p, from, to) => serialList({ w: p.w }).z[L.indexOf(from)][L.indexOf(to)];
const hov = (s) => hovland({ w: s[0], W: s[1] });
const peakOf = (s) => { const e = hov(s).errors; return e.indexOf(Math.max(...e)) + 1; };
const schedOk = (p) => Array.isArray(p.schedules) && p.schedules.length >= 1 && p.schedules.length <= 4 && p.schedules.every((s) => Array.isArray(s) && s.length === 2 && isNum(s[0], 0.5, 10) && isNum(s[1], 0, 300));

const MODELS = {
  traces: {
    check: (p) => (isNum(p.w, 0.25, 10) ? [] : ['a traces plate has a spacing w between 0.25 and 10 seconds']),
    steps: () => 1,
    view(p, step) {
      const bars = PAIRS.map(([a, b], i) => { const v = step ? zOf(p, a, b) : 0; return { id: `${a}${b}`, label: `${a} → ${b}`, value: v, shown: step ? num(v) : '·', tone: i < 2 ? 'gold' : 'sand', sep: i === 2 }; });
      return { lines: [`items A, B, C, ${p.w} s apart`, ...(step ? ['dz_jk/dt = M x_j (x_k − z_jk)'] : [])], bars, max: Math.max(...PAIRS.map(([a, b]) => zOf(p, a, b))), caption: ours, cue: step ? 'forward and backward traces' : 'three items in order' };
    },
    answer: (p, a) => (a?.what === 'z' && L.includes(a.from) && L.includes(a.to) && a.from !== a.to ? zOf(p, a.from, a.to) : null),
    test: (p, a, v) => a?.what === 'stronger' && L.includes(a.from) && L.includes(v) && v !== a.from && [...L].filter((c) => c !== a.from).every((c) => c === v || zOf(p, a.from, v) > zOf(p, a.from, c)),
    bar: (p, a) => (a?.what === 'z' ? `${a.from}${a.to}` : null),
  },
  bow: {
    check: (p) => (schedOk(p) ? [] : ['a bow plate has 1 to 4 schedules [w, W]']),
    steps: (p) => p.schedules.length,
    view(p, step) {
      if (step === 0) return { lines: ['8 items, 12 trials'], bars: p.schedules.map((s, k) => ({ id: `s${k}`, label: { en: `w ${s[0]}, W ${s[1]}`, ru: `w ${s[0]}, W ${s[1]}` }, value: s[1], shown: `${s[1]} s`, tone: 'sand' })), max: Math.max(...p.schedules.map((s) => s[1])), caption: ours, cue: 'the schedules' };
      const s = p.schedules[step - 1]; const e = hov(s).errors; const top = Math.max(...e);
      return { lines: [`w = ${s[0]} s,  W = ${s[1]} s,  errors = ${num(hov(s).total, 2)}`], bars: e.map((v, i) => ({ id: `e${i}`, label: { en: `pos ${i + 1}`, ru: `поз ${i + 1}` }, value: v, shown: num(v, 2), tone: v === top ? 'gold' : 'sand' })), max: 9, caption: ours, cue: `schedule ${step}: w ${s[0]}, W ${s[1]}`, focus: `e${e.indexOf(top)}` };
    },
    answer(p, a) {
      const k = Number.isInteger(a?.k) && a.k >= 1 && a.k <= p.schedules.length ? a.k - 1 : null;
      if (a?.what === 'peak' && k !== null) return peakOf(p.schedules[k]);
      if (a?.what === 'total' && k !== null) return hov(p.schedules[k]).total;
      return null;
    },
    test: (p, a, v) => a?.what === 'most' && Number.isInteger(v) && v >= 1 && v <= p.schedules.length && p.schedules.every((s, k) => k === v - 1 || hov(p.schedules[v - 1]).total > hov(s).total),
    hideLine: (a) => a?.what === 'total',
    hidePeak: (a) => a?.what === 'peak',
  },
  chunks: {
    check: (p) => (Number.isInteger(p.n) && Number.isInteger(p.k) && p.n >= 3 && p.n <= 7 && p.k >= 2 && p.k <= 4 ? [] : ['a chunks plate has lists of 3 to 7 items from 2 to 4 letters']),
    steps: () => 1,
    view(p, step) {
      const r = predictors(p.n, p.k);
      const bars = [{ id: 'lists', label: { en: 'all lists', ru: 'все списки' }, value: r.lists, shown: String(r.lists), tone: 'sand' },
        ...(step ? [{ id: 'chain', label: { en: 'chain fails', ru: 'цепь ошиблась' }, value: r.chainFails, shown: String(r.chainFails), tone: 'ember' }, { id: 'chunk', label: { en: 'chunk fails', ru: 'блок ошибся' }, value: r.chunkFails, shown: String(r.chunkFails), tone: 'gold' }] : [])];
      return { lines: [`lists of ${p.n} items from ${p.k} letters`, ...(step ? ['chain: next item from the last item · chunk: from all items so far'] : [])], bars, max: r.lists, caption: ours, cue: step ? 'which code predicts the next item' : 'every list' };
    },
    answer: (p, a) => { const r = predictors(p.n, p.k); return a?.what === 'lists' ? r.lists : a?.what === 'chain' ? r.chainFails : a?.what === 'chunk' ? r.chunkFails : null; },
    bar: (p, a) => (['lists', 'chain', 'chunk'].includes(a?.what) ? a.what : null),
  },
};
const model = (p) => MODELS[p?.model] ?? null;

export const { KIND, check, steps, answer, test, order, facts, draw, view, askBar } = makeKind({
  KIND: 'serial',
  check: (p) => (model(p) ? model(p).check(p) : [`a serial plate's model is one of ${Object.keys(MODELS).join(', ')}`]),
  steps: (p) => model(p).steps(p),
  view(p, { step, hide }) {
    const v = model(p).view(p, step);
    if (hide && model(p).hideLine?.(hide)) return { ...v, lines: v.lines.map((l) => l.replace(/errors = [\d.]+$/, 'errors = ?')), cueHidden: v.cue };
    // While the peak is asked, no column stands out: every column is drawn alike.
    if (hide && model(p).hidePeak?.(hide)) return { ...v, bars: v.bars.map((b) => ({ ...b, tone: 'sand' })), focus: null, cueHidden: v.cue };
    return v;
  },
  answer: (p, a) => model(p).answer(p, a),
  test: (p, a, v) => model(p).test?.(p, a, v) ?? false,
  askBar: (p, a) => model(p)?.bar?.(p, a) ?? null,
});
