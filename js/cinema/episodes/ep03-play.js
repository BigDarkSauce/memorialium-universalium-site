/**
 * Episode 3 of the GEB cinema, "Figure and ground": the screenplay (pure data), its index, credit, cast and hold.
 * One curve cuts a square of light into a figure and a ground of the same shape; a negative swaps them; a tessellation of
 * one tile shape, light and dark, is a figure whose ground is a figure too (lace on its edges); an island's sea is
 * leftover ground. Then the chapter's own example: a net of thread catches the numbers that make rectangles (the
 * C-system, run on the tq-system's products), and the primes are left as holes; no rule may read a hole, but testing
 * divisors only upward casts the primes in wax as a figure of their own (the P-system). A machine lists MIU theorems
 * out of the sand (recursively enumerable); waiting never says no; an iron sieve decides every string (recursive); the
 * learner sorts eight strings; the figure-figure sequence grows by the very numbers it skips. Words are original; every
 * shape, count, string and number on screen is computed (js/core/geb/figure-cinema.js, ep03-rigor.js;
 * tests/cinema-ep03.test.mjs).
 *
 * Shot keys (ep03-forms.js): field, cell:fig|neg|apart|fit, cell:turn:A, tile, island, net:12, net:7, numbers:C, test:7,
 * numbers:P, list:k, wait, sieve:pour, sieve:sort, sort:k, figfig.
 */
import { build } from '../../core/cinema/timeline.js';
import { path } from '../camera.js';
import { SORTED } from './ep03-rigor.js';

/**
 * What a phone shows (js/core/cinema/phone.js): a scene's `phone` lists [local time, look, span] frames, one per caption
 * that needs its own. Every camera key gets the active frame; a key is added 0.2 s before each frame's caption and 0.8 s after it,
 * so the phone switches between captions and arrives once the caption has begun, and one at the scene's start, so a scene never opens easing from the last
 * scene's frame. Added keys lie on the film's own camera path, so the desktop view is unchanged.
 */
const r3 = (v) => v.map((x) => Math.round(x * 1000) / 1000);
export function phoned(raw) {
  const scenes = raw.scenes.map(({ phone, ...sc }) => sc);
  const starts = build({ ...raw, scenes }).scenes.map((sc) => sc.start);
  const cam = path(scenes.flatMap((sc, i) => sc.camera.map((k) => ({ ...k, t: starts[i] + k.at }))));
  return { ...raw, scenes: raw.scenes.map(({ phone: frames, ...sc }, i) => {
    if (!frames) return sc;
    const times = new Set(sc.camera.map((k) => k.at)); if (sc.camera[0].at > 0.3) times.add(0);
    frames.forEach(([t], k) => { if (!k) return; times.add(Math.round((t - 0.2) * 100) / 100); times.add(Math.round((t + 0.8) * 100) / 100); });
    const active = (t) => frames.filter(([f], k) => !k || f + 0.8 <= t + 1e-9).at(-1);
    return { ...sc, camera: [...times].sort((a, b) => a - b).map((t) => {
      const own = sc.camera.find((k) => k.at === t); const c = cam(starts[i] + t); const [, look, span] = active(t);
      return { ...(own ?? { at: t, pos: r3(c.pos), look: r3(c.look), span: Math.round(c.span * 100) / 100 }), phone: { look, span } };
    }) };
  }) };
}
// phone frames: the cell, the pieces apart, the tiles, the island, the net, the two halves of the number line, the sieve
const CELL = [0, 0.4, 0]; const HALF_L = [[-2.9, -1.45, 0], 5.8]; const HALF_R = [[2.93, -1.45, 0], 6.0];

const FRONT = (z = 10.5, y = 0.7, x = 0, span = 9.5) => ({ pos: [x, y, z], look: [0, 0.4, 0], span });
const LINE = (x = 0, z = 11.5, y = 1.0) => ({ pos: [x, y, z], look: [0, -0.6, 0], span: 12.5 });
const TURNS = [30, 60, 90, 120, 150, 180].map((a, i) => ({ at: 3.6 + i * 0.5, key: `cell:turn:${a}`, dur: 0.5, stagger: 0, lift: 0 }));

/** The interactive beat: the learner sorts eight new strings, figure (a theorem) or ground. State: how many are sorted. */
export const HOLD = Object.freeze({ id: 'sort', start: '0', strings: SORTED, goal: String(SORTED.length) });

/** The screenplay before its phone keys are added: deep dives reuse its scenes and add the keys on their own camera path. */
export const RAW = Object.freeze({
  id: 'ep03',
  title: 'Figure and ground',
  scenes: [
    {
      id: 'cut', dur: 14, title: 'One cut',
      beats: [
        { at: 0.6, say: 'Grains of light gather into a square, cut by one curve.' },
        { at: 5.4, say: 'One cut, and you hold two pieces at once.' },
        { at: 9.8, say: 'A shape, and the space left around it.' },
      ],
      camera: [{ at: 0, pos: [0, 1.6, 14], look: [0, 0.4, 0], span: 12 }, { at: 14, ...FRONT(10.5, 0.8, 0.4, 7.5) }],
      shots: [{ at: 0, key: 'field', dur: 0 }, { at: 0.6, key: 'cell:fig', dur: 4.6, stagger: 0.8, lift: 1.2, size: 5.5 }],
      phone: [[0, CELL, 5.0]],
    },
    {
      id: 'names', dur: 14, title: 'Figure and ground',
      beats: [
        { at: 0.4, say: 'The shape we notice is the figure; the rest, the ground.', concept: 'figure and ground' },
        { at: 5.0, say: 'The edge between them belongs to neither, and draws both.' },
        { at: 9.6, say: 'Black words are figure; the white page is ground.' },
      ],
      camera: [{ at: 14, ...FRONT(10.2, 0.6, -0.4, 7.5) }],
      shots: [{ at: 0, key: 'cell:fig', dur: 0.01 }],
      phone: [[0, [0.3, 0.4, 0], 5.6]],
    },
    {
      id: 'twins', dur: 18, title: 'Twins',
      beats: [
        { at: 0.4, say: 'Pull the two pieces apart.' },
        { at: 3.6, say: 'Turn the dark one half a turn about the centre.' },
        { at: 7.4, say: 'It has the light one\'s shape, exactly, curve for curve.' },
        { at: 12.2, say: 'Laid on the light piece, it covers it and nothing more.' },
      ],
      camera: [{ at: 4, ...FRONT(11, 0.7, 0, 10.5) }, { at: 18, pos: [-1.8, 0.6, 10.2], look: [-1.6, 0.4, 0], span: 8 }],
      shots: [{ at: 0.4, key: 'cell:apart', dur: 2.4, stagger: 0.3, lift: 0.5 }, ...TURNS, { at: 10.0, key: 'cell:fit', dur: 2.0, stagger: 0.2, lift: 0.9 }],
      phone: [[0, CELL, 9.4], [12.2, [-2.5, 0.4, 0], 5.0]],
    },
    {
      id: 'negative', dur: 14, title: 'The negative',
      beats: [
        { at: 0.4, say: 'Put them back, and swap light for dark, as in a negative.' },
        { at: 5.2, say: 'The old ground stands forward, and it is a shape too.' },
        { at: 9.6, say: 'Which one is the figure depends on the one who looks.' },
      ],
      camera: [{ at: 4, ...FRONT(10.4, 0.7, 0, 7.5) }, { at: 14, ...FRONT(10.6, 0.9, 0.5, 7.5) }],
      shots: [{ at: 0.4, key: 'cell:fig', dur: 2.2, stagger: 0.3, lift: 0.6 }, { at: 5.0, key: 'cell:neg', dur: 2.2, stagger: 0.6 }],
      phone: [[0, CELL, 5.0]],
    },
    {
      id: 'lace', dur: 20, title: 'Lace',
      beats: [
        { at: 0.4, say: 'Bend every edge of a grid by one curve, the same each way.' },
        { at: 5.2, say: 'Every tile is the same shape, and they fill the plane, no gaps.' },
        { at: 10.2, say: 'Light tiles and dark tiles: here the ground is a figure too.' },
        { at: 15.2, say: 'Thread runs along every edge, belonging to neither side.' },
      ],
      camera: [{ at: 5, ...FRONT(11.5, 1.0, 0, 8.5) }, { at: 20, pos: [-2.2, 2.0, 11.2], look: [0, 0.4, 0], span: 8.5 }],
      shots: [{ at: 0.4, key: 'tile', dur: 4.0, stagger: 0.6, lift: 0.8 }],
      phone: [[0, [0, 0.9, 0], 6.6]],
    },
    {
      id: 'island', dur: 18, title: 'An island',
      beats: [
        { at: 0.4, say: 'Now one island in a square of sea.' },
        { at: 4.8, say: 'The island has one shore. The sea has two: coast and rim.' },
        { at: 9.6, say: 'The sea has a hole in it: leftover, not a shape.' },
        { at: 14.0, say: 'A figure whose ground is a figure too is recursive; otherwise, cursive.', concept: 'cursive and recursive figures' },
      ],
      camera: [{ at: 5, pos: [0, 6.5, 7.8], look: [0, -0.7, 0], span: 8 }, { at: 18, pos: [1.2, 6.6, 7.4], look: [0, -0.7, 0], span: 8 }],
      shots: [{ at: 0.4, key: 'island', dur: 4.0, stagger: 0.6, lift: 1.0 }],
      phone: [[0, [0, -0.7, 0], 6.6]],
    },
    {
      id: 'net', dur: 22, title: 'The net',
      beats: [
        { at: 0.4, say: 'Twelve glass beads fit a net as three rows of four.' },
        { at: 4.2, say: 'A formal system can write such products: three times four makes twelve.' },
        { at: 7.8, say: 'Seven beads make no rectangle. They slip through the net.' },
        { at: 12.6, say: 'Every number the net catches is a theorem of the C-system.' },
        { at: 17.4, say: 'The primes are left over: holes in the list.' },
      ],
      camera: [{ at: 4, pos: [0, 1.4, 9.4], look: [0, 0.6, 0], span: 7 }, { at: 11, pos: [0.4, 1.2, 9.6], look: [0, 0.4, 0], span: 7 }, { at: 16, ...LINE() }, { at: 22, ...LINE(0.6, 12.2, 1.2) }],
      shots: [{ at: 0.4, key: 'net:12', dur: 2.8, stagger: 0.6, lift: 0.8 }, { at: 7.6, key: 'net:7', dur: 2.4, stagger: 0.3, lift: 0.4 }, { at: 12.4, key: 'numbers:C', dur: 3.0, stagger: 0.5, lift: 0.6 }],
      phone: [[0, [0, 0.5, 0], 4.6], [12.6, ...HALF_L], [17.4, ...HALF_R]],
    },
    {
      id: 'illegal', dur: 12, title: 'Reading a hole',
      beats: [
        { at: 0.4, say: 'Why not a rule: whatever the net never catches is prime?' },
        { at: 4.4, say: 'No rule may read a hole: never made is no typographical fact.' },
        { at: 8.4, say: 'To see a hole, you must step outside and reason.' },
      ],
      camera: [{ at: 12, ...LINE(-0.4, 12.0, 1.0) }],
      shots: [{ at: 0, key: 'numbers:C', dur: 0.01 }],
      phone: [[0, ...HALF_L], [4.4, ...HALF_R], [8.4, ...HALF_L]],
    },
    {
      id: 'primes', dur: 24, title: 'Primes as figure',
      beats: [
        { at: 0.4, say: 'Turn it round: give the primes a positive shape of their own.' },
        { at: 5.6, say: 'Seven beads: 2 does not divide them, nor 3, 4, 5 or 6.' },
        { at: 11.8, say: 'Test only upward, never back: no divisor up to seven less one.' },
        { at: 17.6, say: 'Each such number is cast as a theorem P: the primes as figure.' },
      ],
      camera: [{ at: 4, pos: [0, 1.4, 9.6], look: [0, 0.6, 0], span: 7 }, { at: 12, pos: [0, 1.3, 10], look: [0, 0.5, 0], span: 7.5 }, { at: 18, ...LINE(0, 12.4, 1.4) }, { at: 24, ...LINE(-0.6, 12.0, 1.6) }],
      shots: [{ at: 0.4, key: 'test:7', dur: 2.6, stagger: 0.5, lift: 0.5 }, ...[2, 3, 4, 5, 6].map((d, i) => ({ at: 5.8 + i * 1.6, key: `test:7:${d}`, dur: 0.9, stagger: 0.1, lift: 0.2 })), { at: 15.0, key: 'numbers:P', dur: 2.6, stagger: 0.5, lift: 0.9 }],
      phone: [[0, [0, 0.95, 0], 4.6], [17.6, ...HALF_L]],
    },
    {
      id: 'list', dur: 20, title: 'A list in the sand',
      beats: [
        { at: 0.4, say: 'A machine lists the theorems of the MIU game, one by one.' },
        { at: 6.0, say: 'Every theorem turns up sooner or later, and stays.' },
        { at: 11.0, say: 'A set a machine can list is recursively enumerable.', concept: 'recursively enumerable set' },
        { at: 15.6, say: 'The listed strings are the figure; untouched sand is the ground.' },
      ],
      camera: [{ at: 4, pos: [0, 1.6, 10.8], look: [0, 0.3, 0], span: 10 }, { at: 20, pos: [-0.8, 1.4, 10.4], look: [0, 0.3, 0], span: 10 }],
      phone: [[0, [-0.3, 0.7, 0], 9.8]],
      shots: [
        { at: 0.4, key: 'list:1', dur: 2.6, stagger: 0.6, lift: 0.8 },
        ...[2, 3, 4, 5, 6].map((k, i) => ({ at: 3.6 + i * 1.8, key: `list:${k}`, dur: 1.2, stagger: 0.4, lift: 0.6 })),
      ],
    },
    {
      id: 'wait', dur: 16, title: 'Waiting for MU',
      beats: [
        { at: 0.4, say: 'Is MU a theorem? Watch the list, and wait.' },
        { at: 5.4, say: 'The list does not grow in order of length: MU could still come.' },
        { at: 10.4, say: 'Waiting can tell you yes. It never tells you no.' },
      ],
      camera: [{ at: 16, pos: [1.4, 1.2, 10.6], look: [0.6, 0.3, 0], span: 11 }],
      shots: [{ at: 0.4, key: 'wait', dur: 2.4, stagger: 0.4, lift: 0.4 }],
      phone: [[0, [0.6, 0.8, 0], 11.6]],
    },
    {
      id: 'sieve', dur: 20, title: 'The sieve',
      beats: [
        { at: 0.4, say: 'An iron sieve, and eight strings to sort.' },
        { at: 4.0, say: 'Its mesh counts the I in each string, in threes.' },
        { at: 8.2, say: 'Remainder one or two: a theorem passes through. Zero: it stays.' },
        { at: 12.6, say: 'A set a sieve can decide, string by string, is a recursive set.', concept: 'recursive set' },
        { at: 16.6, say: 'So its ground can be listed too.' },
      ],
      camera: [{ at: 6, pos: [3.6, 2.4, 9.6], look: [0, -0.2, 0], span: 10 }, { at: 20, pos: [4.2, 2.0, 9.2], look: [0, -0.4, 0], span: 10 }],
      shots: [{ at: 0.4, key: 'sieve:pour', dur: 2.8, stagger: 0.6, lift: 0.8 }, { at: 6.6, key: 'sieve:sort', dur: 3.0, stagger: 0.5, lift: 1.2 }],
      phone: [[0, [0.27, 1.5, 0.5], 7.1], [8.2, [0.03, -1.0, 0], 6.7]],
    },
    {
      id: 'sort', dur: 10, title: 'Your turn',
      beats: [
        { at: 0.4, say: 'Your turn: sort eight new strings into figure or ground.' },
        { at: 5.0, say: 'The sieve agrees with every choice the count of I makes.' },
      ],
      camera: [{ at: 3, pos: [3.4, 2.2, 9.8], look: [0, 0, 0], span: 10 }, { at: 10, pos: [3.0, 2.0, 10], look: [0, 0, 0], span: 10 }],
      shots: [{ at: 0.4, key: 'sort:8', dur: 2.0, stagger: 0.5, lift: 0.8 }],
      phone: [[0, [0.15, -0.9, 0], 7.2]],
      hold: { at: 3.0, id: 'sort' },
    },
    {
      id: 'figfig', dur: 18, title: 'Figure figure',
      beats: [
        { at: 0.4, say: 'One more figure: 1, 3, 7, 12, 18, 26, 35 …' },
        { at: 5.6, say: 'Its steps, 2, 4, 5, 6, 8, are exactly the numbers it skips.' },
        { at: 11.4, say: 'Here the ground is drawn by the figure\'s own steps: a figure too.' },
      ],
      camera: [{ at: 4, pos: [-3.6, 0.8, 7.6], look: [-3.6, 0.3, 0], span: 6 }, { at: 18, pos: [-2.6, 0.9, 8.6], look: [-2.8, 0.3, 0], span: 8 }],
      shots: [{ at: 0.4, key: 'figfig', dur: 3.2, stagger: 0.6, lift: 0.8 }],
      phone: [[0, [-1.3, 0.5, 0], 10.4]],
    },
    {
      id: 'both', dur: 16, title: 'Both sides',
      beats: [
        { at: 0.4, say: 'A recursive set is a figure whose ground is a figure too.' },
        { at: 4.6, say: 'Some listable sets are like the island: their ground has no list.' },
        { at: 9.8, say: 'In number theory, some truths will lie in the ground, never made.' },
      ],
      camera: [{ at: 4, ...FRONT(11.5, 1.0, 0, 8.5) }, { at: 9, pos: [0, 4.0, 10], look: [0, -0.3, 0], span: 8 }, { at: 12, pos: [0, 6.5, 7.8], look: [0, -0.7, 0], span: 8 }, { at: 16, pos: [-1, 6.8, 7.6], look: [0, -0.7, 0], span: 8 }],
      shots: [{ at: 0.4, key: 'tile', dur: 3.0, stagger: 0.5, lift: 0.8 }, { at: 8.6, key: 'island', dur: 3.0, stagger: 0.5, lift: 0.8 }],
      phone: [[0, [0, 0.9, 0], 6.6], [9.8, [0, -0.7, 0], 6.6]],
    },
    {
      id: 'coda', dur: 12, title: 'Coda',
      beats: [
        { at: 0.4, who: 'Figure', say: 'I was the picture, and you were only what was left.' },
        { at: 4.4, who: 'Ground', say: 'Turn me half a turn and look again.' },
        { at: 8.4, say: 'Next: one rule taken away, and new worlds that still stand.' },
      ],
      camera: [{ at: 4, ...FRONT(10.6, 0.8, 0, 7.5) }, { at: 12, pos: [0, 1.8, 14], look: [0, 0.4, 0], span: 12 }],
      shots: [{ at: 0.4, key: 'cell:neg', dur: 2.6, stagger: 0.5, lift: 0.8 }, { at: 4.6, key: 'cell:fig', dur: 2.2, stagger: 0.5 }, { at: 8.6, key: 'field', dur: 3.2, stagger: 0.7, lift: -0.4 }],
      phone: [[0, CELL, 5.0]],
    },
  ],
});
export const PLAY = Object.freeze(phoned(RAW));

const BUILT = build(PLAY);

export const INDEX = Object.freeze(BUILT.scenes.flatMap((s) => s.beats.filter((b) => b.concept).map((b) => Object.freeze({ concept: b.concept, t: Math.round((s.start + b.at) * 100) / 100, scene: s.id }))));

export const CREDIT = Object.freeze({
  text: 'Figure–ground (perception), Formal system and Tessellation, Wikipedia, CC BY-SA 4.0',
  href: 'https://en.wikipedia.org/wiki/Figure%E2%80%93ground_(perception)',
  note: 'Captions and dialogue are original; every shape, edge count, theorem, prime and listed string on screen is computed.',
});

const part = (stands, anchor, material, scene, idea, thing, proof, breaks) => Object.freeze({ stands, anchor, material, scene, maps: Object.freeze([Object.freeze({ idea, thing })]), proof, breaks });

export const CAST = Object.freeze([
  part('figure and ground, which swap', 'negative', 'light', 'negative',
    'figure and ground fill the picture together and trade places', 'a negative turns every lit grain dark and every dark grain lit',
    'figure.negative', 'a photographic negative also inverts every grey; here there are only two tones'),
  part('the ground is the figure turned', 'stencil', 'shadow', 'twins',
    'the ground of the cell is the figure turned half a turn', 'the sheet around a stencil\'s hole, turned, fills the hole exactly',
    'figure.twins', 'a real stencil sheet is larger than its hole; here a half turn makes them one shape'),
  part('a recursive figure: its ground is a figure too', 'lace', 'thread', 'lace',
    'every tile is one shape, light and dark alternate, and no piece has a hole', 'lace is holes held by thread, and each hole is a shape',
    'figure.lace', 'real lace has knots and loose ends; these edges are exact curves without width'),
  part('a cursive figure: its ground is only leftover', 'coastline', 'water', 'island',
    'the ground of an island has a hole, so it has two edges and no outline of its own', 'the sea reaches round an island; it has a coast and a rim',
    'figure.island', 'a real sea ends at other shores; this ground is only the square around one island'),
  part('composite numbers, caught by the C-system', 'net', 'thread', 'net',
    'a number is a C-theorem exactly when it is a product of two numbers of 2 or more', 'a net holds beads that fill a rectangle and lets a single row through',
    'figure.net', 'a real net catches by size; this one catches by shape, and only whole rectangles'),
  part('the primes cast as a figure of their own', 'mould', 'wax', 'primes',
    'testing divisors upward makes exactly the primes, the C-system\'s holes, into theorems', 'a mould turns a hollow into a solid cast of the same shape',
    'figure.mould', 'a mould needs the hollow first; the P-system never looks at the C-system at all'),
  part('a recursively enumerable set', 'sand', 'sand', 'list',
    'a machine lists every theorem, one at a time, and lists nothing else', 'strings rise out of the sand one by one; untouched sand is never listed',
    'figure.list', 'wind can wipe sand clean; a listed theorem stays listed for ever'),
  part('a recursive set', 'sieve', 'iron', 'sieve',
    'counting I in threes decides every string, and agrees with the list', 'an iron mesh sorts each string to one side or the other',
    'figure.sieve', 'a real sieve sorts by size; this one sorts by a count modulo three'),
  part('a figure whose ground is its own steps', 'silhouette', 'light', 'figfig',
    'the steps of the sequence are exactly the numbers it skips', 'a silhouette and its cut-out border are drawn by one stroke',
    'figure.figfig', 'a silhouette is one shape on paper; this pairing runs on for ever and is checked only so far'),
]);
