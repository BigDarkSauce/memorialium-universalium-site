/**
 * Deep dive gf15d1 of the GEB foundations (book gebf), "Many machines, one class" (plan section 4, gf15 dive 1; coverage/s4.json
 * scene `looms`): a two-tape palindrome checker and its one-tape simulation on tracks give the same verdicts, the one tape paying
 * about the square of the time (turing.runMulti, singleTape; gf15-cinema.multiTrace); a two-way tape folded onto a one-way tape of
 * two tracks (gf15-cinema.fold); the tape as two numbers on an abacus, the register machine's picture (tapeAsNumbers); speed is
 * not power: a step that halves each time, and machines nobody can build.
 */
import { makeDive, indexOf, part } from '../../../dive-kit.js';
import { G as Grp, A } from '../palettes/kit.js';
import { set, lab, win, floor, proof, inksFor, txt, GROUND, SLATE, kerb, range, tape, head, gearTurn, RIG, cellX, PAPER, loom, abacus, abacusDigitX, abacusRodY, ABACUS, glassTimer } from './gf15-kit.js';
import { phoned, cuts, fr, keyed, shots, W as WIDE } from './gf15-play.js';
import * as T from '../../../../core/gebf/turing.js';
import * as G from '../../../../core/gebf/gf15-cinema.js';
import { ADD } from './gf15-values.js';

export { PROOFS } from './gf15-rigor.js';

const tt = [0.4, 4.4, 8.4, 12.4, 16.4];
const W = (d) => WIDE(d);
const shotAt = (l, times) => Math.max(0, times.filter((t) => l >= t).length - 1);
const L = (xs) => xs.join(', ');
const PH = Object.freeze({ slate: fr([2.95, -0.3, 0], 4.6), looms: fr([-2.9, -0.5, 0], 5.0), tape: fr([-2.35, -0.5, 0], 5.4), abacus: fr([-2.6, -0.4, 0], 5.4), glass: fr([-2.6, -0.6, 0], 5.0) });

export const ANCHORS = Grp('Counting and timing', A('abacus', 'holds a long row of symbols as two numbers on two rods'), A('hourglass', 'measures how long each step takes, not what it can do'));

// ---- values -------------------------------------------------------------------------------------------------------------
export const WORD = 'abbaabba';
export const RUN_M = T.runMulti(T.PALINDROME, [[...WORD], []]);
export const RUN_S = T.singleTape(T.PALINDROME, [[...WORD], []]);
export const GROWTH = Object.freeze([4, 8, 16, 32].map((n) => { const w = 'ab'.repeat(n / 4) + 'ba'.repeat(n / 4); const m = T.runMulti(T.PALINDROME, [[...w], []]); const s = T.singleTape(T.PALINDROME, [[...w], []]); return Object.freeze({ n, multi: m.steps, single: s.singleSteps, yes: m.state === T.PALINDROME.halt }); }));
export const TRACE = G.multiTrace(T.PALINDROME, [[...'abba'], []]);
export const TRACE_SINGLE = Object.freeze(TRACE.map((_, k) => T.singleTape(T.PALINDROME, [[...'abba'], []], { limit: k }).singleSteps));
export const TRACK_AT = Object.freeze([0, 2, 4, 5, 9, 10, 12, 14, TRACE.length - 1]);
export const BB = T.run(T.CHAMPIONS.bb2.table, { trace: true });
export const COUNT_TAPES = Object.freeze(ADD.configs.map((c) => G.tapeAsNumbers(c)));
export const ZENO = Object.freeze([1, 2, 3, 10, 30].map((k) => ({ k, t: G.zeno(k) })));
export const WORDS = G.words(4);
export const AGREE = WORDS.filter((w) => { const m = T.runMulti(T.PALINDROME, [[...w], []]); const s = T.singleTape(T.PALINDROME, [[...w], []]); return (m.state === T.PALINDROME.halt) === G.isPalindrome(w) && s.state === m.state && s.tapes.join('|') === m.tapes.join('|'); }).length;

export const LOOM_SHOTS = Object.freeze([...tt]);
export const TRACK_SHOTS = Object.freeze([0.4, ...range(TRACK_AT.length - 1).map((k) => Math.round((4.4 + 1.6 * k) * 100) / 100)]);
export const FOLD_SHOTS = Object.freeze([0.4, ...range(BB.steps).map((k) => Math.round((4.4 + 1.8 * k) * 100) / 100)]);
export const COUNT_SHOTS = Object.freeze([0.4, ...range(ADD.steps).map((k) => Math.round((4.4 + 1.5 * k) * 100) / 100)]);
const STEP = (t) => ({ at: t, dur: 0.6, stagger: 0.1 });
const runShots = (ts) => [{ at: ts[0], dur: 3.0, stagger: 0.6, lift: 0.8 }, ...ts.slice(1).map(STEP)];
const B = (ts, lines) => lines.map((s, i) => ({ at: ts[i], say: s }));

export const PLAY = Object.freeze(keyed({
  id: 'gf15d1',
  title: 'Many machines, one class',
  scenes: [
    {
      id: 'looms', dur: 20, title: 'Two workshops, one pattern', model: 'our machine: a two-tape palindrome checker',
      beats: B(tt, [
        'A two-tape machine copies a word, then reads it forward against backward.',
        'One tape with two tracks can follow it, sweeping between the head marks.',
        `On ${WORD}: ${RUN_M.steps} steps with two tapes, ${RUN_S.singleSteps} with one; the same verdict.`,
        `Lengths ${L(GROWTH.map((g) => g.n))} need ${L(GROWTH.map((g) => g.single))} one-tape steps.`,
        `All ${AGREE} words up to length 4 agree. Faster is not more.`,
      ]),
      camera: phoned(W(20), cuts([[0, PH.looms], [9.1, PH.slate], [13.1, PH.looms], [17.1, PH.slate]])),
      shots: shots([...tt]),
    },
    {
      id: 'tracks', dur: 20, title: 'One tape, two tracks',
      beats: B([0.4, 4.4, 8.4, 12.4, 16.4], [
        'Each cell holds a pair: one symbol from each tape.',
        'The gold letters are the two heads\' marks.',
        'Per step, sweep from the left mark to the right one and back.',
        'After t steps the marks are at most t apart: about t² in all.',
        `Here ${TRACE.length - 1} steps of two tapes take ${TRACE_SINGLE.at(-1)} of one.`,
      ]),
      camera: phoned(W(20), cuts([[0, PH.tape], [13.1, PH.slate], [17.1, PH.tape]])),
      shots: runShots(TRACK_SHOTS),
    },
    {
      id: 'fold', dur: 20, title: 'A tape folded in two',
      beats: B([0.4, 4.4, 8.4, 12.4, 16.4], [
        'A tape infinite one way only can still hold a two-way tape.',
        'Fold at cell 0: cell i goes on top, cell −i below.',
        'The state remembers which half the head is on; left moves reverse.',
        `Our two-state champion runs left of 0; folded, its ${BB.steps} steps are the same.`,
        'Larger alphabets fold too: each symbol becomes a block of bits.',
      ]),
      camera: phoned(W(20), cuts([[0, PH.tape], [17.1, PH.slate]])),
      shots: runShots(FOLD_SHOTS),
    },
    {
      id: 'counters', dur: 20, title: 'A tape held as two numbers',
      beats: B([0.4, 4.4, 8.4, 12.4, 16.4], [
        'A register machine holds numbers and can add one, subtract one, test zero.',
        'Read the tape left of the head as one number, the rest as another.',
        'Moving right: double the left and add a digit; halve the right.',
        `The adder's ${ADD.configs.length} configurations, each read back from its two numbers.`,
        'Two such counters suffice, at exponential cost: a published result.',
      ]),
      camera: phoned(W(20), cuts([[0, PH.abacus], [17.1, PH.slate]])),
      shots: runShots(COUNT_SHOTS),
    },
    {
      id: 'speed', dur: 18, title: 'Faster is not more',
      beats: B(tt.slice(0, 4), [
        'Every model here computes the same functions; only the time differs.',
        `If each step took half the last, ${ZENO.at(-1).k} steps would take under one second.`,
        'Such a hypercomputer could wait out any run; no known physics builds one.',
        'Quantum computers compute the same functions, sometimes faster.',
      ]),
      camera: phoned(W(18), cuts([[0, PH.glass], [13.1, PH.slate]])),
      shots: shots(tt.slice(0, 4)),
    },
  ],
}));

export const INDEX = indexOf(PLAY);

export const CREDIT = Object.freeze({
  text: 'Standard mathematics in our own words: multi-tape and folded-tape machines, register machines and the robustness of the computable; read before the design: the Stanford Encyclopedia of Philosophy, "Turing Machines" (variants: Shannon, Hartmanis and Stearns, Minsky) and "The Church-Turing Thesis" (register machines, accelerating machines, quantum computing), and Wikipedia, "Multitape Turing machine" and "Counter machine"; on how a loom is built, Wikipedia, "Jacquard machine"',
  href: 'https://plato.stanford.edu/entries/turing-machine/',
  note: 'No text or figure of Gödel, Escher, Bach is reproduced. The palindrome checker\'s runs on two tapes and on one tape of tracks, the folded tape and the two numbers are computed by js/core/gebf/turing.js (runMulti, singleTape) and gf15-cinema.js (multiTrace, fold, tapeAsNumbers). That two counters suffice and that no known physics builds a hypercomputer are published results, stated.',
});

// ================================================ looms ==================================================================
const LOOM_A = [0, 9, 9, 9, 9]; const LOOM_B = [0, 2, 5, 9, 9];
const WEFT = ['#c8a464', '#8a3a22', '#c8a464', '#c8a464', '#8a3a22', '#c8a464', '#c8a464', '#8a3a22', '#c8a464'];
const LL = ['two tapes vs one tape:', ...GROWTH.map((g) => `  n = ${g.n}: ${g.multi} vs ${g.single}`), 'one-tape cost ≈ (two-tape)²', 'same verdict every time'];
const looms = set('lo', (l) => {
  const k = shotAt(l, LOOM_SHOTS);
  return [
    floor('lo-floor'),
    ...loom('loa', -4.1, 0.0, LOOM_A[k], WEFT),
    ...loom('lob', -1.7, 0.0, LOOM_B[k], WEFT),
    ...kerb('lok', -4.75, -0.95, 0.9, [[-4.1, `two tapes: ${RUN_M.steps}`, 'gold'], [-1.7, `one tape: ${RUN_S.singleSteps}`, 'gold']], { h: 0.15, from: 2 }),
    ...proof('lo-pf', SLATE, LL, { h: 0.15, froms: [3, 3, 3, 3, 3, 3, 4], inks: inksFor(l, tt, [3, 3, 3, 3, 3, 3, 4]) }),
  ];
}, (l) => [
  lab('same', 'the same cloth: the same verdict', [-2.9, GROUND + 2.15, 0.3], { tone: 'light', size: 'xs', alpha: win(l, 13.0, 13.6, 16.0, 16.4) }),
]);

// ================================================ tracks =================================================================
const TR = Object.freeze({ x0: -3.9, lo: -1, hi: 6, cell: 0.46, y: GROUND + 1.0, z: 0.3, h: 0.9 });
const trX = (i) => TR.x0 + i * TR.cell;
/** One paper tape of two tracks: tape 1 above the thread, tape 2 below; each head's cell inked gold. */
export function twoTrack(id, tapes, heads, o = {}) {
  const x0 = trX(TR.lo) - TR.cell / 2; const x1 = trX(TR.hi) + TR.cell / 2; const zf = TR.z + 0.015 + 0.075;
  const rules = range(TR.hi - TR.lo + 2).map((k) => [[x0 + k * TR.cell, TR.y - TR.h / 2 + 0.02, TR.z + 0.071], [x0 + k * TR.cell, TR.y + TR.h / 2 - 0.02, TR.z + 0.071]]);
  const sym = (t, i) => { const s = t.get(i); return s === undefined || s === '_' ? '' : s; };
  return [
    { id: `${id}-paper`, kind: 'slab', material: 'stone', channel: 1, tint: PAPER, pos: [(x0 + x1) / 2, TR.y, TR.z], size: [x1 - x0, TR.h, 0.03], g: 160, k: 0.9, float: 'the tape held taut between its rolls', ...o },
    { id: `${id}-ink`, kind: 'tubes', material: 'iron', channel: 1, tint: '#1e1a16', straight: true, paths: rules, thick: 0.01, g: 60, float: 'ruled lines on the tape', ...o },
    { id: `${id}-track`, kind: 'tubes', material: 'thread', channel: 1, tint: '#d8cfb8', straight: true, paths: [[[x0, TR.y, TR.z + 0.072], [x1, TR.y, TR.z + 0.072]]], thick: 0.014, g: 40, float: 'a thread dividing the two tracks', ...o },
    ...[0, 1].flatMap((k) => [
      { id: `${id}-post${k}`, kind: 'bar', material: 'wood', channel: 1, a: [k ? x1 + 0.22 : x0 - 0.22, GROUND, TR.z], b: [k ? x1 + 0.22 : x0 - 0.22, TR.y - 0.55, TR.z], thick: 0.06, g: 16, ...o },
      { id: `${id}-roll${k}`, kind: 'lathe', material: 'stone', channel: 1, tint: PAPER, pos: [k ? x1 + 0.22 : x0 - 0.22, TR.y - 0.55, TR.z], profile: [[0, 0], [0.2, 0], [0.2, 1.1], [0, 1.1]], g: 60, float: 'a roll of tape turning on its post', ...o },
    ]),
    ...[0, 1].flatMap((tr) => range(TR.hi - TR.lo + 1).map((q) => { const i = TR.lo + q; const t = sym(tapes[tr], i); return t ? txt(`${id}-t${tr}c${i}`, t, [trX(i), TR.y + (tr ? -0.22 : 0.22), zf], { h: 0.24, ink: heads[tr] === i ? 'gold' : 'chalk', ...o }) : null; }).filter(Boolean)),
  ];
}
const TRL = ['cell = (tape 1, tape 2)', 'marks: the two heads', 'one step of two tapes:', '  sweep left mark → right mark', '  sweep back, write, move marks', `abba: ${TRACE.length - 1} steps vs ${TRACE_SINGLE.at(-1)}`, 'marks ≤ t apart: about t²'];
const tracks = set('tk', (l) => {
  const k = TRACK_AT[shotAt(l, TRACK_SHOTS)]; const s = TRACE[k]; const hx = Math.max(TR.lo, Math.min(TR.hi, Math.min(...s.heads)));
  return [
    floor('tk-floor'),
    ...twoTrack('tkt', s.tapes, s.heads),
    ...head('tkh', hx, gearTurn(k), { rig: { ...RIG, ...TR, h: TR.h } }),
    ...kerb('tkk', -4.7, -0.1, 1.0, [[-3.5, `two-tape step ${k}`], [-1.4, `one-tape steps ${TRACE_SINGLE[k]}`, 'gold']], { h: 0.15 }),
    ...proof('tk-pf', SLATE, TRL, { h: 0.15, froms: [0, 1, 2, 2, 2, TRACK_SHOTS.length - 1, TRACK_SHOTS.length - 1], inks: inksFor(l, [0.4, 4.4, 8.4, 12.4, 16.4], [0, 1, 2, 2, 2, 4, 3]) }),
  ];
});

// ================================================ fold ===================================================================
const FT = { x0: -2.45, lo: -3, hi: 3, y: GROUND + 1.55 };
const FB = Object.freeze({ x0: -3.75, lo: 0, hi: 3 });
const FL = ['fold at cell 0:', '  i ≥ 0 → top track, i', '  i < 0 → bottom track, −i − 1', 'state holds the half', 'left on the bottom = right', `champion: ${BB.steps} steps, ${BB.ones} ones,`, '  both ways', 'symbols: blocks of bits'];
const fold = set('fo', (l) => {
  const k = shotAt(l, FOLD_SHOTS); const c = BB.configs[k]; const f = G.fold(c); const n = 4;
  const tapes = [new Map(range(n).map((i) => [i, String(f.top[i] ?? 0) === '1' ? '1' : ''])), new Map(range(n).map((i) => [i, String(f.bottom[i] ?? 0) === '1' ? '1' : '']))];
  const heads = f.head[0] === 'top' ? [f.head[1], null] : [null, f.head[1]];
  return [
    floor('fo-floor'),
    ...tape('fot', (i) => G.cells(c, i, 1, 0)[0], c.head, { rig: FT, mist: true }),
    ...head('foh', c.head, gearTurn(k), { rig: { ...RIG, ...FT } }),
    ...twoTrackAt('fob', tapes, heads),
    ...kerb('fok', -4.7, -0.1, 1.15, [[-3.6, `step ${k} of ${BB.steps}`], [-1.6, ((k) => `${k} one${k === 1 ? '' : 's'}`)(c.cells.filter((x) => x === 1).length), 'gold']], { h: 0.15 }),
    ...proof('fo-pf', SLATE, FL, { h: 0.15, froms: [1, 1, 1, 2, 2, FOLD_SHOTS.length - 1, FOLD_SHOTS.length - 1, FOLD_SHOTS.length - 1], inks: inksFor(l, [0.4, 4.4, 8.4, 12.4, 16.4], [1, 1, 1, 2, 2, 3, 3, 4]) }),
  ];
}, (l) => [
  lab('two', 'two-way tape', [cellX(-3, { ...RIG, ...FT }) - 0.5, GROUND + 2.0, 0.4], { tone: 'light', size: 'xs', alpha: win(l, 1.0, 1.6, 7.8, 8.2) }),
  lab('one', 'folded: one-way, two tracks', [-1.5, GROUND + 0.4, 0.6], { tone: 'light', size: 'xs', alpha: win(l, 5.0, 5.6, 7.8, 8.2) }),
]);
/** The folded tape: a smaller two-track strip low on the left (cells 0..3). */
function twoTrackAt(id, tapes, heads) {
  const cell = 0.42; const y = GROUND + 0.62; const z = 0.55; const h = 0.62; const x0 = FB.x0 - cell / 2; const x1 = FB.x0 + FB.hi * cell + cell / 2;
  const rules = range(FB.hi + 2).map((k) => [[x0 + k * cell, y - h / 2 + 0.02, z + 0.071], [x0 + k * cell, y + h / 2 - 0.02, z + 0.071]]);
  return [
    { id: `${id}-paper`, kind: 'slab', material: 'stone', channel: 1, tint: PAPER, pos: [(x0 + x1) / 2, y, z], size: [x1 - x0, h, 0.03], g: 120, k: 0.9, float: 'the folded tape held on its stand', },
    { id: `${id}-stand`, kind: 'bar', material: 'wood', channel: 1, a: [x0 - 0.05, GROUND, z], b: [x0 - 0.05, y + h / 2, z], thick: 0.05, g: 14 },
    { id: `${id}-ink`, kind: 'tubes', material: 'iron', channel: 1, tint: '#1e1a16', straight: true, paths: rules, thick: 0.01, g: 40, float: 'ruled lines on the tape' },
    { id: `${id}-track`, kind: 'tubes', material: 'thread', channel: 1, tint: '#d8cfb8', straight: true, paths: [[[x0, y, z + 0.072], [x1, y, z + 0.072]]], thick: 0.014, g: 30, float: 'a thread dividing the two tracks' },
    ...[0, 1].flatMap((tr) => range(FB.hi + 1).map((i) => { const t = tapes[tr].get(i); const at = heads[tr] === i; return t || at ? txt(`${id}-t${tr}c${i}`, t || '·', [FB.x0 + i * cell, y + (tr ? -0.15 : 0.15), z + 0.09], { h: 0.2, ink: at ? 'gold' : 'chalk' }) : null; }).filter(Boolean)),
  ];
}

// ================================================ counters ===============================================================
export const AB = Object.freeze({ x: -3.0, y: GROUND + 0.62, z: 0.6 });
const RIG_C = { x0: -3.4, lo: -1, hi: 7, y: GROUND + 1.75, z: -0.3 };
const CL = ['ops: add 1, take 1, test 0', 'left of head → one number', 'head and right → another', 'move right:', '  left := 2·left + digit', '  right := right ÷ 2', `${ADD.configs.length} of ${ADD.configs.length} read back`, 'two counters: exponential'];
const counters = set('ct', (l) => {
  const k = shotAt(l, COUNT_SHOTS); const c = ADD.configs[k]; const n = COUNT_TAPES[k];
  return [
    floor('ct-floor'),
    ...tape('ctt', (i) => G.cells(c, i, 1, 0)[0], c.head, { rig: RIG_C, mist: false }),
    ...head('cth', c.head, gearTurn(k), { rig: { ...RIG, ...RIG_C } }),
    ...abacus('cta', AB.x, AB.y, AB.z, [n.left.toString(2), n.right.toString(2)]),
    ...range(ABACUS.n).map((q) => txt(`cta-p${q}`, String(2 ** (ABACUS.n - 1 - q)), [abacusDigitX(AB.x, q), AB.y + 0.75, AB.z + 0.05], { h: 0.13, ink: 'chalk' })),
    ...[n.left, n.right].map((v, r) => txt(`cta-v${r}`, `= ${v}`, [AB.x + 1.65, abacusRodY(AB.y, r) - 0.05, AB.z + 0.05], { h: 0.17, align: 'left', ink: 'gold' })),
    ...kerb('ctk', -4.75, -0.3, 1.25, [[-3.9, `left ${n.left}`, 'gold'], [-2.1, `right ${n.right}`, 'gold'], [-0.95, `step ${k}`]], { h: 0.15 }),
    ...proof('ct-pf', SLATE, CL, { h: 0.15, froms: [0, 1, 1, 2, 2, 2, COUNT_SHOTS.length - 1, COUNT_SHOTS.length - 1], inks: inksFor(l, [0.4, 4.4, 8.4, 12.4, 16.4], [0, 1, 1, 2, 2, 2, 3, 4]) }),
  ];
});

// ================================================ speed ==================================================================
const frac = ([a, b]) => `${a}/${b}`;
const SPL = ['step k takes 2⁻ᵏ s:', ...ZENO.slice(0, 3).map((z) => `  ${z.k} steps: ${frac(z.t)} s`), `  ${ZENO.at(-1).k} steps: 1 − 2⁻³⁰ s`, 'hypercomputer: no physics', 'quantum: same functions'];
const speed = set('sd', (l) => {
  const k = shotAt(l, tt); const done = [0.15, 0.5, 0.95, 0.95][k];
  return [
    floor('sd-floor'),
    ...glassTimer('sdg', { foot: [-3.6, GROUND, 0.3], height: 1.5, done }).pieces,
    ...loom('sdl', -1.6, -0.1, 0, WEFT, { from: 2, alpha: 0.3 }),
    ...kerb('sdk', -4.6, -0.6, 1.0, [[-3.6, 'each step: half the last'], [-1.6, 'hypercomputer?', 'chalk']], { h: 0.15 }),
    ...proof('sd-pf', SLATE, SPL, { h: 0.15, froms: [1, 1, 1, 1, 1, 2, 3], inks: inksFor(l, tt, [1, 1, 1, 1, 1, 2, 3]) }),
  ];
}, (l) => [
  lab('grey', 'faint: not buildable', [-1.9, GROUND + 0.9, 0.6], { tone: 'light', size: 'xs', alpha: win(l, 9.0, 9.6, 12.0, 12.4) }),
]);

export const SETS = Object.freeze({ looms, tracks, fold, counters, speed });
export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });

export const CAST = Object.freeze([
  part('robustness of the class', 'loom', 'wood', 'looms',
    'two looms weave the same cloth: the two-tape machine and its one-tape simulation reach the same verdict on every word, one in far more steps', 'two wooden looms side by side, warp threads between their beams, woven rows of weft',
    'gf15d1.looms', 'Weaving is physical and approximate; a simulation must match symbol for symbol, and faster is not more: the slow loom weaves no less.'),
  part('a track of the tape', 'thread', 'thread', 'tracks',
    'a thread divides one paper tape into two tracks, each holding one of the two tapes; the gold letters are the heads\' marks', 'a paper tape of two tracks divided by a pale thread, a brass head over the leftmost mark',
    'gf15d1.tracks', 'A thread on paper splits nothing; a cell of the one tape really holds a pair of symbols, a single symbol of a larger alphabet.'),
  part('the folded tape', 'scroll', 'stone', 'fold',
    'the two-way tape folded at cell 0 onto a one-way strip of two tracks: the right half on top, the left half below, reversed', 'an upper two-way tape with its head and a lower folded strip of two tracks on a stand',
    'gf15d1.fold', 'A paper scroll could be cut and folded; the folding here is a change of addresses, and the state must remember which half the head is on.'),
  part('the tape as two numbers', 'abacus', 'wood', 'counters',
    'two rods of beads: the cells left of the head as one binary number, the head and the cells right of it as another; a bead on a place is a binary 1, its place value written above', 'a wooden abacus with two iron rods of beads below the tape',
    'gf15d1.counters', 'An abacus has a fixed number of rods and beads; the two numbers grow without bound, and a register machine with bare counters pays exponentially for them.'),
  part('speed, not power', 'hourglass', 'glass', 'speed',
    'the hourglass runs each step in half the time of the last: thirty steps in under a second, the hypercomputer drawn faint beside it', 'a glass hourglass between turned wooden plates, and a faint outline of a loom',
    'gf15d1.speed', 'Sand in a glass cannot run faster without end; that is the point: the accelerating machine is a notion, and no known physics builds one.'),
]);
