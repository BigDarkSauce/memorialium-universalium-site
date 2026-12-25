/**
 * Plate kind "dialogue": the original conversation that opens a question, between Figure and Ground.
 * plate: { lines: [{ who: 'figure' | 'ground', say: { en, ru } }] }   step: how many lines are shown (default all).
 * A dialogue asks nothing: it computes no answer.
 */
import { marks, sheet, wrap, say } from '../draw.js';

export const KIND = 'dialogue';
const WHO = Object.freeze({ figure: { en: 'Figure', ru: 'Фигура' }, ground: { en: 'Ground', ru: 'Фон' } });
const INK = Object.freeze({ figure: 'b', ground: 'c' });

export function check(plate) {
  const lines = Array.isArray(plate.lines) ? plate.lines : [];
  const out = [];
  if (lines.length < 2) out.push('a dialogue has two lines or more');
  lines.forEach((l, i) => {
    if (!Object.hasOwn(WHO, l?.who)) out.push(`line ${i + 1} is spoken by "figure" or "ground"`);
    for (const lang of ['en', 'ru']) if (typeof l?.say?.[lang] !== 'string' || !l.say[lang].trim()) out.push(`line ${i + 1} has no ${lang} words`);
  });
  return out;
}

export const steps = (plate) => plate.lines.length;
export const facts = () => [];
export const answer = () => null;
export const test = () => false;
export const order = () => null;

export function draw(plate, { step = plate.lines.length, lang = 'en', compact = false }) {
  const s = sheet(compact); const m = marks('d');
  const chars = compact ? 40 : 66; const lh = s.text * 1.45;
  let y = s.pad + 6;
  plate.lines.forEach((l, i) => {
    const indent = l.who === 'ground' ? (compact ? 22 : 48) : 0;
    const x = s.pad + indent;
    const shown = i < step;
    m.text(`who${i}`, x + 10, y + s.note, say(WHO[l.who], lang).toUpperCase(), { size: s.note, ink: shown ? `${INK[l.who]}-ink` : 'ink-4', weight: 700, role: 'note' });
    y += s.note + 8;
    const rows = wrap(say(l.say, lang), chars - Math.round(indent / 7));
    const top = y - s.text;
    rows.forEach((row, j) => { m.text(`say${i}.${j}`, x + 10, y + s.text, row, { size: s.text, ink: shown ? 'ink' : 'ink-4' }); y += lh; });
    m.line(`bar${i}`, x, top - s.note - 2, x, y - lh + s.text + 6, { ink: shown ? INK[l.who] : 'rule-soft', width: 3 });
    y += 12;
  });
  return { w: s.w, h: Math.ceil(y + s.pad), objects: m.list };
}
