/**
 * Episode 11 of the GEB cinema, "BlooP and FlooP": the screenplay (pure data). A bounded loop is an hourglass whose sand
 * is counted before it falls; nested bounded loops are candles of known height, each built by repeating the one below;
 * Ackermann's function outgrows that staircase like an avalanche; a free loop is a whirlpool that may or may not let go;
 * a loom's diagonal thread makes a row no row holds (the station's palette, js/cinema/palettes.js). Words are original;
 * every count, value and try on screen is computed by js/core/geb/loops.js and js/core/geb/bloop-cinema.js
 * (tests/cinema-ep11.test.mjs checks it). Times inside a scene are local seconds.
 *
 * Shot keys (ep11-forms.js): scatter, glass:k, candles:s, stairs, snow:k, pool:k, loom, loom:diag, loom:new.
 */
import { build } from '../../core/cinema/timeline.js';
import { phonedPlay } from './ep11-stand.js';

const FRONT = (z = 10, y = 0.6, ly = 0.2, span = 9, x = 0) => ({ pos: [x, y, z], look: [0, ly, 0], span });
const seq = (prefix, from, to, at, every, dur = 0.6) => Array.from({ length: to - from + 1 }, (_, k) => ({ at: Math.round((at + k * every) * 1000) / 1000, key: `${prefix}:${from + k}`, dur, stagger: 0.1 }));
export const TIMING = Object.freeze({ fall: { at: 3.0, every: 0.95 }, burn: { at: 5.0, every: 0.75 }, tries: { at: 5.6, every: 1.1 }, never: { at: 0.6, every: 0.9 } });

/** The screenplay before its phone keys are added. */
export const RAW = Object.freeze({
  id: 'ep11',
  title: 'BlooP and FlooP',
  scenes: [
    {
      id: 'door', dur: 15, title: 'A count on the door',
      beats: [
        { at: 0.4, say: 'An hourglass: its sand is counted before it starts to fall.' },
        { at: 5.4, say: 'A loop that knows its count before it starts is a bounded loop.', concept: 'bounded loop' },
        { at: 10.4, say: 'It cannot run past its count. It must stop.' },
      ],
      camera: [{ at: 0, ...FRONT(13, 1.2, 0.2, 11) }, { at: 15, ...FRONT(10, 0.4, -0.6, 7.5) }],
      shots: [{ at: 0, key: 'scatter', dur: 0 }, { at: 0.4, key: 'glass:0', dur: 4.0, stagger: 0.5, lift: 0.8 }],
    },
    {
      id: 'mul', dur: 20, title: 'Three times four',
      beats: [
        { at: 0.4, say: 'Multiply 3 by 4: a loop of 4, inside a loop of 3.' },
        { at: 6.0, say: '13 steps, counted before the first grain falls.' },
        { at: 15.6, say: 'The last grain lands. The answer, 12, is ready.' },
      ],
      math: { at: 2.0, text: 'LOOP AT MOST 3 TIMES:  LOOP AT MOST 4 TIMES:  OUTPUT ⇐ OUTPUT + 1' },
      camera: [{ at: 3, ...FRONT(10, 0.4, -0.6, 7.5) }, { at: 20, ...FRONT(9.6, 0.3, -0.6, 7.5, 0.4) }],
      shots: seq('glass', 1, 13, 3.0, 0.95, 0.6),
    },
    {
      id: 'ladder', dur: 22, title: 'Candles',
      beats: [
        { at: 0.4, say: 'Four candles: add one, add, multiply, raise to a power.' },
        { at: 5.6, say: 'Each is built by repeating the one below; a procedure calls only earlier ones.' },
        { at: 10.6, say: 'Each burns longer, but each height is known: each halts.' },
        { at: 16.2, say: 'Such functions are called primitive recursive.', concept: 'primitive recursive function' },
      ],
      camera: [{ at: 3, ...FRONT(8.6, 0.2, -1.1, 6.8) }, { at: 22, ...FRONT(8.2, 0.3, -1.0, 6.8, -0.3) }],
      shots: [{ at: 0.4, key: 'candles:0', dur: 3.8, stagger: 0.5, lift: 0.6 }, ...seq('candles', 1, 21, 5.0, 0.75, 0.45)],
    },
    {
      id: 'stairs', dur: 16, title: 'The staircase',
      beats: [
        { at: 0.4, say: 'Climb the rungs at 3: they give 4, 6, 9 and 27.' },
        { at: 5.8, say: 'Each flight is steeper than the last, yet each has a top.' },
        { at: 11.0, say: 'Is there a computable climb no staircase of loops can follow?' },
      ],
      camera: [{ at: 3, ...FRONT(10.8, 1.0, -0.6, 10) }, { at: 16, ...FRONT(10.6, 0.9, -0.6, 10, 0.5) }],
      shots: [{ at: 0.4, key: 'stairs', dur: 3.8, stagger: 0.5, lift: 0.6 }],
    },
    {
      id: 'tests', dur: 22, title: 'A test',
      beats: [
        { at: 0.4, say: 'A test answers yes or no. Is 28 a sum of two primes?' },
        { at: 5.8, say: 'Try p = 1, 2, 3… at most n / 2 = 14 times.' },
        { at: 11.4, say: 'At p = 5: 5 and 23 are both prime. Yes, after 5 turns.' },
        { at: 16.6, say: 'Every BlooP test halts, with a yes or a no.' },
      ],
      math: { at: 3.0, text: 'LOOP AT MOST 14 TIMES:  IF PRIME[p] AND PRIME[28 − p], THEN: OUTPUT ⇐ YES' },
      camera: [{ at: 3, ...FRONT(10.4, 0.8, 0.0, 9.5) }, { at: 22, ...FRONT(10.0, 0.9, 0.0, 9.5, 0.4) }],
      shots: [{ at: 0.4, key: 'ratchet', dur: 3.8, stagger: 0.5, lift: 0.6 }],
    },
    {
      id: 'avalanche', dur: 22, title: 'The avalanche',
      beats: [
        { at: 0.4, say: 'A snowball: Ackermann\'s A(m, n), three rules calling one another.' },
        { at: 5.6, say: 'A(1, 1) is 3. A(2, 2) is 7. A(3, 3) is 61.' },
        { at: 10.6, say: 'A(4, 2) has 19,729 digits. It buries every staircase.' },
        { at: 16.0, say: 'It always halts, yet no bounded loops can compute it: the Ackermann function.', concept: 'the Ackermann function' },
      ],
      math: { at: 2.4, text: 'A(0,n)=n+1   A(m+1,0)=A(m,1)   A(m+1,n+1)=A(m,A(m+1,n))' },
      camera: [{ at: 3, ...FRONT(10.8, 1.0, -0.6, 10) }, { at: 12, ...FRONT(13, 1.6, -0.2, 12) }, { at: 22, ...FRONT(13.4, 1.8, -0.2, 12, -0.6) }],
      shots: [{ at: 0.6, key: 'snow:1', dur: 2.6, stagger: 0.4, lift: 1.0 }, { at: 5.6, key: 'snow:2', dur: 1.6, stagger: 0.3 }, { at: 8.0, key: 'snow:3', dur: 1.6, stagger: 0.3 }, { at: 10.6, key: 'snow:4', dur: 3.0, stagger: 0.5, lift: 0.8 }],
    },
    {
      id: 'free', dur: 18, title: 'A free loop',
      beats: [
        { at: 0.4, say: 'A free loop has no count on the door: it runs until it finds.', concept: 'unbounded loop' },
        { at: 5.6, say: 'Look for a square of at least 50: try 0, 1, 2…' },
        { at: 12.0, say: 'At 8 it finds 64 and lets go. Nobody knew when.' },
      ],
      camera: [{ at: 3, pos: [0, 5.0, 8.2], look: [0, -1.6, -0.4], span: 9.5 }, { at: 18, pos: [0.8, 5.4, 8.0], look: [0, -1.6, -0.4], span: 9.5 }],
      shots: [{ at: 0.4, key: 'pool:0', dur: 3.6, stagger: 0.5, lift: 0.6 }, ...seq('pool', 1, 8, 5.6, 1.1, 0.9)],
    },
    {
      id: 'bound', dur: 12, title: 'Your bound',
      hold: { at: 1.0, id: 'bound' },
      beats: [
        { at: 0.4, say: 'BlooP must fix its bound first. You choose it.' },
        { at: 5.4, say: 'Too small a bound, and the loop stops without an answer.' },
      ],
      camera: [{ at: 3, ...FRONT(10, 0.4, -0.6, 7.5) }, { at: 12, ...FRONT(9.8, 0.4, -0.6, 7.5) }],
      shots: [{ at: 0.3, key: 'glass:0', dur: 2.4, stagger: 0.4, lift: 0.6 }],
    },
    {
      id: 'never', dur: 16, title: 'Round for ever',
      beats: [
        { at: 0.4, say: 'Now look for a number whose double is odd.' },
        { at: 5.4, say: 'Round and round: there is none, so the loop never stops.' },
        { at: 10.8, say: 'A free loop may halt, or may turn for ever.' },
      ],
      camera: [{ at: 3, pos: [0.8, 5.4, 8.0], look: [0, -1.6, -0.4], span: 9.5 }, { at: 16, pos: [0, 6.2, 7.6], look: [0, -1.6, -0.4], span: 9.5 }],
      shots: seq('pool', 9, 25, 0.6, 0.9, 0.8),
    },
    {
      id: 'wondrous', dur: 22, title: 'A waterfall',
      beats: [
        { at: 0.4, say: 'Halve it if even; if odd, triple it and add one. Repeat.' },
        { at: 5.6, say: '27 climbs to 9,232, then falls to 1 after 111 steps.' },
        { at: 11.0, say: 'Every number up to 10,000 reaches 1 here; none needs more than 261 steps.' },
        { at: 16.4, say: 'Yet no bound is known for all: testing this takes a free loop.' },
      ],
      camera: [{ at: 3, ...FRONT(11.6, 0.9, 0.4, 11.5) }, { at: 22, ...FRONT(11.2, 1.0, 0.4, 11.5, 0.4) }],
      shots: [{ at: 0.4, key: 'falls:0', dur: 0.6 }, ...[20, 40, 60, 80, 100, 111].map((k, i) => ({ at: 1.2 + i * 1.0, key: `falls:${k}`, dur: 0.9, stagger: 0.6 }))],
    },
    {
      id: 'loom', dur: 22, title: 'The loom',
      beats: [
        { at: 0.4, say: 'Number every BlooP program of one input, and list its values, row by row.' },
        { at: 5.8, say: 'Follow the diagonal: row n read at column n.' },
        { at: 11.0, say: 'Add one at every place: a new row, off by one from each.' },
        { at: 16.4, say: 'Computable, yet in no row of the list: the diagonal argument.', concept: 'diagonal argument' },
      ],
      camera: [{ at: 3, ...FRONT(10.6, 0.8, 0.1, 9.5, 0) }, { at: 22, ...FRONT(10.2, 0.9, 0.0, 9.5, -0.4) }],
      shots: [{ at: 0.4, key: 'loom', dur: 4.0, stagger: 0.5, lift: 0.6 }, { at: 6.0, key: 'loom:diag', dur: 2.0, stagger: 0.3 }, { at: 11.2, key: 'loom:new', dur: 2.4, stagger: 0.3 }],
    },
    {
      id: 'holes', dur: 18, title: 'Holes in the cloth',
      beats: [
        { at: 0.4, say: 'Now list free loops the same way, row under row.' },
        { at: 5.6, say: 'One row never finishes: no number has an odd double.' },
        { at: 11.0, say: 'A row that runs for ever has no entry to add one to.' },
        { at: 14.6, say: 'Skipping it would need a test for stopping. Can one exist?' },
      ],
      camera: [{ at: 3, ...FRONT(10.6, 0.8, 0.6, 9.5, 0) }, { at: 18, ...FRONT(10.2, 0.9, 0.6, 9.5, -0.4) }],
      shots: [{ at: 0.4, key: 'loom:holes', dur: 3.6, stagger: 0.5, lift: 0.6 }],
    },
    {
      id: 'coda', dur: 14, title: 'Coda',
      beats: [
        { at: 0.4, who: 'Figure', say: 'So some loops I can start, but never promise to finish?' },
        { at: 4.8, who: 'Ground', say: 'Yes. And no list of bounded loops holds every answer.' },
        { at: 9.4, say: 'Next: numbers that name sentences.' },
      ],
      camera: [{ at: 4, ...FRONT(11, 0.9, 0.0, 10) }, { at: 14, ...FRONT(13, 1.2, 0.2, 11) }],
      shots: [{ at: 7.0, key: 'scatter', dur: 5.0, stagger: 0.7, lift: 0.8 }],
    },
  ],
});

/**
 * What a phone shows at each caption: [arrives at, look, span] per scene (js/core/cinema/phone.js; ep07-stand.js phonedPlay).
 * The loom and its holes are framed a little closer so the column and row names stand apart. Deep dives that borrow a
 * scene keep its frames (ep11-d1.js borrow).
 */
export const FRAMES = Object.freeze({
  door: [[0, [0.03, 1.52, -0.14], 10.56], [6.2, [0.05, 0, -0.04], 8.96], [11.2, [0.03, -0.01, -0.07], 7.65]],
  mul: [[0, [-0.05, -0.01, -0.06], 7.5]],
  ladder: [[0, [0.05, -0.21, -0.12], 6.8], [6.4, [0.01, -0.67, -0.07], 6.8], [11.4, [-0.03, -1.15, -0.01], 6.8], [17, [-0.07, -1.63, 0.06], 6.8]],
  stairs: [[0, [0.02, 0.66, -0.21], 10], [6.6, [0.03, -0.48, -0.03], 10]],
  tests: [[0, [-0.04, 1.27, -0.07], 9.5], [6.6, [-0.04, 0.19, 0.02], 9.5]],
  avalanche: [[0, [0.05, -0.47, -0.04], 10.01], [6.4, [0.01, -0.46, -0.02], 11.34], [12.5, [-0.03, 0.67, -0.12], 12]],
  free: [[0, [0.01, -0.64, -1.16], 9.5], [6.4, [0.04, -1.78, -0.53], 9.5]],
  bound: [[0, [-0.05, 0.25, -0.05], 7.5]],
  never: [[0, [0.01, -1.64, -0.39], 9.5]],
  wondrous: [[0, [0, -1.57, 0.07], 11.5]],
  loom: [[0, [-0.75, 1.35, 0], 8.0], [6.6, [-0.75, 0.2, 0], 8.0]],
  holes: [[0, [-0.7, 1.6, 0], 8.0], [6.4, [-0.7, 0.4, 0], 8.0]],
  coda: [[0, [-0.04, 1.42, -0.07], 9.93]],
});
export const PLAY = Object.freeze(phonedPlay(RAW, FRAMES));

const BUILT = build(PLAY);

/** Each concept with the moment it is explained (the start of the caption that names it). */
export const INDEX = Object.freeze(BUILT.scenes.flatMap((s) => s.beats.filter((b) => b.concept).map((b) => Object.freeze({ concept: b.concept, t: Math.round((s.start + b.at) * 100) / 100, scene: s.id }))));

export const CREDIT = Object.freeze({
  text: 'BlooP and FlooP; Primitive recursive function; Ackermann function, Wikipedia, CC BY-SA 4.0',
  href: 'https://en.wikipedia.org/w/index.php?title=BlooP_and_FlooP&oldid=1381736146',
  note: 'Captions and dialogue are original; every step, value and try on screen is computed (js/core/geb/loops.js, bloop-cinema.js).',
});

const A = (stands, anchor, material, scene, idea, thing, proof, breaks) => Object.freeze({ stands, anchor, material, scene, maps: Object.freeze([Object.freeze({ idea, thing })]), proof, breaks });
export const CAST = Object.freeze([
  A('a bounded loop', 'hourglass', 'sand', 'mul', 'a loop whose number of steps is fixed by its inputs before it runs',
    'an hourglass whose grains are counted before the first one falls', 'bloop.hourglass',
    'an hourglass measures time; a bounded loop counts steps, and its count is exact'),
  A('a primitive recursive function', 'candle', 'wax', 'ladder', 'each rung repeats the one below, and each halts after a count known in advance',
    'each candle is taller than the last, yet each burns down to its stub', 'bloop.candle',
    'a candle can be blown out early; a bounded program always runs its full count'),
  A('rungs of the ladder', 'staircase', 'stone', 'stairs', 'each rung grows faster than the one below',
    'each flight of steps is steeper than the last, and each has a top', 'bloop.stairs',
    'a staircase rises evenly; the rungs grow by repeating, so their heights leap'),
  A('the Ackermann function', 'avalanche', 'snow', 'avalanche', 'a computable function that outgrows every rung of the ladder',
    'a snowball that grows faster than any stair can climb', 'bloop.avalanche',
    'an avalanche stops at the valley floor; A keeps growing, and the finite check here is no proof of the general theorem'),
  A('an unbounded loop', 'whirlpool', 'water', 'free', 'a loop that searches with no count fixed in advance, and may never stop',
    'a whirlpool turns round and round with no promise of letting go', 'bloop.whirlpool',
    'a whirlpool spends its energy and stills; a free loop with nothing to find turns for ever'),
  A('a bounded test', 'ratchet', 'brass', 'tests', 'a yes-or-no question settled by a loop whose number of passes is fixed in advance',
    'a ratchet turns one tooth per pass, and has only so many teeth', 'bloop.ratchet',
    'a ratchet can jam or slip; the bounded test always finishes, and here it found its pair early'),
  A('a test with no known bound', 'waterfall', 'water', 'wondrous', 'a search that has always stopped so far, with no bound known in advance',
    'water that keeps falling, with nothing to say when the fall ends', 'bloop.waterfall',
    'a waterfall ends at the pool below; whether every number reaches 1 is not known, and a finite check proves nothing for all'),
  A('the diagonal argument', 'loom', 'thread', 'loom', 'a new row that differs from row n at place n, so it is no row',
    'a diagonal thread crosses each row once, at a different place', 'bloop.loom',
    'a loom has a last row; the list of bounded programs never ends, and the argument still holds'),
]);
