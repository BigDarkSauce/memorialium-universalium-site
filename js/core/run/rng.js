// The run's one source of chance: a seeded xorshift32 (note 32 4.1: "a seeded xorshift like the one in the
// Slay the Spire source"). Pure: the same seed gives the same draws; no clock, no Math.random.

/** A text as a 32-bit number (FNV-1a), for seeds made of names. */
export function hashText(text) {
  let h = 0x811c9dc5;
  for (const ch of String(text)) {
    h ^= ch.codePointAt(0);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h >>> 0;
}

/** Draws from a seed: next() in [0, 1), int(n) in [0, n), pick(list), shuffled(list) (a new list). */
export function rngOf(seed) {
  let s = (Number(seed) >>> 0) || 0x9e3779b9;
  const next = () => {
    s ^= s << 13; s >>>= 0;
    s ^= s >>> 17;
    s ^= s << 5; s >>>= 0;
    return s / 4294967296;
  };
  const int = (n) => Math.floor(next() * n);
  return Object.freeze({
    next,
    int,
    pick: (list) => list[int(list.length)],
    shuffled(list) {
      const out = [...list];
      for (let i = out.length - 1; i > 0; i -= 1) { const j = int(i + 1); [out[i], out[j]] = [out[j], out[i]]; }
      return out;
    },
  });
}

/** A seed for one part of a run: the run's seed and a name, so two parts never share their draws. */
export const seedOf = (seed, name) => hashText(`${seed >>> 0}:${name}`);
