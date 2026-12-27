/**
 * Film gf03 (book gebf): its last six scenes as sets for the shared dive kit: the four fillings of → against three laws,
 * the wall of switchboards (tautology, contradiction, contingent), consequence and its fallacy, equivalences row by row,
 * the wall doubling past reading (and the hold), the coda. Every lamp is lit by a value computed in ./gf03-values.js.
 */
import { set, lab, win } from '../../../episodes/ep01-parts.js';
import { floor, slate, wordSlate, backWall, miniBoard, boardLampAt, glow, pad, litAt, lamp } from './gf03-kit.js';
import * as V from './gf03-values.js';

/** A scene whose boards hang on one stone wall standing behind them (every board panel's back touches its face). */
const PANEL = (p) => p.kind === 'slab' && /-p\d*$/.test(p.id);
const walled = (name, layout, labels) => set(name, (l) => { const ps = layout(l).filter(Boolean); return [...ps, ...backWall(`${name}-wall`, ps, { isPanel: PANEL })]; }, labels);

const glowsOf = (id, items, o = {}) => items.map(([p, r], i) => glow(`${id}${i}`, p, r ?? 0.28, o));

// ================================================ implication ============================================================
const IX = (k) => -2.7 + k * 1.8;
const impName = (c) => V.C.connectiveName(`TF${V.TF(c.ft)}${V.TF(c.ff)}`);
export const IMP_NAMES = V.IMP.map(impName);
const LAW_LINES = V.LAW_SHOWN.map((s, i) => `${i + 1}  ${s}`);
const implication = walled('im', (l) => [
  floor('im-floor'),
  ...wordSlate('im-laws', [0, 2.3, 0.0], pad(LAW_LINES).map((text) => ({ text })), { ink: 'chalk', h: 0.2 }),
  ...V.IMP.flatMap((c, k) => [
    { id: `im-p${k}`, kind: 'slab', material: 'iron', channel: 1, tint: '#262a30', pos: [IX(k), 0.15, -0.2], size: [1.66, 2.15, 0.12], g: 60, k: 0.4 },
    { id: `im-a${k}`, kind: 'text', text: `F → T = ${V.TF(c.ft)}`, pos: [IX(k), 0.85, -0.02], height: 0.18, material: c.ft ? 'gold' : 'chalk', channel: 3, g: 30 },
    { id: `im-b${k}`, kind: 'text', text: `F → F = ${V.TF(c.ff)}`, pos: [IX(k), 0.5, -0.02], height: 0.18, material: c.ff ? 'gold' : 'chalk', channel: 3, g: 30 },
    ...c.laws.flatMap((ok, j) => [
      ...lamp(`im-L${k}${j}`, [IX(k) - 0.45 + j * 0.45, -0.02, -0.02], l >= 9.2 && ok ? win(l, 9.4 + j * 0.4, 9.9 + j * 0.4) : 0, { r: 0.13 }),
      { id: `im-n${k}${j}`, kind: 'text', text: String(j + 1), pos: [IX(k) - 0.45 + j * 0.45, -0.36, -0.02], height: 0.16, material: 'chalk', channel: 3, g: 12 },
    ]),
    { id: `im-c${k}`, kind: 'text', text: IMP_NAMES[k], pos: [IX(k), -0.7, -0.02], height: 0.19, material: c.all ? 'gold' : 'chalk', channel: 3, g: 30, from: 1 },
  ]),
  ...glowsOf('im-gl', V.IMP.flatMap((c, k) => c.laws.map((ok, j) => (ok ? [[IX(k) - 0.45 + j * 0.45, -0.02, -0.02], 0.24] : null)).filter(Boolean)), { from: 1, to: 2 }),
  ...wordSlate('im-moon', [0, -1.5, 0.3], [{ text: `moon is cheese → 2 + 2 = 4:   F → T = ${V.TF(V.IMP[0].ft)}` }], { from: 2, h: 0.21 }),
], (l, end) => [
  lab('i0', 'T → F stays F', [0, 1.45, 0.4], { tone: 'gold', size: 'xs', alpha: end(5.0) }),
  lab('i1', 'material implication', [IX(0), 1.5, 0.5], { tone: 'gold', size: 'xs', alpha: end(9.8) * win(l, 9.8, 10.4, 13.2, 13.6) }),
  lab('i2', 'not English “if”: no connection is asked', [0, 3.1, 0.6], { tone: 'ember', size: 'xs', alpha: end(18.2) }),
]);

// ================================================ wall ===================================================================
const WX = (i) => -1.95 + i * 1.3; const WY = 0.95; const WS = 1.1;
const wallBoards = (id, col, o = {}) => V.ROWS2.flatMap((e, i) => miniBoard(`${id}${i}`, [WX(i), WY, -0.2], [e.p, e.q], [col ? (col[i] ? 1 : 0) : 0], { s: WS, ...o }));
const wallGlow = (id, col, o) => glowsOf(id, col.map((on, i) => (on ? [boardLampAt([WX(i), WY, -0.2], 0, 1, WS), 0.3] : null)).filter(Boolean), o);
const TAUT = pad(['A taut. ⇔ all v: v(A) = T   (def.)', '        ⇔ all v: v(¬A) = F  (clause ¬)', '        ⇔ no v: v(¬A) = T   (def.)']);
const wall = walled('wa', (l) => {
  const shot = litAt(l, [0.4, 4.4, 8.4, 12.6]);
  const f = V.WALL[Math.max(0, Math.min(2, shot - 1))];
  return [
    floor('wa-floor'),
    ...wallBoards('wa-b', null, { to: 1 }),
    ...V.WALL.flatMap((w, k) => { const win2 = k < 2 ? { from: k + 1, to: k + 2 } : { from: k + 1 }; return [...wallBoards(`wa-${k}-`, w.col, win2), ...wallGlow(`wa-g${k}-`, w.col, win2)]; }),
    ...wordSlate('wa-f', [0, 2.45, 0.0], [{ text: shot >= 1 ? `${f.shown}:  ${f.kind}` : 'one board per row' }], { h: 0.24, w: 4.6 }),
    ...wordSlate('wa-pr', [0, -1.05, 0.0], TAUT.map((text, i) => ({ text, alpha: win(l, 16.7 + i * 1.3, 17.3 + i * 1.3) })), { lit: litAt(l, [16.8, 18.1, 19.4]), ink: 'chalk', h: 0.17, from: 4 }),
  ];
}, (l, end) => [
  ...V.ROWS2.map((e, i) => lab(`wr${i}`, `${V.TF(e.p)}${V.TF(e.q)}`, [WX(i), WY + 0.95, 0.4], { tone: 'dim', size: 'xs', alpha: end(1.4) * win(l, 1.4, 2.0, 16.4, 16.8) })),
  lab('ws', 'satisfiable: some board lit', [(WX(0) + WX(2)) / 2, WY - 0.86, 0.5], { tone: 'gold', size: 'xs', alpha: end(15.2) }),
]);

// ================================================ consequence ============================================================
const CX = (i) => -2.25 + i * 1.5; const CY = 0.95; const CS = 1.2;
const conBoards = (id, sets, o = {}) => V.ROWS2.flatMap((e, i) => miniBoard(`${id}${i}`, [CX(i), CY, -0.2], [e.p, e.q], sets.map((f) => (f ? (V.logic.evaluate(f, e) ? 1 : 0) : 0)), { s: CS, r: 0.12, w: 1.32, ...o }));
const MPF = ['p', 'p -> q', 'q']; const ACF = ['q', 'p -> q', 'p'];
const ENT = pad(['A ⊨ B, v(A)=F: v(A → B)=T   (F row)', 'A ⊨ B, v(A)=T: v(B)=T, v(A → B)=T', 'so A → B is true under every v', 'back: A → B taut., v(A)=T ⇒ v(B)=T']);
const consequence = walled('co', (l) => {
  const shot = litAt(l, [0.4, 4.8, 9.2, 17.6]);
  const fs = shot === 2 ? ACF : MPF;
  return [
    floor('co-floor'),
    ...conBoards('co-0', [null, null, null], { to: 1 }),
    ...conBoards('co-1', MPF, { from: 1, to: 2 }),
    ...conBoards('co-2', ACF, { from: 2, to: 3 }),
    ...conBoards('co-3', MPF, { from: 3 }),
    { id: 'co-sh', kind: 'cloud', material: 'shadow', body: false, g: 260, k: 1.0, from: 2, to: 3, points: (j) => { const c = boardLampAt([CX(2), CY, -0.2], 2, 3, CS); const u = (j * 0.618034) % 1; const v = (j * 0.7548777) % 1; const r = 0.22 + 0.2 * u; const a = v * Math.PI * 2; return [c[0] + r * Math.cos(a), c[1] + r * Math.sin(a), c[2] + 0.05]; } },
    ...wordSlate('co-f', [0, 2.45, 0.0], [{ text: shot < 1 ? 'Γ ⊨ A: lamps for Γ, then A' : `${V.S(fs[0])}, ${V.S(fs[1])} ⊨ ${V.S(fs[2])}?  ${shot === 2 ? `no: row ${V.AC_COUNTER}` : `yes: only ${V.MP_ROWS.join(', ')}`}` }], { h: 0.2 }),
    ...wordSlate('co-pr', [0, -0.95, 0.0], ENT.map((text, i) => ({ text, alpha: win(l, [17.5, 19.0, 20.5, 21.7][i], [18.1, 19.6, 21.1, 22.3][i]) })), { lit: litAt(l, [17.6, 19.1, 20.6, 21.8]), ink: 'chalk', h: 0.17, from: 3 }),
  ];
}, (l, end) => [
  ...V.ROWS2.map((e, i) => lab(`cr${i}`, `${V.TF(e.p)}${V.TF(e.q)}`, [CX(i), CY + 1.05, 0.4], { tone: 'dim', size: 'xs', alpha: end(1.4) * win(l, 1.4, 2.0, 16.8, 17.4) })),
  lab('ca', 'affirming the consequent, refuted', [CX(2), CY - 1.05, 0.6], { tone: 'ember', size: 'xs', alpha: win(l, 13.6, 14.2, 16.8, 17.2) }),
  lab('cl', '⊨ is about the language; → is inside it', [0, -2.15, 0.6], { tone: 'gold', size: 'xs', alpha: end(21.8) }),
]);

// ================================================ equivalence ============================================================
const QX = (i) => -3.08 + i * 0.88; const QY = 0.85; const QS = 0.8;
const pairBoards = (id, pr, o = {}) => V.ROWS3.flatMap((e, i) => miniBoard(`${id}${i}`, [QX(i), QY, -0.2], [e.p, e.q, e.r], pr ? [pr.ca[i] ? 1 : 0, pr.cb[i] ? 1 : 0] : [0, 0], { s: QS, r: 0.14, ...o }));
const SUBST = pad(['B ≡ B′; A′: one B in A swapped for B′', 'A = B: then A′ = B′ ≡ B = A', 'A = ¬C or (C ∘ D): part keeps value', 'main clause sees values: A′ ≡ A']);
const EQ_TIMES = [4.4, 8.4, 10.6, 12.6];
const equivalence = walled('eq', (l) => {
  const shot = litAt(l, [0.4, ...EQ_TIMES, 16.8]);
  const pr = shot >= 1 && shot <= 4 ? V.PAIRS[shot - 1] : V.PAIRS[3];
  const diff = (p) => V.ROWS3.map((_, i) => p.ca[i] !== p.cb[i]);
  return [
    floor('eq-floor'),
    ...pairBoards('eq-0', null, { to: 1 }),
    ...V.PAIRS.flatMap((p, k) => [
      ...pairBoards(`eq-${k + 1}-`, p, k < 3 ? { from: k + 1, to: k + 2 } : { from: k + 1 }),
      ...glowsOf(`eq-x${k}-`, diff(p).map((d, i) => (d ? [[QX(i), QY + 0.34 * QS, 0.0], 0.42] : null)).filter(Boolean), { from: k + 1, to: k + 2 }),
    ]),
    ...wordSlate('eq-f', [0, 2.35, 0.0], (shot < 1 ? [{ text: 'left lamp, right lamp: equal everywhere?' }] : [{ text: `${pr.sa}  vs  ${pr.sb}` }, { text: pr.eq ? 'equivalent' : `differ on ${V.CONVERSE_DIFF.join(', ')}` }]), { h: 0.2 }),
    ...wordSlate('eq-pr', [0, -0.85, 0.0], SUBST.map((text, i) => ({ text, alpha: win(l, 16.7 + i * 1.1, 17.3 + i * 1.1) })), { lit: litAt(l, [16.8, 17.9, 19.0, 20.1]), ink: 'chalk', h: 0.18, from: 5 }),
  ];
}, (l, end) => [
  ...V.ROWS3.map((e, i) => lab(`qr${i}`, `${V.TF(e.p)}${V.TF(e.q)}${V.TF(e.r)}`, [QX(i), QY - 0.95, 0.4], { tone: 'dim', size: 'xs', alpha: end(1.4) * win(l, 1.4, 2.0, 16.4, 16.8) })),
  lab('qd', 'the converse is not the contrapositive', [0, -0.45, 0.6], { tone: 'ember', size: 'xs', alpha: win(l, 10.8, 11.4, 12.2, 12.6) }),
]);

// ================================================ limits =================================================================
/** The wall of 2^n boards for n atoms (a fifth atom doubles it past the frame): board centres. */
export const wallOf = (n, s, gap, y) => Array.from({ length: 2 ** n }, (_, i) => [-((2 ** n - 1) / 2) * gap + i * gap, y, -0.2]);
const smallWall = (id, n, o) => {
  const s = [0.95, 0.7, 0.5][n - 3]; const gap = [1.05, 0.78, 0.56][n - 3];
  return wallOf(n, s, gap, 0.2).flatMap((p, i) => miniBoard(`${id}${i}`, p, [], [V.C.parity(n).table[i] ? 1 : 0], { s, g: 24, ...o }));
};
const PREVIEW = ['normal form: ∨ of ∧s of literals', 'NAND alone builds every table', '∧, ∨ alone never turn T into F'];
const limits = walled('li', (l) => [
  floor('li-floor'),
  ...smallWall('li-a', 3, { to: 1 }),
  ...smallWall('li-b', 4, { from: 1, to: 2 }),
  ...smallWall('li-c', 5, { from: 2, to: 3 }),
  ...wordSlate('li-pv', [0, 2.2, 0.0], PREVIEW.map((text, i) => ({ text, alpha: win(l, 3.9 + i * 3.6, 4.5 + i * 3.6) })), { lit: litAt(l, [4.0, 7.6, 11.2]), ink: 'chalk', h: 0.19, from: 1, to: 3 }),
  ...V.ROWS3.flatMap((e, i) => miniBoard(`li-h${i}`, [-3.08 + i * 0.88, 0.4, -0.2], [e.p, e.q, e.r], [e.p ? 1 : 0], { s: 0.8, from: 3 })),
  ...wordSlate('li-hf', [0, 2.3, 0.0], [{ text: 'F = p' }, { text: `true on ${V.ROWS3.filter((e) => e.p).length} of 8 rows` }], { from: 3, h: 0.22 }),
], (l, end) => [
  lab('lw', `${V.WALL_SIZES.join(', ')} boards (lit: odd parity): past a handful of atoms, no wall can be read`, [0, -1.0, 0.6], { tone: 'ember', size: 'xs', alpha: end(4.4) * win(l, 4.4, 5.0, 13.8, 14.4) }),
  lab('ld', 'search instead: DPLL and resolution (dive 2)', [0, -1.55, 0.6], { tone: 'gold', size: 'xs', alpha: end(17.8) }),
]);

// ================================================ coda ===================================================================
const coda = walled('cd', (l) => [
  floor('cd-floor'),
  ...miniBoard('cd-b0', [-2.5, 0.3, -0.2], [true], [V.WALL[0].col[0] ? 1 : 0], { s: 1.3 }), ...miniBoard('cd-b1', [-1.2, 0.3, -0.2], [false], [V.WALL[0].col[2] ? 1 : 0], { s: 1.3 }),
  ...glowsOf('cd-g', [[boardLampAt([-2.5, 0.3, -0.2], 0, 1, 1.3), 0.32], [boardLampAt([-1.2, 0.3, -0.2], 0, 1, 1.3), 0.32]]),
  { id: 'cd-f', kind: 'text', text: V.WALL[0].shown, pos: [-1.85, 1.65, 0.1], height: 0.3, material: 'gold', channel: 3, g: 60 },
  ...wordSlate('cd-next', [1.7, 0.6, 0.0], [{ text: 'Next: episode 4, proof' }, { text: 'prepares GEB episode 7,' }, { text: 'the propositional calculus' }], { h: 0.26, lit: 0, ink: 'chalk' }),
], (l, end) => [
  lab('cf', 'Figure and Ground', [0, -1.6, 0.6], { tone: 'dim', size: 'sm', alpha: end(0.8) }),
]);

export const SETS2 = { implication, wall, consequence, equivalence, limits, coda };
export const _test2 = { TAUT, ENT, SUBST, IMP_NAMES };
