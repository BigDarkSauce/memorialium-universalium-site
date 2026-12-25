/**
 * Bilayer ports. A body seated in the membrane joins a slot on the mid-plane; slots are declared by the
 * spec as params.slots = { name: [x, z] }. Pure.
 */
export const HEAD_Y = 1.95;
export const SPACING = 0.8;

export function portsFor(params = {}) {
  const ports = {};
  for (const [name, at] of Object.entries(params.slots ?? {})) {
    ports[name] = { p: [at[0], 0, at[1]], d: [0, 1, 0], u: [1, 0, 0] };
  }
  return ports;
}

/** How far the named spaces beside the membrane reach from the head groups, in nm. */
export const SPACE_DEPTH = 3.6;
export const MAX_SPACE_DEPTH = 40;
const SPACE_GAP = 0.7;

/**
 * The two spaces the membrane separates, as boxes in the part's frame. Their names come from the spec
 * (params.sides = { above, below }, default lumen above and stroma below): a crowd of tokens stands in one.
 */
export function regionsFor(params = {}) {
  const above = params.sides?.above ?? 'lumen';
  const below = params.sides?.below ?? 'stroma';
  const box = (y0, y1) => ({ min: [params.x0 + 0.6, y0, params.z0 + 0.4], max: [params.x1 - 0.6, y1, params.z1 - 0.4] });
  // params.spaceDepth = { above, below } (nm) lets the two bands differ, so that equal counts in unequal
  // volumes look as crowded as they are; without it both bands have the default depth.
  const depth = (side) => {
    const d = params.spaceDepth?.[side];
    if (d === undefined) return SPACE_DEPTH;
    if (!(Number.isFinite(d) && d > 0 && d <= MAX_SPACE_DEPTH)) throw new RangeError(`bilayer: spaceDepth.${side} is a depth in nm, above 0 and at most ${MAX_SPACE_DEPTH}`);
    return d;
  };
  return { [above]: box(HEAD_Y + SPACE_GAP, HEAD_Y + SPACE_GAP + depth('above')), [below]: box(-HEAD_Y - SPACE_GAP - depth('below'), -HEAD_Y - SPACE_GAP) };
}

/** What a `close` lift and a side count need to know about the membrane: its run, mid-plane and sides. */
export function stripFor(params = {}) {
  return { x0: params.x0, x1: params.x1, y0: 0, half: HEAD_Y, above: params.sides?.above ?? 'lumen', below: params.sides?.below ?? 'stroma' };
}
