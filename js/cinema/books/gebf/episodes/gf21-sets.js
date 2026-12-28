/**
 * Film gf21 (book gebf): its scenes as sets for the shared dive kit. Every line, count and verdict is computed
 * (./gf21-values.js): the slates' formulas are lines our checker passed (gf21-cinema.checkDerivation), the frame counts come
 * from gl.js. The strongbox is □; slips standing in it are sentences T proves; the seal is Con(T); the rope bridge is Löb's.
 */
import { postedPlaque, set, lab, win, floor, txt, GROUND, kerb, plaque, clamp01, ease, range, lerp, proof, inksFor, SLATE, backWall, table, TBL, boxAt, strongbox, slip, lift, bridge, sign, walker, BR, deckAt, terraces, stair, TER, tower, TOW, RUST } from './gf21-kit.js';
import { shotAt } from './gf18-sets.js';
import { T6, T5, T7 } from './gf21-play.js';
import * as V from './gf21-values.js';

/** The room: the floor only (a back wall filling a close view cost a third of the frame rate on the owner's GPU). */
const ROOM = (id) => [floor(`${id}-floor`)];
/** A plaque on an iron post standing on the table top at its back edge (it never reaches below the bench). */
const posted = (id, x, words, o) => postedPlaque(id, x, words, { ...o, z: -0.72, base: TBL.top });
/** A slate of lines lit by captions at the given times (gf18's slate for any caption times). */
export const slateAt = (id, lines, l, times, froms, lights) => proof(`${id}-pf`, SLATE, lines, { h: 0.15, froms, inks: inksFor(l, times, lights) });
/** A line of a derivation as the slate writes it: the formula, then its reason, in two columns. */
const row = (n, f, why, w = 14) => `${n}. ${V.say(f).padEnd(w)} ${why}`;

// ================================================ the box ===============================================================
const B = boxAt(TBL.x, 2.4);
const HOME = [TBL.x - 1.75, TBL.top, 0.25];
/** A slip carried from the table into slot x of the box over u (0 on the table, 1 in the box). */
const slipAt = (u, x) => { const to = [B.x + x, B.y0 + 0.05, B.z - 0.05]; return u >= 1 ? to : lift(HOME, to, u); };
const flyIn = (l, t0, d = 1.4) => clamp01((l - t0) / d);
const carried = (u) => (u > 0 && u < 1 ? { floatWhy: 'a slip carried into the box' } : {});

// ---- con ---------------------------------------------------------------------------------------------------------------------
const CON_LINES = ['Con(T) := ¬Prov(⌜0=1⌝)', 'inconsistent T proves all', 'Π1: ∀x ¬Prf(x, ⌜0=1⌝)', 'T consistent: each case true'];
const con = set('cn', (l) => [
  ...ROOM('cn'), ...table('cnt'), ...strongbox('cnb', B, 0),
  ...slip('cn0', '0=1', HOME, { ink: 'rust' }),
  ...(shotAt(l, T5) === 4 ? posted('cnp', TBL.x - 1.55, ['□A := Prov(⌜A⌝)', '⊥ := 0=1,  Con(T) = ¬□⊥'], { z: -1.0, y: GROUND + 2.6, h: 0.17, inks: ['gold', 'gold'], }) : []),
  ...slateAt('cn', CON_LINES, l, T5, [1, 1, 2, 3], [1, 1, 2, 3]),
], (l) => [
  lab('out', 'kept out, if T is consistent', [HOME[0] + 0.85, TBL.top + 1.25, 0.4], { tone: 'gold', size: 'xs', alpha: win(l, 1.0, 1.6, 4.0, 4.4) }),
]);

// ---- box: D1, D2, D3 --------------------------------------------------------------------------------------------------------
const XS = [-0.9, -0.33, 0.25, 0.83];
const BOX_LINES = ['D1  T ⊢ A  gives  T ⊢ □A', 'D2  T ⊢ □(A→B) → (□A→□B)', 'D3  T ⊢ □A → □□A', 'PA: all three', 'Q: D1; not D2, D3 in general'];
/** The box at local time l of `box`: which slips stand in it, which one is in the air. */
export function boxAtTime(l) {
  const k = shotAt(l);
  const a = k >= 1 ? flyIn(l, 4.9) : 0; const ab = k >= 2 ? flyIn(l, 8.9) : 0; const b = k >= 2 ? clamp01((l - 10.6) / 0.8) : 0; const bb = k >= 3 ? flyIn(l, 12.9) : 0;
  return { a, ab, b, bb };
}
/** The small box for D3: a little strongbox with the slip A in it. */
const small = (id, at, o = {}) => { const S = { x: at[0], z: at[2], w: 0.56, h: 0.3, d: 0.36, y0: at[1] + 0.05, rim: at[1] + 0.35 }; return [...strongbox(id, S, 1, o), ...slip(`${id}s`, 'A', [at[0], S.y0 + 0.05, at[2] - 0.04], { h: 0.14, H: 0.72, ...(o.floatWhy ? { floatWhy: o.floatWhy } : {}), ...(o.alpha !== undefined ? { alpha: o.alpha } : {}) })]; };
const boxSet = set('bx', (l) => {
  const s = boxAtTime(l); const smallHome = [HOME[0] + 0.1, TBL.top, 0.25];
  return [
    ...ROOM('bx'), ...table('bxt'), ...strongbox('bxb', B, clamp01(l / 1.4)),
    ...(s.a > 0 ? slip('bx0', 'A', slipAt(s.a, XS[0]), carried(s.a)) : slip('bx0', 'A', HOME)),
    ...(s.ab > 0 ? slip('bx1', 'A→B', slipAt(s.ab, XS[1]), carried(s.ab)) : []),
    ...(s.b > 0.02 ? slip('bx2', 'B', [B.x + XS[2], B.y0 + 0.05, B.z - 0.05], { alpha: s.b }) : []),
    ...(s.bb > 0 ? small('bx3', s.bb >= 1 ? [B.x + XS[3], B.y0 + 0.05, B.z - 0.05] : lift(smallHome, [B.x + XS[3], B.y0 + 0.05, B.z - 0.05], s.bb), carried(s.bb)) : []),
    ...slateAt('bx', BOX_LINES, l, T6, [1, 2, 3, 4, 4], [1, 2, 3, 4, 4]),
  ];
}, (l) => [
  lab('brk', 'a box holds things; □ is a formula about codes', [TBL.x, TBL.top + 1.75, 0.3], { tone: 'ember', size: 'xs', alpha: win(l, 20.9, 21.5) }),
]);

// ---- kinds: Rosser's □ ------------------------------------------------------------------------------------------------------
const BS = boxAt(TBL.x - 0.85, 1.3); const BR2 = boxAt(TBL.x + 0.85, 1.3);
const KIND_LINES = ['Rosser: a proof of A', '  with no smaller proof of ¬A', 'same theorems if T consistent', 'T ⊢ its Rosser-consistency', 'stated: not all of D1–D3'];
const kinds = set('kd', (l) => { const k = shotAt(l, T5); const u = k >= 2 ? flyIn(l, 8.9) : 0; const home = [BR2.x + 1.15, TBL.top, 0.3];
  return [
    ...ROOM('kd'), ...table('kdt'), ...strongbox('kds', BS, 0), ...strongbox('kdr', BR2, 1, { tint: '#9a7a4a' }),
    ...slip('kdc', 'Con', u >= 1 ? [BR2.x, BR2.y0 + 0.05, BR2.z - 0.05] : u > 0 ? lift(home, [BR2.x, BR2.y0 + 0.05, BR2.z - 0.05], u) : home, { seal: true, h: 0.17, ...carried(u) }),
    ...(k === 4 ? posted('kdf', TBL.x - 1.2, ['Feferman 1960: odd axiom formula,', 'PA proves a nonstandard Con'], { z: -1.0, y: GROUND + 2.6, h: 0.15, inks: ['chalk', 'gold'], }) : []),
    ...slateAt('kd', KIND_LINES, l, T5, [1, 1, 2, 3, 3], [1, 1, 2, 3, 3]),
  ];
}, (l) => [
  lab('std', 'standard Prov', [BS.x, TBL.top - 0.25, 0.9], { tone: 'light', size: 'xs' }),
  lab('ros', 'Rosser\'s Prov', [BR2.x, TBL.top - 0.25, 0.9], { tone: 'gold', size: 'xs' }),
]);

// ---- second and contra: the derivation ---------------------------------------------------------------------------------------
const WHY2 = ['lemma', 'D1, D2', 'D3', 'D2, logic', 'contrapose', '1 and 5'];
export const SECOND_ROWS = Object.freeze(V.C.SECOND_SHOWN.map((f, i) => row(i + 1, f, WHY2[i], 10)));
const SEALHOME = [TBL.x - 1.75, TBL.top, 0.25];
/** The box during the derivation: G, ¬□G and the small box with G come in (second); the seal comes and cracks it (contra). */
function proofBox(id, scene, l) {
  const k = shotAt(l);
  const g = scene === 'second' ? (k >= 2 ? flyIn(l, 8.9) : 0) : 1; const ng = scene === 'second' ? (k >= 3 ? flyIn(l, 12.9) : 0) : 1; const gg = scene === 'second' ? (k >= 4 ? flyIn(l, 16.9) : 0) : 1;
  const seal = scene === 'contra' && k >= 3 ? flyIn(l, 12.9, 3.4) : 0; const crack = scene === 'contra' && k >= 4 ? clamp01((l - 16.4) / 1.2) : 0;
  const sealTo = [B.x + 0.36, B.rim + 0.48, B.z + 0.3];
  return [
    ...strongbox(`${id}b`, B, 1, { crack }),
    ...(g > 0 ? slip(`${id}0`, 'G', g >= 1 ? [B.x + XS[0], B.y0 + 0.05, B.z - 0.05] : lift(HOME, [B.x + XS[0], B.y0 + 0.05, B.z - 0.05], g), carried(g)) : []),
    ...(ng > 0 ? slip(`${id}1`, '¬□G', ng >= 1 ? [B.x + XS[1] + 0.05, B.y0 + 0.05, B.z - 0.05] : lift(HOME, [B.x + XS[1] + 0.05, B.y0 + 0.05, B.z - 0.05], ng), carried(ng)) : []),
    ...(gg > 0 ? small(`${id}2`, gg >= 1 ? [B.x + XS[3], B.y0 + 0.05, B.z - 0.05] : lift(HOME, [B.x + XS[3], B.y0 + 0.05, B.z - 0.05], gg), carried(gg)).map((p) => (p.id?.endsWith('-w') ? { ...p, text: 'G' } : p)) : []),
    ...slip(`${id}c`, 'Con(T)', seal > 0 ? lift(SEALHOME, sealTo, seal) : SEALHOME, { seal: true, h: 0.17, ...(seal > 0 ? { floatWhy: 'the sealed slip held over the box' } : {}) }),
  ];
}
const second = set('sc', (l) => [
  ...ROOM('sc'), ...table('sct'), ...proofBox('sc', 'second', l),
  ...slateAt('sc', SECOND_ROWS.slice(0, 3), l, T6, [2, 3, 4], [2, 3, 4]),
]);
const contra = set('ct', (l) => { const k = shotAt(l);
  return [
    ...ROOM('ct'), ...table('ctt'), ...proofBox('ct', 'contra', l),
    ...(k === 5 ? posted('ctg', TBL.x - 1.65, ['¬□⊥ → ¬□¬□⊥', `on ${V.SECOND_GL.valid} of ${V.SECOND_GL.frames} frames`], { z: -1.0, y: GROUND + 2.6, h: 0.17, inks: ['gold', 'chalk'], }) : []),
    ...slateAt('ct', SECOND_ROWS, l, T6, [0, 0, 0, 0, 1, 2], [-1, -1, -1, 0, 1, 2]),
  ];
}, (l) => [
  lab('brk', 'a contradiction, not a break', [TBL.x + 1.75, TBL.top + 1.7, 0.3], { tone: 'ember', size: 'xs', phone: false, alpha: win(l, 16.9, 17.5, 20.0, 20.4) }),
]);

// ---- after: T + ¬Con(T) ------------------------------------------------------------------------------------------------------
const AFTER = [
  ['T + ¬Con(T): consistent', 'if T is consistent'],
  ['proves ∃x Prf(x, ⌜0=1⌝),', 'refutes each Prf(n̄, ⌜0=1⌝)'],
  ['PA + ¬Con(PA) refutes Con(PA);', 'Σ1-sound T: T ⊬ ¬Con(T)'],
  ['an inconsistent T', 'proves Con(T) too'],
  ['ZF ⊢ Con(PA);', 'ZF ⊬ Con(ZF), if consistent'],
  ['Con(Euclid) → Con(hyperbolic)', 'relative, not absolute'],
];
const after = set('af', (l) => { const k = shotAt(l);
  return [
    ...ROOM('af'), ...table('aft'), ...strongbox('afs', BS, 0), ...strongbox('afn', BR2, 1, { tint: '#7a5a3a' }),
    ...slip('afx', '¬Con(T)', [BR2.x, BR2.y0 + 0.05, BR2.z - 0.05], { ink: 'rust', h: 0.17 }),
    ...posted(`afp${k}`, TBL.x - 1.2, AFTER[k], { z: -1.0, y: GROUND + 2.6, h: 0.16, inks: ['gold', 'chalk'], }),
  ];
}, () => [
  lab('t', 'T', [BS.x, TBL.top - 0.25, 0.9], { tone: 'light', size: 'xs' }),
  lab('tn', 'T + ¬Con(T)', [BR2.x, TBL.top - 0.25, 0.9], { tone: 'ember', size: 'xs' }),
]);

// ================================================ the bridge ===========================================================
const LOB_SIGN = ['if □A, then A', '□A → A'];
const BRIDGE_LINES = ['Löb: T ⊢ □A→A  gives  T ⊢ A', 'premise: a proof in T', 'sound T: □A→A true', 'A = ⊥: T ⊢ ¬□⊥ gives T ⊢ ⊥', 'formal: □(□A→A) → □A'];
const bridgeSet = set('bg', (l) => [
  floor('bg-floor'), ...bridge('bgb'), walker('bgw', clamp01((l - 1.0) / 3.0)),
  ...sign('bgs', LOB_SIGN, { inks: ['chalk', 'gold'] }),
  ...slateAt('bg', BRIDGE_LINES, l, T6, [1, 1, 2, 3, 4], [1, 1, 2, 3, 4]),
], (l) => [
  lab('brk', 'a picture of a proof, not of support', [(BR.xl + BR.xr) / 2 + 0.3, BR.top + 1.35, 0.3], { tone: 'ember', size: 'xs', phone: false, alpha: win(l, 20.9, 21.5) }),
]);
const WHYL = ['lemma', 'D1, D2', 'D2', 'D3', 'premise', 'lemma, D1', ''];
export const LOB_ROWS = Object.freeze(V.C.LOB_SHOWN.map((f, i) => (i === 5 ? `6. L, then □L      ${WHYL[5]}` : i === 6 ? '7. A  ∎' : row(i + 1, f, WHYL[i], 12))));
/** The hand rope's knot round the near post: a loop of rope (the self-reference the proof ties). */
const knot = (id) => ({ id: `${id}-knot`, kind: 'tubes', material: 'thread', channel: 1, tint: '#c8a464', paths: [range(17).map((j) => { const a = (2 * Math.PI * j) / 16; return [BR.xl - 0.1 + 0.09 * Math.cos(a), BR.top + BR.rail - 0.05 + 0.03 * Math.sin(3 * a), BR.zr + 0.09 * Math.sin(a)]; })], thick: 0.025, g: 40, float: 'a knot tied round the post top' });
const lobproof = set('lp', (l) => [
  floor('lp-floor'), ...bridge('lpb'), knot('lpk'), walker('lpw', 1),
  ...sign('lps', LOB_SIGN, { inks: ['chalk', 'gold'] }),
  ...slateAt('lp', LOB_ROWS, l, T7, [0, 1, 2, 3, 4, 5, 6], [0, 1, 2, 3, 4, 5, 6]),
]);
const FIXED = [
  ['p ↔ □p:', 'one solution, ⊤', `${V.HENKIN_FIX.unique} of ${V.HENKIN_FIX.frames} frames`],
  ['p ↔ ¬□p:', 'one solution, ¬□⊥', `${V.GODEL_FIX.matches} of ${V.GODEL_FIX.frames} frames`],
];
const henkin = set('hk', (l) => { const k = shotAt(l);
  return [
    floor('hk-floor'), ...bridge('hkb'), walker('hkw', 1),
    ...sign('hks', ['I am provable', 'H ↔ □H'], { inks: ['gold', 'chalk'] }),
    ...slip('hkx', 'H', [BR.xr + 0.75, BR.top, 0.1], { seal: k >= 1, h: 0.2 }),
    ...(k === 3 || k === 4 ? postedPlaque(`hkp${k}`, (BR.xl + BR.xr) / 2, FIXED[k - 3], { z: -1.2, y: GROUND + 3.15, h: 0.16, inks: ['gold', 'chalk', 'chalk'] }) : []),
  ];
}, (l) => [
  lab('lob', 'Löb: T ⊢ H', [BR.xr + 0.75, BR.top + 1.25, 0.3], { tone: 'gold', size: 'xs', alpha: win(l, 4.9, 5.5, 12.0, 12.4) }),
  lab('brk', 'a seal is only a picture of a proof', [(BR.xl + BR.xr) / 2 + 0.3, BR.top + 1.35, 0.3], { tone: 'ember', size: 'xs', phone: false, alpha: win(l, 20.9, 21.5) }),
]);

// ================================================ doors and return =====================================================
const framesDoor = set('fd', () => [
  floor('fd-floor'), ...terraces('fdt', (i) => i !== 1), stair('fd01', 0, 1, TER.down), stair('fd12', 1, 2, TER.down),
  stair('fd02', 0, 2, TER.short, { float: 'a long flight carried on its two terraces behind the middle one' }),
], (l) => [lab('gl', 'p lit on two terraces', [TER.xs[1], TER.tops[0] + 0.6, 0.3], { tone: 'gold', size: 'xs', alpha: win(l, 5.6, 6.2) })]);
const towerDoor = set('tw', (l) => [floor('tw-floor'), ...tower('twt', 1, Math.sin(l * 1.1) * clamp01(l / 2))]);
const ret = set('rt', () => [
  ...ROOM('rt'), ...table('rtt'), ...strongbox('rtb', B, 0), ...slip('rtc', 'Con(T)', SEALHOME, { seal: true, h: 0.17 }),
], (l) => [lab('fg', 'Figure and Ground', [TBL.x, TBL.top + 1.75, 0.3], { tone: 'light', size: 'xs', alpha: win(l, 0.6, 1.2) })]);

export const SETS1 = { con, box: boxSet, kinds, second, contra, after, bridge: bridgeSet, lobproof, henkin, 'frames-door': framesDoor, 'tower-door': towerDoor, return: ret };
export { lerp, ease };
