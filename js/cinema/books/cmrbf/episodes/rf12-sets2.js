/**
 * Film rf12 (book cmrbf): its last six scenes as sets for the shared dive kit (wax, leak, why, meadow, fires, coda), and the
 * hold "Space the fires". The strip's ink and the board's bars are computed filling-in runs (RK4 of the filling-in law on
 * 20 cells, walled, open and with thin wax), read by time; the meadow's fires stand as tall as a computed Gierer-Meinhardt
 * run of 60 cells at the dialled Dy, its stones ring the computed peaks.
 */
import { set, lab, win, floor, txt, TOP, range, plotBoard, bars, curve, baseLine, PB, bP, strip, stripInk, stripX, WS, dropper, meadow, fires,
  fireX, MD, paper, inkSpot, PP } from './rf12-kit.js';
import { createDialHold } from '../../../dial-hold.js';
import { slate, T4, T5 } from './rf07-sets.js';
import { clampT, beatOf, above, T6 } from './rf12-sets.js';
import * as V from './rf12-values.js';

const F = V.fmt;
const SY = 0.045; // board height per unit of signal
const mean = (a, b, S) => S.slice(a, b).reduce((s, v) => s + v, 0) / (b - a);
/** The strip's signal as bars on the board, and chalk lines at the two compartments' means. */
const fillBoard = (id, S, means = true) => [
  ...plotBoard(id), baseLine(`${id}-base`),
  bars(`${id}-bars`, S.map((v) => SY * v), { thick: 0.045 }),
  ...(means ? [curve(`${id}-min`, [[0, SY * mean(0, 10, S)], [0.5, SY * mean(0, 10, S)]], { straight: true, thick: 0.007 }), curve(`${id}-mout`, [[0.5, SY * mean(10, 20, S)], [1, SY * mean(10, 20, S)]], { straight: true, thick: 0.007 })] : []),
];
const INK = 8; // grains per unit of signal on the strip

// ================================================ wax: filling-in within a wall ============================================
const waxSet = set('wx', (l) => {
  const b = beatOf(l, T5); const t = 800 * clampT((l - 1.2) / 14.5, 0, 1) ** 1.5; const S = V.fillAt(V.WALL_RUN, t);
  return [
    floor('wx-floor'), ...strip('wx-s', 1), stripInk('wx-ink', S, INK),
    ...fillBoard('wx', S, b >= 3),
    above('wx-r0', `t = ${F(t, 0)}`, 0),
    above('wx-r1', `in ${F(mean(0, 10, S), 3)}, out ${F(mean(10, 20, S), 3)}`, 1),
    ...slate('wx-pf', l, T5, [[0, 'Sᵢ′ = −DSᵢ + Σ Pᵢⱼ(Sⱼ − Sᵢ) + Xᵢ'], [1, 'Pᵢⱼ = δ/(1 + ε(Zᵢ + Zⱼ))'], [1, 'wall: Pᵢⱼ = 0'], [2, '0 = −DSᵢ + Σ Pᵢⱼ(Sⱼ − Sᵢ) + Xᵢ'], [2, 'pair: Pᵢⱼ(Sⱼ − Sᵢ) + Pⱼᵢ(Sᵢ − Sⱼ) = 0'], [3, 'mean S = ΣX/(DN)'], [4, `inside 2/(0.01 · 10) = ${V.FILL.pred}`], [4, `outside ${V.FILL.predOut}`]], { h: 0.14 }),
  ];
}, (l) => [
  lab('drops', 'ink fed at cells 1 and 10; a pale wash just across the wax', [-3.5, TOP + 0.05, WS.z + 0.75], { tone: 'light', size: 'xs', alpha: win(l, 1.2, 1.8, 3.8, 4.2) }),
  lab('neg', 'below zero: the dark side holds no ink; its bars hang down', [-3.5, TOP + 0.05, WS.z + 0.75], { tone: 'gold', size: 'xs', alpha: win(l, 17.4, 18.0, 20.2, 20.6) }),
]);

// ================================================ leak: the wall scraped away ==============================================
const leakState = (l) => {
  const b = beatOf(l, T5);
  if (b <= 1) { const t = 800 * clampT((l - 0.8) / 7.0, 0, 1) ** 1.5; return { wax: 0, S: V.fillAt(V.OPEN_RUN, t), say: 'wax scraped away' }; }
  if (b === 2) { const t = 800 * clampT((l - 8.8) / 3.4, 0, 1) ** 1.5; return { wax: 0.35, S: V.fillAt(V.LEAK_RUN, t), say: 'thin wax, ε = 100' }; }
  if (b === 3) return { wax: 1, S: V.LINES.walled, say: 'the full wall again' };
  return { wax: 0.35, S: V.LINES.leaky, say: 'thin wax, ε = 100' };
};
const leakSet = set('lk', (l) => {
  const m = leakState(l);
  return [
    floor('lk-floor'), ...strip('lk-s', m.wax), stripInk('lk-ink', m.S, INK),
    ...fillBoard('lk', m.S),
    above('lk-r0', m.say, 0),
    above('lk-r1', `in ${F(mean(0, 10, m.S), 3)}, out ${F(mean(10, 20, m.S), 3)}`, 1),
    ...slate('lk-pf', l, T5, [[0, `open: ${V.FILL.open0} … ${V.FILL.open9}`], [0, `inside mean ${V.FILL.openIn}`], [1, `outside ${V.FILL.openOut};  all: 1.5/0.2 = ${V.FILL.global}`], [2, `thin wax: inside ${V.FILL.leakIn}`], [3, 'reach √(δ/D) = √(1/0.01) = 10'], [3, `walled: ${V.FILL.inMin} … ${V.FILL.inMax}`], [4, 'faint edge: colour bleeds']], { h: 0.14 }),
  ];
}, (l) => [
  lab('wash', 'the bright side drains into the dark: no edge is left', [-3.5, TOP + 0.05, WS.z + 0.75], { tone: 'gold', size: 'xs', alpha: win(l, 5.2, 5.8, 8.0, 8.4) }),
  // under thin wax the boundary signal narrows the last inside cell's links on both sides, so its bar stands tallest: say so beside it
  ...(leakState(l).wax === 0.35 ? [lab('edge', 'the boundary cell itself: its links are narrowed', bP(9.5 / 20, SY * leakState(l).S[9] + 0.18, 1, 0.1), { tone: 'light', size: 'xs', alpha: win(l, 9.6, 10.2, 12.2, 12.6) })] : []),
]);

// ================================================ why: rebuild the inside =================================================
const dropAt = (l, x, k) => { const u = ((l * 0.9 + k * 0.45) % 1); return [x, WS.y + 0.5 - 0.48 * u * u, WS.z]; };
const whySet = set('wy', (l) => {
  const b = beatOf(l, T5); const S = V.LINES.walled; const edge = b <= 1;
  return [
    floor('wy-floor'), ...strip('wy-s', 1), stripInk('wy-ink', S, INK),
    ...dropper('wy-d0', stripX(0), WS.z, { lift: 0.5 }), ...dropper('wy-d9', stripX(9), WS.z, { lift: 0.5 }),
    { id: 'wy-drips', float: 'ink drops falling from the droppers', kind: 'spheres', material: 'water', channel: 3, tint: '#3c4fd0', points: [dropAt(l, stripX(0), 0), dropAt(l, stripX(9), 1)], radius: 0.02, g: 10 },
    ...fillBoard('wy', S, !edge),
    ...(edge ? [bars('wy-edge', S.map((v, i) => (i === 0 || i === 9 ? 0.6 : i === 10 ? -0.3 : 0)), { material: 'thread', tint: '#e0b04a', thick: 0.02, g: 40 })] : []),
    above('wy-r0', edge ? 'gold: what edge cells report' : 'brass: the surface rebuilt', 0),
    above('wy-r1', b >= 4 ? 'D = 0: 0 = ΣX, else no rest' : `in ${V.FILL.inMean}, out ${V.FILL.outMean}`, 1),
    ...slate('wy-pf', l, T5, [[0, 'edge cells: contrast only'], [0, 'light × reflectance: ratios'], [1, 'X at edges → S inside'], [2, 'objection: a label, not a map'], [3, 'centre answers later than edge'], [3, '(Huang and Paradiso, 2008)'], [4, 'D = 0:  0 = ΣX  or no rest']], { h: 0.14 }),
  ];
}, (l) => [
  lab('drip', 'droppers keep feeding: the tint is a balance, not a stain', [-3.5, TOP + 0.05, WS.z + 0.75], { tone: 'gold', size: 'xs', alpha: win(l, 5.2, 5.8, 8.0, 8.4) }),
  lab('debate', 'the strength of this evidence is debated', [-3.5, TOP + 0.05, WS.z + 0.75], { tone: 'light', size: 'xs', alpha: win(l, 13.2, 13.8, 16.0, 16.4) }),
]);

// ================================================ meadow: the bridge ======================================================
const meadowSet = set('md', (l) => {
  const h = V.holdAt(20); const grow = clampT((l - 12.8) / 3.5, 0, 1);
  const x = h.x.map((v) => 2 + (v - 2) * grow); const pk = grow > 0.8 ? h.peaks : [];
  return [
    floor('md-floor'), ...strip('md-s', 1), stripInk('md-ink', V.LINES.walled, INK),
    ...meadow('md-m', 1, -1.0), ...fires('md-f', x, h.y.map((v) => 2 + (v - 2) * grow), pk, { dz: -1.0, lo: 2, flat: grow < 0.02 }),
    txt('md-a', 'smooths, held by walls', [-5.35, TOP + 0.05, WS.z + 0.6], { h: 0.15, ink: 'gold', align: 'left' }),
    txt('md-b', 'or patterns, by a faster smoke', [-5.35, TOP + 1.3, -1.0], { h: 0.15, ink: 'gold', align: 'left', alpha: grow }),
    ...slate('md-pf', l, T6, [[0, 'spreading smooths; walls contain'], [1, 'pattern = Σ modes'], [2, 'rate grows as k²'], [3, 'reaction + diffusion'], [4, 'fast inhibitor: Turing'], [5, 'dive one: modes and decay'], [5, 'dive two: patterns from spreading']], { h: 0.15 }),
  ];
});

// ================================================ fires: the hold ==========================================================
export const START = Object.freeze({ dy: 8 });
export const DIALS = Object.freeze([Object.freeze({ id: 'dy', label: 'smoke\'s spread Dy', min: 6, max: 30, step: 1 })]);
const readDy = (s) => { const d = DIALS[0]; return Math.min(d.max, Math.max(d.min, Math.round(s.dy ?? START.dy))); };
/** The run at the dialled Dy: its amplitude, whether a pattern stands, its peaks. */
export const readings = (state) => { const dy = readDy(state); const h = V.holdAt(dy); return { dy, ...h, below: dy < Number(V.CRIT.dy4) }; };
/** What the viewer has done so far (pure: the next record from the last and the new state). */
export function advance(seen, state) {
  const m = readings(state); const s = { flat: false, pattern: false, five: false, ...seen };
  if (m.below && !m.pattern) s.flat = true;
  if (s.flat && !m.below && m.pattern) s.pattern = true;
  if (s.pattern && m.count === 5) s.five = true;
  return s;
}
/** The goal: see the even meadow below the threshold, a pattern above it, then exactly five fires. */
export function judge(state, seen = {}) {
  const m = readings(state); const s = advance(seen, state);
  if (!s.flat) return { won: false, say: `Dy = ${m.dy}: ${m.pattern ? `${m.count} fires` : 'even burning'}. Turn Dy below the threshold first.` };
  if (!s.pattern) return { won: false, say: `Dy = ${m.dy}: the meadow burns evenly (amplitude ${m.amplitude.toExponential(1)}). Raise Dy past the threshold.` };
  if (!s.five) return { won: false, say: `Dy = ${m.dy}: ${m.count} fires stand. Set Dy so that exactly five stand.` };
  return { won: true, say: `Done: even below ${V.CRIT.dy}, spaced above it, and five fires at Dy = ${m.dy}.` };
}
export const readout = (state) => { const m = readings(state); return `Dy = ${m.dy}: ${m.pattern ? `${m.count} fires, amplitude ${F(m.amplitude, 2)}` : `even, amplitude ${m.amplitude.toExponential(1)}`} after 600 time units.`; };
/** The dial panel; it carries what the viewer has done. */
export function createHold(host, opts) {
  let seen = {};
  const panel = createDialHold(host, { ...opts, hold: { ...opts.hold, judge: (s) => { seen = advance(seen, s); return judge(s, seen); }, readout } });
  const open = panel.open; return { ...panel, open() { seen = {}; open(); } };
}
/** The parts the dial moves: the fires and smoke, the stones round the peaks, the profile on the board. */
export function holdLayout(state) {
  const m = readings(state); const x = Array.from(m.x); const y = Array.from(m.y);
  return [
    floor('fs-floor'), ...meadow('fs-m'), ...fires('fs-f', x, y, m.peaks, { lo: 2, flat: !m.pattern }),
    ...plotBoard('fs'), baseLine('fs-base'),
    curve('fs-x', x.map((v, i) => [(i + 0.5) / x.length, 0.25 * v]), { material: 'brass', thick: 0.012 }),
    curve('fs-y', y.map((v, i) => [(i + 0.5) / y.length, 0.25 * v]), { thick: 0.007 }),
    above('fs-t0', `Dy = ${m.dy}  (threshold ${V.CRIT.dy})`, 0, { y: TOP + 1.5 }),
    above('fs-t1', m.pattern ? `${m.count} fires stand` : 'the meadow burns evenly', 1, { y: TOP + 1.5 }),
  ];
}
const firesSet = set('fs', () => holdLayout(START), (l) => [
  lab('brass', 'brass: activator (fire); chalk: inhibitor (smoke)', [PB.x0 + 1.0, TOP + 2.45, 0.1], { tone: 'light', size: 'xs', alpha: win(l, 4.6, 5.2, 8.0, 8.4) }),
]);

// ================================================ coda =====================================================================
const codaSet = set('cd', (l) => [
  floor('cd-floor'), ...paper('cd-p'), ...inkSpot('cd-ink', PP.cx, PP.cz, 0.12 * Math.sqrt(2 * (4 + l))),
  above('cd-r0', 'spreads, fades, keeps its total', 0, { y: TOP + 1.6 }),
]);
void range; void T4; void fireX; void MD;

export const SETS2 = { wax: waxSet, leak: leakSet, why: whySet, meadow: meadowSet, fires: firesSet, coda: codaSet };
