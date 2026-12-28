/**
 * Episode 5, deep dive 2: "Keys on a stack" (a sublesson; docs/rebuild/cinema/03-BUILDER.md, "Deep dives"). It branches
 * from the scene "stack" and follows the chapter into music: a modulation pushes a new key, a return pops it, and the
 * piece rests only when the stack is back to the tonic; a pseudo-resolution pops one key while the tonic still waits
 * below. Keys, stack and rest are computed (ep05-rigor.js playKeys; proof recursion.keys). The scene id thread reuses
 * episode 5's.
 */
import { build } from '../../core/cinema/timeline.js';
import { makeEpisode as filmOver } from './ep05-film.js';
import { RAW as EP, CAST as EP_CAST, phoned } from './ep05-play.js';
import { PROOFS as ALL } from './ep05-rigor.js';

const from = (id, beats) => ({ ...EP.scenes.find((s) => s.id === id), beats });
// phone: the score line, the bowls and their keys whole
const PH_KEYS = [[3.6, 0.4, 0], 6.6];
// pulled back a tenth from the look point (2026-12-28) so the stack's lowest key stays above the caption
const KEYCAM = (x = 1.6, z = 11.6, y = 1.0, k = 1.1) => ({ pos: [3.5 + k * (x - 1.5), 0.3 + k * (y - 0.3), k * (z - 2.6)], look: [3.5, 0.3, 0], span: 7.5 });

export const PLAY = Object.freeze(phoned({
  id: 'ep05d2',
  title: 'Keys on a stack',
  scenes: [
    {
      id: 'modulate', dur: 16, title: 'Modulation',
      beats: [
        { at: 0.4, say: 'A piece starts in its home key: G, the tonic.' },
        { at: 4.2, say: 'It moves to D: push D on top of G.' },
        { at: 9.2, say: 'Then to A: push again. The key we hear is the top.', concept: 'key stack' },
      ],
      camera: [{ at: 0, ...KEYCAM(1.8, 12.2, 1.2) }, { at: 16, ...KEYCAM() }],
      phone: [[0, ...PH_KEYS]],
      shots: [{ at: 0.4, key: 'keys', dur: 2.6, stagger: 0.5, lift: 0.6 }],
    },
    {
      id: 'return', dur: 14, title: 'Coming home',
      beats: [
        { at: 0.4, say: 'Now the music returns, key by key, in reverse order.' },
        { at: 3.2, say: 'Pop A: we are in D again, a local rest.' },
        { at: 8.2, say: 'Pop D: home in G, and the whole piece can rest.' },
      ],
      camera: [{ at: 4, ...KEYCAM(1.4, 11.4, 1.0) }, { at: 14, ...KEYCAM(1.2, 11.6, 1.0) }],
      phone: [[0, ...PH_KEYS]],
      shots: [{ at: 0, key: 'keys', dur: 0.01 }],
    },
    {
      id: 'pseudo', dur: 16, title: 'A false rest',
      beats: [
        { at: 0.4, say: 'Again: G, then D, then A.' },
        { at: 6.2, say: 'This time the music settles back to D, and stops there.' },
        { at: 10.8, say: 'A local rest, while G waits below: the ear still feels tension.' },
      ],
      camera: [{ at: 4, ...KEYCAM(1.6, 11.6, 1.0) }, { at: 16, ...KEYCAM(1.8, 11.4, 1.2) }],
      phone: [[0, ...PH_KEYS]],
      shots: [{ at: 0, key: 'keys', dur: 0.01 }],
    },
    from('thread', [
      { at: 0.4, say: 'A listener keeps only a short stack: tonic and the latest key.' },
      { at: 5.0, say: 'A maze of quick key changes loses that thread.' },
      { at: 9.6, say: 'The written score is the thread that leads you back.' },
    ]),
  ],
}));

const BUILT = build(PLAY);
export const INDEX = Object.freeze(BUILT.scenes.flatMap((s) => s.beats.filter((b) => b.concept).map((b) => Object.freeze({ concept: b.concept, t: Math.round((s.start + b.at) * 100) / 100, scene: s.id }))));
export const CREDIT = Object.freeze({
  text: 'Modulation (music) and Stack (abstract data type), Wikipedia, CC BY-SA 4.0',
  href: 'https://en.wikipedia.org/wiki/Modulation_(music)',
  note: 'A deep dive of episode 5. Captions are original; every key, stack and rest on screen is computed.',
});
const part = (stands, anchor, material, scene, idea, thing, proof, breaks) => Object.freeze({ stands, anchor, material, scene, maps: Object.freeze([Object.freeze({ idea, thing })]), proof, breaks });
export const CAST = Object.freeze([
  part('keys pushed by modulation', 'bowl', 'brass', 'modulate',
    'each modulation pushes a key, and the key heard is the top', 'each bowl set on the pile hides the one beneath',
    'recursion.keys', 'bowls are all alike; each key is different, and a real ear remembers only the top two'),
  part('the return to the tonic', 'spring', 'brass', 'return',
    'popping back key by key brings the piece home, and only then can it rest', 'the spring rises one step for each bowl lifted off',
    'recursion.spring', 'a spring pushes back by itself; a return to the tonic is the composer\'s choice'),
  part('a false rest', 'echo', 'light', 'pseudo',
    'a rest in a pushed key leaves the tonic waiting: tension remains', 'an echo answers, but the call has not ended',
    'recursion.keys', 'an echo fades by itself; the waiting tonic stays until it is popped'),
  EP_CAST.find((c) => c.scene === 'thread'),
]);
export const PROOFS = Object.freeze(Object.fromEntries(Object.entries(ALL).filter(([id]) => CAST.some((c) => c.proof === id))));
export const makeEpisode = ({ glyph, n } = {}) => filmOver({ glyph, n, play: PLAY, index: INDEX, credit: CREDIT });
