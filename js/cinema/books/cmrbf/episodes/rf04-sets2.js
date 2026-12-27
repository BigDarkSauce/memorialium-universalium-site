/**
 * Film rf04 (book cmrbf): its last seven scenes as sets for the shared dive kit (theatre, crowds, wheel, step, dial,
 * balance, coda). A seat is filled while its index is below the computed occupancy × 20 (the shunting law's time course),
 * the store holds the gate's computed y (gate.js), the sluice opens with S, and the wheel turns by the integral of S y.
 */
import { set, lab, win, floor, txt, graph, TOP, theatre, TH, gateWheel, WH, lawCistern } from './rf04-kit.js';
import { slate } from './rf02-sets.js';
import { T4, T5, SY } from './rf04-sets.js';
import * as V from './rf04-values.js';
import { steady, yAt } from '../../../../core/cmrb/gate.js';

const F = V.fmt;
const crowdOf = (I) => Math.round(2 + 2 * Math.log10(I));
const DOOR_L = TH.XC - 1.75; const DOOR_R = TH.XC + 1.75;
const seatText = (id, s, o = {}) => txt(id, s, [TH.XC - 1.3, TOP + 1.45, TH.Z0 + 0.2], { h: 0.17, ink: 'gold', align: 'left', ...o });

// ================================================ theatre: superposition, then the shunting law ==============================
/** Occupancy: empty until 4.6, then input 1, 10 from 12.6, 100 from 14.6, each relaxing from where the last left off. */
function occ(l) {
  if (l < 4.6) return { I: 1, x: 0 };
  const x1 = V.shuntAt(Math.min(l, 12.6) - 4.6, 1); if (l < 12.6) return { I: 1, x: x1 };
  const x10 = V.shuntAt((Math.min(l, 14.6) - 12.6) * 0.5, 10, x1); if (l < 14.6) return { I: 10, x: x10 };
  return { I: 100, x: V.shuntAt((l - 14.6) * 0.1, 100, x10) };
}
const theatreSet = set('tt', (l) => {
  const o = occ(l); const sh = V.SHUNT.find((s) => s.I === o.I);
  return [
    floor('tt-floor'),
    ...theatre('tt', o.x, [{ x: DOOR_L, crowd: crowdOf(o.I) }]),
    txt('tt-I', `crowd I = ${o.I}`, [DOOR_L - 0.6, TOP + 1.15, TH.Z0 + 0.3], { h: 0.16, align: 'left' }),
    seatText('tt-x', l < 4.6 ? 'B = 20 seats' : `x = ${F(o.x, 4)}  (x* = ${sh.x})`),
    ...slate('tt-pf', l, T5, [[0, '(x₁ + x₂)′ = −A(x₁ + x₂) + (I₁ + I₂)'], [1, 'dx/dt = −A x + (B − x) I'], [2, '      = −(A + I) x + B I'], [2, 'x* = B I/(A + I),  rate A + I'], [3, `I = 1, 10, 100:  ${V.SHUNT.map((s) => s.x).join(', ')}`], [4, `measured rates  ${V.SHUNT.map((s) => s.rate).join(', ')}`], [4, `t½  ${V.SHUNT.map((s) => s.half).join(', ')}`]], { h: 0.15 }),
  ];
}, (l) => [
  lab('ceil', 'never more than full: x < B', [TH.XC, 0.0, 0.3], { tone: 'gold', size: 'xs', alpha: win(l, 13.0, 13.6, 16.4, 16.8) }),
]);

// ================================================ crowds: two crowds do not add ===============================================
const crowdsSet = set('cr', (l) => {
  const both = l >= 4.4; const x = both ? V.shuntAt((l - 4.4) * 0.5, 2, V.shuntAt(4, 1)) : V.shuntAt(l * 0.5 + 0.5, 1);
  return [
    floor('cr-floor'),
    ...theatre('cr', x, [{ x: DOOR_L, crowd: 2 }, ...(both ? [{ x: DOOR_R, crowd: 2 }] : [])]),
    seatText('cr-x', `x = ${F(x, 4)}`),
    txt('cr-a', `apart: ${V.SHUNT[0].x} + ${V.SHUNT[0].x} = ${V.SUPER_SHOW.sum}`, [TH.XC - 1.3, TOP + 1.75, TH.Z0 + 0.2], { h: 0.16, align: 'left' }),
    ...(both ? [txt('cr-b', `together: 2/3 = ${V.SUPER_SHOW.joint}`, [TH.XC - 1.3, TOP + 2.03, TH.Z0 + 0.2], { h: 0.16, ink: 'gold', align: 'left' })] : []),
    ...slate('cr-pf', l, T4, [[0, `one crowd: x* = 1/2 = ${V.SHUNT[0].x}`], [1, `two crowds: x* = 2/3 = ${V.SUPER_SHOW.joint}`], [1, `not ${V.SUPER_SHOW.sum}: the sum fails`], [2, '(B − x) I: input × room left'], [2, 'ratios kept, totals bounded'], [3, 'seats counted; x continuous']], { h: 0.16 }),
  ];
}, (l) => [
  lab('room', 'two crowds share the same empty seats', [TH.XC, -0.1, 0.3], { tone: 'light', size: 'xs', alpha: win(l, 8.8, 9.4, 12.2, 12.6) }),
]);

// ================================================ wheel and step: the transmitter gate ======================================
const readouts = (id, S, y, o = {}) => [
  txt(`${id}-S`, `S = ${F(S, 0)}`, [WH.CX + 0.75, TOP + 1.05, WH.Z + 0.35], { h: 0.17, align: 'left', ...o }),
  txt(`${id}-y`, `y = ${F(y, 2)}`, [WH.CX + 0.55, TOP + 1.42, WH.Z + 0.35], { h: 0.17, align: 'left', ...o }),
  txt(`${id}-T`, `T = S y = ${F(S * y, 2)}`, [WH.WX - 0.85, WH.WY + WH.WR + 0.35, WH.Z + 0.35], { h: 0.17, ink: 'gold', align: 'left', ...o }),
];
const wheelSet = set('wl', (l) => {
  const g = V.STEADY1;
  return [
    floor('wl-floor'), ...gateWheel('wl', g.y, 1, 0.9 * g.T * l, g.T, l, { refill: 0.4 }),
    ...readouts('wl', 1, g.y, { from: 1 }),
    ...slate('wl-pf', l, T5, [[0, 'dy/dt = A(B − y) − S y'], [1, 'refill A(B − y);  use S y'], [2, 'output  T = S y'], [3, 'A B − (A + S) y = 0'], [3, `y* = A B/(A + S) = ${V.STEADY_SHOW.y}`], [4, `T* = A B S/(A + S) = ${V.STEADY_SHOW.T}`], [4, 'S up: y* down, T* up']], { h: 0.16 }),
  ];
}, (l) => [
  lab('gate', 'the sluice opens with the signal S', [WH.CX + 0.8, -1.65, 0.5], { tone: 'light', size: 'xs', alpha: win(l, 4.8, 5.4, 8.0, 8.4) }),
  lab('flow', 'the flow on the wheel: output S y', [WH.WX + 0.3, -1.8, 0.7], { tone: 'gold', size: 'xs', alpha: win(l, 8.8, 9.4, 12.2, 12.6) }),
]);

const GPOS = [0.25, -0.55, -0.2]; const GSZ = [1.6, 1.1]; const TEND = 5;
/** The step scene's graph stands behind and above the store and the wheel, so a phone frames all three together. */
const SPOS = [-3.75, 1.2, -0.45]; const SSZ = [2.2, 0.85];
const Tof = (u, S1 = 3) => { const g = V.gateAt(u, 1, S1); return g.S * g.y; };
/** Model time in the step scene: S jumps at 1 (l = 4.4), drops at 3 (l = 12.6). */
const tmStep = (l) => (l < 4.4 ? l / 4.4 : l < 8.4 ? 1 + 0.6 * (l - 4.4) / 4 : l < 12.6 ? 1.6 + 1.4 * (l - 8.4) / 4.2 : Math.min(TEND, 3 + 2 * (l - 12.6) / 6));
export function stepGraph(id, upto, S1 = 3, o = {}) {
  return graph(id, SPOS, SSZ, [0, TEND], [0, 2.1], [{ fn: (u) => Tof(u, S1), upto }], { dots: o.dot === false ? [] : [{ x: upto, y: Tof(upto, S1) }] }).pieces;
}
const stepSet = set('st', (l) => {
  const tm = tmStep(l); const g = V.gateAt(tm);
  return [
    floor('st-floor'), ...gateWheel('st', g.y, g.S, 0.9 * V.turnAt(tm), g.S * g.y, l, { refill: 0.3 + 0.4 * (1 - g.y) }),
    ...readouts('st', g.S, g.y),
    ...stepGraph('st-gr', tm),
    txt('st-ax', 'output T over time', [SPOS[0] - 1.1, SPOS[1] + SSZ[1] / 2 + 0.4, SPOS[2] + 0.08], { h: 0.16, align: 'left' }),
    ...slate('st-pf', l, T5, [[0, `S = 1:  y = ${V.STEADY_SHOW.y},  T = ${V.STEP_SHOW[0]}`], [1, `S → 3:  T = 3 × 0.5 = ${V.STEP_SHOW[1]}`], [2, `y → 1/4:  T = ${V.STEP_SHOW[2]}`], [2, `rate A + S = ${V.RATES[0]},  t½ ${V.HALF_UP}`], [3, `S → 1:  T = 1 × 1/4 = ${V.STEP_SHOW[3]}`], [3, `rate ${V.RATES[1]},  t½ ${V.HALF_DOWN};  T → ${V.STEP_SHOW[4]}`], [4, 'S jumps; y creeps: T = S y']], { h: 0.15 }),
  ];
}, (l) => [
  lab('over', 'overshoot: the store has not moved yet', [SPOS[0], 0.6, 0.2], { tone: 'gold', size: 'xs', alpha: win(l, 4.8, 5.4, 8.0, 8.4) }),
  lab('under', 'undershoot: a weak signal on a tired store', [SPOS[0], 0.6, 0.2], { tone: 'gold', size: 'xs', alpha: win(l, 13.0, 13.6, 16.4, 16.8) }),
  lab('coast', 'a real wheel coasts; the model\'s output does not', [WH.WX + 0.4, -1.75, 0.7], { tone: 'ember', size: 'xs', alpha: win(l, 17.2, 17.8, 20.4, 20.8) }),
]);

// ================================================ dial: the station's hold, Set the gate ======================================
export const START = Object.freeze({ S1: 2 });
export const DIALS = Object.freeze([Object.freeze({ id: 'S1', label: 'stepped-up signal S₁', min: 1.5, max: 8, step: 0.5 })]);
const readS = (s) => { const d = DIALS[0]; const v = Math.round(((s.S1 ?? START.S1) - d.min) / d.step) * d.step + d.min; return Math.min(d.max, Math.max(d.min, v)); };
const landmarks = (S1) => { const lo = steady(1, V.GP); const hi = steady(S1, V.GP); return { over: S1 * lo.y, hab: hi.T, under: hi.y, y: hi.y }; };
export function judge(state) {
  const S1 = readS(state); const m = landmarks(S1);
  if (Math.abs(m.hab - V.HOLD_GOAL) < 1e-9) return { won: true, say: `Done: S₁ = ${F(S1, 1)} leaves the store at ${F(m.y, 4)}, and the habituated output is ${F(m.hab, 4)}.` };
  return { won: false, say: `Habituated output ${F(m.hab, 4)}: ${m.hab < V.HOLD_GOAL ? 'raise' : 'lower'} S₁ until it reaches 0.8000.` };
}
export const readout = (state) => { const S1 = readS(state); const m = landmarks(S1); return `S₁ = ${F(S1, 1)}: overshoot ${F(m.over, 4)}, habituated ${F(m.hab, 4)}, undershoot ${F(m.under, 4)}`; };
/** The parts the dial moves: the output's graph for the step 1 → S₁ → 1 and its three landmark values beside it. */
export function holdLayout(state) {
  const S1 = readS(state); const m = landmarks(S1);
  return [
    floor('dl-floor'),
    ...graph('dl-gr', GPOS, GSZ, [0, TEND], [0, 4.2], [{ fn: (u) => Tof(u, S1) }], { dots: [{ x: 1, y: m.over }, { x: 2.99, y: m.hab }, { x: 3, y: m.under }] }).pieces,
    txt('dl-ax', 'T for 1 → S₁ → 1', [GPOS[0] - 0.8, GPOS[1] + GSZ[1] / 2 + 0.42, GPOS[2] + 0.08], { h: 0.16, align: 'left' }),
    txt('dl-hab', `habituated ${F(m.hab, 4)}`, [GPOS[0] - 0.8, GPOS[1] + GSZ[1] / 2 + 0.72, GPOS[2] + 0.08], { h: 0.17, ink: 'gold', align: 'left' }),
  ];
}
const dialSet = set('dl', () => holdLayout(START));

// ================================================ balance and coda: tap and leak in balance ===================================
function balanceSet(id) {
  return set(id, (l) => {
    const c = lawCistern(`${id}-c`, -3.7, V.EQ * SY, { t: l, flow: 1, leak: 1, ring: V.EQ * SY, ticks: [{ lev: V.EQ * SY, say: 'in = out', ink: 'gold' }] });
    const gr = graph(`${id}-gr`, [0.15, -0.5, -0.2], [2.0, 1.1], [0, 2.5], [0, 2.2], [{ fn: (t) => V.xLaw(t) }, { fn: (t) => V.xLaw(t, { ...V.LAW, x0: 3.6 }) }], { dots: [] });
    return [
      floor(`${id}-floor`), ...c.pieces, ...gr.pieces,
      txt(`${id}-w0`, 'from below and from above', [-1.05, 0.55, -0.1], { h: 0.17, ink: 'chalk', align: 'left' }),
      txt(`${id}-w1`, 'tap and leak in balance', [-4.6, TOP + 2.55, 0.2], { h: 0.19, ink: 'gold', align: 'left' }),
    ];
  });
}

export const SETS2 = { theatre: theatreSet, crowds: crowdsSet, wheel: wheelSet, step: stepSet, dial: dialSet, balance: balanceSet('bl'), coda: balanceSet('cd') };
export { GPOS, GSZ, yAt };
