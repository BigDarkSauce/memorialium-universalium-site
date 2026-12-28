/**
 * Film gf08 (book gebf): the first six scenes as sets for the shared dive kit (alphabet, stick, capture, snatch, village,
 * counts). Every formula shown is printed by fol.show, every free variable is fol.freeVars, every verdict fol.evaluate,
 * every count fol.countModels or fol.countTerms (./gf08-values.js).
 */
import { set, lab, win, ease, clamp01, floor, proof, inksFor, txt, plate, GROUND, stick, bench, lamp, typeCase, pegBoardFrame, pegBoard, peg, threadTo, looseEnd, threads, house, housePlate, relationArrows } from './gf08-kit.js';
import * as V from './gf08-values.js';

const range = (n) => Array.from({ length: n }, (_, i) => i);
const TF = (b) => (b ? 'true' : 'false');
const SLATE = [3.3, -0.3, -0.2];

// ================================================ alphabet ===============================================================
export const CASE_X = -2.4;
const GRAMMAR = ['term:  x | c | f(t₁, …, tₙ)', '  e.g.  S(S0)   (x + S0)', 'atom:  P(t₁, …, tₙ)   t = u', 'formula:  ¬φ  (φ ∧ ψ)  (φ → ψ)', '  ∀x φ   ∃x φ', 'a term claims nothing'];
const alphabet = set('al', (l) => [
  floor('al-floor'),
  ...typeCase('al', CASE_X, V.NAMES, V.CLAIMS, { lit: l >= 4.4 && l < 8.6 ? ['0', 'S', '+', '·', 'x', 'y', 'z', 'a', 'b', 'c'] : l >= 8.6 && l < 12.8 ? ['=', '<'] : [], qInk: l >= 12.8 && l < 17 ? ['gold', 'gold'] : ['chalk', 'chalk'] }),
  ...proof('al-pf', SLATE, GRAMMAR, { h: 0.16, froms: [0, 1, 2, 3, 3, 4], inks: inksFor(l, [4.4, 8.6, 12.8, 17.0], [0, 0, 1, 2, 2, 3]) }),
], (l, end) => [
  lab('names', 'names: constants, variables, functions', [CASE_X - 0.55, GROUND + 3.05, 0.3], { tone: 'light', size: 'xs', alpha: win(l, 4.8, 5.4, 12.4, 12.8) }),
  lab('claims', 'claims: predicates with gaps for terms', [CASE_X - 0.55, GROUND + 0.55, 0.6], { tone: 'light', size: 'xs', alpha: win(l, 9.0, 9.6, 16.6, 17.0) }),
  lab('stamps', 'two stamps: every, some', [CASE_X + 0.95, GROUND + 1.97, 0.5], { tone: 'gold', size: 'xs', alpha: win(l, 13.2, 13.8, 16.4, 16.9) }),
]);

// ================================================ stick ==================================================================
const SIG = ['signature  {0, S, +, ·, =}', `${V.PARTNER}`, `= ${V.PARTNER_SHOWN}`, `${V.PARTNER_SYMBOLS} symbols: a formula`, `false in ℕ: a = ${V.NO_PARTNER}`];
const COUNTER = [`depth 0: ${V.TERMS[0]} terms`, `depth ≤ 1: ${V.TERMS[1]}`, `depth ≤ 2: ${V.TERMS[2]}`, `the case: ${V.COMPARTMENTS} slots`];
const BENCH_Y = GROUND + 0.75;
const stickSet = set('sk', (l) => [
  floor('sk-floor'),
  ...bench('skb', -4.2, -1.6, BENCH_Y),
  ...stick('sks', -2.9, BENCH_Y, 0, [V.PARTNER], { h: 0.2, inks: [l >= 4.4 ? 'gold' : 'chalk'], from: 1 }),
  ...plate('sk-ct', -0.35, COUNTER, { z: 0.6, h: 0.14, from: 4, inks: COUNTER.map((_, i) => (i === 3 ? 'gold' : 'chalk')) }),
  ...proof('sk-pf', SLATE, SIG, { h: 0.16, froms: [0, 1, 1, 2, 3], inks: inksFor(l, [0.4, 4.4, 8.6, 12.8], [0, 1, 1, 2, 3]) }),
], (l, end) => [
  lab('limit', 'the case is finite; the language is not', [-0.35, GROUND + 1.35, 0.6], { tone: 'ember', size: 'xs', alpha: end(17.4) }),
]);

// ================================================ capture ================================================================
const CAP = pegBoardFrame([-2.2, -0.6, 0], V.FV_FORMULA, 0.3);
const CAP_TINT = '#e6c46a'; const LOOSE_TINT = '#d0573a';
const FVLINES = ['FV(atom) = its variables', 'FV(¬φ) = FV(φ)', 'FV(φ ∧ ψ) = FV(φ) ∪ FV(ψ)', 'FV(∀x φ) = FV(φ) − {x}', `here FV = {${V.FV.join(', ')}}`, 'renamed: same truth'];
const capture = set('cp', (l) => {
  const renamed = l >= 12.8; const text = renamed ? V.RENAMED : V.FV_FORMULA; const sw = 0.03 * Math.sin(l * 1.7);
  return [
    floor('cp-floor'),
    ...pegBoard('cpb', CAP),
    txt('cp-f', text, [CAP.x0, CAP.ty, CAP.z + 0.14], { h: CAP.h, align: 'left', ink: 'chalk' }),
    ...peg('cpp', CAP, CAP.at(1)),
    threads('cp-bound', [threadTo(CAP, CAP.at(1), 4)], CAP_TINT, { from: 1 }),
    threads('cp-loose', [looseEnd(CAP, 8, sw), looseEnd(CAP, 13, -sw)], LOOSE_TINT, { from: 2 }),
    ...proof('cp-pf', SLATE, FVLINES, { h: 0.16, froms: [1, 1, 1, 1, 2, 3], inks: inksFor(l, [4.4, 8.6, 12.8, 17.0], [0, 0, 0, 1, 2, 3]) }),
  ];
}, (l, end) => [
  lab('bound', 'bound: tied to its peg', [CAP.at(4), CAP.pegY + 0.35, 0.3], { tone: 'gold', size: 'xs', alpha: win(l, 5.0, 5.6, 12.4, 12.8) }),
  lab('free', 'free: loose ends', [CAP.at(11), CAP.ty - 0.55, 0.3], { tone: 'ember', size: 'xs', alpha: win(l, 9.0, 9.6, 12.2, 12.7) }),
  lab('names', 'names, not threads: renaming keeps every link', [CAP.x, CAP.pegY + 0.6, 0.3], { tone: 'light', size: 'xs', alpha: win(l, 18.2, 18.8, 20.6, 21.4) }),
]);

// ================================================ snatch =================================================================
const SN = pegBoardFrame([-2.3, -0.3, 0], V.EXCEEDS, 0.36, { w: 3.4 });
const SNLINES = [`${V.EXCEEDS}, x = 5: ${TF(V.EXCEEDS_AT5)}`, `  (y = ${V.EXCEEDS_WITNESS})`, `naive [y/x]: ${V.NAIVE}`, `  ${TF(V.NAIVE_ANY)} for every y`, `rename, then: ${V.SAFE}`, `  y = 5: ${TF(V.SAFE_AT5)}`, 't free for x: no free x', '  under ∀z, ∃z with z in t'];
/** The readout: a stone plate beside the board, its verdict for the formula on the board now. */
const snatchState = (l) => (l < 8.6 ? { text: V.EXCEEDS, verdict: `x = 5: ${TF(V.EXCEEDS_AT5)}`, ok: V.EXCEEDS_AT5 } : l < 17.0 ? { text: V.NAIVE, verdict: `y = 5: ${TF(V.NAIVE_AT5)}`, ok: V.NAIVE_AT5 } : { text: V.SAFE, verdict: `y = 5: ${TF(V.SAFE_AT5)}`, ok: V.SAFE_AT5 });
const snatch = set('sn', (l) => {
  const st = snatchState(l); const drop = ease((l - 8.7) / 1.4); const grab = ease((l - 10.4) / 1.2);
  const top = [SN.at(8), SN.y + SN.H / 2 + 0.6, SN.z + 0.12]; const land = [SN.at(8), SN.ty + SN.h * 0.5, SN.z + 0.12];
  const fall = [top, [land[0], top[1] + (land[1] - top[1]) * drop, land[2]]];
  const snatched = threadTo(SN, SN.at(1), 8);
  const newThread = l < 8.6 ? null : l < 10.4 ? fall : l < 17.0 ? snatched.map((p, k) => (k === 0 ? [land[0] + (p[0] - land[0]) * grab, land[1] + (p[1] - land[1]) * grab, p[2]] : p)) : null;
  return [
    floor('sn-floor'),
    ...pegBoard('snb', SN),
    txt('sn-f', st.text, [SN.x0, SN.ty, SN.z + 0.14], { h: SN.h, align: 'left', ink: l >= 8.6 && l < 17.0 ? 'rust' : 'chalk' }),
    ...peg('snp', SN, SN.at(1)),
    threads('sn-bound', [threadTo(SN, SN.at(1), 4)], CAP_TINT),
    l < 8.6 || l >= 17.0 ? threads('sn-loose', [looseEnd(SN, 8, 0.03 * Math.sin(l * 1.7))], LOOSE_TINT) : null,
    newThread ? threads('sn-new', [newThread], '#8fc3e8', { from: 1 }) : null,
    ...plate('sn-rd', SN.x, [st.verdict], { z: 0.5, h: 0.2, ink: st.ok ? 'gold' : 'rust' }),
    ...proof('sn-pf', [3.4, -0.3, -0.2], SNLINES, { h: 0.15, froms: [0, 0, 1, 2, 3, 3, 4, 4], inks: inksFor(l, [4.4, 8.6, 12.8, 17.0, 20.6], [0, 0, 1, 2, 3, 3, 4, 4]) }),
  ];
}, (l, end) => [
  lab('grab', 'the ∃y peg snatches the new thread', [SN.x, SN.y + SN.H / 2 + 0.85, 0.3], { tone: 'ember', size: 'xs', alpha: win(l, 10.8, 11.4, 12.2, 12.7) }),
  lab('alpha', `renamed ${V.ALPHA}: same value`, [SN.x, SN.y + SN.H / 2 + 0.5, 0.3], { tone: 'light', size: 'xs', alpha: win(l, 17.8, 18.4, 20.2, 20.6) }),
]);

// ================================================ village ================================================================
export const HILL_X = [-4.75, -3.55, -2.35];
const ROAD = range(8).map((k) => ({ x: -0.75 + 0.47 * k, z: -0.3 - 0.2 * k, s: 0.6 * 0.9 ** k }));
const CLAUSES = ['M ⊨ P(t₁, …)[s]: values in P', 'M ⊨ ¬φ: not M ⊨ φ', 'M ⊨ ∀x φ[s]: every d,', '  M ⊨ φ[s, x := d]', 'M ⊨ ∃x φ[s]: some d', `${V.SUCC} on 0, 1, 2:`, `  ${TF(V.HILL_TRUE)}, fails at x = ${V.HILL_FAILS}`, 'on ℕ: defined, never walked'];
/** Which hill house the lantern stands at (time in the scene), or -1. */
const hillAt = (l) => (l < 8.6 ? -1 : l < 12.8 ? (l < 10.7 ? 0 : 1) : l < 17.0 ? 2 : -1);
const lanternFoot = (l) => {
  if (l < 8.6) return [HILL_X[0] - 0.7, 0, 0.7];
  if (l < 17.0) { const k = hillAt(l); return [HILL_X[k] - 0.42, 0, 0.72]; }
  const u = Math.max(0, l - 17.0); const k = Math.min(7, 0.15 * u * u); const i = Math.floor(k); const f = k - i; const a = ROAD[i]; const b = ROAD[Math.min(7, i + 1)];
  return [a.x + (b.x - a.x) * f - 0.1, 0, a.z + (b.z - a.z) * f + 0.3 * a.s + 0.22];
};
const village = set('vl', (l) => {
  const at = hillAt(l); const wins = at >= 0 ? V.WALK[at].windows : [];
  const road = l >= 17.0 ? Math.min(7, Math.floor(0.15 * (l - 17.0) ** 2) + 1) : 0;
  const L = lamp('vll', lanternFoot(l), true, { height: 0.7, fire: 220 });
  return [
    floor('vl-floor'),
    ...HILL_X.flatMap((x, k) => [...house(`vlh${k}`, x, 0, 1.2, wins.includes(k)).pieces, ...housePlate(`vlp${k}`, x, 0.7, String(k))]),
    ...ROAD.flatMap((r, k) => house(`vlr${k}`, r.x, r.z, r.s, k > 0 && k <= road, { from: 1 }).pieces),
    ...L.pieces,
    l >= 12.8 ? txt('vl-vd', `on 0, 1, 2: ${TF(V.HILL_TRUE)}`, [HILL_X[1], GROUND + 1.75, 0], { h: 0.2, ink: 'rust', from: 3 }) : null,
    ...proof('vl-pf', [3.75, -0.3, -0.2], CLAUSES, { h: 0.15, froms: [0, 0, 1, 1, 1, 2, 3, 3], inks: inksFor(l, [4.4, 8.6, 12.8, 20.8], [0, 0, 0, 0, 0, 1, 2, 3]) }),
  ].flat().filter(Boolean);
}, (l, end) => [
  lab('win', 'a lit window: a witness y for this x', [HILL_X[1], GROUND + 1.55, 0.3], { tone: 'gold', size: 'xs', alpha: win(l, 9.2, 9.8, 12.4, 12.8) }),
  lab('road', 'ℕ: the walk never ends', [ROAD[4].x, GROUND + 1.1, 0.3], { tone: 'light', size: 'xs', alpha: win(l, 17.6, 18.2, 20.4, 20.8) }),
]);

// ================================================ counts =================================================================
const PAIR_X = [-3.9, -2.5];
const COUNTS = [`2 houses: ${V.R2.some.total} relations R`, `∃x ∀y R: true in ${V.R2.some.count}`, `∀y ∃x R: true in ${V.R2.each.count}`, `both: ${V.R2.both.count}, all inside the ${V.R2.each.count}`, `k quantifiers, n houses: nᵏ`, `k = 3, n = 10: ${V.COST}`, `"σ" is true in ℕ iff σ`];
const counts = set('ct', (l) => {
  const H = PAIR_X.map((x, k) => house(`cth${k}`, x, 0, 1.0, false));
  return [
    floor('ct-floor'),
    ...H.flatMap((h) => h.pieces),
    ...PAIR_X.flatMap((x, k) => housePlate(`ctp${k}`, x, 0.55, String(k))),
    ...relationArrows('cta', V.PAIR_ARROWS, H.map((h) => h.peak), { from: 1 }),
    ...plate('ct-lm', -0.7, [`∃x ∀y R: ${TF(V.PAIR_LAMPS.some)}`, `∀y ∃x R: ${TF(V.PAIR_LAMPS.each)}`], { z: 0.6, h: 0.15, from: 1, ink: 'gold' }),
    ...proof('ct-pf', SLATE, COUNTS, { h: 0.15, froms: [0, 1, 1, 2, 3, 3, 4], inks: inksFor(l, [0.4, 4.4, 8.6, 12.8, 17.0], [0, 1, 1, 2, 3, 3, 4]) }),
  ];
}, (l, end) => [
  lab('meta', 'written in a metalanguage, about the formulas', [SLATE[0], GROUND + 0.25, 0.6], { tone: 'gold', size: 'xs', alpha: end(17.4) }),
]);

export const SETS1 = { alphabet, stick: stickSet, capture, snatch, village, counts };
export { CAP, SN, ROAD, PAIR_X, lanternFoot };
