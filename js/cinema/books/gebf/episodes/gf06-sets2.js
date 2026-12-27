/**
 * Film gf06 (book gebf): the last nine scenes as sets for the shared dive kit (ledger, append, trap, status, sky, gap, ch,
 * doors, coda). Every digit on the ledger is a row of ./gf06-values.js, every striped cell a diagonal entry, every new row
 * the computed flip (diagonal.js) or the computed rule (bluecat-cinema.js bookRule, safeRule).
 */
import { set, lab, win, floor, proof, inksFor, txt, plate, tag, tagLine, sky, strike, ledgerFrame, ledger, row, stripe, inkwell, balance, column, lantern, glassJar, seat, guests, stones, GROUND } from './gf06-kit.js';
import * as V from './gf06-values.js';

const range = (n) => Array.from({ length: n }, (_, i) => i);
const sub = (n) => String(n).split('').map((d) => '₀₁₂₃₄₅₆₇₈₉'[Number(d)]).join('');
const COLS = 6;

/** The ledger of `rows` (labels s₀, s₁, …) with a header of column numbers, an optional stripe and a new row below. */
function book(id, l, rows, o = {}) {
  const nR = rows.length; const F = ledgerFrame(o.pos ?? [-2.0, -0.05, 0], nR + 1.8 + (o.extra ?? []).length, o.width ?? COLS);
  const R = (r) => r + 0.8; const out = [...ledger(id, F)];
  range(COLS).forEach((c) => out.push(txt(`${id}-h${c}`, String(c + 1), F.cellAt(0, c).map((v, k) => (k === 1 ? v + 0.02 : v)), { h: 0.15, ink: 'chalk' })));
  rows.forEach((digits, r) => {
    out.push(...row(`${id}-r${r}`, F, R(r), (o.labels ?? [])[r] ?? `s${sub(r)}`, digits, { inks: digits.map((_, c) => (o.ink?.(r, c) ?? 'chalk')) }));
    out.push(txt(`${id}-r${r}-more`, '…', F.cellAt(R(r), COLS), { h: 0.24, ink: 'chalk' }));
  });
  out.push(txt(`${id}-more`, '⋮', F.cellAt(R(nR) - 0.1, 2), { h: 0.26, ink: 'chalk' }));
  if (o.stripe) out.push(stripe(`${id}-ink`, F, o.stripe.map(([r, c]) => [R(r), c]), { from: o.stripeFrom ?? 0 }));
  (o.extra ?? []).forEach((e, k) => {
    out.push(...row(`${id}-x${k}`, F, R(nR + 1 + k), e.label, e.digits, { ink: e.ink ?? 'rust', labelInk: e.ink ?? 'rust', from: e.from, inks: e.inks }));
    if (e.more !== false) out.push(txt(`${id}-x${k}-more`, e.more ?? '…', F.cellAt(R(nR + 1 + k), e.digits.length + (e.more ? 0.9 : 0)), { h: 0.22, ink: e.ink ?? 'rust', from: e.from }));
  });
  return { pieces: out, F, R };
}

// ================================================ ledger =================================================================
const LED = ['1  sₙ(m): digit m of row n', '2  d(n) = 1 − sₙ(n)', '3  d(n) ≠ sₙ(n), every n', '4  d is no row of the list ∎'];
const ledgerScene = set('le', (l) => {
  const diagLit = l > 4.6 && l < 20.8; const firstLit = l >= 21.0;
  const b = book('led', l, V.ROWS, {
    stripe: V.ROWS.map((_, n) => [n, n]), stripeFrom: 1,
    ink: (r, c) => ((diagLit && r === c) || (firstLit && c === V.FIRST[r] - 1) ? 'gold' : 'chalk'),
    extra: [{ label: 'd', digits: V.FLIP, from: 2, ink: 'gold' }],
  });
  return [floor('le-floor'), ...b.pieces, ...inkwell('well', [0.45, GROUND, 0.25]),
    ...proof('le-pf', [3.25, -0.35, -0.2], LED, { h: 0.16, froms: [0, 1, 2, 2], inks: inksFor(l, [0.4, 4.4, 8.4, 12.4], [-1, 0, 1, 2]).map((k, i) => (i === 3 && l > 12.4 ? 'gold' : k)) })];
}, (l, end) => [
  lab('stripe', 'the ink stripe: digit n of row n', [-2.0, 2.45, 0.3], { tone: 'light', size: 'xs', alpha: win(l, 5.2, 6.0, 20.4, 20.8) }),
  lab('first', 'each row first differs from d by column n', [-2.0, 2.45, 0.3], { tone: 'gold', size: 'xs', alpha: end(21.4) }),
  lab('well', 'ink', [0.45, -0.45, 0.4], { tone: 'dim', size: 'xs', alpha: end(1.5) }),
]);

// ================================================ append =================================================================
const APP = [`d = ${V.FLIP.join('')}…`, `  ↔ the subset ${V.SUBSET}`, '1 = in,  0 = out', 'subsets of ℕ: no list'];
const append = set('ap', (l) => {
  const b = book('app', l, V.ROWS2, {
    labels: ['d', ...V.ROWS.map((_, r) => `s${sub(r)}`)],
    stripe: V.ROWS2.map((_, n) => [n, n]), stripeFrom: 1,
    ink: (r, c) => (r === 0 && l < 4.4 ? 'gold' : r === c && l > 4.6 ? 'gold' : 'chalk'),
    extra: [{ label: 'd′', digits: V.FLIP2, from: 1, ink: 'gold' }],
  });
  return [floor('ap-floor'), ...b.pieces,
    ...proof('ap-pf', [3.3, -0.35, -0.2], APP, { h: 0.16, from: 2, inks: inksFor(l, [8.6, 12.8], [0, 0, 0, 1]) })];
}, (l, end) => [
  lab('again', 'the same proof, the longer list: a new miss', [-2.0, 2.85, 0.3], { tone: 'gold', size: 'xs', alpha: win(l, 4.8, 5.4, 8.6, 9.0) }),
  lab('break', 'a real ledger takes one more row; this list is already endless', [-2.0, 2.85, 0.3], { tone: 'ember', size: 'xs', alpha: end(9.2) }),
]);

// ================================================ trap ===================================================================
const TRP = ['x = 0.4999…', '10x = 4.999…', `10x − x = ${V.NINE_X}`, `x = ${V.X_IS}  ∎`];
const T6 = (e) => [...e.digits, ...Array(COLS).fill(e.tail)].slice(0, COLS);
const trap = set('tr', (l) => {
  const b = book('trp', l, V.TRAP.map(T6), {
    labels: V.TRAP.map((_, r) => `r${sub(r)}=0.`),
    stripe: V.TRAP.map((_, n) => [n, n]), stripeFrom: 2,
    ink: (r, c) => (r === c && l > 12.6 ? 'gold' : 'chalk'),
    width: COLS + 2, pos: [-2.3, -0.05, 0],
    extra: [{ label: 'sub 0.', digits: T6(V.BOOK), from: 2, more: '… = r₀' }, { label: 'safe 0.', digits: T6(V.SAFE), from: 3, ink: 'gold', more: '… new' }],
  });
  return [floor('tr-floor'), ...b.pieces,
    ...proof('tr-pf', [3.3, -0.35, -0.2], TRP, { h: 0.17, from: 1, froms: [1, 1, 1, 1], inks: inksFor(l, [4.4, 8.4], [0, 0, 1, 1]) })];
}, (l, end) => [
  lab('same', `${V.showDec(V.BOOK, 4)} and 0.5000… are one number: the new row is listed`, [-2.3, 2.85, 0.3], { tone: 'ember', size: 'xs', alpha: win(l, 13.4, 14.2, 16.4, 16.8) }),
  lab('only', 'only 4s and 5s: never ends in 0s or 9s', [-2.3, 2.85, 0.3], { tone: 'gold', size: 'xs', alpha: end(17.6) }),
]);

// ================================================ status =================================================================
const STAT = ['no surjection ℕ → ℝ', 'computable reals: countable', 'a list of ℚ: d is irrational', '1874 intervals · 1891 diagonal'];
const status = set('st', (l) => {
  const b = book('sta', l, V.ROWS, { stripe: V.ROWS.map((_, n) => [n, n]), ink: (r, c) => (r === c ? 'gold' : 'chalk'), extra: [{ label: 'd', digits: V.FLIP, ink: 'gold' }] });
  return [floor('st-floor'), ...b.pieces,
    ...proof('st-pf', [3.3, -0.35, -0.2], STAT, { h: 0.16, inks: inksFor(l, [0.4, 4.4, 8.4, 12.6], [0, 1, 2, 3]) })];
}, (l, end) => [
  lab('miss', 'every list of reals leaves one out', [-2.0, 2.45, 0.3], { tone: 'gold', size: 'xs', alpha: end(1.0) }),
]);

// ================================================ sky ====================================================================
const TAG_AT = [[-4.2, 1.5, -1.2], [-2.9, 0.75, -1.2], [-1.7, 1.75, -1.2], [-0.5, 1.05, -1.2], [0.9, 1.65, -1.2], [2.0, 0.85, -1.2], [3.0, 1.9, -1.2], [4.2, 1.2, -1.2]];
const SKY = [`${V.SYMBOLS} symbols, length ≤ 10:`, V.DESCRIPTIONS, 'all lengths: countable', 'the reals: uncountable'];
const streak = { id: 'sk-streak', kind: 'cloud', material: 'ember', body: false, from: 1, g: 260, points: (j, n) => { const u = j / n; return [-4.6 + 5.6 * u, 2.3 - 1.9 * u, -1.2]; } };
const skyScene = set('sk', (l) => [
  floor('sk-floor'),
  sky('sk-sky'),
  ...tagLine('line', -4.9, 4.9, -1.2),
  ...V.TAGS.flatMap((w, i) => tag(`nt${i}`, TAG_AT[i], w)),
  streak,
  ...proof('sk-pf', [3.2, -0.75, 0.2], SKY, { h: 0.16, froms: [0, 0, 0, 0], inks: inksFor(l, [0.4, 4.4, 8.4], [0, 1, 2, 3]) }),
  ...plate('pct', -3.4, ['99.9%'], { z: 0.6, h: 0.3, ink: 'rust', alpha: win(l, 20.2, 20.9) }),
  { ...strike('pct-x', [-3.4, GROUND + 0.35, 0.79], '99.9%', 0.3, { alpha: win(l, 20.6, 21.2) }), float: 'a stroke struck through the words' },
], (l, end) => [
  lab('glow', 'the glow between the tags: uncountably many reals', [0, 2.35, -1], { tone: 'light', size: 'xs', alpha: end(9.0) }),
  lab('hit', 'the diagonal of the named reals lands on an unnamed one (gf07)', [1.0, 0.25, 0.2], { tone: 'ember', size: 'xs', alpha: end(17.2) }),
  lab('pct', 'uncountable is not a percentage: no proportion is measured', [-3.4, 0.0, 0.8], { tone: 'gold', size: 'xs', alpha: end(20.8) }),
]);

// ================================================ gap ====================================================================
const GAPL = ['theorems: countable', 'true sentences: countable', 'counting: a tie', 'Gödel: a diagonal inside', '  arithmetic (episode 20)', 'BlooP: a list a program', '  can produce (episode 13)'];
const gap = set('ga2', (l) => {
  const b = balance('bal', { pivot: [-1.6, 0.25, -0.1], arm: 1.5, tilt: 0, floorY: -1.9 });
  const pans = [b.at.left, b.at.right];
  return [
    floor('ga2-floor'), ...b.pieces,
    { id: 'gap-th', kind: 'spheres', material: 'light', body: false, points: range(7).map((k) => [pans[0][0] - 0.18 + 0.06 * k, pans[0][1] + 0.08, pans[0][2] + ((k % 2) - 0.5) * 0.1]), radius: 0.05, g: 140 },
    { id: 'gap-tr', kind: 'spheres', material: 'light', body: false, points: range(7).map((k) => [pans[1][0] - 0.18 + 0.06 * k, pans[1][1] + 0.08, pans[1][2] + ((k % 2) - 0.5) * 0.1]), radius: 0.05, g: 140 },
    txt('gap-l', 'theorems', [pans[0][0], pans[0][1] - 0.45, 0.5], { h: 0.2, ink: 'gold' }),
    txt('gap-r', 'true sentences', [pans[1][0], pans[1][1] - 0.45, 0.5], { h: 0.2, ink: 'gold' }),
    ...proof('gap-pf', [3.4, -0.4, -0.2], GAPL, { h: 0.15, inks: inksFor(l, [0.4, 4.4, 8.4, 12.6], [0, 1, 2, 2, 2, 3, 3]) }),
  ];
}, (l, end) => [
  lab('tie', 'both countable: the beam stays level', [-1.6, 1.25, 0.3], { tone: 'gold', size: 'xs', alpha: end(8.8) }),
]);

// ================================================ ch =====================================================================
const CHL = ['CH: no size strictly', '  between |ℕ| and |ℝ|', 'in L: it holds   (1940)', 'forcing: it fails (1963)', 'ZFC proves neither'];
const flame = (p) => ({ id: 'ch-flame', kind: 'cloud', material: 'fire', body: false, g: 220, from: 1, points: (j, n) => { const u = j / n; const a = j * 2.39996; const r = 0.05 * (1 - u); return [p[0] + r * Math.cos(a), p[1] + 0.02 + 0.22 * u, p[2] + r * Math.sin(a)]; } });
const ch = set('ch', (l) => {
  const cA = column('colA', { foot: [-3.4, GROUND, -0.3], height: 1.3, radius: 0.18 }); const cB = column('colB', { foot: [-0.8, GROUND, -0.3], height: 1.3, radius: 0.18 });
  const lA = lantern('lampA', { foot: cA.at.top, height: 0.7, level: 0.6, from: 1 }); const lB = lantern('lampB', { foot: cB.at.top, height: 0.7, level: 0, from: 2 });
  return [
    floor('ch-floor'), ...cA.pieces, ...cB.pieces, ...lA.pieces, ...lB.pieces, flame(lA.at.flame),
    ...plate('chA', -3.4, ['Gödel 1940', 'CH holds'], { z: 0.55, h: 0.17, from: 1, inks: ['chalk', 'gold'] }),
    ...plate('chB', -0.8, ['Cohen 1963', 'CH fails'], { z: 0.55, h: 0.17, from: 2, inks: ['chalk', 'rust'] }),
    ...proof('ch-pf', [3.2, -0.35, -0.2], CHL, { h: 0.16, inks: inksFor(l, [0.4, 4.4, 8.4, 12.6], [0, 0, 1, 2, 3]) }),
  ];
}, (l, end) => [
  lab('two', 'two models of the same axioms: lit in one, dark in the other', [-2.1, 1.6, 0.3], { tone: 'gold', size: 'xs', alpha: end(12.8) }),
]);

// ================================================ doors ==================================================================
const doors = set('dr', (l) => {
  const j = glassJar('djar', { foot: [2.6, GROUND, 1.0], height: 0.8, radius: 0.28, level: 0 });
  return [
    floor('dr-floor'),
    ...proof('dv1', [-2.6, 0.0, -0.4], ['dive 1', 'pairs: a path of stones', 'fractions: a tree', 'words: shortlex'], { h: 0.19, inks: inksFor(l, [0.4, 2.9, 5.4, 7.9], [-1, 0, 1, 2]).map((k, i) => (i === 0 ? 'gold' : k)) }),
    ...proof('dv2', [2.6, 0.0, -0.4], ['dive 2', 'the jar nobody names', 'a ladder with no top', 'two injections: one map'], { h: 0.19, inks: inksFor(l, [7.9, 10.4, 12.9, 15.4], [-1, 0, 1, 2]).map((k, i) => (i === 0 ? 'gold' : k)) }),
    stones('dr-st', range(6).map((k) => [-4.0 + 0.55 * k, GROUND + 0.12, 0.9 + (k % 2) * 0.25]), { r: 0.12 }),
    ...j.pieces,
  ];
}, (l, end) => [
  lab('d1', 'π(x, y): a number for every pair', [-2.6, 1.55, 0.3], { tone: 'light', size: 'xs', alpha: end(0.8) }),
  lab('d2', 'D = {x : x ∉ f(x)}: missed by every f', [2.6, 1.55, 0.3], { tone: 'light', size: 'xs', alpha: end(8.2) }),
]);

// ================================================ coda ===================================================================
const CODA = ['next: episode 7, the diagonal', 'GEB episode 11  BlooP and FlooP', 'GEB episode 3  figure, ground', 'GEB episode 13  incompleteness'];
const coda = set('cd', (l) => [
  floor('cd-floor'),
  ...[0, 1].flatMap((k) => seat(`cds${k}`, -4.4 + 0.9 * k, k, { z: -0.3 })),
  guests('cd-g', [-4.4, -3.5], { z: -0.3 }),
  ...proof('cd-pf', [1.6, -0.3, -0.2], CODA, { h: 0.19, inks: ['gold', 'chalk', 'chalk', 'chalk'] }),
], (l, end) => [
  lab('f', 'Figure', [-4.0, 0.7, 0.3], { tone: 'light', size: 'xs', alpha: end(0.6) }),
  lab('g', 'Ground', [-1.0, 0.7, 0.3], { tone: 'light', size: 'xs', alpha: end(4.6) }),
]);

export const SETS2 = { ledger: ledgerScene, append, trap, status, sky: skyScene, gap, ch, doors, coda };
