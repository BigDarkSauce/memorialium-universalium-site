/** Easing curves on 0..1 (pure). smooth is the default: a gentle start and a gentle landing. */
const clamp01 = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : x);
export const linear = (x) => clamp01(x);
export const smooth = (x) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const inOut = (x) => { const u = clamp01(x); return u < 0.5 ? 4 * u * u * u : 1 - ((-2 * u + 2) ** 3) / 2; };
export const out = (x) => 1 - (1 - clamp01(x)) ** 3;
// x**3 is already 0 at 0 and 1 at 1; named `in` for callers (ease.in)
const cubeIn = (x) => clamp01(x) ** 3;
export { cubeIn as in };
