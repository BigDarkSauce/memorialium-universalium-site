/**
 * Episode 9, deep dive 2: "A law with words of its own" (a sublesson). It branches from "Two kinds of system": a gas is
 * the other kind, where countless small causes cancel into a calm law. Thirty molecules bounce in a box, each a pure
 * function of time; their blows on the wall, counted one by one, add up to the law push = Σv² / L: halve the box and
 * the push doubles, heat the gas and it doubles too. Pressure and temperature belong to the whole; no molecule has them.
 * Built on episode 9's own sets; every blow and number is computed (js/core/geb/levels-cinema.js gas).
 */
import { build } from '../../core/cinema/timeline.js';
import { makeEpisode as filmOver } from './ep09-film.js';
import { CAST as ALL } from './ep09-play.js';
import { PROOFS as RIGOR } from './ep09-rigor.js';
import { borrow } from './ep09-d1.js';
import { FRAMES as EPISODE_FRAMES } from './ep09-play.js';
import { phonedPlay } from './ep09-stand.js';

const BOX_CAM = [{ pos: [0, 1.2, 8.6], look: [0, 0.4, 0], span: 7.5 }, { pos: [0.5, 1.3, 8.4], look: [0, 0.4, 0], span: 7.5 }];
const box = (id, variant, title, dur, beats) => Object.freeze({ id, as: 'gas', variant, title, dur, beats, camera: [{ at: 3, ...BOX_CAM[0] }, { at: dur, ...BOX_CAM[1] }],
  shots: [{ at: 0.4, key: `gas:${variant}`, dur: 3.2, stagger: 0.4, lift: 0.4 }] });

const PHONE = Object.freeze({box: [[0,[0,0.4,0],7.6]], squeeze: [[0,[-0.8,0.4,0],6]], heat: [[0,[0,0.4,0],7.6]]});
export const PLAY = Object.freeze(phonedPlay({
  id: 'ep09d2',
  title: 'A law with words of its own',
  scenes: [
    box('box', 'base', 'A box of gas', 20, [
      { at: 0.4, say: 'Thirty molecules in a box, each bouncing at its own speed.' },
      { at: 5.4, say: 'Count every blow on the right wall, and its push.' },
      { at: 10.4, say: 'The push per second settles near Σv² ÷ L.', concept: 'pressure' },
      { at: 15.4, say: 'No molecule has a pressure. Only the whole gas has.' },
    ]),
    box('squeeze', 'squeeze', 'Squeezed', 18, [
      { at: 0.4, say: 'Halve the box. The same molecules, the same speeds.' },
      { at: 5.4, say: 'Each one now meets the wall twice as often.' },
      { at: 10.4, say: 'The push doubles: halve the length, double the pressure.' },
    ]),
    box('heat', 'heat', 'Heated', 18, [
      { at: 0.4, say: 'Back to the full box, but every v² doubled: hotter.' },
      { at: 5.4, say: 'Faster blows, and more of them: the push doubles again.' },
      { at: 10.4, say: 'Pressure times length goes as temperature: a law of the whole.', concept: 'temperature' },
    ]),
    borrow('chunk', [
      { at: 0.4, say: 'That law is a chunked law, like the triangles\' law.' },
      { at: 5.6, say: 'It follows from the molecules, and it lets you forget them.' },
      { at: 11.2, say: 'Its words, pressure and temperature, name nothing a molecule has.' },
      { at: 15.6, say: 'A high level often needs new words, not just bigger ones.' },
      { at: 20.0, say: 'The weave\'s chunks needed the word triangle.' },
    ]),
    borrow('dune', [
      { at: 0.4, say: 'The dune is gas-like too: which grain leaps does not matter.' },
      { at: 5.4, say: 'Swap any two grains, and the dune walks on the same.' },
      { at: 11.0, say: 'Its law, one column a gust, ignores every grain\'s name.' },
      { at: 16.0, say: 'In the weave, one knot changed everything; here, nothing.' },
      { at: 20.4, say: 'Two kinds of system: amplifying, and cancelling.' },
    ]),
  ],
}, { chunk: EPISODE_FRAMES.chunk, dune: EPISODE_FRAMES.dune, ...PHONE }));

const BUILT = build(PLAY);
export const INDEX = Object.freeze(BUILT.scenes.flatMap((s) => s.beats.filter((b) => b.concept).map((b) => Object.freeze({ concept: b.concept, t: Math.round((s.start + b.at) * 100) / 100, scene: s.id }))));
export const CREDIT = Object.freeze({
  text: 'Emergence; Level of analysis, Wikipedia, CC BY-SA 4.0',
  href: 'https://en.wikipedia.org/w/index.php?title=Emergence&oldid=1391741742',
  note: 'A deep dive of episode 9. Captions are original; every molecule, blow and push is computed (js/core/geb/levels-cinema.js).',
});
const SCENES = new Set(PLAY.scenes.map((s) => s.id));
const part = (stands, anchor, scene, idea, thing, breaks) => Object.freeze({ stands, anchor, material: 'water', scene, maps: Object.freeze([Object.freeze({ idea, thing })]), proof: 'levels.gas', breaks });
export const CAST = Object.freeze([...ALL.filter((c) => SCENES.has(c.scene)),
  part('pressure', 'fog', 'box', 'a push that only the whole gas exerts, made of countless small blows', 'from inside, only droplets; from the hill, one white sea',
    'fog drifts and thins; these molecules never tire, never meet, and move in one line each'),
  part('temperature', 'cloud', 'heat', 'how hot a gas is: the average of its squared speeds, a property of the whole', 'a cloud has a shape; its droplets do not',
    'a cloud\'s shape is seen; temperature is felt or measured, and a single molecule has none'),
]);
export const PROOFS = Object.freeze(Object.fromEntries(Object.entries(RIGOR).filter(([id]) => CAST.some((c) => c.proof === id))));

export const makeEpisode = ({ glyph, n } = {}) => filmOver({ glyph, n, play: PLAY, index: INDEX, credit: CREDIT });
