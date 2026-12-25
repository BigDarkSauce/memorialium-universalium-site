/**
 * The sets of the cinematic lesson room (docs/rebuild/lesson3/00-DESIGN.md): each plate of a lesson, at each of its
 * steps, becomes a set on the cinema stage, built by the same method as the films (docs/rebuild/cinema/02-MATTER.md):
 * grains gather into the plate's shape, the shapes the eye rests on solidify into real things, and the set acts as a
 * pure function of the time since the step began. Every number and digit comes from the plate's own computation
 * (js/core/geb), the same one that checks the learner's answers.
 *
 *   createSets({ glyph, n }) -> { frame(plate, step, local, { from, fromKey, hide, camera }) -> frame, keyOf(plate, step, hide),
 *     focusOf(plate, step, hide) -> camera on what this step adds (the map's pictures), cueOf(plate, step, hide) -> a short computed cue }
 *   Kinds drawn as sets: diagonal (table or outline), dialogue; any other kind falls back to its label in grains.
 */
import { blankForm, stamp, markBody, MATERIALS } from '../core/cinema/materials.js';
import { hex } from '../core/cinema/compose.js';
import { solidity, settle, sway } from '../core/cinema/bodies.js';
import { span } from '../core/cinema/timeline.js';
import { diagonal } from '../core/geb/index.js';
import { grain } from '../cinema/episodes/ep01-forms.js';

const C = (m) => hex(MATERIALS[m].color);
const TONE = { night: [0.05, 0.04, 0.03], chalk: C('chalk'), gold: C('gold'), stone: C('stone'), fire: C('fire'), glass: C('glass'), light: C('light'), ember: C('ember'), iron: C('iron'), wax: C('wax'), sand: C('sand') };
const GATHER = 2.2; // seconds the grains take to reach a new set
const CELL = 0.74; const TILE = 0.64;
const DIGIT = 170; const RING = 70;

function put(f, i, p, tone, k, mat) {
  f.pos[i * 3] = p[0]; f.pos[i * 3 + 1] = p[1]; f.pos[i * 3 + 2] = p[2];
  const b = k * (0.8 + 0.4 * grain(i, 5));
  f.col[i * 3] = tone[0] * b; f.col[i * 3 + 1] = tone[1] * b; f.col[i * 3 + 2] = tone[2] * b;
  stamp(f, i, 1, mat); f.body[i] = 0;
}

export function createSets({ glyph, n = 12000 }) {
  const cache = new Map(); const glyphs = new Map();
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

  // ---- the table of rows, its diagonal and the new row ----------------------------------------------------------
  const tableGeo = (rows) => {
    const m = rows.length; const x0 = -((m - 1) * CELL) / 2 - 0.3; const y0 = 1.55;
    return { m, cell: (r, c) => [x0 + c * CELL, y0 - r * CELL, 0], newRow: (c) => [x0 + c * CELL, y0 - m * CELL - 0.55, 0], x0, y0 };
  };
  function table(plate, step, hide) {
    const rows = plate.rows; const g = tableGeo(rows); const flip = diagonal.flipped(rows); const diffs = diagonal.firstDifferences(rows);
    const f = fresh(); let at = 0;
    const digit = (d, c, tone, k, mat, lift = 0) => {
      const p = letter(String(d), DIGIT, 0.42, 7 + Number(d));
      for (let j = 0; j < DIGIT; j += 1) put(f, at + j, [c[0] + p[j * 3], c[1] + p[j * 3 + 1], c[2] + 0.09 + lift + p[j * 3 + 2] * 0.2], tone, k, mat);
      at += DIGIT;
    };
    rows.forEach((r, i) => r.forEach((d, c) => {
      const diag = step >= 1 && c === i; const p = g.cell(i, c);
      // Digits are cut crisp (a rigid material: they do not drift) and bright, since grains add light over the tiles.
      digit(d, diag ? [p[0], p[1], p[2] + 0.28] : p, diag ? TONE.light : TONE.chalk, diag ? 1.6 : 1.25, 'brass');
    }));
    if (step >= 2) flip.forEach((d, c) => {
      const away = hide?.what === 'flip' && hide.row - 1 === c;
      digit(away ? '?' : d, g.newRow(c), TONE.light, 1.6, 'brass');
    });
    if (step >= 3) diffs.forEach((col, i) => {
      if (hide?.what === 'column' && hide.row - 1 === i) return;
      const c = g.cell(i, col - 1);
      for (let j = 0; j < RING; j += 1) { const a = (j / RING) * Math.PI * 2; put(f, at + j, [c[0] + 0.36 * Math.cos(a), c[1] + 0.36 * Math.sin(a), 0.2], TONE.fire, 1.2, 'ember'); }
      at += RING;
    });
    // The tiles and the slate are bodies: mark grains of a faint outline per tile so each body has grains to replace.
    const TILE_G = 24;
    const tiles = [];
    rows.forEach((r, i) => r.forEach((_, c) => tiles.push(g.cell(i, c))));
    if (step >= 2) flip.forEach((_, c) => tiles.push(g.newRow(c)));
    const start = at;
    for (const p of tiles) {
      for (let j = 0; j < TILE_G; j += 1) { const u = j / TILE_G; const side = Math.floor(u * 4); const v = (u * 4) % 1; const h = TILE / 2;
        const q = side === 0 ? [-h + 2 * h * v, -h] : side === 1 ? [h, -h + 2 * h * v] : side === 2 ? [h - 2 * h * v, h] : [-h, h - 2 * h * v];
        put(f, at + j, [p[0] + q[0], p[1] + q[1], -0.02], TONE.stone, 0.5, 'stone'); }
      at += TILE_G;
    }
    markBody(f, start, at - start, 2);
    return f;
  }
  function tableBodies(plate, step, local) {
    const rows = plate.rows; const g = tableGeo(rows); const out = [];
    const solid = solidity(local, GATHER + 0.2);
    out.push({ id: 'slate', kind: 'slab', material: 'stone', channel: 2, solid: solid * 0.95, pos: [g.x0 + ((rows.length - 1) * CELL) / 2, g.y0 - ((rows.length - 1) * CELL) / 2 - (step >= 2 ? 0.35 : 0), -0.35], size: [rows.length * CELL + 0.9, rows.length * CELL + (step >= 2 ? 1.55 : 0.6), 0.18] });
    rows.forEach((r, i) => r.forEach((_, c) => {
      const diag = step >= 1 && c === i; const p = g.cell(i, c);
      const lift = diag ? settle(0, 0.28, local - 0.6, 3) : 0;
      out.push({ id: `t${i}.${c}`, kind: 'slab', material: diag ? 'gold' : 'stone', channel: 2, solid, pos: [p[0], p[1], lift - 0.06], size: [TILE, TILE, 0.12] });
    }));
    if (step >= 1) {
      const a = g.cell(0, 0); const b = g.cell(rows.length - 1, rows.length - 1);
      // A glass rod laid along the diagonal, just below it, so it points the reading out without hiding a digit.
      out.push({ id: 'rod', kind: 'bar', material: 'glass', channel: 2, solid: solidity(local, GATHER + 0.6), a: [a[0] - 0.4, a[1] + 0.05, 0.45], b: [b[0] + 0.05, b[1] - 0.4, 0.45], thick: 0.035 });
    }
    if (step >= 2) diagonal.flipped(rows).forEach((_, c) => {
      // Each new tile turns over as it arrives: the digit it shows is the diagonal's, turned the other way.
      const turn = Math.PI * (1 - settle(0, 1, local - GATHER - 0.1 * c, 2.6));
      const p = g.newRow(c);
      out.push({ id: `n${c}`, kind: 'slab', material: 'gold', channel: 2, solid, pos: [p[0], p[1], -0.06], size: [TILE, TILE, 0.12], rot: [turn, 0, 0] });
    });
    return out;
  }
  function tableLabels(plate, step, local) {
    const rows = plate.rows; const g = tableGeo(rows); const out = []; const a = span(local, GATHER, GATHER + 0.8);
    rows.forEach((_, i) => out.push({ id: `l${i}`, text: `${plate.names?.row ?? 's'}${i + 1}`, at: [g.cell(i, 0)[0] - 0.75, g.cell(i, 0)[1], 0], tone: 'dim', size: 'sm', alpha: a, lang: 'zxx' }));
    if (step >= 2) out.push({ id: 'lnew', text: 'new', at: [g.newRow(0)[0] - 0.8, g.newRow(0)[1], 0], tone: 'gold', size: 'sm', alpha: a });
    if (step >= 3) diagonal.firstDifferences(rows).forEach((col, i) => out.push({ id: `d${i}`, text: `≠ at ${col}`, at: [g.cell(i, rows.length - 1)[0] + 0.95, g.cell(i, 0)[1], 0], tone: 'ember', size: 'sm', alpha: span(local, GATHER + 0.6, GATHER + 1.4) }));
    return out;
  }

  // ---- the outline of a proof: blocks that rest on the blocks they need -----------------------------------------
  const BLOCK = [3.6, 0.5, 0.55];
  const blockAt = (i) => [0, -1.9 + i * (BLOCK[1] + 0.08), 0];
  // While the learner is asked to order the proof, the blocks lie loose on the ground, unnumbered, in the act's own
  // starting order (never the answer); once answered they rise into the tower.
  const looseAt = (k, m) => { const back = k < Math.ceil(m / 2); const j = back ? k : k - Math.ceil(m / 2); const row = back ? Math.ceil(m / 2) : m - Math.ceil(m / 2);
    return [(j - (row - 1) / 2) * 2.6 + (back ? 0 : 0.5), back ? -0.3 : -1.7, back ? -0.6 : 0.6]; };
  const outlineIndex = (plate, hide) => (hide?.what === 'outline' && Array.isArray(hide.order) ? hide.order.map((id) => plate.outline.findIndex((s) => s.id === id)).filter((i) => i >= 0) : null);
  const LOOSE = [2.3, 0.42, 0.9];
  function outline(plate, step, hide) {
    const f = fresh(); let at = 0; const G = 260; const loose = outlineIndex(plate, hide);
    plate.outline.slice(0, step).forEach((_, i) => {
      const c = loose ? looseAt(loose.indexOf(i), loose.length) : blockAt(i);
      for (let j = 0; j < G; j += 1) put(f, at + j, [c[0] + (grain(at + j, 31) - 0.5) * BLOCK[0], c[1] + (grain(at + j, 32) - 0.5) * BLOCK[1], c[2] + BLOCK[2] / 2 + 0.01], TONE.stone, 0.45, 'stone');
      markBody(f, at, G, 2); at += G;
    });
    return f;
  }
  function outlineBodies(plate, step, local, hide) {
    const loose = outlineIndex(plate, hide);
    if (loose) return loose.map((i, k) => { const c = looseAt(k, loose.length); return { id: `b${i}`, kind: 'slab', material: 'stone', channel: 2, solid: solidity(local, GATHER + 0.1 * k), pos: c, size: LOOSE, rot: [0, (k - 2) * 0.12, 0] }; });
    return plate.outline.slice(0, step).map((_, i) => {
      const c = blockAt(i); const drop = settle(1.4, 0, local - GATHER - 0.25 * i, 2.4);
      return { id: `b${i}`, kind: 'slab', material: i === plate.outline.length - 1 ? 'gold' : 'stone', channel: 2, solid: solidity(local, GATHER + 0.25 * i), pos: [c[0], c[1] + drop, c[2]], size: BLOCK, rot: [0, sway(0, local - GATHER - 0.25 * i, 0.03), 0] };
    });
  }
  function outlineLabels(plate, step, local, lang, hide) {
    const loose = outlineIndex(plate, hide);
    if (loose) return loose.map((i, k) => { const c = looseAt(k, loose.length); return { id: `o${i}`, text: hide.labels?.[plate.outline[i].id] ?? plate.outline[i].say?.[lang] ?? plate.outline[i].say?.en ?? '', at: [c[0], c[1] + 0.48, c[2] + 0.5], tone: 'light', size: 'sm', alpha: span(local, GATHER + 0.6, GATHER + 1.2) }; });
    return plate.outline.slice(0, step).map((s, i) => ({ id: `o${i}`, text: `${i + 1}. ${s.say?.[lang] ?? s.say?.en ?? ''}`, at: [0, blockAt(i)[1], BLOCK[2] / 2 + 0.05], tone: 'light', size: 'sm', alpha: span(local, GATHER + 0.25 * i + 0.8, GATHER + 0.25 * i + 1.4) }));
  }

  // ---- a dialogue: two lanterns, Figure and Ground, the lines between them ---------------------------------------
  function dialogue() {
    const f = fresh(); let at = 0;
    for (const [x, tone, mat] of [[-2.6, TONE.gold, 'gold'], [2.6, TONE.light, 'glass']]) {
      for (let j = 0; j < 500; j += 1) { const z = grain(at + j, 41) * 2 - 1; const a = grain(at + j, 42) * Math.PI * 2; const r = 0.75 * Math.cbrt(grain(at + j, 43)); const q = Math.sqrt(1 - z * z);
        put(f, at + j, [x + r * q * Math.cos(a), 0.2 + r * z, r * q * Math.sin(a)], tone, 0.9, mat); }
      markBody(f, at, 500, 2); at += 500;
      for (let j = 0; j < 260; j += 1) put(f, at + j, [x + (grain(at + j, 44) - 0.5) * 0.25, 0.2 + (grain(at + j, 45) - 0.5) * 0.4, (grain(at + j, 46) - 0.5) * 0.25], TONE.fire, 1.3, 'fire');
      at += 260;
    }
    return f;
  }
  const dialogueBodies = (local) => [
    { id: 'figure', kind: 'spheres', material: 'gold', channel: 2, solid: solidity(local, GATHER + 0.2) * 0.85, radius: 0.72, points: [[-2.6, 0.2 + 0.04 * Math.sin(local * 1.1), 0]] },
    { id: 'ground', kind: 'spheres', material: 'glass', channel: 2, solid: solidity(local, GATHER + 0.2), radius: 0.72, points: [[2.6, 0.2 + 0.04 * Math.sin(local * 1.1 + 1.5), 0]] },
  ];
  const dialogueLabels = (local) => [
    { id: 'fig', text: 'Figure', at: [-2.6, -0.95, 0], tone: 'gold', size: 'md', alpha: span(local, GATHER, GATHER + 0.8) },
    { id: 'gnd', text: 'Ground', at: [2.6, -0.95, 0], tone: 'light', size: 'md', alpha: span(local, GATHER, GATHER + 0.8) },
  ];

  function formOf(plate, step, hide) {
    const key = keyOf(plate, step, hide);
    if (!cache.has(key)) {
      let f;
      if (plate.kind === 'diagonal' && Array.isArray(plate.rows)) f = table(plate, step, hide);
      else if (plate.kind === 'diagonal') f = outline(plate, step, hide);
      else if (plate.kind === 'dialogue') f = dialogue();
      else f = fresh();
      cache.set(key, Object.freeze(f));
    }
    return cache.get(key);
  }
  const keyOf = (plate, step, hide) => `${plate.id}@${step}${hide ? `?${hide.what}${hide.row ?? ''}${hide.order ? hide.order.join(',') : ''}` : ''}`;

  /** The whole frame of a set at local time since the step began, flowing from what was on screen. */
  function frame(plate, step, local, { from = null, fromKey = null, hide = null, lang = 'en', camera = null } = {}) {
    const to = formOf(plate, step, hide); const key = keyOf(plate, step, hide);
    const isTable = plate.kind === 'diagonal' && Array.isArray(plate.rows);
    const bodies = isTable ? tableBodies(plate, step, local) : plate.kind === 'diagonal' ? outlineBodies(plate, step, local, hide) : plate.kind === 'dialogue' ? dialogueBodies(local) : [];
    const labels = isTable ? tableLabels(plate, step, local) : plate.kind === 'diagonal' ? outlineLabels(plate, step, local, lang, hide) : plate.kind === 'dialogue' ? dialogueLabels(local) : [];
    const cam = camera ?? (isTable ? { pos: [0.4, 0.6, 10.5], look: [0, -0.4, 0], span: 7.5 } : plate.kind === 'diagonal' ? { pos: [1.2, 0.8, 9.5], look: [0, -0.6, 0], span: 6 } : { pos: [0, 0.8, 9], look: [0, 0, 0], span: 8 });
    return {
      from: from ?? dust, to, fromKey: fromKey ?? 'dust', toKey: key, mix: Math.min(1, local / GATHER), lift: 0.9, stagger: 0.45, jitter: 1.2, time: local, size: 6, glow: 1,
      camera: { ...cam, pos: cam.pos.map((x, i) => x + (i === 0 ? 0.25 * Math.sin(local * 0.12) : i === 1 ? 0.12 * Math.sin(local * 0.09) : 0)) },
      labels, bodies,
    };
  }
  /** The camera on what a step adds: the whole table, the diagonal, the new row, the rings; the tower or the loose blocks. */
  function focusOf(plate, step, hide, ask = null) {
    if (plate.kind === 'diagonal' && Array.isArray(plate.rows)) {
      const g = tableGeo(plate.rows); const m = plate.rows.length; const mid = g.x0 + ((m - 1) * CELL) / 2;
      // A step that asks about one row is framed on that row: its diagonal digit and the new row's digit below it, or the row.
      if (ask?.what === 'flip' && ask.row) { const a = g.cell(ask.row - 1, ask.row - 1); const b = g.newRow(ask.row - 1); return { pos: [a[0] + 0.3, (a[1] + b[1]) / 2 + 0.3, 4.6], look: [a[0], (a[1] + b[1]) / 2, 0], span: 3.2 }; }
      if (ask?.what === 'column' && ask.row) { const y = g.cell(ask.row - 1, 0)[1]; return { pos: [mid + 0.6, y + 0.5, 5.4], look: [mid + 0.4, y - 0.2, 0], span: m * CELL + 1.6 }; }
      if (step <= 1) return { pos: [mid, g.y0 - ((m - 1) * CELL) / 2 + 0.4, 7.2], look: [mid, g.y0 - ((m - 1) * CELL) / 2, 0], span: m * CELL + 0.8 };
      if (step === 2) return { pos: [mid, g.newRow(0)[1] + 1.6, 6.4], look: [mid, g.newRow(0)[1] + 0.6, 0], span: m * CELL + 0.6 };
      return { pos: [mid + 0.8, g.y0 - ((m - 1) * CELL) / 2, 7.4], look: [mid + 0.6, g.y0 - ((m - 1) * CELL) / 2, 0], span: m * CELL + 1.6 };
    }
    if (plate.kind === 'diagonal') return outlineIndex(plate, hide) ? { pos: [0, 0.6, 9.5], look: [0, -1, 0], span: 7.5 } : { pos: [0.6, 0.2, 9], look: [0, -1.9 + (step * (BLOCK[1] + 0.08)) / 2, 0], span: 4.2 };
    return { pos: [0, 0.4, 8], look: [0, 0.1, 0], span: 7.5 };
  }
  /** A short cue computed from the plate, shown under the map's picture; an open act's answer shows as "?". */
  function cueOf(plate, step, hide, ask = null) {
    if (plate.kind === 'diagonal' && Array.isArray(plate.rows)) {
      const d = diagonal.diagonalOf(plate.rows); const f = diagonal.flipped(plate.rows); const name = plate.names?.row ?? 's';
      if (ask?.what === 'flip' && ask.row) return `${name}${ask.row}: ${d[ask.row - 1]} flips to ${hide ? '?' : f[ask.row - 1]}`;
      if (ask?.what === 'column' && ask.row) return `parts from ${name}${ask.row} at ${hide ? '?' : diagonal.firstDifferences(plate.rows)[ask.row - 1]}`;
      if (step === 0) return `${plate.rows.length} rows of ${plate.rows[0].length}`;
      if (step === 1) return `diagonal ${d.join(' ')}`;
      if (step === 2) return `new row ${f.map((x, c) => (hide?.what === 'flip' && hide.row - 1 === c ? '?' : x)).join(' ')}`;
      return `first differs at ${diagonal.firstDifferences(plate.rows).map((x, i) => (hide?.what === 'column' && hide.row - 1 === i ? '?' : x)).join(' ')}`;
    }
    if (plate.kind === 'diagonal') return outlineIndex(plate, hide) ? `${hide.order.length} steps to order` : `${step} of ${plate.outline.length} steps`;
    if (plate.kind === 'dialogue') return `${(plate.lines ?? []).length} lines`;
    return '';
  }

  return { frame, keyOf, formOf, focusOf, cueOf };
}
