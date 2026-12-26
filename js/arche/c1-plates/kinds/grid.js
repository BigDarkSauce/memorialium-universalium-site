/**
 * Plate kind "grid" (cmrb lesson u21; station c21): learning maps of space, computed by js/core/cmrb/grid.js. Drawn on the stage by
 * the shared cmrb set (lesson3/kinds/grid.js).
 *
 * model "stripe": { l, pref, moves: [[d, heading]] }   a stripe cell is a ring attractor: its bump moves by d cos(h − pref)/l of
 *   the ring for a run of d cm on heading h (degrees), and wraps at 1 (period l cm). Step k shows the phase after k runs.
 *   asks (value): { what: 'phase', k } (k from 1; the phase as a fraction of the ring)
 * model "coincidence": { pairs: [[n, m]] }   two stripe cells of one period l coactivate along a run when d_θ = n l and d_0 = m l,
 *   so cos θ = n/m; the coincidence recurs every |m| periods. Step 0 cos θ; 1 θ in degrees; 2 how many periods between coincidences.
 *   asks (value): { what: 'cos'|'angle'|'every', i }   (pick) { what: 'most' }: the pair (option value i) that coincides most often
 * model "lattice": { s, L }   coincidence points of 90° pairs and of 60° triplets in an L × L box with stripe spacing s: step 0
 *   the points; 1 the total input they deliver (2 per pair point, 3 per triplet point).
 *   asks (value): { what: 'points'|'energy', lattice: 'square'|'hex' }
 * model "lcm": { sets: [[scales in cm]] }   a place cell fed by grids of several scales repeats only at their least common
 *   multiple. Step 0 the scales' largest member; 1 the period in metres.   asks (value): { what: 'metres'|'km', i }
 */
import { coincidence, coactivationEnergy, lcm, ringPhase } from '../../../core/cmrb/grid.js';
import { makeKind, num, isNum } from './cmrb-view.js';
import { masked } from './cmrb-mask.js';
import { placeFields, homeVector } from '../../../core/cmrb/c21-space.js';

const ours = { en: 'Our toy numbers; every value computed (grid.js).', ru: 'Наши игрушечные числа; каждое значение посчитано.' };
const at = (list, i) => (Number.isInteger(i) && i >= 1 && i <= list.length ? i - 1 : null);
const phaseAfter = (p, k) => (k === 0 ? 0 : ringPhase({ v: p.moves.slice(0, k).map((m) => m[0]), h: p.moves.slice(0, k).map((m) => m[1]), dt: 1 }, { thetaDeg: p.pref, l: p.l }).phase);
const okPair = (q) => Array.isArray(q) && q.length === 2 && q.every(Number.isInteger) && q[1] !== 0 && Math.abs(q[0]) < Math.abs(q[1]) && q[0] !== q[1];

/*
 * Models added for u21's remaining acts (2026-12-26):
 * model "path": { runs: [[turn, d]] }   dead reckoning (c21-space.js homeVector): each run turns by `turn` degrees from the
 *   heading so far, then goes d cm. Step 0 the runs' lengths; 1 the distance from the start after each run.
 *   asks (value): { what: 'away', k } · { what: 'home' } (after the last run)
 * model "fields": { track, sets: [[scales in cm]] }   a place cell fed by grids of these scales fires where all peak together
 *   (c21-space.js placeFields): step 0 each set's period in m; 1 its fields on a track of `track` cm.
 *   asks (value): { what: 'fields', i }   (pick) { what: 'single' }: the set (value i) whose cell has one field
 */
const MORE = {
  path: {
    check: (p) => (Array.isArray(p.runs) && p.runs.length >= 2 && p.runs.length <= 5 && p.runs.every((r) => Array.isArray(r) && isNum(r[0], -180, 180) && isNum(r[1], 1, 1000)) ? [] : ['a path plate has 2 to 5 runs [turn in degrees, distance in cm]']),
    steps: () => 1,
    view(p, step) {
      const h = homeVector(p.runs);
      const bars = p.runs.map((r, k) => { const v = step ? h.away[k] : r[1]; return { id: `${step ? 'a' : 'd'}${k}`, label: { en: `run ${k + 1}`, ru: `пробег ${k + 1}` }, value: v, shown: num(v, step ? 1 : 0), tone: step ? 'gold' : 'sand' }; });
      return { lines: [`runs (turn, cm): ${p.runs.map((r) => `${r[0]}°, ${r[1]}`).join(' · ')}`, step ? 'distance from the start = |Σ d (cos h, sin h)|' : 'heading h = the sum of the turns so far'], bars, max: Math.max(...bars.map((b) => b.value)), caption: ours, cue: step ? 'how far from home' : 'turns and runs' };
    },
    answer(p, a) { const h = homeVector(p.runs); if (a?.what === 'home') return h.home; return a?.what === 'away' && Number.isInteger(a.k) && a.k >= 1 && a.k <= p.runs.length ? h.away[a.k - 1] : null; },
  },
  fields: {
    check: (p) => (isNum(p.track, 10, 1e6) && Array.isArray(p.sets) && p.sets.length >= 2 && p.sets.length <= 3 && p.sets.every((s) => Array.isArray(s) && s.length >= 2 && s.length <= 4 && s.every((x) => Number.isInteger(x) && x >= 2 && x <= 500)) ? [] : ['a fields plate has a track in cm and 2 or 3 sets of 2 to 4 whole scales']),
    steps: () => 1,
    view(p, step) {
      const bars = p.sets.map((s, i) => { const f = placeFields(s, p.track); const v = step ? f.fields : f.period / 100; return { id: `${step ? 'F' : 'T'}${i}`, label: { en: `set ${i + 1}`, ru: `набор ${i + 1}` }, value: v, shown: num(v, step ? 0 : 2), tone: step ? 'gold' : 'sand' }; });
      return { lines: ['scales (cm): ' + p.sets.map((s) => `(${s.join(', ')})`).join(' and '), step ? `fields on a ${num(p.track / 100, 0)} m track = ⌊track/period⌋ + 1` : 'period = lcm of the scales (in m)'], bars, max: Math.max(...bars.map((b) => b.value)), caption: ours, cue: step ? 'one field or many' : 'where all grids meet again' };
    },
    answer(p, a) { const i = at(p.sets, a?.i); return a?.what === 'fields' && i !== null ? placeFields(p.sets[i], p.track).fields : null; },
    test(p, a, v) { const i = at(p.sets, v); if (a?.what !== 'single' || i === null) return false; const one = p.sets.map((s) => placeFields(s, p.track).fields === 1); return one[i] && one.filter(Boolean).length === 1; },
  },
};

const MODELS = {
  stripe: {
    check: (p) => (isNum(p.l, 1, 1000) && isNum(p.pref, -360, 360) && Array.isArray(p.moves) && p.moves.length >= 2 && p.moves.length <= 5 && p.moves.every((m) => Array.isArray(m) && isNum(m[0], 0, 1000) && isNum(m[1], -360, 360)) ? [] : ['a stripe plate has a period l, a preferred direction and 2 to 5 runs [d, heading]']),
    steps: (p) => p.moves.length,
    view(p, step) {
      const bars = Array.from({ length: step + 1 }, (_, k) => ({ id: `ph${k}`, label: k === 0 ? { en: 'start', ru: 'начало' } : { en: `run ${k}`, ru: `пробег ${k}` }, value: phaseAfter(p, k), shown: num(phaseAfter(p, k)), tone: 'mercury' }));
      return { lines: [`dφ/dt = v cos(h − θ)/l, θ = ${p.pref}°, l = ${p.l} cm`, `runs (cm, heading): ${p.moves.map((m) => `${m[0]} at ${m[1]}°`).join(', ')} · φ wraps at 1: the ring resets`], bars, max: 1, ceiling: { value: 1, label: { en: 'one full turn', ru: 'полный круг' } }, caption: ours, cue: step ? `after run ${step}` : 'the bump at rest' };
    },
    answer(p, a) { return a?.what === 'phase' && Number.isInteger(a.k) && a.k >= 1 && a.k <= p.moves.length ? phaseAfter(p, a.k) : null; },
  },
  coincidence: {
    check: (p) => (Array.isArray(p.pairs) && p.pairs.length >= 2 && p.pairs.length <= 5 && p.pairs.every(okPair) ? [] : ['a coincidence plate has 2 to 5 pairs [n, m] of whole numbers with |n| < |m|']),
    steps: () => 2,
    view(p, step) {
      const k = ['cos', 'thetaDeg', 'every'][step];
      const bars = p.pairs.map(([n, m], i) => { const c = coincidence(n, m); return { id: `${k}${i}`, label: `n = ${n}, m = ${m}`, value: c[k], shown: num(c[k], step === 0 ? 3 : step === 1 ? 1 : 0), tone: step === 1 ? 'gold' : 'sand' }; });
      const lines = ['d_θ = d_0 cos θ · d_θ = n l, d_0 = m l', step === 0 ? 'cos θ = n/m' : step === 1 ? 'θ = arccos(n/m)' : 'they coincide again every |m| periods'];
      return { lines, bars, max: step === 1 ? 180 : step === 2 ? Math.max(...p.pairs.map((q) => Math.abs(q[1]))) : 1, min: step === 0 ? -1 : 0, caption: ours, cue: ['the cosines', 'the angles', 'how often'][step] };
    },
    answer(p, a) { const i = at(p.pairs, a?.i); if (i === null) return null; const c = coincidence(...p.pairs[i]); return { cos: c.cos, angle: c.thetaDeg, every: c.every }[a.what] ?? null; },
    test(p, a, v) { const i = at(p.pairs, v); if (a?.what !== 'most' || i === null) return false; const e = p.pairs.map((q) => Math.abs(q[1])); const lo = Math.min(...e); return e[i] === lo && e.filter((x) => x === lo).length === 1; },
  },
  lattice: {
    check: (p) => (isNum(p.s, 1, 100) && isNum(p.L, 10, 1000) && p.L / p.s <= 20 ? [] : ['a lattice plate has a spacing s and a box L with L/s at most 20']),
    steps: () => 1,
    view(p, step) {
      const e = coactivationEnergy(p.s, p.L);
      const bars = step === 0 ? [{ id: 'sq', label: { en: 'squares: pair points', ru: 'квадраты: точки пар' }, value: e.square, shown: num(e.square, 0), tone: 'sand' }, { id: 'hx', label: { en: 'hexagons: triple points', ru: 'шестиугольники: тройные точки' }, value: e.hex, shown: num(e.hex, 0), tone: 'sand' }]
        : [{ id: 'esq', label: { en: 'squares: 2 per point', ru: 'квадраты: 2 на точку' }, value: e.energySquare, shown: num(e.energySquare, 0), tone: 'mercury' }, { id: 'ehx', label: { en: 'hexagons: 3 per point', ru: 'шестиугольники: 3 на точку' }, value: e.energyHex, shown: num(e.energyHex, 0), tone: 'gold' }];
      return { lines: [`box ${p.L} × ${p.L} cm, stripe spacing s = ${p.s} cm · pairs at 90°, triples at 60°`, ...(step ? ['total input = points × stripes meeting there'] : [])], bars, max: step ? Math.max(e.energySquare, e.energyHex) : Math.max(e.square, e.hex), caption: ours, cue: step ? 'frequency times energy' : 'how many coincidences' };
    },
    answer(p, a) { const e = coactivationEnergy(p.s, p.L); const sq = a?.lattice === 'square'; if (a?.lattice !== 'square' && a?.lattice !== 'hex') return null; return a.what === 'points' ? (sq ? e.square : e.hex) : a.what === 'energy' ? (sq ? e.energySquare : e.energyHex) : null; },
  },
  lcm: {
    check: (p) => (Array.isArray(p.sets) && p.sets.length >= 1 && p.sets.length <= 3 && p.sets.every((s) => Array.isArray(s) && s.length >= 2 && s.length <= 4 && s.every((x) => Number.isInteger(x) && x >= 2 && x <= 500)) ? [] : ['an lcm plate has 1 to 3 sets of 2 to 4 whole scales in cm']),
    steps: () => 1,
    view(p, step) {
      const bars = p.sets.map((s, i) => { const v = step ? lcm(...s) / 100 : Math.max(...s) / 100; return { id: `${step ? 'P' : 'S'}${i}`, label: s.join(', '), value: v, shown: num(v, 2), tone: step ? 'gold' : 'sand' }; });
      return { lines: ['scales (cm): ' + p.sets.map((s) => `(${s.join(', ')})`).join(' and '), ...(step ? ['place period = lcm of the scales (in m)'] : ['largest scale (in m)'])], bars, max: Math.max(...bars.map((b) => b.value)), caption: ours, cue: step ? 'where all grids peak together again' : 'the grid scales' };
    },
    answer(p, a) { const i = at(p.sets, a?.i); if (i === null) return null; const cm = lcm(...p.sets[i]); return a.what === 'metres' ? cm / 100 : a.what === 'km' ? cm / 1e5 : null; },
  },
  ...MORE,
};
const model = (p) => MODELS[p?.model] ?? null;
const keyOf = (p, a) => { if (!a) return null; try { const v = model(p).answer(p, a); return typeof v === 'number' ? v : null; } catch { return null; } };

export const { KIND, check, steps, answer, test, order, facts, draw, view, askBar } = makeKind({
  KIND: 'grid',
  check: (p) => (model(p) ? model(p).check(p) : ['a grid plate\'s model is "stripe", "coincidence", "lattice", "lcm", "path" or "fields"']),
  steps: (p) => model(p).steps(p),
  view: (p, { step, hide }) => { const v = model(p).view(p, step); return { ...v, bars: masked(v.bars, keyOf(p, hide)) }; },
  answer: (p, a) => model(p).answer(p, a),
  test: (p, a, v) => model(p).test?.(p, a, v) ?? false,
  askBar: (p, a) => (p.model === 'lcm' && (a?.what === 'km' || a?.what === 'metres') ? `P${a.i - 1}` : null),
  extra: (p) => (p.model === 'lcm' ? p.sets.map((s) => lcm(...s) / 1e5) : []),
});
