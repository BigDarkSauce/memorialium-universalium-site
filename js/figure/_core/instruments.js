/**
 * Instruments: parametric node pictures drawn by code (docs/research/42 §1, 41). Pure.
 * A lesson's typed spec picks an instrument and binds it to a model value or a quoted number; nothing is drawn per
 * lesson and nothing is generated. Each returns a picture (see node-pictures.js) plus `instrument` and
 * `binds: [{ name, from: 'model'|'quote', cites? }]`, which picture-checks.js holds against what the model and the
 * quotes actually give.
 *
 * Direction-only instruments (gauge, vessel, wall, beadRow, rangeArc, blade, stack, drops) move by one fixed step
 * for a computed direction and say "direction only": they never invent a magnitude or a scale.
 */
import { torso, hands } from './instruments-body.js';

export { torso, hands };
const r2 = (v) => Math.round(v * 100) / 100;
const P = (en, ru) => Object.freeze({ en, ru });
const STEP = Object.freeze({ up: 1, down: -1, none: 0, mixed: 0 });
const WORD = Object.freeze({ up: P('rises', 'растёт'), down: P('falls', 'падает'), none: P('unchanged', 'без изменений'), mixed: P('pulled both ways', 'тянут в обе стороны') });

/** Polyline through an arc (paths are absolute M/L only, so they stay movable). Angles in degrees, 0 = east, y down. */
export function arcPath(cx, cy, r, a0, a1, n = 10) {
  const pts = [];
  for (let i = 0; i <= n; i += 1) {
    const a = ((a0 + (a1 - a0) * (i / n)) * Math.PI) / 180;
    pts.push(`${r2(cx + r * Math.cos(a))} ${r2(cy + r * Math.sin(a))}`);
  }
  return `M ${pts.join(' L ')}`;
}

function directional(instrument, dir, name, objects, w, h, subject) {
  const d = Object.hasOwn(STEP, dir) ? dir : 'none';
  return {
    source: 'model', instrument, w, h, objects,
    provenance: 'direction computed by the model; one fixed step, not a magnitude',
    says: P(`${subject.en} ${WORD[d].en} (direction only)`, `${subject.ru}: ${WORD[d].ru} (только направление)`),
    binds: [{ name: name ?? instrument, from: 'model' }],
  };
}
const sOf = (dir) => STEP[dir] ?? 0;
const mark = (dir, x, y) => (dir === 'up' || dir === 'down'
  ? [{ id: 'dir', kind: 'path', d: dir === 'up' ? `M ${x - 4} ${y + 3} L ${x} ${y - 3} L ${x + 4} ${y + 3}` : `M ${x - 4} ${y - 3} L ${x} ${y + 3} L ${x + 4} ${y - 3}`, ink: 'accent-ink', width: 2 }]
  : []);

/** A needle dial (pH, a concentration): the needle leans one step toward the computed direction. */
export function gauge({ dir = 'none', name, subject = P('the reading', 'показание') } = {}) {
  const s = sOf(dir); const cx = 28; const cy = 30; const R = 24;
  const objects = [{ id: 'dial', kind: 'path', d: arcPath(cx, cy, R, 180, 360, 12), ink: 'ink-3', width: 1.6 }];
  for (let t = 0; t <= 4; t += 1) {
    const a = ((180 + t * 45) * Math.PI) / 180;
    objects.push({ id: `t${t}`, kind: 'path', d: `M ${r2(cx + (R - 5) * Math.cos(a))} ${r2(cy + (R - 5) * Math.sin(a))} L ${r2(cx + R * Math.cos(a))} ${r2(cy + R * Math.sin(a))}`, ink: 'ink-3', width: 1.2 });
  }
  const needle = (deg, id, ink, dash) => {
    const a = ((270 + deg) * Math.PI) / 180;
    return { id, kind: 'path', d: `M ${cx} ${cy} L ${r2(cx + (R - 3) * Math.cos(a))} ${r2(cy + (R - 3) * Math.sin(a))}`, ink, width: 2.4, ...(dash ? { dash } : {}) };
  };
  if (dir === 'mixed') objects.push(needle(-35, 'n1', 'ink', null), needle(35, 'n2', 'ink-3', '3 2'));
  else objects.push(needle(s * 40, 'needle', s ? 'ink' : 'ink-3', s ? null : '3 2'));
  if (s) objects.push({ id: 'ghost', kind: 'path', d: `M ${cx} ${cy} L ${cx} ${cy - R + 6}`, ink: 'ink-4', width: 1.2, dash: '2 2' });
  objects.push({ id: 'hub', kind: 'dot', x: cx, y: cy, r: 2.8, ink: 'ink' });
  return directional('gauge', dir, name, objects, 56, 34, subject);
}

/** A vessel whose level is a stock: one step above or below its rest line. */
export function vessel({ dir = 'none', name, subject = P('the stock', 'запас') } = {}) {
  const level = 22 - sOf(dir) * 8;
  const objects = [
    { id: 'liquid', kind: 'path', d: `M 6 ${level} L 34 ${level} L 34 34 L 6 34 Z`, ink: 'accent', fill: 'accent-wash', width: 1 },
    { id: 'rest', kind: 'path', d: 'M 2 22 L 38 22', ink: 'ink-4', width: 1, dash: '2 2' },
    { id: 'wall', kind: 'path', d: 'M 6 4 L 6 34 L 34 34 L 34 4', ink: 'ink', width: 2 },
    ...mark(dir, 46, 18),
  ];
  return directional('vessel', dir, name, objects, 52, 36, subject);
}

/** A curved wall (shell, membrane, insulation) whose thickness takes one step with the direction. */
export function wall({ dir = 'none', name, subject = P('the wall', 'стенка') } = {}) {
  const t = 6 + sOf(dir) * 4; const R = 30;
  const outer = arcPath(30, 34, R, 200, 340, 10).slice(2);
  const inner = arcPath(30, 34, R - t, 340, 200, 10).slice(2);
  const objects = [
    { id: 'shell', kind: 'path', d: `M ${outer} L ${inner} Z`, ink: 'ink', fill: 'paper-2', width: 1.6 },
    { id: 'rest', kind: 'path', d: arcPath(30, 34, R - 6, 200, 340, 10), ink: 'ink-4', width: 1, dash: '2 2' },
    ...mark(dir, 58, 12),
  ];
  return directional('wall', dir, name, objects, 64, 36, subject);
}

/** A row of beads (ions, molecules): beads leave (ghosted) or join with the direction. */
export function beadRow({ dir = 'none', name, n = 5, subject = P('the count', 'количество'), ink = 'c' } = {}) {
  const s = sOf(dir); const lost = s < 0 ? 2 : 0; const extra = s > 0 ? 2 : 0;
  const objects = [];
  for (let i = 0; i < n + extra; i += 1) {
    const gone = i >= n - lost && i < n; const added = i >= n;
    objects.push({ id: `b${i}`, kind: 'dot', x: 6 + i * 10, y: 12 + (gone ? -6 : 0), r: gone ? 2.4 : 4, ink: gone ? 'ink-4' : added ? 'accent' : ink });
  }
  return directional('beadRow', dir, name, objects, Math.max(52, 12 + (n + extra) * 10), 20, subject);
}

/** A sensing range: an eye with arcs; arcs drop or join with the direction. */
export function rangeArc({ dir = 'none', name, subject = P('the range', 'дальность') } = {}) {
  const k = 3 + sOf(dir);
  const objects = [{ id: 'body', kind: 'path', d: 'M 2 14 Q 12 4 22 14 Q 12 24 2 14 Z M 22 14 L 28 8 L 28 20 Z', ink: 'ink', fill: 'paper-2', width: 1.4 },
    { id: 'eye', kind: 'dot', x: 8, y: 13, r: 1.6, ink: 'ink' }];
  for (let i = 0; i < 4; i += 1) {
    const on = i < k;
    objects.push({ id: `a${i}`, kind: 'path', d: arcPath(26, 14, 6 + i * 6, -40, 40, 6), ink: on ? 'b' : 'ink-4', width: on ? 1.8 : 1, ...(on ? {} : { dash: '2 2' }) });
  }
  return directional('rangeArc', dir, name, objects, 52, 28, subject);
}

/** A blade (seagrass, a plant) whose height takes one step with the direction. */
export function blade({ dir = 'none', name, subject = P('growth', 'рост') } = {}) {
  const top = 12 - sOf(dir) * 8;
  const objects = [
    { id: 'ground', kind: 'path', d: 'M 0 34 L 36 34', ink: 'ink-3', width: 1.4 },
    { id: 'rest', kind: 'path', d: 'M 4 12 L 32 12', ink: 'ink-4', width: 1, dash: '2 2' },
    { id: 'blade', kind: 'path', d: `M 14 34 Q 10 ${r2((34 + top) / 2)} 18 ${top} Q 18 ${r2((34 + top) / 2)} 20 34 Z`, ink: 'c-ink', fill: 'c-wash', width: 1.4 },
    { id: 'blade2', kind: 'path', d: `M 22 34 Q 26 ${r2((34 + top + 8) / 2)} 28 ${top + 8}`, ink: 'c-ink', width: 1.6 },
    ...mark(dir, 40, 14),
  ];
  return directional('blade', dir, name, objects, 46, 36, subject);
}

/** A stack (a queue, a backlog): one block more or less than its rest height. */
export function stack({ dir = 'none', name, subject = P('the queue', 'очередь') } = {}) {
  const n = 3 + sOf(dir) * 2;
  const objects = [{ id: 'base', kind: 'path', d: 'M 0 34 L 34 34', ink: 'ink-3', width: 1.4 },
    { id: 'rest', kind: 'path', d: 'M 0 19 L 34 19', ink: 'ink-4', width: 1, dash: '2 2' }];
  for (let i = 0; i < n; i += 1) objects.push({ id: `k${i}`, kind: 'path', d: `M 6 ${33 - i * 5} L 28 ${33 - i * 5} L 28 ${29 - i * 5} L 6 ${29 - i * 5} Z`, ink: 'ink', fill: i >= 3 ? 'accent-wash' : 'paper-2', width: 1.2 });
  return directional('stack', dir, name, [...objects, ...mark(dir, 42, 14)], 48, 36, subject);
}

/** Falling drops (losses, leaks): more or fewer than at rest. */
export function drops({ dir = 'none', name, subject = P('losses', 'потери') } = {}) {
  const n = 2 + sOf(dir) * 2;
  const objects = [{ id: 'lip', kind: 'path', d: 'M 2 6 L 36 6', ink: 'ink', width: 2 }];
  for (let i = 0; i < Math.max(1, n); i += 1) {
    const x = 6 + i * 8; const y = 14 + (i % 2) * 10;
    objects.push({ id: `d${i}`, kind: 'path', d: `M ${x} ${y - 5} Q ${x + 4} ${y + 1} ${x} ${y + 3} Q ${x - 4} ${y + 1} ${x} ${y - 5} Z`, ink: 'b-ink', fill: 'b-wash', width: 1.2 });
  }
  return directional('drops', dir, name, [...objects, ...mark(dir, 44, 16)], 50, 32, subject);
}

/**
 * The law of cosines as a triangle: sides σ1 = σ2 at the angle arccos ρ; the third side is σD. A slipped sign
 * (2σ²(1+ρ)) draws the side the slip claims beside the true one, so the error is a visibly wrong length.
 */
export function lawOfCosines({ rho, slip = false, cites, L = 46, from = 'quote', name = 'r' } = {}) {
  if (!Array.isArray(cites) || !cites.length) throw new Error('lawOfCosines: rho must cite the model value or quote it comes from');
  if (!(Math.abs(rho) <= 1)) throw new RangeError(`lawOfCosines: rho ${rho} is not a correlation`);
  const th = Math.acos(rho); const ox = 6; const oy = 40;
  const A = [ox + L, oy]; const B = [r2(ox + L * Math.cos(th)), r2(oy - L * Math.sin(th))];
  const objects = [
    { id: 's1', kind: 'path', d: `M ${ox} ${oy} L ${A[0]} ${A[1]}`, ink: 'a', width: 2.4 },
    { id: 's2', kind: 'path', d: `M ${ox} ${oy} L ${B[0]} ${B[1]}`, ink: 'b', width: 2.4 },
    { id: 'angle', kind: 'path', d: arcPath(ox, oy, 14, -((th * 180) / Math.PI), 0, 6), ink: 'ink-3', width: 1.2 },
    { id: 'sD', kind: 'path', d: `M ${A[0]} ${A[1]} L ${B[0]} ${B[1]}`, ink: slip ? 'ink-3' : 'accent-ink', width: 3 },
  ];
  let w = ox + L + 6;
  if (slip) {
    const C = [r2(ox - L * Math.cos(th)), r2(oy - L * Math.sin(th))];
    const shift = Math.max(0, -C[0] + 4);
    for (const o of objects) o.d = shiftX(o.d, shift);
    objects.push({ id: 'mirror', kind: 'path', d: shiftX(`M ${ox} ${oy} L ${C[0]} ${C[1]}`, shift), ink: 'ink-4', width: 1.4, dash: '3 2' },
      { id: 'claimed', kind: 'path', d: shiftX(`M ${A[0]} ${A[1]} L ${C[0]} ${C[1]}`, shift), ink: 'b-ink', width: 2.4, dash: '5 3' });
    w += shift;
  }
  const deg = Math.round((th * 180) / Math.PI);
  return {
    source: 'parametric', instrument: 'lawOfCosines', w: r2(w), h: 44, objects, cites,
    provenance: `drawn from ρ = ${rho} (σ₁ = σ₂, angle arccos ρ ≈ ${deg}°)`,
    says: slip
      ? P(`the slipped sign claims the long dashed side, not σD (angle ≈ ${deg}°)`, `ошибка знака даёт длинную штриховую сторону вместо σD (угол ≈ ${deg}°)`)
      : P(`σD is the third side of a triangle with angle arccos ρ ≈ ${deg}°`, `σD — третья сторона треугольника с углом arccos ρ ≈ ${deg}°`),
    binds: [{ name, from, cites }],
  };
}
const shiftX = (d, dx) => (dx ? d.replace(/(-?\d+(?:\.\d+)?) (-?\d+(?:\.\d+)?)/g, (m, x, y) => `${r2(Number(x) + dx)} ${y}`) : d);

/** A beam balance tipped by the computed support / undermine counts; qualifications hang at the pivot. */
export function balance({ supports = 0, qualifies = 0, undermines = 0, name = 'relations' } = {}) {
  const tilt = Math.max(-18, Math.min(18, (supports - undermines) * 6)) * (Math.PI / 180);
  const cx = 32; const cy = 12; const half = 24;
  const L = [r2(cx - half * Math.cos(tilt)), r2(cy + half * Math.sin(tilt))];
  const R = [r2(cx + half * Math.cos(tilt)), r2(cy - half * Math.sin(tilt))];
  const objects = [
    { id: 'post', kind: 'path', d: `M ${cx} ${cy} L ${cx} 38 M ${cx - 8} 38 L ${cx + 8} 38`, ink: 'ink-3', width: 1.6 },
    { id: 'beam', kind: 'path', d: `M ${L[0]} ${L[1]} L ${R[0]} ${R[1]}`, ink: 'ink', width: 2.2 },
  ];
  const pan = (id, [x, y], n, ink) => {
    objects.push({ id, kind: 'path', d: `M ${x - 9} ${y + 10} L ${x + 9} ${y + 10} M ${x} ${y} L ${x - 7} ${y + 10} M ${x} ${y} L ${x + 7} ${y + 10}`, ink: 'ink-3', width: 1.2 });
    for (let i = 0; i < n; i += 1) objects.push({ id: `${id}${i}`, kind: 'path', d: `M ${r2(x - 8 + (i % 4) * 4.4)} ${r2(y + 9 - Math.floor(i / 4) * 4)} L ${r2(x - 4.6 + (i % 4) * 4.4)} ${r2(y + 9 - Math.floor(i / 4) * 4)} L ${r2(x - 4.6 + (i % 4) * 4.4)} ${r2(y + 5.6 - Math.floor(i / 4) * 4)} L ${r2(x - 8 + (i % 4) * 4.4)} ${r2(y + 5.6 - Math.floor(i / 4) * 4)} Z`, ink, fill: ink, width: 0.8 });
  };
  pan('s', L, supports, 'a'); pan('u', R, undermines, 'b');
  for (let i = 0; i < qualifies; i += 1) objects.push({ id: `q${i}`, kind: 'path', d: `M ${cx - 3 + i * 6} ${cy + 6} L ${cx - 3 + i * 6} ${cy + 12} Q ${cx - 3 + i * 6} ${cy + 15} ${cx + i * 6} ${cy + 15}`, ink: 'd', width: 1.4 });
  objects.push({ id: 'pivot', kind: 'dot', x: cx, y: cy, r: 2.6, ink: 'ink' });
  const en = `${supports} support, ${qualifies} qualify, ${undermines} undermine`;
  const ru = `${supports} подкрепл., ${qualifies} уточн., ${undermines} подрыв.`;
  return { source: 'model', instrument: 'balance', w: 64, h: 40, objects, provenance: 'counts computed from the lesson’s relations', says: P(`${en} (counts, not weights of evidence)`, `${ru} (счёт, не вес доказательств)`), binds: [{ name, from: 'model' }] };
}

/** A battery with n cells (ATP): charged cells filled, spent cells hollow. */
export function battery({ n, charged = true, name = 'ATP' } = {}) {
  const objects = [{ id: 'case', kind: 'path', d: `M 2 4 L ${6 + n * 7} 4 L ${6 + n * 7} 20 L 2 20 Z M ${6 + n * 7} 9 L ${9 + n * 7} 9 L ${9 + n * 7} 15 L ${6 + n * 7} 15`, ink: 'ink', width: 1.6 }];
  for (let i = 0; i < n; i += 1) objects.push({ id: `c${i}`, kind: 'path', d: `M ${5 + i * 7} 7 L ${10 + i * 7} 7 L ${10 + i * 7} 17 L ${5 + i * 7} 17 Z`, ink: charged ? 'e-ink' : 'ink-4', ...(charged ? { fill: 'e' } : { dash: '2 2' }), width: 1 });
  return { source: 'model', instrument: 'battery', w: 12 + n * 7, h: 24, objects, provenance: 'count from the lesson’s stated equation', says: P(`${n} ${name} ${charged ? 'charged' : 'spent'}`, `${n} ${name} ${charged ? 'заряжено' : 'разряжено'}`), binds: [{ name, from: 'model' }] };
}

/** A shuttle cart carrying n hydride loads (NADPH): loaded or empty. */
export function shuttle({ n, loaded = true, name = 'NADPH' } = {}) {
  const w = 14 + n * 6;
  const objects = [{ id: 'cart', kind: 'path', d: `M 2 10 L ${w - 2} 10 L ${w - 6} 20 L 6 20 Z`, ink: 'ink', fill: 'paper-2', width: 1.6 },
    { id: 'w1', kind: 'dot', x: 9, y: 22, r: 2.2, ink: 'ink' }, { id: 'w2', kind: 'dot', x: w - 9, y: 22, r: 2.2, ink: 'ink' }];
  for (let i = 0; i < n; i += 1) objects.push({ id: `h${i}`, kind: 'dot', x: 9 + i * 6, y: 6, r: 2.4, ink: loaded ? 'd' : 'ink-4' });
  return { source: 'model', instrument: 'shuttle', w, h: 26, objects, provenance: 'count from the lesson’s stated equation', says: P(`${n} ${name} ${loaded ? 'loaded' : 'unloaded'}`, `${n} ${name} ${loaded ? 'нагружено' : 'разгружено'}`), binds: [{ name, from: 'model' }] };
}

/** A position in an order (an event, a step): the done steps solid, this one ringed, the rest hollow. */
export function sequence({ at, of, name = 'order' } = {}) {
  const objects = [{ id: 'line', kind: 'path', d: `M 4 8 L ${4 + (of - 1) * 9} 8`, ink: 'ink-4', width: 1.2 }];
  for (let i = 0; i < of; i += 1) objects.push({ id: `s${i}`, kind: 'dot', x: 4 + i * 9, y: 8, r: i === at ? 3.6 : 2.2, ink: i < at ? 'ink-2' : i === at ? 'accent' : 'ink-4' });
  return { source: 'model', instrument: 'sequence', w: 8 + (of - 1) * 9, h: 16, objects, provenance: 'position in the stated order', says: P(`step ${at + 1} of ${of}`, `шаг ${at + 1} из ${of}`), binds: [{ name, from: 'model' }] };
}

/** A flame (a burn rate): one step taller or shorter than at rest. */
export function flame({ dir = 'none', name, subject = P('burning', 'горение') } = {}) {
  const top = 14 - sOf(dir) * 8;
  const mid = r2((top + 34) / 2);
  const objects = [
    { id: 'rest', kind: 'path', d: 'M 4 14 L 40 14', ink: 'ink-4', width: 1, dash: '2 2' },
    { id: 'outer', kind: 'path', d: `M 22 ${top} Q 36 ${mid} 30 34 L 14 34 Q 8 ${mid} 22 ${top} Z`, ink: 'b-ink', fill: 'b-wash', width: 1.6 },
    { id: 'inner', kind: 'path', d: `M 22 ${r2(top + 10)} Q 28 ${r2(mid + 4)} 26 34 L 18 34 Q 16 ${r2(mid + 4)} 22 ${r2(top + 10)} Z`, ink: 'b', fill: 'b', width: 1 },
    { id: 'base', kind: 'path', d: 'M 6 36 L 38 36', ink: 'ink-2', width: 2.4 },
    ...mark(dir, 48, 16),
  ];
  return directional('flame', dir, name, objects, 54, 38, subject);
}
