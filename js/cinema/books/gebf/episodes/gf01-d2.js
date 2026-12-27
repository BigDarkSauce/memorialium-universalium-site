/**
 * Deep dive gf01d2, "Reading meaning into strings" (branches from gf01:outside; plan dive gf01d2, coverage/s1.json, questions
 * ch01.E.1-3). Words are our own, from docs/rebuild/gebf-study/phase3/ch01.md (cluster E). Every string, reading and count is
 * computed by js/core/geb/pq.js, js/core/gebf/formal.js and gf01-cinema.js.
 *
 *   tracing  tracing paper over the map of sums: p plus, q equals; sound and complete, proved   [tracing]
 *   taken    a second map: z − y = x, still sound; meaning lives in the correspondence           [tracing]
 *   times    a third map: 2 × 3 = 5 falls into a puddle; an unsound reading                      [tracing]
 *   inside   inside versus outside reasoning, and the regress of outsides                        [tracing]
 */
import { makeDive, indexOf, part, P as proof, fail } from '../../../dive-kit.js';
import { every, cloud } from '../../../episodes/ep01-parts.js';
import { MIU, PQ, layers, checkDerivation, search } from '../../../../core/gebf/formal.js';
import { isTheorem, derivation, string as pqString } from '../../../../core/geb/pq.js';
import * as miu from '../../../../core/geb/miu.js';
import { readPq, allStrings, countI } from '../../../../core/gebf/gf01-cinema.js';
import { set, lab, win, txt, slate, frame, mill } from './gf01-kit.js';
import { ANCHORS as BASE } from './gf01-play.js';
import { words, afloat, legs, one, standingMill } from './gf01-sets.js';
import { FLOOR_Y } from './gf02-kit.js';
import { phonedAt } from '../../cmrb/episodes/c04-parts.js';

export const ANCHORS = Object.freeze({ domain: BASE.domain, anchors: Object.freeze([...BASE.anchors, Object.freeze({ noun: 'puddle', shares: 'where a mark that reads false falls and sinks' })]) });

/** The three strings on the tracing paper. */
export const MARKS = Object.freeze(['-p-q--', '--p---q-----', '--p--q----']);
/** Every pq theorem with z ≤ 12 (well-formed strings up to 26 symbols). */
export const THEOREMS = Object.freeze(layers(PQ, 11, { maxLen: 26 }).flat());
export const TIMES_TRUE = Object.freeze(THEOREMS.filter((s) => readPq(s, 'times').true));
export const FALSE_MARK = MARKS[1];

const SCREENPLAY = {
  id: 'gf01d2',
  title: 'Reading meaning into strings',
  scenes: [
    {
      id: 'tracing', dur: 30, title: 'Tracing paper over the map of sums',
      beats: [
        { at: 0.4, say: 'An interpretation gives each symbol a meaning, so strings become statements.', concept: 'interpretation' },
        { at: 4.0, say: 'Read a run of n hyphens as n, p as plus, q as equals.' },
        { at: 7.6, say: `The tracing on the map of sums: ${FALSE_MARK} reads ${readPq(FALSE_MARK).text}.` },
        { at: 11.2, say: 'Soundness: every theorem obeys |x| + |y| = |z|, so its reading is true.', concept: 'soundness' },
        { at: 14.8, say: 'Completeness: every true sum of positive numbers is a theorem\'s reading.' },
        { at: 18.4, say: `Checked: all ${THEOREMS.length} theorems up to twelve hyphens in z read true.` },
        { at: 22.0, say: 'The marks never look like stones: meaning is alignment, not likeness.' },
        { at: 25.6, say: 'The rules mirror arithmetic: a press adds one to both sides.' },
      ],
      camera: phonedAt([{ at: 0, pos: [0, 1.6, 11.0], look: [0, -0.1, 0], span: 10.4 }, { at: 30, pos: [0.3, 1.9, 10.6], look: [0.1, -0.1, 0], span: 10.2 }], [[0, [0.2, -0.2, 0], 8.2]]),
      shots: [{ at: 0.4, dur: 2.8, lift: 0.8, stagger: 0.5 }, { at: 7.6, dur: 1.6, stagger: 0.3 }, { at: 18.4, dur: 1.0, stagger: 0.3 }],
    },
    {
      id: 'taken', dur: 24, title: 'A second map',
      beats: [
        { at: 0.4, say: 'Slide a second map beneath: read each string backwards from q.' },
        { at: 4.0, say: 'Now x p y q z says: z minus y is x.' },
        { at: 7.6, say: `${FALSE_MARK} reads ${readPq(FALSE_MARK, 'taken').text}: true again.` },
        { at: 11.2, say: 'Every theorem reads true here too: a second sound reading.' },
        { at: 14.8, say: 'Which is the real meaning? Neither; both share one isomorphism.' },
        { at: 18.4, say: 'Meaning lives in correspondences that respect the rules.' },
      ],
      camera: phonedAt([{ at: 0, pos: [0.2, 1.6, 11.0], look: [0.1, -0.1, 0], span: 10.4 }, { at: 24, pos: [-0.2, 1.8, 10.8], look: [0, -0.1, 0], span: 10.2 }], [[0, [0.2, -0.2, 0], 8.2]]),
      shots: [{ at: 0.4, dur: 2.4, lift: 0.7, stagger: 0.4 }, { at: 7.6, dur: 1.2, stagger: 0.3 }],
    },
    {
      id: 'times', dur: 24, title: 'A mark in the puddle',
      beats: [
        { at: 0.4, say: 'A third map: p as times, q as equals.' },
        { at: 4.0, say: `${FALSE_MARK} reads ${readPq(FALSE_MARK, 'times').text}: false, though it is a theorem.` },
        { at: 7.6, say: 'The mark falls into the puddle: an unsound reading.' },
        { at: 11.2, say: `Of ${THEOREMS.length} theorems, only ${TIMES_TRUE.join(', ')} reads true.` },
        { at: 14.8, say: 'A reading is sound only if every theorem comes out true.' },
        { at: 18.4, say: 'One false theorem is enough to reject it.' },
      ],
      camera: phonedAt([{ at: 0, pos: [0, 1.6, 11.0], look: [0, -0.1, 0], span: 10.4 }, { at: 7, pos: [0, 2.8, 10.6], look: [0, -0.4, 0], span: 10.4 }, { at: 24, pos: [0.3, 3.0, 10.4], look: [0.1, -0.4, 0], span: 10.2 }], [[0, [0.2, -0.2, 0], 8.2]]),
      shots: [{ at: 0.4, dur: 2.4, lift: 0.7, stagger: 0.4 }, { at: 7.6, dur: 1.2, stagger: 0.3 }, { at: 11.2, dur: 1.0, stagger: 0.3 }],
    },
    {
      id: 'inside', dur: 28, title: 'Inside and outside',
      beats: [
        { at: 0.4, say: 'Inside, a player applies rules and writes lines, nothing more.' },
        { at: 4.0, say: '"MU is impossible" is no string the rules could produce.' },
        { at: 7.6, say: 'Outside, we treat the system as an object and prove facts about it.' },
        { at: 11.2, say: 'Write that outside proof in a bigger formal system about MIU\'s strings.' },
        { at: 14.8, say: 'The bigger system has its own outside, which it cannot reach.' },
        { at: 18.4, say: 'Each formalised outside makes a new outside: the regress never ends.' },
        { at: 22.0, say: 'Models make this precise at gf09; Gödel turns it inward at gf20.' },
      ],
      camera: phonedAt([{ at: 0, pos: [0.3, 1.8, 10.8], look: [0.1, -0.1, 0], span: 10.4 }, { at: 5, pos: [0, 0.7, 11.4], look: [0, 0.2, 0], span: 10.8 }, { at: 28, pos: [0, 0.9, 12.4], look: [0, 0.2, 0], span: 11.4 }], [[0, [-0.9, 0.0, 0], 4.4], [8.3, [3.0, 0.4, 0], 3.0], [11.9, [0.6, 0.3, 0], 8.0]]),
      shots: [{ at: 0.4, dur: 2.6, lift: 0.7, stagger: 0.4 }, { at: 7.6, dur: 1.2, stagger: 0.3 }, { at: 14.8, dur: 1.2, stagger: 0.3 }],
    },
  ],
};
export const PLAY = Object.freeze({ ...SCREENPLAY, scenes: SCREENPLAY.scenes.map((s) => ({ ...s, shots: s.shots.map((sh, k) => ({ ...sh, key: `${s.id}#${k}` })) })) });
export const INDEX = indexOf(PLAY);

export const CREDIT = Object.freeze({
  text: 'Interpretation (logic) and soundness, Wikipedia, CC BY-SA 4.0',
  href: 'https://en.wikipedia.org/wiki/Interpretation_(logic)',
  note: 'Captions are our own words (docs/rebuild/gebf-study/phase3/ch01.md, cluster E); no text or figure of Gödel, Escher, Bach is reproduced. Every reading and count on screen is computed (js/core/geb/pq.js, js/core/gebf/formal.js, gf01-cinema.js).',
});

// ---- the map of stones: a row of pebbles for x, for y, and for z ------------------------------------------------------------
const ROWS = [1.0, 0.0, -1.0]; const SX = 0.4; const STEP = 0.21;
/** Pebble centres for a theorem on map row r: x pebbles, a gap, y pebbles, a wider gap, z pebbles. */
export function pebbleRow(s, r) {
  const { x, y, z } = readPq(s); const y0 = ROWS[r]; const pts = [];
  for (let i = 0; i < x; i += 1) pts.push([SX + i * STEP, y0, 0.12]);
  for (let i = 0; i < y; i += 1) pts.push([SX + (x + 0.8 + i) * STEP, y0, 0.12]);
  for (let i = 0; i < z; i += 1) pts.push([SX + (x + y + 2.6 + i) * STEP, y0, 0.12]);
  return pts;
}
const MAP = (tint, from, to) => [
  { id: 'map', kind: 'slab', material: 'chalk', channel: 1, tint, pos: [0.2, 0.0, 0.0], size: [7.4, 3.4, 0.1], g: 260, k: 0.4, from, ...(to !== undefined ? { to } : {}) },
  ...legs('mapleg', [0.2, 0.0, 0.0], 7.4, 3.4, { d: 0.1, from, ...(to !== undefined ? { to } : {}) }),
];
/** The tracing paper: a thin glass pane with the strings in gold, and light grains on its sheen. */
function tracing(from, dy = 0) {
  return [
    { id: 'paper', kind: 'slab', material: 'glass', channel: 2, pos: [-2.1, dy, 0.25], size: [3.2, 3.3, 0.02], g: 120, from, ...(dy > 0.01 ? { float: 'the tracing paper sliding down onto the map' } : {}) },
    { kind: 'cloud', material: 'light', body: false, g: 260, k: 0.45, from, points: (j) => [-2.1 + ((((j * 0.618034) % 1) - 0.5) * 3.1), dy + ((((j * 0.7548777) % 1) - 0.5) * 3.2), 0.28] },
    ...MARKS.map((s, r) => txt(s, [-2.1, ROWS[r] + dy, 0.62], { h: 0.24, from })),
  ];
}
const pebblesOf = (r, from, tint) => ({ kind: 'spheres', material: 'stone', channel: 2, radius: 0.085, points: pebbleRow(MARKS[r], r), g: 90, from, ...(tint ? { tint } : {}) });

const tracingSet = set('tr', (l) => [
  ...MAP('#d9cfbd', 0),
  ...ROWS.map((_, r) => pebblesOf(r, 0)),
  ...tracing(1, Math.max(0, 1 - (l - 7.6) / 1.4) * 2.2),
  ...words([0.2, -2.15, 0.4], [`${THEOREMS.length} / ${THEOREMS.length} theorems read true`, 'sums up to 12'], { h: 0.2, from: 2 }),
], (l, end) => MARKS.map((s, r) => lab(`r${r}`, `${readPq(s).text}  true`, [1.7, ROWS[r] + 0.4, 0.3], { tone: 'gold', size: 'xs', alpha: end(9.6 + r * 0.4) })));

/** The second map: z pebbles, of which the last y are taken (dark), leaving x. */
function takenRow(s, r) {
  const { x, z } = readPq(s); const y0 = ROWS[r];
  return { keep: Array.from({ length: x }, (_, i) => [SX + i * STEP, y0, 0.12]), gone: Array.from({ length: z - x }, (_, i) => [SX + (x + i) * STEP, y0, 0.12]) };
}
const takenSet = set('ta', () => [
  ...MAP('#c3cdb8', 0),
  ...MARKS.flatMap((s, r) => { const t = takenRow(s, r); return [
    { kind: 'spheres', material: 'stone', channel: 2, radius: 0.085, points: t.keep, g: 60, from: 0 },
    { kind: 'spheres', material: 'glass', channel: 2, radius: 0.085, points: t.gone.map(([x, y, z]) => [x, y + 0.22, z + 0.1]), g: 60, from: 0, float: 'the taken pebbles, lifted off the map' },
  ]; }),
  ...tracing(0),
], (l, end) => MARKS.map((s, r) => lab(`t${r}`, `${readPq(s, 'taken').text}  true`, [1.7, ROWS[r] + 0.4, 0.3], { tone: 'gold', size: 'xs', alpha: end(8.0 + r * 0.4) })));

/** The third map: x rows of y pebbles beside z pebbles; the false mark's row lies over a puddle that smokes. */
const timesSet = set('ti', (l) => [
  ...MAP('#bfb7c9', 0),
  ...MARKS.map((s, r) => { const { x, y } = readPq(s); const pts = []; for (let i = 0; i < x; i += 1) for (let j = 0; j < y; j += 1) pts.push([SX + j * STEP, ROWS[r] + (i - (x - 1) / 2) * 0.17, 0.12]); return { kind: 'spheres', material: 'stone', channel: 2, radius: 0.07, points: pts, g: 60, from: 0 }; }),
  { kind: 'water', material: 'water', channel: 3, pos: [-2.1, -1.75, 0.9], radius: 0.9, ripples: 4, g: 360, from: 1 },
  ...tracing(0, -0.0).map((p) => (p.kind === 'text' && p.text === FALSE_MARK ? { ...p, pos: [p.pos[0], p.pos[1] - 1.55 * Math.min(1, Math.max(0, (l - 7.8) / 1.2)), p.pos[2] + 0.3 * Math.min(1, Math.max(0, (l - 7.8) / 1.2))], material: 'rust' } : p)),
  cloud('smoke', [-2.1, -1.25, 0.9], [1.0, 0.7, 0.4], { g: 200, from: 1 }),
  ...words([2.0, -2.15, 0.4], [`times: ${TIMES_TRUE.length} of ${THEOREMS.length} theorems true`, `(${TIMES_TRUE.join(', ')})`], { h: 0.2, ink: 'rust', from: 2 }),
], (l, end) => MARKS.map((s, r) => lab(`x${r}`, `${readPq(s, 'times').text}  ${readPq(s, 'times').true ? 'true' : 'false'}`, [1.7, ROWS[r] + 0.4, 0.3], { tone: readPq(s, 'times').true ? 'gold' : 'ember', size: 'xs', alpha: end(4.4 + r * 0.4) })));

const insideSet = set('is', (l) => [
  ...one('is-mill', standingMill([-0.9, 0.3, -0.8], l, { from: 0, r: 0.8 })),
  ...one('is-win', [
    { kind: 'slab', material: 'glass', channel: 2, pos: [-0.9, 0.3, 0.5], size: [2.8, 2.6, 0.03], g: 100, from: 0 },
    ...frame([-0.9, 0.3, 0.5], 2.9, 2.7, { mat: 'wood', thick: 0.07, from: 0 }),
    ...[-2.25, 0.45].map((x) => ({ kind: 'bar', material: 'wood', channel: 1, a: [x, FLOOR_Y, 0.35], b: [x, -1.0, 0.35], thick: 0.07, g: 24, from: 0 })),
  ]),
  ...words([-0.9, -1.55, 0.5], ['inside:  MI → MII → MIIII → …'], { h: 0.19, from: 0 }),
  ...words([3.0, 0.9, 0.5], ['outside:', 'every theorem has', '#I mod 3 ≠ 0'], { h: 0.2, from: 1 }),
  ...one('is-big', frame([0.6, 0.3, 1.0], 7.6, 4.6, { mat: 'wood', thick: 0.06, from: 2 })),
  ...words([2.8, -1.0, 0.9], ['a bigger system', 'has its own outside'], { h: 0.2, ink: 'chalk', from: 2 }),
], (l, end) => [
  lab('mu', `MU: #I = ${countI('MU')}: no MIU string says "impossible"`, [-0.9, 1.95, 0.6], { tone: 'light', size: 'xs', alpha: Math.max(win(l, 4.4, 5.0, 7.8, 8.3), win(l, 11.9, 12.5, 27, 28)) }),
  lab('g9', 'models: gf09 · Gödel: gf20', [0.6, -2.35, 1.0], { tone: 'gold', size: 'xs', alpha: end(22.4) }),
]);

const SETS = Object.freeze({ tracing: tracingSet, taken: takenSet, times: timesSet, inside: insideSet });

export function makeEpisode({ glyph, n } = {}) {
  return makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });
}

// ---- cast and proofs -------------------------------------------------------------------------------------------------------
export const CAST = Object.freeze([
  part('an interpretation', 'tracing paper', 'light', 'tracing', 'p as plus, q as equals: each string read as a statement about numbers',
    'tracing paper laid over a map, each mark falling on a place', 'gf01d2.tracing',
    'The marks never resemble the stones beneath: correctness is alignment of rules with operations, not likeness.'),
  part('the numbers a string speaks of', 'pebble', 'stone', 'tracing', 'a run of n hyphens read as the number n',
    'n pebbles laid in a row on the map', 'gf01d2.stones',
    'Pebbles can be moved and weighed; a hyphen run has nothing but its count, and the reading supplies the rest.'),
  part('a second sound reading', 'map', 'chalk', 'taken', 'x p y q z read as z − y = x, true for every theorem',
    'a second map slid under the same tracing, every mark again on a road', 'gf01d2.taken',
    'A map exists before the tracing; a reading is chosen afterwards, and many fit the same marks.'),
  part('an unsound reading', 'puddle', 'water', 'times', 'p as times: a theorem whose reading, 2 × 3 = 5, is false',
    'a mark that falls into a puddle and sinks', 'gf01d2.times',
    'One mark in water spoils the whole map: a single false theorem makes the reading unsound, however many land well.'),
  part('looking from outside', 'window', 'glass', 'inside', 'reasoning about the system as an object: a test for every string, proved for all derivations',
    'a window in the mill wall through which the whole mill is seen', 'gf01d2.inside',
    'A window is one place to stand; each formalised outside is itself a system with an outside of its own.'),
]);

const WF = [1, 2, 3, 4].flatMap((x) => [1, 2, 3, 4].flatMap((y) => [1, 2, 3, 4].map((z) => pqString(x, y, z))));
export const PROOFS = Object.freeze({
  'gf01d2.tracing': proof('Read with p as plus and q as equals, every pq theorem with z ≤ 12 (66, listed by the rules themselves) states a true sum (soundness), and every true sum a + b = c with a, b ≥ 1 and c ≤ 12 is the reading of a theorem whose derivation checks rule by rule (completeness).', () => {
    const r = every(THEOREMS, (s) => (readPq(s).true ? true : `${s} reads false`));
    if (!r.ok) return r;
    let n = r.cases;
    for (let a = 1; a < 12; a += 1) for (let b = 1; a + b <= 12; b += 1) {
      const s = pqString(a, b, a + b); n += 1;
      if (!THEOREMS.includes(s)) return fail(n, `${s} not listed`);
      const d = derivation(s); if (!checkDerivation(PQ, d.flatMap((x, i) => (i === 0 ? [x] : [1, x]))).ok) return fail(n, `${s}: derivation refused`);
    }
    return { ok: true, cases: n };
  }),
  'gf01d2.stones': proof('The pebble rows drawn under each mark hold exactly x, y and z pebbles, and x + y of them stand left of the gap as z stand right, for every theorem with z ≤ 12.', () => every(THEOREMS, (s) => {
    const { x, y, z } = readPq(s); const pts = pebbleRow(s, 0);
    if (pts.length !== x + y + z) return 'wrong pebble count';
    const cut = SX + (x + y + 1.7) * STEP;
    return pts.filter((p) => p[0] < cut).length === x + y && pts.filter((p) => p[0] > cut).length === z ? true : 'groups off';
  })),
  'gf01d2.taken': proof('Read backwards from q (z − y = x), the 64 well-formed strings with runs 1..4 come out true exactly when they are theorems: the subtraction reading and the addition reading agree string by string.', () => every(WF, (s) => (readPq(s, 'taken').true === isTheorem(s) && readPq(s, 'taken').true === readPq(s).true ? true : 'readings disagree')), { cases: 64, domain: 'well-formed pq strings with hyphen runs 1..4' }),
  'gf01d2.times': proof('Read with p as times, the theorems with z ≤ 12 include false statements (2 × 3 = 5 among them), and exactly one, --p--q----, reads true; so the reading is unsound.', () => {
    const r = every(THEOREMS, (s) => { const v = readPq(s, 'times'); return v.true === (v.x * v.y === v.z) ? true : 'misread'; });
    if (!r.ok) return r;
    if (readPq(FALSE_MARK, 'times').true || !isTheorem(FALSE_MARK)) return fail(r.cases, '2 × 3 = 5 not a false theorem');
    return TIMES_TRUE.length === 1 && TIMES_TRUE[0] === '--p--q----' ? r : fail(r.cases, `true under times: ${TIMES_TRUE}`);
  }),
  'gf01d2.inside': proof('The outside test (M then I\'s and U\'s, #I not a multiple of 3) agrees with the inside: every string of length up to 5 that a derivation search reaches passes the test, and every one that fails it, MU among them, is never reached within strings of 12 letters.', () => {
    const strs = allStrings('MIU', 5).filter((s) => s[0] === 'M');
    const reached = new Set(layers(MIU, 12, { maxLen: 12 }).flat());
    return every(strs, (s) => {
      const outside = miu.derivable(s);
      if (reached.has(s) && !outside) return 'reached but fails the test';
      if (!outside && search(MIU, s, { maxLen: 9 })) return 'non-theorem derived';
      return true;
    });
  }),
});
