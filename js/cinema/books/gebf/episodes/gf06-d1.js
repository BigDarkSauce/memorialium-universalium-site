/**
 * Deep dive gf06d1 of the GEB foundations (book gebf), "A path through every pair, fraction and word" (plan section 4, gf06
 * dive 1; coverage/s2.json): stepping stones walked diagonal by diagonal (Cantor pairing, proved, with the hold "Find the
 * stone"), the walk over a grid of countable sets, a root that lists every positive fraction once (Calkin-Wilf), and words in
 * shortlex. Every stamped number is cardinal.pair, every fraction cardinal.calkinWilf, every word cardinal.shortlex.
 */
import { makeDive, indexOf, part } from '../../../dive-kit.js';
import { set, lab, win, floor, proof, inksFor, txt, stones, GROUND } from './gf06-kit.js';
import { field, stamps, path, stoneAt, FX, FZ, unpair } from './gf06-field.js';
import { HOLD } from './gf06-hold.js';
import * as V from './gf06-values.js';
import { phoned, cuts, fr } from './gf06-play.js';

export { PROOFS } from './gf06-rigor.js';

const at = (t, pos, look, span = 10) => ({ at: t, pos, look, span });
const keyed = (play) => ({ ...play, scenes: play.scenes.map((s) => ({ ...s, camera: s.camera.map((c) => (c.at >= s.dur - 0.01 ? { ...c, at: s.dur - 1.6 } : c)), shots: s.shots.map((sh, k) => ({ ...sh, key: `${s.id}#${k}` })) })) });
const first = { dur: 3.0, stagger: 0.6, lift: 0.8 };
const step = (t) => ({ at: t, dur: 1.0, stagger: 0.2 });
const range = (n) => Array.from({ length: n }, (_, i) => i);
const U = V.UN18;

export const PLAY = Object.freeze(keyed({
  id: 'gf06d1',
  title: 'A path through every pair, fraction and word',
  scenes: [
    {
      id: 'pairing', dur: 30, title: 'Stepping stones',
      hold: { at: 29.2, id: 'find' },
      beats: [
        { at: 0.4, say: 'Lay every pair (x, y) of naturals on a field of stones.' },
        { at: 4.4, say: 'A sand path walks the diagonals x + y = 0, 1, 2, …' },
        { at: 8.6, say: 'Diagonal w holds w + 1 stones, so it starts at w(w + 1)/2.' },
        { at: 12.8, say: 'π(x, y) = (x + y)(x + y + 1)/2 + y.', concept: 'Cantor pairing' },
        { at: 17.0, say: `π(2, 3): diagonal ${U.w} starts at ${U.triangular}, plus ${U.y} steps: ${V.PAIR23}.` },
        { at: 21.2, say: `Back from ${V.PAIR23}: the largest triangular number not above it is ${U.triangular}.` },
        { at: 25.4, say: `w = ${U.w}, y = ${U.y}, x = ${U.x}. Your turn: find three stones.` },
      ],
      camera: phoned([at(0, [0.4, 3.3, 6.8], [-0.4, -1.5, -0.6], 8), at(30, [0.6, 3.6, 6.4], [-0.6, -1.5, -0.8], 7.5)], cuts([[0, fr([-1.1, -1.0, 0], 4.8)], [13.5, fr([2.5, -0.9, 0], 4.0)], [17.7, fr([-1.1, -1.0, 0], 4.8)]])),
      shots: [{ at: 0.4, ...first }, step(4.4), step(8.6), step(21.2)],
    },
    {
      id: 'union', dur: 14, title: 'Rows of lists',
      beats: [
        { at: 0.4, say: 'Let row i of the field be the list of a countable set Aᵢ.' },
        { at: 4.6, say: 'The same walk then lists the union of all the rows.' },
        { at: 8.8, say: 'Choosing one list per row, endlessly often, quietly uses countable choice.' },
      ],
      camera: phoned([at(0, [0.6, 3.6, 6.4], [-0.6, -1.5, -0.8], 7.5), at(14, [0.8, 3.4, 6.8], [-0.4, -1.4, -0.6], 8)], cuts([[0, fr([-1.45, -1.2, 0], 5.2)]])),
      shots: [{ at: 0.4, ...first }],
    },
    {
      id: 'rationals', dur: 29, title: 'A root of fractions',
      beats: [
        { at: 0.4, say: `The integers line up too: ${V.INTS.join(', ')}, …` },
        { at: 4.4, say: 'Fractions fill every gap between the integers. Surely more?' },
        { at: 8.4, say: 'A root grows from 1/1: a/b splits into a/(a+b) and (a+b)/b.' },
        { at: 12.6, say: `Read it row by row: ${V.CW10.slice(0, 7).join(', ')}, …`, concept: 'enumeration of ℚ' },
        { at: 16.8, say: 'Climbing down undoes Euclid\'s algorithm: each fraction has one place.' },
        { at: 21.0, say: 'First 524 288 terms: all different, all 127 with p + q ≤ 20.' },
        { at: 25.2, say: 'Dense is about order; countable is about pairing.' },
      ],
      camera: phoned([at(0, [0.0, 0.8, 9.6], [0.0, 0.1, 0], 10), at(29, [0.3, 0.9, 9.2], [0.1, 0.1, 0], 10)], cuts([[0, fr([-0.45, -0.3, 0], 6.2)], [9.1, fr([3.6, -0.6, 0], 4.0)], [13.3, fr([-0.45, -0.3, 0], 6.2)], [21.7, fr([3.6, -0.6, 0], 4.0)], [25.9, fr([-0.45, -0.3, 0], 6.2)]])),
      shots: [{ at: 0.4, ...first }, step(8.4), step(12.6)],
    },
    {
      id: 'strings', dur: 25, title: 'Words in line',
      beats: [
        { at: 0.4, say: 'Words over a, b: shortest first, then alphabetically.', concept: 'shortlex' },
        { at: 4.4, say: `${V.SHORTLEX.slice(0, 8).join(', ')}, …: every word gets a place.` },
        { at: 8.4, say: `Up to length 3 there are ${V.UPTO3} words: (2⁴ − 1)/(2 − 1).` },
        { at: 12.6, say: 'Alphabetical order alone fails: a, aa, aaa, … never reaches b.' },
        { at: 16.8, say: 'MIU theorems, TNT proofs, BlooP programs: all countable.' },
        { at: 21.0, say: 'Listing every string decides nothing about which are theorems.' },
      ],
      camera: phoned([at(0, [0.0, 2.4, 8.6], [0.0, -0.9, -0.6], 9.5), at(25, [0.3, 2.5, 8.3], [0.1, -0.9, -0.6], 9.5)], cuts([[0, fr([-0.6, -1.0, 0], 5.8)], [9.1, fr([4.3, -0.7, 0], 3.8)], [17.5, fr([-0.6, -1.0, 0], 5.8)]])),
      shots: [{ at: 0.4, ...first }, step(4.4), step(12.6)],
    },
  ],
}));

export const INDEX = indexOf(PLAY);

export const CREDIT = Object.freeze({
  text: 'Standard mathematics in our own words: the Cantor pairing function, the Calkin-Wilf enumeration of the rationals and shortlex order; on Wikipedia, Pairing function and Calkin–Wilf tree (CC BY-SA 4.0)',
  href: 'https://en.wikipedia.org/wiki/Pairing_function',
  note: 'No text or figure of Gödel, Escher, Bach is reproduced. Every number and word on screen is computed by js/core/gebf/cardinal.js and gf06-cinema.js.',
});

// ================================================ pairing ================================================================
const PF = ['π(x, y) = T(x + y) + y', 'T(w) = w(w + 1)/2', '1  blocks from T(w) tile ℕ', '2  y = n − T(w), 0 ≤ y ≤ w', '3  x = w − y: one pair each  ∎'];
const pairing = set('pa', (l) => [
  floor('pa-floor'),
  field('pa-field'),
  path('pa-p0', 0, 2, { to: 1 }), path('pa-p1', 0, 9, { from: 1, to: 2 }), path('pa-p2', 0, 27, { from: 2 }),
  ...stamps('pa-n', 6, (z) => win(l, 0.6 + 0.35 * z, 1.0 + 0.35 * z), { ink: (z) => (l > 17.0 && z === V.PAIR23 ? 'gold' : z >= U.triangular && z < U.triangular + U.w + 1 && l > 21.2 ? 'gold' : 'chalk') }),
  path('pa-back', U.triangular, V.PAIR23, { from: 3, material: 'ember', g: 120 }),
  ...proof('pa-pf', [2.5, -0.75, -1.6], PF, { h: 0.16, froms: [0, 0, 2, 2, 2], inks: inksFor(l, [0.4, 8.6, 12.8], [1, 1, 2, 2, 2]).map((k, i) => (i < 2 && l > 12.8 ? 'gold' : k)) }),
], (l, end) => [
  lab('d', 'diagonal x + y = w', [FX(4), 0.6, FZ(11)], { tone: 'light', size: 'xs', alpha: win(l, 5.0, 5.8, 16.6, 17.0) }),
  lab('t', `diagonal ${U.w} starts at ${U.triangular}`, [FX(4), 0.6, FZ(11)], { tone: 'gold', size: 'xs', alpha: end(17.4) }),
]);

// ================================================ union ==================================================================
const union = set('un', (l) => [
  floor('un-floor'),
  field('un-field'),
  path('un-p', 0, 27),
  ...range(4).map((i) => txt(`un-a${i}`, `A${'₀₁₂₃₄'[i]}`, [FX(-1.7), GROUND + 0.3, FZ(i)], { h: 0.22, ink: 'gold' })),
  ...range(3).flatMap((i) => range(3).map((j) => txt(`un-e${i}${j}`, `a${'₀₁₂'[i]}${'₀₁₂'[j]}`, [stoneAt(j, i)[0], GROUND + 0.4, stoneAt(j, i)[2]], { h: 0.17, ink: 'chalk' }))),
], (l, end) => [
  lab('row', 'row i: the list aᵢ₀, aᵢ₁, aᵢ₂, …', [FX(4), 1.0, FZ(11)], { tone: 'light', size: 'xs', alpha: win(l, 1.0, 1.8, 8.6, 9.0) }),
  lab('ch', 'one list chosen for every row: countable choice', [FX(4), 1.0, FZ(11)], { tone: 'ember', size: 'xs', alpha: end(9.2) }),
]);

// ================================================ rationals ==============================================================
const TREE = (() => { const lv = [[[1, 1]]]; for (let k = 1; k < 4; k += 1) lv.push(lv[k - 1].flatMap((f) => V.C.cwChildren(f))); return lv; })();
const nodeAt = (k, i) => { const n = TREE[k].length; return [-3.0 + ((i + 0.5) / n) * 6.0 - 0.45, -0.75 + k * 0.78, -0.2]; };
const RAT = ['children: a/(a+b), (a+b)/b', 'next = 1/(2⌊x⌋ − x + 1)', `ℤ: ${V.INTS.join(', ')}, …`];
const rationals = set('ra', (l) => {
  const grown = (k) => (k <= 1 ? 1 : win(l, 8.6 + (k - 1) * 1.2, 9.6 + (k - 1) * 1.2));
  const roots = [{ id: 'ra-trunk', kind: 'tubes', material: 'root', channel: 1, paths: [[[nodeAt(0, 0)[0], GROUND, -0.2], [nodeAt(0, 0)[0], nodeAt(0, 0)[1], -0.2]]], thick: 0.09, g: 60 }];
  for (let k = 1; k < 4; k += 1) {
    roots.push({ id: `ra-br${k}`, kind: 'tubes', material: 'root', channel: 1, thick: 0.05 - k * 0.01, g: 40 * 2 ** k, alpha: grown(k), from: k >= 2 ? 1 : 0,
      paths: TREE[k].map((_, i) => { const a = nodeAt(k - 1, Math.floor(i / 2)); const b = nodeAt(k, i); return [[a[0], a[1], a[2]], [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 0.08, a[2]], [b[0], b[1], b[2]]]; }) });
  }
  return [
    floor('ra-floor'),
    ...roots,
    ...TREE.flatMap((lv, k) => lv.map((f, i) => txt(`ra-f${k}${i}`, `${f[0]}/${f[1]}`, nodeAt(k, i).map((v, d) => (d === 2 ? v + 0.15 : v)), { h: 0.2, ink: l > 12.6 && V.CW10.includes(`${f[0]}/${f[1]}`) && TREE.slice(0, k).flat().length + i < 10 ? 'gold' : 'chalk', alpha: k <= 1 ? 1 : grown(k) }))),
    ...proof('ra-pf', [3.6, -0.6, -0.4], RAT, { h: 0.16, inks: ['chalk', l > 16.8 ? 'gold' : 'chalk', l < 4.4 ? 'gold' : 'chalk'] }),
  ];
}, (l, end) => [
  lab('dense', 'between any two fractions lies another', [0, 2.35, 0.3], { tone: 'light', size: 'xs', alpha: win(l, 4.6, 5.4, 8.2, 8.6) }),
  lab('once', 'each fraction once, in lowest terms', [0, 2.35, 0.3], { tone: 'gold', size: 'xs', alpha: end(17.0) }),
]);

// ================================================ strings ================================================================
const LAYERS = [1, 2, 4, 8].map((n, k) => V.SHORTLEX.slice(n - 1, 2 * n - 1)).map((ws, k) => ws.map((w, i) => ({ w, k, i })));
const wordAt = (k, i, n) => [-3.6 + ((i + 0.5) / n) * 6.0, GROUND, 0.9 - k * 0.9]; // rows far enough apart that a tag never hides the words behind it
const WORD_R = 0.12;
const word = (id, w, p, ink) => {
  const top = GROUND + 2 * WORD_R; const width = Math.max(0.42, w.length * 0.12 + 0.18);
  return [
    { id: `${id}-tag`, kind: 'slab', material: 'wood', channel: 1, tint: '#4a3524', pos: [p[0], top + 0.14, p[2]], size: [width, 0.28, 0.05], g: 18 },
    txt(`${id}-w`, w, [p[0], top + 0.14, p[2] + 0.025 + 0.13], { h: 0.2, ink }),
  ];
};
const STR = [`≤ 3 letters: ${V.UPTO3} words`, '(kⁿ⁺¹ − 1)/(k − 1), k = 2', 'dictionary order:', `  ${V.DICT.join(', ')}, …`, '  never reaches b'];
const strings = set('st', (l) => {
  const all = LAYERS.flat(); const pts = all.map(({ k, i }) => wordAt(k, i, LAYERS[k].length));
  return [
    floor('st-floor'),
    stones('st-st', pts.map((p) => [p[0], GROUND + WORD_R, p[2]]), { r: WORD_R }),
    ...all.flatMap(({ w, k, i }, n) => word(`wd${n}`, w, pts[n], l > 4.4 && n < 8 ? 'gold' : 'chalk')),
    { id: 'st-path', kind: 'cloud', material: 'sand', body: false, from: 1, g: 420, points: (j, cnt) => { const u = (j / cnt) * (pts.length - 1); const a = Math.floor(u); const f = u - a; const p = pts[a]; const q = pts[Math.min(pts.length - 1, a + 1)]; return [p[0] + (q[0] - p[0]) * f, GROUND + 0.03, p[2] + (q[2] - p[2]) * f + Math.sin(j) * 0.04]; } },
    ...proof('st-pf', [4.3, -0.6, -1.6], STR, { h: 0.15, froms: [0, 0, 2, 2, 2], inks: inksFor(l, [0.4, 8.4, 12.6], [1, 1, 2, 2, 2]) }),
  ];
}, (l, end) => [
  lab('lay', 'one layer per length: 1, 2, 4, 8 words', [-0.6, 0.0, -1.6], { tone: 'light', size: 'xs', alpha: win(l, 1.0, 1.6, 16.6, 17.0) }), // gives way to 'prog' at the same place
  lab('prog', 'programs and proofs are finite strings too', [-0.6, 0.0, -1.6], { tone: 'gold', size: 'xs', alpha: win(l, 17.0, 17.8) }),
]);

export const SETS = Object.freeze({ pairing, union, rationals, strings });
export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, hold: HOLD, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });

export const CAST = Object.freeze([
  part('the pairing enumeration', 'stepping stones', 'stone', 'pairing',
    'stone (x, y) is a pair; its stamped number is π(x, y); the diagonal x + y = w is one stretch of the walk', 'a field of stepping stones numbered diagonal by diagonal',
    'gf06d1.pairing', 'A path suggests time and before and after, while the enumeration is one bijection given all at once.'),
  part('the walk itself', 'sand', 'sand', 'pairing',
    'the sand path runs from each stone to the next number: up a diagonal, or across to the start of the next', 'a path of sand laid between the stones',
    'gf06d1.path', 'The field is endless only toward larger x and y, and no walker ever reaches its end.'),
  part('the enumeration of the fractions', 'root', 'root', 'rationals',
    'a/b branches into a/(a+b) and (a+b)/b; read row by row the root lists every positive fraction once', 'a root growing a fraction at every fork',
    'gf06d1.rationals', 'A real root branches as it likes, while this one has exactly two children per fork and every fraction somewhere.'),
  part('a word on the list', 'name tag', 'wood', 'strings',
    'each finite word sits on its own tag, laid out by length and then alphabetically', 'wooden tags on stones in layers by length',
    'gf06d1.strings', 'Tags on a field are finitely many, while the list of words never ends; only finite words ever get a tag.'),
]);
