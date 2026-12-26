/**
 * Plate kind "derivation" (cmrb lessons; the generic "work it yourself" plate of docs/rebuild/cmrb-study/01-PALACE-PLAN.md):
 * one algebraic step per step of the plate, its numbers computed by a named calculation of js/core/cmrb.
 *
 * plate: { calc, args, steps: [{ id, eq, say: { en, ru }, value? }] }
 *   eq     the step's line of algebra, a formula whose only digits are single constants (0, 1/n, n − 1): every number is computed
 *   value  a key of the calculation; the step then prints "key = <computed>" after its line
 *   step k shows the first k lines (step 0 the calculation's inputs alone)
 * calcs (each returns its keys):
 *   gsd   { z0, h, M, f, t }  -> z (the trace at t), gap (z0 − h), rate (M f), factor (e^(−M f t))      learn.js gsd
 *   hyper { I: [...], A, B, C } -> I (total input), level (C/(B + C)), x1 .. xn, silence (n − 1)        shunting.js
 *   shunt { I: [...], A, B }  -> I, total, x1 .. xn, theta1 .. thetan                                    shunting.js
 *   mtm   { A, B, S }         -> y, T                                                                   gate.js
 * asks (value): { what: 'value', key }   (order): { what: 'steps' } the steps (values: their ids) in the plate's order,
 * each line resting on the one before it
 */
import { gsd } from '../../../core/cmrb/learn.js';
import * as S from '../../../core/cmrb/shunting.js';
import * as G from '../../../core/cmrb/gate.js';
import * as T from '../../../core/cmrb/timing.js';
import * as CG from '../../../core/cmrb/cogem.js';
import * as ArtV from '../../../core/cmrb/art.js';
import { makeKind, num, isNum, isNums, pos } from './cmrb-view.js';

const sum = (xs) => xs.reduce((a, b) => a + b, 0);
export const CALCS = Object.freeze({
  gsd: { ok: (a) => isNum(a.z0, -10, 10) && isNum(a.h, -10, 10) && pos(a.M) && isNum(a.f, 0, 10) && isNum(a.t, 0, 1e3), run: (a) => ({ z: gsd(a.z0, a.h, a.M, a.f, a.t), gap: a.z0 - a.h, rate: a.M * a.f, factor: Math.exp(-a.M * a.f * a.t) }), inputs: (a) => `z0 = ${a.z0}, h = ${a.h}, M = ${a.M}, f = ${a.f}, t = ${a.t}` },
  hyper: { ok: (a) => isNums(a.I, 0, 1e4, 2, 10) && pos(a.A) && pos(a.B) && pos(a.C), run: (a) => { const r = S.hyperpolarizing(a.I, a); return { I: sum(a.I), level: r.level, silence: a.I.length - 1, ...Object.fromEntries(r.x.map((v, i) => [`x${i + 1}`, v])) }; }, inputs: (a) => `I = (${a.I.join(', ')}), A = ${a.A}, B = ${a.B}, C = ${a.C}` },
  shunt: { ok: (a) => isNums(a.I, 0, 1e4, 2, 8) && pos(a.A) && pos(a.B), run: (a) => { const r = S.equilibrium(a.I, a); return { I: sum(a.I), total: r.total, ...Object.fromEntries(r.x.map((v, i) => [`x${i + 1}`, v])), ...Object.fromEntries(r.theta.map((v, i) => [`theta${i + 1}`, v])) }; }, inputs: (a) => `I = (${a.I.join(', ')}), A = ${a.A}, B = ${a.B}` },
  mtm: { ok: (a) => pos(a.A) && pos(a.B) && isNum(a.S, 0, 1e3), run: (a) => G.steady(a.S, a), inputs: (a) => `A = ${a.A}, B = ${a.B}, S = ${a.S}` },
  // u20 (c20): a spectral timing site under a held step (timing.js heldStep, sigmoid, gateSteady), and our SNc sketch (cogem.js rewardFilter)
  held: { ok: (a) => pos(a.r) && pos(a.A) && isNum(a.B, 0, 10) && pos(a.I) && isNum(a.t, 0, 100) && pos(a.C) && pos(a.D), run: (a) => { const h = T.heldStep(a.t, a.r, a); const f = T.sigmoid(h.xInf); return { xinf: h.xInf, speed: h.rate, x: h.x, f, y: T.gateSteady(f, a.C, a.D).y }; }, inputs: (a) => `r = ${a.r}, A = ${a.A}, B = ${a.B}, I = ${a.I}, t = ${a.t}, C = ${a.C}, D = ${a.D}` },
  snc: { ok: (a) => ['WPD', 'GP', 'WRP', 'WSP', 'WiS', 'inhibition'].every((k) => isNum(a[k], 0, 10)), run: (a) => ({ Preward: a.WRP, Pcue: a.WSP * a.WiS, ...CG.rewardFilter(a) }), inputs: (a) => `W_PD = ${a.WPD}, Γ_P = ${a.GP}, W_RP = ${a.WRP}, W_SP = ${a.WSP}, W_iS = ${a.WiS}, inhibition = ${a.inhibition}` },
  // u9 (c09d1, c09d3): the orienting system's balance (art.js vigilance), match tracking (art.js matchTracking's raise), the 5-4 structure (art.js structuralRatio)
  arousal: { ok: (a) => isNum(a.rho, 0, 1) && pos(a.I) && isNum(a.X, 0, a.I), run: (a) => ({ excite: a.rho * a.I, inhibit: a.X, net: ArtV.vigilance(a.rho, a.I, a.X).net, ratio: a.X / a.I }), inputs: (a) => `ρ = ${a.rho}, |I| = ${a.I}, |X*| = ${a.X}` },
  track: { ok: (a) => pos(a.I) && isNum(a.X, 0, a.I) && isNum(a.rho0, 0, 1) && isNum(a.eps, 0, 0.1), run: (a) => { const match = a.X / a.I; const rho = match + a.eps; return { match, rho, net: ArtV.vigilance(rho, a.I, a.X).net }; }, inputs: (a) => `|I| = ${a.I}, |X*| = ${a.X}, ρ0 = ${a.rho0}, ε = ${a.eps}` },
  fivefour: { ok: (a) => typeof a.selfPairs === 'boolean', run: (a) => { const r = ArtV.structuralRatio({ selfPairs: a.selfPairs }); return { withinA: r.withinA, withinB: r.withinB, within: r.within, between: r.between, ratio: r.ratio }; }, inputs: (a) => (a.selfPairs ? 'the five-four structure, every ordered pair' : 'the five-four structure, distinct pairs') },
});
const calcOf = (p) => CALCS[p?.calc] ?? null;
const valuesOf = (p) => calcOf(p).run(p.args);
const SYM = Object.freeze({ theta: 'θ', level: 'C/(B + C)', silence: 'B/C', factor: 'e^(−M f t)', rate: 'M f', gap: 'z0 − h' });
const sym = (k) => SYM[k] ?? k.replace(/^theta/, 'θ').replace(/^x(\d)/, 'x$1');

export const { KIND, check, steps, answer, test, order, facts, draw, view, askBar } = makeKind({
  KIND: 'derivation',
  check(p) {
    const c = calcOf(p);
    if (!c) return [`a derivation names a calculation: ${Object.keys(CALCS).join(', ')}`];
    if (!c.ok(p.args ?? {})) return [`the arguments of "${p.calc}" are out of range`];
    if (!Array.isArray(p.steps) || p.steps.length < 3 || p.steps.length > 7) return ['a derivation has 3 to 7 steps'];
    const out = []; const keys = valuesOf(p); const ids = new Set();
    p.steps.forEach((s, i) => {
      if (typeof s?.id !== 'string' || ids.has(s.id)) out.push(`step ${i + 1} has an id of its own`); ids.add(s?.id);
      if (typeof s?.eq !== 'string' || !s.eq.trim() || /\d[\d.,]/.test(s.eq)) out.push(`step ${i + 1}: its line is a formula; its only digits are single constants such as 0, 1/n or n − 1 (numbers are computed)`);
      for (const lang of ['en', 'ru']) if (typeof s?.say?.[lang] !== 'string' || !s.say[lang].trim()) out.push(`step ${i + 1} has no ${lang} words`);
      if (s?.value !== undefined && !Object.hasOwn(keys, s.value)) out.push(`step ${i + 1} prints "${s.value}", which "${p.calc}" does not compute`);
    });
    return out;
  },
  steps: (p) => p.steps.length,
  view(p, { step, lang, hide }) {
    const v = valuesOf(p); const asked = hide?.what === 'value' ? hide.key : null;
    const lines = [`given: ${calcOf(p).inputs(p.args)}`];
    // While the learner orders the steps, the lines lie in the learner's own order, unnumbered and without their numbers.
    if (hide?.what === 'steps') {
      const ids = Array.isArray(hide.order) ? hide.order : p.steps.map((s) => s.id);
      for (const id of ids) { const s = p.steps.find((x) => x.id === id); if (s) lines.push(`·  ${s.eq}`); }
      return { lines, bars: [], max: 1, caption: { en: 'Order the lines: each rests on the one before.', ru: 'Расставьте строки: каждая опирается на предыдущую.' }, cue: `${p.steps.length} lines to order` };
    }
    p.steps.slice(0, step).forEach((s, i) => lines.push(`${i + 1}. ${s.eq}${s.value ? `   ⇒ ${sym(s.value)} = ${s.value === asked ? '?' : num(v[s.value])}` : ''}`));
    const say = step > 0 ? p.steps[step - 1].say : { en: 'The inputs of the calculation.', ru: 'Входы расчёта.' };
    return { lines, bars: [], max: 1, caption: say, cue: step ? `step ${step} of ${p.steps.length}` : 'the inputs', cueHidden: `step ${step} of ${p.steps.length}: ?` };
  },
  answer: (p, a) => (a?.what === 'value' && Object.hasOwn(valuesOf(p), a.key) ? valuesOf(p)[a.key] : null),
  order(p, a, values) {
    if (a?.what !== 'steps') return null;
    const ids = p.steps.map((s) => s.id);
    return values.every((v) => ids.includes(v)) ? ids.filter((id) => values.includes(id)) : null;
  },
  extra: (p) => Object.values(valuesOf(p)).filter((x) => typeof x === 'number'),
});
