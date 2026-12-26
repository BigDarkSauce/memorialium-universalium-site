/**
 * Plate kind "stream" (cmrb lesson u16, station c16 "Reaching, hearing and speaking"): hearing as resonance, computed by
 * js/core/cmrb/c16-toys.js and audio.js. Drawn as the shared cmrb set (js/lesson3/kinds/stream.js).
 *
 * model "continuity": {}   our toy resonance of one tone channel, dr/dt = −A r + b(1 − r)(1 + F r²) (A = 4, F = 30; tone b = 1,
 *   noise 0.4, silence 0; heard at r ≥ 0.5): step 0 the time the tone needs to build the resonance from nothing; 1 how long
 *   noise and silence hold a resonant tone above threshold; 2 where noise alone settles
 *   asks (value): { what: 'build' } · { what: 'hold', i } (1 noise, 2 silence) · { what: 'alone' }
 *   (pick): { what: 'longer' } the middle that holds the tone longer (values: 'noise' or 'silence')
 * model "sieve": { components: [Hz] }   a harmonic sieve after SPINET: step 0 the components; 1 each component's harmonic number
 *   under the winning pitch; 2 the pitch   asks (value): { what: 'pitch' }
 * model "itd": { paths: [cm] }   interaural time differences for path differences: step 0 ITD = path/343 (ms); 1 the highest
 *   frequency whose half period exceeds it (Hz)   asks (value): { what: 'itd', i } · { what: 'limit', i }
 */
import * as R from '../../../core/cmrb/c16-toys.js';
import * as Au from '../../../core/cmrb/audio.js';
import { paramsOf } from './cmrb-params.js';
import { masked } from './cmrb-mask.js';
import { makeKind, num, isNums } from './cmrb-view.js';

const idx = (a, n) => (Number.isInteger(a?.i) && a.i >= 1 && a.i <= n ? a.i - 1 : null);
const L = (en, ru) => ({ en, ru });
const toy = { en: 'Our toy: A = 4, F = 30; tone 1, noise 0.4, silence 0; times in its own units.', ru: 'Наша игрушка: A = 4, F = 30; тон 1, шум 0,4, тишина 0; время в её единицах.' };

const MODELS = {
  continuity: {
    check: () => [],
    steps: () => 2,
    calc: () => ({ build: R.buildTime(), hold: [R.holdWindow(R.RES.noise), R.holdWindow(R.RES.silence)], alone: R.steady(R.RES.noise) }),
    view(p, step) {
      const c = this.calc(); const lines = ['dr/dt = −A r + b (1 − r)(1 + F r²),  heard when r ≥ θ'];
      let bars; let ceiling;
      if (step === 0) bars = [{ id: 'build', label: L('build', 'рост'), value: c.build, shown: num(c.build), tone: 'gold' }];
      else if (step === 1) { lines.push('a resonant tone, then a gap: time until r < θ'); bars = c.hold.map((h, i) => ({ id: `h${i}`, label: [L('noise', 'шум'), L('silence', 'тишина')][i], value: h, shown: num(h), tone: i ? 'ice' : 'sand' })); }
      else { lines.push('noise alone, from nothing'); bars = [{ id: 'alone', label: L('level', 'уровень'), value: c.alone, shown: num(c.alone), tone: 'sand' }]; ceiling = { value: R.RES.theta, label: L('θ = 0.5', 'θ = 0,5') }; }
      return { lines, bars, max: Math.max(0.6, ...bars.map((b) => b.value)), ceiling, caption: toy, cue: ['building the resonance', 'how long a gap is bridged', 'noise alone is not the tone'][step] };
    },
    answer(p, a) { const c = this.calc(); if (a?.what === 'build') return c.build; if (a?.what === 'alone') return c.alone; const i = idx(a, 2); return a?.what === 'hold' && i !== null ? c.hold[i] : null; },
    test(p, a, v) { const c = this.calc(); return a?.what === 'longer' && v === (c.hold[0] > c.hold[1] ? 'noise' : 'silence'); },
    bar: (p, a) => (a?.what === 'build' ? 'build' : a?.what === 'alone' ? 'alone' : a?.what === 'hold' && idx(a, 2) !== null ? `h${a.i - 1}` : null),
  },
  sieve: {
    check: (p) => (isNums(p.components, 20, 20000, 2, 6) ? [] : ['a sieve plate has 2 to 6 component frequencies (Hz)']),
    steps: () => 2,
    view(p, step, hide) {
      const f0 = Au.sieve(p.components).pitch; const away = hide?.what === 'pitch';
      const lines = ['pitch: the f0 whose harmonics n f0 the components fit'];
      let bars;
      if (step === 0) bars = p.components.map((f, i) => ({ id: `c${i}`, label: `f${i + 1}`, value: f, shown: num(f, 0), tone: 'glass' }));
      else if (step === 1) { lines.push('n = f / f0'); bars = p.components.map((f, i) => ({ id: `n${i}`, label: L(`${f} Hz`, `${f} Гц`), value: Math.round(f / f0), shown: num(Math.round(f / f0), 0), tone: 'sand' })); }
      else bars = [{ id: 'pitch', label: L('pitch', 'высота'), value: away ? NaN : f0, shown: away ? '?' : num(f0, 0), tone: 'gold' }];
      return { lines, bars, max: Math.max(...p.components), caption: L('Our sieve: candidate pitches on a one-cent grid, the best fit wins.', 'Наше сито: высоты с шагом в цент, побеждает лучшая.'), cue: ['the components', 'their harmonic numbers', 'the pitch heard'][step] };
    },
    answer: (p, a) => (a?.what === 'pitch' ? Au.sieve(p.components).pitch : null),
    bar: (p, a) => (a?.what === 'pitch' ? 'pitch' : null),
  },
  itd: {
    check: (p) => (isNums(p.paths, 0.1, 100, 2, 4) ? [] : ['an itd plate has 2 to 4 path differences (cm)']),
    steps: () => 1,
    view(p, step) {
      const t = p.paths.map((x) => Au.itd(x / 100));
      const bars = step === 0 ? t.map((x, i) => ({ id: `t${i}`, label: L(`${p.paths[i]} cm`, `${p.paths[i]} см`), value: 1000 * x, shown: num(1000 * x), tone: 'gold' }))
        : t.map((x, i) => ({ id: `f${i}`, label: L(`${p.paths[i]} cm`, `${p.paths[i]} см`), value: Au.phaseLimit(x), shown: num(Au.phaseLimit(x), 0), tone: 'sand' }));
      return { lines: [step ? 'phase is unambiguous below f = 1/(2 ITD), Hz' : 'ITD = path / c,  c = 343 m/s, in ms'], bars, max: Math.max(...bars.map((b) => b.value)), caption: L('Path differences between the ears, in centimetres.', 'Разность путей до ушей, в сантиметрах.'), cue: step ? 'the phase limit' : 'time differences' };
    },
    answer(p, a) { const i = idx(a, p.paths.length); if (i === null) return null; const x = Au.itd(p.paths[i] / 100); return a.what === 'itd' ? 1000 * x : a.what === 'limit' ? Au.phaseLimit(x) : null; },
    bar: (p, a) => (idx(a, p.paths.length) !== null ? ({ itd: `t${a.i - 1}`, limit: `f${a.i - 1}` }[a.what] ?? null) : null),
  },
  // u16 extension (act a1): two voices parted into strips, audio.js streams (ARTSTREAM): { components: [Hz] }
  //   step 0 the components; 1 the strip each joins; 2 each strip's pitch   asks (value): { what: 'pitch', i } (strip i)
  strips: {
    check: (p) => (isNums(p.components, 20, 5000, 3, 8) ? [] : ['a strips plate has 3 to 8 component frequencies (Hz)']),
    steps: () => 2,
    calc: (p) => Au.streams(p.components),
    view(p, step, hide) {
      const s = this.calc(p); const stripOf = (f) => s.find((x) => x.members.includes(f))?.strip ?? 0;
      let bars;
      if (step === 0) bars = p.components.map((f, i) => ({ id: `c${i}`, label: `f${i + 1}`, value: f, shown: num(f, 0), tone: 'glass' }));
      else if (step === 1) bars = p.components.map((f, i) => ({ id: `s${i}`, label: `f${i + 1}`, value: stripOf(f), shown: num(stripOf(f), 0), tone: stripOf(f) === 1 ? 'gold' : 'sand' }));
      else bars = s.map((x, i) => ({ id: `p${i}`, label: L(`strip ${x.strip}`, `полоса ${x.strip}`), value: x.pitch, shown: num(x.pitch, 0), tone: 'gold' }));
      const lines = [['components of two voices, mixed (Hz)'], ['strip 1 takes the sieve’s winner and every component on its harmonics;', 'the rest go on to the next strip'], ['each strip’s pitch: its own sieve winner']][step];
      return { lines, bars: hide ? masked(bars, this.answer(p, hide)) : bars, max: step === 1 ? 2.5 : Math.max(...p.components), caption: L('Our strips after ARTSTREAM: a component joins a strip within 0.02 octave of its harmonics.', 'Наши полосы: компонент входит в полосу, если до её гармоники меньше 0,02 октавы.'), cue: ['two voices mixed', 'which strip claims each', 'two pitches, two streams'][step] };
    },
    answer(p, a) { const s = this.calc(p); const i = idx(a, s.length); return a?.what === 'pitch' && i !== null ? s[i].pitch : null; },
    bar: (p, a) => (a?.what === 'pitch' && idx(a, 8) !== null ? `p${a.i - 1}` : null),
  },
  // u16 extension (act a7): where a sound is heard, c16-toys.js opponentITD: { itds: [ms], gainL }
  //   step 0 the opponent balance with equal populations; 1 with a weaker left population (gainL)   asks (value): { what: 'weak', i } · { what: 'balance', i }
  opponent: {
    check: (p) => (isNums(p.itds, -1, 1, 2, 4) && typeof p.gainL === 'number' && p.gainL > 0 && p.gainL <= 1 ? [] : ['an opponent plate has 2 to 4 ITDs (ms) and a left gain in (0, 1]']),
    steps: () => 1,
    view(p, step, hide) {
      const g = step ? p.gainL : 1;
      const bars = p.itds.map((t, i) => { const b = R.opponentITD(t, { s: 0.15, gainL: g }).balance; return { id: `${step ? 'w' : 'b'}${i}`, label: L(`ITD ${t} ms`, `ITD ${t} мс`), value: b, shown: num(b), tone: step ? 'ember' : 'gold' }; });
      return { lines: ['R = 1/(1 + e^(−ITD/s)),  L = 1 − R,  s = 0.15 ms', `balance = (g_R R − g_L L)/(g_R R + g_L L),  g_L = ${g}`], bars: hide ? masked(bars, this.answer(p, hide)) : bars, min: -1, max: 1, caption: L('Our opponent code: positive balance is heard to the right.', 'Наш оппонентный код: положительный баланс слышен справа.'), cue: step ? 'a weaker left population' : 'two populations in balance' };
    },
    answer(p, a) { const i = idx(a, p.itds.length); if (i === null) return null; return a.what === 'weak' ? R.opponentITD(p.itds[i], { s: 0.15, gainL: p.gainL }).balance : a.what === 'balance' ? R.opponentITD(p.itds[i], { s: 0.15 }).balance : null; },
    bar: (p, a) => (idx(a, p.itds.length) !== null ? ({ weak: `w${a.i - 1}`, balance: `b${a.i - 1}` }[a.what] ?? null) : null),
  },
};
const model = (p) => MODELS[p?.model] ?? null;

export const { KIND, check, steps, answer, test, order, facts, draw, view, askBar } = makeKind({
  KIND: 'stream',
  check: (p) => (model(p) ? model(p).check(p) : [`a stream plate's model is one of ${Object.keys(MODELS).join(', ')}`]),
  steps: (p) => model(p).steps(p),
  view: (p, { step, hide }) => model(p).view(p, step, hide),
  answer: (p, a) => model(p).answer(p, a),
  test: (p, a, v) => model(p).test?.(p, a, v) ?? false,
  askBar: (p, a) => model(p)?.bar(p, a) ?? null,
  extra: (p) => paramsOf(p), // the plate's own parameters (durations, distances, inputs) may be stated on a card
});
