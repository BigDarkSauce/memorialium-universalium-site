/**
 * Episode 1, deep dive 1: "The count decides" (a sublesson; docs/rebuild/cinema/03-BUILDER.md, "Deep dives"). The
 * episode shows that a count of I divisible by three can never be reached, so MU is no theorem. This dive asks the
 * converse and answers it by computation: every string whose count of I is not a multiple of three is reached, so the
 * count decides theoremhood both ways, a decision procedure for the MIU game. Built on episode 1's own formations.
 */
import { build, span } from '../../core/cinema/timeline.js';
import { miu } from '../../core/geb/index.js';
import { glyphPoints } from '../glyphs.js';
import { makeFilm } from '../film.js';
import { createForms } from './ep01-forms.js';
import { PALETTES } from '../palettes.js';
import { PROOFS as ALL } from '../rigor.js';

const FRONT = (z = 9.6, y = 0.9, x = 0) => ({ pos: [x, y, z], look: [0, 0.3, 0] });
/** What a phone (390 px) shows at each key (js/core/cinema/phone.js): the key's own centre, at most `cap` world units across. */
const ph = (keys, cap = 9) => keys.map((k) => ({ ...k, phone: { look: k.look, span: Math.min(k.span, cap) } }));
// Strings the search reaches, each with a count of I that leaves 1 or 2 (computed below, shown with its move count).
const REACHED = Object.freeze(['MUI', 'MIIUII', 'MUUIIII', 'MIUUIU']);

export const PLAY = Object.freeze({
  id: 'ep01d1',
  title: 'The count decides',
  scenes: [
    {
      id: 'field', dur: 16, title: 'Everything else?',
      beats: [
        { at: 0.5, say: 'MU is out of reach: its count of I is zero.' },
        { at: 5.6, say: 'But is every other string a theorem?' },
        { at: 10.4, say: 'If so, the count would decide every case.' },
      ],
      camera: ph([{ at: 0, pos: [1.0, 10.5, 21.5], look: [0, 1.2, 0], span: 28 }, { at: 16, pos: [-3.5, 9.5, 23], look: [0, 1.0, 0], span: 28 }], 30),
      shots: [{ at: 0, key: 'field:6', dur: 0, size: 12 }, { at: 0.2, key: 'field:6', dur: 0.1, size: 12 }],
    },
    {
      id: 'reach', dur: 28, title: 'A search for each',
      beats: [
        { at: 0.4, say: 'Pick strings whose count of I leaves one or two.' },
        { at: 6.0, say: 'A search through the rules finds each from MI.' },
        { at: 13.0, say: 'Every such string up to seven letters: all 84 reached.' },
        { at: 20.6, say: 'And not one string whose count leaves nothing.' },
      ],
      camera: ph([{ at: 3, ...FRONT(10.4), span: 10 }, { at: 28, ...FRONT(10.8, 1.0, 0.4), span: 10.5 }]),
      shots: REACHED.map((s, i) => ({ at: 0.6 + i * 6.4, key: `str:${s}`, dur: 2.6, lift: 0.9, stagger: 0.45, size: 6 })),
    },
    {
      id: 'embers', dur: 18, title: 'Both ways',
      beats: [
        { at: 0.4, say: 'So the count of I decides both ways.' },
        { at: 6.0, say: 'Remainder one or two: a theorem. Remainder zero: never.' },
        { at: 12.0, say: 'A test that always ends and is right is a decision procedure.', concept: 'decision procedure' },
      ],
      camera: ph([{ at: 4, pos: [0.4, 2.2, 13.5], look: [-0.3, 0.7, 0], span: 9 }, { at: 18, pos: [-0.6, 1.6, 12.4], look: [-0.3, 0.6, 0], span: 9 }]),
      shots: [{ at: 0.6, key: 'ember:5', dur: 2.6, stagger: 0.5, lift: 1.2, size: 6 }, { at: 8.0, key: 'ember:7', dur: 2.0, lift: 1.0 }],
    },
    {
      id: 'shadow', dur: 14, title: 'Back to MU',
      beats: [
        { at: 0.4, say: 'MU, with no I at all, stays a shadow.' },
        { at: 5.0, say: 'Not because nobody searched long enough: the count forbids it.' },
        { at: 9.6, who: 'Ground', say: 'Outside the game, one number settles what no game can.' },
      ],
      camera: ph([{ at: 3, ...FRONT(9.0, 0.6), span: 6 }, { at: 14, pos: [-0.6, 0.5, 8.2], look: [0, 0.3, 0], span: 6 }]),
      shots: [{ at: 0.6, key: 'shadow', dur: 2.8, lift: 0.8, stagger: 0.45 }],
    },
  ],
});

const BUILT = build(PLAY);
export const INDEX = Object.freeze(BUILT.scenes.flatMap((s) => s.beats.filter((b) => b.concept).map((b) => Object.freeze({ concept: b.concept, t: Math.round((s.start + b.at) * 100) / 100, scene: s.id }))));
export const CREDIT = Object.freeze({
  text: 'The MU puzzle, Wikipedia, CC BY-SA 4.0',
  href: 'https://en.wikipedia.org/wiki/MU_puzzle',
  note: 'A deep dive of episode 1. Captions are original; every string, count and move count is computed by the MIU system.',
});

const seed = PALETTES.miu.groups.flatMap((g) => g.anchors).find((a) => a.noun === 'seed');
export const CAST = Object.freeze([
  ...PALETTES.miu.cast.filter((c) => ['endless', 'embers', 'shadow'].includes(c.scene) && c.material !== 'iron')
    .map((c) => Object.freeze({ ...c, scene: c.scene === 'endless' ? 'field' : c.scene })),
  Object.freeze({ stands: 'every string the count allows is reached', anchor: seed.noun, material: 'pollen', scene: 'reach',
    maps: Object.freeze([Object.freeze({ idea: 'each string with a count of I not divisible by three grows from MI', thing: 'pollen from one flower carries its pattern to every field' })]),
    proof: 'miu.converse', breaks: 'pollen may be lost on the wind; here a search finds every allowed string, checked up to seven letters only' }),
]);
export const PROOFS = Object.freeze(Object.fromEntries(Object.entries(ALL).filter(([id]) => CAST.some((c) => c.proof === id))));

export function makeEpisode({ glyph = glyphPoints, n = 12000 } = {}) {
  const F = createForms({ glyph, n });
  const moves = Object.fromEntries(REACHED.map((s) => [s, miu.search(miu.AXIOM, s, { maxLength: 16 }).length - 1]));
  function labelsAt(scene, local) {
    if (scene.id !== 'reach') return [];
    const k = Math.min(REACHED.length - 1, Math.max(0, Math.floor((local - 0.6) / 6.4)));
    const s = REACHED[k]; const a = span(local, 0.6 + k * 6.4 + 2.4, 0.6 + k * 6.4 + 3.2) * (1 - span(local, scene.dur - 0.8, scene.dur));
    return [
      { id: 'cnt', text: `${miu.countI(s)} I · leaves ${miu.countI(s) % 3}`, at: [0, -1.25, 0], tone: 'ember', size: 'md', alpha: a },
      { id: 'mv', text: `reached from MI in ${moves[s]} moves`, at: [0, 2.0, 0], tone: 'light', size: 'md', alpha: a },
    ];
  }
  return makeFilm({ play: PLAY, forms: F, labelsAt, credit: CREDIT, index: INDEX });
}
