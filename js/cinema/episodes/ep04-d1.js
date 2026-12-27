/**
 * Episode 4, deep dive 1: "Area from angles" (a sublesson; docs/rebuild/cinema/03-BUILDER.md, "Deep dives"). It branches
 * from the scene "excess", where the episode states that a triangle's excess times R² is its area, and proves it as
 * Girard did: a lune's area is 2θR²; the three corners' double lunes cover the sphere once and the triangle and its
 * opposite twin three times; so the area is (A + B + C − π) R². Areas are counted on 60000 points of the sphere and
 * agree (js/core/geb/geometry-cinema.js; proofs geometry.lune and geometry.girard). Scenes globe and excess reuse ep04.
 */
import { build } from '../../core/cinema/timeline.js';
import { makeEpisode as filmOver } from './ep04-film.js';
import { RAW as EP, CAST as EP_CAST, phoned } from './ep04-play.js';
import { PROOFS as ALL } from './ep04-rigor.js';

const from = (id, beats) => ({ ...EP.scenes.find((s) => s.id === id), beats });
const G = (x = 3.0, y = 2.6, z = 8.4) => ({ pos: [x, y, z], look: [0, 0.3, 0], span: 6.8 });

export const PLAY = Object.freeze(phoned({
  id: 'ep04d1',
  title: 'Area from angles',
  scenes: [
    from('globe', [
      { at: 0.4, say: 'On a globe, lines are great circles, and triangles bulge.' },
      { at: 5.6, say: 'Why should angles alone tell a triangle\'s area?' },
      { at: 11.0, say: 'Start with the simplest shape two lines can make.' },
      { at: 16.0, say: 'Three right angles here: the area is one eighth of the sphere.' },
    ]),
    {
      id: 'lune', dur: 18, title: 'A lune',
      beats: [
        { at: 0.4, say: 'Two great circles through the poles cut out a lune.' },
        { at: 5.0, say: 'A lune of angle θ is θ over 2π of the whole sphere.' },
        { at: 10.4, say: 'The sphere is 4πR², so the lune is 2θR², counted and true.' },
      ],
      camera: [{ at: 4, ...G(3.4, 2.2, 8.2) }, { at: 18, ...G(2.6, 2.6, 8.6) }],
      shots: [{ at: 0.4, key: 'lune', dur: 3.2, stagger: 0.5, lift: 0.4 }],
      phone: [[0, [0, 0.6, 0], 6.4]],
    },
    {
      id: 'girard', dur: 24, title: 'Girard\'s lunes',
      beats: [
        { at: 0.4, say: 'Extend the triangle\'s sides to full great circles.' },
        { at: 5.6, say: 'At each corner two of them make a lune, and its opposite twin.' },
        { at: 11.4, say: 'The six lunes cover the sphere once, the triangles three times over.' },
        { at: 17.6, say: 'So the area is the angle sum minus π, times R squared.' },
      ],
      camera: [{ at: 4, ...G(3.0, 3.0, 8.4) }, { at: 24, ...G(1.6, 2.6, 8.8) }],
      shots: [{ at: 0.4, key: 'girard', dur: 3.2, stagger: 0.5, lift: 0.4 }],
      phone: [[0, [0, 0.6, 0], 6.4]],
    },
    from('excess', [
      { at: 0.4, say: 'A smaller triangle: its angle sum comes down toward 180.' },
      { at: 5.6, say: 'Its excess, in radians, times R squared: the area again.' },
      { at: 11.0, say: 'No excess, no area: on the flat page, angles cannot measure size.' },
    ]),
  ],
}));

const BUILT = build(PLAY);
export const INDEX = Object.freeze(BUILT.scenes.flatMap((s) => s.beats.filter((b) => b.concept).map((b) => Object.freeze({ concept: b.concept, t: Math.round((s.start + b.at) * 100) / 100, scene: s.id }))));
export const CREDIT = Object.freeze({
  text: 'Spherical trigonometry (Girard\'s theorem), Wikipedia, CC BY-SA 4.0',
  href: 'https://en.wikipedia.org/wiki/Spherical_trigonometry',
  note: 'A deep dive of episode 4. Captions are original; every angle and area on screen is computed and counted.',
});
const part = (stands, anchor, material, scene, idea, thing, proof, breaks) => Object.freeze({ stands, anchor, material, scene, maps: Object.freeze([Object.freeze({ idea, thing })]), proof, breaks });
export const CAST = Object.freeze([
  EP_CAST.find((c) => c.scene === 'globe'),
  part('a lune, the area of an angle', 'compass', 'brass', 'lune',
    'a lune of angle θ has area 2θR²', 'two brass legs opened to θ, swept from pole to pole',
    'geometry.lune', 'a compass draws a circle in the plane; here its legs are half great circles on a ball'),
  part('the great circles of the sides', 'horizon', 'gold', 'girard',
    'the three side circles cut the sphere into lunes that cover the triangle three times', 'a horizon is a great circle that seems a straight line',
    'geometry.girard', 'a real horizon is where the ground meets the sky; these circles are exact and have no width'),
  part('area from angles', 'eggshell', 'glass', 'excess',
    'a curved closed surface measures a triangle\'s area by its excess', 'a shell curved everywhere, so no triangle on it adds to 180',
    'geometry.girard', 'an eggshell is not a sphere; Girard\'s formula holds only where the curvature is the same everywhere'),
]);
export const PROOFS = Object.freeze(Object.fromEntries(Object.entries(ALL).filter(([id]) => CAST.some((c) => c.proof === id))));
export const makeEpisode = ({ glyph, n } = {}) => filmOver({ glyph, n, play: PLAY, index: INDEX, credit: CREDIT });
