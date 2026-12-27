/**
 * Film gf09 (book gebf): the first eight scenes as sets for the shared dive kit (blank, repaint, equivalents, gap, key, search,
 * four, meaning). Every angle is geometry.flatAngles, every verdict fol.evaluate (through models.checkAxioms), every count
 * models.findModels, models.fourPoint or sets.pqReading (./gf09-values.js).
 */
import { set, lab, win, floor, proof, inksFor, txt, GROUND, padlock, clamp01, ease, SLATE, plaque, boardFrame, board, counters, rod, hoop, path, tinyTable, tinyChair, tinyMug, chest, hangLock, ironKey } from './gf09-kit.js';
import * as V from './gf09-values.js';

const TF = (b) => (b ? 'true' : 'false');
const { deg } = V;
export const B = boardFrame([-2.5, -0.35, 0], 4.0, 2.4);

// ================================================ blank ==================================================================
const PTS = [[-1.3, 0.6], [0.2, 0.75], [-0.5, -0.35], [1.15, -0.1], [-1.45, -0.75]];
const ext = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
const POST = ['1 join any two points', '2 extend a segment', '3 draw any circle', '4 right angles are equal', '5 if inner angles on one side', '  fall short of two right,', '  those lines meet on that side', 'point, line: undefined'];
const blank = set('bl', (l) => [
  floor('bl-floor'),
  ...board('blb', B),
  ...counters('blc', B, PTS, { to: 2 }),
  rod('bl-join', B, ext(PTS[0], PTS[1], -0.35), ext(PTS[0], PTS[1], 1.6), { from: 1, to: 2 }),
  hoop('bl-circle', B, PTS[2], 0.42, { from: 1, to: 2 }),
  rod('bl-rightH', B, PTS[3], [PTS[3][0] + 0.45, PTS[3][1]], { from: 1, to: 2 }),
  rod('bl-rightV', B, PTS[3], [PTS[3][0], PTS[3][1] + 0.45], { from: 1, to: 2 }),
  rod('bl-fifthA', B, [-1.9, 0.55], [1.9, 0.2], { from: 2, material: 'brass', channel: 1 }),
  rod('bl-fifthB', B, [-1.9, -0.75], [1.9, -0.3], { from: 2, material: 'brass', channel: 1 }),
  rod('bl-cross', B, [-1.0, -1.08], [-1.3, 1.05], { from: 2 }),
  ...counters('blk', B, PTS.slice(0, 3), { from: 3 }),
  ...proof('bl-pf', SLATE, POST, { h: 0.15, froms: [0, 0, 0, 0, 0, 0, 0, 3], inks: inksFor(l, [4.4, 8.4, 12.4], [0, 0, 0, 0, 1, 1, 1, 2]) }),
], (l, end) => [
  lab('far', 'the two brass lines meet far off the board', [B.x, B.y + B.H / 2 + 0.35, 0.3], { tone: 'light', size: 'xs', alpha: win(l, 9.2, 9.8, 12.0, 12.4) }),
  lab('blank', 'blank pieces: nothing says what they are', [B.x, B.y + B.H / 2 + 0.35, 0.3], { tone: 'gold', size: 'xs', alpha: win(l, 13.0, 13.6, 16.0, 16.4) }),
  lab('care', 'the rules do not care what pieces are', [B.x, B.y + B.H / 2 + 0.6, 0.3], { tone: 'light', size: 'xs', alpha: end(16.8) }),
  lab('chose', 'their authors chose them to describe space', [B.x, B.y + B.H / 2 + 0.3, 0.3], { tone: 'ember', size: 'xs', alpha: end(17.4) }),
]);

// ================================================ repaint ================================================================
const HILB = ['Hilbert: points, lines, planes', '  = tables, chairs, beer mugs', 'proofs read only the axioms', 'theory: Cn(A) = {σ : A ⊨ σ}', '  closed under consequence', 'axioms: a checker decides', 'all truths of arithmetic:', '  no checker can exist'];
const repaint = set('rp', (l) => [
  floor('rp-floor'),
  ...board('rpb', B),
  rod('rp-line', B, ext(PTS[0], PTS[1], -0.35), ext(PTS[0], PTS[1], 1.6)),
  ...counters('rpc', B, PTS.slice(0, 3), { to: 1 }),
  ...tinyMug('rpmug', B.at(...PTS[0], 0.1), 1.6, { from: 1 }),
  ...tinyTable('rptable', B.at(...PTS[1], 0.1), 1.6, { from: 1 }),
  ...tinyChair('rpchair', B.at(...PTS[2], 0.1), 1.6, { from: 1 }),
  ...proof('rp-pf', SLATE, HILB, { h: 0.15, froms: [0, 0, 1, 2, 2, 3, 3, 3], inks: inksFor(l, [0.4, 4.4, 8.4, 12.4], [0, 0, 1, 2, 2, 3, 3, 3]) }),
], (l, end) => [
  lab('same', 'the same line joins mug and table', [B.x, B.y + B.H / 2 + 0.35, 0.3], { tone: 'gold', size: 'xs', alpha: win(l, 1.0, 1.6, 4.0, 4.4) }),
]);

// ================================================ equivalents ============================================================
const TRI = V.FLAT_PTS.map(([x, y]) => [0.2 + 0.6 * x, -0.85 + 0.6 * y]);
/** Saccheri's figure: a base, two equal legs square to it, and a top that sags, so its two top corners are acute. */
const SACC = [[-1.8, -0.7], ...Array.from({ length: 13 }, (_, k) => [-1.8 + (1.6 * k) / 12, 0.45 - 0.2 * (1 - ((k - 6) / 6) ** 2)]), [-0.2, -0.7], [-1.8, -0.7]];
const EQUIV = ['given postulates 1 to 4:', '5 ⟺ one parallel through P', '5 ⟺ angle sums are 180°', `  here: ${deg(V.FLAT_SUM)}`, 'Saccheri 1733: deny 5,', '  get sums below 180°:', '  strange, no contradiction', 'smuggled in: "points at one', '  distance form a line"'];
const equivalents = set('eq', (l) => [
  floor('eq-floor'),
  ...board('eqb', B),
  rod('eq-line', B, [-1.9, -0.6], [-0.1, -0.6], { to: 3 }),
  ...counters('eqp', B, [[-1.0, 0.3]], { to: 3 }),
  rod('eq-par', B, [-1.9, 0.3], [-0.1, 0.3], { from: 1, to: 3, material: 'gold', channel: 1 }),
  path('eq-tri', B, [...TRI, TRI[0]], { straight: true, from: 2, material: 'brass', channel: 1, thick: 0.028 }),
  ...counters('eqv', B, TRI, { from: 2, r: 0.07 }),
  path('eq-sacc', B, SACC, { straight: true, from: 3, material: 'brass', channel: 1, thick: 0.026 }),
  ...plaque('eq-sum', -1.25, [`sum ${deg(V.FLAT_SUM)}`], { z: 0.7, h: 0.15, ink: 'gold', from: 2 }),
  ...proof('eq-pf', SLATE, EQUIV, { h: 0.15, froms: [0, 1, 1, 2, 3, 3, 3, 4, 4], inks: inksFor(l, [4.4, 8.4, 12.4, 16.6], [0, 0, 0, 1, 2, 2, 2, 3, 3]) }),
], (l, end) => [
  lab('one', 'through P: exactly one parallel', [B.x - 1.0, B.y + 0.62, 0.3], { tone: 'gold', size: 'xs', alpha: win(l, 5.0, 5.6, 8.0, 8.4) }),
  lab('acute', 'Saccheri: the top corners acute', [B.x - 1.0, B.y + B.H / 2 + 0.35, 0.3], { tone: 'ember', size: 'xs', alpha: win(l, 13.0, 13.6, 16.2, 16.6) }),
]);

// ================================================ gap ====================================================================
const AB = 0.9; const A = [-AB / 2, -0.25]; const Bp = [AB / 2, -0.25]; const MEETP = [A[0] + AB * V.MEET.x, A[1] + AB * V.MEET.h];
const PASCH = [[-1.5, -0.95], [0.1, -0.95], [-0.6, 0.35]];
const GAPL = ['proof: a string checked', '  line by line', 'circles about A and B,', `  AB = 1, meet at height`, `  √3/2 ≈ ${V.MEET_H}: h² = ${V.MEET_H2}`, `no fraction squares to ${V.MEET_H2}:`, '  with fractions, a hole', 'Pasch: a line entering a', '  triangle leaves it again', 'axioms: this subject', 'logic: every subject'];
const gap = set('gp', (l) => [
  floor('gp-floor'),
  ...board('gpb', B),
  ...counters('gpab', B, [A, Bp], { to: 3 }),
  hoop('gp-ca', B, A, AB, { from: 1, to: 3, thick: 0.02 }),
  hoop('gp-cb', B, Bp, AB, { from: 1, to: 3, thick: 0.02 }),
  ...counters('gpm', B, [MEETP], { from: 1, to: 2, tint: '#e8c060', r: 0.08 }),
  hoop('gp-hole', B, MEETP, 0.09, { from: 2, to: 3, material: 'wax', tint: '#c8442c', thick: 0.02 }),
  path('gp-tri', B, [...PASCH, PASCH[0]], { straight: true, from: 3, material: 'brass', channel: 1, thick: 0.026 }),
  rod('gp-cut', B, [-1.9, -0.45], [0.6, -0.1], { from: 3 }),
  ...proof('gp-pf', SLATE, GAPL, { h: 0.14, froms: [0, 0, 1, 1, 1, 2, 2, 3, 3, 3, 3], inks: inksFor(l, [0.4, 4.4, 8.4, 12.4], [0, 0, 1, 1, 1, 2, 2, 3, 3, 3, 3]) }),
], (l, end) => [
  lab('meet', 'the picture says they meet here', [B.x + MEETP[0], B.y + MEETP[1] + 0.35, 0.3], { tone: 'gold', size: 'xs', alpha: win(l, 5.0, 5.6, 8.0, 8.4) }),
  lab('hole', 'no point of fractions here', [B.x + MEETP[0], B.y + MEETP[1] + 0.35, 0.3], { tone: 'ember', size: 'xs', alpha: win(l, 9.0, 9.6, 12.0, 12.4) }),
]);

// ================================================ key ====================================================================
const CX = -3.0;
const KEYP = ['A has a model M', '1 suppose A ⊢ σ ∧ ¬σ', '2 soundness: M ⊨ σ ∧ ¬σ', '3 the clauses: no structure', '  makes σ ∧ ¬σ true', '4 so A ⊬ σ ∧ ¬σ   ∎', 'finite M: checked by machine'];
const keySet = set('ky', (l) => {
  const Ch = chest('kych', CX, 0);
  const u = clamp01((l - 4.6) / 3.0) * 2; const i = Math.min(2, Math.floor(u)); const f = u - i;
  const at = l < 4.4 ? [CX - 1.5, Ch.staples[0][1] - 0.24, Ch.front + 0.18] : (() => { const a = Ch.staples[i]; const b = Ch.staples[Math.min(2, i + 1)]; const x = a[0] + (b[0] - a[0]) * ease(f); return [x + 0.55, a[1] - 0.24, Ch.front + 0.18]; })();
  const opened = (k) => (l < 4.6 ? 0 : clamp01((u - k) * 2.5 + 0.4));
  return [
    floor('ky-floor'),
    ...Ch.pieces,
    ...Ch.staples.flatMap((p, k) => hangLock(`kylock${k}`, p, opened(k))),
    ...ironKey('kykey', at, { bits: 3 }),
    ...plaque('ky-lm', 0.1, ['key: 0, 1, 2 with <', ...V.KEY_NAMES.map((n, k) => `${n}: ${TF(V.KEY_LAMPS[k])}`)], { z: 0.7, h: 0.15, from: 1, to: 4, inks: ['gold', ...V.KEY_LAMPS.map((b) => (b ? 'gold' : 'rust'))] }),
    ...proof('ky-pf', SLATE, KEYP, { h: 0.15, froms: [2, 2, 3, 3, 3, 3, 4], inks: inksFor(l, [8.4, 11.8, 15.4, 19.0], [0, 1, 1, 2, 2, 2, 3]) }),
  ];
}, (l, end) => [
  lab('locks', 'three locks: three axioms', [CX, GROUND + 2.0, 0.6], { tone: 'light', size: 'xs', alpha: win(l, 0.8, 1.4, 4.0, 4.4) }),
  lab('metal', 'the key\'s metal: numbers and sets', [CX, GROUND + 0.2, 1.0], { tone: 'gold', size: 'xs', alpha: end(19.4) }),
]);

// ================================================ search =================================================================
const MINI = (k) => [-1.4 + 0.9 * (k % 4), 0.8 - 0.53 * Math.floor(k / 4)];
const CELLS = [[-0.08, 0.08], [0.08, 0.08], [-0.08, -0.08], [0.08, -0.08]];
const SRCH = ['associative: (xy)z = x(yz)', 'identity e: ex = xe = x', 'inverses: xy = yx = e', `n = 2: ${V.SEARCH.n2} tables, ${V.SEARCH.m2} groups`, `n = 3: ${V.SEARCH.n3} tables, ${V.SEARCH.m3} groups`, `relabelled: ${V.SEARCH.c2} and ${V.SEARCH.c3} group`, `n = 4: ${V.TABLES[2]}`, `n = 5: about ${V.TABLES5}`];
const pts = (v) => V.TABLES2.flatMap((t, k) => t.cells.map((c, j) => (c === v ? B.at(MINI(k)[0] + CELLS[j][0], MINI(k)[1] + CELLS[j][1], 0.03) : null)).filter(Boolean));
const search = set('sr', (l) => [
  floor('sr-floor'),
  ...board('srb', B),
  { id: 'sr-zeros', kind: 'spheres', material: 'stone', channel: 2, tint: '#d8d0c2', points: pts(0), radius: 0.055, g: 200, float: 'stones set in tables on an upright board' },
  { id: 'sr-ones', kind: 'spheres', material: 'brass', channel: 2, points: pts(1), radius: 0.055, g: 200, float: 'stones set in tables on an upright board' },
  ...V.TABLES2.map((t, k) => (t.group ? { id: `sr-gold${k}-back`, kind: 'slab', material: 'gold', channel: 1, pos: B.at(...MINI(k), -0.02), size: [0.42, 0.42, 0.02], g: 20, from: 1, float: 'a gold backing behind a table that opens the lock' } : null)).filter(Boolean),
  ...padlock('srlock', -0.1, 0.3, GROUND + 1.35, 0),
  ...proof('sr-pf', SLATE, SRCH, { h: 0.15, froms: [0, 0, 0, 1, 2, 3, 4, 4], inks: inksFor(l, [0.4, 4.4, 8.4, 12.4, 16.4], [0, 0, 0, 1, 2, 3, 4, 4]) }),
], (l, end) => [
  lab('tables', '16 tables: grey 0, brass 1, for aa ab / ba bb', [B.x, B.y + B.H / 2 + 0.35, 0.3], { tone: 'light', size: 'xs', alpha: win(l, 4.8, 5.4, 8.0, 8.4) }),
]);

// ================================================ four ===================================================================
const FP = [[-1.15, 0.6], [1.15, 0.6], [-1.15, -0.75], [1.15, -0.75]];
const EX = V.FOUR_EXAMPLE; const isL = (m) => m[0] === 0 && m[1] === 1; const isMiss = (m) => EX.misses.some((x) => x[0] === m[0] && x[1] === m[1]);
const FOURL = ['points 1, 2, 3, 4', `lines: the ${V.FOUR.lines.length} pairs`, `one line per pair: ${V.FOUR.pairChecks.filter((c) => c.lines === 1).length} of ${V.FOUR.pairChecks.length}`, 'line {1, 2}, point 3:', `  through 3: ${EX.through.map(V.name4).join(' ')}`, `  missing {1, 2}: ${EX.misses.map(V.name4).join(' ')}`, `all ${V.FOUR.parallelChecks.length}: exactly one parallel`, 'a model: the axioms fit;', '  interest is not shown'];
const four = set('fp', (l) => [
  floor('fp-floor'),
  ...board('fpb', B),
  ...V.FOUR.lines.map((m) => rod(`fp-l${m.join('')}`, B, FP[m[0]], FP[m[1]], l >= 8.4 && isL(m) ? { material: 'brass', channel: 1, thick: 0.03 } : l >= 8.4 && isMiss(m) ? { material: 'gold', channel: 1, thick: 0.03 } : {})),
  ...counters('fpc', B, FP, { r: 0.12 }),
  ...FP.map(([u, v], k) => txt(`fp-n${k}`, String(k + 1), B.at(u + (u < 0 ? -0.32 : 0.32), v - 0.08, 0.05), { h: 0.2, ink: 'gold' })),
  ...proof('fp-pf', SLATE, FOURL, { h: 0.15, froms: [0, 0, 1, 2, 2, 2, 3, 3, 3], inks: inksFor(l, [0.4, 4.4, 8.4, 12.4], [0, 0, 1, 2, 2, 2, 3, 3, 3]) }),
], (l, end) => [
  lab('miss', 'brass: line {1, 2}; gold: its one parallel', [B.x, B.y + B.H / 2 + 0.35, 0.3], { tone: 'gold', size: 'xs', alpha: win(l, 9.0, 9.6, 12.0, 12.4) }),
]);

// ================================================ meaning ================================================================
const MEAN = ['interpretation: any structure', '  for the symbols', 'model: every axiom true', 'groups of 2 and 3 elements:', '  both models, not isomorphic', 'a theory: what all its', '  models share (its theorems)', `pq: ${V.PQ.strings} strings x p y q z`, `  theorems ${V.PQ.theorems.length}, true sums ${V.PQ.trueSums.length}`, `  the same strings: ${V.PQ.same ? 'yes' : 'no'}`];
const meaning = set('mn', (l) => {
  const Ch = chest('mnch', CX, 0);
  return [
    floor('mn-floor'),
    ...Ch.pieces,
    ...Ch.staples.flatMap((p, k) => hangLock(`mnlock${k}`, p, 1)),
    ...ironKey('mnkey2', [CX - 0.35, Ch.staples[0][1] - 0.62, Ch.front + 0.12], { bits: 2, from: 1, float: 'a key hung on the chest' }),
    ...ironKey('mnkey3', [CX + 0.75, Ch.staples[0][1] - 0.62, Ch.front + 0.12], { bits: 3, from: 1, float: 'a key hung on the chest' }),
    ...plaque('mn-keys', -0.1, ['key of 2 elements', 'key of 3 elements', 'both open every lock'], { z: 0.7, h: 0.15, from: 1, inks: ['chalk', 'chalk', 'gold'] }),
    ...proof('mn-pf', SLATE, MEAN, { h: 0.14, froms: [0, 0, 0, 1, 1, 2, 2, 3, 3, 3], inks: inksFor(l, [0.4, 4.4, 8.4, 12.4], [0, 0, 0, 1, 1, 2, 2, 3, 3, 3]) }),
  ];
}, (l, end) => [
  lab('two', 'two keys of different size', [CX, GROUND + 2.0, 0.6], { tone: 'gold', size: 'xs', alpha: win(l, 5.0, 5.6, 8.0, 8.4) }),
]);

export const SETS1 = { blank, repaint, equivalents, gap, key: keySet, search, four, meaning };
export { PTS, FP, CX };
