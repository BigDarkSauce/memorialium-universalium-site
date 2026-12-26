/**
 * Plate kind "disparity" (cmrb lesson u15, station c15 "Seeing in depth"): computed by js/core/cmrb/stereo.js. Drawn as the
 * shared cmrb set (js/lesson3/kinds/disparity.js).
 *
 * model "geometry": { I, Z: [m], dZ }   eyes I m apart, a point dZ behind fixation at distance Z: step 0 the exact disparity
 *   I dZ/(Z(Z + dZ)) in arcmin at each distance; 1 the approximation I dZ/Z²   asks (value): { what: 'exact', i } · { what: 'approx', i }
 * model "pairs": { ns: [n] }   n identical features per eye: step 0 every candidate pairing n²; 1 the false ones n² − n
 *   asks (value): { what: 'false', i } · { what: 'total', i }
 * model "filter": {}   the three-rectangle display (features 0, 1, 2 in each eye): step 0 each candidate match's support (the
 *   matches in its depth plane); 1 its activity after the recurrent line-of-sight competition
 *   asks (value): { what: 'activity', i } (i = 1..9: matches left·right in the order 0·0, 0·1, 0·2, 1·0, ...)
 * model "scales": { D, sigmas: [σ] }   two eyes' Gaussian profiles D apart, one scale each: step 0 each scale's fusion limit 2σ;
 *   1 the summits of the summed profile (one: fused; two: rivalry)
 *   asks (pick): { what: 'rivals' } the one scale that rivals (values: the sigmas)   (value): { what: 'apart', i } summit separation
 * model "rivalry": { signals: [S], A, lambda }   a habituative gate dz/dt = A(1 − z) − λ S z: step 0 the resting gate z* = A/(A + λS);
 *   1 the gated output T = S z*   asks (value): { what: 'z', i } · { what: 'T', i }
 */
import * as S from '../../../core/cmrb/stereo.js';
import { paramsOf } from './cmrb-params.js';
import * as Tr from '../../../core/cmrb/trays.js';
import { masked } from './cmrb-mask.js';
import { makeKind, num, isNum, isNums, pos } from './cmrb-view.js';

const idx = (a, n) => (Number.isInteger(a?.i) && a.i >= 1 && a.i <= n ? a.i - 1 : null);
const L = (en, ru) => ({ en, ru });

const MODELS = {
  geometry: {
    check: (p) => (isNum(p.I, 0.01, 0.2) && isNums(p.Z, 0.1, 100, 2, 4) && isNum(p.dZ, 0.0001, 10) ? [] : ['a geometry plate has I, 2 to 4 distances Z and dZ (metres)']),
    steps: () => 1,
    view(p, step) {
      const d = p.Z.map((Z) => S.disparity({ I: p.I, Z, dZ: p.dZ }));
      const key = step ? 'approxArcmin' : 'exactArcmin';
      return { lines: ['δ = I/Z − I/(Z + ΔZ) = I ΔZ/(Z(Z + ΔZ))', ...(step ? ['≈ I ΔZ/Z² when ΔZ ≪ Z'] : [])], bars: d.map((x, i) => ({ id: `${step ? 'a' : 'e'}${i}`, label: L(`Z = ${p.Z[i]} m`, `Z = ${p.Z[i]} м`), value: x[key], shown: num(x[key]), tone: step ? 'sand' : 'gold' })), max: Math.max(...d.map((x) => x.approxArcmin)), caption: L(`Eyes ${100 * p.I} cm apart, a step of ${100 * p.dZ} cm in depth; arcminutes.`, `Глаза в ${100 * p.I} см, шаг по глубине ${100 * p.dZ} см; угловые минуты.`), cue: step ? 'the approximation' : 'exact disparity' };
    },
    answer(p, a) { const i = idx(a, p.Z.length); if (i === null) return null; const d = S.disparity({ I: p.I, Z: p.Z[i], dZ: p.dZ }); return a.what === 'exact' ? d.exactArcmin : a.what === 'approx' ? d.approxArcmin : null; },
    bar: (p, a) => (idx(a, p.Z.length) !== null ? ({ exact: `e${a.i - 1}`, approx: `a${a.i - 1}` }[a.what] ?? null) : null),
  },
  pairs: {
    check: (p) => (Array.isArray(p.ns) && p.ns.length >= 2 && p.ns.length <= 4 && p.ns.every((n) => Number.isInteger(n) && n >= 1 && n <= 12) ? [] : ['a pairs plate has 2 to 4 feature counts']),
    steps: () => 1,
    view(p, step) {
      const c = p.ns.map((n) => S.candidates(n));
      const key = step ? 'false' : 'total';
      return { lines: ['n features per eye: n² pairings, n correct, n² − n false'], bars: c.map((x, i) => ({ id: `${key}${i}`, label: L(`n = ${p.ns[i]}`, `n = ${p.ns[i]}`), value: x[key], shown: num(x[key], 0), tone: step ? 'ice' : 'glass' })), max: Math.max(...c.map((x) => x.total)), caption: L('Identical features: every left one could pair with every right one.', 'Одинаковые черты: любая левая может сойтись с любой правой.'), cue: step ? 'false matches' : 'all pairings' };
    },
    answer(p, a) { const i = idx(a, p.ns.length); if (i === null) return null; const c = S.candidates(p.ns[i]); return a.what === 'false' ? c.false : a.what === 'total' ? c.total : null; },
    bar: (p, a) => (idx(a, p.ns.length) !== null && (a.what === 'false' || a.what === 'total') ? `${a.what}${a.i - 1}` : null),
  },
  filter: {
    check: () => [],
    steps: () => 1,
    view(p, step) {
      const r = S.threeRectangles();
      const bars = r.matches.map((m, k) => ({ id: `${step ? 'x' : 's'}${k}`, label: `${m.xL}·${m.xR}`, value: step ? r.activity[k] : r.strength[k], shown: step ? num(r.activity[k]) : num(r.strength[k], 0), tone: m.d === 0 ? 'gold' : 'sand' }));
      return { lines: step ? ['dx/dt = −x + (1 − x)(I + a x²) − b x Σ x_n²  over its lines of sight'] : ['support = matches in the same depth plane;  lines of sight: same L or same R'], bars, max: step ? 0.6 : 3, caption: L('Our toy: a = 1.5, b = 6, input 0.3 × support; columns: left · right feature.', 'Наша игрушка: a = 1,5, b = 6, вход 0,3 × опора; столбцы: левая · правая черта.'), cue: step ? 'after the competition' : 'support of each match' };
    },
    answer(p, a) { const i = idx(a, 9); return a?.what === 'activity' && i !== null ? S.threeRectangles().activity[i] : null; },
    bar: (p, a) => (a?.what === 'activity' && idx(a, 9) !== null ? `x${a.i - 1}` : null),
  },
  scales: {
    check: (p) => (pos(p.D) && isNums(p.sigmas, 0.05, 10, 2, 4) ? [] : ['a scales plate has D and 2 to 4 scale widths']),
    steps: () => 1,
    view(p, step) {
      const r = p.sigmas.map((s) => S.sizeDisparity({ D: p.D, sigma: s }));
      const bars = step === 0 ? p.sigmas.map((s, i) => ({ id: `l${i}`, label: `σ ${s}`, value: S.fusionLimit(s), shown: num(S.fusionLimit(s), 2), tone: 'sand' }))
        : r.map((x, i) => ({ id: `n${i}`, label: `σ ${p.sigmas[i]}`, value: x.peaks.length, shown: num(x.peaks.length, 0), tone: x.fuses ? 'gold' : 'ember' }));
      return { lines: ['g_L + g_R: Gaussians of width σ at ± D/2;  one summit iff D < 2σ', `D = ${p.D};  columns: ${step ? 'summits' : 'limit 2σ'}`], bars, max: step ? 2 : Math.max(p.D, ...p.sigmas.map((s) => 2 * s)), ceiling: step ? undefined : { value: p.D, label: L(`D = ${p.D}`, `D = ${p.D}`) }, caption: L('Our profiles: equal heights in both eyes.', 'Наши профили: равная высота в обоих глазах.'), cue: step ? 'fuse or rival' : 'fusion limits' };
    },
    answer(p, a) { const i = idx(a, p.sigmas.length); if (a?.what !== 'apart' || i === null) return null; const pk = S.sizeDisparity({ D: p.D, sigma: p.sigmas[i] }).peaks; return pk.length > 1 ? pk.at(-1) - pk[0] : 0; },
    test: (p, a, v) => { const r = p.sigmas.filter((s) => !S.sizeDisparity({ D: p.D, sigma: s }).fuses); return a?.what === 'rivals' && r.length === 1 && r[0] === v; },
    bar: () => null,
  },
  rivalry: {
    check: (p) => (isNums(p.signals, 0, 20, 2, 4) && pos(p.A) && pos(p.lambda) ? [] : ['a rivalry plate has 2 to 4 signals, A and lambda']),
    steps: () => 1,
    view(p, step) {
      const g = p.signals.map((s) => S.rivalryGate(s, { A: p.A, B: 1, lambda: p.lambda }));
      const key = step ? 'T' : 'z';
      return { lines: ['dz/dt = A(1 − z) − λ S z,  z* = A/(A + λS)', ...(step ? ['output T = S z*'] : [])], bars: g.map((x, i) => ({ id: `${key}${i}`, label: L(`S = ${p.signals[i]}`, `S = ${p.signals[i]}`), value: x[key], shown: num(x[key]), tone: step ? 'gold' : 'water' })), max: 1, caption: L(`Our gate: A = ${p.A}, λ = ${p.lambda}; the winning grouping’s gate drains.`, `Наши ворота: A = ${p.A}, λ = ${p.lambda}; ворота победителя пустеют.`), cue: step ? 'gated output' : 'resting gate' };
    },
    answer(p, a) { const i = idx(a, p.signals.length); if (i === null) return null; const g = S.rivalryGate(p.signals[i], { A: p.A, B: 1, lambda: p.lambda }); return a.what === 'z' ? g.z : a.what === 'T' ? g.T : null; },
    bar: (p, a) => (idx(a, p.signals.length) !== null && (a.what === 'z' || a.what === 'T') ? `${a.what}${a.i - 1}` : null),
  },
  // u15 extension (acts a1, a2): depth trays, trays.js depthTrays: one stream of ink for every depth, only an aligned, closed
  // rim holds it   rims: 2 to 5 of 'closed' | 'broken' | 'offset', names: { en, ru } per tray
  //   step 0 the ink each rim receives; 1 the level held inside each rim   asks (value): { what: 'level', i }  (pick): { what: 'seen' } (values: tray numbers)
  trays: {
    check: (p) => (Array.isArray(p.rims) && p.rims.length >= 2 && p.rims.length <= 5 && p.rims.every((r) => ['closed', 'broken', 'offset'].includes(r)) && Array.isArray(p.names) && p.names.length === p.rims.length && p.names.every((n) => typeof n?.en === 'string' && typeof n?.ru === 'string') ? [] : ['a trays plate has 2 to 5 rims (closed, broken, offset), each with a name']),
    steps: () => 1,
    calc: (p) => Tr.depthTrays({ rims: p.rims }),
    view(p, step, hide) {
      const r = this.calc(p);
      const bars = r.trays.map((t, i) => ({ id: `${step ? 'v' : 'r'}${i}`, label: p.names[i], value: step ? t.level : t.received, shown: num(step ? t.level : t.received), tone: step ? 'water' : 'glass' }));
      return { lines: ['dS_i/dt = −D S_i + Σ_j P_ij (S_j − S_i) + X_i', step ? 'a rim is a wall: P = 0 across it;  level = mean S inside the rim' : 'one stream: the same ink X falls on every tray'], bars: hide ? masked(bars, this.answer(p, hide)) : bars, max: step ? 1 : 0.12, ceiling: step ? { value: 0.5 * r.full, label: L('seen above 0.5', 'видно выше 0,5') } : undefined, caption: L('Our trays: ink 0.01 per cell on 10 of 30 cells, D = 0.01.', 'Наши подносы: чернила 0,01 на клетку, 10 из 30 клеток, D = 0,01.'), cue: step ? 'what each rim holds' : 'the same ink everywhere' };
    },
    answer(p, a) { const i = idx(a, p.rims.length); if (i === null || a.what !== 'level') return null; return this.calc(p).trays[i].level; },
    test(p, a, v) { const seen = this.calc(p).trays.map((t, i) => (t.seen ? i + 1 : null)).filter((x) => x !== null); return a?.what === 'seen' && seen.length === 1 && seen[0] === v; },
    bar: (p, a) => (a?.what === 'level' && idx(a, p.rims.length) !== null ? `v${a.i - 1}` : null),
  },
  // u15 extension (act a5): the monocular-binocular interface on the Nakayama-Shimojo display, stereo.js davinci: step 0 every
  // boundary on each depth plane (binocular matches plus every monocular edge copied along its line of sight); 1 those the
  // disparity filter keeps; 2 the surfaces that close   asks (value): { what: 'kept', i } (planes very far .. very near)
  //   (pick): { what: 'monocular' } the plane whose closed surface uses a monocular edge (values: plane disparities d)
  davinci: {
    PLANES: [-2, -1, 0, 1, 2],
    NAMES: [L('very far', 'очень далеко'), L('far', 'далеко'), L('fixation', 'фиксация'), L('near', 'близко'), L('very near', 'очень близко')],
    check: () => [],
    steps: () => 2,
    calc() { return S.davinci(S.NAKAYAMA_SHIMOJO); },
    count(step) { const r = this.calc(); return this.PLANES.map((d) => (step === 2 ? r.closed.filter((c) => c.d === d).length : r.boundaries.filter((b) => b.d === d && (step === 0 || b.kept)).length)); },
    view(p, step, hide) {
      const c = this.count(step);
      const bars = c.map((x, i) => ({ id: `${'bkc'[step]}${i}`, label: this.NAMES[i], value: x, shown: num(x, 0), tone: ['glass', 'gold', 'water'][step] }));
      const lines = [['every monocular edge is copied to every plane along its line of sight', 'a binocular match adds its two monocular copies'], ['the disparity filter: a boundary loses to any stronger one on its lines of sight'], ['a surface closes between kept verticals joined by horizontals']][step];
      return { lines, bars: hide ? masked(bars, this.answer(p, hide)) : bars, max: 6, caption: L('Our display: only the right eye sees the thin bar.', 'Наш показ: тонкую полосу видит лишь правый глаз.'), cue: ['all boundaries per plane', 'kept after the filter', 'surfaces that close'][step] };
    },
    answer(p, a) { const i = idx(a, 5); return a?.what === 'kept' && i !== null ? this.count(1)[i] : null; },
    test(p, a, v) { const r = this.calc(); const mono = (c) => r.boundaries.some((b) => b.d === c.d && b.kept && !b.binocular && (Math.abs(b.x - c.from) < 1e-9 || Math.abs(b.x - c.to) < 1e-9)); const ds = [...new Set(r.closed.filter(mono).map((c) => c.d))]; return a?.what === 'monocular' && ds.length === 1 && ds[0] === v; },
    bar: (p, a) => (a?.what === 'kept' && idx(a, 5) !== null ? `k${a.i - 1}` : null),
  },
};
const model = (p) => MODELS[p?.model] ?? null;

export const { KIND, check, steps, answer, test, order, facts, draw, view, askBar } = makeKind({
  KIND: 'disparity',
  check: (p) => (model(p) ? model(p).check(p) : [`a disparity plate's model is one of ${Object.keys(MODELS).join(', ')}`]),
  steps: (p) => model(p).steps(p),
  view: (p, { step, hide }) => model(p).view(p, step, hide),
  answer: (p, a) => model(p).answer(p, a),
  test: (p, a, v) => model(p).test?.(p, a, v) ?? false,
  askBar: (p, a) => model(p)?.bar(p, a) ?? null,
  extra: (p) => paramsOf(p), // the plate's own parameters (durations, distances, inputs) may be stated on a card
});
