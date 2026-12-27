/**
 * Episode 2 of the GEB cinema, "Meaning and isomorphism": the screenplay (ep02-play.js) and its formations
 * (ep02-forms.js) made into a pure function of time by js/cinema/film.js, with the labels pinned to the beads: the pans
 * of the balance, the sums under the reflections, the two gears. Every number in a label is computed by js/core/geb/pq.js.
 *
 * Bodies (docs/rebuild/cinema/02-MATTER.md): once a shape has gathered it solidifies. Channel 1 the pool's water, 2 the
 * apparatus (balance, seal, gears), 3 the glass beads.
 *
 *   makeEpisode({ glyph?, n? }) -> { play, ep, frameAt(t), index, holds, hold: null, credit, forms }
 */
import { span } from '../../core/cinema/timeline.js';
import { solidity, sway, settle } from '../../core/cinema/bodies.js';
import { tiltOf } from '../rigor.js';
import { pq } from '../../core/geb/index.js';
import { glyphPoints } from '../glyphs.js';
import { makeFilm } from '../film.js';
import { balance } from '../../core/cinema/props.js';
import { PLAY, INDEX, CREDIT } from './ep02-play.js';
import { createForms, SHORE_ROWS, FALSE_ROW } from './ep02-forms.js';

const fade = (local, a, b, c = Infinity, d = Infinity) => span(local, a, b) * (1 - span(local, c, d));

/** The film of a screenplay over episode 2's sets (labels and bodies are keyed by scene id: a deep dive reuses them). */
export function makeEpisode({ glyph = glyphPoints, n = 12000, play = PLAY, index = INDEX, credit = CREDIT } = {}) {
  const F = createForms({ glyph, n });

  function labelsAt(scene, local) {
    const out = [];
    const L = (id, text, at, o = {}) => out.push({ id, text, at, tone: 'sand', size: 'md', alpha: 1, ...o });
    if (scene.id === 'string' || scene.id === 'axioms' || scene.id === 'rule') {
      const keys = scene.shots.filter((s) => s.at <= local); const key = keys.at(-1)?.key;
      const m = key && /^row:(\d+),(\d+),(\d+)$/.exec(key);
      if (m) {
        const [x, y, z] = [+m[1], +m[2], +m[3]]; const cs = F.rowCentres(x, y, z);
        const mid = (t) => { const g = cs.filter((c) => c.t === t); return (g[0].c[0] + g.at(-1).c[0]) / 2; };
        const a = fade(local, (keys.at(-1).at ?? 0) + 1.4, (keys.at(-1).at ?? 0) + 2.2, scene.dur - 0.8, scene.dur);
        L('nx', String(x), [mid('x'), -0.5, 0], { tone: 'light', size: 'sm', alpha: a });
        L('ny', String(y), [mid('y'), -0.5, 0], { tone: 'light', size: 'sm', alpha: a });
        L('nz', String(z), [mid('z'), -0.5, 0], { tone: 'light', size: 'sm', alpha: a });
      }
    }
    if (scene.id === 'scale' || scene.id === 'tip') {
      const [x, y, z] = scene.id === 'scale' ? [2, 3, 5] : [2, 2, 5];
      const g = F.scaleGeometry(x, y, z); const a = fade(local, 4.4, 5.4, scene.dur - 0.8, scene.dur);
      L('pl', `${x} + ${y}`, [g.panL[0], g.panL[1] - 0.75, 0], { tone: 'light', size: 'md', alpha: a });
      L('pr', String(z), [g.panR[0], g.panR[1] - 0.75, 0], { tone: 'light', size: 'md', alpha: a });
      L('verdict', pq.isTheorem(pq.string(x, y, z)) ? 'level: a theorem' : 'tipped: not a theorem', [1.75, -2.0, 0], { tone: pq.isTheorem(pq.string(x, y, z)) ? 'gold' : 'ember', size: 'sm', alpha: fade(local, 9.0, 10.0, scene.dur - 0.8, scene.dur) });
    }
    if (scene.id === 'pool') {
      SHORE_ROWS.forEach((s, r) => {
        const t = pq.parse(s); const y = 2 * F.WATER_LINE - F.shoreY(r);
        L(`sum${r}`, `${t.x} + ${t.y} = ${t.z}`, [3.3, y, 0], { tone: 'light', size: 'sm', alpha: fade(local, 5.4 + r * 0.5, 6.2 + r * 0.5, scene.dur - 0.8, scene.dur) });
      });
      const f = pq.parse(FALSE_ROW); const y = 2 * F.WATER_LINE - F.shoreY(SHORE_ROWS.length);
      L('sumF', `${f.x} + ${f.y} ≠ ${f.z}`, [3.3, y - 0.3, 0], { tone: 'ember', size: 'sm', alpha: fade(local, 11.6, 12.6, scene.dur - 0.8, scene.dur) });
    }
    if (scene.id === 'gears') {
      const [a, b] = F.GEAR_C; const al = fade(local, 2.4, 3.4, scene.dur - 0.8, scene.dur);
      L('g1', 'the rule: one more bead', [a[0], a[1] - F.GEAR_R - 0.75, 0], { tone: 'light', size: 'sm', alpha: al });
      L('g2', 'adding: one more', [b[0], b[1] - F.GEAR_R - 0.75, 0], { tone: 'gold', size: 'sm', alpha: al });
    }
    return out;
  }

  // ---- bodies ------------------------------------------------------------------------------------------------
  const ROW_SCENES = new Set(['string', 'axioms', 'rule', 'passive', 'seal', 'other']);
  const shotsUpTo = (scene, local) => scene.shots.filter((s) => s.at <= local);
  /** Solid while the scene's current shot has settled, gone before the next shot moves its grains or the scene ends. */
  function shotSolid(scene, local) {
    const done = shotsUpTo(scene, local); const cur = done.at(-1); if (!cur) return 0;
    const next = scene.shots.find((s) => s.at > cur.at);
    return solidity(local, cur.at + cur.dur, Math.min(next ? next.at + 0.05 : Infinity, scene.dur + 0.05));
  }
  const waterY = (scene, local) => {
    if (scene.id === 'pool') return F.POOL_Y + (F.WATER_LINE - F.POOL_Y) * span(local, 0.4, 4.0);
    if (scene.id === 'gears') return F.WATER_LINE + (F.POOL_Y - F.WATER_LINE) * span(local, 0.6, 3.6);
    return F.POOL_Y;
  };
  // The balance is the shared prop (js/core/cinema/props.js), sized to the formation: pivot, arm and drop are the forms'
  // (the beam's tilt is the computed tiltOf, its sign flipped: the prop lifts its left end for a negative tilt).
  const ARM = 3.0; const SCALE = ARM / 1.4; const DROP = 1.7;
  function balanceBodies(x, y, z, angle, solid, extraLeft = null) {
    const g = F.scaleGeometry(x, y, z, angle);
    const b = balance('scale', { pivot: F.PIVOT, arm: ARM, tilt: -g.tilt, floorY: F.POOL_Y, drop: DROP / SCALE, pan: 0.4, channel: 2, solid });
    // the beads rest on each pan's floor: pileAt puts its lowest row 0.2 below the centre it is given
    const seat = (p) => [p[0], p[1] + 0.2 + F.BEAD_R + 0.01, 0];
    const left = Array.from({ length: x + y }, (_, k) => F.pileAt(seat(b.at.left), k));
    if (extraLeft) left.push(extraLeft);
    const right = Array.from({ length: z }, (_, k) => F.pileAt(seat(b.at.right), k));
    return [...b.pieces, { id: 'beads-pans', kind: 'spheres', material: 'glass', channel: 3, solid, radius: F.BEAD_R * 0.95, points: [...left, ...right] }];
  }
  /** A string of beads is strung: a brass wire through the row, held at both ends by a wooden post standing in the pool. */
  function stringStand(id, cs, cy, s, solid, back = 0) {
    const lo = cs[0].c[0] - 0.42 * s; const hi = cs.at(-1).c[0] + 0.42 * s; const top = cy + 0.22 * s;
    const P = { channel: 3, solid }; // the beads' channel: the row's own grains give way to it
    return [
      { id: `${id}-wire`, kind: 'bar', material: 'brass', a: [lo, cy, 0], b: [hi, cy, 0], thick: 0.022 * s, g: 40, ...P },
      ...[['L', lo], ['R', hi]].flatMap(([k, x]) => [
        { id: `${id}-post${k}`, kind: 'bar', material: 'wood', a: [x, top, back], b: [x, F.POOL_Y, back], thick: 0.06, g: 30, ...P },
        { id: `${id}-cap${k}`, kind: 'spheres', material: 'brass', points: [[x, top + 0.04, back]], radius: 0.075, g: 12, ...P },
      ]),
    ];
  }

  function bodiesAt(scene, local, t) {
    const out = [{ id: 'pool', kind: 'water', material: 'water', channel: 1, solid: 1, pos: [0, waterY(scene, local), -1.5], radius: 26,
      ...(scene.id === 'pool' ? { ripple: [0, 0, t - local + 11.4, 1] } : {}) }];
    if (ROW_SCENES.has(scene.id)) {
      const key = shotsUpTo(scene, local).at(-1)?.key ?? scene.shots[0].key;
      const m = /^(?:row|seal):(\d+),(\d+),(\d+)/.exec(key);
      if (m) {
        const s = shotSolid(scene, local);
        const opts = key.startsWith('seal') ? { cy: 1.85, s: 0.85 } : {};
        const cs = F.rowCentres(+m[1], +m[2], +m[3], opts);
        const pts = cs.filter((c) => c.t !== 'p' && c.t !== 'q').map((c) => c.c);
        out.push({ id: 'beads-row', kind: 'spheres', material: 'glass', channel: 3, solid: s, radius: F.BEAD_R * (opts.s ?? 1) * 0.95, points: pts });
        out.push(...stringStand('strung', cs, opts.cy ?? 0.4, opts.s ?? 1, s));
        if (key.startsWith('seal')) out.push({ id: 'seal', kind: 'disc', material: 'wax', channel: 2, solid: solidity(local, 4.4, scene.dur + 0.05), pos: [F.SEAL_C[0], F.SEAL_C[1], -0.2], radius: F.SEAL_R, thick: 0.3 });
      }
    }
    if (scene.id === 'beads' || scene.id === 'coda') {
      const s = scene.id === 'beads' ? solidity(local, 8.6, scene.dur + 0.05) : solidity(local, 4.6, 7.05);
      const pts = F.scatterCentres().map((p, i) => [p[0], p[1] + 0.03 * Math.sin(t * 1.3 + i), p[2]]);
      out.push({ id: 'beads-float', kind: 'spheres', material: 'glass', channel: 3, solid: s, radius: F.BEAD_R * 0.95, points: pts });
    }
    if (scene.id === 'scale') {
      const solid = solidity(local, 4.6);
      out.push(...balanceBodies(2, 3, 5, sway(0, local - 4.6, 0.05), solid));
    }
    if (scene.id === 'tip') {
      // The same balance, now acting: a bead is lifted out of the left pan and the beam swings over and settles, tipped.
      const target = tiltOf(2, 2, 5); const angle = sway(settle(0, target, local - 1.2, 1.6), local - 2.4, 0.04);
      const gLevel = F.scaleGeometry(2, 3, 5, 0); const lifted = F.pileAt(gLevel.panL, 4);
      const rise = span(local, 0.2, 1.2);
      const extra = rise < 1 ? [lifted[0], lifted[1] + rise * 2.2, lifted[2]] : null;
      out.push(...balanceBodies(2, 2, 5, angle, solidity(local, -2, scene.dur + 0.05), extra));
    }
    if (scene.id === 'pool') {
      const s = shotSolid(scene, local);
      const pts = SHORE_ROWS.flatMap((row, r) => F.shoreBeads(row, r));
      const rows = SHORE_ROWS.length + (local >= 10.2 ? 1 : 0);
      if (local >= 10.2) pts.push(...F.shoreBeads(FALSE_ROW, SHORE_ROWS.length));
      out.push({ id: 'beads-shore', kind: 'spheres', material: 'glass', channel: 3, solid: s, radius: F.BEAD_R * 0.55 * 0.95, points: pts });
      // The rows are strung on the wires of one frame, an abacus whose two posts stand in the pool.
      const X = 1.55; const top = F.shoreY(SHORE_ROWS.length) + 0.3; const P = { channel: 3, solid: s, g: 30 };
      out.push(...[['L', -X], ['R', X]].map(([k, x]) => ({ id: `abacus-post${k}`, kind: 'bar', material: 'wood', a: [x, top, 0], b: [x, F.POOL_Y, 0], thick: 0.06, ...P })));
      out.push({ id: 'abacus-top', kind: 'bar', material: 'wood', a: [-X - 0.06, top, 0], b: [X + 0.06, top, 0], thick: 0.05, ...P });
      for (let r = 0; r < rows; r += 1) out.push({ id: `abacus-wire${r}`, kind: 'bar', material: 'brass', a: [-X, F.shoreY(r), 0], b: [X, F.shoreY(r), 0], thick: 0.014, ...P });
      // Their reflections, seen through the water's surface: the same beads mirrored in the waterline, dimmer (only theorems
      // reflect whole; the false string's reflection stays broken into drops).
      const mirrored = SHORE_ROWS.flatMap((row, r) => F.shoreBeads(row, r)).map((p) => [p[0], 2 * F.WATER_LINE - p[1], p[2]]);
      out.push({ id: 'beads-mirror', kind: 'spheres', material: 'glass', channel: 3, solid: s * 0.5, radius: F.BEAD_R * 0.55 * 0.95, points: mirrored });
    }
    if (scene.id === 'gears') {
      const solid = solidity(local, 3.6, scene.dur + 0.05); const turn = 0.42 * Math.max(0, local - 4.2); const tooth = (Math.PI * 2) / F.TEETH;
      const [a, b] = F.GEAR_C;
      // Each gear turns on its own axle, held by a post that stands in the pool behind it (one object per gear).
      [['gearL', a, turn - 0.45 * tooth], ['gearR', b, -turn + tooth / 2 - 0.45 * tooth]].forEach(([id, c, angle]) => {
        const G = { material: 'brass', channel: 2, solid };
        out.push({ id: `${id}-wheel`, kind: 'gear', pos: [c[0], c[1], 0], radius: F.GEAR_R, teeth: F.TEETH, thick: 0.3, angle, ...G });
        out.push({ id: `${id}-hub`, kind: 'disc', pos: [c[0], c[1], 0], radius: 0.34, thick: 0.34, ...G });
        out.push({ id: `${id}-axle`, kind: 'bar', material: 'iron', channel: 2, solid, a: [c[0], c[1], -0.42], b: [c[0], c[1], 0.24], thick: 0.05, g: 10 });
        out.push({ id: `${id}-post`, kind: 'bar', material: 'wood', channel: 2, solid, a: [c[0], c[1] + 0.1, -0.42], b: [c[0], F.POOL_Y, -0.42], thick: 0.08, g: 30 });
      });
      const tip = [a[0] + (F.GEAR_R + 0.4) * Math.cos(turn), a[1] + (F.GEAR_R + 0.4) * Math.sin(turn), 0.1];
      out.push({ id: 'bead-tooth', kind: 'spheres', material: 'glass', channel: 3, solid, radius: F.BEAD_R, points: [tip] });
    }
    return out;
  }

  return makeFilm({ play, forms: F, labelsAt, bodiesAt, credit, index });
}
