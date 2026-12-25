/**
 * Pictures for states, sides and layers (docs/research/43 "A4-A8"). Pure. Each binds what it draws: a model value
 * (`from: 'model'`) or a quoted number (`from: 'quote'`); picture-checks.js holds the binding.
 *
 *   thermometer({ value, max, name, from, cites })   a column from absolute zero to the value, against `max`
 *   statePoint({ T, Tmax, s, sLo, sHi, name })        a state of a cycle: its temperature column and its place in s
 *   shareBar({ share, name, says, from })             a share of a whole (0 to 1) as the filled part of one bar
 *
 * A column is drawn only on a scale that starts at zero (an absolute temperature): its height is then a ratio a
 * reader may compare. Nothing here is drawn per lesson and nothing is generated.
 */
const r2 = (v) => Math.round(v * 100) / 100 + 0;
const P = (en, ru) => Object.freeze({ en, ru });
const need = (name, who) => { if (!name) throw new Error(`${who}: name the value it is drawn from`); };

const COL = Object.freeze({ x: 3, w: 6, top: 2, h: 24, bulb: 4.2 });

function column(value, max, ink) {
  if (!(Number.isFinite(max) && max > 0)) throw new RangeError(`thermometer: the scale's top ${max} is not a positive number`);
  if (!Number.isFinite(value)) throw new RangeError(`thermometer: ${value} is not a number`);
  const f = Math.min(1, Math.max(0, value / max));
  const y = r2(COL.top + COL.h * (1 - f));
  const x0 = COL.x; const x1 = COL.x + COL.w; const foot = COL.top + COL.h;
  return [
    { id: 'tube', kind: 'path', d: `M ${x0} ${COL.top} L ${x1} ${COL.top} L ${x1} ${foot} L ${x0} ${foot} Z`, ink: 'ink-3', fill: 'paper-lit', width: 1 },
    { id: 'column', kind: 'path', d: `M ${x0 + 1} ${y} L ${x1 - 1} ${y} L ${x1 - 1} ${foot} L ${x0 + 1} ${foot} Z`, ink, fill: ink, width: 0.6 },
    { id: 'bulb', kind: 'dot', x: COL.x + COL.w / 2, y: foot + COL.bulb - 1, r: COL.bulb, ink },
  ];
}

/** @param {{ value: number, max: number, name: string, from?: 'model'|'quote', cites?: string[], ink?: string }} o */
export function thermometer({ value, max, name, from = 'model', cites, ink = 'a' } = {}) {
  need(name, 'thermometer');
  const objects = column(value, max, ink);
  return {
    source: 'model', instrument: 'thermometer', w: 12, h: 32, objects,
    provenance: from === 'quote' ? 'a temperature quoted from the source, on a scale from absolute zero' : 'a temperature the model holds, on a scale from absolute zero',
    says: P(`${value} on a column from zero to ${max}`, `${value} на столбике от нуля до ${max}`),
    binds: [{ name, from, ...(cites ? { cites } : {}) }],
  };
}

/** @param {{ T: number, Tmax: number, s: number, sLo: number, sHi: number, name: string }} o */
export function statePoint({ T, Tmax, s, sLo, sHi, name } = {}) {
  need(name, 'statePoint');
  const objects = column(T, Tmax, 'a');
  // The state's place in s along a short rule beside the column: only its order against the other states.
  const span = sHi - sLo; const f = span > 0 ? Math.min(1, Math.max(0, (s - sLo) / span)) : 0.5;
  const x = r2(16 + f * 14);
  objects.push({ id: 's.rule', kind: 'path', d: 'M 16 28 L 30 28', ink: 'ink-3', width: 1.2 },
    { id: 's.at', kind: 'dot', x, y: 28, r: 2.6, ink: 'ink' });
  return {
    source: 'model', instrument: 'statePoint', w: 32, h: 32, objects,
    provenance: 'the state’s temperature from absolute zero and its place in entropy, as the model holds them',
    says: P(`temperature ${T} of ${Tmax}; entropy ${f < 0.5 ? 'low' : 'high'} end (order only)`, `температура ${T} из ${Tmax}; энтропия: ${f < 0.5 ? 'меньший' : 'больший'} край (только порядок)`),
    binds: [{ name, from: 'model' }],
  };
}

/** @param {{ share: number, name: string, says: { en: string, ru: string }, from?: 'model'|'quote' }} o */
export function shareBar({ share, name, says, from = 'model' } = {}) {
  need(name, 'shareBar');
  if (!Number.isFinite(share)) throw new RangeError(`shareBar: ${share} is not a share`);
  const f = Math.min(1, Math.max(0, share)); const W = 40;
  const objects = [
    { id: 'whole', kind: 'path', d: `M 1 2 L ${W - 1} 2 L ${W - 1} 8 L 1 8 Z`, ink: 'ink-3', fill: 'paper-lit', width: 1 },
    { id: 'part', kind: 'path', d: `M 1 2 L ${r2(1 + Math.max(0.8, f * (W - 2)))} 2 L ${r2(1 + Math.max(0.8, f * (W - 2)))} 8 L 1 8 Z`, ink: 'accent', fill: 'accent', width: 0.6 },
  ];
  return { source: 'model', instrument: 'shareBar', w: W, h: 10, objects, provenance: 'a share computed by the model (the whole bar is the total)', says: P(says.en, says.ru), binds: [{ name, from }] };
}
