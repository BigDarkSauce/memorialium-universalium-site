/**
 * Figure type derivation-tree, the chain form (pattern A12): a derivation as a numbered column of lines, each line
 * typeset from its compiled formula (or written out when the formula has not arrived), with the rule that made it
 * and the lines it cites beside it, as a textbook sets a derivation. Pure. The tree form (model.js) is S4's.
 *
 *   data = { rows: [row], example: [item], exampleTitle, faultMark, formulas: { id: compiled }, compact }
 *     row  = { id, num, say, formula, plain, lead, tag, focus, pencil, fault, carried }
 *     item = { id, say, pencil, focus }
 *   sizeOf(data, { size, width })        -> { w, h } the drawing needs (width: the most a compact sheet may take)
 *   objectsOf(data, box, { size, width }) -> objects of a mu-fig/1 description
 *
 * Ids: `row-<id>` (the line's band), `row-<id>.num`, `row-<id>.text` or the formula's terms `<formula>.<term>`,
 * `row-<id>.lead`, `row-<id>.tag`, `row-<id>.mark`; `ex.title`, `ex-<id>`. A pencil row keeps its place and size
 * and says only "?". The tag sits beside the line on the wide sheet and under it, flush right, on the compact one.
 */
import { placeFormula } from '../../core/fig/index.js';

export const FORM = 'chain';
const round = (n) => Math.round(n * 100) / 100 + 0;
// Words are estimated at 0.52 em a character: the room's face (IBM Plex Sans) runs about that for these labels.
const textW = (s, size) => String(s).length * size * 0.52;
const EM = Object.freeze({ wide: 1.35, compact: 1.3 });   // a formula's em against the words' size

const rect = (x, y, w, h) => `M${round(x)} ${round(y)}L${round(x + w)} ${round(y)}L${round(x + w)} ${round(y + h)}L${round(x)} ${round(y + h)}Z`;

/** Words wrapped on spaces to at most `max` characters a line (a word is never split). */
export function wrap(s, max) {
  const out = [];
  for (const word of String(s).split(/\s+/u).filter(Boolean)) {
    const last = out.at(-1);
    if (last !== undefined && `${last} ${word}`.length <= max) out[out.length - 1] = `${last} ${word}`;
    else out.push(word);
  }
  return out.length ? out : [''];
}

/** How large a row's line is: its formula at the em the words allow (shrunk to fit), or its words, wrapped to fit. */
/** A formula's size in thousandths of an em: from its compiled file, or as the line records it (row.box). */
const sizeOfFormula = (row, data) => data.formulas?.[row.formula]?.viewBox?.slice(2) ?? (Array.isArray(row.box) && row.box.length === 2 ? row.box : null);

function lineBox(row, data, size, avail) {
  const c = row.plain ? null : data.formulas?.[row.formula];
  const leadW = row.lead ? textW(row.lead, size) + size * 0.6 : 0;
  const fsize = row.formula ? sizeOfFormula(row, data) : null;
  const em = size * (data.compact ? EM.compact : EM.wide);
  // A line that has a formula is typeset or not drawn at all: until its file arrives it holds a quiet box of the
  // size the line records, so nothing moves when it arrives and a listener hears the same words before and after.
  if (!c && row.formula && !row.plain) {
    if (fsize) { const scale = Math.min(em / 1000, (avail - leadW) / fsize[0]); return { w: leadW + fsize[0] * scale, h: fsize[1] * scale, scale: 0, leadW, waiting: true }; }
    return { w: leadW + Math.min(textW(row.say, size), Number.isFinite(avail) ? avail - leadW : Infinity), h: size * 1.3, scale: 0, leadW, waiting: true };
  }
  // A line written out where it is usually typeset (the fault act's slipped copy) keeps the typeset line's room,
  // so the sheet and the size its words are drawn at stay as they were.
  if (row.plain && fsize && !Number.isFinite(avail)) {
    const scale = em / 1000; const whole = row.lead ? `${row.lead} ${row.say}` : row.say;
    return { w: Math.max(leadW + fsize[0] * scale, textW(whole, size)), h: Math.max(fsize[1] * scale, size * 1.3), scale: 0, leadW: 0, lines: [whole] };
  }
  if (!c) {
    const whole = row.lead ? `${row.lead} ${row.say}` : row.say;
    const lines = Number.isFinite(avail) ? wrap(whole, Math.max(8, Math.floor(avail / (size * 0.52)))) : [whole];
    return { w: Math.max(...lines.map((l) => textW(l, size))), h: lines.length * size * 1.3, scale: 0, leadW: 0, lines };
  }
  const scale = Math.min(em / 1000, (avail - leadW) / c.viewBox[2]);
  return { w: leadW + c.viewBox[2] * scale, h: c.viewBox[3] * scale, scale, leadW, c };
}

function layout(data, { size, width = Infinity }) {
  const numW = size * 2.4; const gap = size * 0.8; const tagGap = size * 1.5;
  const avail = data.compact ? width - numW : Infinity;
  const boxes = data.rows.map((r) => lineBox(r, data, size, avail));
  const contentW = Math.max(size * 6, ...boxes.map((b) => b.w));
  const tagW = Math.max(0, ...data.rows.map((r) => textW(r.tag, size)));
  const exW = Math.max(0, ...(data.example ?? []).map((it) => textW(it.say, size)), data.example?.length ? textW(data.exampleTitle ?? '', size) : 0);
  const w = Math.max(data.compact ? Math.max(numW + contentW, numW + tagW) : numW + contentW + tagGap + tagW, numW + exW);
  let y = 0;
  const rows = data.rows.map((r, i) => {
    const b = boxes[i];
    const contentH = Math.max(b.h, size * 1.3);
    const h = data.compact ? contentH + size * 1.35 : contentH;
    const out = { r, b, y, h, contentH };
    y += h + gap;
    return out;
  });
  const ex = data.example?.length ? { y: y + gap * 0.5, rowH: size * 1.6 } : null;
  if (ex) y = ex.y + size * 1.6 + data.example.length * ex.rowH;
  return { numW, tagGap, w: round(w), h: round(Math.max(y - gap, size)), rows, ex, contentW };
}

export function sizeOf(data, opts) {
  const L = layout(data, opts);
  return { w: L.w, h: L.h };
}

const text = (id, x, y, s, size, extra = {}) => ({ id, kind: 'text', x: round(x), y: round(y), text: s, size, anchor: 'start', weight: 400, ink: 'ink', ...extra });

function rowObjects(row, L, box, size, data) {
  const { r, b, contentH } = row;
  const x0 = box.x; const y0 = box.y + row.y; const out = [];
  const band = r.fault ? 'a-wash' : r.focus ? 'accent-wash' : null;
  if (band) {
    out.push({ id: `row-${r.id}`, kind: 'path', d: rect(x0 - size * 0.3, y0 - size * 0.25, Math.max(L.w, box.w) + size * 0.6, row.h + size * 0.5), ink: band, fill: band, width: 0.5 });
    // A bar at the band's edge marks the row in focus (or at fault) on a stamp, where the band alone is faint.
    out.push({ id: `row-${r.id}.bar`, kind: 'line', x: round(x0 - size * 0.3), y: round(y0 - size * 0.25), x2: round(x0 - size * 0.3), y2: round(y0 + row.h + size * 0.25), ink: r.fault ? 'accent-ink' : 'accent', width: 3 });
  }
  const mid = y0 + contentH / 2;
  out.push(text(`row-${r.id}.num`, x0, mid + size * 0.35, `(${r.num})`, size, { ink: 'ink-3' }));
  const cx = x0 + L.numW;
  if (r.pencil) {
    out.push({ id: `row-${r.id}.blank`, kind: 'path', d: rect(cx, y0, Math.max(size * 4, b.w), contentH), ink: 'rule-soft', width: 1, dash: '4 3' });
    out.push(text(`row-${r.id}.q`, cx + size * 0.5, mid + size * 0.35, '?', size, { ink: 'ink-3' }));
    // The rule to come keeps its room too, as a faint rule without words.
    const tw = Math.max(size * 3, textW(r.tag, size));
    const ty = data.compact ? y0 + contentH + size * 0.75 : mid + size * 0.2;
    const tx = box.x + box.w - tw;
    out.push({ id: `row-${r.id}.tagq`, kind: 'line', x: round(tx), y: round(ty), x2: round(tx + tw), y2: round(ty), ink: 'rule-soft', width: 1, dash: '4 3' });
    return out;
  }
  if (b.waiting) {
    if (r.lead) out.push(text(`row-${r.id}.lead`, cx, mid + size * 0.35, r.lead, size, { ink: 'ink-2' }));
    out.push({ id: `row-${r.id}.wait`, kind: 'path', d: rect(cx + b.leadW, y0 + size * 0.2, b.w - b.leadW, contentH - size * 0.4), ink: 'rule-soft', fill: 'paper-2', width: 0.5 });
  } else if (b.c) {
    if (r.lead) out.push(text(`row-${r.id}.lead`, cx, mid + size * 0.35, r.lead, size, { ink: 'ink-2' }));
    out.push(...placeFormula(b.c, { x: round(cx + b.leadW), y: round(mid - (b.c.viewBox[3] * b.scale) / 2), scale: b.scale, inks: {}, restInk: r.carried ? 'ink-2' : 'ink' }));
  } else {
    const first = mid - ((b.lines.length - 1) * size * 1.3) / 2 + size * 0.35;
    b.lines.forEach((l, i) => out.push(text(i ? `row-${r.id}.text${i + 1}` : `row-${r.id}.text`, cx, first + i * size * 1.3, l, size, { ink: r.carried ? 'ink-2' : 'ink', weight: r.focus ? 700 : 400 })));
  }
  const tag = r.fault ? `✗ ${data.faultMark}` : r.tag;
  const tagInk = r.fault ? 'accent-ink' : 'ink-2';
  // On the compact sheet the reason stands under its line, flush right as a proof sets its reasons: the sheet is
  // the phone's width at every node, and a reason at the left left a band of empty sheet beside a short line (X7).
  if (data.compact) out.push(text(`row-${r.id}.tag`, box.x + box.w, y0 + contentH + size * 1.05, tag, size, { ink: tagInk, anchor: 'end' }));
  else out.push(text(`row-${r.id}.tag`, box.x + box.w, mid + size * 0.35, tag, size, { ink: tagInk, anchor: 'end' }));
  return out;
}

function exampleObjects(data, L, box, size) {
  if (!L.ex) return [];
  const y0 = box.y + L.ex.y;
  const out = [{ id: 'ex.rule', kind: 'line', x: round(box.x), y: round(y0), x2: round(box.x + Math.max(L.w, box.w)), y2: round(y0), ink: 'rule-soft', width: 1 }];
  out.push(text('ex.title', box.x, y0 + size * 1.25, data.exampleTitle, size, { weight: 700, ink: 'ink-2' }));
  data.example.forEach((it, i) => {
    const y = y0 + size * 1.6 + (i + 1) * L.ex.rowH - size * 0.35;
    if (it.pencil) out.push({ id: `ex-${it.id}`, kind: 'line', x: round(box.x + L.numW), y: round(y), x2: round(box.x + L.numW + size * 8), y2: round(y), ink: 'rule-soft', width: 1, dash: '4 3' });
    else out.push(text(`ex-${it.id}`, box.x + L.numW, y, it.say, size, { weight: it.focus ? 700 : 400 }));
  });
  return out;
}

export function objectsOf(data, box, opts) {
  const { size } = opts;
  const L = layout(data, opts);
  return [...L.rows.flatMap((row) => rowObjects(row, L, box, size, data)), ...exampleObjects(data, L, box, size)];
}
