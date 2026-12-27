/**
 * Episode 12, deep dive 9: "The gateless gate: words against the world" (plan s3.dv9; docs/rebuild/geb-study/phase3/
 * ch09.md, clusters A to D). The plan was made for a Zen station that has no episode; it is hosted here, branching from
 * "Two readings", because the chapter's Zen half asks what words and systems can and cannot hold.
 *   fork    a brass tuning fork struck by a harp of twenty thread strings: only those with a partial at its pitch sing
 *           (a driven, damped response, computed); a fork at another pitch moves none. A stone gate with no door carries
 *           koan, comment and verse: three tiers.
 *   scroll  one scroll, one ink: the tier tags slide off, because no line quotes another (an exact parser of nested
 *           quotation gives all three level 0, against twenty quotations that nest); a buffalo passes, its tail stays.
 *   staff   an iron blade cuts a stream that closes behind it; a staff named and unnamed; thirty pebbles sorted by any
 *           two words fall into at most four heaps, so distinct things merge (all ten two-word vocabularies checked).
 *   lamp    lamps that shine one way: each new lamp lights the last one's foot and leaves its own dark (1 to 20 lamps);
 *           a vase kicked over, a snowflake melting into air, a wheel of M-mode, I-mode and Un-mode.
 * Built with the shared kit (js/cinema/dive-kit.js) and episode 1's piece helpers. Koans are retold, never quoted.
 */
import { withModels } from '../dive-kit.js';
import { makeDive, P, part, indexOf, fail } from '../dive-kit.js';
import { HARP, response, sounding, levelOf, WORDS, THINGS, classesUnder, sconceRow, darkFeet } from '../../core/geb/zen-cinema.js';
import { at, lab, set, board, cloud, trail, flame, win, every } from './ep01-parts.js';
import { drop, phonedPlay } from './ep12-stand-e.js';

const FLOOR = -1.9;
// ---- the numbers ------------------------------------------------------------------------------------------------------
const FORK = 440; const OTHER = 452;
const SING = sounding(HARP, FORK); const SING2 = sounding(HARP, OTHER);
const nest = (k) => { let s = 'snow is white'; for (let i = 0; i < k; i += 1) s = `«${s}» ${['is true', 'is a sentence', 'has three words', 'is quoted'][i % 4]}`; return s; };
const NESTED = Array.from({ length: 20 }, (_, k) => ({ s: nest(k % 5), want: k % 5 }));
const SCROLL = ['a blind left down; two monks raise it', 'one did well, one did not: who gained?', 'the open sky is not Zen'];
const PAIRS = []; for (let a = 0; a < 5; a += 1) for (let b = a + 1; b < 5; b += 1) PAIRS.push([a, b]);
const HEAPS = classesUnder([0, 1]); const BIG = Math.max(...[...HEAPS.values()].map((v) => v.length));

// ---- scene 1: the fork and the gate -------------------------------------------------------------------------------------
const HX = (k) => -0.4 + k * 0.2;
const strike = (l) => (l < 3 ? 0 : l < 11 ? FORK : OTHER);
function fork(l) {
  const f = strike(l); const amp = (l < 3 ? 0 : Math.exp(-0.15 * ((l - 3) % 8))) * 0.06; const w = Math.sin(l * 40) * amp;
  return [
    { kind: 'slab', material: 'stone', channel: 1, pos: [0, FLOOR - 0.15, 0], size: [8.4, 0.3, 2.6], g: 240 },
    // the fork: two tines and a stem
    { id: 'fork-tuning-tineL', kind: 'bar', material: 'brass', channel: 2, a: [-2.9 - w, -0.2, 0.3], b: [-2.9 - w, 1.3, 0.3], thick: 0.06, g: 50, to: 1 },
    { id: 'fork-tuning-tineR', kind: 'bar', material: 'brass', channel: 2, a: [-2.5 + w, -0.2, 0.3], b: [-2.5 + w, 1.3, 0.3], thick: 0.06, g: 50, to: 1 },
    { id: 'fork-tuning-bridge', kind: 'bar', material: 'brass', channel: 2, a: [-2.9, -0.2, 0.3], b: [-2.5, -0.2, 0.3], thick: 0.06, g: 30, to: 1 },
    { id: 'fork-tuning-stem', kind: 'bar', material: 'brass', channel: 2, a: [-2.7, -0.2, 0.3], b: [-2.7, -1.4, 0.3], thick: 0.06, g: 40, to: 1 },
    // the harp: a brass frame and twenty thread strings, shorter for higher pitch
    { id: 'fork-harp-frame', kind: 'bar', material: 'brass', channel: 1, a: [HX(0) - 0.2, FLOOR + 0.06, 0], b: [HX(19) + 0.2, FLOOR + 0.06, 0], thick: 0.06, g: 60, to: 1 },
    { id: 'fork-harp-strings', kind: 'tubes', material: 'thread', channel: 2, g: 500, to: 1, thick: 0.014, paths: HARP.map((hz, k) => {
      const top = FLOOR + 0.06 + 3.4 * (220 / hz); const a = f ? response(hz, f) * 0.12 * Math.sin(l * 30 + k) : 0;
      return Array.from({ length: 7 }, (_, i) => { const u = i / 6; return [HX(k) + a * Math.sin(Math.PI * u), FLOOR + 0.06 + (top - FLOOR - 0.06) * u, 0]; }); }) },
    // the gate without a door and its three tiers
    { kind: 'bar', material: 'stone', channel: 1, a: [-1.6, FLOOR, 0], b: [-1.6, 1.0, 0], thick: 0.22, g: 120, from: 1 },
    { kind: 'bar', material: 'stone', channel: 1, a: [1.6, FLOOR, 0], b: [1.6, 1.0, 0], thick: 0.22, g: 120, from: 1 },
    { kind: 'slab', material: 'stone', channel: 1, pos: [0, 1.25, 0], size: [3.9, 0.4, 0.5], g: 160, from: 1 },
    ...board([0, 0.35, 0], ['verse'], { h: 0.26, mat: 'iron', ink: 'gold', pad: 0.3, g: 80, from: 1 }),
    ...board([0, -0.35, 0], ['comment'], { h: 0.26, mat: 'iron', ink: 'gold', pad: 0.3, g: 80, from: 1 }),
    ...board([0, -1.05, 0], ['koan'], { h: 0.26, mat: 'iron', ink: 'gold', pad: 0.3, g: 80, from: 1 }),
    // what holds them: a thin pin under the fork's stem; two thin hangers behind the tiers, from the lintel to the floor
    drop('fork-tuning-pin', [-2.7, -1.4, 0.3], { channel: 2, to: 1 }),
    ...[-0.45, 0.45].map((x, k) => drop(`fork-gate-hanger${k}`, [x, 1.05, -0.098], { channel: 1, from: 1 })),
  ];
}

// ---- scene 2: one scroll, one ink --------------------------------------------------------------------------------------------
function scroll(l) {
  const pass = Math.min(1, Math.max(0, (l - 15) / 6)); const fadeWords = Math.min(1, Math.max(0, (l - 22) / 3));
  return [
    { id: 'scroll-hang-sheet', kind: 'slab', material: 'chalk', channel: 1, pos: [0, 0.6, 0], size: [6.6, 2.0, 0.08], g: 300, to: 1 },
    { id: 'scroll-hang-rollT', kind: 'bar', material: 'root', channel: 1, a: [-3.4, 1.65, 0], b: [3.4, 1.65, 0], thick: 0.08, g: 60, to: 1 },
    { id: 'scroll-hang-rollB', kind: 'bar', material: 'root', channel: 1, a: [-3.4, -0.45, 0], b: [3.4, -0.45, 0], thick: 0.08, g: 60, to: 1 },
    ...SCROLL.map((t, i) => ({ kind: 'text', text: t, pos: [0, 1.15 - i * 0.55, 0.16], height: 0.24, font: 'mono', material: 'stone', channel: 3, to: 1 })),
    // a window, a buffalo of shadow passing, its tail left behind; words that say words have no power
    { kind: 'tubes', straight: true, material: 'iron', channel: 1, paths: [[[-1.6, -0.8, -0.2], [1.6, -0.8, -0.2], [1.6, 1.6, -0.2], [-1.6, 1.6, -0.2], [-1.6, -0.8, -0.2]], [[0, -0.8, -0.2], [0, 1.6, -0.2]], [[-1.6, 0.4, -0.2], [1.6, 0.4, -0.2]]], thick: 0.05, g: 200, from: 1 },
    { kind: 'cloud', material: 'ash', body: false, g: 900, k: 1.2, from: 1, points: (j, n) => { const u = (j * 0.618034) % 1; const v = (j * 0.7548777) % 1; const tail = j < n * 0.12;
      return tail ? [-1.95 + u * 0.35, 0.35 + v * 0.12, 0] : [-1.4 + u * 2.6, -0.3 + v * 1.1 * (0.4 + 0.6 * Math.sin(Math.PI * u)), 0]; } },
    { id: 'power', kind: 'text', text: 'words have no power', pos: [0, -1.45, 0.4], height: 0.32, font: 'serif', material: 'chalk', channel: 3, alpha: 1 - fadeWords, grains: false, from: 1 },
    { kind: 'slab', material: 'stone', channel: 1, pos: [0, FLOOR - 0.15, 0], size: [8.4, 0.3, 2.6], g: 200, from: 1, alpha: pass > 0 ? 1 : 1 },
    // what holds them: two thin posts behind the scroll's rollers, two thin legs under the window
    ...[-3.36, 3.36].map((x, k) => drop(`scroll-hang-post${k}`, [x, 1.73, -0.106], { channel: 1, to: 1 })),
    ...[-1.6, 1.6].map((x, k) => drop(`scroll-window-leg${k}`, [x, -0.85, -0.2], { channel: 1, from: 1 })),
  ];
}

// ---- scene 3: blade, staff and pebbles ---------------------------------------------------------------------------------------
const PEB = THINGS.map((t, i) => ({ t, i }));
const PEB_Y = FLOOR + 0.09; // pebbles rest on the floor (radius 0.09)
const heapOf = (t) => ((t >> 0) & 1) * 2 + ((t >> 1) & 1);
function staff(l) {
  const cut = Math.min(1, Math.max(0, (l - 2) / 3)); const sink = Math.min(1, Math.max(0, (l - 8) / 3)); const sort = Math.min(1, Math.max(0, (l - 13) / 3));
  const seen = [0, 0, 0, 0];
  const pebbles = PEB.map(({ t, i }) => { const h = heapOf(t); const k = seen[h]++; const a = [-3.2 + (i % 10) * 0.32, PEB_Y, 0.6 + Math.floor(i / 10) * 0.3]; const b = [-3.0 + h * 1.0 + (k % 3) * 0.22, PEB_Y + Math.floor(k / 3) * 0.2, 0.9];
    return a.map((x, d) => x + (b[d] - x) * sort); });
  return [
    { kind: 'slab', material: 'stone', channel: 1, pos: [0, FLOOR - 0.15, 0], size: [8.4, 0.3, 2.6], g: 220, to: 1 },
    { kind: 'water', material: 'water', channel: 2, pos: [-1.8, FLOOR + 0.05, -0.4], radius: 1.3, ripples: 3, g: 300, to: 1 },
    { id: 'staff-blade-iron', kind: 'bar', material: 'iron', channel: 2, a: [-3.4 + 3.2 * cut, 0.2, -0.4], b: [-2.8 + 3.2 * cut, -1.75, -0.4], thick: 0.04, g: 60, to: 1 },
    trail('light', [[-3.1, FLOOR + 0.1, -0.4], [-3.1 + 2.6 * cut, FLOOR + 0.1, -0.4]], { g: 120, to: 1 }),
    // the staff, and its name that sinks
    { id: 'staff-staff-wood', kind: 'bar', material: 'root', channel: 2, a: [2.6, -1.5, 0], b: [2.6, 1.3, 0], thick: 0.07, g: 80, to: 1 },
    { id: 'name', kind: 'text', text: 'staff', pos: [2.6, 1.7 - 2.6 * sink, 0.3], height: 0.4, font: 'serif', material: 'gold', channel: 3, grains: false, alpha: 1 - 0.7 * sink, to: 1 },
    { id: 'pebbles', kind: 'spheres', material: 'stone', channel: 2, points: pebbles, radius: 0.09, g: 300, to: 1 },
    // three laps round a house, and the word that appears in the dust
    { kind: 'slab', material: 'stone', channel: 1, pos: [0, -1.3, 0], size: [1.4, 1.0, 1.0], g: 160, from: 1 },
    { kind: 'slab', material: 'wax', channel: 1, pos: [0, -0.6, 0], size: [1.7, 0.3, 1.3], tint: '#7a3a22', g: 100, from: 1 },
    trail('sand', Array.from({ length: 40 }, (_, i) => { const a = (i / 39) * Math.PI * 6; const r = 1.3 + 0.08 * Math.sin(i); return [r * Math.cos(a) * 1.2, FLOOR + 0.03, r * Math.sin(a) * 0.8]; }), { g: 700, from: 1 }),
    { kind: 'text', text: 'the word', pos: [0, FLOOR + 0.06, 1.55], height: 0.36, font: 'serif', material: 'chalk', channel: 3, rot: [-Math.PI / 2.4, 0, 0], from: 1 },
    // what holds them: a thin pin under the moving blade's edge and one under the staff
    drop('staff-blade-pin', [-2.8 + 3.2 * cut, -1.75, -0.4], { channel: 2, to: 1 }),
    drop('staff-staff-pin', [2.6, -1.5, 0], { channel: 2, to: 1 }),
  ];
}

// ---- scene 4: the lamps --------------------------------------------------------------------------------------------------------
const LAMPS = sconceRow(5, { gap: 1.25, reach: 1.9, foot: 0.3 });
const LX = (x) => -2.6 + x;
function lamp(l) {
  const n = Math.max(1, Math.min(5, 1 + Math.floor((l - 2) / 2.6))); const row = LAMPS.slice(0, n); const dark = darkFeet(row);
  const turn = l * 0.3;
  return [
    { kind: 'slab', material: 'stone', channel: 1, pos: [0, FLOOR - 0.15, 0], size: [8.4, 0.3, 2.6], g: 220 },
    { id: 'lamps', kind: 'bowl', material: 'brass', channel: 2, pos: [LX(LAMPS[0].x), -0.3, 0], radius: 0.28, depth: 0.14, g: 60, to: 1 },
    ...LAMPS.slice(1).map((m, k) => ({ id: `lamp${k + 1}`, kind: 'bowl', material: 'brass', channel: 2, pos: [LX(m.x), -0.3, 0], radius: 0.28, depth: 0.14, alpha: k + 1 < n ? 1 : 0, g: 60, to: 1 })),
    ...LAMPS.map((m) => ({ kind: 'bar', material: 'brass', channel: 2, a: [LX(m.x), -0.4, 0], b: [LX(m.x), FLOOR, 0], thick: 0.03, g: 20, to: 1 })),
    ...LAMPS.map((m) => flame([LX(m.x), -0.25, 0], { g: 90, h: 0.4, to: 1 })),
    ...LAMPS.map((m) => cloud('light', [LX(m.x) - (m.reach + m.foot) / 2, FLOOR + 0.04, 0.3], [m.reach - m.foot, 0.02, 0.8], { g: 160, k: 1.1, to: 1 })),
    ...row.map((m, k) => ({ id: `foot${k}`, kind: 'disc', material: 'stone', channel: 1, pos: [LX(m.x), FLOOR + 0.02, 0.34], radius: 0.3, thick: 0.03, rot: [Math.PI / 2, 0, 0], tint: dark.includes(k) ? '#050505' : '#d8b860', g: 40, to: 1 })),
    // the Un-mode: a vase kicked over, a snowflake into air, a wheel of three modes
    { kind: 'slab', material: 'glass', channel: 2, pos: [-2.4, -1.45, 0.2], size: [0.5, 0.9, 0.5], rot: [0, 0, Math.min(1.4, Math.max(0, (l - 15) * 1.2))], g: 120, from: 1 },
    cloud('snow', [0, 0.4, 0], [1.6, 1.2, 0.8], { g: 400, k: 0.9, from: 1 }),
    { kind: 'gear', material: 'brass', channel: 2, pos: [2.4, 0.0, 0], radius: 1.0, teeth: 12, angle: turn, thick: 0.15, g: 260, from: 1 },
    ...['M-mode', 'I-mode', 'Un-mode'].map((t, k) => ({ kind: 'text', text: t, pos: [2.4, 0.55 - k * 0.45, 0.25], height: 0.24, material: k === 2 ? 'gold' : 'chalk', channel: 3, from: 1 })),
    // what holds it: a thin axle post behind the wheel
    drop('lamp-gear-axle', [2.4, 0.0, -0.099], { channel: 2, from: 1 }),
  ];
}

// what a phone shows at each caption: [arrives at, look, span] (js/core/cinema/phone.js; ep07-stand.js phonedPlay)
const FRAMES = Object.freeze({
  fork: [[0, [0.2, 0.3, 0], 7.4], [16.2, [0, 0, 0], 4.6]],
  scroll: [[0, [0.3, 0.6, 0], 7.4], [16.2, [0, 0.1, 0], 4.6]],
  staff: [[0, [-0.4, -0.3, 0], 7.4], [21.2, [0, -1.2, 0.4], 4.8]],
  lamp: [[0, [0, -0.6, 0], 7.0], [16.0, [0.3, -0.4, 0], 7.0]],
});

export const PLAY = Object.freeze(phonedPlay({
  id: 'ep12d9',
  title: 'The gateless gate: words against the world',
  scenes: [
    {
      id: 'fork', dur: 28, title: 'A trigger, not a message',
      beats: [
        { at: 0.5, say: 'Zen seems a swamp of nonsense to the author, and also lucid.' },
        { at: 4.8, say: `A koan is a trigger: a ${FORK} fork wakes ${SING.length} of ${HARP.length} strings.` },
        { at: 10.2, say: `At ${OTHER}, the same blow moves none. The receiver decides.` },
        { at: 14.6, say: 'Mumon, No-gate, gathered forty-eight koans, each with a comment and a verse.' },
        { at: 19.6, say: 'Three tiers, like object language, metalanguage and above.' },
        { at: 23.8, say: 'A barrier with no gate: impassable, or no barrier at all.' },
      ],
      camera: [at(1, [-1.0, 0.2, 8.6], [-1.2, -0.2, 0], 7.6), at(14, [0, 0.3, 8.8], [-0.4, -0.2, 0], 7.6), at(28, [0, 0.4, 9.2], [0, -0.2, 0], 7.8)],
      shots: [{ at: 0.3, dur: 2.2, lift: 0.5, stagger: 0.4 }, { at: 14.0, dur: 1.8, lift: 0.4, stagger: 0.3 }],
    },
    {
      id: 'scroll', dur: 28, title: 'One scroll, one ink',
      beats: [
        { at: 0.5, say: 'Hogen\'s blind: two monks raise it; one did well, one did not.' },
        { at: 5.0, say: 'Mumon comments in the same riddling voice. The tiers do not separate.' },
        { at: 9.8, say: 'A metalanguage normally explains. Here the tags slide off the lines.' },
        { at: 14.6, say: 'Goso\'s buffalo passes a window; only its tail cannot follow.' },
        { at: 19.6, say: 'Nansen\'s verse: words cannot open a mind. It says so in words.' },
        { at: 24.4, say: 'Self-undermining, not a liar\'s paradox.' },
      ],
      camera: [at(1, [0, 0.8, 8.8], [0, 0.4, 0], 7.6), at(14, [0.2, 0.6, 8.8], [0, 0.1, 0], 7.6), at(28, [0, 0.4, 9.2], [0, -0.2, 0], 7.8)],
      shots: [{ at: 0.3, dur: 2.2, lift: 0.5, stagger: 0.4 }, { at: 14.0, dur: 1.8, lift: 0.4, stagger: 0.3 }],
    },
    {
      id: 'staff', dur: 30, title: 'Words cut the world',
      beats: [
        { at: 0.5, say: 'Dualism is cutting the world into categories, already in perception.' },
        { at: 5.0, say: 'Name the staff, and you miss what it is; refuse, and deny a fact.' },
        { at: 10.4, say: `Sort thirty things with two words: at most four heaps, one holding ${BIG}.` },
        { at: 15.4, say: 'Words give some truths, never all: like an incomplete formal system.' },
        { at: 20.4, say: 'Run round the house three times without thinking of the word.' },
        { at: 25.2, say: 'The instruction plants the word it forbids.' },
      ],
      camera: [at(1, [0, 0.6, 8.8], [0, -0.6, 0], 7.8), at(15, [0, 0.8, 8.6], [-0.4, -0.8, 0.3], 7.8), at(19, [0, 2.6, 7.2], [0, -1.4, 0], 6.8), at(30, [0, 3.0, 7.0], [0, -1.6, 0], 6.8)],
      shots: [{ at: 0.3, dur: 2.2, lift: 0.5, stagger: 0.4 }, { at: 19.4, dur: 1.8, lift: 0.4, stagger: 0.3 }],
    },
    {
      id: 'lamp', dur: 30, title: 'The lamp\'s own foot',
      beats: [
        { at: 0.5, say: 'A lamp lights the room, never the floor under its own base.' },
        { at: 5.0, say: 'A second lamp lights the first one\'s foot, and leaves its own.' },
        { at: 10.2, say: 'Zen cannot be its own metasystem; neither can any system.' },
        { at: 15.0, say: 'Isan kicks the water vase over and walks out: the Un-mode.' },
        { at: 20.0, say: 'A snowflake melts into clear air, gone as a thing, kept as water.' },
        { at: 24.8, say: 'M-mode follows rules, I-mode steps back; Un-mode is neither.' },
      ],
      camera: [at(1, [0, 0.4, 8.8], [0, -0.7, 0], 7.8), at(14, [0, 0.5, 8.8], [0, -0.6, 0], 7.8), at(30, [0, 0.6, 9.2], [0, -0.4, 0], 8.0)],
      shots: [{ at: 0.3, dur: 2.2, lift: 0.5, stagger: 0.4 }, { at: 14.2, dur: 1.8, lift: 0.4, stagger: 0.3 }],
    },
  ],
}, FRAMES));

const SETS = {
  fork: set('fork', fork, (l, end) => [
    lab('hz', strike(l) ? `fork ${strike(l)} Hz · singing: ${(strike(l) === FORK ? SING : SING2).map((x) => `${Math.round(x)} Hz`).join(', ') || 'none'}` : 'twenty strings, 220 to 659 Hz', [-1.2, 2.2, 0], { tone: 'gold', size: 'sm', alpha: win(l, 1, 1.8, 13.4, 13.8) }),
    lab('brk', 'resonance has a formula; Zen denies any recipe', [-1.2, -2.3, 1.0], { tone: 'dim', size: 'xs', alpha: win(l, 6, 6.8, 13.4, 13.8) }),
    lab('dates', 'Mumon 1183–1260 · Fibonacci about 1170 to the 1240s', [0, 2.0, 0], { tone: 'light', size: 'sm', alpha: win(l, 15.4, 16.2) * end(0) }),
  ]),
  scroll: set('scroll', scroll, (l, end) => {
    const slip = Math.min(1, Math.max(0, (l - 9.8) / 2));
    return [
      ...['object', 'meta', 'meta-meta'].map((t, i) => lab(`tag${i}`, t, [3.6 + slip * 0.9, 1.15 - i * 0.55 - slip * 1.4, 0.2], { tone: 'ember', size: 'sm', alpha: win(l, 5.2, 6.0, 12.6, 13.4) })),
      lab('parse', `parser: ${SCROLL.map(levelOf).join(', ')} · twenty nested quotations: levels 0 to 4`, [0, 2.2, 0], { tone: 'gold', size: 'xs', alpha: win(l, 10.4, 11.2, 13.4, 13.8) }),
      lab('brk', 'good commentary is clearer than its text; this one is not, on purpose', [0, -2.3, 1.0], { tone: 'dim', size: 'xs', alpha: end(24.6) }),
    ];
  }),
  staff: set('staff', staff, (l, end) => [
    lab('heaps', `heaps by "hard" and "long": ${[...HEAPS.values()].map((v) => v.length).join(' · ')}`, [-1.5, -0.6, 0.9], { tone: 'gold', size: 'sm', alpha: win(l, 14, 14.8, 18.8, 19.2) }),
    lab('all', `all ${PAIRS.length} two-word vocabularies merge distinct things`, [0, 2.1, 0], { tone: 'light', size: 'sm', alpha: win(l, 15.6, 16.4, 18.8, 19.2) }),
    lab('brk', 'a word misses facts by coarseness; a formal system misses truths for a provable reason', [0, 2.3, 0], { tone: 'dim', size: 'xs', alpha: end(25.4) }),
  ]),
  lamp: set('lamp', lamp, (l, end) => {
    const n = Math.max(1, Math.min(5, 1 + Math.floor((l - 2) / 2.6)));
    return [
      lab('n', `${n} lamp${n > 1 ? 's' : ''}: dark foot under lamp ${darkFeet(LAMPS.slice(0, n)).map((k) => k + 1).join(', ')} only`, [0, 1.1, 0], { tone: 'gold', size: 'sm', alpha: win(l, 1, 1.8, 13.4, 13.8) }),
      lab('brk', 'each new light keeps its own dark ring: an image of regress, not a proof', [0, -2.3, 1.0], { tone: 'dim', size: 'xs', alpha: win(l, 10.4, 11.2, 13.4, 13.8) }),
      lab('rock', 'rock, tree, clam: masters of the Un-mode', [0, -2.3, 1.0], { tone: 'light', size: 'xs', alpha: end(20.4) }),
    ];
  }),
};

// ---- cast and proofs ------------------------------------------------------------------------------------------------------------
export const ANCHORS = Object.freeze({ domain: 'The gateless hall', anchors: Object.freeze([
  Object.freeze({ noun: 'tuning fork', shares: 'sets going only what is already tuned to it' }),
  Object.freeze({ noun: 'gate', shares: 'a frame of stone with three tiers and no door' }),
  Object.freeze({ noun: 'parchment', shares: 'one sheet in one ink for text and comment' }),
  Object.freeze({ noun: 'blade', shares: 'cuts a stream along a line that closes again' }),
  Object.freeze({ noun: 'pebble', shares: 'distinct stones swept into a few heaps by name' }),
  Object.freeze({ noun: 'lantern', shares: 'lights everything except the floor beneath itself' }),
]) });
export const CAST = Object.freeze([
  part('a koan as trigger', 'tuning fork', 'brass', 'fork', 'a trigger releases what the receiver already holds', 'a fork that sets only matching strings singing', 'zen.fork',
    'resonance follows a formula; Zen denies any recipe for which koan opens which mind'),
  part('Mumon\'s three tiers', 'gate', 'stone', 'fork', 'koan, comment and verse as object, meta and meta-meta', 'a doorless stone gate carrying three tiers', 'zen.levels',
    'the upper tiers explain nothing, as no real metalanguage would fail to'),
  part('commentary in the same voice', 'parchment', 'chalk', 'scroll', 'a metalanguage that does not rise above its object', 'one scroll, one ink, tags that slide off', 'zen.levels',
    'good commentary is clearer than its text; this one is not, on purpose'),
  part('words cut the world', 'blade', 'iron', 'staff', 'every word names a category and draws a line', 'an iron blade through running water', 'zen.words',
    'perceptual categories persist and shape what is seen; a cut in water closes'),
  part('a vocabulary merges things', 'pebble', 'stone', 'staff', 'two words split thirty things into at most four classes', 'thirty pebbles swept into four heaps', 'zen.words',
    'incompleteness of words is the author\'s comparison, not a theorem about words'),
  part('no system is its own metasystem', 'lantern', 'brass', 'lamp', 'each larger system lights the last one\'s blind spot and keeps its own', 'lamps that each light the last foot and leave their own dark', 'zen.lamps',
    'a second lamp really fixes a shadow; each larger system brings a new blind spot'),
]);

export const PROOFS = Object.freeze({
  'zen.fork': P('for 20 strings, a fork at 440 Hz sets singing exactly those with a partial (1 to 4 times the pitch) within half a percent of 440, and a fork at 452 Hz sets none singing', () => every(HARP, (hz) => {
    const near = [1, 2, 3, 4].some((n) => Math.abs(n * hz - FORK) / FORK < 0.005);
    return (SING.includes(hz) === near && !SING2.includes(hz)) || `${hz}`;
  })),
  'zen.levels': P('the parser gives each of twenty quotations nested 0 to 4 deep exactly its depth, and gives the three lines of the scroll level 0: no tier quotes another', () => {
    let cases = 0;
    for (const { s, want } of NESTED) { cases += 1; if (levelOf(s) !== want) return fail(cases, s); }
    for (const t of SCROLL) { cases += 1; if (levelOf(t) !== 0) return fail(cases, t); }
    return { ok: true, cases };
  }),
  'zen.words': P('for every one- and two-word vocabulary of the five words, thirty distinct things fall into at most four classes and some class holds distinct things', () => every([...WORDS.map((_, k) => [k]), ...PAIRS], (v) => {
    const c = classesUnder(v); return (c.size <= 2 ** v.length && [...c.values()].some((x) => x.length > 1) && [...c.values()].reduce((a, x) => a + x.length, 0) === 30) || 'classes';
  }), { cases: 15, domain: 'all 5 one-word and 10 two-word vocabularies of the five words' }),
  'zen.lamps': P('for rows of 1 to 20 lamps that shine one way, the floor under exactly one lamp, the newest, is dark', () => every(Array.from({ length: 20 }, (_, k) => k + 1), (n) => (darkFeet(sconceRow(n)).join() === String(n - 1)) || 'dark'), { cases: 20, domain: 'rows of 1 to 20 lamps' }),
});

export const INDEX = indexOf(PLAY);
export const CREDIT = Object.freeze({
  text: 'The Gateless Barrier; Wumen Huikai; Sympathetic resonance; Fibonacci, Wikipedia, CC BY-SA 4.0',
  href: 'https://en.wikipedia.org/wiki/Wumen_Huikai',
  note: 'A deep dive planned for a Zen station that has no episode, hosted on episode 12 and branching from "Two readings". Koans are retold, never quoted; the fork, scroll, pebbles and lamps are our own models; every resonance, level, heap and dark foot is computed.',
});

const filmOf = ({ glyph, n } = {}) => makeDive({ glyph, n, play: PLAY, sets: SETS, credit: CREDIT, index: INDEX });

// Our own models, said in the frame by the kit's model badge (docs/rebuild/geb-study/phase4/audit.md, section 7).
export const MODELS = Object.freeze({
  fork: "our model, not from the koans",
  scroll: "our model, not from the koans",
  staff: "our model, not from the koans",
  lamp: "our model, not from the koans",
});
export const makeEpisode = (o) => withModels(filmOf(o), MODELS);
