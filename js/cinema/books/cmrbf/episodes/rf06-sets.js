/**
 * Film rf06 (book cmrbf): its first seven scenes as sets for the shared dive kit (stones, scale, chain, axioms, triangle,
 * shadow, schwarz). Every stone a walker stands on is a step of rf06-film.js walk, every arrow ends at its computed
 * components, every chain is as long as the computed length, the rod's shadow is |u| cos θ on the ruler, and the parabola
 * is |u − t v|² computed from the vectors. The slates carry the derivations one line per caption.
 */
import { set, lab, win, floor, txt, graph, TOP, range, lerp, pond, at, legend, pondFloor, stoneAt, arrow, vecArrow, lane, measuringChain, loops, loopX, LB, bench, rodShadow, BY, PD } from './rf06-kit.js';
import { figure } from './rf05-kit.js';
import { struck } from './rf02-kit.js';
import { slate as slateRows } from './rf02-sets.js';
/** rf02's derivation slate, its rows solid as their caption starts (the kit would wait about 2.2 s for the shot to settle). */
const slate = (...a) => slateRows(...a).map((p) => (p.kind === 'text' ? { ...p, delay: -1.9 } : p));
import * as V from './rf06-values.js';

export const T4 = [0.4, 4.4, 8.4, 12.6]; export const T5 = [...T4, 16.8]; export const T6 = [...T5, 20.8];
const run = (l, a, b) => Math.min(1, Math.max(0, (l - a) / (b - a)));
/** A word standing beside a stone (i, j): upright text a little above the pond. */
const word = (id, s, i, j, o = {}) => txt(id, s, at(i + (o.dx ?? 0.25), j + (o.dj ?? 0), o.y ?? 0.32), { h: o.h ?? 0.16, ink: o.ink ?? 'gold', align: o.align ?? 'left', ...(o.alpha !== undefined ? { alpha: o.alpha } : {}) });
/** The walker at position s (a float index) along a path of stones. */
function walker(id, path, s) {
  const k = Math.min(path.length - 1, Math.max(0, Math.floor(s))); const n = Math.min(path.length - 1, k + 1); const u = Math.min(1, Math.max(0, s - k));
  const p = at(lerp(path[k][0], path[n][0], u), lerp(path[k][1], path[n][1], u), 0.088);
  return figure(id, p);
}
const base = (id, o = {}) => [pondFloor(`${id}-floor`), ...pond(`${id}-pd`, o), stoneAt(`${id}-s0`, 0, 0)];

// ================================================ stones: one move, two readings ===================================================
const UV = V.WALK_UV; const NU = 1 + V.U[0] + V.U[1]; // stones of u's walk, the start included
const stonesSet = set('st', (l) => {
  const s = l < 4.6 ? 0 : l < 8.2 ? (NU - 1) * run(l, 4.6, 8.0) : (NU - 1) + (UV.length - NU) * run(l, 8.6, 10.8);
  const second = l >= 16.8;
  return [
    ...base('st'),
    stoneAt('st-s1', V.U[0], V.U[1]), stoneAt('st-s2', V.SUM[0], V.SUM[1], { tint: '#d9c48a' }),
    ...(s > 0.05 ? [lane('st-lane', UV.slice(0, Math.floor(s) + 1).concat(s % 1 > 0 ? [[lerp(UV[Math.floor(s)][0], UV[Math.ceil(s)][0], s % 1), lerp(UV[Math.floor(s)][1], UV[Math.ceil(s)][1], s % 1)]] : []))] : []),
    walker('st-walker', UV, s),
    ...(l >= 4.4 ? [...vecArrow('st-u', V.U), legend('st-wu', `u = ${V.vec(V.U)}`, 0, 0)] : []),
    ...(l >= 8.4 ? [...vecArrow('st-v', V.VV, V.U[0], V.U[1]), legend('st-wv', `v = ${V.vec(V.VV)}`, 1, 0)] : []),
    ...(l >= 12.6 ? [...vecArrow('st-sum', V.SUM, 0, 0, { material: 'gold', y: 0.18 }), legend(second ? 'st-ws2' : 'st-ws', second ? `v + u = ${V.vec(V.SUM)}` : `u + v = ${V.vec(V.SUM)}`, 2, 0)] : []),
    ...(second ? [...vecArrow('st-v2', V.VV, 0, 0, { material: 'iron', y: 0.065 }), ...vecArrow('st-u2', V.U, V.VV[0], V.VV[1], { material: 'iron', y: 0.065 })] : []),
    ...slate('st-pf', l, T5, [[0, 'v = (v₁, v₂, …, vₙ)'], [1, 'u = (3, 4): 3 east, 4 north'], [1, '(3, 4) ≠ (4, 3)'], [2, 'v = (1, 2), from the head of u'], [3, `walk ends on ${V.vec(V.SUM)}`], [3, `(3 + 1, 4 + 2) = ${V.vec(V.SUM)}`], [4, 'v + u = u + v']], { h: 0.16 }),
  ];
}, (l) => [
]);

// ================================================ scale: longer, not turned ====================================================
const SILL = { x0: -0.45, z: 1.05 };
/** Patterns as bars on a stone sill at the pond's corner: groups of three brass rods, height 0.06 a unit. */
function bars(id, groups, o = {}) {
  const w = 0.13; const gx = (g) => SILL.x0 + g * 1.0; const n = groups.length; const x1 = gx(n - 1) + 2 * w;
  return [
    { id: `${id}-sill`, kind: 'slab', material: 'stone', channel: 1, tint: '#6b655d', pos: [(SILL.x0 + x1) / 2 - 0.05, TOP + 0.03, SILL.z], size: [x1 - SILL.x0 + 0.35, 0.06, 0.4], g: 40 },
    ...groups.flatMap((g, k) => [
      ...g.v.map((h, i) => ({ id: `${id}-g${k}b${i}`, kind: 'bar', material: g.mat ?? 'brass', channel: 1, a: [gx(k) + i * w, TOP + 0.06, SILL.z], b: [gx(k) + i * w, TOP + 0.06 + Math.max(0.02, 0.055 * h), SILL.z], thick: 0.04, g: 12, ...o })),
      txt(`${id}-t${k}`, g.say, [gx(k) - 0.12, TOP + 0.09, SILL.z + 0.36], { h: 0.12, ink: g.ink ?? 'chalk', align: 'left' }),
    ]),
  ];
}
const scaleSet = set('sc', (l) => {
  const fade = l >= 20.8 ? 1 - 0.75 * run(l, 20.8, 22.0) : 1;
  const words = l < 8.4 || l >= 16.8 ? fade : 0.001; // the pond's legend steps aside while the bars are framed
  return [
    pondFloor('sc-floor'), ...pond('sc-pd', { alpha: fade }), stoneAt('sc-s0', 0, 0, { alpha: fade }),
    ...vecArrow('sc-u', V.U, 0, 0, { alpha: fade }), legend('sc-wu', `u, length ${V.LEN_U}`, 0, 0, { alpha: words, ink: 'chalk' }),
    ...vecArrow('sc-2u', V.TWO_U, 0, 0, { material: 'gold', y: 0.18, alpha: fade }), legend('sc-w2', `2u = ${V.vec(V.TWO_U)}, ${V.LEN_2U}`, 1, 0, { alpha: words }),
    ...(l >= 4.4 ? [...arrow('sc-nu', [at(3, 4)[0] + 0.13, 0, at(3, 4)[2] - 0.1], [at(0, 0)[0] + 0.13, 0, at(0, 0)[2] - 0.1], { material: 'iron', y: 0.065, alpha: fade }), legend('sc-wn', `−u = ${V.vec(V.NEG_U)}`, 2, 0, { alpha: words, ink: 'chalk' })] : []),
    ...(l >= 8.4 && l < 20.8 ? bars('sc-b', [{ v: V.P121, say: '(1, 2, 1)' }, { v: V.P10, say: '(10, 20, 10)', ink: 'gold' }, ...(l >= 12.6 ? [{ v: [6, 7, 6], say: V.BG_SHOW.v, mat: 'iron' }] : [])]) : []),
    ...(l >= 20.8 ? [txt('sc-100', 'n = 100: no stones to walk', [at(1, 4)[0], TOP + 0.7, at(1, 4)[2]], { h: 0.18, ink: 'gold', align: 'left' })] : []),
    ...slate('sc-pf', l, T6, [[0, 'k v = (k v₁, …, k vₙ)'], [0, `2u = ${V.vec(V.TWO_U)}: |2u| = ${V.LEN_2U} = 2|u|`], [1, `−u = ${V.vec(V.NEG_U)}: u + (−u) = 0`], [2, '(10, 20, 10) = 10 × (1, 2, 1)'], [3, `+5 each: ${V.BG_SHOW.v}`], [3, `flank/centre ${V.BG_SHOW.before} → ${V.BG_SHOW.after}`], [4, `|(1, …, 1)| = √n: ${V.ONES4}, ${V.ONES100}`], [5, 'n = 100: direction computed']], { h: 0.16 }),
  ];
}, (l) => [
]);

// ================================================ chain: three lengths of one walk ================================================
const END = V.U;
const chainSet = set('ch', (l) => [
  ...base('ch'), stoneAt('ch-s1', END[0], END[1], { tint: '#d9c48a' }),
  ...(l >= 4.4 ? [lane('ch-lane', [[0, 0], [END[0], 0], [END[0], END[1]]], { thick: 0.02 }), legend('ch-w1', `L1: 3 + 4 = ${V.N3.l1}`, 0, 0, { ink: 'chalk' })] : []),
  ...(l >= 8.4 ? [...measuringChain('ch-mc', at(0, 0), at(END[0], END[1])), legend('ch-w2', `L2: chain ${V.N3.l2}`, 1, 0)] : []),
  ...(l >= 12.6 ? [arrow('ch-mx', at(END[0] + 0.25, 0), at(END[0] + 0.25, END[1]), { material: 'gold', y: 0.1, why: 'a brass rod laid along the longest lane' })[0], legend('ch-w3', `max: ${V.N3.mx}`, 2, 0)] : []),
  ...slate('ch-pf', l, T4, [[0, 'from (0, 0) to (3, 4)'], [1, `L1  |3| + |4| = ${V.N3.l1}`], [2, `L2  √(3² + 4²) = ${V.N3.l2}`], [3, `max  largest |vᵢ| = ${V.N3.mx}`], [3, `(1, 2, 1): ${V.N121.l1}, ${V.N121.l2}, ${V.N121.mx}`]], { h: 0.17 }),
], (l) => [
]);

// ================================================ axioms: what makes a length ======================================================
const axiomsSet = set('ax', (l) => [
  ...base('ax'),
  ...loops('ax-lp'),
  ...['L1', 'L2', 'max'].map((s, k) => txt(`ax-lt${k}`, s, [loopX(k) - 0.12, TOP + LB.H + 0.12, LB.Z + 0.45], { h: 0.15, ink: 'gold', align: 'left' })),
  ...(l >= 4.4 && l < 12.6 ? [...vecArrow('ax-d', [1, 1]), legend('ax-wd', `(1, 1): ${V.N11.l1}, ${V.N11.l2}, ${V.N11.mx}`, 0, 0)] : []),
  ...(l >= 12.6 && l < 16.8 ? [...vecArrow('ax-u', V.U), ...vecArrow('ax-v', V.VV, V.U[0], V.U[1]), ...vecArrow('ax-s', V.SUM, 0, 0, { material: 'gold', y: 0.18 }), legend('ax-ws', '|u + v| ≤ |u| + |v|', 0, 0)] : []),
  ...(l >= 16.8 ? [...vecArrow('ax-e1', [1, 0], 0, 6), ...vecArrow('ax-e2', [2, 0], 0, 3, { material: 'gold' }), legend('ax-c1', `count(1, 0) = ${V.L0.one}`, 0, 0, { ink: 'chalk' }), legend('ax-c2', `count(2, 0) = ${V.L0.two}`, 1, 0), ...struck('ax-x', [PD.X0 - 0.25 + 1.55 + 1.7, TOP + 0.13, PD.Z0 + 0.94], 0.08)] : []),
  ...slate('ax-pf', l, T5, [[0, '◇ |x| + |y| = 1    L1'], [0, '○ x² + y² = 1      L2'], [0, '□ max(|x|, |y|) = 1  max'], [1, `(1, 1): ${V.N11.l1}, ${V.N11.l2}, ${V.N11.mx}`], [2, 'N1  |v| ≥ 0, = 0 only for 0'], [2, 'N2  |k v| = |k| |v|'], [3, 'N3  |u + v| ≤ |u| + |v|'], [4, `count(2 × (1, 0)) = ${V.L0.two}: N2 fails`]], { h: 0.16 }),
], (l) => [
]);

// ================================================ triangle: two chains against one ===================================================
const triangleSet = set('tr', (l) => [
  ...base('tr'), stoneAt('tr-s1', V.U[0], V.U[1]), stoneAt('tr-s2', V.SUM[0], V.SUM[1], { tint: '#d9c48a' }),
  ...measuringChain('tr-cu', at(0, 0), at(V.U[0], V.U[1])), ...measuringChain('tr-cv', at(V.U[0], V.U[1]), at(V.SUM[0], V.SUM[1])),
  ...measuringChain('tr-cs', at(0.06, -0.06), at(V.SUM[0] + 0.06, V.SUM[1] - 0.06), { y: 0.16 }),
  legend('tr-wu', `|u| = ${V.TRI.u}`, 0, 0, { ink: 'chalk' }), legend('tr-wv', `|v| = ${V.TRI.v}`, 1, 0, { ink: 'chalk' }), legend('tr-ws', `|u+v| = ${V.TRI.sum}`, 2, 0),
  ...slate('tr-pf', l, T5, [[0, `|u| + |v| = ${V.TRI.both}`], [0, `|u + v| = ${V.TRI.sum}`], [1, '|u+v|² = |u|² + 2u·v + |v|²'], [2, '2u·v ≤ 2|u·v| ≤ 2|u||v|'], [3, '|u+v|² ≤ (|u| + |v|)²'], [3, '√ keeps order: |u+v| ≤ |u|+|v|'], [4, `40 sampled pairs: ${V.TRI_FAILS} fail`], [4, 'equal only if v = k u, k ≥ 0']], { h: 0.16 }),
], (l) => [
]);

// ================================================ shadow: the rod's shadow on the ruler ==================================================
export const SS = 0.62; export const X0 = -4.6;
const TH = (V.ANGLE * Math.PI) / 180;
const angleAt = (l) => (l < 17.2 ? TH : l < 18.8 ? lerp(TH, Math.PI / 2, run(l, 17.2, 18.6)) : lerp(Math.PI / 2, (2 * Math.PI) / 3, run(l, 19.2, 20.4)));
const shadowSet = set('sh', (l) => {
  const a = angleAt(l); const r = rodShadow('sh-r', X0, Number(V.NV) * SS, 5 * SS, a);
  const back = Math.cos(a) < -0.05;
  return [
    floor('sh-floor'), ...bench('sh-bn'), ...r.pieces,
    txt('sh-tu', `rod u, |u| = ${V.LEN_U}`, [X0 + 0.25, BY + 0.8, 0.6], { h: 0.15, ink: 'gold', align: 'left' }),
    txt('sh-tv', `ruler v, |v| = ${V.NV}`, [X0 - 0.3, BY - 0.22, 0.75], { h: 0.14, align: 'left' }),
    ...(l >= 12.6 && l < 17.2 ? [txt('sh-ts', `shadow |u| cos θ = ${V.SHADOW}`, [X0 + 0.4, BY + 1.05, 0.6], { h: 0.15, ink: 'gold', align: 'left' }), txt('sh-tt', `θ = ${V.ANGLE_S}°`, [X0 + 2.0, BY - 0.24, 0.75], { h: 0.14, align: 'left' })] : []),
    ...(back ? [txt('sh-neg', '− : the shadow falls behind', [X0 - 1.2, BY + 0.3, 0.6], { h: 0.15, ink: 'gold', align: 'left' })] : []),
    ...slate('sh-pf', l, T5, [[0, 'u·v = u₁v₁ + u₂v₂ + …'], [0, `(3, 4)·(1, 2) = 3 + 8 = ${V.DOT}`], [1, '|u−v|² = |u|² + |v|² − 2u·v'], [2, 'law of cosines:'], [2, '  = |u|² + |v|² − 2|u||v| cos θ'], [2, '⇒ u·v = |u||v| cos θ'], [3, `cos θ = ${V.DOT}/(5 × ${V.NV}) = ${V.COS}`], [3, `θ = ${V.ANGLE_S}°`], [4, `(1, 1)·(1, −1) = ${V.ORTH}: 90°`]], { h: 0.15 }),
  ];
}, (l) => [
  lab('sun', 'light straight down onto the ruler', [X0 + 1.4, 0.9, 0.3], { tone: 'light', size: 'xs', alpha: win(l, 4.8, 5.4, 12.2, 12.6) }),
]);

// ================================================ schwarz: a parabola that never dips ====================================================
const G1 = [-4.35, -0.55, -0.2]; const G1S = [1.9, 1.5]; const G2 = [-1.8, -0.55, -0.2]; const G2S = [1.5, 1.5];
const schwarzSet = set('cs', (l) => {
  const p = V.PAR; const q = V.PEQ_;
  return [
    floor('cs-floor'),
    ...graph('cs-g1', G1, G1S, [0, 4.4], [0, 25], [{ fn: p.at }], { dots: [{ x: p.tMin, y: p.fMin }] }).pieces,
    txt('cs-t1', `|u − t v|² = ${V.PAR_SHOW.a}t² − ${V.PAR_SHOW.b}t + ${V.PAR_SHOW.c}`, [G1[0] - 1.15, G1[1] + G1S[1] / 2 + 0.45, G1[2] + 0.1], { h: 0.14, align: 'left' }),
    txt('cs-m1', `lowest ${V.PAR_SHOW.f} at t = ${V.PAR_SHOW.t}`, [G1[0] - 1.15, G1[1] - G1S[1] / 2 - 0.42, G1[2] + 0.1], { h: 0.14, ink: 'gold', align: 'left' }),
    ...(l >= 16.8 ? [
      ...graph('cs-g2', G2, G2S, [0, 1], [0, 14], [{ fn: q.at }], { dots: [{ x: q.tMin, y: q.fMin }] }).pieces,
      txt('cs-t2', 'u = (1, 2, 3), v = 2u', [G2[0] - 0.95, G2[1] + G2S[1] / 2 + 0.45, G2[2] + 0.1], { h: 0.14, align: 'left' }),
      txt('cs-m2', `touches 0 at t = ${V.EQ_SHOW.t}`, [G2[0] - 0.95, G2[1] - G2S[1] / 2 - 0.42, G2[2] + 0.1], { h: 0.14, ink: 'gold', align: 'left' }),
    ] : [txt('cs-sample', `our 40 pairs: least gap ${V.CS_MIN}`, [-3.3, G1[1] - G1S[1] / 2 - 0.42, G2[2] + 0.1], { h: 0.14, align: 'left' })]),
    ...slate('cs-pf', l, T5, [[0, '|u·v| ≤ |u||v|'], [1, '0 ≤ |u − t v|²  for every t'], [2, '= |u|² − 2t u·v + t²|v|²'], [2, `= ${V.PAR_SHOW.a}t² − ${V.PAR_SHOW.b}t + ${V.PAR_SHOW.c} here`], [3, 'at most one root: b² − 4ac ≤ 0'], [3, '4(u·v)² − 4|u|²|v|² ≤ 0'], [3, `here ${V.PAR_SHOW.b2} − ${V.PAR_SHOW.ac4} = ${V.PAR_SHOW.disc}`], [4, `(1,2,3)·(2,4,6) = ${V.EQ_SHOW.dot} = ${V.EQ_SHOW.prod}`], [4, 'a root: u − t v = 0, v = 2u']], { h: 0.15 }),
  ];
}, (l) => [
  lab('above', 'never below zero', [G1[0] + 0.3, -0.75, 0.2], { tone: 'gold', size: 'xs', alpha: win(l, 8.8, 9.4, 12.2, 12.6) }),
]);
void range; void PD;

export const SETS1 = { stones: stonesSet, scale: scaleSet, chain: chainSet, axioms: axiomsSet, triangle: triangleSet, shadow: shadowSet, schwarz: schwarzSet };
