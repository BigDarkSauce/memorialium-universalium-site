/**
 * What holds episode 12's films up (ep12-film.js, and through it ep12-d1.js and ep12-d2.js): thin iron rods down to the
 * floor of the scene check (y = -1.9), on the pattern of ep07-stand.js and ep11-stand.js, so nothing hangs in the air
 * (tools/scene-check.mjs) and the approved look is kept. A support goes on the channel of what it holds, carries no grains of
 * its own and becomes solid with that piece. Pure; every result is a body spec with its own id, scene-thing-part.
 *   post(id, top, solid, o?)          one upright iron rod from top straight down to the floor (o: channel, floorY, thick)
 *   backPost(id, c, z, solid, o?)     one rod just behind a round face (centre c, back face at z), from its centre down
 *   trim(a, b, d)                     the point d along the way from a to b (a bar that starts at another's surface, not its axis)
 *   phonedPlay                        from ep11-stand.js (a phone frame per caption; the desktop path kept)
 */
import { post } from './ep11-stand.js';

export { post };
export { phonedPlay } from './ep11-stand.js';
const THICK = 0.022;
export const backPost = (id, c, z, solid, { channel = 2, ...o } = {}) => post(id, [c[0], c[1], z - THICK - 0.004], solid, { channel, ...o });
export const trim = (a, b, d) => { const v = b.map((x, i) => x - a[i]); const L = Math.hypot(...v) || 1; return a.map((x, i) => x + (v[i] * d) / L); };
