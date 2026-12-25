/**
 * The bearer instrument (docs/research/43, R4b): who bears a stated consequence, pictured by counts. Pure.
 * A schematic bust (no face, no features: it stands for a group, never a person) beside two tallies: the options
 * under which the source says the group gains (open heads) and pays (bar heads, the influence family's "lowers").
 * Counts only, computed from the stated cells; it never weighs, ranks or blames.
 *
 *   bearer({ gains, pays, of, name }) -> picture { source: 'model', instrument: 'bearer', binds, says }
 */
const P = (en, ru) => Object.freeze({ en, ru });

export function bearer({ gains = 0, pays = 0, of = gains + pays, name = 'cells' } = {}) {
  if (![gains, pays, of].every((n) => Number.isInteger(n) && n >= 0) || gains + pays > of) throw new RangeError(`bearer: ${gains} gains and ${pays} pays among ${of} options`);
  const objects = [
    { id: 'head', kind: 'path', d: 'M 10 2 Q 16 2 16 8 Q 16 14 10 14 Q 4 14 4 8 Q 4 2 10 2 Z', ink: 'ink-3', fill: 'paper-lit', width: 1.4 },
    { id: 'body', kind: 'path', d: 'M 1 26 Q 1 16 10 16 Q 19 16 19 26 Z', ink: 'ink-3', fill: 'paper-lit', width: 1.4 },
  ];
  // Gains: open heads pointing up, one per option; pays: bars, one per option; the rest of the options pencilled.
  for (let i = 0; i < of; i += 1) {
    const x = 24 + i * 11;
    if (i < gains) objects.push({ id: `g${i}`, kind: 'path', d: `M ${x} 11 L ${x + 4.5} 2 L ${x + 9} 11`, ink: 'c-ink', width: 2.2 });
    else objects.push({ id: `g${i}`, kind: 'path', d: `M ${x} 8 L ${x + 9} 8`, ink: 'ink-4', width: 1, dash: '1 2' });
    if (i < pays) objects.push({ id: `p${i}`, kind: 'path', d: `M ${x} 25 L ${x + 9} 25 M ${x + 4.5} 16 L ${x + 4.5} 25`, ink: 'b-ink', width: 2.2 });
    else objects.push({ id: `p${i}`, kind: 'path', d: `M ${x} 22 L ${x + 9} 22`, ink: 'ink-4', width: 1, dash: '1 2' });
  }
  const en = `gains under ${gains} and pays under ${pays} of ${of} options, as stated by the source (counts; not a judgement)`;
  const ru = `выигрывает при ${gains} и платит при ${pays} из ${of} вариантов, как сказано в источнике (счёт, не оценка)`;
  return { source: 'model', instrument: 'bearer', w: 24 + of * 11, h: 27, objects, provenance: 'counts of the stated consequences (schematic figure)', says: P(en, ru), binds: [{ name, from: 'model' }] };
}
