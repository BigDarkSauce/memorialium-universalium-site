/**
 * Episode 6 of the GEB cinema, "Canons and fugues": the screenplay (pure data). Bach's king's theme rises out of a still
 * pool as brass bars on a piano roll (time across, pitch up); a delayed copy follows like a ring behind a ripple, a glass
 * mirror laid flat turns it upside down, two meshed brass gears stretch it, a glass pane turned round plays it backwards,
 * and three strands of thread weave it into a fugue (the station's palette, js/cinema/palettes.js). Words are original;
 * every note is Bach's (public domain), read by js/core/geb/canon.js; every transformation is computed and proved
 * (ep06-rigor.js). Times inside a scene are local seconds.
 *
 * Shot keys (ep06-forms.js): pool, theme, canon, mirror, gears, pane, pane:back, crab, harmony, fugue, rising, twist, riddle:xyz.
 * The coda is itself a crab: its four lines return in reverse order, each spoken by the other voice.
 */
import { build } from '../../core/cinema/timeline.js';
import { path } from '../camera.js';

/**
 * What a phone shows (js/core/cinema/phone.js): a scene's `phone` lists [local time, look, span] frames (the pattern of
 * ep05-play.js). Every camera key gets the active frame; a key is added 0.2 s before each later frame's time and 0.8 s
 * after it, so the phone moves between captions and arrives once its subject is there, and one at the scene's start.
 * Added keys lie on the film's own camera path, so the desktop view is unchanged. Deep dives built on these scenes
 * (sceneOf) carry the frames and pass their screenplay through phoned too; episode 7 uses the same function.
 */
const r3 = (v) => v.map((x) => Math.round(x * 1000) / 1000);
export function phoned(raw) {
  const scenes = raw.scenes.map(({ phone, ...sc }) => sc);
  const starts = build({ ...raw, scenes }).scenes.map((sc) => sc.start);
  const cam = path(scenes.flatMap((sc, i) => sc.camera.map((k) => ({ ...k, t: starts[i] + k.at }))));
  return { ...raw, scenes: raw.scenes.map(({ phone: frames, ...sc }, i) => {
    if (!frames) return sc;
    const times = new Set(sc.camera.map((k) => k.at)); if (sc.camera[0].at > 0.3) times.add(0);
    frames.forEach(([t], k) => { if (!k) return; times.add(Math.round((t - 0.2) * 100) / 100); times.add(Math.round((t + 0.8) * 100) / 100); });
    const active = (t) => frames.filter(([f], k) => !k || f + 0.8 <= t + 1e-9).at(-1);
    return { ...sc, camera: [...times].sort((a, b) => a - b).map((t) => {
      const own = sc.camera.find((k) => k.at === t); const c = cam(starts[i] + t); const [, look, span] = active(t);
      return { ...(own ?? { at: t, pos: r3(c.pos), look: r3(c.look), span: Math.round(c.span * 100) / 100 }), phone: { look, span } };
    }) };
  }) };
}

const FRONT = (z = 10, y = 1.0, x = 0, look = 0.6) => ({ pos: [x, y, z], look: [0, look, 0] });

/** The screenplay before its phone keys are added (deep dives take their scenes from it). */
export const RAW = Object.freeze({
  id: 'ep06',
  title: 'Canons and fugues',
  scenes: [
    {
      id: 'voice', dur: 18, title: 'One voice',
      beats: [
        { at: 0.8, say: 'In 1747 a king handed Bach a theme: one line of notes.' },
        { at: 6.4, say: 'Left to right is time. Higher notes sit higher.' },
        { at: 11.8, say: 'Longer notes stretch longer, like slots in a piano roll.' },
      ],
      camera: [{ at: 0, pos: [0, 6.5, 13], look: [0, -1.2, 0], span: 11 }, { at: 7, ...FRONT(10.2, 1.2, 0, 0.7), span: 9.6 }, { at: 18, ...FRONT(9.8, 1.0, -0.3, 0.7), span: 9.6 }],
      phone: [[0, [0, 0.85, 0], 9.6]],
      shots: [{ at: 0, key: 'pool', dur: 0 }, { at: 0.5, key: 'theme', dur: 5, stagger: 0.7, lift: 1.4, size: 5.5 }],
    },
    {
      id: 'canon', dur: 22, title: 'A canon',
      beats: [
        { at: 0.5, say: 'A second voice sings the same line, two bars later.' },
        { at: 6.5, say: 'It starts an octave lower, but every step is the same.' },
        { at: 12.0, say: 'Each of its notes lands like a ring behind a ripple.' },
        { at: 17.0, say: 'A tune imitated by its own delayed copy is a canon.', concept: 'canon' },
      ],
      camera: [{ at: 3, ...FRONT(10.4, 1.4, 0, 0.7), span: 9.8 }, { at: 22, ...FRONT(10.0, 1.6, 0.4, 0.7), span: 9.8 }],
      phone: [[0, [0, 0.9, 0], 9.6]],
      shots: [{ at: 0.5, key: 'canon', dur: 4, stagger: 0.5, lift: 0.9 }],
    },
    {
      id: 'inversion', dur: 20, title: 'Inversion',
      beats: [
        { at: 0.4, say: 'Now lay a glass mirror flat beneath the tune.' },
        { at: 5.6, say: 'Where the leader steps down, its image steps up.' },
        { at: 11.0, say: 'Same steps, the opposite way: the follower is an inversion.', concept: 'inversion' },
        { at: 15.8, say: 'The mirror lies just below the lowest note.' },
      ],
      camera: [{ at: 3, pos: [0, 2.6, 10.2], look: [0, 0.3, 0], span: 9.6 }, { at: 20, pos: [-0.8, 2.9, 9.8], look: [0, 0.3, 0], span: 9.6 }],
      phone: [[0, [0, 0.2, 0], 10.0]],
      shots: [{ at: 0.4, key: 'mirror', dur: 4, stagger: 0.5, lift: 0.8 }],
    },
    {
      id: 'augment', dur: 22, title: 'Augmentation',
      beats: [
        { at: 0.4, say: 'A follower may also take its time.' },
        { at: 5.4, say: 'Mesh a small gear with one twice its size.' },
        { at: 10.4, say: 'The rims run together; the big wheel turns half as fast.' },
        { at: 15.0, say: 'Every note held twice as long: augmentation.', concept: 'augmentation' },
        { at: 18.6, say: 'Twice as fast instead would be diminution.' },
      ],
      camera: [{ at: 3, ...FRONT(10.2, 1.2, 0, 0.8), span: 9.4 }, { at: 22, ...FRONT(9.8, 1.4, 0.4, 0.8), span: 9.4 }],
      phone: [[0, [0, 1.0, 0], 9.2]],
      shots: [{ at: 0.4, key: 'gears', dur: 4, stagger: 0.5, lift: 0.8 }],
    },
    {
      id: 'pane', dur: 22, title: 'The pane',
      beats: [
        { at: 0.4, say: 'Paint the theme on a pane of glass.' },
        { at: 5.0, say: 'Turn the pane around, and look through it from behind.' },
        { at: 10.8, say: 'Now the tune runs backwards: its last note comes first.' },
        { at: 16.2, say: 'Set against the forward tune, this is a crab canon.' },
      ],
      camera: [{ at: 3, ...FRONT(10.2, 1.4, 0, 1.0), span: 10 }, { at: 22, ...FRONT(9.8, 1.2, -0.4, 1.0), span: 10 }],
      phone: [[0, [0, 1.15, 0], 9.8]],
      shots: [{ at: 0.4, key: 'pane', dur: 4, stagger: 0.5, lift: 0.8 }, { at: 10.7, key: 'pane:back', dur: 0 }],
    },
    {
      id: 'crab', dur: 22, title: 'The crab canon',
      beats: [
        { at: 0.4, say: 'Bach wrote a whole canon this way, for two violins.' },
        { at: 5.6, say: 'One plays the line from its start, one from its end.' },
        { at: 11.0, say: 'Halfway they cross, and each goes on with the other\'s part.' },
        { at: 16.4, say: 'Turned end to end, the whole piece is itself again.' },
      ],
      camera: [{ at: 3, ...FRONT(10.4, 1.3, 0, 0.8), span: 9.6 }, { at: 22, ...FRONT(10.0, 1.1, 0.4, 0.8), span: 9.6 }],
      phone: [[0, [0, 0.7, 0], 9.2]],
      shots: [{ at: 0.4, key: 'crab', dur: 4.5, stagger: 0.6, lift: 0.9 }],
    },
    {
      id: 'harmony', dur: 20, title: 'Two jobs for each note',
      beats: [
        { at: 0.4, say: 'Wherever the two violins meet, their notes make a chord.' },
        { at: 5.4, say: 'So every note does two jobs: melody, and harmony.' },
        { at: 10.4, say: 'Here 88 of 132 meetings are consonant, in brass.' },
        { at: 15.2, say: 'A plain copy of the theme manages 10 of 22.' },
      ],
      camera: [{ at: 3, ...FRONT(10.4, 1.3, 0, 0.8), span: 9.6 }, { at: 20, ...FRONT(10.6, 1.6, -0.4, 0.8), span: 9.6 }],
      phone: [[0, [0, 0.7, 0], 9.2]],
      shots: [{ at: 0.2, key: 'harmony', dur: 3.0, stagger: 0.4, lift: 0.3 }],
    },
    {
      id: 'fugue', dur: 26, title: 'A fugue',
      beats: [
        { at: 0.4, say: 'A fugue grows from one short subject, sung by one voice alone.' },
        { at: 5.6, say: 'A second voice answers a fifth higher; the first sings on.' },
        { at: 11.2, say: 'The third enters an octave below. Each is its own strand.' },
        { at: 16.6, say: 'Once every voice has arrived, the rules let go.' },
        { at: 21.0, say: 'One subject woven through several voices is a fugue.', concept: 'fugue' },
      ],
      camera: [{ at: 3, pos: [0, 1.4, 10.0], look: [0, 0.5, 0], span: 9.6 }, { at: 26, pos: [1.6, 2.0, 9.4], look: [0, 0.5, 0], span: 9.6 }],
      phone: [[0, [0, 0.7, 0], 9.2]],
      shots: [{ at: 0.4, key: 'fugue', dur: 4.5, stagger: 0.6, lift: 0.9 }],
    },
    {
      id: 'rising', dur: 26, title: 'The endlessly rising canon',
      beats: [
        { at: 0.4, say: 'One of Bach\'s canons ends a whole tone above where it began.' },
        { at: 5.8, say: 'Play it again from there: C, D, E, F♯, G♯, A♯ ...' },
        { at: 11.4, say: 'After six rounds it is back in C, an octave higher.' },
        { at: 16.8, say: 'From above, the climb is a closed circle.' },
        { at: 21.0, say: 'Rising, and arriving where you began: a strange loop.' },
      ],
      camera: [{ at: 2, pos: [0, 0.4, 10.4], look: [0, 0.4, 0], span: 7 }, { at: 13, pos: [3.2, 1.6, 9.6], look: [0, 0.4, 0], span: 7 }, { at: 20, pos: [0.3, 10.6, 0.9], look: [0, 0.4, 0], span: 7 }, { at: 26, pos: [0.2, 10.8, 0.8], look: [0, 0.4, 0], span: 7 }],
      phone: [[0, [0, 0.4, 0], 7.2]],
      shots: [{ at: 0.4, key: 'rising', dur: 4.5, stagger: 0.6, lift: 1.0 }],
    },
    {
      id: 'twist', dur: 22, title: 'Copies with a twist',
      beats: [
        { at: 0.4, say: 'Delay it, mirror it, reverse it, stretch it, or combine.' },
        { at: 6.0, say: 'Each follower is the leader moved by one rule.' },
        { at: 11.4, say: 'Every copy can be undone exactly: nothing of the theme is lost.' },
        { at: 16.8, say: 'Every canon is a copy with a twist.', concept: 'copy with a twist' },
      ],
      camera: [{ at: 3, ...FRONT(10.0, 1.4, 0, 0.7), span: 8.4 }, { at: 22, ...FRONT(9.8, 1.3, 0, 0.7), span: 8.4 }],
      phone: [[0, [0.1, 0.7, 0], 8.0]],
      shots: [{ at: 0.4, key: 'twist', dur: 4, stagger: 0.5, lift: 0.8 }],
    },
    {
      id: 'riddle', dur: 20, title: 'Seek and you will find',
      beats: [
        { at: 0.4, say: 'Bach set some canons down as riddles: one line, and a hint.' },
        { at: 5.6, say: 'Here is a leader, and the ghost of its follower. Find the rule.' },
        { at: 11.4, say: 'Stretched and upside down: Bach named one canon for this pair.' },
        { at: 16.4, say: 'The answer is a rule, not a new tune.' },
      ],
      hold: { at: 9.0, id: 'quaerendo' },
      camera: [{ at: 3, ...FRONT(9.8, 1.2, 0, 0.8), span: 9.2 }, { at: 20, ...FRONT(9.6, 1.1, 0.3, 0.8), span: 9.2 }],
      phone: [[0, [0.2, 1.0, 0], 9.6]],
      shots: [{ at: 0.4, key: 'riddle:---', dur: 4, stagger: 0.5, lift: 0.8 }, { at: 11.0, key: 'riddle:ia-', dur: 2.2, stagger: 0.4, lift: 0.5 }],
    },
    {
      id: 'coda', dur: 22, title: 'Coda',
      beats: [
        { at: 0.4, who: 'Figure', say: 'Shall I begin, and you follow?' },
        { at: 4.6, who: 'Ground', say: 'Then end where I began.' },
        { at: 8.8, who: 'Figure', say: 'Then end where I began.' },
        { at: 13.0, who: 'Ground', say: 'Shall I begin, and you follow?' },
        { at: 17.4, say: 'Next: symbols for and, or and not, obeying rules.' },
      ],
      camera: [{ at: 3, ...FRONT(10.4, 1.2, 0, 0.7), span: 9.8 }, { at: 22, pos: [0, 6.5, 13], look: [0, -1.2, 0], span: 11 }],
      phone: [[0, [0, 0.9, 0], 9.6]],
      shots: [{ at: 0.4, key: 'canon', dur: 3.6, stagger: 0.5, lift: 0.8 }, { at: 18.0, key: 'pool', dur: 3.6, stagger: 0.6, lift: -0.4 }],
    },
  ],
});

export const PLAY = Object.freeze(phoned(RAW));

/** The interactive beat: the learner names the rule that makes the ghost from the leader (ep06-hold.js). */
export const HOLD = Object.freeze({ id: 'quaerendo', start: '---', goal: 'ia-', maxMoves: 12 });

const BUILT = build(PLAY);

/** Each concept with the moment it is explained (the start of the caption that names it). */
export const INDEX = Object.freeze(BUILT.scenes.flatMap((s) => s.beats.filter((b) => b.concept).map((b) => Object.freeze({ concept: b.concept, t: Math.round((s.start + b.at) * 100) / 100, scene: s.id }))));

export const CREDIT = Object.freeze({
  text: 'Canon (music) and Crab canon, Wikipedia, CC BY-SA 4.0',
  href: 'https://en.wikipedia.org/wiki/Canon_(music)',
  note: 'Captions and dialogue are original. The music is Bach\'s (Musical Offering, 1747, public domain), read from examples/geb/scores; every copy, inversion, augmentation and retrograde on screen is computed.',
});

/** The cast (js/cinema/palettes.js, canons): what stands for what, in which material, where, mapped, proved, and where it breaks. */
const C = (stands, anchor, material, scene, idea, thing, proof, breaks) => Object.freeze({ stands, anchor, material, scene, maps: Object.freeze([Object.freeze({ idea, thing })]), proof, breaks });
export const CAST = Object.freeze([
  C('a voice and its delayed copy', 'ripple', 'water', 'canon', 'the follower is the leader, note for note, a fixed time later', 'a ring and the ring behind it keep one shape, a fixed distance apart', 'canons.delay',
    'a ripple fades and widens as it travels; the follower keeps every note and every length exactly'),
  C('inversion', 'mirror', 'glass', 'inversion', 'every interval turned the other way, about one pitch', 'a mirror laid flat shows each point as far below it as the point is above', 'canons.mirror',
    'a mirror makes no sound; the ear hears an inversion as a new tune, not as a reflection'),
  C('augmentation', 'gear', 'brass', 'augment', 'every length doubled, so the tune advances half as fast at the same tempo', 'meshed rims run at one speed while the wheel twice the size turns half as fast', 'canons.gears',
    'gears turn smoothly and can slip; music moves in whole notes and the doubling is exact'),
  C('a crab canon, read backwards', 'piano roll', 'glass', 'pane', 'the retrograde: the same notes from the last to the first', 'a pane painted with the roll and turned round shows it reversed', 'canons.crab',
    'a turned pane also shows the strokes mirrored; music has no mirror writing, only the order of notes reverses'),
  C('the fugue\'s woven voices', 'braid', 'thread', 'fugue', 'one subject entering voice after voice, each moved in time and pitch', 'three strands passing over and under, each set off from the last', 'canons.fugue',
    'a braid repeats one crossing forever; a fugue\'s voices go on freely once the subject has entered'),
]);

/**
 * For the deep dives (ep06-dK.js): the episode's scene `id` with new beats. Its picture, camera and timing stay the
 * episode's own, so its bodies and labels do too; a dive never stops for the episode's interactive beat or its formula.
 */
export function sceneOf(id, beats, extra = {}) {
  const s = RAW.scenes.find((x) => x.id === id);
  if (!s) throw new RangeError(`no scene "${id}"`);
  const { hold, math, ...rest } = s; void hold; void math;
  return Object.freeze({ ...rest, beats, ...extra });
}
export const castOf = (...scenes) => CAST.filter((c) => scenes.includes(c.scene));
