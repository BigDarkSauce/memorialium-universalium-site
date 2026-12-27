/**
 * Episode 10, deep dive 1: "Critical mass" (a sublesson; docs/rebuild/cinema/03-BUILDER.md, "Deep dives"). It branches
 * from the threshold scene and goes further: run colonies of every size, ten of each, and count how many keep a trail
 * lit. The answer jumps from none to all within a few ants, a threshold no single ant holds; a neuron's threshold is the
 * same idea one level down. Built on episode 10's own sets (scene.as borrows a scene); every number is computed
 * (js/core/geb/minds-cinema.js).
 */
import { build } from '../../core/cinema/timeline.js';
import { makeEpisode as filmOver } from './ep10-film.js';
import { RAW as EPISODE, CAST as ALL } from './ep10-play.js';
import { phonedPlay } from './ep07-stand.js';
import { PROOFS as RIGOR } from './ep10-rigor.js';
import { SWEEP } from './ep10-forms.js';

/** A scene of the episode, borrowed with its set, timing and camera, told with new words. */
export const borrow = (id, beats, extra = {}) => Object.freeze({ ...EPISODE.scenes.find((x) => x.id === id), beats, hold: undefined, ...extra });
const at = (M) => SWEEP.find((b) => b.M === M).lit;

// what a phone shows at each caption: [arrives at, look, span] (js/core/cinema/phone.js; ep07-stand.js phonedPlay)
export const PHONE = Object.freeze({
  choice: [[0, [0.02, -1.42, -1.18], 11.5]],
  threshold: [[0, [-0.05, -1.43, -1.17], 11.5]],
  sweep: [[0, [0.01, 0.2, 0], 8.6]],
  signal: [[0, [-0.71, -0.41, -0.23], 7.0], [6.8, [-0.51, -0.98, -0.9], 8.7], [12.4, [0.0, -1.38, -1.15], 9.0]],
  brain: [[0, [-0.04, 1.63, -0.01], 9], [6.4, [-0.03, 0.69, 0.13], 9]],
});
export const PLAY = Object.freeze(phonedPlay({
  id: 'ep10d1',
  title: 'Critical mass',
  scenes: [
    borrow('choice', [
      { at: 0.4, say: 'Thirty-six ants: the short trail locks in within a few hundred ticks.' },
      { at: 6.4, say: 'Each drop of scent fades; only fresh traffic keeps it lit.' },
      { at: 12.4, say: 'So how few ants can keep a trail alive at all?' },
    ]),
    borrow('threshold', [
      { at: 0.4, say: 'Four ants: they walk, they lay scent, and it never builds.' },
      { at: 5.6, say: 'Fading wins over laying: every trail they start dies.', concept: 'critical mass' },
      { at: 11.0, say: 'The Ant Fugue\'s point: a trail needs enough ants at once.' },
      { at: 16.0, say: 'Let us count exactly where enough begins.' },
    ]),
    { id: 'sweep', dur: 22, title: 'Every size, ten colonies each',
      beats: [
        { at: 0.4, say: 'Run ten colonies of each size, and count the lit trails.' },
        { at: 5.6, say: `Two or four ants: none of ten. Six: ${at(6)} of ten.` },
        { at: 11.0, say: `Eight: ${at(8)} of ten. From ten ants up, every colony.` },
        { at: 16.4, say: 'A sharp threshold, and no ant contains it: the whole does.' },
      ],
      camera: [{ at: 3, pos: [0, 0.6, 10.4], look: [0, 0.0, 0], span: 10 }, { at: 22, pos: [0.4, 0.8, 10.2], look: [0, 0.0, 0], span: 10 }],
      shots: [{ at: 0.4, key: 'sweep', dur: 3.4, stagger: 0.5, lift: 0.6 }] },
    borrow('signal', [
      { at: 0.4, say: 'Past the threshold, an ant is a passing signal.' },
      { at: 6.0, say: 'It joins a trail, lays its drops, and goes home.' },
      { at: 11.6, say: 'The lit trail, kept up by many, is what lasts.' },
    ]),
    borrow('brain', [
      { at: 0.4, say: 'A neuron has the same kind of threshold: three inputs here.' },
      { at: 5.6, say: 'Two firings fade away, like four ants\' scent.' },
      { at: 11.0, say: 'Three ignite a group that holds itself lit.' },
      { at: 16.4, say: 'Below the threshold, nothing lasts; above it, something does.' },
    ]),
  ],
}, PHONE));

const BUILT = build(PLAY);
export const INDEX = Object.freeze(BUILT.scenes.flatMap((s) => s.beats.filter((b) => b.concept).map((b) => Object.freeze({ concept: b.concept, t: Math.round((s.start + b.at) * 100) / 100, scene: s.id }))));
export const CREDIT = Object.freeze({
  text: 'Emergence, Wikipedia, CC BY-SA 4.0',
  href: 'https://en.wikipedia.org/w/index.php?title=Emergence&oldid=1391741742',
  note: 'A deep dive of episode 10. Captions are original; every colony and count is computed (js/core/geb/minds-cinema.js).',
});
const SCENES = new Set(PLAY.scenes.map((s) => s.id));
export const CAST = Object.freeze([...ALL.filter((c) => SCENES.has(c.scene)),
  Object.freeze({ stands: 'how many colonies of a size keep a trail', anchor: 'beehive', material: 'wax', scene: 'sweep',
    maps: Object.freeze([Object.freeze({ idea: 'a colony-level threshold, stored in no ant', thing: 'thousands of small errands making one warm whole, the comb rising cell by cell' })]),
    proof: 'minds.sweep', breaks: 'a comb is built by design of the bees; these bars are only counts of computed colonies' }),
]);
export const PROOFS = Object.freeze(Object.fromEntries(Object.entries(RIGOR).filter(([id]) => CAST.some((c) => c.proof === id))));

export const makeEpisode = ({ n } = {}) => filmOver({ n, play: PLAY, index: INDEX, credit: CREDIT });
