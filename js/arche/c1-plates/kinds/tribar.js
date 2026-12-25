/**
 * Plate kind "tribar": the impossible tribar, ported from the owner-approved look probe (docs/rebuild/look/geb/app.js),
 * computed by js/core/geb/tiling.js tribar: n unit cubes per bar along x, y and z. In isometric view the far end of the
 * last bar lands on the start of the first (the loop closes on paper); turned a little, the same cubes show the gap.
 * plate: { n: 6 }   step 0: the isometric view; 1: the turned view, its two ends marked; 2: the gap measured in edges
 *
 * asks (value):  { what: 'gap' }     how far apart the two ends are in space, in cube edges ((n − 1)√3)
 *                { what: 'cubes' }   how many cubes the three bars hold
 */
import { tiling } from '../../../core/geb/index.js';
import { marks, sheet, widthOf, say } from '../draw.js';

export const KIND = 'tribar';
const TURNED = Object.freeze({ axes: { x: [1, 0.25], y: [-0.05, -1], z: [-0.6, 0.55] }, depth: [1, 1.2, 0.8] });
const TONE = Object.freeze({ x: 'paper-lit', y: 'c-wash', z: 'b' });
const W = {
  iso: { en: 'isometric view: three bars, a triangle', ru: 'в изометрии: три бруса, треугольник' },
  isoShort: { en: 'isometric: a triangle', ru: 'в изометрии: треугольник' },
  turned: { en: 'the same cubes, turned a little', ru: 'те же кубы, чуть повёрнуты' },
  gap: { en: 'the gap', ru: 'разрыв' },
  edges: { en: 'edges', ru: 'рёбер' },
};

export function check(plate) {
  return Number.isInteger(plate.n) && plate.n >= 3 && plate.n <= 9 ? [] : ['a tribar has 3 to 9 cubes a bar'];
}

export const steps = () => 2;
const gapOf = (plate) => tiling.tribar({ n: plate.n, unit: 1 }).gapInSpace;

export function answer(plate, ask) {
  if (ask?.what === 'gap') return gapOf(plate);
  if (ask?.what === 'cubes') return tiling.tribar({ n: plate.n, unit: 1 }).cubes;
  return null;
}
export const test = () => false;
export const order = () => null;

export function facts(plate) {
  const g = gapOf(plate);
  return [plate.n, plate.n - 1, 3, tiling.tribar({ n: plate.n, unit: 1 }).cubes, g, Math.round(g * 100) / 100];
}

/** A view scaled into a box of width bw, its top-left at (ox, oy): { tri, shift, w, h }. */
function fitted(n, opts, bw, maxH) {
  const one = tiling.tribar({ n, unit: 1, ...opts });
  const unit = Math.min(bw / (one.box.x1 - one.box.x0), maxH / (one.box.y1 - one.box.y0));
  const tri = tiling.tribar({ n, unit, ...opts });
  return { tri, w: tri.box.x1 - tri.box.x0, h: tri.box.y1 - tri.box.y0 };
}

function paint(m, key, view, ox, oy) {
  const sx = ox - view.tri.box.x0; const sy = oy - view.tri.box.y0;
  view.tri.rhombi.forEach((r, i) => m.poly(`${key}${i}`, r.points.map(([x, y]) => [x + sx, y + sy]), { ink: TONE[r.tone], fill: TONE[r.tone], width: 0.7 }));
  return ([x, y]) => [x + sx, y + sy];
}

export function draw(plate, { step = 2, compact = false, hide = null, lang = 'en' }) {
  const s = sheet(compact); const m = marks('k');
  const half = compact ? s.w - 2 * s.pad - 60 : (s.w - 2 * s.pad) / 2 - 50;
  const main = fitted(plate.n, {}, half, compact ? 260 : 300);
  const mx = compact ? (s.w - main.w) / 2 : s.pad + 20; const my = s.pad + 6;
  paint(m, 'm', main, mx, my);
  m.text('ml', compact ? s.pad : mx, my + main.h + 22, say(compact ? W.isoShort : W.iso, lang), { size: s.note, ink: 'ink-3', role: 'note' });
  let bottom = my + main.h + 30;
  if (step >= 1) {
    const other = fitted(plate.n, TURNED, compact ? half * 0.8 : half * 0.8, compact ? 240 : 280);
    const ox = compact ? (s.w - other.w) / 2 + 30 : s.w / 2 + 70; const oy = compact ? bottom + 24 : s.pad + 30;
    const at = paint(m, 'o', other, ox, oy);
    const [sx, sy] = at(other.tri.ends.start); const [ex, ey] = at(other.tri.ends.end);
    m.line('gap', sx, sy, ex, ey, { ink: 'accent', width: 1.5, dash: '6 4' });
    m.dot('g0', sx, sy, 4, { ink: 'accent' }); m.dot('g1', ex, ey, 4, { ink: 'accent' });
    const lx = Math.min(sx, ex) - 10; const ly = (sy + ey) / 2 + 4;
    const gw = widthOf(say(W.gap, lang), s.note);
    const left = lx - gw >= s.pad;
    const tx = left ? lx : Math.max(sx, ex) + 10;
    m.text('gl', tx, ly, say(W.gap, lang), { size: s.note, anchor: left ? 'end' : 'start', ink: 'accent-ink', weight: 700, role: 'note' });
    if (step >= 2 && hide?.what !== 'gap') {
      const g = gapOf(plate).toFixed(2);
      m.text('gv', tx, ly + 18, `${plate.n - 1}√3 ≈ ${lang === 'ru' ? g.replace('.', ',') : g}`, { size: s.note, anchor: left ? 'end' : 'start', ink: 'accent-ink', role: 'note', lang: 'zxx' });
      m.text('gu', tx, ly + 34, say(W.edges, lang), { size: s.note, anchor: left ? 'end' : 'start', ink: 'accent-ink', role: 'note' });
    }
    m.text('ol', compact ? s.pad : ox, oy + other.h + 22, say(W.turned, lang), { size: s.note, ink: 'ink-3', role: 'note' });
    bottom = Math.max(bottom, oy + other.h + 30);
  }
  return { w: s.w, h: Math.ceil(bottom + s.pad), objects: m.list };
}
