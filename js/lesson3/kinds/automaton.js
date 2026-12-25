/**
 * Set for plates of kind `automaton` (js/arche/c1-plates/kinds/automaton.js): an elementary cellular automaton grows
 * on a dark slate, one row of gold beads per step, a glass rule sweeping down as each row is computed from the row above
 * (a pure function of the time since the step began). Under it the ladder of levels stands as three stone tablets, each
 * carrying its own pattern in beads, its name and its count of live cells; once the grid is whole, a thread frames every
 * copy of one level's pattern in turn, so the eye sees patterns made of cells and the whole made of patterns.
 * Every cell, count and copy comes from js/core/geb/automaton.js; an open act's answer is never on the stage.
 */
import { automaton } from '../../core/geb/index.js';
import { craft } from './machine.js';
import { rect } from './loops.js';

const CS = 0.235; const BEAD = 0.092; const TOP = 2.1; const RUNG = [2.3, 1.55, 0.16];

export default function make(kit) {
  const { fresh, put, TONE, GATHER, solidity, settle, span } = kit;
  const C = craft(kit);
  const T0 = GATHER + 0.3; const ROW_DT = 0.24; // the first row lands at T0; each next row ROW_DT later

  const cache = new WeakMap();
  function geo(plate) {
    if (cache.has(plate)) return cache.get(plate);
    const rows = automaton.run(plate); const w = plate.width; const seed = plate.start[0];
    const g = {
      rows, w, seed, X: (i) => (i - (w - 1) / 2) * CS, Y: (t) => TOP - t * CS,
      bottom: TOP - (rows.length - 1) * CS, ladder: plate.ladder ?? [],
    };
    g.rungY = g.bottom - 1.45;
    g.rungX = (i) => (i - (g.ladder.length - 1) / 2) * (RUNG[0] + 0.35);
    g.live = g.ladder.map((r) => automaton.unitLive(rows, r.height, seed));
    g.copies = g.ladder.map((r) => automaton.copies(rows, r.height, seed));
    cache.set(plate, g); return g;
  }
  /** What the stage shows: rows 0..last, the asked row (if any), and what the ladder may say. */
  function view(plate, step, hide) {
    const g = geo(plate); let last = Math.min(step, g.rows.length - 1);
    const asked = hide?.what === 'live' && Number.isInteger(hide.row) ? hide.row : null;
    if (asked !== null) last = Math.min(last, asked - 1);
    const names = !(hide?.what === 'levels' || hide?.what === 'level-of'); const values = hide?.what !== 'levels';
    const whole = last === g.rows.length - 1 && names;
    return { g, last, asked, names, values, whole };
  }
  const rowAt = (t) => T0 + t * ROW_DT;
  /** The level whose copies are framed at local time: cells, patterns, symbols in turn, patterns at the map's moment. */
  const framedAt = (v, local) => { if (!v.whole) return -1; const t = local - rowAt(v.last) - 1; if (t < 0) return -1; return (Math.floor(t / 4) + 2) % v.g.ladder.length; };
  /** A rung's own pattern: the first `height` rows of the unit window, as bead positions inside its tablet. */
  function miniOf(g, i) {
    const h = g.ladder[i].height; const wdt = 2 * h - 1; const s = Math.min(1.9 / wdt, 0.62 / h); const c = [g.rungX(i), g.rungY + 0.33, 0.2]; const pts = [];
    for (let t = 0; t < h; t += 1) for (let x = 0; x < wdt; x += 1) if (g.rows[t][g.seed - h + 1 + x]) pts.push([c[0] + (x - (wdt - 1) / 2) * s, c[1] + ((h - 1) / 2 - t) * s, c[2]]);
    return { pts, r: Math.min(0.09, s * 0.42) };
  }

  function form(plate, step, hide) {
    const v = view(plate, step, hide); const { g } = v; const f = fresh(); let at = 0;
    // the live cells, marked to channel 1: they fade slowly as the rows crystallise from the top
    let s0 = at;
    for (let t = 0; t <= v.last; t += 1) g.rows[t].forEach((c, i) => { if (c) at = C.ball(f, at, 26, [g.X(i), g.Y(t), 0.06], BEAD * 0.9, TONE.gold, 1.2, 'gold'); });
    at = C.mark(f, s0, at, 1);
    // the slate and the rung tablets (channel 2) and the minis on them
    s0 = at;
    at = C.box(f, at, 700, [0, (TOP + g.bottom) / 2, -0.12], [g.w * CS + 0.4, g.rows.length * CS + 0.4, 0.1], TONE.stone, 0.32, 'stone', 0.85);
    g.ladder.forEach((_, i) => {
      at = C.box(f, at, 160, [g.rungX(i), g.rungY, -0.05], RUNG, TONE.stone, 0.42, 'stone');
      if (v.values) for (const p of miniOf(g, i).pts) at = C.ball(f, at, 6, p, 0.05, TONE.gold, 1, 'gold');
    });
    at = C.mark(f, s0, at, 2);
    // the names on the tablets, in letters that hand over to crisp text
    s0 = at;
    g.ladder.forEach((r, i) => { at = C.text(f, at, v.names ? r.say.en : '?', [g.rungX(i), g.rungY - 0.27, 0.12], 0.3, { per: 45, tone: TONE.chalk }); });
    at = C.mark(f, s0, at, 3);
    // the lattice of every cell, faint sand that stays grains
    for (let t = 0; t < g.rows.length; t += 1) for (let i = 0; i < g.w && at < kit.n; i += 1, at += 1) put(f, at, [g.X(i), g.Y(t), -0.02], TONE.sand, t <= v.last ? 0.2 : 0.07, 'sand');
    return f;
  }

  function bodies(plate, step, local, hide) {
    const v = view(plate, step, hide); const { g } = v; const out = [];
    const s2 = solidity(local, GATHER + 0.1); const s3 = solidity(local, GATHER + 0.5);
    // the slate is channel 1's body: it hardens over the whole growth, so the grains of the cells fade as the rows land
    out.push({ id: 'a-slate', kind: 'slab', material: 'stone', channel: 1, solid: 0.92 * span(local, T0 - 0.2, rowAt(v.last) + 1), tint: '#2e2b28', pos: [0, (TOP + g.bottom) / 2, -0.16], size: [g.w * CS + 0.4, g.rows.length * CS + 0.4, 0.1] });
    for (let t = 0; t <= v.last; t += 1) {
      const pts = []; g.rows[t].forEach((c, i) => { if (c) pts.push([g.X(i), g.Y(t), 0.06]); });
      const s = span(local, rowAt(t), rowAt(t) + 0.35);
      if (pts.length && s > 0) out.push({ id: `a-r${t}`, kind: 'spheres', material: 'gold', channel: 2, solid: s, radius: BEAD, points: pts.map((p) => [p[0], p[1], p[2] + 0.25 * (1 - s)]) });
    }
    // the rule's glass straightedge sweeping down to the row being computed, then gone
    const sweep = Math.min(v.last, Math.max(0, (local - T0) / ROW_DT));
    const glassOn = span(local, T0 - 0.3, T0) * (1 - span(local, rowAt(v.last) + 0.3, rowAt(v.last) + 1.1));
    if (glassOn > 0) out.push({ id: 'a-edge', kind: 'bar', material: 'glass', channel: 2, solid: glassOn, a: [g.X(0) - 0.25, g.Y(sweep) - CS * 0.5, 0.22], b: [g.X(g.w - 1) + 0.25, g.Y(sweep) - CS * 0.5, 0.22], thick: 0.03 });
    // the ladder: three tablets, their names, their counts and their patterns
    const lit = framedAt(v, local);
    g.ladder.forEach((r, i) => {
      const lift = lit === i ? 0.16 : 0; const c = [g.rungX(i), g.rungY, -0.05 + lift];
      out.push({ id: `a-k${i}`, kind: 'slab', material: 'stone', channel: 2, solid: s2, pos: c, size: RUNG, ...(lit === i ? { tint: '#a8843a' } : {}) });
      out.push(C.T(`a-kn${i}`, v.names ? r.say.en : '?', [c[0], c[1] - 0.27, 0.18 + lift], 0.3, v.names ? 'chalk' : 'gold', s3, { font: v.names ? 'serif' : 'mono' }));
      if (v.values) {
        out.push(C.T(`a-kv${i}`, `${g.live[i]} live`, [c[0], c[1] - 0.56, 0.18 + lift], 0.18, 'stone', s3));
        const m = miniOf(g, i); out.push({ id: `a-km${i}`, kind: 'spheres', material: 'gold', channel: 2, solid: s2, radius: m.r, points: m.pts.map((p) => [p[0], p[1], p[2] + lift]) });
      }
    });
    if (lit >= 0) {
      const h = g.ladder[lit].height; const wdt = (2 * h - 1) * CS; const hh = h * CS; const pad = 0.03;
      const paths = g.copies[lit].map(([t, x]) => { const x0 = g.X(x) - CS / 2 - pad; const y0 = g.Y(t) + CS / 2 + pad; const x1 = x0 + wdt + 2 * pad; const y1 = y0 - hh - 2 * pad; return rect(x0, y0, x1, y1, 0.2, 6); });
      const t0 = rowAt(v.last) + 1 + 4 * Math.floor((local - rowAt(v.last) - 1) / 4);
      const s = span(local, t0, t0 + 0.5) * (1 - span(local, t0 + 3.4, t0 + 4));
      if (h > 1) out.push({ id: `a-frames${lit}`, kind: 'tubes', material: 'thread', channel: 1, solid: s, thick: 0.014, straight: true, paths });
    }
    return out;
  }

  function labels(plate, step, local, lang, hide) {
    const v = view(plate, step, hide); const { g } = v; const out = []; const a = span(local, GATHER + 0.3, GATHER + 1.1);
    out.push({ id: 'a-rule', text: `rule ${plate.rule}, a row a step`, at: [g.X(0) + 1.2, TOP + 0.45, 0], tone: 'dim', size: 'xs', alpha: a });
    for (let t = 0; t <= v.last; t += 4) out.push({ id: `a-n${t}`, text: String(t), at: [g.X(0) - 0.45, g.Y(t), 0], tone: 'dim', size: 'xs', alpha: a * span(local, rowAt(t), rowAt(t) + 0.4), lang: 'zxx' });
    if (v.asked !== null) {
      out.push({ id: 'a-q', text: `row ${v.asked}: ? live`, at: [0, g.Y(v.asked), 0.3], tone: 'ember', size: 'sm', alpha: a });
    } else {
      const t = v.last; out.push({ id: 'a-now', text: `row ${t}: ${automaton.live(g.rows[t])} live`, at: [g.X(g.w - 1) - 1.1, TOP + 0.45, 0], tone: 'gold', size: 'xs', alpha: span(local, rowAt(t) + 0.2, rowAt(t) + 0.8), lang: 'zxx' });
    }
    out.push({ id: 'a-lad', text: 'levels, lowest on the left', at: [0, g.rungY - RUNG[1] / 2 - 0.25, 0.2], tone: 'dim', size: 'xs', alpha: a });
    const lit = framedAt(v, local);
    if (lit >= 0 && v.values) out.push({ id: 'a-copies', text: `${g.ladder[lit].say.en}: found ${g.copies[lit].length} times`, at: [0, g.bottom - 0.42, 0.3], tone: 'thread', size: 'sm', alpha: span(local, rowAt(v.last) + 1, rowAt(v.last) + 1.5) });
    return out;
  }

  function cameraOf(plate) { const g = geo(plate); const top = TOP + 0.6; const bot = g.rungY - RUNG[1] / 2 - 0.5; const y = (top + bot) / 2; return { pos: [0.2, y + 0.4, Math.max(9.6, (top - bot) * 1.4)], look: [0, y, 0], span: g.w * CS + 1.6 }; }
  return {
    form, bodies, labels,
    camera: (plate) => C.roomy(cameraOf(plate)),
    /** The camera on what a step adds: the first rows while they are few, the asked row, the ladder for a level, else the whole. */
    focus(plate, step, hide, ask) {
      const v = view(plate, step, hide); const { g } = v;
      if (v.asked !== null) { const y = g.Y(v.asked) + 0.8; return { pos: [0.1, y + 0.2, 6.4], look: [0, y, 0], span: g.w * CS + 0.4 }; }
      if (ask?.what === 'level-of' || ask?.what === 'levels') return { pos: [0, g.rungY + 0.4, 6.8], look: [0, g.rungY + 0.2, 0], span: 3 * (RUNG[0] + 0.35) + 0.2 };
      if (v.last < 6) { const y = g.Y(v.last / 2); const wdt = (2 * v.last + 5) * CS; return { pos: [0, y + 0.1, 4.2], look: [0, y, 0], span: Math.max(2.4, wdt) }; }
      return { pos: [0, (TOP + g.rungY) / 2 + 0.3, 9.4], look: [0, (TOP + g.rungY) / 2, 0], span: g.w * CS + 0.8 };
    },
    cue(plate, step, hide, ask) {
      const v = view(plate, step, hide); const { g } = v;
      if (v.asked !== null) return `row ${v.asked}: ? live`;
      if (hide?.what === 'level-of') return `which level has ${hide.live} live?`;
      if (hide?.what === 'levels') return `${g.ladder.length} levels to order`;
      if (ask?.what === 'level-of') { const i = g.live.indexOf(ask.live); return `${ask.live} live: ${i >= 0 ? g.ladder[i].say.en : '?'}`; }
      if (ask?.what === 'levels') return g.ladder.map((r) => r.say.en).join(' < ');
      return `rows 0 to ${v.last}; row ${v.last} has ${automaton.live(g.rows[v.last])} live`;
    },
  };
}
