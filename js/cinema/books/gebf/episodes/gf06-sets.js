/**
 * Film gf06 (book gebf): the first five scenes as sets for the shared dive kit (theatre, galileo, squares, hotel, countable).
 * Every seat a guest takes is the computed image of its old seat (./gf06-values.js MOVES, cardinal.hotel), every heap's
 * height the computed share of squares, every lit plate a computed square.
 */
import { set, lab, win, ease, floor, seat, guests, proof, inksFor, txt, plate, clock, heap, litAt, lerp, GROUND, SEAT } from './gf06-kit.js';
import * as V from './gf06-values.js';

const SX = (n, gap = 0.9) => -5.2 + n * gap;
const range = (n) => Array.from({ length: n }, (_, i) => i);
const row = (id, n, gap, o = {}) => range(n).flatMap((k) => seat(`${id}${k}`, SX(k, gap), k, { lit: (o.lit ?? []).includes(k), z: -0.3 }));
const dots = (id, x) => txt(id, '…', [x, GROUND + 0.6, -0.3], { h: 0.4, ink: 'chalk' });
const G = (xs, o = {}) => ({ ...o, z: -0.3 });

// ================================================ theatre ================================================================
const SAME = ['same size: a bijection A → B', '1  identity   A → A', '2  inverse    B → A', '3  composite  g∘f: A → C'];
const theatre = set('th', (l) => [
  floor('th-floor'),
  ...row('ths', V.SEATS, 0.9),
  dots('th-dots', SX(V.SEATS) + 0.1),
  guests('th-g', range(V.SEATS).map((n) => SX(n)), G()),
  ...proof('th-pf', [3.75, -0.3, -0.2], SAME, { froms: [0, 1, 1, 1], inks: inksFor(l, [0.4, 12.0, 15.6], [0, 1, 2, 2]) }),
], (l, end) => [
  lab('pair', 'guest n in seat n: everyone seated, no seat empty', [SX(3.5), 0.55, 0.3], { tone: 'gold', size: 'xs', alpha: end(4.6) }),
  lab('cnt', 'counting aloud: 1, 2, …, n is a pairing with the set', [SX(3.5), 1.0, 0.3], { tone: 'light', size: 'xs', alpha: win(l, 8.6, 9.2, 11.8, 12.2) }),
  lab('nonum', 'no number was needed to compare them', [SX(3.5), 1.0, 0.3], { tone: 'light', size: 'xs', alpha: end(19.2) }),
]);

// ================================================ galileo ================================================================
const GAP = 0.74; const GX = (n) => SX(n, GAP);
const SQUARE_SEATS = V.GALILEO.map(([, s]) => s);
const GAL = ['n ↦ n²', `n:   ${V.GALILEO.map(([n]) => n).join('  ')}  …`, `n²:  ${V.GALILEO.map(([, s]) => s).join('  ')}  …`, `squares in 1..100: ${V.SQ100}`];
const galileo = set('ga', (l) => {
  const u = ease((l - 4.6) / 2.4);
  return [
    floor('ga-floor'),
    ...range(10).flatMap((k) => seat(`gas${k}`, GX(k), k, { lit: l > 6 && SQUARE_SEATS.includes(k), z: -0.3 })),
    guests('ga-g', range(10).map((n) => GX(n)), G({ to: 1 })),
    guests('ga-g2', SQUARE_SEATS.map((s) => GX(s)), G({ from: 1 })),
    ...V.GALILEO.map(([n, s]) => txt(`ga-n${n}`, String(n), [lerp(GX(n), GX(s), u), SEAT.guest + 0.42, -0.3], { h: 0.24, ink: 'gold' })),
    ...range(6).map((k) => txt(`ga-m${k}`, String(k + 4), [GX(k + 4), SEAT.guest + 0.42, -0.3], { h: 0.24, ink: 'gold', alpha: 1 - win(l, 4.4, 5.6) })),
    ...proof('ga-pf', [3.95, -0.3, -0.2], GAL, { froms: [0, 0, 1, 1], inks: inksFor(l, [0.4, 4.4, 8.6], [0, 1, 2, 3]).map((k, i) => (i === 2 ? (litAt(l, [0.4, 4.4]) >= 1 ? 'gold' : 'chalk') : k)) }),
  ];
}, (l, end) => [
  lab('away', 'guests 4, 5, 6, … walk on to seats 16, 25, 36, …', [GX(5), 1.25, 0.3], { tone: 'light', size: 'xs', alpha: win(l, 6.0, 6.8, 12.4, 12.8) }),
  lab('both', 'every guest seated, every square seat taken once', [GX(4.5), 1.25, 0.3], { tone: 'gold', size: 'xs', alpha: end(13.0) }),
]);

// ================================================ squares ================================================================
const HX = [-2.7, -0.2, 2.3]; const SCALE = 1.8 / V.SQUARES[0].density;
const squares = set('sq', (l) => [
  floor('sq-floor'),
  { id: 'ruler-post', kind: 'slab', material: 'wood', channel: 1, pos: [-4.3, GROUND + 1.0, -0.7], size: [0.14, 2.0, 0.14], g: 40 },
  ...[0.1, 0.05, 0.01].flatMap((d, i) => [
    { id: `ruler-t${i}`, kind: 'bar', material: 'wood', channel: 1, a: [-4.3, GROUND + d * SCALE, -0.63], b: [-4.0, GROUND + d * SCALE, -0.63], thick: 0.025, g: 10 },
    txt(`ruler-n${i}`, `${Math.round(d * 100)}%`, [-4.75, GROUND + d * SCALE, -0.6], { h: 0.18, ink: 'chalk' }),
  ]),
  ...V.SQUARES.map((s, i) => heap(`sq-h${i}`, HX[i], s.density * SCALE, { r: 0.55 + 0.1 * (2 - i), z: -0.7 })),
  ...V.SQUARES.flatMap((s, i) => plate(`sq-p${i}`, HX[i], [`1 to ${s.N}`, `${s.squares} squares`], { z: 1.0, h: 0.15, inks: ['chalk', 'gold'] })),
], (l, end) => [
  lab('pair', 'the pairing n ↔ n² stays perfect at every size', [-0.2, 0.7, 0.3], { tone: 'gold', size: 'xs', alpha: end(5.0) }),
  lab('share', 'share of squares, measured against the ruler', [-3.4, 1.35, 0.3], { tone: 'light', size: 'xs', alpha: end(1.2) }),
]);

// ================================================ hotel ==================================================================
const H = V.HOTEL;
const HOT = ['n ↦ n + 1', `  frees ${H.one.freed} seat: ${H.one.firstFreed[0]}`, 'n ↦ n + 100', `  frees ${H.hundred.freed} seats`, 'n ↦ 2n', `  seats < 1000: ${H.coach.freed} free`];
const onStage = (f) => range(V.SEATS).map(f).filter((s) => s < V.SEATS);
const hotel = set('ho', (l) => [
  floor('ho-floor'),
  ...row('hos', V.SEATS, 0.9),
  dots('ho-dots', SX(V.SEATS) + 0.1),
  guests('ho-g0', range(V.SEATS).map((n) => SX(n)), G({ to: 1 })),
  guests('ho-g1', onStage(V.MOVES.one).map((s) => SX(s)), G({ from: 1, to: 2 })),
  guests('ho-n1', H.one.firstFreed.map((s) => SX(s)), G({ from: 1, to: 2, material: 'ember' })),
  guests('ho-g2', onStage(V.MOVES.coach).map((s) => SX(s)), G({ from: 2 })),
  guests('ho-n2', range(V.SEATS).filter((s) => s % 2 === 1).map((s) => SX(s)), G({ from: 2, material: 'ember' })),
  ...clock('clock', 1.95, { z: -0.3 }),
  ...proof('ho-pf', [4.0, -0.25, -0.2], HOT, { h: 0.16, froms: [0, 1, 1, 1, 2, 2], inks: inksFor(l, [0.4, 4.4, 8.6, 12.8], [-1, 1, 2, 2, 3, 3]) }),
], (l, end) => [
  lab('new', 'a newcomer (ember) takes seat 0', [SX(0) + 0.3, 1.05, 0.3], { tone: 'ember', size: 'xs', alpha: win(l, 5.6, 6.2, 12.4, 12.8) }),
  lab('coach', 'old guests even, the coach odd', [SX(2.5), 1.25, 0.3], { tone: 'ember', size: 'xs', alpha: end(14.0) }),
  lab('clk', 'zero time: a function, no journey', [0.4, 0.75, 0.3], { tone: 'gold', size: 'xs', alpha: end(5.4) }),
]);

// ================================================ countable ==============================================================
const FACES = ['(i)   onto:  ℕ → A', '(ii)  into:  A → ℕ', '(iii) finite, or ≅ ℕ', '(i)⇒(ii): a ↦ least n', V.LEAST.join(' ')];
const repeat = (k) => !V.KEPT.includes(k);
const countable = set('co', (l) => {
  const skip = win(l, 13.2, 14.2);
  return [
    floor('co-floor'),
    ...row('cos', V.SEATS, 0.9),
    dots('co-dots', SX(V.SEATS) + 0.1),
    ...V.LIST.map((x, k) => txt(`co-x${k}`, x, [SX(k), GROUND + 0.86, -0.39 + 0.16], { h: 0.3, ink: repeat(k) && skip > 0.5 ? 'rust' : 'gold' })),
    guests('co-g', range(V.SEATS).map((n) => SX(n)), G({ to: 2 })),
    guests('co-g2', V.KEPT.map((n) => SX(n)), G({ from: 2 })),
    ...proof('co-pf', [3.95, -0.3, -0.2], FACES, { h: 0.145, froms: [0, 0, 0, 1, 1], inks: inksFor(l, [0.4, 4.4, 8.6], [0, 1, 1, 2, 2]).map((k, i) => (i < 3 && litAt(l, [0.4, 4.4]) === 1 ? 'gold' : k)) }),
  ];
}, (l, end) => [
  lab('list', 'a list with repeats: a b a c b d a e …', [SX(3.5), 1.2, 0.3], { tone: 'light', size: 'xs', alpha: end(1.0) * (1 - win(l, 12.6, 13.0)) }),
  lab('skip', 'repeats skipped: a, b, c, d, e keep their first seats', [SX(3.5), 1.2, 0.3], { tone: 'gold', size: 'xs', alpha: end(13.4) }),
  lab('prog', 'listable by a program: far stronger (gf16)', [3.0, 1.6, 0.3], { tone: 'ember', size: 'xs', alpha: end(17.0) }),
]);

export const SETS1 = { theatre, galileo, squares, hotel, countable };
