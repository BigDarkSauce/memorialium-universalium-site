/**
 * Film rf04 (book cmrbf): its first six scenes as sets for the shared dive kit (cistern, halftime, unique, record, factor,
 * switch). Every water level is the computed solution (decay.js linear and switched), the stylus scratches the level at every
 * past moment, and the slates carry the derivation one line per caption.
 */
import { set, lab, win, ease, floor, txt, TOP, lawCistern, waxRecord, WAX, CIS } from './rf04-kit.js';
import { slate } from './rf02-sets.js';
import * as V from './rf04-values.js';
import { switched } from '../../../../core/cmrbf/decay.js';

const F = V.fmt;
export const T4 = [0.4, 4.4, 8.4, 12.6]; export const T5 = [...T4, 16.8];
/** World height per unit of x in the cistern scenes (x* = 2 stands 1.2 high). */
export const SY = 0.6;
const run = (l, a, b, T) => T * Math.min(1, Math.max(0, (l - a) / (b - a)));
const EQL = V.EQ * SY;
const reading = (id, tm, x, o = {}) => txt(id, `t = ${F(tm, 2)}   x = ${F(x, 4)}`, [CIS.X - 0.55, TOP + 2.55, CIS.Z + 0.1], { h: 0.17, ink: 'gold', align: 'left', ...o });

// ================================================ cistern: the law, its balance, its solution ===============================
const tmCis = (l) => run(l, 4.6, 16.8, 1.5);
const cisternSet = set('ci', (l) => {
  const tm = tmCis(l); const x = V.xLaw(tm); const c = lawCistern('ci-c', CIS.X, x * SY, { t: l, flow: l >= 4.4 ? 1 : 0, leak: x / V.EQ, ring: l >= 8.4 ? EQL : undefined, ticks: [{ lev: 0, say: '0' }, ...(l >= 8.4 ? [{ lev: EQL, say: `x* = ${V.EQ_SHOW}`, ink: 'gold' }] : [])] });
  return [
    floor('ci-floor'), ...c.pieces,
    reading('ci-r', tm, x, { from: 1 }),
    ...slate('ci-pf', l, T5, [[0, 'dx/dt = −A x + I'], [1, 'tap I;  leak A x'], [2, '−A x + I = 0  ⇒  x* = I/A'], [3, 'x = I/A + (x₀ − I/A) e^(−At)'], [3, 'dx/dt = −A (x₀ − I/A) e^(−At)'], [3, '−A x + I = −A (x₀ − I/A) e^(−At) ✓'], [4, `A = 2, I = 4:  x(0.5) = ${V.X_HALF}`]], { h: 0.16 }),
  ];
}, (l) => [
  lab('tap', 'the tap: inflow I', [CIS.X - 1.0, 0.75, 0.3], { tone: 'light', size: 'xs', alpha: win(l, 4.8, 5.4, 8.0, 8.4) }),
  lab('leak', 'the leak: A x, faster when fuller', [CIS.X + 0.5, -1.55, 0.7], { tone: 'light', size: 'xs', alpha: win(l, 5.4, 6.0, 8.0, 8.4) }),
]);

// ================================================ halftime: the time constant and the half-time ==============================
const tmHt = (l) => run(l, 0.8, 12.6, 1.5);
const halftimeSet = set('ht', (l) => {
  const tm = tmHt(l); const x = V.xLaw(tm);
  const ticks = [{ lev: 0, say: '0' }, { lev: EQL / 2, say: '½ x*' }, { lev: EQL * (1 - Math.exp(-1)), say: `${F(1 - Math.exp(-1), 3)} x*` }, { lev: EQL, say: 'x*', ink: 'gold' }];
  const c = lawCistern('ht-c', CIS.X, x * SY, { t: l, flow: 1, leak: x / V.EQ, ring: EQL, ticks });
  return [
    floor('ht-floor'), ...c.pieces,
    reading('ht-r', tm, x, { from: 0 }),
    ...slate('ht-pf', l, T5, [[0, 'gap g = x − I/A = g₀ e^(−At)'], [1, `τ = 1/A = ${V.TAU}:  g → ${V.E1} g₀`], [2, `t½ = ln 2/A = ${V.HALF}`], [2, `after 3τ:  ${V.THREE_TAU} of the way`], [3, `g(t + ¼)/g(t) = ${V.GAP_RATIO[0]}`], [3, 'no I, no x₀ in τ or t½'], [4, `A = −1:  0.01 e^t = ${V.GROW} at 5`]], { h: 0.16 }),
  ];
}, (l) => [
  lab('half', 'half the gap closed at t½', [CIS.X - 1.05, -0.95, 0.4], { tone: 'gold', size: 'xs', alpha: win(l, 8.8, 9.4, 12.2, 12.6) }),
]);

// ================================================ unique: one solution per start; the √|x| law ===============================
const uniqueSet = set('un', (l) => {
  const tm = run(l, 0.8, 15.5, 2.5); const x = V.xLaw(tm);
  const c = lawCistern('un-c', CIS.X, x * SY, { t: l, flow: 1, leak: x / V.EQ, ring: EQL, ticks: [{ lev: 0, say: '0' }, { lev: EQL, say: 'I/A', ink: 'gold' }] });
  return [
    floor('un-floor'), ...c.pieces,
    reading('un-r', tm, x, { from: 0 }),
    ...slate('un-pf', l, T5, [[0, 'F continuous, Lipschitz in x'], [0, '⇒ one solution through each start'], [1, 'x = I/A is a solution'], [1, 'crossing it: two through one point'], [2, 'e^(−At) > 0: never arrives'], [3, 'dx/dt = √|x|,  x(0) = 0:'], [3, `x = 0  and  x = t²/4  (t = 2: ${V.TWIN.x})`], [3, '√|x| has no bounded slope at 0'], [4, 'real hole: h = H(1 − t/T)²']], { h: 0.16 }),
  ];
}, (l) => [
  lab('never', 'the level creeps toward the ring, never past it', [CIS.X - 0.2, 0.9, 0.4], { tone: 'gold', size: 'xs', alpha: win(l, 4.8, 5.4, 12.2, 12.6) }),
  lab('torr', 'a real hole: speed grows as √depth', [CIS.X + 0.5, -1.55, 0.7], { tone: 'ember', size: 'xs', alpha: win(l, 17.2, 17.8, 20.4, 20.8) }),
]);

// ================================================ record, factor, switch: the stylus on the wax ===============================
const RX = -3.75; const RSY = 1.0;
/** A record stage at model time tm for the history hist(s) (x at time s), tap open while on(tm). */
function recordStage(id, l, tm, hist, on, o = {}) {
  const x = hist(tm); const c = lawCistern(`${id}-c`, RX, x * RSY, { t: l, flow: on ? 1 : 0, leak: x, float: true, R: 0.42, H: 1.15 });
  return [floor(`${id}-floor`), ...c.pieces, ...waxRecord(`${id}-w`, RX, tm, (s) => hist(Math.max(0, s)) * RSY, o)];
}
const xRec = (s) => V.D.linear({ A: 1, I: 1, x0: 0 }, s);
const recordSet = set('rc', (l) => [
  ...recordStage('rc', l, run(l, 0.6, 19, 3), xRec, true),
  ...slate('rc-pf', l, T5, [[0, 'dx/dt = −A (x − x*),  x ≠ x*'], [0, '(1/(x − x*)) dx/dt = −A'], [1, '(ln|x − x*|)′ = x′/(x − x*)'], [2, 'ln|x − x*| − ln|x₀ − x*| = −A t'], [3, '|x − x*| = |x₀ − x*| e^(−At)'], [3, 'x − x* = (x₀ − x*) e^(−At)'], [4, 'wax: the answer;  algebra: the method']], { h: 0.16 }),
], (l) => [
  lab('wax', 'the strip moves right; the stylus writes x', [WAX.X0 + 1.6, 0.25, 0.1], { tone: 'light', size: 'xs', alpha: win(l, 1.2, 1.8, 4.0, 4.4) }),
]);

/** Input on during [0, 1) and [1.5, 2): the second pour by the same closed form from where the first left off. */
const xTwo = (s) => (s <= 1.5 ? switched({ A: 1, I: 1, on: 0, off: 1, x0: 0 }, s) : switched({ A: 1, I: 1, on: 0, off: 0.5, x0: switched({ A: 1, I: 1, on: 0, off: 1, x0: 0 }, 1.5) }, s - 1.5));
const onTwo = (s) => s < 1 || (s >= 1.5 && s < 2);
const factorSet = set('fa', (l) => {
  const tm = run(l, 0.6, 19, 3);
  return [
    ...recordStage('fa', l, tm, xTwo, onTwo(tm)),
    ...slate('fa-pf', l, T5, [[0, 'dx/dt + A x = I(t)'], [1, '× e^(At): e^(At)x′ + Ae^(At)x = e^(At)I'], [1, '(e^(At) x)′ = e^(At) I(t)'], [2, 'e^(At) x − x₀ = ∫₀ᵗ e^(As) I(s) ds'], [3, 'x = x₀e^(−At) + ∫₀ᵗ e^(−A(t−s)) I(s) ds'], [4, 'weight of a pour: e^(−A·age)']], { h: 0.15 }),
  ];
}, (l) => [
  lab('old', 'old pours still draining away', [WAX.X0 + 2.2, 0.25, 0.1], { tone: 'light', size: 'xs', alpha: win(l, 17.2, 17.8, 20.4, 20.8) }),
]);

const tmSw = (l) => run(l, 0.6, 12.4, 2.4);
const switchSet = set('sw', (l) => {
  const tm = tmSw(l); const done = (s) => tm >= s;
  return [
    ...recordStage('sw', l, tm, V.xSw, tm < 1),
    ...(done(1) ? [txt('sw-v1', `x(1) = ${V.SW_SHOW[0]}`, [WAX.X0 + 0.1, WAX.Y0 + WAX.H + 0.22, WAX.Z + 0.12], { h: 0.17, ink: 'gold', align: 'left' })] : []),
    ...(done(2) ? [txt('sw-v2', `x(2) = ${V.SW_SHOW[1]}`, [WAX.X0 + 1.9, WAX.Y0 + WAX.H + 0.22, WAX.Z + 0.12], { h: 0.17, ink: 'gold', align: 'left' })] : []),
    ...slate('sw-pf', l, T5, [[0, 'A = 1:  I = 1 on [0, 1), then 0'], [1, `on:  1 − e^(−t),  x(1) = ${V.SW_SHOW[0]}`], [1, `off: x(1) e^(−(t−1)),  x(2) = ${V.SW_SHOW[1]}`], [2, 'both gaps shrink as e^(−A t)'], [3, `pulses 0.1 wide, every 0.5:`], [3, `${V.PEAKS.join(', ')} …`], [3, `→ ${V.PEAK_LIM};  every 3 s: ${V.PEAK_SLOW}`], [4, `A = ln(x₁/x₂)/(t₂ − t₁) = ${V.RATE_READ}`]], { h: 0.15 }),
  ];
}, (l) => [
  lab('same', 'rise and fall: the same curve', [WAX.X0 + 1.6, 0.25, 0.1], { tone: 'gold', size: 'xs', alpha: win(l, 8.8, 9.4, 12.2, 12.6) }),
]);

export const SETS1 = { cistern: cisternSet, halftime: halftimeSet, unique: uniqueSet, record: recordSet, factor: factorSet, switch: switchSet };
void ease;
