/**
 * Figure type evidence-map (pattern B3; FORM.md). The argument stands as a tree of claims: the conclusion on
 * top, what bears on a claim below it, joined by a line whose pattern and word say how (supports, qualifies,
 * undermines, depends on). A claim box says what it is (proposal, finding, asserted), how it was found, how
 * many results and limits it carries. A claim not yet shown is a pencil outline with a question mark. Pure.
 *
 *   pictureOf({ model, shown: Set, selected, lang, narrow }) -> { fig, boxes }
 *   orderOf(model) -> claim ids, the conclusion first, never a claim before the one it bears on
 */
import { wrap } from '../chart/words.js';
import { words } from '../../arche/b3-evidence/words.js';
import { connector } from '../_core/connect.js';

/** The grammar's end of a relation (strut, clamp, notch, chevron) at the claim it bears on; the body stays ours. */
function headsOf(id, type, points, ink) {
  return connector({ id, type, points, size: 13, ink, quietMid: true })
    .filter((o) => o.id === `${id}.head` || o.id === `${id}.tail`);
}

export const ID = 'evidence-map';
// A title line of 14 units needs 18 between baselines, or two lines touch (the room check X3).
const SHORT_LINE = 18;
const W = 220; const GAP = 20; const ROW_GAP = 64; const PAD = 16; const LINE = 16;
const NARROW_W = 330; const INDENT = 16; const NARROW_GAP = 40;
const HIDDEN_H = 58;
const DASH = Object.freeze({ supports: '', qualifies: '8 4', undermines: '2 4', 'depends-on': '12 4 2 4' });
const INK = Object.freeze({ supports: 'ink-2', qualifies: 'accent', undermines: 'accent', 'depends-on': 'ink-3' });

const list = (v) => (Array.isArray(v) ? v : []);
const r1 = (n) => Math.round(n * 10) / 10 + 0;
const say = (t, lang) => (t && typeof t === 'object' ? (t[lang] ?? t.en ?? '') : String(t ?? ''));
// Each size the map uses is one role (js/core/fig/roles.js), so a role keeps one screen size across the run.
const roleOf = (size) => (size <= 12 ? 'note' : size >= 14 ? 'title' : 'label');
const text = (id, x, y, s, o = {}) => ({ id, kind: 'text', x: r1(x), y: r1(y), text: s, size: o.size ?? 13, role: roleOf(o.size ?? 13), weight: o.weight ?? 400, anchor: o.anchor ?? 'start', ink: o.ink ?? 'ink', shown: true });
const rounded = (b, r = 9) => `M ${r1(b.x + r)} ${r1(b.y)} H ${r1(b.x + b.w - r)} Q ${r1(b.x + b.w)} ${r1(b.y)} ${r1(b.x + b.w)} ${r1(b.y + r)} V ${r1(b.y + b.h - r)} Q ${r1(b.x + b.w)} ${r1(b.y + b.h)} ${r1(b.x + b.w - r)} ${r1(b.y + b.h)} H ${r1(b.x + r)} Q ${r1(b.x)} ${r1(b.y + b.h)} ${r1(b.x)} ${r1(b.y + b.h - r)} V ${r1(b.y + r)} Q ${r1(b.x)} ${r1(b.y)} ${r1(b.x + r)} ${r1(b.y)} Z`;

/** Layer of a claim: 0 for one that bears on nothing, else one more than the deepest claim it bears on. */
function layersOf(model) {
  const out = new Map();
  for (const r of list(model.relations)) (out.get(r.from) ?? out.set(r.from, []).get(r.from)).push(r.to);
  const memo = new Map();
  const layer = (id, guard = 0) => {
    if (memo.has(id)) return memo.get(id);
    const v = guard > 64 ? 0 : Math.max(-1, ...(out.get(id) ?? []).map((t) => layer(t, guard + 1))) + 1;
    memo.set(id, v); return v;
  };
  for (const c of list(model.claims)) layer(c.id);
  return memo;
}

/** Rows by layer; inside a row, claims sit in the order of what they bear on, so lines cross little. */
function rowsOf(model) {
  const layers = layersOf(model);
  const rows = [];
  for (const c of list(model.claims)) (rows[layers.get(c.id)] ??= []).push(c.id);
  const pos = new Map();
  rows.forEach((row, depth) => {
    if (depth > 0) {
      const key = (id) => Math.min(...list(model.relations).filter((r) => r.from === id).map((r) => pos.get(r.to) ?? 0));
      row.sort((a, b) => key(a) - key(b) || (a < b ? -1 : 1));
    }
    row.forEach((id, i) => pos.set(id, i + depth * 0.001));
  });
  return rows;
}

export const orderOf = (model) => rowsOf(model).flat();

/** Letters that fit a box of width `w` at `size` units (about 0.6 em a letter, with the box's margins). */
const charsFor = (w, size) => Math.floor((w - 28) / (size * 0.6));
const linesOf = (c, lang, w) => wrap(say(c.text, lang), charsFor(w, 13));
const shortOf = (c, lang, w) => wrap(say(c.short, lang) || c.id, charsFor(w, 14));
/** The foot of a box: how many results and limits it carries, on one line, or two when one is too long. */
function footOf(model, c, lang, w) {
  const t = words(lang);
  const nRes = list(model.results).filter((r) => r.claim === c.id).length;
  const nLim = list(model.limits).filter((l) => l.of === c.id).length;
  const parts = [nRes ? t.results(nRes) : null, nLim ? t.limits(nLim) : null].filter(Boolean);
  const one = parts.join(' · ');
  return one.length <= charsFor(w, 12) ? (one ? [one] : []) : parts;
}
/**
 * The kind of a claim and its method's design: one line, or two when long. Words are drawn at their role's screen
 * size while the boxes shrink with the sheet, so a tag is broken well before it would fill the box in units.
 */
function tagOf(model, c, lang, w) {
  const t = words(lang); const method = list(model.methods).find((x) => x.id === c.method);
  const parts = method ? [t.kind[c.kind], t.design[method.design]] : [t.kind[c.kind]];
  const one = parts.join(' · ');
  return one.length <= charsFor(w, 12) - 8 ? [one] : parts;
}
function heightOf(model, c, lang, w, shown, condensed = false) {
  // A pencil outline is as tall as one line of title: tall enough for its question mark, no taller.
  if (!shown) return condensed ? HIDDEN_CONDENSED_H : HIDDEN_H;
  const body = condensed ? 0 : linesOf(c, lang, w).length * LINE;
  return 14 + shortOf(c, lang, w).length * SHORT_LINE + 4 + tagOf(model, c, lang, w).length * LINE + body + 8 + Math.max(1, footOf(model, c, lang, w).length) * LINE + 8;
}

// "Across": the room's wide sheet. Layers stand as columns, the conclusion at the left, what bears on a claim to
// its right; a box carries its short title, kind and method and the count of its results and limits, and the
// card beside the stage says the claim in full. So the whole map fits a landscape stage at its own text size.
// The gap between layers holds only the lines' turns near the claim they reach (12 units out, 8 more for each
// further line into that claim); the relation words stand in the key under the map, so the sheet stays narrow
// and a laptop's stage draws it near its own size.
const ACROSS_W = 134; const COL_GAP = 72; const ACROSS_GAP = 18;
const HIDDEN_CONDENSED_H = 40;

function placeAcross(model, lang, shown) {
  const boxes = {}; const rows = rowsOf(model);
  const heights = rows.map((col) => col.map((id) => heightOf(model, list(model.claims).find((c) => c.id === id), lang, ACROSS_W, shown.has(id), true)));
  const colH = heights.map((hs) => hs.reduce((a, b) => a + b, 0) + (hs.length - 1) * ACROSS_GAP);
  const tallest = Math.max(...colH);
  rows.forEach((col, layer) => {
    let y = PAD + (tallest - colH[layer]) / 2; const x = PAD + layer * (ACROSS_W + COL_GAP);
    col.forEach((id, i) => { boxes[id] = { x: r1(x), y: r1(y), w: ACROSS_W, h: heights[layer][i] }; y += heights[layer][i] + ACROSS_GAP; });
  });
  return { boxes, size: { w: r1(rows.length * ACROSS_W + (rows.length - 1) * COL_GAP + 2 * PAD), h: r1(tallest + 2 * PAD) } };
}

function place(model, lang, shown, narrow, across = false) {
  if (across && !narrow) return placeAcross(model, lang, shown);
  const boxes = {};
  if (narrow) {
    const layers = layersOf(model); let y = PAD; let right = 0;
    for (const id of orderOf(model)) {
      const c = list(model.claims).find((x) => x.id === id);
      const x = PAD + Math.min(layers.get(id), 3) * INDENT; const w = NARROW_W - Math.min(layers.get(id), 3) * INDENT;
      const h = heightOf(model, c, lang, w, shown.has(id));
      boxes[id] = { x, y: r1(y), w, h }; y += h + NARROW_GAP; right = Math.max(right, x + w);
    }
    return { boxes, size: { w: r1(right + PAD), h: r1(y - NARROW_GAP + PAD) } };
  }
  const rows = rowsOf(model);
  const widest = Math.max(...rows.map((r) => r.length));
  const total = widest * W + (widest - 1) * GAP; let y = PAD;
  for (const row of rows) {
    const h = Math.max(...row.map((id) => heightOf(model, list(model.claims).find((c) => c.id === id), lang, W, shown.has(id))));
    const span = row.length * W + (row.length - 1) * GAP; let x = PAD + (total - span) / 2;
    for (const id of row) { boxes[id] = { x: r1(x), y: r1(y), w: W, h }; x += W + GAP; }
    y += h + ROW_GAP;
  }
  return { boxes, size: { w: r1(total + 2 * PAD), h: r1(y - ROW_GAP + PAD) } };
}

function claimObjects(model, c, b, { lang, shown, selected, condensed = false }) {
  const m = `claim-${c.id}`; const w = words(lang);
  if (!shown) {
    // A claim not yet shown is the map's quiet frame: a thin outline in its place, no "?" and no dashes, so the map
    // keeps its shape without slots asking to be filled.
    return [{ id: m, kind: 'path', d: rounded(b), ink: 'ink-4', width: 1, fill: 'paper', opacity: 0.6, stands: [`claim:${c.id}`], shown: true }];
  }
  const on = selected === c.id;
  // The chosen claim's wash stands on paper: a line passing under the claim is hidden there, as on any other claim.
  const out = on ? [{ id: `${m}.under`, kind: 'path', d: rounded(b), ink: 'paper-lit', fill: 'paper-lit', width: 1, shown: true }] : [];
  out.push({ id: m, kind: 'path', d: rounded(b), ink: on ? 'accent' : 'ink', width: on ? 2.4 : c.kind === 'assertion' ? 1.1 : 1.6, dash: c.kind === 'assertion' ? '3 3' : '', fill: on ? 'accent-wash' : 'paper-lit', stands: [`claim:${c.id}`], shown: true });
  let y = b.y + 14 + 12;
  shortOf(c, lang, b.w).forEach((l, i) => out.push(text(i ? `${m}.short${i}` : `${m}.short`, b.x + 12, y + i * SHORT_LINE, l, { size: 14, weight: 600 })));
  y += shortOf(c, lang, b.w).length * SHORT_LINE + 2;
  const tags = tagOf(model, c, lang, b.w);
  tags.forEach((l, i) => out.push(text(i ? `${m}.kind${i}` : `${m}.kind`, b.x + 12, y + i * LINE, l, { size: 12, ink: c.kind === 'finding' ? 'accent-ink' : 'ink-2' })));
  y += (tags.length - 1) * LINE;
  if (!condensed) linesOf(c, lang, b.w).forEach((l, i) => out.push(text(`${m}.t${i}`, b.x + 12, y + LINE + 2 + i * LINE, l, { size: 13, ink: 'ink' })));
  const foot = footOf(model, c, lang, b.w);
  foot.forEach((l, i) => out.push(text(i ? `${m}.foot${i}` : `${m}.foot`, b.x + 12, b.y + b.h - 10 - (foot.length - 1 - i) * LINE, l, { size: 12, ink: 'ink-2' })));
  // A press on any word of the box picks the claim, as a press on its outline does.
  return out.map((o) => (o.kind === 'text' ? { ...o, stands: [`claim:${c.id}`] } : o));
}

/**
 * Across: from the left edge of the claim that bears, to the right edge of the one it bears on. Lines into
 * one claim turn at their own distance from it, so no two share a run, and each word stands on its own line
 * beside the claim it comes from.
 */
function acrossPath(r, a, b, k) {
  const ay = r1(a.y + Math.min(a.h / 2, 22)); const by = r1(b.y + Math.min(b.h / 2, 22) + k * 8);
  // Turns stay close to the claim they reach, leaving the rest of the gap for the words beside the claim they leave.
  const turn = r1(b.x + b.w + 12 + k * 8);
  return `M ${r1(a.x)} ${ay} H ${turn} V ${by} H ${r1(b.x + b.w)}`;
}

/** The corner points of an M/H/V path. */
function pointsOf(d) {
  const pts = []; let x = 0; let y = 0;
  for (const c of d.match(/[MHV] -?[\d.]+(?: -?[\d.]+)?/g)) {
    const [op, ...v] = c.split(' '); const n = v.map(Number);
    if (op === 'M') [x, y] = n; else if (op === 'H') [x] = n; else [y] = n;
    pts.push([x, y]);
  }
  return pts;
}

// The key of the map across, under the claims. Its words are laid out for the size a 12 px word reaches on the
// smallest stage that takes this sheet (a 1024 laptop scales the sheet to about 0.55 px a unit), so no entry runs
// into the next whatever the stage.
const KEY_EM = 22; const KEY_ROW = 30; const KEY_SAMPLE = 40; const KEY_GAP = 28;
const KEY_TYPES = Object.freeze(['supports', 'qualifies', 'undermines', 'depends-on']);
const keyW = (s) => KEY_SAMPLE + 8 + String(s).length * KEY_EM * 0.62;

/**
 * Across, a relation is said by its line (pattern, end, ink) and by this key, not by a word in the gap between two
 * columns: that word is drawn at the 12 px floor while the sheet shrinks to a laptop's stage, and grows wider than
 * the gap that holds it. The key lists only the kinds of line this map has, the lesson's own inferences among them.
 */
function keyAcross(model, lang, width, top) {
  const w = words(lang); const rels = list(model.relations);
  const entries = KEY_TYPES.filter((t) => rels.some((r) => r.type === t && !r.inference))
    .map((t) => ({ id: t, type: t, word: w.relation[t] ?? t, ink: INK[t], width: 1.6, dash: DASH[t] }));
  // A lesson's inference is a thinner line of its kind; the key shows it on the kind its first inference has.
  const inf = rels.find((r) => r.inference);
  if (inf) entries.push({ id: 'inference', type: inf.type, word: `${w.relation[inf.type] ?? inf.type} (${w.inference})`, ink: INK[inf.type], width: 1.1, dash: DASH[inf.type] });
  const out = []; let x = PAD; let y = top + KEY_ROW - 8;
  for (const e of entries) {
    if (x > PAD && x + keyW(e.word) > width - PAD) { x = PAD; y += KEY_ROW; }
    const d = `M ${r1(x + KEY_SAMPLE)} ${r1(y - 5)} H ${r1(x + 2)}`;
    out.push({ id: `key.${e.id}`, kind: 'path', d, ink: e.ink ?? 'ink-2', width: e.width, dash: e.dash ?? '', shown: true });
    out.push(...headsOf(`key.${e.id}`, e.type, pointsOf(d), e.ink ?? 'ink-2'));
    out.push(text(`key.${e.id}.word`, x + KEY_SAMPLE + 8, y, e.word, { size: 12, ink: 'ink-2' }));
    x += keyW(e.word) + KEY_GAP;
  }
  return { objects: out, h: entries.length ? y - top + 10 : 0 };
}

function relationObjects(model, boxes, shown, lang, narrow, across = false) {
  const w = words(lang); const out = []; const late = [];
  const into = new Map();
  for (const r of list(model.relations)) {
    const a = boxes[r.from]; const b = boxes[r.to];
    if (!a || !b) continue;
    const k = into.get(r.to) ?? 0; into.set(r.to, k + 1);
    const visible = shown.has(r.from) && shown.has(r.to);
    const d = narrow
      ? `M ${r1(a.x + 6)} ${r1(a.y)} V ${r1(b.y + b.h)}`
      : across ? acrossPath(r, a, b, k)
        : (() => { const mid = r1(a.y - ROW_GAP / 2 + 4); return `M ${r1(a.x + a.w / 2)} ${r1(a.y)} V ${mid} H ${r1(b.x + b.w / 2)} V ${r1(b.y + b.h)}`; })();
    const lineInk = visible ? INK[r.type] ?? 'ink-2' : 'ink-4';
    out.push({ id: `rel-${r.id}`, kind: 'path', d, ink: lineInk, width: r.inference ? 1.1 : 1.6, dash: DASH[r.type] ?? '', shown: true });
    out.push(...headsOf(`rel-${r.id}`, r.type, pointsOf(d), lineInk));
    // Across, the key under the map names the line (keyAcross).
    if (!visible || across) continue;
    const word = `${w.relation[r.type] ?? r.type}${r.inference ? ` (${w.inference})` : ''}`;
    const ink = r.type === 'supports' ? 'ink-2' : 'accent-ink';
    if (narrow) late.push({ id: `rel-${r.id}.word`, x: a.x + 14, y: a.y - 8, word });
    else out.push(text(`rel-${r.id}.word`, a.x + a.w / 2 + 6, a.y - 10, word, { size: 12, ink }));
  }
  // On the phone every line is drawn before any word, and each word stands on a slip of paper: a later relation's
  // line passes under an earlier relation's word, never through it (X13).
  for (const l of late) {
    const wpx = l.word.length * 12 * 0.56 + 6;
    out.push({ id: `${l.id}-back`, kind: 'path', d: `M ${r1(l.x - 3)} ${r1(l.y - 12)} H ${r1(l.x - 3 + wpx)} V ${r1(l.y + 4)} H ${r1(l.x - 3)} Z`, ink: 'paper-lit', fill: 'paper-lit', width: 1, shown: true });
    out.push(text(l.id, l.x, l.y, l.word, { size: 12, ink: 'ink-2' }));
  }
  return out;
}

/**
 * @param {{ model: object, shown?: Set<string>, selected?: string|null, lang?: string, narrow?: boolean }} data
 * @returns {{ fig: object, boxes: Record<string, { x: number, y: number, w: number, h: number }> }}
 */
export function pictureOf({ model, shown = new Set(), selected = null, lang = 'en', narrow = false, across = false }) {
  const { boxes, size } = place(model, lang, shown, narrow, across);
  const flat = across && !narrow;
  const objects = relationObjects(model, boxes, shown, lang, narrow, flat);
  for (const c of list(model.claims)) {
    objects.push(...claimObjects(model, c, boxes[c.id], { lang, shown: shown.has(c.id), selected, condensed: flat }));
  }
  let sheet = size;
  if (flat) {
    const key = keyAcross(model, lang, size.w, size.h - PAD);
    objects.push(...key.objects);
    sheet = { w: size.w, h: r1(size.h + key.h) };
  }
  const fig = { format: 'mu-fig/1', id: ID, size: sheet, trackers: {}, data: { tables: {} }, objects, derives: [], beats: [{ id: 'rest', anims: [], hold: 0 }] };
  return { fig, boxes };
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
