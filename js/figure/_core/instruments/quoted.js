/**
 * Small pictures drawn from quoted numbers or model levels (docs/research/43, R4b). Pure. Each binds what it
 * draws: a quote it stands in, or a model value; picture-checks.js holds the binding.
 *
 *   span({ lo, hi, from, to, quote })      a quoted range on its own scale (0 to the larger end)
 *   twoCounts({ a, b, quote })             two quoted counts side by side, lengths to scale
 *   levelProfile({ levels, name })         a row's levels across the options (0, 1, 2), one column each
 *   bandShare({ lo, hi, from, to, quote }) a band's share of the whole measured range
 */
const r2 = (v) => Math.round(v * 100) / 100 + 0;
const P = (en, ru) => Object.freeze({ en, ru });
const needQuote = (quote, who) => { if (!quote) throw new Error(`${who}: name the quote its numbers stand in`); };

export function span({ lo, hi, from, to, quote }) {
  needQuote(quote, 'span');
  const W = 40; const x = (v) => r2(2 + ((v - lo) / (hi - lo)) * (W - 4));
  const objects = [
    { id: 'axis', kind: 'path', d: `M 2 10 L ${W - 2} 10`, ink: 'ink-3', width: 1.2 },
    { id: 'zero', kind: 'path', d: 'M 2 7 L 2 13', ink: 'ink-3', width: 1 },
    { id: 'span', kind: 'path', d: `M ${x(from)} 6 L ${x(to)} 6 L ${x(to)} 10 L ${x(from)} 10 Z`, ink: 'b-ink', fill: 'b', width: 0.8 },
  ];
  return { source: 'model', instrument: 'span', w: W, h: 14, objects, provenance: 'numbers quoted from the source', says: P(`${from} to ${to} on a scale from ${lo} (quoted)`, `от ${from} до ${to} на шкале от ${lo} (цитата)`), binds: [{ name: quote, from: 'quote', cites: [quote] }] };
}

export function twoCounts({ a, b, quote }) {
  needQuote(quote, 'twoCounts');
  const top = Math.max(a, b, 1e-9); const L = 36;
  const objects = [{ id: 'zero', kind: 'path', d: 'M 2 1 L 2 13', ink: 'ink-3', width: 1 }];
  [a, b].forEach((v, i) => {
    const len = r2(Math.max(1.5, (v / top) * L)); const y = 2 + i * 6;
    objects.push({ id: `b${i}`, kind: 'path', d: `M 3 ${y} L ${r2(3 + len)} ${y} L ${r2(3 + len)} ${y + 4} L 3 ${y + 4} Z`, ink: i ? 'b-ink' : 'ink-3', fill: i ? 'b' : 'paper-2', width: 0.8 });
  });
  return { source: 'model', instrument: 'twoCounts', w: 42, h: 14, objects, provenance: 'numbers quoted from the source', says: P(`${a}, then ${b} (quoted; lengths to scale)`, `${a}, затем ${b} (цитата; длины в масштабе)`), binds: [{ name: quote, from: 'quote', cites: [quote] }] };
}

export function levelProfile({ levels, name }) {
  if (!Array.isArray(levels) || !levels.length) throw new RangeError('levelProfile: one level per option');
  const objects = [{ id: 'base', kind: 'path', d: `M 1 13 L ${levels.length * 8 + 1} 13`, ink: 'ink-3', width: 1 }];
  levels.forEach((v, i) => {
    const h = v === null || v === undefined ? 0 : 3 + v * 4;
    objects.push(h
      ? { id: `l${i}`, kind: 'path', d: `M ${2 + i * 8} 13 L ${2 + i * 8} ${13 - h} L ${7 + i * 8} ${13 - h} L ${7 + i * 8} 13 Z`, ink: 'ink-2', fill: 'paper-2', width: 1 }
      : { id: `l${i}`, kind: 'path', d: `M ${2 + i * 8} 11 L ${7 + i * 8} 11`, ink: 'ink-4', width: 1, dash: '1 2' });
  });
  const said = levels.map((v) => (v === null || v === undefined ? '?' : ['low', 'some', 'high'][v])).join(', ');
  const saidRu = levels.map((v) => (v === null || v === undefined ? '?' : ['низко', 'средне', 'высоко'][v])).join(', ');
  return { source: 'model', instrument: 'levelProfile', w: levels.length * 8 + 2, h: 14, objects, provenance: 'levels the source states, one column per option', says: P(`by option: ${said}`, `по вариантам: ${saidRu}`), binds: [{ name, from: 'model' }] };
}

export function bandShare({ lo, hi, from, to, quote }) {
  needQuote(quote, 'bandShare');
  const W = 48; const x = (v) => r2(2 + ((Math.min(Math.max(v, lo), hi) - lo) / (hi - lo)) * (W - 4));
  const objects = [
    { id: 'axis', kind: 'path', d: `M 2 6 L ${W - 2} 6`, ink: 'ink-3', width: 1.2 },
    { id: 'band', kind: 'path', d: `M ${x(from)} 3 L ${x(to)} 3 L ${x(to)} 9 L ${x(from)} 9 Z`, ink: 'ink-2', fill: 'paper-2', width: 1 },
  ];
  return { source: 'model', instrument: 'bandShare', w: W, h: 10, objects, provenance: 'band edges quoted from the source', says: P(`${from} to ${to} of ${lo} to ${hi}`, `от ${from} до ${to} из ${lo}–${hi}`), binds: [{ name: quote, from: 'quote', cites: [quote] }] };
}
