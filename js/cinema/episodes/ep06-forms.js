/**
 * Formations of episode 6, "Canons and fugues" (pure given a glyph sampler; built once, cached by key). Every formation
 * is the whole cloud { pos, col, mat, glint, shape, body } of n grains, cast from the station's palette (js/cinema/palettes.js,
 * canons): the leader's notes are brass bars, a follower's are glass; a glass mirror, two brass gears, a glass pane and
 * three strands of thread carry the transformations; every grain no part takes lies in the still pool, which ripples.
 * Every note is placed by the laws of ep06-rigor.js (noteBar, mirrorY, paneTurn, strandPath), which the proofs check.
 *
 * Grain map: [0, 3600) the leader · [3600, 7200) a follower · [7200, 9600) the apparatus · [9600, 10400) a third voice ·
 *   the rest: the pool. Body channels: 1 the pool's water, 2 the apparatus (mirror, gears, pane, strands, cursors),
 *   3 the notes.
 *
 * Also exports createKit, the grain toolkit episodes 7 and 8 share (put, rod, ball, text, pool).
 *
 *   createForms({ glyph, n }) -> { get(key), ... }
 * Keys: pool, theme, canon, mirror, gears, pane, pane:back, crab, fugue, rising, twist, riddle:<i|-><a|-><r|->.
 */
import { hex } from '../../core/cinema/compose.js';
import { blankForm, stamp, markBody, MATERIALS } from '../../core/cinema/materials.js';
import { canon } from '../../core/geb/index.js';
import { grain } from './ep01-forms.js';
import {
  THEME, LINE, FRAGMENT, LAYOUTS, DELAY, OCTAVE, ABOUT, GEARS, noteBar, pitchY, beatX, sounding, fugueVoices, strandPath,
  RISING, risingKeys, helixAt, RIDDLE, riddleTarget, ruleOf, stateOf, meetings, meetingRod,
} from './ep06-rigor.js';

export const toneOf = (name) => hex(MATERIALS[name].color);

/** The grain toolkit: every helper writes grains [at, at + count) of a form, deterministically. */
export function createKit({ glyph, n }) {
  const glyphCache = new Map();
  function letter(ch, k, height, seed) {
    const key = `${ch}|${k}|${height}|${seed}`;
    if (!glyphCache.has(key)) {
      const p = glyph(ch, k, { height, seed });
      let lo = [Infinity, Infinity]; let hi = [-Infinity, -Infinity];
      for (let j = 0; j < k; j += 1) for (let d = 0; d < 2; d += 1) { lo[d] = Math.min(lo[d], p[j * 3 + d]); hi[d] = Math.max(hi[d], p[j * 3 + d]); }
      if (!Number.isFinite(lo[0])) { lo = [0, 0]; hi = [0, 0]; }
      const cx = (lo[0] + hi[0]) / 2; const cy = (lo[1] + hi[1]) / 2;
      for (let j = 0; j < k; j += 1) { p[j * 3] -= cx; p[j * 3 + 1] -= cy; }
      glyphCache.set(key, p);
    }
    return glyphCache.get(key);
  }
  function put(f, i, p, tone, k, mat) {
    f.pos[i * 3] = p[0]; f.pos[i * 3 + 1] = p[1]; f.pos[i * 3 + 2] = p[2];
    const b = k * (0.78 + 0.44 * grain(i, 5));
    f.col[i * 3] = tone[0] * b; f.col[i * 3 + 1] = tone[1] * b; f.col[i * 3 + 2] = tone[2] * b;
    stamp(f, i, 1, mat); f.body[i] = 0;
  }
  const copy = (b) => ({ pos: b.pos.slice(), col: b.col.slice(), mat: b.mat.slice(), glint: b.glint.slice(), shape: b.shape.slice(), body: b.body.slice() });
  /** Grains along a segment, a little thickness around it. */
  function rod(f, at, count, a, b, tone, k, mat, thick = 0.04) {
    for (let j = 0; j < count; j += 1) {
      const i = at + j; const u = (j + grain(i, 41)) / count;
      put(f, i, [a[0] + (b[0] - a[0]) * u + (grain(i, 42) - 0.5) * thick, a[1] + (b[1] - a[1]) * u + (grain(i, 43) - 0.5) * thick, a[2] + (b[2] - a[2]) * u + (grain(i, 44) - 0.5) * thick], tone, k, mat);
    }
    return at + count;
  }
  /** Grains along a polyline (equal shares per segment length). */
  function path(f, at, count, pts, tone, k, mat, thick = 0.04) {
    const lens = pts.slice(1).map((p, s) => Math.hypot(p[0] - pts[s][0], p[1] - pts[s][1], p[2] - pts[s][2]));
    const total = lens.reduce((x, y) => x + y, 0) || 1;
    for (let j = 0; j < count; j += 1) {
      const i = at + j; let d = ((j + grain(i, 47)) / count) * total; let s = 0;
      while (s < lens.length - 1 && d > lens[s]) { d -= lens[s]; s += 1; }
      const u = lens[s] ? d / lens[s] : 0; const a = pts[s]; const b = pts[s + 1] ?? a;
      put(f, i, [a[0] + (b[0] - a[0]) * u + (grain(i, 48) - 0.5) * thick, a[1] + (b[1] - a[1]) * u + (grain(i, 49) - 0.5) * thick, a[2] + (b[2] - a[2]) * u + (grain(i, 50) - 0.5) * thick], tone, k, mat);
    }
    return at + count;
  }
  /** A ball of grains around c. */
  const ballPoint = (i, c, r) => {
    const z = grain(i, 11) * 2 - 1; const a = grain(i, 12) * Math.PI * 2; const q = Math.sqrt(1 - z * z); const u = r * Math.cbrt(0.35 + 0.65 * grain(i, 13));
    return [c[0] + u * q * Math.cos(a), c[1] + u * z, c[2] + u * q * Math.sin(a)];
  };
  function ball(f, at, count, c, r, tone, k, mat) { for (let j = 0; j < count; j += 1) put(f, at + j, ballPoint(at + j, c, r), tone, k, mat); return at + count; }
  /** Grains filling a box centred at c with half-sizes h. */
  function box(f, at, count, c, h, tone, k, mat) {
    for (let j = 0; j < count; j += 1) { const i = at + j; put(f, i, [c[0] + (grain(i, 61) * 2 - 1) * h[0], c[1] + (grain(i, 62) * 2 - 1) * h[1], c[2] + (grain(i, 63) * 2 - 1) * h[2]], tone, k, mat); }
    return at + count;
  }
  /** A ring (or arc from a0 to a1) of grains in the picture plane. */
  function ring(f, at, count, c, r, tone, k, mat, { a0 = 0, a1 = Math.PI * 2, wob = 0.03, z = 0 } = {}) {
    for (let j = 0; j < count; j += 1) { const i = at + j; const a = a0 + ((j + grain(i, 64)) / count) * (a1 - a0); const rr = r + (grain(i, 65) - 0.5) * wob; put(f, i, [c[0] + rr * Math.cos(a), c[1] + rr * Math.sin(a), c[2] + z + (grain(i, 66) - 0.5) * wob], tone, k, mat); }
    return at + count;
  }
  /** Letters of a string side by side as grains; count is shared among the characters that are not spaces. */
  function text(f, at, count, str, { c = [0, 0, 0], height = 0.6, advance = 0.62, tone, k = 1, mat = 'sand', seed = 1 } = {}) {
    const chars = [...str]; const inked = chars.filter((ch) => ch !== ' ').length || 1; const per = Math.floor(count / inked);
    const step = height * advance; let i = at;
    chars.forEach((ch, q) => {
      if (ch === ' ') return;
      const pts = letter(ch, per, height, seed + q); const cx = c[0] + (q - (chars.length - 1) / 2) * step;
      for (let j = 0; j < per; j += 1) put(f, i + j, [cx + pts[j * 3], c[1] + pts[j * 3 + 1], c[2] + pts[j * 3 + 2]], tone, k, mat);
      i += per;
    });
    return i;
  }
  /** A still pool: every grain lies on a dark disc of water at height y (channel 1, hidden while the water body stands). */
  function pool(y, { radius = 11, cz = -1.5, mat = 'water', tone = toneOf('water'), dim = 0.11, channel = 1 } = {}) {
    const f = blankForm(n); const light = toneOf('light');
    for (let i = 0; i < n; i += 1) {
      const r = radius * Math.sqrt(grain(i, 21)); const a = grain(i, 22) * Math.PI * 2; const glint = grain(i, 23) < 0.04;
      put(f, i, [r * Math.cos(a), y + (grain(i, 24) - 0.5) * 0.08, r * Math.sin(a) + cz], glint ? light : tone, glint ? 0.5 : dim * (1 - r / (radius * 1.27)), mat);
    }
    return channel ? markBody(f, 0, n, channel) : f;
  }
  return { letter, put, copy, rod, path, ball, ballPoint, box, ring, text, pool };
}

export const POOL_Y = -2.3;
const LEAD = [0, 3600]; const FOLL = [3600, 3600]; const APP = [7200, 2400]; const EXTRA = [9600, 800];
export const TONE = Object.freeze({ brass: toneOf('brass'), glass: toneOf('glass'), iron: toneOf('iron'), thread: toneOf('thread'), gold: toneOf('gold'), light: toneOf('light'), leaf: toneOf('leaf'), smoke: toneOf('smoke') });
/** The fugue's three voices: the first sings the whole theme (its continuation is the countersubject against the answer). */
export const FUGUE_LINES = () => { const [, b, c] = fugueVoices(); return [THEME, b, c]; };
export const STRAND_MATERIALS = Object.freeze(['brass', 'thread', 'leaf']);
export const strands = () => FUGUE_LINES().map((v, k) => strandPath(v, LAYOUTS.fugue, k * 2.1));

export function createForms({ glyph, n = 12000 }) {
  if (n < 10800) throw new RangeError('episode 6 needs at least 10800 grains');
  const K = createKit({ glyph, n });
  const cache = new Map();
  const pool = K.pool(POOL_Y);
  const base = () => K.copy(pool);

  /** A voice: its region's grains shared among its sounding notes by length, each note a thin bar (by noteBar, then moved by `map`). */
  function voice(f, [at, count], line, L, { tone, mat, channel = 3, k = 1.1, map = (p) => p, thick = 0.07 }) {
    const notes = sounding(line); const total = notes.reduce((s, x) => s + x.beats, 0);
    let i = at; let acc = 0;
    notes.forEach((x) => {
      acc += x.beats; const end = at + Math.floor((acc / total) * count); const { a, b } = noteBar(x, L);
      K.rod(f, i, end - i, map(a), map(b), tone, k, mat, thick);
      i = end;
    });
    return channel ? markBody(f, at, count, channel) : f;
  }

  const theme = () => voice(base(), LEAD, THEME, LAYOUTS.theme, { tone: TONE.brass, mat: 'brass' });

  function canonForm() {
    const f = voice(base(), LEAD, THEME, LAYOUTS.canon, { tone: TONE.brass, mat: 'brass' });
    voice(f, FOLL, canon.follow(THEME, { delay: DELAY, transpose: OCTAVE }), LAYOUTS.canon, { tone: TONE.glass, mat: 'glass' });
    const x = beatX(0, LAYOUTS.canon) - 0.2; K.rod(f, APP[0], 300, [x, -1.4, 0], [x, 3.0, 0], TONE.iron, 0.7, 'iron', 0.03);
    return markBody(f, APP[0], 300, 2);
  }

  const mirrorHeight = () => pitchY(ABOUT, LAYOUTS.mirror);
  function mirror() {
    const L = LAYOUTS.mirror; const f = voice(base(), LEAD, THEME, L, { tone: TONE.brass, mat: 'brass' });
    voice(f, FOLL, canon.invert(THEME, ABOUT), L, { tone: TONE.glass, mat: 'glass' });
    K.box(f, APP[0], 1600, [0, mirrorHeight(), 0], [4.8, 0.02, 1.0], TONE.glass, 0.35, 'glass');
    return markBody(f, APP[0], 1600, 2);
  }

  function gears() {
    const f = voice(base(), LEAD, FRAGMENT, LAYOUTS.lead, { tone: TONE.brass, mat: 'brass' });
    voice(f, FOLL, canon.augment(FRAGMENT, 2), LAYOUTS.aug, { tone: TONE.glass, mat: 'glass' });
    let at = APP[0];
    for (const g of [GEARS.small, GEARS.big]) {
      const RIM = Math.round(520 * g.r);
      for (let j = 0; j < RIM; j += 1) {
        const i = at + j; const a = ((j + grain(i, 71)) / RIM) * Math.PI * 2; const tooth = Math.max(0, Math.cos(g.teeth * a)) ** 0.35;
        K.put(f, i, [g.c[0] + (g.r - 0.12 + 0.3 * tooth) * Math.cos(a), g.c[1] + (g.r - 0.12 + 0.3 * tooth) * Math.sin(a), (grain(i, 73) - 0.5) * 0.12], TONE.brass, 1.0, 'brass');
      }
      at += RIM; at = K.ring(f, at, 90, g.c, g.r * 0.2, TONE.brass, 0.8, 'brass');
    }
    for (const L of [LAYOUTS.lead, LAYOUTS.aug]) { const x = L.x0; at = K.rod(f, at, 140, [x, L.y0 - 0.7, 0], [x, L.y0 + 0.7, 0], TONE.iron, 0.7, 'iron', 0.03); }
    return markBody(f, APP[0], at - APP[0], 2);
  }

  /** The glass pane the theme is painted on, and the theme forwards (front) or as the turned pane shows it (behind). */
  const PANE = Object.freeze({ c: [0, 1.15, 0], size: [9.4, 3.1, 0.06] });
  function pane(back) {
    const L = LAYOUTS.pane;
    const f = back
      ? voice(base(), LEAD, canon.retrograde(THEME), { ...L, z: -L.z }, { tone: TONE.brass, mat: 'brass' })
      : voice(base(), LEAD, THEME, L, { tone: TONE.brass, mat: 'brass' });
    K.box(f, APP[0], 1800, PANE.c, [PANE.size[0] / 2, PANE.size[1] / 2, 0.02], TONE.glass, 0.3, 'glass');
    return markBody(f, APP[0], 1800, 2);
  }

  /** Bach's crab canon; with `rods`, the meetings of the two violins as rods (brass where they sound consonant, iron where not). */
  function crab(rods) {
    const f = voice(base(), LEAD, LINE, LAYOUTS.crab1, { tone: TONE.brass, mat: 'brass', thick: 0.05 });
    voice(f, FOLL, canon.retrograde(LINE), LAYOUTS.crab2, { tone: TONE.glass, mat: 'glass', thick: 0.05 });
    if (!rods) { const x = LAYOUTS.crab1.x0 - 0.15; K.rod(f, APP[0], 300, [x, -1.6, 0], [x, 3.1, 0], TONE.iron, 0.7, 'iron', 0.03); return markBody(f, APP[0], 300, 2); }
    const ms = meetings(LINE, canon.retrograde(LINE)); const per = Math.floor(APP[1] / ms.length); let at = APP[0];
    for (const m of ms) { const [a, b] = meetingRod(m); at = K.rod(f, at, per, a, b, m.consonant ? TONE.brass : TONE.iron, m.consonant ? 0.8 : 0.5, m.consonant ? 'brass' : 'iron', 0.02); }
    return markBody(f, APP[0], at - APP[0], 2);
  }

  const STRAND_TONES = [TONE.brass, TONE.thread, TONE.leaf];
  function fugue() {
    const f = base(); const ps = strands();
    [LEAD, FOLL, EXTRA].forEach(([at, count], k) => { const c = Math.min(count, 1800); K.path(f, at, c, ps[k], STRAND_TONES[k], 1.1, STRAND_MATERIALS[k], 0.06); markBody(f, at, c, 2); });
    return f;
  }

  /** The rising canon: one turn of the helix of keys in brass, stations at each key, and the next turn begun in sand. */
  function rising() {
    const f = base(); const steps = 240; const pts = Array.from({ length: steps + 1 }, (_, j) => helixAt((12 * j) / steps));
    K.path(f, APP[0], 1500, pts, TONE.brass, 1.0, 'brass', 0.08); markBody(f, APP[0], 1500, 2);
    risingKeys().forEach((st, k) => K.ball(f, LEAD[0] + k * 160, 160, helixAt(st), 0.16, TONE.gold, 1.2, 'gold'));
    markBody(f, LEAD[0], 160 * risingKeys().length, 3);
    const more = Array.from({ length: 121 }, (_, j) => helixAt(12 + (6 * j) / 120));
    K.path(f, FOLL[0], 700, more, toneOf('sand'), 0.6, 'sand', 0.05);
    return f;
  }

  /** The leader above, and the five kinds of follower below it in two rows (layouts of TWIST). */
  function twist() {
    const f = voice(base(), LEAD, FRAGMENT, TWIST.leader, { tone: TONE.brass, mat: 'brass' });
    const q = Math.floor(FOLL[1] / TWIST.copies.length);
    TWIST.copies.forEach((c, k) => voice(f, [FOLL[0] + k * q, q], c.line, c.L, { tone: TONE.glass, mat: 'glass' }));
    return f;
  }

  /** The riddle: the leader above; below, the follower to be found as a ghost of smoke, and the learner's copy in glass. */
  function riddle(key) {
    const f = voice(base(), LEAD, RIDDLE.leader, LAYOUTS.riddle, { tone: TONE.brass, mat: 'brass' });
    voice(f, EXTRA, riddleTarget(), LAYOUTS.answer, { tone: TONE.smoke, mat: 'smoke', channel: 0, k: 0.34, thick: 0.2 });
    voice(f, FOLL, canon.derive(RIDDLE.leader, ruleOf(stateOf(key))), LAYOUTS.answer, { tone: TONE.gold, mat: 'glass', channel: 0, k: 1.3 });
    return f;
  }

  function make(key) {
    const m = /^riddle:([i-][a-][r-])$/.exec(key); if (m) return riddle(m[1]);
    switch (key) {
      case 'pool': return pool;
      case 'theme': return theme();
      case 'canon': return canonForm();
      case 'mirror': return mirror();
      case 'gears': return gears();
      case 'pane': return pane(false);
      case 'pane:back': return pane(true);
      case 'crab': return crab(false);
      case 'harmony': return crab(true);
      case 'fugue': return fugue();
      case 'rising': return rising();
      case 'twist': return twist();
      default: throw new RangeError(`no formation "${key}"`);
    }
  }

  return {
    get(key) { if (!cache.has(key)) cache.set(key, Object.freeze(make(key))); return cache.get(key); },
    mirrorHeight, strands, PANE, TWIST,
  };
}

/** The five followers of the summary, each in its own panel at one horizontal scale (so the stretched ones are longer). */
const TDX = 0.14;
const centred = (line, cx, y0, m0) => Object.freeze({ x0: cx - (canon.totalBeats(line) * TDX) / 2, dx: TDX, y0, m0, dy: 0.1, z: 0 });
const copy = (name, line, cx, y0, m0 = 63.5) => Object.freeze({ name, line, L: centred(line, cx, y0, m0) });
export const TWIST = Object.freeze({
  leader: centred(FRAGMENT, 0, 2.25, 63.5),
  copies: Object.freeze([
    copy('delayed', canon.follow(FRAGMENT, { delay: 2 }), -3.1, 0.7),
    copy('upside down', canon.invert(FRAGMENT, 63.5), 0, 0.7),
    copy('backwards', canon.retrograde(FRAGMENT), 3.1, 0.7),
    copy('stretched', canon.augment(FRAGMENT, 2), -2.1, -0.85),
    copy('stretched, upside down', canon.augment(canon.invert(FRAGMENT, 63.5), 2), 2.1, -0.85),
  ]),
});
