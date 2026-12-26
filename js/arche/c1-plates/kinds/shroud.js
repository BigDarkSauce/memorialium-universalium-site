/**
 * Plate kind "shroud" (cmrb lesson u10; station c10): attentional shrouds, invariant learning, crowding and change blindness,
 * computed by js/core/cmrb/attention.js. Drawn on the stage by the shared cmrb set (lesson3/kinds/cmrb-view.js).
 *
 * model "shroud": { signals: ['square'|'sigmoid'|'linear'], inputs, on, off, dt }   the recurrent shunting competition between
 *   surfaces: step 0 the inputs; 1 each signal's activities when the inputs go off; 2 what each stores at the end.
 *   asks (value): { what: 'offset'|'final', sig, i }   (pick) { what: 'nochoice' }: the signal that stores more than one surface
 * model "artscan": { objects }   our event logic of ARTSCAN (attention.artscan): two objects of two views each (a) with the shroud
 *   following each object, (b) with the shroud never moving; one object of four views (c) intact, (d) without shrouds (lesion).
 *   step 0 the invariant categories of each run; 1 the resets.   asks (value): { what: 'cats'|'resets', run: 'a'|'b'|'c'|'d' }
 *   (pick) { what: 'merged' }: the run whose single category holds both objects
 * model "crowd": { E, M0?, E2?, w? }   cortical magnification M(E) = M0/(1 + E/E2) (step 0) and the critical spacing
 *   w(1 + E/E2)/M0 inside which flankers merge (step 1).   asks (value): { what: 'M'|'spacing', i }
 * model "blindness": { n, resonance }   every flicker lights n regions; each gets 1/(1 + n) against the level a shroud needs.
 *   asks (value): { what: 'share', i }   (pick) { what: 'first' }: the smallest n (its value) whose share falls short
 */
import * as At from '../../../core/cmrb/attention.js';
import { makeKind, num, isNum, isNums } from './cmrb-view.js';
import { masked } from './cmrb-mask.js';

const L = (en, ru = en) => ({ en, ru });
const bar = (id, label, value, t = 'gold', extra = {}) => ({ id, label, value, shown: num(value), tone: t, ...extra });
const ours = { en: 'Our model: our toy numbers; every value computed.', ru: 'Наша модель: числа наши; каждое значение посчитано.' };
const SIG = { square: L('4x²'), sigmoid: L('sig', 'сиг'), linear: L('2x') };
const at = (list, i) => (Number.isInteger(i) && i >= 1 && i <= list.length ? i - 1 : null);
const runShroud = (p, s) => At.shroud({ f: At.SHROUD_SIGNALS[s], inputs: p.inputs, on: p.on, off: p.off, dt: p.dt });

const RUNS = { a: L('two, shroud moves', 'два, покров движется'), b: L('two, shroud stays', 'два, покров стоит'), c: L('one, intact', 'один, цел'), d: L('one, lesion', 'один, повреждение') };
function scans(p) {
  const two = p.objects.flatMap((o, k) => [1, 2].map((v) => ({ look: k, view: `${o} ${v}` })));
  const four = [1, 2, 3, 4].map((v) => ({ look: 0, view: `${p.objects[0]} ${v}` }));
  return { a: At.artscan(two), b: At.artscan(two.map((e) => ({ ...e, look: 0 }))), c: At.artscan(four), d: At.artscan(four, { lesion: true }) };
}
const MAG = (p) => ({ M0: p.M0 ?? 8, E2: p.E2 ?? 0.75, w: p.w ?? 3 });

const MODELS = {
  shroud: {
    check: (p) => (Array.isArray(p.signals) && p.signals.length >= 2 && p.signals.length <= 3 && p.signals.every((s) => Object.hasOwn(SIG, s)) && isNums(p.inputs, 0, 2, 2, 3) && isNum(p.on, 1, 40) && isNum(p.off, 1, 60) && isNum(p.dt, 0.001, 0.05) ? [] : ['a shroud plate has 2 to 3 signals (square, sigmoid, linear), 2 to 3 inputs, on, off and dt']),
    steps: () => 2,
    view(p, step) {
      const lines = ['dx_i/dt = −x_i + (1 − x_i)[I_i + f(x_i)] − x_i Σ_{k≠i} f(x_k)', `inputs on for ${p.on}, then off for ${p.off}`, `f = ${p.signals.map((x) => ({ square: '4x²', sigmoid: '4x²/(0.25 + x²)', linear: '2x' })[x]).join(',  ')}`];
      if (step === 0) return { lines, bars: p.inputs.map((v, i) => bar(`in${i}`, L(`surface ${i + 1}`, `поверхность ${i + 1}`), v, 'sand')), max: Math.max(...p.inputs), caption: ours, cue: 'two lit surfaces' };
      const key = step === 1 ? 'atOffset' : 'final';
      const bars = p.signals.flatMap((s, j) => runShroud(p, s)[key].map((v, i) => bar(`${key}${s}${i}`, L(`${SIG[s].en} ${i + 1}`, `${SIG[s].ru} ${i + 1}`), v, 'gold', { sep: j > 0 && i === 0 })));
      return { lines, bars, max: 1, caption: ours, cue: step === 1 ? 'inputs go off' : 'what each signal stores' };
    },
    answer(p, a) {
      if ((a?.what !== 'offset' && a?.what !== 'final') || !p.signals.includes(a.sig)) return null;
      const r = runShroud(p, a.sig)[a.what === 'offset' ? 'atOffset' : 'final']; const i = at(r, a.i); return i === null ? null : r[i];
    },
    test: (p, a, v) => a?.what === 'nochoice' && p.signals.includes(v) && runShroud(p, v).winner === null && p.signals.filter((s) => runShroud(p, s).winner === null).length === 1,
    bar: (p, a) => (a?.what === 'offset' || a?.what === 'final' ? `${a.what === 'offset' ? 'atOffset' : 'final'}${a.sig}${a.i - 1}` : null),
  },
  artscan: {
    check: (p) => (Array.isArray(p.objects) && p.objects.length === 2 && p.objects.every((o) => typeof o === 'string' && /^[a-z]{2,8}$/.test(o)) ? [] : ['an artscan plate names two objects']),
    steps: () => 1,
    view(p, step) {
      const r = scans(p); const key = step ? 'resets' : 'cats';
      const bars = Object.keys(RUNS).map((k) => { const v = step ? r[k].resets : r[k].categories.length; return { id: `${key}${k}`, label: RUNS[k], value: v, shown: String(v), tone: step ? 'ember' : 'gold' }; });
      return { lines: ['a shroud on a surface keeps its invariant category; its collapse resets it', ...(step ? [] : ['a known view wakes its category; a new view joins the active one'])], bars, max: 4, caption: { en: 'Our event model of view and invariant categories.', ru: 'Наша событийная модель категорий видов и инвариантов.' }, cue: step ? 'resets' : 'invariant categories' };
    },
    answer(p, a) { if (!Object.hasOwn(RUNS, a?.run)) return null; const r = scans(p)[a.run]; return a.what === 'cats' ? r.categories.length : a.what === 'resets' ? r.resets : null; },
    test: (p, a, v) => a?.what === 'merged' && Object.hasOwn(RUNS, v) && (() => { const r = scans(p); const merged = (k) => r[k].categories.some((c) => p.objects.every((o) => c.some((x) => x.startsWith(o)))); return merged(v) && Object.keys(RUNS).filter(merged).length === 1; })(),
    bar: (p, a) => (a?.what === 'cats' || a?.what === 'resets' ? `${a.what}${a.run}` : null),
  },
  crowd: {
    check: (p) => (isNums(p.E, 0, 60, 2, 5) ? [] : ['a crowd plate has 2 to 5 eccentricities E (degrees)']),
    steps: () => 1,
    view(p, step) {
      const m = MAG(p); const lines = [`E = ${p.E.map((e) => `${e}°`).join(', ')}`, `M(E) = M0/(1 + E/E2) mm/deg,  M0 = ${m.M0}, E2 = ${m.E2}`, ...(step ? [`s_c = w (1 + E/E2)/M0,  w = ${m.w} mm`] : [])];
      const bars = p.E.map((E, i) => (step ? bar(`s${i}`, L(`E = ${E}°`), At.criticalSpacing(E, m), 'sand') : bar(`M${i}`, L(`E = ${E}°`), At.magnification(E, m))));
      return { lines, bars, max: Math.max(...bars.map((b) => b.value)), caption: { en: 'A common fit of magnification (illustrative); our merging width w.', ru: 'Обычная подгонка увеличения (для примера); наша ширина слияния w.' }, cue: step ? 'critical spacing, degrees' : 'cortex per degree' };
    },
    answer(p, a) { const i = at(p.E, a?.i); if (i === null) return null; return a.what === 'M' ? At.magnification(p.E[i], MAG(p)) : a.what === 'spacing' ? At.criticalSpacing(p.E[i], MAG(p)) : null; },
    bar: (p, a) => (a?.what === 'M' ? `M${a.i - 1}` : a?.what === 'spacing' ? `s${a.i - 1}` : null),
  },
  blindness: {
    check: (p) => (Array.isArray(p.n) && p.n.length >= 2 && p.n.length <= 5 && p.n.every((k) => Number.isInteger(k) && k >= 1 && k <= 30) && isNum(p.resonance, 0.01, 1) ? [] : ['a blindness plate has 2 to 5 region counts n and a resonance level']),
    steps: () => 1,
    view(p, step) {
      const bars = p.n.map((k, i) => { const v = At.changeBlindness(k, { resonance: p.resonance }).share; return step ? bar(`b${i}`, L(`n = ${k}`), v, v >= p.resonance ? 'gold' : 'ice') : { id: `n${i}`, label: L(`n = ${k}`), value: k, shown: String(k), tone: 'sand' }; });
      return { lines: ['each of n flickering regions gets 1/(1 + n)'], bars, max: step ? 0.6 : Math.max(...p.n), ceiling: step ? { value: p.resonance, label: L('a shroud needs', 'покрову нужно') } : undefined, caption: ours, cue: step ? 'shares against the shroud level' : 'regions lit at once' };
    },
    answer(p, a) { const i = at(p.n, a?.i); return a?.what === 'share' && i !== null ? At.changeBlindness(p.n[i]).share : null; },
    test: (p, a, v) => a?.what === 'first' && p.n.includes(v) && !At.changeBlindness(v, { resonance: p.resonance }).resonates && p.n.filter((k) => k < v).every((k) => At.changeBlindness(k, { resonance: p.resonance }).resonates),
    bar: (p, a) => (a?.what === 'share' ? `b${a.i - 1}` : null),
  },
};
const model = (p) => MODELS[p?.model] ?? null;
const answerOf = (p, a) => { try { return model(p).answer(p, a); } catch { return null; } };

export const { KIND, check, steps, answer, test, order, facts, draw, view, askBar } = makeKind({
  KIND: 'shroud',
  check: (p) => (model(p) ? model(p).check(p) : [`a shroud plate's model is one of ${Object.keys(MODELS).join(', ')}`]),
  steps: (p) => model(p).steps(p),
  view: (p, { step, hide }) => { const v = model(p).view(p, step); return hide ? { ...v, bars: masked(v.bars, answerOf(p, hide)) } : v; },
  answer: (p, a) => model(p).answer(p, a),
  test: (p, a, v) => model(p).test?.(p, a, v) ?? false,
  askBar: (p, a) => model(p)?.bar(p, a) ?? null,
});
