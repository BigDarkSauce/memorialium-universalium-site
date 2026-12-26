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
 * Added for u12's full coverage (2026-12-26), all computed by c12-motion.js, motion.js and gwave.js, our toy parameters:
 * model "streams": {}   a form (orientation) cell and a motion (direction) cell: step 0 a vertical line moving right then left;
 *   1 a 45° line moving right   asks (pick): { what: 'blind' } the cell that cannot tell right from left (values: 'form', 'motion')
 * model "aftereffect": { A, B, J, I }   opponent directions through gates: step 0 input on; 1 its offset, the rebound
 *   asks (value): { what: 'rebound' } (every column printing the same number is hidden too)
 * model "speeds": { K, tau (ms), Ls }   toy G-wave: step 0 the time to the midpoint (τ ln 2, the same for each L); 1 the speed
 *   through the midpoint   asks (value): { what: 'speed', i }   (pick): { what: 'faster' } (values: the Ls)
 * model "formotion": { K, shift, ratios, discs, lines }   step 0 the two frames' marks; 1 what they share (marks, completed
 *   outlines); 2 the outline's G-wave summit   asks (pick): { what: 'carries' } ('disc', 'line', 'square') · (value): { what: 'w', i }
 * model "scales": { widths, trail, v }   step 0 each scale's normalized share; 1 the competition
 *   asks (pick): { what: 'wins' } (values: the widths)
 * model "front": { Ls, r, tau (ms) }   capture from both ends: step 0 cycles; 1 time T = τL/(2r)   asks (value): { what: 'time', i }
 */
import * as M from '../../../core/cmrb/motion.js';
import * as W from '../../../core/cmrb/gwave.js';
import * as C from '../../../core/cmrb/c12-motion.js';
import { paramsOf } from './cmrb-params.js';
import { makeKind, num, isNum, isNums, pos } from './cmrb-view.js';
import { masked } from './cmrb-mask.js';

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
  // ---- added for lesson u12 (2026-12-26) so every planned act of c12 is practised ----
  streams: {
    check: () => [],
    steps: () => 1,
    STIM: [{ lineDeg: 90, moveDeg: 0 }, { lineDeg: 90, moveDeg: 180 }, { lineDeg: 45, moveDeg: 0 }],
    calc() { return this.STIM.map((s) => C.streamCells(s)); },
    view(p, step) {
      const c = this.calc();
      const bar = (id, label, v, tone, sep) => ({ id, label, value: v, shown: num(v, 2), tone, sep });
      const bars = step === 0
        ? [bar('fR', L('F →', 'Ф →'), c[0].form, 'ice'), bar('fL', L('F ←', 'Ф ←'), c[1].form, 'ice'), bar('mR', L('M →', 'Д →'), c[0].motion, 'water', true), bar('mL', L('M ←', 'Д ←'), c[1].motion, 'water')]
        : [bar('fT', L('F, 45° line', 'Ф, линия 45°'), c[2].form, 'ice'), bar('mT', L('M, 45° line', 'Д, линия 45°'), c[2].motion, 'water', true)];
      return { lines: ['form: cos²(line − preferred orientation)', 'motion: [cos(direction − preferred direction)]⁺'], bars, max: 1, caption: L('Ours: F a form cell (vertical), M a motion cell (rightward).', 'Наши: Ф — клетка формы (вертикаль), Д — клетка движения (вправо).'), cue: step ? 'a tilted line moving right' : 'a vertical line, right then left' };
    },
    test(p, a, v) {
      const c = this.calc(); const blind = { form: c[0].form === c[1].form, motion: c[0].motion === c[1].motion };
      return a?.what === 'blind' && Object.hasOwn(blind, v) && blind[v] && Object.values(blind).filter(Boolean).length === 1;
    },
    answer: () => null,
    bar: () => null,
  },
  aftereffect: {
    check: (p) => (pos(p.A) && pos(p.B) && pos(p.J) && pos(p.I) ? [] : ['an aftereffect plate has A, B, a tonic J and an input I, all positive']),
    steps: () => 1,
    view(p, step, hide) {
      const d = M.transparencyDipole(p); const ON = L('ON', 'ВКЛ'); const OFF = L('OFF', 'ВЫКЛ');
      let bars = step === 0
        ? [{ id: 'on', label: ON, value: d.on, shown: num(d.on), tone: 'water' }, { id: 'off', label: OFF, value: d.off, shown: num(d.off), tone: 'ice' }, { id: 'net', label: L('net', 'разность'), value: d.net, shown: num(d.net), tone: 'gold', sep: true }]
        : [{ id: 'ron', label: ON, value: d.reboundOn, shown: num(d.reboundOn), tone: 'water' }, { id: 'roff', label: OFF, value: d.reboundOff, shown: num(d.reboundOff), tone: 'ice' }, { id: 'reb', label: L('rebound', 'отдача'), value: d.rebound, shown: num(d.rebound), tone: 'gold', sep: true }];
      if (hide?.what === 'rebound') bars = masked(bars, d.rebound);
      const lines = ['z = A/(A + B S),  output S z', step ? 'input off, gates lag: both get J; rebound = J (z_off − z_on)' : 'input on: ON gets J + I, OFF gets J'];
      return { lines, bars, max: Math.max(d.on, d.off), caption: L(`Our opponent directions: A = ${p.A}, B = ${p.B}, tonic J = ${p.J}, input I = ${p.I}.`, `Наши встречные направления: A = ${p.A}, B = ${p.B}, тонус J = ${p.J}, вход I = ${p.I}.`), cue: step ? 'the input stops' : 'the input is on' };
    },
    answer: (p, a) => (a?.what === 'rebound' ? M.transparencyDipole(p).rebound : null),
    bar: (p, a) => (a?.what === 'rebound' ? 'reb' : null),
  },
  speeds: {
    check: (p) => (pos(p.K) && isNum(p.tau, 1, 1000) && isNums(p.Ls, 0.1, 10, 2, 5) && p.Ls.every((x) => x < 2 * p.K) ? [] : ['a speeds plate has K, tau (ms) and 2 to 5 separations below 2K']),
    steps: () => 1,
    calc: (p) => ({ mid: 1000 * C.toyMidTime(p.tau / 1000), speeds: p.Ls.map((x) => W.toyMidSpeed(x, p.K, p.tau / 1000)) }),
    view(p, step) {
      const c = this.calc(p);
      const bars = step === 0
        ? p.Ls.map((x, i) => ({ id: `t${i}`, label: String(x), value: c.mid, shown: num(c.mid, 0), tone: 'sand' }))
        : p.Ls.map((x, i) => ({ id: `s${i}`, label: String(x), value: c.speeds[i], shown: num(c.speeds[i], 1), tone: 'ember' }));
      const lines = ['x0 = e^(−t/τ),  xL = 1 − e^(−t/τ): equal at t = τ ln 2', ...(step ? ['speed at L/2 = (2/τ) / (4/L − L/K²)'] : [])];
      return { lines, bars, max: step ? Math.max(...c.speeds) : c.mid, caption: L(`Our G-wave: K = ${p.K}, τ = ${p.tau} ms; columns: L.`, `Наша G-волна: K = ${p.K}, τ = ${p.tau} мс; столбцы: L.`), cue: step ? 'speed through the midpoint' : 'time to the midpoint, ms' };
    },
    answer(p, a) { const i = idx(a, p.Ls.length); return a?.what === 'speed' && i !== null ? this.calc(p).speeds[i] : null; },
    test(p, a, v) { const s = this.calc(p).speeds; return a?.what === 'faster' && v === p.Ls[s.indexOf(Math.max(...s))]; },
    bar: (p, a) => (a?.what === 'speed' && idx(a, p.Ls.length) !== null ? `s${a.i - 1}` : null),
  },
  formotion: {
    check: (p) => (pos(p.K) && isNum(p.shift, 0.1, 10) && p.shift < 2 * p.K && isNums(p.ratios, 0.001, 1000, 2, 5) && Number.isInteger(p.discs) && Number.isInteger(p.lines) ? [] : ['a formotion plate has K, a shift below 2K, 2 to 5 ratios and its counts of discs and lines']),
    steps: () => 2,
    F1: Object.freeze({ marks: ['disc'], boundaries: ['square'] }),
    F2: Object.freeze({ marks: ['line'], boundaries: ['square'] }),
    view(p, step, hide) {
      let bars; const lines = ['frame 1: discs complete a square;  frame 2: lines complete a square'];
      if (step === 0) {
        bars = [{ id: 'd', label: L('discs, frame 1', 'диски, кадр 1'), value: p.discs, shown: num(p.discs, 0), tone: 'iron' }, { id: 'l', label: L('lines, frame 2', 'линии, кадр 2'), value: p.lines, shown: num(p.lines, 0), tone: 'iron' }];
      } else if (step === 1) {
        const c = C.correspondence(this.F1, this.F2);
        bars = [{ id: 'sm', label: L('shared marks', 'общих меток'), value: c.marks.length, shown: num(c.marks.length, 0), tone: 'sand' }, { id: 'sb', label: L('shared outlines', 'общих контуров'), value: c.boundaries.length, shown: num(c.boundaries.length, 0), tone: 'gold' }];
      } else {
        const w = W.track(p.shift, p.K, p.ratios); lines.splice(0, 1, 'the outline’s summit as frame 2 waxes; columns: xL/x0');
        bars = w.map((x, i) => ({ id: `w${i}`, label: String(p.ratios[i]), value: x, shown: num(x, 2), tone: 'sand' }));
        if (hide?.what === 'w') { const i = idx(hide, p.ratios.length); if (i !== null) bars = masked(bars, w[i]); }
      }
      return { lines, bars, max: step === 2 ? p.shift : step === 1 ? 1 : Math.max(p.discs, p.lines), caption: L(`Our frames: shift ${p.shift} K, K = ${p.K}.`, `Наши кадры: сдвиг ${p.shift} K, K = ${p.K}.`), cue: ['two frames, no common mark', 'what the frames share', 'the outline glides'][step] };
    },
    answer(p, a) { const i = idx(a, p.ratios.length); return a?.what === 'w' && i !== null ? W.track(p.shift, p.K, p.ratios)[i] : null; },
    test(p, a, v) { const s = C.correspondence(this.F1, this.F2).shared; return a?.what === 'carries' && s.length === 1 && v === s[0]; },
    bar: (p, a) => (a?.what === 'w' && idx(a, p.ratios.length) !== null ? `w${a.i - 1}` : null),
  },
  scales: {
    check: (p) => (isNums(p.widths, 0.1, 100, 2, 5) && p.widths.every((n, i) => i === 0 || n > p.widths[i - 1]) && pos(p.trail) && pos(p.v) ? [] : ['a scales plate has 2 to 5 increasing widths, a trail and a speed']),
    steps: () => 1,
    view(p, step) {
      const r = C.scaleResponses({ widths: p.widths, p: p.trail, v: p.v }); const key = step ? 'out' : 'norm';
      const bars = r[key].map((x, i) => ({ id: `${key}${i}`, label: `n = ${p.widths[i]}`, value: x, shown: num(x), tone: step ? 'gold' : 'water' }));
      const lines = ['k = min(n, v p),  a = k/n;  columns: widths n', ...(step ? ['out = [a − a(next wider)]⁺'] : [])];
      return { lines, bars, max: 1, caption: L(`Our scales: trail p = ${p.trail}, dot speed v = ${p.v}.`, `Наши масштабы: след p = ${p.trail}, скорость точки v = ${p.v}.`), cue: step ? 'the scales compete' : 'each scale’s share' };
    },
    test(p, a, v) {
      const r = C.scaleResponses({ widths: p.widths, p: p.trail, v: p.v }); const top = Math.max(...r.out);
      return a?.what === 'wins' && r.out.filter((x) => x === top).length === 1 && v === p.widths[r.out.indexOf(top)];
    },
    answer: () => null,
    bar: () => null,
  },
  front: {
    check: (p) => (isNums(p.Ls, 1, 100, 2, 4) && pos(p.r) && isNum(p.tau, 1, 1000) ? [] : ['a front plate has 2 to 4 line lengths, a reach r and a cycle tau (ms)']),
    steps: () => 1,
    calc: (p) => p.Ls.map((x) => { const f = M.captureFront({ L: x, r: p.r, tau: p.tau / 1000, t: 0 }); return { cycles: x / (2 * p.r), ms: 1000 * f.done }; }),
    view(p, step) {
      const c = this.calc(p);
      const bars = c.map((x, i) => (step ? { id: `t${i}`, label: L(`line ${p.Ls[i]}`, `линия ${p.Ls[i]}`), value: x.ms, shown: num(x.ms, 0), tone: 'sand' } : { id: `c${i}`, label: L(`line ${p.Ls[i]}`, `линия ${p.Ls[i]}`), value: x.cycles, shown: num(x.cycles, 0), tone: 'water' }));
      const lines = ['each cycle τ, capture spreads r places from both ends', ...(step ? ['T = τ L / (2r)'] : [])];
      return { lines, bars, max: Math.max(...bars.map((b) => b.value)), caption: L(`Our loop: r = ${p.r} per cycle, τ = ${p.tau} ms.`, `Наша петля: r = ${p.r} за цикл, τ = ${p.tau} мс.`), cue: step ? 'time to capture, ms' : 'cycles to capture' };
    },
    answer(p, a) { const i = idx(a, p.Ls.length); return a?.what === 'time' && i !== null ? this.calc(p)[i].ms : null; },
    bar: (p, a) => (a?.what === 'time' && idx(a, p.Ls.length) !== null ? `t${a.i - 1}` : null),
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
