/**
 * Episode 15, deep dive 1: "A decider put to the test" (a sublesson; docs/rebuild/cinema/03-BUILDER.md, "Deep dives").
 * It branches from the contrary scene and works the halting argument through on a real candidate decider: a watcher
 * that runs a machine for n steps. Over all 20,736 two-state machines the film counts whom each watcher misjudges
 * (js/core/geb/halting-cinema.js haltingTimes, watcherErrs), then shows that every decider, watcher or wiser, is fooled
 * by its own contrary. Built on episode 15's own sets (same scene ids, bodies and labels), plus its 'watch' scene.
 */
import { build } from '../../core/cinema/timeline.js';
import { makeEpisode as filmOver } from './ep15-film.js';
import { RAW as EP } from './ep15-play.js';
import { phonedPlay } from './ep15-stand.js';
import { PROOFS as ALL } from './ep15-rigor.js';

const scene = (id, beats) => ({ ...EP.scenes.find((s) => s.id === id), beats });

export const RAW = Object.freeze({
  id: 'ep15d1',
  title: 'A decider put to the test',
  scenes: [
    scene('tops', [
      { at: 0.4, say: 'A real decider to try: watch a machine for n steps.' },
      { at: 6.0, say: 'Stopped by then? Say halts. Still running? Say runs forever.' },
      { at: 11.0, say: 'It is never wrong about halts. Only forever can be a mistake.' },
      { at: 15.6, say: 'This one stopped at step six. A watcher of five would miss it.' },
    ]),
    {
      id: 'watch', dur: 22, title: 'Every two-state machine',
      beats: [
        { at: 0.4, say: 'All 20,736 two-state machines: how many halt after each step count?', concept: 'step-bounded watcher' },
        { at: 5.6, say: 'Watch for three steps: 184 halting machines are called endless.' },
        { at: 11.0, say: 'Watch for six: none here is missed. Every two-state halter stops by six.' },
        { at: 16.6, say: 'But a three-state machine runs fourteen steps. Raise the watch; another outruns it.' },
      ],
      camera: [{ at: 3, pos: [0, 0.6, 10.4], look: [0, -0.4, 0], span: 9.5 }, { at: 22, pos: [0.6, 0.9, 10.0], look: [0, -0.4, 0], span: 9.5 }],
      shots: [{ at: 0.4, key: 'watch', dur: 3.0, stagger: 0.6, lift: 0.8 }],
    },
    scene('contrary', [
      { at: 0.4, say: 'Any decider, watcher or wiser, fills a table: program by input.' },
      { at: 5.4, say: 'C reads the diagonal and does the opposite of each answer.' },
      { at: 10.4, say: 'Row by row, C disagrees at least once.' },
      { at: 17.4, say: 'So whatever the decider is, some program fools it: C itself.' },
    ]),
    scene('knot', [
      { at: 0.4, say: 'Give C its own number, and D must answer about C.' },
      { at: 4.8, say: 'Whatever D says there, C does the other thing.' },
      { at: 10.0, say: 'Watchers fail on slow machines; every decider fails on its contrary.' },
      { at: 14.4, say: 'That is the proof: no decider is right about every program.' },
    ]),
  ],
});

/** What a phone shows at each caption: [arrives at, look, span] per scene (js/core/cinema/phone.js; ep07-stand.js phonedPlay). */
export const FRAMES = Object.freeze({
  tops: [[0, [0.03, -0.96, 0.02], 10.5]],
  watch: [[0, [-0.03, 0.8, -0.1], 9.5], [6.4, [-0.03, -0.33, 0.02], 9.5]],
  contrary: [[0, [0.01, 0.41, -0.01], 9.5]],
  knot: [[0, [0.05, 1.35, -0.07], 9], [5.6, [0.05, -0.12, 0.04], 9]],
});
export const PLAY = Object.freeze(phonedPlay(RAW, FRAMES));

const BUILT = build(PLAY);
export const INDEX = Object.freeze(BUILT.scenes.flatMap((s) => s.beats.filter((b) => b.concept).map((b) => Object.freeze({ concept: b.concept, t: Math.round((s.start + b.at) * 100) / 100, scene: s.id }))));
export const CREDIT = Object.freeze({
  text: 'Halting problem; Busy beaver, Wikipedia, CC BY-SA 4.0',
  href: 'https://en.wikipedia.org/wiki/Busy_beaver',
  note: 'A deep dive of episode 15. Captions are original; every count of machines and every table is computed.',
});

const C = (stands, anchor, material, sc, idea, thing, proof, breaks) => Object.freeze({ stands, anchor, material, scene: sc, maps: Object.freeze([Object.freeze({ idea, thing })]), proof, breaks });
export const CAST = Object.freeze([
  C('the halting question', 'spinning top', 'brass', 'tops', 'will the run ever stop', 'will the top ever fall; watching longer never tells', 'halting.watch',
    'a real top always falls in the end; some machines truly run forever'),
  C('a watcher of n steps', 'hourglass', 'sand', 'watch', 'stop watching after n steps and call every run still going endless', 'turn the glass; when the sand has run out, stop watching and call it', 'halting.watchers',
    'an hourglass measures time; the watcher counts steps, and its error is exactly the machines that halt later'),
  C('a decider\'s table', 'abacus', 'glass', 'contrary', 'every program\'s answers laid out by input, read off by rows', 'rows of beads, one per answer, read row by row', 'halting.diagonal',
    'an abacus row can be slid to any value; a decider\'s row is fixed by the decider'),
  C('the decider fed to itself', 'knot', 'thread', 'knot', 'C asks the decider about C itself, then does the opposite', 'a rope passed back through its own loop and pulled tight', 'halting.self',
    'a knot holds fast when pulled; the self-question leaves no consistent answer at all'),
]);
export const PROOFS = Object.freeze(Object.fromEntries(Object.entries(ALL).filter(([id]) => CAST.some((c) => c.proof === id))));

export const makeEpisode = ({ glyph, n } = {}) => filmOver({ glyph, n, play: PLAY, index: INDEX, credit: CREDIT });
