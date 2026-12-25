/**
 * The `close` lift: a flat strip of membrane curls until its two ends meet, so the learner sees that the
 * side the strip curls towards is an enclosed space (for a thylakoid, the lumen). Pure: no three.js, no DOM.
 *
 * The strip lies along x with its mid-plane at y = y0; +y is the side that ends up inside. At lift u the
 * strip is an arc of angle 2*pi*u, so the mid-plane keeps its length at every u (nothing stretches).
 *
 *   bendOf(strip, u)        -> { xc, y0, length, u, radius }
 *   bendPoint(p, bend)      -> [x, y, z]      bendAngle(x, bend) -> turn about +z, radians
 *   closeAt(state, decl, u) -> { ids, bend, offsets, clip, faces, reveal, camera, line, morph }
 *
 * The extent of the sac is NOT to scale: a real thylakoid is hundreds of nanometres across. What is true is
 * the topology (one closed membrane, one inside), which is the claim this lift carries.
 */

const TAU = Math.PI * 2;
const FLAT_BELOW = 1e-4;

const clamp01 = (x) => Math.max(0, Math.min(1, x));

function checkStrip(strip) {
  for (const key of ['x0', 'x1', 'y0']) {
    if (!Number.isFinite(strip?.[key])) throw new TypeError(`close: strip.${key} must be a finite number`);
  }
  if (!(strip.x1 > strip.x0)) throw new RangeError('close: the strip needs x1 > x0');
}

export function bendOf(strip, u) {
  checkStrip(strip);
  if (!Number.isFinite(u)) throw new TypeError('close: u must be a number from 0 to 1');
  const lift = clamp01(u);
  const length = strip.x1 - strip.x0;
  return { xc: (strip.x0 + strip.x1) / 2, y0: strip.y0, length, u: lift, radius: lift < FLAT_BELOW ? Infinity : length / (TAU * lift) };
}

/** Turn about +z of whatever stands at plan position x on the strip. */
export function bendAngle(x, bend) {
  return bend.u < FLAT_BELOW ? 0 : (x - bend.xc) / bend.radius;
}

export function bendPoint(p, bend) {
  if (bend.u < FLAT_BELOW) return [p[0], p[1], p[2]];
  const angle = bendAngle(p[0], bend);
  const reach = bend.radius - (p[1] - bend.y0);
  return [bend.xc + reach * Math.sin(angle), bend.y0 + bend.radius - reach * Math.cos(angle), p[2]];
}

/** From this much of the lift on, the strip reads as a closed sac and its inside may be shown as one filled space. */
export const CLOSED_FROM = 0.9;
const OUTSIDE_SQUEEZE = 0.6;

/**
 * Where a free token stands under the bend. Tokens on the side that ends up inside are bent like the
 * strip. Tokens on the outside are also drawn nearer the wall as the sac closes (their band, flat, is as
 * deep as the outside is roomy; wrapped round the sac at that depth they would scatter far from it and
 * leave the sac small in its frame). Like the sac's extent this is NOT to scale; what is kept true is the
 * side each token is on.
 */
export function bendToken(p, bend, squeeze = OUTSIDE_SQUEEZE) {
  if (bend.u < FLAT_BELOW) return [p[0], p[1], p[2]];
  const below = bend.y0 - p[1];
  const y = below > 0 ? bend.y0 - below * (1 - squeeze * bend.u) : p[1];
  return bendPoint([p[0], y, p[2]], bend);
}

/** Quaternion [x, y, z, w] of a turn by `angle` about +z, applied before `q`. */
function turned(q, angle) {
  const s = Math.sin(angle / 2);
  const c = Math.cos(angle / 2);
  const [x, y, z, w] = q;
  return [c * x - s * y, c * y + s * x, c * z + s * w, c * w - s * z];
}

/**
 * state { ids: string[], bodies: [{ id, p:[x,y,z], q:[x,y,z,w] }] }   the drawn state, and where each rigid body stands
 * decl  { strip: { id, x0, x1, y0 } }
 * A lift is a view: `ids` is returned untouched, and no body is added (law 14).
 */
export function closeAt(state, decl, u) {
  const bend = bendOf(decl?.strip, u);
  const offsets = {};
  for (const body of state.bodies ?? []) {
    if (body.id === decl.strip.id) continue;
    offsets[body.id] = { p: bendPoint(body.p, bend), q: turned(body.q, bendAngle(body.p[0], bend)) };
  }
  return { ids: [...state.ids], bend, offsets, clip: [], faces: [], reveal: [], camera: { refit: true }, line: null, morph: { close: bend.u } };
}
