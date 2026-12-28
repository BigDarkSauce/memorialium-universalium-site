/**
 * Episode 6, deep dive 7: "Ground bass, nine canons and a gold box" (plan s4.dv14; the dialogue Aria with Diverse
 * Variations, in our words). It branches from the riddle canons: thirty sheets over one brass ground, every third a canon
 * a step wider, nine in all (the dialogue's teller says ten: the film counts and says so); fourteen more sheets from 1974
 * and a glass jar whose count no draw can settle; a book padded past its end and a glass that hunts the seam by letter
 * frequency, finding it in some books and missing it in others; a gold box whose lid's diagonal, moved back one letter,
 * spells Cantor. Every count is computed (js/core/geb/canons-cinema.js); the ground bass is Bach's (public domain).
 */
import { withModels } from '../dive-kit.js';
import { GROUND, INTERVAL_NAMES, variation, goldbergCanons, record, BOOKS, makeBook, findSeam, seamFound, LID, diagonal, backOne, diagonalWord } from '../../core/geb/canons-cinema.js';
import { makeDive, part, P, indexOf, every, at, set, lab, win, board, span } from './ep06-dives.js';
import { rod, legs, rail } from './ep05-legs.js';
import { phoneKeys } from './ep06-stand-c.js'; // a phone frame on every camera key the scene already has

const CANONS = goldbergCanons();

// ---- scene 1: thirty sheets over one ground ----------------------------------------------------------------------
const SX = (v) => -4.35 + (v - 1) * 0.3;
const sheetY = 0.65;
const BASE_TOP = -1.675; // the top of the stone base the sheets and rails stand on
const GROUND_FLOAT = 'a diagram: the ground\'s eight notes drawn by pitch over the line they sit on';
function bass(l) {
  const out = [
    { kind: 'slab', material: 'stone', channel: 1, pos: [0, -1.85, -0.2], size: [9.8, 0.35, 1.6], g: 260, k: 0.4 },
    { kind: 'bar', material: 'brass', channel: 2, a: [-4.7, -1.35, 0.2], b: [4.7, -1.35, 0.2], thick: 0.05, g: 120, float: GROUND_FLOAT },
    ...GROUND.map((m, i) => ({ kind: 'bar', material: 'brass', channel: 2, a: [-4.4 + i * 1.12, -1.1 + (m - 31) * 0.04, 0.25], b: [-3.5 + i * 1.12, -1.1 + (m - 31) * 0.04, 0.25], thick: 0.06, g: 40, float: GROUND_FLOAT })),
  ];
  for (let v = 1; v <= 30; v += 1) {
    const x = variation(v); const shown = span(l, 1.0 + v * 0.12, 1.6 + v * 0.12);
    out.push({ kind: 'slab', material: x.canon ? 'gold' : x.quodlibet ? 'brass' : 'chalk', channel: 1, pos: [SX(v), sheetY, 0], size: [0.24, 2.4, 0.04], g: 40, alpha: Math.max(0.15, shown) });
    if (x.canon) {
      const k = v / 3 - 1;
      out.push({ kind: 'spheres', material: 'glass', channel: 2, points: [[SX(v), -0.35 + k * 0.22, 0.08]], radius: 0.07, g: 12, alpha: span(l, 16.0 + k * 0.5, 16.6 + k * 0.5) });
      out.push({ kind: 'text', text: String(k + 1), pos: [SX(v), 2.15, 0.1], height: 0.26, font: 'serif', material: 'gold', channel: 3, alpha: span(l, 21.2 + k * 0.4, 21.8 + k * 0.4) });
    }
  }
  // the thirty sheets stand on one thin iron rail along their feet
  out.push(...rail('bass-sheets', SX(1) - 0.2, SX(30) + 0.2, sheetY - 1.2, 0, { floorY: BASE_TOP }));
  return out;
}
const bassLabels = (l, end) => [
  lab('ground', 'the ground: G F♯ E D B C D G, under all thirty', [0, -2.45, 0.3], { tone: 'gold', alpha: win(l, 6.0, 15.6) }),
  lab('wider', CANONS.map((c) => c.interval).join(' · '), [0, 2.75, 0.3], { tone: 'light', size: 'xs', alpha: win(l, 16.4, 25.8) }),
  lab('nine', `canons at variations ${CANONS.map((c) => c.v).join(', ')}: ${CANONS.length}, not ten`, [0, -2.45, 0.3], { tone: 'gold', size: 'md', alpha: win(l, 26.8, 30.6) }),
  lab('quod', '30: a quodlibet, two popular songs over the ground', ([SX(30) - 0.8, 2.3, 0.3]).map((v, i) => v + [0, 0.3, 0][i]), { tone: 'light', alpha: end(31.4) }),
];

// ---- scene 2: fourteen more, and a jar -----------------------------------------------------------------------------
const JAR = [2.9, -0.4, 0.2];
const FOURTEEN_BOARD = board([2.9, 1.65, 0], ['30 + 14 = 44', 'g = ?'], { h: 0.32, font: 'mono', ink: 'gold', pad: 0.5 });
function fourteen(l) {
  const slide = span(l, 1.0, 6.0);
  return [
    { kind: 'slab', material: 'stone', channel: 1, pos: [0, -1.85, -0.2], size: [9.8, 0.35, 1.6], g: 260, k: 0.4 },
    ...Array.from({ length: 30 }, (_, i) => ({ kind: 'slab', material: variation(i + 1).canon ? 'gold' : 'chalk', channel: 1, pos: [-4.4 + i * 0.12, 0.3, -0.2 + i * 0.01], size: [0.08, 2.0, 0.6], g: 14 })),
    ...Array.from({ length: 14 }, (_, i) => ({ kind: 'slab', material: 'wax', channel: 1, pos: [-0.6 + i * 0.12 * slide - 0.9 * (1 - slide), 0.3, -0.2], size: [0.08, 2.0, 0.6], g: 14 })),
    { kind: 'spheres', material: 'glass', channel: 2, points: [JAR], radius: 1.05, g: 300 },
    { kind: 'spheres', material: 'gold', channel: 2, points: Array.from({ length: 23 }, (_, i) => [JAR[0] + ((i * 0.618) % 1 - 0.5) * 1.1, JAR[1] - 0.6 + Math.floor(i / 6) * 0.22, JAR[2] + ((i * 0.381) % 1 - 0.5) * 0.9]), radius: 0.1, g: 120, float: 'a count: the jar\'s beads, drawn loose inside the glass that holds them' },
    ...FOURTEEN_BOARD,
    // the sheets stand on a thin rail, the jar on a short pin with a seat, the board on two thin rods behind it
    ...rail('fourteen-sheets', -4.55, 1.15, -0.7, -0.05, { floorY: BASE_TOP }),
    { id: 'fourteen-jar-seat', kind: 'disc', material: 'iron', channel: 1, tint: '#4a4440', pos: [JAR[0], JAR[1] - 1.02, JAR[2]], radius: 0.28, thick: 0.02, rot: [Math.PI / 2, 0, 0] },
    rod('fourteen-jar-post', [JAR[0], JAR[1] - 1.03, JAR[2]], { floorY: BASE_TOP, thick: 0.03 }),
    ...legs('fourteen-board', FOURTEEN_BOARD[0], { back: true, spread: 0.45, floorY: BASE_TOP }),
  ];
}
const fourteenLabels = (l, end) => [
  lab('bwv', 'the 14 canons (BWV 1087), found in 1974, on the first 8 notes of the ground', [-1.6, 0.85, 0.3], { tone: 'light', alpha: win(l, 6.0, 15.6) }),
  lab('rec', `a stack of g sheets, all drawn, shows the same record as a stack of g + 1 after g draws: checked for g = 30 to 49`, [0, -2.45, 0.3], { tone: 'gold', size: 'xs', alpha: win(l, 21.6, 25.6) }),
  lab('brk', 'a jar can be broken open; some finite unknowns cannot', [0, -2.45, 0.3], { tone: 'dim', alpha: end(26.4) }),
];

// ---- scene 3: the book and the seam -----------------------------------------------------------------------------------
const SHOW = BOOKS[14]; const SHOWN = makeBook(SHOW.seed, SHOW.seam, SHOW.alpha); const SHOWF = findSeam(SHOWN);
const HARD = BOOKS[1]; const HARDN = makeBook(HARD.seed, HARD.seam, HARD.alpha); const HARDF = findSeam(HARDN);
const PX = (b) => -4.3 + b * 0.22;
const BOOK_BASE = Object.freeze({ pos: [0, -1.5, -0.3], size: [9.6, 0.3, 1.6] }); const BOOK_TOP = -1.35;
// the title board stands on two thin rods that run down between two blocks of text
const TITLE_RODS = Object.freeze([12, 26].map((b, i) => rod(`book-title-post${'LR'[i]}`, [PX(b) + 0.11, 2.4, -0.096], { floorY: BOOK_TOP, to: 1 })));
const lensAt = (l, f) => { const u = span(l, 21.2, 25.0); return [PX(Math.round(u * f.at)), 1.6, 0.6]; };
function book(l) {
  const hard = l >= 26.0; const blocks = hard ? HARDN : SHOWN; const f = hard ? HARDF : SHOWF;
  const lens = hard ? [PX(f.at), 1.6, 0.6] : lensAt(l, f);
  return [
    { kind: 'slab', material: 'stone', channel: 1, pos: [0, -1.5, -0.3], size: [9.6, 0.3, 1.6], g: 220, k: 0.4 },
    ...blocks.map((e, b) => ({ kind: 'slab', material: (hard ? b < HARD.seam : b < SHOW.seam) ? 'wax' : 'chalk', channel: 1, pos: [PX(b), -1.3 + e * 10, 0], size: [0.16, e * 20, 0.5], g: 20 })),
    { kind: 'lens', material: 'glass', channel: 2, pos: lens, radius: 0.42, thick: 0.1, g: 120, from: 1 },
    { kind: 'bar', material: 'brass', channel: 2, a: [lens[0], lens[1] - 0.42, lens[2]], b: [lens[0] + 0.3, lens[1] - 1.1, lens[2]], thick: 0.05, g: 30, from: 1 },
    { kind: 'bar', material: 'gold', channel: 2, a: [PX(f.at) - 0.11, -1.4, 0.4], b: [PX(f.at) - 0.11, 1.1, 0.4], thick: 0.025, g: 40, alpha: span(l, 24.4, 25.0), from: 1, float: 'a marker: the seam the glass found, drawn as a gold line' },
    ...board([0, 2.55, 0], ['Copper, Silver, Gold'], { h: 0.36, ink: 'gold', pad: 0.6, to: 1 }),
    // the base on two short legs; the reading glass on a thin stand under its handle
    ...legs('book-base', BOOK_BASE), ...TITLE_RODS, rod('book-lens-stand', [lens[0] + 0.3, lens[1] - 1.1, lens[2]], { from: 1 }),
  ];
}
const bookLabels = (l, end) => [
  lab('metals', 'copper: Gödel · silver: Escher · gold: Bach', [0, 1.9, 0.3], { tone: 'light', alpha: win(l, 5.6, 15.6) }),
  lab('axis', 'each bar: one block of text, its height the share of the letter e', [0, -2.1, 0.3], { tone: 'light', size: 'xs', alpha: win(l, 16.4, 33.4) }),
  lab('found', `story then padding: the glass marks the seam at block ${SHOWF.at} (true ${SHOW.seam})`, [0, 2.6, 0.3], { tone: 'gold', alpha: win(l, 25.0, 25.9) }),
  lab('miss', `padding close to the story: the glass guesses ${HARDF.at}, the seam is at ${HARD.seam}`, [0, 2.6, 0.3], { tone: 'ember', alpha: win(l, 26.4, 33.4) }),
  lab('all', `20 books: found in ${BOOKS.filter(seamFound).length}; every padding far from the story is caught, every near copy slips by`, [0, -2.65, 0.3], { tone: 'gold', size: 'xs', alpha: win(l, 27.4, 33.4) }),
];

// ---- scene 4: the lid --------------------------------------------------------------------------------------------
const EM = 0.24 * 0.6; const LX0 = -2.6; const LY = (k) => 1.55 - k * 0.52;
function lid(l) {
  const slide = span(l, 16.0, 18.0); const cut = l >= 17.0;
  const out = [
    { kind: 'slab', material: 'gold', channel: 1, pos: [0, -0.1, -0.45], size: [7.4, 4.4, 0.6], g: 300 },
    { kind: 'slab', material: 'iron', channel: 1, pos: [0, 0.25, -0.1], size: [6.4, 3.6, 0.1], g: 200 },
  ];
  LID.forEach((name, k) => [...name].forEach((ch, i) => {
    if (ch === ' ') return;
    const diag = i === k;
    out.push({ kind: 'text', text: diag && cut ? backOne(ch) : ch, pos: [LX0 + i * EM * 1.25, LY(k) + (diag ? 0.12 * Math.sin(Math.PI * slide) : 0), 0.0 + (diag ? 0.08 + 0.25 * Math.sin(Math.PI * slide) : 0)], height: diag ? 0.34 : 0.24, font: 'mono', material: diag ? 'chalk' : 'gold', channel: 3 });
  }));
  out.push(...[...diagonalWord()].map((ch, k) => ({ kind: 'text', text: ch, pos: [1.0 + k * 0.34, -1.1, 0.05], height: 0.42, font: 'serif', material: 'chalk', channel: 3, from: 1 })));
  return out;
}
const lidLabels = (l, end) => [
  lab('diag', `the diagonal: ${diagonal().join(', ')}`, [0, 2.45, 0.3], { tone: 'light', alpha: win(l, 11.0, 15.6) }),
  lab('cantor', `back one letter each: ${diagonalWord()} · Bach in Leipzig was the Thomaskantor`, [0, 2.45, 0.3], { tone: 'gold', alpha: win(l, 18.2, 21.0) }),
  lab('differs', LID.map((n, k) => `${n}: ${n[k]}≠${diagonalWord()[k]}`).join(' · '), [0, -2.55, 0.3], { tone: 'light', size: 'xs', alpha: win(l, 21.6, 25.8) }),
  lab('brk', 'claimed complete, the list misses the name its own diagonal spells; which claim to keep is a choice', [0, 2.45, 0.3], { tone: 'dim', alpha: end(26.8) }),
];

// ---- the screenplay -------------------------------------------------------------------------------------------------
export const PLAY = Object.freeze({
  id: 'ep06d7',
  title: 'Ground bass, nine canons and a gold box',
  scenes: [
    {
      id: 'bass', dur: 34, title: 'Thirty sheets on one ground',
      beats: [
        { at: 0.5, say: 'A sleepless count, the story goes, had variations played to him at night.' },
        { at: 5.6, say: 'Thirty variations by Bach, bound not by a tune but by a ground.' },
        { at: 10.8, say: 'The same bass and harmonies run under every one of them.' },
        { at: 16.0, say: 'Every third is a canon, its second voice one step higher each time.' },
        { at: 21.2, say: 'Unison, second, third, on up to the ninth: nine canons.' },
        { at: 26.4, say: 'The dialogue\'s teller says ten. Count them: three to twenty-seven, nine.' },
        { at: 31.0, say: 'The thirtieth breaks the pattern: a medley of two popular songs.' },
      ],
      camera: phoneKeys([at(0, [-3.0, 0.6, 6.2], [-3.0, 0.3, 0], 5.6), at(10, [0, 0.4, 10.6], [0, 0.2, 0]), at(34, [0.6, 0.8, 10.4], [0, 0.3, 0])],
        [[0, [-3.0, 0.3, 0], 5.6], [10, [0, 0.4, 0], 9.8]]),
      shots: [{ at: 0.3, dur: 3.2, lift: 0.7, stagger: 0.5 }],
    },
    {
      id: 'fourteen', dur: 30, title: 'Fourteen more, and a jar',
      beats: [
        { at: 0.5, say: 'In 1974 fourteen more canons turned up in Bach\'s own copy.' },
        { at: 5.6, say: 'All on the first eight notes of the bass: thirty and fourteen, forty-four.' },
        { at: 10.8, say: 'If one batch turned up, another might. Is the set complete now?' },
        { at: 16.0, say: 'Their number, g, is surely finite. That says nothing about its size.' },
        { at: 21.2, say: 'No count of sheets seen so far tells you the last has come.' },
        { at: 26.0, say: 'The same shape returns later, as a search with no known end.' },
      ],
      camera: phoneKeys([at(2.5, [-1.0, 0.6, 9.6], [-0.6, 0.2, 0]), at(16, [2.0, 0.4, 7.4], [2.4, -0.2, 0], 6.4), at(30, [0.4, 0.6, 10.2], [0, 0.0, 0])],
        [[0, [0, 0.2, 0], 9.8]]),
      shots: [{ at: 0.3, dur: 3.0, lift: 0.7, stagger: 0.5 }],
    },
    {
      id: 'book', dur: 33, title: 'Where does the story end?',
      beats: [
        { at: 0.5, say: 'A friend\'s book is titled with three metals: copper, silver, gold.' },
        { at: 5.6, say: 'Gödel, Escher, Bach: the author slips his own book into its dialogue.' },
        { at: 10.8, say: 'Readers feel the end coming by the pages left. So pad the book.' },
        { at: 16.0, say: 'Padding must look like the story, yet leave a seam a sharp reader finds.' },
        { at: 21.2, say: 'A change in letter frequencies can betray it. Here the glass finds it.' },
        { at: 26.4, say: 'Padding close enough to the story hides its seam from this test.' },
        { at: 30.4, say: 'The dialogue pads itself too: its odd ending is the medley.' },
      ],
      camera: phoneKeys([at(2.5, [0, 1.6, 9.0], [0, 1.6, 0], 8), at(12, [0, 0.4, 10.4], [0, 0.0, 0]), at(33, [0.4, 0.6, 10.2], [0, 0.0, 0])],
        [[0, [0, 0.5, 0], 9.8]]),
      shots: [{ at: 0.3, dur: 3.0, lift: 0.7, stagger: 0.5 }, { at: 16.2, dur: 1.4, lift: 0.3, stagger: 0.3 }],
    },
    {
      id: 'box', dur: 32, title: 'The diagonal on the lid',
      beats: [
        { at: 0.5, say: 'The evening turns: a gold box as a gift, then officers at the door.' },
        { at: 5.6, say: 'Six names on the lid; the diagonal letters are cut deeper.' },
        { at: 10.8, say: 'Take the k-th letter of the k-th name: D, b, o, u, p, s.' },
        { at: 16.0, say: 'Move each back one letter: C, a, n, t, o, r. Cantor.', concept: 'diagonal argument' },
        { at: 21.2, say: 'That word differs from every name on the lid, each at its own place.' },
        { at: 26.4, say: 'So the list misses Cantor, or he is no great mathematician. Not both.' },
      ],
      camera: phoneKeys([at(2.5, [0, 0.4, 10.0], [0, 0.0, 0]), at(11, [-1.2, 0.8, 7.2], [-1.4, 0.6, 0], 6), at(20, [0.6, 0.0, 8.6], [0.4, -0.2, 0], 7.6), at(32, [0, 0.4, 10.0], [0, 0.0, 0])],
        [[0, [0, 0.2, 0], 7.8]]),
      shots: [{ at: 0.3, dur: 3.0, lift: 0.7, stagger: 0.5 }, { at: 18.2, dur: 1.2, lift: 0.3, stagger: 0.2 }],
    },
  ],
});

const SETS = {
  bass: set('bass', bass, bassLabels),
  fourteen: set('fourteen', fourteen, fourteenLabels),
  book: set('book', book, bookLabels),
  box: set('box', lid, lidLabels),
};

// ---- cast and proofs ----------------------------------------------------------------------------------------------
export const ANCHORS = Object.freeze({ domain: 'A night\'s furniture', anchors: Object.freeze([
  Object.freeze({ noun: 'harpsichord', shares: 'one left hand keeps the bass while the right hand changes' }),
  Object.freeze({ noun: 'jar', shares: 'a sealed vessel holding an unknown but finite number of things' }),
  Object.freeze({ noun: 'magnifying glass', shares: 'a lens passed slowly over a page to find a small mark' }),
  Object.freeze({ noun: 'lock', shares: 'a lid that opens only to the right letters' }),
]) });
export const CAST = Object.freeze([
  part('thirty variations on one ground', 'harpsichord', 'brass', 'bass', 'a bass and its harmonies repeated under every variation, every third a canon a step wider', 'one brass ground under thirty sheets', 'canons.goldberg',
    'a form that stops at thirty is not an open number puzzle'),
  part('a finite number nobody knows', 'jar', 'glass', 'fourteen', 'the count g of all Goldberg canons, found or not', 'a sealed glass jar of beads', 'canons.unknown',
    'a jar can be broken open and counted; some finite unknowns cannot be'),
  part('the seam a reader hunts', 'magnifying glass', 'glass', 'book', 'a sudden change in letter frequency marks where padding begins', 'a lens slid along blocks of text until the bars change height', 'canons.seam',
    'good enough padding defeats the test: the end is not marked'),
  part('Cantor\'s diagonal on the lid', 'lock', 'gold', 'box', 'the k-th letter of the k-th name, moved back one, spells a name not on the list', 'a lid whose diagonal letters lift and slide back one place', 'canons.diagonal',
    'which conclusion follows depends on which claim, the list or the greatness, you keep'),
]);
export const PROOFS = Object.freeze({
  'canons.goldberg': P('of the 30 variations, exactly those at 3, 6, ..., 27 are canons, nine in all, at the nine intervals unison to ninth in order; the thirtieth is the quodlibet', () => {
    const r = every(Array.from({ length: 30 }, (_, i) => i + 1), (v) => { const x = variation(v); return (x.canon === (v % 3 === 0 && v < 30) && (!x.canon || x.interval === INTERVAL_NAMES[v / 3 - 1]) && (v !== 30 || x.quodlibet)) || 'variation'; });
    return r.ok && CANONS.length === 9 ? r : { ...r, ok: false, fault: r.fault ?? 'not nine' };
  }, { cases: 30, domain: 'the 30 variations' }),
  'canons.unknown': P('for every stack size g from 30 to 49, the record after drawing all g sheets is the same as the record of a stack of g + 1 after g draws: no record settles that the last sheet has come',
    () => every(Array.from({ length: 20 }, (_, i) => 30 + i), (g) => record(g, g).join() === record(g + 1, g).join() || 'differs')),
  'canons.seam': P('over 20 padded books, the frequency test finds the seam in every book whose padding is far from the story (alpha >= 0.6) and misses it in every book whose padding is near it (alpha <= 0.2)',
    () => every(BOOKS, (b) => ((b.alpha < 0.6 - 1e-9 || seamFound(b)) && (b.alpha > 0.2 + 1e-9 || !seamFound(b))) || 'seam')),
  'canons.diagonal': P('the diagonal of the six names is D, b, o, u, p, s; moved back one letter it spells Cantor, which differs from each name at that name\'s own place',
    () => { const w = diagonalWord(); const r = every(LID.map((_, k) => k), (k) => (LID[k][k] !== w[k] && backOne(LID[k][k]) === w[k]) || 'same'); return r.ok && w === 'Cantor' ? r : { ...r, ok: false, fault: r.fault ?? w }; },
    { cases: 6, domain: 'the six names on the lid' }),
});

export const INDEX = indexOf(PLAY);
export const CREDIT = Object.freeze({
  text: 'Goldberg Variations; Fourteen Canons on the Goldberg Ground; Cantor\'s diagonal argument, Wikipedia, CC BY-SA 4.0',
  href: 'https://en.wikipedia.org/wiki/Goldberg_Variations',
  note: 'A deep dive of episode 6 (the dialogue Aria with Diverse Variations, told in our own words). The ground bass is Bach\'s (public domain); the books are our own model of padding; every count, seam and letter is computed (js/core/geb/canons-cinema.js).',
});
const filmOf = ({ glyph, n } = {}) => makeDive({ glyph, n, play: PLAY, sets: SETS, credit: CREDIT, index: INDEX });

// Our own models, said in the frame by the kit's model badge (docs/rebuild/geb-study/phase4/audit.md, section 7).
export const MODELS = Object.freeze({
  book: "our model of padding",
});
export const makeEpisode = (o) => withModels(filmOf(o), MODELS);
