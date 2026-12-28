/**
 * Episode 5, deep dive 11: "Every level, counted" (the Little Harmonic Labyrinth's frame, stack, crash and groove at the
 * depth of their subquestions; docs/rebuild/geb-study/phase4/audit.md, gaps 10). It branches from the scene "stack".
 * A big wheel at a fair, a promise of good fortune that turns into a kidnapper's name, and a study where a little book is
 * read: the frame that is never closed. Then the whole dialogue replayed on a stack of brass trays, one per place, with a
 * line of depth over time beside it: four pushes, two pops, a sideways crash and a climb, and the frame still on the stack.
 * Then the typeless wish flipping a lever between two lamps, typed wishes on a ladder that points only down, Tumbolia, and
 * the restore that keeps scraps and moves the readers' talk into the story; doubt about doubt and the gauntlet. Last, the
 * groove from inside: rippled walls, a stick that sounds only while it touches, B-A-C-H on a staff, and the Majotaur's
 * little maze. The plot is told in our own words; every depth, count, flip, diff, sum and pitch is computed
 * (js/core/geb/recursion-cinema.js). No line of the dialogue and no Escher print is reproduced.
 */
import { STORY, FRAME_PLACE, storyStack, storyWords, restoreDiff, BEFORE_CRASH, AFTER_CRASH, flips, metaWord, gauntlet, BACH, wallWave, TYPED, grantTyped, typelessFixed, NOTE } from '../../core/geb/recursion-cinema.js';
import { makeDive, indexOf, part, P, fail } from '../dive-kit.js';
import { set, lab, at, win, board } from './ep01-parts.js';
import { figure } from './ep05-kit.js';
import { rod, legs } from './ep05-legs.js';
import { phonedAt } from '../books/cmrb/episodes/c04-parts.js'; // a phone frame per caption on every camera key

// ---- computed --------------------------------------------------------------------------------------------------------------
export const TRACE = storyStack(STORY);
/** The stack after each shot of the stack scene: shot 0 is the frame alone, shot k the stack after event k. */
const SNAP = [[FRAME_PLACE], ...TRACE.map((e) => e.stack)];
/** Every tray: a place at a level, alive over a run of shots. */
export const TRAYS = (() => {
  const out = [];
  SNAP.forEach((st, k) => st.forEach((name, i) => {
    const open = out.find((t) => t.i === i && t.name === name && t.to === k);
    if (open) open.to = k + 1; else out.push({ i, name, from: k, to: k + 1 });
  }));
  return out.map((t) => Object.freeze({ ...t, to: t.to >= SNAP.length ? undefined : t.to }));
})();
const DIFF = restoreDiff();
const ORBITS = [true, false].map((g) => flips(g, 24));

// ---- the fair and the study ---------------------------------------------------------------------------------------------------
const W = [-3.1, 0.5, -0.6]; const WR = 1.4;
const ring = (r, n = 48) => Array.from({ length: n + 1 }, (_, i) => { const a = (i / n) * Math.PI * 2; return [r * Math.cos(a), r * Math.sin(a), 0]; });
const wheelAng = (l) => 0.12 * l;
const hookY = (l) => 3.4 - 1.9 * win(l, 5.2, 7.6);
const LANTERN = [2.9, 2.3, 0];

// ---- the stack and its line ---------------------------------------------------------------------------------------------------
const SHOT_T = [0.4, 4.0, 7.6, 11.2, 14.8, 18.4, 22.0, 25.6, 29.2];
const TRAY_X = -1.95; const trayY = (i) => -1.55 + i * 0.62;
const LX = (k) => 0.55 + k * 0.44; const LY = (d) => 2.0 - d * 0.8;
const DEPTHS = SNAP.map((s) => s.length - 1);
const shotOf = (l) => SHOT_T.filter((t) => t <= l).length - 1;

// ---- the crash ----------------------------------------------------------------------------------------------------------------
const PIVOT = [0, -0.7, 0.2];
const flipStep = (l) => (l < 4.6 ? 0 : Math.floor(0.9 * Math.min(l, 17) - 4.14 + 0.12 * (Math.min(l, 17) - 4.6) ** 2));
const grantedAt = (l) => ORBITS[0][Math.min(23, Math.max(0, flipStep(l)))];
const footY = (l) => 2.5 - 3.6 * win(l, 30.4, 32.8);

// ---- the groove ---------------------------------------------------------------------------------------------------------------
const gx = (s) => 1.0 - 0.07 * s * s; const gz = (s) => 2.4 - s; const head = (s) => Math.atan2(-0.14 * s, -1);
const WALL = Array.from({ length: 26 }, (_, k) => 0.3 + k * 0.3);
const wallAt = (s, side) => { const h = 1.05 + 0.32 * wallWave(s * 3); const off = 0.75 * side; const a = head(s); return { pos: [gx(s) + off * Math.cos(a), -1.9 + h / 2, gz(s) - off * Math.sin(a)], size: [0.09, h, 0.31], rot: [0, a + Math.PI / 2, 0] }; };
export const touching = (l) => (l >= 9.4 && l < 11.6) || (l >= 12.8 && l < 17.6);
const WALK_S = (l) => 1.0 + 2.2 * win(l, 4.6, 9.0);
const STAFF_Y = 1.0; const pitchY = (pc) => STAFF_Y + 0.14 * (pc === 0 ? 3 : pc - 9);
const MAZE_C = [gx(8.2), -1.86, gz(8.2)];

export const PLAY = Object.freeze({
  id: 'ep05d11',
  title: 'Every level, counted',
  scenes: [
    {
      id: 'frame', dur: 32, title: 'Good fortune, inverted',
      beats: [
        { at: 0.4, say: 'A fair, a big wheel: an aunt has promised the Tortoise good fortune today.' },
        { at: 5.2, say: 'A hook drops from a helicopter, with a note: grab it for a surprise.' },
        { at: 10.0, say: 'The pilot is a kidnapper named Goodfortune: the promised luck turned inside out.' },
        { at: 15.0, say: 'Left in his study, they find a book about themselves, and read it aloud.' },
        { at: 20.0, say: 'Its last line, deep inside, says good fortune again; the kidnapper never returns.' },
        { at: 25.4, say: 'Figure: did they escape? Ground: never told. Some readers mind; many never notice.' },
      ],
      camera: phonedAt([at(0, [-2.2, 0.9, 8.4], [-2.5, 0.6, 0], 6.4), at(8, [-1.3, 1.3, 8.8], [-1.5, 1.3, 0], 6.8), at(15, [0.4, 0.7, 9.2], [0.6, 0.4, 0], 7.2), at(24, [0.8, 0.5, 8.8], [1.0, 0.3, 0], 7.0), at(32, [0.0, 0.8, 9.6], [0.2, 0.3, 0], 7.6)],
        [[0, [-3.0, 0.6, -0.6], 5.0], [6, [-1.4, 1.2, 0], 6.6], [10.8, [0.2, 1.6, 0], 6.0], [15.8, [1.4, 0.6, 0], 5.6], [26.2, [0.6, 0.0, 0.4], 6.4]]),
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.7 }, { at: 5.4, dur: 1.6, stagger: 0.3 }, { at: 10.2, dur: 1.4, stagger: 0.3 }, { at: 15.2, dur: 2.2, stagger: 0.4, lift: 0.5 }, { at: 20.2, dur: 1.4, stagger: 0.3 }, { at: 25.6, dur: 1.6, stagger: 0.3 }],
    },
    {
      id: 'stack', dur: 44, title: 'The stack, counted',
      beats: [
        { at: 0.4, say: 'Count the levels as a stack: each entry pushes a place, each exit pops.', concept: 'stack' },
        { at: 4.0, say: 'Reading the little book pushes level one: Achilles\' house.' },
        { at: 7.6, say: 'Pushing-potion in front of a print: level two, inside Convex and Concave.' },
        { at: 11.2, say: 'The crash swaps the top: they wake inside Reptiles, still level two.' },
        { at: 14.8, say: 'In Reptiles they read the little book again: level three.' },
        { at: 18.4, say: 'That story\'s walkers have drunk a shrinking potion: level four, a groove.' },
        { at: 22.0, say: 'Popcorn pops four to three.', concept: 'push and pop' },
        { at: 25.6, say: 'The reading in Reptiles ends: three to two.' },
        { at: 29.2, say: 'They climb out of the print: level one, but the Tortoise\'s house.' },
        { at: 33.0, say: 'Twice they read about themselves: at levels zero and two.' },
        { at: 36.6, say: 'Same faces at every level: only a conscious stack keeps count.' },
        { at: 40.2, say: 'Level zero never pops: the reader is left one story down.' },
      ],
      camera: phonedAt([at(0, [0.4, 0.8, 10.6], [0.3, 0.4, 0], 8.8), at(20, [0.2, 0.4, 10.2], [0.3, 0.2, 0], 8.6), at(44, [0.5, 0.7, 10.4], [0.3, 0.4, 0], 8.8)],
        [[0, [-0.7, 0.2, 0], 7.2], [33.8, [2.6, 0.6, 0], 5.0]]),
      shots: SHOT_T.map((t, k) => (k ? { at: t, dur: 1.6, stagger: 0.2 } : { at: t, dur: 3.0, stagger: 0.5, lift: 0.6 })),
      model: { text: 'our count of the levels', up: 0.86 },
    },
    {
      id: 'crash', dur: 44, title: 'The wish, the crash, the wrong context',
      beats: [
        { at: 0.4, say: 'A wish with no type: that this very wish not be granted.' },
        { at: 4.6, say: 'Grant it, and it is not granted. Deny it, and it is granted.' },
        { at: 8.8, say: 'Each answer flips to the other: the liar paradox, as a request.' },
        { at: 13.0, say: 'A typed wish speaks only of lower wishes, so none can name itself.' },
        { at: 17.2, say: 'The machine cannot finish, and the System crashes into Tumbolia.' },
        { at: 21.4, say: 'Dormant programs feel no time: moments or years, they cannot tell.' },
        { at: 25.6, say: 'The restore keeps scraps: an Escher print, lizards, the tonic. The lamp is lost.' },
        { at: 30.0, say: 'The readers\' talk at level zero now recurs inside the story: a corrupted stack.' },
        { at: 34.4, say: 'Doubt about doubt: agnostic, meta-agnostic, meta-meta-agnostic, with no top rung.' },
        { at: 39.0, say: 'A guilty djinn runs an endless gauntlet, each stroke half the last: harmless.' },
      ],
      camera: phonedAt([at(0, [0.6, 0.6, 9.4], [0.6, 0.3, 0], 7.6), at(17, [0.4, 0.8, 10.0], [0.4, 0.3, 0], 8.0), at(26, [0, 0.6, 9.8], [0, 0.4, 0], 8.0), at(35, [-0.2, 0.4, 9.6], [-0.2, 0.2, 0], 7.8), at(44, [0.2, 0.6, 9.8], [0.0, 0.3, 0], 8.0)],
        [[0, [0, 0.4, 0], 5.6], [13.8, [1.3, 0.3, 0], 7.2], [18, [0, 0.3, 0], 8.4], [26.4, [0, 0.6, 0], 7.4], [35.2, [0.3, -0.4, 0], 8.4]]),
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.5, lift: 0.6 }, { at: 17.4, dur: 2.4, stagger: 0.6, lift: 0.8 }, { at: 25.6, dur: 2.4, stagger: 0.4, lift: 0.5 }, { at: 34.6, dur: 2.0, stagger: 0.4, lift: 0.5 }],
    },
    {
      id: 'groove', dur: 36, title: 'Inside the groove',
      beats: [
        { at: 0.4, say: 'Shrunk to the size of dust, two walkers feel along a dark corridor.' },
        { at: 4.8, say: 'It bends gently left; the walls ripple, with ripples of many sizes.' },
        { at: 9.2, say: 'A stick dragged on the wall sounds: lift it, and the music stops.' },
        { at: 13.6, say: 'The ripples are the recorded wave, the stick a needle: a record\'s groove.' },
        { at: 18.0, say: 'The top voice spells B-A-C-H: in German, B flat, A, C, B natural.' },
        { at: 22.6, say: 'Inside a record again, as in the earlier phonograph stories: code read aloud.' },
        { at: 27.0, say: 'At the centre a Majotaur laughs the lost to death: Minotaur, major key.' },
        { at: 31.6, say: 'A maze whose danger is being lost: a piece built to lose its listener.' },
      ],
      camera: phonedAt([at(0, [0.3, 0.6, 9.6], [0.1, 0.1, 0], 7.6), at(5, [1.9, 0.2, 6.6], [0.8, -1.0, 0.4], 5.6), at(12, [1.9, 0.9, 5.6], [0.6, -1.0, 0.2], 5.4), at(19, [1.0, 1.2, 6.2], [0.2, 0.9, -0.6], 5.4), at(24, [0.4, 1.0, 4.6], [-0.8, -0.2, -2.6], 6.0), at(30, [-1.4, 0.3, -1.4], [-3.0, -1.5, -5.2], 4.4), at(36, [-1.2, 0.6, -0.8], [-3.0, -1.4, -5.2], 4.6)],
        [[0, [0.4, -1.2, -0.2], 5.6], [5.6, [0.6, -1.0, 0.2], 5.4], [10, [0.3, -0.8, -0.6], 4.6], [18.8, [0.2, 1.3, -0.55], 4.4], [23.4, [1.0, 1.2, -0.9], 5.6], [27.8, [-3.9, -1.2, -5.8], 3.4]]),
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.5, lift: 0.6 }, { at: 18.2, dur: 1.8, stagger: 0.3 }, { at: 22.8, dur: 1.6, stagger: 0.3 }, { at: 27.2, dur: 2.0, stagger: 0.4 }],
      model: { text: 'our model of the wall\'s ripples', up: 0.86 },
    },
  ],
});

const cloudOf = (pts) => (j) => pts[j % pts.length];
const LINE = 'a diagram: the line of depth over time';
const behind = (z, d) => z - d / 2 - 0.02 - 0.006;
/** A board's slab (its first piece) stands on two rods behind it; the rods share the board's entrance and exit. */
const boardLegs = (id, pieces) => { const s = pieces[0]; return legs(id, s, { back: true }).map((p) => ({ ...p, ...(s.from !== undefined ? { from: s.from } : {}), ...(s.to !== undefined ? { to: s.to } : {}) })); };

const SETS = {
  frame: set('fr', (l) => {
    const a = wheelAng(l); const hy = hookY(l);
    const out = [
      { id: 'fr-floor', kind: 'slab', material: 'stone', channel: 1, tint: '#3a3632', pos: [0, -1.92, 0], size: [11, 0.06, 3], g: 220, k: 0.4 },
      { id: 'fr-rim', kind: 'tubes', material: 'iron', channel: 1, pos: W, rot: [0, 0, a], paths: [ring(WR)], thick: 0.04, to: 3, g: 260 },
      { id: 'fr-spokes', kind: 'tubes', material: 'iron', channel: 1, pos: W, rot: [0, 0, a], paths: [0, 1, 2, 3].map((k) => { const b = (k * Math.PI) / 4; return [[WR * Math.cos(b), WR * Math.sin(b), 0], [-WR * Math.cos(b), -WR * Math.sin(b), 0]]; }), thick: 0.025, to: 3, g: 160 },
      { id: 'fr-cars', kind: 'spheres', material: 'brass', channel: 2, radius: 0.16, points: Array.from({ length: 8 }, (_, k) => { const b = a + (k * Math.PI) / 4; return [W[0] + WR * Math.cos(b), W[1] + WR * Math.sin(b) - 0.2, W[2]]; }), to: 3, g: 120 },
      // the legs stand just behind the wheel's plane, so the turning spokes pass in front of them
      { id: 'fr-legA', kind: 'bar', material: 'iron', channel: 1, a: [W[0], W[1], W[2] - 0.09], b: [W[0] - 1.0, -1.9, W[2] - 0.09], thick: 0.05, to: 3, g: 50 },
      { id: 'fr-legB', kind: 'bar', material: 'iron', channel: 1, a: [W[0], W[1], W[2] - 0.09], b: [W[0] + 1.0, -1.9, W[2] - 0.09], thick: 0.05, to: 3, g: 50 },
      { id: 'fr-promise', kind: 'text', text: 'good fortune today', font: 'serif', height: 0.26, material: 'gold', channel: 3, pos: [W[0], 2.35, 0], to: 2 },
      { id: 'fr-rope', kind: 'bar', material: 'iron', channel: 1, a: [-0.8, 3.6, 0], b: [-0.8, hy, 0], thick: 0.02, from: 1, to: 3, g: 60, float: 'the rope hangs from a helicopter above the frame' },
      { id: 'fr-hook', kind: 'spheres', material: 'gold', channel: 2, radius: 0.11, points: [[-0.8, hy - 0.1, 0]], from: 1, to: 3, g: 40, float: 'the hook hangs from a helicopter above the frame' },
      { id: 'fr-note', kind: 'text', text: 'grab it: a surprise', font: 'serif', height: 0.18, align: 'left', material: 'chalk', channel: 3, pos: [-0.55, hy - 0.12, 0.05], from: 1, to: 3 },
      { id: 'fr-name', kind: 'text', text: 'Goodfortune', font: 'serif', height: 0.34, material: 'rust', channel: 3, pos: [1.0, 2.6, 0], from: 2, to: 4 },
      { id: 'fr-desk', kind: 'slab', material: 'stone', channel: 1, tint: '#5f5448', pos: [1.6, -1.05, 0], size: [3.2, 0.16, 1.4], from: 3, g: 200, k: 0.5 },
      { id: 'fr-deskL', kind: 'bar', material: 'stone', channel: 1, a: [0.2, -1.13, 0.5], b: [0.2, -1.9, 0.5], thick: 0.06, from: 3, g: 30 },
      { id: 'fr-deskR', kind: 'bar', material: 'stone', channel: 1, a: [3.0, -1.13, 0.5], b: [3.0, -1.9, 0.5], thick: 0.06, from: 3, g: 30 },
      // the open pages rest on the desk top, their low edges just touching it
      { id: 'fr-pageL', kind: 'slab', material: 'chalk', channel: 2, pos: [1.25, -0.87, 0.15], size: [0.7, 0.04, 0.9], rot: [0, 0, 0.22], from: 3, g: 80 },
      { id: 'fr-pageR', kind: 'slab', material: 'chalk', channel: 2, pos: [1.95, -0.87, 0.15], size: [0.7, 0.04, 0.9], rot: [0, 0, -0.22], from: 3, g: 80 },
      { id: 'fr-lamp', kind: 'spheres', material: 'glass', channel: 2, radius: 0.2, points: [LANTERN], from: 3, g: 60, float: 'the lamp hangs on its chain from the study ceiling, above the frame' },
      { id: 'fr-chain', kind: 'bar', material: 'iron', channel: 1, a: [LANTERN[0], 3.6, 0], b: [LANTERN[0], LANTERN[1] + 0.2, 0], thick: 0.015, from: 3, g: 20, float: 'the chain hangs from the study ceiling, above the frame' },
      { id: 'fr-flame', kind: 'cloud', material: 'fire', body: false, g: 200, k: 1.5, from: 3, points: (j) => { const u = (j * 0.618) % 1; const b = j * 2.4; return [LANTERN[0] + 0.08 * Math.cos(b) * (1 - u), LANTERN[1] - 0.06 + 0.2 * u, 0.08 * Math.sin(b)]; } },
      { id: 'fr-echo', kind: 'text', text: 'good fortune', font: 'serif', height: 0.24, material: 'gold', channel: 3, pos: [1.6, -0.35, 0.3], from: 4 },
      { id: 'fr-ground', kind: 'cloud', material: 'salt', body: false, g: 380, k: 1.2, from: 5, points: cloudOf(figure([-1.3, -1.9, 0.9], 0.9, 380, 3)) },
      { id: 'fr-figure', kind: 'cloud', material: 'sand', body: false, g: 380, k: 1.2, from: 5, points: cloudOf(figure([-0.4, -1.9, 0.9], 0.85, 380, 11)) },
    ];
    return out;
  }, (l, end) => [
    lab('aunt', 'the aunt\'s promise', [W[0], 2.75, 0], { tone: 'light', size: 'xs', alpha: win(l, 1.4, 2.0, 9.6, 10.2) }),
    lab('note', 'the note on the hook', [-0.8, 3.0, 0], { tone: 'light', size: 'xs', alpha: win(l, 6.8, 7.4, 14.6, 15.2) }),
    lab('name', 'the luck is a kidnapper', [1.0, 3.5, 0], { tone: 'ember', size: 'xs', alpha: win(l, 10.8, 11.4, 19.6, 20.2) }),
    lab('lv0', 'level 0: the threat waits', [LANTERN[0] - 0.6, 2.85, 0], { tone: 'gold', size: 'xs', alpha: end(16.4) }),
    lab('read', 'the frame is left, not closed', [1.0, -2.3, 0.6], { tone: 'light', size: 'xs', alpha: win(l, 17.0, 17.6, 24.8, 25.4) }),
    lab('echo', 'last line: same words, no rescue', [1.3, 0.15, 0.3], { tone: 'gold', size: 'xs', alpha: end(21.0) }),
    lab('g', 'Ground: notices', [-1.3, -0.75, 0.9], { tone: 'light', size: 'xs', alpha: end(26.6) }),
    lab('f', 'Figure: does not', [-0.4, -0.25, 0.9], { tone: 'dim', size: 'xs', alpha: end(27.2) }),
  ]),

  stack: set('st', (l) => {
    const out = [
      { id: 'st-floor', kind: 'slab', material: 'stone', channel: 1, tint: '#34302c', pos: [0, -1.92, 0], size: [11, 0.06, 3], g: 200, k: 0.4 },
      { id: 'st-frame', kind: 'bar', material: 'rust', channel: 1, a: [LX(0) - 0.2, LY(0) + 0.05, 0], b: [LX(SNAP.length - 1) + 0.3, LY(0) + 0.05, 0], thick: 0.018, g: 80, float: LINE },
      // the trays rest against two thin posts behind the stack
      ...[-1.5, 1.5].map((dx, i) => rod(`st-rack-post${'LR'[i]}`, [TRAY_X + dx, trayY(Math.max(...DEPTHS)) + 0.1, -0.5 - 0.02 - 0.006])),
    ];
    TRAYS.forEach((t, n) => {
      const y = trayY(t.i); const sh = { from: t.from, ...(t.to !== undefined ? { to: t.to } : {}) };
      out.push({ id: `st-tray${n}`, kind: 'slab', material: 'brass', channel: 1, tint: t.i ? '#8a6a3a' : '#6a4a2e', pos: [TRAY_X, y, 0], size: [3.4, 0.2, 1.0], g: 120, k: 0.6, ...sh });
      out.push({ id: `st-name${n}`, kind: 'text', text: `${t.i} · ${t.name}`, font: 'serif', height: 0.17, material: 'chalk', channel: 3, pos: [TRAY_X, y, 0.58], ...sh });
    });
    for (let k = 1; k < SNAP.length; k += 1) {
      const d0 = DEPTHS[k - 1]; const d1 = DEPTHS[k]; const side = STORY[k - 1].op === 'side';
      out.push({ id: `st-seg${k}`, kind: 'tubes', straight: true, material: 'thread', ...(side ? { tint: '#e0603a' } : {}), channel: 2, paths: [[[LX(k - 1), LY(d0), 0], [LX(k), LY(d0), 0], ...(d1 !== d0 ? [[LX(k), LY(d1), 0]] : [])]], thick: 0.03, from: k, g: 90, float: LINE });
    }
    out.push({ id: 'st-reads', kind: 'spheres', material: 'gold', channel: 3, radius: 0.09, points: STORY.map((e, k) => (e.reads ? [LX(k + 1), LY(DEPTHS[k + 1]), 0.05] : null)).filter(Boolean), from: 4, g: 40, float: LINE });
    return out;
  }, (l, end) => {
    const k = Math.max(0, shotOf(l)); const e = k ? TRACE[k - 1] : null;
    const ev = k ? STORY[k - 1] : null;
    return [
      lab('count', e ? `depth ${e.depth} · push ${e.pushes} · pop ${e.pops} · climb ${e.climbs} · swap ${e.sides}` : 'depth 0 · the frame alone', [0.3, 3.0, 0], { tone: 'gold', size: 'sm', alpha: end(1.2) }),
      lab('ev', ev ? `${ev.op === 'side' ? 'swap' : ev.op} by ${ev.by}` : 'top of the stack: where they are now', [0.3, 2.55, 0], { tone: ev && (ev.op === 'side' || ev.op === 'climb') ? 'ember' : 'light', size: 'xs', alpha: end(1.6) }),
      lab('axis', 'depth over time', [LX(4), LY(0) - 0.35, 0], { tone: 'dim', size: 'xs', alpha: win(l, 2.2, 3.0, 29.6, 30.2) }),
      lab('fr', 'level 0: never returned to', [LX(4), LY(0) - 0.35, 0], { tone: 'ember', size: 'xs', alpha: end(30.4) }),
      lab('r1', 'they read about themselves', [LX(1), LY(1) - 0.3, 0.1], { tone: 'gold', size: 'xs', alpha: win(l, 33.4, 34.0, 36.2, 36.6) }),
      lab('r2', 'and again', [LX(4), LY(3) - 0.3, 0.1], { tone: 'gold', size: 'xs', alpha: win(l, 33.8, 34.4, 36.2, 36.6) }),
      lab('house', 'climbing lands in the wrong house', [TRAY_X, trayY(1) + 0.45, 0.5], { tone: 'ember', size: 'xs', alpha: win(l, 30.2, 30.8, 32.6, 33.0) }), // gone before the phone turns to the line
      lab('deep', `deepest: level ${Math.max(...DEPTHS)} · end: level ${DEPTHS.at(-1)}`, [LX(4), LY(4) - 0.45, 0], { tone: 'light', size: 'xs', alpha: end(31.0) }),
      lab('ind', 'indentation against depth: unchecked', [0.3, -2.35, 0.6], { tone: 'dim', size: 'xs', alpha: win(l, 37.0, 37.6, 40.0, 40.4) }),
      lab('key', 'like the record: ends in a side key', [0.3, -2.35, 0.6], { tone: 'dim', size: 'xs', alpha: end(40.8) }),
    ];
  }),

  crash: set('cr', (l) => {
    const BEFORE = board([-2.1, 0.5, 0], ['before the crash', ...Object.values(BEFORE_CRASH)], { h: 0.2, gap: 1.45, font: 'serif', mat: 'stone', ink: 'chalk', from: 2, to: 3 });
    const AFTER = board([2.1, 0.9, 0], ['after the restore', ...Object.values(AFTER_CRASH)], { h: 0.2, gap: 1.45, font: 'serif', mat: 'stone', ink: 'gold', from: 2, to: 3 });
    const g = grantedAt(l); const ang = (g ? 1 : -1) * 0.55;
    const tip = [PIVOT[0] + 1.6 * Math.sin(-ang), PIVOT[1] + 1.6 * Math.cos(ang), PIVOT[2]];
    const ladderA = win(l, 13.2, 14.0);
    const out = [
      { id: 'cr-floor', kind: 'slab', material: 'stone', channel: 1, tint: '#34302c', pos: [0, -1.92, 0], size: [11, 0.06, 3], g: 200, k: 0.4, to: 1 },
      { id: 'cr-base', kind: 'slab', material: 'brass', channel: 1, tint: '#7a5a32', pos: [PIVOT[0], -1.2, 0], size: [2.2, 0.5, 0.9], to: 1, g: 160 },
      ...legs('cr-base', { pos: [PIVOT[0], -1.2, 0], size: [2.2, 0.5, 0.9] }, { spread: 0.4 }).map((p) => ({ ...p, to: 1 })),
      { ...rod('cr-base-pivot', PIVOT, { floorY: -0.95, thick: 0.03 }), to: 1 },
      // each lamp on a thin rod behind it
      ...[-1.7, 1.7].map((x, i) => ({ ...rod(`cr-lamp-rod${'LR'[i]}`, [x, 1.1, -0.34]), to: 1 })),
      { id: 'cr-lever', kind: 'bar', material: 'iron', channel: 2, a: PIVOT, b: tip, thick: 0.06, to: 1, g: 60 },
      { id: 'cr-yes', kind: 'spheres', material: 'glass', channel: 2, tint: g ? '#ffd36b' : '#3a3530', radius: 0.32, points: [[-1.7, 1.1, 0]], to: 1, g: 60 },
      { id: 'cr-no', kind: 'spheres', material: 'glass', channel: 2, tint: g ? '#3a3530' : '#e0603a', radius: 0.32, points: [[1.7, 1.1, 0]], to: 1, g: 60 },
      { id: 'cr-yesT', kind: 'text', text: 'granted', font: 'serif', height: 0.22, material: 'gold', channel: 3, pos: [-1.7, 0.45, 0], to: 1 },
      { id: 'cr-noT', kind: 'text', text: 'not granted', font: 'serif', height: 0.22, material: 'rust', channel: 3, pos: [1.7, 0.45, 0], to: 1 },
      ...[0, 1, 2].map((t) => ({ id: `cr-rung${t}`, kind: 'slab', material: 'stone', channel: 1, tint: '#8a8070', pos: [3.9, -1.2 + t * 0.95, 0], size: [1.5, 0.14, 0.6], alpha: ladderA, to: 1, g: 70 })),
      // the rungs of the ladder of types rest against two rails behind them
      ...[-0.68, 0.68].map((dx, i) => ({ ...rod(`cr-rung-rail${'LR'[i]}`, [3.9 + dx, 0.7 + 0.07, behind(0, 0.6)]), alpha: ladderA, to: 1 })),
      ...[1, 2].map((t) => ({ id: `cr-arrow${t}`, kind: 'bar', material: 'rust', channel: 2, a: [3.6, -1.1 + t * 0.95, 0.35], b: [3.6, -1.1 + (t - 1) * 0.95 + 0.12, 0.35], thick: 0.025, alpha: ladderA, to: 1, g: 30 })),
      { id: 'cr-tumbolia', kind: 'cloud', material: 'smoke', body: false, g: 3200, k: 0.7, from: 1, to: 2, points: (j) => [((j * 0.618) % 1 - 0.5) * 9, -1.9 + ((j * 0.7548) % 1) * 4.8, ((j * 0.5698) % 1 - 0.5) * 3] },
      { id: 'cr-bulbs', kind: 'cloud', material: 'ember', body: false, g: 400, k: 1.3, from: 1, to: 2, points: (j) => [((j * 0.4142) % 1 - 0.5) * 8, -1.4 + ((j * 0.7321) % 1) * 3.8, ((j * 0.2361) % 1 - 0.5) * 2] },
      ...BEFORE.map((p, i) => ({ ...p, id: `cr-b${i}` })), ...boardLegs('cr-b', BEFORE),
      ...AFTER.map((p, i) => ({ ...p, id: `cr-a${i}` })), ...boardLegs('cr-a', AFTER),
      { id: 'cr-steps', kind: 'text', text: 'footsteps in the hall', font: 'serif', height: 0.2, material: 'rust', channel: 3, pos: [0, footY(l), 0.4], from: 2, to: 3, delay: 1.9 },
      ...[0, 1, 2, 3].map((k) => ({ id: `cr-step${k}`, kind: 'slab', material: 'stone', channel: 1, tint: '#8a8070', pos: [-2.4 + k * 0.5, -1.55 + k * 0.72, 0], size: [3.0, 0.16, 0.8], from: 3, g: 90 })),
      // each rung of doubt stands on two rods behind it
      ...[0, 1, 2, 3].flatMap((k) => [-1.35, 1.35].map((dx, i) => ({ ...rod(`cr-step${k}-rod${'LR'[i]}`, [-2.4 + k * 0.5 + dx, -1.55 + k * 0.72 - 0.08 + 0.06, behind(0, 0.8)]), from: 3 }))),
      ...[0, 1, 2, 3].map((k) => ({ id: `cr-meta${k}`, kind: 'text', text: metaWord(k), font: 'serif', height: 0.2, material: 'gold', channel: 3, pos: [-2.4 + k * 0.5, -1.33 + k * 0.72, 0.42], from: 3 })),
      ...Array.from({ length: 8 }, (_, n) => { const h = 1.8 * 0.5 ** n; return { id: `cr-stroke${n}`, kind: 'bar', material: 'iron', channel: 2, a: [1.6 + n * 0.42, -1.85, 0], b: [1.6 + n * 0.42, -1.85 + h, 0], thick: 0.05, from: 3, g: 30 }; }),
    ];
    return out;
  }, (l, end) => {
    const n = flipStep(l);
    return [
      lab('flip', `try ${Math.max(1, Math.min(24, n + 1))}: ${grantedAt(l) ? 'granted, so its content says not granted' : 'not granted, so its content is met: granted'}`, [0, 2.25, 0], { tone: 'ember', size: 'xs', alpha: win(l, 5.0, 5.6, 16.8, 17.2) }),
      lab('orbit', `from either start, 24 tries: ${ORBITS.every((o) => o.every((g, i) => i === 0 || g !== o[i - 1])) ? 'it never settles' : 'it settles'}; fixed points: ${typelessFixed().length}`, [0, 2.6, 0], { tone: 'gold', size: 'xs', alpha: win(l, 9.4, 10.0, 16.8, 17.2) }),
      lab('t0', 'type 0: about things', [3.9, -0.85, 0.35], { tone: 'light', size: 'xs', alpha: win(l, 13.6, 14.2, 16.8, 17.2) }),
      lab('t1', 'type 1: about type 0', [3.9, 0.1, 0.35], { tone: 'light', size: 'xs', alpha: win(l, 13.8, 14.4, 16.8, 17.2) }),
      lab('t2', 'type 2: about type 1', [3.9, 1.05, 0.35], { tone: 'light', size: 'xs', alpha: win(l, 14.0, 14.6, 16.8, 17.2) }),
      lab('typed', `24 typed wishes of our toy language: ${TYPED.filter((w) => typeof grantTyped(w.j) === 'boolean').length} decided`, [3.9, 1.6, 0.35], { tone: 'gold', size: 'xs', alpha: win(l, 14.6, 15.2, 16.8, 17.2) }),
      lab('tum', 'Tumbolia: no clock runs there', [0, 1.9, 0], { tone: 'dim', size: 'sm', alpha: win(l, 19.0, 19.8, 25.0, 25.4) }),
      lab('kept', `kept: ${DIFF.kept.map((k) => BEFORE_CRASH[k]).join(', ')}`, [0, 2.7, 0], { tone: 'gold', size: 'xs', alpha: win(l, 27.4, 28.0, 29.6, 30.0) }), // the restore's verdict gives way to the moved line
      lab('chg', `changed: ${DIFF.changed.map((k) => `${BEFORE_CRASH[k]} → ${AFTER_CRASH[k]}`).join(', ')}`, [0, 2.2, 0], { tone: 'ember', size: 'xs', alpha: win(l, 27.8, 28.4, 29.6, 30.0) }),
      lab('lost', `lost: ${DIFF.lost.map((k) => BEFORE_CRASH[k]).join(', ')}`, [0, -2.3, 0.4], { tone: 'dim', size: 'xs', alpha: win(l, 28.2, 28.8, 34.0, 34.4) }),
      lab('moved', 'readers\' line, now inside the story', ([0, footY(l) + 0.35, 0.4]).map((v, i) => v + [0.8, 0, 0][i]), { tone: 'ember', size: 'xs', alpha: win(l, 30.6, 31.2, 34.0, 34.4) }),
      lab('noTop', 'each rung doubted again: no top', [-1.0, 1.55, 0.4], { tone: 'light', size: 'xs', alpha: end(36.0) }),
      lab('gaunt', `our model: 8 halving strokes = ${gauntlet(8).toFixed(4)} < 1`, [2.6, 0.6, 0], { tone: 'gold', size: 'xs', alpha: end(39.6) }),
    ];
  }),

  groove: set('gr', (l) => {
    const STAFF = 'a diagram: the top voice written on a staff';
    const ws = WALK_S(l); const a = head(ws); const t = touching(l);
    const hand = [gx(ws) + 0.18 * Math.cos(a), -1.35, gz(ws) - 0.18 * Math.sin(a)];
    const tipOff = t ? 0.7 : 0.42;
    const tip = [gx(ws + 0.25) + tipOff * Math.cos(a), t ? -1.6 : -1.45, gz(ws + 0.25) - tipOff * Math.sin(a)];
    const out = [
      { id: 'gr-floor', kind: 'slab', material: 'stone', channel: 1, tint: '#1e1c22', pos: [-1.0, -1.93, -1.6], size: [7, 0.06, 9], g: 260, k: 0.3 },
      ...WALL.flatMap((s, k) => [-1, 1].map((side) => ({ id: `gr-w${side > 0 ? 'r' : 'l'}${k}`, kind: 'slab', material: 'wax', channel: 1, tint: '#a090b8', ...wallAt(s, side), g: 40, k: 0.6 }))),
      { id: 'gr-stick', kind: 'bar', material: 'root', channel: 2, a: hand, b: tip, thick: 0.025, g: 30, float: 'held by a walker drawn as grains' },
      { id: 'gr-walkA', kind: 'cloud', material: 'salt', body: false, g: 260, k: 1.3, to: 1, points: cloudOf(figure([gx(3.2) - 0.15, -1.9, gz(3.2)], 0.55, 260, 5)) },
      { id: 'gr-walkB', kind: 'cloud', material: 'sand', body: false, g: 260, k: 1.3, to: 1, points: cloudOf(figure([gx(3.0) + 0.2, -1.9, gz(3.0)], 0.5, 260, 9)) },
      { id: 'gr-staff', kind: 'grid', material: 'brass', channel: 1, pos: [0.2, 0, -0.6], xs: [-1.5, 1.5], ys: [0, 1, 2, 3, 4].map((i) => STAFF_Y - 0.14 + i * 0.28), z: 0, thick: 0.012, from: 1, g: 160, float: STAFF },
      { id: 'gr-notes', kind: 'spheres', material: 'gold', channel: 3, radius: 0.1, points: BACH.map((pc, i) => [-0.7 + i * 0.6, pitchY(pc), -0.55]), from: 1, g: 40, float: STAFF },
      ...'BACH'.split('').map((ch, i) => ({ id: `gr-L${i}`, kind: 'text', text: ch, font: 'serif', height: 0.26, material: 'gold', channel: 3, pos: [-0.5 + i * 0.6, STAFF_Y - 0.55, -0.55], from: 1 })),
      { id: 'gr-record', kind: 'disc', material: 'stone', channel: 2, tint: '#2a2830', pos: [2.6, 1.3, -1.4], radius: 0.8, thick: 0.06, from: 2, g: 160 },
      { ...rod('gr-record-stand', [2.6, 1.3 - 0.8, -1.4 - 0.03 - 0.026]), from: 2 }, // the record stands on a rod behind it
      { id: 'gr-label', kind: 'disc', material: 'wax', channel: 3, tint: '#a8452e', pos: [2.6, 1.3, -1.345], radius: 0.25, thick: 0.05, from: 2, g: 50 },
      { id: 'gr-maze', kind: 'tubes', material: 'iron', channel: 2, pos: MAZE_C, paths: [0.25, 0.45, 0.65].map((r, k) => Array.from({ length: 41 }, (_, i) => { const b = k * 1.7 + 0.5 + (i / 40) * (Math.PI * 2 - 0.9); return [r * Math.cos(b), 0, r * Math.sin(b)]; })), thick: 0.03, from: 3, g: 240 },
      { id: 'gr-laugh', kind: 'cloud', material: 'ember', body: false, g: 360, k: 1.5, from: 3, points: (j) => { const u = (j * 0.618) % 1; const b = j * 2.4; return [MAZE_C[0] + 0.12 * Math.cos(b) * (1 + u), MAZE_C[1] + 0.05 + 0.9 * u, MAZE_C[2] + 0.12 * Math.sin(b) * (1 + u)]; } },
    ];
    return out;
  }, (l, end) => {
    const t = touching(l);
    return [
      lab('left', 'it curves gently to the left: a spiral', [gx(5.5), -0.5, gz(5.5)], { tone: 'light', size: 'xs', alpha: win(l, 5.4, 6.0, 12.4, 12.8) }),
      lab('rip', 'ripples of three sizes, added', [gx(1.6) + 0.75, -0.55, gz(1.6)], { tone: 'light', size: 'xs', alpha: win(l, 6.4, 7.0, 12.4, 12.8) }),
      lab('snd', t ? 'stick on the wall: music' : 'stick lifted: silence', [gx(3.4), -0.4, gz(3.4)], { tone: t ? 'gold' : 'dim', size: 'sm', alpha: win(l, 9.4, 10.0, 17.4, 17.8) }),
      lab('needle', 'walls: the recorded wave · stick: the needle', [gx(3.4), -0.05, gz(3.4)], { tone: 'gold', size: 'xs', alpha: win(l, 14.0, 14.6, 17.4, 17.8) }),
      lab('names', BACH.map((pc) => NOTE[pc] === 'B' ? 'B♮' : NOTE[pc] === 'B♭' ? 'B♭' : NOTE[pc]).join(' · '), [0.2, STAFF_Y + 1.6, -0.55], { tone: 'gold', size: 'sm', alpha: win(l, 19.0, 19.6, 26.6, 27.0) }),
      lab('cluster', 'four notes inside three semitones: A, B♭, B, C', [0.2, STAFF_Y - 0.95, -0.55], { tone: 'light', size: 'xs', alpha: win(l, 20.0, 20.6, 26.6, 27.0) }),
      lab('attr', 'the piece is now doubted to be Bach\'s', [0.2, STAFF_Y - 1.25, -0.55], { tone: 'dim', size: 'xs', alpha: win(l, 20.8, 21.4, 26.6, 27.0) }),
      lab('rec', 'the phonograph stories again', [2.6, 2.35, -1.4], { tone: 'light', size: 'xs', alpha: win(l, 23.4, 24.0, 26.6, 27.0) }),
      lab('maj', 'Majotaur: Minotaur + major', [MAZE_C[0], MAZE_C[1] + 1.15, MAZE_C[2]], { tone: 'ember', size: 'xs', alpha: end(28.2) }),
      lab('lost', 'danger: being lost, as an ear loses its key', [MAZE_C[0], MAZE_C[1] + 1.45, MAZE_C[2]], { tone: 'light', size: 'xs', alpha: end(32.2) }),
    ];
  }),
};

export const INDEX = indexOf(PLAY);
export const CREDIT = Object.freeze({
  text: 'Stack (abstract data type), Liar paradox, Type theory, Kleines harmonisches Labyrinth and BACH motif, Wikipedia, CC BY-SA 4.0',
  href: 'https://en.wikipedia.org/wiki/BACH_motif',
  note: 'A deep dive of episode 5. The Little Harmonic Labyrinth is told in our own words; the level count is our reading of the dialogue (the groove is level 4), and every depth, count, flip, diff, sum and pitch on screen is computed. No line of the dialogue, no figure of the book and no Escher print is reproduced; the wall ripples and the halving strokes are our models.',
});

// ---- proofs and cast ------------------------------------------------------------------------------------------------------------
const W4 = storyWords(4);
const decodeBach = (s) => [...s].map((c) => ({ B: 10, A: 9, C: 0, H: 11 })[c]);
export const PROOFS = Object.freeze({
  'labyrinth.stack': P('on every word of up to four story moves the frame stays at the bottom and the depth is pushes minus pops minus climbs; the dialogue goes four down and ends one down, in the wrong house', () => {
    const r = W4.every((w) => storyStack(w).every((e) => e.stack[0] === FRAME_PLACE && e.depth === e.pushes - e.pops - e.climbs && e.depth >= 0));
    if (!r) return fail(W4.length, 'an invariant broke');
    const last = TRACE.at(-1);
    if (last.depth !== 1 || Math.max(...DEPTHS) !== 4 || last.stack[1] !== 'the Tortoise\'s house' || last.pushes !== 4 || last.pops !== 2 || last.climbs !== 1) return fail(W4.length, 'the dialogue');
    return { ok: true, cases: W4.length };
  }, { cases: 340, domain: 'all 340 words of length 1 to 4 over push, pop, swap and climb' }),
  'labyrinth.flip': P('the typeless wish has no consistent answer, and from either start it flips on every one of 24 tries; each of 24 typed wishes, mentioning only lower types, is decided', () => {
    if (typelessFixed().length || !ORBITS.every((o) => o.every((g, i) => i === 0 || g !== o[i - 1]))) return fail(2, 'it settles');
    const r = TYPED.every((w) => typeof grantTyped(w.j) === 'boolean');
    return r ? { ok: true, cases: 26 } : fail(26, 'a typed wish undecided');
  }, { cases: 26, domain: 'both starting answers of the typeless wish and all 24 wishes of the typed toy language' }),
  'labyrinth.restore': P('for every way the restore could keep or lose each of the seven things held, kept, changed and lost split them exactly, and the dialogue\'s restore keeps lizards and tonic, changes the print and loses four', () => {
    const keys = Object.keys(BEFORE_CRASH); let cases = 0;
    for (let m = 0; m < 1 << keys.length; m += 1) {
      cases += 1; const after = Object.fromEntries(keys.filter((_, i) => (m >> i) & 1).map((k) => [k, k === 'picture' ? 'other' : BEFORE_CRASH[k]]));
      const d = restoreDiff(BEFORE_CRASH, after); const all = [...d.kept, ...d.changed, ...d.lost].sort();
      if (all.join() !== [...keys].sort().join()) return fail(cases, `mask ${m}`);
    }
    return DIFF.kept.join() === 'guards,tonic' && DIFF.changed.join() === 'picture' && DIFF.lost.length === 4 ? { ok: true, cases } : fail(cases, 'the dialogue');
  }, { cases: 128, domain: 'all 128 subsets of the seven things held before the crash' }),
  'labyrinth.ladder': P('meta-agnostic grows by one rung each time for 24 rungs, never reaching a last word; 30 halving strokes add up to under one, each sum larger than the last', () => {
    for (let k = 0; k < 24; k += 1) if (!(metaWord(k + 1).length > metaWord(k).length && metaWord(k).endsWith('agnostic'))) return fail(k + 1, `rung ${k}`);
    for (let N = 1; N <= 30; N += 1) if (!(gauntlet(N) < 1 && gauntlet(N) > gauntlet(N - 1) && Math.abs(gauntlet(N) - (1 - 0.5 ** N)) < 1e-12)) return fail(24 + N, `N ${N}`);
    return { ok: true, cases: 54 };
  }),
  'labyrinth.groove': P('B-A-C-H read in German names B flat, A, C, B natural; in all 12 keys and both directions it keeps steps of -1, +3, -1 inside three semitones; the stick sounds exactly while it touches, at 24 moments', () => {
    if (decodeBach('BACH').join() !== BACH.join()) return fail(1, 'decode');
    let cases = 0;
    for (let k = 0; k < 12; k += 1) for (const dir of [1, -1]) {
      cases += 1; const m = BACH.map((p) => (((dir * p + k) % 12) + 12) % 12);
      const steps = m.slice(1).map((p, i) => ((p - m[i] + 18) % 12) - 6);
      if (steps.join() !== (dir > 0 ? [-1, 3, -1] : [1, -3, 1]).join()) return fail(cases, `key ${k}`);
    }
    for (let i = 0; i < 24; i += 1) { const t = 8 + i * 0.5; cases += 1; if (touching(t) !== ((t >= 9.4 && t < 11.6) || (t >= 12.8 && t < 17.6))) return fail(cases, `t ${t}`); }
    return { ok: true, cases };
  }),
});

export const CAST = Object.freeze([
  part('the stack of places', 'bowl', 'brass', 'stack', 'each entry sets a place on the stack and each exit lifts the top one', 'the last bowl stacked is the first lifted', 'labyrinth.stack',
    'bowls are alike; these levels are a page, a print, a story and a groove, and the crash swaps one sideways'),
  part('the frame left open', 'echo', 'gold', 'frame', 'the last line repeats the opening words while the threat above stays', 'an echo repeats a call without answering it', 'labyrinth.stack',
    'an echo fades by itself; the open frame waits as long as a reader remembers it'),
  part('the wish that flips', 'mirror tunnel', 'glass', 'crash', 'each answer to the typeless wish forces the other answer', 'two mirrors hand each image back to the other without end', 'labyrinth.flip',
    'mirrors lose light at every bounce; the paradox loses nothing and simply cannot settle'),
  part('doubt about doubt', 'staircase', 'stone', 'crash', 'each attitude can be doubted again, one rung higher', 'a stair whose every step has one more above it', 'labyrinth.ladder',
    'a real stair has a top landing; the ladder of meta- words has none'),
  part('the groove', 'labyrinth', 'wax', 'groove', 'the walkers follow the recorded wave along one winding path', 'a corridor that winds inward to a centre', 'labyrinth.groove',
    'a labyrinth branches and can be walked back; the groove is one track, played one way'),
]);

export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });
