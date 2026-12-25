/**
 * Plate kind "truth-table": formulas of the propositional calculus, their truth tables and a derivation by axioms and
 * modus ponens (js/core/geb/logic.js). GEB lesson 12.
 *
 * table plate:      { formula }       a column per atom, then a column per part of the formula, smaller first; the
 *                                     last column is the formula. step 0 the atoms' rows, step j the first j columns,
 *                                     last step the count of true rows.
 * list plate:       { formulas: [] }  step 0 the formulas, 1 each one's column of values, 2 its verdict
 * derivation plate: { derivation: { axioms: { name: schema }, lines: [{ f, by, from? }] } }
 *                                     step 0 the axioms, step k the first k lines with their rules, last step each
 *                                     line checked against its truth table.
 *
 * asks (value):  { what: 'true-rows' | 'false-rows' | 'rows' }   of a table plate
 * asks (pick):   { what: 'tautology' | 'contradiction' | 'contingent' }  the option (a formula) of that kind
 * asks (order):  { what: 'derivation' }                          lines of the derivation in the one order they allow
 */
import { logic as L } from '../../../core/geb/index.js';
import { marks, sheet, say, widthOf } from '../draw.js';

export const KIND = 'truth-table';
const MAX_ATOMS = 3;
const KINDS = Object.freeze(['tautology', 'contradiction', 'contingent']);
const WORDS = Object.freeze({
  T: { en: 'T', ru: 'И' }, F: { en: 'F', ru: 'Л' },
  tautology: { en: 'tautology', ru: 'тавтология' },
  contradiction: { en: 'contradiction', ru: 'противоречие' },
  contingent: { en: 'sometimes true', ru: 'иногда истинна' },
  axioms: { en: 'axioms', ru: 'аксиомы' },
  axiom: { en: 'axiom', ru: 'аксиома' },
  mp: { en: 'modus ponens from', ru: 'отделение из' },
  premise: { en: 'premise', ru: 'посылка' },
  checked: { en: 'true in every row', ru: 'истинна во всех строках' },
  and: { en: 'and', ru: 'и' },
});

const mode = (p) => (typeof p?.formula === 'string' ? 'table' : Array.isArray(p?.formulas) ? 'list' : p?.derivation && typeof p.derivation === 'object' ? 'derivation' : null);
const tv = (b, lang) => say(b ? WORDS.T : WORDS.F, lang);

function formulaFaults(f) {
  try { if (L.atoms(f).length > MAX_ATOMS) return [`"${f}" has more than ${MAX_ATOMS} atoms`]; } catch (e) { return [`"${f}" is not a formula: ${e.message}`]; }
  return [];
}

export function check(plate) {
  const m = mode(plate);
  if (m === 'table') return formulaFaults(plate.formula);
  if (m === 'list') {
    if (plate.formulas.length < 2 || plate.formulas.length > 6) return ['a list has two to six formulas'];
    return plate.formulas.flatMap(formulaFaults);
  }
  if (m === 'derivation') {
    const d = plate.derivation;
    if (!Array.isArray(d.lines) || d.lines.length > 8) return ['a derivation has one to eight lines'];
    return L.checkDerivation(d);
  }
  return ['a truth-table plate has a formula, a list of formulas or a derivation'];
}

export function steps(plate) {
  const m = mode(plate);
  if (m === 'table') return L.subformulas(plate.formula).length + 1;
  if (m === 'list') return 2;
  return plate.derivation.lines.length + 1;
}

export function answer(plate, ask) {
  if (mode(plate) !== 'table') return null;
  const t = L.table(plate.formula); const n = t.rows.filter((r) => r.value).length;
  if (ask?.what === 'true-rows') return n;
  if (ask?.what === 'false-rows') return t.rows.length - n;
  if (ask?.what === 'rows') return t.rows.length;
  return null;
}

export function test(plate, ask, value) {
  if (!KINDS.includes(ask?.what) || typeof value !== 'string') return false;
  try { return L.classify(value) === ask.what; } catch { return false; }
}

export function order(plate, ask, values) {
  if (ask?.what !== 'derivation' || mode(plate) !== 'derivation') return null;
  return L.orderOf(plate.derivation.lines, values);
}

export function facts(plate) {
  const m = mode(plate);
  if (m === 'table') { const t = L.table(plate.formula); const n = t.rows.filter((r) => r.value).length; return [t.atoms.length, t.rows.length, n, t.rows.length - n, t.columns.length]; }
  if (m === 'list') return [plate.formulas.length, ...plate.formulas.flatMap((f) => { const t = L.table(f); return [t.rows.length, t.rows.filter((r) => r.value).length]; })];
  const d = plate.derivation;
  return [d.lines.length, Object.keys(d.axioms ?? {}).length, ...d.lines.map((_, i) => i + 1), ...d.lines.map((l) => 2 ** L.atoms(l.f).length)];
}

// --- drawing --------------------------------------------------------------------------------------------------------

function drawTable(plate, { step, compact, lang, hide }) {
  const s = sheet(compact); const m = marks('t');
  const t = L.table(plate.formula); const size = s.text; const rh = compact ? 22 : 25;
  const aw = compact ? 26 : 34;
  const cw = t.columns.map((c) => Math.max(widthOf(c, size, false) + (compact ? 12 : 20), compact ? 34 : 44));
  const total = aw * t.atoms.length + cw.reduce((a, b) => a + b, 0);
  const x0 = Math.max(s.pad, (s.w - total) / 2);
  const xs = []; let x = x0 + aw * t.atoms.length;
  cw.forEach((w) => { xs.push(x); x += w; });
  const last = t.columns.length - 1; const hidden = hide?.what === 'true-rows' || hide?.what === 'false-rows';
  let y = s.pad + 18;
  t.atoms.forEach((a, i) => m.text(`ha${i}`, x0 + aw * i + aw / 2, y, a, { size, anchor: 'middle', ink: 'ink-2', weight: 700, lang: 'zxx' }));
  t.columns.forEach((c, j) => { if (j < step) m.text(`h${j}`, xs[j] + cw[j] / 2, y, c, { size, anchor: 'middle', ink: j === last ? 'accent-ink' : 'ink-2', weight: 700, lang: 'zxx' }); });
  y += 9;
  m.line('rule', x0, y, x0 + total, y, { ink: 'rule', width: 1 });
  m.line('sep', x0 + aw * t.atoms.length, y - 24, x0 + aw * t.atoms.length, y + rh * t.rows.length + 2, { ink: 'rule', width: 1 });
  if (step > last && !hidden) m.rect('band', xs[last], y + 2, cw[last], rh * t.rows.length, { ink: 'accent', width: 1, fill: 'accent-wash' });
  t.rows.forEach((r, i) => {
    const ty = y + rh * i + rh / 2 + 5 + 2;
    r.atoms.forEach((b, k) => m.text(`a${k}.${i}`, x0 + aw * k + aw / 2, ty, tv(b, lang), { size, anchor: 'middle', ink: b ? 'ink' : 'ink-3', lang: 'zxx' }));
    r.columns.forEach((b, j) => {
      if (j >= step || (j === last && hidden)) return;
      m.text(`c${j}.${i}`, xs[j] + cw[j] / 2, ty, tv(b, lang), { size, anchor: 'middle', ink: j === last ? (b ? 'accent-ink' : 'ink-3') : b ? 'ink' : 'ink-3', weight: j === last ? 700 : undefined, lang: 'zxx' });
    });
  });
  if (hidden && step > last) m.text('q', xs[last] + cw[last] / 2, y + rh * t.rows.length / 2 + 5, '?', { size: s.text + 4, anchor: 'middle', ink: 'accent-ink', weight: 700 });
  y += rh * t.rows.length + 26;
  if (step > t.columns.length && !hidden) {
    const n = t.rows.filter((r) => r.value).length; const kindOf = L.classify(plate.formula);
    const text = kindOf === 'contingent'
      ? (lang === 'ru' ? `истинна в ${n} строках из ${t.rows.length}` : `true in ${n} of ${t.rows.length} rows`)
      : `${say(WORDS[kindOf], lang)}: ${lang === 'ru' ? `${n} строк из ${t.rows.length}` : `${n} of ${t.rows.length} rows`}`;
    m.text('sum', x0, y, text, { size: s.text, ink: 'accent-ink', weight: 700 });
  }
  y += 10;
  return { w: s.w, h: Math.ceil(y + s.pad), objects: m.list };
}

function drawList(plate, { step, compact, lang, hide }) {
  const s = sheet(compact); const m = marks('l');
  const hidden = KINDS.includes(hide?.what); const rh = compact ? 50 : 34;
  const vx = compact ? s.pad + 10 : 330; const kx = s.w - s.pad;
  let y = s.pad + 16;
  plate.formulas.forEach((f, i) => {
    const t = L.table(f);
    m.text(`f${i}`, s.pad + 10, y, L.show(f), { size: s.text, ink: 'ink', lang: 'zxx' });
    const vy = compact ? y + 22 : y;
    if (step >= 1) t.rows.forEach((r, k) => m.text(`v${i}.${k}`, vx + k * 22, vy, tv(r.value, lang), { size: s.text, anchor: 'middle', ink: r.value ? 'accent-ink' : 'ink-3', weight: 700, lang: 'zxx' }));
    if (step >= 2 && !hidden) m.text(`k${i}`, kx, vy, say(WORDS[L.classify(f)], lang), { size: s.note, anchor: 'end', ink: 'ink-2', role: 'note' });
    if (i < plate.formulas.length - 1) m.line(`r${i}`, s.pad, vy + 12, s.w - s.pad, vy + 12, { ink: 'rule-soft', width: 0.75 });
    y += rh;
  });
  return { w: s.w, h: Math.ceil(y + s.pad - 6), objects: m.list };
}

function ruleOf(l, lang) {
  if (l.by === 'mp') return `${say(WORDS.mp, lang)} ${l.from[0]} ${say(WORDS.and, lang)} ${l.from[1]}`;
  if (l.by === 'premise') return say(WORDS.premise, lang);
  return `${say(WORDS.axiom, lang)} ${l.by}`;
}

function drawDerivation(plate, { step, compact, lang, hide }) {
  const s = sheet(compact); const m = marks('d');
  const d = plate.derivation; const hidden = hide?.what === 'derivation'; const n = d.lines.length;
  let y = s.pad + 14;
  m.text('ax', s.pad, y, say(WORDS.axioms, lang), { size: s.note, ink: 'ink-3', weight: 700, role: 'note' });
  y += 22;
  Object.entries(d.axioms ?? {}).forEach(([name, schema], i) => {
    m.text(`an${i}`, s.pad + 10, y, name, { size: s.text, ink: 'b-ink', weight: 700, lang: 'zxx' });
    m.text(`as${i}`, s.pad + 50, y, L.show(schema, { tight: true }), { size: s.text, ink: 'ink-2', lang: 'zxx' });
    y += s.text * 1.6;
  });
  y += 6;
  m.line('rule', s.pad, y, s.w - s.pad, y, { ink: 'rule', width: 1 });
  y += 24;
  d.lines.forEach((l, i) => {
    if (i >= step) return;
    m.text(`n${i}`, s.pad + 18, y, `${i + 1}`, { size: s.text, anchor: 'end', ink: 'ink-3', weight: 700 });
    m.text(`f${i}`, s.pad + 30, y, hidden ? '?' : L.show(l.f, { tight: true }), { size: s.text, ink: hidden ? 'accent-ink' : 'ink', lang: 'zxx' });
    const checked = step > n && !hidden && L.isTautology(l.f);
    if (compact) {
      y += s.note + 8;
      m.text(`r${i}`, s.pad + 30, y, ruleOf(l, lang), { size: s.note, ink: 'ink-3', role: 'note' });
      if (checked) m.text(`c${i}`, s.w - s.pad, y, '✓', { size: s.note, anchor: 'end', ink: 'accent-ink', weight: 700, role: 'note' });
    } else {
      m.text(`r${i}`, s.w - s.pad - 30, y, ruleOf(l, lang), { size: s.note, anchor: 'end', ink: 'ink-3', role: 'note' });
      if (checked) m.text(`c${i}`, s.w - s.pad, y, '✓', { size: s.text, anchor: 'end', ink: 'accent-ink', weight: 700 });
    }
    y += s.text * 1.9;
  });
  if (step > n && !hidden) { m.text('all', s.pad, y + 4, `✓ ${say(WORDS.checked, lang)}`, { size: s.note, ink: 'accent-ink', weight: 700, role: 'note' }); }
  y += 14;
  return { w: s.w, h: Math.ceil(y + s.pad), objects: m.list };
}

export function draw(plate, { step = steps(plate), compact = false, lang = 'en', hide = null } = {}) {
  const md = mode(plate);
  if (md === 'table') return drawTable(plate, { step, compact, lang, hide });
  if (md === 'list') return drawList(plate, { step, compact, lang, hide });
  return drawDerivation(plate, { step, compact, lang, hide });
}
