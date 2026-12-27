/**
 * Episode 9 of the GEB cinema, "Levels of description": the screenplay (ep09-play.js) and its formations (ep09-forms.js)
 * made into a pure function of time by js/cinema/film.js, with labels pinned to the weave, the dune and the swell, and the
 * bodies the settled shapes become: a loom's wooden beam (2), a glass lens (3), the chunks stitched in thread (2), the sea
 * (water, 1) with its drops (water spheres, 1) and glass floats (3) circling. Every number is computed by
 * js/core/geb/levels-cinema.js.
 *
 *   makeEpisode({ n? }) -> { play, ep, frameAt(t), index, holds, hold: null, credit, forms }
 */
import { span } from '../../core/cinema/timeline.js';
import { solidity } from '../../core/cinema/bodies.js';
import { litCount, crestX, crestSpeed, groupX, groupSpeed, reach, parcel, weave, chunksOf, recalled, assemble, execute, at as gasAt, hits, lawPressure } from '../../core/geb/levels-cinema.js';
import { glyphPoints } from '../glyphs.js';
import { makeFilm } from '../film.js';
import { PLAY, INDEX, CREDIT, GUSTS } from './ep09-play.js';
import { post } from './ep09-stand.js';
import { createForms, knotAt, duneCells, TRACKED, ROWS, DX, DUNE_H, LAYER_H, DUNE_Y, SEA_Y, SEA_Z, FLOATS, KNOTS, BEAM_AT, CHESS, FLIP, squareAt, CODE, PANELS, GAS, gasOf, gasLength, molAt, GAS_EDGES } from './ep09-forms.js';

const fade = (local, a, b, c = Infinity, d = Infinity) => span(local, a, b) * (1 - span(local, c, d));
const ROW_LABELS = Object.freeze([3, 7, 12, 21, 31]);
/** The computation the code panels show, and its run: 3 × 4 on the machine, one step every RUN_STEP seconds. */
export const RUN = Object.freeze({ m: 3, n: 4, words: Object.freeze(assemble()), from: 3.0, step: 0.3 });
const stageOf = (scene, local) => /^code:(\w+)$/.exec((scene.shots.filter((x) => x.at <= local).at(-1) ?? scene.shots[0]).key)?.[1] ?? 'source';
const gasVariant = (scene) => scene.variant ?? 'base';
/** The sea's own clock in the scene: set so that a set of waves crosses the middle of the view while the captions speak of it. */
export const swellTime = (local) => local + 7.6;

/** How many gusts have landed by local time (the dune's shift), from the play's own gust timing. */
export const shiftAt = (local) => {
  let s = 0;
  for (let g = 0; g < GUSTS.count; g += 1) if (local >= GUSTS.from + g * GUSTS.every + 0.6) s = g + 1;
  return s;
};

export function makeEpisode({ glyph = glyphPoints, n = 12000, play = PLAY, index = INDEX, credit = CREDIT } = {}) {
  const F = createForms({ glyph, n });
  const FLIP_CHANGED = (() => { const a = weave(ROWS); const b = F.FLIPPED; const lit = new Set(b.map((c) => `${c.t},${c.x}`)); return a.filter((row, t) => row.some((v, x) => (v === 1) !== lit.has(`${t},${x}`))).length; })();

  function labelsAt(scene, local) {
    const sid = scene.as ?? scene.id; // a deep dive's scene may borrow an episode scene's set (scene.as)
    const out = [];
    const L = (id, text, at, o = {}) => out.push({ id, text, at, tone: 'sand', size: 'sm', alpha: 1, ...o });
    const end = (a, b) => fade(local, a, b, scene.dur - 0.8, scene.dur);
    const right = (ROWS + 1.2) * DX;
    if (sid === 'microscope') {
      L('lv-knots', 'knots', [knotAt(1, ROWS - 1)[0] + 0.55, knotAt(1, 0)[1], 0.4], { tone: 'light', alpha: fade(local, 6.0, 6.8, 9.6, 10.4) });
      L('lv-tri', 'small triangles', [knotAt(3, ROWS + 5)[0] + 0.9, knotAt(3, 0)[1], 0], { tone: 'light', alpha: fade(local, 10.8, 11.6, 14.6, 15.4) });
      L('lv-whole', 'one great triangle', [0, knotAt(25, 0)[1], 0.3], { tone: 'gold', size: 'md', alpha: end(14.0, 15.0) });
    }
    if (sid === 'laws') {
      L('law-knot', 'lit = left ⊕ right', [knotAt(1, ROWS - 1)[0] + 1.3, knotAt(1, 0)[1], 0], { tone: 'light', lang: 'zxx', alpha: end(5.4, 6.2) });
      ROW_LABELS.forEach((t, i) => L(`row-${t}`, `row ${t} = ${t.toString(2)}  →  ${litCount(t)} lit`, [right + 0.9, knotAt(t, 0)[1], 0], { tone: 'gold', lang: 'zxx', alpha: end(10.8 + i * 0.4, 11.6 + i * 0.4) }));
    }
    if (sid === 'chunk') {
      L('ch-knots', `${KNOTS.length} knots`, [-right + 0.4, knotAt(2, 0)[1], 0], { tone: 'light', size: 'md', alpha: fade(local, 1.0, 1.8, 4.4, 5.2) });
      L('ch-chunks', `${F.TRIS.length} chunks`, [-right + 0.4, knotAt(2, 0)[1], 0], { tone: 'gold', size: 'md', alpha: end(5.4, 6.2) });
    }
    if (sid === 'dune') {
      const s = shiftAt(local); const { crestX: cx, cells } = duneCells(s);
      L('dune-crest', 'the dune: one column a gust', [cx, DUNE_Y + (DUNE_H + 2.6) * LAYER_H, 0], { tone: 'light', alpha: end(11.2, 12.0) });
      const g = cells[TRACKED];
      L('dune-grain', 'this grain', [g[0], g[1] - 0.45, 0.3], { tone: 'gold', size: 'xs', alpha: end(15.8, 16.6) });
    }
    if (sid === 'swell') {
      const tau = swellTime(local);
      const c0 = Math.round(-crestX(tau, 0) / (crestX(0, 1) - crestX(0, 0)));
      for (let m = c0 - 3; m <= c0 + 3; m += 1) {
        const x = crestX(tau, m); if (x < -5 || x > 5) continue;
        L(`crest-${m}`, 'crest', [x, SEA_Y + 0.75, SEA_Z], { tone: 'light', alpha: end(16.0, 16.8) * span(x, -5, -4.2) * (1 - span(x, 4.2, 5)) });
      }
      const g0 = Math.round(-groupX(tau, 0) / (groupX(0, 1) - groupX(0, 0)));
      for (let m = g0 - 1; m <= g0 + 1; m += 1) {
        const x = groupX(tau, m); if (x < -5 || x > 5) continue;
        L(`set-${m}`, 'a set of waves', [x, SEA_Y - 2.3, SEA_Z], { tone: 'gold', size: 'md', alpha: end(15.8, 16.6) * span(x, -5, -4.2) * (1 - span(x, 4.2, 5)) });
      }
      L('crest-speed', `crests: ${crestSpeed().toFixed(2)} a second`, [-3.2, SEA_Y + 1.6, SEA_Z], { tone: 'light', size: 'md', alpha: end(10.8, 11.6) });
      L('set-speed', `sets: ${groupSpeed().toFixed(2)} a second`, [3.0, SEA_Y + 1.6, SEA_Z], { tone: 'gold', size: 'md', alpha: end(16.0, 16.8) });
      L('float-ring', `a float never leaves a circle ${(2 * reach(0)).toFixed(2)} across`, [0, SEA_Y + 2.3, SEA_Z], { tone: 'light', alpha: fade(local, 6.0, 6.8, 10.2, 10.8) });
    }
    if (sid === 'chess') {
      const g = F.GAME; const r = F.RANDOM;
      L('ch-n', `${g.length} pieces · ${chunksOf(g).length} chunks`, [0, CHESS.centre[1] + 4.4 * CHESS.q, 0], { tone: 'gold', size: 'md', alpha: fade(local, 6.4, 7.2, 10.0, 10.6) });
      const recall = (pos, a, b) => {
        L(`m-${a}`, `master: ${recalled(pos).length} of ${pos.length}`, [CHESS.left[0], CHESS.left[1] - 4.3 * CHESS.q2, 0], { tone: 'gold', size: 'md', alpha: fade(local, a, a + 0.8, b, b + 0.6) });
        L(`n-${a}`, `novice: ${recalled(pos, []).length} of ${pos.length}`, [CHESS.right[0], CHESS.right[1] - 4.3 * CHESS.q2, 0], { tone: 'light', size: 'md', alpha: fade(local, a, a + 0.8, b, b + 0.6) });
      };
      recall(g, 12.6, 14.6); recall(r, 21.2, scene.dur - 0.6);
    }
    if (sid === 'kinds') L('changed', `rows changed: ${FLIP_CHANGED} of ${ROWS}`, [0, knotAt(25, 0)[1], 0.3], { tone: 'gold', size: 'md', alpha: end(8.0, 8.8) });
    if (sid === 'code' && stageOf(scene, local) === 'run') {
      const k = Math.max(0, Math.min(Math.floor((local - RUN.from) / RUN.step), 66));
      const r = execute(RUN.words, RUN.m, RUN.n, Math.max(1, k)); const pc = r.trace.at(-1) ?? 0; const line = CODE.filter((l) => l.panel === 1)[pc];
      L('pc', '▶', [line.at[0] - 2.25, line.at[1], 0.1], { tone: 'gold', size: 'md', alpha: end(RUN.from, RUN.from + 0.4) });
      L('regs', `step ${r.steps} · m ${r.regs.m} · t ${r.regs.t} · out ${r.regs.out}`, [-0.5, 3.15, 0.1], { tone: 'gold', size: 'md', lang: 'zxx', alpha: end(RUN.from, RUN.from + 0.4) });
    }
    if (sid === 'gas') {
      const v = gasVariant(scene); const mols = gasOf(v); const Lx = gasLength(v); const tau = Math.max(0, local - 4);
      const h = hits(mols, tau, Lx);
      L('gas-hits', `blows on the right wall: ${h.k} in ${tau.toFixed(0)} s`, [GAS.x0 + Lx / 2, GAS.y0 + GAS.h + 0.5, 0], { tone: 'light', size: 'md', alpha: end(4.4, 5.2) });
      L('gas-law', `push per second ${(h.push / Math.max(tau, 1)).toFixed(1)} · law Σv²/L = ${lawPressure(mols, Lx).toFixed(1)}`, [GAS.x0 + 3, GAS.y0 - 0.55, 0], { tone: 'gold', size: 'md', alpha: end(9.0, 9.8) });
    }
    if (sid === 'levels') {
      L('lv3', 'the picture', [right - 0.6, knotAt(24, 0)[1], 0], { tone: 'gold', size: 'md', alpha: end(1.0, 1.8) });
      L('lv2', 'triangles', [-right + 1.4, knotAt(16, 0)[1], 0], { tone: 'light', alpha: end(1.6, 2.4) });
      L('lv1', 'knots', [knotAt(0, ROWS - 1)[0] + 0.7, knotAt(0, 0)[1], 0], { tone: 'light', alpha: end(2.2, 3.0) });
    }
    return out;
  }

  // ---- bodies --------------------------------------------------------------------------------------------------------
  /** The triangles of the chunks as closed stitched paths (thread). */
  const tri = (t) => { const m = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 0.02]; const z = (p) => [p[0], p[1], 0.02]; return [z(t.apex), m(t.apex, t.left), z(t.left), m(t.left, t.right), z(t.right), m(t.right, t.apex), z(t.apex)]; };
  const CHUNK_PATHS = Object.freeze(F.TRIS.map(tri));

  const BEAM_SOLID = { loom: (l) => solidity(l, 7.6), rule: () => 1, picture: () => 1, microscope: () => 1, laws: () => 1, chunk: (l) => solidity(l, -2, 24.05), kinds: (l) => solidity(l, 2.9, 18.05), levels: (l) => solidity(l, 3.8), coda: (l) => solidity(l, -2, 7.05) };
  function bodiesAt(scene, local) {
    const sid = scene.as ?? scene.id;
    const out = [];
    const beam = BEAM_SOLID[sid]?.(local) ?? 0;
    if (beam > 0) {
      out.push({ id: 'beam', kind: 'bar', material: 'root', channel: 2, solid: beam, a: BEAM_AT.a, b: BEAM_AT.b, thick: 0.09 });
      // the loom's two thin uprights, just past the widest row of the weave, holding the beam from the floor
      [-1, 1].forEach((s, k) => out.push(post(`loom-post-${k ? 'R' : 'L'}`, [s * 5.75, BEAM_AT.a[1] - 0.088, 0], { channel: 2, solid: beam, thick: 0.03 })));
    }
    if (sid === 'microscope') {
      const s = solidity(local, 3.4, scene.dur + 0.05);
      out.push({ id: 'lens', kind: 'lens', material: 'glass', channel: 3, solid: s, pos: F.LENS.c, radius: F.LENS.r, thick: 0.28 });
      // a thin iron arm from the lens's rim back over the beam, hooked on it by a short saddle
      const hookY = BEAM_AT.a[1] + 0.09 + 0.018;
      out.push({ id: 'lens-arm', kind: 'bar', material: 'iron', tint: '#4a4440', channel: 3, solid: s, a: [0, F.LENS.c[1] + F.LENS.r - 0.01, F.LENS.c[2]], b: [0, hookY, 0], thick: 0.018 });
      out.push({ id: 'lens-hook', kind: 'bar', material: 'iron', tint: '#4a4440', channel: 3, solid: s, a: [-0.3, hookY, 0], b: [0.3, hookY, 0], thick: 0.018 });
    }
    if (sid === 'chess') {
      const lines = (c, q) => Array.from({ length: 9 }, (_, k) => [c[0] + (k - 4) * q, c[1] + (k - 4) * q]);
      const grid = (id, c, q, solid) => { const l = lines(c, q); return { id, kind: 'grid', material: 'root', channel: 2, solid, xs: l.map((v) => v[0]), ys: l.map((v) => v[1]), z: c[2] - 0.06, thick: 0.018 }; };
      const one = Math.max(solidity(local, 3.6, 10.45), solidity(local, 16.2, 19.45)); const two = Math.max(solidity(local, 12.6, 15.05), solidity(local, 21.2, scene.dur + 0.05));
      if (one > 0) out.push(grid('board', CHESS.centre, CHESS.q, one));
      if (two > 0) {
        out.push(grid('board-l', CHESS.left, CHESS.q2, two)); out.push(grid('board-r', CHESS.right, CHESS.q2, two));
        // each small board on two thin legs behind it, down to the floor
        [['l', CHESS.left], ['r', CHESS.right]].forEach(([s, c]) => [-1, 1].forEach((d, k) => out.push(post(`chess-board${s}-leg${k ? 'R' : 'L'}`, [c[0] + d * 2.6 * CHESS.q2, c[1] - 3.3 * CHESS.q2, c[2] - 0.06 - 0.042], { channel: 2, solid: two }))));
      }
      // the pieces: letters cut in chalk (white) and iron (black); a chunk the master sees is gilded
      const letters = (tag, pos, c, q, solid, gild = null) => { if (solid > 0) pos.forEach(([p, f, r], k) => out.push({ id: `pc-${tag}-${k}`, kind: 'text', channel: 3, solid, font: 'serif', text: p.toUpperCase(),
        material: gild?.(k) ? 'gold' : p === p.toUpperCase() ? 'chalk' : 'iron', pos: [...squareAt(c, q, f, r).slice(0, 2), c[2] + 0.04], height: q * 0.8 })); };
      const cs = chunksOf(F.GAME); const inChunk = new Set(cs.filter((x) => x.id !== 'piece').flatMap((x) => x.cells.map((cell) => cell.join())));
      letters('g', F.GAME, CHESS.centre, CHESS.q, solidity(local, 3.6, 6.05));
      letters('c', F.GAME, CHESS.centre, CHESS.q, solidity(local, 7.0, 10.45), (k) => inChunk.has(F.GAME[k].join()));
      letters('gm', recalled(F.GAME), CHESS.left, CHESS.q2, solidity(local, 12.6, 15.05)); letters('gn', recalled(F.GAME, []), CHESS.right, CHESS.q2, solidity(local, 12.6, 15.05));
      letters('r', F.RANDOM, CHESS.centre, CHESS.q, solidity(local, 16.2, 19.45));
      letters('rm', recalled(F.RANDOM), CHESS.left, CHESS.q2, solidity(local, 21.2, scene.dur + 0.05)); letters('rn', recalled(F.RANDOM, []), CHESS.right, CHESS.q2, solidity(local, 21.2, scene.dur + 0.05));
    }
    if (sid === 'code') {
      const stage = stageOf(scene, local); const shown = { source: 1, asm: 2, machine: 3, run: 3 }[stage];
      const cur = scene.shots.filter((x) => x.at <= local).at(-1) ?? scene.shots[0]; const s = solidity(local, cur.at + cur.dur, scene.dur + 0.05);
      PANELS.forEach((p, k) => { if (k < shown) out.push({ id: `panel${k}`, kind: 'slab', material: k === 2 ? 'stone' : 'glass', channel: 2, solid: k < shown - 1 ? Math.max(s, solidity(local, -2, scene.dur + 0.05)) : s, pos: p.c, size: [p.w, p.h, 0.06] }); });
      // the short first panel stands on two thin legs behind it (the taller two reach the floor)
      const p0 = PANELS[0]; const s0 = shown > 1 ? Math.max(s, solidity(local, -2, scene.dur + 0.05)) : s;
      [-1, 1].forEach((d, k) => out.push(post(`code-panel0-leg${k ? 'R' : 'L'}`, [p0.c[0] + d * 0.34 * p0.w, p0.c[1] - p0.h / 2 + 0.3, p0.c[2] - 0.03 - 0.028], { channel: 2, solid: s0 })));
      CODE.forEach((l, k) => { if (l.panel < shown) out.push({ id: `code${k}`, kind: 'text', channel: 3, solid: l.panel < shown - 1 ? Math.max(s, solidity(local, -2, scene.dur + 0.05)) : s, text: l.text, font: 'mono', pos: l.at, height: l.h, material: l.panel === 0 ? 'gold' : 'chalk' }); });
    }
    if (sid === 'gas') {
      const v = gasVariant(scene); const mols = gasOf(v); const Lx = gasLength(v); const s = solidity(local, 3.8, scene.dur + 0.05); const tau = Math.max(0, local - 4);
      out.push({ id: 'molecules', kind: 'spheres', material: 'water', channel: 1, solid: s, radius: 0.08, points: mols.map((m) => molAt(m, gasAt(m, tau, Lx))), float: 'molecules of a gas in free flight inside the box: their flight between blows is the model' });
      GAS_EDGES(Lx).forEach(([a, b], k) => out.push({ id: `box${k}`, kind: 'bar', material: 'glass', channel: 2, solid: s, a, b, thick: 0.025 }));
      // the box on four thin legs under its bottom corners
      [GAS.x0, GAS.x0 + Lx].forEach((x, i) => [-GAS.d / 2, GAS.d / 2].forEach((z, j) => out.push(post(`gas-box-leg${2 * i + j}`, [x, GAS.y0 - 0.028, z], { channel: 2, solid: s }))));
    }
    if (sid === 'chunk') {
      out.push({ id: 'chunks', kind: 'tubes', material: 'thread', channel: 2, solid: solidity(local, 4.4, scene.dur + 0.05), paths: CHUNK_PATHS, thick: 0.045 });
    }
    if (sid === 'swell') {
      const s = solidity(local, 3.8, scene.dur + 0.05); const tau = swellTime(local); const grow = span(local, 3.6, 6.5);
      const at = (x0, d) => { const [x, y] = parcel(x0, d, tau); return [x0 + (x - x0) * grow, SEA_Y + (y + d) * grow - d, SEA_Z]; };
      out.push({ id: 'sea', kind: 'water', material: 'water', channel: 1, solid: s, pos: [0, SEA_Y - 0.02, SEA_Z - 13.2], radius: 13 });
      out.push({ id: 'drops', kind: 'spheres', material: 'water', channel: 1, solid: s, radius: 0.055, points: F.PARCELS.map(([x0, d]) => at(x0, d)) });
      out.push({ id: 'floats', kind: 'spheres', material: 'glass', channel: 3, solid: s, radius: 0.2, points: FLOATS.map((x0) => { const p = at(x0, 0); return [p[0], p[1] + 0.12, p[2] + 0.05]; }) });
    }
    return out;
  }

  return makeFilm({ play, forms: F, labelsAt, bodiesAt, credit, index });
}
