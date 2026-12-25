/**
 * Instruments drawn from numbers (docs/research/42 §1, 41). Pure. Every number drawn is bound: a model value
 * (`from: 'model'`) or a number that stands in a quote (`from: 'quote'`), and the picture names it in `binds`.
 *
 *   quotedScale({ lo, hi, marks, span, target, binds })  quoted values on a short scale (coverage, an interval)
 *   ratioBars({ bars, binds, cites })                      computed lengths side by side (a derivation's terms)
 *   scatter({ rho, binds, cites })                         a cloud whose spread follows a correlation
 */
const r2 = (v) => Math.round(v * 100) / 100;
const P = (en, ru) => Object.freeze({ en, ru });
const need = (binds, who) => { if (!Array.isArray(binds) || !binds.length) throw new Error(`${who}: name the values it is drawn from`); return binds; };

/**
 * @param {{ lo: number, hi: number, marks?: number[], span?: [number, number]|null, target?: number|null,
 *   binds: Array<{ name: string, from: 'model'|'quote', cites?: string[] }>, says: { en: string, ru: string } }} o
 */
export function quotedScale({ lo, hi, marks = [], span = null, target = null, binds, says }) {
  need(binds, 'quotedScale');
  const W = 80; const x = (v) => r2(4 + ((v - lo) / (hi - lo)) * (W - 8));
  const objects = [{ id: 'axis', kind: 'path', d: `M 4 18 L ${W - 4} 18`, ink: 'ink-3', width: 1.4 }];
  for (const v of [lo, hi]) objects.push({ id: `end${v}`, kind: 'path', d: `M ${x(v)} 15 L ${x(v)} 21`, ink: 'ink-3', width: 1.2 });
  if (target !== null) objects.push({ id: 'target', kind: 'path', d: `M ${x(target)} 4 L ${x(target)} 26`, ink: 'accent-ink', width: 1.6, dash: '3 2' });
  if (span) objects.push({ id: 'span', kind: 'path', d: `M ${x(span[0])} 12 L ${x(span[0])} 18 L ${x(span[1])} 18 L ${x(span[1])} 12`, ink: 'a-ink', width: 2.6 });
  marks.forEach((v, i) => objects.push({ id: `m${i}`, kind: 'dot', x: x(v), y: 18, r: 4, ink: target !== null && v < target - 0.5 ? 'b' : 'c' }));
  return { source: 'model', instrument: 'quotedScale', w: W, h: 28, objects, provenance: 'numbers quoted from the source', says: P(says.en, says.ru), binds, cites: binds.flatMap((b) => b.cites ?? []) };
}

/** @param {{ bars: Array<{ v: number, ink?: string }>, binds: object[], says: object, max?: number }} o */
export function ratioBars({ bars, binds, says, max }) {
  need(binds, 'ratioBars');
  const top = max ?? Math.max(...bars.map((b) => Math.abs(b.v)), 1e-9);
  // A labelled bar names its term at 12 units beside it; such a picture keeps its size (node.js never enlarges words).
  const labelled = bars.some((b) => b.label); const step = labelled ? 15 : 9; const bh = labelled ? 10 : 6;
  const W = labelled ? 120 : 84; const L = labelled ? 72 : W - 6;
  const objects = [{ id: 'zero', kind: 'path', d: `M 2 1 L 2 ${bars.length * step + 1}`, ink: 'ink-3', width: 1.2 }];
  bars.forEach((b, i) => {
    const len = r2(Math.max(1.5, (Math.abs(b.v) / top) * L));
    const y = 2 + i * step;
    objects.push({ id: `b${i}`, kind: 'path', d: `M 3 ${y} L ${r2(3 + len)} ${y} L ${r2(3 + len)} ${y + bh} L 3 ${y + bh} Z`, ink: `${b.ink ?? 'a'}-ink`, fill: b.ink ?? 'a', width: 0.8 });
    if (b.label) objects.push({ id: `t${i}`, kind: 'text', x: r2(len + 8), y: r2(y + bh - 1), text: b.label, size: 12, anchor: 'start', ink: 'ink-2', role: 'note' });
  });
  return { source: 'model', instrument: 'ratioBars', w: W, h: bars.length * step + 2, objects, provenance: 'lengths computed by the model from the lesson’s values', says: P(says.en, says.ru), binds };
}

/** A deterministic cloud of 16 points with correlation about rho (no random source). */
export function scatter({ rho, binds, says }) {
  need(binds, 'scatter');
  if (!(Math.abs(rho) <= 1)) throw new RangeError(`scatter: rho ${rho} is not a correlation`);
  const off = Math.sqrt(1 - rho * rho);
  const objects = [{ id: 'axes', kind: 'path', d: 'M 2 2 L 2 34 L 50 34', ink: 'ink-3', width: 1.2 }];
  for (let i = 0; i < 16; i += 1) {
    const u = (i - 7.5) / 7.5; const e = Math.sin(i * 2.399) * 0.9;
    const xv = u; const yv = rho * u + off * e;
    objects.push({ id: `p${i}`, kind: 'dot', x: r2(26 + xv * 20), y: r2(18 - yv * 13), r: 1.8, ink: 'ink-2' });
  }
  return { source: 'model', instrument: 'scatter', w: 52, h: 36, objects, provenance: 'spread drawn from the model’s correlation (points schematic)', says: P(says.en, says.ru), binds };
}
