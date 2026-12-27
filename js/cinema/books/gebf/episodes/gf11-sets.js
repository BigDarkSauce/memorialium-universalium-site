/**
 * Film gf11 (book gebf): the first six scenes as sets for the shared dive kit (rope, copies, schema, recursion, derive-1,
 * derive-2). Every trace is peano.recursionTrace, every derivation geb/tnt-derive checked by checkDerivation (./gf11-values.js).
 */
import { set, lab, win, floor, proof, inksFor, txt, GROUND, clamp01, ease, lerp, SLATE, plaque, mill, race, bench, BENCH_Y, lamp, domino, numeral, kerb, floorRope, guardRope, coil, block, tray, counters, tablet, smallTablet } from './gf11-kit.js';
import * as V from './gf11-values.js';

const range = (n) => Array.from({ length: n }, (_, k) => k);
const DX = (k) => -4.6 + 0.6 * k;

// ================================================ rope ===================================================================
const ROPEL = ['a Peano system: N, 0, S', 'P1  Sx = Sy → x = y', 'P2  Sx ≠ 0', 'P3  0 ∈ X, and x ∈ X → Sx ∈ X', '      ⇒ X = N', 'dominoes: N', 'rope: a set X', 'a rule, not a push'];
const ropeSet = set('rp', (l) => {
  const tilt = l < 16.6 ? 0 : 0.3 * ease((l - 16.6) / 0.8);
  return [
    floor('rp-floor'),
    ...range(6).map((k) => domino(`rpd${k}`, DX(k), 0, k === 0 ? tilt : 0)),
    ...kerb('rpk', -4.95, -1.35, 0.6, range(6).map((k) => [DX(k), numeral(k), k === 0 ? 'gold' : 'chalk']), { h: 0.13 }),
    ...guardRope('rpg', -4.95, -1.35, -0.45, 0.4, 0.5, { from: 3 }),
    ...proof('rp-pf', SLATE, ROPEL, { h: 0.15, froms: [0, 1, 1, 2, 2, 3, 3, 4], inks: inksFor(l, [0.4, 4.4, 8.4, 12.4, 16.4], [0, 1, 1, 2, 2, 3, 3, 4]) }),
  ];
}, (l) => [
  lab('push', 'numbers do not fall: the step is a rule', [-3.0, GROUND + 1.65, 0.3], { tone: 'ember', size: 'xs', alpha: win(l, 17.0, 17.6) }),
]);

// ================================================ copies =================================================================
const AX = (k) => -4.75 + 0.5 * k; const BX = (k) => -2.35 + 0.5 * k;
const top = (x) => [x - 0.0, GROUND + 1.07, 0];
const arc = (a, b) => range(13).map((j) => { const u = j / 12; return [lerp(a[0], b[0], u), a[1] + 0.02 + 0.55 * Math.sin(Math.PI * u), 0]; });
const COPIESL = ['f(0) = 0′', 'f(Sn) = S′f(n)', 'one-to-one: by induction', 'onto: f(N) holds 0′,', '  closed under S′', 'so an isomorphism', 'no P2: S0 = 0, a loop', 'no P3: extra loops'];
const copies = set('cp', (l) => [
  floor('cp-floor'),
  ...range(4).map((k) => domino(`cpa${k}`, AX(k), 0)),
  ...range(4).map((k) => domino(`cpb${k}`, BX(k), 0, 0, { tint: '#c9a24a' })),
  ...kerb('cpka', -4.95, -3.05, 0.6, range(3).map((k) => [AX(k), numeral(k)]), { h: 0.12 }),
  ...kerb('cpkb', -2.55, -0.65, 0.6, [[BX(0), '0′'], [BX(1), 'S′0′'], [BX(2), 'S′S′0′']], { h: 0.12 }),
  { id: 'cp-f', kind: 'tubes', material: 'thread', channel: 2, tint: '#d9b46a', paths: range(4).map((k) => arc(top(AX(k)), top(BX(k)))), thick: 0.016, g: 160, from: 1, float: 'threads drawn from each stone to its copy' },
  domino('cpl', -0.15, 0, 0, { from: 3 }),
  floorRope('cpl', -0.4, 0.1, -0.34, 0.34, { from: 3 }),
  ...kerb('cp-pl', -0.6, 0.3, 0.6, [[-0.15, 'S0 = 0']], { h: 0.12, ink: 'rust', from: 3 }),
  ...proof('cp-pf', SLATE, COPIESL, { h: 0.15, froms: [1, 1, 2, 2, 2, 2, 3, 3], inks: inksFor(l, [4.4, 8.4, 12.4], [0, 0, 1, 1, 1, 1, 2, 2]) }),
], (l) => [
  lab('f', 'threads: each domino to its copy', [-2.6, GROUND + 1.85, 0.3], { tone: 'gold', size: 'xs', alpha: win(l, 5.0, 5.6, 8.0, 8.4) }),
]);

// ================================================ schema =================================================================
const SCHEMAL = ['second order: any set X', 'first order: a formula φ', 'φ(0) ∧ ∀x (φ(x) → φ(Sx))', '  → ∀x φ(x)', 'one axiom per formula:', '  infinitely many,', '  each checkable', 'formulas: countably many', 'sets: uncountably many'];
const schema = set('sc', (l) => [
  floor('sc-floor'),
  coil('sch', -3.9, GROUND, 0.2, 0.75, 10, 0.055, { g: 360 }),
  block('scs', -1.5, 0.2, 1.0, 0.35, 0.8),
  coil('scs', -1.5, GROUND + 0.35, 0.2, 0.34, 4, 0.0, { tint: '#e0c07a', from: 1 }),
  ...kerb('sc-ph', -4.8, -3.0, 1.1, [[-3.9, 'every rope: every set']], { h: 0.13 }),
  ...kerb('sc-ps', -2.4, -0.6, 1.1, [[-1.5, 'formula ropes only']], { h: 0.13, ink: 'gold', from: 1 }),
  ...proof('sc-pf', SLATE, SCHEMAL, { h: 0.15, froms: [0, 0, 1, 1, 2, 2, 2, 3, 3], inks: inksFor(l, [0.4, 4.4, 8.4, 12.4], [0, 0, 1, 1, 2, 2, 2, 3, 3]) }),
], (l) => [
  lab('gap', 'most sets get no rope', [-2.8, GROUND + 1.75, 0.3], { tone: 'ember', size: 'xs', alpha: win(l, 13.0, 13.6) }),
]);

// ================================================ recursion ==============================================================
const LT = -3.9; const RT = -1.6; const TW = 1.7;
const slotL = (i) => [LT - 0.62 + 0.31 * i, 0]; const slotR = (i) => [RT - 0.62 + 0.31 * i, 0]; const slotF = (i) => [-3.05 + 0.32 * i, 0.62];
/** Where each counter is at time l: a moves to b while the trace takes its steps (one S out of b's tray per step), then the base step. */
function counterPts(l) {
  const a = V.ADD.a; const b = V.ADD.b; const pts = range(a).map(slotL);
  for (let i = 0; i < b; i += 1) {
    const out = b - 1 - i; const t0 = 4.8 + out; const u = ease((l - t0) / 0.7); const v = ease((l - 7.9) / 0.9);
    const p = [lerp(slotR(i)[0], slotF(out)[0], u), lerp(slotR(i)[1], slotF(out)[1], u)];
    const q = slotL(a + out);
    pts.push([lerp(p[0], q[0], v), lerp(p[1], q[1], v)]);
  }
  return pts;
}
const RECL = [...V.ADD.lines.map((s, i) => `${i ? '= ' : '  '}${s}`), `a+Sb=S(a+b): used ${V.ADD.recursive} times`, `a+0=a: used ${V.ADD.base === 1 ? 'once' : `${V.ADD.base} times`}`, '2·3 = ((2·0 + 2) + 2) + 2', `  ${V.MUL.calls.length} calls of +: ${V.MUL.value}`, 'powers: definable (episode eighteen)'];
const recursion = set('rc', (l) => [
  floor('rc-floor'),
  ...tray('rct0', LT, 0, TW), ...tray('rct1', RT, 0, TW),
  counters('rc-n', counterPts(l)),
  ...kerb('rc-pa', LT - 0.6, LT + 0.6, 0.95, [[LT, 'a = SS0']], { h: 0.12, H: 0.14 }),
  ...kerb('rc-pb', RT - 0.6, RT + 0.6, 0.95, [[RT, 'b = SSS0']], { h: 0.12, H: 0.14 }),
  ...kerb('rc-ps', -3.3, -2.1, 1.25, [[-2.7, 'S taken out']], { h: 0.12, H: 0.14, ink: 'gold', from: 1, to: 2 }),
  ...proof('rc-pf', SLATE, RECL, { h: 0.15, froms: [0, 1, 1, 1, 1, 1, 1, 2, 2, 3], inks: inksFor(l, [0.4, 4.4, 8.4, 12.4], [0, 1, 1, 1, 1, 1, 1, 2, 2, 3]) }),
], (l) => [
  lab('s', 'each step moves one S outside', [-2.8, GROUND + 1.25, 0.3], { tone: 'gold', size: 'xs', alpha: win(l, 5.0, 5.6, 8.0, 8.4) }),
]);

// ================================================ the mill and its tablet ================================================
const MX = -4.3; const MR = 0.6;
/** The trip hammer rises between stamps and falls on each beat's time + 1. */
const liftAt = (l, beats) => { const k = beats.filter((t) => l >= t).length; if (!k) return 0.8; const u = (l - beats[k - 1]) / 1.2; return u < 1 ? 0.8 * (1 - Math.sin(Math.PI * u)) : 0.8; };
const millPieces = (id, l, beats, lift) => { const M = mill(`${id}m`, MX, MR, l * 0.5, lift ?? liftAt(l, beats)); return [...M.pieces, race(`${id}-race`, MX, MR, l, { g: 300 })]; };
const TAB = [3.0, 0, -0.2];
const tabAt = (lines, h) => [TAB[0], GROUND + 0.42 + (lines.length * h * 1.5 + 0.34) / 2, TAB[2]];

// ================================================ derive-1 ===============================================================
const ZPL = V.ZP_SHOWN.map((x) => {
  const depth = x.n >= 4 && x.n <= 9 ? 1 : 0; const f = x.f === '[' ? '[ assume' : x.f === ']' ? '] discharge' : x.f;
  return `${String(x.n).padStart(2)} ${'  '.repeat(depth)}${f}`;
});
const ZP_LIGHT = V.ZP_SHOWN.map((x) => (x.n >= 12 && x.n <= 13 ? 1 : x.n <= 11 ? 2 : 3));
const derive1 = set('d1', (l) => [
  floor('d1-floor'),
  ...millPieces('d1', l, [4.4, 8.4, 12.4]),
  ...lamp('d1l', [-0.9, 0, 0.75], l >= 12.4, { height: 0.6, fire: 160 }).pieces,
  ...tablet('d1t', tabAt(ZPL, 0.13), ZPL, { h: 0.13, inks: inksFor(l, [0.4, 4.4, 8.4, 12.4, 16.4], ZP_LIGHT) }),
], (l) => [
  lab('right', 'the axioms recur on the right: a + Sb', [-2.6, GROUND + 2.25, 0.3], { tone: 'light', size: 'xs', alpha: win(l, 1.0, 1.6, 4.0, 4.4) }),
  lab('check', 'the mill checks; it does not invent', [-2.6, GROUND + 2.25, 0.3], { tone: 'ember', size: 'xs', alpha: win(l, 17.0, 17.6) }),
]);

// ================================================ derive-2 ===============================================================
const cm = (n) => V.CM[n - 1].f;
const [S67a, S67b] = cm(V.CAD.step).split('⊃');
const CML = [`${V.CAD.zero} ${cm(V.CAD.zero)}`, '     lemma 1', `${V.CAD.lemma} ${cm(V.CAD.lemma)}`, '     lemma 2: on c', `${V.CAD.base} ${cm(V.CAD.base)}`, '     base, from lemma 1', `${V.CAD.step} ${S67a}⊃`, `     ${S67b}`, '     step, uses lemma 2', `${V.CAD.end} ${cm(V.CAD.end)}`, `checked: ${V.CM.length} lines, ${V.CM_FAULTS.length ? `${V.CM_FAULTS.length} faults` : 'no fault'}`];
const CM_LIGHT = [1, 1, 1, 1, 2, 2, 2, 2, 2, 3, 3];
const derive2 = set('d2', (l) => [
  floor('d2-floor'),
  ...millPieces('d2', l, [4.4, 8.4, 12.4, 16.4]),
  ...bench('d2bench', -1.2, 0.7, BENCH_Y, { z: 0.1, d: 0.7 }),
  ...smallTablet('d2s1', -0.75, BENCH_Y, 0.1, l >= 4.4 && l < 8.4),
  ...smallTablet('d2s2', 0.25, BENCH_Y, 0.1, l >= 8.4 && l < 12.4),
  ...plaque('d2-p1', -0.75, ['lemma 1', '0+a=a'], { z: 0.8, h: 0.11 }),
  ...plaque('d2-p2', 0.25, ['lemma 2', 'd+Sc=Sd+c'], { z: 0.8, h: 0.11 }),
  ...lamp('d2l', [-4.9, 0, 0.8], l >= 12.4, { height: 0.6, fire: 160 }).pieces,
  ...tablet('d2t', tabAt(CML, 0.13), CML, { h: 0.13, inks: inksFor(l, [0.4, 4.4, 8.4, 12.4, 16.4], CM_LIGHT) }),
], (l) => [
  lab('person', 'a person chose the lemmas', [-0.25, GROUND + 1.55, 0.3], { tone: 'ember', size: 'xs', alpha: win(l, 17.0, 17.6) }),
]);

export const SETS1 = { rope: ropeSet, copies, schema, recursion, 'derive-1': derive1, 'derive-2': derive2 };
export { millPieces, tabAt, MX, MR };
