/**
 * Deep dive gf13d1 of the GEB foundations (book gebf), "One number holds a list" (plan section 4, gf13 dive 1; coverage/s4.json
 * scene `quipu`): Cantor's diagonal walk numbers every pair and a fenced search undoes it; a knotted cord stores ⟨3, 1, 2⟩ as
 * 2⁴·3²·5³ = 18000, the +1 making zeros visible; a coded history lets Fibonacci read all its earlier values (course-of-values
 * recursion), the toolkit "x codes a proof of y" will need.
 */
import { makeDive, indexOf, part } from '../../../dive-kit.js';
import { G, A } from '../palettes/kit.js';
import { set, lab, win, floor, proof, inksFor, txt, GROUND, SLATE, plaque, kerb, boardFrame, board, path, cordFrame, pendant, range, ease, clamp01, lerp } from './gf13-kit.js';
import { inkwell } from './gf06-kit.js';
import { phoned, cuts, fr } from './gf13-play.js';
import * as V from './gf13-values.js';

export { PROOFS } from './gf13-rigor.js';

const at = (t, pos, look, span = 10) => ({ at: t, pos, look, span });
const keyed = (play) => ({ ...play, scenes: play.scenes.map((s) => ({ ...s, camera: s.camera.map((c) => (c.at >= s.dur - 0.01 ? { ...c, at: s.dur - 1.6 } : c)), shots: s.shots.map((sh, k) => ({ ...sh, key: `${s.id}#${k}` })) })) });
const first = { dur: 3.0, stagger: 0.6, lift: 0.8 };
const step = (t) => ({ at: t, dur: 1.0, stagger: 0.2 });
const shots = (ts) => [{ at: ts[0], ...first }, ...ts.slice(1).map(step)];
const wide = (d) => [at(0, [-0.25, 0.5, 9.0], [-0.25, -0.7, 0], 10.4), at(d, [0.0, 0.55, 8.7], [-0.15, -0.7, 0], 10.4)];
const T = [0.4, 4.4, 8.4, 12.4, 16.4, 20.4];
const L = (xs) => xs.join(', ');
const pr = (p) => `(${p[0]},${p[1]})`;

const PH = Object.freeze({ grid: fr([-2.7, -0.2, 0], 4.6), slate: fr([2.95, -0.3, 0], 4.6), cord: fr([-2.9, -0.6, 0], 4.8), cordWide: fr([-2.25, -0.7, 0], 5.8), hist: fr([-2.6, -0.5, 0], 5.2) });

export const ANCHORS = G('Writing desk', A('inkwell', 'ink that writes the growing code one factor at a time'), A('quill', 'writes one more factor of the code at each step'));

export const PLAY = Object.freeze(keyed({
  id: 'gf13d1',
  title: 'One number holds a list',
  scenes: [
    {
      id: 'pairs', dur: 24, title: 'A walk along the diagonals',
      beats: [
        { at: T[0], say: 'Cantor pairing walks the diagonals x + y = 0, 1, 2, …' },
        { at: T[1], say: `The first codes: ${V.PAIRS10.slice(0, 5).map(pr).join(', ')}, …` },
        { at: T[2], say: 'π(x, y) = (x+y)(x+y+1)/2 + y: earlier diagonals, then y along this one.' },
        { at: T[3], say: `π(2, 1) = ${V.PI21} and π(3, 4) = ${V.PI34}.` },
        { at: T[4], say: `Back by a fenced search with x, y ≤ z: ${V.PI34} gives (${L(V.UN32)}).` },
        { at: T[5], say: `On the first 1000 codes, ${V.BIJ1000} different pairs: each exactly once.` },
      ],
      camera: phoned(wide(24), cuts([[0, PH.grid], [9.1, PH.slate], [13.1, PH.grid], [21.1, PH.slate]])),
      shots: shots(T),
    },
    {
      id: 'quipu', dur: 26, title: 'A knotted cord',
      beats: [
        { at: T[0], say: 'A knotted cord: one pendant per prime, one knot per unit of its exponent.' },
        { at: T[1], say: `⟨3, 1, 2⟩ ties ${L(V.EXPS)} knots: 2⁴·3²·5³ = ${V.CODE}.` },
        { at: T[2], say: `Each entry gets one knot more, so zeros show: ⟨0, 0⟩ is ${V.EMPTY_CODES[2]}.` },
        { at: T[3], say: `Without the +1, ⟨3, 1, 2⟩ and ⟨3, 1, 2, 0⟩ both give ${V.NO_PLUS[0]}.` },
        { at: T[4], say: `Decoding factors ${V.CODE}: exponents ${L(V.EXPS)}, entries ${L(V.DECODED)}, length ${V.LENGTH}.` },
        { at: T[5], say: `The cord shows its list; ${V.CODE} shows nothing until it is factored.` },
      ],
      camera: phoned(wide(26), cuts([[0, PH.cord], [9.1, PH.cordWide], [17.1, PH.slate], [21.1, PH.cord]])),
      shots: shots(T),
    },
    {
      id: 'history', dur: 24, title: 'A history in one number',
      beats: [
        { at: T[0], say: 'Course of values: h(y) may use every earlier value, as Fibonacci does.' },
        { at: T[1], say: 'Code the history H(y) = ⟨h(0), …, h(y − 1)⟩ as one number.' },
        { at: T[2], say: 'H(y + 1) = H(y) · p(y)^(h(y) + 1): an ordinary primitive recursion.' },
        { at: T[3], say: `Fibonacci, from its history: ${L(V.HIST.values.slice(0, 9))}.` },
        { at: T[4], say: `⟨0, 1, 1, 2, 3⟩ is coded ${V.HIST5}: huge, still primitive recursive.` },
        { at: T[5], say: '"x codes a proof of y" is built from these same tools: gf18.' },
      ],
      camera: phoned(wide(24), cuts([[0, PH.slate], [5.1, PH.hist], [21.1, PH.slate]])),
      shots: shots(T),
    },
  ],
}));

export const INDEX = indexOf(PLAY);

export const CREDIT = Object.freeze({
  text: 'Standard mathematics in our own words: Cantor\'s pairing, prime-power codes of sequences and course-of-values recursion; read before the design: R. Zach and the Open Logic Project, "Recursive Functions", sections on sequences and other recursions (open textbook, CC BY), and the Stanford Encyclopedia of Philosophy, "Recursive Functions", section 2 (coding with exponents nᵢ + 1); on how a knotted cord is built, Wikipedia, "Quipu"',
  href: 'https://plato.stanford.edu/entries/recursive-functions/',
  note: 'No text or figure of Gödel, Escher, Bach is reproduced. Every code, pair and value on screen is computed by js/core/gebf/primrec.js, gf13-cinema.js and cardinal.js; that a code fixes its list rests on unique factorisation, proved in station eighteen. The knots here count exponents, not the decimal digits a real quipu records.',
});

// ================================================ pairs ==================================================================
const GB = boardFrame([-2.7, -0.15, -0.3], 3.6, 2.9);
const N = 5; const uv = (x, y) => [-1.25 + 0.6 * x, -1.0 + 0.48 * y];
const WALK = every(4.6, 10, 0.38);
function every(t0, n, dt) { return range(n).map((k) => t0 + k * dt); }
const PL = ['π(x, y) = (x+y)(x+y+1)/2 + y', 'diagonal s = x + y: s + 1 pairs', 'before it: 1 + 2 + … + s', '  = s(s+1)/2 codes', `π(2, 1) = ${V.TRI21} + 1 = ${V.PI21}`, `π(3, 4) = ${V.TRI34} + 4 = ${V.PI34}`, 'back: μx ≤ z ∃y ≤ z π(x, y) = z', `${V.PI34} → (${L(V.UN32)}),  ${V.PI21} → (${L(V.UN7)})`, `first 1000 codes: ${V.BIJ1000} pairs`];
const pairs = set('pa', (l) => {
  const k = Math.max(-1, WALK.filter((t) => l >= t).length - 1); const shown = l >= 12.4 ? [[2, 1], [3, 4]] : k >= 0 ? [V.PAIRS10[Math.min(k, 9)]] : [];
  const walked = V.PAIRS10.slice(0, Math.max(0, Math.min(k, 9)) + 1);
  const all = []; for (let x = 0; x < N; x += 1) for (let y = 0; y < N; y += 1) all.push([x, y]);
  const lit = (p) => shown.some((q) => q[0] === p[0] && q[1] === p[1]);
  return [
    floor('pa-floor'),
    ...board('pab', GB),
    { id: 'pab-beads', kind: 'spheres', material: 'brass', channel: 2, points: all.filter((p) => !lit(p)).map((p) => GB.at(...uv(...p), 0.08)), radius: 0.07, g: 160, float: 'beads set in the board' },
    shown.length ? { id: 'pab-lit', kind: 'spheres', material: 'gold', channel: 2, points: shown.map((p) => GB.at(...uv(...p), 0.1)), radius: 0.095, g: 40, float: 'a bead lit on the board' } : null,
    walked.length > 1 ? path('pab-walk', GB, walked.map((p) => uv(...p)), { material: 'brass', straight: true, thick: 0.016, from: 1 }) : null,
    ...all.map(([x, y]) => txt(`pab-c${x}${y}`, String(V.PAIR_GRID[x][y]), [GB.x + uv(x, y)[0] + 0.2, GB.y + uv(x, y)[1] + 0.1, GB.z + 0.12], { h: 0.12, ink: lit([x, y]) ? 'gold' : 'chalk', from: 2 })),
    txt('pab-x', 'x →', [GB.x + 1.35, GB.y - 1.3, GB.z + 0.12], { h: 0.13 }),
    txt('pab-y', 'y ↑', [GB.x - 1.62, GB.y + 1.15, GB.z + 0.12], { h: 0.13 }),
    ...proof('pa-pf', SLATE, PL, { h: 0.15, froms: [0, 2, 2, 2, 3, 3, 4, 4, 5], inks: inksFor(l, [0.4, 4.4, 8.4, 12.4, 16.4, 20.4], [0, 2, 2, 2, 3, 3, 4, 4, 5]) }),
  ].filter(Boolean);
}, (l) => [
  lab('walk', 'the gold bead walks the codes in order', [-2.7, GROUND + 3.3, 0.3], { tone: 'gold', size: 'xs', alpha: win(l, 5.0, 5.6, 8.0, 8.4) }),
]);

// ================================================ quipu ==================================================================
const QX = [-4.35, -3.85, -3.35, -2.85]; const QZ = -0.2; const QL = 1.35;
const QPL = ['⟨a₀, …, aₖ⟩ ↦ Π p(i)^(aᵢ + 1)', `⟨3, 1, 2⟩ = 2⁴·3²·5³ = ${V.CODE}`, `⟨⟩ = ${V.EMPTY_CODES[0]},  ⟨0⟩ = ${V.EMPTY_CODES[1]},  ⟨0, 0⟩ = ${V.EMPTY_CODES[2]}`, `no +1: ⟨3, 1, 2⟩ → ${V.NO_PLUS[0]}`, `  and ⟨3, 1, 2, 0⟩ → ${V.NO_PLUS[1]}`, 'entry i: (μe < n, p(i)^(e+1) ∤ n) ∸ 1', `${V.CODE}: exponents ${L(V.EXPS)}`, `  entries ${L(V.DECODED)},  length ${V.LENGTH}`, 'unique: factorisation (station 18)'];
const quipu = set('qp', (l) => {
  const fade = 1 - 0.85 * win(l, 20.6, 22.0); const extra = l >= 8.4;
  return [
    floor('qp-floor'),
    ...cordFrame('qpf', -4.75, -2.45, QZ, { alpha: fade }),
    ...[0, 1, 2].flatMap((i) => pendant(`qpp${i}`, QX[i], QZ, QL, V.EXPS[i], { alpha: fade })),
    ...(extra ? pendant('qpp3', QX[3], QZ, QL, 1, { from: 2, alpha: fade }) : []),
    ...kerb('qpk', -4.7, -2.5, 0.55, [[QX[0], '2'], [QX[1], '3'], [QX[2], '5'], ...(extra ? [[QX[3], '7']] : [])], { h: 0.14 }),
    ...plaque('qp-pv', -1.75, ['2⁴·3²·5³', `= ${V.CODE}`], { z: 0.3, h: 0.15, ink: 'gold', from: 1 }),
    ...plaque('qp-pz', -0.3, ['a 0 entry: one knot', `no +1: ${V.NO_PLUS[0]} = ${V.NO_PLUS[1]}`], { z: 0.3, h: 0.14, inks: ['chalk', 'rust'], from: 2, to: 5 }),
    ...proof('qp-pf', SLATE, QPL, { h: 0.15, froms: [0, 1, 2, 3, 3, 4, 4, 4, 5], inks: inksFor(l, [0.4, 4.4, 8.4, 12.4, 16.4, 20.4], [0, 1, 2, 3, 3, 4, 4, 4, 5]) }),
  ];
}, (l) => [
  lab('knots', 'knots = exponent = entry + 1', [-3.6, GROUND + 2.55, 0.3], { tone: 'light', size: 'xs', alpha: win(l, 5.0, 5.6, 8.0, 8.4) }),
]);

// ================================================ history ================================================================
const HX = (y) => -4.4 + 0.42 * y; const HN = 8; const HT = every(8.8, HN, 0.6);
const PRIMES8 = V.PRIMES10.slice(0, HN);
const HL = ['F(0) = 0,  F(1) = 1', 'F(y) = F(y − 1) + F(y − 2)', 'H(y) = ⟨h(0), …, h(y − 1)⟩', 'H(0) = 1', 'H(y+1) = H(y) · p(y)^(h(y)+1)', `F: ${L(V.HIST.values.slice(0, 6))},`, `  ${L(V.HIST.values.slice(6))}`, `⟨0, 1, 1, 2, 3⟩ = ${V.HIST5}`, 'proof codes: station eighteen'];
const history = set('hi', (l) => {
  const k = l < 8.4 ? 0 : Math.min(HN, HT.filter((t) => l >= t).length);
  return [
    floor('hi-floor'),
    ...cordFrame('hif', -4.75, HX(HN - 1) + 0.35, -0.2),
    ...range(k).flatMap((y) => pendant(`hip${y}`, HX(y), -0.2, 1.45, V.HIST.values[y] + 1)),
    ...kerb('hik', -4.7, HX(HN - 1) + 0.3, 0.55, PRIMES8.slice(0, Math.max(1, k)).map((p, y) => [HX(y), String(p)]), { h: 0.13, H: 0.42 }),
    { id: 'hit-stick', kind: 'slab', material: 'wood', channel: 1, tint: '#8a6a40', pos: [-2.9, GROUND + 0.08, 0.95], size: [2.4, 0.08, 0.1], g: 60 },
    ...(k ? [{ id: 'hit-notches', kind: 'tubes', material: 'iron', tint: '#2a2d32', channel: 1, straight: true, paths: range(k).map((y) => [[-4.0 + 0.3 * y, GROUND + 0.125, 0.98], [-4.0 + 0.3 * y, GROUND + 0.125, 1.02]]), thick: 0.018, g: 8 * k, float: 'notches cut in the tally stick' }] : []),
    ...inkwell('hiw', [-0.55, GROUND, 0.25], { height: 0.9 }),
    ...plaque('hi-pl', 0.6, [`H(5) = ${V.HIST5}`], { z: 1.05, h: 0.13, ink: 'gold', from: 4, to: 5 }),
    ...proof('hi-pf', SLATE, HL, { h: 0.15, froms: [0, 0, 1, 1, 2, 3, 3, 4, 5], inks: inksFor(l, [0.4, 4.4, 8.4, 12.4, 16.4, 20.4], [0, 0, 1, 1, 2, 3, 3, 4, 5]) }),
  ];
}, (l) => [
  lab('pend', 'one pendant per value so far', [-3.2, GROUND + 2.7, 0.3], { tone: 'light', size: 'xs', alpha: win(l, 9.4, 10.0, 12.0, 12.4) }),
]);

export const SETS = Object.freeze({ pairs, quipu, history });
export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });

export const CAST = Object.freeze([
  part('Cantor pairing', 'bead', 'brass', 'pairs',
    'each brass bead on the board is a pair (x, y); the gold bead\'s walk along the diagonals gives each bead its code; the code beside a bead is π(x, y)', 'a dark board on legs with a five by five grid of brass beads, codes chalked beside them',
    'gf13d1.pairs', 'A walk takes steps in time and the board stops at x, y ≤ 4; π is a timeless rule on all pairs, and the grid\'s edge is only where the drawing ends.'),
  part('a prime-power code', 'knotted cord', 'thread', 'quipu',
    'each pendant cord is a prime; its knots are that prime\'s exponent, the entry plus one; the whole cord is one number, the product', 'a primary cord between two wooden posts with pendant cords hanging, each with a cluster of knots',
    'gf13d1.quipu', 'The cord shows its list at a glance while the number 18000 shows nothing until it is factored; the cords fade and leave the bare number on its plaque.'),
  part('the length of a history', 'tally stick', 'wood', 'history',
    'each notch on the tally stick is one value already in the history; the code H(y) has length y, one prime per notch', 'a wooden tally stick lying in front of the cord, a notch cut for each pendant',
    'gf13d1.tally', 'A notch is cut once and stays; a code is not written in time but is the same number however it was found.'),
  part('writing the next factor', 'inkwell', 'ink', 'history',
    'each step dips into the ink once and writes one factor p(y)^(h(y) + 1) onto the code', 'a glass inkwell of real ink on a stone column beside the cord',
    'gf13d1.inkwell', `Ink runs out and a page fills; the code grows without limit, past anything a page could hold (H(9) already has ${String(V.HIST.codes[9]).length} digits).`),
]);
