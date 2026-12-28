/**
 * Film gf17 (book gebf): the last six scenes as sets for the shared dive kit (limits, skeleton, code, hold, fork, return). Every
 * count is computed (./gf17-values.js): the padded fixed points by gf17-cinema.padded, the six rows by gf17-cinema.SIX, the
 * Lawvere check by diagonal-pattern.lawvereCheck, the construction without its diagonal step by gf17-cinema.noSelf.
 */
import { set, lab, win, floor, proof, inksFor, txt, GROUND, SLATE, kerb, range, press, textBoard, card, lamps, cross, seal, STRIPES, gearBlock, gbench, shaft, crank, BENCH_TOP, loom } from './gf17-kit.js';
import { setting, sheet, shotAt, LAMP } from './gf17-sets.js';
import { layout as holdLayout, START } from './gf17-hold.js';
import * as V from './gf17-values.js';
import { T6 } from './gf17-play.js';

const slate = (id, lines, l, froms, lights, n = 6) => proof(`${id}-pf`, SLATE, lines, { h: 0.15, froms, inks: inksFor(l, T6.slice(0, n), lights) });
const sub = (k) => String(k).split('').map((d) => '₀₁₂₃₄₅₆₇₈₉'[Number(d)]).join('');

// ================================================ limits ================================================================
const LML = ['F total computable ⇒', '  some e: φₑ ≃ φ of F(e)', 'F not computable: no e', 'e + 1 ≠ e: text moves', 'padding: new e each time', 'Kleene 1938: φₚ(y) ≃ Q(p, y)'];
export const PAD_X = Object.freeze([-4.4, -3.35, -2.3, -1.25, -0.2]);
const limits = set('lm', (l) => {
  const k = shotAt(l);
  return [
    floor('lm-floor'),
    ...V.PADS.flatMap((p, i) => card(`lmc${i}`, PAD_X[i], GROUND + 1.85, -0.25, [`e${sub(i)}`, `${p.e.length} letters`], { h: 0.14, w: 0.95 })),
    ...lamps('lml', PAD_X[0], PAD_X[1] - PAD_X[0], LAMP.y, LAMP.z, V.PADS.length, (i) => k >= 3 && V.PADS[i].same === 20),
    ...kerb('lmk', -4.9, 0.9, 1.05, [[-2.3, k >= 3 ? `${V.PAD_TEXTS} texts, each a fixed point: ${V.PAD_OK} of ${V.PADS.length}` : 'one F, five texts']], { h: 0.14 }),
    ...slate('lm', LML, l, [0, 0, 1, 2, 3, 4], [0, 0, 1, 2, 3, 4], 5),
  ];
}, (l) => [
  lab('lamp', 'a lamp: e and F(e) agree on 0..19', [-2.3, LAMP.y - 0.3, 0.8], { tone: 'gold', size: 'xs', phone: false, alpha: win(l, 13.0, 13.6, 16.0, 16.4) }),
]);

// ================================================ skeleton ===============================================================
export const LEDGER = Object.freeze({ x: -2.3, y: GROUND + 1.7, z: -0.35, h: 0.16, gap: 1.9 });
export const rowText = (r) => `${r.name.padEnd(8)}${r.flip}`;
/** The ledger board: six rows, an ink stripe at the left of each, the flip, and the mark of the row's outcome. */
export function ledger(id, k, o = {}) {
  const rows = V.SIX.map(rowText); const tb = textBoard(id, LEDGER.x, LEDGER.y, LEDGER.z, rows, { h: LEDGER.h, gap: LEDGER.gap, w: 4.2 });
  const stripeX = tb.left + 0.12; const textX = stripeX + 0.35; const markX = LEDGER.x + 2.1 - 0.3; const z = tb.at(0)[2];
  const marks = k.marks ? V.SIX.flatMap((r, i) => { const y = tb.at(i)[1] + LEDGER.h * 0.45; if (r.fixed) return k.seals ? [seal(`${id}m${i}`, markX, y, LEDGER.z + 0.025 + 0.05)] : []; return [cross(`${id}m${i}`, markX, y, z)]; }) : [];
  return [
    ...tb.pieces,
    ...V.SIX.map((_, i) => { const y = tb.at(i)[1] + LEDGER.h * 0.45; return { id: `${id}-stripe${i}`, kind: 'tubes', material: 'iron', channel: 1, tint: STRIPES[i], straight: true, paths: [[[stripeX - 0.12, y + 0.1, z], [stripeX + 0.12, y - 0.1, z]]], thick: 0.035, g: 20, float: 'an ink stroke drawn on the board', ...(o.from !== undefined ? { from: o.from } : {}) }; }),
    ...rows.map((t, i) => txt(`${id}-r${i}`, t, [textX, tb.at(i)[1], z], { h: LEDGER.h, align: 'left', ink: V.SIX[i].fixed && k.seals ? 'gold' : 'chalk' })),
    ...marks,
  ];
}
const SKL = ['table: rows = columns', 'diagonal: row x at x', 'flip without fixed point', '  ⇒ the table misses it', 'g: A → Yᴬ onto ⇒', '  every t has a fixed point', `|A| = 3, t = not: ${V.LAW.missed} of ${V.LAW.maps}`];
const skeleton = set('sk', (l) => {
  const k = shotAt(l);
  return [
    floor('sk-floor'),
    ...ledger('skl', { marks: k >= 1, seals: k >= 3 }),
    ...kerb('skk', -4.9, 0.9, 1.0, [[-3.7, k >= 1 ? 'red cross: none' : ''], [-0.9, k >= 3 ? 'wax seal: forced' : '', 'gold']].filter(([, t]) => t), { h: 0.15 }),
    ...slate('sk', SKL, l, [1, 1, 1, 2, 4, 4, 5], [0, 0, 1, 2, 4, 4, 5]),
  ];
}, (l) => [
  lab('brk', 'Kleene and Gödel: programs and sentences, not digits', [-2.3, GROUND + 4.4, -0.35], { tone: 'ember', size: 'xs', alpha: win(l, 13.0, 13.6, 16.0, 16.4) }),
]);

// ================================================ code ===================================================================
const CDL = ['without d: no self-reference', 'self-reference needs:', '  a code, a substitution,', '  an interpreter', 'Cantor: size · halting:', '  undecidable · Gödel:', '  unprovable · Kleene: exists'];
const code = set('cd', (l) => [
  floor('cd-floor'),
  ...card('cdc0', -3.75, GROUND + 1.95, -0.25, ['e′ (no d):', `answers ${V.NOSELF.answer}`], { h: 0.14 }),
  ...card('cdc1', -1.1, GROUND + 1.95, -0.25, ['F(e′):', `answers ${V.NOSELF.length}`], { h: 0.14 }),
  ...lamps('cdl', LAMP.x0, LAMP.dx, LAMP.y, LAMP.z, 20, () => false),
  ...kerb('cdk', -4.9, 0.9, 1.05, [[-2.3, `alike on 0..19: ${V.NOSELF.same} of 20`, 'rust']], { h: 0.14 }),
  ...slate('cd', CDL, l, [0, 1, 1, 1, 2, 2, 2], [0, 1, 1, 1, 2, 2, 3], 4),
], (l) => [
  lab('dark', 'dark lamps: no fixed point', [-2.3, LAMP.y - 0.3, 0.8], { tone: 'light', size: 'xs', alpha: win(l, 1.0, 1.6, 4.0, 4.4) }),
]);

// ================================================ hold ===================================================================
const holdSet = set('ho', () => holdLayout(START));

// ================================================ fork ===================================================================
export const GEARS_X = Object.freeze([-4.35, -3.55, -2.75]);
const fork = set('fk', (l) => [
  floor('fk-floor'),
  gbench('fkb', -3.4, 3.3),
  ...GEARS_X.flatMap((x, i) => gearBlock(`fkg${i}`, x, l * (i % 2 ? -0.6 : 0.6))),
  ...[0, 1].map((i) => shaft(`fks${i}`, [GEARS_X[i] + 0.3, BENCH_TOP + 0.3, 0.1], [GEARS_X[i + 1] - 0.3, BENCH_TOP + 0.3, 0.1])),
  ...crank('fkc', -1.95, l * 0.8),
  ...loom('fkl', -0.55, 0.0, 9, ['#b8402a', '#d8cfb8', '#3a5a78']),
  ...kerb('fkk', -4.9, 0.9, 1.0, [[-4.35, 'S'], [-3.55, 'K'], [-2.75, 'I'], [-0.55, 'the loom']], { h: 0.18 }),
], (l) => [
  lab('gears', 'to the gears: S, K, I and Θ', [-3.55, GROUND + 1.75, 0.3], { tone: 'gold', size: 'xs', phone: false, alpha: win(l, 1.0, 1.6) }),
  lab('loom', 'to the loom: programs that use their own code', [-0.55, GROUND + 2.15, 0.3], { tone: 'gold', size: 'xs', phone: false, alpha: win(l, 9.0, 9.6) }),
]);

// ================================================ return ==================================================================
const NEXT = ['next: Gödel numbering', 'GEB episodes 14, 16 and 13:', '  replication, strange loops,', '  incompleteness'];
const ret = set('rt', (l) => [
  floor('rt-floor'),
  ...press('rtp', 0),
  ...ledger('rtl', { marks: true, seals: true }).map((p) => (p.pos ? { ...p, pos: [p.pos[0] + 1.2, p.pos[1], p.pos[2]] } : p.a ? { ...p, a: [p.a[0] + 1.2, p.a[1], p.a[2]], b: [p.b[0] + 1.2, p.b[1], p.b[2]] } : p.paths ? { ...p, paths: p.paths.map((q) => q.map(([x, y, z]) => [x + 1.2, y, z])) } : p.points && typeof p.points === 'function' ? { ...p, points: (j) => { const q = p.points(j); return [q[0] + 1.2, q[1], q[2]]; } } : p)),
  ...proof('rt-pf', SLATE, NEXT, { h: 0.17, from: 1, inks: NEXT.map(() => (l >= 5.6 ? 'gold' : 'chalk')) }),
], (l) => [
  lab('fg', 'Figure and Ground', [-2.3, GROUND + 3.45, 0.3], { tone: 'light', size: 'xs', alpha: win(l, 0.6, 1.2, 5.2, 5.6) }),
]);

export const SETS2 = { limits, skeleton, code, hold: holdSet, fork, return: ret };
