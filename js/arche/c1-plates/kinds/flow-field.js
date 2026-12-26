/**
 * Plate kind "flow-field" (cmrb lesson u13, station c13 "Tracking, heading and steering"): computed by
 * js/core/cmrb/heading.js. Drawn as the shared cmrb set (js/lesson3/kinds/flow-field.js).
 *
 * model "instruments": {}   three scenes for one cell preferring the object's direction (uniform drift; object on a still
 *   background; object against an opposite background): step 0 the additive navigation cell C(pref) + S(pref); 1 the
 *   double-opponent tracking cell R = [C(pref) − C(anti)] − [S(pref) − S(anti)]
 *   asks (pick): { what: 'track' } the scene the tracking cell answers most (values: 1..3)
 * model "snow": { Tz, x, depths: [Z], Tx, omega }   a walker at Tz m/s: step 0 the image speed u = (x Tz − Tx)/Z of a point x
 *   rad off the focus, at each depth (Tx = 0); 1 the focus moved by a sideways step, x0 = Tx/Tz (rad and degrees); 2 a head turn
 *   of omega deg/s: the false focus shifts by ωZ/Tz (degrees) at each depth
 *   asks (value): { what: 'u', i } · { what: 'shift', i } · { what: 'x0' }
 * model "logpolar": { flows: [[k, Omega]] }   centred flows dz/dt = (k + iΩ) z on the log-polar map: step 0 (dρ/dt, dθ/dt);
 *   1 the one cortical direction atan2(Ω, k) of each   asks (value): { what: 'dir', i }
 * model "steer": { heading, goal, steps, obstacle }   STARS: S(φ) = G(φ; heading, 20) + G(φ; goal, 20) − 0.6 G(φ; obstacle, 10):
 *   step 0 the first peak; 1 the headings when each peak becomes the new heading; 2 with an obstacle: the peak
 *   asks (value): { what: 'seq', i } · { what: 'avoid' }   (pick): { what: 'side' } (values: 'goal' or 'away')
 * model "mstd": { stim, n, eccs, sigma, target }   added for u13 (2026-12-26), our toys on heading.js: step 0 n MT+ cells (width
 *   sigma) answer a direction; 1 the top cell against the population vote; 2 the ground-plane toy: spiral pitch (minus the mean cortical direction) per
 *   heading eccentricity; 3 our pooling √(σ² + s²) and the spread s that reaches the target width (61°: read off the book's
 *   figure, not computed)   asks (pick): { what: 'reads' } ('top' or 'vote', the closer to stim) · (value): { what: 'ground', i }
 *   · { what: 'spread' }
 */
import * as H from '../../../core/cmrb/heading.js';
import { paramsOf } from './cmrb-params.js';
import { makeKind, num, isNum, isNums, pos } from './cmrb-view.js';

const idx = (a, n) => (Number.isInteger(a?.i) && a.i >= 1 && a.i <= n ? a.i - 1 : null);
const L = (en, ru) => ({ en, ru });
const DEG = Math.PI / 180;

const MODELS = {
  instruments: {
    check: () => [],
    steps: () => 1,
    SCENES: [{ Cpref: 1, Canti: 0, Spref: 1, Santi: 0 }, { Cpref: 1, Canti: 0, Spref: 0, Santi: 0 }, { Cpref: 1, Canti: 0, Spref: 0, Santi: 1 }],
    NAMES: [L('uniform', 'общий'), L('still', 'стоит'), L('against', 'навстречу')],
    view(p, step) {
      const r = this.SCENES.map((s) => H.tracking(s));
      const key = step ? 'R' : 'navigation';
      return { lines: [step ? 'R = [C(pref) − C(anti)] − [S(pref) − S(anti)]' : 'navigation: C(pref) + S(pref), added over the field'], bars: r.map((x, i) => ({ id: `${key}${i}`, label: this.NAMES[i], value: x[key], shown: num(x[key], 0), tone: step ? 'gold' : 'glass' })), max: 2, caption: L('Our linear cell: motion energies 1 or 0 in centre C and surround S.', 'Наша линейная клетка: энергии движения 1 или 0 в центре C и окружении S.'), cue: step ? 'tracking subtracts' : 'navigation adds' };
    },
    test(p, a, v) { const r = this.SCENES.map((s) => H.tracking(s).R); return a?.what === 'track' && Number.isInteger(v) && r[v - 1] === Math.max(...r) && r.filter((x) => x === Math.max(...r)).length === 1; },
    answer: () => null,
    bar: () => null,
  },
  snow: {
    check: (p) => (pos(p.Tz) && isNum(p.x, -1, 1) && isNums(p.depths, 0.5, 100, 2, 4) && isNum(p.Tx, -5, 5) && isNum(p.omega, -10, 10) ? [] : ['a snow plate has Tz, x, 2 to 4 depths, Tx and omega (deg/s)']),
    steps: () => 2,
    view(p, step, hide) {
      let bars; const lines = ['u = (x Tz − Tx)/Z,  v = (y Tz − Ty)/Z'];
      if (step === 0) bars = p.depths.map((Z, i) => ({ id: `u${i}`, label: L(`Z = ${Z} m`, `Z = ${Z} м`), value: H.flow(p.x, 0, Z, [0, 0, p.Tz]).u, shown: num(H.flow(p.x, 0, Z, [0, 0, p.Tz]).u), tone: 'ice' }));
      else if (step === 1) {
        const f = H.focusOfExpansion([p.Tx, 0, p.Tz]); lines.push('the flow vanishes at x0 = Tx/Tz for every depth');
        const zeros = p.depths.map((Z) => H.flow(f.x0, 0, Z, [p.Tx, 0, p.Tz]).u);
        bars = [{ id: 'x0', label: L('x0', 'x0'), value: f.x0, shown: num(f.x0), tone: 'gold' }, ...zeros.map((u, i) => ({ id: `z${i}`, label: L(`Z = ${p.depths[i]}`, `Z = ${p.depths[i]}`), value: u, shown: num(u), tone: 'ice', sep: i === 0 }))];
      } else {
        lines.push('turning the head: x* = x0 + ωZ/Tz');
        bars = p.depths.map((Z, i) => { const s = H.falseFocus({ x0: 0, omega: p.omega * DEG, Z, Tz: p.Tz }).shiftDeg; return { id: `s${i}`, label: L(`Z = ${Z} m`, `Z = ${Z} м`), value: s, shown: num(s, 1), tone: 'ember' }; });
      }
      void hide;
      return { lines, bars, max: step === 2 ? Math.max(...bars.map((b) => b.value)) : Math.max(0.12, ...bars.map((b) => b.value)), caption: L(`Walking at Tz = ${p.Tz} m/s; a point ${p.x} rad off the focus; sideways Tx = ${p.Tx}; head turn ${p.omega}°/s.`, `Шаг Tz = ${p.Tz} м/с; точка в ${p.x} рад от фокуса; вбок Tx = ${p.Tx}; поворот головы ${p.omega}°/с.`), cue: ['flow at each depth', 'the focus of expansion', 'the false focus, degrees'][step] };
    },
    answer(p, a) {
      if (a?.what === 'x0') return H.focusOfExpansion([p.Tx, 0, p.Tz]).x0;
      const i = idx(a, p.depths.length); if (i === null) return null;
      if (a.what === 'u') return H.flow(p.x, 0, p.depths[i], [0, 0, p.Tz]).u;
      if (a.what === 'shift') return H.falseFocus({ x0: 0, omega: p.omega * DEG, Z: p.depths[i], Tz: p.Tz }).shiftDeg;
      return null;
    },
    bar: (p, a) => (a?.what === 'x0' ? 'x0' : idx(a, p.depths.length) !== null ? ({ u: 'u', shift: 's' }[a.what] ? `${{ u: 'u', shift: 's' }[a.what]}${a.i - 1}` : null) : null),
  },
  logpolar: {
    check: (p) => (Array.isArray(p.flows) && p.flows.length >= 2 && p.flows.length <= 5 && p.flows.every((f) => isNums(f, -5, 5, 2, 2) && (f[0] !== 0 || f[1] !== 0)) ? [] : ['a logpolar plate has 2 to 5 flows [k, Omega], not both zero']),
    steps: () => 1,
    view(p, step) {
      const c = p.flows.map(([k, Omega]) => H.centredCorticalFlow({ k, Omega }));
      const name = (f) => `(${f.join(', ')})`;
      const bars = step === 0 ? p.flows.map((f, i) => ({ id: `t${i}`, label: `(${f.join(', ')})`, value: c[i].dtheta, shown: num(c[i].dtheta, 2), tone: 'glass' }))
        : c.map((x, i) => ({ id: `d${i}`, label: name(p.flows[i]), value: x.dirDeg, shown: num(x.dirDeg, 1), tone: 'gold' }));
      return { lines: ['ρ = ln r, θ = arg z;  dw/dt = (dz/dt)/z = k + iΩ', step ? 'direction = atan2(Ω, k), the same everywhere' : 'dρ/dt = k everywhere; columns: dθ/dt for (k, Ω)'], bars, max: step ? 90 : 1, caption: L('Flows centred on the fovea: expansion k, rotation Ω.', 'Потоки с центром в ямке: расширение k, вращение Ω.'), cue: step ? 'one direction per flow' : 'uniform cortical flow' };
    },
    answer(p, a) { const i = idx(a, p.flows.length); return a?.what === 'dir' && i !== null ? H.centredCorticalFlow({ k: p.flows[i][0], Omega: p.flows[i][1] }).dirDeg : null; },
    bar: (p, a) => (a?.what === 'dir' && idx(a, p.flows.length) !== null ? `d${a.i - 1}` : null),
  },
  steer: {
    check: (p) => (isNum(p.heading, -90, 90) && isNum(p.goal, -90, 90) && Number.isInteger(p.steps) && p.steps >= 2 && p.steps <= 5 && isNum(p.obstacle, -90, 90) ? [] : ['a steer plate has a heading, a goal, 2 to 5 steps and an obstacle (degrees)']),
    steps: () => 2,
    view(p, step) {
      const lines = ['S(φ) = G(φ; heading, 20) + G(φ; goal, 20) − 0.6 G(φ; obstacle, 10)'];
      let bars;
      if (step === 0) { const d = H.steer({ heading: p.heading, goal: p.goal }).direction; bars = [{ id: 'h0', label: L('heading', 'курс'), value: p.heading, shown: num(p.heading, 1), tone: 'sand' }, { id: 'g', label: L('goal', 'цель'), value: p.goal, shown: num(p.goal, 1), tone: 'sand' }, { id: 'pk', label: L('peak', 'пик'), value: d, shown: num(d, 1), tone: 'gold', sep: true }]; }
      else if (step === 1) { lines.push('steer to the peak, make it the heading, repeat'); bars = H.steerSequence({ heading: p.heading, goal: p.goal, steps: p.steps }).map((h, i) => ({ id: `q${i}`, label: L(`step ${i + 1}`, `шаг ${i + 1}`), value: h, shown: num(h, 1), tone: 'gold' })); }
      else { const d = H.steer({ heading: p.heading, goal: p.goal, obstacle: p.obstacle }).direction; bars = [{ id: 'g2', label: L('goal', 'цель'), value: p.goal, shown: num(p.goal, 1), tone: 'sand' }, { id: 'ob', label: L('obstacle', 'преграда'), value: p.obstacle, shown: num(p.obstacle, 1), tone: 'ice' }, { id: 'av', label: L('peak', 'пик'), value: d, shown: num(d, 1), tone: 'gold', sep: true }]; }
      return { lines, bars, max: Math.max(p.goal, p.obstacle, 1), caption: L('Our widths 20° and 10°, obstacle weight 0.6; angles in degrees.', 'Наши ширины 20° и 10°, вес преграды 0,6; углы в градусах.'), cue: ['goal and heading pull', 'the heading closes in', 'the obstacle pushes'][step] };
    },
    answer(p, a) {
      if (a?.what === 'avoid') return H.steer({ heading: p.heading, goal: p.goal, obstacle: p.obstacle }).direction;
      const i = idx(a, p.steps);
      return a?.what === 'seq' && i !== null ? H.steerSequence({ heading: p.heading, goal: p.goal, steps: p.steps })[i] : null;
    },
    test(p, a, v) {
      if (a?.what !== 'side') return false;
      const d = H.steer({ heading: p.heading, goal: p.goal, obstacle: p.obstacle }).direction;
      const away = Math.sign(d - p.obstacle) === Math.sign(p.goal - p.obstacle);
      return v === (away ? 'goal' : 'away');
    },
    bar: (p, a) => (a?.what === 'avoid' ? 'av' : a?.what === 'seq' && idx(a, p.steps) !== null ? `q${a.i - 1}` : null),
  },
  // ---- added for lesson u13 (2026-12-26): MSTd heading, so every planned act of c13 is practised ----
  mstd: {
    check: (p) => (isNum(p.stim, 0, 359) && Number.isInteger(p.n) && p.n >= 4 && p.n <= 12 && isNums(p.eccs, 0, 1, 2, 4) && isNum(p.sigma, 5, 90) && isNum(p.target, p.sigma, 120) ? [] : ['an mstd plate has a stimulus direction, 4 to 12 cells, 2 to 4 eccentricities (0 to 1), an MT width sigma and a wider target width']),
    steps: () => 3,
    calc(p) {
      const pop = H.populationReadout(p.stim, { n: p.n, sigma: p.sigma }); const spread = H.spreadFor(p.sigma, p.target);
      return { pop, ground: p.eccs.map((e) => -H.groundPlaneDirection(e)), spread, pooled: H.pooledWidth(p.sigma, spread) };
    },
    view(p, step) {
      const c = this.calc(p); let bars; const lines = [`R(φ) = e^(−(φ − pref)²/(2σ²)),  σ = ${p.sigma}°`];
      if (step === 0) bars = c.pop.rates.map((r, i) => ({ id: `r${i}`, label: `${c.pop.prefs[i]}°`, value: r, shown: num(r, 2), tone: 'gold' }));
      else if (step === 1) { lines.push('top cell against the vote Σ R·(cos, sin) pref'); bars = [{ id: 'top', label: L('top cell', 'лучшая клетка'), value: c.pop.top, shown: num(c.pop.top, 1), tone: 'iron' }, { id: 'vote', label: L('the vote', 'голосование'), value: c.pop.vectorDeg, shown: num(c.pop.vectorDeg, 1), tone: 'gold' }]; }
      else if (step === 2) { lines.push('ground plane, heading at e: spiral pitch = −(mean cortical direction of arg(1 − e/z))'); bars = c.ground.map((g, i) => ({ id: `g${i}`, label: `e = ${p.eccs[i]}`, value: g, shown: num(g, 1), tone: 'sand' })); }
      else { lines.push('our pooling: width √(σ² + s²)'); bars = [{ id: 'sig', label: L('MT width', 'ширина МТ'), value: p.sigma, shown: num(p.sigma, 0), tone: 'water' }, { id: 'spr', label: L('spread s', 'разброс s'), value: c.spread, shown: num(c.spread, 1), tone: 'sand' }, { id: 'pool', label: L('pooled', 'сумма'), value: c.pooled, shown: num(c.pooled, 0), tone: 'gold', sep: true }]; }
      const min = 0;
      const max = step === 0 ? 1 : step === 1 ? Math.max(c.pop.top, c.pop.vectorDeg) : step === 2 ? Math.max(...c.ground) : c.pooled;
      return { lines, bars, min, max, caption: L(`Our toy: ${p.n} cells, stimulus ${p.stim}°; ${p.target}° is read off the book’s figure.`, `Наша игрушка: ${p.n} клеток, стимул ${p.stim}°; ${p.target}° снято с рисунка книги.`), cue: ['the population answers', 'two read-outs', 'heading turns flow into spirals', 'pooling widens tuning'][step] };
    },
    answer(p, a) {
      const c = this.calc(p); if (a?.what === 'spread') return c.spread;
      const i = idx(a, p.eccs.length); return a?.what === 'ground' && i !== null ? c.ground[i] : null;
    },
    test(p, a, v) {
      const { pop } = this.calc(p); const err = { top: Math.abs(pop.top - p.stim), vote: Math.abs(pop.vectorDeg - p.stim) };
      return a?.what === 'reads' && Object.hasOwn(err, v) && err[v] < err[v === 'top' ? 'vote' : 'top'];
    },
    bar: (p, a) => (a?.what === 'spread' ? 'spr' : a?.what === 'ground' && idx(a, p.eccs.length) !== null ? `g${a.i - 1}` : null),
  },
};
const model = (p) => MODELS[p?.model] ?? null;

export const { KIND, check, steps, answer, test, order, facts, draw, view, askBar } = makeKind({
  KIND: 'flow-field',
  check: (p) => (model(p) ? model(p).check(p) : [`a flow-field plate's model is one of ${Object.keys(MODELS).join(', ')}`]),
  steps: (p) => model(p).steps(p),
  view: (p, { step, hide }) => model(p).view(p, step, hide),
  answer: (p, a) => model(p).answer(p, a),
  test: (p, a, v) => model(p).test?.(p, a, v) ?? false,
  askBar: (p, a) => model(p)?.bar(p, a) ?? null,
  extra: (p) => paramsOf(p), // the plate's own parameters (durations, distances, inputs) may be stated on a card
});
