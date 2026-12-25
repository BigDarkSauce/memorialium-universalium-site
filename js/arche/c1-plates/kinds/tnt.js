/**
 * Plate kind "tnt": arithmetic written as typographical strings (js/core/geb/tnt.js). GEB lesson 13.
 * Numerals are drawn as boxed strings (SSS0), with the number each names under it once the plate reads them.
 *
 * term plate:      { term }                     step 0 the term, 1 its numerals read, then one rewriting a step
 *                                               (innermost operation first) until a single numeral is left
 * formula plate:   { formula, range? }          step 0 the closed formula, 1 its numerals read, 2 true or false
 * universal plate: { universal: '∀b:φ', range } step 0 the formula, 1 its instances b = lo..hi with numerals put in,
 *                                               2 the value of each side, 3 which instances hold, and how many
 * list plate:      { formulas: [], range? }     step 0 the formulas, 1 each one true or false
 * A quantifier is checked only over the plate's stated range: a check, not a proof.
 *
 * asks (value):  { what: 'value' }      the number a term (or a numeral) names
 *                { what: 'symbols' }    how many symbols the string has
 *                { what: 'holds' | 'instances' }   instances in the range that hold | all of them
 * asks (pick):   { what: 'false' | 'true' }        the option (a closed formula) that is false | true
 * asks (order):  { what: 'rewrite' }    the term's rewritings in the order they come
 */
import { tnt as T } from '../../../core/geb/index.js';
import { marks, sheet, say, widthOf } from '../draw.js';

export const KIND = 'tnt';
const MAX_INSTANCES = 8;
const WORDS = Object.freeze({
  true: { en: 'true', ru: 'истинна' },
  false: { en: 'false', ru: 'ложна' },
  holds: { en: 'holds for', ru: 'верно для' },
  of: { en: 'of', ru: 'из' },
  checked: { en: 'checked for', ru: 'проверено для' },
});

const mode = (p) => (typeof p?.term === 'string' ? 'term' : typeof p?.formula === 'string' ? 'formula' : typeof p?.universal === 'string' ? 'universal' : Array.isArray(p?.formulas) ? 'list' : null);
const hasQuantifier = (f) => /[∀∃]/.test(f);
const rangeText = (r, lang) => (lang === 'ru' ? `чисел от ${r[0]} до ${r[1]}` : `${r[0]} to ${r[1]}`);

function closedFormulaFaults(f, range) {
  try {
    if (T.freeVars(f).length) return [`"${f}" has a free variable`];
    if (hasQuantifier(f)) T.evaluate(f, {}, range);
    else T.evaluate(f);
  } catch (e) { return [`"${f}": ${e.message}`]; }
  return [];
}

export function check(plate) {
  const m = mode(plate);
  if (m === 'term') {
    try { if (!T.isClosedTerm(plate.term)) return ['a term plate holds a closed term (no variables)']; if (T.rewrite(plate.term).length > 6) return ['a term of five operations at most']; } catch (e) { return [e.message]; }
    return [];
  }
  if (m === 'formula') return closedFormulaFaults(plate.formula, plate.range);
  if (m === 'universal') {
    try {
      const rows = T.instances(plate.universal, plate.range);
      if (T.freeVars(plate.universal).length) return ['a universal formula has no free variable'];
      if (rows.length > MAX_INSTANCES) return [`at most ${MAX_INSTANCES} instances`];
    } catch (e) { return [e.message]; }
    return [];
  }
  if (m === 'list') {
    if (plate.formulas.length < 2 || plate.formulas.length > 6) return ['a list has two to six formulas'];
    return plate.formulas.flatMap((f) => closedFormulaFaults(f, plate.range));
  }
  return ['a tnt plate has a term, a formula, a universal formula or a list'];
}

export function steps(plate) {
  const m = mode(plate);
  if (m === 'term') return T.rewrite(plate.term).length;
  if (m === 'formula') return 2;
  if (m === 'universal') return 3;
  return 1;
}

const textOf = (p) => (mode(p) === 'term' ? p.term : mode(p) === 'formula' ? p.formula : mode(p) === 'universal' ? p.universal : null);

export function answer(plate, ask) {
  const m = mode(plate);
  if (ask?.what === 'value' && m === 'term') return T.value(plate.term);
  if (ask?.what === 'symbols' && textOf(plate)) return T.symbols(textOf(plate));
  if (m === 'universal') {
    const rows = T.instances(plate.universal, plate.range);
    if (ask?.what === 'holds') return rows.filter((r) => r.holds).length;
    if (ask?.what === 'instances') return rows.length;
  }
  return null;
}

export function test(plate, ask, value) {
  if ((ask?.what !== 'false' && ask?.what !== 'true') || typeof value !== 'string') return false;
  try {
    if (T.freeVars(value).length) return false;
    return T.evaluate(value, {}, plate.range) === (ask.what === 'true');
  } catch { return false; }
}

export function order(plate, ask, values) {
  if (ask?.what !== 'rewrite' || mode(plate) !== 'term' || !Array.isArray(values)) return null;
  const chain = T.rewrite(plate.term);
  const at = values.map((v) => { try { return chain.indexOf(T.show(T.parseTerm(v))); } catch { return -1; } });
  if (at.some((i) => i < 0) || new Set(at).size !== at.length) return null;
  return values.map((v, i) => [v, at[i]]).sort((x, y) => x[1] - y[1]).map(([v]) => v);
}

const numeralsIn = (text) => (String(text).replace(/\s/g, '').match(/S*0/g) ?? []).map((s) => s.length - 1);

export function facts(plate) {
  const m = mode(plate);
  if (m === 'term') { const chain = T.rewrite(plate.term); return [...chain.flatMap(numeralsIn), T.value(plate.term), chain.length, chain.length - 1, T.symbols(plate.term)]; }
  if (m === 'formula') {
    const node = T.parse(plate.formula); const out = [...numeralsIn(plate.formula), T.symbols(plate.formula)];
    if (node.f === 'eq') out.push(T.value(node.a), T.value(node.b));
    if (node.f === 'not' && node.a.f === 'eq') out.push(T.value(node.a.a), T.value(node.a.b));
    return out;
  }
  if (m === 'universal') {
    const rows = T.instances(plate.universal, plate.range);
    return [...plate.range, rows.length, rows.filter((r) => r.holds).length, ...rows.flatMap((r) => [r.n, r.left, r.right].filter(Number.isInteger)), T.symbols(plate.universal)];
  }
  if (m === 'list') return [plate.formulas.length, ...(plate.range ?? []), ...plate.formulas.flatMap(numeralsIn)];
  return [];
}

// --- drawing --------------------------------------------------------------------------------------------------------

/** A string cut into chunks: numerals (S…0), runs of S before a parenthesis, variables, single symbols. */
const chunksOf = (text) => String(text).replace(/\s/g, '').match(/S*0|S+|[a-e]′*|./gu) ?? [];

/** One string as a row of chunks: numerals boxed, with the number each names under it when `read`. */
function drawRow(m, key, text, x0, y, { size, read, hideValues = false }) {
  let x = x0;
  // a row set larger than the sheet's text is a display: drawn as a title, so the labels keep one size (rule X17)
  const role = size > 14 ? { role: 'title' } : {};
  chunksOf(text).forEach((c, j) => {
    const isNum = /^S*0$/.test(c);
    const w = widthOf(c, size) + (isNum ? 8 : 2);
    if (isNum) {
      m.rect(`${key}.b${j}`, x, y - size - 3, w, size + 9, { ink: 'b', width: 1, fill: 'paper-lit' });
      m.text(`${key}.t${j}`, x + w / 2, y, c, { size, anchor: 'middle', ink: 'b-ink', lang: 'zxx', ...role });
      if (read) m.text(`${key}.v${j}`, x + w / 2, y + 22, hideValues ? '?' : String(c.length - 1), { size: 12, anchor: 'middle', ink: hideValues ? 'accent-ink' : 'ink-3', weight: 700, role: 'note' });
    } else m.text(`${key}.t${j}`, x + w / 2, y, c, { size, anchor: 'middle', ink: 'ink', lang: 'zxx', ...role });
    x += w + 2;
  });
  return x;
}

function drawTerm(plate, { step, compact, lang, hide }) {
  const s = sheet(compact); const m = marks('n');
  const chain = T.rewrite(plate.term); const last = chain.length - 1;
  const size = compact ? 15 : 18; const rh = 58; const x0 = s.pad + 28;
  let y = s.pad + size + 8;
  chain.forEach((row, k) => {
    if (k > 0 && (step < k + 1 || hide?.what === 'rewrite')) return;
    if (k > 0) m.text(`eq${k}`, s.pad + 6, y, '=', { size, ink: 'ink-3', ...(size > 14 ? { role: 'title' } : {}) });
    if (hide?.what === 'value' && k === last && k > 0) m.text(`r${k}.q`, x0, y, '?', { size, ink: 'accent-ink', weight: 700, ...(size > 14 ? { role: 'title' } : {}) });
    else drawRow(m, `r${k}`, row, x0, y, { size, read: step >= 1, hideValues: hide?.what === 'value' && last === 0 });
    y += rh;
  });
  return { w: s.w, h: Math.ceil(y - rh + 30 + s.pad), objects: m.list };
}

function verdictOf(f, range) {
  return T.evaluate(f, {}, hasQuantifier(f) ? range : undefined);
}

function drawFormula(plate, { step, compact, lang }) {
  const s = sheet(compact); const m = marks('f');
  const size = compact ? 15 : 18; let y = s.pad + size + 8;
  drawRow(m, 'r0', plate.formula, s.pad + 4, y, { size, read: step >= 1 });
  y += 58;
  if (step >= 2) {
    const node = T.parse(plate.formula); const eq = node.f === 'eq' ? node : node.f === 'not' && node.a.f === 'eq' ? node.a : null;
    const sides = eq ? `${node.f === 'not' ? '~' : ''}${T.value(eq.a)} = ${T.value(eq.b)}: ` : '';
    const ok = verdictOf(plate.formula, plate.range);
    m.text('v', s.pad + 4, y, `${sides}${say(ok ? WORDS.true : WORDS.false, lang)}`, { size: s.text, ink: ok ? 'accent-ink' : 'ink-2', weight: 700 });
  }
  return { w: s.w, h: Math.ceil(y + 10 + s.pad), objects: m.list };
}

function drawUniversal(plate, { step, compact, lang, hide }) {
  const s = sheet(compact); const m = marks('u');
  const node = T.parse(plate.universal); const rows = T.instances(plate.universal, plate.range);
  const hidden = hide?.what === 'holds';
  const size = compact ? 15 : 18; let y = s.pad + size + 8;
  drawRow(m, 'f', plate.universal, s.pad + 4, y, { size, read: false });
  y += 34;
  const rh = compact ? 46 : 30;
  rows.forEach((r, i) => {
    if (step < 1) return;
    m.text(`n${i}`, s.pad + 4, y, `${node.v} = ${r.n}`, { size: s.note, ink: 'ink-3', weight: 700, role: 'note', lang: 'zxx' });
    m.text(`i${i}`, s.pad + (compact ? 50 : 60), y, r.instance, { size: s.text, ink: 'ink', lang: 'zxx' });
    const vy = compact ? y + 20 : y;
    if (step >= 2 && !hidden && Number.isInteger(r.left)) m.text(`s${i}`, compact ? s.pad + 50 : s.w - s.pad - 40, vy, `${r.left} ${r.left === r.right ? '=' : '≠'} ${r.right}`, { size: s.text, ink: 'ink-2', anchor: compact ? 'start' : 'end', lang: 'zxx' });
    if (step >= 3 && !hidden) m.text(`k${i}`, s.w - s.pad, vy, r.holds ? '✓' : '✗', { size: s.text, anchor: 'end', ink: r.holds ? 'accent-ink' : 'ink-3', weight: 700 });
    y += rh;
  });
  if (step >= 3 && !hidden) {
    y += 6;
    m.text('count', s.pad + 4, y, `${say(WORDS.holds, lang)} ${rows.filter((r) => r.holds).length} ${say(WORDS.of, lang)} ${rows.length}`, { size: s.text, ink: 'accent-ink', weight: 700 });
  }
  return { w: s.w, h: Math.ceil(y + 12 + s.pad), objects: m.list };
}

function drawList(plate, { step, compact, lang, hide }) {
  const s = sheet(compact); const m = marks('l');
  const hidden = hide?.what === 'false' || hide?.what === 'true';
  let y = s.pad + 18; const rh = compact ? 50 : 34;
  plate.formulas.forEach((f, i) => {
    m.text(`f${i}`, s.pad + 4, y, T.show(T.parse(f)), { size: s.text + 1, ink: 'ink', lang: 'zxx' });
    const vy = compact ? y + 22 : y;
    if (step >= 1 && !hidden) {
      const ok = verdictOf(f, plate.range);
      m.text(`v${i}`, s.w - s.pad, vy, say(ok ? WORDS.true : WORDS.false, lang), { size: s.note, anchor: 'end', ink: ok ? 'accent-ink' : 'ink-2', weight: 700, role: 'note' });
    }
    if (i < plate.formulas.length - 1) m.line(`r${i}`, s.pad, vy + 12, s.w - s.pad, vy + 12, { ink: 'rule-soft', width: 0.75 });
    y += rh;
  });
  if (plate.range && plate.formulas.some(hasQuantifier)) {
    m.text('range', s.pad + 4, y, `∀, ∃: ${say(WORDS.checked, lang)} ${rangeText(plate.range, lang)}`, { size: s.note, ink: 'ink-3', role: 'note' });
    y += 8;
  }
  return { w: s.w, h: Math.ceil(y + s.pad), objects: m.list };
}

export function draw(plate, { step = steps(plate), compact = false, lang = 'en', hide = null } = {}) {
  const md = mode(plate);
  if (md === 'term') return drawTerm(plate, { step, compact, lang, hide });
  if (md === 'formula') return drawFormula(plate, { step, compact, lang, hide });
  if (md === 'universal') return drawUniversal(plate, { step, compact, lang, hide });
  return drawList(plate, { step, compact, lang, hide });
}
