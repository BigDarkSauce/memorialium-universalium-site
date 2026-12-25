/**
 * Plate kind "tiling": an original interlocking tiling (js/core/geb/tiling.js interlock): each square cell is cut by a
 * curve that a half turn about the centre carries onto itself, so the figure and the ground are the same shape and
 * fill the cell together with no gaps. Neighbouring cells are turned a quarter, as in the approved probe
 * (docs/rebuild/look/geb/app.js, "figure"). The same lines are read twice: first the dark is the figure; then the
 * colours are swapped and the old ground stands forward.
 * plate: { cells: 2..6, seed, bump: 0.1..0.35 }      step: 0 the first reading; 1 both readings
 *
 * asks (value):  { what: 'share' }      the figure's share of one cell, in percent
 *                { what: 'pieces' }     how many figure pieces one panel holds
 * asks (pick):   { what: 'motion' }     the option ('half-turn', 'quarter-turn', 'mirror', 'shift') that carries the
 *                                       figure of a cell exactly onto its ground
 */
import { tiling } from '../../../core/geb/index.js';
import { marks, sheet, wrap } from '../draw.js';

export const KIND = 'tiling';
const SAMPLES = 24;
const tileOf = (plate, cell = 100) => tiling.interlock({ cell, bump: plate.bump ?? 0.26, seed: plate.seed ?? 0, samples: SAMPLES });

export function check(plate) {
  const out = [];
  if (!(Number.isInteger(plate.cells) && plate.cells >= 2 && plate.cells <= 6)) out.push('cells is a whole number from 2 to 6');
  if (!(typeof (plate.bump ?? 0.26) === 'number' && (plate.bump ?? 0.26) >= 0.1 && (plate.bump ?? 0.26) <= 0.35)) out.push('the bump is from 0.1 to 0.35 of a cell');
  if (plate.seed !== undefined && !Number.isFinite(plate.seed)) out.push('the seed is a number');
  if (!out.length && tiling.selfCrossings(tileOf(plate).curve) !== 0) out.push('the dividing curve crosses itself');
  return out;
}

export const steps = () => 1;

const MOTIONS = Object.freeze({
  'half-turn': (c) => ([x, y]) => [c - x, c - y],
  'quarter-turn': (c) => ([x, y]) => [c - y, x],
  mirror: (c) => ([x, y]) => [x, c - y],
  shift: (c) => ([x, y]) => [x, y - c / 2],
});
const keys = (pts) => pts.map(([x, y]) => `${Math.round(x * 1e6) / 1e6},${Math.round(y * 1e6) / 1e6}`).sort().join(' ');

export function answer(plate, ask) {
  const t = tileOf(plate);
  if (ask?.what === 'share') return (100 * tiling.area(t.figure)) / (t.cell * t.cell);
  if (ask?.what === 'pieces') return plate.cells * plate.cells;
  return null;
}

/** The motion carries every corner of the figure onto a corner of the ground, and no corner is left over. */
export function test(plate, ask, value) {
  if (ask?.what !== 'motion' || !Object.hasOwn(MOTIONS, value)) return false;
  const t = tileOf(plate); const move = MOTIONS[value](t.cell);
  return keys(t.figure.map(move)) === keys(t.ground);
}

export const order = () => null;

export function facts(plate) {
  const n = plate.cells;
  return [50, 100, n, n * n, 2 * n * n, 2, 180, 90];
}

const r2 = (v) => Math.round(v * 100) / 100;
const pathOf = (pts, close) => `M${pts.map(([x, y]) => `${r2(x)} ${r2(y)}`).join(' L')}${close ? ' Z' : ''}`;
const WORDS = {
  en: ['the dark reads as the figure', 'the same lines, colours swapped: the old ground stands forward'],
  ru: ['тёмное читается как фигура', 'те же линии, цвета поменяны: вперёд выходит прежний фон'],
};
const FILLS = [{ figure: 'ink-2', ground: 'a-wash' }, { figure: 'a-wash', ground: 'ink-2' }];

export function draw(plate, { step = 1, compact = false, lang = 'en' }) {
  const s = sheet(compact); const n = plate.cells;
  const panelW = compact ? s.w - 2 * s.pad : (s.w - 2 * s.pad - 40) / 2;
  const c = panelW / n; const t = tileOf(plate, c);
  const rot = (pts, k) => pts.map(([x, y]) => (k ? [c - y, x] : [x, y]));
  const words = WORDS[lang] ?? WORDS.en;
  const lists = []; let bottom = 0;
  [0, 1].forEach((pi) => {
    const m = marks(`p${pi}`);
    const ox = compact ? s.pad : s.pad + pi * (panelW + 40);
    const labelRows = wrap(words[pi], Math.floor(panelW / (s.note * 0.56)));
    const oy = compact ? s.pad + pi * (panelW + 22 + labelRows.length * (s.note + 4) + 10) : s.pad;
    const shown = pi <= step;
    if (shown) {
      for (let i = 0; i < n; i += 1) for (let j = 0; j < n; j += 1) {
        const k = (i + j) % 2; const at = (pts) => rot(pts, k).map(([x, y]) => [ox + i * c + x, oy + j * c + y]);
        m.path(`f${i}.${j}`, pathOf(at(t.figure), true), { ink: 'ink-3', width: 0.4, fill: FILLS[pi].figure });
        m.path(`g${i}.${j}`, pathOf(at(t.ground), true), { ink: 'ink-3', width: 0.4, fill: FILLS[pi].ground });
        m.path(`c${i}.${j}`, pathOf(at(t.curve), false), { ink: 'ink', width: 1.2 });
      }
    }
    m.rect('frame', ox, oy, panelW, panelW, { ink: shown ? 'ink' : 'rule-soft', width: 1.2 });
    let y = oy + panelW + 8;
    labelRows.forEach((row, k) => { y += s.note + 4; if (shown) m.text(`label${k}`, ox, y, row, { size: s.note, ink: 'ink-2', role: 'note' }); });
    bottom = Math.max(bottom, y);
    lists.push(...m.list);
  });
  return { w: s.w, h: Math.ceil(bottom + s.pad), objects: lists };
}
