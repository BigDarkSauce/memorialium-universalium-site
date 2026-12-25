/**
 * Plate kind "genetic": the genetic code at work (js/core/geb/genetic.js), and the loop of a self-replicator. Lesson 15.
 *
 *   { coding: 'GCATGTTT...' }   a gene's coding strand 5′→3′ (A, C, G, T; 9 to 24 bases, with a start and a stop).
 *        step 0 the DNA double strand, 1 its mRNA, 2 the codons read in threes from the start codon to the stop,
 *        3 the chain of amino acids (three-letter names)
 *   { levels: ['description', 'machinery', 'copy'] }   step 0 the description, 1 the machinery that reads it,
 *        2 the copy it builds, 3 the loop: the description encodes the machinery that reads it
 *
 * asks (value):  { what: 'aminos' }   amino acids joined before the stop      { what: 'codons' }   codons read, start to stop
 * asks (pick):   { what: 'stop' }     the option (a codon) that ends translation
 * asks (order):  { what: 'dogma' }    the molecules in the order the plate draws them (DNA, mRNA, codons, protein)
 *                { what: 'levels' }   the replicator's levels in order
 * The genetic code is an abstract table, so this kind draws in 2D only.
 */
import { genetic } from '../../../core/geb/index.js';
import { marks, sheet, say, head, ring, wrap } from '../draw.js';

export const KIND = 'genetic';
const LEVELS = Object.freeze(['description', 'machinery', 'copy']);
const RU_BASE = Object.freeze({ A: 'А', T: 'Т', G: 'Г', C: 'Ц', U: 'У' });
const FILL = Object.freeze({ A: 'a-wash', T: 'b-wash', U: 'b-wash', G: 'c-wash', C: 'd-wash' });
const lng = (lang) => (lang === 'ru' ? 'ru' : 'en');
const base = (b, lang) => (lang === 'ru' ? RU_BASE[b] : b);
const amino = (a, lang) => (lang === 'ru' ? genetic.RU[a] : a);

const isStrand = (p) => p?.coding !== undefined;
const isLoop = (p) => p?.levels !== undefined;
const geneOf = (p) => {
  const template = genetic.complement(p.coding); const mrna = genetic.transcribe(template);
  return { template, mrna, ...genetic.translate(mrna) };
};

export function check(plate) {
  if (isStrand(plate)) {
    const bad = genetic.checkDna(plate.coding);
    if (bad.length) return bad;
    if (plate.coding.length < 9 || plate.coding.length > 24) return ['a gene plate draws 9 to 24 bases'];
    const g = geneOf(plate);
    if (g.start < 0) return ['the gene has no start codon'];
    if (!g.stop) return ['the gene has no stop codon in the frame of its start'];
    return [];
  }
  if (isLoop(plate)) return JSON.stringify(plate.levels) === JSON.stringify(LEVELS) ? [] : [`a replicator's levels are ${LEVELS.join(', ')}`];
  return ['a genetic plate has a coding strand or the replicator\'s levels'];
}

export const steps = () => 3;

export function answer(plate, ask) {
  if (!isStrand(plate)) return null;
  const g = geneOf(plate);
  if (ask?.what === 'aminos') return g.aminos.length;
  if (ask?.what === 'codons') return g.codons.length;
  return null;
}

export function test(plate, ask, value) {
  return ask?.what === 'stop' && typeof value === 'string' && Object.hasOwn(genetic.CODE, value) && genetic.CODE[value] === 'Stop';
}

export function order(plate, ask, values) {
  const by = ask?.what === 'dogma' && isStrand(plate) ? genetic.STAGES : ask?.what === 'levels' && isLoop(plate) ? LEVELS : null;
  if (!by || !values.every((v) => by.includes(v)) || new Set(values).size !== values.length) return null;
  return [...values].sort((a, b) => by.indexOf(a) - by.indexOf(b));
}

export function facts(plate) {
  const table = [Object.keys(genetic.CODE).length, new Set(Object.values(genetic.CODE).filter((a) => a !== 'Stop')).size, genetic.STOPS.length, 3];
  if (!isStrand(plate)) return table;
  const g = geneOf(plate);
  return [...table, plate.coding.length, g.start + 1, g.codons.length, g.aminos.length, plate.coding.length - g.start - 3 * g.codons.length];
}

const WORDS = Object.freeze({
  coding: { en: 'DNA, coding strand 5′ → 3′', ru: 'ДНК, кодирующая цепь 5′ → 3′' },
  template: { en: 'DNA, template strand 3′ → 5′', ru: 'ДНК, матричная цепь 3′ → 5′' },
  mrna: { en: 'mRNA, paired to the template, 5′ → 3′', ru: 'мРНК по матрице, 5′ → 3′' },
  codons: { en: 'codons, read in threes', ru: 'кодоны, по три основания' },
  protein: { en: 'amino acids, joined in order', ru: 'аминокислоты по порядку' },
  start: { en: 'start', ru: 'старт' },
  stop: { en: 'stop', ru: 'стоп' },
  qAminos: { en: 'amino acids before the end:', ru: 'аминокислот до конца:' },
  qCodons: { en: 'codons read, first to last:', ru: 'прочитано кодонов:' },
});

// --- a gene ---------------------------------------------------------------------------------------------------------
function drawStrand(plate, { step, compact, lang, hide }) {
  const s = sheet(compact); const m = marks('g'); const g = geneOf(plate);
  const n = plate.coding.length; const cw = compact ? 15 : 26; const ch = compact ? 22 : 26;
  const x0 = s.pad + (s.w - 2 * s.pad - n * cw) / 2;
  const what = hide?.what;
  let layers = Math.min(step, 3);
  if (what === 'dogma') layers = 0;
  if (what === 'codons') layers = Math.min(layers, 1);
  if (what === 'aminos') layers = Math.min(layers, 2);
  if (what === 'stop') layers = 3;
  const framed = layers >= 2;
  const inFrame = (i) => i >= g.start && i < g.start + 3 * g.codons.length;
  const row = (k, y, seq, { dim = () => false } = {}) => [...seq].forEach((b, i) => {
    const x = x0 + i * cw;
    m.rect(`${k}${i}`, x + 1, y, cw - 2, ch, { ink: 'rule', width: 0.6, fill: dim(i) ? 'paper-2' : FILL[b] });
    m.text(`${k}${i}.b`, x + cw / 2, y + ch / 2 + 5, base(b, lang), { size: compact ? 12 : 14, anchor: 'middle', ink: dim(i) ? 'ink-3' : 'ink', weight: 700, lang: 'zxx' });
  });
  let y = s.pad + 12;
  m.text('ld', s.pad, y, say(WORDS.coding, lang), { size: s.note, ink: 'ink-3', weight: 700, role: 'note' });
  y += 6; row('d', y, plate.coding); y += ch;
  for (let i = 0; i < n; i += 1) m.line(`x${i}`, x0 + i * cw + cw / 2, y + 2, x0 + i * cw + cw / 2, y + 10, { ink: 'ink-3', width: 1 });
  y += 12; row('t', y, g.template); y += ch;
  m.text('lt', s.pad, y + 16, say(WORDS.template, lang), { size: s.note, ink: 'ink-3', weight: 700, role: 'note' });
  y += 22;
  if (layers >= 1) {
    y += 12;
    m.text('lr', s.pad, y, say(WORDS.mrna, lang), { size: s.note, ink: 'b-ink', weight: 700, role: 'note' });
    y += 6; row('r', y, g.mrna, { dim: (i) => framed && !inFrame(i) }); y += ch;
  }
  if (layers >= 2) {
    y += 22;
    m.text('lk', s.pad, y, say(WORDS.codons, lang), { size: s.note, ink: 'ink-3', weight: 700, role: 'note' });
    y += 6;
    g.codons.forEach((c, i) => {
      const x1 = x0 + (g.start + 3 * i) * cw + 3; const x2 = x1 + 3 * cw - 6;
      const isStop = i === g.codons.length - 1 && what !== 'stop';
      m.path(`k${i}`, `M${x1} ${y} V${y + 8} H${x2} V${y}`, { ink: i === 0 ? 'b' : isStop ? 'e' : 'ink-3', width: 1.6 });
    });
    const sx = x0 + (g.start + 1.5) * cw;
    m.text('start', sx, y + 26, say(WORDS.start, lang), { size: s.note, anchor: 'middle', ink: 'b-ink', weight: 700, role: 'note' });
    if (what !== 'stop') m.text('stop', x0 + (g.start + 3 * (g.codons.length - 1) + 1.5) * cw, y + 26, say(WORDS.stop, lang), { size: s.note, anchor: 'middle', ink: 'e-ink', weight: 700, role: 'note' });
    y += 34;
  }
  if (layers >= 3) {
    y += 14;
    m.text('lp', s.pad, y, say(WORDS.protein, lang), { size: s.note, ink: 'c-ink', weight: 700, role: 'note' });
    y += 6;
    const bh = 24;
    g.aminos.forEach((a, i) => {
      const x = x0 + (g.start + 3 * i) * cw + 3; const w = 3 * cw - 6;
      m.rect(`p${i}`, x, y, w, bh, { ink: 'c', width: 1.4, fill: 'paper-lit' });
      m.text(`p${i}.a`, x + w / 2, y + bh / 2 + 5, amino(a, lang), { size: compact ? 12 : 13, anchor: 'middle', ink: 'c-ink', weight: 700 });
      if (i > 0) m.line(`p${i}.bond`, x - 6, y + bh / 2, x, y + bh / 2, { ink: 'c', width: 2 });
    });
    if (what === 'stop') m.text('q', x0 + (g.start + 3 * (g.codons.length - 1) + 1.5) * cw, y + bh / 2 + 5, '?', { size: s.text, anchor: 'middle', ink: 'accent-ink', weight: 700 });
    y += bh;
  }
  if (what === 'aminos' || what === 'codons') {
    y += 26;
    m.text('qn', s.pad, y, say(what === 'aminos' ? WORDS.qAminos : WORDS.qCodons, lang), { size: s.note, ink: 'accent-ink', role: 'note' });
    m.text('q', s.w - s.pad, y, '?', { size: s.text, anchor: 'end', ink: 'accent-ink', weight: 700 });
  }
  return { w: s.w, h: Math.ceil(y + s.pad + 4), objects: m.list };
}

// --- the replicator's loop --------------------------------------------------------------------------------------------
const LEVEL_WORDS = Object.freeze({
  description: { title: { en: 'description', ru: 'описание' }, sub: { en: 'DNA: the genes, a coded text', ru: 'ДНК: гены, закодированный текст' } },
  machinery: { title: { en: 'machinery', ru: 'механизм' }, sub: { en: 'proteins that read and copy it', ru: 'белки, что читают и копируют' } },
  copy: { title: { en: 'copy', ru: 'копия' }, sub: { en: 'a new cell: description and machinery', ru: 'новая клетка: описание и механизм' } },
});
const ARROWS = Object.freeze({
  reads: { en: 'reads and copies', ru: 'читает и копирует' },
  builds: { en: 'builds', ru: 'строит' },
  encodes: { en: 'encodes, via the genetic code', ru: 'кодирует через генетический код' },
  loop: { en: 'The description describes the very machinery that reads it: a strange loop.', ru: 'Описание описывает тот самый механизм, который его читает: странная петля.' },
});
const MINI = 'AUG GCU GAA';

function ribosome(m, k, cx, cy, r) {
  m.path(`${k}.big`, ring(cx, cy + r * 0.35, r), { ink: 'c', width: 1.4, fill: 'c-wash' });
  m.path(`${k}.small`, ring(cx, cy - r * 0.75, r * 0.6), { ink: 'c', width: 1.4, fill: 'c-wash' });
}

function levelBox(m, k, x, y, w, h, level, { lang, s, masked }) {
  m.rect(k, x, y, w, h, { ink: level === 'copy' ? 'e' : level === 'machinery' ? 'c' : 'b', width: 1.6, fill: 'paper-lit' });
  if (masked) { m.text(`${k}.q`, x + w / 2, y + h / 2 + 5, '?', { size: s.text, anchor: 'middle', ink: 'accent-ink', weight: 700 }); return; }
  m.text(`${k}.t`, x + 10, y + 22, say(LEVEL_WORDS[level].title, lang), { size: s.text, weight: 700 });
  m.text(`${k}.s`, x + 10, y + 42, say(LEVEL_WORDS[level].sub, lang), { size: s.note, ink: 'ink-3', role: 'note' });
  const mini = lang === 'ru' ? [...MINI].map((b) => (b === ' ' ? ' ' : RU_BASE[b])).join('') : MINI;
  if (level === 'description') m.text(`${k}.i`, x + 10, y + h - 16, mini, { size: s.text, ink: 'b-ink', weight: 700, lang: 'zxx' });
  if (level === 'machinery') ribosome(m, `${k}.i`, x + w - 40, y + h - 30, 14);
  if (level === 'copy') { m.text(`${k}.i`, x + 10, y + h - 16, mini, { size: s.text, ink: 'b-ink', weight: 700, lang: 'zxx' }); ribosome(m, `${k}.j`, x + w - 40, y + h - 30, 12); }
}

function arrow(m, k, x1, y1, x2, y2, ink) {
  const dx = x2 - x1; const dy = y2 - y1; const len = Math.hypot(dx, dy);
  m.line(k, x1, y1, x2 - (dx / len) * 5, y2 - (dy / len) * 5, { ink, width: 1.6 });
  m.path(`${k}.h`, head(x2, y2, dx, dy, 8), { ink, fill: ink, width: 0.5 });
}

function drawLoop(plate, { step, compact, lang, hide }) {
  const s = sheet(compact); const m = marks('v');
  const masked = hide?.what === 'levels';
  const o = { lang, s, masked };
  let bottom;
  if (!compact) {
    const bw = 250; const bh = 110; const top = s.pad + 4;
    const dx = s.pad; const mx = s.w - s.pad - bw;
    levelBox(m, 'b0', dx, top, bw, bh, 'description', o);
    if (step >= 1) {
      levelBox(m, 'b1', mx, top, bw, bh, 'machinery', o);
      arrow(m, 'a1', mx - 4, top + 30, dx + bw + 4, top + 30, 'c');
      m.text('a1.t', s.w / 2, top + 22, say(ARROWS.reads, lang), { size: s.note, anchor: 'middle', ink: 'c-ink', role: 'note' });
    }
    bottom = top + bh;
    if (step >= 2) {
      const cw = 300; const cx = (s.w - cw) / 2; const cy = top + bh + 60;
      levelBox(m, 'b2', cx, cy, cw, bh, 'copy', o);
      arrow(m, 'a2', dx + bw / 2, top + bh + 4, cx + 40, cy - 4, 'ink-3');
      arrow(m, 'a3', mx + bw / 2, top + bh + 4, cx + cw - 40, cy - 4, 'ink-3');
      m.text('a3.t', mx + bw / 2 + 10, top + bh + 26, say(ARROWS.builds, lang), { size: s.note, ink: 'ink-3', role: 'note' });
      bottom = cy + bh;
    }
    if (step >= 3) {
      arrow(m, 'a4', dx + bw + 4, top + 82, mx - 4, top + 82, 'accent');
      m.text('a4.t', s.w / 2, top + 102, say(ARROWS.encodes, lang), { size: s.note, anchor: 'middle', ink: 'accent-ink', weight: 700, role: 'note' });
    }
  } else {
    const bw = s.w - 2 * s.pad; const bh = 96; const top = s.pad + 4; const gap = 80;
    levelBox(m, 'b0', s.pad, top, bw, bh, 'description', o);
    bottom = top + bh;
    const my = top + bh + gap;
    if (step >= 1) {
      levelBox(m, 'b1', s.pad, my, bw, bh, 'machinery', o);
      const rx = s.w - s.pad - 40;
      arrow(m, 'a1', rx, my - 4, rx, top + bh + 4, 'c');
      m.text('a1.t', rx - 8, top + bh + 58, say(ARROWS.reads, lang), { size: s.note, anchor: 'end', ink: 'c-ink', role: 'note' });
      bottom = my + bh;
    }
    if (step >= 2) {
      const cy = my + bh + 44; const cx = s.w / 2;
      arrow(m, 'a3', cx, my + bh + 4, cx, cy - 4, 'ink-3');
      m.text('a3.t', cx + 10, my + bh + 28, say(ARROWS.builds, lang), { size: s.note, ink: 'ink-3', role: 'note' });
      levelBox(m, 'b2', s.pad, cy, bw, bh, 'copy', o);
      bottom = cy + bh;
    }
    if (step >= 3) {
      const lx = s.pad + 40;
      arrow(m, 'a4', lx, top + bh + 4, lx, my - 4, 'accent');
      m.text('a4.t', lx + 10, top + bh + 26, say(ARROWS.encodes, lang), { size: s.note, ink: 'accent-ink', weight: 700, role: 'note' });
    }
  }
  if (step >= 3 && !masked) {
    wrap(say(ARROWS.loop, lang), compact ? 50 : 100).forEach((line, i) => {
      m.text(`cap${i}`, s.pad, bottom + 26 + i * 18, line, { size: s.note, ink: 'ink-2', role: 'note' });
    });
    bottom += 26 + 18 * (wrap(say(ARROWS.loop, lang), compact ? 50 : 100).length - 1);
  }
  return { w: s.w, h: Math.ceil(bottom + s.pad + 4), objects: m.list };
}

export function draw(plate, { step = 3, compact = false, lang = 'en', hide = null } = {}) {
  return isStrand(plate) ? drawStrand(plate, { step, compact, lang, hide }) : drawLoop(plate, { step, compact, lang, hide });
}
