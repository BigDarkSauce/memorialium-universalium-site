/**
 * Share instruments (docs/research/43, A9-A12): a part against its whole, drawn from counts the model holds. Pure.
 *
 *   shareBar({ part, whole, w, name, lang }) -> a picture: a track the width of the whole, filled to part ÷ whole
 *   bandWidth(count, whole, { max, floor }) -> a branch's stroke width, proportional to its count
 *
 * The bar is to scale (part ÷ whole of its own length); a part under one unit of bar is drawn as a one-unit sliver
 * and says so. A count the learner is asked for is never drawn: the caller leaves the picture out.
 */
const r2 = (v) => Math.round(v * 100) / 100 + 0;
const P = (en, ru) => Object.freeze({ en, ru });

export function shareBar({ part, whole, w = 60, h = 4, name, quoted = false } = {}) {
  if (!Number.isInteger(part) || !Number.isInteger(whole) || whole <= 0 || part < 0 || part > whole) throw new RangeError(`shareBar: ${part} of ${whole}`);
  const exact = (w * part) / whole;
  const fill = part === 0 ? 0 : Math.max(1, exact);
  const objects = [{ id: 'track', kind: 'path', d: `M 0 0 L ${r2(w)} 0 L ${r2(w)} ${h} L 0 ${h} Z`, ink: 'rule', fill: 'paper-2', width: 0.6 }];
  if (fill > 0) objects.push({ id: 'part', kind: 'path', d: `M 0 0 L ${r2(fill)} 0 L ${r2(fill)} ${h} L 0 ${h} Z`, ink: 'ink-2', fill: 'ink-2', width: 0.4 });
  const sliver = part > 0 && exact < 1;
  const src = quoted ? P('stated', 'по источнику') : P('computed', 'вычислено');
  return {
    source: 'model', instrument: 'shareBar', w, h, objects,
    provenance: 'the group’s count against the whole of its tree (to scale)',
    says: P(`${part} of ${whole}${sliver ? ', under one unit: drawn as a sliver' : ''} (${src.en}; to scale)`, `${part} из ${whole}${sliver ? ', меньше деления: показано полоской' : ''} (${src.ru}; в масштабе)`),
    binds: [{ name: name ?? 'count', from: 'model' }],
  };
}

/** A branch as thick as its count: max × count ÷ whole, never thinner than `floor` (a hairline still shows). */
export function bandWidth(count, whole, { max = 22, floor = 0.8 } = {}) {
  if (!(whole > 0) || !(count >= 0)) return floor;
  return r2(Math.max(floor, (max * count) / whole));
}
