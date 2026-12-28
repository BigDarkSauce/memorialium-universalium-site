/**
 * Episode 16, deep dive 5: "The self-symbol, borrowed code and Lucas" (plan s4.dv13, docs/rebuild/geb-study/coverage/s4.json).
 * It branches from the flame and takes up Chapter XII's account of the self: watchers who need watchers, until one symbol
 * models the system that holds it; subsystems that borrow one shared symbol as a quartet borrows the orchestra's horn;
 * tiles that seem to choose their own shapes while the artist's judgement decides; and Lucas's claim that a machine shown
 * its own Gödel question must grow a new part. Every count is computed (js/core/geb/self-cinema.js).
 */
import { unwatched, recall, interleave, MEMORIES, tile, tiles, CANDIDATES, matched, machine, withOwnOutput, godelOf } from '../../core/geb/self-cinema.js';
import { makeDive, indexOf, part, P, fail } from './ep16-kit.js';
import { legs, rod, bracket, floated, phonedPlay } from './ep16-stand-b.js';
// tubes paths meant to curve (the renderer runs a smooth curve through them): why each is smooth
const SMOOTH_CORD = 'a speaking cord sags';

const fadeIn = (local, a, b) => { const u = Math.min(1, Math.max(0, (local - a) / (b - a))); return u * u * (3 - 2 * u); };
const VIEW = (pos, look, span = 8.6) => ({ pos, look, span });

// ---- watchers round a flame ---------------------------------------------------------------------------------------
const WICK = [0, -0.55, 0]; const NM = 6; const MR = 2.5;
const mirrorAt = (k) => { const a = Math.PI * (0.95 + (k / (NM - 1)) * 1.1); return [MR * Math.cos(a), 0.1, MR * Math.sin(a) * 0.8]; };
/** A pane faces what it watches: the flame for the first, the pane before it for the rest. */
const facing = (k) => { const p = mirrorAt(k); const q = k === 0 ? [0, 0, 0] : mirrorAt(k - 1); return Math.atan2(q[0] - p[0], q[2] - p[2]); };
const shown = (local) => Math.max(1, Math.min(NM, Math.floor((local - 3.6) / 1.5) + 1));
const CLOSE = 20.0;
const flame = (h = 1) => ({ id: 'flame', kind: 'cloud', material: 'fire', body: false, g: 700, points: (j, count) => {
  const s = (j / count) ** 0.8; const r = 0.22 * Math.sin(Math.PI * Math.min(1, 0.15 + s)) ** 0.6 * (1 - s) ** 0.5; const a = j * 2.399;
  return [WICK[0] + r * Math.cos(a), WICK[1] + 0.1 + s * 0.85 * h, r * Math.sin(a) * 0.8];
} });
const candle = (x = 0, ch = 2) => ({ id: `candle${x}`, kind: 'bar', material: 'wax', channel: ch, a: [x, -1.85, 0], b: [x, WICK[1], 0], thick: 0.26, g: 300 });

// ---- a borrowed horn -------------------------------------------------------------------------------------------------
const HORN = Array.from({ length: 60 }, (_, i) => { const u = i / 59; const a = u * Math.PI * 5; return [0.55 * Math.cos(a) * (1 - 0.3 * u), 0.3 + 0.55 * Math.sin(a) * (1 - 0.3 * u), 0.25 * u - 0.1]; });
const ME = [-3.0, 0.0, 0]; const FRIEND = [3.0, 0.0, 0];
const cluster = (c, n, seed) => Array.from({ length: n }, (_, i) => { const a = i * 2.4 + seed; const r = 0.25 + 0.55 * ((i * 37) % 11) / 11; return [c[0] + r * Math.cos(a), c[1] + r * Math.sin(a) * 0.9, c[2] + 0.2 * Math.sin(i)]; });
const CONSTELLATION = 'a constellation of symbols inside a mind, not a thing on the stage';
const CALLS = [{ caller: 'me', symbol: 'mountain' }, { caller: 'friend', symbol: 'mountain' }];
const ANSWERS = interleave(CALLS);
const callerAt = (local) => (local < 13 ? null : Math.floor((local - 13) / 2.2) % 2 === 0 ? 'me' : 'friend');

// ---- tiles that seem to choose their shapes --------------------------------------------------------------------------
const TS = 0.95; const T0 = [-3.6, -1.7, -0.6];
const SKETCH = 'a sketch of the tiling drawn in the air, a diagram';
const ACCEPTED = CANDIDATES.filter(matched); const REJECTED = CANDIDATES.filter((c) => !matched(c));
const SHOW_OK = ACCEPTED[1]; const SHOW_BAD = REJECTED[0];
/** A tile outline at a place in the vertical picture plane (x right, y up), scaled. */
const outline = (edges, at, s = 0.8, z = 0.1) => { const p = tile(edges); return [...p, p[0]].map(([x, y]) => [at[0] + x * s, at[1] + y * s, z]); };
const crawlAt = (local) => { const u = fadeIn(local, 5.0, 11.0); return [-2.6 + 1.2 * u, -1.55 + 1.6 * Math.sin(Math.PI * Math.min(1, u * 0.9)) + 0.6 * u, 0.2]; };

// ---- Lucas's machine -------------------------------------------------------------------------------------------------
const PARTS0 = 3; const partsAt = (local) => PARTS0 + Math.max(0, Math.min(6, Math.floor((local - 9.4) / 2.6) + 1));
const gearAt = (i) => [-3.4 + i * 0.72, -0.2 + (i % 2) * 0.3, 0];
const TOPICS = Object.freeze([['Carroll\'s regress', 'Two-Part Invention'], ['Gödel', 'Chapter XIV'], ['Lucas answered', 'Chapter XV'], ['Church, Turing', 'Chapter XVII'], ['AI', 'Chapters XVIII–XIX']]);

// what a phone shows at each caption: [arrives at, look, span] (js/core/cinema/phone.js; ep07-stand.js phonedPlay)
const FRAMES = Object.freeze({
  watcher: [[0, [0.03, 0.75, -0.91], 7.4], [6.7, [0.05, -0.63, -0.49], 7.4]],
  horn: [[0, [0.07, 1.38, -0.11], 9], [6, [0.01, -0.49, 0.15], 9]],
  tiles: [[0, [0.26, 0.97, -0.21], 9.2], [6, [0.28, -0.55, 0.09], 9.2], [12, [0.29, -0.06, 0.01], 9.2]],
  machine: [[0, [0.03, 1.23, -0.14], 9], [6.4, [-0.03, -0.77, 0.06], 9], [11, [0.1, -0.3, 0.05], 7.8], [29.8, [0.2, 0.9, 0], 7.4]],
});
export const PLAY = Object.freeze(phonedPlay({
  id: 'ep16d5',
  title: 'The self-symbol, borrowed code and Lucas',
  scenes: [
    {
      id: 'watcher', dur: 34, title: 'Who watches?',
      beats: [
        { at: 0.4, say: 'Symbols flicker in a brain. Surely someone must watch them?' },
        { at: 5.0, say: 'Add a watcher, a mirror. But who watches the mirror?' },
        { at: 9.8, say: 'Another, and another: however many, the last is unwatched.' },
        { at: 14.8, say: 'A soul would stop the regress by fiat. The chapter declines.' },
        { at: 20.0, say: 'Instead one symbol models the system that holds it. The chain closes.', concept: 'self-symbol' },
        { at: 25.4, say: 'A brain needs a symbol for its body, and symbols for its symbols.' },
        { at: 30.4, say: 'That loop is the I, in this account.' },
      ],
      camera: [{ at: 3, ...VIEW([0, 2.6, 8.4], [0, -0.2, -0.6], 7.4) }, { at: 34, ...VIEW([1.4, 3.2, 7.8], [0, -0.2, -0.6], 7.4) }],
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }],
    },
    {
      id: 'horn', dur: 32, title: 'A borrowed horn',
      beats: [
        { at: 0.4, say: 'A subsystem: a constellation of symbols that can run itself.' },
        { at: 5.2, say: 'The self-symbol may be the most complex of all.' },
        { at: 9.6, say: 'To model a friend, it need not copy the symbol mountain.' },
        { at: 14.4, say: 'It borrows it, as a quartet borrows the orchestra\'s horn.' },
        { at: 19.6, say: 'The same code, two interpreters: each call answers to its caller.' },
        { at: 25.0, say: 'Calls interleave without mixing, like two tunes in one head.' },
      ],
      camera: [{ at: 3, ...VIEW([0, 1.4, 10.2], [0, 0.2, 0], 9.0) }, { at: 32, ...VIEW([-0.6, 1.8, 9.8], [0, 0.2, 0], 9.0) }],
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }],
    },
    {
      id: 'tiles', dur: 30, title: 'Creatures that choose their shapes',
      beats: [
        { at: 0.4, say: 'Escher said his tile creatures seemed to choose their own shapes.' },
        { at: 5.2, say: 'Here a tile crawls out of the floor, bending its edges.' },
        { at: 10.4, say: `Forty bent shapes tried: ${ACCEPTED.length} still fill the plane, ${REJECTED.length} leave gaps.` },
        { at: 16.0, say: 'An iron frame decides which may stay: the artist\'s judgement.' },
        { at: 21.4, say: 'So take his remark with salt: the subsystems are still Escher.' },
        { at: 26.2, say: 'When a subsystem acts, the I is acting.' },
      ],
      camera: [{ at: 3, ...VIEW([0.4, 1.6, 10.0], [0.2, -0.2, 0], 9.2) }, { at: 30, ...VIEW([1.0, 2.0, 9.6], [0.4, 0, 0], 9.2) }],
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }],
    },
    {
      id: 'machine', dur: 34, title: 'Lucas and the new part',
      beats: [
        { at: 0.4, say: 'Lucas: a mind knows it knows; the questions run out, not the answers.' },
        { at: 5.6, say: 'For him a mind is one whole; its parts are only metaphor.' },
        { at: 10.4, say: 'Show a machine its own Gödel question: answering needs a new part.' },
        { at: 15.6, say: 'That makes a new machine, with a new question. And again.' },
        { at: 20.6, say: 'A mind, he says, takes itself into account and stays itself.' },
        { at: 25.4, say: 'This is Lucas\'s view; Chapter XV replies.' },
        { at: 29.4, say: 'His two pages jumble five topics the book takes up later.' },
      ],
      camera: [{ at: 3, ...VIEW([0, 1.2, 10.0], [0, 0.1, 0], 9.0) }, { at: 34, ...VIEW([0.8, 1.6, 9.6], [0, 0.3, 0], 9.0) }],
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }],
    },
  ],
}, FRAMES));

const SETS = {
  watcher: {
    layout: (local) => {
      const n = shown(local); const out = [
        { id: 'floor', kind: 'slab', material: 'stone', channel: 1, pos: [0, -1.95, -0.6], size: [7.0, 0.14, 4.0], g: 500 },
        candle(0), flame(),
      ];
      for (let k = 0; k < NM; k += 1) {
        const pane = { id: `pane${k}`, kind: 'slab', material: 'glass', channel: 3, pos: mirrorAt(k), size: [0.9, 1.4, 0.05], rot: [0, facing(k), 0], alpha: k < n ? 1 : 0, g: 140 };
        // each watcher's pane stands on a thin post; once the ring closes, a short bracket ties its top to the ring
        const [px, py, pz] = pane.pos; const a = Math.PI * (0.95 + (k / (NM - 1)) * 1.1);
        out.push(pane, rod(`watcher-pane${k}-post`, [px, py - 0.7, pz], pane, { floorY: -1.88 }));
        out.push(bracket(`watcher-pane${k}-bracket`, [px, py + 0.7, pz], [MR * 1.06 * Math.cos(a), 0.95 - 0.02, MR * 1.06 * Math.sin(a) * 0.8], { channel: 2, alpha: fadeIn(local, CLOSE, CLOSE + 1.4) }));
      }
      out.push({ id: 'ring', kind: 'band', material: 'gold', channel: 2, path: Array.from({ length: 36 }, (_, i) => { const a = (i / 36) * Math.PI * 2; return [MR * 1.06 * Math.cos(a), 0.95, MR * 1.06 * Math.sin(a) * 0.8]; }), width: 0.08, twist: 0, closed: true, alpha: fadeIn(local, CLOSE, CLOSE + 1.4), g: 200 });
      out.push(floated({ id: 'self', kind: 'spheres', material: 'gold', channel: 2, points: [[0, 0.95, 0]], radius: 0.16, alpha: fadeIn(local, CLOSE, CLOSE + 1.4), g: 60 }, 'the self-symbol: a symbol shown above the flame it models, not a thing'));
      return out;
    },
    labels: (local, end) => {
      const n = shown(local); const closed = local >= CLOSE;
      const out = [];
      for (let k = 0; k < NM; k += 1) if (k < n && !closed) out.push({ id: `w${k}`, text: k === n - 1 ? 'who watches me?' : 'watched', at: [mirrorAt(k)[0], 1.1, mirrorAt(k)[2]], tone: k === n - 1 ? 'ember' : 'dim', size: 'xs', alpha: end(4.0) });
      out.push({ id: 'left', text: `${closed ? NM : n} watchers · unwatched: ${unwatched(closed ? NM : n, { closed })}`, at: [0, 2.25, -0.6], tone: closed ? 'gold' : 'light', size: 'sm', alpha: end(4.2) });
      out.push({ id: 'regress', text: `20 watchers: still ${unwatched(20)} unwatched`, at: [0, 1.85, -0.6], tone: 'ember', size: 'xs', alpha: fadeIn(local, 12.0, 12.6) * (1 - fadeIn(local, 19.4, 20.0)) });
      out.push({ id: 'sym', text: 'self-symbol: models its holder', at: [0, 1.35, 0], tone: 'gold', size: 'xs', alpha: fadeIn(local, CLOSE + 0.8, CLOSE + 1.4) * end(0) });
      return out;
    },
  },
  horn: {
    layout: (local) => {
      const who = callerAt(local);
      return [
        { id: 'stage', kind: 'slab', material: 'stone', channel: 1, pos: [0, -1.7, 0], size: [8.6, 0.2, 2.4], g: 500 },
        { id: 'horn', kind: 'tubes', material: 'brass', channel: 2, paths: [HORN], thick: 0.07, g: 420 },
        // the bell sits on the horn's end and opens out of it (it hung a little in front, turned the other way)
        { id: 'bell', kind: 'bowl', material: 'brass', channel: 2, pos: [HORN.at(-1)[0], HORN.at(-1)[1], HORN.at(-1)[2] + 0.07 + 0.3], radius: 0.38, depth: 0.3, rot: [Math.PI / 2, 0, 0], g: 160 },
        { id: 'stand', kind: 'bar', material: 'iron', channel: 1, a: [0, -1.6, 0], b: [0, -0.3, 0], thick: 0.05, g: 60 },
        // a thin iron foot plate spreads the stand on the stage
        { id: 'horn-stand-foot', kind: 'disc', material: 'iron', tint: '#4a4440', channel: 1, grains: false, pos: [0, -1.585, 0], radius: 0.3, thick: 0.03, rot: [Math.PI / 2, 0, 0] },
        floated({ id: 'me', kind: 'spheres', material: 'glass', channel: 3, points: cluster(ME, 9, 0.3), radius: 0.17, g: 300 }, CONSTELLATION),
        floated({ id: 'friend', kind: 'spheres', material: 'gold', channel: 3, points: cluster(FRIEND, 9, 1.1), radius: 0.17, g: 300 }, CONSTELLATION),
        { id: 'cord-me', kind: 'tubes', smooth: SMOOTH_CORD, material: 'thread', channel: 1, paths: [[[-0.5, 0.2, 0], [-1.6, 0.7, 0.2], [ME[0] + 0.7, ME[1] + 0.2, 0]]], thick: 0.03, alpha: who === 'me' ? 1 : who ? 0.15 : 0, g: 80 },
        { id: 'cord-fr', kind: 'tubes', smooth: SMOOTH_CORD, material: 'thread', channel: 1, paths: [[[0.5, 0.2, 0], [1.6, 0.7, 0.2], [FRIEND[0] - 0.7, FRIEND[1] + 0.2, 0]]], thick: 0.03, alpha: who === 'friend' ? 1 : who ? 0.15 : 0, g: 80 },
        { id: 'notes', kind: 'cloud', material: 'light', body: false, g: 300, points: (j, count) => { const u = j / count; const a = u * 9; return [Math.sin(a) * 0.3 * u + (u - 0.5) * 6.4, 1.6 + 0.25 * Math.sin(a * 1.7), 0.3]; } },
      ];
    },
    labels: (local, end) => {
      const who = callerAt(local);
      return [
        { id: 'sym', text: 'symbol: mountain', at: [0, 1.15, 0.2], tone: 'gold', size: 'sm', alpha: fadeIn(local, 9.8, 10.4) * end(0) },
        { id: 'me', text: 'me', at: [ME[0], ME[1] + 1.15, 0], tone: 'light', size: 'sm', alpha: end(1.0) },
        { id: 'fr', text: 'my model of a friend', at: [FRIEND[0], FRIEND[1] + 1.15, 0], tone: 'gold', size: 'xs', alpha: end(1.4) },
        { id: 'ans', text: who ? `called by ${who === 'me' ? 'me' : 'the friend-model'}: ${recall('mountain', who)[0]}` : '', at: [0, -1.05, 0.6], tone: who === 'me' ? 'light' : 'gold', size: 'xs', alpha: end(13.2) },
        { id: 'inter', text: `interleaved: ${ANSWERS[0].length + ANSWERS[1].length} answers, none mixed`, at: [0, 2.3, 0], tone: 'light', size: 'xs', alpha: fadeIn(local, 25.2, 25.8) * end(0) },
      ];
    },
  },
  tiles: {
    layout: (local) => {
      const out = [];
      for (let i = 0; i < 8; i += 1) for (let j = 0; j < 3; j += 1) out.push({ id: `t${i}-${j}`, kind: 'slab', material: 'stone', channel: 1, pos: [T0[0] + i * TS, T0[1], T0[2] + j * TS * 0.9], size: [TS * 0.94, 0.1, TS * 0.84], alpha: i === 1 && j === 2 ? 1 - fadeIn(local, 4.6, 5.4) : 1, g: 30 });
      // four short feet under the corner tiles carry the tile floor (the tiles touch edge to edge)
      for (const [i, j] of [[0, 0], [7, 0], [0, 2], [7, 2]]) out.push(rod(`tiles-foot${i}${j}`, [T0[0] + i * TS, T0[1] - 0.05, T0[2] + j * TS * 0.9], { channel: 1 }));
      const c = crawlAt(local);
      const bend = fadeIn(local, 6.0, 10.0);
      const live = { bottom: SHOW_OK.bottom * bend, top: SHOW_OK.top * bend, left: SHOW_OK.left * bend, right: SHOW_OK.right * bend };
      out.push(floated({ id: 'creature', kind: 'tubes', material: 'root', channel: 2, paths: [outline(live, c, 0.8, 0.25)], thick: 0.05, straight: true, g: 200 }, 'the tile creature crawling out of the floor, mid-leap'));
      // the accepted shape fills a patch; the rejected one leaves a gap
      const patch = []; for (let i = 0; i < 3; i += 1) for (let j = 0; j < 2; j += 1) patch.push(outline(SHOW_OK, [0.7 + i * 0.8, 0.1 + j * 0.8], 0.8));
      out.push(floated({ id: 'patch', kind: 'tubes', material: 'chalk', channel: 1, paths: patch, thick: 0.03, straight: true, alpha: fadeIn(local, 10.6, 11.6), g: 400 }, SKETCH));
      const bad = []; for (let i = 0; i < 2; i += 1) for (let j = 0; j < 2; j += 1) bad.push(outline(SHOW_BAD, [-3.2 + i * 0.8, 0.5 + j * 0.8], 0.8));
      out.push(floated({ id: 'bad', kind: 'tubes', material: 'thread', channel: 1, tint: '#c0644a', paths: bad, thick: 0.03, straight: true, alpha: fadeIn(local, 11.4, 12.4), g: 300 }, SKETCH));
      const judge = { id: 'judge', kind: 'grid', material: 'iron', channel: 2, xs: [0.5, 1.3, 2.1, 2.9, 3.7], ys: [2.05, 0.0], z: 0.35, thick: 0.035, alpha: fadeIn(local, 16.0, 17.0), g: 200 };
      // the frame stands on two posts: on the tile floor where it lies over it, else on the ground
      out.push(judge, ...[0.5, 3.7].map((x, k) => rod(`tiles-judge-post${k}`, [x, -0.035, 0.35], judge, { floorY: x < T0[0] + 7 * TS + TS * 0.47 ? T0[1] + 0.05 : -1.9 })));
      return out;
    },
    labels: (local, end) => [
      { id: 'ok', text: `fills the plane: ${ACCEPTED.length} of ${CANDIDATES.length}`, at: [1.9, 2.45, 0], tone: 'gold', size: 'xs', alpha: fadeIn(local, 11.0, 11.6) * end(0) },
      { id: 'bad', text: `gaps and overlaps: ${REJECTED.length}`, at: [-2.4, 2.45, 0], tone: 'ember', size: 'xs', alpha: fadeIn(local, 11.8, 12.4) * end(0) },
      { id: 'jd', text: 'the artist\'s judgement', at: [2.1, -0.35, 0.4], tone: 'light', size: 'xs', alpha: fadeIn(local, 16.4, 17.0) * end(0) },
      { id: 'rule', text: 'stays only if opposite edges match', at: [0, -2.35, 0.6], tone: 'light', size: 'xs', alpha: fadeIn(local, 17.4, 18.0) * end(0) },
    ],
  },
  machine: {
    layout: (local) => {
      const n = partsAt(local); const base = { id: 'base', kind: 'slab', material: 'stone', channel: 1, pos: [-0.6, -1.4, 0], size: [6.6, 0.4, 1.6], g: 500 }; const out = [
        base, ...legs('machine-base', base, { inset: 0.4 }),
        candle(3.7, 1), { ...flame(), points: (j, count) => { const s = (j / count) ** 0.8; const r = 0.22 * Math.sin(Math.PI * Math.min(1, 0.15 + s)) ** 0.6 * (1 - s) ** 0.5; const a = j * 2.399; return [3.7 + r * Math.cos(a), WICK[1] + 0.1 + s * 0.85, r * Math.sin(a) * 0.8]; } },
      ];
      for (let i = 0; i < PARTS0 + 6; i += 1) {
        const gear = { id: `gear${i}`, kind: 'gear', material: i < PARTS0 ? 'brass' : 'gold', channel: 2, pos: gearAt(i), radius: 0.42, teeth: 8, angle: (i % 2 ? -1 : 1) * local * 0.7 + (i % 2) * 0.39, thick: 0.18, alpha: i < n ? fadeIn(local, i < PARTS0 ? 0 : 9.4 + (i - PARTS0) * 2.6, i < PARTS0 ? 0.01 : 10.2 + (i - PARTS0) * 2.6) : 0, g: 140 };
        // each gear turns on an axle post behind it, down to the base
        out.push(gear, rod(`machine-gear${i}-axle`, [gear.pos[0], gear.pos[1], -0.09 - 0.026], gear, { floorY: -1.2 }));
      }
      return out;
    },
    labels: (local, end) => {
      const n = partsAt(local); const gone = 1 - fadeIn(local, 29.0, 29.6);
      const out = [
        { id: 'n', text: `machine ${n - PARTS0 + 1}: ${n} parts`, at: [-0.6, 1.25, 0], tone: 'light', size: 'sm', alpha: end(1.0) * gone },
        { id: 'q', text: local > 10.4 ? `its question needs part ${n + 1}` : '', at: [-0.6, 0.85, 0], tone: 'ember', size: 'xs', alpha: end(10.6) * (1 - fadeIn(local, 24.8, 25.4)) },
        { id: 'c', text: 'the candle only brightens', at: [3.7, 0.75, 0], tone: 'gold', size: 'xs', alpha: fadeIn(local, 20.8, 21.4) * (1 - fadeIn(local, 28.8, 29.4)) },
        { id: 'lucas', text: 'Lucas\'s view', at: [-0.6, 2.0, 0], tone: 'dim', size: 'xs', alpha: fadeIn(local, 25.6, 26.2) * gone },
      ];
      TOPICS.forEach(([t, ch], i) => out.push({ id: `tp${i}`, text: `${t} · ${ch}`, at: [-0.6, 2.5 - i * 0.36, 0], tone: i === 2 ? 'gold' : 'light', size: 'xs', alpha: fadeIn(local, 29.6 + i * 0.5, 30.0 + i * 0.5) * end(0) }));
      return out;
    },
  },
};

export const INDEX = indexOf(PLAY);
export const CREDIT = Object.freeze({
  text: 'J. R. Lucas, "Minds, Machines and Gödel" (1961); Reentrancy (computing); Tessellation, Wikipedia, CC BY-SA 4.0',
  href: 'https://en.wikipedia.org/wiki/Reentrancy_(computing)',
  note: 'A deep dive of episode 16. Captions are original; Lucas\'s view is stated as his. The tiles are our own, not Escher\'s; every count is computed.',
});

const ORDERS = []; const PAIRS = [['me', 'mountain'], ['friend', 'mountain'], ['me', 'river'], ['friend', 'river']];
for (let len = 1; len <= 3; len += 1) for (let code = 0; code < 4 ** len; code += 1) { const o = []; let c = code; for (let i = 0; i < len; i += 1) { o.push(PAIRS[c % 4]); c = Math.floor(c / 4); } ORDERS.push(o); }
export const PROOFS = Object.freeze({
  'loops.watchers': P('a chain of 1 to 20 watchers, each watching the one before, always leaves exactly one unwatched; closed into a loop by a self-model, it leaves none', () => {
    let cases = 0;
    for (let n = 1; n <= 20; n += 1) {
      cases += 1; if (unwatched(n) !== 1) return fail(cases, `open ${n}`);
      cases += 1; if (unwatched(n, { closed: true }) !== 0) return fail(cases, `closed ${n}`);
    }
    return { ok: true, cases };
  }, { cases: 40, domain: 'chains of 1 to 20 watchers, open and closed' }),
  'loops.reentrant': P('one shared routine called by two subsystems answers each from its own caller\'s memories, and any interleaving of up to three calls gives every call the answer it would get alone', () => {
    let cases = 0;
    for (const o of ORDERS) {
      cases += 1; const got = interleave(o.map(([caller, symbol]) => ({ caller, symbol })));
      if (!o.every(([caller, symbol], i) => JSON.stringify(got[i]) === JSON.stringify(recall(symbol, caller)))) return fail(cases, JSON.stringify(o));
    }
    if (JSON.stringify(recall('mountain', 'me')) === JSON.stringify(recall('mountain', 'friend'))) return fail(cases, 'the callers agree');
    if (!MEMORIES.friend.mountain.length) return fail(cases, 'no friend memories');
    return { ok: true, cases };
  }, { cases: ORDERS.length, domain: 'every sequence of 1 to 3 calls drawn from 4 caller-symbol pairs (4 + 16 + 64)' }),
  'loops.tiles': P('of forty bent tiles, exactly those whose opposite edges match fill the plane by translation, checked by sampling 576 points of a cell for one cover each', () => {
    let cases = 0;
    for (const c of CANDIDATES) { cases += 1; if (matched(c) !== tiles(c)) return fail(cases, JSON.stringify(c)); }
    return { ok: true, cases };
  }, { cases: 40, domain: 'the forty mutated tiles' }),
  'loops.lucas': P('a machine of n parts (n = 1..30) given the part that answers its own Gödel question becomes a machine of n + 1 parts, never the same machine, with a question of its own', () => {
    let cases = 0;
    for (let n = 1; n <= 30; n += 1) {
      cases += 1; const m = machine(n); const m2 = withOwnOutput(m);
      if (m2.length !== n + 1 || JSON.stringify(m2) === JSON.stringify(m) || godelOf(m2) === godelOf(m)) return fail(cases, `n = ${n}`);
    }
    return { ok: true, cases };
  }, { cases: 30, domain: 'machines of 1 to 30 parts' }),
});

export const CAST = Object.freeze([
  part('the pattern that is a self', 'flame', 'fire', 'watcher', 'a self is a pattern of symbols, not a watcher behind them', 'a flame keeps its shape while every spark in it is new', 'loops.watchers',
    'a flame models nothing; the self-symbol models the very system that holds it'),
  part('watchers of watchers', 'mirror tunnel', 'glass', 'watcher', 'each watcher needs another to watch it, without end, until the chain closes', 'mirrors facing mirrors, each image needing the next pane', 'loops.watchers',
    'mirrors only repeat; a self-symbol closes the chain by modelling its holder'),
  part('a symbol borrowed by a subsystem', 'echo', 'brass', 'horn', 'one routine run by two callers answers each from its own store', 'one horn played by two groups, each sounding it in its own way', 'loops.reentrant',
    'a horn has one player at a time; reentrant code serves interleaved callers at once'),
  part('shapes that seem to choose themselves', 'vine', 'root', 'tiles', 'a subsystem acts nearly on its own, yet within its owner\'s rules', 'a vine grows its own way, and the gardener decides what stays', 'loops.tiles',
    'a vine truly grows; Escher\'s creatures decide nothing without his judgement'),
  part('a mind that considers itself', 'candle', 'wax', 'machine', 'Lucas: a mind reflects on itself without becoming something else', 'a candle that brightens yet stays the same candle', 'loops.lucas',
    'this is Lucas\'s picture, not the book\'s; Chapter XV argues the machine can do the same'),
]);

export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });
