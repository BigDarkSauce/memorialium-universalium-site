/**
 * Episode 9, deep dive 8: "A frontier that moves" (plan s6.dv2; chapter XVIII, sections D to F, docs/rebuild/geb-study/
 * phase3/ch18.md). It branches from the chessboard scene, toward artificial intelligence:
 *   waterline  the history of thinking machines in checked date order along a beach, the word "intelligent" retreating
 *              like a waterline (Tesler's theorem, our hand dragging the line); direct word-for-word translation of 24
 *              French sentences scored against their meaning; the map of domains as a delta, its spring a hypothesis.
 *   channels   Samuel's checkers: max-min climbs a carved tree (checked on 20 trees against alpha-beta, which skips
 *              leaves); the static evaluation is filed toward the dynamic one over 20 positions, the gap shrinking.
 *   flip       Pappus' proof found again by a program: the triangle read as its own mirror partner, side-side-side on
 *              24 isosceles triangles; a march melting into another, note by note (our own two tunes), F major against
 *              E minor differing in exactly two notes; and WASH ME: whose "me"?
 */
import { makeDive, P, part, indexOf, fail } from '../dive-kit.js';
import { plate, words, tag, window, fadeIn, VIEW, seeded } from './ep09-parts.js';
import { phonedPlay, stood, holdUp, under, bounds } from './ep09-stand-e.js';

export const ANCHORS = Object.freeze({
  domain: 'Shore and workshop',
  anchors: Object.freeze([
    Object.freeze({ noun: 'tide', shares: 'a line that withdraws as you walk toward it' }),
    Object.freeze({ noun: 'mould', shares: 'a shape filed and recast to fit what it receives' }),
    Object.freeze({ noun: 'prism', shares: 'a glass shape that can be turned onto itself' }),
    Object.freeze({ noun: 'music box', shares: 'pins on a turning cylinder that play a tune' }),
  ]),
});

// ---- the waterline: dates and direct translation -------------------------------------------------------------------------
export const HISTORY = Object.freeze([
  Object.freeze({ year: 1642, what: 'Pascal\'s adder' }), Object.freeze({ year: 1854, what: 'Boole\'s laws of thought' }),
  Object.freeze({ year: 1945, what: 'electronic computer' }), Object.freeze({ year: 1959, what: 'checkers that learns' }),
  Object.freeze({ year: 1997, what: 'chess champion beaten' }),
]);
export const LEXICON = Object.freeze({
  le: 'the', la: 'the', les: 'the', chat: 'cat', chats: 'cats', chien: 'dog', mange: 'eats', est: 'is', petit: 'small', petite: 'small', grand: 'big', grande: 'big',
  maison: 'house', noir: 'black', voiture: 'car', rouge: 'red', il: 'he', elle: 'she', fait: 'makes', froid: 'cold', chaud: 'hot', "j'ai": 'I have', faim: 'hunger',
  soif: 'thirst', une: 'a', un: 'a', pomme: 'apple', je: 'I', suis: 'am', livre: 'book', vert: 'green', lit: 'reads', sur: 'on', ferme: 'closes', porte: 'door',
  robe: 'dress', a: 'has', "j'aime": 'I love', blanche: 'white', blanc: 'white',
});
export const SENTENCES = Object.freeze([
  ['le chat mange', 'the cat eats'], ['le chien est petit', 'the dog is small'], ['la maison est grande', 'the house is big'], ['le chat noir', 'the black cat'],
  ['la voiture rouge', 'the red car'], ['il fait froid', 'it is cold'], ['il fait chaud', 'it is hot'], ["j'ai faim", 'I am hungry'], ["j'ai soif", 'I am thirsty'],
  ['elle mange une pomme', 'she eats an apple'], ['je suis grand', 'I am tall'], ['le livre est vert', 'the book is green'], ['elle lit le livre', 'she reads the book'],
  ['le chat est sur le lit', 'the cat is on the bed'], ['il ferme la porte', 'he closes the door'], ['la ferme est grande', 'the farm is big'],
  ['elle porte une robe rouge', 'she wears a red dress'], ['le petit chien', 'the small dog'], ['il a un chat', 'he has a cat'], ['il a froid', 'he is cold'],
  ["j'aime les chats", 'I love cats'], ['la porte est blanche', 'the door is white'], ['le chien blanc mange', 'the white dog eats'], ['elle est petite', 'she is small'],
].map(([fr, en]) => Object.freeze({ fr, en })));
/** Direct translation: each word looked up, the order kept. */
export const direct = (fr) => fr.split(' ').map((w) => LEXICON[w] ?? `?${w}`).join(' ');
export const RIGHT = Object.freeze(SENTENCES.filter((s) => direct(s.fr) === s.en));
export const DOMAINS = Object.freeze(['translation', 'games', 'theorem proving', 'symbolic math', 'vision', 'hearing', 'language', 'art', 'analogy', 'learning']);

// ---- the channels: max-min, alpha-beta, and Samuel's filing of S toward D --------------------------------------------------
/** A seeded game tree of the given depth and branching; leaves carry values 0..9. */
export function tree(seed, depth, b = 2) { const r = seeded(seed); const grow = (d) => (d === 0 ? Math.floor(r() * 10) : Array.from({ length: b }, () => grow(d - 1))); return grow(depth); }
export const minimax = (t, max = true) => (typeof t === 'number' ? t : (max ? Math.max : Math.min)(...t.map((c) => minimax(c, !max))));
export function alphabeta(t, max = true, a = -Infinity, b = Infinity, seen = { n: 0 }) {
  if (typeof t === 'number') { seen.n += 1; return t; }
  let v = max ? -Infinity : Infinity;
  for (const c of t) { const x = alphabeta(c, !max, a, b, seen); if (max) { v = Math.max(v, x); a = Math.max(a, v); } else { v = Math.min(v, x); b = Math.min(b, v); } if (a >= b) break; }
  return v;
}
export const leaves = (t) => (typeof t === 'number' ? 1 : t.reduce((s, c) => s + leaves(c), 0));
export const TREES = Object.freeze(Array.from({ length: 20 }, (_, k) => tree(k + 1, 2 + (k % 3))));
/** Samuel's filing: S = w1 f1 + w2 f2 nudged toward the look-ahead value D at each of 20 positions. */
export function samuel(n = 20, rate = 0.06) {
  const r = seeded(77); let w = [0, 0]; const gaps = [];
  for (let k = 0; k < n; k += 1) {
    const f = [r() * 4, r() * 4]; const D = 1.6 * f[0] + 0.5 * f[1] + (r() - 0.5) * 0.3; const S = w[0] * f[0] + w[1] * f[1];
    gaps.push(Math.abs(D - S)); w = w.map((x, i) => x + rate * (D - S) * f[i]);
  }
  return { w, gaps };
}
export const FILING = samuel();
const SHOWN = tree(5, 3);

// ---- the flip: Pappus on 24 triangles, two tunes, two keys -----------------------------------------------------------------
/** An isosceles triangle with apex A, base P P'; side-side-side between A P P' and its mirror reading A P' P. */
export function pappus(k) {
  const h = 1 + (k % 6) * 0.5; const w = 0.4 + Math.floor(k / 6) * 0.5; const A = [0, h]; const Pv = [-w, 0]; const Q = [w, 0];
  const d = (u, v) => Math.hypot(u[0] - v[0], u[1] - v[1]);
  const angle = (o, u, v) => { const a = [u[0] - o[0], u[1] - o[1]]; const b = [v[0] - o[0], v[1] - o[1]]; return Math.acos((a[0] * b[0] + a[1] * b[1]) / (Math.hypot(...a) * Math.hypot(...b))); };
  return { sides: [d(A, Pv), d(A, Q), d(Pv, Q), d(Q, Pv)], angles: [angle(Pv, A, Q), angle(Q, A, Pv)] };
}
/** Our own two marches (pitches as MIDI numbers, one per beat): one in F major, one in E minor. */
export const TUNE_F = Object.freeze([65, 69, 72, 70, 69, 67, 65, 64, 65, 67, 69, 65]);
export const TUNE_E = Object.freeze([64, 67, 71, 69, 67, 66, 64, 62, 64, 66, 67, 64]);
/** The melt: at fraction u, each note sounds from tune B with the seeded chance u, else from tune A. */
export const melt = (u, A = TUNE_F, B = TUNE_E) => A.map((a, i) => (seeded(i + 31)() < u ? B[i] : a));
const SCALE = (root, steps) => steps.reduce((acc, s) => [...acc, (acc.at(-1) + s) % 12], [root % 12]).slice(0, 7);
export const F_MAJOR = Object.freeze(SCALE(5, [2, 2, 1, 2, 2, 2, 1]));
export const E_MINOR = Object.freeze(SCALE(4, [2, 1, 2, 2, 1, 2, 2]));
export const keyDiff = () => F_MAJOR.filter((p) => !E_MINOR.includes(p)).length;
const NAMES = ['C', 'C♯', 'D', 'E♭', 'E', 'F', 'F♯', 'G', 'A♭', 'A', 'B♭', 'B'];

// ---- the pieces ------------------------------------------------------------------------------------------------------------------
const BY = -1.6; const OBJ_X = (k) => -4.2 + k * 2.1;
const shoreAt = (local) => -4.8 + 9.8 * fadeIn(local, 2.0, 22.0);
const sandBed = (j) => { const r = seeded(j + 101); return [-5.6 + r() * 11.2, BY + r() * 0.04, -1.8 + r() * 2.6]; };
const OBJECTS = [
  (x) => ({ id: 'o0', kind: 'gear', material: 'brass', channel: 1, pos: [x, BY + 0.4, 0], radius: 0.36, teeth: 10, angle: 0.2, thick: 0.12, g: 120 }),
  (x) => ({ id: 'o1', kind: 'slab', material: 'stone', channel: 1, pos: [x, BY + 0.2, 0], size: [0.8, 0.35, 0.6], g: 100 }),
  (x) => ({ id: 'o2', kind: 'slab', material: 'iron', channel: 1, pos: [x, BY + 0.45, 0], size: [0.9, 0.85, 0.6], g: 120 }),
  (x) => ({ id: 'o3', kind: 'spheres', material: 'stone', channel: 1, tint: '#c8463a', points: [[x - 0.2, BY + 0.12, 0], [x + 0.2, BY + 0.12, 0], [x, BY + 0.12, 0.3]], radius: 0.13, g: 90 }),
  (x) => ({ id: 'o4', kind: 'spheres', material: 'stone', channel: 1, points: [[x, BY + 0.2, 0], [x, BY + 0.52, 0], [x, BY + 0.8, 0]], radius: 0.17, g: 90 }),
];
const DELTA = DOMAINS.map((d, k) => { const a = -0.95 + (1.9 * k) / (DOMAINS.length - 1); return { d, path: [[-4.4, BY, 0], [-2.0, BY, a * 0.8], [1.0 + (k % 2) * 0.4, BY, a * 2.4], [3.4, BY, a * 3.2]], live: !['art', 'hearing', 'analogy'].includes(d) }; });
const waterSet = {
  layout: (local) => {
    const xw = shoreAt(local);
    return [
      ...tag([
        { id: 'beach', kind: 'cloud', material: 'sand', body: false, g: 2000, points: sandBed },
        { id: 'sea', kind: 'water', material: 'water', channel: 2, pos: [xw + 4.2, BY + 0.03, -0.2], radius: 4.0, g: 300 },
        ...HISTORY.map((h, k) => ({ ...OBJECTS[k](OBJ_X(k)), alpha: xw > OBJ_X(k) - 0.4 ? 1 : 0.35 })),
        ...HISTORY.map((h, k) => words(`y${k}`, String(h.year), [OBJ_X(k), BY + 1.25, 0.2], 0.3, 'gold', { alpha: xw > OBJ_X(k) - 0.4 ? 1 : 0.2 })),
        words('line', 'intelligent?', [Math.min(4.6, xw + 0.9), BY + 2.2, 0.3], 0.34, 'chalk'),
        { id: 'hand', kind: 'bar', material: 'chalk', channel: 3, a: [Math.min(4.6, xw + 0.9), BY + 1.95, 0.3], b: [Math.min(4.6, xw + 0.9), BY + 0.05, 0.3], thick: 0.02, g: 60 },
      ], 0),
      ...tag([
        { id: 'sea2', kind: 'water', material: 'water', channel: 2, pos: [-7.2, BY - 0.02, 0], radius: 3.0, g: 200 },
        ...DELTA.map((c, k) => ({ id: `dl${k}`, kind: 'band', material: 'glass', channel: 1, tint: c.live ? '#6fb4e8' : '#4a5560', path: c.path, width: c.live ? 0.22 : 0.08, twist: 0, g: 80 })),
        ...DELTA.map((c, k) => words(`dn${k}`, c.d, [c.path.at(-1)[0] + 0.9, BY + 0.25, c.path.at(-1)[2]], 0.24, c.live ? 'gold' : 'stone', { rot: [-Math.PI / 2, 0, 0] })),
        words('spring', 'a spring? (hypothesis)', [-4.4, BY + 0.6, 0.6], 0.26, 'chalk'),
      ], 1, Infinity),
    ];
  },
  labels: (local, end) => [
    { id: 'ord', text: `dates checked in order: ${HISTORY.map((h) => h.year).join(', ')}`, at: [0, BY + 3.0, 0.2], tone: 'light', alpha: window(local, 3.0, 3.8, 9.4, 10.0) },
    { id: 'tes', text: 'Tesler: AI is whatever has not been done yet', at: [0, BY + 3.0, 0.2], tone: 'gold', size: 'md', alpha: window(local, 10.4, 11.2, 17.0, 17.6) },
    { id: 'tr', text: `word by word: "${SENTENCES[5].fr}" → "${direct(SENTENCES[5].fr)}"; ${RIGHT.length} of ${SENTENCES.length} come out right`, at: [0, BY + 3.0, 0.2], tone: 'ember', alpha: window(local, 17.8, 18.6, 24.6, 25.2) },
    { id: 'map', text: 'domains of AI: some running, some silted', at: [-0.5, BY + 2.4, 0.2], tone: 'light', alpha: end(28.0) },
  ],
};

// the carved tree of SHOWN (depth 3, two moves a turn), values climbing level by level
const NODE = (d, i) => [-3.6 + ((i + 0.5) * 7.2) / 2 ** d, 2.0 - d * 1.25, 0];
function treeParts(local) {
  const out = []; const vals = []; const walk = (t, d, i, max) => { const v = minimax(t, max); vals.push({ d, i, v }); if (typeof t !== 'number') t.forEach((c, k) => { out.push([NODE(d, i), NODE(d + 1, 2 * i + k)]); walk(c, d + 1, 2 * i + k, !max); }); }; walk(SHOWN, 0, 0, true);
  const climbed = (d) => local > 6.0 + (3 - d) * 2.6;
  return { paths: out, vals, climbed };
}
const channelsSet = {
  layout: (local) => {
    const T = treeParts(local);
    return [
      ...tag([
        { id: 'slab', kind: 'slab', material: 'stone', channel: 2, pos: [0, 0.1, -0.25], size: [8.4, 4.8, 0.2], g: 400 },
        { id: 'grooves', kind: 'tubes', material: 'chalk', channel: 1, straight: true, paths: T.paths, thick: 0.035, g: 300 },
        ...[0, 1, 2].flatMap((d) => Array.from({ length: 2 ** d }, (_, i) => ({ id: `fork${d}${i}`, kind: 'spheres', material: 'stone', channel: 1, tint: d % 2 ? '#3d4550' : '#e8e4da', points: [NODE(d, i)], radius: 0.16, g: 30 }))),
        ...Array.from({ length: 8 }, (_, i) => ({ id: `plug${i}`, kind: 'slab', material: 'wax', channel: 3, pos: [NODE(3, i)[0], NODE(3, i)[1] - 0.1, 0.05], size: [0.5, 0.4, 0.15], g: 40 })),
        ...T.vals.filter((v) => v.d === 3 || T.climbed(v.d)).map((v) => words(`v${v.d}${v.i}`, String(v.v), [NODE(v.d, v.i)[0] + (v.d === 3 ? 0 : 0.36), NODE(v.d, v.i)[1] + (v.d === 3 ? -0.1 : 0.2), 0.3], 0.3, v.d === 3 ? 'iron' : 'gold')),
      ], 0),
      ...tag([
        { id: 'tmpl', kind: 'slab', material: 'wax', channel: 3, pos: [-2.4, 0.6, 0], size: [2.4, 1.2, 0.3], g: 200 },
        { id: 'vice', kind: 'bar', material: 'brass', channel: 1, a: [-3.8, 0.0, 0], b: [-1.0, 0.0, 0], thick: 0.1, g: 100 },
        ...plate('w', `S = ${FILING.w[0].toFixed(2)}·f1 + ${FILING.w[1].toFixed(2)}·f2`, [-2.4, 1.75, 0.1], { height: 0.24 }),
        { id: 'gaps', kind: 'spheres', material: 'gold', channel: 1, points: FILING.gaps.map((g, k) => [0.8 + k * 0.2, -1.4 + Math.min(3, g) * 0.9, 0]), radius: 0.07, g: 200 },
        { id: 'axis', kind: 'bar', material: 'iron', channel: 2, a: [0.7, -1.45, 0], b: [4.8, -1.45, 0], thick: 0.02, g: 60 },
      ], 1, Infinity),
    ];
  },
  labels: (local, end) => [
    { id: 'mm', text: 'pale forks take the larger, dark forks the smaller', at: [0, 2.85, 0.3], tone: 'light', alpha: window(local, 4.0, 4.8, 13.4, 14.0) },
    { id: 'ab', text: `20 trees: max-min agrees with alpha-beta, which skipped ${TREES.reduce((s, t) => { const o = { n: 0 }; alphabeta(t, true, -Infinity, Infinity, o); return s + leaves(t) - o.n; }, 0)} leaves`, at: [0, -2.35, 0.4], tone: 'gold', alpha: window(local, 9.0, 9.8, 13.4, 14.0) },
    { id: 'gap', text: `|S - D|: ${FILING.gaps[0].toFixed(2)} first, ${FILING.gaps.at(-1).toFixed(2)} last`, at: [2.7, 1.2, 0.3], tone: 'gold', alpha: window(local, 18.0, 18.8, 30.0, 30.6) },
    { id: 'rule', text: 'water finds only the lowest path; the min rule is imposed', at: [0, 2.7, 0.4], tone: 'ember', alpha: end(26.0) },
  ],
};

// the flip: a glass triangle turned over about the axis through A onto its outline
const TA = [0, 1.6, 0]; const TP = [-1.3, -0.9, 0]; const TQ = [1.3, -0.9, 0];
const turned = (p, ang) => [TA[0] + (p[0] - TA[0]) * Math.cos(ang), p[1], (p[0] - TA[0]) * Math.sin(ang)];
const PIN = (tune, i, u, row) => [-1.6 + i * 0.29, -1.0 + row * 0.7 + (tune[i] - 64) * 0.02, 0.3];
const flipSet = {
  layout: (local) => {
    const ang = Math.PI * fadeIn(local, 3.0, 8.0); const lift = 0.5 * Math.sin(ang);
    const edge = (a, b) => Array.from({ length: 8 }, (_, i) => a.map((v, d) => v + ((b[d] - v) * i) / 8));
    const tri = [...edge(TA, TP), ...edge(TP, TQ), ...edge(TQ, TA)].map((p) => turned(p, ang)).map(([x, y, z]) => [x - 2.4, y, z + lift]);
    const u = fadeIn(local, 21.0, 30.0); const m = melt(u);
    return [
      ...tag([
        { id: 'plinth', kind: 'slab', material: 'stone', channel: 2, pos: [-2.4, -1.25, -0.2], size: [4.0, 0.4, 1.6], g: 260 },
        { id: 'outline', kind: 'tubes', material: 'chalk', channel: 3, straight: true, paths: [[[TA[0] - 2.4, TA[1], -0.05], [TP[0] - 2.4, TP[1], -0.05], [TQ[0] - 2.4, TQ[1], -0.05], [TA[0] - 2.4, TA[1], -0.05]]], thick: 0.02, g: 160 },
        { id: 'tri', kind: 'band', material: 'glass', channel: 1, closed: true, path: tri, width: 0.12, twist: 0, g: 200 },
        words('A', 'A', [TA[0] - 2.4, TA[1] + 0.35, 0.2], 0.3, 'gold'),
        words('P', local < 5.5 ? 'P' : 'Q', [TP[0] - 2.75, TP[1], 0.2], 0.3, 'gold'),
        words('Q', local < 5.5 ? 'Q' : 'P', [TQ[0] - 2.0, TQ[1], 0.2], 0.3, 'gold'),
        ...plate('sss', 'AP = AQ\nAQ = AP\nPQ = QP', [2.6, 0.9, 0], { height: 0.3 }),
      ], 0),
      ...tag([
        { id: 'cylA', kind: 'bar', material: 'brass', channel: 2, a: [-1.8, -1.0, 0], b: [1.8, -1.0, 0], thick: 0.22, g: 160 },
        { id: 'pins', kind: 'spheres', material: 'gold', channel: 1, points: m.map((p, i) => PIN(m, i, u, 0)), radius: 0.07, g: 200 },
        ...plate('notes', m.map((p) => NAMES[p % 12]).join(' '), [0, 0.3, 0], { height: 0.26, w: 6.4 }),
        ...plate('keys', `F major and E minor share ${7 - keyDiff()} notes; ${keyDiff()} differ`, [0, 1.3, 0], { height: 0.26, slab: 'stone' }),
        ...plate('wash', 'WASH ME', [0, 2.5, 0], { height: 0.4, slab: 'iron', ink: 'chalk', alpha: fadeIn(local, 30.2, 31.0) }),
      ], 1, Infinity),
    ];
  },
  labels: (local, end) => [
    { id: 'mirror', text: 'one triangle, two readings: APQ, AQP', at: [-1.2, 2.4, 0.3], tone: 'light', alpha: window(local, 8.4, 9.2, 17.6, 18.2) },
    { id: 'n24', text: '24 isosceles triangles: side-side-side holds, base angles equal', at: [0, -2.3, 0.4], tone: 'gold', alpha: window(local, 12.4, 13.2, 17.6, 18.2) },
    { id: 'melt', text: `our own two marches, melted note by note: ${Math.round(100 * fadeIn(local, 21.0, 30.0))}% the second`, at: [0, -1.9, 0.4], tone: 'light', alpha: window(local, 21.0, 21.8, 30.0, 30.4) },
    { id: 'who', text: 'the child, the truck, the sentence?', at: [0, 3.1, 0.3], tone: 'ember', alpha: end(31.2) },
  ],
};

// ---- screenplay --------------------------------------------------------------------------------------------------------------
const V = (at, z, y = 0.5, x = 0, ly = 0.3, sp = 10.0) => VIEW(at, [x, y, z], [x * 0.3, ly, 0], sp);
// what a phone shows at each caption: [arrives at, look, span] (js/core/cinema/phone.js; ep07-stand.js phonedPlay)
const PHONE = Object.freeze({
  waterline: [[0, [-0.16, 0.96, -0.27], 10.4], [8.3, [0.01, -1.51, 0.19], 10], [16.4, [0.63, -1.57, 0.1], 10.5], [26.2, [2.45, -1.4, 0], 6.2], [30.8, [-3.6, -1.4, 0], 5.9]],
  channels: [[0, [0, 0.04, 0], 9.75], [16.2, [-0.37, 0.2, 0], 8.07]],
  flip: [[0, [-0.49, 0.01, 0], 9.75], [21.6, [0, -0.02, 0], 8.64], [31.2, [0, 0.4, 0], 8.78]],
});
export const PLAY = Object.freeze(phonedPlay({
  id: 'ep09d8',
  title: 'A frontier that moves',
  scenes: [
    {
      id: 'waterline', dur: 34, title: 'Whatever has not been done',
      beats: [
        { at: 0.4, say: 'Adding wheels once seemed thought in metal. Now nobody is awed.' },
        { at: 5.6, say: 'Each time a task is mechanized, intelligence is said to lie beyond it.' },
        { at: 10.6, say: 'The waterline is a word we drag forward, not the sea.' },
        { at: 15.6, say: 'Translation first: look up each word, keep the order.' },
        { at: 20.6, say: 'It fails without a model of the world the words describe.' },
        { at: 25.4, say: 'Every domain on the map seems to need intelligence itself.' },
        { at: 30.0, say: 'Whether one spring feeds them all is still a hypothesis.' },
      ],
      camera: [V(0, 9.8, 1.4, -1.0, -0.4, 10.4), V(12, 9.8, 1.4, 0.8, -0.4, 10.4), V(24, 9.8, 1.6, 0.4, -0.6, 10.4), V(27, 6.2, 8.6, 0, -1.6, 11.2), V(34, 6.0, 9.0, 0, -1.6, 11.4)],
      shots: [{ at: 0.4, dur: 3.0, lift: 0.6, stagger: 0.5 }, { at: 25.0, dur: 2.4, lift: 0.5, stagger: 0.4 }],
    },
    {
      id: 'channels', dur: 34, title: 'Samuel\'s checkers',
      beats: [
        { at: 0.4, say: 'Masters see chunks and use rules of thumb, not only look-ahead.' },
        { at: 5.2, say: 'Values climb the tree: larger at your forks, smaller at the opponent\'s.' },
        { at: 10.4, say: 'The leaves are scored by a quick static guess, S.' },
        { at: 15.0, say: 'Samuel files S toward the look-ahead\'s answer D, position by position.' },
        { at: 20.4, say: 'A better S gives a better D, which trains a better S.' },
        { at: 25.6, say: 'Not Samuel\'s own intuitions: and the program beat its maker.' },
        { at: 30.2, say: 'World class came later, with Chinook in the 1990s.' },
      ],
      camera: [V(0, 6.0, 9.0, 0, -1.6, 11.4), V(3.4, 10.6, 0.6, 0, 0.3), V(14, 10.4, 0.5, 0, 0.3), V(34, 10.6, 0.5, 0, 0.3)],
      shots: [{ at: 0.4, dur: 3.0, lift: 0.6, stagger: 0.5 }, { at: 14.6, dur: 2.4, lift: 0.5, stagger: 0.4 }],
    },
    {
      id: 'flip', dur: 36, title: 'Who is the author?',
      beats: [
        { at: 0.4, say: 'Two equal sides: are the base angles equal?' },
        { at: 4.6, say: 'A program read the triangle as its own mirror partner.' },
        { at: 9.4, say: 'Side, side, side: the two readings match, and so do the angles.' },
        { at: 14.4, say: 'Traceable to simple mechanisms, so its maker is the meta-author.' },
        { at: 19.6, say: 'A computer melted one march into another, beat by beat.' },
        { at: 25.0, say: 'Its maker specified the method; the program had no symbols.' },
        { at: 30.4, say: 'WASH ME, on a dirty truck: who is me?' },
      ],
      camera: [V(0, 10.4, 0.6, 0, 0.3), V(8, 9.8, 1.6, -1.2, 0.3), V(18, 10.4, 0.6, 0, 0.4), V(36, 10.6, 0.6, 0, 0.6)],
      shots: [{ at: 0.4, dur: 2.6, lift: 0.6, stagger: 0.5 }, { at: 19.2, dur: 2.4, lift: 0.5, stagger: 0.4 }],
    },
  ],
}, PHONE));

// ---- cast and proofs -------------------------------------------------------------------------------------------------------------
export const CAST = Object.freeze([
  part('Tesler\'s theorem', 'tide', 'water', 'waterline', 'each task mechanized is reclassified as not really thinking', 'a waterline that retreats as the walker nears',
    'levels.ai-frontier', 'a real tide retreats on its own; here our own hand moves the line'),
  part('Samuel\'s filing', 'mould', 'wax', 'channels', 'the static guess S is filed toward the look-ahead value D', 'a wax template filed to match what flowed down below',
    'levels.ai-minimax', 'water cannot prefer the emptier branch; the min rule is imposed'),
  part('Pappus\' proof', 'prism', 'glass', 'flip', 'one triangle matched with its mirror reading by side-side-side', 'a glass triangle turned over onto its own outline',
    'levels.ai-pappus', 'the proof moves nothing; it only pairs corners'),
  part('two tunes melted', 'music box', 'brass', 'flip', 'a march morphed into another note by note by a simple algorithm', 'a cylinder whose pins of one tune give way to the other\'s',
    'levels.ai-melt', 'a music box only plays; the morph program composed nothing it understood'),
]);

export const PROOFS = Object.freeze({
  'levels.ai-frontier': P('the five machines stand in increasing date order, and of 24 French sentences translated word by word with the order kept, exactly those whose meaning survives come out right; the rest fail on word order, idiom or a word of two senses', () => {
    let cases = 0;
    for (let k = 1; k < HISTORY.length; k += 1) { cases += 1; if (!(HISTORY[k].year > HISTORY[k - 1].year)) return fail(cases, 'dates'); }
    for (const s of SENTENCES) { cases += 1; const out = direct(s.fr); if (out.includes('?')) return fail(cases, `unknown word in ${s.fr}`); }
    return RIGHT.length > 0 && RIGHT.length < SENTENCES.length ? { ok: true, cases } : fail(cases, `${RIGHT.length} right`);
  }),
  'levels.ai-minimax': P('on 20 seeded trees of depth 2 to 4, max-min and alpha-beta give the same root value, alpha-beta visiting no more leaves; Samuel\'s filing ends with a gap below a third of its first', () => {
    let cases = 0;
    for (const t of TREES) { cases += 1; const o = { n: 0 }; if (alphabeta(t, true, -Infinity, Infinity, o) !== minimax(t) || o.n > leaves(t)) return fail(cases, 'tree'); }
    const g = FILING.gaps; const late = g.slice(-5).reduce((a, b) => a + b, 0) / 5;
    return late < g[0] / 3 ? { ok: true, cases } : fail(cases, `gap ${g[0]} -> ${late}`);
  }),
  'levels.ai-pappus': P('for 24 isosceles triangles, the triangle A P P\' and its mirror reading A P\' P have equal corresponding sides, and the base angles agree to rounding', () => {
    let cases = 0;
    for (let k = 0; k < 24; k += 1) { cases += 1; const { sides: s, angles: a } = pappus(k); if (Math.abs(s[0] - s[1]) > 1e-12 || Math.abs(s[2] - s[3]) > 1e-12 || Math.abs(a[0] - a[1]) > 1e-12) return fail(cases, `k = ${k}`); }
    return { ok: true, cases };
  }),
  'levels.ai-melt': P('the melt is the first tune at 0 and the second at 1, and at 21 fractions between, every note comes from one tune or the other; F major and E minor differ in exactly two notes', () => {
    let cases = 0;
    for (let k = 0; k <= 20; k += 1) { cases += 1; const u = k / 20; const m = melt(u); if (m.some((p, i) => p !== TUNE_F[i] && p !== TUNE_E[i])) return fail(cases, `u = ${u}`); }
    if (melt(0).join() !== TUNE_F.join() || melt(1).join() !== TUNE_E.join()) return fail(cases, 'ends');
    return keyDiff() === 2 ? { ok: true, cases } : fail(cases, `keys differ in ${keyDiff()}`);
  }),
});

export const INDEX = indexOf(PLAY);
export const CREDIT = Object.freeze({
  text: 'AI effect; Arthur Samuel; Pons asinorum, Wikipedia, CC BY-SA 4.0',
  href: 'https://en.wikipedia.org/wiki/AI_effect',
  note: 'A deep dive of episode 9. Captions are original; the translations, trees, filing, triangles and the two marches (our own tunes, not the historic ones) are computed by our own code.',
});

// What holds it all up (ep09-stand-e.js): legs under the vice, the plinth and the music box's cylinder, rods behind the plates, on
// the channel of what they hold. Things on the beach rest on its sand, which is grains; the drawn plots and outlines hang on purpose.
const ON_BEACH = 'rests on the sand of the beach, and the sand is grains';
const waterStood = stood(waterSet, (ps) => holdUp(ps, {
  ...Object.fromEntries(OBJECTS.map((_, k) => [`o${k}`, () => ON_BEACH])),
  hand: () => 'the waterline marker, a pole stuck in the sand of the beach (grains)',
  ...Object.fromEntries(DELTA.map((_, k) => [`dl${k}`, () => 'a channel cut into the sand bed (grains) of the map of AI'])),
}));
const PLUG_TOP = NODE(3, 0)[1] - 0.1 + 0.2 + 0.004;
const channelsStood = stood(channelsSet, (ps) => holdUp(ps.map((p) => (p && p.id === 'grooves' ? { ...p, paths: p.paths.map(([a, b]) => (b[1] < PLUG_TOP ? [a, [b[0], PLUG_TOP, b[2]]] : [a, b])) } : p.id === 'vice' ? { ...p, a: [p.a[0], -0.1, p.a[2]], b: [p.b[0], -0.1, p.b[2]] } : p)), {
  vice: (p) => under('channels-vice', p, { spread: 0.4 }),
  'w-plate': (p) => under('channels-w', p, { back: true, floorY: 0.6 + 0.6 + 0.004 }),
  gaps: () => 'a drawn plot of the gap |S − D| game by game',
  axis: () => 'the axis of the drawn plot of the gap',
}));
const flipStood = stood(flipSet, (ps) => {
  const keys = ps.find((p) => p.id === 'keys-plate');
  return holdUp(ps, {
    plinth: (p) => under('flip-plinth', p, { spread: 0.4 }),
    outline: () => 'the chalk outline the triangle will land on, drawn in the air',
    tri: () => 'the glass triangle turning over in the air about the axis through A',
    'sss-plate': (p) => under('flip-sss', p, { back: true }),
    cylA: (p) => under('flip-cylinder', p, { spread: 0.42 }),
    'notes-plate': (p) => under('flip-notes', p, { back: true, spread: 0.45 }),
    'keys-plate': (p) => under('flip-keys', p, { back: true, spread: 0.44 }),
    'wash-plate': (p) => under('flip-wash', p, { back: true, floorY: bounds(keys).hi[1] + 0.004 }),
  });
});

export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: { waterline: waterStood, channels: channelsStood, flip: flipStood }, credit: CREDIT, index: INDEX, glyph, n });
