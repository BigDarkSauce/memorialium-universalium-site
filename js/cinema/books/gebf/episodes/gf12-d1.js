/**
 * Deep dive gf12d1 of the GEB foundations (book gebf), "Grammars and their trees" (plan section 4, gf12 dive 1; coverage/s4.json
 * scene `roots`): S → (S)S | ε and its one tree per balanced string, the Catalan counts 1, 2, 5, 14, 42 counted on the grammar;
 * 2 + 2 × 2 growing two root systems (8 and 6), the layered grammar that keeps one, S → S(S)S | ε ambiguous on ()(); a recursive
 * transition network that calls itself and keeps a stack of return points.
 */
import { makeDive, indexOf, part } from '../../../dive-kit.js';
import { headBead, set, lab, win, floor, proof, inksFor, txt, GROUND, ease, lerp, SLATE, plaque, boardFrame, board, path, ledge, tile, tileX, dispenser, kerb } from './gf12-kit.js';
import { phoned, cuts, fr } from './gf12-play.js';
import { tree, layoutTree } from './gf12-trees.js';
import * as V from './gf12-values.js';

export { PROOFS } from './gf12-rigor.js';

const at = (t, pos, look, span = 10) => ({ at: t, pos, look, span });
const keyed = (play) => ({ ...play, scenes: play.scenes.map((s) => ({ ...s, camera: s.camera.map((c) => (c.at >= s.dur - 0.01 ? { ...c, at: s.dur - 1.6 } : c)), shots: s.shots.map((sh, k) => ({ ...sh, key: `${s.id}#${k}` })) })) });
const first = { dur: 3.0, stagger: 0.6, lift: 0.8 };
const step = (t) => ({ at: t, dur: 1.0, stagger: 0.2 });
const shots = (ts) => [{ at: ts[0], ...first }, ...ts.slice(1).map(step)];
const wide = (d) => [at(0, [0.0, 0.7, 10.6], [0.0, 0.0, 0], 11), at(d, [0.3, 0.8, 10.2], [0.1, 0.0, 0], 11)];
const T = [0.4, 4.4, 8.4, 12.4, 16.4, 20.4];
const L = (xs) => xs.join(', ');
const range = (n) => Array.from({ length: n }, (_, k) => k);

const PH = Object.freeze({ box: fr([-2.7, -0.3, 0], 4.6), slate: fr([3.3, -0.3, 0], 4.6), net: fr([-2.6, -0.4, 0], 4.8) });
const CAT5 = V.CATALAN.slice(0, 5);

export const PLAY = Object.freeze(keyed({
  id: 'gf12d1',
  title: 'Grammars and their trees',
  scenes: [
    {
      id: 'roots', dur: 24, title: 'Roots from a seed',
      beats: [
        { at: T[0], say: 'S → (S)S | ε: brackets round a balanced inside, then a balanced rest.' },
        { at: T[1], say: 'Each rule used splits a root; the tips spell (())().' },
        { at: T[2], say: 'One tree per string: the first bracket\'s partner fixes the split.' },
        { at: T[3], say: `Trees on the grammar, 1 to 5 pairs: ${L(CAT5.map((c) => c.grammar))}.` },
        { at: T[4], say: `They match the balanced strings: ${V.OF_1024} of 1024 at length 10.` },
        { at: T[5], say: 'A real root may split any way; a grammar only by its list.' },
      ],
      camera: phoned(wide(24), cuts([[0, PH.box], [13.1, PH.slate], [21.1, fr([-2.3, -0.3, 0], 5.0)]])),
      shots: shots(T),
    },
    {
      id: 'ambiguity', dur: 24, title: 'Two root systems, one row',
      beats: [
        { at: T[0], say: 'E → E+E | E×E | d: one string may grow two trees.' },
        { at: T[1], say: `2+2×2: × on top gives ${V.READINGS[0]}; + on top gives ${V.READINGS[1]}.` },
        { at: T[2], say: 'Layers remove it: a sum is made of terms, a term of factors.' },
        { at: T[3], say: `Now ${V.PARSES_PREC} tree: × binds tighter, and 2 + 2 × 2 is ${tree('layered').value}.` },
        { at: T[4], say: `For ()(), S → S(S)S|ε grows ${V.SPS.sps} trees; S → (S)S|ε grows ${V.SPS.ps}.` },
        { at: T[5], say: 'Some languages have only ambiguous grammars: stated here, not proved.' },
      ],
      camera: phoned(wide(24), cuts([[0, PH.box], [21.1, PH.slate]])),
      shots: shots(T),
    },
    {
      id: 'networks', dur: 22, title: 'A network that calls itself',
      beats: [
        { at: T[0], say: 'A recursive transition network draws each rule as a path of arcs.' },
        { at: T[1], say: 'An arc named S calls the whole S network again.' },
        { at: T[2], say: 'To come back, it keeps where it left off: a stack of return points.' },
        { at: T[3], say: `Parsing ${V.RTN_W}: ${V.RTN.calls} calls, ${V.RTN.reads} reads, at most ${V.RTN.depth} networks open.` },
        { at: T[4], say: 'GEB\'s noun networks call themselves the same way (ep05).' },
      ],
      camera: phoned(wide(22), cuts([[0, PH.net], [17.1, PH.slate]])),
      shots: shots(T.slice(0, 5)),
    },
  ],
}));

export const INDEX = indexOf(PLAY);

export const CREDIT = Object.freeze({
  text: 'Standard mathematics in our own words: context-free grammars, parse trees and leftmost derivations, the Catalan count of balanced strings, ambiguity and precedence, recursive transition networks; read before the design: C. Moore, "Lecture Notes on Automata, Languages, and Grammars" (arXiv 1907.12713), and J. Erickson, "Models of Computation", lecture on context-free languages and grammars (open lecture notes); on how roots branch, Wikipedia, "Lateral root" (CC BY-SA 4.0)',
  href: 'https://arxiv.org/abs/1907.12713',
  note: 'No text or figure of Gödel, Escher, Bach is reproduced. Tree counts are automata.grammarTrees, countBalanced and countParses and gf12-cinema treesPS and treesSPS; every drawn tree is checked rule by rule; the network\'s stack is our own model; that some languages are inherently ambiguous is stated with its source, not proved here.',
});

// ================================================ the soil box ================================================================
const SB = boardFrame([-2.7, -0.05, 0], 3.4, 2.6);
const soil = (id) => board(id, SB).map((p) => (p.id === `${id}-face` ? { ...p, tint: '#2a2018' } : p));
/** A tree as roots on the soil box: edges up to depth `grow` drawn, the seed at the top, labels beside the nodes. */
function roots(id, t, o = {}) {
  const T0 = layoutTree(t.root, o); const grow = o.grow ?? 99; const depth = (i) => Math.round((o.yTop - T0.nodes[i].v) / o.dy);
  const shown = T0.edges.filter(([a]) => depth(a) < grow);
  const kids = new Set(shown.map(([, b]) => b)); const s = o.from !== undefined ? { from: o.from } : {}; const s2 = o.to !== undefined ? { to: o.to } : {};
  return { T0, pieces: [
    { id: `${id}-seed`, kind: 'spheres', material: 'earth', channel: 1, tint: '#8a6a40', points: [SB.at(T0.nodes[0].u, T0.nodes[0].v, 0.05)], radius: 0.07, g: 16, float: 'a seed pressed into the soil', ...s, ...s2 },
    ...(shown.length ? [{ id: `${id}-roots`, kind: 'tubes', material: 'root', channel: 2, straight: true, paths: shown.map(([a, b]) => [SB.at(T0.nodes[a].u, T0.nodes[a].v, 0.02), SB.at(T0.nodes[b].u, T0.nodes[b].v, 0.02)]), thick: 0.022, g: 20 * shown.length, float: 'roots growing in the soil box', ...s, ...s2 }] : []),
    ...T0.nodes.map((n, i) => (i === 0 || kids.has(i) ? txt(`${id}-n${i}`, n.sym, [SB.x + n.u + (n.leaf ? 0 : 0.1), SB.y + n.v + (n.leaf ? -0.2 : 0.03), SB.z + 0.12], { h: n.leaf ? 0.15 : 0.125, ink: n.leaf && !n.eps ? 'gold' : 'chalk', ...s, ...s2 }) : null)).filter(Boolean),
  ] };
}

// ================================================ roots ========================================================================
const BR = tree('brackets');
const ROOTSL = ['S → ( S ) S  |  ε', '(())() = ( u ) v:', '  u = (), v = ()', 'the first ( pairs with', '  the first ) at depth 0', `pairs:  ${CAT5.map((c) => String(c.n).padStart(3)).join('')}`, `trees:  ${CAT5.map((c) => String(c.grammar).padStart(3)).join('')}`, `strings:${CAT5.map((c) => String(c.strings).padStart(3)).join('')}`, `length 10: ${V.OF_1024} of 1024`];
const rootsSet = set('rt', (l) => {
  const grow = l < 4.4 ? 1 : 1 + Math.floor((l - 4.4) / 0.7);
  return [
    floor('rt-floor'),
    ...soil('rtb'),
    ...roots('rtr', BR, { x0: -1.25, dx: 0.5, yTop: 1.0, dy: 0.42, yBottom: -0.95, grow }).pieces,
    ...(l >= 20.4 ? [
      { id: 'rt-wild', kind: 'tubes', material: 'root', channel: 2, paths: [[SB.at(1.1, 0.4, 0.02), SB.at(1.3, 0.1, 0.02), SB.at(1.25, -0.25, 0.02), SB.at(1.45, -0.55, 0.02), SB.at(1.35, -0.85, 0.02), SB.at(1.5, -1.05, 0.02), SB.at(1.45, -1.15, 0.02)]], thick: 0.02, g: 40, from: 5, float: 'a root growing in the soil box' },
      { id: 'rt-strike', kind: 'tubes', material: 'iron', channel: 2, tint: '#8a3a22', straight: true, paths: [[SB.at(0.95, -0.85, 0.06), SB.at(1.65, 0.25, 0.06)]], thick: 0.025, g: 20, from: 5, float: 'a rust stroke drawn across a root' },
    ] : []),
    ...plaque('rt-pl', -0.55, ['a grammar splits', 'only by its list'], { z: 0.7, h: 0.12, ink: 'rust', from: 5 }),
    ...proof('rt-pf', SLATE, ROOTSL, { h: 0.15, froms: [0, 1, 1, 2, 2, 3, 3, 4, 4], inks: inksFor(l, T, [0, 1, 1, 2, 2, 3, 3, 4, 4]) }),
  ];
}, (l) => [
  lab('split', 'each split: one use of a rule', [-2.7, GROUND + 3.45, 0.3], { tone: 'light', size: 'xs', alpha: win(l, 5.0, 5.6, 8.0, 8.4) }),
]);

// ================================================ ambiguity ====================================================================
const AMBL = ['E → E + E | E × E | d', `× on top: (2 + 2) × 2 = ${tree('times-root').value}`, `+ on top: 2 + (2 × 2) = ${tree('plus-root').value}`, 'layered:', '  E → E + T | T', '  T → T × F | F,  F → d', `  ${V.PARSES_PREC} tree, value ${tree('layered').value}`, `S → S(S)S | ε: ()() ${V.SPS.sps} trees`, `S → (S)S | ε: ()() ${V.SPS.ps} tree`];
const OPT = { dx: 0.26, yTop: 1.0, dy: 0.36, yBottom: -0.95 };
const ambiguity = set('am', (l) => [
  floor('am-floor'),
  ...soil('amb'),
  ...roots('amt', tree('times-root'), { ...OPT, x0: -1.55, from: 0, to: 2 }).pieces,
  ...roots('amp', tree('plus-root'), { ...OPT, x0: 0.45, from: 0, to: 2 }).pieces,
  ...kerb('amv', -4.4, -1.0, 1.0, [[-3.7, `= ${tree('times-root').value}`, 'gold'], [-1.7, `= ${tree('plus-root').value}`, 'gold']], { h: 0.16, from: 1, to: 2 }),
  ...roots('aml', tree('layered'), { ...OPT, dy: 0.32, x0: -0.55, from: 2, to: 4 }).pieces,
  ...roots('ams', tree('sps-a'), { dx: 0.3, yTop: 1.0, dy: 0.32, yBottom: -0.95, x0: -1.45, from: 4 }).pieces,
  ...roots('amz', tree('sps-b'), { dx: 0.3, yTop: 1.0, dy: 0.32, yBottom: -0.95, x0: 0.55, from: 4 }).pieces,
  ...proof('am-pf', SLATE, AMBL, { h: 0.15, froms: [0, 1, 1, 2, 2, 2, 3, 4, 4], inks: inksFor(l, T, [0, 1, 1, 2, 2, 2, 3, 4, 4]) }),
], (l) => [
  lab('same', 'the same row of tips, two meanings', [-2.7, GROUND + 3.45, 0.3], { tone: 'gold', size: 'xs', alpha: win(l, 5.0, 5.6, 8.0, 8.4) }),
]);

// ================================================ networks =====================================================================
const NB = boardFrame([-3.2, 0.05, 0], 2.4, 2.2);
const NODES = [[-0.55, -0.35], [0.0, 0.55], [0.55, -0.35]];
const arc = (a, b, bow) => { const p = NODES[a]; const q = NODES[b]; const d = [q[0] - p[0], q[1] - p[1]]; const m = Math.hypot(...d); const u = [d[0] / m, d[1] / m]; const s = [p[0] + u[0] * 0.18, p[1] + u[1] * 0.18]; const e = [q[0] - u[0] * 0.2, q[1] - u[1] * 0.2]; const mid = [(s[0] + e[0]) / 2 - u[1] * bow, (s[1] + e[1]) / 2 + u[0] * bow]; return { pts: range(9).map((j) => { const t = j / 8; return [(1 - t) ** 2 * s[0] + 2 * t * (1 - t) * mid[0] + t * t * e[0], (1 - t) ** 2 * s[1] + 2 * t * (1 - t) * mid[1] + t * t * e[1]]; }), head: e, mid }; };
const ARCS = [[0, 1, '('], [1, 2, 'S'], [2, 0, ')']].map(([a, b, w]) => ({ ...arc(a, b, 0.14), w }));
const RT0 = 8.8; const RDT = 0.5; const TR = V.RTN.trace;
const NETL = ['S: 0 —(→ 1 —S→ 2 —)→ 0', '  0 is the start and the end', 'arc S: call S, push a return', 'end of S: pop, go back', `${V.RTN_W}: ${V.RTN.calls} calls, ${V.RTN.reads} reads`, `  deepest: ${V.RTN.depth} open`, 'rules ⇔ networks'];
const networks = set('nw', (l) => {
  const k = l < RT0 ? 0 : Math.min(TR.length, Math.floor((l - RT0) / RDT) + 1);
  const open = k ? V.RTN_STACKS[k - 1].length : 0; const read = TR.slice(0, k).filter((e) => e.type === 'read').length;
  return [
    floor('nw-floor'),
    ...board('nwb', NB),
    ...NODES.map(([u, v], i) => ({ id: `nwq${i}-disc`, kind: 'disc', material: i === 0 ? 'gold' : 'stone', channel: 2, ...(i === 0 ? {} : { tint: '#d8d0c2' }), pos: NB.at(u, v, 0.07), radius: 0.13, thick: 0.06, g: 30, float: 'a counter on the face of an upright board' })),
    ...NODES.map(([u, v], i) => txt(`nwq${i}-n`, String(i), [NB.x + u, NB.y + v - 0.36, NB.z + 0.12], { h: 0.14, ink: i === 0 ? 'gold' : 'chalk' })),
    ...ARCS.flatMap((A, i) => [path(`nwa${i}-line`, NB, A.pts, { material: A.w === 'S' ? 'brass' : 'chalk', thick: 0.018 }), { id: `nwa${i}-head`, kind: 'spheres', ...headBead(A.w === 'S' ? 'brass' : 'chalk'), channel: 2, points: [NB.at(A.head[0], A.head[1], 0)], radius: 0.045, g: 12, float: 'an arrow\'s head drawn on the board' }, txt(`nwa${i}-w`, A.w, [NB.x + A.mid[0] * 1.45, NB.y + A.mid[1] * 1.3 - 0.05, NB.z + 0.12], { h: 0.16, ink: A.w === 'S' ? 'gold' : 'chalk' })]),
    ...dispenser('nwd', -1.25, 0, range(open).map(() => '#d8d0c2')),
    ...kerb('nwk', -2.0, -0.5, 0.75, [[-1.25, `open: ${open}`, 'gold']], { h: 0.14 }),
    ledge('nwi', -4.65, tileX(-4.4, V.RTN_W.length - 1) + 0.25, 0.85, { from: 1 }),
    ...[...V.RTN_W].flatMap((c, i) => tile(`nwi${i}`, tileX(-4.4, i), GROUND + 0.3, 0.85, c, { ink: i === read - 1 ? 'gold' : 'chalk', from: 1 })),
    ...proof('nw-pf', SLATE, NETL, { h: 0.15, froms: [0, 0, 1, 2, 3, 3, 4], inks: inksFor(l, T, [0, 0, 1, 2, 3, 3, 4]) }),
  ];
}, (l) => [
  lab('ret', 'each plate: a place to return to', [-2.2, GROUND + 3.4, 0.3], { tone: 'light', size: 'xs', alpha: win(l, 9.0, 9.6, 12.0, 12.4) }),
]);

export const SETS = Object.freeze({ roots: rootsSet, ambiguity, networks });
export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });

export const CAST = Object.freeze([
  part('a parse tree', 'root', 'root', 'roots',
    'the seed is the start symbol S; each split of a root is one use of a rule; the tips, read left to right, are the string', 'roots growing down a dark soil box from a seed, the tips ending over a row of letters',
    'gf12d1.roots', 'A real root may split any way it likes; a grammar splits only by its fixed list, and a root that grows a split not on the list is struck through in rust.'),
  part('a parse', 'seed', 'earth', 'ambiguity',
    'one seed for each tree the grammar can grow for the string; two seeds over the same row of tips is an ambiguous string', 'two seeds side by side at the top of the soil box, their roots meeting the same five tips',
    'gf12d1.trees', 'Two seeds look like two plants; an ambiguous string is one plant with two ways to have grown, and only the meaning, not the row, tells them apart.'),
  part('a layered grammar', 'branch', 'root', 'ambiguity',
    'each level of branching is a layer of the grammar: sums branch into terms, terms into factors, so × always sits lower than +', 'one root system whose branches split by level: E into T, T into F',
    'gf12d1.ambiguity', 'A branch may grow longer than its neighbour; in the layered grammar the depth is fixed by the rule, not by growth.'),
  part('a stack of return points', 'plate', 'stone', 'networks',
    'each plate on the spring stack is a call of the S network not yet returned; the top plate is the return to take next', 'a plate dispenser beside the network board',
    'gf12d1.networks', 'A plate carries no writing; a real return point records where in the calling network to resume, which the plates leave to the board.'),
]);
