/**
 * Episode 5 of the GEB cinema, "Recursion": the screenplay (pure data), its index, credit, cast and hold.
 * Glass nesting dolls open one inside another down to a solid stone pebble (the base case); a mirror tunnel has no floor;
 * nested brackets write the dolls down; network B of lesson 4 is a labyrinth of stone rooms and brass corridors, one of
 * which calls the whole network again (a node expanded only when reached); a gold bead reads ( ( ) ( ( ) ) ) through three
 * copies; brass bowls on a spring pile up and come off, each holding a return address (the stack); a thread laid on the way
 * in leads out; the learner walks a string through the network. Then recursion in numbers: FIBO calls itself down to its
 * floor while the forward count needs no stack, and a new floor gives the Lucas numbers; Diagram G grows like a fern with
 * the Fibonacci numbers up its edge; two functions defined through each other; the Q-sequence, chaos from an orderly rule.
 * Words are original; every reading, depth, stack and number on screen is computed (js/core/geb/rtn.js, ep05-rigor.js;
 * tests/cinema-ep05.test.mjs).
 *
 * Shot keys (ep05-forms.js): dust, dolls:k, pebble, tunnel, brackets, net:1, net:3, stack, thread, fibo:tree, fibo:line,
 * lucas:line, diagramG, married, qseq.
 */
import { build } from '../../core/cinema/timeline.js';
import { path } from '../camera.js';
import { HOLD_TEXT, encode, startConfig } from './ep05-rigor.js';

/**
 * What a phone shows (js/core/cinema/phone.js): a scene's `phone` lists [local time, look, span] frames, one per caption
 * that needs its own (the pattern of ep03-play.js). Every camera key gets the active frame; a key is added 0.2 s before each
 * frame's caption and 0.8 s after it, so the phone switches between captions and arrives once the caption has begun, and one
 * at the scene's start. Added keys lie on the film's own camera path, so the desktop view is unchanged. Deep dives of this
 * episode reuse RAW scenes and pass their own screenplay through phoned.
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

const FRONT = (z = 10.5, y = 0.6, x = 0, span = 9.5) => ({ pos: [x, y, z], look: [x * 0.4, 0.2, 0], span });
const NET = (x = 0.6, z = 11.6, y = 0.8) => ({ pos: [x, y, z], look: [0.5, 0.6, 0], span: 11.5 });
const WIDE = (x = 1.4, z = 12.6, y = 0.8) => ({ pos: [x, y, z], look: [1.1, 0.4, 0], span: 13.5 });

/** The interactive beat: the learner walks a string through network B, choosing each read, call and return. */
export const HOLD = Object.freeze({ id: 'walk', text: HOLD_TEXT, start: encode(startConfig()), goal: 'won' });

// phone frames: the dolls as they come out, the whole network, the bowls, the call tree and the row of calls
const DOLLS5 = [[-0.9, 0.1, 0], 7.6]; const NET1 = [[-1.0, 1.9, 0], 7.9]; const NET3 = [[-0.45, 0.8, 0], 9.4];
const ALL = [[0.9, 0.5, 0], 11.6];

/** The screenplay before its phone keys are added: deep dives reuse its scenes and add the keys on their own camera path. */
export const RAW = Object.freeze({
  id: 'ep05',
  title: 'Recursion',
  scenes: [
    {
      id: 'dolls', dur: 18, title: 'Dolls',
      beats: [
        { at: 0.6, say: 'A glass doll opens, and inside stands a smaller doll.' },
        { at: 5.2, say: 'That one opens too, onto a smaller one still.' },
        { at: 10.0, say: 'A thing made of a smaller copy of itself is recursion.', concept: 'recursion' },
        { at: 14.6, say: 'But can the copies shrink for ever?' },
      ],
      camera: [{ at: 0, pos: [-2.2, 1.8, 13], look: [-2.2, 0, 0], span: 9 }, { at: 5, pos: [-1.2, 1.0, 10.6], look: [-0.6, -0.1, 0], span: 9 }, { at: 18, ...FRONT(10.6, 0.8, 0.6, 10) }],
      phone: [[0, [-3.6, 0.2, 0], 4.4], [5.2, [-2.1, 0.1, 0], 5.6], [10.0, ...DOLLS5]],
      shots: [
        { at: 0, key: 'dust', dur: 0 },
        { at: 0.6, key: 'dolls:1', dur: 3.4, stagger: 0.6, lift: 0.8, size: 5.5 },
        ...[2, 3, 4, 5].map((k, i) => ({ at: 5.2 + i * 2.6, key: `dolls:${k}`, dur: 1.6, stagger: 0.2, lift: 0.3 })),
      ],
    },
    {
      id: 'pebble', dur: 14, title: 'The pebble',
      beats: [
        { at: 0.4, say: 'The last doll does not open: a stone pebble, solid through.' },
        { at: 4.8, say: 'There the definition stops calling itself. It bottoms out.', concept: 'bottoming out' },
        { at: 9.6, say: 'A recursive definition always uses a simpler copy, never itself.' },
      ],
      camera: [{ at: 4, pos: [2.6, 0.4, 8.4], look: [2.9, -0.4, 0], span: 6 }, { at: 14, pos: [1.6, 0.8, 9.6], look: [1.6, -0.2, 0], span: 8 }],
      phone: [[0, [2.5, -0.5, 0], 4.4]],
      shots: [{ at: 0.4, key: 'pebble', dur: 2.2, stagger: 0.2, lift: 0.4 }],
    },
    {
      id: 'tunnel', dur: 14, title: 'No floor',
      beats: [
        { at: 0.4, say: 'Two mirrors face each other: frames inside frames, no floor at all.' },
        { at: 5.0, say: 'A definition that only calls itself never finishes.' },
        { at: 9.6, say: 'Every true recursion needs its pebble.' },
      ],
      camera: [{ at: 4, pos: [0.8, 0.6, 9.4], look: [0, 0.2, -3], span: 7 }, { at: 14, pos: [-0.6, 0.4, 8.8], look: [0, 0.2, -4], span: 7 }],
      phone: [[0, [0, 0.0, 0], 5.2]],
      shots: [{ at: 0.4, key: 'tunnel', dur: 3.4, stagger: 0.6, lift: 0.8 }],
    },
    {
      id: 'brackets', dur: 14, title: 'Brackets',
      beats: [
        { at: 0.4, say: 'Write each doll as a pair of brackets around what it holds.' },
        { at: 4.8, say: 'A pair holding nothing, ( ), is the pebble.' },
        { at: 9.4, say: 'This string holds pairs in pairs in pairs: three deep.' },
      ],
      camera: [{ at: 4, ...FRONT(10.2, 0.6, 0, 9) }, { at: 14, ...FRONT(10.6, 0.8, 0.4, 9) }],
      phone: [[0, [0, 0.9, 0], 5.8]],
      shots: [{ at: 0.4, key: 'brackets', dur: 3.0, stagger: 0.5, lift: 0.8 }],
    },
    {
      id: 'network', dur: 20, title: 'A network of rooms',
      beats: [
        { at: 0.4, say: 'A network of rooms reads brackets, one corridor per symbol.' },
        { at: 5.2, say: 'One corridor is marked B. To pass it, walk the whole network.' },
        { at: 10.2, say: 'A network that may call itself is a recursive transition network.', concept: 'recursive transition network' },
        { at: 15.4, say: 'Each call opens a smaller copy below, only when it is reached.' },
      ],
      camera: [{ at: 4, pos: [0, 1.4, 9.6], look: [0, 1.2, 0], span: 8 }, { at: 13, pos: [0.2, 1.2, 10.4], look: [0.4, 1.0, 0], span: 9 }, { at: 20, ...NET() }],
      phone: [[0, ...NET1], [15.4, ...NET3]],
      shots: [{ at: 0.4, key: 'net:1', dur: 3.4, stagger: 0.6, lift: 0.8 }, { at: 15.4, key: 'net:3', dur: 2.6, stagger: 0.4, lift: 0.6 }],
    },
    {
      id: 'descend', dur: 20, title: 'Down and back',
      beats: [
        { at: 0.4, say: 'A gold bead reads the string, symbol by symbol.' },
        { at: 4.6, say: 'At each B it steps down into a smaller copy.' },
        { at: 9.6, say: 'At the floor it turns back, and climbs to the room it left.' },
        { at: 15.0, say: 'Three copies deep, then all the way out.' },
      ],
      camera: [{ at: 4, ...NET(0.2, 11.8, 1.0) }, { at: 20, ...NET(1.4, 11.4, 0.6) }],
      phone: [[0, ...NET3]],
      shots: [{ at: 0, key: 'net:3', dur: 0.01 }],
    },
    {
      id: 'stack', dur: 22, title: 'The stack',
      beats: [
        { at: 0.4, say: 'Again, and keep count with brass bowls on a spring.' },
        { at: 4.8, say: 'Step down: push a bowl on the pile. Climb back: pop it off.', concept: 'push and pop' },
        { at: 10.6, say: 'Each bowl holds a return address: the room to go back to.' },
        { at: 15.6, say: 'A pile used only from the top is a stack.', concept: 'stack' },
      ],
      camera: [{ at: 4, ...WIDE() }, { at: 22, ...WIDE(1.0, 12.4, 0.6) }],
      // the return-address caption frames the bowls and their labels alone, so no label lies over another
      phone: [[0, ...ALL], [10.6, [5.9, -1.25, 0], 4.6], [15.6, ...ALL]],
      shots: [{ at: 0.4, key: 'stack', dur: 2.6, stagger: 0.4, lift: 0.4 }],
    },
    {
      id: 'thread', dur: 14, title: 'The thread',
      beats: [
        { at: 0.4, say: 'Lay a thread on the way in, and it leads you out.' },
        { at: 5.0, say: 'The stack is that thread: it remembers each door you used.' },
        { at: 9.6, say: 'You leave the copies in the reverse of the order you entered.' },
      ],
      camera: [{ at: 4, ...NET(0.4, 11.4, 1.6) }, { at: 14, ...NET(1.6, 11.0, 1.2) }],
      phone: [[0, ...NET3]],
      shots: [{ at: 0.4, key: 'thread', dur: 3.0, stagger: 0.5, lift: 0.4 }],
    },
    {
      id: 'walk', dur: 10, title: 'Your walk',
      beats: [
        { at: 0.4, say: 'Your turn: walk ( ( ) ( ) ) through the network yourself.' },
        { at: 5.0, say: 'Call B only when a smaller copy must read a whole pair.' },
      ],
      camera: [{ at: 4, ...WIDE(1.2, 12.4, 0.8) }, { at: 10, ...WIDE(1.2, 12.4, 0.8) }],
      phone: [[0, ...ALL]],
      shots: [{ at: 0.4, key: 'stack', dur: 2.0, stagger: 0.3, lift: 0.3 }],
      hold: { at: 3.0, id: 'walk' },
    },
    {
      id: 'fibo', dur: 24, title: 'Fibonacci',
      beats: [
        { at: 0.4, say: 'FIBO(n) is FIBO(n−1) plus FIBO(n−2); FIBO(1) and FIBO(2) are 1.' },
        { at: 5.6, say: 'Asked for FIBO(5), it calls itself down to the floor, five times.' },
        { at: 12.0, say: 'Forward, adding the last two, needs no stack at all.' },
        { at: 18.2, say: 'Change the floor to 1 and 3: the same rule makes Lucas numbers.' },
      ],
      camera: [{ at: 4, pos: [0, 0.6, 10.4], look: [0, 0.3, 0], span: 9 }, { at: 24, pos: [0.4, 0.4, 10.2], look: [0, 0.0, 0], span: 9.5 }],
      phone: [[0, [0, 0.3, 0], 6.4], [12.0, [0, -0.5, 0], 8.8]],
      shots: [{ at: 0.4, key: 'fibo:tree', dur: 3.0, stagger: 0.6, lift: 0.8 }, { at: 12.0, key: 'fibo:line', dur: 2.4, stagger: 0.4, lift: 0.6 }, { at: 18.4, key: 'lucas:line', dur: 1.6, stagger: 0.2, lift: 0.2 }],
    },
    {
      id: 'diagramG', dur: 20, title: 'Diagram G',
      beats: [
        { at: 0.4, say: 'Hang each number n from the smaller number G(n) = n − G(G(n−1)).' },
        { at: 6.6, say: 'The tree grows like a fern, each branch a copy of the whole.' },
        { at: 12.6, say: 'Up its right edge climb the Fibonacci numbers: 1, 2, 3, 5, 8, 13.' },
      ],
      camera: [{ at: 4, pos: [0.4, 0.6, 10.8], look: [0.4, 0.4, 0], span: 9.5 }, { at: 20, pos: [1.6, 0.8, 10.2], look: [1.2, 0.6, 0], span: 9.5 }],
      phone: [[0, [0.5, 0.4, 0], 8.8]],
      shots: [{ at: 0.4, key: 'diagramG', dur: 3.4, stagger: 0.6, lift: 0.8 }],
    },
    {
      id: 'married', dur: 16, title: 'A married pair',
      beats: [
        { at: 0.4, say: 'Two functions, F and M, each defined through the other.' },
        { at: 5.6, say: 'Recursion can be indirect: F calls M, M calls F, and both bottom out.' },
        { at: 11.0, say: 'Their values climb side by side, never more than one apart.' },
      ],
      camera: [{ at: 4, pos: [0, 0.4, 10.6], look: [0, 0.2, 0], span: 12 }, { at: 16, pos: [0.6, 0.6, 10.4], look: [0.2, 0.2, 0], span: 12 }],
      phone: [[0, [-2.4, 0, 0], 7.6], [11.0, [-0.6, -0.1, 0], 10.6]],
      shots: [{ at: 0.4, key: 'married', dur: 3.0, stagger: 0.6, lift: 0.8 }],
    },
    {
      id: 'qseq', dur: 14, title: 'Chaos from order',
      beats: [
        { at: 0.4, say: 'Q(n) adds two earlier values, chosen by the last two.' },
        { at: 5.0, say: 'An orderly rule, and the result looks like chaos.' },
        { at: 9.6, say: 'Simple recursion can make something no one can predict.' },
      ],
      camera: [{ at: 4, pos: [0, 0.4, 11], look: [0, 0.2, 0], span: 13.5 }, { at: 14, pos: [0.4, 0.6, 10.8], look: [0.2, 0.2, 0], span: 13.5 }],
      phone: [[0, [0, 0.2, 0], 12.8]],
      shots: [{ at: 0.4, key: 'qseq', dur: 3.0, stagger: 0.6, lift: 0.8 }],
    },
    {
      id: 'coda', dur: 12, title: 'Coda',
      beats: [
        { at: 0.4, who: 'Figure', say: 'How deep did we go, in the end?' },
        { at: 4.2, who: 'Ground', say: 'Three bowls deep. The pebble told us where to turn.' },
        { at: 8.4, say: 'Next: a melody that chases its own echo.' },
      ],
      camera: [{ at: 4, ...FRONT(10.6, 0.8, 0.6, 10) }, { at: 12, pos: [0, 2.2, 15], look: [0, 0.2, 0], span: 12 }],
      phone: [[0, ...DOLLS5]],
      shots: [{ at: 0.4, key: 'dolls:5', dur: 3.0, stagger: 0.5, lift: 0.8 }, { at: 8.6, key: 'dust', dur: 3.2, stagger: 0.7, lift: -0.4 }],
    },
  ],
});

export const PLAY = Object.freeze(phoned(RAW));
const BUILT = build(PLAY);

export const INDEX = Object.freeze(BUILT.scenes.flatMap((s) => s.beats.filter((b) => b.concept).map((b) => Object.freeze({ concept: b.concept, t: Math.round((s.start + b.at) * 100) / 100, scene: s.id }))));

export const CREDIT = Object.freeze({
  text: 'Recursion, Recursive transition network, Fibonacci number and Hofstadter sequence, Wikipedia, CC BY-SA 4.0',
  href: 'https://en.wikipedia.org/wiki/Recursive_transition_network',
  note: 'Captions and dialogue are original; every reading, depth, stack and number on screen is computed.',
});

const part = (stands, anchor, material, scene, idea, thing, proof, breaks) => Object.freeze({ stands, anchor, material, scene, maps: Object.freeze([Object.freeze({ idea, thing })]), proof, breaks });

export const CAST = Object.freeze([
  part('recursion', 'nesting dolls', 'glass', 'dolls',
    'n pairs of brackets, each inside the last, read n networks deep', 'n dolls, each standing inside the last',
    'recursion.dolls', 'a doll is a little smaller than the one it sits in; a recursive copy need not be smaller in size, only nearer the base'),
  part('bottoming out', 'pebble', 'stone', 'pebble',
    'the deepest network leaves by the corridor that calls nothing', 'the last doll is a solid pebble that does not open',
    'recursion.floor', 'a pebble is still a thing to hold; a base case is only a rule that stops the calling'),
  part('a regress without a floor', 'mirror tunnel', 'glass', 'tunnel',
    'a network that can only call itself accepts nothing', 'two mirrors face to face show frames without end',
    'recursion.regress', 'real mirrors dim and blur the copies; a floorless definition just never returns'),
  part('a recursive transition network', 'labyrinth', 'stone', 'network',
    'network B reads exactly the strings whose brackets all close', 'rooms joined by corridors, one corridor leading into a copy of the whole',
    'recursion.rtn', 'a real labyrinth has a fixed number of rooms; each call here builds a fresh copy of the network'),
  part('push and pop', 'bowl', 'brass', 'stack',
    'each call sets a network on the stack and each return takes off the last one', 'the last bowl set on the pile is the first lifted off',
    'recursion.stack', 'real bowls can be pulled from the middle; a stack only ever moves its top'),
  part('the stack\'s top stays in reach', 'spring', 'brass', 'stack',
    'pushing presses the pile down one step, so the top is always at hand', 'a spring under the bowls sinks one bowl\'s height for each bowl set on it',
    'recursion.spring', 'a real spring grows stiffer and bounces; this one gives exactly one step per bowl'),
  part('the stack remembers the way back', 'thread', 'thread', 'thread',
    'after a return the reader stands in the room it left, past the door it used', 'a thread laid on the way in leads back door by door',
    'recursion.thread', 'a thread can tangle or snap; the stack keeps every door exactly'),
  part('a recursively defined tree', 'fern frond', 'leaf', 'diagramG',
    'every n hangs from G(n), and each Fibonacci number from the one before', 'each leaflet of a fern is the frond again, smaller',
    'recursion.fern', 'a fern stops after a few levels; Diagram G goes on for ever, and only its first 34 nodes are drawn'),
]);
