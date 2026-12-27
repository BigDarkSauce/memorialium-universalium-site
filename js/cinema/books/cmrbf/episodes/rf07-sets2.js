/**
 * Film rf07 (book cmrbf): its last seven scenes as sets for the shared dive kit (solve, inverse, needles, turning, modes,
 * pour, coda). The equations are red threads along their computed lines with a brass pin where solve2 puts the crossing;
 * the sheet goes out by Q and back by the computed Q⁻¹; every needle is the image of a straight needle under the map, gold
 * where the map does not turn it; the hold's jars stand at the outputs of the on-centre off-surround matrix (matVec).
 */
import { set, lab, win, floor, txt, TOP, go, board, BZ, P, sheet, leaf, needles, lineOn, restTray, JR, boardTop } from './rf07-kit.js';
import { FL } from './rf07-kit.js';
import { struck } from './rf02-kit.js';
import { slate, T4, T5, above } from './rf07-sets.js';
import * as V from './rf07-values.js';

const { L, R } = V; const I = V.I2; const F = V.fmt;
const pin = (id, pl, p) => ({ id, kind: 'spheres', float: FL, material: 'brass', channel: 2, points: [P(pl, p, 0.035)], radius: 0.05, g: 30 });

// ================================================ solve: two threads, one crossing ================================================
const PV = { ox: -3.5, oy: -1.18, u: 0.42 }; const LO = [-2, -1]; const HI = [4, 4];
const solveSet = set('sv', (l) => {
  const par = l >= 8.4;
  return [
    floor('sv-floor'), ...board('sv-bd', -3.1, 3.0),
    ...sheet('sv-sh', PV, I, LO, HI, { pins: false }),
    ...(par ? [...lineOn('sv-p1', PV, V.PAR_LINES[0], LO, HI), ...lineOn('sv-p2', PV, V.PAR_LINES[1], LO, HI, { tint: '#d98a3a' })]
      : [...lineOn('sv-l1', PV, V.LINES[0], LO, HI), ...lineOn('sv-l2', PV, V.LINES[1], LO, HI, { tint: '#d98a3a' })]),
    ...(!par && l >= 4.4 ? [pin('sv-pin', PV, V.SOL)] : []),
    above('sv-a', par ? 'x₁ + 2x₂ = 1' : '2x₁ + x₂ = 5', -4.55), above('sv-b', par ? '2x₁ + 4x₂ = 0' : 'x₁ + 3x₂ = 10', -4.55, 1, { ink: 'chalk' }),
    ...(!par && l >= 4.4 ? [above('sv-x', `cross at ${V.SOLVE.x}`, -4.55, 2)] : []),
    ...(par ? [above('sv-n', `det ${V.DET.flat}: no crossing`, -4.55, 2)] : []),
    ...slate('sv-pf', l, T4, [[0, '2x₁ +  x₂ = 5'], [0, ' x₁ + 3x₂ = 10'], [1, '(1 − 6) x₂ = 5 − 20'], [1, `x₂ = ${V.SOLVE.x2},  x₁ = 10 − 9 = ${V.SOLVE.x1}`], [1, `det = ${V.SOLVE.det}: one crossing`], [2, 'x₁ + 2x₂ = 1,  2x₁ + 4x₂ = 0'], [2, `det = ${V.DET.flat}: ${V.PARALLEL}`], [3, `normals ±45°: det ${V.DET_IOC}`], [3, 'parallel normals: det 0']], { h: 0.15 }),
  ];
});

// ================================================ inverse: carrying the sheet back ================================================
const PI_ = { ox: -3.9, oy: -1.05, u: 0.38 };
const invM = (l) => (l < 4.4 ? I : l < 8.4 ? L.matMul(R.lerpM(I, V.QINV, go(l, 6.6)), R.lerpM(I, V.Q, go(l, 4.6))) : l < 12.6 ? R.lerpM(I, V.FLAT, go(l, 8.7)) : I);
const BEADS = [[1, 0], [-1, 1]]; // two inputs the flat map sends to one output
const inverseSet = set('iv', (l) => {
  const M = invM(l); const near = l >= 12.6; const c = l < 14.6 ? 2.0001 : 2.0002; const sol = L.solve2(V.NEAR, [2, c]);
  const say = l < 4.4 ? 'M⁻¹ undoes M' : l < 8.4 ? (l < 6.6 ? 'out by Q' : 'back by Q⁻¹') : l < 12.6 ? 'flat: two beads, one place' : l < 16.8 ? `det ${V.NEAR_S.det}: the pin jumps` : 'not linear, yet invertible';
  return [
    floor('iv-floor'), ...board('iv-bd', -3.35, 2.9),
    ...(near || l >= 16.8 ? sheet('iv-sn', PI_, I, [-0.5, -0.5], [2.5, 2.5], { pins: false }) : sheet('iv-sh', PI_, M, [-0.5, -0.5], [1.5, 1.5])),
    ...(l >= 8.4 && l < 12.6 ? [{ id: 'iv-beads', float: FL, kind: 'spheres', material: 'gold', channel: 2, points: BEADS.map((p) => P(PI_, L.matVec(M, p), 0.035)), radius: 0.05, g: 40 }] : []),
    ...(near && l < 16.8 ? [...lineOn('iv-l1', PI_, V.NEAR_LINES(c)[0], [-0.5, -0.5], [2.5, 2.5]), ...lineOn('iv-l2', PI_, V.NEAR_LINES(c)[1], [-0.5, -0.5], [2.5, 2.5], { tint: '#d98a3a' }), pin('iv-pin', PI_, sol)] : []),
    above('iv-say', say, -4.75),
    ...(near && l < 16.8 ? [above('iv-sol', `(2, ${c === 2.0001 ? '2.0001' : '2.0002'}) → ${V.vec(sol)}`, -4.75, 1, { ink: 'chalk' })] : []),
    ...(l >= 16.8 ? [above('iv-sh2', `X = ${V.RECOVER.X} ⇒ I = ${V.RECOVER.I}, back to ${V.RECOVER.back}`, -4.75, 1, { ink: 'chalk', h: 0.13 })] : []),
    ...slate('iv-pf', l, T5, [[0, 'M⁻¹ = (1/det) [[d, −b], [−c, a]]'], [0, 'M M⁻¹ = I  when det ≠ 0'], [1, 'Q⁻¹ = [[0.6667, −0.3333],'], [1, '       [−0.3333, 0.6667]]'], [1, `Q Q⁻¹ − I: ${V.INV.back}`], [2, 'det 0: M v = 0 for some v ≠ 0'], [3, `det ${V.NEAR_S.det}: ${V.NEAR_S.a} → ${V.NEAR_S.b}`], [4, 'X = B I/(A + I)'], [4, `⇒ I = A X/(B − X) = ${V.RECOVER.I}`]], { h: 0.15 }),
  ];
});

// ================================================ needles: needles that do not turn ================================================
export const PN = { ox: -3.0, oy: -0.5, u: 0.33 }; const BOX = [[-1.2, -1.2], [1.2, 1.2]];
export const needleBoard = (id, M, ghost, o = {}) => [
  ...board(`${id}-bd`, o.cx ?? -3.0, 2.9),
  ...sheet(`${id}-sh`, PN, M, BOX[0], BOX[1], { pins: false }),
  ...needles(`${id}-nd`, PN, M, V.NEEDLES, 0.35, 1.1, { ghost }).pieces,
];
const needlesSet = set('nd', (l) => {
  const M = l < 12.6 ? I : R.lerpM(I, V.Q, go(l, 12.9));
  return [
    floor('nd-floor'), ...needleBoard('nd', M, l >= 12.6 ? 0.7 : 0),
    above('nd-say', l < 12.6 ? 'twelve needles, 15° apart' : 'stretched by Q = [[2, 1], [1, 2]]', -4.35),
    ...(l >= 16.8 ? [above('nd-k', `(1, 1) ×${V.EIG.l1},  (1, −1) ×${V.EIG.l2}`, -4.35, 1)] : []),
    ...slate('nd-pf', l, T5, [[0, 'M v = λ v,  v ≠ 0'], [1, '(M − λI) v = 0'], [1, '⇒ det(M − λI) = 0'], [2, '(a − λ)(d − λ) − bc'], [2, ' = λ² − (a + d)λ + (ad − bc)'], [3, `Q: λ² − ${V.EIG.tr}λ + ${V.EIG.det} = (λ − 3)(λ − 1)`], [4, `Q(1, 1) = ${V.EIG.q11}`], [4, `Q(1, −1) = ${V.EIG.q1m}`]], { h: 0.15 }),
  ];
}, (l) => [
  lab('ghost', 'chalk: where each needle pointed', [-3.0, -1.78, 0.6], { tone: 'light', size: 'xs', alpha: win(l, 14.6, 15.2, 16.4, 16.8) }),
]);

// ================================================ turning: turns, spirals and a lone needle ======================================
const turnM = (l) => {
  if (l < 8.4) return R.rot((Math.PI / 2) * go(l, 0.9));
  if (l < 12.6) { const u = go(l, 8.7); return L.matMul([[1 - 0.1 * u, 0], [0, 1 - 0.1 * u]], R.rot(Math.PI / 2 + (Math.PI / 6 - Math.PI / 2) * u)); }
  return R.lerpM(V.SPIRAL, V.SHEAR, go(l, 12.9));
};
const turningSet = set('tn', (l) => {
  const say = l < 8.4 ? 'quarter turn: every needle turns' : l < 12.6 ? '×0.9 and a 30° turn: none stays' : 'shear: only the x axis stays';
  return [
    floor('tn-floor'), ...needleBoard('tn', turnM(l), 0.7),
    above('tn-say', say, -4.35),
    ...(l >= 14.2 ? struck('tn-x', P(PN, [0, 1.0], 0.045), 0.05) : []),
    ...slate('tn-pf', l, T5, [[0, 'R: λ² + 1 = 0,  λ = ±i'], [1, `disc = 0² − 4 × 1 = ${V.EROT.disc} < 0`], [2, `0.9 × turn 30°: ${V.ESP.re} ± ${V.ESP.im}i`], [2, `|λ| = ${V.ESP.size}, angle ${V.ESP.ang}°`], [3, 'S: (λ − 1)² = 0,  λ = 1, 1'], [3, '(S − I) v = 0 ⇒ v₂ = 0 only'], [4, 'distinct · complex · repeated'], [4, 'node · focus · degenerate node']], { h: 0.15 }),
  ];
}, (l) => [
  lab('lone', 'a double root, one direction', [-3.0, -1.78, 0.6], { tone: 'gold', size: 'xs', alpha: win(l, 14.6, 15.2, 16.4, 16.8) }),
]);

// ================================================ modes: from needles to jars ======================================================
const modesSet = set('md', (l) => [
  floor('md-floor'), ...needleBoard('md', V.Q, 0.5),
  ...restTray('md-tr', -1.15, 0.5, l >= 4.6 ? V.POUR3.out : [0, 0, 0]),
  above('md-a', 'one map, applied again and again', -4.35),
  ...(l >= 4.6 ? [above('md-b', l >= 8.8 ? 'jars that push and pull' : `W (1, 2, 1) = ${V.MODES.p121}`, -4.35, 1, { ink: 'chalk' })] : []),
]);

// ================================================ pour: the hold, Silence the even pour ==========================================
export const START = Object.freeze({ n: 3, a: 1, b: 0.2 });
export const DIALS = Object.freeze([
  Object.freeze({ id: 'n', label: 'jars n', min: 2, max: 10, step: 1 }),
  Object.freeze({ id: 'a', label: 'self a', min: 0, max: 3, step: 0.1 }),
  Object.freeze({ id: 'b', label: 'each other b', min: 0, max: 1, step: 0.05 }),
]);
const readDial = (s, id) => { const d = DIALS.find((x) => x.id === id); const v = Math.round(((s[id] ?? START[id]) - d.min) / d.step) * d.step + d.min; return Math.min(d.max, Math.max(d.min, Math.round(v * 100) / 100)); };
function readings(state) {
  const n = readDial(state, 'n'); const a = readDial(state, 'a'); const b = readDial(state, 'b');
  const p = V.pour(n, a, b); return { n, a, b, ...p, flat: Math.abs(p.uni) < 1e-9, grows: p.gain > 1 + 1e-9 };
}
export function judge(state) {
  const m = readings(state);
  if (m.flat && m.grows) return { won: true, say: `Done: a = ${F(m.a, 2)} = (n − 1) b with n = ${m.n}: the even pour stays flat, and the pattern's differences grow ×${F(m.gain, 2)}.` };
  if (!m.flat) return { won: false, say: `The even pour leaves each jar at ${F(m.uni, 2)}: make a equal (n − 1) b = ${F((m.n - 1) * m.b, 2)}.` };
  return { won: false, say: `Flat, but the differences change ×${F(m.gain, 2)}: make a + b larger than 1.` };
}
export const readout = (state) => { const m = readings(state); return `even pour: each jar ${F(m.uni, 2)}; pattern differences ×${F(m.gain, 2)}; flat when a = (n − 1) b = ${F((m.n - 1) * m.b, 2)}.`; };
const XE = -5.2; const XP = -2.15; const WT = 1.75; const TT = TOP + JR.H + 0.3;
/** The parts the dials move: the even pour's jars and the pattern pour's jars at W's outputs, with their readings. */
export function holdLayout(state) {
  const m = readings(state); const dx = WT / (m.n - 1);
  return [
    floor('pr-floor'),
    ...restTray('pr-e', XE, dx, m.even), ...restTray('pr-p', XP, dx, m.out),
    txt('pr-et', 'even pour (1, 1, …)', [XE - 0.1, TT + 0.22, 0.3], { h: 0.14, align: 'left' }),
    txt('pr-ev', `each jar ${F(m.uni, 2)}`, [XE - 0.1, TT, 0.3], { h: 0.15, ink: 'gold', align: 'left' }),
    txt('pr-pt', 'pattern (1, 2, 1, …)', [XP - 0.1, TT + 0.22, 0.3], { h: 0.14, align: 'left' }),
    txt('pr-pv', `differences 1 → ${F(m.spreadOut, 2)}`, [XP - 0.1, TT, 0.3], { h: 0.15, ink: 'gold', align: 'left' }),
  ];
}
const pourSet = set('pr', () => holdLayout(START));

// ================================================ coda: what the needles say ======================================================
const codaSet = set('cd', () => [
  floor('cd-floor'), ...needleBoard('cd', V.Q, 0.6),
  above('cd-say', 'the needles that do not turn', -4.35),
]);
void boardTop; void BZ; void leaf;

export const SETS2 = { solve: solveSet, inverse: inverseSet, needles: needlesSet, turning: turningSet, modes: modesSet, pour: pourSet, coda: codaSet };
