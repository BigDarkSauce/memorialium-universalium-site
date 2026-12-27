/**
 * Episode 16 of the GEB cinema, "Strange loops": the screenplay (ep16-play.js) and its formations (ep16-forms.js) made
 * into a pure function of time by js/cinema/film.js, with labels pinned to the things and the bodies the settled shapes
 * become (docs/rebuild/cinema/02-MATTER.md): stone steps, a glass marble that hops up them, thread levels and their plait,
 * stone terraces and a bridge, a twisted thread ribbon with a bead walking its surface, a wax candle, and the palace's
 * stepping stones, gold station lights and the chute that closes the loop. Every number in a label is computed.
 *
 *   makeEpisode({ glyph?, n? }) -> { play, ep, frameAt(t), index, holds, hold: null, credit, forms }
 */
import { span } from '../../core/cinema/timeline.js';
import { solidity } from '../../core/cinema/bodies.js';
import { quine } from '../../core/geb/index.js';
import { crossings, ribbonNormal, shepard } from '../../core/geb/strange-cinema.js';
import { STATIONS } from '../catalog.js';
import { glyphPoints } from '../glyphs.js';
import { makeFilm } from '../film.js';
import { PLAY, INDEX, CREDIT, STAIR, HOP0, HOP } from './ep16-play.js';
import {
  createForms, stepBlock, stepTop, marbleOn, MARBLE_R, levelPath, levelY, braidPath, braidPoint, BRAID, TERRACES, ARCH, ribbonPoint, ribbonPath, RIBBON, LADDER, rungY, BOARD, squareAt, GAME_SCRIPT, treadAngle,
  CANDLE, PALACE, FORK, forkEdges, forkPath, forkNode, ROOT2, ROOT2_TURNS, SELF_TURNS, VORTEX, TWINE, twinePath, palaceAt, stationU, chutePaths, chuteAt,
} from './ep16-forms.js';
import { bar, post, floated, stepBody, stringer, FLOOR } from './ep16-stand.js';

const fade = (local, a, b, c = Infinity, d = Infinity) => span(local, a, b) * (1 - span(local, c, d));
const lerp3 = (a, b, u) => a.map((x, d) => x + (b[d] - x) * u);
const QUINE = quine.construction('yields falsehood');
const CARDS = [{ id: 'A', of: 'B', value: true }, { id: 'B', of: 'A', value: false }];
const CROSS = crossings(BRAID);
const NOTES = ['C', 'C♯', 'D', 'D♯', 'E', 'F', 'F♯', 'G', 'G♯', 'A', 'A♯', 'B'];
const CLIMB0 = 4.0; const SEMI = 1.0; // the canon climbs one semitone a second from CLIMB0
/** How far the Shepard ladder has climbed (in semitones) at local time. */
export const climbAt = (local) => Math.min(12, Math.max(0, (local - CLIMB0) / SEMI));
const TURN0 = 3.0; const TURN = 2.4; // the game's turns
/** Where the game stands at local time: the turn reached and how far the current move has gone (0..1). */
export function gameAt(local) {
  const tau = (local - TURN0) / TURN; const k = Math.max(0, Math.min(GAME_SCRIPT.length - 1, Math.floor(tau) + 1));
  const u = tau < 0 ? 1 : Math.min(1, (tau - Math.floor(tau)) / 0.6);
  return { k, prev: GAME_SCRIPT[Math.max(0, k - 1)], now: GAME_SCRIPT[k], u: k === 0 ? 1 : u };
}
const HOP0F = 4.0; const HOPF = 1.6; // the marble's first fork, and one fork's time
/** The marble in the fork tree at local time: the level it has reached and its position. */
export function forkAt(turns, local) {
  const pts = forkPath(turns); const tau = (local - HOP0F) / HOPF;
  if (tau <= 0) return { level: 0, pos: [pts[0][0], pts[0][1] + 0.25, 0] };
  const l = Math.min(pts.length - 1, Math.floor(tau)); if (l >= pts.length - 1) { const q = pts.at(-1); return { level: l, pos: [q[0], q[1] + 0.25, 0] }; }
  const u = Math.min(1, (tau - l) / 0.8); const e = u * u * (3 - 2 * u);
  return { level: u >= 1 ? l + 1 : l, pos: [pts[l][0] + (pts[l + 1][0] - pts[l][0]) * e, pts[l][1] + (pts[l + 1][1] - pts[l][1]) * e + 0.25, 0] };
}
/** The suggestion drawn into the vortex: it winds in from the rim to the eye. */
export function vortexBead(local) {
  const u = span(local, 4.0, 16.0); const rr = 0.15 + (VORTEX.R - 0.15) * (1 - u) ** 1.3; const ang = -2.6 * Math.log(1 + 6 * (rr - 0.12) / VORTEX.R) + 0.5 * u;
  return [rr * Math.cos(ang), VORTEX.y + 0.2, VORTEX.z + rr * Math.sin(ang)];
}
const LEVEL_NAMES = ['moves', 'rules', 'pieces']; // strand 1 starts highest, strand 2 lowest
const MARBLE_WHY = 'the marble hops from step to step, and its last hop lands on the seam, where no stone is under it: the loop closes only for the eye';
const PIECE_WHY = 'the game\'s marker on an upright board: it leaps from square to square';
const BEAD_WHY = 'a bead walking the band\'s surface, on its underside as well: it shows the one side, not a weight';
const DRIFT_WHY = 'adrift on the water, drawn in by the whirl';

/** The marble on the stair: hop h (0..16) lands on step h; each hop is an arc. */
export function marbleAt(local) {
  const tau = (local - HOP0) / HOP; if (tau <= 0) return { pos: marbleOn(0), step: 0 };
  const h = Math.min(STAIR.steps, Math.floor(tau)); if (h >= STAIR.steps) return { pos: marbleOn(STAIR.steps), step: STAIR.steps };
  const u = Math.min(1, (tau - h) / 0.7); const s = u * u * (3 - 2 * u);
  const p = lerp3(marbleOn(h), marbleOn(h + 1), s); p[1] += 0.35 * Math.sin(Math.PI * s);
  return { pos: p, step: u >= 1 ? h + 1 : h };
}

/** The bead on the ribbon: it walks the centre line just off the surface, on the side the normal points to. */
export function beadAt(local) {
  const u = -Math.PI / 2 + 0.62 * Math.max(0, local - 6.0);
  const c = ribbonPoint(u, 0); const nrm = ribbonNormal(u, RIBBON.twists, RIBBON);
  return { u, pos: c.map((x, d) => x + nrm[d] * 0.15) };
}

/** play, index and credit may be a deep dive's (ep16-d1.js, ep16-d2.js), which reuses these scenes by id. */
export function makeEpisode({ glyph = glyphPoints, n = 12000, play = PLAY, index = INDEX, credit = CREDIT } = {}) {
  const F = createForms({ glyph, n });

  function labelsAt(scene, local) {
    const out = [];
    const L = (id, text, at, o = {}) => { if (text) out.push({ id, text, at, tone: 'light', size: 'sm', alpha: 1, ...o }); };
    const end = (a) => fade(local, a, a + 0.8, scene.dur - 0.8, scene.dur);
    if (scene.id === 'round' || scene.id === 'seam') {
      const m = scene.id === 'round' ? marbleAt(local) : { pos: marbleOn(STAIR.steps), step: STAIR.steps };
      L('hop', `step ${m.step}`, [m.pos[0], m.pos[1] + 0.45, m.pos[2]], { tone: 'gold', alpha: end(2.0) });
      if (scene.id === 'seam') {
        const foot = stepTop(0);
        L('foot', 'step 0', [foot[0] + 0.9, foot[1] - 0.1, foot[2]], { alpha: end(2.6) });
        L('gap', `${STAIR.steps} rises above it`, lerp3(stepTop(STAIR.steps), foot, 0.5).map((x, d) => x + (d === 0 ? 1.4 : 0)), { tone: 'gold', alpha: end(3.0) });
      }
    }
    if (scene.id === 'levels') [0, 1, 2].forEach((k) => L(`lv${k}`, LEVEL_NAMES[k], [-BRAID.len / 2 - 0.7, levelY(k), 0], { tone: k === 1 ? 'gold' : k === 0 ? 'thread' : 'sand', alpha: end(3.2) }));
    if (scene.id === 'tangle') {
      [0, 1, 2].forEach((k) => {
        const mine = CROSS.filter((c) => c.a === k || c.b === k); const over = mine.filter((c) => c.over === k).length;
        const endPt = braidPath(k).at(-1);
        L(`ov${k}`, `${LEVEL_NAMES[k]}: over ${over} of ${mine.length}`, [endPt[0] + 1.3, endPt[1], 0], { size: 'xs', tone: k === 1 ? 'gold' : 'thread', alpha: end(6.4) });
      });
    }
    if (scene.id === 'cross') {
      L('name', QUINE[2], [0, TERRACES[1].pos[1] + 1.55, 0], { tone: 'gold', alpha: end(1.6) });
      L('phrase', QUINE[1], [0, TERRACES[0].pos[1] - 0.75, 0], { alpha: end(2.2) });
      L('self', quine.describesItself(QUINE[3]) ? 'together: a sentence about itself' : '', [0, TERRACES[1].pos[1] + 2.2, 0], { tone: 'ember', alpha: end(7.0) });
    }
    if (scene.id === 'twist') {
      // the two cards are cast on the band (bodiesAt); the chain of claims is said here
      // the chain of claims followed round once: each sentence's value fixed by the one before (quine.rows semantics)
      const lap = (beadAt(local).u + Math.PI / 2) / Math.PI; // 0 at A, 1 at B, 2 back at A
      const chain = ['suppose A is true', 'then B is true', 'then A is false'];
      const k = Math.min(2, Math.max(0, Math.floor(lap)));
      const fits = quine.consistent(CARDS).length;
      L('chain', local < 6.0 ? '' : k === 2 && fits === 0 ? 'then A is false: no labels fit' : chain[k], [0, 1.9, -1.0], { alpha: end(6.2) });
    }
    if (scene.id === 'canon') {
      const k = climbAt(local); const step = Math.floor(k + 1e-9);
      L('note', NOTES[step % 12], [LADDER.x + 1.1, rungY(3), 0], { tone: 'gold', size: 'lg', alpha: end(3.6) });
      L('steps', step >= 12 ? '12 semitones up: the same tone' : `${step} semitones up`, [0, rungY(LADDER.octaves) + 0.45, 0], { tone: step >= 12 ? 'gold' : 'light', alpha: end(3.6) });
    }
    if (scene.id === 'game') {
      const g = gameAt(local);
      L('rule', `leap ${g.now.m} and ${g.now.n}`, [-3.1, BOARD.cy + 0.65, 0], { tone: 'gold', alpha: end(3.2) });
      L('turn', g.k === 0 ? 'start' : (g.now.x !== g.prev.x || g.now.y !== g.prev.y ? `turn ${g.k}: a move` : `turn ${g.k}: a rule change`), [0, BOARD.cy + BOARD.cell * 3 + 0.45, 0], { alpha: end(3.6) });
      L('base', 'board, turns, how rules are read', [0, BOARD.base.pos[1] - 0.6, 0], { tone: 'sand', alpha: end(11.6) });
    }
    if (scene.id === 'fork' || scene.id === 'mind') {
      const turns = scene.id === 'fork' ? ROOT2_TURNS : SELF_TURNS; const m = forkAt(turns, local);
      const path = forkPath(turns);
      for (let l = 0; l < FORK.depth; l += 1) {
        const at = [path[l][0] + 0.35, path[l][1] + 0.05, 0.2];
        const text = scene.id === 'fork' ? `digit ${ROOT2[l]}: ${ROOT2_TURNS[l] === 'L' ? 'left' : 'right'}` : `guess ${l ? (SELF_TURNS[l - 1] === 'L' ? 'left' : 'right') : 'left'}, turns ${SELF_TURNS[l] === 'L' ? 'left' : 'right'}`;
        L(`f${l}`, text, at, { tone: 'gold', size: 'xs', alpha: end(3.0) * (l === m.level || (l === FORK.depth - 1 && m.level >= FORK.depth) ? 1 : l < m.level ? 0.35 : 0) });
      }
      if (scene.id === 'fork') L('root2', `√2 = 1.${ROOT2.join('')}…`, [0, FORK.top + 0.75, 0], { tone: 'gold', alpha: end(2.4) });
      else L('right', `guesses right: ${SELF_TURNS.filter((t, l) => t === (l ? SELF_TURNS[l - 1] : 'L')).length} of ${SELF_TURNS.length}`, [0, FORK.top + 0.75, 0], { tone: 'ember', alpha: end(8.0) });
    }
    if (scene.id === 'vortex') {
      L('in', 'suggestion: left', vortexBead(local).map((x, d) => x + (d === 1 ? 0.45 : 0)), { tone: 'gold', size: 'xs', alpha: fade(local, 4.0, 4.8, 15.0, 16.0) });
      L('out', 'a turn comes out; its source is out of sight', [0, VORTEX.y + 2.6, VORTEX.z - 1.0], { tone: 'light', alpha: end(11.4) });
    }
    if (scene.id === 'twine') {
      L('lv', 'one level: give each vine a height, and every link fits', [0, TWINE.y + 1.1, 0], { tone: 'gold', alpha: end(11.4) });
    }
    if (scene.id === 'palace') {
      const first = palaceAt(stationU(0)); const last = palaceAt(stationU(15));
      L('s1', `1 · ${STATIONS[0].title}`, [first[0], first[1] + 0.95, first[2]], { tone: 'gold', alpha: end(4.6) });
      L('s16', `16 · ${STATIONS[15].title}`, [last[0], last[1] + 0.95, last[2]], { alpha: end(4.6) });
    }
    return out;
  }

  // ---- bodies ------------------------------------------------------------------------------------------------------
  const steps = (solid) => Array.from({ length: STAIR.steps }, (_, i) => ({ id: `step${i}`, kind: 'slab', material: 'stone', channel: 1, solid, ...stepBody(i) }));
  const marble = (pos, solid) => floated({ id: 'marble', kind: 'spheres', material: 'glass', channel: 3, solid, radius: MARBLE_R, points: [pos] }, MARBLE_WHY);

  function bodiesAt(scene, local, t) {
    const out = [];
    if (scene.id === 'climb') out.push(...steps(solidity(local, 7.0, scene.dur + 2)));
    if (scene.id === 'round') out.push(...steps(1), marble(marbleAt(local).pos, solidity(local, 1.4, scene.dur + 2)));
    if (scene.id === 'seam') { const s = solidity(local, -2, scene.dur + 0.35); out.push(...steps(s), marble(marbleOn(STAIR.steps), s)); }
    if (scene.id === 'coda') out.push(...steps(solidity(local, 3.4, 8.05)));
    if (scene.id === 'levels') {
      const lv = { id: 'levels', kind: 'tubes', material: 'thread', channel: 2, solid: solidity(local, 3.4, scene.dur + 0.35), thick: 0.06, paths: [0, 1, 2].map(levelPath) };
      // a post behind each end of the three cords, from the top cord down to the floor
      out.push(lv, ...[-1, 1].map((e) => post(`levels-post${e < 0 ? 'L' : 'R'}`, [e * BRAID.len / 2, levelY(1) + 0.06, -0.085], lv)));
    }
    if (scene.id === 'tangle') {
      const pl = { id: 'plait', kind: 'tubes', material: 'thread', channel: 2, solid: solidity(local, 4.0, scene.dur + 0.35), thick: 0.07, paths: [0, 1, 2].map((k) => braidPath(k)), rot: [0, 0.12 * Math.sin(t * 0.3), 0] };
      // one post under the middle of the plait, on the upright axis it sways about, so it holds it at every moment
      out.push(pl, post('tangle-plait-post', [0, braidPoint(0, 0.5)[1] - 0.07 - 0.022, 0], pl));
    }
    if (scene.id === 'cross') {
      const s = solidity(local, 3.8, scene.dur + 0.35);
      TERRACES.forEach((tr, i) => {
        const tc = { id: `terrace${i}`, kind: 'slab', material: 'stone', channel: 1, solid: s, pos: tr.pos, size: tr.size };
        // two legs under each terrace, hidden under its middle
        out.push(tc, ...[-1, 1].map((e) => post(`cross-terrace${i}-leg${e < 0 ? 'L' : 'R'}`, [tr.pos[0] + e * (tr.size[0] / 2 - 0.4), tr.pos[1] - tr.size[1] / 2 + 0.004, 0], tc)));
      });
      out.push({ id: 'name', kind: 'text', text: '“X”', font: 'serif', material: 'gold', channel: 1, solid: s, pos: [TERRACES[1].pos[0], TERRACES[1].pos[1] + 0.75, 0.85], height: 0.75 });
      out.push({ id: 'thing', kind: 'text', text: 'X', font: 'serif', material: 'ice', channel: 1, solid: s, pos: [TERRACES[0].pos[0], TERRACES[0].pos[1] + 0.75, 0.85], height: 0.75 });
      ARCH.forEach((rail, r) => rail.slice(1).forEach((p, i) => out.push({ id: `rail${r}-${i}`, kind: 'bar', material: 'stone', channel: 1, solid: s, a: rail[i], b: p, thick: 0.07 })));
    }
    if (scene.id === 'twist') {
      const s = solidity(local, 3.8, scene.dur + 0.35);
      const band = { id: 'ribbon', kind: 'band', material: 'thread', channel: 2, solid: s, path: ribbonPath(), width: RIBBON.w, twist: RIBBON.twists, closed: true };
      out.push(band);
      // three posts up to the band's lower edge, clear of the two cards
      [0, -2.1, 2.6].forEach((u, k) => { const e = [-1, 1].map((v) => ribbonPoint(u, v * RIBBON.w / 2)).sort((a, b) => a[1] - b[1])[0]; out.push(post(`twist-ribbon-post${k}`, [e[0], e[1] - 0.004, e[2]], band)); });
      const a = ribbonPoint(-Math.PI / 2, 0); const b = ribbonPoint(Math.PI / 2, 0); const face = [-0.41, 0, 0];
      out.push({ id: 'card-a', kind: 'text', text: 'A: B is true', font: 'serif', material: 'gold', channel: 2, solid: s, pos: [a[0], a[1] + 0.62, a[2]], height: 0.36, rot: face });
      out.push({ id: 'card-b', kind: 'text', text: 'B: A is false', font: 'serif', material: 'rust', channel: 2, solid: s, pos: [b[0], b[1] - 0.68, b[2] + 0.3], height: 0.36, rot: face });
      out.push(floated({ id: 'bead', kind: 'spheres', material: 'glass', channel: 3, solid: s, radius: 0.14, points: [beadAt(local).pos] }, BEAD_WHY));
    }
    if (scene.id === 'canon') {
      const s = solidity(local, 3.4, scene.dur + 0.35); const top = rungY(LADDER.octaves);
      out.push({ id: 'rail-l', kind: 'bar', material: 'brass', channel: 2, solid: s, a: [-LADDER.x, LADDER.y0, 0], b: [-LADDER.x, top, 0], thick: 0.06 });
      out.push({ id: 'rail-r', kind: 'bar', material: 'brass', channel: 2, solid: s, a: [LADDER.x, LADDER.y0, 0], b: [LADDER.x, top, 0], thick: 0.06 });
      for (const pt of shepard(climbAt(local), { octaves: LADDER.octaves })) {
        const y = rungY(pt.x);
        out.push({ id: `rung${pt.o}`, kind: 'bar', material: 'brass', channel: 2, solid: s * Math.min(1, pt.weight * 1.6), a: [-LADDER.x + 0.06, y, 0], b: [LADDER.x - 0.06, y, 0], thick: 0.025 + 0.05 * pt.weight });
      }
    }
    if (scene.id === 'game') {
      const s = solidity(local, 3.4, scene.dur + 0.35); const g = gameAt(local); const e = g.u * g.u * (3 - 2 * g.u);
      const xs = Array.from({ length: 7 }, (_, k) => (k - 3) * BOARD.cell); const ys = xs.map((d) => BOARD.cy + d);
      const board = { id: 'board', kind: 'grid', material: 'brass', channel: 2, solid: s, xs, ys, z: 0, thick: 0.02 };
      const base = { id: 'base', kind: 'slab', material: 'stone', channel: 1, solid: s, ...BOARD.base };
      const [bx, by] = BOARD.base.pos; const [bw, bh] = BOARD.base.size; const baseTop = by + bh / 2;
      out.push(board, base);
      // two legs under the stone, two short posts from the board's foot down to the stone
      for (const e of [-1, 1]) out.push(post(`game-base-leg${e < 0 ? 'L' : 'R'}`, [bx + e * (bw / 2 - 0.4), by - bh / 2 + 0.004, 0], base));
      for (const e of [-1, 1]) out.push(bar(`game-board-post${e < 0 ? 'L' : 'R'}`, [e * BOARD.cell * 3, ys[0] - 0.02, 0], [e * BOARD.cell * 3, baseTop, 0], board));
      const a = squareAt(g.prev.x, g.prev.y); const b = squareAt(g.now.x, g.now.y); const p = a.map((x, d) => x + (b[d] - x) * e); p[2] += 0.5 * Math.sin(Math.PI * e);
      out.push(floated({ id: 'piece', kind: 'spheres', material: 'glass', channel: 3, solid: s, radius: 0.22, points: [p] }, PIECE_WHY));
      const beads = (count, y) => Array.from({ length: count }, (_, i) => [-BOARD.cell * 3 - 1.7 + i * 0.32, y, 0]);
      const counters = [...beads(g.now.m, BOARD.cy - 0.2), ...beads(g.now.n, BOARD.cy - 0.65)];
      if (counters.length) out.push({ id: `leap${g.now.m}-${g.now.n}`, kind: 'spheres', material: 'gold', channel: 3, solid: s, radius: 0.12, points: counters });
      // a thin rail behind each row of counters, both ending on one post that stands on the stone
      const held = { channel: 3, solid: s }; const RZ = -(0.12 + 0.022 + 0.004); const PX = -2.5;
      for (const [k, y] of [[0, BOARD.cy - 0.2], [1, BOARD.cy - 0.65]]) out.push(bar(`game-rail${k}`, [-BOARD.cell * 3 - 1.95, y, RZ], [PX - 0.026, y, RZ], held));
      out.push(bar('game-rail-post', [PX, BOARD.cy - 0.2, RZ], [PX, baseTop, RZ], held));
    }
    if (scene.id === 'fork' || scene.id === 'mind') {
      const sld = solidity(local, 3.4, scene.dur + 0.35);
      out.push({ id: 'vines', kind: 'tubes', material: 'root', channel: 2, solid: sld, thick: 0.045, paths: forkEdges(), straight: true });
      out.push({ id: 'marble-f', kind: 'spheres', material: 'glass', channel: 3, solid: sld, radius: 0.2, points: [forkAt(scene.id === 'fork' ? ROOT2_TURNS : SELF_TURNS, local).pos] });
    }
    if (scene.id === 'vortex') {
      const sld = solidity(local, 3.4, scene.dur + 0.35);
      out.push({ id: 'pool-v', kind: 'water', material: 'water', channel: 1, solid: sld, pos: [0, VORTEX.y, VORTEX.z], radius: 3.9, ripple: [0, VORTEX.z, t - local + 4.0 + 2.6 * Math.floor(Math.max(0, local - 4.0) / 2.6), 1] });
      out.push(floated({ id: 'suggestion', kind: 'spheres', material: 'glass', channel: 3, solid: sld * (1 - span(local, 15.6, 16.4)), radius: 0.17, points: [vortexBead(local)] }, DRIFT_WHY));
    }
    if (scene.id === 'twine') {
      const sld = solidity(local, 3.4, scene.dur + 0.35);
      const vines = { id: 'twine', kind: 'tubes', material: 'root', channel: 2, solid: sld, thick: 0.07, paths: [twinePath(0), twinePath(1)] };
      const slab = { id: 'twine-slab', kind: 'slab', material: 'stone', channel: 1, solid: sld, ...TWINE.slab };
      const [sx, sy] = TWINE.slab.pos; const [sw, sh] = TWINE.slab.size; const top = sy + sh / 2; const low = TWINE.y - TWINE.r - 0.07;
      out.push(vines, slab);
      // short studs from the stone up to each vine's lowest turns, and two legs under the stone
      [[0, 0.1875], [0, 0.6875], [1, 0.3125], [1, 0.8125]].forEach(([k, u], i) => out.push(bar(`twine-stud${i}`, [(u - 0.5) * TWINE.len, top, 0], [(u - 0.5) * TWINE.len, low - 0.003, 0], vines)));
      for (const e of [-1, 1]) out.push(post(`twine-slab-leg${e < 0 ? 'L' : 'R'}`, [sx + e * (sw / 2 - 0.5), sy - sh / 2 + 0.004, 0], slab));
    }
    if (scene.id === 'self') out.push({ id: 'candle', kind: 'bar', material: 'wax', channel: 2, solid: solidity(local, 2.8, scene.dur + 0.35), a: CANDLE.a, b: CANDLE.b, thick: CANDLE.r });
    if (scene.id === 'palace') {
      const s = solidity(local, 4.4, scene.dur + 0.35);
      for (let i = 0; i < PALACE.stones; i += 1) { const u = (i + 0.5) / PALACE.stones; out.push({ id: `tread${i}`, kind: 'slab', material: 'stone', channel: 1, solid: s, pos: palaceAt(u), size: PALACE.tread, rot: [0, treadAngle(u), 0] }); }
      out.push(stringer('palace-stringer', { channel: 1, solid: s }));
      out.push({ id: 'stations', kind: 'spheres', material: 'gold', channel: 3, solid: s, radius: 0.17, points: Array.from({ length: PALACE.stations }, (_, i) => { const c = palaceAt(stationU(i)); return [c[0], c[1] + 0.45, c[2]]; }) });
      out.push({ id: 'chute', kind: 'tubes', material: 'thread', channel: 2, solid: s, thick: 0.035, paths: chutePaths() });
      const u = span(local, 11.6, 17.0); // a marble rolls from the top of the last flight down to the foot of the first
      if (u > 0 && u < 1) out.push(marble(chuteAt(u), Math.min(s, span(local, 11.6, 12.2) * (1 - span(local, 16.4, 17.0)))));
    }
    return out;
  }

  return makeFilm({ play, forms: F, labelsAt, bodiesAt, credit, index });
}
