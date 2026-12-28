/**
 * Episode 7, deep dive 7: "Rewiring the gates and Ganto's axe" (plan s2.dv20; Chapter VII, the contrapositive, De Morgan
 * and switcheroo rules, semi-interpretation, and the koan of Ganto's axe worked through in the rules). It branches from the
 * stepping-stone scene. Dominoes and iron latches show the three interchanges; four chalk-free lines climb to <P∨~P>. A
 * brass balance loads the cards of every row: level for <P∨~P>, tipped for <P⊃Q>. Then the threat <<P⊃Q>∧<~P⊃Q>> is taken
 * as a supposition and derived to Q in 25 checked lines; our copy of the book prints lines 14 and 17 wrongly, and the film
 * shows both what is printed and what the rules force. The monks go on sitting. Every line passes the checker
 * (ep07-rigor.js checkGEB) and is weighed by truth table. Built with the shared kit (js/cinema/dive-kit.js).
 */
import { makeDive, P, every, at, part, indexOf, board, balance, set, tautology, GANTO, GANTO_PRINTED, derivationText } from './ep07-kit.js';
import { stood, under, rod, floated , phonedPlay } from './ep07-stand.js';
import { checkGEB, theoremsOf, CHAIN, ROWS, truth, tiltOf, interchanges, isWellFormed } from './ep07-rigor.js';
import { logic } from '../../core/geb/index.js';
// tubes paths meant to curve (the renderer runs a smooth curve through them): why each is smooth
const SMOOTH_WIRE = 'a wire bends round in two branches';

const fade2 = (l, a, c) => Math.max(0, Math.min(1, (l - a) / 0.8, (c + 0.5 - l) / 0.5));
const lab = (id, text, pos, o = {}) => ({ id, text, at: pos, ...o });
const env3 = logic.assignments(['P', 'Q', 'R']);

// ---- scene 1: the interchanges --------------------------------------------------------------------------------------------
const PAIRS = [['<x⊃y>', '<~y⊃~x>', 'contrapositive'], ['<~x∧~y>', '~<x∨y>', 'De Morgan'], ['<x∨y>', '<~x⊃y>', 'switcheroo']];
const CHAIN_LINES = CHAIN.filter((l) => l.f && !['premise', 'double-tilde'].includes(l.by) || (l.by === 'double-tilde' && CHAIN.indexOf(l) > 4));
const RULE_OF = { fantasy: 'fantasy', contrapositive: 'contrapositive', 'double-tilde': 'double tilde', switcheroo: 'switcheroo' };
const domino = (x, tilt, from, to) => ({ kind: 'slab', material: 'stone', channel: 1, pos: [x + 0.55 * Math.sin(tilt), -1.35 + 0.55 * (Math.cos(tilt) - 1) + 0.11 * Math.abs(Math.sin(tilt)), 0.8], size: [0.22, 1.1, 0.6], rot: [0, 0, -tilt], g: 120, from, to });
const latchRow = (cx, y, from, to) => [
  { kind: 'tubes', material: 'iron', channel: 2, paths: [[[cx - 1.5, y, 0], [cx + 1.5, y, 0]]], thick: 0.04, g: 80, from, to },
];
function rewire(l) {
  const fall = Math.max(0, Math.min(1, (l - 2) / 0.8)) * (1 - Math.max(0, Math.min(1, (l - 6.5) / 0.8)));
  const ps = [
    { kind: 'slab', material: 'stone', channel: 1, pos: [0, -2.05, 0.6], size: [10, 0.3, 2.4], g: 360 },
    ...board([1.6, 1.4, 0], PAIRS.map(([a, b, n]) => `${a}  ⟷  ${b}`), { h: 0.32, ink: 'gold', pad: 0.7, g: 360, to: 1 }),
    ...board([1.6, -0.4, 0], PAIRS.map(([, , n]) => n), { h: 0.26, font: 'serif', ink: 'chalk', pad: 0.5, g: 220, to: 1 }),
    domino(-3.6, 1.1 * fall, 0, 1), domino(-2.7, 1.1 * Math.max(0, fall - 0.25) / 0.75, 0, 1),
    // De Morgan as wiring: two latches in a row (left) against two gates side by side under one latch (right)
    ...latchRow(-2.6, 0.6, 1, 2), ...latchRow(2.6, 0.6, 1, 2),
    ...[-3.2, -2.0].map((x, i) => ({ kind: 'slab', material: 'brass', channel: 2, pos: [x, 0.6, 0.08], size: [0.55, 0.42, 0.12], g: 80, from: 1, to: 2, id: `lat${i}` })),
    ...['P', 'Q'].flatMap((t, i) => [{ kind: 'text', text: t, pos: [[-3.2, -2.0][i], 0.6, 0.2], height: 0.28, material: 'iron', channel: 3, from: 1, to: 2 }]),
    { kind: 'tubes', smooth: SMOOTH_WIRE, material: 'iron', channel: 2, paths: [[[1.4, 0.6, 0], [1.8, 1.2, 0], [2.8, 1.2, 0], [3.2, 0.6, 0]], [[1.4, 0.6, 0], [1.8, 0.0, 0], [2.8, 0.0, 0], [3.2, 0.6, 0]]], thick: 0.04, g: 120, from: 1, to: 2 },
    ...[[2.3, 1.2, 'P'], [2.3, 0.0, 'Q']].flatMap(([x, y, t]) => [{ kind: 'slab', material: 'iron', channel: 2, pos: [x, y, 0.08], size: [0.5, 0.36, 0.12], g: 70, from: 1, to: 2 }, { kind: 'text', text: t, pos: [x, y, 0.2], height: 0.26, material: 'chalk', channel: 3, from: 1, to: 2 }]),
    { kind: 'slab', material: 'brass', channel: 2, pos: [3.9, 0.6, 0.08], size: [0.55, 0.42, 0.12], g: 80, from: 1, to: 2 },
    { kind: 'text', text: '∨', pos: [3.9, 0.6, 0.2], height: 0.28, material: 'iron', channel: 3, from: 1, to: 2 },
    ...board([-2.6, 2.0, 0], ['<~P∧~Q>'], { h: 0.34, ink: 'gold', pad: 0.5, g: 140, from: 1, to: 2 }),
    ...board([2.6, 2.0, 0], ['~<P∨Q>'], { h: 0.34, ink: 'gold', pad: 0.5, g: 140, from: 1, to: 2 }),
    ...board([0, 0.4, 0], CHAIN.slice(4).map((l) => `${l.f.padEnd(10, ' ')}  ${RULE_OF[l.by]}`), { h: 0.34, ink: 'gold', pad: 0.8, g: 400, from: 2 }),
  ];
  return ps;
}

// ---- scene 2: the balance and the cards ------------------------------------------------------------------------------------
const CARD = (i, env, val, from, to) => [
  ...board([-4.1 + i * 0.0, 1.6 - i * 0.78, 0.3], [`P ${env.P ? 'T' : 'F'}  Q ${env.Q ? 'T' : 'F'}  ${val ? '✓' : '✗'}`], { h: 0.26, ink: val ? 'gold' : 'chalk', k: val ? 0.6 : 0.3, pad: 0.4, g: 110, from, to }),
];
function level(l) {
  const ps = [];
  [['<P∨~P>', 0], ['<P⊃Q>', 1], ['P', 2]].forEach(([s, k]) => {
    const tilt = -tiltOf(s) * 1.2; // the pan of all the cases (right) goes down
    ps.push(...balance([1.2, 0.6, 0], tilt, { arm: 1.8, pr: 0.6, from: k, to: k + 1 }));
    ps.push(...board([1.2, 2.3, 0], [s], { h: 0.4, ink: 'gold', pad: 0.5, g: 160, from: k, to: k + 1 }));
    ROWS.forEach((env, i) => ps.push(...CARD(i, env, truth(s, env), k, k + 1)));
  });
  return ps;
}

// ---- scene 3: Ganto's derivation on the wall ---------------------------------------------------------------------------
const TEXT = derivationText(GANTO);
const WALL = { kind: 'slab', material: 'stone', channel: 1, pos: [0, 0.3, -0.5], size: [11, 6.2, 0.3], g: 600, k: 0.35 };
const col = (from, to, x, shot, mark = {}) => TEXT.slice(from - 1, to).map((t, i) => {
  const n = from + i; const bad = mark[n];
  return { kind: 'text', text: t, pos: [x, 2.7 - i * 0.43, -0.12], height: 0.28, align: 'left', material: bad ? 'chalk' : 'gold', channel: 3, from: shot };
});
function axeWall() {
  return [
    WALL,
    // shot 0: the threat
    ...board([0, 1.4, 0], ['P: you say a word', 'Q: I cut off your heads'], { h: 0.32, font: 'serif', ink: 'chalk', pad: 0.6, g: 220, to: 1 }),
    ...board([0, -0.3, 0], ['<<P⊃Q>∧<~P⊃Q>>'], { h: 0.42, ink: 'gold', pad: 0.6, g: 200, to: 1 }),
    // shot 1: lines 1-13; shot 2: lines 14-25 with the two corrections
    ...col(1, 13, -4.9, 1).map((p) => ({ ...p, to: 2 })),
    ...col(14, 25, -4.9, 2),
    ...board([2.6, 1.4, 0.0], ['printed 14:  <~P∨~~P>', 'rules give:  ~<P∨~P>', '', 'printed 17:  <~P∨~P>⊃Q>', 'rules give:  <<P∨~P>⊃Q>'], { h: 0.28, ink: 'chalk', pad: 0.6, g: 320, from: 2 }),
  ];
}

// ---- scene 4: the fork and the monks -----------------------------------------------------------------------------------
const STEP = (k) => { const a = -2.6 + (k / 24) * 5.2; return [a * 1.3, -1.75, 1.2 - 0.6 * Math.cos(a)]; };
function monks(l) {
  const lit = Math.max(0, Math.min(25, Math.floor((l - 9.5) * 2.6)));
  const raise = 0.15 * Math.sin(l * 1.4) * (l < 16 ? 1 : Math.max(0, 1 - (l - 16)));
  return [
    { kind: 'slab', material: 'stone', channel: 1, pos: [0, -2.05, 0], size: [10, 0.3, 4], g: 400, k: 0.4 },
    { kind: 'band', material: 'chalk', channel: 2, path: [[-4, -1.845, 1.6], [-1.4, -1.845, 0.8], [0, -1.845, -1.0], [1.4, -1.845, 0.8], [4, -1.845, 1.6]], width: 0.35, flat: true, g: 200 },
    { kind: 'slab', material: 'stone', channel: 1, pos: [0, -1.0, -1.6], size: [1.6, 1.6, 1.4], g: 200 },
    { kind: 'bar', material: 'root', channel: 2, a: [0.6, -0.4, -0.4], b: [0.0, 1.6 + raise, -0.6], thick: 0.06, g: 80 },
    { kind: 'slab', material: 'iron', channel: 2, pos: [-0.25, 1.7 + raise, -0.6], size: [0.7, 0.45, 0.08], g: 100 },
    ...[-0.9, 0.9].flatMap((x) => [
      { kind: 'slab', material: 'stone', channel: 1, pos: [x, -1.65, 0.3], size: [0.7, 0.4, 0.6], g: 80 },
      { kind: 'spheres', material: 'stone', channel: 1, points: [[x, -1.1, 0.3]], radius: 0.28, g: 60 },
    ]),
    { kind: 'spheres', material: 'stone', channel: 1, points: Array.from({ length: 25 }, (_, k) => STEP(k)), radius: 0.13, g: 500, from: 1 },
    ...(lit > 0 ? [{ kind: 'spheres', material: 'gold', channel: 2, points: Array.from({ length: lit }, (_, k) => [STEP(k)[0], STEP(k)[1] + 0.16, STEP(k)[2]]), radius: 0.08, g: 25 * lit, grains: false, from: 1 }] : []),
  ];
}

// ---- the screenplay -----------------------------------------------------------------------------------------------------
// what a phone shows at each caption: [arrives at, look, span] (js/core/cinema/phone.js; ep07-stand.js phonedPlay)
const PHONE = Object.freeze({rewire: [[0,[0.02,0.06,-0.01],8.94], [28.5,[-0.01,-0.25,0.04],9.88]],level: [[0,[-0.58,1.72,0.02],10], [6.4,[-1.14,0.38,0.03],8.63]],axe: [[0,[-0.24,0.99,0],9.4], [6.8,[-1.85,0.31,0.02],8.64], [14,[-0.36,0.3,0.04],11.75], [24.7,[-0.24,0.31,0.02],11.25]],monks: [[0,[0.01,-0.08,-0.69],9.5], [6.4,[-0.05,-0.49,-0.13],9.91], [16.8,[0.01,-0.38,-0.37],9.23], [22.2,[0.04,-0.35,-0.55],8.53]]});
export const PLAY = Object.freeze(phonedPlay({
  id: 'ep07d7',
  title: 'Rewiring the gates and Ganto\'s axe',
  scenes: [
    {
      id: 'rewire', dur: 33, title: 'Three interchanges',
      beats: [
        { at: 0.5, say: 'Three interchanges finish the list: contrapositive, De Morgan, switcheroo.', concept: 'contrapositive' },
        { at: 5.6, say: 'Either form may replace the other, even inside a larger string.' },
        { at: 11.0, say: 'Two latches in a row act as two side-by-side gates under one latch.' },
        { at: 16.4, say: 'Whoever studies the Way is far from it; whoever is near does not study.' },
        { at: 21.6, say: 'Neither flag nor wind is moving: not one of the two moves.' },
        { at: 26.8, say: '<P⊃~~P>, contrapositive, double tilde, switcheroo: <P∨~P>.' },
      ],
      camera: [at(2, [-0.8, 0.4, 10.2], [-0.4, 0.2, 0], 10.4), at(10, [0, 0.8, 10.2], [0, 0.6, 0], 10.4), at(33, [0.4, 0.6, 9.6], [0, 0.4, 0], 9.8)],
      shots: [{ at: 0.3, dur: 1.8, lift: 0.6, stagger: 0.4 }, { at: 10.6, dur: 1.8, lift: 0.3, stagger: 0.3 }, { at: 26.0, dur: 1.6, lift: 0.3, stagger: 0.3 }],
    },
    {
      id: 'level', dur: 31, title: 'Every row on the balance',
      beats: [
        { at: 0.5, say: 'Semi-interpret: read the connectives, leave the atoms blank. P or not P.' },
        { at: 5.6, say: 'Put any sentence for P: the result is true every time.' },
        { at: 10.8, say: 'Load the cards of every row: for <P∨~P> the beam stays level.' },
        { at: 15.8, say: 'For <P⊃Q> it tips: one row of four is false.' },
        { at: 20.8, say: 'True under every completion of the atoms: a tautology.', concept: 'tautology' },
        { at: 25.8, say: 'It says nothing of P itself: P alone tips, and so does ~P.' },
      ],
      camera: [at(2, [-0.4, 0.4, 10.2], [-0.6, 0.4, 0], 10), at(31, [0.2, 0.6, 9.8], [-0.4, 0.4, 0], 10)],
      shots: [{ at: 0.3, dur: 3.0, lift: 0.7, stagger: 0.5 }, { at: 15.4, dur: 1.4, lift: 0.2, stagger: 0.2 }, { at: 25.4, dur: 1.4, lift: 0.2, stagger: 0.2 }],
    },
    {
      id: 'axe', dur: 37, title: 'The threat, in the rules',
      beats: [
        { at: 0.5, say: 'Ganto raises an axe: speak, and your heads go; keep silent, they go.' },
        { at: 6.0, say: 'P: you say a word. Q: I cut off your heads.' },
        { at: 11.4, say: 'Suppose the threat; separate it; turn each half by contrapositive.' },
        { at: 16.8, say: 'Suppose ~Q inside; carry, detach ~P and ~~P, join them.' },
        { at: 22.2, say: 'De Morgan gives ~<P∨~P>; out, and contrapositive: <<P∨~P>⊃Q>.' },
        { at: 27.4, say: 'Our copy prints lines 14 and 17 wrongly; the rules force these.' },
        { at: 32.4, say: 'Switcheroo gives <P∨~P>; detachment gives Q, inside the supposition.' },
      ],
      camera: [at(2, [0, 0.4, 9.4], [0, 0.4, 0], 9.6), at(11, [-1.6, 0.2, 12.4], [-2.2, 0.0, 0], 8.4), at(26, [0.4, 0.5, 11.8], [0, 0.3, 0], 10.4), at(37, [0.4, 0.4, 11.8], [0, 0.3, 0], 10.4)],
      shots: [{ at: 0.3, dur: 2.4, lift: 0.6, stagger: 0.5 }, { at: 11.0, dur: 2.0, lift: 0.3, stagger: 0.4 }, { at: 21.8, dur: 2.0, lift: 0.3, stagger: 0.4 }],
    },
    {
      id: 'monks', dur: 27, title: 'The monks keep sitting',
      beats: [
        { at: 0.5, say: 'Both branches of the path, speech and silence, pass under the axe.' },
        { at: 5.6, say: 'The calculus has no rule for cases; the excluded middle does the work.' },
        { at: 10.8, say: 'Twenty-five checked lines. The last rule used was detachment.' },
        { at: 16.0, say: 'The monks go on meditating. Ganto drops the axe: true students.' },
        { at: 21.4, say: 'The derivation stays valid; the koan answers from outside the system.' },
      ],
      camera: [at(2, [0, 4.2, 8.4], [0, -1.0, 0], 9.4), at(10, [0, 2.4, 9.6], [0, -0.8, 0], 10), at(27, [0.8, 0.8, 8.6], [0, -0.4, -0.6], 8.4)],
      shots: [{ at: 0.3, dur: 2.6, lift: 0.6, stagger: 0.5 }, { at: 9.6, dur: 1.4, lift: 0.2, stagger: 0.2 }],
    },
  ],
}, PHONE));

// What holds the dive up (ep07-stand.js). Each wiring (wire, latches, gates) is one object on two thin posts; the boards
// stand on rods behind them, down to the bench or to the wire below.
const num = (p, name) => Number(p.id.slice(name.length));
const zb = (b) => b.pos[2] - b.size[2] / 2 - 0.026;
const WIRES = { 11: 'rewire-wireL-wire', lat0: 'rewire-wireL-latch0', lat1: 'rewire-wireL-latch1', 12: 'rewire-wireR-wire', 17: 'rewire-wireR-branches', 18: 'rewire-wireR-gateP', 20: 'rewire-wireR-gateQ', 22: 'rewire-wireR-or' };
function fixRewire(ps) {
  const out = ps.map((p) => { const k = WIRES[p.id] ?? WIRES[num(p, 'rewire')]; return k ? { ...p, id: k } : p; });
  const at = (i) => ps.find((p) => p.id === `rewire${i}`); const add = [];
  const w11 = at(11); if (w11) add.push(...[-4.05, -1.15, 1.15, 4.05].map((x, j) => rod(`rewire-wire${j < 2 ? 'L' : 'R'}-post${'LR'[j % 2]}`, [x, 0.6 - 0.04, 0], w11)));
  const sign = (i, name, xs) => { const b = at(i); if (b) add.push(...xs.map(([x, y], j) => rod(`rewire-${name}-leg${'LR'[j]}`, [x, b.pos[1] - 0.2, zb(b)], b, { floorY: y }))); };
  sign(24, 'and-sign', [[-3.26, 0.63], [-1.94, 0.63]]); sign(26, 'or-sign', [[1.94, 1.23], [3.26, 0.63]]);
  const b5 = at(5); if (b5) add.push(...under('rewire-names', b5, { back: true }));
  const b28 = at(28); if (b28) add.push(...under('rewire-chain', b28, { back: true }));
  return [...out, ...add];
}
// Each balance is one object; its cords run down into its pans; the formula board rests on a rod on the post, the cards on two rods.
const BAL = ['post', 'foot', 'beam', 'cords', 'panL', 'panR'];
function fixLevel(ps) {
  const pans = (k) => [4, 5].map((j) => ps.find((p) => p.id === `level${16 * k + j}`));
  const out = ps.map((p) => { const i = num(p, 'level'); const k = Math.floor(i / 16); const j = i % 16;
    if (j < 6) { const q = { ...p, id: `level-bal${k}-${BAL[j]}` };
      if (j === 3) { const [l, r] = pans(k); return { ...q, paths: p.paths.map((path, s) => { const pan = s ? r : l; return [path[0], [path[1][0], pan.pos[1] - pan.depth + 0.02, path[1][2]]]; }) }; }
      return q; }
    return p; });
  const add = [];
  for (const k of [0, 1, 2]) {
    const b = ps.find((p) => p.id === `level${16 * k + 6}`); if (b) add.push(rod(`level-sign${k}-pin`, [b.pos[0], b.pos[1] - b.size[1] / 2 + 0.004, zb(b)], b, { floorY: 0.7 }));
    const c = ps.find((p) => p.id === `level${16 * k + 8}`); if (c) add.push(...[-0.5, 0.5].map((dx, j) => rod(`level-cards${k}-leg${'LR'[j]}`, [c.pos[0] + dx, c.pos[1], zb(c)], c)));
  }
  return [...out, ...add];
}
const AXE = 'the raised axe of the koan, held over both paths of the fork (its holder is left out of the picture)';
const fixMonks = (ps) => ps.map((p) => (p.id === 'monks3' ? floated({ ...p, id: 'monks-axe-handle' }, AXE) : p.id === 'monks4' ? floated({ ...p, id: 'monks-axe-head' }, AXE) : p));

const SETS = {
  rewire: stood('rewire', (l) => rewire(l), (l, end) => [
    lab('dom', 'the second still standing: the first never fell', [-3.1, 0.2, 0.8], { alpha: fade2(l, 6.6, 10.2) }),
    lab('dm', 'equal in all 4 rows', [0, 2.75, 0], { tone: 'gold', alpha: fade2(l, 12.0, 25.4) }),
    lab('flag', 'our copy glosses P as "the flag is not moving"; the reading needs "the flag is moving"', [0, -1.25, 0.6], { tone: 'ember', alpha: fade2(l, 21.8, 25.6) }),
    lab('brk', 'a few readings illustrate; the four rows of the truth table check every case', [0, 2.6, 0], { tone: 'dim', alpha: end(27.6) }),
  ], fixRewire),
  level: stood('level', (l) => level(l), (l, end) => [
    lab('rain', '<P∨Q> read "it rains, or it does not" is true for one reading only', [0.8, -2.2, 0.6], { tone: 'dim', alpha: fade2(l, 6.0, 10.4) }),
    lab('brk', '"universally true" is a count over every completion, not a weight', [0.8, 3.0, 0], { tone: 'dim', alpha: end(21.4) }),
  ], fixLevel),
  axe: set('axe', () => axeWall(), (l, end) => [
    lab('chk', `all ${GANTO.length} lines pass the rule checker; each true wherever its suppositions are`, [0, 3.65, 0], { tone: 'gold', alpha: end(32.8) }),
  ]),
  monks: stood('monks', (l) => monks(l), (l, end) => [
    lab('two', 'speak ⊃ heads off · silent ⊃ heads off', [0, 2.4, -0.6], { tone: 'light', alpha: fade2(l, 1.0, 9.4) }),
    lab('thm', 'in reality: <<<P⊃Q>∧<~P⊃Q>>⊃Q>', [0, 2.4, -0.6], { tone: 'gold', lang: 'zxx', alpha: fade2(l, 11.4, 15.6) }),
    lab('tok', 'Tokusan: "how is it on their side?" (the koan leaves Ganto\'s reply open)', [0, 2.4, -0.6], { tone: 'dim', alpha: end(17.0) }),
  ], fixMonks),
};

// ---- cast and proofs ----------------------------------------------------------------------------------------------------
const XY = ['P', 'Q', '~P', '<P∧Q>', '<Q∨R>', '<P⊃R>'];
const CONTEXTS = ['_', '~_', '<_∧R>', '<R∨_>', '<_⊃Q>', '<P⊃_>', '~~_', '<<_∧P>∨~R>'];
const FORMS24 = [...['P', 'Q', 'R', '~P', '<P∨~P>', '<P⊃P>', '<P⊃Q>', '<P∧~P>', '<Q⊃<P⊃Q>>', '<<P⊃Q>∨<Q⊃P>>', '<P∨Q>', '<~~P⊃P>'], ...['<<P∧Q>⊃P>', '<P⊃<P∨Q>>', '<<P⊃Q>⊃<~Q⊃~P>>', '~<P∧~P>', '<Q∧~Q>', '<R⊃~R>', '<<P∨Q>⊃<Q∨P>>', '~<P∨~P>', '<<P⊃Q>∧<Q⊃R>>', '<<<P⊃Q>∧<~P⊃Q>>⊃Q>', '<P∨<Q∨~P>>', '<<P∧Q>∨~P>']];
export const CAST = Object.freeze([
  part('the contrapositive', 'domino', 'stone', 'rewire', '<x⊃y> and <~y⊃~x> are true in the same rows', 'if the first falling fells the second, a second still standing means the first never fell', 'propcalc.interchange',
    'dominoes fall in time, one after the other; an if-then has no before and after'),
  part('De Morgan as wiring', 'gate', 'iron', 'rewire', '<~x∧~y> and ~<x∨y> agree in every row, and in every context', 'two latches in a row against two gates side by side under one latch', 'propcalc.interchange',
    'a gate can stick half open; a sentence is only true or false'),
  part('a tautology', 'balance', 'brass', 'level', 'a string true in every row of its atoms', 'the beam stays level as every row\'s card is loaded', 'propcalc.semi',
    'a real balance weighs mass; here only the count of true rows matters'),
  part('the threat derived', 'axe', 'iron', 'monks', 'from <<P⊃Q>∧<~P⊃Q>>, Q, by 25 checked lines', 'both branches of the path pass under one raised axe', 'propcalc.ganto',
    'the path suggests a choice is made; the derivation never decides P'),
]);
export const ANCHORS = Object.freeze({ domain: 'The mountain path', anchors: Object.freeze([
  Object.freeze({ noun: 'axe', shares: 'raised over both branches of a fork, whichever is taken' }),
]) });
export const PROOFS = Object.freeze({
  'propcalc.interchange': P('each of the three interchanges agrees in every row for 36 pairs of x, y, and placed into 8 contexts the two forms give the same column every time', () => {
    const cases = PAIRS.flatMap(([a, b]) => XY.flatMap((x) => XY.map((y) => ({ a: a.replaceAll('x', x).replaceAll('y', y), b: b.replaceAll('x', x).replaceAll('y', y) }))));
    // x and y are put in one pass, so a y inside x would be caught: none of XY contains the letters x or y
    return every(cases, ({ a, b }) => CONTEXTS.every((c) => env3.every((e) => truth(c.replaceAll('_', a), e) === truth(c.replaceAll('_', b), e))) || 'a context tells the forms apart');
  }),
  'propcalc.semi': P('for 24 strings, the beam rests level exactly for those true in every row of their atoms; P and ~P both tip', () => every(FORMS24, (s) => ((tiltOf(s) === 0) === tautology(s) && tiltOf('P') > 0 && tiltOf('~P') > 0) || `tilt ${tiltOf(s)}`)),
  'propcalc.ganto': P('all 25 lines of Ganto\'s derivation pass the rules; every line is true in each row where its open suppositions are; the theorem is a tautology; the printed lines 14 and 17 fail the rules', () => {
    const f = checkGEB(GANTO); if (f.length) return { ok: false, cases: 1, fault: f.join('; ') };
    const open = []; let cases = 0;
    for (const l of GANTO) {
      if (l.by === 'push') { open.push(null); continue; } if (l.by === 'pop') { open.pop(); continue; }
      if (l.by === 'premise') open[open.length - 1] = l.f;
      cases += 1;
      const ok = env3.every((e) => !open.every((p) => p === null || truth(p, e)) || truth(l.f, e));
      if (!ok) return { ok: false, cases, fault: l.f };
    }
    const printed14 = !interchanges('<~P∧~~P>').some(([, t]) => t === GANTO_PRINTED[14]); const printed17 = !isWellFormed(GANTO_PRINTED[17]);
    return printed14 && printed17 && tautology(theoremsOf(GANTO)[0]) ? { ok: true, cases: cases + 2 } : { ok: false, cases, fault: 'the printed lines' };
  }),
});

export const INDEX = indexOf(PLAY);
export const CREDIT = Object.freeze({
  text: 'Contraposition, De Morgan\'s laws and Tautology (logic), Wikipedia, CC BY-SA 4.0',
  href: 'https://en.wikipedia.org/wiki/De_Morgan%27s_laws',
  note: 'A deep dive of episode 7. The koan is retold in our words. Lines 14 and 17 of the derivation are shown corrected (our copy prints them wrongly; the rules force the corrected forms); every line is checked.',
});

export const makeEpisode = ({ glyph, n } = {}) => makeDive({ glyph, n, play: PLAY, sets: SETS, credit: CREDIT, index: INDEX });
void CHAIN_LINES;
