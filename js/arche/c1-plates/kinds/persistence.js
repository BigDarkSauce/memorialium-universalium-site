/**
 * Plate kind "persistence" (cmrb lesson u11, station c11 "Seeing a changing world"): how a boundary held by feedback lets go,
 * computed by js/core/cmrb/persistence.js on the STUDY gate (A = B = 1, tonic I = 0.5, gate rate 0.01 per ms; the milliseconds
 * are our model's, not the book's). Drawn as the shared cmrb set (js/lesson3/kinds/persistence.js).
 *
 * model "flash": { durations: [ms], J }   step 0 the ON gate at the flash's offset beside the untouched OFF gate; 1 the
 *   perpendicular rebound R0 = I (y(OFF) − y(ON)); 2 the persistence T (ms) each rebound gives
 *   asks (value): { what: 'yon', i } · { what: 'rebound', i } · { what: 'T', i }   (pick): { what: 'longest' } (values: durations)
 * model "adapt": { relations: ['none'|'same'|'perpendicular'], test }   a 500 ms adapter, a 30 ms blank, then the test flash:
 *   step 0 the rebound after each adapter; 1 the persistence
 *   asks (value): { what: 'rebound', i } · { what: 'T', i }   (pick): { what: 'longest' } (values: relations)
 * model "ablation": { duration }   the dipole whole, then without habituating gates: step 0 the
 *   rebound; 1 the persistence (with no rebound only the slow leak λ resets the boundary: T = ln(s/θ)/λ)
 *   asks (value): { what: 'T', i } · { what: 'rebound', i }
 * model "illusory": { durations: [ms] }   step 0 real contours' persistence; 1 illusory contours' (reset only at the inducer
 *   ends, 4 of 20 sites, and formed with a 10 ms time constant)
 *   asks (value): { what: 'real', i } · { what: 'illusory', i }   (pick): { what: 'peak' } (values: durations)
 * model "erosion": { n }   the inward erosion of an illusory contour after its ends are reset: step k the positions still on
 *   asks (value): { what: 'steps' } the steps until nothing is left
 * Added for u11 (2026-12-26), persistence.js on the same gate:
 * model "luminance": { Js, duration }   step 0 the rebound at each intensity J; 1 the persistence (property 2)
 *   asks (value): { what: 'T', i } · { what: 'rebound', i }   (pick): { what: 'shortest' } (values: the Js)
 * model "flank": { distances }   step 0 persistence beside a trailing flank at each distance; 1 with spatial competition off
 *   (property 5)   asks (value): { what: 'T', i }   (pick): { what: 'shortest' } (values: the distances)
 * model "mask": { isis }   persistence against the interval before a mask at the test's place (property 6)
 *   asks (value): { what: 'T', i }
 */
import * as P from '../../../core/cmrb/persistence.js';
import { paramsOf } from './cmrb-params.js';
import { makeKind, num, isNum, isNums } from './cmrb-view.js';

const ours = { en: 'Our model: A = B = 1, I = 0.5, gate rate 0.01/ms.', ru: 'Наша модель: A = B = 1, I = 0,5, темп ворот 0,01/мс.' };
const ms = (d) => ({ en: `${d} ms`, ru: `${d} мс` });
const REL = Object.freeze({ none: { en: 'none', ru: 'нет' }, same: { en: 'same', ru: 'та же' }, perpendicular: { en: 'perp.', ru: 'поперёк' } });
const persist = (o) => P.persistence(o);
const idx = (a, n) => (Number.isInteger(a?.i) && a.i >= 1 && a.i <= n ? a.i - 1 : null);
const argmax = (xs) => xs.indexOf(Math.max(...xs));

const MODELS = {
  flash: {
    check: (p) => (isNums(p.durations, 1, 2000, 2, 5) && isNum(p.J, 0.05, 20) ? [] : ['a flash plate has 2 to 5 durations (ms) and a flash J']),
    steps: () => 2,
    calc: (p) => p.durations.map((d) => { const f = P.flashRebound({ ...P.STUDY, J: p.J, duration: d }); return { yOn: f.yOn, yOff: f.yOff, rebound: f.rebound, T: persist({ duration: d, J: p.J }) }; }),
    view(p, step) {
      const c = this.calc(p);
      const lines = ['dy/dt = r[A(B − y) − S y],  S(ON) = I + J, S(OFF) = I'];
      let bars;
      if (step === 0) bars = [...c.map((x, i) => ({ id: `yon${i}`, label: ms(p.durations[i]), value: x.yOn, shown: num(x.yOn), tone: 'water' })), { id: 'yoff', label: { en: 'OFF', ru: 'ВЫКЛ' }, value: c[0].yOff, shown: num(c[0].yOff), tone: 'ice', sep: true }];
      else if (step === 1) { lines.push('at offset: R0 = I (y(OFF) − y(ON))'); bars = c.map((x, i) => ({ id: `reb${i}`, label: ms(p.durations[i]), value: x.rebound, shown: num(x.rebound), tone: 'ice' })); }
      else { lines.push('R0 cuts the held boundary: T = time until b < θ'); bars = c.map((x, i) => ({ id: `T${i}`, label: ms(p.durations[i]), value: x.T, shown: num(x.T, 0), tone: 'ember' })); }
      return { lines, bars, max: step === 0 ? 1 : step === 1 ? Math.max(...c.map((x) => x.rebound)) * 1.2 : Math.max(...c.map((x) => x.T)), caption: ours, cue: ['ON gates at offset', 'the perpendicular rebound', 'persistence, ms'][step] };
    },
    answer(p, a) {
      const c = this.calc(p); const i = idx(a, c.length); if (i === null) return null;
      return { yon: c[i].yOn, rebound: c[i].rebound, T: c[i].T }[a.what] ?? null;
    },
    test(p, a, v) { const c = this.calc(p); return a?.what === 'longest' && v === p.durations[argmax(c.map((x) => x.T))]; },
    bar: (p, a) => ({ yon: 'yon', rebound: 'reb', T: 'T' }[a?.what] && idx(a, p.durations.length) !== null ? `${{ yon: 'yon', rebound: 'reb', T: 'T' }[a.what]}${a.i - 1}` : null),
  },
  adapt: {
    check: (p) => (Array.isArray(p.relations) && p.relations.length >= 2 && p.relations.length <= 3 && p.relations.every((r) => Object.hasOwn(REL, r)) && isNum(p.test, 1, 1000) ? [] : ['an adapt plate has 2 or 3 relations (none, same, perpendicular) and a test duration']),
    steps: () => 1,
    calc: (p) => p.relations.map((r) => ({ rebound: P.adaptation({ ...P.STUDY, adapt: 500, blank: 30, test: p.test, relation: r }).rebound, T: persist({ duration: p.test, J: 1, adapter: r === 'none' ? undefined : r }) })),
    view(p, step) {
      const c = this.calc(p);
      const lines = [`adapter 500 ms, blank 30 ms, test ${p.test} ms`, 'R0 = I (y(OFF) − y(ON))'];
      const bars = step === 0 ? c.map((x, i) => ({ id: `reb${i}`, label: REL[p.relations[i]], value: x.rebound, shown: num(x.rebound), tone: 'ice' }))
        : c.map((x, i) => ({ id: `T${i}`, label: REL[p.relations[i]], value: x.T, shown: num(x.T, 0), tone: 'ember' }));
      return { lines, bars, max: step === 0 ? Math.max(...c.map((x) => x.rebound)) * 1.2 : Math.max(...c.map((x) => x.T)), caption: ours, cue: step ? 'persistence after each adapter' : 'the rebound after each adapter' };
    },
    answer(p, a) { const c = this.calc(p); const i = idx(a, c.length); return i === null ? null : ({ rebound: c[i].rebound, T: c[i].T }[a.what] ?? null); },
    test(p, a, v) { const c = this.calc(p); return a?.what === 'longest' && v === p.relations[argmax(c.map((x) => x.T))]; },
    bar: (p, a) => (idx(a, p.relations.length) !== null && (a.what === 'rebound' || a.what === 'T') ? `${a.what === 'rebound' ? 'reb' : 'T'}${a.i - 1}` : null),
  },
  ablation: {
    check: (p) => (isNum(p.duration, 1, 1000) ? [] : ['an ablation plate has a flash duration']),
    steps: () => 1,
    NAMES: [{ en: 'whole', ru: 'целый' }, { en: 'no gates', ru: 'без ворот' }],
    calc(p) {
      const sets = [P.STUDY, { ...P.STUDY, rate: 0 }];
      return sets.map((s) => { const f = P.flashRebound({ ...s, J: 1, duration: p.duration }); return { rebound: f.rebound, T: P.resetTime(f.rebound, { strength: 1, decay: P.STUDY.rate * (P.STUDY.A + P.STUDY.I) }) }; });
    },
    view(p, step, hide) {
      const c = this.calc(p);
      const lines = ['db/dt = −λ b − κ R0 e^(−ρt),  b(0) = 1,  reset when b < θ'];
      if (step === 1 && hide?.what !== 'T') lines.push('R0 = 0: T = ln(1/θ)/λ, the slow leak alone');
      const bars = step === 0 ? c.map((x, i) => ({ id: `reb${i}`, label: this.NAMES[i], value: x.rebound, shown: num(x.rebound), tone: 'ice' }))
        : c.map((x, i) => ({ id: `T${i}`, label: this.NAMES[i], value: x.T, shown: num(x.T, 0), tone: 'ember' }));
      return { lines, bars, max: step === 0 ? Math.max(...c.map((x) => x.rebound), 0.01) * 1.2 : Math.max(...c.map((x) => x.T)), caption: { en: 'Our model: λ = 0.002/ms, κ = 0.1/ms, θ = 0.5.', ru: 'Наша модель: λ = 0,002/мс, κ = 0,1/мс, θ = 0,5.' }, cue: step ? 'time to reset' : 'the rebound without each ingredient' };
    },
    answer(p, a) { const c = this.calc(p); const i = idx(a, c.length); return i === null ? null : ({ rebound: c[i].rebound, T: c[i].T }[a.what] ?? null); },
    bar: (p, a) => (idx(a, 2) !== null && (a.what === 'rebound' || a.what === 'T') ? `${a.what === 'rebound' ? 'reb' : 'T'}${a.i - 1}` : null),
  },
  illusory: {
    check: (p) => (isNums(p.durations, 1, 1000, 3, 5) ? [] : ['an illusory plate has 3 to 5 inducer durations (ms)']),
    steps: () => 1,
    calc: (p) => P.illusoryCurve(p.durations),
    view(p, step) {
      const c = this.calc(p);
      const lines = ['real: reset at all 20 sites;  illusory: at the 4 inducer sites'];
      const key = step ? 'illusory' : 'real';
      const bars = c.map((x, i) => ({ id: `${key}${i}`, label: ms(p.durations[i]), value: x[key], shown: num(x[key], 0), tone: step ? 'gold' : 'ember' }));
      return { lines, bars, max: Math.max(...c.flatMap((x) => [x.real, x.illusory])), caption: ours, cue: step ? 'illusory contours, ms' : 'real contours, ms' };
    },
    answer(p, a) { const c = this.calc(p); const i = idx(a, c.length); return i === null ? null : ({ real: c[i].real, illusory: c[i].illusory }[a.what] ?? null); },
    test(p, a, v) { const c = this.calc(p); return a?.what === 'peak' && v === p.durations[argmax(c.map((x) => x.illusory))]; },
    bar: (p, a) => (idx(a, p.durations.length) !== null && (a.what === 'real' || a.what === 'illusory') ? `${a.what}${a.i - 1}` : null),
  },
  erosion: {
    check: (p) => (Number.isInteger(p.n) && p.n >= 5 && p.n <= 11 ? [] : ['an erosion plate has 5 to 11 positions']),
    steps: (p) => P.inwardErosion(p.n).steps.length - 1,
    view(p, step) {
      const { steps } = P.inwardErosion(p.n); const row = steps[Math.min(step, steps.length - 1)];
      const bars = row.map((v, i) => ({ id: `p${i}`, label: String(i + 1), value: v, shown: num(v, 0), tone: v ? 'gold' : 'sand' }));
      return { lines: ['a bipole cell stays on only with both neighbours on'], bars, max: 1, caption: { en: 'Our bipole toy: w = v = 1, a = 0.1, threshold 0.3.', ru: 'Наш игрушечный биполь: w = v = 1, a = 0,1, порог 0,3.' }, cue: `step ${step}: ${row.filter(Boolean).length} still on` };
    },
    answer: (p, a) => (a?.what === 'steps' ? P.inwardErosion(p.n).steps.length - 1 : null),
    bar: () => null,
  },
  // ---- added for lesson u11 (2026-12-26): properties 2, 5 and 6 of persistence, so all eight are practised ----
  luminance: {
    check: (p) => (isNums(p.Js, 0.05, 20, 2, 5) && isNum(p.duration, 1, 1000) ? [] : ['a luminance plate has 2 to 5 flash intensities J and a duration (ms)']),
    steps: () => 1,
    calc: (p) => P.luminanceCurve(p.Js, { ...P.STUDY, duration: p.duration }).map((x) => ({ rebound: x.rebound, T: persist({ duration: p.duration, J: x.J }) })),
    view(p, step) {
      const c = this.calc(p); const name = (J) => `J = ${J}`;
      const bars = step === 0 ? c.map((x, i) => ({ id: `reb${i}`, label: name(p.Js[i]), value: x.rebound, shown: num(x.rebound), tone: 'ice' }))
        : c.map((x, i) => ({ id: `T${i}`, label: name(p.Js[i]), value: x.T, shown: num(x.T, 0), tone: 'ember' }));
      return { lines: [`flash ${p.duration} ms at intensity J;  R0 = I (y(OFF) − y(ON))`], bars, max: step === 0 ? Math.max(...c.map((x) => x.rebound)) * 1.2 : Math.max(...c.map((x) => x.T)), caption: ours, cue: step ? 'persistence at each intensity, ms' : 'the rebound at each intensity' };
    },
    answer(p, a) { const c = this.calc(p); const i = idx(a, c.length); return i === null ? null : ({ rebound: c[i].rebound, T: c[i].T }[a.what] ?? null); },
    test(p, a, v) { const c = this.calc(p); return a?.what === 'shortest' && v === p.Js[c.map((x) => x.T).indexOf(Math.min(...c.map((x) => x.T)))]; },
    bar: (p, a) => (idx(a, p.Js.length) !== null && (a.what === 'rebound' || a.what === 'T') ? `${a.what === 'rebound' ? 'reb' : 'T'}${a.i - 1}` : null),
  },
  flank: {
    check: (p) => (isNums(p.distances, 0.1, 10, 2, 5) ? [] : ['a flank plate has 2 to 5 flank distances']),
    steps: () => 1,
    calc: (p) => [P.flankCurve(p.distances).map((r) => r.persistence), P.flankCurve(p.distances, { competition: 0 }).map((r) => r.persistence)],
    view(p, step) {
      const c = this.calc(p)[step];
      const bars = c.map((T, i) => ({ id: `${step ? 'off' : 'T'}${i}`, label: { en: `d = ${p.distances[i]}`, ru: `d = ${p.distances[i]}` }, value: T, shown: num(T, 0), tone: step ? 'sand' : 'ember' }));
      return { lines: ['a flank at distance d divides the boundary by 1 + c e^(−d²/(2w²))', step ? 'competition off: c = 0' : 'c = 0.6, w = 1'], bars, max: Math.max(...this.calc(p).flat()), caption: ours, cue: step ? 'spatial competition switched off' : 'persistence beside a flank, ms' };
    },
    answer(p, a) { const c = this.calc(p)[0]; const i = idx(a, c.length); return a?.what === 'T' && i !== null ? c[i] : null; },
    test(p, a, v) { const c = this.calc(p)[0]; return a?.what === 'shortest' && v === p.distances[c.indexOf(Math.min(...c))]; },
    bar: (p, a) => (a?.what === 'T' && idx(a, p.distances.length) !== null ? `T${a.i - 1}` : null),
  },
  mask: {
    check: (p) => (isNums(p.isis, 0, 1000, 2, 5) ? [] : ['a mask plate has 2 to 5 intervals (ms) before the mask']),
    steps: () => 0,
    calc: (p) => P.maskCurve(p.isis).map((r) => r.persistence),
    view(p) {
      const c = this.calc(p);
      const bars = c.map((T, i) => ({ id: `T${i}`, label: ms(p.isis[i]), value: T, shown: num(T, 0), tone: 'ember' }));
      return { lines: ['a mask at the test’s place, ISI ms after offset, scales the boundary by 1 − 0.4'], bars, max: Math.max(...c), caption: ours, cue: 'persistence against the interval before the mask, ms' };
    },
    answer(p, a) { const c = this.calc(p); const i = idx(a, c.length); return a?.what === 'T' && i !== null ? c[i] : null; },
    bar: (p, a) => (a?.what === 'T' && idx(a, p.isis.length) !== null ? `T${a.i - 1}` : null),
  },
};
const model = (p) => MODELS[p?.model] ?? null;

export const { KIND, check, steps, answer, test, order, facts, draw, view, askBar } = makeKind({
  KIND: 'persistence',
  check: (p) => (model(p) ? model(p).check(p) : [`a persistence plate's model is one of ${Object.keys(MODELS).join(', ')}`]),
  steps: (p) => model(p).steps(p),
  view: (p, { step, hide }) => model(p).view(p, step, hide),
  answer: (p, a) => model(p).answer(p, a),
  test: (p, a, v) => model(p).test?.(p, a, v) ?? false,
  askBar: (p, a) => model(p)?.bar(p, a) ?? null,
  extra: (p) => paramsOf(p), // the plate's own parameters (durations, distances, inputs) may be stated on a card
});
