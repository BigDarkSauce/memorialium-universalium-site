/**
 * Episode 9 of the GEB cinema, "Levels of description": the screenplay (pure data). A loom weaves rule 90 row by row in
 * thread; under a glass lens the same weave is told at three levels, each with its own law; its triangles are chunked;
 * then a sand dune walks while no grain does, and a swell crosses the sea while every drop and glass float only circles
 * (the station's palette, js/cinema/palettes.js). Words are original; every count on screen is computed by
 * js/core/geb/levels-cinema.js (tests/cinema-ep09.test.mjs checks it). Times inside a scene are local seconds.
 *
 * Shot keys (ep09-forms.js): drift, weave:R, slide, chunks, dune:s, dune:s:air, sea.
 */
import { build } from '../../core/cinema/timeline.js';
import { phonedPlay } from './ep09-stand.js';

const CAM = (z, y, ly, span, x = 0) => ({ pos: [x, y, z], look: [0, ly, 0], span });
/** Gusts on the dune: shift s leaps at `at` (grains in the air) and lands 0.6 s later. */
const gusts = (from, every, count) => Array.from({ length: count }, (_, s) => [
  { at: from + s * every, key: `dune:${s}:air`, dur: 0.5, stagger: 0.05 },
  { at: from + s * every + 0.6, key: `dune:${s + 1}`, dur: 0.6, stagger: 0.05 },
]).flat();
export const GUSTS = Object.freeze({ from: 5.4, every: 1.6, count: 9 });

/** The screenplay before its phone keys are added (deep dives 1 and 2 borrow its scenes). */
export const RAW = Object.freeze({
  id: 'ep09',
  title: 'Levels of description',
  scenes: [
    {
      id: 'loom', dur: 15, title: 'A loom',
      beats: [
        { at: 0.6, say: 'A loom at night, and loose threads drifting in the dark.' },
        { at: 5.4, say: 'They gather into one lit knot at the top.' },
        { at: 10.2, say: 'Each new row will be woven from the row above.' },
      ],
      camera: [{ at: 0, ...CAM(13, 1.5, 1.0, 12) }, { at: 15, ...CAM(7, 2.7, 2.8, 5) }],
      shots: [{ at: 0, key: 'drift', dur: 0 }, { at: 4.6, key: 'weave:1', dur: 3.5, stagger: 0.6, lift: 0.8 }],
    },
    {
      id: 'rule', dur: 17, title: 'The rule',
      beats: [
        { at: 0.4, say: 'A knot lights when exactly one of the two above it is lit.' },
        { at: 6.0, say: 'No knot sees further than its two neighbours above.' },
        { at: 11.4, say: 'Row by row, the weave grows down the loom.' },
      ],
      math: { at: 2.0, text: 'lit  =  one of the two above, never both' },
      camera: [{ at: 3, ...CAM(6.6, 2.5, 2.7, 5) }, { at: 17, ...CAM(10, 1.5, 1.6, 8.5) }],
      shots: [{ at: 0.6, key: 'weave:2', dur: 1.6 }, { at: 4.4, key: 'weave:4', dur: 2.0 }, { at: 9.0, key: 'weave:8', dur: 2.4 }, { at: 13.0, key: 'weave:16', dur: 2.6 }],
    },
    {
      id: 'picture', dur: 18, title: 'Step back',
      beats: [
        { at: 0.4, say: 'Thirty-two rows: triangles inside triangles, inside triangles.' },
        { at: 6.0, say: 'Not one knot was ever told about triangles.' },
        { at: 11.6, say: 'The picture lives at a level no single knot can see.' },
      ],
      camera: [{ at: 6, ...CAM(14.5, 0.2, -0.7, 13) }, { at: 18, ...CAM(14.2, 0.3, -0.7, 13, 0.6) }],
      shots: [{ at: 0.4, key: 'weave:32', dur: 4.0, stagger: 0.5 }],
    },
    {
      id: 'microscope', dur: 21, title: 'Under the lens',
      beats: [
        { at: 0.4, say: 'Lay the weave on a glass slide, under a lens.' },
        { at: 5.4, say: 'Close up: knots, each obeying its two neighbours above.' },
        { at: 10.6, say: 'Further back: small triangles. Furthest: one great triangle.' },
        { at: 15.8, say: 'Three levels of description of one and the same weave.', concept: 'levels of description' },
      ],
      camera: [{ at: 3, ...CAM(14.4, 0.2, -0.7, 13) }, { at: 7, pos: [0, 2.75, 4.6], look: [0, 2.75, 0.4], span: 3, rest: true }, { at: 10, pos: [0, 2.75, 4.5], look: [0, 2.75, 0.4], span: 3, rest: true },
        { at: 12.5, ...CAM(8.5, 1.6, 1.2, 7) }, { at: 15, ...CAM(14.6, 0.2, -0.7, 13), rest: true }, { at: 21, ...CAM(14.4, 0.25, -0.7, 13), rest: true }],
      shots: [{ at: 0.4, key: 'slide', dur: 3.0, stagger: 0.4 }],
    },
    {
      id: 'laws', dur: 21, title: 'A law for each level',
      beats: [
        { at: 0.4, say: 'Each level has a law of its own.' },
        { at: 5.2, say: 'Knots: lit when exactly one knot above is lit.' },
        { at: 10.4, say: 'Rows: row t lights 2 to the power of its binary ones.' },
        { at: 15.6, say: 'That law says how many knots, never which: detail traded for simplicity.' },
      ],
      math: { at: 10.0, text: 'lit(t)  =  2^(ones in t)' },
      camera: [{ at: 3, ...CAM(14.4, 0.2, -0.7, 13.5, -0.5) }, { at: 21, ...CAM(14.6, 0.2, -0.7, 13.5, 0.4) }],
      shots: [{ at: 0.3, key: 'weave:32', dur: 2.0 }],
    },
    {
      id: 'chunk', dur: 24, title: 'Chunks',
      beats: [
        { at: 0.4, say: 'Name each small triangle once: one chunk for nine knots.' },
        { at: 5.6, say: '243 knots become 27 chunks, and the picture stays the same.' },
        { at: 11.2, say: 'The chunks obey the very rule the knots obey.' },
        { at: 15.6, say: 'Chunking: a shorter description that loses nothing.', concept: 'chunking' },
        { at: 20.0, say: 'The chunk level is sealed off: its law needs no knots.' },
      ],
      camera: [{ at: 3, ...CAM(14.4, 0.2, -0.7, 13) }, { at: 24, ...CAM(14, 0.3, -0.7, 13, -0.6) }],
      shots: [{ at: 0.6, key: 'chunks', dur: 3.6, stagger: 0.6, lift: 0.3 }],
    },
    {
      id: 'chess', dur: 24, title: 'Chunks on a chessboard',
      beats: [
        { at: 0.4, say: 'Picture a chess master who knows a library of patterns.' },
        { at: 5.6, say: 'Where a novice sees 24 pieces, the master sees 8 chunks.' },
        { at: 10.4, say: 'After a glance, each holds 7 chunks: 22 pieces back, against 7.' },
        { at: 15.0, say: 'Scatter the same pieces at random: no patterns left to see.' },
        { at: 19.4, say: 'Now both put back 7. The skill was chunking, not memory.' },
      ],
      camera: [{ at: 3, ...CAM(10.4, 0.6, 0.3, 9.5) }, { at: 24, ...CAM(10.2, 0.7, 0.3, 9.5, 0.4) }],
      shots: [{ at: 0.4, key: 'chess:game', dur: 3.6, stagger: 0.5, lift: 0.6 }, { at: 6.0, key: 'chess:game:chunks', dur: 1.2, stagger: 0.2 }, { at: 10.4, key: 'chess:game:recall', dur: 2.4, stagger: 0.4, lift: 0.4 },
        { at: 14.4, key: 'chess:random', dur: 1.8, stagger: 0.4, lift: 0.4 }, { at: 19.4, key: 'chess:random:recall', dur: 2.0, stagger: 0.4, lift: 0.4 }],
    },
    {
      id: 'kinds', dur: 18, title: 'Two kinds of system',
      beats: [
        { at: 0.4, say: 'Light one more knot at the top, two columns over.' },
        { at: 6.0, say: 'Below it, every row changes. One knot reshapes the whole picture.' },
        { at: 11.6, say: 'Some systems amplify one small cause; others smooth it away.' },
      ],
      camera: [{ at: 3, ...CAM(14.4, 0.2, -0.7, 13) }, { at: 18, ...CAM(14.2, 0.3, -0.7, 13, 0.4) }],
      shots: [{ at: 0.3, key: 'weave:32', dur: 2.6, stagger: 0.5, lift: 0.6 }, { at: 5.6, key: 'weave:32:flip', dur: 2.6, stagger: 0.4 }],
    },
    {
      id: 'dune', dur: 24, title: 'The dune',
      beats: [
        { at: 0.4, say: 'A dune at dusk, and a steady wind from the left.' },
        { at: 5.4, say: 'Gust by gust, grains leap the crest and land in its lee.' },
        { at: 11.0, say: 'The dune walks on, one column a gust.' },
        { at: 16.0, say: 'No grain walks with it. Each one rests, then leaps.' },
        { at: 20.4, say: 'A shape no grain has, with a law no grain obeys: emergence.', concept: 'emergence' },
      ],
      camera: [{ at: 3, pos: [-0.6, 0.6, 10.5], look: [0, -1.3, 0], span: 10 }, { at: 24, pos: [1.2, 0.4, 10.2], look: [0.6, -1.3, 0], span: 10 }],
      shots: [{ at: 0.4, key: 'dune:0', dur: 3.4, stagger: 0.6, lift: 1.0 }, ...gusts(GUSTS.from, GUSTS.every, GUSTS.count)],
    },
    {
      id: 'swell', dur: 30, title: 'The swell',
      beats: [
        { at: 0.4, say: 'Out at sea, a long swell rolls past.' },
        { at: 5.4, say: 'Watch the glass floats: each one circles, and stays put.' },
        { at: 10.6, say: 'The crests run on; the water beneath them does not.' },
        { at: 15.6, say: 'The waves come in sets, and the sets move at half the crests\' speed.' },
        { at: 21.0, say: 'No drop stores that speed. It is an epiphenomenon of the whole.', concept: 'epiphenomenon' },
        { at: 26.0, say: 'Like a limit written in no part of a machine.' },
      ],
      camera: [{ at: 3, pos: [0, 0.9, 10.5], look: [0, -0.7, 0], span: 11 }, { at: 30, pos: [-0.8, 0.7, 10], look: [0, -0.7, 0], span: 11 }],
      shots: [{ at: 0.4, key: 'sea', dur: 3.6, stagger: 0.5, lift: 0.6 }],
    },
    {
      id: 'levels', dur: 18, title: 'All levels at once',
      beats: [
        { at: 0.4, say: 'Knots, triangles, the picture: each level true, each with laws.' },
        { at: 6.0, say: 'To explain a thing, choose the level where its laws are simple.' },
        { at: 12.0, say: 'Grains and dune. Drops and swell. Knots and weave.' },
      ],
      camera: [{ at: 4, ...CAM(14.5, 0.2, -0.7, 13) }, { at: 18, ...CAM(14.2, 0.4, -0.6, 13) }],
      shots: [{ at: 0.4, key: 'weave:32', dur: 3.6, stagger: 0.5, lift: 0.6 }],
    },
    {
      id: 'coda', dur: 14, title: 'Coda',
      beats: [
        { at: 0.4, who: 'Figure', say: 'So where is the triangle: in the knots, or in me?' },
        { at: 4.8, who: 'Ground', say: 'In the knots\' pattern, read at the level that shows it.' },
        { at: 9.4, say: 'Next: symbols that wake each other, as ants make a colony.' },
      ],
      camera: [{ at: 4, ...CAM(14, 0.5, -0.4, 13) }, { at: 14, ...CAM(13, 1.5, 1.0, 12) }],
      shots: [{ at: 7.0, key: 'drift', dur: 5.0, stagger: 0.7, lift: 0.6 }],
    },
  ],
});

// what a phone shows at each caption: [arrives at, look, span] (js/core/cinema/phone.js; ep07-stand.js phonedPlay)
export const FRAMES = Object.freeze({loom: [[0,[0,1.6,0],11], [6.2,[0,2.8,0],5]], rule: [[0,[0,2.6,0],5], [6.8,[0,2.3,0],4.6], [12.2,[0,1.5,0],7]], picture: [[0,[0,0.3,0],11.4]], microscope: [[0,[0,0.3,0],11.4], [6.6,[0,2.75,0.4],3], [11.4,[0.4,2.2,0.2],5.5], [15.0,[0,0.3,0],11.4]], laws: [[0,[0,0.3,0],11.4]], chunk: [[0,[-0.3,0.3,0],11.8]], chess: [[0,[0,0.6,0],6], [12.6,[0,0.4,0],9.2], [16.2,[0,0.6,0],6], [21.2,[0,0.4,0],9.2]], kinds: [[0,[0,0.3,0],11.4]], dune: [[0,[0.04,-0.02,-0.25],10], [16.8,[0.51,-0.14,-0.19],10]], swell: [[0,[0.03,0.74,-0.2],11], [6.2,[0,1.54,-0.34],11]], levels: [[0,[0,0.3,0],11.4]], coda: [[0,[0,1.2,0],12]]});
export const PLAY = Object.freeze(phonedPlay(RAW, FRAMES));

const BUILT = build(PLAY);

/** Each concept with the moment it is explained (the start of the caption that names it). */
export const INDEX = Object.freeze(BUILT.scenes.flatMap((s) => s.beats.filter((b) => b.concept).map((b) => Object.freeze({ concept: b.concept, t: Math.round((s.start + b.at) * 100) / 100, scene: s.id }))));

export const CREDIT = Object.freeze({
  text: 'Emergence; Level of analysis, Wikipedia, CC BY-SA 4.0',
  href: 'https://en.wikipedia.org/w/index.php?title=Emergence&oldid=1391741742',
  note: 'Captions and dialogue are original; every knot, count, dune shift and wave on screen is computed (js/core/geb/levels-cinema.js).',
});

const A = (stands, anchor, material, scene, idea, thing, proof, breaks) => Object.freeze({ stands, anchor, material, scene, maps: Object.freeze([Object.freeze({ idea, thing })]), proof, breaks });
export const CAST = Object.freeze([
  A('levels of description', 'microscope', 'glass', 'microscope', 'one weave told as knots, as triangles, as one picture, each with its own law',
    'turn the lens and a different world comes into focus, the specimen unchanged', 'levels.laws',
    'a lens only magnifies; a higher level of description has new laws, not just bigger knots'),
  A('chunking', 'tapestry', 'thread', 'chunk', 'nine knots named once as one chunk, with nothing lost',
    'up close a tapestry is threads; from across the room it is a motif', 'levels.chunk',
    'a weaver chooses the motif; here nobody chose the triangles, the rule made them'),
  A('emergence', 'sand dune', 'sand', 'dune', 'a shape that keeps its form and moves at a steady speed, made of parts that only rest or leap',
    'the dune walks one column a gust while each grain rests, then leaps over the crest', 'levels.dune',
    'a real dune loses sand to the wind and changes shape; this one keeps its triangle exactly'),
  A('an epiphenomenon', 'swell', 'water', 'swell', 'a number the whole shows that is stored in no part, like a limit written in no line of a program',
    'sets of waves travel at half the crests\' speed, a speed no drop of water holds', 'levels.swell',
    'a real sea mixes many trains, breaks and drifts; this one lays two ideal trains together'),
]);
