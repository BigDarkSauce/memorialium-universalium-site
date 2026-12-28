/**
 * Episode 3, deep dive 3: "The voice you do not hear" (plan s1.dv18, docs/rebuild/geb-study/coverage/s1.json; the Sonata
 * for Unaccompanied Achilles in our words, Figure on the telephone and Ground unheard). It branches from the negative. One
 * line of prints in snow implies a second walker: sharp where only one unheard line fits a reply, wavering where many do,
 * with a brass gauge of bits (our model of 12 possible lines and 24 replies). One brass string implies a bass that is never
 * played: of 625 chord lines three fit (our model). HEADACHE is HE + ADAC + HE, scanned against 200 words; ABRACADABRA holds
 * the core only backwards. A hand shadow is a bird, its gaps a hare; our own tiling uses every edge twice (all 38 checked);
 * a frame slides from picture to word, and the call's other pairs are sorted, planted or plain.
 */
import { span } from '../../core/cinema/timeline.js';
import { HIDDEN, REPLIES, FIT, fits, MELODY, ROOT, BASSES, allBasses, bassFits, barFits, WORDS, scanWords, tilingEdges, cellAt, creatureTone } from '../../core/geb/figure-dives-cinema.js';
import { makeDive, indexOf, part, P, fail, textWidth, FLOOR } from '../dive-kit.js';
import { set, lab, at, cloud, trail, flame } from './ep01-parts.js';
import { fillPoints, grainsOver, frame, tiling } from './ep03-parts.js';
import { phoned } from './ep03-play.js';

const up = (l, a, b) => span(l, a, b);
const down = (l, a, b) => 1 - span(l, a, b);

// ---- scene 1: snow ---------------------------------------------------------------------------------------------------
const SNOW_Y = -1.0; const STEP = 0.56; const X0 = -6.4;
const stepX = (i) => X0 + i * STEP;
const weave = (i) => 0.12 * Math.sin(i * 0.9) + 0.06 * Math.sin(i * 2.3);
const figZ = (i) => -0.45 + weave(i);
const grdZ = (i) => 0.5 - weave(i) * 0.6;
const ALT = (i, k) => [stepX(i) + 0.14 * Math.sin(k * 2.1 + i), grdZ(i) + [0, 0.32, -0.22, 0.5][k % 4] * (k ? 1 : 0)];
const SNOW_SHOTS = 4;
const PRINT_LEN = 0.24; const PRINT_WID = 0.1;
const reading = (l) => Math.min(23, Math.max(0, Math.floor((l - 4.0) / 1.2)));

// ---- scene 2: violin ----------------------------------------------------------------------------------------------------
const WIRE_Y = 0.0; const NX = (i) => -3.3 + i * 0.44;
const noteY = (m) => WIRE_Y + 0.25 + (m - 72) * 0.075;
const PLINTH_TOP = WIRE_Y - 1.47;
const bassY = (root) => WIRE_Y - 0.55 - (57 - root) * 0.06;
const SHOW_A = BASSES[0]; const SHOW_B = BASSES[2];

// ---- scene 3: word ------------------------------------------------------------------------------------------------------
const WORD_Z = 0.0; const LH = 0.62;
const SCAN = scanWords();

// ---- scene 4: hands -----------------------------------------------------------------------------------------------------
const WALL_Z = -1.0; const CELL = 0.7;
const ell = (x, y, cx, cy, rx, ry) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1;
const tri = (x, y, a, b, c) => { const s = (p, q, r) => (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]); const d1 = s(a, b, [x, y]); const d2 = s(b, c, [x, y]); const d3 = s(c, a, [x, y]); return !((d1 < 0 || d2 < 0 || d3 < 0) && (d1 > 0 || d2 > 0 || d3 > 0)); };
const inBird = (x, y) => ell(x, y, 0, 0.55, 0.95, 0.32) || ell(x, y, 1.05, 0.78, 0.3, 0.27) || tri(x, y, [1.3, 0.85], [1.75, 0.72], [1.3, 0.68])
  || tri(x, y, [-0.5, 0.6], [-1.9, 1.9], [0.35, 0.72]) || tri(x, y, [-0.2, 0.62], [0.3, 2.0], [0.6, 0.7]) || tri(x, y, [-0.8, 0.5], [-1.75, 0.15], [-1.7, 0.75]);
const inHare = (x, y) => ell(x, y, 0.25, -0.6, 0.1, 0.36) || ell(x, y, 0.48, -0.62, 0.1, 0.34) || ell(x, y, 0.3, -1.08, 0.3, 0.24) || ell(x, y, -0.35, -1.35, 0.58, 0.32) || ell(x, y, -0.95, -1.3, 0.13, 0.13);
const BIRD = fillPoints(inBird, [-2, 0, 2, 2.1], 900);
const HARE = fillPoints(inHare, [-1.2, -1.7, 0.7, -0.2], 700);
const GLOW = fillPoints((x, y) => ell(x, y, 0, 0.1, 2.5, 2.05) && !inBird(x, y) && !inHare(x, y), [-2.5, -2, 2.5, 2.2], 7200);
const EDGES = tilingEdges();

// ---- scene 5: pairs -----------------------------------------------------------------------------------------------------
const PAIRS = Object.freeze([
  { text: 'SPEAKER / LISTENER', planted: true, why: 'one heard, one inferred' },
  { text: 'FIDDLE / GUITAR', planted: false, why: 'lost with the unheard side' },
  { text: 'POSTURE / PUZZLES', planted: true, why: 'seemed to meditate, made puzzles' },
  { text: 'THE SNAIL', planted: false, why: 'a link of hearsay' },
  { text: 'FRAME / CORE', planted: true, why: 'HE ... HE around ADAC' },
]);
const linked = (p) => p.planted;
// the plaques' rows: far enough apart that each reason fits in the gap below its plaque, clear of both
const ROW = 0.74; const ROW_Y = (i) => 1.55 - i * ROW;

export const PLAY = Object.freeze(phoned({
  id: 'ep03d3',
  title: 'The voice you do not hear',
  scenes: [
    {
      id: 'snow', dur: 34, title: 'Prints of one walker',
      beats: [
        { at: 0.4, say: 'Figure on the telephone. Ground answers, but we never hear it.' },
        { at: 5.4, say: 'Each reply is a print. Where it swerves, someone answered.' },
        { at: 10.6, say: 'Where only one unheard line fits, the second print is sharp.' },
        { at: 15.8, say: 'Where many fit, the second print wavers among them.' },
        { at: 21.0, say: 'A bare yes fits all twelve lines: it tells us nothing.' },
        { at: 26.0, say: 'The brass gauge counts bits: how much each reply pins down.' },
        { at: 30.6, say: 'So this figure only fences its ground in; it does not fix it.', concept: 'figure and ground' },
      ],
      camera: [at(3, [-4.6, 4.2, 3.0], [-4.4, SNOW_Y, 0.1], 5.0), at(14, [-1.4, 4.3, 3.1], [-1.2, SNOW_Y, 0.1], 5.0), at(26, [2.4, 4.3, 3.1], [2.4, SNOW_Y, 0.1], 5.0), at(34, [0.6, 6.4, 6.2], [0.4, SNOW_Y, 0], 8.0)],
      shots: [{ at: 0.4, dur: 3.2, stagger: 0.8, lift: 0.4 }, { at: 9.0, dur: 1.6, lift: 0.3 }, { at: 16.2, dur: 1.6, lift: 0.3 }, { at: 23.4, dur: 1.6, lift: 0.3 }],
      phone: [[0, [-4.6, SNOW_Y, 0.1], 6.6], [10.6, [-2.4, SNOW_Y, 0.1], 6.6], [15.8, [0.2, SNOW_Y, 0.1], 6.6], [21.0, [2.6, SNOW_Y, 0.1], 6.6], [26.0, [4.4, SNOW_Y, 0.1], 6.6], [30.6, [0.2, SNOW_Y, 0.1], 14.6]],
    },
    {
      id: 'violin', dur: 30, title: 'One string, two voices',
      beats: [
        { at: 0.4, say: 'One brass string, one line of sixteen notes.' },
        { at: 5.2, say: 'Yet the ear hears a bass below it that is never played.' },
        { at: 10.4, say: 'Here is one bass that fits every bar of the line.' },
        { at: 15.4, say: 'And here is another. Both fit the very same notes.' },
        { at: 20.6, say: 'Of 625 chord lines, three fit. Style chooses, not the notes.' },
        { at: 25.6, say: 'No keyboard part was written: the accompaniment lives in the listener.' },
      ],
      camera: [at(3, [0, 0.5, 6.4], [0, -0.1, 0], 7.6), at(14, [0.8, 0.0, 6.2], [0.2, -0.3, 0], 7.6), at(30, [-0.6, 0.4, 6.6], [0, -0.2, 0], 7.8)],
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.6 }, { at: 10.2, dur: 1.8, lift: 0.4 }, { at: 15.2, dur: 1.8, lift: 0.4 }],
      phone: [[0, [0, -0.2, 0], 8.4]],
    },
    {
      id: 'word', dur: 30, title: 'One word, two puzzles',
      beats: [
        { at: 0.4, say: 'A puzzle: a word that begins with HE and ends with HE.' },
        { at: 5.6, say: 'HE itself: true to the letter, nearly cheating. Degenerate.' },
        { at: 11.0, say: 'HEADACHE: the frame is HE and HE, the core is ADAC.' },
        { at: 16.4, say: 'The other puzzle asks for A, D, A, C in a row: same word.' },
        { at: 21.6, say: 'ABRACADABRA holds them only backwards. A string has an order.' },
        { at: 26.6, say: 'Outside and inside: each puzzle is the other\'s ground.' },
      ],
      camera: [at(3, [0, 0.3, 6.2], [0, 0.2, 0], 5.2), at(14, [0.3, 0.2, 5.8], [0, 0.3, 0], 5.4), at(22, [0, -0.2, 6.4], [0, -0.1, 0], 5.8), at(30, [-0.3, 0.1, 6.2], [0, 0.0, 0], 5.6)],
      shots: [{ at: 0.4, dur: 2.4, stagger: 0.4, lift: 0.5 }, { at: 10.8, dur: 2.6, stagger: 0.5, lift: 0.5 }, { at: 21.4, dur: 2.2, stagger: 0.4, lift: 0.5 }],
      phone: [[0, [0, 0.05, 0], 6.4]],
    },
    {
      id: 'hands', dur: 30, title: 'Shadow and gap',
      beats: [
        { at: 0.4, say: 'Two hands before a lamp: their shadow on the wall is a bird.' },
        { at: 5.8, say: 'Watch the light between the fingers instead: it is a hare.' },
        { at: 11.0, say: 'But here the hands are real, and the gaps are only gaps.' },
        { at: 16.2, say: 'In a true tiling both colours are drawn with the same care.' },
        { at: 21.6, say: 'Every edge is one line used twice: one dark creature, one light.' },
        { at: 26.6, say: 'An outline alone cannot say whether it was meant for two.' },
      ],
      camera: [at(3, [0.6, 0.3, 6.0], [0, 0.1, WALL_Z], 6.4), at(12, [-0.4, 0.2, 5.8], [0, 0.0, WALL_Z], 6.4), at(20, [0, 0.2, 6.4], [0, 0.0, WALL_Z], 6.0), at(30, [0.5, 0.4, 6.2], [0, 0.0, WALL_Z], 6.0)],
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.5 }, { at: 5.6, dur: 1.4, lift: 0.3 }, { at: 10.8, dur: 1.4, lift: 0.3 }, { at: 16.0, dur: 3.0, stagger: 0.6, lift: 0.6 }],
      phone: [[0, [0, 0.1, WALL_Z], 5.8]],
    },
    {
      id: 'pairs', dur: 26, title: 'Planted or plain',
      beats: [
        { at: 0.4, say: 'One frame, inside and outside, slides from a picture to a word.' },
        { at: 5.8, say: 'A principle seen in a print carries to letters, then to music.' },
        { at: 11.2, say: 'The call hides more pairs. Which are planted, which are plain?' },
        { at: 16.6, say: 'A detail counts when it ties to the puzzle, the print or the music.' },
        { at: 21.8, say: 'Left: planted. Right: plain talk, or lost with the unheard voice.' },
      ],
      camera: [at(3, [0, 0.3, 6.6], [0, 0.1, 0], 6.6), at(10, [0.4, 0.2, 6.4], [0.4, 0.1, 0], 6.6), at(16, [0, 0.3, 7.0], [0, 0.1, 0], 7.0), at(26, [-0.3, 0.3, 7.0], [0, 0.1, 0], 7.0)],
      shots: [{ at: 0.4, dur: 2.8, stagger: 0.6, lift: 0.5 }, { at: 11.0, dur: 2.6, stagger: 0.5, lift: 0.5 }],
      phone: [[0, [0.15, 0.15, 0], 6.0], [11.2, [0, 0.1, 0], 5.6]],
    },
  ],
}));

const SETS = {
  snow: set('sw', (l) => {
    const out = [
      // a crust of snow on a bank of dark earth that reaches the floor
      { id: 'sw-snow', kind: 'slab', material: 'ice', channel: 1, tint: '#e6edf5', pos: [0, SNOW_Y - 0.05, 0.1], size: [14.2, 0.08, 2.6], g: 900 },
      { id: 'sw-bank', kind: 'slab', material: 'earth', channel: 1, tint: '#1c1a18', pos: [0, (FLOOR + SNOW_Y - 0.09) / 2, 0.1], size: [14.0, SNOW_Y - 0.09 - FLOOR, 2.4], g: 300 },
      cloud('snow', [0, SNOW_Y + 1.2, 0.2], [14, 2.6, 3.0], { g: 2600, k: 0.8 }),
      cloud('snow', [0, SNOW_Y + 0.03, 0.1], [14, 0.04, 2.5], { g: 2000, k: 0.5, seed: 77 }),
    ];
    const mark = (x, z, a, alpha, id, tint = '#3c475c') => ({ id, kind: 'slab', material: 'stone', channel: 2, tint, pos: [x, SNOW_Y - 0.005, z], size: [PRINT_LEN, 0.012, PRINT_WID], rot: [0, a, 0], g: 8, alpha });
    for (let i = 0; i < 24; i += 1) {
      out.push(mark(stepX(i), figZ(i), 0.25 * Math.cos(i * 0.9), 1, `swf${i}`));
      const n = FIT[i].n;
      if (n === 1) { out.push(mark(stepX(i), grdZ(i), -0.2, 1, `swg${i}`, '#6d86ad')); continue; }
      const m = Math.min(4, n); const on = Math.floor(l * 1.4 + i * 0.7) % m;
      for (let k = 0; k < m; k += 1) { const [x, z] = ALT(i, k); if (k === on) out.push(mark(x, z, 0.4 * Math.sin(k + i), 1, `swa${i}.${k}`, '#9fb2cf')); }
    }
    out.push({ id: 'sw-gauge-rods', kind: 'tubes', material: 'brass', channel: 2, paths: FIT.map((f, i) => [[stepX(i), SNOW_Y + 0.01, 1.25], [stepX(i), SNOW_Y + 0.02 + 0.16 * f.bits, 1.25]]), thick: 0.035, g: 300 });
    out.push({ id: 'sw-gauge-rail', kind: 'bar', material: 'brass', channel: 2, a: [stepX(0) - 0.2, SNOW_Y + 0.005, 1.25], b: [stepX(23) + 0.2, SNOW_Y + 0.005, 1.25], thick: 0.015, g: 60 });
    return out;
  }, (l, end) => {
    const i = reading(l); const f = FIT[i]; const a = up(l, 4.0, 4.6) * down(l, 32.4, 33.2);
    return [
      lab('say', `Figure: "${f.say}"`, [stepX(i), SNOW_Y + 0.15, -1.55], { tone: 'gold', size: 'sm', alpha: a }),
      lab('fit', `${f.n} of ${HIDDEN.length} unheard lines fit · ${f.bits.toFixed(1)} bits`, [stepX(i), SNOW_Y + 0.15, 1.75], { tone: f.n === 1 ? 'gold' : 'light', size: 'sm', alpha: a }),
      lab('model', 'our model: 12 possible lines', [-4.6, SNOW_Y, -2.75], { tone: 'dim', size: 'xs', alpha: up(l, 1.2, 1.8) * down(l, 9.0, 9.6) }),
      lab('model2', '(ask or tell, 3 topics, 2 moods)', [-4.6, SNOW_Y, -2.15], { tone: 'dim', size: 'xs', alpha: up(l, 1.2, 1.8) * down(l, 9.0, 9.6) }),
      lab('sum', `24 replies: ${FIT.filter((x) => x.n === 1).length} fix their line,`, [0.4, SNOW_Y + 0.3, -4.0], { tone: 'gold', size: 'sm', alpha: up(l, 30.8, 31.4) * end(0) }),
      lab('sum2', `${FIT.filter((x) => x.n === 12).length} fix nothing, the rest leave 2 to 6`, [0.4, SNOW_Y + 0.3, -2.8], { tone: 'gold', size: 'sm', alpha: up(l, 30.8, 31.4) * end(0) }),
    ];
  }),
  violin: set('vl', (l) => {
    const bead = MELODY.map((m, i) => [NX(i), noteY(m), 0]);
    const bassPath = (line) => line.flatMap((c, b) => [[NX(b * 4) - 0.16, bassY(ROOT[c]), 0], [NX(b * 4 + 3) + 0.16, bassY(ROOT[c]), 0]]);
    return [
      // a stone plinth on the floor; the string runs between two brass posts standing on it
      { id: 'vl-plinth', kind: 'slab', material: 'stone', channel: 1, tint: '#2a2420', pos: [0, (FLOOR + PLINTH_TOP) / 2, -0.4], size: [8.2, PLINTH_TOP - FLOOR, 1.4], g: 160 },
      { id: 'vl-string', kind: 'bar', material: 'brass', channel: 1, a: [-3.8, WIRE_Y, 0], b: [3.8, WIRE_Y, 0], thick: 0.022, g: 120 },
      { id: 'vl-postL', kind: 'bar', material: 'brass', channel: 1, a: [-3.8, PLINTH_TOP, 0], b: [-3.8, WIRE_Y + 0.15, 0], thick: 0.06, g: 50 },
      { id: 'vl-postR', kind: 'bar', material: 'brass', channel: 1, a: [3.8, PLINTH_TOP, 0], b: [3.8, WIRE_Y + 0.15, 0], thick: 0.06, g: 50 },
      { id: 'vl-threads', kind: 'tubes', material: 'thread', channel: 2, paths: bead.map(([x, y]) => [[x, WIRE_Y + Math.sign(y - WIRE_Y) * 0.022, 0], [x, y, 0]]), thick: 0.008, g: 160 },
      { id: 'vl-beads', kind: 'spheres', material: 'glass', channel: 3, points: bead, radius: 0.085, g: 320 },
      flame([0, 1.32, -0.3], { g: 260, h: 0.36, w: 0.1 }),
      // the lamp's cup on a slim brass stem rising from the plinth behind the string
      { id: 'vl-lamp-stem', kind: 'bar', material: 'brass', channel: 1, a: [0, PLINTH_TOP, -0.3], b: [0, 1.225, -0.3], thick: 0.02, g: 40 },
      { id: 'vl-lamp-cup', kind: 'disc', material: 'brass', channel: 1, pos: [0, 1.25, -0.3], radius: 0.16, thick: 0.05, rot: [-Math.PI / 2, 0, 0], g: 40 },
      trail('shadow', bassPath(SHOW_A), { g: 900, k: 1.2, from: 1, to: 2, jitter: 0.06 }),
      trail('shadow', bassPath(SHOW_B), { g: 900, k: 1.2, from: 2, jitter: 0.06 }),
      { id: 'vl-bassA', kind: 'tubes', material: 'iron', channel: 2, paths: [bassPath(SHOW_A)], thick: 0.03, from: 1, to: 2, g: 120, float: 'the bass that is never played, drawn as a line: heard, not built' },
      { id: 'vl-bassB', kind: 'tubes', material: 'iron', channel: 2, paths: [bassPath(SHOW_B)], thick: 0.03, from: 2, g: 120, float: 'the bass that is never played, drawn as a line: heard, not built' },
    ];
  }, (l, end) => {
    const shown = l < 15.4 ? SHOW_A : SHOW_B; const a = up(l, 10.8, 11.4) * (l < 15.4 ? down(l, 14.8, 15.2) : 1) + (l >= 15.4 ? up(l, 15.8, 16.4) * end(0) : 0);
    return [
      lab('mel', '16 notes, one string', [0, 1.6, 0], { tone: 'light', size: 'sm', alpha: up(l, 2.0, 2.6) * down(l, 9.6, 10.2) }),
      ...shown.map((c, b) => lab(`c${b}`, c, [NX(b * 4 + 1.5), bassY(ROOT[c]) - 0.3, 0], { tone: 'gold', size: 'sm', alpha: a })),
      lab('count', `${BASSES.length} of ${allBasses().length} chord lines fit:`, [0, 2.4, 0], { tone: 'gold', size: 'xs', alpha: up(l, 20.8, 21.4) * end(0) }),
      lab('count2', BASSES.map((x) => x.join(' ')).join(' · '), [0, 1.95, 0], { tone: 'gold', size: 'xs', alpha: up(l, 20.8, 21.4) * end(0) }),
      lab('rule', 'our model: beats 1 and 3 are chord tones;', [0, -1.95, 0.4], { tone: 'dim', size: 'xs', alpha: up(l, 11.4, 12.0) * down(l, 20.2, 20.8) }),
      lab('rule2', 'start and end on I', [0, -2.4, 0.4], { tone: 'dim', size: 'xs', alpha: up(l, 11.4, 12.0) * down(l, 20.2, 20.8) }),
    ];
  }),
  word: set('wd', (l) => {
    const x0 = 0; const wz = WORD_Z + 0.16;
    return [
      { id: 'wd-plaque', kind: 'slab', material: 'iron', channel: 1, tint: '#1d2230', pos: [0, 0.05, WORD_Z], size: [5.8, 3.1, 0.12], g: 220 },
      ...[-1, 1].map((k) => ({ id: `wd-plaque-leg${k < 0 ? 'L' : 'R'}`, kind: 'bar', material: 'iron', channel: 1, a: [k * 2.3, 0.05 - 1.55, WORD_Z - 0.09], b: [k * 2.45, FLOOR, WORD_Z - 0.3], thick: 0.035, g: 20 })),
      { kind: 'text', text: 'HE', font: 'mono', height: LH, material: 'glass', channel: 3, pos: [x0, 0.55, wz], g: 300, to: 1 },
      { kind: 'bar', material: 'gold', channel: 2, a: [-0.45, 0.12, wz], b: [0.45, 0.12, wz], thick: 0.025, to: 1, alpha: up(l, 5.8, 6.6), g: 30 },
      { kind: 'text', text: 'HEADACHE', font: 'mono', height: LH, material: 'glass', channel: 3, pos: [x0, 0.55, wz], g: 600, from: 1 },
      { kind: 'text', text: 'HE    HE', font: 'mono', height: LH, material: 'gold', channel: 3, pos: [x0, 0.55, wz + 0.02], grains: false, from: 1, alpha: up(l, 13.4, 14.2) * down(l, 16.2, 16.8) },
      { kind: 'text', text: '  ADAC  ', font: 'mono', height: LH, material: 'gold', channel: 3, pos: [x0, 0.55, wz + 0.02], grains: false, from: 1, alpha: up(l, 16.8, 17.6) * down(l, 21.0, 21.6) },
      { kind: 'text', text: 'ABRACADABRA', font: 'mono', height: 0.36, material: 'glass', channel: 3, pos: [0, -0.62, wz], g: 500, from: 2 },
      { kind: 'text', text: '    CADA   ', font: 'mono', height: 0.36, material: 'gold', channel: 3, pos: [0, -0.62, wz + 0.02], grains: false, from: 2, alpha: up(l, 22.6, 23.4) },
      { kind: 'bar', material: 'rust', channel: 2, a: [-1.3, -0.95, wz + 0.04], b: [1.3, -0.3, wz + 0.04], thick: 0.025, from: 2, alpha: up(l, 24.6, 25.4), g: 30, strikes: 'a thin rust line strikes the word out' },
    ];
  }, (l, end) => [
    lab('degen', 'first two letters HE, last two HE: the same two', [0, -0.25, 0.3], { tone: 'light', size: 'sm', alpha: up(l, 6.2, 6.8) * down(l, 10.2, 10.8) }),
    lab('scan', `of ${WORDS.length} words, HE...HE in:`, [0, 1.6, 0.3], { tone: 'gold', size: 'xs', alpha: up(l, 13.8, 14.4) * down(l, 21.0, 21.6) }),
    lab('scan2', SCAN.heHe.join(', '), [0, 1.25, 0.3], { tone: 'gold', size: 'xs', alpha: up(l, 13.8, 14.4) * down(l, 21.0, 21.6) }),
    lab('adac', `ADAC in order: ${SCAN.adac.join(', ')} only`, [0, -0.3, 0.3], { tone: 'gold', size: 'sm', alpha: up(l, 17.4, 18.0) * down(l, 21.0, 21.6) }),
    lab('back', 'ADAC backwards (CADA):', [0, -1.1, 0.3], { tone: 'ember', size: 'xs', alpha: up(l, 23.0, 23.6) * end(0) }),
    lab('back2', SCAN.cada.join(', '), [0, -1.45, 0.3], { tone: 'ember', size: 'xs', alpha: up(l, 23.0, 23.6) * end(0) }),
  ]),
  hands: set('hd', (l) => {
    const wall = (p) => [p[0], p[1] + 0.1, WALL_Z + 0.14];
    return [
      { kind: 'slab', material: 'stone', channel: 1, tint: '#3a332b', pos: [0, 0.1, WALL_Z], size: [6.8, 4.4, 0.16], g: 300 },
      grainsOver('light', GLOW, wall, { g: 7200, k: 0.75, to: 1 }),
      grainsOver('light', GLOW, wall, { g: 4000, k: 0.28, from: 1, to: 2 }),
      grainsOver('light', GLOW, wall, { g: 7200, k: 0.75, from: 2, to: 3 }),
      grainsOver('shadow', BIRD, wall, { g: 260, k: 0.35, to: 3 }),
      grainsOver('light', HARE, wall, { g: 700, k: 0.85, to: 1 }),
      grainsOver('light', HARE, wall, { g: 2400, k: 1.7, from: 1, to: 2 }),
      grainsOver('light', HARE, wall, { g: 700, k: 0.85, from: 2, to: 3 }),
      ...tiling([0, 0.1, WALL_Z + 0.14], CELL, { from: 3 }),
    ];
  }, (l, end) => [
    lab('bird', 'shadow: a bird', [-1.2, 2.2, WALL_Z + 0.3], { tone: 'light', size: 'sm', alpha: up(l, 1.6, 2.2) * down(l, 5.4, 5.9) }),
    lab('hare', 'light between: a hare', [-0.2, -1.95, WALL_Z + 0.3], { tone: 'gold', size: 'sm', alpha: up(l, 6.6, 7.2) * down(l, 10.4, 10.9) }),
    lab('edges', `${EDGES.length} inner edges, all ${EDGES.length} checked:`, [0, 2.0, WALL_Z + 0.3], { tone: 'gold', size: 'xs', alpha: up(l, 21.8, 22.4) * end(0) }),
    lab('edges2', 'each with one dark and one light creature', [0, 1.65, WALL_Z + 0.3], { tone: 'gold', size: 'xs', alpha: up(l, 21.8, 22.4) * end(0) }),
    lab('ours', 'our own tiling, after the hand shadows;', [0, -1.55, WALL_Z + 0.3], { tone: 'dim', size: 'xs', alpha: up(l, 17.0, 17.6) * down(l, 21.4, 21.8) }),
    lab('ours2', 'no print is copied', [0, -1.9, WALL_Z + 0.3], { tone: 'dim', size: 'xs', alpha: up(l, 17.0, 17.6) * down(l, 21.4, 21.8) }),
  ]),
  pairs: set('pr', (l) => {
    const slide = span(l, 3.0, 9.0); const fx = -1.6 + 3.25 * slide; const fw = 0.95 + 0.6 * slide; const fh = 0.95 - 0.35 * slide;
    const sort = span(l, 17.2, 21.0);
    const out = [
      // the tiling and the word plaque each stand on two thin iron posts from the floor
      ...[-2.4, -0.8].map((x, k) => ({ id: `pr-tiling-post${k}`, kind: 'bar', material: 'iron', channel: 1, a: [x, FLOOR, 0], b: [x, 0.15 - 0.64, 0], thick: 0.03, g: 30, to: 1 })),
      ...[0.75, 2.55].map((x, k) => ({ id: `pr-word-post${k}`, kind: 'bar', material: 'iron', channel: 1, a: [x, FLOOR, -0.1], b: [x, 0.15 - 0.45, -0.1], thick: 0.03, g: 30, to: 1 })),
      ...tiling([-1.6, 0.15, 0], 0.32, { to: 1, g: 700 }).map((p) => (p.kind === 'tubes' ? { ...p, id: 'pr-tiling-edges' } : p)),
      { id: 'pr-word-plaque', kind: 'slab', material: 'iron', channel: 1, tint: '#1d2230', pos: [1.65, 0.15, -0.1], size: [2.4, 0.9, 0.08], g: 120, to: 1 },
      { kind: 'text', text: 'HEADACHE', font: 'mono', height: 0.36, material: 'glass', channel: 3, pos: [1.65, 0.15, 0.06], g: 400, to: 1 },
      ...frame([fx, 0.15, 0.1], fw, fh, { to: 1, id: 'pr-frame' }).map((b) => ({ ...b, float: 'a drawn frame that slides from the picture to the word' })),
    ];
    PAIRS.forEach((p, i) => {
      const y = ROW_Y(i); const x = (linked(p) ? -1 : 1) * 0.8 * sort;
      out.push({ id: `pr-pair${i}-plaque`, kind: 'slab', material: 'iron', channel: 1, tint: '#262a36', pos: [x, y, 0], size: [textWidth(p.text, 0.22) + 0.4, 0.42, 0.1], g: 60, from: 1, float: 'a sorted list of word pairs, drawn as a table' });
      out.push({ kind: 'text', text: p.text, font: 'mono', height: 0.22, material: linked(p) ? 'gold' : 'chalk', channel: 3, pos: [x, y, 0.17], g: 180, from: 1 });
    });
    return out;
  }, (l, end) => [
    lab('pic', 'a frame around one creature', [-1.6, -0.75, 0.2], { tone: 'light', size: 'sm', alpha: up(l, 1.2, 1.8) * down(l, 4.0, 4.6) }),
    lab('wd', 'the same frame around ADAC', [1.65, -0.6, 0.2], { tone: 'gold', size: 'sm', alpha: up(l, 8.4, 9.0) * down(l, 10.4, 10.9) }),
    lab('pl', 'planted', [-1.6, 2.15, 0.2], { tone: 'gold', size: 'sm', alpha: up(l, 20.4, 21.0) * end(0) }),
    lab('pn', 'plain', [1.6, 2.15, 0.2], { tone: 'light', size: 'sm', alpha: up(l, 20.4, 21.0) * end(0) }),
    ...PAIRS.map((p, i) => lab(`w${i}`, p.why, [(linked(p) ? -1 : 1) * 0.8, ROW_Y(i) - ROW / 2 + (i === 4 ? 0.6 : 0), 0.3], { tone: 'dim', size: 'xs', alpha: up(l, 22.4 + i * 0.3, 23.0 + i * 0.3) * end(0) })),
  ]),
};

export const INDEX = indexOf(PLAY);
export const CREDIT = Object.freeze({
  text: 'Sonatas and Partitas for Solo Violin (Bach); Negative space; Auditory scene analysis, Wikipedia, CC BY-SA 4.0',
  href: 'https://en.wikipedia.org/wiki/Sonatas_and_Partitas_for_Solo_Violin_(Bach)',
  note: 'A deep dive of episode 3, told in our own words: Figure speaks on the telephone and Ground is never heard. The replies, the twelve possible unheard lines, the melody and its chord rule, the word list and the tiling are models of our own; every count is computed.',
});

const WORD_COUNT = (w, sub) => { for (let i = 0; i + sub.length <= w.length; i += 1) { let ok = true; for (let k = 0; k < sub.length; k += 1) if (w[i + k] !== sub[k]) ok = false; if (ok) return true; } return false; };
export const PROOFS = Object.freeze({
  'sonata.snow': P('for each of 24 replies the unheard lines that fit are counted over all 12 possible lines: every reply leaves 1 to 12, some fix their line exactly, some fix nothing, and the bits are log2 of 12 over the count', () => {
    let cases = 0; let one = 0; let all = 0;
    for (const [i, rep] of REPLIES.entries()) {
      cases += 1; const n = HIDDEN.reduce((s, h) => s + (fits(rep, h) ? 1 : 0), 0);
      if (n !== FIT[i].n || n < 1 || n > 12) return fail(cases, rep.say);
      if (Math.abs(FIT[i].bits - Math.log2(12 / n)) > 1e-9) return fail(cases, 'bits');
      if (n === 1) one += 1; if (n === 12) all += 1;
    }
    if (!one || !all) return fail(cases, 'no forced or no free reply');
    return { ok: true, cases };
  }),
  'sonata.bass': P('every sequence of four chords from I, ii, IV, V and vi is tried against the sixteen notes: exactly three fit, and more than one', () => {
    let cases = 0; const found = [];
    for (const line of allBasses()) {
      cases += 1; const fitsHere = line[0] === 'I' && line[3] === 'I' && line.every((c, b) => barFits(MELODY.slice(b * 4, b * 4 + 4), c) && (!b || line[b - 1] !== c));
      if (fitsHere !== bassFits(line)) return fail(cases, line.join(' ')); if (fitsHere) found.push(line.join(' '));
    }
    if (found.length !== 3 || found.length !== BASSES.length) return fail(cases, found.join(','));
    return { ok: true, cases };
  }, { cases: 625, domain: 'all 625 sequences of four chords from I, ii, IV, V, vi' }),
  'sonata.words': P('each of 200 words is scanned letter by letter for HE at both ends and for ADAC in order and backwards; only headache holds ADAC in order', () => {
    let cases = 0; const s = scanWords();
    for (const w of WORDS) {
      cases += 1;
      const he = w.length >= 2 && w[0] === 'h' && w[1] === 'e' && w[w.length - 2] === 'h' && w[w.length - 1] === 'e';
      if (he !== s.heHe.includes(w) || WORD_COUNT(w, 'adac') !== s.adac.includes(w) || WORD_COUNT(w, 'cada') !== s.cada.includes(w)) return fail(cases, w);
    }
    if (s.adac.join() !== 'headache' || !s.cada.includes('abracadabra') || s.adac.includes('abracadabra')) return fail(cases, 'scan');
    return { ok: true, cases };
  }, { cases: 200, domain: 'the 200 words of the built-in list' }),
  'sonata.tiling': P('every inner edge of the 24-cell tiling is crossed at its middle: one side is a dark creature, the other a light one, and the two cells are neighbours', () => {
    let cases = 0;
    for (const e of EDGES) {
      cases += 1; const eps = 0.02;
      const p = [e.mid[0] - e.normal[0] * eps, e.mid[1] - e.normal[1] * eps]; const q = [e.mid[0] + e.normal[0] * eps, e.mid[1] + e.normal[1] * eps];
      const a = cellAt(p); const b = cellAt(q);
      if (a.join() !== e.a.join() || b.join() !== e.b.join() || creatureTone(p) === creatureTone(q)) return fail(cases, JSON.stringify(e));
    }
    return { ok: true, cases };
  }, { cases: 38, domain: 'the 38 inner edges of the 6 by 4 tiling' }),
});

export const ANCHORS = Object.freeze({ domain: 'Winter, strings and panes', anchors: Object.freeze([
  Object.freeze({ noun: 'snow', shares: 'keeps the prints of one walker and implies whoever it faced' }),
  Object.freeze({ noun: 'violin', shares: 'one string that can carry two voices at once' }),
  Object.freeze({ noun: 'pane', shares: 'clear glass letters with an inside and an outside' }),
  Object.freeze({ noun: 'lantern', shares: 'moves, and the shadow or the gap leaps forward' }),
]) });

export const CAST = Object.freeze([
  part('the voice we hear, implying the one we do not', 'snow', 'snow', 'snow', 'each reply of Figure constrains the unheard line of Ground, from one possibility to all twelve', 'one walker\'s prints in snow, with a companion\'s prints sharp where forced and wavering where free', 'sonata.snow',
    'prints obey the body\'s physics; a conversation is far less constrained, and the twelve lines are our model'),
  part('an implied accompaniment', 'violin', 'brass', 'violin', 'a single line implies harmony without sounding it, and more than one harmony fits', 'a brass string of sixteen glass beads with two different shadow basses below', 'sonata.bass',
    'which bass a listener imagines depends on style and memory, not on the notes alone'),
  part('a word with a frame and a core', 'pane', 'glass', 'word', 'HE ... HE answers one puzzle, ADAC the other: each is the other\'s ground', 'glass letters of HEADACHE lit outside, then inside', 'sonata.words',
    'the puzzle is a fact of English spelling; the figure and ground idea carries over, the word does not'),
  part('a figure whose ground is drawn as carefully', 'silhouette', 'shadow', 'hands', 'in a recursive picture every boundary bounds a creature on each side', 'a hand shadow whose gaps are a hare, then a tiling of dark and light creatures', 'sonata.tiling',
    'the hands are real and the gaps are not; in a true tiling both colours are drawn with the same care'),
]);

export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });
