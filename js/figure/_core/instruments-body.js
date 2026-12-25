/**
 * The torso instrument (docs/research/42 §1): one figure drawn once, the items parametric. Worn items are solid,
 * removed items ghosted, the item being removed lifts off. Pure; paths are absolute M/L/Q/Z only.
 */
const P = (en, ru) => Object.freeze({ en, ru });
const NAMES = Object.freeze({
  gown: P('gown', 'халат'), mask: P('mask', 'маска'), respirator: P('respirator', 'респиратор'),
  goggles: P('goggles', 'очки'), shield: P('face shield', 'щиток'), gloves: P('gloves', 'перчатки'), cap: P('cap', 'шапочка'),
});
const ITEM = Object.freeze({
  gown: (dy) => `M 14 ${22 + dy} L 34 ${22 + dy} L 38 ${50 + dy} L 10 ${50 + dy} Z`,
  mask: (dy) => `M 19 ${12 + dy} L 29 ${12 + dy} L 28 ${17 + dy} L 20 ${17 + dy} Z`,
  respirator: (dy) => `M 18 ${11 + dy} Q 24 ${20 + dy} 30 ${11 + dy} Z`,
  goggles: (dy) => `M 17 ${6 + dy} L 31 ${6 + dy} L 31 ${10 + dy} L 17 ${10 + dy} Z`,
  shield: (dy) => `M 16 ${2 + dy} L 32 ${2 + dy} L 32 ${18 + dy} L 16 ${18 + dy} Z`,
  gloves: (dy) => `M 4 ${44 + dy} L 10 ${44 + dy} L 10 ${50 + dy} L 4 ${50 + dy} Z M 38 ${44 + dy} L 44 ${44 + dy} L 44 ${50 + dy} L 38 ${50 + dy} Z`,
  cap: (dy) => `M 17 ${3 + dy} Q 24 ${-3 + dy} 31 ${3 + dy} Z`,
});
const INK = Object.freeze({ gown: 'a', mask: 'b', respirator: 'b', goggles: 'd', shield: 'd', gloves: 'c', cap: 'e' });
const list = (xs, lang) => xs.map((x) => NAMES[x]?.[lang] ?? x).join(', ');

/**
 * @param {{ items: string[], worn: string[], lifting?: string|null, name?: string }} o
 *   items: what the procedure involves; worn: what is still on at this step (computed from the walk)
 */
export function torso({ items, worn, lifting = null, name = 'worn' } = {}) {
  const objects = [
    { id: 'head', kind: 'path', d: 'M 24 2 Q 33 2 33 10 Q 33 19 24 19 Q 15 19 15 10 Q 15 2 24 2 Z', ink: 'ink-3', fill: 'paper-lit', width: 1.4 },
    { id: 'body', kind: 'path', d: 'M 15 22 L 33 22 L 40 30 L 44 46 L 38 46 L 35 34 L 34 50 L 14 50 L 13 34 L 10 46 L 4 46 L 8 30 Z', ink: 'ink-3', fill: 'paper-lit', width: 1.4 },
  ];
  for (const it of items) {
    if (!ITEM[it]) continue;
    const on = worn.includes(it); const lift = it === lifting;
    objects.push({ id: `i.${it}`, kind: 'path', d: ITEM[it](lift ? -8 : 0), ink: lift ? 'accent-ink' : on ? `${INK[it]}-ink` : 'ink-4', ...(on || lift ? { fill: lift ? 'accent-wash' : INK[it] } : { dash: '2 2' }), width: lift ? 2 : 1.2 });
    if (lift) objects.push({ id: `lift.${it}`, kind: 'path', d: 'M 44 20 L 44 8 M 40 12 L 44 8 L 48 12', ink: 'accent-ink', width: 1.8 });
  }
  const off = items.filter((x) => !worn.includes(x));
  const en = [worn.length ? `wearing ${list(worn, 'en')}` : 'nothing worn', lifting ? `removing ${list([lifting], 'en')}` : null, off.length ? `removed ${list(off, 'en')}` : null].filter(Boolean).join('; ');
  const ru = [worn.length ? `надето: ${list(worn, 'ru')}` : 'ничего не надето', lifting ? `снимается: ${list([lifting], 'ru')}` : null, off.length ? `снято: ${list(off, 'ru')}` : null].filter(Boolean).join('; ');
  return { source: 'model', instrument: 'torso', w: 50, h: 52, objects, provenance: 'what is worn, computed from the steps walked so far (schematic figure)', says: P(en, ru), binds: [{ name, from: 'model' }] };
}

/** Two hands under drops (hand hygiene). `badge` draws the small gate version that sits on a transition. */
export function hands({ name = 'hygiene', badge = false } = {}) {
  const hand = (dx) => `M ${dx + 4} 40 L ${dx + 4} 24 L ${dx + 6} 16 L ${dx + 8} 24 L ${dx + 10} 14 L ${dx + 12} 24 L ${dx + 14} 15 L ${dx + 16} 24 L ${dx + 18} 18 L ${dx + 19} 28 L ${dx + 18} 40 Z`;
  const objects = [
    { id: 'left', kind: 'path', d: hand(2), ink: 'ink-2', fill: 'paper-lit', width: 1.4 },
    { id: 'right', kind: 'path', d: hand(24), ink: 'ink-2', fill: 'paper-lit', width: 1.4 },
  ];
  for (let i = 0; i < (badge ? 2 : 3); i += 1) {
    const x = 12 + i * 12; const y = 4 + (i % 2) * 4;
    objects.push({ id: `drop${i}`, kind: 'path', d: `M ${x} ${y} Q ${x + 3} ${y + 5} ${x} ${y + 7} Q ${x - 3} ${y + 5} ${x} ${y} Z`, ink: 'b-ink', fill: 'b-wash', width: 1 });
  }
  return { source: 'model', instrument: badge ? 'hands-gate' : 'hands', w: 46, h: 42, objects, provenance: 'the procedure’s stated hand hygiene step (schematic figure)', says: badge ? P('hand hygiene first if hands are dirty', 'если руки грязные, сначала гигиена рук') : P('hand hygiene', 'гигиена рук'), binds: [{ name, from: 'model' }] };
}
