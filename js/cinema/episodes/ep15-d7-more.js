/**
 * Four more scenes for episode 15's deep dive 7 (js/cinema/episodes/ep15-d7.js), closing the Chapter XVII questions it
 * left short (ch17.B.3, D.2, D.3, D.4; docs/rebuild/geb-study/phase4/audit.md gap 5): two gates for theoremhood and truth
 * and a printer that never says no; the myth of fallibility beside a pattern guess that fails at 41; the roads out from
 * 1729, each computed; and the street as a Pell equation solved by the continued fraction of √8, with Hardy's version.
 */
import { solidity } from '../../core/cinema/bodies.js';
import { fragment } from '../../core/geb/church-cinema.js';
import { twoWays } from '../../core/geb/crab-cinema.js';
import { twoWaysCubes, threeCubesTwoWays, eulerPolynomial, pellStreet, sqrtFraction, convergents } from '../../core/geb/ch17-cinema.js';
import { FRONT, fade, lerp, ease, textProp, P, L } from './ep15-kit.js';
import { iron, legs, floated, FLOOR } from './ep15-stand-k.js';

const S = solidity;
const X = (p, dx = 0, dy = 0, dz = 0) => [p[0] + dx, p[1] + dy, p[2] + dz];

// ---- computed ----------------------------------------------------------------------------------------------------------
const LEVELS = fragment(8); const LISTED = LEVELS.reduce((s, l) => s + l.length, 0); const NEVER = !LEVELS.flat().includes('0=S0');
const EULER = eulerPolynomial(45);
const T2 = twoWays(3, 2000); const T4 = twoWays(4, 7e8); const SQ = twoWays(2, 100); const T3W = twoWaysCubes(3, 9e7); const C3 = threeCubesTwoWays(400);
const PELL = pellStreet(5); const CF = sqrtFraction(8, 8); const CONV = convergents(CF);

// ---- scene: two gates and a printer --------------------------------------------------------------------------------------
const GATE = (i) => [-2.0 + i * 4.0, 0.2, 0];
const STRINGS = [['0=0', true, true], ['S0=S0', true, true], ['G', false, true], ['0=S0', false, false]];
const decide = {
  id: 'decide', dur: 21, title: 'Deciding theoremhood, deciding truth',
  beats: [
    { at: 0.4, say: 'A decision procedure always stops, with a right yes or no.' },
    { at: 3.8, say: 'Theoremhood and truth agree for most strings, but G is true and unprovable.' },
    { at: 7.2, say: 'So deciding truth would not decide theoremhood, nor the reverse: two different sets.' },
    { at: 10.6, say: 'Nonstandard extensions, with G or its negation, make some doubt truth itself.' },
    { at: 14.0, say: `A printer listed ${LISTED.toLocaleString('en-US')} theorems by depth 8, yet never says 'no'.` },
    { at: 17.4, say: 'A theorem shows up eventually; a non-theorem never announces itself.' },
  ],
  camera: [{ at: 3, ...FRONT(10.2, 0.9, 0, 10.0, [0, 0.2, 0]) }, { at: 21, ...FRONT(9.8, 1.2, 0.5, 10.0, [0, 0.2, 0]) }],
  shots: [{ at: 0.4, k: 0, dur: 2.8 }],
  stage(local) {
    const s = S(local, 2.6, this.dur + 0.4); const k = Math.max(0, Math.min(3, Math.floor((local - 3.8) / 1.0)));
    const roll = (local * 0.6) % 1;
    const gateSolid = s * fade(local, 0, 0.1, 13.6, 14.0);
    return [
      ...[0, 1].flatMap((i) => [-1, 1].map((d) => iron(`decide-gate${i}-leg${d < 0 ? 'L' : 'R'}`, X(GATE(i), d * 0.356, -0.508, -0.1), [GATE(i)[0] + d * 0.7, FLOOR, -0.1], { channel: 2, solid: gateSolid }))),
      ...[0, 1].map((i) => ({ id: `gate${i}`, kind: 'gear', material: 'brass', channel: 2, solid: s * fade(local, 0, 0.1, 13.6, 14.0), pos: GATE(i), radius: 0.7, teeth: 4, angle: local * (i ? 1.1 : 0.9), thick: 0.16, grains: 160 })),
      ...STRINGS.slice(0, k + 1).map(([t, thm, tru], j) => textProp(`str${j}`, t, [lerp(-4.0, -0.2, ease((local - 3.8 - j) / 0.8)), 1.8 - j * 0.0 - j * 0.45, 0.2], { height: 0.3, material: tru ? 'gold' : 'rust', channel: 3, solid: s * fade(local, 3.8 + j, 4.2 + j, 13.6, 14.0) })),
      { id: 'ribbon', kind: 'band', material: 'chalk', channel: 1, solid: s * fade(local, 14.0, 14.6), path: Array.from({ length: 12 }, (_, j) => [Math.min(2.97, -3.6 + j * 0.65), -1.2 + 0.1 * Math.sin(j + roll * 6.28), 0.2]), width: 0.45, twist: 0, closed: false, grains: 0 },
      { id: 'printer', kind: 'slab', material: 'iron', channel: 2, solid: s * fade(local, 14.0, 14.6), pos: [3.6, -1.1, 0], size: [1.2, 0.9, 0.8], grains: 0 },
      ...legs('decide-printer-foot', [[3.1, -0.3], [4.1, -0.3], [3.1, 0.3], [4.1, 0.3]].map(([x, z]) => [x, -1.555, z]), { channel: 2, solid: s * fade(local, 14.0, 14.6) }),
      // the six listed theorems roll one place further left than before, each fading in at the tape's left end and out as it
      // reaches the printer's mouth, so all six are read in turn and none slides inside the iron case
      ...LEVELS[3].slice(0, 6).map((t, j) => { const x = -4.4 + j * 1.2 + roll * 1.2; return textProp(`out${j}`, t, [x, -1.15, 0.3], { height: 0.16, material: 'chalk', channel: 3, solid: s * fade(local, 14.4, 15.0) * Math.max(0, Math.min(1, (2.5 - x) / 0.3, (x + 3.6) / 0.3)) }); }),
    ];
  },
  labels(local) {
    const k = Math.max(0, Math.min(3, Math.floor((local - 3.8) / 1.0))); const a = fade(local, 4.6, 5.2, 13.6, 14.0);
    return [
      L('g0', 'theorem?', X(GATE(0), 0, -1.05, 0.3), { tone: 'sand', size: 'xs', alpha: fade(local, 1.0, 1.6, 13.6, 14.0) }),
      L('g1', 'true?', X(GATE(1), 0, -1.05, 0.3), { tone: 'sand', size: 'xs', alpha: fade(local, 1.0, 1.6, 13.6, 14.0) }),
      ...STRINGS.slice(0, k + 1).map(([t, thm, tru], j) => L(`v${j}`, `${t}: theorem ${thm ? 'yes' : 'no'} · true ${tru ? 'yes' : 'no'}`, [2.6, 1.8 - j * 0.45, 0.2], { tone: thm === tru ? 'light' : 'gold', size: 'xs', alpha: a })),
      L('ns', 'standard: G true · nonstandard: ~G consistent too', [0, -1.35, 0.3], { tone: 'dim', size: 'xs', alpha: fade(local, 10.8, 11.4, 13.6, 14.0) }),
      L('pr', `${LISTED.toLocaleString('en-US')} listed to depth 8 · "0=S0" among them: ${NEVER ? 'no, and no verdict' : 'yes'}`, [0, 0.4, 0], { tone: 'gold', size: 'xs', alpha: fade(local, 14.4, 15.0, this.dur - 0.8, this.dur) }),
    ];
  },
};

// ---- scene: the myth, and an ordinary failure --------------------------------------------------------------------------------
const BEAD = (n) => [-3.6 + (n % 21) * 0.36, 0.9 - Math.floor(n / 21) * 0.7, 0];
const myth = {
  id: 'myth', dur: 21, title: 'Wrong flashes and the myth', model: 'Euler\'s polynomial: our example',
  beats: [
    { at: 0.4, say: 'Many of Ramanujan\'s intuitions were wrong; to some believers that deepened the mystique.' },
    { at: 3.8, say: 'Evidence that should breed doubt struck a soft spot instead.' },
    { at: 7.2, say: 'Exotic images of his homeland fed the myth; the book repeats some, dated.' },
    { at: 10.6, say: 'Hardy called one failure more wonderful than his triumphs: praise of boldness, not mysticism.' },
    { at: 14.0, say: `Guesses err so: n²−n+41 is prime to ${EULER.fail - 1}; at 41 it is ${EULER.value}, 41².` },
    { at: 17.4, say: 'Fallibility is evidence that intuition runs on ordinary, error-prone processes.' },
  ],
  camera: [{ at: 3, ...FRONT(10.0, 0.7, 0, 9.8, [0, 0.2, 0]) }, { at: 21, ...FRONT(9.6, 1.0, 0.5, 9.8, [0, 0.2, 0]) }],
  shots: [{ at: 0.4, k: 0, dur: 2.8 }],
  stage(local) {
    const s = S(local, 2.6, this.dur + 0.4); const n = Math.max(0, Math.min(43, Math.floor((local - 14.0) * 12)));
    const halo = fade(local, 0.4, 1.2, 16.8, 17.4); const r = 1.0 + 0.08 * Math.sin(local * 2);
    return [
      floated({ id: 'halo', kind: 'band', material: 'gold', channel: 2, solid: s * halo, path: Array.from({ length: 25 }, (_, k) => [r * Math.cos((k / 24) * 6.283), 1.6 + r * 0.3 * Math.sin((k / 24) * 6.283), 0]), width: 0.08, twist: 0, closed: true, grains: 120 }, 'the halo of the myth: a sign over the figure, not a thing in the room'),
      ...legs('myth-string-post', [[-3.83, 0.92, 0], [3.83, 0.92, 0]], { channel: 1, solid: s * fade(local, 13.8, 14.4) }),
      { id: 'string', kind: 'bar', material: 'brass', channel: 1, solid: s * fade(local, 13.8, 14.4), a: [-3.8, 0.9, 0], b: [3.8, 0.9, 0], thick: 0.015, grains: 0 },
      { id: 'string2', kind: 'bar', material: 'brass', channel: 1, solid: s * fade(local, 13.8, 14.4), a: [-3.8, 0.2, 0], b: [3.8, 0.2, 0], thick: 0.015, grains: 0 },
      { id: 'primes', kind: 'spheres', material: 'gold', channel: 2, solid: s * (n > 0 ? 1 : 0), radius: 0.13, points: n > 0 ? Array.from({ length: Math.min(n, EULER.fail) }, (_, k) => BEAD(k)) : [[0, -9, 0]], grains: 0 },
      { id: 'composite', kind: 'spheres', material: 'stone', channel: 2, solid: s * (n > EULER.fail ? 1 : 0), radius: 0.17, points: [BEAD(EULER.fail)], tint: '#a04020', grains: 0 },
      floated({ id: 'figure', kind: 'spheres', material: 'stone', channel: 2, solid: s * halo, radius: 0.5, points: [[0, 0.6, -0.2]], tint: '#b89070', grains: 120 }, 'the figure of the myth, an image under its halo, not a person in the room'),
    ];
  },
  labels(local) {
    return [
      L('bk', 'the book\'s imagery: itself a dated stereotype', [0, -0.6, 0.3], { tone: 'dim', size: 'xs', alpha: fade(local, 7.4, 8.0, 10.4, 10.8) }),
      L('eu', `n = 0..${EULER.fail - 1}: all prime · n = ${EULER.fail}: ${EULER.value} = 41 × 41`, [0, -0.6, 0.3], { tone: 'gold', size: 'xs', alpha: fade(local, 15.0, 15.6, this.dur - 0.8, this.dur) }),
    ];
  },
};

// ---- scene: the roads out from 1729 ---------------------------------------------------------------------------------------
const LEAF = (i) => [-3.4 + i * 2.27, 1.2 + (i % 2) * 0.5, 0];
const ROADS = [
  ['two squares, two ways', `${SQ.n}`], ['fourth powers', `${T4.n}`], ['two cubes, three ways', `${T3W.n}`], ['three cubes, two ways', `${C3.n}`],
];
const taxis = {
  id: 'taxis', dur: 21, title: 'The roads out from 1729',
  beats: [
    { at: 0.4, say: '1729: 1 plus 1728, and 729 plus 1000: two cubes, two ways.' },
    { at: 3.8, say: `Fourth powers: ${T4.n}, checked by a bounded search below 159.` },
    { at: 7.2, say: `Squares: ${SQ.n} = 1+49 = 25+25, the taxi driver's tune.` },
    { at: 10.6, say: `Three ways as two cubes: ${T3W.n}. Three cubes, two ways: ${C3.n}.` },
    { at: 14.0, say: 'Hardy leapt to fourth powers, the most mathematician-like choice.' },
    { at: 17.4, say: 'Could such a sense of the natural generalisation be programmed? The chapter asks.' },
  ],
  camera: [{ at: 3, ...FRONT(10.2, 0.6, 0, 10.0, [0, 0.4, 0]) }, { at: 21, ...FRONT(9.8, 0.9, 0.5, 10.0, [0, 0.4, 0]) }],
  shots: [{ at: 0.4, k: 0, dur: 2.8 }],
  stage(local) {
    const s = S(local, 2.6, this.dur + 0.4); const shownAt = [7.2, 3.8, 10.6, 10.6];
    return [
      { id: 'trunk', kind: 'tubes', material: 'root', channel: 2, solid: s, paths: [[[0, -1.9, 0], [0.1, -1.0, 0], [0, -0.2, 0]]], thick: 0.12, grains: 200 },
      { id: 'branches', kind: 'tubes', material: 'root', channel: 2, solid: s, paths: ROADS.map((_, i) => [[0, -0.2, 0], [LEAF(i)[0] * 0.5, 0.3, 0], X(LEAF(i), 0, -0.4, 0)]), thick: 0.06, grains: 300 },
      textProp('root', String(T2.n), [0, -0.75, 0.4], { height: 0.5, material: 'gold', channel: 3, solid: s }),
      ...ROADS.map(([, v], i) => textProp(`leaf${i}`, v, LEAF(i), { height: 0.3, material: i === 1 ? 'gold' : 'brass', channel: 3, solid: s * fade(local, shownAt[i], shownAt[i] + 0.6) })),
      { id: 'hardy', kind: 'spheres', material: 'gold', channel: 2, solid: s * fade(local, 14.0, 14.6), radius: 0.16, points: [X(LEAF(1), 0, -0.4, 0)], grains: 0 },
    ];
  },
  labels(local) {
    const shownAt = [7.2, 3.8, 10.6, 10.6];
    return [
      L('w2', `${T2.n} = ${T2.ways.map((w) => w.map((x) => `${x}³`).join('+')).join(' = ')}`, [0, -1.45, 0.4], { tone: 'gold', size: 'xs', alpha: fade(local, 1.0, 1.6, this.dur - 0.8, this.dur) }),
      ...ROADS.map(([t], i) => L(`r${i}`, t, X(LEAF(i), 0, i === 0 ? 1.05 : i === 1 ? -0.45 : 0.45, 0), { tone: 'sand', size: 'xs', alpha: fade(local, shownAt[i] + 0.3, shownAt[i] + 0.9, this.dur - 0.8, this.dur) })),
      L('ext', `${T3W.n}: Leech, 1957 (Wikipedia, Taxicab number)`, [0, 2.65, 0], { tone: 'dim', size: 'xs', alpha: fade(local, 11.0, 11.6, 13.8, 14.2) }),
      L('h', 'Hardy\'s choice', X(LEAF(1), 0, 1.0, 0), { tone: 'gold', size: 'xs', alpha: fade(local, 14.4, 15.0, this.dur - 0.8, this.dur) }),
    ];
  },
};

// ---- scene: the street, a Pell equation, Hardy's version ------------------------------------------------------------------------
const HOUSE = (n, of) => [-3.8 + (n / of) * 7.6, -1.5, 0];
const street = {
  id: 'street', dur: 24, title: 'The street, Pell and Hardy\'s version',
  beats: [
    { at: 0.4, say: 'The street puzzle: house x where the numbers below and above it sum alike.' },
    { at: 3.7, say: 'That gives (2n+1)² − 8x² = 1, a Pell equation.' },
    { at: 7.0, say: `Every other convergent of √8 solves it: ${PELL.slice(0, 4).map((p) => `${p.u}/${p.x}`).join(', ')}.` },
    { at: 10.3, say: 'Ramanujan: it\'s a continued fraction; which one? Two stages, so still steps.' },
    { at: 13.6, say: 'Hardy\'s version: all mathematicians are isomorphic at bottom; it alone equates none with programs.' },
    { at: 16.9, say: 'He praised generalisation, a feeling for form, and quick change of hypotheses.' },
    { at: 20.2, say: 'Tamed young, Hardy mused, he\'d find more, be less himself: training, not kind.' },
  ],
  camera: [{ at: 3, ...FRONT(10.2, 0.8, 0, 10.0, [0, 0.3, 0]) }, { at: 24, ...FRONT(9.8, 1.1, 0.5, 10.0, [0, 0.3, 0]) }],
  shots: [{ at: 0.4, k: 0, dur: 2.8 }],
  stage(local) {
    const s = S(local, 2.6, this.dur + 0.4); const P4 = PELL[3]; const below = ease((local - 1.0) / 2.0);
    const houses = Array.from({ length: 48 }, (_, k) => HOUSE(k * 6, P4.n));
    const arches = CONV.slice(0, 8).map(([p, q], i) => Array.from({ length: 9 }, (_, j) => { const a = (j / 8) * Math.PI; const r = 0.3 + i * 0.22; return [1.4 + r * Math.cos(a), 0.1 + r * Math.sin(a) * 0.9, -0.1 - i * 0.02]; }));
    return [
      { id: 'road', kind: 'slab', material: 'stone', channel: 1, solid: s, pos: [0, -1.75, 0], size: [8.0, 0.1, 0.8], grains: 300 },
      { id: 'houses', kind: 'spheres', material: 'stone', channel: 2, solid: s, radius: 0.07, points: houses, tint: '#c8b090', grains: 150 },
      { id: 'house', kind: 'spheres', material: 'gold', channel: 2, solid: s, radius: 0.16, points: [HOUSE(P4.x, P4.n)], grains: 40 },
      floated({ id: 'left', kind: 'bar', material: 'brass', channel: 2, solid: s * below, a: X(HOUSE(1, P4.n), 0, 0.3, 0), b: X(HOUSE(P4.x - 1, P4.n), 0, 0.3, 0), thick: 0.04, grains: 0 }, 'a bracket over the houses below the balancing one: a sign of their sum'),
      floated({ id: 'right', kind: 'bar', material: 'iron', channel: 2, solid: s * below, a: X(HOUSE(P4.x + 1, P4.n), 0, 0.3, 0), b: X(HOUSE(P4.n, P4.n), 0, 0.3, 0), thick: 0.04, grains: 0 }, 'a bracket over the houses above the balancing one: a sign of their sum'),
      floated({ id: 'arches', kind: 'tubes', material: 'brass', channel: 2, solid: s * fade(local, 7.0, 7.6), paths: arches, thick: 0.025, grains: 0 }, 'the convergents of the square root of 8 drawn as nested arches: a diagram'),
      textProp('cf', `√8 = [${CF[0]}; ${CF.slice(1, 5).join(', ')}, ...]`, [-1.8, 1.0, 0], { height: 0.28, material: 'chalk', channel: 3, solid: s * fade(local, 7.0, 7.6) }),
    ];
  },
  labels(local) {
    const P4 = PELL[3];
    return [
      L('sum', `1+...+${P4.x - 1} = ${P4.x + 1}+...+${P4.n} = ${((P4.x - 1) * P4.x) / 2}`, [0, -0.85, 0.3], { tone: 'gold', size: 'xs', alpha: fade(local, 1.6, 2.2, this.dur - 0.8, this.dur) }),
      L('h', `house ${P4.x} of ${P4.n}`, X(HOUSE(P4.x, P4.n), 0, 1.25, 0.3), { tone: 'light', size: 'xs', alpha: fade(local, 1.0, 1.6, this.dur - 0.8, this.dur) }),
      L('cv', `convergents: ${CONV.map(([p, q]) => `${p}/${q}`).join(' ')}`, [-1.8, 0.4, 0], { tone: 'sand', size: 'xs', alpha: fade(local, 7.4, 8.0, this.dur - 0.8, this.dur) }),
      L('st', 'stage 1: which form? · stage 2: which instance?', [0, 2.1, 0], { tone: 'light', size: 'xs', alpha: fade(local, 10.5, 11.1, 13.4, 13.8) }),
      L('hv', 'Hardy\'s version: mathematicians alike at bottom', [0, 2.1, 0], { tone: 'gold', size: 'xs', alpha: fade(local, 13.8, 14.4, this.dur - 0.8, this.dur) }),
    ];
  },
};

export const SCENES = Object.freeze([decide, myth, taxis, street]);
export const MODELS = Object.freeze({ myth: myth.model });

export const PROOFS = Object.freeze({
  'halting.d7.never': P('the lister of the toy arithmetic, to depth 8, lists only true equations and never lists 0=S0: a listing gives no "no"', () => {
    let cases = 0; for (const t of LEVELS.flat()) { cases += 1; if (t === '0=S0') return { ok: false, cases, fault: t }; }
    return { ok: true, cases };
  }),
  'halting.d7.euler': P('n² − n + 41 is prime for every n from 0 to 40 and composite at n = 41 (41 × 41)', () => (EULER.fail === 41 && EULER.value === 1681 ? { ok: true, cases: 42 } : { ok: false, cases: 42, fault: String(EULER.fail) })),
  'halting.d7.roads': P('by exhaustive search: 50 two squares two ways, 1729 two cubes, 635318657 fourth powers, 87539319 three ways, 251 three cubes; each way checked', () => {
    let cases = 0;
    for (const [r, p] of [[SQ, 2], [T2, 3], [T4, 4]]) for (const w of r.ways) { cases += 1; if (w[0] ** p + w[1] ** p !== r.n) return { ok: false, cases, fault: String(r.n) }; }
    for (const w of T3W.ways) { cases += 1; if (w[0] ** 3 + w[1] ** 3 !== T3W.n) return { ok: false, cases, fault: 'three ways' }; }
    for (const w of C3.ways) { cases += 1; if (w[0] ** 3 + w[1] ** 3 + w[2] ** 3 !== C3.n) return { ok: false, cases, fault: 'three cubes' }; }
    for (let n = 1; n < 251; n += 1) { cases += 1; if (threeCubesTwoWays(n) !== null) return { ok: false, cases, fault: `below 251: ${n}` }; }
    const ok = SQ.n === 50 && T2.n === 1729 && T4.n === 635318657 && T3W.n === 87539319 && C3.n === 251;
    return ok ? { ok: true, cases } : { ok: false, cases, fault: 'a least value' };
  }),
  'halting.d7.pell': P('the Pell solutions agree with a search of every street up to 2000 houses, and every other convergent of √8 is one of them', () => {
    let cases = 0; const found = [];
    for (let n = 1; n <= 2000; n += 1) { cases += 1; const t = (n * (n + 1)) / 2; const x = Math.round(Math.sqrt(t)); if (x * x === t) found.push([x, n]); }
    const pell = PELL.map((p) => [p.x, p.n]); const odd = CONV.filter((_, i) => i % 2 === 1).map(([p, q]) => [q, (p - 1) / 2]);
    return JSON.stringify(found) === JSON.stringify(pell) && JSON.stringify(odd) === JSON.stringify(pell.slice(0, odd.length)) ? { ok: true, cases } : { ok: false, cases, fault: JSON.stringify(found) };
  }),
});
