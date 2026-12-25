/**
 * Figure type tradeoff: options as columns, criteria and stakeholders as rows. Pure. The grid's size and every
 * cell's place come from the labels and the words alone, never from what a cell holds, so a node that fills more
 * cells moves nothing.
 *
 *   data = { options, rows, cells, words, shapes?, narrow?, weighed? }
 *     option = { id, label, shown, focus?, rank? }
 *     row    = { id, kind: 'criterion'|'stakeholder', label, shown, focus? }
 *     cell   = { row, option, state: 'level'|'blank'|'hidden'|'pencil'|'effect'|'none', level?: 0|1|2, dir?: 'gain'|'lose' }
 *     words  = { level: [low, some, high], blank, gain, lose }
 *     shapes: a stamp drawn without words (a level's pips, an effect's arrow, a dashed box for blank or hidden)
 *     narrow: the phone's sheet (labels wrap shorter, less padding)
 *     weighed: a frame around the criteria the document weighs
 *
 *   sizeOf(data, { size }) -> { w, h }
 *   placesOf(data, box, { size }) -> { label, header, cols: { id: { x, w, cx } }, rows: { id: { y, h, cy } } }
 *   objectsOf(data, box, { size }) -> objects of a mu-fig/1 description
 *
 * A cell is a mark above and its word below: a level's three pips and "low", "some" or "high"; an effect's arrow
 * and "gains" or "pays"; a blank's dashed box and "not stated". Never colour alone.
 */
import { relationParts } from '../_core/instruments/ends.js';
import { bearer } from '../_core/instruments/bearer.js';
import { levelProfile } from '../_core/instruments/quoted.js';
import { placePicture, pictureGaps } from '../_core/node.js';

export const ID = 'tradeoff';
const round = (n) => Math.round(n * 100) / 100 + 0;
const isNum = (v) => typeof v === 'number' && Number.isFinite(v);
const textW = (s, size) => String(s).length * size * 0.6;
const lineH = (size) => round(size * 1.25);
// A cell's word wraps at this many characters: "not stated" keeps one line on the wide sheet, two on the phone's.
const cellChars = (data) => (data.narrow ? 8 : 10);
const GLYPH = Object.freeze({ gain: '▲', lose: '▼' });

// A row's picture stands at the right of its label column (a stamp has none): a bearer or a level profile.
const picSlot = (data, size) => (data.shapes === true || data.narrow || !data.rows.length ? 0 : round(size * 3.4));
const padOf = (data, size) => round(size * (data.narrow ? 0.4 : 0.6));
const labelChars = (data) => (data.narrow ? 12 : 16);
const optionChars = (data) => (data.narrow ? 9 : 11);

export function linesOf(label, maxChars) {
  const out = [];
  for (const word of String(label).split(/\s+/u).filter(Boolean)) {
    const last = out.at(-1);
    if (last !== undefined && `${last} ${word}`.length <= maxChars) out[out.length - 1] = `${last} ${word}`;
    else out.push(word);
  }
  return out.length ? out : [''];
}

const widest = (lines, size) => Math.max(0, ...lines.map((l) => textW(l, size)));

function measure(data, size) {
  const pad = padOf(data, size);
  const w = data.words;
  // A grid before any row is named is its option header alone: the label column keeps one pad of width.
  const labelLines = data.rows.length ? data.rows.map((r) => linesOf(r.label, labelChars(data))) : [['']];
  const optionLines = data.options.map((o) => linesOf(o.label, optionChars(data)));
  const cellLines = [...w.level, w.blank, w.gain, w.lose].map((s) => linesOf(s, cellChars(data)));
  const labelW = round(Math.max(0, ...labelLines.map((l) => widest(l, size))) + 2 * pad + picSlot(data, size));
  const need = round(Math.max(...cellLines.map((l) => widest(l, size)), ...optionLines.map((l) => widest(l, size))) + 2 * pad);
  // A sheet asked to be wider (data.minW: the stage's proportions) spreads its option columns, never its words.
  const colW = isNum(data.minW) && labelW + data.options.length * need < data.minW ? round((data.minW - labelW) / data.options.length) : need;
  const rankH = round(size * 1.6);
  const headH = round(rankH + Math.max(...optionLines.map((l) => l.length)) * lineH(size) + pad);
  const wordLines = Math.max(...cellLines.map((l) => l.length));
  const rowH = round(Math.max(2 * pad + size * 0.8 + size * 0.45 + wordLines * lineH(size), Math.max(...labelLines.map((l) => l.length)) * lineH(size) + 2 * pad));
  const gap = round(size * 1.2);
  const groups = new Set(data.rows.map((r) => r.kind)).size;
  return { pad, labelW, colW, rankH, headH, rowH, gap, w: round(labelW + data.options.length * colW), h: round(headH + data.rows.length * rowH + (groups - 1) * gap) };
}

export function sizeOf(data, { size = 13 } = {}) {
  const m = measure(data, size);
  return { w: m.w, h: m.h };
}

export function placesOf(data, box, { size = 13 } = {}) {
  if (!(isNum(box?.x) && isNum(box?.y) && box.w > 0 && box.h > 0)) throw new RangeError(`${ID}: the box is { x, y, w, h } above zero`);
  const m = measure(data, size);
  if (m.w > box.w + 0.01 || m.h > box.h + 0.01) throw new RangeError(`${ID}: the grid needs ${m.w} by ${m.h}; the box is ${box.w} by ${box.h}`);
  const x0 = round(box.x + (box.w - m.w) / 2); const y0 = round(box.y + (box.h - m.h) / 2);
  const cols = {};
  data.options.forEach((o, i) => { const x = round(x0 + m.labelW + i * m.colW); cols[o.id] = { x, w: m.colW, cx: round(x + m.colW / 2) }; });
  const rows = {};
  let y = y0 + m.headH; let kind = data.rows[0]?.kind;
  for (const r of data.rows) {
    if (r.kind !== kind) { y += m.gap; kind = r.kind; }
    rows[r.id] = { y: round(y), h: m.rowH, cy: round(y + m.rowH / 2) };
    y += m.rowH;
  }
  return { label: { x: x0, w: m.labelW }, header: { y: y0, h: m.headH, rankH: m.rankH }, cols, rows, w: m.w, x0, y0, pad: m.pad };
}

export const scaleOf = (data, box, opts) => placesOf(data, box, opts);

const rect = (x, y, w, h) => `M${round(x)} ${round(y)}L${round(x + w)} ${round(y)}L${round(x + w)} ${round(y + h)}L${round(x)} ${round(y + h)}Z`;
const text = (id, x, y, s, size, extra = {}) => ({ id, kind: 'text', x: round(x), y: round(y), text: s, anchor: 'middle', size, weight: 400, ink: 'ink', ...extra });

function headObjects(data, p, size) {
  const out = [];
  for (const o of data.options) {
    const c = p.cols[o.id];
    const lines = o.shown ? linesOf(o.label, optionChars(data)) : ['?'];
    const top = p.header.y + p.header.rankH + size;
    const ink = !o.shown ? 'ink-3' : o.focus ? 'accent-ink' : 'ink';
    // A column in focus is washed over its header, so a stamp drawn without words still shows it.
    if (o.focus && o.shown) out.push({ id: `${o.id}.wash`, kind: 'path', d: rect(c.x, p.header.y + p.header.rankH, c.w, p.header.h - p.header.rankH), ink: 'accent-wash', fill: 'accent-wash', width: 0.5, opacity: 0.7 });
    lines.forEach((l, i) => out.push(text(i ? `${o.id}.label${i + 1}` : `${o.id}.label`, c.cx, top + i * lineH(size), l, size, { weight: o.shown ? 700 : 400, ink, opacity: o.shown ? 1 : 0.6 })));
    if (isNum(o.rank)) {
      // An outlined box with the place in dark ink on the paper: legible in both themes, and a mark a stamp keeps.
      const s = round(size * 1.3); const cy = p.header.y + p.header.rankH / 2;
      out.push({ id: `${o.id}.rankBox`, kind: 'path', d: rect(c.cx - s / 2, cy - s / 2, s, s), ink: 'accent', width: 1.6 });
      out.push(text(`${o.id}.rank`, c.cx, cy + size * 0.36, String(o.rank), size, { weight: 700, ink: 'accent-ink' }));
    }
  }
  return out;
}

function rowObjects(data, p, size) {
  const out = [];
  for (const r of data.rows) {
    const at = p.rows[r.id];
    if (r.focus && r.shown) out.push({ id: `${r.id}.wash`, kind: 'path', d: rect(p.x0, at.y, p.w, at.h), ink: 'accent-wash', fill: 'accent-wash', width: 0.5, opacity: 0.7 });
    out.push({ id: `${r.id}.rule`, kind: 'line', x: p.x0, y: round(at.y + at.h), x2: round(p.x0 + p.w), y2: round(at.y + at.h), ink: 'rule-soft', width: 1 });
    const lines = r.shown ? linesOf(r.label, labelChars(data)) : ['?'];
    const first = at.cy - ((lines.length - 1) * lineH(size)) / 2 + size * 0.35;
    lines.forEach((l, i) => out.push(text(i ? `${r.id}.label${i + 1}` : `${r.id}.label`, p.label.x + p.pad, first + i * lineH(size), l, size, { anchor: 'start', weight: r.focus && r.shown ? 700 : 400, ink: !r.shown ? 'ink-3' : r.focus ? 'accent-ink' : 'ink', opacity: r.shown ? 1 : 0.6 })));
  }
  return out;
}

/**
 * A level's three pips: a dot takes its ink as its fill (css/figure.css), so a pip up to the level is a full dot
 * in dark ink and one past it a small pale dot; the word below says the level too.
 */
function pips(id, cx, y, level, size) {
  const s = round(size * 0.7); const g = round(size * 0.3); const x0 = cx - (3 * s + 2 * g) / 2 + s / 2;
  return [0, 1, 2].map((i) => ({ id: `${id}.pip${i + 1}`, kind: 'dot', x: round(x0 + i * (s + g)), y: round(y + s / 2), r: round(i <= level ? s * 0.5 : s * 0.24), ink: i <= level ? 'ink-2' : 'ink-4' }));
}

/**
 * A stated consequence is an influence (docs/research/38, 43 R4b): a taper from the option's side down to the
 * bearer's, with the open head of "raises" for gains and the flat bar of "lowers" for pays. The word under it says
 * which, so neither colour nor head is alone. Its trail is hidden until the learner's step brings the cell.
 */
function arrow(id, cx, cy, dir, r) {
  const sign = dir === 'gain' ? 1 : -1;
  const points = [[cx, round(cy - r * 1.4)], [cx, round(cy + r * 1.3)]];
  // A stem this short cannot carry a taper legibly (note 38 §7): the family's head stands on a plain stroke.
  return relationParts({ id, type: 'causes', sign, points, size: Math.max(6, round(r * 2.4)), ink: dir === 'gain' ? 'c-ink' : 'b-ink', keep: ['trail', 'body', 'head'] })
    .map((o) => {
      if (o.id === `${id}.trail`) return { ...o, width: 5 };
      if (o.id !== id) return o;
      const { fill, ...rest } = o;
      return { ...rest, d: `M${points[0][0]} ${points[0][1]}L${points[1][0]} ${round(points[1][1] - r * 0.4)}`, width: 2.2 };
    });
}

/** A word's lines, centred on a column from `y` (the first baseline). */
function cellObjects(cell, p, data, size) {
  const c = p.cols[cell.option]; const r = p.rows[cell.row];
  if (!c || !r) return [];
  const id = `${cell.row}|${cell.option}`;
  const w = data.words; const shapes = data.shapes === true; const pad = p.pad;
  const chars = cellChars(data);
  const wordLines = (wid, cx, y, s, sz, extra) => linesOf(s, chars).map((l, i) => text(i ? `${wid}.word${i + 1}` : `${wid}.word`, cx, y + i * lineH(sz), l, sz, extra));
  const inner = { x: c.x + pad / 2, y: r.y + pad / 2, w: c.w - pad, h: r.h - pad };
  const top = r.y + pad;                                // the mark's row
  const base = top + size * 0.8 + size * 0.45 + size;   // the word's first baseline, under the mark
  const centred = (s, extra) => {
    if (shapes) return [];
    const n = linesOf(s, chars).length;
    return wordLines(id, c.cx, r.cy - ((n - 1) * lineH(size)) / 2 + size * 0.35, s, size, extra);
  };
  if (cell.state === 'level') {
    const counted = cell.counted === true ? [{ id: `${id}.counted`, kind: 'path', d: rect(inner.x, inner.y, inner.w, inner.h), ink: 'accent', width: 2 }] : [];
    return [...counted, ...pips(id, c.cx, top, cell.level, size), ...(shapes ? [] : wordLines(id, c.cx, base, w.level[cell.level], size, {}))];
  }
  if (cell.state === 'effect') {
    const ink = cell.dir === 'gain' ? 'c-ink' : 'b-ink';
    return [...arrow(`${id}.arrow`, c.cx, top + size * 0.4, cell.dir, round(size * 0.45)), ...(shapes ? [] : wordLines(id, c.cx, base, w[cell.dir], size, { ink, weight: 700 }))];
  }
  if (cell.state === 'blank') return [{ id: `${id}.blank`, kind: 'path', d: rect(inner.x, inner.y, inner.w, inner.h), ink: 'ink-4', width: 1, dash: '3 3' }, ...centred(w.blank, { ink: 'ink-3' })];
  if (cell.state === 'hidden') return [{ id: `${id}.hidden`, kind: 'path', d: rect(inner.x, inner.y, inner.w, inner.h), ink: 'accent', width: 2.4, dash: '4 3' }, ...centred('?', { ink: 'accent-ink', weight: 700 })];
  if (cell.state === 'pencil') return shapes ? [{ id: `${id}.pencil`, kind: 'dot', x: c.cx, y: r.cy, r: round(size * 0.18), ink: 'ink-4' }] : centred('?', { ink: 'ink-3', opacity: 0.6 });
  return [];
}

/**
 * Each row's picture, from what the cells state: a stakeholder's bearer (gains and pays counted over the options),
 * a criterion's level profile. An option has no picture of its own (its column is its picture): gapsOf reports it.
 */
export function picturesOf(data) {
  const optIds = data.options.map((o) => o.id);
  const cellOf = (r, o) => data.cells.find((c) => c.row === r && c.option === o);
  return data.rows.filter((r) => r.shown).map((r) => {
    const cells = optIds.map((o) => cellOf(r.id, o));
    if (r.kind === 'stakeholder') {
      const n = (dir) => cells.filter((c) => c?.state === 'effect' && c.dir === dir).length;
      return { id: r.id, family: 'entity', picture: bearer({ gains: n('gain'), pays: n('lose'), of: optIds.length, name: 'cells' }) };
    }
    return { id: r.id, family: 'quantity', picture: levelProfile({ levels: cells.map((c) => (c?.state === 'level' ? c.level : null)), name: 'cells' }) };
  });
}

export const gapsOf = (data, lang = 'en') => pictureGaps([...picturesOf(data), ...data.options.map((o) => ({ id: o.id, family: 'design', picture: null }))], lang);

function pictureObjects(data, p, size) {
  const slot = picSlot(data, size);
  if (!slot) return [];
  return picturesOf(data).flatMap(({ id, picture }) => {
    const at = p.rows[id];
    return placePicture(id, picture, { x: round(p.label.x + p.label.w - slot - p.pad / 2), y: round(at.cy - size * 0.8), w: slot, h: round(size * 1.6) });
  });
}

export function objectsOf(data, box, { size = 13 } = {}) {
  const p = placesOf(data, box, { size });
  const out = [...rowObjects(data, p, size), ...headObjects(data, p, size), ...pictureObjects(data, p, size)];
  out.push({ id: 'grid.head', kind: 'line', x: p.x0, y: round(p.header.y + p.header.h), x2: round(p.x0 + p.w), y2: round(p.header.y + p.header.h), ink: 'rule', width: 1.2 });
  if (data.weighed === true) {
    const crit = data.rows.filter((r) => r.kind === 'criterion').map((r) => p.rows[r.id]);
    if (crit.length) out.push({ id: 'grid.weighed', kind: 'path', d: rect(p.x0 + 1, crit[0].y + 1, p.w - 2, crit.at(-1).y + crit.at(-1).h - crit[0].y - 2), ink: 'accent', width: 2 });
  }
  for (const cell of data.cells) out.push(...cellObjects(cell, p, data, size));
  return data.shapes === true ? out.filter((o) => o.kind !== 'text') : out;
}
