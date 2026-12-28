/**
 * Episode 7, deep dive 5: "From words to well-formed strings" (plan s2.dv18; Chapter VII, the four words, the alphabet and
 * formation rules, the eight test strings, and the first three rules of a system with no axioms). It branches from the
 * episode's scene on well-formed strings. Four lanes of iron channels, one for each of and, or, not and if-then, run
 * through all four rows of P and Q: water reaches the outlet exactly when the string is true. Eight stone slabs carry the
 * test strings, brass rings round the three that parse; a tree of slabs takes the chapter's long string back to its atoms.
 * Three iron hammers fall on an empty anvil until a match is struck. Everything is computed (ep07-rigor.js parseG,
 * decompose, tildeVariants, truth) and checked below. Built with the shared kit (js/cinema/dive-kit.js).
 */
import { makeDive, P, every, at, part, indexOf, board, flame, set, tautology } from './ep07-kit.js';
import { stood, under, rod, pin, floated , phonedPlay } from './ep07-stand.js';
import { ROWS, truth, isWellFormed, decompose, parseG, showG, tildeVariants } from './ep07-rigor.js';
// tubes paths meant to curve (the renderer runs a smooth curve through them): why each is smooth
const SMOOTH_PIPE = 'a bent pipe curves round';

const fade2 = (l, a, c) => Math.max(0, Math.min(1, (l - a) / 0.8, (c + 0.5 - l) / 0.5));
const lab = (id, text, pos, o = {}) => ({ id, text, at: pos, ...o });
const TF = (b) => (b ? 'true' : 'false');

// ---- scene 1: four lanes of gates ---------------------------------------------------------------------------------------
/** A lane: branches from spring to outlet, each a list of gates (atom, latch); water passes a branch whose gates all open. */
export const SLUICE = Object.freeze([
  { name: 'and', formula: '<P∧Q>', branches: [[['P', false], ['Q', false]]] },
  { name: 'or', formula: '<P∨Q>', branches: [[['P', false]], [['Q', false]]] },
  { name: 'not', formula: '~P', branches: [[['P', true]]] },
  { name: 'if-then', formula: '<P⊃Q>', branches: [[['P', true]], [['Q', false]]] },
].map(Object.freeze));
export const gateUp = ([atom, latch], env) => (latch ? !env[atom] : env[atom]);
export const laneFlows = (lane, env) => lane.branches.some((b) => b.every((g) => gateUp(g, env)));
const LX = [-4.5, -1.5, 1.5, 4.5]; const TOP = 1.3; const BOT = -1.35;
function lane(li, env, shot) {
  const ln = SLUICE[li]; const cx = LX[li]; const nb = ln.branches.length; const sh = { from: shot, to: shot + 1 }; const out = [];
  const flows = laneFlows(ln, env);
  out.push({ kind: 'bowl', material: 'iron', channel: 2, pos: [cx, TOP, 0], radius: 0.5, depth: 0.22, ...sh });
  out.push({ kind: 'water', material: 'water', channel: 2, pos: [cx, TOP - 0.06, 0], radius: 0.42, g: 80, ...sh });
  out.push({ kind: 'bowl', material: 'iron', channel: 2, pos: [cx, BOT, 0], radius: 0.55, depth: 0.24, ...sh });
  if (flows) out.push({ kind: 'water', material: 'water', channel: 2, pos: [cx, BOT - 0.07, 0], radius: 0.47, g: 120, ...sh });
  ln.branches.forEach((br, bi) => {
    const bx = nb === 1 ? cx : cx + (bi === 0 ? -0.48 : 0.48);
    const path = [[cx, TOP - 0.2, 0], [bx, TOP - 0.55, 0], [bx, BOT + 0.55, 0], [cx, BOT + 0.2, 0]];
    out.push({ kind: 'tubes', smooth: SMOOTH_PIPE, material: 'iron', channel: 2, paths: [path], thick: 0.035, g: 120, ...sh });
    const open = br.every((g) => gateUp(g, env));
    br.forEach((g, gi) => {
      const y = br.length === 1 ? 0 : 0.42 - gi * 0.84; const up = gateUp(g, env);
      out.push({ kind: 'slab', material: g[1] ? 'brass' : 'iron', channel: 2, pos: [bx, y + (up ? 0.42 : 0), 0.08], size: [0.5, 0.32, 0.1], g: 90, ...sh });
      out.push({ kind: 'text', text: g[0], pos: [bx, y + (up ? 0.42 : 0), 0.2], height: 0.26, material: g[1] ? 'iron' : 'chalk', channel: 3, ...sh });
    });
    if (open) out.push({ kind: 'cloud', material: 'water', body: false, g: 160, k: 1.1, ...sh, points: (j, n) => { const u = j / n; const p = u < 0.33 ? [cx + (bx - cx) * (u / 0.33), TOP - 0.2 - 0.35 * (u / 0.33)] : u < 0.67 ? [bx, TOP - 0.55 - (TOP - BOT - 1.1) * ((u - 0.33) / 0.34)] : [bx + (cx - bx) * ((u - 0.67) / 0.33), BOT + 0.55 - 0.35 * ((u - 0.67) / 0.33)]; return [p[0] + (((j * 0.618) % 1) - 0.5) * 0.06, p[1], 0.12]; } });
  });
  return out;
}
const sluice = [
  ...SLUICE.flatMap((ln, li) => board([LX[li], 2.35, 0], [ln.formula], { h: 0.3, ink: 'gold', pad: 0.45, g: 120 })),
  ...ROWS.flatMap((env, k) => [
    ...SLUICE.flatMap((_, li) => lane(li, env, k)),
    ...board([0, 3.45, 0], [`row ${k + 1}:  P ${TF(env.P)},  Q ${TF(env.Q)}`], { h: 0.26, font: 'serif', ink: 'chalk', pad: 0.5, g: 160, from: k, to: k + 1 }),
  ]),
];

// ---- scene 2: the alphabet, the build, the eight test strings, the tree ------------------------------------------------
const BUILD = ['P', 'Q′', '~Q′', '<P⊃~Q′>', '~<P⊃~Q′>', '~~<P⊃~Q′>'];
const BUILD_RULE = ['atom', 'atom (Q, prime)', 'rule 1: ~x', 'rule 4: <x⊃y>', 'rule 1: ~x', 'rule 1: ~x'];
export const TESTS = Object.freeze(['<P>', '<~P>', '<P∧Q∧R>', '<P∧Q>', '<<P∧Q>∧<Q~∧P>>', '<P∧~P>', '<<P∨<Q⊃R>>∧<~P∨~R′>>', '<P∧Q>∧<Q∧P>']);
const FIB = new Set([1, 2, 3, 5, 8]);
const slot = (i) => [i < 4 ? -2.6 : 2.6, 1.6 - (i % 4) * 1.05, 0];
const ring = (c, w) => Array.from({ length: 33 }, (_, k) => { const a = (k / 32) * Math.PI * 2; return [c[0] + (w / 2 + 0.25) * Math.cos(a), c[1] + 0.42 * Math.sin(a), 0.2]; });
const tests = TESTS.flatMap((s, i) => {
  const c = slot(i); const ok = isWellFormed(s); const w = s.length * 0.18 + 0.9;
  return [
    ...board(c, [`${i + 1}   ${s}`], { h: 0.28, ink: ok ? 'gold' : 'chalk', k: ok ? 0.6 : 0.3, pad: 0.5, w, from: 1, to: 2 }),
    ...(ok ? [{ kind: 'band', material: 'brass', channel: 2, path: ring(c, w), width: 0.06, closed: true, g: 160, from: 1, to: 2, float: 'a ring drawn round a string that parses: a mark, not a thing' }] : []),
  ];
});
const build = BUILD.flatMap((s, i) => board([-1.2, 2.0 - i * 0.75, 0], [s.padEnd(10, ' ') + '  ' + BUILD_RULE[i]], { h: 0.28, ink: 'gold', w: 6.2, pad: 0.4, g: 140, to: 1 }));
/** The decomposition tree laid out: depth down, leaves in order across. */
function treeLayout(root) {
  const nodes = []; let leaf = 0;
  const go = (n, d) => { const kids = n.parts.map((p) => go(p, d + 1)); const x = kids.length ? kids.reduce((a, k) => a + k.x, 0) / kids.length : leaf++; const me = { s: n.s, x, d, kids }; nodes.push(me); return me; };
  go(root, 0); return { nodes, leaves: leaf };
}
const LONG = '<~<P∧~Q′>∨~~<P⊃~Q′>>';
const TREE = treeLayout(decompose(LONG));
const TX = (x) => -3.6 + x * (7.2 / Math.max(1, TREE.leaves - 1)); const TY = (d) => 2.5 - d * 0.85;
const tree = [
  ...TREE.nodes.flatMap((n) => board([TX(n.x), TY(n.d), 0], [n.s], { h: 0.24, ink: n.kids.length ? 'gold' : 'chalk', pad: 0.3, g: 90, depth: 0.1, from: 2 })),
  { kind: 'tubes', material: 'brass', channel: 2, paths: TREE.nodes.flatMap((n) => n.kids.map((k) => [[TX(n.x), TY(n.d) - 0.25, -0.08], [TX(k.x), TY(k.d) + 0.25, -0.08]])), thick: 0.025, g: 260, from: 2 },
];

// ---- scene 3: the forge -------------------------------------------------------------------------------------------------
const ANVIL = [0, -0.9, 0];
const HAMMERS = [['joining', -2.6], ['separation', 0], ['double tilde', 2.6]];
function forge(l) {
  const out = [
    { kind: 'slab', material: 'stone', channel: 1, pos: [0, -2.15, 0], size: [9, 0.3, 2.6], g: 360 },
    { kind: 'slab', material: 'iron', channel: 2, pos: [ANVIL[0], -1.6, 0], size: [1.0, 0.8, 0.8] },
    { kind: 'slab', material: 'iron', channel: 2, pos: [ANVIL[0], -1.05, 0], size: [2.6, 0.3, 1.0] },
  ];
  HAMMERS.forEach(([name, x], i) => {
    const lift = Math.max(0, Math.sin(l * 2.2 + i * 2.1)); const hx = x * 0.35; const y = -0.55 + 1.3 * lift;
    out.push({ kind: 'bar', material: 'root', channel: 2, a: [hx, y, 0.2 + i * 0.15 - 0.15], b: [hx + (x === 0 ? 0 : x * 0.5), y + 1.3, 0.2 + i * 0.15 - 0.15], thick: 0.07, g: 70, to: 1 });
    out.push({ kind: 'slab', material: 'iron', channel: 2, pos: [hx, y, 0.2 + i * 0.15 - 0.15], size: [0.55, 0.3, 0.3], g: 80, to: 1 });
    out.push(...board([x * 1.25, 2.4, 0], [name], { h: 0.28, font: 'serif', ink: 'chalk', pad: 0.4, g: 110, to: 1 }));
  });
  // the match is struck: a stone appears, two stones bound and parted
  const sep = Math.min(1, Math.max(0, (l - 25) / 2));
  out.push({ kind: 'bar', material: 'root', channel: 2, a: [-3.2, -1.95, 0.6], b: [-2.6, -1.0, 0.6], thick: 0.04, g: 60, from: 1 });
  out.push(flame([-2.6, -1.0, 0.6], { g: 300, h: 0.5, from: 1 }));
  out.push({ kind: 'spheres', material: 'stone', channel: 1, points: [[-0.45 - 0.35 * sep, -0.62, 0], [0.45 + 0.35 * sep, -0.62, 0]], radius: 0.28, g: 160, from: 1 });
  out.push({ kind: 'tubes', material: 'thread', channel: 2, paths: [[[-0.45, -0.62, 0.29], [0.45, -0.62, 0.29]]], thick: 0.03, g: 50, from: 1, alpha: 1 - sep });
  out.push(...board([-0.9, 1.6, 0], ['<P∧Q>  ⟶  P ,  Q', 'P  ⟶  ~~P', '<P~~∧Q>  refused'], { h: 0.3, ink: 'gold', pad: 0.6, g: 300, from: 1 }));
  return out;
}

// ---- the screenplay -----------------------------------------------------------------------------------------------------
// what a phone shows at each caption: [arrives at, look, span] (js/core/cinema/phone.js; ep07-stand.js phonedPlay)
const PHONE = Object.freeze({sluice: [[0,[0.03,2.34,-0.06],12.4], [6.4,[0.06,0.78,-0.03],11]],rings: [[0,[-0.86,1.5,0.02],9.19], [6.4,[-0.46,0.12,0.02],9.1], [12.6,[0.6,-0.04,0],9.1], [24.3,[0.08,0.37,-0.03],9]],forge: [[0,[0.04,1.24,0.02],9.6], [6.4,[0.01,0.29,0.02],9.1], [24.1,[-0.39,0.07,0],9.6]]});
export const PLAY = Object.freeze(phonedPlay({
  id: 'ep07d5',
  title: 'From words to well-formed strings',
  scenes: [
    {
      id: 'sluice', dur: 33, title: 'Four lanes of gates',
      beats: [
        { at: 0.5, say: 'Four words become symbols: and is ∧, or ∨, not ~, if-then ⊃.' },
        { at: 5.6, say: 'Atoms stand for whole sentences: this mind is Buddha; this flax weighs three pounds.' },
        { at: 10.6, say: 'Row by row, water reaches the outlet exactly when the string is true.' },
        { at: 16.0, say: 'If-then fails in one row only: P holds and Q does not.' },
        { at: 21.2, say: 'All, some, because stay outside: this calculus never looks inside a sentence.' },
        { at: 26.4, say: 'And loses its "and then": married and had a child, either order.' },
      ],
      camera: [at(2, [0, 0.9, 11.6], [0, 0.7, 0], 12.4), at(33, [0.2, 1.6, 11.2], [0, 0.6, 0], 12.4)],
      shots: [{ at: 0.3, dur: 3.6, lift: 0.8, stagger: 0.5 }, { at: 9.8, dur: 1.2, lift: 0.1, stagger: 0.1 }, { at: 15.2, dur: 1.2, lift: 0.1, stagger: 0.1 }, { at: 20.6, dur: 1.2, lift: 0.1, stagger: 0.1 }],
    },
    {
      id: 'rings', dur: 36, title: 'Strings that parse',
      beats: [
        { at: 0.5, say: 'The alphabet: P, Q, R, a prime for more atoms, four connectives, brackets.' },
        { at: 5.6, say: 'Each binary connective brings its own brackets: every string parses one way.' },
        { at: 10.6, say: 'Eight test strings. Only numbers 4, 6 and 7 are well formed.', concept: 'well-formed string' },
        { at: 16.2, say: 'The failures, 1, 2, 3, 5 and 8, are the Fibonacci numbers: a joke.' },
        { at: 21.6, say: 'Run the rules backwards: every split is shorter, so the test always stops.' },
        { at: 27.0, say: 'Every branch of the chapter\'s long string ends in an atom.' },
        { at: 31.6, say: '<P∧~P> is well formed too: form says nothing about truth.' },
      ],
      camera: [at(2, [-1.0, 0.4, 9.6], [-1.0, 0.3, 0], 9), at(9, [0, 0.6, 10.6], [0, 0.4, 0], 10), at(21, [0, 0.6, 10.8], [0, 0.4, 0], 10.4), at(22.8, [0, 0.4, 10.8], [0, 0.2, 0], 10.4), at(36, [0.3, 0.6, 10.4], [0, 0.2, 0], 10.4)],
      shots: [{ at: 0.3, dur: 3.6, lift: 0.8, stagger: 0.5 }, { at: 9.6, dur: 2.0, lift: 0.3, stagger: 0.3 }, { at: 21.4, dur: 2.0, lift: 0.3, stagger: 0.3 }],
    },
    {
      id: 'forge', dur: 32, title: 'Three hammers, no metal',
      beats: [
        { at: 0.5, say: 'Three hammers: joining, separation, double tilde. The anvil is empty.' },
        { at: 5.6, say: 'Joining makes <x∧y> from x and y; separation takes it apart again.' },
        { at: 11.0, say: 'Double tilde: drop ~~ anywhere, or add it where the string stays well formed.' },
        { at: 16.4, say: 'But each hammer needs a theorem to strike. With no axioms: nothing.' },
        { at: 21.6, say: 'Something else must make the first theorem. Strike a match.' },
        { at: 26.6, say: 'Only that rule takes a mere supposition in place of a theorem.' },
      ],
      camera: [at(2, [0, 0.0, 9.4], [0, 0.0, 0], 9.6), at(20, [0.4, 0.2, 9.2], [0, -0.1, 0], 9.6), at(22, [-0.4, 0.4, 9.6], [-0.4, 0.0, 0], 9.6), at(32, [0.0, 0.6, 9.4], [-0.4, 0.2, 0], 9.6)],
      shots: [{ at: 0.3, dur: 3.6, lift: 0.8, stagger: 0.5 }, { at: 21.4, dur: 1.8, lift: 0.3, stagger: 0.3 }],
    },
  ],
}, PHONE));

// What holds the dive up. Each outlet bowl stands on a thin pin, and its lane's channel runs on into it by a short drain, so
// the spring bowl, the channel and its gates hang together; the formula and row boards stand on rods behind them.
const laneOf = (x) => LX.reduce((b, v, i) => (Math.abs(v - x) < Math.abs(LX[b] - x) ? i : b), 0);
function fixSluice(ps) {
  const add = [];
  for (const p of ps) {
    if (p.kind === 'bowl' && p.pos[1] === BOT) { const li = laneOf(p.pos[0]); const k = p.from;
      add.push(pin(`sluice-r${k}l${li}-outlet`, p, { thick: 0.03 }), rod(`sluice-r${k}l${li}-drain`, [p.pos[0], BOT + 0.2, 0], p, { floorY: BOT - 0.2, thick: 0.035 })); }
    if (p.kind === 'slab' && p.pos[1] === 2.35) add.push(...under(`sluice-formula${laneOf(p.pos[0])}`, p, { back: true }));
    if (p.kind === 'slab' && p.pos[1] === 3.45) add.push(...under(`sluice-row${p.from}`, p, { back: true, spread: 0.13 }));
  }
  return [...ps, ...add];
}
// The two columns of test strings stand on two rods behind each; the tree of the long string is a diagram.
function fixRings(ps) {
  const col = (left) => { const bs = ps.filter((p) => p.kind === 'slab' && p.from === 1 && p.to === 2 && (p.pos[0] < 0) === left); const top = bs.reduce((a, b) => (b.pos[1] > a.pos[1] ? b : a));
    return [-0.5, 0.5].map((dx, j) => rod(`rings-col${left ? 'L' : 'R'}-leg${'LR'[j]}`, [top.pos[0] + dx, top.pos[1], top.pos[2] - top.size[2] / 2 - 0.026], top)); };
  return [...ps, ...col(true), ...col(false)];
}
// The hammers are caught mid-stroke (each one object, handle and head); the name boards and the rules board stand on rods.
const MIDAIR = 'a hammer caught mid-stroke: a rule striking the empty anvil, held by nothing but the rule';
function fixForge(ps) {
  const out = ps.map((p) => { const i = Number(p.id.slice(5)); const h = Math.floor((i - 3) / 4); const r = (i - 3) % 4;
    if (i >= 3 && i <= 14 && r < 2) return floated({ ...p, id: `forge-hammer${h}-${r ? 'head' : 'handle'}` }, MIDAIR);
    return p; });
  const at = (i) => ps.find((p) => p.id === `forge${i}`); const b19 = at(19); const zb = (b) => b.pos[2] - b.size[2] / 2 - 0.026;
  return [...out, ...under('forge-name0', at(5), { back: true }), ...under('forge-name1', at(9), { back: true, floorY: -0.9 }), ...under('forge-name2', at(13), { back: true }),
    ...(b19 ? [rod('forge-rules-legL', [-1.6, b19.pos[1] - 0.6, zb(b19)], b19, { floorY: -2.0 }), rod('forge-rules-legR', [0, b19.pos[1] - 0.6, zb(b19)], b19, { floorY: -0.9 })] : [])];
}

const SETS = {
  sluice: stood('sluice', () => sluice, (l, end) => [
    lab('outside', 'outside the calculus: all, some, because, and then', [0, 4.15, 0], { tone: 'dim', alpha: fade2(l, 21.6, 31.0) }),
    lab('brk', 'gates compute truth; the calculus proves by rules: their agreement is shown later', [0, 4.15, 0], { tone: 'dim', alpha: end(31.0) }),
  ], fixSluice),
  rings: stood('rings', () => [...build, ...tests, ...tree], (l, end) => [
    lab('fib', `ill-formed: ${TESTS.map((_, i) => i + 1).filter((i) => !isWellFormed(TESTS[i - 1])).join(', ')} — all Fibonacci`, [0, 2.6, 0.3], { tone: 'gold', alpha: fade2(l, 16.6, 21.0) }),
    lab('brk', 'well formed is about form only: <P∧~P> passes', [0, -1.75, 0.3], { tone: 'dim', alpha: end(32.0) }),
  ], fixRings),
  forge: stood('forge', (l) => forge(l), (l, end) => [
    lab('empty', 'theorems reachable with these three rules and no start: 0', [0, 1.3, 0.3], { tone: 'ember', alpha: fade2(l, 16.8, 21.0) }),
    lab('brk', 'unlike MIU and pq, no starting string: something else supplies the first theorem', [0, 3.1, 0.3], { tone: 'dim', alpha: end(27.0) }),
  ], fixForge),
};

// ---- proofs ---------------------------------------------------------------------------------------------------------------
/** Well-formed strings made by the formation rules from a seed (deterministic), for the shortening check. */
export function genWff(seed, depth = 4) {
  let s = seed; const rnd = () => { s = (s * 1103515245 + 12345) % 2147483648; return s / 2147483648; };
  const go = (d) => { const r = rnd(); if (d === 0 || r < 0.25) return ['P', 'Q', 'R', 'P′', 'Q′'][Math.floor(rnd() * 5)]; if (r < 0.45) return `~${go(d - 1)}`; return `<${go(d - 1)}${'∧∨⊃'[Math.floor(rnd() * 3)]}${go(d - 1)}>`; };
  return go(depth);
}
const SAMPLES = Array.from({ length: 200 }, (_, i) => genWff(i * 7 + 3));
const kids = (s) => { const t = parseG(s); if (!t || t.op === 'atom') return []; return t.op === 'not' ? [showG(t.a)] : [showG(t.a), showG(t.b)]; };
const THEOREMS = ['<P∨~P>', '<P⊃P>', '<Q⊃~~Q>', '<<P∧Q>⊃P>', '<~P∨P>', '<<P∧Q>⊃<Q∧P>>', '<R⊃<P⊃R>>', '<~~P⊃P>'].flatMap((x) => [x, `~~${x}`, `<${x}∧<P∨~P>>`]);
/** What joining, separation and double tilde reach from a set of strings in three rounds (strings up to 12 symbols). */
export function closure(start) {
  const have = new Set(start);
  for (let round = 0; round < 3; round += 1) {
    const now = [...have];
    for (const x of now) { const t = parseG(x); if (t?.op === 'and') { have.add(showG(t.a)); have.add(showG(t.b)); } for (const v of tildeVariants(x)) if (v.length <= 12) have.add(v); for (const y of now) if (x.length + y.length + 3 <= 12) have.add(`<${x}∧${y}>`); }
  }
  return have;
}
export const CAST = Object.freeze([
  part('and, or, not, if-then as gates', 'gate', 'iron', 'sluice', 'each connective is true in exactly the rows where its gates let water through', 'gates in series, side by side, and latches, opened row by row', 'propcalc.lanes',
    'a real gate can stick half open; a sentence is only true or false'),
  part('truth reaching the outlet', 'river', 'water', 'sluice', 'the outlet fills exactly when the whole string is true', 'water from the spring reaches the lower basin', 'propcalc.lanes',
    'water takes time and can leak; truth values are computed at once and lose nothing'),
  part('brackets nest', 'nesting dolls', 'brass', 'rings', 'a well-formed string opens part by part down to atoms', 'rings opened one inside another down to the pebbles', 'propcalc.wff',
    'dolls hold one doll each; a binary bracket holds two parts'),
  part('rules that need input', 'anvil', 'iron', 'forge', 'joining, separation and double tilde only act on theorems already there', 'hammers strike only metal already on the anvil', 'propcalc.forge',
    'a smith can fetch metal; the calculus gets its first theorem only from the fantasy rule'),
]);
export const ANCHORS = Object.freeze({ domain: 'Workshop', anchors: Object.freeze([
  Object.freeze({ noun: 'nesting dolls', shares: 'each opens to reveal smaller ones down to the last' }),
  Object.freeze({ noun: 'anvil', shares: 'a hammer strikes only what is already laid on it' }),
]) });
export const PROOFS = Object.freeze({
  'propcalc.lanes': P('in all four rows of P and Q, water reaches the outlet of each of the four lanes exactly when its string is true', () => {
    const cases = SLUICE.flatMap((ln) => ROWS.map((env) => ({ ln, env })));
    return every(cases, ({ ln, env }) => laneFlows(ln, env) === truth(ln.formula, env) || 'water and truth disagree');
  }, { cases: 16, domain: 'the 4 lanes in the 4 rows of P and Q' }),
  'propcalc.wff': P('of the eight test strings exactly 4, 6 and 7 parse (the others are the Fibonacci numbers up to 8), and for 200 generated strings every backward step gives strictly shorter parts', () => {
    const r = TESTS.every((s, i) => isWellFormed(s) === !FIB.has(i + 1));
    if (!r) return { ok: false, cases: 8, fault: 'the test strings' };
    const q = every(SAMPLES, (s) => (isWellFormed(s) && kids(s).every((k) => k.length < s.length && isWellFormed(k))) || 'a part as long as the whole');
    return q.ok ? { ok: true, cases: q.cases + 8 } : q;
  }),
  'propcalc.forge': P('for 24 sample theorems, joining two, separating, and putting in or taking out ~~ always gives tautologies; and from no theorem at all these three rules reach nothing', () => {
    const r = every(THEOREMS, (x) => {
      const tr = parseG(x); const outs = [`<${x}∧<P∨~P>>`, ...tildeVariants(x), ...(tr.op === 'and' ? [showG(tr.a), showG(tr.b)] : [])];
      return outs.every(tautology) || `a non-tautology from ${x}`;
    });
    const ok = closure([]).size === 0 && closure(['P']).size > 1;
    return r.ok && ok ? r : { ...r, ok: false, fault: r.fault ?? 'the closure' };
  }),
});

export const INDEX = indexOf(PLAY);
export const CREDIT = Object.freeze({
  text: 'Propositional calculus and Well-formed formula, Wikipedia, CC BY-SA 4.0',
  href: 'https://en.wikipedia.org/wiki/Well-formed_formula',
  note: 'A deep dive of episode 7. Captions are original; every row, verdict, split and rule application on screen is computed.',
});

export const makeEpisode = ({ glyph, n } = {}) => makeDive({ glyph, n, play: PLAY, sets: SETS, credit: CREDIT, index: INDEX });
