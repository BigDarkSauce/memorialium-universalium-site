/**
 * What holds episode 16's deep dives 11 and 12 up (ep16-d11.js, ep16-d12.js): a thin iron ledge on the easel, a short hook
 * from the belfry's post to each bell, iron legs under the typewriter's desk, a short post from the landing to the flight
 * above it, a bracket from the column to each spiral step, and the glass case as five thin panes (one of them a door) so the
 * automata stand inside it rather than in solid glass, on the pattern of ep14-stand-b.js, so nothing hangs in the air
 * (tools/scene-check.mjs) and the approved look is kept. A support carries no grains of its own (grains: false), takes the
 * channel of what it holds and becomes solid with it (its from/to/alpha/delay). Pure; every result is a dive-kit piece
 * with an id of its own, scene-thing-part.
 *   bracket(id, axisR, step, o?)   a radial iron bar under a turned tread, from a column of radius axisR to the tread's inner end
 *   glassCase(id, c, size, open, o?) four side panes and a lid round centre c; the +x pane is a door that slides back along
 *                                  the case's side, behind its back pane, as open goes from 0 to 1
 *   rod, strut, under, pin, floated, phonedPlay, FLOOR   from ep11-stand-h.js
 */
import { rod, strut, under, pin, floated, phonedPlay, FLOOR } from './ep11-stand-h.js';

export { rod, strut, under, pin, floated, phonedPlay, FLOOR };
const T = 0.022; // a support's radius

export function bracket(id, axisR, step, { thick = T } = {}) {
  const [x, y, z] = step.pos; const r = Math.hypot(x, z); const ux = x / r; const uz = z / r;
  const inner = r - step.size[0] / 2 + 0.08; const yy = y - step.size[1] / 2 - thick;
  return strut(id, [ux * (axisR + 0.006), yy, uz * (axisR + 0.006)], [ux * inner, yy, uz * inner], step, { thick });
}

export function glassCase(id, [cx, cy, cz], [w, h, d], open, { thick = 0.04, g = 220, ...o } = {}) {
  const pane = (part, pos, size, gg, extra = {}) => ({ id: `${id}-${part}`, kind: 'slab', ...o, pos, size, g: gg, ...extra });
  const x0 = cx - w / 2; const x1 = cx + w / 2; const z0 = cz - d / 2; const z1 = cz + d / 2; const t2 = thick / 2;
  return [
    // back and front stop short of the door's side, so the door slides past the back pane's end, not through it
    pane('back', [cx - t2, cy, z0 + t2], [w - thick, h, thick], Math.round(g * 0.27)),
    pane('front', [cx - t2, cy, z1 - t2], [w - thick, h, thick], Math.round(g * 0.27)),
    pane('left', [x0 + t2, cy, cz], [thick, h, d - 2 * thick], Math.round(g * 0.16)),
    pane('lid', [cx, cy + h / 2 - t2, cz], [w - 2 * thick, thick, d - 2 * thick], Math.round(g * 0.14)),
    pane('door', [x1 - t2, cy - t2, cz - (d - thick) * open], [thick, h - thick, d - 2 * thick], Math.round(g * 0.16)),
  ];
}
