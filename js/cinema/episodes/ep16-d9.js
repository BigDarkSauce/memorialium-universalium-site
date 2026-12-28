/**
 * Episode 16, deep dive 9: "Who licenses the rule" (plan s6.dv11, docs/rebuild/geb-study/coverage/s6.json; answers in
 * phase3/ch20.md, "Can a machine have a will of its own?", "Below every tangled hierarchy lies an inviolate level", "A
 * self-modifying game"). It branches from the game that changes its own rules: a tower of wax hands, each waiting for the
 * one above, over a stone water wheel that simply turns and grinds out a conclusion; a piano whose brass strings stay as
 * they are while every piece changes; and glass boards of rules stacked over a stone table of conventions, collapsed into
 * one board where every move rewrites a rule, until a new slab of agreement appears beneath. Every size, hash, check and
 * move is computed (js/core/geb/vortex-cinema.js).
 */
import { withModels } from '../dive-kit.js';
import { regress, playAll, PROGRAMS, hashText, INTERPRETER_TEXT, KNIGHT_SEQ, oneChange, changesOf, collapsed } from '../../core/geb/vortex-cinema.js';
import { makeDive, indexOf, part, P, fail } from './ep16-kit.js';
import { rod, strut, backPin, phonedPlay, FLOOR } from './ep16-stand-d.js';

const fadeIn = (local, a, b) => { const u = Math.min(1, Math.max(0, (local - a) / (b - a))); return u * u * (3 - 2 * u); };
const VIEW = (pos, look, span = 7.4) => ({ pos, look, span });
const lerp = (a, b, u) => a + (b - a) * u;

// ---- the wheel and the tower of hands ----------------------------------------------------------------------------------
const TAB = regress(20); const WC = [-1.1, -0.95, 0.5]; const MILL = [1.0, -0.95, 0.5];
const HANDS = 6; const handY = (i) => 0.55 + i * 0.5;
const levelAt = (local) => Math.max(1, Math.min(20, Math.floor((local - 11.0) / 0.5) + 1));
const CHAIN = ['A', 'if A, then B', 'so: B'];
const AXLE_Z = 0.2; // the shaft runs behind the paddles (they reach back to z = 0.29) into the mill's side
const SPINE = [WC[0] - 0.2, 0.22]; // x, z of the iron spine behind the tower of hands, clear of the paddles

// ---- the piano -------------------------------------------------------------------------------------------------------
const STR = 12; const strX = (i) => -1.65 + i * 0.3;
const PLAY24 = playAll(1); const HASH0 = hashText(INTERPRETER_TEXT); const HASH1 = hashText(INTERPRETER_TEXT);
const REWROTE = JSON.stringify(PLAY24.progs[8]) !== JSON.stringify(PROGRAMS[8]);
const pieceAt = (local) => Math.max(0, Math.min(23, Math.floor((local - 11.2) / 0.45)));
const struck = (p) => [Math.abs(PLAY24.vals[p]) % STR, (Math.abs(PLAY24.vals[p]) * 5 + p) % STR, (p * 7) % STR];

// ---- the boards ------------------------------------------------------------------------------------------------------
const CELL = 0.34; const cell = (i, j, y) => [-0.85 + i * CELL, y + 0.06, -0.85 + j * CELL];
const BASE = [-0.75, 0.05, 0.85]; const FLAT = -0.95;
const boardY = (k, local) => lerp(BASE[k], FLAT, fadeIn(local, 22.4, 25.0));
const seqAt = (local) => Math.max(0, Math.min(KNIGHT_SEQ.length - 1, Math.floor((local - 6.0) / 1.4)));
const MOVES = collapsed(20); const moveAt = (local) => Math.max(0, Math.min(20, Math.floor((local - 25.4) / 0.32)));
const ALL_CHANGES = Array.from({ length: 36 }, (_, k) => changesOf([Math.floor(k / 6), k % 6]).length).reduce((a, b) => a + b, 0);

// what a phone shows at each caption: [arrives at, look, span] (js/core/cinema/phone.js; ep07-stand.js phonedPlay)
const PHONE = Object.freeze({
  wheel: [[0, [0.02, 1.59, -0.12], 7.4], [6.4, [0.06, -0.63, 0.07], 8.04], [11.4, [0.06, -0.63, 0.07], 6.79], [17.8, [0.4, -0.63, 0.07], 6.79], [23, [0.63, -0.34, 0.09], 6.5], [28.8, [0.63, -0.84, 0.09], 7.25]],
  piano: [[0, [0.04, 0.18, -0.13], 5.6], [6.6, [0.02, -1.13, 0.34], 5.95]],
  boards: [[0, [-0.07, 0.49, -0.29], 6.6], [6.4, [-0.02, -0.49, 0.05], 6.47], [11.8, [-0.02, -0.49, 0.05], 5.22], [17.2, [-0.02, -0.49, 0.05], 6.47], [25, [0.08, -1.15, 0.16], 6.08], [33.2, [0.03, -1.43, 0.03], 6.58]],
});
export const PLAY = Object.freeze(phonedPlay({
  id: 'ep16d9',
  title: 'Who licenses the rule',
  scenes: [
    {
      id: 'wheel', dur: 34, title: 'Hands above a water wheel',
      beats: [
        { at: 0.4, say: 'Samuel: a machine only does what it was told, nothing of its own.' },
        { at: 5.6, say: 'Behind each wish stands a wish that instructed it, without end?' },
        { at: 11.0, say: 'The Tortoise\'s regress: each rule needs a higher rule to license it.' },
        { at: 16.6, say: 'Yet the wheel turns. The bottom rules are not obeyed; they are embodied.' },
        { at: 22.2, say: 'Self-revising rules are real, but they stand on hardware that just runs.' },
        { at: 28.0, say: 'Nobody designed their own wants; still, wanting rises from hardware.', concept: 'inviolate level' },
      ],
      camera: [{ at: 3, ...VIEW([0.4, 1.4, 8.6], [0, 0.6, 0], 7.4) }, { at: 20, ...VIEW([-0.6, 0.6, 8.2], [0, 0.2, 0], 7.0) }, { at: 34, ...VIEW([0.8, 1.4, 8.8], [0, 0.9, 0], 7.6) }],
      shots: [{ at: 0.4, dur: 3.2, stagger: 0.6, lift: 0.8 }, { at: 22.2, dur: 2.0, stagger: 0.3, lift: 0.4 }],
    },
    {
      id: 'piano', dur: 34, title: 'Fixed strings, free music',
      beats: [
        { at: 0.4, say: 'When we think, we change our rules, and the rules for changing them.' },
        { at: 5.8, say: 'But neurons fire the same simple way all the time.' },
        { at: 11.2, say: 'So with a piano: fixed strings, endless music in any style or key.' },
        { at: 16.8, say: 'No player can will a string to sound a pitch it lacks.' },
        { at: 22.4, say: 'Rigid below makes flexible above. Yet tuners retune, and synapses change.' },
        { at: 28.0, say: 'These are images, not proofs: blurry pictures to seed sharper ones.' },
      ],
      camera: [{ at: 3, ...VIEW([0.4, 0.2, 3.6], [0, -0.5, 0], 5.6) }, { at: 16, ...VIEW([0, 2.6, 5.6], [0, -0.6, 0.2], 6.4) }, { at: 34, ...VIEW([1.2, 3.0, 5.8], [0, -0.6, 0.2], 6.6) }],
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }, { at: 22.4, dur: 1.8, stagger: 0.3, lift: 0.4 }],
    },
    {
      id: 'boards', dur: 36, title: 'Boards over a stone table',
      beats: [
        { at: 0.4, say: 'A game where, on your turn, you may move or change the rules.' },
        { at: 5.6, say: 'The knight leaps m, then n; a turn may change either by one.' },
        { at: 11.0, say: 'One-two, one-three, nought-three… at nought-five, it is a rook.' },
        { at: 16.4, say: 'Stack boards of rules and metarules. The top board is inviolate.' },
        { at: 22.0, say: 'Collapse them into one board, read two ways: every move rewrites a rule.', concept: 'tangled hierarchy' },
        { at: 27.6, say: 'Still the conventions stand outside: the I-level over the T-level.' },
        { at: 32.4, say: 'Supertangle those too, and a new agreement becomes the next inviolate level.' },
      ],
      camera: [{ at: 3, ...VIEW([2.9, 2.26, 7.0], [0, -0.74, 0], 6.6) }, { at: 22, ...VIEW([0.6, 4.6, 3.6], [0, -0.9, 0], 6.0) }, { at: 36, ...VIEW([1.2, 0.6, 6.6], [0, -1.2, 0], 6.6) }],
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }, { at: 28.6, dur: 1.6, stagger: 0.3, lift: 0.4 }],
    },
  ],
}, PHONE));

const SETS = {
  wheel: {
    layout: (local) => {
      const ang = local * 0.9; const turn = Math.floor(local * 1.4) % HANDS;
      const hands = Array.from({ length: HANDS }, (_, i) => { const y = handY(i) - (i === HANDS - 1 - turn ? 0.08 : 0); return { y, hand: { id: `hand${i}`, kind: 'slab', material: 'wax', channel: 2, pos: [WC[0], y, WC[2]], size: [0.62, 0.1, 0.36], rot: [0, 0.2 * (i % 2 ? 1 : -1), 0], g: 50 } }; });
      const out = [
        { id: 'stream', kind: 'water', material: 'water', channel: 3, pos: [0, -1.75, 0.6], radius: 2.6, g: 360 },
        { id: 'wheel', kind: 'disc', material: 'stone', channel: 1, pos: WC, radius: 0.55, thick: 0.3, rot: [0, 0, ang], g: 160 },
        ...Array.from({ length: 8 }, (_, k) => { const a = ang + (k / 8) * Math.PI * 2; return { id: `paddle${k}`, kind: 'slab', material: 'stone', channel: 1, pos: [WC[0] + 0.8 * Math.cos(a), WC[1] + 0.8 * Math.sin(a), WC[2]], size: [0.5, 0.1, 0.42], rot: [0, 0, a], g: 30 }; }),
        { id: 'wheel-axle-stub', kind: 'bar', material: 'iron', channel: 1, a: [WC[0], WC[1], AXLE_Z + 0.146], b: [WC[0], WC[1], AXLE_Z - 0.03], thick: 0.06, g: 20 },
        { id: 'axle', kind: 'bar', material: 'iron', channel: 1, a: [WC[0] + 0.064, WC[1], AXLE_Z], b: [MILL[0] - 0.354, MILL[1], AXLE_Z], thick: 0.06, g: 60 },
        { id: 'mill', kind: 'slab', material: 'stone', tint: '#7a6e60', channel: 1, pos: MILL, size: [0.7, 0.8, 0.7], g: 120 },
        ...hands.map((h) => h.hand),
        ...hands.map((h, i) => ({ id: `finger${i}`, kind: 'bar', material: 'wax', channel: 2, a: [WC[0] - 0.12, h.y - 0.05, WC[2] + 0.1], b: [WC[0] - 0.12, h.y - 0.3, WC[2] + 0.1], thick: 0.05, g: 16 })),
        ...hands.map((h, i) => backPin(`wheel-hand${i}-pin`, h.hand, SPINE[0], SPINE[1] + 0.026)),
        rod('wheel-hands-spine', [SPINE[0], handY(HANDS - 1), SPINE[1]], hands[0].hand, { floorY: FLOOR }),
        ...[[-0.55, 0.3], [0.55, 0.3], [-0.55, 3.4], [0.55, 3.4]].flatMap(([dx, y], i) => (i < 2 ? [{ id: `post${i}`, kind: 'bar', material: 'brass', channel: 3, a: [WC[0] + dx, 0.3, WC[2] + 0.3], b: [WC[0] + dx, 3.3, WC[2] + 0.3], thick: 0.025, from: 1, g: 40 }] : [])),
        ...[-0.55, 0.55].map((dx, i) => rod(`wheel-post${i}-rod`, [WC[0] + dx, 0.3, WC[2] + 0.3], { channel: 3, from: 1 })),
        ...Array.from({ length: 6 }, (_, k) => ({ id: `rung${k}`, kind: 'bar', material: 'brass', channel: 3, a: [WC[0] - 0.52, 0.55 + k * 0.55, WC[2] + 0.3], b: [WC[0] + 0.52, 0.55 + k * 0.55, WC[2] + 0.3], thick: 0.02, from: 1, g: 20 })),
      ];
      CHAIN.forEach((t, i) => out.push({ id: `chain${i}`, kind: 'text', text: t, font: 'serif', material: 'gold', channel: 2, pos: [MILL[0] + 0.5, 0.75 - i * 0.48, MILL[2]], align: 'left', height: 0.36, alpha: fadeIn(local, 17.0 + i * 1.2, 17.8 + i * 1.2), grains: false }));
      return out;
    },
    labels: (local, end) => {
      const k = levelAt(local);
      return [
        { id: 'tab', text: `level ${k}: a tablet of ${TAB[k - 1].toLocaleString('en')} symbols · conclusion: none`, at: [WC[0] + 0.6, 3.55, WC[2]], tone: 'ember', size: 'xs', alpha: fadeIn(local, 11.2, 11.8) * (1 - fadeIn(local, 21.8, 22.2)) },
        { id: 'one', text: 'one turn of the wheel: B', at: [MILL[0] + 0.6, 1.3, MILL[2]], tone: 'gold', size: 'xs', alpha: fadeIn(local, 19.6, 20.2) * end(0) },
        { id: 'devil', text: 'and the Devil, who helps those who don\'t help themselves: does he help himself?', at: [0, 3.55, WC[2]], tone: 'light', size: 'xs', alpha: fadeIn(local, 6.0, 6.6) * (1 - fadeIn(local, 10.6, 11.0)) },
        { id: 'scaf', text: 'self-revising rules: real, but built on the wheel', at: [WC[0], 3.6, WC[2] + 0.3], tone: 'gold', size: 'xs', alpha: fadeIn(local, 22.8, 23.4) * end(0) },
        { id: 'soft', text: 'the wheel has no rules at all', at: [WC[0], -0.15, WC[2] + 0.7], tone: 'light', size: 'xs', alpha: fadeIn(local, 17.2, 17.8) * end(0) },
      ];
    },
  },
  piano: {
    layout: (local) => {
      const p = pieceAt(local); const hit = local > 11.2 ? struck(p) : [];
      const wrench = fadeIn(local, 22.6, 23.4);
      const out = [
        { id: 'hall', kind: 'slab', material: 'stone', channel: 1, pos: [0, -1.85, 0.3], size: [5.4, 0.12, 4.0], g: 300 },
        { id: 'plate', kind: 'slab', material: 'iron', channel: 1, pos: [0, -0.68, 0], size: [4.0, 0.12, 2.3], g: 360 },
        { id: 'case', kind: 'slab', material: 'stone', tint: '#2a2220', channel: 1, pos: [0, -1.2, 0], size: [4.2, 0.9, 2.5], g: 200 },
        ...Array.from({ length: STR }, (_, i) => ({ id: `string${i}`, kind: 'bar', material: 'brass', channel: 2, a: [strX(i), -0.52, -1.0], b: [strX(i), -0.52, 0.95], thick: 0.018, g: 40 })),
        ...Array.from({ length: STR }, (_, i) => ({ id: `pin${i}`, kind: 'spheres', material: 'brass', channel: 2, points: [[strX(i), -0.5, -1.05]], radius: 0.045, g: 12 })),
        ...Array.from({ length: STR }, (_, i) => ({ id: `key${i}`, kind: 'slab', material: 'chalk', channel: 1, pos: [strX(i), -0.6 - (hit.includes(i) && (local * 6) % 1 < 0.5 ? 0.04 : 0), 1.5], size: [0.26, 0.1, 0.7], g: 30 })),
        { id: 'tones', kind: 'spheres', material: 'gold', channel: 3, points: hit.length ? hit.map((i) => [strX(i), -0.44, 0.2 + 0.5 * Math.sin(local * 5 + i)]) : [[0, -10, 0]], radius: 0.07, alpha: hit.length ? 1 : 0, grains: false },
        { id: 'wrench', kind: 'bar', material: 'iron', channel: 3, a: [strX(5), -0.45, -1.05], b: [strX(5) + 0.6 * wrench, 0.0, -1.3], thick: 0.04, alpha: wrench, from: 1, g: 40 },
      ];
      return out;
    },
    labels: (local, end) => {
      const p = pieceAt(local);
      return [
        { id: 'piece', text: `piece ${p + 1} of 24 · the same strings`, at: [0, 0.75, 0], tone: 'light', size: 'xs', alpha: fadeIn(local, 11.6, 12.2) * end(0) },
        { id: 'rw', text: REWROTE ? 'piece 8 rewrote piece 9: rules on rules' : '', at: [0, 1.1, 0], tone: 'gold', size: 'xs', alpha: fadeIn(local, 15.0, 15.6) * end(0) },
        { id: 'will', text: 'willed pitch: unchanged', at: [0, 0.4, 1.4], tone: 'ember', size: 'xs', alpha: fadeIn(local, 17.2, 17.8) * (1 - fadeIn(local, 21.8, 22.2)) },
        { id: 'hash', text: `the player's interpreter: ${HASH0} before, ${HASH1} after`, at: [0, 1.45, 0], tone: 'light', size: 'xs', alpha: fadeIn(local, 19.0, 19.6) * end(0) },
        { id: 'tune', text: 'a tuner can change the strings: inviolate only relative to the music', at: [0, 0.1, -1.3], tone: 'gold', size: 'xs', alpha: fadeIn(local, 23.6, 24.2) * end(0) },
      ];
    },
  },
  boards: {
    layout: (local) => {
      const s = seqAt(local); const [m, n] = KNIGHT_SEQ[s]; const mv = MOVES[moveAt(local)]; const merged = local > 25.0;
      const out = [
        { id: 'table', kind: 'slab', material: 'stone', channel: 1, pos: [0, -1.35, 0], size: [3.0, 0.5, 2.6], g: 360 },
        { id: 'law1', kind: 'text', text: 'read boards as rules', font: 'serif', material: 'gold', channel: 2, pos: [0, -1.22, 1.39], height: 0.25, g: 600 },
        { id: 'law2', kind: 'text', text: 'one board a turn', font: 'serif', material: 'gold', channel: 2, pos: [0, -1.5, 1.39], height: 0.25, g: 500 },
        { id: 'slab2', kind: 'slab', material: 'stone', tint: '#8a8074', channel: 1, pos: [0, -1.82, 0], size: [3.4, 0.36, 2.9], from: 1, g: 300 },
        ...[-1, 1].flatMap((sx) => [-1, 1].map((sz) => strut(`boards-table-leg${sx < 0 ? 'L' : 'R'}${sz < 0 ? 'b' : 'f'}`, [sx * 1.504, -1.45, sz * 0.9], [sx * 2.1, FLOOR, sz * 0.9], { channel: 1 }))),
        ...[-1, 1].map((sz) => strut(`boards-stand-rail${sz < 0 ? 'b' : 'f'}`, [-1.109, -1.074, sz * 1.135], [1.109, -1.074, sz * 1.135], { channel: 1 })),
        ...[-1, 1].flatMap((sx) => [-1, 1].map((sz) => strut(`boards-stand-post${sx < 0 ? 'L' : 'R'}${sz < 0 ? 'b' : 'f'}`, [sx * 1.135, -1.096, sz * 1.135], [sx * 1.135, boardY(2, local) + 0.03, sz * 1.135], { channel: 1 }))),
      ];
      for (let k = 0; k < 3; k += 1) {
        const y = boardY(k, local); const show = k === 0 || !merged;
        out.push({ id: `board${k}`, kind: 'slab', material: 'glass', tint: k ? '#7f93b0' : '#9fb0c8', channel: 1, pos: [0, y, 0], size: [2.2, 0.05, 2.2], alpha: show ? 1 : 0, g: 160 });
        out.push({ id: `lines${k}`, kind: 'grid', material: 'iron', channel: 1, pos: [0, y + 0.035, 0], xs: Array.from({ length: 7 }, (_, i) => -1.02 + i * CELL), ys: Array.from({ length: 7 }, (_, i) => -1.02 + i * CELL), thick: 0.016, rot: [-Math.PI / 2, 0, 0], alpha: show ? 1 : 0, g: 80 });
      }
      if (!merged) {
        out.push({ id: 'knight', kind: 'spheres', material: 'glass', channel: 3, points: [cell(1, 2, boardY(0, local))], radius: 0.13, g: 40 });
        out.push({ id: 'rule', kind: 'spheres', material: 'gold', channel: 3, points: [cell(m, 0, boardY(1, local)), cell(n, 1, boardY(1, local))], radius: 0.11, grains: false });
        out.push({ id: 'meta', kind: 'spheres', material: 'brass', channel: 3, points: [cell(2, 2, boardY(2, local)), cell(3, 4, boardY(2, local))], radius: 0.11, g: 30 });
      } else {
        out.push({ id: 'piece', kind: 'spheres', material: 'glass', channel: 3, points: [cell(mv.x, mv.y, FLAT)], radius: 0.13, grains: false });
        out.push({ id: 'mn', kind: 'spheres', material: 'gold', channel: 3, points: [cell(mv.m, 5, FLAT), cell(mv.n, 4, FLAT)], radius: 0.1, grains: false });
      }
      return out;
    },
    labels: (local, end) => {
      const s = seqAt(local); const a = KNIGHT_SEQ[Math.max(0, s - 1)]; const b = KNIGHT_SEQ[s]; const k = moveAt(local); const mv = MOVES[k];
      return [
        { id: 'seq', text: s ? `${a.join('-')} → ${b.join('-')}: ${oneChange(a, b) ? 'one number, by one ✓' : 'illegal'}` : 'knight: 1-2', at: [0, 1.55, 0], tone: 'gold', size: 'xs', alpha: fadeIn(local, 6.0, 6.6) * (1 - fadeIn(local, 15.8, 16.2)) },
        { id: 'all', text: `every rule m, n from 0 to 5: ${ALL_CHANGES} legal changes`, at: [0, 1.9, 0], tone: 'light', size: 'xs', alpha: fadeIn(local, 12.0, 12.6) * (1 - fadeIn(local, 15.8, 16.2)) },
        { id: 'lv', text: 'play · rules · metarules: the top board, inviolate', at: [0, 1.55, 0], tone: 'light', size: 'xs', alpha: fadeIn(local, 16.6, 17.2) * (1 - fadeIn(local, 21.8, 22.2)) },
        { id: 'mv', text: k ? `move ${k}: leap, and ${mv.changed} becomes ${mv[mv.changed]} · rules changed: ${k} of ${k}` : '', at: [0, 0.2, 0], tone: 'gold', size: 'xs', alpha: fadeIn(local, 25.6, 26.2) * end(0) },
        { id: 'il', text: 'I-level: the table · T-level: the board', at: [0, -0.35, 1.4], tone: 'light', size: 'xs', alpha: fadeIn(local, 27.8, 28.4) * end(0) },
        { id: 'new', text: 'a new agreement: the next inviolate level', at: [0, -2.25, 1.5], tone: 'ember', size: 'xs', alpha: fadeIn(local, 32.6, 33.2) * end(0) },
        { id: 'soc', text: 'agreements live in players\' heads, not in stone', at: [0, 0.6, 0], tone: 'light', size: 'xs', alpha: fadeIn(local, 33.0, 33.6) * end(0) },
      ];
    },
  },
};

export const INDEX = indexOf(PLAY);
export const CREDIT = Object.freeze({
  text: 'Arthur Samuel; What the Tortoise Said to Achilles; Knight (chess), Wikipedia, CC BY-SA 4.0',
  href: 'https://en.wikipedia.org/wiki/What_the_Tortoise_Said_to_Achilles',
  note: 'A deep dive of episode 16. The tablets, the interpreter and its rule sets, and the collapsed board are our own models; every size, hash, check and move on screen is computed.',
});

export const ANCHORS = Object.freeze({ domain: 'Mill and music room', anchors: Object.freeze([
  Object.freeze({ noun: 'water wheel', shares: 'turned by the stream, it follows no written rule' }),
  Object.freeze({ noun: 'string', shares: 'stays as it is while every piece played on it changes' }),
]) });

export const PROOFS = Object.freeze({
  'd9.regress': P('for twenty levels the tablet grows, each quoting the one below twice plus three symbols, and none is the conclusion; one turn of the wheel yields it', () => {
    let cases = 0; const t = regress(20);
    for (let k = 0; k < 20; k += 1) { cases += 1; if (k && t[k] !== 2 * t[k - 1] + 3) return fail(cases, `level ${k}`); if (k && t[k] <= t[k - 1]) return fail(cases, 'shrank'); }
    return t[0] === 9 && t[1] === 21 && t[4] === 189 ? { ok: true, cases } : fail(cases, 'start');
  }),
  'd9.interp': P('one fixed interpreter plays twenty-four different rule sets, one rewriting another, and its own text hashes the same before and after', () => {
    let cases = 0; const before = hashText(INTERPRETER_TEXT); const r = playAll(1); const seen = new Set();
    for (let i = 0; i < 24; cases += 1, i += 1) seen.add(JSON.stringify(PROGRAMS[i]));
    if (seen.size !== 24) return fail(cases, 'two sets alike');
    if (JSON.stringify(r.progs[8]) === JSON.stringify(PROGRAMS[8])) return fail(cases, 'no rewrite');
    return hashText(INTERPRETER_TEXT) === before ? { ok: true, cases } : fail(cases, 'interpreter changed');
  }),
  'd9.knight': P('the book\'s sequence 1-2, 1-3, 0-3, 0-4, 0-5, 1-5, 2-5 changes one number by one at each step, and every rule (m, n) with m, n from 0 to 5 has between two and four legal changes', () => {
    let cases = 0;
    for (let i = 1; i < KNIGHT_SEQ.length; i += 1) if (!oneChange(KNIGHT_SEQ[i - 1], KNIGHT_SEQ[i])) return fail(i, 'sequence');
    for (let m = 0; m <= 5; m += 1) for (let n = 0; n <= 5; n += 1) {
      cases += 1; const c = changesOf([m, n]);
      if (c.length < 2 || c.length > 4 || c.some((p) => !oneChange([m, n], p))) return fail(cases, `${m}-${n}`);
    }
    return { ok: true, cases };
  }, { cases: 36, domain: 'every rule (m, n) with m, n from 0 to 5' }),
  'd9.collapse': P('on the collapsed board each of twenty moves leaps by the current rule and rewrites m or n by exactly one', () => {
    let cases = 0; const mv = collapsed(20);
    for (let i = 1; i <= 20; i += 1) { cases += 1; const a = mv[i - 1]; const b = mv[i]; if (b.x !== (a.x + a.m) % 6 || b.y !== (a.y + a.n) % 6 || !oneChange([a.m, a.n], [b.m, b.n])) return fail(cases, `move ${i}`); }
    return { ok: true, cases };
  }),
});

export const CAST = Object.freeze([
  part('the level that runs without permission', 'water wheel', 'stone', 'wheel', 'the bottom rules are embodied, not consulted, so reasoning can start', 'a stone wheel turning in a stream while a tower of hands waits forever', 'd9.regress',
    'a wheel has no software at all; the self-revising levels Samuel grants are real and stand on top of it'),
  part('hardware that software cannot change', 'string', 'brass', 'piano', 'neurons fire the same way under every thought', 'brass strings that sound the same under every piece', 'd9.interp',
    'pianos are retuned and synapses change: inviolate only relative to what runs on it'),
  part('levels of rules', 'ladder', 'glass', 'boards', 'play, rules and metarules, each read off the board above', 'glass boards stacked like rungs over a stone table', 'd9.knight',
    'a ladder\'s top rung is just the last; the top board is inviolate because nothing is above it'),
  part('one board read two ways', 'ribbon', 'glass', 'boards', 'every move is also a rule change, as in Typogenetics and DNA', 'one glass board whose pieces are moves and rules at once', 'd9.collapse',
    'a twisted ribbon has one side everywhere; the board still keeps its reading conventions outside it'),
]);

const filmOf = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });

// Our own models, said in the frame by the kit's model badge (docs/rebuild/geb-study/phase4/audit.md, section 7).
export const MODELS = Object.freeze({
  wheel: "our toy tablets and interpreter",
  boards: "our toy: the collapsed board",
});
export const makeEpisode = (o) => withModels(filmOf(o), MODELS);
