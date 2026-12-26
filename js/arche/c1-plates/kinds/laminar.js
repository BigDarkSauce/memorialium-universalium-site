/**
 * Plate kind "laminar" (cmrb lesson u14, station c14 "The laminar cortex"): computed by js/core/cmrb/laminar.js and
 * boundary.js. Drawn as the shared cmrb set (js/lesson3/kinds/laminar.js).
 *
 * model "attend": { Et, Jt, inputs: [E_b] }   the layer 4 cell x = (B(E_b + E_t) − C J_t)/(A + E_b + E_t + J_t), A = B = C = 1:
 *   step 0 the cell with no input under attention alone beside each input unattended (x0 = E_b/(1 + E_b)); 1 each input attended
 *   asks (value): { what: 'attended', i } · { what: 'alone' }   (pick): { what: 'enhanced' } the one input attention raises
 *   (values: the inputs)
 * model "bipole": { w, v, a, theta, b }   a layer 2/3 bipole cell u = b + w(L + R) − vS/(a + S), S = L + R: step 0 one flank;
 *   1 two flanks; 2 bottom-up input b alone. Each step: excitation, shared inhibition and u against the threshold
 *   asks (value): { what: 'u', i } (i = 1, 2, 3 the steps)
 * model "folded": { shares, cycles }   folded feedback: each 2/3 → 6 → 4 → 2/3 cycle squares the groupings' shares and
 *   renormalizes them: step k the shares after k cycles   asks (value): { what: 'share', i, k }
 * model "race": { counts: [n], G }   n equal groupings in one shunting trough (A = B = 1, each input 1): step 0 each one's
 *   ceiling B/(A + n) against the spout G; 1 the time to reach it   asks (pick): { what: 'never' } (values: the counts)
 *   (value): { what: 'time', i } · { what: 'ceiling', i }
 */
import * as Lm from '../../../core/cmrb/laminar.js';
import { bipole } from '../../../core/cmrb/boundary.js';
import { paramsOf } from './cmrb-params.js';
import * as C14 from '../../../core/cmrb/c14-laminar.js';
import { masked } from './cmrb-mask.js';
import { makeKind, num, isNum, isNums, pos } from './cmrb-view.js';

const idx = (a, n) => (Number.isInteger(a?.i) && a.i >= 1 && a.i <= n ? a.i - 1 : null);
const L = (en, ru) => ({ en, ru });
const ONE = { A: 1, B: 1, C: 1 };

const MODELS = {
  attend: {
    check: (p) => (pos(p.Et) && isNum(p.Jt, 0, 10) && isNums(p.inputs, 0.001, 100, 2, 4) ? [] : ['an attend plate has E_t, J_t and 2 to 4 inputs']),
    steps: () => 1,
    calc: (p) => ({ alone: Lm.onCenter({ ...ONE, Eb: 0, Et: p.Et, Jt: p.Jt }), rows: p.inputs.map((Eb) => Lm.attend({ ...ONE, Eb, Et: p.Et, Jt: p.Jt })) }),
    view(p, step) {
      const c = this.calc(p);
      const bars = [{ id: 'alone', label: L('alone', 'одно'), value: c.alone, shown: num(c.alone), tone: 'water' },
        ...c.rows.map((r, i) => ({ id: step ? `x1${i}` : `x0${i}`, label: String(p.inputs[i]), value: step ? r.x1 : r.x0, shown: num(step ? r.x1 : r.x0), tone: step ? 'gold' : 'sand', sep: i === 0 }))];
      return { lines: ['x = (B(E_b + E_t) − C J_t)/(A + E_b + E_t + J_t)', `A = B = C = 1,  E_t = ${p.Et},  J_t = ${p.Jt};  columns: E_b${step ? ', attended' : ', unattended'}`], bars, max: Math.max(...c.rows.flatMap((r) => [r.x0, r.x1])), ceiling: { value: 0.1, label: L('fires above 0.1', 'выше 0,1 — разряд') }, caption: L('Our toy on-centre: excitation E_t, inhibition J_t from layer 6.', 'Наш центр: возбуждение E_t и торможение J_t из слоя 6.'), cue: step ? 'attended' : 'unattended' };
    },
    answer(p, a) { const c = this.calc(p); if (a?.what === 'alone') return c.alone; const i = idx(a, p.inputs.length); return a?.what === 'attended' && i !== null ? c.rows[i].x1 : null; },
    test(p, a, v) { const c = this.calc(p); const up = p.inputs.filter((_, i) => c.rows[i].x1 > c.rows[i].x0); return a?.what === 'enhanced' && up.length === 1 && up[0] === v; },
    bar: (p, a) => (a?.what === 'alone' ? 'alone' : a?.what === 'attended' && idx(a, p.inputs.length) !== null ? `x1${a.i - 1}` : null),
  },
  bipole: {
    check: (p) => (pos(p.w) && pos(p.v) && pos(p.a) && pos(p.theta) && pos(p.b) ? [] : ['a bipole plate has w, v, a, theta and a bottom-up b']),
    steps: () => 2,
    CASES: (p) => [[1, 0, 0], [1, 1, 0], [0, 0, p.b]],
    view(p, step, hide) {
      const [l, r, b] = this.CASES(p)[step]; const x = bipole(l, r, { b, w: p.w, v: p.v, a: p.a, theta: p.theta });
      const name = [L('one flank', 'один берег'), L('two flanks', 'два берега'), L('bottom-up alone', 'только снизу')][step];
      void hide;
      return { lines: ['u = b + w(L + R) − v S/(a + S),  S = L + R', `w = ${p.w}, v = ${p.v}, a = ${p.a};  ${name.en}`], bars: [{ id: `e${step}`, label: L('excite', 'возб.'), value: x.excitation, shown: num(x.excitation), tone: 'gold' }, { id: `i${step}`, label: L('inhibit', 'торм.'), value: x.inhibition, shown: num(x.inhibition), tone: 'ice' }, { id: `u${step}`, label: L('net u', 'итог u'), value: x.u, shown: num(x.u), tone: 'ember', sep: true }], max: 2.1, ceiling: { value: p.theta, label: L(`threshold ${p.theta}`, `порог ${p.theta}`) }, caption: L('Our bipole toy: the inhibition is shared and saturates.', 'Наш биполь: торможение общее и насыщается.'), cue: `${name.en}: ${x.fires ? 'fires' : 'silent'}` };
    },
    answer(p, a) { const i = idx(a, 3); if (a?.what !== 'u' || i === null) return null; const [l, r, b] = this.CASES(p)[i]; return bipole(l, r, { b, w: p.w, v: p.v, a: p.a, theta: p.theta }).u; },
    bar: (p, a) => (a?.what === 'u' && idx(a, 3) !== null ? `u${a.i - 1}` : null),
  },
  folded: {
    check: (p) => (isNums(p.shares, 0.01, 1, 2, 4) && Math.abs(p.shares.reduce((s, x) => s + x, 0) - 1) < 1e-9 && Number.isInteger(p.cycles) && p.cycles >= 1 && p.cycles <= 4 ? [] : ['a folded plate has 2 to 4 shares summing to 1 and 1 to 4 cycles']),
    steps: (p) => p.cycles,
    view(p, step) {
      const c = Lm.foldedFeedback(p.shares, p.cycles, { evidence: 0.5 }).cycles[step];
      return { lines: ['each cycle: s_i ← s_i² / Σ s_k²  (2/3 → 6 → 4 → 2/3)'], bars: c.map((s, i) => ({ id: `s${step}.${i}`, label: L(`group ${i + 1}`, `группа ${i + 1}`), value: s, shown: num(s), tone: i === 0 ? 'gold' : 'sand' })), max: 1, caption: L('Our toy: a square-law signal, shares renormalized each cycle.', 'Наша игрушка: квадратичный сигнал, доли нормируются каждый цикл.'), cue: `cycle ${step}` };
    },
    answer(p, a) { const i = idx(a, p.shares.length); if (a?.what !== 'share' || i === null || !Number.isInteger(a.k) || a.k < 0 || a.k > p.cycles) return null; return Lm.foldedFeedback(p.shares, p.cycles, { evidence: 0.5 }).cycles[a.k][i]; },
    bar: (p, a) => (a?.what === 'share' ? `s${a.k}.${a.i - 1}` : null),
  },
  race: {
    check: (p) => (Array.isArray(p.counts) && p.counts.length >= 2 && p.counts.length <= 5 && p.counts.every((n) => Number.isInteger(n) && n >= 1 && n <= 20) && isNum(p.G, 0.01, 0.9) ? [] : ['a race plate has 2 to 5 counts of groupings and a spout G']),
    steps: () => 1,
    view(p, step) {
      const r = p.counts.map((n) => Lm.groupingRace(n, { A: 1, B: 1, G: p.G }));
      const bars = step === 0 ? r.map((x, i) => ({ id: `c${i}`, label: `n = ${p.counts[i]}`, value: x.ceiling, shown: num(x.ceiling), tone: 'water' }))
        : r.filter((x) => x.fires).map((x) => ({ id: `t${r.indexOf(x)}`, label: `n = ${p.counts[r.indexOf(x)]}`, value: x.time, shown: num(x.time), tone: 'ember' }));
      return { lines: ['x_i* = B I_i/(A + S),  t = −ln(1 − G/x*)/(A + S)'], bars, max: step ? Math.max(...bars.map((b) => b.value)) : 0.6, ceiling: step ? undefined : { value: p.G, label: L(`spout G = ${p.G}`, `носик G = ${p.G}`) }, caption: L('Our trough: A = B = 1, each grouping’s input 1.', 'Наш жёлоб: A = B = 1, вход каждой группы 1.'), cue: step ? 'time to the spout' : 'ceilings against the spout' };
    },
    answer(p, a) { const i = idx(a, p.counts.length); if (i === null) return null; const x = Lm.groupingRace(p.counts[i], { A: 1, B: 1, G: p.G }); return a.what === 'time' ? x.time : a.what === 'ceiling' ? x.ceiling : null; },
    test(p, a, v) { const never = p.counts.filter((n) => !Lm.groupingRace(n, { A: 1, B: 1, G: p.G }).fires); return a?.what === 'never' && never.length === 1 && never[0] === v; },
    bar: (p, a) => (idx(a, p.counts.length) !== null ? ({ time: `t${a.i - 1}`, ceiling: `c${a.i - 1}` }[a.what] ?? null) : null),
  },
  // u14 extension (acts a1, a2): one column of the loom, c14-laminar.js loomCell: attention through 6-to-4, grouping in 2/3
  loom: {
    check: (p) => (Array.isArray(p.cases) && p.cases.length >= 2 && p.cases.length <= 4 && p.cases.every((c) => Array.isArray(c) && c.length === 3 && (c[0] === 0 || c[0] === 1) && [0, 1, 2].includes(c[1]) && isNum(c[2], 0, 10)) ? [] : ['a loom plate has 2 to 4 cases [attention 0|1, flanks 0..2, input E_b]']),
    steps: () => 1,
    calc: (p) => p.cases.map(([att, flanks, Eb]) => C14.loomCell({ attention: att === 1, flanks, Eb })),
    name: (c) => {
      const fl = [['', ''], ['flank', 'берег'], ['two flanks', 'два берега']][c[1]];
      if (!c[0]) return L(fl[0] || 'nothing', fl[1] || 'ничего');
      return c[1] ? L(`att. + ${fl[0]}`, `вним. + ${fl[1]}`) : L('attention', 'внимание');
    },
    view(p, step, hide) {
      const r = this.calc(p);
      const bars = r.map((x, i) => ({ id: `${step ? 'u' : 'x'}${i}`, label: this.name(p.cases[i]), value: step ? x.u : x.x, shown: num(step ? x.u : x.x), tone: step ? 'ember' : 'water' }));
      return { lines: step ? ['layer 2/3:  u = b + w(L + R) − v S/(a + S),  b = layer 4'] : ['layer 4:  x = (B(E_b + E_t) − C J_t)/(A + E_b + E_t + J_t)', 'E_t = 1, J_t = 0.8 with attention;  E_t = J_t = 0 without'], bars: hide ? masked(bars, this.answer(p, hide)) : bars, max: Math.max(1.2, ...r.map((x) => x.u)), ceiling: step ? { value: 0.3, label: L('fires above 0.3', 'выше 0,3 — разряд') } : { value: 0.1, label: L('fires above 0.1', 'выше 0,1 — разряд') }, caption: L('Our loom: one column, w = v = 1, a = 0.1; no bottom-up input.', 'Наш станок: одна колонка, w = v = 1, a = 0,1; входа снизу нет.'), cue: step ? 'layer 2/3 decides' : 'layer 4 warmed' };
    },
    answer(p, a) { const i = idx(a, p.cases.length); if (i === null) return null; const x = this.calc(p)[i]; return a.what === 'u' ? x.u : a.what === 'x' ? x.x : null; },
    test(p, a, v) { const fire = this.calc(p).map((x, i) => (x.layer23 ? i + 1 : null)).filter((x) => x !== null); return a?.what === 'fires' && fire.length === 1 && fire[0] === v; },
    bar: (p, a) => (idx(a, p.cases.length) !== null && (a.what === 'u' || a.what === 'x') ? `${a.what}${a.i - 1}` : null),
  },
  // u14 extension (self-similar hierarchy): the same bipole in areas whose flank signal decays as e^(−d/λ), c14-laminar.js reach
  reach: {
    check: (p) => (isNums(p.lambdas, 0.1, 20, 2, 4) ? [] : ['a reach plate has 2 to 4 decay lengths λ']),
    steps: () => 1,
    view(p, step, hide) {
      const r = p.lambdas.map((lambda) => C14.reach({ lambda }));
      const bars = r.map((x, i) => ({ id: `${step ? 'd' : 's'}${i}`, label: L(`λ = ${p.lambdas[i]}`, `λ = ${p.lambdas[i]}`), value: step ? x.d : x.s, shown: num(step ? x.d : x.s), tone: step ? 'gold' : 'sand' }));
      return { lines: step ? ['largest half-gap that still groups:  d* = −λ ln s*'] : ['both flanks send s = e^(−d/λ);  two flanks fire while s > s*', 'w = v = 1, a = 0.1, threshold 0.3 in every area'], bars: hide ? masked(bars, this.answer(p, hide)) : bars, max: step ? Math.max(...r.map((x) => x.d)) : 1, caption: L('Our areas: one circuit, longer horizontal axons where λ is larger.', 'Наши области: одна схема, длиннее горизонтальные аксоны там, где λ больше.'), cue: step ? 'how far each area groups' : 'the same flank threshold' };
    },
    answer(p, a) { const i = idx(a, p.lambdas.length); if (i === null) return null; const x = C14.reach({ lambda: p.lambdas[i] }); return a.what === 'reach' ? x.d : a.what === 's' ? x.s : null; },
    bar: (p, a) => (idx(a, p.lambdas.length) !== null ? ({ reach: `d${a.i - 1}`, s: `s${a.i - 1}` }[a.what] ?? null) : null),
  },
  // u14 extension (act a7): a grouping that primes itself, c14-laminar.js selfPriming: stones in a line, a stray beside it
  prime: {
    check: (p) => (Number.isInteger(p.n) && p.n >= 3 && p.n <= 7 && isNum(p.stray, 0, 5) ? [] : ['a prime plate has 3 to 7 stones and a stray input']),
    steps: () => 2,
    calc: (p) => C14.selfPriming({ n: p.n, stray: p.stray }),
    view(p, step, hide) {
      const r = this.calc(p);
      const pick = [(s) => s.u, (s) => s.layer4, (s) => s.setTime][step];
      const stray = [r.stray.u, r.stray.x, r.stray.setTime][step];
      const bars = [...r.stones.map((s, i) => ({ id: `${'gxm'[step]}${i}`, label: L(`stone ${i + 1}`, `камень ${i + 1}`), value: pick(s), shown: num(pick(s)), tone: ['ember', 'water', 'sand'][step] })),
        Number.isFinite(stray) ? { id: `${'gxm'[step]}s`, label: L('stray', 'чужой'), value: stray, shown: num(stray), tone: 'ice', sep: true } : { id: 'ms', label: L('stray', 'чужой'), value: 0, shown: '∞', tone: 'ice', sep: true }];
      const lines = [['layer 2/3:  u = b + w(L + R) − v S/(a + S);  inducers at the two ends'], ['layer 4 under the 2/3 → 6 → 4 loop:  x = (B(E_b + E_t) − C J_t)/(A + E_b + E_t + J_t)', 'E_t = 1, J_t = 0.9;  the stray gets the off-surround J = 0.5'], ['mortar dz/dt = y(1 − z),  y = u/(1 + u):  sets at t = ln 2 / y']][step];
      return { lines, bars: hide ? masked(bars, this.answer(p, hide)) : bars, min: step === 1 ? -0.15 : 0, max: [1.2, 0.35, 2][step], ceiling: step === 0 ? { value: 0.3, label: L('groups above 0.3', 'выше 0,3 — группа') } : step === 1 ? { value: 0.1, label: L('fires above 0.1', 'выше 0,1 — разряд') } : undefined, caption: L('Our toy: inducer 1 at each end; the stray’s input 0.3.', 'Наша игрушка: индуктор 1 на концах; вход чужого 0,3.'), cue: ['who groups', 'what layer 4 holds', 'when mortar sets'][step] };
    },
    answer(p, a) { const r = this.calc(p); const i = idx(a, p.n); if (i === null) return null; const s = r.stones[i]; return a.what === 'layer4' ? s.layer4 : a.what === 'u' ? s.u : a.what === 'set' ? s.setTime : null; },
    test(p, a, v) { const r = this.calc(p); const cat = { end: r.stones[0].setTime, inner: r.stones[1].setTime, stray: r.stray.setTime ?? Infinity }; const never = Object.keys(cat).filter((k) => !Number.isFinite(cat[k])); return a?.what === 'never' && never.length === 1 && never[0] === v; },
    bar: (p, a) => (idx(a, p.n) !== null ? ({ layer4: `x${a.i - 1}`, u: `g${a.i - 1}`, set: `m${a.i - 1}` }[a.what] ?? null) : null),
  },
};
const model = (p) => MODELS[p?.model] ?? null;

export const { KIND, check, steps, answer, test, order, facts, draw, view, askBar } = makeKind({
  KIND: 'laminar',
  check: (p) => (model(p) ? model(p).check(p) : [`a laminar plate's model is one of ${Object.keys(MODELS).join(', ')}`]),
  steps: (p) => model(p).steps(p),
  view: (p, { step, hide }) => model(p).view(p, step, hide),
  answer: (p, a) => model(p).answer(p, a),
  test: (p, a, v) => model(p).test?.(p, a, v) ?? false,
  askBar: (p, a) => model(p)?.bar(p, a) ?? null,
  extra: (p) => paramsOf(p), // the plate's own parameters (durations, distances, inputs) may be stated on a card
});
