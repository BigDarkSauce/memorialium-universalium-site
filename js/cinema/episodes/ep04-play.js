/**
 * Episode 4 of the GEB cinema, "Consistency and geometry": the screenplay (pure data), its index, credit, cast and hold.
 * Chalk on a dark glass board draws Euclid's postulates with a brass ruler; the fifth is the keystone of a stone arch that,
 * taken out, leaves the arch standing (absolute geometry, Saccheri's search for a contradiction, Beltrami); a glass globe
 * carries triangles whose angles add to more than 180 degrees, where a POINT is a pair of opposite points; fabric over a
 * saddle carries a triangle of computed geodesics that adds to less; the page has one parallel and the sphere none, but the
 * sphere bends earlier postulates too; the hyperbolic plane keeps all four, so the fifth is independent. Then the chapter's own lesson: the pq-system with one more axiom is inconsistent read one way and
 * consistent read another (a spirit level for readings), incomplete under a loose reading and complete under a tight one;
 * the learner picks a reading; three players who beat each other in a ring are possible, three numbers bigger in a ring
 * are not; point and line are undefined terms; a glass shattered by its own note stands for a record no player can play.
 * Words are original; every angle, sum, count and verdict on screen is computed (js/core/geb/geometry.js,
 * js/core/geb/geometry-cinema.js, ep04-rigor.js; tests/cinema-ep04.test.mjs).
 *
 * Shot keys (ep04-forms.js): dust, board, post:line, post:circle, par, tri, arch, arch:open, globe:oct|tilt|small|lines,
 * saddle, pair, pq2:none|equals|atLeast|lessThan|equalsOrOne, level:equals|atLeast, cycle, word, goblet, goblet:shards.
 */
import { build } from '../../core/cinema/timeline.js';
import { READING_ORDER } from './ep04-rigor.js';
import { path } from '../camera.js';

/**
 * What a phone shows (js/core/cinema/phone.js): a scene's `phone` lists [local time, look, span] frames, one per caption
 * that needs its own. Every camera key gets the active frame; a key is added 0.2 s before each frame's time and 0.8 s after it,
 * so the phone switches between captions and arrives once its subject is there, and one at the scene's start, so a scene never
 * opens easing from the last scene's frame. Added keys lie on the film's own camera path, so the desktop view is unchanged.
 * (The same helper as episode 3's, ep03-play.js.)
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
// phone frames: the board whole, the globe with its angles, the grid with its numbers and readings, the page and the sphere
const PH_BOARD = [[0, 0.3, 0], 9.6]; const PH_GLOBE = [[0, 0.3, 0], 6.8]; const PH_GRID = [[0.2, 0.0, 0], 9.8]; const PH_PAIR = [[-0.3, 0.4, 0], 10.4];

const FRONT = (z = 10.5, y = 0.6, x = 0, span = 9.5) => ({ pos: [x, y, z], look: [0, 0.3, 0], span });
const GLOBE = (x = 4.2, y = 3.0, z = 7.6) => ({ pos: [x, y, z], look: [0, 0.3, 0], span: 6.5 });
const GRIDCAM = (x = 0, z = 10.6, y = 0.5) => ({ pos: [x, y, z], look: [0, 0.4, 0], span: 10 });

/** The interactive beat: the learner reads q in one of four ways; the goal is a reading that is consistent and complete. */
export const HOLD = Object.freeze({ id: 'reading', start: 'none', options: READING_ORDER, goal: 'equalsOrOne' });

/** The screenplay before its phone keys are added: deep dives reuse its scenes and add the keys on their own camera path. */
export const RAW = Object.freeze({
  id: 'ep04',
  title: 'Consistency and geometry',
  scenes: [
    {
      id: 'postulates', dur: 18, title: 'Five postulates',
      beats: [
        { at: 0.6, say: 'Euclid built geometry on five postulates: a ground floor for all the rest.' },
        { at: 6.4, say: 'Through any two points, one straight line.' },
        { at: 11.8, say: 'Any centre, any reach: a circle.' },
      ],
      camera: [{ at: 0, pos: [0, 2.4, 15], look: [0, 0.3, 0], span: 12 }, { at: 6, ...FRONT(11) }, { at: 18, ...FRONT(10.6, 0.7, 0.5) }],
      shots: [{ at: 0, key: 'dust', dur: 0 }, { at: 0.6, key: 'board', dur: 3.6, stagger: 0.7, lift: 0.8 }, { at: 6.2, key: 'post:line', dur: 2.0, stagger: 0.4, lift: 0.3 }, { at: 11.6, key: 'post:circle', dur: 2.2, stagger: 0.5, lift: 0.3 }],
      phone: [[0, ...PH_BOARD]],
    },
    {
      id: 'fifth', dur: 20, title: 'The fifth',
      beats: [
        { at: 0.4, say: 'The fifth is long: a line, and a point off it.' },
        { at: 5.2, say: 'Through the point, exactly one line never meets the first.', concept: 'the parallel postulate' },
        { at: 10.4, say: 'Tilt it even slightly, and far away the two meet.' },
        { at: 15.0, say: 'Said another way: every triangle\'s angles add to 180 degrees.' },
      ],
      camera: [{ at: 4, ...FRONT(10.6, 0.6, 0) }, { at: 20, ...FRONT(10.8, 0.8, -0.5) }],
      shots: [{ at: 0.4, key: 'par', dur: 2.6, stagger: 0.5, lift: 0.3 }, { at: 14.8, key: 'tri', dur: 2.2, stagger: 0.4, lift: 0.3 }],
      phone: [[0, [0, 0.0, 0], 9.6]],
    },
    {
      id: 'keystone', dur: 22, title: 'The keystone',
      beats: [
        { at: 0.4, say: 'Euclid\'s first 28 propositions never need the fifth.' },
        { at: 4.8, say: 'For centuries geometers tried to prove it from the other four.' },
        { at: 9.6, say: 'Saccheri assumed it false and hunted a contradiction. He never truly found one.' },
        { at: 14.6, say: 'Pull the keystone: four postulates still stand. Beltrami showed it in 1868.' },
      ],
      camera: [{ at: 4, pos: [1.6, 1.0, 11.5], look: [0, 0.3, 0], span: 10 }, { at: 22, pos: [-1.8, 1.0, 11.2], look: [0, 0.5, 0], span: 10 }],
      shots: [{ at: 0.4, key: 'arch', dur: 3.6, stagger: 0.6, lift: 0.8 }, { at: 14.6, key: 'arch:open', dur: 2.6, stagger: 0, lift: 0 }],
      phone: [[0, [0.35, 0.5, 0], 7.4]],
    },
    {
      id: 'globe', dur: 20, title: 'The globe',
      beats: [
        { at: 0.4, say: 'Now draw on a globe, where a straight line is a great circle.' },
        { at: 5.6, say: 'Swap the fifth for its negation, and you get a non-Euclidean geometry.', concept: 'non-Euclidean geometry' },
        { at: 11.0, say: 'Here every two lines meet: there are no parallels at all.' },
        { at: 16.0, say: 'This triangle has three right angles: 270 degrees.' },
      ],
      camera: [{ at: 4, ...GLOBE(4.6, 3.2, 8.2) }, { at: 20, ...GLOBE(3.4, 3.6, 8.0) }],
      shots: [{ at: 0.4, key: 'globe:oct', dur: 3.8, stagger: 0.7, lift: 0.8 }],
      phone: [[0, ...PH_GLOBE]],
    },
    {
      id: 'excess', dur: 16, title: 'The excess',
      beats: [
        { at: 0.4, say: 'A smaller triangle bulges less, and its angles add to less.' },
        { at: 5.6, say: 'The excess over 180, in radians, times R squared, is its area.' },
        { at: 11.0, say: 'Shrink it to a speck and it is nearly flat.' },
      ],
      camera: [{ at: 4, ...GLOBE(3.0, 3.2, 8.4) }, { at: 16, ...GLOBE(1.2, 2.2, 8.6) }],
      shots: [{ at: 0.4, key: 'globe:tilt', dur: 2.4, stagger: 0.3, lift: 0.2 }, { at: 10.8, key: 'globe:small', dur: 2.2, stagger: 0.3, lift: 0.2 }],
      phone: [[0, ...PH_GLOBE]],
    },
    {
      id: 'saddle', dur: 18, title: 'The saddle',
      beats: [
        { at: 0.4, say: 'Drape fabric over a saddle; its straightest paths spread apart.' },
        { at: 4.6, say: 'Lobachevsky in 1829, and Bolyai soon after, published this geometry.' },
        { at: 9.0, say: 'Measured on the fabric, this triangle\'s angles add to less than 180.' },
        { at: 14.0, say: 'Through a point pass many lines that never meet the first.' },
      ],
      camera: [{ at: 4, pos: [0, 4.6, 9.2], look: [0, 0.4, 0], span: 9 }, { at: 18, pos: [2.2, 4.0, 9.0], look: [0, 0.4, 0], span: 9 }],
      shots: [{ at: 0.4, key: 'saddle', dur: 3.6, stagger: 0.6, lift: 0.8 }],
      phone: [[0, [0, 0.4, 0], 7.2]],
    },
    {
      id: 'absolute', dur: 14, title: 'Two worlds',
      beats: [
        { at: 0.4, say: 'On the page, one parallel through the point. On the sphere, none.' },
        { at: 5.0, say: 'But the sphere bends earlier postulates too: opposite points share endlessly many lines.' },
        { at: 9.6, say: 'The hyperbolic plane keeps all four and denies the fifth: it is independent.' },
      ],
      camera: [{ at: 4, ...FRONT(11.4, 1.2, 0, 11) }, { at: 14, ...FRONT(11.2, 1.0, -0.4, 11) }],
      shots: [{ at: 0.4, key: 'pair', dur: 3.2, stagger: 0.6, lift: 0.8 }],
      phone: [[0, ...PH_PAIR]],
    },
    {
      id: 'twopq', dur: 22, title: 'One more axiom',
      beats: [
        { at: 0.4, say: 'Back to the pq-system, with one more axiom: x p - q x.' },
        { at: 5.6, say: 'Each dot is a sum and a z; bright dots are theorems.' },
        { at: 11.0, say: 'Read q as equals: now it proves 2 plus 1 equals 2.' },
        { at: 16.4, say: 'False theorems under that reading: the system looks inconsistent.' },
      ],
      camera: [{ at: 4, ...GRIDCAM() }, { at: 22, ...GRIDCAM(0.4, 10.4, 0.6) }],
      shots: [{ at: 0.4, key: 'pq2:none', dur: 3.2, stagger: 0.6, lift: 0.8 }, { at: 10.8, key: 'pq2:equals', dur: 2.4, stagger: 0.4, lift: 0.2 }],
      phone: [[0, ...PH_GRID]],
    },
    {
      id: 'level', dur: 20, title: 'A level for readings',
      beats: [
        { at: 0.4, say: 'A spirit level for readings: does any theorem come out false?' },
        { at: 5.4, say: 'Read as equals: the bubble tips. Read as at least: it rests.' },
        { at: 10.8, say: 'Every theorem true under a reading: the system is consistent.', concept: 'consistency' },
        { at: 15.6, say: 'Consistency belongs to a system with its reading, not to symbols alone.' },
      ],
      camera: [{ at: 4, ...GRIDCAM(0, 11.4, 0.9) }, { at: 20, ...GRIDCAM(0.4, 11.2, 1.1) }],
      shots: [{ at: 0.4, key: 'level:equals', dur: 3.0, stagger: 0.6, lift: 0.8 }, { at: 7.6, key: 'level:atLeast', dur: 2.0, stagger: 0.3, lift: 0.2 }],
      phone: [[0, [0.2, 0.6, 0], 9.8]],
    },
    {
      id: 'complete', dur: 20, title: 'Complete',
      beats: [
        { at: 0.4, say: 'Read as at least, many true statements are never theorems.' },
        { at: 5.4, say: 'That system is incomplete: its reading says more than it proves.' },
        { at: 10.4, say: 'Tighten the reading to equals, or exceeds by one.' },
        { at: 14.8, say: 'Every truth a theorem, every theorem true: complete.', concept: 'completeness' },
      ],
      camera: [{ at: 4, ...GRIDCAM(0, 10.8, 0.5) }, { at: 20, ...GRIDCAM(-0.4, 10.6, 0.6) }],
      shots: [{ at: 0.4, key: 'pq2:atLeast', dur: 2.4, stagger: 0.4, lift: 0.3 }, { at: 10.2, key: 'pq2:equalsOrOne', dur: 2.4, stagger: 0.4, lift: 0.2 }],
      phone: [[0, ...PH_GRID]],
    },
    {
      id: 'choose', dur: 10, title: 'Your reading',
      beats: [
        { at: 0.4, say: 'Your turn: choose a reading of q.' },
        { at: 5.0, say: 'Only one reading here is both consistent and complete.' },
      ],
      camera: [{ at: 4, ...GRIDCAM(0, 10.6, 0.5) }, { at: 10, ...GRIDCAM(0.3, 10.6, 0.6) }],
      shots: [{ at: 0.4, key: 'pq2:none', dur: 2.0, stagger: 0.3, lift: 0.2 }],
      phone: [[0, ...PH_GRID]],
      hold: { at: 3.0, id: 'reading' },
    },
    {
      id: 'cycle', dur: 16, title: 'A ring of three',
      beats: [
        { at: 0.4, say: 'Three theorems: T b Z, Z b E, E b T.' },
        { at: 5.0, say: 'Read b as always beats at chess: an odd ring of players, but possible.' },
        { at: 10.2, say: 'Read b as is bigger than: no numbers can do it. Inconsistent.' },
      ],
      camera: [{ at: 4, ...FRONT(10.6, 0.6, 0, 8) }, { at: 16, ...FRONT(10.4, 0.9, 0.4, 8) }],
      shots: [{ at: 0.4, key: 'cycle', dur: 3.0, stagger: 0.6, lift: 0.8 }],
      phone: [[0, [0, 0.5, 0], 6.0]],
    },
    {
      id: 'terms', dur: 18, title: 'Undefined terms',
      beats: [
        { at: 0.4, say: 'Point and line are never defined: they mean what the axioms say.', concept: 'undefined terms' },
        { at: 6.4, say: 'On the sphere a LINE is a great circle; a POINT, two opposite points.' },
        { at: 12.4, say: 'Then two LINES always meet in exactly one POINT.' },
      ],
      camera: [{ at: 4, ...FRONT(10.6, 0.8, 0) }, { at: 9, ...GLOBE(3.6, 3.0, 8.0) }, { at: 18, ...GLOBE(2.4, 3.4, 8.2) }],
      shots: [{ at: 0.4, key: 'word', dur: 3.0, stagger: 0.5, lift: 0.4 }, { at: 6.6, key: 'globe:lines', dur: 3.0, stagger: 0.6, lift: 1.0 }],
      phone: [[0, [0, 0.4, 0], 5.4], [6.6, [0.2, 0.3, 0], 7.0]],
    },
    {
      id: 'goblet', dur: 18, title: 'A note that breaks',
      beats: [
        { at: 0.4, say: 'A record player turns grooves into sound, and sound shakes the player.' },
        { at: 5.4, say: 'Every glass has its own note: play that note and it shatters.' },
        { at: 10.6, say: 'So for every player there is a record it cannot play.' },
        { at: 15.0, say: 'Gödel found that backfire in number theory.' },
      ],
      camera: [{ at: 4, pos: [-1.2, 1.0, 8.6], look: [-0.8, 0.4, 0], span: 7.5 }, { at: 18, pos: [0.4, 1.4, 9.4], look: [-0.4, 0.0, 0], span: 8.5 }],
      shots: [{ at: 0.4, key: 'goblet', dur: 3.4, stagger: 0.6, lift: 0.8 }, { at: 13.0, key: 'goblet:shards', dur: 1.4, stagger: 0.2, lift: 0.6 }],
      phone: [[0, [-0.4, 0.3, 0], 5.6]],
    },
    {
      id: 'coda', dur: 12, title: 'Coda',
      beats: [
        { at: 0.4, who: 'Figure', say: 'So the fifth rule was never a law of space?' },
        { at: 4.4, who: 'Ground', say: 'Only of the page. The hyperbolic world does without it.' },
        { at: 8.4, say: 'Next: stories inside stories, and the way back out.' },
      ],
      camera: [{ at: 4, ...FRONT(11.4, 1.2, 0, 11) }, { at: 12, pos: [0, 2.4, 15], look: [0, 0.3, 0], span: 12 }],
      shots: [{ at: 0.4, key: 'pair', dur: 2.6, stagger: 0.5, lift: 0.5 }, { at: 8.6, key: 'dust', dur: 3.2, stagger: 0.7, lift: -0.4 }],
      phone: [[0, ...PH_PAIR]],
    },
  ],
});

export const PLAY = Object.freeze(phoned(RAW));

const BUILT = build(PLAY);

export const INDEX = Object.freeze(BUILT.scenes.flatMap((s) => s.beats.filter((b) => b.concept).map((b) => Object.freeze({ concept: b.concept, t: Math.round((s.start + b.at) * 100) / 100, scene: s.id }))));

export const CREDIT = Object.freeze({
  text: 'Parallel postulate, Non-Euclidean geometry, Consistency, Completeness (logic) and Spherical trigonometry, Wikipedia, CC BY-SA 4.0',
  href: 'https://en.wikipedia.org/wiki/Parallel_postulate',
  note: 'Captions and dialogue are original; every angle, angle sum, count and verdict on screen is computed.',
});

const part = (stands, anchor, material, scene, idea, thing, proof, breaks) => Object.freeze({ stands, anchor, material, scene, maps: Object.freeze([Object.freeze({ idea, thing })]), proof, breaks });

export const CAST = Object.freeze([
  part('the postulates of the page', 'ruler', 'brass', 'postulates',
    'through two points exactly one straight line', 'a ruler laid on two points draws one line',
    'geometry.ruler', 'a ruler has width and two ends; a line of geometry has neither'),
  part('the parallel postulate', 'keystone', 'stone', 'keystone',
    'the fifth postulate, thought to hold the others together', 'the top stone of an arch, thought to hold the rest up',
    'geometry.keystone', 'a real arch falls without its keystone; the other four postulates stand without the fifth'),
  part('a sphere: no parallels', 'globe', 'glass', 'globe',
    'a geometry where lines are great circles and every two meet', 'a glass globe where every two great circles cross',
    'geometry.globe', 'a globe is a ball in flat space; the sphere\'s geometry knows only its surface'),
  part('a saddle: many parallels', 'fabric', 'thread', 'saddle',
    'a geometry where triangles of straightest paths add to less than 180 degrees', 'fabric draped over a saddle, its shortest threads spreading apart',
    'geometry.saddle', 'a saddle curves more in its middle than at its rim; the hyperbolic plane curves the same everywhere'),
  part('consistency', 'spirit level', 'glass', 'level',
    'under a reading, no theorem comes out false', 'the bubble rests at the centre, tilted to neither side',
    'geometry.level', 'a level reads one plank; consistency is checked here only over the strings shown, by counting'),
  part('undefined terms', 'chalk', 'chalk', 'terms',
    'point and line mean only what the axioms say of them', 'a chalk mark means whatever we agree it marks',
    'geometry.terms', 'chalk smudges and fades; an undefined term keeps exactly the meaning the axioms give it'),
]);
