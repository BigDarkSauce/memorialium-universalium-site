/**
 * Plate kind "art-search" (cmrb lessons u8, u9; stations c08 and c09): the ART Matching Rule, the adaptive filter, vigilance and
 * ART 1, computed by js/core/cmrb/art.js and c08-matching.js. Drawn on the stage by the shared cmrb set (lesson3/kinds).
 *
 * model "match": { A, B, C, scale? }   one feature cell under the counting rule x = (B E − C N)/(A + E + N), four cases:
 *   bottom-up alone (E 1, N 0), a prime alone (1, 1), match (2, 1), mismatch (1, 1). Step 0 the inputs E and N; 1 each x;
 *   2 (with scale) volition scales the inhibition by s: the prime and the match again.
 *   asks (value): { what: 'x', case } · { what: 'vol', case: 'prime'|'match' }   (pick) { what: 'fires' }: the case that fires
 *   (the options leave out bottom-up, which always fires)
 * model "choice": { S, Z, r, tune }   the adaptive filter T_j = S · z_j (step 0), then the winner tuned z ← z + r (S − z):
 *   step 1 its input T after 0 .. tune steps.   asks (value): { what: 'T', j } · { what: 'tuned', k }   (pick) { what: 'winner' }: j
 * model "vigilance": { I, X, rhos }   the orienting system: step 0 ρ|I| for each vigilance against |X*|; 1 the net ρ|I| − |X*|
 *   (resonance iff ≤ 0).   asks (value): { what: 'net', i }   (pick) { what: 'reset' }: the vigilance (its value) that resets
 * model "art1": { letters, rhos }   ART 1 with fast learning on our 5 × 5 letters: step 0 the size |I| of each letter; step k the
 *   match |I ∧ w|/|I| each letter resonated with at ρ_k, and the number of categories.   asks (value): { what: 'count', k } ·
 *   { what: 'match', k, letter }
 * model "clay": { order, rho, epochs? }   (u1, c01:clay) ART 1 with fast learning over our letters in `order`, `epochs` passes
 *   (default 3; c01-overture.clayRun): step 0 the size |I| of each letter; 1 under the matching rule, the new categories and
 *   the changed prototypes in each pass, the prototypes overwritten (gaining a feature they lacked) and the categories;
 *   2 the same with each winner's prototype replaced by the input (no top-down matching).
 *   asks (value): { what: 'fresh' | 'changed', rule, epoch } · { what: 'overwrites' | 'categories', rule }   (rule: 'match' |
 *   'replace')   (pick) { what: 'keeps' }: the rule under which no prototype ever gains a feature
 */
import { clayRun } from '../../../core/cmrb/c01-overture.js';
import * as A from '../../../core/cmrb/art.js';
import { cell } from '../../../core/cmrb/c08-matching.js';
import { makeKind, num, isNum, isNums, pos } from './cmrb-view.js';
import { masked } from './cmrb-mask.js';

const L = (en, ru = en) => ({ en, ru });
const bar = (id, label, value, t = value < 0 ? 'ice' : 'gold', extra = {}) => ({ id, label, value, shown: num(value), tone: t, ...extra });
const ours = { en: 'Our model: our toy numbers; every value computed.', ru: 'Наша модель: числа наши; каждое значение посчитано.' };
const CASES = { bottomUp: L('bottom-up', 'снизу'), prime: L('prime', 'прайм'), match: L('match', 'совпадение'), mismatch: L('mismatch', 'несовпадение') };
const SHORT = { bottomUp: L('in', 'вх'), prime: L('pr', 'пр'), match: L('ma', 'со'), mismatch: L('mis', 'нс') };
const casesOf = (p) => A.matchCases(p);
const runOf = (p, rho) => A.art1([...p.letters].map((id) => ({ id, v: A.grid(A.LETTERS[id]) })), { rho });
const at = (list, i) => (Number.isInteger(i) && i >= 1 && i <= list.length ? i - 1 : null);

const MODELS = {
  match: {
    check: (p) => (pos(p.A) && pos(p.B) && pos(p.C) && isNum(p.scale ?? 1, 0, 1) ? [] : ['a match plate has A, B, C > 0 and a volition scale in [0, 1]']),
    steps: (p) => (p.scale !== undefined ? 2 : 1),
    view(p, step) {
      const c = casesOf(p); const lines = [`x = (B E − C N)/(A + E + N),  A = ${p.A}, B = ${p.B}, C = ${p.C}`];
      let bars;
      if (step === 0) bars = Object.keys(CASES).flatMap((k, j) => [bar(`E${k}`, L(`${SHORT[k].en} E`, `${SHORT[k].ru} E`), c[k].E, 'gold', { sep: j > 0 }), bar(`N${k}`, L(`${SHORT[k].en} N`, `${SHORT[k].ru} N`), c[k].N, 'ice')]);
      else if (step === 1) bars = Object.keys(CASES).map((k) => bar(`x${k}`, CASES[k], c[k].x, 'gold'));
      else { lines.push(`volition: the inhibition scaled by s = ${p.scale}`); bars = ['prime', 'match'].map((k) => bar(`v${k}`, CASES[k], cell(c[k].E, c[k].N, p.scale, p), 'gold')); }
      return { lines, bars, max: step === 0 ? 2 : Math.max(0.1, ...bars.map((b) => b.value)), caption: step === 0 ? { en: 'in: input alone; pr: a prime alone; ma: match; mis: mismatch.', ru: 'вх: один вход; пр: один прайм; со: совпадение; нс: несовпадение.' } : ours, cue: ['excitatory and inhibitory inputs', 'two against one', 'volition opens the stop'][step] };
    },
    answer(p, a) {
      if (a?.what === 'x' && Object.hasOwn(CASES, a.case)) return casesOf(p)[a.case].x;
      if (a?.what === 'vol' && (a.case === 'prime' || a.case === 'match') && p.scale !== undefined) { const c = casesOf(p)[a.case]; return cell(c.E, c.N, p.scale, p); }
      return null;
    },
    test: (p, a, v) => a?.what === 'fires' && Object.hasOwn(CASES, v) && v !== 'bottomUp' && casesOf(p)[v].fires,
    bar: (p, a) => (a?.what === 'x' ? `x${a.case}` : a?.what === 'vol' ? `v${a.case}` : null),
  },
  choice: {
    check: (p) => (isNums(p.S, 0, 10, 2, 6) && Array.isArray(p.Z) && p.Z.length >= 2 && p.Z.length <= 4 && p.Z.every((z) => isNums(z, 0, 10, p.S.length, p.S.length)) && isNum(p.r, 0.01, 1) && Number.isInteger(p.tune) && p.tune >= 1 && p.tune <= 5 ? [] : ['a choice plate has S, 2 to 4 weight vectors Z of its length, a rate r and 1 to 5 tuning steps']),
    steps: () => 1,
    view(p, step) {
      const ch = A.choice(p.S, p.Z);
      const lines = [`S = (${p.S.join(', ')});  T_j = S · z_j`, ...p.Z.map((z, j) => `z_${j + 1} = (${z.join(', ')})`)];
      if (step === 0) return { lines, bars: ch.T.map((t, j) => bar(`T${j}`, L(`category ${j + 1}`, `категория ${j + 1}`), t, 'gold')), max: Math.max(...ch.T), caption: ours, cue: 'the dot products' };
      const tu = A.tune(p.S, p.Z[ch.winner], p.r, p.tune);
      return { lines: [...lines.slice(0, 1), `winner learns: z ← z + r (S − z),  r = ${p.r}`], bars: tu.map((s, k) => bar(`t${k}`, L(`step ${k}`, `шаг ${k}`), s.T, 'gold')), max: Math.max(...tu.map((s) => s.T)), caption: ours, cue: 'the winner tunes toward S' };
    },
    answer(p, a) {
      if (a?.what === 'T') { const j = at(p.Z, a.j); return j === null ? null : A.choice(p.S, p.Z).T[j]; }
      if (a?.what === 'tuned' && Number.isInteger(a.k) && a.k >= 0 && a.k <= p.tune) return A.tune(p.S, p.Z[A.choice(p.S, p.Z).winner], p.r, p.tune)[a.k].T;
      return null;
    },
    test: (p, a, v) => a?.what === 'winner' && at(p.Z, v) !== null && A.choice(p.S, p.Z).winner === v - 1,
    bar: (p, a) => (a?.what === 'T' ? `T${a.j - 1}` : a?.what === 'tuned' ? `t${a.k}` : null),
  },
  vigilance: {
    check: (p) => (pos(p.I) && isNum(p.X, 0, p.I) && isNums(p.rhos, 0, 1, 2, 4) ? [] : ['a vigilance plate has |I| > 0, 0 ≤ |X*| ≤ |I| and 2 to 4 vigilances']),
    steps: () => 1,
    view(p, step) {
      const rs = p.rhos.map((r) => A.vigilance(r, p.I, p.X));
      const lines = [`|I| = ${p.I},  |X*| = ${p.X},  ρ = ${p.rhos.join(', ')}`, 'net = ρ|I| − |X*|: resonance if ≤ 0, else reset and search'];
      const bars = p.rhos.map((r, k) => (step ? bar(`n${k}`, L(`ρ = ${r}`), rs[k].net) : bar(`e${k}`, L(`ρ = ${r}`), r * p.I, 'sand')));
      return { lines, bars, min: step ? Math.min(0, ...rs.map((x) => x.net)) : 0, max: step ? Math.max(0.1, ...rs.map((x) => x.net)) : p.I, ceiling: step ? undefined : { value: p.X, label: L('|X*| inhibits', '|X*| тормозит') }, caption: ours, cue: step ? 'the alarm balance' : 'excitation against inhibition' };
    },
    answer: (p, a) => { const i = at(p.rhos, a?.i); return a?.what === 'net' && i !== null ? A.vigilance(p.rhos[i], p.I, p.X).net : null; },
    test: (p, a, v) => a?.what === 'reset' && p.rhos.includes(v) && !A.vigilance(v, p.I, p.X).resonance && p.rhos.filter((r) => !A.vigilance(r, p.I, p.X).resonance).length === 1,
    bar: (p, a) => (a?.what === 'net' ? `n${a.i - 1}` : null),
  },
  art1: {
    check: (p) => (typeof p.letters === 'string' && p.letters.length >= 3 && [...p.letters].every((c) => Object.hasOwn(A.LETTERS, c)) && isNums(p.rhos, 0, 1, 1, 3) ? [] : [`an art1 plate has 3 or more of the letters ${Object.keys(A.LETTERS).join('')} and 1 to 3 vigilances`]),
    steps: (p) => p.rhos.length,
    view(p, step) {
      const ids = [...p.letters];
      const lines = ['choice T_j = |I ∧ w_j|/(α + |w_j|),  α = 0.5', 'match |I ∧ w|/|I| ≥ ρ: learn w ← I ∧ w; else reset'];
      if (step === 0) return { lines, bars: ids.map((id) => bar(`s${id}`, L(id), A.size(A.grid(A.LETTERS[id])), 'sand')), max: 25, caption: { en: 'Our 5 × 5 letters: the size |I| of each.', ru: 'Наши буквы 5 × 5: размер |I| каждой.' }, cue: 'the letters' };
      const rho = p.rhos[step - 1]; const run = runOf(p, rho);
      const bars = run.trace.map((t) => bar(`m${step}${t.id}`, L(t.id), t.match, 'gold'));
      bars.push({ id: `k${step}`, label: L('count', 'всего'), value: run.categories.length, shown: String(run.categories.length), tone: 'sand', sep: true });
      lines.push(`ρ = ${rho}`);
      return { lines, bars, max: Math.max(1, run.categories.length / 4), caption: { en: `Our letters at ρ = ${rho}: the match each one resonated with; count: the categories.`, ru: `Наши буквы при ρ = ${rho}: совпадение, с которым каждая вошла в резонанс; всего: категорий.` }, cue: `vigilance ${rho}` };
    },
    answer(p, a) {
      const k = at(p.rhos, a?.k); if (k === null) return null; const run = runOf(p, p.rhos[k]);
      if (a.what === 'count') return run.categories.length;
      if (a.what === 'match') return run.trace.find((t) => t.id === a.letter)?.match ?? null;
      return null;
    },
    bar: (p, a) => (a?.what === 'count' ? `k${a.k}` : a?.what === 'match' ? `m${a.k}${a.letter}` : null),
  },
  clay: {
    check: (p) => (typeof p.order === 'string' && p.order.length >= 3 && [...p.order].every((c) => Object.hasOwn(A.LETTERS, c)) && isNum(p.rho, 0, 1) && (p.epochs === undefined || (Number.isInteger(p.epochs) && p.epochs >= 2 && p.epochs <= 4)) ? [] : [`a clay plate has 3 or more of the letters ${Object.keys(A.LETTERS).join('')}, a vigilance and 2 to 4 passes`]),
    steps: () => 2,
    view(p, step) {
      const ids = [...p.order];
      const lines = [`our letters ${p.order}, ${p.epochs ?? 3} passes, ρ = ${p.rho}`];
      if (step === 0) return { lines, bars: ids.map((id) => bar(`s${id}`, L(id), A.size(A.grid(A.LETTERS[id])), 'sand')), max: 25, caption: { en: 'Our 5 × 5 letters: the size |I| of each.', ru: 'Наши буквы 5 × 5: размер |I| каждой.' }, cue: 'the letters' };
      const rule = step === 1 ? 'match' : 'replace'; const r = clayRun(p.order, p.rho, rule, p.epochs ?? 3);
      lines.push(rule === 'match' ? 'matching: learn w ← I ∧ w (a prototype only loses features)' : 'no matching: w ← I (the winner is overwritten)');
      const cnt = (id, label, v, t, extra = {}) => ({ id, label, value: v, shown: String(v), tone: t, ...extra });
      const bars = [
        ...r.perEpoch.map((e, k) => cnt(`${rule}f${k + 1}`, L(`new ${k + 1}`, `нов ${k + 1}`), e.fresh, 'gold')),
        ...r.perEpoch.map((e, k) => cnt(`${rule}c${k + 1}`, L(`chg ${k + 1}`, `изм ${k + 1}`), e.changed, 'sand', { sep: k === 0 })),
        cnt(`${rule}o`, L('lost', 'стёрто'), r.overwrites, 'ice', { sep: true }),
        cnt(`${rule}k`, L('kinds', 'классов'), r.categories, 'gold'),
      ];
      return { lines, bars, max: Math.max(4, ...bars.map((b) => b.value)), caption: { en: 'Per pass: new categories, changed prototypes; lost: overwrites; kinds: categories.', ru: 'По проходам: новые классы, изменённые образцы; стёрто: перезаписи; классов: всего.' }, cue: rule === 'match' ? 'clay pressed only where it fits' : 'clay pressed flat each time' };
    },
    answer(p, a) {
      if (a?.rule !== 'match' && a?.rule !== 'replace') return null;
      const r = clayRun(p.order, p.rho, a.rule, p.epochs ?? 3);
      if (a.what === 'overwrites') return r.overwrites;
      if (a.what === 'categories') return r.categories;
      const e = at(r.perEpoch, a.epoch); if (e === null) return null;
      return a.what === 'fresh' ? r.perEpoch[e].fresh : a.what === 'changed' ? r.perEpoch[e].changed : null;
    },
    test: (p, a, v) => a?.what === 'keeps' && (v === 'match' || v === 'replace') && !clayRun(p.order, p.rho, v, p.epochs ?? 3).gained && clayRun(p.order, p.rho, v === 'match' ? 'replace' : 'match', p.epochs ?? 3).gained,
    bar: (p, a) => ({ overwrites: `${a?.rule}o`, categories: `${a?.rule}k`, fresh: `${a?.rule}f${a?.epoch}`, changed: `${a?.rule}c${a?.epoch}` }[a?.what] ?? null),
  },
};
const model = (p) => MODELS[p?.model] ?? null;
const answerOf = (p, a) => { try { return model(p).answer(p, a); } catch { return null; } };

export const { KIND, check, steps, answer, test, order, facts, draw, view, askBar } = makeKind({
  KIND: 'art-search',
  check: (p) => (model(p) ? model(p).check(p) : [`an art-search plate's model is one of ${Object.keys(MODELS).join(', ')}`]),
  steps: (p) => model(p).steps(p),
  view: (p, { step, hide }) => { const v = model(p).view(p, step); return hide ? { ...v, bars: masked(v.bars, answerOf(p, hide)) } : v; },
  answer: (p, a) => model(p).answer(p, a),
  test: (p, a, v) => model(p).test?.(p, a, v) ?? false,
  askBar: (p, a) => model(p)?.bar(p, a) ?? null,
});
