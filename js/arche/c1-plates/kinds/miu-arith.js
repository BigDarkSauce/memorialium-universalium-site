/**
 * Plate kind "miu-arith": an MIU derivation read as arithmetic. Each string stands beside its number (M, I, U become the
 * digits 3, 1, 0: js/core/geb/miu.js toNumber), and between two rows the rule that made the lower string is written as
 * the arithmetic step that makes the lower number (miu.arithStep), with its parts computed. Both columns are computed
 * independently and must agree: the mapping is an isomorphism of the two systems.
 * plate: { chain: ['MI', 1, 'MIU', ...] }     step: how many steps are shown (0 = the first row alone)
 *
 * asks (value):  { what: 'number', string }   the number of any MIU string (up to 15 letters)
 *                { what: 'step', index }      the number at row `index` (0 first), made by the rule above it
 * asks (pick):   { what: 'times-ten' }        the option whose rule number multiplies every number it applies to by 10
 * asks (order):  { what: 'chain' }            numbers in the one order in which each is made from the last by a rule
 */
import { miu } from '../../../core/geb/index.js';
import { marks, sheet, widthOf, ring, wrap } from '../draw.js';

export const KIND = 'miu-arith';
const MAX_LEN = 15; // numbers stay exact as JavaScript numbers
const SUP = { 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' };
const pow = (k) => (k === 0 ? '' : k === 1 ? '·10' : `·10${String(k).split('').map((d) => SUP[d]).join('')}`);
const term = ([c, k]) => `${c}${pow(k)}`;
const value = (terms) => terms.reduce((sum, [c, k]) => sum + c * 10 ** k, 0);

const stringsOf = (plate) => plate.chain.filter((_, i) => i % 2 === 0);
const rulesOf = (plate) => plate.chain.filter((_, i) => i % 2 === 1);
const numberOf = (s) => (/^M[IU]*$/.test(String(s)) && s.length <= MAX_LEN ? Number(miu.toNumber(s)) : null);

/** The arithmetic of one step: the parts of the old number on the left, the new number's parts on the right. */
function sumOf(from, rule, to) {
  const step = miu.apply(from, rule).find((x) => x.result === to);
  if (!step) return null;
  const n = Number(miu.toNumber(from)); const len = from.length;
  if (rule === 1) return { left: [[n, 0]], right: [[n, 1]], text: `${n} × 10 = ${n * 10}` };
  if (rule === 2) {
    const m = len - 1; const k = n % 10 ** m;
    return { left: [[n, 0]], right: [[n, m], [k, 0]], text: `${n} × ${10 ** m} + ${k} = ${n * 10 ** m + k}` };
  }
  const m = len - step.at - (rule === 3 ? 3 : 2); const a = Math.floor(n / 10 ** (m + (rule === 3 ? 3 : 2))); const r = n % 10 ** m;
  const left = rule === 3 ? [[a, m + 3], [111, m], [r, 0]] : [[a, m + 2], [r, 0]];
  const right = rule === 3 ? [[a, m + 1], [r, 0]] : [[a, m], [r, 0]];
  return { left, right, text: `${left.map(term).join(' + ')} ↦ ${right.map(term).join(' + ')}` };
}

/** The value a step's arithmetic gives (its right side). */
export const evaluate = (sum) => value(sum.right);

/** Rows: { string, number, rule, sum } (the first row has no rule). */
export function rowsOf(plate) {
  const ss = stringsOf(plate); const rs = rulesOf(plate);
  return ss.map((s, i) => ({ string: s, number: numberOf(s), rule: i ? rs[i - 1] : null, sum: i ? sumOf(ss[i - 1], rs[i - 1], s) : null }));
}

export function check(plate) {
  if (!Array.isArray(plate.chain) || plate.chain.length < 3 || plate.chain.length % 2 === 0) return ['a chain is a string, then rule and string pairs'];
  if (stringsOf(plate).some((s) => numberOf(s) === null)) return [`every string is an MIU string of at most ${MAX_LEN} letters`];
  const r = miu.checkChain(plate.chain);
  if (!r.ok) return [`step ${r.step} (${r.from} by rule ${r.rule} to ${r.to}) does not follow`];
  const rows = rowsOf(plate);
  for (let i = 1; i < rows.length; i += 1) {
    if (value(rows[i].sum.left) !== rows[i - 1].number || evaluate(rows[i].sum) !== rows[i].number) return [`step ${i}: the arithmetic does not give the number of ${rows[i].string}`];
  }
  return [];
}

export const steps = (plate) => rulesOf(plate).length;

export function answer(plate, ask) {
  if (ask?.what === 'number') return numberOf(ask.string);
  if (ask?.what === 'step') { const r = rowsOf(plate)[ask.index]; return Number.isInteger(ask.index) && ask.index >= 1 && r ? r.number : null; }
  return null;
}

/** A rule is "times ten" when, on every string up to four steps from MI where it applies, it multiplies the number by 10. */
export function test(plate, ask, value_) {
  if (ask?.what !== 'times-ten' || !miu.RULES.includes(value_)) return false;
  let applied = 0;
  for (const s of miu.layers(miu.AXIOM, 5).flat()) for (const st of miu.apply(s, value_)) {
    applied += 1;
    if (miu.arithStep(miu.toNumber(s), st) !== miu.toNumber(s) * 10n) return false;
  }
  return applied > 0;
}

/** The one order of the numbers in which each is made from the one before by a rule; null if none or many. */
export function order(plate, ask, values) {
  if (ask?.what !== 'chain' || values.length > 8 || !values.every((v) => Number.isInteger(v) && /^3[10]*$/.test(String(v)))) return null;
  const follows = (a, b) => miu.successors(miu.fromNumber(BigInt(a))).some((s) => Number(miu.toNumber(s.result)) === b);
  const found = [];
  const walk = (path, rest) => {
    if (found.length > 1) return;
    if (!rest.length) { found.push(path); return; }
    rest.forEach((v, i) => { if (!path.length || follows(path.at(-1), v)) walk([...path, v], [...rest.slice(0, i), ...rest.slice(i + 1)]); });
  };
  walk([], values);
  return found.length === 1 ? found[0] : null;
}

export function facts(plate) {
  const out = [3, 1, 0, 10, 111, ...miu.RULES, rulesOf(plate).length];
  for (const r of rowsOf(plate)) {
    out.push(r.number, r.string.length, miu.countI(r.string));
    if (r.sum) for (const [c, k] of [...r.sum.left, ...r.sum.right]) out.push(c, k, 10 ** k);
  }
  return out;
}

const WORDS = { en: { string: 'string', number: 'number' }, ru: { string: 'строка', number: 'число' } };

export function draw(plate, { step = steps(plate), compact = false, hide = null, lang = 'en' }) {
  const s = sheet(compact); const m = marks('a'); const w = WORDS[lang] ?? WORDS.en;
  const rows = rowsOf(plate);
  if (hide?.what === 'chain') step = 0;
  const size = 13; const boxH = 24; const rowH = boxH + 8; const sumH = s.note + 14;
  const sx = s.pad + 30;
  const sw = Math.max(...rows.map((r) => widthOf(r.string, size, true))) + 18;
  const nx = sx + sw + 34;
  const nw = Math.max(...rows.map((r) => widthOf(String(r.number), size, true))) + 18;
  let y = s.pad + s.note;
  m.text('key', s.pad, y, 'M → 3    I → 1    U → 0', { size: s.note, ink: 'ink-2', weight: 700, role: 'note', lang: 'zxx' });
  y += s.note + 12;
  m.text('hs', sx, y, w.string, { size: s.note, ink: 'ink-3', role: 'note' });
  m.text('hn', nx, y, w.number, { size: s.note, ink: 'ink-3', role: 'note' });
  y += 10 + boxH / 2;
  const away = hide?.what === 'step' ? hide.index : null;
  rows.forEach((r, i) => {
    const shown = i <= step; const asked = i === away;
    if (i > 0) {
      const top = y - rowH / 2 - sumH + 4; const cy = top + sumH / 2;
      m.line(`c${i}a`, s.pad + 12, y - rowH - sumH + boxH / 2 + 2, s.pad + 12, cy - 9, { ink: shown ? 'ink-3' : 'rule-soft', width: 1.1 });
      m.line(`c${i}b`, s.pad + 12, cy + 9, s.pad + 12, y - boxH / 2 - 2, { ink: shown ? 'ink-3' : 'rule-soft', width: 1.1 });
      m.path(`rc${i}`, ring(s.pad + 12, cy, 8), { ink: shown ? 'ink-3' : 'rule-soft', width: 1 });
      if (shown) m.text(`rn${i}`, s.pad + 12, cy + 4, r.rule, { size: s.note, anchor: 'middle', ink: 'ink', weight: 700, role: 'note' });
      if (shown && hide?.what !== 'times-ten') {
        const text = asked ? '?' : r.sum.text;
        const room = Math.floor((s.w - sx - s.pad) / (s.note * 0.56));
        const lines = [...String(text)].length <= room ? [text] : wrap(text.replace(' ↦ ', ' ↦\u00a0').replace(' = ', ' =\u00a0'), room).map((t) => t.replace(/\u00a0/g, ' '));
        lines.slice(0, 2).forEach((t, k) => m.text(`sum${i}.${k}`, sx, cy + 4 + (k - (lines.length > 1 ? 0.5 : 0)) * (s.note + 2), t, { size: s.note, ink: asked ? 'accent-ink' : 'ink-2', role: 'note', lang: 'zxx' }));
      }
    }
    const hidN = asked || (hide?.what === 'number' && hide.string === r.string);
    m.rect(`b${i}`, sx, y - boxH / 2, sw, boxH, { ink: shown ? 'ink' : 'rule-soft', fill: shown ? 'paper-lit' : 'paper' });
    if (shown) m.text(`s${i}`, sx + 9, y + 5, asked ? '?' : r.string, { size, ink: asked ? 'accent-ink' : 'ink', lang: 'zxx' });
    if (shown) m.text(`ar${i}`, sx + sw + 17, y + 5, '↦', { size, anchor: 'middle', ink: 'ink-3' });
    m.rect(`nb${i}`, nx, y - boxH / 2, nw, boxH, { ink: shown ? 'b-ink' : 'rule-soft', fill: shown ? 'b-wash' : 'paper' });
    if (shown) m.text(`n${i}`, nx + 9, y + 5, hidN ? '?' : r.number, { size, ink: hidN ? 'accent-ink' : 'ink', lang: 'zxx' });
    y += rowH + (i < rows.length - 1 ? sumH : 0);
  });
  return { w: s.w, h: Math.ceil(y - rowH + boxH / 2 + s.pad + 4), objects: m.list };
}
