/**
 * Episode 16, deep dive 3: "Jars that hold their own labels" (plan s1.dv4, docs/rebuild/geb-study/coverage/s1.json). It
 * branches from the two cards and goes back to where the book first meets these loops: Russell's paradox as a pantry of
 * glass jars that may hold the slip of their own name; Grelling's paradox as brass words dropping into two bowls; the
 * liar spread over a ring of signposts tied by a ribbon with one half-twist per false claim; the cure by levels as a
 * stone tower whose floors may only hold what lies below; and the price of that cure, a sentence above the roof with no
 * floor to stand on. Every table, count, sort and level is computed (js/core/geb/paradox-cinema.js).
 */
import { withModels } from '../dive-kit.js';
import { tables, russellRow, russellFits, ADJECTIVES, autological, sortAdjectives, heterologicalHorns, chainFits, levelsOf, hasCycle } from '../../core/geb/paradox-cinema.js';
import { sidesAfterLap } from '../../core/geb/strange-cinema.js';
import { makeDive, indexOf, part, P, fail } from './ep16-kit.js';
import { legs, lathePair, bracket, rod, pin, floated, phonedPlay } from './ep16-stand-b.js';

// ---- computed facts shown on screen -------------------------------------------------------------------------------
const TABLE_COUNT = tables(3).length; // 512
const SORT = sortAdjectives();
const SHOWN = ['pentasyllabic', 'bisyllabic', 'unhyphenated', 'hyphenated', 'seventeen-lettered', 'monosyllabic'].map((w) => ADJECTIVES.find((a) => a.word === w));
const reason = (a) => (/syllab/.test(a.word) ? `${a.syllables} syllables` : /letter/.test(a.word) ? `${a.word.replace(/[^a-z]/g, '').length} letters` : a.word.includes('-') ? 'no hyphen in it' : 'no hyphen');
const PAIR = [false, true]; const FOUR = [true, false, true, false];
const LOOPS = []; for (let len = 1; len <= 4; len += 1) for (let mask = 0; mask < 2 ** len; mask += 1) LOOPS.push(Array.from({ length: len }, (_, i) => ((mask >> i) & 1) === 0));
const PARADOX = LOOPS.filter((c) => chainFits(c) === 0).length;
/** The grid's table: jar A holds A and C, B holds A, C holds B and C (diagonal: A yes, B no, C yes). */
const GRID = [[true, false, true], [true, false, false], [false, true, true]];
const R_ROW = russellRow(GRID);

// ---- geometry -----------------------------------------------------------------------------------------------------
const SHELF_TOP = -0.86;
const shelf = (w = 8.6) => ({ id: 'shelf', kind: 'slab', material: 'stone', channel: 1, pos: [0, SHELF_TOP - 0.14, 0], size: [w, 0.28, 1.5], g: 700 });
// a jar is hollow glass with a floor (ep16-stand-b.js lathePair), so its slips lie on that floor
const jar = (id, x, { h = 1.36, r = 0.48, channel = 2 } = {}) => lathePair(id, x, SHELF_TOP, r, h, { channel });
const slip = (id, pos, material = 'chalk', tilt = 0) => ({ id, kind: 'slab', material, channel: 3, pos, size: [0.3, 0.42, 0.03], rot: [0, 0, tilt], g: 60 });
/** A slip lying on its jar's floor: its lowest corner just on the glass floor. */
const lying = (id, x, z, material, tilt) => slip(id, [x, SHELF_TOP + 0.052 + 0.21 * Math.cos(tilt) + 0.15 * Math.abs(Math.sin(tilt)), z], material, tilt);
const label = (id, text, x, y = SHELF_TOP - 0.14, h = 0.2) => ({ id, kind: 'text', text, font: 'serif', material: 'chalk', channel: 3, pos: [x, y, 0.87], height: h, g: 40 * text.replace(/\s/g, '').length });
const JX = [-2.7, 0, 2.7];
const R_SHELF_X = -1.9; // jar R's shelf, centred under R so the table beside it stays clear
const R_SHELF = { ...shelf(4.2), pos: [R_SHELF_X, SHELF_TOP - 0.14, 0] };

const TOP = (z = 11, y = 1.2, x = 0, ly = 0.1, span = 9.2) => ({ pos: [x, y, z], look: [0, ly, 0], span });

// the slip of R: it hovers at R's mouth, dips in and is pushed out (a pure function of time)
const R_X = -1.9; const R_H = 1.9; const RIM = SHELF_TOP + R_H;
const slipY = (local) => RIM - 0.05 + 0.75 * Math.sin(Math.max(0, local - 5.0) * 0.95);
const inside = (local) => slipY(local) < RIM - 0.2;

// the tower
const FLOOR_Y = (i) => -1.6 + i * 0.95; const TX = -0.9; const TW = 3.6; const TD = 2.0;
const FLOOR_NAMES = ['objects', 'sets of objects', 'sets of those sets', 'one type higher', 'and so on'];
const LANG_NAMES = ['object language', 'metalanguage', 'metametalanguage', '', ''];
function tower(withCubes = true) {
  const out = [];
  for (let i = 0; i < 5; i += 1) out.push({ id: `floor${i}`, kind: 'slab', material: 'stone', channel: 1, pos: [TX, FLOOR_Y(i), 0], size: [TW, 0.14, TD], g: 300 });
  for (const [dx, dz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) out.push({ id: `col${dx}${dz}`, kind: 'bar', material: 'stone', channel: 1, a: [TX + dx * (TW / 2 - 0.1), FLOOR_Y(0), dz * (TD / 2 - 0.1)], b: [TX + dx * (TW / 2 - 0.1), FLOOR_Y(4), dz * (TD / 2 - 0.1)], thick: 0.08, g: 90 });
  // short iron feet carry the ground floor, one under each column
  for (const [dx, dz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) out.push(rod(`tower-foot${dx}${dz}`, [TX + dx * (TW / 2 - 0.1), FLOOR_Y(0) - 0.07, dz * (TD / 2 - 0.1)], { channel: 1 }));
  for (let i = 1; i < 5; i += 1) {
    out.push({ id: `pane${i}`, kind: 'slab', material: 'glass', channel: 2, pos: [TX - TW / 2 - 0.05, FLOOR_Y(i) - 0.45, 0], size: [0.04, 0.55, 1.3], rot: [0, 0, -0.35], g: 90 });
    // each pane hangs from the edge of the floor above it on a short bracket (its top edge, turned with it)
    const top = [TX - TW / 2 - 0.05 + 0.275 * Math.sin(0.35), FLOOR_Y(i) - 0.45 + 0.275 * Math.cos(0.35), 0];
    out.push(bracket(`pane${i}-bracket`, top, [TX - TW / 2 + 0.06, FLOOR_Y(i) - 0.07, 0], { channel: 2 }));
  }
  if (withCubes) {
    // objects on the ground floor; on each floor above, a glass cube for a set holding only things below it
    out.push({ id: 'objects', kind: 'spheres', material: 'stone', channel: 1, points: [[TX - 1.0, FLOOR_Y(0) + 0.2, 0.3], [TX - 0.4, FLOOR_Y(0) + 0.2, -0.2], [TX + 0.3, FLOOR_Y(0) + 0.2, 0.4]], radius: 0.13, g: 90 });
    for (let i = 1; i < 4; i += 1) out.push({ id: `cube${i}`, kind: 'slab', material: 'glass', channel: 2, pos: [TX + 0.6 - i * 0.3, FLOOR_Y(i) + 0.27, 0.2], size: [0.4, 0.4, 0.4], g: 110 });
  }
  return out;
}
const beams = () => ({
  id: 'beams', kind: 'cloud', material: 'light', body: false, g: 900,
  points: (j, count) => { const i = 1 + (j % 4); const u = ((j * 7919) % count) / count; const x = TX - TW / 2 - 0.05 + u * 1.6; return [x, FLOOR_Y(i) - 0.45 - u * 0.5, ((j * 104729) % 97) / 97 - 0.5]; },
});

// ring of signposts tied by a ribbon
const CHART_WHY = 'a chart of all thirty short loops, drawn in the air beside the tower';
const TABLE_WHY = 'marks in a drawn table: a filled cell, not a thing on a shelf';
const RING = (c, r, n) => Array.from({ length: n }, (_, i) => { const a = -Math.PI / 2 + (i / n) * Math.PI * 2; return [c[0] + r * Math.cos(a), 0, c[2] + r * Math.sin(a)]; });
// the ribbon runs round the outside of its posts, touching each, not through them
const RIB = 0.07;
const bandPath = (c, r) => Array.from({ length: 48 }, (_, i) => { const a = -Math.PI / 2 + (i / 48) * Math.PI * 2; return [c[0] + (r + RIB) * Math.cos(a), 0.05, c[2] + (r + RIB) * Math.sin(a)]; });
const LC = [-2.5, 0, 0]; const RC = [2.5, 0, 0]; const LR = 1.0; const RR = 1.4;
function posts(c, r, claims) {
  const pts = RING(c, r, claims.length); const out = [];
  pts.forEach((p, i) => {
    out.push({ id: `post${c[0]}-${i}`, kind: 'bar', material: 'root', channel: 1, a: [p[0], -1.85, p[2]], b: [p[0], 0.45, p[2]], thick: 0.06, g: 80 });
    out.push({ id: `board${c[0]}-${i}`, kind: 'slab', material: claims[i] ? 'chalk' : 'wax', ...(claims[i] ? {} : { tint: '#b4553a' }), channel: 3, pos: [p[0], 0.6, p[2]], size: [0.6, 0.32, 0.06], g: 80 });
  });
  return out;
}
/** Walking round a ring: a sentence's truth passes on unchanged over a "true" claim and flips over a "false" one. */
const walk = (claims, start = true) => claims.reduce((acc, c) => [...acc, c ? acc.at(-1) : !acc.at(-1)], [start]);
const beadOn = (c, r, u) => { const a = -Math.PI / 2 + u * Math.PI * 2; return [c[0] + (r + RIB) * Math.cos(a), 0.24, c[2] + (r + RIB) * Math.sin(a)]; };

// what a phone shows at each caption: [arrives at, look, span] (js/core/cinema/phone.js; ep07-stand.js phonedPlay)
const FRAMES = Object.freeze({
  pantry: [[0, [0.03, 1.32, -0.17], 9.2], [6.2, [-0.02, -0.61, 0.05], 8.2]],
  jarR: [[0, [-0.02, 1.6, -0.1], 9.21], [6.2, [-0.81, 0.07, 0.07], 7.68], [17.5, [-0.47, 0.05, 0.06], 7.68]],
  trays: [[0, [0.02, 1.37, -0.13], 9.4], [8.2, [0.04, 0.23, -0.01], 9.4]],
  posts: [[0, [0.02, 1.2, -0.47], 8.6], [7, [0.09, -0.53, 0.36], 8.6]],
  tower: [[0, [-0.63, 0.26, 0], 7.6], [11.2, [-0.63, 1.6, 0], 7.6], [16.6, [-0.76, 2.66, -0.15], 7.6], [21.8, [-0.7, 1.0, 0], 7.0]],
  plaque: [[0, [0.15, 3.47, -0.2], 9.4], [6, [0.41, 1.33, 0.18], 7.15], [11.2, [0.31, 1.39, 0.26], 6.5], [16.8, [0.9, 1.8, 0.1], 8.0]],
});
export const PLAY = Object.freeze(phonedPlay({
  id: 'ep16d3',
  title: 'Jars that hold their own labels',
  scenes: [
    {
      id: 'pantry', dur: 26, title: 'A pantry of sets',
      beats: [
        { at: 0.4, say: 'A shelf of glass jars: each jar a set, each label its name.' },
        { at: 5.4, say: 'The jar of walruses is no walrus: its own slip is not inside.' },
        { at: 10.6, say: 'The jar of all jars is a jar: it holds its own slip.' },
        { at: 15.6, say: 'All but the lamp: it is not the lamp, so it holds itself.' },
        { at: 20.8, say: 'Every jar holds its own slip or it does not. Never both.' },
      ],
      camera: [{ at: 2, ...TOP(11.2, 1.4) }, { at: 26, ...TOP(10.6, 1.0, 0.6) }],
      shots: [{ at: 0.4, dur: 3.4, stagger: 0.6, lift: 0.9 }],
    },
    {
      id: 'jarR', dur: 32, title: 'Jar R',
      beats: [
        { at: 0.4, say: 'Now jar R: it gathers every jar that lacks its own slip.' },
        { at: 5.4, say: 'Drop R\'s slip in: then R holds itself, so it does not belong.', concept: 'Russell\'s paradox' },
        { at: 10.6, say: 'Take it out: then R lacks itself, so it must go in.' },
        { at: 15.6, say: 'Why no filling works: R must differ from each jar at its own slip.' },
        { at: 21.0, say: `All ${TABLE_COUNT} ways to fill three jars: R matches none of them.` },
        { at: 26.0, say: 'The guilty step: assuming any rule at all makes a jar.' },
      ],
      camera: [{ at: 2, ...TOP(10.6, 1.6, -0.6, 0.4) }, { at: 14, ...TOP(11.0, 1.4, 0.4, 0.5, 9.6) }, { at: 32, ...TOP(11.4, 1.6, 0.2, 0.5, 9.6) }],
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.9 }, { at: 14.0, dur: 2.6, stagger: 0.5, lift: 0.6 }],
    },
    {
      id: 'trays', dur: 30, title: 'Words that describe themselves',
      beats: [
        { at: 0.4, say: 'The same loop in words: does an adjective describe itself?' },
        { at: 5.2, say: 'Pentasyllabic has five syllables: it does. Bisyllabic has four: it does not.' },
        { at: 10.6, say: 'Self-describing words are autological; the rest are heterological.', concept: 'Grelling\'s paradox' },
        { at: 15.8, say: 'Now heterological itself. If it is heterological, it describes itself.' },
        { at: 21.0, say: 'Then it is autological. And if autological, heterological. Neither bowl.' },
        { at: 26.0, say: 'Words for jars, describing for holding: the same knot, exactly.' },
      ],
      camera: [{ at: 2, ...TOP(11.0, 1.2, 0, 0.2, 9.4) }, { at: 30, ...TOP(10.6, 1.0, -0.5, 0.2, 9.4) }],
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }],
    },
    {
      id: 'posts', dur: 28, title: 'Signposts',
      beats: [
        { at: 0.4, say: 'Two signposts. One says: the next is false. The other: the next is true.' },
        { at: 6.2, say: 'Neither is guilty alone. The paradox lives in how they point.' },
        { at: 11.4, say: 'Carry true round the ring: each false claim flips it.' },
        { at: 16.6, say: 'An odd number of flips, and no labels fit. Even, and they do.' },
        { at: 22.0, say: 'A loop may run through many posts, so banning it means finding it.' },
      ],
      camera: [{ at: 2, pos: [0, 4.4, 9.4], look: [0, 0.2, 0], span: 8.6 }, { at: 28, pos: [0.8, 3.8, 9.0], look: [0, 0.2, 0], span: 8.6 }],
      shots: [{ at: 0.4, dur: 3.2, stagger: 0.6, lift: 0.9 }],
    },
    {
      id: 'tower', dur: 30, title: 'A tower of types',
      beats: [
        { at: 0.4, say: 'Russell and Whitehead\'s cure: a tower of types.', concept: 'theory of types' },
        { at: 5.0, say: 'Objects at the bottom; each floor holds only things from floors below.' },
        { at: 10.4, say: 'No jar can hold itself here. And R finds no floor at all.' },
        { at: 15.8, say: 'Languages too: object language, then a metalanguage above it, and so on.' },
        { at: 21.0, say: 'Two cards pointing at each other would each need the higher floor.' },
        { at: 25.6, say: 'Levels can be given exactly when nothing loops.' },
      ],
      camera: [{ at: 2, pos: [5.6, -0.6, 8.6], look: [-0.6, -0.8, 0], span: 7.6 }, { at: 16, pos: [5.4, 1.6, 8.4], look: [-0.6, 0.6, 0], span: 7.6 }, { at: 30, pos: [5.0, 3.4, 8.6], look: [-0.6, 1.6, 0], span: 7.6 }],
      shots: [{ at: 0.4, dur: 3.2, stagger: 0.6, lift: 0.9 }],
    },
    {
      id: 'plaque', dur: 30, title: 'Above the roof',
      beats: [
        { at: 0.4, say: 'Above the roof floats a plaque that explains the tower.' },
        { at: 5.2, say: 'It speaks of every floor, so no floor can hold it.' },
        { at: 10.4, say: 'Even "in this book I criticise types" is forbidden twice: book and author.' },
        { at: 16.0, say: 'Banning every loop is overkill: some loops are harmless, even useful.' },
        { at: 21.4, say: `All 30 short loops are banned; only ${PARADOX} are paradoxes.` },
        { at: 26.0, say: 'The trouble is a loop with an odd count of denials.' },
      ],
      camera: [{ at: 2, pos: [4.6, 3.8, 9.4], look: [0.2, 2.2, 0], span: 9.4 }, { at: 30, pos: [3.2, 4.4, 9.8], look: [0.6, 2.6, 0], span: 9.6 }],
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }],
    },
  ],
}, FRAMES));

// ---- the sets: pieces at a moment ----------------------------------------------------------------------------------
const SETS = {
  pantry: {
    layout: () => [
      shelf(), ...legs('pantry-shelf', shelf(), { inset: 0.5 }),
      ...jar('walrus', JX[0]), ...jar('all', JX[1]), ...jar('lamp', JX[2]),
      { id: 'walruses', kind: 'spheres', material: 'stone', channel: 1, points: [[JX[0] - 0.2, SHELF_TOP + 0.21, 0.1], [JX[0] + 0.18, SHELF_TOP + 0.21, -0.1], [JX[0], SHELF_TOP + 0.47, 0]], radius: 0.16, g: 120 },
      lying('all-own', JX[1] - 0.12, 0.05, 'gold', 0.08), lying('all-w', JX[1] + 0.17, -0.08, 'chalk', -0.1), lying('all-l', JX[1] + 0.02, -0.12, 'chalk', 0.2),
      lying('lamp-own', JX[2] + 0.1, 0.05, 'gold', -0.1), lying('lamp-w', JX[2] - 0.16, -0.1, 'chalk', 0.12),
      label('l-walrus', 'walruses', JX[0]), label('l-all', 'all jars', JX[1]), label('l-lamp', 'all but the lamp', JX[2]),
    ],
    labels: (local, end) => [
      { id: 'k0', text: 'lacks its own slip', at: [JX[0], 1.35, 0], tone: 'light', alpha: end(5.6) },
      { id: 'k1', text: 'holds its own slip', at: [JX[1], 1.35, 0], tone: 'gold', alpha: end(10.8) },
      { id: 'k2', text: 'holds its own slip', at: [JX[2], 1.35, 0], tone: 'gold', alpha: end(15.8) },
      { id: 'kind0', text: 'run-of-the-mill', at: [JX[0], 1.75, 0], tone: 'dim', size: 'xs', alpha: end(21.0) },
      { id: 'kind1', text: 'self-swallowing', at: [JX[1], 1.75, 0], tone: 'dim', size: 'xs', alpha: end(21.0) },
      { id: 'kind2', text: 'self-swallowing', at: [JX[2], 1.75, 0], tone: 'dim', size: 'xs', alpha: end(21.0) },
      { id: 'own', text: 'gold slip: its own name', at: [0, -2.05, 0.8], tone: 'gold', size: 'xs', alpha: end(10.8) },
    ],
  },
  jarR: {
    layout: (local) => {
      const cells = []; const rbeads = [];
      for (let i = 0; i < 3; i += 1) for (let j = 0; j < 3; j += 1) if (GRID[i][j]) cells.push(cellAt(i, j));
      R_ROW.forEach((v, j) => { if (v) rbeads.push(cellAt(3.25, j)); });
      return [
        R_SHELF, ...legs('jarR-shelf', R_SHELF, { inset: 0.5 }), ...jar('R', R_X, { h: R_H, r: 0.7 }),
        floated({ id: 'r-slip', kind: 'slab', material: 'gold', channel: 2, pos: [R_X + 0.05, slipY(local), 0.1], size: [0.4, 0.55, 0.03], rot: [0, 0, 0.15 * Math.sin(local * 1.3)], g: 80 }, 'the slip is dropped in and pushed out by the argument, caught mid-move'),
        { ...label('l-R', 'R', R_X, SHELF_TOP - 0.14, 0.22) },
        { id: 'rule', kind: 'text', text: 'any rule makes a jar', font: 'serif', material: 'chalk', channel: 2, pos: [R_X, 2.05, 0], height: 0.3, g: 640 },
        floated({ id: 'strike', kind: 'bar', material: 'rust', channel: 1, a: [R_X - 1.6, 2.06, 0.1], b: [R_X + 1.6, 2.04, 0.1], thick: 0.035, alpha: span01(local, 26.6, 27.6), g: 60, strikes: 'a rust line strikes the false claim through' }, 'a line struck through the words, not a thing'),
        { id: 'grid', kind: 'grid', material: 'brass', channel: 3, xs: [0, 1, 2, 3].map((k) => GX + k * GC), ys: [0, 1, 2, 3].map((k) => GY - k * GC), z: 0, thick: 0.02, from: 1, g: 300 },
        floated({ id: 'holds', kind: 'spheres', material: 'glass', channel: 3, points: cells, radius: 0.16, from: 1, g: 160 }, TABLE_WHY),
        floated({ id: 'r-row', kind: 'spheres', material: 'gold', channel: 3, points: rbeads, radius: 0.16, from: 1, g: 80 }, TABLE_WHY),
        { id: 'r-frame', kind: 'grid', material: 'brass', channel: 3, xs: [0, 1, 2, 3].map((k) => GX + k * GC), ys: [GY - 3.25 * GC + GC / 2, GY - 3.25 * GC - GC / 2], z: 0, thick: 0.02, from: 1, g: 120 },
        ...[GX, GX + 3 * GC].map((x, k) => rod(`jarR-table-leg${k}`, [x, GY - 3.25 * GC - GC / 2 - 0.02, -0.045], { channel: 3, from: 1 }, { thick: 0.022 })),
      ];
    },
    labels: (local, end) => {
      const s = local < 5 ? '' : inside(local) ? 'in: R holds itself, so it must leave' : slipY(local) > RIM + 0.2 ? 'out: R lacks itself, so it belongs' : '';
      const out = [
        { id: 'state', text: s, at: [R_X, 2.75, 0], tone: inside(local) ? 'ember' : 'gold', alpha: end(5.0) * (local < 14 ? 1 : 1 - span01(local, 14, 15)) },
        { id: 'rname', text: 'R: jars lacking their own slip', at: [R_X, SHELF_TOP - 0.62, 0.8], tone: 'light', size: 'xs', alpha: end(1.4) },
      ];
      if (local > 15) {
        ['A', 'B', 'C'].forEach((n, k) => {
          out.push({ id: `col${n}`, text: n, at: [GX + (k + 0.5) * GC, GY + 0.35, 0], tone: 'light', size: 'xs', alpha: end(15.4) });
          out.push({ id: `row${n}`, text: `${n} holds`, at: [GX - 0.55, GY - (k + 0.5) * GC, 0], tone: 'light', size: 'xs', alpha: end(15.4) });
        });
        out.push({ id: 'rowR', text: 'R holds', at: [GX - 0.55, GY - 3.25 * GC, 0], tone: 'gold', size: 'xs', alpha: end(16.4) });
        out.push({ id: 'diag', text: 'R flips the diagonal', at: [GX + 1.5 * GC, GY - 4.25 * GC, 0], tone: 'gold', size: 'xs', alpha: end(17.6) });
        out.push({ id: 'count', text: `${TABLE_COUNT} fillings: R fits ${tables(3).filter((t) => russellFits(t) >= 0).length}`, at: [GX + 1.5 * GC, GY + 0.85, 0], tone: 'ember', size: 'xs', alpha: end(21.2) });
      }
      return out;
    },
  },
  trays: {
    layout: (local) => {
      const bowls = [
        { id: 'bowl-auto', kind: 'bowl', material: 'gold', channel: 1, pos: [-2.4, -0.95, 0], radius: 1.25, depth: 0.55, g: 500 },
        { id: 'bowl-het', kind: 'bowl', material: 'iron', channel: 1, pos: [2.4, -0.95, 0], radius: 1.25, depth: 0.55, g: 500 },
      ];
      const hoppers = [
        { id: 'hopper-l', kind: 'bar', material: 'brass', channel: 3, a: [-0.8, 2.6, 0], b: [-0.2, 1.9, 0], thick: 0.06, g: 120 },
        { id: 'hopper-r', kind: 'bar', material: 'brass', channel: 3, a: [0.8, 2.6, 0], b: [0.2, 1.9, 0], thick: 0.06, g: 120 },
      ];
      const out = [
        ...bowls, ...bowls.flatMap((b) => pin(`trays-${b.id}-stem`, b, { up: 0.002 })),
        // the hopper stands on two thin posts behind its arms, out of the words' way
        ...hoppers, ...hoppers.map((h) => rod(`trays-${h.id}-post`, [h.a[0], h.a[1], -0.085], h)),
        bracket('trays-chute-bracket', [-0.14, 1.95, -0.1], [-0.17, 1.92, -0.085], { channel: 2 }),
      ];
      const counts = { auto: 0, het: 0 };
      SHOWN.forEach((a, i) => {
        const t0 = 4.2 + i * 2.1; const isAuto = autological(a); const side = isAuto ? 'auto' : 'het'; const k = counts[side]; counts[side] += 1;
        const end = [isAuto ? -2.4 : 2.4, -0.7 + k * 0.32, 0.15]; const start = [0, 1.7, 0.15];
        const u = span01(local, t0, t0 + 1.3); const e = u * u;
        const p = [start[0] + (end[0] - start[0]) * e, start[1] + (end[1] - start[1]) * e + 0.6 * Math.sin(Math.PI * u), 0.15];
        out.push({ id: `w-${a.word}`, kind: 'text', text: a.word, font: 'serif', material: isAuto ? 'gold' : 'iron', channel: 2, pos: p, height: 0.3, grains: false, alpha: span01(local, t0 - 0.6, t0) });
      });
      // "heterological" falls last and bounces from rim to rim, finding no bowl
      const hu = Math.max(0, local - 16.0); const hx = 1.9 * Math.sin(hu * 1.6); const hy = 0.45 + 0.7 * Math.abs(Math.cos(hu * 1.6));
      out.push({ id: 'w-het', kind: 'text', text: 'heterological', font: 'serif', material: 'brass', channel: 2, pos: local < 16 ? [0, 1.7, 0.15] : [hx, hy, 0.15], height: 0.34, grains: false, alpha: span01(local, 15.2, 16.0) });
      out.push({ id: 'chute-mark', kind: 'disc', material: 'brass', channel: 2, pos: [0, 1.95, -0.1], radius: 0.14, thick: 0.05, g: 70 });
      return out;
    },
    labels: (local, end) => {
      const out = [
        { id: 'ba', text: 'describes itself · autological', at: [-2.4, -2.05, 0.8], tone: 'gold', alpha: end(10.8) },
        { id: 'bh', text: 'does not · heterological', at: [2.4, -2.05, 0.8], tone: 'light', alpha: end(10.8) },
      ];
      SHOWN.forEach((a, i) => {
        const t0 = 4.2 + i * 2.1;
        out.push({ id: `r${i}`, text: `${a.word}: ${reason(a)}`, at: [autological(a) ? -2.4 : 2.4, 0.5 + 0.0, 0], tone: autological(a) ? 'gold' : 'light', size: 'xs', alpha: fadeIn(local, t0 + 1.2, t0 + 1.6) * (1 - fadeIn(local, t0 + 2.9, t0 + 3.3)) });
      });
      const horns = heterologicalHorns();
      out.push({ id: 'h1', text: `if ${horns[0].suppose}, then ${horns[0].forces}`, at: [0, 2.85, 0], tone: 'ember', size: 'xs', alpha: fadeIn(local, 16.4, 17.0) * (1 - fadeIn(local, 21.0, 21.4)) });
      out.push({ id: 'h2', text: `if ${horns[1].suppose}, then ${horns[1].forces}`, at: [0, 2.85, 0], tone: 'ember', size: 'xs', alpha: fadeIn(local, 21.4, 21.8) * (1 - fadeIn(local, 25.8, 26.2)) });
      out.push({ id: 'tally', text: `${ADJECTIVES.length} adjectives: ${SORT.auto.length} auto, ${SORT.hetero.length} hetero`, at: [0, 2.85, 0], tone: 'light', size: 'xs', alpha: fadeIn(local, 26.2, 26.8) * end(0) });
      return out;
    },
  },
  posts: {
    layout: (local) => [
      { id: 'ground', kind: 'slab', material: 'stone', channel: 1, pos: [0, -1.95, 0], size: [9.4, 0.12, 3.6], g: 500 },
      ...posts(LC, LR, PAIR), ...posts(RC, RR, FOUR),
      { id: 'ribbon-l', kind: 'band', material: 'thread', channel: 2, path: bandPath(LC, LR), width: 0.32, twist: PAIR.filter((c) => !c).length, closed: true, g: 420 },
      { id: 'ribbon-r', kind: 'band', material: 'thread', channel: 2, path: bandPath(RC, RR), width: 0.32, twist: FOUR.filter((c) => !c).length, closed: true, g: 520 },
      { id: 'beads', kind: 'spheres', material: 'glass', channel: 2, points: [beadOn(LC, LR, lap(local)), beadOn(RC, RR, lap(local))], radius: 0.13, g: 60 },
    ],
    labels: (local, end) => {
      const out = [];
      const tell = (c, r, claims, side) => {
        RING(c, r, claims.length).forEach((p, i) => out.push({ id: `${side}c${i}`, text: claims[i] ? 'next: true' : 'next: false', at: [p[0], 0.98, p[2]], tone: claims[i] ? 'light' : 'ember', size: 'xs', alpha: end(1.0) }));
        const u = lap(local); const n = claims.length; const k = Math.min(n, Math.floor(u * n + 1e-9)); const vals = walk(claims);
        if (local > 11.4) out.push({ id: `${side}v`, text: k >= n ? `back: ${vals[n] ? 'true, fits' : 'false, clash'}` : `carrying: ${vals[k] ? 'true' : 'false'}`, at: [c[0], 2.0, c[2]], tone: k >= n && !vals[n] ? 'ember' : 'gold', size: 'xs', alpha: end(11.6) });
        out.push({ id: `${side}f`, text: `${n} posts, ${claims.filter((x) => !x).length} false: ${chainFits(claims)} fit`, at: [c[0], 2.5, c[2]], tone: chainFits(claims) ? 'gold' : 'ember', size: 'xs', alpha: end(16.8) });
      };
      tell(LC, LR, PAIR, 'L'); tell(RC, RR, FOUR, 'R');
      return out;
    },
  },
  tower: {
    layout: (local) => [
      ...tower(), beams(),
      floated({ id: 'R', kind: 'slab', material: 'gold', channel: 3, pos: [TX + 0.9, rY(local), 0.5], size: [0.45, 0.45, 0.45], rot: [0.3, local * 0.6, 0.2], g: 90 }, 'R is the set no floor can hold: it rises through the tower on purpose'),
      { id: 'card-a', kind: 'slab', material: 'chalk', channel: 3, pos: [TX + 1.2, FLOOR_Y(1) + 0.28, -0.4], size: [0.36, 0.42, 0.03], g: 60 },
      { id: 'card-b', kind: 'slab', material: 'wax', channel: 3, pos: [TX + 1.2, FLOOR_Y(2) + 0.28, -0.4], size: [0.36, 0.42, 0.03], g: 60 },
      { id: 'scatter', kind: 'cloud', material: 'ember', body: false, g: 260, points: (j, count) => { const a = (j / count) * Math.PI * 2; const r = 0.1 + 0.4 * (((j * 7919) % 101) / 101); return [TX + 1.2 + r * Math.cos(a), FLOOR_Y(2) - 0.12 - 0.15 * Math.abs(Math.sin(a)), -0.4 + r * Math.sin(a) * 0.6]; } },
    ],
    labels: (local, end) => {
      const out = [];
      for (let i = 0; i < 5; i += 1) {
        out.push({ id: `t${i}`, text: FLOOR_NAMES[i], at: [TX + TW / 2 + 0.25, FLOOR_Y(i) + 0.15, 1.0], tone: 'light', size: 'xs', alpha: end(5.0 + i * 0.4) * (1 - fadeIn(local, 15.4, 16.0)) });
        if (LANG_NAMES[i]) out.push({ id: `g${i}`, text: LANG_NAMES[i], at: [TX + TW / 2 + 0.25, FLOOR_Y(i) + 0.15, 1.0], tone: 'gold', size: 'xs', alpha: fadeIn(local, 16.0, 16.8) * end(0) });
      }
      out.push({ id: 'rno', text: 'R: no floor can hold it', at: [TX + 0.9, rY(local) + 0.55, 0.5], tone: 'gold', size: 'xs', alpha: fadeIn(local, 10.6, 11.4) * (1 - fadeIn(local, 15.0, 15.6)) });
      out.push({ id: 'ab', text: 'A above B, and B above A?', at: [TX + 1.2, FLOOR_Y(1) - 0.35, 1.0], tone: 'ember', size: 'xs', alpha: fadeIn(local, 21.2, 21.8) * end(0) });
      out.push({ id: 'lv', text: `${LEVEL_GRAPHS.filter((g) => levelsOf(g.n, g.edges)).length} of ${LEVEL_GRAPHS.length} graphs take levels: the loop-free`, at: [TX, FLOOR_Y(4) + 0.6, 0], tone: 'gold', size: 'xs', alpha: fadeIn(local, 25.8, 26.4) * end(0) });
      return out;
    },
  },
  plaque: {
    layout: (local) => [
      ...tower(false).filter((p) => !p.id.startsWith('pane')),
      ...[-0.25, 0.25].flatMap((z) => archPath(z).slice(1).map((b, i) => ({ id: `arch${z}-${i}`, kind: 'bar', material: 'stone', channel: 1, a: archPath(z)[i], b, thick: 0.08, g: 20 }))),
      floated({ id: 'plaque', kind: 'slab', material: 'chalk', channel: 2, pos: plaqueAt(local), size: [4.6, 0.7, 0.06], g: 300 }, 'it speaks of every floor, so no floor can hold it: the idea of the scene'),
      { id: 'pl-ban', kind: 'text', text: 'no sentence may speak of its own level', font: 'serif', material: 'iron', channel: 2, pos: add3(plaqueAt(local), [0, 0, 0.12]), height: 0.22, grains: false, alpha: 1 - fadeIn(local, 9.8, 10.4) },
      { id: 'pl-book', kind: 'text', text: 'In this book I criticise the theory of types', font: 'serif', material: 'iron', channel: 2, pos: add3(plaqueAt(local), [0, 0, 0.12]), height: 0.2, grains: false, alpha: fadeIn(local, 10.4, 11.0) * (1 - fadeIn(local, 15.6, 16.2)) },
      { id: 'pl-tower', kind: 'text', text: 'a theory of all levels stands on none', font: 'serif', material: 'iron', channel: 2, pos: add3(plaqueAt(local), [0, 0, 0.12]), height: 0.22, grains: false, alpha: fadeIn(local, 16.2, 16.8) },
      floated({ id: 'loops-ok', kind: 'spheres', material: 'ice', channel: 3, points: LOOPS.map((c, i) => [c, i]).filter(([c]) => chainFits(c) > 0).map(([c, i]) => loopBead(c, i)), radius: 0.09, g: 150, behindGlass: 'small clear ice beads on the chart lie over the words' }, CHART_WHY),
      floated({ id: 'loops-bad', kind: 'spheres', material: 'gold', channel: 3, points: LOOPS.map((c, i) => [c, i]).filter(([c]) => chainFits(c) === 0).map(([c, i]) => loopBead(c, i)), radius: 0.09, g: 150 }, CHART_WHY),
      floated({ id: 'ban', kind: 'bar', material: 'rust', channel: 1, a: [BX - 2.0, BY + 0.25, 0.25], b: [BX + 2.0, BY - 1.45, 0.25], thick: 0.04, alpha: span01(local, 21.6, 22.4), g: 60 }, 'a line struck through the chart, not a thing'),
    ],
    labels: (local, end) => {
      const p = plaqueAt(local);
      return [
        { id: 'nofloor', text: 'no floor beneath it', at: [p[0], p[1] - 0.65, 0.4], tone: 'ember', size: 'xs', alpha: end(5.4) },
        { id: 'twice', text: 'names the book and the author', at: [p[0], p[1] + 0.65, 0.4], tone: 'ember', size: 'xs', alpha: fadeIn(local, 11.0, 11.6) * (1 - fadeIn(local, 15.6, 16.0)) },
        { id: 'rows', text: 'loops of 1 to 4 sentences', at: [BX, BY + 0.6, 0], tone: 'light', size: 'xs', alpha: end(16.2) },
        { id: 'ice', text: 'clear: even denials, fits', at: [BX, BY - 1.75, 0], tone: 'light', size: 'xs', alpha: end(17.0) },
        { id: 'gold', text: 'gold: odd denials, paradox', at: [BX, BY - 2.15, 0], tone: 'gold', size: 'xs', alpha: end(17.6) },
      ];
    },
  },
};

const add3 = (a, b) => a.map((x, d) => x + b[d]);
function plaqueAt(local) { return [TX + 0.3 + 0.3 * Math.sin(local * 0.5), FLOOR_Y(4) + 1.45 + 0.15 * Math.sin(local * 0.8), 0]; }
function span01(local, a, b) { return Math.min(1, Math.max(0, (local - a) / (b - a))); }
function fadeIn(local, a, b) { const u = span01(local, a, b); return u * u * (3 - 2 * u); }
const GX = 0.9; const GY = 1.35; const GC = 0.68;
function cellAt(i, j) { return [GX + (j + 0.5) * GC, GY - (i + 0.5) * GC, 0.05]; }
function rY(local) { const u = Math.max(0, local - 9.6); return FLOOR_Y(0) + 0.4 + u * 0.95 - 0.25 * Math.sin(u * 2.2); }
function lap(local) { return span01(local, 11.6, 21.0); }
function archPath(z) { return Array.from({ length: 17 }, (_, i) => { const u = i / 16; return [TX + TW / 2 + u * 1.5, FLOOR_Y(4) + 0.9 * Math.sin(Math.PI * 0.62 * u), z]; }); }
const BX = 3.0; const BY = 4.7;
function loopBead(c, i) { const row = c.length - 1; const col = LOOPS.filter((d) => d.length === c.length).indexOf(c); return [BX + (col - (2 ** (row + 1) - 1) / 2) * 0.22, BY - row * 0.4, 0.1]; }

/** Graphs for the level solver: chains, trees and rings of membership or reference (seeded, so the same every run). */
export const LEVEL_GRAPHS = Object.freeze(Array.from({ length: 40 }, (_, k) => {
  const n = 2 + (k % 5); const edges = []; let s = 1234 + k * 97;
  const rnd = () => { s = (s * 1103515245 + 12345) % 2147483648; return s / 2147483648; };
  for (let a = 0; a < n; a += 1) for (let b = 0; b < n; b += 1) if (a !== b && rnd() < (k % 2 ? 0.25 : 0.4) && (k % 3 === 0 || a > b || rnd() < 0.15)) edges.push([a, b]);
  if (k === 0) edges.splice(0, edges.length, [0, 1], [1, 0]); // the two cards
  if (k === 1) edges.splice(0, edges.length, [1, 0], [2, 1]); // a tower of types
  return Object.freeze({ n, edges: Object.freeze(edges) });
}));

export const INDEX = indexOf(PLAY);
export const CREDIT = Object.freeze({
  text: 'Russell\'s paradox; Grelling–Nelson paradox; Type theory, Wikipedia, CC BY-SA 4.0',
  href: 'https://en.wikipedia.org/wiki/Russell%27s_paradox',
  note: 'A deep dive of episode 16. Captions are original; every table, sort, labelling and level is computed. The jars, words and tower are our own pictures.',
});

const EXPECT_AUTO = ['pentasyllabic', 'polysyllabic', 'unhyphenated', 'lowercase', 'fifteen-lettered', 'consonant-initial', 'nonpalindromic', 'seventeen-lettered'];
const RUSSELL_CASES = 2 + 16 + 512;
const CHAIN_CASES = [1, 2, 3, 4, 5, 6, 7, 8].reduce((a, n) => a + 2 ** n, 0);
export const PROOFS = Object.freeze({
  'loops.russell': P('over every membership table on one to three jars, no jar holds exactly the jars that do not hold themselves: it would differ from itself on its own slip', () => {
    let cases = 0;
    for (const n of [1, 2, 3]) for (const t of tables(n)) {
      cases += 1;
      if (russellFits(t) !== -1) return fail(cases, JSON.stringify(t));
      const r = russellRow(t);
      if (!t.every((row, i) => row[i] !== r[i])) return fail(cases, 'R does not flip the diagonal');
    }
    return { ok: true, cases };
  }, { cases: RUSSELL_CASES, domain: 'all membership tables on 1, 2 and 3 jars (2 + 16 + 512)' }),
  'loops.grelling': P('each of twenty adjectives is sorted by testing it on its own spelling, matching a list made by hand, and both suppositions about "heterological" force the other', () => {
    let cases = 0;
    for (const a of ADJECTIVES) { cases += 1; if (autological(a) !== EXPECT_AUTO.includes(a.word)) return fail(cases, a.word); }
    for (const h of heterologicalHorns()) { cases += 1; if (!h.contradiction || h.forces === h.suppose) return fail(cases, h.suppose); }
    return { ok: true, cases };
  }),
  'loops.chain': P('a ring of one to eight sentences, each calling the next true or false, has a consistent labelling exactly when it holds an even number of falses, as a ribbon with that many half-twists is two-sided', () => {
    let cases = 0;
    for (let n = 1; n <= 8; n += 1) for (let mask = 0; mask < 2 ** n; mask += 1) {
      const claims = Array.from({ length: n }, (_, i) => ((mask >> i) & 1) === 0); const falses = claims.filter((c) => !c).length; cases += 1;
      const fits = chainFits(claims) > 0;
      if (fits !== (falses % 2 === 0)) return fail(cases, JSON.stringify(claims));
      if (fits !== (walk(claims).at(-1) === true)) return fail(cases, 'the walk round disagrees');
      if (n <= 6 && fits !== (sidesAfterLap(falses) === 1)) return fail(cases, `ribbon with ${falses} half-twists`);
    }
    return { ok: true, cases };
  }, { cases: CHAIN_CASES, domain: 'every ring of 1 to 8 sentences, each claim true or false (2 + 4 + ... + 256)' }),
  'loops.types': P('levels with every edge going down exist exactly when a membership or reference graph has no loop, over forty graphs including the two cards and a tower', () => {
    let cases = 0;
    for (const g of LEVEL_GRAPHS) {
      cases += 1; const lv = levelsOf(g.n, g.edges);
      if ((lv !== null) === hasCycle(g.n, g.edges)) return fail(cases, JSON.stringify(g));
      if (lv && !g.edges.every(([a, b]) => lv[a] > lv[b])) return fail(cases, 'an edge does not go down');
    }
    if (levelsOf(2, [[0, 1], [1, 0]]) !== null) return fail(cases, 'the two cards took levels');
    return { ok: true, cases };
  }),
  'loops.ban': P('of all loop sentences of one to four links, each affirming or denying the next, a ban on loops rejects all thirty, while only those with an odd count of denials are paradoxical', () => {
    let cases = 0; let bad = 0;
    for (const c of LOOPS) {
      cases += 1; const paradox = chainFits(c) === 0; const odd = c.filter((x) => !x).length % 2 === 1;
      if (paradox !== odd) return fail(cases, JSON.stringify(c));
      const g = { n: c.length, edges: c.map((_, i) => [i, (i + 1) % c.length]) };
      if (levelsOf(g.n, g.edges) !== null) return fail(cases, 'the ban let a loop through');
      if (paradox) bad += 1;
    }
    if (cases !== 30 || bad !== 15) return fail(cases, `${bad} paradoxes`);
    return { ok: true, cases };
  }, { cases: 30, domain: 'every loop of 1 to 4 sentences with each link affirming or denying (2 + 4 + 8 + 16)' }),
});

export const CAST = Object.freeze([
  part('a set that contains itself', 'mirror tunnel', 'glass', 'pantry', 'a set that is a member of itself', 'a glass jar holding the slip of its own name, as a mirror tunnel holds its own picture', 'loops.russell',
    'a real jar cannot go inside itself, so the picture uses slips for selves; sets have no such bar, which is why the paradox bit'),
  part('a word that describes itself', 'echo', 'brass', 'trays', 'an adjective that is true of its own spelling', 'a word that comes back describing itself, as an echo answers with its own sound', 'loops.grelling',
    'an echo always returns; most words do not describe themselves, and some, like heterological, cannot be sorted'),
  part('the liar spread over several sentences', 'ribbon', 'thread', 'posts', 'each false claim flips the truth carried round the ring', 'each half-twist turns the ribbon over; one twist leaves a single side', 'loops.chain',
    'a ribbon can be made with any twist; the ring of sentences simply has no labelling when its flips are odd'),
  part('the theory of types', 'ladder', 'stone', 'tower', 'a set or sentence may only hold or mention what lies on lower levels', 'floors of a stone tower, each standing above the ones it rests on', 'loops.types',
    'a tower is finite and was built by someone; the hierarchy is infinite and has no place for its own description'),
  part('the cure forbids itself', 'bridge', 'stone', 'plaque', 'a sentence about every level must cross from the top back over all of them', 'a stone arch leaving the roof with no far pier to land on', 'loops.ban',
    'a bridge can be finished; the ban forbids even harmless loops such as a quine, which needs no forbidding'),
]);

const filmOf = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });

// Our own models, said in the frame by the kit's model badge (docs/rebuild/geb-study/phase4/audit.md, section 7).
export const MODELS = Object.freeze({
  pantry: "our jars: a picture of sets",
  trays: "our list of computable adjectives",
  tower: "our tower: a picture of types",
});
export const makeEpisode = (o) => withModels(filmOf(o), MODELS);
