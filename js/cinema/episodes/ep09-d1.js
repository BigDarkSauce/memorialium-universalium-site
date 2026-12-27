/**
 * Episode 9, deep dive 1: "One computation, three levels" (a sublesson; docs/rebuild/cinema/03-BUILDER.md, "Deep dives").
 * It branches from the microscope scene: the chapter's own example of levels, a computer. One line of source is
 * compiled into ten lines of assembly, assembled into ten machine words, and run: sixty-six machine steps that never
 * mention multiplying, and that give 3 × 4 = 12. Every line, word and step is computed (js/core/geb/levels-cinema.js).
 */
import { build } from '../../core/cinema/timeline.js';
import { makeEpisode as filmOver } from './ep09-film.js';
import { RAW as EPISODE, FRAMES as EPISODE_FRAMES, CAST as ALL } from './ep09-play.js';
import { phonedPlay } from './ep09-stand.js';
import { PROOFS as RIGOR } from './ep09-rigor.js';

/** A scene of the episode, borrowed with its set, timing and camera, told with new words. */
export const borrow = (id, beats, extra = {}) => Object.freeze({ ...EPISODE.scenes.find((x) => x.id === id), beats, ...extra });
const PANEL_CAM = (x = 0) => ({ pos: [x, 0.4, 11.2], look: [-0.3, 0.2, 0], span: 11.2 });
const code = (id, title, key, dur, beats, cam = [PANEL_CAM(-0.3), PANEL_CAM(0.3)]) => Object.freeze({
  id, as: 'code', title, dur, beats, camera: [{ at: 3, ...cam[0] }, { at: dur, ...cam[1] }], shots: [{ at: 0.4, key, dur: 3.2, stagger: 0.4, lift: 0.4 }] });

const PHONE = Object.freeze({source: [[0,[-4.3,0.4,0],3.4]], compile: [[0,[-0.5,0.3,0],4.8]], assemble: [[0,[3.6,0.3,0],3.0]], run: [[0,[0.9,0.5,0],7.4], [6.8,[-0.5,0.6,0],5.2]]});
export const PLAY = Object.freeze(phonedPlay({
  id: 'ep09d1',
  title: 'One computation, three levels',
  scenes: [
    borrow('microscope', [
      { at: 0.4, say: 'The chapter\'s own example of levels is a computer.' },
      { at: 5.4, say: 'One running program can be told in several languages.' },
      { at: 10.6, say: 'Each telling is complete. Each hides the one below.' },
      { at: 15.8, say: 'Watch one computation pass down through three of them.' },
    ]),
    code('source', 'The source', 'code:source', 14, [
      { at: 0.4, say: 'At the top, one line a person writes: out = m × n.' },
      { at: 5.2, say: 'It says what to compute, not how.', concept: 'high-level language' },
      { at: 9.6, say: 'No machine can run this line as it stands.' },
    ]),
    code('compile', 'Compiled', 'code:asm', 16, [
      { at: 0.4, say: 'A compiler turns it into ten lines of assembly.' },
      { at: 5.4, say: 'Two loops: count down m, and inside it count down n.' },
      { at: 10.6, say: 'Multiplying has become adding one, many times over.', concept: 'compiler' },
    ]),
    code('assemble', 'Assembled', 'code:machine', 14, [
      { at: 0.4, say: 'An assembler turns each line into a single number.' },
      { at: 5.0, say: 'Hundreds: the operation. Tens and ones: what it acts on.', concept: 'machine language' },
      { at: 9.6, say: 'Ten numbers on a stone. Nothing in them says multiply.' },
    ]),
    code('run', 'Run', 'code:run', 24, [
      { at: 0.4, say: 'Now the machine runs the numbers on 3 and 4.' },
      { at: 6.0, say: 'It knows only: set, copy, add one, take one, jump.' },
      { at: 12.0, say: 'Sixty-six steps later, out holds 12.' },
      { at: 18.0, say: 'At every level the computation is the same one.' },
    ]),
    borrow('chunk', [
      { at: 0.4, say: 'Reading upward is chunking: many steps named as one.' },
      { at: 5.6, say: 'Ten machine words chunk to one line of source.' },
      { at: 11.2, say: 'As 243 knots chunk to 27 triangles.' },
      { at: 15.6, say: 'Each level is sealed off: you may think in it alone.' },
      { at: 20.0, say: 'Back to the weave, and its levels.' },
    ]),
  ],
}, { microscope: EPISODE_FRAMES.microscope, chunk: EPISODE_FRAMES.chunk, ...PHONE }));

const BUILT = build(PLAY);
export const INDEX = Object.freeze(BUILT.scenes.flatMap((s) => s.beats.filter((b) => b.concept).map((b) => Object.freeze({ concept: b.concept, t: Math.round((s.start + b.at) * 100) / 100, scene: s.id }))));
export const CREDIT = Object.freeze({
  text: 'Level of analysis, Wikipedia, CC BY-SA 4.0',
  href: 'https://en.wikipedia.org/wiki/Level_of_analysis',
  note: 'A deep dive of episode 9. Captions are original; the little language, its compiler, assembler and machine are the film\'s own (js/core/geb/levels-cinema.js).',
});
const SCENES = new Set(PLAY.scenes.map((s) => s.id));
const part = (stands, anchor, material, scene, idea, thing, breaks) => Object.freeze({ stands, anchor, material, scene, maps: Object.freeze([Object.freeze({ idea, thing })]), proof: 'levels.compile', breaks });
export const CAST = Object.freeze([...ALL.filter((c) => SCENES.has(c.scene)),
  part('compiling', 'telescope', 'glass', 'compile', 'one line of source told as ten lines of assembly', 'from far, many stars become one point; up close, the one point is many',
    'a telescope brings far things near; a compiler adds detail that the source never held'),
  part('machine words', 'gravel', 'stone', 'assemble', 'ten numbers that together multiply, though none of them says so', 'heaped, gravel has a slope that no single stone has',
    'gravel heaps by chance; these words were put in order by the assembler, and the order matters'),
]);
export const PROOFS = Object.freeze(Object.fromEntries(Object.entries(RIGOR).filter(([id]) => CAST.some((c) => c.proof === id))));

export const makeEpisode = ({ glyph, n } = {}) => filmOver({ glyph, n, play: PLAY, index: INDEX, credit: CREDIT });
