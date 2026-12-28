/**
 * Episode 15, deep dive 11: "Can the loom originate?" (plan s1.dv6; docs/rebuild/geb-study/coverage/s1.json). It branches
 * from the coda, where Figure asks whether a machine can do whatever a mind does by rule, and goes back to the book's
 * introduction: Babbage's Engine with its store and mill, run here on a chain of cards that rewrites one of its own cards;
 * Lovelace's two claims (the Engine might act on music, but originates nothing) against a run repeated card for card;
 * rules, metarules and metametarules that change behaviour though the interpreter never changes; and the limits of Turing
 * and Gödel beside the 1754 flute automaton, with no verdict. Computed in js/core/geb/lovelace-cinema.js and halting-cinema.js.
 */
import { solidity } from '../../core/cinema/bodies.js';
import { machine } from '../../core/geb/index.js';
import { twoStateMachines, fate } from '../../core/geb/halting-cinema.js';
import { CARDS, engine, squaresByDifferences, ladder } from '../../core/geb/lovelace-cinema.js';
import { makeDive, FRONT, fade, vlerp, textProp, part, P, L } from './ep15-kit.js';
import { withModels } from '../dive-kit.js';
import { rod, strut, floated, standing, phonedScenes, FLOOR } from './ep15-stand-m.js';

const S = solidity;
const X = (p, dx = 0, dy = 0, dz = 0) => [p[0] + dx, p[1] + dy, p[2] + dz];

// ---- computed ---------------------------------------------------------------------------------------------------------------
const SQ = squaresByDifferences(20);
const RUN1 = engine(); const RUN2 = engine();
const LADDER = ladder(30);
/** Twenty candidate deciders (watchers of 1..20 steps) judging twenty two-state machines: a table of predictions, and its contrary. */
const MACH = twoStateMachines().filter((_, i) => i % 997 === 3).slice(0, 20);
const WATCH = Array.from({ length: 20 }, (_, w) => MACH.map((m) => (machine.run(m, { limit: w + 1 }).halted ? 1 : 0)));
const CONTRARY = machine.contrary(WATCH);

// ---- scene 1: the Engine and its cards ----------------------------------------------------------------------------------------
const LOOM = [-0.6, 0.4, 0];
const LOOP = Array.from({ length: 48 }, (_, i) => { const a = (i / 48) * Math.PI * 2; return X(LOOM, 2.6 * Math.cos(a), 1.6 * Math.sin(a) + 0.3, 0.6); });
const cardAt = (j, local) => { const u = ((j / 14 + local * 0.035) % 1) * LOOP.length; const k = Math.floor(u); return vlerp(LOOP[k], LOOP[(k + 1) % LOOP.length], u - k); };
const shownSq = (local) => Math.max(0, Math.min(20, Math.floor((local - 5.4) * 1.4)));
const engineScene = {
  id: 'engine', dur: 30, title: 'A store, a mill and cards',
  beats: [
    { at: 0.4, say: 'Pascal\'s and Leibniz\'s machines only calculated. Babbage planned more.' },
    { at: 5.4, say: 'A store for numbers, a mill that adds, and orders on punched cards.' },
    { at: 11.0, say: 'Cards borrowed from the Jacquard loom: the Engine weaves algebraic patterns.' },
    { at: 16.4, say: 'One card here rewrites itself and sends the reader back: a loop.' },
    { at: 21.8, say: 'Babbage spoke of the Engine eating its own tail: a strange loop, never built.' },
  ],
  camera: [{ at: 3, ...FRONT(10.4, 0.9, 0, 10.4, [0, 0.4, 0]) }, { at: 30, ...FRONT(10.0, 1.3, 0.8, 10.4, [0, 0.4, 0]) }],
  shots: [{ at: 0.4, k: 0, dur: 2.8 }],
  stage(local) {
    const s = S(local, 2.6, this.dur + 0.4); const n = shownSq(local);
    const frame = [[-2.4, -1.7], [2.4, -1.7], [2.4, 2.3], [-2.4, 2.3]].map(([x, y]) => X(LOOM, x, y, 0));
    return [
      ...frame.map((a, i) => ({ id: `frame${i}`, kind: 'bar', material: 'brass', channel: 1, solid: s, a, b: frame[(i + 1) % 4], thick: 0.08, grains: 160 })),
      { id: 'warp', kind: 'tubes', material: 'thread', channel: 1, solid: s, straight: true, thick: 0.012, paths: Array.from({ length: 20 }, (_, i) => [X(LOOM, -2.0 + i * 0.21, 2.0, -0.1), X(LOOM, -2.0 + i * 0.21, -1.4, -0.1)]), grains: 400 },
      { id: 'cloth', kind: 'band', material: 'thread', channel: 1, solid: s, path: [X(LOOM, -2.1, -1.1, 0), X(LOOM, 0, -1.1, 0.02), X(LOOM, 2.1, -1.1, 0)], width: 0.8, twist: 0, closed: false, tint: '#3f6f66', grains: 200 },
      { id: 'flowers', kind: 'spheres', material: 'gold', channel: 2, solid: s * (n ? 1 : 0), radius: 0.07, points: SQ.slice(0, Math.max(1, n)).map((v, i) => X(LOOM, -2.0 + i * 0.21, -1.4 + (v % 7) * 0.1, 0.08)), grains: 0 },
      { id: 'mill', kind: 'gear', material: 'brass', channel: 2, solid: s, pos: X(LOOM, 3.3, 0.5, 0.2), radius: 0.55, teeth: 12, angle: local * 1.2, thick: 0.16, grains: 200 },
      ...[0, 1, 2].map((r) => ({ id: `store${r}`, kind: 'bar', material: 'iron', channel: 2, solid: s, a: X(LOOM, -4.0, 1.4 - r * 0.6, 0), b: X(LOOM, -3.0, 1.4 - r * 0.6, 0), thick: 0.05, grains: 40 })),
      ...Array.from({ length: 14 }, (_, j) => ({ id: `card${j}`, kind: 'slab', material: 'chalk', channel: 3, solid: s * fade(local, 5.4, 6.2), pos: cardAt(j, local), size: [0.36, 0.22, 0.03], tint: j === 3 ? '#e8b85a' : undefined, grains: 0 })).map((c) => (c.tint ? c : (({ tint, ...r }) => r)(c))),
    ];
  },
  labels(local) {
    const n = shownSq(local);
    return [
      L('store', 'store', X(LOOM, -3.5, 1.85, 0.2), { tone: 'sand', size: 'xs', alpha: fade(local, 5.6, 6.2, this.dur - 0.8, this.dur) }),
      L('mill', 'mill: adds', X(LOOM, 3.3, 1.35, 0.2), { tone: 'sand', size: 'xs', alpha: fade(local, 5.6, 6.2, this.dur - 0.8, this.dur) }),
      L('sq', n ? `by differences, additions only: ${SQ.slice(Math.max(0, n - 5), n).join(', ')}${n >= 20 ? ' (20 squares)' : ''}` : '', X(LOOM, 0, -2.15, 0.4), { tone: 'gold', size: 'xs', alpha: fade(local, 5.8, 6.4, this.dur - 0.8, this.dur) }),
      L('loop', `the counting card rewrites itself: ${CARDS[3].k} → 0, ${RUN1.trace.length} cards read`, X(LOOM, 0, 2.75, 0.4), { tone: 'light', size: 'xs', alpha: fade(local, 16.6, 17.2, this.dur - 0.8, this.dur) }),
    ];
  },
};

// ---- scene 2: Lovelace's two claims -------------------------------------------------------------------------------------------
const DRUM = { c: [1.6, -0.6, 0.3], r: 0.55, len: 2.6 };
const lovelace = {
  id: 'lovelace', dur: 24, title: 'Music, and nothing new',
  beats: [
    { at: 0.4, say: 'Lovelace: the Engine might act on things besides number, music for instance.' },
    { at: 5.8, say: 'And yet, she wrote, it can originate nothing: only what we order.' },
    { at: 11.2, say: 'Run the same cards twice: forty steps, the same output, card for card.' },
    { at: 16.6, say: 'Sameness does not settle originality: a builder may still be surprised.' },
  ],
  camera: [{ at: 3, ...FRONT(10.2, 0.8, 0, 9.8, [0, 0.2, 0]) }, { at: 24, ...FRONT(9.8, 1.2, -0.6, 9.8, [0, 0.2, 0]) }],
  shots: [{ at: 0.4, k: 0, dur: 2.8 }],
  stage(local) {
    const s = S(local, 2.6, this.dur + 0.4); const turn = local * 1.3;
    const pins = SQ.map((v, q) => { const a = turn + q * 0.62; return [DRUM.c[0] - DRUM.len / 2 + 0.12 + (v % 11) * 0.22, DRUM.c[1] + DRUM.r * Math.cos(a), DRUM.c[2] + DRUM.r * Math.sin(a)]; }).filter((p) => p[2] > DRUM.c[2] - 0.05);
    return [
      { id: 'drum', kind: 'disc', material: 'brass', channel: 2, solid: s, pos: DRUM.c, radius: DRUM.r, thick: DRUM.len, rot: [0, Math.PI / 2, 0], grains: 500 },
      { id: 'pins', kind: 'spheres', material: 'brass', channel: 2, solid: s, radius: 0.05, points: pins, grains: 80 },
      ...Array.from({ length: 11 }, (_, q) => { const x = DRUM.c[0] - DRUM.len / 2 + 0.12 + q * 0.22; const ring = 0.03 * Math.sin(local * 30 + q) * Math.max(0, Math.sin(local * 2 + q)); return { id: `tine${q}`, kind: 'bar', material: 'iron', channel: 2, solid: s, a: [x, DRUM.c[1] + DRUM.r + 0.02, DRUM.c[2] + 0.2], b: [x + ring, DRUM.c[1] + DRUM.r + 0.02, DRUM.c[2] + 1.1 + q * 0.03], thick: 0.025, grains: 30 }; }),
      { id: 'base', kind: 'slab', material: 'stone', channel: 1, solid: s, pos: X(DRUM.c, 0, -0.75, 0), size: [DRUM.len + 0.6, 0.28, 1.8], grains: 300 },
      { id: 'cloth', kind: 'band', material: 'thread', channel: 1, solid: s, path: [[-4.0, -0.2, 0.05], [-2.6, -0.1, 0.05], [-1.2, -0.2, 0.05]], width: 1.6, twist: 0, closed: false, tint: '#3f6f66', grains: 300 },
      { id: 'flowers', kind: 'spheres', material: 'gold', channel: 3, solid: s, radius: 0.07, points: SQ.map((v, i) => [-3.9 + (i % 10) * 0.27, -0.75 + Math.floor(i / 10) * 0.6 + (v % 5) * 0.08, 0.12]), grains: 200 },
      textProp('q', 'originated, or only ordered?', [0, 2.2, 0], { height: 0.34, font: 'serif', material: 'chalk', channel: 3, solid: s * fade(local, 5.8, 6.6) }),
    ];
  },
  labels(local) {
    const same = RUN1.outputs.join() === RUN2.outputs.join() && RUN1.trace.join() === RUN2.trace.join();
    return [
      L('same', `run 1 and run 2: ${same ? 'the same' : 'different'} ${RUN1.trace.length} cards read, the same ${RUN1.outputs.length} numbers`, [0, 1.55, 0.4], { tone: 'gold', size: 'xs', alpha: fade(local, 11.4, 12.0, this.dur - 0.8, this.dur) }),
      L('tune', 'the same pins: a flower in cloth, a tune on tines', [0, -1.95, 0.4], { tone: 'sand', size: 'xs', alpha: fade(local, 1.0, 1.6, this.dur - 0.8, this.dur) }),
    ];
  },
};

// ---- scene 3: rules, metarules, metametarules ---------------------------------------------------------------------------------
const ROW = (lvl) => [-1.2, -1.0 + lvl * 1.35, 0];
const metarules = {
  id: 'metarules', dur: 26, title: 'Rules that change rules',
  beats: [
    { at: 0.4, say: 'How can the most rigid machine be flexible? By rules that change rules.' },
    { at: 5.8, say: 'Bottom rule: shift each letter k places. The shifting itself never changes.' },
    { at: 11.2, say: 'A metarule changes k; a metametarule changes how the metarule changes.' },
    { at: 16.6, say: 'Over thirty steps the behaviour keeps changing; the bottom stays the same.' },
    { at: 21.4, say: 'Strange loops of rules at the core of intelligence: a thesis, defended later.' },
  ],
  camera: [{ at: 3, ...FRONT(10.2, 1.0, 0, 9.8, [0, 0.4, 0]) }, { at: 26, ...FRONT(9.8, 1.4, 0.6, 9.8, [0, 0.4, 0]) }],
  shots: [{ at: 0.4, k: 0, dur: 2.8 }],
  stage(local) {
    const s = S(local, 2.6, this.dur + 0.4); const st = LADDER[Math.max(0, Math.min(29, Math.floor((local - 5.8) * 1.6)))];
    const chain = (lvl, len, speed) => Array.from({ length: 24 }, (_, i) => X(ROW(lvl), -len / 2 + (i / 23) * len, 0.08 * Math.sin(i * 0.9 + local * speed), 0));
    return [
      { id: 'rib0', kind: 'band', material: 'chalk', channel: 1, solid: s, path: chain(0, 6.0, 1.0), width: 0.45, twist: 0, closed: false, grains: 400 },
      { id: 'rib1', kind: 'band', material: 'chalk', channel: 1, solid: s * fade(local, 11.0, 11.8), path: chain(1, 4.0, 1.6), width: 0.35, twist: 0, closed: false, tint: '#e8b85a', grains: 250 },
      { id: 'rib2', kind: 'band', material: 'chalk', channel: 1, solid: s * fade(local, 11.6, 12.4), path: chain(2, 2.2, 2.4), width: 0.28, twist: 0, closed: false, tint: '#ff9a4a', grains: 150 },
      { id: 'cog', kind: 'gear', material: 'brass', channel: 2, solid: s, pos: X(ROW(0), 3.6, 0, 0), radius: 0.45, teeth: 10, angle: local, thick: 0.14, grains: 200 },
      textProp(`w`, st.word, X(ROW(0), 0, -0.6, 0.3), { height: 0.5, material: 'gold', channel: 3, solid: s * fade(local, 5.8, 6.4) }),
    ];
  },
  labels(local) {
    const st = LADDER[Math.max(0, Math.min(29, Math.floor((local - 5.8) * 1.6)))];
    return [
      L('k', `step ${st.step}: shift k = ${st.k}`, X(ROW(0), -3.4, 0.3, 0.3), { tone: 'light', size: 'xs', alpha: fade(local, 6.0, 6.6, this.dur - 0.8, this.dur) }),
      L('m', `metarule: every 3 steps k grows by m = ${st.m}`, X(ROW(1), -2.6, 0.3, 0.3), { tone: 'gold', size: 'xs', alpha: fade(local, 11.4, 12.0, this.dur - 0.8, this.dur) }),
      L('mm', 'metametarule: every 9 steps m grows by 1', X(ROW(2), -1.6, 0.3, 0.3), { tone: 'ember', size: 'xs', alpha: fade(local, 12.0, 12.6, this.dur - 0.8, this.dur) }),
      L('n', `${new Set(LADDER.map((x) => x.k)).size} different shifts in 30 steps, one unchanging interpreter`, [0, 3.0, 0], { tone: 'light', size: 'xs', alpha: fade(local, 16.8, 17.4, this.dur - 0.8, this.dur) }),
    ];
  },
};

// ---- scene 4: limits, and the flute automaton --------------------------------------------------------------------------------
const TOP = [2.8, -1.2, 0.4];
const limit = {
  id: 'limit', dur: 30, title: 'Holes, and a flute of 1754',
  beats: [
    { at: 0.4, say: 'Turing found holes in every computer: questions no program answers.' },
    { at: 5.6, say: 'Twenty would-be deciders, judging twenty machines: the contrary differs from each.' },
    { at: 11.0, say: 'Gödel found the same in proof. Do limits on machines bind minds?' },
    { at: 16.4, say: 'Only with an extra premise: that minds are machines. Neither picture supplies it.' },
    { at: 21.8, say: '1754: a flute automaton plays; no image can think or compose, it was said.' },
    { at: 26.6, say: 'The book offers perspective on that battle, not a verdict.' },
  ],
  camera: [{ at: 3, ...FRONT(10.4, 0.8, 0, 10.4, [0, 0.3, 0]) }, { at: 30, ...FRONT(10.0, 1.2, -0.6, 10.4, [0, 0.3, 0]) }],
  shots: [{ at: 0.4, k: 0, dur: 2.8 }],
  stage(local) {
    const s = S(local, 2.6, this.dur + 0.4); const th = 0.12 + 0.03 * Math.sin(local * 1.7); const ph = local * 2.2;
    const axis = [Math.sin(th) * Math.cos(ph), Math.cos(th), Math.sin(th) * Math.sin(ph)];
    const cell = (i, j) => [-3.9 + j * 0.13, 2.4 - i * 0.13, 0];
    const pts = (v) => WATCH.flatMap((row, i) => row.flatMap((d, j) => (d === v ? [cell(i, j)] : [])));
    const fingers = Array.from({ length: 6 }, (_, f) => ({ id: `finger${f}`, kind: 'bar', material: 'brass', channel: 2, solid: s * fade(local, 21.6, 22.4), a: [-1.4 + f * 0.25, -0.2, 0.5], b: [-1.4 + f * 0.25, -0.2 - 0.3 - 0.12 * Math.max(0, Math.sin(local * 5 + f)), 0.7], thick: 0.03, grains: 20 }));
    return [
      { id: 'halts', kind: 'spheres', material: 'glass', channel: 1, solid: s * (1 - fade(local, 10.6, 11.4)), radius: 0.05, points: pts(1).length ? pts(1) : [[0, -9, 0]], grains: 200 },
      { id: 'runs', kind: 'spheres', material: 'stone', channel: 1, solid: s * (1 - fade(local, 10.6, 11.4)), radius: 0.045, points: pts(0).length ? pts(0) : [[0, -9, 0]], grains: 200 },
      { id: 'contrary', kind: 'spheres', material: 'gold', channel: 1, solid: s * fade(local, 6.2, 7.0) * (1 - fade(local, 10.6, 11.4)), radius: 0.055, points: CONTRARY.flatMap((v, j) => (v ? [[-3.9 + j * 0.13, 2.4 - 20.5 * 0.13, 0.05]] : [])), tint: '#ff9a4a', grains: 0 },
      { id: 'topdisc', kind: 'disc', material: 'brass', channel: 2, solid: s, pos: X(TOP, axis[0] * 0.5, 0.5 * axis[1], axis[2] * 0.5), rot: [Math.atan2(-Math.cos(th), Math.sin(th) * Math.sin(ph)), Math.asin(Math.sin(th) * Math.cos(ph)), 0], radius: 0.6, thick: 0.18, grains: 300 },
      { id: 'topspindle', kind: 'bar', material: 'brass', channel: 2, solid: s, a: TOP, b: X(TOP, axis[0] * 1.2, axis[1] * 1.2, axis[2] * 1.2), thick: 0.04, grains: 60 },
      { id: 'flute', kind: 'bar', material: 'gold', channel: 2, solid: s * fade(local, 21.6, 22.4), a: [-1.7, -0.1, 0.6], b: [0.1, 0.0, 0.6], thick: 0.07, grains: 80 },
      ...fingers,
      ...[0, 1].map((i) => ({ id: `tablet${i}`, kind: 'slab', material: 'stone', channel: 3, solid: s * fade(local, 22.0, 22.8), pos: [-2.6 + i * 3.2, 1.6, -0.4], size: [2.8, 0.9, 0.12], grains: 120 })),
      textProp('t0', '1754: no image can compose', [-2.6, 1.6, -0.25], { height: 0.24, font: 'serif', material: 'chalk', channel: 3, solid: s * fade(local, 22.2, 23.0) }),
      textProp('t1', 'materialists: man, a machine', [0.6, 1.6, -0.25], { height: 0.24, font: 'serif', material: 'chalk', channel: 3, solid: s * fade(local, 22.4, 23.2) }),
    ];
  },
  labels(local) {
    const misses = WATCH.filter((row, i) => row[i] !== CONTRARY[i]).length;
    return [
      L('tab', `20 watchers × 20 two-state machines; the flipped diagonal differs from ${misses} of 20 rows`, [-2.6, 2.85, 0], { tone: 'gold', size: 'xs', alpha: fade(local, 6.4, 7.0, 10.6, 11.2) }),
      L('top', 'will it ever stop?', X(TOP, 0, 1.75, 0), { tone: 'light', size: 'xs', alpha: fade(local, 1.0, 1.6, this.dur - 0.8, this.dur) }),
      L('nov', 'no verdict', [-1.0, 0.7, 0], { tone: 'dim', size: 'xs', alpha: fade(local, 26.8, 27.4, this.dur - 0.8, this.dur) }),
    ];
  },
};

// ---- rigor -------------------------------------------------------------------------------------------------------------------
const PROOFS = {
  'halting.d11.engine': P('the card chain computes the first twenty squares by additions alone, the counting card rewriting itself each pass, and every square is right', () => {
    let cases = 0;
    for (let i = 0; i < 20; i += 1) { cases += 1; if (SQ[i] !== (i + 1) ** 2) return { ok: false, cases, fault: `square ${i + 1}` }; }
    const counted = RUN1.chain[3].k === 0 && CARDS[3].k === 19;
    return counted ? { ok: true, cases } : { ok: false, cases, fault: 'the counting card' };
  }),
  'halting.d11.same': P('two runs from the same cards read the same cards in the same order and print the same numbers: determinism, checked card by card', () => {
    const n = Math.max(RUN1.trace.length, RUN2.trace.length); let cases = 0;
    for (let i = 0; i < n; i += 1) { cases += 1; if (RUN1.trace[i] !== RUN2.trace[i]) return { ok: false, cases, fault: `card ${i}` }; }
    return RUN1.outputs.join() === RUN2.outputs.join() ? { ok: true, cases } : { ok: false, cases, fault: 'outputs' };
  }),
  'halting.d11.ladder': P('over thirty steps the shift changes many times though every step applies the same shifting: the behaviour changes, the interpreter does not', () => {
    const A = 'abcdefghijklmnopqrstuvwxyz'; let w = 'loom'; let cases = 0;
    for (const st of LADDER) { cases += 1; const want = [...w].map((c) => A[(A.indexOf(c) + st.k) % 26]).join(''); if (want !== st.word) return { ok: false, cases, fault: `step ${st.step}` }; w = st.word; }
    return new Set(LADDER.map((x) => x.k)).size >= 5 ? { ok: true, cases } : { ok: false, cases, fault: 'too few shifts' };
  }),
  'halting.d11.contrary': P('for the table of twenty watchers on twenty two-state machines, the flipped diagonal differs from every row', () => {
    let cases = 0;
    for (let i = 0; i < 20; i += 1) { cases += 1; if (CONTRARY[i] === WATCH[i][i]) return { ok: false, cases, fault: `row ${i}` }; }
    return MACH.length === 20 && MACH.every((m) => fate(m, { limit: 60 }).halts !== undefined) ? { ok: true, cases } : { ok: false, cases, fault: 'machines' };
  }),
};

const CAST = [
  part('the Engine\'s card chain', 'loom', 'thread', 'engine', 'a chain of cards orders the mill, and one card rewrites itself to loop', 'a loom whose punched cards choose the threads, the chain closing on itself', 'halting.d11.engine',
    'whether these cards were originated by the loom or only ordered by its first cards is Lovelace\'s open question'),
  part('the same cards, a tune', 'music box', 'brass', 'lovelace', 'the same orders run twice give the same output, card for card', 'a pinned drum that plays the same tune every turn', 'halting.d11.same',
    'determinism does not decide originality; surprise to the builder is not excluded by it'),
  part('rules over rules', 'ribbon', 'chalk', 'metarules', 'three chains of rules, each changing the one below it', 'three ribbons, each shorter and faster, steering the one beneath', 'halting.d11.ladder',
    'the loop shows self-modification, not originality'),
  part('a limit on machines', 'spinning top', 'brass', 'limit', 'no program decides for every program whether it stops', 'will the top ever fall; watching longer never tells', 'halting.d11.contrary',
    'a limit on machines carries to minds only with the premise that minds are machines'),
];

// ---- what holds each scene up (ep15-stand-m.js): thin rods on the channel and solidity of what they hold ----------------------
const byId = (ps) => Object.fromEntries(ps.filter((p) => p.id).map((p) => [p.id, p]));
/** The height of a level path at x (between its two neighbouring points). */
const yAt = (path, x) => { for (let i = 1; i < path.length; i += 1) { const [a, b] = [path[i - 1], path[i]]; if (x <= b[0] || i === path.length - 1) return a[1] + ((b[1] - a[1]) * (x - a[0])) / (b[0] - a[0]); } return path[0][1]; };
const STAND = {
  engineScene: (ps) => { const q = byId(ps); const { frame0, warp, mill, card0 } = q; const lo = frame0.a[1] - frame0.thick + 0.004; const top = warp.paths[0][0][1] + warp.thick + 0.022;
    const chain = { id: 'cards-chain', kind: 'tubes', material: 'thread', grains: false, channel: card0.channel, solid: card0.solid, thick: 0.01, paths: [[...LOOP, LOOP[0]]] };
    return [...ps,
      ...[frame0.a[0], frame0.b[0]].map((x, k) => rod(`frame-leg${k}`, [x, lo, frame0.a[2]], frame0)),
      strut('warp-beam', [frame0.a[0], top, -0.1], [frame0.b[0], top, -0.1], warp),
      rod('mill-post', [mill.pos[0], mill.pos[1], mill.pos[2]], mill),
      ...[-4.5, -3.7].map((x, k) => rod(`store-post${k}`, [LOOM[0] + x + 0.6, q.store0.a[1], -0.076], q.store0)),
      chain, ...[30, 42].map((i, k) => rod(`cards-post${k}`, X(LOOP[i], 0, -0.01, -0.045), chain))]; },
  lovelace: (ps) => { const { base, cloth, flowers, tine0, tine10 } = byId(ps); const lo = base.pos[1] - base.size[1] / 2 + 0.004; const top = base.pos[1] + base.size[1] / 2;
    const comb = strut('tines-comb', X(tine0.a, -0.2, -0.04, 0), X(tine10.a, 0.2, -0.04, 0), tine0);
    const cols = Array.from({ length: 10 }, (_, c) => flowers.points.filter((_, i) => i % 10 === c));
    return [...ps,
      ...[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([sx, sz], k) => rod(`base-leg${k}`, [base.pos[0] + sx * (base.size[0] / 2 - 0.2), lo, base.pos[2] + sz * (base.size[2] / 2 - 0.2)], base)),
      comb, ...[comb.a, comb.b].map((q, k) => rod(`tines-post${k}`, q, comb, { floorY: top })),
      ...[-3.9, -1.3].map((x, k) => rod(`cloth-leg${k}`, [x, yAt(cloth.path, x) - cloth.width / 2 - 0.005, cloth.path[0][2]], cloth)),
      { id: 'flowers-threads', kind: 'tubes', material: 'thread', grains: false, channel: flowers.channel, solid: flowers.solid, straight: true, thick: 0.008,
        paths: cols.map((c) => { const x = c[0][0]; const z = c[0][2]; return [[x, yAt(cloth.path, x), z], [x, Math.min(...c.map((p) => p[1])), z]]; }) }]; },
  metarules: (ps) => { const { rib0, rib1, rib2, cog } = byId(ps); const at = (b, i, z) => [b.path[i][0], b.path[i][1] - 0.005, z];
    return [...ps,
      ...[1, 22].map((i, k) => rod(`rib0-post${k}`, at(rib0, i, 0), rib0)),
      ...[1, 22].map((i, k) => strut(`rib1-leg${k}`, at(rib1, i, -0.04), [rib1.path[i][0], FLOOR, -0.6], rib1)),
      ...[1, 22].map((i, k) => strut(`rib2-leg${k}`, at(rib2, i, -0.12), [rib2.path[i][0], FLOOR, -0.95], rib2)),
      rod('cog-post', [cog.pos[0], cog.pos[1], cog.pos[2]], cog)]; },
  limit: (ps) => { const { topspindle, flute } = byId(ps); const T = 'a table of predictions drawn as dots: a diagram, not an object';
    const fy = (x) => flute.a[1] + ((flute.b[1] - flute.a[1]) * (x - flute.a[0])) / (flute.b[0] - flute.a[0]);
    return [...ps.map((p) => (['halts', 'runs', 'contrary'].includes(p.id) ? floated(p, T) : p)),
      rod('top-post', X(topspindle.a, 0, -0.004, 0), topspindle),
      ...[flute.a[0] + 0.1, flute.b[0] - 0.1].map((x, k) => rod(`flute-post${k}`, [x, fy(x) - flute.thick + 0.004, flute.a[2]], flute)),
      ...ps.filter((p) => /^finger\d$/.test(p.id)).map((p) => strut(`${p.id}-link`, p.a, [p.a[0], fy(p.a[0]) - flute.thick + 0.004, flute.a[2]], p, { thick: 0.015 })),
      ...ps.filter((p) => /^tablet\d$/.test(p.id)).flatMap((p) => [-1, 1].map((sx, k) => rod(`${p.id}-leg${k}`, [p.pos[0] + sx * (p.size[0] / 2 - 0.4), p.pos[1] - p.size[1] / 2 + 0.004, p.pos[2]], p)))]; },
};
/** What a phone shows at each caption: [arrives at, look, span] per scene (js/core/cinema/phone.js; ep07-stand.js phonedPlay). */
export const FRAMES = Object.freeze({
  engine: [[0,[0.03,0.89,-0.05],10.4], [6.2,[0.05,0.35,-0.02],10.4]],
  lovelace: [[0,[0.05,-0.67,0.08],9.8], [6.6,[0.05,0.12,0.02],9.8]],
  metarules: [[0,[-0.01,-1.24,0.06],9.8], [12.1,[0.06,-0.08,0.04],9.8]],
  limit: [[0,[-0.04,0.48,0.02],10.4], [11.8,[0.06,-0.97,0.07],10.4], [22.8,[-0.72,0.02,-0.05],7.8]],
});
const SCENES = phonedScenes([['engineScene', engineScene], ['lovelace', lovelace], ['metarules', metarules], ['limit', limit]].map(([k, s]) => standing(s, STAND[k])), FRAMES);

const DIVE = makeDive({
  id: 'ep15d11', title: 'Can the loom originate?',
  scenes: SCENES,
  credit: { text: 'Analytical Engine; Ada Lovelace; Difference engine, Wikipedia, CC BY-SA 4.0', href: 'https://en.wikipedia.org/wiki/Analytical_engine', note: 'A deep dive of episode 15. Captions are original; every square, run, rule change and table is computed (js/core/geb/lovelace-cinema.js, halting-cinema.js).' },
  cast: CAST, proofs: PROOFS,
});
export const { PLAY, INDEX, CREDIT } = DIVE;
// Our own models, said in the frame (docs/rebuild/geb-study/phase4/audit.md, section 7): the cards are ours, not Babbage's.
export const MODELS = Object.freeze({
  engine: "our toy card machine, not Babbage's card set",
  lovelace: 'our toy cards, run twice',
  metarules: 'our toy: a letter shift with metarules',
  limit: 'our toy table: 20 two-state machines',
});
export const makeEpisode = (o) => withModels(DIVE.makeEpisode(o), MODELS);
const { CAST: CAST_OUT, PROOFS: PROOFS_OUT } = DIVE;
export { CAST_OUT as CAST, PROOFS_OUT as PROOFS };
