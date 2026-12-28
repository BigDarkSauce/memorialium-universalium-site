/**
 * Episode 7, deep dive 8: "Tables, proofs of consistency and shortcuts" (plan s2.dv21; Chapter VII, the decision procedure,
 * Prudence and Imprudence, derived rules and levels). It branches from the weighing scene. A brass balance takes the eight
 * cards of a three-atom string and stays level; rows double with each atom; a scroll machine lists theorems where the
 * balance decides them. An egg is boxed in wax, stone and glass, each box labelled the proof of the one inside, the
 * outermost only trusted; Carroll's debate is coded into ever longer strings, each true and idle. A derivation pressed into
 * a wax mould casts <x∨~x> for any x; the second De Morgan rule is derived once for all; the brass ∨ inside a string will
 * not swap places with the chalk "or" outside it; a ladder of meta-levels climbs into smoke. Every claim is computed and
 * checked (ep07-rigor.js, ep07-kit.js). Built with the shared kit (js/cinema/dive-kit.js).
 */
import { makeDive, P, every, at, part, indexOf, board, balance, cloud, set, tautology, deMorgan2Of, searchSmall, GANTO } from './ep07-kit.js';
import { stood, under, rod, floated , phonedPlay } from './ep07-stand.js';
import { checkGEB, theoremsOf, CHAIN, SYLLOGISM, tiltOf, tildeVariants, interchanges, regress, schemaOf, isWellFormed } from './ep07-rigor.js';
import { logic } from '../../core/geb/index.js';
import { rowsFor } from '../../core/geb/propcalc-cinema.js';

const fade2 = (l, a, c) => Math.max(0, Math.min(1, (l - a) / 0.8, (c + 0.5 - l) / 0.5));
const lab = (id, text, pos, o = {}) => ({ id, text, at: pos, ...o });
const toL = (s) => s.replaceAll('<', '(').replaceAll('>', ')');

// ---- scene 1: eight cards, rows that double, a scroll machine ------------------------------------------------------------
const CHAIN3 = theoremsOf(SYLLOGISM)[0];
const ROWS3 = logic.assignments(['P', 'Q', 'R']);
const card = (env, i) => {
  const v = logic.evaluate(toL(CHAIN3), env);
  return board([-4.0 + (i % 2) * 1.75, 1.7 - Math.floor(i / 2) * 0.72, 0.3], [`${env.P ? 'T' : 'F'}${env.Q ? 'T' : 'F'}${env.R ? 'T' : 'F'} ${v ? '✓' : '✗'}`], { h: 0.26, ink: 'gold', pad: 0.3, g: 90, to: 1 });
};
const ROWS_N = [1, 2, 3, 4, 5, 6].map((n) => `${n} atom${n > 1 ? 's' : ''}: ${rowsFor(n)} rows`);
function rows(l) {
  return [
    ...balance([1.2, 0.5, 0], 0, { arm: 1.8, pr: 0.6, to: 1 }),
    ...board([1.2, 2.3, 0], [CHAIN3], { h: 0.32, ink: 'gold', pad: 0.5, g: 220, to: 1 }),
    ...ROWS3.flatMap(card),
    ...board([-2.8, 0.6, 0], ROWS_N, { h: 0.28, font: 'serif', ink: 'chalk', pad: 0.6, g: 300, from: 1 }),
    { kind: 'gear', material: 'brass', channel: 2, pos: [1.6, -0.4, 0], radius: 0.7, teeth: 12, thick: 0.25, angle: l * 0.6, g: 260, from: 1 },
    { kind: 'band', material: 'wax', channel: 2, path: [[1.6, 0.3, 0.2], [2.6, 0.6, 0.2], [3.6, 1.1, 0.2], [4.4, 1.9, 0.2]], width: 0.5, g: 200, from: 1 },
    ...board([3.2, -0.9, 0], ['koan?'], { h: 0.36, font: 'serif', ink: 'chalk', mat: 'brass', pad: 0.5, g: 120, from: 1 }),
    ...board([1.6, 2.4, 0], ['listed by rules:  r.e.', 'decided by weighing:  recursive'], { h: 0.28, font: 'serif', ink: 'gold', pad: 0.6, g: 260, from: 1 }),
  ];
}

// ---- scene 2: the egg in its boxes ------------------------------------------------------------------------------------------
// an inner box's front sinks behind the next box's front, so its label is written high on the inside of its own back wall,
// where it shows over the outer rims; the outermost box keeps its label on its front
const box = (s, mat, from, label, inside = false) => {
  const h = s * 0.6; const t = 0.06; const y = -1.85 + h / 2;
  return [
    { kind: 'slab', material: mat, channel: 2, pos: [0, -1.85, 0], size: [s, t, s], g: 90, from },
    { kind: 'slab', material: mat, channel: 2, pos: [0, y, -s / 2], size: [s, h, t], g: 90, from },
    { kind: 'slab', material: mat, channel: 2, pos: [-s / 2, y, 0], size: [t, h, s], g: 70, from },
    { kind: 'slab', material: mat, channel: 2, pos: [s / 2, y, 0], size: [t, h, s], g: 70, from },
    { kind: 'slab', material: mat, channel: 2, pos: [0, y - h * 0.2, s / 2], size: [s, h * 0.6, t], g: 90, from, ...(mat === 'glass' ? { behindGlass: 'the outer box is clear glass, so the inner labels read through its front' } : {}) },
    { kind: 'text', text: label, pos: inside ? [0, -1.85 + h - 0.13, -s / 2 + t / 2 + 0.05] : [0, y - h * 0.2, s / 2 + 0.05], height: inside ? Math.min(0.23, 0.11 * s) : 0.23, font: 'serif', material: mat === 'stone' ? 'chalk' : 'iron', ...(mat === 'wax' ? { tint: '#2a1c10' } : {}), channel: 3, grains: false, from, ...(inside ? { covered: 'an inner box sits inside the next; its label shows over the rims until the camera drops for Carroll\'s boards' } : {}) },
  ];
};
const CARROLL = regress(5);
function egg(l) {
  const shake = l > 21 && l < 24 ? 0.06 * Math.sin(l * 40) : 0;
  return [
    { kind: 'slab', material: 'stone', channel: 1, pos: [shake, -2.05, 0], size: [8, 0.3, 4], g: 360 },
    { kind: 'spheres', material: 'ice', channel: 2, points: [[0, -1.42, 0]], radius: 0.38, g: 160 },
    ...board([-2.6, 1.3, 0], ['Imprudence:', 'each rule is my own thinking;', 'name a faulty one'], { h: 0.26, font: 'serif', ink: 'gold', pad: 0.5, g: 260, to: 1 }),
    ...board([2.6, 1.3, 0], ['Prudence:', 'two followers might', 'reach x and ~x'], { h: 0.26, font: 'serif', ink: 'chalk', pad: 0.5, g: 260, to: 1 }),
    ...box(1.4, 'wax', 1, 'proof of the egg', true), ...box(2.3, 'stone', 1, 'proof of that proof', true), ...box(3.3, 'glass', 1, 'trusted'),
    ...board([0, 2.4, 0], CARROLL.slice(0, 2), { h: 0.26, ink: 'gold', pad: 0.5, g: 300, from: 2 }),
    ...board([0, 1.25, 0], [`lengths ${CARROLL.map((s) => s.length).join(', ')} · each added one true in all rows · none a move`], { h: 0.24, font: 'serif', ink: 'chalk', pad: 0.5, g: 220, from: 2 }),
  ];
}

// ---- scene 3: the mould, the two ors, the ladder ----------------------------------------------------------------------------
const CASTS = ['Q', '<P∧Q>', '~R', '<P⊃Q>'];
const RUNGS = 6;
function mould() {
  return [
    { kind: 'slab', material: 'stone', channel: 1, pos: [0, -2.05, 0], size: [10, 0.3, 3], g: 360 },
    ...board([-2.8, 0.7, 0], CHAIN.filter((l) => l.f).map((l) => l.f), { h: 0.28, ink: 'gold', pad: 0.5, g: 300, to: 1 }),
    ...board([1.0, -1.3, 0.4], ['<x∨~x>'], { h: 0.42, mat: 'wax', ink: 'iron', pad: 0.7, g: 220, to: 1 }),
    ...CASTS.flatMap((x, i) => board([2.4 + (i % 2) * 0.0, 1.9 - i * 0.75, 0], [`<${x}∨~${x}>`], { h: 0.3, mat: 'iron', ink: 'brass', pad: 0.4, g: 140, to: 1 })),
    ...board([-1.4, 2.1, 0], ['~<x∧y>  ⟷  <~x∨~y>', `derived once: ${deMorgan2Of('P', 'Q').length} lines, for any x and y`], { h: 0.28, ink: 'gold', pad: 0.6, g: 300, from: 1 }),
    ...board([-1.4, 0.4, 0], ['<P∨~P>'], { h: 0.44, mat: 'stone', ink: 'brass', pad: 0.6, g: 160, from: 1 }),
    ...board([-1.4, -0.9, 0], ['P is a theorem, or ~P is'], { h: 0.3, font: 'serif', ink: 'chalk', pad: 0.6, g: 220, from: 1 }),
    ...Array.from({ length: RUNGS }, (_, k) => ({ kind: 'bar', material: 'root', channel: 2, a: [3.0, -1.6 + k * 0.7, -k * 0.5], b: [4.2, -1.6 + k * 0.7, -k * 0.5], thick: 0.05, g: 50, from: 1 })),
    { kind: 'tubes', material: 'root', channel: 2, paths: [[[3.0, -1.9, 0.2], [3.0, -1.6 + RUNGS * 0.7, -RUNGS * 0.5]], [[4.2, -1.9, 0.2], [4.2, -1.6 + RUNGS * 0.7, -RUNGS * 0.5]]], thick: 0.06, g: 160, from: 1 },
    ...['theorems', 'Theorems', 'meta-Theorems'].map((t, k) => ({ kind: 'text', text: t, pos: [3.6, -1.3 + k * 1.4, -k * 1.0 + 0.1], height: 0.22, font: 'serif', material: 'chalk', channel: 3, from: 1 })),
    cloud('smoke', [3.6, 2.8, -3.2], [3.0, 1.6, 1.6], { g: 500, from: 1 }),
  ];
}

// ---- the screenplay -----------------------------------------------------------------------------------------------------------
// what a phone shows at each caption: [arrives at, look, span] (js/core/cinema/phone.js; ep07-stand.js phonedPlay)
const PHONE = Object.freeze({rows: [[0,[-0.56,1.78,-0.03],10.4], [6.4,[-0.69,0.3,-0.02],8.54], [13.6,[0.19,0.46,-0.02],9.19]],egg: [[0,[0.07,1.34,-0.02],9.5], [6.4,[-0.33,-0.14,0],9.25], [18.7,[0,-1.01,0.04],7.48], [29.1,[0,0.36,0],10]],cast: [[0,[0.04,1.61,-0.01],10.4], [6.4,[0,0.04,0.02],9.38], [18.7,[-1.4,0.27,0.03],7.5]]});
export const PLAY = Object.freeze(phonedPlay({
  id: 'ep07d8',
  title: 'Tables, proofs of consistency and shortcuts',
  scenes: [
    {
      id: 'rows', dur: 32, title: 'Weighing every row',
      beats: [
        { at: 0.5, say: 'A string with three atoms has eight rows: load every card.' },
        { at: 5.6, say: 'This chain of if-thens keeps the beam level eight times: a theorem.' },
        { at: 11.0, say: 'Each new atom doubles the rows: 2, 4, 8, up to 64 for six.' },
        { at: 16.4, say: 'Listing derivations by length shows theorems one by one: recursively enumerable.' },
        { at: 21.6, say: 'Weighing also certifies what is not a theorem: the set is recursive.' },
        { at: 26.8, say: 'Could a machine sort genuine koans from fakes? The chapter only asks.' },
      ],
      camera: [at(2, [-0.6, 0.4, 10.2], [-0.6, 0.4, 0], 10.4), at(31.9, [0.2, 0.6, 10.2], [0, 0.6, 0], 10.4)],
      shots: [{ at: 0.3, dur: 3.0, lift: 0.7, stagger: 0.5 }, { at: 10.6, dur: 2.0, lift: 0.3, stagger: 0.3 }],
    },
    {
      id: 'egg', dur: 33, title: 'An egg in nested boxes',
      beats: [
        { at: 0.5, say: 'Does every theorem come out true? So far we have only presumed it.' },
        { at: 5.6, say: 'Imprudence: each rule is my own thinking; name a faulty one.' },
        { at: 11.0, say: 'Prudence: two followers of the rules might still reach x and ~x.', concept: 'consistency' },
        { at: 16.4, say: 'Prove the proof sound, then that proof: an egg in box within box.' },
        { at: 21.6, say: 'The outermost box is trusted, not proved. People still ship eggs.' },
        { at: 26.8, say: 'Code Carroll\'s debate: each rule flattened into a string, true and idle.' },
      ],
      camera: [at(2, [0, 0.4, 9.8], [0, 0.2, 0], 9.6), at(15, [0, 1.4, 8.4], [0, -0.8, 0], 7.6), at(25.4, [0, 1.0, 9.0], [0, -0.4, 0], 8.4), at(27.4, [0, 0.8, 9.8], [0, 0.6, 0], 9.6), at(33, [0.4, 0.8, 9.6], [0, 0.6, 0], 9.6)],
      shots: [{ at: 0.3, dur: 2.6, lift: 0.6, stagger: 0.5 }, { at: 15.8, dur: 2.0, lift: 0.3, stagger: 0.3 }, { at: 26.4, dur: 1.8, lift: 0.3, stagger: 0.3 }],
    },
    {
      id: 'cast', dur: 33, title: 'Moulds, two ors, a ladder',
      beats: [
        { at: 0.5, say: 'Once <P∨~P> is derived, anyone writes <Q∨~Q> at once.' },
        { at: 5.6, say: 'The derivation is a mould: pour in any string for P.' },
        { at: 11.0, say: 'That is a derived rule, proved outside the system: a Theorem about theorems.' },
        { at: 16.4, say: 'Second De Morgan, ~<x∧y> to <~x∨~y>, is another such shortcut.' },
        { at: 21.6, say: 'From <P∨~P> do not conclude that P is a theorem or ~P is.' },
        { at: 26.8, say: 'Formalize the shortcuts, and the outside just moves one rung up.' },
      ],
      camera: [at(2, [0, 0.4, 10.2], [0, 0.3, 0], 10.4), at(15, [-0.4, 0.6, 10.2], [-0.2, 0.4, 0], 10.4), at(33, [0.8, 1.2, 10.4], [0.6, 0.8, 0], 10.4)],
      shots: [{ at: 0.3, dur: 2.6, lift: 0.6, stagger: 0.5 }, { at: 15.8, dur: 2.0, lift: 0.3, stagger: 0.3 }],
    },
  ],
}, PHONE));

// What holds the dive up (ep07-stand.js): boards and columns of cards on thin rods behind them, the balance as one object
// with its cords running down into its pans, the scroll machine's gear on an axle post, nested boxes resting one inside
// another, the ladder one object (its rungs set in its rails).
const num = (p, name) => Number(p.id.slice(name.length));
const zb = (b) => b.pos[2] - b.size[2] / 2 - 0.026;
const at2 = (ps, name, i) => ps.find((p) => p.id === `${name}${i}`);
const column = (id, top, dxs) => dxs.map((dx, j) => rod(`${id}-leg${'LR'[j]}`, [top.pos[0] + dx, top.pos[1], zb(top)], top));
const BAL = ['post', 'foot', 'beam', 'cords', 'panL', 'panR'];
function fixRows(ps) {
  const [pl, pr] = [4, 5].map((j) => at2(ps, 'rows', j));
  const out = ps.map((p) => { const i = num(p, 'rows');
    if (i < 6) { const q = { ...p, id: `rows-bal-${BAL[i]}` }; return i !== 3 ? q : { ...q, paths: p.paths.map((path, s) => { const pan = s ? pr : pl; return [path[0], [path[1][0], pan.pos[1] - pan.depth + 0.02, path[1][2]]]; }) }; }
    if (i === 31) return { ...p, id: 'rows-machine-gear' };
    if (i === 32) return floated({ ...p, id: 'rows-machine-scroll' }, 'the list of theorems unrolling from the machine as a strip of wax paper');
    if (i === 33) return { ...p, id: 'rows-machine-plate' };
    return p; });
  const add = []; const f = at2(ps, 'rows', 6); if (f) add.push(rod('rows-sign-pin', [f.pos[0], f.pos[1] - f.size[1] / 2 + 0.004, zb(f)], f, { floorY: 0.6 }));
  for (const [i, k] of [[8, 0], [10, 1]]) { const c = at2(ps, 'rows', i); if (c) add.push(...column(`rows-cards${k}`, c, [-0.4, 0.4])); }
  const g = at2(ps, 'rows', 31); if (g) add.push(rod('rows-machine-axle', [g.pos[0], g.pos[1], -0.15], g, { thick: 0.03 }));
  const kp = at2(ps, 'rows', 33); if (kp) add.push(...under('rows-machine-plate', kp));
  const n = at2(ps, 'rows', 24); if (n) add.push(...under('rows-counts', n, { back: true }));
  const r = at2(ps, 'rows', 35); if (r) add.push(...under('rows-listed', r, { back: true }));
  return [...out, ...add];
}
const BOX = ['bottom', 'back', 'left', 'right', 'front'];
const LEVEL = { wax: 0.12, stone: 0.06, glass: 0 };
const up = (p, dy) => ({ ...p, pos: [p.pos[0], p.pos[1] + dy, p.pos[2]] });
function fixEgg(ps) {
  const out = ps.map((p) => { const i = num(p, 'egg'); if (i < 10 || i > 27) return p; const b = Math.floor((i - 10) / 6); const j = (i - 10) % 6; const mat = ['wax', 'stone', 'glass'][b];
    const q = up(p, LEVEL[mat]); return j < 5 ? { ...q, id: `egg-${mat}box-${BOX[j]}` } : q; });
  const add = []; for (const [i, k] of [[2, 'imprudence'], [6, 'prudence']]) { const b = at2(ps, 'egg', i); if (b) add.push(...under(`egg-${k}`, b, { back: true })); }
  const c = at2(ps, 'egg', 28); if (c) add.push(...[-1.8, 1.8].map((x, j) => rod(`egg-regress-leg${'LR'[j]}`, [x, c.pos[1], zb(c)], c)));
  return [...out, ...add];
}
function fixCast(ps) {
  const out = ps.map((p) => { const i = num(p, 'cast'); return i >= 25 && i <= 30 ? { ...p, id: `cast-ladder-rung${i - 25}` } : i === 31 ? { ...p, id: 'cast-ladder-rails' } : p; });
  const add = []; const c1 = at2(ps, 'cast', 1); if (c1) add.push(...under('cast-chain', c1, { back: true }));
  const c10 = at2(ps, 'cast', 10); if (c10) add.push(...column('cast-casts', c10, [-0.5, 0.5]));
  const c18 = at2(ps, 'cast', 18); if (c18) add.push(...[-2.2, -0.6].map((x, j) => rod(`cast-rules-leg${'LR'[j]}`, [x, c18.pos[1], zb(c18)], c18)));
  return [...out, ...add];
}

const SETS = {
  rows: stood('rows', (l) => rows(l), (l, end) => [
    lab('brk', 'that every tautology is also a theorem (completeness) is not proved in the chapter', [0, 3.25, 0], { tone: 'dim', alpha: end(22.2) }),
  ], fixRows),
  egg: stood('egg', (l) => egg(l), (l, end) => [
    lab('mi', 'MI and MIU together: no clash · x and ~x: a clash, if ~ means not', [0, 2.9, 0], { tone: 'dim', alpha: fade2(l, 11.4, 15.4) }),
    lab('brk', 'a long, odd or machine-made proof is when people stop to ask', [0, 0.6, 0.6], { tone: 'dim', alpha: fade2(l, 22.0, 26.0) }),
  ], fixEgg),
  cast: stood('cast', () => mould(), (l, end) => [
    lab('two', 'the ∨ inside a string is not the "or" of English about strings', [-1.4, -1.7, 0.6], { tone: 'ember', alpha: end(22.2) }),
    lab('brk', 'formalizing the metatheory moves the outside one level up', [2.6, 3.35, 0], { tone: 'dim', alpha: end(27.2) }),
  ], fixCast),
};

// ---- cast and proofs ----------------------------------------------------------------------------------------------------------
const WEIGH24 = ['P', '~P', '<P∨~P>', '<P⊃Q>', '<P∧~P>', CHAIN3, '<<P∧Q>⊃P>', '<P⊃<P∨Q>>', '<<P⊃Q>∨<Q⊃P>>', '<P⊃<Q⊃P>>', '<<P∧~P>⊃Q>', '<P∨Q>', '<Q∨~Q>', '~<P∧~P>', '<<P⊃Q>⊃<~Q⊃~P>>', '<R⊃R>', '<<P∨Q>∧~P>', '<~~P⊃P>', '<<P∧Q>∨<~P∨~Q>>', '<P⊃~P>', '<<Q⊃R>⊃<<P⊃Q>⊃<P⊃R>>>', '<R∨<Q∨P>>', '<~R∧R>', '<<P∨Q>⊃<Q∨P>>'];
const TAUTS = WEIGH24.filter(tautology);
const XS = ['P', 'Q', 'R', '~P', '~Q', '<P∧Q>', '<P∨Q>', '<P⊃Q>', '<Q∧R>', '~<P∨Q>', '<~P⊃R>', '~~R'];
const PAIRS24 = XS.flatMap((x, i) => [[x, XS[(i + 1) % XS.length]], [x, XS[(i + 5) % XS.length]]]);
export const CAST = Object.freeze([
  part('the truth table decides', 'balance', 'brass', 'rows', 'a string is a theorem exactly when it is true in all 2^n rows', 'the beam stays level as every row\'s card is loaded', 'propcalc.rows',
    'a balance weighs once; the table doubles its work with every new atom'),
  part('a proof of a proof', 'egg', 'ice', 'egg', 'each level of proof protects the one inside, and the last is trusted', 'an egg in box within box, the outermost box unprotected', 'propcalc.egg',
    'boxes lower a risk by degrees; proofs are not probabilities'),
  part('a derived rule', 'mould', 'wax', 'cast', 'one derivation, proved outside the system, stands for all its instances', 'a wax mould pressed from one casting gives any number of castings', 'propcalc.mould',
    'a mould wears out; a derived rule, once proved, never does'),
  part('levels of theory', 'ladder', 'root', 'cast', 'theory about the system, theory about that theory, and so on', 'rungs of a ladder climbing into smoke', 'propcalc.mould',
    'a ladder has a top; formalizing the metatheory never reaches one'),
]);
export const ANCHORS = Object.freeze({ domain: 'Packing and casting', anchors: Object.freeze([
  Object.freeze({ noun: 'egg', shares: 'packed in box within box, it still rides on trust at last' }),
  Object.freeze({ noun: 'mould', shares: 'pressed once from a casting, it gives any number of copies' }),
  Object.freeze({ noun: 'ladder', shares: 'every rung reached shows another rung above' }),
]) });
export const PROOFS = Object.freeze({
  'propcalc.rows': P('rows double with each atom from 1 to 6; for 24 strings the beam rests level exactly for the tautologies; and every theorem of every derivation the films check is a tautology', () => {
    const rowsOk = [1, 2, 3, 4, 5, 6].every((n) => logic.assignments(Array.from({ length: n }, (_, i) => 'PQRSTU'[i])).length === rowsFor(n) && rowsFor(n) === 2 ** n);
    const r = every(WEIGH24, (s) => ((tiltOf(s) === 0) === tautology(s)) || `tilt ${tiltOf(s)}`);
    const thms = [...searchSmall(6).flatMap((d) => d.theorems), ...theoremsOf(GANTO), ...theoremsOf(CHAIN), ...theoremsOf(SYLLOGISM)];
    return r.ok && rowsOk && thms.every(tautology) && ROWS3.every((e) => logic.evaluate(toL(CHAIN3), e)) ? r : { ...r, ok: false, fault: r.fault ?? 'the rows or the theorems' };
  }),
  'propcalc.egg': P('for 24 tautologies, joining, double tilde and the interchanges give tautologies again, and their negations are never tautologies; each coded Carroll string after the premise is longer than the last and a tautology', () => {
    const r = every(TAUTS.length >= 12 ? [...TAUTS, ...TAUTS.map((x) => `~~${x}`)].slice(0, 24) : TAUTS, (x) => {
      const outs = [`<${x}∧<P∨~P>>`, ...tildeVariants(x), ...interchanges(x).map(([, t]) => t)];
      return (outs.every(tautology) && !tautology(`~${x}`)) || `from ${x}`;
    });
    const grow = CARROLL.every((s, k) => k === 0 || (tautology(s) && s.length > CARROLL[k - 1].length)); // the first is the premise; each added one is a tautology
    return r.ok && grow ? r : { ...r, ok: false, fault: r.fault ?? 'the Carroll strings' };
  }),
  'propcalc.mould': P('the <P∨~P> derivation with any of 12 strings for P passes the rules and yields <x∨~x>; the second De Morgan rule derived for 24 pairs x, y passes every line; <P∨~P> is a tautology while neither P nor ~P is', () => {
    const m = every(XS, (x) => { const d = schemaOf(x); return (!checkGEB(d).length && theoremsOf(d).at(-1) === `<${x}∨~${x}>`) || `mould ${x}`; });
    if (!m.ok) return m;
    const d = every(PAIRS24, ([x, y]) => { const dd = deMorgan2Of(x, y); return (!checkGEB(dd).length && tautology(theoremsOf(dd)[0]) && isWellFormed(theoremsOf(dd)[0])) || checkGEB(dd).join('; '); });
    return d.ok && tautology('<P∨~P>') && !tautology('P') && !tautology('~P') ? { ok: true, cases: m.cases + d.cases } : { ...d, ok: false };
  }),
});

export const INDEX = indexOf(PLAY);
export const CREDIT = Object.freeze({
  text: 'Truth table, Decidability (logic) and What the Tortoise Said to Achilles, Wikipedia, CC BY-SA 4.0',
  href: 'https://en.wikipedia.org/wiki/Truth_table',
  note: 'A deep dive of episode 7. Prudence and Imprudence are paraphrased in our words; every row, derivation and string on screen is computed and checked.',
});

export const makeEpisode = ({ glyph, n } = {}) => makeDive({ glyph, n, play: PLAY, sets: SETS, credit: CREDIT, index: INDEX });
