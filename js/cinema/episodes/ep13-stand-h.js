/**
 * What holds episode 13's deep dives 5, 6 and 8 up (ep13-d5.js, ep13-d6.js, ep13-d8.js): thin iron rods down to the floor
 * of the scene check (y = -1.9), on the pattern of ep07-stand.js and ep11-stand.js, so nothing hangs in the air
 * (tools/scene-check.mjs) and the approved look is kept. These films are made with the set kit of ep13-kit.js, where every
 * prop is grains and a body: a support here is a prop with no grains of its own (n: 0), so each shot's formation is exactly
 * what it was; it takes the channel and the timing (win, solidAt) of the prop it holds, so it becomes solid with it. Pure.
 *   rod(id, top, p, o?)          one upright rod from top straight down to floorY, on p's channel and timing
 *   rods(id, tops, p, o?)        one rod at each top, ids `${id}0`, `${id}1`, ...
 *   floated(p, why)              a prop that hangs on purpose, saying why
 *   phonedPlay, FLOOR            from ep11-stand.js
 */
export { phonedPlay, FLOOR } from './ep11-stand.js';
import { FLOOR } from './ep11-stand.js';

const KEEP = ['channel', 'win', 'solidAt'];
const keep = (p) => Object.fromEntries(KEEP.filter((k) => p[k] !== undefined).map((k) => [k, p[k]]));
export const rod = (id, top, p = {}, { floorY = FLOOR, thick = 0.022, ...o } = {}) => ({
  id, kind: 'bar', material: 'iron', tint: '#4a4440', channel: 2, n: 0, a: [top[0], top[1], top[2]], b: [top[0], floorY, top[2]], thick, ...keep(p), ...o,
});
export const rods = (id, tops, p, o) => tops.map((t, k) => rod(`${id}${k}`, t, p, o));
export const floated = (p, why) => ({ ...p, float: why });
