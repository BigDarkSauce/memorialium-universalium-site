/**
 * Episode 3 of the GEB cinema, "Figure and ground": the screenplay (ep03-play.js) and its formations (ep03-forms.js) made
 * into a pure function of time by js/cinema/film.js, with labels pinned to the pieces and the solid bodies of each moment:
 * the lace's thread (tubes), the island's sea (water) and coast (tubes), the net (tubes) and its glass beads (spheres), the
 * primes cast in wax (slabs), the sieve's iron mesh (grid). The hold lets the learner sort eight strings (holdFrame).
 * Every count in a label is computed (js/core/geb/figure-cinema.js, ep03-rigor.js).
 *
 *   makeEpisode({ glyph?, n? }) -> { play, ep, frameAt(t), holdFrame(state, prev, mix, time), index, holds, hold, credit, forms }
 */
import { span } from '../../core/cinema/timeline.js';
import { solidity } from '../../core/cinema/bodies.js';
import { miu } from '../../core/geb/index.js';
import { inside, puzzleTone, raster, shapes } from '../../core/geb/figure-cinema.js';
import { drift } from '../camera.js';
import { board } from '../../core/cinema/props.js';
import { glyphPoints } from '../glyphs.js';
import { makeFilm } from '../film.js';
import { PLAY, INDEX, CREDIT, HOLD } from './ep03-play.js';
import { createForms, APART, SEA_Y, ISLE_S, TILE_S, TILE_N, numberAt, netBeads, testBeads, NET_LINES, BEAD_R, BLOCK, FIGFIG, ffAt, tableAt, FLIP_Y, lineAt } from './ep03-forms.js';
import { listed, listedAfter, SIEVED, SORTED, sieveSide, NUMBERS, C_SET, P_SET, rectangleOf, TILE_OPTS, SIEVE_ROWS, diagonal, DERIVED } from './ep03-rigor.js';

const fade = (local, a, b, c = Infinity, d = Infinity) => span(local, a, b) * (1 - span(local, c, d));
const ease = (u) => u * u * (3 - 2 * u);
const RES = 96;
/** Where a string's count stands above (or below) it: neighbours in a row are put at two heights, or one above and one
 *  below, so their counts never touch, even on a phone. Unsorted strings stand in two rows, sorted ones behind (counts above) and
 *  in front (counts below, clear of the strings behind). */
const countLift = (i, spot, sorted) => (!sorted ? (i % 4 === 2 ? -0.42 : 0.5) : spot[2] < 0 ? (i % 4 === 2 ? 1.1 : 0.5) : (i % 4 === 3 ? -1.0 : -0.45));
const TILE_REGIONS = shapes(raster(puzzleTone(TILE_N, TILE_OPTS), RES), RES, { minHole: 12 }).filter((r) => r.cells > 40);
// the phone frames the sorted strings below the mesh, with room above them for their counts
const HOLD_CAMERA = Object.freeze({ pos: [3.4, 2.2, 9.8], look: [0, 0, 0], fov: 42, span: 10, phone: Object.freeze({ look: [0.15, -0.7, 0], span: 7.2 }) });

export function makeEpisode({ glyph = glyphPoints, n = 12000, play = PLAY, index = INDEX, credit = CREDIT } = {}) {
  const F = createForms({ glyph, n });
  const ISLE_REGIONS = shapes(raster((p) => (inside(F.island, p) ? 1 : 0), RES), RES);
  const seaEdges = 1 + ISLE_REGIONS.find((r) => r.tone === 0).holes;
  const landEdges = 1 + ISLE_REGIONS.find((r) => r.tone === 1).holes;
  const turned = (p, dx) => [-p[0] + dx, 2 * 0.4 - p[1], p[2]];
  const shift = (p, dx) => [p[0] + dx, p[1], p[2]];
  const current = (scene, local) => scene.shots.filter((s) => s.at <= local).at(-1) ?? null;

  function labelsAt(scene, local) {
    const out = [];
    const L = (id, text, at, o = {}) => out.push({ id, text, at, tone: 'light', size: 'sm', alpha: 1, ...o });
    const end = (a, b) => fade(local, a, b, scene.dur - 0.8, scene.dur);
    const key = current(scene, local)?.key;
    if (scene.id === 'names') {
      L('fig', 'figure', F.figureCentre, { size: 'md', alpha: end(0.8, 1.6) });
      L('grd', 'ground', F.groundCentre, { tone: 'dim', size: 'md', alpha: end(0.8, 1.6) });
      L('edge', 'the edge: neither', [F.curveMid[0] + 2.6, F.curveMid[1] - 0.1, 0], { tone: 'gold', alpha: end(5.2, 6.0) });
    }
    if (scene.id === 'twins') {
      L('fig', 'figure', shift(F.figureCentre, -APART), { alpha: end(2.2, 3.0) });
      L('grd', local < 6.6 ? 'ground' : 'ground, turned', local < 6.6 ? shift(F.groundCentre, APART) : turned(F.groundCentre, APART), { tone: 'dim', alpha: fade(local, 2.2, 3.0, 9.6, 10.2) });
      L('same', 'the same shape', [-APART, 0.4 - 2.4, 0], { tone: 'gold', alpha: end(12.4, 13.2) });
    }
    if (scene.id === 'negative') {
      const a = end(7.4, 8.2);
      L('fig', 'figure now', F.groundCentre, { alpha: a });
      L('grd', 'ground now', F.figureCentre, { tone: 'dim', alpha: a });
    }
    if (scene.id === 'lace' || (scene.id === 'both' && local < 8)) {
      const light = TILE_REGIONS.filter((r) => r.tone === 1).length; const dark = TILE_REGIONS.filter((r) => r.tone === 0).length;
      const a = scene.id === 'lace' ? end(10.4, 11.2) : fade(local, 2.4, 3.2, 7.4, 8.0);
      L('count', `${light} light tiles · ${dark} dark tiles · one shape · ${TILE_REGIONS.reduce((s, r) => s + r.holes, 0)} holes`, [0, 0.4 + TILE_S / 2 + 0.45, 0], { tone: 'thread', alpha: a });
    }
    if (scene.id === 'island' || (scene.id === 'both' && local >= 8.6)) {
      const a = scene.id === 'island' ? end(5.0, 5.8) : end(11.6, 12.4);
      L('land', `island: ${landEdges} edge`, [0, SEA_Y + 0.5, 0], { tone: 'gold', alpha: a });
      L('sea', `sea: ${seaEdges} edges`, [ISLE_S / 2 - 0.5, SEA_Y + 0.25, -ISLE_S / 2 + 0.4], { alpha: a });
      if (scene.id === 'both') L('nolist', 'ground: leftover', [-ISLE_S / 2 + 0.7, SEA_Y + 0.25, -ISLE_S / 2 + 0.4], { tone: 'ember', alpha: end(12.2, 13.0) });
    }
    if (scene.id === 'net') {
      if (key === 'net:12' || key === 'net:7') {
        const z = key === 'net:12' ? 12 : 7; const r = rectangleOf(z);
        L('rect', r ? `${r[0]} × ${r[1]} = ${z}: caught · C-theorem` : `${z}: no rectangle · slips through`, [0, -0.9, 0.3], { tone: r ? 'gold' : 'ember', alpha: key === 'net:12' ? fade(local, 2.6, 3.4, 7.2, 7.6) : fade(local, 9.4, 10.2, 12.0, 12.4) });
        if (z === 12) L('tq', '---t----q------------', [0, 2.55, 0], { tone: 'light', lang: 'zxx', alpha: fade(local, 4.4, 5.2, 7.2, 7.6) });
      }
    }
    if (scene.id === 'primes') {
      const d = [2, 3, 4, 5, 6].find((x, i) => local >= 5.8 + i * 1.6 && local < 5.8 + (i + 1) * 1.6) ?? (local >= 5.8 + 5 * 1.6 && local < 15 ? 6 : null);
      if (d) L('dnd', `${d} does not divide 7: 7 = ${Math.floor(7 / d)} × ${d} + ${7 % d}`, [0, -0.2, 0.3], { tone: 'gold', alpha: fade(local, 6.2, 6.8, 14.4, 15.0) });
      if (local >= 12.6 && local < 15) L('df', '7 is divisor-free up to 6: P-theorem', [0, 2.55, 0], { tone: 'light', alpha: fade(local, 12.6, 13.2, 14.4, 15.0) });
    }
    if (scene.id === 'list') {
      const k = scene.shots.filter((s) => s.at + s.dur * 0.6 <= local).length;
      listed(k).forEach((s, r) => { const c = F.listRows(r); L(`n${r}`, `${r + 1}.`, [c[0] - s.length * 0.23 - 0.5, c[1], 0], { tone: 'dim', size: 'xs', alpha: end(0, 0.3) }); });
    }
    if (scene.id === 'wait') {
      const step = Math.min(listedAfter.length - 1, Math.max(0, Math.floor((local - 2.0) / 1.6)));
      L('count', `after ${step} steps: ${listedAfter[step]} theorems listed, MU not among them`, [0, -1.3, 1.2], { alpha: end(2.4, 3.0) });
      L('mu', 'MU?', [5.4, 1.7, -0.4], { tone: 'ember', alpha: end(3.0, 3.8) });
      L('len', `lengths in order listed: ${listed(8).map((s) => s.length).join(' ')}`, [0, 3.0, 0], { tone: 'dim', alpha: end(5.8, 6.6) });
    }
    if (scene.id === 'sieve') {
      const sorted = local >= 9.6; const spots = F.sieveSpots(sorted);
      SIEVED.forEach((s, i) => {
        const c = miu.countI(s);
        L(`r${i}`, `${c} I · ${c % 3} left`, [spots[i][0], spots[i][1] + countLift(i, spots[i], sorted), spots[i][2]], { tone: sieveSide(s) === 'through' ? 'gold' : 'ember', size: 'xs', alpha: sorted ? end(10.0, 10.8) : fade(local, 4.6, 5.4, 6.2, 6.6) });
      });
      L('t', 'through: theorems', [0, 0.8, -1.4], { tone: 'gold', alpha: end(11.0, 11.8) });
      L('s', 'stays: not theorems', [0, -2.9, 1.4], { tone: 'ember', alpha: end(11.4, 12.2) });
    }
    if (scene.id === 'table' || scene.id === 'flip') {
      const a = end(2.8, 3.6);
      SIEVE_ROWS.forEach((row, r) => L(`row${r}`, row.name, [tableAt(r, 0)[0] - 1.45, tableAt(r, 0)[1], 0], { tone: 'dim', size: 'xs', alpha: a }));
      for (let c = 0; c < 8; c += 1) L(`col${c}`, String(c), [tableAt(0, c)[0], tableAt(0, c)[1] + 0.48, 0], { tone: 'light', size: 'xs', alpha: a });
      if (scene.id === 'flip') {
        const D = diagonal(SIEVE_ROWS);
        L('flipname', 'the diagonal, flipped', [tableAt(0, 0)[0] - 1.45, FLIP_Y, 0], { tone: 'gold', size: 'xs', alpha: end(4.0, 4.8) });
        L('list', `flipped set: ${D.map((on, i) => (on ? i : null)).filter((x) => x !== null).join(', ')}`, [0.3, tableAt(0, 0)[1] + 1.3, 0], { tone: 'gold', alpha: end(9.0, 9.8) });
        L('list2', 'it differs from every row', [0.3, tableAt(0, 0)[1] + 0.9, 0], { tone: 'gold', alpha: end(9.0, 9.8) });
      }
    }
    if (scene.id === 'dnd' || scene.id === 'climb') {
      const [a0, b0] = scene.id === 'dnd' ? [0, 4] : [4, 11];
      DERIVED.slice(a0, b0).forEach(({ why, line }, k) => L(`why${k}`, why, [lineAt(k)[0] + line.length * 0.21 + 2.4, lineAt(k)[1], 0], { tone: 'dim', size: 'xs', alpha: end(3.6 + 0.4 * k, 4.2 + 0.4 * k) }));
    }
    if (scene.id === 'figfig') {
      const { R, S } = FIGFIG; const a = end(3.4, 4.2);
      // the early numbers stand close together, so every other one is written below the line, steps likewise
      const side = (k) => (k % 2 ? -1 : 1);
      R.slice(0, 9).forEach((r, k) => L(`R${k}`, String(r), [ffAt(r)[0], ffAt(r)[1] + 0.32 * side(k), 0], { tone: 'light', size: 'xs', alpha: a }));
      R.slice(0, 7).forEach((r, k) => L(`S${k}`, `+${S[k]}`, [(ffAt(r)[0] + ffAt(R[k + 1])[0]) / 2, ffAt(r)[1] + side(k) * (0.32 + 0.18 * Math.sqrt(S[k]) + 0.25), 0], { tone: 'gold', size: 'xs', alpha: end(5.8, 6.6) }));
    }
    return out;
  }

  // ---- bodies ----------------------------------------------------------------------------------------------------
  function shotSolid(scene, local) {
    const cur = current(scene, local); if (!cur) return 0;
    const next = scene.shots.find((s) => s.at > cur.at);
    return solidity(local, cur.at + cur.dur, Math.min(next ? next.at + 0.05 : Infinity, scene.dur + 0.05));
  }
  const lace = (solid) => [{ id: 'lace', kind: 'tubes', material: 'thread', channel: 2, solid, paths: F.tilePaths, thick: 0.03 }, { id: 'frame', kind: 'tubes', material: 'thread', channel: 2, solid, paths: F.tileFrame, thick: 0.03, straight: true }];
  // the sea is drawn as grains; the coast and rim threads are lines drawn on it
  const FLOOR_Y = -1.9;
  const sea = (solid, t0) => [
    { id: 'sea', kind: 'water', material: 'water', channel: 1, solid, pos: [0, SEA_Y, 0], radius: 14, ripple: [0.4, 0.6, t0, 0.6] },
    { id: 'coast', kind: 'tubes', material: 'thread', channel: 2, solid, paths: [F.islandPaths[0]], thick: 0.035, float: 'the coast drawn as a thread on a sea of grains' },
    { id: 'rim', kind: 'tubes', material: 'thread', channel: 2, solid, paths: [F.islandPaths[1]], thick: 0.035, straight: true, float: 'the rim drawn as a thread on a sea of grains' },
  ];
  const mesh = (solid) => { const M = F.MESH; return { id: 'mesh', kind: 'grid', material: 'iron', channel: 2, solid, xs: M.xs, ys: M.ys, z: M.z, thick: 0.028 }; };
  const netBody = (solid) => ({ id: 'net', kind: 'tubes', material: 'thread', channel: 2, solid, paths: NET_LINES, thick: 0.022, straight: true });
  // the net is strung between two posts; what slips through lands on a low bench below it
  const NET_X = NET_LINES.at(-1)[1][0]; const NET_TOP = NET_LINES[0][1][1];
  const netStand = (solid) => [
    ...[-1, 1].map((k) => ({ id: `net-post${k < 0 ? 'L' : 'R'}`, kind: 'bar', material: 'wood', channel: 2, solid, a: [k * (NET_X + 0.06), FLOOR_Y, 0], b: [k * (NET_X + 0.06), NET_TOP + 0.12, 0], thick: 0.045 })),
    { id: 'net-bench', kind: 'slab', material: 'wood', channel: 2, solid, pos: [0, (FLOOR_Y + netBeads(7)[0][1] - BEAD_R) / 2, 0], size: [3.0, netBeads(7)[0][1] - BEAD_R - FLOOR_Y, 0.6] },
  ];
  // the number line rests on a stone ledge: sand heaps for the composites, wax casts for the primes
  /** Each number carved on the ledge's face below its heap or cast, in the colour its tone gives it. */
  const INK = { light: 'chalk', ember: 'rust', gold: 'gold', dim: 'iron' };
  const carved = (solid, tone, text = String) => NUMBERS.map((z) => ({ id: `line-n${z}`, kind: 'text', text: text(z), font: 'mono', height: 0.2, material: INK[tone(z)], channel: 1, solid, pos: [numberAt(z)[0], numberAt(z)[1] - 0.3, 0.31] }));
  const ledgeOnly = (solid) => ({ id: 'line-ledge', kind: 'slab', material: 'stone', channel: 1, solid, pos: [0, (FLOOR_Y + numberAt(2)[1]) / 2, 0], size: [numberAt(31)[0] - numberAt(2)[0] + 0.6, numberAt(2)[1] - FLOOR_Y, 0.5] });
  const ledge = ledgeOnly;
  // the trial division is laid out on a slate: the beads rest against its face
  const testBoard = (solid) => board('test-board', { pos: [0, 0.95, -BEAD_R - 0.02], size: [3.4, 2.1], floorY: FLOOR_Y, solid, channel: 3 }).pieces;
  /** A body that moves dissolves into its grains on the way and solidifies where it lands. */
  const settle = (u, moving) => (moving ? span(u, 0.8, 1) : 1);
  const beadBody = (points, solid) => ({ id: 'beads', kind: 'spheres', material: 'glass', channel: 3, solid, radius: BEAD_R, points });
  /** Bead centres of a shot key, if it has beads. */
  const beadsOf = (key) => { if (/^net:/.test(key)) return netBeads(+key.slice(4)); const m = /^test:7(?::(\d))?$/.exec(key ?? ''); if (m) return m[1] ? testBeads(7, +m[1]) : Array.from({ length: 7 }, (_, k) => [(k - 3) * 0.48, 1.0, 0]); return null; };
  const PRIMES = NUMBERS.filter((z) => P_SET.includes(z));
  /** The strings of the sieve and of the hold, cast in metal once gathered: gold for a theorem, rust for the rest. */
  const cast = (s, pos, height, solid, id, waiting = false) => ({ id, kind: 'text', text: s, pos: [pos[0], pos[1], pos[2] + 0.03], height, font: 'mono', material: waiting ? 'brass' : sieveSide(s) === 'through' ? 'gold' : 'rust', channel: 3, solid });
  const sieveTexts = (sorted, solid) => { const spots = F.sieveSpots(sorted); return SIEVED.map((s, i) => cast(s, spots[i], 0.44, solid, `s${i}`)); };
  const sortTexts = (k, solid) => { const spots = F.sortSpots(k); return SORTED.map((s, i) => (spots[i] ? cast(s, spots[i], i === k ? 0.62 : 0.46, solid, `h${i}`, i === k) : null)).filter(Boolean); };

  function bodiesAt(scene, local, t) {
    const key = current(scene, local)?.key;
    if (scene.id === 'lace' || (scene.id === 'both' && key === 'tile')) return lace(shotSolid(scene, local));
    if (scene.id === 'island' || (scene.id === 'both' && key === 'island')) return sea(shotSolid(scene, local), t - local + (scene.id === 'island' ? 6 : 12));
    if (scene.id === 'table' || scene.id === 'flip') {
      const s = shotSolid(scene, local); const sz = 0.55; const lines = [];
      for (let c = 0; c <= 8; c += 1) lines.push([[-1.6 + (c - 0.5) * sz, 2.45, 0], [-1.6 + (c - 0.5) * sz, 2.2 - 3.75, 0]]);
      for (let r = 0; r <= 8; r += 1) lines.push([[-1.6 - 0.5 * sz, 2.45 - r * 0.5, 0], [-1.6 + 7.5 * sz, 2.45 - r * 0.5, 0]]);
      return [{ id: 'table', kind: 'tubes', material: 'thread', channel: 2, solid: s, paths: lines, thick: 0.018, straight: true, float: 'a diagram: the table of sieves, its rows and columns drawn in thread' }];
    }
    if (scene.id === 'dnd' || scene.id === 'climb') {
      const [a0, b0] = scene.id === 'dnd' ? [0, 4] : [4, 11]; const s = shotSolid(scene, local);
      return DERIVED.slice(a0, b0).map(({ line }, k) => ({ id: `d${a0 + k}`, kind: 'text', text: line, pos: lineAt(k), height: 0.34, font: 'mono', align: 'left', material: 'brass', channel: 3, solid: s }));
    }
    if (scene.id === 'sieve') return [mesh(solidity(local, 3.2, scene.dur + 0.05)), ...sieveTexts(key === 'sieve:sort', shotSolid(scene, local))];
    if (scene.id === 'sort') return [mesh(solidity(local, -2, scene.dur + 0.05)), ...sortTexts(SORTED.length, shotSolid(scene, local))];
    if (scene.id === 'net' && (key === 'net:12' || key === 'net:7')) {
      // the net stays while its beads rearrange; the beads move with the grains they stand for
      const s = solidity(local, 3.2, 12.45); const sh = current(scene, local); const prev = scene.shots[scene.shots.indexOf(sh) - 1];
      const to = beadsOf(sh.key); const from = prev ? beadsOf(prev.key) : to; const u = ease(Math.min(1, Math.max(0, (local - sh.at) / sh.dur)));
      const pts = to.map((p, k) => { const q = from?.[k] ?? p; return p.map((x, d) => q[d] + (x - q[d]) * u); });
      return [netBody(s), ...netStand(s), beadBody(pts, s * settle(u, from !== to && sh.key !== prev?.key))];
    }
    if (scene.id === 'net' && key === 'numbers:C') { const s = shotSolid(scene, local); return [ledge(s), ...carved(s, (z) => (C_SET.includes(z) ? 'light' : 'ember'))]; }
    if (scene.id === 'illegal') return [ledge(1), ...carved(1, (z) => (P_SET.includes(z) ? 'ember' : 'light'), (z) => (P_SET.includes(z) ? `${z}?` : String(z)))];
    if (scene.id === 'primes') {
      if (!key) return [];
      if (key !== 'numbers:P') {
        const sh = current(scene, local); const prev = scene.shots[scene.shots.indexOf(sh) - 1];
        const to = beadsOf(sh.key); const from = prev ? beadsOf(prev.key) : to; const u = ease(Math.min(1, Math.max(0, (local - sh.at) / sh.dur)));
        const s = solidity(local, 3.0, 15.05);
        return [...testBoard(s), beadBody(to.map((p, k) => p.map((x, d) => from[k][d] + (x - from[k][d]) * u)), s)];
      }
      const s = shotSolid(scene, local);
      return [ledge(s), ...carved(s, (z) => (P_SET.includes(z) ? 'gold' : 'dim')), ...PRIMES.map((z) => { const c = numberAt(z); return { id: `wax${z}`, kind: 'slab', material: 'wax', channel: 2, solid: s, pos: [c[0], c[1] + BLOCK.h / 2, 0], size: [BLOCK.w, BLOCK.h, BLOCK.d] }; })];
    }
    return [];
  }

  const film = makeFilm({ play, forms: F, labelsAt, bodiesAt, credit, index });

  /** A frame of the hold: k strings sorted; the k-th waits above the mesh with its count of I shown once it is placed. */
  function holdFrame(state, prevState, mix, time) {
    const k = Math.max(0, Math.min(SORTED.length, Number(state) || 0)); const p = Math.max(0, Math.min(SORTED.length, Number(prevState) || 0));
    const spots = F.sortSpots(k);
    const labels = SORTED.slice(0, k).map((s, i) => ({ id: `h${i}`, text: `${miu.countI(s)} I · ${miu.countI(s) % 3} left`, at: [spots[i][0], spots[i][1] + countLift(i, spots[i], true), spots[i][2]], tone: sieveSide(s) === 'through' ? 'gold' : 'ember', size: 'xs', alpha: 1 }));
    return {
      from: F.get(`sort:${p}`), to: F.get(`sort:${k}`), fromKey: `sort:${p}`, toKey: `sort:${k}`,
      mix, lift: 0.6, stagger: 0.3, jitter: 1, time, size: 6, glow: 1,
      camera: { ...drift(HOLD_CAMERA, time, 0.5), phone: { ...HOLD_CAMERA.phone, weight: 1, hold: true } }, labels,
      bodies: [mesh(1), ...sortTexts(k, mix)],
    };
  }
  return play === PLAY ? { ...film, hold: HOLD, holdFrame } : film;
}
