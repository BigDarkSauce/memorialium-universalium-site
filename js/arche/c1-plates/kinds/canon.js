/**
 * Plate kind "canon": a leader on its staff and its followers on theirs, each follower made from the leader by a rule
 * (js/core/geb/canon.js derive): a delay in beats, a transposition, an inversion about a pitch, the retrograde, an
 * augmentation. The crab canon is the leader against its own retrograde. Ported from the approved look probe
 * (docs/rebuild/look/geb/app.js, "crab").
 * plate: { line: '<LilyPond \relative notes>', start: 60, leadLabel?: { en, ru },
 *          voices: [{ id, label: { en, ru }, delay?, transpose?, about?, retro?, factor? (1 or 2) }] }   (1 to 3 voices)
 * window: [from, to] in beats, whole bars (multiples of 4): only those bars are drawn, three bars to a system wide, two on
 *         the phone (a long canon, e.g. Bach's whole crab canon, is shown a stretch at a time; answers still read it all).
 * step: 0 the leader alone; k the leader and the first k followers; the last step adds the interval (semitones mod 12)
 *       between the leader and the first follower wherever either changes.  shows.marks: 'mirror' marks the middle
 *       of a crab canon, where the two voices trade places.
 *
 * asks (value):  { what: 'beats' }              the leader's length in quarter beats
 *                { what: 'notes' }              how many notes the leader sounds
 *                { what: 'length' }             beats until the last voice falls silent
 *                { what: 'interval', at }       the interval at beat `at` between the leader and the first follower
 * asks (pick):   { what: 'transform', voice }   the option naming the transformation that makes that voice
 *                                               ('transposition', 'inversion', 'retrograde', 'augmentation')
 * asks (order):  { what: 'retro', voice, from, count }   that voice's notes `from` (0 first) for `count` notes,
 *                                               values MIDI pitches; refused when a pitch repeats
 */
import { canon } from '../../../core/geb/index.js';
import { marks, sheet, wrap, say } from '../draw.js';

export const KIND = 'canon';
const SEMI = [0, 2, 4, 5, 7, 9, 11];
// Spelling of a moved note in C minor: pitch class -> [staff step, alteration]
const SPELL = [[0, 0], [1, -1], [1, 0], [2, -1], [2, 0], [3, 0], [3, 1], [4, 0], [5, -1], [5, 0], [6, -1], [6, 0]];
const KEYFLAT = Object.freeze({ 2: -1, 5: -1, 6: -1 }); // e, a, b flat: the key of C minor
const FLATS = [34, 37, 33];                                 // where the three flats stand on the treble staff
const INKS = ['ink', 'b-ink', 'c-ink'];
const LEAD = { en: 'leader', ru: 'ведущий голос' };
const mod = (a, n) => ((a % n) + n) % n;

function parse(plate) {
  try { return canon.parseRelative(String(plate.line), { start: plate.start ?? 60 }); } catch { return null; }
}

/** The leader and every voice made from it: [{ id, line, label, rule }]. */
export function voicesOf(plate) {
  const lead = parse(plate);
  if (!lead) return [];
  return [{ id: 'lead', line: lead, label: plate.leadLabel ?? LEAD, rule: null },
    ...(plate.voices ?? []).map((v) => ({ id: v.id, line: canon.derive(lead, v), label: v.label, rule: v }))];
}

const sounding = (line) => line.filter((n) => !n.rest);

export function check(plate) {
  const out = [];
  const lead = parse(plate);
  if (!lead || !sounding(lead).length) out.push('the line is LilyPond relative notation with at least one note');
  if (plate.start !== undefined && !(Number.isInteger(plate.start) && plate.start >= 36 && plate.start <= 84)) out.push('the start is a MIDI pitch from 36 to 84');
  const vs = Array.isArray(plate.voices) ? plate.voices : [];
  if (vs.length < 1 || vs.length > 3) out.push('a canon has one to three followers');
  const ids = new Set(['lead']);
  vs.forEach((v, i) => {
    if (!/^[a-z][a-z0-9]{0,12}$/.test(String(v?.id)) || ids.has(v.id)) out.push(`follower ${i + 1} has a plain id of its own`);
    ids.add(v?.id);
    if (v.delay !== undefined && !(Number.isFinite(v.delay) && v.delay >= 0 && v.delay <= 16 && Number.isInteger(v.delay * 2))) out.push(`follower ${i + 1}: the delay is 0 to 16 beats, in half beats`);
    if (v.transpose !== undefined && !(Number.isInteger(v.transpose) && Math.abs(v.transpose) <= 24)) out.push(`follower ${i + 1}: the transposition is a whole number of semitones up to 24`);
    if (v.about !== undefined && v.about !== null && !(Number.isInteger(v.about * 2) && v.about >= 48 && v.about <= 84)) out.push(`follower ${i + 1}: the inversion is about a pitch from 48 to 84`);
    if (v.factor !== undefined && ![1, 2].includes(v.factor)) out.push(`follower ${i + 1}: the augmentation factor is 1 or 2`);
    if (v.retro !== undefined && typeof v.retro !== 'boolean') out.push(`follower ${i + 1}: retro is true or false`);
    for (const lang of ['en', 'ru']) if (typeof v?.label?.[lang] !== 'string' || !v.label[lang].trim()) out.push(`follower ${i + 1} has no ${lang} label`);
  });
  if (plate.window !== undefined) {
    const [a, b] = Array.isArray(plate.window) ? plate.window : [];
    const total = out.length ? 0 : lengthOf(voicesOf(plate));
    if (!(Number.isInteger(a) && Number.isInteger(b) && a % 4 === 0 && b % 4 === 0 && a >= 0 && b > a && (out.length || b <= total))) out.push('the window is [from, to], whole bars inside the canon');
  }
  if (!out.length) for (const v of voicesOf(plate)) if (sounding(v.line).some((n) => n.midi < 48 || n.midi > 91)) out.push(`the voice "${v.id}" leaves the drawable range of the staff`);
  return out;
}

export const steps = (plate) => (plate.voices?.length ?? 1) + 1;

const lengthOf = (vs) => Math.max(...vs.map((v) => canon.totalBeats(v.line)));
const verticalsOf = (vs) => (vs.length > 1 ? canon.verticals({ upper: vs[0].line, lower: vs[1].line }) : []);

export function answer(plate, ask) {
  const vs = voicesOf(plate);
  if (!vs.length) return null;
  if (ask?.what === 'beats') return canon.totalBeats(vs[0].line);
  if (ask?.what === 'notes') return sounding(vs[0].line).length;
  if (ask?.what === 'length') return lengthOf(vs);
  if (ask?.what === 'interval') return verticalsOf(vs).find((v) => v.at === ask.at)?.interval ?? null;
  return null;
}

export function test(plate, ask, value) {
  if (ask?.what !== 'transform') return false;
  const vs = voicesOf(plate); const v = vs.find((x) => x.id === ask.voice && x.id !== 'lead');
  return Boolean(v) && canon.explains(vs[0].line, v.line, String(value));
}

/** The voice's notes from `from`, `count` of them, as the one order of the given pitches; null if a pitch repeats. */
export function order(plate, ask, values) {
  if (ask?.what !== 'retro') return null;
  const v = voicesOf(plate).find((x) => x.id === ask.voice);
  if (!v || !Number.isInteger(ask.from) || !Number.isInteger(ask.count)) return null;
  const want = sounding(v.line).slice(ask.from, ask.from + ask.count).map((n) => n.midi);
  if (want.length !== ask.count || new Set(want).size !== want.length) return null;
  const given = [...values].map(Number).sort((a, b) => a - b);
  return JSON.stringify(given) === JSON.stringify([...want].sort((a, b) => a - b)) ? want : null;
}

export function facts(plate) {
  const vs = voicesOf(plate);
  if (!vs.length) return [];
  const t = canon.totalBeats(vs[0].line); const out = [t, t / 2, sounding(vs[0].line).length, lengthOf(vs), vs.length];
  for (const v of vs) out.push(canon.totalBeats(v.line), sounding(v.line).length);
  for (const v of plate.voices ?? []) out.push(v.delay ?? 0, Math.abs(v.transpose ?? 0), v.factor ?? 1);
  for (const x of verticalsOf(vs)) { out.push(x.at); if (x.interval !== null) out.push(x.interval); }
  return out;
}

// --- drawing ------------------------------------------------------------------------------------------------------
const r2 = (n) => Math.round(n * 100) / 100;

/** A note head: an oval of radii rx, ry turned by `deg`, as four cubic curves. */
function oval(cx, cy, rx, ry, deg) {
  const a = (deg * Math.PI) / 180; const c = Math.cos(a); const s = Math.sin(a); const k = 0.5523;
  const P = (x, y) => `${r2(cx + x * c - y * s)} ${r2(cy + x * s + y * c)}`;
  return `M${P(rx, 0)} C${P(rx, ry * k)} ${P(rx * k, ry)} ${P(0, ry)} C${P(-rx * k, ry)} ${P(-rx, ry * k)} ${P(-rx, 0)} C${P(-rx, -ry * k)} ${P(-rx * k, -ry)} ${P(0, -ry)} C${P(rx * k, -ry)} ${P(rx, -ry * k)} ${P(rx, 0)} Z`;
}

/** A treble clef drawn as curves around the G line (top: the staff's top line; g: the gap between lines). */
function clef(x, top, g) {
  const P = (dx, dy) => `${r2(x + dx * g)} ${r2(top + dy * g)}`;
  return `M${P(0.1, 5.1)} C${P(-0.5, 5.2)} ${P(-0.6, 4.5)} ${P(-0.1, 4.4)} C${P(0.3, 4.3)} ${P(0.5, 4.8)} ${P(0.25, 5)} `
    + `M${P(0.25, 5)} L${P(0.45, -1.1)} C${P(1.1, -0.7)} ${P(0.8, 0.8)} ${P(-0.2, 1.9)} C${P(-1.1, 2.8)} ${P(-0.9, 4.2)} ${P(0.3, 4.1)} `
    + `C${P(1.3, 4)} ${P(1.2, 2.6)} ${P(0.3, 2.6)} C${P(-0.4, 2.6)} ${P(-0.5, 3.4)} ${P(0, 3.6)}`;
}

/** A note with a staff step and an alteration: its own spelling if it is the note's, else C minor's. */
function spelled(n) {
  if (n.rest) return n;
  if (Number.isInteger(n.dia) && 12 * (Math.floor(n.dia / 7) + 1) + SEMI[mod(n.dia, 7)] + n.alter === n.midi) return n;
  const [step, alter] = SPELL[mod(n.midi, 12)];
  return { ...n, dia: (Math.floor(n.midi / 12) - 1) * 7 + step, alter };
}

/** Systems of beats: one on the wide sheet; on the phone two, cut at a bar line, when the texture is long. A window is
 *  set out three bars to a system on the wide sheet, two on the phone. */
function systemsOf(total, compact, span = null) {
  if (span) {
    const per = compact ? 8 : 12; const out = [];
    for (let b = span[0]; b < span[1]; b += per) out.push([b, Math.min(b + per, span[1])]);
    return out;
  }
  if (!compact || total <= 20) return [[0, total]];
  const cut = 4 * Math.round(total / 8);
  return [[0, cut], [cut, total]];
}

function words(lang) {
  return lang === 'ru'
    ? { mirror: 'середина: голоса меняются местами', legend: 'числа между нотоносцами: интервал в полутонах по модулю 12' }
    : { mirror: 'the middle: the voices trade places', legend: 'numbers between the staves: the interval in semitones, mod 12' };
}

export function draw(plate, { step = steps(plate), compact = false, lang = 'en', hide = null, show = [] }) {
  const s = sheet(compact); const m = marks('k'); const w = words(lang);
  const vs = voicesOf(plate).map((v) => ({ ...v, line: v.line.map(spelled) }));
  if (!vs.length) return { w: s.w, h: 60, objects: [] };
  const shownVoices = vs.slice(0, Math.min(vs.length, step + 1));
  const intervals = step >= vs.length && vs.length > 1;
  const total = lengthOf(vs); const lead = canon.totalBeats(vs[0].line);
  const crab = vs[1]?.rule?.retro === true && show.includes('mirror') && shownVoices.length > 1;
  const gap = compact ? 7 : 9; const rx = gap * 0.78; const ry = gap * 0.58; const stem = gap * 3.5;
  const left = s.pad + (compact ? 46 : 58); const right = s.w - s.pad - 4;
  const ivRows = verticalsOf(vs);
  let y = s.pad + 4;
  systemsOf(total, compact, plate.window ?? null).forEach(([b0, b1], si) => {
    // the first note stands clear of the key signature, with room for an accidental of its own
    const xOf = (b) => left + 16 + ((b - b0) * (right - left - 22)) / (b1 - b0);
    const bw = (right - left - 22) / (b1 - b0);
    const mid = lead / 2; const mirrorHere = crab && mid >= b0 && mid <= b1;
    const segments = [];
    if (mirrorHere) {
      const toLeft = xOf(mid) > s.w / 2;
      m.text(`s${si}.mt`, toLeft ? xOf(mid) - 6 : xOf(mid) + 6, y + s.note, w.mirror, { size: s.note, anchor: toLeft ? 'end' : 'start', ink: 'accent-ink', role: 'note' });
      y += s.note + 8;
    }
    shownVoices.forEach((v, vi) => {
      const pre = `s${si}.v${vi}`; const ink = INKS[vi];
      const hideNotes = hide?.what === 'retro' && hide.voice === v.id;
      const name = hide?.what === 'transform' && hide.voice === v.id ? '?' : say(v.label, lang);
      m.text(`s${si}.name${vi}`, s.pad, y + s.note, name, { size: s.note, ink: name === '?' ? 'accent-ink' : ink, weight: 700, role: 'note' });
      y += s.note + 6;
      const here = v.line.filter((n) => n.at >= b0 && n.at < b1);
      const notes = here.filter((n) => !n.rest);
      // how far notes, stems and ledger lines reach above and below the staff's top line
      let lo = -gap * 1.5; let hi = 4 * gap + gap * 1.5;
      for (const n of notes) {
        const ny = ((38 - n.dia) * gap) / 2; const up = n.dia < 34;
        lo = Math.min(lo, ny - ry - 2, up && n.beats < 4 ? ny - stem : lo);
        hi = Math.max(hi, ny + ry + 2, !up && n.beats < 4 ? ny + stem : hi);
      }
      const top = y - lo;
      for (let l = 0; l < 5; l += 1) m.line(`${pre}.l${l}`, left - (compact ? 40 : 50), top + l * gap, right, top + l * gap, { ink: 'ink-3', width: 0.8 });
      m.path(`${pre}.clef`, clef(left - (compact ? 33 : 42), top, gap), { ink: 'ink-2', width: 1.3 });
      FLATS.forEach((dia, i) => m.text(`${pre}.k${i}`, left - (compact ? 24 : 30) + i * (compact ? 7 : 8), top + ((38 - dia) * gap) / 2 + 4, '♭', { size: s.note, ink: 'ink-2', role: 'note' }));
      for (let b = Math.floor(b0 / 4) * 4 + 4; b < b1; b += 4) m.line(`${pre}.b${b}`, xOf(b) - Math.max(gap * 1.4, bw * 0.72), top, xOf(b) - Math.max(gap * 1.4, bw * 0.72), top + 4 * gap, { ink: 'ink-3', width: 1 });
      m.line(`${pre}.end`, right, top, right, top + 4 * gap, { ink: 'ink-3', width: 1 });
      // two eighths that share a beat are beamed: one stem direction, one beam, no flags
      const beamed = new Map();
      here.forEach((n, k) => { const nx = here[k + 1]; if (!n.rest && n.beats === 0.5 && Number.isInteger(n.at) && nx && !nx.rest && nx.beats === 0.5 && nx.at === n.at + 0.5) { beamed.set(n, nx); beamed.set(nx, null); } });
      if (!hideNotes) here.forEach((n) => {
        const j = v.line.indexOf(n); const x = xOf(n.at) + 2;
        if (n.rest) {
          const yy = top + gap * (n.beats >= 4 ? 1 : 2);
          if (n.beats >= 2) m.rect(`${pre}.r${j}`, x - gap * 0.6, n.beats >= 4 ? yy : yy - gap * 0.5, gap * 1.2, gap * 0.5, { ink: ink, fill: ink, width: 0.5 });
          else m.path(`${pre}.r${j}`, `M${r2(x - 2)} ${r2(top + gap * 0.8)} L${r2(x + 3)} ${r2(top + gap * 1.7)} L${r2(x - 2)} ${r2(top + gap * 2.5)} L${r2(x + 3)} ${r2(top + gap * 3.2)}`, { ink, width: 1.6 });
          return;
        }
        const ny = top + ((38 - n.dia) * gap) / 2;
        for (let d = 40; d <= n.dia; d += 2) m.line(`${pre}.lg${j}.${d}`, x - rx - 3, top + ((38 - d) * gap) / 2, x + rx + 3, top + ((38 - d) * gap) / 2, { ink: 'ink-3', width: 0.8 });
        for (let d = 28; d >= n.dia; d -= 2) m.line(`${pre}.lg${j}.${d}`, x - rx - 3, top + ((38 - d) * gap) / 2, x + rx + 3, top + ((38 - d) * gap) / 2, { ink: 'ink-3', width: 0.8 });
        const want = KEYFLAT[mod(n.dia, 7)] ?? 0;
        if (n.alter !== want) m.text(`${pre}.ac${j}`, x - rx - 8, ny + 4, n.alter === 1 ? '♯' : n.alter === -1 ? '♭' : '♮', { size: s.note, anchor: 'end', ink, role: 'note' });
        const open = n.beats >= 2;
        m.path(`${pre}.h${j}`, oval(x, ny, rx, ry, -20), { ink, width: open ? 1.4 : 0.8, ...(open ? {} : { fill: ink }) });
        const partner = beamed.get(n);
        if (partner) {
          const x2 = xOf(partner.at) + 2; const ny2 = top + ((38 - partner.dia) * gap) / 2;
          const up = (n.dia + partner.dia) / 2 < 34; const off = up ? rx * 0.92 : -rx * 0.92;
          const by = up ? Math.min(ny, ny2) - stem : Math.max(ny, ny2) + stem;
          m.line(`${pre}.st${j}`, x + off, ny, x + off, by, { ink, width: 1.1 });
          m.line(`${pre}.st${j}b`, x2 + off, ny2, x2 + off, by, { ink, width: 1.1 });
          m.line(`${pre}.bm${j}`, x + off, by, x2 + off, by, { ink, width: 3 });
        } else if (n.beats < 4 && !beamed.has(n)) {
          const up = n.dia < 34; const sx = up ? x + rx * 0.92 : x - rx * 0.92; const sy = up ? ny - stem : ny + stem;
          m.line(`${pre}.st${j}`, sx, ny, sx, sy, { ink, width: 1.1 });
          if (n.beats === 0.5) m.path(`${pre}.fl${j}`, up ? `M${r2(sx)} ${r2(sy)} Q${r2(sx + 7)} ${r2(sy + 5)} ${r2(sx + 5)} ${r2(sy + 13)}` : `M${r2(sx)} ${r2(sy)} Q${r2(sx + 7)} ${r2(sy - 5)} ${r2(sx + 5)} ${r2(sy - 13)}`, { ink, width: 1.1 });
        }
        if (n.tie) {
          const next = v.line[j + 1]; const nx = next && next.at < b1 ? xOf(next.at) + 2 - rx : right - 2;
          m.path(`${pre}.ti${j}`, `M${r2(x + rx)} ${r2(ny + ry + 2)} Q${r2((x + rx + nx) / 2)} ${r2(ny + ry + 8)} ${r2(nx)} ${r2(ny + ry + 2)}`, { ink, width: 1 });
        }
      });
      segments.push([top + lo, top + hi]);
      y = top + hi + 8;
      if (vi === 0 && intervals && shownVoices.length > 1) {
        const row = y + s.note;
        for (const iv of ivRows) {
          if (iv.at < b0 || iv.at >= b1 || iv.interval === null) continue;
          const asked = hide?.what === 'interval' && hide.at === iv.at;
          m.text(`s${si}.iv${String(iv.at).replace('.', 'h')}`, xOf(iv.at) + 2, row + (Number.isInteger(iv.at) ? 0 : s.note + 2), asked ? '?' : iv.interval, { size: s.note, anchor: 'middle', ink: asked ? 'accent-ink' : 'ink-2', weight: asked ? 700 : undefined, role: 'note' });
        }
        segments.push([y - 4, row + s.note + 6]);
        y = row + s.note + 14;
      }
    });
    if (mirrorHere) segments.forEach(([a, b], k) => m.line(`s${si}.mm${k}`, xOf(mid) + 2, a, xOf(mid) + 2, b, { ink: 'accent', width: 1.2, dash: '4 3' }));
    y += 6;
  });
  if (intervals) {
    for (const [i, row] of wrap(w.legend, compact ? 52 : 100).entries()) { m.text(`leg${i}`, s.pad, y + s.note, row, { size: s.note, ink: 'ink-3', role: 'note' }); y += s.note + 5; }
  }
  return { w: s.w, h: Math.ceil(y + s.pad), objects: m.list };
}

