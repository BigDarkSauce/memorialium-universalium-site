/**
 * Set for plates of kind `diagonal` (js/arche/c1-plates/kinds/diagonal.js): a table of rows on stone tiles whose
 * diagonal rises in gold along a glass rod, the flipped row arriving as gold tiles that turn over, ember rings where the
 * new row first parts from each row; or, for an outline, a proof as a tower of stone blocks (loose and unnumbered while
 * the learner orders it). Numbers come from js/core/geb diagonal.
 */
import { diagonal } from '../../core/geb/index.js';

const CELL = 0.74; const TILE = 0.64; const DIGIT = 170; const RING = 70;
const BLOCK = [3.6, 0.5, 0.55]; const LOOSE = [2.3, 0.42, 0.9];

export default function make(kit) {
  const { fresh, put, letter, TONE, GATHER, grain, markBody, solidity, settle, sway, span } = kit;
  const isTable = (plate) => Array.isArray(plate.rows);

  // ---- the table of rows, its diagonal and the new row ----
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
    const TILE_G = 24; const tiles = [];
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

  // ---- the outline of a proof: blocks that rest on the blocks they need ----
  const blockAt = (i) => [0, -1.9 + i * (BLOCK[1] + 0.08), 0];
  // While the learner is asked to order the proof, the blocks lie loose on the ground, unnumbered, in the act's own
  // starting order (never the answer); once answered they rise into the tower.
  const looseAt = (k, m) => { const back = k < Math.ceil(m / 2); const j = back ? k : k - Math.ceil(m / 2); const row = back ? Math.ceil(m / 2) : m - Math.ceil(m / 2);
    return [(j - (row - 1) / 2) * 2.6 + (back ? 0 : 0.5), back ? -0.3 : -1.7, back ? -0.6 : 0.6]; };
  const outlineIndex = (plate, hide) => (hide?.what === 'outline' && Array.isArray(hide.order) ? hide.order.map((id) => plate.outline.findIndex((s) => s.id === id)).filter((i) => i >= 0) : null);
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

  return {
    form: (plate, step, hide) => (isTable(plate) ? table(plate, step, hide) : outline(plate, step, hide)),
    bodies: (plate, step, local, hide) => (isTable(plate) ? tableBodies(plate, step, local) : outlineBodies(plate, step, local, hide)),
    labels: (plate, step, local, lang, hide) => (isTable(plate) ? tableLabels(plate, step, local) : outlineLabels(plate, step, local, lang, hide)),
    camera: (plate) => (isTable(plate) ? { pos: [0.4, 0.6, 10.5], look: [0, -0.4, 0], span: 7.5 } : { pos: [1.2, 0.8, 9.5], look: [0, -0.6, 0], span: 6 }),
    /** The camera on what a step adds: the whole table, the diagonal, the new row, the rings; the tower or the loose blocks. */
    focus(plate, step, hide, ask) {
      if (!isTable(plate)) return outlineIndex(plate, hide) ? { pos: [0, 0.6, 9.5], look: [0, -1, 0], span: 7.5 } : { pos: [0.6, 0.2, 9], look: [0, -1.9 + (step * (BLOCK[1] + 0.08)) / 2, 0], span: 4.2 };
      const g = tableGeo(plate.rows); const m = plate.rows.length; const mid = g.x0 + ((m - 1) * CELL) / 2;
      // A step that asks about one row is framed on that row: its diagonal digit and the new row's digit below it, or the row.
      if (ask?.what === 'flip' && ask.row) { const a = g.cell(ask.row - 1, ask.row - 1); const b = g.newRow(ask.row - 1); return { pos: [a[0] + 0.3, (a[1] + b[1]) / 2 + 0.3, 4.6], look: [a[0], (a[1] + b[1]) / 2, 0], span: 3.2 }; }
      if (ask?.what === 'column' && ask.row) { const y = g.cell(ask.row - 1, 0)[1]; return { pos: [mid + 0.6, y + 0.5, 5.4], look: [mid + 0.4, y - 0.2, 0], span: m * CELL + 1.6 }; }
      if (step <= 1) return { pos: [mid, g.y0 - ((m - 1) * CELL) / 2 + 0.4, 7.2], look: [mid, g.y0 - ((m - 1) * CELL) / 2, 0], span: m * CELL + 0.8 };
      if (step === 2) return { pos: [mid, g.newRow(0)[1] + 1.6, 6.4], look: [mid, g.newRow(0)[1] + 0.6, 0], span: m * CELL + 0.6 };
      return { pos: [mid + 0.8, g.y0 - ((m - 1) * CELL) / 2, 7.4], look: [mid + 0.6, g.y0 - ((m - 1) * CELL) / 2, 0], span: m * CELL + 1.6 };
    },
    /** A short cue computed from the plate, shown under the map's picture; an open act's answer shows as "?". */
    cue(plate, step, hide, ask) {
      if (!isTable(plate)) return outlineIndex(plate, hide) ? `${hide.order.length} steps to order` : `${step} of ${plate.outline.length} steps`;
      const d = diagonal.diagonalOf(plate.rows); const f = diagonal.flipped(plate.rows); const name = plate.names?.row ?? 's';
      if (ask?.what === 'flip' && ask.row) return `${name}${ask.row}: ${d[ask.row - 1]} flips to ${hide ? '?' : f[ask.row - 1]}`;
      if (ask?.what === 'column' && ask.row) return `parts from ${name}${ask.row} at ${hide ? '?' : diagonal.firstDifferences(plate.rows)[ask.row - 1]}`;
      if (step === 0) return `${plate.rows.length} rows of ${plate.rows[0].length}`;
      if (step === 1) return `diagonal ${d.join(' ')}`;
      if (step === 2) return `new row ${f.map((x, c) => (hide?.what === 'flip' && hide.row - 1 === c ? '?' : x)).join(' ')}`;
      return `first differs at ${diagonal.firstDifferences(plate.rows).map((x, i) => (hide?.what === 'column' && hide.row - 1 === i ? '?' : x)).join(' ')}`;
    },
  };
}
