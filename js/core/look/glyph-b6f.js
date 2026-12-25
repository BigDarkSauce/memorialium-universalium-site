/**
 * Cytochrome b6f as a schematic: a compact dimer, two slim pillars with an empty channel between them (the quinone
 * exchange cavity), and on the lumen side of each pillar a tall cytochrome f domain leaning outward with the small
 * Rieske iron-sulfur domain beside it, next to the channel. Footprint and heads are measured from the part; the
 * halves share a tone (identical monomers), the Rieske domain takes the other tone (a different protein). Pure.
 */
import { chevron } from './contour.js';
import { pointsOf, boxOf } from './glyph-measure.js';
import { piece, mark, frontOf, reboxed, sidesOf, SEAT_NM } from './glyph-parts.js';

const CHANNEL_NM = 1.5;
const FOOT_SHARE = 0.62;
const KNOB_MAX_W = 2.6;
const KNOB_MAX_H = 3.2;
const byRole = (...roles) => (g) => roles.includes(g.role);
const byId = (...ids) => (g) => ids.includes(g.id);

export function cytochromeB6f(groups, sites, half) {
  const core = (xOk) => pointsOf(groups, byRole('core'), { xOk });
  const whole = boxOf(core(() => true));
  const cut = whole.cx;
  const sides = sidesOf(core, cut, CHANNEL_NM);
  const z = whole.cz;
  const units = sides.map((b, i) => piece({ id: `b6f.lobe${i}`, role: 'core', tone: 0, box: b, z, layer: 1 }));
  sides.forEach((side, i) => {
    const xOk = (x) => (i === 0 ? x < cut : x >= cut);
    const cf = boxOf(pointsOf(groups, byId('cytf'), { lo: half + 0.5, xOk }));
    const rk = boxOf(pointsOf(groups, byId('rieske'), { lo: half + 0.5, xOk }));
    const seat = side.y1 - SEAT_NM;
    if (cf) {
      const w = Math.min(cf.w * FOOT_SHARE, side.w);
      const x0 = i === 0 ? cf.x0 : cf.x1 - w;
      units.push(piece({ id: `b6f.head${i}`, part: 'domain', role: 'cap', tone: 0, box: reboxed(cf, { x0, x1: x0 + w, y0: seat }), n: 2.2, z, layer: 0, shape: { top: 0.85 } }));
    }
    if (rk) {
      const w = Math.min(rk.w * 0.55, KNOB_MAX_W);
      const x1 = i === 0 ? cut - CHANNEL_NM / 2 : cut + CHANNEL_NM / 2 + w;
      const top = rk.y1;
      units.push(piece({ id: `b6f.knob${i}`, part: 'domain', role: 'cap', tone: 1, box: reboxed(rk, { x0: x1 - w, x1, y0: Math.max(seat, top - KNOB_MAX_H) }), n: 2, z, layer: 2 }));
    }
  });
  const front = frontOf(units);
  const named = sites?.named ?? {};
  for (const site of ['qi', 'qo']) {
    if (named[site]) units.push(mark('flow', `b6f.${site}`, [cut, named[site][1], 0], chevron(0.5, 0.9, 0.26), front));
  }
  return { units };
}
