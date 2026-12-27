/**
 * Episode 1, deep dive 3: "The flag that cannot be" (plan s1.dv7; the Three-Part Invention, docs/rebuild/geb-study/phase3/
 * dl-three-part-invention.md, retold in our words between Figure and Ground's world: no line of the dialogue is used).
 * It branches from the coda.
 *   flag      a silk flag on a pole at the end of a runway, a thin ring cut out of it; a chalk 0 flickers over the ring and
 *             fades while the hole stays; a one-sided ribbon beside it (half twists 0 to 20: one side exactly when odd).
 *   essences  chalk words on a stone wall swell into capitals and shrink back; the plain purpose: to run a race.
 *   koan      flag, wind, mind, and nothing; the names of Zeno's Theorems crumble to their initials MIII and MU, and a
 *             small forge fuses III into U (rule III, checked on every M-string up to six letters after the M).
 *   series    sand poured in halves and in tenths into two glasses: partial sums exact to 30 terms, below 1 and below 100/9.
 * Built with the shared kit (js/cinema/dive-kit.js) and episode 1's parts (ep01-parts.js).
 */
import { makeDive, P, part, indexOf, fail } from '../dive-kit.js';
import { miu } from '../../core/geb/index.js';
import { strip, initials, halves, tenths } from '../../core/geb/miu-dives-cinema.js';
import { at, lab, set, board, tiles, cloud, trail, flame, win, every } from './ep01-parts.js';
import { phonedAt } from '../books/cmrb/episodes/c04-parts.js';

// ---- standing pieces --------------------------------------------------------------------------------------------------------
const FLOOR_Y = -1.9;
/** A board (ep01-parts) with its own ids: `${id}-face` and `${id}-line${i}`. */
const named = (id, pieces) => { let k = 0; return pieces.map((p) => ({ ...p, id: p.kind === 'text' ? `${id}-line${k++}` : `${id}-face` })); };
/** Two wooden legs behind a board, from its middle down to the floor, splayed back as an easel's: what holds a hanging board up. */
function legs(id, face, { floorY = FLOOR_Y, spread = 0.36, rake = 0.22 } = {}) {
  const { pos, size } = face; const back = pos[2] - size[2] / 2 - 0.035; const t = {};
  for (const k of ['from', 'to', 'alpha']) if (face[k] !== undefined) t[k] = face[k];
  return [-1, 1].map((k) => ({ id: `${id}-leg${k < 0 ? 'L' : 'R'}`, kind: 'bar', material: 'wood', channel: 1, a: [pos[0] + k * size[0] * spread, pos[1], back], b: [pos[0] + k * size[0] * (spread + 0.05), floorY, back - rake], thick: 0.035, g: 16, ...t }));
}
/** A board standing on an easel's legs. */
const easel = (id, pos, lines, o = {}) => { const b = named(id, board(pos, lines, o)); return [...b, ...legs(id, b[0], o)]; };
/** Camera keys with a phone frame per caption ([[t, look, span], ...]), the frame arriving when its subject has appeared. */
const cam = (keys, frames) => phonedAt(keys, frames);

// ---- the numbers ------------------------------------------------------------------------------------------------------
const ODD_ONE = Array.from({ length: 21 }, (_, h) => h).every((h) => (strip(h).sides === 1) === (h % 2 === 1));
const PHRASES = Object.freeze(['Motion Is Inherently Impossible', 'Motion Unexists', 'the flag moves', 'the wind moves', 'the mind moves',
  'nothing moves', 'Beauty', 'Purpose of Life', 'a thin ring', 'ten rods ahead', 'halfway there', 'the sixth patriarch', 'a dusty runway',
  'favourite number', 'a passing breeze', 'Great Idea', 'an impossible flag', 'the starting signal', 'one more rod', 'Zeno of Elea']);
const MIU_NAMES = PHRASES.filter((p) => /^M[IU]*$/.test(initials(p)));
const M_STRINGS = (() => { const out = ['M']; for (let k = 1; k <= 6; k += 1) for (let b = 0; b < 2 ** k; b += 1) out.push(`M${Array.from({ length: k }, (_, i) => ((b >> i) & 1 ? 'U' : 'I')).join('')}`); return out; })();
const frac = ([n, d], digits = 4) => Number((n * 10n ** BigInt(digits)) / d) / 10 ** digits;

// ---- scene 1: the flag --------------------------------------------------------------------------------------------------
const RING = [-0.35, 1.25]; const R_IN = 0.46; const R_OUT = 0.6;
const FLAG = (() => {
  const x0 = -1.95; const x1 = 1.25; const rows = 19; const out = [];
  const z = (x, y) => 0.18 * Math.sin((x - x0) * 2.1 + y * 0.6) * ((x - x0) / (x1 - x0));
  for (let r = 0; r < rows; r += 1) {
    const y = 0.35 + (r / (rows - 1)) * 1.8; let seg = [];
    for (let i = 0; i <= 64; i += 1) {
      const x = x0 + ((x1 - x0) * i) / 64; const d = Math.hypot(x - RING[0], y - RING[1]);
      if (d > R_IN && d < R_OUT) { if (seg.length > 1) out.push(seg); seg = []; } else seg.push([x, y, z(x, y)]);
    }
    if (seg.length > 1) out.push(seg);
  }
  return out;
})();
const MOBIUS = Array.from({ length: 49 }, (_, k) => { const a = (k / 48) * Math.PI * 2; return [2.1 + 0.75 * Math.cos(a), -1.36 + 0.35 * Math.sin(a), 0.5 + 0.75 * Math.sin(a) * 0.6]; }); // the ribbon stands on its edge in the sand
function flag(l) {
  const glyph = 0.5 + 0.5 * Math.cos(((l - 6) / 2.4) * Math.PI);
  return [
    { id: 'flag-floor', kind: 'slab', material: 'stone', channel: 1, pos: [0, -2.05, -1], size: [7.4, 0.3, 4.5], g: 260 },
    cloud('sand', [0, -1.8, 0.2], [6.5, 0.15, 3.5], { g: 500, k: 0.5 }),
    // the silk is tied to its pole: one object
    { id: 'flag-banner-pole', kind: 'bar', material: 'stone', channel: 1, a: [-2.0, -1.9, 0], b: [-2.0, 2.45, 0], thick: 0.07, g: 80 },
    { id: 'flag-banner-cloth', kind: 'tubes', material: 'thread', channel: 2, paths: FLAG, thick: 0.06, g: 800 },
    cloud('light', [RING[0], RING[1], -0.7], [1.6, 1.6, 0.1], { g: 260, k: 0.8 }),
    { kind: 'text', text: '0', pos: [RING[0], RING[1] - 0.02, 0.32], height: 1.5, font: 'serif', material: 'chalk', channel: 3, alpha: l < 22 ? glyph : 0 },
    { id: 'flag-ribbon', kind: 'band', material: 'thread', channel: 2, path: MOBIUS, width: 0.34, twist: 1, closed: true, g: 300, from: 1 },
  ];
}

// ---- scene 2: capital essences ----------------------------------------------------------------------------------------------
function essences() {
  return [
    { id: 'essences-wall', kind: 'slab', material: 'stone', channel: 1, pos: [0, 0.2, -0.6], size: [6.4, 4.6, 0.3], g: 400 },
    { id: 'essences-floor', kind: 'slab', material: 'stone', channel: 1, pos: [0, -2.05, 0], size: [6.8, 0.3, 2.4], g: 200 },
    { kind: 'text', text: 'beauty', pos: [0, 1.4, -0.35], height: 0.4, font: 'serif', material: 'chalk', channel: 3, to: 1 },
    { kind: 'text', text: 'the purpose of life', pos: [0, 0.3, -0.35], height: 0.4, font: 'serif', material: 'chalk', channel: 3, to: 1 },
    { kind: 'text', text: 'BEAUTY', pos: [0, 1.4, 0.4], height: 0.8, font: 'serif', material: 'gold', channel: 3, from: 1, to: 2 },
    { id: 'essences-ledge-top', kind: 'slab', material: 'stone', channel: 1, pos: [0, 0.75, 0.125], size: [3.6, 0.18, 1.15], g: 80, from: 1, to: 2 }, // ledges jut from the wall
    { kind: 'text', text: 'The Purpose of Life', pos: [0, 0.15, 0.4], height: 0.48, font: 'serif', material: 'gold', channel: 3, from: 1, to: 2 },
    { id: 'essences-ledge-low', kind: 'slab', material: 'stone', channel: 1, pos: [0, -0.35, 0.125], size: [5.6, 0.18, 1.15], g: 80, from: 1, to: 2 },
    { kind: 'text', text: 'to run a footrace', pos: [0, 0.5, -0.35], height: 0.4, font: 'serif', material: 'chalk', channel: 3, from: 2 },
    ...easel('essences-note', [0, -1.1, 0.1], ['Theorem: argued, true or false', 'theorem: produced by rules'], { h: 0.26, ink: 'gold', pad: 0.4, g: 200, from: 2 }),
  ];
}

// ---- scene 3: the koan and the hidden derivation ----------------------------------------------------------------------------
function koan(l) {
  const wall = { id: 'koan-wall', kind: 'slab', material: 'stone', channel: 1, pos: [0, 0.4, -0.6], size: [6.4, 4.8, 0.3], g: 400 };
  const floor = { id: 'koan-floor', kind: 'slab', material: 'stone', channel: 1, pos: [0, -2.05, 0], size: [6.8, 0.3, 2.4], g: 200 };
  // an iron grate jutting from the wall, two arms and two rails: the tiles rest on it and the forge burns below
  const grate = (from) => [
    ...[-1.3, 1.3].map((x, i) => ({ id: `koan-grate-arm${i}`, kind: 'bar', material: 'iron', channel: 1, a: [x, -0.37, -0.45], b: [x, -0.37, 0.36], thick: 0.03, g: 20, from })),
    ...[0.15, 0.25].map((z, i) => ({ id: `koan-grate-rail${i}`, kind: 'bar', material: 'iron', channel: 1, a: [-1.36, -0.34, z], b: [1.36, -0.34, z], thick: 0.03, g: 20, from })),
  ];
  return [
    wall, floor,
    ...['the flag moves', 'the wind moves', 'the mind moves'].map((t, i) => ({ kind: 'text', text: t, pos: [0, 1.9 - i * 0.7, -0.35], height: 0.4, font: 'serif', material: 'chalk', channel: 3, to: 2 })),
    { kind: 'text', text: 'nothing moves', pos: [0, -0.35, -0.3], height: 0.5, font: 'serif', material: 'gold', channel: 3, from: 1, to: 2 },
    { kind: 'text', text: 'Motion Is Inherently Impossible', pos: [0, 1.8, -0.35], height: 0.3, font: 'serif', material: 'chalk', channel: 3, from: 2, to: 3 },
    { kind: 'text', text: 'Motion Unexists', pos: [0, 1.1, -0.35], height: 0.3, font: 'serif', material: 'chalk', channel: 3, from: 2, to: 3 },
    cloud('ash', [0, 1.45, -0.2], [4.6, 1.2, 0.3], { g: 400, from: 3, k: 0.5 }),
    ...grate(3),
    ...tiles([0, 0.0, 0.2], 'MIII', { size: 0.62, from: 3, to: 4 }).map((p, i) => ({ ...p, id: `koan-miii-tile${i}` })),
    flame([0.33, -0.7, 0.3], { g: 360, h: 0.6, w: 0.5, from: 3, to: 4 }),
    ...tiles([0, 0.0, 0.2], 'MU', { size: 0.62, from: 4 }).map((p, i) => ({ ...p, id: `koan-mu-tile${i}` })),
    ...easel('koan-note', [0, -1.2, 0.2], ['MIII: 3 I, a multiple of 3', 'so MIII is no theorem'], { h: 0.26, ink: 'gold', pad: 0.4, g: 200, from: 4, alpha: win(l, 26, 27) }),
  ];
}

// ---- scene 4: two glasses of sand -------------------------------------------------------------------------------------------
const GLASS_H = 2.6; const BASE = -1.85;
const sums = (n) => ({ a: frac(halves(n), 6), b: frac(tenths(n), 6) });
function glasses(k) {
  // k: terms poured so far (shot index + 1)
  const { a, b } = sums(k); const la = (a / 1) * GLASS_H; const lb = (b / (100 / 9)) * GLASS_H;
  const vessel = (x) => [
    { kind: 'slab', material: 'glass', channel: 2, pos: [x, BASE + GLASS_H / 2 + 0.1, 0], size: [1.3, GLASS_H + 0.4, 1.0], g: 260 },
    { kind: 'bar', material: 'chalk', channel: 2, a: [x - 0.72, BASE + GLASS_H, 0.52], b: [x + 0.72, BASE + GLASS_H, 0.52], thick: 0.025, g: 40 },
  ];
  return [
    { id: 'series-floor', kind: 'slab', material: 'stone', channel: 1, pos: [0, -2.05, 0], size: [6.2, 0.3, 2.4], g: 200 },
    ...vessel(-1.3), ...vessel(1.3),
    cloud('sand', [-1.3, BASE + la / 2, 0], [1.1, la, 0.8], { g: 300 + Math.round(1500 * a), k: 0.8 }),
    cloud('sand', [1.3, BASE + lb / 2, 0], [1.1, lb, 0.8], { g: 300 + Math.round(1500 * (b / 11.2)), seed: 7, k: 0.8 }),
    trail('sand', [[-1.3, 2.4, 0], [-1.3, BASE + la, 0]], { g: 80, k: 0.8 }),
    trail('sand', [[1.3, 2.4, 0], [1.3, BASE + lb, 0]], { g: 80, k: 0.8 }),
  ];
}
function series(l) {
  const k = Math.max(1, Math.min(5, 1 + Math.floor((l - 0.3) / 4.4)));
  return [
    ...glasses(k).map((p) => (p.kind === 'cloud' ? p : p)),
    ...board([-1.3, BASE + GLASS_H + 0.42, 0.62], ['1'], { h: 0.3, ink: 'gold', pad: 0.2, g: 40, w: 0.7 }),
    ...board([1.3, BASE + GLASS_H + 0.42, 0.62], ['100/9'], { h: 0.3, ink: 'gold', pad: 0.2, g: 60 }),
  ];
}
// The kit derives grains per shot from the layout at rest; give each shot its own terms.
const SERIES_SHOTS = [0.3, 4.7, 9.1, 13.5, 17.9];

export const PLAY = Object.freeze({
  id: 'ep01d3',
  title: 'The flag that cannot be',
  scenes: [
    {
      id: 'flag', dur: 34, title: 'A ring cut from silk',
      beats: [
        { at: 0.5, say: 'A silk flag at the end of a runway, a thin ring cut out.' },
        { at: 5.0, say: 'The Tortoise reads the ring as zero, a numeral not yet invented.' },
        { at: 9.6, say: 'So, says Achilles, the flag is impossible. The Tortoise agrees.' },
        { at: 14.0, say: 'But a ring is a shape; zero is a ring read by convention.' },
        { at: 18.6, say: 'The cloth needs no numeral. Only its reading is out of time.' },
        { at: 22.8, say: 'The hole is sky, defined entirely by the cloth around it.' },
        { at: 27.0, say: 'A one-sided ribbon breaks front and back; a hole, thing and surround.' },
        { at: 31.0, say: 'When the wind lifts, the hole waves: its edge goes with the cloth.' },
      ],
      camera: cam([at(1, [0.2, 0.1, 9.0], [0, 0.6, 0], 6.8), at(20, [-0.4, 0.4, 8.4], [-0.3, 1.0, 0], 6.4), at(34, [0.6, 0.2, 9.0], [0.3, 0.4, 0], 7.0)], [[0, [-0.4, 0.5, 0], 4.6], [27.0, [0.3, 0.0, 0.2], 6.0]]),
      shots: [{ at: 0.3, dur: 2.6, lift: 0.6, stagger: 0.4 }, { at: 26.4, dur: 1.4, lift: 0.3 }],
    },
    {
      id: 'essences', dur: 24, title: 'Capitals',
      beats: [
        { at: 0.5, say: 'The Tortoise has no time for Beauty, a Capitalized Essence.' },
        { at: 5.0, say: 'A capital letter swells a word into a seeming object.' },
        { at: 9.6, say: 'The Purpose of Life? He has never wondered about it.' },
        { at: 13.6, say: 'Plainly: Zeno invented them, to run a footrace.' },
        { at: 17.4, say: 'Chapter I keeps the habit: Theorem argued, theorem merely produced.' },
      ],
      camera: cam([at(1, [0, 0.2, 8.6], [0, 0.4, 0], 6.8), at(24, [0, 0.0, 8.8], [0, 0.2, 0], 6.8)], [[0, [0, 0.4, 0], 6.2]]),
      shots: [{ at: 0.3, dur: 2.2, lift: 0.5, stagger: 0.4 }, { at: 4.6, dur: 1.6, lift: 0.4 }, { at: 13.2, dur: 1.6, lift: 0.4 }],
    },
    {
      id: 'koan', dur: 34, title: 'Flag, wind, mind, nothing',
      beats: [
        { at: 0.5, say: 'Two monks argue: the flag moves; no, the wind moves.' },
        { at: 4.8, say: 'A patriarch: the mind moves. In the true story, Huineng, not Zeno.' },
        { at: 9.4, say: 'Zeno passes and offers a fourth answer: nothing moves at all.' },
        { at: 13.8, say: 'His Theorem: Motion Is Inherently Impossible. Then: Motion Unexists.' },
        { at: 18.4, say: 'Keep only the initials: MIII and MU.' },
        { at: 22.0, say: 'Rule III fuses three I into one U: a legal step.' },
        { at: 26.4, say: 'But MIII has three I, a multiple of three: no theorem.' },
        { at: 30.6, say: 'A valid step, and a useless proof.' },
      ],
      camera: cam([at(1, [0, 0.4, 8.8], [0, 0.6, 0], 6.8), at(18, [0, 0.2, 7.6], [0, 0.2, 0], 6.2), at(34, [0, 0.0, 8.6], [0, -0.1, 0], 6.8)], [[0, [0, 0.8, 0], 5.0], [13.8, [0, 0.9, 0], 6.4], [18.4, [0, -0.3, 0.2], 4.8], [26.4, [0.2, -0.6, 0.2], 5.8]]),
      shots: [{ at: 0.3, dur: 2.2, lift: 0.5, stagger: 0.4 }, { at: 9.0, dur: 1.2, lift: 0.3 }, { at: 13.4, dur: 1.6, lift: 0.4 }, { at: 18.0, dur: 1.6, lift: 0.6, stagger: 0.3 }, { at: 22.4, dur: 1.4, lift: 0.4 }],
    },
    {
      id: 'series', dur: 30, title: 'Halves and tenths',
      beats: [
        { at: 0.5, say: 'Zeno\'s tale: the Tortoise starts ten rods ahead, a tenth as fast.' },
        { at: 5.0, say: 'Ten rods, then one, then a tenth: Achilles never quite arrives.' },
        { at: 9.4, say: 'Yet the sum is a hundred ninths, about eleven point one rods.' },
        { at: 13.8, say: 'The dichotomy: half the way, then half the rest, and on.' },
        { at: 18.2, say: 'Halves sum to one; after n pours, 1 over 2 to the n remains.' },
        { at: 22.6, say: 'One Great Idea: a finite task cut into infinitely many.' },
        { at: 26.6, say: 'The sums are finite; whether endless tasks finish is still argued.' },
      ],
      camera: cam([at(1, [0, 0.4, 8.6], [0, 0.2, 0], 6.4), at(30, [0, 0.6, 9.0], [0, 0.3, 0], 6.6)], [[0, [0, 0, 0.3], 5.0]]),
      shots: SERIES_SHOTS.map((t) => ({ at: t, dur: 1.4, lift: 0.2, stagger: 0.2 })),
    },
  ],
});

const SETS = {
  flag: set('flag', flag, (l, end) => [
    lab('hist', 'Zeno: 5th century BC · a zero digit: 7th to 9th century AD', [0, -2.5, 0.8], { tone: 'light', size: 'sm', alpha: win(l, 5.4, 6.2, 13.6, 14.2) }),
    lab('mob', 'half twists 0 to 20: one side exactly when odd', [2.1, 0.0, 0.5], { tone: 'gold', size: 'sm', alpha: end(27.4) }),
    lab('brk', 'form without meaning; whether its beauty needs its impossibility stays open', [0, 2.75, 0], { tone: 'dim', alpha: win(l, 18.8, 19.6, 26.0, 26.6) }),
  ]),
  essences: set('essences', essences, (l, end) => [
    lab('brk', 'capitals are a joke of spelling; they settle nothing about abstractions', [0, 2.65, 0], { tone: 'dim', alpha: end(17.8) }),
  ]),
  koan: set('koan', koan, (l, end) => [
    lab('r3', 'rule III: III → U', [1.9, -0.6, 0.4], { tone: 'gold', alpha: win(l, 22.6, 23.4, 33, 34) }),
    lab('brk', 'the letters obey a rule; Zeno\'s logic follows from none', [0, 2.45, 0], { tone: 'dim', alpha: win(l, 30.8, 31.6) }),
  ]),
  series: set('series', series, (l) => {
    const k = Math.max(1, Math.min(5, 1 + Math.floor((l - 0.3) / 4.4))); const [hn, hd] = halves(k); const t = frac(tenths(k), 5);
    return [
      lab('a', `${k} halves: ${hn}/${hd}`, [-1.3, -2.35, 0.9], { tone: 'gold', alpha: win(l, 1.6, 2.2) }),
      lab('b', `${k} terms: ${t}`, [1.3, -2.35, 0.9], { tone: 'gold', alpha: win(l, 1.6, 2.2) }),
      lab('n30', 'after 30 pours: 1 − 1/2³⁰ and 11.11…1, both still short', [0, 2.55, 0], { tone: 'light', size: 'sm', alpha: win(l, 22.8, 23.6, 26.2, 26.8) }),
      lab('brk', 'the sum, not whether endless acts can be done', [0, 2.55, 0], { tone: 'dim', alpha: win(l, 26.8, 27.6) }),
    ];
  }),
};

// ---- cast and proofs ------------------------------------------------------------------------------------------------------
export const ANCHORS = Object.freeze({ domain: 'The runway', anchors: Object.freeze([
  Object.freeze({ noun: 'cloth', shares: 'a woven sheet whose holes move wherever it moves' }),
  Object.freeze({ noun: 'ribbon', shares: 'a strip that a half twist leaves with a single side' }),
  Object.freeze({ noun: 'chalk', shares: 'marks on stone that can be written large or small' }),
  Object.freeze({ noun: 'hourglass', shares: 'sand poured into glass toward a mark it nears' }),
]) });
export const CAST = Object.freeze([
  part('form without its meaning', 'cloth', 'thread', 'flag', 'a ring is a shape; zero is that shape read by convention', 'a silk flag with a ring cut out, a chalk 0 that fades', 'tpi.strip',
    'when the glyph fades the hole remains; whether its beauty needs its impossibility the picture cannot say'),
  part('one-sided surfaces', 'ribbon', 'thread', 'flag', 'a surface whose front and back are one', 'a ribbon joined after a half twist', 'tpi.strip',
    'a ribbon has thickness; the mathematical strip has none'),
  part('capitalized essences', 'chalk', 'chalk', 'essences', 'a capital turns a word into a seeming object', 'chalk words that swell into carved capitals', 'tpi.initials',
    'capitals are a joke of spelling; they do not show whether abstractions exist'),
  part('initials as a string', 'granite', 'stone', 'koan', 'the initials of Zeno\'s two names are MIU strings', 'stone tiles left when the chalk names crumble', 'tpi.rule3',
    'the letters obey rule III, but Zeno\'s argument follows from no rule'),
  part('rule III', 'forge', 'fire', 'koan', 'three I fused into one U', 'a small flame that welds three tiles into one', 'tpi.rule3',
    'a forge melts any amount; the rule takes exactly three I in a row'),
  part('a convergent series', 'hourglass', 'glass', 'series', 'infinitely many terms with a finite sum', 'sand poured in halves and tenths toward a mark', 'tpi.series',
    'the glasses show the sum, not whether infinitely many acts can be completed'),
]);
export const PROOFS = Object.freeze({
  'tpi.strip': P('walking once round a strip with h half twists, for h = 0 to 20: one side and one edge exactly when h is odd', () => every(Array.from({ length: 21 }, (_, h) => h), (h) => {
    const s = strip(h); return ((s.sides === 1) === (h % 2 === 1) && s.sides === s.edges) || `h = ${h}`;
  }), { cases: 21, domain: 'strips of 0 to 20 half twists' }),
  'tpi.initials': P('of 20 phrases from the dialogue, exactly two have initials that are MIU strings: MIII and MU', () => {
    const ok = MIU_NAMES.length === 2 && initials(MIU_NAMES[0]) === 'MIII' && initials(MIU_NAMES[1]) === 'MU';
    return ok ? { ok: true, cases: PHRASES.length } : fail(PHRASES.length, MIU_NAMES.join(', '));
  }, { cases: 20, domain: 'the 20 listed phrases' }),
  'tpi.rule3': P('rule III on every M-string with 0 to 6 letters after the M gives one result per run of three I, each three letters shorter by two; MIII gives MU, and MIII is no theorem', () => {
    const r = every(M_STRINGS, (s) => { const runs = [...s].filter((_, i) => s.slice(i, i + 3) === 'III').length; const out = miu.apply(s, 3);
      return (out.length === runs && out.every((m) => m.result.length === s.length - 2)) || 'runs'; });
    if (!r.ok) return r;
    return miu.apply('MIII', 3)[0]?.result === 'MU' && !miu.derivable('MIII') && ODD_ONE ? r : fail(r.cases, 'MIII');
  }, { cases: 127, domain: 'every string M followed by 0 to 6 letters I or U' }),
  'tpi.series': P('for n = 1 to 30, exactly: halves sum to 1 − 1/2^n, below 1; 10 + 1 + … sums below 100/9 with a gap of a ninth of the last term', () => {
    let cases = 0;
    for (let n = 1; n <= 30; n += 1) {
      const [a, da] = halves(n); cases += 1; if (da - a !== 1n || !(a < da)) return fail(cases, `halves ${n}`);
      const [b, db] = tenths(n); cases += 1; const gap = 100n * db - 9n * b; // 9·db·(100/9 − b/db)
      if (!(gap > 0n) || gap * 10n ** BigInt(n - 1) !== 10n * db) return fail(cases, `tenths ${n}`);
    }
    return { ok: true, cases };
  }),
});

export const INDEX = indexOf(PLAY);
export const CREDIT = Object.freeze({
  text: 'Zeno\'s paradoxes, Wikipedia, CC BY-SA 4.0',
  href: 'https://en.wikipedia.org/wiki/Zeno%27s_paradoxes',
  note: 'A deep dive of episode 1 (the Three-Part Invention, retold in our words). The flag, the glasses and the forge are our own pictures; dates from Wikipedia (0 (number); Huineng); every sum is computed exactly.',
});

export const makeEpisode = ({ glyph, n } = {}) => makeDive({ glyph, n, play: PLAY, sets: SETS, credit: CREDIT, index: INDEX });
