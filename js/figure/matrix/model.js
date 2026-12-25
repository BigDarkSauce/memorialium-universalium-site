/**
 * Figure type matrix (pattern B2; FORM.md). A classification drawn as a grid: one column per band of the
 * measured attribute, as wide as its share of the range; one row per kind; one class per cell, named. In each
 * cell a strip runs across the band's range and every rock sits on it at its own value, its words listed
 * under the strip. A cell not yet shown is a pencil outline with a question mark; a boundary case is ringed;
 * a mistake is drawn, struck, in the cell it was wrongly put in. Positions never move between steps: the
 * layout is made from the whole model, and a step only chooses what is drawn. Pure.
 *
 *   pictureOf({ model, shown: Set, selected, lang, narrow }) -> { fig, boxes }
 */
import { wrap } from '../chart/words.js';
import { classOf } from '../../arche/b2-classification/classify.js';
import { words, rangeText } from '../../arche/b2-classification/words.js';
import { relationParts } from '../_core/instruments/ends.js';
import { bandBlock } from '../_core/instruments/band.js';
import { placePicture, pictureGaps } from '../_core/node.js';
import { rowPicture } from './textures.js';

export const ID = 'matrix';
const PAD = 16; const LINE = 16; const WIDE = 760; const NARROW = 360; const ROW_LABEL = 156; const MIN_COL = 150;
const HEAD = 74; const TOP = 26; const CELL_PAD = 12; const STRIP = 14; const GAP = 10;
// A cell sets its entries in as many columns as its width holds (none narrower than SUB_MIN), and the wide sheet
// widens (up to WIDE_MAX) while that buys height, until it is ASPECT times as wide as high: a model with one band
// and many rows and items otherwise made a sheet taller than wide, drawn small in a stage wider than high (X7, X3).
// UNDER: the gap from the strip to the first entry (a ring of 9 round a dot still clears the words).
const SUB_MIN = 180; const SUB_GAP = 16; const UNDER = 4; const WIDE_MAX = 1000; const WIDE_STEP = 40; const ASPECT = 1.3;

const list = (v) => (Array.isArray(v) ? v : []);
const r1 = (n) => Math.round(n * 10) / 10 + 0;
const say = (t, lang) => (t && typeof t === 'object' ? (t[lang] ?? t.en ?? '') : String(t ?? ''));
const charsFor = (w, size) => Math.max(6, Math.floor((w - 2 * CELL_PAD) / (size * 0.6)));
// A text's role comes from its size here, not from the size most texts of a picture share: that share changes as
// cells are shown, and a name drawn as a note at one step and a label at the next changed size on screen (X17).
const roleOf = (size) => (size <= 12 ? 'note' : size >= 16 ? 'title' : 'label');
const text = (id, x, y, s, o = {}) => ({ id, kind: 'text', x: r1(x), y: r1(y), text: s, size: o.size ?? 13, role: roleOf(o.size ?? 13), weight: o.weight ?? 400, anchor: o.anchor ?? 'start', ink: o.ink ?? 'ink', shown: true, ...(o.stands ? { stands: o.stands } : {}) });
const rect = (b, r = 8) => `M ${r1(b.x + r)} ${r1(b.y)} H ${r1(b.x + b.w - r)} Q ${r1(b.x + b.w)} ${r1(b.y)} ${r1(b.x + b.w)} ${r1(b.y + r)} V ${r1(b.y + b.h - r)} Q ${r1(b.x + b.w)} ${r1(b.y + b.h)} ${r1(b.x + b.w - r)} ${r1(b.y + b.h)} H ${r1(b.x + r)} Q ${r1(b.x)} ${r1(b.y + b.h)} ${r1(b.x)} ${r1(b.y + b.h - r)} V ${r1(b.y + r)} Q ${r1(b.x)} ${r1(b.y)} ${r1(b.x + r)} ${r1(b.y)} Z`;
/** A circle as four cubic curves (the figure engine reads no arcs). */
function circle(x, y, r) {
  const k = r * 0.5523;
  return `M ${r1(x + r)} ${r1(y)} C ${r1(x + r)} ${r1(y + k)} ${r1(x + k)} ${r1(y + r)} ${r1(x)} ${r1(y + r)} C ${r1(x - k)} ${r1(y + r)} ${r1(x - r)} ${r1(y + k)} ${r1(x - r)} ${r1(y)} C ${r1(x - r)} ${r1(y - k)} ${r1(x - k)} ${r1(y - r)} ${r1(x)} ${r1(y - r)} C ${r1(x + k)} ${r1(y - r)} ${r1(x + r)} ${r1(y - k)} ${r1(x + r)} ${r1(y)} Z`;
}

/** Column widths: each band's share of the range, none narrower than `min`. */
function widthsOf(bands, total, min) {
  const span = bands.map((b) => Math.max(1e-6, b.max - b.min));
  const fixed = new Set(); let w = [];
  for (let k = 0; k < bands.length; k++) {
    const free = total - fixed.size * min;
    const share = span.reduce((s, v, i) => s + (fixed.has(i) ? 0 : v), 0);
    w = span.map((v, i) => (fixed.has(i) ? min : (v / share) * free));
    const low = w.findIndex((v, i) => v < min && !fixed.has(i));
    if (low < 0) break;
    fixed.add(low);
  }
  return w;
}

/** The lines a cell holds under its strip: each rock's words, a mistake's words, wrapped to `chars` letters. */
function cellLines(m, c, chars, lang) {
  const t = words(lang); const lines = [];
  for (const i of list(m.items)) if (classOf(m, i.values)?.id === c.id) lines.push({ id: `item-${i.id}`, item: i, lines: wrap(say(i.name, lang), chars) });
  for (const k of list(m.mistakes)) if (k.wrong === c.id) {
    const it = list(m.items).find((i) => i.id === k.item);
    lines.push({ id: `mistake-${k.id}`, mistake: k, item: it, lines: wrap(`✗ ${say(it?.name, lang)} (${t.mistake} ${say(c.name, lang)})`, chars) });
  }
  return lines;
}

const entryHeight = (e) => e.lines.length * LINE + 4;
/**
 * A cell's entries set in k columns of its width, read down each column in the model's order, each with its
 * offset (dx, dy) from the top left of the entries; k is the count that makes the cell lowest (the fewest on a tie).
 */
function setEntries(m, c, w, lang) {
  const inner = w - 2 * CELL_PAD;
  const most = Math.max(1, Math.floor((inner + SUB_GAP) / (SUB_MIN + SUB_GAP)));
  let best = null;
  for (let k = 1; k <= most; k++) {
    const sw = k === 1 ? inner : (inner - (k - 1) * SUB_GAP) / k;
    const raw = cellLines(m, c, Math.max(6, Math.floor(sw / (12 * 0.6))), lang);
    if (k > 1 && k > raw.length) break;
    const per = Math.max(1, Math.ceil(raw.length / k)); const depth = new Array(k).fill(0);
    const entries = raw.map((e, i) => { const j = Math.floor(i / per); const dy = depth[j]; depth[j] += entryHeight(e); return { ...e, dx: r1(j * (sw + SUB_GAP)), dy }; });
    const height = Math.max(0, ...depth.map((d) => (d ? d - 4 : 0)));   // no gap after a column's last entry
    if (!best || height < best.height) best = { entries, height };
  }
  return best;
}

const cellHeight = (set) => CELL_PAD + 18 + GAP + STRIP + UNDER + set.height + CELL_PAD;

/** The wide sheet at the narrowest width from WIDE that is ASPECT times as wide as high, widened only while it gets lower. */
function layoutWideFitted(m, lang) {
  let best = layoutWide(m, lang, WIDE);
  for (let W = WIDE + WIDE_STEP; W <= WIDE_MAX && best.size.h * ASPECT > best.size.w; W += WIDE_STEP) {
    const L = layoutWide(m, lang, W);
    if (L.size.h < best.size.h) best = L;
  }
  return best;
}

function layoutWide(m, lang, width = WIDE) {
  const bands = list(m.cols?.bands); const rows = list(m.rows?.values);
  const ws = widthsOf(bands, width - 2 * PAD - ROW_LABEL, MIN_COL);
  const col = {}; let x = PAD + ROW_LABEL;
  bands.forEach((b, i) => { col[b.id] = { x: r1(x), y: PAD + TOP, w: r1(ws[i]), h: HEAD }; x += ws[i]; });
  const cell = {}; const row = {}; let y = PAD + TOP + HEAD;
  for (const r of rows) {
    const here = list(m.classes).filter((c) => c.row === r.id);
    const sets = Object.fromEntries(here.map((c) => [c.id, setEntries(m, c, col[c.col].w, lang)]));
    const h = Math.max(96, rowLabelHeight(m, r, lang), rowTextHeight(r, lang), ...here.map((c) => cellHeight(sets[c.id])));
    row[r.id] = { x: PAD, y: r1(y), w: ROW_LABEL, h };
    for (const c of here) cell[c.id] = { x: col[c.col].x, y: r1(y), w: col[c.col].w, h, entries: sets[c.id].entries };
    y += h;
  }
  return { col, row, cell, size: { w: width, h: r1(y + PAD + footHeight(m)) }, foot: y + PAD };
}

/**
 * Narrow: one block per band, its cells stacked under its header, each cell naming its row in a tag over the
 * class's name, wrapped to the cell: under the name the tag was crossed by every member stem below its words (X13).
 */
function layoutNarrow(m, lang) {
  const w = NARROW - 2 * PAD; const col = {}; const cell = {}; const row = {}; let y = PAD + TOP;
  for (const b of list(m.cols?.bands)) {
    col[b.id] = { x: PAD, y: r1(y), w, h: HEAD - 10 }; y += HEAD - 10;
    for (const c of list(m.classes).filter((k) => k.col === b.id)) {
      const set = setEntries(m, c, w, lang);
      const r = list(m.rows?.values).find((v) => v.id === c.row);
      const tag = wrap(`${say(r?.name, lang)} · ${say(r?.clue, lang)}`, charsFor(w, 12));
      const shift = tag.length * LINE;
      const h = Math.max(86, cellHeight(set) + shift);
      cell[c.id] = { x: PAD, y: r1(y), w, h, entries: set.entries, tag, shift }; y += h;
    }
    y += GAP;
  }
  return { col, row, cell, size: { w: NARROW, h: r1(y + footHeight(m)) }, foot: y };
}

/** A row's name, its clue's lines and, under them, its kind's picture (ROW_PIC high), with room below. */
const ROW_PIC = 30;
const clueLines = (r, lang) => wrap(say(r.clue, lang), charsFor(ROW_LABEL, 12) + 3);
const rowPicTop = (r, lang) => 44 + (clueLines(r, lang).length - 1) * LINE + 10;
const rowLabelHeight = (m, r, lang) => (rowPicture(m, r) ? rowPicTop(r, lang) + ROW_PIC + 10 : 0);
/** A row's name and clue lines need this much of the row, picture or not. */
const rowTextHeight = (r, lang) => 44 + (clueLines(r, lang).length - 1) * LINE + CELL_PAD;

const footHeight = (m) => list(m.edges).length * LINE + (list(m.edges).length ? 8 : 0);

function headerObjects(m, L, shown, lang, narrow) {
  // The narrow sheet sets the axis's name a size smaller: a long one (47 letters in Russian) at 13 ran off its edge.
  const out = [text('axis.name', PAD, PAD + 12, say(m.cols?.name, lang), { size: narrow ? 12 : 13, weight: 600, ink: 'ink-2' })];
  for (const b of list(m.cols?.bands)) {
    const c = L.col[b.id]; const on = shown.has(b.id);
    out.push({ id: `col-${b.id}`, kind: 'path', d: `M ${c.x} ${r1(c.y + c.h - 4)} H ${r1(c.x + c.w)}`, ink: on ? 'ink-2' : 'ink-4', width: 1.2, dash: on ? '' : '5 4', shown: true });
    out.push(text(`col-${b.id}.name`, c.x + 10, c.y + 18, on ? say(b.name, lang) : '?', { size: 14, weight: 600, ink: on ? 'ink' : 'ink-3', stands: [`band:${b.id}`] }));
    if (on) out.push(text(`col-${b.id}.range`, c.x + 10, c.y + 36, rangeText(b, m.cols?.unit ?? '', lang), { size: 12, ink: 'ink-2' }));
    // The band's quoted share of the whole range, at the header's right (docs/research/43 R4b).
    const pic = on && !narrow ? bandPicture(m, b) : null;
    // Drawn 22 high (about 20 px at 1440), under the range, inside the header (HEAD leaves the room).
    if (pic) out.push(...placePicture(`col-${b.id}`, pic, { x: r1(c.x + 10), y: r1(c.y + 44), w: r1(Math.min(c.w - 20, pic.w)), h: 22 }).map((o) => ({ ...o, shown: true })));
  }
  if (!narrow) for (const r of list(m.rows?.values)) {
    const b = L.row[r.id];
    out.push(text(`row-${r.id}.name`, b.x, b.y + 24, say(r.name, lang), { size: 14, weight: 600 }));
    clueLines(r, lang).forEach((l, i) => out.push(text(i ? `row-${r.id}.clue${i}` : `row-${r.id}.clue`, b.x, b.y + 44 + i * LINE, l, { size: 12, ink: 'ink-2' })));
    // The row's kind drawn from the sizes its source states (textures.js); none without them.
    const pic = rowPicture(m, r);
    if (pic) out.push(...placePicture(`row-${r.id}`, pic, { x: b.x, y: r1(b.y + rowPicTop(r, lang)), w: ROW_LABEL - 12, h: ROW_PIC }).map((o) => ({ ...o, shown: true })));
  }
  return out;
}

/** x of a value on a cell's strip; a value given only as a band sits over the whole strip. */
function stripX(band, b, v) {
  const lo = b.x + CELL_PAD; const hi = b.x + b.w - CELL_PAD;
  return lo + ((Math.min(Math.max(v, band.min), band.max) - band.min) / (band.max - band.min)) * (hi - lo);
}

function cellObjects(m, c, b, ctx) {
  const { shown, lang, selected } = ctx; const id = `cell-${c.id}`; const on = shown.has(c.id);
  const band = list(m.cols.bands).find((x) => x.id === c.col);
  if (!on) {
    return [
      { id, kind: 'path', d: rect(b), ink: 'ink-3', width: 1.2, dash: '5 4', fill: 'paper', stands: [`class:${c.id}`], shown: true },
      text(`${id}.q`, b.x + b.w / 2, b.y + b.h / 2 + 6, '?', { size: 16, weight: 600, anchor: 'middle', ink: 'ink-3', stands: [`class:${c.id}`] }),
    ];
  }
  const sel = selected === c.id; const top = b.y + (b.shift ?? 0);
  const out = [{ id, kind: 'path', d: rect(b), ink: sel ? 'accent' : 'ink-2', width: sel ? 2.4 : 1.2, dash: '', fill: sel ? 'accent-wash' : 'paper-lit', stands: [`class:${c.id}`], shown: true }];
  // Narrow: the row's tag stands over the class's name, so the member stems, which end under the name, never reach it.
  list(b.tag).forEach((l, i) => out.push(text(i ? `${id}.row${i}` : `${id}.row`, b.x + CELL_PAD, b.y + CELL_PAD + 10 + i * LINE, l, { size: 12, ink: 'ink-2' })));
  out.push(text(`${id}.name`, b.x + CELL_PAD, top + CELL_PAD + 14, say(c.name, lang), { size: 15, weight: 600, stands: [`class:${c.id}`] }));
  let y = top + CELL_PAD + 18 + GAP;
  const sy = y + STRIP / 2;
  out.push({ id: `${id}.strip`, kind: 'path', d: `M ${r1(b.x + CELL_PAD)} ${r1(sy)} H ${r1(b.x + b.w - CELL_PAD)}`, ink: 'rule', width: 1.2, shown: true });
  y += STRIP + UNDER;
  for (const e of b.entries) {
    const visible = e.mistake ? shown.has(e.mistake.id) : shown.has(e.item.id);
    if (!visible) continue;
    // With `own` (a stamp), what earlier steps added is drawn faint, so the stamp shows what its own step adds.
    const mine = !ctx.own || (e.mistake ? ctx.own.has(e.mistake.id) : ctx.own.has(e.item.id) || list(m.boundaries).some((k) => k.item === e.item.id && ctx.own.has(k.id)));
    out.push(...entryObjects(m, e, band, b, { y: y + e.dy, x: b.x + CELL_PAD + e.dx, sy, lang }).map((o) => (mine ? o : { ...o, opacity: 0.4 })));
  }
  return out;
}

/** A band's picture: its quoted edges as a share of the whole measured range; none without a quote. */
const bandPicture = (m, b) => (b.quote?.text && Number.isFinite(m.cols?.min) && Number.isFinite(m.cols?.max) ? bandBlock({ lo: m.cols.min, hi: m.cols.max, from: b.min, to: b.max, quote: b.quote.text }) : null);

/** Bands, classes and rocks have pictures (share, strip, place on the strip); a row's kind has one only from stated sizes. */
export function gapsOf(m, lang = 'en') {
  const nodes = [
    ...list(m.cols?.bands).map((b) => ({ id: b.id, family: 'quantity', picture: bandPicture(m, b) })),
    ...list(m.rows?.values).map((r) => ({ id: r.id, family: 'concept', picture: rowPicture(m, r) })),
  ];
  return pictureGaps(nodes, lang);
}

/**
 * Membership is composition (docs/research/38 §4.7, 43 R4b): nesting first (the rock stands in its class's cell),
 * and a thin stem from the rock up to a diamond under the class's name. A mistake is not a member: no stem.
 * Composition never moves; the stem arrives with its rock.
 */
function memberStem(e, x, y0, b) {
  const top = r1(b.y + (b.shift ?? 0) + CELL_PAD + 20);
  if (y0 - top < 8) return [];
  return relationParts({ id: `${e.id}.member`, type: 'part-of', points: [[r1(x), r1(y0)], [r1(x), top]], size: 8, ink: 'ink-3', keep: ['body', 'head'] }).map((o) => ({ ...o, shown: true }));
}

function entryObjects(m, e, band, b, { y, x: lx, sy }) {
  const out = [];
  const v = e.item?.values?.[m.cols.attr];
  const boundary = !e.mistake && list(m.boundaries).some((k) => k.item === e.item.id);
  const ink = e.mistake ? 'accent' : boundary ? 'accent-ink' : 'ink';
  if (!e.mistake) out.push(...memberStem(e, typeof v === 'number' ? stripX(band, b, v) : b.x + b.w / 2, sy - 6, b));
  if (e.mistake) out.push({ id: e.id, kind: 'path', d: circle(b.x + b.w - CELL_PAD - 6, sy, 5), ink: 'accent', width: 1.6, dash: '2 2', shown: true });
  else if (typeof v === 'number') out.push({ id: e.id, kind: 'dot', x: r1(stripX(band, b, v)), y: r1(sy), r: 4.5, ink, stands: [`item:${e.item.id}`], shown: true });
  // A rock given only by its band: a bar just under the strip spanning the band (somewhere in it).
  else out.push({ id: e.id, kind: 'path', d: `M ${r1(b.x + CELL_PAD)} ${r1(sy + 6)} H ${r1(b.x + b.w - CELL_PAD)}`, ink: 'accent-ink', width: 2.5, stands: [`item:${e.item.id}`], shown: true });
  if (boundary) {
    const cx = typeof v === 'number' ? stripX(band, b, v) : b.x + b.w / 2;
    const cy = typeof v === 'number' ? sy : sy + 6;
    out.push({ id: `${e.id}.ring`, kind: 'path', d: circle(cx, cy, 9), ink: 'accent-ink', width: 1.4, shown: true });
  }
  e.lines.forEach((l, i) => out.push(text(i ? `${e.id}.label${i}` : `${e.id}.label`, lx, y + 11 + i * LINE, l, { size: 12, ink: e.mistake ? 'accent-ink' : boundary ? 'accent-ink' : 'ink-2' })));
  return out;
}

function footObjects(m, L, shown, lang) {
  const t = words(lang); const bands = new Map(list(m.cols?.bands).map((b) => [b.id, b]));
  return list(m.edges).filter((e) => shown.has(e.id)).map((e, i) => text(`edge-${e.id}`, PAD, L.foot + 12 + i * LINE,
    // Said as a sentence (which column a value exactly on a shared edge belongs to), not as an orphan arrow.
    `${t.edgeOwner(`${e.at}${m.cols?.unit ?? ''}`, say(bands.get(e.owner)?.name, lang))}${e.resolved ? '' : ` (${t.open})`}`, { size: 12, ink: 'ink-2' }));
}

/**
 * @param {{ model: object, shown?: Set<string>, selected?: string|null, lang?: string, narrow?: boolean }} data
 * @returns {{ fig: object, boxes: { col: object, row: object, cell: object } }}
 */
export function pictureOf({ model, shown = new Set(), selected = null, lang = 'en', narrow = false, own = null }) {
  const L = narrow ? layoutNarrow(model, lang) : layoutWideFitted(model, lang);
  const ctx = { shown, lang, selected, own };
  const objects = [...headerObjects(model, L, shown, lang, narrow)];
  for (const c of list(model.classes)) objects.push(...cellObjects(model, c, L.cell[c.id], ctx));
  objects.push(...footObjects(model, L, shown, lang));
  const fig = { format: 'mu-fig/1', id: ID, size: L.size, trackers: {}, data: { tables: {} }, objects, derives: [], beats: [{ id: 'rest', anims: [], hold: 0 }] };
  const strip = (o) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, { x: v.x, y: v.y, w: v.w, h: v.h }]));
  return { fig, boxes: { col: strip(L.col), row: strip(L.row), cell: strip(L.cell) } };
}

/** The figure-type interface of js/figure/index.js (ID, scaleOf, placesOf, objectsOf), fitting the picture in a box. */
const fit = (data, box) => {
  const { fig } = pictureOf(data);
  const scale = Math.min(box.w / fig.size.w, box.h / fig.size.h);
  return { fig, s: { scale, x: box.x, y: box.y, w: fig.size.w * scale, h: fig.size.h * scale } };
};
export const scaleOf = (data, box) => fit(data, box).s;
export function placesOf(data, box) {
  const { fig, s } = fit(data, box); const out = {};
  for (const o of fig.objects) if (typeof o.x === 'number' && typeof o.y === 'number') out[o.id] = { x: s.x + o.x * s.scale, y: s.y + o.y * s.scale };
  return out;
}
export function objectsOf(data, box) {
  const { fig, s } = fit(data, box);
  return [{ id: ID, kind: 'group', x: s.x, y: s.y, scale: s.scale, shown: true }, ...fig.objects.map((o) => ({ ...o, in: ID }))];
}
