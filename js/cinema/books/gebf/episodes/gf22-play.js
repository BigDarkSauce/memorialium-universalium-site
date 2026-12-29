/**
 * Film gf22 of the GEB foundations (book gebf), "Symmetry and groups": the screenplay (pure data), its index, credit and cast,
 * and the staging that takes turns. Plan: docs/rebuild/gebf-study/01-PALACE-PLAN.md section 4 (gf22) and coverage/s6.json; the
 * narration is in our own words from phase3/ch22.md. Every count in a caption is computed (./gf22-values.js).
 *
 *   socket       a symmetry: an isometry of the plane mapping the square onto itself; 4 × 2 = 8; 8 of 24 reshufflings  (ch22.A.1) [tile]
 *   compose      g∘f read right to left; r∘s ≠ s∘r; D4 closed from r and s; the name D4 (some write D8)                 (A.2)
 *   table        the Cayley table, a Latin square; 24 of 64 pairs fail to commute; the rectangle keeps 4; Klein 1872      (A.2, A.3)
 *   hold         the socket: find a, b with a∘b ≠ b∘a; row a of the table                                               (hold)
 *   undo         the four axioms from composition; (5−3)−1 against 5−(3−1); shoes and socks                              (B.1) [thread]
 *   unique       uniqueness of e and of inverses, line by line; (s∘r)⁻¹ = r⁻¹∘s⁻¹ computed; the wrong order              (B.2)
 *   abelian      D3: ρ∘σ ≠ σ∘ρ, 18 of 36 pairs; order ≤ 5 abelian (stated)                                               (B.3)
 *   trays        subgroups: the test, 10 of D4 by a search of 256 subsets, their orders; element orders; reflections spill (C.1) [drawer]
 *   lagrange     cosets of {e, s}: four trays of two; the proof in three steps; 38 subgroups tested; A4 has none of order 6 (C.2)
 *   clock        ℤ12; generators 1, 5, 7, 11; jumps of 4; subgroups of a cyclic group are cyclic (proved); D4 not cyclic   (C.3)
 *   actions      action, orbit, stabiliser; orbit-stabiliser by cosets; the die: 6 × 4 = 8 × 3 = 24; 48 with mirrors     (D.1)
 *   count-door   Burnside's lemma: necklaces on a turntable (dive 1)                                                     (bridge)
 *   canons       R and I on a tune; the Klein four-group (dive 2)                                                        (bridge)
 *   return       Figure and Ground; episode 23; GEB's episodes 6, 3 and 4                                                (bridge)
 *
 * Staging (taking turns, as gf17-gf21): each caption shows the thing it speaks of, close, with the slate gone (o), or the whole set
 * with the slate while a slate line is spoken (w). Scene openings settle in 1.4 s with a stagger of 0.3.
 */
import { indexOf, part } from '../../../dive-kit.js';
import { fr, keyed, stage, T6, beats, close, deskCam, shots } from './gf18-play.js';
import { phoned, phoneFrames } from './gf17-play.js';
import * as V from './gf22-values.js';

export { fr, keyed, stage, T6, beats, close };
export const T5 = Object.freeze(T6.slice(0, 5));
export const T4 = Object.freeze(T6.slice(0, 4));
export const T3 = Object.freeze(T6.slice(0, 3));
export const DOOR = Object.freeze([0.4, 4.9]);
const list = (xs) => xs.join(', ');
/** Desktop letters: o (the thing, close) or w (the whole set with the slate), taken from MARK below so that desktop and phone
 * take the same turns: the slate comes in only for a line that is pure formula. */
export const PAT = {}; // filled from MARK below, then frozen

const SOCK = [-2.0, -0.7, 0]; const SOCKP = fr([-2.7, -0.45, 0], 3.2); const TWO = [-2.65, -0.72, 0]; const TWOP = fr([-2.65, -0.45, 0], 4.8);
const LASTL = [-2.6, -0.55, 0]; const LASTP = fr([-3.0, -0.65, 0], 3.2); const TRAYL = [-2.7, -0.95, 0]; const TRAYP = fr([-2.7, -0.55, 0], 5.4);
export const THING = Object.freeze({
  socket: [SOCK, 5.6, [SOCKP, SOCKP, SOCKP, SOCKP, SOCKP, fr([-2.0, -0.45, 0], 5.4)]],
  compose: [TWO, 5.6, TWOP],
  table: [TWO, 5.6, TWOP],
  hold: [TWO, 5.6, TWOP],
  undo: [LASTL, 3.8, [LASTP, LASTP, LASTP, LASTP, LASTP, fr([-2.7, -0.6, 0], 4.0)]],
  unique: [LASTL, 3.8, fr([-2.7, -0.6, 0], 4.0)],
  abelian: [[-2.7, -0.75, 0], 4.6, fr([-2.7, -0.6, 0], 4.2)],
  trays: [TRAYL, 5.6, TRAYP],
  lagrange: [TRAYL, 5.6, [TRAYP, TRAYP, TRAYP, TRAYP, TRAYP, fr([-2.7, -0.3, 0], 5.6)]],
  clock: [[-2.7, -0.6, 0], 5.0, fr([-2.7, -0.35, 0], 2.9)],
  actions: [[-2.6, -0.5, 0], 4.6, [fr([-3.2, -0.45, 0], 3.0), fr([-3.2, -0.45, 0], 3.0), fr([-3.2, -0.45, 0], 3.0), fr([-3.2, -0.45, 0], 3.0), fr([-3.2, -0.45, 0], 3.0), fr([-2.2, -0.3, 0], 4.0)]],
  'count-door': [[-0.95, -0.85, 0], 4.2, fr([-0.95, -0.75, 0], 2.8)],
  canons: [[-2.4, -0.3, 0], 5.4, fr([-2.5, 0.0, 0], 4.0)],
  return: [SOCK, 5.6, SOCKP],
});
/**
 * What a phone shows at each caption, marked by hand: t, the thing (the caption says what happens to it: corner 0 lands, the
 * shoe comes off, the tray slides, jumps of 4, the die turns); f, the slate (a line that is pure formula). The desktop takes
 * turns by PAT; the phone by MARK, so a w caption about the thing still shows the thing on a phone.
 */
export const MARK = Object.freeze({
  socket: 'tttttt', compose: 'tttft', table: 'tffftt', hold: 'ttt', undo: 'tfffft', unique: 'ffffft', abelian: 'tttt',
  trays: 'tfffft', lagrange: 'tfffft', clock: 'tttff', actions: 'ttfftt', 'count-door': 'tt', canons: 'tt', return: 'ttt',
});
/** A scene staged by its letters (desktop) and its marks (phone): t frames the thing, f the slate. */
export const markedStage = (o, pat, mark, [look, w, thing]) => ({ ...o, camera: phoned(deskCam(o.beats, o.dur, pat, look, w), phoneFrames(o.beats, mark.replace(/t/g, 'o').replace(/f/g, 'w'), thing)), shots: shots(o.beats.map((b) => b.at)) });
Object.assign(PAT, Object.fromEntries(Object.entries(MARK).map(([k, m]) => [k, m.replace(/t/g, 'o').replace(/f/g, 'w')])));
Object.freeze(PAT);
const scene = (o) => markedStage(o, PAT[o.id], MARK[o.id], THING[o.id]);
const T = V.TABLE;

export const PLAY = Object.freeze(keyed({
  id: 'gf22',
  title: 'Symmetry and groups',
  scenes: [
    scene({
      id: 'socket', dur: 24, title: 'Eight ways back into the socket',
      beats: beats(T6, [
        { say: 'Symmetry of a square: an isometry of the plane mapping the square onto itself.', concept: 'symmetry' },
        'An isometry keeps every distance. Corner 0 can land on any of 4 places.',
        'Corner 1 must stay beside corner 0: 2 choices. Corners 2 and 3 follow.',
        `So 4 × 2 = ${V.D4_ORDER} symmetries: four turns and four reflections.`,
        `Of the ${V.ALL_PERMS} reshufflings of the corners, only ${V.ISOMETRIES} keep every distance.`,
        'Swapping corners 1 and 2 would stretch a side of length 1 to √2.',
      ]),
    }),
    scene({
      id: 'compose', dur: 20, title: 'One move after another',
      beats: beats(T5, [
        'g∘f means: first do f, then g. It is read right to left.',
        'r turns a quarter anticlockwise; s flips across the diagonal through corner 0.',
        `r∘s gives ${V.RS_PERM}, s∘r gives ${V.SR_PERM}: two different reflections. Order matters.`,
        `Composing r and s again and again gives ${V.D4_ORDER} moves, and no more.`,
        'We call this group D4, after the square; many algebra books write D8.',
      ]),
    }),
    scene({
      id: 'table', dur: 24, title: 'The table of all products',
      beats: beats(T6, [
        { say: 'The Cayley table: row a, column b holds a∘b.', concept: 'Cayley table' },
        'In a group, a∘x = b has one solution: b appears once per row.',
        `D4's table is a Latin square: all ${V.D4_ORDER} rows and ${V.D4_ORDER} columns checked.`,
        `In D4, ${V.PAIRS4.nonCommuting} of the ${V.PAIRS4.total} ordered pairs do not commute.`,
        `A 2-by-1 rectangle keeps only ${V.RECT.length} moves: ${list(V.RECT)}.`,
        'Klein, 1872: a geometry studies what its group of moves preserves.',
      ]),
    }),
    {
      ...scene({
        id: 'hold', dur: 14, title: 'Turn and flip it yourself',
        beats: beats(T3, [
          'Your turn: choose two moves a and b for the two sockets.',
          'Released when a∘b and b∘a leave the tile in different places.',
          'The kerb shows row a of the table: each move once.',
        ]),
      }),
      hold: { at: 11.0, id: 'socket' },
    },
    scene({
      id: 'undo', dur: 24, title: 'Sock, then shoe',
      beats: beats(T6, [
        'On a last: sock, then shoe. To undo, the shoe comes off first.',
        { say: 'A group: a set with an operation, closed, associative, with identity and inverses.', concept: 'group axioms' },
        'Each of two symmetries keeps distances, so their composite does: closure.',
        'Composing maps is associative: (h∘g)∘f and h∘(g∘f) both send x to h(g(f(x))).',
        `Integer subtraction is closed, not associative: (5−3)−1 = ${V.SUB.left}, 5−(3−1) = ${V.SUB.right}.`,
        'Identity: doing nothing. Inverse: a symmetry\'s inverse map keeps distances too.',
      ]),
    }),
    scene({
      id: 'unique', dur: 24, title: 'Only one way to undo',
      beats: beats(T6, [
        'Two identities e, e′ agree: e = e∘e′ = e′.',
        'Two inverses b, c of a agree: b = b∘(a∘c) = (b∘a)∘c = c.',
        'Shoes and socks: (g∘f)⁻¹ = f⁻¹∘g⁻¹, since their product is e.',
        `In D4: (s∘r)⁻¹ = ${V.SOCKS.inv}, and r⁻¹∘s⁻¹ = ${V.SOCKS.right} too.`,
        `The wrong order, s⁻¹∘r⁻¹, gives ${V.SOCKS.wrong}: a different move.`,
        'One foot, one shoe: the last shows only the order of undoing.',
      ]),
    }),
    scene({
      id: 'abelian', dur: 16, title: 'When order does not matter',
      beats: beats(T4, [
        { say: 'Abelian: a∘b = b∘a for all a and b. D4 is not abelian.', concept: 'abelian and non-abelian' },
        'In D3, the triangle\'s group, ρ∘σ and σ∘ρ are different reflections.',
        `Of the ${V.PAIRS3.total} ordered pairs in D3, ${V.PAIRS3.nonCommuting} do not commute.`,
        'Stated: groups of order ≤5 are abelian, so non-abelian D3 is smallest.',
      ]),
    }),
    scene({
      id: 'trays', dur: 24, title: 'Trays that hold a group',
      beats: beats(T6, [
        { say: 'A subgroup: a subset that is a group under the same operation.', concept: 'subgroup' },
        'Test: it holds e and is closed. For a finite subset, inverses follow.',
        `Our search of all ${2 ** V.D4_ORDER} subsets of D4 finds ${V.SUBS.length} subgroups.`,
        `Their sizes: ${list(V.SUB_ORDERS)}.`,
        `D4's moves by order: ${V.ORDER_COUNT[0]} has order 1, ${V.ORDER_COUNT[1]} order 2, ${V.ORDER_COUNT[2]} order 4.`,
        `The four reflections are not a subgroup: ${V.SPILL.a}∘${V.SPILL.b} = ${V.SPILL.c} spills out.`,
      ]),
    }),
    scene({
      id: 'lagrange', dur: 24, title: 'Equal trays fill the table',
      beats: beats(T6, [
        { say: 'Cosets: slide the tray H = {e, s} by each move g: gH.', concept: 'coset' },
        'Each coset has |H| members: h ↦ g∘h is one-to-one and onto.',
        'Two cosets are equal or disjoint, so they split G into blocks.',
        { say: 'Lagrange: |G| = [G:H]·|H|, so |H| divides |G| for finite G.', concept: 'Lagrange\'s theorem' },
        `Our run checks all ${V.LAG_SWEEP.length} subgroups of D4, D3, ℤ12 and D6: ${V.LAG_SWEEP.length - V.LAG_OK} fail.`,
        `Converse false: our search of A4 (${V.A4.length} elements) finds no subgroup of order 6.`,
      ]),
    }),
    scene({
      id: 'clock', dur: 20, title: 'The clock of twelve',
      beats: beats(T5, [
        { say: 'Cyclic: one element generates the group. ℤ12: the clock, jumps added mod 12.', concept: 'cyclic group' },
        `Jumps of ${list(V.GENS12)} reach every hour: those coprime to 12.`,
        `Jumps of 4 reach only ${list(V.reached(4))}: a smaller cyclic subgroup.`,
        'Proved: a subgroup of a cyclic group is cyclic, made by its least power.',
        `D4 is not cyclic: no move has order ${V.D4_ORDER}; the largest order is ${V.D4_MAX_ORDER}.`,
      ]),
    }),
    scene({
      id: 'actions', dur: 24, title: 'A die in a cup',
      beats: beats(T6, [
        { say: 'A group action: e·x = x and (g∘h)·x = g·(h·x) for each x.', concept: 'group action' },
        'Orbit of x: everywhere the moves send it. Stabiliser: the moves that fix it.',
        { say: 'Orbit-stabiliser, for finite G: |G| = |orbit(x)|·|Stab(x)|.', concept: 'orbit-stabiliser' },
        'Proof: g Stab(x) ↦ g·x pairs cosets with orbit points, one to one.',
        `The die's faces: orbit ${V.CUBE_ORBIT}, stabiliser ${V.CUBE_STAB}, so ${V.CUBE_ORBIT} × ${V.CUBE_STAB} = ${V.CUBE.length} rotations.`,
        `Corners: ${V.CORNER_ORBIT} × ${V.CORNER_STAB} = ${V.CORNER.length}. Mirrors too: ${V.FULL_ORBIT} × ${V.FULL_STAB} = ${V.CUBE_FULL.length}.`,
      ]),
    }),
    scene({
      id: 'count-door', dur: 9, title: 'Counting up to turning',
      beats: beats(DOOR, [
        { say: 'Necklaces up to turning (C4): average the colourings each turn fixes.', concept: 'Burnside\'s lemma' },
        'That is Burnside\'s lemma, proved by counting pairs. The first dive.',
      ]),
    }),
    scene({
      id: 'canons', dur: 9, title: 'A tune turned and flipped',
      beats: beats(DOOR, [
        { say: 'Canon moves on a tune: R reverses its time, I mirrors its pitch.', concept: 'canon operations' },
        { say: 'With e, the moves R, I, RI form the Klein four-group. The second dive.', concept: 'Klein four-group' },
      ]),
    }),
    scene({
      id: 'return', dur: 12, title: 'Figure and Ground',
      beats: beats(T3, [
        'Figure: a symmetry is a move. Ground: moves form a group.',
        'Ground: in some tilings a half turn swaps a tile and its ground.',
        'Next: episode 23. In GEB: episodes 6, 3 and 4.',
      ]),
    }),
  ],
}));

export const INDEX = indexOf(PLAY);

export const CREDIT = Object.freeze({
  text: 'Standard mathematics in our own words: symmetries of the square, the group axioms, Cayley tables, subgroups, cosets and Lagrange\'s theorem, cyclic groups, group actions and the orbit-stabiliser theorem; read before the design: T. W. Judson, "Abstract Algebra: Theory and Applications" (open textbook, GFDL, LibreTexts edition; section 6.2: Lagrange\'s theorem by the bijection h ↦ gh, its corollaries, and Proposition 6.15, A4 has no subgroup of order 6, the converse failing); Wikipedia, "Dihedral group" (D_n of order 2n in geometry, D_2n in algebra; composition read right to left) and "Group action" (orbits, stabilisers, the bijection from cosets of a stabiliser to an orbit); on how the things shown are built: Wikipedia, "Inlay" (pieces set flush into a bed cut in the base, stone in stone), "Last" (a foot-shaped form of hardwood, made in left and right pairs) and "Dice" (opposite faces sum to seven, pips set in the faces, a cup to throw from)',
  href: 'https://math.libretexts.org/Bookshelves/Abstract_and_Geometric_Algebra/Abstract_Algebra%3A_Theory_and_Applications_(Judson)/06%3A_Cosets_and_Lagrange\'s_Theorem/6.02%3A_Lagrange\'s_Theorem',
  note: 'No text or figure of Gödel, Escher, Bach is reproduced. Every count on screen is computed by js/core/gebf/groups.js and gf22-cinema.js. The theorems (uniqueness of identity and inverses, Lagrange, cyclic subgroups, orbit-stabiliser) are proved on paper with their steps on screen; our runs (the subset searches of D4, D3, ℤ12, D6 and A4, Latin rows, commuting pairs) test finite cases and prove nothing beyond them. That groups of order at most 5 are abelian is stated, not proved here. We write D4 for the square\'s group of order 8; many algebra books write D8.',
});

export const CAST = Object.freeze([
  part('the eight symmetries', 'tile', 'glass', 'socket',
    'each way the numbered glass tile drops back into its socket is one symmetry; corner i lands at place p(i)', 'a glass tile with gold corner numbers in an upright stone socket whose places are numbered in iron',
    'gf22.socket', 'A flip lifts the tile through space, but a reflection of the plane never leaves the plane; a 2-by-1 socket accepts only four of the moves.'),
  part('composition and its order', 'thread', 'thread', 'undo',
    'the sock of thread goes on before the shoe and comes off after it: (g∘f)⁻¹ = f⁻¹∘g⁻¹', 'a wooden last on its stand, a sock of thread rings and a wooden clog',
    'gf22.undo', 'A foot cannot wear two shoes: sock and shoe make no group, they show only the order of undoing.'),
  part('subgroups and cosets', 'drawer', 'brass', 'trays',
    'a brass tray of tiles closed under composition is a subgroup; sliding it by a move gives a coset of the same size', 'brass trays of upright glass tiles on a stone table',
    'gf22.trays', 'Not every tray is a subgroup: a tray of the four reflections spills, since a reflection after a reflection is a turn.'),
  part('a reflection', 'mirror', 'glass', 'compose',
    'flipping the tile over is the reflection s; doing it twice puts the tile back: order two', 'the glass tile flipped about the vertical line in its socket',
    'gf22.compose', 'A mirror shows an image and leaves the thing in place; a reflection moves every point of the plane.'),
  part('cyclic groups', 'dial', 'stone', 'clock',
    'the hours of the stone dial are ℤ12; jumps of k light the hours it reaches; the jumps coprime to 12 light them all', 'a stone dial on a column, hours 0-11, beads lit gold where the hand has been',
    'gf22.clock', 'A clock goes round once a day and forgets nothing else; in ℤ12 hour 12 is hour 0, and a jump is an element, not a span of time.'),
  part('orbit and stabiliser', 'die', 'stone', 'actions',
    'the face that can come up is the orbit; the turns that keep the top face up are its stabiliser', 'a stone die with gold pips on a brass cup',
    'gf22.actions', 'A real die lands by chance and its faces are told apart by pips; the action is every rotation at once, with no chance in it.'),
]);
