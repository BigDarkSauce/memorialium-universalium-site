/**
 * Episode 10, deep dive 2: "Symbols that wake symbols" (a sublesson). It branches from the brain scene: active symbols do
 * not wake in isolation but through the others. Four groups of threshold neurons are wired so that B wakes from A alone
 * while D wakes only when B and C are both active: a symbol that needs two others at once. Then the episode's eddy, new
 * trail and aurora are told again as the same pattern one level up. Built on episode 10's own sets; every firing is
 * computed (js/core/geb/minds-cinema.js network).
 */
import { build } from '../../core/cinema/timeline.js';
import { makeEpisode as filmOver } from './ep10-film.js';
import { CAST as ALL } from './ep10-play.js';
import { PROOFS as RIGOR } from './ep10-rigor.js';
import { borrow } from './ep10-d1.js';
import { phonedPlay } from './ep07-stand.js';

const steps = (a, c, from, at, every, n) => Array.from({ length: n }, (_, k) => ({ at: Math.round((at + k * every) * 100) / 100, key: `net:${a}:${c}:${from + k}`, dur: 0.6, stagger: 0.1 }));

// what a phone shows at each caption: [arrives at, look, span] (js/core/cinema/phone.js; ep07-stand.js phonedPlay)
const PHONE = Object.freeze({
  brain: [[0, [0.03, 1.6, -0.09], 9], [6.4, [0.06, 0.7, -0.04], 9]],
  net: [[0, [-0.24, 1.4, -0.02], 9.5], [6.6, [-0.19, 0.2, 0.06], 9.5]],
  eddy: [[0, [-0.05, -1.04, -1.25], 10], [6.8, [-0.03, -1.62, -0.65], 10], [12.7, [0.01, -1.32, -1.02], 10.4]],
  wake: [[0, [0.04, -1.4, -1.13], 11.5], [6.4, [0.04, -1.17, -0.9], 10.3], [11.8, [0.11, -0.99, -0.75], 9.0], [17.2, [0.03, -1.26, -1.01], 10.8]],
  whole: [[0, [0.05, -1.41, -1.13], 12.0], [6.4, [0.05, -1.38, -0.65], 12.7], [11.6, [0.01, -0.92, -0.81], 13]],
});
export const PLAY = Object.freeze(phonedPlay({
  id: 'ep10d2',
  title: 'Symbols that wake symbols',
  scenes: [
    borrow('brain', [
      { at: 0.4, say: 'One group lit by a nudge, and keeping itself lit.' },
      { at: 5.6, say: 'Too small a nudge, and it stays dormant.' },
      { at: 11.0, say: 'Lit, it is an active symbol: it lasts and it acts.' },
      { at: 16.4, say: 'What it does is wake others, through its nerves.' },
    ]),
    { id: 'net', dur: 24, title: 'Four symbols, wired',
      beats: [
        { at: 0.4, say: 'Four groups. D hears two wires from B and two from C.' },
        { at: 5.8, say: 'Wake A: B follows, but D stays dormant. Two inputs are too few.' },
        { at: 11.8, say: 'Wake A and C together: now D wakes as well.' },
        { at: 17.0, say: 'A symbol for something that needs two others at once.', concept: 'triggering patterns' },
      ],
      camera: [{ at: 3, pos: [0, 0.6, 10.2], look: [-0.2, 0.2, 0], span: 9.5 }, { at: 24, pos: [0.4, 0.7, 10.0], look: [-0.2, 0.2, 0], span: 9.5 }],
      shots: [{ at: 0.4, key: 'net:0:0:0', dur: 3.6, stagger: 0.5, lift: 0.6 }, ...steps(4, 0, 0, 5.8, 1.0, 4), ...steps(4, 4, 0, 12.0, 1.0, 5)] },
    borrow('eddy', [
      { at: 0.4, say: 'Like an eddy, an active symbol is a lasting shape in a flow.' },
      { at: 6.0, say: 'Stop the flow, and it is gone.' },
      { at: 10.6, say: 'The trail without walkers fades the same way.' },
      { at: 15.4, say: 'Active, it lasts; dormant, it waits to be woken.' },
    ]),
    borrow('wake', [
      { at: 0.4, say: 'One level up: the walked trail wakes a new one.' },
      { at: 5.6, say: 'The new trail needs the old trail and the sugar together.' },
      { at: 11.0, say: 'Like D, which needed B and C at once.' },
      { at: 16.4, say: 'Shut the old trail, and the new one never wakes.' },
    ]),
    borrow('whole', [
      { at: 0.4, say: 'Which symbols wake which, under what conditions: that is the high level.' },
      { at: 5.6, say: 'It is the colony\'s state told as symbols, not as ants.' },
      { at: 10.8, say: 'Told as ants, every fact is there and the meaning is not.' },
      { at: 16.0, say: 'Both tellings are true; they answer different questions.' },
    ]),
  ],
}, PHONE));

const BUILT = build(PLAY);
export const INDEX = Object.freeze(BUILT.scenes.flatMap((s) => s.beats.filter((b) => b.concept).map((b) => Object.freeze({ concept: b.concept, t: Math.round((s.start + b.at) * 100) / 100, scene: s.id }))));
export const CREDIT = Object.freeze({
  text: 'Physical symbol system; Emergence, Wikipedia, CC BY-SA 4.0',
  href: 'https://en.wikipedia.org/wiki/Physical_symbol_system',
  note: 'A deep dive of episode 10. Captions are original; every firing and trail is computed (js/core/geb/minds-cinema.js).',
});
const SCENES = new Set(PLAY.scenes.map((s) => s.id));
export const CAST = Object.freeze([...ALL.filter((c) => SCENES.has(c.scene)),
  Object.freeze({ stands: 'a symbol woken by two others together', anchor: 'nerve', material: 'thread', scene: 'net',
    maps: Object.freeze([Object.freeze({ idea: 'D wakes only when B and C are both active', thing: 'a fibre passes a signal on only when enough fibres feed it' })]),
    proof: 'minds.network', breaks: 'real nerves join thousands of cells with weights; here four equal rings with equal wires' }),
].filter((c, i, a) => a.findIndex((d) => d.anchor === c.anchor && d.scene === c.scene) === i));
export const PROOFS = Object.freeze(Object.fromEntries(Object.entries(RIGOR).filter(([id]) => CAST.some((c) => c.proof === id))));

export const makeEpisode = ({ n } = {}) => filmOver({ n, play: PLAY, index: INDEX, credit: CREDIT });
