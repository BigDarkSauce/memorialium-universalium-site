/**
 * What holds episode 16's sets up (ep16-film.js, and through it deep dives 1 and 2): thin iron posts at the ends of the
 * three level cords, one post under the middle of the plait (on the axis it sways about), legs under the game's stone and
 * the terraces, short posts from the board and the counter rails, three posts under the twisted ribbon's lower edge, a
 * helical iron stringer under the palace's stepping stones, short studs under the twining vines and legs under their stone,
 * on the pattern of ep15-stand.js, so nothing hangs in the air (tools/scene-check.mjs) and the approved look is kept. A
 * support carries no grains of its own (grains: false), takes the channel of the body it holds and becomes solid with it.
 * Pure; every result is a body spec with an id of its own, scene-thing-part.
 *   stepBody(i)                 step i's stone block, its hidden part inside the next (taller) step trimmed off, so two
 *                               steps of one flight meet face to face (the grains still use stepBlock: nothing visible moves)
 *   stringer(id, held, o?)      the palace's helix of thin iron, from the floor up under the leading edge of every tread
 *   bar, post, floated, phonedPlay, FLOOR   from ep15-stand.js
 */
import { bar, post, floated, phonedPlay, FLOOR } from './ep15-stand.js';
import { stepBlock, PALACE, palaceAt } from './ep16-forms.js';
import { STAIR } from './ep16-play.js';

export { bar, post, floated, phonedPlay, FLOOR };

export function stepBody(i) {
  const { pos, size } = stepBlock(i); if (i >= STAIR.steps - 1) return { pos, size };
  const nx = stepBlock(i + 1); const p = [...pos]; const s = [...size];
  const d = [0, 2].map((k) => nx.pos[k] - pos[k]);
  if (Math.abs(d[0]) < size[0] && Math.abs(d[1]) < size[2]) {
    const k = Math.abs(d[1]) > Math.abs(d[0]) ? 2 : 0; const dir = Math.sign(nx.pos[k] - pos[k]);
    const face = nx.pos[k] - dir * nx.size[k] / 2; const far = pos[k] - dir * size[k] / 2;
    s[k] = Math.abs(face - far); p[k] = (face + far) / 2;
  }
  return { pos: p, size: s };
}

/** The tread's half width along its turn, and the rise the stair makes over it: the stringer meets each tread's leading edge. */
export function stringer(id, held, { thick = 0.025, n = 360 } = {}) {
  const half = PALACE.tread[0] / 2; const du = half / PALACE.R / (Math.PI * 2 * PALACE.turns); const lift = PALACE.height * du;
  const drop = PALACE.tread[1] / 2 + thick + lift;
  const u0 = (FLOOR + drop - PALACE.y0) / PALACE.height - 0.002;
  const path = Array.from({ length: n + 1 }, (_, i) => { const u = u0 + (1 - u0) * (i / n); const c = palaceAt(u); return [c[0], c[1] - drop, c[2]]; });
  return { id, kind: 'tubes', material: 'iron', tint: '#4a4440', grains: false, channel: held.channel, solid: held.solid, thick, paths: [path] };
}
