/**
 * Shared by the plate kinds of the Conscious Mind, Resonant Brain lessons (book `cmrb`; docs/rebuild/lesson3/00-DESIGN.md,
 * "Lessons of a later book"). Not a kind itself. A cmrb kind computes, from js/core/cmrb, a VIEW of its plate at a step:
 *
 *   view = { lines: [{ id, text }],                       formal lines (equations, a law), drawn as lang "zxx"
 *            bars: [{ id, label: { en, ru } | string, value, shown, tone?, hi?, sep? }],
 *                                                         columns of computed values; shown is the printed value or "?"
 *            min?, max, ceiling?: { value, label },        the scale; a ceiling drawn as a dashed line (the bound B)
 *            caption?: { en, ru } | string,                one sentence under the columns (our model, the parameters)
 *            cue: string, focus?: bar id }                 a short computed cue (the map's pictures); the bar a step asks about
 *
 * The same view is drawn twice: as a flat plate here (drawView, mu-fig/1 marks) and as a set of the lesson room by
 * js/lesson3/kinds/cmrb-view.js (mercury in glass jars, water in cisterns, sand in piles). So the plate, the set, the facts a
 * card may state and the keys the room checks all come from one computation. Numbers are printed half up (round.js fmt).
 *
 *   num(x, d) -> printed value (true minus sign)    roundings(xs) -> each value and its half-up roundings to 0..3 decimals
 *   drawView(view, { compact, lang }) -> { w, h, objects }
 */
import { fmt, halfUp } from '../../../core/cmrb/round.js';
import { marks, sheet, wrap, say, widthOf } from '../draw.js';

export const num = (x, d = 3) => fmt(x, d).replace('-', '−');

const SUB = Object.freeze({ 0: '₀', 1: '₁', 2: '₂', 3: '₃', 4: '₄', 5: '₅', 6: '₆', 7: '₇', 8: '₈', 9: '₉', a: 'ₐ', e: 'ₑ', h: 'ₕ', i: 'ᵢ', j: 'ⱼ', k: 'ₖ', l: 'ₗ', m: 'ₘ', n: 'ₙ', o: 'ₒ', p: 'ₚ', r: 'ᵣ', s: 'ₛ', t: 'ₜ', u: 'ᵤ', v: 'ᵥ', x: 'ₓ', '≠': '≠', '+': '₊', '−': '₋', '-': '₋', '=': '₌', '(': '₍', ')': '₎' });
const sub = (t) => [...t].map((c) => SUB[c] ?? c).join('');
/** A formal line as it is printed: x_i → xᵢ, Σ_{k≠i} → Σₖ≠ᵢ (a letter with no subscript form stays as it is, without "_"). */
export const pretty = (text) => String(text).replace(/_\{([^}]*)\}/g, (_, g) => sub(g)).replace(/_([0-9A-Za-z]{1,2})(?![0-9A-Za-z])/g, (_, g) => sub(g));

/** Every value and its half-up roundings to 0, 1, 2 and 3 decimals: the numbers a card may state about a plate. */
export function roundings(xs) {
  const out = [];
  for (const x of xs) if (typeof x === 'number' && Number.isFinite(x)) { out.push(x); for (const d of [0, 1, 2, 3]) out.push(halfUp(x, d)); }
  return [...new Set(out)];
}

/** Every number a view prints (its bars' values and the numbers inside its lines and labels). */
export function viewNumbers(view) {
  const out = [];
  for (const b of view.bars ?? []) if (Number.isFinite(b.value)) out.push(b.value);
  if (view.ceiling) out.push(view.ceiling.value);
  const texts = [...(view.lines ?? []).map((l) => l.text), ...(view.bars ?? []).map((b) => b.shown)];
  for (const t of texts) for (const m of String(t ?? '').replace(/−/g, '-').match(/-?\d+(?:\.\d+)?/g) ?? []) out.push(Number(m));
  return out;
}

const TONE_INK = Object.freeze({ gold: 'b', glass: 'c', water: 'c', mercury: 'd', sand: 'a', ember: 'e', ice: 'c', iron: 'd' });
const inkOf = (b) => (b.hi ? 'accent' : TONE_INK[b.tone] ?? 'b');

/** The flat plate of a view: formal lines on top, then the columns with their values and names, then the caption. */
export function drawView(view, { compact = false, lang = 'en' } = {}) {
  const s = sheet(compact); const m = marks('v');
  const left = s.pad; const right = s.w - s.pad;
  let y = s.pad + 4;
  const maxChars = Math.floor((right - left) / (s.text * 0.6));
  for (const l of view.lines ?? []) {
    for (const [j, row] of wrapFormal(l.text, maxChars).entries()) {
      m.text(`l.${l.id}.${j}`, left, y + s.text, row, { size: s.text, ink: row.includes('?') ? 'accent-ink' : 'ink', lang: 'zxx' });
      y += s.text * 1.55;
    }
  }
  const bars = view.bars ?? [];
  if (bars.length) {
    y += 14;
    const lo = Math.min(0, view.min ?? 0, ...bars.map((b) => (Number.isFinite(b.value) ? b.value : 0)));
    const hi = Math.max(view.max ?? 1, view.ceiling?.value ?? 0, ...bars.map((b) => (Number.isFinite(b.value) ? b.value : 0)));
    const H = compact ? 130 : 160; const top = y + s.note + 8; const zero = top + (H * hi) / (hi - lo || 1);
    const yOf = (v) => top + (H * (hi - v)) / (hi - lo || 1);
    const seps = bars.filter((b) => b.sep).length; const slot = (right - left) / (bars.length + seps * 0.5);
    const bw = Math.min(compact ? 30 : 44, slot * 0.56);
    const chars = Math.max(4, Math.floor(slot / (s.note * 0.6)));
    let x = left;
    let labelRows = 1;
    bars.forEach((b, i) => {
      if (b.sep) x += slot * 0.5;
      const cx = x + slot / 2; x += slot;
      const v = Number.isFinite(b.value) && b.shown !== '?' ? b.value : null;
      const ink = inkOf(b);
      if (v === null) m.rect(`b${i}`, cx - bw / 2, yOf(hi * 0.5), bw, zero - yOf(hi * 0.5), { ink: 'rule-soft', dash: '4 3' });
      else if (Math.abs(v) > 1e-12) {
        const a = Math.min(yOf(v), zero); const h = Math.abs(zero - yOf(v));
        m.rect(`b${i}`, cx - bw / 2, a, bw, Math.max(1, h), { ink, fill: `${ink === 'accent' ? 'accent' : ink}-wash` });
      }
      const vy = v !== null && v < 0 ? yOf(v) + s.note + 4 : (v === null ? yOf(hi * 0.5) : yOf(v)) - 6;
      m.text(`n${i}`, cx, vy, b.shown, { size: s.note, anchor: 'middle', ink: b.shown === '?' ? 'accent-ink' : `${ink === 'accent' ? 'accent' : ink}-ink`, weight: 700, role: 'note', lang: 'zxx' });
      const rows = wrap(say(b.label, lang), chars);
      labelRows = Math.max(labelRows, rows.length);
      const ly = zero + (lo < 0 ? H * 0 : 0) + s.note + 8 + (lo < 0 ? (H * -lo) / (hi - lo) : 0);
      rows.forEach((row, j) => m.text(`t${i}.${j}`, cx, ly + j * (s.note + 3), row, { size: s.note, anchor: 'middle', ink: 'ink-2', role: 'note' }));
    });
    m.line('zero', left, zero, right, zero, { ink: 'ink-3', width: 1 });
    if (view.ceiling) {
      const cy = yOf(view.ceiling.value);
      m.line('ceil', left, cy, right - widthOf(say(view.ceiling.label, lang), s.note) - 8, cy, { ink: 'ink-3', width: 1, dash: '5 4' });
      m.text('ceilt', right, cy + 4, say(view.ceiling.label, lang), { size: s.note, anchor: 'end', ink: 'ink-3', role: 'note' });
    }
    y = zero + (lo < 0 ? (H * -lo) / (hi - lo) : 0) + s.note + 8 + labelRows * (s.note + 3);
  }
  if (view.caption) {
    y += 10;
    for (const [j, row] of wrap(say(view.caption, lang), Math.floor((right - left) / (s.note * 0.56))).entries()) { m.text(`c${j}`, left, y + s.note, row, { size: s.note, ink: 'ink-3', role: 'note' }); y += s.note * 1.4; }
  }
  return { w: s.w, h: Math.ceil(y + s.pad), objects: m.list };
}

/** A formal line cut at spaces so no row is wider than the sheet (equations keep their own spacing). */
function wrapFormal(text, chars) {
  const t = String(text);
  if ([...t].length <= chars) return [t];
  const rows = []; let line = '';
  for (const w of t.split(' ')) {
    if (line && [...line].length + 1 + [...w].length > chars) { rows.push(line); line = `  ${w}`; } else line = line ? `${line} ${w}` : w;
  }
  if (line) rows.push(line);
  return rows;
}

/**
 * A whole cmrb kind from its computation (every export a C1 kind has, plus `view` and `askBar` for the room's set):
 *   spec: { KIND, check(plate), steps(plate), view(plate, { step, lang, hide }), answer(plate, ask), askBar?(plate, ask),
 *           test?(plate, ask, value), order?(plate, ask, values), extra?(plate) -> more numbers a card may state }
 * While an act waits, the bar it asks about prints "?" and is drawn empty (the kind's view may hide more).
 */
export function makeKind(spec) {
  const askBar = spec.askBar ?? (() => null);
  const view = (plate, { step = spec.steps(plate), lang = 'en', hide = null } = {}) => {
    const raw = spec.view(plate, { step, lang, hide });
    const v = { ...raw, lines: (raw.lines ?? []).map((l, k) => (typeof l === 'string' ? { id: `L${k}`, text: pretty(l) } : { ...l, text: pretty(l.text) })) };
    const away = hide ? askBar(plate, hide) : null;
    if (!away) return v;
    return { ...v, bars: (v.bars ?? []).map((b) => (b.id === away ? { ...b, shown: '?', value: NaN, hi: true } : b)), cue: v.cueHidden ?? `${v.cue ?? ''} · asked: ?` };
  };
  const facts = (plate) => {
    const xs = [];
    for (let st = 0; st <= spec.steps(plate); st += 1) xs.push(...viewNumbers(view(plate, { step: st })));
    xs.push(...(spec.extra?.(plate) ?? []));
    return roundings(xs);
  };
  return Object.freeze({
    KIND: spec.KIND, check: spec.check, steps: spec.steps, view, askBar, facts,
    answer: (plate, ask) => { try { const v = spec.answer(plate, ask); return typeof v === 'number' && Number.isFinite(v) ? v : null; } catch { return null; } },
    test: (plate, ask, value) => { try { return Boolean(spec.test?.(plate, ask, value)); } catch { return false; } },
    order: (plate, ask, values) => { try { return spec.order?.(plate, ask, values) ?? null; } catch { return null; } },
    draw: (plate, { step = spec.steps(plate), compact = false, lang = 'en', hide = null } = {}) => drawView(view(plate, { step, lang, hide }), { compact, lang }),
  });
}

/** Plate checks every cmrb kind shares: finite numbers in a range, lists of them. */
export const isNum = (v, lo = -Infinity, hi = Infinity) => typeof v === 'number' && Number.isFinite(v) && v >= lo && v <= hi;
export const isNums = (v, lo, hi, n = 1, m = 12) => Array.isArray(v) && v.length >= n && v.length <= m && v.every((x) => isNum(x, lo, hi));
export const pos = (v) => isNum(v, 1e-9, 1e6);
