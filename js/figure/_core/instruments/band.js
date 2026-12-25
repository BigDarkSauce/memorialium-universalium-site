/**
 * A band's quoted edges on the whole measured range, drawn tall enough to read in a header (docs/research/43
 * "Pictures"; quoted.js bandShare is the 10-unit original, kept for the narrow places that use it). Pure.
 *
 *   bandBlock({ lo, hi, from, to, quote, w? }) -> picture, 22 units high: the range as a rule with end ticks, the band
 *   as a block standing on it, from its quoted lower edge to its quoted upper edge, to scale (zero-based ranges only
 *   start at their stated minimum, never at a made-up zero).
 */
const r2 = (v) => Math.round(v * 100) / 100 + 0;
const P = (en, ru) => Object.freeze({ en, ru });

export function bandBlock({ lo, hi, from, to, quote, w = 100 }) {
  if (!quote) throw new Error('bandBlock: name the quote its edges stand in');
  if (!(hi > lo) || !(to >= from)) throw new RangeError('bandBlock: a range and a band inside it');
  const x = (v) => r2(2 + ((Math.min(Math.max(v, lo), hi) - lo) / (hi - lo)) * (w - 4));
  const objects = [
    { id: 'rule', kind: 'path', d: `M 2 20 L ${r2(w - 2)} 20`, ink: 'ink-3', width: 1.2 },
    { id: 'lo', kind: 'path', d: 'M 2 16 L 2 22', ink: 'ink-3', width: 1 },
    { id: 'hi', kind: 'path', d: `M ${r2(w - 2)} 16 L ${r2(w - 2)} 22`, ink: 'ink-3', width: 1 },
    { id: 'band', kind: 'path', d: `M ${x(from)} 2 L ${x(to)} 2 L ${x(to)} 19 L ${x(from)} 19 Z`, ink: 'ink-2', fill: 'paper-2', width: 1 },
  ];
  return {
    source: 'model', instrument: 'bandBlock', w, h: 22, objects, provenance: 'band edges quoted from the source',
    says: P(`${from} to ${to} of ${lo} to ${hi} (quoted; to scale)`, `от ${from} до ${to} из ${lo}–${hi} (цитата; в масштабе)`),
    binds: [{ name: quote, from: 'quote', cites: [quote] }],
  };
}
