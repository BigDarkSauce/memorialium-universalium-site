/**
 * Film rf02 (book cmrbf): its first seven scenes as sets for the shared dive kit (chord, limit, expo, ridge, power, product,
 * chain). Every dune is the computed function laid on the floor, every stake stands at x and x + h on it, every rope's slope
 * and every protractor reading is a computed quotient, every strip of the sand bed has the computed area, and the gears turn
 * by the ratios of their own radii.
 */
import { set, lab, win, ease, floor, txt, proof, inksFor, litAt, range, TOP, SLATE, flank, duneOf, stake, rope, protractor, straightEdge, struck, bed, gearTrain } from './rf02-kit.js';
import * as V from './rf02-values.js';
import { quotient } from '../../../../core/cmrbf/derivative.js';

const F = V.fmt;
/**
 * A derivation slate: rows [[beat, text], ...]; a row comes up with the beat (and its shot) that reads it, inked gold
 * while that beat is on.
 */
export function slate(id, l, times, rows, o = {}) {
  return proof(id, o.pos ?? SLATE, rows.map((r) => r[1]), { h: o.h ?? 0.17, froms: rows.map((r) => r[0]), inks: inksFor(l, times, rows.map((r) => r[0])) });
}
const T4 = [0.4, 4.4, 8.4, 12.6]; const T5 = [...T4, 16.8]; const T6 = [...T5, 20.8];
/** Step k of n at moment l, moving over 0.6 s after each time in `at`. */
const stepAt = (l, at) => { let k = 0; for (let i = 0; i < at.length; i += 1) k += ease((l - at[i]) / 0.6); return k; };

// ================================================ chord and limit: the dune y = x² =========================================
const x2 = (x) => (x <= 4.3 ? x * x : 18.49 * Math.max(0, 1 - (x - 4.3) / 0.4));
const M2 = flank({ x0: 1.6, x1: 4.7, sy: 0.124 });
const visual = (m, q) => Math.atan((q * m.sy) / m.sx);
/** Stakes at a and a + h on the dune of f under map m, the rope between them, the protractor reading the quotient. */
function chordPieces(id, f, m, a, h, reading, o = {}) {
  // closer than the eye can tell, the second stake and its rope fade into the first
  const near = Math.min(1, Math.max(0, ((m.X(a + h) - m.X(a)) - 0.05) / 0.12)); const ob = { ...o, alpha: (o.alpha ?? 1) * Math.max(0.001, near) };
  const A = stake(`${id}-sa`, m.X(a), m.Y(f(a)), o); const Bs = stake(`${id}-sb`, m.X(a + h), m.Y(f(a + h)), ob);
  const q = quotient(f, a, h);
  return [
    ...A.pieces, ...Bs.pieces,
    rope(id, A.top, Bs.top, ob),
    ...protractor(`${id}-pr`, A.top, visual(m, q), reading, { ...o, dx: o.dx ?? -0.4, dy: o.dy ?? 0.32, align: o.align ?? 'right' }),
  ];
}
const STEPS = [8.6, 9.6, 10.6, 11.6];
const chordSet = set('cd', (l) => {
  const k = Math.min(3, stepAt(l, STEPS.slice(1)) ); const i = Math.round(k);
  const h = Math.exp(Math.log(1) + (Math.log(0.001) - Math.log(1)) * (k / 3));
  return [
    floor('cd-floor'),
    duneOf('cd-dune', x2, M2),
    ...chordPieces('cd', x2, M2, 3, h, `slope ${V.Q_X2[i]}`),
    ...slate('cd-pf', l, T4, [[0, 'q = (f(3 + h) − f(3))/h'], [1, 'f(x) = x²'], [2, `h = 1:      ${V.Q_X2[0]}`], [2, `h = 0.1:    ${V.Q_X2[1]}`], [2, `h = 0.01:   ${V.Q_X2[2]}`], [2, `h = 0.001:  ${V.Q_X2[3]}`], [3, '((3 + h)² − 9)/h = 6 + h']]),
  ];
}, (l, end) => [
  lab('rope', 'the rope is the chord', [M2.X(2.4), -1.55, 0.6], { tone: 'light', size: 'xs', alpha: win(l, 1.6, 2.2, 8.0, 8.4) }),
  lab('walk', 'the second stake walks in', [M2.X(3.4), 0.5, 0.4], { tone: 'gold', size: 'xs', alpha: win(l, 8.6, 9.2, 12.2, 12.6) }),
]);

const TAN = { X: M2.X(3), Y: M2.Y(9) + 0.4 };
const limitSet = set('lm', (l) => [
  floor('lm-floor'),
  duneOf('lm-dune', x2, M2),
  ...chordPieces('lm', x2, M2, 3, 0.001, l < 12.6 ? '' : `f′(3) = ${V.DERIV3}`, { dx: 0.15, dy: -0.75, align: 'left' }),
  ...struck('lm-zero', [TAN.X + 0.18, TAN.Y + 0.05, 0.3], 0.13, { to: 1 }),
  straightEdge('lm-tan', TAN.X, TAN.Y, Math.tan(visual(M2, 6)), 1.5, { from: 3 }),
  ...slate('lm-pf', l, T5, [[0, 'h = 0:   (9 − 9)/0 = 0/0'], [1, 'for every ε > 0, some δ > 0:'], [1, '0 < |h| < δ  ⇒  |q − 6| < ε'], [1, 'q − 6 = h,  so  δ = ε'], [2, `ε = 0.001, h = 0.0009: ${V.Q_IN}`], [3, 'f′(x) = lim (f(x+h) − f(x))/h'], [3, `f′(3) = 6;   (x²)′ = 2x`], [4, 'tangent: y = 9 + 6(x − 3)']]),
], (l, end) => [
  lab('zero', 'a rope of zero length: no line', [TAN.X + 0.2, 0.25, 0.4], { tone: 'ember', size: 'xs', alpha: win(l, 0.8, 1.4, 4.0, 4.4) }),
  lab('tan', 'the straight-edge: the tangent', [TAN.X - 1.0, 0.45, 0.4], { tone: 'gold', size: 'xs', alpha: end(17.2) }),
]);

// ================================================ expo: the dune y = eˣ ===================================================
const ex = (x) => (x <= 1.5 ? Math.exp(x) : Math.exp(1.5) * Math.max(0, 1 - (x - 1.5) / 0.35));
const ME = flank({ x0: -1.9, x1: 1.85, sy: 0.47 });
const expoSet = set('ex', (l) => {
  const k = Math.min(3, stepAt(l, [1.6, 2.4, 3.2])); const i = Math.round(k);
  const h = Math.exp((Math.log(0.001) * k) / 3);
  return [
    floor('ex-floor'),
    duneOf('ex-dune', ex, ME),
    ...chordPieces('ex', ex, ME, 0, h, l < 4.4 ? `slope ${V.Q_EXP[i]}` : 'slope 1 at 0', { dy: 0.36 }),
    straightEdge('ex-tan', ME.X(1), ME.Y(Math.E) + 0.25, Math.tan(visual(ME, Math.E)), 0.9, { from: 2 }),
    txt('ex-read', `slope = height = ${V.EXP_AT1.slope}`, [ME.X(1) - 1.0, ME.Y(Math.E) + 0.8, 0.3], { h: 0.17, ink: 'gold', from: 2 }),
    ...slate('ex-pf', l, T4, [[0, 'q = (eʰ − 1)/h'], [0, `h = 1, 0.1:   ${V.Q_EXP[0]}, ${V.Q_EXP[1]}`], [0, `h = 0.01, 0.001: ${V.Q_EXP[2]}, ${V.Q_EXP[3]}`], [1, '(eˣ⁺ʰ − eˣ)/h = eˣ (eʰ − 1)/h'], [1, '        →  eˣ · 1'], [2, '(eˣ)′ = eˣ'], [3, 'bˣ = eˣ ˡⁿ ᵇ,  (bˣ)′ = (ln b) bˣ'], [3, `(2ˣ)′ at 1: 2 ln 2 = ${V.TWO_LN2}`], [3, `quotient check:     ${V.TWO_X}`]]),
  ];
}, (l, end) => [
  lab('one', 'at 0 the ropes settle at 1', [ME.X(0) - 0.9, -0.4, 0.4], { tone: 'light', size: 'xs', alpha: win(l, 4.6, 5.2, 8.0, 8.4) }),
]);

// ================================================ ridge: 1 − |x| ===========================================================
const rdg = (x) => Math.max(0, 1.15 - Math.abs(x));
const MR = flank({ x0: -1.25, x1: 1.25, sy: 1.6 });
const ridgeSet = set('rg', (l) => {
  const kl = Math.min(3, stepAt(l, [1.4, 2.2, 3.0])); const kr = Math.min(3, stepAt(l, [5.4, 6.2, 7.0]));
  const hl = 0.8 * Math.exp((Math.log(0.1) * kl) / 3); const hr = 0.8 * Math.exp((Math.log(0.1) * kr) / 3);
  const top = stake('rg-top', MR.X(0), MR.Y(rdg(0)), {});
  const L = stake('rg-l', MR.X(-hl), MR.Y(rdg(-hl))); const Rr = stake('rg-r', MR.X(hr), MR.Y(rdg(hr)), { from: 1 });
  const ang = (q) => Math.atan((q * MR.sy) / MR.sx);
  return [
    floor('rg-floor'),
    duneOf('rg-dune', rdg, MR, { g: 1300 }),
    ...top.pieces, ...L.pieces, ...Rr.pieces,
    rope('rg-l', L.top, top.top), rope('rg-r', top.top, Rr.top, { from: 1 }),
    ...protractor('rg-pl', top.top, Math.PI + ang(1), `left ${V.RIDGE_SHOW.left}`, { dx: -0.5, dy: 0.4, align: 'right', side: -1 }),
    ...protractor('rg-pr', [top.top[0], top.top[1], top.top[2] + 0.02], ang(-1), `right ${V.RIDGE_SHOW.right}`, { dx: 0.5, dy: 0.4, from: 1 }),
    ...slate('rg-pf', l, T6, [[0, 'f(x) = 1 − |x|  at 0:'], [0, `from the left:   ${V.RIDGE_SHOW.left}`], [1, `from the right:  ${V.RIDGE_SHOW.right}`], [2, `[w − Γ]⁺ at Γ:  ${V.WEIR_SHOW.left} and ${V.WEIR_SHOW.right}`], [3, 'differentiable ⇒ continuous'], [4, 'f(x+h) − f(x) = q · h'], [4, '      → f′(x) · 0 = 0'], [5, 'continuous ⇏ differentiable']]),
  ];
}, (l, end) => [
  lab('none', 'two slopes, no tangent', [MR.X(0), 0.55, 0.4], { tone: 'ember', size: 'xs', alpha: win(l, 8.8, 9.4, 12.2, 12.6) }),
]);

// ================================================ power and product: the sand bed =========================================
const BX = -5.3; const BZ = -1.15; const U = 2.1; // world size of one unit of side
const hAt = (l, a) => [0.3, 0.1, 0.01][Math.min(2, Math.round(stepAt(l, [a, a + 1.2])))];
const hSmooth = (l, a) => { const k = stepAt(l, [a, a + 1.2]); return Math.exp(Math.log(0.3) + (Math.log(0.01) - Math.log(0.3)) * (k / 2)); };
const powerSet = set('pw', (l) => {
  const grow = ease((l - 4.6) / 1.4); const h = l < 8.4 ? 0.3 * grow : hSmooth(l, 8.8); const i = l < 8.4 ? 0 : [0.3, 0.1, 0.01].indexOf(hAt(l, 8.8));
  return [
    floor('pw-floor'),
    ...bed('pw-bed', BX, BZ, U * V.BED_X, U * V.BED_X, U * h, U * h),
    txt('pw-x', 'x = 1', [BX + U / 2, TOP + 0.2, BZ - 0.3], { h: 0.2, ink: 'chalk', from: 1 }),
    txt('pw-h', l < 8.4 ? 'h' : `h = ${[0.3, 0.1, 0.01][i]}`, [BX + U + U * h + 0.3, TOP + 0.2, BZ + U / 2], { h: 0.2, ink: 'gold', align: 'left', from: 1 }),
    ...slate('pw-pf', l, T5, [[0, '(xⁿ)′, (fg)′, (f/g)′, (f∘g)′'], [1, '(x + h)² = x² + 2xh + h²'], [2, '((x + h)² − x²)/h = 2x + h'], [2, `x = 1: ${V.BED.map((b) => b.quot).join(', ')}`], [3, '(x + h)ⁿ = xⁿ + n xⁿ⁻¹ h'], [3, '          + (terms in h²)'], [4, '(xⁿ)′ = n xⁿ⁻¹']]),
  ];
}, (l, end) => [
  lab('strips', 'white strips: 2xh', [BX + U / 2, -0.85, BZ - 0.6], { tone: 'light', size: 'xs', alpha: win(l, 5.6, 6.2, 12.2, 12.6) }),
  lab('corner', 'grey corner: h², gone fastest', [BX + U / 2, -0.55, BZ - 0.6], { tone: 'gold', size: 'xs', alpha: win(l, 6.4, 7.0, 12.2, 12.6) }),
]);
const FW = 1.25; const GD = 0.85; // the sides f and g, in units
const productSet = set('pd', (l) => {
  const grow = ease((l - 1.6) / 1.4); const s = l < 8.4 ? grow : 1 - 0.85 * ease((l - 8.8) / 2.5);
  const hw = 0.28 * s; const hd = 0.22 * s;
  return [
    floor('pd-floor'),
    ...bed('pd-bed', BX, BZ, U * FW, U * GD, U * hw, U * hd),
    txt('pd-f', 'f', [BX + U * FW / 2, TOP + 0.2, BZ - 0.3], { h: 0.22, ink: 'chalk' }),
    txt('pd-g', 'g', [BX - 0.35, TOP + 0.2, BZ + U * GD / 2], { h: 0.22, ink: 'chalk', align: 'right' }),
    txt('pd-df', 'Δf', [BX + U * (FW + hw) + 0.3, TOP + 0.2, BZ + U * GD / 2], { h: 0.2, ink: 'gold', align: 'left', from: 0 }),
    ...slate('pd-pf', l, T5, [[0, 'f(x+h)g(x+h) − f(x)g(x)'], [1, '= f(x+h)[g(x+h) − g(x)]'], [1, '  + g(x)[f(x+h) − f(x)]'], [2, '(fg)′ = f g′ + g f′'], [3, 'g ≠ 0:  (1/g)′ = −g′/g²'], [3, '(f/g)′ = (f′g − fg′)/g²'], [4, `x²eˣ:    ${V.RULE_AT1[1].rule} = ${V.RULE_AT1[1].check}`], [4, `x/(1+x): ${V.RULE_AT1[2].rule} = ${V.RULE_AT1[2].check}`]], { h: 0.16 }),
  ];
}, (l, end) => [
  lab('two', 'two strips: f·Δg and g·Δf', [BX + U * 0.6, -0.8, BZ - 0.6], { tone: 'light', size: 'xs', alpha: win(l, 8.8, 9.4, 12.2, 12.6) }),
]);

// ================================================ chain: the gear train ==================================================
const GY = TOP + 1.25; const GX0 = -4.4;
const chainSet = set('ch', (l) => {
  const turn = 0.55 * Math.max(0, l - 3.6);
  const t = gearTrain('ch-train', GX0, GY, V.GEARS, turn);
  return [
    floor('ch-floor'),
    ...t.pieces,
    ...['A', 'B', 'C'].map((n, i) => txt(`ch-n${i}`, n, [t.xs[i], GY - V.GEARS[i].r - 0.3, 0.12], { h: 0.22, ink: 'gold', from: 1 })),
    ...[0, 1].map((i) => txt(`ch-r${i}`, `×${V.RATIO_SHOW[i]}`, [(t.xs[i] + t.xs[i + 1]) / 2, GY + V.GEARS[0].r + 0.45, 0.12], { h: 0.2, ink: 'chalk', from: 1 })),
    txt('ch-prod', `A → C:  ×${V.TRAIN}`, [t.xs[1], TOP + 0.25, 0.4], { h: 0.2, ink: 'gold', from: 2 }),
    ...slate('ch-pf', l, T5, [[0, '(f∘g)′(x) = f′(g(x)) · g′(x)'], [0, 'g at x, f at g(x): smooth'], [1, `ratios:  ${V.RATIO_SHOW[0]},  ${V.RATIO_SHOW[1]}`], [2, `product: ${V.RATIO_SHOW[0]} × ${V.RATIO_SHOW[1]} = ${V.TRAIN}`], [3, 'u = −x²/2,  u′ = −x'], [3, `(eᵘ)′ = eᵘ · u′:  ${V.CHAIN_AT1} at 1`], [4, `at x = 2:  ${V.CHAIN_AT2}`]]),
  ];
}, (l, end) => [
  lab('keep', 'a gear keeps one ratio; a slope does not', [-3.6, 0.9, 0.3], { tone: 'ember', size: 'xs', alpha: win(l, 17.2, 17.8, 19.6, 20.2) }),
]);

export const SETS1 = { chord: chordSet, limit: limitSet, expo: expoSet, ridge: ridgeSet, power: powerSet, product: productSet, chain: chainSet };
export { range, litAt, F };
