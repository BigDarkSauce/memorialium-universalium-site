/**
 * Isotype counts (docs/research/39 §1, 43 "Pictures"): one mark per counted unit, as a quote counts them. Pure.
 *
 *   isotype({ rows: [{ n, shape: 'dot'|'square', name, ink? }], quote, says }) -> picture
 *
 * Rows differ by shape as well as by ink (never by colour alone). A mark is one unit, never a scaled amount, so the
 * picture can only show whole counts of up to 24 a row; larger counts belong to a bar, not to marks.
 */
const r2 = (v) => Math.round(v * 100) / 100 + 0;
const STEP = 9; const ROW = 12; const MAX = 24;

export function isotype({ rows, quote, says }) {
  if (!quote) throw new Error('isotype: name the quote its counts stand in');
  if (!Array.isArray(rows) || !rows.length || rows.some((r) => !Number.isInteger(r.n) || r.n < 1 || r.n > MAX || !r.name)) throw new RangeError(`isotype: whole counts from 1 to ${MAX}, each row named`);
  const objects = [];
  rows.forEach((r, i) => {
    const y = 6 + i * ROW;
    for (let k = 0; k < r.n; k += 1) {
      const x = 5 + k * STEP;
      objects.push(r.shape === 'square'
        ? { id: `${r.name}.${k}`, kind: 'path', d: `M ${r2(x - 3.4)} ${r2(y - 3.4)} L ${r2(x + 3.4)} ${r2(y - 3.4)} L ${r2(x + 3.4)} ${r2(y + 3.4)} L ${r2(x - 3.4)} ${r2(y + 3.4)} Z`, ink: r.ink ?? 'b-ink', fill: r.ink ?? 'b-ink', width: 1 }
        : { id: `${r.name}.${k}`, kind: 'dot', x, y, r: 3.6, ink: r.ink ?? 'ink' });
    }
  });
  const wide = Math.max(...rows.map((r) => r.n));
  return {
    source: 'model', instrument: 'isotype', w: 10 + (wide - 1) * STEP, h: rows.length * ROW, objects,
    provenance: 'counts quoted from the source, one mark each', says,
    binds: [{ name: quote, from: 'quote', cites: [quote] }],
  };
}
