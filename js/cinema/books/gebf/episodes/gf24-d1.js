/**
 * Deep dive gf24d1 of the GEB foundations (book gebf), "Machines made of collisions" (plan section 4, gf24 dive 1; coverage/s6.json
 * scene `gates`): a marble run of our own on an upright wooden board, where two marbles that meet at a crossing are both lost (as
 * glider streams annihilate in Life), so a steady clock turns a stream into NOT and a crossing into AND; rule 110 and its repeating
 * background, found by our own search; a ring of lanterns that must repeat; and a loom that reads and copies its own description.
 * Every truth table, row, cycle and share is computed (./gf24-values.js, js/core/gebf/gf24-cinema.js, life.js).
 */
import { makeDive, indexOf, part } from '../../../dive-kit.js';
import { A as Anchor, G as Group } from '../palettes/kit.js';
import { set, lab, win, floor, GROUND, clamp01, range, AMBER, SMOKE, TAP, SIGN_Y, raised, tapestry, pebbles, pebbleAt, LF } from './gf24-kit.js';
import { keyed, T6, T5, beats as B, fr, staged, UP } from './gf24-play.js';
import { shotAt, slateAt } from './gf24-sets.js';
import { posted } from './gf23-sets.js';
import { loom } from './gf15-kit.js';
import { turnSets } from './gf17.js';
import * as V from './gf24-values.js';
import { PROOFS as ALL } from './gf24-rigor.js';

export const MARK = Object.freeze({ gates: 'ttttft', rule110: 'ttttf', ring: 'tftttt', loom: 'tttftt' });
export const PAT = Object.freeze(Object.fromEntries(Object.entries(MARK).map(([k, m]) => [k, m.replace(/t/g, 'o').replace(/f/g, 'w')])));
export const PH = Object.freeze({ run: fr([-2.4, -0.05, -0.4], 4.8), board: fr([-2.45, -0.05, -0.3], 5.4), ring: fr([-2.4, 0.3, -0.3], 4.4), loom: fr([-2.25, -0.45, -0.2], 5.0) });
const stage = (o, look, w, ph) => staged(o, PAT[o.id], MARK[o.id], [look, w, ph, UP]);
export const PLAY = Object.freeze(keyed({
  id: 'gf24d1',
  title: 'Machines made of collisions',
  scenes: [
    {
      ...stage({
        id: 'gates', dur: 24, title: 'A marble run of gates',
        beats: B(T6, [
          { say: 'To compute, build signals, wires, gates and a memory from the system\'s own parts.', concept: 'universality' },
          'In our marble run, a marble is 1 and a gap is 0.',
          'Where two streams cross, two marbles that meet are both lost.',
          'Cross a stream with a steady clock: the clock\'s survivors are NOT the stream.',
          'NOT b crossing a leaves a AND b; with NOT, every logic circuit follows.',
          'Stated: in Life, glider streams cross the same way; a gun is the clock.',
        ]),
      }, [-2.4, 0.05, -0.6], 6.8, PH.run),
      model: 'our own marble run, not a Life pattern',
    },
    stage({
      id: 'rule110', dur: 20, title: 'Rule 110 and its background',
      beats: B(T5, [
        `Rule 110, ${V.BITS110}: two states, a window of three.`,
        'Stated: Cook proved it universal, published in Complex Systems, 2004.',
        `Our search finds its background: ${V.ETHER_ROW}, back every 7 steps.`,
        'His construction needs that background repeated forever; only a finite part is program.',
        'So whether such a pattern ever reaches a given state is undecidable.',
      ]),
    }, [-2.45, 0.02, -0.5], 6.8, PH.board),
    stage({
      id: 'ring', dur: 24, title: 'A ring that must repeat',
      beats: B(T6, [
        'A ring of n lanterns has only 2ⁿ states, so it must repeat.',
        'Pigeonhole: within 2ⁿ steps a state comes back, and then all repeats.',
        `Rule 90, a ring of 11, one lantern lit: it repeats every ${V.RING[6].cycle} steps.`,
        'Under rule 90, all 256 starts of a ring of 8 go dark.',
        'A bounded grid is not universal: it must repeat.',
        'Universality needs unbounded room, like a Turing machine\'s tape.',
      ]),
    }, [-2.4, 0.27, -0.3], 7.6, PH.ring),
    stage({
      id: 'loom', dur: 24, title: 'A loom that weaves its own card',
      beats: B(T6, [
        'Von Neumann asked: can a machine build a copy of itself?',
        'Stated: his 29-state automaton reads a tape and builds what it describes.',
        'The tape is used twice: read as instructions, and copied as it is.',
        'Read only, the child has no tape; copied only, nothing is built.',
        'Stated: Langton\'s loop (1984), 8 states, copies itself and builds nothing else.',
        'Next: DNA too is both read and copied (episode 26).',
      ]),
    }, [-2.3, -0.35, -0.3], 6.4, PH.loom),
  ],
}));
export const INDEX = indexOf(PLAY);
export const CREDIT = Object.freeze({
  text: 'Standard mathematics in our own words: universality from signals, wires, gates and memory; rule 110 and the background its proof needs; finite rings must cycle; self-reproduction by a description used twice; read before the design: F. Berto and J. Tagliabue, "Cellular Automata", Stanford Encyclopedia of Philosophy (von Neumann\'s 29-state automaton, the first discrete parallel model shown universal; Wolfram\'s conjecture and Cook\'s proof for rule 110); Wikipedia, "Rule 110" (Cook presented the proof in 1998 and published it in Complex Systems in 2004; it emulates a cyclic tag system with gliders on a background 14 cells wide repeating every 7 steps), "Von Neumann universal constructor" (constructor, copier and controller; the tape read as instructions and copied for the offspring; first implemented by Nobili and Pesavento, 1995) and "Langton\'s loops" (1984, 8 states, universality given up, the genome read six times, 86 cells, period 151); on how the thing shown is built: Wikipedia, "Digi-Comp II" (Godfrey, 1965: marbles rolled down an inclined board of guides, plastic cams as flip-flops that send them one way or the other)',
  href: 'https://en.wikipedia.org/wiki/Rule_110',
  note: 'No text or figure of Gödel, Escher, Bach is reproduced. The marble run is our own model of colliding streams, not a Life pattern; its truth tables are computed. The rule 110 background is found by our own search over every row of a ring of 14; Cook\'s theorem, von Neumann\'s and Langton\'s constructions are stated with their sources. The ring cycles are our own computation; that a finite ring must cycle is proved on paper by the pigeonhole principle.',
});
export const ANCHORS = Group('Workshop', Anchor('marble', 'a stone ball rolled as a signal'));
export const CAST = Object.freeze([
  part('signals and gates', 'marble run', 'stone', 'gates',
    'a stone marble is a 1 rolling down its groove; two that meet at the crossing drop out together', 'stone marbles rolling in brass grooves on an upright wooden board, a catch tray under the crossing',
    'gf24d1.gates', 'Marbles collide because we built the crossing; Life\'s gliders annihilate only at the right phase and offset, found by search.'),
  part('a background that repeats', 'pebble', 'stone', 'rule110',
    'gold pebbles on the board are rule 110\'s cells, and the repeating band is the background its proof stands on', 'gold pebbles in a dark board: rule 110 from one cell, and fourteen cells of background repeating',
    'gf24d1.rule110', 'A board shows a few dozen rows; the proof needs the background repeated without end in both directions.'),
  part('a bounded grid', 'lantern', 'fire', 'ring',
    'a ring of lanterns has finitely many ways to be lit, so its nights come round again', 'glass lanterns on an upright brass ring on a stone post',
    'gf24d1.ring', 'A real ring of lanterns can be relit by hand; the automaton has no hand, only the rule, so it must cycle.'),
  part('self-reproduction', 'loom', 'thread', 'loom',
    'a loom weaves what its card describes and punches a copy of the card for the loom it builds', 'a wooden loom with thread warp, its punched tape on the table, a second loom and a copied tape',
    'gf24d1.loom', 'A loom needs a weaver and a supply of thread; the automaton builds from its own cells with no metabolism and no evolution.'),
]);
export const PROOFS = Object.freeze({ 'gf24d1.gates': ALL['gf24d1.gates'], 'gf24d1.rule110': ALL['gf24d1.rule110'], 'gf24d1.ring': ALL['gf24d1.ring'], 'gf24d1.loom': ALL['gf24d1.loom'] });

// ================================================ gates ===================================================================
export const RUN = Object.freeze({ x: -2.4, y: GROUND + 1.4, z: -0.6, w: 4.2, h: 2.3 });
const FACE = RUN.z + 0.04 + 0.05;
const GZ = FACE + 0.04; const MZ = FACE + 0.12; const MR = 0.09;
export const CLOCK = Object.freeze([[-4.0, 0.3], [-0.8, -1.2]]); export const INPUT = Object.freeze([[-0.8, 0.3], [-4.0, -1.2]]);
export const CROSS = Object.freeze([(CLOCK[0][0] + CLOCK[1][0]) / 2, (CLOCK[0][1] + CLOCK[1][1]) / 2]);
const along = ([a, b], u) => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, MZ];
/** The catch tray fixed to the board under the crossing. */
export const TRAY_Y = CROSS[1] - 0.6;
export const TICK0 = 8.6; export const TICK = 1.3;
/**
 * The runs of marbles, one per caption that speaks of them: [start, seconds per tick, clock-groove bits, stream-groove bits].
 * Captions 2-3 (8.4-16.4 s): the steady clock against the stream; caption 4 (16.4-20.4): NOT b in the clock groove against a;
 * caption 5 (20.4-): the clock and the stream again. Every tick carries at least one marble, so the board is never empty.
 */
export const RUNS = Object.freeze([
  Object.freeze({ t0: TICK0, dt: TICK, top: Object.freeze(V.STREAM.map(() => 1)), side: V.STREAM }),
  Object.freeze({ t0: 16.6, dt: 0.95, top: V.AND_NB, side: V.AND_A }),
  Object.freeze({ t0: 20.4, dt: 0.65, top: Object.freeze([1, 1, 1, 1]), side: Object.freeze([1, 0, 1, 0]) }),
]);
const runAt = (l) => RUNS.find((r) => l >= r.t0 && l < r.t0 + r.dt * r.top.length);
/** The marbles at local time l: tick k sends the clock groove's bit and the stream groove's bit; where both come they stop short of the crossing and fall into the tray. */
export function marblesAt(l) {
  const r = runAt(l); if (!r) return [];
  const k = Math.floor((l - r.t0) / r.dt); const u = (l - r.t0 - k * r.dt) / r.dt; const both = r.top[k] === 1 && r.side[k] === 1;
  const fall = (path) => { if (!both || u < 0.45) return along(path, Math.min(u, both ? 0.45 : 1)); const p = along(path, 0.45); const v = clamp01((u - 0.45) / 0.55); return [p[0], p[1] + (TRAY_Y + 0.12 - p[1]) * v * v, p[2]]; };
  return [...(r.top[k] ? [{ id: 'gtc', at: fall(CLOCK) }] : []), ...(r.side[k] ? [{ id: 'gti', at: fall(INPUT) }] : [])];
}
/** The bits read so far at the bottom of each groove (a lone marble arrives there). */
export const outSoFar = (l) => { const k = Math.floor((l - TICK0) / TICK); const done = Math.max(0, Math.min(V.STREAM.length, k + ((l - TICK0 - k * TICK) / TICK >= 0.95 ? 1 : 0))); return V.NOTS.slice(0, done); };
const groove = (id, [a, b]) => ({ id: `${id}-groove`, kind: 'tubes', material: 'brass', channel: 1, straight: true, paths: [[[a[0], a[1], GZ], [b[0], b[1], GZ]]], thick: 0.03, g: 50, float: 'a groove fixed to the board' });
const runBoard = (id) => [
  { id: `${id}-board`, kind: 'slab', material: 'wood', channel: 1, pos: [RUN.x, RUN.y, RUN.z], size: [RUN.w, RUN.h, 0.08], g: 120, float: 'a board on its legs' },
  ...[-1, 1].map((k) => ({ id: `${id}-leg${k < 0 ? 'L' : 'R'}`, kind: 'bar', material: 'wood', channel: 1, a: [RUN.x + k * RUN.w * 0.4, RUN.y - RUN.h / 2, RUN.z - 0.05], b: [RUN.x + k * RUN.w * 0.44, GROUND, RUN.z - 0.35], thick: 0.05, g: 16 })),
  groove(`${id}c`, CLOCK), groove(`${id}i`, INPUT),
  { id: `${id}-tray`, kind: 'slab', material: 'brass', channel: 1, pos: [CROSS[0], TRAY_Y, (FACE + MZ) / 2 + 0.01], size: [0.62, 0.05, 0.26], g: 30, float: 'a tray fixed to the board under the crossing' },
];
const GATE_WORDS = ['a b  crossing  NOT b  a AND b', ...V.GATE_ROWS.map((r) => `${r.a} ${r.b}    ${r.a & (1 - r.b)} ${r.b & (1 - r.a)}       ${r.nb}       ${r.and}`)];
const gatesSet = set('gt', (l) => { const k = shotAt(l);
  const ms = k >= 2 ? marblesAt(l) : k === 1 ? [{ id: 'gtc', at: along(CLOCK, 0.15) }] : [];
  return [
    floor('gt-floor'), ...runBoard('gtr'),
    ...ms.map((m) => ({ id: `${m.id}-marble`, kind: 'spheres', material: 'stone', channel: 2, tint: '#c9c2b6', points: [m.at], radius: MR, g: 40, float: 'a marble rolling in its groove or falling' })),
    ...(k === 3 ? raised('gtn', -2.4, [`stream:    ${V.STREAM.join(' ')}`, `clock out: ${outSoFar(l).join(' ').padEnd(11, ' ')}`], { y: RUN.y + RUN.h / 2 + 0.65, z: RUN.z - 0.3, h: 0.17, inks: ['chalk', 'gold'] }) : []),
    ...slateAt('gt', GATE_WORDS, l, T6, [4, 4, 4, 4, 4], [4, 4, 4, 4, 4]),
  ];
}, (l) => { const k = shotAt(l); return [
  lab('ck', k === 4 ? 'NOT b' : 'clock: a marble every tick', [CLOCK[0][0] + 0.75, CLOCK[0][1] + 0.3, MZ], { tone: 'gold', size: 'xs', alpha: k >= 1 ? 1 : 0 }),
  lab('in', k === 4 ? 'a' : 'stream', [INPUT[0][0] - 0.1, INPUT[0][1] + 0.3, MZ], { tone: 'light', size: 'xs', alpha: k >= 2 ? 1 : 0 }),
  lab('lost', 'met: both lost', [CROSS[0] + 1.15, CROSS[1] + 0.05, MZ], { tone: 'ember', size: 'xs', alpha: k >= 2 ? 1 : 0 }),
  lab('out', k === 4 ? 'a alone: a AND b' : 'clock alone: NOT stream', [CROSS[0] - 1.15, CROSS[1] + 0.05, MZ], { tone: 'gold', size: 'xs', alpha: k >= 3 && k <= 4 ? 1 : 0 }),
  lab('brk', 'we built this crossing; Life\'s must be found', [RUN.x, RUN.y + RUN.h / 2 + 0.2, RUN.z], { tone: 'ember', size: 'xs', alpha: k === 3 || k === 5 ? 1 : 0 }),
]; });

// ================================================ rule110 =================================================================
const FP = 0.062; const EP = 0.075; const FX = TAP.x - 1.1; const EX = TAP.x + 1.1; const PY = TAP.y + 0.6;
const ETHER_ROWS = (() => { const n = 14; let r = V.ETHER_ROW.split('').map(Number); const out = []; for (let t = 0; t < 15; t += 1) { out.push([...r, ...r]); r = r.map((c, i) => V.L.ringStep(r, 110)[i]); } return out; })();
export { ETHER_ROWS };
const R110_LINES = ['p(M) reaches state s exactly', '  when machine M halts;', 'a decider for "reaches s"', '  would decide halting'];
const rule110Set = set('rx', (l) => { const k = shotAt(l, T5);
  return [
    floor('rx-floor'), ...tapestry('rxt'),
    ...pebbles('rxp', V.R110, k === 0 ? Math.min(16, Math.max(0, Math.floor((l - 0.9) / 0.18))) : 16, { at: (t, i) => pebbleAt(t, i, FP, FX, PY, TAP.mid), r: 0.03 }),
    ...(k >= 2 ? pebbles('rxe', ETHER_ROWS, 14, { at: (t, i) => pebbleAt(t, i, EP, EX, PY, 13.5), r: 0.033, tint: '#c98a2c' }) : []),
    ...(k === 1 ? raised('rxc', -2.45, ['Stated: Cook, rule 110 universal', '(Complex Systems, 2004)'], { y: SIGN_Y, z: TAP.z - 0.25, h: 0.17, inks: ['gold', 'chalk'] }) : []),
    ...(k === 2 ? raised('rxs', -2.45, [`our search, all rows of a ring of 14:`, `${V.ETHER_ROW} and its turns, period 7`], { y: SIGN_Y, z: TAP.z - 0.25, h: 0.17, inks: ['chalk', 'gold'] }) : []),
    ...slateAt('rx', R110_LINES, l, T5, [4, 4, 4, 4], [4, 4, 4, 4]),
  ];
}, (l) => { const k = shotAt(l, T5); return [
  lab('fn', 'rule 110', [FX, TAP.y + TAP.h / 2 - 0.14, TAP.z + 0.1], { tone: 'light', size: 'xs' }),
  lab('et', 'its background', [EX, TAP.y + TAP.h / 2 - 0.14, TAP.z + 0.1], { tone: 'gold', size: 'xs', alpha: k >= 2 ? 1 : 0 }),
  lab('brk', 'a board holds rows; the proof needs them forever', [TAP.x, TAP.y + TAP.h / 2 + 0.5, TAP.z], { tone: 'ember', size: 'xs', alpha: k === 3 ? 1 : 0 }),
]; });

// ================================================ ring ====================================================================
export const RG = Object.freeze({ x: -2.4, y: 0.05, z: -0.3, R: 1.0, r: 0.13 });
const lampAt = (i, n) => { const a = Math.PI / 2 - (2 * Math.PI * i) / n; return [RG.x + RG.R * Math.cos(a), RG.y + RG.R * Math.sin(a), RG.z + 0.08]; };
function ringLamps(id, row) {
  const n = row.length; const lit = []; const dark = []; row.forEach((c, i) => (c ? lit : dark).push(lampAt(i, n)));
  return [
    { id: `${id}-hoop`, kind: 'ring', material: 'brass', channel: 1, pos: [RG.x, RG.y, RG.z], radius: RG.R, thick: 0.035, g: 80, float: 'a hoop fixed on its post' },
    { id: `${id}-post`, kind: 'bar', material: 'stone', channel: 1, tint: '#5a5550', a: [RG.x, GROUND, RG.z - 0.08], b: [RG.x, RG.y - RG.R - 0.02, RG.z - 0.08], thick: 0.07, g: 30 },
    ...(lit.length ? [{ id: `${id}-lit`, kind: 'spheres', material: 'glass', channel: 2, tint: AMBER, points: lit, radius: RG.r, g: 50 * lit.length, float: 'globes hung on the hoop' }, { id: `${id}-flame`, kind: 'cloud', material: 'fire', body: false, g: 50 * lit.length, k: 1.4, points: (j) => { const c = lit[j % lit.length]; const u = (j * 0.618034) % 1; const a = j * 2.4; return [c[0] + 0.035 * Math.cos(a) * (1 - u), c[1] - 0.06 + 0.12 * u, c[2] + 0.035 * Math.sin(a) * (1 - u)]; } }] : []),
    ...(dark.length ? [{ id: `${id}-dark`, kind: 'spheres', material: 'glass', channel: 2, tint: SMOKE, points: dark, radius: RG.r, g: 30 * dark.length, float: 'globes hung on the hoop' }] : []),
  ];
}
/** The ring shown at local time l: 11 lanterns stepping (captions 0-2, 4-5), the 8-ring going dark (caption 3). */
export const ringRowAt = (l) => { const k = shotAt(l); if (k === 3) return V.RING8[Math.min(V.RING8.length - 1, Math.max(0, Math.floor((l - 13.0) / 0.9)))]; return V.RING11[Math.max(0, Math.floor((l - 1.0) / 0.6)) % 32]; };
const RING_LINES = ['2ⁿ states; 2ⁿ + 1 rows: two agree', 'same state, same rule: same future', 'so from there the run is a cycle'];
const ringSet = set('rg', (l) => { const k = shotAt(l); const row = ringRowAt(l);
  return [
    floor('rg-floor'), ...ringLamps('rgl', row),
    ...(k === 2 ? raised('rgc', -2.4, ['rule 90, one lit, rings of n:', `n    ${V.RING.map((r) => String(r.n).padStart(2)).join(' ')}`, `cycle ${V.RING.map((r) => String(r.cycle).padStart(2)).join(' ').slice(1)}`], { y: RG.y + RG.R + 0.65, z: RG.z - 0.3, h: 0.16, inks: ['chalk', 'chalk', 'gold'] }) : []),
    ...(k === 3 ? raised('rg8', -2.4, [`ring of 8: all 256 starts`, `go dark (this one at step ${V.RING8_DARK_AT})`], { y: RG.y + RG.R + 0.65, z: RG.z - 0.3, h: 0.17, inks: ['gold', 'chalk'] }) : []),
    ...slateAt('rg', RING_LINES, l, T6, [1, 1, 1], [1, 1, 1]),
  ];
}, (l) => { const k = shotAt(l); const row = ringRowAt(l); return [
  lab('n', `${row.length} lanterns`, [RG.x + RG.R + 0.6, RG.y, RG.z], { tone: 'light', size: 'xs' }),
  lab('brk', 'a bounded grid is not universal: it must repeat', [RG.x, RG.y + RG.R + 0.35, RG.z], { tone: 'ember', size: 'xs', alpha: k >= 4 ? 1 : 0 }),
]; });

// ================================================ loom ====================================================================
export const LOOMS = Object.freeze({ parent: -4.0, child: -1.6, z: -0.4 });
const COLS = ['#a8402a', '#3f6aa8', '#c9a23a'];
const tape = (id, x, holes, o = {}) => { const y = GROUND + 0.55; const z = LOOMS.z; const w = 1.0;
  return [
    { id: `${id}-tape`, kind: 'slab', material: 'wood', channel: 1, tint: '#cdb98c', pos: [x, y, z], size: [w, 0.3, 0.03], g: 40, float: 'a tape held on its stand', ...o },
    { id: `${id}-stand`, kind: 'bar', material: 'iron', channel: 1, tint: '#4a4f57', a: [x, GROUND, z - 0.04], b: [x, y - 0.15, z - 0.04], thick: 0.025, g: 10, ...o },
    { id: `${id}-holes`, kind: 'spheres', material: 'stone', channel: 2, tint: '#1e1b18', points: holes.map((h, i) => [x - w / 2 + 0.12 + i * 0.13, y + (h ? 0.06 : -0.06), z + 0.015 + 0.05 + 0.02]), radius: 0.035, g: 40, float: 'holes punched in the tape', ...o },
  ]; };
const HOLES = [1, 0, 1, 1, 0, 0, 1];
const LOOM_LINES = ['machine M; tape T describing M', 'child = (build T, copy T) = (M, T)', 'read only: (M, no tape): it stops', 'copy only: (no M, T): none built'];
const loomSet = set('lo', (l) => { const k = shotAt(l); const grow = k >= 2 ? clamp01((l - 8.8) / 2.4) : 0;
  return [
    floor('lo-floor'), ...loom('lop', LOOMS.parent, LOOMS.z, 9, COLS), ...tape('lot', LOOMS.parent + 1.2, HOLES),
    ...(k >= 2 ? [...loom('loc', LOOMS.child, LOOMS.z, Math.round(9 * grow), COLS, { alpha: win(l, 8.6, 9.4) }), ...tape('lou', LOOMS.child + 1.2, HOLES, { alpha: win(l, 10.2, 11.0) })] : []),
    ...(k === 1 ? posted('lov', -2.4, ['Stated: von Neumann, 29 states', '(lectures 1949; Burks, 1966)'], { y: GROUND + 2.3, z: -1.3, h: 0.17, inks: ['gold', 'chalk'] }) : []),
    ...(k === 4 ? posted('lol', -2.4, ['Stated: Langton\'s loop, 1984:', '8 states, 86 cells, period 151'], { y: GROUND + 2.3, z: -1.3, h: 0.17, inks: ['gold', 'chalk'] }) : []),
    ...slateAt('lo', LOOM_LINES, l, T6, [3, 3, 3, 3], [3, 3, 3, 3]),
  ];
}, (l) => { const k = shotAt(l); return [
  lab('rd', 'read: woven as the tape says', [LOOMS.parent + 0.5, GROUND + 2.0, LOOMS.z], { tone: 'gold', size: 'xs', alpha: k === 2 ? 1 : 0 }),
  lab('cp', 'copied: the child\'s own tape', [LOOMS.child + 1.2, GROUND + 0.95, LOOMS.z], { tone: 'gold', size: 'xs', alpha: k === 2 ? win(l, 10.6, 11.2) : 0 }),
  lab('brk', 'no metabolism, no evolution: copying is not yet life', [-2.4, GROUND + 2.25, LOOMS.z], { tone: 'ember', size: 'xs', alpha: k === 5 ? 1 : 0 }),
]; });

export const SETS = turnSets(PLAY, { gates: gatesSet, rule110: rule110Set, ring: ringSet, loom: loomSet }, PAT);
export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });
export { LF };
