// Near-duplicate units (S6 wave 3): two units of one chapter that say nearly the same thing must not
// become two near-identical lessons. Word bigram overlap (Jaccard) over the normalised text; pure.

const NEAR = 0.45;

const words = (text) => (String(text ?? '').toLowerCase().match(/\p{L}+|\d+/gu) ?? []);
function bigrams(text) {
  const w = words(text);
  const out = new Set();
  for (let k = 0; k + 1 < w.length; k += 1) out.add(`${w[k]} ${w[k + 1]}`);
  return out;
}

/** Share of bigrams two texts have in common (0 to 1). */
export function overlap(a, b) {
  const x = bigrams(a);
  const y = bigrams(b);
  if (!x.size || !y.size) return 0;
  let common = 0;
  for (const g of x) if (y.has(g)) common += 1;
  return common / (x.size + y.size - common);
}

/** A value with its object keys sorted, so key order never makes two equal models differ. */
function canon(v) {
  if (Array.isArray(v)) return v.map(canon);
  if (v && typeof v === 'object') return Object.fromEntries(Object.keys(v).sort().map((k) => [k, canon(v[k])]));
  return v;
}

/**
 * Two compiled lessons are the same lesson when their models are equal (a unit that quotes the unit before
 * it can rebuild the same sampling machine under another title).
 * @param {{ model?: object }} a @param {{ model?: object }} b
 */
export function sameLesson(a, b) {
  if (!a?.model || !b?.model) return false;
  // The seed comes from the unit's own text, and a unit may name the values' unit where another does not:
  // neither makes a different lesson.
  const bare = ({ seed, ...m }) => {
    const { unit, ...population } = m.population ?? {};
    return JSON.stringify(canon({ ...m, population }));
  };
  return bare(a.model) === bare(b.model);
}

/**
 * @param {string} a
 * @param {string} b
 * @returns {boolean} true when the two texts would make near-identical lessons
 */
export function nearDuplicate(a, b) {
  return overlap(a, b) >= NEAR;
}
