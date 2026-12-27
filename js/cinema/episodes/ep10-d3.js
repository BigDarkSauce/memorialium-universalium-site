/**
 * Episode 10, deep dive 3: "Four voices about to enter" (plan s3.dv15; docs/rebuild/geb-study/02-DIVE-BRIEF.md). It
 * branches from the whole-colony scene and goes back to the Prelude that sets up the Ant Fugue: two ways of hearing a
 * fugue (one voice at a time, or the whole), what makes voices independent yet fitting, how the Prelude ends straight
 * into the fugue, and how the fugue's devices (entries, stretto, fermata, organ point) are built. Every pitch and share
 * on screen is computed (js/core/geb/fugue-cinema.js): the public-domain round Frere Jacques, random valid lines as a
 * control, and an original four-voice exposition. Sets and bodies are its own (ep10-kit.js).
 */
import { build } from '../../core/cinema/timeline.js';
import { solidity } from '../../core/cinema/bodies.js';
import { makeFilm } from '../film.js';
import { glyphPoints } from '../glyphs.js';
import { makeKit, fade, textBody, shotOf } from './ep10-kit.js';
import { rod, phonedPlay } from './ep07-stand.js';
import { ROUND, roundAt, consonance, randomLine, validLine, FUGUE, voiceAt, checkFugue, ENTRY_ORDER, SUBJECT } from '../../core/geb/fugue-cinema.js';

// ---- what the film draws ------------------------------------------------------------------------------------------
export const VOICE = Object.freeze(['#ffd36b', '#7fe0cf', '#ff9a4a', '#8fc8ff']);
const TINT = VOICE.map((h) => [1, 3, 5].map((k) => parseInt(h.slice(k, k + 2), 16) / 255));
/** The rope: four strands wound about one axis; strand k is a helix a quarter turn from the next. */
export const strand = (k, steps = 48) => Array.from({ length: steps + 1 }, (_, i) => { const x = -5 + (10 * i) / steps; const a = x * 2.1 + (k * Math.PI) / 2; return [x, 1.25 + 0.24 * Math.cos(a), 0.24 * Math.sin(a)]; });
export const DOMES = Object.freeze(Array.from({ length: 7 }, (_, k) => [-3.0 + k, -1.25, -0.12]));
/** The round as threads: voice v over the eighths when all four sound, in its own lane or on one staff. */
export const WINDOW = Object.freeze([48, 112]);
/** A step line through pitches (one per unit of time): flat on each note, a short slope to the next (straight tubes). */
export function steps(ps, x0, dx, y) {
  const pts = []; ps.forEach((p, i) => { if (p === null) return; const a = x0 + i * dx; const yy = y(p); if (pts.length && Math.abs(pts.at(-1)[1] - yy) > 1e-9) pts.push([a + dx * 0.18, yy, 0]); else if (!pts.length) pts.push([a, yy, 0]); pts.push([a + dx, yy, 0]); });
  return pts.filter((q, i) => i === 0 || i === pts.length - 1 || !(Math.abs(pts[i - 1][1] - q[1]) < 1e-9 && Math.abs(pts[i + 1][1] - q[1]) < 1e-9));
}
export const roundPath = (v, lane) => steps(Array.from({ length: WINDOW[1] - WINDOW[0] }, (_, i) => roundAt(WINDOW[0] + i, v)), -4.6, 0.144, (p) => (lane ? 2.0 - v * 1.25 : 0.4) + (p - 62) * (lane ? 0.07 : 0.11)).map((q) => [q[0], q[1], (v - 1.5) * 0.08]);
/** The exposition as a braid: each voice's pitch against the beat, from its entry on. */
export const braidPath = (v) => steps(Array.from({ length: FUGUE.length }, (_, t) => voiceAt(v, t)), -4.4, 0.119, (p) => -0.1 + (p - 64) * 0.085).map((q) => [q[0], q[1], (v - 1.5) * 0.1]);
export const STREAM = (k) => { const x0 = -4.5 + k * 3; return Array.from({ length: 13 }, (_, i) => { const u = i / 12; return [x0 * (1 - u) + (k - 1.5) * 0.5 * u, 3.4 - 4.6 * u + 0.4 * Math.sin(u * Math.PI), -2.4 + 2.0 * u]; }); };
export const WORDS = Object.freeze([['stretto', 49, 2.05], ['fermata', 61.5, 2.65], ['organ point', 68.5, -2.05]].map(([text, beat, y]) => Object.freeze({ text, beat, pos: [-4.4 + beat * 0.119, y, 0.2] })));
const POOL = Object.freeze([0, -1.3, 0]);
export const TABLE = Object.freeze({ pos: [0, 1.0, -0.2], size: [5.6, 2.9, 0.2] });
const rowAt = (i) => [0, 2.0 - i * 0.66, 0.05];
const RANDOM = Object.freeze(Array.from({ length: 40 }, (_, s) => [ROUND.eighths, randomLine(s * 3 + 1), randomLine(s * 3 + 2), randomLine(s * 3 + 3)]));
export const SHARES = Object.freeze((() => { const r = RANDOM.map((L) => consonance(L)); return { round: consonance(), mean: r.reduce((a, b) => a + b, 0) / r.length, best: Math.max(...r), all: r }; })());
const pc = (x) => Math.round(100 * x);

// ---- the screenplay ---------------------------------------------------------------------------------------------
const cam = (at, pos, look, span = 9.6) => ({ at, pos, look, span });
// what a phone shows at each caption: [arrives at, look, span] (js/core/cinema/phone.js; ep07-stand.js phonedPlay)
const PHONE = Object.freeze({
  rope: [[0, [-2.28, 1.9, -0.07], 4.5], [6.4, [0, 0.6, 0], 11.6], [22.2, [0, -0.9, 0], 8.4]],
  round: [[0, [0.07, 1.56, 0], 11], [6.6, [0.02, 0.11, 0.02], 11]],
  streams: [[0, [0.05, 2.04, -0.84], 10.8], [6.6, [-0.04, -1.04, -0.4], 10.8], [19.4, [-0.04, -0.16, -0.51], 10.8]],
  braid: [[0, [0.01, 1.27, -0.01], 10.2], [6.6, [0.06, 0.16, 0.06], 10.2], [22.6, [0.31, 0.67, 0], 10.2], [27.8, [0.2, 0.29, 0.01], 10.2]],
});
export const PLAY = Object.freeze(phonedPlay({
  id: 'ep10d3',
  title: 'Four voices about to enter',
  scenes: [
    { id: 'rope', dur: 32, title: 'Two ways of hearing',
      beats: [
        { at: 0.4, say: 'Follow one strand of a rope, and the rope as a whole slips away.' },
        { at: 5.6, say: 'Pull back to see the rope, and the single strand is lost.' },
        { at: 10.8, say: 'A fugue is heard the same two ways: one voice, or the total effect.' },
        { at: 16.2, say: 'Attention flips between the modes by itself; it cannot hold both.' },
        { at: 21.4, say: 'So do these domes: bumps one moment, dents the next.' },
        { at: 26.6, say: 'The flip is in the listener; the music holds both at once.' },
      ],
      camera: [cam(0, [-4.6, 1.5, 2.6], [-3.0, 1.25, 0], 4.0), cam(9, [-1.5, 1.5, 4.2], [-0.5, 1.2, 0], 5.5), cam(16, [0, 0.6, 10.4], [0, 0.1, 0]), cam(32, [0.6, 0.4, 10.0], [0, 0.0, 0])],
      shots: [{ at: 0.4, key: 'rope', dur: 3.2, stagger: 0.5, lift: 0.7 }] },
    { id: 'round', dur: 36, title: 'Independent, yet fitting',
      beats: [
        { at: 0.4, say: 'A round in four voices: each thread is a whole tune on its own.' },
        { at: 5.8, say: 'Alone, each voice is a valid line: it starts and ends at home.' },
        { at: 11.2, say: `Together, ${pc(SHARES.round)} in a hundred sounding pairs are consonant.` },
        { at: 16.6, say: `Four random valid lines manage ${pc(SHARES.mean)} on average, ${pc(SHARES.best)} at best.` },
        { at: 22.0, say: 'Independent, yet every line was chosen to fit the others.' },
        { at: 27.2, say: 'The art is to fit without sounding forced: parts bent a little by context.' },
        { at: 32.0, say: 'Whole or parts? The next dialogue quarrels about exactly this.' },
      ],
      camera: [cam(2, [0, 0.4, 10.6], [0, 0.2, 0], 10.2), cam(20, [0.4, 0.6, 10.2], [0, 0.4, 0], 10.2), cam(36, [-0.3, 0.5, 10.4], [0, 0.4, 0], 10.2)],
      shots: [{ at: 0.4, key: 'round:lanes', dur: 3.4, stagger: 0.5, lift: 0.6 }, { at: 10.6, key: 'round:staff', dur: 2.6, stagger: 0.3, lift: 0.3 }] },
    { id: 'streams', dur: 36, title: 'Prelude, attacca',
      beats: [
        { at: 0.4, say: 'Four streams run into one pool, each keeping its colour.' },
        { at: 5.8, say: 'The prelude ends as a page turns to a picture facing the score.' },
        { at: 11.2, say: 'Each friend looks at it differently: from afar, from close, head tilted.' },
        { at: 16.6, say: 'Its title ends in dots that the next title begins with: no break.' },
        { at: 22.0, say: 'Four friends, four voices; the one reading the score foresees the music.' },
        { at: 27.2, say: 'The book sets a chapter on levels between this prelude and its fugue.' },
        { at: 32.0, say: 'Levels, wholes, parts and flipping views: the fugue picks them all up.' },
      ],
      camera: [cam(2, [0, 2.2, 10.6], [0, 0.6, -0.6], 10.8), cam(16, [0.5, 1.8, 10.2], [0, 0.9, -0.6], 10.8), cam(36, [-0.4, 1.7, 10.4], [0, 0.9, -0.6], 10.8)],
      shots: [{ at: 0.4, key: 'streams', dur: 3.4, stagger: 0.6, lift: 0.8 }, { at: 15.6, key: 'streams:titles', dur: 2.8, stagger: 0.4, lift: 0.4 }] },
    { id: 'braid', dur: 38, title: 'A fugue, braided',
      beats: [
        { at: 0.4, say: 'Each voice enters with the same subject; in the dialogue, the same sentence.' },
        { at: 5.8, say: 'Each speaker changes only the last word: MU, HOLISM, REDUCTIONISM, MU.' },
        { at: 11.2, say: 'The fourth enters an octave below the first: that MU lies lower.' },
        { at: 16.6, say: 'Stretto: entries crowd in before the last one has finished.' },
        { at: 21.8, say: 'Fermata: everything holds, as a word is spelled out slowly.' },
        { at: 27.0, say: 'Organ point: one note held under all the rest, like a long story.' },
        { at: 32.4, say: 'Text keeps the form, entries and return, but cannot sound at once.' },
      ],
      camera: [cam(2, [0, 0.2, 10.6], [0, 0.0, 0], 10.2), cam(20, [0.6, 0.4, 9.8], [0.3, 0.0, 0], 10.2), cam(38, [0.2, 0.3, 10.4], [0, 0.0, 0], 10.2)],
      shots: [{ at: 0.4, key: 'braid', dur: 3.4, stagger: 0.6, lift: 0.7 }] },
  ],
}, PHONE));

// ---- rigor ------------------------------------------------------------------------------------------------------
const P = (says, run, exhaustive = null) => Object.freeze({ says, run, ...(exhaustive ? { exhaustive: Object.freeze(exhaustive) } : {}) });
export const PROOFS = Object.freeze({
  'minds.voices-alone': P('each of the four voices of the round is a valid line alone, and so is every one of 40 random lines built on its rhythm', () => {
    let cases = 0;
    for (let v = 0; v < 4; v += 1) { cases += 1; const line = Array.from({ length: 64 }, (_, s) => roundAt(v * 16 + s, v)); if (!validLine(line)) return { ok: false, cases, fault: `voice ${v}` }; }
    for (const L of RANDOM) { cases += 1; if (!validLine(L[1]) || !validLine(L[2]) || !validLine(L[3])) return { ok: false, cases, fault: 'a random line is not valid' }; }
    return { ok: true, cases };
  }),
  'minds.round-fits': P('the round is consonant in more sounding pairs than every one of 40 sets of random valid lines with the same rhythm', () => {
    const r = SHARES.round; let cases = 0;
    for (const x of SHARES.all) { cases += 1; if (!(x < r)) return { ok: false, cases, fault: `random ${x.toFixed(2)} >= round ${r.toFixed(2)}` }; }
    return { ok: r > 0.85, cases };
  }),
  'minds.entries': P('the four entries come in order, each restating the same sentence with a new last word; the fourth repeats the first, an octave lower', () => {
    let cases = 0;
    for (const [i, e] of ENTRY_ORDER.entries()) {
      cases += 1; if (e.voice !== i + 1) return { ok: false, cases, fault: 'order' };
      if (i === 3 && !(e.word === ENTRY_ORDER[0].word && e.octave === -1)) return { ok: false, cases, fault: 'fourth entry' };
      if (i > 0 && i < 3 && ENTRY_ORDER.slice(0, i).some((x) => x.word === e.word)) return { ok: false, cases, fault: 'a word repeats too early' };
    }
    const fourth = FUGUE.entries[3]; if (fourth.base !== FUGUE.entries[0].base - 12) return { ok: false, cases, fault: 'music' };
    return { ok: true, cases };
  }, { cases: 4, domain: 'the four entries of the fugue, in order' }),
  'minds.fugue-devices': P('every entry and stretto entry states the subject, entries come in order with the fourth an octave below, the stretto overlaps, the fermata holds every voice and the organ point never moves', () => {
    const { faults, cases } = checkFugue(); return faults.length ? { ok: false, cases, fault: faults[0] } : { ok: true, cases };
  }),
});

/** Anchors of this dive's own pictures (concrete nouns of js/core/cinema/lexicon.js). */
export const ANCHORS = Object.freeze({ domain: 'Cords', anchors: Object.freeze([
  Object.freeze({ noun: 'rope', shares: 'strands that each run its full length, wound into one' }),
  Object.freeze({ noun: 'braid', shares: 'threads that cross one another in a fixed order' }),
]) });
// ---- cast --------------------------------------------------------------------------------------------------------
const C = (stands, anchor, material, sc, idea, thing, proof, breaks) => Object.freeze({ stands, anchor, material, scene: sc, maps: Object.freeze([Object.freeze({ idea, thing })]), proof, breaks });
export const CAST = Object.freeze([
  C('one voice of a fugue, whole on its own', 'rope', 'thread', 'rope', 'each voice is a complete line, and the ear follows one or hears all', 'each strand runs the rope\'s full length, and the rope is all of them wound',
    'minds.voices-alone', 'a rope is still and its strands alike; voices are sound, entering in turn'),
  C('voices that fit without forcing', 'beehive', 'wax', 'round', 'independent lines chosen so that together they sound consonant', 'thousands of separate errands that add up to one warm comb',
    'minds.round-fits', 'bees do not listen to each other; the round was composed to fit'),
  C('four voices entering one piece', 'current', 'water', 'streams', 'four voices run into one piece, each keeping its identity', 'four currents flow into one pool, each carrying its own colour',
    'minds.entries', 'real water would mix at once; fugue voices stay distinct to the end'),
  C('the subject passed from voice to voice', 'braid', 'thread', 'braid', 'the same subject restated by each voice in turn, overlapped in the stretto', 'four threads braided, each crossing the others in turn',
    'minds.fugue-devices', 'a braid records only order; a fugue sounds all its voices at once'),
]);

// ---- the film ------------------------------------------------------------------------------------------------------
const BUILT = build(PLAY);
export const INDEX = Object.freeze(BUILT.scenes.flatMap((s) => s.beats.filter((b) => b.concept).map((b) => Object.freeze({ concept: b.concept, t: Math.round((s.start + b.at) * 100) / 100, scene: s.id }))));
export const CREDIT = Object.freeze({
  text: 'Fugue; Frère Jacques (public domain), Wikipedia, CC BY-SA 4.0',
  href: 'https://en.wikipedia.org/wiki/Fugue',
  note: 'A deep dive of episode 10. Captions are original; the round, the random lines and the exposition are computed (js/core/geb/fugue-cinema.js).',
});

export function makeEpisode({ glyph = glyphPoints, n = 12000 } = {}) {
  const K = makeKit({ glyph, n });
  const F = K.sets({
    rope(p) {
      for (let k = 0; k < 4; k += 1) p.path(650, strand(k, 96), 'thread', { tone: TINT[k], k: 1.1, body: 1, thick: 0.05 });
      p.rect(1600, [0, -1.25, -0.32], [7.6, 1.5], 'gold', { body: 2, k: 0.7 });
      DOMES.forEach((c) => p.ball(90, c, 0.3, 'brass', { body: 3 }));
    },
    round(p, key) {
      const lanes = key.endsWith('lanes');
      for (let v = 0; v < 4; v += 1) p.path(700, roundPath(v, lanes), 'thread', { tone: TINT[v], k: 1.1, body: 1, thick: 0.04 });
      p.rect(2200, [0, lanes ? 0.1 : 0.4, -0.5], [10.0, lanes ? 5.4 : 2.6], 'wax', { body: 2, k: 0.55 });
    },
    streams(p, key) {
      const titles = key.endsWith('titles');
      if (!titles) for (let k = 0; k < 4; k += 1) p.path(900, STREAM(k), 'water', { tone: TINT[k], k: 1.0, thick: 0.12 });
      for (let k = 0; k < 4; k += 1) p.disc(420, [POOL[0] + (k - 1.5) * 1.0, POOL[1] + 0.03, POOL[2] + 0.4], 0.75, 'water', { tone: TINT[k], plane: 'xz', body: 1, k: 0.8 });
      if (titles) {
        p.text('Prelude . . .', [-2.1, 3.35, 0], 0.52, 'gold', { body: 2, per: 110 });
        p.text('. . . Ant Fugue', [2.55, 3.35, 0], 0.52, 'gold', { body: 2, per: 110 });
        p.rect(1500, TABLE.pos, TABLE.size, 'stone', { body: 3, k: 0.5 });
        ENTRY_ORDER.forEach((e, i) => p.text(`${e.voice}  ${e.word}`, rowAt(i), 0.42, 'chalk', { body: 2, per: 70, tone: TINT[i] }));
      }
    },
    braid(p) {
      for (let v = 0; v < 4; v += 1) p.path(900, braidPath(v), 'thread', { tone: TINT[v], k: 1.15, body: 1, thick: 0.05 });
      WORDS.forEach((w) => p.text(w.text, w.pos, 0.34, 'gold', { body: 2, per: 80 }));
    },
  });

  const L = (out, id, text, at, o = {}) => out.push({ id, text, at, tone: 'sand', size: 'sm', alpha: 1, ...o });
  function labelsAt(scene, local) {
    const out = []; const end = (a, b) => fade(local, a, b, scene.dur - 0.8, scene.dur);
    if (scene.id === 'rope') {
      L(out, 'one', 'one strand: a whole line', [-3.0, 1.95, 0.2], { tone: 'thread', alpha: fade(local, 3.6, 4.4, 9.4, 10.2) });
      const bump = Math.floor((local - 21.4) / 2.6) % 2 === 0;
      L(out, 'dome', local < 21.4 ? 'bump or dent?' : bump ? 'bumps' : 'dents', [0, -2.35, 0.3], { tone: 'gold', size: 'md', alpha: end(17.0, 17.8) });
    }
    if (scene.id === 'round') {
      const staff = local >= 10.6;
      for (let v = 0; v < 4; v += 1) L(out, `v${v}`, `voice ${v + 1}: valid alone`, [-5.0, 2.45 - v * 1.25, 0.2], { tone: 'light', size: 'xs', alpha: fade(local, 5.8, 6.6, 9.8, 10.6) });
      L(out, 'cons', `together: ${pc(SHARES.round)}% consonant`, [0, 1.75, 0.2], { tone: 'gold', size: 'md', alpha: staff ? end(12.0, 12.8) : 0 });
      L(out, 'rand', `random lines: ${pc(SHARES.mean)}% mean, ${pc(SHARES.best)}% best (40 trials)`, [0, -1.0, 0.2], { tone: 'ember', alpha: end(17.0, 17.8) });
    }
    if (scene.id === 'streams') {
      L(out, 'pool', 'one piece, four colours', [0, -0.6, 1.6], { tone: 'light', alpha: fade(local, 3.0, 3.8, 14.8, 15.6) });
      L(out, 'oct', 'voice 4: an octave lower', [0, TABLE.pos[1] - TABLE.size[1] / 2 - 0.35, 0.3], { tone: 'light', size: 'xs', alpha: end(19.0, 19.8) });
    }
    if (scene.id === 'braid') {
      FUGUE.entries.forEach((e, i) => { const p = voiceAt(e.voice, e.at); L(out, `e${i}`, `${i + 1}: ${e.says}`, [-4.4 + e.at * 0.119 + 0.2, -0.1 + (p - 64) * 0.085 + (i === 2 ? 0.3 : 0.4), 0.3], { tone: 'light', size: 'xs', alpha: fade(local, 3.8 + i * 1.6, 4.6 + i * 1.6, 15.8, 16.6) }); });
      L(out, 'sub', `subject: ${SUBJECT.length} beats, the same in every entry`, [-1.0, -2.6, 0.3], { tone: 'gold', alpha: fade(local, 6.0, 6.8, 15.8, 16.6) });
    }
    return out;
  }

  function bodiesAt(scene, local, t) {
    const out = []; const sid = scene.id;
    if (sid === 'rope') {
      const s = solidity(local, 3.8, scene.dur + 0.05);
      for (let k = 0; k < 4; k += 1) out.push({ id: `strand${k}`, kind: 'tubes', material: 'thread', channel: 1, solid: s, paths: [strand(k, 96)], thick: 0.085, tint: VOICE[k] });
      // the rope rests on two thin stands, a saddle bar under its last turns and a post down to the floor
      [-1, 1].forEach((sd, j) => { const x0 = sd * 2.6; const x1 = sd * 5.0; const px = sd * 4.4; const y = 1.25 - 0.24 - 0.085 - 0.04;
        out.push({ id: `rope-stand${j}-saddle`, kind: 'bar', material: 'iron', channel: 1, solid: s, a: [x0, y, 0], b: [x1, y, 0], thick: 0.03 },
          rod(`rope-stand${j}-post`, [px, y - 0.03, 0], {}, { channel: 1, solid: s, thick: 0.025 })); });
      out.push({ id: 'panel', kind: 'slab', material: 'gold', channel: 2, solid: s * 0.92, pos: [0, -1.25, -0.42], size: [7.6, 1.5, 0.16] });
      const sunk = local > 21.4 && Math.floor((local - 21.4) / 2.6) % 2 === 1; const z = sunk ? -0.6 : -0.12;
      out.push({ id: 'domes', kind: 'spheres', material: 'brass', channel: 3, solid: s, points: DOMES.map((c) => [c[0], c[1], z]), radius: 0.3 });
      if (sunk) DOMES.forEach((c, k) => out.push({ id: `hollow${k}`, kind: 'disc', material: 'stone', channel: 2, solid: s, pos: [c[0], c[1], -0.33], radius: 0.27, thick: 0.02 }));
    }
    if (sid === 'round') {
      const staff = local >= 10.6; const s = staff ? solidity(local, 13.2, scene.dur + 0.05) : solidity(local, 3.8, 10.65);
      for (let v = 0; v < 4; v += 1) out.push({ id: `v${v}${staff ? 's' : 'l'}`, kind: 'tubes', material: 'thread', channel: 1, solid: s, paths: [roundPath(v, !staff)], thick: 0.045, straight: true, tint: VOICE[v], float: 'a graph of each voice\'s pitch against time, drawn in front of its board' });
      const bs = solidity(local, 3.8, scene.dur + 0.05) * 0.9; const by = staff ? 0.4 - 1.3 : 0.1 - 2.7;
      out.push({ id: 'board', kind: 'slab', material: 'wax', channel: 2, solid: bs, pos: [0, staff ? 0.4 : 0.1, -0.62], size: [10.0, staff ? 2.6 : 5.4, 0.12] });
      if (by > -1.85) [-1, 1].forEach((sd, j) => out.push(rod(`board-leg${j}`, [sd * 3.4, by + 0.004, -0.62], {}, { channel: 2, solid: bs, thick: 0.025 })));
    }
    if (sid === 'streams') {
      out.push({ id: 'pool', kind: 'water', material: 'water', channel: 1, solid: solidity(local, 3.6, scene.dur + 0.05), pos: [POOL[0], POOL[1], POOL[2] + 0.4], radius: 2.6, ripple: [0, 0.2, t - local + 2.0, 0.5] });
      const s = solidity(local, 18.8, scene.dur + 0.05);
      out.push(textBody('t-pre', 'Prelude . . .', [-2.1, 3.35, 0], 0.52, 'gold', 2, s), textBody('t-ant', '. . . Ant Fugue', [2.55, 3.35, 0], 0.52, 'gold', 2, s));
      out.push({ id: 'tablet', kind: 'slab', material: 'stone', channel: 3, solid: s, pos: TABLE.pos, size: TABLE.size });
      [-1, 1].forEach((sd, j) => out.push(rod(`tablet-leg${j}`, [sd * TABLE.size[0] * 0.34, TABLE.pos[1] - TABLE.size[1] * 0.3, TABLE.pos[2] - TABLE.size[2] / 2 - 0.026], {}, { channel: 3, solid: s, thick: 0.022 })));
      ENTRY_ORDER.forEach((e, i) => out.push({ ...textBody(`t-e${i}`, `${e.voice}  ${e.word}`, [rowAt(i)[0], rowAt(i)[1], 0.16], 0.42, 'chalk', 2, s), tint: VOICE[i] }));
    }
    if (sid === 'braid') {
      const s = solidity(local, 3.8, scene.dur + 0.05);
      for (let v = 0; v < 4; v += 1) out.push({ id: `b${v}`, kind: 'tubes', material: 'thread', channel: 1, solid: s, paths: [braidPath(v)], thick: 0.05, straight: true, tint: VOICE[v], float: 'a graph of each voice\'s pitch against the beat' });
      WORDS.forEach((w, i) => out.push(textBody(`w${i}`, w.text, w.pos, 0.34, 'gold', 2, s * fade(local, [16.6, 21.8, 27.0][i], [17.4, 22.6, 27.8][i]))));
      const marks = [[FUGUE.stretto[0].at, FUGUE.stretto[3].at + SUBJECT.length], [FUGUE.fermata.at, FUGUE.fermata.at + FUGUE.fermata.len], [FUGUE.organ.from, FUGUE.organ.to]];
      marks.forEach(([a, b], i) => { const y = WORDS[i].pos[1] + (i === 2 ? 0.36 : -0.34); out.push({ id: `m${i}`, kind: 'bar', material: 'gold', channel: 2, solid: s * fade(local, [16.6, 21.8, 27.0][i], [17.4, 22.6, 27.8][i]), a: [-4.4 + a * 0.119, y, 0.2], b: [-4.4 + b * 0.119, y, 0.2], thick: 0.03, float: 'a mark on the graph: the beats a device spans' }); });
    }
    return out;
  }

  return makeFilm({ play: PLAY, forms: F, labelsAt, bodiesAt, credit: CREDIT, index: INDEX });
}
export { shotOf };
