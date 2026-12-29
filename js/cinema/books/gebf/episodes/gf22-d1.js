/**
 * Deep dive gf22d1 of the GEB foundations (book gebf), "Counting up to symmetry" (plan section 4, gf22 dive 1; coverage/s6.json
 * scene `necklaces`): four glass beads in two colours on a brass turntable; the 16 colourings fall into 6 orbits under turning
 * (C4), shown on a pegboard one column per orbit; the naive 16/4 = 4 and why it is wrong; the fixed counts 16, 2, 4, 2 and
 * k to the number of cycles; three colours (24) and flips (D4: 6 and 21); Burnside's lemma proved by counting pairs two ways;
 * the cube's faces in two colours (10) and three (57); our run against brute force (24 of 24). The turntable is seen from above,
 * as one looks down at a table. Every count is computed by js/core/gebf/groups.js and gf22-cinema.js (./gf22-values.js).
 */
import { makeDive, indexOf, part } from '../../../dive-kit.js';
import { A as Anchor, G as Group } from '../palettes/kit.js';
import { set, lab, win, floor, GROUND, clamp01, ease, range, proof, inksFor, SLATE, turntable, necklace, pegboard, hung, pegAt, TT, TT_TOP, PEG, rot3 } from './gf22-kit.js';
import { keyed, T6, beats as B, fr } from './gf18-play.js';
import { phoned, phoneFrames, letterAt } from './gf17-play.js';
import { shotAt } from './gf18-sets.js';
import { turnSets } from './gf17.js';
import { posted } from './gf22-sets.js';
import { shots } from './gf18-play.js';
import * as V from './gf22-values.js';
import { PROOFS as ALL } from './gf22-rigor.js';

// ---- a camera that looks down at the table ------------------------------------------------------------------------------
const r1 = (x) => Math.round(x * 100) / 100;
const DIRH = (() => { const d = [0, 2.6, 4.2]; const n = Math.hypot(...d); return d.map((x) => x / n); })();
const at = (look, w) => { const dist = (w / 2) / (Math.tan((21 * Math.PI) / 180) * 1.6); return { pos: look.map((x, i) => r1(x + DIRH[i] * dist)), look, span: w }; };
const WIDEH = Object.freeze(at([-0.2, -0.8, 0], 11.6));
function deskCam(bs, dur, pat, look, w) {
  const view = (k) => (pat[k] === 'o' ? at(look, w) : WIDEH);
  const keys = [{ at: 0, ...view(0) }];
  for (let k = 1; k < bs.length; k += 1) if (pat[k] !== pat[k - 1]) { const t = bs[k].at; keys.push({ at: r1(t - 0.3), ...view(k - 1) }, { at: r1(t + 0.5), ...view(k) }); }
  keys.push({ at: dur, ...view(bs.length - 1) });
  return keys;
}
/** What a phone shows at each caption (t the thing, f the slate for a pure formula), as in ./gf22-play.js MARK. */
export const MARK = Object.freeze({ necklaces: 'tttttt', fixed: 'ttffft', proof: 'tfffft', cube: 'ttttft', rigor: 'tt' });
/** Desktop letters from the marks: the slate comes in only for a pure formula. */
export const PAT = Object.freeze(Object.fromEntries(Object.entries(MARK).map(([k, m]) => [k, m.replace(/t/g, 'o').replace(/f/g, 'w')])));
const stage = (o, pat, [look, w, thing]) => ({ ...o, camera: phoned(deskCam(o.beats, o.dur, pat, look, w), phoneFrames(o.beats, MARK[o.id].replace(/t/g, 'o').replace(/f/g, 'w'), thing)), shots: shots(o.beats.map((b) => b.at)) });


const TTL = [TT.x - 0.9, TT_TOP, TT.z]; const TTW = [TTL, 3.4, fr([TT.x - 0.4, TT_TOP + 0.3, TT.z], 3.0)];
const BOTH = [[-2.5, -0.5, 0], 6.6, fr([-2.4, -0.4, 0], 5.4)];
export const CUBE_AT = Object.freeze([-1.5, GROUND + 1.25, 0.35]);
const CUBEL = [[-1.9, GROUND + 1.0, 0.2], 3.4, fr([-1.7, GROUND + 1.25, 0.3], 2.8)];
const T2 = [0.4, 5.6];
export const PLAY = Object.freeze(keyed({
  id: 'gf22d1',
  title: 'Counting up to symmetry',
  scenes: [
    stage({
      id: 'necklaces', dur: 24, title: 'Sixteen colourings, six necklaces',
      beats: B(T6, [
        { say: `Four glass beads in two colours on a turntable: 2⁴ = ${V.COLOURINGS} colourings.`, concept: 'colourings' },
        'Turning the table moves the beads: its four turns, the group C4, act.',
        'Two colourings are the same necklace when some turn takes one to the other.',
        { say: `Up to turning (C4) the ${V.COLOURINGS} fall into ${V.NECKLACES.length} orbits: ${V.NECK2} necklaces.`, concept: 'orbits' },
        `Naive: ${V.COLOURINGS}/4 = ${V.NAIVE}. Wrong: not every orbit has four members.`,
        'All clear is fixed by all four turns; clear, blue, clear, blue by two.',
      ]),
    }, PAT.necklaces, BOTH),
    stage({
      id: 'fixed', dur: 24, title: 'What each turn leaves alone',
      beats: B(T6, [
        'Count instead the colourings each turn leaves unchanged.',
        `Turn 0: all ${V.FIX2[0]}. Quarter turns: ${V.FIX2[1]} each. Half turn: ${V.FIX2[2]}.`,
        'A turn fixes a colouring when it is constant on each cycle of beads.',
        `So |Fix(g)| = 2 to the cycles: (${V.FIX2.join('+')})/4 = ${V.NECK2}.`,
        `Three colours, up to turning (C4): (${V.FIX3.join('+')})/4 = ${V.NECK3}.`,
        `With flips too (D4): ${V.BRACE2} in two colours, ${V.BRACE3} in three.`,
      ]),
    }, PAT.fixed, BOTH),
    stage({
      id: 'proof', dur: 24, title: 'Counting pairs two ways',
      beats: B(T6, [
        { say: 'Burnside\'s lemma: for finite G, orbits = the average of |Fix(g)|.', concept: 'Burnside\'s lemma' },
        'Count the pairs (g, x) with g·x = x. By g: Σ |Fix(g)|.',
        'By x: Σ |Stab(x)|, where |Stab(x)| = |G| / |orbit(x)|.',
        'The points of one orbit O add |O| · |G|/|O| = |G|.',
        'So Σ |Fix(g)| = |G| times the number of orbits. Divide by |G|. ∎',
        'Cauchy and Frobenius knew it first; it is also called orbit counting.',
      ]),
    }, PAT.proof, TTW),
    stage({
      id: 'cube', dur: 24, title: 'Painting a cube',
      beats: B(T6, [
        `Paint each face of a cube one of two colours: 2⁶ = ${2 ** 6} ways.`,
        `The identity fixes ${V.CUBE_CLASSES[0].fixes}; ${V.CUBE_CLASSES[1].count} quarter turns about face axes fix ${V.CUBE_CLASSES[1].fixes} each.`,
        `${V.CUBE_CLASSES[2].count} face half turns fix ${V.CUBE_CLASSES[2].fixes} each; ${V.CUBE_CLASSES[3].count} corner third turns fix ${V.CUBE_CLASSES[3].fixes}.`,
        `${V.CUBE_CLASSES[4].count} edge half turns fix ${V.CUBE_CLASSES[4].fixes} each. Total ${V.CUBE_CLASSES.reduce((a, c) => a + c.count * c.fixes, 0)}, over ${V.CUBE.length} rotations.`,
        `So ${V.CUBE2} cubes up to rotation in two colours, ${V.CUBE3} in three.`,
        `A square's corners up to D4, in four colours: ${V.SQUARE4}.`,
      ]),
    }, PAT.cube, CUBEL),
    stage({
      id: 'rigor', dur: 12, title: 'Against counting one by one',
      beats: B(T2, [
        'Our run: Burnside against orbits counted one by one, for 1 to 6 beads.',
        `Two and three colours, Cn and Dn: ${V.SWEEP_OK} of ${V.SWEEP.length} agree; proof on paper.`,
      ]),
    }, PAT.rigor, [[-1.6, -0.5, 0], 7.0, fr([-0.4, -0.4, 0], 4.9)]),
  ],
}));

export const INDEX = indexOf(PLAY);
export const CREDIT = Object.freeze({
  text: 'Standard mathematics in our own words; read before the design: T. W. Judson, "Abstract Algebra: Theory and Applications" (open textbook, GFDL, LibreTexts edition, section 14.3: Burnside\'s counting theorem proved by counting pairs, the fixed colourings of a permutation with n cycles are kⁿ, and the 2-colourings of a square\'s corners up to D4, 6, and in four colours 55); Wikipedia, "Burnside\'s lemma" (the proof by counting pairs, the history: Cauchy 1845 and Frobenius 1887 before Burnside 1897, and the cube example; its per-rotation fixed counts for three colours do not add up to its own 57, so ours are computed); the OEIS, A000031 (necklaces of n beads in 2 colours up to turning: 1, 2, 3, 4, 6, 8, 14, ...); on how the thing shown is built: Wikipedia, "Lazy Susan" (a round tray turning on a swivel at the centre of a table)',
  href: 'https://math.libretexts.org/Bookshelves/Abstract_and_Geometric_Algebra/Abstract_Algebra%3A_Theory_and_Applications_(Judson)/14%3A_Group_Actions/14.03%3A_Burnside\'s_Counting_Theorem',
  note: 'No text or figure of Gödel, Escher, Bach is reproduced. Every count is computed by js/core/gebf/groups.js and gf22-cinema.js. Burnside\'s lemma is proved on paper, step by step on screen; our run compares it with orbits counted one by one on a declared finite domain (1 to 6 beads, 2 and 3 colours, Cn and Dn: 24 cases) and proves nothing beyond it.',
});
export const ANCHORS = Group('Workroom', Anchor('peg', 'holds one necklace apart from the rest'));
export const CAST = Object.freeze([
  part('orbits of colourings', 'necklace', 'glass', 'necklaces',
    'each colouring of the four beads is a point; a necklace is an orbit under turning; the pegboard has one column per orbit', 'four glass beads on a cord lying on a brass turntable, sixteen small necklaces hung on a pegboard',
    'gf22d1.necklaces', 'Real beads differ in weight and shine; here only the colour pattern counts, and two patterns are one necklace exactly when a turn joins them.'),
  part('a group acting', 'turntable', 'brass', 'fixed',
    'each quarter turn of the tray is an element of C4; it permutes the bead places and so the colourings', 'a brass tray on a swivel foot on a stone plinth',
    'gf22d1.turntable', 'A turntable turns through every angle; only its four quarter turns are elements of the group here.'),
  part('fixed colourings', 'bead', 'glass', 'proof',
    'a colouring a turn leaves unchanged keeps each bead\'s colour on each cycle of places; such pairs are counted twice', 'the glass beads lit where a turn leaves them unchanged',
    'gf22d1.fixed', 'A bead is a thing that moves; a fixed colouring is a pattern that stays, though every bead may have moved.'),
  part('one orbit apart', 'peg', 'wood', 'necklaces',
    'each column of pegs holds one orbit: the colourings that are one necklace', 'a wooden pegboard on two legs, a peg per colouring',
    'gf22d1.orbits', 'Pegs hold things in fixed places; an orbit has no order, and its members are only grouped, not ranked.'),
]);
export const PROOFS = Object.freeze({
  'gf22d1.necklaces': ALL['gf22d1.necklaces'], 'gf22d1.turntable': ALL['gf22d1.turntable'], 'gf22d1.fixed': ALL['gf22d1.fixed'], 'gf22d1.orbits': ALL['gf22d1.orbits'],
});

// ================================================ sets ===================================================================
const slateAt = (id, lines, l, times, froms, lights) => proof(`${id}-pf`, SLATE, lines, { h: 0.15, froms, inks: inksFor(l, times, lights) });
/** The pegboard with the sixteen necklaces, one column per orbit; lit(m) rings a colouring gold. */
const PEGS = V.NECKLACES.flatMap((orb, c) => orb.map((m, r) => { const p = pegAt(c, r); return [p[0], p[1] + 0.17, p[2] - 0.02]; }));
const board = (id, lit = () => false) => [...pegboard(`${id}p`), { id: `${id}p-pegs`, kind: 'spheres', material: 'brass', channel: 1, points: PEGS, radius: 0.035, g: 64, float: 'pegs set in the board' }, ...V.NECKLACES.flatMap((orb, c) => orb.flatMap((m, r) => hung(`${id}n${m}`, pegAt(c, r), V.beadsOf(m), { lit: lit(m) })))];
/** The turn of the table at local time l: quarter turns, one every 1.2 s from t0, n of them. */
const turned = (l, t0, n = 4) => { const k = Math.floor(clamp01((l - t0) / (1.2 * n)) * n); const u = clamp01(((l - t0) - 1.2 * k) / 0.7); return (Math.PI / 2) * (Math.min(n, k) + (k < n && l > t0 ? ease(u) : 0)); };
const SHOW = V.beadsOf(5);
const NECK_LINES = ['16 colourings of 4 beads', 'same necklace: a turn joins them', `orbits under C4: ${V.NECKLACES.length}`, `sizes ${V.NECKLACES.map((o) => o.length).join(', ')}`, `naive 16/4 = ${V.NAIVE}: wrong`];
const neckSet = set('nk', (l) => { const k = shotAt(l);
  return [
    floor('nk-floor'), ...board('nk', (m) => k === 5 && (m === 0 || m === 5)), ...turntable('nkt'), ...necklace('nkk', SHOW, k === 1 ? turned(l, 5.0) : 0),
    ...slateAt('nk', NECK_LINES, l, T6, [2, 2, 3, 3, 4], [2, 2, 3, 3, 4]),
  ];
}, (l) => { const k = shotAt(l); return [
  lab('col', 'one column per necklace', [PEG.x, PEG.y + PEG.h / 2 + 0.25, PEG.z], { tone: 'gold', size: 'xs', alpha: k >= 3 ? 1 : 0 }),
  lab('brk', '16/4 counts each orbit as 4', [TT.x - 0.4, TT_TOP + 0.85, TT.z], { tone: 'ember', size: 'xs', alpha: win(l, 16.9, 17.5) }),
]; });
const FIX_LINES = [`turn 0: ${V.FIX2[0]};  quarter: ${V.FIX2[1]};  half: ${V.FIX2[2]}`, 'fixed: one colour per cycle', `|Fix(g)| = 2 to the cycles`, `(${V.FIX2.join(' + ')}) / 4 = ${V.NECK2}`, `3 colours: (${V.FIX3.join(' + ')}) / 4 = ${V.NECK3}`];
/** In the caption on fixed counts, turn i of the table is shown from 4.9 + 0.9 i s: the table at that turn, the necklaces it fixes lit. */
export const turnShown = (l) => Math.max(0, Math.min(3, Math.floor((l - 4.9) / 0.9)));
const fixedSet = set('fx', (l) => { const k = shotAt(l); const i = turnShown(l); const a = k === 0 ? turned(l, 1.2) : k === 1 ? (Math.PI / 2) * (i + (l >= 4.9 ? 0 : 0)) : 0;
  return [floor('fx-floor'), ...board('fx', (m) => k === 1 && l >= 4.9 && V.FIXED_BY[i].includes(m)), ...turntable('fxt'), ...necklace('fxk', k >= 3 ? V.beadsOf(0) : SHOW, a), ...slateAt('fx', FIX_LINES, l, T6, [1, 2, 3, 4, 4], [1, 2, 3, 4, 4])];
}, (l) => { const k = shotAt(l); const i = turnShown(l); return [
  lab('t', k === 5 ? `flips too (D4): ${V.BRACE2} and ${V.BRACE3}` : 'clear-blue-clear-blue: fixed by 2 turns', [-2.4, TT_TOP + 0.75, TT.z], { tone: 'gold', size: 'xs', alpha: k === 0 || k === 5 ? 1 : 0 }),
  lab('turn', `turn ${i}: fixes ${V.FIXED_BY[i].length}`, [PEG.x, PEG.y + PEG.h / 2 + 0.25, PEG.z], { tone: 'gold', size: 'xs', alpha: k === 1 && l >= 4.9 ? 1 : 0 }),
]; });
const PROOF_LINES = ['pairs P = {(g, x): g·x = x}', '|P| = Σ over g of |Fix(g)|', '|P| = Σ over x of |Stab(x)|', '|Stab(x)| = |G| / |orbit(x)|', 'one orbit O adds |O|·|G|/|O|', 'so |P| = |G| · orbits  ∎'];
const proofSet = set('pr', (l) => [floor('pr-floor'), ...turntable('prt'), ...necklace('prk', SHOW, turned(l, 1.0)), ...slateAt('pr', PROOF_LINES, l, T6, [1, 1, 2, 2, 3, 4], [1, 1, 2, 2, 3, 4])]);
/** The painted cube: a stone cube with a thin plate on each face, clear or blue; turned by r. */
const FACEN = [[0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1], [-1, 0, 0], [1, 0, 0]];
function cube(id, colours, r, o = {}) {
  const a = 0.7; const c = CUBE_AT; const half = a / 2 + 0.05;
  return [
    { id: `${id}-plinth`, kind: 'slab', material: 'stone', channel: 1, tint: '#4a4540', pos: [c[0], (GROUND + c[1] - a / 2 - 0.3) / 2, c[2]], size: [0.6, c[1] - a / 2 - 0.3 - GROUND, 0.6], g: 60 },
    { id: `${id}-cube`, kind: 'slab', material: 'stone', channel: 1, tint: '#d8d2c4', pos: [...c], size: [a, a, a], rot: r, g: 120, float: 'the cube turned above its plinth', ...o },
    ...FACEN.map((n, i) => { const p = rot3(n.map((x) => x * (half + 0.012)), r); const sz = n.map((x) => (x ? 0.02 : a * 0.8));
      return { id: `${id}-face${i}`, kind: 'slab', material: 'glass', channel: 2, tint: colours[i] ? '#3f6aa8' : '#eef6f8', pos: p.map((x, d) => x + c[d]), size: sz, rot: r, g: 30, float: 'a painted plate on the face', ...o }; }),
  ];
}
const CUBE_LINES = ['2⁶ = 64 colourings', ...V.CUBE_CLASSES.map((x) => `${String(x.count).padStart(2)} × ${String(x.fixes).padStart(2)}  ${x.kind.replace('about a ', '').replace(' axis', '')}`), `240 / 24 = ${V.CUBE2}`];
const cubeSet = set('cb', (l) => { const k = shotAt(l); const u = ease(clamp01((l - T6[k] - 0.8) / 2.2)); const r = k === 1 ? [0, (Math.PI / 2) * u, 0] : k === 2 ? [Math.PI * u, 0, 0] : k === 3 ? [0, 0, Math.PI * u] : [0.35, 0.6, 0];
  return [floor('cb-floor'), ...cube('cbc', [1, 0, 1, 0, 0, 1], r), ...slateAt('cb', CUBE_LINES, l, T6, [1, 1, 1, 2, 2, 3, 4], [1, 1, 1, 2, 2, 3, 4])];
});
const rigorSet = set('rq', () => [floor('rq-floor'), ...board('rq', () => true), ...turntable('rqt'), ...necklace('rqk', SHOW, 0),
  ...posted('rqp', 0.75, ['Burnside = counted:', `${V.SWEEP_OK} of ${V.SWEEP.length} cases`, '1-6 beads, 2-3 colours', 'Cn and Dn'], { y: GROUND + 1.6, z: -0.4, h: 0.15, inks: ['chalk', 'gold', 'chalk', 'chalk'] })]);

export const SETS = turnSets(PLAY, { necklaces: neckSet, fixed: fixedSet, proof: proofSet, cube: cubeSet, rigor: rigorSet }, PAT);
export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });
