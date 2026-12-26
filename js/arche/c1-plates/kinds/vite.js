/**
 * Plate kind "vite" (cmrb lesson u16, station c16 "Reaching, hearing and speaking"): plans made in targets and differences,
 * computed by js/core/cmrb/motor.js. Drawn as the shared cmrb set (js/lesson3/kinds/vite.js).
 *
 * model "yoke": { T: [..], P: [..], g, t }   three joints with targets T and present positions P: step 0 the difference vector
 *   D = T − P; 1 with one GO signal G = g u, each joint's distance left at time t, D e^(−S), S = ∫G = g t²/2; 2 the fraction
 *   left, the same for every joint (synchrony)   asks (value): { what: 'D', i } · { what: 'left', i } · { what: 'fraction' }
 * model "profile": { gs: [g], D0 }   the bell-shaped velocity profile of our closed-form VITE (V tracks T − P, G = g t):
 *   step 0 the time of peak speed 1/√g; 1 the peak speed D0 √g e^(−1/2); 2 the time to cover half the distance √(2 ln 2/g)
 *   asks (value): { what: 'tPeak', i } · { what: 'peak', i } · { what: 'tHalf', i }
 * model "population": { rates: [..], prefs: [deg] }   cells with preferred directions: step 0 their rates; 1 the population
 *   vector's x and y and its direction   asks (value): { what: 'x' } · { what: 'y' } · { what: 'angle' }
 */
import * as Mo from '../../../core/cmrb/motor.js';
import { paramsOf } from './cmrb-params.js';
import { masked } from './cmrb-mask.js';
import { makeKind, num, isNums, pos } from './cmrb-view.js';

const idx = (a, n) => (Number.isInteger(a?.i) && a.i >= 1 && a.i <= n ? a.i - 1 : null);
const L = (en, ru) => ({ en, ru });
const joint = (i) => L(`joint ${i + 1}`, `сустав ${i + 1}`);

const MODELS = {
  yoke: {
    check: (p) => (isNums(p.T, -100, 100, 2, 4) && isNums(p.P, -100, 100, 2, 4) && p.T.length === p.P.length && pos(p.g) && pos(p.t) ? [] : ['a yoke plate has targets T and positions P of the same length, g and t']),
    steps: () => 2,
    calc(p) { const D = Mo.difference(p.T, p.P); const S = Mo.goIntegral({ g: p.g, p: 1 }, p.t); return { D, S, left: Mo.synchrony(D, S), fraction: Math.exp(-S) }; },
    view(p, step, hide) {
      const c = this.calc(p); const lines = ['D_i = T_i − P_i'];
      let bars;
      if (step === 0) bars = c.D.map((d, i) => ({ id: `D${i}`, label: joint(i), value: d, shown: num(d, 0), tone: 'sand' }));
      else if (step === 1) { lines.push('dP_i/dt = G(t) D_i,  G = g t:  D_i(t) = D_i e^(−S),  S = g t²/2'); bars = c.left.map((d, i) => ({ id: `l${i}`, label: joint(i), value: d, shown: num(d, 2), tone: 'gold' })); }
      else { lines.push('fraction left = e^(−S), the same for every joint'); bars = c.left.map((d, i) => ({ id: `f${i}`, label: joint(i), value: hide?.what === 'fraction' ? NaN : d / c.D[i], shown: hide?.what === 'fraction' ? '?' : num(d / c.D[i]), tone: 'water' })); }
      return { lines, bars, max: Math.max(...c.D), caption: L(`Our arm: one GO signal G = ${p.g}·t; read at t = ${p.t}.`, `Наша рука: один сигнал ИДИ G = ${p.g}·t; смотрим при t = ${p.t}.`), cue: ['targets minus positions', 'one GO signal for all', 'the same fraction left'][step] };
    },
    answer(p, a) { const c = this.calc(p); if (a?.what === 'fraction') return c.fraction; const i = idx(a, c.D.length); return i === null ? null : ({ D: c.D[i], left: c.left[i] }[a.what] ?? null); },
    bar: (p, a) => (idx(a, p.T.length) !== null ? ({ D: `D${a.i - 1}`, left: `l${a.i - 1}` }[a.what] ?? null) : null),
  },
  profile: {
    check: (p) => (isNums(p.gs, 0.01, 100, 2, 4) && pos(p.D0) ? [] : ['a profile plate has 2 to 4 GO rates g and a distance D0']),
    steps: () => 2,
    view(p, step) {
      const r = p.gs.map((g) => Mo.toy(g, p.D0)); const key = ['tPeak', 'peak', 'tHalf'][step];
      const line = ['v = g t D0 e^(−g t²/2):  peak at t = 1/√g', 'peak speed = D0 √g e^(−1/2)', 'half the distance at t = √(2 ln 2/g)'][step];
      return { lines: ['remaining = D0 e^(−g t²/2)', line], bars: r.map((x, i) => ({ id: `${key}${i}`, label: L(`g = ${p.gs[i]}`, `g = ${p.gs[i]}`), value: x[key], shown: num(x[key]), tone: step === 1 ? 'gold' : 'sand' })), max: Math.max(...r.map((x) => x[key])), caption: L(`Our closed form: G = g t, distance D0 = ${p.D0}.`, `Наша формула: G = g t, путь D0 = ${p.D0}.`), cue: ['when the speed peaks', 'how fast at the peak', 'half way'][step] };
    },
    answer(p, a) { const i = idx(a, p.gs.length); if (i === null) return null; const r = Mo.toy(p.gs[i], p.D0); return { tPeak: r.tPeak, peak: r.peak, tHalf: r.tHalf }[a.what] ?? null; },
    bar: (p, a) => (idx(a, p.gs.length) !== null && ['tPeak', 'peak', 'tHalf'].includes(a.what) ? `${a.what}${a.i - 1}` : null),
  },
  population: {
    check: (p) => (isNums(p.rates, 0, 10, 2, 8) && isNums(p.prefs, -360, 360, 2, 8) && p.rates.length === p.prefs.length ? [] : ['a population plate has rates and preferred directions of the same length']),
    steps: () => 1,
    view(p, step, hide) {
      const v = Mo.populationVector(p.rates, p.prefs); const clean = (x) => (Math.abs(x) < 1e-9 ? 0 : x);
      const bars = step === 0 ? p.rates.map((r, i) => ({ id: `r${i}`, label: L(`${p.prefs[i]}°`, `${p.prefs[i]}°`), value: r, shown: num(r, 2), tone: 'sand' }))
        : [{ id: 'x', label: L('x', 'x'), value: clean(v.x), shown: num(clean(v.x)), tone: 'gold' }, { id: 'y', label: L('y', 'y'), value: clean(v.y), shown: num(clean(v.y)), tone: 'gold' }, { id: 'ang', label: L('angle', 'угол'), value: hide?.what === 'angle' ? NaN : clean(v.angleDeg), shown: hide?.what === 'angle' ? '?' : num(clean(v.angleDeg), 1), tone: 'ember', sep: true }];
      return { lines: ['vector = Σ rate_i (cos θ_i, sin θ_i)'], bars, max: step ? Math.max(1, Math.abs(v.x), Math.abs(v.y)) : Math.max(...p.rates), caption: L('Our cells: preferred directions in degrees, rates as given.', 'Наши клетки: предпочтительные направления в градусах.'), cue: step ? 'the population vector' : 'each cell’s rate' };
    },
    answer(p, a) { const v = Mo.populationVector(p.rates, p.prefs); return { x: v.x, y: v.y, angle: v.angleDeg }[a?.what] ?? null; },
    bar: (p, a) => ({ x: 'x', y: 'y', angle: 'ang' }[a?.what] ?? null),
  },
  // u16 extension (acts a2, a8): babbling calibrates the plan, motor.js vamTrials: { z0, k, eps, postures, trials }
  //   step 0 the mismatch D = (z − k) T on each babbled trial; 1 the gain z after each trial (it settles at k)
  //   asks (value): { what: 'z', k } (z after trial k) · { what: 'D', k } (D on trial k)
  vam: {
    check: (p) => (pos(p.z0) && pos(p.k) && pos(p.eps) && isNums(p.postures, 0.01, 10, 1, 6) && Number.isInteger(p.trials) && p.trials >= 2 && p.trials <= 6 ? [] : ['a vam plate has z0, k, eps, 1 to 6 postures and 2 to 6 trials']),
    steps: () => 1,
    calc: (p) => Mo.vamTrials({ z0: p.z0, k: p.k, eps: p.eps, postures: p.postures, trials: p.trials }),
    view(p, step, hide) {
      const r = this.calc(p);
      const vals = step ? r.z.slice(1) : r.D;
      const bars = vals.map((v, i) => ({ id: `${step ? 'z' : 'D'}${i}`, label: L(`trial ${i + 1}`, `проба ${i + 1}`), value: v, shown: num(v), tone: step ? 'gold' : 'sand' }));
      return { lines: step ? ['z ← z − ε T D:  z falls while D > 0'] : ['babble: T = P, then D = z T − k T'], bars: hide ? masked(bars, this.answer(p, hide)) : bars, max: step ? Math.max(...vals) : Math.max(...vals), ceiling: step ? { value: p.k, label: L(`k = ${p.k}`, `k = ${p.k}`) } : undefined, caption: L(`Our arm: z from ${p.z0}, step ε = ${p.eps}.`, `Наша рука: z от ${p.z0}, шаг ε = ${p.eps}.`), cue: step ? 'the gain settles' : 'the mismatch shrinks' };
    },
    answer(p, a) { const r = this.calc(p); if (!Number.isInteger(a?.k) || a.k < 1 || a.k > p.trials) return null; return a.what === 'z' ? r.z[a.k] : a.what === 'D' ? r.D[a.k - 1] : null; },
    bar: (p, a) => (Number.isInteger(a?.k) && a.k >= 1 && a.k <= p.trials ? ({ z: `z${a.k - 1}`, D: `D${a.k - 1}` }[a.what] ?? null) : null),
  },
};
const model = (p) => MODELS[p?.model] ?? null;

export const { KIND, check, steps, answer, test, order, facts, draw, view, askBar } = makeKind({
  KIND: 'vite',
  check: (p) => (model(p) ? model(p).check(p) : [`a vite plate's model is one of ${Object.keys(MODELS).join(', ')}`]),
  steps: (p) => model(p).steps(p),
  view: (p, { step, hide }) => model(p).view(p, step, hide),
  answer: (p, a) => model(p).answer(p, a),
  test: (p, a, v) => model(p).test?.(p, a, v) ?? false,
  askBar: (p, a) => model(p)?.bar(p, a) ?? null,
  extra: (p) => paramsOf(p), // the plate's own parameters (durations, distances, inputs) may be stated on a card
});
