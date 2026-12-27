/**
 * Film rf03 (book cmrbf): its first six scenes as sets for the shared dive kit (cups, thin, squeeze, laws, float, anti).
 * Every cup's water is f at its computed sample point times the row's scale, every measure holds the computed sum
 * (integral.js riemann), the float rides the accumulated area computed by a sum, and the slates carry the derivation one
 * line per caption.
 */
import { set, lab, win, ease, floor, txt, TOP, rail, clock, cups, cup, measure, rowX, ROW, CUP_H, vessel } from './rf03-kit.js';
import { slate as slateRows } from './rf02-sets.js';
/** rf02's derivation slate, its rows solid as their caption starts (the kit would wait for the shot to settle, about 1.2 s late). */
const slate = (...a) => slateRows(...a).map((p) => (p.kind === 'text' ? { ...p, delay: -1.2 } : p));
import * as V from './rf03-values.js';
import { riemann } from '../../../../core/cmrbf/integral.js';

const F = V.fmt; const sq = V.sq;
export const T4 = [0.4, 4.4, 8.4, 12.6]; export const T5 = [...T4, 16.8];
const S4 = V.SUM4_SHOW; const S100 = V.SUM100_SHOW;
/** Brass rings round each of n cups at the height f takes at the strips' right edges. */
const rings = (id, f, n, r, o = {}) => Array.from({ length: n }, (_, i) => ({ id: `${id}${i}`, kind: 'ring', material: 'brass', channel: 1, pos: [rowX((i + 0.5) / n), TOP + 0.03 + f((i + 1) / n) * ROW.SY, ROW.Z], rot: [Math.PI / 2, 0, 0], radius: r + 0.012, thick: 0.012, g: 8, float: 'a brass ring round the cup', ...o }));
const MX = -1.1; // the measure's place
const total = (n, at, fill = n) => { let s = 0; for (let i = 0; i < n; i += 1) s += Math.min(1, Math.max(0, fill - i)) * sq((i + at) / n) / n; return s; };

// ================================================ cups: four cups, three sample points ====================================
/** The sample point: left until 8.6, then to the right by 9.4, then to the middle by 11.2. */
const atOf = (l) => (l < 8.6 ? 0 : l < 10.4 ? ease((l - 8.6) / 0.8) : 1 - 0.5 * ease((l - 10.4) / 0.8));
const fillOf = (l) => Math.max(0, Math.min(4, (l - 4.6) / 0.6));
const cupsSet = set('cu', (l) => {
  const a = atOf(l); const k = fillOf(l); const c = cups('cu-c', sq, 4, a, k);
  const i = Math.min(3, Math.floor(k)); const pouring = k > 0 && k < 4;
  const s = total(4, a, k); const say = l < 4.6 ? 'Σ' : `Σ = ${F(s, 6)}`;
  return [
    floor('cu-floor'),
    ...rail('cu-rail', sq),
    ...clock('cu-clock', pouring ? rowX((i + 0.5) / 4) : ROW.X1 + 0.1, pouring, l, TOP + 0.05 + c.levels[i]),
    ...c.pieces,
    ...measure('cu-m', MX, s, { mark: 1 / 3, say }),
    ...slate('cu-pf', l, T4, [[0, 'Δx = (b − a)/n,  xᵢ = a + iΔx'], [0, 'sum = Σ f(sᵢ) Δx'], [1, `n = 4, left:   ${S4.left}`], [2, `right:         ${S4.right}`], [2, `midpoint:      ${S4.mid}`], [3, 'cup i holds f(sᵢ) Δx']]),
  ];
}, (l, end) => [
  lab('rail', 'brass rail: the rate y = x²', [rowX(0.55), -1.35, -0.4], { tone: 'light', size: 'xs', alpha: win(l, 1.4, 2.0, 4.0, 4.4) }),
  lab('meet', 'water meets the rail at the sample point', [rowX(0.5), 0.65, 0.3], { tone: 'gold', size: 'xs', alpha: win(l, 9.0, 9.6, 12.2, 12.6) }),
]);

// ================================================ thin: sixteen cups =========================================================
const nOf = (l) => (l < 1.4 ? 4 : l < 2.8 ? 8 : 16);
const thinSet = set('th', (l) => {
  const n = nOf(l); const c = cups('th-c', sq, n, 0.5);
  return [
    floor('th-floor'),
    ...rail('th-rail', sq),
    ...clock('th-clock', ROW.X1 + 0.1, false, l, 0),
    ...c.pieces,
    ...measure('th-m', MX, total(n, 0.5), { mark: 1 / 3, say: F(riemann(sq, 0, 1, n, 0.5), 6) }),
    ...slate('th-pf', l, T5, [[0, 'midpoints, n = 4, 8, 16 …'], [1, `n = 100  left:  ${S100.left}`], [1, `         right: ${S100.right}`], [2, `         mid:   ${S100.mid}`], [2, `1/3 = ${V.THIRD}…`], [3, `left err ${V.ERR_LEFT.join(' ')}`], [3, `left ÷${V.RATIO_LEFT.join('  ÷')}`], [3, `mid  ÷${V.RATIO_MID.join(' ÷')}`], [4, 'errors ∝ Δx (left), Δx² (mid)']], { h: 0.16 }),
  ];
}, (l, end) => [
  lab('mid', 'midpoints: over and under nearly cancel', [rowX(0.5), 0.65, 0.3], { tone: 'gold', size: 'xs', alpha: end(17.2) }),
]);

// ================================================ squeeze: left water, right rings ===========================================
const squeezeSet = set('sq', (l) => {
  const n = l < 12.8 ? 4 : 16; const c = cups('sq-c', sq, n, 0);
  return [
    floor('sq-floor'),
    ...rail('sq-rail', sq),
    ...clock('sq-clock', ROW.X1 + 0.1, false, l, 0),
    ...c.pieces,
    ...rings('sq-r', sq, n, c.r),
    ...measure('sq-m', MX, total(n, 0), { mark: 1 / 3, say: `L${n === 4 ? '₄' : '₁₆'} = ${F(riemann(sq, 0, 1, n, 0), 5)}` }),
    ...slate('sq-pf', l, T5, [[0, 'L = Δx[f(x₀) + … + f(xₙ₋₁)]'], [0, 'R = Δx[f(x₁) + … + f(xₙ)]'], [1, 'R − L = Δx[f(xₙ) − f(x₀)]'], [2, '      = (f(b) − f(a)) Δx'], [2, `n = 4: ${V.GAP[0]}    n = 100: ${V.GAP[1]}`], [3, 'f increasing:  L ≤ area ≤ R'], [4, '∫ₐᵇ f dx = lim Σ f(sᵢ) Δx']], { h: 0.16 }),
  ];
}, (l, end) => [
  lab('ring', 'water: left sum; brass ring: right sum', [rowX(0.5), 0.65, 0.3], { tone: 'light', size: 'xs', alpha: win(l, 1.0, 1.6, 4.0, 4.4) }),
  lab('close', 'sixteen cups: the gaps shrink', [rowX(0.5), 0.65, 0.3], { tone: 'gold', size: 'xs', alpha: win(l, 13.4, 14.0, 16.4, 16.8) }),
]);

// ================================================ laws: two measures poured together =========================================
const MA = -1.1; const MB = -0.55;
const lawsSet = set('lw', (l) => {
  const pa = ease((l - 4.8) / 1.6); const pb = ease((l - 8.8) / 1.4);
  const c = cups('lw-c', sq, 4, 0.5);
  const lv = c.levels.map((h) => h * (1 - pa));
  // empty the cups as they pour: rebuild the four with their remaining water
  const cupsLeft = lv.flatMap((h, i) => cup(`lw-c${i}`, rowX((i + 0.5) / 4), ROW.Z, c.r, CUP_H, h, { g: 40, gw: 30 }));
  const a = V.HALVES.a * pa + V.HALVES.b * pa * pb; const b = V.HALVES.b * pa * (1 - pb);
  return [
    floor('lw-floor'),
    ...rail('lw-rail', sq),
    ...clock('lw-clock', ROW.X1 + 0.1, false, l, 0),
    ...cupsLeft,
    ...measure('lw-a', MA, a, { H: 1.4, r: 0.18, full: 0.35, mark: 1 / 3, markSay: '', h: 0.16 }),
    ...measure('lw-b', MB, b, { H: 1.4, r: 0.18, full: 0.35, h: 0.16 }),
    txt('lw-av', l < 8.8 ? F(V.HALVES.a, 7) : F(V.HALVES.a + V.HALVES.b, 6), [MA - 0.1, TOP + 1.62, ROW.Z + 0.05], { h: 0.16, ink: l < 8.8 ? 'chalk' : 'gold', from: 1 }),
    txt('lw-bv', F(V.HALVES.b, 7), [MB + 0.1, TOP + 1.88, ROW.Z + 0.05], { h: 0.16, ink: 'chalk', from: 1, alpha: 1 - pb }),
    ...slate('lw-pf', l, T5, [[0, 'Σ(f + g)Δx = Σ fΔx + Σ gΔx'], [0, '∫(f + g) = ∫f + ∫g,  ∫cf = c∫f'], [1, '[0, 1] = [0, ½] + [½, 1]'], [1, `${V.HALVES_SHOW.a} + ${V.HALVES_SHOW.b}`], [2, `= ${V.HALVES_SHOW.sum}`], [3, 'f ≤ g  ⇒  ∫f ≤ ∫g'], [3, `max x + max(1 − x) = ${V.MAXES.add}`], [3, `max(x + 1 − x) = ${V.MAXES.sum}`], [4, 'below the axis: area counts −']], { h: 0.16 }),
  ];
}, (l, end) => [
  lab('halves', 'two cups each: [0, ½] and [½, 1]', [-3.0, 0.65, 0.3], { tone: 'light', size: 'xs', alpha: win(l, 5.0, 5.6, 8.0, 8.4) }),
  lab('neg', 'no cup holds negative water', [rowX(0.5), 0.65, 0.3], { tone: 'ember', size: 'xs', alpha: end(17.2) }),
]);

// ================================================ float: the tap pours x² ===================================================
const U3 = 0.85; // the float's lift for the total 1/3
const xOf = (l) => Math.max(0, Math.min(1, (l - 4.8) / 7.2));
export const floatTicks = [{ u: 0, say: '0' }, { u: U3 / 2, say: '1/6' }, { u: U3, say: '1/3', ink: 'gold' }];
const floatSet = set('fl', (l) => {
  const x = xOf(l); const Fx = x ** 3 / 3;
  return [
    floor('fl-floor'),
    ...vessel('fl', (Fx / (1 / 3)) * U3, x > 0 && x < 1 ? x * x : 0, l, floatTicks),
    txt('fl-x', `x = ${F(x, 2)}`, [-4.75, TOP + 2.8, 0.15], { h: 0.18, ink: 'gold', from: 1 }),
    ...slate('fl-pf', l, T5, [[0, 'F(x) = ∫ₐˣ f(t) dt'], [1, 'tap: f = x²;  water: F'], [2, 'F(x + h) − F(x) ≈ f(x) h'], [2, 'x = 0.5,  h = 0.1, 0.01, 0.001:'], [2, `  ${V.STRIP.join('  ')}`], [2, `f(0.5) = ${V.F_AT}`], [3, 'f continuous  ⇒  F′(x) = f(x)'], [4, 'straight sides: height ∝ volume']]),
  ];
}, (l, end) => [
  lab('speed', 'the float rises as fast as the tap pours', [-3.1, 1.3, 0.3], { tone: 'light', size: 'xs', alpha: win(l, 13.0, 13.6, 16.4, 16.8) }),
  lab('flare', 'flared sides would break the reading', [-3.1, 1.3, 0.3], { tone: 'ember', size: 'xs', alpha: end(17.2) }),
]);

// ================================================ anti: area by subtraction =================================================
const antiSet = set('an', (l) => [
  floor('an-floor'),
  ...vessel('an', U3, 0, l, floatTicks),
  ...slate('an-pf', l, T5, [[0, 'G′ = f:   (x³/3)′ = x²'], [1, '(F − G)′ = 0  ⇒  F = G + C'], [2, 'F(a) = 0  ⇒  C = −G(a)'], [2, '∫ₐᵇ f = G(b) − G(a)'], [3, `∫₀¹ x² = 1/3 − 0 = ${V.ANTI}`], [3, `cups, n = 100:  ${S100.mid}`], [4, `jump at 1:  F′ = ${V.JUMP_SHOW.left} | ${V.JUMP_SHOW.right}`]]),
], (l, end) => [
  lab('third', 'the pointer stops at 1/3', [-3.1, 1.3, 0.3], { tone: 'gold', size: 'xs', alpha: win(l, 13.0, 13.6, 16.4, 16.8) }),
]);

export const SETS1 = { cups: cupsSet, thin: thinSet, squeeze: squeezeSet, laws: lawsSet, float: floatSet, anti: antiSet };
export { U3 };
