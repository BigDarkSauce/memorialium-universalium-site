/**
 * Episode 6 of the GEB cinema, "Canons and fugues": the screenplay (ep06-play.js) and its formations (ep06-forms.js)
 * made into a pure function of time by js/cinema/film.js, with labels and solid bodies by time, and the interactive hold
 * (the riddle canon, ep06-hold.js). Every note body is placed by the laws of ep06-rigor.js, the same the proofs check.
 *
 * Bodies (docs/rebuild/cinema/02-MATTER.md): channel 1 the pool (water; it ripples as each note of the follower lands),
 * 2 the apparatus (a glass mirror laid flat, two brass gears with iron cursors, a glass pane that turns, the meetings of
 * the crab canon's violins as brass and iron rods, three strands of brass, thread and leaf, a brass helix of keys, an iron
 * playhead), 3 the notes (brass bars for the leader, glass for a follower; beads for the long crab canon; gold keys).
 *
 *   makeEpisode({ glyph?, n? }) -> { play, ep, frameAt(t), holdFrame(s, prev, mix, time), index, holds, hold, credit, forms }
 */
import { span } from '../../core/cinema/timeline.js';
import { solidity } from '../../core/cinema/bodies.js';
import { canon } from '../../core/geb/index.js';
import { glyphPoints } from '../glyphs.js';
import { makeFilm } from '../film.js';
import { drift } from '../camera.js';
import { PLAY, INDEX, CREDIT, HOLD } from './ep06-play.js';
import { createForms, POOL_Y, STRAND_MATERIALS } from './ep06-forms.js';
import {
  THEME, LINE, FRAGMENT, LAYOUTS, DELAY, OCTAVE, ABOUT, GEARS, noteBar, beatX, pitchY, sounding, paneTurn, gearState, noteAt,
  meetings, meetingRod, tally, risingKeys, helixAt, KEY_NAMES, RISING, RIDDLE, chordAt, MIDDLE,
} from './ep06-rigor.js';
import { describe } from './ep06-hold.js';
import { rod, legs } from './ep05-legs.js';

const fade = (local, a, b, c = Infinity, d = Infinity) => span(local, a, b) * (1 - span(local, c, d));
// the phone frames the leader and the ghost the learner's rule makes
const HOLD_CAMERA = Object.freeze({ pos: [1.3, 1.3, 10.8], look: [1.3, 0.6, 0], fov: 42, span: 10.4, phone: Object.freeze({ look: [0.2, 1.0, 0], span: 9.6 }) });
// The notes, strands, helix and meetings are a diagram (time across, pitch up) drawn in the air over the pool; the glass,
// the gears and the mirrors stand on thin iron rods to the floor of the scene. Cursors run just in front of the roll.
const ROLL = 'a diagram: a piano roll, each note drawn at its time and pitch over the pool';
const DRAWN = 'a diagram drawn in the air: where the voices meet, weave or climb';
const CURSOR_Z = 0.1; const PANE_FACE = 0.1;

/** A dive (ep0Nd*.js) passes its own play, index and credit; its scenes reuse this film's scenes by id. */
export function makeEpisode({ glyph = glyphPoints, n = 12000, play = PLAY, index = INDEX, credit = CREDIT } = {}) {
  const F = createForms({ glyph, n });
  const FOLLOWER = canon.follow(THEME, { delay: DELAY, transpose: OCTAVE });
  const INVERTED = canon.invert(THEME, ABOUT);
  const AUGMENTED = canon.augment(FRAGMENT, 2);
  const RETRO = canon.retrograde(LINE);
  const MEET = meetings(LINE, RETRO);
  const CANON_TEMPO = 3; const CANON_START = 6;
  const AUG_TEMPO = 1.6; const AUG_START = 5.0;
  const CRAB_START = 5.4; const CRAB_TEMPO = 72 / 14;
  const TURN = [5.6, 10.4];

  const shotsUpTo = (scene, local) => scene.shots.filter((s) => s.at <= local);
  /** Solid once the current shot has settled; gone before the next shot moves its grains, or the scene ends. */
  function shotSolid(scene, local) {
    const cur = shotsUpTo(scene, local).at(-1); if (!cur) return 0;
    const moving = scene.shots.filter((s) => s.at > cur.at && s.dur > 0);
    const appear = cur.dur > 0 ? cur.at + cur.dur : (shotsUpTo(scene, local).filter((s) => s.dur > 0).at(-1)?.at ?? 0) + 4;
    return solidity(local, appear, Math.min(moving[0] ? moving[0].at + 0.05 : Infinity, scene.dur + 0.05));
  }
  const bars = (prefix, line, L, material, solid, map = (p) => p, thick = 0.07) => sounding(line).map((x, k) => {
    const { a, b } = noteBar(x, L); return { id: `${prefix}${k}`, kind: 'bar', material, channel: 3, solid, a: map(a), b: map(b), thick, float: ROLL };
  });
  const beads = (id, line, L, material, solid) => {
    const pts = [];
    for (const x of sounding(line)) { const { a, b } = noteBar(x, L); const m = Math.max(1, Math.round((b[0] - a[0]) / 0.06)); for (let j = 0; j <= m; j += 1) pts.push([a[0] + ((b[0] - a[0]) * j) / m, a[1], a[2]]); }
    return { id, kind: 'spheres', material, channel: 3, solid, radius: 0.036, points: pts, float: ROLL };
  };
  const playhead = (id, x, y0, y1, solid) => ({ id, kind: 'bar', material: 'iron', channel: 2, solid, a: [x, y0, CURSOR_Z], b: [x, y1, CURSOR_Z], thick: 0.022, float: 'a diagram: the cursor marking the beat on the roll' });
  /** A gear turns on a thin iron post just behind it, down to the floor. */
  const gearPost = (id, g, solid) => rod(`${id}-post`, [g.c[0], g.c[1], g.c[2] - 0.13 - 0.027], { solid });
  const water = () => ({ id: 'pool', kind: 'water', material: 'water', channel: 1, solid: 1, pos: [0, POOL_Y, -1.5], radius: 26 });

  function bodiesAt(scene, local, t) {
    const pool = water(); const out = [pool];
    const s = shotSolid(scene, local);
    switch (scene.id) {
      case 'voice': out.push(...bars('t', THEME, LAYOUTS.theme, 'brass', s)); break;
      case 'coda': if (local < 18) out.push(...bars('t', THEME, LAYOUTS.canon, 'brass', s), ...bars('f', FOLLOWER, LAYOUTS.canon, 'glass', s)); break;
      case 'canon': {
        out.push(...bars('t', THEME, LAYOUTS.canon, 'brass', s), ...bars('f', FOLLOWER, LAYOUTS.canon, 'glass', s));
        const beat = Math.max(0, (local - CANON_START) * CANON_TEMPO);
        out.push(playhead('head', beatX(Math.min(beat, DELAY + 34), LAYOUTS.canon) - 0.2 * (beat <= 0 ? 1 : 0), -1.4, 3.0, s));
        // each note the follower sounds lands in the pool below it, a ring behind the leader's
        const fol = sounding(FOLLOWER).filter((x) => x.at <= beat).at(-1);
        if (fol) pool.ripple = [beatX(fol.at, LAYOUTS.canon) + 0.2, 1.2, t - local + CANON_START + fol.at / CANON_TEMPO, 2.6];
        break;
      }
      case 'inversion': {
        const L = LAYOUTS.mirror;
        out.push(...bars('t', THEME, L, 'brass', s), ...bars('f', INVERTED, L, 'glass', s));
        out.push({ id: 'mirror', kind: 'slab', material: 'glass', channel: 2, solid: s, pos: [0, F.mirrorHeight(), 0], size: [9.6, 0.03, 2.0] });
        // four thin rods at its corners, clear of the notes in the middle
        for (const [i, x] of [-4.6, 4.6].entries()) for (const [j, z] of [-0.9, 0.9].entries()) out.push(rod(`mirror-leg${i}${j}`, [x, F.mirrorHeight() - 0.015, z], { solid: s }));
        break;
      }
      case 'augment': {
        out.push(...bars('t', FRAGMENT, LAYOUTS.lead, 'brass', s), ...bars('f', AUGMENTED, LAYOUTS.aug, 'glass', s));
        const beat = Math.min(20, Math.max(0, (local - AUG_START) * AUG_TEMPO)); const g = gearState(beat); const gl = gearState(Math.min(beat, 10));
        out.push({ id: 'gear-s', kind: 'gear', material: 'brass', channel: 2, solid: s, pos: GEARS.small.c, radius: GEARS.small.r, teeth: GEARS.small.teeth, thick: 0.26, angle: g.small - 0.45 * (2 * Math.PI / GEARS.small.teeth) });
        out.push({ id: 'gear-b', kind: 'gear', material: 'brass', channel: 2, solid: s, pos: GEARS.big.c, radius: GEARS.big.r, teeth: GEARS.big.teeth, thick: 0.26, angle: g.big + Math.PI - 0.95 * (2 * Math.PI / GEARS.big.teeth) });
        out.push(gearPost('gear-s', GEARS.small, s), gearPost('gear-b', GEARS.big, s));
        out.push(playhead('cur-l', gl.leadX, LAYOUTS.lead.y0 - 0.7, LAYOUTS.lead.y0 + 0.7, s), playhead('cur-a', g.augX, LAYOUTS.aug.y0 - 0.7, LAYOUTS.aug.y0 + 0.7, s));
        break;
      }
      case 'pane': {
        const L = LAYOUTS.pane; const cx = beatX(canon.totalBeats(THEME) / 2, L);
        const th = Math.PI * span(local, TURN[0], TURN[1]); const turn = (p) => paneTurn(p, cx, th);
        // the notes are painted on the face of the pane that looks at the viewer: on its front at the start and, once it has
        // turned, on the face now in front (the paint stays on the glass as it turns, so the notes never sink behind it)
        const onFace = (p) => turn([p[0], p[1], p[2] + PANE_FACE * Math.cos(th)]);
        const solid = solidity(local, 4.4, scene.dur + 0.05);
        out.push(...bars('t', THEME, L, 'brass', solid, onFace));
        out.push({ id: 'pane', kind: 'slab', material: 'glass', channel: 2, solid, pos: [cx, F.PANE.c[1], 0], size: F.PANE.size, rot: [0, th, 0] });
        // two thin rods under its lower edge, turning with it
        const foot = F.PANE.c[1] - F.PANE.size[1] / 2;
        [-0.36, 0.36].forEach((f, k) => out.push(rod(`pane-leg${'LR'[k]}`, turn([cx + f * F.PANE.size[0], foot, 0]), { solid })));
        break;
      }
      case 'crab': {
        out.push(beads('v1', LINE, LAYOUTS.crab1, 'brass', s), beads('v2', RETRO, LAYOUTS.crab2, 'glass', s));
        const beat = Math.min(72, Math.max(0, (local - CRAB_START) * CRAB_TEMPO));
        out.push(playhead('head', beatX(beat, LAYOUTS.crab1) - (beat <= 0 ? 0.15 : 0), -1.6, 3.1, s));
        break;
      }
      case 'fold':
      case 'harmony': {
        const sh = scene.id === 'fold' ? solidity(local, -2, scene.dur + 0.05) : solidity(local, 3.2, scene.dur + 0.05);
        out.push(beads('v1', LINE, LAYOUTS.crab1, 'brass', sh), beads('v2', RETRO, LAYOUTS.crab2, 'glass', sh));
        const grow = scene.id === 'fold' ? 1 : span(local, 5.6, 9.6);
        const rods = (ok) => MEET.filter((m) => m.consonant === ok).map(meetingRod).map(([a, b]) => [a, [a[0], a[1] + (b[1] - a[1]) * Math.max(0.02, grow), 0]]);
        out.push({ id: 'meet-yes', kind: 'tubes', material: 'brass', channel: 2, solid: sh, paths: rods(true), thick: 0.014, straight: true, float: DRAWN });
        out.push({ id: 'meet-no', kind: 'tubes', material: 'iron', channel: 2, solid: sh, paths: rods(false), thick: 0.01, straight: true, float: DRAWN });
        if (scene.id === 'fold') {
          const fm = { id: 'fold-mirror', kind: 'slab', material: 'glass', channel: 2, solid: solidity(local, 3.0, scene.dur + 0.05), pos: [beatX(MIDDLE, LAYOUTS.crab1), 0.7, 0], size: [0.04, 3.9, 1.6] };
          // two thin rods under the upright mirror, at its front and back edges, clear of the beads
          out.push(fm, ...[-0.7, 0.7].map((z, k) => rod(`fold-mirror-leg${'FB'[k]}`, [fm.pos[0], fm.pos[1] - fm.size[1] / 2, z], { solid: fm.solid })));
        }
        break;
      }
      case 'fugue': F.strands().forEach((p, k) => out.push({ id: `strand${k}`, kind: 'tubes', material: STRAND_MATERIALS[k], channel: 2, solid: s, paths: [p], thick: 0.05, float: DRAWN })); break;
      case 'rising': {
        const steps = 240; const path = Array.from({ length: steps + 1 }, (_, j) => helixAt((12 * j) / steps));
        out.push({ id: 'helix', kind: 'band', material: 'brass', channel: 2, solid: s, path, width: 0.24, twist: 0, closed: false, float: DRAWN });
        out.push({ id: 'keys', kind: 'spheres', material: 'gold', channel: 3, solid: s, radius: 0.17, points: risingKeys().map(helixAt), float: DRAWN });
        break;
      }
      case 'twist': {
        out.push(...bars('t', FRAGMENT, F.TWIST.leader, 'brass', s, undefined, 0.05));
        F.TWIST.copies.forEach((c, k) => out.push(...bars(`c${k}-`, c.line, c.L, 'glass', s, undefined, 0.05)));
        break;
      }
      case 'riddle': out.push(...bars('t', RIDDLE.leader, LAYOUTS.riddle, 'brass', solidity(local, 4.4, scene.dur + 0.05))); break;
      default: break;
    }
    return out;
  }

  function labelsAt(scene, local) {
    const out = [];
    const L = (id, text, at, o = {}) => out.push({ id, text, at, tone: 'light', size: 'sm', alpha: 1, ...o });
    const end = (a, b) => fade(local, a, b, scene.dur - 0.8, scene.dur);
    const a = end(4.6, 5.6);
    if (scene.id === 'voice') {
      L('time', 'time →', [beatX(28, LAYOUTS.theme), pitchY(53, LAYOUTS.theme), 0], { alpha: end(7, 8), tone: 'dim' });
      L('high', 'higher', [beatX(6, LAYOUTS.theme), pitchY(71, LAYOUTS.theme), 0], { alpha: end(7.5, 8.5), tone: 'dim' });
    }
    if (scene.id === 'canon') {
      L('lead', 'leader', [beatX(2, LAYOUTS.canon), pitchY(71, LAYOUTS.canon), 0], { alpha: a, tone: 'gold' });
      L('fol', 'follower, 2 bars on', [beatX(DELAY + 6, LAYOUTS.canon), pitchY(40.5, LAYOUTS.canon), 0], { alpha: end(7, 8) });
    }
    if (scene.id === 'inversion') {
      const M = LAYOUTS.mirror;
      L('down', 'down', [beatX(10.5, M), pitchY(64, M) + 0.25, 0], { alpha: end(6, 7), tone: 'gold' });
      L('up', 'up', [beatX(10.5, M), pitchY(2 * ABOUT - 64, M) - 0.25, 0], { alpha: end(6.6, 7.6) });
    }
    if (scene.id === 'augment') {
      L('gs', 'leader', [GEARS.small.c[0] - 1.2, GEARS.small.c[1] + 0.2, 0], { alpha: a, tone: 'gold' });
      L('gb', 'follower', [GEARS.big.c[0] + 1.75, GEARS.big.c[1] + 0.2, 0], { alpha: a });
      const beat = Math.min(20, Math.max(0, (local - AUG_START) * AUG_TEMPO));
      const now = noteAt(AUGMENTED, Math.min(beat, 19.99)); const was = noteAt(FRAGMENT, Math.min(beat / 2, 9.99));
      if (now && was) L('same', 'half the pace', [beatX(beat, LAYOUTS.aug), LAYOUTS.aug.y0 + 0.85, 0], { alpha: end(AUG_START + 1, AUG_START + 2), size: 'xs' });
    }
    if (scene.id === 'pane') {
      L('first', 'first note', [beatX(1, LAYOUTS.pane), pitchY(57, LAYOUTS.pane), 0], { alpha: fade(local, 4.6, 5.4, TURN[0], TURN[0] + 0.6), tone: 'gold' });
      L('last', 'last note, now first', [beatX(3, LAYOUTS.pane), pitchY(57.5, LAYOUTS.pane), 0], { alpha: end(TURN[1] + 0.3, TURN[1] + 1.2), tone: 'gold' });
    }
    if (scene.id === 'fold') {
      // the chords are named above the violins' names, so on a phone the two never touch
      for (const [k, t] of [[0, 12.125], [1, 2 * MIDDLE - 12.125]]) L(`pair${k}`, `beat ${Math.round(t)}: ${chordAt(t) ?? '–'} semitones`, [beatX(t, LAYOUTS.crab1), 3.8, 0], { size: 'xs', tone: 'gold', alpha: end(6.2 + k * 0.6, 6.8 + k * 0.6) });
      L('mid', 'the middle, beat 36', [beatX(MIDDLE, LAYOUTS.crab1), -1.75, 0], { size: 'xs', alpha: end(3.4, 4.0) });
    }
    if (scene.id === 'crab' || scene.id === 'harmony' || scene.id === 'fold') {
      L('v1', 'violin 1 →', [beatX(6, LAYOUTS.crab1), pitchY(79, LAYOUTS.crab1), 0], { alpha: a, tone: 'gold' });
      L('v2', '← violin 2', [beatX(64, LAYOUTS.crab2), pitchY(52, LAYOUTS.crab2), 0], { alpha: a });
      if (scene.id === 'crab') L('mid', 'they cross', [beatX(36, LAYOUTS.crab1), 0.72, 0], { alpha: end(11.2, 12), size: 'xs' });
      else { const tl = tally(MEET); L('n', `${tl.consonant} of ${tl.all} consonant`, [0, 0.7, 0.3], { alpha: end(10.4, 11.2), size: 'xs', tone: 'gold' }); }
    }
    if (scene.id === 'fugue') {
      const ent = ['subject', 'answer, a fifth up', 'subject, an octave down'];
      const at = [[0, 70.5], [8, 77.5], [16, 45]];
      ent.forEach((txt, k) => L(`e${k}`, txt, [beatX(at[k][0], LAYOUTS.fugue) + 1.0, pitchY(at[k][1], LAYOUTS.fugue), 0], { alpha: end(5.6 + k * 0.9, 6.4 + k * 0.9), tone: ['gold', 'thread', 'light'][k] }));
      L('cs', 'countersubject', [beatX(27, LAYOUTS.fugue), pitchY(70, LAYOUTS.fugue), 0], { alpha: end(7.2, 8.0), tone: 'gold', size: 'xs' });
    }
    if (scene.id === 'rising') {
      // A# sits a little higher than the rest, so on a phone it never covers G# in front of it
      risingKeys().forEach((st, k) => { const p = helixAt(st); L(`k${k}`, `${KEY_NAMES[st % 12]}${k === RISING.rounds ? ' again' : ''}`, [p[0] * 1.22 + (k === RISING.rounds ? 0.6 : 0), p[1] + 0.3 + (k === 5 ? 0.25 : 0), p[2] * 1.22], { alpha: end(6.0 + k * 0.6, 6.6 + k * 0.6), tone: k === 0 || k === RISING.rounds ? 'gold' : 'light' }); });
    }
    if (scene.id === 'twist') {
      L('lead', 'leader', [F.TWIST.leader.x0 - 0.7, F.TWIST.leader.y0, 0], { alpha: a, tone: 'gold' });
      F.TWIST.copies.forEach((c, k) => L(`c${k}`, c.name, [c.L.x0 + (canon.totalBeats(c.line) * c.L.dx) / 2, c.L.y0 - 0.55, 0], { alpha: end(5.6 + k * 0.4, 6.4 + k * 0.4), size: 'xs' }));
    }
    if (scene.id === 'riddle') {
      L('lead', 'leader', [LAYOUTS.riddle.x0 - 0.2, LAYOUTS.riddle.y0 + 0.75, 0], { alpha: a, tone: 'gold' });
      L('ghost', 'the follower to find', [0.6, 0.55, 0], { alpha: fade(local, 5.6, 6.4, 11.0, 11.6), tone: 'dim' });
      L('found', describe(HOLD.goal), [0.6, 0.55, 0], { alpha: end(12.0, 12.8), tone: 'gold' });
    }
    return out;
  }

  const film = makeFilm({ play, forms: F, labelsAt, bodiesAt, credit, index });

  /** A frame of the hold: the learner's last rule flowing into the new one (time is real time). */
  function holdFrame(s, prev, mix, time) {
    const key = (x) => `riddle:${x}`;
    return {
      from: F.get(key(prev)), to: F.get(key(s)), fromKey: key(prev), toKey: key(s),
      mix, lift: 0.6, stagger: 0.3, jitter: 1.2, time, size: 6, glow: 1,
      camera: { ...drift(HOLD_CAMERA, time, 0.5), phone: { ...HOLD_CAMERA.phone, weight: 1, hold: true } },
      labels: [{ id: 'rule', text: describe(s), at: [0.6, 0.55, 0], tone: 'light', size: 'sm', alpha: 1 }, { id: 'lead', text: 'leader', at: [LAYOUTS.riddle.x0 - 0.2, LAYOUTS.riddle.y0 + 0.75, 0], tone: 'gold', size: 'sm', alpha: 1 }],
      bodies: [water(), ...bars('t', RIDDLE.leader, LAYOUTS.riddle, 'brass', 1)],
    };
  }
  return play === PLAY ? { ...film, hold: HOLD, holdFrame } : film;
}
