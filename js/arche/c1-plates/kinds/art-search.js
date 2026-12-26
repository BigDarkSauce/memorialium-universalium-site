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
// u8-u10 extension models (drift, rare, markers, seal, walk, superset, cycle): see the comment above MODELS_U8U9
import { drift as matchDrift } from '../../../core/cmrb/c08-matching.js';
import { drift as walkRun } from '../../../core/cmrb/c09-art.js';
import { rareCases, markers as markerRun } from '../../../core/cmrb/resonance-acts.js';
import { instar, passiveDecay } from '../../../core/cmrb/learn.js';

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

/*
 * MODELS_U8U9 (u8 and u9 extension, every planned act of c08 and c09):
 * model "drift": { I, w0, r, at }   our drift toy (c08-matching.drift): step 0 the prototype w0; 1 its size |w| after each
 *   trial count in `at` under matching (X = I ∧ w); 2 the same under explaining away (X = max(I − w, 0)).
 *   asks (value): { what: 'total', rule: 'art'|'suppress', k }   (pick) { what: 'keeps' }: the rule ('art'|'suppress') whose
 *   prototype keeps its size
 * model "rare": { rho }   resonance-acts.rareCases: categories before H (step 0) and after H and A (step 1) under matching,
 *   replacement and learning shut.   asks (value): { what: 'cats', rule, when: 'before'|'after' }   (pick) { what: 'keeps' }:
 *   the rule that keeps every old prototype and learns H · { what: 'recognised' }: 'H'|'A' · { what: 'amnesic' }: the rule
 *   that keeps the old and stores nothing new
 * model "markers": { I, Xs, rho }   resonance-acts.markers: step 0 the gap |I| − |X*| per case (N200); 1 the net ρ|I| − |X*|
 *   (P300 if > 0).   asks (value): { what: 'gap'|'net', i }   (pick) { what: 'p300' }: the case (1-based) with both markers
 * model "seal": { H, Z0, lit }   instar and passive decay (learn.js): step 0 the start weights; 1 the instar after `lit` time
 *   units with its category active; 2 after as long idle: instar against passive decay.   asks (value): { what: 'lit', i } ·
 *   { what: 'idle', law: 'instar'|'decay', i }   (pick) { what: 'keeps' }: the law that keeps its weights while idle
 * model "walk": { start, rival, inputs }   competitive learning with fast learning (c09-art.drift): step 0 the first
 *   category's angle after each input; 1 the choice values of the first input shown again.   asks (value): { what: 'angle', k }
 *   · { what: 'recall', j }   (pick) { what: 'recall' }: the category (1-based) that wins the first input again
 * model "superset": { cycles }   art.supersetRecoding: step 0 the sizes of A B C D; 1 recodes per cycle without matching;
 *   2 with matching.   asks (value): { what: 'recodes', match, cycle } · { what: 'settled' } (with matching)
 *   (pick) { what: 'settles' }: 'match'|'replace'
 * model "cycle": { letters, letter, rho }   one letter's search in ART 1 (art.art1 on the letters up to it): step 0 its choice
 *   value for each committed category; 1 the match of each category tried, in order.   asks (value): { what: 'match', n } ·
 *   { what: 'resets' }   (pick) { what: 'lands' }: the category number it resonates with, or 'new'
 */
const cnt = (id, label, v, t = 'gold', extra = {}) => ({ id, label, value: v, shown: String(v), tone: t, ...extra });
const RARE = { match: L('matching', 'совпадение'), replace: L('replace', 'замена'), shut: L('shut', 'закрыто') };
const driftRun = (p, rule) => matchDrift({ rule, I: p.I, w0: p.w0, r: p.r, trials: Math.max(...p.at) });
const sealIdle = (p, law) => { const z = instar(p.Z0, p.H, 1, p.lit); return law === 'instar' ? instar(z, p.H, 0, p.lit) : passiveDecay(z, 0, p.H, 1, p.lit); };
const walkOf = (p) => walkRun({ start: p.start, rival: p.rival, inputs: p.inputs });
const superOf = (p, match) => A.supersetRecoding({ match, cycles: p.cycles });
const stepOf = (p) => { const ids = [...p.letters.slice(0, p.letters.indexOf(p.letter) + 1)]; return A.art1(ids.map((id) => ({ id, v: A.grid(A.LETTERS[id]) })), { rho: p.rho }).trace.at(-1); };
const MODELS_U8U9 = {
  drift: {
    check: (p) => (isNums(p.I, 0, 1, 2, 8) && isNums(p.w0, 0, 1, p.I.length, p.I.length) && isNum(p.r, 0.01, 1) && isNums(p.at, 0, 40, 2, 5) && p.at.every(Number.isInteger) ? [] : ['a drift plate has an input I, a prototype w0 of its length, a rate r and 2 to 5 whole trial counts']),
    steps: () => 2,
    view(p, step) {
      const lines = ['X = I ∧ w (matching) or max(I − w, 0) (explaining away)', `w ← w + r (X − w),  r = ${p.r}`];
      if (step === 0) return { lines, bars: p.w0.map((w, i) => bar(`w${i}`, L(`feature ${i + 1}`, `признак ${i + 1}`), w, 'sand')), max: 1, caption: { en: 'The learned prototype w; the input has every feature.', ru: 'Выученный прототип w; у входа есть все признаки.' }, cue: 'the learned prototype' };
      const rule = step === 1 ? 'art' : 'suppress'; const run = driftRun(p, rule);
      return { lines, bars: p.at.map((k) => bar(`${rule}${k}`, L(`t${k}`, `п${k}`), run[k].total, rule === 'art' ? 'gold' : 'ice')), max: p.w0.length,
        caption: rule === 'art' ? { en: 'Matching: the size of the prototype after t trials.', ru: 'Совпадение: размер прототипа после п проб.' } : { en: 'Explaining away: the size of the prototype after t trials.', ru: 'Вычитание: размер прототипа после п проб.' },
        cue: rule === 'art' ? 'an echo keeps the prototype' : 'cancellation wears it away' };
    },
    answer: (p, a) => (a?.what === 'total' && (a.rule === 'art' || a.rule === 'suppress') && p.at.includes(a.k) ? driftRun(p, a.rule)[a.k].total : null),
    test: (p, a, v) => {
      if (a?.what !== 'keeps' || (v !== 'art' && v !== 'suppress')) return false;
      const keeps = (rule) => { const r = driftRun(p, rule); return Math.abs(r.at(-1).total - r[0].total) < 1e-9; };
      return keeps(v) && !keeps(v === 'art' ? 'suppress' : 'art');
    },
    bar: (p, a) => (a?.what === 'total' ? `${a.rule}${a.k}` : null),
  },
  rare: {
    check: (p) => (isNum(p.rho, 0.05, 1) ? [] : ['a rare plate has a vigilance in (0, 1]']),
    steps: () => 1,
    view(p, step) {
      const c = rareCases(p.rho); const when = step ? 'after' : 'before';
      return { lines: ['letters A, B, C, D three times; H once; A again', `ρ = ${p.rho}`],
        bars: Object.keys(RARE).map((k) => cnt(`${when}${k}`, RARE[k], c[k][when], step ? 'gold' : 'sand')), max: 6,
        caption: step ? { en: 'Categories once H and then A have come: matching, replacement, learning shut.', ru: 'Категории после H и возврата A: совпадение, замена, обучение закрыто.' } : { en: 'Categories before H: matching, replacement, learning shut after the twelfth letter.', ru: 'Категории до H: совпадение, замена, обучение закрыто после двенадцатой буквы.' },
        cue: step ? 'after the rare letter' : 'before the rare letter' };
    },
    answer: (p, a) => (a?.what === 'cats' && Object.hasOwn(RARE, a.rule) && (a.when === 'before' || a.when === 'after') ? rareCases(p.rho)[a.rule][a.when] : null),
    test: (p, a, v) => {
      const c = rareCases(p.rho); const only = (f) => Object.hasOwn(RARE, v) && f(c[v]) && Object.keys(RARE).filter((k) => f(c[k])).length === 1;
      if (a?.what === 'keeps') return only((x) => x.kept && x.learnsNew);
      if (a?.what === 'amnesic') return only((x) => x.kept && !x.learnsNew);
      if (a?.what === 'recognised') return (v === 'H' || v === 'A') && c.match.recognised[v] && !c.match.recognised[v === 'H' ? 'A' : 'H'];
      return false;
    },
    bar: (p, a) => (a?.what === 'cats' ? `${a.when}${a.rule}` : null),
  },
  markers: {
    check: (p) => (pos(p.I) && isNums(p.Xs, 0, p.I, 2, 4) && isNum(p.rho, 0, 1) ? [] : ['a markers plate has |I| > 0, 2 to 4 attended sizes in [0, |I|] and a vigilance']),
    steps: () => 1,
    view(p, step) {
      const m = markerRun(p);
      const lines = [`|I| = ${p.I},  |X*| = ${p.Xs.join(', ')},  ρ = ${p.rho}`, step ? 'net = ρ|I| − |X*|: a reset, then a P300, if above 0' : 'gap = |I| − |X*|: a mismatch, an N200, if above 0'];
      const bars = m.map((x, i) => (step ? bar(`n${i}`, L(`case ${i + 1}`, `случай ${i + 1}`), x.net) : bar(`g${i}`, L(`case ${i + 1}`, `случай ${i + 1}`), x.gap, 'sand')));
      return { lines, bars, min: step ? Math.min(0, ...m.map((x) => x.net)) : 0, max: step ? Math.max(0.1, ...m.map((x) => x.net)) : p.I, caption: ours, cue: step ? 'the arousal burst' : 'the mismatch' };
    },
    answer: (p, a) => { const i = at(p.Xs, a?.i); if (i === null) return null; const x = markerRun(p)[i]; return a.what === 'gap' ? x.gap : a.what === 'net' ? x.net : null; },
    test: (p, a, v) => { if (a?.what !== 'p300') return false; const m = markerRun(p); const both = m.map((x) => x.n200 && x.p300); return at(p.Xs, v) !== null && both[v - 1] && both.filter(Boolean).length === 1; },
    bar: (p, a) => (a?.what === 'gap' ? `g${a.i - 1}` : a?.what === 'net' ? `n${a.i - 1}` : null),
  },
  seal: {
    check: (p) => (isNums(p.H, 0, 1, 2, 5) && isNums(p.Z0, 0, 1, p.H.length, p.H.length) && isNum(p.lit, 0.1, 20) ? [] : ['a seal plate has a pattern H, start weights Z0 of its length and a time lit']),
    steps: () => 2,
    view(p, step) {
      const lines = ['instar: dz/dt = f (h − z), f = 1 while its category is active', `h = (${p.H.join(', ')}),  active for t = ${p.lit}`];
      const zb = (id, z, t) => z.map((v, i) => bar(`${id}${i}`, L(`z${i + 1}`), v, t, { sep: id === 'dec' && i === 0 }));
      if (step === 0) return { lines, bars: zb('z', p.Z0, 'sand'), max: 1, caption: { en: 'The start weights of the category.', ru: 'Начальные веса категории.' }, cue: 'a cold seal' };
      if (step === 1) return { lines, bars: zb('lit', instar(p.Z0, p.H, 1, p.lit), 'gold'), max: 1, caption: ours, cue: 'the warm seal takes the print' };
      lines.push('passive decay: dz/dt = −z + f h, f = 0 while idle');
      return { lines, bars: [...zb('in', sealIdle(p, 'instar'), 'gold').map((b) => ({ ...b, label: L(`in ${b.label.en}`, `ин ${b.label.ru}`) })), ...zb('dec', sealIdle(p, 'decay'), 'ice').map((b) => ({ ...b, label: L(`dec ${b.label.en}`, `пз ${b.label.ru}`) }))], max: 1,
        caption: { en: `After as long idle: in, the instar; dec, passive decay.`, ru: 'После такого же покоя: ин, инстар; пз, пассивное забывание.' }, cue: 'the seal cools' };
    },
    answer(p, a) {
      const i = at(p.H, a?.i); if (i === null) return null;
      if (a.what === 'lit') return instar(p.Z0, p.H, 1, p.lit)[i];
      if (a.what === 'idle' && (a.law === 'instar' || a.law === 'decay')) return sealIdle(p, a.law)[i];
      return null;
    },
    test: (p, a, v) => {
      if (a?.what !== 'keeps' || (v !== 'instar' && v !== 'decay')) return false;
      const z = instar(p.Z0, p.H, 1, p.lit); const keeps = (law) => sealIdle(p, law).every((x, i) => Math.abs(x - z[i]) < 1e-9);
      return keeps(v) && !keeps(v === 'instar' ? 'decay' : 'instar');
    },
    bar: (p, a) => (a?.what === 'lit' ? `lit${a.i - 1}` : a?.what === 'idle' ? `${a.law === 'instar' ? 'in' : 'dec'}${a.i - 1}` : null),
  },
  walk: {
    check: (p) => (isNum(p.start, -180, 180) && isNum(p.rival, -180, 180) && isNums(p.inputs, -180, 180, 2, 6) ? [] : ['a walk plate has a start, a rival and 2 to 6 input angles']),
    steps: () => 1,
    view(p, step) {
      const r = walkOf(p); const lines = ['T_j = cos(θ − z_j); the winner copies its input: z ← θ', `categories start at ${p.start}° and ${p.rival}°`];
      if (step === 0) return { lines, bars: r.steps.map((s, k) => ({ id: `a${k}`, label: L(`${s.input}°`), value: s.z[0], shown: num(s.z[0], 0), tone: 'sand' })), max: Math.max(...p.inputs), caption: { en: 'The first category\'s angle, in degrees, after each input.', ru: 'Угол первой категории, в градусах, после каждого входа.' }, cue: 'the dune walks' };
      lines.push(`the first input, ${p.start}°, again`);
      return { lines, bars: r.recall.T.map((t, j) => bar(`r${j}`, L(`category ${j + 1}`, `категория ${j + 1}`), t)), min: Math.min(0, ...r.recall.T), max: 1, caption: ours, cue: 'the first marker buried' };
    },
    answer(p, a) {
      const r = walkOf(p);
      if (a?.what === 'angle') { const k = at(r.steps, a.k); return k === null ? null : r.steps[k].z[0]; }
      if (a?.what === 'recall' && (a.j === 1 || a.j === 2)) return r.recall.T[a.j - 1];
      return null;
    },
    test: (p, a, v) => a?.what === 'recall' && (v === 1 || v === 2) && walkOf(p).recall.winner === v - 1,
    bar: (p, a) => (a?.what === 'angle' ? `a${a.k - 1}` : a?.what === 'recall' ? `r${a.j - 1}` : null),
  },
  superset: {
    check: (p) => (Number.isInteger(p.cycles) && p.cycles >= 2 && p.cycles <= 6 ? [] : ['a superset plate has 2 to 6 cycles']),
    steps: () => 2,
    view(p, step) {
      const lines = ['the sequence A B C A D, repeated'];
      if (step === 0) return { lines, bars: ['A', 'B', 'C', 'D'].map((id) => cnt(`s${id}`, L(id), A.size(A.SUPERSET[id]), 'sand')), max: 5, caption: { en: 'Our four patterns: the size of each.', ru: 'Наши четыре узора: размер каждого.' }, cue: 'four patterns' };
      const match = step === 2; const r = superOf(p, match);
      lines.push(match ? 'matching: w ← I ∧ w' : 'no matching: the winner takes its input, w ← I');
      return { lines, bars: r.cycles.map((c, k) => cnt(`${match ? 'on' : 'off'}${k + 1}`, L(`c${k + 1}`, `ц${k + 1}`), c.recodes, match ? 'gold' : 'ice')), max: 5,
        caption: { en: 'Recoded prototypes in each cycle c.', ru: 'Перекодированные прототипы в каждом цикле ц.' }, cue: match ? 'resealed, then still' : 'recoded every time' };
    },
    answer(p, a) {
      if (a?.what === 'settled') return superOf(p, true).settledAt;
      if (a?.what === 'recodes' && typeof a.match === 'boolean') { const r = superOf(p, a.match); const k = at(r.cycles, a.cycle); return k === null ? null : r.cycles[k].recodes; }
      return null;
    },
    test: (p, a, v) => a?.what === 'settles' && (v === 'match' || v === 'replace') && superOf(p, v === 'match').settled && !superOf(p, v !== 'match').settled,
    bar: (p, a) => (a?.what === 'recodes' ? `${a.match ? 'on' : 'off'}${a.cycle}` : null),
  },
  cycle: {
    check: (p) => (typeof p.letters === 'string' && [...p.letters].every((c) => Object.hasOwn(A.LETTERS, c)) && p.letters.indexOf(p.letter) >= 1 && isNum(p.rho, 0, 1) ? [] : ['a cycle plate has letters, one of them (not the first) as its letter, and a vigilance']),
    steps: () => 1,
    view(p, step) {
      const s = stepOf(p); const lines = [`letter ${p.letter} after ${p.letters.slice(0, p.letters.indexOf(p.letter)).split('').join(', ')},  ρ = ${p.rho}`, 'T_j = |I ∧ w_j|/(α + |w_j|);  match |I ∧ w|/|I| ≥ ρ, else reset'];
      if (step === 0) return { lines, bars: s.T.map((t, j) => bar(`T${j}`, L(`category ${j + 1}`, `категория ${j + 1}`), t)), max: Math.max(1, ...s.T), caption: { en: `Our letters: the choice value of ${p.letter} at each committed category.`, ru: `Наши буквы: оценка выбора ${p.letter} у каждой занятой категории.` }, cue: 'the hypotheses' };
      return { lines, bars: s.resets.map((x, n) => bar(`m${n + 1}`, L(`try ${n + 1}`, `проба ${n + 1}`), x.match, 'ice')), max: 1, ceiling: { value: p.rho, label: L('ρ') }, caption: { en: 'The match of each category tried, in order; below ρ each is reset.', ru: 'Совпадение каждой испытанной категории по порядку; ниже ρ каждую сбрасывают.' }, cue: 'test, reset, search' };
    },
    answer(p, a) {
      const s = stepOf(p);
      if (a?.what === 'resets') return s.resets.length;
      if (a?.what === 'match') { const n = at(s.resets, a.n); return n === null ? null : s.resets[n].match; }
      return null;
    },
    test: (p, a, v) => { if (a?.what !== 'lands') return false; const s = stepOf(p); return s.isNew ? v === 'new' : v === s.chosen + 1; },
    bar: (p, a) => (a?.what === 'match' ? `m${a.n}` : null),
  },
};
Object.assign(MODELS, MODELS_U8U9);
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
