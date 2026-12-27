/**
 * Episode 10 of the GEB cinema, "Minds and symbols": the screenplay (pure data). A colony of rust ants from a mound of needles, on a stone floor
 * finds the short way to the sugar though no ant compares the ways; one ant is a brief signal, the glowing trail a lasting
 * symbol; an eddy of water shows a pattern kept alive by what flows through it; a new trail flares up only because an old
 * one is walked; from above, the trails rise as one curtain of light (the station's palette, js/cinema/palettes.js).
 * Words are original; every share, tick and scent on screen is computed by js/core/geb/minds-cinema.js
 * (tests/cinema-ep10.test.mjs checks it). Times inside a scene are local seconds.
 *
 * Shot keys (ep10-forms.js): scatter, colony:<run>:<tick>[:gold], eddy, eddy:still, aurora.
 */
import { build } from '../../core/cinema/timeline.js';
import { phonedPlay } from './ep07-stand.js'; // a phone frame per caption, on the film's own camera path

const OVER = (x = 0, y = 7.4, z = 8.6, span = 11.5) => ({ pos: [x, y, z], look: [0, -1.7, -0.9], span });
/** The colony walking: ticks from..to by step, one shot every `every` seconds from `at`. */
export const walk = (run, from, to, step, at, every, gold = false) => {
  const out = [];
  for (let t = from, k = 0; t <= to; t += step, k += 1) out.push({ at: Math.round((at + k * every) * 1000) / 1000, key: `colony:${run}:${t}${gold ? ':gold' : ''}`, dur: every, stagger: 0.02 });
  return out;
};

/** The screenplay before its phone keys are added (deep dives 1 and 2 borrow its scenes). */
export const RAW = Object.freeze({
  id: 'ep10',
  title: 'Minds and symbols',
  scenes: [
    {
      id: 'hill', dur: 15, title: 'The anthill',
      beats: [
        { at: 0.4, say: 'An anthill at dusk, and a heap of sugar across the clearing.' },
        { at: 5.4, say: 'Each ant obeys a few blind rules: walk, sniff, leave scent.' },
        { at: 10.4, say: 'No ant knows where the sugar is, or how far.' },
      ],
      camera: [{ at: 0, pos: [0, 3.2, 12], look: [0, -0.6, 0], span: 12 }, { at: 15, ...OVER(-1.0, 6.8, 9.2) }],
      shots: [{ at: 0, key: 'scatter', dur: 0 }, { at: 0.4, key: 'colony:main:0', dur: 4.2, stagger: 0.6, lift: 0.8 }],
    },
    {
      id: 'paths', dur: 18, title: 'Two ways',
      beats: [
        { at: 0.4, say: 'Two ways to the sugar: a short path and a long one.' },
        { at: 6.0, say: 'At first the ants spread out along both.' },
        { at: 12.0, say: 'Where ants walk, scent gathers. Where they do not, it fades.' },
      ],
      camera: [{ at: 4, ...OVER(-0.4) }, { at: 18, ...OVER(0.4, 7.6, 8.4) }],
      shots: walk('main', 2, 72, 2, 0.4, 0.45),
    },
    {
      id: 'choice', dur: 20, title: 'The colony chooses',
      beats: [
        { at: 0.4, say: 'Ants on the short path come back sooner, laying scent faster.' },
        { at: 6.4, say: 'More scent draws more ants: the short trail brightens.' },
        { at: 12.4, say: 'No ant compared the paths. The colony chose the short one.', concept: 'the ant colony' },
      ],
      camera: [{ at: 4, ...OVER(0.4, 7.6, 8.4) }, { at: 20, ...OVER(1.0, 6.6, 9.0) }],
      shots: walk('main', 76, 236, 4, 0.2, 0.48),
    },
    {
      id: 'threshold', dur: 20, title: 'A threshold',
      beats: [
        { at: 0.4, say: 'Start again with only four ants.' },
        { at: 5.6, say: 'Whatever scent they lay fades before it can draw the others.' },
        { at: 11.0, say: 'Below a critical number, a trail fizzles; above it, it snowballs.' },
        { at: 16.0, say: 'Neurons work alike: one fires only when its inputs pass a threshold.' },
      ],
      camera: [{ at: 3, ...OVER(0.6, 7.2, 8.6) }, { at: 20, ...OVER(-0.4, 7.4, 8.6) }],
      shots: [{ at: 0.3, key: 'colony:few:0', dur: 1.8, stagger: 0.3 }, ...walk('few', 4, 176, 4, 2.4, 0.4)],
    },
    {
      id: 'signal', dur: 18, title: 'Signal and symbol',
      beats: [
        { at: 0.4, say: 'Follow one ant: a few ticks along the trail, and it is gone.' },
        { at: 6.0, say: 'Each ant is a signal: small, brief, soon replaced.' },
        { at: 11.6, say: 'The trail is a symbol: it lasts while its ants change.', concept: 'signal and symbol' },
      ],
      camera: [{ at: 3, pos: [-2.2, 3.4, 6.4], look: [-1.0, -1.6, 1.0], span: 7 }, { at: 18, ...OVER(0, 7.0, 8.8) }],
      shots: walk('main', 240, 298, 2, 0.3, 0.58, true),
    },
    {
      id: 'state', dur: 22, title: 'Three descriptions',
      beats: [
        { at: 0.4, say: 'Describe one moment of the colony three ways.' },
        { at: 5.0, say: 'Ant by ant: thirty-six positions. True, and nearly useless.' },
        { at: 10.0, say: 'Team by team: how many ants walk each way, and where.' },
        { at: 15.0, say: 'Symbol by symbol: which trails are lit. Here the meaning lives.' },
      ],
      camera: [{ at: 3, ...OVER(0, 7.2, 8.6) }, { at: 22, ...OVER(0.6, 7.0, 8.8) }],
      shots: [{ at: 0.3, key: 'colony:main:290', dur: 2.0, stagger: 0.3 }],
    },
    {
      id: 'eddy', dur: 20, title: 'An eddy',
      beats: [
        { at: 0.4, say: 'Water pours through an eddy, yet the eddy keeps its shape.' },
        { at: 6.0, say: 'Stop the flow, and the eddy is gone.' },
        { at: 10.6, say: 'So with the trail: stop the ants, and its scent fades.' },
        { at: 15.4, say: 'A pattern kept alive by its own use is an active symbol.', concept: 'active symbol' },
      ],
      camera: [{ at: 3, pos: [0, 5.4, 7.6], look: [0, -1.6, -0.6], span: 10 }, { at: 10, pos: [0.6, 5.8, 8.0], look: [0, -1.6, -0.6], span: 10 }, { at: 20, ...OVER(0, 7.2, 8.6) }],
      shots: [{ at: 0.4, key: 'eddy', dur: 3.6, stagger: 0.5, lift: 0.6 }, { at: 6.2, key: 'eddy:still', dur: 3.0, stagger: 0.4 },
        { at: 10.4, key: 'colony:stop:300', dur: 1.8, stagger: 0.4, lift: 0.4 }, { at: 12.6, key: 'colony:stop:320', dur: 1.6 }, { at: 14.6, key: 'colony:stop:340', dur: 1.6 }, { at: 16.6, key: 'colony:stop:380', dur: 1.8 }],
    },
    {
      id: 'wake', dur: 22, title: 'One trail wakes another',
      beats: [
        { at: 0.4, say: 'Back to the walking colony. A second heap of sugar falls.' },
        { at: 5.6, say: 'Ants on the short trail stumble onto it; a new trail flares.' },
        { at: 11.0, say: 'One symbol wakes another, as fire runs from blade to blade.' },
        { at: 16.4, say: 'Shut the short trail, and the new one never wakes.' },
      ],
      camera: [{ at: 3, ...OVER(0.6, 7.0, 8.6) }, { at: 15, pos: [0.8, 5.0, 6.4], look: [0.2, -1.6, -0.2], span: 9 }, { at: 22, ...OVER(0, 7.4, 8.6) }],
      shots: [{ at: 0.3, key: 'colony:main:300', dur: 1.6, stagger: 0.3 }, ...walk('main', 303, 405, 3, 2.0, 0.42), { at: 16.8, key: 'colony:closed:405', dur: 2.0, stagger: 0.3 }],
    },
    {
      id: 'drop', dur: 12, title: 'Your sugar',
      hold: { at: 1.2, id: 'drop' },
      beats: [
        { at: 0.4, say: 'Your turn: drop a second heap of sugar.' },
        { at: 5.6, say: 'A new trail wakes only beside a trail that ants still walk.' },
      ],
      camera: [{ at: 3, ...OVER(0, 7.4, 8.6) }, { at: 12, ...OVER(0, 7.4, 8.8) }],
      shots: [{ at: 0.3, key: 'colony:main:405', dur: 1.6, stagger: 0.3 }],
    },
    {
      id: 'whole', dur: 20, title: 'The whole',
      beats: [
        { at: 0.4, say: 'Rise above the clearing: the trails glow as one curtain.' },
        { at: 5.6, say: 'From here the colony is one thing that knows the way.' },
        { at: 10.8, say: 'Up close there are only ants and drops of scent.' },
        { at: 16.0, say: 'Holism and reductionism: two true views, at two levels.', concept: 'holism and reductionism' },
      ],
      camera: [{ at: 3, ...OVER(0, 7.4, 8.8, 12) }, { at: 12, pos: [0, 3.6, 13], look: [0, 0, -1], span: 13 }, { at: 20, pos: [-1.2, 3.2, 12.6], look: [0, 0, -1], span: 13 }],
      shots: [{ at: 0.4, key: 'colony:main:420', dur: 1.8, stagger: 0.3 }, { at: 3.0, key: 'aurora', dur: 4.2, stagger: 0.6, lift: 1.2 }],
    },
    {
      id: 'brain', dur: 24, title: 'In a brain',
      beats: [
        { at: 0.4, say: 'Two groups of neurons. Each fires when three of its inputs fire.' },
        { at: 5.6, say: 'Nudge two neurons of the left group: nothing follows. Silence.' },
        { at: 11.0, say: 'Nudge three: the group lights and keeps itself lit.' },
        { at: 16.4, say: 'Its nerves wake the right group: one symbol triggering another.' },
      ],
      camera: [{ at: 3, pos: [0, 0.9, 9.6], look: [0, 0.4, 0], span: 9 }, { at: 24, pos: [0.6, 1.1, 9.4], look: [0, 0.4, 0], span: 9 }],
      shots: [{ at: 0.4, key: 'neurons:0:0', dur: 3.6, stagger: 0.5, lift: 0.6 }, { at: 5.8, key: 'neurons:2:0', dur: 0.6 }, { at: 7.6, key: 'neurons:2:1', dur: 0.8 },
        { at: 11.2, key: 'neurons:3:0', dur: 0.6 }, { at: 12.8, key: 'neurons:3:1', dur: 0.6 }, { at: 14.2, key: 'neurons:3:2', dur: 0.6 }, { at: 16.6, key: 'neurons:3:3', dur: 0.6 }, { at: 18.2, key: 'neurons:3:4', dur: 0.6 }],
    },
    {
      id: 'coda', dur: 14, title: 'Coda',
      beats: [
        { at: 0.4, who: 'Figure', say: 'Does the colony know where the sugar is?' },
        { at: 4.6, who: 'Ground', say: 'As much as one of your thoughts knows what it means.' },
        { at: 9.2, say: 'Next: loops that must stop, and loops that may not.' },
      ],
      camera: [{ at: 4, ...OVER(0, 7.0, 9.0) }, { at: 14, pos: [0, 3.2, 12], look: [0, -0.6, 0], span: 12 }],
      shots: [{ at: 7.0, key: 'scatter', dur: 5.0, stagger: 0.7, lift: 0.8 }],
    },
  ],
});

/**
 * What a phone shows at each caption: [arrives at, look, span] per scene (js/core/cinema/phone.js; ep07-stand.js phonedPlay).
 * Deep dives that borrow a scene pass their screenplay through phonedPlay with these frames too.
 */
export const FRAMES = Object.freeze({
  hill: [[0, [0.03, 0.78, -0.64], 11.9], [6.2, [0.05, -1.16, -0.42], 11.7], [11.2, [0.05, -1.35, -0.98], 11.5]],
  paths: [[0, [-0.04, -1.43, -1.18], 11.5]],
  choice: [[0, [0.05, -1.4, -1.16], 11.5]],
  threshold: [[0, [-0.05, -1.45, -1.19], 11.5]],
  signal: [[0, [-0.79, -0.33, -0.07], 7.0], [6.8, [-0.64, -0.66, -0.36], 8.7], [12.4, [0.0, -1.22, -0.93], 9.0]],
  state: [[0, [0.06, -1.44, -1.18], 11.5]],
  eddy: [[0, [-0.02, -0.9, -1.15], 10], [6.8, [0.02, -1.56, -0.57], 10], [12.7, [0.03, -1.28, -0.98], 10.4]],
  wake: [[0, [-0.05, -1.42, -1.14], 11.5], [6.4, [0.04, -1.2, -0.93], 10.3], [11.8, [0.1, -1.02, -0.79], 9.0], [17.2, [0.11, -1.27, -1.02], 10.8]],
  drop: [[0, [0.04, -1.42, -1.17], 11.5]],
  whole: [[0, [-0.07, -1.4, -1.12], 12.0], [6.4, [-0.03, -1.36, -0.61], 12.7], [11.6, [0.01, -0.94, -0.78], 13]],
  brain: [[0, [0.06, 1.61, -0.05], 9], [6.4, [-0.03, 0.7, 0.15], 9]],
  coda: [[0, [0.04, -0.17, -1.6], 11.1], [10, [0.02, 0.75, -0.6], 12.0]],
});
export const PLAY = Object.freeze(phonedPlay(RAW, FRAMES));

const BUILT = build(PLAY);

/** Each concept with the moment it is explained (the start of the caption that names it). */
export const INDEX = Object.freeze(BUILT.scenes.flatMap((s) => s.beats.filter((b) => b.concept).map((b) => Object.freeze({ concept: b.concept, t: Math.round((s.start + b.at) * 100) / 100, scene: s.id }))));

export const CREDIT = Object.freeze({
  text: 'Emergence; Holism; Reductionism; Physical symbol system, Wikipedia, CC BY-SA 4.0',
  href: 'https://en.wikipedia.org/w/index.php?title=Emergence&oldid=1391741742',
  note: 'Captions and dialogue are original; every ant, trail, share and scent on screen is computed by a colony model (js/core/geb/minds-cinema.js).',
});

const A = (stands, anchor, material, scene, idea, thing, proof, breaks) => Object.freeze({ stands, anchor, material, scene, maps: Object.freeze([Object.freeze({ idea, thing })]), proof, breaks });
export const CAST = Object.freeze([
  A('signals and the colony', 'ant colony', 'root', 'choice', 'a whole that picks the shorter way, though no part ever compares the ways',
    'a mound of needles whose traffic settles on one trail', 'minds.colony',
    'a real colony has scouts and many scents; and here about one colony in four locks onto the long way by early chance'),
  A('signal and symbol', 'ant trail', 'ember', 'signal', 'brief signals keeping a lasting symbol',
    'each ant crosses the trail in a few ticks; the glowing trail lasts hundreds', 'minds.symbol',
    'a trail lies in one place on the ground; a symbol in a brain is a pattern with no one place'),
  A('an active symbol', 'eddy', 'water', 'eddy', 'a pattern that exists only while it is used',
    'an eddy keeps its shape only while water flows through it', 'minds.eddy',
    'an eddy is kept by the water\'s own momentum; a trail only by fresh drops of scent'),
  A('one symbol waking another', 'wildfire', 'fire', 'wake', 'one active pattern setting off another that could not start alone',
    'fire passes from blade to blade, and only where something already burns', 'minds.wake',
    'fire spreads to anything dry; the new trail wakes only beside an old one that ants walk'),
  A('a neuron and its threshold', 'nerve', 'thread', 'brain', 'a unit that fires only when enough of its inputs fire, so a group can keep itself firing',
    'nerves carry each firing on to the neurons they reach', 'minds.neuron',
    'a real neuron has thousands of inputs, weights and fatigue; these sixteen have equal wires and never tire'),
  A('holism', 'aurora', 'light', 'whole', 'one shape of the whole that is nothing but the sum of its parts\' drops',
    'one curtain of light made of countless particles', 'minds.whole',
    'an aurora is lit from outside by the sun; the colony\'s pattern is made by its ants alone'),
]);
