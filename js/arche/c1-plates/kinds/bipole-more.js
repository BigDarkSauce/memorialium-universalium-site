/**
 * More models of the plate kind "bipole" (cmrb lesson u7; station c07), merged into its MODELS by bipole.js. Computed by
 * js/core/cmrb/c07-boundary.js with the c07 film's own toy parameters (field length L = 3, threshold Γ = 0.2).
 *
 * model "endgap": { L, Gamma, widths: [line widths] }   the horizontal complex cell centred on a line's end
 *   (c07-boundary.endResponse): step 0 each line's width; 1 the cell's response c = [min(w, L)/L − Γ]⁺; 2 the same against the
 *   width Γ L below which the end is left open (gapWidth).
 *   asks (value): { what: 'end', i } · { what: 'gap' }   (pick) { what: 'open' }: the line (from 1) whose end is left open
 * model "xjunction": { J, like, k, cases: [{ name, vPreserves, hPreserves, attend? }] }   transparency at an X-junction
 *   (c07-boundary.xJunction): step 0 the strengths of the vertical and the horizontal edge in each case; 1 the same with the
 *   end gap marked (the gapped edge drawn as ice).   asks (value): { what: 'v'|'h', i }   (pick) { what: 'front', i }: 'v' |
 *   'h' | 'none', the square seen in front in case i
 * i counts from 1.
 */
import { endResponse, gapWidth, xJunction } from '../../../core/cmrb/c07-boundary.js';
import { num, isNum, isNums } from './cmrb-view.js';

const L = (en, ru = en) => ({ en, ru });
const bar = (id, label, value, t = 'gold', extra = {}) => ({ id, label, value, shown: num(value), tone: t, ...extra });
const at = (list, i) => (Number.isInteger(i) && i >= 1 && i <= list.length ? i - 1 : null);
const ours = { en: 'Our model: our toy numbers; every value computed.', ru: 'Наша модель: числа наши; каждое значение посчитано.' };
const fieldOf = (p) => ({ L: p.L, Gamma: p.Gamma });
const xOf = (p, c) => xJunction({ vPreserves: c.vPreserves, hPreserves: c.hPreserves, attend: c.attend ?? null, J: p.J, like: p.like, k: p.k });
const caseName = (c, k) => c.name ?? L(`case ${k + 1}`, `случай ${k + 1}`);

export const MORE = {
  endgap: {
    check: (p) => (isNum(p.L, 0.5, 10) && isNum(p.Gamma, 0, 0.9) && isNums(p.widths, 0.05, 10, 2, 4) ? [] : ['an endgap plate has a field length L, a threshold Gamma and 2 to 4 line widths']),
    steps: () => 2,
    view(p, step) {
      const lines = [`a horizontal cell of length L = ${p.L} sits on the line's end`, ...(step >= 1 ? [`c = [min(w, L)/L − Γ]⁺,  Γ = ${p.Gamma}`] : []), ...(step >= 2 ? ['the end is left open when c = 0'] : [])];
      const name = (k) => L(`line ${k + 1}`, `линия ${k + 1}`);
      let bars;
      if (step === 0) bars = p.widths.map((w, k) => bar(`w${k}`, name(k), w, 'sand'));
      else bars = p.widths.map((w, k) => bar(`c${k}`, name(k), endResponse(w, fieldOf(p)), step === 2 && endResponse(w, fieldOf(p)) === 0 ? 'ice' : 'gold'));
      return { lines, bars, max: Math.max(1, ...bars.map((b) => b.value)), ceiling: step === 2 ? { value: gapWidth(fieldOf(p)), label: L('width Γ L', 'ширина Γ L') } : undefined, caption: ours, cue: ['three line ends', 'the cell across each end', 'which end stays open'][step] };
    },
    answer(p, a) { if (a?.what === 'gap') return gapWidth(fieldOf(p)); const i = at(p.widths, a?.i); return a?.what === 'end' && i !== null ? endResponse(p.widths[i], fieldOf(p)) : null; },
    test: (p, a, v) => a?.what === 'open' && at(p.widths, v) !== null && endResponse(p.widths[v - 1], fieldOf(p)) === 0 && p.widths.filter((w) => endResponse(w, fieldOf(p)) === 0).length === 1,
    bar: (p, a) => (a?.what === 'end' ? `c${a.i - 1}` : null),
  },
  xjunction: {
    check: (p) => (isNum(p.J, 0.1, 5) && isNum(p.like, 0.05, 1) && isNum(p.k, 0.1, 1) && Array.isArray(p.cases) && p.cases.length >= 1 && p.cases.length <= 3 && p.cases.every((c) => typeof c.vPreserves === 'boolean' && typeof c.hPreserves === 'boolean' && [undefined, null, 'v', 'h'].includes(c.attend)) ? [] : ['an xjunction plate has J, like, k and 1 to 3 cases { vPreserves, hPreserves, attend? }']),
    steps: () => 1,
    view(p, step) {
      const rs = p.cases.map((c) => xOf(p, c));
      const lines = [`an edge keeping its polarity across the X: J × like = ${p.J} × ${p.like}; a reversing one keeps J`, ...(step >= 1 ? [`the weaker edge breaks (an end gap) when strong ≥ weak/k, k = ${p.k}`] : [])];
      const bars = p.cases.flatMap((c, k) => {
        const r = rs[k];
        const t = (e) => (step && r.gapIn === e ? 'ice' : 'gold');
        return [bar(`v${k}`, L(`${k + 1} vert`, `${k + 1} верт`), r.v, t('v'), { sep: k > 0 }), bar(`h${k}`, L(`${k + 1} horiz`, `${k + 1} гориз`), r.h, t('h'))];
      });
      return { lines, bars, max: Math.max(1, ...bars.map((b) => b.value)), caption: { en: `Our toy: ${p.cases.map((c, k) => `${k + 1} = ${caseName(c, k).en}`).join(', ')}.`, ru: `Наша игрушка: ${p.cases.map((c, k) => `${k + 1} — ${caseName(c, k).ru}`).join(', ')}.` }, cue: step ? 'the end gap decides the front' : 'two edges at one X' };
    },
    answer(p, a) { const i = at(p.cases, a?.i); return i !== null && (a.what === 'v' || a.what === 'h') ? xOf(p, p.cases[i])[a.what] : null; },
    test: (p, a, v) => { const i = at(p.cases, a?.i); if (a?.what !== 'front' || i === null || !['v', 'h', 'none'].includes(v)) return false; const f = xOf(p, p.cases[i]).front; return (f ?? 'none') === v; },
    bar: (p, a) => (a?.what === 'v' || a?.what === 'h' ? `${a.what}${a.i - 1}` : null),
  },
};
