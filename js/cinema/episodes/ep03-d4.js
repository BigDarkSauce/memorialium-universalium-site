/**
 * Episode 3, deep dive 4: "Beads that multiply" (plan s1.dv19, docs/rebuild/geb-study/coverage/s1.json; Chapter III,
 * parts A to D, in our words). It branches from the net. A scribe's desk holds the six moves a worker may make, and they
 * build P----- line by line, every line checked against the ledger (erase is never used); an abacus and an empty shelf of
 * non-theorems are refused. The tq-system lays glass beads row by row into a rectangle that is only our reading of a
 * copied string, and unbuilds it top-down. The C-rule raises a rectangle of stone pebbles on each composite cell of a
 * beach, in a plain schedule's order, so 9 waits behind 40 even numbers; the holes are 1 and the primes, not the primes alone.
 */
import { span } from '../../core/cinema/timeline.js';
import { phonedAt } from '../books/cmrb/episodes/c04-parts.js';
import { TRACE5, trace, MOVES, moveUses, tq, tqTheorems, tqDecide, tqUnbuild, tqDerivation, cTheorems, cSchedule, isComposite, isPrime } from '../../core/geb/figure-dives-cinema.js';
import { makeDive, indexOf, part, P, fail, FLOOR } from '../dive-kit.js';
import { balance as scales } from '../../core/cinema/props.js';
import { set, lab, at, cloud } from './ep01-parts.js';
import { frame } from './ep03-parts.js';

const up = (l, a, b) => span(l, a, b);
const down = (l, a, b) => 1 - span(l, a, b);

// ---- scene 1: the desk --------------------------------------------------------------------------------------------------
const DESK_Y = -0.55; const T0 = 9.4; const DT = 1.3;
const stepAt = (l) => Math.min(TRACE5.length - 1, Math.max(0, Math.floor((l - T0) / DT)));
const USES = moveUses(TRACE5);
const TOOL_X = { recognize: -2.3, write: -1.4, copy: -0.5, erase: 0.4, compare: 1.35, 'look up': 2.4 };
const busy = (l, move) => { if (l < T0 || l > T0 + DT * TRACE5.length) return 0; const k = stepAt(l); const u = ((l - T0) / DT) % 1; return TRACE5[k].moves.includes(move) ? Math.sin(Math.PI * Math.min(1, u * 1.2)) : 0; };

// ---- scene 2: tq ----------------------------------------------------------------------------------------------------------
const TQ_Y = -0.9; const BR = 0.13; const GAP = 0.34;
const rows = (y) => Array.from({ length: y }, (_, r) => [0, 1].map((c) => [-0.15 + c * GAP, TQ_Y + BR, -0.6 + r * GAP])).flat();
const DERIV = tqDerivation(2, 3); const UNB = tqUnbuild('--t---q------');
const lineForm = () => { const out = []; let x = -2.0; const push = (n) => { for (let i = 0; i < n; i += 1) { out.push([x, TQ_Y + BR, 0.7]); x += GAP; } }; push(2); x += 0.35; const tX = x - 0.18; push(3); x += 0.35; const qX = x - 0.18; push(6); return { beads: out, tX, qX }; };
const LINE = lineForm();

// ---- scene 3: the beach -----------------------------------------------------------------------------------------------
const SAND_Y = -1.0; const CW = 0.46;
const cellPos = (n) => { const row = Math.floor((n - 1) / 5); const i = (n - 1) % 5; return [-1.4 + i * CW, SAND_Y, -0.95 + row * 0.62]; };
const SCHED = cSchedule(100);
const SEEN = (() => { const first = new Map(); SCHED.forEach((z, i) => { if (z <= 20 && !first.has(z)) first.set(z, i); }); return first; })();
/** When print i of the schedule lands: the evens in view slowly, the evens beyond 20 quickly, then the rest. */
const PRINT_T = (i) => (i < 9 ? 4.0 + i * 0.6 : i < 49 ? 9.4 + (i - 9) * 0.28 : 21.0 + (i - 49) * 0.25);
const factorOf = (z) => { for (let a = 2; a <= z; a += 1) if (z % a === 0) return [a, z / a]; return null; };
const schedFactor = (i) => { let k = 0; for (let a = 2; a * 2 <= 100; a += 1) for (let b = 2; a * b <= 100; b += 1) { if (k === i) return [a, b]; k += 1; } return null; };
const printedBy = (l) => SCHED.filter((_, i) => PRINT_T(i) <= l).length;

export const PLAY = Object.freeze({
  id: 'ep03d4',
  title: 'Beads that multiply',
  scenes: [
    {
      id: 'desk', dur: 36, title: 'The scribe\'s six moves',
      beats: [
        { at: 0.4, say: 'The worker\'s whole toolbox: six moves, and nothing else.' },
        { at: 5.4, say: 'Recognize, write, copy, erase, compare, and look up what is written.' },
        { at: 10.6, say: 'Watch them build P-----, five is prime, one checked line at a time.' },
        { at: 16.2, say: 'Each line follows from the ledger by its rule. Dumb steps, chained.' },
        { at: 21.6, say: 'Erase is never used here; copy is only recognize, then write.' },
        { at: 26.8, say: 'No abacus: a hyphen string may not be counted as a number.' },
        { at: 31.6, say: 'And no shelf of non-theorems: no rule ever writes one.' },
      ],
      camera: phonedAt([at(3, [-1.4, 1.5, 5.0], [0.1, -0.2, 0], 6.4), at(14, [-0.8, 1.2, 4.6], [0.3, -0.1, 0], 6.0), at(24, [0.6, 1.3, 4.8], [0.4, -0.3, 0], 6.2), at(30, [2.6, 0.4, 4.0], [2.9, -1.1, 0.4], 3.8), at(36, [3.4, 0.6, 4.4], [3.6, -1.0, 0], 3.8)], [[0, [0.05, -0.25, 0.25], 5.8], [27.6, [2.75, -1.2, 1.35], 3.4], [32.4, [4.15, -0.85, -0.1], 3.4]]),
      shots: [{ at: 0.4, dur: 3.4, stagger: 0.6, lift: 0.6 }, { at: 26.6, dur: 1.4, lift: 0.4 }, { at: 31.4, dur: 1.2, lift: 0.3 }],
    },
    {
      id: 'tq', dur: 34, title: 'Rows of beads',
      beats: [
        { at: 0.4, say: 'Multiplication by copying: x t y q z, read X times Y is Z.' },
        { at: 5.4, say: 'Axiom: x t - q x. Two times one is two.' },
        { at: 10.4, say: 'Rule: add a hyphen to y, and append a copy of x to z.' },
        { at: 15.4, say: 'Each step lays a row: two by three, a rectangle of six.' },
        { at: 20.4, say: 'Yet the system only copies strings; the rectangle is our reading.' },
        { at: 25.4, say: 'Top-down: strip a copy of x and a hyphen of y, to the axiom.' },
        { at: 30.4, say: 'x is a string; X is a number in our heads.' },
      ],
      camera: phonedAt([at(3, [0, 4.2, 2.6], [0, TQ_Y, -0.1], 4.6), at(16, [0.2, 4.4, 2.4], [0, TQ_Y, -0.2], 4.6), at(22, [-0.3, 2.2, 4.4], [-0.3, TQ_Y, 0.4], 4.8), at(34, [0, 2.6, 4.6], [-0.2, TQ_Y, 0.2], 4.8)], [[0, [0, -0.75, 0.1], 5.0]]),
      shots: [{ at: 0.4, dur: 2.6, stagger: 0.5, lift: 0.6 }, { at: 10.6, dur: 1.4, lift: 0.3 }, { at: 13.0, dur: 1.4, lift: 0.3 }, { at: 19.8, dur: 2.0, stagger: 0.4, lift: 0.5 }],
    },
    {
      id: 'beach', dur: 36, title: 'Composites rise from the sand',
      beats: [
        { at: 0.4, say: 'Add one rule: from x- t y- q z, write C z.' },
        { at: 5.4, say: 'Both factors are at least two, so every C-theorem is composite.' },
        { at: 10.6, say: 'A plain schedule prints 4, 6, 8, 10 and on, while 9 waits.' },
        { at: 16.0, say: 'A skipped number may still come. Waiting proves nothing.' },
        { at: 21.2, say: 'At last 9 and 15 rise. The holes left: 1 and the primes.' },
        { at: 26.4, say: 'The book says primes alone, but C- with one hyphen is a hole too.' },
        { at: 31.4, say: 'Strings like tt-Cqq are junk: another universe, fenced off.' },
      ],
      camera: phonedAt([at(3, [-0.5, 3.4, 3.2], [-0.5, SAND_Y, 0], 3.4), at(15, [-0.7, 3.2, 3.2], [-0.5, SAND_Y + 0.2, 0], 3.4), at(26, [-0.4, 3.4, 3.3], [-0.4, SAND_Y + 0.2, 0], 3.6), at(36, [0.3, 2.8, 3.8], [0.2, SAND_Y + 0.2, 0], 4.4)], [[0, [-0.5, -1.0, 0.1], 3.4], [27.2, [-0.6, -1.0, 0.0], 3.6], [32.2, [1.65, -0.85, -0.25], 2.0]]),
      shots: [{ at: 0.4, dur: 2.8, stagger: 0.5, lift: 0.5 }, { at: 30.8, dur: 1.6, lift: 0.4 }],
    },
  ],
});

const SETS = {
  desk: set('dk', (l) => {
    const lift = (m) => 0.16 * busy(l, m); const k = stepAt(l); const cur = TRACE5[k];
    const shown = l < T0 ? [] : TRACE5.slice(Math.max(0, k - 2), k + 1);
    const out = [
      { id: 'dk-desk-top', kind: 'slab', material: 'stone', channel: 1, tint: '#4a3526', pos: [0, DESK_Y - 0.08, 0], size: [6.0, 0.16, 1.9], g: 300 },
      { id: 'dk-desk-legL', kind: 'bar', material: 'stone', channel: 1, tint: '#3a2a1e', a: [-2.8, DESK_Y - 0.16, 0.8], b: [-2.8, FLOOR, 0.8], thick: 0.08, g: 30 },
      { id: 'dk-desk-legR', kind: 'bar', material: 'stone', channel: 1, tint: '#3a2a1e', a: [2.8, DESK_Y - 0.16, 0.8], b: [2.8, FLOOR, 0.8], thick: 0.08, g: 30 },
      { id: 'dk-desk-legBL', kind: 'bar', material: 'stone', channel: 1, tint: '#3a2a1e', a: [-2.8, DESK_Y - 0.16, -0.8], b: [-2.8, FLOOR, -0.8], thick: 0.08, g: 30 },
      { id: 'dk-desk-legBR', kind: 'bar', material: 'stone', channel: 1, tint: '#3a2a1e', a: [2.8, DESK_Y - 0.16, -0.8], b: [2.8, FLOOR, -0.8], thick: 0.08, g: 30 },
      // recognize: a lens on a stand
      { id: 'dk-lens-stem', kind: 'bar', material: 'brass', channel: 2, a: [TOOL_X.recognize, DESK_Y, 0.2], b: [TOOL_X.recognize, DESK_Y + 0.42 + lift('recognize'), 0.2], thick: 0.02, g: 20 },
      { id: 'dk-lens-glass', kind: 'lens', material: 'glass', channel: 2, pos: [TOOL_X.recognize, DESK_Y + 0.55 + lift('recognize'), 0.2], radius: 0.16, thick: 0.05, g: 60 },
      // write: a pen, its nib on the desk, raised at the back as it writes
      { id: 'dk-pen', kind: 'bar', material: 'brass', channel: 2, a: [TOOL_X.write - 0.18, DESK_Y + 0.04, 0.35], b: [TOOL_X.write + 0.2, DESK_Y + 0.5 + lift('write'), 0.05], thick: 0.025, g: 30 },
      // copy: a seal stamp
      { id: 'dk-stamp-grip', kind: 'bar', material: 'brass', channel: 2, a: [TOOL_X.copy, DESK_Y + 0.06 + lift('copy'), 0.2], b: [TOOL_X.copy, DESK_Y + 0.4 + lift('copy'), 0.2], thick: 0.05, g: 20, float: 'lifted to print, then pressed back down' },
      { id: 'dk-stamp-face', kind: 'disc', material: 'brass', channel: 2, pos: [TOOL_X.copy, DESK_Y + 0.05 + lift('copy'), 0.2], radius: 0.14, thick: 0.05, rot: [-Math.PI / 2, 0, 0], g: 30, float: 'lifted to print, then pressed back down' },
      // erase: a blade, never lifted
      { id: 'dk-blade', kind: 'slab', material: 'iron', channel: 2, pos: [TOOL_X.erase, DESK_Y + 0.02, 0.25], size: [0.4, 0.025, 0.1], rot: [0, 0.4, 0], g: 20 },
      // compare: a balance, its beam dipping with the comparison
      ...scales('dk-scale', { pivot: [TOOL_X.compare, DESK_Y + 0.55, 0.15], arm: 0.36, tilt: -Math.asin((lift('compare') * 0.3) / 0.36), floorY: DESK_Y, pan: 0.5, drop: 0.9, channel: 2, g: 20 }).pieces,
      // look up: the ledger, a stack of pages that grows by one each line
      ...Array.from({ length: TRACE5.length }, (_, i) => ({ id: `dk-ledger-p${i}`, kind: 'slab', material: 'wax', channel: 2, tint: '#e6d9b8', pos: [TOOL_X['look up'], DESK_Y + 0.02 + i * 0.03 + (i === 0 ? lift('look up') * 0 : 0), 0.2], size: [0.55, 0.025, 0.4], rot: [0, 0.08 * Math.sin(i * 2.1), 0], g: 6, alpha: i === 0 ? 1 : up(l, T0 + (i - 0.6) * DT, T0 + (i - 0.2) * DT) })),
      // the page: the current line and the two before it
      { id: 'dk-page-board', kind: 'slab', material: 'stone', channel: 1, tint: '#1c1a18', pos: [0, 0.75, -0.6], size: [4.2, 1.3, 0.1], g: 200 },
      ...[-1.9, 1.9].map((x, i) => ({ id: `dk-page-post${i}`, kind: 'bar', material: 'stone', channel: 1, tint: '#3a2a1e', a: [x, DESK_Y, -0.6], b: [x, 0.1, -0.6], thick: 0.05, g: 20 })),
      ...shown.map((x, j) => ({ kind: 'text', text: x.line, font: 'mono', height: j === shown.length - 1 ? 0.3 : 0.2, material: j === shown.length - 1 ? 'gold' : 'chalk', channel: 3, pos: [0, 0.35 + (shown.length - 1 - j) * 0.33 + (j === shown.length - 1 ? 0 : 0.1), -0.43], grains: false, id: `dkln${j}` })),
      // the abacus on the floor (refused) and the locked, empty shelf
      ...[0, 1, 2].map((r) => ({ id: `dk-abacus-wire${r}`, kind: 'bar', material: 'brass', channel: 2, a: [2.25, -1.55 + r * 0.17, 1.35], b: [3.25, -1.55 + r * 0.17, 1.35], thick: 0.012, g: 10 })),
      ...[2.25, 3.25].map((x, i) => ({ id: `dk-abacus-foot${i}`, kind: 'bar', material: 'brass', channel: 2, a: [x, FLOOR, 1.35], b: [x, -1.655, 1.35], thick: 0.025, g: 10 })),
      { id: 'dk-abacus-beads', kind: 'spheres', material: 'glass', channel: 3, points: [0, 1, 2].flatMap((r) => [0, 1, 2, 3, 4].map((c) => [2.4 + c * 0.1 + (c > 2 - r ? 0.25 : 0), -1.55 + r * 0.17, 1.35])), radius: 0.045, g: 80 },
      ...frame([2.75, -1.38, 1.35], 1.0, 0.55, { mat: 'brass', thick: 0.025 }).map((p, i) => ({ ...p, id: `dk-abacus-frame${i}` })),
      { id: 'dk-abacus-strike', kind: 'bar', material: 'rust', channel: 2, a: [2.2, -1.7, 1.42], b: [3.3, -1.05, 1.42], thick: 0.025, from: 1, g: 20 },
      { id: 'dk-shelf-sideL', kind: 'slab', material: 'iron', channel: 1, tint: '#59606e', pos: [3.65, -1.25, -0.3], size: [0.06, 1.3, 0.9], g: 40 },
      { id: 'dk-shelf-sideR', kind: 'slab', material: 'iron', channel: 1, tint: '#59606e', pos: [4.65, -1.25, -0.3], size: [0.06, 1.3, 0.9], g: 40 },
      { id: 'dk-shelf-top', kind: 'slab', material: 'iron', channel: 1, tint: '#59606e', pos: [4.15, -0.58, -0.3], size: [1.06, 0.06, 0.9], g: 30 },
      { id: 'dk-shelf-board', kind: 'slab', material: 'iron', channel: 1, tint: '#59606e', pos: [4.15, -1.25, -0.3], size: [0.94, 0.04, 0.86], g: 20 },
      { id: 'dk-shelf-back', kind: 'slab', material: 'iron', channel: 1, tint: '#454b57', pos: [4.15, -1.25, -0.74], size: [1.0, 1.3, 0.04], g: 30 },
      { id: 'dk-shelf-lock', kind: 'disc', material: 'brass', channel: 2, pos: [4.15, -1.25, 0.18], radius: 0.09, thick: 0.04, g: 20, from: 2 },
      { id: 'dk-shelf-bar', kind: 'bar', material: 'iron', channel: 2, a: [3.66, -0.6, 0.16], b: [4.64, -1.9, 0.16], thick: 0.012, from: 2, g: 10 },
    ];
    return out;
  }, (l, end) => {
    const k = stepAt(l); const cur = TRACE5[k]; const run = l >= T0 && l < T0 + DT * TRACE5.length + 1.5;
    return [
      ...MOVES.map((m) => lab(`t${m}`, m, [TOOL_X[m], DESK_Y - 0.25, 0.75], { tone: busy(l, m) > 0.2 ? 'gold' : 'light', size: 'xs', alpha: up(l, 5.6 + MOVES.indexOf(m) * 0.4, 6.2 + MOVES.indexOf(m) * 0.4) * down(l, 26.0, 26.6) })),
      lab('why', `line ${k + 1} of ${TRACE5.length}: ${cur.rule} · ${cur.moves.join(', ')} · ${cur.ok ? 'checked' : 'FAILS'}`, [0, 0.0, -0.4], { tone: 'gold', size: 'xs', alpha: run ? up(l, T0, T0 + 0.5) * down(l, 23.6, 24.0) : 0 }),
      lab('uses', `uses: ${MOVES.map((m) => `${m} ${USES[m]}`).join(' · ')}`, [0, 0.0, -0.4], { tone: 'light', size: 'xs', alpha: up(l, 24.0, 24.6) * down(l, 26.2, 26.8) }),
      lab('abac', 'refused: counting hyphens as numbers is arithmetic', [2.75, -0.85, 1.5], { tone: 'ember', size: 'xs', alpha: up(l, 27.6, 28.2) * down(l, 31.2, 31.8) }),
      lab('shelf', 'locked and empty: no list of non-theorems to look up', [4.15, 0.0, 0.2], { tone: 'ember', size: 'xs', alpha: up(l, 32.0, 32.6) * end(0) }),
    ];
  }),
  tq: set('tq', (l) => {
    const unb = Math.min(UNB.length - 1, Math.max(0, Math.floor((l - 25.6) / 1.4)));
    const shownStr = l >= 25.6 ? UNB[unb] : l >= 13.0 ? DERIV[2] : l >= 10.6 ? DERIV[1] : DERIV[0];
    const out = [
      { id: 'tq-table-top', kind: 'slab', material: 'stone', channel: 1, tint: '#201c1a', pos: [0, TQ_Y - 0.06, 0.1], size: [5.4, 0.12, 2.8], g: 300 },
      ...[[-2.55, -1.2], [2.55, -1.2], [-2.55, 1.4], [2.55, 1.4]].map(([x, z], i) => ({ id: `tq-table-leg${i}`, kind: 'bar', material: 'stone', channel: 1, tint: '#201c1a', a: [x, FLOOR, z], b: [x, TQ_Y - 0.12, z], thick: 0.08, g: 20 })),
      { kind: 'spheres', material: 'glass', channel: 2, points: rows(1), radius: BR, g: 60, to: 1 },
      { kind: 'spheres', material: 'glass', channel: 2, points: rows(2), radius: BR, g: 100, from: 1, to: 2 },
      { kind: 'spheres', material: 'glass', channel: 2, points: rows(3), radius: BR, g: 140, from: 2, to: 3 },
      { kind: 'spheres', material: 'glass', channel: 2, points: LINE.beads, radius: BR, g: 300, from: 3 },
      { id: 'tq-mark-t', kind: 'slab', material: 'brass', channel: 2, pos: [LINE.tX, TQ_Y + 0.12, 0.7], size: [0.08, 0.24, 0.3], g: 20, from: 3 },
      { id: 'tq-mark-q', kind: 'slab', material: 'brass', channel: 2, pos: [LINE.qX, TQ_Y + 0.12, 0.7], size: [0.08, 0.24, 0.3], g: 20, from: 3 },
      { kind: 'text', text: 't', font: 'mono', height: 0.24, material: 'gold', channel: 3, pos: [LINE.tX, TQ_Y + 0.4, 0.75], from: 3, g: 120 },
      { kind: 'text', text: 'q', font: 'mono', height: 0.24, material: 'gold', channel: 3, pos: [LINE.qX, TQ_Y + 0.4, 0.75], from: 3, g: 120 },
      { id: 'tq-strip', kind: 'slab', material: 'iron', channel: 1, tint: '#1d2230', pos: [0, TQ_Y + 0.32, -1.1], size: [4.4, 0.56, 0.06], g: 60 },
      { kind: 'text', text: shownStr, font: 'mono', height: 0.32, material: 'gold', channel: 3, pos: [0, TQ_Y + 0.32, -0.92], grains: false, id: 'tqstr' },
    ];
    return out;
  }, (l, end) => {
    const p = (s) => tq.parse(s); const s = l >= 13.0 ? DERIV[2] : l >= 10.6 ? DERIV[1] : DERIV[0]; const v = p(s);
    const unb = Math.min(UNB.length - 1, Math.max(0, Math.floor((l - 25.6) / 1.4)));
    return [
      lab('read', `${v.x} × ${v.y} = ${v.z}`, [1.1, TQ_Y + 0.3, -0.3], { tone: 'gold', size: 'md', alpha: up(l, 5.8, 6.4) * down(l, 19.4, 20.0) }),
      lab('ax', 'axiom with x = --', [-1.4, TQ_Y + 0.2, -0.6], { tone: 'light', size: 'sm', alpha: up(l, 6.0, 6.6) * down(l, 10.2, 10.8) }),
      lab('rule', 'rule: y gains -, z gains a copy of x', [-1.5, TQ_Y + 0.2, -0.1], { tone: 'light', size: 'sm', alpha: up(l, 11.0, 11.6) * down(l, 19.4, 20.0) }),
      lab('xs', 'x', [-1.85, TQ_Y + 0.5, 0.7], { tone: 'light', size: 'sm', alpha: up(l, 21.0, 21.6) * down(l, 25.0, 25.4) }),
      lab('ys', 'y', [-0.45, TQ_Y + 0.5, 0.7], { tone: 'light', size: 'sm', alpha: up(l, 21.0, 21.6) * down(l, 25.0, 25.4) }),
      lab('zs', 'z', [1.6, TQ_Y + 0.5, 0.7], { tone: 'light', size: 'sm', alpha: up(l, 21.0, 21.6) * down(l, 25.0, 25.4) }),
      lab('unb', `step ${unb} of ${UNB.length - 1} down: ${tqDecide(UNB[0]) ? 'reaches the axiom, a theorem' : 'stuck'}`, [0, TQ_Y + 0.3, 1.3], { tone: 'gold', size: 'sm', alpha: up(l, 25.8, 26.4) * down(l, 30.0, 30.4) }),
      lab('cap', 'lower case: a string · capital: its count', [0, TQ_Y + 0.3, 1.3], { tone: 'light', size: 'sm', alpha: up(l, 30.6, 31.2) * end(0) }),
    ];
  }),
  beach: set('bc', (l) => {
    const out = [
      cloud('sand', [-0.48, SAND_Y - 0.02, -0.02], [2.5, 0.06, 2.6], { g: 3800, k: 0.7 }),
      // the sand lies in a thin wooden rim on four legs; what is on the sand rests on grains
      ...[[[-1.85, -1.36], [0.85, -1.36]], [[0.85, -1.36], [0.85, 1.32]], [[0.85, 1.32], [-1.85, 1.32]], [[-1.85, 1.32], [-1.85, -1.36]]].map(([a, b], i) => ({ id: `bc-rim-bar${i}`, kind: 'bar', material: 'root', channel: 1, tint: '#3e2c1e', a: [a[0], SAND_Y - 0.04, a[1]], b: [b[0], SAND_Y - 0.04, b[1]], thick: 0.025, g: 30 })),
      ...[[-1.85, -1.36], [0.85, -1.36], [-1.85, 1.32], [0.85, 1.32]].map(([x, z], i) => ({ id: `bc-rim-leg${i}`, kind: 'bar', material: 'root', channel: 1, tint: '#3e2c1e', a: [x, FLOOR, z], b: [x, SAND_Y - 0.04, z], thick: 0.025, g: 20 })),
      { kind: 'tubes', material: 'chalk', channel: 1, paths: [0, 1, 2, 3].flatMap((row) => Array.from({ length: 6 }, (_, i) => { const x = -1.63 + i * CW; const z = -0.95 + row * 0.62; return [[x, SAND_Y + 0.01, z - 0.26], [x, SAND_Y + 0.01, z + 0.26]]; })), thick: 0.008, g: 200 },
    ];
    for (let n = 1; n <= 20; n += 1) {
      const [x, y, z] = cellPos(n);
      out.push({ kind: 'text', text: String(n), font: 'mono', height: 0.17, material: n === 1 || isPrime(n) ? 'chalk' : 'stone', channel: 3, pos: [x - 0.12, y + 0.02, z - 0.19], rot: [-Math.PI / 2, 0, 0], g: 90 });
      if (!isComposite(n)) continue;
      const i = SEEN.get(n); const t = PRINT_T(i); const [a, b] = schedFactor(i);
      const rise = Math.min(1, Math.max(0, (l - t) / 0.6));
      out.push({ kind: 'slab', material: 'stone', channel: 2, tint: '#4a3a2a', pos: [x + 0.06, y + 0.002, z + 0.04], size: [0.2, 0.006, 0.1], rot: [0, 0.3, 0], g: 8, alpha: up(l, t - 0.2, t) });
      const pts = []; const s = 0.052;
      for (let c = 0; c < a; c += 1) for (let r = 0; r < b; r += 1) pts.push([x + 0.06 + (c - (a - 1) / 2) * s, y + 0.03 - 0.12 * (1 - rise), z + 0.04 + (r - (b - 1) / 2) * s]);
      out.push({ kind: 'spheres', material: 'stone', channel: 2, points: pts, radius: 0.024, g: 40, alpha: rise, id: `bcr${n}` });
    }
    const [hx, hy, hz] = cellPos(1);
    out.push({ kind: 'band', material: 'gold', channel: 2, path: Array.from({ length: 25 }, (_, k) => [hx + 0.22 * Math.cos((k / 24) * Math.PI * 2), hy + 0.03, hz + 0.22 * Math.sin((k / 24) * Math.PI * 2)]), width: 0.03, closed: true, alpha: up(l, 26.6, 27.4), g: 40 });
    out.push(...[0, 1, 2, 3, 4].map((i) => ({ id: `bc-fence-post${i}`, kind: 'bar', material: 'iron', channel: 2, a: [1.25 + i * 0.25, SAND_Y, -0.1], b: [1.25 + i * 0.25, SAND_Y + 0.55, -0.1], thick: 0.02, from: 1, g: 10 })));
    out.push({ id: 'bc-fence-rail', kind: 'bar', material: 'iron', channel: 2, a: [1.2, SAND_Y + 0.45, -0.1], b: [2.3, SAND_Y + 0.45, -0.1], thick: 0.02, from: 1, g: 10, covers: 'the thin fence rail runs across the junk string it fences off' });
    out.push({ id: 'bc-sign', kind: 'slab', material: 'stone', channel: 1, tint: '#2a2622', pos: [1.75, SAND_Y + 0.22, -0.5], size: [1.3, 0.4, 0.06], from: 1, g: 40 });
    out.push({ kind: 'text', text: 'tt-Cqq', font: 'mono', height: 0.2, material: 'chalk', channel: 3, pos: [1.75, SAND_Y + 0.22, -0.4], from: 1, g: 200 });
    return out.map((p) => (/^bc-rim/.test(p.id ?? '') ? p : { ...p, float: 'resting on sand drawn as grains' }));
  }, (l, end) => {
    const k = printedBy(l); const last = k ? SCHED[k - 1] : null; const ab = k ? schedFactor(k - 1) : null;
    return [
      lab('print', last ? `print ${k}: C${'-'.repeat(Math.min(last, 12))}${last > 12 ? '…' : ''} = ${ab[0]} × ${ab[1]} = ${last}` : '', [-0.5, SAND_Y + 0.9, -1.45], { tone: 'gold', size: 'sm', alpha: up(l, 4.2, 4.6) * down(l, 25.8, 26.4) }),
      lab('wait', `${[9, 15].filter((n) => PRINT_T(SEEN.get(n)) > l).join(' and ')} still waiting`, ([cellPos(9)[0], SAND_Y + 0.6, cellPos(9)[2] - 0.2]).map((v, i) => v + [0, 0.3, 0][i]), { tone: 'ember', size: 'sm', alpha: (PRINT_T(SEEN.get(15)) > l ? 1 : 0) * up(l, 10.8, 11.4) }),
      lab('holes', `holes up to 20: 1, ${Array.from({ length: 20 }, (_, i) => i + 1).filter(isPrime).join(', ')}`, [-0.5, SAND_Y + 0.6, 1.35], { tone: 'gold', size: 'sm', alpha: up(l, 22.4, 23.0) * down(l, 31.0, 31.6) }),
      lab('one', 'C- : one hyphen, no theorem, not prime', [cellPos(1)[0] + 0.6, SAND_Y + 0.5, -1.35], { tone: 'ember', size: 'xs', alpha: up(l, 27.0, 27.6) * down(l, 31.0, 31.6) }),
      lab('junk', 'ill-formed: outside the universe of C x strings', [1.75, SAND_Y + 0.75, -0.4], { tone: 'light', size: 'xs', alpha: up(l, 32.0, 32.6) * end(0) }),
    ];
  }),
};

export const INDEX = indexOf(PLAY);
export const CREDIT = Object.freeze({
  text: 'Formal system; Composite number; Prime number, Wikipedia, CC BY-SA 4.0',
  href: 'https://en.wikipedia.org/wiki/Composite_number',
  note: 'A deep dive of episode 3, told in our own words. Every P, tq and C string on screen is made by the systems\' own rules; the schedule is the plain one (first factor 2 with every second factor, then 3, and so on).',
});

const PRIMES_5_31 = [5, 7, 11, 13, 17, 19, 23, 29, 31];
const TRACE_LINES = PRIMES_5_31.reduce((s, z) => s + trace(z).length, 0);
export const PROOFS = Object.freeze({
  'desk.trace': P('every line of the P-system\'s derivations of the primes 5 to 31 follows from the ledger before it by its rule, using only the listed moves, and erase is used by none', () => {
    let cases = 0;
    for (const z of PRIMES_5_31) for (const ln of trace(z)) {
      cases += 1;
      if (!ln.ok || !ln.moves.length || ln.moves.some((m) => !MOVES.includes(m)) || ln.moves.includes('erase')) return fail(cases, `${z}: ${ln.line}`);
    }
    return { ok: true, cases };
  }, { cases: TRACE_LINES, domain: 'every line of the derivations of P for the nine primes 5 to 31' }),
  'tq.decide': P('for X and Y from 1 to 8 and Z from 1 to 64, x t y q z is a generated theorem exactly when the top-down test accepts it, exactly when X × Y = Z', () => {
    const thm = new Set(tqTheorems(64)); let cases = 0;
    for (let x = 1; x <= 8; x += 1) for (let y = 1; y <= 8; y += 1) for (let z = 1; z <= 64; z += 1) {
      cases += 1; const s = `${'-'.repeat(x)}t${'-'.repeat(y)}q${'-'.repeat(z)}`;
      if (thm.has(s) !== (x * y === z) || tqDecide(s) !== (x * y === z)) return fail(cases, s);
    }
    return { ok: true, cases };
  }, { cases: 4096, domain: 'X, Y in 1..8 and Z in 1..64' }),
  'c.composites': P('for every n from 1 to 100, C followed by n hyphens is a theorem exactly when n is composite; the holes are 1 and the primes; and after the first 20 scheduled prints, composites below the largest printed one are still unprinted', () => {
    const c = new Set(cTheorems(100)); let cases = 0;
    for (let n = 1; n <= 100; n += 1) { cases += 1; if (c.has(n) !== isComposite(n)) return fail(cases, `n = ${n}`); if (!c.has(n) && !(n === 1 || isPrime(n))) return fail(cases, `hole ${n}`); }
    const first = new Set(SCHED.slice(0, 20)); const top = Math.max(...first);
    if (![9, 15].every((n) => !first.has(n) && n < top)) return fail(cases, 'schedule');
    return { ok: true, cases };
  }, { cases: 100, domain: 'n from 1 to 100' }),
});

export const ANCHORS = Object.freeze({ domain: 'The scribe\'s desk and the shore', anchors: Object.freeze([
  Object.freeze({ noun: 'balance', shares: 'compares two things and says only same or different' }),
  Object.freeze({ noun: 'bead', shares: 'laid in rows, a count becomes a shape you can see' }),
  Object.freeze({ noun: 'pebble', shares: 'stacked in a rectangle, it shows two factors at once' }),
  Object.freeze({ noun: 'abacus', shares: 'does arithmetic, which the worker is not allowed to use' }),
]) });

export const CAST = Object.freeze([
  part('the six typographical moves', 'balance', 'brass', 'desk', 'recognize, write, copy, erase, compare and look up are all a worker may do', 'a scribe\'s desk of six brass and glass tools lifting in turn as P----- is built', 'desk.trace',
    'a real ledger fills up; the store of theorems may grow without limit, which a desk cannot show'),
  part('arithmetic, which the system must rebuild', 'abacus', 'brass', 'desk', 'treating a hyphen string as a number smuggles in what the system should make', 'an abacus left on the floor and struck out', 'desk.trace',
    'a worker could build an abacus out of the six moves; it is forbidden as a shortcut, not as a thing'),
  part('the tq-system', 'bead', 'glass', 'tq', 'x t y q z is a theorem exactly when X times Y is Z', 'rows of glass beads laid one row per step into a rectangle', 'tq.decide',
    'the rectangle collapses into a straight string: the system only copies strings, and the rectangle is our reading'),
  part('the C-system and its holes', 'pebble', 'stone', 'beach', 'C z is a theorem exactly when Z is composite; the holes are 1 and the primes', 'stone pebbles rising in rectangles on numbered sand cells, in the schedule\'s order', 'c.composites',
    'here we can see the list is done; the system never says so, adding theorems in no particular order'),
]);

export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });
