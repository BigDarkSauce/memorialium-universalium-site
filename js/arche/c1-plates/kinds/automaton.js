/**
 * Plate kind "automaton": the space-time grid of an elementary cellular automaton (one row per step, live cells
 * filled) beside a ladder of levels: each rung is a pattern of the first `height` rows, its copies found again in
 * the grid and its live cells counted (js/core/geb/automaton.js). Lesson 10.
 *
 * plate: { rule, width, start: [seed], steps, ladder: [{ id, height, say: { en, ru } }] }   (heights rise)
 * step k: rows 0 to k are drawn.   shows.marks: a rung's id outlines every copy of that rung's pattern.
 *
 * asks (value):  { what: 'live', row }          live cells in that row
 *                { what: 'copies', height }     how many times the pattern of that many first rows turns up
 * asks (pick):   { what: 'level-of', live }     the option (a rung id) whose pattern has that many live cells
 * asks (order):  { what: 'levels' }             the rungs from the lowest level to the highest, by live cells
 */
import { automaton } from '../../../core/geb/index.js';
import { marks, sheet, say, head } from '../draw.js';

export const KIND = 'automaton';
const INKS = ['ink-2', 'b', 'c', 'd', 'e'];

const rowsOf = (plate) => automaton.run(plate);
const seedOf = (plate) => plate.start[0];
const rungLive = (plate, rows, rung) => automaton.unitLive(rows, rung.height, seedOf(plate));

export function check(plate) {
  const out = automaton.checkRun(plate);
  if (out.length) return out;
  const ladder = Array.isArray(plate.ladder) ? plate.ladder : [];
  if (ladder.length < 2 || ladder.length > INKS.length) return [`a ladder has 2 to ${INKS.length} rungs`];
  const rows = rowsOf(plate);
  ladder.forEach((r, i) => {
    if (typeof r?.id !== 'string' || !/^[a-z][a-z0-9-]*$/.test(r.id) || ladder.findIndex((x) => x.id === r.id) !== i) out.push(`rung ${i + 1} has no id of its own`);
    if (!(Number.isInteger(r?.height) && r.height >= 1 && (i === 0 || r.height > ladder[i - 1].height))) out.push(`rung ${i + 1} is taller than the rung below it`);
    else if (!automaton.copies(rows, r.height, seedOf(plate)).length) out.push(`rung ${i + 1}: the pattern of the first ${r.height} rows does not fit the grid`);
    for (const lang of ['en', 'ru']) if (typeof r?.say?.[lang] !== 'string' || !r.say[lang].trim()) out.push(`rung ${i + 1} has no ${lang} name`);
  });
  return out;
}

export const steps = (plate) => plate.steps;

export function answer(plate, ask) {
  const rows = rowsOf(plate);
  if (ask?.what === 'live') return Number.isInteger(ask.row) && ask.row >= 0 && ask.row < rows.length ? automaton.live(rows[ask.row]) : null;
  if (ask?.what === 'copies') return Number.isInteger(ask.height) && ask.height >= 1 ? automaton.copies(rows, ask.height, seedOf(plate)).length || null : null;
  return null;
}

export function test(plate, ask, value) {
  if (ask?.what !== 'level-of') return false;
  const rung = (plate.ladder ?? []).find((r) => r.id === value);
  return Boolean(rung) && rungLive(plate, rowsOf(plate), rung) === ask.live;
}

export function order(plate, ask, values) {
  if (ask?.what !== 'levels') return null;
  const rows = rowsOf(plate);
  const rungs = values.map((v) => (plate.ladder ?? []).find((r) => r.id === v));
  if (rungs.some((r) => !r)) return null;
  const live = rungs.map((r) => rungLive(plate, rows, r));
  if (new Set(live).size !== live.length) return null;
  return rungs.map((r, i) => [r.id, live[i]]).sort((a, b) => a[1] - b[1]).map(([id]) => id);
}

export function facts(plate) {
  const rows = rowsOf(plate);
  const ladder = plate.ladder ?? [];
  return [plate.rule, plate.width, plate.steps, rows.length, ...rows.map((_, i) => i), ...rows.map(automaton.live),
    ...ladder.flatMap((r) => [r.height, rungLive(plate, rows, r), automaton.copies(rows, r.height, seedOf(plate)).length])];
}

const WORDS = Object.freeze({
  rule: { en: (n) => `rule ${n}, one row per step`, ru: (n) => `правило ${n}, строка на шаг` },
  live: { en: (n) => `${n} live cells`, ru: (n) => `живых клеток: ${n}` },
  levels: { en: 'levels, lowest at the foot', ru: 'уровни, низший внизу' },
});

function drawLadder(m, plate, rows, { x, y, w, s, lang, hide }) {
  const ladder = plate.ladder;
  const boxH = 46; const gap = 20; const names = !hide || (hide.what !== 'levels' && hide.what !== 'level-of');
  const values = !hide || hide.what !== 'levels';
  m.text('lt', x, y, say(WORDS.levels, lang), { size: s.note, ink: 'ink-3', weight: 700, role: 'note' });
  y += 10;
  const n = ladder.length;
  ladder.forEach((r, i) => {
    const top = y + (n - 1 - i) * (boxH + gap);
    const ink = INKS[i];
    m.rect(`k${i}`, x, top, w, boxH, { ink, width: 1.6, fill: 'paper-lit' });
    m.text(`kn${i}`, x + 10, top + 19, names ? say(r.say, lang) : '?', { size: s.text, ink: names ? 'ink' : 'accent-ink', weight: 700 });
    if (values) m.text(`kv${i}`, x + 10, top + 37, WORDS.live[lang === 'ru' ? 'ru' : 'en'](rungLive(plate, rows, r)), { size: s.note, ink: 'ink-3', role: 'note' });
    if (i > 0) {
      const ax = x + w / 2; const from = top + boxH + gap - 2; const to = top + boxH + 3;
      m.line(`ka${i}`, ax, from, ax, to + 5, { ink: 'ink-3', width: 1.2 });
      m.path(`kh${i}`, head(ax, to, 0, -1, 6), { ink: 'ink-3', fill: 'ink-3', width: 0.5 });
    }
  });
  return y + n * (boxH + gap) - gap;
}

export function draw(plate, { step = plate.steps, compact = false, lang = 'en', hide = null, show = [] } = {}) {
  const s = sheet(compact); const m = marks('a');
  const rows = rowsOf(plate);
  const cs = compact ? 10 : 15; const lw = compact ? 26 : 34;
  const x0 = s.pad + lw; const gw = plate.width * cs;
  let last = Math.min(step, rows.length - 1);
  const asked = hide?.what === 'live' && Number.isInteger(hide.row) ? hide.row : null;
  if (asked !== null) last = Math.min(last, asked - 1);
  let y = s.pad + 14;
  m.text('rt', s.pad, y, WORDS.rule[lang === 'ru' ? 'ru' : 'en'](plate.rule), { size: s.note, ink: 'ink-3', weight: 700, role: 'note' });
  y += 10;
  const g0 = y; const gh = rows.length * cs;
  m.rect('bg', x0, g0, gw, gh, { ink: 'rule', width: 0.8, fill: 'paper-2' });
  const labelled = (t) => (compact ? t % 4 === 0 || t === asked : t % 2 === 0 || t === asked);
  for (let t = 0; t <= last; t += 1) {
    if (labelled(t)) m.text(`n${t}`, x0 - 6, g0 + t * cs + cs / 2 + 4, t, { size: s.note, anchor: 'end', ink: 'ink-3', role: 'note' });
    rows[t].forEach((c, i) => { if (c) m.rect(`r${t}.${i}`, x0 + i * cs + 0.5, g0 + t * cs + 0.5, cs - 1, cs - 1, { ink: 'ink', width: 0.4, fill: 'ink' }); });
  }
  if (asked !== null && asked < rows.length) {
    m.text(`n${asked}`, x0 - 6, g0 + asked * cs + cs / 2 + 4, asked, { size: s.note, anchor: 'end', ink: 'accent-ink', weight: 700, role: 'note' });
    m.text('q', x0 + gw / 2, g0 + asked * cs + cs / 2 + 5, '?', { size: s.text, anchor: 'middle', ink: 'accent-ink', weight: 700 });
  }
  const outlines = !(hide?.what === 'levels' || hide?.what === 'level-of');
  if (outlines) (plate.ladder ?? []).forEach((r, i) => {
    if (!show.includes(r.id)) return;
    for (const [t, x] of automaton.copies(rows, r.height, seedOf(plate))) {
      if (t + r.height - 1 > last) continue;
      m.rect(`o${i}.${t}.${x}`, x0 + x * cs - 1, g0 + t * cs - 1, (2 * r.height - 1) * cs + 2, r.height * cs + 2, { ink: INKS[i], width: 1.8, dash: '5 3' });
    }
  });
  let bottom = g0 + gh;
  if (Array.isArray(plate.ladder)) {
    const lx = compact ? s.pad : x0 + gw + 22; const ly = compact ? bottom + 26 : s.pad + 14;
    const lb = drawLadder(m, plate, rows, { x: lx, y: ly, w: compact ? s.w - 2 * s.pad : s.w - s.pad - lx, s, lang, hide });
    bottom = Math.max(bottom, lb);
  }
  return { w: s.w, h: Math.ceil(bottom + s.pad), objects: m.list };
}
