/**
 * Film rf06 (book cmrbf): its last seven scenes as sets for the shared dive kit (choice, pattern, tray, shunt, light, ring,
 * coda). The two rods of ART's choice are as long as the stored patterns and tilted by their computed angles to the input's
 * ruler; every mercury column stands at the share or the shunting equilibrium computed by shunting.js; the hold's jars follow
 * the dials through the same equilibrium; the ring stands where motor.js's population vector puts it.
 */
import { set, lab, win, floor, txt, TOP, range, lerp, bench, rodShadow, BY, tray, jarX, totalX, levelY, TR, postRing, RG, pond, vecArrow, at, stoneAt, legend, pondFloor } from './rf06-kit.js';
import { figure } from './rf05-kit.js';
import { struck } from './rf02-kit.js';
import { slate as slateRows } from './rf02-sets.js';
/** rf02's derivation slate, its rows solid as their caption starts (the kit would wait about 2.2 s for the shot to settle). */
const slate = (...a) => slateRows(...a).map((p) => (p.kind === 'text' ? { ...p, delay: -1.9 } : p));
import { T4, T5 } from './rf06-sets.js';
import * as V from './rf06-values.js';

const F = V.fmt; const { L, R } = V;
const run = (l, a, b) => Math.min(1, Math.max(0, (l - a) / (b - a)));

// ================================================ choice: the longer rod wins, the angle does not ======================================
const CS = 0.62; const XA = -5.0; const XB = -2.75;
const ANG2 = Math.acos(L.cosine(V.S, V.Z2)); // 45°: z₂ against the input's ruler
const choiceSet = set('ac', (l) => {
  const ra = rodShadow('ac-a', XA, L.norm(V.S) * CS, L.norm(V.Z1) * CS, 0.0001, { light: l >= 4.4, gl: 120, gs: 200 });
  const rb = rodShadow('ac-b', XB, L.norm(V.S) * CS, L.norm(V.Z2) * CS, ANG2, { light: l >= 4.4, gl: 160 });
  const cos = l >= 12.6;
  return [
    floor('ac-floor'), ...bench('ac-bn', { x: -3.05, w: 4.9 }), ...ra.pieces, ...rb.pieces,
    txt('ac-na', 'z₁ = S = (1, 1, 0, 0)', [XA - 0.2, BY + 0.86, 0.6], { h: 0.14, align: 'left' }),
    txt('ac-nb', 'z₂ = (2, 2, 2, 2)', [XB + 0.2, rb.tip[1] + 0.22, 0.6], { h: 0.14, align: 'left' }),
    ...(l >= 8.4 ? [txt('ac-da', `S·z₁ = ${V.ART.t1}`, [XA - 0.2, BY + 0.62, 0.6], { h: 0.15, ink: cos ? 'chalk' : 'gold', align: 'left' }), txt('ac-db', `S·z₂ = ${V.ART.t2}`, [XB + 0.95, BY + 0.5, 0.6], { h: 0.15, ink: cos ? 'chalk' : 'gold', align: 'left' })] : []),
    ...(cos ? [txt('ac-ca', `cos ${V.ART.c1}`, [XA - 0.2, BY + 0.38, 0.6], { h: 0.15, ink: 'gold', align: 'left' }), txt('ac-cb', `cos ${V.ART.c2}`, [XB + 0.95, BY + 0.26, 0.6], { h: 0.15, ink: 'gold', align: 'left' })] : []),
    ...slate('ac-pf', l, T5, [[0, 'Tⱼ = S·zⱼ'], [1, 'S  = (1, 1, 0, 0)'], [1, 'z₁ = (1, 1, 0, 0)'], [1, 'z₂ = (2, 2, 2, 2)'], [2, `S·z₁ = ${V.ART.t1},  S·z₂ = ${V.ART.t2}`], [3, 'cos = S·z/(|S||z|)'], [3, `${V.ART.c1} against ${V.ART.c2}`], [4, `cos(I, 10I) = ${V.COS_10}`], [4, `dim ×0.1: cos ${V.DIMBR.cd}, dot ${V.DIMBR.dd}`], [4, `(10, 0, 10): cos ${V.DIMBR.cb}, dot ${V.DIMBR.db}`]], { h: 0.15 }),
  ];
}, (l) => [
  lab('long', 'the long rod casts the long shadow', [XB + 1.2, 0.05, 0.3], { tone: 'ember', size: 'xs', alpha: win(l, 8.8, 9.4, 12.2, 12.6) }),
]);

// ================================================ pattern: the list becomes columns ==================================================
const PT = V.P121.map((x) => 0.3 * x);
const patternSet = set('pt', (l) => [
  floor('pt-floor'), ...tray('pt-tr', PT),
  ...V.P121.map((x, i) => txt(`pt-n${i}`, String(x), [jarX(i) - 0.05, TOP + TR.H + 0.24, TR.Z + 0.3], { h: 0.18, ink: 'gold' })),
  txt('pt-say', 'the list (1, 2, 1) as mercury', [jarX(0) - 0.3, TOP + TR.H + 0.56, TR.Z + 0.3], { h: 0.16, align: 'left' }),
  ...slate('pt-pf', l, [0.4, 5.0], [[0, '(1, 2, 1): three heights'], [1, 'keep the shape, bound the size']], { h: 0.17 }),
]);

// ================================================ tray: shares that survive any pour ==============================================
const traySet = set('ty', (l) => {
  const empty = l >= 12.6; const ten = l >= 8.4 && !empty; const lev = empty ? [0, 0, 0] : V.SUM1;
  return [
    floor('ty-floor'), ...tray('ty-tr', lev, { brims: false }),
    ...(empty ? [] : V.SUM1.map((s, i) => txt(`ty-s${i}`, F(s, 2), [jarX(i) - 0.16, TOP + TR.H + 0.24, TR.Z + 0.35], { h: 0.15, ink: 'gold', align: 'left' }))),
    txt('ty-in', ten ? 'poured: (10, 20, 10)' : empty ? 'poured: (0, 0, 0)' : 'poured: (1, 2, 1)', [jarX(0) - 0.3, TOP + TR.H + 0.74, TR.Z + 0.3], { h: 0.16, align: 'left' }),
    ...(l >= 4.4 && !empty ? [txt('ty-l2', `unit length ${V.LEN1_S}`, [jarX(0) - 0.3, TOP + TR.H + 0.52, TR.Z + 0.3], { h: 0.14, align: 'left' })] : []),
    // 0/0 sits just behind the X, so it reads as struck out and can still be made out
    ...(empty ? [txt('ty-00', '0/0', [jarX(1) + 0.02, TOP + TR.H + 0.2, TR.Z + 0.3], { h: 0.2, ink: 'gold' }), ...struck('ty-x', [jarX(1) + 0.02, TOP + TR.H + 0.2, TR.Z + 0.42], 0.22).map((b) => ({ ...b, strikes: 'the zero vector has no direction, so 0/0 is struck out' }))] : []),
    ...slate('ty-pf', l, T4, [[0, `v/|v|₁ = ${V.SUM1_S}`], [1, `v/|v|₂ = ${V.LEN1_S}`], [2, 'wᵢ/wⱼ = (vᵢ/c)/(vⱼ/c) = vᵢ/vⱼ'], [2, '×10: the same shares'], [3, 'v = 0: 0/0, no direction']], { h: 0.16 }),
  ];
}, (l) => [
  lab('shares', 'each jar: a share of the whole', [jarX(2) + 0.45, -0.6, TR.Z + 0.3], { tone: 'gold', size: 'xs', alpha: win(l, 0.8, 1.4, 4.0, 4.4) }),
]);

// ================================================ shunt: the network divides by itself ==============================================
const shuntSet = set('sn', (l) => {
  const big = l >= 14.0; const e = big ? V.EQ10 : V.EQ1;
  return [
    floor('sn-floor'), ...tray('sn-tr', e.x, { total: e.total }),
    ...e.x.map((x, i) => txt(`sn-x${i}`, F(x, big ? 3 : 1), [jarX(i) - 0.2, TOP + TR.H + 0.24, TR.Z + 0.35], { h: 0.14, ink: 'gold', align: 'left' })),
    txt('sn-t', `total ${big ? V.SHUNT.f10 : V.SHUNT.total}`, [totalX(3) - 0.25, TOP + TR.H + 0.24, TR.Z + 0.35], { h: 0.15, ink: 'gold', align: 'left' }),
    txt('sn-B', 'ring: the ceiling B = 1', [jarX(0) - 0.3, TOP + TR.H + 0.74, TR.Z + 0.3], { h: 0.14, align: 'left' }),
    txt('sn-in', big ? 'inputs (10, 20, 10)' : 'inputs (1, 2, 1)', [jarX(0) - 0.3, TOP + TR.H + 0.52, TR.Z + 0.3], { h: 0.15, align: 'left' }),
    ...slate('sn-pf', l, T5, [[0, 'xᵢ′ = −A xᵢ + (B − xᵢ) Iᵢ'], [0, '        − xᵢ Σₖ≠ᵢ Iₖ'], [1, '0 = −A xᵢ + B Iᵢ − xᵢ I'], [1, 'xᵢ (A + I) = B Iᵢ'], [2, 'xᵢ = θᵢ · B I/(A + I)'], [3, `${V.SHUNT.x}, total ${V.SHUNT.total}`], [3, `×10: factor ${V.SHUNT.f10} < B`], [4, 'I = 0 ⇒ x = 0: no 0/0'], [4, `I = 4,000,000: ${V.SHUNT.big}`]], { h: 0.15 }),
  ];
}, (l) => [
  lab('brim', 'the total climbs toward the brim, never past it', [totalX(3) + 0.1, 1.45, TR.Z + 0.4], { tone: 'gold', size: 'xs', alpha: win(l, 13.0, 13.6, 16.4, 16.8) }),
]);

// ================================================ light: the hold, Keep the pattern, change the light ===================================
export const START = Object.freeze({ I1: 1, I2: 1, I3: 1, k: 1 });
export const DIALS = Object.freeze([
  Object.freeze({ id: 'I1', label: 'input 1', min: 0, max: 5, step: 0.5 }),
  Object.freeze({ id: 'I2', label: 'input 2', min: 0, max: 5, step: 0.5 }),
  Object.freeze({ id: 'I3', label: 'input 3', min: 0, max: 5, step: 0.5 }),
  Object.freeze({ id: 'k', label: 'brightness ×', min: 1, max: 1000, step: 1 }),
]);
const readDial = (s, id) => { const d = DIALS.find((x) => x.id === id); const v = Math.round(((s[id] ?? START[id]) - d.min) / d.step) * d.step + d.min; return Math.min(d.max, Math.max(d.min, Math.round(v * 100) / 100)); };
function readings(state) {
  const I = ['I1', 'I2', 'I3'].map((id) => readDial(state, id)); const k = readDial(state, 'k');
  const at1 = V.holdState(I, 1); const at1000 = V.holdState(I, 1000); const now = V.holdState(I, k);
  const live = I.some((x) => x > 0); const first = live ? R.firstBrightness(I, V.AB, 0.95) : null;
  return { I, k, now, c1: at1.cos, c1000: at1000.cos, first, live };
}
export function judge(state) {
  const m = readings(state); const keeps = m.live && m.c1 >= 0.99 && m.c1000 >= 0.99;
  if (keeps && m.k === m.first) return { won: true, say: `Done: cosine ${F(m.c1, 3)} at ×1 and ×1000; ×${m.k} is the first brightness past 0.95 (total ${F(m.now.e.total, 3)}).` };
  if (!keeps) return { won: false, say: m.live ? `Cosine ${F(m.c1, 3)}: set the inputs closer to that pattern.` : 'All inputs are zero: nothing to share.' };
  return { won: false, say: m.now.e.total > 0.95 ? `The total ${F(m.now.e.total, 3)} is past 0.95: try a smaller brightness.` : `The total ${F(m.now.e.total, 3)} is below 0.95: try a larger brightness.` };
}
export const readout = (state) => { const m = readings(state); return `shares ${m.now.e.theta.map((x) => F(x, 2)).join(', ')}; total ${F(m.now.e.total, 4)} of B`; };
/** The parts the dials move: three columns at the shunting equilibrium of k I and the total jar, with their readings. */
export function holdLayout(state) {
  const m = readings(state); const e = m.now.e;
  return [
    floor('lt-floor'), ...tray('lt-tr', e.x, { total: e.total }),
    ...e.x.map((x, i) => txt(`lt-x${i}`, F(x, 3), [jarX(i) - 0.22, TOP + TR.H + 0.24, TR.Z + 0.35], { h: 0.14, ink: 'gold', align: 'left' })),
    txt('lt-t', F(e.total, 4), [totalX(3) - 0.25, TOP + TR.H + 0.24, TR.Z + 0.35], { h: 0.15, ink: 'gold', align: 'left' }),
    txt('lt-k', `inputs ${V.vec(m.I, 1)} × ${m.k}`, [jarX(0) - 0.3, TOP + TR.H + 0.78, TR.Z + 0.3], { h: 0.15, align: 'left' }),
    txt('lt-c', `cosine with (2, 1, 3): ${F(m.c1, 3)}`, [jarX(0) - 0.3, TOP + TR.H + 0.54, TR.Z + 0.3], { h: 0.15, align: 'left' }),
  ];
}
const lightSet = set('lt', () => holdLayout(START));

// ================================================ ring: the dives ahead ===========================================================
const ringSet = set('rg', (l) => [
  floor('rg-floor'), ...postRing('rg-pr', V.PREFS8, V.RATES8, [V.PV8.x, V.PV8.y]),
  txt('rg-t', `ring at ${V.PV8_S.a}°: the movement`, [RG.X - 1.5, TOP + 0.25, RG.Z + RG.R + 0.55], { h: 0.15, ink: 'gold', align: 'left' }),
  ...slate('rg-pf', l, T5, [[0, 'p = (u·d/d·d) d'], [1, 'a slit sees v·n only'], [2, 'two slits: one crossing'], [3, 'P = Σ rᵢ eᵢ'], [4, 'u ∧ v = min, entry by entry']], { h: 0.17 }),
], (l) => [
  lab('ropes', 'each rope pulls as hard as its cell fires', [RG.X + 1.0, -1.0, RG.Z + 1.1], { tone: 'light', size: 'xs', alpha: win(l, 13.0, 13.6, 16.4, 16.8) }),
]);

// ================================================ coda: the walk again ================================================================
const codaSet = set('cd', () => [
  pondFloor('cd-floor'), ...pond('cd-pd'), stoneAt('cd-s0', 0, 0), stoneAt('cd-s1', V.SUM[0], V.SUM[1], { tint: '#d9c48a' }),
  ...vecArrow('cd-u', V.U), ...vecArrow('cd-v', V.VV, V.U[0], V.U[1]), ...vecArrow('cd-s', V.SUM, 0, 0, { material: 'gold', y: 0.18 }),
  figure('cd-walker', at(V.SUM[0], V.SUM[1], 0.085)),
  legend('cd-w', 'direction: pattern; length: the light', 0, 0),
]);
void range; void lerp; void run;

export const SETS2 = { choice: choiceSet, pattern: patternSet, tray: traySet, shunt: shuntSet, light: lightSet, ring: ringSet, coda: codaSet };
