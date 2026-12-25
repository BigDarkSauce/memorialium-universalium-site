/**
 * Set for plates of kind `loops` (js/arche/c1-plates/kinds/loops.js), in the matter of episode 11 (BlooP and FlooP):
 *   a program: its code cut in a stone tablet, each loop framed in its own metal, the bound chalked in gold on the loop's
 *     door; under it a brass abacus whose glass beads count: the inner wire's beads slide one per step and spring back
 *     after each pass, the outer wire's one per pass, the out wire's one per increment (a pure function of time);
 *   a ladder: stone stairs, one per rung, each carrying its loops as nested metal frames: a new rung takes a copy of the
 *     frames of the rung below and closes one more frame around them;
 *   a search with no bound: one try after another as columns of ice rising against a gold line (n² ≥ a), or of glass
 *     beads stacked in pairs (2n is never odd), with a slow whirl of water below, the loop that has no count;
 *   the growth table: the three rules on a tablet and, per pair (m, n), four columns on a log scale, m + n in wax, m · n
 *     in stone, mⁿ in gold, A(m, n) in ice; the last rises out of the frame and keeps rising.
 * Every number comes from js/core/geb/loops.js; an open act's answer is never on the stage.
 */
import { loops } from '../../core/geb/index.js';
import { craft } from './machine.js';

const variant = (p) => (p?.program !== undefined ? 'program' : p?.ladder !== undefined ? 'ladder' : p?.growth !== undefined ? 'growth' : p?.search !== undefined ? 'search' : null);
const runOf = (p) => loops.run(loops.PROGRAMS[p.program], p.inputs);
const searchOf = (p) => loops.search(p.search, p.a, { limit: p.limit });
const NEST = ['brass', 'iron', 'gold', 'rust'];
const RUNG = Object.freeze({
  succ: { name: 'successor', formula: 'n + 1', at: ([, n]) => [`${n} + 1`, n + 1] },
  add: { name: 'addition', formula: 'm + n', at: ([m, n]) => [`${m} + ${n}`, m + n] },
  mul: { name: 'multiplication', formula: 'm · n', at: ([m, n]) => [`${m} · ${n}`, m * n] },
  pow: { name: 'power', formula: 'mⁿ', at: ([m, n]) => [`${m}${[...String(n)].map((d) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[Number(d)]).join('')}`, m ** n] },
});
const RULES = ['A(0, n) = n + 1', 'A(m + 1, 0) = A(m, 1)', 'A(m + 1, n + 1) = A(m, A(m + 1, n))'];
/** A closed rectangle as a dense path, so a tube follows its corners instead of cutting them. */
export const rect = (x0, y0, x1, y1, z, k = 10) => { const c = [[x0, y0], [x1, y0], [x1, y1], [x0, y1], [x0, y0]]; const out = []; for (let e = 0; e < 4; e += 1) for (let j = 0; j < k; j += 1) { const u = j / k; out.push([c[e][0] + (c[e + 1][0] - c[e][0]) * u, c[e][1] + (c[e + 1][1] - c[e][1]) * u, z]); } out.push([x0, y0, z]); return out; };
const grouped = (x) => String(x).replace(/\B(?=(\d{3})+(?!\d))/g, ',');

export default function make(kit) {
  const { fresh, put, TONE, GATHER, grain, solidity, settle, span } = kit;
  const C = craft(kit);
  const T0 = GATHER + 0.6;

  // ---- a bounded program: code tablet and abacus -----------------------------------------------------------------
  /** The program's lines, indented by nesting, with the loop each belongs to. */
  function linesOf(p, inputs) {
    const known = new Map(p.inputs.map((r, i) => [r, inputs[i]])); const out = []; const boxes = [];
    const walk = (body, d) => body.forEach((ins) => {
      if (ins[0] !== 'loop') { out.push({ text: ins[0] === 'inc' ? `${ins[1]} ← ${ins[1]} + 1` : `${ins[1]} ← ${ins[2]}`, d, op: ins[0] }); return; }
      const first = out.length; out.push({ text: `repeat ${ins[1]} times`, d, op: 'loop', bound: known.has(ins[1]) ? `${ins[1]} = ${known.get(ins[1])}` : null });
      walk(ins[2], d + 1); boxes.push({ first, last: out.length - 1, d });
    });
    walk(p.body, 0); return { lines: out, boxes };
  }
  const LH = 0.44; const CODE_W = 5.4; const CODE_TOP = 2.5;
  const lineY = (i) => CODE_TOP - 0.35 - i * LH;
  const AB = { x0: -2.5, x1: 2.5, step: 0.36, r: 0.15 };
  function progGeo(plate) {
    const p = loops.PROGRAMS[plate.program]; const r = runOf(plate); const { lines, boxes } = linesOf(p, plate.inputs);
    const codeBottom = lineY(lines.length - 1) - 0.35;
    const loopsIn = boxes.slice().sort((a, b) => a.d - b.d).map((b) => lines[b.first].text.split(' ')[1]);
    const wires = [...loopsIn.map((reg, k) => ({ reg, beads: plate.inputs[p.inputs.indexOf(reg)] ?? 0, outer: k === 0 })), { reg: 'out', beads: r.out }];
    const wy = (k) => codeBottom - 0.75 - k * 0.62;
    return { p, r, lines, boxes, codeBottom, wires, wy, bottom: wy(wires.length - 1) - 0.55 };
  }
  /** When each step of the run happens at local time: the set, then the increments, a pause after each pass. */
  function progTimes(g, passes) {
    const inner = g.wires.length > 2 ? g.wires[1].beads : 1; const ticks = []; let t = T0 + 0.7;
    for (let pass = 0; pass < passes; pass += 1) { for (let q = 0; q < inner; q += 1) { ticks.push({ t, pass, q }); t += 0.5; } t += 0.45; }
    return { set: T0 + 0.2, ticks, end: t };
  }
  const beadX = (b, n, moved) => (moved ? AB.x0 + 0.35 + b * AB.step : AB.x1 - 0.35 - (n - 1 - b) * AB.step);
  function programForm(plate, step, hide) {
    const g = progGeo(plate); const f = fresh(); let at = 0; let s0 = at;
    at = C.box(f, at, 600, [0, (CODE_TOP + g.codeBottom) / 2, -0.1], [CODE_W, CODE_TOP - g.codeBottom, 0.14], TONE.stone, 0.4, 'stone');
    for (const k of [0, 1]) at = C.line(f, at, 220, [AB.x0 - 0.3, g.wy(0) + 0.45 - k * (g.wy(0) - g.wy(g.wires.length - 1) + 0.9), 0], [AB.x1 + 0.3, g.wy(0) + 0.45 - k * (g.wy(0) - g.wy(g.wires.length - 1) + 0.9), 0], TONE.brass, 0.9, 'brass', 0.04);
    g.wires.forEach((w, k) => { at = C.line(f, at, 120, [AB.x0 - 0.3, g.wy(k), 0], [AB.x1 + 0.3, g.wy(k), 0], TONE.brass, 0.7, 'brass', 0.015); if (w.reg !== 'out') for (let b = 0; b < w.beads; b += 1) at = C.ball(f, at, 18, [beadX(b, w.beads, false), g.wy(k), 0], AB.r, TONE.glass, 1, 'glass'); });
    at = C.mark(f, s0, at, 2); s0 = at;
    g.lines.forEach((l, i) => { at = C.text(f, at, l.text, [-CODE_W / 2 + 0.35 + l.d * 0.45, lineY(i), 0.1], 0.28, { per: 28, tone: TONE.chalk, align: 'left' }); if (l.bound) at = C.text(f, at, l.bound, [CODE_W / 2 - 0.3, lineY(i), 0.1], 0.28, { per: 34, tone: TONE.gold, mat: 'gold', align: 'right' }); });
    return C.mark(f, s0, at, 3), f;
  }
  function programBodies(plate, step, local, hide) {
    const g = progGeo(plate); const out = []; const s2 = solidity(local, GATHER + 0.1); const s3 = solidity(local, GATHER + 0.4);
    const passes = Math.min(step, g.r.passes.length); const tm = progTimes(g, passes); const hideOut = hide?.what === 'out';
    out.push({ id: 'l-code', kind: 'slab', material: 'stone', channel: 2, solid: s2, pos: [0, (CODE_TOP + g.codeBottom) / 2, -0.1], size: [CODE_W, CODE_TOP - g.codeBottom, 0.14] });
    // the line at work glows: the set at first, then each increment
    const now = tm.ticks.filter((k) => local >= k.t).at(-1); const active = local < tm.set ? -1 : !now ? 0 : local - now.t < 0.35 ? g.lines.findIndex((l) => l.op === 'inc') : -1;
    g.lines.forEach((l, i) => {
      const x = -CODE_W / 2 + 0.35 + l.d * 0.45;
      out.push(C.T(`l-c${i}`, l.text, [x, lineY(i), 0.17], 0.28, i === active && local < tm.end ? 'gold' : 'chalk', s3, { align: 'left' }));
      if (l.bound) out.push(C.T(`l-b${i}`, l.bound, [CODE_W / 2 - 0.3, lineY(i), 0.17], 0.28, 'gold', s3, { align: 'right' }));
    });
    // each loop framed in its own metal, the outer one widest
    g.boxes.forEach((b, k) => {
      const x0 = -CODE_W / 2 + 0.15 + b.d * 0.45; const x1 = CODE_W / 2 - 0.12 - b.d * 0.05; const y0 = lineY(b.first) + LH / 2 - 0.02; const y1 = lineY(b.last) - LH / 2 + 0.04;
      out.push({ id: `l-box${k}`, kind: 'tubes', material: NEST[b.d] === 'gold' ? 'brass' : NEST[b.d], channel: 2, solid: s2, thick: 0.018, straight: true, paths: [rect(x0, y0, x1, y1, 0.14)] });
    });
    // the abacus: frame and wires of brass, beads of glass that slide as the run counts
    const top = g.wy(0) + 0.45; const bot = g.wy(g.wires.length - 1) - 0.45;
    [[[AB.x0 - 0.3, top, 0], [AB.x1 + 0.3, top, 0]], [[AB.x0 - 0.3, bot, 0], [AB.x1 + 0.3, bot, 0]], [[AB.x0 - 0.3, top, 0], [AB.x0 - 0.3, bot, 0]], [[AB.x1 + 0.3, top, 0], [AB.x1 + 0.3, bot, 0]]].forEach(([a, b], k) => out.push({ id: `l-f${k}`, kind: 'bar', material: 'brass', channel: 2, solid: s2, a, b, thick: 0.05 }));
    g.wires.forEach((w, k) => {
      out.push({ id: `l-w${k}`, kind: 'bar', material: 'brass', channel: 2, solid: s2, a: [AB.x0 - 0.3, g.wy(k), 0], b: [AB.x1 + 0.3, g.wy(k), 0], thick: 0.014 });
      if (w.reg === 'out' && hideOut) return;
      if (w.reg === 'out') {
        // out gains a gold bead each increment: it drops onto its place on the wire
        const pts = tm.ticks.filter((k2) => local >= k2.t).map((k2, b) => [AB.x0 + 0.35 + b * AB.step, g.wy(k) + 0.45 * (1 - settle(0, 1, local - k2.t, 6)), 0]);
        if (pts.length) out.push({ id: `l-bd${k}`, kind: 'spheres', material: 'gold', channel: 2, solid: s2, radius: AB.r, points: pts });
        return;
      }
      const pts = Array.from({ length: w.beads }, (_, b) => {
        // how far bead b has slid at local time: the outer wire by passes, the inner by steps of this pass, out by increments
        let u = 0;
        if (w.reg === 'out') { const k2 = tm.ticks[b]; u = k2 ? settle(0, 1, local - k2.t, 7) : 0; }
        else if (w.outer) { const lastTick = tm.ticks.filter((x) => x.pass === b).at(-1); u = lastTick ? settle(0, 1, local - lastTick.t - 0.2, 6) : 0; }
        else { const k2 = tm.ticks.find((x) => x.q === b && local >= x.t && local < x.t + 0.5 * (w.beads - b) + 0.2); u = k2 ? settle(0, 1, local - k2.t, 7) : 0; }
        return [beadX(b, w.beads, false) + (beadX(b, w.beads, true) - beadX(b, w.beads, false)) * u, g.wy(k), 0];
      });
      if (pts.length) out.push({ id: `l-bd${k}`, kind: 'spheres', material: w.reg === 'out' ? 'gold' : 'glass', channel: 2, solid: s2, radius: AB.r, points: pts });
    });
    return out;
  }
  function programLabels(plate, step, local, lang, hide) {
    const g = progGeo(plate); const out = []; const a = span(local, GATHER + 0.3, GATHER + 1.1);
    const passes = Math.min(step, g.r.passes.length); const tm = progTimes(g, passes);
    const done = tm.ticks.filter((k) => local >= k.t).length; const setDone = passes > 0 && local >= tm.set ? 1 : 0;
    const shownSteps = passes === 0 ? 0 : setDone + done; const shownOut = done;
    g.wires.forEach((w, k) => out.push({ id: `l-wl${k}`, text: w.reg === 'out' ? 'out' : w.outer ? `passes, ${w.reg}` : `this pass, ${w.reg}`, at: [AB.x0 - 1.05, g.wy(k), 0], tone: w.reg === 'out' ? 'gold' : 'light', size: 'xs', alpha: a, lang: 'zxx' }));
    const y = g.bottom - 0.05;
    out.push({ id: 'l-out', text: hide?.what === 'out' ? 'out = ?' : `out = ${shownOut}`, at: [-1.4, y, 0.2], tone: 'gold', size: 'sm', alpha: a, lang: 'zxx' });
    out.push({ id: 'l-steps', text: hide?.what === 'steps' ? 'steps in all: ?' : `steps: ${shownSteps}`, at: [1.4, y, 0.2], tone: hide?.what === 'steps' ? 'ember' : 'light', size: 'sm', alpha: a });
    if (passes === g.r.passes.length && !hide && local >= tm.end) out.push({ id: 'l-done', text: `halts after ${g.r.steps} steps; out = ${g.r.out}`, at: [0, y - 0.5, 0.2], tone: 'gold', size: 'sm', alpha: span(local, tm.end, tm.end + 0.6) });
    return out;
  }

  // ---- the ladder: stairs carrying nested frames ---------------------------------------------------------------------
  const STAIR = { w: 1.9, gap: 0.35, base: -1.7, d: 1.0 };
  const stairX = (i, n) => (i - (n - 1) / 2) * (STAIR.w + STAIR.gap);
  const stairH = (d) => 1.9 + 0.45 * d;
  const masked = (hide, i) => hide?.what === 'build' && i > 0;
  const frameSize = (j) => 0.22 + 0.17 * j;
  function ladderForm(plate, step, hide) {
    const n = plate.ladder.length; const last = Math.min(step, n - 1); const f = fresh(); let at = 0; let s0 = at;
    for (let i = 0; i <= last; i += 1) {
      const d = loops.depth(loops.PROGRAMS[plate.ladder[i]]); const h = masked(hide, i) ? stairH(1.5) : stairH(d);
      at = C.box(f, at, 420, [stairX(i, n), STAIR.base + h / 2, 0], [STAIR.w, h, STAIR.d], TONE.stone, 0.45, 'stone');
    }
    at = C.mark(f, s0, at, 2); s0 = at;
    for (let i = 0; i <= last; i += 1) {
      const k = plate.ladder[i]; const x = stairX(i, n); const d = loops.depth(loops.PROGRAMS[k]); const top = STAIR.base + (masked(hide, i) ? stairH(1.5) : stairH(d));
      if (masked(hide, i)) { at = C.text(f, at, '?', [x, top - 0.6, STAIR.d / 2 + 0.05], 0.6, { per: 160, tone: TONE.gold, mat: 'gold' }); continue; }
      at = C.text(f, at, RUNG[k].formula, [x, top - 0.38, STAIR.d / 2 + 0.05], 0.34, { per: 40, tone: TONE.gold, mat: 'gold' });
      at = C.text(f, at, RUNG[k].at(plate.inputs).join(' = '), [x, top - 0.78, STAIR.d / 2 + 0.05], 0.26, { per: 30, tone: TONE.chalk });
    }
    return C.mark(f, s0, at, 3), f;
  }
  function ladderBodies(plate, step, local, hide) {
    const n = plate.ladder.length; const last = Math.min(step, n - 1); const out = []; const s3 = solidity(local, GATHER + 0.4);
    for (let i = 0; i <= last; i += 1) {
      const k = plate.ladder[i]; const x = stairX(i, n); const d = loops.depth(loops.PROGRAMS[k]); const m = masked(hide, i);
      const fresh = i === last && last > 0; const rise = fresh ? settle(-1.2, 0, local - T0, 2.4) : 0;
      const h = m ? stairH(1.5) : stairH(d); const top = STAIR.base + h + rise;
      out.push({ id: `l-st${i}`, kind: 'slab', material: 'stone', channel: 2, solid: solidity(local, GATHER + 0.1), pos: [x, STAIR.base + h / 2 + rise, 0], size: [STAIR.w, h, STAIR.d] });
      const face = STAIR.d / 2 + 0.11;
      if (m) { out.push(C.T(`l-sq${i}`, '?', [x, top - 0.6, face], 0.6, 'gold', s3)); continue; }
      out.push(C.T(`l-sf${i}`, RUNG[k].formula, [x, top - 0.38, face], 0.34, 'gold', s3));
      out.push(C.T(`l-sv${i}`, RUNG[k].at(plate.inputs).join(' = '), [x, top - 0.78, face], 0.26, 'chalk', s3));
      // its loops as nested frames under the words: the inner ones fly over from the stair below, then the new one closes
      const cy = STAIR.base + 0.75 + rise;
      for (let j = 0; j < d; j += 1) {
        const copied = fresh && j < d - 1; const fly = copied ? settle(0, 1, local - T0 - 0.9, 3) : 1;
        const from = stairX(i - 1, n); const cx = from + (x - from) * fly; const lift = copied ? 0.5 * Math.sin(Math.PI * fly) : 0;
        const grow = fresh && j === d - 1 ? span(local, T0 + 2.1, T0 + 2.8) : 1; const r = frameSize(j) * (0.4 + 0.6 * grow);
        const z = face - 0.06 + lift; const y = cy + (copied ? (STAIR.base + 0.75 - cy) * (1 - fly) : 0);
        out.push({ id: `l-n${i}.${j}`, kind: 'tubes', material: ['brass', 'iron', 'brass', 'root'][j], channel: 2, solid: s3 * (fresh && j === d - 1 ? grow : 1), thick: 0.022, straight: true, paths: [rect(cx - r, y - r, cx + r, y + r, z, 6)] });
      }
      if (d === 0) out.push({ id: `l-n${i}.0`, kind: 'spheres', material: 'brass', channel: 2, solid: s3, radius: 0.08, points: [[x, cy, face]] });
    }
    return out;
  }
  function ladderLabels(plate, step, local, lang, hide) {
    const n = plate.ladder.length; const last = Math.min(step, n - 1); const out = []; const a = span(local, GATHER + 0.3, GATHER + 1.1);
    for (let i = 0; i <= last; i += 1) {
      const k = plate.ladder[i]; const m = masked(hide, i);
      out.push({ id: `l-ln${i}`, text: m ? '?' : RUNG[k].name, at: [stairX(i, n), STAIR.base - 0.32, 0.5], tone: m ? 'ember' : 'light', size: 'sm', alpha: a });
      if (!m) out.push({ id: `l-ld${i}`, text: `loops nested: ${loops.depth(loops.PROGRAMS[k])}`, at: [stairX(i, n), STAIR.base - 0.7, 0.5], tone: 'dim', size: 'xs', alpha: a });
    }
    out.push({ id: 'l-in', text: `at m = ${plate.inputs[0]}, n = ${plate.inputs[1]}`, at: [0, STAIR.base + stairH(3) + 0.55, 0], tone: 'dim', size: 'xs', alpha: a });
    if (last > 0 && !hide) out.push({ id: 'l-rep', text: 'each rung repeats the rung below', at: [0, STAIR.base + stairH(3) + 0.15, 0], tone: 'thread', size: 'sm', alpha: span(local, T0 + 2.4, T0 + 3) });
    return out;
  }

  // ---- a free search: tries against the target ---------------------------------------------------------------------
  const COL = 0.72; const BASE = -1.5;
  const colX = (k, m) => (k - (m - 1) / 2) * COL;
  const sqH = (v) => v * 0.05;
  const tryAt = (k) => T0 + 0.3 + 0.55 * k;
  const pairPts = (k, v, m, y0 = BASE) => Array.from({ length: v }, (_, b) => [colX(k, m) + (b % 2 ? 0.1 : -0.1), y0 + 0.11 + Math.floor(b / 2) * 0.2, 0]);
  function searchForm(plate, step, hide) {
    const r = searchOf(plate); const m = r.tries; const shown = hide?.what === 'tries' ? 0 : Math.min(step, r.tries); const f = fresh(); let at = 0; let s0 = at;
    at = C.box(f, at, 400, [0, BASE - 0.12, 0], [m * COL + 0.6, 0.2, 1.0], TONE.stone, 0.45, 'stone');
    if (plate.search === 'square') at = C.line(f, at, 220, [colX(0, m) - 0.4, BASE + sqH(plate.a), 0.3], [colX(m - 1, m) + 0.4, BASE + sqH(plate.a), 0.3], TONE.gold, 1.2, 'gold', 0.03);
    at = C.mark(f, s0, at, 2); s0 = at;
    for (let k = 0; k < shown; k += 1) at = C.text(f, at, String(r.trace[k].n), [colX(k, m), BASE - 0.45, 0.5], 0.3, { per: 40, tone: TONE.chalk });
    at = C.mark(f, s0, at, 3);
    // the whirl of the loop with no count: water drops circling under the floor (they stay drops)
    for (let j = 0; j < 1400 && at < kit.n; j += 1, at += 1) { const rr = 0.4 + 3.2 * (j / 1400) ** 0.7; const ang = (j % 3) * 2.09 + rr * 1.6; put(f, at, [rr * Math.cos(ang) * 1.2, BASE - 1.75 - 0.5 / (1 + rr), rr * Math.sin(ang) * 0.45 - 1.4], TONE.water, 0.18 + 0.25 / (0.5 + rr), 'water'); }
    return f;
  }
  function searchBodies(plate, step, local, hide) {
    const r = searchOf(plate); const m = r.tries; const shown = hide?.what === 'tries' ? 0 : Math.min(step, r.tries); const out = [];
    const s2 = solidity(local, GATHER + 0.1); const s3 = solidity(local, GATHER + 0.4);
    out.push({ id: 's-floor', kind: 'slab', material: 'stone', channel: 2, solid: s2, pos: [0, BASE - 0.12, 0], size: [m * COL + 0.6, 0.2, 1.0] });
    if (plate.search === 'square') out.push({ id: 's-line', kind: 'bar', material: 'gold', channel: 2, solid: s2, a: [colX(0, m) - 0.4, BASE + sqH(plate.a), 0.3], b: [colX(m - 1, m) + 0.4, BASE + sqH(plate.a), 0.3], thick: 0.025 });
    for (let k = 0; k < shown; k += 1) {
      const t = r.trace[k]; const grow = settle(0, 1, local - tryAt(k), 4); const on = span(local, tryAt(k) - 0.1, tryAt(k) + 0.2);
      out.push(C.T(`s-n${k}`, t.n, [colX(k, m), BASE - 0.45, 0.5], 0.3, t.ok ? 'gold' : 'chalk', s3));
      if (plate.search === 'square') {
        const h = Math.max(0.02, sqH(t.shown) * grow);
        if (t.shown > 0) out.push({ id: `s-c${k}`, kind: 'slab', material: t.ok ? 'gold' : 'ice', channel: 2, solid: on, pos: [colX(k, m), BASE + h / 2, 0], size: [0.46, h, 0.46] });
        out.push(C.T(`s-v${k}`, t.shown, [colX(k, m), BASE + sqH(t.shown) * grow + 0.26, 0.3], 0.24, t.ok ? 'gold' : 'ice', on * s3));
      } else {
        const pts = pairPts(k, t.shown, m).map((p) => [p[0], BASE + (p[1] - BASE) * grow, p[2]]);
        if (pts.length) out.push({ id: `s-c${k}`, kind: 'spheres', material: 'glass', channel: 2, solid: on, radius: 0.085, points: pts });
        out.push(C.T(`s-v${k}`, t.shown, [colX(k, m), BASE + 0.25 + Math.ceil(t.shown / 2) * 0.2 * grow, 0.3], 0.22, 'ice', on * s3));
      }
    }
    return out;
  }
  function searchLabels(plate, step, local, lang, hide) {
    const r = searchOf(plate); const m = r.tries; const shown = hide?.what === 'tries' ? 0 : Math.min(step, r.tries); const out = []; const a = span(local, GATHER + 0.3, GATHER + 1.1);
    const head = plate.search === 'square' ? `no bound: the least n with n² ≥ ${plate.a}` : 'no bound: an n whose double 2n is odd';
    const topY = plate.search === 'square' ? BASE + sqH(Math.max(plate.a, r.trace[m - 1].shown)) + 0.75 : BASE + Math.ceil(r.trace[m - 1].shown / 2) * 0.2 + 0.75;
    out.push({ id: 's-head', text: head, at: [0, topY, 0], tone: 'dim', size: 'sm', alpha: a });
    out.push({ id: 's-n', text: 'n', at: [colX(0, m) - 0.6, BASE - 0.45, 0.5], tone: 'dim', size: 'xs', alpha: a, lang: 'zxx' });
    if (plate.search === 'square') out.push({ id: 's-a', text: `a = ${plate.a}`, at: [colX(m - 1, m) + 0.95, BASE + sqH(plate.a), 0.3], tone: 'gold', size: 'sm', alpha: a, lang: 'zxx' });
    else out.push({ id: 's-pairs', text: '2n beads always pair up', at: [0, topY - 0.42, 0], tone: 'thread', size: 'xs', alpha: span(local, tryAt(2), tryAt(2) + 0.6) });
    if (hide?.what === 'tries') out.push({ id: 's-q', text: 'tries until it stops: ?', at: [0, BASE + 0.8, 0.3], tone: 'ember', size: 'sm', alpha: a });
    else if (shown === r.tries) out.push({ id: 's-end', text: r.found ? `found n = ${r.value} after ${r.tries} tries` : `${r.tries} tries and no n: none will ever fit`, at: [0, BASE - 0.95, 0.6], tone: r.found ? 'gold' : 'ember', size: 'sm', alpha: span(local, tryAt(shown) + 0.2, tryAt(shown) + 0.8) });
    return out;
  }

  // ---- the growth table -------------------------------------------------------------------------------------------
  const GW = 1.42; const GB = -1.9; const RT = 3.45; const RX = -0.55; const RW = 6.5;
  const grX = (i, m) => (i - (m - 1) / 2) * GW;
  const logH = (v) => 0.25 + 0.62 * Math.log10(v + 1);
  const FN = [['m + n', 'wax', (a, b) => a + b], ['m · n', 'stone', (a, b) => a * b], ['mⁿ', 'gold', (a, b) => a ** b]];
  const aAsked = (plate, hide) => (hide?.what === 'A' ? plate.growth.findIndex(([a, b]) => a === hide.m && b === hide.n) : -1);
  const growthShown = (plate, step, hide) => Math.max(Math.min(step, plate.growth.length), aAsked(plate, hide) + 1);
  const rowAt = (i) => T0 + 0.25 + 0.7 * i;
  function growthForm(plate, step, hide) {
    const m = plate.growth.length; const shown = growthShown(plate, step, hide); const f = fresh(); let at = 0; let s0 = at;
    at = C.box(f, at, 500, [RX, RT - 0.62, -0.1], [RW, 1.55, 0.14], TONE.stone, 0.4, 'stone');
    at = C.box(f, at, 300, [0, GB - 0.12, 0], [m * GW + 0.4, 0.2, 1.0], TONE.stone, 0.45, 'stone');
    at = C.mark(f, s0, at, 2); s0 = at;
    RULES.forEach((r, i) => { at = C.text(f, at, r, [RX, RT - 0.2 - i * 0.42, 0.1], 0.27, { per: 22, tone: TONE.chalk }); });
    for (let i = 0; i < shown; i += 1) at = C.text(f, at, `${plate.growth[i][0]}, ${plate.growth[i][1]}`, [grX(i, m), GB - 0.42, 0.5], 0.26, { per: 30, tone: TONE.chalk });
    return C.mark(f, s0, at, 3), f;
  }
  function growthBodies(plate, step, local, hide) {
    const m = plate.growth.length; const shown = growthShown(plate, step, hide); const asked = aAsked(plate, hide); const out = [];
    const s2 = solidity(local, GATHER + 0.1); const s3 = solidity(local, GATHER + 0.4);
    out.push({ id: 'g-rules', kind: 'slab', material: 'stone', channel: 2, solid: s2, pos: [RX, RT - 0.62, -0.1], size: [RW, 1.55, 0.14] });
    RULES.forEach((r, i) => out.push(C.T(`g-r${i}`, r, [RX, RT - 0.2 - i * 0.42, 0.06], 0.27, 'chalk', s3)));
    out.push({ id: 'g-floor', kind: 'slab', material: 'stone', channel: 2, solid: s2, pos: [0, GB - 0.12, 0], size: [m * GW + 0.4, 0.2, 1.0] });
    for (let i = 0; i < shown; i += 1) {
      const [a, b] = plate.growth[i]; const x = grX(i, m); const t0 = i < Math.min(step, m) ? rowAt(i) : T0;
      out.push(C.T(`g-mn${i}`, `${a}, ${b}`, [x, GB - 0.42, 0.5], 0.26, 'chalk', s3));
      FN.forEach(([, mat, fn], j) => { const h = logH(fn(a, b)) * settle(0, 1, local - t0 - 0.1 * j, 4); if (h > 0.01) out.push({ id: `g-b${i}.${j}`, kind: 'slab', material: mat, channel: 2, solid: s2, pos: [x - 0.48 + j * 0.27, GB + h / 2, 0], size: [0.22, h, 0.22] }); });
      if (i === asked) { out.push(C.T(`g-av${i}`, '?', [x + 0.33, GB + 0.45, 0.3], 0.42, 'gold', s3)); continue; }
      const v = loops.ackermann(a, b); const tA = t0 + 0.4;
      // A(m, n) in ice: written down if it can be; else a column that rises out of the frame and keeps rising
      const full = v !== null ? logH(v) : 6 + 0.9 * Math.max(0, local - tA - 1.2);
      const h = Math.max(0.01, (v !== null ? full * settle(0, 1, local - tA, 3.4) : Math.min(full, 0.4 + 2.2 * Math.max(0, local - tA))));
      out.push({ id: `g-a${i}`, kind: 'slab', material: 'ice', channel: 2, solid: s2, pos: [x + 0.33, GB + h / 2, 0], size: [0.3, h, 0.3] });
      if (v !== null) out.push(C.T(`g-av${i}`, grouped(v), [x + 0.33, GB + full + 0.22, 0.3], v > 999 ? 0.2 : 0.26, 'ice', s3 * span(local, tA + 0.6, tA + 1)));
    }
    return out;
  }
  function growthLabels(plate, step, local, lang, hide) {
    const m = plate.growth.length; const shown = growthShown(plate, step, hide); const out = []; const a = span(local, GATHER + 0.3, GATHER + 1.1);
    out.push({ id: 'g-rt', text: 'the three rules of A', at: [RX, RT + 0.45, 0], tone: 'dim', size: 'xs', alpha: a });
    const legend = [['m + n', 'sand'], ['m · n', 'dim'], ['mⁿ', 'gold'], ['A(m, n)', 'light']];
    legend.forEach(([t, tone], j) => out.push({ id: `g-l${j}`, text: t, at: [(j - 1.5) * 1.35 - 0.9, GB - 0.95, 0.4], tone, size: 'xs', alpha: a, lang: 'zxx' }));
    out.push({ id: 'g-scale', text: 'heights on a log scale', at: [2.9, GB - 0.95, 0.4], tone: 'dim', size: 'xs', alpha: a });
    for (let i = 0; i < shown; i += 1) {
      const [p, q] = plate.growth[i]; if (loops.ackermann(p, q) !== null || i === aAsked(plate, hide)) continue;
      out.push({ id: `g-dig${i}`, text: `A(${p}, ${q}) has ${grouped(loops.digits(p, q))} digits`, at: [grX(i, m) - 0.4, GB + 2.0, 0.6], tone: 'light', size: 'sm', alpha: span(local, rowAt(i) + 1.6, rowAt(i) + 2.3) });
    }
    if (aAsked(plate, hide) >= 0) out.push({ id: 'g-q', text: `A(${hide.m}, ${hide.n}) = ?`, at: [grX(aAsked(plate, hide), m) + 0.33, GB + 1.05, 0.6], tone: 'ember', size: 'sm', alpha: a, lang: 'zxx' });
    return out;
  }

  // ---- the set -------------------------------------------------------------------------------------------------------
  const pick = { program: [programForm, programBodies, programLabels], ladder: [ladderForm, ladderBodies, ladderLabels], search: [searchForm, searchBodies, searchLabels], growth: [growthForm, growthBodies, growthLabels] };
  function cameraOf(plate) {
      const v = variant(plate);
      if (v === 'program') { const g = progGeo(plate); const y = (CODE_TOP + g.bottom) / 2 - 0.2; return { pos: [0.2, y + 0.4, 10.2], look: [0, y, 0], span: 8.8 }; }
      if (v === 'ladder') return { pos: [0.4, 0.8, 10], look: [0, 0.4, 0], span: plate.ladder.length * (STAIR.w + STAIR.gap) + 0.8 };
      if (v === 'search') { const m = searchOf(plate).tries; return { pos: [0.2, 0.4, 9.4], look: [0, -0.1, 0], span: m * COL + 2.2 }; }
      return { pos: [0.2, 0.7, 10.8], look: [0, 0.4, 0], span: plate.growth.length * GW + 1.2 };
  }
  return {
    form: (plate, step, hide) => pick[variant(plate)][0](plate, step, hide),
    bodies: (plate, step, local, hide) => pick[variant(plate)][1](plate, step, local, hide),
    labels: (plate, step, local, lang, hide) => pick[variant(plate)][2](plate, step, local, lang, hide),
    camera: (plate) => C.roomy(cameraOf(plate)),
    /** The camera on what a step adds: the code when nothing has run, the abacus as it counts, the newest stair, the tries. */
    focus(plate, step, hide) {
      const v = variant(plate);
      if (v === 'program') { const g = progGeo(plate); if (step === 0) return { pos: [0.1, (CODE_TOP + g.codeBottom) / 2 - 0.4, 7.2], look: [0, (CODE_TOP + g.codeBottom) / 2 - 0.6, 0], span: CODE_W + 1.6 }; const y = (g.wy(0) + g.bottom) / 2; return { pos: [0.1, y + 0.4, 7], look: [0, y + 0.2, 0], span: AB.x1 - AB.x0 + 2.8 }; }
      if (v === 'ladder') { const n = plate.ladder.length; const last = Math.min(step, n - 1); if (hide?.what === 'build') return { pos: [0.2, 0.6, 9.4], look: [0, 0.3, 0], span: n * (STAIR.w + STAIR.gap) + 0.6 }; const x = (stairX(Math.max(0, last - 1), n) + stairX(last, n)) / 2; return { pos: [x + 0.2, 0.5, 6.6], look: [x, 0.1, 0], span: last ? 2 * (STAIR.w + STAIR.gap) + 0.4 : STAIR.w + 1.4 }; }
      if (v === 'search') { const m = searchOf(plate).tries; return { pos: [0.1, 0.3, 8.6], look: [0, -0.2, 0], span: m * COL + 1.4 }; }
      const i = aAsked(plate, hide); const m = plate.growth.length;
      if (i >= 0) return { pos: [grX(i, m) + 0.2, GB + 1.1, 5.4], look: [grX(i, m), GB + 0.9, 0], span: 3 * GW };
      return { pos: [0.1, 0.4, 9.6], look: [0, 0.3, 0], span: m * GW + 0.8 };
    },
    cue(plate, step, hide) {
      const v = variant(plate);
      if (v === 'program') { const r = runOf(plate); if (hide?.what === 'steps') return 'steps in all: ?'; if (hide?.what === 'out') return 'out = ?'; const k = Math.min(step, r.passes.length); return k === 0 ? `${plate.inputs.join(' and ')} on the doors` : `${k} passes: out ${r.passes[k - 1].regs.out}, ${r.passes[k - 1].steps} steps`; }
      if (v === 'ladder') { const last = Math.min(step, plate.ladder.length - 1); if (hide?.what === 'build') return `${plate.ladder.length} rungs to order`; const k = plate.ladder[last]; return `${RUNG[k].name}: ${RUNG[k].at(plate.inputs).join(' = ')}`; }
      if (v === 'search') { const r = searchOf(plate); if (hide?.what === 'tries') return 'tries until it stops: ?'; const k = Math.min(step, r.tries); return k === r.tries ? (r.found ? `found n = ${r.value} in ${r.tries} tries` : `${r.tries} tries, never found`) : `${k} tries so far`; }
      const i = aAsked(plate, hide); if (i >= 0) return `A(${hide.m}, ${hide.n}) = ?`;
      const shown = growthShown(plate, step, hide); const [p, q] = plate.growth[shown - 1] ?? [0, 0]; const a = loops.ackermann(p, q);
      return shown ? `A(${p}, ${q}) = ${a !== null ? grouped(a) : `${grouped(loops.digits(p, q))} digits`}` : 'the three rules';
    },
  };
}
