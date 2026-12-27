/**
 * Episode 16, deep dive 7: "Pictures that leave their frames" (plan s5.dv5, docs/rebuild/geb-study/coverage/s5.json). It
 * branches from the bridge that carries a phrase down to itself and follows the dialogue of the tobacco smoker: a pipe
 * lifted out of a painting and smoked (a level-crossing, its level tag computed at each crossing); a clay pipe burning
 * beside a ladder of rhymes whose top rung the song leaves empty; mirrors added around a camera filming itself, each
 * showing one back and hiding another; and a painted sentence whose "this" can point at three things. The paintings,
 * verses and limericks are our own; Magritte's and the book's are not reproduced. Every tag, scheme and truth value is
 * computed (js/core/geb/smoker-cinema.js).
 */
import { withModels } from '../dive-kit.js';
import { crossings, titleShape, scheme, LIMERICKS, CLAY, hiddenAfter, REFERENTS, ceci } from '../../core/geb/smoker-cinema.js';
import { makeDive, indexOf, part, P, fail } from './ep16-kit.js';
import { butt, strut, rod, under as legs, floated, phonedPlay } from './ep16-stand-c.js';

const fadeIn = (local, a, b) => { const u = Math.min(1, Math.max(0, (local - a) / (b - a))); return u * u * (3 - 2 * u); };
const VIEW = (pos, look, span = 8.6) => ({ pos, look, span });
const lerp = (a, b, u) => a.map((x, d) => x + (b[d] - x) * u);

// ---- the gallery and the pipe that leaves it -------------------------------------------------------------------------
const FR = { c: [-0.6, 0.7, -1.0], w: 3.4, h: 2.4 };
const frame = (id, f, thick = 0.09) => { const { c, w, h } = f; const k = [[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]]; return butt(k.map((p, i) => ({ id: `${id}${i}`, kind: 'bar', material: 'gold', channel: 2, a: [c[0] + p[0], c[1] + p[1], c[2]], b: [c[0] + k[(i + 1) % 4][0], c[1] + k[(i + 1) % 4][1], c[2]], thick, g: 70 }))); };
const IN = [FR.c[0] + 0.4, FR.c[1] - 0.3, FR.c[2] + 0.12]; const OUT = [1.9, 0.6, 1.4]; const BACK_IN = [FR.c[0] + 0.9, FR.c[1] - 0.55, FR.c[2] + 0.12];
const MOVES = ['out', 'in']; // lifted out at 6 s, laid back into the painting at 20 s
const pipeAt = (local) => (local < 6 ? IN : local < 9 ? lerp(IN, OUT, fadeIn(local, 6, 9)) : local < 19 ? [OUT[0] + 0.1 * Math.sin(local), OUT[1] + 0.06 * Math.sin(local * 1.7), OUT[2]] : lerp(OUT, BACK_IN, fadeIn(local, 19, 22)));
const levelAt = (local) => (local < 7.5 ? 'painted' : local < 21.5 ? crossings(MOVES)[0] : crossings(MOVES)[1]);
const pipe = (id, at, ch = 3, scale = 1) => [
  // the stem stops at the bowl's wall and the copper lining sits on its rim, so no part runs inside another
  { id: `${id}-stem`, kind: 'bar', material: 'root', channel: ch, a: [at[0] - 0.75 * scale, at[1] + 0.12 * scale, at[2]], b: [at[0] - 0.06 * scale, at[1] + 0.0096 * scale, at[2]], thick: 0.045 * scale, g: 90 },
  { id: `${id}-bowl`, kind: 'bar', material: 'root', channel: ch, a: [at[0] + 0.05 * scale, at[1] - 0.1 * scale, at[2]], b: [at[0] + 0.12 * scale, at[1] + 0.32 * scale, at[2]], thick: 0.13 * scale, g: 90 },
  { id: `${id}-lining`, kind: 'disc', material: 'brass', tint: '#c07040', channel: ch, pos: [at[0] + 0.12 * scale, at[1] + 0.355 * scale, at[2]], radius: 0.1 * scale, thick: 0.03, rot: [Math.PI / 2, 0, 0], g: 40 },
];
const PIPE_WHY = 'in the unseen Crab\'s hand: lifted out of the painting, smoked and laid back';
const SHELF = { id: 'shelf', kind: 'slab', material: 'stone', channel: 1, pos: [2.6, -1.3, 0.2], size: [2.4, 0.16, 1.2], g: 200 };
const SET = { id: 'set', kind: 'slab', material: 'stone', channel: 1, pos: [0.6, -0.6, -0.6], size: [2.0, 1.5, 1.2], g: 260 };
const TITLE = 'Copper, Silver, Gold: an Indestructible Metallic Alloy';
const OURS = 'Gödel, Escher, Bach: an Eternal Golden Braid';
const SHAPE_SAME = JSON.stringify(titleShape(TITLE)) === JSON.stringify(titleShape(OURS));

// ---- the clay pipe and the ladder of rhymes ----------------------------------------------------------------------------
const SONG = LIMERICKS[0]; const SCHEME = scheme(SONG); const GHOST = 'see';
const RUNG = (k) => [2.0, -1.45 + k * 0.62, 0];
const burnt = (local) => fadeIn(local, 2.0, 28.0);

// ---- mirrors round a camera ---------------------------------------------------------------------------------------------
const NM = 5; const mirrorsAt = (local) => Math.max(0, Math.min(NM, Math.floor((local - 5.4) / 2.6) + 1));
const MIRROR = (k) => { const a = Math.PI * (1.15 + k * 0.17); return { pos: [3.0 * Math.cos(a) + 0.6, 0.2, 3.0 * Math.sin(a) + 1.0], rot: [0, -a - Math.PI / 2, 0] }; };

// ---- the painted sentence -----------------------------------------------------------------------------------------------
const CF = { c: [0, 0.4, 0], w: 4.2, h: 3.0 };
const lineFor = (local) => (local < 11 ? 'drawing' : local < 17 ? 'painting' : 'real');

// what a phone shows at each caption: [arrives at, look, span] (js/core/cinema/phone.js; ep07-stand.js phonedPlay)
const FRAMES = Object.freeze({
  smoke: [[0, [0.23, 1.37, -0.11], 8], [6.8, [0.28, 0.49, -0.04], 8]],
  ladder: [[0, [0.06, 1.01, -0.08], 8.4], [6.4, [0.02, 0.12, -0.01], 8.4]],
  mirrors: [[0, [0.46, 1.05, -0.27], 8.4], [8.1, [0.41, -0.59, 0.2], 8.42]],
  ceci: [[0, [0.01, 1.55, -0.04], 8], [6.2, [-0.08, 0.4, -0.03], 8]],
});
export const PLAY = Object.freeze(phonedPlay({
  id: 'ep16d7',
  title: 'Pictures that leave their frames',
  scenes: [
    {
      id: 'smoke', dur: 34, title: 'A pipe out of a painting',
      beats: [
        { at: 0.4, say: 'A painted pipe behind a painted tree: a giant pipe, or a tiny tree?' },
        { at: 6.0, say: 'The Crab lifts the pipe out of the painting, and smokes it.' },
        { at: 11.2, say: 'Picture to world: a level-crossing, like a dragon trying to be solid.' },
        { at: 16.6, say: 'Copper lines the bowl, gold inlays the frame, silver lines a cloud.' },
        { at: 22.2, say: 'A book on the shelf is built exactly like this book\'s title.' },
        { at: 28.0, say: 'Escher\'s paradoxes are of structure; Magritte\'s, perhaps, of meaning.' },
      ],
      camera: [{ at: 3, ...VIEW([0, 1.0, 9.0], [0.2, 0.3, 0], 8.0) }, { at: 34, ...VIEW([1.4, 1.4, 8.6], [0.4, 0.2, 0], 8.0) }],
      shots: [{ at: 0.4, dur: 3.2, stagger: 0.6, lift: 0.8 }],
    },
    {
      id: 'ladder', dur: 32, title: 'A clay pipe, a ladder of rhymes',
      beats: [
        { at: 0.4, say: 'In Bach\'s notebook, a smoker sees his own life in his pipe.' },
        { at: 5.6, say: 'Clay as earth, ash as dust, a snapped stem as sudden death.' },
        { at: 11.0, say: 'An analogy, not an identity: where it strains, the poem still sings.' },
        { at: 16.4, say: 'The Crab\'s limerick: two lines rhyme, two more, then the first again.' },
        { at: 22.0, say: 'But its last line refuses the rhyme, and says so: true of itself.' },
        { at: 27.4, say: 'Achilles supplies the missing word, restoring the rhyme.' },
      ],
      camera: [{ at: 3, ...VIEW([0, 0.8, 9.6], [0, -0.1, 0], 8.4) }, { at: 32, ...VIEW([0.8, 1.2, 9.2], [0.3, 0.1, 0], 8.4) }],
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }],
    },
    {
      id: 'mirrors', dur: 34, title: 'Total self-engulfing',
      beats: [
        { at: 0.4, say: 'A camera films its own screen: screens inside screens, but not the set.' },
        { at: 5.8, say: 'Add a mirror, and the camera shows too. Not the mirror\'s back.' },
        { at: 11.2, say: 'A second mirror shows that back, and hides its own. A third…' },
        { at: 16.8, say: 'After twenty mirrors, something is still hidden. Always.' },
        { at: 22.2, say: 'A program may print itself, but not its interpreter and processor too.' },
        { at: 28.0, say: 'A cell copies its machinery too, and comes closer than any screen.' },
      ],
      camera: [{ at: 3, ...VIEW([0.6, 2.2, 8.6], [0.4, 0, 0], 8.4) }, { at: 34, ...VIEW([-0.8, 3.0, 8.2], [0.4, 0, 0], 8.6) }],
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }],
    },
    {
      id: 'ceci', dur: 28, title: 'This is not a pipe',
      beats: [
        { at: 0.4, say: 'Under a painted pipe, painted words: this is not a pipe.' },
        { at: 5.4, say: 'If "this" is the painted pipe, the words are true: it is paint.' },
        { at: 11.2, say: 'If "this" is the whole painting, words and all, it engulfs itself again.' },
        { at: 17.2, say: 'Rest a real pipe above the words, and they turn false.' },
        { at: 22.6, say: 'Screen, mirror, painting, sentence: each engulfing leaves Achilles sicker.' },
      ],
      camera: [{ at: 3, ...VIEW([0, 0.8, 8.8], [0, 0.6, 0], 7.4) }, { at: 28, ...VIEW([0.6, 1.1, 8.4], [0, 0.6, 0], 7.4) }],
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }],
    },
  ],
}, FRAMES));

const SETS = {
  smoke: {
    layout: (local) => [
      { id: 'wall', kind: 'slab', material: 'stone', channel: 1, pos: [0, 0.5, -1.25], size: [9.0, 4.8, 0.2], g: 700 },
      ...frame('frame', FR),
      { id: 'canvas', kind: 'slab', material: 'chalk', channel: 1, pos: [FR.c[0], FR.c[1], FR.c[2] - 0.02], size: [FR.w - 0.18, FR.h - 0.18, 0.04], g: 300 },
      { id: 'trunk', kind: 'bar', material: 'root', channel: 1, a: [FR.c[0] - 0.6, FR.c[1] - 1.1, FR.c[2] + 0.09], b: [FR.c[0] - 0.6, FR.c[1] + 0.23, FR.c[2] + 0.09], thick: 0.1, g: 100 },
      { id: 'crown', kind: 'tubes', material: 'leaf', channel: 1, paths: [0, 1, 2, 3, 4].map((k) => { const a = 0.4 + k * 0.6; return [[FR.c[0] - 0.6, FR.c[1] + 0.3, FR.c[2] + 0.1], [FR.c[0] - 0.6 + 0.7 * Math.cos(a), FR.c[1] + 0.35 + 0.6 * Math.sin(a), FR.c[2] + 0.1]]; }), thick: 0.06, g: 200 },
      ...pipe('pipe', pipeAt(local), 3).map((p) => floated(p, PIPE_WHY)),
      { id: 'silver', kind: 'spheres', material: 'mercury', channel: 2, points: [[FR.c[0] + FR.w / 2, FR.c[1] + FR.h / 2, FR.c[2] + 0.05], [FR.c[0] - FR.w / 2, FR.c[1] - FR.h / 2, FR.c[2] + 0.05]], radius: 0.12, g: 60 },
      SHELF, ...legs('smoke-shelf', SHELF),
      { id: 'book', kind: 'slab', material: 'chalk', tint: '#b9a37a', channel: 2, pos: [2.6, -1.0, 0.0], size: [1.9, 0.44, 0.6], g: 160 },
      { id: 'smoke', kind: 'cloud', material: 'smoke', body: false, g: 400, points: (j, count) => { const u = j / count; const a = u * 14; return [OUT[0] + 0.12 + 0.25 * u * Math.sin(a), OUT[1] + 0.4 + u * 1.6, OUT[2] + 0.2 * Math.cos(a)]; } },
    ],
    labels: (local, end) => [
      { id: 'lvl', text: `level: ${levelAt(local)}`, at: [pipeAt(local)[0], pipeAt(local)[1] + 0.65, pipeAt(local)[2]], tone: levelAt(local) === 'real' ? 'gold' : 'light', size: 'xs', alpha: end(1.0) },
      { id: 'cu', text: 'copper: the bowl', at: [OUT[0], OUT[1] - 0.45, OUT[2]], tone: 'ember', size: 'xs', alpha: fadeIn(local, 16.8, 17.4) * (1 - fadeIn(local, 21.8, 22.2)) },
      { id: 'au', text: 'gold: the frame', at: [FR.c[0] - 0.5, FR.c[1] + FR.h / 2 + 0.3, FR.c[2]], tone: 'gold', size: 'xs', alpha: fadeIn(local, 17.4, 18.0) * end(0) },
      { id: 'ag', text: 'silver: a lining', at: [FR.c[0] + FR.w / 2 + 0.25, FR.c[1] + FR.h / 2 + 0.3, FR.c[2]], tone: 'light', size: 'xs', alpha: fadeIn(local, 18.0, 18.6) * end(0) },
      { id: 'title', text: 'Copper, Silver, Gold: an Indestructible Metallic Alloy', at: [2.6, -0.45, 0.4], tone: 'light', size: 'xs', alpha: fadeIn(local, 22.4, 23.0) * end(0) },
      { id: 'shape', text: `same shape as this book's title: ${SHAPE_SAME ? 'yes' : 'no'}`, at: [2.6, -0.05, 0.4], tone: 'gold', size: 'xs', alpha: fadeIn(local, 23.6, 24.2) * end(0) },
    ],
  },
  ladder: {
    layout: (local) => {
      const b = burnt(local); const tip = [-2.0 + 1.4 * (1 - b * 0.6), -0.2, 0];
      const out = [
        { id: 'table', kind: 'slab', material: 'stone', channel: 1, pos: [-1.6, -1.7, 0], size: [3.6, 0.24, 1.8], g: 400 },
        // the stem starts at the bowl's wall; the bowl rests on one thin rod standing on the table
        { id: 'clay-stem', kind: 'bar', material: 'chalk', channel: 2, a: [-3.05, -0.5 + (0.3 * 0.15) / (tip[0] + 3.2), 0], b: tip, thick: 0.05, g: 120 },
        rod('ladder-clay-rest', [-3.2, -0.555, 0], { channel: 2 }, { floorY: -1.565 }),
        { id: 'ladder-clay-foot', kind: 'disc', material: 'iron', tint: '#4a4440', grains: false, channel: 2, pos: [-3.2, -1.57, 0], radius: 0.1, thick: 0.02, rot: [Math.PI / 2, 0, 0] },
        { id: 'clay-bowl', kind: 'bar', material: 'chalk', channel: 2, a: [-3.2, -0.55, 0], b: [-3.15, 0.0, 0], thick: 0.15, g: 120 },
        { id: 'rail-l', kind: 'bar', material: 'root', channel: 1, a: [1.2, -1.9, 0], b: [1.2, 2.2, 0], thick: 0.07, g: 160 },
        { id: 'rail-r', kind: 'bar', material: 'root', channel: 1, a: [2.8, -1.9, 0], b: [2.8, 2.2, 0], thick: 0.07, g: 160 },
        ...[0, 1, 2, 3, 4, 5].map((k) => ({ id: `rung${k}`, kind: 'bar', material: 'root', channel: 1, a: [1.27, RUNG(k)[1] - 0.18, 0], b: [2.73, RUNG(k)[1] - 0.18, 0], thick: 0.045, g: 60 })),
        { id: 'ember', kind: 'cloud', material: 'ember', body: false, g: 220, points: (j, count) => { const a = (j / count) * Math.PI * 2 * 7; const r = 0.12 * ((j * 31) % 17) / 17; return [-3.15 + r * Math.cos(a), 0.05 + 0.06 * Math.sin(a * 3), r * Math.sin(a)]; } },
        { id: 'ash', kind: 'cloud', material: 'ash', body: false, g: 260, points: (j, count) => { const u = j / count; return [-3.4 + 1.1 * ((j * 7919) % 97) / 97, -1.55, 0.6 * (((j * 104729) % 89) / 89 - 0.5) + 0.0 * u]; } },
      ];
      SONG.forEach((w, k) => out.push({ id: `word${k}`, kind: 'text', text: w, font: 'serif', material: k === 4 ? 'rust' : 'gold', channel: 1, pos: [RUNG(k)[0], RUNG(k)[1], 0.12], height: 0.34, alpha: fadeIn(local, 16.6 + k * 1.0, 17.2 + k * 1.0), g: 160 }));
      out.push({ id: 'ghost', kind: 'text', text: GHOST, font: 'serif', material: 'gold', channel: 1, pos: [RUNG(5)[0], RUNG(5)[1], 0.12], height: 0.34, alpha: 0.45 * fadeIn(local, 27.6, 28.6), grains: false });
      return out;
    },
    labels: (local, end) => {
      const out = SONG.map((w, k) => ({ id: `s${k}`, text: SCHEME[k], at: [3.25, RUNG(k)[1], 0], tone: SCHEME[k] === 'X' ? 'ember' : 'gold', size: 'xs', alpha: fadeIn(local, 17.0 + k * 1.0, 17.6 + k * 1.0) * end(0) }));
      out.push({ id: 'gh', text: 'A again: the word the listener hears', at: [2.0, RUNG(5)[1] + 0.45, 0], tone: 'gold', size: 'xs', alpha: fadeIn(local, 27.8, 28.4) * end(0) });
      const k = Math.min(CLAY.length - 1, Math.max(0, Math.floor((local - 5.6) / 1.8)));
      out.push({ id: 'clay', text: `${CLAY[k].pipe} ↔ ${CLAY[k].mortal}`, at: [-2.4, 0.75, 0], tone: 'light', size: 'xs', alpha: fadeIn(local, 5.8, 6.2) * (1 - fadeIn(local, 15.8, 16.4)) });
      const n = LIMERICKS.filter((l) => scheme(l) === 'AABBA').length;
      out.push({ id: 'tally', text: `${LIMERICKS.length} of our limericks: ${n} AABBA, ${LIMERICKS.length - n} refuse`, at: [-1.6, 1.0, 0], tone: 'light', size: 'xs', alpha: fadeIn(local, 22.4, 23.0) * end(0) });
      return out;
    },
  },
  mirrors: {
    layout: (local) => {
      const m = mirrorsAt(local); const out = [
        { id: 'floor', kind: 'slab', material: 'stone', channel: 1, pos: [0.4, -1.95, 0.4], size: [8.4, 0.12, 5.0], g: 400 },
        SET, ...legs('mirrors-set', SET),
        { id: 'screen', kind: 'slab', material: 'glass', channel: 2, pos: [0.6, -0.55, 0.05], size: [1.6, 1.1, 0.05], g: 160 },
        { id: 'tripod', kind: 'tubes', material: 'iron', channel: 1, paths: [[[0.6, -1.9, 2.4], [0.6, -0.635, 2.0]], [[0.2, -1.9, 1.8], [0.6, -0.635, 2.0]], [[1.0, -1.9, 1.8], [0.6, -0.635, 2.0]]], thick: 0.03, g: 120 },
        { id: 'camera', kind: 'slab', material: 'glass', tint: '#3a3f48', channel: 2, pos: [0.6, -0.45, 2.0], size: [0.5, 0.35, 0.6], g: 100 },
        { id: 'eye', kind: 'lens', material: 'glass', channel: 2, pos: [0.6, -0.45, 1.655], radius: 0.13, thick: 0.06, g: 60 },
        { id: 'nest', kind: 'cloud', material: 'light', body: false, g: 360, points: (j, count) => { const k = j % 4; const s = 0.7 ** (k + 1); const u = (j / count) * 4 % 1; const p = u < 0.25 ? [u * 4, 0] : u < 0.5 ? [1, (u - 0.25) * 4] : u < 0.75 ? [1 - (u - 0.5) * 4, 1] : [0, 1 - (u - 0.75) * 4]; return [0.6 + (p[0] - 0.5) * 1.5 * s, -0.55 + (p[1] - 0.5) * 1.0 * s, 0.1]; } },
      ];
      for (let k = 0; k < NM; k += 1) {
        const { pos, rot } = MIRROR(k);
        out.push({ id: `mirror${k}`, kind: 'slab', material: 'glass', tint: '#cfd8e2', channel: 1, pos, rot, size: [1.2, 1.7, 0.05], alpha: k < m ? 1 : 0, g: 140 });
        out.push({ id: `stand${k}`, kind: 'bar', material: 'iron', channel: 1, a: [pos[0], -1.9, pos[2]], b: [pos[0], pos[1] - 0.85, pos[2]], thick: 0.04, alpha: k < m ? 1 : 0, g: 40 });
      }
      return out;
    },
    labels: (local, end) => {
      const m = mirrorsAt(local); const hid = hiddenAfter(m);
      return [
        { id: 'hid', text: `${m} mirror${m === 1 ? '' : 's'} · hidden: ${hid.at(-1)}`, at: [0.6, 2.2, 0], tone: 'ember', size: 'xs', alpha: end(1.0) },
        { id: 'h20', text: `after 20 mirrors, ${hiddenAfter(20).length} parts still hidden`, at: [0.6, 1.8, 0], tone: 'gold', size: 'xs', alpha: fadeIn(local, 17.0, 17.6) * end(0) },
        { id: 'prog', text: 'program: printed · interpreter, processor: not', at: [0.6, 2.6, 0], tone: 'light', size: 'xs', alpha: fadeIn(local, 22.4, 23.0) * end(0) },
      ];
    },
  },
  ceci: {
    layout: (local) => {
      const r = lineFor(local);
      const under = r === 'drawing' ? { a: [-1.3, -0.45, 0.14], b: [1.0, -0.45, 0.14] } : r === 'painting' ? { a: [-CF.w / 2, CF.c[1] - CF.h / 2 - 0.15, 0.14], b: [CF.w / 2, CF.c[1] - CF.h / 2 - 0.15, 0.14] } : { a: [-0.7, 2.05, 0.6], b: [0.9, 2.05, 0.6] };
      return [
        { id: 'wall', kind: 'slab', material: 'stone', channel: 1, pos: [0, 0.4, -0.3], size: [8.0, 4.6, 0.2], g: 600 },
        ...frame('cf', { ...CF, c: [CF.c[0], CF.c[1], 0] }, 0.1),
        { id: 'canvas', kind: 'slab', material: 'chalk', channel: 1, pos: [0, CF.c[1], -0.06], size: [CF.w - 0.2, CF.h - 0.2, 0.04], g: 300 },
        ...pipe('painted', [0.3, 0.75, 0.18], 2, 1.6),
        { id: 'words', kind: 'text', text: 'Ceci n\'est pas une pipe', font: 'serif', material: 'iron', channel: 2, pos: [0, -0.75, 0.08], height: 0.34, g: 600 },
        floated({ id: 'underline', kind: 'bar', material: 'iron', channel: 3, ...under, thick: 0.03, g: 60 }, 'a pointer under what "this" names: a diagram of the reading, not a thing'),
        ...pipe('real', [0.3, 2.3, 0.6], 3, 1.2).map((p) => ({ ...p, alpha: fadeIn(local, 17.2, 18.4) })),
        // the real pipe rests on a thin peg from the wall, under its bowl
        strut('ceci-real-peg', [0.36, 2.154, -0.2], [0.36, 2.154, 0.62], { channel: 3, alpha: fadeIn(local, 17.2, 18.4) }),
      ];
    },
    labels: (local, end) => {
      const r = REFERENTS.find((x) => x.id === lineFor(local));
      return [
        { id: 'tr', text: 'this is not a pipe', at: [0, -1.25, 0.3], tone: 'light', size: 'xs', alpha: end(1.0) },
        { id: 'ref', text: local < 5.4 ? '' : `"this" = ${r.name}: ${ceci(r) ? 'true' : 'false'}${r.holdsSentence ? ', and it holds itself' : ''}`, at: [0, 3.15, 0.4], tone: ceci(r) ? 'gold' : 'ember', size: 'xs', alpha: end(5.6) },
      ];
    },
  },
};

export const INDEX = indexOf(PLAY);
export const CREDIT = Object.freeze({
  text: 'The Treachery of Images; Notebook for Anna Magdalena Bach (BWV 515); Limerick (poetry), Wikipedia, CC BY-SA 4.0',
  href: 'https://en.wikipedia.org/wiki/The_Treachery_of_Images',
  note: 'A deep dive of episode 16. No Magritte painting is reproduced: the paintings, verses and limericks are our own. Every level tag, rhyme scheme, hidden part and truth value is computed.',
});

const EXPECT = ['AABBX', ...Array(12).fill('AABBA'), 'AABBX', 'AABBX', 'AABBX', 'AABBA', 'AABBA', 'AABBA', 'AABBA'];
export const PROOFS = Object.freeze({
  'loops.crossings': P('for every sequence of one to eight moves in or out of a painting, the pipe\'s level tag is real exactly when its last effective crossing took it out', () => {
    let cases = 0;
    for (let n = 1; n <= 8; n += 1) for (let code = 0; code < 2 ** n; code += 1) {
      const moves = Array.from({ length: n }, (_, i) => ((code >> i) & 1 ? 'out' : 'in')); cases += 1;
      const tags = crossings(moves); let lv = 'painted';
      for (let i = 0; i < n; i += 1) { if (moves[i] === 'out') lv = 'real'; else lv = 'painted'; if (tags[i] !== lv) return fail(cases, moves.join(' ')); }
    }
    return { ok: true, cases };
  }, { cases: 510, domain: 'every sequence of 1 to 8 moves (2 + 4 + ... + 256)' }),
  'loops.rhyme': P('each of twenty original limericks is classified by its rhymes, matching a hand-made list: the crab\'s song is AABBX, its last line refusing the rhyme it promises', () => {
    let cases = 0;
    for (const [i, l] of LIMERICKS.entries()) { cases += 1; if (scheme(l) !== EXPECT[i]) return fail(cases, `limerick ${i}: ${scheme(l)}`); }
    return { ok: true, cases };
  }, { cases: 20, domain: 'the twenty limericks' }),
  'loops.clay': P('the poem\'s comparison pairs six properties of the pipe with six of the smoker, one to one', () => {
    let cases = 0; const a = new Set(); const b = new Set();
    for (const c of CLAY) { cases += 1; if (a.has(c.pipe) || b.has(c.mortal)) return fail(cases, c.pipe); a.add(c.pipe); b.add(c.mortal); }
    return { ok: true, cases };
  }, { cases: 6, domain: 'the six pairs' }),
  'loops.hidden': P('with 1 to 20 mirrors round a camera filming its set, some part is always hidden, and the newest mirror\'s back is among the hidden', () => {
    let cases = 0;
    for (let k = 1; k <= 20; k += 1) { cases += 1; const h = hiddenAfter(k); if (!h.length || !h.includes(`back of mirror ${k}`)) return fail(cases, `${k} mirrors`); }
    return { ok: true, cases };
  }, { cases: 20, domain: '1 to 20 mirrors' }),
  'loops.ceci': P('"this is not a pipe" is true of the painted pipe and of the whole painting (which holds the sentence itself), and false of a real pipe', () => {
    let cases = 0; const want = { drawing: true, painting: true, real: false };
    for (const r of REFERENTS) { cases += 1; if (ceci(r) !== want[r.id]) return fail(cases, r.id); }
    return { ok: true, cases };
  }, { cases: 3, domain: 'the three referents of "this"' }),
});

export const CAST = Object.freeze([
  part('an object crossing levels', 'bridge', 'root', 'smoke', 'a thing moves from the level of pictures to the level of things', 'a briar pipe carried out of a painting, as across a bridge', 'loops.crossings',
    'a bridge joins two real banks; a painted pipe has no real bank to come from'),
  part('lines climbing to a rhyme', 'ladder', 'root', 'ladder', 'each line\'s last word takes the next rung of the rhyme scheme', 'an oak ladder with a word on each rung, the top one left empty', 'loops.rhyme',
    'a ladder cannot comment on itself; the song\'s last line does, and the listener fills the rung'),
  part('a life burning down', 'candle', 'chalk', 'ladder', 'the poem maps the pipe\'s clay, ash and fragility onto a mortal life', 'a white clay pipe burning down, as a candle burns', 'loops.clay',
    'a pipe can be replaced; the poem\'s point is that a life cannot'),
  part('a picture that tries to hold its own source', 'mirror tunnel', 'glass', 'mirrors', 'each mirror shows one hidden part and hides its own back', 'mirrors round a camera filming its own screen', 'loops.hidden',
    'the camera filming this film is in none of the mirrors: the film\'s own missing back'),
  part('a sentence pointing at its own picture', 'echo', 'iron', 'ceci', '"this" may name the pipe, the painting with the sentence in it, or a real pipe', 'iron words under a painted pipe, answering differently as "this" moves', 'loops.ceci',
    'an echo repeats one sound; the sentence changes its truth with what "this" picks out'),
]);

const filmOf = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });

// Our own models, said in the frame by the kit's model badge (docs/rebuild/geb-study/phase4/audit.md, section 7).
export const MODELS = Object.freeze({
  smoke: "our own painting, not Magritte's",
  ladder: "our own verses and limericks",
  mirrors: "our own pictures",
  ceci: "our own painting, not Magritte's",
});
export const makeEpisode = (o) => withModels(filmOf(o), MODELS);
