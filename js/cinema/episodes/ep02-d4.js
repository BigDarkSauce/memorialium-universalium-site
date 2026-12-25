/**
 * Episode 2, deep dive 4: "Mould, stencil and bucket" (plan s1.dv14, docs/rebuild/geb-study/coverage/s1.json; Chapter II,
 * the pq-system, form and the decision procedure, in our words). It branches from the rule scene. Glass beads on cords:
 * a brass mould casts the first four axioms, a brass yoke drops one bead into the middle and one into the last group, twice;
 * --p--q- finds no parent. An iron stencil passes a well-formed string, jams on three p's, and meets an empty group. A
 * balance rests level for --p---q----- and tips for --p--q-. A string unthreads back toward an axiom and sticks; a bucket
 * fills stage by stage until every new string is longer than the target; a deleting rule makes its stop sign lie.
 * Every string, count and verdict is computed (js/core/geb/pq.js, js/core/geb/pq-dives-cinema.js).
 */
import { span } from '../../core/cinema/timeline.js';
import { string, axiom, isTheorem, parse, theorems } from '../../core/geb/pq.js';
import { chains, wellFormed, allStrings, unthread, bucket } from '../../core/geb/pq-dives-cinema.js';
import { makeDive, indexOf, part, P, fail, FLOOR } from '../dive-kit.js';
import { beadRow, beadString, BEAD } from './ep02-beads.js';

const V = (at, pos, look, s = 6.0) => ({ at, pos, look, span: s });
const up = (local, a, b) => span(local, a, b);
const lit = (local, a, b, c = Infinity, d = Infinity) => up(local, a, b) * (1 - up(local, c, d));
const TOP = -0.2; const X0 = -1.45;
const table = (w = 5.0, d = 3.4) => ({ id: 'table', kind: 'slab', material: 'stone', channel: 1, tint: '#3c3a3a', pos: [0, TOP - 0.2, 0], size: [w, 0.4, d], g: 500 });
const ABOVE = (at, z = 5.6, s = 5.4) => V(at, [0, 4.2, z], [0, -0.3, 0.2], s);

// ---- computed --------------------------------------------------------------------------------------------------------
const STRINGS9 = allStrings(9); const WF9 = STRINGS9.filter(wellFormed);
const TARGET = '--p---q----'; const UN = unthread(TARGET); const B = bucket(TARGET);
const LIAR = '-p--q-'; const BL = bucket(LIAR, { shorten: true });
const GOOD = '--p---q-----'; const JAM = '--p--p--p--q'; const EMPTY = 'p-q-';

export const PLAY = Object.freeze({
  id: 'ep02d4',
  title: 'Mould, stencil and bucket',
  scenes: [
    {
      id: 'mould', dur: 36, title: 'The mould and the yoke',
      beats: [
        { at: 0.4, say: 'A mould casts axioms: x, p, one hyphen, q, then x plus one.' },
        { at: 5.6, say: 'The mould is no axiom itself: x is not a symbol of the system.', concept: 'axiom schema' },
        { at: 10.8, say: 'Fill x with one, two, three, four hyphens: the first four axioms.' },
        { at: 16.0, say: 'One rule: the yoke drops a bead into the middle and the last group.' },
        { at: 21.2, say: 'It needs a theorem on the cord first; alone it makes nothing.' },
        { at: 26.4, say: 'Twice from --p-q---: --p--q----, then --p---q-----, by one route only.' },
        { at: 31.6, say: '--p--q- has no parent: its last group is shorter than the middle.' },
      ],
      camera: [ABOVE(3, 5.6, 5.6), ABOVE(14, 5.2, 5.2), V(26, [0.8, 2.6, 4.2], [0.2, -0.2, 0.9], 3.8), V(36, [0.4, 3.0, 4.6], [0.2, -0.2, 0.7], 4.2)],
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.5, lift: 0.6 }, { at: 10.6, dur: 2.2, stagger: 0.5, lift: 0.4 }, { at: 16.2, dur: 1.2, lift: 0.3 }, { at: 22.4, dur: 1.0, lift: 0.2 }, { at: 27.0, dur: 1.0, lift: 0.2 }, { at: 30.6, dur: 1.0, lift: 0.3 }],
    },
    {
      id: 'stencil', dur: 32, title: 'The stencil',
      beats: [
        { at: 0.4, say: 'Every theorem has one shape: hyphens, p, hyphens, q, hyphens.' },
        { at: 5.6, say: 'Axioms have it and the rule keeps it, so every theorem has it.', concept: 'well-formed' },
        { at: 10.8, say: 'Call that shape well-formed; a stencil checks it at a glance.' },
        { at: 16.0, say: '--p--p--p--q jams: three p\'s, and nothing after q.' },
        { at: 21.2, say: 'Form means what marks reveal; later, form will hide from every stencil.' },
        { at: 26.4, say: 'An empty group? The rule never makes one; the author means positive sums.' },
      ],
      camera: [ABOVE(3, 5.0, 5.0), V(18, [0.4, 3.4, 4.6], [0, -0.3, 0.2], 4.8), V(32, [0, 3.8, 5.0], [0, -0.3, 0.2], 5.0)],
      shots: [{ at: 0.4, dur: 2.8, stagger: 0.5, lift: 0.6 }, { at: 10.6, dur: 1.4, lift: 0.3 }, { at: 15.8, dur: 1.4, lift: 0.3 }, { at: 26.0, dur: 1.4, lift: 0.3 }],
    },
    {
      id: 'balance', dur: 27, title: 'Level means theorem',
      beats: [
        { at: 0.4, say: 'The test: a well-formed string is a theorem when x plus y equals z.' },
        { at: 5.6, say: 'Every axiom passes, and the rule adds one to each side.', concept: 'decision procedure' },
        { at: 10.8, say: 'So every theorem balances. --p--q- tips: no theorem.' },
        { at: 16.0, say: 'The other half: from axiom a, apply the rule b minus one times.' },
        { at: 21.2, say: 'Both halves make the test exact; MIU\'s sieve needed only one.' },
      ],
      camera: [V(4, [0, 0.8, 8.6], [0, 0.1, 0], 5.2), V(27, [-0.6, 0.9, 8.4], [0, 0.1, 0], 5.2)],
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.5, lift: 0.6 }, { at: 10.6, dur: 1.4, lift: 0.3 }],
    },
    {
      id: 'bucket', dur: 37, title: 'Unthreading and the bucket',
      beats: [
        { at: 0.4, say: 'Decidable even before the test: no rule ever shortens a string.' },
        { at: 5.6, say: 'Top-down: undo the rule, step by step, toward a shorter string.' },
        { at: 10.8, say: '--p---q---- unthreads to --p-q--, not the axiom --p-q---: stuck.' },
        { at: 16.0, say: 'Bottom-up: a bucket takes an axiom, then the rule, stage by stage.' },
        { at: 21.2, say: 'Once every new string is longer than the target, it can never come.' },
        { at: 26.4, say: 'Add one shortening rule, and the stop sign starts to lie.' },
        { at: 31.6, say: 'Theorems can still be listed; non-theorems may never be certified.' },
      ],
      camera: [V(4, [-0.2, 2.6, 6.4], [0, -0.5, 0], 5.6), V(12, [-1.0, 2.2, 5.0], [-1.0, -0.4, 0], 4.2), V(20, [1.0, 2.9, 4.2], [1.2, -0.1, 0], 4.0), V(37, [0.2, 3.0, 5.6], [0.2, -0.2, 0], 5.6)],
      shots: [{ at: 0.4, dur: 2.8, stagger: 0.5, lift: 0.6 }, { at: 7.6, dur: 1.0, lift: 0.2 }, { at: 10.4, dur: 1.0, lift: 0.2 }, { at: 16.4, dur: 1.0, lift: 0.2 }, { at: 18.4, dur: 1.0, lift: 0.2 }, { at: 20.4, dur: 1.0, lift: 0.2 }, { at: 22.4, dur: 1.0, lift: 0.2 }, { at: 26.8, dur: 1.4, lift: 0.3 }],
    },
  ],
});

// ---- the mould scene's rows ------------------------------------------------------------------------------------------
const ROWZ = [-1.15, -0.65, -0.15, 0.35]; const DZ = 1.0;
const yoke = (g, from, to) => {
  const [a, b, c] = g; const mid = X0 + (a + b) * BEAD; const last = X0 + (a + b + c + 1) * BEAD; const y = TOP + 0.62;
  return [
    { id: `yoke${from}`, kind: 'bar', material: 'brass', channel: 3, a: [mid, y, DZ], b: [last, y, DZ], thick: 0.035, from, to, g: 60 },
    { id: `yokeA${from}`, kind: 'bar', material: 'brass', channel: 3, a: [mid, y, DZ], b: [mid, y - 0.25, DZ], thick: 0.025, from, to, g: 20 },
    { id: `yokeB${from}`, kind: 'bar', material: 'brass', channel: 3, a: [last, y, DZ], b: [last, y - 0.25, DZ], thick: 0.025, from, to, g: 20 },
    { id: `drop${from}`, kind: 'spheres', material: 'glass', channel: 3, tint: '#f0d080', points: [[mid, y - 0.32, DZ], [last, y - 0.32, DZ]], radius: 0.06, from, to, g: 40 },
  ];
};

// ---- the bucket ------------------------------------------------------------------------------------------------------
const BX = 1.15; const BY = TOP + 0.8;
const layerPoints = (k, n) => Array.from({ length: n }, (_, i) => { const a = (i / n) * Math.PI * 2 + k; const r = n > 1 ? 0.12 + 0.05 * k : 0; return [BX + r * Math.cos(a), TOP + 0.12 + 0.14 * k, r * Math.sin(a)]; });

const SETS = {
  mould: {
    layout: () => [
      table(5.0, 4.0),
      { id: 'mould', kind: 'slab', material: 'brass', channel: 1, pos: [-0.6, TOP + 0.12, -1.75], size: [2.0, 0.24, 0.5], g: 200 },
      { id: 'mouldX', kind: 'text', text: 'xp-qx-', font: 'mono', height: 0.18, material: 'iron', channel: 3, pos: [-0.6, TOP + 0.37, -1.72], rot: [-Math.PI / 2, 0, 0], g: 200 },
      ...[1, 2, 3, 4].flatMap((x, i) => beadRow(`ax${x}`, [x, 1, x + 1], X0, ROWZ[i], TOP, { from: 1 })),
      ...beadRow('d0', [2, 1, 3], X0, DZ, TOP, { from: 2, to: 3 }),
      ...beadRow('d1', [2, 2, 4], X0, DZ, TOP, { from: 3, to: 4 }),
      ...beadRow('d2', [2, 3, 5], X0, DZ, TOP, { from: 4, to: 5 }),
      ...yoke([2, 1, 3], 3, 4), ...yoke([2, 2, 4], 4, 5),
      ...beadString('no', '--p--q-', X0, DZ, TOP, { from: 5, tint: '#e06048' }),
    ],
    labels: (local, end) => {
      const ch = chains(7, 7); const twice = theorems(8).filter((t) => (ch.get(t) ?? 0) !== 1).length;
      return [
        { id: 'x', text: 'x is ours, not the system\'s', at: [-0.6, 0.55, -1.75], tone: 'gold', size: 'xs', alpha: lit(local, 6.0, 6.6, 10.4, 11.0) },
        { id: 'chain', text: `theorems up to 8 hyphens: ${theorems(8).length}, each reached once (${twice} twice)`, at: [0, 0.75, -1.4], tone: 'light', size: 'xs', alpha: lit(local, 27.6, 28.2, 31.2, 31.8) },
        { id: 'no', text: '1 < 2: no axiom, no rule leads here', at: [0.2, 0.3, DZ + 0.3], tone: 'ember', size: 'xs', alpha: end(32.6) },
      ];
    },
  },
  stencil: {
    layout: () => {
      const wins = [[-1.6, -0.5], [-0.32, 0.1], [0.28, 1.6]]; const zs = [-0.22, 0.22]; const y = TOP + 0.3;
      const out = [table(5.0, 2.4)];
      wins.forEach(([a, b], k) => out.push({ id: `win${k}`, kind: 'tubes', material: 'iron', channel: 1, straight: true, paths: [[[a, y, zs[0]], [b, y, zs[0]], [b, y, zs[1]], [a, y, zs[1]], [a, y, zs[0]]]], thick: 0.035, g: 90 }));
      out.push({ id: 'plate', kind: 'tubes', material: 'iron', channel: 1, straight: true, paths: [[[-1.75, y, -0.4], [1.75, y, -0.4]], [[-1.75, y, 0.4], [1.75, y, 0.4]], [[-1.75, y, -0.4], [-1.75, y, 0.4]], [[1.75, y, -0.4], [1.75, y, 0.4]]], thick: 0.05, g: 120 });
      out.push({ id: 'postP', kind: 'bar', material: 'iron', channel: 1, a: [-0.41, y, -0.4], b: [-0.41, y, 0.4], thick: 0.06, g: 40 });
      out.push({ id: 'postQ', kind: 'bar', material: 'iron', channel: 1, a: [0.19, y, -0.4], b: [0.19, y, 0.4], thick: 0.06, g: 40 });
      // a good string sits with p under the first post and q under the second; the jammed one cannot
      const xg = -0.41 - 2 * BEAD; out.push(...beadString('good', GOOD, xg, 0, TOP, { from: 1, to: 2 }));
      out.push(...beadString('jam', JAM, -2.3, 0.8, TOP, { from: 2, to: 3, tint: '#e06048' }));
      out.push(...beadString('empty', EMPTY, -0.41, 0, TOP, { from: 3 }));
      return out;
    },
    labels: (local, end) => [
      { id: 'n', text: `all ${STRINGS9.length.toLocaleString('en')} strings up to 9 marks: ${WF9.length} well-formed`, at: [0, 0.6, -1.0], tone: 'light', size: 'xs', alpha: lit(local, 11.2, 11.8, 15.6, 16.2) },
      { id: 'jam', text: 'three p: no way through', at: [-1.4, 0.4, 0.8], tone: 'ember', size: 'xs', alpha: lit(local, 16.8, 17.4, 25.6, 26.2) },
      { id: 'hide', text: 'Chapter III: shapes no stencil can see', at: [0, 0.6, -1.0], tone: 'dim', size: 'xs', alpha: lit(local, 21.6, 22.2, 25.6, 26.2) },
      { id: 'empty', text: 'p-q-: "zero plus one is one", if empty groups were allowed', at: [0, 0.6, -1.0], tone: 'dim', size: 'xs', alpha: end(27.0) },
    ],
  },
  balance: {
    layout: () => {
      const out = [{ id: 'base', kind: 'slab', material: 'stone', channel: 1, pos: [0, FLOOR + 0.1, 0], size: [2.6, 0.2, 1.0], g: 200 },
        { id: 'post', kind: 'bar', material: 'brass', channel: 1, a: [0, FLOOR + 0.2, 0], b: [0, 1.05, 0], thick: 0.06, g: 120 }];
      const pan = ([a, b, c], from, to) => {
        const tilt = Math.max(-0.28, Math.min(0.28, 0.09 * ((a + b) - c))); const L = 1.25;
        const lp = [-L * Math.cos(tilt), 1.05 - L * Math.sin(tilt), 0]; const rp = [L * Math.cos(tilt), 1.05 + L * Math.sin(tilt), 0];
        const heap = (cx, cy, n) => Array.from({ length: n }, (_, i) => [cx - 0.24 + (i % 4) * 0.16, cy + 0.08 + Math.floor(i / 4) * 0.13, 0.04 * Math.sin(i * 2)]);
        const ly = lp[1] - 0.95; const ry = rp[1] - 0.95;
        return [
          { id: `beam${from}`, kind: 'bar', material: 'brass', channel: 2, a: lp, b: rp, thick: 0.05, from, to, g: 120 },
          { id: `lpan${from}`, kind: 'bowl', material: 'brass', channel: 2, pos: [lp[0], ly, 0], radius: 0.42, depth: 0.12, from, to, g: 120 },
          { id: `rpan${from}`, kind: 'bowl', material: 'brass', channel: 2, pos: [rp[0], ry, 0], radius: 0.42, depth: 0.12, from, to, g: 120 },
          { id: `lc${from}`, kind: 'bar', material: 'brass', channel: 2, a: lp, b: [lp[0], ly, 0], thick: 0.012, from, to, grains: false },
          { id: `rc${from}`, kind: 'bar', material: 'brass', channel: 2, a: rp, b: [rp[0], ry, 0], thick: 0.012, from, to, grains: false },
          { id: `lbeads${from}`, kind: 'spheres', material: 'glass', channel: 3, points: heap(lp[0], ly, a + b), radius: 0.07, from, to, g: 160 },
          { id: `rbeads${from}`, kind: 'spheres', material: 'glass', channel: 3, points: heap(rp[0], ry, c), radius: 0.07, from, to, g: 160 },
          { id: `plaque${from}`, kind: 'slab', material: 'stone', channel: 1, pos: [0, -1.25, 0.55], size: [2.4, 0.45, 0.08], from, to, g: 160 },
          { id: `str${from}`, kind: 'text', text: string(a, b, c), font: 'mono', height: 0.28, material: 'gold', channel: 3, pos: [0, -1.27, 0.72], from, to, g: 400 },
        ];
      };
      out.push(...pan([2, 3, 5], 0, 1), ...pan([2, 2, 1], 1, Infinity));
      return out;
    },
    labels: (local, end) => [
      { id: 'lv', text: '2 + 3 against 5: level', at: [0, 1.9, 0], tone: 'gold', size: 'xs', alpha: lit(local, 3.6, 4.2, 10.4, 11.0) },
      { id: 'tp', text: '2 + 2 against 1: it tips', at: [0, 1.9, 0], tone: 'ember', size: 'xs', alpha: lit(local, 12.4, 13.0, 15.6, 16.2) },
      { id: 'up', text: `--p-q--- → --p--q---- → --p---q-----`, at: [0, 1.9, 0], tone: 'light', size: 'xs', alpha: lit(local, 16.4, 17.0, 20.8, 21.4) },
      { id: 'all', text: '1000 triples up to 10: theorem exactly when a + b = c', at: [0, 1.9, 0], tone: 'gold', size: 'xs', alpha: end(21.6) },
    ],
  },
  bucket: {
    layout: () => {
      const out = [table(5.4, 2.2)];
      UN.path.forEach((s, k) => out.push(...beadString(`un${k}`, s, -2.1, -0.2, TOP, { from: k, to: k + 1 < UN.path.length ? k + 1 : Infinity, ...(k === UN.path.length - 1 ? { tint: '#e06048' } : {}) })));
      out.push({ id: 'bucket', kind: 'bowl', material: 'brass', channel: 1, pos: [BX, BY, 0], radius: 0.62, depth: 0.78, g: 260 });
      B.layers.forEach((layer, k) => out.push({ id: `layer${k}`, kind: 'spheres', material: 'glass', channel: 2, tint: ['#9fd0ff', '#b0f0c0', '#f0e0a0', '#f0b0a0'][k % 4], points: layerPoints(k, layer.length), radius: 0.07, from: 3 + k, g: 50 }));
      out.push({ id: 'stopPost', kind: 'bar', material: 'iron', channel: 3, a: [2.35, TOP, -0.3], b: [2.35, 0.75, -0.3], thick: 0.03, from: 6, to: 7, g: 40 });
      out.push({ id: 'stop', kind: 'disc', material: 'brass', channel: 3, tint: '#c04030', pos: [2.35, 0.95, -0.3], radius: 0.26, thick: 0.05, from: 6, to: 7, g: 80 });
      out.push({ id: 'stopT', kind: 'text', text: 'STOP', font: 'mono', height: 0.14, material: 'chalk', channel: 3, pos: [2.35, 0.95, -0.15], from: 6, to: 7, g: 120 });
      out.push({ id: 'knife', kind: 'bar', material: 'iron', channel: 3, a: [2.4, 0.9, 0.2], b: [1.6, -0.2, 0.1], thick: 0.04, from: 7, g: 60 });
      out.push({ id: 'liarStop', kind: 'disc', material: 'brass', channel: 3, tint: '#c04030', pos: [2.35, 0.95, -0.3], radius: 0.26, thick: 0.05, from: 7, alpha: 0.5, g: 80 });
      out.push(...beadString('liar', LIAR, -2.1, 0.7, TOP, { from: 7 }));
      return out;
    },
    labels: (local, end) => [
      { id: 'un', text: `${UN.path.at(-1)} is not the axiom ${axiom(parse(TARGET).x)}`, at: [-1.6, 0.55, -0.2], tone: 'ember', size: 'xs', alpha: lit(local, 11.6, 12.2, 15.8, 16.4) },
      ...B.layers.map((l, k) => ({ id: `st${k}`, text: `stage ${k + 1}: new lengths ${[...new Set(l.map((s) => s.length))].join(', ')}`, at: [BX, 1.35, 0], tone: k === B.layers.length - 1 ? 'gold' : 'light', size: 'xs', alpha: lit(local, 16.8 + 2 * k, 17.2 + 2 * k, k === B.layers.length - 1 ? 26.2 : 18.6 + 2 * k, k === B.layers.length - 1 ? 26.8 : 19.0 + 2 * k) })),
      { id: 'tgt', text: `target ${TARGET}, length ${TARGET.length}: never coming`, at: [BX, 1.35, 0], tone: 'gold', size: 'xs', alpha: lit(local, 23.0, 23.6, 26.2, 26.8) },
      { id: 'liar', text: `deleting rule: ${LIAR} rejected at stage ${BL.stage}, wrongly`, at: [0, 1.1, 0], tone: 'ember', size: 'xs', alpha: end(27.6) },
    ],
  },
};

export const INDEX = indexOf(PLAY);
export const CREDIT = Object.freeze({
  text: 'Decidability (logic); MU puzzle, Wikipedia, CC BY-SA 4.0',
  href: 'https://en.wikipedia.org/wiki/Decidability_(logic)',
  note: 'A deep dive of episode 2 (Chapter II, in our words). Beads are hyphens, brass posts p and q. Every string, derivation, count and bucket stage is computed by the pq-system; the deleting rule is our own example of what breaks the procedures.',
});

const SUMS = (() => { const found = new Set(); for (let x = 1; x <= 10; x += 1) { let s = axiom(x); for (let k = 0; k < 10; k += 1) { found.add(s); s = string(x, k + 2, x + k + 2); } } return found; })();
export const PROOFS = Object.freeze({
  'pq.unique': P('every theorem with up to 8 hyphens in its last group is reached from exactly one axiom by exactly one number of rule steps, and --p--q- from none', () => {
    let cases = 0; const ch = chains(8, 8);
    for (const t of theorems(8)) { cases += 1; if (ch.get(t) !== 1) return fail(cases, t); }
    if (ch.has('--p--q-')) return fail(cases, 'a parent for --p--q-');
    return { ok: true, cases };
  }),
  'pq.form': P('over all strings of -, p and q up to 9 marks, the scan for well-formedness agrees with the pattern, and every theorem among them is well-formed', () => {
    let cases = 0;
    for (const s of STRINGS9) { cases += 1; if (wellFormed(s) !== Boolean(parse(s)) || (isTheorem(s) && !wellFormed(s))) return fail(cases, s); }
    return { ok: true, cases };
  }, { cases: STRINGS9.length, domain: 'every string over -, p, q of length 1 to 9 (3 + 9 + ... + 19683)' }),
  'pq.sum': P('for every a, b, c from 1 to 10 the string is reached by the axioms and the rule exactly when a + b = c', () => {
    let cases = 0;
    for (let a = 1; a <= 10; a += 1) for (let b = 1; b <= 10; b += 1) for (let c = 1; c <= 10; c += 1) { cases += 1; if (SUMS.has(string(a, b, c)) !== (a + b === c)) return fail(cases, string(a, b, c)); }
    return { ok: true, cases };
  }, { cases: 1000, domain: 'all a, b, c from 1 to 10' }),
  'pq.bucket': P('on every well-formed string up to 12 marks, unthreading and the bucket give the same verdict as the count; with a deleting rule the bucket\'s stop sign wrongly rejects -p--q-', () => {
    let cases = 0;
    for (let x = 1; x <= 8; x += 1) for (let y = 1; y <= 8; y += 1) for (let z = 1; z <= 8; z += 1) {
      if (x + y + z > 10) continue; cases += 1; const s = string(x, y, z);
      const a = unthread(s).verdict === 'theorem'; const b = bucket(s).verdict === 'theorem';
      if (a !== isTheorem(s) || b !== isTheorem(s)) return fail(cases, s);
    }
    cases += 1; if (BL.verdict !== 'nontheorem') return fail(cases, 'the deleting rule did not mislead');
    return { ok: true, cases };
  }),
});

export const ANCHORS = Object.freeze({ domain: 'Workshop tools', anchors: Object.freeze([
  Object.freeze({ noun: 'stencil', shares: 'passes only marks that fit its windows' }),
  Object.freeze({ noun: 'vessel', shares: 'fills layer by layer, longer strings always on top' }),
  Object.freeze({ noun: 'cord', shares: 'beads threaded on it can be added or unthreaded one by one' }),
]) });

export const CAST = Object.freeze([
  part('the axiom schema', 'mould', 'brass', 'mould', 'a pattern with a variable that casts infinitely many axioms', 'a brass mould that casts bead strings of x, one, x + 1', 'pq.unique',
    'the mould is a thing on the table; the schema is a sentence about the system, written with a letter the system lacks'),
  part('a hyphen', 'bead', 'glass', 'mould', 'one hyphen counts one', 'one glass bead on the cord', 'pq.sum',
    'we see beads and count them; the rule only knows positions, and the counting is ours'),
  part('well-formedness', 'stencil', 'iron', 'stencil', 'a shape checked by one scan of the marks', 'an iron stencil with three windows and two posts', 'pq.form',
    'a stencil sees form at a glance; Chapter III finds sets whose form no stencil and no finite check can see'),
  part('the decision procedure', 'balance', 'brass', 'balance', 'a theorem exactly when x + y = z', 'a beam that rests level exactly when the pans weigh the same', 'pq.sum',
    'the balance does arithmetic the system cannot do; the system decides by unthreading its own rule'),
  part('the bottom-up procedure', 'vessel', 'brass', 'bucket', 'list theorems stage by stage and stop when all new ones are too long', 'a bucket filling in layers until a layer passes the target length', 'pq.bucket',
    'the stop works only while no rule shortens; with one, a short string may come arbitrarily late'),
]);

export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });
