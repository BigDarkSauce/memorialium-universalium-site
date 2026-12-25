/**
 * Plate kind "diagonal": a table of 0 and 1 rows, its diagonal and the flipped row that escapes it; or the outline of a
 * proof as steps that rest on one another (js/core/geb/diagonal.js). Lessons 8 and 9.
 *
 * plate: { rows: [[0, 1, ...], ...], names?: { row, new } }   step 0 table, 1 the diagonal, 2 the flipped row,
 *                                                              3 where the flipped row first differs from each row
 *    or: { outline: [{ id, needs: [ids], say: { en, ru } }] }  step k: the first k steps are written
 *
 * asks (value):  { what: 'column', row }   the first column where the flipped row differs from that row (from 1)
 *                { what: 'flip', row }     the flipped digit at that row
 *                { what: 'ones' }          how many 1 the flipped row has
 * asks (pick):   { what: 'flip', row }     the option whose value is the flipped digit at that row
 * asks (order):  { what: 'outline' }       the steps in the one order their dependencies allow
 */
import { diagonal } from '../../../core/geb/index.js';
import { marks, sheet, wrap, say, ring, head } from '../draw.js';

export const KIND = 'diagonal';
const MAX_ROWS = 8;

const isTable = (plate) => Array.isArray(plate?.rows);
const isOutline = (plate) => Array.isArray(plate?.outline);

export function check(plate) {
  if (isTable(plate)) {
    if (plate.rows.length > MAX_ROWS) return [`a table has at most ${MAX_ROWS} rows`];
    return diagonal.checkTable(plate.rows);
  }
  if (isOutline(plate)) {
    const out = diagonal.checkOutline(plate.outline);
    plate.outline.forEach((s, i) => { for (const lang of ['en', 'ru']) if (typeof s?.say?.[lang] !== 'string' || !s.say[lang].trim()) out.push(`step ${i + 1} has no ${lang} words`); });
    return out;
  }
  return ['a diagonal plate has rows or an outline'];
}

export const steps = (plate) => (isTable(plate) ? 3 : plate.outline.length);

const rowOf = (plate, ask) => (isTable(plate) && Number.isInteger(ask?.row) && ask.row >= 1 && ask.row <= plate.rows.length ? ask.row - 1 : null);

export function answer(plate, ask) {
  const k = rowOf(plate, ask);
  if (ask?.what === 'column' && k !== null) return diagonal.firstDifferences(plate.rows)[k];
  if (ask?.what === 'flip' && k !== null) return diagonal.flipped(plate.rows)[k];
  if (ask?.what === 'ones' && isTable(plate)) return diagonal.flipped(plate.rows).filter((d) => d === 1).length;
  return null;
}

export function test(plate, ask, value) {
  return ask?.what === 'flip' && answer(plate, ask) !== null && value === answer(plate, ask);
}

export function order(plate, ask, values) {
  if (ask?.what !== 'outline' || !isOutline(plate)) return null;
  return diagonal.orderOf(plate.outline, values);
}

export function facts(plate) {
  if (isOutline(plate)) return plate.outline.map((_, i) => i + 1);
  const rows = plate.rows; const s = diagonal.flipped(rows);
  return [rows.length, ...rows.map((_, i) => i + 1), ...rows.flat(), ...s, ...diagonal.firstDifferences(rows), s.filter((d) => d === 1).length];
}

const WORDS = Object.freeze({
  legend: { en: 'the new row: each diagonal digit flipped', ru: 'новая строка: цифры диагонали заменены' },
});

/**
 * The table, its diagonal and the flipped row (shared with the kind "machine", which draws a decider's halting table).
 * names: { row: label of the rows, new: label of the new row }; legend: { en, ru } under the new row.
 */
export function drawTable(rows, { step = 3, compact = false, lang = 'en', hide = null, names = {}, legend = WORDS.legend, prefix = 'g' } = {}) {
  const s = sheet(compact); const m = marks(prefix);
  const n = rows.length; const cs = compact ? 30 : 36; const rh = compact ? 28 : 30;
  const lw = compact ? 40 : 60; const x0 = s.pad + lw; const rowName = names.row ?? 's'; const newName = names.new ?? 's';
  const flip = diagonal.flipped(rows); const diffs = diagonal.firstDifferences(rows);
  const asked = Number.isInteger(hide?.row) ? hide.row - 1 : null;
  let y = s.pad + 16;
  for (let c = 0; c < n; c += 1) m.text(`h${c}`, x0 + c * cs + cs / 2, y, c + 1, { size: s.note, anchor: 'middle', ink: 'ink-3', role: 'note' });
  y += 10;
  const cellText = (k, x, yy, d, ink) => m.text(k, x, yy + rh / 2 + 5, d, { size: s.text, anchor: 'middle', ink, lang: 'zxx' });
  rows.forEach((r, i) => {
    const top = y + i * rh;
    m.text(`l${i}`, x0 - 10, top + rh / 2 + 5, `${rowName}${i + 1}`, { size: s.text, anchor: 'end', ink: 'ink-2', lang: 'zxx' });
    for (let c = 0; c < n; c += 1) {
      const diag = c === i && step >= 1;
      m.rect(`c${i}.${c}`, x0 + c * cs, top, cs, rh, { ink: diag ? 'accent' : 'rule', width: diag ? 1.6 : 0.8, fill: diag ? 'accent-wash' : 'paper-lit' });
      cellText(`d${i}.${c}`, x0 + c * cs + cs / 2, top, r[c], 'ink');
    }
    m.text(`e${i}`, x0 + n * cs + 8, top + rh / 2 + 5, '…', { size: s.text, ink: 'ink-3' });
    if (step >= 3) {
      const away = (hide?.what === 'column' && asked === i);
      if (!away) {
        const c = diffs[i] - 1;
        m.path(`dm${i}`, ring(x0 + c * cs + cs / 2, top + rh / 2, Math.min(cs, rh) / 2 - 3), { ink: 'b', width: 1.6 });
      }
      m.text(away ? `dq${i}` : `dn${i}`, x0 + n * cs + 30, top + rh / 2 + 5, away ? '≠ ?' : `≠ ${diffs[i]}`, { size: s.note, ink: away ? 'accent-ink' : 'b-ink', weight: 700, role: 'note' });
    }
  });
  y += n * rh;
  m.text('more', x0 + cs / 2, y + 14, '⋮', { size: s.text, anchor: 'middle', ink: 'ink-3' });
  y += 24;
  if (step >= 2) {
    const top = y;
    m.text('nl', x0 - 10, top + rh / 2 + 5, newName, { size: s.text, anchor: 'end', ink: 'accent-ink', weight: 700, lang: 'zxx' });
    flip.forEach((d, c) => {
      const away = hide?.what === 'flip' && asked === c;
      m.rect(`nc${c}`, x0 + c * cs, top, cs, rh, { ink: 'accent', width: 1.6, fill: 'paper-lit' });
      cellText(`n${c}`, x0 + c * cs + cs / 2, top, away ? '?' : d, 'accent-ink');
    });
    m.text('ne', x0 + n * cs + 8, top + rh / 2 + 5, '…', { size: s.text, ink: 'ink-3' });
    y += rh + 22;
    m.text('legend', s.pad, y, say(legend, lang), { size: s.note, ink: 'ink-3', role: 'note' });
    y += 6;
  }
  return { w: s.w, h: Math.ceil(y + s.pad), objects: m.list };
}

function drawOutline(plate, { step, compact, lang, hide }) {
  const s = sheet(compact); const m = marks('o');
  const left = s.pad + (compact ? 30 : 44); const right = s.w - s.pad; const chars = compact ? 37 : 78; // room for the step number inside the box
  const lh = s.text * 1.4; const gap = 24; const hidden = hide?.what === 'outline';
  const boxes = []; let y = s.pad + 4;
  plate.outline.forEach((st, i) => {
    const written = i < step && (!hidden || i === 0);
    const lines = written ? wrap(say(st.say, lang), chars) : [hidden && i < step ? '?' : ''];
    const h = lines.length * lh + 14;
    boxes.push({ top: y, h, written });
    m.rect(`b${i}`, left, y, right - left, h, { ink: written ? 'ink' : 'rule-soft', fill: written ? 'paper-lit' : 'paper', ...(written ? {} : { dash: '4 3' }) });
    // the step's number stands inside its box, where no dependency line runs
    m.text(`k${i}`, left + 10, y + 7 + s.text, i + 1, { size: s.note, ink: 'ink-3', weight: 700, role: 'note' });
    lines.forEach((row, j) => { if (row) m.text(`t${i}.${j}`, left + 28, y + 7 + lh * j + s.text, row, { size: s.text, ink: row === '?' ? 'accent-ink' : 'ink' }); });
    y += h + gap;
  });
  let lane = 0;
  plate.outline.forEach((st, i) => {
    for (const need of st.needs ?? []) {
      const j = plate.outline.findIndex((x) => x.id === need);
      if (!(boxes[i].written && boxes[j].written)) continue;
      const a = boxes[j]; const b = boxes[i];
      if (i === j + 1) {
        const x = (left + right) / 2;
        m.line(`e${j}.${i}`, x, a.top + a.h, x, b.top - 2, { ink: 'ink-3', width: 1.2 });
        m.path(`h${j}.${i}`, head(x, b.top, 0, 1, 6), { ink: 'ink-3', fill: 'ink-3', width: 0.5 });
      } else {
        const xl = left - (compact ? 20 : 28) - lane * 5; lane += 1;
        const ya = a.top + a.h / 2 + 6; const yb = b.top + b.h / 2 - 6;
        m.path(`e${j}.${i}`, `M${left} ${ya} H${xl} V${yb} H${left - 7}`, { ink: 'ink-3', width: 1.2 });
        m.path(`h${j}.${i}`, head(left, yb, 1, 0, 6), { ink: 'ink-3', fill: 'ink-3', width: 0.5 });
      }
    }
  });
  return { w: s.w, h: Math.ceil(y - gap + s.pad), objects: m.list };
}

export function draw(plate, { step = steps(plate), compact = false, lang = 'en', hide = null } = {}) {
  if (isOutline(plate)) return drawOutline(plate, { step, compact, lang, hide });
  return drawTable(plate.rows, { step, compact, lang, hide, names: plate.names });
}
