/**
 * Episode 7, deep dive 6: "Inside and outside a supposition" (plan s2.dv19; Chapter VII, the fantasy rule, fantasies
 * within fantasies and carry-over, detachment and the meanings revealed). It branches from the episode's fantasy scene. In a
 * dark stone chamber a match lights chalk lines that are only suppositions; when it dies, one if-then stays engraved in
 * gold. A glass alcove inside the chamber holds a second match: the outer light enters through its one-way window, nothing
 * leaves but the discharged if-then, and a line pushed at the glass is refused. Two stone basins joined by an iron pipe
 * act out detachment; stepping stones cross a creek of truths. Every derivation is checked line by line (ep07-rigor.js
 * checkGEB) and every theorem weighed by truth table. Built with the shared kit (js/cinema/dive-kit.js).
 */
import { makeDive, P, every, at, part, indexOf, board, flame, set, tautology, exportOf, searchSmall } from './ep07-kit.js';
import { stood, under, rod, pin, floated , phonedPlay } from './ep07-stand.js';
import { checkGEB, theoremsOf, FANTASY, NESTED, ROWS, truth } from './ep07-rigor.js';

const fade2 = (l, a, c) => Math.max(0, Math.min(1, (l - a) / 0.8, (c + 0.5 - l) / 0.5));
const ramp = (l, a, b = a + 0.8) => Math.max(0, Math.min(1, (l - a) / (b - a)));
const lab = (id, text, pos, o = {}) => ({ id, text, at: pos, ...o });

// ---- the derivations the film shows -----------------------------------------------------------------------------------
const FIRST = Object.freeze([{ by: 'push' }, { f: 'P', by: 'premise' }, { f: '~~P', by: 'double-tilde', from: [2] }, { by: 'pop' }, { f: '<P⊃~~P>', by: 'fantasy' }]);
const XS = ['P', 'Q', 'R', '~P', '~Q', '~R', '<P∧Q>', '<P∨Q>', '<P⊃Q>', '<Q∧R>', '<Q∨R>', '<Q⊃R>', '<P∧~P>', '<P∨~P>', '~~P', '~<P∧Q>', '<~P⊃Q>', '<R⊃P>', '<<P∧Q>∧R>', '<P∨<Q∨R>>', '~~~Q', '<~Q∧~R>', '<P⊃<Q⊃P>>', '<<P⊃Q>⊃P>'];
const SELF = (x) => [{ by: 'push' }, { f: x, by: 'premise' }, { by: 'pop' }, { f: `<${x}⊃${x}>`, by: 'fantasy' }];
const SEARCH = searchSmall(6);
const SEARCH_THM = [...new Set(SEARCH.flatMap((d) => d.theorems))];
const EXPORT_BAD = XS.filter((x) => !tautology(x)).length;

// ---- scene 1: the chamber and the match -------------------------------------------------------------------------------
const WALL_Z = -0.6;
const chamber = [
  { kind: 'slab', material: 'stone', channel: 1, pos: [0, 0.4, WALL_Z], size: [10, 5.6, 0.3], g: 700, k: 0.35 },
  { kind: 'slab', material: 'stone', channel: 1, pos: [0, -2.05, 0.8], size: [10, 0.3, 3.0], g: 400, k: 0.4 },
];
/** A matchstick (from..to) and its flame, which burns only over the shots [lit0, lit1). */
const match = (x, y, { from, to, lit = [from, to], h = 0.55 } = {}) => [
  { kind: 'bar', material: 'root', channel: 2, a: [x, y - 0.9, 0.6], b: [x, y, 0.6], thick: 0.045, g: 60, from, to },
  flame([x, y, 0.6], { g: 340, h, from: lit[0], to: lit[1] }),
];
/** A line of a fantasy: chalk while the match burns, gone when it dies (alpha by time). */
const line = (t, x, y, a, b, { ink = 'chalk', h = 0.34, from, to, z = WALL_Z + 0.2 } = {}) => ({ kind: 'text', text: t, pos: [x, y, z], height: h, material: ink, channel: 3, alpha: 1, from, to, _win: [a, b] });
const engr = (t, x, y, a, { from, to, h = 0.42, z = WALL_Z + 0.2 } = {}) => ({ kind: 'text', text: t, pos: [x, y, z], height: h, material: 'gold', channel: 3, from, to, _in: a });
function fantasyScene(l) {
  const ps = [...chamber];
  ps.push(...match(-3.6, 0.2, { from: 0, to: 2, lit: [0, 1] }));
  ps.push(...[['[', 2.0, 1.0], ['P', 1.4, 1.6], ['~~P', 0.8, 3.6], [']', 0.2, 6.0]].map(([t, y, a], i) => line(t, -1.4 + (i ? 0.5 : 0), y, a, 9.4, { from: 0, to: 1 })));
  ps.push(engr('<P⊃~~P>', 1.8, -0.8, 9.0, { from: 0, to: 2 }));
  ps.push(...match(-3.6, 0.2, { from: 2, lit: [2, 3] }));
  ps.push(...[['[', 2.2], ['<P∧Q>', 1.6], ['P', 1.0], ['Q', 0.4], ['<Q∧P>', -0.2], [']', -0.8]].map(([t, y], i) => line(t, -1.2 + (i && i < 5 ? 0.5 : 0), y, 11.4 + i * 1.0, 18.4, { from: 2, to: 3 })));
  ps.push(engr('<<P∧Q>⊃<Q∧P>>', 2.2, -1.4, 18.0, { from: 2 }));
  ps.push(...board([2.4, 2.2, -0.2], ['if <P∧Q> were a theorem,', 'so would <Q∧P> be'], { h: 0.26, font: 'serif', ink: 'chalk', pad: 0.5, g: 220, from: 2 }));
  return ps.map(finish(l));
}
const finish = (l) => (p) => {
  const { _win, _in, ...q } = p;
  if (_win) return { ...q, alpha: ramp(l, _win[0]) * (1 - ramp(l, _win[1] - 0.6, _win[1])) };
  if (_in !== undefined) return { ...q, alpha: ramp(l, _in, _in + 1.2) };
  return q;
};

// ---- scene 2: the glass alcove ----------------------------------------------------------------------------------------
const ALC = [1.6, 0.3, -0.1];
function alcoveScene(l) {
  const ps = [...chamber,
    { kind: 'slab', material: 'stone', channel: 1, pos: [ALC[0], ALC[1], ALC[2] - 0.3], size: [4.4, 3.6, 0.2], g: 300, k: 0.45 },
    { kind: 'slab', material: 'glass', channel: 2, pos: [ALC[0] - 2.2, ALC[1], ALC[2] + 0.4], size: [0.08, 3.6, 1.4], g: 200 },
  ];
  ps.push(...match(-3.8, 0.4, { from: 0, lit: [0, 3] }));
  ps.push(...match(3.4, 0.4, { from: 1, lit: [1, 2], h: 0.45 }));
  ps.push(line('P', -2.8, 1.6, 0.6, 16.8, { to: 3 }));
  ps.push(line('Q', 1.0, 1.4, 4.4, 11.8, { from: 1, to: 2, z: -0.15 }));
  ps.push(line('P', 1.0, 0.8, 6.2, 11.8, { from: 1, to: 2, z: -0.15 }));
  ps.push(line('<P∧Q>', 1.6, 0.2, 9.0, 11.8, { from: 1, to: 2, z: -0.15 }));
  ps.push(engr('<Q⊃<P∧Q>>', 1.6, -0.6, 11.6, { from: 2, to: 3, z: -0.15 }));
  ps.push(engr('<P⊃<Q⊃<P∧Q>>>', -1.2, -1.75, 16.8, { from: 3, z: 0.1 }));
  // the carried line travelling in through the glass, and a line pushed at the glass from inside
  const inX = -2.8 + 3.8 * ramp(l, 6.0, 7.2);
  ps.push({ kind: 'cloud', material: 'light', body: false, g: 160, k: 1.2, from: 1, to: 2, points: (j) => [inX + (((j * 0.618) % 1) - 0.5) * 0.3, 1.2 + (((j * 0.7548) % 1) - 0.5) * 0.3, 0.1] });
  ps.push(...board([-1.2, 2.6, 0], ['Q  ⟶  out?   refused'], { h: 0.3, ink: 'gold', pad: 0.5, g: 160, from: 4 }));
  return ps.map(finish(l));
}

// ---- scene 3: basins on a slope, stepping stones ------------------------------------------------------------------------
const BP = [-2.6, 0.9, 0]; const BQ = [1.6, -1.1, 0];
const basin = (c, full, sh = {}) => [
  { kind: 'tubes', material: 'iron', channel: 2, paths: [Array.from({ length: 25 }, (_, k) => { const a = (k / 24) * Math.PI * 2; return [c[0] + 0.85 * Math.cos(a), c[1], c[2] + 0.85 * Math.sin(a)]; })], thick: 0.08, g: 140, ...sh },
  { kind: 'slab', material: 'stone', channel: 1, pos: [c[0], c[1] - 0.4, c[2]], size: [1.9, 0.7, 1.9], g: 200, ...sh },
  ...(full ? [{ kind: 'water', material: 'water', channel: 2, pos: [c[0], c[1] - 0.02, c[2]], radius: 0.8, g: 140, ...sh }] : []),
];
const STONES = Array.from({ length: 7 }, (_, k) => [-3.6 + k * 1.2, -1.75, 0.6 * Math.sin(k * 1.7)]);
const walker = (l) => { const u = Math.max(0, Math.min(STONES.length - 1, (l - 23) * 0.9)); const k = Math.floor(u); const f = u - k; const a = STONES[k]; const b = STONES[Math.min(k + 1, STONES.length - 1)]; return [a[0] + (b[0] - a[0]) * f, a[1] + 0.35 + 0.5 * Math.sin(Math.PI * f), a[2] + (b[2] - a[2]) * f]; };
function basinsScene(l) {
  return [
    { kind: 'slab', material: 'stone', channel: 1, pos: [-0.6, -0.4, -0.6], size: [7.5, 0.25, 2.2], rot: [0, 0, -0.45], g: 400, k: 0.4, to: 2 },
    ...basin(BP, true, { to: 2 }), ...basin(BQ, false, { to: 1 }), ...basin(BQ, true, { from: 1, to: 2 }),
    { kind: 'bar', material: 'iron', channel: 2, a: [BP[0] + 0.7, BP[1] - 0.3, 0.3], b: [BQ[0] - 0.7, BQ[1] + 0.1, 0.3], thick: 0.12, g: 160, from: 1, to: 2 },
    { kind: 'cloud', material: 'water', body: false, g: 300, k: 1.1, from: 1, to: 2, points: (j, n) => { const u = j / n; return [BP[0] + 0.7 + (BQ[0] - BP[0] - 1.4) * u, BP[1] - 0.1 + (BQ[1] - BP[1] + 0.4) * u + 0.1, 0.3 + (((j * 0.618) % 1) - 0.5) * 0.08]; } },
    ...board([BP[0], BP[1] + 0.75, 0], ['P'], { h: 0.4, ink: 'gold', pad: 0.4, g: 80, to: 2 }),
    ...board([BQ[0] + 1.5, BQ[1] + 0.9, 0], ['Q'], { h: 0.4, ink: 'gold', pad: 0.4, g: 80, from: 1, to: 2 }),
    ...board([-0.4, 2.6, 0], ['∧ and   ∨ or (vel)   ~ not   ⊃ if-then'], { h: 0.3, font: 'serif', ink: 'chalk', pad: 0.6, g: 240, from: 1, to: 2 }),
    // the creek
    { kind: 'water', material: 'water', channel: 2, pos: [0, -1.95, 0], radius: 4.6, g: 400, from: 2 },
    { kind: 'spheres', material: 'stone', channel: 1, points: STONES, radius: 0.36, g: 420, from: 2 },
    { kind: 'spheres', material: 'gold', channel: 2, points: [walker(l)], radius: 0.16, g: 60, from: 2 },
    ...board([0, 1.4, -0.4], ['<P⊃~~P>', '<<P∧Q>⊃<Q∧P>>', '<P⊃<Q⊃<P∧Q>>>'], { h: 0.32, ink: 'gold', pad: 0.6, g: 300, from: 2 }),
  ];
}

// ---- the screenplay -----------------------------------------------------------------------------------------------------
// what a phone shows at each caption: [arrives at, look, span] (js/core/cinema/phone.js; ep07-stand.js phonedPlay)
const PHONE = Object.freeze({match: [[0,[-0.42,1.08,-0.02],10.75], [6.8,[0.39,0.39,-0.03],10.5], [13.9,[0.02,0.38,-0.03],10]],window: [[0,[0.36,1.65,0.02],10.5], [6.7,[0.42,0.39,-0.03],10.75], [13.6,[-0.01,0.39,-0.01],10]],basins: [[0,[-0.35,1.24,-0.08],10.02], [8.2,[-0.37,0.42,0],10.14], [22.4,[0.07,-1.56,0.13],10.4], [27.8,[0.26,-1.91,0.2],10.4]]});
export const PLAY = Object.freeze(phonedPlay({
  id: 'ep07d6',
  title: 'Inside and outside a supposition',
  scenes: [
    {
      id: 'match', dur: 33, title: 'What the match leaves',
      beats: [
        { at: 0.5, say: 'Strike a match: suppose P. No theorem is needed; just ask what if.' },
        { at: 6.0, say: 'In its light, double tilde gives ~~P. The flame dies; <P⊃~~P> stays.', concept: 'fantasy rule' },
        { at: 11.6, say: 'A second match: suppose <P∧Q>; separate P and Q; join <Q∧P>.' },
        { at: 17.0, say: 'Pop out: <<P∧Q>⊃<Q∧P>>. The lines inside were never theorems.' },
        { at: 22.4, say: 'A square bracket pushes into the supposition; the closing one pops out.' },
        { at: 27.4, say: 'The English remark, if x were a theorem so would y be, becomes <x⊃y>.' },
      ],
      camera: [at(2, [-0.6, 0.4, 8.6], [-0.6, 0.6, 0], 9), at(10, [0.4, 0.2, 8.4], [0.4, 0.2, 0], 9), at(11.5, [-0.4, 0.4, 9.2], [0.2, 0.6, 0], 9.6), at(33, [0.4, 0.4, 9.4], [0.4, 0.4, 0], 9.6)],
      shots: [{ at: 0.3, dur: 2.4, lift: 0.6, stagger: 0.5 }, { at: 9.4, dur: 0.8, lift: 0.1, stagger: 0.1 }, { at: 11.0, dur: 1.4, lift: 0.2, stagger: 0.2 }, { at: 18.4, dur: 0.8, lift: 0.1, stagger: 0.1 }],
    },
    {
      id: 'window', dur: 33, title: 'A match within a match',
      beats: [
        { at: 0.5, say: 'Suppositions nest: a match struck inside the light of another.' },
        { at: 5.6, say: 'Carry-over: what holds one level up may be brought in. P enters.' },
        { at: 11.0, say: 'Join P and Q. The inner match dies: <Q⊃<P∧Q>> remains.' },
        { at: 16.4, say: 'The outer dies: <P⊃<Q⊃<P∧Q>>> is engraved in reality.' },
        { at: 21.6, say: 'Nothing passes out through the glass, or any supposition becomes a theorem.', concept: 'carry-over' },
        { at: 27.0, say: 'No depth limit: suppositions stack, pushed and popped like films within films.' },
      ],
      camera: [at(2, [0, 0.4, 9.6], [0, 0.4, 0], 10), at(8, [1.0, 0.4, 7.4], [1.4, 0.4, 0], 7.4), at(14, [0, 0.4, 9.8], [0, 0.2, 0], 10), at(33, [-0.4, 0.8, 9.8], [-0.2, 0.6, 0], 10)],
      shots: [{ at: 0.3, dur: 2.6, lift: 0.6, stagger: 0.5 }, { at: 4.0, dur: 1.2, lift: 0.2, stagger: 0.2 }, { at: 11.8, dur: 0.8, lift: 0.1, stagger: 0.1 }, { at: 16.8, dur: 0.8, lift: 0.1, stagger: 0.1 }, { at: 21.2, dur: 1.2, lift: 0.1, stagger: 0.1 }],
    },
    {
      id: 'basins', dur: 33, title: 'Use and build',
      beats: [
        { at: 0.5, say: 'Detachment: from x and <x⊃y>, write y. No further premise is asked.', concept: 'detachment' },
        { at: 5.8, say: 'The fantasy rule builds an if-then; detachment uses one.' },
        { at: 11.0, say: 'Their usual names: the deduction theorem and modus ponens.' },
        { at: 16.4, say: 'The readings: ∧ and, ∨ or (Latin vel), ~ not, ⊃ if-then.' },
        { at: 21.6, say: 'This or is inclusive, true when both hold; exclusive or differs in one row.' },
        { at: 27.0, say: 'Read aloud, theorems sound trivial: the rules step from truth to truth.' },
      ],
      camera: [at(2, [-0.4, 0.6, 10.2], [-0.4, 0.0, 0], 10), at(20, [0, 0.8, 10.2], [-0.2, 0.2, 0], 10.4), at(22.4, [0, 0.6, 10.6], [0, -0.2, 0], 10.4), at(33, [0.6, 1.2, 10.2], [0.2, -0.4, 0], 10.4)],
      shots: [{ at: 0.3, dur: 3.0, lift: 0.7, stagger: 0.5 }, { at: 5.6, dur: 1.6, lift: 0.2, stagger: 0.3 }, { at: 21.6, dur: 2.0, lift: 0.4, stagger: 0.3 }],
    },
  ],
}, PHONE));

// What holds the dive up. The chamber (wall, floor, the alcove's back and glass) is one built object; each match stands on
// a thin iron pin; a board in front of the wall is held to it by two short pins.
const num = (p, name) => Number(p.id.slice(name.length));
const IRON = { kind: 'bar', material: 'iron', channel: 1, tint: '#4a4440', grains: false, thick: 0.02 };
const toWall = (id, b) => { const zb = b.pos[2] - b.size[2] / 2; return [-0.3, 0.3].map((f, j) => ({ ...IRON, id: `${id}-pin${'LR'[j]}`, a: [b.pos[0] + f * b.size[0], b.pos[1], zb + 0.004], b: [b.pos[0] + f * b.size[0], b.pos[1], WALL_Z + 0.15], ...(b.from !== undefined ? { from: b.from } : {}), ...(b.to !== undefined ? { to: b.to } : {}) })); };
const matches = (ps, name) => ps.filter((p) => p.kind === 'bar' && p.material === 'root').map((p, k) => pin(`${name}-match${k}`, { ...p, kind: 'bar' }, { thick: 0.02 }));
function fixMatch(ps) {
  const out = ps.map((p) => (p.id === 'match0' ? { ...p, id: 'match-chamber-wall' } : p.id === 'match1' ? { ...p, id: 'match-chamber-floor' } : p));
  return [...out, ...matches(ps, 'match')];
}
const CHAMBER = ['wall', 'floor', 'alcove', 'glass'];
function fixWindow(ps) {
  const out = ps.map((p) => { const i = num(p, 'window'); return i < 4 ? { ...p, id: `window-chamber-${CHAMBER[i]}` } : p; });
  const b = ps.find((p) => p.id === 'window15');
  return [...out, ...matches(ps, 'window'), ...(b ? toWall('window-refused', b) : [])];
}
// The hill, its two basins and the pipe between them are one built object; the boards stand on rods (the P board on the
// basin's rim, the legend on the hill), the walker is caught mid-hop.
const HILL = { 0: 'slope', 1: 'ringP', 2: 'blockP', 4: 'ringQ0', 5: 'blockQ0', 6: 'ringQ1', 7: 'blockQ1', 9: 'pipe' };
const hillTop = (x) => -0.4 - Math.tan(0.45) * (x + 0.6) + 0.125 / Math.cos(0.45);
function fixBasins(ps) {
  const out = ps.map((p) => { const i = num(p, 'basins'); return HILL[i] ? { ...p, id: `basins-hill-${HILL[i]}` } : i === 19 ? floated(p, 'a walker caught mid-hop from stone to stone') : p; });
  const at = (i) => ps.find((p) => p.id === `basins${i}`); const zb = (b) => b.pos[2] - b.size[2] / 2 - 0.026; const add = [];
  const bp = at(11); if (bp) add.push(...under('basins-boardP', bp, { spread: 0.47, floorY: BP[1] + 0.07 }));
  const bq = at(13); if (bq) add.push(...under('basins-boardQ', bq, { spread: 0.2 }));
  const lg = at(15); if (lg) add.push(...[-1.4, 0.4].map((x, j) => rod(`basins-legend-leg${'LR'[j]}`, [x, lg.pos[1] - 0.2, zb(lg)], lg, { floorY: hillTop(x) })));
  const th = at(20); if (th) add.push(...under('basins-theorems', th, { back: true, spread: 0.25 }));
  return [...out, ...add];
}

const XOR_DIFF = ROWS.filter((e) => truth('<P∨Q>', e) !== (e.P !== e.Q)).length;
const SETS = {
  match: stood('match', (l) => fantasyScene(l), (l, end) => [
    lab('in', 'inside: suppositions only', [-1.2, 2.75, 0], { tone: 'dim', alpha: fade2(l, 2.4, 9.0) }),
    lab('brk', 'these were never theorems; only what is engraved is', [0, 3.2, 0], { tone: 'dim', alpha: end(18.6) }),
  ], fixMatch),
  window: stood('window', (l) => alcoveScene(l), (l, end) => [
    lab('carry', 'carried in, one level at a time', [-0.6, 1.95, 0.4], { alpha: fade2(l, 6.0, 10.6) }),
    lab('bad', `if lines could leave: all ${XS.length} strings tried become theorems, ${EXPORT_BAD} of them not tautologies`, [0, 3.25, 0], { tone: 'ember', alpha: end(22.4) }),
    lab('good', `without that: all ${SEARCH.length} derivations of up to six lines give only tautologies`, [2, -2.65, 0.6], { tone: 'gold', alpha: end(24.6) }),
  ], fixWindow),
  basins: stood('basins', (l) => basinsScene(l), (l, end) => [
    lab('rows', 'in all 4 rows: never x true, <x⊃y> true and y false', [0, 3.2, 0], { alpha: fade2(l, 6.4, 20.6) }),
    lab('xor', `inclusive and exclusive or differ in ${XOR_DIFF} row: P and Q both true`, [0, 2.65, 0], { tone: 'gold', alpha: end(22.2) }),
    lab('brk', 'water runs by gravity; detachment is a step the system must take', [0, -2.75, 0.8], { tone: 'dim', alpha: fade2(l, 11.4, 20.6) }),
  ], fixBasins),
};

// ---- cast and proofs ----------------------------------------------------------------------------------------------------
export const ANCHORS = Object.freeze({ domain: 'Chambers and crossings', anchors: Object.freeze([
  Object.freeze({ noun: 'window', shares: 'light from outside enters; here nothing is let out' }),
  Object.freeze({ noun: 'pebble', shares: 'stepping stones keep a walker dry however twisted the path' }),
]) });
export const CAST = Object.freeze([
  part('the fantasy rule', 'match', 'fire', 'match', 'what follows from a supposition holds only inside it; outside remains <supposition⊃result>', 'what a struck match shows is seen while it burns; one engraving remains', 'propcalc.fantasies',
    'a match leaves ash and smoke; a fantasy leaves exactly one line, its if-then'),
  part('carry-over, one way', 'window', 'glass', 'window', 'lines of outer levels may enter a fantasy; none may leave it', 'a pane through which the outer light falls in and nothing passes out', 'propcalc.export',
    'real windows pass light both ways; the one-way rule is a convention we label'),
  part('detachment', 'river', 'water', 'basins', 'from x and <x⊃y>, y', 'a full basin and a pipe down to an empty one fill it', 'propcalc.detachrows',
    'water runs by gravity; detachment is an act the system performs'),
  part('steps from truth to truth', 'pebble', 'stone', 'basins', 'each rule leads from tautologies to tautologies', 'stepping stones that keep a walker dry', 'propcalc.detachrows',
    'a walker sees the stones; the system sees no meanings at all'),
]);
export const PROOFS = Object.freeze({
  'propcalc.fantasies': P('both fantasies of the film pass the rules line by line, and for 24 premises x the one-line fantasy <x⊃x> passes and is a tautology', () => {
    const film = [...checkGEB(FIRST), ...checkGEB(FANTASY), ...checkGEB(NESTED)];
    if (film.length) return { ok: false, cases: 3, fault: film.join('; ') };
    const r = every(XS, (x) => (!checkGEB(SELF(x)).length && tautology(`<${x}⊃${x}>`)) || 'refused or not a tautology');
    return r.ok && tautology(theoremsOf(FIRST)[0]) ? { ok: true, cases: r.cases + 3 } : r;
  }),
  'propcalc.export': P('for 24 strings the rules refuse to carry a supposed line out of its fantasy (otherwise all would be theorems, most not tautologies); and every theorem of every derivation of up to six lines is a tautology', () => {
    const r = every(XS, (x) => checkGEB(exportOf(x)).length > 0 || 'the export was allowed');
    if (!r.ok) return r;
    return EXPORT_BAD > 0 && SEARCH_THM.length > 0 && SEARCH_THM.every(tautology) ? { ok: true, cases: r.cases + SEARCH.length } : { ok: false, cases: r.cases, fault: 'a theorem that is no tautology' };
  }),
  'propcalc.detachrows': P('in every row of P and Q, no x, y among them has x and <x⊃y> true with y false; inclusive and exclusive or differ in exactly one row', () => {
    const atoms = ['P', 'Q', '~P', '~Q']; let cases = 0;
    for (const env of ROWS) { cases += 1; for (const x of atoms) for (const y of atoms) if (truth(x, env) && truth(`<${x}⊃${y}>`, env) && !truth(y, env)) return { ok: false, cases, fault: `${x} ${y}` }; }
    return XOR_DIFF === 1 ? { ok: true, cases } : { ok: false, cases, fault: `${XOR_DIFF} rows` };
  }, { cases: 4, domain: 'the 4 rows of P and Q' }),
});

export const INDEX = indexOf(PLAY);
export const CREDIT = Object.freeze({
  text: 'Natural deduction, Deduction theorem and Modus ponens, Wikipedia, CC BY-SA 4.0',
  href: 'https://en.wikipedia.org/wiki/Natural_deduction',
  note: 'A deep dive of episode 7. Captions are original; every derivation on screen passes a rule checker and every theorem is weighed by truth table.',
});

export const makeEpisode = ({ glyph, n } = {}) => makeDive({ glyph, n, play: PLAY, sets: SETS, credit: CREDIT, index: INDEX });
