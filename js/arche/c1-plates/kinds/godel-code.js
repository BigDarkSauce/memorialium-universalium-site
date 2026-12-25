/**
 * Plate kind "godel-code": Gödel numbering, computed exactly with js/core/geb/godel.js (BigInt).
 * Three plates, told apart by what they carry:
 *   encode  { symbols: ['0', '=', '0'], codes: { 0: 6, '=': 5 } | 'tnt' }   symbols, their codes, each prime to its
 *           code, the product, and the product factored back. step 0..4
 *   decode  { number: '200758057500', codes: 'tnt' }   the number, each prime divided out in turn (one row a prime),
 *           the exponents, the symbols they spell. step 0..primes + 2
 *   ascii   { text: 'foxy' }   letters, their three-digit codes, the codes joined. step 0..2
 * 'tnt' is our own code table (godel.TNT_CODES), not any book's.
 *
 * asks (value):  { what: 'number' }            the number of the plate's formula
 *                { what: 'exponent', prime }   the exponent of a prime in the plate's number
 *                { what: 'length' }            how many symbols (ascii: how many digits)
 * asks (pick):   { what: 'no-sequence' }       the option (a number above 1) that skips a prime, so codes no sequence
 * asks (order):  { what: 'decode' }            what is left of the number after each prime is divided out, in order
 */
import { godel } from '../../../core/geb/index.js';
import { marks, sheet, say } from '../draw.js';

export const KIND = 'godel-code';
const SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹';
const sup = (n) => String(n).replace(/\d/g, (d) => SUP[d]);
const list = (v) => (Array.isArray(v) ? v : []);

/** A whole number as the page writes it: 808,500 in English, 808 500 in Russian. */
export function fmt(n, lang = 'en') {
  return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, lang === 'ru' ? ' ' : ',');
}

const modeOf = (p) => (Array.isArray(p.symbols) ? 'encode' : typeof p.number === 'string' ? 'decode' : typeof p.text === 'string' ? 'ascii' : null);
const codesOf = (p) => (p.codes === 'tnt' ? godel.TNT_CODES : p.codes ?? {});

function numberOf(p) {
  const mode = modeOf(p);
  if (mode === 'encode') return godel.encode(p.symbols, codesOf(p));
  if (mode === 'decode') return BigInt(p.number);
  return null;
}
const toNum = (b) => (typeof b === 'bigint' && b <= BigInt(Number.MAX_SAFE_INTEGER) ? Number(b) : null);

/** What is left after each prime is divided out: [q1, q2, ..., 1]. */
function quotients(n) {
  const ps = godel.primes(godel.exponents(n).length); let q = n;
  return godel.exponents(n).map((e, i) => { q /= BigInt(ps[i]) ** BigInt(e); return q; });
}

export function check(plate) {
  const mode = modeOf(plate);
  if (!mode) return ['a plate carries symbols (to encode), a number (to decode) or a text (in ASCII)'];
  try {
    if (mode === 'encode') {
      if (!plate.symbols.length || plate.symbols.length > 8) return ['a formula has one to eight symbols'];
      if (!(plate.codes === 'tnt' || (plate.codes && typeof plate.codes === 'object'))) return ['codes are a table or "tnt"'];
      godel.encode(plate.symbols, codesOf(plate));
    } else if (mode === 'decode') {
      if (!/^\d+$/.test(plate.number)) return ['the number is written in digits'];
      const n = BigInt(plate.number);
      if (godel.exponents(n).length > 8) return ['a number of eight symbols at most'];
      godel.decode(n, codesOf(plate));
    } else if (!plate.text.length || plate.text.length > 8 || [...plate.text].some((c) => c.charCodeAt(0) > 127)) return ['an ASCII text of one to eight letters'];
  } catch (e) { return [String(e.message)]; }
  return [];
}

export function steps(plate) {
  const mode = modeOf(plate);
  if (mode === 'encode') return 4;
  if (mode === 'decode') return godel.exponents(BigInt(plate.number)).length + 2;
  return 2;
}

function exponentOf(n, prime) {
  const ps = godel.primes(godel.exponents(n).length);
  const i = ps.indexOf(prime);
  return i < 0 ? null : godel.exponents(n)[i];
}

export function answer(plate, ask) {
  const mode = modeOf(plate);
  if (ask?.what === 'length') return mode === 'ascii' ? godel.ascii(plate.text).length : mode === 'encode' ? plate.symbols.length : godel.exponents(numberOf(plate)).length;
  if (mode === 'ascii') return null;
  if (ask?.what === 'number') return toNum(numberOf(plate));
  if (ask?.what === 'exponent') return Number.isInteger(ask.prime) ? exponentOf(numberOf(plate), ask.prime) : null;
  return null;
}

export function test(plate, ask, value) {
  if (ask?.what !== 'no-sequence' || !Number.isInteger(value) || value < 2) return false;
  try { godel.exponents(BigInt(value)); return false; } catch (e) { return /gap/.test(String(e.message)); }
}

export function order(plate, ask, values) {
  if (ask?.what !== 'decode' || modeOf(plate) === 'ascii') return null;
  const chain = quotients(numberOf(plate)).map(toNum);
  const at = values.map((v) => chain.indexOf(v));
  if (at.some((i) => i < 0) || new Set(at).size !== at.length) return null;
  return values.map((v, k) => [at[k], v]).sort((a, b) => a[0] - b[0]).map(([, v]) => v);
}

export function facts(plate) {
  const mode = modeOf(plate);
  if (mode === 'ascii') {
    const codes = [...plate.text].map((c) => c.charCodeAt(0));
    return [...codes, Number(godel.ascii(plate.text)), godel.ascii(plate.text).length, plate.text.length, 3];
  }
  const n = numberOf(plate); const ex = godel.exponents(n); const ps = godel.primes(ex.length);
  return [toNum(n), String(n).length, ex.length, ...ex, ...ps, ...ps.map((p, i) => p ** ex[i]), ...quotients(n).map(toNum)].filter((x) => x !== null);
}

// --- drawing --------------------------------------------------------------------------------------------------------
const W = {
  symbol: { en: 'symbol', ru: 'символ' }, code: { en: 'code', ru: 'код' }, power: { en: 'prime to the power of the code', ru: 'простое в степени кода' },
  back: { en: 'factored back, the exponents spell:', ru: 'разложим обратно, показатели дают:' },
  divide: { en: 'divide out each prime in turn', ru: 'делим на каждое простое по очереди' },
  exps: { en: 'exponents, so codes', ru: 'показатели, то есть коды' }, spell: { en: 'the formula', ru: 'формула' },
  letter: { en: 'letter', ru: 'буква' }, three: { en: 'its code, three digits', ru: 'её код, три цифры' }, joined: { en: 'joined', ru: 'вместе' },
};

function row(m, s, key, cells, y, { head, x0, colW, fill = 'paper-lit', ink = 'ink' }) {
  m.text(`h${key}`, s.pad, y + 12, head, { size: s.note, ink: 'ink-3', role: 'note' });
  cells.forEach((c, i) => {
    m.rect(`${key}${i}`, x0 + i * colW, y + 18, colW - 8, 30, { ink: 'ink-3', fill, width: 1 });
    m.text(`${key}t${i}`, x0 + i * colW + (colW - 8) / 2, y + 39, c, { size: s.text, anchor: 'middle', ink, lang: 'zxx' });
  });
  return y + 58;
}

function drawEncode(plate, m, s, step, hide, lang) {
  const codes = codesOf(plate); const ps = godel.primes(plate.symbols.length);
  const colW = Math.min(96, (s.w - 2 * s.pad) / plate.symbols.length); const x0 = s.pad;
  let y = s.pad;
  y = row(m, s, 's', plate.symbols, y, { head: say(W.symbol, lang), x0, colW });
  if (step >= 1) y = row(m, s, 'c', plate.symbols.map((x) => String(codes[x])), y, { head: say(W.code, lang), x0, colW, fill: 'c-wash' });
  if (step >= 2) y = row(m, s, 'p', plate.symbols.map((x, i) => `${ps[i]}${sup(codes[x])}`), y, { head: say(W.power, lang), x0, colW, fill: 'b-wash' });
  if (step >= 3) {
    const n = numberOf(plate); const away = hide?.what === 'number';
    m.text('eq', x0, y + 24, `= ${away ? '?' : fmt(n, lang)}`, { size: 18, ink: away ? 'accent-ink' : 'ink', weight: 700, role: 'title', lang: 'zxx' });
    y += 40;
    if (step >= 4 && !away) {
      m.text('bk', x0, y + 12, say(W.back, lang), { size: s.note, ink: 'ink-3', role: 'note' });
      m.text('bx', x0, y + 34, `${godel.exponents(n).join(', ')} → ${godel.decode(n, codes).join(' ')}`, { size: s.text, ink: 'a-ink', lang: 'zxx' });
      y += 44;
    }
  }
  return y;
}

function drawDecode(plate, m, s, step, hide, lang) {
  const n = numberOf(plate); const ex = godel.exponents(n); const ps = godel.primes(ex.length); const qs = quotients(n);
  const away = hide?.what === 'exponent' || hide?.what === 'decode';
  if (away) step = 0;
  let y = s.pad;
  m.text('n', s.pad, y + 22, fmt(n, lang), { size: 18, ink: 'ink', weight: 700, role: 'title', lang: 'zxx' });
  y += 34;
  if (away) { m.text('q', s.pad, y + 20, '?', { size: 18, ink: 'accent-ink', weight: 700, role: 'title' }); return y + 30; }
  if (step >= 1) { m.text('dv', s.pad, y + 12, say(W.divide, lang), { size: s.note, ink: 'ink-3', role: 'note' }); y += 18; }
  for (let i = 0; i < Math.min(step, ex.length); i += 1) {
    m.text(`d${i}`, s.pad + 8, y + 16, `÷ ${ps[i]}${sup(ex[i])} → ${fmt(qs[i], lang)}`, { size: s.text, ink: 'ink', lang: 'zxx' });
    y += 22;
  }
  const colW = Math.min(90, (s.w - 2 * s.pad) / ex.length);
  if (step >= ex.length + 1) y = row(m, s, 'e', ex.map(String), y + 4, { head: say(W.exps, lang), x0: s.pad, colW, fill: 'c-wash' });
  if (step >= ex.length + 2) y = row(m, s, 'f', godel.decode(n, codesOf(plate)), y, { head: say(W.spell, lang), x0: s.pad, colW, ink: 'a-ink' });
  return y;
}

function drawAscii(plate, m, s, step, lang) {
  const chars = [...plate.text]; const colW = Math.min(90, (s.w - 2 * s.pad) / chars.length);
  let y = s.pad;
  y = row(m, s, 's', chars, y, { head: say(W.letter, lang), x0: s.pad, colW });
  if (step >= 1) y = row(m, s, 'c', chars.map((c) => String(c.charCodeAt(0)).padStart(3, '0')), y, { head: say(W.three, lang), x0: s.pad, colW, fill: 'c-wash' });
  if (step >= 2) {
    m.text('jh', s.pad, y + 12, say(W.joined, lang), { size: s.note, ink: 'ink-3', role: 'note' });
    m.text('j', s.pad, y + 38, godel.ascii(plate.text), { size: 18, ink: 'ink', weight: 700, role: 'title', lang: 'zxx' });
    y += 48;
  }
  return y;
}

export function draw(plate, { step = steps(plate), compact = false, hide = null, lang = 'en' }) {
  const s = sheet(compact); const m = marks('g');
  const mode = modeOf(plate);
  const y = mode === 'encode' ? drawEncode(plate, m, s, step, hide, lang) : mode === 'decode' ? drawDecode(plate, m, s, step, hide, lang) : drawAscii(plate, m, s, step, lang);
  return { w: s.w, h: Math.ceil(y + s.pad), objects: list(m.list) };
}

