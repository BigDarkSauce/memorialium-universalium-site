/**
 * Film rf03 (book cmrbf): its last five scenes as sets for the shared dive kit (tap, walk, tanks, ledger, coda). The float
 * rides 1 − e^(−t) (integral.js expIntegral), the ball stands at P(0) + ∫ v, every tank holds D₀ e^(−S(t)) (motor.js
 * synchrony with goIntegral), and the gates open with the GO signal G = t.
 */
import { set, lab, win, ease, floor, txt, TOP, rail, cups, vessel, footpath, pathX, PATH, tanks, TANK } from './rf03-kit.js';
import { slate as slateRows } from './rf02-sets.js';
/** rf02's derivation slate, its rows solid as their caption starts (the kit would wait for the shot to settle, about 1.2 s late). */
const slate = (...a) => slateRows(...a).map((p) => (p.kind === 'text' ? { ...p, delay: -1.2 } : p));
import { T4, T5, U3, floatTicks } from './rf03-sets.js';
import * as V from './rf03-values.js';
import { expIntegral } from '../../../../core/cmrbf/integral.js';

const F = V.fmt;

// ================================================ tap: a tap that closes as e^(−t) ===========================================
const UT = 0.9; // the float's lift for the total 1/A = 1
const tOf = (l) => (l < 4.6 ? 1 * ease((l - 0.8) / 3.6) : l < 8.4 ? 1 + 2 * ease((l - 4.8) / 3.0) : 3 + 4 * ease((l - 8.8) / 3.4));
const TICKS = [{ u: 0, say: '0' }, { u: UT * Number(V.EXPI[0]), say: V.EXPI[0] }, { u: UT * Number(V.EXPI[1]), say: V.EXPI[1] }, { u: UT, say: '1/A', ink: 'gold', rise: 0.2 }];
const tapSet = set('tp', (l) => {
  const t = tOf(l); const total = expIntegral(1, Math.max(1e-9, t));
  return [
    floor('tp-floor'),
    ...vessel('tp', total * UT, Math.exp(-t), l, TICKS),
    txt('tp-t', `T = ${F(t, 2)}`, [-4.75, TOP + 2.8, 0.15], { h: 0.18, ink: 'gold' }),
    ...slate('tp-pf', l, T5, [[0, '∫₀ᵀ e^(−At) dt'], [0, '= [−(1/A) e^(−At)] from 0 to T'], [0, '= (1 − e^(−AT))/A'], [1, `A = 1:  T = 1:  ${V.EXPI[0]}`], [1, `        T = 3:  ${V.EXPI[1]}`], [2, 'T → ∞:  e^(−AT) → 0,  area → 1/A'], [3, `∫₁ᵀ dt/t = ln T:  ${V.LN_TAIL[0].sum}, ${V.LN_TAIL[1].sum}`], [4, '∫ e^(−x²) dx: no formula; sums']], { h: 0.16 }),
  ];
}, (l, end) => [
  lab('slow', 'the tap closes; the float slows', [-3.1, 1.3, 0.3], { tone: 'light', size: 'xs', alpha: win(l, 5.0, 5.6, 8.0, 8.4) }),
]);

// ================================================ walk: position from velocity =============================================
/** The ball's place: rest, then v = t for 2 s (4.6 … 8.0), then back to 0 and out and back with v = 1 − t (8.8 … 12.2). */
const posOf = (l) => {
  if (l < 4.6) return 0;
  if (l < 8.4) return V.posT(2 * Math.min(1, (l - 4.6) / 3.4));
  if (l < 8.8) return 2 * (1 - ease((l - 8.4) / 0.4));
  return V.posBack(2 * Math.min(1, (l - 8.8) / 3.4));
};
const walkSet = set('wk', (l) => {
  const P = posOf(l);
  return [
    floor('wk-floor'),
    ...footpath('wk', P),
    txt('wk-p', `P = ${F(P, 4)}`, [pathX(P), TOP + 1.0, PATH.Z + 0.1], { h: 0.18, ink: 'gold', from: 1 }),
    ...slate('wk-pf', l, T4, [[0, 'P(T) = P(0) + ∫₀ᵀ v(t) dt'], [1, 'v = t:   ∫₀² t dt = 2²/2'], [1, `        = ${V.WALK}`], [2, 'v = 1 − t:  ∫₀² v dt'], [2, `  displacement ${V.BACK.disp}`], [2, `  path ∫|v| dt = ${V.BACK.path}`], [3, 'P(0): the constant C']]),
  ];
}, (l, end) => [
  lab('back', 'out half a unit, and back', [pathX(0.5), -0.6, 0.6], { tone: 'light', size: 'xs', alpha: win(l, 9.4, 10.0, 12.2, 12.6) }),
]);

// ================================================ tanks: one lever, three tanks ===========================================
const tmOf = (l) => (l < 8.4 ? 2 * ease((l - 1.0) / 7.0) : l < 12.8 ? 2 : 1.5 * ease((l - 13.0) / 3.4));
export function tanksAt(id, tm, l, o = {}) {
  const ds = V.DEPTHS.map((d) => V.depthAt(d, tm)); const sp = ds.map((d) => (tm * d) / 0.4);
  return tanks(id, ds, tm / 3.2, sp, l, o);
}
const tanksSet = set('tk', (l) => {
  const tm = tmOf(l); const ds = V.DEPTHS.map((d) => V.depthAt(d, tm));
  return [
    floor('tk-floor'),
    ...tanksAt('tk', tm, l),
    ...TANK.XS.map((x, i) => txt(`tk-v${i}`, F(ds[i], l < 8.4 ? 2 : 4), [x, TOP + TANK.H + 0.2, TANK.Z + 0.1], { h: 0.17, ink: l >= 8.4 && l < 12.8 ? 'gold' : 'chalk' })),
    txt('tk-s', `S = ${F(tm * tm / 2, 2)}`, [TANK.PX - 0.1, TOP + 2.4, TANK.Z + 0.4], { h: 0.18, ink: 'gold', from: 1 }),
    txt('tk-k', `each keeps ${F(Math.exp(-tm * tm / 2), 2)}`, [TANK.PX - 0.1, TOP + 2.1, TANK.Z + 0.4], { h: 0.17, ink: 'chalk', from: 1 }),
    ...slate('tk-pf', l, T5, [[0, 'dD/dt = −G(t) D'], [1, 'dD/D = −G dt  ⇒  ln D = −S + c'], [1, 'D(t) = D(0) e^(−S),  S = ∫₀ᵗ G'], [1, 'G = t:   S = t²/2'], [2, `S(2) = ${V.S2},  e^(−2) = ${V.KEEP}`], [2, `0.6 → ${V.AT_S2_SHOW[0]},  0.3 → ${V.AT_S2_SHOW[1]}`], [3, `ratio stays ${V.RATIO_S2}: one S for all`], [3, `own gains 1, 2, 0.5: ${V.OWN_FR.join(' ')}`], [4, 'gravity here; muscles in an arm']], { h: 0.16 }),
  ];
}, (l, end) => [
  lab('lever', 'one lever opens every gate', [-3.2, -0.55, 0.6], { tone: 'light', size: 'xs', alpha: win(l, 1.4, 2.0, 4.0, 4.4) }),
]);

// ================================================ ledger and coda: the cups and the float side by side ======================
function ledgerSet(id) {
  return set(id, (l) => {
    const c = cups(`${id}-c`, V.sq, 8, 0.5);
    return [
      floor(`${id}-floor`),
      ...rail(`${id}-rail`, V.sq),
      ...c.pieces,
      ...vessel(`${id}-v`, U3, 0, l, floatTicks, { shift: 3.45, h: 0.19 }),
      txt(`${id}-w0`, 'cups: add slices', [-3.3, TOP + 1.7, 0.1], { h: 0.19, ink: 'gold' }),
      txt(`${id}-w1`, 'float: running total', [0.1, TOP + 3.05, 0.1], { h: 0.19, ink: 'chalk' }),
    ];
  });
}

export const SETS2 = { tap: tapSet, walk: walkSet, tanks: tanksSet, ledger: ledgerSet('lg'), coda: ledgerSet('cd') };
