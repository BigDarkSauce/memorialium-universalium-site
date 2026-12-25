/**
 * Set for plates of kind `machine` (js/arche/c1-plates/kinds/machine.js), built like episode 15's tape machine:
 *   a run plate is a tape of stone squares under a brass clockwork head that rolls along it, a rack of rule tablets
 *   above (the rule that fires slides forward and lights), the state cast in gold over the head, and under the tape the
 *   run so far, one row of gold beads per step. Each step acts the move it adds as a pure function of time: the rule
 *   lights, the head writes, rolls one square, the state changes, the row drops into the record.
 *   A halting plate is the decider's table on stone tiles: the diagonal lifts on a glass rod, the contrary machine C's
 *   row arrives as tiles that turn over, and threads tie each diagonal tile to the C tile that differs from it.
 * Every symbol, state and count comes from js/core/geb/machine.js; an open act's answer is never on the stage.
 * Readable strings are text bodies (crisp letters of their material) whose grains hand over to them.
 */
import { machine } from '../../core/geb/index.js';

const LIMIT = 60;
const CELL = 0.9; const TILE = 0.78; const TAPE_Y = -0.4; const GEAR_R = 0.36; const HEAD_Y = TAPE_Y + 1.15; const STATE_Y = HEAD_Y + 0.66;
const RULE = [2.15, 0.46, 0.14]; const RULE_DX = 2.32; const RULE_DY = 0.58; const RULE_Y = STATE_Y + 0.82;
const HIST_Y = TAPE_Y - 0.8; const HIST_DY = 0.2;
const T_CELL = 0.8; const T_TILE = 0.7; const T_Y = 1.55;

export const isRun = (plate) => plate?.machine !== undefined;
export const runOf = (plate) => machine.run(plate.machine, { tape: plate.tape ?? [], limit: plate.limit ?? LIMIT });

/** Small grain painters shared by the sets of this module: boxes, lines, rings, balls and letters, marked by channel. */
export function craft(kit) {
  const { put, letter, grain, markBody } = kit;
  const lerp3 = (a, b, u) => a.map((x, d) => x + (b[d] - x) * u);
  function box(f, at, count, c, [w, h, d], tone, k, mat, shell = 0.7) {
    for (let j = 0; j < count; j += 1) {
      const i = at + j; const u = (grain(i, 61) - 0.5) * w; const v = (grain(i, 62) - 0.5) * h;
      const q = grain(i, 63) < shell ? [u, v, d / 2] : grain(i, 64) < 0.5 ? [u, (v < 0 ? -1 : 1) * h / 2, (grain(i, 65) - 0.5) * d] : [(u < 0 ? -1 : 1) * w / 2, v, (grain(i, 65) - 0.5) * d];
      put(f, i, [c[0] + q[0], c[1] + q[1], c[2] + q[2]], tone, k, mat);
    }
    return at + count;
  }
  function line(f, at, count, a, b, tone, k, mat, thick = 0.02) {
    for (let j = 0; j < count; j += 1) { const i = at + j; const p = lerp3(a, b, (j + grain(i, 66)) / count); put(f, i, [p[0] + (grain(i, 67) - 0.5) * thick, p[1] + (grain(i, 68) - 0.5) * thick, p[2] + (grain(i, 69) - 0.5) * thick], tone, k, mat); }
    return at + count;
  }
  function path(f, at, count, pts, tone, k, mat, thick = 0.02) {
    const seg = []; let total = 0;
    for (let s = 1; s < pts.length; s += 1) { const l = Math.hypot(...pts[s].map((x, d) => x - pts[s - 1][d])); seg.push(l); total += l; }
    let used = at;
    seg.forEach((l, s) => { const c = s === seg.length - 1 ? at + count - used : Math.round((count * l) / (total || 1)); used = line(f, used, Math.max(0, c), pts[s], pts[s + 1], tone, k, mat, thick); });
    return at + count;
  }
  function ring(f, at, count, c, r, tone, k, mat, thick = 0.03) {
    for (let j = 0; j < count; j += 1) { const i = at + j; const a = ((j + grain(i, 70)) / count) * Math.PI * 2; const rr = r + (grain(i, 71) - 0.5) * thick; put(f, i, [c[0] + rr * Math.cos(a), c[1] + rr * Math.sin(a), c[2] + (grain(i, 72) - 0.5) * thick], tone, k, mat); }
    return at + count;
  }
  function ball(f, at, count, c, r, tone, k, mat) {
    for (let j = 0; j < count; j += 1) { const i = at + j; const z = grain(i, 73) * 2 - 1; const a = grain(i, 74) * Math.PI * 2; const q = Math.sqrt(1 - z * z); put(f, i, [c[0] + r * q * Math.cos(a), c[1] + r * z, c[2] + r * q * Math.sin(a)], tone, k, mat); }
    return at + count;
  }
  /** The grains of a string set in mono letters of height h centred at c (the same advance as a text body's). */
  function text(f, at, str, c, h, { per = 70, tone, k = 1.2, mat = 'chalk', align = 'center' } = {}) {
    const chars = [...String(str)]; const adv = 0.6 * h; const w = chars.length * adv;
    const x0 = align === 'left' ? c[0] + adv / 2 : align === 'right' ? c[0] - w + adv / 2 : c[0] - w / 2 + adv / 2;
    chars.forEach((ch, j) => {
      if (ch === ' ') return;
      const p = letter(ch, per, h * 0.72, 11 + j);
      for (let q = 0; q < per; q += 1) put(f, at + q, [x0 + j * adv + p[q * 3], c[1] + p[q * 3 + 1], c[2] + 0.02 + p[q * 3 + 2] * 0.1], tone, k, mat);
      at += per;
    });
    return at;
  }
  const mark = (f, from, to, ch) => { if (to > from) markBody(f, from, to - from, ch); return to; };
  /** A text body: crisp letters of a material (mono for formal strings, serif for words). */
  const T = (id, str, pos, height, material, solid, o = {}) => ({ id, kind: 'text', text: String(str), font: 'mono', material, channel: 3, solid, pos, height, ...o });
  /** A live camera with room: a little farther back and aimed a little higher, so the set clears a phone's top bar. */
  const roomy = (cam) => { const d = cam.pos[2] - cam.look[2]; const up = 0.055 * d; return { ...cam, pos: [cam.pos[0], cam.pos[1] + up, cam.look[2] + d * 1.1], look: [cam.look[0], cam.look[1] + up, cam.look[2]], span: (cam.span ?? 0) * 1.08 }; };
  return { lerp3, box, line, path, ring, ball, text, mark, T, roomy };
}

export default function make(kit) {
  const { fresh, put, TONE, GATHER, grain, solidity, settle, sway, span } = kit;
  const C = craft(kit);
  const T0 = GATHER + 0.6; // the move a step adds begins once its set has settled

  // ---- a run: the tape, the head, the rules and the record of the run ----------------------------------------------
  const geoCache = new WeakMap();
  function geo(plate) {
    if (geoCache.has(plate)) return geoCache.get(plate);
    const r = runOf(plate); const rules = plate.machine.rules;
    const low = Math.min(...r.frames.map((f) => Math.min(f.low, f.head))) - 1;
    const high = Math.max(...r.frames.map((f) => Math.max(f.low + f.cells.length - 1, f.head))) + 1;
    const mid = (low + high) / 2; const cols = rules.length > 4 ? 3 : 2; const rows = Math.ceil(rules.length / cols);
    const g = {
      r, rules, low, high, cells: high - low + 1, X: (p) => (p - mid) * CELL,
      ruleAt: (i) => { const row = Math.floor(i / cols); const col = i % cols; const inRow = Math.min(cols, rules.length - row * cols); return [(col - (inRow - 1) / 2) * RULE_DX, RULE_Y + (rows - 1 - row) * RULE_DY, 0]; },
      top: RULE_Y + (rows - 1) * RULE_DY + 0.5, histY: (j) => HIST_Y - j * HIST_DY,
    };
    geoCache.set(plate, g); return g;
  }
  /** What the stage shows: the last frame drawn, whether the step acts its move, and what is asked. */
  function view(plate, step, hide) {
    const g = geo(plate); let last = Math.min(step, g.r.steps); let asked = null;
    if (hide?.what === 'steps') { last = 0; asked = 'steps'; }
    if (hide?.what === 'ones' && Number.isInteger(hide.after)) { last = Math.max(0, Math.min(last, hide.after - 1)); asked = 'ones'; }
    const acts = last >= 1 && asked !== 'steps';
    const prev = acts ? last - 1 : last;
    const fired = acts ? firedRule(g, g.r.frames[prev]) : -1;
    return { g, last, prev, acts, asked, fired };
  }
  const cellAt = (fr, p) => machine.cellsOf(fr, p, p)[0];
  const firedRule = (g, fr) => g.rules.findIndex(([st, read]) => st === fr.state && read === cellAt(fr, fr.head));
  const ruleText = ([st, read, write, move, next]) => `${st} ${read} → ${write} ${move} ${next}`;
  /** The move as a function of time: rule lights, the head writes, rolls one square, the state changes, the row drops. */
  function phase(v, local) {
    if (!v.acts) return { glow: 0, write: 1, move: 1, state: 1, row: 1 };
    return { glow: span(local, T0, T0 + 0.5), write: span(local, T0 + 0.7, T0 + 1.25), move: Math.min(1, settle(0, 1, local - (T0 + 1.45), 3.4)), state: span(local, T0 + 2.3, T0 + 2.8), row: span(local, T0 + 2.6, T0 + 3.3) };
  }

  function runForm(plate, step, hide) {
    const v = view(plate, step, hide); const { g } = v; const fr = g.r.frames[v.last];
    const f = fresh(); let at = 0;
    // stone squares of the tape and its two brass rails (channel 2)
    let s0 = at;
    for (let p = g.low; p <= g.high; p += 1) at = C.box(f, at, 70, [g.X(p), TAPE_Y, -0.04], [TILE, TILE, 0.14], TONE.stone, 0.5, 'stone');
    for (const dy of [-0.5, 0.5]) at = C.line(f, at, 160, [g.X(g.low) - 0.55, TAPE_Y + dy, -0.08], [g.X(g.high) + 0.55, TAPE_Y + dy, -0.08], TONE.brass, 0.8, 'brass', 0.03);
    // the head: a toothed brass wheel over its square and a pointer down to it
    const hx = g.X(fr.head); // grains show the step's end: marked grains keep a faint trace
    for (let j = 0; j < 420; j += 1) { const i = at + j; const a = ((j + grain(i, 31)) / 420) * Math.PI * 2; const tooth = Math.max(0, Math.cos(10 * a)) ** 0.35; const rr = GEAR_R - 0.07 + 0.11 * tooth; put(f, i, [hx + rr * Math.cos(a), HEAD_Y + rr * Math.sin(a), 0.05], TONE.brass, 1, 'brass'); }
    at += 420;
    at = C.line(f, at, 90, [hx, HEAD_Y - GEAR_R, 0.05], [hx, TAPE_Y + TILE / 2 + 0.04, 0.05], TONE.brass, 0.9, 'brass', 0.03);
    // the rule tablets
    g.rules.forEach((_, i) => { at = C.box(f, at, 90, g.ruleAt(i), RULE, TONE.stone, 0.45, 'stone'); });
    // the record of the run: frames before the last as rows of gold beads
    for (let j = 0; j < v.last; j += 1) {
      const row = g.r.frames[j];
      for (let p = g.low; p <= g.high; p += 1) if (cellAt(row, p) === 1) at = C.ball(f, at, 14, [g.X(p), g.histY(j), 0], 0.06, TONE.gold, 1.1, 'gold');
    }
    at = C.mark(f, s0, at, 2);
    // the symbols, the state and the rules in letters that hand over to crisp text (channel 3)
    s0 = at;
    for (let p = g.low; p <= g.high; p += 1) { const d = cellAt(fr, p); at = C.text(f, at, String(d), [g.X(p), TAPE_Y, 0.1], d ? 0.52 : 0.44, { per: 90, tone: d ? TONE.gold : TONE.chalk, k: d ? 1.4 : 0.8, mat: d ? 'gold' : 'stone' }); }
    at = C.text(f, at, fr.state, [hx, STATE_Y, 0.05], 0.46, { per: 110, tone: TONE.gold, k: 1.4, mat: 'gold' });
    g.rules.forEach((rule, i) => { const c = g.ruleAt(i); at = C.text(f, at, ruleText(rule), [c[0], c[1], RULE[2] / 2 + 0.02], 0.27, { per: 34, tone: TONE.chalk, k: 1.1 }); });
    C.mark(f, s0, at, 3);
    // the faint lattice of the record (sand: it stays grains)
    for (let j = 0; j <= g.r.steps && at < kit.n; j += 1) for (let p = g.low; p <= g.high; p += 1, at += 1) put(f, at, [g.X(p), g.histY(j), -0.05], TONE.sand, j <= v.last ? 0.22 : 0.06, 'sand');
    return f;
  }

  function runBodies(plate, step, local, hide) {
    const v = view(plate, step, hide); const { g } = v; const a = g.r.frames[v.prev]; const b = g.r.frames[v.last]; const ph = phase(v, local);
    const s2 = solidity(local, GATHER + 0.1); const s3 = solidity(local, GATHER + 0.35); const out = [];
    out.push({ id: 'm-rail0', kind: 'bar', material: 'brass', channel: 2, solid: s2, a: [g.X(g.low) - 0.55, TAPE_Y - 0.5, -0.08], b: [g.X(g.high) + 0.55, TAPE_Y - 0.5, -0.08], thick: 0.03 });
    out.push({ id: 'm-rail1', kind: 'bar', material: 'brass', channel: 2, solid: s2, a: [g.X(g.low) - 0.55, TAPE_Y + 0.5, -0.08], b: [g.X(g.high) + 0.55, TAPE_Y + 0.5, -0.08], thick: 0.03 });
    const hx = g.X(a.head) + (g.X(b.head) - g.X(a.head)) * ph.move;
    for (let p = g.low; p <= g.high; p += 1) {
      const c = p - g.low; const under = Math.max(0, 1 - Math.abs(g.X(p) - hx) / CELL);
      out.push({ id: `m-sq${c}`, kind: 'slab', material: 'stone', channel: 2, solid: s2, pos: [g.X(p), TAPE_Y, -0.04 + 0.1 * under], size: [TILE, TILE, 0.14] });
      const was = cellAt(a, p); const now = cellAt(b, p); const writes = v.acts && p === a.head;
      const z = 0.15 + 0.1 * under;
      const sym = (id, d, solid, lift = 0) => ({ ...C.T(id, d, [g.X(p), TAPE_Y, z + lift], d ? 0.52 : 0.44, d ? 'gold' : 'stone', solid) });
      if (!writes) out.push(sym(`m-s${c}`, now, s3));
      else {
        out.push(sym(`m-s${c}`, was, s3 * (1 - ph.write)));
        if (ph.write > 0) out.push(sym(`m-w${c}`, now, s3 * ph.write, 0.5 * (1 - ph.write)));
      }
    }
    // the reading glass over the head's square, the wheel rolling with the head, its pointer
    const fr0 = TILE / 2 + 0.07; const zf = 0.3;
    [[[-fr0, -fr0], [fr0, -fr0]], [[fr0, -fr0], [fr0, fr0]], [[fr0, fr0], [-fr0, fr0]], [[-fr0, fr0], [-fr0, -fr0]]].forEach(([p, q], k) => out.push({ id: `m-win${k}`, kind: 'bar', material: 'brass', channel: 2, solid: s2, a: [hx + p[0], TAPE_Y + p[1], zf], b: [hx + q[0], TAPE_Y + q[1], zf], thick: 0.025 }));
    out.push({ id: 'm-gear', kind: 'gear', material: 'brass', channel: 2, solid: s2, pos: [hx, HEAD_Y, 0.05], radius: GEAR_R, teeth: 10, thick: 0.14, angle: -hx / GEAR_R + sway(0, local - T0 - 2.4, 0.04) });
    out.push({ id: 'm-ptr', kind: 'bar', material: 'brass', channel: 2, solid: s2, a: [hx, HEAD_Y - GEAR_R + 0.04, 0.05], b: [hx, TAPE_Y + TILE / 2 + 0.06, 0.12], thick: 0.03 });
    const stateBody = (id, st, solid) => C.T(id, st, [hx, STATE_Y, 0.05], 0.46, st === plate.machine.halt ? 'rust' : 'gold', solid);
    if (!v.acts || a.state === b.state) out.push(stateBody('m-st', b.state, s3));
    else { out.push(stateBody('m-st', a.state, s3 * (1 - ph.state))); if (ph.state > 0) out.push(stateBody('m-st2', b.state, s3 * ph.state)); }
    // the rules: the one that fires slides forward and its slab warms; the others step back while it acts
    g.rules.forEach((rule, i) => {
      const c = g.ruleAt(i); const on = i === v.fired; const z = on ? 0.18 * settle(0, 1, local - T0, 4) : 0;
      out.push({ id: `m-r${i}`, kind: 'slab', material: 'stone', channel: 2, solid: s2, pos: [c[0], c[1], c[2] + z], size: RULE, ...(on && ph.glow > 0.5 ? { tint: '#7a5a20' } : {}) });
      out.push(C.T(`m-rt${i}`, ruleText(rule), [c[0], c[1], RULE[2] / 2 + 0.11 + z], 0.27, on ? 'gold' : 'chalk', s3 * (v.fired >= 0 && !on ? 1 - 0.45 * ph.glow : 1)));
    });
    // the record: one row of gold beads per frame, the head's square as a glass bead under it
    for (let j = 0; j <= v.last; j += 1) {
      const row = g.r.frames[j]; const s = j < v.last ? s2 : (v.acts ? ph.row : s2); if (s <= 0) continue;
      const pts = []; for (let p = g.low; p <= g.high; p += 1) if (cellAt(row, p) === 1) pts.push([g.X(p), g.histY(j), 0]);
      if (pts.length) out.push({ id: `m-h${j}`, kind: 'spheres', material: 'gold', channel: 2, solid: s, radius: 0.075, points: pts });
      out.push({ id: `m-hh${j}`, kind: 'spheres', material: 'glass', channel: 2, solid: s * 0.9, radius: 0.04, points: [[g.X(row.head), g.histY(j) - 0.09, 0.02]] });
    }
    return out;
  }

  function runLabels(plate, step, local, lang, hide) {
    const v = view(plate, step, hide); const { g } = v; const out = []; const a = span(local, GATHER + 0.4, GATHER + 1.2);
    const left = g.X(g.low) - 0.75; const halted = !v.asked && g.r.frames[v.last].state === plate.machine.halt;
    out.push({ id: 'm-rules', text: 'rules: state, read → write, move, next', at: [0, g.top + 0.05, 0], tone: 'dim', size: 'xs', alpha: a });
    out.push({ id: 'm-step', text: `step ${v.last}`, at: [left, TAPE_Y, 0], tone: 'light', size: 'sm', alpha: a, lang: 'zxx' });
    out.push({ id: 'm-run', text: 'the run, a row a step', at: [0, g.histY(g.r.steps) - 0.32, 0], tone: 'dim', size: 'xs', alpha: a * 0.9 });
    if (v.asked === 'steps') out.push({ id: 'm-q', text: 'halts after ? steps', at: [0, TAPE_Y - 0.62, 0.3], tone: 'ember', size: 'sm', alpha: a });
    if (v.asked === 'ones') out.push({ id: 'm-q', text: `ones after ${hide.after} steps: ?`, at: [0, g.histY(hide.after), 0.3], tone: 'ember', size: 'sm', alpha: a });
    if (halted) out.push({ id: 'm-done', text: `halts after ${g.r.steps} steps with ${machine.ones(g.r.frames[g.r.steps])} ones`, at: [0, TAPE_Y - 0.62, 0.3], tone: 'gold', size: 'sm', alpha: span(local, T0 + 3, T0 + 3.8) });
    return out;
  }

  // ---- the halting table: what a would-be decider says, and the contrary machine C --------------------------------
  const tg = (t) => { const m = t.length; const x0 = -((m - 1) * T_CELL) / 2; return { m, cell: (r, c) => [x0 + c * T_CELL, T_Y - r * T_CELL, 0], cRow: (c) => [x0 + c * T_CELL, T_Y - m * T_CELL - 0.45, 0], x0 }; };
  const askedAt = (hide) => (hide?.what === 'contrary' && Number.isInteger(hide.at) ? hide.at - 1 : -1);
  function tableForm(plate, step, hide) {
    const t = plate.halting; const g = tg(t); const c = machine.contrary(t); const asked = askedAt(hide);
    const f = fresh(); let at = 0; let s0 = at;
    t.forEach((row, i) => row.forEach((_, j) => { at = C.box(f, at, 50, g.cell(i, j), [T_TILE, T_TILE, 0.12], TONE.stone, 0.45, 'stone'); }));
    if (step >= 2) c.forEach((_, j) => { at = C.box(f, at, 50, g.cRow(j), [T_TILE, T_TILE, 0.12], TONE.fire, 0.6, 'stone'); });
    at = C.mark(f, s0, at, 2); s0 = at;
    t.forEach((row, i) => row.forEach((d, j) => { at = C.text(f, at, String(d), [g.cell(i, j)[0], g.cell(i, j)[1], 0.1], 0.42, { per: 80, tone: d ? TONE.gold : TONE.chalk, k: d ? 1.3 : 0.8, mat: 'gold' }); }));
    if (step >= 2) c.forEach((d, j) => { at = C.text(f, at, j === asked ? '?' : String(d), [g.cRow(j)[0], g.cRow(j)[1], 0.1], 0.42, { per: 80, tone: TONE.light, k: 1.3, mat: 'gold' }); });
    at = C.mark(f, s0, at, 3);
    if (step >= 3) {
      s0 = at;
      c.forEach((_, i) => { at = C.line(f, at, 80, [g.cell(i, i)[0] + 0.22, g.cell(i, i)[1] - 0.3, 0.2], [g.cRow(i)[0] + 0.22, g.cRow(i)[1] + 0.3, 0.2], TONE.thread, 1, 'thread', 0.02); });
      at = C.mark(f, s0, at, 1);
      c.forEach((_, i) => { at = C.ring(f, at, 70, [g.cell(i, i)[0], g.cell(i, i)[1], 0.2], 0.42, TONE.fire, 1.2, 'ember'); at = C.ring(f, at, 70, [g.cRow(i)[0], g.cRow(i)[1], 0.2], 0.42, TONE.fire, 1.2, 'ember'); });
    }
    return f;
  }
  function tableBodies(plate, step, local, hide) {
    const t = plate.halting; const g = tg(t); const c = machine.contrary(t); const asked = askedAt(hide); const out = [];
    const s2 = solidity(local, GATHER + 0.15); const s3 = solidity(local, GATHER + 0.4);
    const h = step >= 2 ? (g.m + 1) * T_CELL + 0.75 : g.m * T_CELL + 0.3;
    out.push({ id: 'h-slate', kind: 'slab', material: 'stone', channel: 2, solid: s2 * 0.9, tint: '#4c4640', pos: [0, T_Y - (h - T_CELL) / 2 + 0.05, -0.3], size: [g.m * T_CELL + 0.5, h, 0.16] });
    t.forEach((row, i) => row.forEach((d, j) => {
      const diag = step >= 1 && i === j; const lift = diag ? settle(0, 0.26, local - T0 + 0.3, 3) : 0; const p = g.cell(i, j);
      out.push({ id: `h-t${i}.${j}`, kind: 'slab', material: 'stone', channel: 2, solid: s2, pos: [p[0], p[1], lift - 0.04], size: [T_TILE, T_TILE, 0.12], ...(diag ? { tint: '#7a5a20' } : {}) });
      out.push(C.T(`h-d${i}.${j}`, d, [p[0], p[1], lift + 0.13], 0.42, d ? 'gold' : 'stone', s3));
    }));
    if (step >= 1) { const a = g.cell(0, 0); const b = g.cell(g.m - 1, g.m - 1); out.push({ id: 'h-rod', kind: 'bar', material: 'glass', channel: 2, solid: solidity(local, T0), a: [a[0] - 0.42, a[1] + 0.42, 0.45], b: [b[0] + 0.42, b[1] - 0.42, 0.45], thick: 0.03 }); }
    if (step >= 2) c.forEach((d, j) => {
      const p = g.cRow(j); const open = j !== asked;
      // each of C's tiles turns over as it arrives: it shows the diagonal's word turned the other way
      const turn = open && step === 2 ? Math.PI * (1 - settle(0, 1, local - T0 - 0.25 * j, 2.6)) : 0;
      out.push({ id: `h-c${j}`, kind: 'slab', material: 'stone', channel: 2, solid: s2, tint: '#6e2f14', pos: [p[0], p[1], -0.04], size: [T_TILE, T_TILE, 0.12], rot: [turn, 0, 0] });
      out.push(C.T(`h-cd${j}`, open ? d : '?', [p[0], p[1], 0.13], 0.42, open ? 'gold' : 'chalk', s3 * (Math.abs(turn) < Math.PI / 2 ? 1 : 0)));
    });
    if (step >= 3) out.push({ id: 'h-ties', kind: 'tubes', material: 'thread', channel: 1, solid: solidity(local, T0 + 0.2), thick: 0.018, straight: true, paths: c.map((_, i) => [[g.cell(i, i)[0] + 0.22, g.cell(i, i)[1] - 0.3, 0.2], [g.cRow(i)[0] + 0.22, g.cRow(i)[1] + 0.3, 0.2]]) });
    return out;
  }
  function tableLabels(plate, step, local) {
    const t = plate.halting; const g = tg(t); const out = []; const a = span(local, GATHER + 0.3, GATHER + 1.1);
    t.forEach((_, i) => out.push({ id: `h-p${i}`, text: `P${i + 1}`, at: [g.x0 - 0.72, g.cell(i, 0)[1], 0], tone: 'dim', size: 'sm', alpha: a, lang: 'zxx' }));
    t.forEach((_, j) => out.push({ id: `h-in${j}`, text: String(j + 1), at: [g.cell(0, j)[0], T_Y + 0.62, 0], tone: 'dim', size: 'xs', alpha: a, lang: 'zxx' }));
    out.push({ id: 'h-input', text: 'input', at: [g.x0 - 0.72, T_Y + 0.62, 0], tone: 'dim', size: 'xs', alpha: a });
    out.push({ id: 'h-legend', text: '1 halts · 0 runs forever', at: [0, (step >= 2 ? g.cRow(0)[1] : g.cell(g.m - 1, 0)[1]) - 0.75, 0.2], tone: 'dim', size: 'sm', alpha: a });
    if (step >= 2) out.push({ id: 'h-C', text: 'C', at: [g.x0 - 0.72, g.cRow(0)[1], 0], tone: 'ember', size: 'md', alpha: a, lang: 'zxx' });
    if (step >= 3) out.push({ id: 'h-diff', text: 'C differs from each Pᵢ at input i', at: [0, T_Y + 1.05, 0.2], tone: 'ember', size: 'sm', alpha: span(local, T0 + 0.6, T0 + 1.4) });
    return out;
  }

  function cameraOf(plate) {
    if (!isRun(plate)) return { pos: [0.3, 0.1, 10.4], look: [0, -0.5, 0], span: 6.6 };
    const g = geo(plate); const bottom = g.histY(g.r.steps) - 0.5; const mid = (g.top + bottom) / 2; const h = g.top - bottom;
    return { pos: [0.3, mid + 0.4, Math.max(9.5, h * 1.42)], look: [0, mid, 0], span: Math.max(g.cells * CELL, 2 * RULE_DX + RULE[0]) + 0.9 };
  }
  return {
    form: (plate, step, hide) => (isRun(plate) ? runForm(plate, step, hide) : tableForm(plate, step, hide)),
    bodies: (plate, step, local, hide) => (isRun(plate) ? runBodies(plate, step, local, hide) : tableBodies(plate, step, local, hide)),
    labels: (plate, step, local, lang, hide) => (isRun(plate) ? runLabels(plate, step, local, lang, hide) : tableLabels(plate, step, local)),
    camera: (plate) => C.roomy(cameraOf(plate)),
    /** The camera on what a step adds: the rules and head at the start, the tape and head as it moves, the record when a count is asked. */
    focus(plate, step, hide) {
      if (!isRun(plate)) {
        const g = tg(plate.halting); const mid = T_Y - ((g.m - 1) * T_CELL) / 2;
        if (step <= 1) return { pos: [0.2, mid + 0.3, 7.6], look: [0, mid, 0], span: g.m * T_CELL + 1.4 };
        return { pos: [0.2, mid - 0.4, 8.4], look: [0, mid - 0.6, 0], span: g.m * T_CELL + 1.6 };
      }
      const v = view(plate, step, hide); const { g } = v; const w = g.cells * CELL + 1.2;
      if (v.asked === 'ones') { const y = (TAPE_Y + g.histY(hide.after)) / 2; return { pos: [0.2, y + 0.3, 7.8], look: [0, y, 0], span: w }; }
      if (step === 0 || v.asked === 'steps') { const y = (g.top + TAPE_Y) / 2; return { pos: [0.2, y + 0.4, 8], look: [0, y, 0], span: Math.max(w, 2 * RULE_DX + RULE[0] + 0.6) }; }
      const y = (STATE_Y + g.histY(v.last)) / 2; return { pos: [0.2, y + 0.3, 8], look: [0, y, 0], span: w };
    },
    /** A short cue computed from the plate; an open act's answer shows as "?". */
    cue(plate, step, hide, ask) {
      if (!isRun(plate)) {
        const c = machine.contrary(plate.halting); const e = askedAt(hide);
        if (ask?.what === 'contrary') return `C on input ${ask.at}: ${e >= 0 ? '?' : c[ask.at - 1] ? 'halts' : 'runs forever'}`;
        return ['the decider\'s table', `diagonal ${plate.halting.map((r, i) => r[i]).join(' ')}`, `C ${c.join(' ')}`, 'C differs from every row'][Math.min(step, 3)];
      }
      const v = view(plate, step, hide); const { g } = v; const fr = g.r.frames[v.last];
      if (v.asked === 'steps') return 'halts after ? steps';
      if (v.asked === 'ones') return `after ${hide.after} steps: ? ones`;
      if (ask?.what === 'steps') return `halts after ${g.r.steps} steps`;
      if (step === 0) return `${g.rules.length} rules, start in ${plate.machine.start}`;
      return fr.state === plate.machine.halt ? `halts: ${g.r.steps} steps, ${machine.ones(fr)} ones` : `step ${v.last}: state ${fr.state}, ${machine.ones(fr)} ones`;
    },
  };
}
