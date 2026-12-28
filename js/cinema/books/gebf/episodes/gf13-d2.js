/**
 * Deep dive gf13d2 of the GEB foundations (book gebf), "The diagonal that escapes" (plan section 4, gf13 dive 2; coverage/s4.json
 * scene `ledger`): definitions are strings with places in one shortlex list; the interpreter (a stylus) reads any row and always
 * finishes; ten listed functions give the diagonal 0, 2, 4, 9, 16, 120, 5, 1, 7, 81 and d = diagonal + 1 escapes every row; with
 * partial functions the same move proves nothing; GEB's Bluediag.
 */
import { makeDive, indexOf, part } from '../../../dive-kit.js';
import { G, A } from '../palettes/kit.js';
import { set, lab, win, floor, proof, inksFor, txt, GROUND, SLATE, plaque, kerb, block, hourglass, fence, stoneRow, stoneX, range, clamp01, bed, BED_TOP, inkRings } from './gf13-kit.js';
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

const PH = Object.freeze({ cards: fr([-2.6, -0.9, 0], 5.0), slate: fr([2.95, -0.3, 0], 4.6), glasses: fr([0.34, -1.1, 0], 2.6), slateR: fr([3.3, -0.3, 0], 4.6), book: fr([-2.4, -0.1, 0], 5.0), field: fr([-2.2, -0.7, 0], 5.6) });
const D = V.DEFS; const LED = V.LEDGER;

export const ANCHORS = G('Reading room', A('stylus', 'reads and runs one row at a time from outside the rows'), A('drawer', 'holds every definition card in its listed order'), A('magnifying glass', 'looks at one cell of the diagonal at a time'));

export const PLAY = Object.freeze(keyed({
  id: 'gf13d2',
  title: 'The diagonal that escapes',
  scenes: [
    {
      id: 'list', dur: 24, title: 'Every definition has a place',
      beats: [
        { at: T[0], say: 'Every definition is a finite string over a finite alphabet.' },
        { at: T[1], say: `In shortlex order the first one-argument definition is S, at place ${D.cards[0].idx}.` },
        { at: T[2], say: `Up to 4 letters: ${D.count} of ${D.total} strings are such definitions.` },
        { at: T[3], say: 'A mechanical check keeps the well-formed ones: g₀, g₁, g₂, …' },
        { at: T[4], say: 'The stylus finds row n, runs it at x, and always finishes.' },
        { at: T[5], say: 'Yet the stylus itself, ev(n, x), is in no row.' },
      ],
      camera: phoned(wide(24), cuts([[0, PH.cards], [9.1, PH.slate], [13.1, PH.cards]])),
      shots: shots(T),
    },
    {
      id: 'ledger', dur: 26, title: 'The ledger and its stripe', model: 'our sample: ten listed functions',
      beats: [
        { at: T[0], say: 'Row k is gₖ: our sample of ten functions, filled up to the diagonal.' },
        { at: T[1], say: `The diagonal gₖ(k): ${L(LED.diag)}.` },
        { at: T[2], say: `Plus one: ${L(LED.d)}.` },
        { at: T[3], say: 'If d were row k, then gₖ(k) = gₖ(k) + 1. Impossible.' },
        { at: T[4], say: 'So d is computable and total, but not primitive recursive.' },
        { at: T[5], say: 'Nor is the stylus: else d(n) = S(ev(n, n)) would be.' },
      ],
      camera: phoned(wide(26), cuts([[0, PH.book], [13.1, PH.slate], [17.1, PH.book]])),
      shots: shots(T),
    },
    {
      id: 'partial', dur: 24, title: 'Rows with holes',
      beats: [
        { at: T[0], say: 'List all programs, and some never finish on some inputs.' },
        { at: T[1], say: 'Where gₖ(k) has no value, d(k) has none: no contradiction.' },
        { at: T[2], say: 'q(n) = least z with z·z = n: a value only at squares.' },
        { at: T[3], say: `Fenced at n + 1, it hits the fence for ${V.HOLES.fence} of ${V.HOLES.total} n.` },
        { at: T[4], say: 'Keeping only the programs that always finish cannot be done mechanically: gf16.' },
        { at: T[5], say: 'GEB calls the diagonal Bluediag: no BlooP program computes it.' },
      ],
      camera: phoned(wide(24), cuts([[0, PH.glasses], [9.1, PH.field], [17.1, PH.slateR]])),
      shots: shots(T),
    },
  ],
}));

export const INDEX = indexOf(PLAY);

export const CREDIT = Object.freeze({
  text: 'Standard mathematics in our own words: listing the definitions, the interpreter and the diagonal argument, and why it needs total functions; read before the design: R. Zach and the Open Logic Project, "Recursive Functions", sections on non-primitive recursive and partial functions (open textbook, CC BY), and G. Tourlakis, "A Programming Formalism for PR", section 4 (open lecture notes, 2020); on how a ledger is laid out, Wikipedia, "Ledger"',
  href: 'https://www.eecs.yorku.ca/~tgeorge/papers/loop-programs-v2020.pdf',
  note: 'No text or figure of Gödel, Escher, Bach is reproduced. The written form of a definition, its shortlex place, the interpreter and every cell are computed by js/core/gebf/gf13-cinema.js and primrec.js; our written form includes bounded μ, itself primitive recursive. The ten rows are our sample; the proof covers every row. That no program picks out the total ones is stated here and proved in station sixteen.',
});

// ================================================ list ===================================================================
const CX = (k) => -4.2 + 0.72 * k;
const CARD = { w: 0.62, h: 0.42, y: GROUND + 0.56 };
const LIL = [`alphabet: ${V.C.ALPHABET.length} signs`, `  ${V.C.ALPHABET}`, 'order: by length, then', '  by alphabet (shortlex)', ...D.cards.map((c) => `place ${c.idx}: ${c.s}`), `≤ 4 signs: ${D.count} of ${D.total}`, 'ev(n, x): read row n, run at x', '  total, computable'];
const list = set('li', (l) => {
  const shownCards = l < 4.4 ? 0 : D.cards.length;
  return [
    floor('li-floor'),
    { id: 'lid-bottom', kind: 'slab', material: 'wood', channel: 1, tint: '#6b4a2c', pos: [-2.9, GROUND + 0.04, 0], size: [3.5, 0.08, 0.7], g: 60 },
    ...[-1, 1].map((k) => ({ id: `lid-side${k < 0 ? 'L' : 'R'}`, kind: 'slab', material: 'wood', channel: 1, tint: '#5a3d26', pos: [-2.9 + k * 1.72, GROUND + 0.2, 0], size: [0.06, 0.32, 0.7], g: 20 })),
    { id: 'lid-back', kind: 'slab', material: 'wood', channel: 1, tint: '#5a3d26', pos: [-2.9, GROUND + 0.2, -0.33], size: [3.5, 0.32, 0.06], g: 30 },
    { id: 'lid-front', kind: 'slab', material: 'wood', channel: 1, tint: '#5a3d26', pos: [-2.9, GROUND + 0.12, 0.33], size: [3.5, 0.16, 0.06], g: 30 },
    ...range(shownCards).flatMap((k) => [
      { id: `lic${k}-card`, kind: 'slab', material: 'stone', channel: 2, tint: '#e6dcc6', pos: [CX(k), CARD.y, 0.05], size: [CARD.w, CARD.h + 0.2, 0.04], g: 40, from: 1 },
      { ...txt(`lic${k}-s`, D.cards[k].s, [CX(k), CARD.y + 0.12, 0.05 + 0.02 + 0.07], { h: 0.15, ink: 'iron', from: 1 }), tint: '#16161a' },
    ]),
    ...kerb('lik', -4.75, -1.05, 0.75, D.cards.map((c, k) => [CX(k), String(c.idx), 'gold']), { h: 0.13, from: 1 }),
    block('lis', -0.85, 0.2, 0.5, 0.5, 0.4, { from: 4 }),
    { id: 'lis-stylus', kind: 'lathe', material: 'brass', channel: 2, pos: [-0.85, GROUND + 0.5, 0.2], profile: [[0.07, 0], [0.07, 0.05], [0.03, 0.1], [0.03, 0.62], [0.005, 0.74]], g: 60, from: 4 },
    ...plaque('li-ps', -0.85, ['the stylus', 'in no row'], { z: 0.75, h: 0.13, ink: 'rust', from: 5 }),
    ...proof('li-pf', SLATE, LIL, { h: 0.15, froms: [0, 0, 1, 1, ...D.cards.map(() => 1), 2, 4, 4], inks: inksFor(l, [0.4, 4.4, 8.4, 12.4, 16.4], [0, 0, 1, 1, ...D.cards.map(() => 1), 2, 4, 4]) }),
  ];
}, (l) => [
  lab('cards', 'each card: one definition, at its place', [-2.9, GROUND + 1.6, 0.3], { tone: 'light', size: 'xs', alpha: win(l, 5.0, 5.6, 8.0, 8.4) }),
]);

// ================================================ ledger =================================================================
const LB = Object.freeze({ x: -2.55, cw: 0.36, rh: 0.25, z: -0.3 });
const LTOP = GROUND + 3.5; const LLEFT = LB.x - 2.05;
const cellAt = (r, c) => [LLEFT + 0.75 + c * LB.cw, LTOP - 0.35 - (r + 1) * LB.rh, LB.z + 0.03 + 0.08];
const LH = 12 * LB.rh + 0.3; const LYC = LTOP - LH / 2;
const DIAG_T = range(10).map((k) => 4.6 + 0.35 * k); const D_T = range(10).map((k) => 8.6 + 0.35 * k);
const LGL = ['gₖ: the k-th listed function', 'd(k) = gₖ(k) + 1', 'suppose d = gₖ for some k:', '  d(k) = gₖ(k) + 1', '  d(k) = gₖ(k)', '  so gₖ(k) = gₖ(k) + 1: no', 'd: computable, total, not p.r.', 'ev(n, x) p.r. ⇒ d p.r.: no'];
const ledgerSet = set('lg', (l) => {
  const kd = DIAG_T.filter((t) => l >= t).length; const kp = D_T.filter((t) => l >= t).length;
  const out = [
    floor('lg-floor'),
    { id: 'lgb-cover', kind: 'slab', material: 'wood', channel: 1, pos: [LB.x, LYC, LB.z - 0.05], size: [4.3, LH + 0.2, 0.06], g: 80 },
    { id: 'lgb-page', kind: 'slab', material: 'stone', tint: '#24262b', channel: 1, pos: [LB.x, LYC, LB.z], size: [4.1, LH, 0.04], g: 120, k: 0.45 },
    ...[-1, 1].map((k) => ({ id: `lgb-leg${k < 0 ? 'L' : 'R'}`, kind: 'bar', material: 'wood', channel: 1, a: [LB.x + k * 1.55, LYC - LH / 2 + 0.05, LB.z - 0.1], b: [LB.x + k * 1.8, GROUND, LB.z + 0.2], thick: 0.04, g: 16 })),
    ...range(10).map((c) => txt(`lgh-c${c}`, String(c), [cellAt(-1, c)[0], cellAt(-1, c)[1], cellAt(-1, c)[2]], { h: 0.13, ink: 'chalk' })),
  ];
  for (let r = 0; r < 10; r += 1) {
    out.push(txt(`lgr${r}-n`, V.ROW_NAMES[r], [LLEFT + 0.32, cellAt(r, 0)[1], cellAt(r, 0)[2]], { h: 0.13 }));
    for (let c = 0; c <= r; c += 1) out.push(txt(`lgr${r}-c${c}`, String(LED.cells[r][c]), cellAt(r, c), { h: 0.14, ink: c === r && kd > r ? 'gold' : 'chalk' }));
  }
  out.push(txt('lgd-n', 'd', [LLEFT + 0.32, cellAt(10, 0)[1], cellAt(10, 0)[2]], { h: 0.13, ink: 'gold', from: 2 }));
  for (let c = 0; c < Math.min(10, kp); c += 1) out.push(txt(`lgd-c${c}`, String(LED.d[c]), cellAt(10, c), { h: 0.14, ink: 'gold', from: 2 }));
  if (kd) out.push(inkRings('lg-stripe', range(kd).map((k) => cellAt(k, k)), LB.z + 0.04, { from: 1 }));
  out.push(...inkwell('lgw', [0.35, GROUND, 0.35], { height: 0.95 }));
  out.push(block('lgs', 0.35, 1.0, 0.5, 0.25, 0.3, { from: 5 }));
  out.push({ id: 'lgs-stylus', kind: 'lathe', material: 'brass', channel: 2, pos: [0.35, GROUND + 0.25, 1.0], profile: [[0.07, 0], [0.07, 0.05], [0.03, 0.1], [0.03, 0.62], [0.005, 0.74]], g: 60, from: 5 });
  out.push(...proof('lg-pf', SLATE, LGL, { h: 0.15, froms: [0, 2, 3, 3, 3, 3, 4, 5], inks: inksFor(l, [0.4, 4.4, 8.4, 12.4, 16.4, 20.4], [0, 2, 3, 3, 3, 3, 4, 5]) }));
  return out;
}, (l) => [
  lab('stripe', 'the ink stripe: the diagonal', [-2.55, GROUND + 0.25, 0.6], { tone: 'gold', size: 'xs', alpha: win(l, 5.0, 5.6, 8.0, 8.4) }),
]);

// ================================================ partial ================================================================
const PX0 = -4.75; const PN = 17;
const PAL = ['a partial gₖ: gₖ(k) may be missing', '  then d(k) is missing too', 'q(n) = μz (z · z = n): no fence', `fenced at n + 1, n ≤ ${V.HOLES.total - 1}:`, `  witness at ${V.HOLES.total - V.HOLES.fence} squares,`, `  the fence at ${V.HOLES.fence} others`, 'the total ones: not decidable', 'Bluediag: BlooP cannot'];
const partialSet = set('pt', (l) => {
  const sq = range(PN).filter((n) => Number.isInteger(Math.sqrt(n)) && Math.sqrt(n) ** 2 === n);
  return [
    floor('pt-floor'),
    ...fence('ptf', PX0 - 0.3, stoneX(PX0, PN - 1, 0.22) + 0.15, -0.35, 0.25),
    bed('ptb', PX0 - 0.16, stoneX(PX0, PN - 1, 0.22) + 0.02, -0.05, { d: 0.45 }),
    ...stoneRow('pts', PX0, -0.05, PN, l >= 8.4 ? sq : [], { dx: 0.22, y: BED_TOP }),
    ...kerb('ptk', PX0 - 0.3, stoneX(PX0, PN - 1, 0.22) + 0.15, 0.5, range(PN).map((n) => [stoneX(PX0, n, 0.22), String(n), l >= 8.4 && sq.includes(n) ? 'gold' : 'chalk']), { h: 0.13 }),
    ...hourglass('pth', -0.2, 0.0, 0, clamp01((l - 1) / 3), { s: 1.4, grains: 180 }).pieces,
    ...hourglass('ptn', 0.72, 0.0, 0, 0, { s: 1.4, grains: 180 }).pieces,
    { id: 'ptn-plug', kind: 'spheres', material: 'stone', channel: 2, tint: '#5a554e', points: [[0.72, GROUND + 0.06 + 0.43 * 1.4, 0.0]], radius: 0.07, g: 24, float: 'a stone wedged in the neck' },
    ...kerb('ptq', -0.62, 1.12, 0.8, [[-0.2, 'finishes'], [0.72, 'never', 'rust']], { h: 0.14 }),
    ...proof('pt-pf', [3.15, -0.3, -0.2], PAL, { h: 0.14, froms: [0, 1, 2, 3, 3, 3, 4, 5], inks: inksFor(l, [0.4, 4.4, 8.4, 12.4, 16.4, 20.4], [0, 1, 2, 3, 3, 3, 4, 5]) }),
  ];
}, (l) => [
  lab('sq', 'gold: the squares, where q has a value', [-2.6, GROUND + 1.25, 0.3], { tone: 'gold', size: 'xs', alpha: win(l, 9.0, 9.6, 12.0, 12.4) }),
]);

export const SETS = Object.freeze({ list, ledger: ledgerSet, partial: partialSet });
export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });

export const CAST = Object.freeze([
  part('listing the definitions', 'drawer', 'wood', 'list',
    'each card in the drawer is one definition written out; the cards stand in shortlex order and the number on the kerb is the card\'s place', 'a wooden card drawer with stone cards standing in it, their places on a kerb',
    'gf13d2.list', 'A drawer holds a few cards; the list of definitions never ends, and most strings in it are not definitions at all, so the drawer shows only the first few that are.'),
  part('the diagonal escape', 'ledger', 'ink', 'ledger',
    'row k of the ledger is gₖ, column x its value at x; the ink stripe runs through gₖ(k); the gold row d adds one to each striped cell and so differs from every row', 'a dark ledger page on a wooden board on legs, an ink stripe down its diagonal, an inkwell of real ink beside it',
    'gf13d2.ledger', 'A ledger looks finished at any moment, with ten rows; the argument is about every row of an endless list, and the rows here are only our sample.'),
  part('the interpreter', 'stylus', 'brass', 'ledger',
    'the brass stylus reads any row\'s definition and runs it at any column; it writes the ledger but stands beside it, in no row', 'a turned brass stylus standing on a stone block beside the ledger',
    'gf13d2.stylus', 'A stylus is one tool; the interpreter is a function of two arguments, and it is not in the list because the diagonal would then be in it too.'),
  part('a function with holes', 'hourglass', 'glass', 'partial',
    'an hourglass whose neck is blocked never finishes: a program with no value at that input; the open one finishes like a total row', 'two hourglasses on the floor in front, one with a stone wedged in its neck',
    'gf13d2.partial', 'A blocked glass can be seen to be blocked; a program that will never finish usually cannot be told from one that is merely slow.'),
]);
