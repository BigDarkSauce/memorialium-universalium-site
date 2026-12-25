// Props the first three example scenes needed and the first slice did not have: the lifting
// cylinder (piston variant "cylinder"), a gas particle (atom variant "cloud"), crate and axis-frame.
// Same contract as every prop (js/scene/props/index.js), with two optional fields the world reads:
//
//   bore:  { r, z0, z1 }                   the space inside a vessel that a crowd of particles fills;
//                                          z1 is its ceiling when the `carry` channel is at 1
//   carry: { channel, by: [x, y, z] }      an actor standing "on:" this prop rides along `by` times the
//                                          channel's value (the load on a piston)

import { part, box, cylinder, sphere, lathe, extrude, tube, torus, decal, roundRect, heat, glow, count, shift, scaleAbout, clamp01 } from './_h.js';

const TRAVEL = 0.72;

/** A glass cylinder standing on a hot plate, closed by a piston whose rod carries a platform. */
export const liftCylinder = {
  family: 'mechanics',
  build() {
    const Z0 = 0.11; // the floor of the bore
    const foot = extrude(roundRect(0.86, 0.86, 0.05), 0.05, 0.012);
    const plate = lathe([[0, 0.05], [0.36, 0.05], [0.37, 0.07], [0.37, 0.095], [0.33, 0.11], [0, 0.11]]);
    const bolts = [[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([sx, sy]) => cylinder(0.03, 0.022, { seg: 6 }).at(sx * 0.36, sy * 0.36, 0.05));
    // one wall, not two: the near side is a dither, the far side stays whole (js/scene/materials.js)
    const glass = lathe([[0.3, Z0], [0.3, 1], [0.315, 1.012], [0.325, 1.0]], { rim: 1 });
    const collar = torus(0.312, 0.016, { radial: 6, seg: 28 }).at(0, 0, Z0 + 0.012);
    const marks = decal((pen) => {
      for (let i = 0; i <= 8; i += 1) { const y = Z0 + (TRAVEL * i) / 8; pen.line([[-0.06, y], [i % 4 === 0 ? 0.05 : 0, y]]); }
    }).upright().at(0.04, -0.303, 0);
    const disc = lathe([[0, 0], [0.288, 0], [0.288, 0.022], [0.276, 0.027], [0.276, 0.04], [0.288, 0.045], [0.288, 0.07], [0.06, 0.07], [0.06, 0.1], [0, 0.1]]).at(0, 0, Z0);
    const rings = [0.027].map((z) => lathe([[0.292, z], [0.292, z + 0.013]]).at(0, 0, Z0));
    const rod = cylinder(0.034, 0.52, { seg: 10 }).at(0, 0, Z0 + 0.1);
    const table = lathe([[0, 0], [0.05, 0], [0.07, 0.03], [0.25, 0.04], [0.26, 0.05], [0.26, 0.075], [0, 0.075]]).at(0, 0, Z0 + 0.6);
    const moving = ['piston', 'rings', 'rod', 'table'];
    // count: a few particles of the gas, when no crowd of them is put in the bore
    const gas = Array.from({ length: 8 }, (_, i) => ({ ...part(`gas${i}`, 'cloth', 'd', sphere(0.035, { seg: 7, rows: 5, bare: i > 0 }).at(0.17 * Math.cos(i * 2.4), 0.17 * Math.sin(i * 2.4) * 0.8, Z0 + 0.06 + 0.045 * i)), outline: 0.6 }));
    const travel = (m, v) => { m.values.travel = clamp01(v); m.pose(moving, shift(0, 0, clamp01(v) * TRAVEL)); };
    return {
      parts: [
        part('foot', 'iron', null, foot, ...bolts), part('plate', 'brass', null, plate), part('collar', 'brass', null, collar),
        part('piston', 'brass', null, disc), part('rings', 'iron', null, ...rings), part('rod', 'steel', null, rod), part('table', 'wood', null, table),
        ...gas, part('marks', 'ink', null, marks), part('glass', 'glass', null, glass),
      ],
      anchors: { plate: [0, -0.37, 0.08], bore: [0, 0, 0.4], rim: [0, 0, 1], top: [0, 0, 1.5] },
      sockets: { top: { at: [0, 0, Z0 + 0.675], dir: [0, 0, 1] }, under: { at: [0, 0, 0], dir: [0, 0, -1] } },
      channels: { height: travel, level: travel, heat: heat(['plate']), glow: glow(['plate'], 'ember', 'c', 0.5), count: count('gas') },
      ranges: { height: [0, 1, 0.667], heat: [0, 1, 0], glow: [0, 1, 0], count: [0, 8, 0] },
      bore: { r: 0.27, z0: Z0 + 0.012, z1: Z0 + TRAVEL },
      carry: { channel: 'travel', by: [0, 0, TRAVEL], rest: 0.667 },
      footprint: { w: 0.9, d: 0.9 }, eye: [0, 0, 0.3],
    };
  },
};

function ironWeight(p) {
  const body = lathe([[0, 0], [0.25, 0], [0.275, 0.025], [0.275, 0.27], [0.25, 0.3], [0.17, 0.36], [0.085, 0.385], [0.085, 0.43], [0.1, 0.44], [0.1, 0.465], [0, 0.465]]);
  const handle = torus(0.075, 0.02, { radial: 6, seg: 18 }).upright().at(0, 0, 0.54);
  const text = String(p.label ?? 'kg').replace(/[^A-Za-z0-9 ]/g, '').toUpperCase().slice(0, 5) || 'KG';
  const mark = decal((pen) => pen.text(text, 0, 0.15, 0.085)).upright().at(0, -0.279, 0);
  // count: more of the same weight set down beside it
  const more = [[0.46, 0.12], [-0.44, 0.16]].map(([x, y], i) => part(`more${i + 1}`, 'iron', 'd', lathe([[0, 0], [0.17, 0], [0.19, 0.02], [0.19, 0.2], [0.17, 0.22], [0.06, 0.26], [0.06, 0.3], [0, 0.3]], { seg: 14 }).at(x, y, 0)));
  return {
    parts: [part('body', 'iron', null, body), part('handle', 'steel', null, handle), part('mark', 'paper', null, mark), ...more],
    anchors: { top: [0, 0, 0.62], handle: [0, 0, 0.6] },
    sockets: { top: { at: [0, 0, 0.47], dir: [0, 0, 1] } },
    channels: { height: (m, v) => m.pose(['body', 'mark'], scaleAbout([0, 0, 0], 1, 1, 0.5 + clamp01(v))), glow: glow(['body'], 'ember', 'c', 0.3), count: (m, v) => more.forEach((q, i) => m.show(q.id, i + 2 <= Math.round(v))) },
    ranges: { height: [0, 1, 0.5], glow: [0, 1, 0], count: [1, 3, 1] },
    footprint: { w: 0.56, d: 0.56 }, eye: [0, 0, 0.5],
  };
}

/** A slatted wooden crate; the variant "weight" is a cast-iron weight with a ring. */
export const crate = {
  family: 'economy',
  variants: ['box', 'weight'],
  build(p) {
    if (/weight|mass|iron|load/i.test(p.variant ?? '')) return ironWeight(p);
    const [W, D, H] = [0.62, 0.52, 0.46];
    const inner = box(W - 0.05, D - 0.05, H - 0.04, { over: 0 }).at(0, 0, 0.02);
    const posts = [[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([sx, sy]) => box(0.07, 0.07, H).at(sx * (W / 2 - 0.035), sy * (D / 2 - 0.035), 0));
    const slats = [0.03, 0.17, 0.31].flatMap((z) => [-1, 1].flatMap((s) => [
      box(W, 0.02, 0.11).at(0, s * (D / 2 + 0.002), z), box(0.02, D, 0.11).at(s * (W / 2 + 0.002), 0, z),
    ]));
    const brace = box(0.07, 0.022, Math.hypot(W - 0.14, H - 0.06)).rot(0, Math.atan2(W - 0.14, H - 0.06), 0).at(-(W - 0.14) / 2, -(D / 2 + 0.014), 0.03);
    const lid = [-1, 0, 1].map((k) => box(W + 0.02, D / 3 - 0.012, 0.022).at(0, k * (D / 3), H));
    const rope = [-1, 1].map((s) => tube([[s * (W / 2 + 0.012), -0.1, 0.34], [s * (W / 2 + 0.07), 0, 0.27], [s * (W / 2 + 0.012), 0.1, 0.34]], 0.014, { radial: 5 }));
    // count: more crates of the same kind, one beside and one on top
    const more = [[W + 0.1, 0.06, 0, 0.2], [W * 0.45, 0.03, H + 0.024, -0.15]].map(([x, y, z, a], i) => { const q = part(`more${i + 1}`, 'wood', 'c', box(W, D, H).rot(0, 0, a).at(x, y, z)); q.strokes.push(...[0.15, 0.3].map((h) => [[x - W / 2, y - D / 2 - 0.002, z + h], [x + W / 2, y - D / 2 - 0.002, z + h]])); return q; });
    return {
      parts: [part('inner', 'card', null, inner), part('posts', 'wood', null, ...posts), part('slats', 'wood', null, ...slats, brace), part('lid', 'wood', null, ...lid), part('rope', 'cloth', p.tone ?? 'c', ...rope), ...more],
      anchors: { top: [0, 0, H + 0.03] },
      sockets: { top: { at: [0, 0, H + 0.022], dir: [0, 0, 1] } },
      channels: { height: (m, v) => m.pose('lid', shift(0, 0, clamp01(v) * 0.12)), count: (m, v) => more.forEach((q, i) => m.show(q.id, i + 2 <= Math.round(v))) },
      ranges: { height: [0, 1, 0], count: [1, 3, 1] },
      footprint: { w: W + 0.14, d: D + 0.04 }, eye: [0, 0, H / 2],
    };
  },
};

