/**
 * The kit every set of the lesson room is built with (docs/rebuild/lesson3/00-DESIGN.md): the night ground, grains put
 * at a point in a tone and material, letters sampled from the page font, the timings of gathering and settling.
 * A kind (js/lesson3/kinds/<kind>.js) receives this kit and returns its set; it never reaches the page or the clock.
 *
 *   makeKit({ glyph, n }) -> { n, fresh(), put(f, i, p, tone, k, mat), letter(ch, k, h, seed), digits(f, at, text, c, opts),
 *     TONE, GATHER, grain, markBody, blankForm, stamp, solidity, settle, sway, span, hex, MATERIALS }
 */
import { blankForm, stamp, markBody, MATERIALS } from '../core/cinema/materials.js';
import { hex } from '../core/cinema/compose.js';
import { solidity, settle, sway } from '../core/cinema/bodies.js';
import { span } from '../core/cinema/timeline.js';
import { grain } from '../cinema/episodes/ep01-forms.js';

const C = (m) => hex(MATERIALS[m].color);
export const TONE = Object.freeze({ night: [0.05, 0.04, 0.03], chalk: C('chalk'), gold: C('gold'), stone: C('stone'), fire: C('fire'), glass: C('glass'), light: C('light'), ember: C('ember'), iron: C('iron'), wax: C('wax'), sand: C('sand'), water: C('water'), brass: C('brass'), thread: C('thread'), ink: C('ink'), ice: C('ice'), leaf: C('leaf'), rust: C('rust'), root: C('root'), salt: C('salt'), starlight: C('starlight'), ash: C('ash'), shadow: C('shadow') });
export const GATHER = 2.2; // seconds the grains take to reach a new set

export function makeKit({ glyph, n = 12000 }) {
  const glyphs = new Map();
  /** Grain positions of one letter, centred, `k` grains at height `h` (cached). */
  const letter = (ch, k, h, seed) => {
    const key = `${ch}|${k}|${h}|${seed}`;
    if (!glyphs.has(key)) {
      const p = glyph(ch, k, { height: h, seed });
      let lx = Infinity; let hx = -Infinity; let ly = Infinity; let hy = -Infinity;
      for (let j = 0; j < k; j += 1) { lx = Math.min(lx, p[j * 3]); hx = Math.max(hx, p[j * 3]); ly = Math.min(ly, p[j * 3 + 1]); hy = Math.max(hy, p[j * 3 + 1]); }
      const cx = Number.isFinite(lx) ? (lx + hx) / 2 : 0; const cy = Number.isFinite(ly) ? (ly + hy) / 2 : 0;
      for (let j = 0; j < k; j += 1) { p[j * 3] -= cx; p[j * 3 + 1] -= cy; }
      glyphs.set(key, p);
    }
    return glyphs.get(key);
  };
  function put(f, i, p, tone, k, mat) {
    if (i >= n) return;
    f.pos[i * 3] = p[0]; f.pos[i * 3 + 1] = p[1]; f.pos[i * 3 + 2] = p[2];
    const b = k * (0.8 + 0.4 * grain(i, 5));
    f.col[i * 3] = tone[0] * b; f.col[i * 3 + 1] = tone[1] * b; f.col[i * 3 + 2] = tone[2] * b;
    stamp(f, i, 1, mat); f.body[i] = 0;
  }
  // The ground of every set: a faint night dust far below and behind, so the first set rises out of something.
  const dust = (() => {
    const f = blankForm(n);
    for (let i = 0; i < n; i += 1) {
      const r = 4 + 14 * Math.sqrt(grain(i, 21)); const a = grain(i, 22) * Math.PI * 2;
      put(f, i, [r * Math.cos(a), -3.2 + (grain(i, 23) - 0.5) * 0.3, r * Math.sin(a) - 4], grain(i, 24) < 0.5 ? TONE.sand : TONE.light, 0.1, 'sand');
    }
    return f;
  })();
  const fresh = () => ({ pos: dust.pos.slice(), col: dust.col.slice(), mat: dust.mat.slice(), glint: dust.glint.slice(), shape: dust.shape.slice(), body: dust.body.slice() });
  /** Write a short string in grains (e.g. a string of a formal system) centred at c; returns the next free grain. */
  function digits(f, at, text, c, { per = 170, h = 0.42, gap = 0.36, tone = TONE.chalk, k = 1.25, mat = 'brass', seed = 7 } = {}) {
    const chars = [...String(text)]; const x0 = c[0] - ((chars.length - 1) * gap) / 2;
    chars.forEach((ch, j) => {
      if (ch === ' ') return;
      const p = letter(ch, per, h, seed + j);
      for (let q = 0; q < per; q += 1) put(f, at + q, [x0 + j * gap + p[q * 3], c[1] + p[q * 3 + 1], c[2] + p[q * 3 + 2] * 0.2], tone, k, mat);
      at += per;
    });
    return at;
  }
  return Object.freeze({ n, dust, fresh, put, letter, digits, TONE, GATHER, grain, markBody, blankForm, stamp, solidity, settle, sway, span, hex, MATERIALS });
}
