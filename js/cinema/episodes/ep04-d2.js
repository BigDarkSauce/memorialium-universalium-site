/**
 * Episode 4, deep dive 2: "A record for every player" (a sublesson; docs/rebuild/cinema/03-BUILDER.md, "Deep dives"). It
 * branches from the scene "goblet" and follows the chapter's chain of two mappings further: a shelf of glasses, each with
 * its own note; for each glass a record cut at that note breaks it and no other; a glass that retunes itself before
 * playing only gets a new record, which breaks it too. Swinging is computed by a driven oscillator
 * (js/core/geb/geometry-cinema.js amplitude); proofs geometry.records, geometry.resonance, geometry.omega.
 */
import { build } from '../../core/cinema/timeline.js';
import { makeEpisode as filmOver } from './ep04-film.js';
import { RAW as EP, phoned } from './ep04-play.js';
import { PROOFS as ALL } from './ep04-rigor.js';

const from = (id, beats) => ({ ...EP.scenes.find((s) => s.id === id), beats });
const SHELFCAM = (x = 0, z = 10.6, y = 1.6) => ({ pos: [x, y, z], look: [0, -0.3, 0], span: 9.5 });

export const PLAY = Object.freeze(phoned({
  id: 'ep04d2',
  title: 'A record for every player',
  scenes: [
    from('goblet', [
      { at: 0.4, say: 'Grooves become sound, and sound shakes the player: two mappings.' },
      { at: 5.4, say: 'The second mapping is never switched off.' },
      { at: 10.6, say: 'So a record can carry a sound aimed at its own player.' },
      { at: 15.0, say: 'Now try many players.' },
    ]),
    {
      id: 'shelf', dur: 16, title: 'A shelf of glasses',
      beats: [
        { at: 0.4, say: 'Four glasses stand by a pool, each with its own note.' },
        { at: 5.6, say: 'A smaller bowl rings higher: 420, 510, 600, 690 hertz.' },
        { at: 10.6, say: 'Each glass stands for a player, its note for its build.' },
      ],
      camera: [{ at: 4, ...SHELFCAM() }, { at: 16, ...SHELFCAM(0.6, 10.4, 1.8) }],
      shots: [{ at: 0.4, key: 'shelf', dur: 3.4, stagger: 0.6, lift: 0.8 }],
      phone: [[0, [0, -0.2, 0], 8.6]],
    },
    {
      id: 'records', dur: 20, title: 'One record each',
      beats: [
        { at: 0.4, say: 'Cut a record at 600 hertz, the third glass\'s own note.' },
        { at: 6.4, say: 'The third glass swings past breaking; the others barely move.' },
        { at: 12.4, say: 'Cut one at 420: only the first glass breaks.' },
        { at: 16.6, say: 'For every player there is a record it cannot play.' },
      ],
      camera: [{ at: 4, ...SHELFCAM(0.2, 10.4, 1.6) }, { at: 20, ...SHELFCAM(-0.4, 10.6, 1.8) }],
      shots: [{ at: 0, key: 'shelf', dur: 0.01 }, { at: 6.0, key: 'shelf:2', dur: 1.4, stagger: 0.2, lift: 0.6 }, { at: 12.0, key: 'shelf:0,2', dur: 1.4, stagger: 0.2, lift: 0.6 }],
      phone: [[0, [0, 0.2, 0], 8.6]],
    },
    {
      id: 'omega', dur: 22, title: 'A glass that retunes',
      beats: [
        { at: 0.4, say: 'A cleverer glass hears the record first, and retunes itself.' },
        { at: 6.2, say: 'It escapes the old record; a record cut for its new note breaks it.' },
        { at: 12.6, say: 'Every retuning leaves it a note of its own, and so a record.' },
        { at: 17.6, say: 'High fidelity breaks; low fidelity cannot play everything.' },
      ],
      camera: [{ at: 4, ...SHELFCAM(0, 8.6, 1.2) }, { at: 22, ...SHELFCAM(0.8, 8.8, 1.4) }],
      shots: [{ at: 0.4, key: 'omega:a', dur: 3.0, stagger: 0.5, lift: 0.6 }, { at: 6.0, key: 'omega:shards', dur: 1.2, stagger: 0.2, lift: 0.6 }, { at: 9.2, key: 'omega:b', dur: 2.0, stagger: 0.4, lift: 0.6 }, { at: 15.0, key: 'omega:shards', dur: 1.2, stagger: 0.2, lift: 0.6 }],
      phone: [[0, [-0.6, 0.0, 0], 4.8]],
    },
  ],
}));

const BUILT = build(PLAY);
export const INDEX = Object.freeze(BUILT.scenes.flatMap((s) => s.beats.filter((b) => b.concept).map((b) => Object.freeze({ concept: b.concept, t: Math.round((s.start + b.at) * 100) / 100, scene: s.id }))));
export const CREDIT = Object.freeze({
  text: 'Resonance and Gödel\'s incompleteness theorems, Wikipedia, CC BY-SA 4.0',
  href: 'https://en.wikipedia.org/wiki/Resonance',
  note: 'A deep dive of episode 4. Captions are original; every note and swing on screen is computed by a driven oscillator.',
});
const part = (stands, anchor, material, scene, idea, thing, proof, breaks) => Object.freeze({ stands, anchor, material, scene, maps: Object.freeze([Object.freeze({ idea, thing })]), proof, breaks });
export const CAST = Object.freeze([
  part('a player and its build', 'eggshell', 'glass', 'shelf',
    'each formal system has its own blind spot, a sentence aimed at it', 'each thin glass has its own note, the one that shatters it',
    'geometry.records', 'a glass breaks by physics alone; a formal system is not destroyed, it just fails to prove'),
  part('the sound that shakes the player', 'ripple', 'water', 'records',
    'the second mapping works on whatever passes by, wanted or not', 'ripples spread over the pool from every note, aimed or not',
    'geometry.resonance', 'ripples fade with distance; the mapping from sound to shaking never fades'),
  part('a player that rebuilds itself', 'eggshell', 'glass', 'omega',
    'adding rules to a system only gives it a new blind spot', 'a retuned glass has a new note, and a new record breaks it',
    'geometry.omega', 'a glass can only retune so far; a system can be extended without end, and is caught each time'),
  part('glasses broken', 'chalk', 'chalk', 'omega',
    'each new build is caught once, and counted', 'a chalk tally on the wall, one stroke per broken glass',
    'geometry.omega', 'a tally can be rubbed out; each failure of completeness is a theorem and stays'),
]);
export const PROOFS = Object.freeze(Object.fromEntries(Object.entries(ALL).filter(([id]) => CAST.some((c) => c.proof === id))));
export const makeEpisode = ({ glyph, n } = {}) => filmOver({ glyph, n, play: PLAY, index: INDEX, credit: CREDIT });
