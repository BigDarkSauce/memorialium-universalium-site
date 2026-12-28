/**
 * Episode 15 of the GEB cinema, "Church, Turing and halting": the screenplay (ep15-play.js) and its formations
 * (ep15-forms.js) made into a pure function of time by js/cinema/film.js, with labels pinned to the things and the solid
 * bodies the settled shapes become (docs/rebuild/cinema/02-MATTER.md): wax squares, a brass clockwork head that slides
 * and turns one tooth per step, thread looms, a brass abacus with glass beads that slide, two brass tops that spin (one
 * falls when its machine halts), an iron grid of glass beads and stones, a thread knot with a bead running round it.
 * Every number in a label is computed (machine.run, loops.run, machine.contrary, halting-cinema.fate).
 *
 *   makeEpisode({ glyph?, n? }) -> { play, ep, frameAt(t), index, holds, hold: null, credit, forms }
 */
import { span } from '../../core/cinema/timeline.js';
import { solidity, settle } from '../../core/cinema/bodies.js';
import { loops, machine } from '../../core/geb/index.js';
import { TWO, SPINNER, fate, wellFormed, watcherErrs } from '../../core/geb/halting-cinema.js';
import { drift } from '../camera.js';
import { glyphPoints } from '../glyphs.js';
import { makeFilm } from '../film.js';
import { PLAY, INDEX, CREDIT } from './ep15-play.js';
import { createForms, TAPE_Y, HEAD_Y, GEAR_R, GEAR_TEETH, RUN, LOOM_ROWS, TABLE, tableAt, C_ROW_Y, TOPS, TABLETS, SUMS, GLASS, WHIRL, TIMES, COLUMN } from './ep15-forms.js';
import { HOLD, HOLD_CAMERA } from './ep15-hold.js';
import { bar, post, floated } from './ep15-stand.js';

/** Deep dive 1: how long the watcher watches at local time (steps), and where its cut stands. */
export const watchAt = (local) => (local < 5.6 ? 1 : local < 11.0 ? 3 : 6);
const VERSIONS = ['in words', 'standard', 'step for step', 'cell by cell', 'any mind'];
const SAMPLE = '--p---q-----'; const SAMPLE_CHECK = wellFormed(SAMPLE);
const LOOM_TOP = 1.45; // the top of the warp (ep15-forms.js warpPath)
const RATE = 8; // one-digit products a second, the same for all three hourglasses

const fade = (local, a, b, c = Infinity, d = Infinity) => span(local, a, b) * (1 - span(local, c, d));
const lerp = (a, b, u) => a + (b - a) * u;
const TICK = 0.9; const TICK0 = 3.4; // the tops' machines: one step every TICK seconds from TICK0
const FATE_TWO = fate(TWO); const FATE_SPIN = fate(SPINNER);
const ADD = loops.run(loops.PROGRAMS.add, [3, 4]);

/** Where the current shot of a scene is: its index, and how far it has moved (0..1). */
function shotPhase(scene, local) {
  let k = -1; scene.shots.forEach((s, i) => { if (s.at <= local) k = i; });
  if (k < 0) return { k: -1, u: 0 };
  const s = scene.shots[k]; return { k, u: s.dur > 0 ? span(local, s.at, s.at + s.dur) : 1 };
}

/** The tops: tilt, precession and spin of each, from time alone; the halting one falls at its last step. */
export function topPose(side, local) {
  const halts = side === 0; const tFall = TICK0 + FATE_TWO.steps * TICK;
  const tau = local - tFall;
  const theta = halts && tau > 0 ? settle(0.08, 1.3, tau, 2.6) : 0.08 + 0.02 * Math.sin(local * 1.7);
  const phi = halts && tau > 0 ? 2.1 * tFall + 0.4 * (1 - Math.exp(-2 * tau)) : 2.1 * local + side;
  const psi = halts && tau > 0 ? 9 * tFall + 2 * (1 - Math.exp(-2.5 * tau)) : 9 * local;
  const axis = [Math.sin(theta) * Math.cos(phi), Math.cos(theta), Math.sin(theta) * Math.sin(phi)];
  const cx = TOPS.x[side]; const tipY = TOPS.floor + Math.max(0, TOPS.R * Math.sin(theta) - TOPS.arm * Math.cos(theta) + 0.04);
  const tip = [cx, tipY, 0];
  const centre = tip.map((x, d) => x + axis[d] * TOPS.arm);
  return { theta, phi, psi, axis, tip, centre };
}

function topBodies(side, local, solid) {
  const { axis, tip, centre, theta, phi, psi } = topPose(side, local);
  const rx = Math.atan2(-Math.cos(theta), Math.sin(theta) * Math.sin(phi)); const ry = Math.asin(Math.sin(theta) * Math.cos(phi));
  // two directions across the disc, to put the knob on its rim
  const u0 = Math.abs(axis[0]) < 0.9 ? [1, 0, 0] : [0, 0, 1];
  const dot = u0[0] * axis[0] + u0[1] * axis[1] + u0[2] * axis[2];
  let u = u0.map((x, d) => x - dot * axis[d]); const ul = Math.hypot(...u); u = u.map((x) => x / ul);
  const v = [axis[1] * u[2] - axis[2] * u[1], axis[2] * u[0] - axis[0] * u[2], axis[0] * u[1] - axis[1] * u[0]];
  const knob = centre.map((x, d) => x + TOPS.R * 0.92 * (Math.cos(psi) * u[d] + Math.sin(psi) * v[d]) + axis[d] * 0.13);
  const top = tip.map((x, d) => x + axis[d] * (TOPS.arm + TOPS.spindle));
  return [
    { id: `top-disc-${side}`, kind: 'disc', material: 'brass', channel: 2, solid, pos: centre, rot: [rx, ry, 0], radius: TOPS.R, thick: 0.2 },
    { id: `top-spindle-${side}`, kind: 'bar', material: 'brass', channel: 2, solid, a: tip, b: top, thick: 0.045 },
    { id: `top-knob-${side}`, kind: 'spheres', material: 'brass', channel: 2, solid, radius: 0.08, points: [knob] },
  ];
}

/** play, index and credit may be a deep dive's (ep15-d1.js, ep15-d2.js), which reuses these scenes by id. */
export function makeEpisode({ glyph = glyphPoints, n = 12000, play = PLAY, index = INDEX, credit = CREDIT } = {}) {
  const F = createForms({ glyph, n });

  /** The head after the run scene's shots: its square and the gear's turn, eased between steps. */
  function headAt(scene, local) {
    if (scene.id !== 'run') return { x: F.cellX(F.frameOf(0).head), turn: 0, step: 0 };
    const { k, u } = shotPhase(scene, local);
    const step = k + 1; const a = F.frameOf(Math.max(0, step - 1)); const b = F.frameOf(step);
    if (k < 0) return { x: F.cellX(a.head), turn: 0, step: 0 };
    return { x: lerp(F.cellX(a.head), F.cellX(b.head), u), turn: ((step - 1 + u) * Math.PI * 2) / GEAR_TEETH, step };
  }

  function labelsAt(scene, local) {
    const out = [];
    const L = (id, text, at, o = {}) => out.push({ id, text, at, tone: 'light', size: 'sm', alpha: 1, ...o });
    const end = (a) => fade(local, a, a + 0.8, scene.dur - 0.8, scene.dur);
    if (scene.id === 'tape' || scene.id === 'run') {
      const h = headAt(scene, local); const fr = F.frameOf(h.step);
      L('state', fr.state === 'H' ? 'halt' : `state ${fr.state}`, [h.x, HEAD_Y + GEAR_R + 0.45, 0], { tone: 'gold', size: 'md', alpha: scene.id === 'tape' ? end(3.2) : end(0) });
      if (scene.id === 'run') {
        L('step', `step ${h.step}`, [F.cellX(-4), TAPE_Y - 0.95, 0], { alpha: end(1.6) });
        const last = RUN.frames.at(-1); const marks = last.cells.filter((d) => d === 1).length;
        L('done', `halted: ${RUN.steps} steps, ${marks} marks`, [F.cellX(2.5), TAPE_Y - 0.95, 0], { tone: 'gold', alpha: end(15.4) });
      }
    }
    if (scene.id === 'thesis') {
      const a = end(4.4);
      L('lm', 'tape machine', [-F.LOOM_X, F.LOOM_BOTTOM - 0.45, 0], { tone: 'thread', alpha: a });
      L('lp', 'loop program', [F.LOOM_X, F.LOOM_BOTTOM - 0.45, 0], { tone: 'thread', alpha: a });
      const left = F.loomRows(-1);
      LOOM_ROWS.forEach(([m, k], r) => L(`sum${r}`, `${m}+${k}=${left[r]}`, [0, F.rowY(r), 0], { size: 'xs', alpha: fade(local, 5.6 + r * 0.3, 6.2 + r * 0.3, scene.dur - 0.8, scene.dur) }));
    }
    if (scene.id === 'steps') {
      SUMS.forEach((sum, g) => {
        const done = Math.min(sum.steps, Math.max(0, Math.floor((local - 3.4) * RATE)));
        L(`m${g}`, `${sum.a.length} × ${sum.b.length} digits`, [GLASS.x[g], GLASS.top + GLASS.R + 0.45, 0], { tone: 'sand', size: 'xs', alpha: end(3.2) });
        L(`s${g}`, done >= sum.steps ? `${sum.steps} steps: done` : `${done} steps`, [GLASS.x[g], GLASS.bottom - GLASS.R - 0.4, 0], { tone: done >= sum.steps ? 'gold' : 'light', alpha: end(3.2) });
      });
    }
    if (scene.id === 'watch') {
      const n = watchAt(local);
      for (const [st, count] of TIMES) L(`c${st}`, String(count), [COLUMN.x(st), COLUMN.base + COLUMN.h(count) + 0.35, 0], { tone: st > n ? 'ember' : 'gold', size: 'xs', alpha: end(3.0) });
      for (const [st] of TIMES) L(`s${st}`, `${st}`, [COLUMN.x(st), COLUMN.base - 0.45, 0], { tone: 'sand', size: 'xs', alpha: end(3.0) });
      L('w', `watch ${n} steps: ${watcherErrs(n, TIMES)} halting machines called endless`, [0, COLUMN.base - 1.05, 0], { tone: watcherErrs(n, TIMES) ? 'ember' : 'gold', alpha: end(3.6) });
    }
    if (scene.id === 'church') {
      L('form', `well formed? ${SAMPLE_CHECK.ok ? 'yes' : 'no'}, after ${SAMPLE_CHECK.steps} looks`, [0, 0.9, -2.2], { tone: 'gold', alpha: end(1.6) });
      L('thm', 'a theorem? the search has no bound', [0, 0.4, -2.2], { tone: 'ember', alpha: end(6.6) });
    }
    if (scene.id === 'computable') {
      const { k } = shotPhase(scene, local); const passes = Math.max(0, k);
      const out3 = passes ? ADD.passes[passes - 1].regs.out : 3;
      L('out', `out ${out3}`, [F.AB.left - 1.25, F.AB.out, 0], { tone: 'gold', alpha: end(3.2) });
      L('n', `passes ${passes} of ${ADD.passes.length}`, [F.AB.left - 1.25, F.AB.bound, 0], { alpha: end(3.2) });
      L('halt', `stops: 3 + 4 = ${ADD.out}`, [0, F.AB.bottom - 0.5, 0], { tone: 'gold', alpha: end(12.6) });
    }
    if (scene.id === 'tops') {
      const steps = Math.max(0, Math.floor((local - TICK0) / TICK) + 1);
      const s0 = Math.min(steps, FATE_TWO.steps);
      const y = TOPS.floor - 0.55;
      L('t0', s0 >= FATE_TWO.steps ? `halted at step ${FATE_TWO.steps}` : `step ${s0}`, [TOPS.x[0], y, 0], { tone: s0 >= FATE_TWO.steps ? 'gold' : 'light', alpha: end(3.2) });
      L('t1', `step ${steps}: still running`, [TOPS.x[1], y, 0], { tone: FATE_SPIN.halts === false ? 'ember' : 'light', alpha: end(3.2) });
    }
    if (scene.id === 'decider' || scene.id === 'contrary') {
      const a = end(scene.id === 'decider' ? 3.2 : 0);
      for (let j = 0; j < 5; j += 1) L(`in${j}`, String(j + 1), [tableAt(0, j)[0], tableAt(0, j)[1] + 0.6, 0], { size: 'xs', tone: 'sand', alpha: a });
      for (let i = 0; i < 5; i += 1) L(`pr${i}`, `P${i + 1}`, [tableAt(i, 0)[0] - 0.75, tableAt(i, 0)[1], 0], { size: 'xs', tone: 'sand', alpha: a });
      if (scene.id === 'contrary') {
        const { k } = shotPhase(scene, local);
        const yC = k >= 2 ? tableAt(k - 2, 0)[1] : C_ROW_Y;
        L('C', 'C', [tableAt(0, 4)[0] + 0.8, yC, 0.45], { tone: 'ember', size: 'md', alpha: fade(local, 6.6, 7.4, scene.dur - 0.8, scene.dur) });
        if (k >= 2) { const r = k - 2; L('diff', `differs from P${r + 1} at input ${r + 1}`, [0, C_ROW_Y - 0.05, 0], { tone: 'ember', alpha: fade(local, 11.4, 12.0, scene.dur - 0.8, scene.dur) }); }
      }
    }
    if (scene.id === 'knot') {
      // D's word about C on c, and what C then does: the opposite (machine.contrary on any extension, ep15-rigor halting.self).
      const said = local < 7.4 ? 1 : 0; const does = 1 - said; const a = fade(local, 4.8, 5.4, scene.dur - 0.8, scene.dur);
      L('d', `D says: ${said ? 'C halts on c' : 'C runs forever on c'}`, [0, 2.65, 0], { tone: 'gold', alpha: a });
      L('c', `so C ${does ? 'halts' : 'runs forever'}`, [0, -1.85, 0], { tone: 'ember', alpha: a });
    }
    return out;
  }

  // ---- bodies ------------------------------------------------------------------------------------------------------
  /** The gold 1 on each marked square, as letters cast on the face (text bodies); a mark being written fades in. */
  function markBodies(frameIdx, writing, solid) {
    const fr = F.frameOf(frameIdx); const prev = F.frameOf(Math.max(0, frameIdx - 1)); const out = [];
    for (let c = 0; c < F.CELLS; c += 1) {
      const p = F.P_LOW + c; const on = machine.cellsOf(fr, p, p)[0] === 1; if (!on) continue;
      const fresh = machine.cellsOf(prev, p, p)[0] !== 1 && frameIdx > 0;
      out.push({ id: `mark${c}`, kind: 'text', text: '1', font: 'mono', material: 'gold', channel: 3, solid: solid * (fresh ? writing : 1), pos: [F.cellX(p), TAPE_Y - 0.02, 0.1], height: 0.55 });
    }
    return out;
  }
  // the squares rest on a thin rail with a post near each end, clear of the step and halt labels under the tape
  const RAIL_Y = TAPE_Y - F.CELL_SIZE / 2 - 0.03; const RAIL_X = [F.cellX(F.P_LOW) - 0.4, F.cellX(F.P_LOW + F.CELLS - 1) + 0.4];
  const cellBodies = (solid) => {
    const held = { channel: 3, solid };
    return [...Array.from({ length: F.CELLS }, (_, c) => ({ id: `cell${c}`, kind: 'slab', material: 'wax', channel: 3, solid, pos: [F.cellX(F.P_LOW + c), TAPE_Y, -0.02], size: [F.CELL_SIZE, F.CELL_SIZE, 0.12] })),
      bar('tape-rail', [RAIL_X[0], RAIL_Y, -0.02], [RAIL_X[1], RAIL_Y, -0.02], held, { thick: 0.03 }),
      ...[-1, 1].map((s) => post(`tape-rail-post${s < 0 ? 'L' : 'R'}`, [s * F.cellX(5), RAIL_Y - 0.03, -0.02], held))];
  };
  /** The head's axle pin from the gear's hub out of its back and the post it rides on, behind the tape. */
  const headStand = (x, solid) => {
    const held = { channel: 2, solid }; const z = -0.32;
    return [bar('tape-head-axle', [x, HEAD_Y, 0.05], [x, HEAD_Y, z], held, { thick: 0.04 }), post('tape-head-post', [x, HEAD_Y - 0.04, z], held)];
  };
  function headBodies(scene, local, solid) {
    const h = headAt(scene, local);
    return [
      { id: 'gear', kind: 'gear', material: 'brass', channel: 2, solid, pos: [h.x, HEAD_Y, 0.05], radius: GEAR_R, teeth: GEAR_TEETH, thick: 0.16, angle: h.turn },
      { id: 'pointer', kind: 'bar', material: 'brass', channel: 2, solid, a: [h.x, HEAD_Y - GEAR_R + 0.05, 0.05], b: [h.x, TAPE_Y + F.CELL_SIZE / 2 + 0.06, 0.05], thick: 0.035 },
      ...headStand(h.x, solid),
    ];
  }

  function bodiesAt(scene, local, t) {
    const out = [];
    if (scene.id === 'clerk') out.push(...cellBodies(solidity(local, 8.6, scene.dur + 2)));
    if (scene.id === 'tape') { out.push(...cellBodies(1)); out.push(...headBodies(scene, local, solidity(local, 3.0, scene.dur + 2))); }
    if (scene.id === 'run') {
      const s = solidity(local, -2, scene.dur + 0.4); const { k, u } = shotPhase(scene, local);
      out.push(...cellBodies(s), ...headBodies(scene, local, s), ...markBodies(k + 1, u, s));
    }
    if (scene.id === 'coda') out.push(...cellBodies(solidity(local, 3.4, 7.05)));
    if (scene.id === 'thesis') {
      const s = solidity(local, 4.2, scene.dur + 0.4);
      for (const side of [-1, 1]) {
        out.push({ id: `warp${side}`, kind: 'tubes', material: 'thread', channel: 1, solid: s, thick: 0.022, straight: true, paths: Array.from({ length: F.WARP }, (_, j) => F.warpPath(side, j)) });
        F.loomRows(side).forEach((len, r) => { if (len > 0) out.push({ id: `weft${side}-${r}`, kind: 'band', material: 'thread', channel: 1, solid: s, path: F.weftPath(side, r, len, true), width: 0.17, twist: 0, closed: false }); });
        // the loom's two beams the warp is strung between, and a post at each end of them
        const held = { channel: 1, solid: s }; const x0 = side * F.LOOM_X; const nm = `thesis-loom${side < 0 ? 'L' : 'R'}`;
        for (const [k, y] of [['top', LOOM_TOP + 0.03], ['bottom', F.LOOM_BOTTOM - 0.03]]) out.push(bar(`${nm}-beam-${k}`, [x0 - 1.4, y, 0], [x0 + 1.4, y, 0], held, { thick: 0.03 }));
        for (const e of [-1, 1]) out.push(post(`${nm}-post${e < 0 ? 'L' : 'R'}`, [x0 + e * 1.46, LOOM_TOP + 0.03, 0], held));
      }
    }
    if (scene.id === 'computable') {
      const s = solidity(local, 3.2, scene.dur + 0.4);
      F.abacusFrame().forEach(([a, b], i) => out.push({ id: `ab${i}`, kind: 'bar', material: 'brass', channel: 2, solid: s, a, b, thick: i < 4 ? 0.06 : 0.018 }));
      for (const e of [-1, 1]) out.push(post(`computable-abacus-leg${e < 0 ? 'L' : 'R'}`, [e * (F.AB.right + 0.4), F.AB.bottom - 0.06, 0], { channel: 2, solid: s }));
      const { k, u } = shotPhase(scene, local); const pass = Math.max(0, k); const prev = Math.max(0, pass - 1); const w = k >= 1 ? u : 1;
      const at = (wire, b) => { const p = F.abacusBead(wire, 3, 4, b, prev); const q = F.abacusBead(wire, 3, 4, b, pass); return p.map((x, d) => lerp(x, q[d], w)); };
      const pts = [...Array.from({ length: 7 }, (_, b) => at('out', b)), ...Array.from({ length: 4 }, (_, b) => at('bound', b))];
      out.push({ id: 'beads', kind: 'spheres', material: 'glass', channel: 3, solid: s, radius: F.AB.R, points: pts });
    }
    if (scene.id === 'versions') {
      const s = solidity(local, 3.4, scene.dur + 0.4);
      const lit = local >= 20.2 ? 4 : Math.min(3, Math.max(-1, Math.floor((local - 4.6) / 4.4)));   // the boldest caption names two steps: cell by cell at 17.8 s, any mind as it reaches 'every process of a mind'
      TABLETS.forEach((t, i) => {
        // a lit version shows on its slab, a warmer, brighter chalk; every step keeps the same dark ink
        out.push({ id: `tablet${i}`, kind: 'slab', material: 'chalk', ...(i <= lit ? { tint: '#fff0d0' } : {}), channel: 3, solid: s, pos: [t.pos[0], t.pos[1], 0], size: t.size });
        out.push({ id: `tablet-text${i}`, kind: 'text', text: VERSIONS[i], font: 'serif', material: i <= lit ? 'gold' : 'iron', tint: '#1e2636', channel: 3, solid: s, pos: [t.pos[0], t.pos[1], t.size[2] / 2 + 0.11], height: 0.32 });
        // each tablet stands on the one below on two short studs, where the two overlap
        if (i > 0) { const lo = TABLETS[i - 1]; const y0 = lo.pos[1] + lo.size[1] / 2; const y1 = t.pos[1] - t.size[1] / 2; const xm = (t.pos[0] + lo.pos[0]) / 2;
          for (const e of [-1, 1]) out.push(bar(`versions-stud${i}-${e < 0 ? 'l' : 'r'}`, [xm + e * 0.4, y0, 0], [xm + e * 0.4, y1, 0], { channel: 3, solid: s })); }
      });
    }
    if (scene.id === 'steps') {
      const s = solidity(local, 3.4, scene.dur + 0.4);
      GLASS.x.forEach((x, g) => {
        for (const [k, y] of [['t', GLASS.top], ['b', GLASS.bottom]]) out.push({ id: `bulb${g}${k}`, kind: 'lens', material: 'glass', channel: 1, solid: s * 0.85, pos: [x, y, 0], radius: GLASS.R, thick: GLASS.R });
        out.push({ id: `neck${g}`, kind: 'bar', material: 'glass', channel: 1, solid: s * 0.85, a: [x, GLASS.bottom + GLASS.R - 0.05, 0], b: [x, GLASS.top - GLASS.R + 0.05, 0], thick: 0.07 });
      });
    }
    if (scene.id === 'watch') {
      const n = watchAt(local); const prev = local < 11.0 ? 1 : 3; const t0 = local < 11.0 ? 5.6 : 11.0;
      const x = COLUMN.x(prev + 0.5) + (COLUMN.x(n + 0.5) - COLUMN.x(prev + 0.5)) * span(local, t0, t0 + 1.2);
      out.push({ id: 'cut', kind: 'bar', material: 'iron', channel: 1, solid: solidity(local, 3.0, scene.dur + 0.4), a: [x, COLUMN.base - 0.2, 0.3], b: [x, COLUMN.base + 2.8, 0.3], thick: 0.05 });
    }
    if (scene.id === 'church') {
      const period = 2.6; const k = Math.floor(Math.max(0, local - 3.4) / period);
      out.push({ id: 'pool', kind: 'water', material: 'water', channel: 1, solid: solidity(local, 3.4, scene.dur + 0.4), pos: [0, WHIRL.y, WHIRL.z], radius: 4.2, ripple: [0, WHIRL.z, t - local + 3.4 + k * period, 1] });
    }
    if (scene.id === 'tops') { const s = solidity(local, 2.8, scene.dur + 0.4); out.push(...topBodies(0, local, s), ...topBodies(1, local, s)); }
    if (scene.id === 'decider' || scene.id === 'contrary') {
      const s = scene.id === 'decider' ? solidity(local, 3.2, scene.dur + 2) : solidity(local, -2, scene.dur + 0.4);
      out.push({ id: 'grid', kind: 'grid', material: 'iron', channel: 1, solid: s, xs: F.gridXs, ys: [...F.gridYs].reverse(), z: -0.1, thick: 0.02 });
      for (const x of [F.gridXs[0], F.gridXs.at(-1)]) out.push(post(`${scene.id}-grid-leg${x < 0 ? 'L' : 'R'}`, [x, F.gridYs.at(-1) - 0.022, -0.1], { channel: 1, solid: s }));
      const pts = (v) => TABLE.flatMap((row, i) => row.flatMap((d, j) => (d === v ? [tableAt(i, j)] : [])));
      const TABLE_WHY = 'the decider\'s answers, one bead in each cell of the table: a diagram of program by input, not a rack';
      out.push(floated({ id: 'halts', kind: 'spheres', material: 'glass', channel: 3, solid: s, radius: 0.19, points: pts(1) }, TABLE_WHY));
      out.push(floated({ id: 'forever', kind: 'spheres', material: 'stone', channel: 3, solid: s, radius: 0.17, points: pts(0) }, TABLE_WHY));
    }
    if (scene.id === 'knot') {
      const s = solidity(local, 3.8, scene.dur + 0.4);
      out.push({ id: 'knot', kind: 'tubes', material: 'thread', channel: 1, solid: s, thick: 0.07, paths: [F.knotPath] });
      // two thin struts from low on the knot out to the floor, wide of the word under it
      for (const e of [-1, 1]) { const p = F.knotAt(Math.PI + e * 0.5); const top = [p[0], p[1] - 0.07, p[2]];
        out.push(bar(`knot-strut${e < 0 ? 'L' : 'R'}`, top, [top[0] + Math.sign(top[0]) * 0.9, -1.9, top[2]], { channel: 1, solid: s })); }
      const u = 0.55 * Math.max(0, local - 4.8); // the question runs round the knot and comes back to C
      out.push({ id: 'question', kind: 'spheres', material: 'glass', channel: 3, solid: s, radius: 0.17, points: [F.knotAt(u)] });
    }
    return out;
  }

  /** The interactive beat: the learner is the head (ep15-hold.js); state k is the run after k steps. */
  function holdFrame(k, prev, mix, time) {
    const a = F.frameOf(prev); const b = F.frameOf(k); const u = Math.min(1, Math.max(0, mix)); const e = u * u * (3 - 2 * u);
    const x = F.cellX(a.head) + (F.cellX(b.head) - F.cellX(a.head)) * e;
    return {
      from: F.get(`tape:two:${prev}`), to: F.get(`tape:two:${k}`), fromKey: `tape:two:${prev}`, toKey: `tape:two:${k}`,
      mix: u, lift: 0.3, stagger: 0.1, jitter: 1, time, size: 6, glow: 1,
      // the phone frames the squares the head walks over (cells -4 to 0), the step count on the left and the state above
      camera: { ...drift(HOLD_CAMERA, time, 0.5), phone: { look: [-2.2, 0.5, 0], span: 6.8, weight: 1, hold: true } },
      labels: [{ id: 'state', text: b.state === 'H' ? 'halt' : `state ${b.state}`, at: [x, HEAD_Y + GEAR_R + 0.45, 0], tone: 'gold', size: 'md', alpha: 1 },
        { id: 'step', text: `step ${k}`, at: [F.cellX(-4), TAPE_Y - 0.95, 0], tone: 'light', size: 'sm', alpha: 1 }],
      bodies: [...cellBodies(1), ...markBodies(k, u, 1),
        { id: 'gear', kind: 'gear', material: 'brass', channel: 2, solid: 1, pos: [x, HEAD_Y, 0.05], radius: GEAR_R, teeth: GEAR_TEETH, thick: 0.16, angle: ((prev + (k - prev) * e) * Math.PI * 2) / GEAR_TEETH },
        { id: 'pointer', kind: 'bar', material: 'brass', channel: 2, solid: 1, a: [x, HEAD_Y - GEAR_R + 0.05, 0.05], b: [x, TAPE_Y + F.CELL_SIZE / 2 + 0.06, 0.05], thick: 0.035 },
        ...headStand(x, 1)],
    };
  }

  const film = makeFilm({ play, forms: F, labelsAt, bodiesAt, credit, index });
  const at = film.ep.holds.find((h) => h.id === HOLD.id);
  return at ? { ...film, hold: { ...HOLD, t: at.t }, holdFrame } : film;
}
