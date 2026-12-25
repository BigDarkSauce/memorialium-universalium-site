// Where a light hangs (critic r5, 12): a sun set "left" of a big cut organelle stood a whole organelle's width away, so
// every shot of the organelle cut it at the frame's edge, and the director could not take it in without shrinking the
// organelle below half its size. A light that shines on a thing much bigger than itself now hangs over that thing's
// back corner on its own side, a little above its top, close enough that a shot of the thing has it in the frame.
// Pure: positions in, a position out.
//
//   shineTarget(scene, lightId, sizes)            -> actorId | null   what the light shines on (its emit `to`, else the largest)
//   hangOver(light, target)                       -> [x, y, z] | null  the light's new home, or null: leave it where it is
//     light  { pos: [x, y, z], box: { min, max } }   target { pos, box }   boxes local to their homes, z up, the viewer at -y

/** Props that hang as a light over what they light. */
export const HANGING = Object.freeze(['sun']);
/** A target at least this many times the light's width across is lit from over its corner, not from beside it. */
const BIG = 1.8;
/** How far in from the target's side edge the light's middle hangs, as a share of the light's own half width. */
const INSET = 0.6;
/** How high the light's lowest point hangs, as a share of the target's height. */
const OVER = 1.04;

const widthOf = (box) => box.max[0] - box.min[0];

/** @param {object} scene @param {string} lightId @param {Record<string, number>} sizes ground area by actor id */
export function shineTarget(scene, lightId, sizes) {
  for (const step of scene?.steps ?? []) {
    for (const act of step?.do ?? []) {
      const who = Array.isArray(act?.who) ? act.who : [act?.who];
      if (act?.verb === 'emit' && who.includes(lightId) && typeof act.to === 'string' && act.to !== lightId && sizes[act.to] !== undefined) return act.to;
    }
  }
  let best = null;
  for (const [id, area] of Object.entries(sizes)) if (id !== lightId && (best === null || area > sizes[best])) best = id;
  return best;
}

/**
 * @param {{ pos: number[], box: { min: number[], max: number[] } }} light
 * @param {{ pos: number[], box: { min: number[], max: number[] } }} target
 * @returns {number[]|null}
 */
export function hangOver(light, target) {
  const lw = widthOf(light.box);
  const tw = widthOf(target.box);
  if (!(lw > 0) || tw < lw * BIG) return null;
  const t0 = target.pos[0] + target.box.min[0];
  const t1 = target.pos[0] + target.box.max[0];
  const lx = light.pos[0] + (light.box.min[0] + light.box.max[0]) / 2;
  if (lx >= t0 && lx <= t1) return null; // already over it (a sun at the back): left where it is
  const side = lx < (t0 + t1) / 2 ? -1 : 1;
  const half = lw / 2;
  const mid = side < 0 ? t0 + half * (1 + INSET) : t1 - half * (1 + INSET);
  const x = mid - (light.box.min[0] + light.box.max[0]) / 2;
  // just behind the target's back half, so it lights the inside from behind and hides nothing in front
  const y = target.pos[1] + target.box.max[1] * 0.55 - (light.box.min[1] + light.box.max[1]) / 2;
  const top = target.pos[2] + target.box.max[2];
  const z = Math.max(light.pos[2], top * OVER - light.box.min[2]);
  return [x, y, z];
}
