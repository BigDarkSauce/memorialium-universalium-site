/**
 * Episode 4 of the GEB cinema, "Consistency and geometry": the screenplay (ep04-play.js) and its formations
 * (ep04-forms.js) made into a pure function of time by js/cinema/film.js, with labels and the solid bodies of each moment:
 * the dark glass board (slab) and its chalk lines (tubes), the brass ruler and parallel (tubes), the stone arch and its
 * keystone (slabs), the glass globe (spheres) with thread triangles (tubes) and a POINT of two opposite gold beads, the
 * saddle's fabric (tubes) and its gold geodesic triangle (bands), the spirit level (a glass bar and its bubble), the stones
 * and brass arrows of the ring of three, the goblet (lens, bar, lens). The hold lets the learner read q (holdFrame).
 * Every angle, sum, count and verdict in a label is computed (js/core/geb/geometry.js, geometry-cinema.js, ep04-rigor.js).
 *
 *   makeEpisode({ glyph?, n? }) -> { play, ep, frameAt(t), holdFrame(state, prev, mix, time), index, holds, hold, credit, forms }
 */
import { span } from '../../core/cinema/timeline.js';
import { solidity, settle, sway } from '../../core/cinema/bodies.js';
import { geometry } from '../../core/geb/index.js';
import { READINGS, verdict, satisfiable, amplitude, BREAK, countedArea, inLune } from '../../core/geb/geometry-cinema.js';
import { drift } from '../camera.js';
import { chain } from '../../core/cinema/props.js';
import { glyphPoints } from '../glyphs.js';
import { makeFilm } from '../film.js';
import { PLAY, INDEX, CREDIT, HOLD } from './ep04-play.js';
import { createForms, BOARD, RULER, PTS, PAR, ARCH, GLOBE, PAIR, LEVEL, GLOBE_LINES, POINT_PAIR, CYCLE_POS, CYCLE_ARROWS, GOBLET, onGlobe, triangleArcs, flatTri, parLines, saddleLines, archStone, longLine, circlePoly, SADDLE_SIDES, SADDLE_CORNERS, cellAt, LUNE_EDGES, SIDE_CIRCLES, SHELF_GLASS, POOL_Y, OMEGA_GLASS, TALLY } from './ep04-forms.js';
import { TRIANGLES, TRIO, SADDLE_GEO, PQ_GRID, bubbleAt, LUNE, SHELF, OMEGA, triangleCounted } from './ep04-rigor.js';

const fade = (local, a, b, c = Infinity, d = Infinity) => span(local, a, b) * (1 - span(local, c, d));
const deg = (x) => `${Math.round(x * 10) / 10}°`;
const sumText = (angles) => `${angles.map(deg).join(' + ')} = ${deg(angles.reduce((a, b) => a + b, 0))}`;
// the phone frames the whole grid with its row and column numbers and the reading above it
const GRID_CAMERA = Object.freeze({ pos: [0, 0.5, 10.6], look: [0, 0.4, 0], fov: 42, span: 10, phone: Object.freeze({ look: [0.2, 0.0, 0], span: 9.8 }) });
/** The notes the record plays to the goblet (Hz), and the glass's own note. */
export const NOTES = Object.freeze([330, 440, 520, 580, 610]); export const GLASS_NOTE = 610;

const LUNE_AREA = countedArea((p) => inLune(p, LUNE)); const TILT_AREA = triangleCounted(TRIANGLES.tilt);
/** Which shelf glasses a records-scene shot has broken. */
const brokenBy = (key) => { const m = /^shelf:([0-3](?:,[0-3])*)$/.exec(key ?? ''); return m ? m[1].split(',').map(Number) : []; };
export function makeEpisode({ glyph = glyphPoints, n = 12000, play = PLAY, index = INDEX, credit = CREDIT } = {}) {
  const F = createForms({ glyph, n });
  const current = (scene, local) => scene.shots.filter((s) => s.at <= local).at(-1) ?? null;
  function shotSolid(scene, local) {
    const cur = current(scene, local); if (!cur) return 0;
    const next = scene.shots.find((s) => s.at > cur.at);
    return solidity(local, cur.at + cur.dur, Math.min(next ? next.at + 0.05 : Infinity, scene.dur + 0.05));
  }
  /** The note playing at local time in the goblet scene, and how hard the glass swings. */
  const noteAt = (local) => NOTES[Math.max(0, Math.min(NOTES.length - 1, Math.floor((local - 4.0) / 1.8)))];

  function gridLabels(L, reading, a) {
    for (const s of PQ_GRID.sums) L(`s${s}`, `${s}`, [cellAt(s, 1)[0], cellAt(s, 1)[1] - 0.42, 0], { tone: 'dim', size: 'xs', alpha: a });
    for (const z of PQ_GRID.zs) L(`z${z}`, `${z}`, [cellAt(2, z)[0] - 0.55, cellAt(2, z)[1], 0], { tone: 'dim', size: 'xs', alpha: a });
    L('ax', 'x + y →   z ↑', [cellAt(9, 1)[0] + 0.6, cellAt(9, 1)[1] - 0.95, 0], { tone: 'dim', size: 'xs', alpha: a });
    if (!reading) return;
    const v = verdict(reading);
    L('reading', `q read as “${READINGS[reading].says}”`, [cellAt(5, 9)[0] + 0.48, cellAt(5, 9)[1] + 0.5, 0], { tone: 'light', alpha: a });
    L('v', `false theorems: ${v.falseTheorems} · true but unproved: ${v.trueNonTheorems}`, [cellAt(5, 9)[0] + 0.48, cellAt(5, 9)[1] + 1.0, 0], { tone: v.consistent ? (v.complete ? 'gold' : 'light') : 'ember', alpha: a });
  }

  function labelsAt(scene, local) {
    const out = [];
    const L = (id, text, at, o = {}) => out.push({ id, text, at, tone: 'light', size: 'sm', alpha: 1, ...o });
    const end = (a, b) => fade(local, a, b, scene.dur - 0.8, scene.dur);
    const key = current(scene, local)?.key;
    const globeAngles = (which, g, a) => {
      const v = TRIANGLES[which]; const ang = geometry.sphericalAngles(v);
      v.forEach(([la, lo], i) => L(`a${i}`, deg(ang[i]), onGlobe(geometry.point(la, lo), g, 1.16), { tone: 'gold', size: 'xs', alpha: a }));
      return ang;
    };
    switch (scene.id) {
      case 'postulates':
        if (key === 'post:line') { L('A', 'A', [PTS.A[0] - 0.3, PTS.A[1] + 0.3, 0], { size: 'xs', alpha: fade(local, 7.6, 8.4, 11.0, 11.6) }); L('B', 'B', [PTS.B[0] - 0.3, PTS.B[1] + 0.3, 0], { size: 'xs', alpha: fade(local, 7.6, 8.4, 11.0, 11.6) }); }
        break;
      case 'fifth': {
        const a = fade(local, 6.6, 7.4, 14.2, 14.8);
        for (const l of parLines()) {
          if (l.m === 0) { L('par', 'never meets', [3.0, PAR.P[1] + 0.3, 0], { tone: 'gold', alpha: fade(local, 5.6, 6.4, 14.2, 14.8) }); continue; }
          const far = Math.abs(l.meets) > PAR.xMax;
          L(`m${l.m}`, `meets at x = ${l.meets.toFixed(1)}`, [l.b[0] + (far ? -Math.sign(l.meets) * 0.9 : 0), l.b[1] + (far ? 0.3 : -0.35), 0], { tone: 'ember', size: 'xs', alpha: far ? a * span(local, 10.4, 11.2) : a });
        }
        if (key === 'tri') {
          const t = flatTri(TRIO.flat); const al = end(16.4, 17.2); const ang = geometry.flatAngles(t.map(([x, y]) => [x, y]));
          t.forEach((p, i) => L(`t${i}`, deg(ang[i]), [p[0] + (p[0] < 0 ? -0.45 : 0.45), p[1] + (p[1] > 0.5 ? 0.35 : -0.3), 0], { tone: 'gold', size: 'xs', alpha: al }));
          L('sum', sumText(ang), [0, -2.25, 0], { alpha: end(17.4, 18.2) });
        }
        break;
      }
      case 'keystone': {
        const ks = archStone((ARCH.stones - 1) / 2, true);
        L('fifth', 'the fifth', [ks.c[0] + 1.25, ks.c[1] + 0.1, 0], { tone: 'gold', alpha: end(16.4, 17.2) });
        L('four', 'postulates 1 to 4: still standing', [0, ARCH.c[1] - 0.55, 0.4], { alpha: end(17.0, 17.8) });
        L('28', '28 propositions, no fifth needed', [0, ARCH.c[1] - 0.55, 0.4], { tone: 'dim', alpha: fade(local, 1.4, 2.2, 13.8, 14.4) });
        break;
      }
      case 'globe': { const ang = globeAngles('oct', GLOBE, end(8.0, 8.8)); L('sum', sumText(ang), [0, GLOBE.c[1] - GLOBE.R - 0.55, 0.6], { alpha: end(16.6, 17.4) }); break; }
      case 'excess': {
        const which = key === 'globe:small' ? 'small' : 'tilt'; const t0 = which === 'small' ? 12.6 : 2.8;
        const a = fade(local, t0, t0 + 0.8, which === 'tilt' ? 10.2 : scene.dur - 0.8, which === 'tilt' ? 10.8 : scene.dur);
        const ang = globeAngles(which, GLOBE, a);
        L('sum', sumText(ang), [0, GLOBE.c[1] - GLOBE.R - 0.5, 0.6], { alpha: a });
        L('area', `excess ${deg(geometry.excess(ang))} · area ${geometry.sphereArea(ang, 10).toFixed(1)} on a sphere of radius 10`, [0, GLOBE.c[1] - GLOBE.R - 1.0, 0.6], { tone: 'gold', alpha: a * span(local, which === 'tilt' ? 6.0 : 13.0, which === 'tilt' ? 6.8 : 13.8) });
        break;
      }
      case 'saddle': {
        const a = end(9.4, 10.2);
        SADDLE_CORNERS.forEach((p, i) => L(`s${i}`, deg(SADDLE_GEO.angles[i]), [p[0], p[1] + 0.4, p[2]], { tone: 'gold', size: 'xs', alpha: a }));
        L('sum', `measured: ${sumText(SADDLE_GEO.angles)}`, [0, 2.3, -1.5], { alpha: end(10.2, 11.0) });
        break;
      }
      case 'absolute': case 'coda':
        if (key === 'pair') {
          const a = scene.id === 'absolute' ? end(2.4, 3.2) : fade(local, 2.4, 3.2, 8.0, 8.6);
          L('page', 'the page', [PAIR.board.pos[0], PAIR.board.pos[1] - 2.25, 0], { alpha: a });
          L('sphere', 'the sphere', [PAIR.globe.c[0] - 1.2, PAIR.globe.c[1] - PAIR.globe.R - 0.1, 0], { alpha: a }); // beside the stand's post
          if (scene.id === 'absolute') {
            L('f4a', 'two points: one line', [PAIR.board.pos[0], PAIR.board.pos[1] + 2.3, 0], { size: 'xs', alpha: end(5.4, 6.2) });
            L('f4b', 'opposite points: many lines', [PAIR.globe.c[0], PAIR.globe.c[1] + PAIR.globe.R + 0.6, 0], { size: 'xs', alpha: end(5.8, 6.6) });
            L('p5a', 'fifth: one parallel', [PAIR.board.pos[0], PAIR.board.pos[1] - 2.75, 0], { tone: 'gold', alpha: end(1.6, 2.4) });
            L('p5b', 'fifth: no parallel', [PAIR.globe.c[0], -2.3, 0], { tone: 'ember', alpha: end(2.0, 2.8) });
          }
        }
        break;
      case 'twopq': {
        gridLabels(L, key === 'pq2:equals' ? 'equals' : null, end(3.6, 4.4));
        if (key === 'pq2:equals') L('ex', '--p-q--  ⟶  2 + 1 = 2 ?', [cellAt(3, 2)[0] + 2.4, cellAt(3, 2)[1], 0.2], { tone: 'ember', lang: 'zxx', alpha: end(12.6, 13.4) });
        break;
      }
      case 'level': gridLabels(L, key === 'level:atLeast' ? 'atLeast' : 'equals', end(3.2, 4.0)); break;
      case 'complete': gridLabels(L, key === 'pq2:equalsOrOne' ? 'equalsOrOne' : 'atLeast', end(2.6, 3.4)); break;
      case 'choose': gridLabels(L, null, end(2.0, 2.6)); break;
      case 'cycle': {
        const a = end(2.6, 3.4);
        for (const k of ['T', 'Z', 'E']) L(k, k, CYCLE_POS[k], { tone: 'light', size: 'lg', alpha: a, lang: 'zxx' });
        CYCLE_ARROWS.forEach((p, i) => L(`b${i}`, 'b', p[6], { tone: 'gold', size: 'md', alpha: a, lang: 'zxx' }));
        const nums = satisfiable((x, y) => x > y, Array.from({ length: 21 }, (_, i) => i));
        L('chess', 'beats at chess: possible', [0, 3.0, 0], { tone: 'gold', alpha: fade(local, 6.4, 7.2, 9.8, 10.2) });
        L('nums', `bigger than: ${nums} of ${21 ** 3} ways to pick`, [0, 3.2, 0], { tone: 'ember', alpha: end(11.4, 12.2) });
        L('nums2', 'T, Z, E from 0 to 20 work', [0, 2.8, 0], { tone: 'ember', alpha: end(11.4, 12.2) });
        break;
      }
      case 'terms':
        if (key === 'globe:lines') {
          const a = end(9.6, 10.4);
          L('l0', 'a LINE', onGlobe([Math.cos(-0.9), Math.sin(-0.9), 0], GLOBE, 1.16), { tone: 'thread', alpha: a });
          L('l1', 'a LINE', onGlobe([Math.cos(0.7), 0, Math.sin(0.7)], GLOBE, 1.18), { tone: 'thread', alpha: a });
          L('pt', 'one POINT: these two opposite spots', [POINT_PAIR[0][0] + 0.2, POINT_PAIR[0][1] - 0.55, POINT_PAIR[0][2]], { tone: 'gold', alpha: end(12.6, 13.4) });
        }
        break;
      case 'lune': {
        const a = end(3.6, 4.4);
        L('lune', `a lune of ${deg((LUNE * 180) / Math.PI)} on a sphere of radius 1`, [0, GLOBE.c[1] + GLOBE.R + 0.5, 0], { alpha: a });
        L('area', `points counted: area ${LUNE_AREA.toFixed(3)} · 2θR² = ${(2 * LUNE).toFixed(3)}`, [0, GLOBE.c[1] + GLOBE.R + 0.95, 0], { tone: 'gold', alpha: end(9.0, 9.8) });
        break;
      }
      case 'girard': {
        const ang = globeAngles('tilt', GLOBE, end(3.6, 4.4));
        L('area', `counted ${TILT_AREA.toFixed(3)} · (A + B + C − π) R² = ${geometry.excessRad(ang).toFixed(3)}`, [0, GLOBE.c[1] + GLOBE.R + 0.95, 0], { tone: 'gold', alpha: end(12.0, 12.8) });
        L('cover', 'three double lunes: the sphere once,', [0, GLOBE.c[1] + GLOBE.R + 0.55, 0], { tone: 'light', alpha: end(6.0, 6.8) });
        L('cover2', 'the triangle and its twin three times', [0, GLOBE.c[1] + GLOBE.R + 0.2, 0], { tone: 'light', alpha: end(6.0, 6.8) });
        break;
      }
      case 'shelf': case 'records': {
        const broken = brokenBy(key); const rec = scene.id === 'records' && key !== 'shelf' ? SHELF[broken.at(-1)] : null;
        SHELF_GLASS.forEach((g, k) => {
          L(`n${k}`, `${SHELF[k]} Hz`, [g.c[0], POOL_Y - 0.45, 0.4], { tone: broken.includes(k) ? 'ember' : 'light', size: 'xs', alpha: end(3.6, 4.4) });
          if (rec) { const A = amplitude(rec, SHELF[k]); L(`a${k}`, `swings ${A.toFixed(1)}${A > BREAK ? ' · breaks' : ''}`, [g.c[0], g.c[1] + 1.55 + (k % 2) * 0.42, 0], { tone: A > BREAK ? 'ember' : 'dim', size: 'xs', alpha: 1 }); }
        });
        if (rec) L('rec', `a record cut at ${rec} Hz`, [0, 2.6, 0], { tone: 'gold', alpha: 1 });
        break;
      }
      case 'omega': {
        const f = key === 'omega:b' ? OMEGA[1] : OMEGA[0];
        L('tune', key === 'omega:shards' && local > 14 ? `retuned to ${OMEGA[1]} Hz: a record at ${OMEGA[1]} Hz breaks it too` : `tuned to ${f} Hz`, [0, 2.2, 0], { tone: key === 'omega:shards' ? 'ember' : 'light', alpha: end(2.4, 3.0) });
        break;
      }
      case 'goblet': {
        const f = noteAt(local); const A = amplitude(f, GLASS_NOTE);
        if (local > 4.0 && local < 13.0) L('note', `note ${f} Hz · the glass swings ${A.toFixed(1)}${A > BREAK ? ' · past breaking' : ''}`, [0, -1.6, 0.5], { tone: A > BREAK ? 'ember' : 'light', alpha: fade(local, 4.2, 4.8, 12.6, 13.0) });
        L('own', `the glass's own note: ${GLASS_NOTE} Hz`, [GOBLET.c[0], GOBLET.c[1] + 1.95, 0], { tone: 'gold', alpha: fade(local, 5.8, 6.6, 12.6, 13.0) });
        L('map', 'grooves → sound → shaking of the player', [0, 2.6, 0], { tone: 'dim', alpha: fade(local, 1.0, 1.8, 5.0, 5.6) });
        break;
      }
      default: break;
    }
    return out;
  }

  // ---- bodies ----------------------------------------------------------------------------------------------------
  const slab = (s, solid, id = 'board') => ({ id, kind: 'slab', material: 'glass', channel: 1, solid, pos: s.pos, size: s.size });
  const chalk = (paths, solid, id, straight = true) => ({ id, kind: 'tubes', material: 'chalk', channel: 2, solid, paths, thick: 0.035, straight });
  const ball = (g, solid, id = 'globe') => ({ id, kind: 'spheres', material: 'glass', channel: 2, solid, radius: g.R * 0.985, points: [g.c] });
  const arcs = (paths, solid, id = 'arcs') => ({ id, kind: 'tubes', material: 'thread', channel: 3, solid, paths, thick: 0.035 });
  const TRI_ARCS = Object.freeze(Object.fromEntries(Object.keys(TRIANGLES).map((k) => [k, triangleArcs(TRIANGLES[k])])));
  const PAIR_ARCS = triangleArcs(TRIANGLES.oct, PAIR.globe); const SADDLE = saddleLines();
  const FLAT = flatTri(TRIO.flat); const PAIR_FLAT = flatTri(TRIO.flat, { s: 2.2, c: [PAIR.board.pos[0], PAIR.board.pos[1] - 0.1] });
  const PAR_CHALK = [[[-4.4, PAR.yLine, 0.03], [4.4, PAR.yLine, 0.03]], ...parLines().filter((l) => l.m !== 0).map((l) => [l.a, l.b])];
  const PARALLEL = parLines().find((l) => l.m === 0);
  const glassBodies = (g, solid, id) => [
    { id: `${id}-bowl`, kind: 'lens', material: 'glass', channel: 2, solid, pos: [g.c[0], g.c[1] + g.stem / 2, g.c[2]], radius: g.bowl, thick: g.bowl * 1.7, rot: [Math.PI / 2, 0, 0] },
    { id: `${id}-stem`, kind: 'bar', material: 'glass', channel: 2, solid, a: [g.c[0], g.c[1] - g.stem / 2, g.c[2]], b: [g.c[0], g.c[1] + g.stem / 2 - g.bowl * 0.8, g.c[2]], thick: 0.04 },
    { id: `${id}-foot`, kind: 'lens', material: 'glass', channel: 2, solid, pos: [g.c[0], g.c[1] - g.stem / 2 - 0.03, g.c[2]], radius: g.foot, thick: 0.06, rot: [Math.PI / 2, 0, 0] },
  ];
  // ---- what holds things up: thin posts, legs and a hoist; nothing wider than the thing it holds -----------------------
  const FLOOR_Y = -1.9;
  const KEY_W = 0.8; // the keystone a little narrower than its neighbours, so it sits between them without cutting into them
  /** The hoist that lifts the keystone: a thin iron post beside the arch, an arm over the keystone, a chain down to it. */
  const HOIST = Object.freeze({ x: 3.5, y: 3.5 });
  const hoist = (solid, keyTop) => [
    { id: 'hoist-post', kind: 'bar', material: 'iron', channel: 2, solid, a: [HOIST.x, FLOOR_Y, -0.1], b: [HOIST.x, HOIST.y, -0.1], thick: 0.045 },
    { id: 'hoist-arm', kind: 'bar', material: 'iron', channel: 2, solid, a: [HOIST.x, HOIST.y, -0.1], b: [-0.15, HOIST.y, -0.1], thick: 0.035 },
    chain('hoist-chain', [0, HOIST.y - 0.03, -0.05], [0, keyTop + 0.012, -0.05], { material: 'iron', channel: 2, solid, thick: 0.012 }),
  ];
  /** A slate on an easel's two thin legs behind its lower edge, down to the floor (like props.board's legs), so they never cross the drawing. */
  const easel = (id, b, solid) => [-1, 1].map((k) => ({ id: `${id}-leg${k < 0 ? 'L' : 'R'}`, kind: 'bar', material: 'wood', channel: 1, solid,
    a: [b.pos[0] + k * b.size[0] * 0.36, b.pos[1] - b.size[1] / 2 + 0.25, b.pos[2] - b.size[2] / 2 - 0.045], b: [b.pos[0] + k * b.size[0] * 0.46, FLOOR_Y, b.pos[2] - 0.45], thick: 0.035 }));
  /** A globe on a thin brass post and a round foot. */
  const globeStand = (id, g, solid) => [
    { id: `${id}-post`, kind: 'bar', material: 'brass', channel: 2, solid, a: [g.c[0], FLOOR_Y + 0.05, g.c[2]], b: [g.c[0], g.c[1] - g.R * 0.985 + 0.01, g.c[2]], thick: 0.05 },
    { id: `${id}-foot`, kind: 'disc', material: 'brass', channel: 2, solid, pos: [g.c[0], FLOOR_Y + 0.025, g.c[2]], radius: 0.42, thick: 0.05, rot: [-Math.PI / 2, 0, 0] },
  ];
  /** The fabric is stretched over four thin wooden corner posts. */
  const SADDLE_FOUR = [SADDLE[0][0], SADDLE[0].at(-1), SADDLE.at(-2)[0], SADDLE.at(-2).at(-1)];
  const saddlePosts = (solid) => SADDLE_FOUR.map((p, i) => ({ id: `saddle-post${'ABCD'[i]}`, kind: 'bar', material: 'wood', channel: 3, solid, a: [p[0], FLOOR_Y, p[2]], b: [p[0], p[1] - 0.02, p[2]], thick: 0.035 }));
  /** The spirit level on two thin iron posts, set between the grid's columns. */
  const levelPosts = (solid) => [-2.18, 2.52].flatMap((x, i) => { const top = LEVEL.a[1] - LEVEL.thick; const s = i ? 'R' : 'L'; return [
    { id: `levelstand-post${s}`, kind: 'bar', material: 'iron', channel: 2, solid, a: [x, FLOOR_Y, 0], b: [x, top - 0.06, 0], thick: 0.025 },
    { id: `levelstand-cradle${s}`, kind: 'bar', material: 'iron', channel: 2, solid, a: [x - 0.22, top - 0.03, 0], b: [x + 0.22, top - 0.03, 0], thick: 0.03 }]; });
  /** A glass's bowl (an egg of glass round its stem and foot) rests in a thin brass ring on three thin legs, an egg-cup
   *  tripod under the bowl's lowest curve: bowl { pos, radius, thick } as the lens it is. */
  const tripod = (id, bowl, solid) => {
    const [x, y, z] = bowl.pos; const R = bowl.radius; const T = bowl.thick; const r = Math.min(0.22, R * 0.4); const t = 0.018;
    const yc = y - T * Math.sqrt(1 - (r / R) ** 2) - t * 0.6;
    return [
      { id: `${id}-ring`, kind: 'ring', material: 'brass', channel: 2, solid, pos: [x, yc, z], radius: r, thick: t, rot: [Math.PI / 2, 0, 0] },
      ...[0, 1, 2].map((i) => { const a = Math.PI / 2 + (i * 2 * Math.PI) / 3; return { id: `${id}-leg${i}`, kind: 'bar', material: 'brass', channel: 2, solid, a: [x + r * Math.cos(a), yc - t, z + r * Math.sin(a)], b: [x + (r + 0.3) * Math.cos(a), FLOOR_Y, z + (r + 0.3) * Math.sin(a)], thick: 0.016 }; }),
    ];
  };

  const level = (local, solid, reading) => {
    const x = sway(settle(1.7, bubbleAt(verdict(reading).falseTheorems), local, 1.1), local - 1.6, 0.05);
    return [{ id: 'tube', kind: 'bar', material: 'glass', channel: 2, solid, a: LEVEL.a, b: LEVEL.b, thick: LEVEL.thick }, ...levelPosts(solid),
      { id: 'bubble', kind: 'spheres', material: 'glass', channel: 3, solid, radius: LEVEL.bubble, points: [[x, LEVEL.a[1] + 0.05, 0]] }];
  };

  function bodiesAt(scene, local, t = 0) {
    const key = current(scene, local)?.key; const s = shotSolid(scene, local); const out = [];
    switch (scene.id) {
      case 'postulates':
        out.push(slab(BOARD, solidity(local, 4.2)));
        if (key === 'post:line') out.push(chalk([longLine()], s, 'line'), { id: 'ruler', kind: 'bar', material: 'brass', channel: 3, solid: s, a: RULER.a, b: RULER.b, thick: 0.09 });
        if (key === 'post:circle') out.push(chalk([longLine()], s, 'line'), chalk([circlePoly([0.9, 0.1, 0.03], 1.7)], s, 'circle', false));
        break;
      case 'fifth':
        out.push(slab(BOARD, solidity(local, -2, scene.dur + 0.05)));
        if (key === 'par') out.push(chalk(PAR_CHALK, s, 'par'), { id: 'parallel', kind: 'tubes', material: 'brass', channel: 3, solid: s, paths: [[PARALLEL.a, PARALLEL.b]], thick: 0.04, straight: true });
        if (key === 'tri') out.push(chalk([[FLAT[0], FLAT[1], FLAT[2], FLAT[0]]], s, 'tri'));
        break;
      case 'keystone': {
        const solid = solidity(local, 4.0, scene.dur + 0.05); const [w, h, d] = ARCH.size;
        for (let i = 0; i < ARCH.stones; i += 1) {
          const st = archStone(i, false);
          if (!st.key) { out.push({ id: `stone${i}`, kind: 'slab', material: 'stone', channel: 2, solid, pos: st.c, size: [w, h, d], rot: [0, 0, st.rot] }); continue; }
          const o = archStone(i, true); const u = local < 14.6 ? 0 : settle(0, 1, local - 14.6, 1.6); const ky = st.c[1] + (o.c[1] - st.c[1]) * u;
          out.push({ id: 'keystone', kind: 'slab', material: 'stone', channel: 3, solid, pos: [st.c[0], ky, 0], size: [KEY_W, h, d], rot: [0, 0, sway(st.rot + (o.rot - st.rot) * u, local - 16.4, 0.04)] });
          out.push(...hoist(solidity(local, 13.6, scene.dur + 0.05) * (solid > 0 ? 1 : 0), ky + h / 2));
        }
        break;
      }
      case 'globe': out.push(ball(GLOBE, solidity(local, 4.2)), arcs(TRI_ARCS.oct, s)); break;
      case 'excess': out.push(ball(GLOBE, solidity(local, -2, scene.dur + 0.05)), arcs(TRI_ARCS[key === 'globe:small' ? 'small' : 'tilt'], s, `arcs-${key}`)); break;
      case 'saddle':
        out.push({ id: 'fabric', kind: 'tubes', material: 'thread', channel: 3, solid: s, paths: SADDLE, thick: 0.02 });
        SADDLE_SIDES.forEach((p, i) => out.push({ id: `geo${i}`, kind: 'band', material: 'gold', channel: 3, solid: s, path: p, width: 0.07, twist: 0, closed: false }));
        out.push(...saddlePosts(s));
        break;
      case 'absolute': case 'coda':
        if (key === 'pair') out.push(slab(PAIR.board, s, 'board-s'), ...easel('pagestand', PAIR.board, s), chalk([[PAIR_FLAT[0], PAIR_FLAT[1], PAIR_FLAT[2], PAIR_FLAT[0]]], s, 'tri-s'), ball(PAIR.globe, s, 'globe-s'), ...globeStand('globestand', PAIR.globe, s), arcs(PAIR_ARCS, s, 'arcs-s'));
        break;
      case 'twopq': case 'complete': case 'choose': out.push(slab(BOARD, solidity(local, scene.id === 'twopq' ? 3.6 : scene.id === 'complete' ? 2.8 : -2, scene.id === 'complete' ? Infinity : scene.dur + 0.05))); break;
      case 'level': {
        const reading = key === 'level:atLeast' ? 'atLeast' : 'equals'; const t0 = reading === 'atLeast' ? 7.6 : 3.4;
        out.push(...level(local - t0, solidity(local, 3.4, scene.dur + 0.05), reading));
        break;
      }
      case 'cycle': {
        const solid = solidity(local, 3.4, scene.dur + 0.05);
        for (const k of ['T', 'Z', 'E']) out.push({ id: `stone${k}`, kind: 'disc', material: 'stone', channel: 2, solid, pos: [...CYCLE_POS[k].slice(0, 2), -0.1], radius: 0.55, thick: 0.18, float: 'a diagram: the three theorems as stones in a ring' });
        out.push({ id: 'arrows', kind: 'tubes', material: 'brass', channel: 3, solid, paths: CYCLE_ARROWS, thick: 0.04, float: 'a diagram: the arrows of b between the stones' });
        break;
      }
      case 'terms':
        if (key === 'word') out.push(slab(BOARD, s), chalk([[[-1.9, -1.3, 0.03], [1.9, -1.3, 0.03]]], s, 'under'),
          { id: 'point', kind: 'text', text: 'POINT', pos: [0, 1.3, 0.04], height: 1.15, font: 'serif', material: 'chalk', channel: 3, solid: s },
          { id: 'line', kind: 'text', text: 'LINE', pos: [0, -0.5, 0.04], height: 1.15, font: 'serif', material: 'chalk', channel: 3, solid: s });
        else out.push(ball(GLOBE, s), arcs(GLOBE_LINES, s, 'lines'), { id: 'point', kind: 'spheres', material: 'gold', channel: 3, solid: s, radius: 0.09, points: POINT_PAIR });
        break;
      case 'lune': out.push(ball(GLOBE, s), ...LUNE_EDGES.map((p, i) => ({ id: `edge${i}`, kind: 'band', material: 'brass', channel: 3, solid: s, path: p, width: 0.06, twist: 0, closed: false }))); break;
      case 'girard': out.push(ball(GLOBE, s), ...SIDE_CIRCLES.map((p, i) => ({ id: `circle${i}`, kind: 'band', material: 'gold', channel: 3, solid: s, path: p, width: 0.05, twist: 0, closed: true }))); break;
      case 'shelf': case 'records': {
        const broken = brokenBy(key); const next = scene.shots.find((x) => x.at > local);
        const goingNext = brokenBy(next?.key);
        SHELF_GLASS.forEach((g, k) => {
          if (broken.includes(k)) return;
          const solid = solidity(local, scene.id === 'shelf' ? 3.8 : -2, goingNext.includes(k) ? next.at + 0.05 : Infinity);
          const gl = glassBodies(g, solid, `g${k}`); out.push(...gl, ...tripod(`g${k}rest`, gl[0], solid));
        });
        const last = broken.at(-1); const sh = current(scene, local) ?? { at: 0 };
        out.push({ id: 'pool', kind: 'water', material: 'water', channel: 1, solid: 1, pos: [0, POOL_Y, 0], radius: 10, ...(last !== undefined ? { ripple: [SHELF_GLASS[last].c[0], 0.3, t - local + sh.at, 0.8] } : {}) });
        break;
      }
      case 'omega': {
        const g = key === 'omega:b' ? OMEGA_GLASS.b : OMEGA_GLASS.a; const sh = current(scene, local); const next = scene.shots.find((x) => x.at > local);
        if (sh && key !== 'omega:shards') { const gl = glassBodies(g, solidity(local, sh.at + sh.dur, next ? next.at + 0.05 : scene.dur + 0.05), 'og'); out.push(...gl, ...tripod('ogrest', gl[0], gl[0].solid)); }
        const breaks = scene.shots.filter((x) => x.key === 'omega:shards').map((x) => x.at);
        TALLY.forEach((p, k) => out.push({ id: `tally${k}`, kind: 'tubes', material: 'chalk', channel: 3, solid: breaks[k] === undefined ? 0 : solidity(local, breaks[k] + 0.6, scene.dur + 0.05), paths: [p], thick: 0.05, straight: true, float: 'a diagram: the tally of broken glasses, one chalk stroke each' }));
        out.push({ id: 'pool', kind: 'water', material: 'water', channel: 1, solid: 1, pos: [0, POOL_Y, 0], radius: 10 });
        break;
      }
      case 'goblet': {
        if (key !== 'goblet') break;
        const solid = solidity(local, 3.8, 13.05); const f = noteAt(local); const A = Math.min(BREAK * 1.2, amplitude(f, GLASS_NOTE));
        const dx = local > 4.0 ? 0.004 * A * Math.sin(local * 2 * Math.PI * 7) : 0; const { c, bowl, stem, foot } = GOBLET;
        out.push({ id: 'bowl', kind: 'lens', material: 'glass', channel: 2, solid, pos: [c[0] + dx, c[1] + stem / 2, c[2]], radius: bowl, thick: bowl * 1.7, rot: [Math.PI / 2, 0, 0] });
        out.push({ id: 'stem', kind: 'bar', material: 'glass', channel: 2, solid, a: [c[0] + dx * 0.5, c[1] - stem / 2, c[2]], b: [c[0] + dx, c[1] + stem / 2 - bowl * 0.8, c[2]], thick: 0.05 });
        out.push({ id: 'foot', kind: 'lens', material: 'glass', channel: 2, solid, pos: [c[0], c[1] - stem / 2 - 0.05, c[2]], radius: foot, thick: 0.08, rot: [Math.PI / 2, 0, 0] });
        out.push(...tripod('gobletrest', { pos: [c[0], c[1] + stem / 2, c[2]], radius: bowl, thick: bowl * 1.7 }, solid));
        break;
      }
      default: break;
    }
    return out;
  }

  const film = makeFilm({ play, forms: F, labelsAt, bodiesAt, credit, index });

  /** A frame of the hold: the grid read the learner's way, with its verdict. */
  function holdFrame(state, prevState, mix, time) {
    const r = READINGS[state] ? state : 'none'; const p = READINGS[prevState] ? prevState : 'none';
    const labels = []; gridLabels((id, text, at, o = {}) => labels.push({ id, text, at, tone: 'light', size: 'sm', alpha: 1, ...o }), r === 'none' ? null : r, 1);
    return {
      from: F.get(`pq2:${p}`), to: F.get(`pq2:${r}`), fromKey: `pq2:${p}`, toKey: `pq2:${r}`,
      mix, lift: 0.3, stagger: 0.3, jitter: 1, time, size: 6, glow: 1,
      camera: { ...drift(GRID_CAMERA, time, 0.5), phone: { ...GRID_CAMERA.phone, weight: 1, hold: true } }, labels, bodies: [slab(BOARD, 1)],
    };
  }
  return play === PLAY ? { ...film, hold: HOLD, holdFrame } : film;
}
