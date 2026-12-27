/**
 * Episode 16, deep dive 6: "Stepping out, and only seeming to" (plan s5.dv4, docs/rebuild/geb-study/coverage/s5.json).
 * It branches from the game that changes its own rules and follows Chapter XV to its end: a river that cuts a new
 * channel still runs downhill; a toy program rewrites its own rule table round after round, yet every change comes from
 * a rule it never rewrites; an automaton in a room of mirrors sees itself without leaving itself, under a stone it is
 * asked to make too heavy for itself; frames of commercials and Galileo's judges escalate without ever getting outside;
 * and a bare stone gate stands with a frame still outside it. Every round, reach, verdict and count is computed
 * (js/core/geb/escape-cinema.js).
 */
import { selfModify, reachOf, META, RING, tally, verdicts, outermost } from '../../core/geb/escape-cinema.js';
import { makeDive, indexOf, part, P, fail } from './ep16-kit.js';
import { butt, strut, rod, floated, phonedPlay } from './ep16-stand-c.js';

const fadeIn = (local, a, b) => { const u = Math.min(1, Math.max(0, (local - a) / (b - a))); return u * u * (3 - 2 * u); };
const VIEW = (pos, look, span = 8.6) => ({ pos, look, span });

// ---- the river -------------------------------------------------------------------------------------------------------
const TERR = [[-3.0, 0.9], [-1.2, 0.2], [0.6, -0.5], [2.4, -1.2]]; // x, top
const BRANCH = [0.2, -1.25, 1.9];
const dropAt = (k, local) => { const u = ((local * 0.6 + k * 0.33) % 1); const seg = Math.min(2, Math.floor(u * 3)); const f = u * 3 - seg; const a = TERR[seg]; const b = TERR[seg + 1]; return [a[0] + 0.9 + (b[0] - a[0] - 0.9) * f, a[1] + 0.1 + (b[1] - a[1]) * f * f, 0.1]; };
const CLOCK = [3.6, 1.2, -0.8];
const rate = (local) => (local < 19.6 ? 1 : 1.25);
const tickAngle = (local) => 0.5 * Math.sin(Math.PI * 2 * (local < 19.6 ? local : 19.6 + (local - 19.6) * 1.25) * 0.8);

// ---- the self-modifying program --------------------------------------------------------------------------------------
const HIST = selfModify(20); const ROUND0 = 5.0; const ROUND = 1.15;
const roundAt = (local) => Math.max(0, Math.min(20, Math.floor((local - ROUND0) / ROUND) + 1));
const rulesAt = (local) => (roundAt(local) ? HIST[roundAt(local) - 1].rules : [4, 8, 12]);
const ringAt = (i) => { const a = Math.PI / 2 - (i / RING) * Math.PI * 2; return [1.9 + 1.5 * Math.cos(a), 0.2 + 1.5 * Math.sin(a), 0]; };
const TAB = (k) => [-3.2, 1.4 - k * 0.95, 0];
const RING_WHY = 'the ring of sixteen places is a diagram of where the program can reach, not a thing on the table';

// ---- the automaton -------------------------------------------------------------------------------------------------
const PLINTH = { pos: [0, -1.45, 0], size: [1.4, 0.8, 1.4] };
const PANES = [-2.4, 0, 2.4].map((x, i) => ({ pos: [x, 0.1, -1.6 + Math.abs(x) * 0.25], rot: [0, -x * 0.25, 0], i }));
/** Two thin legs under a mirror, at its bottom corners (turned with it), down to the floor. */
const paneLegs = (p) => [-0.6, 0.6].map((dx, j) => { const r = p.rot[1]; return rod(`automaton-pane${p.i}-leg${j}`, [p.pos[0] + dx * Math.cos(r), p.pos[1] - 1.3 - 0.003, p.pos[2] - dx * Math.sin(r)], { channel: 3 }); });

// ---- frames and judges -------------------------------------------------------------------------------------------------
const NF = 5; const frameRect = (k) => { const w = 1.3 + k * 1.05; const h = 0.9 + k * 0.72; const z = -k * 0.9; return { w, h, z }; };
const frameBars = (k) => { const { w, h, z } = frameRect(k); const c = [[-w / 2, -h / 2 + 0.6], [w / 2, -h / 2 + 0.6], [w / 2, h / 2 + 0.6], [-w / 2, h / 2 + 0.6]]; return butt(c.map((p, i) => ({ id: `f${k}-${i}`, kind: 'bar', material: 'gold', channel: 2, a: [p[0], p[1], z], b: [c[(i + 1) % 4][0], c[(i + 1) % 4][1], z], thick: 0.05 + k * 0.012, g: 45 }))); };
/** Each frame stands on one thin rod under the middle of its bottom bar; seen from the front the five rods line up as one. */
const framePost = (k) => { const { h, z } = frameRect(k); const t = 0.05 + k * 0.012; return rod(`frames-post${k}-rod`, [0, -h / 2 + 0.6 - t - 0.003, z], { channel: 2 }); };
const GRAVITY_WHY = 'arrows that show the pull of gravity, a diagram beside the river, not things in it';
const DEVICES = ['an actor savouring it off script', 'a child\'s voice', 'street noise behind', 'a false start', 'a jingle cut short'];
const ARGS = [2, 1, -1, 1]; const JUDGES = verdicts(ARGS, 20);
const judgesAt = (local) => Math.max(1, Math.min(8, Math.floor((local - 18.0) / 1.0) + 1));

// what a phone shows at each caption: [arrives at, look, span] (js/core/cinema/phone.js; ep07-stand.js phonedPlay)
const FRAMES = Object.freeze({
  river: [[0, [0.21, 0.85, -0.36], 9], [5.6, [0.26, 0.07, -0.14], 9]],
  rules: [[0, [-0.36, 1.34, -0.04], 8.8], [6, [-0.42, 0, 0.05], 8.8]],
  automaton: [[0, [0.03, 1.18, -0.76], 7.8], [6, [0.11, 0.48, -0.7], 7.8]],
  frames: [[0, [0.08, 0.9, -0.46], 3], [6.8, [0.0, 1.9, -0.92], 5.6], [12.4, [0.48, 1.9, -1.42], 6.2], [18, [3.9, -0.05, -1.2], 4.6], [29.6, [0.72, 0.27, -1.93], 9.42]],
  gate: [[0, [0, 0.89, -0.01], 5.61], [6.6, [-0.12, 0.22, 0.12], 6.3], [11.8, [-0.11, 0.19, -0.02], 7.64], [16.8, [0.06, 0.14, -0.38], 10.0]],
});
export const PLAY = Object.freeze(phonedPlay({
  id: 'ep16d6',
  title: 'Stepping out, and only seeming to',
  scenes: [
    {
      id: 'river', dur: 30, title: 'A new channel, the same law',
      beats: [
        { at: 0.4, say: 'A river steps down from pool to pool.' },
        { at: 4.8, say: 'In flood it cuts itself a new channel, a new course.' },
        { at: 10.2, say: 'New course, same law: the water still runs downhill.' },
        { at: 15.4, say: 'A clock that nudges its own regulator runs faster, by its own springs.' },
        { at: 21.0, say: 'So with self-changing programs: the power to change was built in.' },
        { at: 26.0, say: 'A program obeys its rules; a brain, physics.' },
      ],
      camera: [{ at: 3, ...VIEW([0.6, 2.6, 9.8], [0.2, -0.3, 0], 9.0) }, { at: 30, ...VIEW([-0.6, 3.0, 9.4], [0.2, -0.3, 0], 9.0) }],
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }, { at: 5.0, dur: 2.2, stagger: 0.4, lift: 0.5 }],
    },
    {
      id: 'rules', dur: 32, title: 'A program that rewrites its rules',
      beats: [
        { at: 0.4, say: 'A toy program: three step sizes walk a ring of sixteen places.' },
        { at: 5.2, say: 'Each round, its meta-rule M rewrites one of the steps.' },
        { at: 10.4, say: `Its reach widens: from ${HIST[0].reach.length} places to all ${RING}.` },
        { at: 15.6, say: 'Every change was made by M, and M itself never changes.' },
        { at: 21.0, say: 'That is the lesser leap: from a subsystem into a wider one.' },
        { at: 26.6, say: 'Leaving a rut can feel like leaving yourself. It is not.' },
      ],
      camera: [{ at: 3, ...VIEW([-0.4, 0.8, 10.0], [-0.4, 0.2, 0], 8.8) }, { at: 32, ...VIEW([0.4, 1.2, 9.6], [-0.4, 0.2, 0], 8.8) }],
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }],
    },
    {
      id: 'automaton', dur: 32, title: 'Seeing oneself, not leaving',
      beats: [
        { at: 0.4, say: 'Mirrors, photographs, tapes, friends: many ways to see yourself.' },
        { at: 5.2, say: 'None of them lets you out of your own skin.' },
        { at: 10.0, say: 'TNT speaks about itself, yet never jumps out of itself.' },
        { at: 15.0, say: 'Twenty runs: it pictures itself, changes itself, breaks no rule.' },
        { at: 20.4, say: 'Can its maker make a stone too heavy to lift? Two levels tangle.' },
        { at: 26.2, say: 'The stone is reminiscent of the program, not identical to it.' },
      ],
      camera: [{ at: 3, ...VIEW([0, 1.6, 8.6], [0, 0.2, -0.6], 7.8) }, { at: 32, ...VIEW([1.2, 2.4, 8.2], [0, 0.6, -0.6], 7.8) }],
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }],
    },
    {
      id: 'frames', dur: 36, title: 'Frames around frames',
      beats: [
        { at: 0.4, say: 'An actor ends the pitch, then seems to enjoy the product off script.' },
        { at: 6.0, say: 'Children\'s voices, street noise, false starts: each frame fakes a step outside.' },
        { at: 11.6, say: 'Viewers test tiny details; advertisers follow. Truth against commercials, escalating.' },
        { at: 17.2, say: 'Galileo added Sagredo, a neutral judge, who always sides with Salviati.' },
        { at: 23.0, say: 'Stack twenty judges: every verdict matches the first, only louder.' },
        { at: 28.8, say: 'The escalation never reaches a level free of frames.' },
      ],
      camera: [{ at: 3, ...VIEW([0, 0.7, 3.4], [0, 0.6, -0.4], 2.6) }, { at: 18, ...VIEW([0.6, 1.2, 8.4], [0.6, 0.4, -1.6], 7.4) }, { at: 36, ...VIEW([1.0, 1.6, 11.0], [0.6, 0.4, -1.8], 9.6) }],
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }],
    },
    {
      id: 'gate', dur: 26, title: 'A bare gate',
      beats: [
        { at: 0.4, say: 'A bare stone gate. In Zen, even Zen\'s conventions must be broken.' },
        { at: 5.8, say: 'Tozan taught that the higher Buddhism goes beyond the Buddha himself.' },
        { at: 11.0, say: 'The hope: widen the system until it is one with everything.' },
        { at: 16.0, say: 'Yet a frame still stands outside the gate: the film\'s own.' },
        { at: 21.0, say: 'Art and music advance by such steps out, real or apparent.' },
      ],
      camera: [{ at: 3, ...VIEW([0, 0.8, 7.0], [0, 0.2, 0], 5.6) }, { at: 26, ...VIEW([0.4, 1.6, 12.0], [0, 0.4, -0.4], 10.0) }],
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }],
    },
  ],
}, FRAMES));

const SETS = {
  river: {
    layout: (local) => {
      const out = [];
      TERR.forEach(([x, top], i) => {
        out.push({ id: `terr${i}`, kind: 'slab', material: 'stone', channel: 1, pos: [x + 0.4, (top - 1.95) / 2 + 0.0, 0], size: [1.8, top + 1.95, 2.0], g: 300 });
        out.push({ id: `pool${i}`, kind: 'water', material: 'water', channel: 3, pos: [x + 0.4, top + 0.09, 0], radius: 0.78, ripple: [x + 0.4, 0, Math.floor(local), 0.6], g: 220 });
      });
      out.push({ id: 'bank', kind: 'slab', material: 'stone', channel: 1, pos: [BRANCH[0], (BRANCH[1] - 1.95) / 2, BRANCH[2]], size: [1.7, BRANCH[1] + 1.95, 1.4], from: 1, g: 260 });
      out.push({ id: 'branch', kind: 'water', material: 'water', channel: 3, pos: [BRANCH[0], BRANCH[1] + 0.09, BRANCH[2]], radius: 0.6, from: 1, g: 160 });
      out.push({ id: 'drops', kind: 'spheres', material: 'water', channel: 3, points: Array.from({ length: 6 }, (_, k) => dropAt(k, local)), radius: 0.07, g: 60 });
      for (const x of [-3.6, -0.6, 2.6]) out.push(floated({ id: `g${x}`, kind: 'bar', material: 'iron', channel: 2, a: [x, 2.1, -1.4], b: [x, 1.3, -1.4], thick: 0.03, g: 50 }, GRAVITY_WHY));
      out.push(floated({ id: 'heads', kind: 'spheres', material: 'brass', channel: 2, points: [-3.6, -0.6, 2.6].map((x) => [x, 1.25, -1.4]), radius: 0.08, g: 40 }, GRAVITY_WHY));
      out.push({ id: 'rock', kind: 'spheres', material: 'stone', channel: 1, points: [[CLOCK[0], CLOCK[1] - 1.5, CLOCK[2]]], radius: 0.6, g: 160 });
      // the boulder stands on one leg beside the lowest terrace; the clock stands on the boulder on a stem behind its wheel
      out.push(rod('river-rock-leg', [CLOCK[0] + 0.13, CLOCK[1] - 2.09, CLOCK[2]], { channel: 1 }));
      out.push(strut('river-clock-stem', [CLOCK[0], CLOCK[1] - 1.0, CLOCK[2] - 0.05], [CLOCK[0], CLOCK[1] - 0.3, CLOCK[2] - 0.05], { channel: 2 }));
      out.push({ id: 'clock', kind: 'gear', material: 'brass', channel: 2, pos: CLOCK, radius: 0.55, teeth: 12, angle: -(local < 19.6 ? local : 19.6 + (local - 19.6) * 1.25) * 0.9, thick: 0.14, g: 220 });
      const sw = tickAngle(local); const bob = [CLOCK[0] + 0.85 * Math.sin(sw), CLOCK[1] - 0.85 * Math.cos(sw), CLOCK[2] + 0.12];
      out.push({ id: 'pendulum', kind: 'bar', material: 'brass', channel: 2, a: [CLOCK[0], CLOCK[1], CLOCK[2] + 0.12], b: bob, thick: 0.025, g: 40 });
      out.push({ id: 'bob', kind: 'spheres', material: 'gold', channel: 2, points: [bob], radius: 0.1, g: 40 });
      return out;
    },
    labels: (local, end) => [
      { id: 'down', text: 'gravity: unchanged', at: [-0.6, 2.75, -1.4], tone: 'light', size: 'xs', alpha: fadeIn(local, 10.4, 11.0) * end(0) },
      { id: 'new', text: 'new channel, still downhill', at: [BRANCH[0], BRANCH[1] + 0.55, BRANCH[2]], tone: 'gold', size: 'xs', alpha: fadeIn(local, 7.6, 8.2) * end(0) },
      { id: 'rate', text: `clock: ${rate(local).toFixed(2)} ticks a beat, same springs`, at: [CLOCK[0], CLOCK[1] + 0.85, CLOCK[2]], tone: local >= 19.6 ? 'gold' : 'light', size: 'xs', alpha: fadeIn(local, 15.6, 16.2) * end(0) },
    ],
  },
  rules: {
    layout: (local) => {
      const rules = rulesAt(local); const reach = new Set(reachOf(rules)); const r = roundAt(local);
      const out = [
        { id: 'meta', kind: 'slab', material: 'stone', channel: 1, pos: [-3.2, -1.55, 0], size: [2.0, 0.6, 0.3], g: 260 },
        { id: 'meta-t', kind: 'text', text: 'M', font: 'serif', material: 'gold', channel: 1, pos: [-3.2, -1.55, 0.25], height: 0.42, g: 200 },
      ];
      rules.forEach((s, k) => {
        const lit = r && HIST[r - 1].rewrote === k ? 1 - fadeIn(local, ROUND0 + (r - 1) * ROUND + 0.6, ROUND0 + (r - 1) * ROUND + 1.1) : 0;
        out.push({ id: `tab${k}`, kind: 'slab', material: 'iron', channel: 2, pos: TAB(k), size: [1.6, 0.6, 0.12], ...(lit > 0.2 ? { tint: '#8a93a6' } : {}), g: 160 });
        // each tablet stands on the one below (the lowest on M) on two short studs
        const below = k === 2 ? -1.25 : TAB(k + 1)[1] + 0.3;
        for (const e of [-1, 1]) out.push(strut(`rules-stud${k}-${e < 0 ? 'l' : 'r'}`, [TAB(k)[0] + e * 0.6, below, 0], [TAB(k)[0] + e * 0.6, TAB(k)[1] - 0.3, 0], { channel: 2 }));
        out.push({ id: `tab${k}-t`, kind: 'text', text: `step +${s}`, font: 'serif', material: 'gold', channel: 2, pos: [TAB(k)[0], TAB(k)[1], 0.16], height: 0.3, grains: false });
      });
      out.push(floated({ id: 'ring-on', kind: 'spheres', material: 'gold', channel: 3, points: [...Array(RING).keys()].filter((i) => reach.has(i)).map(ringAt), radius: 0.16, g: 260 }, RING_WHY));
      const off = [...Array(RING).keys()].filter((i) => !reach.has(i)).map(ringAt);
      if (off.length) out.push(floated({ id: 'ring-off', kind: 'spheres', material: 'glass', channel: 3, points: off, radius: 0.12, g: 200 }, RING_WHY));
      return out;
    },
    labels: (local, end) => {
      const r = roundAt(local); const h = r ? HIST[r - 1] : null;
      return [
        { id: 'round', text: r ? `round ${r}: M rewrote step ${h.rewrote + 1}` : 'round 0', at: [-3.2, 2.15, 0], tone: 'gold', size: 'xs', alpha: end(5.0) },
        { id: 'reach', text: `reach: ${reachOf(rulesAt(local)).length} of ${RING}`, at: [1.9, 2.2, 0], tone: 'light', size: 'sm', alpha: end(0.8) },
        { id: 'meta', text: 'M: never rewritten', at: [-3.2, -2.15, 0.4], tone: 'ember', size: 'xs', alpha: fadeIn(local, 15.8, 16.4) * end(0) },
      ];
    },
  },
  automaton: {
    layout: (local) => {
      const lift = fadeIn(local, 20.4, 22.0);
      return [
        { id: 'floor', kind: 'slab', material: 'stone', channel: 1, pos: [0, -1.95, -0.6], size: [7.4, 0.12, 4.0], g: 400 },
        { id: 'plinth', kind: 'slab', material: 'stone', channel: 1, ...PLINTH, g: 260 },
        ...PANES.map((p) => ({ id: `pane${p.i}`, kind: 'slab', material: 'glass', channel: 3, pos: p.pos, size: [1.7, 2.6, 0.06], rot: p.rot, g: 220 })),
        ...PANES.flatMap(paneLegs),
        { id: 'body', kind: 'bar', material: 'brass', channel: 2, a: [0, -1.05, 0], b: [0, 0.05, 0], thick: 0.22, g: 160 },
        { id: 'head', kind: 'spheres', material: 'brass', channel: 2, points: [[0, 0.42, 0]], radius: 0.28, g: 120 },
        strut('automaton-neck', [0, 0.037, 0], [0, 0.16, 0], { channel: 2 }),
        { id: 'chest', kind: 'gear', material: 'gold', channel: 2, pos: [0, -0.45, 0.24], radius: 0.2, teeth: 8, angle: local * 1.2, thick: 0.06, g: 80 },
        { id: 'arm', kind: 'bar', material: 'brass', channel: 2, a: [0.27, -0.21, 0.09], b: [0.7 + 0.08 * Math.sin(local * 2), -0.55 + 0.06 * Math.cos(local * 2), 0.35], thick: 0.06, g: 60 },
        { id: 'sketch', kind: 'slab', material: 'chalk', channel: 3, pos: [1.0, -0.95, 0.5], size: [0.55, 0.7, 0.03], rot: [-0.5, -0.3, 0], g: 80 },
        floated({ id: 'stone', kind: 'spheres', material: 'stone', channel: 1, points: [[0, 2.55 - 0.25 * lift, -0.3]], radius: 0.75, g: 300 }, 'the stone too heavy to lift is a task posed to the maker, held over it as a thought'),
      ];
    },
    labels: (local, end) => {
      const t = tally(HIST);
      return [
        { id: 'a', text: `pictures itself: ${t.representsItself ? 'yes' : 'no'}`, at: [-2.4, 1.52, -1.0], tone: 'gold', size: 'xs', alpha: fadeIn(local, 15.2, 15.8) * end(0) },
        { id: 'b', text: `changes itself: ${t.changesItself ? 'yes' : 'no'}`, at: [0, 1.9, -1.6], tone: 'gold', size: 'xs', alpha: fadeIn(local, 15.8, 16.4) * end(0) },
        { id: 'c', text: `breaks its rules: ${t.breaksRules ? 'yes' : 'never'}`, at: [2.4, 1.52, -1.0], tone: 'ember', size: 'xs', alpha: fadeIn(local, 16.4, 17.0) * end(0) },
        { id: 'l1', text: 'level 1: what the maker can do', at: [0, 3.55, -0.3], tone: 'light', size: 'xs', alpha: fadeIn(local, 21.0, 21.6) * end(0) },
        { id: 'l2', text: 'level 2: a task about those powers', at: [0, 3.2, -0.3], tone: 'light', size: 'xs', alpha: fadeIn(local, 21.8, 22.4) * end(0) },
      ];
    },
  },
  frames: {
    layout: (local) => {
      const n = judgesAt(local); const tilt = 0.28;
      const out = [];
      for (let k = 0; k < NF; k += 1) out.push(...frameBars(k), framePost(k));
      out.push({ id: 'canvas', kind: 'slab', material: 'chalk', channel: 1, pos: [0, 0.6, -0.04], size: [1.2, 0.8, 0.03], g: 120 });
      // the balance: a beam on a stone plinth, judges stacking in the winning pan
      const P0 = [3.9, -1.0, -1.2]; const L = 1.3;
      const ea = [P0[0] - L * Math.cos(tilt), P0[1] + 0.9 - L * Math.sin(tilt), P0[2]]; const eb = [P0[0] + L * Math.cos(tilt), P0[1] + 0.9 + L * Math.sin(tilt), P0[2]];
      out.push({ id: 'plinth', kind: 'slab', material: 'stone', channel: 1, pos: [P0[0], P0[1] - 0.6, P0[2]], size: [1.0, 0.5, 1.0], g: 160 });
      out.push({ id: 'post', kind: 'bar', material: 'brass', channel: 3, a: [P0[0], P0[1] - 0.35, P0[2]], b: [P0[0], P0[1] + 0.9 - 0.056, P0[2]], thick: 0.05, g: 60 });
      out.push({ id: 'beam', kind: 'bar', material: 'brass', channel: 3, a: ea, b: eb, thick: 0.05, g: 80 });
      out.push({ id: 'pan-a', kind: 'bowl', material: 'brass', channel: 3, pos: [ea[0], ea[1] - 0.55, ea[2]], radius: 0.42, depth: 0.16, g: 80 });
      // each pan hangs from its end of the beam on two thin rods to its rim
      for (const [nm, e] of [['a', ea], ['b', eb]]) for (const s of [-1, 1]) out.push(strut(`frames-pan${nm}-hanger${s < 0 ? 'l' : 'r'}`, [e[0], e[1] - 0.056, e[2]], [e[0] + s * 0.4, e[1] - 0.55, e[2]], { channel: 3 }, { thick: 0.012 }));
      out.push({ id: 'pan-b', kind: 'bowl', material: 'brass', channel: 3, pos: [eb[0], eb[1] - 0.55, eb[2]], radius: 0.42, depth: 0.16, g: 80 });
      out.push({ id: 'judges', kind: 'spheres', material: 'gold', channel: 3, points: Array.from({ length: n }, (_, i) => [ea[0] + ((i % 3) - 1) * 0.18, ea[1] - 0.42 + Math.floor(i / 3) * 0.17, ea[2]]), radius: 0.09, g: 80 });
      return out;
    },
    labels: (local, end) => {
      const n = judgesAt(local); const j = JUDGES[n - 1];
      const out = DEVICES.map((d, k) => ({ id: `d${k}`, text: d, at: [0, 0.6 + frameRect(k).h / 2 + 0.12, frameRect(k).z], tone: k === 0 ? 'gold' : 'light', size: 'xs', alpha: fadeIn(local, 1.0 + k * 1.6, 1.6 + k * 1.6) * (1 - fadeIn(local, 16.4, 17.0)) }));
      out.push({ id: 'v', text: `${n} judge${n === 1 ? '' : 's'}: Salviati, margin ${j.margin}`, at: [3.9, 1.15, -1.2], tone: 'gold', size: 'xs', alpha: fadeIn(local, 17.6, 18.2) * end(0) });
      out.push({ id: 'v20', text: `judge 20 agrees with judge 1: ${JUDGES[19].v === JUDGES[0].v ? 'yes' : 'no'}`, at: [3.9, 1.65, -1.2], tone: 'light', size: 'xs', alpha: fadeIn(local, 23.2, 23.8) * end(0) });
      out.push({ id: 'out', text: `frames: ${NF} · with none round them: ${outermost(NF)}`, at: [0.4, 3.35, -3.6], tone: 'ember', size: 'xs', alpha: fadeIn(local, 29.0, 29.6) * end(0) });
      return out;
    },
  },
  gate: {
    layout: () => [
      { id: 'ground', kind: 'slab', material: 'stone', channel: 1, pos: [0, -1.95, 0], size: [8.0, 0.14, 4.0], g: 400 },
      { id: 'post-l', kind: 'bar', material: 'stone', channel: 1, a: [-1.1, -1.9, 0], b: [-1.1, 1.3, 0], thick: 0.18, g: 160 },
      { id: 'post-r', kind: 'bar', material: 'stone', channel: 1, a: [1.1, -1.9, 0], b: [1.1, 1.3, 0], thick: 0.18, g: 160 },
      { id: 'lintel', kind: 'slab', material: 'stone', channel: 1, pos: [0, 1.45, 0], size: [3.2, 0.3, 0.5], g: 200 },
      { id: 'tie', kind: 'bar', material: 'stone', channel: 1, a: [-0.92, 0.95, 0], b: [0.92, 0.95, 0], thick: 0.09, g: 100 },
      ...butt([[-4.2, -1.795], [4.2, -1.795], [4.2, 2.7], [-4.2, 2.7]].map((p, i, a) => ({ id: `frame${i}`, kind: 'bar', material: 'gold', channel: 2, a: [p[0], p[1], 1.6], b: [a[(i + 1) % 4][0], a[(i + 1) % 4][1], 1.6], thick: 0.08, g: 120 }))),
    ],
    labels: (local, end) => [
      { id: 'own', text: 'the film\'s own frame', at: [0, 2.95, 1.6], tone: 'ember', size: 'xs', alpha: fadeIn(local, 16.2, 16.8) * end(0) },
      { id: 'floor', text: 'and the floor is painted', at: [0, -2.35, 1.6], tone: 'dim', size: 'xs', alpha: fadeIn(local, 18.0, 18.6) * end(0) },
    ],
  },
};

export const INDEX = indexOf(PLAY);
export const CREDIT = Object.freeze({
  text: 'Self-modifying code; Dialogue Concerning the Two Chief World Systems; Omnipotence paradox, Wikipedia, CC BY-SA 4.0',
  href: 'https://en.wikipedia.org/wiki/Self-modifying_code',
  note: 'A deep dive of episode 16. Captions are original; the river, program, automaton, frames and gate are our own models, every round, reach and verdict computed.',
});

const ARG_SETS = []; for (const a of [-2, -1, 1, 2]) for (const b of [-1, 0, 1]) for (const c of [0, 1, 2]) ARG_SETS.push([a, b, c]);
export const PROOFS = Object.freeze({
  'loops.selfmod': P('over twenty rounds and five seeds, every rewrite of the program\'s rules is made by the meta-rule M, M is never rewritten, and the program never reaches a place its rules do not allow', () => {
    let cases = 0;
    for (let seed = 0; seed < 5; seed += 1) for (const h of selfModify(20, seed)) {
      cases += 1;
      if (h.by !== META) return fail(cases, `round ${h.round}: changed by something else`);
      if (h.reach.join() !== reachOf(h.rules).join()) return fail(cases, `round ${h.round}: an unlawful place`);
    }
    if (!(selfModify(20)[0].reach.length < Math.max(...selfModify(20).map((h) => h.reach.length)))) return fail(cases, 'the reach never widened');
    return { ok: true, cases };
  }, { cases: 100, domain: '20 rounds for each of 5 seeds' }),
  'loops.tally': P('in twenty runs of the self-changing program it pictures its own rules, changes them, and never once breaks them', () => {
    let cases = 0;
    for (let seed = 0; seed < 20; seed += 1) { cases += 1; const t = tally(selfModify(20, seed)); if (!t.representsItself || !t.changesItself || t.breaksRules) return fail(cases, `run ${seed}`); }
    return { ok: true, cases };
  }, { cases: 20, domain: 'twenty runs, seeds 0 to 19' }),
  'loops.sagredo': P('for 36 scenes of arguments, every one of twenty stacked judges gives the first judge\'s verdict, with a margin that only grows', () => {
    let cases = 0;
    for (const args of ARG_SETS) {
      const js = verdicts(args, 20);
      for (let k = 1; k < 20; k += 1) { cases += 1; if (js[k].v !== js[0].v) return fail(cases, JSON.stringify(args)); }
      if (js[0].v !== 0 && !(Math.abs(js[19].margin) > Math.abs(js[0].margin))) return fail(cases, 'no louder');
    }
    return { ok: true, cases };
  }, { cases: 36 * 19, domain: '36 argument scenes × judges 2 to 20' }),
  'loops.frames': P('nesting 1 to 30 frames always leaves exactly one with no frame around it', () => {
    let cases = 0;
    for (let k = 1; k <= 30; k += 1) { cases += 1; if (outermost(k) !== 1) return fail(cases, `${k} frames`); }
    return { ok: true, cases };
  }, { cases: 30, domain: '1 to 30 nested frames' }),
});

export const CAST = Object.freeze([
  part('change within fixed laws', 'waterfall', 'water', 'river', 'a program rewrites its rules, but only by rules it never rewrites', 'a river cuts a new channel, yet still falls downhill', 'loops.selfmod',
    'a river chooses a course but never a law, and it has no view of itself'),
  part('levels of rules', 'ladder', 'iron', 'rules', 'step tables on one level, the meta-rule above them, the interpreter above all', 'iron tablets rewritten above a stone tablet that stays the same', 'loops.selfmod',
    'a ladder\'s rungs are alike; here each level does a different job'),
  part('seeing oneself is not leaving oneself', 'mirror tunnel', 'glass', 'automaton', 'a system can picture and change itself without stepping outside its rules', 'an automaton among mirrors, seeing itself from every side, still on its plinth', 'loops.tally',
    'mirrors only show; the program really changes itself, though never beyond its rules'),
  part('judges above judges', 'staircase', 'gold', 'frames', 'each higher judge or frame repeats the verdict of the one below', 'frames stepping outward, each one a little larger', 'loops.sagredo',
    'a staircase gets somewhere; this escalation never reaches a frame-free floor'),
  part('the gate with a frame outside it', 'bridge', 'stone', 'gate', 'every step outside leaves one last frame that nothing frames', 'a stone gate you can pass through, inside a frame you cannot', 'loops.frames',
    'a gate leads somewhere real; the film cannot leave its own last frame'),
]);

export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });
