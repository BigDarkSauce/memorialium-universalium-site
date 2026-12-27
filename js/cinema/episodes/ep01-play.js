/**
 * Episode 1 of the GEB cinema, "The MIU game": the screenplay (pure data, docs/rebuild/cinema/01-BRIEF.md).
 * Words are original (nothing from Hofstadter's book); every number and every string on screen is computed by
 * js/core/geb/miu.js (tests/cinema-ep01.test.mjs checks it). Times inside a scene are local seconds.
 *
 * A scene: { id, dur, title, beats: [{ at, say, who?, concept? }], math?: { at, text }, camera: [{ at, pos, look,
 *   fov?, span? }], shots: [{ at, key, dur, lift?, stagger?, size? }], derives?: [s0, rule, s1, ...], hold? }
 * `shots` name the formations the sand flows into (js/cinema/episodes/ep01-forms.js); `camera` keys are flown through
 * smoothly (js/cinema/camera.js); `span` is the width of world the shot must keep in view on a narrow screen.
 */
import { build } from '../../core/cinema/timeline.js';
import { phonedAt } from '../books/cmrb/episodes/c04-parts.js';

const FRONT = (z = 9.6, x = 0, y = 0.9) => ({ pos: [x, y, z], look: [0, 0.3, 0] });
/** What a phone (390 px) shows at each key (js/core/cinema/phone.js): the key's own centre, at most `cap` world units across. */
const ph = (keys, cap = 9, fixed = null) => keys.map((k) => ({ ...k, phone: { look: k.look, span: fixed ?? Math.min(k.span, cap) } }));

export const PLAY = Object.freeze({
  id: 'ep01',
  title: 'The MIU game',
  scenes: [
    {
      id: 'sand', dur: 14, title: 'Sand',
      beats: [
        { at: 0.8, say: 'At first there is only sand, falling through the dark.' },
        { at: 5.6, say: 'Grains without meaning settle into a heap.' },
        { at: 9.8, say: 'Every game begins with something to play with.' },
      ],
      camera: ph([{ at: 0, pos: [0, 8.5, 16], look: [0, 6, 0], span: 14 }, { at: 7, pos: [0.6, 3.2, 14], look: [0, -0.2, 0], span: 14 }, { at: 14, pos: [1.2, 1.5, 12], look: [0, -0.9, 0], span: 13 }], 12),
      shots: [{ at: 0, key: 'sky', dur: 0 }, { at: 0.2, key: 'heap', dur: 11.5, stagger: 0.86, lift: -0.3, size: 6.5 }],
    },
    {
      id: 'letters', dur: 14, title: 'Shapes',
      beats: [
        { at: 0.6, say: 'Out of the heap rise three shapes: M, I and U.' },
        { at: 6.0, say: 'They are letters, and yet they mean nothing at all.' },
        { at: 10.2, say: 'Think of them as pieces, waiting for rules.' },
      ],
      camera: ph([{ at: 4, pos: [0.7, 1.0, 10.6], look: [0, 0, 0], span: 7 }, { at: 14, pos: [-0.5, 0.8, 9.2], look: [0, 0.3, 0], span: 7 }]),
      shots: [{ at: 1.2, key: 'str:MIU', dur: 5, lift: 1.8, stagger: 0.6, size: 6 }],
    },
    {
      id: 'axiom', dur: 10, title: 'The axiom',
      beats: [
        { at: 0.4, say: 'The U falls away. Two letters are left: MI.' },
        { at: 3.8, say: 'MI is given to us for free.' },
        { at: 6.6, say: 'It is the axiom, the string where play begins.', concept: 'axiom' },
      ],
      math: { at: 4.6, text: 'axiom:  MI' },
      camera: ph([{ at: 10, ...FRONT(8.6, 0.4, 0.8), span: 5.5 }]),
      shots: [{ at: 0.6, key: 'gold:MI', dur: 3.2, lift: 0.7, stagger: 0.4 }],
    },
    {
      id: 'rule1', dur: 14, title: 'Rule one',
      beats: [
        { at: 0.4, say: 'Rule one: a string ending in I may grow a U.', concept: 'rule of inference' },
        { at: 4.6, say: 'MI ends in I, so we may write MIU.' },
        { at: 9.0, say: 'Whatever the rules make from the axiom is a theorem.', concept: 'theorem' },
      ],
      math: { at: 2.4, text: 'xI  →  xIU' },
      derives: ['MI', 1, 'MIU'],
      camera: ph([{ at: 7, pos: [-0.3, 0.7, 8.4], look: [0.2, 0.3, 0], span: 6 }, { at: 14, pos: [-0.9, 0.6, 8.6], look: [0.3, 0.3, 0], span: 6.5 }]),
      shots: [{ at: 0.4, key: 'str:MI', dur: 1.6 }, { at: 3.4, key: 'rule1', dur: 3.2, lift: 2.2, stagger: 0.5 }],
    },
    {
      id: 'rule2', dur: 14, title: 'Rule two',
      beats: [
        { at: 0.3, say: 'Rule two: after the M, copy whatever follows.' },
        { at: 4.6, say: 'In MIU, what follows is IU. So IU doubles.' },
        { at: 9.2, say: 'MIUIU. Copying lets a string grow without end.' },
      ],
      math: { at: 2.2, text: 'Mx  →  Mxx' },
      derives: ['MIU', 2, 'MIUIU'],
      camera: ph([{ at: 4, pos: [-0.6, 0.6, 8.6], look: [0.2, 0.3, 0], span: 7 }, { at: 9, pos: [0, 0.8, 10.2], look: [0, 0.3, 0], span: 10.5 }, { at: 14, pos: [0.6, 0.9, 10.4], look: [0, 0.3, 0], span: 10.5 }]),
      shots: [{ at: 0.3, key: 'str:MIU', dur: 1.4 }, { at: 3.0, key: 'rule2:ghost', dur: 1.4, stagger: 0.2 }, { at: 5.2, key: 'rule2', dur: 3.0, lift: 0.9, stagger: 0.3 }],
    },
    {
      id: 'rule3', dur: 14, title: 'Rule three',
      beats: [
        { at: 0.4, say: 'Rule three: three I in a row may become one U.' },
        { at: 4.2, say: 'MIIII is a theorem: it is MI, doubled twice.' },
        { at: 7.0, say: 'Three of its I melt together into a single U.' },
        { at: 10.6, say: 'What is left is MUI.' },
      ],
      math: { at: 3.2, text: 'III  →  U' },
      derives: ['MIIII', 3, 'MUI'],
      camera: ph([{ at: 3, pos: [0.4, 0.8, 9.6], look: [0, 0.3, 0], span: 8 }, { at: 7.2, pos: [-0.2, 0.5, 7.4], look: [-0.3, 0.4, 0], span: 7 }, { at: 14, pos: [0.2, 0.8, 8.8], look: [0, 0.3, 0], span: 6 }]),
      shots: [{ at: 0.3, key: 'str:MIIII', dur: 2.6, lift: 0.8, stagger: 0.4 }, { at: 4.4, key: 'rule3:hot', dur: 1.4 }, { at: 7.0, key: 'rule3:melt', dur: 1.8, stagger: 0.25 }, { at: 8.9, key: 'rule3', dur: 1.8, lift: 0.5, stagger: 0.25 }],
    },
    {
      id: 'rule4', dur: 12, title: 'Rule four',
      beats: [
        { at: 0.3, say: 'Rule four: two U side by side simply vanish.' },
        { at: 4.0, say: 'MIUU is four moves from MI. It drops its pair…' },
        { at: 7.8, say: '…and is MI once more. Rules can shrink strings too.' },
      ],
      math: { at: 2.6, text: 'UU  →  (nothing)' },
      derives: ['MIUU', 4, 'MI'],
      camera: ph([{ at: 3, pos: [0, 0.8, 9.0], look: [0, 0.3, 0], span: 7 }, { at: 12, pos: [0.5, 1.0, 9.4], look: [0, 0.2, 0], span: 7 }]),
      shots: [{ at: 0.3, key: 'str:MIUU', dur: 2.2, lift: 0.6, stagger: 0.35 }, { at: 3.6, key: 'rule4:dark', dur: 1.4 }, { at: 6.2, key: 'str:MI', dur: 2.6, lift: -1.2, stagger: 0.55 }],
    },
    {
      id: 'question', dur: 12, title: 'The puzzle',
      beats: [
        { at: 0.3, say: 'Letters, an axiom and four rules: a formal system.', concept: 'formal system' },
        { at: 3.4, say: 'Here is the puzzle. Can MI ever become MU?', concept: 'the MU puzzle' },
        { at: 6.4, say: 'Play the game yourself, starting from MI.' },
        { at: 9.4, say: 'Keep that question. Let the sand search for us.' },
      ],
      hold: { at: 8.4, id: 'play' },
      camera: ph([{ at: 2.5, pos: [0, 0.9, 11.2], look: [0, 0.2, 0], span: 10.5 }, { at: 8.4, pos: [0, 1.0, 11.6], look: [0, 0.2, 0], span: 10.5 }, { at: 12, pos: [0, 2.6, 11.4], look: [0, 0, 0], span: 10.5 }]),
      shots: [{ at: 0.4, key: 'question', dur: 2.6, lift: 1.0, stagger: 0.4 }],
    },
    {
      id: 'threads', dur: 26, title: 'Threads',
      beats: [
        { at: 0.4, say: 'Now grow every string the rules allow, all at once.' },
        { at: 3.6, say: 'Each star is a theorem; each thread, one move.' },
        { at: 7.4, say: 'The number on each thread names its rule.' },
        { at: 10.8, say: 'A path of threads from MI is a derivation.', concept: 'derivation' },
        { at: 14.4, say: 'MUI, the string you made, is three moves out.' },
        { at: 18.6, say: 'Ring after ring: 2 strings, then 3, then 5, then 14.' },
        { at: 22.6, say: 'MU is not among them. Not yet, at least.' },
      ],
      camera: phonedAt([{ at: 3.2, pos: [0, 4.6, 8.8], look: [0, 0, 2.4], span: 6 }, { at: 8.5, pos: [1.0, 5.4, 8.8], look: [0, 0, 1.6], span: 7.5 }, { at: 13.5, pos: [-1.6, 8.2, 11.2], look: [0, 0, -0.2], span: 13 }, { at: 19, pos: [0.4, 10.4, 12.8], look: [0, 0, -1.0], span: 12.5 }, { at: 26, pos: [2.4, 11.4, 14.0], look: [0, 0, -1.0], span: 13 }], [[0, [-0.9, 0, 2.2], 3.9], [7.4, [-1.7, 0, 1.6], 5.6], [14.4, [-0.5, 0, 0.7], 14]]),
      shots: [{ at: 0.5, key: 'tree:0', dur: 2.6, lift: 0.6, stagger: 0.3, size: 9 }, { at: 3.6, key: 'tree:1', dur: 2.6, stagger: 0.25 }, { at: 8.2, key: 'tree:2', dur: 2.8, stagger: 0.25 }, { at: 13.2, key: 'tree:3', dur: 2.8, stagger: 0.25 }, { at: 18.4, key: 'tree:4', dur: 3.2, stagger: 0.3, size: 9 }],
    },
    {
      id: 'endless', dur: 16, title: 'Endless',
      beats: [
        { at: 0.4, say: 'Two more steps, and the rings swell.' },
        { at: 4.4, say: 'Within six steps of MI there are 282 strings.' },
        { at: 8.4, say: 'Every one a theorem. Not one of them is MU.' },
        { at: 12.2, say: 'A search inside the game would never end.' },
      ],
      camera: ph([{ at: 5, pos: [1.0, 10.5, 21.5], look: [0, 1.2, 0], span: 28 }, { at: 11, pos: [-5.8, 8.2, 25.5], look: [0, 1.2, 0], span: 30 }, { at: 16, pos: [-7.5, 11.5, 25.5], look: [0, 0.6, 0], span: 30 }], 30),
      shots: [{ at: 0.5, key: 'field:5', dur: 3.2, stagger: 0.4, size: 11 }, { at: 4.4, key: 'field:6', dur: 4.6, stagger: 0.65, size: 12 }],
    },
    {
      id: 'outside', dur: 18, title: 'Outside',
      beats: [
        { at: 0.4, say: 'Now step outside the game, and look down on it.', concept: 'jumping out of the system' },
        { at: 4.6, say: 'Colour each string by its count of I, modulo three.' },
        { at: 9.0, say: 'Ember: one I left over. Light: two left over.' },
        { at: 13.4, say: 'The colour for none left over never appears.' },
      ],
      math: { at: 7.4, text: '#I mod 3  ∈  {1, 2}' },
      camera: ph([{ at: 5.5, pos: [-2.5, 26, 16], look: [0, 0, 1.5], span: 30 }, { at: 11, pos: [0, 40, 5.5], look: [0, 0, 2.4], span: 30 }, { at: 18, pos: [0.8, 41, 5.0], look: [0, 0, 2.4], span: 30 }], 30, 38),
      shots: [{ at: 1.0, key: 'map:flat', dur: 4.2, stagger: 0.3, size: 15 }, { at: 6.2, key: 'map:mod', dur: 3.4, stagger: 0.7 }],
    },
    {
      id: 'embers', dur: 22, title: 'Embers',
      beats: [
        { at: 0.4, say: 'Count the I of each string as embers, in rows of three.' },
        { at: 4.0, say: 'MI has 1. Rule two doubles it: 2, then 4, then 8.' },
        { at: 8.6, say: 'Rule three burns three away: 8 becomes 5.' },
        { at: 12.4, say: 'Double again: 10. Burn three: 7.' },
        { at: 15.2, say: 'Doubling and burning three never empty the last row.' },
        { at: 18.2, say: 'What no rule can change is an invariant.', concept: 'invariant' },
      ],
      derives: ['MI', 2, 'MII', 2, 'MIIII', 2, 'MIIIIIIII', 3, 'MUIIIII', 2, 'MUIIIIIUIIIII', 3, 'MUIIIIIUUII'],
      camera: ph([{ at: 4.6, pos: [0.4, 2.2, 13.5], look: [-0.3, 0.7, 0], span: 9 }, { at: 12, pos: [-0.9, 1.4, 12.0], look: [-0.3, 0.6, 0], span: 9 }, { at: 22, pos: [0.1, 1.2, 11.6], look: [-0.3, 0.6, 0], span: 9 }]),
      shots: [
        { at: 0.6, key: 'ember:1', dur: 2.6, stagger: 0.5, lift: 1.2, size: 6 }, { at: 4.2, key: 'ember:2', dur: 1.4, lift: 0.6 }, { at: 5.8, key: 'ember:4', dur: 1.4, lift: 0.6 },
        { at: 7.4, key: 'ember:8', dur: 1.5, lift: 0.6 }, { at: 9.8, key: 'ember:5', dur: 2.0, lift: 1.4 }, { at: 12.6, key: 'ember:10', dur: 1.6, lift: 0.6 },
        { at: 14.6, key: 'ember:7', dur: 2.0, lift: 1.4 },
      ],
    },
    {
      id: 'shadow', dur: 14, title: 'Shadow',
      beats: [
        { at: 0.4, say: 'MU has no I at all: none left over.' },
        { at: 3.6, say: 'Zero is a multiple of three, so MU can never be reached.' },
        { at: 7.0, say: 'MU is not a theorem. Playing longer could never show it.' },
        { at: 10.4, say: 'A test that always finishes and answers is a decision procedure.', concept: 'decision procedure' },
      ],
      camera: ph([{ at: 3, ...FRONT(9.0, 0, 0.6), span: 6 }, { at: 14, pos: [-0.6, 0.5, 8.2], look: [0, 0.3, 0], span: 6 }]),
      shots: [{ at: 0.6, key: 'shadow', dur: 2.8, lift: 0.8, stagger: 0.45 }],
    },
    {
      id: 'coda', dur: 12, title: 'Coda',
      beats: [
        { at: 0.4, who: 'Figure', say: 'So the rules never knew what their letters meant?' },
        { at: 3.8, who: 'Ground', say: 'They only move shapes. The meaning came from us.' },
        { at: 7.6, say: 'Next: what gives meaningless symbols a meaning?' },
      ],
      camera: ph([{ at: 4, ...FRONT(11.2, 0, 0.9), span: 10.5 }, { at: 12, pos: [0, 3.2, 15], look: [0, -1, 0], span: 13 }], 11),
      shots: [{ at: 0.3, key: 'question', dur: 2.6, lift: 0.8, stagger: 0.4 }, { at: 5.6, key: 'heap', dur: 5.6, stagger: 0.75, lift: 0.6 }],
    },
  ],
});

const BUILT = build(PLAY);

/** Each concept with the moment it is explained (the start of the caption that names it). */
export const INDEX = Object.freeze(BUILT.scenes.flatMap((s) => s.beats.filter((b) => b.concept).map((b) => Object.freeze({ concept: b.concept, t: Math.round((s.start + b.at) * 100) / 100, scene: s.id }))));

export const CREDIT = Object.freeze({
  text: 'The MU puzzle, Wikipedia, CC BY-SA 4.0',
  href: 'https://en.wikipedia.org/wiki/MU_puzzle',
  note: 'Captions and dialogue are original; every string and number on screen is computed by the MIU system.',
});
