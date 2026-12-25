/**
 * Plate kind "quine": self-reference, computed by js/core/geb/quine.js. Two plates, told apart by what they carry:
 *   build  { said: { en, ru } }   Quine's construction, one stage a step: what is said (0); turned onto its own quotation
 *          (1); that quoted (2); the quotation preceding it (3); the check that the sentence speaks of itself (4).
 *   truth  { sentences: [{ id, of, value, say: { en, ru } }] }   sentences that say "sentence `of` is `value`", then
 *          every assignment of true and false, one row a step, each marked: it holds or it breaks.
 *
 * asks (value):  { what: 'consistent' }   how many assignments hold (the liar: none)
 *                { what: 'rows' }         how many assignments there are
 * asks (pick):   { what: 'self' }         the option (an English sentence) that describes itself
 * asks (order):  { what: 'build' }        the stages of the construction (English), in the order they are made
 */
import { quine } from '../../../core/geb/index.js';
import { marks, sheet, wrap, ring, head, say } from '../draw.js';

export const KIND = 'quine';
const list = (v) => (Array.isArray(v) ? v : []);
const modeOf = (p) => (p.said !== undefined ? 'build' : Array.isArray(p.sentences) ? 'truth' : null);
const stagesOf = (p, lang = 'en') => quine.construction(say(p.said, lang), lang);

export function check(plate) {
  const mode = modeOf(plate);
  if (!mode) return ['a plate carries what is said (to build a self-describing sentence) or sentences (to weigh their truth)'];
  if (mode === 'build') {
    const out = [];
    for (const lang of ['en', 'ru']) if (typeof plate.said?.[lang] !== 'string' || !plate.said[lang].trim()) out.push(`what is said has no ${lang} words`);
    if (!out.length) for (const lang of ['en', 'ru']) if (!quine.describesItself(stagesOf(plate, lang)[3], lang)) out.push(`the ${lang} sentence does not describe itself`);
    return out;
  }
  const out = [];
  if (!plate.sentences.length || plate.sentences.length > 3) out.push('one to three sentences');
  if (new Set(plate.sentences.map((s) => s.id)).size !== plate.sentences.length) out.push('each sentence has an id of its own');
  for (const s of plate.sentences) {
    if (typeof s.value !== 'boolean') out.push(`sentence ${s.id} says true or false`);
    for (const lang of ['en', 'ru']) if (typeof s.say?.[lang] !== 'string' || !s.say[lang].trim()) out.push(`sentence ${s.id} has no ${lang} words`);
  }
  try { quine.rows(plate.sentences); } catch (e) { out.push(String(e.message)); }
  return out;
}

export const steps = (plate) => (modeOf(plate) === 'build' ? 4 : 2 ** plate.sentences.length);

export function answer(plate, ask) {
  if (modeOf(plate) !== 'truth') return null;
  if (ask?.what === 'consistent') return quine.consistent(plate.sentences).length;
  if (ask?.what === 'rows') return quine.rows(plate.sentences).length;
  return null;
}

export const test = (plate, ask, value) => ask?.what === 'self' && typeof value === 'string' && quine.describesItself(value, 'en');

export function order(plate, ask, values) {
  if (ask?.what !== 'build' || modeOf(plate) !== 'build') return null;
  const st = stagesOf(plate, 'en');
  const at = values.map((v) => st.indexOf(v));
  if (at.some((i) => i < 0) || new Set(at).size !== at.length) return null;
  return values.map((v, k) => [at[k], v]).sort((a, b) => a[0] - b[0]).map(([, v]) => v);
}

export function facts(plate) {
  if (modeOf(plate) === 'build') return [4, ...stagesOf(plate, 'en').map((s) => s.split(/\s+/u).length)];
  const n = plate.sentences.length;
  return [n, 2 ** n, quine.consistent(plate.sentences).length];
}

// --- drawing --------------------------------------------------------------------------------------------------------
const W = {
  stages: [
    { en: 'what is said', ru: 'что сказано' },
    { en: 'turned onto its own quotation', ru: 'обращено на свою же цитату' },
    { en: 'its quotation', ru: 'его цитата' },
    { en: 'the quotation, then the phrase: a sentence', ru: 'цитата, затем сама фраза: предложение' },
  ],
  self: { en: 'it speaks of its quotation followed by itself: that is this very sentence', ru: 'оно говорит о цитате, за которой идёт она сама: это оно и есть' },
  selfShort: { en: 'it speaks of itself', ru: 'оно говорит о себе' },
  t: { en: 'T', ru: 'И' }, f: { en: 'F', ru: 'Л' },
  holds: { en: 'holds', ru: 'держится' }, breaks: { en: 'breaks', ru: 'ломается' },
  head: { en: 'assume', ru: 'допустим' }, then: { en: 'then it says', ru: 'тогда она утверждает' },
};

function drawBuild(plate, m, s, step, hide, lang, compact) {
  const st = stagesOf(plate, lang); const chars = compact ? 34 : 66;
  const shown = hide?.what === 'build' ? 0 : Math.min(step, 3);
  let y = s.pad; let last = null;
  for (let i = 0; i <= shown; i += 1) {
    m.text(`h${i}`, s.pad, y + 12, say(W.stages[i], lang), { size: s.note, ink: 'ink-3', role: 'note' });
    const lines = wrap(st[i], chars); const bh = lines.length * 20 + 12;
    const bw = s.w - 2 * s.pad - (compact ? 22 : 40);
    m.rect(`b${i}`, s.pad, y + 18, bw, bh, { ink: i === 3 ? 'b' : 'ink-3', fill: i === 3 ? 'b-wash' : 'paper-lit', width: 1 });
    lines.forEach((ln, j) => m.text(`t${i}.${j}`, s.pad + 8, y + 36 + j * 20, ln, { size: s.text, ink: 'ink' }));
    last = { top: y + 18, bottom: y + 18 + bh, right: s.pad + bw };
    y += bh + 30;
  }
  if (step >= 4 && shown === 3 && last) {
    // the loop: from the sentence's end back round to its start, outside the box
    const x = last.right; const xo = x + (compact ? 14 : 26);
    m.path('loop', `M${x} ${last.bottom - 8} C${xo} ${last.bottom - 8} ${xo} ${last.top + 8} ${x + 8} ${last.top + 8}`, { ink: 'accent', width: 2, dash: '6 4' });
    m.path('loopH', head(x + 1, last.top + 8, -1, 0, 7), { ink: 'accent', fill: 'accent', width: 0.5 });
    const words = wrap(say(compact ? W.selfShort : W.self, lang), compact ? 38 : 80);
    words.forEach((ln, j) => m.text(`self${j}`, s.pad, y + 4 + j * 18, ln, { size: s.note, ink: 'accent-ink', weight: 700, role: 'note' }));
    y += words.length * 18 + 8;
  }
  return y;
}

function drawTruth(plate, m, s, step, hide, lang) {
  let y = s.pad;
  plate.sentences.forEach((x, i) => {
    m.text(`s${i}`, s.pad, y + 16, `${x.id}: ${say(x.say, lang)}`, { size: s.text, ink: 'ink', weight: 700 });
    y += 24;
  });
  y += 8;
  const rs = quine.rows(plate.sentences); const away = hide?.what === 'consistent';
  const tv = (b) => say(b ? W.t : W.f, lang);
  m.text('hd', s.pad, y + 12, `${say(W.head, lang)} → ${say(W.then, lang)}`, { size: s.note, ink: 'ink-3', role: 'note' });
  y += 20;
  rs.slice(0, step).forEach((r, k) => {
    const cells = plate.sentences.map((x) => `${x.id} ${tv(r.values[x.id])}→${away ? '?' : tv(r.claims[x.id])}`).join('   ');
    m.text(`r${k}`, s.pad + 8, y + 20, cells, { size: s.text, ink: 'ink', lang: 'zxx' });
    if (!away) {
      const ok = r.consistent; const cx = s.w - s.pad - 70;
      m.path(`v${k}`, ring(cx, y + 15, 7), { ink: ok ? 'd' : 'accent', width: 1.5 });
      m.text(`w${k}`, cx + 12, y + 20, say(ok ? W.holds : W.breaks, lang), { size: s.note, ink: ok ? 'd-ink' : 'accent-ink', weight: 700, role: 'note' });
    }
    y += 28;
  });
  return y + 4;
}

export function draw(plate, { step = steps(plate), compact = false, hide = null, lang = 'en' }) {
  const s = sheet(compact); const m = marks('q');
  const y = modeOf(plate) === 'build' ? drawBuild(plate, m, s, step, hide, lang, compact) : drawTruth(plate, m, s, step, hide, lang);
  return { w: s.w, h: Math.ceil(y + s.pad), objects: list(m.list) };
}
