/**
 * Episode 5, deep dive 9: "Loops, procedures and looking ahead" (plan s2.dv11; docs/rebuild/geb-study/02-DIVE-BRIEF.md). It
 * branches from the scene "qseq". A knitting frame: a row of divisor beads tests 91 and stops at 7 (a loop bounded in
 * advance), an hourglass for the bounded loop and a turning wheel for the free one, and a parameter table that keeps an
 * adjective from a noun it does not fit. Then a stone tree of tic-tac-toe boards, folded by symmetry, and two columns of
 * glass bars: an estimate corrected by a fixed overrun runs away, one corrected less each time settles. Last, two gold
 * tablets: a tiny recursive program and every single-token edit of it, run on 0 to 20; an edit that removes the way down
 * piles bowls without end. Every count, step and verdict is computed here.
 */
import { build } from '../../core/cinema/timeline.js';
import { solidity } from '../../core/cinema/bodies.js';
import { makeFilm } from '../film.js';
import { makeForms, on, fade, cam, grain, indexOf, part, P, every } from './ep05-kit.js';
import { rod, legs, opened } from './ep05-legs.js';
import { phonedAt } from '../books/cmrb/episodes/c04-parts.js'; // a phone frame per caption on every camera key

// ---- loops ---------------------------------------------------------------------------------------------------------------------
/** Trial division: divisors tried from 2 up; stops at the first that divides, or after N − 1. Returns the steps and the divisor. */
export function trial(N) { let steps = 0; for (let d = 2; d < N; d += 1) { steps += 1; if (N % d === 0) return { prime: false, d, steps }; } return { prime: N >= 2, d: null, steps }; }
/** An augmented network's test (our own feature table): an adjective goes with a noun only if the noun has the feature it asks. */
const ADJ = Object.freeze({ thankless: 'person', crusty: 'food', tireless: 'person', steaming: 'food' });
const NOUN = Object.freeze({ brunch: ['food'], loaf: ['food'], baker: ['person'], nurse: ['person'], kettle: ['object'], stew: ['food'] });
export const fits = (a, n) => NOUN[n].includes(ADJ[a]);
const PAIRS = Object.keys(ADJ).flatMap((a) => Object.keys(NOUN).map((n) => [a, n]));

// ---- tic-tac-toe, folded by symmetry ----------------------------------------------------------------------------------------
const SYM = (() => { const r = (b) => [6, 3, 0, 7, 4, 1, 8, 5, 2].map((i) => b[i]).join(''); const f = (b) => [2, 1, 0, 5, 4, 3, 8, 7, 6].map((i) => b[i]).join(''); const out = []; let b = '012345678'; for (let k = 0; k < 4; k += 1) { out.push(b, f(b)); b = r(b); } return out.map((p) => [...p].map(Number)); })();
const canon = (b) => SYM.map((p) => p.map((i) => b[i]).join('')).sort()[0];
const place = (b, i, c) => b.slice(0, i) + c + b.slice(i + 1);
export function lines(depth) { let level = ['.........']; for (let d = 0; d < depth; d += 1) { const c = d % 2 ? 'O' : 'X'; level = level.flatMap((b) => [...b].map((x, i) => (x === '.' ? place(b, i, c) : null)).filter(Boolean)); } return level; }
export const classes = (bs) => [...new Set(bs.map(canon))].sort();
// The two folded levels drawn: first moves up to symmetry (corner, edge, centre) and the replies to each.
const L1 = classes(lines(1)); const L2 = classes(lines(2));
/** The parent class of a two-move class: its X move alone, folded. */
const parentOf = (b) => canon(b.replace('O', '.'));
// ---- Hofstadter's Law -------------------------------------------------------------------------------------------------------
/** An estimate taking the law into account k times: each time multiplied by the overrun, fixed (1.5) or shrinking (1 + 0.5/2^k). */
export const estimates = (shrink, k = 24, e0 = 1) => { const out = [e0]; for (let i = 1; i < k; i += 1) out.push(out[i - 1] * (shrink ? 1 + 0.5 / 2 ** i : 1.5)); return out; };

// ---- a program and its edits ------------------------------------------------------------------------------------------------
/** f(n) = n <= B ? V : f(n - a) + f(n - b), with tokens { B, V, a, b }; the original is { B: 1, V: 1, a: 1, b: 2 }. */
export function runProgram(t, n, cap = 4000) {
  let calls = 0; let deepest = 0; const memo = new Map(); // remembered values keep it quick; a call that never bottoms out still runs past the depth cap
  const f = (k, d) => { calls += 1; deepest = Math.max(deepest, d); if (calls > cap || d > 200) throw new RangeError('cap'); if (memo.has(k)) return memo.get(k); const v = k <= t.B ? t.V : f(k - t.a, d + 1) + f(k - t.b, d + 1); memo.set(k, v); return v; };
  try { return { value: f(n, 1), calls, deepest }; } catch { return { value: null, calls, deepest }; }
}
export const ORIGINAL = Object.freeze({ B: 1, V: 1, a: 1, b: 2 });
export const EDITS = Object.freeze([['B', [-2, -1, 0, 2, 3, 5]], ['V', [0, 2, 3, 5, 8, 13]], ['a', [0, 2, 3, -1, 4, 5]], ['b', [0, 1, 3, -1, 4, 5]]].flatMap(([k, vs]) => vs.map((v) => Object.freeze({ token: k, to: v, prog: Object.freeze({ ...ORIGINAL, [k]: v }) }))));
export const halts = (prog) => Array.from({ length: 21 }, (_, n) => runProgram(prog, n).value !== null).every(Boolean);

// ---- scenery ----------------------------------------------------------------------------------------------------------------
const FRAME = Object.freeze({ id: 'frame', kind: 'bar', material: 'brass', channel: 1, a: [-4.3, 2.2, 0], b: [2.4, 2.2, 0], thick: 0.05 });
// the needles pass through the last row, one just in front of the other, so they cross without touching
const NEEDLES = Object.freeze([-1, 1].map((s, i) => Object.freeze({ id: `needle${i}`, kind: 'bar', material: 'iron', channel: 1, a: [-1.0 + s * 0.6, 1.3, 0.06 + 0.06 * i], b: [-1.0 - s * 0.6, 0.5, 0.06 + 0.06 * i], thick: 0.025 })));
const ROWS = Object.freeze([0, 1, 2, 3].map((r) => Object.freeze({ id: `row${r}`, kind: 'band', material: 'thread', channel: 2, path: Array.from({ length: 16 }, (_, i) => [-4.0 + i * 0.42, 1.95 - r * 0.22, 0.05 * Math.sin(i * 1.3 + r)]), width: 0.18, twist: 0 })));
const BEAD_X = (d) => -4.2 + (d - 2) * 0.62;
const BEADS = Object.freeze({ id: 'beads', kind: 'spheres', material: 'gold', channel: 3, radius: 0.13, points: [2, 3, 4, 5, 6, 7].map((d) => [BEAD_X(d), -0.6, 0.2]) });
const GLASS = Object.freeze([Object.freeze({ id: 'glassTop', kind: 'lens', material: 'glass', channel: 2, pos: [1.8, 0.0, 0.2], radius: 0.4, thick: 0.45 }), Object.freeze({ id: 'glassBot', kind: 'lens', material: 'glass', channel: 2, pos: [1.8, -0.75, 0.2], radius: 0.4, thick: 0.45 })]);
const WHEEL = (ang) => ({ id: 'wheel', kind: 'gear', material: 'iron', channel: 1, pos: [3.6, -0.4, 0], radius: 0.7, teeth: 12, angle: ang, thick: 0.18 });
// what holds the knitting scene up: the frame on two posts, the rows on three hooks, the beads on a wire, the glass and the wheel on rods
const KNIT_STANDS = Object.freeze([
  ...[-4.3, 2.4].map((x, i) => rod(`frame-post${'LR'[i]}`, [x, 2.2 - 0.05, 0], { thick: 0.04, material: 'brass', tint: undefined })),
  ...[1, 6, 11].map((i, k) => Object.freeze({ id: `frame-hook${k}`, kind: 'bar', material: 'brass', channel: 1, a: [-4.0 + i * 0.42, 2.2 - 0.05, 0.05 * Math.sin(i * 1.3)], b: [-4.0 + i * 0.42, 1.95 - 3 * 0.22, 0.05 * Math.sin(i * 1.3)], thick: 0.015 })),
  rod('glass-stand', [1.8, -1.15, 0.2], { thick: 0.025 }),
  rod('wheel-post', [3.6, -0.4, -0.13], { thick: 0.04 }),
]);
const WIRE = Object.freeze([Object.freeze({ id: 'beads-wire', kind: 'bar', material: 'iron', channel: 1, tint: '#4a4440', a: [BEAD_X(2) - 0.4, -0.6, 0.2], b: [BEAD_X(7) + 0.4, -0.6, 0.2], thick: 0.015 }),
  ...[BEAD_X(2) - 0.32, BEAD_X(7) + 0.32].map((x, i) => rod(`beads-leg${'LR'[i]}`, [x, -0.615, 0.2]))]);

const BOARD = (c, s, id, ch) => Object.freeze({ id, kind: 'grid', material: 'iron', channel: ch, xs: [-1.5, -0.5, 0.5, 1.5].map((x) => c[0] + x * s), ys: [-1.5, -0.5, 0.5, 1.5].map((y) => c[1] + y * s), z: 0, thick: 0.012 });
const ROOT_C = [-2.2, 2.6, 0];
const L1C = L1.map((_, i) => [-4.2 + i * 2.0, 0.9, 0]);
const L2C = L2.map((b, i) => { const p = L1.indexOf(parentOf(b)); const sib = L2.filter((x) => parentOf(x) === parentOf(b)); const j = sib.indexOf(b); return [L1C[p][0] - 0.21 * (sib.length - 1) + j * 0.42, -0.9 - (j % 2) * 0.45, 0]; });
const BOARDS = Object.freeze([BOARD(ROOT_C, 0.16, 'b0', 2), ...L1C.map((c, i) => BOARD(c, 0.16, `b1${i}`, 2)), ...L2C.map((c, i) => BOARD(c, 0.1, `b2${i}`, 2))]);
// the tree of moves is a diagram: its limbs share one id per level, so the joints where they part are not collisions
const TREE_FLOAT = 'a diagram: the tree of moves, folded by symmetry';
const BRANCHES = Object.freeze({ id: 'tree-trunk-0', kind: 'bar', material: 'stone', channel: 1, a: [ROOT_C[0], ROOT_C[1] - 0.3, -0.1], b: [ROOT_C[0], 1.4, -0.1], thick: 0.06 });
const LIMBS = Object.freeze([...L1C.map((c, i) => Object.freeze({ id: `tree-limb1-${i}`, kind: 'bar', material: 'stone', channel: 1, a: [ROOT_C[0], 1.4, -0.1], b: [c[0], c[1] + 0.3, -0.1], thick: 0.045 })), ...L2C.map((c, i) => { const p = L1C[L1.indexOf(parentOf(L2[i]))]; return Object.freeze({ id: `tree-limb2-${i}`, kind: 'bar', material: 'stone', channel: 1, a: [p[0], p[1] - 0.3, -0.1], b: [c[0], c[1] + 0.2, -0.1], thick: 0.03 }); })]);
const marks = (b, c, s, salt) => [...b].flatMap((x, i) => { if (x === '.') return []; const p = [c[0] + ((i % 3) - 1) * s, c[1] - (Math.floor(i / 3) - 1) * s, 0.02]; return Array.from({ length: 50 }, (_, j) => { const u = grain(j + salt + i * 50, 161) * 2 - 1; const a = grain(j + salt + i * 50, 162) * Math.PI * 2; return x === 'X' ? [p[0] + u * 0.32 * s, p[1] + (j % 2 ? u : -u) * 0.32 * s, p[2]] : [p[0] + 0.32 * s * Math.cos(a), p[1] + 0.32 * s * Math.sin(a), p[2]]; }); });
const EST_X = (i, col) => 1.6 + col * 1.9 + (i % 12) * 0.13 + (i >= 12 ? 0.05 : 0);
/** Bar heights on a log scale, so the runaway column fits: height grows with log2 of the estimate. */
const EST_H = (e) => 0.06 + 0.25 * Math.log2(1 + e);
const estBars = (col, es, upto) => es.slice(0, upto).map((e, i) => ({ id: `est${col}-${i}`, kind: 'bar', material: 'glass', channel: 3, tint: col ? '#9fd8a8' : '#e0a08a', a: [1.6 + col * 1.9 + i * 0.07, -2.0, 0.2], b: [1.6 + col * 1.9 + i * 0.07, -2.0 + EST_H(e), 0.2], thick: 0.028 }));

const TAB = (x, id) => Object.freeze({ id, kind: 'slab', material: 'iron', channel: 1, tint: '#3a3f46', pos: [x, 1.0, -0.15], size: [3.6, 2.2, 0.14] });
const TAB_LEGS = Object.freeze([...legs('t0', TAB(-2.2, 't0'), { back: true }), ...legs('t1', TAB(1.8, 't1'), { back: true })]); // each tablet on two rods behind it
const CODE = (t, x, id) => ['f(n) =', `n <= ${t.B} ? ${t.V} :`, `f(n - ${t.a}) + f(n - ${t.b})`].map((s, i) => Object.freeze({ id: `${id}${i}`, kind: 'text', text: s, pos: [x, 1.6 - i * 0.5, 0.0], height: 0.3, font: 'mono', material: 'chalk', channel: 2 }));
const BROKEN = Object.freeze(EDITS.find((e) => e.token === 'a' && e.to === 0).prog);
const PILE_X = 3.9;
const SPINDLE = rod('pile-spindle', [PILE_X, -1.9 + 8 * 0.2 + 0.05, 0.2], { thick: 0.02 }); // the held calls are threaded on a spindle
const PILE = (k) => Object.freeze({ id: `pile${k}`, kind: 'bowl', material: 'brass', channel: 3, pos: [PILE_X, -1.9 + k * 0.2, 0.2], radius: 0.45, depth: 0.18 });

// ---- forms ------------------------------------------------------------------------------------------------------------------
const SETS = {
  knit: (b) => { b.prop(FRAME, 300); for (const nd of NEEDLES) b.prop(nd, 120); for (const r of ROWS) b.prop(r, 300, { k: 0.8 }); b.prop(BEADS, 600, { k: 0.9 }); for (const g of GLASS) b.prop(g, 200, { k: 0.4 }); b.prop(WHEEL(0), 400, { k: 0.6 }); b.grains(Array.from({ length: 400 }, (_, j) => [1.8 + (grain(j, 171) - 0.5) * 0.3, -0.85 + grain(j, 172) * 0.25, 0.2]), 'sand', { k: 1 }); },
  tree: (b) => {
    b.prop(BRANCHES, 200); for (const l of LIMBS) b.prop(l, 70, { k: 0.6 }); for (const bd of BOARDS) b.prop(bd, 70, { k: 0.8 });
    b.grains([...marks(L1[0], ROOT_C, 0.16, 0).slice(0, 0), ...L1.flatMap((x, i) => marks(x, L1C[i], 0.16, 300 + i * 500)), ...L2.flatMap((x, i) => marks(x, L2C[i], 0.1, 3000 + i * 900))], 'light', { k: 1.2 });
    for (const bar of [...estBars(0, estimates(false), 24), ...estBars(1, estimates(true), 24)]) b.prop(bar, 25, { k: 0.8 });
  },
  tablets: (b) => { b.prop(TAB(-2.2, 't0'), 600, { k: 0.5 }); b.prop(TAB(1.8, 't1'), 600, { k: 0.5 }); for (const c of [...CODE(ORIGINAL, -2.2, 'c'), ...CODE(BROKEN, 1.8, 'e')]) b.text(c, 30); for (let k = 0; k < 8; k += 1) b.prop(PILE(k), 60, { k: 0.7 }); b.grains(Array.from({ length: 500 }, (_, j) => [1.3 + (grain(j, 173) - 0.5) * 0.45, 0.12 + (grain(j, 174) - 0.5) * 0.25 - 0.3 * grain(j, 175), 0.4]), 'chalk', { k: 1.0 }); /* the chalk hand, just under the token it edits */ },
};

// ---- the screenplay -------------------------------------------------------------------------------------------------------
export const PLAY = Object.freeze(opened({
  id: 'ep05d9',
  title: 'Loops, procedures and looking ahead',
  scenes: [
    {
      id: 'knitter', dur: 30, title: 'Bounded and free',
      beats: [
        { at: 0.4, say: 'A knitter repeats a stitch: a loop, the same act with a counter.' },
        { at: 4.8, say: 'Is 91 prime? Try divisors in turn: 2, 3, 4, 5, 6, 7. Stop.' },
        { at: 9.6, say: 'That loop is bounded: before it starts, we know it ends by 90.' },
        { at: 14.4, say: 'A free loop runs until something happens, maybe never.' },
        { at: 19.0, say: 'Named procedures call each other; parameters tell them their context.' },
        { at: 24.0, say: 'An augmented network checks features: no thankless brunch.' },
      ],
      camera: phonedAt([{ at: 0, ...cam(-0.4, 0.8, 11.0, -0.4, 0.5, 9.6) }, { at: 30, ...cam(0.2, 0.6, 10.6, -0.2, 0.4, 9.6) }],
        [[0, [-0.2, 0.0, 0], 9.4]]),
      shots: [{ at: 0.4, key: 'knit', dur: 3.0, stagger: 0.5, lift: 0.5 }],
    },
    {
      id: 'move-tree', dur: 30, title: 'A tree of moves',
      beats: [
        { at: 0.4, say: 'A best move is defined by the best replies to it: recursion.' },
        { at: 5.0, say: 'Nine first moves, but folded by symmetry only three.' },
        { at: 9.6, say: 'Seventy-two two-move lines fold into twelve.' },
        { at: 14.2, say: 'Masters look at few branches, well chosen; programs at many.' },
        { at: 18.8, say: 'Things take longer than planned, even when the plan allows for that.' },
        { at: 23.8, say: 'Fixed corrections run away; shrinking ones settle down.', concept: 'bottoming out' },
      ],
      camera: phonedAt([{ at: 4, ...cam(0, 0.6, 11.4, 0, 0.4, 10.4) }, { at: 30, ...cam(0.4, 0.8, 11.0, 0.2, 0.4, 10.4) }],
        [[0, [0, 0.4, 0], 10.6]]),
      shots: [{ at: 0.4, key: 'tree', dur: 3.0, stagger: 0.5, lift: 0.5 }],
    },
    {
      id: 'self-edit', dur: 28, title: 'A program that edits a program',
      beats: [
        { at: 0.4, say: 'A small recursive program on an iron tablet; a second tablet edits it.' },
        { at: 5.0, say: 'Change one token, and the program computes something else.' },
        { at: 9.6, say: 'Of 24 single edits, some still halt on every input to 20.' },
        { at: 14.4, say: 'One edit removes the way down: calls pile up without end.', concept: 'stack' },
        { at: 19.2, say: 'Programs that change programs may be near the heart of intelligence.' },
        { at: 23.6, say: 'That is the author\'s conjecture; here the editing rule stays fixed.' },
      ],
      camera: phonedAt([{ at: 4, ...cam(0, 0.6, 10.6, 0, 0.4, 9.4) }, { at: 28, ...cam(0.3, 0.8, 10.2, 0.2, 0.4, 9.4) }],
        [[0, [0.2, 0.6, 0], 8.8]]),
      shots: [{ at: 0.4, key: 'tablets', dur: 3.0, stagger: 0.5, lift: 0.5 }],
    },
  ],
}));

const BUILT = build(PLAY);
export const INDEX = indexOf(BUILT);
export const CREDIT = Object.freeze({
  text: 'Primality test, Augmented transition network, Tic-tac-toe, Hofstadter\'s law and Self-modifying code, Wikipedia, CC BY-SA 4.0',
  href: 'https://en.wikipedia.org/wiki/Hofstadter%27s_law',
  note: 'A deep dive of episode 5. Captions, the feature table and the little program are our own; every count, step and verdict on screen is computed.',
});

// ---- the cast and its proofs --------------------------------------------------------------------------------------------
const HALTERS = EDITS.filter((e) => halts(e.prog)).length;
export const PROOFS = Object.freeze({
  'recursion.loops': P('trial division of every N from 2 to 5000 stops within N − 2 steps, 91 stops at 7, and the feature table accepts an adjective with a noun exactly when the noun has the asked feature', () => {
    const a = every(Array.from({ length: 4999 }, (_, i) => i + 2), (N) => trial(N).steps <= Math.max(0, N - 2) || `N = ${N}`); if (!a.ok) return a;
    if (trial(91).d !== 7) return { ok: false, cases: 1, fault: '91' };
    const b = every(PAIRS, ([x, n]) => (fits(x, n) === NOUN[n].includes(ADJ[x]) && !(x === 'thankless' && n === 'brunch' && fits(x, n))) || `${x} ${n}`);
    return b.ok ? { ok: true, cases: a.cases + b.cases } : b;
  }),
  'recursion.symmetry': P('tic-tac-toe has 9 first moves in 3 classes and 72 two-move lines in 12 classes under the 8 symmetries of the board; a fixed overrun of 1.5 grows an estimate past a thousand in 24 steps, shrinking ones stay below 3', () => {
    const r = lines(1).length === 9 && L1.length === 3 && lines(2).length === 72 && L2.length === 12;
    const big = estimates(false); const small = estimates(true);
    const c = every(Array.from({ length: 23 }, (_, i) => i + 1), (i) => (big[i] > big[i - 1] && small[i] > small[i - 1] && small[i] < 3) || `step ${i}`);
    return r && big[23] > 1000 && c.ok ? { ok: true, cases: 81 + c.cases } : { ok: false, cases: 1, fault: c.fault ?? 'counts' };
  }),
  'recursion.edits': P('each of 24 single-token edits of the program is run on 0 to 20: it halts everywhere exactly when both steps down are at least 1', () => every(EDITS, (e) => (halts(e.prog) === (e.prog.a >= 1 && e.prog.b >= 1)) || `${e.token} = ${e.to}`), { cases: 24, domain: 'all 24 single-token edits listed, each on inputs 0 to 20' }),
});
export const CAST = Object.freeze([
  part('a loop', 'thread', 'thread', 'knitter', 'the same act done again and again, with a counter', 'a stitch repeated row after row along one thread',
    'recursion.loops', 'a knitter can always stop; a free loop may run with nothing to stop it'),
  part('the decided boards', 'pebble', 'stone', 'move-tree', 'boards whose value is known without looking further end the recursion', 'a solid pebble at the tip of every branch',
    'recursion.symmetry', 'pebbles are all alike; boards fold together only when a symmetry maps one onto another'),
  part('a law that applies to itself', 'mirror tunnel', 'glass', 'move-tree', 'correcting an estimate for the law, then for that correction, and on', 'two mirrors giving frames within frames',
    'recursion.symmetry', 'mirror frames shrink to nothing; fixed corrections grow without limit'),
  part('calls with no way down', 'bowl', 'brass', 'self-edit', 'an edited program that never reaches its floor stacks call on call', 'bowls piled one on another',
    'recursion.edits', 'a pile of bowls is limited by the room; the stack is cut only by the cap'),
]);

// ---- labels and bodies ----------------------------------------------------------------------------------------------------
const BEAD_T0 = 5.2; const BEAD_DT = 0.7;
function labelsAt(scene, local) {
  const out = []; const L = (id, text, at, o = {}) => out.push({ id, text, at, tone: 'light', size: 'xs', alpha: 1, ...o });
  const end = (a, b) => fade(local, a, b, scene.dur - 0.8, scene.dur);
  if (scene.id === 'knitter') {
    const k = Math.max(0, Math.min(6, Math.floor((local - BEAD_T0) / BEAD_DT) + 1));
    // neighbouring trials are written at two heights in turn, so they never touch
    [2, 3, 4, 5, 6, 7].slice(0, k).forEach((d) => L(`d${d}`, `91 ÷ ${d}${91 % d ? '' : ' = 13'}`, [BEAD_X(d), d === 7 ? -0.2 : d % 2 ? -1.5 : -1.05, 0.2], { tone: 91 % d ? 'dim' : 'gold', alpha: end(0, 0.4), lang: 'zxx' }));
    const t = trial(91); L('stop', `stops at ${t.d} after ${t.steps} steps; at most 89 for 91`, [-2.6, -1.95, 0.2], { tone: 'gold', alpha: end(BEAD_T0 + 4.6, BEAD_T0 + 5.4) });
    L('hg', 'bounded: an hourglass', [1.8, 0.65, 0.2], { alpha: end(10.0, 10.8) }); L('wh', 'free: a wheel that turns until …', [3.6, 1.15, 0.2], { tone: 'ember', alpha: end(14.6, 15.4) });
    L('h17', 'whether a free loop halts cannot be told in general (Chapters XIII, XVII)', [0, -2.45, 0.2], { tone: 'dim', alpha: fade(local, 15.6, 16.4, 23.4, 23.8) });
    const ok = PAIRS.filter(([a, n]) => fits(a, n)).length;
    L('atn', `feature table: ${ok} of ${PAIRS.length} pairs pass · thankless brunch: ${fits('thankless', 'brunch') ? 'passes' : 'refused'} · crusty loaf: ${fits('crusty', 'loaf') ? 'passes' : 'refused'}`, [0, -2.45, 0.2], { tone: 'gold', alpha: end(24.4, 25.2) });
  }
  if (scene.id === 'move-tree') {
    L('c1', `9 first moves → ${L1.length} kinds`, [-4.6, 1.7, 0], { tone: 'gold', alpha: end(5.4, 6.2) });
    L('c2', `72 lines → ${L2.length} kinds`, [-4.6, -0.15, 0], { tone: 'gold', alpha: end(10.0, 10.8) });
    L('e0', `overrun 1.5 each time: after 24, ×${Math.round(estimates(false)[23])} (log scale)`, [2.5, 1.9, 0.2], { tone: 'ember', alpha: end(19.4, 20.2) });
    L('e1', `overrun shrinking: settles near ×${estimates(true)[23].toFixed(2)}`, [4.4, 0.4, 0.2], { tone: 'light', alpha: end(24.2, 25.0) });
  }
  if (scene.id === 'self-edit') {
    const vals = Array.from({ length: 8 }, (_, n) => runProgram(ORIGINAL, n).value);
    L('vals', `f(0..7) = ${vals.join(', ')}`, [-2.2, -0.45, 0.1], { tone: 'gold', alpha: end(3.6, 4.4), lang: 'zxx' });
    L('edit', 'edit: a = 0, so f(n) calls f(n) again', [1.8, -0.9, 0.1], { tone: 'ember', alpha: end(5.4, 6.2), lang: 'zxx' });
    L('count', `24 single edits: ${HALTERS} halt on all of 0 to 20, ${24 - HALTERS} do not`, [0, 2.75, 0], { tone: 'gold', size: 'sm', alpha: end(10.0, 10.8) });
    const r = runProgram(BROKEN, 5); L('pile', `the edited f(5): ${r.deepest} calls deep, cut off`, [PILE_X, -0.05, 0.2], { tone: 'ember', alpha: end(15.0, 15.8) });
  }
  return out;
}
function bodiesAt(scene, local) {
  if (scene.id === 'knitter') {
    const s = solidity(local, 2.8, scene.dur + 0.05); const k = Math.max(0, Math.min(6, Math.floor((local - BEAD_T0) / BEAD_DT) + 1));
    return [on(FRAME, s), ...NEEDLES.map((x) => on(x, s)), ...ROWS.map((x) => on(x, s)), on({ ...BEADS, points: BEADS.points.slice(0, Math.max(1, k)) }, k ? s : 0), ...GLASS.map((g) => on(g, s)), on(WHEEL(local > 14.4 ? (local - 14.4) * 1.3 : 0), s), ...KNIT_STANDS.map((x) => on(x, s)), ...WIRE.map((x) => on(x, s))];
  }
  if (scene.id === 'move-tree') {
    const s = solidity(local, 2.8, scene.dur + 0.05); const n = Math.max(0, Math.min(24, Math.floor((local - 19.0) / 0.2)));
    return [on(BRANCHES, s, { float: TREE_FLOAT }), ...LIMBS.map((x) => on(x, s, { float: TREE_FLOAT })), ...BOARDS.map((x) => on(x, s, { float: TREE_FLOAT })), ...estBars(0, estimates(false), 24).map((b, i) => on(b, i < n ? s : 0)), ...estBars(1, estimates(true), 24).map((b, i) => on(b, i < n ? s : 0))];
  }
  if (scene.id === 'self-edit') {
    const s = solidity(local, 2.8, scene.dur + 0.05); const pile = Math.max(0, Math.min(8, Math.floor((local - 14.6) / 0.7)));
    return [on(TAB(-2.2, 't0'), s), on(TAB(1.8, 't1'), s), ...TAB_LEGS.map((x) => on(x, s)), on(SPINDLE, s * solidity(local, 14.6, scene.dur + 0.05)), ...[...CODE(ORIGINAL, -2.2, 'c'), ...CODE(BROKEN, 1.8, 'e')].map((c) => on(c, solidity(local, 3.4, scene.dur + 0.05))), ...Array.from({ length: 8 }, (_, k) => on(PILE(k), k < pile ? s : 0))];
  }
  return [];
}

export const makeEpisode = ({ glyph, n } = {}) => makeFilm({ play: PLAY, forms: makeForms({ glyph, n, sets: SETS }), labelsAt, bodiesAt, credit: CREDIT, index: INDEX });
