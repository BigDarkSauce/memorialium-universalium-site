/**
 * Plate kind "motion" (cmrb lesson u12, station c12 "Object motion"): computed by js/core/cmrb/motion.js, gwave.js and
 * c12-motion.js. Drawn as the shared cmrb set (js/lesson3/kinds/motion.js).
 *
 * model "plaid": { normals: [deg, deg], speeds: [s1, s2] }   two gratings seen through apertures: step 0 what each detector
 *   reports (its normal speed); 1 the intersection of constraints v · n_i = s_i: the object's velocity (vx, vy) and speed
 *   asks (value): { what: 'speed' } (hides vx too) · { what: 'vx' }
 * model "barberpole": { apertures: [[width, height]], phi }   lines at phi seen through each aperture: step 0 the terminators
 *   on the horizontal edges (they move right, 0°) and on the vertical edges (moving down, 270°); the majority wins
 *   asks (pick): { what: 'dir', i } (values: 0 or 270)
 * model "gwave": { K, Ls: [L1, L2], ratios: [xL/x0], T (ms), A (per s), isis: [ms] }   two flashes L apart, Gaussian kernel of width K:
 *   step 0 the summit's position as flash 2 waxes, L1; 1 the same for L2; 2 the moment the summit is halfway, for each ISI
 *   asks (value): { what: 'to' } where the summit lands after it leaps (L2 > 2K) · { what: 'from' } · { what: 'half', i } (ms)
 *   (pick): { what: 'leaps' } (values: the Ls)
 * model "capture": { n, theta }   our MT− to MSTv loop on a line of n places: step 0 the start; 1 after one cycle; 2 when the
 *   whole line is captured   asks (value): { what: 'cycles' }
 * model "prime": { g, k }   one MT− direction under bottom-up input and top-down priming (ART Matching Rule): step 0 the four
 *   cases' outputs   asks (pick): { what: 'silent' } the one case with no output (values: 1..4)
 */
import * as M from '../../../core/cmrb/motion.js';
import * as W from '../../../core/cmrb/gwave.js';
import * as C from '../../../core/cmrb/c12-motion.js';
import { paramsOf } from './cmrb-params.js';
import { makeKind, num, isNum, isNums, pos } from './cmrb-view.js';

const idx = (a, n) => (Number.isInteger(a?.i) && a.i >= 1 && a.i <= n ? a.i - 1 : null);
const L = (en, ru) => ({ en, ru });

const MODELS = {
  plaid: {
    check: (p) => (isNums(p.normals, -360, 360, 2, 2) && isNums(p.speeds, 0.01, 10, 2, 2) && Math.abs(Math.sin(((p.normals[0] - p.normals[1]) * Math.PI) / 180)) > 0.1 ? [] : ['a plaid has two gratings with different normals and speeds']),
    steps: () => 1,
    calc: (p) => { const v = M.intersectionOfConstraints(p.normals.map((normalDeg, i) => ({ normalDeg, speed: p.speeds[i] }))); return { v: v.map((x) => (Math.abs(x) < 1e-12 ? 0 : x)), speed: Math.hypot(...v) }; },
    view(p, step, hide) {
      const c = this.calc(p);
      const lines = ['a detector sees only v · n:  v · n1 = s1,  v · n2 = s2'];
      let bars;
      if (step === 0) bars = p.speeds.map((s, i) => ({ id: `s${i}`, label: L(`line ${i + 1}`, `линия ${i + 1}`), value: s, shown: num(s, 2), tone: 'glass' }));
      else {
        const away = hide?.what === 'speed';
        bars = [{ id: 'vx', label: L('vx', 'vx'), value: away ? NaN : c.v[0], shown: away ? '?' : num(c.v[0], 2), tone: 'mercury' }, { id: 'vy', label: L('vy', 'vy'), value: c.v[1], shown: num(c.v[1], 2), tone: 'mercury' }, { id: 'sp', label: L('speed', 'скорость'), value: c.speed, shown: num(c.speed, 2), tone: 'gold', sep: true }];
      }
      return { lines, bars, max: Math.max(c.speed, ...p.speeds), caption: L(`Normals ${p.normals.join('° and ')}°; the solution is the intersection of constraints.`, `Нормали ${p.normals.join('° и ')}°; решение — пересечение ограничений.`), cue: step ? 'the object’s velocity' : 'what each detector reports' };
    },
    answer(p, a) { const c = this.calc(p); return a?.what === 'speed' ? c.speed : a?.what === 'vx' ? c.v[0] : null; },
    bar: (p, a) => ({ speed: 'sp', vx: 'vx' }[a?.what] ?? null),
  },
  barberpole: {
    check: (p) => (Array.isArray(p.apertures) && p.apertures.length >= 1 && p.apertures.length <= 3 && p.apertures.every((w) => isNums(w, 0.1, 10, 2, 2)) && isNum(p.phi, 1, 89) ? [] : ['a barberpole plate has 1 to 3 apertures [width, height] and a line angle']),
    steps: () => 0,
    calc: (p) => p.apertures.map(([width, height]) => M.barberpole({ width, height, phiDeg: p.phi })),
    view(p) {
      const c = this.calc(p);
      const bars = c.flatMap((x, i) => [
        { id: `h${i}`, label: `→ ${p.apertures[i].join('×')}`, value: x.horizontal, shown: num(x.horizontal, 2), tone: 'gold', sep: i > 0 },
        { id: `v${i}`, label: `↓ ${p.apertures[i].join('×')}`, value: x.vertical, shown: num(x.vertical, 2), tone: 'sand' },
      ]);
      return { lines: ['terminators: 2 w sin φ on the long sides, 2 h cos φ on the ends'], bars, max: Math.max(...c.flatMap((x) => [x.horizontal, x.vertical])), caption: L(`Lines at ${p.phi}°; each aperture is width × height.`, `Линии под ${p.phi}°; окно — ширина × высота.`), cue: 'terminators vote' };
    },
    test(p, a, v) { const i = idx(a, p.apertures.length); return a?.what === 'dir' && i !== null && v === this.calc(p)[i].dirDeg; },
    answer: () => null,
    bar: () => null,
  },
  gwave: {
    check: (p) => (pos(p.K) && isNums(p.Ls, 0.1, 10, 2, 2) && p.Ls[0] < 2 * p.K && p.Ls[1] > 2 * p.K && isNums(p.ratios, 0.001, 1000, 3, 6) && pos(p.T) && pos(p.A) && isNums(p.isis, 0, 1000, 1, 3) ? [] : ['a gwave plate has K, Ls [below 2K, above 2K], 3 to 6 ratios, T (ms), A (per s) and 1 to 3 ISIs (ms)']),
    steps: () => 2,
    view(p, step, hide) {
      const lines = ['G(w,t) = x0 g(w) + xL g(w − L),  g(w) = e^(−w²/(2K²))'];
      let bars; let max;
      if (step < 2) {
        const Lv = p.Ls[step]; const w = W.track(Lv, p.K, p.ratios);
        lines.push(`${step === 0 ? 'L < 2K: the summit glides' : 'L > 2K: the summit leaps'}; columns: xL/x0`);
        bars = w.map((x, i) => ({ id: `w${step}.${i}`, label: String(p.ratios[i]), value: x, shown: num(x, 2), tone: 'sand' }));
        max = Lv;
      } else {
        lines.push('t½ = T + (1/A) ln(e^(A·ISI) + 1 − e^(−AT))');
        const h = p.isis.map((isi) => 1000 * W.halfTime({ T: p.T / 1000, ISI: isi / 1000, A: p.A }));
        bars = h.map((x, i) => ({ id: `h${i}`, label: L(`gap ${p.isis[i]} ms`, `пауза ${p.isis[i]} мс`), value: x, shown: num(x, 0), tone: 'gold' }));
        max = Math.max(...h);
      }
      void hide;
      return { lines, bars, max, caption: L(`Our model: K = ${p.K}, L = ${p.Ls.join(' and ')}; A = ${p.A}/s, T = ${p.T} ms.`, `Наша модель: K = ${p.K}, L = ${p.Ls.join(' и ')}; A = ${p.A}/с, T = ${p.T} мс.`), cue: ['the summit glides', 'the summit leaps', 'halfway at the same time'][step] };
    },
    answer(p, a) {
      const lp = W.leap(p.Ls[1], p.K);
      if (a?.what === 'to') return lp.to;
      if (a?.what === 'from') return lp.from;
      const i = idx(a, p.isis.length);
      return a?.what === 'half' && i !== null ? 1000 * W.halfTime({ T: p.T / 1000, ISI: p.isis[i] / 1000, A: p.A }) : null;
    },
    test: (p, a, v) => a?.what === 'leaps' && p.Ls.includes(v) && W.regime(v, p.K) === 'leaps',
    bar: (p, a) => (a?.what === 'half' && idx(a, p.isis.length) !== null ? `h${a.i - 1}` : null),
  },
  capture: {
    check: (p) => (Number.isInteger(p.n) && p.n >= 6 && p.n <= 30 && isNum(p.theta, 10, 80) ? [] : ['a capture plate has 6 to 30 places and a contour angle']),
    steps: () => 2,
    view(p, step, hide) {
      const c = M.capture({ n: p.n, thetaDeg: p.theta }); const k = step === 0 ? 0 : step === 1 ? 1 : c.cycles;
      const away = hide?.what === 'cycles';
      const bars = [{ id: 'cap', label: L('captured', 'захвачено'), value: c.captured[k], shown: num(c.captured[k], 0), tone: 'gold' }, { id: 'sp', label: L('speed', 'скорость'), value: c.speed[k], shown: num(c.speed[k], 3), tone: 'mercury' }];
      return { lines: ['MSTv chooses; feedback: on-centre × gain, off-surround silences rivals', step === 2 ? `cycles: ${away ? '?' : c.cycles}` : `cycle ${k}`], bars, max: p.n, caption: L(`Our toy line of ${p.n} places; the ends see the true direction.`, `Наша линия из ${p.n} мест; концы видят истинное направление.`), cue: step === 2 ? 'the whole line captured' : `cycle ${k}` };
    },
    answer: (p, a) => (a?.what === 'cycles' ? M.capture({ n: p.n, thetaDeg: p.theta }).cycles : null),
    bar: () => null,
  },
  prime: {
    check: (p) => (pos(p.g) && pos(p.k) ? [] : ['a prime plate has a gain g and a weight k']),
    steps: () => 0,
    CASES: [{ b: 1 }, { b: 0, t: 1 }, { b: 1, t: 1 }, { b: 1, c: 1 }],
    NAMES: [L('up', 'снизу'), L('down', 'сверху'), L('match', 'согласны'), L('clash', 'спор')],
    view(p) {
      const out = this.CASES.map((c) => C.primeMatch({ ...c, g: p.g, k: p.k }));
      return { lines: ['x = [b (1 + g t) − k c]⁺: a prime alone multiplies nothing', 'up: input only; down: prime only; match; clash'], bars: out.map((v, i) => ({ id: `c${i}`, label: this.NAMES[i], value: v, shown: num(v, 2), tone: 'gold' })), max: Math.max(...out), caption: L(`Our toy: gain g = ${p.g}, conflict weight k = ${p.k}.`, `Наша игрушка: усиление g = ${p.g}, вес спора k = ${p.k}.`), cue: 'four cases' };
    },
    test(p, a, v) { const out = this.CASES.map((c) => C.primeMatch({ ...c, g: p.g, k: p.k })); return a?.what === 'silent' && Number.isInteger(v) && out[v - 1] === 0 && out.filter((x) => x === 0).length === 1; },
    answer: () => null,
    bar: () => null,
  },
};
const model = (p) => MODELS[p?.model] ?? null;

export const { KIND, check, steps, answer, test, order, facts, draw, view, askBar } = makeKind({
  KIND: 'motion',
  check: (p) => (model(p) ? model(p).check(p) : [`a motion plate's model is one of ${Object.keys(MODELS).join(', ')}`]),
  steps: (p) => model(p).steps(p),
  view: (p, { step, hide }) => model(p).view(p, step, hide),
  answer: (p, a) => model(p).answer(p, a),
  test: (p, a, v) => model(p).test?.(p, a, v) ?? false,
  askBar: (p, a) => model(p)?.bar(p, a) ?? null,
  extra: (p) => paramsOf(p), // the plate's own parameters (durations, distances, inputs) may be stated on a card
});
